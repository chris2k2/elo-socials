// Zwei Sonder-Szenen fuer "Wie gut ist ELO wirklich?" (2026-11-27-favorit):
//   {"type":"custom","script":"custom/elo-korrektur.js","name":"korrektur","dur":4.2}
//     Optionen: top ("Wie gut"), old ("bist du"), new ("ist *ELO*"), bottom ("wirklich?"), strikeAt (s)
//     "bist du" wird rot durchgestrichen, rutscht klein nach oben weg, "ist ELO" springt an seine Stelle.
//   {"type":"custom","script":"custom/elo-korrektur.js","name":"zwei-wege","dur":5.6}
//     Optionen: kicker, value ("26,7 %"), unit, ways:[{icon:"up"|"sad", t, d}] (genau 2), or ("oder"), at:[t1, t2]
//     Zahl zaehlt hoch, dann zwei Karten nacheinander, "oder" dazwischen; beim Smiley kippt der Mund nach unten.
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const RED = '#BD2650', NAVY = '#000037', MUTED = '#B4B4C6';
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, back = ELO.back, C = x => ELO.clamp(x);

  window.ELO_CUSTOM['korrektur'] = function (s) {
    const dur = s.dur || 4.2, sa = s.strikeAt ?? 1.3;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      <div class="it" data-at="0"><div class="bc" style="font-size:176px;line-height:.9;text-transform:uppercase">
        <div class="kr-top" style="opacity:0">${ELO.md(s.top || 'Wie gut')}</div>
        <div style="position:relative;height:166px">
          <div class="kr-old" style="position:absolute;left:0;top:0;white-space:nowrap;transform-origin:left center;opacity:0">${ELO.md(s.old || 'bist du')}<span class="kr-strike" style="position:absolute;left:-3%;top:46%;height:20px;width:0;background:${RED};border-radius:10px;transform:rotate(-5deg);transform-origin:left center"></span></div>
          <div class="kr-new" style="position:absolute;left:0;top:0;white-space:nowrap;transform-origin:left center;opacity:0">${ELO.md(s.new || 'ist *ELO*')}</div>
        </div>
        <div class="kr-bot" style="opacity:0">${ELO.md(s.bottom || 'wirklich?')}</div>
      </div></div>`;
    const top = el.querySelector('.kr-top'), old = el.querySelector('.kr-old'), st = el.querySelector('.kr-strike'),
      nw = el.querySelector('.kr-new'), bot = el.querySelector('.kr-bot');
    const fade = (e, a) => { const k = out(P(dur * 0 + 0, 0, 1)); };
    return {el, dur, tick: t => {
      const inst = s.instant !== false; // Hook steht ab Frame 0
      const a = inst ? 1 : out(P(t, 0.15, 0.45)), b = inst ? 1 : out(P(t, 0.35, 0.65)), c = inst ? 1 : out(P(t, 0.55, 0.85));
      top.style.opacity = a; top.style.transform = `translateY(${(1 - a) * 40}px)`;
      // "bist du" erscheint, wird durchgestrichen, schrumpft klein nach oben rechts und wird blass
      const sh = out(P(t, sa + 0.45, sa + 1.0));
      old.style.opacity = b * (1 - 0.3 * sh);
      old.style.color = sh > 0 ? MUTED : '';
      old.style.transform = `translate(${sh * 620}px, ${(1 - b) * 40 - sh * 118}px) scale(${1 - 0.62 * sh}) rotate(${-4 * sh}deg)`;
      st.style.width = (106 * out(P(t, sa, sa + 0.35))) + '%';
      // "ist ELO" springt an die freie Stelle
      const n = back(P(t, sa + 0.6, sa + 1.1));
      nw.style.opacity = C(P(t, sa + 0.6, sa + 0.8)); nw.style.transform = `scale(${0.5 + 0.5 * n})`;
      bot.style.opacity = c; bot.style.transform = `translateY(${(1 - c) * 40}px)`;
    }};
  };

  const icon = k => k === 'sad'
    ? `<svg width="120" height="120" viewBox="0 0 48 48" fill="none" stroke="${RED}" stroke-width="3.2" stroke-linecap="round"><circle cx="24" cy="24" r="20"/><circle cx="17" cy="19" r="1.6" fill="${RED}"/><circle cx="31" cy="19" r="1.6" fill="${RED}"/><path class="zw-mouth" d="M15 32c4 4 14 4 18 0"/></svg>`
    : `<svg width="120" height="120" viewBox="0 0 48 48" fill="none" stroke="${RED}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="20"/><path class="zw-arrow" d="M24 34V14M16 22l8-8 8 8"/></svg>`;

  window.ELO_CUSTOM['zwei-wege'] = function (s) {
    const dur = s.dur || 5.6, at = s.at || [1.6, 3.2], W = s.ways || [];
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.esc(s.kicker)}</div>` : ''}
      <div class="it" data-at="0.2" style="display:flex;flex-direction:column;gap:14px;margin-top:18px">
        <div class="zw-v bc" style="font-size:230px;line-height:.85;color:${RED}">${ELO.esc(s.value)}</div>
        <div class="bc" style="font-size:72px;line-height:1;text-transform:uppercase">${ELO.md(s.unit || '')}</div>
      </div>
      <div style="position:relative;margin-top:60px;display:flex;flex-direction:column;gap:124px">
        ${W.map((w, i) => `<div class="zw-c" style="display:flex;gap:36px;align-items:center;padding:40px 40px;border-radius:28px;background:${i ? '#F4F4F8' : 'var(--tint)'};opacity:0">
          <div style="flex:0 0 auto">${icon(w.icon)}</div>
          <div><div class="bc" style="font-size:64px;line-height:.98;text-transform:uppercase">${ELO.md(w.t)}</div>${w.d ? `<div style="margin-top:12px;font-size:34px;line-height:1.35;font-weight:600;color:var(--muted)">${ELO.md(w.d)}</div>` : ''}</div>
        </div>`).join('')}
        <div class="zw-or bc" style="position:absolute;left:50%;top:50%;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font-size:32px;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 0 0 12px var(--bg);opacity:0">${ELO.esc(s.or || 'oder')}</div>
      </div>`;
    const v = el.querySelector('.zw-v'), cs = [...el.querySelectorAll('.zw-c')], or = el.querySelector('.zw-or'),
      mouth = el.querySelector('.zw-mouth'), arrow = el.querySelector('.zw-arrow');
    return {el, dur, tick: t => {
      v.textContent = ELO.count(s.value, out(P(t, 0.3, 1.3)));
      cs.forEach((c, i) => { const k = out(P(t, at[i], at[i] + 0.5)); c.style.opacity = k; c.style.transform = `translateX(${(1 - k) * (i ? 140 : -140)}px)`; });
      const o = back(P(t, (at[0] + at[1]) / 2 + 0.1, (at[0] + at[1]) / 2 + 0.5));
      or.style.opacity = C(P(t, (at[0] + at[1]) / 2 + 0.1, (at[0] + at[1]) / 2 + 0.3)); or.style.transform = `scale(${o})`;
      if (arrow) { const u = out(P(t, at[0] + 0.3, at[0] + 0.8)); arrow.style.transform = `translateY(${(1 - u) * 8}px)`; }
      if (mouth) { const m = out(P(t, at[1] + 0.5, at[1] + 0.9)); const y = 32 + 0 * m, d = 4 - 9 * m; mouth.setAttribute('d', `M15 ${32 + 2 * m}c4 ${d} 14 ${d} 18 0`); }
    }};
  };
})();
