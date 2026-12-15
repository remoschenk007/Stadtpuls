# STADTPULS — BRIEFING FÜR NEUEN CHAT
**Stand: 15.12.2026, 23:25 · Dieses Dokument ersetzt alle älteren Briefings. Zuerst komplett lesen.**

---

## 1. WER, WIE, WOMIT

- **Remo Schenk** (Künstlername Raimondo) baut Stadtpuls (**depuls.ch**) allein. Zürich-City-Guide: Gastro, Nachtleben, Kultur, Shopping, Events, News pro Kreis.
- **Claude** = Informatiker, Projektleiter, Creative Director in einem.
- **Sprache:** Mit Remo Hochdeutsch. Alles, was auf der Website steht = **Zürichdeutsch** (streng Zürich, kein Berndeutsch). KI-Storys/News-Texte: Hochdeutsch, Titel darf züridütsch sein.
- **Stil:** kurz, strukturiert, ehrlich, kritisch, kein Schönreden. Remo ist nicht technisch.
- **Remo arbeitet NUR am iPad.** Kein Terminal, kein VS Code, keine ZIPs.
  - Code-Änderungen = **ganze Datei** liefern → Remo ersetzt sie im GitHub-Web-Editor (Stift → alles ersetzen → Commit direkt auf main).
  - Datenbank = **SQL-Datei** liefern → Remo kopiert sie in den Supabase-SQL-Editor → Run → Screenshot zurück.
  - Supabase-SQL-Editor zeigt nur das Ergebnis der **letzten** Abfrage. Kontroll-Select immer ans Ende.
  - Lange Ergebnisse: Ergebniszelle antippen → rechts öffnet sich der ganze Inhalt.
- **Claude hat keinen Schreibzugriff** auf GitHub oder Supabase und **keinen Netzwerkzugriff** auf die Supabase-DB. Repo lesen geht (öffentlich, `git clone`). Datenbank-Inhalte nur über Remos Screenshots.
- **Erst prüfen, dann behaupten.** Nie Spaltennamen/-typen raten (heute 2× passiert: `location_id` ist uuid, `locations.oeffnungszeiten` ist `text[]`). Bei Unsicherheit zuerst eine Diagnose-Abfrage geben.
- Jede SQL **idempotent** (mehrfach ausführbar), lokal in Postgres testen bevor sie rausgeht.

## 2. TECHNIK

- GitHub-Repo **remoschenk007/Stadtpuls** (public), Branch main → GitHub Pages → depuls.ch.
- Supabase-Projekt `pnynkzrqnfoshojqfqxn.supabase.co`. Anon-Key ist öffentlich im Code (ok). **Service-Role-Key** nur als GitHub-Secret `SUPABASE_SERVICE_KEY` — niemals ins Repo, niemals an Claude.
- Operator-UID (Remo): `71b0efa7-4941-4ada-ae5e-514c9abfa3fd`.
- Design: Hintergrund #04040a · Rot #ff2d00 · Volt #c8ff00 · Cyan #00e0ff · Barlow Condensed Italic 900, DM Mono, Bebas Neue. **Farben immer als Hex, nie var().** **Icons immer SVG, nie Emojis.**
- **GitHub Actions:**
  - „Stadtpuls Daten-Sync (Eventfrog + Zürich Tourismus)" — täglich 04:00 + manuell (Run workflow). Importiert Events/Lokale, baut Event-, Lokal-, Kreis-, News-Seiten + Sitemap, committet mit `[skip ci]`.
  - „Deploy zu GitHub Pages" — läuft bei jedem Push UND automatisch nach dem Sync. Kurze rote Deploys (~20 s) = zwei Uploads kurz nacheinander, harmlos; der nächste grüne veröffentlicht alles.
  - Standalone-Seiten (index.html, events.html …) brauchen nur Deploy. Generierte Seiten (Profile, Event-Seiten, News) brauchen Sync → Deploy.
- Navigation: roter Knopf „MITMACHE" = Login/Registrierung (User-Dashboard). `/mitmache/` = Formular für Lokale (Profil anlegen ohne Login). `/mein-lokal/` = Lokal-Änderung. `/events/iigeh/` = Event einreichen.

## 3. HEUTE ERLEDIGT (14.–15.12.2026)

