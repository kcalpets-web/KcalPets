/* v4.88 🟡 the gold button: fight tap = melee ↔ bow · fight hold = panel (🌾 farm + weapon/shield or bow/arrow rows) · farm tap = the farm wheel (all but the one in hand) · farm hold = ⚔️ weapon mode · B closes · hammers are weapons · 🖍️ in the menu
   NODE_PATH=$(npm root -g) node newgame/tools/test/gold.js outDir   (~1 min) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8928, OUT = process.argv[2] || '/tmp/nggold', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [], bad = [], log = (...a) => console.log(...a);
  try {
    const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); localStorage.setItem('ng_gfx', 'eco'); localStorage.setItem('ng_nozap', '1');
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1, rod: 1, flute: 1, lamp: 1 }, lvV: 1, lv: 50, time: 600, arrows: 30, arrowsX: { fire: 5 } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 60000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a), clr = () => E(() => document.querySelectorAll('.ov:not(.gpan)').forEach(o => o.remove()));
    await E(() => { const N = window.__ng; for (const t of ['knightSword', 'hunterBow', 'knightShield', 'mallet1', 'axe2']) N.S.bag.push(N.newItem(t, 'R')); N.S.qs = null; N.qbView(true) });   /* v5.42 test update: re-pick the default quick-bar slots now that a bow is in the bag */ await clr(); await wait(800);
    /* v5.42 test update: v5.17 layout 4 hides the 🟡 #bGold (body.l4 .bgold{display:none}) · its jobs moved to the quick bar #qbar:
       tap a slot = hold it (sword ↔ bow ↔ rod) · hold a slot = the wheel for that kind (sword → swords + shields · farm → farm tools) · B closes · hammers are weapons */
    const st = () => E(() => { const N = window.__ng; return { farm: N.gFarm, range: N.gRange, cur: N.qbCur(), slots: N.qbSlots().map(o => o && o.id), ov: !!document.querySelector('.gpan'), kind: (document.querySelector('.gpan') || {}).className } });
    /* v5.62 test update (designer): the quick bar is now ONE gear button (v5.89: the 8-slot loadout) */
    const hid = await E(() => ({ gold: !document.getElementById('bGold') || getComputedStyle(document.getElementById('bGold')).display === 'none', bar: !!document.querySelector('#qbar .qtool') })); log('gold hidden / gear button', JSON.stringify(hid)); if (!hid.gold) bad.push('v5.17 the gold button should be hidden'); if (!hid.bar) { bad.push('no gear button'); throw new Error('no gear button') }
    const gear = async () => { await clr(); const bx = await pg.locator('#qbar .qtool').boundingBox(); await pg.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await wait(600) };
    /* v5.89 test update (designer): the gear button = the 8-slot 🎒 loadout · tap a slot = hold / wear it (a shield: on/off, the popup stays) · B closes */
    await E(() => { const N = window.__ng, id = t => (N.S.bag.find(x => x.t === t) || {}).id; N.S.load = [id('knightSword'), id('hunterBow'), id('knightShield'), id('mallet1'), id('axe2'), 'y:rod', id('hoe0'), id('pick0')]; N.loadFix(); N.qbView(true) });
    const slot = async t => { if (!await E(() => !!document.querySelector('.gpan.qeq .ldc'))) await gear(); await E(t => { const N = window.__ng, i = N.S.load.findIndex(r => t === 'rod' ? r === 'y:rod' : typeof r === 'number' && N.S.bag.find(x => x.id === r).t === t); document.querySelector(`.gpan.qeq [data-ls="${i}"]`).click() }, t); await wait(400) };
    const pressB = async () => { const r = await pg.locator('#bB').boundingBox(); await pg.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(400) };
    await pg.screenshot({ path: OUT + '/g1-fight.png' });
    await slot('hunterBow'); const r1 = await st(); log('bow slot → bow', JSON.stringify(r1)); if (!r1.range) bad.push('the bow slot did not switch to the bow');
    await gear(); const n = await E(() => ({ hammer: window.__ng.qbAll().some(o => o.cat === 'w' && /ค้อน/.test(o.n)) })); log('weapons', JSON.stringify(n)); if (!n.hammer) bad.push('hammer not in weapons'); await pg.screenshot({ path: OUT + '/g2-panel.png' });
    await slot('knightSword'); const r1b = await st(); log('sword slot', JSON.stringify(r1b)); if (r1b.range || r1b.farm) bad.push('the sword slot did not switch back to melee');
    const sh0 = await E(() => window.__ng.S.eq.shield); await slot('knightShield'); const sh1 = await E(() => window.__ng.S.eq.shield); log('shield', sh0, '→', sh1); if (sh1 === sh0) bad.push('the shield slot did not change it'); if (!(await st()).ov) bad.push('the shield tap should keep the popup open');
    await pressB(); if ((await st()).ov) bad.push('B did not close');
    const wl = await E(() => window.__ng.farmTools().map(o => o.n)); log('farm tools', wl.join(', ')); if (wl.some(x => /ค้อน/.test(x))) bad.push('hammer in the farm tools'); if (!wl.includes('ตะเกียง') || !wl.includes('ขลุ่ย')) bad.push('farm tools missing lamp/flute');
    await slot('rod'); await pg.screenshot({ path: OUT + '/g3-wheel.png' }); const r5 = await E(() => ({ y: window.__ng.S.ytool, farm: window.__ng.gFarm, cur: window.__ng.qbCur() })); log('picked rod', JSON.stringify(r5)); if (r5.y !== 'rod' || r5.cur !== 'y:rod') bad.push('rod not picked');
    await slot('mallet1'); const r7 = await st(); log('→ hammer (a weapon)', JSON.stringify(r7)); if (r7.farm || r7.range) bad.push('the hammer slot did not switch back to weapons');
    const dr = await E(() => !!document.querySelector('#bGear') && getComputedStyle(document.querySelector('#bGear')).display === 'none'); if (!dr) bad.push('old gear button still shown');
  } catch (e) { bad.push('EXC ' + e.message) }
  if (errs.length) bad.push(...errs.map(e => 'PE ' + e)); log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS'); await b.close(); srv.kill(); process.exit(bad.length ? 1 : 0) })();
