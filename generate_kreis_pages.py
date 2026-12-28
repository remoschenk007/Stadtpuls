#!/usr/bin/env python3
# STADTPULS · generate_kreis_pages.py — 12 statische SEO-Landingpages: /gastro/kreis-N/
# Zieht die Top-Lokale je Kreis aus Supabase und rendert sie STATISCH (crawlbarer Content).
# Nur Standardbibliothek. Nach dem Lauf: generate_sitemap.py erneut ausführen.
import re
import json, urllib.request, urllib.parse, os, datetime, html

SU = "https://pnynkzrqnfoshojqfqxn.supabase.co"
SK = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3MTg3NDEsImV4cCI6MjA5MTI5NDc0MX0.W3cOPU7lQKimHIYPc7ISuZGmOeV20GB3DEW-QdDJXZQ"
D = "https://depuls.ch"
esc = html.escape

KREIS = {
 1:('Altstadt & City','Zwischen Limmat, Bahnhofstrasse und Niederdorf: Klassiker, Gourmet und Tradition seit Generationen.'),
 2:('Enge & Wollishofen','Am See entlang: Sommerterrassen, feine Quartierbeizen und Ruhe nach dem Feierabend.'),
 3:('Wiedikon','Idaplatz-Flair und multikulturell: von der Trend-Beiz bis zum ehrlichen Quartierlokal.'),
 4:('Langstrasse','Das pulsierende Herz: rau, laut, legendär. Von der Kult-Beiz bis zum Late-Night-Spot.'),
 5:('Industriequartier','Vom Viadukt bis zur Hardbrücke: Industrie-Chic, Streetfood und Szene-Lokale.'),
 6:('Unterstrass & Oberstrass','Zwischen Uni und Irchel: studentisch, gemütlich, mit versteckten Perlen.'),
 7:('Hottingen & Fluntern','Am Zürichberg: ruhig, grün und mit Aussicht. Quartierlokale mit Klasse.'),
 8:('Seefeld','Riesbach und Seefeld: Brunch-Meile, Seenähe und mediterranes Flair.'),
 9:('Altstetten & Albisrieden','Der wachsende Westen: neue Lokale, ehrliche Preise, echtes Quartierleben.'),
 10:('Höngg & Wipkingen','Am Limmatufer: Charme am Röschibachplatz, Quartierbeizen und Rebberge.'),
 11:('Oerlikon & Affoltern','Der Norden lebt: vom Markt auf dem Marktplatz bis zur asiatischen Küche beim Bahnhof.'),
 12:('Schwamendingen','Understatement pur: Wer sucht, findet hier ehrliche Quartierküche.'),
}

