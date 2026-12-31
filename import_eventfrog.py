#!/usr/bin/env python3
# ============================================================
#  STADTPULS · Eventfrog-Sync   (Eventfrog API → Supabase `eventfrog_events`)
#
#  Ersetzt den kaputten Browser-/corsproxy-Weg aus import.html.
#  Lokal (oder in der GitHub Action) gibt es kein CORS → direkter,
#  zuverlässiger API-Call mit deinem Eventfrog-Key.
#
#  Regeln: siehe SP_SAUBER v1 weiter unten.
#
#  SP_LOC_FIX v1: locationAlias liefert NUR einen Textnamen (kein street/zip/name-Feld!)
#  Die echte Adresse steckt hinter locationIds -> GET /public/v1/locations?id=<id>
#  (einzeln getestet, liefert addressLine/zip/city/title). Wird jetzt zusaetzlich
#  abgefragt und korrekt in adresse/plz/kreis/venue_name eingetragen.
#
#  AUFRUFE (braucht immer SUPABASE_KEY = service_role, in GitHub das Secret SUPABASE_SERVICE_KEY):
#   python3 import_eventfrog.py --dry     # holt + zeigt, schreibt NICHTS
#   python3 import_eventfrog.py           # täglicher Lauf
# ============================================================
import urllib.request, urllib.parse, urllib.error, json, re, os, sys, time, html as _html
from difflib import SequenceMatcher
from datetime import datetime

SU = 'https://pnynkzrqnfoshojqfqxn.supabase.co'
SK_ANON = 'sb_publishable_T8XzRIhQymVgGn2sqZPdpA_LK0a_iyH'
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


# SP_GRATIS v2 (31.12.2026): Manche Veranstalter kreuzen bei Eventfrog «gratis» an, obwohl im Text ein Preis steht
# (Silvestermenü CHF 165). Dann gilt der Text. Harmlos sind Depot, Standgebühr, Kollekte und Ähnliches.
_KOSTET = re.compile(r'(?:\b(?:chf|sfr\.?|eur|fr\.)|€)\s*(\d+)(?!\d|\s*(?:-|–|bis)?\s*[\d:.]*\s*uhr)(?!\.\d\d?\.)|(?<![\d.:/])(\d+)(?:[.,]\d\d|\.[–-]+)?\s*(?:chf\b|franken\b|sfr\b|€|eur\b|fr\.(?!\s*\d))', re.I)
_HARMLOS = re.compile(r'depot|pfand|standgeb|standmiete|standplatz|aussteller|austeller|kollekte|spende|freiwillig|donation|gutschein|garderobe|parkplatz|parking|preisgeld|gewinn', re.I)


def kostet(titel, text):
    t = _html.unescape(re.sub(r'<[^>]+>', ' ', (titel or '') + ' . ' + (text or '')))
    t = re.sub(r'\s+', ' ', t)
    for m in _KOSTET.finditer(t):
        if int(m.group(1) or m.group(2)) and not _HARMLOS.search(t[max(0, m.start() - 45):m.end() + 15]):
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
        'eintritt_typ': 'kostenlos' if ((item.get('freeOfCharge') and not kostet(name, beschreibung)) or ist_gratis(name, beschreibung)) else 'kostenpflichtig',
        'popup': is_popup,
        'aktiv': True, 'featured': False,
        'seo_title': name + ' — Event Zürich | Stadtpuls'
    }


# ============================================================
#  SP_SAUBER v1 (28.12.2026) — «lieber weniger Daten, dafür gute und saubere»
#   1. Bekannte Events:  Text, Adresse, Datum usw. auffrischen.
#      NIE angefasst werden: aktiv, featured, Push, Boost, slug. Leeres überschreibt nie etwas Vorhandenes.
#   2. Neue Events:      nur mit Text, Adresse und Kreis, in den nächsten VORSCHAU_TAGE Tagen, keine Doppelten.
#   3. Tote Events:      was Eventfrog auf Nachfrage nicht mehr kennt oder was abgesagt ist, wird ausgeblendet
#      (aktiv=false), nicht gelöscht. Bei Fehlern oder auffällig vielen wird NICHTS ausgeblendet.
#   4. Selbst eingetragene Events (ohne ef_id) werden nie berührt.
#   5. Klappt das Speichern nicht, wird der Lauf ROT.
# ============================================================
VORSCHAU_TAGE = 183
MIN_TEXT = 40                 # Zeichen Text, damit ein neues Event aufgenommen wird
MAX_AUSBLENDEN = 0.15         # mehr als 15 % auf einmal = verdächtig, dann nichts ausblenden
NIE_AENDERN = ('aktiv', 'featured', 'slug')
ORT = ('venue_name', 'adresse', 'plz', 'kreis')