### 3.1 Sicherheit (14.12.) ✅
- `sicherheit_rls.sql` ausgeführt + getestet: offene anon-Schreibrechte geschlossen, Operator-Policy über `sp_is_operator()`, Backup in `sp_policy_backup`. Formulare funktionieren weiter.
- Offen (klein): Policy `news_operator_read` noch „offen"; `users.geburtsjahr` öffentlich lesbar.

### 3.2 Startseite index.html ✅ live
- Echte Live-Zahlen aus Supabase (Lokale, Events, Hüt live). Fake-Kacheln raus, Emojis → SVG, „Meh entdecke" nur echte Ziele.
- Hero: „Dä Puls vo dä Stadt" · STADTPULS · „GANZ ZÜRI. EIN ORT." · rotierend „Entdeck/Erleb/Läb dini Stadt." · Buttons „WAS LAUFT HÜT →" (events.html) + „DIS LOKAL AAMÄLDE →" (/mitmache/).
- **GRAD ANGSAGT-Rotator:** 4 Runden × 3 Kreise, zeigt Premium-Partner (1 pro Kreis), freier Kreis = „Dä Platz isch frei / Platz sichere". Mobile-Fix (Touch-Pause 4 s).
- SEO: neuer Title/Meta, falsche Bewertungs-Angaben aus JSON-LD/FAQ entfernt.
- **Eventzahl = Events der nächsten 7 Tage** (gleich wie events.html, liest `events-data.json`).

### 3.3 Events — sauber, schnell, gefiltert ✅
- **Kategorien `sp_kat`** (12 Filter: party, konzert, klassik, comedy, buehne, kunst, fuehrig, kurs, food, sport, familie, freiziit): Eventfrog-Events aus der Kategorie im Ticket-Link, alle anderen (Zürich Tourismus, Self-Serve) über Wortregeln in der DB (`sp_event_kat_text`). Trigger `sp_event_kat_set` setzt das bei jedem Insert/Update → **nächtlicher Sync überschreibt nichts mit Schrott.** Nur Events MIT Kategorie werden gezeigt/gezählt („lieber weniger, aber sauber").
- **Event-Serien:** gleicher Titel + Ort = eine Seite (stabiler Slug), alte Tages-URLs = noindex-Weiterleitung. ~1150 Serien-Seiten.
- **Tempo (`events_tempo.sql` ✅ ausgeführt, 511 Events/7 Tage):** Sync schreibt `events-data.json` (7 Tage, schlank). events.html lädt nur diese Datei (statt ganzer DB + 700-KB-Linkdatei). Fallback: schlanke DB-Abfrage. Fehlende Spalten `sold_out`/`little_tickets_left` nachgezogen (die waren Ursache der Langsamkeit).
- **Google:** Sync schreibt die Events der Woche als fertiges HTML in events.html zwischen `<!--SP_SSR_START-->` und `<!--SP_SSR_END-->`. **Diese Marker müssen in events.html IMMER drin bleiben.**
- **Gratis (`events_gratis.sql` ✅ ausgeführt):** Eventfrog liefert nie „gratis" (alle 4331 standen auf kostenpflichtig). DB erkennt Gratis jetzt selbst: nur eindeutige Hinweise („Eintritt frei", „Kollekte", „free entry", Weihnachts-/Flohmärkte). Trigger `sp_event_gratis_set`. ⚠ Prüfen: Club-Nächte mit „free entry before 23:00" werden fälschlich als gratis markiert → ggf. Regel verschärfen (Ausschluss „bis/until/before").
- **00:00 = ganztägig:** Karte zeigt „De ganz Tag", ganztägige Events verschwinden nicht mehr aus dem Hüt-Tab. (Neue events.html + generate_event_pages.py — **prüfen, ob Remo die zweite Version hochgeladen + Sync laufen lassen hat.**)
- Eventseite-Zahlen: Events · Hüt · Gratis · **Wochenend** (Fr–So).

