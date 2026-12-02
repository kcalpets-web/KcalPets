/* v5.88 🧱 รากฐาน: player level + Exp (+3 points · full heal) · one damage formula both ways (min 15%) · monster level by zone × role · gear level 🔒 ·
   💀 death pile (1–3 things · map marker · pick back up) → 📦 guild lost-and-found (fee · 7 days) · 📊 stats page from ☰ · old-save migration
   NODE_PATH=$(npm root -g) node newgame/tools/test/v588.js outDir  (screens: v588-*.png in outDir · copy to docs/art for the designer) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8900, OUT = process.argv[2] || '/tmp/ng_v588', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const BASE = { v: 3, spiritV: 1, hpV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, campClear: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, spirit: { hp: 0, en: 0, free: 0 }, coin: 5000 };
async function boot(b, save) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', JSON.stringify(s)) }, save);
  await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(2500); return { ctx, pg, errs } }
const clean = pg => pg.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); document.querySelectorAll('.toast,#toast').forEach(t => { t.style.display = 'none' }) });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try {
    /* ---------- a new-format save at Lv1 ---------- */
    { const { ctx, pg, errs } = await boot(b, { ...BASE, lvV: 1, lv: 1, exp: 0, pts: 0, hp: 120, en: 10, bag: [{ id: 5, t: 'travelerSword', r: 'B' }, { id: 6, t: 'kingSword', r: 'L' }, { id: 7, t: 'potLid', r: 'R' }, { id: 8, t: 'branch', r: 'B' }], eq: { sword: 5, shield: 7 }, mats: { wood: 9, stone: 4 }, nextItem: 20 });
      const E = (f, a) => pg.evaluate(f, a);
      let r = await E(() => { const N = window.__ng, D = N.D; return { lv: N.S.lv, need1: D.expNeed(1), need39: D.expNeed(39), st: N.pStats() } });
      ok(r.lv === 1 && r.st.hp === 500 && r.st.atk === 50 + 30 && r.st.def === 20 + 6, `Lv1 base 500/50/20 + sword 30 + pot lid 5 (🟦 +20% = 6) → ${JSON.stringify(r.st)}`);
      // level-up: +3 points · full HP and energy · toast
      await wait(3000); await clean(pg); await pg.evaluate(() => { document.getElementById('toast').style.display = '' }); await wait(600);
      r = await E(() => { const N = window.__ng; N.S.hp = 120; N.S.en = 10; N.pExp(N.D.expNeed(1) + 5); return { toast: /เลเวลอัป/.test(document.getElementById('toast').innerText), lv: N.S.lv, pts: N.S.pts, exp: N.S.exp, hp: N.S.hp, max: N.pStats().hp, en: N.S.en, enMax: N.pStats().en } });
      ok(r.lv === 2 && r.pts === 3 && r.exp === 5, `level up → Lv${r.lv} · 🔸 ${r.pts} points · Exp left ${r.exp}`);
      ok(r.hp === r.max && r.max === 550 && (r.en == null || r.en === r.enMax), `level up = full ❤️ ${r.hp}/${r.max} and ⚡`);
      await wait(700); await pg.evaluate(() => document.querySelectorAll('.ov').forEach(o => o.remove())); await pg.screenshot({ path: OUT + '/v588-levelup.png' });
      ok(r.toast, 'the level-up toast shows');   /* v5.91 (QA) read when it comes: the one-time ☁️ wall notice (15 s after the boot) can replace the toast before a slow screenshot ends */
      r = await E(() => { const N = window.__ng; N.pExp(N.D.expNeed(2) * 3 + N.D.expNeed(3) * 2); return { lv: N.S.lv, pts: N.S.pts } }); ok(r.lv >= 4 && r.pts === (r.lv - 1) * 3, `several levels at once → Lv${r.lv} · ${r.pts} points`);
      // Exp by monster level: far below = little
      r = await E(() => { const N = window.__ng, l0 = N.S.lv; N.S.lv = 20; const a = N.expMul(20), b2 = N.expMul(18), c = N.expMul(14), d = N.expMul(5), e = N.expMul(23); N.S.lv = l0; return { a, b2, c, d, e } });
      ok(r.a === 1 && r.b2 === 1 && r.c < .5 && r.d === .05 && r.e > 1, `Exp × by level gap: same 1 · −2 ${r.b2} · −6 ${r.c.toFixed(2)} · −15 ${r.d} · +3 ${r.e.toFixed(2)}`);
      // damage formula: ATK ±10% − DEF×0.6 · at least 15%
      r = await E(() => { const N = window.__ng, L = [], M = []; for (let i = 0; i < 300; i++) { const d = N.dmgCalcX(100, 50); if (!d.crit) L.push(d.d); const m = N.dmgCalcX(100, 1000); if (!m.crit) M.push(m.d) } return { lo: Math.min(...L), hi: Math.max(...L), mlo: Math.min(...M), mhi: Math.max(...M) } });
      ok(r.lo >= 60 && r.hi <= 80 && r.lo < 66 && r.hi > 74, `ATK 100 vs DEF 50 → ${r.lo}–${r.hi} (60–80)`);
      ok(r.mlo === 15 && r.mhi === 15, `a huge DEF still takes 15% of ATK (${r.mlo}–${r.mhi})`);
      // monster → player with the same formula (no ×5) · player → monster
      r = await E(() => { const N = window.__ng, q = N.me, m = N.monSpawn('goblin', q.x + 2, q.z, { lv: 4 }); m.gear = null; const atk = N.monAtkX(m), def = N.pStats().def, L = []; for (let i = 0; i < 40; i++) { N.S.hp = null; const h0 = N.pStats().hp; N.hitPlayerX(m, performance.now()); L.push(h0 - N.S.hp) } N.S.hp = null;
        const me = N.handAtkX(), P = []; for (let i = 0; i < 100; i++) { const d = N.dmgCalcX(me, m.T.def); if (!d.crit) P.push(d.d) } const o = { atk, def, lo: Math.min(...L), hi: Math.max(...L), T: { lv: m.T.lv, hp: m.T.hp, atk: m.T.atk, def: m.T.def }, me, plo: Math.min(...P), phi: Math.max(...P) }; return o });
      console.log(JSON.stringify(r));
      const lo = Math.round(r.atk * .9 - r.def * .6), hi = Math.round(r.atk * 1.1 - r.def * .6);
      ok(r.T.lv === 4 && r.T.hp === 650 && r.T.atk === 80 && r.T.def === 35, `goblin Lv4 (standard) = 650/80/35 · ${JSON.stringify(r.T)}`);
      ok(r.lo >= lo - 1 && r.hi <= Math.round(hi * 1.6) + 1 && r.lo <= hi, `goblin → you: ${r.lo}–${r.hi} (formula ${lo}–${hi} · crits ×1.6)`);
      const plo = Math.round(r.me * .9 - r.T.def * .6), phi = Math.round(r.me * 1.1 - r.T.def * .6); ok(r.plo >= plo - 1 && r.phi <= phi + 1, `you (ATK ${r.me}) → goblin: ${r.plo}–${r.phi} (formula ${plo}–${phi})`);
      // monsters by zone × role
      r = await E(() => { const N = window.__ng, D = N.D, K = { navalee: [250, -230], frosthelm: [650, -520], luminia: [690, 0] }, o = { harbour: N.zoneLv(192, 20), forest: N.zoneLv(92, -8) };
        for (const k in K) { const L = []; for (let i = 0; i < 30; i++) L.push(N.zoneLv(K[k][0], K[k][1])); o[k] = [Math.min(...L), Math.max(...L)] }
        const f = N.monSpawn('fishman', 250, -230); o.fish = { lv: f.T.lv, hp: f.T.hp, st: D.monStat('fishman', f.T.lv) }; o.eel = { lv: D.MON.eelBoss.lv, hp: D.MON.eelBoss.hp }; o.slime = { lv: D.MON.slime.lv, hp: D.MON.slime.hp, atk: D.MON.slime.atk };
        o.tough = D.monStat('rockGolem', 10); o.strong = D.monStat('shadeKnight', 10); o.boss = D.monStat('boneGiant', 10); o.std = D.monStat('goblin', 10); o.storm = D.MON.stormLord.lv; o.serp = D.MON.serpent.lv; o.crab = D.MON.crab.atk; o.boar = D.MON.boar.atk; return o });
      console.log(JSON.stringify(r));
      ok(r.harbour === 1 && r.forest >= 2 && r.forest <= 4, `the harbour Lv${r.harbour} · the forest Lv${r.forest}`);
      ok(r.navalee[0] >= 8 && r.navalee[1] <= 13 && r.frosthelm[0] >= 32 && r.frosthelm[1] <= 37 && r.luminia[0] >= 44 && r.luminia[1] <= 49, `kingdom bands: navalee ${r.navalee} · frosthelm ${r.frosthelm} · luminia ${r.luminia}`);
      ok(r.fish.lv >= 8 && r.fish.lv <= 13 && r.fish.hp === r.fish.st.hp, `a fish-man in navalee: Lv${r.fish.lv} · HP ${r.fish.hp}`);
      ok(r.eel.lv === 15 && r.eel.hp === Math.round((500 + 50 * 14) * 6) && r.storm === 50 && r.serp === 55, `bosses: eel Lv15 HP ${r.eel.hp} · storm lord 50 · serpent 55`);
      ok(r.slime.hp === 250 && r.slime.atk === 40, `slime (small) Lv1 HP ${r.slime.hp} ATK ${r.slime.atk}`);
      ok(r.std.hp === 950 && r.tough.hp === 1425 && r.tough.def === 91 && r.strong.atk === 182 && r.boss.hp === 5700 && r.boss.atk === 168, 'roles: standard · tough · strong · boss multipliers at Lv10');
      ok(r.crab === 0 && r.boar > 0, `animals: a crab never attacks (ATK ${r.crab}) · a boar charges (ATK ${r.boar})`);
      // gear level: 🔒 above your level
      r = await E(() => { const N = window.__ng, it = N.S.bag.find(x => x.t === 'kingSword'); const okEq = N.equipA(it); return { okEq, eq: N.S.eq.sword, lock: N.lvLocked(it), lv: N.itemLv(it), ts: N.D.ITEMS.travelerSword.atk, ks: N.D.ITEMS.kingSword.atk, ls: N.D.ITEMS.lightSword.atk, sh: N.D.ITEMS.woodShield.def, rStat: N.itemStats({ t: 'woodShield', r: 'R' }).def, aKn: N.D.WEAR.a_knight.def, aLv: N.D.WEAR.a_knight.lv } });
      ok(!r.okEq && r.eq === 5 && r.lock && r.lv === 46, `the king's sword (Lv${r.lv}) can't be held at Lv4 · still holding #${r.eq}`);
      ok(r.ts === 30 && r.ks === 300 && r.ls === 312 && r.sh === 6 && r.rStat === 7 && r.aKn === 54 && r.aLv === 41, `item stats from level: traveler 30 · king 300 · light 312 (v5.89: no ⭐ +15%) · wood shield 6 (🟦 +20% = ${r.rStat}) · knight armour Lv41 DEF 54`);
      await E(() => window.__ng.openBag('sword')); await wait(900);
      const lk = await E(() => [...document.querySelectorAll('.ov')].some(o => /Lv ?46/.test(o.innerText) && /ต้อง Lv 46/.test(o.innerText))); ok(lk, 'the bag shows 🔒 LvN on the locked sword');
      await pg.screenshot({ path: OUT + '/v588-bag-lock.png' }); await clean(pg);
      // durability: gone (no wear · no repair tab)
      r = await E(() => { const N = window.__ng, it = N.S.bag.find(x => x.id === 5); for (let i = 0; i < 500; i++) N.wearItemX('sword'); return { br: !!it.br, d: it.d, full: N.itemStats(it).dur } });
      ok(!r.br, `gear never wears out (no durability) ${JSON.stringify(r)}`);
      // stats page from ☰
      await E(() => window.__ng.openMenuPick()); await wait(600); const hasBtn = await E(() => !!document.querySelector('[data-mp="stats"]')); ok(hasBtn, 'the ☰ menu has 📊 ค่าพลัง');
      await E(() => { const x = document.querySelector('[data-mp="stats"]'); if (x) x.click(); else window.__ng.openStats() }); await wait(900);
      r = await E(() => { const o = document.querySelector('.stp'), t = o ? o.innerText : ''; return { on: !!o, cards: document.querySelectorAll('.stp .stc').length, eq: document.querySelectorAll('.stp .eqc').length, back: !!document.querySelector('.ov .back'), lv: /Lv \d+/.test(t), soon: /เร็วๆ นี้/.test(t), tree: /ต้นไม้สกิล/.test(t) } });
      ok(r.on && r.cards === 4 && r.eq === 6 && r.back && r.lv && r.tree && !r.soon, `the stats page: back button · Lv + Exp · 4 stat cards · 6 gear cards · points → "🌳 ต้นไม้สกิล" (v5.90 · was "เร็วๆ นี้") ${JSON.stringify(r)}`);
      await pg.screenshot({ path: OUT + '/v588-stats.png' }); await clean(pg);
      // a fight with the new numbers
      await E(() => { const N = window.__ng, q = N.me; for (const m of [...N.mons]) if (!m.T.animal) try { N.monGoneX && N.monGoneX(m) } catch (e) { } const m = N.monSpawn('goblin', q.x + 1.6, q.z + .4, { lv: 4, aggro: true }); m.gear = null; window._m = m });
      for (let i = 0; i < 4; i++) { await E(() => { const N = window.__ng; N.slashAll(); try { N.hitPlayerX(window._m, performance.now()) } catch (e) { } }); await wait(350) }
      await pg.screenshot({ path: OUT + '/v588-fight.png' });
      // a kill gives Exp scaled by its level · pets with you share
      r = await E(() => { const N = window.__ng, q = N.me, m = N.monSpawn('goblin', q.x + 3, q.z, { lv: 4 }), e0 = N.S.exp, l0 = N.S.lv; N.killExp(m, q.x, q.z); return { got: N.S.exp - e0 + (N.S.lv > l0 ? 1e6 : 0), want: m.T.exp } });
      ok(r.got === r.want || r.got > 1e5, `a Lv4 goblin gives ${r.want} Exp at Lv4`);
      await E(() => { const N = window.__ng; for (const m of [...N.mons]) N.monGoneX(m); N.S.hp = null; const q = N.me; N.placeMeX(q.x + 22, q.z + 4) }); await wait(1200);
      // 💀 death: 1–3 non-worn, non-quest things fall in a pile · map marker · pick back up
      r = await E(() => { const N = window.__ng, q = N.me; N.S.ckpt = null; const before = N.S.bag.length + Object.values(N.S.mats).reduce((a, b) => a + b, 0); N.faintX('😵 test'); const P = N.S.lost[N.S.lost.length - 1]; return { n: N.S.lost.length, items: P ? P.items.length : 0, worn: P ? P.items.some(e => e.g === 'i' && Object.values(N.S.eq).includes(e.it.id)) : true, at: P ? [Math.round(P.x), Math.round(P.z)] : null, me: [Math.round(q.x), Math.round(q.z)] } });
      ok(r.n === 1 && r.items >= 1 && r.items <= 3 && !r.worn, `fainting drops ${r.items} thing(s) in a 💀 pile (none worn)`);
      await wait(4500);
      r = await E(() => { const N = window.__ng, P = N.S.lost[0]; N.placeMeX(P.x + 4, P.z + 1); return { x: P.x, z: P.z } }); await wait(1800);
      ok(await E(() => window.__ng.PILES.size === 1), 'the pile shows in the world');
      await clean(pg); await pg.screenshot({ path: OUT + '/v588-pile-world.png' });
      await E(() => window.__ng.openMap()); await wait(1500); ok(await E(() => !!document.querySelector('.upin.skull')), 'the map shows 💀 where you fell'); await pg.screenshot({ path: OUT + '/v588-pile-map.png' }); await E(() => { for (const o of [...document.querySelectorAll('.ov')].reverse()) { const bk = o.querySelector('.back'); if (bk) bk.click() } }); await wait(600); console.log('after map', JSON.stringify(await E(() => ({ lost: window.__ng.S.lost.length, me: [window.__ng.me.x, window.__ng.me.z] }))));
      r = await E(() => { const N = window.__ng, P = N.S.lost[0], n = P.items.length; N.placeMeX(P.x + .5, P.z); return n }); await wait(1500);
      ok(await E(() => window.__ng.S.lost.length === 0 && window.__ng.PILES.size === 0), 'walking over the pile picks everything back up');
      // 📦 left a day → the guild counter · fee 20% (min 10) · 7 days
      await E(() => { const N = window.__ng, q = N.me; N.S.hp = null; N.placeMeX(q.x + 30, q.z) }); await wait(1200); r = await E(() => { const N = window.__ng; N.faintX('😵 test 2'); return N.S.lost.length }); await wait(4500);
      r = await E(() => { const N = window.__ng; N.S.dayN = (N.S.dayN || 0) + 1; N.S.time = (N.S.time || 0) + 5; N.lostTick(); return { lost: N.S.lost.length, f: N.S.lostF.length, toast: /ของหายส่งไปที่กิลด์แล้ว/.test(document.getElementById('toast').innerHTML) } });
      ok(r.lost === 0 && r.f >= 1 && r.toast, `after a day the pile goes to the guild (${r.f} thing(s)) + the hint toast ${JSON.stringify(r)}`);
      await E(() => window.__ng.openCounter()); await wait(800);
      r = await E(() => { const t = (document.querySelector('.lostf') || {}).innerText || ''; return { rows: document.querySelectorAll('.lostf .lfr').length, days: /อีก 7 วัน/.test(t), fee: document.querySelectorAll('.lostf [data-lf]').length > 0 && /รับคืน/.test(t), where: /ค่าธรรมเนียม/.test(t) } });
      ok(r.rows >= 1 && r.days && r.fee && r.where, `${JSON.stringify(r)} the counter lists ${r.rows} lost thing(s) · where · days left · fee`);
      await pg.evaluate(() => { const l = document.querySelector('.lostf'); if (l) l.scrollIntoView() }); await wait(300); await pg.screenshot({ path: OUT + '/v588-lostfound.png' });
      r = await E(() => { const N = window.__ng, f = N.S.lostF[0], fee = N.lostFee(f.e), want = Math.max(10, Math.round(N.lostVal(f.e) * .2)), c0 = N.S.coin, n0 = N.S.lostF.length; document.querySelector('[data-lf="0"]').click(); return { fee, want, paid: c0 - N.S.coin, left: N.S.lostF.length, n0 } });
      ok(r.fee === r.want && r.paid === r.fee && r.left === r.n0 - 1, `claiming back costs 🪙 ${r.paid} (20% · min 10)`); await clean(pg);
      r = await E(() => { const N = window.__ng; N.S.lostF.push({ e: { g: 'mats', k: 'wood', n: 1 }, where: 'x', t: N.gMin() }); N.S.dayN += 8; N.lostTick(); return N.S.lostF.length });
      ok(r === 0, r + ' after 7 days at the counter the things are gone for good');
      ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close() }

    /* ---------- an old save (before v5.88): the level from kingdoms / guild rank · points · gear above the level comes off · HP in proportion ---------- */
    { const { ctx, pg, errs } = await boot(b, { ...BASE, hp: 350, spirit: { hp: 2, en: 0, free: 0 }, restored: { navalee: 1, sylvaren: 2 }, has: { sword: 1, bolt: 1 }, minib: { sylvaren: 1 }, rank: { r: 1, bp: 0 },
        bag: [{ id: 5, t: 'kingSword', r: 'B' }, { id: 6, t: 'rootSword', r: 'R' }, { id: 7, t: 'kingShield', r: 'B' }], eq: { sword: 5, shield: 7 }, clothes: { a_knight: 1, s_tank: 1, s_shorts: 1 }, wear: { head: null, body: 'a_knight', legs: 's_shorts' }, wearV: 3, nextItem: 20 });
      const r = await pg.evaluate(() => { const N = window.__ng; return { lv: N.S.lv, pts: N.S.pts, eq: N.S.eq, body: N.S.wear.body, hp: N.S.hp, max: N.pStats().hp, v: N.S.lvV, lvs: N.S.bag.map(x => x.lv), wl: N.wearLv('a_knight') } });
      console.log(JSON.stringify(r));
      ok(r.lv === 20 && r.v === 1, `2 kingdoms finished → Lv${r.lv} (rank E = 6 is lower)`);
      ok(r.pts === 57 + 2, `points = 3×19 + 2 bosses = ${r.pts}`);
      ok(r.eq.sword === 5 && r.eq.shield === 7 && r.body === 'a_knight' && r.lvs.every(l => l <= 20) && r.wl === 20, `v5.89 (designer) gear above Lv20 is capped at Lv20 and stays on (king sword 46 · king shield 31 · knight armour 41 → ${r.lvs} · ${r.wl})`);
      ok(Math.abs(r.hp - Math.round(350 / 700 * r.max)) <= 1, `HP kept in proportion: 350/700 → ${r.hp}/${r.max}`);
      ok(!errs.length, 'no page errors ' + errs.join(' | ')); await ctx.close() }
  } catch (e) { ok(false, 'threw ' + e.stack) }
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
