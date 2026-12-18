// Heimbalken: Daheim-Siegquote vs. "woanders" (Elo-Erwartung gegen dieselben Gegner), Abstand rot = Heimstärke, dann Stufen-Abzeichen.
//   {"type":"custom","script":"custom/heimbalken.js","name":"heimbalken","kicker":"…","title":"…","won":70,"exp":56,
//    "doubt":"Stark? Oder nur *schwache Gegner*?","wonLabel":"Daheim gewonnen","expLabel":"Woanders (laut Elo)",
//    "badge":"eine *Festung*","fillAt":0.3,"doubtAt":2.0,"expAt":4.5,"gapAt":9.0,"badgeAt":10.3,"dur":12.6}
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), back = x => ELO.back(x);
  const FESTUNG = 'M2 20H22M3 20V8H4.5V9.5H6V8H7.5V20M16.5 20V8H18V9.5H19.5V8H21V20M7.5 12.5H16.5M10.5 20V17.5A1.5 1.5 0 0 1 13.5 17.5V20M12 12.5V4.5L15.5 5.7L12 6.9';
  window.ELO_CUSTOM['heimbalken'] = function (s) {
    const won = s.won ?? 70, exp = s.exp ?? 56, W = 888;
    const fA = s.fillAt ?? 0.3, dA = s.doubtAt ?? 2.0, eA = s.expAt ?? 4.5, gA = s.gapAt ?? 9.0, bA = s.badgeAt ?? 10.3;
    const bar = (top, cls, color) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:100px;border-radius:18px;background:var(--line,#E4E4EC);overflow:hidden">
        <div class="${cls}" style="position:absolute;left:0;top:0;bottom:0;width:0;background:${color}"></div>${cls === 'hb-f1' ? `<div class="hb-gap" style="position:absolute;top:0;bottom:0;left:${exp / 100 * W}px;width:${(won - exp) / 100 * W}px;background:var(--accent);opacity:0"></div>` : ''}</div>`;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${s.kicker}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.15" style="margin:14px 0 0">${ELO.md(s.title || 'Daheim *stärker* als woanders?')}</h2>
      <div class="it" data-at="0.2" style="position:relative;width:${W}px;height:540px;margin-top:60px">
        <div class="bc" style="position:absolute;left:0;top:0;font-size:46px;color:var(--fg)">${s.wonLabel || 'Daheim gewonnen'} <span class="hb-v1" style="font-size:90px">0 %</span></div>
        ${bar(120, 'hb-f1', 'var(--fg)')}
        <div class="hb-plus bc" style="position:absolute;left:${won / 100 * W + 22}px;top:128px;font-size:84px;line-height:1;color:var(--accent);opacity:0;transform-origin:left center">+${won - exp}</div>
        <div class="hb-doubt" style="position:absolute;left:0;right:0;top:300px;font-size:54px;line-height:1.25;color:var(--fg);opacity:0">${ELO.md(s.doubt || 'Stark? Oder nur *schwache Gegner*?')}</div>
        <div class="hb-r2" style="opacity:0">
          <div class="bc" style="position:absolute;left:0;top:420px;font-size:46px;color:var(--muted)">${s.expLabel || 'Woanders (laut Elo)'} <span class="hb-v2" style="font-size:90px">0 %</span></div>
          ${bar(300, 'hb-f2', 'var(--muted)')}
        </div>
        <div class="hb-guide" style="position:absolute;left:${exp / 100 * W - 2}px;top:120px;width:0;height:280px;border-left:5px dashed var(--accent);opacity:0"></div>
      </div>
      <div class="it" data-at="0"><div class="hb-badge" style="display:flex;align-items:center;gap:30px;margin-top:40px;opacity:0">
        <svg width="140" height="140" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${FESTUNG}"/></svg>
        <div class="bc" style="font-size:96px;line-height:.95">${ELO.md(s.badge || 'eine *Festung*')}</div></div></div>`;
    const q = c => el.querySelector(c);
    return {el, dur: s.dur || 12.6, tick: t => {
      const f1 = out(P(t, fA, fA + 1.0));
      q('.hb-f1').style.width = (won * f1 / 100 * W) + 'px'; q('.hb-v1').textContent = Math.round(won * f1) + ' %';
      q('.hb-doubt').style.opacity = Math.min(P(t, dA, dA + 0.3), 1 - P(t, eA - 0.3, eA));
      q('.hb-r2').style.opacity = P(t, eA, eA + 0.3);
      const f2 = out(P(t, eA + 0.1, eA + 1.1));
      q('.hb-f2').style.width = (exp * f2 / 100 * W) + 'px'; q('.hb-v2').textContent = Math.round(exp * f2) + ' %';
      const g = P(t, gA, gA + 0.3);
      q('.hb-guide').style.opacity = g; q('.hb-gap').style.opacity = g;
      q('.hb-plus').style.opacity = g; q('.hb-plus').style.transform = `scale(${0.5 + 0.5 * back(P(t, gA, gA + 0.45))})`;
      const b = q('.hb-badge'); b.style.opacity = P(t, bA, bA + 0.25); b.style.transform = `scale(${0.6 + 0.4 * back(P(t, bA, bA + 0.45))})`; b.style.transformOrigin = 'left center';
    }};
  };
})();
