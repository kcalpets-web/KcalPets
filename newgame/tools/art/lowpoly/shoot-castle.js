/* Faceted stone castle · art preview only — changes nothing in the game (no edits to newgame/src).
   NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-castle.js [sheet|clay|town|compare]   (no arg = all four)
   sheet   → castle-sheet.png (studio: hero 3/4 · close-up of the gate stones · side elevation · tris / draw calls)
   clay    → castle-clay.png  (the game as it is, same spot + camera as world-town.png · for the compare)
   town    → castle-town.png  (same spot + camera + runtime low-poly restyle as world-town.png · the old castle's triangles cut out of the merged harbour mesh · castle.js in its place)
   compare → castle-compare.png (now · auto low-poly · faceted stone)
   The restyle is shoot-world.js's own lowpoly() (read from that file, so the two previews stay identical). */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = __dirname, PORT = 8996, wait = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.argv[2];
const SW = fs.readFileSync(path.join(__dirname, 'shoot-world.js'), 'utf8'), LPsrc = SW.slice(SW.indexOf('async function lowpoly(opt)'), SW.indexOf('/* ======================= node side'));
const SAVE = { v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, hp: 60, spirit: { hp: 2, en: 0, free: 0 }, bag: [{ id: 5, t: 'kingSword', r: 'B' }], eq: { sword: 5 }, gear2: 1, itemV: 2, nextItem: 9 };
const TOWN = Object.assign({ at: [186, 20], yaw: 1.57, an: [['rabbit', 2.4, 1.5, .9]], pp: [['farmer', 4.2, 2.3, -.4], ['soldier', 6.5, -2.4, .3], ['heroine', 3.4, -.9, 1.1]], cam: [6, 0, 4.2, 9, 0, 1.5] }, JSON.parse(process.env.P || '{}'));

