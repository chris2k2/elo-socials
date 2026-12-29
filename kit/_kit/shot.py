"""Echte Screenshots aus elo-frontend (gebautes Angular-Frontend, Daten aus Fixtures).

Aufruf:
  python3 _kit/shot.py --dist <elo-frontend>/dist/webapp/browser \
      --route /elo --selector ".page-head|.card.strength" --out _kit/screens/elo-karte.png \
      [--fixtures _kit/fixtures/<thema>] [--pad 24]   (mehrere Selektoren mit | = gemeinsamer Ausschnitt)
      [--width 1180] [--scale 2] [--wait 1500] [--hide ".cookie,.feedback"] [--invisible ".strength__rank"] [--type "#compare-player1=Name"]

Die Backend-APIs (execute-api.*.amazonaws.com) sind aus der Cloud nicht erreichbar.
Jeder API-Aufruf wird abgefangen: Liegt in --fixtures eine Datei, deren Name (ohne .json)
dem letzten Pfadsegment der URL entspricht (v3/player?id=… -> player.json, v3/ranking?… -> ranking.json,
v3/compare?… -> compare.json), wird sie geliefert, sonst eine leere Antwort ([]). Fixtures folgen den Typen aus elo-frontend/src/app (model-Dateien).
"""
import argparse, functools, http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright


class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_head(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path) or os.path.isdir(path) and not os.path.exists(os.path.join(path, "index.html")):
            self.path = "/index.html"  # Angular-Routing
        return super().send_head()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dist", required=True)
    ap.add_argument("--route", default="/")
    ap.add_argument("--selector")
    ap.add_argument("--out", required=True)
    ap.add_argument("--fixtures", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "fixtures"))
    ap.add_argument("--width", type=int, default=1180)
    ap.add_argument("--height", type=int, default=1400)
    ap.add_argument("--scale", type=float, default=2)
    ap.add_argument("--wait", type=int, default=1500)
    ap.add_argument("--hide", default="")
    ap.add_argument("--pad", type=int, default=24)
    ap.add_argument("--click", default="", help='Nacheinander klicken: "button.ds-pill--front:has-text(\'Damen\')|button.ds-pill:has-text(\'Doppel\')"')
    ap.add_argument("--type", default="", help='Text eintippen vor dem Screenshot: "#feld1=Text|#feld2=Text"')
    ap.add_argument("--show-feedback", action="store_true", help="Feedback-Button (#feedback-root) nicht ausblenden")
    ap.add_argument("--invisible", default="", help="Selektoren unsichtbar machen, Platz bleibt (fuer Vorher/Nachher-Ueberblendungen)")
    a = ap.parse_args()

    handler = functools.partial(SPAHandler, directory=a.dist)
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    fixtures = {}
    if os.path.isdir(a.fixtures):
        for f in os.listdir(a.fixtures):
            if f.endswith(".json"):
                fixtures[f[:-5]] = open(os.path.join(a.fixtures, f), encoding="utf-8").read()
    missing = []

    def api(route):
        url = route.request.url
        seg = url.split("?")[0].rstrip("/").split("/")[-1]
        if "?id=" in url and seg + "-id" in fixtures:   # z. B. clubs/ranking?id=… -> ranking-id.json (Liste: ranking.json)
            seg += "-id"
        for key in fixtures:
            if key == seg:
                return route.fulfill(status=200, content_type="application/json", body=fixtures[key],
                                     headers={"access-control-allow-origin": "*"})
        missing.append(url)
        route.fulfill(status=200, content_type="application/json", body="[]", headers={"access-control-allow-origin": "*"})

    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": a.width, "height": a.height}, device_scale_factor=a.scale, locale="de-DE")
        pg.route("**/*", lambda r: api(r) if "amazonaws.com" in r.request.url or "kinde" in r.request.url
                 else (r.continue_() if r.request.url.startswith(f"http://127.0.0.1:{port}") or "fonts" in r.request.url else r.abort()))
        pg.goto(f"http://127.0.0.1:{port}{a.route}", wait_until="networkidle")
        pg.wait_for_timeout(a.wait)
        for sel in [x for x in a.click.split("|") if x.strip()]:
            pg.locator(sel.strip()).first.click()
            pg.wait_for_timeout(500)
        for pair in [x for x in a.type.split("|") if "=" in x]:
            sel, txt = pair.split("=", 1)
            pg.locator(sel.strip()).first.fill(txt)
            pg.wait_for_timeout(300)
        if a.type or a.click:
            pg.evaluate("document.activeElement && document.activeElement.blur()")
            pg.wait_for_timeout(400)
        hide = [s for s in a.hide.split(",") if s] + ["app-cookie-banner", ".cookie-banner"] + ([] if a.show_feedback else ["#feedback-root"])
        pg.add_style_tag(content=",".join(hide) + "{display:none!important}")
        if a.invisible:
            pg.add_style_tag(content=a.invisible + "{visibility:hidden!important}")
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        if a.selector:
            # mehrere Selektoren (Komma) -> gemeinsamer Ausschnitt, mit Rand
            boxes = [pg.locator(sel.strip()).first.bounding_box() for sel in a.selector.split("|")]
            boxes = [b_ for b_ in boxes if b_]
            if not boxes:
                raise SystemExit("Selektor nicht gefunden: " + a.selector)
            x0 = min(b_["x"] for b_ in boxes) - a.pad; y0 = min(b_["y"] for b_ in boxes) - a.pad
            x1 = max(b_["x"] + b_["width"] for b_ in boxes) + a.pad; y1 = max(b_["y"] + b_["height"] for b_ in boxes) + a.pad
            pg.screenshot(path=a.out, full_page=True, clip={"x": max(0, x0), "y": max(0, y0), "width": x1 - max(0, x0), "height": y1 - max(0, y0)})
        else:
            pg.screenshot(path=a.out, full_page=True)
        b.close()
    srv.shutdown()
    print("Screenshot:", a.out)
    for u in missing:
        print("ohne Fixture:", u)


if __name__ == "__main__":
    main()
