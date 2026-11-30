/* Low-poly dark-cloud monster test · renders sheet.png (studio) + scene.png (the REAL game, monsters dropped in beside the clay player)
   Art test only — changes nothing in the game.
   NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot.js [sheet|scene]  (default both) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = __dirname, PORT = 8994, wait = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.argv[2];
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    if (ONLY !== 'scene') {   /* ---- studio sheet ---- */
      const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log('console', m.text()));
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/sheet.html`); await pg.waitForFunction(() => window.__done, null, { timeout: 60000 }); await wait(300);
      console.log('tris', JSON.stringify(await pg.evaluate(() => window.__tris)));
      await pg.locator('#w').screenshot({ path: OUT + '/sheet.png' }); await pg.close();
    }
    if (ONLY !== 'sheet') {   /* ---- in the real game ---- */
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(); pg.on('pageerror', e => console.log('ERR', e.message));
      await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
        localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, hp: 60, spirit: { hp: 2, en: 0, free: 0 }, bag: [{ id: 5, t: 'kingSword', r: 'B' }], eq: { sword: 5 }, gear2: 1, itemV: 2, nextItem: 9 })) });
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(3000);
      const info = await pg.evaluate(async (P) => {
        const N = window.__ng, { BUILDERS } = await import('/newgame/tools/art/lowpoly/mons.js');
        if (P.at) N.placeMe(P.at[0], P.at[1]);
        const q0 = N.me, q = { x: q0.x, z: q0.z, y: N.groundH(q0.x, q0.z) }; N.faceTo(q.x + Math.sin(P.yaw), q.z + Math.cos(P.yaw));
        /* camera sits behind-right of the player looking past it toward the monsters (all in front of the player along `yaw`) */
        const f = [Math.sin(P.yaw), Math.cos(P.yaw)], r = [f[1], -f[0]], at = (fw, sd) => [q.x + f[0] * fw + r[0] * sd, q.z + f[1] * fw + r[1] * sd];
        const cxz = at(-P.cam[0], P.cam[1]), out = {};
        for (const [k, fw, sd, turn] of P.lp) {
          const [x, z] = at(fw, sd), m = BUILDERS[k](); m.position.set(x, N.groundH(x, z), z); m.rotation.y = Math.atan2(cxz[0] - x, cxz[1] - z) + turn;   /* face the camera, then turn a little for a 3/4 look */ N.scene.add(m); out[k] = m.userData.tris;
        }
        window.__clay = []; for (const [k, fw, sd] of P.clay) { const [x, z] = at(fw, sd), m = N.monSpawn(k, x, z, { noEl: 1 }); window.__clay.push([m, x, z, Math.atan2(cxz[0] - x, cxz[1] - z) + .35]) }
        const c = at(-P.cam[0], P.cam[1]), lk = at(P.cam[3], P.cam[4]);
        window.__ngCam = { p: [c[0], q.y + P.cam[2], c[1]], l: [lk[0], q.y + P.cam[5], lk[1]] };
        return { me: [q.x, q.y, q.z], tris: out, S: N.S.time };
      }, {
        at: process.env.AT ? JSON.parse(process.env.AT) : [10, -35],   /* open grass with trees, a short walk from the start farm */
        yaw: process.env.YAW ? +process.env.YAW : .5,   /* direction the player looks */
        lp: [['slime', 2.2, -.35, .35], ['wolf', 3.0, -1.4, -.75], ['goblin', 3.9, .5, .3]],   /* [kind, metres ahead, metres right, extra turn] */
        clay: [['slime', 6.2, 1.35], ['goblin', 6.0, -2.0]],   /* the game's own clay monsters for comparison */
        cam: [4.6, -1.1, 3.0, 3.0, -.45, .3],   /* back, side, up · look fwd, side, up */
      });
      console.log('scene', JSON.stringify(info));
      await wait(3000); await pg.evaluate(() => { window.__ng.speed = .02; document.querySelectorAll('.ov').forEach(o => o.remove());
        /* the clay monsters wander toward you while they grow in — put them back on their marks, facing the player */
        for (const [m, x, z, ry] of window.__clay) { m.A.root.position.set(x, window.__ng.groundH(x, z), z); m.A.root.rotation.y = ry; m.t = [x, z]; m.home = [x, z] } });
      /* the spawned clay monsters grow in from 0.01 — wait until they are full size (and the 'new area' toast is gone) */
      await wait(6000);
      await pg.screenshot({ path: OUT + '/' + (process.env.NAME || 'scene') + '.png' }); await ctx.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
