// "Gewonnen. Und trotzdem Elo verloren?" (2026-12-19-dreisatz)
//   {"type":"custom","script":"custom/dreisatz.js","name":"dreisatz-hook","dur":4.5,
//    "hook":"Gewonnen. Und trotzdem *Elo verloren?*","meta":"Einzel · 22.11.2026",
//    "a":"Christian Weyermann","b":"A. Nonym","sa":[18,21,21],"sb":[21,4,16],"from":2040,"to":2038,"delta":"−2",
//    "pfeil":"kenn ich","pfeilAt":2.4}
//     Hook + Spielkarte stehen ab Frame 0, der Pfeil "kenn ich" kommt bei pfeilAt.
//   {"type":"custom","script":"custom/dreisatz.js","name":"dreisatz-balken","dur":21.5, ...}
//     Oben Balken "Ergebnis" (flackert zwischen 100 und 0, setzt sich dann auf 75), darunter "Siegchance laut Elo",
//     Differenz markiert, unten die Formel. Dann "Geht das auch andersrum?": beide Balken stellen sich neu ein
//     (25 / 23), die Formel wechselt auf Plus. Alle Zeiten relativ zum Szenenstart.
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), back = x => ELO.back(x), md = x => ELO.md(x), esc = x => ELO.esc(x);
  const RED = 'var(--accent)', WIN = 'var(--win)';

  // ---------------------------------------------------------------- Hook mit Spielkarte
  window.ELO_CUSTOM['dreisatz-hook'] = function (s) {
    const sa = s.sa || [18, 21, 21], sb = s.sb || [21, 4, 16], pA = s.pfeilAt ?? 2.4;
    const sets = sb.map((v, i) => `<div style="font-family:var(--body);font-size:44px;line-height:1.3;color:var(--fg)"><span style="font-weight:${v > sa[i] ? 700 : 400}">${v}</span>-<span style="font-weight:${sa[i] > v ? 700 : 400}">${sa[i]}</span></div>`).join('');
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      <h1 class="bc it" data-at="0" style="margin:0;font-size:124px;line-height:.92;text-transform:uppercase">${md(s.hook || 'Gewonnen. Und trotzdem *Elo verloren?*')}</h1>
      <div class="it" data-at="0" style="position:relative;margin-top:110px">
        <div class="card" style="padding:34px 40px 40px;border-radius:28px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div style="font-size:36px;font-weight:600;color:var(--muted-light);letter-spacing:.02em">${esc(s.meta || 'MS · 22.11.26')}</div>
            <div style="display:flex;align-items:center;gap:16px"><span class="bc ds-d" style="font-size:44px;color:${RED};text-transform:none">${esc(s.delta || '−2')} ELO</span>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#80808F" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7.5v.5" stroke-linecap="round"/></svg></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;margin-top:18px">
            <div style="font-size:36px;white-space:nowrap;color:${RED}">${esc(s.b || 'A. Nonym')} <span style="color:var(--fg)">(${s.rb || 1761})</span></div>
            <div style="text-align:center;padding:0 24px">${sets}</div>
            <div class="ds-n" style="font-size:36px;white-space:nowrap;color:${RED};text-align:right">${esc(s.a || 'C. Weyermann')} <span style="color:var(--fg)">(${s.from})</span></div>
          </div>
        </div>
        <svg class="ds-arr" width="888" height="480" viewBox="0 0 888 480" fill="none" stroke="#BD2650" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;left:0;top:0;overflow:visible;opacity:0">
          <path class="ds-pp" d="M548 418 C 620 440, 680 410, 672 344" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
          <path class="ds-ph" d="M652 360 L 671 340 L 688 362" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        </svg>
        <div class="bc ds-tag" style="position:absolute;left:300px;top:385px;font-size:54px;color:${RED};opacity:0;white-space:nowrap;transform:rotate(-9deg);transform-origin:left center">${esc(s.pfeil || 'kenn ich')}</div>
      </div>`;
    const q = c => el.querySelector(c);
    return {el, dur: s.dur || 4.5, tick: t => {
      q('.ds-arr').style.opacity = P(t, pA, pA + 0.2);
      q('.ds-tag').style.opacity = P(t, pA, pA + 0.3);
      q('.ds-pp').style.strokeDashoffset = 1 - out(P(t, pA + 0.1, pA + 0.6));
      q('.ds-ph').style.strokeDashoffset = 1 - out(P(t, pA + 0.5, pA + 0.75));
    }};
  };

  // ---------------------------------------------------------------- Drei Balken: Erwartung, Ergebnis, Elo
  // Alle Balken stehen ab Szenenstart (leer). Phase A: Erwartung -> ea, Ergebnis -> 100 (Elo +), dann Ergebnis -> ra (Elo -).
  // Phase B ("andersrum"): Erwartung -> eb, Ergebnis -> rb, Elo +. Elo-Balken geht von der Mitte aus (Skala ±range).
  window.ELO_CUSTOM['dreisatz-balken'] = function (s) {
    const W = 888, A = s.a || {}, B = s.b || {}, RANGE = s.range || 20;
    const ea = A.erwartung ?? 80, r0 = A.start ?? 100, ra = A.ergebnis ?? 75, d0 = A.elo0 ?? 19, da = A.elo ?? -5;
    const eb = B.erwartung ?? 10, rb = B.ergebnis ?? 25, db = B.elo ?? 15;
    const T = Object.assign({e: 0.3, r: 2.9, d: 3.5, r2: 7.9, d2: 8.3, gap: 9.9, fout: 13.5, frage: 13.8, reset: 15.2,
      rB: 16.8, dB: 17.4, gapB: 17.6, final: 18.6}, s.t || {});
    const el = document.createElement('div'); el.className = 'scene';
    const head = (top, label, cls, color) => `<div style="position:absolute;left:0;right:0;top:${top}px;display:flex;align-items:baseline;justify-content:space-between">
        <div class="bc" style="font-size:48px;color:${color}">${label}</div>
        <div class="bc ${cls}" style="font-size:96px;line-height:1;white-space:nowrap;color:${color}">0 %</div></div>`;
    const track = (top, cls) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:96px;border-radius:18px;background:var(--line);overflow:hidden">
        <div class="${cls}" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:18px"></div></div>`;
    el.innerHTML = `
      <div class="it" data-at="0.05" style="position:relative;width:${W}px;height:1200px">
        <div class="kicker ds-k" style="position:absolute;left:0;top:0">${esc(A.kicker || 'Du bist Favorit')}</div>
        ${head(70, 'Erwartung <span style="font-size:40px">laut Elo</span>', 'ds-ve', 'var(--muted)')}
        ${track(180, 'ds-be')}
        ${head(320, 'Ergebnis <span class="ds-lr" style="color:var(--muted)"></span>', 'ds-vr', 'var(--fg)')}
        ${track(430, 'ds-br')}
        <div class="ds-guide" style="position:absolute;top:170px;height:116px;width:0;border-left:5px dashed ${RED};opacity:0"></div><div class="ds-guide2" style="position:absolute;top:420px;height:116px;width:0;border-left:5px dashed ${RED};opacity:0"></div>
        <div class="ds-gap" style="position:absolute;top:420px;height:116px;border-radius:10px;opacity:0"></div>
        <div class="bc ds-call" style="position:absolute;top:548px;font-size:50px;opacity:0;white-space:nowrap"></div>
        <div style="position:absolute;left:0;right:0;top:630px;display:flex;align-items:baseline;justify-content:space-between">
          <div class="bc" style="font-size:48px">Elo</div>
          <div class="bc ds-vd" style="font-size:96px;line-height:1;white-space:nowrap">0</div></div>
        <div style="position:absolute;left:0;right:0;top:740px;height:96px;border-radius:18px;background:var(--line)">
          <div class="ds-bd" style="position:absolute;top:0;bottom:0;left:${W / 2}px;width:0;border-radius:18px"></div>
          <div style="position:absolute;left:${W / 2 - 2}px;top:-14px;bottom:-14px;width:4px;background:var(--fg)"></div>
        </div>
        <div class="bc ds-f" style="position:absolute;left:0;right:0;top:870px;font-size:50px;color:var(--muted);opacity:0"></div>
        <div class="bc ds-q" style="position:absolute;left:0;right:0;top:980px;font-size:100px;line-height:.92;text-transform:uppercase;opacity:0">${md(s.frage || 'Geht das auch *andersrum?*')}</div>
        <div class="ds-fin" style="position:absolute;left:0;right:0;top:990px;font-size:46px;line-height:1.25;opacity:0">${md(s.final || 'Kämpfen im 3. Satz *lohnt sich.*')}</div>
      </div>`;
    const q = c => el.querySelector(c), fmt = v => (v / 100).toFixed(2).replace('.', ',');
    const tw = (a, b, t0, t1, t) => a + (b - a) * out(P(t, t0, t1));
    return {el, dur: s.dur || 21.5, tick: t => {
      const inB = t >= T.reset;
      const kf = (list, t) => { let v = list[0][1]; for (let i = 1; i < list.length; i++) { const [t0, x] = list[i]; if (t >= t0) v = v + (x - v) * out(P(t, t0, t0 + 0.8)); } return v; };
      const e = kf(s.kE, t), r = kf(s.kR, t), d = kf(s.kD, t);
      q('.ds-be').style.width = (e / 100 * W) + 'px'; q('.ds-be').style.background = 'var(--muted)'; q('.ds-ve').textContent = Math.round(e) + ' %';
      q('.ds-br').style.width = (r / 100 * W) + 'px'; q('.ds-br').style.background = 'var(--fg)'; q('.ds-vr').textContent = Math.round(r) + ' %';
      let lr = ''; for (const [t0, l] of (s.labels || [])) if (t >= t0) lr = l; q('.ds-lr').textContent = lr;
      const half = W / 2, wpx = Math.min(1, Math.abs(d) / RANGE) * half, col = d < 0 ? RED : WIN;
      const bd = q('.ds-bd'); bd.style.width = wpx + 'px'; bd.style.left = (d < 0 ? half - wpx : half) + 'px'; bd.style.background = col;
      const dr = Math.round(d), vd = q('.ds-vd'); vd.textContent = (dr > 0 ? '+' : dr < 0 ? '−' : '') + Math.abs(dr); vd.style.color = dr === 0 ? 'var(--fg)' : col;
      // Formel folgt den Werten
      const f = q('.ds-f'); f.textContent = `(${fmt(r)} − ${fmt(e)}) × Faktor`; f.style.opacity = P(t, T.d, T.d + 0.4) * (r > 0.5 || t > T.d + 1 ? 1 : 1);
      // Perspektive
      const k = q('.ds-k'); if (inB && t > T.reset + 0.2) k.textContent = B.kicker || 'Du bist Außenseiter';
      k.style.opacity = inB ? Math.max(1 - P(t, T.reset, T.reset + 0.2), P(t, T.reset + 0.2, T.reset + 0.5)) : 1;
      // Differenz Ergebnis vs. Erwartung
      const op = inB ? P(t, T.gapB, T.gapB + 0.4) : Math.min(P(t, T.gap, T.gap + 0.4), 1 - P(t, T.fout, T.fout + 0.3));
      const gc = inB ? WIN : RED, lo = Math.min(r, e), hi = Math.max(r, e);
      const g = q('.ds-gap'); g.style.left = (lo / 100 * W - 6) + 'px'; g.style.width = ((hi - lo) / 100 * W + 12) + 'px'; g.style.background = gc; g.style.opacity = op * 0.85;
      for (const gd of [q('.ds-guide'), q('.ds-guide2')]) { gd.style.left = (e / 100 * W - 2) + 'px'; gd.style.borderLeftColor = gc; gd.style.opacity = op; }
      const c = q('.ds-call'); c.textContent = inB ? (B.call || '10 % über Erwartung') : (A.call || '5 % unter Erwartung'); c.style.color = gc; c.style.opacity = op;
      const cx = (lo + hi) / 2 / 100 * W; if (cx > W / 2) { c.style.left = 'auto'; c.style.right = '0px'; } else { c.style.right = 'auto'; c.style.left = '0px'; }
      // Frage und Schluss
      q('.ds-q').style.opacity = Math.min(P(t, T.frage, T.frage + 0.3), 1 - P(t, T.reset + 0.9, T.reset + 1.2));
      q('.ds-fin').style.opacity = P(t, T.final, T.final + 0.4);
    }};
  };
})();
