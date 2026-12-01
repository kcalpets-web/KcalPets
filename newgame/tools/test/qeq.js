/* v5.62 ✅ the gear button + ☰ menu 6 tiles (designer)
   NODE_PATH=$(npm root -g) node newgame/tools/test/qeq.js outDir
   tap gear → 4 slots → a page → pick (page stays) → B back → B close · ☰ → 6 tiles → ➕ เพิ่มเติม (all) → B back */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8974, OUT = process.argv[2] || '/tmp/ng_qeq', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const SAVE = { v: 3, spiritV: 1, lvV: 1, lv: 40, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, met1: 1 }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, mats: { wood: 20, stone: 10 } };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [], fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(raw => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_cam', 'tp'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(SAVE));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000);
    const E = f => pg.evaluate(f), shot = n => pg.screenshot({ path: `${OUT}/${n}.png` }), B = () => pg.dispatchEvent('#bB', 'pointerdown').then(() => pg.dispatchEvent('#bB', 'pointerup')).then(() => wait(400));
    await E(() => { const N = window.__ng; document.querySelectorAll('.ov').forEach(o => o.remove()); for (const t of ['knightSword', 'hunterBow', 'knightShield', 'axe2']) N.S.bag.push(N.newItem(t, 'R')); N.qbView(true) }); await wait(800);
    ok(await E(() => !!document.querySelector('#qbar .qmenu') && !!document.querySelector('#qbar .qtool') && !document.querySelector('#qbar [data-qs="0"]')), 'quick column = ☰ + gear only');
    ok(await E(() => getComputedStyle(document.getElementById('mBtns')).display === 'none'), '☰ by the minimap hidden (pad)');
    await shot('1-hud');
    const tap = async sel => { await pg.dispatchEvent(sel, 'pointerdown'); await pg.dispatchEvent(sel, 'pointerup'); await wait(400) };
    await tap('#qbar .qtool'); ok(await E(() => document.querySelectorAll('.gpan.qeq .qes').length === 4), 'gear → 4 slots'); await shot('2-slots');
    await pg.click('.qes[data-qe="sword"]'); await wait(300); ok(await E(() => !!document.querySelector('.gpan.qeq .qgr')), 'sword page'); await shot('3-sword');
    const n0 = await E(() => window.__ng.S.eq.sword); await pg.click('.gpan.qeq [data-gw]:not(.on)'); await wait(400);
    ok(await E(() => !!document.querySelector('.gpan.qeq .qgr')), 'picking keeps the page open'); ok(n0 !== await E(() => window.__ng.S.eq.sword), 'the sword changed');
    await B(); ok(await E(() => document.querySelectorAll('.gpan.qeq .qes').length === 4), 'B → back to 4 slots');
    await pg.click('.qes[data-qe="farm"]'); await wait(300); await shot('4-farm'); const fpick = await E(() => { const b = [...document.querySelectorAll('.gpan.qeq [data-gw]')].find(x => /ขวาน/.test(x.textContent)) || document.querySelector('.gpan.qeq [data-gw]'); b.click(); return b.querySelector('small').textContent }); await wait(400); await pg.click('.qeb'); await wait(300); ok(await E(() => document.querySelectorAll('.gpan.qeq .qes').length === 4), '← → back to 4 slots'); { const fs = await E(() => document.querySelector('.qes[data-qe="farm"] small').textContent); ok(fs === fpick && await E(() => !document.querySelector('.qes[data-qe="farm"] svg')), 'v5.63 farm slot shows the picked tool (' + fs + ')'); await shot('4b-slots-farm') }
    await pg.click('.qes[data-qe="shield"]'); await wait(300); await pg.click('.gpan.qeq [data-gw^="s:"]:not(.eq)'); await wait(300); ok(!!await E(() => document.querySelector('.gpan.qeq .qgr')), 'shield pick keeps open');
    await B(); await B(); ok(await E(() => !document.querySelector('.gpan')), 'B again → closed');
    await tap('#qbar .qmenu'); const nMain = await E(() => document.querySelectorAll('.menuPick .mpt3').length); ok(nMain >= 4 && nMain <= 6 && await E(() => !!document.querySelector('.menuPick [data-mp="more"]')), '☰ → ≤6 tiles + เพิ่มเติม (' + nMain + ')'); ok(await E(() => !!document.querySelector('.menuPick [data-mp="bag"]')), 'bag in menu'); await shot('5-menu');
    await pg.click('.menuPick [data-mp="more"]'); await wait(300); const nm = await E(() => document.querySelectorAll('.menuPick .mpt3').length); ok(nm === nMain - 1 + await E(() => document.querySelectorAll('.menuPick .msec ~ .mpick3')[0] ? document.querySelectorAll('.menuPick .msec ~ .mpick3')[1].children.length : 0), 'เพิ่มเติม = all (' + nm + ')'); await shot('6-more');
    await B(); ok(await E(() => !!document.querySelector('.menuPick [data-mp="more"]')), 'B → back to menu'); await B(); ok(await E(() => !document.querySelector('.menuPick')), 'B again → closed');
    await tap('#qbar .qmenu'); await pg.click('.menuPick [data-mp="bag"]'); await wait(600); ok(await E(() => !!document.querySelector('.ov.inv, .ov .invgrid')), 'menu 🎒 opens the bag');
    /* v5.63 (designer) landscape: the windows fit the screen */
    await E(() => document.querySelectorAll('.ov').forEach(o => o.remove())); await pg.setViewportSize({ width: 844, height: 390 }); await wait(1500);
    const fit = sel => pg.evaluate(sel => { const e = document.querySelector(sel); if (!e) return 'none'; const r = e.getBoundingClientRect(); return r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 ? 'ok' : JSON.stringify([r.left, r.top, r.right, r.bottom]) }, sel);
    await shot('L0-hud'); await tap('#qbar .qtool'); let f = await fit('.gpan.qeq .gpc'); ok(f === 'ok', 'landscape 4 slots fit (' + f + ')'); await shot('L1-slots');
    await pg.click('.qes[data-qe="farm"]'); await wait(300); f = await fit('.gpan.qeq .gpc'); ok(f === 'ok', 'landscape farm page fits (' + f + ')'); await shot('L2-farm'); await B(); await B();
    await tap('#qbar .qmenu'); await wait(900); f = await fit('.menuPick .sh'); ok(f === 'ok', 'landscape menu fits (' + f + ')'); await shot('L3-menu'); await pg.click('.menuPick [data-mp="more"]'); await wait(300); f = await fit('.menuPick .sh'); ok(f === 'ok', 'landscape เพิ่มเติม fits (' + f + ')'); await shot('L4-more');
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (errs.length) fails.push(...errs.map(e => 'pageerror ' + e)); if (fails.length) { console.log('ERRORS\n' + fails.join('\n')); process.exit(1) } console.log('ALL OK') })();
