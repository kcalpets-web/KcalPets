/* Minimal low-poly test (Style M) · renders minimal-sheet.png (studio · animals beside their R versions) + minimal-scene.png (the REAL game,
   same spot + camera as people-scene.png: the player hidden, the M adventurer in its place, M heroine/farmer/soldier + deer/fox/rabbit nearby).
   Art test only — changes nothing in the game.
   NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-minimal.js [sheet|scene]   (no arg = both · P='{json}' NAME=x override the layout) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = __dirname, PORT = 8997, wait = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.argv[2];
/* layout · an: [kind, metres ahead, metres to the screen-left, extra turn] (R animals) · pp: [who, ahead, left, turn] · cam: back, left, up · look ahead, left, up */
const LAY = {
  name: 'minimal-scene',
  an: [['rabbit', 3.7, 1.75, .55], ['fox', 4.0, -.6, .75], ['deer', 7.6, -1.75, .95]],
  pp: [['farmer', 7.0, 1.45, -.25], ['soldier', 9.0, .1, .15], ['heroine', 6.3, -.85, 1.25]],
  cam: [5.6, -.3, 3.3, 5.5, .1, .35],
};
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    if (!ONLY || ONLY === 'sheet') {
      const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log('console', m.text()));
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/minimal-sheet.html`); await pg.waitForFunction(() => window.__done, null, { timeout: 90000 }); await wait(300);
      console.log('tris', JSON.stringify(await pg.evaluate(() => window.__tris)));
      await pg.locator('#w').screenshot({ path: OUT + '/minimal-sheet.png' }); await pg.close();
    }
    if (!ONLY || ONLY === 'scene') {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(); pg.on('pageerror', e => console.log('ERR', e.message));
      await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
        localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, hp: 60, spirit: { hp: 2, en: 0, free: 0 }, bag: [{ id: 5, t: 'kingSword', r: 'B' }], eq: { sword: 5 }, gear2: 1, itemV: 2, nextItem: 9 })) });
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(3000);
      const P = Object.assign({ at: [10, -35], yaw: .5 }, LAY, JSON.parse(process.env.P || '{}'));   /* open grass by the river (same spot as animals-scene-R.png) */
      const info = await pg.evaluate(async (P) => {
        const N = window.__ng, { MIN } = await import('/newgame/tools/art/lowpoly/minimal.js');
        if (P.at) N.placeMe(P.at[0], P.at[1]);
        const q0 = N.me, q = { x: q0.x, z: q0.z, y: N.groundH(q0.x, q0.z) }; N.faceTo(q.x + Math.sin(P.yaw), q.z + Math.cos(P.yaw));
        const f = [Math.sin(P.yaw), Math.cos(P.yaw)], r = [f[1], -f[0]], at = (fw, sd) => [q.x + f[0] * fw + r[0] * sd, q.z + f[1] * fw + r[1] * sd];
        const cxz = at(-P.cam[0], P.cam[1]), out = {};
        /* the player: hide the clay/vinyl body, stand the M adventurer in its place, facing away from the camera */
        const hide = () => { if (N.PLR) for (const c of N.PLR.children) c.visible = false }; hide(); setInterval(hide, 50);   /* the game re-shows PLR itself every frame, so hide its children */
        const me = MIN.hero(); me.position.set(q.x, q.y, q.z); me.rotation.y = P.yaw; N.scene.add(me); out.hero = me.userData.tris;
        for (const [k, fw, sd, turn] of P.an) { const [x, z] = at(fw, sd), m = MIN[k](); m.position.set(x, N.groundH(x, z), z); m.rotation.y = Math.atan2(cxz[0] - x, cxz[1] - z) + turn; N.scene.add(m); out[k] = m.userData.tris }
        for (const [k, fw, sd, turn] of P.pp) { const [x, z] = at(fw, sd), m = MIN[k](); m.position.set(x, N.groundH(x, z), z); m.rotation.y = Math.atan2(cxz[0] - x, cxz[1] - z) + turn; N.scene.add(m); out[k] = m.userData.tris }
        const lk = at(P.cam[3], P.cam[4]); window.__ngCam = { p: [cxz[0], q.y + P.cam[2], cxz[1]], l: [lk[0], q.y + P.cam[5], lk[1]] };
        return { me: [q.x, q.y, q.z], tris: out };
      }, P);
      console.log('scene', JSON.stringify(info));
      if (process.env.DBG) setTimeout(async () => console.log('plr', await pg.evaluate(() => { const p = window.__ng.PLR.position; return [p.x, p.y, p.z] })), 8000);
      await wait(2000); await pg.evaluate(() => { window.__ng.speed = .02; document.querySelectorAll('.ov').forEach(o => o.remove()) }); await wait(10000);   /* let the 'new area' toast fade */
      await pg.screenshot({ path: OUT + '/' + (process.env.NAME || P.name) + '.png' }); await ctx.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
