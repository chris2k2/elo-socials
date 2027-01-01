window.ELO_CUSTOM = window.ELO_CUSTOM || {};
document.write('<script src="custom/vereinsranking-daten.js"><\/script>');
// Dorf schlägt Berlin (Reel 2026-12-28-dorf-schlaegt-berlin): vr-dorf (Hook: Dorfpunkt schlägt Stadtkreis aus dem Bild, flächentreu), vr-fahrt (Fahrt
// durch alle Vereine mit Halt bei den Städten, Auflösung Dorf, zurück durch alle Vereine).
(function () {
  const RED = '#BD2650', NAVY = '#000037', ROSA = '#FCE8E8', C = window.ELO_CUSTOM, md = s => ELO.md(s), esc = s => ELO.esc(s), P = (...a) => ELO.p(...a);
  const mk = h => { const el = document.createElement('div'); el.className = 'scene'; el.innerHTML = h; return el; };
  const io = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

  // staedte: [{at, name, ew, n}], dorf: {n, zahl, label}, stupser: Zeiten der ersten Treffer. Jeder Wechsel = Treffer, die alte Stadt fliegt raus; raus = Zeit, zu der die letzte Stadt fliegt
  C['vr-dorf'] = s => {
    const R0 = 335, n0 = s.staedte[0].n, r = n => R0 * Math.sqrt(n / n0), rd = r(s.dorf.n), X = 335, Y = 790, HX = 720, HY = 565;
    const el = mk(`<h1 class="bc it" data-at="-1" style="margin:0;font-size:110px;line-height:.98;white-space:nowrap"><span class="acc">${md(s.pre)}</span><br>schlägt <span class="st"></span><br>${md(s.post)}</h1>
      <div class="it" data-at="-1" style="position:absolute;inset:0">
        ${s.staedte.map(c => `<div class="k" style="position:absolute;left:${X}px;top:${Y}px;width:${2 * r(c.n)}px;height:${2 * r(c.n)}px;margin:-${r(c.n)}px;border-radius:50%;background:${NAVY};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center"><b class="bc" style="font-size:${c.n === n0 ? 120 : 92}px;line-height:1">${esc(c.name)}</b><b class="bc" style="font-size:92px;line-height:1;margin-top:14px">${esc(c.ew)}</b><span style="font-size:42px;line-height:1.25;font-weight:600">Einwohner</span></div>`).join('')}
        <div style="position:absolute;right:80px;top:345px;text-align:right;color:${RED};white-space:nowrap"><b class="bc" style="display:block;font-size:140px;line-height:.9">${esc(s.dorf.zahl)}</b><span style="font-size:42px;line-height:1.25;font-weight:600">${md(s.dorf.label)}</span></div>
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
  // fakten darf auch eine Liste solcher Bloecke sein; Zeile [ab, Stadt, Platz] = Listenzeile. subs: [[ab, Text], …] wechselt die Unterzeile im Halt
  // geheim: [platz, bis] = Name in der Liste bis zur Auflösung verdeckt. keys: [[t, platz], …] Fahrt; titel: [[ab, Text], …] wechselt mit; halte: [{von, bis, stadt, sub, platz, hl}] = Text im Fenster, sonst Verein und Platz im Vorbeifahren
  C['vr-fahrt'] = s => {
    const D = window.VEREINSRANKING, H = 112, LH = 200, MID = s.mid || 350, HT = 930, FK = s.fakten ? [].concat(s.fakten) : [];
    const el = mk(`<div class="bc it" data-at="-1" style="font-size:88px;line-height:.95">${s.titel.map(x => `<div class="tt">${md(x[1])}</div>`).join('')}</div>
      <div class="it" data-at="-1" style="position:absolute;left:0;right:${s.rand || 0}px;top:${s.oben || 200}px;height:${HT}px"><div class="win" style="position:absolute;inset:0;overflow:hidden">${Array.from({length: 13}, () => `<div class="r" style="position:absolute;left:0;right:0;top:0;height:${H}px;display:flex;align-items:center;gap:30px;padding:0 26px;border-bottom:2px solid var(--line);white-space:nowrap"><b class="bc" style="width:104px;font-size:52px;color:var(--muted)"></b><span style="font-size:42px;font-weight:600;overflow:hidden;text-overflow:ellipsis"></span></div>`).join('')}</div>
      <div class="l" style="position:absolute;z-index:2;left:0;right:0;top:${MID - LH / 2}px;height:${LH}px;border-radius:24px;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 34px;box-shadow:0 24px 60px rgba(0,0,55,.22)">
        <div style="min-width:0"><div class="bc a" style="line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div><div class="b" style="margin-top:12px;font-size:38px;font-weight:600;white-space:nowrap"></div></div>
        <div class="bc" style="display:flex;align-items:baseline;gap:14px;white-space:nowrap"><span class="p" style="font-size:52px">Platz</span><span class="n" style="font-size:132px;line-height:1"></span></div></div>
      ${FK.map(F => `<div class="f" style="position:absolute;left:0;right:0;top:${MID + LH / 2}px;bottom:0;background:var(--bg);display:none;padding-top:${F.rows[0].length > 2 ? 14 : 44}px">${F.rows.map(x => x.length > 2
        ? `<div class="fr" style="display:flex;align-items:center;gap:30px;height:92px;padding:0 34px 0 26px;border-bottom:2px solid var(--line);white-space:nowrap"><b class="bc" style="flex:1;font-size:62px">${md(x[1])}</b><span class="bc" style="font-size:44px;color:var(--muted)">Platz</span><b class="bc" style="width:84px;text-align:right;font-size:76px">${x[2]}</b></div>`
        : `<div class="fr" style="display:flex;align-items:center;gap:28px;margin-bottom:34px"><span style="flex:none;width:14px;height:84px;border-radius:7px;background:${RED}"></span><b class="bc" style="font-size:72px;line-height:1.02">${md(x[1])}</b></div>`).join('')}</div>`).join('')}</div>`);
    const q = x => el.querySelector(x), rs = [...el.querySelectorAll('.r')], tt = [...el.querySelectorAll('.tt')], K = s.keys;
    return {el, dur: s.dur, tick: t => {
      tt.forEach((x, j) => { const [a] = s.titel[j], n = s.titel[j + 1]; x.style.display = t >= a && (!n || t < n[0]) ? 'block' : 'none'; if (j) x.style.transform = `translateY(${(1 - ELO.out(P(t, a, a + 0.25))) * (s.rand ? -24 : 24)}px)`; });
      let i = 0; while (i + 1 < K.length - 1 && t >= K[i + 1][0]) i++;
      const u = P(t, K[i][0], K[i + 1][0]), e = i === 0 ? 1 - Math.pow(1 - u, 3) : io(u), pos = K[i][1] + (K[i + 1][1] - K[i][1]) * e, b0 = Math.round(pos) - 6;
      rs.forEach((r, j) => { const k = b0 + j, v = D[k - 1]; if (!v) { r.style.display = 'none'; return; } r.style.display = 'flex';
        const x = k - pos, off = Math.max(-1, Math.min(1, x)) * (LH - H) / 2; r.style.transform = `translateY(${MID - H / 2 + x * H + off}px)`; r.children[0].textContent = k; r.children[1].textContent = s.geheim && k === s.geheim[0] && t < s.geheim[1] ? '???' : v[0]; });
      const k = Math.round(pos), h = s.halte.find(x => t >= x.von && t < x.bis) || s.halte.find((x, j) => { const v = s.halte[j - 1], n = s.halte[j + 1]; return x.nr && ((v && t >= (v.bis + x.von) / 2 && t < x.von) || (n && t >= x.bis && t < (x.bis + n.von) / 2)); }), a = q('.a');
      a.textContent = h ? h.stadt : D[k - 1][0]; a.style.fontSize = (h ? h.size || 84 : s.halte[0].nr ? 44 : Math.min(46, (s.rand ? 620 : 880) / D[k - 1][0].length)) + 'px';
      a.style.whiteSpace = h ? 'nowrap' : 'normal'; q('.b').textContent = h ? h.sub : ''; q('.b').style.fontSize = (h && h.sub && h.sub.length > 23 ? 33 : 38) + 'px'; q('.b').style.display = h && h.sub ? 'block' : 'none'; q('.n').textContent = h && h.platz ? h.platz : h && h.nr ? h.nr : k; 
      const fe = [...el.querySelectorAll('.f')];
      FK.forEach((F, m) => { const f = fe[m]; f.style.display = t >= F.von && t < F.bis ? 'block' : 'none'; f.style.opacity = F.hart ? 1 : P(t, F.von, F.von + 0.2);
        [...f.querySelectorAll('.fr')].forEach((x, j) => { const v = ELO.out(P(t, F.rows[j][0], F.rows[j][0] + 0.3)); x.style.opacity = v; x.style.transform = `translateX(${(1 - v) * 40}px)`; }); });
      const l = q('.l'), pu = h ? Math.sin(Math.PI * P(t, h.von, h.von + 0.3)) * (h.puls || 0.03) : 0; l.style.background = h && h.hl ? RED : NAVY; l.style.transform = `scale(${1 + pu})`;
    }};
  };

  // dorf-rechnung: Karten stehen sofort, die Werte kommen nacheinander. cards: [[Name, Wert, ab]], lines: [[ab, Text]]
  C['dorf-rechnung'] = s => {
    const el = mk(`<h1 class="bc it" data-at="-1" style="margin:0 0 48px;font-size:120px;line-height:.98">${md(s.titel)}</h1>
      ${s.cards.map(c => `<div class="it ca" data-at="-1" style="margin-right:${s.rand || 0}px;display:flex;align-items:center;justify-content:space-between;height:158px;margin-bottom:22px;padding:0 40px;border-radius:24px;background:${NAVY};color:#fff;white-space:nowrap"><b class="bc" style="font-size:${s.cardSize || 84}px">${esc(c[0])}</b><span style="position:relative;display:block"><b class="bc fz" style="position:absolute;right:0;top:50%;transform:translateY(-50%);font-size:100px;line-height:1">?</b><span class="w1" style="display:block;font-size:44px;font-weight:600;text-align:right;line-height:1.25">${md(c[1])}</span></span></div>`).join('')}
      <div class="bc it" data-at="-1" style="margin-top:34px;font-size:72px;line-height:1.06">${s.lines.map(x => `<div class="ln">${md(x[1])}</div>`).join('')}</div>`);
    const ca = [...el.querySelectorAll('.ca')], fz = [...el.querySelectorAll('.fz')], w1 = [...el.querySelectorAll('.w1')], ln = [...el.querySelectorAll('.ln')];
    return {el, dur: s.dur, tick: t => {
      if (s.staffel) ca.forEach((x, i) => { const v = i ? ELO.out(P(t, i * s.staffel, i * s.staffel + 0.25)) : 1; x.style.opacity = v; x.style.transform = `translateY(${(1 - v) * 40}px)`; });
      w1.forEach((x, i) => { const v = ELO.out(P(t, s.cards[i][2], s.cards[i][2] + 0.3)); x.style.opacity = v; x.style.transform = `translateX(${(1 - v) * 40}px)`; fz[i].style.opacity = t < s.cards[i][2] ? 1 : 0; });
      ln.forEach((x, i) => { const v = ELO.out(P(t, s.lines[i][0], s.lines[i][0] + 0.3)); x.style.opacity = v; x.style.transform = `translateX(${(1 - v) * 40}px)`; });
    }};
  };

  // dorf-ende: Frage steht ab dem ersten Bild, danach Weiterschicken und Knopf
  C['dorf-ende'] = s => {
    const el = mk(`<h2 class="bc it" data-at="-1" style="margin:0;font-size:190px;line-height:.9">${md(s.headline)}</h2>
      <div class="bc z" style="margin-top:60px;font-size:84px;line-height:1.05">${md(s.path)}</div>
      <div class="z" style="margin-top:64px"><span class="pill bc" style="display:inline-flex;transform-origin:left center">${esc(s.cta)} <svg width="44" height="30" viewBox="0 0 44 30"><path d="M2 15 H40 M28 3 L40 15 L28 27" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>`);
    el.classList.add('center');
    const z = [...el.querySelectorAll('.z')], pill = el.querySelector('.pill');
    return {el, dur: s.dur, tick: t => {
      z.forEach((x, i) => { const v = ELO.out(P(t, s.at[i], s.at[i] + 0.3)); x.style.opacity = v; x.style.transform = `translateY(${(1 - v) * 30}px)`; });
      pill.style.transform = `scale(${1 + 0.035 * Math.max(0, Math.sin((t - s.at[1] - 0.5) * 5))})`;
    }};
  };

  // dorf-frage: Rehook, Frage gross ab dem ersten Bild, Karte des Vereins bleibt stehen, darunter kommen die Antworten: fakten [[ab, Text]]
  C['dorf-frage'] = s => {
    const el = mk(`<h1 class="bc" style="margin:0;font-size:${s.titelSize || 84}px;line-height:.98;white-space:nowrap;transform-origin:left center">${md(s.titel)}</h1>
      <div style="margin:44px ${s.rand}px 40px 0;height:200px;border-radius:24px;background:${RED};color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 34px;box-shadow:0 24px 60px rgba(0,0,55,.22)"><div><div class="bc" style="font-size:66px;line-height:1">${esc(s.verein)}</div><div style="margin-top:12px;font-size:38px;font-weight:600">${esc(s.sub)}</div></div><div class="bc" style="display:flex;align-items:baseline;gap:14px"><span style="font-size:52px">Platz</span><span style="font-size:132px;line-height:1">1</span></div></div>
      ${s.fakten.map(x => `<div class="fa" style="display:flex;align-items:stretch;gap:28px;margin-bottom:30px"><span style="flex:none;width:14px;border-radius:7px;background:${RED}"></span><b class="bc" style="font-size:68px;line-height:1.02;padding:4px 0;white-space:nowrap;position:relative"><i class="fq" style="position:absolute;left:0;top:50%;transform:translateY(-50%);font-style:normal;color:${RED}">?</i><span class="ft" style="display:block">${md(x[1])}</span></b></div>`).join('')}`);
    const h = el.querySelector('h1'), fa = [...el.querySelectorAll('.fa')];
    return {el, dur: s.dur, tick: t => {
      h.style.transform = `scale(${0.94 + 0.06 * ELO.back(P(t, 0, 0.4))})`;
      fa.forEach((x, i) => { const v = ELO.out(P(t, s.fakten[i][0], s.fakten[i][0] + 0.35)), e = ELO.out(P(t, 0.25 + i * 0.18, 0.5 + i * 0.18)), f = x.querySelector('.ft'); x.style.opacity = e; x.style.transform = `translateY(${(1 - e) * 24}px)`; f.style.opacity = v; f.style.transform = `translateX(${(1 - v) * 40}px)`; x.querySelector('.fq').style.opacity = t < s.fakten[i][0] ? 1 : 0; });
    }};
  };

  // dorf-tiefe: gruppen [{label, ab, rows: [[Name, Zahl, ab, sieger]]}], Zahlen stehen sofort mit Endwert, der bessere Wert wird hart gefuellt
  C['dorf-tiefe'] = s => {
    const el = mk(`<h1 class="bc" style="margin:0 0 40px;font-size:112px;line-height:.98"><span style="font-size:${s.titelSize || 112}px;white-space:nowrap">${md(s.titel)}</span><br><span class="t2" style="display:inline-block">${md(s.antwort)}</span></h1><div style="margin-right:${s.rand}px"><div class="fu" style="margin:-8px 0 30px;font-size:42px;font-weight:600;color:var(--muted)">${md(s.fuss)}</div>${s.gruppen.map(g => `<div class="g" style="margin-bottom:38px"><div class="bc" style="font-size:54px;line-height:1;margin-bottom:16px">${md(g.label)}</div>${g.rows.map(x => `<div class="z" style="position:relative;height:104px;margin-bottom:12px;border-radius:20px;border:4px solid ${NAVY};box-sizing:border-box;overflow:hidden"><i class="fill" style="position:absolute;inset:-4px;background:${x[0] === 'Wipperfeld' ? RED : NAVY};transform-origin:left center"></i><div class="tx" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 30px"><span class="bc" style="display:flex;align-items:baseline;gap:22px;white-space:nowrap">${g.platz ? `<span style="font-size:40px;opacity:.75">Platz ${g.platz[x[0]]}</span>` : ''}<b style="font-size:60px">${esc(x[0])}</b></span><b class="bc n" style="font-size:76px"></b></div></div>`).join('')}</div>`).join('')}</div>`);
    const gs = [...el.querySelectorAll('.g')], t2 = el.querySelector('.t2');
    return {el, dur: s.dur, tick: t => { const u = ELO.back(P(t, s.antwortAb, s.antwortAb + 0.35)); t2.style.opacity = P(t, s.antwortAb, s.antwortAb + 0.12); t2.style.transform = `scale(${0.8 + 0.2 * u})`; t2.style.transformOrigin = 'left center'; el.querySelector('.fu').style.opacity = P(t, s.gruppen[0].ab, s.gruppen[0].ab + 0.3); gs.forEach((g, i) => {
      const G = s.gruppen[i], a = ELO.out(P(t, G.ab, G.ab + 0.3)); g.style.opacity = a * (s.gruppen[i + 1] ? 1 - 0.6 * P(t, s.gruppen[i + 1].ab, s.gruppen[i + 1].ab + 0.3) : 1); g.style.transform = `translateY(${(1 - a) * 40}px)`;
      [...g.querySelectorAll('.z')].forEach((z, j) => {
        const [, n, ab, win] = G.rows[j], f = win && t >= win ? 1 : 0, pz = win ? 1 + 0.04 * Math.sin(Math.PI * P(t, win, win + 0.3)) : 1;
        z.querySelector('.fill').style.opacity = f; z.style.transform = `scale(${pz})`; z.querySelector('.tx').style.color = f > 0.5 ? '#fff' : NAVY;
        z.querySelector('.n').textContent = n; });
    }); }};
  };

  // dorf-duell: zwei Vereine nebeneinander. vereine [{logo, name, platz}], reihen [{label, ab, werte: [a, b], sieger, siegAb}]; Logos und Plaetze stehen ab dem ersten Bild
  C['dorf-duell'] = s => {
    const F = [RED, NAVY], el = mk(`<h1 class="bc" style="margin:0 0 26px;font-size:104px;line-height:.98"><span style="font-size:${s.titelSize}px;white-space:nowrap">${md(s.titel)}</span><br><span class="t2" style="display:inline-block;transform-origin:left center">${md(s.antwort)}</span></h1>
      <div style="margin-right:${s.rand}px"><div style="display:flex;gap:20px">${s.vereine.map((v, i) => `<div class="ve" style="flex:1;min-width:0;height:366px;box-sizing:border-box;border:4px solid var(--line);border-radius:24px;background:#fff;display:flex;flex-direction:column;align-items:center;padding:18px 12px 12px;text-align:center"><div style="height:150px;display:flex;align-items:center"><img src="${v.logo}" style="max-width:330px;max-height:150px;display:block"></div><div style="height:88px;margin-top:10px;display:flex;align-items:center;font-size:34px;line-height:1.15;font-weight:600">${md(v.name)}</div><div class="bc" style="font-size:74px;line-height:1;color:${F[i]}">Platz ${v.platz}</div></div>`).join('')}</div>
      ${s.reihen.map(g => `<div class="g" style="margin-top:20px"><div class="bc" style="font-size:44px;line-height:1;margin-bottom:10px">${md(g.label)}</div><div style="display:flex;gap:20px">${g.werte.map((w, i) => `<div class="z bc" style="flex:1;height:100px;box-sizing:border-box;border:4px solid ${F[i]};border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:80px;font-weight:700;color:${F[i]}">${w}</div>`).join('')}</div></div>`).join('')}</div>`);
    const gs = [...el.querySelectorAll('.g')], t2 = el.querySelector('.t2');
    return {el, dur: s.dur, tick: t => {
      t2.style.opacity = P(t, s.antwortAb, s.antwortAb + 0.12); t2.style.transform = `scale(${0.8 + 0.2 * ELO.back(P(t, s.antwortAb, s.antwortAb + 0.35))})`;
      gs.forEach((g, i) => { const G = s.reihen[i], a = ELO.out(P(t, G.ab, G.ab + 0.3)); g.style.opacity = a; g.style.transform = `translateY(${(1 - a) * 30}px)`;
        [...g.querySelectorAll('.z')].forEach((z, j) => { const w = j === G.sieger && t >= G.siegAb; z.style.background = w ? F[j] : 'transparent'; z.style.color = w ? '#fff' : F[j]; z.style.transform = `scale(${w ? 1 + 0.05 * Math.sin(Math.PI * P(t, G.siegAb, G.siegAb + 0.3)) : 1})`; }); });
    }};
  };

  // dorf-klick: echte Website: Verein eintippen, Finden, Vereinsseite mit Rang; danach Weiterschicken und Knopf
  C['dorf-klick'] = s => {
    const W = 888 - s.rand, el = mk(`<h1 class="bc" style="margin:0 0 36px;font-size:110px;line-height:.98;white-space:nowrap">${md(s.titel)}</h1>
      <div style="position:relative;width:${W}px;height:${Math.round(W * s.verein[2])}px">
        <div class="su" style="position:absolute;left:0;top:0;width:${W}px">${Array.from({length: 11}, (_, i) => `<img class="ty" src="screens/dorf-klick-t${String(i).padStart(2, '0')}.png" style="position:absolute;left:0;top:0;width:100%">`).join('')}<i class="tap" style="position:absolute;left:50%;top:${W * 0.327}px;width:110px;height:110px;margin:-55px;border-radius:50%;background:rgba(0,0,55,.35)"></i></div>
        <div class="ve" style="position:absolute;inset:0;border:4px solid var(--line);border-radius:28px;overflow:hidden;background:#fff"><img src="${s.verein[0]}" style="width:100%;display:block"><i class="ri" style="position:absolute;left:${s.verein[1][0] * 100 - 2}%;top:${s.verein[1][1] * 100 - 3}%;width:${s.verein[1][2] * 100 + 4}%;height:${s.verein[1][3] * 100 + 6}%;border:7px solid ${RED};border-radius:22px;box-sizing:border-box"></i></div></div>
      <div class="e bc" style="margin-top:36px;font-size:72px;line-height:1.02">${md(s.path)}</div>
      <div class="e" style="margin-top:30px"><span class="pill bc" style="display:inline-flex;transform-origin:left center">${esc(s.cta)} <svg width="44" height="30" viewBox="0 0 44 30"><path d="M2 15 H40 M28 3 L40 15 L28 27" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>`);
    const q = x => el.querySelector(x), ty = [...el.querySelectorAll('.ty')], e = [...el.querySelectorAll('.e')], pill = q('.pill');
    return {el, dur: s.dur, tick: t => {
      const k = Math.max(0, Math.min(10, Math.floor((t - s.tipp) / s.takt) + 1)); ty.forEach((x, i) => { x.style.display = i === (t < s.tipp ? 0 : k) ? 'block' : 'none'; });
      const c = P(t, s.klick - 0.12, s.klick + 0.2); q('.tap').style.opacity = c > 0 && c < 1 ? 1 - c * 0.6 : 0; q('.tap').style.transform = `scale(${0.4 + 0.8 * c})`;
      const o = t >= s.klick + 0.2; q('.su').style.display = o ? 'none' : 'block'; q('.ve').style.display = o ? 'block' : 'none';
      const r = P(t, s.ring, s.ring + 0.35); q('.ri').style.opacity = r > 0 ? 1 : 0; q('.ri').style.transform = `scale(${1.25 - 0.25 * ELO.back(r)})`;
      e.forEach((x, i) => { const v = ELO.out(P(t, s.at[i], s.at[i] + 0.3)); x.style.opacity = v; x.style.transform = `translateY(${(1 - v) * 30}px)`; });
      pill.style.transform = `scale(${1 + 0.035 * Math.max(0, Math.sin((t - s.at[1] - 0.5) * 5))})`;
    }};
  };
})();