### 3.4 Story-Automatik (KI-Storys für neue Lokale)
- `story_automatik.sql` ✅ ausgeführt: `locations.story_status` ('faellig' bei neuen Self-Serve-Lokalen via Trigger), Story-Spalten in `news_stories`, max. 1 Story pro Lokal.
- `generate_stories.py` + Sync-Schritt ✅ im Repo. **Läuft NICHT**, weil kein `ANTHROPIC_API_KEY` — Remo will **kein** separates Console-Konto und kein Zusatzgeld (Claude-Abo über Apple-ID). Skript überspringt sich sauber.
- **Ersatz-Prozess:** Neues Lokal freigeschaltet → Remo schickt Screenshot → Claude schreibt die Story im Chat (Hochdeutsch, nur gelieferte Fakten, 80–140 Wörter, eigener Text, nicht Profiltext kopieren) → liefert INSERT-SQL (`status 'pruefig'`, `typ 'profil-neu'`, `location_id` = uuid!) → Remo gibt in der Kommandozentrale frei → Sync baut die Seite.
- Bekannter Fehler im Skript (für später): `location_id` wird als Text gesendet — ist in der DB uuid → beheben, falls je ein Schlüssel kommt.

### 3.5 Galerie Reitz (erstes echtes Self-Serve-Profil) ✅
- Freund von Remo, Inhaber **Benjamin Vogel** (soll genannt werden). St. Peterhofstatt 10, 8001, Kreis 1, Kultur/Galerie, Mi–Fr 11–18:30, Sa 11–18, 044 545 00 20.
- Unterkategorie korrigiert („Galerie"), Profiltext: „…wird von Benjamin Vogel geführt…".
- Story live: „Neu uf Stadtpuls: Galerie Reitz a de St. Peterhofstatt" (Titel korrigiert — erscheint nach Sync).
- **Premium Kreis 1 gratis bis 15.12.2027** (`boost_tier='premium'`) → im Startseiten-Rotator.
- Hinweis an Remo: galerie-reitz.ch hat in der Meta-Description den Tippfehler „zeitgenösssische" (3×s) — auf der Galerie-Website korrigieren (Remo baut die neue Website für Benjamin).

### 3.6 Freischalten — Öffnungszeiten-Fehler ✅ behoben
- Befund aus den 3 Funktionen in Supabase (nicht im Repo!):
  - `stadtpuls_ss_profil_action` kopierte Öffnungszeiten **nicht** nach `locations`.
  - `stadtpuls_ss_edit_action` erwartete eine Liste, Formular schickt ein Objekt → Freischalten von Änderungen mit Öffnungszeiten brach ab.
  - `stadtpuls_ss_event_action` ok.
- Formate: Formular = Objekt `{"mi":{"open":true,"von":"11:00","bis":"18:30"},…}` · `locations.oeffnungszeiten` = **text[]** mit englischen Tagen `{"We,Th,Fr 11:00-18:30","Sa 11:00-18:00"}` (so lesen Profilseiten, Startseite Offe/Zue und Google-Schema).
- Fix (`oeffnungszeiten_fix.sql` + `freischalten_fix.sql` ✅ ausgeführt): Funktion `sp_hours_norm()` wandelt um; Trigger auf `self_serve_profile` + `self_serve_edit` normalisieren beim Speichern; Trigger `sp_ss_profil_live` übernimmt Zeiten beim Freischalten. Bestehende repariert (Galerie Reitz + testgallerie).
- Nicht übernommen (bewusst, wird nirgends angezeigt): Zusatzbilder `bild_urls`, Bildausschnitt `bild_pos`.

### 3.7 Kategorie + saubere URLs für Formular-Profile ✅
- **Fehler:** /mitmache/ speicherte die Sparte gross („Kultur"), die Website sucht klein („kultur"). Folge: Profil fehlte in der Liste, keine eigene Seite, Anzeige im Gastro-Layout unter `kultur-profil.html?id=<uuid>`, Story-Link ins Leere.
- **Fix `kategorie_fix.sql` ✅ ausgeführt:** Trigger `sp_kategorie_set` auf `locations` schreibt die Kategorie immer klein; „Gwärb & Service" → `gewerbe`. Bestehende korrigiert.
- **Fix `generate_location_pages.py` ✅ im Repo (SP_CLEAN_URL v1):** Self-Serve-Profile (`quelle='self-serve'`) bekommen eine saubere URL ohne Code-Anhang (`/kultur/galerie-reitz/`), sofern der Name in der Kategorie eindeutig ist. Alle anderen ~900 Lokale behalten `name-<8 Zeichen id>` (keine toten Google-Links).
- Live geprüft: `depuls.ch/kultur/galerie-reitz/` existiert, Canonical korrekt. Alte `?id=`-Adresse leitet per JS auf die saubere um (über `location-links.js`, die der Sync schreibt).
- Google: Sitemap wird nachts neu gebaut und enthält neue URLs automatisch. Nichts manuell melden (optional „Indexierung beantragen" in der Search Console).
- **Wichtig für Remo:** Neue Seiten entstehen nur durch den **Daten-Sync**, nicht durch den Deploy. Und alte Tabs am iPad neu laden (Zwischenspeicher).

### 3.8 Inbox: Anfrage Dr. Fabian Brändle (offen)
- Historiker/Buchautor, Buch über Zürcher Lithograph Hermann Guggenheim (Atelier Kreis 4, Postkartenverlag), erscheint Mai 2027. Fragt nach Vorstellung auf Stadtpuls. Nachricht war 23 Tage alt.
- Antwort-Entwurf geliefert: Gastbeitrag/Interview in News Kreis 4 jetzt + Buchpremiere als Event im Mai 2027; Bildrechte für historische Postkarten klären. **Prüfen, ob Remo geantwortet hat.** Bei Zusage: Beitrag als News-Story Kreis 4 einsetzen.

## 4. GESCHÄFTSMODELL — STATUS: IN PRÜFUNG, NICHT FINAL

- **Alt (noch live in Kommandozentrale):** Featured CHF 20 / Boost 50 / Premium 100 **pro Woche**.
- **Neu geplant (Businessplan 13.12.):** Abo „Stadtpuls Partner", monatlich oder jährlich:
  - Featured CHF 35/Mt · Jahres-Partner 29/Mt
  - Boost CHF 90/Mt · 75/Mt
  - Sponsor CHF 240/Mt · 199/Mt (Startseite, 1 pro Kreis exklusiv)
  - Gründerpreise, später erhöhen. Ziel ~CHF 3'000/Mt ≈ 40 zahlende Lokale, passiv aus Sardinien (Auswanderung Ende Feb 2027).
- **Gebaut, aber NICHT hochgeladen:** `platzierung.html` (Abo-Version mit Monat/Jahr-Schalter, Sponsor-Exklusivitäts-Check, Warteliste, PAYMODE='manual') + `abo_modell.sql` (Spalte `billing_cycle`). Interner Schlüssel bleibt `premium` (Anzeige „Sponsor"), weil 6 Listen-Seiten, GRAD ANGSAGT und Zentrale 'premium' lesen.
- **Remo will das Modell nochmals grundlegend prüfen („muss Hand und Fuss haben").** Erst danach hochladen.
- **Offener Widerspruch zu klären:** Rotation (unbegrenzt verkaufbar) vs. fixer Platz (1 pro Kreis). Claudes Empfehlung: **Boost = Rotation, Sponsor = fixer Platz.**
- Danach: Kommandozentrale auf neue Stufen + „+1 Mt / +1 Jahr", dann Stripe-Abos (mode subscription, 6 Price-IDs). Stripe-Konto macht Remo selbst.
- Wichtigster Geschäftspunkt überhaupt: Umsatz ist CHF 0 → erste zahlende Lokale aktiv holen.

## 5. OFFENE PUNKTE (Priorität, Stand 15.12. 23:25)

1. **Formular /mitmache/ umbauen (beschlossen, morgen):** Sparte als grosse Kacheln (Ässe & Trinke · Nachtlebe · Shopping · Kultur · ggf. Gwärb), danach feste Unterkategorie-Knöpfe je Sparte (max. 2, z. B. Kultur: Galerie/Museum/Theater/Kino/Atelier/Konzertlokal), Knopf „Andersch" statt Freitext. Grund: Freitext erzeugte „Galerie Kunst Kultur Gallerie" im Google-Titel. **Vor dem Bauen prüfen, welche Unterkategorie-Begriffe die Listen-Seiten (gastro/kultur/shopping/nachtleben.html, classifyKultur usw.) heute filtern — Knöpfe müssen genau diese Werte liefern.**
2. **Gwärb & Service (Coiffeur, Studio, Handwerk) entscheiden:** Kategorie `gewerbe` existiert in der DB, aber es gibt keine Liste und keine Profilseite (Generator kennt nur gastro/shopping/nachtleben/kultur). Optionen: eigene Gwärb-Seite + Template bauen ODER Option aus dem Formular nehmen.
3. **177 Zürich-Tourismus-Lokale ohne Profilseite:** Kategorien sightseeing (63), sport (57), recreation (30), wellness (27). Prüfen, ob/wo sie auf der Website erscheinen; ggf. zuordnen oder eigene Seiten.
4. **End-to-End-Test Self-Serve** mit „Test-Café Stadtpuls": einreichen (mit Öffnungszeiten) → freischalten → Sync → Profil unter sauberer URL mit Zeiten + richtiger Kategorie → Story-Entwurf → danach `update locations set aktiv=false where name='Test-Café Stadtpuls';`. Auch eine Änderung über /mein-lokal/ testen.
5. **`testgallerie` deaktivieren** (alter Test, öffentlich): `update locations set aktiv=false where name='testgallerie';`
6. Events live prüfen: Gratis-Zahl > 0, „De ganz Tag" statt 00:00, Wochenend-Zahl. Gratis-Regel bei Club-Nächten („free entry before 23:00": Thursday Crash/Flamingo, Friday Bash/Barizi) ggf. verschärfen.
7. Antwort an Dr. Fabian Brändle (siehe 3.8).
8. Story-Skript: `location_id` als uuid senden (nur relevant mit API-Key).
9. Geschäftsmodell final klären → platzierung.html + abo_modell.sql hochladen → Zentrale anpassen → Stripe.
10. Kleinkram: Footer „Blogger werde" entfernen; noindex für Platzhalter jobs/marktplatz/partners + Sitemap; Edit-Knopf für Story-Entwürfe in der Zentrale; `news_operator_read`-Policy + `users.geburtsjahr`.
11. Backlog: Event-Formular Datum/Zeit übersichtlicher; Adress-Autocomplete (gratis: Photon/OSM oder Swiss Post).

### Was ab jetzt für JEDES neue Profil automatisch funktioniert
- Kategorie klein geschrieben (Trigger) · Öffnungszeiten beim Freischalten übernommen (Trigger) · Öffnungszeiten-Änderung über „Mis Lokal" bricht nicht mehr ab · saubere URL nach dem Sync · story_status 'faellig' (Story-Text schreibt Claude im Chat).
- **Nur für die Galerie von Hand:** Story-Text, Premium-Platz, Benjamin Vogel im Text, Unterkategorie „Galerie".
- **Beim Freischalten weiterhin von Hand kontrollieren:** Unterkategorie (Freitext, bis Formular umgebaut ist), Sparte Gwärb.

## 6. WICHTIGE DATEN-REGELN (nicht vergessen)

- `locations.oeffnungszeiten` = `text[]`, Format `"We,Th,Fr 11:00-18:30"` (englische Tage).
- `self_serve_profile.oeffnungszeiten` / `self_serve_edit.oeffnungszeiten` = jsonb (werden jetzt automatisch zur Liste normalisiert).
- `news_stories.location_id` = **uuid**.
- `eventfrog_events.sp_kat` = Kategorie; ohne sp_kat wird ein Event nirgends gezeigt.
- `eventfrog_events.eintritt_typ` = 'kostenlos' / 'kostenpflichtig'.
- `locations.kategorie` = immer klein: gastro, nachtleben, shopping, kultur, gewerbe (+ ZT: sightseeing, sport, recreation, wellness). Nur die ersten 4 haben Listen + Profilseiten.
- Profil-URLs: `/<kategorie>/<name>-<8 Zeichen id>/`, Self-Serve mit eindeutigem Namen: `/<kategorie>/<name>/`. Nachtleben nutzt eigenen `slug`. Ersatz ohne Seite: `<kategorie>-profil.html?id=<uuid>` (leitet um, sobald Seite existiert).
- `locations.boost_tier` = 'premium' (= Sponsor) + `boost_until`.
- Supabase-Max-Rows ~1000 pro Abfrage → bei grossen Abfragen paginieren.
- Self-Serve-Fluss: Formular → `self_serve_profile` (status 'pruefig') → Zentrale „Freischalte" → RPC legt `locations`-Eintrag an (quelle 'self-serve') → Trigger setzt story_status 'faellig' + übernimmt Öffnungszeiten.
