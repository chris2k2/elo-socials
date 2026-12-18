window.ELO_CUSTOM = window.ELO_CUSTOM || {};
// Bildfolge: echte Screenshots nacheinander (harte Wechsel mit kurzer Blende), Markierungen und Mauszeiger-Klicks.
// Einbinden: {"type":"custom","script":"custom/bildfolge.js","name":"bildfolge","dur":6,
//   "kicker":"…","title":"…","cap":"…","capAt":3.0,
//   "imgW":1290,"imgH":2796,"W":660,                       // Quellbild-Größe in px, Anzeigebreite im Reel
//   "frames":[{"src":"screens/a.png","at":0},{"src":"screens/b.png","at":1.3}],
//   "marks":[{"r":[x,y,w,h],"at":1.0,"bis":3.0,"farbe":"rot|navy","puls":true}],   // Koordinaten im Quellbild
//   "clicks":[{"x":1180,"y":2680,"at":1.0}],               // Zeiger fährt hin und klickt
//   "viewH":1080, "scroll":[{"y":2472,"at":0.9,"bis":4.4}],  // Fenster (Quell-px) und Scrollen im hohen Bild; Marken/Klicks in Bild-Koordinaten
//   "titles":[{"text":"…","at":0},{"text":"…","at":5.0}]}  // Überschrift wechselt ohne Szenenwechsel
(function () {
  const RED = '#BD2650', NAVY = '#000037', LINE = '#E4E4EC';
  const CURSOR = `<svg width="64" height="64" viewBox="0 0 24 24" style="display:block;filter:drop-shadow(0 6px 10px rgba(0,0,55,.25))"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.6 L14.6 20.3 L11.7 13.6 L18 13.3 Z" fill="#000037" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  window.ELO_CUSTOM['bildfolge'] = function (s) {
    const dur = s.dur || 6, W = s.W || 888, k = W / (s.imgW || 1290), IH = Math.round((s.imgH || 1290) * k), H = s.viewH ? Math.round(s.viewH * k) : IH;
    const scr = s.scroll || [], titles = s.titles || (s.title ? [{text: s.title, at: 0}] : []);
    const frames = s.frames || [{src: s.src, at: 0}], marks = s.marks || [], clicks = s.clicks || [];
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.esc(s.kicker)}</div>` : ''}
      ${titles.length ? `<div class="bc h2 it" data-at="0.2" style="margin:12px 0 40px;display:grid">${titles.map((x, i) => `<span class="bf-t" style="grid-area:1/1;opacity:${i ? 0 : 1}">${ELO.md(x.text)}</span>`).join('')}</div>` : ''}
      <div class="bf-box it" data-at="${s.boxAt ?? 0.4}" style="position:relative;width:${W}px;height:${H}px;margin:0 auto;border-radius:24px;overflow:hidden;border:2px solid ${LINE};box-shadow:0 30px 80px rgba(0,0,55,.12);background:#fff"><div class="bf-in" style="position:absolute;left:0;top:0;width:${W}px;height:${IH}px">
        ${frames.map((f, i) => `<img class="bf-f" src="${f.src}" style="position:absolute;left:0;top:0;width:${W}px;height:${IH}px;opacity:${i ? 0 : 1}">`).join('')}
        ${marks.map(m => { const c = m.farbe === 'navy' ? NAVY : RED; return `<div class="bf-m" style="position:absolute;left:${m.r[0] * k - 8}px;top:${m.r[1] * k - 8}px;width:${m.r[2] * k + 16}px;height:${m.r[3] * k + 16}px;border:6px solid ${c};border-radius:16px;background:${c}14;opacity:0"></div>`; }).join('')}
        <div class="bf-cur" style="position:absolute;left:0;top:0;opacity:0">${CURSOR}</div>
        <div class="bf-ring" style="position:absolute;left:0;top:0;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:6px solid ${RED};opacity:0"></div>
      </div></div>
      ${s.cap ? `<div class="cap bf-cap" style="margin-top:36px;opacity:0">${ELO.md(s.cap)}</div>` : ''}`;
    const fs = [...el.querySelectorAll('.bf-f')], ms = [...el.querySelectorAll('.bf-m')],
      cur = el.querySelector('.bf-cur'), ring = el.querySelector('.bf-ring'), cap = el.querySelector('.bf-cap'), inner = el.querySelector('.bf-in'), ts = [...el.querySelectorAll('.bf-t')];
    const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), C = x => ELO.clamp(x);
    const start = s.cursorStart || [W * 0.75, H * 0.95];
    return {el, dur, fit: titles.length ? [[el.querySelector('.h2'), 96, 60]] : [], tick: t => {
      // Scrollen: weich von Stufe zu Stufe
      let y = 0; for (const c of scr) { const q = P(t, c.at, c.bis), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; if (t >= c.at) y = y + (c.y - y) * e; }
      inner.style.transform = `translateY(${-y * k}px)`;
      ts.forEach((x, i) => { if (!i) return; const a = C(P(t, titles[i].at, titles[i].at + 0.3)); x.style.opacity = a; ts[i - 1].style.opacity = 1 - a; });
      // Bilder: jedes neue Bild blendet in 0,15 s über das vorige
      fs.forEach((f, i) => { if (i) f.style.opacity = C(P(t, frames[i].at, frames[i].at + 0.15)); });
      ms.forEach((m, i) => {
        const d = marks[i], a = out(P(t, d.at, d.at + 0.3)), z = d.bis != null ? 1 - C(P(t, d.bis, d.bis + 0.3)) : 1;
        const pu = d.puls ? 1 + 0.04 * Math.sin((t - d.at) * 7) : 1;
        m.style.opacity = a * z; m.style.transform = `scale(${(1.15 - 0.15 * a) * pu})`;
      });
      // Zeiger: fährt von Klick zu Klick
      if (clicks.length) {
        let px = start[0], py = start[1], x = px, y = py, vis = 0;
        for (const c of clicks) {
          const tx = c.x * k, ty = c.y * k, t0 = c.at - (c.move ?? 0.8);
          const m = out(P(t, t0, c.at - 0.1));
          if (t >= t0) { x = px + (tx - px) * m; y = py + (ty - py) * m - Math.sin(Math.PI * m) * 50; vis = 1; }
          px = tx; py = ty;
        }
        const last = clicks[clicks.length - 1], hide = s.cursorHide ?? last.at + 0.8;
        cur.style.opacity = vis * C(P(t, clicks[0].at - (clicks[0].move ?? 0.8), clicks[0].at - 0.6)) * (1 - C(P(t, hide, hide + 0.2)));
        const press = clicks.some(c => t > c.at && t < c.at + 0.16) ? 0.85 : 1;
        cur.style.transform = `translate(${x - 8}px,${y - 6}px) scale(${press})`;
        const hit = clicks.filter(c => t >= c.at && t < c.at + 0.5).pop();
        if (hit) { const r = P(t, hit.at, hit.at + 0.5); ring.style.left = hit.x * k + 'px'; ring.style.top = hit.y * k + 'px'; ring.style.opacity = 1 - r; ring.style.transform = `scale(${0.4 + 0.8 * r})`; }
        else ring.style.opacity = 0;
      }
      if (cap) cap.style.opacity = C(P(t, s.capAt ?? 1.6, (s.capAt ?? 1.6) + 0.3));
    }};
  };
})();
