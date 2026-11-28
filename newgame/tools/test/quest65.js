/* v5.65 ✅ (designer) ☰ › 📜 ภารกิจ = only taken quests · empty = "take quests at the guild" · 🏛️ the guild: ⭐ main · 📋 daily · 🌱 starter with 📜 รับ
   NODE_PATH=$(npm root -g) node newgame/tools/test/quest65.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8978, OUT = process.argv[2] || '/tmp/ng_quest65', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const MID = { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, boatFixed: 1, cookVeg: 1 };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  const open = async save => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(raw => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_save_v3', raw]]) localStorage.setItem(k, v) }, JSON.stringify(save));
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 90000 }); await wait(3000); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); return { ctx, pg, errs } };
  const base = more => Object.assign({ v: 3, spiritV: 1, titleSeen: 1, profile: { name: 'ทดสอบ', guest: true }, avatar: { hair: 'afro' }, time: 640, dayN: 3, quest: 99, side: 'main', coin: 2000, story: MID, has: { sword: 1 } }, more);
  try {
    const { ctx, pg, errs } = await open(base()); const E = (f, a) => pg.evaluate(f, a), shot = n => pg.screenshot({ path: `${OUT}/${n}.png`, timeout: 120000 });
    /* 1 nothing taken = an empty page */
    let r = await E(() => ({ n: window.__ng.accList().length, ids: window.__ng.accList().map(t => t.id) })); console.log('taken at start', JSON.stringify(r));
    await E(() => window.__ng.openQuests()); await wait(900); ok(await E(() => !!document.querySelector('.qempty') && /กิลด์/.test(document.querySelector('.qempty').textContent)), 'nothing taken → empty page · "รับภารกิจได้ที่กิลด์"');
    ok(await E(() => !document.querySelector('.up2tab, [data-qs="daily"]')), 'no side tabs'); await shot('1-empty');
    /* 2 the guild: three tabs · take a daily + a starter + the main quest */
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openShopKind('guild') }); await wait(900);
    ok(await E(() => document.querySelectorAll('.gdtab').length === 3), 'guild: ⭐ เรื่องหลัก · 📋 รายวัน · 🌱 ฝึกหัด'); await shot('2-guild-main');
    await E(() => { const b = [...document.querySelectorAll('[data-mq]')].find(x => /รับเควส/.test(x.textContent) && !/SSS/.test(x.textContent)); if (b) b.click() }); await wait(500);
    await E(() => document.querySelector('[data-gdt="daily"]').click()); await wait(500); ok(await E(() => document.querySelectorAll('[data-da]').length >= 1), 'daily tab: 📜 รับภารกิจ buttons'); await shot('3-guild-daily');
    await E(() => document.querySelector('[data-da]').click()); await wait(400); ok(await E(() => window.__ng.DLY().list.some(c => c.acc)), 'a daily card taken');
    await E(() => document.querySelector('[data-gdt="starter"]').click()); await wait(500); await E(() => { const c = document.querySelector('[data-sq="tree"]'); if (c) c.click() }); await wait(300);
    ok(await E(() => !!document.getElementById('sqAcc')), 'starter: 📜 รับภารกิจนี้'); await shot('4-guild-starter'); await E(() => document.getElementById('sqAcc').click()); await wait(400); ok(await E(() => !!window.__ng.SQ().a.tree), 'starter taken');
    /* 3 the quest page lists exactly those */
    await E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); window.__ng.openQuests() }); await wait(900);
    r = await E(() => [...document.querySelectorAll('[data-ql]')].map(x => x.dataset.ql)); console.log('listed', JSON.stringify(r));
    ok(r.some(id => id.startsWith('dq:')) && r.includes('sq:tree'), 'quest page: the taken daily + starter'); ok(!r.some(id => /^(rs:|pq:|bs:|ls:)/.test(id)), 'quest page: nothing that was not taken'); await shot('5-list');
    /* 4 untaken starter does not count */
    r = await E(() => { const N = window.__ng, T = N.D.STARTER.find(t => t.k === 'rock'); N.S.stat.clr_rock = (N.S.stat.clr_rock || 0) + 50; return N.SQ().a.rock ? 'taken' : 'free' }); ok(r === 'free' && await E(() => !window.__ng.accList().some(t => t.id === 'sq:rock')), 'a starter not taken is not listed / counted');
    ok(!errs.length, 'no page error ' + errs.join('|')); await ctx.close();
    /* 4b nothing taken and no guild hint yet (between the intro and the main quest): the game still starts (v5.65 crashed here) */
    { const st = Object.assign({}, MID); delete st.cookVeg; const { ctx, pg, errs } = await open(base({ story: st })); const r = await pg.evaluate(() => ({ n: window.__ng.accList().length, q: getComputedStyle(document.getElementById('quest')).display })); console.log('no quest, no hint', JSON.stringify(r)); ok(!errs.length, 'nothing taken + no guild hint: no page error ' + errs.join('|')); await ctx.close() }
    /* 5 intro: Howsif's step shows by itself */
    { const { ctx, pg, errs } = await open(base({ story: { intro: 1 }, quest: 0, side: 'isle' })); const ids = await pg.evaluate(() => window.__ng.accList().map(t => t.id)); console.log('intro', JSON.stringify(ids)); ok(ids.includes('story'), 'intro: the story step from Howsif is listed'); ok(!errs.length, 'intro: no page error'); await ctx.close() }
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (fails.length) { console.log('ERRORS\n' + fails.join('\n')); process.exit(1) } console.log('ALL OK') })();
