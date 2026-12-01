/* v5.89 (was v4.77 🔨 ตีบวก +N): no enhancing any more — the smith's rack / tab = ⬆️ level-up (designer 1 ธ.ค.: equipment = level · border · ability)
   level-up always works (no miss) · 🪙 30L+3L² + ore by band · ⚔️ from the new level × the border · never above your level ("ตัน") · old +N on a save is dropped · the 🟨 border keeps the glow (AURAS)
   NODE_PATH=$(npm root -g) node newgame/tools/test/enh.js outDir */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8877, OUT = process.argv[2] || '/tmp/ng_enh', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [], log = (...a) => console.log(...a);
  try { const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', e => errs.push('PE ' + e.message));
    await pg.addInitScript(() => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); localStorage.setItem('ng_gfx', 'eco'); localStorage.setItem('ng_nozap', '1'); localStorage.setItem('ng_ctrl', 'pad');
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, spiritV: 1, lvV: 1, lv: 40, titleSeen: 1,   /* v5.88 the knight sword is Lv35 */ profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, freed: 1, campClear: 1, townClear: 1, town: 1, sword: 1 },
        has: { sword: 1 }, gear2: 1, itemV: 2, nextItem: 9, bag: [{ id: 5, t: 'knightSword', r: 'L', ba: 2, bd: 0, p: 3 }, { id: 6, t: 'knightSword', r: 'B', ba: 0, bd: 0 }, { id: 7, t: 'knightSword', r: 'B', ba: 0, bd: 0 }], eq: { sword: 5 }, shops: { smith: 1 },
        coin: 999999, gem: 500, mats: { ore: 200, coal: 200, wood: 200, stone: 200, copper: 200, silver: 200, goldOre: 200, crystal: 200, golemCore: 5 } })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 60000 }); await wait(3000);
    const E = (f, a) => pg.evaluate(f, a); await E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    const it = () => E(() => { const N = window.__ng, x = N.S.bag.find(i => i.id === 5); return x && { p: x.p, lv: x.lv, n: N.S.bag.length, coin: N.S.coin, gold: N.S.mats.goldOre, auras: N.AURAS.length } });
    const s0 = await it(); log('old +3 →', JSON.stringify(s0)); if (s0.p != null) errs.push('the old +N should be dropped from the save'); if (s0.lv !== 35) errs.push('the piece keeps its level (35)');
    const a0 = await E(() => window.__ng.pStats().atk);
    await E(() => window.__ng.openShopKind('smith')); await wait(600); const card = await E(() => ({ enh: !!document.querySelector('[data-sbt="enh"]'), lv: !!document.querySelector('[data-sbt="lvup"]') })); log('smith tabs', JSON.stringify(card)); if (card.enh || !card.lv) errs.push('the smith has ⬆️ อัปเลเวล instead of 🔨 ตีบวก');
    await E(() => document.querySelector('[data-sbt="lvup"]').click()); await wait(500); await E(() => document.querySelector('[data-sbi="5"]').click()); await wait(400); await pg.screenshot({ path: OUT + '/1-levelup.png' });
    for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#sbGo').click()); await wait(300) }
    const s3 = await it(), a3 = await E(() => window.__ng.pStats().atk); log('3 ups', JSON.stringify(s3), 'atk', a0, '→', a3);
    if (s3.lv !== 38) errs.push('three level-ups always work (35 → 38)'); if (!(a3 > a0)) errs.push('⚔️ should grow with the level');
    const want = await E(() => { const D = window.__ng.D; return D.lvCoins(35, 38) }); if (s0.coin - s3.coin !== want) errs.push(`coins: 30L+3L² for 35, 36, 37 = ${want} (spent ${s0.coin - s3.coin})`);
    await E(() => { window.__ng.setTool && window.__ng.setTool(''); document.querySelectorAll('.ov').forEach(o => o.remove()) }); await wait(800); const au = await it(); log('🟨 glow', au.auras); if (!au.auras) errs.push('a 🟨 border should glow on the weapon');
    /* the cap: up to your level, then "ตัน" · Lv40 needs the breakthrough item */
    await E(() => { const N = window.__ng; N.S.mats.golemCore = 0; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openShopKind('smith') }); await wait(400); await E(() => document.querySelector('[data-sbt="lvup"]').click()); await wait(300); await E(() => document.querySelector('[data-sbi="5"]').click()); await wait(300);
    for (let i = 0; i < 3; i++) { await E(() => document.querySelector('#sbGo') && document.querySelector('#sbGo').click()); await wait(300) }
    const c1 = await E(() => ({ lv: window.__ng.S.bag.find(x => x.id === 5).lv, btn: document.querySelector('#sbGo').innerText, off: document.querySelector('#sbGo').disabled })); log('at 40', JSON.stringify(c1));
    if (c1.lv !== 40 || !c1.off || !/ตัน/.test(c1.btn)) errs.push('at your level (40) the button is a grey "ตัน"');
    const brk = await E(() => { const N = window.__ng, x = N.S.bag.find(i => i.id === 5); N.S.lv = 45; const a = N.eqLvInfo({ it: x }); N.S.lv = 40; return a.lack }); log('Lv40 breakthrough lacks', brk); if (!brk.includes('golemCore')) errs.push('Lv40 → 41 needs the breakthrough item (🔮 ×2)');
  } catch (e) { errs.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (errs.length) { console.log('ERRORS\n' + errs.join('\n')); process.exit(1) } console.log('no page errors') })();
