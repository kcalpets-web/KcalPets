/* v5.72 ✅ (designer · docs/art/shop-tailor-mock.png) 🪡 tailor room: 🧵 dye (🪙 400 / 800 weather · back free) · 👗 sew it yourself (⭐⭐⭐ = +1 warm/cool) · 🪞 mirror
   NODE_PATH=$(npm root -g) node newgame/tools/test/tailor72.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8985, OUT = process.argv[2] || '/tmp/ng_tailor72', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ coin: 5000, mats: { wood: 40, fiber: 40, leather: 30, fur: 30, wool: 30, silk: 20, cotton: 30, hide: 20 } })); const E = (f, a) => pg.evaluate(f, a), shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    const room = async k => E(async k => { const N = window.__ng, i = N.D.SHOPS.findIndex(s => s.k === k); document.querySelectorAll('.ov').forEach(o => o.remove()); N.S.time = 600; N.S.shops[k] = N.S.shops[k] || 1; N.openShopBuilding(i); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop && N.HIN.shop.k }, k);
    const at = async (lx, lz) => { await E(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMe(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); for (let i = 0; i < 12 && !(await E(() => window.__ng.CTX && window.__ng.CTX.k)); i++) await wait(400);   /* slow frames: the A-context is set on a later tick */ return E(() => window.__ng.CTX && window.__ng.CTX.k) };
    ok(await room('tailor') === 'tailor', 'walked into the tailor');
    ok(await at(-1.9, -.9) === 'tsew', 'tailor: A at the dress forms = 🪡 sew'); await wait(3200); await shot('1-tailor-forms');
    ok(await at(.9, -1.7) === 'tdye', 'tailor: A at the cloth rolls = 🧵 dye');
    ok(await at(-2.3, 1.5) === 'tsew', 'tailor: A at the sewing table = 🪡 sew');
    ok(await at(2.7, .3) === 'tmirror', 'tailor: A at the mirror = 🪞');
    ok(await at(1.5, 1.7) === 'talk', 'tailor: the counter still talks');
    // dye: wear a body piece · pick red · price · the look changes · back = free
    let r = await E(() => { const N = window.__ng, ks = Object.keys(N.D.WEAR).filter(k => N.D.WEAR[k].slot === 'body' && N.D.WEAR[k].col && !N.D.WEAR[k].warm && !N.D.WEAR[k].cool && !N.D.WEAR[k].swim), k = ks[0]; (N.S.clothes = N.S.clothes || {})[k] = 1; N.S.wear.body = k; return { k, cost: N.dyeCost(k) } });
    ok(r.cost === 400, 'dye: an ordinary piece costs 🪙 400');
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openDye() }); await wait(500); await shot('2-dye');
    const c0 = await E(() => window.__ng.S.coin); await E(() => document.querySelector('[data-dc2="#5a9ae0"]').click()); await wait(400);
    r = await E(k => { const N = window.__ng; return { paid: N.S.coin, top: N.wornLook().top, dye: (N.S.dye || {})[k] } }, r.k); ok(c0 - r.paid === 400 && r.top === '#5a9ae0', 'dye: blue for 🪙 400 · the top is blue ' + JSON.stringify(r)); await shot('3-dye-blue');
    await E(() => document.querySelector('#dyBack').click()); await wait(300); ok(await E(() => window.__ng.S.coin) === r.paid, 'dye: back to its own colour = free');
    ok(await E(() => { const N = window.__ng, k = Object.keys(N.D.WEAR).find(k => N.D.WEAR[k].warm || N.D.WEAR[k].cool); return N.dyeCost(k) === 800 }), 'dye: a weather piece costs 🪙 800');
    ok(await E(() => document.querySelectorAll('.dyep .lk').length === 3), 'dye: gold / silver / rainbow locked (gacha)');
    // sew: a tailor recipe → 6 perfect stitches → owned + ⭐⭐⭐
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openSew() }); await wait(500); await shot('4-sew-list');
    const sw = await E(() => { const b = document.querySelector('[data-sw]:not([disabled])'); if (!b) return null; const ci = +b.dataset.sw; b.click(); return ci });
    if (sw != null) { await wait(400); await E(() => { window.__ng.MINI.force = 2 }); for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(150) } await shot('5-sew-stitch'); for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#mHit').click()); await wait(150) }
      ok(await E(() => /ประณีต/.test((document.querySelector('.mres') || {}).textContent || '')), 'sew: 6 perfect stitches = ⭐⭐⭐'); await shot('6-sew-done'); await E(() => document.querySelector('#mOk').click()); await wait(400);
      r = await E(ci => { const N = window.__ng, R = N.D.CRAFT[ci], k = R.give.wear, X = N.D.WEAR[k]; return { own: !!(N.S.clothes || {})[k], q: (N.S.sewQ || {})[k], wx: !!(X.warm || X.cool) } }, sw); ok(r.own && r.q === 3, 'sew: the piece is yours · ⭐⭐⭐ kept ' + JSON.stringify(r));
    } else ok(await E(() => !!document.querySelector('.ov.mini')), 'sew: opens (no recipe known in this save)');
    // ⭐⭐⭐ on a warm piece = +1
    r = await E(() => { const N = window.__ng, k = Object.keys(N.D.WEAR).find(k => N.D.WEAR[k].warm && N.D.WEAR[k].slot === 'body'); N.S.wear = { body: k }; const a = N.wearSum().warm; (N.S.sewQ = N.S.sewQ || {})[k] = 3; const b2 = N.wearSum().warm; delete N.S.sewQ[k]; return [a, b2] }); ok(r[1] === r[0] + 1, 'sew: ⭐⭐⭐ warm piece = warmth +1 (' + r + ')');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
