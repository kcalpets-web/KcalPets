/* มอสบนหิน — กติกา (ไม่มีภาพ · ทดสอบด้วย node ได้) · ตัวเลขทั้งหมดอยู่ที่นี่ที่เดียว
   หน่วยเวลา: ชั่วโมง · ความชื้น 0..1 ของทั้งภาชนะ · การเติบโต g = "วันที่ได้โต" สะสม */
export const H = 3600000, DAY = 24 * H, WEEK = 7 * DAY;
export const VER = '0.2';
export const STAGES = ['สปอร์', 'มอสจิ๋ว', 'มอสแตกกอ', 'มอสแผ่', 'ก้านสปอร์', 'พรมมอส'];
export const STEPS = [0, 1, 3, 7, 14, 21];                     // วันที่ได้โต ที่ต้องสะสมถึงแต่ละขั้น
export const CONT = {
  jar: { name: 'โหลปิดฝา', slots: [[-.38, .12], [.45, -.15]], dryClosed: .009, dryOpen: .045 },   // ปิด: จาก 90% ลงถึง 35% ราว 2.5 วัน · เปิด: ราว 12 ชม.
};
export const KINDS = ['river', 'lava', 'lime', 'sand'];
export const RATE = { river: .9, lava: 1.15, lime: 1, sand: 1 };   // หินภูเขาไฟอุ้มน้ำ มอสเกาะง่าย · หินแม่น้ำเรียบ โตช้ากว่า
export const KIND_NAME = { river: 'หินแม่น้ำ', lava: 'หินภูเขาไฟ', lime: 'หินปูน', sand: 'หินทราย' };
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

export const newSave = now => ({ v: 1, start: now, t: now, cont: 'jar', lid: true, moist: .7, rocks: [], got: 0, nextId: 1, seen: {}, spot: 'mid', stale: 0 });
export const fixSave = S => { S.spot ??= 'mid'; S.stale ??= 0; for (const r of S.rocks) { r.mold ??= 0; r.patch ??= 0 } return S };
export const stageOf = g => { let s = 0; STEPS.forEach((d, i) => { if (g >= d) s = i }); return s };
export const fracOf = g => { const s = stageOf(g); return s >= 5 ? 1 : (g - STEPS[s]) / (STEPS[s + 1] - STEPS[s]) };

/* อาการของหิน 1 ก้อน: fresh thirsty wilt dormant waking soggy */
export function condOf(r, m) {
  if (r.dormant) return m >= M.ok ? 'waking' : 'dormant';
  if (m > M.soggy) return 'soggy';
  if (m < M.thirsty) return 'wilt';
  if (m < M.ok) return 'thirsty';
  return 'fresh';
}
export const COND_NAME = { fresh: 'สดชื่น', thirsty: 'เริ่มหิวน้ำ', wilt: 'เริ่มเหี่ยว', dormant: 'หลับ (แห้ง)', waking: 'กำลังตื่น', soggy: 'แฉะเกินไป' };

export const sunNow = (S, t) => { const h = new Date(t).getHours(); return SPOTS[S.spot].sun && h >= SUN_H[0] && h < SUN_H[1] };
/* เดินเวลา dt ชั่วโมง (เรียกทีละไม่เกิน 1 ชม.) · t = เวลาเครื่อง ms (ใช้ดูแดด) */
export function step(S, dt, t = Date.now()) {
  const c = CONT[S.cont], sp = SPOTS[S.spot || 'mid'];
  S.moist = Math.max(0, S.moist - (S.lid ? c.dryClosed : c.dryOpen) * sp.dry * dt);
  const m = S.moist, sun = sunNow(S, t);
  S.stale = S.lid && m > STALE_M ? (S.stale || 0) + dt : S.lid ? Math.max(0, (S.stale || 0) - dt) : 0;
  for (const r of S.rocks) {
    if (S.stale >= STALE_H) r.mold = Math.min(1, (r.mold || 0) + dt / MOLD_UP);
    else if (!S.lid && m < MOLD_DRY) r.mold = Math.max(0, (r.mold || 0) - dt / MOLD_FADE);
    if (sun && m < SUN_BURN_M && !r.dormant) r.patch = Math.min(1, (r.patch || 0) + dt / BURN_SUN);
    if (m >= M.dry) { if (m < M.thirsty && !r.dormant) r.patch = Math.min(1, (r.patch || 0) + dt / BURN_WILT) }
    if (m < M.dry) { r.dryH = (r.dryH || 0) + dt; if (r.dryH >= DORMANT_AFTER && !r.dormant) { r.dormant = true; r.wake = WAKE } }
    else if (m >= M.thirsty) r.dryH = 0;
    if (r.dormant) { if (m >= M.ok) { r.wake -= dt; if (r.wake <= 0) { r.dormant = false; r.wake = 0 } } continue }
    if (m >= M.ok && m <= M.soggy) r.g += dt / 24 * RATE[r.kind] * sp.grow * (1 - MOLD_SLOW * Math.min(1, (r.mold || 0) * 2)) * (1 - PATCH_SLOW * (r.patch || 0));
  }
}
/* การดูแลด้วยมือ */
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
export function takeRock(S, now) {
  if (inbox(S, now) <= 0) return null;
  const n = S.got, kind = n === 0 ? 'river' : KINDS[Math.floor(rnd(S.start % 100000 + n * 31) * KINDS.length)];
  S.got++;
  return { id: S.nextId++, kind, seed: 1 + Math.floor(rnd(S.start % 100000 + n * 97) * 9000), g: 0, dryH: 0, dormant: false, wake: 0, slot: -1, at: now, mold: 0, patch: 0 };
}
export const freeSlots = S => CONT[S.cont].slots.map((_, i) => i).filter(i => !S.rocks.some(r => r.slot === i));
export function spray(S, sec) { if (S.lid) return false; S.moist = Math.min(1, S.moist + SPRAY * sec); return true }
