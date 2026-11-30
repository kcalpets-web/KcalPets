/* Low-poly animals test · renders animals-sheet.png (studio) + animals-scene.png (the REAL game: animals placed beside the clay player)
   Art test only — changes nothing in the game.
   NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-animals.js [sheet|scene|scene-C|scene-R]
   (no arg = sheet + scene-C + scene-R · `scene` = all 6 + 2 clay in one crowded shot · P='{json}' NAME=x override the layout) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = __dirname, PORT = 8996, wait = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.argv[2];
/* layouts · lp: [style, kind, metres ahead, metres to the screen-left, extra turn] · clay: [kind, ahead, left, turn] · cam: back, left, up · look ahead, left, up */
const trio = S => [[S, 'rabbit', 4.4, 1.45, .55], [S, 'fox', 4.3, -.35, .75], [S, 'deer', 6.0, -1.25, .95]], CAM = [5.6, -.3, 3.3, 5.5, .1, .35];
const LAY = {
  'scene-C': { name: 'animals-scene-C', lp: trio('C'), clay: [['deer', 6.9, 2.3, .7]], cam: CAM },
  'scene-R': { name: 'animals-scene-R', lp: trio('R'), clay: [['fox', 7.4, 2.2, .7]], cam: CAM },
  scene: { name: 'animals-scene', lp: [['C', 'rabbit', 3.0, 1.4, .55], ['C', 'fox', 3.1, .1, .7], ['C', 'deer', 4.6, -1.7, .95], ['R', 'rabbit', 6.6, 2.0, .5], ['R', 'fox', 6.8, .6, .7], ['R', 'deer', 8.2, -1.0, .9]], clay: [['deer', 9.0, 3.4, .8], ['fox', 5.2, 3.0, .6]], cam: [6.0, -.4, 3.6, 5.0, .1, .2] },
};
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    if (!ONLY || ONLY === 'sheet') {
      const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log('console', m.text()));
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/animals-sheet.html`); await pg.waitForFunction(() => window.__done, null, { timeout: 90000 }); await wait(300);
      console.log('tris', JSON.stringify(await pg.evaluate(() => window.__tris)));
      await pg.locator('#w').screenshot({ path: OUT + '/animals-sheet.png' }); await pg.close();
    }
    for (const key of ONLY === 'sheet' ? [] : ONLY && LAY[ONLY] ? [ONLY] : ['scene-C', 'scene-R']) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(); pg.on('pageerror', e => console.log('ERR', e.message));
      await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
        localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, hp: 60, spirit: { hp: 2, en: 0, free: 0 }, bag: [{ id: 5, t: 'kingSword', r: 'B' }], eq: { sword: 5 }, gear2: 1, itemV: 2, nextItem: 9 })) });
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(3000);
      const P = Object.assign({ at: [10, -35], yaw: .5 }, LAY[key], JSON.parse(process.env.P || '{}'));   /* open grass by the river, a short walk from the start farm */
      const info = await pg.evaluate(async (P) => {
        const N = window.__ng, { BUILD } = await import('/newgame/tools/art/lowpoly/animals.js');
        if (P.at) N.placeMe(P.at[0], P.at[1]);
        const q0 = N.me, q = { x: q0.x, z: q0.z, y: N.groundH(q0.x, q0.z) }; N.faceTo(q.x + Math.sin(P.yaw), q.z + Math.cos(P.yaw));
        const f = [Math.sin(P.yaw), Math.cos(P.yaw)], r = [f[1], -f[0]], at = (fw, sd) => [q.x + f[0] * fw + r[0] * sd, q.z + f[1] * fw + r[1] * sd];
        const cxz = at(-P.cam[0], P.cam[1]), out = {};
        for (const [s, k, fw, sd, turn] of P.lp) { const [x, z] = at(fw, sd), m = BUILD[s][k](); m.position.set(x, N.groundH(x, z), z); m.rotation.y = Math.atan2(cxz[0] - x, cxz[1] - z) + turn; N.scene.add(m); out[s + '.' + k] = m.userData.tris }
        /* the game's own clay animal, built exactly like monSpawn does (ANIMALS[k] × MSCALE) but standing still in its idle pose (a live one runs away) */
        const { ANIMALS, THREE } = await import('/newgame/src/clay.js'), MS = { deer: 1, fox: .85, rabbit: .9 };
        for (const [k, fw, sd, turn] of P.clay) { const [x, z] = at(fw, sd), g = new THREE.Group(), b = new THREE.Group(); ANIMALS[k](b); b.scale.setScalar(MS[k]); g.add(b); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true });
          g.position.set(x, N.groundH(x, z), z); g.rotation.y = Math.atan2(cxz[0] - x, cxz[1] - z) + turn; N.scene.add(g) }
        const lk = at(P.cam[3], P.cam[4]); window.__ngCam = { p: [cxz[0], q.y + P.cam[2], cxz[1]], l: [lk[0], q.y + P.cam[5], lk[1]] };
        return { me: [q.x, q.y, q.z], tris: out };
      }, P);
      console.log('scene', JSON.stringify(info));
      await wait(2000); await pg.evaluate(() => { window.__ng.speed = .02; document.querySelectorAll('.ov').forEach(o => o.remove()) }); await wait(10000);   /* let the 'new area' toast fade */
      await pg.screenshot({ path: OUT + '/' + (process.env.NAME || P.name) + '.png' }); await ctx.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
