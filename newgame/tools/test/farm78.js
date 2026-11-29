/* v5.78 ✅ (playtest video) farm buildings (fish pond · pens · granary) can be placed on the home isle's farmland · not only the 6×3 vegetable bed · not off the isle
   NODE_PATH=$(npm root -g) node newgame/tools/test/farm78.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8997, OUT = process.argv[2] || '/tmp/ng_farm78', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ coin: 9000, mats: { stone: 99, grass: 99, wood: 99 } })); const E = (f, a) => pg.evaluate(f, a);
    const r = await E(() => { const N = window.__ng, out = { ok: {}, why: {} }; for (const k of ['fishpond', 'poultry', 'livestock', 'granary']) { let n = 0, why = {}; for (let x = -40; x <= 60; x += 2) for (let z = -40; z <= 40; z += 2) { if (!N.inIsleX(x, z) || N.isleBandX(x, z) !== 2) continue; const w = N.canBuildX(k, x, z, 0); if (!w) n++; else why[w] = (why[w] || 0) + 1 } out.ok[k] = n; out.why[k] = Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 2) } out.off = N.canBuildX('fishpond', 200, 40, 0); return out });
    console.log(JSON.stringify(r));
    for (const k of ['fishpond', 'poultry', 'livestock', 'granary']) ok(r.ok[k] > 3, `${k}: placeable on the farmland (${r.ok[k]} spots)`);
    ok(!!r.off && /เกาะบ้าน|ฟาร์ม|พื้น/.test(r.off), 'off the isle: refused (' + r.off + ')');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
