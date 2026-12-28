#!/usr/bin/env python3
# ============================================================
#  STADTPULS · Eventfrog-Sync   (Eventfrog API → Supabase `eventfrog_events`)
#
#  Ersetzt den kaputten Browser-/corsproxy-Weg aus import.html.
#  Lokal (oder in der GitHub Action) gibt es kein CORS → direkter,
#  zuverlässiger API-Call mit deinem Eventfrog-Key.
#
#  ZIELE:
#   • NEUE rein, ALTE raus  (vergangene Events werden entfernt;
#     vergangene werden gar nicht erst importiert)
#   • FEATURED (bezahlte Platzierung) bleibt unangetastet
#     → bestehende Events werden nie überschrieben (nur neue eingefügt)
#   • POPUPS zeitlich begrenzt (popup=True bei Dauer < 3 Tagen)
#
#  SP_LOC_FIX v1: locationAlias liefert NUR einen Textnamen (kein street/zip/name-Feld!)
#  Die echte Adresse steckt hinter locationIds -> GET /public/v1/locations?id=<id>
#  (einzeln getestet, liefert addressLine/zip/city/title). Wird jetzt zusaetzlich
#  abgefragt und korrekt in adresse/plz/kreis/venue_name eingetragen.
#
#  AUFRUFE:
#   python3 import_eventfrog.py --dry     # holt + zeigt, schreibt NICHTS
#   python3 import_eventfrog.py           # schreibt neue Events
#   SUPABASE_KEY=<service_role> python3 import_eventfrog.py   # + löscht alte
#
#  ENV:
#   SUPABASE_KEY  → service_role-Key nötig zum Löschen alter Events
#                   (Supabase → Settings → API). Ohne ihn läuft nur Insert.
# ============================================================
import urllib.request, urllib.parse, urllib.error, json, re, os, sys, time
from datetime import datetime

SU = 'https://pnynkzrqnfoshojqfqxn.supabase.co'
SK_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3MTg3NDEsImV4cCI6MjA5MTI5NDc0MX0.W3cOPU7lQKimHIYPc7ISuZGmOeV20GB3DEW-QdDJXZQ'
SK = os.environ.get('SUPABASE_KEY') or SK_ANON
HAS_SERVICE_KEY = bool(os.environ.get('SUPABASE_KEY'))
DRY = '--dry' in sys.argv

EF_KEY = '11D282C1-D0CF-4A4E-9060-DF6B5FC4FE4C'
EF_URL = 'https://api.eventfrog.net/public/v1/events'
EF_LOC_URL = 'https://api.eventfrog.net/public/v1/locations'
EF_TABLE = 'eventfrog_events'
PER_PAGE = 500        # SP_ORT_FIX v1: weniger Abfragen (API erlaubt bis 1000)
MAX_PAGES = 40
LOC_CHUNK = 100       # so viele IDs erlaubt die API pro Abfrage
PAUSE = 2.2           # Sekunden zwischen zwei Abfragen: die API bremst zu schnelle Abrufe

PLZ_KREIS = {'8001':1,'8002':2,'8038':2,'8041':2,'8003':3,'8036':3,'8045':3,'8055':3,'8004':4,'8005':5,'8006':6,'8057':6,'8032':7,'8044':7,'8053':7,'8008':8,'8034':8,'8047':9,'8048':9,'8064':9,'8037':10,'8049':10,'8046':11,'8050':11,'8052':11,'8051':12}
HEUTE = datetime.now().strftime('%Y-%m-%d')


def slugify(s):
    s = s.lower()
    for a, b in [('ä','ae'),('ö','oe'),('ü','ue'),('ß','ss')]:
        s = s.replace(a, b)
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:80]


