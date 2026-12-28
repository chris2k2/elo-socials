# Reels mit Hyperframes (Standard seit 28.12.2026)

Jedes **neue** Reel wird mit Hyperframes gerendert (HTML + GSAP-Zeitleiste → MP4). Alte Reels bleiben, wie sie sind, und werden nicht neu gerendert. Karussell und Story-Bild laufen weiter über `carousel.html` und `story.html`.

## So entsteht ein Reel

1. `cp -r _kit/hyperframes/_vorlage _kit/hyperframes/<slug>`, dann `index.html` anpassen. Große Datenlisten: zusätzlich `bauen.py` (bekommt den Zielpfad von `index.html` als Argument). Beispiel: `2026-12-28-vereinsranking-d`.
2. Spec `_kit/specs/<slug>.json`: `"reel": {"hyperframes": true, "scenes": [{"name": "hook", "dur": 4}, …], "sprechtext": …, "sfx": …}`. Projektordner und Spec heißen gleich. `render.py` bricht ab, wenn Szenen oder Zeiten nicht zu `index.html` passen.
3. Befehle (alle Ton-Skripte danach wie gewohnt):
   - Kontaktbogen: `python3 _kit/render.py _kit/specs/<slug>.json /tmp/<slug>/x --only reel --preview`
   - einzelne Standbilder: dasselbe mit `--at 0,3.2,5` statt `--preview` (Sekunden, schnellster Weg im Draft)
   - Entwurf: `--entwurf`, fertig: ohne Zusatz
   - Prüfung von Hyperframes: `python3 _kit/hyperframes/hf.py <slug> --check` (Pflicht im RC)

`hf.py` installiert Hyperframes und GSAP in festen Versionen selbst und legt Schriften, Logo, `elo.css`, `elo-hf.css/js` sowie alle in `index.html` genannten Dateien aus `screens/` und `custom/` dazu. Pfade dort immer als `screens/…`, `custom/…`, `assets/…` schreiben.

## Helfer in `elo-hf.js`

`EHF.rahmen` (Fortschritt, Kreis, Szenenwechsel) · `EHF.zeilen` (Überschrift fährt hoch) · `EHF.rein` (erscheint) · `EHF.zaehlen` (Zahl zählt hoch) · `EHF.seiten` (harte Seitenwechsel) · `EHF.knopf` (Link in Bio) · `EHF.altszene` (Sonder-Szene aus `custom/*.js` weiterverwenden, nichts neu bauen)

## Bewegungsregeln

- Frame 0 zeigt den ganzen Hook, Bewegung erst danach.
- **Was man anhalten und lesen soll (Listen, Tabellen), wechselt hart, ohne Animation.** Jedes Standbild muss lesbar sein (Chris, 28.12.2026).
- Ruhig statt gehetzt: Wechsel mindestens 0,24 s, Einblendungen 0,35 bis 0,5 s, höchstens eine große Bewegung gleichzeitig. Listenseiten mindestens 0,88 s.
- Alles hängt nur an der Zeitleiste: kein `Math.random()`, kein `Date`, keine Timer, kein `repeat: -1`. Nie `display`, `visibility` oder `opacity` an der `.scene.clip` selbst animieren, nur an Kindern.
- Elemente, die GSAP bewegt, bekommen kein CSS-`transform`.
- Nur ELO-Farben und -Schriften, Inhalt zwischen y 440 und 1640. Fertige Bausteine aus dem Hyperframes-Katalog nur, wenn sie sich ganz auf diesen Stil umfärben lassen.
- Kein Ton in `index.html`: Effekte, Musik und Stimme mischt weiter `_kit/sfx/`.
