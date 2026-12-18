// Paare: je Zeile zwei Balken (A grau, B rot), Zeilen erscheinen nacheinander, Balken wachsen, B-Wert pulsiert bei hl-Zeilen.
//   {"type":"custom","script":"custom/paare.js","name":"paare","kicker":"…","title":"…","legA":"bis 21","legB":"bis 15",
//    "rows":[["Label","Zusatz","39,8 %","39,0 %",hervorheben]],"hi":45,"start":1.0,"step":0.7,"cap":"…","capAt":4.5,"dur":7,
//    "focus":{"row":2,"at":4.4,"until":8}}  (optional: andere Zeilen ab at abblenden)
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, C = x => ELO.clamp(x);
  window.ELO_CUSTOM['paare'] = function (s) {
    const hi = s.hi ?? 45, W = s.w ?? 600, t0 = s.start ?? 1.0, st = s.step ?? 0.7, n = s.rows.length;
    const num = v => parseFloat(String(v).replace(/[^\d,]/g, '').replace(',', '.')), px = v => num(v) / hi * W;
    const dur = s.dur || t0 + n * st + 2.8, capAt = s.capAt ?? (t0 + n * st + 0.4);
    const bar = (v, red) => `<div style="display:flex;align-items:center;gap:20px;height:66px"><div class="pb" data-w="${px(v).toFixed(1)}" style="height:66px;width:0;border-radius:0 10px 10px 0;background:${red ? 'var(--accent)' : 'var(--fg)'};opacity:${red ? 1 : .75}"></div><div class="bc pv" data-v="${v}" style="font-size:58px;white-space:nowrap;color:${red ? 'var(--accent)' : 'var(--fg)'};transform-origin:left center"></div></div>`;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${s.kicker}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.25" style="margin:16px 0 0">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0.5" style="display:flex;gap:40px;margin-top:22px;font-size:34px;font-weight:600;color:var(--muted)">
        <span style="display:inline-flex;align-items:center;gap:14px"><i style="display:block;width:40px;height:30px;border-radius:6px;background:var(--fg);opacity:.75"></i>${s.legA || 'bis 21'}</span>
        <span style="display:inline-flex;align-items:center;gap:14px"><i style="display:block;width:40px;height:30px;border-radius:6px;background:var(--accent)"></i>${s.legB || 'bis 15'}</span></div>
      <div class="it" data-at="0" style="margin-top:44px;display:flex;flex-direction:column;gap:54px">
        ${s.rows.map(r => `<div class="pr" style="display:grid;grid-template-columns:230px 1fr;align-items:center;gap:24px;opacity:0">
          <div style="text-align:right;line-height:1.05"><div class="bc" style="font-size:50px;text-transform:uppercase;white-space:nowrap">${r[0]}</div>${r[1] ? `<div style="font-size:28px;color:var(--muted)">${r[1]}</div>` : ''}</div>
          <div style="display:flex;flex-direction:column;gap:10px;border-left:5px solid var(--fg)">${bar(r[2], false)}${bar(r[3], true)}</div></div>`).join('')}
      </div>
      ${s.cap ? `<div class="bc it" data-at="${capAt.toFixed(2)}" style="margin-top:50px;font-size:54px;text-transform:uppercase;line-height:1.02">${ELO.md(s.cap)}</div>` : ''}`;
    const rows = [...el.querySelectorAll('.pr')], bars = [...el.querySelectorAll('.pb')], vals = [...el.querySelectorAll('.pv')];
    return {el, dur, tick: t => {
      s.rows.forEach((r, k) => {
        const a = t0 + k * st, fo = s.focus && k !== s.focus.row ? 1 - 0.7 * (P(t, s.focus.at, s.focus.at + 0.3) - P(t, s.focus.until ?? 99, (s.focus.until ?? 99) + 0.3)) : 1; rows[k].style.opacity = C(P(t, a, a + 0.2)) * fo;
        [0, 1].forEach(j => { const i = 2 * k + j, g = out(P(t, a + 0.1 + j * 0.15, a + 0.6 + j * 0.15));
          bars[i].style.width = (+bars[i].dataset.w * g).toFixed(1) + 'px'; vals[i].textContent = ELO.count(vals[i].dataset.v, g); });
        if (r[4]) { const p = P(t, a + 0.8, a + 1.2); vals[2 * k + 1].style.transform = `scale(${1 + 0.2 * Math.sin(Math.PI * p)})`; }
      });
    }};
  };
})();