def ef_get(url, tries=5):
    """SP_RATE_FIX v1: zentraler GET mit Wartezeit + Retry bei 429 (Too Many Requests),
       damit die Eventfrog-API uns nicht mehr blockt."""
    req = urllib.request.Request(url, headers={'Authorization': 'Bearer ' + EF_KEY, 'Accept': 'application/json'})
    wait = 3
    for attempt in range(1, tries + 1):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if (e.code == 429 or e.code >= 500) and attempt < tries:
                try:
                    wait = max(wait, min(int(e.headers.get('Retry-After') or 0), 90))
                except (TypeError, ValueError, AttributeError):
                    pass
                print(f'  ⏳ HTTP {e.code} — warte {wait}s und versuche nochmal ({attempt}/{tries}) …')
                time.sleep(wait)
                wait = min(wait * 2, 60)
                continue
            raise
        except (urllib.error.URLError, TimeoutError, ConnectionError, ValueError) as e:
            if attempt < tries:
                print(f'  ⏳ Verbindung unterbrochen ({e}) — warte {wait}s ({attempt}/{tries}) …')
                time.sleep(wait)
                wait = min(wait * 2, 60)
                continue
            raise


def ef_fetch_page(page):
    zip_params = '&'.join('zip=' + p for p in PLZ_KREIS.keys())
    url = f'{EF_URL}?{zip_params}&page={page}&perPage={PER_PAGE}'
    d = ef_get(url)
    return d.get('events', []), d.get('totalNumberOfResources', 0)


def ef_fetch_locations(ids):
    """Holt echte Location-Details (Adresse, PLZ, Stadt, Name) fuer eine Liste von locationIds.
       SP_LOC_FIX v1: locationAlias im Event ist NUR ein Textname, keine Adresse.
       SP_RATE_FIX v1: kleine Pause zwischen Batches, damit wir nicht 429 kriegen."""
    offen = sorted({str(i) for i in ids if i})
    out = {}
    # SP_ORT_FIX v1 (25.12.2026): bis zu 3 Runden — was in einer Runde fehlt, wird nochmals geholt
    for runde in range(1, 4):
        if not offen:
            break
        for i in range(0, len(offen), LOC_CHUNK):
            chunk = offen[i:i + LOC_CHUNK]
            params = '&'.join('id=' + urllib.parse.quote(x) for x in chunk) + f'&perPage={LOC_CHUNK}'
            try:
                d = ef_get(f'{EF_LOC_URL}?{params}')
                for loc in (d or {}).get('locations', []):
                    lid = str(loc.get('id') or '')
                    if lid:
                        out[lid] = loc
            except Exception as e:
                print(f'  ⚠ Orte Runde {runde}, Paket {i // LOC_CHUNK + 1} fehlgeschlagen: {e}')
            time.sleep(PAUSE)
        offen = [x for x in offen if x not in out]
        if offen:
            print(f'  Orte Runde {runde}: noch {len(offen)} offen')
    if offen:
        print(f'  ⚠ Orte ohne Antwort: {len(offen)} — z. B. {offen[:5]}')
    return out



_ALLOWED_TAGS = {'p','br','ul','ol','li','strong','em','b','i','a'}
def _clean_html(raw):
    if not raw:
        return ''
    s = str(raw)
    s = re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>', '', s)
    def _t(m):
        closing = m.group(1) == '/'; name = m.group(2).lower()
        if name not in _ALLOWED_TAGS:
            return ''
        if closing:
            return '</%s>' % name
        if name == 'a':
            h = re.search(r'href\s*=\s*"(https?://[^"]+)"', m.group(0), re.I)
            return ('<a href="%s" rel="nofollow noopener" target="_blank">' % h.group(1)) if h else '<a>'
        return '<%s>' % name
    s = re.sub(r'(?is)<(/?)([a-zA-Z0-9]+)[^>]*>', _t, s)
    s = re.sub(r'[ \t]*\n[ \t]*', ' ', s)
    s = re.sub(r'\s{2,}', ' ', s)
    return s.strip()

