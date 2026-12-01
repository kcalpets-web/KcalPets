/* KEELEE · renders keelee-sheet.png (1600×900) + keelee-hero.png (1200×1200) · NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-keelee.js [sheet|hero] · STYLE=lp → keelee-lp-*.png  (Q='&back=1' NAME=x → extra hero shot) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..'), PORT = 8994, wait = ms => new Promise(r => setTimeout(r, ms)), ONLY = process.argv[2];
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const ST = process.env.STYLE || 'paint', SQ = ST === 'lp' ? 'style=lp' : '', PFX = ST === 'lp' ? 'keelee-lp-' : 'keelee-';
    for (const [k, q, w, h] of [['sheet', '?' + SQ, 1600, 900], ['hero', '?hero=1&' + SQ + (process.env.Q || ''), 1200, 1200]]) {
      if (ONLY && ONLY !== k) continue;
      const pg = await b.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log('console', m.text()));
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/keelee-sheet.html${q}`); await pg.waitForFunction(() => window.__done, null, { timeout: 120000 }); await wait(300);
      const out = process.env.NAME && k === 'hero' ? process.env.NAME : path.join(__dirname, PFX + k + '.png');
      console.log(k, await pg.evaluate(() => window.__tris)); await pg.locator('#w').screenshot({ path: out }); await pg.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
