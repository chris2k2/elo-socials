// Helfer fuer Hyperframes-Reels. Alles haengt nur an der Zeit der Timeline (kein Date, kein Zufall, keine Timer).
// Zeiten sind absolute Sekunden im Reel. tl = gsap.timeline({paused:true}).
window.EHF = (() => {
  const arr = s => gsap.utils.toArray(s);
  return {
    // Fortschrittsbalken bis zum Start der Schlussszene, Kreis atmet, rosa Kreis als Szenenwechsel an jedem Schnitt
    rahmen(tl, schnitte) {
      const ende = schnitte.at(-1);
      tl.to('#prog div', {scaleX: 1, duration: ende, ease: 'none'}, 0);
      tl.to('#circle', {scale: 1.06, duration: 3.5, repeat: 9, yoyo: true, ease: 'sine.inOut'}, 0);
      schnitte.forEach(t => tl.set('#wipe', {visibility: 'visible', scale: 1}, t - .24)
        .to('#wipe', {scale: 5.4, duration: .24, ease: 'power2.in'}, t - .24)
        .to('#wipe', {scale: 1, duration: .5, ease: 'power2.out'}, t + .02)
        .set('#wipe', {visibility: 'hidden'}, t + .53));
    },
    // Ueberschrift faehrt zeilenweise hoch. Nie in der ersten Szene: Frame 0 zeigt den ganzen Hook.
    zeilen(tl, sel, t) { tl.fromTo(arr(sel + ' .li'), {yPercent: 110}, {yPercent: 0, duration: .38, stagger: .07, ease: 'power3.out', immediateRender: false}, t); },
    // Element(e) erscheinen von unten
    rein(tl, sel, t, stagger = .08) { tl.fromTo(arr(sel), {opacity: 0, y: 40}, {opacity: 1, y: 0, duration: .35, stagger, ease: 'power3.out'}, t); },
    // Zahl zaehlt hoch, deutsches Format; nach = Nachkommastellen
    zaehlen(tl, sel, von, bis, t, dauer = .9, nach = 0, zusatz = '') {
      const e = document.querySelector(sel), f = x => x.toLocaleString('de-DE', {minimumFractionDigits: nach, maximumFractionDigits: nach}) + zusatz;
      let w = von; const o = {get v() { return w; }, set v(x) { w = x; e.textContent = f(x); }};
      e.textContent = f(von); tl.fromTo(o, {v: von}, {v: bis, duration: dauer, ease: 'power2.out'}, t);
    },
    // Harter Wechsel zwischen Seiten, die man anhalten und lesen soll (Listen, Tabellen): keine Animation, jedes Standbild lesbar
    seiten(tl, sel, t, takt) { const s = arr(sel); s.forEach((e, i) => { gsap.set(e, {visibility: i ? 'hidden' : 'visible'});
      if (i) tl.set(s[i - 1], {visibility: 'hidden'}, t + i * takt).set(e, {visibility: 'visible'}, t + i * takt); }); },
    // Knopf der Schlussszene: springt auf, Glanz laeuft durch, Pfeil wippt
    knopf(tl, sel, t) {
      tl.fromTo(sel, {opacity: 0, scale: .6}, {opacity: 1, scale: 1, duration: .5, ease: 'back.out(2.2)'}, t);
      tl.fromTo(sel + ' .sheen', {x: -160, skewX: -18}, {x: 960, skewX: -18, duration: .8, repeat: 1, repeatDelay: .9, ease: 'power1.inOut'}, t + .8);
      tl.to(sel + ' svg', {x: 12, duration: .3, repeat: 7, yoyo: true, ease: 'sine.inOut'}, t + .7);
    },
    // Sonder-Szene des alten Renderers (custom/*.js, vorher per <script> laden) weiterverwenden: opts = die alte Szene aus der Spec
    altszene(tl, host, name, opts, start) {
      const r = window.ELO_CUSTOM[name](opts), h = document.querySelector(host);
      Object.assign(r.el.style, {position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column'}); h.appendChild(r.el);
      r.el.querySelectorAll('.it').forEach(e => { const at = +e.dataset.at || 0;
        if (at <= 0) gsap.set(e, {opacity: 1}); else tl.fromTo(e, {opacity: 0, y: 60}, {opacity: 1, y: 0, duration: .4, ease: 'power3.out'}, start + at); });
      if (r.tick) { let w = 0; const o = {get t() { return w; }, set t(x) { w = x; r.tick(x); }}; r.tick(0); tl.fromTo(o, {t: 0}, {t: opts.dur, duration: opts.dur, ease: 'none'}, start); }
    }
  };
})();
