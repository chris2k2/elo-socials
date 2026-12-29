window.ELO_CUSTOM = window.ELO_CUSTOM || {};
if (!window.VEREINSRANKING) document.write('<script src="custom/vereinsranking-daten.js"><\/script>');
// Vereinsranking (Reel 2026-12-28-vereinsranking): vr-liste (Hook mit Platz 1 bis 2N, dann alle Vereine von A bis Z, Seite für Seite),
// vr-seite (echte Suche der Startseite wird getippt, echte Vereinsseite erscheint, Rang wird eingekreist), vr-wer (10 Herren + 5 Damen).
(function () {
  const RED = '#BD2650', NAVY = '#000037', MUT = '#707080', PINK = '#FCE8E8';
  const C = window.ELO_CUSTOM, md = s => ELO.md(s), esc = s => ELO.esc(s);
  const mk = (h, c = '') => { const el = document.createElement('div'); el.className = 'scene ' + c; el.innerHTML = h; return el; };
  const fade = (e, t, a, d = 0.3) => { const k = ELO.clamp(ELO.p(t, a, a + d)); e.style.opacity = k; e.style.transform = `translateY(${(1 - ELO.out(k)) * 26}px)`; };

  // Seite 0 (Hook): Platz 1 bis 2N in Rangfolge, eine rote Markierung läuft von lauf[0] bis lauf[1] Platz für Platz nach unten.
  // Ab blaettern.at: alle Vereine von A bis Z, 2N je Seite (zwei Spalten), alle takt Sekunden die nächste. Darüber groß, was gerade zu sehen ist, und was gleich kommt.
  // Plätze über 600 stehen als „600+“ da (niemanden bloßstellen).
  // auftakt (Trial-Varianten): ersetzt die Rangliste im Hook. {balken: [[Verein, ELO], …]} = Stärkebalken mit „Dein Verein ?“ (null = eigene Zeile),
  // {felder: [Text, …], at: [t, …]} = Tippfelder, die Markierung springt zu den Zeiten at der Reihe nach weiter.
  const auftakt = a => !a ? '' : `<div class="au" style="position:absolute;inset:0;z-index:2;background:#fff;padding:34px 36px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between">` + (a.balken
    ? a.balken.map(b => `<div class="${b ? '' : 'ich'}" style="${b ? '' : `background:${PINK};border-radius:18px;margin:0 -16px;padding:12px 16px 16px`}"><div class="bc" style="font-size:${b ? 42 : 58}px;line-height:1.1;color:${b ? NAVY : RED}">${b ? esc(b[0]) : 'Dein Verein'}</div><div style="margin-top:6px;display:flex;align-items:center;gap:20px"><i class="ba" style="display:block;height:${b ? 36 : 64}px;border-radius:10px;background:${b ? NAVY : RED};width:${b ? 100 * b[1] / 3000 : 60}%"></i>${b ? '' : `<b class="bc" style="font-size:86px;line-height:.75;color:${RED}">?</b>`}</div></div>`).join('')
    : a.felder.map(f => `<div class="fe bc" style="height:176px;border-radius:22px;border:4px solid var(--line);display:flex;align-items:center;padding:0 44px;font-size:84px;line-height:1">${esc(f)}</div>`).join('')) + '</div>';
  C['vr-liste'] = s => {
    const N = Math.max(18, Math.ceil(window.VEREINSRANKING.length / 38)), RH = 756 / N, SP = 412,   // immer 19 Seiten A bis Z, sonst fehlt das Ende
      B = s.blaettern, X = [18, 450], bc = `font-family:'Barlow Semi Condensed'`;
    const key = x => x.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/^1\.\s*/, '1. ').toLowerCase();
    const R = window.VEREINSRANKING.map((d, i) => ({n: d[0].replace(/\/$/, '').replace(/\s*\/\s*/g, '/'), r: i + 1})), D = [...R].sort((a, b) => key(a.n) < key(b.n) ? -1 : 1);
    const kurz = x => { const w = x.split(' ')[0]; return /^\d/.test(w) ? '1.' : w.length > 3 ? w[0].toUpperCase() : w; };
    const seiten = [R.slice(0, 2 * N)]; for (let i = 0; i < D.length; i += 2 * N) seiten.push(D.slice(i, i + 2 * N));
    const von = seiten.map(S => kurz(S[0].n)), bis = seiten.map(S => kurz(S.at(-1).n)), ab = n => von[n] === bis[n] ? von[n] : von[n] + ' – ' + bis[n];
    const el = mk(`<div class="it" data-at="-1"><div style="position:relative;height:206px">
        <div class="h0 bc" style="position:absolute;inset:0;font-size:${s.size || 102}px;line-height:.96;white-space:pre">${md(s.hook)}</div>
        <div class="h1" style="position:absolute;inset:0;opacity:0;white-space:nowrap"><div class="bc" style="font-size:73px;line-height:1">${md(s.halt)}</div>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:baseline"><span class="br bc" style="font-size:112px;line-height:1;color:${RED};text-transform:none"></span><span class="gl bc" style="font-size:46px;color:${MUT};text-transform:none"></span></div></div></div>
      <div style="position:relative;margin-top:12px;border-radius:24px;border:2px solid var(--line);background:#fff;box-shadow:0 30px 80px rgba(0,0,55,.10);overflow:hidden">${auftakt(s.auftakt)}
        <div style="display:flex;justify-content:space-between;align-items:center;height:92px;padding:0 24px 0 20px;background:${NAVY};color:#fff;white-space:nowrap"><span class="bc" style="font-size:44px">${md(s.kopf)}</span><span class="kr bc" style="font-size:44px"></span></div>
        <div style="position:relative;height:${N * RH + 50}px">
        ${X.map(x => `<div style="position:absolute;left:${x}px;top:8px;width:${SP - 8}px;display:flex;justify-content:space-between;font-size:28px;font-weight:600;color:${MUT}"><span>Verein</span><span>Platz</span></div>`).join('')}
        ${Array.from({length: 2 * N}, (_, k) => `<div class="r" style="position:absolute;left:${X[k < N ? 0 : 1] - 10}px;width:${SP + 12}px;top:${46 + k % N * RH}px;height:${RH}px;box-sizing:border-box;padding:0 10px;border-radius:9px;display:flex;align-items:center;justify-content:space-between;white-space:nowrap;${bc}"><span style="font-weight:600;transform-origin:left center;width:0"></span><b style="font-size:34px;font-weight:700"></b></div>`).join('')}</div></div>
      <div style="margin-top:12px;font-size:28px;color:${MUT}">${md(s.cap)}</div></div>`);
    const q = x => el.querySelector(x), rs = [...el.querySelectorAll('.r')];
    const cx = document.createElement('canvas').getContext('2d'), w34 = x => { cx.font = "600 34px 'Barlow Semi Condensed'"; return cx.measureText(x).width; };
    return {el, dur: s.dur, tick: t => {
      const n = t < B.at - 1e-3 ? 0 : Math.min(seiten.length - 1, 1 + Math.floor((t - B.at) / B.takt + 1e-3)), S = seiten[n];
      q('.h0').style.opacity = n ? 0 : 1; q('.h1').style.opacity = n ? 1 : 0;
      q('.kr').textContent = n ? s.anzahl : 'Platz 1 bis ' + 2 * N; q('.br').textContent = ab(n);
q('.gl').textContent = n && n + 1 < seiten.length ? 'gleich: ' + ab(n + 1) : '';
      if (s.auftakt) { q('.au').style.visibility = n ? 'hidden' : 'visible';
        if (s.auftakt.balken) q('.ich .ba').style.width = 60 + 24 * Math.sin(t * 3.4) + '%';
        else el.querySelectorAll('.fe').forEach((f, i) => { const on = i === s.auftakt.at.filter(a => t >= a).length - 1; f.style.background = on ? RED : '#fff'; f.style.color = on ? '#fff' : NAVY; f.style.borderColor = on ? RED : ''; }); }
      const m = n || t < s.lauf[0] ? -1 : Math.min(2 * N - 1, Math.floor(ELO.p(t, s.lauf[0], s.lauf[1]) * 2 * N));
      rs.forEach((r, k) => { const d = S[k]; r.style.visibility = d ? 'visible' : 'hidden'; if (!d) return; const on = k === m, p = d.r > 600 ? '600+' : String(d.r), e = r.children[0]; e.textContent = d.n; r.children[1].textContent = p;
        const f = Math.min(1, (SP - 20 - (p.length > 3 ? 72 : 58)) / w34(d.n)), h = Math.max(f, Math.min(1, f / .8));   // lange Namen erst schmaler (bis 80 %), dann kleiner
        e.style.fontSize = 34 * h + 'px'; e.style.transform = `scaleX(${f / h})`;
        r.style.background = on ? RED : 'transparent'; e.style.color = on ? '#fff' : NAVY; r.children[1].style.color = on ? '#fff' : RED; });
    }};
  };

  // at: [Herren, Damen, Hinweis]; alles steht von Anfang an blass da, die Figuren färben sich mit der Stimme
  C['vr-wer'] = s => {
    const P = (c, n) => Array.from({length: n}, () => `<svg class="p" width="96" height="120" viewBox="0 0 24 30" style="opacity:.16"><circle cx="12" cy="7" r="6" fill="${c}"/><path d="M1 30c0-9 4-14 11-14s11 5 11 14z" fill="${c}"/></svg>`).join('');
    const box = (cls, l, c, n) => `<div class="${cls}" style="margin-top:30px;padding:26px 34px 32px;border-radius:20px;background:#F1F1F5"><div class="bc" style="font-size:52px;line-height:1.1;white-space:nowrap;color:${c}">${l}</div><div style="margin-top:20px;display:grid;grid-template-columns:repeat(5,96px);justify-content:space-between;gap:20px 0">${P(c, n)}</div></div>`;
    const el = mk(`<div class="it" data-at="-1"><div class="bc" style="font-size:${s.size || 112}px;line-height:.98">${md(s.title)}</div>${box('a', 'Spielstärke der 10 besten Herren', NAVY, 10)}${box('b', 'Spielstärke der 5 besten Damen', RED, 5)}
      <div class="n" style="opacity:0;margin-top:26px;font-size:40px;font-weight:600;line-height:1.3;color:${NAVY}">${md(s.note)}</div></div>`);
    const q = x => el.querySelector(x), ps = [q('.a'), q('.b')].map(e => [...e.querySelectorAll('.p')]);
    return {el, dur: s.dur, tick: t => { fade(q('.n'), t, s.at[2]);
      ps.forEach((g, i) => g.forEach((p, k) => { const a = s.at[i] + k * 0.06, q = ELO.p(t, a, a + 0.3); p.style.opacity = 0.16 + 0.84 * ELO.clamp(q * 2); p.style.transform = `scale(${1 + 0.14 * Math.sin(Math.PI * ELO.clamp(q))})`; })); }};
  };

  // suche: Bilder der Startseiten-Suche (leer … fertig getippt), tippen: Zeitpunkte je Bild ab dem zweiten, klick: Druck auf „Finden“, seiteAt: Vereinsseite erscheint
  // box: [x, y, b, h] in Prozent des Bildes = Rahmen um den Rang; h = sichtbare Höhe in px, ar = Höhe/Breite des Bildes (Bild unten abgeschnitten)
  C['vr-seite'] = s => {
    const [x, y, w, h] = s.box;
    const el = mk(`<div class="it" data-at="-1"><div class="bc" style="font-size:${s.size || 112}px;line-height:.98">${md(s.title)}</div>
      <div class="su" style="margin:18px 0 0 -9px;position:relative;width:906px;clip-path:inset(8px round 34px)">${s.suche.map((f, i) => `<img src="${f}" alt="" style="width:100%;display:block;${i ? 'position:absolute;left:0;top:0;' : ''}">`).join('')}</div>
      <div class="vs" style="margin-top:14px;width:884px;position:relative;border-radius:24px;border:2px solid var(--line);background:#fff;box-shadow:0 30px 80px rgba(0,0,55,.12);opacity:0"><div style="height:${s.h}px;overflow:hidden;border-radius:22px"><img src="${s.src}" alt="" style="width:100%;display:block"></div><div class="bx" style="position:absolute;left:${x}%;top:${y * 884 * s.ar / 100}px;width:${w}%;height:${h * 884 * s.ar / 100}px;border:7px solid ${RED};border-radius:18px;box-sizing:border-box;opacity:0"></div></div></div>`);
    const b = el.querySelector('.bx'), su = el.querySelector('.su'), im = [...su.children], vs = el.querySelector('.vs');
    return {el, dur: s.dur, tick: t => {
      let n = 0; s.tippen.forEach((a, i) => { if (t >= a) n = i + 1; }); im.forEach((e, i) => { e.style.visibility = i === n ? 'visible' : 'hidden'; });
      su.style.transform = `scale(${1 - 0.035 * Math.sin(Math.PI * ELO.p(t, s.klick, s.klick + 0.22))})`; fade(vs, t, s.seiteAt, 0.2);
      b.style.opacity = ELO.clamp(ELO.p(t, s.boxAt, s.boxAt + 0.12)); b.style.transform = `scale(${1.25 - 0.25 * ELO.back(ELO.p(t, s.boxAt, s.boxAt + 0.4))})`; }};
  };
})();
