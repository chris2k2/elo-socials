window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// Herzklopfen: rote EKG-Linie zeichnet sich mit wachsenden Ausschlägen, "Mehr Herzklopfen." erscheint;
// dann läuft die Linie ruhig aus in ein Siegertreppchen, "Gleicher Sieger." erscheint.
// {"type":"custom","script":"custom/herzklopfen.js","name":"herzklopfen","top":"Mehr *Herzklopfen.*","bottom":"Gleicher *Sieger.*","drawTo":1.5,"podAt":1.6,"botAt":1.8,"dur":3.0}
(function () {
  const RED = '#BD2650', NAVY = '#000037';
  window.ELO_CUSTOM['herzklopfen'] = function (s) {
    const W = 888, H = 260, y0 = 150;
    // EKG (Ableitung II, stilisiert): P-Welle, PQ-Strecke, QRS (kleine Q-Zacke, hohe R-Zacke, S unter die Grundlinie),
    // ST-Strecke, T-Welle. Gleiche Amplitude, Abstände werden kürzer = Puls steigt.
    const beats = [110, 310, 480];
    let d = `M0 ${y0}`;
    beats.forEach(x => { d += ` L${x - 78} ${y0} Q${x - 63} ${y0 - 22} ${x - 48} ${y0} L${x - 16} ${y0} L${x - 9} ${y0 + 10} L${x} ${y0 - 115} L${x + 10} ${y0 + 30} L${x + 18} ${y0} L${x + 36} ${y0} Q${x + 61} ${y0 - 42} ${x + 86} ${y0}`; });
    d += ` L${W - 170} ${y0}`;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<div class="it" data-at="0" style="width:${W}px">
      <h2 class="bc hk-t" style="margin:0;font-size:${s.size || 118}px;line-height:.95;opacity:0">${ELO.md(s.top || 'Mehr *Herzklopfen.*')}</h2>
      <div style="position:relative;width:${W}px;height:${H}px;margin:46px 0">
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;left:0;top:0;overflow:visible">
          <path class="hk-l" d="${d}" fill="none" stroke="${RED}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <g class="hk-p" transform="translate(${W - 150} ${y0 - 110}) scale(6.2)" style="opacity:0">
            <path d="M7 4H17V9A5 5 0 0 1 7 9ZM7 6H4.5A2.5 2.5 0 0 0 7.6 11.3M17 6H19.5A2.5 2.5 0 0 1 16.4 11.3M12 14V17M9 17H15V20H9ZM7.5 20H16.5" fill="none" stroke="${NAVY}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>
        </svg></div>
      <h2 class="bc hk-b" style="margin:0;font-size:${s.size || 118}px;line-height:.95;opacity:0">${ELO.md(s.bottom || 'Gleicher *Sieger.*')}</h2></div>`;
    const q = c => el.querySelector(c), line = q('.hk-l');
    let L = 0;
    return {el, dur: s.dur || 3.0, tick: t => {
      if (!L) { L = line.getTotalLength(); line.style.strokeDasharray = L; }
      const dt = s.drawTo ?? 1.5, pa = s.podAt ?? 1.6, ba = s.botAt ?? 1.8;
      line.style.strokeDashoffset = L * (1 - ELO.clamp(ELO.p(t, 0.1, dt)));
      q('.hk-t').style.opacity = ELO.clamp(ELO.p(t, s.topAt ?? 0.15, (s.topAt ?? 0.15) + 0.3));
      const p = ELO.back(ELO.p(t, pa, pa + 0.45)), g = q('.hk-p');
      g.style.opacity = ELO.clamp(ELO.p(t, pa, pa + 0.2));
      g.setAttribute('transform', `translate(${W - 150 + 74 * (1 - p)} ${y0 - 110 + 74 * (1 - p)}) scale(${6.2 * p})`);
      const b = q('.hk-b'); b.style.opacity = ELO.clamp(ELO.p(t, ba, ba + 0.3));
    }};
  };
})();
