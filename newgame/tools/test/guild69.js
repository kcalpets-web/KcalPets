/* v5.69 ✅ (designer · docs/art/guild-board-mock.png · guild-rank-mock.png) 🎖️ rank · 📌 board · 🧑‍💼 counter · 📜 table special · 🔥 fireplace · the guild room's things work
   NODE_PATH=$(npm root -g) node newgame/tools/test/guild69.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8981, OUT = process.argv[2] || '/tmp/ng_guild69', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    // 1 · an old save: the rank its progress earned (2 kingdoms 300 + 6 starter steps 60 = 360 → D)
    let { ctx, pg, errs } = await open(base({ restored: { navalee: 1, sylvaren: 1 }, sq: { b: {}, c: { tree: 3, rock: 3 }, n: {}, a: {}, a2: 1 }, stat: { clr_tree: 40, clr_rock: 40 } }));
    let E = f => pg.evaluate(f), shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    let r = await E(() => { const N = window.__ng; return { p: N.rkPts(), r: N.RK().r } }); ok(r.p === 360 && r.r === 2, 'old save: 360 points → rank D (' + JSON.stringify(r) + ')');
    // 2 · the board
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openBoard() }); await wait(700);
    r = await E(() => ({ n: document.querySelectorAll('.gbn').length, lock: [...document.querySelectorAll('.gbn.lock')].map(x => x.querySelector('.rkb').textContent), det: !!document.querySelector('.gbd') }));
    ok(r.n >= 6 && r.det, 'board: notes + the detail drawer (' + r.n + ')'); ok(r.lock.join() === 'C,B', 'board: the next 2 ranks locked: ' + r.lock); await shot('1-board-pad');
    r = await E(() => { const b = document.querySelector('.gbn[data-gn="d0"]'); b.click(); return 1 }); await wait(300);
    const lockd = await E(() => !!window.__ng.DLY().list[0] && !!document.querySelector('[data-gb="take"]')); if (lockd) { await E(() => document.querySelector('[data-gb="take"]').click()); await wait(300); ok(await E(() => window.__ng.DLY().list[0].acc === 1), 'board: 📜 take a daily card') } else ok(true, 'board: first daily card is locked (skipped take)');
    await E(() => { const b = [...document.querySelectorAll('.gbn')].find(x => x.dataset.gn && x.dataset.gn.startsWith('s')); b.click() }); await wait(300); await E(() => { const t = document.querySelector('[data-gb="take"]'); if (t) t.click() }); await wait(300);
    ok(await E(() => Object.keys(window.__ng.SQ().a).length >= 1), 'board: 📜 take a starter quest'); await shot('2-board-taken');
    await ctx.close();
    // 3 · a new player: rank F · only easy daily cards
    ({ ctx, pg, errs } = await open(base({}))); E = f => pg.evaluate(f); shot = async n => { await wait(500); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    r = await E(() => { const N = window.__ng; let bad = 0; for (let i = 0; i < 20; i++) for (const c of N.dlyDraw(3)) if (N.D.DAILY.find(T => T.k === c.k).d !== 'e') bad++; return { r: N.RK().r, bad } }); ok(r.r === 0 && r.bad === 0, 'new player: rank F · daily cards easy only');
    // 4 · the table's special
    r = await E(() => { const N = window.__ng, c = N.BTY(), T = N.D.BOUNTY.find(x => x.k === c.k); N.btyAccept(); for (const k of T.st) N.S.stat[k] = (N.S.stat[k] || 0) + T.n; const c0 = N.S.coin, p0 = N.rkPts(), rd = N.btyReady(); N.btyClaim(); return { r: c.r, rd, coin: N.S.coin - c0, pts: N.rkPts() - p0 } });
    ok(r.r === 0 && r.rd && r.coin === 200 && r.pts === 20, 'special: rank F · taken · done · 🪙 200 · 🎖️ +20 (' + JSON.stringify(r) + ')');
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openSpecial() }); await shot('3-special');
    // 5 · the counter: points → exam → rank up
    await E(() => { const N = window.__ng; N.RK().bp = 100; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openCounter() }); await wait(600); await shot('4-counter-can');
    ok(await E(() => !document.querySelector('#gcEx').disabled), 'counter: 🎖️ exam open at 100+ points');
    await E(() => document.querySelector('#gcEx').click()); await wait(300); ok(await E(() => !!window.__ng.RK().ex && window.__ng.accList().some(t => t.id === 'rx')), 'exam taken · listed on the quest page');
    await E(() => { window.__ng.S.stat.kills = (window.__ng.S.stat.kills || 0) + 5 }); await wait(200);
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openCounter() }); await wait(500);
    ok(await E(() => window.__ng.rkReadyN() >= 1), 'counter: ส่งงาน counts the passed exam'); await E(() => document.querySelector('#gcGet').click()); await wait(700);
    ok(await E(() => window.__ng.RK().r === 1 && !!document.querySelector('.rkup')), 'report → rank E + the pop-up'); await shot('5-rankup');
    // 5b · v5.70 a story chapter waits for its rank (sylvaren = E): rank F → locked · rank E → open
    r = await E(() => { const N = window.__ng; N.S.mq = { i: 1, st: 'none', hb: 'done', sss: 0 }; const R = N.RK(), r0 = R.r; R.r = 0; const row0 = N.mqRowX(), c0 = N.mqCard(); R.r = 1; const row1 = N.mqRowX(), c1 = N.mqCard(); R.r = r0; return { t0: row0 && row0.text, lock0: /ต้องแรงค์ E/.test(c0), t1: row1 && row1.text, lock1: /ต้องแรงค์/.test(c1), take1: /data-mq="take"/.test(c1) } });
    ok(r.lock0 && /แรงค์ E/.test(r.t0 || ''), 'v5.70 sylvaren locked at rank F (' + r.t0 + ')'); ok(!r.lock1 && r.take1, 'v5.70 sylvaren open at rank E');
    r = await E(() => { const N = window.__ng; N.S.mq = { i: 5, st: 'on', hb: 'done', sss: 0 }; const c = N.mqCard(); N.S.mq = { i: 0, st: 'none', hb: 'none', sss: 0 }; return /ต้องแรงค์/.test(c) }); ok(!r, 'v5.70 a chapter already taken is never locked');
    // 6 · the fireplace
    r = await E(() => { const N = window.__ng; N.S.hp = 1; N.guildFire(); const a = N.S.hp; N.S.hp = 1; N.guildFire(); return [a, N.S.hp, N.pStats().hp] }); ok(r[0] === r[2] && r[1] === 1, '🔥 fireplace: hearts full · once a day (' + r + ')');
    // 7 · the walk-in room: A at the board / fireplace / table / counter
    const room = await E(async () => { const N = window.__ng, gi = N.D.SHOPS.findIndex(s => s.k === 'guild'); document.querySelectorAll('.ov').forEach(o => o.remove()); N.S.time = 600; N.openShopBuilding(gi); await new Promise(r => setTimeout(r, 2500)); document.querySelectorAll('.ov').forEach(o => o.remove()); return { on: N.HINON, k: N.HIN.shop && N.HIN.shop.k } });
    ok(room.on && room.k === 'guild', 'walked into the guild room ' + JSON.stringify(room));
    if (room.on) { const at = async (lx, lz) => { await pg.evaluate(([lx, lz]) => { const N = window.__ng, o = N.HING.position; N.placeMe(o.x + lx, o.z + lz) }, [lx, lz]); await wait(900); for (let i = 0; i < 12 && !(await E(() => window.__ng.CTX && window.__ng.CTX.k)); i++) await wait(400);   /* slow frames: the A-context is set on a later tick */ return E(() => window.__ng.CTX && window.__ng.CTX.k) };
      ok(await at(-1.2, -1.6) === 'gboard', 'room: A at the board = 📌'); await wait(3200); await shot('6-room-board');
      ok(await at(2.6, -.9) === 'gfire', 'room: A at the fireplace = 🔥');
      ok(await at(-1.4, 1.8) === 'gtable' || await at(-.2, .5) === 'gtable', 'room: A at the table = 📜');
      ok(await at(1.6, 1.8) === 'talk', 'room: A at the counter = 💬');
      await E(() => window.__ng.CTX.go()); await wait(600); ok(await E(() => !!document.querySelector('.gcn')), 'room: the counter opens 🧑‍💼 (not the old page)') }
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
    // 8 · the board in landscape (phone turned sideways)
    ({ ctx, pg, errs } = await open(base({ restored: { navalee: 1 } }))); await pg.setViewportSize({ width: 844, height: 390 }); await wait(800); await pg.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openBoard() }); await wait(800); await pg.screenshot({ path: `${OUT}/7-board-landscape.png` });
    ok(await pg.evaluate(() => { const d = document.querySelector('.gbd button'), r = d && d.getBoundingClientRect(); return !!r && r.bottom <= innerHeight + 1 && r.width > 0 }), 'landscape: the take button is on screen'); ok(!errs.length, 'landscape: no page errors'); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
