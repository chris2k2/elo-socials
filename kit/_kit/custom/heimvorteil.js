// Heimvorteil-Reel (2026-12-17-heimvorteil): drei Szenen.
//  heim-countdown : Hook (Frage) + "?" -> Countdown 3-2-1 -> grosse Zahl (z. B. 34 ELO) + zwei Zeilen
//  heim-ebenen    : horizontale Balken Heimsiegquote je Ligaebene (Achse ab 50 %), Durchschnittslinie, zwei Bildzeilen
//  heim-trichter  : Trichter-Diagramm aller Mannschaften (x = Heimspiele, log; y = Heimsiegquote minus ELO-Erwartung),
//                   95-%-Zufallsband, Ausreisser faerben sich, Zaehler "x % ausserhalb des Zufalls"
window.ELO_CUSTOM = window.ELO_CUSTOM || {};
(function () {
  const P = (t, a, b) => ELO.p(t, a, b), out = x => ELO.out(x), back = x => ELO.back(x), C = x => ELO.clamp(x);
  const RED = '#BD2650', NAVY = '#000037', GREY = '#B4B4C6';
  const de = (x, d = 1) => x.toFixed(d).replace('.', ',');
  const TRICHTER = "175:104,284:-80,2456:16,672:12,229:-24,106:-24,153:-2,617:14,213:-36,273:-66,420:-20,1134:-2,323:110,944:20,520:-4,720:114,1781:60,113:154,295:2,891:24,462:-6,1130:22,757:38,417:10,244:-94,900:-20,252:-52,261:8,699:34,1492:12,2187:30,113:80,492:-6,444:16,2257:16,416:-20,192:8,708:38,204:0,355:-62,184:-30,754:4,231:86,684:34,310:108,546:38,754:8,301:-26,317:44,753:30,700:40,834:36,1328:36,241:42,686:10,136:-202,619:24,330:-8,573:24,251:-42,597:18,345:46,767:32,147:-10,184:32,197:-30,301:50,361:92,255:-18,687:-22,252:32,233:4,664:-34,196:20,219:-40,890:-32,959:20,968:36,140:-24,661:72,658:-6,223:-28,841:-30,176:-96,250:-8,1064:-32,547:38,119:-6,183:-50,1192:6,1397:10,888:30,215:48,986:10,574:-38,263:-86,669:-28,422:-16,422:-26,191:28,531:14,1444:-2,754:0,425:54,2026:42,677:38,539:92,552:-8,175:76,638:-28,165:-6,754:24,214:6,283:-14,442:44,629:14,398:-14,263:-44,651:20,248:-34,918:-20,903:16,298:14,415:8,612:-4,360:60,305:8,228:-10,410:-22,306:18,626:38,1056:28,100:114,489:-34,664:36,429:-26,326:30,760:24,715:-8,1058:-20,198:-44,575:26,1181:16,101:40,849:4,622:26,454:4,494:16,228:-64,173:4,756:26,294:-6,388:-8,325:28,285:-42,436:68,413:0,386:-36,190:46,307:20,616:-12,141:66,862:0,199:-36,790:22,798:-18,327:-32,1389:-14,489:62,133:58,527:-40,923:18,648:64,115:-12,198:56,1296:4,741:22,198:-52,234:28,628:-10,511:22,293:56,193:-194,1255:-16,277:26,277:-64,423:-80,1642:28,246:-2,990:-20,1881:32,276:26,437:-4,939:-22,113:-122,915:24,838:-10,512:-18,328:-44,736:68,622:-36,642:-54,225:-70,897:20,218:40,1068:56,418:8,204:-66,1061:44,105:72,778:2,700:28,161:-14,639:-28,408:20,793:-16,152:-86,216:-62,882:-2,127:-142,847:-22,100:52,273:60,953:6,171:-94,193:0,110:60,339:0,485:6,306:-46,928:42,189:-18,411:14,342:26,194:62,225:-6,232:54,885:-24,1083:28,169:-22,130:26,230:14,443:-36,609:-60,673:6,218:14,1005:30,161:-110,175:4,475:46,497:-40,442:-98,163:-58,462:-4,729:-18,1519:2,580:-6,504:4,240:36,574:14,540:36,308:-56,433:10,199:-16,218:26,379:0,358:34,1120:30,468:0,677:-22,202:8,272:-74,189:30,137:-110,384:48,232:10,187:64,163:4,233:-84,406:-6,180:6,234:98,266:4,967:54,524:-12,192:-16,198:-34,222:2,1444:-4,305:-22,189:18,450:-24,248:14,146:-54,308:-22,201:-20,553:-28,513:6,1020:-2,405:0,447:-24,575:-32,718:26,1977:36,456:-44,423:-36,241:-28,340:-2,114:80,211:10,146:28,240:-2,1878:22,1205:10,632:20,531:50,258:-22,406:-16,1224:18,465:0,196:-48,158:-20,470:-20,530:-14,203:-118,406:-106,149:-42,316:56,156:-18,243:8,391:4,219:-34,334:-52,164:-2,357:-8,260:-42,124:2,139:-54,606:-12,459:0,191:-64,137:-42,278:-34,212:42,563:-10,132:12,197:-20,711:0,377:-16,122:-20,143:0,589:-38,791:12,450:-2,118:36,435:38,1492:18,1100:50,630:-6,603:-10,1023:10,123:26,715:-22,138:42,350:16,734:2,249:-50,515:0,1579:-8,668:-48,769:12,212:-8,211:50,959:-6,245:-64,474:52,552:26,202:-42,395:0,776:-28,867:-6,483:2,1188:0,495:38,574:34,554:12,1113:2,611:6,896:12,387:-66,337:-2,111:86,773:0,276:-22,399:-24,1054:-14,696:-32,758:-2,396:0,472:-48,1227:8,977:24,419:52,645:-28,301:8,607:24,536:-6,235:-52,460:66,127:-80,534:-42,1984:-4,377:-28,147:-100,627:-6,578:-84,165:-70,990:14,155:-30,760:32,829:38,403:22,407:-2,252:-50,516:-6,635:8,125:-26,247:32,109:-62,763:-32,183:26,106:-36,508:-62,343:-46,125:-8,151:-26,878:-8,1285:-2,707:-16,216:-20,291:-54,140:36,487:40,551:36,435:-20,1031:-16,634:-6,209:-132,218:-4,520:34,167:-142,247:86,287:-10,104:34,957:28,925:12,983:-20,483:18,758:-10,328:8,446:14,172:22,912:0,485:-46,201:-32,699:10,336:-52,121:-26,120:54,423:-2,945:0,141:52,855:0,620:-74,181:-44,996:48,267:60,939:6,485:34,860:-54,420:-6,429:-22,188:-110,1100:8,340:0,266:-32,392:18,945:12,552:14,311:-110,184:18,1061:-56,373:-26,530:-20,254:-50,134:-20,1519:-14,378:-20,337:-32,264:6,730:98,327:-20,234:30,1201:24,179:12,153:-180,1020:-20,969:2,104:-52,162:0,131:-76,1119:8,171:-66,924:20,433:-22,262:-28,814:22,445:-44,119:-138,288:-36,314:-10,320:-26,583:54,303:-22,220:-78,349:-46,640:-50,761:-42,654:-30,368:-52,268:40,700:-18,206:-24,389:32,171:-30,440:-68,259:-26,827:-26,139:-68,635:-22,521:30,163:6,122:-144,146:-152,107:54,179:-46,530:30,529:-14,582:42,171:66,333:32,226:-58,634:-28,243:-40,1043:-14,181:16,1381:8,736:36,324:-72,641:-40,787:40,880:76,514:-46,462:-16,166:-24,274:-6,598:-10,413:-16,239:40,102:-84,1476:26,796:-34,651:-14,245:-86,190:48,241:44,113:-138,255:24,389:-8,1126:-44,284:-12,693:28,208:28,229:-66,491:-4,725:-8,243:-78,500:-46,201:114,499:86,531:10,659:28,551:20,869:10,180:54,190:12,947:6,457:-20,671:-20,969:-6,667:-40,480:48,838:-16,287:16,179:-16,194:6,414:6,266:82,613:12,161:70,1220:8,141:-8,226:-96,329:-16,433:-34,391:-30,433:18,121:-12,275:36,101:110,213:-58,182:30,558:-84,622:-16,289:-10,437:2,186:4,952:-16,1207:70,717:6,928:26,939:-16,106:-18,188:8,157:-2,971:14,350:8,470:0,369:22,110:-128,581:8,390:46,1646:50,1212:6,585:26,608:-4,948:18,147:-20,146:-52,233:-4,316:-4,787:28,464:92,206:-36,340:-20,154:-14,526:94,204:-22,497:-12,2136:34,139:-84,240:-36,271:-6,413:-10,325:4,111:84,571:-58,206:0,303:22,317:-42,157:-4,424:-20,598:20,285:0,607:-34,247:28,617:0,225:-44,436:76,591:62,316:60,2116:62,134:-10,253:-20,278:-20,558:16,501:-2,249:24,148:-124,1024:16,282:16,336:-48,1374:14,150:72,244:66,569:34,208:-40,212:0,245:20,875:-16,178:6,636:66,143:-16,1506:-10,257:16,320:28,357:90,333:-38,523:18,174:44,200:-20,332:12,279:-52,250:14,214:-24,218:6,221:20,407:-96,236:-60,131:-98,571:16,264:-102,101:-116,565:4,137:38,294:-6,547:4,126:-80,298:22,274:116,558:2,342:-56,208:0,190:-56,752:28,511:-24,160:-24,209:-8,207:18,205:-84,468:10,237:-80,303:8,158:-76,219:46,163:64,617:-22,538:44,594:30,768:14,480:32,930:-54,762:-4,223:-120,1090:2,264:0,287:-88,267:-40,674:8,574:54,315:-24,238:50,328:-32,299:-76,902:22,857:-12,574:-32,436:-34,1127:-10,272:-44,893:54,315:12,568:28,264:28,393:-42,343:-54,382:22,241:22,383:2,253:14,390:32,172:-30,605:-42,1244:-14,775:34,196:6,383:-50,143:22,236:-46,245:-16,218:-98,169:24,921:-4,565:6,260:48,374:10,145:60,240:-92,1201:-6,361:0,981:0,235:-60,289:-48,107:190,205:-26,1220:-32,243:-18,645:-10,238:-22,214:-30,597:-34,570:-10,666:-42,367:6,903:2,401:0,468:-30,238:82,183:-22,936:0,763:60,249:86,248:-28,180:-52,196:-10,896:20,565:0,340:2,254:-62,341:-18,698:-52,380:-42,938:30,699:14,842:-46,262:-28,433:16,197:-30,611:-44,258:-36,263:-38,717:92,229:-62,922:-34,628:36,489:-38,421:28,223:-50,252:-96,628:14,558:-36,212:2,168:-2,424:52,225:10,1422:4,347:-2,244:-16,246:20,279:14,431:10,176:56,239:-40,504:18,774:-8,220:16,206:-4,394:-6,468:-48,128:8,716:-20,768:-2,1262:38,370:-22,367:54,282:-18,206:-44,173:-58,1409:2,309:-10,842:64,379:38,1023:38,478:-50,433:0,433:-38,335:-20,625:26,491:-8,470:-38,284:2,2037:42,248:-52,308:-4,994:-20,199:-76,318:26,284:-74,531:14,463:6,339:30,277:-4,234:32,142:166,405:-38,295:20,215:-104,605:-4,463:34,307:-40,180:46,464:-8,951:34,174:-60,914:-18,504:4,463:16,527:32,195:-102,251:104,150:170,522:-44,280:42,222:-18,549:-14,307:6,484:-20,349:-102,232:22,117:-22,159:-22,259:-88,218:-76,480:-68,649:18,194:12,212:-10,190:-76,327:-2,180:-74,917:38,919:68,262:-32,195:36,101:-84,206:-30,702:8,557:14,420:-42,400:-82,419:-22,242:-18,117:10,654:0,229:-94,395:46,182:72,195:40,220:-56,111:28,250:-54,277:-24,232:-30,415:-14,347:-102,209:-16,1064:24,1275:4,449:-52,153:-10,339:-44,189:-94,448:18,512:-42,569:-16,358:22,269:-6,271:38,443:4,243:2,306:-28,105:-32,1365:10,169:-80,361:-48,637:14,150:-14,928:2,229:-26,187:-70,394:-34,233:-2,257:-4,497:0,665:-8,351:-24,923:-4,289:-32,204:14,427:0,1638:38,515:-8,277:-32,942:18,520:96,310:78,856:8,112:-98,524:30,173:-66,384:-2,325:-14,209:58,236:-26,295:-32,501:-28,122:-72,178:20,204:-50,395:-26,233:-34,240:10,139:6,388:52,1451:42,191:-52,394:-56,398:-36,2104:-4,118:32,341:-86,292:-18,139:6,670:-20,231:28,195:56,723:22,138:-138,1520:12,1176:-18,803:8,1067:0,513:-10,1293:44,141:-18,1824:14,1269:18,101:-52,583:-52,430:40,445:8,352:70,259:-54,812:4,661:16,662:2,282:-28,374:30,498:14,398:-4,605:8,3575:22,747:4,792:44,345:14,198:-14,132:-42,107:58,563:54,452:40,450:22,729:2,160:-2,437:0,156:36,1066:6,196:-54,1136:0,484:-60,432:-52,655:76,470:82,265:38,428:34,498:16,1186:-2,317:42,269:-10,118:-108,571:-28,196:-52,378:-12,403:44,179:-84,200:6,220:32,2865:30,131:-88,426:44,165:40,122:4,342:-10,207:-22,289:-6,248:4,235:-22,575:-42,339:40,809:-30,157:-58,182:-140,462:34,373:-66,236:10,115:-4,1017:6,458:-34,888:-18,558:2,127:-26,1005:0,392:18,739:0,316:-34,945:-4,722:12,179:-22,603:-14,469:10,1321:-4,405:-6,831:20,430:-48,593:14,206:-16,546:-30,1180:36,806:-22,491:-14,200:34,439:-70,337:-24,403:-28,667:8,557:-10,459:70,1876:24,933:-14,1735:62,168:152,268:-6,193:-54,141:-32,156:-34,295:-4,668:-56,535:-14,505:-10,895:34,133:-14,234:22,275:-22,212:-2,579:-18,219:-8,128:-44,878:24,601:22,140:-56,339:-36,420:-58,712:64,950:-6,110:10,123:18,232:0,388:-104,298:-14,195:6,670:-32,139:0,257:-26,134:-6,142:14,187:-28,329:0,608:-14,183:-8,139:-32,711:12,298:-52,202:-56,827:48,114:-146,313:56,201:-36";

  window.ELO_CUSTOM['heim-countdown'] = function (s) {
    const c0 = s.countAt ?? 2.5, st = s.step ?? 0.6, rev = c0 + 3 * st;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      <h1 class="bc it" data-at="0" style="margin:0;font-size:${s.headSize || 112}px;line-height:.96;text-align:center">${ELO.md(s.headline)}</h1>
      <div class="it" data-at="0" style="position:relative;height:660px;margin-top:30px">
        <div class="hc-q bc" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:440px;line-height:1;color:#DCDCE6">?</div>
        ${[3, 2, 1].map(n => `<div class="hc-n bc" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:480px;line-height:1;color:${NAVY};opacity:0">${n}</div>`).join('')}
        <div class="hc-z" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0">
          <div class="bc" style="font-size:330px;line-height:.85;color:${RED}">${s.zahl || '34'}</div>
          <div class="bc" style="font-size:100px;line-height:1;margin-top:6px;color:${NAVY};letter-spacing:.04em">${s.unit || 'ELO'}</div>
          <div class="hc-s1" style="margin-top:22px;font-size:54px;line-height:1.15;color:${NAVY};text-align:center;opacity:0">${ELO.md(s.sub1 || '')}</div>
          <div class="hc-s2 bc" style="margin-top:10px;font-size:64px;line-height:1.05;text-align:center;opacity:0">${ELO.md(s.sub2 || '')}</div>
        </div>
      </div>`;
    const q = el.querySelector('.hc-q'), ns = [...el.querySelectorAll('.hc-n')], z = el.querySelector('.hc-z'),
      s1 = el.querySelector('.hc-s1'), s2 = el.querySelector('.hc-s2');
    return {el, dur: s.dur || 7.2, tick: t => {
      q.style.opacity = 1 - C(P(t, c0 - 0.05, c0 + 0.08));
      ns.forEach((n, k) => {
        const a = c0 + k * st, p = P(t, a, a + 0.2), on = t >= a && t < a + st;
        n.style.opacity = on ? C(P(t, a, a + 0.06)) * (1 - C(P(t, a + st - 0.07, a + st))) : 0;
        n.style.transform = `scale(${1.4 - 0.4 * out(p)})`;
      });
      z.style.opacity = C(P(t, rev, rev + 0.1));
      z.style.transform = `scale(${0.55 + 0.45 * back(P(t, rev, rev + 0.5))})`;
      const a1 = rev + (s.s1At ?? 0.55), a2 = rev + (s.s2At ?? 1.15); s1.style.opacity = C(P(t, a1, a1 + 0.3)); s2.style.opacity = C(P(t, a2, a2 + 0.3));
    }};
  };

  window.ELO_CUSTOM['heim-ebenen'] = function (s) {
    const rows = s.rows, t0 = s.start ?? 0.5, st = s.step ?? 0.3, W = s.barW ?? 470, lo = s.lo ?? 50, hi = s.hi ?? 56, sc = W / (hi - lo);
    const fmt = v => s.unit ? Math.round(v) + ' ' + s.unit : de(v) + ' %';
    const LAB = s.lab ?? 250, GAP = 24, RH = s.rh ?? 62, RG = 10, avgAt = s.avgAt ?? 4.2, cap1At = s.cap1At ?? 4.5, cap2At = s.cap2At ?? 6.5;
    const lineX = LAB + GAP + (s.avg - lo) * sc, H = rows.length * RH + (rows.length - 1) * RG;
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.md(s.kicker)}</div>` : ''}
      <h2 class="bc it" data-at="0.15" style="margin:12px 0 92px;font-size:84px;line-height:.95">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0.2" style="position:relative;width:888px;height:${H + 56}px">
        <div style="position:absolute;left:${LAB + GAP - 2}px;top:-6px;height:${H + 12}px;width:4px;background:${NAVY};border-radius:2px"></div>
        <div class="bc" style="position:absolute;left:${LAB + GAP - 50}px;top:${H + 12}px;font-size:28px;color:#707080;white-space:nowrap">${s.zeroLabel || '50 % = kein Vorteil'}</div>
        ${rows.map((r, i) => `
        <div class="he-r" style="position:absolute;left:0;top:${i * (RH + RG)}px;width:888px;height:${RH}px;display:flex;align-items:center;opacity:0">
          <div class="bc" style="width:${LAB}px;font-size:${s.labSize || 36}px;line-height:1;color:${NAVY};white-space:nowrap">${ELO.esc(r[0])}</div>
          <div style="margin-left:${GAP}px;position:relative;width:${W}px;height:${RH - 6}px"><div class="he-b" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:0 10px 10px 0;background:${RED}"></div></div>
          <div class="he-v bc" style="margin-left:18px;font-size:${s.valSize || 46}px;line-height:1;color:${NAVY};white-space:nowrap">${fmt(lo)}</div>
        </div>`).join('')}
        <div class="he-avg" style="position:absolute;left:${lineX - 2}px;top:-44px;height:${H + 50}px;border-left:4px dashed ${NAVY};opacity:0"></div>
        <div class="he-avgl bc" style="position:absolute;left:${lineX - 80}px;top:-52px;width:160px;text-align:center;font-size:34px;line-height:1;color:${NAVY};opacity:0;background:var(--bg)">Ø ${fmt(s.avg)}</div>
      </div>
      <div class="it" data-at="0" style="position:relative;height:170px;margin-top:6px">
        <div class="he-c1" style="position:absolute;left:0;right:0;top:0;font-size:46px;line-height:1.2;color:${NAVY};opacity:0">${ELO.md(s.cap1 || '')}</div>
        <div class="he-f" style="position:absolute;left:0;right:0;top:122px;font-size:28px;color:#707080;opacity:0">${ELO.md(s.foot || '')}</div>
        <div class="he-c2" style="position:absolute;left:0;right:0;top:0;font-size:46px;line-height:1.2;color:${NAVY};opacity:0">${ELO.md(s.cap2 || '')}</div>
      </div>`;
    const rs = [...el.querySelectorAll('.he-r')], bs = [...el.querySelectorAll('.he-b')], vs = [...el.querySelectorAll('.he-v')];
    const avg = el.querySelector('.he-avg'), avgl = el.querySelector('.he-avgl'), c1 = el.querySelector('.he-c1'), c2 = el.querySelector('.he-c2'), ft = el.querySelector('.he-f');
    return {el, dur: s.dur || 9.8, tick: t => {
      rows.forEach((r, i) => {
        const a = t0 + i * st, g = out(P(t, a + 0.1, a + 0.7)), v = lo + (r[1] - lo) * g;
        rs[i].style.opacity = C(P(t, a, a + 0.15)); bs[i].style.width = ((v - lo) * sc).toFixed(1) + 'px'; vs[i].textContent = fmt(v);
      });
      const ga = C(P(t, avgAt, avgAt + 0.3)); avg.style.opacity = ga; avgl.style.opacity = ga;
      const sw = C(P(t, cap2At - 0.05, cap2At + 0.25));
      c1.style.opacity = C(P(t, cap1At, cap1At + 0.3)) * (1 - sw); c2.style.opacity = sw; ft.style.opacity = C(P(t, cap1At, cap1At + 0.3));
    }};
  };

  window.ELO_CUSTOM['heim-trichter'] = function (s) {
    const pts = TRICHTER.split(',').map(x => { const a = x.split(':'); return [+a[0], +a[1]]; }), N = pts.length;
    const W = 888, H = 668, px0 = 92, px1 = 872, py0 = 14, py1 = 560, VR = s.vr ?? 21, NMIN = 100, NMAX = 4000;
    const xs = n => px0 + 8 + Math.log(n / NMIN) / Math.log(NMAX / NMIN) * (px1 - px0 - 16);
    const ys = v => py0 + (VR - v) / (2 * VR) * (py1 - py0);
    const dotAt = s.dotAt ?? 0.7, dotDur = s.dotDur ?? 2.0, hlAt = s.hlAt ?? 3.2, resAt = s.resAt ?? 3.6, top = s.top;
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const order = pts.map((_, i) => i).sort(() => rnd() - 0.5), rank = new Array(N); order.forEach((idx, r) => { rank[idx] = r; });
    let ti = 0; pts.forEach((p, i) => { if (p[1] > pts[ti][1]) ti = i; });           // oberster Punkt
    const tx = xs(pts[ti][0]), ty = ys(pts[ti][1]);
    const xt = [100, 200, 500, 1000, 2000];
    const dots = pts.map(([n, y], i) => `<circle class="ht-d" cx="${xs(n).toFixed(1)}" cy="${ys(Math.max(-VR + 0.5, Math.min(VR - 0.5, y))).toFixed(1)}" r="5" fill="${i === ti ? RED : GREY}" opacity="0"/>`).join('');
    const el = document.createElement('div'); el.className = 'scene center';
    el.innerHTML = `
      ${s.kicker ? `<div class="kicker it" data-at="0.1">${ELO.md(s.kicker)}</div>` : ''}
      <h2 class="bc it" data-at="0.15" style="margin:12px 0 18px;font-size:84px;line-height:.95">${ELO.md(s.title)}</h2>
      <div class="it" data-at="0.2"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;overflow:visible">
        <line x1="${px0}" x2="${px1}" y1="${ys(0)}" y2="${ys(0)}" stroke="${NAVY}" stroke-width="3"/>
        <line x1="${px0}" x2="${px0}" y1="${py0}" y2="${py1}" stroke="${NAVY}" stroke-width="3"/>
        ${(s.yticks || [20, 0, -20]).map(v => `<text x="${px0 - 14}" y="${ys(v) + 9}" text-anchor="end" font-family="Barlow Semi Condensed" font-weight="600" font-size="30" fill="#707080">${v > 0 ? '+' : (v < 0 ? '−' : '')}${Math.abs(v)}</text>`).join('')}
        ${xt.map(n => `<line x1="${xs(n)}" x2="${xs(n)}" y1="${py1}" y2="${py1 + 10}" stroke="#707080" stroke-width="2"/><text x="${xs(n)}" y="${py1 + 40}" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="600" font-size="30" fill="#707080">${n >= 1000 ? (n / 1000) + '.000' : n}</text>`).join('')}
        <text x="${px1}" y="${py1 + 82}" text-anchor="end" font-family="Barlow Semi Condensed" font-weight="600" font-size="30" fill="${NAVY}">Heimspiele pro Verein →</text>
        <text x="${px1}" y="${py0 + 30}" text-anchor="end" font-family="Barlow Semi Condensed" font-weight="600" font-size="28" fill="${RED}">stärker als erwartet</text>
        <text x="${px1}" y="${py1 - 12}" text-anchor="end" font-family="Barlow Semi Condensed" font-weight="600" font-size="28" fill="${NAVY}">schwächer als erwartet</text>
        ${dots}
        <circle class="ht-ring" cx="${tx}" cy="${ty}" r="10" fill="none" stroke="${RED}" stroke-width="5" opacity="0"/>
        <g class="ht-lab" opacity="0"><line x1="${tx + 14}" y1="${ty + 6}" x2="${tx + 70}" y2="${ty + 34}" stroke="${RED}" stroke-width="4"/>
          <text x="${tx + 78}" y="${ty + 52}" font-family="Barlow Semi Condensed" font-weight="700" font-size="46" fill="${NAVY}" stroke="#fff" stroke-width="10" paint-order="stroke">${ELO.esc(top.name)}</text></g>
      </svg></div>
      <div class="it" data-at="0"><div class="ht-res" style="display:flex;align-items:center;gap:30px;margin-top:6px;opacity:0">
        <div class="ht-big bc" style="font-size:140px;line-height:.9;color:${RED};min-width:320px">+0,0</div>
        <div style="font-size:42px;line-height:1.15;color:${NAVY}">${s.resText ? ELO.md(s.resText) : '<b>Prozentpunkte</b> mehr<br>Heimsiege als erwartet'}
          <div style="margin-top:8px;font-size:30px;color:#707080">${ELO.md(s.note || '')}</div></div>
      </div></div>
      ${s.foot ? `<div class="it" data-at="0.4" style="margin-top:24px;font-size:24px;line-height:1.3;color:#707080">${ELO.md(s.foot)}</div>` : ''}`;
    const ds = [...el.querySelectorAll('.ht-d')], ring = el.querySelector('.ht-ring'), lab = el.querySelector('.ht-lab'), res = el.querySelector('.ht-res'), big = el.querySelector('.ht-big');
    return {el, dur: s.dur || 9.4, info: {N, ti, top: pts[ti]}, tick: t => {
      const hp = C(P(t, hlAt, hlAt + 0.4));
      for (let i = 0; i < N; i++) {
        const d = ds[i], a = dotAt + rank[i] / N * dotDur, o = C(P(t, a, a + 0.2));
        if (i === ti) { d.setAttribute('opacity', o.toFixed(2)); d.setAttribute('r', (5 + 7 * out(hp)).toFixed(2)); }
        else d.setAttribute('opacity', (o * (1 - 0.6 * hp)).toFixed(2));
      }
      ring.setAttribute('opacity', hp.toFixed(2)); ring.setAttribute('r', (14 + 10 * (0.5 + 0.5 * Math.sin((t - hlAt) * 5))).toFixed(1));
      lab.setAttribute('opacity', C(P(t, hlAt + 0.25, hlAt + 0.65)).toFixed(2));
      res.style.opacity = C(P(t, resAt, resAt + 0.3)); res.style.transform = `translateY(${(1 - out(P(t, resAt, resAt + 0.5))) * 40}px)`;
      { const v = top.dev * out(P(t, resAt + 0.1, resAt + 1.1)); big.textContent = '+' + (s.devInt ? String(Math.round(v)) : de(v)); } 
    }};
  };
})();