def abbruch(text):
    print(f'\n❌ {text}')
    raise SystemExit(1)


def db_ruf(pfad, method='GET', daten=None, prefer='return=minimal', tries=3):
    """Eine Abfrage an unsere Datenbank, bei kurzen Aussetzern mit Wiederholung."""
    for n in range(1, tries + 1):
        req = urllib.request.Request(f'{SU}/rest/v1/{EF_TABLE}{pfad}', method=method,
            data=json.dumps(daten).encode('utf-8') if daten is not None else None,
            headers={'apikey': SK, 'Authorization': 'Bearer ' + SK, 'Content-Type': 'application/json', 'Prefer': prefer})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                txt = r.read()
                return json.loads(txt) if txt else None
        except urllib.error.HTTPError as e:
            if e.code < 500 or n == tries:
                raise RuntimeError(f'HTTP {e.code}: {e.read().decode()[:200]}')
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if n == tries:
                raise RuntimeError(str(e))
        time.sleep(3 * n)


def db_events():
    """Alle Eventfrog-Events aus unserer Datenbank, auch ausgeblendete (seitenweise)."""
    out, letzte = {}, ''
    while True:
        rows = db_ruf('?select=ef_id,titel,datum_start,datum_ende,uhrzeit_start,venue_name,aktiv,featured,boost_tier,push_stufe&ef_id=not.is.null'
                      + (f'&ef_id=gt.{letzte}' if letzte else '') + '&order=ef_id&limit=1000')
        for x in rows:
            out[str(x['ef_id'])] = x
        if len(rows) < 1000:
            return out
        letzte = str(rows[-1]['ef_id'])


def speichern(rows):
    """Speichern in Paketen. Scheitert ein Paket, wird es geteilt: ein kaputtes Event hält die anderen nicht auf."""
    if not rows:
        return 0, []
    try:
        db_ruf('?on_conflict=ef_id', 'POST', rows, 'resolution=merge-duplicates,return=minimal')
        return len(rows), []
    except RuntimeError as e:
        if len(rows) == 1 or 'HTTP 401' in str(e) or 'HTTP 403' in str(e):
            print(f'  ⚠ nicht gespeichert ({len(rows)}): {e}')
            return 0, [r['ef_id'] for r in rows]
        m = len(rows) // 2
        a, fa = speichern(rows[:m])
        b, fb = speichern(rows[m:])
        return a + b, fa + fb


def pakete(rows):
    """Die Datenbank verlangt pro Paket überall dieselben Felder."""
    gruppen = {}
    for r in rows:
        gruppen.setdefault(tuple(sorted(r)), []).append(r)
    for g in gruppen.values():
        for i in range(0, len(g), 200):
            yield g[i:i + 200]


def nachfragen(ids, kontrolle):
    """Fragt Events über ihre Nummer ab (so empfiehlt es Eventfrog). In jedem Paket ist ein sicher vorhandenes
    Event als Kontrolle dabei: Kommt es nicht zurück, gilt die Antwort als ungültig."""
    da, geprueft, fehler = {}, set(), 0
    for i in range(0, len(ids), LOC_CHUNK - 1):
        chunk = ids[i:i + LOC_CHUNK - 1]
        try:
            d = ef_get(EF_URL + '?' + '&'.join('id=' + urllib.parse.quote(x) for x in chunk + [kontrolle]) + f'&perPage={LOC_CHUNK}')
            treffer = {str(it.get('id') or ''): it for it in d['events']}
            if kontrolle not in treffer:
                raise ValueError('Kontroll-Event fehlt in der Antwort')
            da.update({x: treffer[x] for x in chunk if x in treffer})
            geprueft.update(chunk)
        except Exception as e:
            fehler += 1
            print(f'  ⚠ Nachfrage, Paket {i // (LOC_CHUNK - 1) + 1}: {e}')
        time.sleep(PAUSE)
    return da, geprueft, fehler


