// 自動試玩：貼到瀏覽器主控台（localhost）。照著遊戲自己的提示走，用同一套搖桿輸入，快轉玩到破關。
window.runBot = (maxMin = 40, stopAt = 5) => { const g = __g, log = [], $ = i => document.getElementById(i); let t = 0, seen = g.S.seen, idle = 0, lastBuilt = 0;
  while (t < maxMin * 60 && g.S.seen < stopAt) { const dt = 1 / 30; t += dt;
    if (!$('dial').hidden) { const r = $('dr'); r.value = +r.max; $('dok').click(); if ($('dial').hidden) log.push('溫度太高也過關！'); for (let v = +r.min; v <= +r.max && !$('dial').hidden; v++) { r.value = v; r.oninput(); $('dok').click(); } continue; }
    if (!$('done').hidden) { $('nok').click(); continue; }
    const [txt, o] = g.hint(); let x = 0, y = 0; if (o) { const dx = (o.s ? o.s * 2.75 : o.x) - g.pos.x, dy = o.z - g.pos.z, d = Math.hypot(dx, dy); if (d > .35) { x = dx / d; y = dy / d; } } else if (g.S.tut === 0) y = -1;
    g.stick.set(x, y); g.step(dt); const b = Object.keys(g.S.built).length; if (b !== lastBuilt) { log.push((t / 60).toFixed(1) + '分 ' + Object.keys(g.S.built).pop()); lastBuilt = b; idle = 0; } if ((idle += dt) > 240) { log.push('卡住：' + txt + JSON.stringify(g.pos)); break; }
    if (g.S.seen !== seen) { seen = g.S.seen; log.push((t / 60).toFixed(1) + '分 完成第' + seen + '區'); } }
  g.stick.set(0, 0); return { log, min: (t / 60).toFixed(1), kg: $('kg').textContent, fixed: g.S.fixed, picked: g.S.picked, coin: g.S.coin, win: g.S.win }; };
