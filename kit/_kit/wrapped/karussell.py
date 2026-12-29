"""Wrapped-Karussell (eigener Look nur für den Jahresrückblick). Aufruf: python3 karussell.py <spec.json> <ausgabeordner>
Liest carousel.wrapped aus der Spec und rendert 1.png … als 2160x2700."""
import json, os, sys, re, html
from playwright.sync_api import sync_playwright
KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = dict(plum='#1B0A2E', lime='#CBF266', pink='#FF6FB5', blue='#2F48F5', orange='#FF7A2F', cream='#FFF1DC')
LOOK = dict(deck=('plum','cream','lime','pink'), zahlen=('lime','plum','plum','pink'), spitze=('pink','plum','plum','lime'),
            drei=('orange','plum','plum','cream'), match=('plum','cream','lime','pink'), satz=('blue','cream','lime','pink'),
            ende=('lime','plum','pink','pink'))
def md(s, acc):
    s = html.escape(s.replace(' %', '\u00a0%')).replace('\n', '<br>')
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    return re.sub(r'\*(.+?)\*', rf'<span style="color:{acc}">\1</span>', s)
def card(f, acc):
    wb = f.get('winner') == 'b'
    sets = ''.join(f'''<div style="flex:1;border-radius:24px;padding:18px 0;text-align:center;background:{C['lime'] if k == len(f['sets'])-1 else 'rgba(27,10,46,.06)'}">
      <div class="blk" style="font-size:{f.get('setSize',80)}px">{a}</div><div style="height:4px;margin:8px 26px;background:{C['plum']};opacity:.15"></div><div class="blk" style="font-size:{f.get('setSize',80)}px">{b}</div></div>'''
                   for k, (a, b) in enumerate(f['sets']))
    return f'''<div style="margin-top:34px;background:{C['cream']};color:{C['plum']};border-radius:40px;padding:38px">
      <div class="lab" style="font-size:30px;opacity:.7">{html.escape(f['event'])}</div>
      <div style="display:grid;grid-template-columns:1fr 100px;gap:10px;margin-top:24px">
        <div class="lab" style="font-size:40px;opacity:{.55 if wb else 1}">{html.escape(f['a'])}</div><div class="lab" style="font-size:32px;text-align:right">{'' if wb else 'Sieg'}</div>
        <div class="lab" style="font-size:40px;opacity:{1 if wb else .55}">{html.escape(f['b'])}</div><div class="lab" style="font-size:32px;text-align:right">{'Sieg' if wb else ''}</div></div>
      <div style="display:flex;gap:18px;margin-top:30px">{sets}</div></div>'''
