"""Handgesetzte Effekte aus einer Event-Liste (reel.sfx in der Spec).
Event-Arten (Zeiten in Sekunden, gemessen mit fxauto.segments):
  ["hook", t0, t1]        Riser t0..t1, Hit bei t1
  ["whoosh", t, gain?]    Folienwechsel (gain optional, Standard WHOOSH_GAIN)
  ["tap", t, stufe]       Einblendung (stufe 0-8 = Ton in PENT)
  ["tap_soft", t, stufe]  leisere Einblendung (Untertitel)
  ["ticks", t0, t1]       Zaehler laeuft, Ding am Ende
  ["typing", [t, ...]]    Tastenklicks
  ["click", t]            Klick (Button)
  ["pop", t]              Betonung / Sticker
  ["swell", t, dauer]     leises Anschwellen
  ["end", t, midi]        Endkarte, leichter Tap
  ["cta", t]              Zwei-Ton-Chime auf „Link in Bio“"""
# Folienwechsel-Whoosh dezent halten (Chris, 05.12.2026: war zu laut; vorher 0.45)
WHOOSH_GAIN = 0.12
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fxlib import *

def build(events, dur, wav):
    m = Mix(dur); ws = 0
    for ev in events:
        k, t = ev[0], ev[1]
        if k == "hook": m.add(riser(ev[2] - t), t, 0.5); m.add(impact(), ev[2], 0.8)
        elif k == "whoosh": m.add(whoosh(0.45, up=(ws % 2 == 0)), t - 0.08, ev[2] if len(ev) > 2 else WHOOSH_GAIN); ws += 1
        elif k == "tap": m.add(soft_tap(PENT[ev[2]]), t + 0.02, 0.55)
        elif k == "tap_soft": m.add(soft_tap(PENT[ev[2]]), t + 0.02, 0.3)
        elif k == "ticks":
            tt, i = t + 0.05, 0
            while tt < ev[2] - 0.05: m.add(tick(2000 + i * 50), tt, 0.35); tt += 0.1 * (0.96 ** i); i += 1
            m.add(ding(84, dec=5), ev[2], 0.45)
        elif k == "typing":
            for ks in t: m.add(key_click(), ks, 1.0, pan=float(rng.uniform(-0.2, 0.2)))
        elif k == "click": m.add(key_click(strong=True), t, 1.2)
        elif k == "pop": m.add(pop(), t, 0.6)
        elif k == "swell": m.add(whoosh(ev[2], up=True) * 0.2, t, 0.5)
        elif k == "end": m.add(soft_tap(ev[2]), t + 0.02, 0.6)
        elif k == "cta": m.add(soft_tap(81), t, 0.6); m.add(soft_tap(88), t + 0.15, 0.4)
        else: raise SystemExit(f"unbekanntes Event {ev}")
    m.write(wav)
