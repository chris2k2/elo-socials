// Doppel-Reel: Szenen "drin" (51 Punkte), "gegner" (Einwand), "disziplinen" (Balken um die Erwartung), "beieuch" (Reiter Statistik)
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const RED = '#BD2650', NAVY = '#000037', GREY = '#D3D4E0';
  const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), C = x => ELO.clamp(x), back = x => ELO.back(x);
  const mk = h => { const e = document.createElement('div'); e.className = 'scene center'; e.innerHTML = h; return e; };
  const up = (e, t, a) => { const k = out(P(t, a, a + 0.4)); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 44}px)`; };
  const big = (c, s, x) => `<div class="bc ${c}" style="font-size:${s}px;line-height:.95;text-transform:uppercase">${x}</div>`;
  const kick = x => `<div class="kicker" style="margin-bottom:22px">${x}</div>`;

  ELO_CUSTOM['drin'] = function (s) {
    const D = 44, G = 52, K = 17, n = s.n, w = s.won, e = s.exp;
    const el = mk(`<div class="it" data-at="-0.25">${kick(s.kicker)}${big('', 150, `<span class="a1">${w}</span> von ${n} <span style="color:${NAVY}">gewonnen.</span>`)}
      <div style="position:relative;width:${K * G - G + D}px;height:${Math.ceil(n / K) * G - G + D}px;margin:44px 0 40px">${Array.from({length: n}, (_, i) => `<i style="position:absolute;left:${(i % K) * G}px;top:${Math.floor(i / K) * G}px;width:${D}px;height:${D}px;border-radius:50%;box-sizing:border-box;background:${GREY}"></i>`).join('')}</div>
      <div class="b1" style="opacity:0">${big('', 150, ELO.md(s.line))}</div><div class="cap b2" style="margin-top:26px;opacity:0">${ELO.md(s.cap)}</div></div>`);
    const d = [...el.querySelectorAll('i')], b1 = el.querySelector('.b1'), b2 = el.querySelector('.b2');
    return {el, dur: s.dur, tick: t => { const k = Math.round(w * out(P(t, 0.3, 1.9)));
      d.forEach((x, i) => { if (i < w) x.style.background = i < k ? NAVY : GREY; else if (i < e) { const q = P(t, s.at + (i - w) * 0.16, s.at + (i - w) * 0.16 + 0.3), pu = q >= 1 ? 1 + 0.07 * Math.sin((t - s.at) * 7) : q > 0 ? back(q) * 0.25 + 0.75 : 1; x.style.background = q > 0 ? '#F7DCE2' : GREY; x.style.border = q > 0 ? `7px solid ${RED}` : '0'; x.style.transform = `scale(${pu})`; } });
      up(b1, t, s.at); up(b2, t, s.capAt); }};
  };
  ELO_CUSTOM['gegner'] = function (s) {
    const el = mk(`<div class="it" data-at="-0.25">${big('q', 190, ELO.md(s.q))}<div class="n" style="margin-top:44px;opacity:0;transform-origin:0 60%">${big('', 300, `<span style="color:${RED}">${s.a}</span>`)}</div><div class="r" style="margin-top:36px;opacity:0">${big('', 92, ELO.md(s.text))}</div></div>`);
    const q = el.querySelector('.q'), n = el.querySelector('.n'), r = el.querySelector('.r');
    return {el, dur: s.dur, tick: t => { q.style.opacity = 1 - 0.6 * out(P(t, s.at, s.at + 0.3)); const k = P(t, s.at, s.at + 0.18); n.style.opacity = C(k * 3); n.style.transform = `scale(${1.7 - 0.7 * k * k})`; up(r, t, s.textAt); }};
  };
  ELO_CUSTOM['disziplinen'] = function (s) {
    const H = 118, MID = 640, M = 22;
    const el = mk(`<div class="it" data-at="-0.25"><div style="display:grid">${s.titles.map((x, i) => `<div class="t" style="grid-area:1/1;opacity:${i ? 0 : 1}">${big('', 124, ELO.md(x[1]))}</div>`).join('')}</div>
      <div style="position:relative;height:${H * s.rows.length + 60}px;margin-top:50px"><div class="bc" style="position:absolute;left:${MID - 200}px;width:400px;text-align:center;top:0;font-size:36px;line-height:1;color:var(--muted)">ERWARTUNG</div><div style="position:absolute;left:${MID - 3}px;top:46px;bottom:0;width:6px;border-radius:3px;background:${NAVY}"></div>
      ${s.rows.map((r, i) => { const p = r[1] > 0, c = p ? NAVY : RED; return `<div class="r" style="position:absolute;left:0;right:0;top:${60 + i * H}px;height:${H - 26}px;opacity:0"><div class="bc" style="position:absolute;left:0;top:50%;transform:translateY(-50%);font-size:46px;line-height:1;text-transform:uppercase">${r[0]}</div><div class="b" style="position:absolute;top:12px;bottom:12px;${p ? `left:${MID + 3}px;border-radius:0 12px 12px 0` : `right:${888 - MID + 3}px;border-radius:12px 0 0 12px`};width:0;background:${c}"></div>
        <div class="bc v" style="position:absolute;top:50%;transform:translateY(-50%);font-size:56px;line-height:1;color:${c};${p ? `left:${MID + r[1] * M + 22}px` : `left:${MID + 22}px`}">${p ? '+' : '−'}${String(Math.abs(r[1])).replace('.', ',')}</div></div>`; }).join('')}</div>
      <div class="cap" style="margin-top:22px;font-size:32px">${ELO.md(s.fn)}</div></div>`);
    const T = [...el.querySelectorAll('.t')], R = [...el.querySelectorAll('.r')], B = [...el.querySelectorAll('.b')], V = [...el.querySelectorAll('.v')];
    return {el, dur: s.dur, tick: t => { R.forEach((r, i) => { const a = s.rows[i][2]; r.style.opacity = C(P(t, a, a + 0.2)); const k = out(P(t, a + 0.1, a + 0.7)); B[i].style.width = Math.abs(s.rows[i][1]) * M * k + 'px'; V[i].style.opacity = C(P(t, a + 0.45, a + 0.65)); });
      T.forEach((x, i) => { const a = i ? C(P(t, s.titles[i][0], s.titles[i][0] + 0.2)) : 1, z = T[i + 1] ? 1 - C(P(t, s.titles[i + 1][0] - 0.12, s.titles[i + 1][0] + 0.05)) : 1; x.style.opacity = a * z; x.style.transform = i ? `scale(${1.12 - 0.12 * out(P(t, s.titles[i][0], s.titles[i][0] + 0.35))})` : ''; x.style.transformOrigin = '0 50%'; }); }};
  };
  ELO_CUSTOM['beieuch'] = function (s) {
    const W = 888, k = W / 1050, box = 'position:relative;overflow:hidden;border-radius:24px;border:2px solid #E4E4EC;box-shadow:0 24px 60px rgba(0,0,55,.12);background:#fff;width:' + W + 'px';
    const el = mk(`<div class="it" data-at="-0.25">${big('', 168, ELO.md(s.title))}<div class="c1" style="${box};margin-top:44px"><img src="screens/vs-lim-reiter.png" style="display:block;width:${W}px"><div class="m" style="position:absolute;left:${262 * k - 12}px;top:${18 * k - 12}px;width:${157 * k + 24}px;height:${86 * k + 24}px;border:7px solid ${RED};border-radius:16px;box-sizing:border-box;opacity:0"></div></div>
      <div class="c2" style="${box};margin-top:26px;opacity:0"><img src="screens/vs-lim-ohne-elo.png" style="display:block;width:${W}px"></div><div class="cap" style="margin-top:20px;font-size:32px">${s.fn}</div>
      <svg class="cu" width="96" height="96" viewBox="0 0 24 24" style="position:absolute;left:0;top:0;filter:drop-shadow(0 6px 10px rgba(0,0,55,.25))"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.6 L14.6 20.3 L11.7 13.6 L18 13.3 Z" fill="#000037" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`);
    el.firstElementChild.style.position = 'relative'; const q = c => el.querySelector(c), cu = q('.cu'), m = q('.m'), c2 = q('.c2');
    return {el, dur: s.dur, tick: t => { const e = out(P(t, s.at - 0.6, s.at)), c1 = q('.c1'), tx = 330 * k, ty = c1.offsetTop + 62 * k; cu.style.transform = `translate(${780 + (tx - 780) * e}px,${ty + 420 * (1 - e)}px) scale(${1 - 0.18 * Math.sin(Math.PI * P(t, s.at, s.at + 0.2))})`; cu.style.opacity = C(P(t, s.at - 0.7, s.at - 0.5)) * (1 - C(P(t, s.at + 0.5, s.at + 0.8)));
      const a = out(P(t, s.at + 0.05, s.at + 0.3)); m.style.opacity = a; m.style.transform = `scale(${1.2 - 0.2 * a})`; up(c2, t, s.at + 0.35); }};
  };
  // Hook E: Spielbericht, auf dem ein Doppel nach dem anderen durchgekreuzt wird
  ELO_CUSTOM['spielbericht'] = function (s) {
    const X = `<svg width="84" height="84" viewBox="0 0 84 84"><path d="M14 16Q44 40 70 70M70 13Q42 42 13 71" fill="none" stroke="${RED}" stroke-width="13" stroke-linecap="round"/></svg>`;
    const el = mk(`<div class="it" data-at="-0.3">${big('', s.size || 138, ELO.md(s.head))}
      <div style="position:relative;margin:64px 0 0 10px;width:850px;background:#fff;border:7px solid ${NAVY};border-radius:26px;box-shadow:0 26px 60px rgba(0,0,55,.14);transform:rotate(-2.5deg);padding:26px 40px 20px;box-sizing:border-box"><div class="bc" style="display:flex;justify-content:space-between;font-size:44px;line-height:1;text-transform:uppercase;color:var(--muted);padding-bottom:20px;border-bottom:5px solid ${NAVY}"><span>Spielbericht</span><span>Beispiel</span></div>
      ${s.rows.map((r, i) => `<div style="display:flex;justify-content:space-between;align-items:center;height:122px;${i ? 'border-top:3px solid #E4E4EC' : ''}"><span class="bc" style="font-size:68px;line-height:1;text-transform:uppercase">${r[0]}</span><span class="x" style="width:84px;height:84px;opacity:0">${X}</span></div>`).join('')}</div></div>`);
    const x = [...el.querySelectorAll('.x')];
    return {el, dur: s.dur, tick: t => x.forEach((e, i) => { const k = P(t, s.rows[i][1], s.rows[i][1] + 0.16); e.style.opacity = C(k * 3); e.style.transform = `scale(${2.4 - 1.4 * k * k}) rotate(${-8 + i * 7}deg)`; })};
  };
  // Hook C: Trainingsplan an der Tafel, "irgendwie spielen" wird durchgestrichen
  ELO_CUSTOM['tafel'] = function (s) {
    const el = mk(`<div class="it" data-at="-0.3">${big('', s.size || 138, ELO.md(s.head))}
      <div style="position:relative;margin:64px 0 0 6px;width:868px;height:500px;background:${NAVY};border:16px solid #C98B4E;border-radius:22px;box-shadow:0 26px 60px rgba(0,0,55,.18);padding:36px 44px;box-sizing:border-box;color:#fff;transform:rotate(1.5deg)"><div class="bc" style="font-size:50px;line-height:1;text-transform:uppercase;opacity:.7">Training heute</div>
      ${s.rows.map((r, i) => `<div style="position:relative;display:inline-block;margin-top:${i ? 26 : 34}px"><span class="bc" style="font-size:92px;line-height:1;text-transform:uppercase;white-space:nowrap">${r[0]}</span><i class="l" style="position:absolute;left:-14px;right:-14px;top:50%;height:16px;margin-top:-4px;border-radius:8px;background:#FF5C7F;transform-origin:0 50%;transform:rotate(-2deg) scaleX(0)"></i></div><br>`).join('')}</div></div>`);
    const l = [...el.querySelectorAll('.l')];
    return {el, dur: s.dur, tick: t => l.forEach((e, i) => { e.style.transform = `rotate(${i ? 1.5 : -2}deg) scaleX(${out(P(t, s.rows[i][1], s.rows[i][1] + 0.3))})`; })};
  };
})();