def slide(f, i, n, source):
    bg, fg, acc, deco = (C[x] for x in LOOK[f['look']])
    a2 = deco if acc == fg else acc
    M = lambda s: md(s, a2)
    k = f['kind']; body = ''
    if k == 'deck':
        body = f'''<div style="display:inline-block;background:{a2};color:{bg};border-radius:999px;padding:16px 34px" class="lab"><span style="font-size:40px">{html.escape(f['thema'])}</span></div>
          <div class="blk" style="font-size:{f.get("size",150)}px;margin-top:50px">{M(f["schlagzeile"])}</div>
          <div class="lab" style="font-size:50px;line-height:1.15;margin-top:50px">{M(f['teaser'])}</div>'''
    elif k == 'zahlen':
        body = f'<div class="lab" style="font-size:52px">{M(f["title"])}</div>' + ''.join(
            f'<div style="margin-top:34px"><div class="blk" style="font-size:{r[2] if len(r)>2 else 130}px">{r[0]}</div><div class="lab" style="font-size:44px;margin-top:4px">{M(r[1])}</div></div>' for r in f['rows'])
    elif k == 'paare':
        body = ''.join(f'''<div style="margin-top:{90 if j else 0}px"><div class="lab" style="font-size:58px;line-height:1.08">{M(b['pre'])}</div>
          <div class="blk" style="font-size:{b.get('size',230)}px;margin-top:8px">{b['big']}</div>
          <div class="lab" style="font-size:50px;line-height:1.12;margin-top:12px">{M(b['post'])}</div></div>''' for j, b in enumerate(f['blocks']))
    elif k == 'drei':
        dots = ''.join(f'<span style="width:130px;height:130px;border-radius:50%;border:9px solid {fg};box-sizing:border-box;background:{fg if j == 3 else "transparent"}"></span>' for j in range(4))
        body = f'''<div class="lab" style="font-size:64px;line-height:1.08">{M(f['l1'])}</div><div style="display:flex;gap:30px;margin-top:50px">{dots}</div>
          <div class="lab" style="font-size:64px;line-height:1.08;margin-top:90px">{M(f['l2'])}</div><div class="blk" style="font-size:150px;margin-top:18px">{M(f['big'])}</div>'''
    elif k == 'match':
        body = (f'<div class="lab" style="font-size:{f.get("preSize",44)}px;line-height:1.12;margin-bottom:34px">{M(f["pre"])}</div>' if f.get('pre') else '') + \
            f'<div class="lab" style="font-size:{f.get("titleSize",58)}px;color:{a2}">{M(f["title"])}</div>' + \
            (f'<div style="margin-top:18px">' + ''.join(f'<div class="lab" style="font-size:{f.get("itemSize",44)}px;line-height:1.16">{M(x)}</div>' for x in f['items']) + '</div>' if f.get('items') else '') + \
            card(f, a2) + f'<div class="lab" style="font-size:48px;line-height:1.12;margin-top:38px">{M(f["sub"])}</div>'
    elif k == 'ende':
        body = f'''<div class="lab" style="font-size:56px">{M(f.get('kicker',''))}</div><div class="blk" style="font-size:150px;margin-top:26px">{M(f['headline'])}</div>
          <div class="lab" style="font-size:56px;margin-top:50px">{M(f['sub'])}</div>
          <div class="lab" style="font-size:66px;font-weight:800;margin-top:90px">{html.escape(f['url'])}</div>
          <div class="lab" style="margin-top:30px;display:inline-flex;gap:18px;background:{C['plum']};color:{C['lime']};border-radius:999px;padding:30px 48px;font-size:44px;font-weight:800">Link in Bio <span>→</span></div>'''
    foot = ''
    if k == 'deck': foot = f'<div class="lab" style="position:absolute;right:70px;bottom:70px;font-size:40px;z-index:3">Wischen →</div>'
    else: foot = f'<div class="lab" style="position:absolute;right:70px;bottom:60px;font-size:24px;opacity:.7;z-index:3">{html.escape(source)}</div>'
    return f'''<div class="sl" style="background:{bg};color:{fg}">
      <div class="shape" style="width:760px;height:760px;right:-330px;top:-260px;background:{deco};opacity:.9"></div>
      <div class="shape" style="width:360px;height:360px;left:-190px;bottom:-200px;background:{a2};opacity:.85"></div>
      <div class="brand"><img src="file://{KIT}/assets/logo.png"><span>Badminton ELO <span style="color:{a2}">Wrapped</span></span></div>
      <div class="lab" style="position:absolute;right:70px;top:76px;font-size:30px;z-index:3;opacity:.8">{i}/{n}</div>
      <div style="position:absolute;left:76px;right:76px;top:{f.get('top', 260)}px;z-index:2">{body}</div>{foot}</div>'''
CSS = f'''@font-face{{font-family:WBlack;src:url(file://{KIT}/assets/archivo-black.woff2)}}
@font-face{{font-family:WGrot;src:url(file://{KIT}/assets/bricolage.woff2);font-weight:200 800}}
body{{margin:0}} .sl{{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:WGrot}}
.blk{{font-family:WBlack;line-height:.92;letter-spacing:-.02em}} .lab{{font-family:WGrot;font-weight:700;letter-spacing:-.01em}}
.shape{{position:absolute;border-radius:50%}} .brand{{position:absolute;left:70px;top:66px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:32px;z-index:3}}
.brand img{{width:54px;height:54px;border-radius:12px}}'''
if __name__ == '__main__':
    spec = json.load(open(sys.argv[1], encoding='utf-8')); w = spec['carousel']['wrapped']; out = sys.argv[2]
    os.makedirs(out, exist_ok=True); sl = w['slides']
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': 1350}, device_scale_factor=2)
        for i, f in enumerate(sl, 1):
            tmp = os.path.join(KIT, 'wrapped', '_folie.html')
            open(tmp, 'w', encoding='utf-8').write(f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{slide(f, i, len(sl), w["source"])}</body></html>')
            pg.goto('file://' + tmp)
            pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
            pg.screenshot(path=os.path.join(out, f'{i}.png')); print('Folie', i)
        b.close(); os.remove(tmp)
