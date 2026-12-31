#!/usr/bin/env python3
"""SP_MENU v10 — eis einheitlichs Menü uf ALLNE Siite.

v10 (27.12.2026): Wer aagmäldet isch, gseht obe rechts sin Avatar statt «MITMACHE» (sp-konto.js).

v8 (25.12.2026): Zile «Hesch es Lokal?» → Priis-Siite. Seitesprach isch jetzt Hochdeutsch (de-CH),
Footer-Links uf Hochdeutsch. Menü-Name bliibed Züritüütsch.

v7 (17.12.2026): Startsiite heisst «Dihei» (statt «Zue» = gschlosse). Footer uufgruumt:
kei Links meh uf Siite im Bau (Dates, Jobs, GPS, Musig, Quartier, Community), kei «AGB» ohni Siite,
kei «virtuelle Spielplatz für Erwachsene», «by raimondo*» verlinkt uf byraimondo.com.

Lauft im Daten-Sync nach allne Generatore (und cha jederziit nomal laufe, idempotent).
- Sucht de bestehendi Kopfbereich (erschts <nav>, <header>, div.nav oder div.topbar mit "STADTPULS")
  und ersetzt sin Inhalt dur: Logo · MITMACHE · Burger. S Element sälber (Klass/Position) bliibt,
  drum verschiebt sich s Layout nöd.
- Entfernt alti Menü-Overlays (spMenu, sp-nav-ov, spNavOv).
- Hängt s einheitliche Fullscreen-Menü (echti Links, für Google lesbar) ans Ändi vom <body>.
Uusgnoh: interni Siite (Zentrale, Admin …) und Wiiterleitige.
"""
import os, re, sys

VERSION = "v12"
ITEMS = [
    ("/", "Dihei", ("index",)),
    ("/gastro.html", "Gastro", ("gastro",)),
    ("/kultur.html", "Kultur", ("kultur",)),
    ("/nachtleben.html", "Nachtlebe", ("nachtleben",)),
    ("/events.html", "Events", ("events", "event-profil")),
    ("/shopping.html", "Shopping", ("shopping",)),
    ("/wellness-sport.html", "Beauty, Wellness&nbsp;&amp;&nbsp;Sport", ("wellness-sport",)),
    # Gewerbe & Service ist gebaut, aber noch versteckt. Sobald etwa 10 Profile drin sind, hier einschalten:
    # ("/gewerbe.html", "Gewerbe", ("gewerbe",)),
    ("/tuuschi.html", "Tuuschi", ("tuuschi", "marktplatz")),
    ("/wohnungstausch/", "Wohnungstausch", ("wohnungstausch",)),
    ("/news/", "News &amp; Storys", ("news",)),
]
SKIP_FILES = {"admin.html", "master.html", "zentrale.html", "kommandozentrale.html", "mindmap.html",
              "akquise.html", "vorschau.html",
              "onboarding_preview.html", "dashboard.html", "login.html", "google", "404.html"}
SKIP_DIRS = {".git", ".github", "node_modules", "supabase", "css", "js", "immobilien"}

LOGO_SVG = '<span class="spm-dot"></span><span class="spm-brand">STADTPULS</span>'
BURGER = ('<button class="spm-burger" type="button" onclick="spmToggle(true)" aria-label="Menü öffnen" '
          'aria-controls="spm-ov"><span></span><span></span><span></span></button>')

