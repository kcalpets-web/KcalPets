/* มอสบนหิน — กติกา (ไม่มีภาพ · ทดสอบด้วย node ได้) · ตัวเลขทั้งหมดอยู่ที่นี่ที่เดียว
   หน่วยเวลา: ชั่วโมง · ความชื้น 0..1 ของทั้งภาชนะ · การเติบโต g = "วันที่ได้โต" สะสม */
export const H = 3600000, DAY = 24 * H, WEEK = 7 * DAY;
export const VER = '0.8';
export const STAGES = ['สปอร์', 'มอสจิ๋ว', 'มอสแตกกอ', 'มอสแผ่', 'ก้านสปอร์', 'พรมมอส'];
export const STEPS = [0, 1, 3, 7, 14, 21];                     // วันที่ได้โต ที่ต้องสะสมถึงแต่ละขั้น
export const CONT = {
  jar: { name: 'โหล', slots: [[-.38, .12], [.45, -.15]], dryClosed: .009, dryOpen: .045 },   // ปิด: จาก 90% ลงถึง 35% ราว 2.5 วัน · เปิด: ราว 12 ชม.
  tank: { name: 'ตู้', dryClosed: .016, dryOpen: .045, hw: 1.72, hd: .92 },   // v0.5 ฝากระจกเลื่อนมีร่องระหว่างบาน อากาศถ่ายเทกว่าโหลปิดจุก: ปิด 90% → 35% ราว 1.4 วัน (ค่าประมาณของเกม) · hw/hd = ครึ่งกว้าง/ลึกด้านใน
};
export const CONTS = ['jar', 'tank'];
/* v0.5 ภาชนะ: โหล = เก็บใน S เอง (moist lid stale เดิม) · ตู้ = S.tank (null จนปลดล็อก) · หินแต่ละก้อนมี r.c */
export const box = (S, c) => c === 'tank' ? S.tank : S;
export const cOf = r => r.c || 'jar';
export const moistOf = (S, r) => box(S, cOf(r)).moist;
export const rocksIn = (S, c) => S.rocks.filter(r => cOf(r) === c);
/* ปลดล็อกตู้เมื่อมีหินที่มอสคลุมเต็มก้อนแรก (หรือเคยย้ายไปชั้นโชว์แล้ว) · คืน true ครั้งที่ปลดล็อก */
export function unlockTank(S) { if (S.tank || !(S.shelf.length || S.rocks.some(r => stageOf(r.g) >= 5))) return false; S.tank = { moist: .7, lid: true, stale: 0, at: S.t }; return true }
export const KINDS = ['river', 'lava', 'lime', 'sand'];
/* v0.6 วัสดุอื่น (สเปกข้อ 6.4) · ตัวคูณการโตเป็นค่าประมาณของเกม: ขอนอุ้มน้ำ = เท่าหินภูเขาไฟ · กิ่งผอมแห้งเร็ว · ไม้ลอยน้ำ/หินแผ่นผิวเรียบ */
export const MATS = ['branch', 'slate', 'pillar', 'log', 'drift', 'toro', 'torii', 'sekito', 'hokora', 'taiko'];
export const TANK_ONLY = { log: 1, drift: 1, taiko: 1 };
/* v0.7 ปูนปั้นญี่ปุ่น: มาเป็นปูนใหม่ (ด่าง) มอสยังไม่โต · ต้องแช่น้ำเปลี่ยนน้ำวันละครั้ง LIME_SOAKS ครั้ง (ของจริง 3–6 วัน สเปกข้อ 8) · เว้นอย่างน้อย SOAK_GAP ชม. */
export const CEMENT = { toro: 1, torii: 1, sekito: 1, hokora: 1, taiko: 1 };
export const LIME_SOAKS = 4, SOAK_GAP = 20;   // ชิ้นใหญ่ ใส่ได้แค่ในตู้
export const WOOD = { branch: 1, log: 1, drift: 1 };
export const WOOD_NEW = 14;   // วัน: ไม้ใหม่ขึ้นราขาวง่าย แล้วหายเองในไม่กี่สัปดาห์ (สเปกข้อ 8 ไม้ในตู้)
export const isRock = k => KINDS.includes(k);
export const RATE = { river: .9, lava: 1.15, lime: 1, sand: 1, branch: .9, log: 1.15, drift: .85, slate: .85, pillar: .95, toro: 1, torii: 1, sekito: 1, hokora: 1, taiko: 1 };   // ปูนล้างด่างแล้ว: ผิวพรุน ≈ หินปูน   // หินภูเขาไฟอุ้มน้ำ มอสเกาะง่าย · หินแม่น้ำเรียบ โตช้ากว่า
export const KIND_NAME = { river: 'หินแม่น้ำ', lava: 'หินภูเขาไฟ', lime: 'หินปูน', sand: 'หินทราย', branch: 'กิ่งไม้', log: 'ขอนไม้', drift: 'ไม้ลอยน้ำ', slate: 'หินแผ่น', pillar: 'หินทรงสูง', toro: 'ตะเกียงหิน', torii: 'โทริอิ', sekito: 'เจดีย์หิน', hokora: 'ศาลเจ้าจิ๋ว', taiko: 'สะพานโค้ง' };
export const M = { soggy: .95, ok: .35, thirsty: .2, dry: .08 };   // เกณฑ์ความชื้น
export const DORMANT_AFTER = 24, WAKE = 12, MAX_INBOX = 2, SPRAY = .16;   // ชม. ที่แห้งจัดก่อนหลับ · ชม. ที่ต้องชื้นพอจึงตื่น · หินค้างรับ · ความชื้นที่เพิ่มต่อวินาทีที่พ่น
/* v0.2 ที่วาง (แสง) · grow = คูณการโต · dry = คูณความเร็วแห้ง · sun = โดนแดดตรงช่วงกลางวัน */
export const SPOTS = {
  window: { name: 'ริมหน้าต่าง', grow: 1.2, dry: 1.4, sun: true },
  mid: { name: 'ห่างหน้าต่าง 1 เมตร', grow: 1, dry: 1, sun: false },
  corner: { name: 'มุมห้อง', grow: .5, dry: .8, sun: false },
};
export const SUN_H = [10, 15];        // ชั่วโมงแดดแรง (เวลาเครื่อง) ถ้าวางริมหน้าต่าง
/* รา: ปิดฝา + ชื้นเกิน STALE_M สะสม STALE_H ชม. (ต่ำกว่าแล้วค่อยๆ ลด) → ราขึ้นเต็มใน MOLD_UP ชม. · เปิดฝาและชื้นต่ำกว่า MOLD_DRY → ราหายใน MOLD_FADE ชม. */
export const STALE_M = .75, STALE_H = 30, MOLD_UP = 24, MOLD_DRY = .6, MOLD_FADE = 8, MOLD_SLOW = .5;
/* ปื้นเหลือง: แดดตรง + ชื้นต่ำกว่า SUN_BURN_M → เต็มใน 8 ชม. · มอสเหี่ยวนาน → เต็มใน 48 ชม. · ไม่หายเอง ต้องเล็ม · เล็มแล้วเสียการโต TRIM_COST วัน × ปื้น */
export const SUN_BURN_M = .5, BURN_SUN = 8, BURN_WILT = 48, PATCH_SLOW = .4, TRIM_COST = 1.5;

