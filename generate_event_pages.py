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

    # SP_NAECHSTER v1 (28.12.2026): alle Termine der Serie mitgeben. Ist der erste vorbei, zeigt die Seite den nächsten.
    _ids = ','.join(str(x['id']) for x in termine[:60])
    out = out.replace('<body>', f'<body data-event-id="{ev["id"]}" data-termine="{_ids}">', 1)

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
    # SP_ALT v1 (25.12.2026): Event-Bild mit Bildbeschriftig (Google-Bildersuche)
    _alt = _html.escape(f"{titel}, Event in Zürich" + (f", {ev.get('venue_name')}" if ev.get('venue_name') else ''))
    _bild_html = (f'<img src="{_html.escape(ev["bild_url"])}" alt="{_alt}" style="display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;border-radius:10px;margin:0 0 16px" onerror="this.remove()">') if str(ev.get('bild_url') or '').startswith('http') else ''
    fallback = (
        f'<div class="ssr-fallback" style="max-width:640px;margin:40px auto;padding:0 20px;'
        f'font-family:\'DM Mono\',monospace;color:#e8e4d9">'
        f'<h1 style="font-size:22px;margin-bottom:8px">{titel_esc}</h1>'
        f'{_bild_html}'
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


# SP_ALLE v1 (25.12.2026): events-alle.json = alli Termin bis Ende vom 6. Monet fuer Timeline, Kalender + Suechi in events.html.
#  Kompakt: s = Serie [titel, ort, kreis, eintritt, bild, kategorie, url], t = Termin [serie, id, datum, zeit, push?]
def write_all_list(links):
    n = datetime.date.fromisoformat(TODAY)
    m = n.year * 12 + n.month - 1 + 7
    end = (datetime.date(m // 12, m % 12 + 1, 1) - datetime.timedelta(days=1)).isoformat()
    q = (f"/rest/v1/eventfrog_events?select={FAST_FIELDS}&aktiv=eq.true&sp_kat=not.is.null"
         f"&datum_start=gte.{TODAY}&datum_start=lte.{end}&order=datum_start.asc,uhrzeit_start.asc,id.asc")
    try:
        rows = fetch_all(q)
    except Exception as e:
        print(f"generate_event_pages.py: events-alle.json NICHT erneuert ({e}).")
        return
    if not rows:
        print("generate_event_pages.py: events-alle.json NICHT erneuert (keine Events).")
        return
    bilder = [r['bild_url'] for r in rows if r.get('bild_url')]
    pre = ''
    if bilder:
        c = {}
        for b in bilder:
            p = b.rsplit('/', 1)[0] + '/'
            c[p] = c.get(p, 0) + 1
        pre = max(c, key=c.get)
    s, idx, t, seen = [], {}, [], set()
    for r in rows:
        if r['id'] in seen:
            continue
        seen.add(r['id'])
        b = r.get('bild_url') or ''
        if pre and b.startswith(pre):
            b = '~' + b[len(pre):]
        serie = [r.get('titel') or 'Event', r.get('venue_name') or '', r.get('kreis') or 0, r.get('eintritt_typ') or '',
                 b, r['sp_kat'], links.get(r['id']) or '']
        k = json.dumps(serie, ensure_ascii=False)
        if k not in idx:
            idx[k] = len(s)
            s.append(serie)
        z = (r.get('uhrzeit_start') or '')[:5]
        x = [idx[k], r['id'], r['datum_start'], '' if z == '00:00' else z]
        push = {f: r[f] for f in ('featured', 'boost_tier', 'boost_until', 'push_von', 'push_bis') if r.get(f)}
        if push:
            x.append(push)
        t.append(x)
    with open('events-alle.json', 'w', encoding='utf-8') as f:
        json.dump({'v': 1, 'datum': TODAY, 'bis': end, 'b': pre, 's': s, 't': t}, f, ensure_ascii=False, separators=(',', ':'))
    print(f"generate_event_pages.py: events-alle.json ({len(t)} Termine, {len(s)} Serien, {TODAY}–{end}).")


# SP_KATSEITEN v1 (25.12.2026): 12 festi Übersichtssiite, wo uf ALLI Events verlinked (susch findt Google sie nur i de Sitemap)
KATSEITEN = {
    'konzert': ('konzerte', 'Konzerte', 'Konzerte und Live-Musik'), 'party': ('party', 'Partys', 'Partys und Clubnächte'),
    'klassik': ('klassik-oper', 'Klassik & Oper', 'Klassische Konzerte und Opern'), 'comedy': ('comedy', 'Comedy', 'Comedy, Stand-up und Impro'),
    'buehne': ('theater-show', 'Theater & Show', 'Theater, Musicals und Shows'), 'kunst': ('kunst-ausstellungen', 'Kunst & Ausstellungen', 'Ausstellungen, Kunst und Vernissagen'),
    'fuehrig': ('fuehrungen-vortraege', 'Führungen & Vorträge', 'Führungen, Vorträge und Lesungen'), 'kurs': ('kurse-workshops', 'Kurse & Workshops', 'Kurse und Workshops'),
    'food': ('essen-trinken', 'Essen & Trinken', 'Kulinarische Events, Tastings und Märkte'), 'sport': ('sport-gesundheit', 'Sport & Gesundheit', 'Sport, Yoga und Gesundheit'),
    'familie': ('familie-kids', 'Familie & Kids', 'Events für Familien und Kinder'), 'freiziit': ('freizeit', 'Freizeit', 'Freizeit, Treffen und Community'),
}
KAT_DIRS = {v[0] for v in KATSEITEN.values()}
MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']


def kat_key(ev):
    k = ev.get('sp_kat')
    return k if k in KATSEITEN else 'freiziit'


def kommend(termine):
    """Nächster Termin ab heute; bei laufenden Events (z.B. Ausstellung) der laufende."""
    for x in termine:
        if (x.get('datum_start') or '') >= TODAY:
            return x
    return termine[-1]


def _wann(e):
    """Datum, oder «läuft bereits» bei Events, die schon begonnen haben."""
    return fmt_date(e) if (e.get("datum_start") or "") >= TODAY else "läuft bereits"


def mehr_block(kat, slug, liste):
    """6 weitere Events derselben Kategorie + Link auf die Übersicht."""
    pfad, name, _ = KATSEITEN[kat]
    pos = next((i for i, x in enumerate(liste) if x[0] == slug), 0)
    nb = [liste[(pos + i) % len(liste)] for i in range(1, min(7, len(liste)))]
    li = ''.join(f'<li style="margin:0 0 8px"><a href="/events/{s}/" style="color:#e8e4d9">{_html.escape(e.get("titel") or "Event")}</a> <span style="color:#999">· {_html.escape(_wann(e))}</span></li>'
                 for s, e in nb)
    return ('<!-- SP_MEHR v1 --><section style="max-width:900px;margin:40px auto;padding:0 20px;font-family:\'DM Mono\',monospace;font-size:13px;line-height:1.6;color:#e8e4d9">'
            f'<h2 style="font-size:16px;font-weight:500;margin:0 0 12px">Weitere Events: {_html.escape(name)}</h2><ul style="list-style:none;margin:0 0 14px;padding:0">{li}</ul>'
            f'<a href="/events/{pfad}/" style="color:#c8ff00">Alle {_html.escape(name)} in Zürich →</a></section>\n')


def write_kat_pages(nach_kat):
    nav_alle = [(v[0], v[1]) for k, v in KATSEITEN.items() if nach_kat.get(k)]
    for kat, (pfad, name, wort) in KATSEITEN.items():
        liste = nach_kat.get(kat) or []
        monate, items = {}, []
        for i, (s, e) in enumerate(liste):
            d = max(e.get('datum_start') or TODAY, TODAY)[:7]
            wann = fmt_date(e) if (e.get('datum_start') or '') >= TODAY else 'läuft bereits'
            us = (e.get('uhrzeit_start') or '')[:5]
            if us and us != '00:00' and (e.get('datum_start') or '') >= TODAY:
                wann += f' · {us}'
            meta = ' · '.join(str(x) for x in [wann, e.get('venue_name'), f"Kreis {e['kreis']}" if e.get('kreis') else None] if x)
            monate.setdefault(d, []).append(f'<li><a href="/events/{s}/">{_html.escape(e.get("titel") or "Event")}</a><span>{_html.escape(meta)}</span></li>')
            if i < 100:
                items.append({"@type": "ListItem", "position": i + 1, "name": e.get('titel') or 'Event', "url": f"https://depuls.ch/events/{s}/"})
        bloecke = ''.join(f'<h2>{MONATE[int(m[5:7]) - 1]} {m[:4]}</h2><ul class="l">{"".join(v)}</ul>' for m, v in sorted(monate.items()))
        if not bloecke:
            bloecke = '<p class="i">Im Moment ist hier nichts angekündigt. Schau bei den anderen Kategorien vorbei.</p>'
        nav = ''.join(f'<a href="/events/{p}/"{" class=on" if p == pfad else ""}>{_html.escape(n)}</a>' for p, n in nav_alle)
        n = _html.escape(name)
        titel = f'{n} in Zürich: alle Termine | Stadtpuls'
        desc = _html.escape(f'{wort} in Zürich: {len(liste)} kommende Events mit Datum, Ort und Kreis. Jede Nacht aktualisiert.')
        url = f'https://depuls.ch/events/{pfad}/'
        ld = json.dumps([{"@context": "https://schema.org", "@type": "CollectionPage", "name": f"{name} in Zürich", "url": url, "inLanguage": "de-CH",
                          "mainEntity": {"@type": "ItemList", "numberOfItems": len(liste), "itemListElement": items}},
                         {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                             {"@type": "ListItem", "position": 1, "name": "Stadtpuls", "item": "https://depuls.ch/"},
                             {"@type": "ListItem", "position": 2, "name": "Events", "item": "https://depuls.ch/events.html"},
                             {"@type": "ListItem", "position": 3, "name": name, "item": url}]}], ensure_ascii=False).replace('</', '<\\/')
        page = f"""<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>{titel}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{titel}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_CH">
<meta property="og:site_name" content="Stadtpuls">
<meta property="og:image" content="https://depuls.ch/og-events.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld}</script>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,900&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{background:#04040a;color:#e8e4d9;font-family:'DM Mono',monospace;min-height:100vh}}
header{{padding:18px 22px;border-bottom:1px solid #14141f}}
main{{max-width:900px;margin:0 auto;padding:44px 22px 70px}}
.e{{font-size:12px;color:#ff2d00}}.e a{{color:inherit;text-decoration:none}}
h1{{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:clamp(40px,9vw,76px);line-height:.95;margin:14px 0 0;overflow-wrap:anywhere}}
h1 span{{color:#ff2d00;display:block}}
.i{{font-size:14px;line-height:1.7;color:#bdb9ae;margin-top:18px;max-width:600px}}
.k{{display:flex;flex-wrap:wrap;gap:8px;margin-top:26px}}
.k a{{border:1px solid #ffffff2e;border-radius:30px;padding:10px 14px;font-size:13px;color:#e8e4d9;text-decoration:none}}
.k a.on{{background:#c8ff00;border-color:#c8ff00;color:#04040a}}
h2{{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;text-transform:uppercase;font-size:28px;color:#c8ff00;margin:44px 0 8px}}
.l{{list-style:none}}.l li{{padding:13px 0;border-bottom:1px solid #ffffff14}}
.l a{{display:block;font-size:15px;line-height:1.45;color:#ffffff;text-decoration:none}}.l a:hover{{color:#ff2d00}}
.l span{{display:block;font-size:12px;line-height:1.5;color:#a5a196;margin-top:4px}}
.c{{display:inline-block;margin-top:40px;color:#c8ff00;font-size:14px}}
footer{{padding:20px 22px;border-top:1px solid #14141f;font-size:12px;color:#8a8778}}footer a{{color:inherit}}
</style>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-R1B1HL5W61"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-R1B1HL5W61');</script>
</head>
<body>
<!-- SP_KATSEITEN v1 -->
<header><a href="/">STADTPULS</a></header>
<main>
<p class="e"><a href="/events.html">Events</a> › {n}</p>
<h1>{n}<span>in Zürich</span></h1>
<p class="i">{_html.escape(wort)} in Zürich: {len(liste)} kommende Events mit Datum, Ort und Kreis. Jede Nacht aktualisiert.</p>
<nav class="k" aria-label="Event-Kategorien">{nav}</nav>
{bloecke}
<a class="c" href="/events/iigeh/">Eigenen Event gratis eintragen →</a>
</main>
<footer>© 2026 depuls.ch · <a href="/datenschutz.html">Datenschutz</a> · <a href="/impressum.html">Impressum</a> · <a href="/agb.html">AGB</a></footer>
</body>
</html>
"""
        os.makedirs(os.path.join(OUT_DIR, pfad), exist_ok=True)
        open(os.path.join(OUT_DIR, pfad, 'index.html'), 'w', encoding='utf-8').write(page)
    return len(nav_alle)


# Einmalig: Events, wo am 28.12.2026 bim grosse Uffrische en neue Titel übercho händ (alt -> neu)
UMZUG_2812 = {
    "3-day-course-global-development-with-local-impact-ae83ceee": "3-day-course-global-cooperation-with-local-impact-d709ade9",
    "30-jan-mike-casa-show-uf-schwiizerdutsch-robin-s-zurich-d246b38c": "30-jan-mike-casa-uf-schwiizerdutsch-tryout-robin-s-zurich-bed3d946",
    "ableton-live-female-producer-advanced-kurs-7866f6f8": "djkids-schnuppertermin-dj-kurs-fur-kinder-1014-5f29eca4",
    "afro-culture-mix-new-year-party-ba7c3d83": "new-year-party-cdd96d0c",
    "banger-new-year-89ff18ec": "silvester-dance-c57b3e38",
    "befreie-deine-naturliche-stimme-cb30c208": "die-naturliche-stimme-befreien-77311f62",
    "bergmal-presents-hubris-ch-support-tba-3aa54870": "bergmal-presents-hubris-ch-alles-club-br-ch-d4c43f13",
    "bernhard-comedy-mixed-show-af3b70d4": "bernhard-comedy-mixed-show-mit-charles-nguela-uvm-af8a9366",
    "bitcoin-verwahren-dein-sicherheitskonzept-fur-die-zukunft-d6366ba4": "der-bitcoin-sicherheitscheck-wie-sicher-ist-dein-bitcoin-5b43c011",
    "christmas-card-watercolor-workshop-7de61d9d": "landscape-watercolor-workshop-4ef5f78e",
    "conscious-dating-cacao-ceremony-new-years-edition-2b241349": "conscious-dating-cacao-ceremony-05-02-singles-gathering-0b76a728",
    "das-wilde-in-uns-die-welt-der-grizzlys-und-unsere-menschli-501e250e": "das-wilde-in-uns-495a9b90",
    "deutschschweizer-redemeisterschaften-division-e-conference-0dfa3009": "division-e-conference-deutschschweizer-redemeisterschafte-84a41c68",
    "die-arzte-9789effc": "die-arzte-sold-out-37416338",
    "dirk-steffens-hoffnungslos-optimistisch-a17eaca2": "sabine-und-dirk-steffens-hoffnungslos-optimistisch-a82b19bc",
    "foodtour-28-10-26-18h-neu-17-3-27-18h-a12e773e": "foodtour-17-3-27-18h-86a020d8",
    "free-friends-longevity-speed-friending-social-jam-5c504591": "friends-longevity-speed-friending-social-jam-free-cf53d558",
    "free-real-longevity-vs-hype-new-friends-5561abfa": "real-longevity-vs-hype-new-friends-free-8beb587c",
    "free-social-jam-music-new-friends-connection-721da568": "social-jam-music-new-friends-connection-free-85ed3efc",
    "free-speed-friending-meet-new-friends-in-zurich-c30e35df": "speed-friending-meet-new-friends-in-zurich-free-e0c1d912",
    "gesangskurs-circlesongs-ac92a4fb": "gesangskurs-singkreis-84fafb6c",
    "gigi-moto-und-jp-von-dach-duo-konzert-musikclub-roslischu-b1538870": "duo-konzert-gigi-moto-und-jp-von-dach-musikclub-roslischuur-ea3893ab",
    "glaube-liebe-hoffnung-ect-7bf0e40d": "glaube-liebe-hoffnung-etc-b576498e",
    "gratis-freunde-longevity-speed-friending-social-jam-edb6fcf8": "freunde-longevity-speed-friending-social-jam-gratis-e1276926",
    "gratis-langlebigkeit-fakten-statt-hype-neue-freunde-16ad652c": "langlebigkeit-fakten-statt-hype-neue-freunde-gratis-edbea604",
    "gratis-social-jam-musik-neue-freunde-70dcc7af": "social-jam-musik-neue-freunde-gratis-3c28e913",
    "gratis-speed-friending-neue-freunde-in-zurich-a5c676de": "speed-friending-neue-freunde-in-zurich-gratis-73cd665e",
    "heaven-haven-962568d7": "heaven-haven-a-spiritual-pilgrimage-6c17d9b7",
    "heaven-haven-a7278970": "heaven-haven-a-spiritual-pilgrimage-471e3b5a",
    "heimweh-8bf3ac8c": "heimweh-auf-grosser-frundschaft-jubilaumstournee-0ab80373",
    "https-zko-ch-events-zuerich-barock-mit-rachel-podger-8bd5624b": "zurich-barock-mit-rachel-podger-3354b640",
    "irina-sings-arleta-a-greek-night-kastrinidis-bakalidis-d6da07ed": "a-tribute-to-arleta-irina-kastrinidis-georgios-bakalidis-25cdc1a7",
    "jugendsinfonieorchester-aargau-illusion-043a3c27": "jugend-sinfonieorchester-aargau-illusion-2ee6d0d6",
    "laurel-bloom-tba-f9746828": "laurel-bloom-lezaam-beets-9486e626",
    "lover-s-only-sundays-for-singles-0a3d8f4d": "lovers-only-sundays-for-singles-60cd249b",
    "mandora-x-move-infinity-poltergst-mdze-bc833e37": "abstract-w-charleen-herzig-michael-klotz-kntrlvrlst-fa0ba05a",
    "martin-rutter-schluss-aus-9b94ec05": "martin-rutter-mit-schluss-aus-im-hallenstadion-zurich-693d393c",
    "meetbychance-singles-treffen-zufallig-singles-f91cf294": "meetbychance-ch-zufallig-singles-begegnen-96dea40f",
    "millennials-7998d2c7": "millennial-party-21f5f9dd",
    "palais54-2027-looks-good-on-you-d48dd6c5": "palais54-new-year-s-eve-2027-looks-good-on-you-98dd4ad7",
    "prison-break-vs-reality-mit-jens-soring-1f43ee24": "buck-dich-nicht-mit-jens-soring-b75817d9",
    "salsa-bachata-event-eb2fe797": "25-jahre-salsa-people-salsa-bachata-in-zurich-ed039fb0",
    "salsa-cubana-einsteiger-kurs-sc1c-kurstag-donnerstag-0da9cab6": "salsa-cubana-einsteiger-sc1c-8864c376",
    "sextiae-social-club-studio-bellerive-a5202349": "sextiae-social-club-x-studio-bellerive-d719ccc9",
    "silvester-brewdaz-deluxe-edition-c098493a": "silvester-brewdaz-open-bar-f69991e7",
    "society-live-katharina-amalia-at-flamingo-club-zurich-bcd5076f": "society-live-katharina-amalia-flamingo-club-zurich-8b43b732",
    "start-2027-with-colour-abstract-painting-workshop-in-zurich-41b1d81b": "start-2027-with-colour-intuitive-painting-workshop-9810b208",
    "women-in-retail-friends-x-personal-finance-with-nadine-53c450b9": "women-in-retail-x-personal-finance-with-nadine-83038fe3",
    "zuri-4-zurcher-13-3-27-16-uhr-3bb05a67": "zuri-4-zurcher-11-3-27-18-uhr-bd087eb7",
    "zurich-mamma-mia-the-ultimative-abba-night-4a1b3df6": "zurich-gimme-gimme-party-mitsing-show-abba-hits-7a529572",
    "zurich-mamma-mia-the-ultimative-abba-night-bcffa6d8": "zurich-gimme-gimme-party-mitsing-show-abba-hits-52fdcf73"
}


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
    nach_kat = {}
    for key, termine in series.items():
        termine.sort(key=lambda x: (x.get('datum_start') or '', x.get('uhrzeit_start') or ''))
        nach_kat.setdefault(kat_key(termine[0]), []).append((series_slug(termine[0]), kommend(termine)))
    for v in nach_kat.values():
        v.sort(key=lambda x: (max(x[1].get('datum_start') or '', TODAY), x[1].get('uhrzeit_start') or '', x[0]))
    for key, termine in series.items():
        main_ev = termine[0]
        html_out, slug, url_path = render_page(template, main_ev, termine)
        _k = kat_key(main_ev)
        _f = html_out.rfind('<footer>')
        if _f > 0:
            html_out = html_out[:_f] + mehr_block(_k, slug, nach_kat[_k]) + html_out[_f:]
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

    # SP_UMZUG v2 (28.12.2026): Het en Event en neue Titel, findet me en über sini Nummere vom letschte Lauf.
    try:
        with open('event-links.json', encoding='utf-8') as f:
            letscht = json.load(f)
    except (OSError, ValueError):
        letscht = {}
    neu_titel = {}
    for _id, _u in letscht.items():
        if _id in links and links[_id] != _u:
            neu_titel.setdefault(_u.strip('/').split('/')[-1], links[_id].strip('/').split('/')[-1])
    for _alt, _neu in UMZUG_2812.items():
        if _alt not in valid and _neu in valid and not os.path.exists(os.path.join(OUT_DIR, _alt)):
            os.makedirs(os.path.join(OUT_DIR, _alt))
            with open(os.path.join(OUT_DIR, _alt, 'index.html'), 'w', encoding='utf-8') as f:
                f.write(redirect_stub(f'/{OUT_DIR}/{_neu}/', 'Event'))

    removed = behalten = umzogen = 0
    # SP_UMZUG v1 (25.12.2026): Het e Serie en neue Ort (oder zum erste Mal eine), änderet d Adrässe.
    # Di alt Adrässe zeigt denn uf di neu, statt dass Google es 404 überchunnt.
    haupt = {}
    for termine in series.values():
        haupt.setdefault(slugify(termine[0].get('titel') or 'event') or 'event', []).append(series_slug(termine[0]))

    def umzug(alt_name, alt_html):
        m = re.fullmatch(r'(.+)-[0-9a-f]{8}', alt_name)
        ziel = haupt.get(m.group(1)) if m else None
        if neu_titel.get(alt_name) in valid:
            return neu_titel[alt_name]
        if not ziel:
            return None
        ohne_ort = bool(re.search(r' · Zürich</p>', alt_html))
        return ziel[0] if len(ziel) == 1 or ohne_ort else None

    alt_seiten = {}
    if os.path.isdir(OUT_DIR):
        for name in os.listdir(OUT_DIR):
            full = os.path.join(OUT_DIR, name)
            if os.path.isdir(full) and name not in valid and name != 'iigeh' and name not in KAT_DIRS:
                # SP_ALTLINK v1: Tag isch verbii, aber d Serie lauft wiiter -> Wiiterleitig behalte (kei 404 bi Google)
                try:
                    alt_seiten[name] = open(os.path.join(full, 'index.html'), encoding='utf-8').read()
                except OSError:
                    alt_seiten[name] = ''
        ziele = {}
        for name, h in alt_seiten.items():
            _z = re.search(r'http-equiv="refresh" content="0; url=/events/([^/"]+)/"', h[:3000])
            if not _z:
                ziele[name] = umzug(name, h)
        for name, h in alt_seiten.items():
            full = os.path.join(OUT_DIR, name)
            _z = re.search(r'http-equiv="refresh" content="0; url=/events/([^/"]+)/"', h[:3000])
            if _z and _z.group(1) in valid:
                behalten += 1
                continue
            neu = ziele.get(_z.group(1)) if _z else ziele.get(name)
            if neu:
                _t = re.search(r'<title[^>]*>(.*?)(?: \| Stadtpuls)?</title>', h)
                open(os.path.join(full, 'index.html'), 'w', encoding='utf-8').write(
                    redirect_stub(f'/{OUT_DIR}/{neu}/', _html.unescape(_t.group(1)) if _t else 'Event'))
                umzogen += 1
                continue
            shutil.rmtree(full, ignore_errors=True)
            removed += 1

    open('event-links.js', 'w', encoding='utf-8').write('window.SP_EVENT_LINKS=' + json.dumps(links, ensure_ascii=False) + ';')
    open('event-links.json', 'w', encoding='utf-8').write(json.dumps(links, ensure_ascii=False))
    write_fast_list(links)
    write_all_list(links)
    n_kat = write_kat_pages(nach_kat)
    print(f"generate_event_pages.py: {n_kat} Kategorie-Seiten, {behalten} alte Adressen laufender Serien behalten, {umzogen} auf die neue Adresse umgeleitet.")

    print(f"generate_event_pages.py: {len(series)} Event-Seiten (Serien) aus {len(evs)} Terminen, "
          f"{stubs} Weiterleitungen, {removed} veraltete entfernt, Kategorie-Filter {'aktiv' if has_kat else 'AUS (sp_kat fehlt)'}.")


if __name__ == '__main__':
    main()
