/* v5.85 ✅ (designer) 🛡️ safe zones: 120 m round each restored capital = no monsters (animals only) · camps / golems / light stones moved out to 150+ m · a ring of flags · a word when you cross
   NODE_PATH=$(npm root -g) node newgame/tools/test/safez85.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8993, OUT = process.argv[2] || '/tmp/ng_safez85', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 600, dayN: 4, quest: 99, en: 999, coin: 500, ktip: { sylvaren: 1, frosthelm: 1 }, kseen: { sylvaren: 1, frosthelm: 1 }, restored: { navalee: 1, sylvaren: 1 } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a), clr = () => E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    let r = await E(() => { const N = window.__ng, C = k => N.szCaps().find(c => c.k === k); const sv = C('sylvaren'), fh = C('frosthelm'); return { sv: N.kSafe(sv.x, sv.z), svEdge: N.kSafe(sv.x + 125, sv.z), fh: N.kSafe(fh.x, fh.z), lum: N.szCaps().some(c => c.k === 'luminia') } });
    ok(r.sv === 'sylvaren' && !r.svEdge && !r.fh && !r.lum, 'safe = 120 m round a restored capital only (luminia none) ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng, R = N.D.SAFEZ.r, bad = []; for (const c of N.szCaps()) { for (const w of N.WC) if (!w.fort && Math.hypot(w.x - c.x, w.z - c.z) < R + 25) bad.push('camp ' + w.id + '@' + c.k); for (const l of N.LSTONES) if (Math.hypot(l.x - c.x, l.z - c.z) < R + 25) bad.push('stone@' + c.k); if (N.D.GOLEMS[c.k]) { const g = N.golemLairX(c.k); if (Math.hypot(g.x - c.x, g.z - c.z) < R + 25) bad.push('golem@' + c.k) } } return bad });
    ok(!r.length, 'no camp, golem or light stone within 145 m of a capital ' + r.join(', '));
    // a goblin set down inside the zone leaves (when you are not right there) · one outside stays
    r = await E(async () => { const N = window.__ng, c = N.szCaps().find(c => c.k === 'sylvaren'); document.querySelectorAll('.ov').forEach(o => o.remove()); N.placeMe(c.x + 55, c.z); await new Promise(r => setTimeout(r, 3000)); const a = N.monSpawn('goblin', c.x + 20, c.z), o = N.monSpawn('goblin', c.x + 135, c.z); await new Promise(r => setTimeout(r, 4000)); return { inside: N.mons.includes(a), outside: N.mons.includes(o), walk: N.walkMonHX ? 0 : 0 } });
    ok(!r.inside && r.outside, 'a monster inside the zone goes away · outside it stays ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng, c = N.szCaps().find(c => c.k === 'sylvaren'); const deer = N.monSpawn('deer', c.x + 40, c.z + 10); return new Promise(res => setTimeout(() => res(N.mons.includes(deer)), 3000)) }); ok(r, 'animals stay inside the zone');
    // the flags + the word when you cross
    ok(await E(() => !!window.__ng.SZV.sylvaren && window.__ng.SZV.sylvaren.visible && !window.__ng.SZV.frosthelm), 'a ring of flags round sylvaren (none round a captured kingdom)');
    await E(() => { const N = window.__ng, c = N.szCaps().find(c => c.k === 'sylvaren'); N.placeMe(c.x + 140, c.z) }); await wait(5000); await clr();
    await E(() => { const N = window.__ng, c = N.szCaps().find(c => c.k === 'sylvaren'); N.placeMe(c.x + 112, c.z) }); await wait(1500);
    r = await E(() => (document.getElementById('toast') || {}).innerText || ''); ok(/เข้าเขตปลอดภัย/.test(r), 'crossing in: "🛡️ เข้าเขตปลอดภัย" (' + r.replace(/\s+/g, ' ').slice(0, 40) + ')');
    await E(() => { const N = window.__ng, c = N.szCaps().find(c => c.k === 'sylvaren'), y = N.groundH(c.x + 120, c.z); window.__ngCam = { p: [c.x + 135, y + 6, c.z - 8], l: [c.x + 112, y + 1.5, c.z + 22] } }); await wait(1500); await clr(); await pg.screenshot({ path: OUT + '/1-border.png' }); await E(() => { window.__ngCam = null });
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
