// Klapptafel: Zählgerät wie in der Halle (Klappkarten), die Ziffern klappen von `from` auf `to` um.
//   {"type":"custom","script":"custom/klapptafel.js","name":"klapptafel","kicker":"…","title":"…","from":"21","to":"15",
//    "flipAt":0.7,"step":0.25,"lines":[{"text":"…","at":1.8},{"text":"…","at":2.6,"small":true}],"dur":4.4}
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), C = x => ELO.clamp(x), out = x => ELO.out(x);
  const CW = 250, CH = 360;
  const css = `
  .kt{display:flex;gap:18px;justify-content:center;position:relative;padding:58px 46px 46px;background:var(--fg);border-radius:26px;width:max-content;margin:78px auto 0}
  .kt-ring{position:absolute;top:-34px;width:46px;height:84px;border-radius:23px;border:12px solid #1a1a2e;box-sizing:border-box;background:transparent}
  .kc{position:relative;width:${CW}px;height:${CH}px;perspective:1400px}
  .kh{position:absolute;left:0;width:100%;height:50%;overflow:hidden;background:#fff;color:var(--fg);font-family:'Barlow Semi Condensed';font-weight:700;font-size:330px;line-height:${CH}px;text-align:center}
  .kh.top{top:0;border-radius:14px 14px 0 0;border-bottom:2px solid rgba(0,0,55,.18)}
  .kh.bot{bottom:0;border-radius:0 0 14px 14px}
  .kh.bot span{display:block;transform:translateY(-${CH / 2}px)}
  .kh.flip{transform-origin:50% 100%;backface-visibility:hidden;z-index:3}
  .kh.back{transform-origin:50% 0;backface-visibility:hidden;z-index:3}
  .kh.new{color:var(--accent)}`;
  const card = (a, b) => `<div class="kc">
      <div class="kh top new">${b}</div><div class="kh bot"><span>${a}</span></div>
      <div class="kh top flip">${a}</div><div class="kh bot back new"><span>${b}</span></div></div>`;
  window.ELO_CUSTOM['klapptafel'] = function (s) {
    const from = String(s.from || '21'), to = String(s.to || '15'), f0 = s.flipAt ?? 0.7, st = s.step ?? 0.25;
    const el = document.createElement('div'); el.className = 'scene center';
    let at = 1.8;
    const lines = (s.lines || []).map(l => { const a = l.at ?? at; at = a + 0.8;
      return `<div class="${l.small ? 'cap' : 'bc h2'} it" data-at="${a}" style="margin-top:${l.small ? 26 : 56}px;text-align:center${l.size ? ';font-size:' + l.size + 'px' : ''}">${ELO.md(l.text)}</div>`; }).join('');
    el.innerHTML = `<style>${css}</style>
      ${s.kicker ? `<div class="kicker it" data-at="0.1" style="text-align:center">${s.kicker}</div>` : ''}
      ${s.title ? `<h2 class="bc h2 it" data-at="0.2" style="margin:14px 0 0;text-align:center">${ELO.md(s.title)}</h2>` : ''}
      <div class="it" data-at="0.3"><div class="kt">${[0.22, 0.78].map(x => `<div class="kt-ring" style="left:calc(${x * 100}% - 23px)"></div>`).join('')}
        ${(s.seq || [...from].map((c, i) => [c, to[i] || ''])).map(q => card(q[0], q[1])).join('')}</div></div>${lines}`;
    const cards = [...el.querySelectorAll('.kc')], FD = s.flipDur ?? 0.3;
    const seqs = s.seq || [...from].map((c, i) => [c, to[i] || '']);
    // Zeitplan: Karten nacheinander, jede Karte blättert ihre Folge Blatt für Blatt um
    let tt = f0; const plan = seqs.map(q => q.slice(1).map(() => { const a = tt; tt += st; return a; }));
    const set = (c, cur, nxt, fin) => { const col = v => v === fin ? 'var(--accent)' : 'var(--fg)';
      const tn = c.querySelector('.kh.top.new'), bo = c.querySelector('.kh.bot:not(.back)'), fl = c.querySelector('.flip'), bk = c.querySelector('.back');
      tn.textContent = nxt; tn.style.color = col(nxt); bo.querySelector('span').textContent = cur; bo.style.color = col(cur);
      fl.textContent = cur; fl.style.color = col(cur); bk.querySelector('span').textContent = nxt; bk.style.color = col(nxt); };
    return {el, dur: s.dur || at + 1.2, tick: t => {
      cards.forEach((c, i) => { const q = seqs[i], ts = plan[i]; let n = 0; while (n < ts.length - 1 && t >= ts[n] + FD) n++;
        const a = ts[n] ?? 1e9; set(c, q[n], q[n + 1] ?? q[n], q[q.length - 1]); let k = ts.length ? out(P(t, a, a + FD)) : 0;
        if (n === ts.length - 1 && t >= a + FD) k = 1;
        const fl = c.querySelector('.flip'), bk = c.querySelector('.back'), topNew = c.querySelector('.top.new');
        fl.style.transform = `rotateX(${-180 * k}deg)`; fl.style.visibility = k < 0.5 ? 'visible' : 'hidden';
        bk.style.transform = `rotateX(${180 - 180 * k}deg)`; bk.style.visibility = k >= 0.5 ? 'visible' : 'hidden';
        topNew.style.visibility = k > 0 ? 'visible' : 'hidden';
        c.querySelector('.kh.bot:not(.back)').style.visibility = k < 1 ? 'visible' : 'hidden'; });
    }};
  };
})();
