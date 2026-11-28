/* v5.66 ✅ (designer) drawing: only 🖍️ on screen · a focus box · drag = look · pinch = zoom · one press = a sketch · rub it with a finger · 60 % = the whole picture in colour + ✔ เสร็จสิ้น
   NODE_PATH=$(npm root -g) node newgame/tools/test/draw66.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8979, OUT = process.argv[2] || '/tmp/ng_draw66', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    const S = { v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1 }, avatar: { hair: 'afro' }, side: 'isle', time: 700, quest: 99, has: { sword: 1 } };
    await pg.addInitScript(raw => { if (sessionStorage.s) return; sessionStorage.s = 1; localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(S));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a), shot = n => pg.screenshot({ path: `${OUT}/${n}.png`, timeout: 120000 });
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); const N = window.__ng; let best = null, bd = 1e9; for (const o of N.W.clear.values()) if (o.t === 'rock' && o.g) { const d = Math.hypot(o.x - 8, o.z + 4); if (d < bd) { bd = d; best = o } } if (best) { N.placeMe(best.x, best.z + 4); N.CAM.yaw = N.CAM.ys = 0 } }); await wait(1500);
    await E(() => window.__ng.aimStart('draw')); await wait(1500);
    const vis = sel => E(sel => { const e = document.querySelector(sel); if (!e) return false; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 }, sel);
    ok(await vis('#bA') && !(await vis('#bX')) && !(await vis('#bY')) && !(await vis('#bB')) && !(await vis('#qbar')), 'framing: only 🖍️ (A) on screen'); ok(await vis('#dfocus'), 'focus box'); ok(await vis('#bDrawX'), '✕ to leave');
    const inFrame = await E(() => { const f = document.getElementById('dframe').getBoundingClientRect(), b = document.getElementById('bFlip').getBoundingClientRect(); return b.top >= f.bottom - 1 }); ok(inFrame, '🔄 sits below the frame');
    /* drag = look */ const y0 = await E(() => window.__ng.CAM.yaw); await pg.mouse.move(200, 400); await pg.mouse.down(); await pg.mouse.move(120, 400, { steps: 8 }); await pg.mouse.up(); await wait(300); const y1 = await E(() => window.__ng.CAM.yaw); ok(Math.abs(y1 - y0) > .05, `drag turns the view (${y0.toFixed(2)} → ${y1.toFixed(2)})`);
    /* pinch = zoom */ const cdp = await ctx.newCDPSession(pg); const tp = (pts) => cdp.send('Input.dispatchTouchEvent', { type: pts.type, touchPoints: pts.p }); await tp({ type: 'touchStart', p: [{ x: 170, y: 400, id: 1 }, { x: 220, y: 400, id: 2 }] }); for (let i = 1; i <= 6; i++) await tp({ type: 'touchMove', p: [{ x: 170 - i * 15, y: 400, id: 1 }, { x: 220 + i * 15, y: 400, id: 2 }] }); await tp({ type: 'touchEnd', p: [] }); await wait(300);
    const zm = await E(() => window.__ng.AIM && window.__ng.AIM.zm); ok(zm > 1.3, `pinch out zooms in (×${zm && zm.toFixed(2)})`); await shot('1-frame');
    /* press = sketch */ await E(() => document.getElementById('bA').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await wait(2500);
    ok(!!(await E(() => window.__ng.DPAINT)), 'one press = the sketch to colour'); ok(!(await vis('#bA')), 'colouring: no game buttons'); ok(!(await vis('.dpok')), 'no ✔ before 60 %'); await shot('2-sketch');
    /* rub with a finger */ const r = await E(() => { const b = document.querySelector('#dpaint canvas').getBoundingClientRect(); return [b.left, b.top, b.width, b.height] });
    await wait(600);
    for (let row = 0; row < 3; row++) { const y = r[1] + r[3] * (.15 + row * .12); await pg.mouse.move(r[0] + 10, y); await pg.mouse.down(); await pg.mouse.move(r[0] + r[2] - 10, y, { steps: 14 }); await pg.mouse.up() } await wait(300);
    const k1 = await E(() => { const P = window.__ng.DPAINT; return P.n / (P.GW * P.GH) }); ok(k1 > .1 && k1 < .6, `rubbing colours part of it (${Math.round(k1 * 100)}%)`); await shot('3-colouring');
    for (let row = 3; row < 9; row++) { const y = r[1] + r[3] * (.15 + row * .12); await pg.mouse.move(r[0] + 10, y); await pg.mouse.down(); await pg.mouse.move(r[0] + r[2] - 10, y, { steps: 14 }); await pg.mouse.up() } await wait(500);
    ok(await E(() => window.__ng.DPAINT && window.__ng.DPAINT.done), '60 % → the whole picture in colour'); ok(await vis('.dpok'), '✔ เสร็จสิ้น appears'); await shot('4-done');
    const d0 = await E(() => window.__ng.S.stat.drawings || 0); await pg.click('.dpok'); await wait(1500); const d1 = await E(() => window.__ng.S.stat.drawings || 0);
    ok(!(await E(() => window.__ng.DPAINT)) && d1 > d0, `✔ saves the drawing (${d0} → ${d1})`); await shot('5-after');
    ok(!errs.length, 'no page error ' + errs.join('|')); await ctx.close();
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (fails.length) { console.log('ERRORS\n' + fails.join('\n')); process.exit(1) } console.log('ALL OK') })();
