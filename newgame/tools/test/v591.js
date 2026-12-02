/* v5.91 🐾 one adventure pet · ☁️ the dark-cloud wall (plan-progression.md สรุปล่าสุด ข้อ 4 + 7)
   gate shut → opens after the chapter is handed in + the next guild quest taken · walking / horse / raft / glide stop at the wall · a warp there is refused ·
   a slip across is pushed back · the map shows 🔒 · old saves keep every kingdom they have been to · the story's end opens all ·
   one adventure pet follows (v5.91b: does NOT fight) · pet level ≤ player level (the old level waits in p.bank) · pets at home ½ Exp · migration idempotent ·
   v5.91b (designer 2 ธ.ค. "ให้แค่ขี่ได้ไปก่อน"): riding 🐕🐈 (the adventure pet) / 🐋 (any whale you own, in the water) is back · the wall stops pet riding too · boar bubble / hawk / bear stay gone · horse / camel kept
   NODE_PATH=$(npm root -g) node newgame/tools/test/v591.js outDir  (~5 min · ONLY1=1 = the wall part only · ONLY2=1 = the pet / old-save parts only · mockups: tools/art/shoot-v591.js) */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8910, OUT = process.argv[2] || '/tmp/ng_v591', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const BASE = { v: 3, spiritV: 1, storySpV: 1, hpV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, campClear: 1, freed: 1, horseTip: 1, petRideTip4: 1, cookVeg: 1 },
  has: { sword: 1, glider: 1 }, time: 600, quest: 99, en: 999, coin: 5000, lvV: 1, eqV: 1, lv: 8, exp: 0, nextItem: 20, bag: [{ id: 5, t: 'travelerSword', r: 'B', lv: 1 }], eq: { sword: 5 }, rank: { r: 6, bp: 0 },
  st: { v: 6, r: {}, bonus: 0, freeReset: 1 }, mq: { hb: 'done', i: 0, st: 'none', sss: 0 }, kseen: {}, restored: {},
  pets: [{ id: 'p1', kind: 'shiba', name: 'โมจิ', rar: 'R', el: '🔥', lv: 12, exp: 0, down: 0 }, { id: 'p2', kind: 'whale', name: 'บลู', rar: 'R', el: '💧', lv: 6, exp: 0, down: 0 }, { id: 'p3', kind: 'bear', name: 'หมีพู', rar: 'E', el: '🪨', lv: 5, exp: 0, down: 0 }, { id: 'p4', kind: 'cat', name: 'มิว', rar: 'B', el: '⚡', lv: 3, exp: 0, down: 0 }],
  team: ['p1', 'p2', 'p3', 'p4'], sk: { X: 'shiba', A: 'f', Y: 'whale' }, daily: null };
async function boot(b, save, o = {}) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(([s, cam]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_cam', cam]]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', JSON.stringify(s)) }, [save, o.cam || 'tp']);
  await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(2500); return { ctx, pg, errs } }
