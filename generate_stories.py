#!/usr/bin/env python3
# STADTPULS · generate_stories.py — SP_STORY v1 (15.12.2026)
#
# Schreibt für NEUE Lokale (locations.story_status = 'faellig') einen
# kurzen News-Entwurf für die Quartier-News — einmalig, nie neu generiert.
#
#   neues Lokal freigeschaltet ─► story_status='faellig' (DB-Trigger)
#   nächtlicher Sync ─► dieses Skript ─► KI-Entwurf ─► news_stories (status 'pruefig')
#   Remo prüft in der Kommandozentrale (News & Story) ─► Freischalte ─► live auf /kreis-X/news/
#
# Leitplanken (Google: hilfreicher Lokal-Inhalt statt Masse):
#   - nur gelieferte Fakten (Name, Sparte, Quartier, Adresse, Beschrieb des Inhabers)
#   - keine erfundenen Preise, Zitate, Auszeichnungen, Daten, Gerichte
#   - eigener Text: darf den Profiltext nicht abschreiben (Überlappungs-Prüfung)
#   - max. MAX_PRO_LAUF Storys pro Nacht, jede nur 1x
#   - nie direkt live: immer status 'pruefig'
#
# ENV:
#   SUPABASE_KEY       service_role-Key (GitHub Secret SUPABASE_SERVICE_KEY)
#   ANTHROPIC_API_KEY  KI-Schlüssel (GitHub Secret ANTHROPIC_API_KEY)
#   Fehlt ein Schlüssel, macht das Skript nichts und meldet es nur (Sync läuft weiter).
#
# Test ohne Schreiben:  python3 generate_stories.py --dry
import json, os, re, sys, urllib.request, urllib.error, unicodedata

SU = "https://pnynkzrqnfoshojqfqxn.supabase.co"
SK = os.environ.get("SUPABASE_KEY", "")
AK = os.environ.get("ANTHROPIC_API_KEY", "")
MODEL = os.environ.get("STORY_MODEL", "claude-haiku-5-5")
MAX_PRO_LAUF = 5
DRY = "--dry" in sys.argv

QUARTIER = {1: "Altstadt", 2: "Enge, Wollishofen und Leimbach", 3: "Wiedikon", 4: "Aussersihl",
            5: "Industriequartier", 6: "Unterstrass und Oberstrass", 7: "Fluntern, Hottingen und Witikon",
            8: "Riesbach und Seefeld", 9: "Altstetten und Albisrieden", 10: "Wipkingen und Höngg",
            11: "Oerlikon, Affoltern und Seebach", 12: "Schwamendingen"}
SPARTE = {"gastro": "Gastro", "nachtleben": "Nachtleben", "shopping": "Laden", "kultur": "Kultur",
          "gwaerb": "Gewerbe", "gewerbe": "Gewerbe"}
NEWS_KAT = {"gastro": "Gastro", "nachtleben": "Nachtlebe", "kultur": "Kultur"}
VERBOTEN = ["beste", "bester", "bestes", "einzigartig", "legendär", "preisgekrönt", "michelin",
            "gault", "award", "auszeichnung", "chf", "franken", "geheimtipp", "must-see"]


# ── Supabase ───────────────────────────────────────────────
def sb(method, path, body=None, prefer="return=minimal"):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(SU + path, data=data, method=method, headers={
        "apikey": SK, "Authorization": "Bearer " + SK,
        "Content-Type": "application/json", "Prefer": prefer})
    with urllib.request.urlopen(req, timeout=30) as r:
        txt = r.read().decode()
        return json.loads(txt) if txt else None


