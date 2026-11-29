/* v5.83 ✅ (designer: a drawing — a circle with a worm in it) 🪱 the desert worms are roaming traps: sand mounds that wander within 50 m of home · inside 12 m without sneaking / a camel → a bite at once · roads / standing still / sneaking = safe
   NODE_PATH=$(npm root -g) node newgame/tools/test/wtrap83.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8995, OUT = process.argv[2] || '/tmp/ng_wtrap83', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, sandTip: 1 }, has: { sword: 1 }, time: 600, dayN: 4, quest: 99, en: 999, coin: 500, ktip: { asrah: 1 }, kseen: { asrah: 1 }, restored: { asrah: 1 } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a), clr = () => E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const st = await E(() => { const N = window.__ng, L = N.wtAll(); return { n: L.length, onRoad: L.filter(w => N.roadD(w.x, w.z) < N.D.WTRAP.road).length, sand: L.every(w => N.onSand(w.x, w.z)) } });
    ok(st.n >= 25 && st.onRoad === 0 && st.sand, `worms spread over asrah's sand (${st.n} · none on a road)`);
    // stand by a worm (away from roads) and watch it
    const w0 = await E(() => { const N = window.__ng, L = N.wtAll(), K = N.KINGDOMS.asrah; const w = L.map(w => [Math.hypot(w.x - K.x, w.z - K.z), w]).sort((a, b) => a[0] - b[0])[3][1]; window.__w = w; document.querySelectorAll('.ov').forEach(o => o.remove()); N.placeMe(w.x + 18, w.z + 10); return [w.x, w.z] }); await wait(3000); await clr();
    let v = await E(() => window.__ng.WTV.filter(m => m.visible).length); ok(v >= 1, `a sand mound shows where a worm is (${v} near)`);
    for (let i = 0; i < 4; i++) { await clr(); await wait(2500) }
    const w1 = await E(() => [window.__w.x, window.__w.z, Math.hypot(window.__w.x - window.__w.hx, window.__w.z - window.__w.hz)]); ok(Math.hypot(w1[0] - w0[0], w1[1] - w0[1]) > .5 && w1[2] <= 50.5, `it roams (moved ${Math.hypot(w1[0] - w0[0], w1[1] - w0[1]).toFixed(1)} m · ${w1[2].toFixed(0)} m from home)`);
    await E(() => { const N = window.__ng, w = window.__w, q = N.me, dx = q.x - w.x, dz = q.z - w.z; window.__ngCam = { p: [w.x + 6, N.groundH(w.x, w.z) + 4.5, w.z + 7], l: [w.x, N.groundH(w.x, w.z), w.z] } }); await wait(1500); await clr(); await pg.screenshot({ path: OUT + '/1-mound.png' }); await E(() => { window.__ngCam = null });
    const walk = async (ms, o = {}) => { await E(() => { window.__ng.S.hp = null }); const n0 = await E(() => window.__ng.SANDT.n || 0); await E(o => { const N = window.__ng; N.setCrouch(!!o.sneak); Object.assign(N.joy, { on: !o.still, x: 0, z: -1 }) }, o); const why = new Set(), t0 = Date.now(); while (Date.now() - t0 < ms) { why.add(await E(() => window.__ng.SANDT.why)); await wait(200) } await E(() => { const N = window.__ng; N.joy.on = false; N.setCrouch(false) }); return { bites: (await E(() => window.__ng.SANDT.n || 0)) - n0, why: [...why] } };
    const pin = () => E(() => { const N = window.__ng, q = N.me, w = window.__w; Object.assign(w, { x: q.x, z: q.z, tx: q.x, tz: q.z, hx: q.x, hz: q.z, wait: 1e9 }) });
    // into the ring, walking → a bite at once
    await E(() => { const N = window.__ng, w = window.__w; N.placeMe(w.x + 20, w.z) }); await wait(5000); await clr();
    await E(() => { const N = window.__ng, q = N.me; for (const w of N.wtAll()) if (Math.hypot(w.x - q.x, w.z - q.z) < 60) { w.x += 300; w.z += 300; w.tx = w.x; w.tz = w.z; w.hx = w.x; w.hz = w.z } });   /* clear the ground round you */
    let r = await walk(2500); ok(r.bites === 0, 'outside every ring: no bite ' + JSON.stringify(r));
    await pin(); r = await walk(900); ok(r.bites >= 1, 'walk into the ring → it bites at once ' + JSON.stringify(r)); await pg.screenshot({ path: OUT + '/2-bite.png' });
    await pin(); r = await walk(2500, { sneak: 1 }); ok(r.bites === 0 && r.why.includes('sneak'), 'sneaking inside the ring = safe ' + JSON.stringify(r));
    await pin(); r = await walk(2500, { still: 1 }); ok(r.bites === 0, 'standing still inside the ring = safe ' + JSON.stringify(r));
    // a road: put a worm by the road and walk along it
    const road = await E(() => { const N = window.__ng, K = N.KINGDOMS.asrah; for (let rr = 30; rr < 300; rr += 4) for (let a = 0; a < 32; a++) { const x = K.x + Math.cos(a / 32 * 6.283) * rr, z = K.z + Math.sin(a / 32 * 6.283) * rr; if (N.onSand(x, z) && N.roadD(x, z) < .6) return [x, z] } return null });
    if (road) { await E(r => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.placeMe(r[0], r[1]) }, road); await wait(5000); await clr(); await pin(); const rr = await walk(1500); ok(rr.bites === 0 && rr.why.includes('road'), 'on the road: the worm cannot bite ' + JSON.stringify(rr)) }
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
