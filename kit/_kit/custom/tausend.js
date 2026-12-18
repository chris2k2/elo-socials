// Tausend Punkte: Raster aus 1.000 Punkten füllt sich, genau einer wird rot und pulsiert ("1 von 1.000").
//   {"type":"custom","script":"custom/tausend.js","name":"tausend","kicker":"…","title":"Von *1.000* Spielen",
//    "line":"geht bis 15 *eins* anders aus.","cap":"…","fill":[0.5,1.7],"redAt":2.0,"lineAt":2.3,"capAt":3.1,"dur":5.4}
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), C = x => ELO.clamp(x);
  window.ELO_CUSTOM['tausend'] = function (s) {
    const COLS = 40, ROWS = 25, D = 16, G = 6, reds = [].concat(s.red ?? 613), red = reds[0], [f0, f1] = s.fill || [0.5, 1.7], rA = s.redAt ?? 2.0;
    const el = document.createElement('div'); el.className = 'scene center';
    const dots = [];
    for (let i = 0; i < COLS * ROWS; i++) dots.push(`<i style="position:absolute;left:${(i % COLS) * (D + G)}px;top:${Math.floor(i / COLS) * (D + G)}px;width:${D}px;height:${D}px;border-radius:50%;background:var(--fg);opacity:0"></i>`);
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${s.kicker}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.2" style="margin:14px 0 0;${s.titleSize ? `font-size:${s.titleSize}px;line-height:1` : ''}">${ELO.md(s.title || 'Von *1.000* Spielen')}</h2>
      <div class="it" data-at="0.3" style="position:relative;margin-top:40px;width:${COLS * (D + G) - G}px;height:${ROWS * (D + G) - G}px">${dots.join('')}
        ${reds.map(r => `<b class="ring" style="position:absolute;left:${(r % COLS) * (D + G) + D / 2}px;top:${Math.floor(r / COLS) * (D + G) + D / 2}px;width:0;height:0;border-radius:50%;border:5px solid var(--accent);transform:translate(-50%,-50%);opacity:0"></b>`).join('')}</div>
      <div class="bc h2 it" data-at="${s.lineAt ?? 2.3}" style="margin-top:40px;${s.lineSize ? `font-size:${s.lineSize}px;line-height:1` : ''}">${ELO.md(s.line || '')}</div>
      ${s.cap ? `<div class="cap it" data-at="${s.capAt ?? 3.1}" style="margin-top:24px">${ELO.md(s.cap)}</div>` : ''}`;
    const ds = [...el.querySelectorAll('i')], rings = [...el.querySelectorAll('.ring')];
    return {el, dur: s.dur || 5.4, tick: t => {
      const n = Math.floor(ds.length * C(P(t, f0, f1)));
      ds.forEach((d, i) => { d.style.opacity = i < n ? (reds.includes(i) && t >= rA ? 1 : 0.85) : 0; });
      const k = P(t, rA, rA + 0.35), pk = ((t - rA) % 1.1) / 1.1, sz = t >= rA ? 20 + 70 * pk : 0;
      reds.forEach((ri, j) => { const r = ds[ri];
        r.style.background = t >= rA ? 'var(--accent)' : 'var(--fg)'; r.style.transform = `scale(${t >= rA ? 1 + 0.9 * Math.sin(Math.PI * Math.min(k, 1)) + (s.redScale ?? 0.25) : 1})`;
        rings[j].style.width = rings[j].style.height = sz + 'px'; rings[j].style.opacity = t >= rA ? (1 - pk) * 0.9 : 0; });
    }};
  };
})();
