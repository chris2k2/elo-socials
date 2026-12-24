// Szenen fuer "Wir geben's zu" (2026-11-27-favorit): Ehrlicher Hook -> Vergleich mit den Grossen -> Kalibrierung in zwei Zahlen.
//   {"type":"custom","script":"custom/mithalten.js","name":"vier-baelle","small":"Wir geben's zu:","head":"ELO tippt jedes *vierte* Spiel falsch.","breakAt":1.6,"dur":3.7}
//   {"type":"custom","script":"custom/mithalten.js","name":"rangbalken","kicker":"…","title":"…","rows":[["NBA","67–68 %",false,"Elo",0.5],…],"fn":"…","dur":10}
//     rows in Reihenfolge des Erscheinens, letzter Wert = Zeitpunkt; sortiert wird nach Wert, neue Zeilen schieben die anderen nach unten.
//   {"type":"custom","script":"custom/mithalten.js","name":"sagt-gewinnt","a":["ELO sagt","85 %"],"b":["Favorit gewinnt","87 %"],"bAt":1.9,"cap":"…","capAt":3.2,"dur":4.8}
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const RED = '#BD2650', NAVY = '#000037';
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, back = ELO.back, C = x => ELO.clamp(x);
  // Federball: Korken unten, sechs Federn als Faecher
  const FE = [-30, -18, -6, 6, 18, 30];
  const ball = i => `<svg class="vb-b" viewBox="-60 -130 120 170" style="width:176px;overflow:visible"><g class="vb-g">
      ${FE.map((a, k) => `<g class="vb-f" data-k="${k}"><g transform="rotate(${a})"><path d="M0 4 L-11 -92 Q0 -120 11 -92 Z" fill="#fff" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></g></g>`).join('')}
      <path d="M-26 2 H26 V12 A26 24 0 0 1 -26 12 Z" fill="currentColor"/></g></svg>`;
  const patient = st => ball(0).replace('style="width:176px;', `style="${st};`).replace('</g></svg>', '<g transform="rotate(-24) translate(0 -52)"><rect x="-30" y="-10" width="60" height="20" rx="10" fill="#F2C9A5" stroke="#000037" stroke-width="3"/><rect x="-10" y="-10" width="20" height="20" fill="#fff" stroke="#000037" stroke-width="2"/></g></g></svg>');
  // {"name":"patient","small":"…","head":"…","fine":"Kleingedrucktes (Easter Egg)","dur":3.6}  – ein grosser kaputter Federball mit Pflaster
  window.ELO_CUSTOM['patient'] = function (s) {
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<div class="it" data-at="0"><div style="height:560px;display:flex;justify-content:center;align-items:flex-end;color:${RED}"><div class="pt">${patient('width:360px')}</div></div>
      <div class="bc" style="font-size:70px;line-height:1;color:var(--muted);margin-top:40px">${ELO.md(s.small || '')}</div>
      <div class="bc" style="font-size:${s.size || 136}px;line-height:.93;text-transform:uppercase;margin-top:16px">${ELO.md(s.head)}</div>
      <div style="margin-top:44px;font-size:28px;color:var(--muted)">${ELO.md(s.fine || '')}</div></div>`;
    const b = el.querySelector('.pt'); b.style.transformOrigin = '50% 100%';
    return {el, dur: s.dur || 3.6, tick: t => { b.style.transform = `rotate(${14 * Math.sin(t * 5.2) * Math.exp(-t * 0.5)}deg)`; }};
  };
  window.ELO_CUSTOM['vier-baelle'] = function (s) {
    const ba = s.breakAt ?? 1.6, el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<div class="it" data-at="0">
      <div class="bc" style="font-size:78px;line-height:1;color:var(--muted)">${ELO.md(s.small || '')}</div>
      <div class="bc" style="font-size:${s.size || 158}px;line-height:.93;text-transform:uppercase;margin-top:22px">${ELO.md(s.head)}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);margin-top:96px;justify-items:center;color:${NAVY}">${[0, 1, 2, 3].map(ball).join('')}</div></div>`;
    const bs = [...el.querySelectorAll('.vb-b')], last = bs[3], fs = [...last.querySelectorAll('.vb-f')], lg = last.querySelector('.vb-g');
    return {el, dur: s.dur || 3.7, tick: t => {
      bs.forEach((b, i) => { // kurzer Huepfer reihum, sofort Bewegung
        const p = P(t, 0.25 + i * 0.32, 0.6 + i * 0.32); b.style.transform = `translateY(${-46 * Math.sin(Math.PI * p)}px)`; });
      const k = P(t, ba, ba + 0.8), o = out(k), sh = P(t, ba - 0.25, ba);
      last.style.color = t >= ba ? RED : NAVY;
      lg.setAttribute('transform', `translate(${sh > 0 && sh < 1 ? 5 * Math.sin(sh * 40) : 0} ${22 * o}) rotate(${12 * o})`);
      fs.forEach((f, i) => { const d = i - 2.5; f.setAttribute('transform', `translate(${(d * 6 - 3) * o} ${(-34 - 14 * (i % 2)) * Math.sin(Math.PI * Math.min(1, k * 0.8)) + 26 * o * (i % 2 ? 1 : .3)}) rotate(${(d * 4 - 5) * o})`); });
    }};
  };

  window.ELO_CUSTOM['rangbalken'] = function (s) {
    const lo = s.lo ?? 50, hi = s.hi ?? 80, H = 178, W = 888, BW = 640;
    const nums = v => String(v).replace(/[^\d,–-]/g, '').split(/[–-]/).map(x => parseFloat(x.replace(',', '.'))), px = v => (v - lo) / (hi - lo) * BW;
    const R = s.rows.map(r => ({n: r[0], v: r[1], hl: !!r[2], sub: r[3], at: r[4], x: nums(r[1])}));
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.05">${s.kicker}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.1" style="margin:16px 0 0">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0" style="position:relative;margin-top:54px;height:${H * R.length}px;width:${W}px">
        ${R.map(r => { const [a, b] = r.x, c = r.hl ? 'var(--accent)' : 'var(--fg)';
          return `<div class="rb" style="position:absolute;left:0;top:0;width:${W}px;opacity:0;color:${c}">
            <div style="display:flex;align-items:baseline;gap:18px"><span class="bc" style="font-size:54px;line-height:1;text-transform:uppercase">${r.n}</span><span style="font-size:32px;color:var(--muted)">${r.sub || ''}</span></div>
            <div style="display:flex;align-items:center;gap:24px;margin-top:12px"><div style="position:relative;width:${BW}px;height:72px;border-radius:12px;background:var(--card);overflow:hidden"><div class="rw" style="position:absolute;inset:0 auto 0 0;width:0;overflow:hidden;border-radius:12px"><div style="position:absolute;inset:0 auto 0 0;width:${px(a)}px;background:${c}"></div>${b ? `<div style="position:absolute;top:0;bottom:0;left:${px(a)}px;width:${px(b) - px(a)}px;background:${c};opacity:.4"></div>` : ''}</div></div>
            <div class="bc rv" style="font-size:72px;line-height:1;white-space:nowrap;transform-origin:left center">${r.v.replace(' %', '')}<span style="font-size:44px"> %</span></div></div></div>`; }).join('')}
      </div>
      ${s.fn ? `<div class="it" data-at="${s.fnAt ?? 0.4}" style="margin-top:14px;font-size:30px;line-height:1.35;color:var(--muted)">${ELO.md(s.fn)}</div>` : ''}`;
    const E = [...el.querySelectorAll('.rb')], B = [...el.querySelectorAll('.rw')], V = [...el.querySelectorAll('.rv')];
    const val = r => r.x[r.x.length - 1];
    // Easter Egg: der kaputte Federball aus dem Hook humpelt mit Pflaster unten durchs Bild ("egg":[von,bis])
    let egg = null; if (s.egg) { egg = document.createElement('div'); egg.style.cssText = 'position:absolute;left:0;bottom:175px;width:96px;opacity:0;color:' + RED; egg.innerHTML = patient('width:96px'); el.appendChild(egg); }
    // Easter Egg: je Balken springt der passende Ball vom Balken ab ("baelle":[["basket",1.2],["tennis",4.1],["feder",6],["tennis",8.9,0.8]], je Zeile Typ, Start, Groesse)
    const BALL = {basket: '<circle r="46" fill="#E8812F" stroke="#000037" stroke-width="6"/><path d="M-46 0H46M0 -46V46M-33 -33Q-8 0 -33 33M33 -33Q8 0 33 33" fill="none" stroke="#000037" stroke-width="5"/>',
      tennis: '<circle r="46" fill="#D5EC38" stroke="#000037" stroke-width="6"/><path d="M-31 -31Q2 0 -31 31M31 -31Q-2 0 31 31" fill="none" stroke="#fff" stroke-width="8"/>',
      feder: '<path d="M-17 14L-42 -46L-21 -40L0 -50L21 -40L42 -46L17 14Z" fill="#fff" stroke="#000037" stroke-width="6" stroke-linejoin="round"/><path d="M-8 12L-21 -40M8 12L21 -40M-29 -14H29" stroke="#000037" stroke-width="4" fill="none"/><path d="M-20 14H20V26Q20 47 0 47Q-20 47 -20 26Z" fill="#BE2850" stroke="#000037" stroke-width="6"/>'};
    const bb = (s.baelle || []).map((b, i) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:0;top:0;width:${b[0] === 'feder' ? 96 : 78}px;opacity:0;z-index:5`; d.innerHTML = `<svg viewBox="-50 -50 100 100" style="display:block;overflow:visible">${BALL[b[0]]}</svg>`; E[i].appendChild(d); return d; });
    return {el, dur: s.dur || 10, tick: t => {
      R.forEach((r, i) => {
        const g = out(P(t, r.at + 0.05, r.at + 0.65)), y = R.reduce((n, q, j) => j !== i && val(q) > val(r) ? n + (q.at <= r.at ? 1 : out(P(t, q.at - 0.35, q.at + 0.1))) : n, 0);
        E[i].style.opacity = C(P(t, r.at, r.at + 0.15)); E[i].style.transform = `translateY(${(y * H).toFixed(1)}px)`;
        B[i].style.width = (px(val(r)) * g).toFixed(1) + 'px';
        if (bb[i]) { const [ty, at, sc = 1] = s.baelle[i], w = ty === 'feder' ? 96 : 78, q = t - at, x = px(val(r)) - 90 + 210 * q, hit = 0.45, y = q < hit ? -330 * (1 - (q / hit) * (q / hit)) : -190 * (1 - Math.pow((q - hit - 0.5) / 0.5, 2)) + (q > hit + 0.5 ? 900 * Math.pow(q - hit - 0.5, 2) : 0);
          const rot = ty === 'feder' ? (q < hit ? 0 : 360 * C((q - hit) / 0.8)) : q * 420; bb[i].style.opacity = q > 0 && q < 1.9 ? 1 : 0; bb[i].style.transform = `translate(${x}px, ${y + 66 - w / 2 - w * sc / 2}px) rotate(${rot}deg) scale(${sc})`; }
        if (egg && i === 0) { const k = P(t, s.egg[0], s.egg[1]), h = Math.abs(Math.sin(k * Math.PI * 9)); egg.style.opacity = k > 0 && k < 1 ? 1 : 0; egg.style.transform = `translate(${-130 + 1300 * k}px, ${-34 * h}px) rotate(${10 * Math.sin(k * Math.PI * 9)}deg)`; }
        const p = P(t, r.at + 0.6, r.at + 1.0); V[i].style.transform = `scale(${1 + (r.hl ? 0.16 : 0.05) * Math.sin(Math.PI * p)})`;
      });
    }};
  };

  window.ELO_CUSTOM['sagt-gewinnt'] = function (s) {
    const el = document.createElement('div'); el.className = 'scene center'; const bA = s.bAt ?? 1.9;
    const blk = (q, c, at, hl) => `<div class="it" data-at="${at}" style="margin-top:${hl ? 56 : 0}px;padding:44px 52px;border-radius:28px;background:${hl ? 'var(--tint)' : 'var(--card)'}"><div class="bc" style="font-size:66px;line-height:1;text-transform:uppercase">${ELO.md(q[0])}</div><div class="bc ${c}" style="font-size:240px;line-height:.92;margin-top:14px;color:${hl ? RED : NAVY}"></div></div>`;
    el.innerHTML = `${blk(s.a, 'sa', 0.05, false)}${blk(s.b, 'sb', bA, true)}
      ${s.cap ? `<div class="bc it" data-at="${s.capAt ?? 3.2}" style="margin-top:52px;font-size:62px;line-height:1.04;text-transform:uppercase">${ELO.md(s.cap)}</div>` : ''}`;
    const a = el.querySelector('.sa'), b = el.querySelector('.sb');
    return {el, dur: s.dur || 4.8, tick: t => { a.textContent = s.a[1]; b.textContent = ELO.count(s.b[1], out(P(t, bA + 0.05, bA + 0.75))); }};
  };

  // Hook-Varianten fuer Trials:
  //   {"name":"daneben","small":"Wir geben's zu:","head":"ELO liegt *oft* daneben.","hitAt":0.9,"dur":3.0}  – Ball landet neben der Linie
  //   {"name":"vier-karten","head":"…?","flips":[0.5,0.9,1.3,1.9],"ansAt":2.9,"ans":"Ja.","dur":4.0}  – vier Tipps, der vierte ist falsch
  window.ELO_CUSTOM['daneben'] = function (s) {
    const h = s.hitAt ?? 0.9, el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<div class="it" data-at="0">
      <svg viewBox="0 0 888 470" style="width:888px;overflow:visible;color:${NAVY}">
        <path d="M0 440 H560 V150" fill="none" stroke="${NAVY}" stroke-width="16"/><path d="M0 330 H545" stroke="${NAVY}" stroke-width="7" opacity=".25"/>
        <g class="dn-s"><ellipse cx="720" cy="446" rx="70" ry="12" fill="${RED}" opacity=".25"/></g>
        <g class="dn-b"><g transform="scale(1.7)">${ball(0).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></g>
        <text class="dn-t bc" x="720" y="150" text-anchor="middle" font-size="92" fill="${RED}">AUS!</text></svg>
      <div class="bc" style="font-size:78px;line-height:1;color:var(--muted);margin-top:44px">${ELO.md(s.small || '')}</div>
      <div class="bc" style="font-size:${s.size || 176}px;line-height:.93;text-transform:uppercase;margin-top:18px">${ELO.md(s.head)}</div></div>`;
    const b = el.querySelector('.dn-b'), sh = el.querySelector('.dn-s'), tx = el.querySelector('.dn-t');
    return {el, dur: s.dur || 3, tick: t => {
      const k = C(P(t, 0, h)), x = 230 + 490 * k, y = 90 + 310 * k * k, w = P(t, h, h + 0.5), hop = t > h ? 40 * Math.sin(Math.PI * w) * (1 - w) : 0;
      b.setAttribute('transform', `translate(${x} ${y - hop}) rotate(${-62 + 40 * k + 8 * Math.sin(w * 9) * (1 - w)})`);
      b.style.color = t >= h ? RED : NAVY; sh.style.opacity = C(P(t, h - 0.3, h));
      const q = back(P(t, h, h + 0.3)); tx.style.opacity = C(P(t, h, h + 0.08)); tx.style.transformBox = 'fill-box'; tx.style.transformOrigin = 'center'; tx.style.transform = `scale(${0.4 + 0.6 * q}) rotate(-6deg)`;
    }};
  };
  window.ELO_CUSTOM['vier-karten'] = function (s) {
    const F = s.flips || [0.5, 0.9, 1.3, 1.9], el = document.createElement('div'); el.className = 'scene center';
    const OK = '<path d="M26 52l18 18 34-40"/>', NO = '<path d="M30 30l44 44M74 30L30 74"/>';
    el.innerHTML = `<div class="it" data-at="0"><div class="bc" style="font-size:${s.size || 158}px;line-height:.93;text-transform:uppercase">${ELO.md(s.head)}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-top:80px">${F.map((_, i) => `<div class="vk" style="height:250px;border-radius:26px;display:grid;place-items:center;background:var(--card);color:${NAVY}"><span class="bc vq" style="font-size:130px;grid-area:1/1;color:var(--muted-light)">?</span><svg class="vs" viewBox="0 0 104 104" style="width:170px;grid-area:1/1;opacity:0" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">${i === 3 ? NO : OK}</svg></div>`).join('')}</div>
      <div class="bc vja" style="font-size:150px;line-height:1;text-transform:uppercase;margin-top:44px;color:${RED};opacity:0;transform-origin:left center">${s.ans || 'Ja.'}</div></div>`;
    const K = [...el.querySelectorAll('.vk')], ja = el.querySelector('.vja'), ja0 = s.ansAt ?? 2.9;
    return {el, dur: s.dur || 4, tick: t => {
      K.forEach((c, i) => { const p = P(t, F[i], F[i] + 0.3), on = p >= 0.5; c.style.transform = `scaleX(${Math.max(0.04, Math.abs(Math.cos(Math.PI * p)))})`;
        c.style.background = on ? (i === 3 ? RED : NAVY) : 'var(--card)'; c.querySelector('.vq').style.opacity = on ? 0 : 1; c.querySelector('.vs').style.opacity = on ? 1 : 0; });
      ja.style.opacity = C(P(t, ja0, ja0 + 0.1)); ja.style.transform = `scale(${0.5 + 0.5 * back(P(t, ja0, ja0 + 0.3))})`;
    }};
  };

  //   {"name":"je-sicherer","kicker":"74 % ist nur der Schnitt","title":"…","cols":[["Enges Spiel","58 %","58 %",at],["Klarer Favorit","85 %","87 %",at],["Fast sicher","97 %","98 %",at]],"fn":"…","dur":10}
  //     Saeulen wachsen nacheinander, Hoehe = Trefferquote (ab 50 %), darunter was ELO vorher gesagt hat.
  window.ELO_CUSTOM['je-sicherer'] = function (s) {
    const C3 = s.cols, H = 560, n = v => parseFloat(v), el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `${s.kicker ? `<div class="bc it" data-at="0.05" style="font-size:62px;line-height:1;color:var(--muted);text-transform:uppercase">${ELO.md(s.kicker)}</div>` : ''}
      <h2 class="bc it" data-at="${s.titleAt ?? 1}" style="margin:22px 0 0;font-size:92px;line-height:.98;text-transform:uppercase">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0" style="display:grid;grid-template-columns:repeat(3,1fr);gap:30px;margin-top:40px">
      ${C3.map((c, i) => `<div class="js" style="opacity:0"><div style="position:relative;height:${H + 130}px"><div class="jb" style="position:absolute;left:0;right:0;bottom:0;height:0;border-radius:22px 22px 0 0;background:${i ? RED : NAVY};opacity:${[1, .62, 1][i]}"></div><div class="bc jv" style="position:absolute;left:0;right:0;text-align:center;font-size:112px;line-height:1;white-space:nowrap;color:${i ? RED : NAVY}"></div></div>
        <div style="border-top:6px solid var(--fg);padding-top:16px;text-align:center"><div class="bc" style="font-size:42px;line-height:1.02;text-transform:uppercase">${c[0]}</div><div style="font-size:32px;margin-top:8px;color:var(--muted);font-weight:600;white-space:nowrap">ELO sagt ${c[1]}</div></div></div>`).join('')}</div>
      ${s.fn ? `<div class="it" data-at="0.4" style="margin-top:20px;font-size:28px;color:var(--muted)">${ELO.md(s.fn)}</div>` : ''}`;
    const S3 = [...el.querySelectorAll('.js')], B3 = [...el.querySelectorAll('.jb')], V3 = [...el.querySelectorAll('.jv')];
    return {el, dur: s.dur || 10, tick: t => C3.forEach((c, i) => { const a = c[3], g = out(P(t, a, a + 0.8)), h = (n(c[2]) - 50) / 50 * H * g + 24 * g;
      S3[i].style.opacity = C(P(t, a - 0.1, a + 0.1)); B3[i].style.height = h.toFixed(1) + 'px'; V3[i].style.bottom = (h + 10).toFixed(1) + 'px'; V3[i].textContent = Math.round(50 + (n(c[2]) - 50) * g) + ' %';
      const p = P(t, a + 0.8, a + 1.15); V3[i].style.transform = `scale(${1 + 0.12 * Math.sin(Math.PI * p)})`; })};
  };

  //   {"name":"von-hundert","kicker":"74 % ist nur der Schnitt","rows":[["Enges Spiel","ELO ist unsicher:|58 % Siegchance",58,at,fillAt],["Klarer Favorit","ELO ist sich sicher:|85 % Siegchance",87,at,fillAt]],"end":"Je *sicherer* ELO ist,\ndesto öfter stimmt’s.","endAt":11,"dur":14.4}
  //     Je Fall ein Raster aus 100 Punkten: gefuellt = richtiger Tipp. Ein Fall nach dem anderen, am Ende das Fazit.
  window.ELO_CUSTOM['von-hundert'] = function (s) {
    const G = 37, D = 29, el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<div class="bc it" data-at="0.05" style="font-size:70px;line-height:1;text-transform:uppercase">${ELO.md(s.kicker)}</div>
      <div class="it" data-at="0">${s.rows.map((r, i) => `<div class="vh" style="display:flex;justify-content:space-between;align-items:center;margin-top:${i ? 28 : 36}px;padding:30px 34px;border-radius:28px;background:${i ? 'var(--tint)' : 'var(--card)'};opacity:0">
        <div><div class="bc" style="font-size:54px;line-height:1;text-transform:uppercase">${r[0]}</div><div style="font-size:32px;line-height:1.35;margin-top:10px;font-weight:600;color:var(--muted)">${r[1].replace('|', '<br>')}</div>
          <div class="vt" style="opacity:0"><div class="bc vn" style="font-size:150px;line-height:.95;margin-top:16px;color:${i ? RED : NAVY}"></div><div class="bc" style="font-size:38px;line-height:1.05;text-transform:uppercase">von 100 Tipps<br>richtig</div></div></div>
        <div style="position:relative;width:${G * 10 - G + D}px;height:${G * 10 - G + D}px;flex:none">${Array.from({length: 100}, (_, k) => `<i style="position:absolute;left:${k % 10 * G}px;top:${Math.floor(k / 10) * G}px;width:${D}px;height:${D}px;border-radius:50%;background:#d3d3df"></i>`).join('')}</div></div>`).join('')}
      <div class="bc ve" style="margin-top:40px;font-size:82px;line-height:.98;text-transform:uppercase;opacity:0">${ELO.md(s.end)}</div></div>`;
    const V = [...el.querySelectorAll('.vh')], en = el.querySelector('.ve');
    let zw = null; if (s.zwinker != null) { const d = V[1].querySelectorAll('i')[34]; zw = document.createElement('b'); zw.style.cssText = `position:absolute;left:${d.offsetLeft || 4 * G}px;top:${3 * G}px;width:${D}px;height:${D}px;z-index:3;opacity:0;transform-origin:50% 60%`; zw.innerHTML = '<svg viewBox="-50 -62 100 100" style="width:100%;height:100%;overflow:visible"><path d="M-22 -6L-40 -58L-18 -48L0 -62L18 -48L40 -58L22 -6Z" fill="#fff" stroke="#000037" stroke-width="6" stroke-linejoin="round"/><circle cy="12" r="26" fill="#fff" stroke="#000037" stroke-width="6"/><circle cx="-9" cy="8" r="5" fill="#000037"/><circle class="zo" cx="10" cy="8" r="5" fill="#000037"/><path class="zz" d="M3 9H17" stroke="#000037" stroke-width="5" stroke-linecap="round"/><path d="M-9 19Q0 27 9 19" fill="none" stroke="#000037" stroke-width="5" stroke-linecap="round"/></svg>'; d.parentElement.appendChild(zw); }
    return {el, dur: s.dur, tick: t => { s.rows.forEach((r, i) => { const a = out(P(t, r[3], r[3] + 0.4)), n = Math.round(r[2] * C(P(t, r[4], r[4] + 1.3)));
        V[i].style.opacity = a; V[i].style.transform = `translateY(${(1 - a) * 40}px)`; V[i].querySelectorAll('i').forEach((d, k) => { d.style.background = k < n ? (i ? RED : NAVY) : '#d3d3df'; });
        V[i].querySelector('.vt').style.opacity = C(P(t, r[4], r[4] + 0.15)); V[i].querySelector('.vn').textContent = n; });
      if (zw) { const q = t - s.zwinker, k = back(P(q, 0, 0.35)) * (1 - C(P(q, 2.6, 2.85))); zw.style.opacity = q > 0 && q < 2.85 ? 1 : 0; zw.style.transform = `scale(${Math.max(0.01, 3.1 * k)}) rotate(${8 * Math.sin(q * 6)}deg)`; const w = q > 1.0 && q < 1.35; zw.querySelector('.zo').style.opacity = w ? 0 : 1; zw.querySelector('.zz').style.opacity = w ? 1 : 0; }
      const e = out(P(t, s.endAt, s.endAt + 0.4)); en.style.opacity = e; en.style.transform = `translateY(${(1 - e) * 30}px)`; }};
  };

  // {"name":"handheben","small":"Wir geben’s zu:","head":"ELO irrt *sich.*","upAt":0.5,"dur":3}  – ELO-Figur hebt kleinlaut die Hand
  window.ELO_CUSTOM['handheben'] = function (s) {
    const el = document.createElement('div'); el.className = 'scene center'; const u = s.upAt ?? 0.5, N = 'stroke="#000037" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"';
    const fe = [-34, -20, -7, 7, 20, 34].map(a => `<path transform="rotate(${a}) translate(0 -88)" d="M-20 0L-25 -150Q0 -178 25 -150L20 0Z" fill="#fff" ${N}/>`).join('');
    el.innerHTML = `<div class="it" data-at="0"><svg viewBox="-300 -330 600 700" style="display:block;height:760px;margin:0 auto;overflow:visible">
      <path d="M-120 360V170Q-120 105 -55 105H55Q120 105 120 170V360Z" fill="${RED}" ${N}/><text x="0" y="285" text-anchor="middle" class="bc" font-size="100" fill="#fff">ELO</text>
      <g transform="rotate(14 -112 170)"><rect x="-150" y="150" width="62" height="165" rx="31" fill="${RED}" ${N}/><circle cx="-119" cy="322" r="34" fill="#FFF6EA" ${N}/></g>
      <g class="hh-a"><rect x="88" y="-20" width="62" height="190" rx="31" fill="${RED}" ${N}/><circle cx="119" cy="-34" r="40" fill="#FFF6EA" ${N}/></g>
      <g class="hh-h"><g>${fe}</g><rect x="-118" y="-112" width="236" height="44" rx="22" fill="${RED}" ${N}/><path d="M-128 -72H128Q150 105 0 112Q-150 105 -128 -72Z" fill="#FFF6EA" ${N}/>
        <circle cx="-48" cy="0" r="29" fill="#fff" ${N}/><circle cx="48" cy="0" r="29" fill="#fff" ${N}/><g class="hh-e"><circle cx="-48" cy="2" r="13" fill="#000037"/><circle cx="48" cy="2" r="13" fill="#000037"/></g>
        <path d="M-84 -38L-26 -52M84 -38L26 -52" ${N} fill="none"/><path d="M-26 66Q0 48 26 66" ${N} fill="none"/><ellipse cx="-92" cy="46" rx="20" ry="11" fill="${RED}" opacity=".3"/><ellipse cx="92" cy="46" rx="20" ry="11" fill="${RED}" opacity=".3"/></g></svg>
      <div class="bc" style="font-size:78px;line-height:1;color:var(--muted);margin-top:20px">${ELO.md(s.small)}</div><div class="bc" style="font-size:${s.size || 190}px;line-height:.93;text-transform:uppercase;margin-top:16px">${ELO.md(s.head)}</div></div>`;
    const a = el.querySelector('.hh-a'), h = el.querySelector('.hh-h'), e = el.querySelector('.hh-e');
    return {el, dur: s.dur || 3, tick: t => { const k = back(P(t, u, u + 0.45)); a.setAttribute('transform', `rotate(${30 + 135 * (1 - k) + 6 * Math.sin(t * 9) * C(k)} 119 160)`);
      h.setAttribute('transform', `translate(0 ${6 * out(P(t, u, u + 0.6))}) rotate(${-6 * out(P(t, u, u + 0.5)) + 1.5 * Math.sin(t * 3)})`); const x = -9 + 18 * out(P(t, u + 0.5, u + 0.8)) - 12 * out(P(t, u + 1.3, u + 1.6)); e.setAttribute('transform', `translate(${x} 5)`); }};
  };
  // {"name":"mythos","claim":"Ein gutes Rating liegt *immer* richtig.","stamp":"Mythos","at":0.2,"line":"ELO tippt jedes *vierte* Spiel falsch.","lineAt":2.6,"dur":4.4}
  window.ELO_CUSTOM['mythos'] = function (s) {
    const el = document.createElement('div'); el.className = 'scene center'; const a = s.at ?? 0.2;
    el.innerHTML = `<div class="it" data-at="0"><div style="position:relative;padding:56px 48px 60px;border-radius:30px;background:var(--card)"><div class="bc my-c" style="font-size:138px;line-height:.95;text-transform:uppercase">${ELO.md(s.claim)}</div>
      <div class="bc my-s" style="position:absolute;right:-6px;bottom:-128px;padding:14px 40px 18px;border:14px solid ${RED};border-radius:26px;color:${RED};background:rgba(255,255,255,.93);font-size:150px;line-height:1;letter-spacing:.03em;text-transform:uppercase">${s.stamp}</div></div>
      <div class="bc my-l" style="font-size:104px;line-height:.98;text-transform:uppercase;margin-top:185px;opacity:0">${ELO.md(s.line)}</div></div>`;
    const c = el.querySelector('.my-c'), st = el.querySelector('.my-s'), l = el.querySelector('.my-l');
    return {el, dur: s.dur || 4.4, tick: t => { const k = P(t, a, a + 0.16), w = P(t, a + 0.16, a + 0.6); st.style.opacity = C(k * 4); st.style.transform = `rotate(${-8 + 3 * Math.sin(w * 10) * (1 - w)}deg) scale(${2.6 - 1.6 * k * k})`; c.style.opacity = 1 - 0.55 * out(P(t, s.lineAt - 0.15, s.lineAt + 0.35));
      const e = out(P(t, s.lineAt, s.lineAt + 0.35)); l.style.opacity = e; l.style.transform = `translateY(${(1 - e) * 36}px)`; }};
  };

  // {"name":"was-elo-macht","title":"Und was\n*macht* ELO?","at":[2,4.6,7.6],"dur":11,"fn":"…"}  – drei Schritte: misst (Skala), tippt (Siegchance), Punkte (Zaehler)
  window.ELO_CUSTOM['was-elo-macht'] = function (s) {
    const el = document.createElement('div'); el.className = 'scene center'; const N = 'stroke="#000037" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"', A = s.at;
    const fe = [-34, -20, -7, 7, 20, 34].map(a => `<path transform="rotate(${a}) translate(0 -88)" d="M-20 0L-25 -150Q0 -178 25 -150L20 0Z" fill="#fff" ${N}/>`).join('');
    const kopf = `<svg viewBox="-200 -290 400 420" style="display:block;width:230px;overflow:visible"><g class="wk">${fe}<rect x="-118" y="-112" width="236" height="44" rx="22" fill="${RED}" ${N}/><path d="M-128 -72H128Q150 105 0 112Q-150 105 -128 -72Z" fill="#FFF6EA" ${N}/><circle cx="-48" cy="-4" r="29" fill="#fff" ${N}/><circle cx="48" cy="-4" r="29" fill="#fff" ${N}/><g class="we"><circle cx="-48" cy="-2" r="13" fill="#000037"/><circle cx="48" cy="-2" r="13" fill="#000037"/></g><path d="M-36 46Q0 88 36 46Z" fill="#fff" ${N}/></g></svg>`;
    const karte = (n, t, x) => `<div class="wc" style="background:var(--card);border-radius:28px;padding:30px 36px 34px;margin-top:22px;opacity:0;height:270px;box-sizing:border-box"><div class="bc" style="display:flex;align-items:center;gap:20px;font-size:62px;line-height:1;text-transform:uppercase"><span style="flex:none;width:66px;height:66px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font-size:44px">${n}</span><span>${ELO.md(t)}</span></div>${x}</div>`;
    el.innerHTML = `<div class="it" data-at="0">
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:20px"><div class="bc" style="font-size:112px;line-height:.95;text-transform:uppercase">${ELO.md(s.title)}</div><div style="flex:none;margin-bottom:-30px">${kopf}</div></div>
      ${karte(1, '*Misst* deine Spielstärke', `<div style="position:relative;height:40px;margin-top:62px;border-radius:20px;background:linear-gradient(90deg,#D9DAE6,${RED})"><div class="wm" style="position:absolute;top:50%;left:0;width:78px;height:78px;margin:-39px 0 0 -39px;border-radius:50%;background:#fff;border:9px solid ${NAVY};box-sizing:border-box"></div><div class="bc wd" style="position:absolute;top:-62px;left:0;width:120px;margin-left:-60px;text-align:center;font-size:42px;line-height:1">DU</div></div>`)}
      ${karte(2, '*Tippt* dein nächstes Spiel', `<div style="display:flex;gap:8px;height:74px;margin-top:22px"><div class="wl" style="width:50%;border-radius:14px;background:${RED};color:#fff;display:flex;align-items:center;padding-left:24px"><span class="bc" style="font-size:52px;white-space:nowrap"></span></div><div style="flex:1;border-radius:14px;background:#C9CADA;color:${NAVY};display:flex;align-items:center;justify-content:flex-end;padding-right:24px"><span class="bc wr" style="font-size:52px;white-space:nowrap"></span></div></div><div class="wt" style="font-size:36px;font-weight:600;line-height:1;margin-top:20px;opacity:0">Stimmt bei <b style="color:${RED}">74 von 100</b> Spielen.</div>`)}
      ${karte(3, 'Sieg? *Punkte* für dich', `<div style="display:flex;align-items:center;justify-content:space-between;margin-top:26px"><div class="bc" style="font-size:112px;line-height:1"><span style="font-size:54px;color:var(--muted)">DEIN ELO </span><span class="wn" style="font-variant-numeric:tabular-nums"></span></div><div class="bc wp" style="font-size:72px;line-height:1;background:${RED};color:#fff;border-radius:40px;padding:12px 32px 16px">+${s.plus}</div></div>`)}
      <div class="wf" style="font-size:30px;color:var(--muted);margin-top:18px;opacity:0">${s.fn}</div></div>`;
    const q = c => el.querySelector(c), K = [...el.querySelectorAll('.wc')], z = v => String(v).replace(/(\d)(\d{3})$/, '$1.$2');
    return {el, dur: s.dur, tick: t => {
      K.forEach((k, i) => { const e = out(P(t, A[i], A[i] + 0.4)); k.style.opacity = e; k.style.transform = `translateY(${(1 - e) * 50}px)`; }); q('.wf').style.opacity = out(P(t, A[1], A[1] + 0.4));
      const m = 8 + 56 * back(P(t, A[0] + 0.5, A[0] + 1.3)); q('.wm').style.left = q('.wd').style.left = m + '%';
      const v = 50 + 8 * out(P(t, A[1] + 0.6, A[1] + 1.3)); q('.wl').style.width = v + '%'; q('.wl').firstElementChild.textContent = 'Du ' + Math.round(v) + ' %'; q('.wr').textContent = 'Gegner ' + (100 - Math.round(v)) + ' %'; q('.wt').style.opacity = out(P(t, A[1] + 1.4, A[1] + 1.8));
      q('.wn').textContent = z(s.elo + Math.round(s.plus * out(P(t, A[2] + 1.0, A[2] + 1.8)))); const b = P(t, A[2] + 0.7, A[2] + 1.05); q('.wp').style.transform = `scale(${Math.max(0.01, back(b))})`; q('.wp').style.opacity = b > 0 ? 1 : 0;
      let g = 0; A.forEach(a => g += out(P(t, a, a + 0.3))); q('.wk').setAttribute('transform', `translate(0 ${-7 * Math.abs(Math.sin(t * 5))}) rotate(${4 * Math.sin(t * 2.6)})`); q('.we').setAttribute('transform', `translate(${-7 * C(g)} ${(4 + 2.5 * g) * C(g)})`); }};
  };
})();