/* v0.3 ชนิดมอส (ข้อมูลร้าน/คู่มือ สเปกข้อ 8) · ok/soggy = ช่วงชื้นที่โตได้ · rate = คูณการโต · shade = คูณการโตเมื่อวางมุมห้อง
   wood = คูณการโตบนไม้ (มอสแผ่น = log moss · มอสขนสน = มอสดิน · สเปกข้อ 8) · burn = คูณความเร็วไหม้แดด · mold = คูณเวลาที่ราขึ้นเต็ม (น้อย = ขึ้นเร็ว) · sleep = คูณชั่วโมงแห้งก่อนหลับ */
export const SPECIES = {
  hypnum: { name: 'มอสแผ่น', sci: 'Hypnum', ok: .35, soggy: .95, rate: 1, shade: 1, burn: 1, mold: 1, sleep: 1, wood: 1.2 },   // = กติกาเดิม (วิดเจ็ตใช้ชุดนี้),
  leucobryum: { name: 'มอสหมอน', sci: 'Leucobryum', ok: .3, soggy: .88, rate: .9, shade: 1, burn: 1, mold: 1, sleep: 1.5, wood: .9 },
  thuidium: { name: 'มอสเฟิร์น', sci: 'Thuidium', ok: .45, soggy: .97, rate: 1.1, shade: 1.6, burn: 1.5, mold: 1, sleep: .75, wood: 1.1 },
  dicranum: { name: 'มอสหวีลม', sci: 'Dicranum', ok: .35, soggy: .9, rate: 1, shade: 1, burn: 1, mold: .6, sleep: 1, wood: 1 },
  polytrichum: { name: 'มอสขนสน', sci: 'Polytrichum', ok: .3, soggy: .95, rate: .85, shade: .8, burn: .5, mold: .7, sleep: 1, wood: .6 },
};
export const SP_KEYS = Object.keys(SPECIES);
export const spOf = r => SPECIES[r.sp] || SPECIES.hypnum;
export const newSave = now => ({ v: 1, start: now, t: now, cont: 'jar', lid: true, moist: .7, rocks: [], got: 0, nextId: 1, seen: {}, spot: 'mid', stale: 0, had: {}, shelf: [], tank: null, mari: null });
export const fixSave = S => { S.spot ??= 'mid'; S.stale ??= 0; S.had ??= {}; S.shelf ??= []; S.tank ??= null; S.mari ??= null; for (const r of S.rocks) S.had[r.sp || 'hypnum'] ||= 1; for (const r of S.rocks) { r.mold ??= 0; r.patch ??= 0; r.sp ??= 'hypnum'; if (r.x === undefined) { const sl = CONT[S.cont].slots[Math.max(0, r.slot)] || [0, 0]; r.x = sl[0]; r.z = sl[1] } r.rot ??= r.seed % 6; r.c ??= 'jar' } return S };
export const stageOf = g => { let s = 0; STEPS.forEach((d, i) => { if (g >= d) s = i }); return s };
export const fracOf = g => { const s = stageOf(g); return s >= 5 ? 1 : (g - STEPS[s]) / (STEPS[s + 1] - STEPS[s]) };

