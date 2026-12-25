#!/usr/bin/env python3
# STADTPULS · generate_event_pages.py — SP_PRETTY v2 (SP_SERIE v1)
# NEU SP_TEMPO v1 (15.12.2026): events-data.json + fertigs HTML in events.html (schnell + Google)
# NEU v2 (15.12.2026):
#  - EINE Seite pro Event-Serie (gleicher Titel + gleicher Ort) statt eine pro Tag
#    -> kein doppelter Inhalt mehr (Google). Alle Termine stehen auf der Seite.
#  - Stabile URL pro Serie (aendert nicht mehr jeden Tag).
#  - Nur Events mit sauberer Kategorie (sp_kat aus der offiziellen Eventfrog-Kategorie).
#  - Schema: echter Veranstalter statt "Stadtpuls", kein leerer Preis mehr,
#    ein Event-Eintrag pro Termin (max. 10).
#  - Alte Tages-URLs bleiben als Weiterleitung (noindex + canonical) erreichbar.
# Baut fuer jedes kommende Event eine eigene, fertig vorgerenderte Seite:
#   /events/<slug>/index.html   statt   event-profil.html?id=<uuid>
# Liest event-profil.html als Vorlage (Layout/CSS/JS bleiben identisch, nur
# Titel/Beschreibung/Schema werden pro Event eingesetzt).
# Schreibt zusaetzlich event-links.js (Browser) und event-links.json (fuer
# generate_sitemap.py). Alte, nicht mehr aktuelle Event-Ordner werden entfernt.
# Nur Standardbibliothek. Reihenfolge im nightly Job: DIESES Skript zuerst,
# danach generate_sitemap.py.
import json, re, urllib.request, urllib.error, os, shutil, unicodedata, datetime, hashlib, html as _html

SU = "https://pnynkzrqnfoshojqfqxn.supabase.co"
SK = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3MTg3NDEsImV4cCI6MjA5MTI5NDc0MX0.W3cOPU7lQKimHIYPc7ISuZGmOeV20GB3DEW-QdDJXZQ"
TODAY = datetime.date.today().isoformat()
OUT_DIR = "events"
TEMPLATE_FILE = "event-profil.html"

DAYS = ['So','Mo','Di','Mi','Do','Fr','Sa']
MONTHS = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez']