KATEGORIEN = {
 'gastro':     dict(pfad='gastro',     h1='Restaurants, Cafés und Bars im', slo='ESSE IM',   wort='Restaurants, Cafés und Bars', titel='Restaurants', profil=lambda l: _LOC_LINKS.get(l['id']) or f"/gastro-profil.html?id={l['id']}",
                    faqv='isst man', faqv_de='isst man'),
 'nachtleben': dict(pfad='nachtleben', h1='Bars, Clubs und Nachtleben im', slo='USGAH IM',  wort='Clubs, Bars und Late-Night-Spots', titel='Nachtleben', profil=lambda l: _LOC_LINKS.get(l['id']) or f"/nachtleben-profil.html?slug={l.get('slug') or l['id']}",
                    faqv='geht man aus', faqv_de='geht man aus'),
 'shopping':   dict(pfad='shopping',   h1='Läden und Shopping im', slo='SHOPPE IM', wort='Läden, Boutiquen und Brockis', titel='Shopping', profil=lambda l: _LOC_LINKS.get(l['id']) or f"/shopping-profil.html?id={l['id']}",
                    faqv='kauft man ein', faqv_de='kauft man ein'),
 'kultur':     dict(pfad='kultur',     h1='Museen, Galerien und Kultur im', slo='ERLÄBE IM', wort='Museen, Galerien, Theater und Konzertorte', titel='Kultur', profil=lambda l: _LOC_LINKS.get(l['id']) or f"/kultur-profil.html?id={l['id']}",
                    faqv='findet man Kultur', faqv_de='findet man Kultur'),
 'wellness-sport': dict(pfad='wellness-sport', h1='Wellness und Sport im', slo='BEWEG DI IM', wort='Spas, Saunen, Bäder und Sportangebote', titel='Wellness und Sport', profil=lambda l: _LOC_LINKS.get(l['id']) or f"/wellness-sport-profil.html?id={l['id']}",
                    faqv='findet man Wellness und Sport', faqv_de='findet man Wellness und Sport', kats=('wellness', 'sport')),
 'gewerbe':    dict(pfad='gewerbe',    h1='Coiffeure, Kosmetik und Service im', slo='SERVICE IM', wort='Coiffeure, Kosmetik und Handwerk', titel='Gewerbe und Service', profil=lambda l: _LOC_LINKS.get(l['id']) or f"/gewerbe-profil.html?id={l['id']}",
                    faqv='findet man Coiffeure und Kosmetik', faqv_de='findet man Coiffeure und Kosmetik'),
}
# SP_WS v1 (28.12.2026): Wellness und Sport auf einer Seite; nur Betriebe, die eine eigene Seite haben
def _kf(kat):
    return 'in.(' + ','.join(KATEGORIEN[kat].get('kats', (kat,))) + ')'
def _nur_echte(kat, rows):
    return [r for r in rows if r.get('id') in _LOC_LINKS] if kat in ('wellness-sport', 'gewerbe') else rows
MIN_LOKALE = 3  # unter 3 Lokal: kei Siite (Thin-Content-Schutz)

# SP_PRETTY_LOC v1 -- huebsche Location-URLs, von generate_location_pages.py geschrieben
try:
    _LOC_LINKS = json.load(open('location-links.json', encoding='utf-8'))
except FileNotFoundError:
    _LOC_LINKS = {}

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

