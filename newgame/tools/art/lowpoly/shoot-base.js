/* base body vs reference · renders base-body.png (1600×900). The reference frames are read from a local folder (REF_DIR, not in the repo) and injected as data URLs.
   REF_DIR=/path/to/frames NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-base.js · frames: f_2.0.png f_4.5.png f_5.5.png f_7.0.png (crop 1320×1900 from y=450) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = __dirname, PORT = 8995, wait = ms => new Promise(r => setTimeout(r, ms)), RD = process.env.REF_DIR;
const REF = [['f_2.0.png', 278, 1622, 559], ['f_4.5.png', 283, 1672, 608], ['f_5.5.png', 287, 1708, 711], ['f_7.0.png', 293, 1560, 754]];   /* file, hair-top px, sole px, centre x */
(async () => {
  const refs = RD ? REF.map(([f, top, bottom, cx]) => ({ src: 'data:image/png;base64,' + fs.readFileSync(path.join(RD, f)).toString('base64'), top, bottom, cx })) : [];
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }); pg.on('pageerror', e => console.log('ERR', e.message));
    await pg.addInitScript(r => { window.__refs = r }, refs);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/base-body.html`); await pg.waitForFunction(() => window.__done, null, { timeout: 90000 }); await wait(800);
    await pg.locator('#w').screenshot({ path: OUT + '/base-body.png' });
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
