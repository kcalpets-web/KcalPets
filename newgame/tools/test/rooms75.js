/* v5.75 ✅ (designer · docs/art/shop-market-petfood-bar-mock.png) 🧺 market crates · today's deal · 🍖 pet-food bowl (cook) · bone barrel · cat tower · 🍹 bar darts
   NODE_PATH=$(npm root -g) node newgame/tools/test/rooms75.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8991, OUT = process.argv[2] || '/tmp/ng_rooms75', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ coin: 5000, ingr: { meat: 5, carrot: 3, cabbage: 2, venison: 2, pumpkin: 1 }, fish: { carp: 3 }, food: {} })); const E = (f, a) => pg.evaluate(f, a), shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    const room = async k => E(async k => { const N = window.__ng, i = N.D.SHOPS.findIndex(s => s.k === k); document.querySelectorAll('.ov').forEach(o => o.remove()); if (N.HINON) { N.hinExit(); await new Promise(r => setTimeout(r, 1500)) } N.S.time = k === 'bar' ? 1260 : 600; N.S.shops[k] = N.S.shops[k] || 1; N.openShopBuilding(i); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop && N.HIN.shop.k }, k);
    const at = async (lx, lz) => { await E(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMe(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); for (let i = 0; i < 12 && !(await E(() => window.__ng.CTX && window.__ng.CTX.k)); i++) await wait(400);   /* slow frames: the A-context is set on a later tick */ return E(() => window.__ng.CTX && window.__ng.CTX.k) };
    // 🧺 market
    ok(await room('market') === 'market', 'walked into the market');
    ok(await at(-2.1, -1) === 'mcrate', 'market: A at a crate = 🍎 buy'); await wait(3200); await shot('1-market');
    ok(await at(2.4, -1.1) === 'mbasket', 'market: A at the baskets = 🧺 sell');
    let r = await E(() => { const N = window.__ng, k = 'carrot', c0 = N.S.coin, i0 = N.S.ingr[k] || 0; N.mkBuy(k, 5); return { paid: c0 - N.S.coin, got: (N.S.ingr[k] || 0) - i0, each: N.mkCost(k) } }); ok(r.got === 5 && r.paid === r.each * 5, 'market: buy 5 carrots ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng, d = N.mkDeal(), D = N.D; return { deal: N.mkCost(d), full: Math.round(D.INGR[d].price * D.ROOMS.mkBuy) } }); ok(r.deal < r.full, "market: today's deal is cheaper " + JSON.stringify(r));
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openCrate('apple') }); await shot('2-crate');
    // 🍖 pet food
    ok(await room('food') === 'food', 'walked into the pet-food shop');
    ok(await at(-1.15, 1.75) === 'pbowl', 'pet food: A at the bowls = 🥣'); await wait(3200); await shot('3-petfood');
    ok(await at(-2.4, 1.2) === 'pbone', 'pet food: A at the bone barrel = 🦴'); ok(await at(2.5, .3) === 'ptower', 'pet food: A at the cat tower = 🐱');
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openPetCook() }); await wait(400); await shot('4-petcook');
    await E(() => document.querySelector('[data-pc="0"]').click()); await wait(400); await E(() => { window.__ng.MINI.force = 2 }); for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(150) } await shot('5-stir'); await E(() => document.querySelector('#mOk').click()); await wait(300);
    r = await E(() => { const N = window.__ng; return { snack: N.S.food.snack, meat: N.S.ingr.meat, carrot: N.S.ingr.carrot } }); ok(r.snack === 2 && r.meat === 4, 'pet food: snack ×2 with ⭐⭐⭐ (meat + carrot used) ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng, a = N.petBones(), b = N.petBones(); return [a, b, N.S.food.snack] }); ok(r[0] && !r[1] && r[2] === 3, 'bone barrel: a free snack once a day');
    r = await E(() => { const N = window.__ng; return [N.petTower(), N.petTower()] }); ok(r[1] === false, 'cat tower: once a day (' + r + ')');
    // 🍹 bar darts
    ok(await room('bar') === 'bar', 'walked into the bar (night)');
    ok(await at(-3, -.6) === 'bdarts', 'bar: A by the dart board = 🎯'); await wait(3200); await shot('6-bar');
    const t0 = await E(() => window.__ng.S.tickets || 0); await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.MINI.force = 2; window.__ng.openDarts() }); await wait(400); await shot('7-darts');
    for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(200) } await shot('8-darts-done');
    ok(await E(() => window.__ng.S.tickets || 0) === t0 + 2, 'darts: three bulls = 150 = 🎟️ +2');
    r = await E(() => { const N = window.__ng; return [N.dartScore(0, 0), N.dartScore(.2, 0), N.dartScore(.4, 0), N.dartScore(.6, 0), N.dartScore(.9, 0)] }); ok(r.join() === '50,25,10,5,0', 'darts: rings score 50 / 25 / 10 / 5 / 0');
    for (let i = 0; i < 2; i++) { await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openDarts() }); await wait(300); for (let j = 0; j < 3; j++) { await E(() => { const h = document.querySelector('#mHit'); h && h.click() }); await wait(150) } }
    ok(await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); return window.__ng.openDarts() === false }), 'darts: 3 rounds a day');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
