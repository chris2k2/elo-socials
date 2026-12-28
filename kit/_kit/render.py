"""Rendert Karussell (PNGs) und Reel (MP4) aus einer Spec-Datei.

Aufruf:  python3 _kit/render.py _kit/specs/2.json output/2
         -> output/2-1.png ... output/2-k.png (Karussell, je 2160x2700) und output/2.mp4 (1080x1920, 30 fps)
         Alte Specs mit "post" statt "carousel" ergeben weiterhin out.png (Einzelpost).
Reel mit Hyperframes (Standard fuer neue Reels seit 28.12.2026): "reel": {"hyperframes": true, "scenes": [{"name": .., "dur": ..}]},
         Projekt in _kit/hyperframes/<Name der Spec>/. Ohne das Feld rendert weiter reel.html (alte Reels).
Optionen: --only post | --only reel   (post = Karussell bzw. Einzelpost)   --preview (Kontaktbogen des Reels)   --at 0,3.2 (nur Standbilder)   --entwurf (schneller); beide nur Hyperframes
"""
import json, os, shutil, subprocess, sys, tempfile, argparse
from playwright.sync_api import sync_playwright

KIT = os.path.dirname(os.path.abspath(__file__))
FPS = 30


def open_page(browser, html, spec, w, h, scale):
    pg = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.add_init_script("window.SPEC=" + json.dumps(spec, ensure_ascii=False))
    pg.goto("file://" + os.path.join(KIT, html))
    pg.wait_for_function("window.READY === true", timeout=20000)
    if errors:
        raise SystemExit(f"{html}: " + "; ".join(errors))
    return pg


def render_carousel(browser, spec, out):
    # Deck- und Endfolie kommen immer aus den festen Feldern der Prompt-Datei ("md": "6.md"), nie aus der Spec
    # Deck- und Endfolie kommen immer aus den festen Feldern: "deck"/"end" in der Spec (Chat-Modus)
    # oder alt "md": "N.md". Fehler brechen ab - nie still kuerzen.
    c = spec["carousel"]
    if c.get("deck") or c.get("end") or c.get("md"):
        sys.path.insert(0, KIT)
        import felder
        mid = [s for s in c["slides"] if s.get("type") not in ("cover", "cta")]
        if c.get("deck") or c.get("end"):
            cover, cta, errors, notes = felder.check(c.get("deck"), c.get("end"), len(mid), c.get("ausnahmen", []))
        else:
            cover, cta, errors, notes = felder.parse(os.path.join(KIT, "..", c["md"]))
        for x in notes:
            print("Hinweis:", x)
        if errors:
            raise SystemExit("Feste Felder: " + "; ".join(errors))
        spec = dict(spec, carousel=dict(c, slides=[cover] + mid + [cta]))
    n = len(spec["carousel"]["slides"])
    pg = open_page(browser, "carousel.html", spec, 1080 * n, 1350, 2)
    over = pg.evaluate("window.OVER")
    for i in range(n):
        pg.screenshot(path=f"{out}-{i + 1}.png", type="png", clip={"x": i * 1080, "y": 0, "width": 1080, "height": 1350})
    pg.close()
    for i in over:
        print(f"WARNUNG: Slide {i} ist zu hoch und wird abgeschnitten – Text kuerzen.")
    print(f"Karussell: {out}-1.png ... {out}-{n}.png ({n} Slides)")


def render_post(browser, spec, out):
    if "carousel" in spec:
        return render_carousel(browser, spec, out)
    pg = open_page(browser, "post.html", spec, 1080, 1350, 2)
    pg.screenshot(path=out + ".png", type="png")
    over = pg.evaluate("document.getElementById('root').scrollHeight > 1350")
    pg.close()
    if over:
        print("WARNUNG: Post-Inhalt ist zu hoch und wird abgeschnitten – Text kuerzen.")
    print("Post:", out + ".png")


def render_reel(browser, spec, out, preview=False):
    # Sonderfall: eigenes Reel-HTML unter _kit/custom/ (muss window.render, window.DURATION und window.READY setzen)
    html = spec.get("reel", {}).get("html", "reel.html")
    pg = open_page(browser, html, spec, 1080, 1920, 1)
    dur = pg.evaluate("window.DURATION")
    tmp = tempfile.mkdtemp(prefix="reel_")
    n = int(round(dur * FPS))
    if preview:
        n_idx = [int(n * k / 8) for k in range(1, 9)]
    else:
        n_idx = range(n)
    for i in n_idx:
        pg.evaluate(f"render({i / FPS})")
        pg.screenshot(path=os.path.join(tmp, f"f{i:05d}.jpg"), type="jpeg", quality=93)
    pg.close()
    if preview:
        files = sorted(os.listdir(tmp))
        args = []
        for f in files:
            args += ["-i", os.path.join(tmp, f)]
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args, "-filter_complex",
                        "".join(f"[{k}:v]scale=270:480[s{k}];" for k in range(len(files))) +
                        "".join(f"[s{k}]" for k in range(len(files))) + f"hstack=inputs={len(files)}",
                        out + "_preview.png"], check=True)
        print("Vorschau:", out + "_preview.png")
    else:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS),
                        "-i", os.path.join(tmp, "f%05d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                        "-crf", "18", "-preset", "slow", "-movflags", "+faststart", out + ".mp4"], check=True)
        print(f"Reel: {out}.mp4 ({dur:.1f} s)")
    shutil.rmtree(tmp, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("out")
    ap.add_argument("--only", choices=["post", "reel"])
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--at", type=lambda x: [float(z) for z in x.split(",")])
    ap.add_argument("--entwurf", action="store_true")
    a = ap.parse_args()
    spec = json.load(open(a.spec, encoding="utf-8"))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    hf_reel = spec.get("reel", {}).get("hyperframes")
    if hf_reel and a.only != "post":
        sys.path.insert(0, os.path.join(KIT, "hyperframes"))
        import hf
        hf.reel(spec, os.path.splitext(os.path.basename(a.spec))[0], a.out, a.preview, a.at, a.entwurf)
        if a.only == "reel" or a.preview or a.at or not ("carousel" in spec or "post" in spec):
            return
        a.only = "post"
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--allow-file-access-from-files"])
        if a.only != "reel" and not a.preview:
            render_post(b, spec, a.out)
        if a.only != "post":
            render_reel(b, spec, a.out, a.preview)
        b.close()


if __name__ == "__main__":
    main()
