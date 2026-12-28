# Badminton ELO – Instagram-Karussells und Reels

Dieser Ordner ist die Werkzeugkiste für Instagram-Beiträge von badminton-elo.de. Jeder Beitrag besteht aus einem **Karussell** (4–7 Folien) und einem **Reel**.
Es gibt keine Prompt-Dateien mehr: Der Auftrag kommt **im Chat** (Skill `/elo-create-insta`). Du fragst alle nötigen Werte ab, erzeugst Karussell und Reel und schickst beides in den Chat.

## Ordnerstruktur

```
insta/
  output/<slug>-carousel/   ZUM POSTEN: 1.png … (1 = Deckfolie, 4:5, 2160×2700) + beschreibung.txt
  output/<slug>-reel/       ZUM POSTEN: reel.mp4 (9:16, 1080×1920, 30 fps, vertont) + beschreibung.txt
  output/<slug>-story/      ZUM POSTEN: story.png (9:16, „New reel dropped“), 1 h nach dem Reel
  _kit/arbeit/<slug>/       alles andere: reel_original.mp4 (stumm), sfx.wav, voice_elevenlabs.mp3, voice_aligned.wav …
                            Karussell und Reel werden immer beide erzeugt, liegen aber in zwei eigenen Ordnern,
                            damit Chris sie unverändert kopieren kann. In diese zwei Ordner kommt nichts anderes.
                            Alte Ordner umstellen: _kit/ordner_aufteilen.bat (Doppelklick auf Chris' Rechner).
  overview.md             Liste aller erzeugten Beiträge (Datum | Slug | Thema | Anmerkungen)
  CLAUDE.md               diese Anleitung
  _kit/                   Templates, Skripte, Fonts, Specs, Screenshots, Fixtures
  0.md … 10.md            alte Prompt-Dateien (nur noch Archiv, nicht mehr bearbeiten)
```

`<slug>` = Datum + Kurzname, z. B. `2026-10-30-paarungen`. Wird ein Beitrag überarbeitet, denselben Slug wiederverwenden und überschreiben – keine Versionen, keine Historie.

## Regeln

1. Immer die Vorlagen aus `_kit/` benutzen (Karussell: `carousel.html`, Reel: `hyperframes/_vorlage`) – gleicher Stil bei jedem Beitrag. **Neue Reels immer mit Hyperframes** (seit 28.12.2026, Anleitung: `_kit/hyperframes/LIESMICH.md`). `reel.html` rendert nur noch alte Reels, sie werden nicht umgebaut.
2. Geht es um ein Feature von badminton-elo.de, zeigst du **echte Grafiken aus dem Repo `chris2k2/elo-frontend`**: Screenshots des gebauten Frontends mit `_kit/shot.py`, nie nachgebaute Oberflächen. Keine PRO-Features bewerben, außer der Auftrag verlangt es ausdrücklich.
3. Immer im ELO-Design-System bleiben: Navy `#000037`, ein Rot `#BD2650` als Akzent, Barlow Semi Condensed 600/700 für Überschriften und Zahlen, Open Sans für Fließtext, Logo `_kit/assets/logo.png`. Keine weiteren Farben, Schriften, Emojis oder Verläufe.
4. Karussell-Stil „Panorama“: heller Hintergrund, rosa Kreise oben und unten über den Folien-Grenzen, rote Linie läuft durch. Keine dunklen Folien.
5. Jedes Reel wird **immer vertont** (Soundeffekte, keine Musik – Musik legt Chris in Instagram selbst drunter): `_kit/sfx/vertonen.py`, siehe „Ablauf im Chat“ Schritt 7. Ein Reel ohne Ton gilt als nicht fertig.
   Jedes Reel hat oben eine Fortschrittsanzeige. Länge 15–35 s, ein Gedanke pro Szene. Die Abschluss-Szene endet **immer** mit dem Button „Findet es heraus – Link in Bio →“ (Standard in `outro`, auch in Sonder-Animationen).
