/* v5.80 ✅ (designer · docs/art/carpenter-build-mock.png) 🔨 the carpenter's queue: pay → pick a spot on the map of the home isle → Timbo starts next morning → N in-game days → done · queue · cancel = half back · house / pen upgrades queue too
   NODE_PATH=$(npm root -g) node newgame/tools/test/cq80.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8998, OUT = process.argv[2] || '/tmp/ng_cq80', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(raw => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(save));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 20000, story: MID, has: { sword: 1 }, mats: { wood: 400, stone: 300, feather: 20, grass: 50 } }, more);
  try {
    let { ctx, pg, errs } = await open(base({})); const E = (f, a) => pg.evaluate(f, a), shot = async n => { await wait(600); await pg.screenshot({ path: `${OUT}/${n}.png` }) };
    // 1 · the blueprint's build button opens the map (not the walk-and-place mode)
    await E(() => { window.__ng.S.bp.fishpond = 1; window.__ng.enterBuild ? window.__ng.enterBuild('fishpond') : window.__ng.openCarpMap('fishpond') }); await wait(900);
    ok(await E(() => !!document.querySelector('#cqCv') && !document.body.classList.contains('build')), 'fishpond → the carpenter map (not walk-and-place)');
    const st = await E(() => ({ why: window.__ng.CQM.why, txt: document.querySelector('#cqWhy').textContent, go: !document.querySelector('#cqGo').disabled }));
    ok(!st.why && st.go, 'starts on a free spot · the button is on (' + st.txt + ')'); await shot('1-map');
    // tap on the sea → red
    const bad = await E(() => { const cv = document.querySelector('#cqCv'), R = cv.getBoundingClientRect(); const M = window.__ng.CQM, save = [M.x, M.z]; M.x = M.cx + 39; M.z = M.cz + 39; cv.onpointerdown({ clientX: R.left + 2, clientY: R.top + 2, pointerId: 1, preventDefault() { } }); cv.onpointerup({ clientX: R.left + 2, clientY: R.top + 2 }); const r = { why: M.why, off: document.querySelector('#cqGo').disabled }; return r });
    ok(!!bad.why && bad.off, 'a bad spot = red · cannot order (' + bad.why + ')');
    // back to a good spot, order it
    const c0 = await E(() => ({ st: window.__ng.S.mats.stone, n: 0 }));
    const ord = await E(() => { const N = window.__ng, M = N.CQM; for (let r = 4; r < 34; r += 1.5) for (let a = 0; a < 16; a++) { const x = Math.round((M.cx + Math.cos(a * .39) * r) * 2) / 2, z = Math.round((M.cz + Math.sin(a * .39) * r) * 2) / 2; if (!N.cqWhy('fishpond', x, z, 0)) { M.x = x; M.z = z; document.querySelector('#cqGo').disabled = false; document.querySelector('#cqGo').click(); return { q: N.CQ().length, stone: N.S.mats.stone, x, z } } } return null });
    ok(ord && ord.q === 1 && ord.stone === c0.st - 20, 'ordered: paid 🪨 20 · 1 job in the queue');
    ok(await E(() => !document.querySelector('#cqCv')), 'the map closes after ordering');
    ok(await E(() => window.__ng.cqWhy('poultry', window.__ng.CQ()[0].x, window.__ng.CQ()[0].z, 0) === 'ชนกับงานที่สั่งไว้แล้ว'), 'the ordered spot is reserved');
    // queue two more: a poultry house and a house upgrade
    const q2 = await E(() => { const N = window.__ng, M = N.CQM; N.openCarpMap('poultry'); for (let r = 6; r < 40; r += 1.5) for (let a = 0; a < 16; a++) { const x = Math.round((M.cx + Math.cos(a * .39) * r) * 2) / 2, z = Math.round((M.cz + Math.sin(a * .39) * r) * 2) / 2; if (!N.cqWhy('poultry', x, z, 0)) { M.x = x; M.z = z; N.cqOrder(); document.querySelectorAll('.ov').forEach(o => o.remove()); return N.CQ().map(j => j.k || j.kind) } } return null });
    ok(q2 && q2.join() === 'fishpond,poultry', 'a second job queues behind (' + (q2 || []).join() + ')');
    // day 0 → nothing yet
    ok(await E(() => window.__ng.CQ()[0].start == null && !window.__ng.CQV.g), 'today: Timbo has not come yet');
    await E(() => window.__ng.nextDay()); await wait(800);
    const d1 = await E(() => { const N = window.__ng, j = N.CQ()[0]; return { start: j.start, scaf: !!N.CQV.g, sol: !!N.CQV.sol, carp: N.CARP.A ? Math.hypot(N.CARP.A.root.position.x - j.x, N.CARP.A.root.position.z - j.z) : 99 } });
    ok(d1.start != null && d1.scaf && d1.sol, 'next morning: Timbo starts · scaffolding stands (solid)'); ok(d1.carp < 6, 'Timbo stands at the site (' + d1.carp.toFixed(1) + ' m)');
    await E(() => { const N = window.__ng, j = N.CQ()[0]; const p = N.CARP.A.root.position; N.placeMeX((p.x + j.x) / 2, (p.z + j.z) / 2 + 7) }); await wait(2500); await shot('2-site');
    // cancel: the started job cannot · the waiting one gives half back
    ok(await E(() => window.__ng.cqCancel(window.__ng.CQ()[0].id) === false), 'the started job cannot be cancelled');
    const cn = await E(() => { const N = window.__ng, w0 = N.S.mats.wood, c0 = N.S.coin, ok2 = N.cqCancel(N.CQ()[1].id); return { ok2, wood: N.S.mats.wood - w0, coin: N.S.coin - c0, n: N.CQ().length } });
    ok(cn.ok2 && cn.wood === 20 && cn.coin === 750 && cn.n === 1, `cancel the waiting one: half back (🪵 +${cn.wood} · 🪙 +${cn.coin})`);
    // day 2: still building (fishpond = 2 days) · day 3: done
    await E(() => window.__ng.nextDay()); ok(await E(() => window.__ng.CQ().length === 1 && !window.__ng.S.builds.some(b => b.k === 'fishpond')), 'day 2 of 2: still building');
    await E(() => window.__ng.nextDay()); await wait(500);
    const dn = await E(() => { const N = window.__ng, b2 = N.S.builds.find(b => b.k === 'fishpond'); return { done: b2 && b2.done, q: N.CQ().length, scaf: !!N.CQV.g } });
    ok(dn.done && dn.q === 0 && !dn.scaf, 'the third morning: the fish pond is built · the scaffolding is gone');
    // house upgrade queues (3 days)
    const hu = await E(() => { const N = window.__ng; N.cqAdd({ kind: 'house', lv: 1, cost: { wood: 80 } }); return N.CQ()[0].days });
    ok(hu === 3, 'house upgrade queues · 3 days');
    // the carpenter sheet shows the queue tab
    await E(() => window.__ng.openCarp()); await wait(700); ok(await E(() => /คิวงาน/.test(document.body.innerText) && !!document.querySelector('[data-sbt="queue"].on')), 'Timbo\'s sheet opens on 📋 the queue'); await shot('3-queue');
    await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
    // an old save (no S.cq) boots fine
    ({ ctx, pg, errs } = await open(base({ dayN: 9 }))); ok(await pg.evaluate(() => Array.isArray(window.__ng.CQ()) && window.__ng.CQ().length === 0), 'an old save: an empty queue'); ok(!errs.length, 'old save: no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
