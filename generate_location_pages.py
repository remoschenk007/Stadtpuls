#!/usr/bin/env python3
# STADTPULS · generate_location_pages.py — SP_PRETTY_LOC v1
# Baut fuer jedes aktive Gastro- und Shopping-Lokal eine eigene, fertig
# vorgerenderte Seite:  /gastro/<slug>/index.html  bzw.  /shopping/<slug>/
# statt gastro-profil.html?id=<uuid> / shopping-profil.html?id=<uuid>.
# Liest gastro-profil.html / shopping-profil.html als Vorlage.
# Schreibt location-links.js (Browser) und location-links.json (fuer
# generate_kreis_pages.py + generate_sitemap.py). Nachtleben bleibt
# unangetastet (nutzt schon ?slug= statt ?id=).
# Reihenfolge im nightly Job: dieses Skript VOR generate_kreis_pages.py
# und VOR generate_sitemap.py.
import json, urllib.request, os, re, shutil, unicodedata, html as _html

# --- P3: oeffnungszeiten -> schema.org openingHours (defensiv) ---
_DAY_SC = {'Mo':'Mo','Di':'Tu','Mi':'We','Do':'Th','Fr':'Fr','Sa':'Sa','So':'Su',
           'Tu':'Tu','We':'We','Th':'Th','Su':'Su'}
def _map_day_token(t):
    t = t.strip()
    if not t:
        return None
    if '-' in t or '\u2013' in t:
        parts = re.split(r'[-\u2013]', t, 1)
        a = _DAY_SC.get(parts[0].strip()); b = _DAY_SC.get(parts[1].strip()) if len(parts) > 1 else None
        return f"{a}-{b}" if a and b else None
    return _DAY_SC.get(t)
def _schema_opening_hours(raw):
    """oeffnungszeiten (Array/String wie 'Mo,Tu,We,Th 08:00-18:00') -> schema.org openingHours-Liste."""
    if not raw:
        return None
    items = raw if isinstance(raw, list) else [str(raw)]
    out = []
    for o in items:
        srow = str(o).strip()
        if not srow or re.search(r'geschlossen|closed|ruhetag', srow, re.I):
            continue
        parts = srow.split(None, 1)
        if len(parts) != 2:
            continue
        m = re.match(r'(\d{1,2}:\d{2})(?::\d{2})?\s*[-\u2013]\s*(\d{1,2}:\d{2})(?::\d{2})?', parts[1].strip())
        if not m:
            continue
        _open, _close = m.group(1), m.group(2)
        if _close == '00:00':
            _close = '23:59'
        toks = [_map_day_token(t) for t in parts[0].split(',')]
        toks = [t for t in toks if t]
        if not toks:
            continue
        out.append(f"{','.join(toks)} {_open}-{_close}")
    return out or None


# --- SP_SSR_RICH v1 (17.12.2026): meh Inhalt im statische HTML fuer Google ---
_DAY_DE = {'Mo':'Mo','Tu':'Di','Di':'Di','We':'Mi','Mi':'Mi','Th':'Do','Do':'Do','Fr':'Fr',
           'Sa':'Sa','Su':'So','So':'So'}
def _hours_lines(raw):
    """oeffnungszeiten -> lesbari Zeile wie 'Di–Sa 17:00–01:00' (nur Text, kei Logik)."""
    if not raw:
        return []
    items = raw if isinstance(raw, list) else [str(raw)]
    out = []
    for o in items:
        row = str(o).strip()
        if not row:
            continue
        parts = row.split(None, 1)
        if len(parts) != 2:
            continue
        days = []
        for t in re.split(r',', parts[0]):
            t = t.strip()
            if not t:
                continue
            ab = re.split(r'[-\u2013]', t, 1)
            if len(ab) == 2:
                a, b = _DAY_DE.get(ab[0].strip()), _DAY_DE.get(ab[1].strip())
                if a and b:
                    days.append(f"{a}\u2013{b}")
            elif _DAY_DE.get(t):
                days.append(_DAY_DE[t])
        if not days:
            continue
        # Mo, Di, Mi, Do, Fr -> Mo–Fr
        _ord = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
        if len(days) >= 3 and all(d in _ord for d in days):
            idx = [_ord.index(d) for d in days]
            if idx == list(range(idx[0], idx[0] + len(idx))):
                days = [f"{days[0]}\u2013{days[-1]}"]
        if re.search(r'geschlossen|closed|ruhetag', parts[1], re.I):
            out.append(f"{', '.join(days)}: geschlossen")
            continue
        times = re.findall(r'(\d{1,2}:\d{2})(?::\d{2})?\s*[-\u2013]\s*(\d{1,2}:\d{2})(?::\d{2})?', parts[1])
        if not times:
            continue
        out.append(f"{', '.join(days)}: " + ', '.join(f"{a}\u2013{b}" for a, b in times))
    return out[:14]