/* อาการของหิน 1 ก้อน: fresh thirsty wilt dormant waking soggy */
export function condOf(r, m) {
  const sp = spOf(r);
  if (r.dormant) return m >= sp.ok ? 'waking' : 'dormant';
  if (m > sp.soggy) return 'soggy';
  if (m < M.thirsty) return 'wilt';
  if (m < sp.ok) return 'thirsty';
  return 'fresh';
}
export const COND_NAME = { fresh: 'สดชื่น', thirsty: 'เริ่มหิวน้ำ', wilt: 'เริ่มเหี่ยว', dormant: 'หลับ (แห้ง)', waking: 'กำลังตื่น', soggy: 'แฉะเกินไป' };

export const sunNow = (S, t) => { const h = new Date(t).getHours(); return SPOTS[S.spot].sun && h >= SUN_H[0] && h < SUN_H[1] };
/* เดินเวลา dt ชั่วโมง (เรียกทีละไม่เกิน 1 ชม.) · t = เวลาเครื่อง ms (ใช้ดูแดด) */
export function step(S, dt, t = Date.now()) {
  for (const c of CONTS) if (box(S, c)) stepBox(S, c, dt, t);
  stepMari(S, dt, t);
}
function stepBox(S, cn, dt, t) {
  const c = CONT[cn], B = box(S, cn), sp = SPOTS[S.spot || 'mid'];
  B.moist = Math.max(0, B.moist - (B.lid ? c.dryClosed : c.dryOpen) * sp.dry * dt);
  const m = B.moist, sun = sunNow(S, t);
  B.stale = B.lid && m > STALE_M ? (B.stale || 0) + dt : B.lid ? Math.max(0, (B.stale || 0) - dt) : 0;
  for (const r of rocksIn(S, cn)) {
    const ms = spOf(r);
    const newWood = WOOD[r.kind] && t - r.at < WOOD_NEW * DAY && B.lid && m > MOLD_DRY;   /* ไม้ใหม่: ราขาวขึ้นแม้ยังไม่อับนาน (ช้ากว่าราจากความอับครึ่งหนึ่ง) */
    if (B.stale >= STALE_H || newWood) r.mold = Math.min(1, (r.mold || 0) + dt / (MOLD_UP * ms.mold * (B.stale >= STALE_H ? 1 : 2)));
    else if (!B.lid && m < MOLD_DRY) r.mold = Math.max(0, (r.mold || 0) - dt / MOLD_FADE);
    else if (WOOD[r.kind] && t - r.at >= WOOD_NEW * DAY && t - r.at < (WOOD_NEW + 7) * DAY) r.mold = Math.max(0, (r.mold || 0) - dt / (MOLD_FADE * 3));   /* ราจากไม้ใหม่หายเองหลังไม้ปรับตัวแล้ว (ถ้าไม่อับ) */
    if (sun && m < SUN_BURN_M && !r.dormant) r.patch = Math.min(1, (r.patch || 0) + dt * ms.burn / BURN_SUN);
    if (m >= M.dry) { if (m < M.thirsty && !r.dormant) r.patch = Math.min(1, (r.patch || 0) + dt / BURN_WILT) }
    if (m < M.dry) { r.dryH = (r.dryH || 0) + dt; if (r.dryH >= DORMANT_AFTER * ms.sleep && !r.dormant) { r.dormant = true; r.wake = WAKE } }
    else if (m >= M.thirsty) r.dryH = 0;
    if (r.dormant) { if (m >= ms.ok) { r.wake -= dt; if (r.wake <= 0) { r.dormant = false; r.wake = 0 } } continue }
    if (r.lime > 0) continue;   /* ปูนใหม่ยังเป็นด่าง มอสไม่โต */
    if (m >= ms.ok && m <= ms.soggy) r.g += dt / 24 * RATE[r.kind] * ms.rate * (WOOD[r.kind] ? ms.wood : 1) * (S.spot === 'corner' ? Math.min(1, sp.grow * ms.shade) : sp.grow) * (1 - MOLD_SLOW * Math.min(1, (r.mold || 0) * 2)) * (1 - PATCH_SLOW * (r.patch || 0));
  }
}
/* การดูแลด้วยมือ */
export const soakWait = (r, now) => Math.max(0, (r.soakAt || 0) + SOAK_GAP * H - now) / H;   // ชม. ที่ต้องรอก่อนแช่ครั้งต่อไป
export function soak(r, now) { if (!(r.lime > 0) || soakWait(r, now) > 0) return false; r.lime = Math.max(0, Math.round((r.lime - 1 / LIME_SOAKS) * 1000) / 1000); r.soakAt = now; if (r.lime < .01) r.lime = 0; return true }   // แช่น้ำล้างด่าง (เปลี่ยนน้ำ 1 วัน)
export const clean = r => { if (!(r.mold > 0)) return false; r.mold = 0; return true };          // เขี่ยราออก (ถ้ายังปิดฝาชื้นจัด ราจะกลับมา)
export const trim = r => { if (!(r.patch > .05)) return false; r.g = Math.max(0, r.g - TRIM_COST * r.patch); r.patch = 0; return true };
export const setSpot = (S, k) => { if (!SPOTS[k]) return false; S.spot = k; return true };
/* ตามเวลาที่ผ่านไปตอนปิดเกม (สูงสุด 60 วัน) */
export function catchUp(S, now) {
  let left = Math.min((now - S.t) / H, 60 * 24);
  let t = S.t; while (left > 0) { const d = Math.min(1, left); t += d * H; step(S, d, t); left -= d }
  S.t = now;
}
/* หินประจำสัปดาห์: สัปดาห์แรกได้ทันที · ค้างรับได้สูงสุด 2 ก้อน */
export function inbox(S, now) {
  const weeks = Math.floor((now - S.start) / WEEK) + 1;
  if (weeks - S.got > MAX_INBOX) S.got = weeks - MAX_INBOX;
  return weeks - S.got;
}
export const nextGiftAt = S => S.start + (S.got) * WEEK;
const rnd = s => { s = Math.imul(s ^ 0x9e3779b9, 2654435761) >>> 0; return s / 4294967296 };
/* ของประจำสัปดาห์: ก้อนแรกหินแม่น้ำ · สลับหิน/วัสดุอื่น (วัสดุเริ่มสัปดาห์ที่ 2) · ขอนไม้/ไม้ลอยน้ำมาเมื่อมีตู้แล้ว */
export function nextKind(S) {
  const n = S.got; if (n === 0) return 'river';
  if (n % 2 === 0) return KINDS[Math.floor(rnd(S.start % 100000 + n * 31) * KINDS.length)];
  const pool = MATS.filter(k => S.tank || !TANK_ONLY[k]); return pool[Math.floor(rnd(S.start % 100000 + n * 53) * pool.length)];
}
export function takeRock(S, now, c = 'jar') {
  if (inbox(S, now) <= 0) return null;
  const n = S.got, kind = nextKind(S); if (!roomFor(S, c, kind)) return null;
  /* มอส: ก้อนแรก = มอสแผ่น · ต่อไปสุ่มจากชนิดที่ยังไม่เคยได้ (ครบ 5 ชนิดใน 5 สัปดาห์) · ครบแล้วสุ่มทุกชนิด */
  const had = S.had || (S.had = {}), fresh = SP_KEYS.filter(k => !had[k]), pool = fresh.length ? fresh : SP_KEYS;
  const sp = n === 0 ? 'hypnum' : pool[Math.floor(rnd(Math.floor(S.start / 1000) + n * 7919) * pool.length)];
  had[sp] = (had[sp] || 0) + 1; S.got++;
  const seed = 1 + Math.floor(rnd(S.start % 100000 + n * 97) * 9000), at = findSpot(S, kind, c) || [0, 0];
  return { id: S.nextId++, kind, sp, seed, g: 0, dryH: 0, dormant: false, wake: 0, slot: -1, at: now, mold: 0, patch: 0, x: at[0], z: at[1], rot: seed % 6, c, ...(CEMENT[kind] ? { lime: 1, soakAt: 0 } : {}) };
}
/* ย้ายก้อนที่เป็นพรมมอสแล้วไปชั้นโชว์ (ว่างที่ในโหลให้หินใหม่) */
export function shelve(S, id) { const i = S.rocks.findIndex(r => r.id === id); if (i < 0 || stageOf(S.rocks[i].g) < 5) return false; const r = S.rocks.splice(i, 1)[0]; S.shelf.push({ id: r.id, sp: r.sp, kind: r.kind, seed: r.seed, at: r.at }); return true }
/* v0.4 จัดวางเอง: หินอยู่ที่ x,z (บนผิวดิน) หมุน rot · FOOT = รัศมีฐานหิน+มอส (ตาม real.js KINDS (w+d)/2) · หินห้ามซ้อนกัน ห้ามทะลุกระจก */
export const FOOT = { river: .46, lava: .38, lime: .43, sand: .46, branch: .5, log: .55, drift: .55, slate: .43, pillar: .27, toro: .2, torii: .3, sekito: .18, hokora: .26, taiko: .62 }, JAR_R = 1.15, EDGE = .85;
export const footOf = r => FOOT[r.kind] || .46;
export const inside = (c, x, z, f) => c === 'tank' ? Math.abs(x) + f * EDGE <= CONT.tank.hw && Math.abs(z) + f * EDGE <= CONT.tank.hd : Math.hypot(x, z) + f * EDGE <= JAR_R;
/* ดึงจุดให้อยู่ในภาชนะ (ใช้ตอนลากชนกระจก) */
export function clampIn(c, x, z, f) { const e = f * EDGE; if (c === 'tank') return [Math.max(-CONT.tank.hw + e, Math.min(CONT.tank.hw - e, x)), Math.max(-CONT.tank.hd + e, Math.min(CONT.tank.hd - e, z))];
  const lim = JAR_R - e, d = Math.hypot(x, z); return d > lim ? [x * lim / d, z * lim / d] : [x, z] }
