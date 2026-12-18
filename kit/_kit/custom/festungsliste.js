window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// Festungsliste: Hook (Schlagzeile + Unterzeile) über einer zweispaltigen Liste aller Vereine mit Stufen-Icon.
// Vereine der Stufe "hl" (Standard festung) sind rot umrandet und pulsieren einmal bei pulseAt.
// {"type":"custom","script":"custom/festungsliste.js","name":"festungsliste","headline":"…","sub":"…","foot":"…",
//  "clubs":[["SG Rheinhessen","festung"], …], "hl":"festung", "pulseAt":2.0, "dur":5}
(function () {
  const RED = '#BD2650', NAVY = '#000037', GREY = '#9A9AAC';
  const ICON = {zelt:'M2 20H22M3.5 20L12 4.5L20.5 20M9.5 20L12 14.5L14.5 20', 'hütte':'M2 20H22M3.5 11.5L12 5L20.5 11.5M5.5 10V20M18.5 10V20M10.5 20V15.5H13.5V20',
    haus:'M2 20H22M3 11L12 3.5L21 11M5 9.5V20M19 9.5V20M10 20V14H14V20M16 6.2V4H18V7.9', burg:'M2 20H22M3 20V9H5.5V11H8V9H10.5V11H13.5V9H16V11H18.5V9H21V20M10 20V16A2 2 0 0 1 14 16V20',
    festung:'M2 20H22M3 20V8H4.5V9.5H6V8H7.5V20M16.5 20V8H18V9.5H19.5V8H21V20M7.5 12.5H16.5M10.5 20V17.5A1.5 1.5 0 0 1 13.5 17.5V20M12 12.5V4.5L15.5 5.7L12 6.9'};
  window.ELO_CUSTOM['festungsliste'] = function (s) {
    const hl = s.hl || 'festung', key = n => n.replace(/^\d+\.\s*/, '').toLowerCase();
    const clubs = [...(s.clubs || [])].sort((a, b) => key(a[0]).localeCompare(key(b[0]), 'de'));
    const half = Math.ceil(clubs.length / 2), cols = [clubs.slice(0, half), clubs.slice(half)];
    const ic = (t, c, cls) => `<svg class="${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;left:0;top:0"><path d="${ICON[t] || ''}"/></svg>`;
    const row = ([name, tier]) => { const on = tier === hl; return `
      <div class="fl-r${on ? ' fl-hl' : ''}" style="display:flex;align-items:center;gap:12px;height:32px;padding:0 12px;border-radius:8px;box-sizing:border-box;background:#FCE8E8;outline:3px solid ${RED};outline-offset:-3px;transform-origin:left center">
        <span style="position:relative;width:24px;height:24px;flex:none">${ic(hl, RED, 'fl-a')}${ic(tier, GREY, 'fl-b')}</span>
        <span class="fl-n" style="font-size:23px;font-weight:600;color:${NAVY};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${ELO.esc(name)}</span></div>`; };
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<div class="it" data-at="0" style="text-align:center;width:888px;margin-top:${s.top ?? 90}px">
      <h1 class="bc big" style="margin:0;font-size:${s.headSize || 96}px;line-height:.98">${ELO.md(s.headline)}</h1>
      <div class="bc fl-sub" style="margin-top:26px;font-size:${s.subSize || 74}px;line-height:1;opacity:${s.subAt ? 0 : 1}">${ELO.md(s.sub || '')}</div>
      <div style="margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:14px;text-align:left">
        ${cols.map(c => `<div style="display:flex;flex-direction:column;gap:5px">${c.map(row).join('')}</div>`).join('')}
      </div>
      ${s.foot ? `<div style="margin-top:20px;font-size:24px;color:#707080">${ELO.md(s.foot)}</div>` : ''}</div>`;
    // Ausgraben: zuerst sind alle Vereine rot markiert (Festung). Dann fallen die Stufen nacheinander raus
    // (order, Standard Zelt → Hütte → Haus → Burg), ab elimFrom im Abstand elimStep; übrig bleiben die hl-Vereine, sie pulsieren bei pulseAt.
    const rs = [...el.querySelectorAll('.fl-r')], sub = el.querySelector('.fl-sub'), all = [...cols[0], ...cols[1]];
    const order = s.order || ['zelt', 'hütte', 'haus', 'burg'], ef = s.elimFrom ?? 1.0, es = s.elimStep ?? 0.6, spread = s.spread ?? 0.35;
    const when = rs.map((r, i) => { const k = order.indexOf(all[i][1]); if (k < 0) return null;
      const grp = all.map((c, j) => [c, j]).filter(([c]) => c[1] === all[i][1]).map(([, j]) => j), pos = grp.indexOf(i);
      return ef + k * es + spread * (grp.length > 1 ? pos / (grp.length - 1) : 0); });
    const pa = s.pulseAt ?? ef + order.length * es + 0.1;
    return {el, dur: s.dur || 6, tick: t => {
      if (sub && s.subAt) sub.style.opacity = ELO.clamp(ELO.p(t, s.subAt, s.subAt + 0.3));
      rs.forEach((r, i) => {
        const w = when[i], nm = r.querySelector('.fl-n');
        if (w == null) { const p = ELO.p(t, pa, pa + 0.6); r.style.transform = `scale(${1 + 0.06 * Math.sin(Math.PI * p)})`; nm.style.fontWeight = t >= pa ? 700 : 600; return; }
        const k = ELO.clamp(ELO.p(t, w, w + 0.2));
        r.querySelector('.fl-a').style.opacity = 1 - k; r.querySelector('.fl-b').style.opacity = k;
        r.style.background = k > 0.5 ? '#F1F1F5' : '#FCE8E8'; r.style.outlineColor = `rgba(189,38,80,${1 - k})`;
        nm.style.color = k > 0.5 ? '#6A6A80' : NAVY;
      });
    }};
  };
})();