def _plain_paras(txt, limit=2500):
    """Beschriibig ohni HTML, als Absätz (escaped)."""
    if not txt:
        return []
    t = re.sub(r'<\s*br\s*/?>|</p>', '\n', str(txt), flags=re.I)
    t = _html.unescape(re.sub(r'<[^>]+>', ' ', t))
    t = t.replace('\u00a0', ' ')[:limit]
    paras = [re.sub(r'[ \t]+', ' ', x).strip() for x in re.split(r'\n\s*\n|\n', t)]
    return [_html.escape(x) for x in paras if len(x) > 2]

_NB_LABEL = {'gastro': 'Gastro', 'nachtleben': 'Bars und Clubs', 'shopping': 'Läden', 'kultur': 'Kultur', 'wellness-sport': 'Beauty, Wellness und Sport', 'gewerbe': 'Gewerbe und Service'}
NEARBY = {}   # (cat_key, kreis) -> [(id, name, url_path, sub)]


SU = "https://pnynkzrqnfoshojqfqxn.supabase.co"
SK = "sb_publishable_T8XzRIhQymVgGn2sqZPdpA_LK0a_iyH"

CATEGORIES = {
    'gastro': dict(
        template_file='gastro-profil.html', out_dir='gastro', schema_type='Restaurant',
        og_title='Lokal-Profil — Gastro Zürich | Stadtpuls',
        og_desc='Restaurant-, Café- und Bar-Profile aus Zürich: Öffnungszeiten, Kreis und Kontakt auf Stadtpuls.',
        og_url_old='https://depuls.ch/gastro-profil.html',
        title_suffix=' | Stadtpuls Zürich',
    ),
    'shopping': dict(
        template_file='shopping-profil.html', out_dir='shopping', schema_type='Store',
        og_title='Laden-Profil — Shopping Zürich | Stadtpuls',
        og_desc='Laden-Profile aus Zürich: Öffnungszeiten, Kreis und Kontakt auf Stadtpuls.',
        og_url_old='https://depuls.ch/shopping-profil.html',
        title_suffix=' | Stadtpuls Zürich',
    ),
    'nachtleben': dict(
        template_file='nachtleben-profil.html', out_dir='nachtleben', schema_type='NightClub',
        og_title='Club & Bar Profil — Nachtleben Zürich | Stadtpuls',
        og_desc='Club- und Bar-Profile aus Zürich: Öffnungszeiten, Events und Vibe — der ehrliche Nightlife-Guide.',
        og_url_old='https://depuls.ch/nachtleben-profil.html',
        title_suffix=' | Stadtpuls Zürich',
    ),
    'kultur': dict(
        template_file='kultur-profil.html', out_dir='kultur', schema_type='TouristAttraction',
        og_title='Kultur-Ort Profil — Kultur Zürich | Stadtpuls',
        og_desc='Museen, Galerien, Theater, Oper, Film und Musik in Zürich auf Stadtpuls.',
        og_url_old='https://depuls.ch/kultur-profil.html',
        title_suffix=' | Stadtpuls Zürich',
    ),
    # SP_WS v1 (28.12.2026): zwei Sparten auf einer Seite, nur echte Betriebe (siehe ARTEN)
    'wellness-sport': dict(
        template_file='wellness-sport-profil.html', out_dir='wellness-sport', schema_type='HealthAndBeautyBusiness',
        kats=('wellness', 'sport'),
    ),
    'gewerbe': dict(
        template_file='gewerbe-profil.html', out_dir='gewerbe', schema_type='LocalBusiness', kats=('gewerbe',),
    ),
}

# Zürich Tourismus führt unter Sport und Wellness auch Velotouren, Parks und Berge. Gezeigt wird nur,
# was selbst eingetragen ist oder eine dieser Arten hat. Gleiche Liste wie in wellness-sport.html.
ARTEN = {
    'wellness-sport': ['Coiffeur', 'Kosmetik & Make-up', 'Nagelstudio', 'Massage & Erholung', 'Spa & Bad', 'Sauna & Hammam', 'Yoga & Pilates', 'Fitness', 'Klettern & Bouldern', 'Tanz', 'Schwimmbad', 'Wassersport', 'Eisbahn & Sportanlage', 'Velo & Bike', 'Sportschule & Kurse'],
    'gewerbe': ['Schreiner & Holzbau', 'Sanitär & Spengler', 'Elektriker', 'Maler & Gipser', 'Druckerei & Grafik', 'Reparatur & Schneiderei', 'Reinigung & Umzug', 'Andere Dienstleistung'],
}
WS_SCHEMA = {'Spa & Bad': 'DaySpa', 'Sauna & Hammam': 'DaySpa', 'Massage & Erholung': 'HealthAndBeautyBusiness',
             'Yoga & Pilates': 'ExerciseGym', 'Fitness': 'ExerciseGym', 'Klettern & Bouldern': 'SportsActivityLocation',
             'Tanz': 'SportsActivityLocation', 'Schwimmbad': 'PublicSwimmingPool', 'Wassersport': 'SportsActivityLocation',
             'Eisbahn & Sportanlage': 'SportsActivityLocation', 'Velo & Bike': 'SportsActivityLocation',
             'Sportschule & Kurse': 'SportsActivityLocation', 'Coiffeur': 'HairSalon', 'Kosmetik & Make-up': 'BeautySalon', 'Nagelstudio': 'NailSalon',
             'Schreiner & Holzbau': 'HomeAndConstructionBusiness', 'Sanitär & Spengler': 'Plumber', 'Elektriker': 'Electrician', 'Maler & Gipser': 'HousePainter'}