export function fits(S, x, z, kind, id = -1, c = 'jar') {
  const f = FOOT[kind] || .46; if (TANK_ONLY[kind] && c !== 'tank') return false; if (!inside(c, x, z, f)) return false;
  return S.rocks.every(o => o.id === id || cOf(o) !== c || Math.hypot(o.x - x, o.z - z) >= f + footOf(o));
}
/* หาที่ว่าง: ลองจุดแนะนำก่อน (วางได้ 4 ก้อนใหญ่) · ไม่ว่างก็หาจุดที่ห่างหินอื่นที่สุด · ไม่มีที่ = null */
const PREF = { jar: [[-.6, .25], [.6, -.25], [-.25, -.6], [.25, .6]], tank: [[-1.1, -.4], [0, -.45], [1.1, -.4], [-.6, .42], [.6, .42]] };   // ตู้วางหินใหญ่ได้ 5 ก้อน (สเปกข้อ 2)
export function findSpot(S, kind = 'river', c = 'jar') {
  for (const [x, z] of PREF[c]) if (fits(S, x, z, kind, -1, c)) return [x, z];
  let best = null, bs = -1; const others = rocksIn(S, c), X = c === 'tank' ? 1.7 : 1.1, Z = c === 'tank' ? .9 : 1.1;
  for (let x = -X; x <= X; x += .05) for (let z = -Z; z <= Z; z += .05) {
    if (!fits(S, x, z, kind, -1, c)) continue;
    const sc = Math.min(9, ...others.map(o => Math.hypot(o.x - x, o.z - z) - footOf(o))) - .1 * Math.hypot(x, z);
    if (sc > bs) { bs = sc; best = [Math.round(x * 100) / 100, Math.round(z * 100) / 100] }
  }
  return best;
}
export const roomFor = (S, c = 'jar', kind = 'river') => !!box(S, c) && !!findSpot(S, kind, c);   // วางหินก้อนใหม่ได้ไหม (คิดจากหินใหญ่สุด)
export function moveRock(S, id, x, z, rot) { const r = S.rocks.find(o => o.id === id); if (!r || !fits(S, x, z, r.kind, id, cOf(r))) return false; r.x = x; r.z = z; if (rot !== undefined) r.rot = rot; return true }
/* ย้ายหินข้ามภาชนะ (โหล ↔ ตู้) ไปที่ว่างอัตโนมัติ · ราติดไปด้วย */
export function moveTo(S, id, c) { const r = S.rocks.find(o => o.id === id); if (!r || cOf(r) === c || !box(S, c)) return false; const at = findSpot(S, r.kind, c); if (!at) return false; r.c = c; r.x = at[0]; r.z = at[1]; return true }
export function spray(S, sec, c = 'jar') { const B = box(S, c); if (!B || B.lid) return false; B.moist = Math.min(1, B.moist + SPRAY * sec); return true }

