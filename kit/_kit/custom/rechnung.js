window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// vr-rechnung: how the club ranking is calculated (one card per discipline, then the overall average)
window.ELO_CUSTOM['vr-rechnung'] = s => {
  const card = (name, value) => `<div class="it" data-at="-1" style="display:flex;align-items:center;justify-content:space-between;height:176px;margin-bottom:28px;padding:0 40px;border-radius:24px;background:#000037;color:#fff;white-space:nowrap"><b class="bc" style="font-size:84px">${name}</b><span style="font-size:44px;font-weight:600;text-align:right;line-height:1.25">${value}</span></div>`;
  const el = document.createElement('div'); el.className = 'scene';
  el.innerHTML = `<h1 class="bc it" data-at="-1" style="margin:0 0 64px;font-size:120px;line-height:.98">So wird<br><span class="acc">gerechnet.</span></h1>
    ${card('Einzel', 'beste 10 Herren<br>+ beste 5 Damen')}${card('Doppel', 'beste 10 Herren<br>+ beste 5 Damen')}${card('Mixed', 'beste 10<br>Spieler')}
    <div class="it bc" data-at="-1" style="margin-top:28px;font-size:70px;line-height:1.05">Der <span class="acc">Schnitt aus allen drei</span><br>ist euer Vereinswert.</div>
`;
  const items = [...el.querySelectorAll('.it')].slice(1), at = [1.9, 2.7, 3.8, 5.1];
  return {el, dur: s.dur, tick: t => items.forEach((x, i) => {
    const v = ELO.out(ELO.p(t, at[i], at[i] + 0.35));
    x.style.opacity = v; x.style.transform = `translateX(${(1 - v) * 60}px)`;
  })};
};
