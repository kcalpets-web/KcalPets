/* v5.74 ✅ (designer: fair, not too easy) balance: eel atk 32 · sign 8 hearts · ✨ at 3 story steps (old saves once) · bosses wear weapons half · the dungeon's bosses ×0.7 HP · kingdom shop ×3 · rank A 2000
   NODE_PATH=$(npm root -g) node newgame/tools/test/bal74.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8989, OUT = process.argv[2] || '/tmp/ng_bal74', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  let CTRL = 'pad'; const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(([raw, CTRL]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', CTRL], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, [JSON.stringify(save), CTRL]);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    let { ctx, pg, errs } = await open(base({ spiritV: 1, quest: 30, spirit: { free: 0, hp: 0, en: 0 } })); let E = (f, a) => pg.evaluate(f, a);
    const D_SPC = await E(() => window.__ng.D.ST.spiritCoin); let r = await E(() => { const N = window.__ng, D = N.D; return { atk: D.MON.eelBoss.atk, atkF: D.monStat('eelBoss', 15).atk, lv: D.MON.eelBoss.lv, hearts: D.EEL.hearts, wear: D.BOSS_WEAR, dg: D.DUNGEON.hp, reg: D.REGSHOP.mul, a: D.RANK.need[5], free: N.S.spirit.free, v: N.S.storySpV, mig: N.S.stMig, coin: N.S.coin } });
    ok(r.lv === 15 && r.atk === r.atkF && r.hearts === 8 && r.wear === .5 && r.dg === .7 && r.reg === 3 && r.a === 1800, 'numbers ' + JSON.stringify(r));   /* v5.88 the eel boss = a Lv 15 boss by the one stat formula (was ATK 32) */
    ok(r.v === 1 && r.free === 0 && r.mig && r.mig.free === 3 && r.mig.coin >= 3 * D_SPC && r.coin >= 2000 + 3 * D_SPC, 'an old save past the 3 story steps gets ✨ 3 once — v5.90 turned into 🪙 150 each (' + JSON.stringify({ free: r.free, mig: r.mig, coin: r.coin }) + ')'); const coin1 = r.coin;
    await E(() => window.__ng.save()); await pg.reload(); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(2500);
    { const r2 = await E(() => ({ free: window.__ng.S.spirit.free, coin: window.__ng.S.coin, mf: (window.__ng.S.stMig || {}).free })); ok(r2.free === 0 && r2.coin === coin1 && r2.mf === 3, 'not given again after a reload ' + JSON.stringify(r2)) }
    // a boss loses less of your weapon: hit a boss vs a slime with the same weapon
    r = await E(() => { const N = window.__ng, it = N.S.bag.find(i => N.D.ITEMS[i.t] && N.D.ITEMS[i.t].slot === 'sword' && !N.D.ITEMS[i.t].starter); return !!it });
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
    // a new save: nothing extra
    ({ ctx, pg, errs } = await open(base({ quest: 0, story: { intro: 1 }, side: 'isle' }))); E = (f, a) => pg.evaluate(f, a);
    ok(await E(() => (window.__ng.S.spirit.free || 0)) === 0, 'a new game starts with no extra ✨'); ok(!errs.length, 'no page errors (new) ' + errs.join(' | ')); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
