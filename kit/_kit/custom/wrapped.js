window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// "Wrapped"-Jahresrückblick: eigene, bewusst bunte Optik (nur für den Jahresrückblick, sonst gilt das ELO-Design).
// Jede Szene ist vollflächig (überdeckt Kopf und Kreis), Wechsel per Kreis-Wischer, oben Story-Balken.
// {"type":"custom","script":"custom/wrapped.js","name":"wrapped","kind":"hook|zahlen|spitze|satz|drei|match|elo|outro","i":0,"n":8,"dur":4, ...}
(function () {
  if (!document.getElementById('wr-fonts')) {
    const st = document.createElement('style'); st.id = 'wr-fonts';
    st.textContent = `@font-face{font-family:WBlack;src:url(assets/archivo-black.woff2) format('woff2')}
@font-face{font-family:WGrot;src:url(assets/bricolage.woff2) format('woff2');font-weight:200 800}
.wr{position:absolute;left:0;top:0;right:auto;bottom:auto;width:1080px;height:1920px;overflow:hidden;z-index:20;font-family:WGrot,sans-serif;flex-direction:column}
.wr .blk{font-family:WBlack,sans-serif;line-height:.92;letter-spacing:-.02em}
.wr .lab{font-family:WGrot;font-weight:700;letter-spacing:-.01em}
.wr .bars{position:absolute;left:48px;right:48px;top:64px;display:flex;gap:10px;z-index:3}
.wr .bars span{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.35);overflow:hidden}
.wr .bars span i{display:block;height:100%;width:0;background:#fff}
.wr .brand{position:absolute;left:64px;top:110px;display:flex;align-items:center;gap:16px;z-index:3;font-family:WGrot;font-weight:700;font-size:34px}
.wr .brand img{width:58px;height:58px;border-radius:14px}
.wr .shape{position:absolute;border-radius:50%}`;
    document.head.appendChild(st);
    document.fonts.load('100px WBlack'); document.fonts.load('700 100px WGrot');
  }
  const C = {plum: '#1B0A2E', lime: '#CBF266', pink: '#FF6FB5', blue: '#2F48F5', orange: '#FF7A2F', cream: '#FFF1DC'};
  const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), back = x => ELO.back(x), cl = x => ELO.clamp(x);
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const md = s => ELO.md(s);
  const LOOK = {
    hook: [C.plum, C.cream, C.lime, C.pink], zahlen: [C.lime, C.plum, C.plum, C.pink], spitze: [C.pink, C.plum, C.plum, C.lime],
    satz: [C.blue, C.cream, C.lime, C.pink], drei: [C.orange, C.plum, C.plum, C.cream], match: [C.plum, C.cream, C.lime, C.pink],
    elo: [C.cream, C.plum, C.pink, C.blue], outro: [C.lime, C.plum, C.plum, C.pink]};

  window.ELO_CUSTOM['wrapped'] = function (s) {
    const [bg, fg, acc, deco] = LOOK[s.look || s.kind] || LOOK.hook, dur = s.dur || 4, n = s.n || 8, idx = s.i || 0;
    const el = document.createElement('div'); el.className = 'scene wr';
    el.style.background = bg; el.style.color = fg;
    const light = fg !== C.plum;
    const bars = `<div class="bars">${Array.from({length: n}, (_, k) => `<span style="background:${light ? 'rgba(255,255,255,.3)' : 'rgba(27,10,46,.2)'}"><i style="background:${fg};width:${k < idx ? 100 : 0}%"></i></span>`).join('')}</div>`;
    const brand = `<div class="brand"><img src="assets/logo.png" alt=""><span>Badminton ELO <span style="color:${acc === fg ? deco : acc}">Wrapped</span></span></div>`;
    const shapes = `<div class="shape s1" style="width:900px;height:900px;right:-380px;top:-260px;background:${deco};opacity:.9"></div>
      <div class="shape s2" style="width:520px;height:520px;left:-200px;bottom:-160px;background:${acc === fg ? deco : acc};opacity:.85"></div>`;
    let body = '';
    const box = (inner, top = 470) => `<div style="position:absolute;left:84px;right:84px;top:${top}px;z-index:2">${inner}</div>`;
    if (s.kind === 'hook') {
      body = box(`<div class="lab" style="font-size:46px;color:${acc}">${s.kicker || ''}</div>
        <div class="blk" style="font-size:${s.size || 150}px;margin-top:30px">${s.headCount ? md(s.headline).replace(String(s.headCount.to), '<span class="wr-hc">0</span>') : md(s.headline)}</div>
        <div class="blk wr-c" style="font-size:118px;margin-top:70px;color:${acc}">0</div>
        <div class="lab wr-cl" style="font-size:46px;margin-top:12px;opacity:0">${s.countLabel || ''}</div>`, 420);
    } else if (s.kind === 'zahlen') {
      body = box(`<div class="lab" style="font-size:54px">${md(s.title)}</div>
        <div style="margin-top:46px;display:flex;flex-direction:column;gap:30px">${s.rows.map(r => `<div class="wr-r" style="opacity:0"><div class="blk wr-n" data-v="${r[0]}" style="font-size:150px">0</div><div class="lab" style="font-size:48px;margin-top:4px">${r[1]}</div></div>`).join('')}</div>`, 400);
    } else if (s.kind === 'spitze' || s.kind === 'satz' || s.kind === 'elo') {
      // zwei Stufen: erst Zeile 1 (+ optional Zahl 1), dann Überleitung, große Zahl, Unterzeile
      body = box(`${s.l1 ? `<div class="lab wr-a" style="font-size:66px;line-height:1.08">${md(s.l1)}</div>` : ''}
        ${s.big1 ? `<div class="blk wr-b1" style="font-size:${s.big1Size || 230}px;margin-top:10px">${s.big1}</div>` : ''}
        ${s.l2 ? `<div class="lab wr-c2" style="font-size:66px;line-height:1.08;margin-top:${s.big1 ? 90 : 40}px;opacity:0">${md(s.l2)}</div>` : ''}
        <div class="blk wr-big" style="font-size:${s.bigSize || 330}px;margin-top:10px;color:${s.bigColor ? C[s.bigColor] : fg};opacity:0;transform-origin:left center">${s.big}</div>
        <div class="lab wr-sub" style="font-size:52px;line-height:1.12;margin-top:14px;opacity:0">${md(s.sub || '')}</div>`, s.top || 470);
    } else if (s.kind === 'paare') {
      body = box(s.blocks.map((b, k) => `<div class="wr-pb" style="margin-top:${k ? (s.gap || 110) : 0}px">
          <div class="lab wr-pre" style="font-size:${b.preSize || 64}px;line-height:1.08;opacity:0">${md(b.pre || '')}</div>
          <div class="blk wr-pbig" style="font-size:${b.size || 240}px;margin-top:8px;color:${b.color ? C[b.color] : fg};opacity:0;transform-origin:left center">${b.big}</div>
          <div class="lab wr-post" style="font-size:${b.postSize || 52}px;line-height:1.12;margin-top:12px;opacity:0">${md(b.post || '')}</div></div>`).join('')
        + (s.after ? `<div class="lab wr-after" style="font-size:${s.afterSize || 70}px;margin-top:110px;color:${acc === fg ? deco : acc};opacity:0">${md(s.after)}</div>` : ''), s.top || 400);
    } else if (s.kind === 'drei') {
      const dots = Array.from({length: 4}, (_, k) => `<span class="wr-d" style="width:150px;height:150px;border-radius:50%;border:10px solid ${fg};box-sizing:border-box;background:${k === 3 ? fg : 'transparent'};transform:scale(0)"></span>`).join('');
      body = box(`<div class="lab wr-a" style="font-size:70px;line-height:1.08">${md(s.l1)}</div>
        <div style="display:flex;gap:34px;margin-top:56px">${dots}</div>
        <div class="lab wr-c2" style="font-size:70px;line-height:1.08;margin-top:90px;opacity:0">${md(s.l2)}</div>
        <div class="blk wr-big" style="font-size:150px;margin-top:20px;opacity:0;transform-origin:left center">${s.big}</div>
        ${s.sub ? `<div class="lab wr-sub" style="font-size:52px;margin-top:16px;opacity:0">${md(s.sub)}</div>` : ''}`, 470);
    } else if (s.kind === 'match') {
      const sets = s.sets.map((x, k) => `<div class="wr-set" style="flex:1;opacity:0;border-radius:28px;padding:24px 0;text-align:center;background:${k === s.sets.length - 1 ? C.lime : 'rgba(27,10,46,.06)'}">
          <div class="blk" style="font-size:96px;color:${C.plum}">${x[0]}</div><div style="height:4px;margin:10px 30px;background:${C.plum};opacity:.15"></div><div class="blk" style="font-size:96px;color:${C.plum}">${x[1]}</div></div>`).join('');
      const wb = s.winner === 'b';
      body = box(`<div class="lab" style="font-size:${s.titleSize || 54}px;color:${acc}">${md(s.title)}</div>
        ${s.items ? `<div style="margin-top:22px">${s.items.map(x => `<div class="lab wr-it" style="font-size:56px;line-height:1.14;opacity:0">${md(x)}</div>`).join('')}</div>` : ''}
        ${s.info ? `<div class="lab wr-info" style="font-size:56px;line-height:1.12;margin-top:26px;opacity:0">${md(s.info)}</div>` : ''}
        <div class="wr-card" style="margin-top:44px;background:${C.cream};color:${C.plum};border-radius:44px;padding:44px;opacity:0">
          <div class="lab" style="font-size:34px;opacity:.7">${s.event}</div>
          <div style="display:grid;grid-template-columns:1fr 110px;gap:12px;margin-top:30px;align-items:center">
            <div class="lab" style="font-size:44px;opacity:${wb ? .55 : 1}">${s.a}</div><div class="lab" style="font-size:36px;text-align:right">${wb ? '' : 'Sieg'}</div>
            <div class="lab" style="font-size:44px;opacity:${wb ? 1 : .55}">${s.b}</div><div class="lab" style="font-size:36px;text-align:right">${wb ? 'Sieg' : ''}</div></div>
          <div style="display:flex;gap:20px;margin-top:36px">${sets}</div></div>
        <div class="lab wr-sub" style="font-size:54px;line-height:1.1;margin-top:46px;opacity:0">${md(s.sub)}</div>`, s.top || 400);
    } else if (s.kind === 'outro') {
      body = box(`${s.kicker ? `<div class="lab wr-ok" style="font-size:58px;margin-bottom:30px">${md(s.kicker)}</div>` : ''}<div class="blk" style="font-size:${s.size || 150}px">${md(s.headline)}</div>
        ${s.sub ? `<div class="lab wr-os" style="font-size:60px;line-height:1.12;margin-top:60px;opacity:0">${md(s.sub)}</div>` : ''}
        ${s.url ? `<div class="lab wr-url" style="font-size:66px;font-weight:800;margin-top:90px;opacity:0">${s.url}</div>` : ''}
        ${s.cta === false ? '' : `<div class="wr-btn" style="margin-top:${s.url ? 34 : (s.sub ? 110 : 80)}px;display:inline-flex;align-items:center;gap:20px;background:${C.plum};color:${C.lime};border-radius:999px;padding:34px 52px;font-family:WGrot;font-weight:800;font-size:46px;opacity:0">${s.cta || 'Findet es heraus – Link in Bio'} <span>→</span></div>`}
        
        ${s.kommentar ? `<div class="wr-ko" style="margin-top:70px;display:flex;align-items:center;gap:26px;opacity:0"><svg width="70" height="110" viewBox="0 0 70 110"><path d="M35 6 V94 M8 68 L35 98 L62 68" fill="none" stroke="${C.plum}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="lab" style="font-size:58px">${md(s.kommentar)}</span></div>` : ''}`, 470);
    }
    el.innerHTML = shapes + bars + brand + body;
    // Akzentfarbe für *Wort*
    el.querySelectorAll('.acc,strong,em').forEach(e => e.style.color = acc === fg ? deco : acc);
    const q = c => el.querySelector(c), qa = c => [...el.querySelectorAll(c)];
    const s1 = q('.s1'), s2 = q('.s2'), barI = qa('.bars i')[idx];
    return {el, dur, tick: t => {
      // Einstieg: Kreis-Wischer (nicht in der ersten Szene)
      el.style.clipPath = idx === 0 ? 'none' : `circle(${(out(P(t, 0, 0.45)) * 160).toFixed(1)}% at 85% 10%)`;
      if (barI) barI.style.width = (100 * cl(t / dur)) + '%';
      s1.style.transform = `translate(${-40 * Math.sin(t * 0.7)}px,${30 * Math.sin(t * 0.9)}px) scale(${1 + 0.05 * Math.sin(t * 1.3)})`;
      s2.style.transform = `translate(${30 * Math.sin(t * 0.8 + 1)}px,${-25 * Math.sin(t * 1.1)}px) scale(${1 + 0.06 * Math.sin(t * 1.7 + 2)})`;
      const fade = (e, a, d = 0.35) => { if (e) { const k = out(P(t, a, a + d)); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 50}px)`; } };
      const pop = (e, a) => { if (e) { const k = back(P(t, a, a + 0.45)); e.style.opacity = cl(P(t, a, a + 0.15)); e.style.transform = `scale(${0.5 + 0.5 * k})`; } };
      if (s.kind === 'hook') {
        const c = q('.wr-c'), a = s.countAt ?? 0.6, d = s.countDur ?? 1.8, k = out(P(t, a, a + d));
        const hc = q('.wr-hc'); if (hc) { const h = s.headCount, ha = h.at ?? 0, hd = h.dur ?? 1.5, hk = P(t, ha, ha + hd);
          hc.textContent = Math.round(h.to * out(hk)); hc.style.display = 'inline-block'; hc.style.minWidth = '1.15em'; }
        if (s.countStatic) { c.textContent = fmt(s.count); pop(c, a); } else
        c.textContent = fmt(s.count * k);
        const pp = P(t, a + d, a + d + 0.35); c.style.transform = `scale(${1 + 0.1 * Math.sin(Math.PI * pp)})`; c.style.transformOrigin = 'left center';
        fade(q('.wr-cl'), a + d);
      } else if (s.kind === 'zahlen') {
        qa('.wr-r').forEach((r, k) => { const a = 0.4 + k * (s.step || 0.55); fade(r, a); const nEl = r.querySelector('.wr-n'); nEl.textContent = fmt(+nEl.dataset.v * out(P(t, a, a + 0.8))); });
      } else if (s.kind === 'spitze' || s.kind === 'satz' || s.kind === 'elo') {
        fade(q('.wr-a'), 0.15); if (q('.wr-b1')) pop(q('.wr-b1'), s.big1At ?? 0.6);
        fade(q('.wr-c2'), s.l2At ?? 1.5); pop(q('.wr-big'), s.bigAt ?? 2.0); fade(q('.wr-sub'), s.subAt ?? 2.6);
        const bg2 = q('.wr-big'); if (bg2 && s.countTo) { const a = s.bigAt ?? 2.0; bg2.textContent = fmt(s.countTo * out(P(t, a, a + 0.9))); }
      } else if (s.kind === 'paare') {
        qa('.wr-pb').forEach((e, k) => { const b = s.blocks[k], a = b.at ?? (0.15 + k * 2.4), c = b.countTo ? 0.9 : 0;
          fade(e.querySelector('.wr-pre'), a); pop(e.querySelector('.wr-pbig'), a + 0.45);
          if (b.countTo) e.querySelector('.wr-pbig').textContent = fmt(b.countTo * out(P(t, a + 0.45, a + 0.45 + c)));
          fade(e.querySelector('.wr-post'), a + 0.8 + c); });
        fade(q('.wr-after'), s.afterAt ?? 1.8);
      } else if (s.kind === 'drei') {
        fade(q('.wr-a'), 0.15); qa('.wr-d').forEach((d, k) => { const a = 0.5 + k * 0.18; d.style.transform = `scale(${back(P(t, a, a + 0.4))})`; });
        fade(q('.wr-c2'), s.l2At ?? 2.0); pop(q('.wr-big'), (s.l2At ?? 2.0) + 0.5); fade(q('.wr-sub'), (s.l2At ?? 2.0) + 1.0);
      } else if (s.kind === 'match') {
        fade(q('.wr-info'), s.infoAt ?? 0.6); qa('.wr-it').forEach((e, k) => fade(e, (s.itemsAt ?? 0.7) + k * (s.itemStep ?? 0.7))); fade(q('.wr-card'), s.cardAt ?? 0.3);
        qa('.wr-set').forEach((e, k) => { const a = (s.setAt || 1.0) + k * (s.setStep || 0.8); pop(e, a); if (k === s.sets.length - 1 && t > a + 0.5) e.style.transform = `scale(${1 + 0.04 * Math.sin((t - a) * 6)})`; });
        fade(q('.wr-sub'), s.subAt ?? 3.4);
      } else if (s.kind === 'outro') {
        pop(q('.wr-btn'), s.btnAt ?? 0.8); fade(q('.wr-os'), s.subAt ?? 0.9); fade(q('.wr-url'), s.urlAt ?? ((s.btnAt ?? 0.8) - 0.3)); if (q('.wr-ko')) fade(q('.wr-ko'), 1.4);
        const ko = q('.wr-ko svg'); if (ko && t > 1.4) ko.style.transform = `translateY(${14 * Math.abs(Math.sin((t - 1.4) * 4))}px)`;
      }
    }};
  };
})();
