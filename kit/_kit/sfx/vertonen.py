"""Vertont ein Reel mit Soundeffekten (Pflicht fuer jedes Reel).
Aufruf: python3 _kit/sfx/vertonen.py <slug> [_kit/specs/<slug>.json]
Steht in der Spec reel.sfx (Event-Liste, siehe fxevents.py), werden genau diese Effekte gesetzt,
sonst automatisch aus den Bewegungs-Segmenten (fxauto.py).
Liegt in output/<slug>-reel/reel.mp4 ein stummes Video, wird es zu _kit/arbeit/<slug>/reel_original.mp4.
Ergebnis: _kit/arbeit/<slug>/reel_original.mp4 (stumm) + sfx.wav (nur Effekte), output/<slug>-reel/reel.mp4 (mit Effekten).
Video wird nur kopiert, Ton AAC 48 kHz Stereo 128 kbit/s."""
import json, os, shutil, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fxauto, fxevents, ordner

B = ordner.beitrag(sys.argv[1]); reel = B["reel_mp4"]
spec = json.load(open(sys.argv[2], encoding="utf-8")) if len(sys.argv) > 2 else {}
orig = B["orig"]
has_audio = os.path.exists(reel) and subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
                            "-of", "csv=p=0", reel], capture_output=True, text=True).stdout.strip()
if has_audio:
    if not os.path.exists(orig): raise SystemExit(f"{reel} hat schon Ton und es gibt kein reel_original.mp4")
elif os.path.exists(reel):
    shutil.copyfile(reel, orig)
elif not os.path.exists(orig):
    raise SystemExit(f"kein Video: weder {reel} noch {orig}")
wav = os.path.join(tempfile.mkdtemp(), "fx.wav")
events = spec.get("reel", {}).get("sfx")
S, dur = fxauto.segments(orig)
if events:
    fxevents.build(events, dur, wav); log = [(e[1] if not isinstance(e[1], list) else e[1][0], e[0]) for e in events]
else:
    dur, log = fxauto.build(orig, wav)
os.makedirs(B["reel"], exist_ok=True)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", orig, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-shortest", "-movflags", "+faststart", reel], check=True)
shutil.copyfile(wav, B["sfx"])
print(f"vertont: {reel} ({dur:.1f} s, {len(log)} Effekte, {'aus Spec' if events else 'automatisch'})")
print("Segmente:", "  ".join(f"{x['t0']:.2f}-{x['t1']:.2f}/{x['pk']:.1f}" for x in S))
