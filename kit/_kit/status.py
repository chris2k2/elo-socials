"""Zeigt, welche Prompt-Dateien (0.md, 1.md, ...) neu erzeugt werden muessen.

Aufruf:  python3 _kit/status.py <arbeitsordner> [N ...]   (nur diese Prompt-Nummern pruefen)
         python3 _kit/status.py <arbeitsordner> --mark N  (nach erfolgreichem Rendern)

Faellig ist eine Datei, wenn sich der Text unter "# Karussell" oder "# Reel" seit dem
letzten Rendern geaendert hat oder sie neu ist. Es gibt keine Versionen: output/ wird ueberschrieben.
Der Stand liegt in _kit/state.json: {"2": {"hash": "..."}}.
"""
import hashlib, json, os, re, sys


def chapters(text):
    """Zerlegt eine Prompt-Datei in ihre Kapitel (# Karussell, # Reel)."""
    out, cur = {}, None
    for line in text.splitlines():
        m = re.match(r"^#\s+(.+?)\s*$", line)
        if m:
            cur = m.group(1).strip().lower()
            out[cur] = []
        elif cur:
            out[cur].append(line)
    return {k: "\n".join(v).strip() for k, v in out.items()}


def prompt_hash(ch):
    body = "POST:" + ch.get("karussell", ch.get("post", "")) + "\nREEL:" + ch.get("reel", "")
    body = re.sub(r"\s+", " ", body).strip()
    return hashlib.sha256(body.encode("utf-8")).hexdigest()[:12]


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    state_path = os.path.join(root, "_kit", "state.json")
    state = json.load(open(state_path, encoding="utf-8")) if os.path.exists(state_path) else {}

    if len(sys.argv) >= 4 and sys.argv[2] == "--mark":
        n = sys.argv[3].removesuffix(".md")
        ch = chapters(open(os.path.join(root, f"{n}.md"), encoding="utf-8").read())
        state[n] = {"hash": prompt_hash(ch)}
        json.dump(state, open(state_path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
        print(f"{n}.md gespeichert")
        return

    only = [x.removesuffix(".md") for x in sys.argv[2:]]
    files = sorted((f for f in os.listdir(root) if re.fullmatch(r"\d+\.md", f)), key=lambda f: int(f[:-3]))
    if only:
        for n in [n for n in only if f"{n}.md" not in files]:
            print(f"{n}.md: FEHLT – Datei gibt es nicht")
        files = [f for f in files if f[:-3] in only]
    if not files:
        print("Keine Prompt-Dateien (0.md, 1.md, ...) gefunden.")
    for f in files:
        n = f[:-3]
        ch = chapters(open(os.path.join(root, f), encoding="utf-8").read())
        problems = [c for c in ("karussell", "reel") if not ch.get(c)]
        if not problems:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            import felder
            _, _, ferr, _ = felder.parse(os.path.join(root, f))
            problems += ferr
        st = state.get(n)
        if problems:
            print(f"{f}: UNVOLLSTAENDIG – " + "; ".join(p if " " in p else "Kapitel # " + p.title() + " fehlt/leer" for p in problems))
        elif not st:
            print(f"{f}: NEU")
        elif st["hash"] != prompt_hash(ch):
            print(f"{f}: GEAENDERT")
        else:
            print(f"{f}: aktuell" + (" – auf Wunsch trotzdem neu" if only else ""))


if __name__ == "__main__":
    main()
