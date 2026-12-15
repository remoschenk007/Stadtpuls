#!/usr/bin/env python3
# STADTPULS · geocode_locations.py — SP_GEO v1 (16.12.2026)
# Lokale ohne Koordinaten (z. B. neue Profile aus /mitmache/) bekommen lat/lng
# aus dem amtlichen Gebäudeadressverzeichnis der Schweiz (api3.geo.admin.ch, gratis,
# kein Schlüssel). Ohne Koordinaten funktioniert "Wie chum ich hi?" + Karte nicht.
# Sicherheitsregel: nur übernehmen, wenn die PLZ im Treffer mit der PLZ des Lokals
# übereinstimmt (keine falschen Orte). Läuft im nächtlichen Sync VOR den Lokal-Seiten.
# Braucht SUPABASE_KEY (Service-Key) als Umgebungsvariable, sonst überspringt es sich.
import json, os, re, time, urllib.parse, urllib.request, urllib.error

SU = "https://pnynkzrqnfoshojqfqxn.supabase.co"
SK = os.environ.get("SUPABASE_KEY", "")
GEO = "https://api3.geo.admin.ch/rest/services/api/SearchServer"
MAX = 200


def sb(method, path, body=None):
    req = urllib.request.Request(
        SU + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"apikey": SK, "Authorization": "Bearer " + SK,
                 "Content-Type": "application/json", "Prefer": "return=minimal"})
    with urllib.request.urlopen(req, timeout=30) as r:
        raw = r.read()
        return json.loads(raw) if raw else None


def geocode(adresse, plz, ort):
    q = " ".join(x for x in [adresse, plz, ort or "Zürich"] if x)
    url = GEO + "?" + urllib.parse.urlencode(
        {"searchText": q, "type": "locations", "origins": "address", "limit": 1, "sr": 4326})
    req = urllib.request.Request(url, headers={"User-Agent": "Stadtpuls depuls.ch"})
    with urllib.request.urlopen(req, timeout=20) as r:
        res = (json.loads(r.read()).get("results") or [])
    if not res:
        return None
    a = res[0].get("attrs") or {}
    label = re.sub(r"<[^>]+>", "", a.get("label") or "")
    if plz and str(plz) not in (label + " " + (a.get("detail") or "")):
        return None  # anderer Ort -> lieber nichts als falsch
    if a.get("lat") is None or a.get("lon") is None:
        return None
    return float(a["lat"]), float(a["lon"]), label


def main():
    if not SK:
        print("geocode_locations.py: übersprungen — SUPABASE_KEY fehlt")
        return
    try:
        rows = sb("GET", "/rest/v1/locations?select=id,name,adresse,plz,stadt"
                         f"&aktiv=eq.true&lat=is.null&adresse=not.is.null&limit={MAX}")
    except urllib.error.HTTPError as e:
        print(f"geocode_locations.py: Lokale nicht lesbar (HTTP {e.code})")
        return
    ok = miss = 0
    for l in rows or []:
        try:
            hit = geocode((l.get("adresse") or "").strip(), str(l.get("plz") or "").strip(), l.get("stadt"))
        except Exception as e:
            hit = None
            print(f"  × {l.get('name')}: {e}")
        if not hit:
            miss += 1
            continue
        lat, lng, label = hit
        sb("PATCH", f"/rest/v1/locations?id=eq.{l['id']}", {"lat": lat, "lng": lng})
        ok += 1
        print(f"  ✓ {l.get('name')} → {label} ({lat:.5f}, {lng:.5f})")
        time.sleep(0.3)
    print(f"geocode_locations.py: {ok} Lokale mit Koordinaten ergänzt, {miss} ohne sicheren Treffer.")


if __name__ == "__main__":
    main()
