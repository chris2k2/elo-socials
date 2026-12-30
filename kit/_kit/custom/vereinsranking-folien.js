// Karussell-Baustein zum Vereinsranking: Deckfolie mit verdeckten Plätzen, „Dein Verein“ mit Fragezeichen.
window.ELO_FOLIEN = window.ELO_FOLIEN || {};
ELO_FOLIEN['vr-deck'] = () => {
  const RED = '#BD2650', zeile = (p, w) => `<div style="display:flex;align-items:center;gap:36px;height:94px;padding:0 36px;border-bottom:2px solid var(--line)"><b class="bc" style="width:70px;font-size:56px;color:var(--muted-light)">${p}</b><i style="display:block;height:34px;width:${w}px;border-radius:17px;background:#DDDDE6"></i></div>`;
  return `<div style="margin-top:44px;border:2px solid var(--line);border-radius:24px;background:#fff;box-shadow:0 30px 80px rgba(0,0,55,.10)">${zeile(1, 430)}${zeile(2, 560)}${zeile(3, 480)}
    <div class="bc" style="display:flex;align-items:center;justify-content:space-between;height:170px;margin:0 -22px;padding:0 58px;border-radius:24px;background:${RED};color:#fff;text-transform:uppercase"><span style="font-size:84px;line-height:1">Dein Verein</span><span style="font-size:54px;line-height:1">Platz <b style="font-size:140px;line-height:.8">?</b></span></div>${zeile('…', 390)}</div>`;
};