TPL = """<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Restaurants Kreis {N} Zürich — {QNAME} | Stadtpuls</title>
<meta name="description" content="Restaurants, Cafés und Bars im Zürcher Kreis {N} ({QNAME_DE}): Adressen, Öffnungszeiten und wer jetzt offen hat. Gesponserte Einträge sind immer gekennzeichnet.">
<link rel="canonical" href="{D}/gastro/kreis-{N}/">
<meta property="og:title" content="Restaurants Kreis {N} Zürich — {QNAME}">
<meta property="og:description" content="Kreis {N} in Zürich auf Stadtpuls: Adressen, Öffnungszeiten und wer jetzt offen hat.">
<meta property="og:url" content="{D}/gastro/kreis-{N}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_CH">
<meta property="og:site_name" content="Stadtpuls">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:image" content="{D}/og-image.png">
<meta name="twitter:image" content="{D}/og-image.png">
<script type="application/ld+json">{LD}</script>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,900&family=DM+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{background:#04040a;color:#e8e4d9;font-family:'DM Mono',monospace;min-height:100vh}}
a{{color:inherit}}
header{{padding:18px 22px;border-bottom:1px solid #14141f;display:flex;align-items:center;justify-content:space-between}}
.hleft{{display:flex;align-items:center;gap:9px;text-decoration:none}}
.ldot{{width:9px;height:9px;background:#ff2d00;border-radius:50%}}
.brand{{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;font-size:18px;letter-spacing:1px}}
main{{max-width:880px;margin:0 auto;padding:56px 22px}}
.eye{{font-size:9px;letter-spacing:3px;color:#ff2d00;text-transform:uppercase;margin-bottom:16px}}
h1{{font-size:16px;font-weight:500;line-height:1.6;margin-top:14px}}
.slo{{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;font-size:clamp(44px,9vw,84px);line-height:.92;text-transform:uppercase}}
.slo span{{color:#ff2d00}}
.intro{{margin-top:20px;font-size:12px;line-height:1.9;color:#8a8778;max-width:560px}}
.cta{{display:inline-block;margin-top:26px;font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;font-size:15px;letter-spacing:1.5px;padding:13px 24px;background:#ff2d00;color:#04040a;text-decoration:none;text-transform:uppercase}}
.cta:hover{{background:#e8e4d9}}
h2{{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;font-size:24px;letter-spacing:1px;text-transform:uppercase;margin:52px 0 14px;color:#c8ff00}}
.loc{{display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:13px 0;border-bottom:1px solid rgba(232,228,217,.06);text-decoration:none}}
.loc b{{font-size:12px;letter-spacing:.5px}}
.loc:hover b{{color:#ff2d00}}
.loc .sub{{font-size:9px;color:#8a8778;letter-spacing:1px;text-transform:uppercase}}
.loc .r{{font-size:10px;color:#c8ff00;white-space:nowrap}}
details{{border:1px solid #14141f;margin-bottom:8px}}
summary{{cursor:pointer;padding:14px 16px;font-size:11px;color:#e8e4d9;list-style:none;display:flex;justify-content:space-between;gap:10px}}
summary::after{{content:'+';color:#ff2d00}}
details[open] summary::after{{content:'–'}}
details div{{padding:0 16px 14px;font-size:10.5px;line-height:1.8;color:#8a8778}}
.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:14px}}
.grid a{{border:1px solid #14141f;padding:10px;text-align:center;font-size:10px;letter-spacing:1px;text-decoration:none}}
.grid a:hover{{border-color:#ff2d00;color:#ff2d00}}
footer{{padding:18px 22px;border-top:1px solid #14141f;font-size:8px;letter-spacing:2px;color:#3a3a48;text-transform:uppercase}}
</style>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-R1B1HL5W61"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-R1B1HL5W61');
</script>
</head>
<body>
<!-- SP_KREIS v1 -->
<header>
  <a class="hleft" href="/index.html"><div class="ldot"></div><div class="brand">STADTPULS</div></a>
  <a href="/gastro.html" style="font-size:9px;letter-spacing:2px;text-decoration:none;color:#8a8778">ALLE ANZEIGEN →</a>
</header>
<main>
  <div class="eye">Gastro · Kreis {N} · {QNAME}</div>
  <p class="slo">{SLO} <span>KREIS {N}</span></p>
  <h1>{H1} Kreis {N} in Zürich</h1>
  <p class="intro">{INTRO} Mit Öffnungszeiten und Live-Status. Gesponserte Einträge sind immer gekennzeichnet.</p>
  <a class="cta" href="/gastro.html?kreis={N}">Live-Liste Kreis {N} →</a>
  <a class="cta" href="/kreis-{N}/news/" style="background:#c8ff00;margin-left:8px">News aus dem Kreis {N} →</a>
  <h2>{LISTE} im Kreis {N}</h2>
{LOCS}
  <h2>Fragen &amp; Antworten</h2>
{FAQ}
  <h2>Andere Kreise</h2>
  <div class="grid">
{GRID}
  </div>
</main>
<footer>STADTPULS — Dä Puls vo dä Stadt</footer>
</body>
</html>
"""

TODAY = datetime.date.today().isoformat()
total = 0

# SP_RANK v1 (23.12.2026): Sponsor > Boost > Featured > Pro > selber pflegt > Bewertig — bezahlti gchennzeichnet
def _sp_ts(v):
    try:
        return datetime.datetime.fromisoformat(str(v).replace('Z', '+00:00'))
    except Exception:
        return None
_SP_NOW = datetime.datetime.now(datetime.timezone.utc)
def _sp_aktiv(v):
    t = _sp_ts(v)
    if t is None:
        return False
    if t.tzinfo is None:
        t = t.replace(tzinfo=datetime.timezone.utc)
    return t > _SP_NOW
