"""Vereinsranking als blaetternde Liste. Daten, Anzahl und Stand kommen aus Fassung A (Spec und custom/vereinsranking-daten.js).
Aufruf durch hf.py: python3 bauen.py <Ziel index.html>"""
import json,os,re,sys,unicodedata,html
from playwright.sync_api import sync_playwright
K=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
raw=open(K+'custom/vereinsranking-daten.js',encoding='utf8').read()
D=json.loads(raw[raw.index('=')+1:].strip().rstrip(';'))
RED,NAVY,MUT='#BD2650','#000037','#6A6A78'
SP=412;X=[18,450];AT=2.8;TAKT=.88;A,B,C,END=19.52,23.92,30.12,34.92
R=[dict(n=re.sub(r'\s*/\s*','/',re.sub(r'/$','',d[0])),r=i+1) for i,d in enumerate(D)]
def key(x):
    x=''.join(c for c in unicodedata.normalize('NFKD',x) if not 0x300<=ord(c)<=0x36f)
    return re.sub(r'^1\.\s*','1. ',x).lower()
S=sorted(R,key=lambda a:key(a['n']))
# Zeilen je Spalte so waehlen, dass die Liste immer auf 19 Seiten passt (Zeiten und Ton bleiben gleich)
N=max(18,-(-len(S)//38)); RH=756/N; Z=2*N
assert N<=21, 'Zu viele Vereine fuer 19 Seiten: Zeiten und Ton anpassen'
pages=[R[:Z]]+[S[i:i+Z] for i in range(0,len(S),Z)]
SA=json.load(open(K+'specs/2026-12-28-vereinsranking.json',encoding='utf8'))['reel']['scenes']
ANZ,CAP=SA[0]['anzahl'],SA[0]['cap']
GR=int(re.search(r"d\.r > (\d+) \? '",open(K+'custom/vereinsranking.js',encoding='utf8').read())[1])
assert str(len(R)) in ANZ and str(len(R)) in CAP, (len(R),ANZ,CAP)
assert len(pages)==20, 'Seitenzahl geaendert: Zeiten und Ton anpassen'
def kurz(x):
    w=x.split(' ')[0]
    return '1.' if w[0].isdigit() else w[0].upper() if len(w)>3 else w
def ab(p):
    a,b=kurz(p[0]['n']),kurz(p[-1]['n']); return a if a==b else f'{a} – {b}'
css=open(K+'elo.css').read()
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--allow-file-access-from-files']);pg=b.new_page();pg.goto('file://'+K+'reel.html')
    W=pg.evaluate("""async ns=>{await document.fonts.load("600 34px 'Barlow Semi Condensed'","Aß");await document.fonts.load("600 34px 'Barlow Semi Condensed'","ő");const c=document.createElement('canvas').getContext('2d');c.font="600 34px 'Barlow Semi Condensed'";return ns.map(n=>c.measureText(n).width)}""",[r['n'] for r in R]);b.close()
w34={r['r']:w for r,w in zip(R,W)}
def row(k,d):
    p=f'{GR}+' if d['r']>GR else str(d['r'])
    f=min(1,(SP-20-(72 if len(p)>3 else 58))/w34[d['r']]);h=max(f,min(1,f/.8))
    return (f'<div class="r" style="left:{X[k//N]-10}px;top:{46+k%N*RH}px"><span style="font-size:{34*h:.2f}px;transform:scaleX({f/h:.4f})">{html.escape(d["n"])}</span><b>{p}</b></div>')
sheets=''.join(f'<div class="sheet" id="p{i}" style="z-index:{40-i}">'+''.join(f'<div class="sp" style="left:{x}px"><span>Verein</span><span>Platz</span></div>' for x in X)+''.join(row(k,d) for k,d in enumerate(p))+'<i class="shade"></i></div>' for i,p in enumerate(pages))
labels=''.join(f'<div class="lab" id="l{i}"><span class="br bc">{ab(p)}</span><span class="gl bc">{"gleich: "+ab(pages[i+1]) if i+1<len(pages) else ""}</span></div>' for i,p in enumerate(pages) if i)
fig=lambda c,n:''.join(f'<svg class="p" width="96" height="120" viewBox="0 0 24 30"><g class="bg"><circle cx="12" cy="7" r="6" fill="{c}"/><path d="M1 30c0-9 4-14 11-14s11 5 11 14z" fill="{c}"/></g></svg>' for _ in range(n))
line=lambda *t:''.join(f'<span class="ln"><span class="li">{x}</span></span>' for x in t)
ar=1.0483870967741935;bx,by,bw,bh=[6*8.84,50.5*8.84*ar,67*8.84,9.5*8.84*ar]
out=f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=1080, height=1920">
<title>Vereinsranking (Hyperframes)</title>
<script src="assets/gsap.min.js"></script>
<style>
{css}
html,body{{width:1080px;height:1920px}}
#root{{width:1080px;height:1920px;position:relative;overflow:hidden;background:#fff;color:var(--navy)}}
.circ{{position:absolute;right:-220px;top:-40px;width:720px;height:720px;border-radius:50%;background:var(--circle)}}
#wipe{{z-index:50;visibility:hidden}}
#header{{position:absolute;left:96px;top:220px;display:flex;align-items:center;gap:22px;z-index:60}}#header img{{width:96px;height:96px}}#header .wm{{font-size:42px}}
#prog{{position:absolute;left:96px;width:888px;top:360px;height:6px;border-radius:3px;background:var(--line);overflow:hidden;z-index:60}}#prog div{{height:100%;background:var(--red);transform-origin:0 50%;transform:scaleX(0)}}
.scene{{position:absolute;left:96px;width:888px;top:440px;height:1200px;z-index:10}}
.ln{{display:block;overflow:hidden;padding:.06em 0;margin:-.06em 0;white-space:nowrap}}.li{{display:block}}
.r{{position:absolute;width:{SP+12}px;height:{RH}px;padding:0 10px;border-radius:9px;display:flex;align-items:center;justify-content:space-between;white-space:nowrap;font-family:var(--display);color:var(--navy)}}
.r span{{font-weight:600;transform-origin:left center;width:0}}.r b{{font-size:34px;font-weight:700;color:var(--red)}}
.sp{{position:absolute;top:8px;width:{SP-8}px;display:flex;justify-content:space-between;font-size:28px;font-weight:600;color:var(--muted)}}
#s1 .top{{position:absolute;left:0;top:0;width:888px;height:206px}}
#h1{{position:absolute;inset:0;white-space:nowrap}}
.lab{{position:absolute;left:0;top:81px;width:888px;height:120px;display:flex;justify-content:space-between;align-items:baseline;visibility:hidden}}
.br{{font-size:112px;line-height:1;color:var(--red);text-transform:none}}.gl{{font-size:46px;color:var(--muted);text-transform:none}}
#pad{{position:absolute;left:0;top:218px;width:888px;height:900px;perspective:7000px;perspective-origin:50% 0;transform-origin:50% 0}}
#bar{{position:absolute;left:0;top:0;width:888px;height:92px;padding:0 24px 0 20px;background:var(--navy);color:#fff;border-radius:24px 24px 0 0;display:flex;justify-content:space-between;align-items:center;font-size:44px;white-space:nowrap;z-index:60}}
#kr{{position:relative;width:360px;height:54px}}#kr span{{position:absolute;right:0;top:0;line-height:54px}}
.sheet{{position:absolute;left:0;top:92px;width:888px;height:{N*RH+52}px;background:#fff;border:2px solid var(--line);border-top:0;border-radius:0 0 24px 24px;transform-origin:50% 0;backface-visibility:hidden}}
.shade{{position:absolute;inset:0;border-radius:0 0 24px 24px;background:linear-gradient(#00003700,#00003718);opacity:0;pointer-events:none}}
.st{{position:absolute;height:60px;background:#fff;border:2px solid #cfcfdb;border-radius:0 0 24px 24px;box-shadow:0 14px 34px rgba(0,0,55,.10)}}
#cap{{position:absolute;left:0;top:1184px;font-size:28px;color:var(--muted)}}
.su{{position:absolute;left:-9px;top:262px;width:906px;height:300px}}.su img{{position:absolute;left:0;top:0;width:906px;clip-path:inset(8px round 34px)}}
#vs{{position:absolute;left:0;top:562px;width:888px;border-radius:24px;border:2px solid var(--line);background:#fff;box-shadow:0 30px 80px rgba(0,0,55,.14);transform-origin:50% 0}}
#vs .cr{{height:574px;overflow:hidden;border-radius:22px}}#vs img{{width:884px;display:block}}
#veil{{position:absolute;inset:0;border-radius:22px;background:#fff;opacity:0}}
#lupe{{position:absolute;left:{bx:.1f}px;top:{by:.1f}px;width:{bw:.1f}px;height:{bh:.1f}px;border-radius:18px;background:#fff url(screens/vereinsseite-neuhofen-rang.png) -{bx:.1f}px -{by:.1f}px/884px auto no-repeat;box-shadow:0 24px 60px rgba(0,0,55,.22);transform-origin:12% 50%;opacity:0}}
#lupe svg{{position:absolute;left:-6px;top:-6px;overflow:visible}}
.box{{position:absolute;left:0;width:888px;padding:26px 34px 32px;border-radius:20px;background:#F1F1F5;transform-origin:50% 100%}}.box .t{{font-size:52px;line-height:1.1;white-space:nowrap}}
.g{{margin-top:20px;display:grid;grid-template-columns:repeat(5,96px);justify-content:space-between;gap:20px 0}}.p{{overflow:visible;opacity:.16}}
#note{{position:absolute;left:0;top:1040px;font-size:40px;font-weight:600;line-height:1.3}}
#s4 .in{{position:absolute;left:0;top:210px;width:888px}}
#pill{{position:relative;overflow:hidden;white-space:nowrap}}#sheen{{position:absolute;top:-20px;bottom:-20px;left:0;width:110px;background:linear-gradient(90deg,#fff0,#ffffff66,#fff0)}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1080" data-height="1920" data-fps="30">
<div class="circ" id="circle"></div>
<div id="header"><img src="assets/logo.png" alt=""><div class="wm">Badminton <span class="acc">ELO</span></div></div>
<div id="prog"><div></div></div>

<section class="scene clip" id="s1" data-start="0" data-duration="{A}" data-track-index="1">
 <div class="top"><div id="h0" class="bc" style="font-size:102px;line-height:.96">{line('Wo steht dein','<span class="acc">Badminton-Verein?</span>')}</div>
 <div id="h1"><div class="bc" style="font-size:73px;line-height:1">{line('Halt an bei <span class="acc">deinem Verein!</span>')}</div>{labels}</div></div>
 <div id="pad"><div class="st" id="st3" style="left:36px;width:816px;top:868px"></div><div class="st" id="st2" style="left:24px;width:840px;top:857px"></div><div class="st" id="st1" style="left:12px;width:864px;top:846px"></div>
 {sheets}<div id="bar" class="bc"><span>Platz nach Spielstärke</span><div id="kr"><span id="k0">Platz 1 bis {Z}</span><span id="k1">{ANZ}</span></div></div></div>
 <div id="cap">{CAP}</div>
</section>

<section class="scene clip" id="s2" data-start="{A}" data-duration="{B-A:.2f}" data-track-index="1">
 <div class="bc ti" style="font-size:82px;line-height:.98">{line('War’s zu schnell?','Such deinen Verein auf','<span class="acc">badminton-elo.de!</span>')}</div>
 <div class="su">{''.join(f'<img id="su{i}" src="screens/vereinssuche-{i}.png" alt="">' for i in range(6))}</div>
 <div style="position:absolute;left:0;top:0;width:888px;height:1200px;perspective:1800px;pointer-events:none"><div id="vs"><div class="cr"><img src="screens/vereinsseite-neuhofen-rang.png" alt=""></div><div id="veil"></div>
 <div id="lupe"><svg width="{bw+12:.1f}" height="{bh+12:.1f}"><rect id="rahmen" x="3" y="3" width="{bw+6:.1f}" height="{bh+6:.1f}" rx="20" fill="none" stroke="{RED}" stroke-width="7" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg></div></div></div>
</section>

<section class="scene clip" id="s3" data-start="{B}" data-duration="{C-B:.2f}" data-track-index="1">
 <div class="bc ti" style="font-size:88px;line-height:.98">{line('Für den Platz zählen','nur <span class="acc">die Besten.</span>','Bist du dabei?')}</div>
 <div class="box" id="ba" style="top:292px"><div class="bc t">Spielstärke der 10 besten Herren</div><div class="g">{fig(NAVY,10)}</div></div>
 <div class="box" id="bb" style="top:724px"><div class="bc t acc">Spielstärke der 5 besten Damen</div><div class="g">{fig(RED,5)}</div></div>
 <div id="note">Davon nehmen wir den Schnitt. Im Mixed<br>zählen die 10 Besten, Damen wie Herren.</div>
</section>

<section class="scene clip" id="s4" data-start="{C}" data-duration="{END-C:.2f}" data-track-index="1"><div class="in">
 <div class="bc ti" style="font-size:122px;line-height:.95">{line('Schick das in','<span class="acc">deine</span>','<span class="acc">Vereinsgruppe!</span>')}</div>
 <div class="bc" id="o1" style="margin-top:44px;font-size:50px;line-height:1.1;color:var(--muted);white-space:nowrap">Wer von euch gehört <span class="acc">zu den Besten?</span></div>
 <div class="bc" id="o2" style="margin-top:56px;font-size:62px;white-space:nowrap">badminton-elo.de, kostenlos</div>
 <div style="margin-top:48px"><span id="pill" class="pill bc" style="display:inline-flex;align-items:center;gap:16px;padding:30px 48px;border-radius:999px;background:var(--red);color:#fff;font-size:46px;letter-spacing:.08em">Verein suchen: Link in Bio <svg id="pf" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg><i id="sheen"></i></span></div>
</div></section>
<div class="circ" id="wipe"></div>
</div>
<script>
const A={A},B={B},C={C},AT={AT},TAKT={TAKT},tl=gsap.timeline({{paused:true}}),q=s=>gsap.utils.toArray(s);
tl.to('#prog div',{{scaleX:1,duration:C,ease:'none'}},0);
tl.to('#circle',{{scale:1.06,duration:3.5,repeat:7,yoyo:true,ease:'sine.inOut'}},0);
// Szenenwechsel: der rosa Markenkreis waechst ueber das Bild und zieht sich wieder zurueck
[A,B,C].forEach(t=>{{tl.set('#wipe',{{visibility:'visible',scale:1}},t-.24).to('#wipe',{{scale:5.4,duration:.24,ease:'power2.in'}},t-.24).to('#wipe',{{scale:1,duration:.5,ease:'power2.out'}},t+.02).set('#wipe',{{visibility:'hidden'}},t+.53);}});
const zeilen=(s,t)=>tl.fromTo(s+' .ti .li',{{yPercent:110}},{{yPercent:0,duration:.38,stagger:.07,ease:'power3.out',immediateRender:false}},t);

// 1 Hook: Block steht ab Bild 0; rote Markierung mit Kometenschweif laeuft Platz 1 bis 36 ab
tl.fromTo('#pad',{{rotationX:9,scale:.985}},{{rotationX:0,scale:1,duration:.9,ease:'power2.out'}},0);
q('#p0 .r').forEach((r,k)=>{{const t=.3+k*2.2/{Z},e=r.children;gsap.set(r,{{transformOrigin:k<{N}?'100% 50%':'0% 50%'}});
 tl.set(r,{{backgroundColor:'{RED}'}},t).set(e[0],{{color:'#fff'}},t).set(e[1],{{color:'#fff'}},t)
 .to(r,{{backgroundColor:'rgba(189,38,80,0)',duration:.1,ease:'none'}},t+.061).to(e[0],{{color:'{NAVY}',duration:.04}},t+.09).to(e[1],{{color:'{RED}',duration:.04}},t+.09);}});
tl.set('#h0',{{visibility:'hidden'}},AT);
gsap.set('#h1',{{visibility:'hidden'}});tl.set('#h1',{{visibility:'visible'}},AT);
gsap.set('#k1',{{visibility:'hidden'}});tl.set('#k0',{{visibility:'hidden'}},AT).set('#k1',{{visibility:'visible'}},AT);
// A bis Z: harte Schnitte ohne Umblaettern (Chris, 28.12.2026), damit jedes Standbild lesbar ist
q('.sheet').forEach((p,i)=>{{const t=AT+i*TAKT;if(i>1)gsap.set(p,{{visibility:'hidden'}});
 if(i>1)tl.set(p,{{visibility:'visible'}},t-TAKT-.4);
 if(i<19){{tl.set(p,{{visibility:'hidden'}},t);
  tl.set('#l'+(i+1),{{visibility:'visible'}},t);
  if(i)tl.set('#l'+i,{{visibility:'hidden'}},t);}}}});
tl.to('#st3',{{y:-22,duration:.3}},AT+6*TAKT).to('#st2',{{y:-14,duration:.3}},AT+12*TAKT).to('#st1',{{y:-10,duration:.3}},AT+18*TAKT-.1);

// 2 Suche
zeilen('#s2',A);
for(let i=1;i<6;i++)gsap.set('#su'+i,{{visibility:'hidden'}});
[.2,.35,.5,.65,.8].forEach((d,i)=>tl.set('#su'+(i+1),{{visibility:'visible'}},A+d).set('#su'+i,{{visibility:'hidden'}},A+d));
tl.fromTo('.su',{{y:70}},{{y:0,duration:.4,ease:'power3.out',immediateRender:false}},A).to('.su',{{scale:.95,duration:.09,ease:'power2.out'}},A+1).to('.su',{{scale:1,duration:.3,ease:'back.out(3)'}},A+1.09);
tl.fromTo('#vs',{{opacity:0,y:260,rotationX:-38}},{{opacity:1,y:0,rotationX:0,duration:.6,ease:'back.out(1.25)'}},A+1.1);
tl.to('#veil',{{opacity:.72,duration:.3}},A+2.4).set('#lupe',{{opacity:1}},A+2.4).to('#lupe',{{scale:1.3,duration:.5,ease:'power3.out'}},A+2.4).to('#rahmen',{{strokeDashoffset:0,duration:.5,ease:'power2.inOut'}},A+2.4);

// 3 Wer zaehlt
zeilen('#s3',B);
tl.fromTo('.box',{{y:120}},{{y:0,duration:.45,stagger:.08,ease:'power3.out',immediateRender:false}},B);
[['#ba',B+.5],['#bb',B+2.2]].forEach(([s,t])=>q(s+' .p').forEach((p,k)=>{{const a=t+k*.06;
 tl.to(p,{{opacity:1,duration:.1}},a).to(p,{{keyframes:[{{y:-14,scaleY:1.06,duration:.13,ease:'power2.out'}},{{y:0,scaleY:.86,duration:.13,ease:'power2.in'}},{{scaleY:1,duration:.22,ease:'back.out(3)'}}],transformOrigin:'50% 100%'}},a);}}));
tl.fromTo('#note',{{opacity:0,y:26}},{{opacity:1,y:0,duration:.35,ease:'power3.out'}},B+3);
q('#s3 .p').forEach((p,k)=>tl.to(p,{{keyframes:[{{y:-14,duration:.14,ease:'power2.out'}},{{y:0,duration:.16,ease:'power2.in'}}]}},B+4.45+(k%5)*.06+Math.floor(k/5)*.05));

// 4 Schluss
zeilen('#s4',C+.02);
tl.fromTo('#o1',{{opacity:0,y:40}},{{opacity:1,y:0,duration:.35,ease:'power3.out'}},C+.35).fromTo('#o2',{{opacity:0,y:40}},{{opacity:1,y:0,duration:.35,ease:'power3.out'}},C+.55);
tl.fromTo('#pill',{{opacity:0,scale:.6}},{{opacity:1,scale:1,duration:.5,ease:'back.out(2.2)'}},C+.82);
tl.fromTo('#sheen',{{x:-160,skewX:-18}},{{x:960,skewX:-18,duration:.8,repeat:1,repeatDelay:.9,ease:'power1.inOut'}},C+1.6);
tl.to('#pf',{{x:12,duration:.3,repeat:9,yoyo:true,ease:'sine.inOut'}},C+1.5);
window.__timelines=window.__timelines||{{}};window.__timelines['main']=tl;tl.seek(0);
</script></body></html>'''
open(sys.argv[1],'w',encoding='utf8').write(out)
