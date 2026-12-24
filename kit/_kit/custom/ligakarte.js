// Liga-Leiter auf der Deutschlandkarte der Ligen-Ansicht. Eine durchgehende Szene, die Karte bleibt stehen.
// titel: [[t, html-Zeilen [[Text, Groesse, Klasse]]]], laender: [{key, at, bis, ebene}], kamera: [[t, key|null]], werte: [{at, bis, name, wert}]
document.write('<script src="custom/deutschlandkarte-daten.js"><\/script>');
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
ELO_CUSTOM['ligakarte'] = function (s) {
  const RED = [189,38,80], NAVY = [0,0,55], P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), back = x => ELO.back(x);
  const ABBR = {bw:'BW',bbv:'BY',bbb:'BB',he:'HE',mv:'MV',ni:'NI',nrw:'NRW',rl:'RL',rp:'RHP',sl:'SL',sn:'SN',st:'ST',sh:'SH',th:'TH'};
  const CITY = {hb:[110.5,118.7],hh:[158.9,91.6]}, N = {bw:41,bbv:41,bbb:18,he:30,mv:3,ni:41,nrw:75,rl:4,rp:10,sl:7,sn:13,st:2,sh:13,th:5,hb:6,hh:10};
  const mix = (a,b,k) => a.map((x,i) => x + (b[i]-x)*k), rgb = c => `rgb(${c.map(Math.round).join(',')})`, W = [255,255,255];
  const heat = k => mix(W, RED, (12 + 48*N[k]/75)/100), DIM = mix(W, RED, 0.10);
  const MT = 410, MH = 740, el = document.createElement('div'); el.className = 'scene';
  const line = l => `<div class="bc ${l[2]||''}" style="font-size:${l[1]}px;line-height:.98;text-transform:uppercase;white-space:nowrap">${ELO.md(l[0])}</div>`;
  el.innerHTML = `<div class="it" data-at="-1" style="position:relative;height:1200px">
    ${s.titel.map(x => `<div class="t" style="position:absolute;left:0;right:0;top:0;height:${MT-20}px;display:flex;flex-direction:column;justify-content:center;gap:8px">${x[1].map(line).join('')}</div>`).join('')}
    <svg class="m" width="${s.breit||1080}" height="${MH}" style="position:absolute;left:${-96-((s.breit||1080)-1080)/2}px;top:${MT}px">
      ${ELO_KARTE.map(f => `<path data-k="${f.key}" d="${f.d}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>`).join('')}
      <g class="lab" font-family="Barlow Semi Condensed" font-weight="700" fill="#000037" text-anchor="middle">${ELO_KARTE.filter(f => f.label).map(f => `<text data-k="${f.key}" x="${f.label[0]}" y="${f.label[1]+5}" font-size="14">${ABBR[f.key]}</text>`).join('')}
      ${Object.entries(CITY).map(([k,b]) => `<g data-k="${k}"><circle cx="${b[0]}" cy="${b[1]}" r="13" fill="#fff" stroke="#BD2650"/><text x="${b[0]}" y="${b[1]+4}" font-size="12">${k.toUpperCase()}</text></g>`).join('')}</g>
      ${s.laender.map((l,i) => { const p = ELO_KARTE.find(f => f.key === l.key).label; return `<g class="b" transform="translate(${p[0]},${p[1]+6})"><g font-family="Barlow Semi Condensed" font-weight="700" text-anchor="middle"><circle r="23" fill="#fff"/><text y="11.5" font-size="34" fill="#BD2650">${l.ebene}</text></g></g>`; }).join('')}
      ${s.umzug ? `<g class="uz"><path class="uzl" fill="none" stroke="#000037" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/><g class="uzk"><rect x="-24" y="-18" width="48" height="36" rx="3" fill="#C98B4E" stroke="#000037" stroke-width="3"/><path d="M-24 -6H24M0 -18V-6" stroke="#000037" stroke-width="3"/><text y="12" font-family="Barlow Semi Condensed" font-weight="700" font-size="14" text-anchor="middle" fill="#000037">1.850</text></g></g>` : ''}
      ${s.sprung ? `<g class="sp"><ellipse class="sps" rx="15" ry="5" fill="#000037" opacity=".22"/><g class="spk"><path d="M0 0C-7 -11 -19 -20 -19 -33A19 19 0 1 1 19 -33C19 -20 7 -11 0 0Z" fill="#000037" stroke="#fff" stroke-width="2.5"/><text y="-23" font-family="Barlow Semi Condensed" font-weight="700" font-size="29" text-anchor="middle" fill="#fff">?</text></g></g>` : ''}
    </svg>
    ${s.werte.map(k => `<div class="k" style="position:absolute;left:0;right:0;top:${MT+MH-176}px;height:166px;box-sizing:border-box;border-radius:24px;padding:0 40px;color:#fff;background:#000037;box-shadow:0 24px 60px rgba(0,0,55,.2);display:flex;align-items:center;justify-content:space-between"><div class="bc" style="font-size:50px;line-height:1.05;text-transform:uppercase">${k.name}</div><div class="bc v" style="font-size:128px;line-height:1"></div></div>`).join('')}
    <div class="cap fn" style="position:absolute;left:0;right:0;top:${MT+MH+8}px;font-size:29px;line-height:1.3;text-align:center">${ELO.md(s.fn)}</div></div>`;
  const q = c => [...el.querySelectorAll(c)], T = q('.t'), M = el.querySelector('.m'), B = q('.b'), K = q('.k'), V = q('.v'), FN = el.querySelector('.fn'), paths = q('path[data-k]'), labs = q('.lab [data-k]');
  const VA = [-(1080*474/MH-350)/2, 0, 1080*474/MH, 474];
  // Ausschnitt je Land: Land fuellt den Bereich ueber der Wertekarte
  const view = key => { if (!key) return VA; const n = ELO_KARTE.find(f => f.key === key).d.match(/-?[\d.]+/g).map(Number), X = n.filter((_,i) => i%2 === 0), Y = n.filter((_,i) => i%2);
    const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), h = Math.max((y1-y0)/0.66, (x1-x0)/0.8*MH/1080); return [(x0+x1)/2 - h*1080/MH/2, (y0+y1)/2 - h*0.4, h*1080/MH, h]; };
  const CAM = s.kamera.map(([t,k]) => [t, view(k), k ? 1 : 0]);
  const ease = x => x*x*(3-2*x), win = (t,a,b) => out(P(t,a,a+0.35)) * (1 - C(P(t,b-0.25,b)));
  return {el, dur: s.dur, tick: t => {
    T.forEach((x,i) => { const a = s.titel[i][0], z = s.titel[i+1] ? s.titel[i+1][0] : 1e9, k = i ? out(P(t,a,a+0.35)) : 1;
      x.style.opacity = (i ? C(P(t,a,a+0.2)) : 1) * (1 - C(P(t,z-0.14,z))); x.style.transform = `translateY(${(1-k)*40}px)`; });
    let vb = VA, z = 0; for (const [a,v,q] of CAM) { const k = ease(P(t,a,a+0.8)); vb = vb.map((x,i) => x + (v[i]-x)*k); z += (q-z)*k; }
    M.setAttribute('viewBox', vb.map(x => x.toFixed(3)).join(' ')); const bs = 0.35 + 0.65*vb[2]/VA[2];
    const fade = `linear-gradient(180deg,rgba(0,0,0,${1-z}) 0,#000 ${12}%,#000 88%,rgba(0,0,0,${1-z}) 100%)`; M.style.webkitMaskImage = fade; M.style.maskImage = fade;
    const dim = out(P(t,s.dimAt,s.dimAt+0.4)), on = {};
    s.laender.forEach((l,i) => { on[l.key] = [win(t,l.at,l.bis), RED]; const k = win(t,l.at+0.12,l.bis); B[i].firstElementChild.setAttribute('transform', `scale(${t < l.at+0.12 ? 0 : bs * back(P(t,l.at+0.12,l.at+0.5)) * (1 + (s.puls && t > s.puls && t < s.puls+0.5 ? 0.22*Math.sin(Math.PI*P(t,s.puls,s.puls+0.5)) : 0))})`); B[i].style.opacity = k; });
    s.werte.forEach((c,i) => { K[i].style.opacity = win(t,c.at,c.bis); K[i].style.transform = `translateY(${(1-out(P(t,c.at,c.at+0.4)))*70}px)`; V[i].textContent = ELO.count(c.wert, out(P(t,c.at+0.1,c.at+0.9))); });
    if (s.umzug) { const u = s.umzug, a = ELO_KARTE.find(f => f.key === u.von).label, b = ELO_KARTE.find(f => f.key === u.nach).label, k = ease(P(t,u.start,u.ende)), c = [(a[0]+b[0])/2-50,(a[1]+b[1])/2-30], pt = q => [0,1].map(i => (1-q)*(1-q)*a[i] + 2*q*(1-q)*c[i] + q*q*b[i]), p = pt(k);
      el.querySelector('.uz').style.opacity = 1 - C(P(t,s.dimAt-0.1,s.dimAt+0.15)); el.querySelector('.uzk').setAttribute('transform', `translate(${p[0]},${p[1]-8*Math.abs(Math.sin(k*9))}) rotate(${6*Math.sin(k*18)*(1-k)}) scale(1.7)`);
      el.querySelector('.uzl').setAttribute('d', 'M' + Array.from({length:21},(_,i) => pt(k*i/20).map(x => x.toFixed(1)).join(',')).join('L')); if (t < s.dimAt) { on[u.nach] = [0.75*out(P(t,u.ende-0.2,u.ende+0.2)), RED]; on[u.von] = [0.0, RED]; } }
    if (s.sprung) { const u = s.sprung, L = u.weg.map(k => ELO_KARTE.find(f => f.key === k).label), x = C((t-u.start)/(u.ende-u.start)) * (L.length-1), i = Math.min(L.length-2, Math.floor(x)), q = ease(Math.min(1, (x-i)/0.72)), a = L[i], b = L[i+1], px = a[0]+(b[0]-a[0])*q, py = a[1]+(b[1]-a[1])*q, hop = Math.sin(Math.PI*q)*34;
      el.querySelector('.sps').setAttribute('transform', `translate(${px},${py+3}) scale(${1-hop/70})`); el.querySelector('.spk').setAttribute('transform', `translate(${px},${py-hop}) scale(${1.25})`); el.querySelector('.sp').style.opacity = 1 - C(P(t,s.dimAt-0.1,s.dimAt+0.15));
      if (t < s.dimAt) u.weg.forEach((k,j) => { const g = j === 0 ? 1 : C(P(x, j-0.4, j-0.25)), z = j === L.length-1 ? 1 : 1 - C(P(x, j+0.3, j+0.5)); on[k] = [0.75*g*z, RED]; }); }
    paths.forEach(p => { const k = p.dataset.k, b = mix(heat(k), DIM, dim), o = on[k]; p.setAttribute('fill', rgb(o ? mix(b,o[1],o[0]) : b)); });
    labs.forEach(p => { const o = on[p.dataset.k === 'hb' ? 'ni' : p.dataset.k]; p.style.opacity = (1 - 0.6*dim) * (1 - 0.5*z) * (o ? 1 - o[0] : 1); });
    FN.style.opacity = C(P(t,s.dimAt,s.dimAt+0.4));
  }};
};
