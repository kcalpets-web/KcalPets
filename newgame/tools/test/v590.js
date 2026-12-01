/* v5.90 🌳 skill tree (hub): buy rules (level · next to an owned node · ≤3 ranks × 1 · skills 2 once · arm points · Lv2 after Lv1 · Lv3 1 of 2 · story) · total cost 293 ·
   stat nodes in pStats · every one of the 13 skills does its real thing · the X wheel (3 slots) · ❓ 🌳 hidden until the gems · old-save migration (spirits → nodes / 🪙 · hawk/bear/eel → f/b/l) · reset
   NODE_PATH=$(npm root -g) node newgame/tools/test/v590.js outDir  (screens: v590-*.png in outDir · copy to docs/art for the designer) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8909, OUT = process.argv[2] || '/tmp/ng_v590', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const BASE = { v: 3, spiritV: 1, storySpV: 1, hpV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, campClear: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, coin: 5000, lvV: 1, eqV: 1, bag: [{ id: 5, t: 'travelerSword', r: 'B', lv: 1 }], eq: { sword: 5 }, nextItem: 20 };
async function boot(b, save) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', JSON.stringify(s)) }, save);
  await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(2500); return { ctx, pg, errs } }
const clean = pg => pg.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); document.querySelectorAll('.toast,#toast').forEach(t => { t.style.display = 'none' }) });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try {
    /* ---------- an old save: ❤️ 4 · ⚡ 1 · ✨ 2 spirits · the old wheel 🦅 🐻 ⚡ · Lv22 · bolt won · no gems yet ---------- */
    if (!process.env.ONLY2) { const { ctx, pg, errs } = await boot(b, { ...BASE, lv: 22, exp: 0, pts: 66, bossPt: { eelBoss: 1 }, has: { sword: 1, bolt: 1 }, spirit: { hp: 4, en: 1, free: 2 }, sk: { X: 'hawk', A: 'bear', Y: 'eel' }, hp: 500 });
      const E = (f, a) => pg.evaluate(f, a);
      let r = await E(() => { const N = window.__ng, S = N.S; return { st: S.st, mig: S.stMig, sk: { X: N.skSlot('X'), A: N.skSlot('A'), Y: N.skSlot('Y') }, sp: S.spirit, coin: S.coin, left: N.tsLeft(), have: N.tsHave(), spent: N.tsSpent(), hp: N.pStats().hp, base: N.D.baseStat(22).hp, hpS: N.stSum('hp'), enS: N.stSum('en') } });
      ok(r.st && r.st.v === 6 && r.st.freeReset === 1, `S.st made (v6 · free reset) ${JSON.stringify(r.st)}`);
      ok(r.mig.hearts === 4 && r.mig.en === 1 && r.st.bonus === r.mig.placed && r.st.bonus > 0 && r.spent === r.st.bonus, `❤️×4 ⚡×1 spirits → ${r.mig.placed} bonus points placed in the tree (spent ${r.spent})`);
      ok(r.hpS >= 12 && r.enS >= 3, `❤️ spirits went into ❤️ nodes (${r.hpS} ranks = +${r.hpS * 15} HP) · ⚡ into ⚡ nodes (${r.enS})`);
      ok(r.sp.hp === 0 && r.sp.en === 0 && r.sp.free === 0 && r.coin === 5000 + r.mig.coin && r.mig.coin >= 2 * 150, `spirits emptied · ✨ ×${r.mig.free} (+ unplaced) → 🪙 ${r.mig.coin}`);
      ok(r.left === 66 && r.have === 66 + r.st.bonus, `v5.88 points kept: 66 left to spend (have ${r.have})`);
      ok(r.sk.X === 'f' && r.sk.A === 'b' && r.sk.Y === 'l', `old wheel 🦅🐻⚡ → tree 🦅 fly · 💥 burst · ⚡ bolt ${JSON.stringify(r.sk)}`);
      ok(r.hp === r.base + r.hpS * 15, `pStats HP = base ${r.base} + tree ${r.hpS * 15} (no spirit hearts) → ${r.hp}`);
      // the tree data: 73 stat nodes · 13 skills · the whole tree costs 293
      r = await E(() => { const D = window.__ng.D, N = D.ST_NODES, st = N.filter(n => n.k === 'stat'), sk1 = N.filter(n => n.k === 'skill' && n.l === 1), cost = st.reduce((a, n) => a + n.r, 0) + N.filter(n => n.k === 'skill' || n.k === 'branch' && n.id.endsWith('3a')).length * 2; return { st: st.length, sk: sk1.length, cost, max3: st.every(n => n.r <= 3), skills: D.ST_SKILLS.length, wheel: D.ST.wheel.length, pas: D.ST.passive.length, fx: Object.keys(D.ST.fx).length } });
      ok(r.st === 73 && r.sk === 13 && r.skills === 13 && r.cost === 293 && r.max3, `tree: ${r.st} stat nodes (≤3 ranks) · ${r.sk} skills · total cost ${r.cost} (= 293)`);
      ok(r.wheel === 9 && r.pas === 4 && r.fx === 13, `9 pressed skills for the wheel · 4 passives · numbers for all 13`);
      // buy rules
      r = await E(() => { const N = window.__ng, S = N.S; N.tsReset(); const o = {};
        o.far = N.tsWhy('atk_c3'); o.hiLv = N.tsWhy('atk_l8'); o.b1 = N.tsWhy('atk_t1'); o.have = N.tsHave(); o.buy1 = N.tsBuy('atk_t1'); o.r1 = N.stR('atk_t1'); o.left1 = N.tsLeft();
        N.tsBuy('atk_t1'); N.tsBuy('atk_t1'); o.full = N.tsWhy('atk_t1'); o.buy4 = N.tsBuy('atk_t1'); o.r3 = N.stR('atk_t1'); o.atk = N.stSum('atk');
        o.adj = N.tsWhy('atk_t2'); N.tsBuy('atk_t2'); N.tsBuy('atk_r3'); o.skNoPts = N.tsWhy('b_sk1'); o.lv2first = N.tsWhy('b_sk2'); return o });
      ok(/ต่อจาก/.test(r.far) && /Lv 38/.test(r.hiLv), `not next to an owned node → "${r.far}" · above your level → "${r.hiLv}"`);
      ok(r.b1 === '' && r.buy1 && r.r1 === 1 && r.left1 === r.have - 1, `next to 🌱: buy rank 1 for 1 point (left ${r.left1})`);
      ok(r.r3 === 3 && !r.buy4 && /เต็ม/.test(r.full) && r.atk === 3, `a stat node stops at 3 ranks ("${r.full}")`);
      ok(r.adj === '' && /ลงแต้ม/.test(r.skNoPts) && /Lv1 ก่อน/.test(r.lv2first), `skill needs arm points: "${r.skNoPts}" · Lv2 needs Lv1: "${r.lv2first}"`);
      r = await E(() => { const N = window.__ng, S = N.S, o = {}; for (let i = 0; i < 2; i++) { N.tsBuy('atk_t2'); N.tsBuy('atk_r3') } for (const id of ['atk_c3', 'atk_c4', 'atk_r4', 'def_t1']) for (let i = 0; i < 3; i++) N.tsBuy(id);
        o.arm = N.tsArm(['atk', 'def']); o.left0 = N.tsLeft(); o.why = N.tsWhy('b_sk1'); o.buy = N.tsBuy('b_sk1'); o.cost = o.left0 - N.tsLeft(); o.again = N.tsBuy('b_sk1'); o.lv = N.stLv('b'); o.wheelA = N.skSlot('A'); return o });
      ok(r.arm >= 18 && r.why === '' && r.buy && r.cost === 2 && !r.again && r.lv === 1, `💥 Lv1 with ⚔️+🛡️ ${r.arm} ≥ 18 → bought for 2 points once (Lv${r.lv})`);
      r = await E(() => { const N = window.__ng, S = N.S, o = {}; S.lv = 40; S.pts = 400; S.st.r = Object.assign(S.st.r, { b_sk2: 1 }); for (const n of N.D.ST_NODES) if (n.k === 'stat' && (n.arm === 'atk' || n.arm === 'def')) S.st.r[n.id] = n.r;
        o.a = N.tsBuy('b_sk3a'); o.bWhy = N.tsWhy('b_sk3b'); o.b = N.tsBuy('b_sk3b'); o.pick = N.stLv('b') + (N.S.st.r.b_sk3a ? 'a' : 'b'); o.fx = N.stFx('b'); o.fut = N.tsWhy('b_sk4a'); return o });
      ok(r.a && !r.b && /เลือกอีกทาง/.test(r.bWhy) && r.pick === '3a', `Lv3: pick 1 of 2 (🔥 then 🗿 → "${r.bWhy}")`);
      ok(r.fx.atk === .4 && r.fx.def === .1 && r.fx.en === 3 && r.fx.s === 40 && r.fx.cd === 150, `Lv3 🔥 on top of Lv2: ${JSON.stringify(r.fx)}`);
      ok(/อนาคต/.test(r.fut), `Lv4 slot kept for later ("${r.fut}")`);
      // story gate: ⚡ needs the eel · ❓ 🌳 hidden until the gems
      r = await E(() => { const N = window.__ng, S = N.S, o = {}; S.has.bolt = 0; S.st.r.atk_l4 = 3; o.l = N.tsWhy('l_sk1'); S.has.bolt = 1; o.l2 = N.tsWhy('l_sk1'); S.st.r.def_r4 = 3; S.st.r.hp_l4 = 3; o.u = N.tsWhy('u_sk1'); N.openTree(); const el = document.querySelector('[data-n="u_sk1"]'); o.uIc = el && el.textContent; o.uPill = [...document.querySelectorAll('.tsPill')].map(x => x.textContent).filter(t => /\?\?\?|รีเลือด/.test(t)); S.has.treeBless = 1; o.u2 = N.tsWhy('u_sk1'); return o });
      ok(/ปลาไหล/.test(r.l) && r.l2 === '', `⚡ needs the story: "${r.l}" → after the eel: buyable`);
      ok(/❓/.test(r.u) && r.uIc === '❓' && r.uPill.length && r.uPill.every(t => /\?\?\?/.test(t)), `🌳 shows as ❓ ??? until the gems ("${r.u}" · ${JSON.stringify(r.uPill)})`);
      ok(r.u2 === '', '🌳 buyable once the gems are placed');
      // reset (free once) → points back
      r = await E(() => { const N = window.__ng, S = N.S, sp = N.tsSpent(); N.tsReset(); return { sp, after: N.tsSpent(), left: N.tsLeft() } });
      ok(r.sp > 0 && r.after === 0 && r.left > 0, `🔄 reset gives every point back (${r.sp} → 0)`);
      ok(!errs.length, 'no page errors (old save) ' + errs.slice(0, 3).join(' | '));
      await ctx.close() }
    /* ---------- a Lv30 hero for the screens and the skills ---------- */
    { const { ctx, pg, errs } = await boot(b, { ...BASE, lv: 30, exp: 0, pts: 87, bossPt: { eelBoss: 1, x1: 1 }, has: { sword: 1, bolt: 1, treeBless: 1, glider: 1 }, spirit: { hp: 0, en: 0, free: 0 }, sk: { X: 'f', A: 'b', Y: 'l' }, meals: {}, st: { v: 6, r: {}, bonus: 0, freeReset: 1 } });
      const E = (f, a) => pg.evaluate(f, a);
      // a path like the mock: up the ⚔️ arm to 🗡️ · 💥 · ⚡
      let r = await E(() => { const N = window.__ng, S = N.S; for (const id of ['atk_t1', 'atk_t2', 'atk_c3', 'atk_c4', 'atk_cl5', 'atk_r3', 'atk_l3', 'atk_l4', 'def_t1', 'def_t2', 'def_l3', 'atk_r4', 'en_t1']) for (let i = 0; i < 3; i++) N.tsBuy(id);
        const o = { b: N.tsBuy('b_sk1'), l: N.tsBuy('l_sk1'), sp: N.tsWhy('sp_sk1'), left: N.tsLeft(), slots: { X: N.skSlot('X'), A: N.skSlot('A'), Y: N.skSlot('Y') } }; return o });
      ok(r.b && r.l, `bought 💥 and ⚡ on a ⚔️ path (left ${r.left}) · sp: "${r.sp}"`);
      await clean(pg); await E(() => { const N = window.__ng; N.TSV.z = .62; N.TSV.tx = 30; N.TSV.ty = 150; N.openTree() }); await wait(900); await pg.screenshot({ path: OUT + '/v590-tree.png' });
      // tap a node → its card · buy from the card
      await E(() => { const N = window.__ng; N.TSV.sel = 'sp_sk1'; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openTree() }); await wait(700);
      r = await E(() => { const d = document.querySelector('.tsDet.on'); return { on: !!d, txt: d && d.innerText, btn: d && d.querySelector('#tsBuy') && d.querySelector('#tsBuy').disabled } });
      ok(r.on && /ดาบลอย/.test(r.txt) && /ATK×1\.2/.test(r.txt), 'node card: 🗡️ ดาบลอย Lv1 · its effect · what it needs');
      await pg.screenshot({ path: OUT + '/v590-node.png' });
      r = await E(() => { const N = window.__ng; N.tsBuy('atk_cl5'); for (const id of ['atk_l5', 'atk_r5', 'atk_cr5']) for (let i = 0; i < 3; i++) N.tsBuy(id); return { why: N.tsWhy('sp_sk1'), arm: N.tsArm(['atk']) } });
      if (r.why) console.log('sp why', JSON.stringify(r));
      // tap test: the real pointer path on a node
      await E(() => { const N = window.__ng; N.TSV.sel = null; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openTree() }); await wait(700);
      r = await E(() => { const e = document.querySelector('[data-n="sp_sk1"]').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 } });
      await pg.mouse.click(r.x, r.y); await wait(500);
      r = await E(() => { const d = document.querySelector('.tsDet.on'), bt = d && d.querySelector('#tsBuy'); return { on: !!d, dis: bt ? bt.disabled : null } });
      ok(r.on, `tapping a node opens its card (buy button ${r.dis === false ? 'on' : 'off'})`);
      if (r.dis === false) { await pg.click('#tsBuy'); await wait(400) }
      r = await E(() => ({ lv: window.__ng.stLv('sp') })); ok(r.lv === 1, `🗡️ learned from the card → Lv${r.lv}`);
      // pick 1 of 2 card
      await E(() => { const N = window.__ng, S = N.S; S.lv = 40; S.pts = 300; for (const n of N.D.ST_NODES) if (n.k === 'stat' && n.arm === 'atk') S.st.r[n.id] = n.r; S.st.r.sp_sk2 = 1; N.TSV.sel = 'sp_sk3a'; N.TSV.z = .8; N.TSV.tx = 30; N.TSV.ty = 330; document.querySelectorAll('.ov').forEach(o => o.remove()); N.openTree() }); await wait(800);
      r = await E(() => document.querySelector('.tsDet.on').innerText); ok(/เลือกได้ 1|เลือก 1/.test(r), 'Lv3 card says pick 1 of 2');
      await pg.screenshot({ path: OUT + '/v590-pick.png' });
      await E(() => { const N = window.__ng, S = N.S; S.lv = 30; S.st.r.sp_sk2 = 0; delete S.st.r.sp_sk2; for (const n of N.D.ST_NODES) if (n.k === 'stat' && n.arm === 'atk' && n.lv > 30) delete S.st.r[n.id] });
      // the wheel: hold X → 3 slots · the assign sheet
      await clean(pg); await E(() => { const N = window.__ng; N.setSkSlot('X', 'sp') }); await E(() => window.__ng.skwShow(true)); await wait(500);
      r = await E(() => { const w = document.getElementById('skw'); return { on: w.classList.contains('on'), n: w.querySelectorAll('[data-skw="X"],[data-skw="A"],[data-skw="Y"]').length, txt: w.innerText, set: !!w.querySelector('[data-skw="set"]') } });
      ok(r.on && r.n === 3 && /ดาบลอย/.test(r.txt) && /ระเบิดพลัง/.test(r.txt) && /สายฟ้า/.test(r.txt) && r.set, `hold X → wheel with 3 slots (🗡️ 💥 ⚡) + 🌳 จัดสกิล`);
      await pg.screenshot({ path: OUT + '/v590-wheel.png' });
      await E(() => window.__ng.skwShow(false)); await E(() => window.__ng.tsWheelSheet()); await wait(500);
      r = await E(() => document.querySelector('.ov:last-child').innerText); ok(/จัดสกิล/.test(r) && /ดาบลอย/.test(r), 'the wheel sheet lists the learned pressed skills');
      await E(() => { const x = document.querySelector('[data-sks="Y:b"]'); x && x.click() }); r = await E(() => ({ Y: window.__ng.skSlot('Y'), A: window.__ng.skSlot('A') }));
      ok(r.Y === 'b' && r.A === 'l', `assign 💥 to Y → swaps with ⚡ (${JSON.stringify(r)})`);
      await pg.screenshot({ path: OUT + '/v590-wheelset.png' }); await clean(pg);
      r = await E(() => { const N = window.__ng; N.S.st.r = {}; return { why: N.setSkSlot('X', 'hu'), X: N.skSlot('X') } }); ok(r.X === 'sp', `a skill you haven't learned can't go in the wheel (X stays ${r.X})`);

      /* ---------- every skill's effect ---------- */
      const setup = (ids, extra) => E(([ids, extra]) => { const N = window.__ng, S = N.S; S.st.r = {}; for (const id of ids) S.st.r[id] = 1; S.stB = {}; for (const k in N.PSK) delete N.PSK[k]; N.TSF.ch = {}; S.hp = null; S.en = null; S.enB = 0; S.tired = false; S.deb = {}; for (const m of [...N.mons]) if (!m.T.horse) try { N.monGoneX(m) } catch (e) { } if (extra) Object.assign(S, extra) }, [ids, extra]);
      const spawn = (k, dx, dz, o) => E(([k, dx, dz, o]) => { const N = window.__ng, q = N.me, m = N.monSpawn(k || 'goblin', q.x + dx, q.z + dz, Object.assign({ lv: 20 }, o || {})); m.gear = null; m.born = 0; window.__m = window.__m || []; window.__m.push(m); return window.__m.length - 1 }, [k, dx, dz, o]);
      const mon = i => `window.__m[${i}]`;
      // ⚡ lightning Lv1: everyone within 10 m · stun · ATK×1.5 − DEF×0.6
      await setup(['l_sk1']); let i1 = await spawn('goblin', 3, 0), i2 = await spawn('goblin', -4, 2), i3 = await spawn('goblin', 16, 0);
      r = await E(([a, b2, c]) => { const N = window.__ng, M = window.__m, h = [M[a].hp, M[b2].hp, M[c].hp], u = N.tsUse('l'); return { u, d: [h[0] - M[a].hp, h[1] - M[b2].hp, h[2] - M[c].hp], st: M[a].stunT > performance.now(), cd: N.PSK.l - Date.now(), again: N.tsUse('l') } }, [i1, i2, i3]);
      ok(r.u && r.d[0] > 0 && r.d[1] > 0 && r.d[2] === 0 && r.st && r.cd > 85000 && !r.again, `⚡ Lv1: hits the 2 within 10 m (${r.d}) · stuns · cool-down 90 s · not again`);
      await wait(300); await pg.screenshot({ path: OUT + '/v590-bolt.png' });
      await setup(['l_sk1', 'l_sk2', 'l_sk3a']); i1 = await spawn('goblin', 5, 0); i2 = await spawn('goblin', 9, 0); i3 = await spawn('goblin', 13, 0); const i4 = await spawn('goblin', 17, 0);
      r = await E(([a, b2, c, d]) => { const N = window.__ng, M = window.__m, L = [a, b2, c, d].map(i => M[i]), h = L.map(m => m.hp); N.tsUse('l'); return { d: L.map((m, j) => h[j] - m.hp), n: N.TSF.lastN } }, [i1, i2, i3, i4]);
      ok(r.d.every(x => x > 0) && r.d[0] > r.d[3], `⛓️ chain bolt jumps on through 4 (−20% each): ${r.d}`);
      await setup(['l_sk1', 'l_sk2', 'l_sk3b']); i1 = await spawn('goblin', 4, 0, { lv: 40 });
      await E(i => { const N = window.__ng, m = window.__m[i]; window.__h0 = m.hp; N.tsUse('l') }, i1); await wait(400); r = await E(i => window.__h0 - window.__m[i].hp, i1); let r2 = 0; for (let t = 0; t < 30; t++) { await wait(300); r2 = await E(i => window.__h0 - window.__m[i].hp, i1); if (t >= 7 && r2 > r * 2.2) break }   /* slow frames delay the 1 s timers: poll (cap 9 s) */
      ok(r > 0 && r2 > r * 2.2, `⛈️ storm: 3 strikes 1 s apart (first ${r} · then ${r2})`);
      // 💥 burst: ATK / DEF +15% for 30 s · Lv2 pushes · 🗿 min damage 10%
      await setup(['b_sk1']); r = await E(() => { const N = window.__ng, a0 = N.pStats().atk, d0 = N.pStats().def; N.tsUse('b'); const p = N.pStats(); return { a0, d0, a: p.atk, d: p.def, left: N.S.stB.b - Date.now() } });
      ok(Math.abs(r.a - Math.round(r.a0 * 1.15)) <= 1 && Math.abs(r.d - Math.round(r.d0 * 1.15)) <= 1 && r.left > 29000, `💥 Lv1: ATK ${r.a0}→${r.a} · DEF ${r.d0}→${r.d} for 30 s`);
      await setup(['b_sk1', 'b_sk2', 'b_sk3b']); r = await E(() => { const N = window.__ng, L = [], H = []; for (let i = 0; i < 60; i++) { const x = N.tsMonHitX(100, 1000); if (!x.crit) L.push(x.d) } N.tsUse('b'); for (let i = 0; i < 60; i++) { const x = N.tsMonHitX(100, 1000); if (!x.crit) H.push(x.d) } return { lo: Math.min(...L), hi: Math.min(...H), still: !!N.S.stB.b } });
      ok(r.lo === 15 && r.hi === 10, `🗿 rock: the least you take 15% → 10% (${r.lo} → ${r.hi})`);
      // 🦅 fly: up 16 m · Lv3 🪽 hovers · Lv3 🦅 dive (X in the air)
      await setup(['f_sk1']); r = await E(() => { const N = window.__ng, y0 = N.me.y, u = N.tsUse('f'), L = N.LIFTX; return { u, top: L && L.top - y0, cd: N.PSK.f - Date.now() } });
      ok(r.u && Math.abs(r.top - 16) < .01 && r.cd > 59000, `🦅 Lv1: up ${r.top} m · cool-down 60 s ${JSON.stringify(r)}`);
      await wait(1200); await pg.screenshot({ path: OUT + '/v590-fly.png' }); await wait(2500);
      await setup(['f_sk1', 'f_sk2', 'f_sk3b']); r = await E(() => { const N = window.__ng, y0 = N.me.y; N.tsUse('f'); const L = N.LIFTX; return { top: L.top - y0, hold: L.hold - L.t0 - L.dur } }); await wait(4500); const fl = await E(() => !!window.__ng.LIFTX);
      ok(Math.abs(r.top - 24) < .01 && Math.abs(r.hold - 8000) < 5 && fl, `🪽 Lv2 24 m · Lv3 hovers 8 s (still up after 4.5 s: ${fl})`);
      await E(() => { const N = window.__ng; N.S.stB = {}; }); await wait(5000);
      await setup(['f_sk1', 'f_sk2', 'f_sk3a']); i1 = await spawn('goblin', 1.5, 0); await E(() => window.__ng.tsUse('f')); await wait(1800);
      r = await E(i => { const N = window.__ng, m = window.__m[i]; window.__h0 = m.hp; N.doJump(); return { dive: N.TSF.dive, lift: !!N.LIFTX } }, i1); for (let k = 0; k < 40 && await E(() => window.__ng.TSF.dive); k++) await wait(500);
      const dv = await E(i => { const N = window.__ng, m = window.__m[i]; return { d: window.__h0 - (m ? m.hp : 0), dive: N.TSF.dive, n: N.TSF.lastN, y: N.me.y, g: N.groundH(N.me.x, N.me.z), gl: !!N.GLIDE, lift: !!N.LIFTX, swim: N.PL.swim, fv: N.PL.fallV, ft: N.PL.fallTop } }, i1);
      ok(r.dive === 1 && !r.lift && dv.dive === 0 && dv.d > 0, `🦅 swoop: X in the air dives · lands → hits (${dv.d}) and stuns ${JSON.stringify([r, dv])}`);
      // 🗡️ flying blade: out 8 m and back · hits both ways
      await setup(['sp_sk1']); i1 = await spawn('goblin', 0, 0); r = await E(i => { const N = window.__ng, m = window.__m[i], q = N.me, a = N.PL.yaw; m.A.root.position.x = q.x + Math.sin(a) * 4; m.A.root.position.z = q.z + Math.cos(a) * 4; m.stunT = performance.now() + 9000; window.__h0 = m.hp; const en0 = N.S.en ?? N.pStats().en; N.tsUse('sp'); return { b: N.TSF.blades.length, en: en0 - N.S.en } }, i1);
      await wait(350); await pg.screenshot({ path: OUT + '/v590-blade.png' }); for (let k = 0; k < 30 && await E(() => window.__ng.TSF.blades.length); k++) await wait(500);
      let bd = await E(i => ({ d: window.__h0 - window.__m[i].hp, b: window.__ng.TSF.blades.length }), i1);
      ok(r.b === 1 && r.en === 10 && bd.d > 0 && bd.b === 0, `🗡️ Lv1: a blade flies out (⚡ ${r.en}) · hits (${bd.d}) · comes back`);
      await setup(['sp_sk1', 'sp_sk2', 'sp_sk3a']); i1 = await spawn('goblin', 1.5, 0); r = await E(i => { const N = window.__ng, m = window.__m[i]; m.stunT = performance.now() + 9000; window.__h0 = m.hp; N.tsUse('sp'); return !!N.TSF.spin }, i1); await wait(2000);
      bd = await E(i => window.__h0 - window.__m[i].hp, i1); ok(r && bd > 0, `🌀 spinning blades round you hit what's close (${bd})`);
      await wait(2500); await setup(['sp_sk1', 'sp_sk2', 'sp_sk3b']); i1 = await spawn('goblin', 0, 0); i2 = await spawn('goblin', 0, 0);
      r = await E(([a, b2]) => { const N = window.__ng, q = N.me, y = N.PL.yaw; [[a, 3], [b2, 5]].forEach(([i, d]) => { const m = window.__m[i]; m.A.root.position.x = q.x + Math.sin(y) * d; m.A.root.position.z = q.z + Math.cos(y) * d; m.stunT = performance.now() + 9000 }); window.__hh = [window.__m[a].hp, window.__m[b2].hp]; N.tsUse('sp'); return N.TSF.blades.length }, [i1, i2]); for (let k = 0; k < 30 && await E(([a, b2]) => window.__ng.TSF.blades.length && !(window.__hh[0] > window.__m[a].hp && window.__hh[1] > window.__m[b2].hp), [i1, i2]); k++) await wait(300);   /* stop polling once both are hit (the 10 s mark can run out on slow frames while the blades fly home) */
      r = await E(([a, b2]) => { const N = window.__ng, A = window.__m[a], B = window.__m[b2]; const q = N.me; return { d: [window.__hh[0] - A.hp, window.__hh[1] - B.hp], mark: A.tsMark > performance.now(), mel: N.meleeX(A), dbg: [A, B].map(m => [m.A.root.position.x - q.x, m.A.root.position.z - q.z, N.mons.includes(m), m.died, m.T.animal, m.hp]) } }, [i1, i2]);
      ok(r.d[0] > 0 && r.d[1] > 0 && r.mark && Math.abs(r.mel.mul - 1.3) < .001, `📍 pierce: both in the line hit (${r.d}) · marked → next melee ×${r.mel.mul} ${JSON.stringify(r.dbg)}`);
      // 🌑 stealth: nobody notices you · first hit = sneak ×2
      await setup(['hu_sk1']); i1 = await spawn('goblin', 3, 0); r = await E(i => { const N = window.__ng, m = window.__m[i]; m.aggro = false; m.alert = 0; N.tsUse('hu'); const hid = N.S.stB.hu - Date.now(); N.S.stB.hu = Date.now() + 60000; return { hid } }, i1); await wait(1500);   /* a slow machine: keep it hidden while we look */
      r = Object.assign(r, await E(i => { const N = window.__ng, m = window.__m[i], aggro = m.aggro, o = N.meleeX(m); return { aggro, sneak: o.sneak, gone: !(N.S.stB.hu > Date.now()) } }, i1));
      ok(r.hid > 4900 && !r.aggro && r.sneak && r.gone, `🌑 5 s hidden: a goblin 3 m away never notices · the first hit = sneak attack (then you show)`);
      // 🔰 reflect 30%
      await setup(['rf_sk1']); i1 = await spawn('goblin', 1.5, 0); r = await E(i => { const N = window.__ng, m = window.__m[i]; N.tsUse('rf'); N.TSF.refl = 0; window.__h0 = m.hp; N.hitPlayerY(m); return { refl: N.TSF.refl } }, i1);
      for (let t = 0; t < 20; t++) { await wait(200); r.d = await E(i => window.__h0 - window.__m[i].hp, i1); if (r.d >= r.refl) break }   /* the reflect lands on a 120 ms timer: poll (cap 4 s) under slow frames */ ok(r.refl > 0 && r.d === r.refl, `🔰 reflect: ${r.refl} damage goes back to the goblin (${r.d})`);
      // 📢 taunt: they come for you · DEF +20%
      await setup(['ta_sk1']); i1 = await spawn('goblin', 6, 0); i2 = await spawn('goblin', 12, 0); r = await E(([a, b2]) => { const N = window.__ng, M = window.__m, d0 = N.pStats().def; M[a].aggro = M[b2].aggro = false; N.tsUse('ta'); return { a: M[a].aggro && M[a].tauntT > performance.now(), b: !!M[b2].aggro, d0, d: N.pStats().def } }, [i1, i2]);
      ok(r.a && !r.b && Math.abs(r.d - Math.round(r.d0 * 1.2)) <= 1, `📢 the goblin in 8 m turns on you (12 m one doesn't) · DEF ${r.d0}→${r.d}`);
      // 🩸 bloodthirst: a kill heals 5%
      await setup(['bl_sk1']); i1 = await spawn('goblin', 2, 0); r = await E(i => { const N = window.__ng, mx = N.pStats().hp; N.S.hp = 100; const m = window.__m[i]; m.aggro = true; N.monDieX(m); return { hp: N.S.hp, want: 100 + Math.round(mx * .05) } }, i1);
      ok(r.hp === r.want, `🩸 a kill heals 5% max HP (100 → ${r.hp})`);
      await setup(['bl_sk1', 'bl_sk2', 'bl_sk3b']); r = await E(() => { const N = window.__ng, a0 = N.pStats().atk; for (let j = 0; j < 4; j++) { const q = N.me, m = N.monSpawn('goblin', q.x + 2, q.z, { lv: 5 }); m.aggro = true; N.monDieX(m) } return { a0, a: N.pStats().atk, n: N.S.stB.bl.length } });
      ok(r.n === 3 && Math.abs(r.a - Math.round(r.a0 * 1.45)) <= 1, `🔥 hot blood: ATK +15% a kill, up to 3 (${r.a0} → ${r.a})`);
      // 🍖 iron stomach: food heals +30%
      r = await E(() => { const N = window.__ng, R = N.D.RECIPES.find(x => x.eff && x.eff.hp && !x.deb && !x.eff.buff); N.S.st.r = {}; N.S.hp = 50; N.eatDoneX(R); const a = N.S.hp - 50; N.S.st.r = { ir_sk1: 1 }; N.S.hp = 50; N.eatDoneX(R); const b2 = N.S.hp - 50; N.S.st.r = { ir_sk1: 1, ir_sk2: 1, ir_sk3b: 1 }; N.S.hp = 50; N.eatDoneX(R); return { k: R.k, a, b: b2, sh: N.TSF.shield && N.TSF.shield.hp, mx: N.pStats().hp } });
      ok(r.a > 0 && Math.abs(r.b - Math.round(r.a * 1.3)) <= 1 && r.sh === Math.round(r.mx * .1), `🍖 ${r.k}: heals ${r.a} → ${r.b} (+30%) · 🛡️ full-belly shield ${r.sh}`);
      // 💨 shadow step: 4 m · no damage for 0.4 s
      await setup(['sh_sk1']); i1 = await spawn('goblin', 1.5, 0); r = await E(i => { const N = window.__ng, q = N.me, x0 = q.x, z0 = q.z, en0 = N.S.en ?? N.pStats().en; N.tsUse('sh'); const d = Math.hypot(q.x - x0, q.z - z0); N.S.hp = N.pStats().hp; const h0 = N.S.hp; N.hitPlayerY(window.__m[i]); return { d, en: en0 - N.S.en, hurt: h0 - N.S.hp } }, i1);
      ok(r.d > 2.5 && r.d <= 4.01 && r.en === 15 && r.hurt === 0, `💨 a ${r.d.toFixed(1)} m step (⚡ ${r.en}) · a hit right after does nothing`);
      await setup(['sh_sk1', 'sh_sk2', 'sh_sk3b']); r = await E(() => { const N = window.__ng; return [N.tsUse('sh'), N.tsUse('sh'), N.tsUse('sh')] }); ok(r[0] && r[1] && !r[2], `⏩ two steps: 2 charges (${r})`);
      // 🌪️ gale: run ≥ 1 s → the first hit +40%
      await setup(['ga_sk1']); i1 = await spawn('goblin', 1.5, 0); r = await E(i => { const N = window.__ng; N.TSF.gale = performance.now() + 1000; const o = N.meleeX(window.__m[i]); return { mul: o.mul, again: N.meleeX(window.__m[i]).mul } }, i1);
      ok(Math.abs(r.mul - 1.4) < .001 && r.again === 1, `🌪️ after a run: first hit ×${r.mul} · then ×${r.again}`);
      // 💚 restore 20% over 5 s · 🧪 cleanse
      await setup(['he_sk1', 'he_sk2', 'he_sk3b']); r = await E(() => { const N = window.__ng; N.S.hp = 100; N.S.deb = { poison: Date.now() + 9e4 }; N.tsUse('he'); return { mx: N.pStats().hp, p: !!N.S.deb.poison } }); await wait(5000); for (let k = 0; k < 30 && await E(() => !!window.__ng.TSF.heal); k++) await wait(500);
      r.hp = await E(() => window.__ng.S.hp); ok(Math.abs(r.hp - 100 - r.mx * .25) < r.mx * .03 && !r.p, `💚 heals ${Math.round(r.hp - 100)} (25% of ${r.mx}) over 5 s · 🧪 poison gone`);
      // 🌳 die → back with 50% (needs the gems) · Lv3 ✨ no damage
      await setup(['u_sk1']); r = await E(() => { const N = window.__ng; N.S.reviveT = 0; N.S.hp = 0; const ok2 = N.treeReviveX(); return { ok2, hp: N.S.hp, mx: N.pStats().hp, cd: N.S.reviveT - Date.now() } });
      ok(r.ok2 && r.hp === Math.round(r.mx * .5) && r.cd > 359000, `🌳 Lv1: back with 50% (${r.hp}/${r.mx}) · 6 min`);
      await setup(['u_sk1', 'u_sk2', 'u_sk3a']); i1 = await spawn('goblin', 1.5, 0); r = await E(i => { const N = window.__ng; N.S.reviveT = 0; N.S.hp = 0; N.treeReviveX(); const h = N.S.hp; N.hitPlayerY(window.__m[i]); return { h, after: N.S.hp, mx: N.pStats().hp } }, i1);
      ok(r.h === r.mx && r.after === r.h, `✨ Lv2 full · Lv3 no damage right after (${r.after}/${r.mx})`);
      r = await E(() => { const N = window.__ng; N.S.has.treeBless = 0; N.S.reviveT = 0; N.S.hp = 0; return N.treeReviveX() }); ok(!r, '🌳 does nothing without the story gems'); await E(() => { window.__ng.S.has.treeBless = 1; window.__ng.S.hp = null });
      // the wheel fires the slot · a cut pet skill hints the tree
      await setup(['b_sk1']); r = await E(() => { const N = window.__ng; N.setSkSlot('X', 'b'); N.skwUseX('X'); return { on: N.S.stB.b > Date.now() } }); ok(r.on, 'wheel X → 💥 fires');
      r = await E(() => { const N = window.__ng; N.petSkillKind('bear'); return [...document.querySelectorAll('.toast,#toast')].some(x => /ต้นไม้สกิล/.test(x.innerText || x.textContent)) }); ok(r, '🐻 the old bear skill → "moved to the tree"');
      // stat nodes count in pStats (⚔️ +3 · 🛡️ +3 · ❤️ +15 · ⚡ +2 · 💥 crit)
      r = await E(() => { const N = window.__ng, S = N.S; S.st.r = {}; S.stB = {}; const a = N.pStats(); S.st.r = { atk_t1: 3, def_t1: 2, hp_t1: 3, en_t1: 1 }; const b2 = N.pStats(); return { atk: b2.atk - a.atk, def: b2.def - a.def, hp: b2.hp - a.hp, en: b2.en - a.en } });
      ok(r.atk === 9 && r.def === 6 && r.hp === 45 && r.en === 2, `stat nodes: ⚔️ +${r.atk} 🛡️ +${r.def} ❤️ +${r.hp} ⚡ +${r.en}`);
      // stats page → the tree
      await clean(pg); await E(() => window.__ng.openStats()); await wait(500); r = await E(() => { const x = document.getElementById('stTree'); return { dis: x.disabled, t: x.textContent } }); ok(!r.dis, `📊 stats page: "${r.t}" opens the tree`);
      await E(() => document.getElementById('stTree').click()); await wait(500); ok(await E(() => !!document.querySelector('.ov.stree')), '📊 → 🌳 the tree opens');
      ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
      await ctx.close() }
  } catch (e) { ok(false, 'crash ' + e.stack) } finally { await b.close(); srv.kill(); console.log(fails.length ? `\n${fails.length} FAIL` : '\nALL OK'); process.exit(fails.length ? 1 : 0) } })();