const clean = pg => pg.evaluate(() => { for (let i = 0; i < 8; i++) { const o = [...document.querySelectorAll('.ov')].pop(); if (!o) break; const bk = o.querySelector('.back'); if (bk) bk.click(); else o.remove() }   /* ← closes it properly (the map hands the stick back) */ document.querySelectorAll('.ov').forEach(o => o.remove()); document.querySelectorAll('.toast,#toast').forEach(t => { t.style.display = 'none' }) });
/* poll (the machine is slow): returns the last value · true when pred held before the limit */
async function until(pg, fn, arg, ms = 15000, step = 250) { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { await pg.evaluate(() => document.querySelectorAll('.ov:not(.keep)').forEach(o => { if (!o.querySelector('[data-mq],.advG,.wmap,.up2g')) o.remove() })); v = await pg.evaluate(fn, arg); if (v && (v.ok === undefined || v.ok)) return { hit: true, v }; await wait(step) } return { hit: false, v } }
/* watch for ms: never inside a shut kingdom */
async function hold(pg, ms) { const t0 = Date.now(); let worst = '', n = 0, last = null, seen = ''; while (Date.now() - t0 < ms) { last = await pg.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove());   /* a pop-up (a quest done) would pause the game */ const N = window.__ng, q = N.me; return { k: N.zgLock(q.x, q.z), x: +q.x.toFixed(2), z: +q.z.toFixed(2), toast: [...document.querySelectorAll('.toast,#toast')].map(t => t.textContent).join(' ') } }); if (last.k) worst = last.k; if (/กำแพงเมฆทมิฬ/.test(last.toast)) seen = last.toast; n++; await wait(200) } return { worst, n, last, seen } }
/* push the stick forward (the camera looks along yaw) for ms · then let go · returns the hold() result */
async function drive(pg, yaw, ms) { await pg.evaluate(y => { const N = window.__ng; N.S.en = null; N.S.tired = false; N.PL.yaw = N.PL.yawT = N.CAM.yaw = y; Object.assign(N.joy, { on: true, x: 0, z: -1 }) }, yaw); const h = await hold(pg, ms); await pg.evaluate(() => { const N = window.__ng; N.joy.on = false; N.joy.x = N.joy.z = 0 }); return h }
/* a border on land: open land 4 m before it, shut land after (a grid round the harbour, off its town walls) · deep water: along rays from the harbour */
const BORDERS = (pg, w = 'land') => pg.evaluate(w => { const N = window.__ng, L = [], R = w === 'land' ? [130, 280, -120, 140] : [-80, 150, -320, -150];
  for (let x = R[0]; x < R[1]; x += 6) for (let z = R[2]; z < R[3]; z += 6) { if (Math.hypot(x - 179, z - 20) < 34 || N.zgLock(x, z) || N.walkWorldX(x, z) !== w) continue;
    for (let a = 0; a < 6.28; a += .52) { const c = Math.sin(a), s = Math.cos(a); let d = 0; while (d < 12 && !N.zgLock(x + c * d, z + s * d)) d += .5; if (d >= 12 || d < 3) continue; const bx = x + c * d, bz = z + s * d, o = [bx - c * 4, bz - s * 4], l = [bx + c * 4, bz + s * 4];
      const ok = p => w === 'land' ? N.walkWorldX(p[0], p[1]) === 'land' && N.groundH(p[0], p[1]) > .1 : N.walkWorldX(p[0], p[1]) === 'water' && N.groundH(p[0], p[1]) < -1.6; if (!ok(o) || !ok(l) || !ok([bx + c * 9, bz + s * 9]) || (w === 'land' && Math.abs(N.groundH(o[0], o[1]) - N.groundH(l[0], l[1])) > 1)) continue; L.push({ ox: o[0], oz: o[1], lx: l[0], lz: l[1], bx, bz, yaw: a, kk: N.zgK(l[0], l[1]) }); break } }
  return L }, w);
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try {
    /* ================= ☁️ the wall ================= */
    if (!process.env.ONLY2) { const { ctx, pg, errs } = await boot(b, BASE); const E = (f, a) => pg.evaluate(f, a); await clean(pg);
      await wait(1500); await clean(pg);   /* a pop-up after boot (a quest done) would pause the game */
      let r = await E(() => { const N = window.__ng; return { open: N.D.MQ.order.map(k => N.zOpen(k)), hb: N.zgK(179, 20), isle: N.zgK(20, 0), zg: N.S.zg, done: N.zgDone() } });
      ok(r.open.every(o => !o) && r.hb === '' && r.isle === '' && !r.done, `harbour handed in, navalee not taken: all 7 kingdoms shut · the harbour / isle are home ground ${JSON.stringify(r.open)}`);
      ok(r.zg && r.zg.v === 1 && Object.keys(r.zg.been).length === 0, `S.zg made (nothing been to yet) ${JSON.stringify(r.zg)}`);
      const BL = await BORDERS(pg); ok(BL.length > 3, `land borders round the harbour: ${BL.length}`); let B = null, h = null;
      // walk into it: the first spot where the stick takes you right up to the border (a rock / a wall may stand in the way of the others)
      const BN = BL.filter(C => C.kk === 'navalee'); for (const C of BN.filter((_, i) => i % Math.max(1, Math.floor(BN.length / 8)) === 0)) { await E(C => { const N = window.__ng; N.placeMe(C.ox, C.oz); N.S.time = 600 }, C); await wait(1200); h = await drive(pg, C.yaw, 6000); if (Math.hypot(h.last.x - C.bx, h.last.z - C.bz) < 1.8) { B = C; break } }
      ok(!!B, `found a land border you can walk up to ${B && [B.ox.toFixed(1), B.oz.toFixed(1)]}`); if (!B) throw new Error('no border');
      r = await until(pg, () => { const N = window.__ng; return { ok: N.ZGW.m.count > 30, n: N.ZGW.m.count } }, null, 12000); ok(r.hit, `the wall is drawn by the border (${r.v.n} cloud puffs)`);
      const hit0 = await E(() => { const N = window.__ng; N.ZG.hintT = 0; return N.S.stat.zgHit || 0 }); h = await drive(pg, B.yaw, 7000);   /* keep pushing */ const hit1 = await E(() => window.__ng.S.stat.zgHit || 0);
      const dB = (B, x, z) => Math.hypot(x - B.bx, z - B.bz);
      ok(!h.worst && hit1 > hit0 && /รับเควส/.test(h.seen), `🚶 walking: stopped at the wall · "กำแพงเมฆทมิฬ … รับเควส" (${h.n} checks) ${h.last.x},${h.last.z}`);
      ok(dB(B, h.last.x, h.last.z) < 2.2, `🚶 … and really walked up to it (${dB(B, h.last.x, h.last.z).toFixed(1)} m from the border · started 4 m away)`);
      await E(B => { const N = window.__ng; N.walkTo(B.ox, B.oz) }, B); await wait(1500); await E(B => { const N = window.__ng; const bx = B.bx - Math.sin(B.yaw) * 11, bz = B.bz - Math.cos(B.yaw) * 11; N.placeMe(N.walkWorldX(bx, bz) === 'land' ? bx : B.ox, N.walkWorldX(bx, bz) === 'land' ? bz : B.oz); N.PL.yaw = N.PL.yawT = N.CAM.yaw = B.yaw }, B);
      await wait(3500); await E(B => { const N = window.__ng; document.querySelectorAll('.toast,#toast').forEach(t => { t.style.display = '' }); N.ZG.hintT = 0; N.okMeX(B.lx, B.lz) }, B); await wait(700); await pg.screenshot({ path: OUT + '/v591-cloudwall.png' });
      r = await E(B => { const N = window.__ng; return { a: N.okMeX(B.lx, B.lz), b: N.okMeX(B.ox + (B.ox - B.lx) * .1, B.oz + (B.oz - B.lz) * .1) } }, B); ok(r.a === false && r.b !== false, `okMe: a step into the shut kingdom = blocked · a step back = fine ${JSON.stringify(r)}`);
      // pushed back (a dash · a knock-back · anything else that slips 1 m in)
      r = await E(async B => { const N = window.__ng; N.placeMe(B.bx - Math.sin(B.yaw) * 1.5, B.bz - Math.cos(B.yaw) * 1.5); await new Promise(r => setTimeout(r, 900)); const q = N.me; q.x = B.bx + (B.lx - B.ox) * .15; q.z = B.bz + (B.lz - B.oz) * .15; const was = N.zgLock(q.x, q.z); await new Promise(r => setTimeout(r, 900)); return { was, now: N.zgLock(N.me.x, N.me.z), still: !N.zOpen(was), been: N.S.zg.been } }, B);
      ok(r.was && !r.now && r.still && !Object.keys(r.been).length, `slipped 1 m across → pushed back out · the kingdom stays shut ${JSON.stringify(r)}`);
      await clean(pg);
      // 🐴 the horse
      r = await E(async B => { const N = window.__ng; N.placeMe(B.ox, B.oz); const h = N.monSpawn('horse', B.ox + .8, B.oz + .8, { area: 'wild' }); await new Promise(r => setTimeout(r, 800)); h.tame = 1; N.mountHorse(h); await new Promise(r => setTimeout(r, 500)); window.__h = h; return !!N.HORSE }, B); ok(r, '🐴 on a horse by the wall');
      h = await drive(pg, B.yaw, 7000); ok(!h.worst && dB(B, h.last.x, h.last.z) < 2.5, `🐴 riding: up to the wall and stopped (${dB(B, h.last.x, h.last.z).toFixed(1)} m from it)`);
      await E(() => { const N = window.__ng; N.dismount(); N.hurtMon(window.__h, 99999, 'dmg') });
      await clean(pg);
      // 🐕 riding the adventure pet (v5.91b)
      r = await E(async B => { const N = window.__ng; N.placeMe(B.ox, B.oz); await new Promise(r => setTimeout(r, 900)); N.mountPet(N.S.pets.find(p => p.id === 'p1')); await new Promise(r => setTimeout(r, 500)); return !!(N.HORSE && N.HORSE.p) }, B); ok(r, '🐕 riding the dog by the wall');
      h = await drive(pg, B.yaw, 7000); ok(!h.worst && dB(B, h.last.x, h.last.z) < 2.5, `🐕 riding the dog: up to the wall and stopped (${dB(B, h.last.x, h.last.z).toFixed(1)} m from it)`);
      r = await E(async B => { const N = window.__ng, q = N.me; N.PL.yaw = N.PL.yawT = N.CAM.yaw = B.yaw; for (let i = 0; i < 3; i++) { N.dash(); await new Promise(r => setTimeout(r, 900)) } return { k: N.zgLock(N.me.x, N.me.z), x: N.me.x, z: N.me.z } }, B); ok(!r.k, `🐕 dashing into the wall on the dog: still outside ${JSON.stringify(r)}`);
      await E(() => window.__ng.dismount()); await clean(pg);
      // 🍃 the glider
      r = await E(async B => { const N = window.__ng; N.placeMe(B.ox, B.oz); await new Promise(r => setTimeout(r, 400)); N.me.y = N.groundH(N.me.x, N.me.z) + 12; N.S.hp = null; N.PL.yaw = N.PL.yawT = N.CAM.yaw = B.yaw; N.S.en = null; N.S.tired = false; N.startPara(); return !!N.GLIDE }, B);
      ok(r, '🍃 gliding toward the wall'); h = await drive(pg, B.yaw, 9000);
      const gm = await E(B => { const N = window.__ng; return Math.hypot(N.me.x - B.ox, N.me.z - B.oz) }, B);
      ok(!h.worst && dB(B, h.last.x, h.last.z) < 2.5, `🍃 gliding: up to the wall (${dB(B, h.last.x, h.last.z).toFixed(1)} m · moved ${gm.toFixed(1)} m), never past it (${h.last.x},${h.last.z})`);
      await E(() => window.__ng.closeParaX()); r = await until(pg, () => { const N = window.__ng; return { ok: !N.GLIDE && N.me.y < N.groundH(N.me.x, N.me.z) + .3, x: N.me.x, z: N.me.z, lk: N.zgLock(N.me.x, N.me.z), faints: N.S.stat.faints || 0 } }, null, 30000, 300);
      ok(r.hit && !r.lk, `🍃 folded the leaf, landed on the open side (${JSON.stringify(r.v)})`);
      // 🛶 the raft on deep water
      const BWL = await BORDERS(pg, 'water'); ok(BWL.length > 0, `sea borders (deep water) round Vaneya: ${BWL.length}`); const BW = BWL[Math.floor(BWL.length / 2)];
      if (BW) { r = await E(async B => { const N = window.__ng; N.PSK.whale = 0; N.placeMe(B.ox, B.oz); const t0 = performance.now(); while (performance.now() - t0 < 6000 && !(N.RIDE && N.RIDE.whale)) await new Promise(r => setTimeout(r, 300)); if (!N.RIDE) N.rideWhale(); await new Promise(r => setTimeout(r, 500)); return !!(N.RIDE && N.RIDE.whale) }, BW);
        ok(r, '🐋 on the whale by the sea wall (it came by itself in deep water)'); h = await drive(pg, BW.yaw, 9000);
        const wd = await E(() => { const N = window.__ng, q = N.me; let m = 99; for (let a = 0; a < 6.28; a += .2) for (let d = .25; d <= 3; d += .25) if (N.zgLock(q.x + Math.sin(a) * d, q.z + Math.cos(a) * d)) { m = Math.min(m, d); break } return m });   /* it slides along a wavy border: measure to the nearest shut spot */
        ok(!h.worst && (dB(BW, h.last.x, h.last.z) < 3 || wd < 2), `🐋 whale: swam up to the wall and stopped (${dB(BW, h.last.x, h.last.z).toFixed(1)} m from the start point · ${wd} m from the wall), never past it`); await E(() => { const N = window.__ng; N.leaveRaft(); N.PSK.whale = Date.now() + 120000 }); await wait(500) }   /* its cool-down keeps it away for the raft */
      if (BW) { r = await E(async B => { const N = window.__ng; N.placeMe(B.ox, B.oz); await new Promise(r => setTimeout(r, 1200)); const b = { id: 'rt591', k: 'raft', done: true, x: B.ox, z: B.oz, r: 0, t0: Date.now() }; N.S.builds.push(b); N.bView(b); N.board(b); await new Promise(r => setTimeout(r, 700)); N.PL.yaw = N.PL.yawT = N.CAM.yaw = B.yaw; return !!N.RIDE }, BW);
        ok(r, '🛶 on the raft by the wall'); h = await drive(pg, BW.yaw, 9000);
        ok(!h.worst && dB(BW, h.last.x, h.last.z) < 3, `🛶 raft: paddled up to the wall and stopped (${dB(BW, h.last.x, h.last.z).toFixed(1)} m from it)`); await E(() => { const N = window.__ng; N.leaveRaft(); N.placeMe(179, 30) }); await wait(800) }
      // ✨ warp
      await clean(pg); r = await E(async B => { const N = window.__ng; N.placeMe(179, 30); await new Promise(r => setTimeout(r, 1200)); const p0 = [N.me.x, N.me.z]; N.warpTo({ id: 'x:test', icon: '✨', name: 'ทดสอบ', x: B.lx + 30, z: B.lz }); await new Promise(r => setTimeout(r, 3500)); const q = N.me; return { x: q.x, z: q.z, p0, lock: N.zgLock(q.x, q.z), toast: [...document.querySelectorAll('.toast,#toast')].map(t => t.textContent).join(' ') } }, B);
      ok(!r.lock && Math.hypot(r.x - r.p0[0], r.z - r.p0[1]) < 1 && /วาปไปไม่ได้/.test(r.toast), `✨ a warp behind the wall is refused ("วาปไปไม่ได้") ${Math.round(r.x)},${Math.round(r.z)}`);
      // 🗺️ the map
      await clean(pg); await E(() => window.__ng.openMap()); await wait(2500); r = await E(() => { const c = window.__ng.zgCvX(), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 100) n++; return n });
      ok(r > 2000, `🗺️ the map: shut kingdoms under the dark cloud (${r} cells) + 🔒`); await pg.evaluate(() => { const w = document.querySelector('.wmap'); if (w) { w.scrollLeft = w.scrollWidth * .1; w.scrollTop = w.scrollHeight * .12 } }); await wait(900); await pg.screenshot({ path: OUT + '/v591-map-lock.png' }); await clean(pg);
      // 📋 a daily "visit" card only names an open kingdom (none open → the card is not drawn)
      r = await E(() => { const N = window.__ng, T = N.D.DAILY.find(t => t.visit); const ks = []; for (let i = 0; i < 20; i++) ks.push(N.dlyCardX(T).kd); return ks });
      ok(r.length === 20, `daily visit card drawn while all shut (fallback) ${[...new Set(r)].join(',')}`);
      // ---- opens: take navalee at the guild ----
      await E(() => window.__ng.openShopKindX('guild')); r = await until(pg, () => { const x = document.querySelector('[data-mq="take"]'); return { ok: !!x } }, null, 8000); ok(r.hit, '📜 guild: the navalee chapter can be taken');
      await E(() => document.querySelector('[data-mq="take"]').click()); await wait(600); await clean(pg);
      r = await E(() => { const N = window.__ng; return { m: N.mqSX(), open: N.D.MQ.order.map(k => N.zOpen(k)) } }); ok(r.m.st === 'on' && r.open[0] && !r.open[1], `navalee taken → navalee open · sylvaren still shut ${JSON.stringify(r.open)}`);
      r = await E(() => { const N = window.__ng, T = N.D.DAILY.find(t => t.visit); const ks = new Set(); for (let i = 0; i < 30; i++) ks.add(N.dlyCardX(T).kd); return [...ks] }); ok(r.length === 1 && r[0] === 'navalee', `daily visit card: only open kingdoms (${r})`);
      { let thru = null; const tried = []; for (const C of [B, ...BN.filter(c => c !== B)].slice(0, 6)) {   /* a cliff / rock right behind the line may stop you: try a few spots */
          await E(C => { const N = window.__ng; N.S.en = null; N.S.tired = false; N.placeMe(C.ox, C.oz); N.PL.yaw = N.PL.yawT = N.CAM.yaw = C.yaw; Object.assign(N.joy, { on: true, x: 0, z: -1 }) }, C);
          r = await until(pg, () => { const N = window.__ng; return { ok: N.zgK(N.me.x, N.me.z) === 'navalee', at: [+N.me.x.toFixed(1), +N.me.z.toFixed(1)], k: N.zgK(N.me.x, N.me.z), p: N.paused(), tired: N.S.tired, en: N.S.en, ov: [...document.querySelectorAll('.ov')].map(o => o.textContent.slice(0, 30)).join('|'), joy: N.joy.on } }, null, 12000); if (!r.hit) console.log('diag-thru', JSON.stringify(r.v)); await E(() => { const N = window.__ng; N.joy.on = false; N.joy.x = N.joy.z = 0 }); tried.push(r.v.at + ':' + r.v.k); if (r.hit) { thru = C; break } }
        ok(!!thru, `🚶 the cloud lets you through into navalee now (${tried.join(' · ')})`) }
      // finish navalee (hand it in) → sylvaren still shut until its quest is taken
      await E(() => { const N = window.__ng; N.S.restored = N.S.restored || {}; N.S.restored.navalee = 1; N.S.eel = { won: 1 } }); await E(() => window.__ng.openShopKindX('guild'));
      r = await until(pg, () => ({ ok: !!document.querySelector('[data-mq="done"]') }), null, 8000); ok(r.hit, '📜 guild: hand in navalee'); await E(() => document.querySelector('[data-mq="done"]').click()); await wait(600); await clean(pg);
      r = await E(() => { const N = window.__ng; return { m: N.mqSX(), s: N.zOpen('sylvaren'), why: N.zgWhy('sylvaren') } }); ok(r.m.i === 1 && r.m.st === 'none' && !r.s && /รับเควส/.test(r.why), `navalee handed in → sylvaren still shut ("${r.why.replace(/<[^>]+>/g, '')}")`);
      await E(() => window.__ng.openShopKindX('guild')); r = await until(pg, () => ({ ok: !!document.querySelector('[data-mq="take"]') }), null, 8000); if (r.hit) await E(() => document.querySelector('[data-mq="take"]').click()); await wait(500); await clean(pg);
      r = await E(() => { const N = window.__ng; return N.D.MQ.order.map(k => N.zOpen(k)) }); ok(r[1] && !r[2], `sylvaren taken → open · valkara still shut ${JSON.stringify(r)}`);
      // the story's end opens all · the wall goes away
      r = await E(async () => { const N = window.__ng; N.S.story.cloudGone = 1; await new Promise(r => setTimeout(r, 900)); return { all: N.D.MQ.order.every(k => N.zOpen(k)), done: N.zgDone(), n: N.ZGW.m.count } }); ok(r.all && r.done && r.n === 0, `☀️ the story's end: everything open · no wall ${JSON.stringify(r)}`);
      ok(!errs.length, 'no page errors (wall) ' + errs.slice(0, 3).join(' | ')); await ctx.close() }

    /* ================= old save: never locked out · migration idempotent · 🐾 one adventure pet ================= */
    if (!process.env.ONLY1) { const t = new Date(), today = `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; const old = { ...BASE, kseen: { navalee: 1, frosthelm: 1 }, restored: { navalee: 1 }, mq: { hb: 'done', i: 1, st: 'none', sss: 0 }, pos: [650, -500], daily: { day: today, list: [{ k: 'ride', base: 4, got: 0, acc: 1 }], swap: 1, all: 0, av: 1 }, stat: { petRide: 4, horseRide: 2 } };
      delete old.zg; const { ctx, pg, errs } = await boot(b, old); const E = (f, a) => pg.evaluate(f, a); await clean(pg);
      let r = await E(() => { const N = window.__ng, S = N.S; return { been: S.zg.been, open: N.D.MQ.order.map(k => [k, N.zOpen(k)]), adv: S.adv, team: S.team, advV: S.advV, pets: S.pets.map(p => [p.id, p.lv, p.bank || 0]), sk: S.sk, daily: S.daily && S.daily.list[0] } });
      const op = Object.fromEntries(r.open); ok(op.navalee && op.frosthelm && !op.sylvaren && !op.valkara && !op.luminia, `old save: kingdoms it has been to stay open (navalee · frosthelm) · the rest shut ${JSON.stringify(r.open)}`);
      ok(r.adv === 'p1' && JSON.stringify(r.team) === '["p1"]' && r.advV === 1, `old save: the first friend 🐶 is the adventure pet · team = [p1] (was all 4) ${r.adv} ${JSON.stringify(r.team)}`);
      const p1 = r.pets.find(p => p[0] === 'p1'); ok(p1[1] === 8 && p1[2] === 12, `pet Lv12 > player Lv8 → waits at Lv8 (Lv12 kept in bank) ${JSON.stringify(p1)}`);
      ok(r.sk.X == null && r.sk.Y == null && r.sk.A === 'f', `old wheel 🐕 🐋 cleared (they set themselves: ✋ by the pet · deep water) · tree skill kept ${JSON.stringify(r.sk)}`);
      ok(r.daily && r.daily.base === 4, `daily ride card still counts 🐕 pet rides (v5.91b · not rebased) ${JSON.stringify(r.daily)}`);
      const snap = await E(() => { const S = window.__ng.S; return JSON.stringify([S.zg, S.adv, S.team, S.pets.map(p => [p.id, p.lv, p.bank, p.exp])]) });
      await E(() => { const N = window.__ng; N.advMigrate(); N.zgMigrate(); N.advMigrate(); N.zgMigrate(); N.advFix() }); const snap2 = await E(() => { const S = window.__ng.S; return JSON.stringify([S.zg, S.adv, S.team, S.pets.map(p => [p.id, p.lv, p.bank, p.exp])]) });
      ok(snap === snap2, 'migration run again (advMigrate · zgMigrate): nothing changes');
      await E(() => window.__ng.save && window.__ng.save()); await pg.reload(); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(2500); await clean(pg);
      const snap3 = await E(() => { const S = window.__ng.S; return JSON.stringify([S.zg, S.adv, S.team, S.pets.map(p => [p.id, p.lv, p.bank, p.exp])]) }); ok(snap3 === snap, 'migration after a reload: the same');
      // ---- v5.91b riding is back (🐕🐈🐋) · 🐗 🦅 🐻 stay gone · horse / camel kept ----
      r = await E(() => { const N = window.__ng, K = N.SKILLSX; return { sk: ['shiba', 'cat', 'whale', 'boar', 'hawk', 'bear'].filter(k => K[k]), on: ['shiba', 'cat', 'whale', 'boar'].filter(k => N.skOnX(k)), keep: ['l', 'u', 'glider'].filter(k => K[k]), swim: N.hasAbilityX('swim'), ride: N.D.DAILY.find(t => t.k === 'ride') } });
      ok(JSON.stringify(r.sk) === '["shiba","cat","whale"]' && JSON.stringify(r.on) === '["shiba","whale"]' && r.swim, `riding skills back: 🐕🐈🐋 (🐕 Lv8 · 🐋 Lv6 on · 🐈 Lv3 locked) · 🐗 🦅 🐻 gone · any whale you own rides (not the adventure pet) ${JSON.stringify(r.sk)} ${JSON.stringify(r.on)}`);
      ok(r.keep.length === 3, `kept: ⚡ lightning · 🌳 tree blessing (tree skills) · 🍃 glider ${JSON.stringify(r.keep)}`);
      ok(r.ride.st[0] === 'petRide' && r.ride.lock === 'ridepet', `daily "ride" card = ride your pet again ${JSON.stringify(r.ride)}`);
      r = await E(async () => { const N = window.__ng; N.placeMe(20, 2); await new Promise(r => setTimeout(r, 1200)); const e = N.PAX.get('p1'), q = N.me; e.A.root.position.set(q.x + .8, N.groundH(q.x + .8, q.z), q.z); await new Promise(r => setTimeout(r, 400)); const c = N.ctxX(); try { if (c && c.go) c.go() } catch (er) { } await new Promise(r => setTimeout(r, 600)); return { ctx: c && c.k, horse: !!N.HORSE } });
      ok((r.ctx === 'petride' || r.ctx === 'pet') && r.horse, `by the dog + A: ride (${r.ctx})`); await E(() => window.__ng.dismount()); await wait(600); await clean(pg);
      r = await E(async () => { const N = window.__ng, q = N.me; const h = N.monSpawn('horse', q.x + 1.4, q.z, { area: 'wild' }); await new Promise(r => setTimeout(r, 700)); h.tame = 1; N.mountHorse(h); await new Promise(r => setTimeout(r, 400)); const a = N.HORSE === h; N.dismount(); N.hurtMon(h, 99999, 'dmg');
        const c = N.monSpawn('camel', q.x + 1.4, q.z, { area: 'wild' }); await new Promise(r => setTimeout(r, 700)); c.tame = 1; N.mountHorse(c); await new Promise(r => setTimeout(r, 400)); const b2 = N.HORSE === c; N.dismount(); N.hurtMon(c, 99999, 'dmg'); return { a, b: b2 } });
      ok(r.a && r.b, `🐴 horse and 🐪 camel still ride ${JSON.stringify(r)}`);
      // ---- 🐾 the adventure pet follows ----
      await clean(pg); await E(async () => { const N = window.__ng; N.placeMe(20, 2); await new Promise(r => setTimeout(r, 4000)); N.placeMe(33, 4) }); const pp0 = await E(() => { const p = window.__ng.PAX.get('p1').A.root.position; return [p.x, p.z] });
      r = await until(pg, () => { const N = window.__ng, q = N.me, e = N.PAX.get('p1'), p = e.A.root.position; return { ok: Math.hypot(p.x - q.x, p.z - q.z) < 4, d: Math.hypot(p.x - q.x, p.z - q.z), p: [p.x, p.z] } }, null, 45000, 500);
      ok(r.hit && Math.hypot(r.v.p[0] - pp0[0], r.v.p[1] - pp0[1]) > 6, `🐶 the adventure pet follows you 13 m over (it is ${r.v.d.toFixed(1)} m from you · ran ${Math.hypot(r.v.p[0] - pp0[0], r.v.p[1] - pp0[1]).toFixed(1)} m)`);
      // ---- v5.91b it does NOT fight (v4.28 rule back) ----
      r = await E(async () => { const N = window.__ng, q = N.me; N.S.hp = null; const m = N.monSpawn('slime', q.x + 3, q.z + 1, { area: 'wild', lv: 1 }); m.T.atk = 0; await new Promise(r => setTimeout(r, 600)); m.hit = true; m.aggro = true; window.__m = m; m.hp = 9999; window.__mh0 = m.hp; return true });
      r = await until(pg, () => { const N = window.__ng, e = N.PAX.get('p1'), m = window.__m; return { ok: e.mode === 'fight' || m.hp < window.__mh0, mode: e.mode, hp: m.hp } }, null, 10000, 300);
      ok(!r.hit && r.v.hp === 9999, `🐶 the adventure pet does not fight what you hit (${r.v.mode} · slime HP ${r.v.hp})`);
      r = await E(() => { const N = window.__ng; N.setAdv(N.S.pets.find(p => p.id === 'p3')); N.callPetsX && N.callPetsX(window.__m); return { mode: N.PAX.get('p3').mode } }); ok(r.mode !== 'fight', `🐻 a bear as the adventure pet does not fight either (called in: ${r.mode})`); await E(() => { const N = window.__ng; N.setAdv(N.S.pets.find(p => p.id === 'p1')) }); await wait(800); await E(() => { const N = window.__ng; if (N.mons.includes(window.__m)) N.hurtMon(window.__m, 999999, 'dmg') });
      // ---- level ≤ yours · home pets ½ Exp ----
      r = await E(() => { const N = window.__ng, S = N.S; const P = id => S.pets.find(p => p.id === id); P('p3').lv = 5; P('p3').exp = 0; P('p4').lv = 3; P('p4').exp = 0; P('p2').lv = 6; P('p2').exp = 0; P('p1').exp = 0; P('p1').bank = 12; P('p1').lv = 8;
        const e0 = ['p1', 'p3', 'p4', 'p2'].map(id => P(id).exp); N.petShare(100); const e1 = ['p1', 'p3', 'p4', 'p2'].map(id => P(id).exp); return { e0, e1, cap: P('p1').lv, lv: S.lv } });
      ok(r.e1[0] - r.e0[0] === 60 && r.e1[1] - r.e0[1] === 30 && r.e1[2] - r.e0[2] === 30 && r.e1[3] - r.e0[3] === 30, `a kill worth 100 Exp: the adventure pet +60 · each pet at home +30 (half) ${JSON.stringify(r.e1.map((v, i) => v - r.e0[i]))}`);
      ok(r.cap === 8 && r.e1[0] <= 1e9, `the adventure pet at your level: Exp waits (Lv ${r.cap} = player Lv ${r.lv})`);
      r = await E(() => { const N = window.__ng, S = N.S, p = S.pets.find(p => p.id === 'p3'); N.petExpX(p, 1e7); return { lv: p.lv, pl: S.lv } }); ok(r.lv === r.pl, `a huge Exp gift: the pet stops at your level (pet Lv ${r.lv} · you Lv ${r.pl})`);
      r = await E(() => { const N = window.__ng, S = N.S; S.lv = 8; S.exp = 0; const p0 = S.pets.find(p => p.id === 'p1'); p0.lv = 8; p0.bank = 12; N.pExpX(N.D.expNeed(8) + N.D.expNeed(9) + 5); const p = S.pets.find(p => p.id === 'p1'); return { pl: S.lv, lv: p.lv, bank: p.bank || 0 } });
      ok(r.pl === 10 && r.lv === 10 && r.bank === 12, `you reach Lv10 → the waiting pet comes back up to Lv10 (bank 12 kept) ${JSON.stringify(r)}`);
      // ---- pick another · swimmers stay home ----
      await clean(pg); await E(() => window.__ng.openAdvPick()); await wait(1200); await pg.screenshot({ path: OUT + '/v591-pet-pick.png' });
      r = await E(() => ({ tiles: document.querySelectorAll('.advT').length, on: (document.querySelector('.advT.on b') || {}).textContent, no: document.querySelectorAll('.advT.no').length, txt: (document.querySelector('.advH') || {}).textContent || '' }));
      ok(r.tiles === 4 && r.no === 1 && /ครึ่งหนึ่ง/.test(r.txt) && /ไม่เกินคุณ/.test(r.txt), `🐾 the pick page: 4 pets · 🐋 can't come · "Exp ครึ่งหนึ่ง" · "ไม่เกินคุณ" (${r.on})`);
      r = await E(async () => { document.querySelector('.advT[data-adv="p3"]').click(); await new Promise(r => setTimeout(r, 1500)); const N = window.__ng, S = N.S, q = N.me, bp = N.PAX.get('p3').A.root.position, dp = N.PAX.get('p1').A.root.position, H = S.pets.find(p => p.id === 'p1').home; return { adv: S.adv, team: S.team, main: N.mainPetX() && N.mainPetX().id, near: Math.hypot(bp.x - q.x, bp.z - q.z), dogHome: Math.hypot(dp.x - H[0], dp.z - H[1]) } });
      ok(r.adv === 'p3' && r.main === 'p3' && JSON.stringify(r.team) === '["p3"]' && r.near < 3 && r.dogHome < 4, `tap 🐻 → it comes to you · 🐶 goes home ${JSON.stringify(r)}`);
      r = await E(() => { const N = window.__ng; return { w: N.setAdv(N.S.pets.find(p => p.id === 'p2')), adv: N.S.adv } }); ok(r.w === false && r.adv === 'p3', `🐋 a swimmer can't be the adventure pet ${JSON.stringify(r)}`);
      await clean(pg); await E(() => window.__ng.openBag('pets')); await wait(1500); r = await E(() => { const t = document.querySelector('#petTop'); return t && t.textContent }); ok(/ผจญภัยอยู่/.test(r || '') && /เปลี่ยนตัว/.test(r || ''), `🎒 → 🐾: the adventure pet on top · 🔄 เปลี่ยนตัว (${(r || '').slice(0, 40)})`);
      await pg.screenshot({ path: OUT + '/v591-bag-pets.png' }); await clean(pg);
      // swim out to sea: your whale (at home in the water · not the adventure pet) comes and carries you (v5.91b)
      r = await E(async () => { const N = window.__ng; N.PSK.whale = 0; N.placeMe(-30, 0); const t0 = performance.now(); while (performance.now() - t0 < 8000 && !(N.RIDE && N.RIDE.whale)) await new Promise(r => setTimeout(r, 300)); return { ride: !!(N.RIDE && N.RIDE.whale), adv: N.S.adv } }); ok(r.ride && r.adv !== 'p2', `🏊 swimming out to sea: the 🐋 picks you up (the adventure pet stays ${r.adv}) ${JSON.stringify(r)}`); await E(() => window.__ng.leaveRaft());
      // old save standing inside a shut kingdom (S.pos) → that kingdom counts as been
      ok(!errs.length, 'no page errors (pets) ' + errs.slice(0, 3).join(' | ')); await ctx.close() }

    /* an old save standing in a shut kingdom it never "saw" (no kseen): it is not trapped · the kingdom stays open */
    if (!process.env.ONLY1) { const o2 = { ...BASE, kseen: {}, mq: { hb: 'done', i: 2, st: 'on', sss: 0 }, pos: [1130, 240] }; delete o2.zg; const { ctx, pg, errs } = await boot(b, o2); const E = (f, a) => pg.evaluate(f, a); await clean(pg);
      const r = await E(async () => { const N = window.__ng; N.placeMe(1130, 240); await new Promise(r => setTimeout(r, 1500)); document.querySelectorAll('.ov').forEach(o => o.remove()); Object.assign(N.joy, { on: true, x: 0, z: -1 }); for (let i = 0; i < 30 && Math.hypot(N.me.x - 1130, N.me.z - 240) < 4; i++) { document.querySelectorAll('.ov').forEach(o => o.remove()); await new Promise(r => setTimeout(r, 300)) } N.joy.on = false; return { been: N.S.zg.been, open: N.zOpen('asrah'), k: N.zgK(N.me.x, N.me.z), moved: Math.hypot(N.me.x - 1130, N.me.z - 240) } });
      ok(r.been.asrah && r.open && r.k === 'asrah' && r.moved > 3, `old save inside asrah (chapter 3 not reached): it stays open, you walk freely ${JSON.stringify(r)}`);
      ok(!errs.length, 'no page errors (old spot) ' + errs.slice(0, 3).join(' | ')); await ctx.close() }
  } catch (e) { fails.push('X ' + e.stack) }
  await b.close(); srv.kill();
  if (fails.length) { console.log('FAILED\n' + fails.join('\n')); process.exit(1) } console.log('ALL OK') })();
