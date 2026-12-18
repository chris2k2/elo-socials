window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// Rostkurve: ELO-Abweichung je Spiel nach der Pause als Linie um die Nulllinie "dein ELO".
// {"type":"custom","script":"custom/rostkurve.js","name":"rostkurve","kicker":"Und danach?","title":"Der Rost ist *schnell weg*",
//  "points":[["1. Spiel",-30],["2. Spiel",18],["3. Spiel",21]],"cap":"Ab Spiel 2 bist du sogar *etwas besser.*","start":0.6,"step":0.7,"capAt":2.8,"dur":5.5}
(function () {
  const RED = '#BD2650', NAVY = '#000037';
  window.ELO_CUSTOM['rostkurve'] = function (s) {
    const P = s.points || [['1. Spiel', -30], ['2. Spiel', 18], ['3. Spiel', 21]];
    const W = 888, H = 560, padL = 40, padR = 60, top = 70, bot = 90, lo = s.lo ?? -40, hi = s.hi ?? 30;
    const X = i => padL + i * (W - padL - padR) / (P.length - 1), Y = v => top + (hi - v) / (hi - lo) * (H - top - bot);
    const y0 = Y(0), t0 = s.start ?? 0.6, st = s.step ?? 0.7;
    const d = P.map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(p[1])}`).join(' ');
    const fmt = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v);
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<div class="it" data-at="0" style="width:${W}px">
      ${s.kicker ? `<div class="kicker">${ELO.md(s.kicker)}</div>` : ''}
      <h2 class="bc" style="margin:0;font-size:${s.size || 100}px;line-height:.95">${ELO.md(s.title || 'Der Rost ist *schnell weg*')}</h2>
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin-top:40px;overflow:visible;font-family:var(--body)">
        <line x1="0" y1="${y0}" x2="${W}" y2="${y0}" stroke="${NAVY}" stroke-width="4" stroke-dasharray="14 10"/>
        <text x="${W}" y="${y0 - 16}" text-anchor="end" font-size="34" font-weight="700" fill="${NAVY}">dein ELO</text>
        <path class="rk-l" d="${d}" fill="none" stroke="${RED}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        ${P.map((p, i) => `<g class="rk-p" style="opacity:0">
          <circle cx="${X(i)}" cy="${Y(p[1])}" r="20" fill="${RED}" stroke="#fff" stroke-width="6"/>
          <text x="${X(i)}" y="${Y(p[1]) + (p[1] < 0 ? 78 : -40)}" text-anchor="middle" class="bc" font-size="64" font-weight="700" fill="${p[1] < 0 ? RED : NAVY}" style="font-family:var(--head)">${fmt(p[1])}</text>
          <text x="${X(i)}" y="${H - 10}" text-anchor="middle" font-size="34" font-weight="700" fill="var(--muted)">${p[0]}</text></g>`).join('')}
      </svg>
      ${s.cap ? `<div class="bc rk-c" style="margin-top:30px;font-size:${s.capSize || 72}px;line-height:1;text-transform:uppercase;opacity:0">${ELO.md(s.cap)}</div>` : ''}</div>`;
    const line = el.querySelector('.rk-l'), pts = [...el.querySelectorAll('.rk-p')], cap = el.querySelector('.rk-c');
    let L = 0;
    return {el, dur: s.dur || 5.5, tick: t => {
      if (!L) { L = line.getTotalLength(); line.style.strokeDasharray = L; }
      const end = t0 + (P.length - 1) * st;
      line.style.strokeDashoffset = L * (1 - ELO.clamp(ELO.p(t, t0, end)));
      pts.forEach((g, i) => { g.style.opacity = ELO.clamp(ELO.p(t, t0 + i * st - 0.05, t0 + i * st + 0.2)); });
      if (cap) cap.style.opacity = ELO.clamp(ELO.p(t, s.capAt ?? end + 0.4, (s.capAt ?? end + 0.4) + 0.3));
    }};
  };
})();