6. Kennzahlen nur, wenn sie geprüft sind: Zahl + Einheit + ein Satz, was sie bedeutet. Gibt es keine klare Zahl, keine Kennzahl-Folie.
7. Keine Eyebrows (Chris, 26.12.2026): nie eine kleine Zeile über der Überschrift. `kicker` in der Spec immer weglassen, auch wenn die Tabellen unten das Feld nennen. Wichtige Infos in die Überschrift oder an die Zahl.

## Social-Media-Strategie: Deck- und Endfolie

Deck- und Endfolie sehen **immer gleich aus** und bestehen nur aus festen Feldern. Du bist dafür verantwortlich, dass sie der Strategie entsprechen:

- **Deckfolie** = sofort erkennbar, worum es geht, plus Hook: Thema-Label (rote Pill), Schlagzeile als Frage, Zitat oder überraschende Aussage, ein Satz Teaser. „Wischen →“ ist fest.
- **Endfolie** = Frage an die Zielgruppe + Aufruf zum Weiterschicken („Schick das deinem Doppelpartner.“) – Weiterleitungen sind laut Instagram das stärkste Signal für neue Reichweite. Button „Link in Bio“ ist fest.

| Feld | Pflicht | Grenze | Wohin |
| --- | --- | --- | --- |
| Thema | ja | max. 30 Zeichen | rote Pill auf der Deckfolie. Empfohlen: Neu auf der Vereinsseite!, Neues Feature, Kurz erklärt, Neu berechnet, Die Rangliste, Release |
| Schlagzeile | ja | max. 7 Wörter | Hook auf der Deckfolie |
| Rot (Deckfolie) | nein | Wort aus der Schlagzeile | wird rot, Satzzeichen direkt dahinter mit |
| Teaser | ja | max. 90 Zeichen | ein Satz unter der Schlagzeile |
| Folien | ja | 2–5 Folien | frei |
| Frage | ja | max. 6 Wörter | Schlagzeile der Endfolie |
| Rot (Endfolie) | nein | Wort aus der Frage | wird rot |
| Schick das | ja | max. 30 Zeichen | „Schick das <Feld>.“, letztes Wort fett |

Fest und nie abgefragt: Logo, Seitenzahl, „Wischen →“, Button „Link in Bio“, **Datenstand** (setzt du als `source`: Datum der verwendeten Daten, sonst Tag des Renderns; bei anonymisierten Namen „· Namen anonymisiert“).
In der Spec stehen die Felder unter `carousel.deck` / `carousel.end`; `render.py` baut daraus Deck- und Endfolie und bricht ab, wenn ein Pflichtfeld fehlt oder etwas zu lang ist. Prüfen: `python3 _kit/felder.py _kit/specs/<slug>.json`.
Will der Nutzer ausdrücklich über eine Grenze hinaus („trotzdem!“), das Feld in `carousel.ausnahmen` eintragen (z. B. `["frage"]`) – dann wird nur ein Hinweis ausgegeben. Nie ohne ausdrückliche Freigabe.

## Ablauf im Chat

1. **Kit holen.** Im Chat (Standard): `add_repo` chris2k2/elo-socials (access `push`), `git clone --depth 1 https://github.com/chris2k2/elo-socials /home/claude/elo-socials`, dann in `/home/claude/elo-socials/kit/` arbeiten (dieses Verzeichnis = Kit-Wurzel mit `CLAUDE.md`, `overview.md`, `_kit/`). Alternativ, wenn Chris' Rechner verbunden ist: Ordner `C:\Users\xbox\Desktop\ELO\insta` per `device_stage_files` holen.
2. **Auftrag verstehen.** Was soll beworben/erklärt werden, für wen? Bei Features im Repo `elo-frontend` nachsehen, was es wirklich kann (und ob es PRO ist).
3. **Alle Werte abfragen.** Einen vollständigen Vorschlag machen und bestätigen lassen – nichts davon still selbst festlegen:
   - die festen Felder (Thema, Schlagzeile, Rot, Teaser, Frage, Rot, Schick das) – mit Vorschlägen, die die Grenzen einhalten;
   - die 2–5 Folien dazwischen (Typ und Inhalt je Folie);
   - die Reel-Szenen (Hook, Ablauf, Schluss);
   - Daten: welcher Verein/welche Person als Beispiel, Zahlen und Quelle (live von der Website oder vom Nutzer), Einwilligung bei echten Spielernamen, sonst anonymisieren.
   Fragen gesammelt stellen (AskUserQuestion, max. 4 auf einmal, sonst als Liste im Chat). Erst weiter, wenn alle Pflichtfelder feststehen.
