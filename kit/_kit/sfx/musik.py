"""Selbst erzeugte Hintergrundmusik (lizenzfrei, nur numpy), 120 BPM, Am-F-C-G.
Abschnitte als Liste [(startzeit, modus), ...]:
  "intro"  nur Flaeche          "groove" Flaeche + Bass + Kick + Hi-Hat
  "lift"   groove + Clap         "break" Flaeche + leiser Bass
  "outro"  Flaeche + Glocken, klingt aus
Aufruf (Test): python3 musik.py dauer out.wav "0:intro,3.9:groove,29.5:outro" [grid_start]"""
import os, sys, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fxlib import *

BEAT = 0.5
CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
ROOTS = [45, 41, 48, 43]

def env(n, a, r):
    e = np.ones(n); ai = int(a * SR); ri = int(r * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai)
    if ri: e[-ri:] *= np.linspace(1, 0, ri)
    return e
def pad(midis, d):
    t = t_(d); s = np.zeros(len(t))
    for m in midis:
        for det in (-0.08, 0.0, 0.08):
            s += np.sin(2 * np.pi * note(m + det) * t + rng.uniform(0, 6))
    return lp(s / (3 * len(midis)), 0.08) * env(len(t), 0.4, 0.6)
def bass(m, d):
    t = t_(d); f = note(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.01, 0.15) * 0.6
def kick():
    t = t_(0.35); f = 45 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def hat():
    t = t_(0.06); n = rng.standard_normal(len(t)); n = n - lp(n, 0.5)
    return n * np.exp(-t * 70) * 0.25
def clap():
    t = t_(0.2); n = rng.standard_normal(len(t)); n = n - lp(n, 0.15)
    return n * (np.exp(-t * 25) + 0.5 * np.exp(-((t - 0.012) * 300) ** 2)) * 0.45
def bell(m):
    t = t_(1.5); f = note(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 4)) * np.exp(-t * 2.2) * 0.25

def arp(mi, d=0.14):
    t = t_(d); f = note(mi)
    s = np.sign(np.sin(2 * np.pi * f * t)) * 0.35 + np.sin(2 * np.pi * 2 * f * t) * 0.3
    return lp(s, 0.25) * env(len(t), 0.003, 0.06) * 0.32
def riser(d=1.0):
    t = t_(d); n = rng.standard_normal(len(t)); n = n - lp(n, 0.3)
    return n * (t / d) ** 2 * 0.25

def render(dur, sections, grid=0.0):
    """grid = Zeitpunkt eines Taktanfangs (z. B. erster Folienwechsel), damit Schlaege auf Schnitten liegen."""
    m = Mix(dur)
    sections = sorted(sections) + [(dur, "end")]
    start_bar = int(np.floor((0 - grid) / 2.0)) - 1
    b = start_bar
    while grid + b * 2.0 < dur:
        bt = grid + b * 2.0; c = b % 4
        mode = [s for s in sections if s[0] <= max(bt, 0) + 1e-6][-1][1] if bt >= sections[0][0] - 2 else sections[0][1]
        if mode != "end": m.add(pad(CHORDS[c], 2.3), bt, 0.22 if mode != "outro" else 0.18)
        nxt = [s for s in sections if s[1] == "drive" and abs(s[0] - (bt + 2.0)) < 1e-6]
        if nxt and mode != "drive": m.add(riser(1.0), bt + 1.0, 0.6)
        for k in range(4):
            t = bt + k * BEAT
            if t < 0 or t >= dur: continue
            md = [s for s in sections if s[0] <= t + 1e-6]
            md = md[-1][1] if md else sections[0][1]
            if md == "drive":
                m.add(kick(), t, 0.7)
                for h in range(4): m.add(hat(), t + h * BEAT / 4, 0.55 if h == 2 else 0.22, pan=0.3 if h % 2 else -0.2)
                if k % 2 == 1: m.add(clap(), t, 0.5)
                for h in range(2): m.add(bass(ROOTS[c] + 12 * h, 0.2), t + h * BEAT / 2, 0.55)
                for h in range(4):
                    m.add(arp(CHORDS[c][(k * 4 + h) % 3] + 12 * (1 + (h == 3))), t + h * BEAT / 4, 0.5, pan=-0.25 if h % 2 else 0.25)
            elif md in ("groove", "lift"):
                m.add(kick(), t, 0.55); m.add(hat(), t + BEAT / 2, 0.5, pan=0.3)
                if md == "lift" and k % 2 == 1: m.add(clap(), t, 0.35)
                m.add(bass(ROOTS[c], 0.22), t, 0.55); m.add(bass(ROOTS[c], 0.18), t + 0.25, 0.3)
            elif md == "break":
                if k == 0: m.add(bass(ROOTS[c], 1.6), t, 0.35)
            elif md == "outro":
                if k == 0: m.add(bell(CHORDS[c][2] + 12), t, 0.5)
        b += 1
    return m