CSS = """<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,900&family=DM+Mono:wght@500&display=swap">
<style id="spm-css">
.spm-nav{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px;flex-wrap:nowrap!important;padding-left:clamp(16px,3vw,40px)!important;padding-right:clamp(16px,3vw,40px)!important;box-sizing:border-box}
.spm-nav .spm-logo{display:flex;align-items:center;gap:9px;text-decoration:none!important;border:none!important;padding:0!important;margin:0!important;background:none!important}
.spm-nav .spm-dot{width:9px;height:9px;border-radius:50%;background:#ff2d00;box-shadow:0 0 10px #ff2d00;flex-shrink:0;animation:spmP 2s ease-in-out infinite}
@keyframes spmP{0%,100%{opacity:1}50%{opacity:.45}}
.spm-nav .spm-brand{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;font-size:24px;letter-spacing:1px;color:#e8e4d9;line-height:1}
.spm-nav .spm-right{display:flex;align-items:center;gap:8px;flex-shrink:0}
.spm-nav .spm-cta{font-family:'DM Mono',monospace;font-size:11px;letter-spacing:2px;font-weight:500;color:#04040a!important;background:#ff2d00;padding:0 14px;height:44px;display:inline-flex;align-items:center;text-decoration:none!important;border:none!important;border-radius:2px;white-space:nowrap}
.spm-nav .spm-cta:hover{background:#c8ff00}
.spm-burger{width:44px;height:44px;border:1px solid rgba(232,228,217,.18)!important;background:none!important;display:flex!important;flex-direction:column;justify-content:center;align-items:center;gap:4px;cursor:pointer;padding:0!important;margin:0!important;border-radius:2px}
.spm-burger span{display:block;width:16px;height:2px;background:#e8e4d9}
.spm-burger:hover{border-color:#ff2d00!important}
.ftk,.gps-strip{display:none!important}
.spm-ov{position:fixed;inset:0;background:rgba(4,4,10,.98);z-index:100000;display:none;flex-direction:column;padding:clamp(24px,7vh,70px) 32px 24px;overflow-y:auto}
.spm-ov.open{display:flex}
.spm-ov .spm-in{max-width:720px;width:100%;margin:auto}
.spm-ov a{display:block;font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;font-size:clamp(26px,min(8vw,4.7vh),52px);line-height:1.05;letter-spacing:1px;color:#e8e4d9;text-decoration:none;padding:clamp(5px,.9vh,9px) 0;border-bottom:1px solid rgba(232,228,217,.07);text-transform:uppercase}
.spm-ov a:hover{color:#ff2d00}
.spm-ov a.on{color:#ff2d00}
.spm-ov a.spm-octa{color:#c8ff00;border-bottom:none;margin-top:10px}
.spm-ov a.spm-lok{margin-top:22px;padding:18px 0 4px;border-top:1px solid rgba(232,228,217,.28);border-bottom:none}
.spm-ov a.spm-lok b{display:block;font-weight:900;font-size:26px;line-height:1.1;color:#00e0ff}
.spm-ov a.spm-lok span{display:block;font-family:'DM Mono',monospace;font-style:normal;font-weight:500;font-size:13px;line-height:1.5;letter-spacing:0;text-transform:none;color:#bdb9ae;margin-top:5px}
.spm-x{position:absolute;top:18px;right:18px;width:44px;height:44px;background:none;border:1px solid rgba(232,228,217,.18);color:#e8e4d9;font-size:24px;line-height:1;cursor:pointer;font-family:'DM Mono',monospace}
@media(max-width:380px){.spm-nav .spm-brand{font-size:20px}.spm-nav .spm-cta{padding:0 10px;letter-spacing:1px}}
</style>"""

JS = """<script id="spm-js">
function spmToggle(o){var e=document.getElementById('spm-ov');if(!e)return;e.classList.toggle('open',o);document.documentElement.style.overflow=o?'hidden':'';}
document.addEventListener('keydown',function(e){if(e.key==='Escape')spmToggle(false);});
window.spNavToggle=window.spToggleMenu=function(){spmToggle(true);};
</script>
<script src="/sp-konto.js"></script>"""


def active_key(rel):
    p = rel.replace("\\", "/")
    first = p.split("/")[0]
    base = first[:-5] if first.endswith(".html") else first
    if p == "index.html":
        return "index"
    if "news" in p.split("/") or p == "news.html":
        return "news"
    if base.endswith("-profil"):
        base = base[:-7] if base != "event-profil" else "event-profil"
    return base


