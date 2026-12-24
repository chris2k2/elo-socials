// Handy mit der echten Ligaseite: Land antippen, Liga antippen, Spielstaerke (Entwurf A5) mit eigenem ELO vergleichen
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
ELO_CUSTOM['ligaseite'] = function (s) {
  const P = (t,a,b) => ELO.p(t,a,b), out = x => ELO.out(x), C = x => ELO.clamp(x), ease = x => x*x*(3-2*x);
  const W = 650, K = W/390, H = 609*K, el = document.createElement('div'); el.className = 'scene';
  const big = l => `<div class="bc" style="font-size:${l[1]}px;line-height:.98;text-transform:uppercase;white-space:nowrap">${ELO.md(l[0])}</div>`;
  const img = (n,c) => `<img class="${c}" src="screens/${n}.png" style="position:absolute;left:0;top:0;width:${W}px;display:block">`;
  el.innerHTML = `<div class="it" data-at="-0.2" style="position:relative;height:1200px">
    ${s.titel.map(x => `<div class="t" style="position:absolute;left:0;right:0;top:-30px;height:180px;display:flex;flex-direction:column;justify-content:center">${x[1].map(big).join('')}</div>`).join('')}
    <div class="ph" style="position:absolute;left:${(888-W)/2-14}px;top:166px;width:${W}px;height:${H}px;box-sizing:content-box;border:14px solid #000037;border-radius:56px;overflow:hidden;background:#fff;box-shadow:0 34px 90px rgba(0,0,55,.22)">
      ${img('ligaseite-dbv','a')}${img('ligaseite-bbv','b')}<div class="c" style="position:absolute;inset:0;background:#fff;transform-origin:50% ${s.zeileY*K}px"><img src="screens/ligaseite-a5.png" style="width:${W}px;display:block"><div class="hl" style="position:absolute;left:${34*K}px;width:${322*K}px;top:${(s.zeileY-15)*K}px;height:${30*K}px;border:6px solid #BD2650;border-radius:14px;box-sizing:border-box"></div></div>
      <div class="tp" style="position:absolute;left:0;top:0;width:110px;height:110px;margin:-55px;border-radius:50%;background:rgba(189,38,80,.35);border:6px solid #BD2650;box-sizing:border-box"></div></div>
    <div class="vg" style="position:absolute;left:0;right:0;top:${s.vglTop}px;display:grid;grid-template-columns:1fr 1fr;gap:24px">
      ${[['Du','#BD2650',s.du],['Liga','#000037',s.liga]].map(x => `<div style="background:${x[1]};color:#fff;border-radius:24px;padding:24px 34px;box-shadow:0 24px 60px rgba(0,0,55,.28)"><div class="bc" style="font-size:46px;line-height:1;text-transform:uppercase">${x[0]}</div><div class="bc" style="font-size:132px;line-height:.98">${x[2]}</div></div>`).join('')}</div></div>`;
  const q = c => el.querySelector(c), T = [...el.querySelectorAll('.t')], a = q('.a'), b = q('.b'), c = q('.c'), tp = q('.tp'), hl = q('.hl'), vg = [...q('.vg').children];
  const tap = (t,at,x,y) => { const k = P(t,at-0.45,at), r = P(t,at,at+0.3); return {o: C(k*3)*(1-r), s: (1.5-0.5*out(k))*(1+0.7*r), x: x*K, y: y*K}; };
  return {el, dur: s.dur, tick: t => {
    T.forEach((x,i) => { const u = s.titel[i][0], z = s.titel[i+1] ? s.titel[i+1][0] : 1e9, k = i ? out(P(t,u,u+0.35)) : 1; x.style.opacity = (i ? C(P(t,u,u+0.2)) : 1)*(1-C(P(t,z-0.14,z))); x.style.transform = `translateY(${(1-k)*30}px)`; });
    const sa = s.scrollA*ease(P(t,(s.scrollAt||[0.5,1.2])[0],(s.scrollAt||[0.5,1.2])[1])), sb = s.scrollA + (s.scrollB-s.scrollA)*ease(P(t,s.tapLand+(s.scrollBAt||[0.45,1.5])[0],s.tapLand+(s.scrollBAt||[0.45,1.5])[1]));
    a.style.transform = `translateY(${-sa*K}px)`; b.style.transform = `translateY(${-sb*K}px)`; b.style.opacity = C(P(t,s.tapLand,s.tapLand+0.12));
    const n = ease(P(t,s.tapLiga+0.1,s.tapLiga+0.5)), zo = ease(P(t,s.vgl-0.1,s.vgl+0.6)); c.style.transform = `translateX(${(1-n)*100}%) scale(${1+0.09*zo})`;
    const h = out(P(t,s.vgl-0.9,s.vgl-0.6)); hl.style.opacity = h; hl.style.transform = `scale(${1.15-0.15*h})`;
    const k = t < s.tapLand+0.32 ? tap(t,s.tapLand,s.land[0],s.land[1]-s.scrollA) : tap(t,s.tapLiga,s.chip[0],s.chip[1]-s.scrollB); tp.style.opacity = k.o; tp.style.transform = `translate(${k.x}px,${k.y}px) scale(${k.s})`;
    vg.forEach((v,i) => { const at = s.vgl+0.3+i*0.25, k = out(P(t,at,at+0.4)); v.style.opacity = k; v.style.transform = `translateY(${(1-k)*80}px)`; });
  }};
};
