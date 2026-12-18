window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// ELO-Änderung wie auf badminton-elo.de: "1800 (↓) 1770 (−30)". Alles steht ab Frame 0 (Hook-tauglich),
// danach pulsiert nur der Pfeil leicht.
// {"type":"custom","script":"custom/elo-delta.js","name":"elo-delta","top":"Gans, Plätzchen, Couch:","from":"1800","to":"1770","delta":"−30","dur":3.2}
(function () {
  const RED = '#BD2650', NAVY = '#000037';

  // Anhänger an Fäden (Option "haenger": ["gans","plaetzchen","couch"]), hängen an der roten Linie
  const ICON = {
    gans: '<path d="M3 15.5C3 11.6 6.8 9 11.5 9S20 11.6 20 15.5"/><path d="M1.8 15.5h19.4"/><path d="M4.5 18.5h14"/><path d="M15.2 10.4l2.9-3.5"/><circle cx="18.9" cy="6" r="1.1"/><path d="M11.8 9.1l1.2-3.8"/><circle cx="13.4" cy="4.2" r="1.1"/>',
    plaetzchen: '<path d="M20.9 12.4A8.9 8.9 0 1 1 11.6 3.1a3 3 0 0 0 3.4 3.5 3 3 0 0 0 3.3 3.4 2.6 2.6 0 0 0 2.6 2.4z"/><circle cx="8.3" cy="9.2" r="1.1" fill="currentColor"/><circle cx="13.6" cy="12.6" r="1.1" fill="currentColor"/><circle cx="8.6" cy="15.6" r="1.1" fill="currentColor"/><circle cx="15.4" cy="17" r=".9" fill="currentColor"/><circle cx="11.2" cy="7.4" r=".7" fill="currentColor"/>',
    couch: '<path d="M5 11V8.2A2.2 2.2 0 0 1 7.2 6h9.6A2.2 2.2 0 0 1 19 8.2V11"/><path d="M3.6 10.8A1.6 1.6 0 0 1 5.2 12.4V14.8h13.6v-2.4a1.6 1.6 0 1 1 3.2 0V17.6H2v-5.2a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M4.5 17.6v1.8M19.5 17.6v1.8"/>'
  };
  const LAGE = [[124, 130, -1], [444, 240, 1], [764, 90, -1]];
  function haenger(list) {
    return list.map((k, i) => { const [x, len, d] = LAGE[i % 3], r = 112;
      return `<div class="it" data-at="0" style="position:absolute;left:0;top:0"><div class="ed-h" data-d="${d}" style="position:absolute;left:${x - r}px;top:-78px;width:${2 * r}px;height:${len + 2 * r + 30}px;transform-origin:${r}px 0">
        <div style="position:absolute;left:${r - 1.5}px;top:0;width:3px;height:${len}px;background:${NAVY}"></div><div style="position:absolute;left:${r - 7}px;top:-7px;width:14px;height:14px;border-radius:50%;background:${NAVY}"></div>
        <div style="position:absolute;left:${r - 22}px;top:${len - 4}px;width:44px;height:30px;border-radius:6px;background:${NAVY}"></div>
        <div style="position:absolute;left:0;top:${len + 22}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:#FBE3E9;border:7px solid ${RED};box-sizing:border-box;display:flex;align-items:center;justify-content:center;color:${NAVY}">
          <svg width="${r * 1.15}" height="${r * 1.15}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ''}</svg></div></div></div>`; }).join('');
  }
  window.ELO_CUSTOM['elo-delta'] = function (s) {
    const fs = s.numSize || 124, up = s.up === true;
    const arrow = `<svg width="${fs * 0.86}" height="${fs * 0.86}" viewBox="0 0 24 24" style="flex:none;margin:0 ${fs * 0.12}px">
      <circle cx="12" cy="12" r="12" fill="${up ? '#2E8B57' : RED}"/>
      <path d="${up ? 'M12 18.5V7M7 11.5L12 6.5L17 11.5' : 'M12 5.5V17M7 12.5L12 17.5L17 12.5'}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const el = document.createElement('div'); el.className = 'scene center';
    if (s.zahlZuerst) {
      el.innerHTML = `${haenger(s.haenger || [])}<div class="it" data-at="0" style="width:940px;text-align:center;${s.haenger ? 'position:absolute;left:-26px;top:560px' : ''}">
        <div style="font-family:var(--body);font-weight:700;font-size:${fs}px;line-height:1;color:${RED};white-space:nowrap">${s.delta || '−39'} ${s.unit || 'ELO'}</div>
        <h2 class="bc" style="margin:44px 0 0;font-size:${s.size || 104}px;line-height:1">${ELO.md(s.top || '')}</h2></div>`;
      const hs = [...el.querySelectorAll('.ed-h')];
      return {el, dur: s.dur || 3.2, tick: t => hs.forEach((h, i) => {
        h.style.transform = `rotate(${(+h.dataset.d) * 2.2 * Math.sin(t * 2.1 + i * 1.3)}deg)`; })};
    }
    el.innerHTML = `<div class="it" data-at="0" style="width:888px">
      <h2 class="bc" style="margin:0;font-size:${s.size || 118}px;line-height:.95">${ELO.md(s.top || 'Gans, Plätzchen, Couch:')}</h2>
      ${s.mobile ? `<div style="margin-top:60px;font-family:var(--body);font-weight:700;font-size:${fs}px;line-height:1;color:${RED};white-space:nowrap">${s.delta || '−30'} ${s.unit || 'ELO'}</div>` : `<div style="margin-top:70px;padding:54px 0;border-top:4px solid var(--line);border-bottom:4px solid var(--line);display:flex;align-items:center;font-family:var(--body);font-size:${fs}px;line-height:1;color:${NAVY};white-space:nowrap">
        ${s.from ? `<span>${s.from}</span>` : ''}<span class="ed-a" style="display:inline-flex;transform-origin:center">${arrow}</span>${s.to ? `<span>${s.to}</span><b style="color:${RED};margin-left:6px">(${s.delta || '−30'})</b>` : `<b style="color:${RED}">${s.delta || '−30'}</b><span style="margin-left:${fs * 0.25}px">${s.unit || 'ELO'}</span>`}
      </div>`}
      ${s.note ? `<div style="margin-top:26px;font-size:40px;color:var(--muted)">${ELO.md(s.note)}</div>` : ''}</div>`;
    const a = el.querySelector('.ed-a') || {style:{}};
    return {el, dur: s.dur || 3.2, tick: t => {
      const k = t > 0.6 ? Math.sin(Math.PI * ((t - 0.6) % 1.2) / 1.2) : 0;
      a.style.transform = `scale(${1 + 0.12 * k})`;
    }};
  };
})();
