#!/usr/bin/env python3
"""Story-Bild „New reel dropped“ zu einem Reel erzeugen (1080x1920 PNG).

  python3 _kit/story.py <slug>                    Titelbild = Frame bei 1 s aus output/<slug>-reel/reel.mp4
  python3 _kit/story.py <slug> --t 2.2            anderer Zeitpunkt (Hook muss vollständig stehen)
  python3 _kit/story.py <slug> --bild cover.png   fertiges Titelbild (1080x1920) statt Frame
  --y 200       Oberkante des Ausschnitts (1080x1480) im Titelbild
  --out datei   anderer Zielpfad (Standard: output/<slug>-story/story.png)
"""
import argparse, base64, pathlib, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright

KIT = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('slug')
ap.add_argument('--t', type=float, default=1.0)
ap.add_argument('--bild')
ap.add_argument('--y', type=int, default=200)
ap.add_argument('--out')
a = ap.parse_args()

if not 0 <= a.y <= 440:
    sys.exit('--y muss zwischen 0 und 440 liegen')
src = pathlib.Path(a.bild) if a.bild else KIT.parent / 'output' / f'{a.slug}-reel' / 'reel.mp4'
if not src.is_file():
    sys.exit(f'Nicht gefunden: {src}')
out = pathlib.Path(a.out) if a.out else KIT.parent / 'output' / f'{a.slug}-story' / 'story.png'
out.parent.mkdir(parents=True, exist_ok=True)

with tempfile.TemporaryDirectory() as tmp:
    crop = pathlib.Path(tmp) / 'cover.png'
    seek = [] if a.bild else ['-ss', str(a.t)]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *seek, '-i', str(src), '-frames:v', '1',
                    '-vf', f'scale=1080:1920,crop=1080:1480:0:{a.y}', str(crop)], check=True)
    if not crop.is_file():
        sys.exit(f'Kein Bild bei {a.t} s, Video zu kurz?')
    data = 'data:image/png;base64,' + base64.b64encode(crop.read_bytes()).decode()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    pg.goto((KIT / 'story.html').as_uri())
    pg.evaluate("async d => { const i = document.getElementById('cover'); i.src = d; await i.decode(); await document.fonts.ready }", data)
    pg.screenshot(path=str(out))
    b.close()
print(out)
