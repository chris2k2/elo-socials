// Rueckrunden-Vorschau (2027-01-11-rueckrunde): ELO spielt die Rueckrunde 20.000-mal durch.
// Szenen: "sim-hook" (Hook + laufende Durchlaeufe), "sim-treffer" (103 von 123 Punkten), "sim-nord", "sim-sued", "sim-ticket"
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const RED = '#BD2650', NAVY = '#000037', GREY = '#D3D4E0', LINE = '#E4E4EC';
  const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), C = x => ELO.clamp(x);
  const mk = h => { const e = document.createElement('div'); e.className = 'scene center'; e.innerHTML = `<div class="it" data-at="-0.3">${h}</div>`; return e; };
  const up = (e, t, a) => { const k = out(P(t, a, a + 0.4)); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 44}px)`; };
  const big = (c, s, x, st = '') => `<div class="bc ${c}" style="font-size:${s}px;line-height:.95;text-transform:uppercase;${st}">${x}</div>`;
  const kick = x => `<div class="kicker" style="margin-bottom:22px">${x}</div>`;
  const fn = (x, m = 40) => `<div class="cap" style="margin-top:${m}px;font-size:32px">${ELO.md(x)}</div>`;
  const pct = (e, v, t, a) => { e.innerHTML = Math.round(v * out(P(t, a, a + 0.8))) + '<span style="font-size:.6em"> %</span>'; };
  const de = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

  ELO_CUSTOM['sim-hook'] = function (s) {
    const el = mk(`${big('', s.size || 160, ELO.md(s.head))}${s.count ? big('', s.countSize || 178, s.count, `color:${RED};margin-top:34px;letter-spacing:-.01em`) : ''}
      <div style="margin-top:64px;width:888px;box-sizing:border-box;background:#fff;border:7px solid ${NAVY};border-radius:26px;box-shadow:0 26px 60px rgba(0,0,55,.14);padding:30px 40px 34px">
      <div class="bc" style="display:flex;justify-content:space-between;font-size:46px;line-height:1;text-transform:uppercase;color:var(--muted)"><span>Durchlauf</span><span class="n" style="font-variant-numeric:tabular-nums"></span></div>
      <div class="bc r" style="font-size:58px;line-height:1.05;margin-top:20px;white-space:nowrap"></div></div>`);
    const n = el.querySelector('.n'), r = el.querySelector('.r');
    return {el, dur: s.dur, tick: t => { let i = 0; s.runs.forEach((x, k) => { if (t >= x[0]) i = k; }); const x = s.runs[i];
      n.textContent = 'Nr. ' + de(x[1]); r.textContent = x[2]; r.style.color = x[3] ? RED : NAVY; }};
  };
  ELO_CUSTOM['sim-treffer'] = function (s) {
    const K = 14, G = 63, D = 50;
    const el = mk(`${kick(s.kicker)}${big('', 138, ELO.md(s.title))}
      <div style="position:relative;width:${K * G - G + D}px;height:${Math.ceil(s.n / K) * G - G + D}px;margin:52px 0 0">${Array.from({length: s.n}, (_, i) => `<i style="position:absolute;left:${(i % K) * G}px;top:${Math.floor(i / K) * G}px;width:${D}px;height:${D}px;border-radius:50%;background:${GREY}"></i>`).join('')}</div>
      ${fn(s.fn)}`);
    const d = [...el.querySelectorAll('i')];
    return {el, dur: s.dur, tick: t => { const k = Math.round(s.ok * out(P(t, 0.3, 2.0))); d.forEach((x, i) => x.style.background = i < k ? NAVY : GREY); }};
  };
  ELO_CUSTOM['sim-nord'] = function (s) {
    const el = mk(`${kick(s.kicker)}${big('', 190, ELO.md(s.title))}
      <div style="margin-top:70px">${big('', 84, s.team)}${big('', 56, 'wird Erster', 'color:var(--muted);margin-top:14px')}</div><div class="bc v" style="font-size:400px;line-height:.9;color:${RED};margin-top:6px;white-space:nowrap"></div>
      <div style="margin-top:34px;height:84px;border-radius:16px;background:${GREY};overflow:hidden"><div class="b" style="height:100%;width:0;background:${RED}"></div></div>${fn(s.fn, 34)}`);
    const v = el.querySelector('.v'), b = el.querySelector('.b');
    return {el, dur: s.dur, tick: t => { pct(v, s.pct, t, 0.3); b.style.width = s.pct * out(P(t, 0.3, 1.1)) + '%'; }};
  };
  ELO_CUSTOM['sim-sued'] = function (s) {
    const [a, b] = s.teams, col = [RED, NAVY];
    const el = mk(`${kick(s.kicker)}${big('', 176, ELO.md(s.title))}
      <div style="display:flex;justify-content:space-between;margin-top:66px">${[a, b].map((x, i) => `<div style="text-align:${i ? 'right' : 'left'};color:${col[i]}">${big('', 64, x[0], 'white-space:nowrap')}<div class="bc v" style="font-size:210px;line-height:.95;margin-top:10px;white-space:nowrap"></div></div>`).join('')}</div>
      <div style="display:flex;gap:10px;margin-top:20px;height:96px"><div class="w" style="background:${RED};border-radius:16px 0 0 16px;width:50%"></div><div style="flex:1;background:${NAVY};border-radius:0 16px 16px 0"></div></div>
      <div class="st" style="margin-top:62px;border:8px solid ${NAVY};border-radius:26px;background:#fff;padding:32px 40px;opacity:0;box-shadow:0 26px 60px rgba(0,0,55,.14)">${big('', 50, s.duel[0], 'color:var(--muted)')}${big('', 88, s.duel[1], 'margin-top:14px;white-space:nowrap')}</div>${fn(s.fn, 44)}`);
    const v = [...el.querySelectorAll('.v')], w = el.querySelector('.w'), st = el.querySelector('.st');
    return {el, dur: s.dur, tick: t => { v.forEach((e, i) => pct(e, s.teams[i][1], t, 0.3)); w.style.width = 50 + (a[1] - 50) * out(P(t, 0.4, 1.1)) + '%';
      const k = P(t, s.at, s.at + 0.2); st.style.opacity = C(k * 3); st.style.transform = `scale(${1.35 - 0.35 * k * k}) rotate(-2deg)`; }};
  };
  ELO_CUSTOM['sim-ticket'] = function (s) {
    const el = mk(`${kick(s.kicker)}${big('', 128, ELO.md(s.title))}
      <div class="tk" style="position:relative;margin-top:44px;width:888px;height:250px;box-sizing:border-box;background:${RED};color:#fff;border-radius:26px;padding:42px 60px;transform:rotate(-1.5deg);-webkit-mask:radial-gradient(circle 32px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 32px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat">
        ${big('', 104, 'Final Four', 'white-space:nowrap')}${big('', 48, s.date, 'margin-top:14px')}<div style="position:absolute;right:240px;top:24px;bottom:24px;border-left:6px dashed rgba(255,255,255,.6)"></div><div class="bc" style="position:absolute;right:0;width:240px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;line-height:.9;text-transform:uppercase"><span style="font-size:42px">Platz</span><span style="font-size:150px">4</span></div></div>
      <div style="margin-top:40px">${s.rows.map((r, i) => `<div class="r" style="opacity:0;margin-top:${i ? 20 : 0}px"><div style="display:flex;justify-content:space-between;align-items:baseline">${big('', 68, r[0])}<div class="bc v" style="font-size:88px;line-height:1;color:${i ? NAVY : RED};white-space:nowrap"></div></div><div style="height:40px;border-radius:12px;background:${LINE};overflow:hidden"><div class="b" style="height:100%;width:0;border-radius:12px;background:${i ? NAVY : RED}"></div></div></div>`).join('')}</div>${fn(s.fn, 36)}`);
    const R = [...el.querySelectorAll('.r')], V = [...el.querySelectorAll('.v')], B = [...el.querySelectorAll('.b')];
    return {el, dur: s.dur, tick: t => s.rows.forEach((r, i) => { up(R[i], t, r[2]); pct(V[i], r[1], t, r[2]); B[i].style.width = r[1] * out(P(t, r[2], r[2] + 0.8)) + '%'; })};
  };
})();
