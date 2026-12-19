// POV-Sketch "Mannschaftsmeldung ohne ELO": Gruppenchat -> Browser (badminton-elo.de) -> zurueck in den Chat.
// Einbinden:
//   {"type":"custom","script":"custom/pov-chat.js","name":"pov-hook","dur":2.0, "lines":["POV:","Mannschafts-","meldung","*ohne* ELO"]}
//   {"type":"custom","script":"custom/pov-chat.js","name":"pov-handy","dur":28.5, "t0":2.0, ...}
// Alle Zeiten in "pov-handy" sind ABSOLUTE Reel-Zeiten (t0 = Start der Szene im Reel), damit sie direkt zu
// Sprechtext und sfx passen. Neutrales ELO-Design: Navy, ein Rot, keine Messenger-/Apple-Logos. Emojis nur im Chat.
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const NAVY = '#000037', RED = '#BD2650', LINE = '#E4E4EC', MUTED = '#6B6B85', BG = '#F3F3F8';
  const P = (t, a, b) => ELO.clamp((t - a) / (b - a)), out = ELO.out, esc = ELO.esc;
  const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const K = 888 / 430;   // Handy-Pixel (430 CSS-Breite) -> Szenen-Pixel

  // ---------------------------------------------------------------- Hook
  window.ELO_CUSTOM['pov-hook'] = function (s) {
    const lines = s.lines || ['POV:', 'Mannschafts-', 'meldung', '*ohne* ELO'];
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `<h1 class="bc" style="margin:0;font-size:${s.size || 150}px;line-height:.95;text-transform:uppercase">${lines.map(l => ELO.md(l)).join('<br>')}</h1>`;
    return {el, dur: s.dur || 2.0, tick: () => {}};
  };

  // ---------------------------------------------------------------- Bausteine
  const ICON = {
    back: '<path d="M15 4l-8 8 8 8"/>', fwd: '<path d="M9 4l8 8-8 8"/>',
    share: '<path d="M12 3v12"/><path d="M7.5 7.5L12 3l4.5 4.5"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    tabs: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 4V2.5M16 4V2.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    file: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    dots: '<path d="M12 5h.01M12 12h.01M12 19h.01"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    clip: '<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>'
  };
  const DOOD = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="130" height="130" viewBox="0 0 130 130" fill="none" stroke="#E3DCD1" stroke-width="2" stroke-linecap="round"><circle cx="20" cy="22" r="9"/><path d="M70 14l8 8-8 8-8-8z"/><path d="M105 60c6-8 14 0 8 6l-8 8-8-8c-6-6 2-14 8-6z"/><path d="M15 85l14 0M22 78v14"/><path d="M60 95a12 12 0 0 1 20 0"/><path d="M100 110l12-6"/><circle cx="45" cy="55" r="4"/></svg>');
  const svg = (k, sz, c, w) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${c || NAVY}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

  // WhatsApp-Look (auf Chris' Wunsch, ohne Logo): Gruen-Header, beiger Hintergrund, gruene eigene Bubbles mit Zipfel
  const WA = {head: '#008069', bg: '#EFEAE2', me: '#D9FDD3', txt: '#111B21', time: '#667781', tick: '#53BDEB', green: '#00A884', line: '#E9EDEF'};
  const NAMEC = {Tim: '#C2185B', Andi: '#1E88E5', Michi: '#7B1FA2', Jens: '#E65100', Olli: '#00897B', Kathi: '#D81B60', Basti: '#3949AB', Uwe: '#6D4C41', Nina: '#8E24AA', Markus: '#2E7D32', Sabine: '#AD1457', Lena: '#00838F', Steffi: '#EF6C00', Julia: '#5E35B1'};
  const TICK = `<svg width="30" height="20" viewBox="0 0 18 12" fill="none" stroke="${WA.tick}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="margin-left:4px;vertical-align:-2px"><path d="M1 6.5l3 3 6.5-7.5"/><path d="M7 9.5l1 0.5 6.5-8"/></svg>`;
  let clock = 0;
  function bubble(m) {
    const me = !!m.me, tm = m.time || '19:' + String(31 + Math.min(28, Math.floor((clock++) / 3))).padStart(2, '0');
    const name = !me && m.who ? `<div style="font-weight:700;font-size:27px;color:${NAMEC[m.who] || '#1E88E5'};margin-bottom:2px">${esc(m.who)}</div>` : '';
    const stamp = `<span style="float:right;margin:14px 0 -6px 18px;font-size:22px;color:${WA.time};white-space:nowrap">${tm}${me ? TICK : ''}</span>`;
    let inner = '';
    if (m.kind === 'file') {
      const rows = (m.rows || []).map((r, i) => `<div style="display:flex;gap:22px;padding:9px 18px;border-top:2px solid ${WA.line};font-size:29px;color:${WA.txt}"><span style="width:30px;font-weight:700">${i + 1}</span><span>${esc(r)}</span></div>`).join('');
      inner = `<div style="background:#fff;border-radius:14px;overflow:hidden;width:560px;margin-bottom:10px">
          <div style="-webkit-mask-image:linear-gradient(#000 65%,transparent);mask-image:linear-gradient(#000 65%,transparent)">${rows}</div>
          <div style="display:flex;align-items:center;gap:16px;padding:16px 18px;background:#F0F2F5;font-weight:600;font-size:27px;color:${WA.txt}">${svg('file', 40, '#1E7B45', 1.8)}<div>${esc(m.file)}<div style="font-weight:400;font-size:22px;color:${WA.time}">1 Seite · XLSX · 9 KB</div></div></div>
        </div>${m.text ? `<span>${esc(m.text)}</span>` : ''}`;
    } else if (m.kind === 'link') {
      inner = `<div style="background:rgba(0,0,0,.05);border-radius:14px;overflow:hidden;width:600px;color:${WA.txt};margin-bottom:10px">
          <div style="height:180px;background:#fff url(${m.img}) top center/100% auto no-repeat"></div>
          <div style="padding:14px 18px"><div style="font-weight:700;font-size:28px">${esc(m.title)}</div><div style="font-size:24px;color:${WA.time};margin-top:2px">${esc(m.host || 'badminton-elo.de')}</div></div>
        </div><span style="color:#027EB5">${esc(m.url)}</span>`;
    } else if (m.kind === 'video') {
      // Katzen-Video (eigene Illustration): Katze mit Schlaeger und Federball, Play-Knopf, Laenge
      inner = `<div style="position:relative;background:#CFE8E0;border-radius:14px;overflow:hidden;width:600px;height:340px;margin-bottom:10px">
          <svg width="600" height="340" viewBox="0 0 600 340" fill="none" stroke="#2B2B3F" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="0" y="262" width="600" height="78" fill="#B9D9CE" stroke="none"/><path d="M0 262H600" stroke="#fff" stroke-width="4"/>
            <path d="M150 262c-14-60 8-110 70-110s84 50 70 110z" fill="#F1A24A"/>
            <circle cx="222" cy="112" r="52" fill="#F1A24A"/><path d="M178 80l-6-46 38 26M266 80l6-46-38 26" fill="#F1A24A"/>
            <circle cx="205" cy="108" r="6" fill="#2B2B3F" stroke="none"/><circle cx="240" cy="108" r="6" fill="#2B2B3F" stroke="none"/>
            <path d="M216 124l6 6 6-6M222 130v8"/><path d="M190 128l-30 4M190 138l-28 10M254 128l30 4M254 138l28 10"/>
            <path d="M150 250c-50 10-60-30-30-40" />
            <path d="M270 190l70-70" stroke-width="7"/><ellipse cx="372" cy="90" rx="38" ry="52" transform="rotate(40 372 90)" fill="#fff" fill-opacity=".55"/>
            <path d="M350 112l44-44M362 126l44-44M342 98l44-44" stroke-width="2.5"/>
            <path d="M470 150l24-24" stroke-width="5"/><circle cx="500" cy="120" r="12" fill="#fff"/><path d="M470 150l-14 6 6-14z" fill="#fff"/>
          </svg>
          <div style="position:absolute;left:50%;top:50%;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center"><svg width="52" height="52" viewBox="0 0 24 24" fill="#fff"><path d="M8 5l12 7-12 7z"/></svg></div>
          <div style="position:absolute;left:14px;bottom:12px;background:rgba(0,0,0,.5);color:#fff;font-family:var(--body);font-size:24px;padding:2px 12px;border-radius:8px">${esc(m.len || '0:08')}</div>
        </div>${m.text ? `<span>${esc(m.text)}</span>` : ''}`;
    } else inner = `<span${m.big ? ' style="font-size:60px;line-height:1.1"' : ''}>${esc(m.text)}</span>`;
    const tail = me
      ? `<svg width="22" height="26" viewBox="0 0 8 13" style="position:absolute;right:-16px;top:0"><path d="M0 0h8L0 13z" fill="${WA.me}"/></svg>`
      : `<svg width="22" height="26" viewBox="0 0 8 13" style="position:absolute;left:-16px;top:0"><path d="M8 0H0l8 13z" fill="#fff"/></svg>`;
    const react = m.reacts ? `<div class="pv-r" style="position:absolute;${me ? 'right:26px' : 'left:26px'};bottom:-40px;background:#fff;border-radius:30px;padding:4px 16px;font-size:30px;box-shadow:0 2px 6px rgba(0,0,0,.18);white-space:nowrap;opacity:0;color:${WA.txt}"></div>` : '';
    return `<div class="pv-m" data-at="${m.at}" data-me="${me ? 1 : 0}" ${m.reacts ? `data-r='${JSON.stringify(m.reacts)}'` : ''} style="display:none;position:relative;align-self:${me ? 'flex-end' : 'flex-start'};max-width:${m.kind ? 660 : 620}px;margin:${me ? '0 14px 0 0' : '0 0 0 14px'};${m.reacts ? 'margin-bottom:34px;' : ''}
      background:${me ? WA.me : '#fff'};color:${WA.txt};border-radius:${me ? '18px 0 18px 18px' : '0 18px 18px 18px'};box-shadow:0 1px 1.5px rgba(11,20,26,.13);
      padding:12px 18px 12px;font-family:var(--body);font-size:33px;line-height:1.3;transform-origin:${me ? 'right' : 'left'} top">${tail}${name}${inner}${stamp}${react}</div>`;
  }

  // ---------------------------------------------------------------- Handy
  window.ELO_CUSTOM['pov-handy'] = function (s) {
    const T0 = s.t0 ?? 2.0, dur = s.dur || 28.5, W = 888, H = 1200, HEAD = 112, FOOT = 104;
    const VH = H - HEAD - FOOT;                       // sichtbare Hoehe Chat/Webseite
    const msgs = s.chat || [];
    const fl = s.flut || {};                          // {from, to, count, texts:[[wer,text]], names:[...]}
    // Nachrichtenflut: count Nachrichten, Abstaende werden geometrisch kuerzer
    const flood = [];
    if (fl.from != null) {
      const n = fl.count || 47, g0 = fl.g0 || 0.45, span = fl.to - fl.from;
      let r = 0.85; for (let k = 0; k < 40; k++) { const sum = g0 * (1 - Math.pow(r, n - 1)) / (1 - r); r += (sum > span ? -1 : 1) * 0.002; }
      let tt = fl.from;
      for (let i = 0; i < n; i++) {
        const [who, text] = fl.texts[i % fl.texts.length];
        flood.push({who: i < fl.texts.length ? who : fl.names[i % fl.names.length], text, at: +tt.toFixed(3), fill: i >= fl.texts.length});
        tt += g0 * Math.pow(r, i);
      }
    }
    const all = [...msgs.filter(m => m.at < (fl.from ?? 1e9)), ...flood, ...msgs.filter(m => m.at >= (fl.from ?? 1e9))];
    const tb = s.tabs || {}, url = s.url || 'badminton-elo.de', club = s.club || 'BC Musterhausen';
    const st = s.start || {}, cv = s.verein || {};
    const el = document.createElement('div'); el.className = 'scene';
    el.innerHTML = `
    <div class="pv-ph" style="position:relative;width:${W}px;height:${H}px;border-radius:48px;border:3px solid ${LINE};overflow:hidden;background:#fff;box-shadow:0 30px 80px rgba(0,0,55,.10)">
      <!-- Chat -->
      <div class="pv-chat" style="position:absolute;inset:0;background:${WA.bg} url('data:image/svg+xml;utf8,${DOOD}') 0 0/260px 260px">
        <div style="position:absolute;left:0;right:0;top:0;height:${HEAD}px;background:${WA.head};display:flex;align-items:center;gap:18px;padding:0 24px;z-index:3;color:#fff">
          ${svg('back', 42, '#fff', 2.4)}
          <div style="width:72px;height:72px;border-radius:50%;background:#DFE5E7;color:${NAVY};display:flex;align-items:center;justify-content:center;font-family:var(--display);font-weight:700;font-size:28px">${esc(s.kuerzel || 'BC')}</div>
          <div style="font-family:var(--body);flex:1"><div style="font-weight:600;font-size:33px">${esc(s.gruppe || 'BC Musterhausen')}</div><div style="font-size:23px;opacity:.85">${esc(s.mitglieder || 'Andi, Michi, Tim, du und 9 weitere')}</div></div>
          ${svg('video', 44, '#fff', 2)}${svg('phone', 40, '#fff', 2)}${svg('dots', 40, '#fff', 3)}
        </div>
        <div class="pv-area" style="position:absolute;left:0;right:0;top:${HEAD}px;bottom:${FOOT}px;overflow:hidden">
          <div class="pv-stack" style="position:absolute;left:0;right:0;bottom:0;padding:24px 28px;display:flex;flex-direction:column;gap:16px">${all.map(bubble).join('')}</div>
        </div>
        <div class="pv-new" style="position:absolute;left:50%;top:${HEAD + 22}px;transform:translateX(-50%);background:#fff;color:${WA.green};font-family:var(--body);font-weight:700;font-size:28px;padding:10px 26px;border-radius:40px;opacity:0;z-index:4;box-shadow:0 2px 8px rgba(0,0,0,.2);white-space:nowrap"><span class="pv-n">0</span> ungelesene Nachrichten</div>
        <div style="position:absolute;left:0;right:0;bottom:0;height:${FOOT}px;display:flex;align-items:center;gap:14px;padding:0 16px">
          <div style="flex:1;height:78px;border-radius:40px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.12);display:flex;align-items:center;gap:18px;padding:0 24px;font-family:var(--body);font-size:30px;color:${WA.time}">${svg('smile', 40, WA.time)}<span style="flex:1">Nachricht</span>${svg('clip', 38, WA.time)}${svg('cam', 40, WA.time)}</div>
          <div style="width:78px;height:78px;border-radius:50%;background:${WA.green};display:flex;align-items:center;justify-content:center">${svg('mic', 40, '#fff')}</div>
        </div>
      </div>
      <!-- Browser -->
      <div class="pv-web" style="position:absolute;inset:0;background:#fff;transform:translateX(100%)">
        <div style="position:absolute;left:0;right:0;top:0;height:${HEAD}px;background:${BG};border-bottom:2px solid ${LINE};display:flex;align-items:center;padding:0 24px;z-index:3">
          <div style="flex:1;height:70px;border-radius:20px;background:#fff;border:2px solid ${LINE};display:flex;align-items:center;gap:14px;padding:0 22px;font-family:var(--body);font-size:31px;color:${NAVY}">
            ${svg('lock', 30, MUTED)}<span class="pv-url"></span><span class="pv-caret" style="display:inline-block;width:3px;height:36px;background:${RED}"></span>
          </div>
        </div>
        <div class="pv-load" style="position:absolute;left:0;top:${HEAD - 4}px;height:6px;width:0;background:${RED};z-index:4"></div>
        <div class="pv-view" style="position:absolute;left:0;right:0;top:${HEAD}px;height:${VH}px;overflow:hidden">
          <div class="pv-start" style="position:absolute;left:0;top:0;width:${W}px;opacity:0">
            <img src="${st.src}" style="display:block;width:${W}px">
            <div class="pv-q" style="position:absolute;left:${(st.field || [62, 592])[0] * K}px;top:${(st.field || [62, 592])[1] * K}px;width:${(st.fieldW || 330) * K}px;height:${32 * K}px;background:#fff;display:flex;align-items:center;font-family:var(--body);font-size:${17 * K}px;color:${NAVY};opacity:0"><span class="pv-qt"></span><span style="display:inline-block;width:3px;height:${20 * K}px;background:${RED};margin-left:2px"></span></div>
          </div>
          <div class="pv-club" style="position:absolute;left:0;top:0;width:${W}px;opacity:0">
            <img src="${cv.src}" style="display:block;width:${W}px">
            <div class="pv-hl" style="position:absolute;left:${16 * K}px;top:${((cv.row1 || 1042) - 28) * K}px;width:${(430 - 32) * K}px;height:${56 * K}px;border:5px solid ${RED};border-radius:18px;opacity:0;box-sizing:border-box"></div>
          </div>
          <div class="pv-bsp" style="position:absolute;right:20px;top:20px;background:${NAVY};color:#fff;font-family:var(--body);font-weight:700;font-size:24px;padding:6px 16px;border-radius:12px;opacity:0;z-index:5">Beispieldaten</div>
        </div>
        <div style="position:absolute;left:0;right:0;bottom:0;height:${FOOT}px;background:${BG};border-top:2px solid ${LINE};display:flex;align-items:center;justify-content:space-around;z-index:3">
          ${svg('back', 44, MUTED)}${svg('fwd', 44, '#C5C5D3')}<span class="pv-shbtn">${svg('share', 48, NAVY)}</span>${svg('book', 44, MUTED)}${svg('tabs', 44, MUTED)}
        </div>
        <div class="pv-dim" style="position:absolute;inset:0;background:rgba(0,0,55,.35);opacity:0;z-index:5"></div>
        <div class="pv-sheet" style="position:absolute;left:0;right:0;bottom:0;height:470px;background:#fff;border-radius:40px 40px 0 0;z-index:6;transform:translateY(100%);font-family:var(--body);color:${NAVY};padding:22px 40px">
          <div style="width:90px;height:10px;border-radius:5px;background:${LINE};margin:0 auto 26px"></div>
          <div style="font-weight:700;font-size:32px">Teilen</div>
          <div style="font-size:25px;color:${MUTED};margin-top:4px">${esc(url)}/clubs/…</div>
          <div style="display:flex;gap:44px;margin-top:40px">
            ${(s.ziele || [s.gruppe || 'BC Musterhausen', 'Familie', 'Doppelpartner', 'Mama']).map((z, i) => `<div class="pv-z" style="display:flex;flex-direction:column;align-items:center;gap:12px;width:150px">
              <div style="width:120px;height:120px;border-radius:50%;background:${i ? '#E9E9F1' : '#DFE5E7'};color:${NAVY};display:flex;align-items:center;justify-content:center;font-family:var(--display);font-weight:700;font-size:40px">${i ? esc(z.slice(0, 1)) : esc(s.kuerzel || 'BC')}</div>
              <div style="font-size:25px;text-align:center;line-height:1.15">${esc(z)}</div></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="pv-pov" style="position:absolute;left:0;right:0;top:${s.povTop ?? 250}px;z-index:10;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none">
        ${(s.pov || ['POV:', 'Mannschaftsmeldung', '*ohne* ELO']).map(l => `<div class="bc" style="background:#fff;border-radius:18px;padding:6px 26px;font-size:${s.povSize || 92}px;line-height:1.05;text-transform:uppercase;box-shadow:0 8px 30px rgba(0,0,55,.18)">${ELO.md(l)}</div>`).join('')}
      </div>
      <div class="pv-tap" style="position:absolute;left:0;top:0;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;background:rgba(0,0,55,.18);border:4px solid rgba(0,0,55,.35);opacity:0;z-index:9"></div>
      <div class="pv-swipe" style="position:absolute;left:0;top:0;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:rgba(0,0,55,.16);border:4px solid rgba(0,0,55,.3);opacity:0;z-index:9"></div>
    </div>`;

    const $ = q => el.querySelector(q);
    const chat = $('.pv-chat'), web = $('.pv-web'), ms = [...el.querySelectorAll('.pv-m')], area = $('.pv-stack');
    const pill = $('.pv-new'), pn = $('.pv-n'), urlEl = $('.pv-url'), caret = $('.pv-caret'), load = $('.pv-load');
    const start = $('.pv-start'), clubEl = $('.pv-club'), q = $('.pv-q'), qt = $('.pv-qt'), hl = $('.pv-hl'), bsp = $('.pv-bsp');
    const dim = $('.pv-dim'), sheet = $('.pv-sheet'), tap = $('.pv-tap'), swipe = $('.pv-swipe'), zs = [...el.querySelectorAll('.pv-z')];
    const nFlood = flood.length;
    const taps = s.taps || [];   // [[t, x, y]] in Szenen-Pixeln (Handy-Rahmen)

    return {el, dur, tick: u => {
      const t = u + T0;
      // Nachrichten
      for (const m of ms) {
        const a = t - +m.dataset.at;
        if (a < 0) { m.style.display = 'none'; continue; }
        m.style.display = 'block';
        const k = out(P(a, 0, 0.22)), dx = (m.dataset.me === '1' ? 1 : -1) * (1 - k) * 70;
        m.style.opacity = k; m.style.transform = `translateX(${dx}px) scale(${0.94 + 0.06 * k})`;
        if (m.dataset.r) {   // Reaktionen [[t, emoji], ...] unter der Bubble
          const rs = JSON.parse(m.dataset.r).filter(r => r[0] <= t), pill = m.querySelector('.pv-r');
          if (rs.length) {
            const em = [...new Set(rs.map(r => r[1]))].join(''), last = rs[rs.length - 1][0];
            pill.textContent = em + (rs.length > 1 ? ' ' + rs.length : '');
            pill.style.opacity = 1; pill.style.transform = `scale(${1 + 0.25 * Math.sin(Math.PI * P(t, last, last + 0.25))})`;
          } else pill.style.opacity = 0;
        }
      }
      const pv = el.querySelector('.pv-pov'), pb = s.povBis ?? 2.0;
      pv.style.opacity = 1 - P(t, pb, pb + 0.25);
      // Flut: Zaehler + Unschaerfe, bei fl.stop schlagartig Ruhe
      if (fl.from != null) {
        const seen = flood.filter(f => f.at <= t).length;
        pn.textContent = seen;
        pill.style.opacity = t >= fl.from && t < fl.stop ? 1 : (t >= fl.stop ? 1 - P(t, fl.stop, fl.stop + 0.15) : 0);
        const b = t < fl.stop ? 7 * P(t, fl.blurFrom || 14.6, fl.to) : 7 * (1 - P(t, fl.stop, fl.stop + 0.12));
        area.style.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : 'none';
      }
      // Wisch Chat -> Browser und zurueck
      const sw = s.swipe || [18.0, 19.0], bk = s.zurueck || [25.7, 26.1];
      const go = ease(P(t, sw[0] + 0.2, sw[1])), ret = ease(P(t, bk[0], bk[1]));
      const x = go * (1 - ret);
      chat.style.transform = `translateX(${-x * 100}%)`; web.style.transform = `translateX(${(1 - x) * 100}%)`;
      const sp = P(t, sw[0], sw[0] + 0.6);
      swipe.style.opacity = sp > 0 && sp < 1 ? Math.sin(Math.PI * sp) : 0;
      swipe.style.left = (W - 110 - sp * 600) + 'px'; swipe.style.top = (H - 260) + 'px';
      // Adresszeile tippen
      const ut = tb.url || [19.05, 19.85], nU = Math.round(url.length * P(t, ut[0], ut[1]));
      urlEl.textContent = url.slice(0, nU);
      caret.style.opacity = t < ut[1] + 0.15 && Math.floor(t * 3) % 2 === 0 || (t >= ut[0] && t < ut[1]) ? 1 : 0;
      if (t > ut[1] + 0.15) caret.style.opacity = 0;
      const ld = P(t, ut[1] + 0.05, ut[1] + 0.35), ld2 = P(t, tb.go + 0.05, tb.go + 0.3);
      load.style.width = (ld > 0 && ld < 1 ? ld : ld2 > 0 && ld2 < 1 ? ld2 : 0) * W + 'px';
      // Startseite, Suche
      start.style.opacity = P(t, ut[1] + 0.2, ut[1] + 0.4) * (1 - P(t, tb.go + 0.1, tb.go + 0.25));
      start.style.transform = `translateY(${-(st.offset || 270) * K}px)`;
      const ct = tb.club || [20.55, 21.15], nC = Math.round(club.length * P(t, ct[0], ct[1]));
      q.style.opacity = t >= ct[0] - 0.1 ? 1 : 0; qt.textContent = club.slice(0, nC);
      // Vereinsseite, Scroll zur Rangliste, Platz 1 markieren
      clubEl.style.opacity = P(t, tb.go + 0.15, tb.go + 0.3);
      const sc = tb.scroll || [21.65, 23.0], off = (cv.scrollTo || 905) * K * ease(P(t, sc[0], sc[1]));
      clubEl.style.transform = `translateY(${-off}px)`;
      hl.style.opacity = P(t, tb.hl || 23.2, (tb.hl || 23.2) + 0.25);
      bsp.style.opacity = P(t, tb.go + 0.15, tb.go + 0.3);
      // Teilen-Blatt
      const sh = tb.sheet || 24.8, shOut = bk[0];
      const sk = out(P(t, sh, sh + 0.28)) * (1 - P(t, shOut - 0.05, shOut + 0.15));
      sheet.style.transform = `translateY(${(1 - sk) * 100}%)`; dim.style.opacity = sk;
      zs[0].style.transform = `scale(${t > (tb.ziel || 25.45) && t < (tb.ziel || 25.45) + 0.2 ? 0.9 : 1})`;
      // Tipp-Kreise
      tap.style.opacity = 0;
      for (const [tt, tx, ty] of taps) {
        const k = P(t, tt - 0.15, tt + 0.35);
        if (k > 0 && k < 1) { tap.style.opacity = Math.sin(Math.PI * k); tap.style.left = tx + 'px'; tap.style.top = ty + 'px'; tap.style.transform = `scale(${0.7 + 0.5 * k})`; }
      }
    }};
  };
})();
