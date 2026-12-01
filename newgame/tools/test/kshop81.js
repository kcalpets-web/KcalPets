/* v5.81 ✅ (designer · docs/art/kingdom-shops-mock.png) 🏘️ the other four kingdom shops: 🌋 valkara smelter · 🏺 asrah bazaar · 🧶 frosthelm furs · ⚗️ deadgar alchemist · walk in · things inside work
   NODE_PATH=$(npm root -g) node newgame/tools/test/kshop81.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8997, OUT = process.argv[2] || '/tmp/ng_kshop81', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(raw => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(save));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 30000, story: MID, has: { sword: 1 } }, more);
  try {
    let { ctx, pg, errs } = await open(base({ restored: { navalee: 1 } })); let E = (f, a) => pg.evaluate(f, a); const shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    ok(await E(() => window.__ng.KSHOPS.length === 6), 'six kingdom shops are built');
    ok(await E(() => { window.__ng.kshopDoor('lava'); return !window.__ng.HINON && /เปิดเมื่อฟื้นฟู/.test(document.body.innerText) }), 'locked before valkara is restored');
    await ctx.close();
    ({ ctx, pg, errs } = await open(base({ restored: { navalee: 1, sylvaren: 1, valkara: 1, asrah: 1, frosthelm: 1, deadgar: 1 }, mats: { ore: 6, coal: 2, reindeerFur: 4, bone: 1 }, ingr: { glowherb: 2 } }))); E = (f, a) => pg.evaluate(f, a);
    await E(() => { const N = window.__ng, h = N.S.hp; setInterval(() => { N.S.hp = Math.max(N.S.hp, h) }, 250) });   /* the test walks through hot and cold lands without the suits */
    const at = async (lx, lz) => { await E(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMeX(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); for (let i = 0; i < 12 && !(await E(() => window.__ng.CTX && window.__ng.CTX.k)); i++) await wait(400);   /* slow frames: the A-context is set on a later tick */ return E(() => window.__ng.CTX && window.__ng.CTX.k) };
    const clr = () => E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const mini = async () => { await E(() => { window.__ng.MINI.force = 2 }); for (let i = 0; i < 12; i++) { const has = await E(() => { const h = document.querySelector('#mHit'); if (h) { h.click(); return 1 } const o = document.querySelector('#mOk'); if (o) { o.click(); return 2 } return 0 }); if (has !== 1) break; await wait(160) } await E(() => { window.__ng.MINI.force = null }) };
    const enter = async k => { await clr(); await E(async k => { const N = window.__ng, T = N.KSHOPS.find(t => t.k === k); const px = T.x + Math.sin(T.ry) * 9, pz = T.z + Math.cos(T.ry) * 9; N.placeMeX(px, pz); N.faceTo(T.x, T.z); N.CAM.yaw = Math.atan2(T.x - px, T.z - pz); await new Promise(r => setTimeout(r, 3500)); document.querySelectorAll('.ov').forEach(o => o.remove()) }, k); await wait(1200); await shot(`${k}-1-outside`);
      const inn = await E(async k => { const N = window.__ng; N.kshopDoor(k); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop.k }, k); ok(inn === 'k_' + k, `walked into ${k}`); return inn === 'k_' + k };
    const out = () => E(async () => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.hinExit(); await new Promise(r => setTimeout(r, 1500)) });
    // 🌋 valkara
    if (await enter('lava')) { ok(await at(-2.4, -.55) === 'klsmelt', 'lava: A at the furnace'); await wait(2500); await shot('lava-2-room'); ok(await at(2.6, -.7) === 'klore', 'lava: A at the ore heap'); ok(await at(1.5, 1.7) === 'talk', 'lava: the counter talks') }
    let r = await E(() => { const N = window.__ng, c0 = N.S.coin, g = N.ksGoods('lava')[0]; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openKGoods('lava'); document.querySelector(`[data-kg="${g[0]}"]`).click(); return { m: g[0], paid: c0 - N.S.coin, left: N.ksGoods('lava')[0][2], have: N.S.mats[g[0]] } }); await shot('lava-3-ore');
    ok(r.paid > 0 && r.left === 2 && r.have === 1, '🪨 bought rare ore · stock goes down ' + JSON.stringify(r)); await clr();
    await E(() => window.__ng.ksSmelt()); await wait(400); await shot('lava-4-smelt'); await mini();
    r = await E(() => ({ steel: window.__ng.S.mats.steel, ore: window.__ng.S.mats.ore, coal: window.__ng.S.mats.coal, lb: window.__ng.lcBest() })); ok(r.steel === 2 && r.ore === 1 && r.coal === 1, '🔥 ore 5 + coal 1 → 🔩 steel ×2 (⭐⭐⭐) ' + JSON.stringify(r)); ok(r.lb === 'steel', '🔩 steel helps an enhancement (lcBest)');
    ok(await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); return window.__ng.ksSmelt() === false }), '🔥 not enough ore → refused');
    await out();
    // 🏺 asrah
    if (await enter('bazaar')) { ok(await at(-2.4, -.6) === 'kbhag', 'bazaar: A at the jars'); await wait(2500); await shot('bazaar-2-room'); ok(await at(2.8, -.55) === 'kbdye', 'bazaar: A at the cloth rack'); ok(await at(-.35, -1.05) === 'kbgoods', 'bazaar: A at the spice baskets') }
    r = await E(() => window.__ng.ksGoods('bazaar')[0][1]); await clr(); await E(() => window.__ng.ksHaggle()); await mini(); await wait(400); await shot('bazaar-3-goods');
    const r2 = await E(() => ({ off: window.__ng.ksOff(), p: window.__ng.ksGoods('bazaar')[0][1], again: (document.querySelectorAll('.ov').forEach(o => o.remove()), window.__ng.ksHaggle()) }));
    ok(r2.off === .3 && r2.p < r && r2.again === false, `🏺 haggle ⭐⭐⭐ = −30% (${r} → ${r2.p}) · once a day`);
    r = await E(() => { const N = window.__ng, c0 = N.S.coin; N.ksDyes(); document.querySelector('[data-kd]').click(); return { paid: c0 - N.S.coin, own: Object.keys(N.S.dyeSp || {}) } }); await shot('bazaar-4-dyes'); ok(r.paid === 3000 && r.own.length === 1, '🧵 bought a desert dye ' + JSON.stringify(r)); await clr();
    await out();
    // 🧶 frosthelm
    if (await enter('fur')) { ok(await at(-2.4, -.75) === 'kfweave', 'fur: A at the loom'); await wait(2500); await shot('fur-2-room'); ok(await at(2.8, -.55) === 'kfrack', 'fur: A at the fur rack'); ok(await at(-2.4, .8) === 'kfhearth', 'fur: A at the hearth') }
    await clr(); await E(() => window.__ng.ksWeave()); await mini(); r = await E(() => ({ cloth: window.__ng.S.mats.warmCloth, fur: window.__ng.S.mats.reindeerFur })); ok(r.cloth === 2 && r.fur === 1, '🧶 fur 3 → 🧣 warm cloth ×2 ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng; N.S.deb = N.S.deb || {}; N.S.deb.cold = Date.now() + 60000; N.ksHearth(); return !N.S.deb.cold }); ok(r, '🔥 the hearth cures 🥶 cold');
    r = await E(() => { const N = window.__ng, f0 = N.S.mats.reindeerFur || 0; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openKGoods('fur'); document.querySelector('[data-kg="reindeerFur"]').click(); return (N.S.mats.reindeerFur || 0) - f0 }); ok(r === 1, '🧥 bought fur'); await clr();
    await out();
    // ⚗️ deadgar
    if (await enter('alch')) { ok(await at(-2.4, -.6) === 'kastill', 'alch: A at the still'); await wait(2500); await shot('alch-2-room'); ok(await at(1.2, -1.5) === 'kashelf', 'alch: A at the candle shelf') }
    r = await E(() => { const N = window.__ng, p0 = (N.S.dk || {}).pot || 0; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openKGoods('alch'); document.querySelector('[data-kg="zpot"]').click(); return N.S.dk.pot - p0 }); await shot('alch-3-shelf'); ok(r === 1, '🕯️ bought a breathing potion'); await clr();
    const p0 = await E(() => window.__ng.S.dk.pot); await E(() => window.__ng.ksDistill()); await mini(); r = await E(() => ({ pot: window.__ng.S.dk.pot, herb: window.__ng.S.ingr.glowherb, bone: window.__ng.S.mats.bone })); ok(r.pot > p0 && r.herb === 0 && r.bone === 0, `⚗️ glowherb 2 + bone 1 → 🧪 ×${r.pot - p0}`);
    await out();
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
