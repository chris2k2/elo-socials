"""Legt ein fertiges Rendering in die Beitragsordner und gleicht die Beschreibung ab.
Aufruf: python3 _kit/ablegen.py <slug> [/tmp/<slug>/x]
  /tmp/<slug>/x-1.png …  -> output/<slug>-carousel/1.png …
  /tmp/<slug>/x.mp4      -> output/<slug>-reel/reel.mp4 (stumm; danach vertonen.py)
Danach (auch ohne Rendering): beschreibung.txt liegt in <slug>-carousel/ UND <slug>-reel/ – die neuere Fassung gewinnt.
Alte Folien mit höherer Nummer meldet das Skript (auf Chris' Rechner nicht löschbar)."""
import glob, os, re, shutil, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "sfx"))
import ordner
B = ordner.beitrag(sys.argv[1]); K, R, slug = B["carousel"], B["reel"], B["slug"]
if len(sys.argv) > 2:
    pre = sys.argv[2]
    pngs = sorted(glob.glob(pre + "-*.png"), key=lambda f: int(re.search(r"-(\d+)\.png$", f).group(1)))
    if pngs:
        os.makedirs(K, exist_ok=True)
        for f in pngs: shutil.copyfile(f, os.path.join(K, re.search(r"-(\d+\.png)$", f).group(1)))
        alt = [f for f in os.listdir(K) if re.fullmatch(r"\d+\.png", f) and int(f[:-4]) > len(pngs)]
        print(f"Karussell: {len(pngs)} Folien -> {K}" + (f"  ÜBERZÄHLIG (Chris löschen lassen): {alt}" if alt else ""))
    if os.path.exists(pre + ".mp4"):
        os.makedirs(R, exist_ok=True); shutil.copyfile(pre + ".mp4", B["reel_mp4"])
        print(f"Reel (stumm): {B['reel_mp4']} – jetzt vertonen.py {slug}")
have = [os.path.join(d, "beschreibung.txt") for d in (K, R) if os.path.exists(os.path.join(d, "beschreibung.txt"))]
if have:
    src = max(have, key=os.path.getmtime)
    for d in (K, R):
        if os.path.isdir(d) and os.path.join(d, "beschreibung.txt") != src:
            shutil.copyfile(src, os.path.join(d, "beschreibung.txt"))
    print("Beschreibung abgeglichen aus", os.path.relpath(src, ordner.ROOT))
else:
    print("WARNUNG: keine beschreibung.txt in", os.path.relpath(K, ordner.ROOT), "oder", os.path.relpath(R, ordner.ROOT))
