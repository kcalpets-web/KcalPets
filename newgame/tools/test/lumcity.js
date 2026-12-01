/* v3.25 🏰 the fallen capital of Luminia: the plateau · the cathedral door = the way to the storm lord · walls are solid · guards wait in the ruins · draw calls stay low
   NODE_PATH=$(npm root -g) node newgame/tools/test/lumcity.js outDir   (~2 min) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8839, OUT = process.argv[2] || '/tmp/nglum', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [], log = (...a) => console.log(...a);
  try {
    const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errs.push('PE ' + e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('ng_gfx', 'eco'); localStorage.setItem('ng_nozap', '1');
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, profile: { name: 't', guest: true }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, boatFixed: 1, titleSeen: 1 }, avatar: { hair: 'pony' }, has: { sword: 1 }, lvV: 1, lv: 50, time: 640, quest: 99, side: 'main' })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 60000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a); await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const info = await E(() => { const N = window.__ng, C = N.LUMCITY, L = N.KINGDOMS.luminia; return { sols: C.sols.length, door: C.door, plateau: +N.wildH(L.x + 10, L.z + 5).toFixed(2), edge: +N.wildH(L.x + 70, L.z).toFixed(2) } }); log('city', JSON.stringify(info));
    if (info.sols < 60) errs.push('too few solids in the city'); if (Math.abs(info.plateau - 7) > .3) errs.push('the city should stand on a flat plateau (h 7)');
    // walls are solid: a point on the city wall ring
    const solid = await E(() => { const N = window.__ng, L = N.KINGDOMS.luminia; let hit = 0, n = 0; for (let a = .2; a < 6.28; a += .3) { if ([0, 1.571, 3.142, 4.712, 6.283].some(g => Math.abs(a - g) < .16)) continue; n++; if (N.solHit(L.x + Math.cos(a) * 60, L.z + Math.sin(a) * 60, .4)) hit++ }   /* v5.44 the new wall (r 60 · 4 gates) */ return [hit, n] }); log('wall ring solid', solid); if (solid[0] < solid[1] * .5) errs.push('the city wall is not solid');
    // v3.25.1 nothing to walk through: rays from the sky over the whole city · a stone / wood hit taller than 1.3 m must be solid (arches, roof beams, leaning buttresses and the cathedral stairs are walkable)
    const leak = await E(async () => { const T = await import('/newgame/lib/three.module.min.js'), N = window.__ng, L = N.KINGDOMS.luminia, rc = new T.Raycaster(), meshes = []; N.TOWER.updateMatrixWorld(true); N.TOWER.traverse(o => { if (o.isMesh) meshes.push(o) }); let tall = 0, open = 0;
      for (let x = -48; x <= 48; x++) for (let z = -48; z <= 48; z++) { const wx = L.x + x, wz = L.z + z, g = N.groundH(wx, wz); rc.set(new T.Vector3(wx, g + 60, wz), new T.Vector3(0, -1, 0)); rc.far = 59.2; const h = rc.intersectObjects(meshes, false)[0]; if (!h || h.object.material.transparent) continue;
        const col = h.object.material.color && h.object.material.color.getHexString(); if (['4f8f3c', '6aa848', '5f8a3e', '4a7a34', 'a8704a'].includes(col) || h.point.y - g < 1.3) continue; tall++; if (!N.solHit(wx, wz, 0)) open++ } return { tall, open } });
    log('walk-through check', JSON.stringify(leak)); if (leak.open > leak.tall * .25) errs.push('too much of the city can be walked through ' + JSON.stringify(leak));
    // the gate is open (west side)
    const gate = await E(() => { const N = window.__ng, L = N.KINGDOMS.luminia; return !N.solHit(L.x - 60, L.z, .2) && !N.solHit(L.x - 40, L.z, .2) }); log('gate open', gate); if (!gate) errs.push('the main gate (west) is blocked');
    // go in: guards appear · the door pick opens the storm question
    await E(() => { const N = window.__ng, L = N.KINGDOMS.luminia; window.__keep = window.__keep || setInterval(() => { N.S.hp = N.pStats().hp }, 100); N.placeMe(L.x - 30, L.z); N.CAM.yaw = Math.PI / 2 }); await wait(12000);   /* v5.88 Lv 44–50 monsters here: stay standing (a faint wakes you at a checkpoint far away and the guards go) */ await pg.screenshot({ path: OUT + '/inside.png' });
    const g = await E(() => window.__ng.LUMG.mons.length); log('guards', g); if (g < 6) errs.push('no guards in the ruins');
    const perf = await E(() => window.__ng.info()); log('perf', JSON.stringify(perf)); if (perf.calls > 420) errs.push('too many draw calls in the city ' + perf.calls);
    const walk = await E(async () => { const N = window.__ng, d = N.LUMCITY.door, L = N.KINGDOMS.luminia; for (const m of [...N.mons]) N.hurtMon(m, 99999, 'dmg'); N.placeMe(L.x + 6.5, L.z + .5); N.walkTo(d.x - .5, d.z, null, .6);   /* from the plaza (past the fountain) up the stairs */ for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 500)); if (Math.hypot(N.me.x - d.x, N.me.z - d.z) < 2.2) break } return +Math.hypot(N.me.x - d.x, N.me.z - d.z).toFixed(1) }); log('walked from the plaza to the door, left', walk); if (walk > 2.6) errs.push('you cannot walk from the plaza up to the cathedral door');
    // v3.26 up the stairs, through the door, into the nave (on the stone base) · its side walls still hold you in
    /* v5.44 the grand stair: walking from the plaza ends up high, at the palace door */
    const up = await E(async () => { const N = window.__ng, d = N.LUMCITY.door, sl = ms => new Promise(r => setTimeout(r, ms)); N.placeMe(d.x - 9, d.z); await sl(600); N.walkTo(d.x - .3, d.z, null, .4); for (let i = 0; i < 60; i++) { await sl(400); if (Math.hypot(N.me.x - d.x, N.me.z - d.z) < 1.2) break } return { y: +(N.me.y - 7).toFixed(1), d: +Math.hypot(N.me.x - d.x, N.me.z - d.z).toFixed(1) } }); log('up the stair', JSON.stringify(up));
    if (!(up.y > 2)) errs.push('the grand stair should lift you to the palace door ' + JSON.stringify(up));
    await E(() => { const N = window.__ng, d = N.LUMCITY.door; for (const m of [...N.mons]) N.hurtMon(m, 99999, 'dmg'); N.placeMe(d.x - 1, d.z); N.PL.yaw = N.PL.yawT = Math.PI / 2 }); await wait(2500);
    { const near = await E(() => { const N = window.__ng, t = N.nearTarget(); return t && t.k && t.k.kind }); log('A in front of the door', near); if (near !== 'tower') errs.push('standing at the palace door, A should target it'); }
    /* v4.77 (designer) the door leads into the castle · the portal to the storm lord is on the top floor */
    await E(() => window.__ng.useThing({ kind: 'tower' })); await wait(2500); const inC = await E(() => window.__ng.HIN.castle && window.__ng.HIN.castle.k); log('inside', inC); if (inC !== 'c2') errs.push('the cathedral door should lead into the castle');
    const top = await E(() => { const N = window.__ng; N.c2Floor(2, [9, -5]); const o = N.HIN.g.position; N.me.set(o.x + 9, 60, o.z - 7 - 4 + 1.6); return N.c2Ctx(N.me).k }); log('top floor portal', top); if (top !== 'gate') errs.push('the top floor should hold the portal to the storm lord');
    await E(() => window.__ng.c2Ctx(window.__ng.me).go()); await wait(800); const box = await E(() => ((document.querySelector('.ov') || {}).textContent || '') + ((document.querySelector('#toast') || {}).textContent || '')); log('door', box.slice(0, 80)); if (/ยืนยัน|ดันเจี้ยน/.test(box) || !/ท้องพระโรง/.test(box)) errs.push('v5.46 the top-floor portal should not open the dungeon: it points to the throne hall (the one way in)');
    /* v5.44 (designer) the storm lord waits in the throne hall too */
    await E(() => document.querySelectorAll('.ov').forEach(o => o.remove())); await E(() => window.__ng.useThing({ kind: 'tower' })); await wait(2000); const thr = await E(() => { const N = window.__ng; N.c2Floor(0, [0, 0]); const C = N.HIN.castle, R = C && C.F && C.F.rooms.find(r => r.k === 'throne'); if (!R) return 'no-throne'; const o = N.HIN.g.position; N.me.set(o.x + R.x, 60, o.z + R.z - R.d / 2 + 2.6); return N.c2Ctx(N.me).k }); log('throne', thr); if (thr !== 'gate') errs.push('the throne hall should lead to the storm lord');
  } catch (e) { errs.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (errs.length) { console.log('ERRORS\n' + errs.join('\n')); process.exit(1) } console.log('no page errors');
})();
