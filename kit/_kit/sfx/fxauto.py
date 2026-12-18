"""Effekt-Spur automatisch aus den Bewegungs-Segmenten eines Reels.
Aufruf: python3 fxauto.py reel_original.mp4 out.wav   (gibt die gesetzten Effekte aus)"""
import os, subprocess, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fxlib import *

def segments(video):
    w, h = 135, 240
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", video, "-vf", f"scale={w}:{h},format=gray,fps=30",
                          "-f", "rawvideo", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(float)
    dur = len(a) / 30
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    act = d > 0.05; segs = []; s = None
    for i, v in enumerate(act):
        if v and s is None: s = i
        if not v and s is not None: segs.append((s, i)); s = None
    if s is not None: segs.append((s, len(act)))
    merged = []
    for s, e in segs:
        if merged and s - merged[-1][1] <= 3: merged[-1] = (merged[-1][0], e)
        else: merged.append((s, e))
    S = [dict(t0=(s + 1) / 30, t1=(e + 1) / 30, pk=float(d[s:e].max())) for s, e in merged]
    return [x for x in S if not (x["t1"] - x["t0"] <= 0.05 and x["pk"] < 0.15)], dur

def build(video, wav):
    S, dur = segments(video)
    m = Mix(dur); SCALE = PENT[:7]; log = []
    outs = [i for i, x in enumerate(S) if x["pk"] >= 3.5 and i > 0]
    last_out = outs[-1] if outs else 0
    step = 0
    for i, x in enumerate(S):
        t0, t1, pk = x["t0"], x["t1"], x["pk"]; L = t1 - t0
        if i == 0:                                   # Hook
            if L >= 0.5:
                m.add(riser(L), t0, 0.5); m.add(impact(), t1, 0.8); log.append((t0, "hook riser + hit"))
            else:
                m.add(soft_tap(76), t0, 0.7); log.append((t0, "hook tap"))
            if L > 0.9 and pk < 3.5:
                tt = t0 + 0.1; k = 0
                while tt < t1 - 0.05:
                    m.add(tick(2000 + k * 50), tt, 0.35); tt += 0.1; k += 1
            continue
        if i >= last_out and i == len(S) - 1 and i != last_out:   # letztes Element: CTA-Chime
            m.add(soft_tap(81), t0 + 0.02, 0.6); m.add(soft_tap(88), t0 + 0.17, 0.4); log.append((t0, "CTA chime")); continue
        if pk >= 3.5:                                # Folienwechsel
            m.add(whoosh(0.4, up=(i % 2 == 0)), t0 - 0.08, 0.12); step = 0; log.append((t0, "whoosh"))
            if L > 1.5:
                pass  # kein Rausch-Teppich mehr unter Bildern (08.12.2026)
            continue
        if i > last_out:                             # Endkarte
            m.add(soft_tap(SCALE[min(step, 6)]), t0 + 0.02, 0.6); step += 1; log.append((t0, "end tap")); continue
        if 0.6 < L <= 2.5 and pk >= 0.3:             # Zaehler / gleitender Wert
            tt = t0 + 0.05; k = 0
            while tt < t1 - 0.05:
                m.add(tick(2000 + k * 50), tt, 0.35); tt += 0.1 * (0.96 ** k); k += 1
            m.add(ding(SCALE[min(step, 6)] + 12, dec=5), t1, 0.45); step += 1; log.append((t0, f"ticks {L:.1f}s + ding"))
            continue
        if L > 2.5:
            continue  # kein Rausch-Teppich (08.12.2026)
        m.add(soft_tap(SCALE[min(step, 6)]), t0 + 0.02, 0.55 if pk >= 1 else 0.35); step += 1; log.append((t0, "tap"))
    m.write(wav)
    return dur, log

if __name__ == "__main__":
    dur, log = build(sys.argv[1], sys.argv[2])
    print(f"{dur:.1f}s", "; ".join(f"{t:.2f} {k}" for t, k in log))
