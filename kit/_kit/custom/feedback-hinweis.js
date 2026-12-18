window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// Hinweis auf den Feedback-Button: Satz, dann zeichnet sich ein Pfeil nach unten rechts,
// wo der Feedback-Button der Website (rotes Quadrat mit Sprechblase) aufpoppt und pulsiert.
// Einbinden: {"type":"custom","script":"custom/feedback-hinweis.js","name":"feedback-hinweis","text":"Wir hören *jedem* Feedback zu.","cap":"Unten rechts, auf jeder Seite.","dur":3.6}
(function () {
  const RED = '#BD2650';
  const ICON = `<svg width="96" height="96" viewBox="0 0 24 24"><path d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17h-7l-3.5 3.2V17H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4z" fill="#fff"/><rect x="6.5" y="8" width="11" height="1.8" rx=".9" fill="${RED}"/><rect x="6.5" y="11.4" width="7" height="1.8" rx=".9" fill="${RED}"/></svg>`;
  window.ELO_CUSTOM['feedback-hinweis'] = function (s) {
    const dur = s.dur || 3.6, A = s.arrowAt ?? 0.7, B = s.btnAt ?? 1.2;
    const el = document.createElement('div'); el.className = 'scene';
    el.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:60px">
        <div class="bc big it" data-at="0.1" style="font-size:${s.size || 130}px;line-height:.95">${ELO.md(s.text || 'Wir hören *jedem* Feedback zu.')}</div>
      </div>
      <svg style="position:absolute;left:0;top:0" width="888" height="1200" viewBox="0 0 888 1200">
        <path class="fh-p" d="M 160 560 C 190 850, 430 980, 640 1010" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>
        <path class="fh-h" d="M 598 968 L 652 1010 L 592 1042" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <div class="fh-ring" style="position:absolute;left:${690 - 20}px;top:${930 - 20}px;width:200px;height:200px;border-radius:44px;border:8px solid ${RED};opacity:0"></div>
      <div class="fh-btn" style="position:absolute;left:690px;top:930px;width:160px;height:160px;border-radius:36px;background:${RED};display:flex;align-items:center;justify-content:center;box-shadow:0 20px 50px rgba(189,38,80,.35);opacity:0">${ICON}</div>
      ${s.cap ? `<div class="cap fh-cap" style="position:absolute;right:0;top:1110px;opacity:0;text-align:right">${ELO.md(s.cap)}</div>` : ''}`;
    const p = el.querySelector('.fh-p'), h = el.querySelector('.fh-h'), btn = el.querySelector('.fh-btn'), ring = el.querySelector('.fh-ring'), cap = el.querySelector('.fh-cap');
    const L = 700;
    p.style.strokeDasharray = L; h.style.strokeDasharray = 160;
    const P = (t, a, b) => ELO.p(t, a, b), C = x => ELO.clamp(x);
    return {el, dur, tick: t => {
      p.style.strokeDashoffset = L * (1 - ELO.out(P(t, A, A + 0.5)));
      h.style.strokeDashoffset = 160 * (1 - C(P(t, A + 0.45, A + 0.6)));
      p.style.opacity = t > A ? 1 : 0; h.style.opacity = t > A + 0.45 ? 1 : 0;
      const k = ELO.back(P(t, B, B + 0.4));
      btn.style.opacity = C(P(t, B, B + 0.15));
      btn.style.transform = `scale(${(0.3 + 0.7 * k) * (1 + 0.05 * Math.sin(Math.max(0, t - B - 0.5) * 8))})`;
      const r = ((t - B - 0.5) % 1.1 + 1.1) % 1.1 / 1.1;
      ring.style.opacity = t > B + 0.5 ? 0.8 * (1 - r) : 0; ring.style.transform = `scale(${1 + 0.35 * r})`;
      if (cap) cap.style.opacity = C(P(t, B + 0.6, B + 0.9));
    }};
  };
})();
