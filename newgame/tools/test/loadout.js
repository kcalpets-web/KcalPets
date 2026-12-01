/* v5.89 🎒 ชุดออกผจญภัย (8-slot adventure loadout · designer 1 ธ.ค.)
   NODE_PATH=$(npm root -g) node newgame/tools/test/loadout.js outDir   (screens: v589a-*.png in outDir · copy to docs/art for the designer)
   old save → the loadout is filled (worn / held + best tools + rod + weapons) · the gear button = the 8-slot popup (tap = hold / wear) · only loadout pieces in the pickers / quick bar / farm tools ·
   the bag tab 🎒 ชุดผจญภัย (choose a slot · tap a piece twice = in · 🔒 can't · "ช่อง N") · remove · loadout never falls when you faint and can't be sold · a gathering tool in the bag but not the loadout = a hint */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8906, OUT = process.argv[2] || '/tmp/ng_loadout', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const BASE = { v: 3, spiritV: 1, hpV: 1, lvV: 1, lv: 40, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, campClear: 1 }, has: { sword: 1, rod: 1 }, time: 600, quest: 99, en: 999, spirit: { hp: 0, en: 0, free: 0 }, coin: 5000, nextItem: 40 };
async function boot(b, save) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_cam', 'tp']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', JSON.stringify(s)) }, save);
  await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(2500); return { ctx, pg, errs } }