4. **Daten und Grafiken.** Live-Daten über den eingebauten Browser holen (Abschnitt „Live-Daten“), Fixtures anlegen, Screenshots mit `_kit/shot.py`.
5. **Spec schreiben** nach `_kit/specs/<slug>.json` (Format unten), `python3 _kit/felder.py` muss ohne Fehler laufen.
6. **Vorschau prüfen.** `python3 _kit/render.py _kit/specs/<slug>.json /tmp/<slug>/x --preview` (Reel-Kontaktbogen) und `--only post` (Folien). Alles ansehen: abgeschnittener Text, Überlappungen, Lesbarkeit, Rechtschreibung. Korrigieren und neu prüfen.
7. **Final rendern** mit `python3 _kit/render.py _kit/specs/<slug>.json /tmp/<slug>/x`, dann ablegen mit `python3 _kit/ablegen.py <slug> /tmp/<slug>/x` → `output/<slug>-carousel/1.png …` und `output/<slug>-reel/reel.mp4` (stumm). Das Skript meldet überzählige alte Folien.
   **Vertonen (Pflicht):** `python3 -I _kit/sfx/vertonen.py <slug> _kit/specs/<slug>.json` → `_kit/arbeit/<slug>/reel_original.mp4` (stumm), `_kit/arbeit/<slug>/sfx.wav` (nur Effekte) + `output/<slug>-reel/reel.mp4` (mit Effekten). Alle Ton-Skripte nehmen den `<slug>` und finden die Ordner selbst. Klangsprache: Hook = Riser + Hit, Folienwechsel = Whoosh, Einblendung = weicher Tap, Zähler = Ticks + Ding, Tippen = Tastenklicks, Endkarte = leichte Taps + Zwei-Ton-Chime auf dem Button. Ohne `reel.sfx` in der Spec werden die Effekte automatisch aus den Bewegungen gesetzt; das Skript gibt die Segmente aus. **Effekte immer von Hand glattziehen, spätestens bevor die ElevenLabs-Stimme erzeugt wird** (die Automatik setzt zu viel und an falschen Stellen): Kontaktbogen mit Zeitstempeln (`ffmpeg -ss <t> … drawtext`) und die Segmente aus `vertonen.py` ansehen, Szenenstarts aus den `dur`-Werten und die Einblendezeiten (`data-at`, `at`, `steps`) aus Spec/Template ablesen, dann `reel.sfx` als Event-Liste in die Spec schreiben (Format in `_kit/sfx/fxevents.py`) und neu vertonen. Sparsam: ein Whoosh pro Szenenwechsel, und zwar dezent (`WHOOSH_GAIN` in `fxevents.py` = 0,22; nicht lauter stellen, Chris fand ihn am 05.12.2026 zu laut) (nicht für Scrollen oder Bildwechsel innerhalb einer Szene), keine Swells unter Screenshots, Ticks nur, wenn wirklich eine Zahl hochzählt, `tap_soft` für Nebensachen, `click` für echte Klicks, `typing` je Buchstabe. Ein fertiges Reel hat nie automatische Effekte. Wird ein Reel neu gerendert, legt `ablegen.py` das neue stumme Video nach `output/<slug>-reel/reel.mp4`; `vertonen.py` erkennt es und überschreibt `_kit/arbeit/<slug>/reel_original.mp4`.
   **Musik und Stimme (Standard seit 27.11.2026, Chris postet vom PC und hat dort keine Instagram-Musik):**
   - Sprechtext schreiben: ein Satz pro Szene, ca. 2,5 Wörter pro Sekunde Szenenlänge, letzter Satz endet mit „Link in Bio“. „ELO“ als „Elo“ schreiben, Zahlen ausschreiben.
   - **Entwurf immer mit Computerstimme (kostenlos):** Sprechtext als `reel.sprechtext = [[start, "Satz"], …]` in die Spec, dann `python3 -I _kit/sfx/stimme_entwurf.py <slug> _kit/specs/<slug>.json` und `mischen.py`. Das Skript meldet Sätze, die in die nächste Szene laufen. Diese Fassung schicken, Änderungen am Text so lange einarbeiten, bis Chris sie **ausdrücklich als final** freigibt.
   - **Erst nach der Freigabe: ElevenLabs-Stimme mit dem Connector:** `creative_generate_speech` mit `voice_id` `XJeDCVLci9KGsGtVpFLM` („Germain Deutsch – Direct & Articulate“, von Chris gewählt), `model_id` `eleven_v4`, `generations_count` 1, ein Reel pro Aufruf, Sätze durch Leerzeilen getrennt. Nie zum Wiederholen erneut aufrufen (kostet Credits); meldet ElevenLabs „busy“, im nächsten Zug noch einmal. Audio über `creative_get_generations` (full_res_url) holen und als `_kit/arbeit/<slug>/voice_elevenlabs.mp3` ablegen. Eigene Aufnahme von Chris (`_kit/arbeit/<slug>/voice.m4a`) nur, wenn er das ausdrücklich will.
   - Pausen finden (`ffmpeg -i <stimme> -af silencedetect=noise=-30dB:d=0.18 -f null -`; ElevenLabs macht zwischen Sätzen nur 0,3–0,6 s Pause, Grenzen mit den erwarteten Satzlängen abgleichen), Sätze in der Spec als `reel.stimme = [[von, bis, start_im_reel, tempo?], …]` eintragen, dann `python3 -I _kit/sfx/stimme.py _kit/arbeit/<slug>/voice_elevenlabs.mp3 <slug> _kit/specs/<slug>.json`. Spracherkennung gibt es in der Cloud nicht: unsichere Satzgrenzen im Chat nennen.
   - Mischen: `python3 -I _kit/sfx/mischen.py <slug> _kit/specs/<slug>.json` → `output/<slug>-reel/reel.mp4` mit Effekten + selbst erzeugter Musik (lizenzfrei, `_kit/sfx/musik.py`, 120 BPM) + Stimme; Musik duckt unter der Stimme. Musik-Abschnitte optional in `reel.musik = {"grid": t, "abschnitte": [[t, "intro|groove|lift|break|outro"], …], "pegel": 0.35}`.
   - Ohne Aufnahme: trotzdem Musik drunter mischen; Sprechtext im Chat mitliefern.