def overlay(rel):
    key = active_key(rel)
    links = []
    for href, label, keys in ITEMS:
        on = any(key == k or (k.endswith("-") and key.startswith(k)) for k in keys)
        cls = ' class="on"' if on else ''
        links.append(f'<a href="{href}"{cls}>{label}</a>')
    links.append('<a href="/login.html" class="spm-octa">Mitmache →</a>')
    links.append('<a href="/partners.html" class="spm-lok"><b>Hesch es Lokal?</b><span>Profil gratis · mehr Sichtbarkeit →</span></a>')
    return (f'<!-- SP_MENU {VERSION} -->\n<div class="spm-ov" id="spm-ov" role="navigation" aria-label="Hauptmenü">'
            '<button class="spm-x" type="button" onclick="spmToggle(false)" aria-label="Menü schliessen">×</button>'
            f'<div class="spm-in">{"".join(links)}</div></div>\n{CSS}\n{JS}\n<!-- /SP_MENU -->')


HEAD_INNER = ('<a class="spm-logo" href="/" aria-label="Stadtpuls Startseite">' + LOGO_SVG + '</a>'
              '<div class="spm-right"><a class="spm-cta" href="/login.html">MITMACHE</a>' + BURGER + '</div>')


def find_element(s, start, tag):
    """Git (anfang, ändi) vom balanciertä Element ab 'start' (s[start] == '<')."""
    open_re = re.compile(r'<' + tag + r'(\s|>)', re.I)
    close_re = re.compile(r'</' + tag + r'\s*>', re.I)
    depth, i = 0, start
    while True:
        o = open_re.search(s, i)
        c = close_re.search(s, i)
        if not c:
            return None
        if o and o.start() < c.start():
            depth += 1
            i = o.end()
        else:
            depth -= 1
            i = c.end()
            if depth == 0:
                return start, i


HEAD_RE = re.compile(r'<(nav|header|div)\b([^>]*)>', re.I)


def find_header(s):
    b = s.find("<body")
    if b < 0:
        return None
    b = s.find(">", b) + 1
    limit = b + 20000
    for m in HEAD_RE.finditer(s, b, limit):
        tag, attrs = m.group(1).lower(), m.group(2)
        if 'spm-ov' in attrs:
            continue
        if tag == "div" and not re.search(r'class="[^"]*\b(nav|topbar|spm-nav)\b', attrs):
            continue
        el = find_element(s, m.start(), tag)
        if not el:
            continue
        inner = s[m.end():el[1]]
        if "STADTPULS" in inner.upper() or "spm-logo" in inner:
            return tag, m, el
    return None


def strip_old_overlays(s):
    changed = True
    while changed:
        changed = False
        for pat in (r'<div[^>]*\bid="(spMenu|sp-nav-ov|spNavOv|navMenu)"[^>]*>', r'<div[^>]*class="sp-nav-ov"[^>]*>'):
            m = re.search(pat, s)
            if m:
                el = find_element(s, m.start(), "div")
                if el:
                    s = s[:el[0]] + s[el[1]:]
                    changed = True
    # aleinstehendi alti Burger usserhalb vom Kopf
    s = re.sub(r'<button class="(sp-burger|sp-nav-burger)"[^>]*>(?:\s*<span></span>){3}\s*</button>', '', s)
    s = re.sub(r'<button class="(sp-burger|sp-nav-burger)"[^>]*>.*?</button>', '', s, flags=re.S)
    return s


ICONS = ('<!-- SP_ICON --><link rel="icon" href="/favicon.ico" sizes="48x48">'
         '<link rel="icon" href="/favicon.svg" type="image/svg+xml">'
         '<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">'
         '<link rel="apple-touch-icon" href="/apple-touch-icon.png">'
         '<link rel="manifest" href="/site.webmanifest"><!-- /SP_ICON -->')


