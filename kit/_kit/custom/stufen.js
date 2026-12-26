window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// Stufen-Tabelle der Heimstärke: je Zeile Icon, Name, Bereich, Anteilsbalken, Prozent; Zeilen kommen nacheinander, eine Zeile hervorgehoben.
// {"type":"custom","script":"custom/stufen.js","name":"stufen","kicker":"…","title":"…","cap":"…",
//  "rows":[{"name":"Festung","range":"ab +12","share":8,"hl":true}, …], "at":0.6, "step":0.35, "dur":6}
(function () {
  const RED = '#BD2650', NAVY = '#000037';
  const ICON = {zelt:'M2 20H22M3.5 20L12 4.5L20.5 20M9.5 20L12 14.5L14.5 20', 'hütte':'M2 20H22M3.5 11.5L12 5L20.5 11.5M5.5 10V20M18.5 10V20M10.5 20V15.5H13.5V20',
    haus:'M2 20H22M3 11L12 3.5L21 11M5 9.5V20M19 9.5V20M10 20V14H14V20M16 6.2V4H18V7.9', burg:'M2 20H22M3 20V9H5.5V11H8V9H10.5V11H13.5V9H16V11H18.5V9H21V20M10 20V16A2 2 0 0 1 14 16V20',
    festung:'M2 20H22M3 20V8H4.5V9.5H6V8H7.5V20M16.5 20V8H18V9.5H19.5V8H21V20M7.5 12.5H16.5M10.5 20V17.5A1.5 1.5 0 0 1 13.5 17.5V20M12 12.5V4.5L15.5 5.7L12 6.9'};
  window.ELO_CUSTOM['stufen'] = function (s) {
    const rows = s.rows || [], at = s.at ?? 0.6, step = s.step ?? 0.35, max = Math.max(...rows.map(r => r.share));
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.esc(s.kicker)}</div>` : ''}
      ${s.title ? `<div class="bc h2 it" data-at="0.2" style="margin:12px 0 44px">${ELO.md(s.title)}</div>` : ''}
      <div class="it" data-at="0.3" style="border-top:4px solid ${NAVY};width:888px;box-sizing:border-box">
        <div style="display:grid;grid-template-columns:76px minmax(0,1fr) 196px 150px 96px;gap:16px;align-items:center;padding:18px 16px;font-family:'Barlow Semi Condensed',sans-serif;font-weight:600;font-size:26px;letter-spacing:.06em;text-transform:uppercase;color:#707080;border-bottom:2px solid #E3E3EA">
          <span></span><span>Stufe</span><span>${s.rangeLabel || 'Punkte'}</span><span>Vereine</span><span></span>
        </div>
        ${rows.map(r => { const c = r.hl ? RED : NAVY; return `
        <div class="st-r" style="display:grid;grid-template-columns:76px minmax(0,1fr) 196px 150px 96px;gap:16px;align-items:center;padding:20px 16px;border-bottom:2px solid #E3E3EA;${r.hl ? 'background:#FCE8E8;' : ''}opacity:0">
          <svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[r.name.toLowerCase()] || ''}"/></svg>
          <span class="bc" style="font-size:58px;line-height:1;color:${c}">${ELO.esc(r.name)}</span>
          <span class="bc" style="font-size:38px;white-space:nowrap;color:${NAVY}">${ELO.esc(r.range)}</span>
          <span style="height:22px;border-radius:11px;background:#F1F1F5;position:relative;overflow:hidden"><span class="st-b" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:11px;background:${c}" data-w="${(r.share / max * 100).toFixed(1)}"></span></span>
          <span class="bc" style="font-size:46px;white-space:nowrap;text-align:right;color:${c}">${r.val ?? (r.share + '&nbsp;%')}</span>
        </div>`; }).join('')}
      </div>
      ${s.cap ? `<div class="it" data-at="0"><div class="cap st-cap" style="margin-top:36px;opacity:0">${ELO.md(s.cap)}</div></div>` : ''}`;
    const rs = [...el.querySelectorAll('.st-r')], bs = [...el.querySelectorAll('.st-b')], cap = el.querySelector('.st-cap');
    return {el, dur: s.dur || 6, tick: t => {
      rs.forEach((r, i) => { const a = ELO.out(ELO.p(t, at + i * step, at + i * step + 0.3)); r.style.opacity = a; r.style.transform = `translateY(${(1 - a) * 30}px)`; });
      bs.forEach((b, i) => { b.style.width = (+b.dataset.w * ELO.out(ELO.p(t, at + i * step + 0.15, at + i * step + 0.75))) + '%'; });
      if (cap) cap.style.opacity = ELO.clamp(ELO.p(t, at + rs.length * step + 0.3, at + rs.length * step + 0.6));
    }};
  };
})();