# ---------- Stil "weihnachten": Glockenspiel-Melodie (Jingle Bells, J. Pierpont 1857, gemeinfrei),
# Schlittenschellen, warme Flaeche und weicher Bass in C-Dur. Kein Schlagzeug.
def glock(m, d=1.2):
    t = t_(d); f = note(m)
    s = np.sin(2*np.pi*f*t) + 0.45*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*9) + 0.2*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*16)
    return s * np.exp(-t*3.2) * env(len(t), 0.002, 0.05) * 0.42
def schelle(acc=1.0):
    t = t_(0.16); s = np.zeros(len(t))
    for f in (5200, 6900, 8300, 9700):
        s += np.sin(2*np.pi*(f*(1+rng.uniform(-0.01,0.01)))*t + rng.uniform(0,6))
    n = rng.standard_normal(len(t)); n = n - lp(n, 0.6)
    return (s*0.18 + n*0.5) * np.exp(-t*30) * 0.09 * acc
def wbass(m, d):
    t = t_(d); f = note(m)
    return (np.sin(2*np.pi*f*t) + 0.25*np.sin(4*np.pi*f*t)) * env(len(t), 0.02, 0.4) * 0.5
# Takte: (Akkord, Bass, Melodie [(midi, Viertel)])
C, F, G, G7 = [60,64,67], [53,57,60], [55,59,62], [55,59,65]
JB = [
 (C, 48, [(76,1),(76,1),(76,2)]), (C, 48, [(76,1),(76,1),(76,2)]), (C, 48, [(76,1),(79,1),(72,1.5),(74,0.5)]), (C, 48, [(76,4)]),
 (F, 41, [(77,1),(77,1),(77,1.5),(77,0.5)]), (C, 48, [(77,1),(76,1),(76,1),(76,0.5),(76,0.5)]), (G, 43, [(76,1),(74,1),(74,1),(76,1)]), (G7, 43, [(74,2),(79,2)]),
 (C, 48, [(76,1),(76,1),(76,2)]), (C, 48, [(76,1),(76,1),(76,2)]), (C, 48, [(76,1),(79,1),(72,1.5),(74,0.5)]), (C, 48, [(76,4)]),
 (F, 41, [(77,1),(77,1),(77,1.5),(77,0.5)]), (C, 48, [(77,1),(76,1),(76,1),(76,0.5),(76,0.5)]), (G7, 43, [(79,1),(79,1),(77,1),(74,1)]), (C, 36, [(72,4)]),
]
def render_weihnachten(dur, start=0.0, takte=None, intro=True):
    """start = Beginn der Melodie; takte = Liste der Takt-Indizes aus JB (Standard: so viele wie passen, Schluss = letzte 4 Takte)."""
    m = Mix(dur); bar = 4*BEAT
    n = int(max(0, (dur - start - 0.5) // bar))
    if takte is None:
        takte = list(range(16)) if n >= 16 else (list(range(max(0, n-4))) + [12,13,14,15])[:max(n,4)]
    if intro and start > 0:                       # Vorspann: Flaeche + Schellen
        b = start - bar*int(np.ceil(start/bar))
        while b < start - 1e-6:
            if b + bar > 0: m.add(pad(C, bar+0.3), max(b,0), 0.2)
            for k in range(8):
                tt = b + k*BEAT/2
                if 0 <= tt < start: m.add(schelle(1.0 if k % 2 == 0 else 0.55), tt, 1.0, pan=0.25)
            b += bar
    for i, ti in enumerate(takte):
        bt = start + i*bar
        if bt >= dur: break
        ch, bs, mel = JB[ti]; last = (ti == 15)
        m.add(pad(ch, bar + (3.5 if last else 0.3)), bt, 0.2)
        m.add(wbass(bs, 1.8 if not last else 3.5), bt, 0.5); 
        if not last: m.add(wbass(bs+7, 0.9), bt + 2*BEAT, 0.35)
        pos = 0.0
        for mid, q in mel:
            m.add(glock(mid, 1.4 if q < 2 else 2.4), bt + pos*BEAT, 0.9, pan=-0.15); pos += q
        for k in range(8 if not last else 2):
            m.add(schelle(1.0 if k % 2 == 0 else 0.55), bt + k*BEAT/2, 1.0, pan=0.25)
        if last:
            for j, mid in enumerate([72,76,79,84]): m.add(glock(mid, 2.5), bt + 0.05*j, 0.5)
    return m

if __name__ == "__main__":
    dur = float(sys.argv[1]); out = sys.argv[2]
    secs = [(float(a), b) for a, b in (x.split(":") for x in sys.argv[3].split(","))]
    grid = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
    render(dur, secs, grid).write(out)


# ---------- Stil "wrapped": fröhlicher Pop-House (I-V-vi-IV in F), Four-on-the-floor mit Sidechain-Pumpen,
# Offbeat-Bass, Supersaw-Stabs, Pluck-Melodie mit Hall. cfg: bpm, break=[von,bis], outro=t (Sekunden, auf Takte gerundet).
def _saw(f, t, maxf=9000):
    s = np.zeros(len(t))
    for h in range(1, int(maxf / f) + 1):
        s += np.sin(2 * np.pi * h * f * t) / h * (1 - h * f / maxf) ** 0.5
    return s * 0.6
def _fenv(n, a, d, sus=0.0):
    e = np.full(n, sus, dtype=float); ai = max(1, int(a * SR))
    e[:ai] = np.linspace(0, 1, ai)
    k = np.arange(n - ai) / SR; e[ai:] = sus + (1 - sus) * np.exp(-k / d)
    return e
def _kick():
    t = t_(0.4); f = 48 + 130 * np.exp(-t * 35)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    click = rng.standard_normal(len(t)) * np.exp(-t * 400) * 0.3
    return np.tanh((body + click) * 1.6)
def _clap():
    t = t_(0.5); n = rng.standard_normal(len(t)); n = n - lp(n, 0.06); n = lp(n, 0.5)
    e = sum(np.exp(-np.clip(t - d, 0, None) * 90) * (t >= d) for d in (0, 0.011, 0.022)) + 0.6 * np.exp(-np.clip(t - 0.03, 0, None) * 14) * (t >= 0.03)
    return n * e * 0.55
def _hat(open_=False):
    t = t_(0.25 if open_ else 0.05); n = rng.standard_normal(len(t)); n = n - lp(n, 0.55)
    return n * np.exp(-t * (14 if open_ else 90)) * 0.3
def _stab(chord, d):
    t = t_(d); s = np.zeros(len(t))
    for m in chord:
        for det in (-0.12, 0, 0.12): s += _saw(note(m + det), t + rng.uniform(0, 0.01), 7000)
    s /= 3 * len(chord)
    bright = s - lp(s, 0.35) * 0.0
    return lp(bright, 0.22) * _fenv(len(t), 0.004, 0.09)
def _pad(chord, d):
    t = t_(d); s = np.zeros(len(t))
    for m in chord:
        for det in (-0.1, 0.04, 0.15): s += _saw(note(m + det), t + rng.uniform(0, 0.02), 4000)
    return lp(s / (3 * len(chord)), 0.05) * env(len(t), 0.05, 0.3)
def _bass(m, d):
    t = t_(d); f = note(m)
    s = _saw(f, t, 2500) * 0.6 + np.sin(2 * np.pi * f * t) * 0.7
    return lp(s, 0.12) * _fenv(len(t), 0.003, 0.12, 0.3) * env(len(t), 0, 0.02)
def _pluck(m, d=0.35):
    t = t_(d); f = note(m); s = _saw(f, t, 8000) + 0.5 * np.sin(2 * np.pi * 2 * f * t)
    k = _fenv(len(t), 0.002, 0.08)
    return (lp(s, 0.5) * k + lp(s, 0.08) * (1 - k) * 0.6) * env(len(t), 0.002, 0.08) * 0.5
def _reverb(x, dec=1.6, mix=0.25):
    from scipy.signal import fftconvolve
    t = t_(dec); ir = rng.standard_normal(len(t)) * np.exp(-t * 4.0 / dec); ir = lp(ir, 0.3)
    w = fftconvolve(x, ir)[: len(x)]; w /= (np.abs(w).max() + 1e-9) / (np.abs(x).max() + 1e-9)
    return x + w * mix

W_CHORDS = [[57, 60, 65], [55, 60, 64], [57, 62, 65], [58, 62, 65]]   # F, C, Dm, Bb (eng gelegt)
W_ROOTS = [41, 36, 38, 34]
W_MEL = [[77, None, 72, 77, None, 79, 77, 72], [76, None, 72, 76, None, 79, 77, 76],
         [77, None, 74, 77, None, 81, 79, 77], [77, None, 74, 77, 79, None, 81, None]]

def render_wrapped(dur, cfg):
    bpm = cfg.get("bpm", 122.0); B = 60.0 / bpm; BAR = 4 * B
    q = lambda x: round(x / BAR) * BAR
    br = [q(v) for v in cfg.get("break", [])] or [None, None]
    outro = q(cfg["outro"]) if cfg.get("outro") is not None else dur
    N = int(SR * dur) + SR
    drums, music, lead = (np.zeros(N) for _ in range(3))
    def put(buf, sig, t, g=1.0):
        i = int(max(t, 0) * SR); j = min(N, i + len(sig))
        if i < N: buf[i:j] += sig[: j - i] * g
    def mode(t):
        if br[0] is not None and br[0] - 1e-6 <= t < br[1] - 1e-6: return "break"
        return "outro" if t >= outro - 1e-6 else "drop"
    nbars = int(np.ceil(dur / BAR)) + 1
    for b in range(nbars):
        t0 = b * BAR; c = b % 4; md = mode(t0)
        if md == "outro":
            if abs(t0 - outro) < 1e-6:
                put(music, _pad(W_CHORDS[0] + [53], 3.0), t0, 0.9); put(drums, _kick(), t0, 1.0)
                put(music, _bass(W_ROOTS[0], 1.5), t0, 0.8); put(lead, _pluck(84, 1.5), t0, 0.8)
                put(drums, _clap(), t0, 0.5)
            continue
        put(music, _pad(W_CHORDS[c], BAR + 0.2), t0, 0.35 if md == "drop" else 0.6)
        for k in range(4):
            t = t0 + k * B
            if md == "drop":
                put(drums, _kick(), t, 1.0)
                put(drums, _hat(True), t + B / 2, 0.55)
                for h in (1, 3): put(drums, _hat(), t + h * B / 4, 0.35)
                if k % 2 == 1: put(drums, _clap(), t, 0.8)
                put(music, _bass(W_ROOTS[c], B / 2 * 0.9), t + B / 2, 0.9)
                put(music, _stab(W_CHORDS[c], 0.2), t + B / 2, 0.6)
            for h in range(2):
                m = W_MEL[c][k * 2 + h]
                if m is not None: put(lead, _pluck(m + (0 if md == "drop" else -12)), t + h * B / 2, 0.75 if md == "drop" else 0.5)
        if md == "break" and abs(t0 + BAR - br[1]) < 1e-6:   # letzter Takt vor dem Drop: Riser + Snare-Rolle
            put(drums, riser(BAR) * 0.8, t0)
            for k in range(8): put(drums, _clap(), t0 + BAR / 2 + k * BAR / 16, 0.15 + 0.06 * k)
    if br[0] is not None:   # Hit auf dem Drop
        put(drums, impact(2.0), br[1], 0.5)
    put(drums, impact(2.0), 0, 0.35)
    # Sidechain: alles Musikalische pumpt mit der Kick (nur im Drop)
    t = np.arange(N) / SR; ph = (t % B); sc = 1 - 0.65 * np.exp(-ph / 0.07) * (ph < B)
    for i in range(N // int(SR * 0.5) + 1):
        pass
    drop_mask = np.array([mode(x) == "drop" for x in t[:: SR // 100]]).repeat(SR // 100)[:N]
    sc = np.where(drop_mask, sc, 1.0)
    # weicher Filter-Sweep im Break: Musik dumpf, Lead mit Hall
    music = music * sc
    lead = _reverb(lead, 1.8, 0.35) * np.where(drop_mask, sc ** 0.5, 1.0)
    mixm = drums * 0.8 + music * 0.75 + lead * 0.55
    m = Mix(dur); m.add(mixm, 0, 1.0); return m