def set_icons(s):
    s = re.sub(r'<!-- SP_ICON -->.*?<!-- /SP_ICON -->\n?', '', s, flags=re.S)
    s = re.sub(r'<link[^>]*rel="(?:shortcut )?(?:icon|apple-touch-icon|manifest)"[^>]*>\s*', '', s)
    i = s.lower().find('</head>')
    if i > 0:
        s = s[:i] + ICONS + '\n' + s[i:]
    return s


# SP_FOOTER v7: Footer uufrume (idempotent)
FOOTER_DROP = re.compile(r'<li><a href="/?(?:dating|jobs|gps|musik|quartiere|community)\.html">[^<]*</a></li>\s*')
RAIMONDO = ('<a href="https://www.byraimondo.com" target="_blank" rel="noopener" '
            'style="color:inherit;text-decoration:none">by raimondo</a>')


FTK_RE = re.compile(r'\s*<div class="ftk">\s*<div class="fti">.*?</div>\s*</div>', re.S)


ROOT_PAGES = {f for f in os.listdir('.') if f.endswith('.html')}


def fix_links(s):
    """SP_LINKS v1 (25.12.2026): relativi Links wie href="gastro.html" gönd i Unterordner is Leere -> immer absolut."""
    s = re.sub(r'(<a\b[^>]*\bhref=")([a-z0-9-]+\.html)(?=["?#])', lambda m: m.group(1) + '/' + m.group(2) if m.group(2) in ROOT_PAGES else m.group(0), s)
    s = re.sub(r'(<a\b[^>]*\bhref=")/news\.html"', r'\1/news/"', s)
    return re.sub(r'(<a\b[^>]*\bhref=")/index\.html"', r'\1/"', s)


# SP_GROSSFUSS v1 (26.12.2026): Seiten mit Mini-Fusszeile bekommen die normale grosse, mit Datenschutz, Impressum und AGB.
# Eigene Klassen (spf-…), damit nichts mit dem Aussehen der jeweiligen Seite zusammenstösst.
GF_CSS = """<style id="spf-css">
footer.spf{all:unset;display:block;box-sizing:border-box;clear:both;width:100%;margin:64px 0 0;background:#04040a;border-top:1px solid rgba(255,45,0,.1);text-align:left;font-family:'DM Mono',monospace;overflow:hidden;position:relative;z-index:1}
footer.spf *{box-sizing:border-box}
.spf .spf-g{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:32px;max-width:1320px;margin:0 auto;padding:40px 24px 32px}
.spf .spf-l{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:900;font-size:26px;letter-spacing:2.5px;line-height:1.2;display:flex;align-items:center;gap:10px;margin:0 0 11px;color:#e8e4d9}
.spf .spf-l i{width:8px;height:8px;background:#ff2d00;border-radius:50%;box-shadow:0 0 8px #ff2d00;flex-shrink:0}
.spf .spf-b p{font-family:'DM Mono',monospace;font-size:12px;color:rgba(232,228,217,.4);line-height:1.9;max-width:280px;margin:0;letter-spacing:0;text-transform:none}
.spf h3{font-family:'DM Mono',monospace;font-style:normal;font-size:10px;letter-spacing:2.7px;line-height:1.5;text-transform:uppercase;color:#ff2d00;margin:0 0 16px;padding:0;border:0;font-weight:500}
.spf ul{list-style:none;margin:0;padding:0}
.spf li{font-family:'DM Mono',monospace;font-size:12px;line-height:1.5;margin:0 0 10px;padding:0;border:0;background:none}
.spf li::before{content:none}
.spf a{display:inline;color:inherit;text-decoration:none;background:none;border:0;padding:0;margin:0;font:inherit}
.spf li a{color:rgba(232,228,217,.45)}.spf a:hover{color:#e8e4d9}
.spf .spf-u{max-width:1320px;margin:0 auto;padding:19px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-top:1px solid rgba(255,255,255,.05)}
.spf .spf-u p{font-family:'DM Mono',monospace;font-size:10.5px;line-height:1.6;letter-spacing:1px;color:rgba(232,228,217,.25);text-transform:uppercase;margin:0}
@media(max-width:768px){.spf .spf-g{grid-template-columns:1fr 1fr;padding:32px 24px}.spf .spf-b{grid-column:span 2}}
</style>"""