/* ---------- v0.8 มาริโมะ (สาหร่ายก้อนกลมในโหลน้ำ · สเปกข้อ 6.5 / 8) ----------
   น้ำสะอาด clean 1 → 0 ใน MARI_DIRTY วัน (หน้าร้อน มี.ค.–พ.ค. เร็วขึ้น ×MARI_SUMMER) · ต่ำกว่า MARI_DIRTY_AT = น้ำสกปรก → จุดน้ำตาลขึ้นเต็มใน MARI_BROWN_DIRTY ชม.
   แดดตรง (ริมหน้าต่างช่วงแดดแรง) → ซีด เต็มใน MARI_PALE ชม. + น้ำตาล เต็มใน MARI_BROWN_SUN ชม. · ไม่กลิ้ง → ก้นแบน เต็มใน MARI_FLAT วัน
   สภาพดี (น้ำสะอาด ไม่โดนแดด) → น้ำตาล/ซีดค่อย ๆ หายใน MARI_HEAL ชม. · ตัวเลขเวลาเป็นค่าประมาณของเกม */
export const MARI_DIRTY = 14, MARI_SUMMER = 1.5, MARI_DIRTY_AT = .3, MARI_BROWN_DIRTY = 96, MARI_BROWN_SUN = 40, MARI_PALE = 24, MARI_FLAT = 7, MARI_HEAL = 120, MARI_UNLOCK = 3;
export function unlockMari(S) { if (S.mari || (S.got || 0) < MARI_UNLOCK) return false; S.mari = { clean: 1, at: S.t, rolled: S.t, balls: [{ id: 1, r: .2, seed: 11, brown: 0, pale: 0, flat: 0 }, { id: 2, r: .14, seed: 23, brown: 0, pale: 0, flat: 0 }] }; return true }
export const summer = t => [2, 3, 4].includes(new Date(t).getMonth());
export function stepMari(S, dt, t) {
  const W = S.mari; if (!W) return;
  W.clean = Math.max(0, W.clean - dt / (MARI_DIRTY * 24) * (summer(t) ? MARI_SUMMER : 1));
  const sun = sunNow(S, t), dirty = W.clean < MARI_DIRTY_AT;
  for (const b of W.balls) {
    b.flat = Math.min(1, b.flat + dt / (MARI_FLAT * 24));
    if (sun) { b.pale = Math.min(1, b.pale + dt / MARI_PALE); b.brown = Math.min(1, b.brown + dt / MARI_BROWN_SUN) }
    if (dirty) b.brown = Math.min(1, b.brown + dt / MARI_BROWN_DIRTY);
    if (!sun && !dirty) { b.brown = Math.max(0, b.brown - dt / MARI_HEAL); b.pale = Math.max(0, b.pale - dt / MARI_HEAL) }
  }
}
export function changeWater(S, t) { if (!S.mari) return false; S.mari.clean = 1; S.mari.changed = t; return true }   // เปลี่ยนน้ำ + ล้างลูกเบา ๆ
export function roll(S, t) { if (!S.mari) return false; for (const b of S.mari.balls) b.flat = 0; S.mari.rolled = t; return true }
export const mariFloat = (S, t) => { const h = new Date(t).getHours(); return !!S.mari && S.spot !== 'corner' && h >= 11 && h < 16 && S.mari.clean > .6 };   // ลอยเพราะฟองจากสังเคราะห์แสง (ภาพเท่านั้น)
