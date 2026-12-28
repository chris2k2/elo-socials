#!/usr/bin/env python3
"""Story-Bild „Bug gefixt.“ erzeugen (1080x1920, PNG und JPEG).

  python3 _kit/story_bugfix.py <slug> "Was war falsch." "Was ist jetzt."
  --schluss "Danke fürs Melden!"   Text im Knopf unten (Standard)
  --out ordner                     Zielordner (Standard: output/<slug>-story/)

Ergebnis: story.png (Vorschau) und story.jpg (für AWS). Zu lange Texte brechen mit einer Meldung ab.
"""
import argparse, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright

KIT = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('slug')
ap.add_argument('problem')
ap.add_argument('loesung')
ap.add_argument('--schluss', default='Danke fürs Melden!')
ap.add_argument('--out')
a = ap.parse_args()

out = pathlib.Path(a.out) if a.out else KIT.parent / 'output' / f'{a.slug}-story'

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    pg.goto((KIT / 'story_bugfix.html').as_uri())
    fehler = pg.evaluate("""async t => {
      for (const [id, text] of Object.entries(t)) document.getElementById(id).textContent = text;
      await document.fonts.ready;
      const f = [], r = id => document.getElementById(id).getBoundingClientRect();
      if (r('texte').bottom > 1452) f.push(`Problem und Lösung zusammen ${Math.ceil(r('texte').bottom - 1452)} px zu hoch, bitte kürzen`);
      for (const id of ['problem', 'loesung']) {
        const e = document.getElementById(id);
        if (e.scrollWidth > e.clientWidth || r(id).right > 1001) f.push(`${id}: ein Wort ist zu lang für die Zeile`);
      }
      if (r('schluss').right > 1000) f.push('Schluss ist zu lang');
      return f;
    }""", {'problem': a.problem, 'loesung': a.loesung, 'schluss': a.schluss})
    if fehler:
        b.close()
        sys.exit('ZU LANG: ' + '; '.join(fehler))
    out.mkdir(parents=True, exist_ok=True)
    pg.screenshot(path=str(out / 'story.png'))
    b.close()
subprocess.run(['convert', str(out / 'story.png'), '-background', 'white', '-flatten', '-colorspace', 'sRGB',
                '-quality', '92', str(out / 'story.jpg')], check=True)
print(out / 'story.png')
print(out / 'story.jpg')
