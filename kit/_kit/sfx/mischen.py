"""Mischt Effekte, Musik und (optional) Sprache und legt das Ergebnis unter das Reel.
Aufruf: python3 mischen.py <slug> [_kit/specs/<slug>.json]
Erwartet in _kit/arbeit/<slug>: reel_original.mp4 (stumm), sfx.wav (Effekte, von vertonen.py),
optional voice_aligned.wav (von stimme.py / stimme_entwurf.py). Ergebnis: output/<slug>-reel/reel.mp4.
Musik-Abschnitte stehen in der Spec unter reel.musik = {"grid": t, "abschnitte": [[t, modus], ...]},
sonst: intro bis zum ersten Folienwechsel, dann groove, outro ab dem letzten Folienwechsel.
Musik wird automatisch leiser, wenn gesprochen wird (Sidechain)."""
import json, os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fxauto, musik, ordner

B = ordner.beitrag(sys.argv[1]); folder = B["arbeit"]
spec = json.load(open(sys.argv[2], encoding="utf-8")) if len(sys.argv) > 2 else {}
orig = os.path.join(folder, "reel_original.mp4"); sfx = os.path.join(folder, "sfx.wav")
S, dur = fxauto.segments(orig)
cuts = [x["t0"] for x in S if x["pk"] >= 3.5]
cfg = spec.get("reel", {}).get("musik") or {}
grid = cfg.get("grid", cuts[0] if cuts else 0.0)
secs = cfg.get("abschnitte") or ([[0, "intro"]] + ([[cuts[0], "groove"]] if cuts else []) + ([[cuts[-1], "outro"]] if len(cuts) > 1 else []))
tmp = tempfile.mkdtemp(); mus = os.path.join(tmp, "musik.wav")
if cfg.get("stil") == "weihnachten":   # Weihnachtsmusik: Melodie ab cfg.start, Takte optional in cfg.takte
    musik.render_weihnachten(dur, cfg.get("start", grid), cfg.get("takte")).write(mus); secs = "weihnachten"
elif cfg.get("stil") == "wrapped":
    musik.render_wrapped(dur, cfg).write(mus); secs = "wrapped"
else:
    musik.render(dur, [tuple(s) for s in secs], grid).write(mus)
voice = next((os.path.join(folder, f) for f in ("voice.wav", "voice_aligned.wav") if os.path.exists(os.path.join(folder, f))), None)
inputs = ["-i", orig, "-i", sfx, "-i", mus] + (["-i", voice] if voice else [])
mg = cfg.get("pegel", 0.35)
if voice:
    fc = (f"[2:a]volume={mg}[m];[3:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.0,asplit[v1][v2];"
          f"[m][v1]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[md];"
          f"[1:a]volume=0.7[fx];[fx][md][v2]amix=inputs=3:normalize=0,alimiter=limit=0.9[a]")
else:
    fc = f"[2:a]volume={mg}[m];[1:a][m]amix=inputs=2:normalize=0,alimiter=limit=0.9[a]"
out = B["reel_mp4"]; os.makedirs(B["reel"], exist_ok=True)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "0:v", "-map", "[a]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-t", f"{dur:.3f}", "-movflags", "+faststart", out], check=True)
print(f"gemischt: {out} ({dur:.1f} s) – Effekte + Musik {secs} grid {grid:.2f}" + (" + Sprache" if voice else ""))
