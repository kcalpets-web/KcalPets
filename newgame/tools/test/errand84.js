/* v5.84 ✅ (designer) 🛒 townsfolk errands now sold at their kingdom's own shop (D.KSERRAND) · the tracker points there · the harbour shop still works
   NODE_PATH=$(npm root -g) node newgame/tools/test/errand84.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8994, OUT = process.argv[2] || '/tmp/ng_errand84', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, sandTip: 1 }, has: { sword: 1 }, time: 600, dayN: 4, quest: 99, en: 999, coin: 5000, restored: { navalee: 1, sylvaren: 1, valkara: 1, asrah: 1, frosthelm: 1, deadgar: 1 }, kq: { asS_sar1: { st: 'on', s: 0 }, fhS_ink2: { st: 'on', s: 0 }, nvS_tol1: { st: 'on', s: 0 } } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a), clr = () => E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    let r = await E(() => { const N = window.__ng, s = N.qSpot('asS_sar1'), T = N.KSHOPS.find(t => t.k === 'bazaar'), p = N.qProg('asS_sar1'); return { d: Math.hypot(s.x - T.x, s.z - T.z), tip: p.tip } });
    ok(r.d < 1 && /บาซาร์/.test(r.tip), 'the tracker points at the bazaar ' + JSON.stringify(r));
    r = await E(() => { const N = window.__ng, s = N.qSpot('nvS_tol1'), T = N.KSHOPS.find(t => t.k === 'fish'); return Math.hypot(s.x - T.x, s.z - T.z) > 20 }); ok(r, 'navalee errands stay at the harbour');
    // at the bazaar counter
    await clr(); r = await E(() => { const N = window.__ng, c0 = N.S.coin; N.openKShop('bazaar'); const t = (document.querySelector('.ov') || {}).innerText || ''; document.querySelector('#sDo').click(); return { t: t.replace(/\s+/g, ' ').slice(0, 120), paid: c0 - N.S.coin, st: N.S.kq.asS_sar1 } });
    await pg.screenshot({ path: OUT + '/1-bazaar.png' }); ok(r.paid === 150 && /สีคราม/.test(r.t) && /ฮาลิม/.test(r.t), 'bought the indigo at the bazaar (🪙150 · Halim) ' + JSON.stringify(r));
    await clr(); r = await E(() => { const N = window.__ng; N.openKShop('bazaar'); const g = !!document.querySelector('[data-kg]'); document.querySelectorAll('.ov').forEach(o => o.remove()); return g }); ok(r, 'errand done → the shop opens as usual');
    // the harbour still works for the frosthelm errand
    await clr(); r = await E(() => { const N = window.__ng, c0 = N.S.coin; N.openShopKind('tailor'); const t = (document.querySelector('.ov') || {}).innerText || ''; const b = document.querySelector('#sDo'); if (b) b.click(); return { has: !!b, paid: c0 - N.S.coin } });
    ok(r.has && r.paid === 150, 'the harbour tailor still sells Inga\'s buttons ' + JSON.stringify(r)); await clr();
    ok(await E(() => window.__ng.KSHOPS.map(t => t.owner).join(',') === 'มารีน,ใบตอง,โบรัก,ฮาลิม,ทอร์ก,เวสเปอร์'), 'shopkeepers have their own names (not the quest folk)');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