def erste_art(loc):
    return str(loc.get('subkategorie') or '').split(',')[0].strip()

def zeigen(loc, cat_key):
    return cat_key not in ARTEN or loc.get('quelle') == 'self-serve' or erste_art(loc) in ARTEN[cat_key]


ROOTIFY = ['index.html', 'gastro.html', 'nachtleben.html', 'events.html', 'shopping.html', 'kultur.html',
           'dating.html', 'community.html', 'datenschutz.html', 'gps.html', 'marktplatz.html',
           'impressum.html', 'jobs.html', 'kontakt.html', 'login.html', 'mobilitaet.html',
           'musik.html', 'news.html', 'partners.html', 'platzierung.html', 'quartiere.html',
           'sp-track.js', 'favicon.svg']

# SP_KULTUR v1 -- selbi Klassifizierig wie in kultur.html/kultur-profil.html (JS
# KULTUR_DEFS), hier fuer den statischen SEO/Crawler-Schema-Typ pro einzelnem Ort.
KULTUR_SCHEMA_DEFS = [
    ('museum',  'Museum',                    ['museum', 'sammlung', 'ausstellungshaus', 'kunsthaus']),
    ('galerie', 'ArtGallery',                ['galerie', 'kunstraum', 'artspace', 'atelier', 'skulptur']),
    ('theater', 'PerformingArtsTheater',     ['theater', 'bühne', 'schauspiel', 'kabarett']),
    ('buehne',  'PerformingArtsTheater',     ['oper', 'ballett', 'tanzhaus', 'tanz', 'philharmonie', 'orchester']),
    ('film',    'MovieTheater',              ['kino', 'film', 'lichtspiel']),
    ('musik',   'MusicVenue',                ['konzert', 'musiksaal', 'tonhalle', 'jazz', 'livemusik']),
]


def kultur_schema_type(loc):
    sk = (loc.get('subkategorie') or '').lower()
    for sub_id, schema, words in KULTUR_SCHEMA_DEFS:
        if sk == sub_id:
            return schema
    text = ((loc.get('name') or '') + ' ' + (loc.get('beschreibung') or '') + ' ' + (loc.get('beschreibung_kurz') or '')).lower()
    for sub_id, schema, words in KULTUR_SCHEMA_DEFS:
        if any(w in text for w in words):
            return schema
    return 'TouristAttraction'


# SP_SUBDE v1 (25.12.2026): Mundart-Werte us sp_subkat für d Aazeig uf Hochdeutsch
SUBDE = (('Schwiizerisch', 'Schweizerisch'), ('Live-Musig', 'Live-Musik'), ('Uhre & Schmuck', 'Uhren & Schmuck'), ('Optik & Brille', 'Optik & Brillen'), ('Buech & Papeterie', 'Buch & Papeterie'), ('Handwärch', 'Handwerk'), ('Dienstleistig', 'Dienstleistung'))
def sub_de(rows):
    for r in rows if isinstance(rows, list) else []:
        s = r.get("subkategorie") if isinstance(r, dict) else None
        if s:
            for a, b in SUBDE:
                s = re.sub(re.escape(a) + r"(?![a-zäöü])", b, s)
            r["subkategorie"] = s
    return rows



# SP_TYP v1 (25.12.2026): schöni Typen-Name für Titel und Listene
TYP = {'cafe': 'Café', 'italienisch': 'Italienisches Restaurant', 'restaurant': 'Restaurant', 'schweizer': 'Schweizer Restaurant', 'asiatisch': 'Asiatisches Restaurant', 'mediterran': 'Mediterranes Restaurant', 'american': 'Burger & American', 'vegetarisch': 'Vegetarisches Restaurant', 'gourmet': 'Gourmet-Restaurant', 'bistro': 'Bistro', 'nahost': 'Orientalisches Restaurant', 'fisch': 'Fischrestaurant', 'spanisch': 'Spanisches Restaurant', 'französisch': 'Französisches Restaurant', 'mexikanisch': 'Mexikanisches Restaurant', 'bar': 'Bar', 'restbar': 'Restaurant & Bar', 'weinbar': 'Weinbar', 'quartierbar': 'Quartierbar', 'hotelbar': 'Hotelbar', 'pub': 'Pub', 'jazz': 'Jazz & Live-Musik', 'hiphop': 'Hip-Hop-Club', 'techno': 'Techno-Club', 'party': 'Club', 'casino': 'Casino', 'mode': 'Mode & Boutique', 'shopping': 'Laden', 'uhren': 'Uhren & Schmuck', 'food': 'Delikatessen', 'souvenirs': 'Souvenirs', 'markt': 'Markt', 'velo': 'Velo', 'swissmade': 'Swiss Made & Design', 'mall': 'Einkaufszentrum', 'vintage': 'Vintage & Secondhand', 'kultur': 'Kulturort', 'theater': 'Theater', 'musik': 'Konzertort', 'film': 'Kino & Film', 'museum': 'Museum', 'galerie': 'Galerie'}
def typ_name(s, ersatz):
    s = str(s or "").strip()
    return TYP.get(s.lower()) or (s[:1].upper() + s[1:] if s else ersatz)


