/* v5.68 ✅ (designer ก.) old saves: starter quests no longer count as taken · progress kept · a reward waiting stays
   NODE_PATH=$(npm root -g) node newgame/tools/test/sq68.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8979, OUT = process.argv[2] || '/tmp/ng_sq68', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(raw => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(save));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base({ stat: { clr_tree: 25, clr_rock: 2 }, sq: { b: { tree: 0, rock: 0 }, c: { tree: 1 }, n: {}, a: { tree: 1, rock: 1, fish: 1, cook: 1 } }, track: 'sq:rock' }));
    const E = f => pg.evaluate(f);
    const r = await E(() => { const N = window.__ng, Q = N.SQ(); return { a: Object.keys(Q.a), tr: N.S.track, kp: Object.keys(Q.kp || {}), list: N.accList().map(t => t.id) } });
    ok(r.a.length === 1 && r.a[0] === 'tree', 'only the starter with a reward waiting stays taken: ' + r.a);
    ok(!r.list.some(id => id.startsWith('sq:') && id !== 'sq:tree'), 'quest page: no other starter quests');
    ok(r.tr !== 'sq:rock', 'tracking an untaken starter is cleared');
    ok(r.kp.includes('rock'), 'rock progress kept for later');
    ok(await E(() => { const N = window.__ng; N.sqAccept('rock'); return N.sqHave(N.D.STARTER.find(t => t.k === 'rock')) }) === 2, 'taking rock again keeps its 2 progress');
    await pg.reload(); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(2500);
    ok(await E(() => { const a = window.__ng.SQ().a; return !!a.rock && !!a.tree && !a.fish }), 'after a reload nothing changes again');
    const f = await open(base({}));
    ok(await f.pg.evaluate(() => Object.keys(window.__ng.SQ().a).length === 0), 'new game: nothing taken');
    ok(!errs.length && !f.errs.length, 'no page errors ' + errs.concat(f.errs).join(' | '));
    await ctx.close(); await f.ctx.close();
  } catch (e) { ok(false, 'threw ' + e.message) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
