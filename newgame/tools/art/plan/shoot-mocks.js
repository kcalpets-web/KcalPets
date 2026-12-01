// node shoot-mocks.js [name…] → <name>.png @2x (mock pages in this folder)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : ['quickbar-mock', 'bagshop-mock'];
  const b = await chromium.launch();
  for (const n of names) {
    const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
    await p.goto('file://' + path.join(__dirname, n + '.html'));
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
    const s = await p.evaluate(() => ({ w: document.body.scrollWidth, h: document.body.scrollHeight }));
    await p.setViewportSize({ width: s.w, height: s.h }); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, n + '.png') }); console.log('wrote', n + '.png', s);
  }
  await b.close();
})();
