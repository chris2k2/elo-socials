"""Fertig aufgebaute Szenenbilder eines Reels als PNG (für Änderungswünsche).
Aufruf: python3 _kit/szenenbilder.py <slug> [spec]
Nimmt _kit/arbeit/<slug>/reel_original.mp4 (sonst output/<slug>-reel/reel.mp4) und schreibt je Szene das Bild
kurz vor dem Ausblenden nach _kit/arbeit/<slug>/szenen/01.png … (1080x1920)."""
import json, os, subprocess, sys
KIT = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(KIT)
slug = sys.argv[1]; spec = sys.argv[2] if len(sys.argv) > 2 else os.path.join(KIT, 'specs', slug + '.json')
vid = os.path.join(KIT, 'arbeit', slug, 'reel_original.mp4')
if not os.path.exists(vid): vid = os.path.join(ROOT, 'output', slug + '-reel', 'reel.mp4')
scenes = json.load(open(spec, encoding='utf-8'))['reel']['scenes']
total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid], capture_output=True, text=True).stdout)
durs = [s.get('dur') for s in scenes]
if None in durs:   # fehlende Dauer: Rest gleichmäßig auf die Szenen ohne Angabe verteilen
    rest = total - sum(d for d in durs if d); k = durs.count(None); durs = [d if d else rest / k for d in durs]
out = os.path.join(KIT, 'arbeit', slug, 'szenen'); os.makedirs(out, exist_ok=True)
t = 0.0
for i, d in enumerate(durs, 1):
    at = max(t + 0.1, t + d - 0.5)   # vor dem Ausblenden des Szenenwechsels
    p = os.path.join(out, f'{i:02d}.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{at:.2f}', '-i', vid, '-frames:v', '1', p], check=True)
    print(f'Szene {i:2d}: {t:5.1f}–{t + d:5.1f} s  Bild bei {at:5.2f} s  {p}')
    t += d
