# diag_nach_event.py — NUR LESEN, ändert nichts.
# Diagnose für die Idee "Offe nach em Konzert" (17.12.2026).
# Läuft über GitHub Actions: Workflow "Diagnose nach Event" → Run workflow.
#
# Frage 1: Liefert die Eventfrog-API pro Location Koordinaten?
# Frage 2: Wie viele kommende Events haben eine Endzeit (uhrzeit_ende)? Wie viele Veranstaltungsorte?
# Frage 3: Wie viele aktive Lokale haben brauchbare Öffnungszeiten UND Koordinaten?
#          Plus: Wie viele davon haben am Freitag um 23:00 offen?

import json, re, sys, time, urllib.request, urllib.parse
from collections import Counter
from datetime import datetime

SU = 'https://pnynkzrqnfoshojqfqxn.supabase.co'
SK = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3MTg3NDEsImV4cCI6MjA5MTI5NDc0MX0.W3cOPU7lQKimHIYPc7ISuZGmOeV20GB3DEW-QdDJXZQ'  # anon-Key (öffentlich, wie im Website-Code)
EF_KEY = '11D282C1-D0CF-4A4E-9060-DF6B5FC4FE4C'  # wie in import_eventfrog.py
EF_URL = 'https://api.eventfrog.net/public/v1/events'
EF_LOC_URL = 'https://api.eventfrog.net/public/v1/locations'
ZIPS = ['8001','8002','8038','8003','8036','8055','8004','8005','8064','8006','8057','8032','8044','8053','8008','8034','8047','8048','8037','8049','8046','8050','8051','8052']
HEUTE = datetime.now().strftime('%Y-%m-%d')


def get(url, headers):
    for t in range(5):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(3 * (t + 1)); continue
            raise
    raise RuntimeError('zu viele Versuche: ' + url)


def ef(url):
    return get(url, {'Authorization': 'Bearer ' + EF_KEY, 'Accept': 'application/json'})


def sb_all(path):
    out, start = [], 0
    while True:
        rows = get(SU + '/rest/v1/' + path, {'apikey': SK, 'Authorization': 'Bearer ' + SK,
                                             'Range-Unit': 'items', 'Range': f'{start}-{start + 999}'})
        out += rows
        if len(rows) < 1000:
            return out
        start += 1000


def pct(a, b):
    return f'{a} von {b} ({round(100 * a / b) if b else 0} %)'


print('=' * 64)
print('DIAGNOSE "OFFE NACH EM KONZERT" —', HEUTE, '— nur lesen')
print('=' * 64)

# ---------- FRAGE 1: Eventfrog-Locations ----------
print('\n[1] EVENTFROG: Koordinaten pro Location?')
try:
    d = ef(EF_URL + '?' + '&'.join('zip=' + z for z in ZIPS) + '&page=1&perPage=100')
    ids = sorted({str(i) for e in d.get('events', []) for i in (e.get('locationIds') or [])})
    print(f'  Events auf Seite 1: {len(d.get("events", []))} · verschiedene Location-IDs: {len(ids)}')
    locs = []
    for i in range(0, min(len(ids), 100), 50):
        q = '&'.join('id=' + urllib.parse.quote(x) for x in ids[i:i + 50])
        locs += ef(EF_LOC_URL + '?' + q).get('locations', [])
        time.sleep(0.6)
    print(f'  Locations geladen: {len(locs)}')
    if locs:
        keys = sorted({k for l in locs for k in l.keys()})
        print('  Felder einer Location:', ', '.join(keys))
        geo = [k for k in keys if re.search(r'lat|lon|lng|geo|coord|position', k, re.I)]
        print('  Felder, die nach Koordinaten aussehen:', geo or 'KEINE')
        for k in geo:
            n = sum(1 for l in locs if l.get(k) not in (None, '', 0, {}))
            print(f'    {k}: gefüllt bei {pct(n, len(locs))} · Beispiel: {json.dumps(locs[0].get(k), ensure_ascii=False)[:120]}')
        print('  Beispiel-Location (gekürzt):', json.dumps(locs[0], ensure_ascii=False)[:600])
except Exception as e:
    print('  FEHLER bei Eventfrog:', e)

