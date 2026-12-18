// Klickpfad: Fusszeile der Startseite, Mauszeiger tippt auf "Algorithmus", die Seite Rating-Algorithmus schiebt sich darueber. Einbinden:
//   {"type":"custom","script":"custom/klick-algorithmus.js","name":"klick-algorithmus","dur":6.5}
// Optionen: title, kicker, src (Fusszeile), page (Seitenausschnitt), target [x,y] in px bei 888 px Breite, clickAt (s), cap
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const LINE = '#E4E4EC', RED = '#BD2650';
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, C = x => ELO.clamp(x);
  const CURSOR = `<svg width="64" height="64" viewBox="0 0 24 24" style="display:block;filter:drop-shadow(0 6px 10px rgba(0,0,55,.25))"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.6 L14.6 20.3 L11.7 13.6 L18 13.3 Z" fill="#000037" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>`;

  window.ELO_CUSTOM['klick-algorithmus'] = function (s) {
    const dur = s.dur || 6.5, W = 888;
    const tg = s.target || [536, 213], ck = s.clickAt ?? 2.0, start = [780, 760];
    const el = document.createElement('div'); el.className = 'scene';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.esc(s.kicker)}</div>` : ''}
      <div class="bc h2 it" data-at="0.2" style="margin:12px 0 36px">${ELO.md(s.title || 'Mehr *wissen?*')}</div>
      <div style="position:relative;width:${W}px;height:930px;overflow:hidden;border-radius:20px">
        <img class="it" data-at="0.45" src="${s.src || 'screens/algo-footer.png'}" style="position:absolute;left:0;top:0;width:${W}px;border-radius:20px;border:2px solid ${LINE};box-shadow:0 30px 80px rgba(0,0,55,.10);background:#fff">
        <div class="ka-hl" style="position:absolute;left:${tg[0] - 100}px;top:${tg[1] - 32}px;width:200px;height:64px;border-radius:12px;background:${RED};opacity:0;mix-blend-mode:multiply"></div>
        <div class="ka-ring" style="position:absolute;left:${tg[0] - 60}px;top:${tg[1] - 60}px;width:120px;height:120px;border-radius:50%;border:6px solid ${RED};opacity:0"></div>
        <img class="ka-page" src="${s.page || 'screens/algo-seite.png'}" style="position:absolute;left:0;top:0;width:${W}px;border-radius:20px;border:2px solid ${LINE};box-shadow:0 40px 100px rgba(0,0,55,.25);opacity:0;background:#fff;-webkit-mask-image:linear-gradient(#000 80%,transparent);mask-image:linear-gradient(#000 80%,transparent)">
        <div class="ka-cur" style="position:absolute;left:0;top:0">${CURSOR}</div>
      </div>
      ${s.cap ? `<div class="cap ka-cap" style="margin-top:24px;opacity:0">${ELO.md(s.cap)}</div>` : ''}`;
    const cur = el.querySelector('.ka-cur'), ring = el.querySelector('.ka-ring'), hl = el.querySelector('.ka-hl'),
      page = el.querySelector('.ka-page'), cap = el.querySelector('.ka-cap');
    return {el, dur, tick: t => {
      const m = out(P(t, 0.8, ck - 0.15)), arc = Math.sin(Math.PI * m) * 80;
      const x = start[0] + (tg[0] - start[0]) * m - 8, y = start[1] + (tg[1] - start[1]) * m - 6 - arc;
      const press = t > ck && t < ck + 0.18 ? 0.86 : 1;
      cur.style.transform = `translate(${x}px,${y}px) scale(${press})`;
      cur.style.opacity = C(P(t, 0.7, 1.0)) * (1 - C(P(t, ck + 0.4, ck + 0.6)));
      hl.style.opacity = 0.14 * C(P(t, ck - 0.4, ck - 0.1)) * (1 - C(P(t, ck + 0.4, ck + 0.7)));
      const r = P(t, ck, ck + 0.5); ring.style.opacity = r > 0 && r < 1 ? 1 - r : 0; ring.style.transform = `scale(${0.4 + 0.9 * r})`;
      const d = out(P(t, ck + 0.3, ck + 1.0));
      page.style.opacity = d; page.style.transform = `translateY(${(1 - d) * 160}px)`;
      if (cap) cap.style.opacity = C(P(t, ck + 1.3, ck + 1.6));
    }};
  };
})();