const clean = pg => pg.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); const t = document.getElementById('toast'); if (t) t.style.display = 'none' });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try {
    /* an old save (no S.load): sword · bow · shield worn · a second sword · tools · a locked king's sword · branches */
    const bag = [{ id: 5, t: 'travelerSword', r: 'R' }, { id: 6, t: 'knightSword', r: 'E' }, { id: 7, t: 'hunterBow', r: 'R' }, { id: 8, t: 'potLid', r: 'B' }, { id: 9, t: 'axe2', r: 'B' }, { id: 10, t: 'pick1', r: 'B' },
      { id: 11, t: 'kingSword', r: 'L' }, { id: 12, t: 'branch', r: 'B' }, { id: 13, t: 'boneClub', r: 'B' }];
    const { ctx, pg, errs } = await boot(b, { ...BASE, bag, eq: { sword: 5, bow: 7, shield: 8 } }); const E = (f, a) => pg.evaluate(f, a), shot = n => pg.screenshot({ path: `${OUT}/${n}.png` });
    const tap = async sel => { await pg.dispatchEvent(sel, 'pointerdown'); await pg.dispatchEvent(sel, 'pointerup'); await wait(500) };
    let r = await E(() => { const N = window.__ng; return { load: N.S.load, has: N.S.bag.map(x => x.id + ':' + x.t) } }); console.log(JSON.stringify(r));
    ok(Array.isArray(r.load) && r.load.length === 8, 'old save → S.load has 8 slots');
    ok([5, 7, 8].every(id => r.load.includes(id)), 'worn sword / bow / shield are in the loadout');
    ok(r.load.includes(9) && r.load.includes(10) && r.load.includes('y:rod'), 'the best axe + pickaxe + the rod are in');
    ok(!r.load.includes(11), 'the 🔒 king\'s sword (Lv46) is not');
    ok(r.load.filter(x => x != null).length === 8, 'the loadout is full (nobody empty-handed)');
    /* gating: only loadout pieces are offered */
    r = await E(() => { const N = window.__ng, all = N.qbAll().map(o => o.id), pa = N.pickListX('a', 'weapon').L.map(o => o.k), out = N.S.bag.filter(x => !N.S.load.includes(x.id)).map(x => x.id); return { all, pa, out, ft: N.farmTools().map(o => o.id) } }); console.log(JSON.stringify(r));
    ok(r.out.every(id => !r.all.includes('w:' + id) && !r.pa.includes('w:' + id)), `pieces outside the loadout are not offered (${r.out}) · quick ${r.all} · A-pick ${r.pa}`);
    ok(r.ft.includes('w:9') && r.ft.includes('w:10') && r.ft.includes('y:rod'), 'farm tools = the loadout tools + rod');
    /* the popup */
    await clean(pg); await E(() => window.__ng.qbView(true)); await wait(400); await tap('#qbar .qtool');
    r = await E(() => ({ n: document.querySelectorAll('.gpan .ldp .ldc').length, held: [...document.querySelectorAll('.gpan .ldp .ldc.on')].map(x => x.querySelector('.tg') && x.querySelector('.tg').textContent), title: (document.querySelector('.gpan .ldp .ldh') || {}).textContent || '', go: !!document.querySelector('.gpan .ldp .ldgo'), old4: document.querySelectorAll('.gpan .qes').length }));
    console.log(JSON.stringify(r)); ok(r.n === 8 && r.old4 === 0, 'gear button → 8-slot popup (not the old 4 choices)'); ok(/ชุดออกผจญภัย/.test(r.title) && /8\/8/.test(r.title), 'popup title + 8/8'); ok(r.held.some(t => /ถืออยู่/.test(t)) && r.held.some(t => /ใส่อยู่/.test(t)), 'held sword "✋ ถืออยู่" · shield "✋ ใส่อยู่"'); ok(r.go, '🎒 จัดชุด button');
    await shot('v589a-popup');
    /* swap the sickle slot for the knight sword (6) then hold it from the popup */
    r = await E(() => { const N = window.__ng, i = N.S.load.findIndex(x => typeof x === 'number' && /^sickle/.test((N.S.bag.find(y => y.id === x) || {}).t)), j = i >= 0 ? i : N.S.load.findIndex(x => x !== 5 && x !== 7 && x !== 8 && x !== 9 && x !== 10 && x !== 'y:rod'); const okp = N.loadPut(j, 6); N.gpDraw && N.gpDraw(); return { j, okp, load: N.S.load } }); console.log(JSON.stringify(r));
    ok(r.okp && r.load[r.j] === 6, 'loadPut: the knight sword into a slot');
    ok(await E(() => window.__ng.qbAll().some(o => o.id === 'w:6')), 'now the quick bar offers it');
    await clean(pg); await tap('#qbar .qtool'); await E(j => document.querySelector(`.gpan .ldp [data-ls="${j}"]`).click(), r.j); await wait(500);
    r = await E(() => ({ eq: window.__ng.S.eq.sword, pan: !!document.querySelector('.gpan') })); ok(r.eq === 6 && !r.pan, `tap the slot → holds it (eq ${r.eq}) and the popup closes`);
    await tap('#qbar .qtool'); r = await E(() => { const i = window.__ng.S.load.indexOf(8); document.querySelector(`.gpan .ldp [data-ls="${i}"]`).click(); return window.__ng.S.eq.shield }); await wait(300); ok(r == null, 'tap the worn shield → off'); await E(() => { const i = window.__ng.S.load.indexOf(8); document.querySelector(`.gpan .ldp [data-ls="${i}"]`).click() }); await wait(300); ok(await E(() => window.__ng.S.eq.shield === 8 && !!document.querySelector('.gpan')), 'tap again → on (popup stays)');
    await E(() => document.querySelector('.gpan .ldp .ldgo').click()); await wait(900); ok(await E(() => !!document.querySelector('.ov.inv .ldbag')), '🎒 จัดชุด → the bag tab');
    /* the bag tab */
    r = await E(() => ({ slots: document.querySelectorAll('.ov.inv .ldbag .ldc').length, tab: !!document.querySelector('.ov.inv [data-bt="load"].on'), cards: document.querySelectorAll('.ov.inv .up2g [data-k]').length, tags: [...document.querySelectorAll('.ov.inv .up2g .up2s.hold')].map(x => x.textContent), lock: [...document.querySelectorAll('.ov.inv .up2g [data-k]')].filter(x => /Lv ?46/.test(x.textContent)).length }));
    console.log(JSON.stringify(r)); ok(r.slots === 8 && r.tab, 'bag tab 🎒 ชุดผจญภัย: 8 slots'); ok(r.cards >= 10 && r.tags.length === 8 && r.tags.every(t => /ช่อง \d/.test(t)), 'gear list with "ช่อง N" on the 8 in the loadout'); ok(r.lock === 1, '🔒 Lv46 shown on the king\'s sword');
    await E(() => document.querySelector('.ov.inv [data-k="i11"]').click()); await wait(400); r = await E(() => { const bt = document.querySelector('.ov.inv .up2d .up2btn'); return { dis: !!(bt && bt.disabled), t: bt && bt.textContent } }); ok(r.dis && /ต้อง Lv 46/.test(r.t), '🔒 the locked sword can\'t go in: ' + r.t);
    await E(() => document.querySelector('.ov.inv [data-k="i11"]').click()); await wait(300); ok(await E(() => !window.__ng.S.load.includes(11)), 'tapping it again does nothing');
    /* choose slot of the pickaxe → remove it · then put the branch in an empty slot by tapping the card twice */
    const pi = await E(() => window.__ng.S.load.indexOf(10)); await E(i => document.querySelector(`.ov.inv .ldbag [data-ls="${i}"]`).click(), pi); await wait(300);
    r = await E(() => { const bt = document.querySelector('.ov.inv .up2d .up2btn'); return bt && bt.textContent }); ok(/เอาออก/.test(r || ''), 'a filled slot → "เอาออก" button: ' + r);
    await E(() => document.querySelector('.ov.inv .up2d .up2btn').click()); await wait(400); r = await E(i => ({ v: window.__ng.S.load[i], ft: window.__ng.farmTools().map(o => o.id) }), pi); ok(r.v == null && !r.ft.includes('w:10'), 'removed → the pickaxe is no longer a farm tool');
    await shot('v589a-bag-empty');
    await E(() => document.querySelector('.ov.inv [data-lf="sword"]').click()); await wait(300); ok(await E(() => [...document.querySelectorAll('.ov.inv .up2g [data-k]')].every(x => !/เครื่องมือ/.test(x.textContent))), 'filter ⚔️ ดาบ');
    await E(() => document.querySelector('.ov.inv [data-k="i12"]').click()); await wait(300); r = await E(() => (document.querySelector('.ov.inv .up2d .up2btn') || {}).textContent); ok(/ใส่ช่อง/.test(r || ''), 'select a branch → "ใส่ช่อง N": ' + r);
    await shot('v589a-bag'); await E(() => document.querySelector('.ov.inv [data-k="i12"]').click()); await wait(400); r = await E(i => window.__ng.S.load[i], pi); ok(r === 12, 'tap again → the branch goes into the chosen slot');
    await E(() => document.querySelector('.ov.inv [data-lf="all"]').click()); await wait(300);
    /* a piece in the loadout can't be sold */
    r = await E(() => { const N = window.__ng; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openBag('sword', true); return 1 }); await wait(700);
    r = await E(() => { const ids = [...document.querySelectorAll('.ov.inv .up2g [data-k]')].map(x => x.dataset.k); return ids }); let sellIn = 0, sellOut = 0;
    for (const k of r) { const v = await E(k => { document.querySelector(`.ov.inv [data-k="${k}"]`).click(); return 0 }, k); await wait(250); const s = await E(k => ({ sell: !!document.querySelector('.ov.inv .up2d [data-sell]'), inL: window.__ng.S.load.includes(+k.slice(1)), eq: Object.values(window.__ng.S.eq).includes(+k.slice(1)) }), k); if (s.inL && s.sell) sellIn++; if (!s.inL && !s.eq && s.sell) sellOut++ }
    ok(sellIn === 0 && sellOut >= 1, `selling: loadout pieces have no sell button (${sellIn}) · others do (${sellOut})`);
    /* death drop never takes loadout pieces */
    r = await E(() => { const N = window.__ng, c = N.deathCand().filter(x => x.g === 'i').map(x => x.it.id); return { c, load: N.S.load } }); ok(r.c.every(id => !r.load.includes(id)) && r.c.length >= 1, `death candidates ${r.c} exclude the loadout`);
    r = await E(() => { const N = window.__ng, out = []; for (let i = 0; i < 25; i++) { const P = N.deathDrop(N.me.x, N.me.z); if (P) { for (const e of P.items) { if (e.g === 'i') out.push(e.it.id); N.S.bag.push && e.g === 'i' && N.S.bag.push(e.it) } N.S.lost = [] } } return { out, load: N.S.load } }); ok(r.out.every(id => !r.load.includes(id)), `25 faints: dropped ${[...new Set(r.out)]} · never a loadout piece`);
    /* gather hint: the pickaxe is in the bag but not the loadout → A at a rock says so (no silent pick) */
    await clean(pg); r = await E(async () => { const N = window.__ng, q = N.me; let best = null, bd = 1e9; for (const o of N.W.clear.values()) { if (!o.g || N.D.CLEAR[o.t].tool !== 'hammer' || o.t === 'pebble' || N.D.CLEAR[o.t].fixed) continue; const d = Math.hypot(o.x - q.x, o.z - q.z); if (d < bd) { bd = d; best = o } }
      if (!best) return { none: 1 }; N.S.hand = 'w'; N.placeMe(best.x + 1.3, best.z); N.PL.yaw = N.PL.yawT = Math.atan2(best.x - N.me.x, best.z - N.me.z); await new Promise(r => setTimeout(r, 1800)); const c = N.CTX, k = c && c.k, held = N.S.eq.sword; if (c && c.go) c.go(); await new Promise(r => setTimeout(r, 300));
      return { k, t: best.t, d: bd, held, after: N.S.eq.sword, msg: (document.getElementById('toast') || {}).innerText || '' } }); console.log(JSON.stringify(r));
    ok(!r.none && /อีเต้อ/.test(r.msg) && /ชุดผจญภัย/.test(r.msg), 'A at a rock with the pickaxe only in the bag → hint: ' + (r.msg || '').replace(/\n/g, ' '));
    ok(r.after === r.held, 'no silent auto-equip from the bag');
    await wait(2800); await E(() => { const t = document.getElementById('toast'); if (t) t.style.display = ''; const c = window.__ng.CTX; if (c && c.go) c.go() }); await wait(350); await shot('v589a-gather-hint');
    /* full loadout: wearing from the bag asks for a free slot first */
    r = await E(() => { const N = window.__ng; N.S.load = [5, 6, 7, 8, 9, 12, 'y:rod', 13]; N.loadFix(); const it = N.S.bag.find(x => x.id === 10), okE = N.loadEnsure(it); return { okE, load: N.S.load } }); ok(!r.okE && !r.load.includes(10), 'full loadout: wearing a non-loadout piece is refused');
    r = await E(() => { const N = window.__ng; N.loadRemove(N.S.load.indexOf(13)); const it = N.S.bag.find(x => x.id === 10), okE = N.loadEnsure(it); return { okE, load: N.S.load } }); ok(r.okE && r.load.includes(10), 'a free slot: it goes in');
    /* new loot fills a free slot */
    r = await E(() => { const N = window.__ng; N.loadRemove(N.S.load.indexOf(12)); const it = N.newItem('woodSword', 'B'); N.S.bag.push(it); N.autoEquipX(it); N.loadSync(); return { load: N.S.load, id: it.id } }); ok(r.load.includes(r.id), 'new loot fills a free loadout slot');
    ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close();
    /* a brand-new game: the starter tools fill the loadout (no story yet) */
    { const { ctx, pg, errs } = await boot(b, { v: 3, titleSeen: 1, lvV: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1 }, time: 600 });
      const r2 = await pg.evaluate(() => { const N = window.__ng; return { load: N.S.load, tools: N.farmTools().filter(o => o.it).map(o => N.D.ITEMS[o.it.t].kind) } }); console.log(JSON.stringify(r2));
      ok(Array.isArray(r2.load) && ['axe', 'pick', 'hoe', 'sickle'].every(k => r2.tools.includes(k)), 'new game: starter axe · pickaxe · hoe · sickle in the loadout');
      ok(!errs.length, 'no page errors (new game) ' + errs.join(' | ')); await ctx.close() }
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
