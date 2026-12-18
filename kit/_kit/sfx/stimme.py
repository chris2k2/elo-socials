"""Legt eine Sprachaufnahme satzweise auf die Szenen.
Aufruf: python3 stimme.py _kit/arbeit/<slug>/voice_elevenlabs.mp3 <slug> _kit/specs/<slug>.json
In der Spec: reel.stimme = [[von, bis, startzeit_im_reel, tempo(optional)], ...] (Sekunden in der Aufnahme).
Pausen in der Aufnahme finden: ffmpeg -i aufnahme.m4a -af silencedetect=noise=-38dB:d=0.25 -f null -
Ergebnis: _kit/arbeit/<slug>/voice_aligned.wav (Laenge = Reel), gereinigt (Hochpass, Entrauschen, Kompressor, Pegel)."""
import json, os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fxauto, ordner

src, folder, specp = sys.argv[1:4]
folder = ordner.beitrag(folder)["arbeit"]
spec = json.load(open(specp, encoding="utf-8"))
parts = spec["reel"]["stimme"]
# Laenge direkt aus dem Video (fxauto.segments lieferte hier zu kurze Werte -> Schluss abgeschnitten)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                            os.path.join(folder, "reel_original.mp4")], capture_output=True, text=True).stdout.strip())
tmp = tempfile.mkdtemp()
clean = os.path.join(tmp, "clean.wav")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "48000", "-af",
                "highpass=f=85,afftdn=nf=-30,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-16:TP=-2:LRA=7",
                clean], check=True)
inputs, chains, labels = [], [], []
for i, p in enumerate(parts):
    a, b, at = p[0] - 0.06, p[1] + 0.12, p[2]; tempo = p[3] if len(p) > 3 else 1.0
    f = f"[i{i}]atrim={max(a,0):.3f}:{b:.3f},asetpts=PTS-STARTPTS," + (f"atempo={tempo}," if tempo != 1.0 else "") + \
        f"afade=t=in:d=0.04,afade=t=out:st={max((b-a)/tempo-0.08,0):.3f}:d=0.08,adelay={int(at*1000)}:all=1[s{i}]"
    chains.append(f); labels.append(f"[s{i}]")
fc = f"[0:a]asplit={len(parts)}" + "".join(f"[i{i}]" for i in range(len(parts))) + ";" + ";".join(chains) + ";" + f"anullsrc=r=48000:cl=mono,atrim=0:{dur:.3f}[z];" + "".join(labels) + f"[z]amix=inputs={len(parts) + 1}:normalize=0,aformat=channel_layouts=stereo[v]"  # apad/atrim nach amix verschob alles um die Anfangsstille nach vorn
out = os.path.join(folder, "voice_aligned.wav")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", clean, "-filter_complex", fc, "-map", "[v]", "-ar", "48000", "-t", f"{dur:.3f}", out], check=True)
for i, p in enumerate(parts):
    L = (p[1] - p[0]) / (p[3] if len(p) > 3 else 1.0)
    print(f"Satz {i+1}: {p[2]:5.2f}–{p[2]+L:5.2f} s")
