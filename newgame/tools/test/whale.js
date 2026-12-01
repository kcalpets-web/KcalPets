/* v5.91 (plan ข้อ 7) 🐋 no whale ride any more (you swim) · v3.54 🐋 the whale skill = ride it in the water (teen+ · cooldown after you get off) — the water barrier is gone · 🎯 A locks animals too · 🍖 hungry = ⚡ costs more (no passing out)
   NODE_PATH=$(npm root -g) node newgame/tools/test/whale.js outDir   (~1.5 min) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8845, OUT = process.argv[2] || '/tmp/ngwhale', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [], log = (...a) => console.log(...a);
  try {
    const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errs.push('PE ' + e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('ng_gfx', 'eco'); localStorage.setItem('ng_nozap', '1');
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1 }, avatar: { hair: 'pony' }, has: { sword: 1 }, time: 640, quest: 99, en: 999,
        pets: [{ id: 'pw', kind: 'whale', name: 'โบลู', rar: 'E', el: '💧', lv: 3, exp: 0 }], sk: { X: null, A: null, Y: 'whale' } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 60000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a); await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const dp = (id, type) => E(([id, type]) => { const el = document.getElementById(id), r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })) }, [id, type]);
    // 🐋 into deep water (west sea off the island), use the skill from the wheel
    await E(() => { const N = window.__ng; N.placeMe(-12, 0) }); await wait(1500);
    const sw0 = await E(() => ({ swim: window.__ng.PL.swim, y: +window.__ng.me.y.toFixed(2) })); log('in the sea', JSON.stringify(sw0)); if (!sw0.swim) errs.push('test spot is not water');
    await wait(2000); const w0 = await E(() => ({ ride: !!window.__ng.RIDE, bub: window.__ng.WBUB.visible })); log('child whale', JSON.stringify(w0)); if (w0.ride || w0.bub) errs.push('a child whale (Lv 3) should not carry you yet');
    await E(() => { const N = window.__ng; N.S.pets[0].lv = 6; N.buildPet(N.S.pets[0], N.me.x, N.me.z - 3) }); for (let i = 0; i < 8 && !(await E(() => !!(window.__ng.RIDE && window.__ng.RIDE.whale))); i++) await wait(700);   /* v5.33 (designer) 🐋 sets itself: swimming in deep water = it picks you up */
    const w1 = await E(() => ({ ride: !!(window.__ng.RIDE && window.__ng.RIDE.whale), bub: window.__ng.WBUB.visible, swim: window.__ng.PL.swim })); log('teen whale', JSON.stringify(w1)); if (w1.ride || w1.bub || !w1.swim) errs.push('v5.91 (plan ข้อ 7) a teen whale no longer picks you up: you keep swimming (no barrier)');
    await pg.screenshot({ path: OUT + '/ride.png' });
    await E(() => window.__ng.leaveRaft()); await wait(400); const w2 = await E(() => ({ ride: !!window.__ng.RIDE, slot: window.__ng.skSlot('Y') })); log('off', JSON.stringify(w2)); if (w2.ride) errs.push('not riding'); if (w2.slot === 'whale') errs.push('v5.91 the 🐋 left the skill wheel');
    await E(() => window.__ng.skwUse('Y')); await wait(500); if (await E(() => !!window.__ng.RIDE)) errs.push('v5.91 the Y slot never calls a whale');
    // 🎯 A locks an animal
    await E(() => { const N = window.__ng; N.placeMe(20, 2); for (const m of [...N.mons]) N.hurtMon(m, 99999, 'dmg') }); await wait(800);
    const al = await E(async () => { const N = window.__ng, q = N.me; N.stowAll(); N.monSpawn('rabbit', q.x + 3, q.z + 1); const m = N.mons[N.mons.length - 1]; m.stunT = performance.now() + 20000; N.drawWeapon(); N.actHit(); await new Promise(r => setTimeout(r, 600)); return { lock: N.LOCK === m, a: N.ALOCK, animal: !!m.T.animal } }); log('A lock animal', JSON.stringify(al)); if (!al.animal || !al.lock || !al.a) errs.push('A should lock on an animal');
    // 🍖 hungry: ⚡ costs more, no passing out
    const h0 = await E(() => { const N = window.__ng, S = N.S; S.full = 5; S.en = 1.2; S.tired = false; return { day: S.dayN, k: N.hungerK() } }); await wait(9000); const h1 = await E(() => ({ day: window.__ng.S.dayN, paused: window.__ng.paused() })); log('hungry', JSON.stringify(h0), '→', JSON.stringify(h1));
    if (h0.k !== 1) errs.push('v3.97 no hunger: ⚡ costs the same even with an empty belly'); if (h1.day !== h0.day) errs.push('hungry should no longer pass out to the next day');
  } catch (e) { errs.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (errs.length) { console.log('ERRORS\n' + errs.join('\n')); process.exit(1) } console.log('no page errors');
})();