7b. **Beschreibung (Pflicht):** `output/<slug>-carousel/beschreibung.txt` schreiben – ein Text, der für Karussell und Reel passt – und mit `python3 _kit/ablegen.py <slug>` nach `output/<slug>-reel/` spiegeln (die neuere Fassung gewinnt). Aufbau: Hook-Zeile (Schlagzeile oder Reel-Hook), 2–4 kurze Sätze mit den geprüften Zahlen aus dem Beitrag (nichts Neues erfinden), dann die Frage der Endfolie + „Schick das <Feld>.“, dann „👉 Link in Bio“, zum Schluss 5–6 Hashtags (`#badminton #badmintondeutschland #badmintonliga #elo #badmintonelo` + eins zum Thema). Höchstens ein, zwei Emojis, keine Gedankenstriche (–/—), du-Form. Datei als UTF-8 mit BOM und Windows-Zeilenenden speichern, damit sie im Editor sauber aufgeht.
7c. **Story-Bild (Pflicht für jedes Reel, auch jede Trial-Variante):** `python3 _kit/story.py <slug>` → `output/<slug>-story/story.png` (1080×1920). Feste Vorlage `_kit/story.html` („New reel dropped“, Entwurf A „Dropshot“, Chris 25.12.2026), nur das Titelbild wechselt: Frame bei 1 s, mit `--t` ein anderer Zeitpunkt, mit `--bild` ein fertiges Titelbild. Bild ansehen: Hook vollständig lesbar, nichts Wichtiges abgeschnitten (sonst `--y`). Gepostet wird sie 1 Stunde nach dem normalen Reel (Skill `elo-schedule-insta`).
7d. **Bugfix-Story (nur auf Wunsch, ohne Reel):** `python3 _kit/story_bugfix.py <slug> "Was war falsch." "Was ist jetzt."` → `output/<slug>-story/story.png` und `story.jpg` (1080×1920). Feste Vorlage `_kit/story_bugfix.html` („Bug gefixt.“, Entwurf A, Chris 29.12.2026), nur die zwei Sätze wechseln, der Knopf „Danke fürs Melden!“ optional mit `--schluss`. Meldet das Skript „ZU LANG“, kürzere Sätze vorschlagen. Vorher prüfen, dass der Fix wirklich live ist und die Daten stimmen. Keine Namen von Meldern ohne Einwilligung.
8. **Zurückschreiben.** Kit-Änderungen (Specs, `custom/`, neue Fixtures und Screens, Skripte, `overview.md`) in elo-socials committen und pushen (`git -c push.negotiate=true push`, Commit `<slug>: Kit`). Das Repo ist öffentlich: echte Spieler-IDs in Fixtures vorher durch Platzhalter ersetzen (`id-0001` …), keine Namen ohne Einwilligung, nichts aus `_kit/arbeit/` und `output/` committen (stehen in `.gitignore`). Ist Chris' Rechner verbunden, zusätzlich mit `device_commit_files` dorthin schreiben.
9. **Abliefern.** Folien und Reel mit `SendUserFile` in den Chat schicken, die Beschreibung als Text im Chat mitliefern, kurz sagen, was zu sehen ist und was offen ist. Änderungswünsche im Chat einarbeiten und unter demselben Slug neu erzeugen.