def gross_fuss():
    def spalte(titel, links):
        return f'<div><h3>{titel}</h3><ul>' + ''.join(f'<li><a href="{h}">{t}</a></li>' for h, t in links) + '</ul></div>'
    return ('<footer class="spf"><!-- SP_GROSSFUSS v1 -->' + GF_CSS + '<div class="spf-g"><div class="spf-b"><div class="spf-l"><i></i>STADTPULS</div>'
            '<p>dä puls vo dä stadt<br><br>Interaktiver Lifestyle &amp; City Guide für Zürich. Social Media &amp; Marktplattform.</p></div>'
            + spalte('Entdecken', [('/gastro.html', 'Gastro &amp; Bars'), ('/nachtleben.html', 'Nachtleben'), ('/shopping.html', 'Shopping'),
                                   ('/events.html', 'Events'), ('/mobilitaet.html', 'Mobilität'), ('/kultur.html', 'Kultur'), ('/wellness-sport.html', 'Beauty, Wellness &amp; Sport')])
            + spalte('Community', [('/news/', 'News &amp; Storys')])
            + spalte('Mitmachen', [('/login.html', 'Anmelden'), ('/login.html', 'Profil anlegen'), ('/tuuschi.html', 'Tauschbörse Tuuschi'),
                                   ('/wohnungstausch/', 'Wohnungstausch'), ('/partners.html', 'Preise'), ('/kontakt.html', 'Kontakt')])
            + '</div><div class="spf-u"><p>© 2026 depuls.ch — <a href="https://www.byraimondo.com" target="_blank" rel="noopener">by raimondo</a> — Zürich</p>'
            '<p><a href="/datenschutz.html">Datenschutz</a> · <a href="/impressum.html">Impressum</a> · <a href="/agb.html">AGB</a></p></div></footer>')


GF_MINI = re.compile(r'(?:STADTPULS — D[eä] Puls vo|^<footer>\s*(?:<div class="fbot"><span>)?© 2026 depuls\.ch )')
GF_NEU = {"kontakt.html"}   # hatte bisher gar keine Fusszeile


def grosse_fusszeile(s, rel):
    alle = list(re.finditer(r'<footer\b[^>]*>.*?</footer>\s*', s, re.S))
    if alle:
        f = alle[-1]
        if len(alle) > 1 or not ('class="spf"' in f.group(0)[:40] or (len(f.group(0)) < 700 and GF_MINI.search(f.group(0)))):
            return s
        s = s[:f.start()] + s[f.end():]
    elif rel.replace("\\", "/") not in GF_NEU:
        return s
    i = s.lower().rfind("</body>")
    return s[:i].rstrip() + "\n" + gross_fuss() + "\n" + s[i:] if i >= 0 else s


