// Szene "heimvorteil-comic": Strichmaennchen im Auswaertsspiel – Licht blendet, Ausfallschritt, Ausrutscher,
// Anzeigetafel 21-10 21-10, trauriges Gesicht. Einbinden in einer Spec:
//   {"type":"custom","script":"custom/heimvorteil-comic.js","name":"heimvorteil-comic","dur":8.5}
// Optionen: kicker (Text oben im Bild), score: [[21,10],[21,10]]
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
window.ELO_CUSTOM['heimvorteil-comic'] = function (s) {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 888, H = 1150, dur = s.dur || 8.5;
  const navy = '#000037', red = '#BD2650', white = '#FFFFFF';
  const score = s.score || [[21, 10], [21, 10]];
  const el = document.createElement('div');
  el.className = 'scene center';
  el.innerHTML = `
  <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;border-radius:28px;overflow:hidden">
    <defs>
      <radialGradient id="hv-glare" cx="50%" cy="12%" r="95%">
        <stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/>
        <stop offset="0.55" stop-color="#FFF9E8" stop-opacity="0.9"/>
        <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="${navy}"/>
    <rect id="hv-lit" x="0" y="0" width="${W}" height="${H}" fill="#1B1B5A" opacity="0"/>
    <g id="hv-court" stroke="${white}" stroke-opacity="0.28" stroke-width="4" fill="none">
      <polygon points="40,1150 848,1150 712,690 176,690" fill="#0B0B47" stroke-opacity="0.35"/>
      <line x1="108" y1="920" x2="780" y2="920"/>
      <line x1="444" y1="690" x2="444" y2="1150"/>
      <line x1="150" y1="770" x2="738" y2="770" stroke-opacity="0.5"/>
    </g>
    <g id="hv-net">
      <line x1="160" y1="770" x2="160" y2="660" stroke="${white}" stroke-opacity="0.6" stroke-width="6"/>
      <line x1="728" y1="770" x2="728" y2="660" stroke="${white}" stroke-opacity="0.6" stroke-width="6"/>
      <rect x="160" y="664" width="568" height="44" fill="${white}" fill-opacity="0.08" stroke="${white}" stroke-opacity="0.55" stroke-width="3"/>
      <line x1="160" y1="666" x2="728" y2="666" stroke="${white}" stroke-width="6"/>
    </g>
    <g id="hv-lamp">
      <line x1="444" y1="0" x2="444" y2="70" stroke="${white}" stroke-opacity="0.5" stroke-width="4"/>
      <path d="M394 70 H494 L524 120 H364 Z" fill="#2A2A5C" stroke="${white}" stroke-opacity="0.5" stroke-width="3"/>
      <ellipse id="hv-bulb" cx="444" cy="122" rx="62" ry="14" fill="#55557A"/>
    </g>
    <text id="hv-kicker" x="48" y="72" font-family="Barlow Semi Condensed" font-weight="600" font-size="30" letter-spacing="4" fill="${white}" fill-opacity="0.7">${(s.kicker || 'AUSWÄRTSSPIEL').toUpperCase()}</text>
    <g id="hv-fig" stroke="${white}" stroke-width="10" stroke-linecap="round" fill="none">
      <line id="hv-body"/><line id="hv-armL"/><line id="hv-armR"/><line id="hv-legL"/><line id="hv-legR"/>
      <line id="hv-grip" stroke="${red}" stroke-width="7"/>
      <ellipse id="hv-racket" rx="34" ry="46" stroke="${red}" stroke-width="7"/>
      <g id="hv-head">
        <circle r="38" fill="${navy}"/>
        <g id="hv-eyes-open" fill="${white}" stroke="none"><circle cx="-13" cy="-6" r="5"/><circle cx="13" cy="-6" r="5"/></g>
        <g id="hv-eyes-squint" stroke-width="5"><path d="M-21 -12 L-9 -6 L-21 0"/><path d="M21 -12 L9 -6 L21 0"/></g>
        <path id="hv-mouth" stroke-width="5"/>
        <path id="hv-tear" d="M20 4 q6 10 0 14 q-6 -4 0 -14 Z" fill="#7FB8FF" stroke="none"/>
      </g>
    </g>
    <g id="hv-motion" stroke="${white}" stroke-width="6" stroke-linecap="round" opacity="0">
      <line x1="0" y1="0" x2="-90" y2="0"/><line x1="-10" y1="-26" x2="-80" y2="-26"/><line x1="-10" y1="26" x2="-80" y2="26"/>
    </g>
    <text id="hv-boom" font-family="Barlow Semi Condensed" font-weight="700" font-size="92" fill="${red}" stroke="${white}" stroke-width="3" paint-order="stroke" text-anchor="middle" opacity="0">RUTSCH!</text>
    <rect id="hv-glow" x="0" y="0" width="${W}" height="${H}" fill="url(#hv-glare)" opacity="0"/>
    <g id="hv-board" opacity="0">
      <rect x="214" y="170" width="460" height="230" rx="18" fill="#0E0E4C" stroke="${white}" stroke-opacity="0.6" stroke-width="4"/>
      <g font-family="Barlow Semi Condensed" font-weight="700" fill="${white}">
        <text x="250" y="262" font-size="34" letter-spacing="3" fill-opacity="0.75">HEIM</text>
        <text x="250" y="352" font-size="34" letter-spacing="3" fill-opacity="0.75">GAST</text>
        <text x="500" y="270" font-size="72" text-anchor="middle">${score[0][0]}</text>
        <text x="600" y="270" font-size="72" text-anchor="middle">${score[1][0]}</text>
        <text x="500" y="362" font-size="72" text-anchor="middle" fill="${red}">${score[0][1]}</text>
        <text x="600" y="362" font-size="72" text-anchor="middle" fill="${red}">${score[1][1]}</text>
      </g>
    </g>
  </svg>`;
  const $ = id => el.querySelector('#' + id);
  const C = ELO.clamp, P = (t, a, b) => ELO.p(t, a, b), out = ELO.out;
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

  // Posen: x/y = Huefte, rot = Drehung der ganzen Figur, lean = Oberkoerper, Winkel der Glieder ab "nach unten" (positiv = nach vorne)
  const stand = {x: 300, y: 880, rot: 0, lean: 0, aL: -18, aR: 40, lL: -12, lR: 12};
  const shade = {...stand, aL: 155, aR: 30};
  const lunge = {x: 350, y: 905, rot: 0, lean: 28, aL: -60, aR: 100, lL: -42, lR: 64};
  const slip = {x: 410, y: 905, rot: -55, lean: 0, aL: -125, aR: 145, lL: 35, lR: 100};
  const floor = {x: 450, y: 1010, rot: -90, lean: 0, aL: -150, aR: 165, lL: 8, lR: 22};
  const sit = {x: 440, y: 1000, rot: 0, lean: -10, aL: -25, aR: -40, lL: 88, lR: 82};
  const keys = [[0, stand], [0.9, stand], [1.25, shade], [2.5, shade], [2.9, lunge], [3.15, lunge], [3.5, slip], [3.9, floor], [5.4, floor], [6.0, sit], [99, sit]];
  const pose = t => {
    let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = ease(C((t - t0) / (t1 - t0)));
    const o = {}; for (const key in a) o[key] = a[key] + (b[key] - a[key]) * k; return o;
  };
  const rad = d => d * Math.PI / 180;
  // Richtung "nach unten", um deg gedreht (positiv = nach rechts/vorne)
  const dir = deg => [Math.sin(rad(deg)), Math.cos(rad(deg))];
  const setL = (id, x1, y1, x2, y2) => { const l = $(id); l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); };

  function tick(t) {
    // Licht an
    const on = out(P(t, 0.8, 1.1));
    $('hv-lit').setAttribute('opacity', on * 0.9);
    $('hv-bulb').setAttribute('fill', on > 0.5 ? '#FFFBEA' : '#55557A');
    const glare = on * (1 - P(t, 1.8, 2.8));
    $('hv-glow').setAttribute('opacity', glare);
    $('hv-kicker').setAttribute('opacity', 1 - P(t, 4.8, 5.1));

    // Figur
    const p = pose(t), body = 130, leg = 120, arm = 95;
    const R = p.rot;
    const up = dir(180 + R + p.lean);                       // vom Huefte zum Hals
    const nx = p.x + up[0] * body, ny = p.y + up[1] * body;
    const sx = p.x + up[0] * (body - 18), sy = p.y + up[1] * (body - 18);
    setL('hv-body', p.x, p.y, nx, ny);
    const L = (id, ox, oy, ang, len) => { const d = dir(ang + R); const ex = ox + d[0] * len, ey = oy + d[1] * len; setL(id, ox, oy, ex, ey); return [ex, ey, ang + R]; };
    L('hv-legL', p.x, p.y, p.lL, leg); L('hv-legR', p.x, p.y, p.lR, leg);
    L('hv-armL', sx, sy, p.aL, arm);
    const [hx, hy, ha] = L('hv-armR', sx, sy, p.aR, arm);
    const rd = dir(ha); const gx = hx + rd[0] * 40, gy = hy + rd[1] * 40;
    setL('hv-grip', hx, hy, gx, gy);
    const rk = $('hv-racket');
    rk.setAttribute('cx', gx + rd[0] * 44); rk.setAttribute('cy', gy + rd[1] * 44);
    rk.setAttribute('transform', `rotate(${-ha} ${gx + rd[0] * 44} ${gy + rd[1] * 44})`);
    const hcx = nx + up[0] * 40, hcy = ny + up[1] * 40;
    $('hv-head').setAttribute('transform', `translate(${hcx} ${hcy}) rotate(${R + p.lean})`);

    // Gesicht
    const squint = t > 1.0 && t < 2.7, sad = t > 5.5;
    $('hv-eyes-open').style.display = squint ? 'none' : '';
    $('hv-eyes-squint').style.display = squint ? '' : 'none';
    const m = sad ? 'M-14 20 Q0 8 14 20' : squint ? 'M-12 14 L12 14' : 'M-14 10 Q0 22 14 10';
    $('hv-mouth').setAttribute('d', m);
    $('hv-tear').setAttribute('opacity', C(P(t, 6.2, 6.5)));
    $('hv-tear').setAttribute('transform', `translate(0 ${12 * P(t, 6.5, 8.2)})`);

    // Rutsch-Effekt
    const mo = $('hv-motion'), mv = P(t, 3.2, 3.35) * (1 - P(t, 3.9, 4.2));
    mo.setAttribute('opacity', mv);
    mo.setAttribute('transform', `translate(${p.x - 20} ${p.y + 90})`);
    const bm = $('hv-boom'), ba = ELO.back(P(t, 3.35, 3.7));
    bm.setAttribute('opacity', C(P(t, 3.35, 3.45)) * (1 - P(t, 4.6, 4.9)));
    bm.setAttribute('transform', `translate(640 560) rotate(-12) scale(${0.3 + 0.7 * ba})`);

    // Anzeigetafel
    const bd = $('hv-board'), bi = ELO.back(P(t, 4.9, 5.4));
    bd.setAttribute('opacity', C(P(t, 4.9, 5.05)));
    bd.setAttribute('transform', `translate(0 ${(1 - bi) * -220})`);
  }
  return {el, dur, tick};
};
