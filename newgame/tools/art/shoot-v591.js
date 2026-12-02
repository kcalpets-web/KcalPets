/* v5.91 mockups from the real game (390×844 @2x): ☁️ the dark-cloud wall · 🗺️ the map with 🔒 · 🐾 picking the adventure pet · v5.91b 🐕 riding the dog on land
   NODE_PATH=$(npm root -g) node newgame/tools/art/shoot-v591.js [outDir]   (default: newgame/docs/art · SHOTS=wall,map,pick,bag,ride = only those) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8911, OUT = process.argv[2] || path.join(ROOT, 'newgame/docs/art'), wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const SAVE = { v: 3, spiritV: 1, storySpV: 1, hpV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, campClear: 1, freed: 1, cookVeg: 1, horseTip: 1 },
  has: { sword: 1 }, time: 600, quest: 99, en: 999, coin: 5000, lvV: 1, eqV: 1, lv: 10, nextItem: 20, bag: [{ id: 5, t: 'travelerSword', r: 'B', lv: 1 }], eq: { sword: 5 }, st: { v: 6, r: {}, bonus: 0, freeReset: 1 },
  mq: { hb: 'done', i: 0, st: 'none', sss: 0 }, zg: { v: 1, been: {} }, advV: 1, adv: 'p1',
  pets: [{ id: 'p1', kind: 'shiba', name: 'โมจิ', rar: 'R', el: '🔥', lv: 10, bank: 12, exp: 0, down: 0 }, { id: 'p3', kind: 'bear', name: 'หมีพู', rar: 'E', el: '🪨', lv: 8, exp: 0, down: 0 }, { id: 'p4', kind: 'cat', name: 'มิว', rar: 'B', el: '⚡', lv: 3, exp: 0, down: 0 }, { id: 'p5', kind: 'boar', name: 'ตุ้บ', rar: 'R', el: '🌱', lv: 6, exp: 0, down: 0 }, { id: 'p2', kind: 'whale', name: 'บลู', rar: 'R', el: '💧', lv: 6, exp: 0, down: 0 }] };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage();
    await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_cam', 'tp'], ['ng_ctrl', 'touch']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', JSON.stringify(s)) }, SAVE);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(3000);
    const ON = k => !process.env.SHOTS || process.env.SHOTS.split(',').includes(k);
    const E = (f, a) => pg.evaluate(f, a), clean = () => E(() => { for (let i = 0; i < 8; i++) { const o = [...document.querySelectorAll('.ov')].pop(); if (!o) break; const bk = o.querySelector('.back'); if (bk) bk.click(); else o.remove() } document.querySelectorAll('.toast,#toast').forEach(t => t.style.display = 'none') });
    // ☁️ the wall east of the harbour (the purple cloud bank) + the card you get when you walk into it
    if (ON('wall')) { await clean(); await E(() => { const N = window.__ng; N.placeMe(174, 72); N.PL.yaw = N.PL.yawT = N.CAM.yaw = 1.56; N.CAM.pitch = .14; N.S.time = 600 }); await wait(9000); await clean(); await wait(3000);   /* the chunks + the wall come in · the 'new area' card goes */
    await pg.waitForFunction(() => window.__ng.ZGW.m.count > 30, null, { timeout: 30000 }); await E(() => { const N = window.__ng; document.querySelectorAll('.toast,#toast').forEach(t => { t.style.display = ''; t.classList && t.classList.remove('on') }); N.ZG.hintT = 0; N.okMeX(214, 72) }); await wait(900); await pg.screenshot({ path: OUT + '/v591-cloudwall.png' }) }
    // 🗺️ the map: shut kingdoms under the dark cloud · 🔒 · Lv bands
    if (ON('map')) { await clean(); await E(() => window.__ng.openMap()); await wait(2500); await E(() => { const w = document.querySelector('.wmap'); if (w) { w.scrollLeft = w.scrollWidth * .12; w.scrollTop = w.scrollHeight * .18 } }); await wait(800); await pg.screenshot({ path: OUT + '/v591-map-lock.png' }) }
    // 🐾 picking the adventure pet
    if (ON('pick')) { await clean(); await E(() => window.__ng.openAdvPick()); await wait(1200); await pg.screenshot({ path: OUT + '/v591-pet-pick.png' }) }
    if (ON('bag')) { await clean(); await E(() => window.__ng.openBag('pets')); await wait(1500); await pg.screenshot({ path: OUT + '/v591-bag-pets.png' }) }
    // v5.91b 🐕 riding the adventure pet (the dog · teen) across the isle's meadow
    if (ON('ride')) { await clean(); await E(() => { const N = window.__ng; N.placeMe(20, 2); N.S.time = 600 }); await wait(6000); await clean();
      await E(() => { const N = window.__ng; N.mountPet(N.S.pets.find(p => p.id === 'p1')); N.PL.yaw = N.PL.yawT = N.CAM.yaw = 1.2; N.CAM.pitch = .2 }); await wait(1500);
      await E(() => Object.assign(window.__ng.joy, { on: true, x: 0, z: -1 })); await wait(2500); await clean(); await E(() => { document.querySelectorAll('.toast,#toast').forEach(t => { t.style.display = '' }) });
      const r = await E(() => { const N = window.__ng; return { horse: !!(N.HORSE && N.HORSE.p), k: N.HORSE && N.HORSE.p && N.HORSE.p.kind } }); console.log('riding', JSON.stringify(r)); await pg.screenshot({ path: OUT + '/v591-ride.png' }); await E(() => { window.__ng.joy.on = false }) }
  } catch (e) { console.log('X', e.stack) } await b.close(); srv.kill(); console.log('saved to', OUT) })();
