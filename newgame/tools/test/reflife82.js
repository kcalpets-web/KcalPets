/* v5.82 ✅ (designer) ⛺ the refugees' day: breakfast round the fire → the harbour market / foraging within 100 m / chores at camp → home → round the fire → bed (the inn)
   NODE_PATH=$(npm root -g) node newgame/tools/test/reflife82.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8996, OUT = process.argv[2] || '/tmp/ng_reflife82', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 420, dayN: 4, quest: 99, en: 999, coin: 500 })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => { window.__refFast = 6 });
    const E = (f, a) => pg.evaluate(f, a), clr = () => E(() => document.querySelectorAll('.ov').forEach(o => o.remove())), shot = async n => { await clr(); await wait(400); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    const P = await E(() => { const N = window.__ng, s = N.REFSEAT; let x = 0, z = 0; for (const t of s) { x += t.x; z += t.z } return [x / s.length, z / s.length] });   // the fire
    const setT = t => E(t => { window.__ng.S.time = t }, t), refs = () => E(() => Object.entries(window.__ng.KNPC).filter(([, a]) => a.ref).map(([key, a]) => { const p = a.A.root.position, T = window.__ng.refTarget(key, a.k, a.n, [0, 0]); return { key, x: p.x, z: p.z, vis: a.A.root.visible, pose: a.A.pose || '', role: window.__ng.refRole(a.n), T } }));
    ok(await E(() => window.__ng.refList().length) >= 10, 'there are refugees (all kingdoms captured)');
    // 🌅 07:00 breakfast round the fire
    await setT(420); await E(P => window.__ng.placeMe(P[0] + 11, P[1] + 3), P); for (let i = 0; i < 30; i++) { await clr(); await wait(2000); const r = await refs(); if (r.length >= 8 && r.filter(x => x.pose === 'sit').length >= r.length * .6) break } await clr();
    let L = await refs(); const sit = L.filter(r => r.pose === 'sit').length; ok(L.length >= 8 && sit >= L.length * .6, `07:00 round the fire: ${sit}/${L.length} sitting`);
    await E(P => { window.__ngCam = { p: [P[0] - 3, 0 + 11, P[1] + 13], l: [P[0], 0 + .5, P[1]] }; const N = window.__ng, y = N.groundH(P[0], P[1]); window.__ngCam.p[1] += y; window.__ngCam.l[1] += y }, P); await wait(1200); await shot('1-breakfast'); await E(() => { window.__ngCam = null });
    // ☀️ 10:00 the day: market / forage / camp (you are far away → they are where the day takes them)
    await setT(600); await E(P => window.__ng.placeMe(P[0] + 100, P[1] - 60), P); for (let i = 0; i < 4; i++) { await clr(); await wait(1500) } L = await refs();
    const roles = L.reduce((a, r) => (a[r.role] = (a[r.role] || 0) + 1, a), {}); console.log('roles', JSON.stringify(roles));
    ok(roles.market > 0 && roles.forage > 0, 'the day: some go to market, some forage ' + JSON.stringify(roles));
    const HB = await E(() => { const N = window.__ng; return [N.D.VANEYA.harbour.x, N.D.VANEYA.harbour.z] });
    const mk = L.filter(r => r.role === 'market'), fo = L.filter(r => r.role === 'forage');
    ok(mk.every(r => Math.hypot(r.x - HB[0], r.z - HB[1]) < 62), 'market-goers stand at the harbour stalls');
    ok(fo.every(r => { const d = Math.hypot(r.T[0] - P[0], r.T[1] - P[1]); return d > 20 && d < 105 }), 'foragers head 25–100 m out from the camp');
    ok(await E(() => Object.values(window.__ng.KNPC).filter(a => a.ref).every(a => !window.__ng.waterAt(a.A.root.position.x, a.A.root.position.z))), 'nobody stands in the water');
    // 🚶 they walk (a path round the walls)
    await setT(600); const one = mk[0] || fo[0]; await E(([P, k]) => { const N = window.__ng, a = N.KNPC[k]; const H = N.npcHomeX ? 0 : 0; a.A.root.position.set(P[0] + 2, N.groundH(P[0] + 2, P[1] + 2), P[1] + 2); N.RL[k] = null; N.placeMe(P[0] + 14, P[1] - 8) }, [P, one.key]); await wait(800);
    const d0 = await E(k => { const N = window.__ng, a = N.KNPC[k], p = a.A.root.position, R = N.RL[k]; return { d: Math.hypot(p.x - R.T[0], p.z - R.T[1]), n: R.path.length } }, one.key); for (let i = 0; i < 12; i++) { await clr(); await wait(2000) }
    const d1 = await E(k => { const N = window.__ng, a = N.KNPC[k], p = a.A.root.position, R = N.RL[k]; return { d: Math.hypot(p.x - R.T[0], p.z - R.T[1]), i: R.i } }, one.key);
    ok(d1.d < d0.d - 3 || d1.i > 0, `a ${one.role}-goer walks from the camp (${d0.d.toFixed(0)} m → ${d1.d.toFixed(0)} m · ${d0.n} legs)`);
    await E(k => { const N = window.__ng, p = N.KNPC[k].A.root.position; N.placeMe(p.x + 6, p.z + 6); window.__ngCam = { p: [p.x + 5, p.y + 4, p.z + 6], l: [p.x, p.y + .8, p.z] } }, one.key); await wait(2500); await shot('2-walking'); await E(() => { window.__ngCam = null });
    // 🛒 the market (a shot)
    await E(HB => window.__ng.placeMe(HB[0] + 2, HB[1] + 6), HB); await wait(5000); await shot('3-market');
    // 🌿 a forager (a shot)
    if (fo[0]) { await E(f => { const N = window.__ng; N.placeMe(f.T[0] + 5, f.T[1] + 5) }, fo[0]); for (let i = 0; i < 4; i++) { await clr(); await wait(1500) } await E(k => { const p = window.__ng.KNPC[k].A.root.position; window.__ngCam = { p: [p.x + 3.5, p.y + 2.6, p.z + 4], l: [p.x, p.y + .6, p.z] } }, fo[0].key); await wait(1200); await shot('4-forage'); await E(() => { window.__ngCam = null });
      ok(await E(k => { const a = window.__ng.KNPC[k]; return !!a && a.A.root.visible }, fo[0].key), 'a forager is out in the wild') }
    // 🔥 20:00 round the fire
    await setT(1200); await E(P => window.__ng.placeMe(P[0] + 11, P[1] + 3), P); for (let i = 0; i < 30; i++) { await clr(); await wait(2000); L = await refs(); if (L.length && L.filter(x => x.pose === 'sit').length >= L.length * .6) break }
    ok(L.filter(r => r.pose === 'sit').length >= L.length * .6, `20:00 back round the fire (${L.filter(r => r.pose === 'sit').length}/${L.length})`);
    await E(P => { const N = window.__ng, y = N.groundH(P[0], P[1]); window.__ngCam = { p: [P[0] - 3, y + 11, P[1] + 13], l: [P[0], y + .5, P[1]] } }, P); await wait(1200); await shot('5-evening'); await E(() => { window.__ngCam = null });
    // 🌙 23:00 in bed (the inn)
    await setT(1380); await wait(3000); L = await refs(); ok(L.every(r => !r.vis), '23:00 everyone has gone to bed');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