async function shootGame(b, name, conv) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage();
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', s) }, JSON.stringify(SAVE));
  await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(3000);
  await pg.evaluate(() => { const N = window.__ng; N.scene.onAfterRender = r => { window.__lpInfo = { calls: r.info.render.calls, tris: r.info.render.triangles } } });
  const st = await pg.evaluate(async ([P, conv, LPsrc]) => {
    const N = window.__ng, THREE = await import('/newgame/lib/three.module.min.js'), { MIN } = await import('/newgame/tools/art/lowpoly/minimal.js'), { buildCastle } = await import('/newgame/tools/art/lowpoly/castle.js');
    N.placeMe(P.at[0], P.at[1]); await new Promise(r => setTimeout(r, 6000));
    const q0 = N.me, q = { x: q0.x, z: q0.z, y: N.groundH(q0.x, q0.z) }; N.faceTo(q.x + Math.sin(P.yaw), q.z + Math.cos(P.yaw));
    const f = [Math.sin(P.yaw), Math.cos(P.yaw)], r = [f[1], -f[0]], at = (fw, sd) => [q.x + f[0] * fw + r[0] * sd, q.z + f[1] * fw + r[1] * sd];
    const cxz = at(-P.cam[0], P.cam[1]), lk = at(P.cam[3], P.cam[4]); window.__ngCam = { p: [cxz[0], q.y + P.cam[2], cxz[1]], l: [lk[0], q.y + P.cam[5], lk[1]] };
    if (!conv) return { me: [q.x, q.y, q.z] };
    const hide = () => { if (N.PLR) for (const c of N.PLR.children) c.visible = false }; hide(); setInterval(hide, 50);
    const put = (k, x, z, ry) => { const m = MIN[k](); m.userData.lpKeep = 1; m.position.set(x, N.groundH(x, z), z); m.rotation.y = ry; N.scene.add(m); return m };
    put('hero', q.x, q.z, P.yaw);
    for (const [k, fw, sd, turn] of [...P.an, ...P.pp]) { const [x, z] = at(fw, sd); put(k, x, z, Math.atan2(cxz[0] - x, cxz[1] - z) + turn) }
    /* ---- the castle swap: same spot + base height as harbour.js (HB + (55, 6) · the lowest of 5 ground samples − .3) ---- */
    const HB = { x: 179, z: 20 }, cx = HB.x + 55, cz = HB.z + 6, y = Math.min(...[[-11, -9], [11, -9], [-11, 9], [11, 9], [0, 0]].map(([dx, dz]) => N.groundH(cx + dx, cz + dz))) - .3;
    /* cut the old castle's triangles out of the merged harbour meshes (world box round its footprint · towers r 2.6 at ±11 / ±9 · east of the curtain wall's gate towers) */
    const box = { x0: cx - 13.4, x1: cx + 14, z0: cz - 11.8, z1: cz + 11.8 }, V = new THREE.Vector3(); let cut = 0;
    N.HARB.g.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; const g0 = o.geometry, g = g0.index ? g0.toNonIndexed() : g0.clone(), P = g.attributes.position, keep = []; o.updateMatrixWorld(true);
      for (let i = 0; i < P.count; i += 3) { let sx = 0, sz = 0; for (let k = 0; k < 3; k++) { V.fromBufferAttribute(P, i + k).applyMatrix4(o.matrixWorld); sx += V.x; sz += V.z } sx /= 3; sz /= 3;
        if (sx > box.x0 && sx < box.x1 && sz > box.z0 && sz < box.z1) { cut++; continue } keep.push(i) }
      if (keep.length * 3 === P.count) return; const out = new THREE.BufferGeometry();
      for (const [nm, A] of Object.entries(g.attributes)) { const n = A.itemSize, arr = new A.array.constructor(keep.length * 3 * n); keep.forEach((i, j) => { for (let k = 0; k < 3 * n; k++) arr[j * 3 * n + k] = A.array[i * n + k] }); out.setAttribute(nm, new THREE.BufferAttribute(arr, n, A.normalized)) }
      out.computeBoundingSphere(); out.computeBoundingBox(); o.geometry = out });
    const C = buildCastle({ lift: +(P.lift ?? .14) }); C.position.set(cx, y, cz); C.rotation.y = -Math.PI / 2; C.userData.lpKeep = 1; N.scene.add(C);   /* the gate (+z) turns to face the plaza (−x) */
    try { const { PRESETS } = await import('/newgame/src/grade.js'); for (const k in PRESETS) PRESETS[k].tilt = Math.min(PRESETS[k].tilt, .15) } catch (e) {}
    const lowpoly = eval('(' + LPsrc + ')'); const st = await lowpoly({ hideActors: true });
    window.__lpTimer = setInterval(() => lowpoly({ hideActors: true }), 700);
    return { me: [q.x, q.y, q.z], castleY: y, cut, castle: { tris: C.userData.tris, calls: C.userData.calls }, st };
  }, [TOWN, conv, LPsrc]);
  console.log(name, JSON.stringify(st));
  await wait(1500); await pg.evaluate(() => { window.__ng.speed = .02; document.querySelectorAll('.ov').forEach(o => o.remove()) }); await wait(10000);
  console.log(name, 'scene info', JSON.stringify(await pg.evaluate(() => window.__lpInfo)));
  await pg.addStyleTag({ content: '#toast{display:none!important}' }); await wait(300);
  await pg.screenshot({ path: OUT + '/' + name + '.png', timeout: 120000 }); await ctx.close();
}
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    if (!ONLY || ONLY === 'sheet') {
      const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log('console', m.text()));
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/castle-sheet.html`); await pg.waitForFunction(() => window.__done, null, { timeout: 120000 }); await wait(300);
      console.log('sheet', JSON.stringify(await pg.evaluate(() => window.__info)));
      await pg.locator('#w').screenshot({ path: OUT + '/castle-sheet.png' }); await pg.close();
    }
    if (!ONLY || ONLY === 'clay') await shootGame(b, 'castle-clay', false);
    if (!ONLY || ONLY === 'town') await shootGame(b, process.env.NAME || 'castle-town', true);
    if (!ONLY || ONLY === 'compare') {
      const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }), img = f => `http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/${f}?t=${Date.now()}`;
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/castle.js`); await pg.setContent(`<html><body style="margin:0;width:1600px;height:900px;background:#f4efe6;font-family:'Noto Sans Thai',sans-serif;display:flex;gap:28px;justify-content:center;align-items:center">
        ${[['castle-clay.png', 'ตอนนี้ · now', 'ดินปั้น · clay castle'], ['world-town.png', 'เหลี่ยมอัตโนมัติ · auto low-poly', 'ทรงกระบอก+กรวย · cylinders + cones'], ['castle-town.png', 'ปราสาทหินเหลี่ยม · faceted stone', 'ทำมือ · hand-built stones']].map(([f, a, s]) =>
          `<div style="text-align:center"><img src="${img(f)}" style="height:780px;border-radius:18px;box-shadow:0 6px 24px #0003"><div style="margin-top:12px;font-size:24px;font-weight:700;color:#3a3230">${a}</div><div style="font-size:16px;color:#8a7a6a">${s}</div></div>`).join('')}</body></html>`);
      await pg.waitForFunction(() => [...document.images].every(i => i.complete)); await wait(500); await pg.screenshot({ path: OUT + '/castle-compare.png' }); await pg.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