def _sp_tier(l):
    if not l.get('boost_tier') or not _sp_aktiv(l.get('boost_until')):
        return 0
    return {'premium': 3, 'boost': 2, 'featured': 1}.get(l.get('boost_tier'), 0)
def _sp_pro(l):
    return 1 if (_sp_aktiv(l.get('pro_bis')) or _sp_tier(l)) else 0
def _sp_key(l):
    return (-_sp_tier(l), -_sp_pro(l), -(1 if l.get('quelle') == 'self-serve' else 0),
            -(l.get('rating') or 0), -(l.get('rating_count') or 0))
def _sp_label(l):
    t = _sp_tier(l)
    if t:
        return ' <span style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#ff2d00;border:1px solid #ff2d0066;border-radius:20px;padding:2px 7px;margin-left:6px">Gesponsert</span>'
    if _sp_pro(l):
        return ' <span style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#f2c14e;border:1px solid #f2c14e66;border-radius:20px;padding:2px 7px;margin-left:6px">Partner</span>'
    return ''
qde_map = {1:'Altstadt und City',2:'Enge und Wollishofen',3:'Wiedikon',4:'Langstrasse',5:'Industriequartier',6:'Unterstrass und Oberstrass',7:'Hottingen und Fluntern',8:'Seefeld',9:'Altstetten und Albisrieden',10:'Höngg und Wipkingen',11:'Oerlikon und Affoltern',12:'Schwamendingen'}
for kat, K in KATEGORIEN.items():
  # nur uf Kreis-Siite verlinke, wo's git (susch tote Links)
  _zahl = {}
  for _x in _nur_echte(kat, fetch(f"/rest/v1/locations?select=id,kreis&kategorie={_kf(kat)}&aktiv=eq.true&limit=1000")):
      _zahl[_x.get('kreis')] = _zahl.get(_x.get('kreis'), 0) + 1
  _DA = {k for k in KREIS if _zahl.get(k, 0) >= MIN_LOKALE}
  for n, (qname, intro) in KREIS.items():
    locs = fetch(f"/rest/v1/locations?select=id,slug,name,subkategorie,rating,rating_count,boost_tier,boost_until,pro_bis,quelle&kategorie={_kf(kat)}&aktiv=eq.true&kreis=eq.{n}&order=rating.desc.nullslast,rating_count.desc.nullslast&limit=500")
    locs = _nur_echte(kat, locs)
    locs = sorted(locs, key=_sp_key)[:80]  # alli Lokal vom Kreis (vorher 10) — so sind sie für Google verlinkt
    if len(locs) < MIN_LOKALE:
        print(f"SKIP {kat}/kreis-{n}: nur {len(locs)} Lokal (< {MIN_LOKALE})")
        continue
    rows, items = [], []
    for i, l in enumerate(locs):
        name = esc(l.get('name') or '')
        sub = esc(typ_name(l.get('subkategorie'), 'Lokal'))
        r = l.get('rating')
        rtxt = f"★ {r:.1f}" if r else ""
        href = K['profil'](l)
        rows.append(f'  <a class="loc" href="{href}"><span><b>{name}</b>{_sp_label(l)}<br><span class="sub">{sub}</span></span><span class="r">{rtxt}</span></a>')
        items.append({"@type":"ListItem","position":i+1,"name":l.get('name') or '',"url":D+href})
    qde = qde_map[n]
    faq_pairs = [
      (f"Wo {K['faqv']} gut im Kreis {n}?", f"Eine Auswahl aus dem Kreis {n} ({qde}) steht oben auf dieser Seite. Partner und gesponserte Einträge stehen zuoberst und sind gekennzeichnet. Alle Adressen mit Filter findest du in der Live-Liste.",
       f"Wo {K['faqv_de']} gut im Kreis {n} in Zürich?", f"Eine Auswahl aus dem Kreis {n} ({qde}) steht oben auf dieser Seite. Partner und gesponserte Einträge stehen zuoberst und sind gekennzeichnet. Die vollständige, filterbare Liste gibt es auf depuls.ch/{K['pfad']}.html."),
      (f"Was hat im Kreis {n} jetzt offen?", "Die Live-Liste zeigt den Öffnungsstatus in Echtzeit, berechnet aus den Öffnungszeiten.",
       f"Was hat im Kreis {n} jetzt geöffnet?", "Die Live-Liste auf Stadtpuls zeigt den Öffnungsstatus in Echtzeit, berechnet auf Zürcher Zeit.")]
    faq_html = '\n'.join(f'  <details><summary>{esc(q)}</summary><div>{esc(a)}</div></details>' for q,a,_,_ in faq_pairs)
    ld = [
      {"@context":"https://schema.org","@type":"CollectionPage","name":f"{K['titel']} Kreis {n} Zürich","url":f"{D}/{K['pfad']}/kreis-{n}/","inLanguage":"de-CH",
       "mainEntity":{"@type":"ItemList","itemListElement":items}},
      {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":qd,"acceptedAnswer":{"@type":"Answer","text":ad}} for _,_,qd,ad in faq_pairs]},
      {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Stadtpuls","item":D+"/"},
        {"@type":"ListItem","position":2,"name":K['titel'],"item":f"{D}/{K['pfad']}.html"},
        {"@type":"ListItem","position":3,"name":f"Kreis {n}","item":f"{D}/{K['pfad']}/kreis-{n}/"}]},
    ]
    grid = '\n'.join(f'    <a href="/{K["pfad"]}/kreis-{k}/">KREIS {k}</a>' for k in KREIS if k != n and k in _DA)
    out = TPL.format(N=n, QNAME=esc(qname), QNAME_DE=esc(qde), INTRO=esc(intro), D=D,
                     LD=json.dumps(ld, ensure_ascii=False), LOCS='\n'.join(rows),
                     FAQ=faq_html, GRID=grid, SLO=K['slo'], H1=K['h1'], LISTE={'gastro':'Restaurants &amp; Bars','nachtleben':'Bars &amp; Clubs','shopping':'Läden','kultur':'Kultur-Orte','wellness-sport':'Wellness und Sport','gewerbe':'Betriebe'}[kat])
    out = out.replace('Restaurants Kreis', f"{K['titel']} Kreis").replace('content="Restaurants, Cafés und Bars', f'content="{K["wort"]}')
    out = out.replace('/gastro.html?kreis=', f"/{K['pfad']}.html?kreis=").replace('href="/gastro.html"', f'href="/{K["pfad"]}.html"')
    out = out.replace('/gastro/kreis-', f"/{K['pfad']}/kreis-")
    out = out.replace('Gastro · Kreis', f"{K['titel']} · Kreis")
    os.makedirs(f"{K['pfad']}/kreis-{n}", exist_ok=True)
    open(f"{K['pfad']}/kreis-{n}/index.html", 'w', encoding='utf-8').write(out)
    total += 1
    print(f"OK {K['pfad']}/kreis-{n}/index.html — {len(locs)} Lokal")
