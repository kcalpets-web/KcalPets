/* v5.79 ✅ (designer · docs/art/kingdom-shops-mock.png) 🏘️ kingdom shops: 🐟 navalee fish market · 🌿 sylvaren herbalist · locked until restored · walk in · things inside work
   NODE_PATH=$(npm root -g) node newgame/tools/test/kshop79.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8999, OUT = process.argv[2] || '/tmp/ng_kshop79', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    let { ctx, pg, errs } = await open(base({ coin: 9000, ingr: { pearl: 4, flower: 3 }, fish: { carp: 2 } })); let E = (f, a) => pg.evaluate(f, a); const shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    ok(await E(() => window.__ng.KSHOPS.length >= 2 && window.__ng.KSHOPS.some(t => t.k === 'fish') && window.__ng.KSHOPS.some(t => t.k === 'herb')), 'the fish market and the herbalist are built');
    ok(await E(() => { window.__ng.kshopDoor('fish'); return !window.__ng.HINON && /เปิดเมื่อฟื้นฟู/.test(document.body.innerText) }), 'locked before navalee is restored');
    await ctx.close();
    ({ ctx, pg, errs } = await open(base({ coin: 9000, restored: { navalee: 1, sylvaren: 1 }, ingr: { pearl: 4, flower: 3 }, fish: { carp: 2 } }))); E = (f, a) => pg.evaluate(f, a);
    const at = async (lx, lz) => { await E(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMe(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); for (let i = 0; i < 12 && !(await E(() => window.__ng.CTX && window.__ng.CTX.k)); i++) await wait(400);   /* slow frames: the A-context is set on a later tick */ return E(() => window.__ng.CTX && window.__ng.CTX.k) };
    // outside view of the fish market
    await E(async () => { const N = window.__ng, T = N.KSHOPS.find(t => t.k === 'fish'); N.placeMe(T.x + Math.sin(T.ry) * 6, T.z + Math.cos(T.ry) * 6); N.faceTo(T.x, T.z); await new Promise(r => setTimeout(r, 3500)); document.querySelectorAll('.ov').forEach(o => o.remove()) }); await wait(1500); await shot('1-fish-outside');
    const inF = await E(async () => { const N = window.__ng; document.querySelectorAll('.ov').forEach(o => o.remove()); N.kshopDoor('fish'); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop.k });
    ok(inF === 'k_fish', 'walked into the fish market');
    if (inF === 'k_fish') { ok(await at(-1.6, -.6) === 'kfstall', 'fish: A at the stall'); await wait(3200); await shot('2-fish-room'); ok(await at(-2.3, 1.4) === 'kfpearl', 'fish: A at the pearl barrel'); ok(await at(2.3, -.6) === 'kfice', 'fish: A at the ice chest'); ok(await at(1.5, 1.7) === 'talk', 'fish: the counter talks') }
    let r = await E(() => { const N = window.__ng, F = N.ksFishDay(), f = Object.keys(F.left)[0], c0 = N.S.coin; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openKShop('fish'); document.querySelector(`[data-kb="${f}"]`).click(); return { f, paid: c0 - N.S.coin, have: N.S.fish[f], left: N.ksFishDay().left[f], n: Object.keys(F.left).length } }); await shot('3-fish-shop');
    ok(r.n === 4 && r.paid > 0 && r.have >= 1 && r.left === 1, 'fish: 4 rare fish today · bought one ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng, g0 = N.S.gem; N.pearlSwap(); return { gem: N.S.gem - g0, pearl: N.S.ingr.pearl } }); ok(r.gem === 5 && r.pearl === 1, '🦪 3 pearls → 💎 5');
    r = await E(() => { const N = window.__ng, c0 = N.S.coin; document.querySelectorAll('.ov').forEach(o => o.remove()); N.iceSell(); document.querySelector('[data-is="carp"]').click(); return N.S.coin - c0 }); ok(r === Math.round(25 * .5), '🧊 sells fish at 50% (' + r + ')');
    await E(async () => { const N = window.__ng; document.querySelectorAll('.ov').forEach(o => o.remove()); N.hinExit(); await new Promise(r => setTimeout(r, 1500)) });
    // 🌿 herbalist
    const inH = await E(async () => { const N = window.__ng; N.kshopDoor('herb'); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop.k });
    ok(inH === 'k_herb', 'walked into the herbalist');
    if (inH === 'k_herb') { ok(await at(-1.7, -1.4) === 'khpot', 'herb: A at the planters'); await wait(3200); await shot('4-herb-room'); ok(await at(-2.2, 1.75) === 'khtea', 'herb: A at the tea table'); ok(await at(1.4, -1.7) === 'khshop', 'herb: A at the shelf') }
    r = await E(() => { const N = window.__ng; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openPots(); document.querySelector('[data-pp="0"]').click(); const p = N.S.ks.pots[0]; N.S.dayN = (N.S.dayN || 0) + 1; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openPots(); const h0 = N.S.ingr.glowherb || 0; document.querySelector('[data-ph="0"]').click(); return { planted: !!p, got: (N.S.ingr.glowherb || 0) - h0, flower: N.S.ingr.flower } }); await shot('5-pots');
    ok(r.planted && r.got === 1 && r.flower === 2, '🪴 plant a flower → a glowing herb the next day ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng; N.S.en = 1; document.querySelectorAll('.ov').forEach(o => o.remove()); N.MINI.force = 2; N.herbTea(); return 1 }); await wait(300); for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(150) } await E(() => document.querySelector('#mOk').click()); await wait(300);
    ok(await E(() => window.__ng.S.en >= window.__ng.pStats().en - .5), '🍵 tea = ⚡ full'); ok(await E(() => window.__ng.herbTea() === false), '🍵 once a day');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