## Live-Daten

Die Backend-APIs sind aus der Cloud nicht direkt erreichbar. Über den eingebauten Browser (Seite `https://www.badminton-elo.de` öffnen, dann `javascript_tool` mit `fetch`) gehen sie: `https://6f6z9km1fb.execute-api.eu-central-1.amazonaws.com/prod/v3/` (player, ranking, compare, clubs, clubs/ranking, clubs/pairs, clubs/opponents, rankingboundaries, search, meta). Daten im Browser kompakt zusammenfassen, transkribieren, per Prüfsumme gegen den Browser verifizieren und als Fixture ablegen. Spielernamen außer öffentlichen Personen und Chris anonymisieren.

## Spec-Format (`_kit/specs/<slug>.json`)

Textfelder: `*Wort*` = Akzentfarbe, `**Wort**` = fett, `\n` = Zeilenumbruch.

```json
{
  "carousel": {
    "deck": {"thema": "Neu auf der Vereinsseite!", "schlagzeile": "„Mit Klaus kann ich nicht.“", "rot": "nicht",
             "teaser": "Wer kann bei euch mit wem – und mit wem nicht?"},
    "end": {"frage": "Welche Paarungen laufen bei euch?", "rot": "euch", "schick das": "deinem Doppelpartner"},
    "style": "panorama",                    // Standard, nicht ändern
    "source": "Stand 29.10.2026",           // klein unten rechts auf jeder Folie außer der Deckfolie
    "slides": [                             // nur die Folien dazwischen
      {"type": "stat", "kicker": "…", "value": "23-0", "unit": "Siege – *keine Niederlage*", "label": "Ein Satz, was die Zahl bedeutet."}
    ]
  },
  "reel": {
    "theme": "hell",
    "progress": true,                       // Fortschrittsbalken, automatisch ab 12 s
    "scenes": [ { "type": "...", ... } ]
  }
}
```

Folientypen im Karussell (4–7 Folien, eine Aussage pro Folie):

