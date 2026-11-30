/* base body · renders (1) base-body-ours.png into the repo (our model only) and, when REF_DIR is given, (2) base-body.png + base-body-overlay.png
   into OUT_DIR (default: the scratchpad — they contain third-party reference frames, keep them OUT of the repo).
   REF_DIR=<frames> OUT_DIR=<dir> NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-base.js · frames f_2.0/4.5/5.5/7.0.png (crop 1320×1900 from y=450) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../../..'), PORT = 8995, wait = ms => new Promise(r => setTimeout(r, ms)), RD = process.env.REF_DIR, OD = process.env.OUT_DIR || RD;
/* file, hair-top px, sole px, body-centre x (measured) */
const REF = JSON.parse(process.env.REF || 'null') || [['f_2.0.png', 278, 1622, 584], ['f_4.5.png', 283, 1672, 608], ['f_5.5.png', 287, 1708, 720], ['f_7.0.png', 293, 1560, 754]];
(async () => {
  const refs = RD ? REF.map(([f, top, bottom, cx]) => ({ src: 'data:image/png;base64,' + fs.readFileSync(path.join(RD, f)).toString('base64'), top, bottom, cx })) : [];
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const [mode, out] of [['ours', path.join(__dirname, 'base-body-ours.png')], ...(RD ? [['sheet', path.join(OD, 'base-body.png')], ['overlay', path.join(OD, 'base-body-overlay.png')]] : [])]) {
      if (process.env.ONLY && process.env.ONLY !== mode) continue;
      const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }); pg.on('pageerror', e => console.log('ERR', e.message));
      await pg.addInitScript(r => { window.__refs = r }, mode === 'ours' ? [] : refs);
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/base-body.html?mode=${mode}`); await pg.waitForFunction(() => window.__done, null, { timeout: 90000 }); await wait(700);
      await pg.locator('#w').screenshot({ path: out }); console.log('wrote', out); await pg.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
