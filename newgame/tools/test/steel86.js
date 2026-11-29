/* v5.86 ✅ (designer) 🧣 warm cloth → a warm cap + suit at the tailor · 🔩 steel → sword / greatsword / shield at the anvil · 🪱 sand mounds puff a little dust
   NODE_PATH=$(npm root -g) node newgame/tools/test/steel86.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8992, OUT = process.argv[2] || '/tmp/ng_steel86', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, forgeDone: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, coin: 90000, mats: { steel: 12, coal: 4, wood: 4, hide: 4, warmCloth: 6 }, shops: { tailor: 1, smith: 1 } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(2500);
    const E = (f, a) => pg.evaluate(f, a), clr = () => E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    let r = await E(() => { const N = window.__ng, out = {}; for (const t of ['steelSword', 'steelGreat', 'steelShield']) { const g = new N.THREEX.Group(); N.itemMeshX(g, t); let n = 0; g.traverse(o => { if (o.isMesh) n++ }); out[t] = n } return out });
    ok(Object.values(r).every(n => n > 2), '3 steel pieces have a model ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng; return ['steelSword', 'steelGreat', 'steelShield'].map(t => N.D.FORGE.some(f => f.t === t && f.need.steel)) }); ok(r.every(Boolean), 'the anvil knows 3 steel recipes');
    r = await E(() => { const N = window.__ng, C = N.D.CRAFT.filter(c => c.need.warmCloth); return C.map(c => c.give.wear + ':' + N.D.WEAR[c.give.wear].warm) }); ok(r.length === 2 && r.every(x => /:2$/.test(x)), 'the tailor sews 2 warm-cloth pieces (warm ×2) ' + r.join(' '));
    // order the suit at the tailor
    r = await E(() => { const N = window.__ng, ci = N.D.CRAFT.findIndex(c => c.give.wear === 'woolcoat'), c0 = N.S.coin; document.querySelectorAll('.ov').forEach(o => o.remove()); N.makerOrder(ci); return { ci, paid: c0 - N.S.coin, cloth: N.S.mats.warmCloth, suit: !!N.S.clothes.woolcoat, legs: !!N.S.clothes.L_woolcoat } }); await wait(800); await clr(); ok(r.suit && r.legs, 'ordered at the tailor: the suit and its trousers at once ' + JSON.stringify(r));
    console.log('order', JSON.stringify(r)); r = await E(() => { const N = window.__ng; N.giveWear('woolcoat'); N.S.wear = Object.assign(N.S.wear || {}, { body: 'woolcoat', legs: 'L_woolcoat', head: 'h_woolcap' }); N.giveWear('h_woolcap'); N.wearView(); return { c: !!N.S.clothes.woolcoat, l: !!N.S.clothes.L_woolcoat } });
    await wait(1500); await pg.screenshot({ path: OUT + '/1-woolsuit.png' });
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
