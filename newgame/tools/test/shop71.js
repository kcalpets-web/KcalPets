/* v5.71 ✅ (designer · docs/art/shop-smith-mock.png · shop-tools-mock.png) ⚒️ smith room: anvil = forge it yourself (stars) · rack = enhance · barrel = quench · 🛠️ tools room: workbench · grinding wheel · tool wall
   NODE_PATH=$(npm root -g) node newgame/tools/test/shop71.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8983, OUT = process.argv[2] || '/tmp/ng_shop71', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ mats: { wood: 40, stone: 40, iron: 20, copper: 20, coal: 20, fiber: 20, leather: 10, bamboo: 10 } })); const E = (f, a) => pg.evaluate(f, a), shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    const room = async k => E(async k => { const N = window.__ng, i = N.D.SHOPS.findIndex(s => s.k === k); document.querySelectorAll('.ov').forEach(o => o.remove()); if (N.HINON) N.hinExit(); await new Promise(r => setTimeout(r, 1500)); N.S.time = 600; N.S.shops[k] = N.S.shops[k] || 1; N.openShopBuilding(i); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop && N.HIN.shop.k }, k);
    const at = async (lx, lz) => { await E(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMe(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); return E(() => window.__ng.CTX && window.__ng.CTX.k) };
    // 1 · the smith's room
    ok(await room('smith') === 'smith', 'walked into the smith');
    ok(await at(-.6, .2) === 'sforge', 'smith: A at the anvil = 🔨 forge'); await wait(3200); await shot('1-smith-anvil');
    ok(await at(1.6, -1.7) === 'srack', 'smith: A at the weapon rack = 🗡️ enhance');
    ok(await at(-2.6, .5) === 'squench', 'smith: A at the barrel = 🪣 quench');
    ok(await at(1.5, 1.7) === 'talk', 'smith: the counter still talks');
    // 2 · forge it yourself: recipe 0 → heat + 5 strikes (all perfect) → ⭐⭐⭐ → +2
    let r = await E(() => { const N = window.__ng, R = N.D.FORGE[0]; for (const [k, n] of Object.entries(R.need)) N.S.mats[k] = (N.S.mats[k] || 0) + n + 2; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openForgeX(true); const b = document.querySelector('[data-fr="0"]'); if (b) b.click(); return !!b });
    ok(r, 'forge: recipe 0 filled'); await wait(300); await E(() => document.querySelector('#fGo').click()); await wait(500);
    ok(await E(() => !!document.querySelector('.manvil') && !!document.querySelector('#mHit')), 'forge: the mini-game opens'); await shot('2-forge-heat');
    await E(() => { window.__ng.MINI.force = 2 }); for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(150) } await shot('3-forge-hits');
    for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(150) }
    ok(await E(() => /สมบูรณ์แบบ/.test((document.querySelector('.mres') || {}).textContent || '')), 'forge: 6 perfect taps = ⭐⭐⭐'); await shot('4-forge-result');
    const n0 = await E(() => window.__ng.S.bag.length); await E(() => document.querySelector('#mOk').click()); await wait(500);
    r = await E(() => { const N = window.__ng, it = N.S.bag[N.S.bag.length - 1]; return { n: N.S.bag.length, q: it.q, t: it.t } }); ok(r.n === n0 + 1 && r.q === 3, 'forge: the weapon is made with ⭐⭐⭐ (+2) ' + JSON.stringify(r));
    // skip = a plain forge
    await E(() => { const N = window.__ng, R = N.D.FORGE[0]; N.MINI.force = null; for (const [k, n] of Object.entries(R.need)) N.S.mats[k] = (N.S.mats[k] || 0) + n + 2; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openForgeX(true); document.querySelector('[data-fr="0"]').click() }); await wait(300); await E(() => document.querySelector('#fGo').click()); await wait(400); await E(() => document.querySelector('#mSkip').click()); await wait(500);
    ok(await E(() => { const N = window.__ng, it = N.S.bag[N.S.bag.length - 1]; return !it.q }), 'forge: ⏩ skip = an ordinary weapon');
    ok(await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openForgeX(); const R = window.__ng.D.FORGE[0]; return true }), 'menu forge still opens');
    // 3 · quench / sharpen: a worn item back to full with a perfect stop
    r = await E(() => { const N = window.__ng, it = N.S.bag.find(i => N.D.ITEMS[i.t] && N.D.ITEMS[i.t].slot === 'sword'); it.d = 2; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openSharpen('quench'); const b = document.querySelector(`[data-sp="${it.id}"]`); b && b.click(); return { id: it.id, ok: !!b } });
    ok(r.ok, 'quench: the worn weapon is listed'); await wait(300); await E(() => { window.__ng.MINI.force = 2; document.querySelector('#mHit').click() }); await wait(400); await shot('5-quench'); await E(() => document.querySelector('#mHit').click()); await wait(300);
    ok(await E(id => { const N = window.__ng, it = N.S.bag.find(i => i.id === id); return it.d >= N.itemStatsX(it).dur - .01 }, r.id), 'quench: a perfect stop = full durability (free)'); await shot('6-quench-done');
    r = await E(() => { const N = window.__ng, it = N.S.bag.find(i => N.D.ITEMS[i.t] && N.D.ITEMS[i.t].slot === 'sword'); it.d = 0; const mx = N.itemStatsX(it).dur, f = N.sharpFix(it, 0); return [it.d / mx, f.f] }); ok(r[0] >= .59 && r[0] <= .61, 'sharpen: the worst stop still gives back 60% (' + r + ')');
    // 4 · the tool maker
    ok(await room('tools') === 'tools', 'walked into the tool maker');
    ok(await at(-1.6, .1) === 'tbench', 'tools: A at the workbench = 🪚'); await wait(3200); await shot('7-tools-bench');
    ok(await at(-2.3, 1.5) === 'tgrind', 'tools: A at the grinding wheel = ⚙️');
    ok(await at(-1, -1.6) === 'twall', 'tools: A at the tool wall = 🪓');
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openBench() }); await wait(500); await shot('8-bench');
    const bn = await E(() => { const b = document.querySelector('[data-bn]:not([disabled])'); if (b) { b.click(); return b.dataset.bn } return null });
    if (bn != null) { await wait(400); await E(() => { window.__ng.MINI.force = 2 }); for (let i = 0; i < 3; i++) { await E(() => { const h = document.querySelector('#mHit'); h && h.click() }); await wait(150) } ok(await E(() => (window.__ng.S.stat.benchMade || 0) >= 1), 'bench: made a tool yourself (' + bn + ')') } else ok(await E(() => !!document.querySelector('.ov.mini')), 'bench: opens (no recipe ready in this save)');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
