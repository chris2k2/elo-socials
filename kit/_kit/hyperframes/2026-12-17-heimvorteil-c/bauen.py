"""Heimvorteil: Gleicher Sieg, auswaerts mehr ELO-Punkte, fair? -> 53 % -> was ELO ist -> daheim hoeher eingestuft, also mehr erwartet -> +21 neben +26 -> eigenes Profil.
Aufruf durch hf.py: python3 bauen.py <Ziel index.html>
Zahlen: 53 % (53,3 % von 1,7 Mio. Ligaspielen seit 2015, eigene Datenbank, Stand 17.12.2026);
28 bis 37 = elo-rating HomeAdvantage.java, ab Regionalliga abwaerts, nur Ligaspiele, nur fuer dieses Spiel;
1591, +21 / +26 und "3 bis 5" = /rating-algorithmus, Abschnitt Heimvorteil (1591 gegen 1562, 2:0, einmal daheim, einmal auswaerts);
Balken in Szene 4b: rund 55 % bei gleicher Staerke und 37 Punkten, ohne Zahl gezeigt."""
import json, os, sys
K = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
SPEC = json.load(open(K + 'specs/2026-12-17-heimvorteil-c.json', encoding='utf-8'))
D = [s['dur'] for s in SPEC['reel']['scenes']]
ST = [round(sum(D[:i]), 2) for i in range(len(D))]; END = round(sum(D), 2)
line = lambda *t: ''.join(f'<span class="ln"><span class="li">{x}</span></span>' for x in t)
sec = lambda i, body: f'<section class="scene clip" id="s{i+1}" data-start="{ST[i]:g}" data-duration="{D[i]:g}" data-track-index="1">{body}</section>'
FEDER = '<path d="M2.5 4.2L5.6 1l3.2 3.2L12 1l3.2 3.2L18.4 1l3.1 3.2L15.6 15H8.4z"/><path d="M8.3 16.6h7.4a3.7 4.6 0 0 1-7.4 0z"/>'
flieger = lambda id: f'<svg class="b" id="{id}" style="left:0;top:0;fill:var(--red)" width="88" height="88" viewBox="0 0 24 24">{FEDER}</svg>'
SAITEN = ''.join(f'<path d="M{x} 8V102"/>' for x in range(20, 90, 12)) + ''.join(f'<path d="M12 {y}H88"/>' for y in range(18, 100, 12))
def racket(id, x, y, f='var(--navy)'):   # 100x180, steht auf seinem Griff
    return (f'<svg class="b" id="{id}" style="left:{x}px;top:{y}px" width="100" height="180" viewBox="0 0 100 180"><defs><clipPath id="{id}c"><ellipse cx="50" cy="55" rx="38" ry="48"/></clipPath></defs>'
            f'<g clip-path="url(#{id}c)" stroke="#C9C9D6" stroke-width="2.5">{SAITEN}</g><ellipse cx="50" cy="55" rx="38" ry="48" fill="none" stroke="{f}" stroke-width="8"/>'
            f'<path d="M50 103V138" stroke="{f}" stroke-width="7"/><rect x="42" y="134" width="16" height="46" rx="5" fill="{f}"/></svg>')
def netz(id, x, boden, h):
    m = ''.join(f'<path d="M{x_} 6V{h*.62:.0f}"/>' for x_ in range(8, 60, 11)) + ''.join(f'<path d="M4 {y}H56"/>' for y in range(18, int(h*.62), 13))
    return f'<svg class="b" id="{id}" style="left:{x-30}px;top:{boden-h}px" width="60" height="{h}" viewBox="0 0 60 {h}"><g stroke="#C9C9D6" stroke-width="3">{m}</g><path d="M2 5H58" stroke="var(--red)" stroke-width="9"/><path d="M30 5V{h}" stroke="var(--navy)" stroke-width="7"/></svg>'
