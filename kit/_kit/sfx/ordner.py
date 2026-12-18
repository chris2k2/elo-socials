"""Ordner eines Beitrags (seit 29.11.2026):
  output/<slug>-carousel/   1.png … + beschreibung.txt   (wird gepostet, nichts anderes darin)
  output/<slug>-reel/       reel.mp4 + beschreibung.txt  (wird gepostet, nichts anderes darin)
  _kit/arbeit/<slug>/       reel_original.mp4, sfx.wav, voice_elevenlabs.mp3, voice_aligned.wav …
Alle Skripte nehmen <slug>, output/<slug>-reel, output/<slug>-carousel oder _kit/arbeit/<slug> (auch Dateipfade darin)."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def beitrag(arg):
    p = arg.rstrip("/\\")
    if os.path.splitext(p)[1] in (".mp4", ".png", ".txt", ".wav", ".mp3", ".m4a", ".json"): p = os.path.dirname(p)
    slug = os.path.basename(p)
    for suf in ("-reel", "-carousel"):
        if slug.endswith(suf): slug = slug[: -len(suf)]
    d = {"slug": slug,
         "carousel": os.path.join(ROOT, "output", slug + "-carousel"),
         "reel": os.path.join(ROOT, "output", slug + "-reel"),
         "arbeit": os.path.join(ROOT, "_kit", "arbeit", slug)}
    os.makedirs(d["arbeit"], exist_ok=True)
    d["reel_mp4"] = os.path.join(d["reel"], "reel.mp4")
    d["orig"] = os.path.join(d["arbeit"], "reel_original.mp4")
    d["sfx"] = os.path.join(d["arbeit"], "sfx.wav")
    return d
