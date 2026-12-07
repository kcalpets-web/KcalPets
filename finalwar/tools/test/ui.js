// NODE_PATH=$(npm root -g) node finalwar/tools/test/ui.js [outdir]
// plays the real page (both languages): drag, buy, fight, auto rounds, overlays · no errors · no Thai in English mode
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2] || '/tmp/fw-ui';
require('fs').mkdirSync(out, { recursive: true });
const url = 'file://' + path.resolve(__dirname, '../../index.html');
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch();
  for (const lang of ['th', 'en']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(l => { localStorage.setItem('fw_set_v1', JSON.stringify({ lang: l })); }, lang);
    await p.goto(url); await p.waitForTimeout(400);
    const shot = async n => p.screenshot({ path: path.join(out, lang + '-' + n + '.png') });
    const thai = async () => p.evaluate(() => { const t = document.getElementById('stage').innerText; return (t.match(/[฀-๿]+/g) || []).slice(0, 5); });
    const checkLang = async tag => { if (lang === 'en') { const t = await thai(); ok(!t.length, lang + ' ' + tag + ' has Thai: ' + t.join(' ')); } };
    await shot('1-title'); await checkLang('title');
    await p.evaluate(() => __fw.act('help')); await checkLang('help'); await p.evaluate(() => __fw.act('helpClose'));
    await p.evaluate(() => __fw.newGame()); await p.waitForTimeout(200);
    await p.evaluate(() => { const me = __fw.G.players[0]; for (let i = 0; i < 5; i++) if (me.shop[i] && me.gold >= 1) __fw.buyShop(i); });
    const st = await p.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width }; });
    const pt = (x, y) => [st.x + x * st.w / 390, st.y + y * st.w / 390];
    const [x0, y0] = pt(33, 547), [x1, y1] = pt(11 + 8 + 3 * 44 + 22, 86 + 8 + 6 * 44 + 22);
    await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x1, y1, { steps: 10 }); await p.mouse.up();
    ok(await p.evaluate(() => !!__fw.G.players[0].board['6,3']), lang + ' drag to board');
    await p.mouse.click(x1, y1); await p.waitForTimeout(150);
    ok(await p.evaluate(() => document.getElementById('ovInfo').classList.contains('on')), lang + ' info opens');
    await shot('2-info'); await checkLang('info');
    await p.evaluate(() => __fw.act('closeInfo'));
    await shot('3-prep'); await checkLang('prep');
    await p.evaluate(() => __fw.act('fight')); await p.waitForTimeout(2000); await shot('4-fight'); await checkLang('fight');
    await p.evaluate(() => __fw.act('skip')); await p.waitForTimeout(1300); await shot('5-result'); await checkLang('result');
    await p.evaluate(() => { __fw.act('next'); __fw.act('auto'); });
    for (let i = 0; i < 60; i++) {
      await p.evaluate(() => __fw.act('fight')); await p.evaluate(() => __fw.act('skip')); await p.waitForTimeout(1150);
      if (await p.evaluate(() => __fw.G.phase === 'over' || !__fw.G.players[0].alive)) break;
      if (i === 8) { await shot('6-mid'); await checkLang('mid'); await p.evaluate(() => __fw.act('stand')); await shot('7-stand'); await checkLang('stand'); await p.evaluate(() => __fw.act('closeStand')); }
      await p.evaluate(() => __fw.act('next'));
    }
    await shot('8-end'); await checkLang('end');
    ok(await p.evaluate(() => __fw.G.phase === 'over' || !__fw.G.players[0].alive), lang + ' game reaches the end');
    ok(!errs.length, lang + ' errors: ' + errs.join(' | '));
    console.log(lang, 'round', await p.evaluate(() => __fw.G.round), 'place', await p.evaluate(() => __fw.G.players[0].place));
    await p.close();
  }
  await b.close();
  console.log(fail ? fail + ' FAILED' : 'ALL OK');
  process.exit(fail ? 1 : 0);
})();
