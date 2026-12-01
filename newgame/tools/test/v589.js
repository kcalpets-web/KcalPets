/* v5.89 ⚔️ equipment = level · border · ability (designer 1 ธ.ค. · tools/art/plan/smith-level-mock.png · smith-reforge-mock.png · ability-roll-mock.png · v589-numbers.md)
   borders ⬜🟩🟦🟪🟨 +0/10/20/35/50% · ⬆️ level-up (coins 30L+3L² + ore by band · wear/shields: hide + wool · Lv10/20/30/40 breakthrough · capped at your level "ตัน")
   🌈 one ability a piece (rainbow stone, every ability's effect in a fight) · 🌈 drop rates · 🔥 reforge 5 → 1 (odds · refund 30% · warning · loadout pieces blocked) · old saves (no +N, rarity → border, level capped)
   NODE_PATH=$(npm root -g) node newgame/tools/test/v589.js outDir   (screens: v589-*.png in outDir · copy to docs/art for the designer) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8908, OUT = process.argv[2] || '/tmp/ng_v589', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const BASE = { v: 3, spiritV: 1, hpV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, campClear: 1, rbTip: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, spirit: { hp: 0, en: 0, free: 0 }, coin: 18420, gem: 517, shops: { smith: 1, tailor: 1 } };
async function boot(b, save) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', JSON.stringify(s)) }, save);
  await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 90000 }); await wait(2500); return { ctx, pg, errs } }
const clean = pg => pg.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); document.querySelectorAll('.toast,#toast').forEach(t => { t.style.display = 'none' }) });
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try {
    /* ---------- a v5.88-format save at Lv12 (no eqV yet → the v5.89 move: +N gone, own levels) ---------- */
    { const bag = [{ id: 5, t: 'travelerSword', r: 'G', lv: 11 }, { id: 6, t: 'woodSword', r: 'R', p: 4 }, { id: 7, t: 'kingSword', r: 'L' }, { id: 8, t: 'oakShield', r: 'B', p: 3 }, { id: 9, t: 'hunterBow', r: 'R' }, { id: 10, t: 'trident', r: 'E' }, { id: 11, t: 'stoneKnife', r: 'B' },
      { id: 20, t: 'branchSword', r: 'G', lv: 8, lvC: 1260 }, { id: 21, t: 'boneClub', r: 'G' }, { id: 22, t: 'stoneClub', r: 'B' }, { id: 23, t: 'leafBlade', r: 'R' }, { id: 24, t: 'branch', r: 'G' }, { id: 25, t: 'woodClub', r: 'B' }];
    const { ctx, pg, errs } = await boot(b, { ...BASE, lvV: 1, lv: 12, exp: 0, pts: 33, bag, nextItem: 40, eq: { sword: 5, shield: 8, bow: 9 }, load: [5, 6, 8, 9, 10, null, null, null], clothes: { h_helmet: 1, h_starClip: 1 }, wear: { head: 'h_helmet' },
      mats: { ore: 9, silver: 20, goldOre: 20, crystal: 20, hide: 40, warmCloth: 10, rainbow: 3, wood: 50, stone: 50 } });
    const E = (f, a) => pg.evaluate(f, a); await clean(pg);
    /* the move to v5.89 */
    let r = await E(() => { const N = window.__ng, S = N.S, g = id => S.bag.find(x => x.id === id); return { eqV: S.eqV, p6: g(6).p, p8: g(8).p, lv5: g(5).lv, lv6: g(6).lv, lv7: g(7).lv, enh: typeof N.D.ENH } });
    ok(r.eqV === 1 && r.p6 == null && r.p8 == null && r.lv5 === 11 && r.lv6 === 7 && r.lv7 === 46 && r.enh === 'undefined', `v5.89 move: +N dropped · own level kept/set (Lv11 · woodSword 7 · kingSword 46) · no D.ENH → ${JSON.stringify(r)}`);
    /* borders: +0 / 10 / 20 / 35 / 50% */
    r = await E(() => { const N = window.__ng, D = N.D; return D.BORDERS.map(c => N.itemStats({ t: 'travelerSword', r: c, lv: 11 }).atk).concat([N.itemStats({ t: 'oakShield', r: 'G', lv: 10 }).def, N.D.gearAt(N.D.ITEMS.oakShield, 10).def]) });
    ok(JSON.stringify(r.slice(0, 5)) === JSON.stringify([90, 99, 108, 122, 135]), `borders on a one-hander Lv11 (base 30+6×10 = 90): ⬜🟩🟦🟪🟨 = ${r.slice(0, 5).join(' / ')} (+0/10/20/35/50%)`);
    ok(r[5] === Math.round(r[6] * 1.1), `a 🟩 shield = its level's DEF ×1.10 (${r[6]} → ${r[5]})`);
    r = await E(() => { const N = window.__ng, a = N.pStats().atk; return { a, want: N.D.baseStat(12).atk + 99 } }); ok(r.a === r.want, `ATK = base Lv12 + the 🟩 sword Lv11 (99) → ${r.a}`);
    /* ⬆️ level-up costs */
    r = await E(() => { const D = window.__ng.D; return { c1: D.lvUpCost(1), c11: D.lvUpCost(11), c20: D.lvUpCost(20), c49: D.lvUpCost(49), c10: D.lvUpCost(10), c30: D.lvUpCost(30), c45: D.lvUpCost(45), w12: D.lvUpCost(12, true), w30: D.lvUpCost(30, true), s12: D.lvCoins(1, 12), s8: D.lvCoins(1, 8), s50: D.lvCoins(1, 50) } });
    ok(r.c1.coin === 33 && r.c11.coin === 693 && r.c20.coin === 1800 && r.c49.coin === 8673, `🪙 30L+3L²: Lv1 ${r.c1.coin} · 11 ${r.c11.coin} · 20 ${r.c20.coin} · 49 ${r.c49.coin}`);
    ok(r.c11.ore === 4 && r.c20.silver === 6 && r.c30.goldOre === 8 && r.c45.crystal === 11 && r.c1.ore === 2, `ore 2+⌊L/5⌋ by band: Lv11 ⛓️${r.c11.ore} · 20 ⚪${r.c20.silver} · 30 🟡${r.c30.goldOre} · 45 🔹${r.c45.crystal}`);
    ok(r.c10.aquamarine === 1 && r.c30.goldBar === 1 && !r.c11.aquamarine && D_has(r.c20, 'emerald'), `breakthrough at 10/20/30/40: Lv10 🔷 · Lv20 💚 · Lv30 🏅 → ${JSON.stringify([r.c10, r.c20])}`);
    ok(r.w12.hide === 4 && !r.w12.warmCloth && r.w30.hide === 8 && r.w30.warmCloth === 2 && !r.w12.ore, `wear/shields: 🟫 hide + 🧣 wool (Lv12 ${JSON.stringify(r.w12)} · Lv30 ${JSON.stringify(r.w30)})`);
    ok(r.s12 === 3498 && r.s8 === 1260 && Math.abs(r.s50 - 158000) < 2000, `totals: Lv1→12 🪙${r.s12} · 1→8 ${r.s8} · 1→50 ${r.s50}`);
    /* the smith: tabs */
    await E(() => window.__ng.openShopKind('smith')); await wait(700);
    r = await E(() => ['lvup', 'reforge', 'abil', 'enh', 'repair'].map(k => !!document.querySelector(`[data-sbt="${k}"]`)));
    ok(r[0] && r[1] && r[2] && !r[3] && !r[4], `smith tabs: ⬆️ อัปเลเวล · 🔥 หลอมใหม่ · 🌈 ความสามารถ · no 🔨 ตีบวก / 🔧 ซ่อม → ${r}`);
    await E(() => document.querySelector('[data-sbt="lvup"]').click()); await wait(400); await E(() => document.querySelector('[data-sbi="5"]').click()); await wait(500);
    r = await E(() => ({ t: document.querySelector('.up2d').innerText, cap7: (document.querySelector('[data-sbi="7"]') || {}).innerText || '' }));
    ok(/Lv 11/.test(r.t) && /Lv 12/.test(r.t) && /99/.test(r.t) && /106/.test(r.t) && /693/.test(r.t), 'the level card: Lv 11 → Lv 12 · ⚔️ 99 → 106 · 🪙 693');
    ok(/ตัน/.test(r.cap7), `a piece above your level shows "ตัน" (${r.cap7.replace(/\n/g, ' ')})`);
    await pg.screenshot({ path: OUT + '/v589-smith-level.png' });
    const c0 = await E(() => ({ c: window.__ng.S.coin, o: window.__ng.S.mats.ore }));
    await E(() => document.querySelector('#sbGo').click()); await wait(500);
    r = await E(() => { const S = window.__ng.S, it = S.bag.find(x => x.id === 5); return { lv: it.lv, lvC: it.lvC, c: S.coin, o: S.mats.ore, atk: window.__ng.itemStats(it).atk } });
    ok(r.lv === 12 && c0.c - r.c === 693 && c0.o - r.o === 4 && r.lvC === 693 && r.atk === 106, `⬆️ Lv12: −🪙693 −⛓️4 · ⚔️ ${r.atk}`);
    r = await E(() => ({ btn: document.querySelector('#sbGo').disabled, t: document.querySelector('#sbGo').innerText, up: window.__ng.eqLvUp({ it: window.__ng.S.bag.find(x => x.id === 5) }), lv: window.__ng.S.bag.find(x => x.id === 5).lv }));
    ok(r.btn && /ตัน/.test(r.t) && r.up === false && r.lv === 12, `at your level: grey "ตัน" button · no more ups (${r.t})`);
    /* breakthrough at Lv10 → 11 */
    r = await E(() => { const N = window.__ng, S = N.S, it = S.bag.find(x => x.id === 6); it.lv = 10; S.mats.aquamarine = 0; const a = N.eqLvInfo({ it }); const no = N.eqLvUp({ it }); S.mats.aquamarine = 1; const yes = N.eqLvUp({ it }); return { lack: a.lack, no, yes, lv: it.lv, aq: S.mats.aquamarine } });
    ok(r.lack.includes('aquamarine') && !r.no && r.yes && r.lv === 11 && r.aq === 0, `Lv10 → 11 needs a 🔷 aquamarine (zone guardian) · used up → ${JSON.stringify(r)}`);
    /* the tailor: shields + armour with hide / wool */
    r = await E(() => { const N = window.__ng, S = N.S, sh = S.bag.find(x => x.id === 8), h0 = S.mats.hide; sh.lv = 7; const a = N.eqLvUp({ it: sh }), d0 = N.wearDef('h_helmet'), lv0 = N.wearLv('h_helmet'); S.lv = 13; const w = N.eqLvUp({ k: 'h_helmet' }); S.lv = 12;
      return { a, shLv: sh.lv, hide: h0 - S.mats.hide, w, wl: N.wearLv('h_helmet'), lv0, d0, d1: N.wearDef('h_helmet'), smith: N.eqLvList('smith').some(E => E.it && E.it.id === 8), tailor: N.eqLvList('tailor').map(E => E.it ? E.it.id : E.k) } });
    ok(r.a && r.shLv === 8 && r.w && r.lv0 === 12 && r.wl === 13 && r.d1 > r.d0 && r.hide === 3 + 4, `tailor: shield Lv7→8 · ⛑️ helmet Lv12→13 (DEF ${r.d0}→${r.d1}) · 🟫 −${r.hide}`);
    ok(!r.smith && r.tailor.includes(8) && r.tailor.includes('h_helmet') && !r.tailor.includes('h_starClip'), `shields + armour at the tailor (not the smith) · fashion has no level → ${JSON.stringify(r.tailor)}`);
    await clean(pg); await E(() => window.__ng.openShopKind('tailor')); await wait(700); r = await E(() => ['lvup', 'abil'].map(k => !!document.querySelector(`[data-sbt="${k}"]`))); ok(r[0] && r[1], 'tailor tabs: ⬆️ อัปเลเวล · 🌈 ความสามารถ');
    /* 🌈 ability roll */
    await clean(pg); await E(() => { window.__ng.S.bag.find(x => x.id === 5).ab = 'stun'; window.__ng.openShopKind('smith') }); await wait(600); await E(() => document.querySelector('[data-sbt="abil"]').click()); await wait(400); await E(() => document.querySelector('[data-sbi="5"]').click()); await wait(400);
    await E(() => { const r0 = Math.random; let i = 0; Math.random = () => (i++ === 0 ? .3 : r0()); document.querySelector('#sbGo').click(); Math.random = r0 }); await wait(500);
    r = await E(() => { const N = window.__ng, it = N.S.bag.find(x => x.id === 5); return { ab: it.ab, rb: N.S.mats.rainbow, t: document.querySelector('.up2d').innerText, pool: N.D.ABIL_POOL.w } });
    ok(r.ab && r.ab !== 'stun' && r.pool.includes(r.ab) && r.rb === 2, `🌈 roll: 1 stone → a new weapon ability (${r.ab}) replaces 💫 · stones left ${r.rb}`);
    ok(/ได้ใหม่/.test(r.t) && /ถูกแทน/.test(r.t), 'the card shows the old one struck out and ✨ ได้ใหม่!');
    await pg.screenshot({ path: OUT + '/v589-ability-roll.png' });
    r = await E(() => { const N = window.__ng, S = N.S, seen = new Set(), it = S.bag.find(x => x.id === 5); S.mats.rainbow = 1000; let same = 0; for (let i = 0; i < 300; i++) { const old = it.ab, k = N.abRoll({ it }); if (k === old) same++; seen.add(k) } const sh = S.bag.find(x => x.id === 8), shs = new Set(); for (let i = 0; i < 200; i++) shs.add(N.abRoll({ it: sh })); const w = new Set(); for (let i = 0; i < 200; i++) w.add(N.abRoll({ k: 'h_helmet' }));
      S.mats.rainbow = 0; const none = N.abRoll({ it }); sh.ab = null; S.wearX.h_helmet.ab = null; return { seen: [...seen].sort(), same, shs: [...shs].sort(), w: [...w].sort(), none, wpool: [...N.D.ABIL_POOL.w].sort(), apool: [...N.D.ABIL_POOL.a].sort() } });
    ok(JSON.stringify(r.seen) === JSON.stringify(r.wpool) && r.same === 0, `weapons roll every weapon ability (${r.seen.length}/8) · never the same one twice in a row`);
    ok(JSON.stringify(r.shs) === JSON.stringify(r.apool) && JSON.stringify(r.w) === JSON.stringify(r.apool), `shields + armour roll the armour pool (${r.shs.length}/8 · helmet ${r.w.length}/8)`);
    ok(r.none === null, 'no 🌈 = no roll');
    ok(await E(() => window.__ng.D.ABIL_POOL.w.includes('leech') && window.__ng.D.ABIL_POOL.a.includes('guardHeal') && !Object.values(window.__ng.D.ABIL).some(a => a.tier || a.tiers)), '🩸 lifesteal + 💚 heal on guard kept · no tiers');
    /* every weapon ability in a fight (forced chance) */
    await clean(pg);
    /* the screenshot: an ability firing in a fight */
    await E(() => { const N = window.__ng, S = N.S, it = S.bag.find(x => x.id === 5); it.ab = 'stun'; for (const m of [...N.mons]) N.hurtMon(m, 1e6, 'pet'); N.placeMeX(20, 2); const q = N.me; N.CAM.yaw = Math.PI / 2; const m = N.monSpawn('goblin', q.x + 2.2, q.z, { area: 'wild', lv: 12 }); m.hp = 99999; window.__fm = m; S.hp = null; S.en = null; window.__ab0 = performance.now() });
    await wait(2500); for (let i = 0; i < 6; i++) { await E(() => { const N = window.__ng, m = window.__fm, q = N.me, r0 = Math.random; N.S.eq.sword = 5; N.S.hp = null; N.S.en = null; const p = m.A.root.position; N.placeMeX(p.x - 1.6, p.z); Math.random = () => 0; N.TOOLHIT({ kind: 'mon', m }); Math.random = r0 }); await wait(250); if (await E(() => window.__ng.ABFX.some(f => f.k === 'stun' && f.t > window.__ab0))) break; await wait(900) }
    await pg.screenshot({ path: OUT + '/v589-ability-fight.png' });
    r = await E(() => window.__ng.ABFX.filter(f => f.t > window.__ab0).map(f => f.k)); ok(r.includes('stun'), `a real swing (toolHit) fires the weapon's ability → ${r}`); await E(() => window.__ng.hurtMon(window.__fm, 1e6, 'pet'));
    const fight = k => E(k => new Promise(res => { const N = window.__ng, S = N.S, it = S.bag.find(x => x.id === 5); it.ab = k; S.lv = 12; const q = N.me; for (const m of [...N.mons]) N.hurtMon(m, 1e6, 'pet');
      const m = N.monSpawn('goblin', q.x + 2, q.z, { area: 'wild', lv: 12 }), m2 = N.monSpawn('goblin', q.x + 2.6, q.z + .6, { area: 'wild', lv: 12 }); m.hp = m2.hp = 99999; m.stunT = m2.stunT = 0; const p0 = { x: m.A.root.position.x, z: m.A.root.position.z };
      S.hp = 200; const hp0 = 200, mh0 = m.hp, m2h0 = m2.hp, now = performance.now(), r0 = Math.random; Math.random = () => 0; N.abHurt(m, 100, 'dmg', undefined, it); Math.random = r0;
      const out = { k, stun: (m.stunT || 0) - now, moved: Math.hypot(m.A.root.position.x - p0.x, m.A.root.position.z - p0.z), heal: S.hp - hp0, lost: mh0 - m.hp, slow: (m.rootT || 0) > now ? m.rootMul : 0, def: m.T.def, fx: N.ABFX.slice(-3).map(f => f.k) };
      setTimeout(() => { out.lost2 = mh0 - m.hp; out.other = m2h0 - m2.hp; out.fx2 = N.ABFX.slice(-4).map(f => f.k); for (const x of [m, m2]) N.hurtMon(x, 1e6, 'pet'); res(out) }, 1500) }), k);
    r = await fight('stun'); ok(r.stun > 1000 && r.fx.includes('stun'), `💫 ตีสตั้น: stunned ${Math.round(r.stun)} ms`);
    r = await fight('knock'); ok(r.moved > 1.5, `🌀 ตีกระเด็น: pushed ${r.moved.toFixed(2)} m`);
    r = await fight('leech'); ok(r.heal === 6, `🩸 กระหายเลือด: +${r.heal} HP from a 100 hit (6%)`);
    r = await fight('crit'); ok(r.lost === 160, `🎯 คริติคอล: 100 → ${r.lost} (×1.6)`);
    r = await fight('twice'); ok(r.lost === 100 && r.lost2 === 150, `⚔️ ตีซ้ำ: 100 then +50 a moment later (${r.lost} → ${r.lost2})`);
    r = await fight('armor'); ok(r.lost === 100 + Math.round(r.def * .6 * .5), `🔨 ทุบเกราะ: +half the DEF cut back (${r.lost}, DEF ${r.def})`);
    r = await fight('slow'); ok(r.slow === .5, `🐌 ตีช้า: the foe moves at ×${r.slow}`);
    r = await fight('bomb'); ok(r.fx.includes('bomb') && r.fx2.includes('boom') && r.other === 60 && r.lost2 === 160, `💣 ติดระเบิด: 1.2 s later a 60% blast hits both (${r.lost2} · other ${r.other})`);
    /* the bow's ability on an arrow hit */
    r = await E(() => { const N = window.__ng, bw = N.S.bag.find(x => x.id === 9), q = N.me; bw.ab = 'stun'; const m = N.monSpawn('goblin', q.x + 3, q.z, { area: 'wild', lv: 12 }); m.hp = 99999; const r0 = Math.random; Math.random = () => 0; N.abHurt(m, 50, 'dmg', '🏹', bw); Math.random = r0; const s = m.stunT > performance.now(); N.hurtMon(m, 1e6, 'pet'); return s }); ok(r, '🏹 the bow carries its own ability (arrows)');
    /* armour abilities */
    r = await E(() => { const N = window.__ng, S = N.S, sh = S.bag.find(x => x.id === 8); S.eq.sword = 5; S.eq.shield = 8; sh.lv = 8; S.wearX = S.wearX || {}; S.wearX.h_helmet = Object.assign(S.wearX.h_helmet || {}, { lv: 12 }); const q = N.me, out = {};   /* a piece above your level gives no ability */
      const m = N.monSpawn('goblin', q.x + 1.5, q.z, { area: 'wild', lv: 12 }); m.hp = 99999; const hit = () => { S.hp = 400; const h0 = S.hp; N.hitPlayerX(m); return h0 - S.hp }, r0 = Math.random;
      sh.ab = null; S.wearX.h_helmet = Object.assign(S.wearX.h_helmet || {}, { ab: null }); Math.random = () => .5; out.base = hit();
      sh.ab = 'tough'; out.tough = hit(); sh.ab = 'dodge'; Math.random = () => 0; out.dodge = hit(); Math.random = () => .5;
      sh.ab = 'reflect'; const mh = m.hp; out.refl = hit(); out.mh = mh; window.__rm = m;
      sh.ab = null; const hp0 = N.pStats().hp; S.wearX.h_helmet.ab = 'hardy'; out.hardy = N.pStats().hp - hp0; out.base12 = N.D.baseStat(12).hp;
      S.wearX.h_helmet.ab = 'calm'; S.deb = S.deb || {}; delete S.deb.daze; N.addDeb('daze'); out.daze = !!(S.deb.daze > Date.now());
      S.wearX.h_helmet.ab = 'swift'; out.swift = N.armAbV('swift'); S.wearX.h_helmet.ab = 'weather'; out.weather = N.armAb('weather');
      S.wearX.h_helmet.ab = 'guardHeal'; S.hp = 100; N.abGuardHeal(); out.gh = S.hp - 100; out.max = N.pStats().hp;
      sh.ab = 'tough'; S.wearX.h_helmet.ab = 'tough'; out.stack = N.armAbV('tough'); S.wearX.h_helmet.ab = null; Math.random = r0; return out });
    await wait(400); const mh1 = await E(() => { const m = window.__rm, h = m.hp; window.__ng.hurtMon(m, 1e6, 'pet'); return h });
    ok(Math.abs(r.tough - r.base * .92) <= 1, `🧱 ทนทาน: ${r.base} → ${r.tough} (−8%)`);
    ok(r.dodge === 0, '💨 หลบหลีก: a dodged hit costs nothing');
    ok(r.mh - mh1 === Math.max(1, Math.round(r.refl * .15)), `🪞 สะท้อน: ${r.mh - mh1} back from a ${r.refl} hit (15%)`);
    ok(r.hardy === Math.round(r.base12 * .08), `❤️ อึด (worn helmet): max HP +${r.hardy} (8% of ${r.base12})`);
    ok(!r.daze, '🧘 กันมึน: no 💫 daze');
    ok(r.swift === .08 && r.weather === 1, `👟 ฝีเท้าไว ×${1 + r.swift} · 🌡️ ทนอากาศ warm/cool +${r.weather}`);
    ok(r.gh === Math.round(r.max * .03), `💚 ฟื้นเมื่อปัด: +${r.gh} (3% of ${r.max})`);
    ok(Math.abs(r.stack - .16) < 1e-9, `armour abilities stack across pieces (shield + helmet 🧱 = ${r.stack})`);
    /* 🌈 drops */
    r = await E(() => { const N = window.__ng, D = N.D, S = N.S; S.mats.rainbow = 0; const q = N.me, m = N.monSpawn('slime', q.x + 3, q.z + 3, { area: 'wild', lv: 12 }), r0 = Math.random; Math.random = () => .004; N.hurtMon(m, 1e6, 'pet'); Math.random = r0; const kill = S.mats.rainbow;
      Math.random = () => .006; const m2 = N.monSpawn('slime', q.x + 3, q.z + 3, { area: 'wild', lv: 12 }); N.hurtMon(m2, 1e6, 'pet'); Math.random = r0; return { R: D.RAINBOW, kill, miss: S.mats.rainbow - kill, mat: D.MATS.rainbow } });
    ok(r.R.mob === .005 && r.R.golem === .05 && r.R.mini === .05 && r.R.boss === .25 && r.R.gather === .003 && r.R.chest === .03, `🌈 rates: mob 0.5% · golem/miniboss 5% · boss 25% · gather 0.3% · chest 3%`);
    ok(r.kill === 1 && r.miss === 0 && r.mat && r.mat[0] === '🌈', `a kill under 0.5% drops 🌈 · over it does not (${r.kill}/${r.miss})`);
    r = await E(() => { const N = window.__ng; let n = 0; const r0 = Math.random; for (let i = 0; i < 20000; i++) if (N.rbDrop(.25, 0, 0)) n++; Math.random = r0; N.S.mats.rainbow = 3; return n / 20000 }); ok(Math.abs(r - .25) < .02, `rbDrop(25%) ≈ ${(r * 100).toFixed(1)}%`);
    /* 🔥 reforge */
    r = await E(() => { const N = window.__ng; return { g: N.rfOdds(['G', 'G', 'B', 'R', 'G']), e: N.rfOdds(['E', 'E', 'E', 'E', 'E']), l: N.rfOdds(['L', 'L', 'L', 'L', 'L']), lo: N.rfOdds(['B', 'B', 'B', 'B', 'L']), mix: N.rfOdds(['R', 'R', 'E', 'E', 'L']) } });
    ok(r.g.base === 'G' && r.g.p.G === .7 && r.g.p.R === .25 && r.g.p.E === .05, `odds around the floored average 🟩: ${JSON.stringify(r.g.p)}`);
    ok(Math.abs(r.e.p.E - .75) < 1e-9 && r.e.p.L === .25 && r.l.p.L === 1 && r.lo.base === 'B' && r.mix.base === 'R', `🟪×5 = 75/25 → 🟨 · 🟨×5 = 🟨 · ⬜×4+🟨 floors to ⬜ · mixed high = ${r.mix.base}`);
    r = await E(() => { const N = window.__ng, c = { B: 0, G: 0, R: 0, E: 0, L: 0 }; for (let i = 0; i < 6000; i++) c[N.rfRoll(['G', 'G', 'G', 'G', 'G'])]++; return c }); ok(r.B === 0 && Math.abs(r.G / 6000 - .7) < .03 && Math.abs(r.R / 6000 - .25) < .03 && Math.abs(r.E / 6000 - .05) < .015, `6,000 rolls of 🟩×5: ${JSON.stringify(r)}`);
    await E(() => { const S = window.__ng.S, keep = new Set([20, 21, 22, 23, 24]); S.bag = S.bag.filter(x => !keep.has(x.id)); S.bag.push({ id: 20, t: 'branchSword', r: 'G', lv: 8, lvC: 1260 }, { id: 21, t: 'boneClub', r: 'G', lv: 5 }, { id: 22, t: 'stoneClub', r: 'B', lv: 6 }, { id: 23, t: 'leafBlade', r: 'R', lv: 2 }, { id: 24, t: 'branch', r: 'G', lv: 1 }); S.hp = null; for (const m of [...window.__ng.mons]) window.__ng.hurtMon(m, 1e6, 'pet') });   /* a faint in the fights above can drop bag things */
    r = await E(() => { const N = window.__ng, S = N.S; N.RF.ids = []; const a = N.rfToggle(5), b2 = N.rfToggle(8); N.RF.ids = []; const c = N.rfToggle(20), d = N.rfToggle(9); N.RF.ids = []; return { a, b2, c, d, t: [N.rfType('travelerSword'), N.rfType('stoneKnife'), N.rfType('greatsword'), N.rfType('oakShield')] } });
    ok(!r.a && !r.b2, 'loadout / held pieces can\'t go in'); ok(r.c && !r.d, `only one type at a time (${r.t.join(' · ')})`);
    await clean(pg); await E(() => { window.__ng.RF.ids = []; window.__ng.openShopKind('smith') }); await wait(600); await E(() => document.querySelector('[data-sbt="reforge"]').click()); await wait(400);
    console.log('reforge cards', await E(() => [...document.querySelectorAll('[data-sbi]')].map(x => x.dataset.sbi).join(',') + ' tab ' + ((document.querySelector('.up2tab.on') || {}).innerText || '')));
    for (const id of [20, 21, 22, 23, 24]) { await E(id => document.querySelector(`.up2g [data-sbi="${id}"]`).click(), id); await wait(250) }
    r = await E(() => ({ ids: window.__ng.RF.ids.slice(), w: !!document.querySelector('.rfw'), t: (document.querySelector('.rfw') || {}).innerText || '' }));
    ok(r.ids.length === 5 && r.w && /378/.test(r.t) && /300/.test(r.t) && /Lv 8/.test(r.t), `5 in · the warning: "อัปไว้ Lv 8 จะหายไป" · ↩️ 🪙378 · fee 🪙300`);
    await E(() => { const g = document.querySelector('.qbody'); if (g) g.scrollTop = 0 }); await pg.screenshot({ path: OUT + '/v589-reforge-warn.png' });
    await E(() => document.querySelector('#rfNo').click()); await wait(300); ok((await E(() => window.__ng.RF.ids.length)) === 0, '"ไม่หลอม" empties the slots');
    for (const id of [20, 21, 22, 23, 24]) await E(id => window.__ng.rfToggle(id), id);
    const before = await E(() => ({ n: window.__ng.S.bag.length, c: window.__ng.S.coin, looks: [20, 21, 22, 23, 24].map(id => window.__ng.S.bag.find(x => x.id === id).t) }));
    r = await E(() => { const N = window.__ng, r0 = Math.random; Math.random = () => 0; const it = N.reforgeDo(); Math.random = r0; return it && { t: it.t, r: it.r, lv: it.lv, ab: it.ab, n: N.S.bag.length, c: N.S.coin, gone: [20, 21, 22, 23, 24].filter(id => N.S.bag.some(x => x.id === id)).length } });
    ok(r && r.n === before.n - 4 && r.gone === 0 && r.lv === 1 && before.looks.includes(r.t) && r.c === before.c - 300 + 378, `🔥 5 → 1: Lv1 · a look from the five (${r && r.t}) · 🪙 −300 +378`);
    ok(r && r.ab && r.r === 'G', `random 0 → keeps the average border 🟩 + the 5% ability (${r && r.ab})`);
    r = await E(() => { const N = window.__ng, S = N.S, mk = () => { N.RF.ids = []; for (let i = 0; i < 5; i++) { const it = N.newItem('branchSword', 'B'); S.bag.push(it); N.rfToggle(it.id) } }; mk(); const r0 = Math.random; Math.random = () => .5; const it = N.reforgeDo(); Math.random = r0; mk(); S.coin = 100; const no = N.reforgeDo(); N.RF.ids = []; S.coin = 18420; return { ab: it.ab || null, no } });
    ok(r.ab === null && r.no === null, 'no ability without the 5% · no reforge without 🪙300');
    /* the bag: border + ability */
    await clean(pg); await E(() => { const N = window.__ng, it = N.S.bag.find(x => x.id === 5); it.ab = 'leech'; N.openBag('sword') }); await wait(700); await E(() => { const c = document.querySelector('[data-k="i5"]') || document.querySelector('[data-key="i5"]'); if (c) c.click() }); await wait(500);
    r = await E(() => ({ t: (document.querySelector('.up2d') || document.body).innerText, ab: !!document.querySelector('[data-k="i5"] .ab2'), bc: (document.querySelector('[data-k="i5"]') || { style: {} }).style.getPropertyValue('--bc') })); ok(/กระหายเลือด/.test(r.t) && /ดี/.test(r.t) && /Lv 12/.test(r.t) && r.ab && !!r.bc, 'the bag shows the 🟩 border name, Lv 12 and 🩸');
    await pg.screenshot({ path: OUT + '/v589-bag-item.png' });
    ok(!errs.length, 'no page errors: ' + errs.slice(0, 3).join(' | ')); await ctx.close() }
    /* ---------- an old save (before v5.88): rarity → border · +N gone · levels capped at yours ---------- */
    { const { ctx, pg, errs } = await boot(b, { ...BASE, restored: { navalee: 1 }, bag: [{ id: 5, t: 'kingSword', r: 'L', p: 6, ba: 3 }, { id: 6, t: 'crystalShield', r: 'E', p: 2 }, { id: 7, t: 'woodSword', r: 'R' }], nextItem: 9, eq: { sword: 5, shield: 6 }, clothes: { a_knight: 1 }, wear: { body: 'a_knight' } });
      const E = (f, a) => pg.evaluate(f, a);
      const r = await E(() => { const N = window.__ng, S = N.S, g = id => S.bag.find(x => x.id === id); return { lv: S.lv, k: [g(5).lv, g(6).lv, g(7).lv], p: [g(5).p, g(6).p], r: [g(5).r, g(6).r, g(7).r], eq: S.eq.sword, sh: S.eq.shield, wear: S.wear.body, wl: N.wearLv('a_knight'), lock: N.lvLocked(g(5)), brd: N.brdTxt(g(5).r) } });
      ok(r.lv === 14 && r.k[0] === 14 && r.k[1] === 14 && r.k[2] === 7 && r.wl === 14, `old save Lv${r.lv}: gear above it capped (kingSword ${r.k[0]} · crystalShield ${r.k[1]} · woodSword ${r.k[2]} · knight armour ${r.wl})`);
      ok(!r.p[0] && !r.p[1] && r.r.join('') === 'LER' && /🟨/.test(r.brd), `+N dropped · B/R/E/L keep their letter = ⬜🟦🟪🟨 (${r.brd})`);
      ok(r.eq === 5 && r.sh === 6 && r.wear === 'a_knight' && !r.lock, 'nothing gets taken off (capped, not locked)');
      ok(!errs.length, 'old save: no page errors: ' + errs.slice(0, 3).join(' | ')); await ctx.close() }
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill(); if (fails.length) { console.log('ERRORS\n' + fails.join('\n')); process.exit(1) } console.log('PASS') })();
function D_has(o, k) { return o && o[k] === 1 }
