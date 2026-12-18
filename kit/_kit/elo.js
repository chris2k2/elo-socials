// Gemeinsame Helfer fuer post.html und reel.html
window.ELO = {
  esc(s){ return String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); },
  // ~~Wort~~ -> durchgestrichen, *Wort* -> Akzentfarbe, **Wort** -> fett, \n -> Zeilenumbruch
  md(s){ return this.esc(s).replace(/~~(.+?)~~/g,'<span style="position:relative;display:inline-block;color:#B4B4C6">$1<span style="position:absolute;left:-3%;right:-3%;top:50%;height:.11em;background:#BD2650;border-radius:.06em;transform:rotate(-7deg)"></span></span>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<span class="acc">$1</span>').replace(/\n/g,'<br>'); },
  theme(t){ if ((t||'').toLowerCase().startsWith('d')) document.documentElement.classList.add('dark'); },
  async ready(){ await document.fonts.ready; await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); },
  // Schriftgroesse von max nach min verkleinern, bis ok() true liefert
  fit(el, max, min, ok){ for (let s = max; s >= min; s -= 2) { el.style.fontSize = s + 'px'; if (ok()) return s; } return min; },
  clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),
  p(t,a,b){ return this.clamp((t-a)/(b-a)); },
  out:x=>1-Math.pow(1-x,3),
  back:x=>{const c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);},
  // "4.281" / "2055" / "77 %" / "4,19 Mio" -> hochzaehlen, Format bleibt erhalten
  count(str, k){
    const m = String(str).match(/^([^\d]*)(\d[\d.]*)(,\d+)?(.*)$/);
    if (!m) return str;
    const intPart = m[2].replace(/\./g,''), dec = m[3] ? m[3].slice(1) : '';
    const n = parseFloat(intPart + (dec ? '.' + dec : ''));
    const v = n * k;
    let s = dec ? v.toFixed(dec.length).replace('.', ',') : String(Math.round(v));
    if (m[2].includes('.')) { const [a,b] = s.split(','); s = a.replace(/\B(?=(\d{3})+(?!\d))/g,'.') + (b ? ','+b : ''); }
    return m[1] + s + m[4];
  }
};
