/* v5.77 ✅ (designer) the shop mini-games with a real gamepad: A strikes / stops / throws (not 'back') · B closes
   NODE_PATH=$(npm root -g) node newgame/tools/test/gpad77.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8995, OUT = process.argv[2] || '/tmp/ng_gpad77', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.__gpb = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })); const pad = { id: 'test pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: window.__gpb, timestamp: 0 }; navigator.getGamepads = () => [pad, null, null, null] }); await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ coin: 5000, tickets: 0, mats: { wood: 40, stone: 40, iron: 20, copper: 20, coal: 20, fiber: 20, leather: 10 } })); const E = (f, a) => pg.evaluate(f, a), shot = async n => { await wait(400); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    await wait(1500); ok(await E(() => document.body.classList.contains('gamepad')), 'the game sees the pad');
    const press = async (i = 0) => { await E(i => { window.__gpb[i].pressed = true; window.__gpb[i].value = 1 }, i); await wait(350); await E(i => { window.__gpb[i].pressed = false; window.__gpb[i].value = 0 }, i); await wait(350) };
    const A = await E(() => { try { return JSON.parse(localStorage.getItem('ng_padmap') || '{}').A ?? 1 } catch (e) { return 1 } });
    // 🔨 forge: A = strike (heat + 5)
    await E(() => { const N = window.__ng, R = N.D.FORGE[0]; for (const [k, n] of Object.entries(R.need)) N.S.mats[k] = (N.S.mats[k] || 0) + n + 2; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openForgeX(true); document.querySelector('[data-fr="0"]').click() }); await wait(300); await E(() => document.querySelector('#fGo').click()); await wait(500);
    await press(A); let r = await E(() => document.querySelector('.mstep b.on') && document.querySelector('.mstep b.on').textContent); ok(/ตี/.test(r || ''), 'forge: pad A = 🔥 heat done → strikes (' + r + ')');
    for (let i = 0; i < 5; i++) await press(A); ok(await E(() => !!document.querySelector('.mres')), 'forge: 5 more A = the result'); await shot('1-forge-pad');
    await press(A); await wait(300); ok(await E(() => !document.querySelector('.manvil')), 'forge: A on the result = take the weapon');
    // 🎯 darts: 3 × A
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openDarts() }); await wait(400); for (let i = 0; i < 3; i++) await press(A); ok(await E(() => !!document.querySelector('.mres')), 'darts: 3 × A = 3 throws'); await shot('2-darts-pad');
    // ⚙️ sharpen: A start, A stop
    await E(() => { const N = window.__ng, it = N.S.bag.find(i => N.D.ITEMS[i.t] && N.D.ITEMS[i.t].slot === 'sword'); it.d = 2; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openSharpen('grind'); document.querySelector(`[data-sp="${it.id}"]`).click() }); await wait(300);
    await press(A); await wait(400); await press(A); ok(await E(() => !!document.querySelector('.mres')), 'sharpen: A start · A stop = done');
    // 🥣 stir: 3 × A
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.stirMini({ name: 't' }, () => { window.__stirDone = 1 }) }); await wait(300); for (let i = 0; i < 3; i++) await press(A); ok(await E(() => !!document.querySelector('.mres')), 'stir: 3 × A'); await press(A); ok(await E(() => window.__stirDone === 1), 'stir: A on the result = done');
    // B closes a mini-game
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openDarts() }); await wait(300); const B = await E(() => { try { return JSON.parse(localStorage.getItem('ng_padmap') || '{}').B ?? 0 } catch (e) { return 0 } }); await press(B); await wait(300); ok(await E(() => !document.querySelector('.dboard')), 'B closes the mini-game');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
