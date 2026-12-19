"""Entwurfs-Stimme (Computerstimme, kostenlos, lokal) – Satz fuer Satz auf die Szenen gelegt.
Fuer jeden neuen Reel zuerst diese Stimme; ElevenLabs erst, wenn Chris den Entwurf als final freigibt.
Aufruf: python3 -I _kit/sfx/stimme_entwurf.py <slug> _kit/specs/<slug>.json
In der Spec: reel.sprechtext = [[start_im_reel, "Satz"], ...]  (ein Satz pro Szene)
Ergebnis: _kit/arbeit/<slug>/voice_aligned.wav (danach mischen.py) und Satzlaengen-Ausgabe.
Stimme: Piper „Thorsten“ (de, low, CC0) aus github.com/rhasspy/piper Release v0.0.2; wird bei Bedarf geladen."""
import json, os, subprocess, sys, tempfile, tarfile, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fxauto, ordner

CACHE = "/home/claude/.piper"; MODEL = os.path.join(CACHE, "de-thorsten-low.onnx")

def setup():
    try:
        import piper  # noqa
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", "piper-tts"], check=True)
    try:
        import piper_tts as piper   # seit piper-tts 1.9 heisst das Paket piper_tts (piper ist nur noch ein Alias)
    except ImportError:
        import piper
    f = os.path.join(os.path.dirname(piper.__file__), "phonemize_espeak.py")
    s = open(f).read()
    if '"NFD", phonemes_str' in s:   # alte Stimme erwartet zusammengesetzte Zeichen (ç fuer den ich-Laut)
        open(f, "w").write(s.replace('"NFD", phonemes_str', '"NFC", phonemes_str'))
    if not os.path.exists(MODEL):
        os.makedirs(CACHE, exist_ok=True); tgz = os.path.join(CACHE, "v.tgz")
        subprocess.run(["curl", "-sSL", "-o", tgz, "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-de-thorsten-low.tar.gz"], check=True)
        tarfile.open(tgz).extractall(CACHE, filter="data")

folder, specp = sys.argv[1:3]
folder = ordner.beitrag(folder)["arbeit"]
spec = json.load(open(specp, encoding="utf-8"))
lines = spec["reel"]["sprechtext"]
setup()
_, dur = fxauto.segments(os.path.join(folder, "reel_original.mp4"))
tmp = tempfile.mkdtemp(); ins, fc = [], []
for i, (at, text, *opt) in enumerate(lines):
    tempo = opt[0] if opt else 1.0
    w = os.path.join(tmp, f"s{i}.wav")
    subprocess.run([sys.executable, "-m", "piper", "-m", MODEL, "--length-scale", "0.92", "-f", w],
                   input=text.replace("ELO", "Elo"), text=True, check=True, capture_output=True)
    if tempo != 1.0:
        w2 = os.path.join(tmp, f"s{i}t.wav")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", w, "-af", f"atempo={tempo}", w2], check=True); w = w2
    L = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", w], capture_output=True, text=True).stdout)
    nxt = lines[i + 1][0] if i + 1 < len(lines) else dur
    print(f"Satz {i+1}: {at:5.2f}–{at+L:5.2f} s" + ("   ZU LANG, kuerzen!" if at + L > nxt + 0.1 else ""))
    ins += ["-i", w]; fc.append(f"[{i}]adelay={int(at*1000)}:all=1[a{i}]")
fc = ";".join(fc) + ";" + "".join(f"[a{i}]" for i in range(len(lines))) + \
     f"amix=inputs={len(lines)}:normalize=0,aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=3,loudnorm=I=-16:TP=-2,apad,atrim=0:{dur:.3f},aformat=channel_layouts=stereo[v]"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[v]", os.path.join(folder, "voice_aligned.wav")], check=True)
print("Entwurfs-Stimme:", os.path.join(folder, "voice_aligned.wav"))