# ---------- FRAGE 2: Endzeit der Events ----------
print('\n[2] SUPABASE: Endzeit der kommenden Events')
try:
    evs = sb_all(f'eventfrog_events?select=uhrzeit_start,uhrzeit_ende,venue_name,adresse,plz,kreis'
                 f'&aktiv=eq.true&or=(datum_start.gte.{HEUTE},datum_ende.gte.{HEUTE})')
    n = len(evs)
    mit_ende = sum(1 for e in evs if e.get('uhrzeit_ende'))
    print(f'  Kommende aktive Events: {n}')
    print(f'  Mit Endzeit (uhrzeit_ende): {pct(mit_ende, n)}')
    orte = {((e.get('venue_name') or '').strip().lower(), (e.get('adresse') or '').strip().lower()) for e in evs}
    mit_adr = {o for o in orte if o[1]}
    print(f'  Verschiedene Veranstaltungsorte: {len(orte)} · davon mit Adresse: {len(mit_adr)}')
    abend = [e for e in evs if (e.get('uhrzeit_start') or '')[:2].isdigit() and int(e['uhrzeit_start'][:2]) >= 17]
    print(f'  Events ab 17 Uhr: {pct(len(abend), n)}')
except Exception as e:
    print('  FEHLER bei Events:', e)

# ---------- FRAGE 3: Lokale mit Öffnungszeiten + Koordinaten ----------
print('\n[3] SUPABASE: Lokale mit brauchbaren Öffnungszeiten UND Koordinaten')
DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']


def idx(t):
    return DAYS.index(t) if t in DAYS else (EN.index(t) if t in EN else -1)


def has_day(o, d):
    part = re.sub(r'([A-Za-z]{2})\s*-\s*([A-Za-z]{2})', r'\1-\2', str(o)).split()[0] if str(o).split() else ''
    for t in part.split(','):
        t = t.strip()
        r = re.match(r'^([A-Za-z]{2})-([A-Za-z]{2})$', t)
        if r:
            a, b = idx(r.group(1)), idx(r.group(2))
            if a < 0 or b < 0:
                continue
            k = a
            for _ in range(7):
                if k == d:
                    return True
                if k == b:
                    break
                k = (k + 1) % 7
        elif idx(t) == d:
            return True
    return False


def offen(oz, d, minute):
    # gleiche Logik wie SP_OFFE v3: Tag d (0=Mo), Minute des Tages; über Mitternacht und Vortag
    yd = (d + 6) % 7
    for o in oz or []:
        r = re.search(r'(\d{1,2}):(\d{2})(?::\d{2})?\s*-\s*(\d{1,2}):(\d{2})', str(o))
        if not r:
            continue
        a = int(r.group(1)) * 60 + int(r.group(2)); b = int(r.group(3)) * 60 + int(r.group(4))
        if b == 0:
            b = 1440
        if b > a:
            if has_day(o, d) and a <= minute < b:
                return True
        else:
            if has_day(o, d) and minute >= a:
                return True
            if has_day(o, yd) and minute < b:
                return True
    return False


try:
    locs = sb_all('locations?select=id,kategorie,kreis,lat,lng,oeffnungszeiten&aktiv=eq.true')
    n = len(locs)
    def brauchbar(l):
        oz = l.get('oeffnungszeiten')
        return isinstance(oz, list) and any(re.search(r'\d{1,2}:\d{2}', str(o)) for o in oz)
    mit_oz = [l for l in locs if brauchbar(l)]
    mit_geo = [l for l in locs if l.get('lat') is not None and l.get('lng') is not None]
    beides = [l for l in mit_oz if l.get('lat') is not None and l.get('lng') is not None]
    print(f'  Aktive Lokale: {n}')
    print(f'  Mit Öffnungszeiten: {pct(len(mit_oz), n)}')
    print(f'  Mit Koordinaten:     {pct(len(mit_geo), n)}')
    print(f'  BEIDES (nutzbar):    {pct(len(beides), n)}')
    print('  Nutzbar nach Kategorie:', dict(Counter(l.get('kategorie') or '?' for l in beides).most_common()))
    print('  Nutzbar nach Kreis:    ', dict(sorted(Counter(str(l.get('kreis') or '?') for l in beides).items(), key=lambda x: (len(x[0]), x[0]))))
    fr23 = [l for l in beides if offen(l['oeffnungszeiten'], 4, 23 * 60)]
    fr23b = [l for l in beides if offen(l['oeffnungszeiten'], 4, 23 * 60 + 45)]
    print(f'  Am Freitag um 23:00 offen:            {len(fr23)}')
    print(f'  ... und um 23:45 noch offen (45 Min): {len(fr23b)}')
    print('  Freitag 23:45 nach Kreis:', dict(sorted(Counter(str(l.get('kreis') or '?') for l in fr23b).items(), key=lambda x: (len(x[0]), x[0]))))
    sa16 = [l for l in beides if offen(l['oeffnungszeiten'], 5, 16 * 60) and offen(l['oeffnungszeiten'], 5, 16 * 60 + 45)]
    print(f'  Samstag 16:00 offen und 16:45 noch offen (Tag-Event): {len(sa16)}')
except Exception as e:
    print('  FEHLER bei Lokalen:', e)

print('\nFertig. Es wurde nichts geändert.')
