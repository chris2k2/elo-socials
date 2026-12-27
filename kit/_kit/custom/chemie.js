// Doppel-Chemie: "feld" (vier gleich starke Spieler, Sprechblasen, Aufloesung, neue Frage), "kurve" (Abstand schrumpft bis 50 %), "paarungen" (Vereinsseite)
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const RED = '#BD2650', NAVY = '#000037', TINT = '#F7DCE2', GREY = '#D3D4E0';
  const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), C = x => ELO.clamp(x), back = x => ELO.back(x);
  const mk = h => { const e = document.createElement('div'); e.className = 'scene center'; e.innerHTML = h; return e; };
  const up = (e, t, a) => { const k = out(P(t, a, a + 0.4)); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 44}px)`; };
  const big = (s, x) => `<div class="bc" style="font-size:${s}px;line-height:.95;text-transform:uppercase">${ELO.md(x)}</div>`;
  // Ueberschriften, die sich an derselben Stelle abloesen: [[t, Text], ...]
  const heads = (hs, size, h) => `<div style="position:relative;height:${h}px">${hs.map((x, i) => `<div class="hd" style="position:absolute;left:0;right:0;bottom:0;transform-origin:0 100%;opacity:${i ? 0 : 1}">${big(size, x[1])}</div>`).join('')}</div>`;
  const headTick = (els, hs, t) => els.forEach((e, i) => { const a = i ? C(P(t, hs[i][0], hs[i][0] + 0.18)) : 1, z = hs[i + 1] ? 1 - C(P(t, hs[i + 1][0] - 0.15, hs[i + 1][0])) : 1;
    e.style.opacity = a * z; e.style.transform = i ? `scale(${1.1 - 0.1 * out(P(t, hs[i][0], hs[i][0] + 0.3))})` : ''; });

  const HAIR = ['M-46 -6C-50 -58 -18 -66 4 -60C38 -62 52 -34 46 -4C34 -20 22 -30 -2 -28C-22 -28 -38 -20 -46 -6Z', 'M-47 2C-56 -40 -30 -70 6 -62L-4 -50C24 -64 54 -40 47 0C40 -14 36 -26 28 -32C6 -20 -30 -30 -47 2Z',
    'M-46 -4C-50 -44 -26 -58 0 -58C26 -58 50 -44 46 -4C40 -26 24 -34 0 -34C-24 -34 -40 -26 -46 -4Z', 'M-48 0L-54 -30L-36 -34L-36 -56L-14 -50L0 -70L14 -50L36 -56L36 -34L54 -30L48 0C38 -22 22 -30 0 -30C-22 -30 -38 -22 -48 0Z'];
  // Figur: Ursprung = Fuesse. dir = Blickrichtung, die Schlaegerhand liegt aussen
  const fig = (x, col, dir, hair, cls) => `<g transform="translate(${x} 0)"><g class="${cls}">
    <path d="M-24 -130L-30 -8M24 -130L30 -8" stroke="${NAVY}" stroke-width="22" stroke-linecap="round"/><path d="M-30 -6h${-18}M30 -6h18" stroke="${NAVY}" stroke-width="16" stroke-linecap="round"/>
    <path class="arm" d="M${-dir * 48} -236L${-dir * 78} -168" stroke="${col}" stroke-width="26" stroke-linecap="round"/>
    <g transform="translate(${dir * 50} -236)"><path d="M0 0L${dir * 26} 62" stroke="${col}" stroke-width="26" stroke-linecap="round"/><path d="M${dir * 26} 62L${dir * 40} 118" stroke="${NAVY}" stroke-width="8" stroke-linecap="round"/><ellipse cx="${dir * 47}" cy="150" rx="26" ry="36" fill="#fff" stroke="${NAVY}" stroke-width="7" transform="rotate(${-dir * 13} ${dir * 47} 150)"/></g>
    <path d="M-52 -262Q0 -284 52 -262L46 -118H-46Z" fill="${col}"/><text x="0" y="-176" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="42" fill="#fff">1500</text><text x="0" y="-216" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="24" letter-spacing="2" fill="#fff">ELO</text>
    <g transform="translate(0 -322)"><circle r="46" fill="${TINT}" stroke="${NAVY}" stroke-width="6"/><path d="${HAIR[hair]}" fill="${NAVY}"/><circle cx="-15" cy="-2" r="5.5" fill="${NAVY}"/><circle cx="15" cy="-2" r="5.5" fill="${NAVY}"/><path class="mouth" d="M-14 17Q0 30 14 17" fill="none" stroke="${NAVY}" stroke-width="5.5" stroke-linecap="round"/></g></g></g>`;
  const bubble = (x, w, tail, txt, cls) => `<g class="${cls}" style="transform-origin:${tail}px 214px"><path d="M${tail - 20} 158L${tail} 212L${tail + 26} 158Z" fill="#fff" stroke="${NAVY}" stroke-width="6" stroke-linejoin="round"/><rect x="${x}" y="8" width="${w}" height="152" rx="34" fill="#fff" stroke="${NAVY}" stroke-width="6"/><path d="M${tail - 16} 154h38v8h-38z" fill="#fff"/>
    ${txt.map((l, i) => `<text x="${x + w / 2}" y="${txt.length > 1 ? 72 + i * 58 : 102}" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="54" fill="${NAVY}">${l}</text>`).join('')}</g>`;

  window.ELO_CHEMIE = {fig, bubble};   // auch fuer die Karussell-Folien (chemie-folien.js)

  ELO_CUSTOM['feld'] = function (s) {
    const F = 590, r = s.resultAt, hs = s.heads;
    const lab = (x, v, c, cls) => `<text class="${cls}" x="${x}" y="${F + 142}" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="138" fill="${c}">${v}</text><text x="${x}" y="${F + 194}" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="44" fill="${NAVY}">Spiele zusammen</text>`;
    const pct = (x, v, c, cls) => `<g class="${cls}" style="opacity:0"><text class="pv" x="${x}" y="112" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="164" fill="${c}">${v} %</text><text x="${x}" y="162" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="42" fill="${NAVY}">der Siege</text></g>`;
    const el = mk(`<div class="it" data-at="-0.3">${heads(hs, s.size || 100, s.headH || 196)}
      <svg width="888" height="800" viewBox="0 0 888 800" style="display:block;margin-top:${s.gap ?? 58}px;overflow:visible">
        <rect x="-20" y="${F - 14}" width="928" height="14" rx="7" fill="${NAVY}"/><path d="M444 ${F - 8}V${F - 246}" stroke="${NAVY}" stroke-width="10" stroke-linecap="round"/><path d="M444 ${F - 240}V${F - 140}" stroke="${RED}" stroke-width="10"/>
        <g transform="translate(0 ${F - 14})">${fig(110, NAVY, -1, 0, 'f0')}${fig(300, NAVY, 1, 2, 'f1')}${fig(588, RED, -1, 3, 'f2')}${fig(778, RED, 1, 1, 'f3')}</g>
        ${bubble(6, 392, 108, s.left, 'bl')}${bubble(490, 392, 780, s.right, 'br')}${pct(205, s.win, NAVY, 'p1')}${pct(683, 100 - s.win, RED, 'p2')}
        ${lab(205, s.together, NAVY, 'g1')}${lab(683, '0', RED, 'g2')}</svg>
      <div class="cap fn" style="margin-top:14px;font-size:31px;line-height:1.35;opacity:0">${ELO.md(s.fn)}</div></div>`);
    const q = c => el.querySelector(c), H = [...el.querySelectorAll('.hd')], bl = q('.bl'), br = q('.br'), p1 = q('.p1'), p2 = q('.p2'), g1 = q('.g1');
    const f = [0, 1, 2, 3].map(i => q('.f' + i)), m = f.map(x => x.querySelector('.mouth')), arm = f[3].querySelector('.arm');
    return {el, dur: s.dur, tick: t => { headTick(H, hs, t);
      const z = 1 - C(P(t, r - 0.3, r - 0.1)), b = P(t, s.rightAt, s.rightAt + 0.35);
      bl.style.opacity = z; bl.style.transform = `scale(${1 + 0.04 * Math.sin(Math.PI * P(t, 0.15, 0.5))})`; br.style.opacity = C(b * 4) * z; br.style.transform = `scale(${0.4 + 0.6 * back(b)})`;
      g1.textContent = s.together;
      const wave = P(t, s.rightAt, s.rightAt + 1.4), w = wave > 0 && wave < 1 ? Math.sin(wave * Math.PI * 6) : 0, up = out(P(t, s.rightAt, s.rightAt + 0.25)) * (1 - out(P(t, s.rightAt + 1.4, s.rightAt + 1.7)));
      arm.setAttribute('d', `M-48 -236L${-78 - 8 * up + 14 * w * up} ${-168 - 130 * up}`);
      [[p1, 0], [p2, 0.15]].forEach(([e, d], i) => { const k = P(t, r + d, r + d + 0.7); e.style.opacity = C(k * 4); e.style.transform = i && s.pulseAt ? `scale(${1 + 0.12 * Math.sin(Math.PI * P(t, s.pulseAt, s.pulseAt + 0.45))})` : ''; e.style.transformOrigin = '683px 90px'; e.querySelector('.pv').textContent = Math.round((i ? 100 - s.win : s.win) * out(k)) + ' %'; });
      const jump = t > r && t < r + 1.8; f.forEach((x, i) => { x.style.transform = i < 2 && jump ? `translateY(${-20 * Math.abs(Math.sin((t - r) * Math.PI / 0.6 - i * 0.5)) * (1 - P(t, r + 1.5, r + 1.8))}px)` : ''; });
      const sad = out(P(t, r + 0.1, r + 0.4)); [2, 3].forEach(i => m[i].setAttribute('d', `M-14 ${17 + 7 * sad}Q0 ${30 - 20 * sad} 14 ${17 + 7 * sad}`));
      q('.fn').style.opacity = C(P(t, r + 0.3, r + 0.6)); }};
  };

  ELO_CUSTOM['kurve'] = function (s) {
    const W = 888, H = 640, L = 6, R = W - 50, T = 90, B = H - 100, lo = 36, hi = 52, n = s.points.length;
    const X = i => L + 44 + i * (R - L - 44) / (n - 1), Y = v => T + (hi - v) / (hi - lo) * (B - T), y50 = Y(50);
    const pts = s.points.map((p, i) => [X(i), Y(p[1])]), line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('');
    const end = s.start + (n - 1) * s.step, show = i => !i || i === n - 1 || s.points[i][2];
    const el = mk(`<div class="it" data-at="-0.25">${heads(s.heads, s.size || 124, 242)}
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin-top:30px;overflow:visible;font-family:'Barlow Semi Condensed';font-weight:700">
        <defs><clipPath id="ck"><rect class="cr" x="0" y="0" width="0" height="${H}"/></clipPath></defs>
        <g clip-path="url(#ck)"><path d="${line}L${pts[n - 1][0]} ${y50}L${pts[0][0]} ${y50}Z" fill="${TINT}"/></g>
        <path d="M0 ${y50}H${W}" stroke="${NAVY}" stroke-width="5" stroke-dasharray="16 12"/><text x="0" y="${y50 - 20}" font-size="46" fill="${NAVY}">50 % = gleichauf</text>
        <g clip-path="url(#ck)"><path d="${line}" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>
        ${pts.map((p, i) => `<g class="pt" style="opacity:0"><path d="M${p[0]} ${p[1] - 20}V${y50 + 6}" stroke="${RED}" stroke-width="4" opacity="${i < n - 1 && p[1] - y50 > 50 ? .35 : 0}"/><circle cx="${p[0]}" cy="${p[1]}" r="17" fill="${RED}" stroke="#fff" stroke-width="5"/>${show(i) ? `<text x="${p[0]}" y="${i === n - 1 ? p[1] - 34 : p[1] + 78}" text-anchor="${i === n - 1 ? 'middle' : 'start'}" font-size="68" fill="${RED}">${s.points[i][1]} %</text>` : ''}</g>`).join('')}
        ${pts.map((p, i) => `<text x="${p[0]}" y="${H - 32}" text-anchor="middle" font-size="42" fill="${NAVY}">${s.points[i][0]}</text>`).join('')}</svg>
      <div class="bc" style="font-size:46px;line-height:1.1;margin-top:0;text-align:center">gemeinsame Spiele bisher</div>
      <div class="cap" style="margin-top:26px;font-size:31px;line-height:1.35">${ELO.md(s.fn)}</div></div>`);
    const H1 = [...el.querySelectorAll('.hd')], cr = el.querySelector('.cr'), g = [...el.querySelectorAll('.pt')];
    return {el, dur: s.dur, tick: t => { headTick(H1, s.heads, t); const k = P(t, s.start, end) * (n - 1); cr.setAttribute('width', t < s.start ? 0 : X(0) + k * (X(1) - X(0)) + (k >= n - 1 ? 20 : 0));
      g.forEach((e, i) => { const a = s.start + i * s.step; e.style.opacity = C(P(t, a - 0.05, a + 0.12)); }); }};
  };

  // Bonus aus GamesTogether als drei Stufen, die nacheinander erscheinen
  ELO_CUSTOM['bonus'] = function (s) {
    const el = mk(`<div class="it" data-at="-0.25">${big(s.size || 150, s.title)}
      <div style="margin-top:56px;border-top:5px solid ${NAVY}">${s.rows.map(r => { const c = r[1] < 0 ? RED : NAVY; return `<div class="rw" style="display:flex;align-items:center;justify-content:space-between;height:176px;border-bottom:3px solid #E4E4EC;opacity:0"><span class="bc" style="font-size:72px;line-height:1;text-transform:uppercase">${r[0]}</span><span class="bc vv" style="font-size:140px;line-height:1;color:${c};transform-origin:100% 50%">${r[1] < 0 ? '−' : '+'}${Math.abs(r[1])}</span></div>`; }).join('')}</div>
      <div class="cap" style="margin-top:24px;font-size:31px;line-height:1.35">${ELO.md(s.fn)}</div><div class="tw" style="margin-top:64px;opacity:0">${big(s.twistSize || 112, s.twist)}</div></div>`);
    const tw = el.querySelector('.tw'), R = [...el.querySelectorAll('.rw')], V = [...el.querySelectorAll('.vv')];
    return {el, dur: s.dur, tick: t => { up(tw, t, s.twistAt); R.forEach((e, i) => { const a = s.rows[i][2]; up(e, t, a); V[i].style.transform = `scale(${1 + 0.16 * Math.sin(Math.PI * P(t, a + 0.15, a + 0.5))})`; }); }};
  };

  ELO_CUSTOM['paarungen'] = function (s) {
    const W = 888, k = W / 1242, box = `position:relative;overflow:hidden;border-radius:24px;border:2px solid #E4E4EC;box-shadow:0 24px 60px rgba(0,0,55,.12);background:#fff;width:${W}px`;
    const mark = (x, y, w, h, c, cls) => `<div class="${cls}" style="position:absolute;left:${x * k}px;top:${y * k}px;width:${w * k}px;height:${h * k}px;border:7px solid ${c};border-radius:16px;box-sizing:border-box;opacity:0"></div>`;
    const row = (y, v, txt, c, n) => `<div style="${box};margin-top:28px;height:${272 * k}px"><img src="screens/chemie-paare.png" style="display:block;width:${W}px;margin-top:${-y * k}px">${mark(1056, 112, 176, 132, c, 'm' + n)}</div>
      <div class="t${n}" style="display:flex;align-items:center;gap:30px;margin-top:18px;opacity:0;transform-origin:0 50%"><span class="bc" style="font-size:138px;line-height:.95;color:${c}">${v}</span><span class="bc" style="font-size:56px;line-height:1;text-transform:uppercase">${ELO.md(txt)}</span></div>`;
    const el = mk(`<div class="it" data-at="-0.25">${big(s.size || 120, s.title)}
      <div style="${box};margin-top:36px"><img src="screens/chemie-reiter.png" style="display:block;width:${W}px">${mark(446, 6, 222, 104, RED, 'm0')}</div>
      ${row(16, '+3,7', 'Siege *mehr*\nals erwartet', NAVY, 1)}${row(306, '−2,3', 'Siege *weniger*\nals erwartet', RED, 2)}
      <div class="cap" style="margin-top:16px;font-size:31px">${s.fn}</div></div>`);
    const q = c => el.querySelector(c), pop = (e, t, a) => { const x = P(t, a, a + 0.25); e.style.opacity = C(x * 3); e.style.transform = `scale(${1.2 - 0.2 * out(x)})`; };
    return {el, dur: s.dur, tick: t => { pop(q('.m0'), t, s.at[0]); [1, 2].forEach(i => { pop(q('.m' + i), t, s.at[i]); pop(q('.t' + i), t, s.at[i] + 0.1); }); }};
  };

  // Trial ohne Figuren: nur Hook-Text, dann nur die Zahlen
  ELO_CUSTOM['texthook'] = function (s) {
    return {el: mk(`<div class="it" data-at="-0.3">${big(s.size || 160, s.title)}</div>`), dur: s.dur};
  };
  ELO_CUSTOM['zahlen'] = function (s) {
    const col = (v, c, a, cls) => `<div style="flex:1"><div class="bc ${cls}" style="font-size:200px;line-height:.95;color:${c};white-space:nowrap">${v} %</div><div class="bc" style="font-size:60px;line-height:1.05;margin-top:14px">${a}</div></div>`;
    const el = mk(`<div class="it" data-at="-0.25">${big(s.size || 130, s.title)}<div style="display:flex;gap:30px;margin-top:80px;border-top:5px solid ${NAVY};padding-top:50px">${col(100 - s.win, RED, 'neues Paar', 'z1')}${col(s.win, NAVY, 'eingespieltes Paar', 'z2')}</div><div class="cap" style="margin-top:50px;font-size:31px;line-height:1.35">${ELO.md(s.fn)}</div></div>`);
    const a = el.querySelector('.z1'), b = el.querySelector('.z2');
    return {el, dur: s.dur, tick: t => { const k = out(P(t, 0.05, 0.75)); a.textContent = Math.round((100 - s.win) * k) + ' %'; b.textContent = Math.round(s.win * k) + ' %'; }};
  };

  // Trial D: Spielbericht (Hook + 6:1), danach die Rechnung zum 1. Herrendoppel
  ELO_CUSTOM['bericht'] = function (s) {
    const ok = `<svg width="58" height="58" viewBox="0 0 58 58"><path d="M8 31L23 46L50 13" fill="none" stroke="${NAVY}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const no = `<svg class="kx" width="66" height="66" viewBox="0 0 84 84" style="margin:-4px"><path d="M14 16Q44 40 70 70M70 13Q42 42 13 71" fill="none" stroke="${RED}" stroke-width="15" stroke-linecap="round"/></svg>`;
    const el = mk(`<div class="it" data-at="-0.3">${heads(s.heads, s.size || 86, 250)}
      <div style="margin-top:44px;border:6px solid ${NAVY};border-radius:26px;background:#fff;box-shadow:0 26px 60px rgba(0,0,55,.14);padding:22px 34px 10px"><div class="bc" style="display:flex;justify-content:space-between;font-size:46px;line-height:1;padding-bottom:20px;border-bottom:5px solid ${NAVY};text-transform:uppercase"><span>Refrath – Mülheim</span><span class="ge">6:1</span></div>
      ${s.rows.map((r, i) => `<div class="${i ? 'nr' : 'r0'}" style="display:grid;grid-template-columns:80px 1fr auto;align-items:center;height:88px;margin:0 -20px;padding:0 20px;border-radius:14px;${i ? 'border-top:3px solid #E4E4EC' : ''}">${i ? ok : no}<span class="bc" style="font-size:52px;line-height:1;text-transform:uppercase;${i ? '' : `color:${RED}`}">${r[0]}</span><span class="bc" style="font-size:60px;line-height:1;color:${i ? NAVY : RED}">${r[1]}</span></div>`).join('')}</div>
      <div class="cap" style="margin-top:20px;font-size:31px">${s.fn}</div></div>`);
    const q = c => el.querySelector(c), H = [...el.querySelectorAll('.hd')], N = [...el.querySelectorAll('.nr')], x = q('.kx'), r0 = q('.r0'), g = q('.ge');
    return {el, dur: s.dur, tick: t => { headTick(H, s.heads, t); const k = P(t, 0.25, 0.42); x.style.opacity = C(k * 3); x.style.transform = `scale(${2.6 - 1.6 * k * k})`;
      r0.style.background = `rgba(247,220,226,${out(P(t, 0.35, 0.7))})`; g.style.display = 'inline-block'; g.style.transform = `scale(${1 + 0.35 * Math.sin(Math.PI * P(t, s.heads[1][0], s.heads[1][0] + 0.45))})`;
      const f = out(P(t, s.focusAt, s.focusAt + 0.35)); N.forEach(e => { e.style.opacity = 1 - 0.65 * f; }); r0.style.transform = `scale(${1 + 0.05 * f})`; }};
  };
  ELO_CUSTOM['kipp'] = function (s) {
    const cell = (v, c, sz) => `<span class="bc" style="font-size:${sz}px;line-height:1;color:${c};text-align:center">${v}</span>`;
    const line = (a, m, b, cls) => `<div class="${cls}" style="display:grid;grid-template-columns:1fr 250px 1fr;align-items:center;height:150px;border-top:3px solid #E4E4EC;opacity:0">${cell(a, RED, 116)}${cell(m, NAVY, 40)}${cell(b, NAVY, 116)}</div>`;
    const el = mk(`<div class="it" data-at="-0.25">${heads(s.heads, s.size || 116, 226)}
      <div style="display:grid;grid-template-columns:1fr 1fr;margin-top:60px">${cell('REFRATH', RED, 60)}${cell('MÜLHEIM', NAVY, 60)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;margin-top:12px">${cell('<span class="pa"></span>', RED, 190)}${cell('<span class="pb"></span>', NAVY, 190)}</div>
      <div style="display:flex;height:44px;border-radius:22px;overflow:hidden;margin:26px 0 40px;background:${NAVY}"><div class="ba" style="background:${RED};height:100%"></div></div>
      ${line(s.games[0], 'Spiele<br>zusammen', s.games[1], 'l1')}${line('−' + s.bonus[0], 'ELO-<br>Punkte', '+' + s.bonus[1], 'l2')}
      <div class="cap" style="margin-top:24px;font-size:31px">${s.fn}</div></div>`);
    const q = c => el.querySelector(c), H = [...el.querySelectorAll('.hd')];
    return {el, dur: s.dur, tick: t => { headTick(H, s.heads, t); const k = out(P(t, s.flipAt, s.flipAt + 0.8)), v = s.from + (s.to - s.from) * k, a = Math.round(v);
      q('.pa').textContent = a + ' %'; q('.pb').textContent = (100 - a) + ' %'; q('.ba').style.width = v + '%'; up(q('.l1'), t, s.at[0]); up(q('.l2'), t, s.at[1]); }};
  };
})();