def text_laenge(html):
    return len(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>|&nbsp;', ' ', html or '')).strip())


def doppel_key(r):
    return (slugify(r.get('titel') or ''), r.get('datum_start'), (r.get('uhrzeit_start') or '')[:5], slugify(r.get('venue_name') or ''))


_ENGLISCH = re.compile(r'\b(the|and|new|free|meet|with|your|years?)\b', re.I)   # bei Doppelten bleibt die deutsche Fassung


def bild_name(u):
    return str(u or '').split('?')[0].rsplit('/', 1)[-1]


def doppelte(rows, db):
    """SP_DOPPELT v1 (31.12.2026): dasselbe Event zweimal bei Eventfrog erfasst. Eines bleibt, die anderen werden ausgeblendet.
    Doppelt heisst: gleicher Tag, gleiche Zeit, gleicher Ort und gleicher Titel, oder gleicher Veranstalter, gleiches Ende,
    gleiches Bild und fast gleicher Titel. Mit Push, Boost oder Hervorhebung wird nie etwas ausgeblendet."""
    def fest(r):
        d = db.get(r['ef_id']) or {}
        return bool(d.get('featured') or d.get('boost_tier') or d.get('push_stufe'))
    gruppen, weg = {}, []
    for r in rows:
        if r.get('venue_name') and (r.get('uhrzeit_start') or '00:00') != '00:00':
            gruppen.setdefault((r['datum_start'], r['uhrzeit_start'], slugify(r['venue_name'])), []).append(r)
    for g in gruppen.values():
        bleibt = []
        for r in sorted(g, key=lambda x: (not fest(x), bool(_ENGLISCH.search(x['titel'])), int(x['ef_id']) if x['ef_id'].isdigit() else 0)):
            a = slugify(r['titel'])
            gleich = any(a == slugify(b['titel']) or (
                r['veranstalter'] and r['veranstalter'] == b['veranstalter'] and r['uhrzeit_ende'] == b['uhrzeit_ende']
                and bild_name(r['bild_url']) and bild_name(r['bild_url']) == bild_name(b['bild_url'])
                and re.findall(r'\d+', r['titel']) == re.findall(r'\d+', b['titel'])
                and SequenceMatcher(None, a, slugify(b['titel'])).ratio() >= 0.75) for b in bleibt)
            if gleich and not fest(r):
                weg.append(r['ef_id'])
            else:
                bleibt.append(r)
    return weg


def cleanup_old():
    print(f'\n→ Vergangene Eventfrog-Events (Ende vor {HEUTE}) entfernen …')
    if DRY:
        return
    try:
        db_ruf(f'?datum_ende=lt.{HEUTE}&ef_id=not.is.null', 'DELETE')
        print('  ✓ erledigt')
    except RuntimeError as e:
        print(f'  ⚠ {e}')


def main():
    print(f'\n EVENTFROG SYNC — {"🟡 TESTLAUF, schreibt nichts" if DRY else "🟢 SCHREIBT"} — ab {HEUTE}\n')
    if not HAS_SERVICE_KEY:
        abbruch('Der Schlüssel zur Datenbank fehlt. GitHub → Settings → Secrets and variables → Actions → SUPABASE_SERVICE_KEY.')
    try:
        db = db_events()
    except RuntimeError as e:
        abbruch(f'Datenbank nicht lesbar: {e}')
    print(f'  bei uns gespeichert: {len(db)}')

    # Liste holen, nach Nummer gesammelt (Seiten können sich während des Ladens verschieben)
    liste, total, voll = {}, 0, False
    for page in range(1, MAX_PAGES + 1):
        try:
            items, total = ef_fetch_page(page)
        except Exception as e:
            print(f'  Seite {page}: FEHLER {e}')
            break
        for it in items:
            if it.get('id'):
                liste[str(it['id'])] = it
        if len(items) < PER_PAGE:
            voll = True
            break
        time.sleep(PAUSE)
    print(f'  von Eventfrog geladen: {len(liste)} / {total}')
    if not liste:
        abbruch('Eventfrog hat keine Events geliefert. Es wurde nichts geändert.')

    # Was wir noch zeigen, aber nicht in der Liste steht: einzeln nachfragen.
    # Heute endende lassen wir in Ruhe: fertige Events liefert Eventfrog nicht mehr, das ist normal.
    sichtbar = {x for x, r in db.items() if r.get('aktiv') and str(r.get('datum_ende') or '') > HEUTE}
    da, geprueft, fehler = nachfragen(sorted(sichtbar - set(liste)), next(reversed(liste)))
    alle = {**da, **liste}
    orte = ef_fetch_locations({x for it in alle.values() for x in (it.get('locationIds') or [])})
    if not orte:
        abbruch('Eventfrog hat keine Orte geliefert. Es wurde nichts geändert.')

    auffrischen, aufnehmen, gezeigt = [], [], []
    nicht = {'zu_weit_weg': 0, 'ohne_text': 0, 'ohne_adresse_oder_kreis': 0, 'doppelt': 0}
    bis = datetime.fromordinal(datetime.now().toordinal() + VORSCHAU_TAGE).strftime('%Y-%m-%d')
    vorhanden = {doppel_key(r) for r in db.values() if r.get('aktiv')}
    for x, it in alle.items():
        r = map_item(it, orte)
        if not r:
            continue
        if x in db:
            hat_ort = r['adresse'] or r['kreis']
            if db[x].get('aktiv') and not it.get('cancelled'):
                gezeigt.append(r)
            auffrischen.append({k: v for k, v in r.items() if k not in NIE_AENDERN
                                and (k not in ORT or hat_ort) and v not in (None, '')})
            continue
        if r['datum_start'] > bis:
            nicht['zu_weit_weg'] += 1
        elif text_laenge(r['beschreibung']) < MIN_TEXT:
            nicht['ohne_text'] += 1
        elif not (r['adresse'] and r['kreis']):
            nicht['ohne_adresse_oder_kreis'] += 1
        elif doppel_key(r) in vorhanden:
            nicht['doppelt'] += 1
        else:
            vorhanden.add(doppel_key(r))
            aufnehmen.append(r)

    # Tote Events: auf Nachfrage unbekannt, abgesagt oder nicht (mehr) in der Stadt Zürich
    def ausserhalb(it):
        plz = [str((orte.get(str(l)) or {}).get('zip') or '') for l in (it.get('locationIds') or [])]
        return bool(plz) and all(plz) and not any(z in PLZ_KREIS for z in plz)
    weg = sorted(x for x in geprueft if x not in da)
    abgesagt = sorted(x for x in sichtbar if x in alle and alle[x].get('cancelled'))
    fremd = sorted(x for x in sichtbar if x in da and not da[x].get('cancelled') and ausserhalb(da[x]))
    tot = sorted(set(weg + abgesagt + fremd))
    zu_viele = len(tot) > max(50, len(sichtbar) * MAX_AUSBLENDEN)
    doppelt = sorted(set(doppelte([r for r in gezeigt if r['ef_id'] not in set(tot)], db)))
    if len(doppelt) > max(50, len(sichtbar) * 0.05):
        print(f'  ⚠ {len(doppelt)} Doppelte auf einmal sind verdächtig viele. Davon wird nichts ausgeblendet.')
        doppelt = []
    print(f'  doppelt erfasst: {len(doppelt)}')

    print(f'  auffrischen: {len(auffrischen)} · neu: {len(aufnehmen)} · nicht aufgenommen: {nicht}')
    print(f'  tot: {len(tot)} (weg {len(weg)}, abgesagt {len(abgesagt)}, ausserhalb {len(fremd)}) · Nachfragen mit Fehler: {fehler}')
    bericht = {'datum': HEUTE, 'liste_vollstaendig': voll, 'liste_geladen': len(liste), 'liste_total': total,
               'bei_uns_vorher': len(db), 'nicht_aufgenommen': nicht, 'nachfragen_fehler': fehler,
               'doppelt_ausgeblendet': [{'id': x, 'titel': (db[x].get('titel') or '')[:60], 'datum': db[x].get('datum_start')} for x in doppelt[:50]],
               'tot': {'weg': len(weg), 'abgesagt': len(abgesagt), 'ausserhalb': len(fremd), 'gestoppt_weil_zu_viele': zu_viele}}
    if DRY:
        print(json.dumps(bericht, ensure_ascii=False, indent=1))
        return

    erg = {}
    kaputt = []
    for name, rows in (('aufgefrischt', auffrischen), ('neu', aufnehmen)):
        erg[name] = 0
        for p in pakete(rows):
            n, f = speichern(p)
            erg[name] += n
            kaputt += f
    soll = len(auffrischen) + len(aufnehmen)
    gespeichert = erg['aufgefrischt'] + erg['neu']
    if soll and gespeichert < soll * 0.9:
        abbruch(f'Nur {gespeichert} von {soll} Events gespeichert. Ausgeblendet oder gelöscht wurde nichts.')

    erg['ausgeblendet'] = 0
    if zu_viele:
        print(f'  ⚠ {len(tot)} tote Events auf einmal sind verdächtig viele. Sie werden nicht ausgeblendet.')
    aus = doppelt + ([] if zu_viele else tot)
    for i in range(0, len(aus), 100):
        teil = aus[i:i + 100]
        try:
            db_ruf(f'?ef_id=in.({",".join(teil)})', 'PATCH', {'aktiv': False})
            erg['ausgeblendet'] += len(teil)
        except RuntimeError as e:
            print(f'  ⚠ Ausblenden: {e}')
    cleanup_old()

    bericht.update(gespeichert=erg, nicht_gespeichert=kaputt[:20],
                   ausgeblendet_beispiele=[{'id': x, 'titel': (db[x].get('titel') or '')[:60], 'datum': db[x].get('datum_start')} for x in tot[:25]],
                   neu_beispiele=[{'id': r['ef_id'], 'titel': r['titel'][:60], 'datum': r['datum_start']} for r in aufnehmen[:25]])
    with open('sync-bericht.json', 'w', encoding='utf-8') as f:
        json.dump(bericht, f, ensure_ascii=False, indent=1)
    print(f'\nFERTIG — aufgefrischt {erg["aufgefrischt"]} · neu {erg["neu"]} · ausgeblendet {erg["ausgeblendet"]}\n')


if __name__ == '__main__':
    main()