def clean_footer(s):
    s = FOOTER_DROP.sub('', s)
    s = s.replace('<span>AGB</span> · ', '')
    s = s.replace(' Der virtuelle Spielplatz für Erwachsene.', '')
    # SP_FOOTER v9 (18.12.2026): kei Laufband meh im Footer
    s = FTK_RE.sub('', s)
    # SP_FOOTER v10 (18.12.2026): kei Stern meh hinter raimondo
    s = s.replace('raimondo*', 'raimondo').replace('RAIMONDO*', 'RAIMONDO')
    # SP_FOOTER v11 (18.12.2026): «Partner werde» heisst jetzt «Priise» (partners.html = Priis-Siite)
    s = s.replace('partners.html">Partner werde</a>', 'partners.html">Preise</a>')
    # SP_FOOTER v14 (25.12.2026): Footer uf Hochdeutsch
    for alt, neu in (('partners.html">Priise</a>', 'partners.html">Preise</a>'), ('>Einlogge</a>', '>Anmelden</a>'),
                     ('>Tuuschi · tuusche</a>', '>Tauschbörse Tuuschi</a>'), ('<h5>Mitmache</h5>', '<h5>Mitmachen</h5>'),
                     ('<h4>Mitmache</h4>', '<h4>Mitmachen</h4>')):
        s = s.replace(alt, neu)
    s = re.sub(r'(<li><a href="[^"]*">)Profil aalege</a></li>', r'\1Profil anlegen</a></li>', s)
    # SP_FOOTER v15 (26.12.2026): Wohnungstausch steht direkt unter Tuuschi (nur einmal)
    s = re.sub(r'(<li><a href="/tuuschi\.html">Tauschbörse Tuuschi</a></li>)(?!\s*<li><a href="/wohnungstausch/">)',
               r'\1<li><a href="/wohnungstausch/">Wohnungstausch</a></li>', s)
    # SP_FOOTER v17 (29.12.2026): «Wellness & Sport» heisst jetzt «Beauty, Wellness & Sport» (nur einmal, unter Kultur)
    s = s.replace('<a href="/wellness-sport.html">Wellness &amp; Sport</a></li>', '<a href="/wellness-sport.html">Beauty, Wellness &amp; Sport</a></li>')
    if '<a href="/wellness-sport.html">Beauty, Wellness &amp; Sport</a></li>' not in s:
        s = re.sub(r'(<li><a href="/kultur\.html">Kultur</a></li>)', r'\1<li><a href="/wellness-sport.html">Beauty, Wellness &amp; Sport</a></li>', s, count=1)
    # SP_FOOTER v13 (23.12.2026): «Kooperatione» weg — zeigt uf di gliich Siite wie «Priise»
    s = re.sub(r'\s*<li><a href="/?partners\.html">Kooperatione</a></li>', '', s)
    # SP_FOOTER v12 (18.12.2026): Rechts-Links absolut (au i Unterordner) + AGB-Link
    s = s.replace('href="impressum.html"', 'href="/impressum.html"').replace('href="datenschutz.html"', 'href="/datenschutz.html"')
    if 'href="/agb.html"' not in s:
        s = re.sub(r'(<a href="/impressum\.html"([^>]*)>Impressum</a>)', r'\1 · <a href="/agb.html"\2>AGB</a>', s, count=1)
    s = s.replace('© 2026 depuls.ch — by raimondo* — Zürich', '© 2026 depuls.ch — ' + RAIMONDO + ' — Zürich')
    s = s.replace('© 2026 by raimondo* — Zürich', '© 2026 ' + RAIMONDO + ' — Zürich')
    # SP_FOOTER v8: byraimondo.com ohni www gaht nöd -> immer www
    s = s.replace('href="https://byraimondo.com"', 'href="https://www.byraimondo.com"')
    return s