# ── SP_CLASS v1: saubere Kategorie-Erkennung (Spiegel vo events.html gk()) ──
_CLS = [
 ('sport',    r'\byoga\b|pilates|fitness|work.?out|crossfit|zumba|bootcamp|\bhiit\b|spinning|\bgym\b|marathon|\blauf\b|triathlon|turnier|tournament|fussball|football|basketball|volleyball|\bhockey\b|tennis|kletter|\bclimb|schwimm|\bswim\b|dance.?fitness|dance.?workout|tanz.?workout'),
 ('comedy',   r'comedy|kabarett|stand.?up|\bimpro\b|late.?night.?show'),
 ('workshop', r'workshop|master.?class|\bkurs\b|seminar|webinar|schulung|vortrag|lesung|f[üu]hrung|guided.?tour|coaching|tanz.?kurs|dance.?class|dance.?course|koch.?kurs|cooking.?class|degustation|tasting|verkostung'),
 ('konzert',  r'konzert|concert|live.?musik|live.?music|\bband\b|jazz|klassik|classical|orchest|sinfoni|symphon|\bchor\b|choir|\bgig\b|recital|unplugged|songwriter|liedermacher'),
 ('kultur',   r'museum|galerie|gallery|ausstellung|exhibition|theater|theatre|\bkino\b|cinema|\bfilm\b|vernissage|\bkunst\b|ballett|ballet|literatur'),
 ('markt',    r'flohmarkt|flea.?market|\bmarkt\b|\bmesse\b|\bfair\b|brocki|secondhand|b[öo]rse|basar|bazaar'),
 ('food',     r'\bfood\b|kulinar|culinary|dinner|brunch|\bapero\b|ap[ée]ro|aperitif|\bwein\b|\bwine\b|\bbier\b|\bbeer\b|cocktail|street.?food|dining|dessert|schoko'),
 ('kinder',   r'kinder|familie|\bfamily\b|\bkids\b|m[äa]rchen|basteln|spielgruppe|eltern.?kind'),
 ('outdoor',  r'outdoor|open.?air|\bnatur|\bsee\b|\blake\b|\bberg\b|\bwald\b|forest|draussen|wander|\bhike|hiking|velotour'),
 ('party',    r'\bparty\b|clubbing|\bclub\b|club.?night|nightlife|\brave\b|techno|disco|discothek|\bdj\b|dj.?set|electro|afterparty|dancefloor|\bvinyl\b|\blounge\b|boiler.?room|open.?decks'),
]
_CLS = [(k, re.compile(p, re.I)) for k, p in _CLS]
KAT_SECTION = {'party':'nachtleben','konzert':'kultur','kultur':'kultur','comedy':'kultur',
               'workshop':'kultur','sport':'sport','markt':'event','food':'event',
               'kinder':'event','outdoor':'event','event':'event'}

def classify(title, desc=''):
    t = ((title or '') + ' ' + (desc or '')).lower()
    t = re.sub(r'<[^>]+>', ' ', t)
    for key, pat in _CLS:
        if pat.search(t):
            return key
    return 'event'


# SP_SPERRLISTE v1 (18.12.2026): Veranstaltigsort, wo nöd uf Stadtpuls sölled (Chlischrift, Teil vom Name reicht)
# Wieder freischalte: Iitrag us de Liste lösche.
SP_SPERRLISTE = ['kaufleuten']


# SP_GRATIS v1 (25.12.2026): Eventfrog meldet Gratis-Events meist selbst (freeOfCharge).
# Zusätzlich gilt ein Event als gratis, wenn es der Text klar sagt — ohne Bedingung («bis 23 Uhr», «für Kinder») und ohne Preis.
_FREI = re.compile(r'(eintritt|zutritt|teilnahme|entrance|entry|admission)\s*(ist|:|=|–|-|is)?\s*(frei|gratis|kostenlos|free)\b|\b(freier|gratis|kostenloser)[\s-]*(eintritt|zutritt|entry)\b|\bfree\s*(entry|entrance|admission)\b|\b(kostenlose|gratis)[\s-]*teilnahme\b|\b(das angebot|der anlass|der event|die veranstaltung|der workshop|die führung|die degustation|der besuch)\s+ist\s+(kostenlos|kostenfrei|gratis)\b', re.I)
_BED = re.compile(r'\b(bis|bevor|vor|before|until|till|für|fuer|for|mit|with|ab|only|nur|kinder|kids|unter|under|mitglied\w*|members?|legi|kulturlegi|student\w*|inhaber\w*|ladies|ausser|wer|geburtstag\w*|birthday)\b', re.I)
_PREIS = re.compile(r'(chf|fr\.|sfr|€|eur)\s*\d|\d+(\.\d\d)?\s*(chf|franken|fr\.|sfr|€|eur\b)|\d+\s*\.?\s*[–-]{1,2}(?=\s|$)', re.I)


