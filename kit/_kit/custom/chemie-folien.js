// Karussell-Bausteine zur Doppel-Chemie. Figuren und Sprechblasen kommen aus chemie.js (vorher laden).
window.ELO_FOLIEN = window.ELO_FOLIEN || {};
(function () {
  const RED = '#BD2650', NAVY = '#000037', TINT = '#F7DCE2', LINE = '#E4E4EC', md = s => ELO.md(s);
  const {fig, bubble} = ELO_CHEMIE, F = 590;
  const title = s => `<h2 class="bc h m" data-max="${s.titleSize || 92}" style="margin-top:0;${s.titleSize ? 'white-space:nowrap;line-height:1.02' : ''}">${md(s.title)}</h2>`;
  const next = s => s.next ? `<div class="bc" style="margin-top:${s.nextGap ?? 40}px;padding-top:26px;border-top:3px solid var(--line);font-size:48px;text-transform:uppercase;line-height:1.02">${md(s.next)}</div>` : '';
  const txt = (x, y, size, col, v) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="${size}" fill="${col}">${v}</text>`;
  const sad = g => g.replace('M-14 17Q0 30 14 17', 'M-14 24Q0 10 14 24');
  // Vier Spieler am Netz; oben Sprechblasen (Frage) oder Prozente (Antwort)
  const feld = (top, answer, w, together) => `<svg width="${w}" height="${w * 800 / 888}" viewBox="0 0 888 800" style="display:block;margin:34px auto 0;overflow:visible">
    <rect x="-20" y="${F - 14}" width="928" height="14" rx="7" fill="${NAVY}"/><path d="M444 ${F - 8}V${F - 246}" stroke="${NAVY}" stroke-width="10" stroke-linecap="round"/><path d="M444 ${F - 240}V${F - 140}" stroke="${RED}" stroke-width="10"/>
    <g transform="translate(0 ${F - 14})">${fig(110, NAVY, -1, 0, '')}${fig(300, NAVY, 1, 2, '')}${answer ? sad(fig(588, RED, -1, 3, '')) + sad(fig(778, RED, 1, 1, '')) : fig(588, RED, -1, 3, '') + fig(778, RED, 1, 1, '')}</g>
    ${top}${txt(205, F + 142, 138, NAVY, together)}${txt(683, F + 142, 138, RED, '0')}${txt(205, F + 194, 46, NAVY, 'Spiele zusammen')}${txt(683, F + 194, 46, NAVY, 'Spiele zusammen')}</svg>`;

  ELO_FOLIEN['feld-frage'] = () => feld(bubble(6, 392, 108, ['Hey Tom,', 'wie immer?'], '') + bubble(490, 392, 780, ['Hey, ich', 'bin Leon.'], ''), false, 632, '10');
  ELO_FOLIEN['feld-antwort'] = s => title(s) + feld(txt(205, 128, 190, NAVY, '61 %') + txt(683, 128, 190, RED, '39 %') + txt(205, 178, 44, NAVY, 'der Siege') + txt(683, 178, 44, NAVY, 'der Siege'), true, 780, '10+') + next(s);

  // Woher die Zahl kommt: [[grosser Wert, Erklaerung], ...]
  ELO_FOLIEN['herleitung'] = s => `${title(s)}<div style="margin-top:44px">${s.rows.map(r => `<div style="display:grid;grid-template-columns:300px 1fr;gap:36px;align-items:center;min-height:158px;border-top:3px solid var(--line)"><span class="bc" style="font-size:112px;line-height:1;color:${RED};white-space:nowrap">${r[0]}</span><span style="font-size:35px;line-height:1.35;font-weight:600">${md(r[1])}</span></div>`).join('')}</div>${next(s)}`;

  // Bundesliga-Beispiel: Ergebnis, dann Siegchance ohne und mit gemeinsamen Spielen
  ELO_FOLIEN['bundesliga'] = s => {
    const bar = (label, a) => `<div style="margin-top:30px"><div class="bc" style="font-size:38px;line-height:1;text-transform:uppercase">${md(label)}</div>
      <div style="display:flex;height:112px;margin-top:14px;border-radius:18px;overflow:hidden;color:#fff" class="bc"><div style="width:${a}%;background:${RED};font-size:76px;line-height:112px;padding-left:28px;box-sizing:border-box">${a} %</div><div style="flex:1;background:${NAVY};font-size:76px;line-height:112px;text-align:right;padding-right:28px">${100 - a} %</div></div></div>`;
    const team = (n, c, g, al) => `<div style="text-align:${al}"><div class="bc" style="font-size:64px;line-height:1;color:${c}">${n}</div><div style="font-size:33px;font-weight:600;margin-top:10px">${md(g)}</div></div>`;
    return `${title(s)}<div style="margin-top:24px;font-size:33px;line-height:1.4">${md(s.text)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;margin-top:40px">${team('REFRATH', RED, s.games[0], 'left')}${team('MÜLHEIM', NAVY, s.games[1], 'right')}</div>
      ${bar(s.labels[0], s.from)}${bar(s.labels[1], s.to)}${next(s)}`; };

  // Siegquote des neuen Paars nach gemeinsamen Spielen
  ELO_FOLIEN['kurve'] = s => {
    const W = 888, H = 560, T = 60, B = H - 70, lo = 36, hi = 52, n = s.points.length, X = i => 50 + i * (W - 100) / (n - 1), Y = v => T + (hi - v) / (hi - lo) * (B - T), y50 = Y(50);
    const p = s.points.map((q, i) => [X(i), Y(q[1])]), line = p.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join('');
    return `${title(s)}<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;margin-top:34px;overflow:visible;font-family:'Barlow Semi Condensed';font-weight:700">
      <path d="${line}L${p[n - 1][0]} ${y50}L${p[0][0]} ${y50}Z" fill="${TINT}"/><path d="M0 ${y50}H${W}" stroke="${NAVY}" stroke-width="5" stroke-dasharray="16 12"/><text x="0" y="${y50 - 20}" font-size="44" fill="${NAVY}">50 % = gleichauf</text>
      <path d="${line}" fill="none" stroke="${RED}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      ${p.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="17" fill="${RED}" stroke="#fff" stroke-width="5"/>${s.points[i][2] ? txt(i === n - 1 ? q[0] : q[0] + (i ? 50 : 22), i === n - 1 ? q[1] - 34 : q[1] + (i ? 82 : 80), 66, RED, s.points[i][1] + ' %') : ''}${txt(q[0], H - 12, 40, NAVY, s.points[i][0])}`).join('')}</svg>
      <div class="bc" style="font-size:42px;line-height:1.1;margin-top:14px;text-align:center">gemeinsame Spiele bisher</div>${next(s)}`; };

  // Echter Ausschnitt "Paarungen" der Vereinsseite (anonymisiert), Spalte "Ü. Erw." markiert
  ELO_FOLIEN['paarungen'] = s => {
    const W = 888, k = W / 1242, box = `position:relative;overflow:hidden;border-radius:22px;border:2px solid ${LINE};box-shadow:0 24px 60px rgba(0,0,55,.10);background:#fff;width:${W}px;box-sizing:border-box`;
    const mark = (x, y, w, h, c) => `<div style="position:absolute;left:${x * k}px;top:${y * k}px;width:${w * k}px;height:${h * k}px;border:7px solid ${c};border-radius:16px;box-sizing:border-box"></div>`;
    const row = (y, v, t, c) => `<div style="${box};margin-top:22px;height:${272 * k}px"><img src="screens/chemie-paare.png" style="display:block;width:${W}px;margin-top:${-y * k}px">${mark(1056, 112, 176, 132, c)}</div>
      <div style="display:flex;align-items:center;gap:28px;margin-top:14px"><span class="bc" style="font-size:112px;line-height:.95;color:${c}">${v}</span><span class="bc" style="font-size:46px;line-height:1;text-transform:uppercase">${md(t)}</span></div>`;
    return `${title(s)}<div style="${box};margin-top:28px"><img src="screens/chemie-reiter.png" style="display:block;width:${W}px">${mark(446, 6, 222, 104, RED)}</div>
      ${row(16, '+3,7', 'Siege *mehr*\nals erwartet', NAVY)}${row(306, '−2,3', 'Siege *weniger*\nals erwartet', RED)}`; };
})();
