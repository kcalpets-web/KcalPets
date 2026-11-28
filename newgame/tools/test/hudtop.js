/* v5.63 ✅ (designer) the clock box under the hearts · portrait + landscape · 5 / 17 hearts · with / without outfit status
   NODE_PATH=$(npm root -g) node newgame/tools/test/hudtop.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8975, OUT = process.argv[2] || '/tmp/ng_hudtop', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const SAVE = { v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1 }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [], fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(raw => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_cam', 'tp'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(SAVE));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const E = (f, a) => pg.evaluate(f, a);
    const look = () => E(() => { const R = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return cs.display === 'none' || !r.width ? null : { l: r.left, t: r.top, r: r.right, b: r.bottom } };
      const all = { clock: R('#hTemp'), hearts: R('#hearts'), map: R('#miniW'), quest: R('#goal'), qbar: R('#qbar'), stick: R('#stick'), dpad: R('#dpad'), A: R('#bA'), B: R('#bB'), X: R('#bX'), Y: R('#bY') }, W = innerWidth, H = innerHeight, hit = (a, c) => a && c && a.l < c.r - 2 && c.l < a.r - 2 && a.t < c.b - 2 && c.t < a.b - 2;
      const over = Object.keys(all).filter(k => k !== 'clock' && k !== 'hearts' && hit(all.clock, all[k])); return { c: all.clock, h: all.hearts, over, inside: !!all.clock && all.clock.l >= 0 && all.clock.t >= 0 && all.clock.r <= W && all.clock.b <= H, below: !!all.clock && all.clock.t >= all.hearts.b - 1, inVit: !!document.querySelector('.vit #hTemp') } });
    const status = on => E(on => { const el = document.getElementById('resist'); el.innerHTML = on ? '<span class="rs lv">🥶2</span><span class="rs">☀️</span><span class="rs glow">❄️</span><span class="rs glow">🧪4:59</span>' : '' }, on);
    const hearts = n => E(n => { const h = document.getElementById('hearts'); h.innerHTML = Array.from({ length: n }, (_, i) => `<i class="hr" style="--f:${i < 6 ? 100 : 0}%"></i>`).join('') }, n);
    for (const [vw, vh, tag] of [[390, 844, 'portrait'], [844, 390, 'landscape']]) { await pg.setViewportSize({ width: vw, height: vh }); await wait(1200);
      for (const [n, st] of [[5, false], [17, true]]) { await hearts(n); await status(st); await wait(300); const L = await look(); console.log(tag, n, st, JSON.stringify(L));
        ok(L.inVit && L.below, `${tag} ${n}♥: clock under the hearts`); ok(L.inside, `${tag} ${n}♥: clock on screen`); ok(!L.over.length, `${tag} ${n}♥${st ? ' +status' : ''}: clock clear of ${L.over.join(',') || 'all'}`);
        await pg.screenshot({ path: `${OUT}/${tag}-${n}${st ? '-st' : ''}.png` }) } }
    await E(() => document.getElementById('hTemp').click()); await wait(500); ok(await E(() => !!document.getElementById('toast') && /หนาว|ร้อน|อุณหภูมิ|สบาย/.test(document.getElementById('toast').textContent)), 'tap the clock box still explains the temperature');
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (errs.length) fails.push(...errs.map(e => 'pageerror ' + e)); if (fails.length) { console.log('ERRORS\n' + fails.join('\n')); process.exit(1) } console.log('ALL OK') })();
