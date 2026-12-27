"""Feste Felder der Deck- und Endfolie aus einer Prompt-Datei lesen und pruefen.

Aufbau in N.md:
  # Karussell
  ## Deckfolie
  Thema: Neu auf der Vereinsseite!          (Pflicht, max. 30 Zeichen)
  Schlagzeile: „Mit Klaus kann ich nicht.“  (Pflicht, max. 7 Woerter)
  Rot: nicht                                (optional, Wort aus der Schlagzeile; Satzzeichen dahinter werden mit rot)
  Teaser: Wer kann bei euch mit wem …       (Pflicht, max. 90 Zeichen)
  ## Folien
  1. …                                      (2–5 nummerierte Folien, frei)
  ## Endfolie
  Frage: Welche Paarungen laufen bei euch?  (Pflicht, max. 6 Woerter)
  Rot: euch                                 (optional, muss in der Frage vorkommen)
  Schick das: deinem Doppelpartner          (Pflicht, max. 30 Zeichen)

Fest und nicht ausfuellbar: Logo, Seitenzahl, „Wischen →“, Button „Link in Bio“, Datenstand (setzt Claude).

Im Chat-Modus stehen die Felder direkt in der Spec ("deck"/"end", siehe CLAUDE.md); render.py prueft sie mit check().
Pruefen einer Spec:  python3 _kit/felder.py _kit/specs/<slug>.json
Alte Prompt-Datei:   python3 _kit/felder.py 6.md [--json]
"""
import json, re, sys

THEMEN = ["Neu auf der Vereinsseite!", "Neues Feature", "Kurz erklärt", "Neu berechnet", "Die Rangliste", "Release"]


def section(text, name):
    m = re.search(r"^#\s+" + name + r"\s*$(.*?)(?=^#\s|\Z)", text, re.S | re.M | re.I)
    return m.group(1) if m else None


def sub(block, name):
    m = re.search(r"^##\s+" + name + r"\s*$(.*?)(?=^##?\s|\Z)", block, re.S | re.M | re.I)
    return m.group(1) if m else None


def fields(block):
    out = {}
    for line in (block or "").splitlines():
        m = re.match(r"^\s*([A-Za-zÄÖÜäöüß ]+?)\s*:\s*(.+?)\s*$", line)
        if m:
            out[m.group(1).strip().lower()] = m.group(2).strip()
    return out


def accent(text, rot, where, errors):
    if not rot:
        return text
    i = text.find(rot)
    if i < 0:
        errors.append(f"{where}: Rot „{rot}“ kommt im Text nicht vor")
        return text
    j = i + len(rot)
    while j < len(text) and text[j] in ".?!":   # Satzzeichen direkt dahinter mit einfaerben
        j += 1
    return text[:i] + "*" + text[i:j] + "*" + text[j:]


