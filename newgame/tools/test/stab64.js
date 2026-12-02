/* v5.64 ✅ (audit) stability + save fixes
   rooms free their geometry · closed in a throne hall / eel shrine = wake by the door · drawings move to IndexedDB · a broken _dg is kept aside · two failed starts = the save before
   NODE_PATH=$(npm root -g) node newgame/tools/test/stab64.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8976, OUT = process.argv[2] || '/tmp/ng_stab64', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1 };
/* v5.90 storySpV: 1 — without it the boot turns the story ✨ into 🪙 (+450) and the coin no longer names which save loaded */
const base = (more = {}) => Object.assign({ v: 3, spiritV: 1, storySpV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, story: MID, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000 }, more);
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  const URL = `http://127.0.0.1:${PORT}/newgame/index.html`;
  const open = async (seed, keep) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(seed => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); localStorage.setItem('ng_gfx', 'eco'); localStorage.setItem('ng_nozap', '1'); for (const k in seed) localStorage.setItem(k, seed[k]) }, seed);
    await pg.goto(URL); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(2500); return { ctx, pg, errs } };
  try {
    /* 1 rooms free their geometry */
    { const { ctx, pg, errs } = await open({ ng_save_v3: JSON.stringify(base()) }); const E = f => pg.evaluate(f);
      await E(() => document.querySelectorAll('.ov').forEach(o => o.remove())); await E(() => { const N = window.__ng; N.placeMe(N.INNP.dx, N.INNP.dz + 30) }); await wait(1500);
      const geo = []; for (let i = 0; i < 6; i++) { await E(() => { const N = window.__ng; N.hinEnter({ inn: 1, fl: 0, x: N.INNP.dx, z: N.INNP.dz + 30 }) }); await wait(700); const gin = await E(() => { const N = window.__ng, G = new Set(); N.HIN.g && N.HIN.g.traverse(c => c.geometry && G.add(c.geometry)); return [N.info().geo, G.size] }); await E(() => window.__ng.hinExit()); await wait(700); geo.push(await E(() => window.__ng.info().geo)); console.log('visit', i, 'inside', gin.join('/'), 'after', geo[i]) }
      console.log('geometries after each visit', geo.join(' ')); ok((geo[5] - geo[1]) / 4 < 25, `inn ×6: geometry grows < 25 a visit (${geo[1]} → ${geo[5]} · before v5.64 ≈ 68 a visit)`); ok(!errs.length, 'rooms: no page error ' + errs.join('|')); await ctx.close() }
    /* 2 closed inside a throne hall / the eel shrine */
    for (const [k, A] of [['throne', 'THRH'], ['eel', 'EELA']]) { const { ctx, pg, errs } = await open({ ng_save_v3: JSON.stringify(base()) }); const E = (f, a) => pg.evaluate(f, a);
      const door = await E(([A, k]) => { const N = window.__ng, P = N[A]; N.S.pos = [P.x, P.z]; if (k === 'throne') N.S.thrFrom = [123, 45]; else N.S.eelFrom = [130, 52]; N.saveOff && 0; localStorage.setItem('ng_save_v3', JSON.stringify(N.S)); return k === 'throne' ? [123, 45] : [130, 52] }, [A, k]);
      await pg.evaluate(() => { localStorage.setItem('ng_save_v3', localStorage.getItem('ng_save_v3')) }); await pg.reload(); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(4500);
      const p = await E(() => window.__ng.S.pos), msg = await E(() => (document.getElementById('toast') || {}).textContent || ''); console.log(k, 'pos', JSON.stringify(p), msg.slice(0, 40));
      ok(Math.abs(p[0] - door[0]) < 3 && Math.abs(p[1] - door[1]) < 3, `${k}: reload = by the door`); ok(!errs.length, `${k}: no page error ` + errs.join('|')); await ctx.close() }
    /* 3 drawings move to IndexedDB */
    { const pic = 'data:image/jpeg;base64,' + 'A'.repeat(4000); const { ctx, pg, errs } = await open({ ng_save_v3: JSON.stringify(base({ journal: { recipes: {}, mons: {}, gear: {}, sketch: { slime: 1 } } })), ng_sk_slime: pic }); await wait(2000);
      const r = await pg.evaluate(() => ({ ls: localStorage.getItem('ng_sk_slime'), img: (window.__ng.drawGet('ng_sk_slime') || '').length })); console.log('drawing', JSON.stringify({ ls: !!r.ls, img: r.img }));
      ok(!r.ls && r.img > 4000, 'old drawing moved out of localStorage, still shown'); await pg.reload(); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000);
      ok((await pg.evaluate(() => (window.__ng.drawGet('ng_sk_slime') || '').length)) > 4000, 'drawing still there after reload'); ok(!errs.length, 'drawings: no page error ' + errs.join('|')); await ctx.close() }
    /* 4 a broken _dg is kept aside, never copied over the save */
    { const { ctx, pg, errs } = await open({ ng_save_v3: JSON.stringify(base({ coin: 4321 })), ng_save_v3_dg: '{"v":3,"coin":' }); const r = await pg.evaluate(() => ({ coin: window.__ng.S.coin, bad: Object.keys(localStorage).some(k => k.startsWith('ng_save_bad_')), dg: localStorage.getItem('ng_save_v3_dg') }));
      console.log('_dg', JSON.stringify(r)); ok(r.coin === 4321 && r.bad && !r.dg, 'broken _dg kept aside, save kept'); ok(!errs.length, '_dg: no page error ' + errs.join('|')); await ctx.close() }
    /* 5 two failed starts → the save before */
    { const { ctx, pg, errs } = await open({ ng_save_v3: JSON.stringify(base({ coin: 1111 })), ng_save_v3_prev: JSON.stringify(base({ coin: 2222 })), ng_boot: '2' }); await wait(2000); const r = await pg.evaluate(() => ({ coin: window.__ng.S.coin, boot: localStorage.getItem('ng_boot'), t: (document.getElementById('toast') || {}).textContent || '' }));
      console.log('boot', JSON.stringify(r)); ok(r.coin === 2222 && !r.boot, 'two failed starts → the save before · flag cleared'); await ctx.close() }
    { const { ctx, pg } = await open({ ng_save_v3: JSON.stringify(base({ coin: 1111 })), ng_save_v3_prev: JSON.stringify(base({ coin: 2222 })), ng_boot: '1' }); const r = await pg.evaluate(() => window.__ng.S.coin); ok(r === 1111, 'one unfinished start = keep the save'); await ctx.close() }
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (fails.length) { console.log('ERRORS\n' + fails.join('\n')); process.exit(1) } console.log('ALL OK') })();