def ist_gratis(titel, text):
    t = re.sub(r'<[^>]+>', ' ', (titel or '') + ' . ' + (text or '')).replace('&nbsp;', ' ')
    t = re.sub(r'\s+', ' ', t)
    if re.match(r'\s*(gratis\b|free\s*[:!]|kostenlos\b)', titel or '', re.I) and not _PREIS.search(t):
        return True
    if _PREIS.search(t):
        return False
    for m in _FREI.finditer(t):
        if not _BED.search(t[max(0, m.start() - 25):m.start()] + ' | ' + t[m.end():m.end() + 30]):
            return True
    return False


def _txt(d):
    """SP_SPRACHE v1 (28.12.2026): Text in der ersten vorhandenen Sprache. Manche Veranstalter tragen
    ihren deutschen Text bei Eventfrog unter Französisch ein, der fehlte bisher."""
    if not isinstance(d, dict):
        return d.strip() if isinstance(d, str) else ''
    for k in ['de', 'en', 'fr', 'it'] + list(d):
        v = d.get(k)
        if isinstance(v, str) and re.sub(r'<[^>]+>|&nbsp;|\s', '', v):
            return v
    return ''


def map_item(item, loc_lookup):
    title = item.get('title') or {}
    name = _txt(title)
    if not name:
        return None
    if item.get('cancelled'):
        return None

    # SP_LOC_FIX v1: echte Location ueber locationIds nachschlagen statt aus locationAlias raten
    loc_ids = [str(x) for x in (item.get('locationIds') or []) if x]
    treffer = [loc_lookup[x] for x in loc_ids if x in loc_lookup]
    # mehrere Orte: den nehmen, der in der Stadt Zürich liegt
    loc = next((l for l in treffer if str(l.get('zip') or '').strip() in PLZ_KREIS), treffer[0] if treffer else {})
    loc_title = loc.get('title') or {}

    alias = item.get('locationAlias') or {}  # Fallback: nur Textname, falls Location-Lookup nichts liefert

    plz = str(loc.get('zip') or '').strip()
    kreis = PLZ_KREIS.get(plz)
    venue_name = _txt(loc_title) or _txt(alias)
    adresse = loc.get('addressLine') or ''
    if not kreis and not plz:            # SP_ORT_FIX v1: PLZ steht manchmal im Ortsnamen («Hohlstrasse 236, 8004 Zürich»)
        m = re.search(r'\b(80\d\d)\b', venue_name)
        if m and m.group(1) in PLZ_KREIS:
            plz, kreis = m.group(1), PLZ_KREIS[m.group(1)]
    if any(b in venue_name.lower() for b in SP_SPERRLISTE):
        return None
    plz_stadt = loc.get('city') or ''

    begin = item.get('begin') or ''
    end = item.get('end') or begin
    datum_start = begin[:10] if begin else None
    datum_ende = end[:10] if end else datum_start
    if not datum_start:
        return None
    if datum_start < HEUTE:        # vergangene gar nicht erst importieren
        return None
    is_popup = False
    if datum_start and datum_ende:
        try:
            diff = (datetime.strptime(datum_ende, '%Y-%m-%d') - datetime.strptime(datum_start, '%Y-%m-%d')).days
            is_popup = diff < 3
        except Exception:
            pass
    beschreibung = _clean_html(_txt(item.get('descriptionAsHTML'))) or _txt(item.get('shortDescription'))
    rubric = item.get('rubricId') or 0
    # SP_CLASS v1: fein kategorisiere us Titel+Beschriebig; Sektion ableite
    subkategorie = classify(name, beschreibung)
    kategorie = KAT_SECTION.get(subkategorie, 'event')
    emblem = item.get('emblemToShow') or {}
    bild = emblem.get('url')
    if not isinstance(bild, str):   # SP_LOC_FIX v1: Sicherheitsnetz, falls doch mal kein reiner String kommt
        bild = None
    return {
        'ef_id': str(item.get('id') or ''),
        'titel': name,
        'slug': slugify(name) + '-' + str(item.get('id') or '')[:8],
        'kategorie': kategorie, 'subkategorie': subkategorie,
        'kreis': kreis,
        'venue_name': venue_name,
        'adresse': adresse,
        'plz': plz or None,
        'datum_start': datum_start, 'datum_ende': datum_ende,
        'uhrzeit_start': begin[11:16] if len(begin) > 10 else None,
        'uhrzeit_ende': end[11:16] if len(end) > 10 else None,
        'beschreibung': beschreibung,
        'rubric_id': rubric,
        'veranstalter': (item.get('organizerName') or '').strip(),
        'bild_credit': (item.get('emblemCredits') or '').strip(),
        'bild_url': bild,               # nur die URL (für <img>), nicht das ganze Objekt
        'ticket_url': item.get('url'),
        'eintritt_typ': 'kostenlos' if (item.get('freeOfCharge') or ist_gratis(name, beschreibung)) else 'kostenpflichtig',
        'popup': is_popup,
        'aktiv': True, 'featured': False,
        'seo_title': name + ' — Event Zürich | Stadtpuls'
    }


