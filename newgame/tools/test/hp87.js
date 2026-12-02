/* v5.87 ✅ (designer) 1 ❤️ = 100 HP · hits are a random number in a range (no ¼ ❤️ steps) · monsters hit about as hard as before (ATK ×5 ±10% − DEF) · weapons show a range (ATK ±10%) · an old save keeps its hearts
   NODE_PATH=$(npm root -g) node newgame/tools/test/hp87.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8990, OUT = process.argv[2] || '/tmp/ng_hp87', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v);
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, lvV: 1, lv: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, hp: 60, spirit: { hp: 2, en: 0, free: 0 }, bag: [{ id: 5, t: 'kingSword', r: 'B' }], eq: { sword: 5 }, gear2: 1, itemV: 2, nextItem: 9 })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(2500);
    const E = (f, a) => pg.evaluate(f, a);
    let r = await E(() => { const N = window.__ng, st = N.pStats(); return { hp: N.S.hp, max: st.hp, heart: N.D.HEART, mig: N.S.stMig } });
    /* v5.90 the 2 ❤️ spirits became ❤️ nodes in the skill tree (only up to your level: Lv 1 here → the rest = 🪙) → max 500 + what fit · ❤️ keeps its share (3/7) */
    ok(r.heart === 100 && r.mig && r.mig.hearts === 2 && r.max > 500 && r.max <= 700 && r.hp === Math.max(1, Math.round(300 / 700 * r.max)) && (r.max === 700 || r.mig.coin > 0), `1 ❤️ = 100 HP · an old save keeps its hearts (3/7 ❤️ → ${r.hp}/${r.max} · ${JSON.stringify(r.mig)})`);
    // monster hits: a spread of numbers, about as many hearts as before
    r = await E(() => { const N = window.__ng, out = {}; for (const k of ['slime', 'shadeKnight', 'serpent']) { const atk = N.D.MON[k].atk, L = []; for (let i = 0; i < 200; i++) { const d = N.dmgCalcX(atk, 50); if (!d.crit) L.push(N.q4X(d.d)) } out[k] = { atk, lo: Math.min(...L), hi: Math.max(...L), n: new Set(L).size } } return out });   /* v5.88 the monsters' own level stats · no ×5 */
    console.log(JSON.stringify(r));
    ok(r.slime.n >= 3 && r.shadeKnight.n >= 8 && r.serpent.n >= 10, 'monster hits are spread over a range (not one fixed number)');
    for (const k of ['shadeKnight', 'serpent']) { const a = r[k].atk; ok(r[k].lo >= Math.round(a * .9 - 30) - 1 && r[k].hi <= Math.round(a * 1.1 - 30) + 1, `v5.88 ${k} ATK ${a} vs DEF 50 = ${r[k].lo}–${r[k].hi} (ATK ±10% − DEF×0.6)`) }
    ok(r.slime.lo >= Math.round(r.slime.atk * .15), `the slime never under 15% of its ATK (${r.slime.lo})`);
    // weapon hits + the range shown
    r = await E(() => { const N = window.__ng, L = []; for (let i = 0; i < 200; i++) { const d = N.dmgCalcX(40, 0); if (!d.crit) L.push(d.d) } return { lo: Math.min(...L), hi: Math.max(...L), txt: N.stTxtX({ atk: 40, def: 0 }) } });
    ok(r.lo >= 36 && r.hi <= 44 && /36–44/.test(r.txt), `the king's sword (ATK 40) hits ${r.lo}–${r.hi} · shown as "${r.txt}"`);
    // a real hit from a goblin
    r = await E(() => { const N = window.__ng, q = N.me, m = N.monSpawn('goblin', q.x + 1, q.z); const h0 = N.S.hp; N.hitPlayerX(m, performance.now()); return { lost: h0 - N.S.hp } }); ok(r.lost >= 5 && r.lost <= 150, `a goblin's hit (with its weapon, maybe a crit): −${r.lost} HP`);
    await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); await wait(800); await pg.screenshot({ path: OUT + '/1-hearts.png' });
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
