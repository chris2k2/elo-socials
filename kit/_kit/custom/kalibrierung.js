// Kalibrierung fuer "Wie gut ist ELO wirklich?" (2026-11-27-favorit):
//   {"type":"custom","script":"custom/kalibrierung.js","name":"kalibrierung","dur":7.2,
//    "kicker":"…","title":"…","rows":[["55 %","55,4 %"],…],"start":0.9,"step":0.75,"cap":"…"}
// Je Zeile: links "ELO sagt x %", schwarzer Strich = Vorhersage, roter Balken waechst bis zur echten Siegquote,
// Zahl zaehlt hoch; trifft der Balken den Strich, pulsiert die Zahl. Achse 50-100 %.
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, C = x => ELO.clamp(x);
  const num = x => parseFloat(String(x).replace(',', '.'));
  window.ELO_CUSTOM['kalibrierung'] = function (s) {
    const t0 = s.start ?? 0.9, st = s.step ?? 0.75, nr = s.rows.length, W = 560;
    const dur = s.dur || t0 + nr * st + 2.6;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.esc ? ELO.esc(s.kicker) : s.kicker}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.25" style="margin:16px 0 0">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0.5" style="display:flex;gap:40px;margin-top:30px;font-size:30px;font-weight:600;color:var(--muted)">
        <span style="display:inline-flex;align-items:center;gap:14px"><i style="display:block;width:38px;height:26px;border-radius:6px;background:var(--accent)"></i>${s.legA || 'So oft gewinnt der Favorit'}</span>
        <span style="display:inline-flex;align-items:center;gap:14px"><i style="display:block;width:8px;height:38px;border-radius:4px;background:var(--fg)"></i>${s.legP || 'ELO-Vorhersage'}</span>
      </div>
      <div style="margin-top:44px;display:flex;flex-direction:column;gap:26px">
        ${s.rows.map((r, k) => `
        <div class="kl" style="display:grid;grid-template-columns:170px ${W}px 1fr;align-items:center;gap:26px;height:116px;opacity:0">
          <div class="bc" style="text-align:right;line-height:.9;font-size:26px;letter-spacing:.06em;color:var(--muted)">${s.pre || 'ELO sagt'}<b style="display:block;font-size:62px;letter-spacing:0;color:var(--fg)">${r[0]}</b></div>
          <div style="position:relative;height:74px;border-radius:14px;background:var(--card)">
            <div class="kf" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:14px;background:var(--accent)"></div>
            <div style="position:absolute;top:-18px;bottom:-18px;width:8px;margin-left:-4px;border-radius:4px;background:var(--fg);left:${((num(r[0]) - 50) * 2 / 100 * W).toFixed(1)}px"></div>
          </div>
          <div class="ka bc" style="font-size:66px;color:var(--accent);white-space:nowrap;transform-origin:left center">${r[1]}</div>
        </div>`).join('')}
      </div>
      ${s.cap ? `<div class="cap it" data-at="${(t0 + nr * st + 0.6).toFixed(2)}" style="margin-top:48px;font-size:40px;color:var(--fg)">${ELO.md(s.cap)}</div>` : ''}`;
    const rows = [...el.querySelectorAll('.kl')], fills = [...el.querySelectorAll('.kf')], vals = [...el.querySelectorAll('.ka')];
    return {el, dur, tick: t => {
      s.rows.forEach((r, k) => {
        const a = t0 + k * st, g = out(P(t, a + 0.15, a + 0.85));
        rows[k].style.opacity = C(P(t, a, a + 0.2));
        fills[k].style.width = ((num(r[1]) - 50) * 2 / 100 * W * g).toFixed(1) + 'px';
        vals[k].textContent = (50 + (num(r[1]) - 50) * g).toFixed(1).replace('.', ',') + ' %';
        const p = P(t, a + 0.85, a + 1.2); vals[k].style.transform = `scale(${1 + 0.16 * Math.sin(Math.PI * p)})`;
      });
    }};
  };
})();

// Summe: grosse Quote zaehlt hoch, Zusatzzeile, dann Karte "Beim Rest?" und ein Stempel knallt drauf.
//   {"type":"custom","script":"custom/kalibrierung.js","name":"summe","kicker":"…","value":"73,8 %","unit":"…",
//    "extra":"…","extraAt":1.9,"rest":"Beim Rest?","restT":"…","restAt":3.0,"stamp":"Soll vorkommen ;)","stampAt":4.0,"dur":6.4}
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, back = ELO.back, C = x => ELO.clamp(x);
  window.ELO_CUSTOM['summe'] = function (s) {
    const dur = s.dur || 6.4, xa = s.extraAt ?? 1.9, ra = s.restAt ?? 3.0, sa = s.stampAt ?? 4.0;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${s.kicker}</div>` : ''}
      <div class="it" data-at="0.1"><div class="statv sm-v" style="margin-top:20px"></div></div>
      <div class="h2 bc it" data-at="0.9" style="margin-top:20px">${ELO.md(s.unit)}</div>
      <div class="it" data-at="0"><div class="sm-x" style="margin-top:22px;font-size:40px;line-height:1.35;opacity:0">${ELO.md(s.extra || '')}</div>
      <div class="sm-c" style="position:relative;margin-top:70px;padding:48px 52px;border-radius:28px;background:var(--card);opacity:0">
        <div class="bc" style="font-size:50px;color:var(--muted);text-transform:uppercase">${ELO.md(s.rest || 'Beim Rest?')}</div>
        <div class="bc" style="margin-top:12px;font-size:84px;line-height:1;text-transform:uppercase">${ELO.md(s.restT)}</div>
        <div class="sm-s bc" style="position:absolute;right:30px;bottom:-92px;padding:18px 34px;border:9px solid var(--accent);border-radius:18px;color:var(--accent);font-size:56px;letter-spacing:.06em;text-transform:uppercase;background:rgba(255,255,255,.88);white-space:nowrap;opacity:0">${s.stamp || ''}</div>
      </div></div>`;
    const v = el.querySelector('.sm-v'), x = el.querySelector('.sm-x'), c = el.querySelector('.sm-c'), st = el.querySelector('.sm-s');
    return {el, dur, tick: t => {
      v.textContent = ELO.count(s.value, out(P(t, 0.2, 1.6)));
      const xk = out(P(t, xa, xa + 0.4)); x.style.opacity = xk; x.style.transform = `translateY(${(1 - xk) * 24}px)`;
      const ck = out(P(t, ra, ra + 0.45)); c.style.opacity = ck; c.style.transform = `translateY(${(1 - ck) * 40}px)`;
      // Stempel: gross und schraeg rein, knallt auf -9 Grad, kurzer Nachwackler
      const k = P(t, sa, sa + 0.22), w = P(t, sa + 0.22, sa + 0.6);
      st.style.opacity = C(k * 3);
      st.style.transform = `rotate(${-9 - 14 * (1 - k) + 2.5 * Math.sin(w * Math.PI * 3) * (1 - w)}deg) scale(${2.2 - 1.2 * out(k)})`;
    }};
  };
})();

// Kalibrierung als XY-Diagramm: Achsen, Diagonale zeichnet sich, dann Punkte nacheinander (Strich von der Diagonale hoch zum Punkt).
//   {"type":"custom","script":"custom/kalibrierung.js","name":"kalibxy","kicker":"…","title":"…","points":[["52,4","52,7"],…],
//    "start":1.4,"step":0.38,"cap":"…","dur":7.4}
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, back = ELO.back, C = x => ELO.clamp(x);
  const num = x => parseFloat(String(x).replace(',', '.'));
  window.ELO_CUSTOM['kalibxy'] = function (s) {
    const lo = s.lo ?? 50, hi = s.hi ?? 100, W = 760, X = v => (v - lo) / (hi - lo) * W, Y = v => W - X(v);
    const t0 = s.start ?? 1.4, st = s.step ?? 0.38, n = s.points.length, dur = s.dur || t0 + n * st + 2.4, la = s.lineAt ?? 0.7, ld = s.lineDur ?? 0.7, H = s.hl;
    let g = ''; for (let v = lo; v <= hi; v += 10) g += `<line x1="${X(v)}" y1="0" x2="${X(v)}" y2="${W}" stroke="var(--line)" stroke-width="2"/><line x1="0" y1="${Y(v)}" x2="${W}" y2="${Y(v)}" stroke="var(--line)" stroke-width="2"/><text x="${X(v)}" y="${W + 40}" text-anchor="middle" font-size="38" font-weight="600" fill="var(--muted)">${v} %</text><text x="-18" y="${Y(v) + 13}" text-anchor="end" font-size="38" font-weight="600" fill="var(--muted-light)">${v} %</text>`;
    const pts = s.points.map(p => { const x = X(num(p[0])), y = Y(num(p[1])), yd = Y(num(p[0])); return `<g class="xp" style="opacity:0"><line class="xl" x1="${x}" y1="${yd}" x2="${x}" y2="${yd}" data-y="${y}" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/><circle class="xc" cx="${x}" cy="${y}" r="16" fill="var(--accent)" stroke="#fff" stroke-width="5" style="transform-box:fill-box;transform-origin:center"/></g>`; }).join('');
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${s.kicker}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.25" style="margin:16px 0 0">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0.5" style="display:flex;gap:36px;margin-top:22px;font-size:38px;font-weight:600;color:var(--muted)">
        <span style="display:inline-flex;align-items:center;gap:12px"><i style="display:block;width:28px;height:28px;border-radius:50%;background:var(--accent)"></i>${s.legA || 'So oft gewinnt der Favorit wirklich'}</span>
        <span style="display:inline-flex;align-items:center;gap:12px"><i style="display:block;width:44px;border-top:5px dashed var(--fg)"></i>${s.legP || 'Perfekt'}</span>
      </div>
      <div class="it" data-at="0"><svg viewBox="-130 -24 ${W + 160} ${W + 130}" style="width:${W + 160}px;margin-top:30px;overflow:visible;font-family:var(--body)">
        <g class="xg" style="opacity:0">${g}<line x1="0" y1="${W}" x2="${W}" y2="${W}" stroke="var(--fg)" stroke-width="5"/><line x1="0" y1="0" x2="0" y2="${W}" stroke="var(--fg)" stroke-width="5"/>
          <text x="${W / 2}" y="${W + 96}" text-anchor="middle" font-size="36" font-weight="700" fill="var(--fg)">${s.xlab || 'ELO sagt: Favorit gewinnt zu …'}</text>
          <text transform="translate(-108 ${W / 2}) rotate(-90)" text-anchor="middle" font-size="36" font-weight="700" fill="var(--fg)">${s.ylab || 'Tatsächlich gewonnen'}</text></g>
        <clipPath id="xclip"><rect class="xm" x="-10" y="${W + 10}" width="0" height="0"/></clipPath>
        <line class="xd" x1="0" y1="${W}" x2="${W}" y2="0" stroke="var(--fg)" stroke-width="5" stroke-dasharray="16 12" clip-path="url(#xclip)"/>
        ${pts}
        ${H ? (() => { const hx = X(num(H.x)), hy = Y(num(H.y)); return `<g class="hg">
          <line class="hv" x1="${hx}" y1="${W}" x2="${hx}" y2="${W}" stroke="var(--accent)" stroke-width="5" stroke-dasharray="10 8"/>
          <line class="hh" x1="${hx}" y1="${hy}" x2="${hx}" y2="${hy}" stroke="var(--accent)" stroke-width="5" stroke-dasharray="10 8"/>
          <circle class="hr" cx="${hx}" cy="${hy}" r="26" fill="none" stroke="var(--accent)" stroke-width="5" style="opacity:0;transform-box:fill-box;transform-origin:center"/>
          <circle class="hc" cx="${hx}" cy="${hy}" r="22" fill="var(--accent)" stroke="#fff" stroke-width="6" style="opacity:0;transform-box:fill-box;transform-origin:center"/>
          <text class="hlx" x="${hx + 14}" y="${W - 18}" font-size="38" font-weight="700" fill="var(--accent)" style="opacity:0;paint-order:stroke;stroke:#fff;stroke-width:10px">${H.lx || ''}</text>
          <text class="hly" x="16" y="${hy - 16}" font-size="38" font-weight="700" fill="var(--accent)" style="opacity:0;paint-order:stroke;stroke:#fff;stroke-width:10px">${H.ly || ''}</text>
          <text class="hln" x="${hx - 14}" y="${W - 18}" text-anchor="end" font-size="36" font-weight="700" fill="var(--fg)" style="opacity:0;paint-order:stroke;stroke:#fff;stroke-width:10px">${H.note || ''}</text></g>`; })() : ''}
      </svg></div>
      ${s.cap ? `<div class="cap it" data-at="${(s.capAt ?? (t0 + n * st + 0.5)).toFixed(2)}" style="margin-top:26px;font-size:44px;color:var(--fg)">${ELO.md(s.cap)}</div>` : ''}`;
    const xg = el.querySelector('.xg'), xm = el.querySelector('.xm'), gs = [...el.querySelectorAll('.xp')],
      ls = [...el.querySelectorAll('.xl')], cs = [...el.querySelectorAll('.xc')];
    return {el, dur, tick: t => {
      xg.style.opacity = C(P(t, 0.4, 0.8));
      // Diagonale zeichnet sich von links unten nach rechts oben
      // Clip-Rechteck waechst von links unten (kein sichtbares Abdeck-Viereck mehr)
      const d = out(P(t, la, la + ld)), sz = d * (W + 20); xm.setAttribute('width', (sz + 10).toFixed(1)); xm.setAttribute('height', (sz + 10).toFixed(1)); xm.setAttribute('y', (W + 10 - sz - 10).toFixed(1));
      const dim = H ? 1 - 0.6 * C(P(t, H.at, H.at + 0.4)) : 1;
      if (H) {
        const hx = +el.querySelector('.hv').getAttribute('x1'), hy = +el.querySelector('.hc').getAttribute('cy');
        const v = out(P(t, H.at, H.at + 0.5)), h = out(P(t, H.yAt ?? H.at + 1, (H.yAt ?? H.at + 1) + 0.5));
        el.querySelector('.hv').setAttribute('y2', (W + (hy - W) * v).toFixed(1));
        el.querySelector('.hh').setAttribute('x2', (hx - hx * h).toFixed(1));
        const c = el.querySelector('.hc'); c.style.opacity = C(P(t, H.at + 0.3, H.at + 0.45)); c.style.transform = `scale(${0.3 + 0.7 * back(P(t, H.at + 0.3, H.at + 0.7))})`;
        const r = el.querySelector('.hr'), rp = (t - H.at - 0.7) % 1.2; r.style.opacity = t > H.at + 0.7 ? (1 - rp / 1.2) * 0.8 : 0; r.style.transform = `scale(${1 + rp / 1.2 * 0.9})`;
        el.querySelector('.hlx').style.opacity = C(P(t, H.at + 0.4, H.at + 0.7));
        el.querySelector('.hly').style.opacity = C(P(t, (H.yAt ?? H.at + 1) + 0.4, (H.yAt ?? H.at + 1) + 0.7));
        if (H.note) el.querySelector('.hln').style.opacity = C(P(t, H.noteAt, H.noteAt + 0.3));
      }
      s.points.forEach((p, k) => {
        const a = t0 + k * st, kk = out(P(t, a, a + 0.3)), yd = +ls[k].getAttribute('y1'), y = +ls[k].dataset.y;
        gs[k].style.opacity = C(P(t, a, a + 0.08)) * dim;
        ls[k].setAttribute('y2', (yd + (y - yd) * kk).toFixed(1));
        cs[k].style.transform = `scale(${0.2 + 0.8 * back(P(t, a + 0.1, a + 0.4))})`;
      });
    }};
  };
})();

