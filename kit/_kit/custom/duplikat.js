// Szenen zum Thema Duplikate / Zahlendreher. Einbinden:
//   {"type":"custom","script":"custom/duplikat.js","name":"duplikat-tippen","dur":8}
//   {"type":"custom","script":"custom/duplikat.js","name":"duplikat-transfer","dur":6}
//   {"type":"custom","script":"custom/duplikat.js","name":"duplikat-suche","dur":6}
//   {"type":"custom","script":"custom/duplikat.js","name":"duplikat-merge","dur":6}
// Optionen: name (Spielername), richtig (ID), falsch (ID mit Zahlendreher), dreher ([richtig, falsch], z. B. ["45","54"])
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const NAVY = '#000037', RED = '#BD2650', MUTED = '#6A6A78', LINE = '#E4E4EC', CARD = '#F6F6F9', WIN = '#3C8C96';
  const D = s => ({name: s.player || 'Max Mustermann', ok: s.richtig || '01-004596', bad: s.falsch || '01-040596',
    dr: s.dreher || ['04', '40'], other: s.other || ['Erika Musterfrau', '01-052317']});
  const C = x => ELO.clamp(x), P = (t, a, b) => ELO.p(t, a, b), out = ELO.out;
  // Ziffern, die sich von der Vergleichs-ID unterscheiden, einfaerben
  const mark = (id, other, color) => [...id].map((c, i) => c !== other[i] ? `<span style="color:${color}">${c}</span>` : c).join('');
  const dpos = (a, b) => [...a].findIndex((c, i) => c !== b[i]);

  // Strichmaennchen am Laptop (sitzend), Zettel daneben
  function figureSvg() {
    return `<svg viewBox="0 0 888 760" width="888" height="760" style="display:block">
      <line x1="40" y1="700" x2="848" y2="700" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/>
      <g stroke="${NAVY}" stroke-width="10" stroke-linecap="round" fill="none">
        <circle cx="170" cy="300" r="46" fill="#fff"/>
        <line x1="170" y1="346" x2="190" y2="520"/>
        <line x1="190" y1="520" x2="300" y2="530"/><line x1="300" y1="530" x2="300" y2="690"/>
        <line id="dp-arm1" x1="178" y1="400" x2="430" y2="560"/>
        <line id="dp-arm2" x1="178" y1="410" x2="420" y2="580"/>
        <path d="M110 540 H260 M120 540 V690 M250 540 V690" stroke="${MUTED}" stroke-width="8"/>
      </g>
      <g id="dp-eyes" fill="${NAVY}"><circle cx="186" cy="292" r="6"/><circle cx="206" cy="292" r="6"/></g>
      <path d="M180 320 Q196 330 212 320" stroke="${NAVY}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g>
        <rect x="380" y="360" width="440" height="270" rx="14" fill="${NAVY}"/>
        <rect x="398" y="378" width="404" height="234" rx="6" fill="#fff"/>
        <path d="M350 640 H850 L830 668 H370 Z" fill="${MUTED}"/>
      </g>
    </svg>`;
  }

  window.ELO_CUSTOM['duplikat-tippen'] = function (s) {
    const d = D(s), dur = s.dur || 8;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      <div class="kicker it" data-at="0.1">Der Turnierveranstalter tippt ab</div>
      <div class="bc h2 it" data-at="0.2" style="margin:12px 0 28px">Wie kommt es <span class="acc">dazu?</span></div>
      <div style="position:relative;width:888px;height:760px">
        ${figureSvg()}
        <div id="dp-paper" style="position:absolute;left:30px;top:0;width:470px;padding:22px 26px;background:#fff;border:2px solid ${LINE};border-radius:12px;box-shadow:0 20px 50px rgba(0,0,55,.12);transform:rotate(-4deg);font-size:24px;line-height:1.55;color:${NAVY}">
          <div class="bc" style="font-size:26px;letter-spacing:.12em;color:${RED}">MELDUNGEN</div>
          <div>${d.other[0]} – ${d.other[1]} – Hobbyspielerin</div>
          <div><b>${d.name} – ${d.ok} – Hobbyspieler</b></div>
        </div>
        <div style="position:absolute;left:410px;top:392px;width:380px;font-family:Consolas,monospace;font-size:24px;line-height:1.6;color:${NAVY}">
          <div>${d.other[0]}<br>${d.other[1]}</div>
          <div style="margin-top:10px"><span id="dp-typed"></span><span id="dp-caret" style="color:${RED}">|</span></div>
        </div>
        <div id="dp-ring" style="position:absolute;left:${406 + dpos(d.bad, d.ok) * 13.5}px;top:500px;width:46px;height:50px;border:5px solid ${RED};border-radius:50%;opacity:0"></div>
      </div>
      <div class="bc it" data-at="5.0" style="margin-top:10px;font-size:64px">Zahlendreher: <span class="acc">${d.dr[0]} → ${d.dr[1]}</span></div>`;
    const typed = el.querySelector('#dp-typed'), caret = el.querySelector('#dp-caret'), ring = el.querySelector('#dp-ring');
    const a1 = el.querySelector('#dp-arm1'), a2 = el.querySelector('#dp-arm2');
    const full1 = d.name, full2 = d.bad;
    return {el, dur, tick: t => {
      const k = C(P(t, 1.0, 4.2)), n = Math.round(k * (full1.length + full2.length));
      const l1 = full1.slice(0, n), l2 = full2.slice(0, Math.max(0, n - full1.length));
      let html = l1 + (l2.length || n > full1.length ? '<br>' : '') + l2;
      if (l2.length === full2.length && t > 4.4) html = full1 + '<br>' + mark(full2, d.ok, RED);
      typed.innerHTML = html;
      caret.style.opacity = (Math.floor(t * 3) % 2 === 0 || (t > 1 && t < 4.2)) ? 1 : 0;
      const tap = t > 1 && t < 4.2 ? Math.sin(t * 22) * 6 : 0;
      a1.setAttribute('y2', 560 + tap); a2.setAttribute('y2', 580 - tap);
      ring.style.opacity = C(P(t, 4.4, 4.7)); ring.style.transform = `scale(${0.6 + 0.4 * ELO.back(P(t, 4.4, 4.8))})`;
    }};
  };

  window.ELO_CUSTOM['duplikat-transfer'] = function (s) {
    const d = D(s), dur = s.dur || 6;
    const lap = (inner, x) => `<div style="position:absolute;left:${x}px;top:200px;width:360px">
        <div style="background:${NAVY};border-radius:14px;padding:16px"><div style="background:#fff;border-radius:6px;height:200px;display:flex;align-items:center;justify-content:center">${inner}</div></div>
        <div style="height:24px;margin:0 -24px;background:${MUTED};border-radius:0 0 18px 18px"></div></div>`;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      <div class="kicker it" data-at="0.1">Dann geht es zu Badminton ELO</div>
      <div class="bc h2 it" data-at="0.2" style="margin:12px 0 28px">Mit dem <span class="acc">Tippfehler</span></div>
      <div style="position:relative;width:888px;height:520px">
        ${lap(`<div class="bc" style="font-size:34px;color:${MUTED}">Turnier</div>`, 0)}
        ${lap(`<img src="assets/logo.png" style="width:110px;height:110px">`, 528)}
        <div id="dp-pk" style="position:absolute;left:60px;top:40px;padding:14px 20px;background:#fff;border:3px solid ${RED};border-radius:12px;font-size:26px;font-weight:700;color:${NAVY};white-space:nowrap;box-shadow:0 14px 40px rgba(0,0,55,.15)">${d.name}<br><span style="font-family:Consolas,monospace">${mark(d.bad, d.ok, RED)}</span></div>
      </div>`;
    const pk = el.querySelector('#dp-pk');
    return {el, dur, tick: t => {
      const k = out(P(t, 1.0, 3.2));
      const x = 40 + 520 * k, y = 40 - 120 * Math.sin(Math.PI * k);
      pk.style.transform = `translate(${x}px, ${y}px)`; pk.style.opacity = C(P(t, 0.6, 0.9));
    }};
  };

  // Echte Suche (Screenshot), darunter die beiden IDs: Zeile 1 = richtige ID, Zeile 2 = ID vom Turnierveranstalter.
  // Optionen: src (Screenshot), rows ([y1, y2] Zeilenmitte in Prozent der Bildhoehe)
  window.ELO_CUSTOM['duplikat-suche'] = function (s) {
    const d = D(s), dur = s.dur || 6, rows = s.rows || [70.5, 87.5];
    const W = 888, H = Math.round(W * (s.ratio || 879 / 1218));
    const y1 = H * rows[0] / 100, y2 = H * rows[1] / 100, L1 = H + 60, L2 = H + 170;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      <div class="kicker it" data-at="0.1">Suche „${d.name}“</div>
      <div class="bc h2 it" data-at="0.2" style="margin:12px 0 36px">Plötzlich gibt es dich <span class="acc">zweimal</span></div>
      <div style="position:relative;width:${W}px;height:${L2 + 90}px">
        <img class="it" data-at="0.5" src="${s.src || 'screens/duplikat-suche-echt.png'}" style="position:absolute;left:0;top:0;width:${W}px;border-radius:20px;border:2px solid ${LINE};box-shadow:0 30px 80px rgba(0,0,55,.10)">
        <div class="dp-l1" style="position:absolute;left:0;top:${L1 - 20}px;padding:14px 22px;background:#fff;border:3px solid ${WIN};border-radius:14px;font-size:30px;font-weight:700;color:${NAVY};opacity:0">
          <span style="font-family:Consolas,monospace">${mark(d.ok, d.bad, WIN)}</span> · richtige ID (mit Verein)</div>
        <div class="dp-l2" style="position:absolute;left:0;top:${L2 - 40}px;padding:14px 22px;background:#fff;border:3px solid ${RED};border-radius:14px;font-size:30px;font-weight:700;color:${NAVY};opacity:0">
          <span style="font-family:Consolas,monospace">${mark(d.bad, d.ok, RED)}</span> · vom Turnierveranstalter (ohne Verein)</div>
      </div>`;
    const parts = [[el.querySelector('.dp-l1'), 1.4], [el.querySelector('.dp-l2'), 2.6]];
    return {el, dur, tick: t => {
      parts.forEach(([lab, a]) => {
        const k = out(P(t, a, a + 0.4)); lab.style.opacity = k; lab.style.transform = `translateY(${(1 - k) * 30}px)`;
      });
    }};
  };

  window.ELO_CUSTOM['duplikat-merge'] = function (s) {
    const d = D(s), dur = s.dur || 6;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      <div class="it" data-at="0.1"><span class="pill bc" style="font-size:36px">Neu</span></div>
      <div class="bc h2 it" data-at="0.25" style="margin:24px 0 40px">Erkennung von <span class="acc">Zahlendrehern</span></div>
      <div style="position:relative;height:300px">
        <div id="dp-a" class="card" style="position:absolute;left:0;right:0;top:0;padding:26px 36px;display:flex;justify-content:space-between;font-size:40px;font-weight:700"><span style="color:${RED}">${d.name}</span><span style="font-family:Consolas,monospace">${d.ok}</span></div>
        <div id="dp-b" class="card" style="position:absolute;left:0;right:0;top:150px;padding:26px 36px;display:flex;justify-content:space-between;font-size:40px;font-weight:700"><span style="color:${RED}">${d.name}</span><span id="dp-bid" style="font-family:Consolas,monospace">${mark(d.bad, d.ok, RED)}</span></div>
      </div>
      <div class="bc it" data-at="3.4" style="font-size:60px;color:${WIN}">✓ Automatisch zusammengeführt</div>
      <div class="cap it" data-at="3.9" style="margin-top:20px">Alle Spiele zählen wieder für <b>ein</b> Profil.</div>`;
    const b = el.querySelector('#dp-b'), bid = el.querySelector('#dp-bid');
    return {el, dur, tick: t => {
      if (t > 1.4) bid.innerHTML = mark(d.ok, d.bad, WIN);
      const k = out(P(t, 2.2, 3.0));
      b.style.transform = `translateY(${-150 * k}px)`; b.style.opacity = 1 - C(P(t, 2.8, 3.1));
      b.style.boxShadow = 'none';
    }};
  };
})();
