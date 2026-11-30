/* Painted chibi style test · renders chibi-paint-sheet.png (1600×900 studio: front · 3/4 · back · side) + chibi-paint-hero.png (head & shoulders)
   NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-chibi.js [sheet|hero]   · art test only, changes nothing in the game */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = __dirname, PORT = 8997, wait = ms => new Promise(r => setTimeout(r, ms)), ONLY = process.argv[2];
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [k, q, w, h, page] of [['sheet', '', 1600, 900], ['hero', '?hero=1', 1200, 1200], ['variants', '', 1600, 900, 'chibi-variants.html']]) {
      if (ONLY ? ONLY !== k : k === 'variants') continue;
      const pg = await b.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log('console', m.text()));
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/${page || 'chibi-paint-sheet.html'}${q}`); await pg.waitForFunction(() => window.__done, null, { timeout: 120000 }); await wait(300);
      console.log(k, JSON.stringify(await pg.evaluate(() => window.__info || window.__tris)));
      await pg.locator('#w').screenshot({ path: OUT + '/' + (page ? 'chibi-' + k : 'chibi-paint-' + k) + '.png' }); await pg.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
