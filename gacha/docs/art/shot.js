// NODE_PATH=$(npm root -g) node gacha/docs/art/shot.js  → preview-game.png, preview-pets.png
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 430, height: 900 }, deviceScaleFactor: 2 });
  p.on('pageerror', e => { console.error(e); process.exitCode = 1; });
  await p.goto('file://' + __dirname + '/preview.html'); await p.evaluate(() => document.fonts.ready);
  for (const k of ['game', 'pets']) await p.locator('#' + k).screenshot({ path: `${__dirname}/preview-${k}.png` });
  await b.close();
})();