def process(path, rel):
    s = open(path, encoding="utf-8").read()
    if "<body" not in s or "http-equiv=\"refresh\"" in s[:3000]:
        return "skip"
    orig = s
    # alte SP_MENU-Block weg (für Updates)
    s = re.sub(r'<!-- SP_MENU v\d+ -->.*?<!-- /SP_MENU -->\n?', '', s, flags=re.S)
    h = find_header(s)
    if not h:
        return "kein-kopf"
    tag, m, (a, e) = h
    # Alli Lauf-Balke (Ticker) entferne — ids bliibed versteckt, damit alti Scripts nöd abstürzed
    while True:
        tm = re.search(r'<div class="(ticker-wrap|tw)"[^>]*>', s)
        if not tm:
            break
        el = find_element(s, tm.start(), "div")
        if not el:
            break
        ids = re.findall(r'\bid="([^"]+)"', s[el[0]:el[1]])
        stub = '<div hidden>' + ''.join(f'<div id="{i}"></div>' for i in ids) + '</div>'
        s = s[:el[0]] + stub + s[el[1]:]
    s = s.replace('<!-- TICKER TOP -->', '')
    h = find_header(s)
    tag, m, (a, e) = h
    attrs = m.group(2)
    if 'spm-nav' not in attrs:
        if re.search(r'\bclass="', attrs):
            attrs = re.sub(r'\bclass="', 'class="spm-nav ', attrs, count=1)
        else:
            attrs = ' class="spm-nav"' + attrs
    new_head = f'<{tag}{attrs}>{HEAD_INNER}</{tag}>'
    s = s[:a] + new_head + s[e:]
    s = strip_old_overlays(s)
    s = set_icons(s)
    # SP_LANG v1 (25.12.2026): Texte sind Hochdeutsch
    s = re.sub(r'<html lang="gsw[^"]*"', '<html lang="de-CH"', s, count=1)
    # Footer: alte Marktplatz-Link → Tuuschi, «Stories» → «Storys» (idempotent)
    s = re.sub(r'<a href="/?marktplatz\.html">Inserat schalte</a>', '<a href="/tuuschi.html">Tauschbörse Tuuschi</a>', s)
    s = s.replace('>News &amp; Stories</a>', '>News &amp; Storys</a>').replace('>News & Stories</a>', '>News & Storys</a>')
    # SP_VORSCHAU v1 (30.12.2026): eigenes Bild, wenn man den Wohnungstausch per WhatsApp verschickt
    if rel.replace("\\", "/").strip("./") == "wohnungstausch/index.html":
        s = s.replace("https://depuls.ch/og-image.png", "https://depuls.ch/og-wohnungstausch.jpg")
        if 'property="og:image:width"' not in s:
            s = s.replace('<meta property="og:image" content="https://depuls.ch/og-wohnungstausch.jpg">',
                          '<meta property="og:image" content="https://depuls.ch/og-wohnungstausch.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:alt" content="Wohnungstausch Zürich: anonym und gratis">', 1)
    s = clean_footer(s)
    s = grosse_fusszeile(s, rel)
    # SP_LOGIN v3 (30.12.2026): «Anmelden» öffnet die Anmeldung, «Mitmache» das neue Konto
    s = s.replace('<a href="/login.html">Anmelden</a>', '<a href="/login.html#anmelden">Anmelden</a>')
    s = s.replace('href="/login.html?next=/tuuschi.html">Anmelden', 'href="/login.html?next=/tuuschi.html#anmelden">Anmelden')
    s = fix_links(s)
    i = s.lower().rfind("</body>")
    s = s[:i] + overlay(rel) + "\n" + s[i:]
    if s != orig:
        open(path, "w", encoding="utf-8").write(s)
        return "neu"
    return "gliich"


# SP_SCHLUESSEL v1 (28.12.2026): Supabase schaltet die alten «anon»-Schlüssel Anfang 2027 ab.
# Ersetzt den alten öffentlichen Schlüssel überall durch den neuen (Publishable key, darf öffentlich sein).
# Läuft vor jedem Veröffentlichen und im täglichen Sync. Auch später hochgeladene Dateien werden so umgestellt.
ALT_SCHLUESSEL = re.compile(r'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' + r'\.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24i'
                            r'[A-Za-z0-9_-]*\.[A-Za-z0-9_-]{20,}')
NEU_SCHLUESSEL = 'sb_publishable_T8XzRIhQymVgGn2sqZPdpA_LK0a_iyH'


def schluessel_wechsel(root="."):
    n = 0
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in {".git", ".github", "node_modules", "supabase"}]
        for f in files:
            if not f.endswith((".html", ".js", ".py")):
                continue
            p = os.path.join(d, f)
            with open(p, "rb") as fh:
                b = fh.read()
            if b"InBueW5renJxbmZvc2hvanFmcXhuIiwicm9sZSI6ImFub24i" not in b:
                continue
            try:
                t = b.decode("utf-8")
            except UnicodeDecodeError:
                continue
            neu = ALT_SCHLUESSEL.sub(NEU_SCHLUESSEL, t)
            if neu != t:
                with open(p, "wb") as fh:
                    fh.write(neu.encode("utf-8"))
                n += 1
    print("SP_SCHLUESSEL:", n, "Dateien auf den neuen Schlüssel umgestellt")


