/* 🐺 renders wolf/ui.html (390 css px · DPR 2, full page) → wolf/ui.png + the 5 round icons icon-<skin>.png (256×256)
   NODE_PATH=$(npm root -g) node newgame/tools/art/wolf/shoot-ui.js [outDir = this folder] */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = process.argv[2] || __dirname; fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', '8976', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  try { const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
    await pg.goto('http://127.0.0.1:8976/newgame/tools/art/wolf/ui.html'); await pg.waitForFunction(() => window.__done, null, { timeout: 300000 });
    const ic = await pg.evaluate(() => window.__icons); for (const k in ic) fs.writeFileSync(path.join(OUT, `icon-${k}.png`), Buffer.from(ic[k].split(',')[1], 'base64'));
    await pg.screenshot({ path: path.join(OUT, 'ui.png'), fullPage: true }); console.log(errs.length ? errs : 'ok') } finally { await b.close(); srv.kill() } })();