def check(D, E, n_folien=None, ausnahmen=()):
    """Prueft die festen Felder (D = Deckfolie, E = Endfolie, Schluessel klein: thema, schlagzeile, rot,
    teaser / frage, rot, schick das) und baut daraus Deck- und Endfolie. Gibt (cover, cta, errors, notes)."""
    errors, notes = [], []
    aus = {a.lower() for a in (ausnahmen or ())}
    D = {k.lower(): (v or "").strip() for k, v in (D or {}).items()}
    E = {k.lower(): (v or "").strip() for k, v in (E or {}).items()}
    def need(F, key, label, where):
        if not F.get(key):
            errors.append(f"{where}: Feld „{label}“ fehlt")
        return F.get(key, "")
    reelhook = D.get("stil") == "reel"   # Deckfolie wie der Reel-Hook (Zahl + Kugeln), ohne Pill und Teaser – auf Chris' Wunsch
    thema = D.get("thema", "") if reelhook else need(D, "thema", "Thema", "Deckfolie")
    head = need(D, "schlagzeile", "Schlagzeile", "Deckfolie")
    teaser = D.get("teaser", "") if reelhook else need(D, "teaser", "Teaser", "Deckfolie")
    if reelhook: notes.append("Deckfolie im Reel-Stil ohne Thema-Pill und Teaser – vom Nutzer ausdrücklich gewünscht")
    gruss = E.get("gruss", "")   # Sonder-Endfolie: nur Baum + Gruss (auf Chris' ausdruecklichen Wunsch, ohne Frage/CTA)
    frage = "" if gruss else need(E, "frage", "Frage", "Endfolie")
    send = "" if gruss else need(E, "schick das", "Schick das", "Endfolie")
    def limit(name, bad, msg):
        if bad:
            (notes if name in aus else errors).append(msg + (" – vom Nutzer ausdrücklich freigegeben" if name in aus else ""))
    limit("thema", len(thema) > 30, f"Thema zu lang ({len(thema)} Zeichen, max. 30)")
    limit("schlagzeile", len(head.split()) > 7, f"Schlagzeile zu lang ({len(head.split())} Wörter, max. 7)")
    limit("teaser", len(teaser) > 90, f"Teaser zu lang ({len(teaser)} Zeichen, max. 90)")
    limit("frage", len(frage.split()) > 6, f"Frage zu lang ({len(frage.split())} Wörter, max. 6)")
    limit("schick das", len(send) > 30, f"„Schick das“ zu lang ({len(send)} Zeichen, max. 30)")
    if n_folien is not None and not 2 <= n_folien <= 5: errors.append(f"Folien: {n_folien} statt 2–5")
    if thema and thema not in THEMEN: notes.append(f"Thema „{thema}“ steht nicht in der Empfehlungsliste")
    cover = {"type": "cover", "thema": thema, "headline": accent(head, D.get("rot"), "Deckfolie", errors), "teaser": teaser}
    if D.get("bild"): cover["bild"] = D["bild"]   # visueller Hook: Folien-Baustein aus carousel.scripts unter dem Teaser
    if reelhook: cover = {"type": "cover", "reelhook": True, "delta": D.get("zahl", ""), "headline": cover["headline"]}
    s = send.rstrip(". ")
    pre, _, last = s.rpartition(" ")   # letztes Wort fett
    s = (pre + " " if pre else "") + "**" + last
    cta = {"type": "cta", "headline": accent(frage, E.get("rot"), "Endfolie", errors), "send": f"Schick das {s}.**", "cta": "Link in Bio"}
    if gruss:
        notes.append("Endfolie als Weihnachtsgruss ohne Frage und ohne CTA – vom Nutzer ausdrücklich gewünscht")
        cta = {"type": "gruss", "gruss": gruss, "sig": E.get("sig", "")}
    return cover, cta, errors, notes


def parse(path):
    """Alte Prompt-Dateien (N.md mit # Karussell) lesen – fuer den Chat-Modus nicht mehr noetig."""
    text = open(path, encoding="utf-8").read()
    k = section(text, "Karussell")
    if k is None:
        return None, None, ["Kapitel # Karussell fehlt"], []
    d, f, e = sub(k, "Deckfolie"), sub(k, "Folien"), sub(k, "Endfolie")
    missing = [f"Abschnitt {name} fehlt" for name, blk in (("## Deckfolie", d), ("## Folien", f), ("## Endfolie", e)) if blk is None]
    n = len(re.findall(r"^\s*\d+\.\s+\S", f or "", re.M)) if f is not None else None
    cover, cta, errors, notes = check(fields(d), fields(e), n)
    return cover, cta, missing + errors, notes


if __name__ == "__main__":
    if sys.argv[1].endswith(".json"):
        c = json.load(open(sys.argv[1], encoding="utf-8"))["carousel"]
        mid = [x for x in c.get("slides", []) if x.get("type") not in ("cover", "cta")]
        cover, cta, errors, notes = check(c.get("deck"), c.get("end"), len(mid), c.get("ausnahmen", []))
    else:
        cover, cta, errors, notes = parse(sys.argv[1])
    for x in notes: print("Hinweis:", x)
    for x in errors: print("FEHLER:", x)
    if "--json" in sys.argv and not errors:
        print(json.dumps({"cover": cover, "cta": cta}, ensure_ascii=False, indent=1))
    sys.exit(1 if errors else 0)
