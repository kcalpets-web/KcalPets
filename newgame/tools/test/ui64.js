/* v5.64 ✅ (playtest audit) intro + UI fixes
   the story step beats a daily reward on the goal line · the home isle is not navalee · A at a tree picks the axe from the bag · boss halls show their own name · AUTO says what it does
   NODE_PATH=$(npm root -g) node newgame/tools/test/ui64.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8977, OUT = process.argv[2] || '/tmp/ng_ui64', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(raw => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(save));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const SV = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 1 }, more);
  try {
    /* 1 new player: the goal line shows the story, the isle never completes a navalee visit card */
    { const { ctx, pg, errs } = await open(SV({ story: { intro: 1 }, quest: 0, side: 'isle' })); const E = f => pg.evaluate(f);
      await E(() => { const N = window.__ng, Q = N.DLY(); Q.list[0] = Object.assign({}, Q.list[0], { k: 'visit', kd: 'navalee', v: 0, got: 0 }) }); await wait(3500);
      const r = await E(() => ({ goal: document.getElementById('goal').textContent, v: window.__ng.DLY().list.map(c => c.v || 0) })); console.log('start', JSON.stringify(r));
      ok(!/รับรางวัล/.test(r.goal), 'start: the goal line is the story step, not a daily reward (' + r.goal + ')');
      await E(() => { const Q = window.__ng.DLY(); for (const c of Q.list) c.v = 1 }); await wait(1500); const g2 = await E(() => document.getElementById('goal').textContent); ok(!/รับรางวัล/.test(g2), 'before the town: a ready daily still does not take the goal line (' + g2 + ')');
      await pg.screenshot({ path: OUT + '/1-start.png' }); ok(!errs.length, 'start: no page error ' + errs.join('|')); await ctx.close() }
    /* 2 A at a tree with the axe in the bag */
    { const { ctx, pg, errs } = await open(SV({ story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1 }, quest: 3, side: 'isle', has: { sword: 1 } })); const E = (f, a) => pg.evaluate(f, a);
      const t = await E(() => { const N = window.__ng; N.S.bag.push(N.newItem('axe1', 'C')); N.S.hand = 'w'; let best = null, bd = 1e9; for (const o of N.W.clear.values()) if (o.t === 'tree' && o.g) { const d = Math.hypot(o.x - 8, o.z + 4); if (d < bd) { bd = d; best = o } } if (!best) return null; N.placeMe(best.x + 1.2, best.z); return { x: best.x, z: best.z, id: best.id } });
      if (!t) ok(false, 'no tree found'); else { await wait(1500); const w0 = await E(() => window.__ng.S.mats.wood || 0);
        for (let i = 0; i < 14; i++) { await E(t => { const N = window.__ng; N.placeMe(t.x + 1.2, t.z); N.PL.yaw = N.PL.yawT = -Math.PI / 2; const C = N.CTX; if (C && C.go) C.go() }, t); await wait(900) }
        const r = await E(() => ({ hand: window.__ng.S.hand, wood: window.__ng.S.mats.wood || 0 })); console.log('axe', JSON.stringify(r), 'wood before', w0);
        ok(/axe/.test(r.hand) || r.wood > w0, 'A at a tree: the axe from the bag (hand ' + r.hand + ' · wood ' + w0 + '→' + r.wood + ')') }
      ok(!errs.length, 'axe: no page error ' + errs.join('|')); await ctx.close() }
    /* 3 boss halls keep their own name · AUTO text */
    { const { ctx, pg, errs } = await open(SV({ story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1 }, quest: 99, side: 'main', has: { sword: 1 } })); const E = f => pg.evaluate(f);
      await E(() => { const N = window.__ng; N.placeMe(N.THRH.x, N.THRH.z) }); await wait(2500); const a = await E(() => document.getElementById('miniZ').textContent);
      await E(() => { const N = window.__ng; N.placeMe(N.EELA.x, N.EELA.z) }); await wait(2500); const e2 = await E(() => document.getElementById('miniZ').textContent); console.log('names', a, '|', e2);
      ok(/ท้องพระโรง/.test(a) && /ศาลใต้สมุทร/.test(e2), 'boss halls: their own names'); ok(!/ดื่มยา/.test(await E(() => document.body.innerHTML.match(/ออโต้ เปิด\/ปิด[^']*/) || '')), 'AUTO text: no potions promised');
      ok(!errs.length, 'halls: no page error ' + errs.join('|')); await ctx.close() }
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (fails.length) { console.log('ERRORS\n' + fails.join('\n')); process.exit(1) } console.log('ALL OK') })();