def fetch(path, start=0, end=999):
    req = urllib.request.Request(SU + path, headers={"apikey": SK, "Authorization": "Bearer " + SK,
                                                     "Range-Unit": "items", "Range": f"{start}-{end}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode())


def fetch_all(path, page=1000):
    out, start = [], 0
    while True:
        chunk = fetch(path, start, start + page - 1)
        out += chunk
        if len(chunk) < page:
            return out
        start += page


def series_key(ev):
    t = re.sub(r'\s+', ' ', (ev.get('titel') or '').strip().lower())
    v = re.sub(r'\s+', ' ', (ev.get('venue_name') or '').strip().lower())
    return t + '|' + v


def series_slug(ev):
    base = slugify(ev.get('titel') or 'event') or 'event'
    h = hashlib.sha1(series_key(ev).encode('utf-8')).hexdigest()[:8]
    return f"{base}-{h}"


def fmt_term(ev):
    _us = (ev.get("uhrzeit_start") or "")[:5]
    return fmt_date(ev) + (f' · {_us} Uhr' if _us and _us != '00:00' else '')


def slugify(text):
    text = unicodedata.normalize('NFKD', text or '').encode('ascii', 'ignore').decode('ascii')
    text = text.lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return re.sub(r'-+', '-', text).strip('-')[:60].strip('-')


def event_slug(ev):
    base = slugify(ev.get('titel') or 'event')
    short = (ev.get('id') or '')[:8]
    return f"{base}-{short}" if base else short


def fmt_date(ev):
    try:
        d = datetime.date.fromisoformat(ev['datum_start'])
        jsday = (d.weekday() + 1) % 7  # 0=So ... 6=Sa, wie JS getDay()
        return f"{DAYS[jsday]}, {d.day}. {MONTHS[d.month-1]} {d.year}"
    except Exception:
        return ev.get('datum_start') or ''


def _smart_trunc(t, n=160):
    t = (t or '').strip()
    if len(t) <= n:
        return t
    cut = t[:n]; sp = cut.rfind(' ')
    return (cut[:sp] if sp > 60 else cut).rstrip(' ,;:–-') + '…'


def render_page(template, ev, termine):
    slug = series_slug(ev)
    url_path = f"/events/{slug}/"
    canonical = f"https://depuls.ch{url_path}"
    titel = ev.get('titel') or 'Event'
    titel_esc = _html.escape(titel)
    beschreibung_html = (ev.get('beschreibung') or '').strip()
    _plain = re.sub(r'\\s{2,}', ' ', re.sub(r'(?is)<[^>]+>', ' ', beschreibung_html).replace('&nbsp;',' ')).strip()
    desc_short = _smart_trunc(_plain) if _plain else f"{titel} — {fmt_date(ev)} in Zürich. Tickets und Details auf Stadtpuls."
    desc_esc = _html.escape(desc_short)
    bild = ev.get('bild_url') or 'https://depuls.ch/og-events.jpg'
    full_title = f"{titel_esc} — Event Zürich | Stadtpuls"

    out = template

    out = out.replace(
        '<title>Event Zürich | Stadtpuls</title>',
        f'<title>{full_title}</title>', 1)

    out = out.replace(
        '<meta name="description" content="Event in Zürich — Details, Tickets, Karte und Bewertungen auf Stadtpuls.">\n'
        '<link id="canonical" rel="canonical" href="https://depuls.ch/event-profil.html">',
        f'<meta name="description" content="{desc_esc}">\n<link id="canonical" rel="canonical" href="{canonical}">', 1)

    out = out.replace('content="https://depuls.ch/og-events.jpg"', f'content="{bild}"')
    out = out.replace(
        '<meta id="og-title" property="og:title" content="Event Zürich | Stadtpuls">',
        f'<meta id="og-title" property="og:title" content="{titel_esc} | Stadtpuls Zürich">', 1)
    out = out.replace(
        '<meta id="og-desc" property="og:description" content="Event in Zürich auf Stadtpuls.">',
        f'<meta id="og-desc" property="og:description" content="{desc_esc}">', 1)
    out = out.replace(
        '<meta id="og-url" property="og:url" content="https://depuls.ch/event-profil.html">',
        f'<meta id="og-url" property="og:url" content="{canonical}">', 1)
    out = out.replace(
        '<meta id="tw-title" name="twitter:title" content="Event Zürich | Stadtpuls">',
        f'<meta id="tw-title" name="twitter:title" content="{titel_esc} | Stadtpuls">', 1)
    out = out.replace(
        '<meta id="tw-desc" name="twitter:description" content="Event in Zürich auf Stadtpuls.">',
        f'<meta id="tw-desc" name="twitter:description" content="{desc_esc}">', 1)

    def _ev_schema(x):
        sd = x['datum_start'] + (f"T{x['uhrzeit_start'][:5]}" if x.get('uhrzeit_start') and x['uhrzeit_start'][:5] != '00:00' else '')
        o = {
            "@context": "https://schema.org", "@type": "Event",
            "name": titel, "description": desc_short, "url": canonical,
            "startDate": sd,
            "endDate": x.get('datum_ende') or x['datum_start'],
            "eventStatus": "https://schema.org/EventScheduled",
            "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
            "inLanguage": "de-CH",
            "isAccessibleForFree": x.get('eintritt_typ') == 'kostenlos',
            "location": {"@type": "Place", "name": x.get('venue_name') or 'Zürich',
                         "address": {"@type": "PostalAddress", "streetAddress": x.get('adresse') or '',
                                     "postalCode": x.get('plz') or '', "addressLocality": "Zürich", "addressCountry": "CH"}},
            "image": bild,
        }
        if x.get('veranstalter'):
            o["organizer"] = {"@type": "Organization", "name": x['veranstalter']}
        if x.get('ticket_url'):
            off = {"@type": "Offer", "url": x['ticket_url'], "availability": "https://schema.org/InStock"}
            if x.get('eintritt_typ') == 'kostenlos':
                off.update({"price": "0", "priceCurrency": "CHF"})
            o["offers"] = off
        return o
    schema = [_ev_schema(x) for x in termine[:10]]
    if len(schema) == 1:
        schema = schema[0]
    schema_json = json.dumps(schema, ensure_ascii=False).replace('</', '<\\/')
    # Event-Schema (JSON-LD) sauber in de <head> iifüege — direkt vor </head>
    out = out.replace(
        '</head>',
        f'<script id="event-schema" type="application/ld+json">{schema_json}</script>\n</head>', 1)

    out = out.replace('<body>', f'<body data-event-id="{ev["id"]}">', 1)

    _us = (ev.get("uhrzeit_start") or "")[:5]
    _ue = (ev.get("uhrzeit_ende") or "")[:5]
    _zeit = (f' · {_html.escape(_us)}' + (f'–{_html.escape(_ue)}' if _ue and _ue != _us else '') + ' Uhr') if _us and _us != '00:00' else ''  # 00:00 = ganztägig
    _veranst = f'<p style="color:#999;font-size:12px;margin-bottom:14px">Veranstalter: {_html.escape(ev.get("veranstalter"))}</p>' if ev.get("veranstalter") else ''
    _body = beschreibung_html if beschreibung_html else f'<p>{desc_esc}</p>'
    _termine_html = ''
    if len(termine) > 1:
        _li = ''.join(f'<li>{_html.escape(fmt_term(x))}</li>' for x in termine[:30])
        _mehr = f'<li>… und {len(termine) - 30} weitere Termine</li>' if len(termine) > 30 else ''
        _termine_html = (f'<p style="color:#c8ff00;font-size:11px;letter-spacing:2px;margin:10px 0 6px">'
                         f'{len(termine)} TERMINE</p><ul style="font-size:12px;color:#ccc;line-height:1.8;'
                         f'margin:0 0 16px;padding-left:18px">{_li}{_mehr}</ul>')
    _credit = f'<p style="color:#666;font-size:10px;margin-top:10px">Bild © {_html.escape(ev.get("bild_credit"))}</p>' if (ev.get("bild_credit") and ev.get("bild_url")) else ''
    fallback = (
        f'<div class="ssr-fallback" style="max-width:640px;margin:40px auto;padding:0 20px;'
        f'font-family:\'DM Mono\',monospace;color:#e8e4d9">'
        f'<h1 style="font-size:22px;margin-bottom:8px">{titel_esc}</h1>'
        f'<p style="color:#999;font-size:12px;margin-bottom:6px">'
        f'{_html.escape(fmt_date(ev))}{_zeit}'
        f' · {_html.escape(ev.get("venue_name") or "Zürich")}</p>'
        f'{_veranst}'
        f'{_termine_html}'
        f'<div style="font-size:13px;line-height:1.7">{_body}</div>'
        f'{_credit}'
        f'</div>'
    )
    out = out.replace('<div id="page">', f'<div id="page">{fallback}', 1)

    out = out.replace(
        '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>',
        '<script src="/event-links.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>', 1)

    for name in ['index.html', 'gastro.html', 'nachtleben.html', 'events.html', 'shopping.html',
                 'dating.html', 'community.html', 'datenschutz.html', 'gps.html', 'marktplatz.html',
                 'impressum.html', 'jobs.html', 'kontakt.html', 'login.html', 'mobilitaet.html',
                 'musik.html', 'news.html', 'partners.html', 'platzierung.html', 'quartiere.html',
                 'sp-track.js', 'favicon.svg']:
        out = out.replace(f'href="{name}"', f'href="/{name}"')
        out = out.replace(f'src="{name}"', f'src="/{name}"')

    return out, slug, url_path


def redirect_stub(target_url, titel):
    t = _html.escape(titel or 'Event')
    u = _html.escape(target_url)
    return ('<!DOCTYPE html><html lang="de-CH"><head><meta charset="UTF-8">'
            f'<title>{t} | Stadtpuls</title><meta name="robots" content="noindex,follow">'
            f'<link rel="canonical" href="https://depuls.ch{u}">'
            f'<meta http-equiv="refresh" content="0; url={u}">'
            f'<script>location.replace("{u}")</script></head>'
            f'<body><a href="{u}">{t}</a></body></html>')


# SP_TEMPO v1: schnelli Event-Liste fuer events.html + Startsiite.
#  - events-data.json: naechschti 7 Taeg, nur Events mit Kategorie (sp_kat),
#    schlanki Felder -> 1 statischi Datei vom GitHub-CDN statt grossi DB-Abfrag.
#  - events.html: die gliiche Events als fertigs HTML (fuer Google & ohni JS).
SSR_START, SSR_END = '<!--SP_SSR_START-->', '<!--SP_SSR_END-->'
FAST_FIELDS = ('id,titel,datum_start,uhrzeit_start,kreis,venue_name,eintritt_typ,'
               'ticket_url,bild_url,featured,boost_tier,boost_until,push_von,push_bis,sp_kat')


def write_fast_list(links):
    end = (datetime.date.fromisoformat(TODAY) + datetime.timedelta(days=6)).isoformat()
    q = (f"/rest/v1/eventfrog_events?select={FAST_FIELDS}&aktiv=eq.true&sp_kat=not.is.null"
         f"&datum_start=gte.{TODAY}&datum_start=lte.{end}&order=datum_start.asc,uhrzeit_start.asc")
    try:
        rows = fetch_all(q)
    except Exception as e:
        print(f"generate_event_pages.py: events-data.json NICHT erneuert ({e}) — events.html laedt direkt aus der DB.")
        return
    out = []
    for r in rows:
        u = links.get(r.get('id'))
        if u:
            r['u'] = u
        out.append({k: v for k, v in r.items() if v not in (None, '', False)})
    with open('events-data.json', 'w', encoding='utf-8') as f:
        json.dump({'datum': TODAY, 'bis': end, 'events': out}, f, ensure_ascii=False, separators=(',', ':'))

    # Fertigs HTML in events.html (jedi Serie 1x, chronologisch)
    try:
        page = open('events.html', encoding='utf-8').read()
    except OSError:
        return
    if SSR_START not in page or SSR_END not in page:
        print("generate_event_pages.py: events.html ohne SP_SSR-Marker — HTML-Liste uebersprungen.")
        return
    seen, items = set(), []
    for r in out:
        k = ((r.get('titel') or '').strip().lower(), (r.get('venue_name') or '').strip().lower())
        if k in seen:
            continue
        seen.add(k)
        d = datetime.date.fromisoformat(r['datum_start'])
        when = f"{DAYS[(d.weekday() + 1) % 7]} {d.day}. {MONTHS[d.month - 1]}"
        if r.get('uhrzeit_start') and r['uhrzeit_start'][:5] != '00:00':
            when += f" · {r['uhrzeit_start'][:5]}"
        meta = ' · '.join(x for x in [when, r.get('venue_name'), f"Kreis {r['kreis']}" if r.get('kreis') else None] if x)
        href = r.get('u') or f"/event-profil.html?id={r['id']}"
        items.append(f'<li><a href="{_html.escape(href)}">{_html.escape(r.get("titel") or "Event")}</a>'
                     f'<span>{_html.escape(meta)}</span></li>')
    block = (f'{SSR_START}<ul class="sp-ssr" aria-label="Events in Zürich, nächste 7 Tage">'
             + ''.join(items) + f'</ul>{SSR_END}')
    a, b = page.index(SSR_START), page.index(SSR_END) + len(SSR_END)
    open('events.html', 'w', encoding='utf-8').write(page[:a] + block + page[b:])
    print(f"generate_event_pages.py: events-data.json ({len(out)} Termine, {TODAY}–{end}), "
          f"{len(items)} Events als HTML in events.html.")


def main():
    base = (f"/rest/v1/eventfrog_events?select=id,ef_id,titel,beschreibung,datum_start,datum_ende,"
            f"uhrzeit_start,uhrzeit_ende,veranstalter,bild_credit,venue_name,adresse,plz,kreis,eintritt_typ,ticket_url,bild_url,aktiv,sp_kat"
            f"&or=(datum_start.gte.{TODAY},datum_ende.gte.{TODAY})&aktiv=eq.true&order=datum_start.asc,uhrzeit_start.asc")
    try:
        evs = fetch_all(base)
        has_kat = True
    except urllib.error.HTTPError:
        # Spalte sp_kat no nöd aagleit -> alli Events (alts Verhalte), aber trotzdem Serie
        evs = fetch_all(base.replace(',sp_kat', ''))
        has_kat = False
    template = open(TEMPLATE_FILE, encoding='utf-8').read()

    # Nur saubere Events: offizielli Kategorie, oder kei Eventfrog-Event (z.B. Self-Serve)
    def ok(ev):
        if not ev.get('id') or not ev.get('datum_start'):
            return False
        if not has_kat:
            return True
        return bool(ev.get('sp_kat')) or 'eventfrog.ch' not in (ev.get('ticket_url') or '')
    evs = [e for e in evs if ok(e)]

    series = {}
    for ev in evs:
        series.setdefault(series_key(ev), []).append(ev)

    links = {}
    valid = set()
    stubs = 0
    for key, termine in series.items():
        termine.sort(key=lambda x: (x.get('datum_start') or '', x.get('uhrzeit_start') or ''))
        main_ev = termine[0]
        html_out, slug, url_path = render_page(template, main_ev, termine)
        valid.add(slug)
        d = os.path.join(OUT_DIR, slug)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html_out)
        for x in termine:
            links[x['id']] = url_path
            if x.get('ef_id') and x['ef_id'] != x['id']:
                links[x['ef_id']] = url_path
            # alti Tages-URL als Wiiterleitig (kei 404 für bestehendi Links)
            old = event_slug(x)
            if old != slug and old not in valid:
                od = os.path.join(OUT_DIR, old)
                os.makedirs(od, exist_ok=True)
                open(os.path.join(od, 'index.html'), 'w', encoding='utf-8').write(redirect_stub(url_path, x.get('titel')))
                valid.add(old)
                stubs += 1

    removed = 0
    if os.path.isdir(OUT_DIR):
        for name in os.listdir(OUT_DIR):
            full = os.path.join(OUT_DIR, name)
            if os.path.isdir(full) and name not in valid and name != 'iigeh':
                shutil.rmtree(full)
                removed += 1

    open('event-links.js', 'w', encoding='utf-8').write('window.SP_EVENT_LINKS=' + json.dumps(links, ensure_ascii=False) + ';')
    open('event-links.json', 'w', encoding='utf-8').write(json.dumps(links, ensure_ascii=False))
    write_fast_list(links)

    print(f"generate_event_pages.py: {len(series)} Event-Seiten (Serien) aus {len(evs)} Terminen, "
          f"{stubs} Weiterleitungen, {removed} veraltete entfernt, Kategorie-Filter {'aktiv' if has_kat else 'AUS (sp_kat fehlt)'}.")


if __name__ == '__main__':
    main()
