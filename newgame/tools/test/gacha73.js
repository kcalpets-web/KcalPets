/* v5.73 ✅ (designer · docs/art/shop-gacha-mock.png) 🎰 rotating machines: 🌞 day · 📅 week · 🌙 month · seeded line-ups · featured + pity · dye colours · the room's machines
   NODE_PATH=$(npm root -g) node newgame/tools/test/gacha73.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8987, OUT = process.argv[2] || '/tmp/ng_gacha73', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ tickets: 200 })); const E = (f, a) => pg.evaluate(f, a), shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    // line-ups: the same within a round · day ≠ next day · rarities by machine · the featured is in the line-up
    let r = await E(() => { const N = window.__ng, a = N.gLine('day'), b = N.gLine('day'), w = N.gLine('week'), m = N.gLine('month'); return { same: a.L.map(g => g.id).join() === b.L.map(g => g.id).join(), dn: a.L.length, wn: w.L.length, mr: Math.min(...m.L.map(g => g.r)), dr: Math.max(...a.L.map(g => g.r)), feat: w.L.some(g => g.id === w.feat.id) && w.feat.r === 2, mfeat: m.feat.r, keys: [a.key, w.key, m.key] } });
    ok(r.same && r.dn === 6 && r.wn === 8, 'line-ups: steady within a round · 6 / 8 pieces ' + JSON.stringify(r.keys)); ok(r.dr <= 1 && r.mr >= 1 && r.feat && r.mfeat === 3, 'rarities: day ⚪🔵 · month 🔵+ · featured 🟣 week / 🟡 month');
    r = await E(() => { const N = window.__ng, t = new Date(2026, 11, 1), k1 = N.gRoundKey('week', t), k2 = N.gRoundKey('week', new Date(2026, 11, 6)), k3 = N.gRoundKey('week', new Date(2026, 11, 7)); return [k1 === k2, k1 !== k3] }); ok(r[0] && r[1], 'the week turns over on Monday');
    // spinning: cost · ×10 = 9 · a 🟣+ in ×10 · pity gives the featured
    r = await E(() => { const N = window.__ng, t0 = N.S.tickets; N.gSpinR('day', 1); const t1 = N.S.tickets; const o = N.gSpinR('week', 10); const t2 = N.S.tickets; return { c1: t0 - t1, c10: t1 - t2, n: o.length, top: Math.max(...o.map(g => g.r)) } }); ok(r.c1 === 1 && r.c10 === 18 && r.n === 10 && r.top >= 2, 'spin: 🌞 = 🎟️1 · 📅 ×10 = 🎟️18 · a 🟣+ inside ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng, L = N.gLine('month'); N.S.tickets = 500; let got = false; for (let i = 0; i < 6 && !got; i++) { N.gSpinR('month', 10); got = N.gOwnedX(L.feat) } return { got, feat: L.feat.id } }); ok(r.got, 'pity: the month featured arrives by 50 spins ' + r.feat);
    // dye colours from the gacha
    r = await E(() => { const N = window.__ng, g = N.gPool().find(g => g.type === 'dye' && g.k === 'ทอง'); N.gGrantX(g); return !!(N.S.dyeSp || {})['ทอง'] }); ok(r, 'a dye colour won = unlocked at the tailor');
    // the screens
    await E(() => { document.querySelectorAll('.ov,.grev').forEach(o => o.remove()); window.__ng.openGachaR('week') }); await wait(500); await shot('1-week');
    ok(await E(() => document.querySelectorAll('.grl i').length === 8 && !!document.querySelector('.gft')), 'screen: 8 pieces + the featured');
    await E(() => document.querySelector('[data-grt="month"]').click()); await wait(400); await shot('2-month');
    await E(() => document.querySelector('[data-gr="1"]').click()); await wait(800); ok(await E(() => !!document.querySelector('.grev')), 'spin ×1 → the reveal'); await shot('3-reveal'); await E(() => { const r = document.querySelector('.grev button'); r && r.click() }); await wait(300);
    // the room
    const room = await E(async () => { const N = window.__ng, i = N.D.SHOPS.findIndex(s => s.k === 'gacha'); document.querySelectorAll('.ov,.grev').forEach(o => o.remove()); N.S.time = 600; N.S.shops.gacha = N.S.shops.gacha || 1; N.openShopBuilding(i); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.HINON && N.HIN.shop && N.HIN.shop.k });
    ok(room === 'gacha', 'walked into the gacha shop');
    const at = async (lx, lz) => { await E(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMe(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); for (let i = 0; i < 12 && !(await E(() => window.__ng.CTX && window.__ng.CTX.k)); i++) await wait(400);   /* slow frames: the A-context is set on a later tick */ return E(() => window.__ng.CTX && window.__ng.CTX.k) };
    ok(await at(-2.5, -.9) === 'gday', 'room: machine 1 = 🌞 day'); await wait(3200); await shot('4-room');
    ok(await at(-1.4, -.9) === 'gweek', 'room: machine 2 = 📅 week'); ok(await at(-.3, -.9) === 'gmonth', 'room: machine 3 = 🌙 month'); ok(await at(2.6, -.6) === 'gshelf', 'room: the prize shelf = 🏆');
    await E(() => window.__ng.CTX.go()); await wait(500); ok(await E(() => document.querySelectorAll('.gpi').length >= 12), 'shelf: the catalogue (✨)');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
