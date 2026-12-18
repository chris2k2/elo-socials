"""Badminton ELO – Soundeffekt-Bibliothek fuer Reels (nur numpy, keine Fremd-Samples).
Klangsprache (seit 17.11.2026): Hook = Riser + Hit, Folienwechsel = Whoosh,
Text-/Element-Einblendung = weicher Tap, Zaehler = Ticks + Ding, Tippen = Klicks,
Endkarte = leichte Taps + Zwei-Ton-Chime auf dem Button. Keine Musik, keine Build-ups
mitten im Reel (Musik legt Chris in Instagram selbst drunter)."""
import numpy as np, wave

SR = 48000
rng = np.random.default_rng(11)
PENT = [69, 72, 74, 76, 79, 81, 84, 86, 88]


class Mix:
    def __init__(self, dur):
        self.N = int(SR * dur); self.out = np.zeros((self.N, 2))

    def add(self, sig, start, gain=1.0, pan=0.0):
        i = int(max(0, start) * SR)
        if i >= self.N: return
        sig = sig[: self.N - i] * gain
        self.out[i:i + len(sig), 0] += sig * (1 - max(pan, 0)); self.out[i:i + len(sig), 1] += sig * (1 + min(pan, 0))

    def write(self, path):
        out = self.out.copy(); fade = int(0.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
        out = np.tanh(out * 0.9); out /= np.abs(out).max() * 1.12
        with wave.open(path, "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((out * 32767).astype(np.int16).tobytes())


def t_(d): return np.arange(int(SR * d)) / SR
def lp(x, k):
    try:
        from scipy.signal import lfilter
        return lfilter([k], [1, -(1 - k)], x)
    except ImportError:
        y = np.empty_like(x); acc = 0.0
        for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
        return y
def note(m): return 440 * 2 ** ((m - 69) / 12)

def whoosh(d=0.5, up=True):
    # dezent: dunkles Luftgeräusch statt hellem Rauschen (Chris, 08.12.2026)
    d = min(d, 0.4); t = t_(d); n = rng.standard_normal(len(t)); k = np.linspace(0.01, 0.10, len(t))
    if not up: k = k[::-1]
    y = np.empty_like(n); acc = 0.0
    for i, v in enumerate(n): acc += k[i] * (v - acc); y[i] = acc
    return y * np.sin(np.pi * np.linspace(0, 1, len(t))) ** 2 * 1.4
def riser(d):
    t = t_(d); f = 200 * 2 ** (t / d * 3)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + rng.standard_normal(len(t)) * 0.12) * (t / d) ** 2
def impact(dec=2.5):
    t = t_(1.4); f = 38 + 80 * np.exp(-t * 12)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec)
    return s + lp(rng.standard_normal(len(t)), 0.05) * np.exp(-t * 4) * 0.6
def tick(f=2400):
    t = t_(0.03); return np.sin(2 * np.pi * f * t) * np.exp(-t * 200) * 0.5
def key_click(strong=False):
    t = t_(0.04); n = rng.standard_normal(len(t)); n = n - lp(n, 0.2)
    s = (n * 0.6 + np.sin(2 * np.pi * rng.uniform(1800, 2600) * t)) * np.exp(-t * 160) * 0.35
    if strong: s += np.sin(2 * np.pi * 180 * t) * np.exp(-t * 60) * 0.4
    return s
def ding(m, dec=3):
    t = t_(1.2); f = note(m)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)) * np.exp(-t * dec) * 0.4
def pop():
    t = t_(0.18); f = 300 + 900 * (1 - np.exp(-t * 30))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22) * 0.9
def soft_tap(m):
    t = t_(0.6); f = note(m)
    return (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 7) * 0.45