def existing_efids():
    """Schon vorhandene ef_ids holen → nur wirklich neue einfügen (Featured bleibt unangetastet)."""
    try:
        url = f'{SU}/rest/v1/{EF_TABLE}?select=ef_id&limit=100000'
        req = urllib.request.Request(url, headers={'apikey': SK, 'Authorization': 'Bearer ' + SK})
        with urllib.request.urlopen(req, timeout=20) as r:
            return {row['ef_id'] for row in json.loads(r.read()) if row.get('ef_id')}
    except Exception as e:
        print(f'  ⚠ konnte bestehende ef_ids nicht laden: {e}')
        return set()


def insert_batch(rows):
    if not rows or DRY:
        return len(rows) if DRY else 0
    body = json.dumps(rows).encode('utf-8')
    req = urllib.request.Request(f'{SU}/rest/v1/{EF_TABLE}?on_conflict=ef_id', data=body,
        headers={'apikey': SK, 'Authorization': 'Bearer ' + SK, 'Content-Type': 'application/json',
                 'Prefer': ('resolution=merge-duplicates,return=minimal' if HAS_SERVICE_KEY else 'resolution=ignore-duplicates,return=minimal')}, method='POST')
    try:
        urllib.request.urlopen(req, timeout=20)
        return len(rows)
    except urllib.error.HTTPError as e:
        print(f'  HTTP {e.code}: {e.read().decode()[:160]}')
        return 0
    except Exception as e:
        print(f'  FEHLER: {e}')
        return 0


def cleanup_old():
    print(f'\n→ Cleanup: vergangene Events (datum_ende < {HEUTE}) entfernen …')
    if DRY:
        print('  [DRY-RUN] würde löschen, macht aber nichts')
        return
    if not HAS_SERVICE_KEY:
        print('  ⚠ übersprungen — kein service_role-Key (SUPABASE_KEY) gesetzt. Inserts liefen trotzdem.')
        return
    url = f'{SU}/rest/v1/{EF_TABLE}?datum_ende=lt.{HEUTE}'
    req = urllib.request.Request(url, headers={'apikey': SK, 'Authorization': 'Bearer ' + SK, 'Prefer': 'return=minimal'}, method='DELETE')
    try:
        urllib.request.urlopen(req, timeout=20)
        print('  ✓ alte Events entfernt')
    except Exception as e:
        print(f'  FEHLER beim Löschen: {e}')


