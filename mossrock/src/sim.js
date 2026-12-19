/* มอสบนหิน — กติกา (ไม่มีภาพ · ทดสอบด้วย node ได้) · ตัวเลขทั้งหมดอยู่ที่นี่ที่เดียว
   หน่วยเวลา: ชั่วโมง · ความชื้น 0..1 ของทั้งภาชนะ · การเติบโต g = "วันที่ได้โต" สะสม */
export const H = 3600000, DAY = 24 * H, WEEK = 7 * DAY;
export const VER = '0.1';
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

export const newSave = now => ({ v: 1, start: now, t: now, cont: 'jar', lid: true, moist: .7, rocks: [], got: 0, nextId: 1, seen: {} });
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

/* เดินเวลา dt ชั่วโมง (เรียกทีละไม่เกิน 1 ชม.) */
export function step(S, dt) {
  const c = CONT[S.cont];
  S.moist = Math.max(0, S.moist - (S.lid ? c.dryClosed : c.dryOpen) * dt);
  const m = S.moist;
  for (const r of S.rocks) {
    if (m < M.dry) { r.dryH = (r.dryH || 0) + dt; if (r.dryH >= DORMANT_AFTER && !r.dormant) { r.dormant = true; r.wake = WAKE } }
    else if (m >= M.thirsty) r.dryH = 0;
    if (r.dormant) { if (m >= M.ok) { r.wake -= dt; if (r.wake <= 0) { r.dormant = false; r.wake = 0 } } continue }
    if (m >= M.ok && m <= M.soggy) r.g += dt / 24 * RATE[r.kind];
  }
}
/* ตามเวลาที่ผ่านไปตอนปิดเกม (สูงสุด 60 วัน) */
export function catchUp(S, now) {
  let left = Math.min((now - S.t) / H, 60 * 24);
  while (left > 0) { const d = Math.min(1, left); step(S, d); left -= d }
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
  return { id: S.nextId++, kind, seed: 1 + Math.floor(rnd(S.start % 100000 + n * 97) * 9000), g: 0, dryH: 0, dormant: false, wake: 0, slot: -1, at: now };
}
export const freeSlots = S => CONT[S.cont].slots.map((_, i) => i).filter(i => !S.rocks.some(r => r.slot === i));
export function spray(S, sec) { if (S.lid) return false; S.moist = Math.min(1, S.moist + SPRAY * sec); return true }