// Vergleich mit anderen Sportarten: Balken wachsen nacheinander, hervorgehobene Zeile (Badminton ELO) rot und pulsiert.
//   {"type":"custom","script":"custom/kalibrierung.js","name":"vergleich","kicker":"…","title":"…",
//    "rows":[["Tennis-Profis","70 %",false,"Elo, ATP"],…],"lo":50,"hi":80,"start":1.0,"step":0.5,"cap":"…","capAt":4.2,"fn":"…","dur":5.6}
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = ELO.out, C = x => ELO.clamp(x);
  window.ELO_CUSTOM['vergleich'] = function (s) {
    const lo = s.lo ?? 50, hi = s.hi ?? 80, W = 400, t0 = s.start ?? 1.0, st = s.step ?? 0.5, n = s.rows.length;
    const nums = v => String(v).replace(/[^\d,–-]/g, '').split(/[–-]/).map(x => parseFloat(x.replace(',', '.'))), px = v => (v - lo) / (hi - lo) * W;
    const dur = s.dur || t0 + n * st + 2.6, capAt = s.capAt ?? (t0 + n * st + 0.4);
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${s.kicker}</div>` : ''}
      <h2 class="bc h2 it" data-at="0.25" style="margin:16px 0 0">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0" style="margin-top:50px;display:flex;flex-direction:column;gap:30px">
        ${s.rows.map(r => { const [a, b] = nums(r[1]), hl = !!r[2];
          return `<div class="vr" style="display:grid;grid-template-columns:340px ${W}px 1fr;align-items:center;gap:22px;opacity:0">
            <div style="text-align:right;line-height:1.1"><div class="bc" style="font-size:38px;text-transform:uppercase;white-space:nowrap;color:${hl ? 'var(--accent)' : 'var(--fg)'}">${r[0]}</div>${r[3] ? `<div style="font-size:24px;color:var(--muted)">${r[3]}</div>` : ''}</div>
            <div style="position:relative;height:60px;border-radius:10px;background:var(--card)"><div class="vb" data-w="${b ? px(b) : px(a)}" style="position:absolute;top:0;bottom:0;left:0;width:0;overflow:hidden;border-radius:10px"><div style="position:absolute;top:0;bottom:0;left:0;width:${px(a)}px;background:${hl ? 'var(--accent)' : 'var(--fg)'};opacity:${hl ? 1 : .8}"></div>${b ? `<div style="position:absolute;top:0;bottom:0;left:${px(a)}px;width:${px(b) - px(a)}px;background:var(--fg);opacity:.28"></div>` : ''}</div></div>
            <div class="bc vv" style="font-size:46px;white-space:nowrap;color:${hl ? 'var(--accent)' : 'var(--fg)'};transform-origin:left center">${r[1]}</div></div>`; }).join('')}
      </div>
      ${s.cap ? `<div class="bc it" data-at="${capAt.toFixed(2)}" style="margin-top:56px;font-size:54px;text-transform:uppercase;line-height:1.02">${ELO.md(s.cap)}</div>` : ''}
      ${s.fn ? `<div class="it" data-at="${(capAt + 0.3).toFixed(2)}" style="margin-top:24px;font-size:24px;line-height:1.4;color:var(--muted-light)">${ELO.md(s.fn)}</div>` : ''}`;
    const rows = [...el.querySelectorAll('.vr')], bars = [...el.querySelectorAll('.vb')], vals = [...el.querySelectorAll('.vv')];
    return {el, dur, tick: t => {
      s.rows.forEach((r, k) => { const a = t0 + k * st, g = out(P(t, a + 0.1, a + 0.6));
        rows[k].style.opacity = C(P(t, a, a + 0.2)); bars[k].style.width = (+bars[k].dataset.w * g).toFixed(1) + 'px';
        if (r[2]) { const p = P(t, a + 0.6, a + 1.0); vals[k].style.transform = `scale(${1 + 0.18 * Math.sin(Math.PI * p)})`; }
      });
    }};
  };
})();