| type | Felder | Wofür |
| --- | --- | --- |
| `cover` | – | Deckfolie, wird aus den Feldern gebaut (nicht in die Spec schreiben) |
| `stat` | `kicker`, `value`, `unit`, `label` | Eine große geprüfte Kennzahl |
| `versus` | `kicker`, `a`, `b`, `va`, `vb`, `line`, `label` | „A vs. B“ mit zwei großen Zahlen (z. B. Derby-Bilanz 866 : 799) |
| `duel` | `kicker`, `title`, `values:[{value,label},{value,label}]`, `note` | Zwei Zahlen im Vergleich (+84 gegen +28) |
| `shot` | `kicker`, `title`, `src`, `maxH` (≤ 660), `cap` | Echte Feature-Grafik aus `_kit/screens/` oder Bild aus einem Reel |
| `points` | `kicker`, `title`, `points:[…]` (max. 3) | Nummerierte Kurz-Erklärung |
| `list` | `kicker`, `title`, `boards:[{label, rows:[[Name, Wert]]}]` (max. 2 Boards à 5) | Ranglisten im ELO-Stil |
| `clubcard` | `kicker`, `title`, `rows:[{label,value,rank,note}]`, `big` | Vereins-ELO-Kasten wie auf der Website, Anmerkungen daneben |
| `ladder` | `kicker`, `title`, `rows:[["10 %", "2030", hervorheben]]`, `cap` | Leiter „Ab dieser ELO gehörst du zu den Top x %“ (Balken proportional zum Wert) |
| `balken` | `kicker`, `title`, `e`, `r` (Prozent), `d` (Elo ±), `erg`, `call`, `next` | Erwartung, Ergebnis und Elo als Balken wie im Reel 2026-12-19-dreisatz |
| `spielkarte` | `kicker`, `title`, `meta`, `delta`, `a`, `ra`, `sa`, `b`, `rb`, `sb`, `text`, `next` | Echtes Spielergebnis wie auf der Website |
| `cta` | – | Endfolie, wird aus den Feldern gebaut (nicht in die Spec schreiben) |

**Nur für alte Reels ohne `"hyperframes": true`** (bei neuen Reels Ideenvorrat, Szenen aus `custom/` laufen dort über `EHF.altszene`): Reel-Szenentypen (Dauer `dur` in Sekunden ist optional, sonst automatisch):

| type | Felder | Wofür |
| --- | --- | --- |
| `hook` | `kicker`, `headline`, `sub` | Einstieg, Wörter erscheinen nacheinander |
| `lines` | `lines: ["…", {"text":"…","gap":2.0,"small":true}]`, `kicker`, `cap`, `size` | Zeilen mit Pausen, z. B. Pointen „Vielleicht …“ |
| `swap` | `pre`, `old`, `new` (Teile mit `|` erscheinen nacheinander), `strikeAt`, `gap` | Text, dessen Ende durchgestrichen und ersetzt wird („bist DU?“ → „seid … IHR?“) |
| `ranking` | `kicker`, `title`, `boards:[{label, rows:[[Name, ELO], …]}]`, `per` | Ranglisten im ELO-Stil nachgebaut, Disziplinen nacheinander (wenn keine Screenshots gewünscht) |
| `club` | `kicker`, `title`, `rows:[{label,value,rank,explain}]`, `total:{…, big}`, `congrats`, `per` | Vereins-ELO im Stil der Vereinsseite: Werte erscheinen, werden nacheinander erklärt, Gesamt + Rang, optional Glückwunsch mit Konfetti |
| `clubside` | wie `club`, aber `note` statt `explain` | Vereins-ELO-Kasten genau wie auf der Website (Gesamt oben, Wert mit Info-Symbol, Rangzeile); Erklärungen als Anmerkungen rechts daneben, nicht im Kasten. Bevorzugt vor `club`. |
| `stat` | `kicker`, `value`, `label`, `cap` | Große Zahl, zählt hoch |
| `versus` | `kicker`, `a`, `b`, `va`, `vb`, `line`, `cap`, `lineAt` | „A vs. B“, beide Zahlen zählen hoch, darunter Zeile + Kleingedrucktes |
| `image` | `kicker`, `title`, `src`, `cap`, `then:{src,at}` | Echte Feature-Grafik aus `_kit/screens/`; `then` blendet nach `at` s ein gleich großes zweites Bild über (z. B. Daten erscheinen) |
| `search` | `headline`, `name` | Suchfeld, Name wird eingetippt |
| `compare` | `a:{name,club}`, `b:{name,club}`, `metrics:[{label,a,b,diff}]` | Direktvergleich (wenn kein echter Screenshot nötig) |
| `profile` | `first`, `last`, `club`, `league`, `rows:[{k,elo,rd,rank}]` | Nur als Notlösung – für Features `image` nehmen |
| `steps` | `kicker`, `title`, `items:[{t,d}]` | Nummerierte Schritte |
| `ladder` | `kicker`, `title`, `rows`, `cap`, `start`, `step` | Leiter: Achse wächst, Balken nacheinander, Zahlen zählen hoch, hervorgehobene Zeilen pulsieren |
| `outro` | `headline`, `tail`, `tailAt`, `url`, `cta` | Abschluss, Standard „Was ist *dein* ELO?“; `tail` erscheint verzögert in Akzentfarbe |