def fetch(path):
    req = urllib.request.Request(SU + path, headers={"apikey": SK, "Authorization": "Bearer " + SK})
    with urllib.request.urlopen(req, timeout=30) as r:
        return sub_de(json.loads(r.read().decode()))


def slugify(text):
    text = unicodedata.normalize('NFKD', text or '').encode('ascii', 'ignore').decode('ascii')
    text = text.lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    text = re.sub(r'-+', '-', text).strip('-')[:60].strip('-')
    if re.match(r'^kreis-\d+$', text) or not text:
        text = 'lokal-' + text if text else 'lokal'
    return text


def loc_slug(loc, cat_key=None):
    # Nachtleben hat schon eindeutige, handgepflegte Slugs im Umlauf (?slug=...)
    # -- die wiederverwenden statt neu zu erfinden, damit nichts bricht.
    if cat_key == 'nachtleben' and loc.get('slug'):
        s = slugify(loc['slug'])
        if s:
            return s
    base = slugify(loc.get('name') or 'lokal')
    # SP_CLEAN_URL v1: neue Self-Serve-Profile kriegen e saubere URL ohni Code-Aahang
    # (z.B. /kultur/galerie-reitz/), solang de Name i dere Kategorie eimalig isch.
    # Bestehendi Lokal behaltet ihri URL (kei toti Links bi Google).
    if base and loc.get('id') in CLEAN_IDS:
        return base
    short = (loc.get('id') or '')[:8]
    return f"{base}-{short}" if base else short


CLEAN_IDS = set()


def mark_clean(locs):
    from collections import Counter
    cnt = Counter(slugify(l.get('name') or '') for l in locs if l.get('name'))
    for l in locs:
        b = slugify(l.get('name') or '')
        if l.get('quelle') == 'self-serve' and b and cnt[b] == 1:
            CLEAN_IDS.add(l.get('id'))


# SP_PRO_SSR v1 (23.12.2026): Pro-Inhält («Bekannt für», Galerie, Charte) au für Google & KI (ohni JS)
def _pro_aktiv(loc):
    import datetime as _dt
    now = _dt.datetime.now(_dt.timezone.utc)
    def _ok(v):
        try:
            t = _dt.datetime.fromisoformat(str(v).replace('Z', '+00:00'))
            if t.tzinfo is None:
                t = t.replace(tzinfo=_dt.timezone.utc)
            return t > now
        except Exception:
            return False
    if loc.get('pro_bis') and _ok(loc.get('pro_bis')):
        return True
    return bool(loc.get('boost_tier') and loc.get('boost_until') and _ok(loc.get('boost_until')))

def _pro_daten(loc):
    if not _pro_aktiv(loc):
        return [], [], ''
    sp = [str(x).strip() for x in (loc.get('pro_spezialitaeten') or []) if str(x or '').strip()][:6]
    gal = [u for u in (loc.get('pro_galerie') or []) if isinstance(u, str) and u.startswith('https://')][:6]
    k = loc.get('pro_karte_url') or ''
    k = k if isinstance(k, str) and k.startswith('https://') else ''
    return sp, gal, k


# SP_SPONSOR_SSR v1 (24.12.2026): Sponsor-Blöck (Aktuell, Aagebot, Satz, Gschicht) für Google & KI
def _sponsor_daten(loc):
    if loc.get('boost_tier') != 'premium' or not _pro_aktiv(dict(loc, pro_bis=None)):
        return {}
    d = loc.get('sponsor')
    if isinstance(d, str):
        try:
            d = json.loads(d)
        except Exception:
            d = None
    return d if isinstance(d, dict) else {}