import json as _j
_links={k:[] for k in KATEGORIEN}
import glob as _g2
for p in _g2.glob('*/kreis-*/index.html'):
    kat=p.split('/')[0]
    if kat not in _links: continue
    seg=p.split('kreis-')[1].split('/')[0]
    if not seg.isdigit(): continue
    _links[kat].append(int(seg))
for k in _links: _links[k].sort()
open('kreis-links.js','w',encoding='utf-8').write('window.SP_KREIS_LINKS='+_j.dumps(_links)+';')
print('OK kreis-links.js:', {k:len(v) for k,v in _links.items()})
print(f"FERTIG: {total} Kreis-Seiten (gastro+nachtleben+shopping+kultur). Jetzt generate_sitemap.py erneut ausführen!")

# ===== P2: statische Top-Liste in die 4 Haupt-Hubs backen (Progressive Enhancement) =====
import re as _re_hub
for _kat, _K in KATEGORIEN.items():
    _hub = f"{_K['pfad']}.html"
    if not os.path.exists(_hub):
        print(f"WARN Hub-Top: {_hub} fehlt"); continue
    try:
        _top = _nur_echte(_kat, fetch(f"/rest/v1/locations?select=id,slug,name,subkategorie,rating,rating_count,kreis&kategorie={_kf(_kat)}&aktiv=eq.true&order=rating.desc.nullslast,rating_count.desc.nullslast&limit={400 if _kat in ('wellness-sport', 'gewerbe') else 24}"))[:40 if _kat == 'wellness-sport' else 24]
    except Exception as _e:
        print(f"WARN Hub-Top {_hub}: fetch fehlgeschlagen ({_e})"); continue
    _items = []
    for _l in _top:
        _nm = esc(_l.get('name') or 'Lokal')
        _sub = esc(typ_name(_l.get('subkategorie'), _K['titel']))
        _kr = _l.get('kreis') or '?'
        _url = _K['profil'](_l)
        _items.append(
            f'<a class="hub-top" href="{_url}" style="display:block;border:1px solid #14141f;border-left:3px solid #ff2d00;'
            f'padding:10px 12px;margin-bottom:8px;text-decoration:none;color:#e8e4d9;font-family:&#39;DM Mono&#39;,monospace">'
            f'<b style="font-family:&#39;Barlow Condensed&#39;,sans-serif;font-style:italic;font-weight:900;font-size:17px;'
            f'text-transform:uppercase">{_nm}</b> <span style="color:#00f5ff;font-size:11px">{_sub} &middot; Kreis {_kr}</span></a>')
    _block = ('<!-- SP_HUB_TOP:START --><div class="sp-hub-top">'
              '<h2 style="font-family:&#39;Barlow Condensed&#39;,sans-serif;font-style:italic;font-weight:900;'
              'text-transform:uppercase;color:#e8e4d9;font-size:22px;margin:0 0 10px">'
              f"Top {len(_items)} &middot; {_K['wort']}</h2>" + "".join(_items) +
              '</div><!-- SP_HUB_TOP:END -->')
    _html = open(_hub, encoding="utf-8").read()
    _new = _re_hub.sub(r'<!-- SP_HUB_TOP:START -->.*?<!-- SP_HUB_TOP:END -->', lambda _m: _block, _html, count=1, flags=_re_hub.DOTALL)
    # SP_WS v1: Links auf die Kreis-Seiten, die es wirklich gibt
    _ks = _links.get(_kat, [])
    _kb = '' if not _ks else ('<section class="sp-faq" id="sp-kreis-guide" style="margin-top:8px"><div class="sp-faq-eye">' + _K['titel'].upper() + ' NACH KREIS</div>'
        '<div id="sp-kreis-links" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px">'
        + ''.join(f'<a href="/{_K["pfad"]}/kreis-{_n}/">Kreis {_n} · {esc(KREIS[_n][0])}</a>' for _n in _ks) + '</div></section>')
    _new = _re_hub.sub(r'<!-- SP_KREIS_LINKS:START -->.*?<!-- SP_KREIS_LINKS:END -->', lambda _m: '<!-- SP_KREIS_LINKS:START -->' + _kb + '<!-- SP_KREIS_LINKS:END -->', _new, count=1, flags=_re_hub.DOTALL)
    if not _items:
        _new = _re_hub.sub(r'<!-- SP_HUB_TOP:START -->.*?<!-- SP_HUB_TOP:END -->', '<!-- SP_HUB_TOP:START --><!-- SP_HUB_TOP:END -->', _new, count=1, flags=_re_hub.DOTALL)
    if _new != _html:
        open(_hub, "w", encoding="utf-8").write(_new)
        print(f"OK Hub-Top {_hub} — {len(_items)} Lokal statisch")
    else:
        print(f"WARN Hub-Top {_hub}: Marker nicht gefunden")