haus = lambda g: f'<svg width="{g}" height="{g}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6L1.6 11.8h3V21h5.6v-6h3.6v6h5.6v-9.2h3z"/></svg>'
bus = lambda g: f'<svg width="{g}" height="{g}" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M3 5h16.2a2 2 0 0 1 2 1.6L22.5 13v4.6h-2.3a2.6 2.6 0 0 1-5.2 0H9a2.6 2.6 0 0 1-5.2 0H1.5V6.5A1.5 1.5 0 0 1 3 5zM3.5 7.2v4.2h4.2V7.2zM9.4 7.2v4.2h4.2V7.2zM15.3 7.2v4.2h4.9l-.9-4.2z"/></svg>'
C = 54
grid = ''.join(f'<svg class="b g {"r" if i < 53 else ""} {"x" if 50 <= i < 53 else ""}" style="left:{i%10*C}px;top:{i//10*C + (26 if i >= 50 else 0)}px" width="46" height="46" viewBox="0 0 24 24">{FEDER}</svg>' for i in range(100))
KF = 14   # Pixel je ELO-Punkt in Szene 5
B = 860   # Bodenlinie
boden = f'<div style="position:absolute;left:0;top:{B}px;width:888px;height:8px;border-radius:4px;background:var(--navy)"></div>'
CROP = 888 / 508   # Profilzeile: rechter Teil (Pixel 730 bis 1248 des Screenshots), rund 2,4x so gross wie in v4
html = f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=1080, height=1920"><title>Reel</title>
<script src="assets/gsap.min.js"></script><link rel="stylesheet" href="elo.css"><link rel="stylesheet" href="elo-hf.css">
<style>
.b{{position:absolute;overflow:visible}}.g{{fill:#C9C9D6}}
.h{{position:absolute;left:0;line-height:1;white-space:nowrap}}
.txt{{position:absolute;left:0;width:888px;font-weight:600;line-height:1.3}}
.mu{{color:var(--muted)}}
.ph{{position:absolute;left:0;top:0;width:888px;height:1000px}}
.tafel{{position:absolute;display:flex;align-items:center;justify-content:center;gap:24px;border-radius:24px;color:#fff;line-height:1}}
.balken{{position:absolute;width:350px;border-radius:20px 20px 0 0;color:#fff;transform-origin:50% 100%}}
.fuss{{position:absolute;width:350px;top:{B-150}px;text-align:center;color:#fff;font-size:50px;line-height:1.1}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END:g}" data-width="1080" data-height="1920" data-fps="30">
<div class="circ" id="circle"></div>
<div id="header"><img src="assets/logo.png" alt=""><div class="wm">Badminton <span class="acc">ELO</span></div></div>
<div id="prog"><div></div></div>
{sec(0, f"""<div class="bc h" style="top:-10px;font-size:108px">POV: Du gewinnst.</div><div class="bc acc h" style="top:112px;font-size:136px">In deren Halle.</div>
<svg class="b" id="halle" style="left:0;top:330px" width="888" height="610" viewBox="0 0 888 610">
<rect x="0" y="0" width="888" height="610" rx="24" fill="#000033"/>
<svg x="124" y="34" width="640" height="576" viewBox="0 0 640 576"><rect width="640" height="576" fill="#F4F4F8"/>
<path d="M0 250H640" stroke="#C9C9D6" stroke-width="4"/><path d="M178 262H462L616 576H24z" fill="#3F7D5A"/>
<g stroke="#fff" stroke-width="5" fill="none"><path d="M178 262H462L616 576H24z"/><path d="M320 262V330M320 440V576M150 320H490M70 480H570"/></g>
<g stroke="#000033" stroke-width="6"><path d="M108 300V392M532 300V392"/></g><g stroke="#8A8AA0" stroke-width="2" fill="none"><path d="M108 322H532M108 344H532M108 366H532"/></g><path d="M108 302H532" stroke="#fff" stroke-width="10"/></svg>
<path d="M124 34L20 8V610H124z" fill="#BD2650"/><circle cx="96" cy="340" r="11" fill="#fff"/></svg>
<div class="tafel bc" id="heim" style="left:300px;top:366px;width:300px;height:96px;background:var(--navy);font-size:58px;gap:18px">{haus(60)}Heim 0</div>
<div class="tafel bc" id="gast" style="left:300px;top:474px;width:300px;height:96px;background:var(--red);font-size:58px;gap:18px">{bus(64)}Du 2</div>
{racket('ha', 610, 742, '#000033')}{flieger('hf')}""")}
{sec(1, f"""<div class="bc ti" style="font-size:146px;line-height:.95">{line('Heimstärke', '<span class="acc">ist real.</span>')}</div>
<div id="grid" style="position:absolute;left:0;top:326px;width:540px;height:566px">{grid}</div>
<div id="half" style="position:absolute;left:0;top:{326+5*C+6}px;width:532px;border-top:6px dashed var(--navy)"></div>
<div class="bc" id="ht" style="position:absolute;left:560px;top:{326+5*C-22}px;font-size:46px">Hälfte</div>
<div id="proz" style="position:absolute;left:560px;top:320px"><div class="zahl" style="font-size:150px;white-space:nowrap"><span id="n53">0</span> %</div><div class="bc acc" style="font-size:46px;line-height:1.05">gewinnt das<br>Heimteam</div></div>
<div class="txt mu" id="q1" style="top:908px;font-size:46px">1,7 Mio. Ligaspiele</div>""")}
{sec(2, f"""<div class="bc ti" style="font-size:146px;line-height:.98">{line('ELO ist deine', '<span class="acc">Spielstärke.</span>')}</div>
<div class="tafel" id="kasten" style="left:139px;top:440px;width:610px;height:300px;background:var(--navy)"><span class="zahl" id="n1591" style="font-size:250px;color:#fff">1500</span></div>
{''.join(flieger('e%d' % i) for i in range(4))}
<div class="txt" id="aus" style="top:786px;left:139px;width:610px;text-align:center;font-size:54px">Aus deinen Spielen</div>""")}
{sec(3, f"""<div class="ph" id="pa"><div class="bc ti" style="font-size:112px;line-height:1">{line('Daheim höher', 'eingestuft:')}</div><div class="bc h" id="z37" style="top:226px;font-size:122px;transform-origin:0 100%">28 bis 37 Punkte</div>
<div id="lin0" style="position:absolute;left:0;top:{B-132}px;width:810px;border-top:5px dashed #B9B9CC"></div>
<div class="tafel bc" style="left:0;top:{B-130}px;width:380px;height:130px;background:var(--navy);font-size:50px;gap:18px">Dein ELO<span style="font-size:76px">1591</span></div>
<svg class="b" id="pfeil" style="left:392px;top:{B-270}px" width="60" height="140" viewBox="0 0 60 140" fill="none" stroke="var(--red)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M30 130V12"/><path d="M8 34L30 12l22 22"/></svg>
<div id="heb" style="position:absolute;left:0;top:0;width:888px;height:1000px"><div id="rh">{racket('ra', 585, B-310)}</div><div class="tafel bc" style="left:460px;top:{B-130}px;width:350px;height:130px;background:var(--circle);border:6px dashed var(--red);color:var(--red);font-size:62px">{haus(74)}Daheim</div></div></div>
<div class="ph" id="pb"><div class="bc" style="font-size:138px;line-height:.98;white-space:nowrap">ELO erwartet<br>daheim <span class="acc">mehr.</span></div>
<div id="gb" style="position:absolute;left:0;top:{B-170}px;width:888px;height:170px;border-radius:24px;background:#C9C9D6;overflow:hidden"><div id="du" style="position:absolute;left:0;top:0;width:444px;height:170px;background:var(--navy)"></div></div>
<div class="bc" style="position:absolute;left:130px;top:{B-124}px;font-size:84px;line-height:1;color:#fff">Du</div><div class="bc" style="position:absolute;left:574px;top:{B-124}px;font-size:84px;line-height:1">Gegner</div>
<div style="position:absolute;left:441px;top:{B-170}px;height:170px;border-left:6px dashed #fff"></div>
{racket('rc', 128, B-350)}{racket('rd', 660, B-350)}{netz('n4', 444, B-170, 190)}{flieger('f4')}</div>
{boden}<div class="txt" id="cb" style="top:884px;font-size:46px;line-height:1.25">Nur für dieses Ligaspiel<br><span class="mu" style="font-size:42px">ab Regionalliga abwärts</span></div>""")}
{sec(4, f"""<div class="bc ph" id="t5a" style="font-size:140px;line-height:1;white-space:nowrap">Gleicher Sieg:</div><div class="bc ph" id="t5b" style="font-size:140px;line-height:.98;white-space:nowrap">Schwerer,<br><span class="acc">also fair.</span></div>
<div class="balken" id="b21" style="left:20px;top:{B-21*KF}px;height:{21*KF}px;background:var(--navy)"></div><div class="balken" id="b26" style="left:430px;top:{B-26*KF}px;height:{26*KF}px;background:var(--red)"></div>
<div class="fuss bc" style="left:20px">{haus(76)}<br>Heimsieg</div><div class="fuss bc" id="f26" style="left:430px">{bus(80)}<br>Auswärtssieg</div>
<div id="d5l" style="position:absolute;left:370px;top:{B-21*KF-3}px;width:410px;height:6px;background:repeating-linear-gradient(90deg,#B9B9CC 0 16px,transparent 16px 28px)"></div>
<div class="bc" id="d5" style="position:absolute;left:430px;width:350px;text-align:center;top:{B-26*KF+3}px;font-size:66px;line-height:1;color:#fff">+5</div>
<div class="zahl" id="z21" style="position:absolute;left:20px;width:350px;text-align:center;top:{B-21*KF-176}px;font-size:190px;color:var(--navy)">+21</div><div class="zahl" id="z26" style="position:absolute;left:430px;width:350px;text-align:center;top:{B-26*KF-176}px;font-size:190px">+26</div>
{boden}<div class="txt" id="cc" style="top:884px;font-size:46px;line-height:1.25">Echtes Beispiel: 1591 gegen 1562<br><span class="mu" style="font-size:42px">Üblich: 3 bis 5 Punkte Unterschied</span></div>""")}
{sec(5, f"""<div class="bc ti" style="font-size:102px;line-height:1.05">{line('Was brachte', 'dein <span class="acc">letzter Sieg?</span>')}</div>
<div id="prof" style="position:absolute;left:0;top:266px;width:888px;height:410px;border:4px solid var(--border);border-radius:32px;overflow:hidden;background:#fff"><img src="screens/heim-profil-spiel.png" alt="" style="position:absolute;left:{-730*CROP-4:.0f}px;top:{-46*CROP:.0f}px;width:{1248*CROP:.0f}px">
<div class="bc" style="position:absolute;left:36px;top:36px;font-size:50px;line-height:1;padding:16px 26px;border-radius:14px;background:var(--navy);color:#fff">Beispiel</div></div>
<div id="ring" style="position:absolute;left:466px;top:294px;width:366px;height:132px;border:9px solid var(--red);border-radius:28px"></div>
<div style="position:absolute;left:0;top:722px"><span id="pill" class="pill bc" style="font-size:44px" data-layout-allow-overflow>Findet es heraus: Link in Bio <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg><i class="sheen"></i></span></div>
<div class="h" id="dom" style="top:872px;font-size:72px;font-family:var(--display);font-weight:700">badminton-elo.de</div>""")}
<div class="circ" id="wipe"></div>
</div>
<script src="elo-hf.js"></script>
<script>
const tl = gsap.timeline({{paused: true}}), [S1,S2,S3,S4,S5,S6] = {json.dumps(ST)}, END = {END};
EHF.rahmen(tl, [S2,S3,S4,S5,S6]);
// Fortschritt laeuft bis zum letzten Bild (nur hier, elo-hf.js bleibt wie sie ist)
tl.killTweensOf('#prog div'); tl.fromTo('#prog div', {{scaleX: 0}}, {{scaleX: 1, duration: END, ease: 'none'}}, 0);
const flug = (el, x0, y0, x1, y1, hoehe, t, d) => {{
  const top = Math.min(y0, y1) - hoehe, a = Math.sqrt(y0 - top), b = Math.sqrt(y1 - top), u = d * a / (a + b), r = x1 > x0 ? 1 : -1;
  tl.fromTo(el, {{x: x0 - 44}}, {{x: x1 - 44, duration: d, ease: 'none', immediateRender: false}}, t);
  tl.fromTo(el, {{y: y0 - 44}}, {{y: top - 44, duration: u, ease: 'power1.out', immediateRender: false}}, t).fromTo(el, {{y: top - 44}}, {{y: y1 - 44, duration: d - u, ease: 'power1.in', immediateRender: false}}, t + u);
  tl.fromTo(el, {{rotation: -135 * r}}, {{rotation: -35 * r, duration: d, ease: 'none', transformOrigin: '50% 50%', immediateRender: false}}, t);
}};
const schlag = (el, r, t) => tl.fromTo(el, {{rotation: 0}}, {{rotation: 24 * r, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: '50% 100%', immediateRender: false}}, t - .06);
const pop = (el, t) => {{ tl.set(el, {{opacity: 0}}, 0).set(el, {{opacity: 1}}, t).fromTo(el, {{scale: .6}}, {{scale: 1, duration: .4, ease: 'back.out(2)', immediateRender: false}}, t); }};
const zeig = (el, a, b) => {{ gsap.set(el, {{visibility: a ? 'hidden' : 'visible'}}); if (a) tl.set(el, {{visibility: 'visible'}}, a); if (b) tl.set(el, {{visibility: 'hidden'}}, b); }};
// 1 Hook: POV through the door, the shuttle lands on their court, then the score jumps
gsap.set('#hf', {{x: 700 - 44, y: 760 - 44, rotation: -135, transformOrigin: '50% 50%'}});
schlag('#ha', -1, .25); flug('#hf', 700, 760, 330, 870, 250, .25, 1.0);
tl.fromTo('#gast', {{scale: 1}}, {{scale: 1.14, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false}}, 1.3);
tl.to('#heim', {{opacity: .55, duration: .3}}, 1.9);
// 2 Beleg
EHF.zeilen(tl, '#s2', S2); EHF.rein(tl, '#grid,#q1', S2 + .15, .05);
tl.fromTo('#half', {{scaleX: 0, transformOrigin: '0 50%'}}, {{scaleX: 1, duration: .3, ease: 'power2.out'}}, S2 + .4); EHF.rein(tl, '#ht,#proz', S2 + .45, .05);
EHF.zaehlen(tl, '#n53', 0, 53, S2 + .7, 1.2); tl.to('.r', {{fill: '#BD2650', duration: .1, stagger: .021}}, S2 + .7);
tl.to('.x', {{y: 14, scale: 1.25, transformOrigin: '50% 50%', duration: .22, stagger: .1, yoyo: true, repeat: 3, ease: 'sine.inOut'}}, S2 + 2.3);
// 3 ELO: Spiele fliegen in die Zahl, sie waechst mit
EHF.zeilen(tl, '#s3', S3); EHF.rein(tl, '#kasten,#aus', S3 + .15, .05); const nz = {{v: 1500}}; tl.fromTo(nz, {{v: 1500}}, {{v: 1591, duration: 1.4, ease: 'power2.out', onUpdate: () => {{ document.querySelector('#n1591').textContent = Math.round(nz.v); }}}}, S3 + .85);
[0, 1, 2, 3].forEach(i => {{ const e = '#e' + i, t = S3 + .45 + i * .4; gsap.set(e, {{opacity: 0}}); tl.set(e, {{opacity: 1}}, t); flug(e, 20, 800 - i * 20, 190, 470, 60, t, .4); tl.set(e, {{opacity: 0}}, t + .4); tl.fromTo('#kasten', {{scale: 1}}, {{scale: 1.03, duration: .08, yoyo: true, repeat: 1, immediateRender: false}}, t + .38); }});
// 4a Einstufung: das eigene ELO bleibt stehen, die Einstufung fuer dieses Spiel hebt ab. 4b: also mehr erwartet, die eigene Feldhaelfte waechst
const Q = S4 + 5.2, H = -140;
EHF.zeilen(tl, '#s4', S4); EHF.rein(tl, '#cb', S4 + .2); zeig('#pa', 0, Q); zeig('#pb', Q);
pop('#z37', S4 + .75); tl.to('#heb', {{y: H, duration: .7, ease: 'back.out(1.3)'}}, S4 + .85); tl.fromTo('#pfeil', {{scaleY: 0, transformOrigin: '50% 100%'}}, {{scaleY: 1, duration: .6, ease: 'power2.out'}}, S4 + .9);
gsap.set('#f4', {{x: 200 - 44, y: 520 - 44, rotation: -135, transformOrigin: '50% 50%'}});
tl.fromTo('#du', {{width: 444}}, {{width: 488, duration: .6, ease: 'power2.inOut'}}, Q + .55).fromTo('#n4', {{x: 0}}, {{x: 44, duration: .6, ease: 'power2.inOut'}}, Q + .55);
schlag('#rc', 1, Q + 1.3); flug('#f4', 200, 520, 640, 640, 70, Q + 1.3, .65);
// 5 Beide Siege nebeneinander, Balken im Verhaeltnis 21 zu 26
const F = S5 + 3.95; zeig('#t5a', 0, F); zeig('#t5b', F);
const saeule = (b, z, t, v) => {{ tl.fromTo(b, {{scaleY: v}}, {{scaleY: 1, duration: .5, ease: 'power3.out'}}, t); pop(z, t + .25); }};
saeule('#b21', '#z21', S5 + 1.05, .55); saeule('#b26', '#z26', S5 + 2.7, .55 * 21 / 26); EHF.rein(tl, '#cc', S5 + .2);
tl.fromTo('#d5l', {{scaleX: 0, transformOrigin: '0 50%'}}, {{scaleX: 1, duration: .35, ease: 'power2.out'}}, F - .25); pop('#d5', F);
// 6 Schluss: echte Spielzeile aus dem Profil (Beispieldaten), rechter Teil gross
EHF.zeilen(tl, '#s6', S6); EHF.rein(tl, '#prof', S6 + .15); tl.fromTo('#ring', {{opacity: 0, scale: 1.4}}, {{opacity: 1, scale: 1, duration: .35, ease: 'power3.out'}}, S6 + 1.0); EHF.knopf(tl, '#pill', S6 + .45); EHF.rein(tl, '#dom', S6 + .6);
window.__timelines = window.__timelines || {{}}; window.__timelines['main'] = tl; tl.seek(0);
</script></body></html>'''
open(sys.argv[1], 'w', encoding='utf-8').write(html)