def _sponsor_html(d, name_esc):
    import datetime as _dt
    e = lambda x: _html.escape(str(x or ''))
    h3 = '<h3 style="font-size:13px;margin:18px 0 6px">%s</h3>'
    ul = '<ul style="font-size:13px;line-height:1.6;margin:0 0 14px;padding-left:18px">%s</ul>'
    out = ''
    a = d.get('aktuell') if isinstance(d.get('aktuell'), dict) else {}
    bis = str(a.get('bis') or '')
    if a.get('titel') and not (bis and bis < _dt.date.today().isoformat()):
        out += h3 % f"Aktuell bei {name_esc}: {e(a.get('titel'))}"
        z = [e(a.get('art'))] if a.get('art') else []
        z += [e(x) for x in (a.get('zeilen') or [])]
        m = re.match(r'^(\d{4})-(\d\d)-(\d\d)$', bis)
        if m:
            z.append(f'Bis {m.group(3)}.{m.group(2)}.{m.group(1)}')
        out += ul % ''.join(f'<li>{x}</li>' for x in z)
    o = [x for x in (d.get('angebote') or []) if isinstance(x, dict) and x.get('t')]
    if o:
        out += h3 % f'Angebot von {name_esc}'
        out += ul % ''.join(f"<li>{e(x.get('t'))}: {e(x.get('s'))}</li>" for x in o)
    if d.get('satz'):
        out += f"<blockquote style=\"font-size:13px;line-height:1.6;margin:0 0 14px\">«{e(d.get('satz'))}» {e(d.get('satz_name'))}</blockquote>"
    z = [x for x in (d.get('zeitleiste') or []) if isinstance(x, dict) and x.get('jahr')]
    if z:
        out += ul % ''.join(f"<li>{e(x.get('jahr'))}: {e(x.get('t'))}</li>" for x in z)
    return out


