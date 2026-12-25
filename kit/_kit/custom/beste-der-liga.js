// "Wer ist der Beste deiner Liga?" – Karten A/B/C (beste-karten) und Spieler-Tab der Ligaseite (beste-liste, Entwurf S1) mit Umsortieren
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
ELO_CUSTOM['beste-karten'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), el = document.createElement('div'); el.className = 'scene';
  const karte = (k,i) => `<div class="k" style="position:relative;display:grid;grid-template-columns:150px 1fr;align-items:center;height:${s.h||196}px;border-radius:26px;background:${k.du?'var(--accent)':'var(--card)'};color:${k.du?'#fff':'var(--fg)'};padding:0 44px 0 34px;margin-top:${i?22:0}px">
    <div class="bc" style="width:112px;height:112px;border-radius:50%;background:${k.du?'#fff':'var(--fg)'};color:${k.du?'var(--accent)':'#fff'};display:flex;align-items:center;justify-content:center;font-size:${k.du?52:68}px;line-height:1">${ELO.esc(k.b)}</div>
    <div style="display:flex;align-items:center;justify-content:space-between"><div class="bc" style="font-size:${s.wert||104}px;line-height:1">${ELO.md(k.w)}</div><div class="bc lab" style="font-size:44px;line-height:1.05;text-align:right;color:${k.du?'#fff':s.loesung?'var(--accent)':'var(--muted)'}">${ELO.md(k.l)}</div></div></div>`;
  el.innerHTML = `<div class="it" data-at="-1" style="height:1200px;display:flex;flex-direction:column;justify-content:center">
    <div class="bc" style="font-size:${s.size||132}px;line-height:.95;margin-bottom:56px">${ELO.md(s.titel)}</div>${s.karten.map(karte).join('')}
    ${s.frage?`<div class="bc fr" style="font-size:84px;line-height:1;margin-top:52px;color:var(--accent)">${ELO.md(s.frage)}</div>`:''}</div>`;
  const ks = [...el.querySelectorAll('.k')], labs = [...el.querySelectorAll('.lab')], fr = el.querySelector('.fr');
  return {el, dur: s.dur, tick: t => {
    ks.forEach((k,i) => { const at = s.at ? s.at[i] : -1, e = out(P(t,at,at+0.4)), pu = s.puls ? P(t,s.puls[i],s.puls[i]+0.45) : 0;
      k.style.opacity = s.at ? C(P(t,at,at+0.2)) : 1; k.style.transform = `translateY(${(1-e)*50}px) scale(${1+0.035*Math.sin(Math.PI*pu)})`; });
    if (fr) { const a = out(P(t,s.frageAt,s.frageAt+0.35)); fr.style.opacity = s.frageAt < 0 ? 1 : C(P(t,s.frageAt,s.frageAt+0.2)); fr.style.transform = `translateY(${(1-a)*30}px)`; }
  }};
};
ELO_CUSTOM['beste-liste'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), ease = x => x*x*(3-2*x), el = document.createElement('div'); el.className = 'scene';
  const RH = 118, N = 6, Y0 = 432, D = s.spieler, keys = s.phasen || ['w','e','x'], sk = s.seg || ['w','e','x'], rk = {w:'rw',e:'re',x:'rx'}, tsd = n => String(n).replace(/\B(?=(\d{3})+$)/g,'.');
  const sg = x => x > 0 ? '+'+x : x < 0 ? '−'+(-x) : '0', col = 'display:grid;grid-template-columns:64px 1fr 130px 190px;gap:20px;align-items:center;padding:0 36px';
  const chip = (x,on) => `<span style="padding:13px 30px;border-radius:999px;font-size:30px;font-weight:600;line-height:1.2;color:#6A6A78;border:2px solid ${on?'#C9C9DE;background:#EBEBF5':'#F4BABA;background:#FCE8E8'}">${x}</span>`;
  const seg = sk.map(k => ({w:'Siege',e:'ELO',x:'ELO +/−'})[k]), SW = sk.map(k => ({w:170,e:150,x:220})[k]);
  el.innerHTML = `<div class="it" data-at="-0.1" style="position:relative;height:1200px">
    ${s.titel.map(x => `<div class="bc t" style="position:absolute;left:0;top:0;font-size:${x[2]||118}px;line-height:120px;white-space:nowrap">${ELO.md(x[1])}</div>`).join('')}
    <div style="position:absolute;left:0;top:152px;display:flex;gap:14px">${chip('Herren',1)}${chip('Einzel',0)}</div>
    <div style="position:absolute;right:0;top:242px;display:flex;align-items:center;gap:24px"><span style="font-size:30px;color:#707080">Sortieren nach</span>
      <div style="position:relative;display:flex;padding:7px;border:2px solid #D9D9E2;border-radius:26px;background:#F7F7FA"><div class="mk" style="position:absolute;top:7px;height:84px;border-radius:20px;background:#fff;box-shadow:0 3px 8px rgba(0,0,55,.16)"></div>
      ${seg.map((x,i) => `<div class="sg" style="position:relative;width:${SW[i]}px;height:84px;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:600">${x}</div>`).join('')}</div></div>
    <div style="position:absolute;left:0;right:0;top:366px;height:${66+RH*N+4}px;border:2px solid #D9D9E2;border-radius:30px;overflow:hidden;background:#fff;box-shadow:0 30px 80px rgba(0,0,55,.10)">
      <div class="bc" style="${col};height:66px;background:#F7F7FA;font-size:28px;letter-spacing:.1em"><span>#</span><span>Spieler:in</span><span style="text-align:right">S:N</span><span style="text-align:right">ELO</span></div>
      ${D.map(r => `<div class="r" style="${col};position:absolute;left:0;right:0;top:66px;height:${RH}px;border-top:2px solid #E1E1E8;background:#fff"><div class="hl" style="position:absolute;inset:0;background:#FCE8E8;box-shadow:inset 14px 0 0 #BD2650;opacity:0"></div>
        <span class="bc i" style="position:relative;font-size:42px;color:#6A6A78"></span><span style="position:relative;font-size:${s.ns||38}px;font-weight:600;line-height:1.12">${ELO.esc(r.n)}</span><span class="bc cw" style="position:relative;font-size:48px;text-align:right;transform-origin:right center">${r.w}:${r.l}</span>
        <span style="position:relative;text-align:right;line-height:1"><span class="bc ce" style="font-size:48px;display:block;transform-origin:right bottom">${tsd(r.e)}</span><span class="cx" style="display:block;margin-top:6px;font-size:30px;font-weight:600;transform-origin:right top;color:${r.x>0?'#2C6E77':'#BD2650'}">${sg(r.x)}</span></span></div>`).join('')}</div>
    <div style="position:absolute;left:0;right:0;top:${366+66+RH*N+22}px;font-size:28px;color:var(--muted)">${ELO.md(s.fn)}</div>
    <div class="tp" style="position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px;border-radius:50%;background:rgba(189,38,80,.35);border:7px solid #BD2650"></div></div>`;
  const q = c => [...el.querySelectorAll(c)], T = q('.t'), R = q('.r'), hl = q('.hl'), num = q('.i'), cw = q('.cw'), ce = q('.ce'), cx = q('.cx'), sgs = q('.sg'), mk = q('.mk')[0], tp = q('.tp')[0];
  const X = [0,SW[0],SW[0]+SW[1]], L = 888-7-2-SW.reduce((a,b)=>a+b,0), cap = r => Math.min(r, N+1);
  const phase = t => s.tap.filter(x => t >= x).length, pos = ph => sk.indexOf(keys[ph]);
  return {el, dur: s.dur, tick: t => {
    const ph = phase(t), at = ph ? s.tap[ph-1] : -9, k = ease(P(t,at+0.05,at+0.75)), a = keys[Math.max(0,ph-1)], b = keys[ph];
    T.forEach((x,i) => { const u = s.titel[i][0], z = s.titel[i+1] ? s.titel[i+1][0] : 1e9, g = i ? out(P(t,u,u+0.35)) : 1; x.style.opacity = (i ? C(P(t,u,u+0.2)) : 1)*(1-C(P(t,z-0.14,z))); x.style.transform = `translateY(${(1-g)*30}px)`; });
    const mv = ease(P(t,at,at+0.25)), i0 = pos(Math.max(0,ph-1)), i1 = pos(ph); mk.style.left = (7+X[i0]+(X[i1]-X[i0])*mv)+'px'; mk.style.width = (SW[i0]+(SW[i1]-SW[i0])*mv)+'px';
    sgs.forEach((x,i) => x.style.color = i === i1 ? '#000037' : '#6A6A78');
    const hAt = ph ? at+0.8 : s.erst, h = C(P(t,hAt,hAt+0.25));
    D.forEach((r,i) => { const ra = cap(r[rk[a]]), rb = cap(r[rk[b]]), y = ra+(rb-ra)*k; R[i].style.transform = `translateY(${y*RH}px)`; R[i].style.zIndex = rb === 0 ? 5 : rb < ra ? 3 : 1;
      R[i].style.visibility = y > N ? 'hidden' : 'visible'; num[i].textContent = Math.round(y)+1; const top = rb === 0; hl[i].style.opacity = top ? h : 0; const fo = s.fokus && s.fokus[0] === i ? C(P(t,s.fokus[1],s.fokus[1]+0.25))*(1-C(P(t,s.fokus[2],s.fokus[2]+0.25))) : 0; if (fo) hl[i].style.opacity = fo;
      const z = top ? 1+0.22*h : 1; cw[i].style.color = (top && b === 'w' && h > .5) || fo > .5 ? '#BD2650' : ''; ce[i].style.color = top && b === 'e' && h > .5 ? '#BD2650' : '';
      cw[i].style.transform = `scale(${b==='w'?z:1+0.22*fo})`; ce[i].style.transform = `scale(${b==='e'?z:1})`; cx[i].style.transform = `scale(${b==='x'&&top?1+0.45*h:1})`; });
    let o = 0; s.tap.forEach((ta,i) => { const g = P(t,ta-0.45,ta), f = P(t,ta,ta+0.3); if (t > ta-0.45 && t < ta+0.3) { o = C(g*3)*(1-f); tp.style.transform = `translate(${L+X[pos(i+1)]+SW[pos(i+1)]/2}px,${242+9+42}px) scale(${(1.5-0.5*out(g))*(1+0.7*f)})`; } }); tp.style.opacity = o;
  }};
};
// Hook mit einer Person: Siege-Kästchen pulsieren nacheinander, danach springt der Platz von 1 auf 2
ELO_CUSTOM['beste-hook'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), el = document.createElement('div'); el.className = 'scene';
  el.innerHTML = `<div class="it" data-at="-1" style="height:1200px;display:flex;flex-direction:column;justify-content:center">
    <div class="bc" style="font-size:${s.size||168}px;line-height:.93">${ELO.md(s.titel)}</div>
    <div class="bc" style="font-size:${s.size2||92}px;line-height:1;margin-top:34px">${ELO.md(s.unter)}</div>
    <div style="${s.oben?'order:-1;margin-bottom:64px':'margin-top:64px'};background:var(--card);border-radius:30px;padding:40px 40px 42px">
      <div style="display:flex;align-items:center;justify-content:space-between"><div><div class="bc" style="font-size:80px;line-height:1">${ELO.esc(s.n)}</div><div style="font-size:36px;color:var(--muted);margin-top:12px">${ELO.esc(s.liga)}</div></div>
        <div style="position:relative;width:150px;height:150px;flex:none"><div class="bc p1" style="position:absolute;inset:0;border-radius:50%;background:var(--fg);color:#fff;display:flex;align-items:center;justify-content:center;font-size:84px">1.</div><div class="bc p2" style="position:absolute;inset:0;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:84px;opacity:0">2.</div></div></div>
      <div style="display:grid;grid-template-columns:repeat(${s.siege},1fr);gap:12px;margin-top:36px">${Array.from({length:s.siege},()=>`<div class="bc w" style="height:76px;border-radius:16px;background:#2C6E77;color:#fff;display:flex;align-items:center;justify-content:center;font-size:46px">S</div>`).join('')}</div></div></div>`;
  const w = [...el.querySelectorAll('.w')], a = el.querySelector('.p1'), b = el.querySelector('.p2');
  return {el, dur: s.dur, tick: t => {
    w.forEach((x,i) => { const u = P(t,s.puls+i*s.takt,s.puls+i*s.takt+0.3); x.style.transform = `translateY(${-16*Math.sin(Math.PI*u)}px) scale(${1+0.12*Math.sin(Math.PI*u)})`; });
    const f = P(t,s.kipp,s.kipp+0.16), g = out(P(t,s.kipp+0.16,s.kipp+0.5)); a.style.opacity = f < 1 ? 1 : 0; a.style.transform = `scaleX(${1-f})`; b.style.opacity = f < 1 ? 0 : 1; b.style.transform = `scale(${0.6+0.4*g+0.18*Math.sin(Math.PI*g)})`; }};
};
// Auflösung: je Frage eine Karte mit Label, Name und Wert
ELO_CUSTOM['beste-namen'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), el = document.createElement('div'); el.className = 'scene';
  el.innerHTML = `<div class="it" data-at="-1" style="height:1200px;display:flex;flex-direction:column;justify-content:center"><div class="bc" style="font-size:${s.size||124}px;line-height:.95;margin-bottom:50px">${ELO.md(s.titel)}</div>
    ${s.karten.map((k,i) => `<div class="k" style="display:flex;align-items:center;justify-content:space-between;height:186px;border-radius:26px;background:${k.du?'var(--accent)':'var(--card)'};color:${k.du?'#fff':'var(--fg)'};padding:0 40px;margin-top:${i?22:0}px"><div><div style="font-size:34px;font-weight:600;color:${k.du?'#fff':'var(--accent)'}">${ELO.esc(k.l)}</div><div class="bc" style="font-size:56px;line-height:1.15;margin-top:4px;white-space:nowrap">${ELO.esc(k.n)}</div></div><div class="bc" style="font-size:88px;line-height:1">${ELO.esc(k.w)}</div></div>`).join('')}</div>`;
  const ks = [...el.querySelectorAll('.k')];
  return {el, dur: s.dur, tick: t => ks.forEach((k,i) => { const at = s.at[i], e = out(P(t,at,at+0.4)); k.style.opacity = C(P(t,at,at+0.2)); k.style.transform = `translateY(${(1-e)*50}px)`; })};
};
// Klickanleitung: drei Schritte mit nachgebautem Bedienelement und Tipp-Kreis
ELO_CUSTOM['beste-klick'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), el = document.createElement('div'); el.className = 'scene';
  const box = 'height:104px;border:2px solid #D9D9E2;border-radius:22px;background:#fff;display:flex;align-items:center;font-weight:600;position:relative', tip = `<span class="tp" style="position:absolute;left:50%;top:50%;width:104px;height:104px;margin:-52px;border-radius:50%;background:rgba(189,38,80,.35);border:7px solid #BD2650;opacity:0"></span>`;
  const ui = [`<div style="${box};padding:0 32px;justify-content:space-between;font-size:38px"><span>${ELO.esc(s.liga)}</span><span style="position:relative;color:var(--accent);font-size:54px;line-height:1">›${tip}</span></div>`,
    `<div class="bc" style="${box};padding:0 32px;justify-content:space-between;font-size:36px;letter-spacing:.05em;color:#707080">${['Tabelle','Prognose','Spieler','Stärke'].map(x => x==='Spieler' ? `<span class="on2" style="position:relative;line-height:96px;border-bottom:6px solid transparent">${x}${tip}</span>` : `<span>${x}</span>`).join('')}</div>`,
    `<div style="${box};padding:7px;background:#F7F7FA;font-size:36px">${['ELO','ELO +/−','Siege'].map((x,i) => `<span class="sg3" style="position:relative;flex:1;height:86px;border-radius:17px;display:flex;align-items:center;justify-content:center;color:#6A6A78">${x}${i===2?tip:''}</span>`).join('')}</div>`];
  el.innerHTML = `<div class="it" data-at="-0.1" style="height:1200px;display:flex;flex-direction:column;justify-content:center"><div class="bc" style="font-size:${s.size||128}px;line-height:.95;margin-bottom:46px">${ELO.md(s.titel)}</div>
    ${s.schritte.map((x,i) => `<div class="st" style="margin-top:${i?44:0}px"><div style="display:flex;align-items:center;gap:22px;margin-bottom:18px"><span class="bc" style="flex:none;width:68px;height:68px;border-radius:50%;background:var(--fg);color:#fff;display:flex;align-items:center;justify-content:center;font-size:42px;line-height:1">${i+1}</span><span class="bc" style="font-size:54px;line-height:1">${ELO.md(x)}</span></div>${ui[i]}</div>`).join('')}</div>`;
  const st = [...el.querySelectorAll('.st')], tp = [...el.querySelectorAll('.tp')], on2 = el.querySelector('.on2'), sg = [...el.querySelectorAll('.sg3')];
  return {el, dur: s.dur, tick: t => {
    st.forEach((x,i) => { const e = out(P(t,s.at[i],s.at[i]+0.4)); x.style.opacity = C(P(t,s.at[i],s.at[i]+0.2)); x.style.transform = `translateY(${(1-e)*50}px)`; });
    tp.forEach((x,i) => { const ta = s.tap[i], g = P(t,ta-0.4,ta), f = P(t,ta,ta+0.35); x.style.opacity = t > ta-0.4 && t < ta+0.35 ? C(g*3)*(1-f) : 0; x.style.transform = `scale(${(1.5-0.5*out(g))*(1+0.6*f)})`; });
    const a = t >= s.tap[1]; on2.style.color = a ? '#000037' : ''; on2.style.borderBottomColor = a ? '#BD2650' : 'transparent';
    sg.forEach((x,i) => { const z = (t >= s.tap[2] ? 2 : 0) === i; x.style.background = z ? '#fff' : ''; x.style.color = z ? '#000037' : '#6A6A78'; x.style.boxShadow = z ? '0 3px 8px rgba(0,0,55,.16)' : ''; });
  }};
};
// Ligaseite im Handy-Look (nach dem Prototyp „Ligaseite zum Durchklicken“): Spieler-Tab, optional Tipp auf ein anderes Sortierfeld
ELO_CUSTOM['beste-seite'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), ease = x => x*x*(3-2*x), el = document.createElement('div'); el.className = 'scene';
  const Z = 888/390, RH = 52, N = 4, D = s.spieler, ks = ['e','x','w'], lb = {e:'ELO',x:'ELO +/−',w:'Siege'}, SW = {e:56,x:78,w:64}, rk = {w:'rw',e:'re',x:'rx'}, from = s.von || 'e', to = s.nach || from, tap = s.nach ? s.tap : 1e9;
  const sg = x => x > 0 ? '+'+x : x < 0 ? '−'+(-x) : '0', pill = (x,on,c) => `<span style="padding:5px 12px;border-radius:999px;font-size:12px;font-weight:600;line-height:1.2;color:#6A6A78;border:1px solid ${on?(c||'#F4BABA'):'#DDD'};background:${on?(c?'#EBEBF5':'#FCE8E8'):'#fff'}">${x}</span>`;
  const grid = 'display:grid;grid-template-columns:18px minmax(0,1fr) 40px 50px;gap:10px;align-items:center;padding:0 14px';
  el.innerHTML = `<div class="it" data-at="-0.1" style="position:relative;height:1200px"><div class="bc" style="font-size:${s.size||118}px;line-height:120px;white-space:nowrap">${ELO.md(s.titel)}</div>
   <div style="position:absolute;left:0;top:58px;width:390px;height:440px;zoom:${Z};background:#fff;border:1px solid #D9D9E2;border-radius:16px;overflow:hidden;box-shadow:0 12px 34px rgba(0,0,55,.13);color:#000037">
    <div style="height:32px;background:#F7F7FA;border-bottom:1px solid #E1E1E8;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:600;color:#6A6A78">badminton-elo.de</div>
    <div class="bc" style="padding:13px 14px 0;font-size:25px;line-height:1">2. Bundesliga <span style="color:#BD2650">Nord</span></div>
    <div class="bc" style="margin:10px 14px 0;display:flex;gap:17px;border-bottom:1px solid #D9D9E2;font-size:13.5px;letter-spacing:.08em;color:#707080">${['Tabelle','Prognose','Spieler','Stärke'].map(x => `<span style="padding:6px 0 7px;border-bottom:2px solid ${x==='Spieler'?'#BD2650;color:#000037':'transparent'}">${x}</span>`).join('')}</div>
    <div style="margin:11px 14px 0;display:flex;justify-content:flex-end;gap:6px">${pill('Alle')}${pill('Herren',1,'#C9C9DE')}${pill('Damen')}<span style="width:6px"></span>${pill('Einzel',1)}${pill('Doppel')}</div>
    <div style="position:absolute;right:14px;top:152px;display:flex;padding:3px;border:1px solid #D9D9E2;border-radius:12px;background:#F7F7FA"><div class="mk" style="position:absolute;top:3px;height:34px;border-radius:9px;background:#fff;box-shadow:0 1px 3px rgba(0,0,55,.18)"></div>${ks.map(k => `<span class="sg" style="position:relative;width:${SW[k]}px;height:34px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600">${lb[k]}<span class="tp" style="position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgba(189,38,80,.35);border:3px solid #BD2650;opacity:0"></span></span>`).join('')}</div>
    <div style="position:absolute;left:14px;top:163px;font-size:13px;color:#707080">Sortieren nach</div>
    <div style="position:absolute;left:0;right:0;top:202px;height:238px;overflow:hidden;border-top:1px solid #D9D9E2"><div class="bc" style="${grid};height:28px;background:#F7F7FA;font-size:12px;letter-spacing:.1em"><span>#</span><span>Spieler:in</span><span style="text-align:right">S:N</span><span style="text-align:right">ELO</span></div>
     ${D.map(r => `<div class="r" style="${grid};position:absolute;left:0;right:0;top:28px;height:${RH}px;border-top:1px solid #E1E1E8;background:#fff"><div class="hl" style="position:absolute;inset:0;background:#FCE8E8;box-shadow:inset 6px 0 0 #BD2650;opacity:0"></div><span class="bc i" style="position:relative;font-size:18px;color:#6A6A78"></span><span style="position:relative;line-height:1.3"><span style="display:block;font-size:15px;font-weight:600;white-space:nowrap">${ELO.esc(r.n)}</span><span style="display:block;font-size:12.5px;color:#707080;white-space:nowrap">${ELO.esc(r.c||'Name anonymisiert')}</span></span><span class="bc cw" style="position:relative;font-size:19px;text-align:right;transform-origin:right center">${r.w}:${r.l}</span><span style="position:relative;text-align:right;line-height:1.05"><span class="bc ce" style="display:block;font-size:19px;transform-origin:right bottom">${r.e}</span><span class="cx" style="display:block;font-size:12.5px;font-weight:600;transform-origin:right top;color:${r.x>0?'#2C6E77':'#BD2650'}">${sg(r.x)}</span></span></div>`).join('')}</div></div>
   ${s.fn?`<div style="position:absolute;left:0;top:${Math.round((58+440)*Z+18)}px;font-size:28px;color:var(--muted);white-space:nowrap">${ELO.md(s.fn)}</div>`:''}</div>`;
  const q = c => [...el.querySelectorAll(c)], R = q('.r'), hl = q('.hl'), num = q('.i'), cw = q('.cw'), ce = q('.ce'), cx = q('.cx'), sgs = q('.sg'), tp = q('.tp'), mk = q('.mk')[0], X = k => 3+ks.slice(0,ks.indexOf(k)).reduce((a,b) => a+SW[b],0), cap = r => Math.min(r,N+1);
  return {el, dur: s.dur, tick: t => {
    const k = ease(P(t,tap+0.05,tap+0.75)), mv = ease(P(t,tap,tap+0.25)), cur = t < tap ? from : to; mk.style.left = X(from)+(X(to)-X(from))*mv+'px'; mk.style.width = SW[from]+(SW[to]-SW[from])*mv+'px';
    sgs.forEach((x,i) => x.style.color = ks[i] === cur ? '#000037' : '#6A6A78');
    const g = P(t,tap-0.45,tap), f = P(t,tap,tap+0.3), ti = tp[ks.indexOf(to)]; ti.style.opacity = t > tap-0.45 && t < tap+0.3 ? C(g*3)*(1-f) : 0; ti.style.transform = `scale(${(1.5-0.5*out(g))*(1+0.6*f)})`;
    D.forEach((r,i) => { const a = cap(r[rk[from]]), b = cap(r[rk[to]]), y = a+(b-a)*k, m = s.marken.filter(m => m[0] === i).reduce((v,m) => Math.max(v,C(P(t,m[1],m[1]+0.25))*(1-C(P(t,m[2],m[2]+0.25)))),0), w = (s.marken.find(m => m[0] === i)||[])[3];
      R[i].style.transform = `translateY(${y*RH}px)`; R[i].style.zIndex = b === 0 ? 5 : b < a ? 3 : 1; R[i].style.visibility = y > N ? 'hidden' : 'visible'; num[i].textContent = Math.round(y)+1; hl[i].style.opacity = m; num[i].style.color = m > .5 ? '#BD2650' : '#6A6A78';
      [[cw,'w',.25],[ce,'e',.25],[cx,'x',.5]].forEach(([c,n,z]) => { const on = w && w.includes(n) ? m : 0; c[i].style.transform = `scale(${1+z*on})`; if (n !== 'x') c[i].style.color = on > .5 ? '#BD2650' : ''; }); });
  }};
};
// Erklärung: zwei Siege, zwei verschieden starke Gegner, Punkte zählen hoch
ELO_CUSTOM['beste-warum'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), el = document.createElement('div'); el.className = 'scene', M = Math.max(...s.karten.map(k => k.w));
  el.innerHTML = `<div class="it" data-at="-0.1" style="height:1200px;display:flex;flex-direction:column;justify-content:center"><div class="bc" style="font-size:${s.size||122}px;line-height:.96;margin-bottom:58px">${ELO.md(s.titel)}</div>
    ${s.karten.map((k,i) => `<div class="k" style="border-radius:30px;background:var(--card);padding:38px 40px 40px;margin-top:${i?30:0}px"><div style="display:flex;align-items:center;justify-content:space-between"><div><div class="bc" style="font-size:62px;line-height:1.05">${ELO.esc(k.t)}</div><div style="font-size:36px;color:var(--muted);margin-top:10px">${ELO.esc(k.u)}</div></div><div class="bc z" style="font-size:150px;line-height:1;color:${i?'var(--accent)':'var(--fg)'}"></div></div><div style="height:26px;border-radius:13px;background:#E3E3EA;margin-top:32px;overflow:hidden"><div class="b" style="height:100%;border-radius:13px;background:${i?'var(--accent)':'var(--fg)'}"></div></div></div>`).join('')}
    <div style="font-size:28px;color:var(--muted);margin-top:30px">${ELO.md(s.fn)}</div></div>`;
  const ks = [...el.querySelectorAll('.k')], z = [...el.querySelectorAll('.z')], b = [...el.querySelectorAll('.b')];
  return {el, dur: s.dur, tick: t => s.karten.forEach((k,i) => { const at = s.at[i], e = out(P(t,at,at+0.4)), n = out(P(t,s.zahl[i],s.zahl[i]+0.7)); ks[i].style.opacity = C(P(t,at,at+0.2)); ks[i].style.transform = `translateY(${(1-e)*50}px)`; z[i].textContent = t < s.zahl[i] ? '?' : '+'+Math.round(k.w*n); b[i].style.width = 100*k.w/M*n+'%'; })};
};
// Direktvergleich zweier Spieler: je Zeile zwei Werte, der bessere wird rot
ELO_CUSTOM['beste-duell'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), el = document.createElement('div'); el.className = 'scene';
  const kopf = p => `<div style="flex:1;text-align:center"><div style="font-size:36px;color:var(--muted);line-height:1.1">${ELO.esc(p[0])}</div><div class="bc" style="font-size:64px;line-height:1.1">${ELO.esc(p[1])}</div></div>`;
  el.innerHTML = `<div class="it" data-at="-0.1" style="height:1200px;display:flex;flex-direction:column;justify-content:center"><div class="bc" style="font-size:${s.size||118}px;line-height:.97;margin-bottom:46px">${ELO.md(s.titel)}</div>
    <div style="display:flex;align-items:center;margin-bottom:22px">${kopf(s.a)}<div class="bc" style="width:90px;text-align:center;font-size:46px;color:var(--accent)">vs.</div>${kopf(s.b)}</div>
    ${s.zeilen.map((z,i) => `<div class="z" style="position:relative;height:186px;border-radius:28px;background:var(--card);margin-top:${i?20:0}px;display:flex;align-items:center"><div style="position:absolute;top:20px;left:0;right:0;text-align:center;font-size:32px;font-weight:600;color:var(--muted)">${ELO.esc(z.l)}</div>${[z.a,z.b].map((v,j) => `<div class="bc ${j===z.sieger?'win':''}" style="flex:1;text-align:center;font-size:92px;line-height:1;padding-top:58px">${ELO.esc(v)}</div>`).join('<div style="width:90px"></div>')}</div>`).join('')}
    <div style="font-size:28px;color:var(--muted);margin-top:26px">${ELO.md(s.fn)}</div></div>`;
  const zs = [...el.querySelectorAll('.z')], w = [...el.querySelectorAll('.win')];
  return {el, dur: s.dur, tick: t => zs.forEach((z,i) => { const at = s.at[i], e = out(P(t,at,at+0.4)), h = P(t,at+0.35,at+0.75); z.style.opacity = C(P(t,at,at+0.2)); z.style.transform = `translateY(${(1-e)*50}px)`; w[i].style.color = h > .3 ? '#BD2650' : ''; w[i].style.transform = `scale(${1+0.1*out(h)+0.12*Math.sin(Math.PI*h)})`; })};
};
// Hook ohne Namen: zwei Bilanzen nebeneinander, die Markierung springt hin und her und bleibt offen
ELO_CUSTOM['beste-bilanz'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), C = x => ELO.clamp(x), el = document.createElement('div'); el.className = 'scene';
  el.innerHTML = `<div class="it" data-at="-1" style="height:1200px;display:flex;flex-direction:column;justify-content:center"><div class="bc" style="font-size:${s.size||150}px;line-height:.94">${ELO.md(s.titel)}</div>
    <div style="display:flex;gap:28px;margin:60px 0 56px">${s.werte.map(v => `<div class="k" style="position:relative;flex:1;height:330px;border-radius:32px;background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="r" style="position:absolute;inset:0;border-radius:32px;border:9px solid #BD2650;opacity:0"></div><div class="bc" style="font-size:190px;line-height:1">${ELO.esc(v[0])}</div><div style="font-size:36px;color:var(--muted);margin-top:8px">${ELO.esc(v[1])}</div></div>`).join('')}</div>
    <div class="bc" style="font-size:${s.size2||92}px;line-height:1">${ELO.md(s.unter)}</div></div>`;
  const k = [...el.querySelectorAll('.k')], r = [...el.querySelectorAll('.r')];
  return {el, dur: s.dur, tick: t => k.forEach((x,i) => { const m = s.wechsel.reduce((v,w,j) => { const e = s.wechsel[j+1] || 99; return j%2===i ? Math.max(v,C(P(t,w,w+0.12))*(1-C(P(t,e,e+0.12)))) : v; },0); r[i].style.opacity = m; x.style.transform = `scale(${1+0.045*m})`; })};
};