def db_kommende():
    """Kommende, sichtbare Eventfrog-Events in unserer Datenbank (seitenweise, höchstens 1000 aufs Mal).
    Nur Events, die erst nach heute enden: heute schon beendete liefert Eventfrog nicht mehr, die sind nicht «weg»."""
    out, off = {}, 0
    while True:
        url = (f'{SU}/rest/v1/{EF_TABLE}?select=ef_id,titel,datum_start&ef_id=not.is.null&aktiv=eq.true&datum_ende=gt.{HEUTE}'
               f'&order=ef_id&limit=1000&offset={off}')
        req = urllib.request.Request(url, headers={'apikey': SK, 'Authorization': 'Bearer ' + SK})
        with urllib.request.urlopen(req, timeout=30) as r:
            rows = json.loads(r.read())
        out.update({str(x['ef_id']): x for x in rows if x.get('ef_id')})
        if len(rows) < 1000:
            return out
        off += 1000


def pruefen(raw, bericht):
    """SP_PRUEFUNG v1 (28.12.2026): NUR LESEN. Events, die bei uns stehen, aber in der Liste von Eventfrog fehlen,
    über ihre Nummer abfragen (so empfiehlt es Eventfrog) und zählen, was mit ihnen ist.
    Ändert, versteckt und löscht nichts. Das Ergebnis steht in sync-bericht.json."""
    db = db_kommende()
    geliefert = {str(x.get('id') or '') for x in raw}
    fehlt = sorted(set(db) - geliefert)
    da, fehler = {}, 0
    for i in range(0, len(fehlt), LOC_CHUNK):
        chunk = fehlt[i:i + LOC_CHUNK]
        try:
            d = ef_get(EF_URL + '?' + '&'.join('id=' + urllib.parse.quote(x) for x in chunk) + f'&perPage={LOC_CHUNK}', tries=3)
            da.update({str(it['id']): it for it in d['events'] if str(it.get('id') or '') in chunk})
        except Exception as e:
            fehler += 1
            print(f'  ⚠ Prüfung, Paket {i // LOC_CHUNK + 1}: {e}')
        time.sleep(PAUSE)
    orte = ef_fetch_locations({x for it in da.values() for x in (it.get('locationIds') or [])}) if da else {}
    g = {'bei_eventfrog_weg': [], 'abgesagt': [], 'lebt_in_zuerich': [], 'lebt_ausserhalb': [], 'lebt_ohne_ort': []}
    for x in fehlt:
        it = da.get(x)
        kurz = {'id': x, 'titel': (db[x].get('titel') or '')[:60], 'datum': db[x].get('datum_start')}
        if it is None:
            g['bei_eventfrog_weg'].append(kurz)
            continue
        plz = [str((orte.get(str(l)) or {}).get('zip') or '') for l in (it.get('locationIds') or [])]
        kurz['plz'] = plz
        kurz['sprachen'] = sorted(k for k, v in (it.get('descriptionAsHTML') or {}).items() if v) if isinstance(it.get('descriptionAsHTML'), dict) else []
        if it.get('cancelled'):
            g['abgesagt'].append(kurz)
        elif any(z in PLZ_KREIS for z in plz):
            g['lebt_in_zuerich'].append(kurz)
        elif any(plz):
            g['lebt_ausserhalb'].append(kurz)
        else:
            g['lebt_ohne_ort'].append(kurz)
    bericht['pruefung'] = {'sichtbar_in_db': len(db), 'nicht_in_liste': len(fehlt), 'fehlerhafte_abfragen': fehler,
                           'anzahl': {k: len(v) for k, v in g.items()}, 'beispiele': {k: v[:25] for k, v in g.items()}}
    print('  Prüfung (nur gelesen):', bericht['pruefung']['anzahl'], '· Fehler:', fehler)