Länge: 15–30 s. Ein Gedanke pro Szene.

## Echte Feature-Grafiken aus elo-frontend

Die Backend-APIs sind aus der Cloud nicht erreichbar. Deshalb wird das echte Frontend gebaut und mit Fixture-Daten gefüttert:

1. Repo holen (`add_repo` chris2k2/elo-frontend, dann `git clone --depth 1` nach `/home/claude/elo-frontend`).
2. `npm install --no-audit --no-fund --ignore-scripts --no-save` (`npm ci` scheitert am Lockfile), danach `git checkout -- package-lock.json`.
3. `npx ng build` (Standardkonfiguration, ca. 2–4 Min.) → `dist/webapp/browser`.
4. Fixtures: pro Thema ein Ordner `_kit/fixtures/<thema>/`. Dateiname = letztes Pfadsegment der API-URL: `player.json` (`v3/player?id=…`), `ranking.json`, `compare.json`, `personalbests.json` usw. Die Form steht in den Interfaces in `src/app/backend.service.ts` (`Player`, `Ranking`, `Comparison`, …). Echte Zahlen nur aus Live-Daten oder vom Nutzer.
5. Screenshot, Handy-Breite für Reels:
   ```
   python3 _kit/shot.py --dist /home/claude/elo-frontend/dist/webapp/browser \
     --route /playerdetails/demo-cw --fixtures _kit/fixtures/profil-weyermann \
     --selector ".page-head|.card.strength" --width 430 --scale 3 --pad 16 \
     --out _kit/screens/profil-weyermann.png --wait 2500
   ```
   `--selector` mit `|` = gemeinsamer Ausschnitt mehrerer Elemente. `--show-feedback` lässt den Feedback-Button sichtbar (Standard: ausgeblendet), z. B. mit `--click "#feedback-btn"` für den Feedback-Dialog. `--invisible ".strength__rank"` blendet Elemente aus, ohne das Layout zu verschieben – so entstehen Vorher/Nachher-Paare für `then`. Die Ausgabe listet API-Aufrufe ohne Fixture – dort fehlen Daten. Routen stehen in `src/app/app-routing.module.ts`. Seiten ohne API-Daten (z. B. `/elo`) brauchen keine Fixtures.
6. Screenshot ansehen, bevor er in die Spec kommt.

## Umgebung

Playwright mit Chromium und ffmpeg sind in der Cloud-Umgebung vorinstalliert (`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`, kein `playwright install`). Fonts und Logo liegen in `_kit/assets/`, nichts wird aus dem Netz geladen.
Auf Chris' Rechner können Dateien nur geschrieben, nicht gelöscht oder verschoben werden. „Verschieben“ heißt daher: an neuer Stelle schreiben und Chris bitten, das Original zu löschen.
Sonder-Szenen (`custom`): `custom/heimvorteil-comic.js` (Strichmännchen Auswärtsspiel), `custom/duplikat.js` (`duplikat-tippen`, `duplikat-transfer`, `duplikat-suche`, `duplikat-merge` – Turnierveranstalter tippt mit Zahlendreher ab), `custom/was-ist-elo.html` (ganzes Erklär-Reel), `custom/klick-tiers.js` (`klick-tiers` – Mauszeiger klickt im Profil auf „TOP x %“, Dialog Ranking Tiers öffnet sich).
`_kit/vorlagen/` enthält die ursprünglichen Stilvorlagen (`feed.png`, `reel.mp4`).

## Nicht tun

- Keine Zahlen, Rangplätze oder Zitate erfinden.
- Echte Namen anderer Spieler:innen nur, wenn der Auftrag sie nennt; an die Einwilligung erinnern.
- Keine Musik, keine fremden Logos oder Marken im Bild.
- Feste Felder nie ohne Rückfrage festlegen oder kürzen.
