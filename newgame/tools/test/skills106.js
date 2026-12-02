/* v4.06 (v4.07: only the skills you have · the pet explains its own) ✨ the bag's skill page · a pet's skill works only from Lv 5 · reaching Lv 5 pops up "you got a skill" (once) · skills you already had: no pop-up
   v5.90 🦅 hawk / 🐻 bear skills left the pets (→ 🌳 tree: 🦅 fly · 💥 burst) · the test uses 🐗 boar (Lv6 = on) + 🐋 whale (Lv4 = locked) · a learned tree skill shows on the ✨ page
   v5.91 the 🐗 boar bubble is gone (no skill) · v5.91b (designer 2 ธ.ค.) the 🐋 whale ride is back: locked at Lv4 · Lv5 pops up the skill
   NODE_PATH=$(npm root -g) node newgame/tools/test/skills106.js outDir   (~1 min) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const ROOT = '/home/user/KcalPets', PORT = 8858, OUT = process.argv[2] || '/tmp/ng_skills', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [], log = (...a) => console.log(...a);
  try { const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errs.push('PE ' + e.stack.slice(0, 500)));
    await pg.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('ng_gfx', 'eco'); localStorage.setItem('ng_nozap', '1'); localStorage.setItem('ng_cam', 'tp');
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1 }, avatar: {}, has: { sword: 1 }, gear2: 1, itemV: 2, wearV: 3, nextItem: 9, bag: [{ id: 5, t: 'travelerSword', r: 'B' }], eq: { sword: 5 }, time: 640, quest: 99,
        pets: [{ id: 'pb', kind: 'boar', name: 'หมู', rar: 'R', el: '🪨', lv: 6, exp: 0 }, { id: 'ph', kind: 'whale', name: 'ฟ้า', rar: 'R', el: '💧', lv: 4, exp: 0 }, { id: 'pk', kind: 'hawk', name: 'นก', rar: 'R', el: '⚡', lv: 9, exp: 0 }], team: ['pb', 'ph', 'pk'], sk: { X: 'hawk', A: 'bear', Y: null }, lvV: 1, lv: 20, pts: 57, st: { v: 6, r: { f_sk1: 1 }, bonus: 0, freeReset: 1 } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 60000 }); await wait(2500);
    const E = (f, a) => pg.evaluate(f, a); await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const r = await E(async () => { const N = window.__ng; const got0 = Object.assign({}, N.skGotS), on = { boar: N.skOn('boar'), whale: N.skOn('whale'), f: N.skOn('f'), hawk: N.skOn('hawk') };
      N.petSkillKind('hawk'); await new Promise(r => setTimeout(r, 300)); const lift = !!N.LIFT || (N.PSK.pk || 0) > Date.now(); const L = N.invItems('skill').map(x => x.key), toastT = document.getElementById('toast').textContent, sk = N.skSlot('X');
      return { got0, on, lift, L, toastT, sk } });
    log('start', JSON.stringify(r));
    if (r.got0.boar || r.got0.whale) errs.push('v5.91 the boar gives no skill · the Lv4 whale is still locked: nothing marked got (no pop-up)');
    if (r.on.boar || r.on.whale || r.on.hawk || !r.on.f) errs.push('v5.91 boar / hawk = no pet skill · whale Lv4 = locked · 🌳 🦅 fly learned = on'); if (r.lift) errs.push('v5.90 a hawk pet should not lift you any more');
    if (!/ต้นไม้สกิล/.test(r.toastT)) errs.push('v5.90 the old hawk skill says it moved to the tree'); if (r.sk !== 'f') errs.push('v5.90 the old hawk slot → 🦅 fly');
    if (JSON.stringify(r.L.filter(k => k !== 'kglider')) !== '["kf"]') errs.push('v4.07 the ✨ page lists only the skills you have (v5.90: tree first · v5.91 no 🐗) ' + JSON.stringify(r.L));
    await E(() => window.__ng.openBag('skill')); await wait(1200); await pg.screenshot({ path: OUT + '/page.png' });
    const pageOk = await E(() => !!document.querySelector('.ov .up2g [data-k="kf"]') && !document.querySelector('.ov .up2g [data-k="kboar"]') && !document.querySelector('.ov .up2g [data-k="kwhale"]')); if (!pageOk) errs.push('the bag should open on the ✨ page (🦅 fly · no 🐗 🐋)');
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openBag('pets') }); await wait(1000); await E(() => window.__ng.bagA('pph', () => { })); await wait(800); await pg.screenshot({ path: OUT + '/whale-locked.png' });
    const why = await E(() => [...document.querySelectorAll('.ov')].pop().textContent); log('pet text', why.slice(0, 160)); if (!/Lv 5/.test(why)) errs.push('v4.07 the pet should explain its skill and the Lv 5 lock (v5.91b 🐋 ride is back)');
    await E(() => document.querySelectorAll('.ov').forEach(o => o.remove())); await E(() => window.__ng.openBag('pets')); await wait(1000); await E(() => { const c = document.querySelector('.ov .up2g [data-k="pph"]'); c && c.click() }); await wait(800);
    const det = await E(() => [...document.querySelectorAll('.ov')].pop().textContent); log('pet detail', det.slice(0, 200)); if (!/อยู่ในน้ำ/.test(det) || !/Exp ½/.test(det) || !/🔒 Lv 5/.test(det)) errs.push('v5.91 the whale card: stays in the water (½ Exp) · v5.91b its 🐋 skill locked till Lv 5');
    await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    await E(() => { const N = window.__ng, p = N.S.pets.find(x => x.id === 'ph'); N.petExp(p, 99999) }); await wait(4500);
    const pop = await E(() => { const o = [...document.querySelectorAll('.ov')].pop(); return o ? o.textContent : '' }); await pg.screenshot({ path: OUT + '/gain.png' });
    log('pop', pop.slice(0, 160)); if (!/ได้รับสกิลใหม่/.test(pop)) errs.push('reaching Lv 5 should pop up the new skill (v5.91b 🐋 ride)');
    const on2 = await E(() => window.__ng.skOn('whale')); log('after', JSON.stringify(await E(() => { const N = window.__ng, p = N.S.pets.find(x => x.id === 'ph'); return { lv: p.lv, on: N.skOn('whale') } }))); if (!on2) errs.push('the Lv 5 whale skill should be on (v5.91b)');
  } catch (e) { errs.push('X ' + e.stack) }
  await b.close(); srv.kill();
  if (errs.length) { console.log('ERRORS\n' + errs.join('\n')); process.exit(1) } console.log('no page errors') })();
