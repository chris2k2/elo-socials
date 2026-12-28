"""Rendert ein Reel mit Hyperframes. Normal ueber render.py (Spec mit "reel": {"hyperframes": true, ...}).
Projekt: _kit/hyperframes/<slug>/index.html, optional bauen.py (erzeugt index.html aus Daten, argv[1] = Ziel-Datei).
Gebaut wird in _kit/arbeit/<slug>/hf/: Projekt + elo.css, elo-hf.*, elo.js, Schriften, Logo, gsap und alles, was index.html aus screens/ und custom/ nennt.
Direkt: python3 _kit/hyperframes/hf.py <slug> --check   (Pruefung von Hyperframes, nur Fehler, zusammengefasst)"""
import glob, json, os, re, shutil, subprocess, sys
HF = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.dirname(HF)
VERSION, GSAP = "0.10.80", "3.15.0"


def _npm():
    root = subprocess.run(["npm", "root", "-g"], capture_output=True, text=True, check=True).stdout.strip()
    def ver(p):
        try: return json.load(open(os.path.join(root, p, "package.json")))["version"]
        except OSError: return None
    fehlt = [f"{p}@{v}" for p, v in (("hyperframes", VERSION), ("gsap", GSAP)) if ver(p) != v]
    if fehlt:
        subprocess.run(["npm", "i", "-g", *fehlt], check=True, capture_output=True, env={**os.environ, "PUPPETEER_SKIP_DOWNLOAD": "1"})
    return root


def bauen(slug, spec=None):
    src = os.path.join(HF, slug)
    if not os.path.isdir(src): raise SystemExit(f"Hyperframes-Projekt fehlt: {src} (Vorlage: _kit/hyperframes/_vorlage)")
    root = _npm(); ziel = os.path.join(KIT, "arbeit", slug, "hf")
    shutil.rmtree(ziel, ignore_errors=True); shutil.copytree(src, ziel, ignore=shutil.ignore_patterns("bauen.py", "__pycache__"))
    os.makedirs(os.path.join(ziel, "assets"), exist_ok=True)
    for f in glob.glob(os.path.join(KIT, "assets", "*.*")): shutil.copy(f, os.path.join(ziel, "assets"))
    shutil.copy(os.path.join(root, "gsap", "dist", "gsap.min.js"), os.path.join(ziel, "assets"))
    for f in (os.path.join(KIT, "elo.css"), os.path.join(KIT, "elo.js"), os.path.join(HF, "elo-hf.css"), os.path.join(HF, "elo-hf.js")): shutil.copy(f, ziel)
    idx = os.path.join(ziel, "index.html")
    if os.path.exists(os.path.join(src, "bauen.py")): subprocess.run([sys.executable, os.path.join(src, "bauen.py"), idx], check=True)
    html = open(idx, encoding="utf-8").read()
    for f in sorted(set(re.findall(r"(?:screens|custom)/[\w.-]+", html))):
        q = os.path.join(KIT, f)
        if not os.path.exists(q): raise SystemExit(f"index.html nennt {f}, die Datei fehlt")
        os.makedirs(os.path.dirname(os.path.join(ziel, f)), exist_ok=True); shutil.copy(q, os.path.join(ziel, f))
    dur = float(re.search(r'data-composition-id="main"[^>]*?data-duration="([\d.]+)"', html)[1])
    sz = [(float(a), float(b)) for a, b in re.findall(r'<section class="scene clip"[^>]*?data-start="([\d.]+)"[^>]*?data-duration="([\d.]+)"', html)]
    if spec:
        t = 0
        soll = [s["dur"] for s in spec["reel"]["scenes"]]
        if len(soll) != len(sz): raise SystemExit(f"Szenen: Spec {len(soll)}, index.html {len(sz)}")
        for i, (d, (a, b)) in enumerate(zip(soll, sz), 1):
            if abs(a - t) > .02 or abs(b - d) > .02: raise SystemExit(f"Szene {i}: Spec {t:.2f}+{d}, index.html {a}+{b}")
            t += d
        if abs(t - dur) > .02: raise SystemExit(f"Laenge: Spec {t:.2f}, index.html {dur}")
    if dur > 35.05: print(f"WARNUNG: {dur:.1f} s, hoechstens 35 s erlaubt")
    return ziel, dur


def standbilder(ziel, zeiten, ordner):
    shutil.rmtree(ordner, ignore_errors=True)
    r = subprocess.run(["hyperframes", "snapshot", ziel, "--at", ",".join(f"{z:g}" for z in zeiten), "--no-end", "-o", ordner], capture_output=True, text=True)
    p = sorted(glob.glob(os.path.join(ordner, "frame-*.png")))
    if len(p) != len(zeiten): raise SystemExit("Standbilder fehlgeschlagen: " + (r.stdout + r.stderr)[-1500:])
    return p


def reel(spec, slug, out, preview=False, at=None, entwurf=False):
    ziel, dur = bauen(slug, spec)
    if at:
        for z, p in zip(at, standbilder(ziel, at, out + "_bilder")): print(f"Standbild {z:g} s: {p}")
        return
    if preview:
        p = standbilder(ziel, [0] + [round(dur * k / 8, 2) for k in range(1, 8)], out + "_bilder")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *sum((["-i", x] for x in p), []), "-filter_complex",
                        "".join(f"[{k}:v]scale=270:480[s{k}];" for k in range(8)) + "".join(f"[s{k}]" for k in range(8)) + "hstack=inputs=8", out + "_preview.png"], check=True)
        print("Vorschau:", out + "_preview.png"); return
    r = subprocess.run(["hyperframes", "render", ziel, "-q", "draft" if entwurf else "high", "-w", str(min(4, os.cpu_count() or 2)), "-o", os.path.abspath(out + ".mp4")], capture_output=True, text=True)
    if r.returncode or not os.path.exists(out + ".mp4"): raise SystemExit("Hyperframes-Render fehlgeschlagen: " + (r.stdout + r.stderr)[-2500:])
    print(f"Reel: {out}.mp4 ({dur:.1f} s, Hyperframes)")


if __name__ == "__main__":
    slug = sys.argv[1]; sp = os.path.join(KIT, "specs", slug + ".json")
    ziel, dur = bauen(slug, json.load(open(sp, encoding="utf-8")) if os.path.exists(sp) else None)
    r = subprocess.run(["hyperframes", "check", ziel, "--json"], capture_output=True, text=True).stdout
    d = json.loads(r[r.index("{"):]); g = {}
    def lauf(o):
        if isinstance(o, dict):
            if o.get("severity") == "error" and o.get("code"): g.setdefault(o["code"], []).append(f"{o.get('time', '')} s {o.get('selector', '')} {str(o.get('text') or o.get('message') or '')[:70]}")
            for v in o.values(): lauf(v)
        elif isinstance(o, list):
            for v in o: lauf(v)
    lauf(d)
    for c, v in g.items(): print(f"{c}: {len(v)}x, z. B. {v[0]}")
    print("Pruefung fertig:", "keine Fehler" if not g else f"{sum(map(len, g.values()))} Fehler, jeden ansehen (Ueberlappung beim Szenenwechsel ist gewollt)")
