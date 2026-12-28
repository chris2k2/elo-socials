window.ELO_CUSTOM = window.ELO_CUSTOM || {};
document.write('<script src="custom/vereinsranking-daten.js"><\/script>');
// Dorf schlägt Berlin (Reel 2026-12-28-dorf-schlaegt-berlin): vr-dorf (Hook: Dorfpunkt schlägt Stadtkreis aus dem Bild, flächentreu), vr-fahrt (Fahrt
// durch alle 684 Vereine mit Halt bei den Städten, Auflösung Dorf, zurück durch alle Vereine).
(function () {
  const RED = '#BD2650', NAVY = '#000037', ROSA = '#FCE8E8', C = window.ELO_CUSTOM, md = s => ELO.md(s), esc = s => ELO.esc(s), P = (...a) => ELO.p(...a);
  const mk = h => { const el = document.createElement('div'); el.className = 'scene'; el.innerHTML = h; return el; };
  const io = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

  // staedte: [{at, name, ew, n}], dorf: {n, zahl, label}, stupser: Zeiten der ersten Treffer. Jeder Wechsel = Treffer, die alte Stadt fliegt raus; raus = Zeit, zu der die letzte Stadt fliegt
  C['vr-dorf'] = s => {
    const R0 = 335, n0 = s.staedte[0].n, r = n => R0 * Math.sqrt(n / n0), rd = r(s.dorf.n), X = 335, Y = 790, HX = 800, HY = 565;
    const el = mk(`<h1 class="bc it" data-at="-1" style="margin:0;font-size:110px;line-height:.98;white-space:nowrap"><span class="acc">${md(s.pre)}</span><br>schlägt <span class="st"></span><br>${md(s.post)}</h1>
      <div class="it" data-at="-1" style="position:absolute;inset:0">
        ${s.staedte.map(c => `<div class="k" style="position:absolute;left:${X}px;top:${Y}px;width:${2 * r(c.n)}px;height:${2 * r(c.n)}px;margin:-${r(c.n)}px;border-radius:50%;background:${NAVY};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b class="bc" style="font-size:${c.n === n0 ? 120 : 92}px;line-height:1">${esc(c.name)}</b><b class="bc" style="font-size:92px;line-height:1;margin-top:14px">${esc(c.ew)}</b><span style="font-size:42px;line-height:1.25;font-weight:600">Einwohner</span></div>`).join('')}
        <div style="position:absolute;right:0;top:345px;text-align:right;color:${RED};white-space:nowrap"><b class="bc" style="display:block;font-size:140px;line-height:.9">${esc(s.dorf.zahl)}</b><span style="font-size:42px;line-height:1.25;font-weight:600">${md(s.dorf.label)}</span></div>
        <div class="d" style="position:absolute;left:0;top:0"><i class="ring" style="position:absolute;border-radius:50%;border:6px solid ${RED};left:-34px;top:-34px;width:68px;height:68px;box-sizing:border-box"></i><i style="position:absolute;left:-${rd}px;top:-${rd}px;width:${2 * rd}px;height:${2 * rd}px;border-radius:50%;background:${RED}"></i></div>
      </div>`);
    const ks = [...el.querySelectorAll('.k')], d = el.querySelector('.d'), st = el.querySelector('.st'), L = Math.hypot(HX - X, HY - Y), ux = (HX - X) / L, uy = (HY - Y) / L;
    const hits = [...s.stupser, ...s.staedte.slice(1).map(c => c.at), ...(s.raus ? [s.raus] : [])];
    return {el, dur: s.dur, tick: t => {
      let i = 0; while (i + 1 < s.staedte.length && t >= s.staedte[i + 1].at) i++;
      st.textContent = s.staedte[i].name;
      ks.forEach((k, j) => {
        const c = s.staedte[j], nx = s.staedte[j + 1] || (s.raus && {at: s.raus}), raus = nx ? P(t, nx.at, nx.at + 0.4) : 0, rein = j ? ELO.back(P(t, c.at + 0.16, c.at + 0.5)) : 1;
        const v = s.stupser.filter(x => t > x).pop(), w = j === 0 && v !== undefined ? 34 * Math.exp(-5 * (t - v)) * Math.sin(14 * (t - v)) : 0;
        k.style.display = raus >= 1 || (j && t < c.at + 0.16) ? 'none' : 'flex'; k.style.zIndex = s.staedte.length - j;
        k.style.transform = `translate(${-ux * (w + 1300 * raus * raus + 200 * raus)}px,${-uy * (w + 1300 * raus * raus + 200 * raus)}px) scale(${rein}) rotate(${-50 * raus}deg)`;
      });
      let q = 0, tr = 0; hits.forEach((h, j) => { const c = s.staedte[Math.max(0, j - s.stupser.length)], u = t < h ? P(t, h - 0.16, h) : 1 - ELO.out(P(t, h, h + 0.4)); if (u > q) { q = u; tr = r(c.n); } });
      const g = (L - tr - 30) * q, home = 6 * Math.sin(t * 7) * (1 - q);
      d.style.transform = `translate(${HX - ux * g}px,${HY - uy * g + home}px)`; d.style.zIndex = 9;
    }};
  };

  // fakten: {von, bis, rows: [[ab, Text], …]} = Zeilen unter dem Fenster statt der Liste (Auflösung).
  // geheim: [platz, bis] = Name in der Liste bis zur Auflösung verdeckt. keys: [[t, platz], …] Fahrt; titel: [[ab, Text], …] wechselt mit; halte: [{von, bis, stadt, sub, platz, hl}] = Text im Fenster, sonst Verein und Platz im Vorbeifahren
  C['vr-fahrt'] = s => {
    const D = window.VEREINSRANKING, H = 112, LH = 200, MID = 350, HT = 930;
    const el = mk(`<div class="bc it" data-at="-1" style="font-size:88px;line-height:.95">${s.titel.map(x => `<div class="tt">${md(x[1])}</div>`).join('')}</div>
      <div class="it" data-at="-1" style="position:absolute;left:0;right:0;top:200px;height:${HT}px"><div class="win" style="position:absolute;inset:0;overflow:hidden">${Array.from({length: 13}, () => `<div class="r" style="position:absolute;left:0;right:0;top:0;height:${H}px;display:flex;align-items:center;gap:30px;padding:0 26px;border-bottom:2px solid var(--line);white-space:nowrap"><b class="bc" style="width:104px;font-size:52px;color:var(--muted)"></b><span style="font-size:42px;font-weight:600;overflow:hidden;text-overflow:ellipsis"></span></div>`).join('')}</div>
      <div class="l" style="position:absolute;left:0;right:0;top:${MID - LH / 2}px;height:${LH}px;border-radius:24px;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 34px;box-shadow:0 24px 60px rgba(0,0,55,.22)">
        <div style="min-width:0"><div class="bc a" style="line-height:1;white-space:nowrap"></div><div class="b" style="margin-top:12px;font-size:38px;font-weight:600;white-space:nowrap"></div></div>
        <div class="bc" style="display:flex;align-items:baseline;gap:14px;white-space:nowrap"><span class="p" style="font-size:52px">Platz</span><span class="n" style="font-size:132px;line-height:1"></span></div></div>
      ${s.fakten ? `<div class="f" style="position:absolute;left:0;right:0;top:${MID + LH / 2}px;bottom:0;background:var(--bg);display:none;padding-top:44px">${s.fakten.rows.map(x => `<div class="fr" style="display:flex;align-items:center;gap:28px;margin-bottom:34px"><span style="flex:none;width:14px;height:84px;border-radius:7px;background:${RED}"></span><b class="bc" style="font-size:66px;line-height:1.02">${md(x[1])}</b></div>`).join('')}</div>` : ''}</div>`);
    const q = x => el.querySelector(x), rs = [...el.querySelectorAll('.r')], tt = [...el.querySelectorAll('.tt')], K = s.keys;
    return {el, dur: s.dur, tick: t => {
      tt.forEach((x, j) => { const [a] = s.titel[j], n = s.titel[j + 1]; x.style.display = t >= a && (!n || t < n[0]) ? 'block' : 'none'; if (j) x.style.transform = `translateY(${(1 - ELO.out(P(t, a, a + 0.25))) * 24}px)`; });
      let i = 0; while (i + 1 < K.length - 1 && t >= K[i + 1][0]) i++;
      const u = P(t, K[i][0], K[i + 1][0]), e = i === 0 ? 1 - Math.pow(1 - u, 3) : io(u), pos = K[i][1] + (K[i + 1][1] - K[i][1]) * e, b0 = Math.round(pos) - 6;
      rs.forEach((r, j) => { const k = b0 + j, v = D[k - 1]; if (!v) { r.style.display = 'none'; return; } r.style.display = 'flex';
        const x = k - pos, off = Math.max(-1, Math.min(1, x)) * (LH - H) / 2; r.style.transform = `translateY(${MID - H / 2 + x * H + off}px)`; r.children[0].textContent = k; r.children[1].textContent = s.geheim && k === s.geheim[0] && t < s.geheim[1] ? '???' : v[0]; });
      const h = s.halte.find(x => t >= x.von && t < x.bis), a = q('.a'), k = Math.round(pos);
      a.textContent = h ? h.stadt : D[k - 1][0]; a.style.fontSize = (h ? h.size || 84 : Math.min(46, 880 / D[k - 1][0].length)) + 'px';
      q('.b').textContent = h ? h.sub : ''; q('.b').style.display = h ? 'block' : 'none'; q('.n').textContent = h && h.platz ? h.platz : k; 
      if (s.fakten) { const F = s.fakten; q('.f').style.display = t >= F.von && t < F.bis ? 'block' : 'none'; q('.f').style.opacity = P(t, F.von, F.von + 0.2);
        [...el.querySelectorAll('.fr')].forEach((x, j) => { const v = ELO.out(P(t, F.rows[j][0], F.rows[j][0] + 0.35)); x.style.opacity = v; x.style.transform = `translateX(${(1 - v) * 40}px)`; }); }
      const l = q('.l'), pu = h ? Math.sin(Math.PI * P(t, h.von, h.von + 0.3)) * (h.puls || 0.03) : 0; l.style.background = h && h.hl ? RED : NAVY; l.style.transform = `scale(${1 + pu})`;
    }};
  };
})();
