// Weihnachtlicher Schluss (optional mit CTA-Button: "ctaAt", "cta"): oben zwei Zeilen, dann waechst ein Weihnachtsbaum im ELO-Stil
// (gruen, Federbaelle als Kugeln, goldener Stern), darunter gross der Gruss und die Unterschrift.
//   {"type":"custom","script":"custom/weihnacht.js","name":"weihnacht","lines":["Gönn dir die Pause.","Du hast sie dir *verdient.*"],
//    "gruss":"Frohe *Weihnachten!*","sig":"Chris von Badminton ELO","step":1.1,"baumAt":1.6,"grussAt":2.8,"sigAt":3.8,"dur":6.5}
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
window.ELO_BAUM = function (w) {
  // Weihnachtsbaum in einer 300x390-Box (Ausnahme vom ELO-Farbschema auf Chris' Wunsch: gruen, Stamm braun, Stern gold).
  // Kugeln = Federbaelle (weisse Federn, rote Korken). Klassen: b-st Stamm, b-l Ebenen, b-k Federbaelle, b-s Stern.
  const lay = [[150, 64, 95, 150, '#2F8F46'], [150, 130, 120, 235, '#2A8340'], [150, 200, 145, 330, '#25763A']];
  const fb = [[112,138],[186,128],[150,172],[95,212],[205,204],[130,250],[192,262],[80,298],[150,300],[220,292],[116,318]];
  const shuttle = (x, y, k, i) => `<g class="b-k" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y}) scale(${k})">
      <path d="M-24 -54 L24 -54 L10 -12 L-10 -12 Z" fill="#fff" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round"/>
      <path d="M-12 -54 L-5 -12 M0 -56 L0 -12 M12 -54 L5 -12 M-21 -36 L21 -36" stroke="var(--accent)" stroke-width="3"/>
      <circle cx="0" cy="0" r="13" fill="var(--accent)"/></g></g>`;
  const star = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' '; } return d + 'Z'; };
  return `<svg viewBox="0 0 300 390" width="${w}" height="${w*1.3}" style="overflow:visible">
    <rect class="b-st" x="134" y="328" width="32" height="44" rx="4" fill="#7A4A2A"/>
    ${lay.map(([x,y,h,u,c],i)=>`<path class="b-l" data-i="${i}" d="M${x} ${y} L${x+h} ${u} Q${x} ${u+14} ${x-h} ${u} Z" fill="${c}" style="transform-origin:150px ${u}px"/>`).join('')}
    ${fb.map(([x,y],i)=>shuttle(x, y, i%3 ? 0.42 : 0.5, i)).join('')}
    <g class="b-s" style="transform-origin:150px 48px"><path d="${star(150, 48, 30)}" fill="#F2B705" stroke="#D99A00" stroke-width="2.5" stroke-linejoin="round"/></g>
  </svg>`;
};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), C = x => ELO.clamp(x);
  window.ELO_CUSTOM['weihnacht'] = function (s) {
    const st = s.step ?? 1.1, bA = s.baumAt ?? 1.6, gA = s.grussAt ?? 2.8, sA = s.sigAt ?? gA + 1.0;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${(s.lines || []).map((l, k) => `<div class="bc it" data-at="${(s.lineAt ? s.lineAt[k] : 0.1 + k * st).toFixed(2)}" style="font-size:${s.lineSize || 72}px;line-height:1;text-transform:uppercase;${s.lineCenter ? 'text-align:center;' : ''}margin-top:${k ? 10 : 0}px">${ELO.md(l)}</div>`).join('')}
      <div style="display:flex;justify-content:center;margin-top:${s.baumGap ?? 46}px">${window.ELO_BAUM(s.baumW || 330)}</div>
      <div class="bc wg" style="margin-top:${s.grussGap ?? 40}px;font-size:${s.grussSize || 132}px;line-height:.92;text-transform:uppercase;text-align:center;opacity:0">${ELO.md(s.gruss || 'Frohe *Weihnachten!*')}</div>
      <div class="ws" style="margin-top:28px;font-size:44px;font-weight:600;color:var(--muted);text-align:center;opacity:0">${ELO.md(s.sig || '')}</div>
      ${s.ctaAt != null ? `<div class="it" data-at="${s.ctaAt}" style="margin-top:44px;display:flex;justify-content:center"><span class="pill bc">${s.cta || 'Findet es heraus – Link in Bio'} →</span></div>` : ''}`;
    const L = [...el.querySelectorAll('.b-l')], K = [...el.querySelectorAll('.b-k')], S = el.querySelector('.b-s'), stamm = el.querySelector('.b-st'), g = el.querySelector('.wg'), sig = el.querySelector('.ws');
    return {el, dur: s.dur || sA + 2.4, tick: t => {
      stamm.style.opacity = C(P(t, bA, bA + 0.2));
      L.forEach((l, i) => { const a = ELO.back(P(t, bA + 0.1 + (2 - i) * 0.15, bA + 0.5 + (2 - i) * 0.15)); l.style.transform = `scale(${a})`; l.style.opacity = C(a * 3); });
      K.forEach((k, i) => { const a0 = bA + 0.7 + i * 0.07, fa = P(t, a0, a0 + 0.4);
        k.style.opacity = C(fa * 4); k.style.transformBox = 'view-box';
        k.style.transformOrigin = k.dataset.x + 'px ' + k.dataset.y + 'px';
        k.style.transform = `translateY(${((1 - ELO.out(fa)) * -120).toFixed(1)}px) rotate(${((1 - fa) * -40 + (t > a0 + 0.4 ? 5 * Math.sin((t - a0) * 2.4 + i) : 0)).toFixed(1)}deg)`; });
      const sa = ELO.back(P(t, bA + 1.85, bA + 2.25)); S.style.opacity = C(sa * 3);
      S.style.transform = `scale(${(sa * (1 + (t > bA + 2.25 ? 0.06 * Math.sin((t - bA) * 5) : 0))).toFixed(3)}) rotate(${((1 - sa) * 72).toFixed(1)}deg)`;
      const a = ELO.back(P(t, gA, gA + 0.5));
      g.style.opacity = C(P(t, gA, gA + 0.25)); g.style.transform = `scale(${0.6 + 0.4 * a})`; g.style.transformOrigin = 'center';
      sig.style.opacity = C(P(t, sA, sA + 0.4)); sig.style.transform = `translateY(${(1 - ELO.out(P(t, sA, sA + 0.5))) * 30}px)`;
    }};
  };
})();
