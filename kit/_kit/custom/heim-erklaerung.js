window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// Erklärt die Heimstärke ohne ELO-Vorwissen: Datengrundlage, dann "gewonnen − erwartet = Heimstärke".
// {"type":"custom","script":"custom/heim-erklaerung.js","name":"heim-erklaerung","kicker":"…","title":"…","sub":"…",
//  "rows":[{"sign":"","t":"…","d":"…"},{"sign":"−",…},{"sign":"=",…,"hl":true}],"at":[3,5,7],"dur":9}
(function () {
  window.ELO_CUSTOM['heim-erklaerung'] = function (s) {
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.esc(s.kicker)}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.15" style="margin:14px 0 0">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0.4" style="margin-top:22px;font-size:42px;line-height:1.35;color:#5A5A6E;width:888px">${ELO.md(s.sub)}</div>
      <div class="it" data-at="0" style="width:888px;margin-top:64px;display:flex;flex-direction:column;gap:26px">
      ${s.rows.map(r => `<div class="he-r" style="opacity:0;display:grid;grid-template-columns:84px 1fr;align-items:center">
        <span class="bc" style="font-size:110px;line-height:1;color:var(--accent)">${r.sign || ''}</span>
        <div style="border-radius:22px;padding:28px 36px;box-sizing:border-box;background:${r.hl ? '#BD2650' : '#F1F1F5'};color:${r.hl ? '#fff' : '#000037'}">
          <div class="bc" style="font-size:66px;line-height:1.05">${ELO.esc(r.t)}</div>
          ${r.d ? `<div style="margin-top:10px;font-size:42px;line-height:1.3;color:${r.hl ? '#fff' : '#5A5A6E'}">${ELO.esc(r.d)}</div>` : ''}
        </div></div>`).join('')}</div>`;
    const rs = [...el.querySelectorAll('.he-r')];
    return {el, dur: s.dur || 9, tick: t => rs.forEach((r, i) => {
      const a = ELO.out(ELO.p(t, s.at[i], s.at[i] + 0.35)); r.style.opacity = a; r.style.transform = `translateY(${(1 - a) * 30}px)`; })};
  };
})();
