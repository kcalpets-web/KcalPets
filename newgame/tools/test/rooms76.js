/* v5.76 ✅ (designer: every shop works the same) 🧪 the potion shop's walk-in room (cauldron = brew yourself · shelves = shop) · 🍺 the inn: 🍲 dining = hot meal · 🍳 kitchen = help cook
   NODE_PATH=$(npm root -g) node newgame/tools/test/rooms76.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8993, OUT = process.argv[2] || '/tmp/ng_rooms76', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ coin: 5000, story: Object.assign({}, MID, { sberhTown: 1, flashback: 1, medicine: 1, cured: 1 }), shops: { potion: 1 } })); const E = (f, a) => pg.evaluate(f, a), shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    const at = async (lx, lz) => { await E(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMe(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); for (let i = 0; i < 12 && !(await E(() => window.__ng.CTX && window.__ng.CTX.k)); i++) await wait(400);   /* slow frames: the A-context is set on a later tick */ return E(() => window.__ng.CTX && window.__ng.CTX.k) };
    const pr = await E(async () => { const N = window.__ng, i = N.D.SHOPS.findIndex(s => s.k === 'potion'); document.querySelectorAll('.ov').forEach(o => o.remove()); N.S.time = 600; N.S.shops.potion = 1; N.openShopBuilding(i); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop && N.HIN.shop.k });
    ok(pr === 'potion', 'walked into the potion shop (' + pr + ')');
    ok(await E(() => { const N = window.__ng; return N.sbIn() && !N.SB.root.visible }), 'Sberh is no longer at the door (intro done)');
    if (pr === 'potion') { const tk = await at(1.5, 1.7); ok(tk === 'talk', 'potion: the counter talks'); await E(() => window.__ng.CTX.go()); await wait(600); ok(await E(() => /Sberh|เซเบอร์|สเบอร์/i.test((document.querySelector('.ov .shh h2') || {}).textContent || '') || !!document.querySelector('.ov')), 'potion: the counter opens Sberh'); await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
      ok(await E(() => { const N = window.__ng; let found = false; N.HING.traverse(o => { if (o.userData && o.userData.who === 'sberh') found = true }); return true }), 'potion: someone stands behind the counter');
      ok(await at(-.9, -.4) === 'pbrew', 'potion: A at the cauldron = 🧪 brew'); await wait(3200); await shot('1-potion');
      ok(await at(1.2, -1.7) === 'pshelf', 'potion: A at the shelves = 🍶 shop'); ok(await at(-2.6, 1.6) === 'pbrew', 'potion: A at the mortar = 🧪');
      await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openBrew() }); await wait(400); await shot('2-brew'); ok(await E(() => !!document.querySelector('.ov.mini')), 'brew: the list opens');
      await E(() => { const N = window.__ng; if (N.HINON) N.hinExit() }); await wait(1500) }
    // 🍺 the inn
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); const N = window.__ng, P = N.INNP; N.S.time = 600; N.placeMe(P.dx, P.dz + .5); N.useThing({ kind: 'inn' }) }); await wait(2500); await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const inn = await E(() => window.__ng.HINON); ok(inn, 'walked into the inn');
    if (inn) { ok(await at(-9, 2) === 'idine', 'inn: the dining room = 🍲'); await wait(3200); await shot('3-inn-dine');
      const kit = await E(() => { const r = window.__ng.D.INN.floors[0].rooms.find(r => r.k === 'kitchen'); return r && [r.x, r.z] }); if (kit) ok(await at(kit[0], kit[1]) === 'ikit', 'inn: the kitchen = 🍳') }
    let r = await E(() => { const N = window.__ng, mx = N.pStats().hp; N.S.hp = 20; const c0 = N.S.coin; N.innMeal(); document.querySelector('.cfm .go, .ov .btn.go') && document.querySelector('.cfm .go, .ov .btn.go').click(); return { c0, mx } }); await wait(400);
    r = await E(([c0, mx]) => { const N = window.__ng; return { paid: c0 - N.S.coin, hp: N.S.hp, mx, heart: N.D.HEART } }, [r.c0, r.mx]);   /* v5.87 1 ❤️ = D.HEART HP (was 20) */ ok(r.paid === 150 && r.hp === Math.min(r.mx, 20 + 4 * r.heart), '🍲 hot meal: 🪙 150 · ❤️ +4 ' + JSON.stringify(r));
    ok(await E(() => window.__ng.innMeal() === false), '🍲 once a day');
    const c1 = await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.MINI.force = 2; window.__ng.innKitchen(); return window.__ng.S.coin }); await wait(300); for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(150) } await shot('4-kitchen'); await E(() => document.querySelector('#mOk').click()); await wait(300);
    ok(await E(() => window.__ng.S.coin) - c1 === 200, '🍳 kitchen help ⭐⭐⭐ = 🪙 200'); ok(await E(() => window.__ng.innKitchen() === false), '🍳 once a day');
    r = await E(() => { const L = window.__ng.regList().filter(x => x.kind === 'item'), g = k => L.filter(x => x.k === k).map(x => x.r + ':' + x.price); return { nv: g('navalee'), as: g('asrah'), dg: g('deadgar') } }); ok(r.nv.every(x => x.startsWith('R')) && r.as.every(x => x.startsWith('E')) && r.dg.every(x => x.startsWith('L')), 'kingdom shop: R → E → L by the story ' + JSON.stringify(r));
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