def main():
    mode = '🟡 DRY-RUN' if DRY else ('🟢 WRITE (+ Cleanup)' if HAS_SERVICE_KEY else '🟢 WRITE (nur Insert)')
    print(f'\n EVENTFROG SYNC — {mode} — ab {HEUTE}\n')

    have = existing_efids()
    print(f'  bereits in DB: {len(have)} Events')

    raw = []
    total = None
    for page in range(1, MAX_PAGES + 1):
        try:
            items, total = ef_fetch_page(page)
        except Exception as e:
            print(f'  Seite {page}: FEHLER {e} — stop')
            break
        if not items:
            break
        raw.extend(items)
        print(f'\r  geladen: {len(raw)}' + (f' / {total}' if total else ''), end='')
        if total and len(raw) >= total:
            break
        time.sleep(PAUSE)
    print()
    bericht = {'datum': HEUTE, 'liste_geladen': len(raw), 'liste_total': total}

    # SP_LOC_FIX v1: alle eindeutigen locationIds sammeln und einmalig batch-weise aufloesen
    all_loc_ids = set()
    for it in raw:
        for lid in (it.get('locationIds') or []):
            if lid:
                all_loc_ids.add(str(lid))
    print(f'  eindeutige Location-IDs: {len(all_loc_ids)}')
    loc_lookup = ef_fetch_locations(all_loc_ids)
    print(f'  Locations aufgelöst: {len(loc_lookup)} / {len(all_loc_ids)}')

    mapped = [m for m in (map_item(it, loc_lookup) for it in raw) if m]
    # nur neue (ef_id noch nicht in DB) + Duplikate innerhalb des Laufs raus
    seen, neu = set(), []
    for r in mapped:
        if r['ef_id'] in seen or (r['ef_id'] in have and not HAS_SERVICE_KEY):
            continue
        seen.add(r['ef_id'])
        neu.append(r)

    popup = sum(1 for r in neu if r['popup'])
    mit_adresse = sum(1 for r in neu if r['adresse'])
    print(f'  geholt: {len(raw)} · gültig (kommend): {len(mapped)} · davon NEU: {len(neu)} · Popups: {popup} · mit Adresse: {mit_adresse}/{len(neu)}')
    if neu:
        print(f'  Beispiel neu: {neu[0]["titel"][:50]} ({neu[0]["datum_start"]}) — Adresse: {neu[0]["adresse"] or "(keine)"}')

    # SP_ORT_FIX v1: Events, deren Ort heute nicht geladen werden konnte, schreiben wir OHNE Ortsfelder.
    # So bleibt ein früher gespeicherter Ort erhalten und wird nicht mit «leer» überschrieben.
    ORT = ('venue_name', 'adresse', 'plz', 'kreis')
    mit_ort = [r for r in neu if r['venue_name'] or r['adresse'] or r['kreis']]
    ohne_ort = [{k: v for k, v in r.items() if k not in ORT} for r in neu if not (r['venue_name'] or r['adresse'] or r['kreis'])]
    print(f'  mit Ort: {len(mit_ort)} · ohne Ort: {len(ohne_ort)} · ohne Kreis: {sum(1 for r in neu if not r["kreis"])} · gratis: {sum(1 for r in neu if r["eintritt_typ"] == "kostenlos")}')
    written = 0
    for gruppe in (mit_ort, ohne_ort):
        for i in range(0, len(gruppe), 200):
            written += insert_batch(gruppe[i:i + 200])

    # Kurzer Bericht im Repository, damit man sieht, ob der Abruf vollständig war
    bericht.update(geschrieben=written, erwartet=len(neu), ohne_text=sum(1 for r in neu if not r['beschreibung']), ohne_ort=len(ohne_ort))
    if raw and not DRY:
        try:
            pruefen(raw, bericht)
        except Exception as e:      # die Prüfung darf den täglichen Lauf nie stoppen
            bericht['pruefung_fehler'] = str(e)[:200]
            print(f'  ⚠ Prüfung übersprungen: {e}')
        with open('sync-bericht.json', 'w', encoding='utf-8') as f:
            json.dump(bericht, f, ensure_ascii=False, indent=1)

    cleanup_old()
    print(f'\nFERTIG — NEU geschrieben: {written if not DRY else str(len(neu)) + " (DRY, nichts geschrieben)"}')
    print()


if __name__ == '__main__':
    main()