# SP_JAHR v1 (29.12.2026): Das Copyright-Jahr stellt sich am 1. Januar selbst um (Zürcher Zeit).
# Nur unser eigener Vermerk (depuls.ch / Stadtpuls / by raimondo). Bildnachweise, Event-Daten und «Stand: …» bleiben unberührt.
JAHR_RE = re.compile(r'((?:©|&copy;|&#169;)(?:\s|&nbsp;)*)(20\d\d)(?=(?:\s|&nbsp;)*(?:<a\b[^>]*byraimondo\.com[^>]*>\s*)?(?:depuls\.ch|stadtpuls|by raimondo))', re.I)


def jahr_jetzt():
    from datetime import datetime
    from zoneinfo import ZoneInfo
    return datetime.now(ZoneInfo("Europe/Zurich")).year


def copyright_jahr(root=".", jahr=None):
    jahr = jahr or jahr_jetzt()
    n = 0
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in {".git", ".github", "node_modules", "supabase"}]
        for f in files:
            if not f.endswith(".html"):
                continue
            p = os.path.join(d, f)
            try:
                with open(p, encoding="utf-8", newline="") as fh:
                    t = fh.read()
            except UnicodeDecodeError:
                continue
            neu = JAHR_RE.sub(lambda m: m.group(1) + str(max(jahr, int(m.group(2)))), t)
            if neu != t:
                with open(p, "w", encoding="utf-8", newline="") as fh:
                    fh.write(neu)
                n += 1
    print("SP_JAHR:", n, "Seiten auf ©", jahr, "gestellt")


# SP_PLZ v1 (31.12.2026): 8051 ist Schwamendingen (Kreis 12), 8052 Seebach (Kreis 11), 8045 Sihlcity (Kreis 3),
# 8041 Leimbach (Kreis 2), 8064 Altstetten (Kreis 9). In den Formularen war das vertauscht oder fehlte.
PLZ_ALT = "{'8001':1,'8002':2,'8038':2,'8003':3,'8036':3,'8055':3,'8004':4,'8005':5,'8064':5,'8006':6,'8057':6,'8032':7,'8044':7,'8053':7,'8008':8,'8034':8,'8047':9,'8048':9,'8037':10,'8049':10,'8046':11,'8050':11,'8051':11,'8052':12}"
PLZ_NEU = "{'8001':1,'8002':2,'8038':2,'8041':2,'8003':3,'8036':3,'8045':3,'8055':3,'8004':4,'8005':5,'8006':6,'8057':6,'8032':7,'8044':7,'8053':7,'8008':8,'8034':8,'8047':9,'8048':9,'8064':9,'8037':10,'8049':10,'8046':11,'8050':11,'8052':11,'8051':12}"


def plz_kreis(root="."):
    n = 0
    for rel in ("mitmache/index.html", "mein-lokal/index.html", "events/iigeh/index.html"):
        p = os.path.join(root, rel)
        if not os.path.isfile(p):
            continue
        with open(p, encoding="utf-8", newline="") as fh:
            t = fh.read()
        if PLZ_ALT in t:
            with open(p, "w", encoding="utf-8", newline="") as fh:
                fh.write(t.replace(PLZ_ALT, PLZ_NEU))
            n += 1
    print("SP_PLZ:", n, "Formulare korrigiert")


def main(root="."):
    schluessel_wechsel(root)
    plz_kreis(root)
    stats, missing = {}, []
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            if not f.endswith(".html"):
                continue
            rel = os.path.relpath(os.path.join(d, f), root)
            if rel in SKIP_FILES or f.startswith("google"):
                continue
            r = process(os.path.join(d, f), rel)
            stats[r] = stats.get(r, 0) + 1
            if r == "kein-kopf":
                missing.append(rel)
    copyright_jahr(root)
    print("SP_MENU:", stats)
    for x in missing[:40]:
        print("  ohni Kopf:", x)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