def render_page(template, loc, cat_key, cfg):
    slug = loc_slug(loc, cat_key)
    url_path = f"/{cfg['out_dir']}/{slug}/"
    canonical = f"https://depuls.ch{url_path}"
    name = loc.get('name') or 'Lokal'
    name_esc = _html.escape(name)
    kreis = loc.get('kreis') or '?'
    sub_defaults = {'gastro': 'Restaurant', 'shopping': 'Laden', 'nachtleben': 'Club', 'kultur': 'Kultur-Ort',
                    'wellness-sport': 'Sport' if loc.get('kategorie') == 'sport' else 'Beauty & Wellness', 'gewerbe': 'Gewerbe & Service'}
    sub = typ_name(loc.get('subkategorie'), sub_defaults.get(cat_key, 'Lokal'))
    sub_esc = _html.escape(sub)
    title = f"{name_esc}: {sub_esc} in Zürich, Kreis {kreis} | Stadtpuls" if str(kreis) != '?' else f"{name_esc}: {sub_esc} in Zürich | Stadtpuls"
    beschreibung_raw = (loc.get('beschreibung_kurz') or loc.get('beschreibung') or '').strip()
    desc_short = beschreibung_raw[:160] if beschreibung_raw else f"{name} — {sub} in Zürich, Kreis {kreis}. Details auf Stadtpuls."
    desc_short = re.sub(r'\s+', ' ', desc_short).strip()
    desc_esc = _html.escape(desc_short)
    bild = loc.get('bild_url') or 'https://depuls.ch/og-image.png'
    adresse = loc.get('adresse') or ''
    adresse_esc = _html.escape(adresse)

    out = template

    # <title id="page-title">
    out = re.sub(
        r'<title id="page-title">[^<]*</title>',
        lambda _m: f'<title id="page-title">{title}</title>', out, count=1)

    # meta description id="page-desc"
    out = re.sub(
        r'<meta name="description" id="page-desc" content="[^"]*">',
        lambda _m: f'<meta name="description" id="page-desc" content="{desc_esc}">', out, count=1)

    # canonical id="page-canonical"
    out = re.sub(
        r'<link rel="canonical" id="page-canonical" href="[^"]*">',
        f'<link rel="canonical" id="page-canonical" href="{canonical}">', out, count=1)

    # OG/Twitter — robust per Property/Name (unabhaengig von id/Reihenfolge),
    # funktioniert fuer alle 4 Kategorien. WhatsApp/Social lesen nur dieses
    # statische <head> (kein JS), darum MUSS es hier gesetzt werden.
    def _set_meta(html, kind, key, value):
        val = _html.escape(value)
        pat = re.compile(r'(<meta[^>]*\b' + kind + r'="' + re.escape(key) +
                         r'"[^>]*\bcontent=")[^"]*(")')
        return pat.sub(lambda m: m.group(1) + val + m.group(2), html, count=1)

    out = _set_meta(out, 'property', 'og:title',       title)
    out = _set_meta(out, 'property', 'og:description',  desc_short)
    out = _set_meta(out, 'property', 'og:url',          canonical)
    out = _set_meta(out, 'property', 'og:image',        bild)
    out = _set_meta(out, 'name',     'twitter:title',       title)
    out = _set_meta(out, 'name',     'twitter:description', desc_short)
    out = _set_meta(out, 'name',     'twitter:image',       bild)
    # Fallback: falls ein Template og:image noch als Platzhalter-String haelt
    out = out.replace('content="https://depuls.ch/og-image.png">', f'content="{bild}">')

    # JSON-LD id="schema-ld" (leeres <script> in der Vorlage -> befuellt)
    schema_type = kultur_schema_type(loc) if cat_key == 'kultur' else WS_SCHEMA.get(erste_art(loc), 'SportsActivityLocation' if loc.get('kategorie') == 'sport' else cfg['schema_type']) if cat_key in ARTEN else cfg['schema_type']
    schema = {
        "@context": "https://schema.org", "@type": schema_type,
        "name": name, "description": desc_short, "url": canonical,
        "address": {"@type": "PostalAddress", "streetAddress": adresse,
                     "postalCode": loc.get('plz') or '', "addressLocality": "Zürich", "addressCountry": "CH"},
        "telephone": loc.get('telefon') or '', "image": bild,
    }
    if cat_key == 'gastro':
        _ku = str(loc.get('subkategorie') or sub)
        _ku = _ku[:1].upper() + _ku[1:]
        schema["servesCuisine"] = _ku
        schema["priceRange"] = "CHF"
    _psp, _pgal, _pk = _pro_daten(loc)
    if _psp:
        if cat_key == 'gastro':
            schema["servesCuisine"] = [_ku] + [x for x in _psp if x != _ku]
        schema["keywords"] = ', '.join(_psp)
    if _pgal:
        schema["image"] = [bild] + [u for u in _pgal if u != bild]
    if _pk and cat_key == 'gastro':
        schema["hasMenu"] = _pk
    _spo = _sponsor_daten(loc)
    if _pro_aktiv(loc):
        _same = [str(loc.get('website') or '').strip()]
        _ig = str(_spo.get('instagram') or '').lstrip('@')
        if re.match(r'^[A-Za-z0-9_.]{2,40}$', _ig):
            _same.append(f'https://www.instagram.com/{_ig}/')
        _same = [x for x in _same if x.startswith('http')]
        if _same:
            schema["sameAs"] = _same
        if loc.get('email'):
            schema["email"] = loc.get('email')
    _oh = _schema_opening_hours(loc.get('oeffnungszeiten'))
    if _oh:
        schema["openingHours"] = _oh
    schema_json = json.dumps(schema, ensure_ascii=False).replace('</', '<\\/')
    out = re.sub(
        r'<script type="application/ld\+json" id="schema-ld"></script>',
        lambda _m: f'<script type="application/ld+json" id="schema-ld">{schema_json}</script>', out, count=1)

    # <body> -> data-location-id
    out = out.replace('<body>', f'<body data-location-id="{loc["id"]}">', 1)

    # statischer Fallback-Inhalt fuers SEO/Social-Crawling (wird von JS ueberschrieben,
    # sobald geladen -- exakt dieselben Werte, also fuer echte Besucher unsichtbar).
    if cat_key == '__nl_helvetia_ssr__':
        # (deaktiviert) nachtleben nutzt jetzt s gastro/Helvetia-Layout -> ssr-fallback (h1+h2)
        # Alte Nachtleben-Template hatte feste IDs
        # (hero-name/hero-addr/desc-box), die die JS load()-Funktion per
        # textContent/innerHTML befuellt -- hier dieselben Werte vorab reinschreiben.
        repls_nl = [
            ('<h1 class="hero-name" id="hero-name" style="margin:0 0 6px">LADED...</h1>',
             f'<h1 class="hero-name" id="hero-name" style="margin:0 0 6px">{name_esc}</h1>'),
            ('<div class="hero-addr" id="hero-addr">\n      <span class="hero-addr-dot"></span>\n      <span>ZÜRICH</span>\n    </div>',
             f'<div class="hero-addr" id="hero-addr"><span class="hero-addr-dot"></span><span>{adresse_esc or "Zürich"}</span><span class="hero-addr-dot"></span><span>KREIS {kreis}</span></div>'),
            ('<div class="desc-box" id="desc-box">Informationen werden geladen...</div>',
             f'<div class="desc-box" id="desc-box">{desc_esc}</div>'),
        ]
        for old_s, new_s in repls_nl:
            if out.count(old_s) != 1:
                raise RuntimeError(f"SSR-Platzhalter nicht eindeutig gefunden ({out.count(old_s)}x): {old_s[:60]!r} fuer {loc.get('id')}")
            out = out.replace(old_s, new_s, 1)
    else:
        # SP_SSR_RICH v1: volli Beschriibig, Öffnigsziite, Lokal i de Nöchi (für Google ohni JS)
        _ps = _plain_paras(loc.get('beschreibung'))
        _kurz = (loc.get('beschreibung_kurz') or '').strip()
        if _kurz and not any(_html.escape(_kurz)[:40] in p_ for p_ in _ps):
            _ps = [_html.escape(_kurz)] + _ps
        if not _ps:
            _ps = [desc_esc]
        rich_html = ''.join(f'<p style="font-size:13px;line-height:1.6;margin:0 0 10px">{p_}</p>' for p_ in _ps)
        if loc.get('quelle') != 'self-serve' and loc.get('beschreibung'):
            rich_html += '<p style="font-size:11px;opacity:.6;margin:0 0 14px">Beschreibung: Zürich Tourismus</p>'
        if _spo:
            rich_html += _sponsor_html(_spo, name_esc)
        if _psp:
            rich_html += (f'<h3 style="font-size:13px;margin:18px 0 6px">{name_esc} ist bekannt für</h3><ul style="font-size:13px;line-height:1.6;margin:0 0 14px;padding-left:18px">'
                          + ''.join(f'<li>{_html.escape(x)}</li>' for x in _psp) + '</ul>')
        if _pk:
            _kl = {'gastro': 'Speisekarte', 'nachtleben': 'Karte', 'shopping': 'Sortiment & Preise', 'kultur': 'Programm', 'wellness-sport': 'Angebot', 'gewerbe': 'Preisliste'}.get(cat_key, 'Karte')
            rich_html += f'<p style="font-size:13px;margin:0 0 14px"><a href="{_html.escape(_pk)}">{_kl} von {name_esc}</a></p>'
        _hl = _hours_lines(loc.get('oeffnungszeiten'))
        if _hl:
            rich_html += (f'<h3 style="font-size:13px;margin:18px 0 6px">Öffnungszeiten {name_esc}</h3><ul style="font-size:13px;line-height:1.6;margin:0 0 14px;padding-left:18px">'
                          + ''.join(f'<li>{_html.escape(x)}</li>' for x in _hl) + '</ul>')
        if loc.get('website'):
            _w = str(loc.get('website')).strip()
            if re.match(r'^https?://', _w):
                _wl = _html.escape(re.sub(r'^https?://(www\.)?', '', _w).rstrip('/'))
                _wh = _html.escape(_w)
                rich_html += f'<p style="font-size:13px;margin:0 0 14px">Website: <a href="{_wh}" rel="nofollow noopener" style="color:#c8ff00">{_wl}</a></p>'
        _nb = [x for x in NEARBY.get((cat_key, str(kreis)), []) if x[0] != loc.get('id')]
        if _nb:
            _h = sum(ord(c) for c in str(loc.get('id')))
            _pick = [_nb[(_h + i * 7) % len(_nb)] for i in range(min(6, len(_nb)))]
            _seen, _uniq = set(), []
            for x in _pick:
                if x[0] not in _seen:
                    _seen.add(x[0]); _uniq.append(x)
            rich_html += (f'<h3 style="font-size:13px;margin:18px 0 6px">Mehr {_NB_LABEL.get(cat_key, "Lokal")} im Kreis {kreis}</h3><ul style="font-size:13px;line-height:1.6;margin:0;padding-left:18px">'
                          + ''.join(f'<li><a href="{x[2]}" style="color:#e8e4d9">{_html.escape(x[1])}</a> · {_html.escape(x[3])}</li>' for x in _uniq) + '</ul>')
        _ff = out.rfind('<footer>')
        if _ff > 0:  # SP_MEHR v1: feschti Links (bliibed au, wenn s JS s Profil ufbaut)
            _nl = {'gastro': 'Gastro', 'nachtleben': 'Nachtleben', 'shopping': 'Shopping', 'kultur': 'Kultur', 'wellness-sport': 'Beauty, Wellness und Sport', 'gewerbe': 'Gewerbe und Service'}.get(cat_key, 'Lokale')
            _li = ''.join(f'<li style="margin:0 0 8px"><a href="{x[2]}" style="color:#e8e4d9">{_html.escape(x[1])}</a> <span style="color:#999">· {_html.escape(x[3])}</span></li>' for x in (_uniq if _nb else []))
            _kr = f'/{cat_key}/kreis-{kreis}/'
            _ue = f'<a href="{_kr}" style="color:#c8ff00">{_nl} im Kreis {kreis} →</a> &nbsp; ' if os.path.exists(_kr.strip('/') + '/index.html') else ''
            _mehr = ('<!-- SP_MEHR v1 --><section style="max-width:900px;margin:40px auto;padding:0 20px;font-family:\'DM Mono\',monospace;font-size:13px;line-height:1.6;color:#e8e4d9">'
                     + (f'<h2 style="font-size:16px;font-weight:500;margin:0 0 12px">In der Nähe, Kreis {kreis}</h2><ul style="list-style:none;margin:0 0 14px;padding:0">{_li}</ul>' if _li else '')
                     + f'{_ue}<a href="/{cat_key}.html" style="color:#c8ff00">Alles zu {_nl} in Zürich →</a></section>\n')
            out = out[:_ff] + _mehr + out[_ff:]
        # SP_ALT v1 (25.12.2026): Titelbild mit Bildbeschriftig (Google-Bildersuche)
        _alt = _html.escape(f"{name}: {sub} in Zürich" + (f", Kreis {kreis}" if str(kreis) != '?' else ''))
        # SP_SCHNELL v1 (31.12.2026): gleicher Kopf wie im fertigen Profil, damit das Bild sofort steht und nichts springt
        _bild_ok = str(loc.get('bild_url') or '').startswith('http')
        _bild_html = (f'<img class="np-hero-img" src="{_html.escape(loc["bild_url"])}" alt="{_alt}" fetchpriority="high" onerror="this.remove()">'
                      if _bild_ok else '<div class="np-hero-img np-noimg"></div>')
        _chip = '' if _spo.get('farbe') else ' cat'
        _adr_voll = _html.escape(', '.join(x for x in (adresse, ' '.join(y for y in (str(loc.get('plz') or ''), 'Zürich') if y)) if x))
        fallback = (
            f'<div class="ssr-fallback" style="color:#e8e4d9"><section class="np-hero">{_bild_html}<div class="np-hero-ov"></div>'
            f'<div class="np-hero-in"><div class="np-chips"><span class="np-chip{_chip}">{sub_esc}</span>'
            f'{f"<span class=np-chip>Kreis {kreis}</span>" if str(kreis) != "?" else ""}</div>'
            f'<h1 class="np-name">{name_esc}</h1><div class="np-sub"><span class="np-pin">◉</span> {_adr_voll}</div></div></section>'
            f'<div class="np-wrap" style="padding-top:36px;padding-bottom:50px;min-height:100vh">'
            f'<h2 style="color:#ff2d00;font-size:14px;font-weight:700;margin:0 0 14px">'
            f'{sub_esc}{f" · Kreis {kreis}" if str(kreis) != "?" else ""}{(" · " + adresse_esc) if adresse else ""}</h2>'
            f'{rich_html}'
            f'</div></div>'
        )
        loading_block = (
            '<div id="main-content">\n'
            '  <div class="loading-wrap">\n'
            '    <div class="loading-dots"><div class="loading-dot"></div><div class="loading-dot"></div><div class="loading-dot"></div></div>\n'
            '    <div class="loading-txt">LÄDT PROFIL...</div>\n'
            '  </div>\n'
            '</div>'
        )
        if out.count(loading_block) != 1:
            raise RuntimeError(f"main-content Platzhalter nicht eindeutig gefunden ({out.count(loading_block)}x) fuer {loc.get('id')}")
        out = out.replace(loading_block, f'<div id="main-content">{fallback}</div>', 1)

    # location-links.js einbinden -- schon im Vorlagen-Patch als <script src=...> vor SU/SK
    # eingefuegt; hier nichts weiter zu tun.

    for name_f in ROOTIFY:
        out = out.replace(f'href="{name_f}"', f'href="/{name_f}"')
        out = out.replace(f'src="{name_f}"', f'src="/{name_f}"')

    return out, slug, url_path