# ── KI ─────────────────────────────────────────────────────
def ki(prompt):
    body = {"model": MODEL, "max_tokens": 900, "temperature": 0.7,
            "messages": [{"role": "user", "content": prompt}]}
    req = urllib.request.Request("https://api.anthropic.com/v1/messages",
                                 data=json.dumps(body).encode(), method="POST", headers={
            "x-api-key": AK, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        j = json.loads(r.read().decode())
    return "".join(b.get("text", "") for b in j.get("content", []) if b.get("type") == "text")


def plain(s):
    s = re.sub(r"(?is)<[^>]+>", " ", s or "").replace("&nbsp;", " ")
    return re.sub(r"\s+", " ", s).strip()


def fakten(l):
    k = l.get("kreis")
    try:
        k = int(k)
    except Exception:
        k = None
    f = {
        "Name": l.get("name"),
        "Sparte": SPARTE.get((l.get("kategorie") or "").lower(), l.get("kategorie") or "Lokal"),
        "Art": l.get("subkategorie") or "",
        "Kreis": f"Kreis {k}" if k else "",
        "Quartier": QUARTIER.get(k, "") if k else "",
        "Adresse": " ".join(x for x in [l.get("adresse") or "", str(l.get("plz") or "")] if x).strip(),
        "Beschrieb des Inhabers": plain(l.get("beschreibung") or l.get("beschreibung_kurz") or "")[:1200],
    }
    return {a: b for a, b in f.items() if b}


def prompt_fuer(f, hinweis=""):
    fx = "\n".join(f"- {a}: {b}" for a, b in f.items())
    return f"""Du schreibst für die Quartier-News von Stadtpuls (depuls.ch), dem City Guide für Zürich, eine kurze Meldung über ein NEUES Lokal.

FAKTEN (nur diese verwenden):
{fx}

REGELN
- Sprache: klares, warmes Hochdeutsch (Schweizer Schreibweise: ss statt ß). Kein Dialekt.
- Nur die Fakten oben. NICHTS erfinden: keine Preise, Gerichte, Produkte, Künstler, Öffnungszeiten, Daten, Zitate, Auszeichnungen oder Personen, die oben nicht stehen.
- Den "Beschrieb des Inhabers" NICHT abschreiben: eigene Worte, eigener Aufbau, keine Sätze daraus übernehmen.
- Keine Superlative und keine Werbesprache ("beste", "einzigartig", "Geheimtipp", "unbedingt").
- Die Meldung ordnet das Lokal ins Quartier ein (Name des Quartiers und Kreis nennen) und sagt, was Besucher dort erwartet — soweit die Fakten das hergeben.
- Länge: 80 bis 140 Wörter, zwei kurze Absätze.
- Titel: höchstens 60 Zeichen, sachlich, z.B. "Neu im Kreis 3: …". Teaser: ein Satz, höchstens 150 Zeichen.
{hinweis}
Antworte NUR mit JSON, ohne weiteren Text:
{{"titel": "...", "teaser": "...", "inhalt": "Absatz 1\\n\\nAbsatz 2"}}"""


def shingles(t, n=6):
    w = re.findall(r"[a-zäöüéèà0-9]+", (t or "").lower())
    return {" ".join(w[i:i + n]) for i in range(max(0, len(w) - n + 1))}


def pruefe(s, f):
    """Gibt (ok, grund) zurück."""
    for k in ("titel", "teaser", "inhalt"):
        if not isinstance(s.get(k), str) or not s[k].strip():
            return False, f"Feld {k} fehlt"
    if len(s["titel"]) > 70:
        return False, "Titel zu lang"
    if len(s["teaser"]) > 170:
        return False, "Teaser zu lang"
    woerter = len(s["inhalt"].split())
    if woerter < 60 or woerter > 170:
        return False, f"Länge {woerter} Wörter"
    voll = (s["titel"] + " " + s["teaser"] + " " + s["inhalt"]).lower()
    if (f.get("Name") or "").lower() not in voll:
        return False, "Name fehlt"
    for v in VERBOTEN:
        if re.search(r"\b" + re.escape(v) + r"\b", voll):
            return False, f"verbotenes Wort: {v}"
    # Zahlen nur, wenn sie in den Fakten vorkommen (Kreis, PLZ, Hausnummer …)
    fakt_txt = " ".join(str(x) for x in f.values())
    for z in re.findall(r"\d+", voll):
        if z not in fakt_txt:
            return False, f"erfundene Zahl: {z}"
    # Nicht abschreiben: max. 10 % gleiche 6-Wort-Folgen wie der Beschrieb
    b = shingles(f.get("Beschrieb des Inhabers", ""))
    if b:
        st = shingles(s["inhalt"])
        if st and len(st & b) / len(st) > 0.10:
            return False, "zu nah am Profiltext"
    return True, ""


def json_aus(txt):
    m = re.search(r"\{.*\}", txt or "", re.S)
    return json.loads(m.group(0)) if m else {}


def slugify(t):
    t = unicodedata.normalize("NFKD", (t or "").replace("ß", "ss")).encode("ascii", "ignore").decode()
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", t.lower())).strip("-")[:70].strip("-")


def profil_link(l):
    try:
        links = json.load(open("location-links.json", encoding="utf-8"))
        p = links.get(str(l["id"]))
        if p:
            return "https://depuls.ch" + p
    except Exception:
        pass
    return None


def schreibe_story(l):
    f = fakten(l)
    s, grund = {}, ""
    for versuch in range(2):
        hinweis = f"\nACHTUNG, der letzte Entwurf wurde abgelehnt ({grund}). Halte dich strikt an die Regeln." if grund else ""
        s = json_aus(ki(prompt_fuer(f, hinweis)))
        ok, grund = pruefe(s, f)
        if ok:
            break
    else:
        return None, grund

    inhalt = s["inhalt"].strip()
    link = profil_link(l)
    if link:
        inhalt += f"\n\n[Zum Profil von {l['name']} auf Stadtpuls]({link})"
    k = l.get("kreis")
    row = {
        "kreis": int(k) if str(k).isdigit() else None,
        "titel": s["titel"].strip(), "teaser": s["teaser"].strip(), "inhalt": inhalt,
        "slug": f"{slugify(s['titel'])}-{str(l['id'])[:6]}",
        "kategorie": NEWS_KAT.get((l.get("kategorie") or "").lower(), "Eröffnig"),
        "autor": "Stadtpuls Redaktion", "status": "pruefig",
        "ki_generiert": True, "typ": "profil-neu", "quelle": "ki",
        "location_id": str(l["id"]), "bild_url": l.get("bild_url"),
    }
    return row, ""


def main():
    if not SK or not AK:
        print("generate_stories.py: übersprungen — "
              + ("SUPABASE_KEY fehlt" if not SK else "ANTHROPIC_API_KEY fehlt (GitHub Secret anlegen, dann läuft's automatisch)"))
        return
    try:
        todo = sb("GET", "/rest/v1/locations?select=id,name,kategorie,subkategorie,kreis,adresse,plz,"
                         "beschreibung,beschreibung_kurz,bild_url&story_status=eq.faellig&aktiv=eq.true"
                         f"&order=name.asc&limit={MAX_PRO_LAUF}", prefer="")
    except urllib.error.HTTPError as e:
        print(f"generate_stories.py: Lokale nicht lesbar (HTTP {e.code}) — story_automatik.sql schon ausgeführt?")
        return

    ok_n = fail_n = 0
    for l in todo or []:
        try:
            row, grund = schreibe_story(l)
        except Exception as e:
            row, grund = None, f"KI-Fehler: {e}"
        if not row:
            fail_n += 1
            print(f"  ✗ {l.get('name')}: {grund}")
            if not DRY:
                sb("PATCH", f"/rest/v1/locations?id=eq.{l['id']}", {"story_status": "fehler"})
            continue
        if DRY:
            print(f"  [DRY] {l.get('name')} → {row['titel']}\n{row['inhalt']}\n")
            ok_n += 1
            continue
        try:
            sb("POST", "/rest/v1/news_stories", row)
        except urllib.error.HTTPError as e:
            if e.code == 409:   # gibt's schon (Unique-Index) -> nur als erledigt markieren
                pass
            else:
                fail_n += 1
                print(f"  ✗ {l.get('name')}: Speichern fehlgeschlagen (HTTP {e.code}) {e.read().decode()[:160]}")
                continue
        sb("PATCH", f"/rest/v1/locations?id=eq.{l['id']}", {"story_status": "erstellt"})
        ok_n += 1
        print(f"  ✓ {l.get('name')} → Entwurf »{row['titel']}« (wartet auf Freigabe)")

    print(f"generate_stories.py: {ok_n} Entwürfe, {fail_n} Fehler, {len(todo or [])} fällig.")


if __name__ == "__main__":
    main()