def main():
    links = {}
    for cat_key, cfg in CATEGORIES.items():
        locs = fetch(
            f"/rest/v1/locations?select=*&kategorie=in.({','.join(cfg.get('kats', (cat_key,)))})&aktiv=eq.true&limit=3000"
        )
        locs = [l for l in locs if zeigen(l, cat_key)]
        template = open(cfg['template_file'], encoding='utf-8').read()
        mark_clean(locs)

        # SP_SSR_RICH v1: Nachbar-Lokal pro Kreis (für interni Links)
        for l in locs:
            if l.get('id') and l.get('name'):
                _sub = typ_name(l.get('subkategorie'), '')
                NEARBY.setdefault((cat_key, str(l.get('kreis') or '?')), []).append(
                    (l['id'], l['name'], f"/{cfg['out_dir']}/{loc_slug(l, cat_key)}/", _sub))

        valid_slugs = set()
        for loc in locs:
            if not loc.get('id') or not loc.get('name'):
                continue
            html_out, slug, url_path = render_page(template, loc, cat_key, cfg)
            valid_slugs.add(slug)
            d = os.path.join(cfg['out_dir'], slug)
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html_out)
            links[loc['id']] = url_path

        # veraltete Lokal-Ordner aufraeumen -- Kreis-Landingpages (kreis-N) NIE anfassen,
        # die gehoeren generate_kreis_pages.py
        removed = 0
        if os.path.isdir(cfg['out_dir']):
            for name in os.listdir(cfg['out_dir']):
                full = os.path.join(cfg['out_dir'], name)
                if not os.path.isdir(full):
                    continue
                if re.match(r'^kreis-\d+$', name):
                    continue
                if name not in valid_slugs:
                    shutil.rmtree(full)
                    removed += 1
        print(f"generate_location_pages.py [{cat_key}]: {len(valid_slugs)} Seiten geschrieben, {removed} veraltete entfernt.")

    open('location-links.js', 'w', encoding='utf-8').write(
        'window.SP_LOCATION_LINKS=' + json.dumps(links, ensure_ascii=False) + ';')
    open('location-links.json', 'w', encoding='utf-8').write(json.dumps(links, ensure_ascii=False))
    print(f"generate_location_pages.py: {len(links)} Links insgesamt (location-links.js/json).")


if __name__ == '__main__':
    main()
