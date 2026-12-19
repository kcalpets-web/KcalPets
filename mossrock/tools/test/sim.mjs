// ทดสอบกติกา: node mossrock/tools/test/sim.mjs
import * as G from '../../src/sim.js';
const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1 } else console.log('ok  ', m) };
const t0 = Date.UTC(2026, 11, 19), S = G.newSave(t0);
ok(G.inbox(S, t0) === 1, 'สัปดาห์แรกได้หิน 1 ก้อน');
const r = G.takeRock(S, t0); r.slot = 0; S.rocks.push(r);
ok(r.kind === 'river' && G.inbox(S, t0) === 0, 'ก้อนแรกเป็นหินแม่น้ำ แล้วไม่มีค้าง');
ok(G.inbox(S, t0 + 8 * G.DAY) === 1, 'สัปดาห์ที่ 2 ได้อีก 1');
ok(G.inbox(S, t0 + 60 * G.DAY) === 2, 'หายไปนาน ค้างได้สูงสุด 2');
// ปิดฝา ไม่พ่น: กี่ชั่วโมงถึงหิวน้ำ
const A = G.newSave(t0); A.moist = .9; let h = 0; while (A.moist >= G.M.ok) { G.step(A, 1); h++ }
ok(h > 48 && h < 72, `โหลปิด 90% → หิวน้ำใน ${h} ชม. (2–3 วัน)`);
const B = G.newSave(t0); B.lid = false; B.moist = .9; h = 0; while (B.moist >= G.M.ok) { G.step(B, 1); h++ }
ok(h > 8 && h < 16, `เปิดฝา 90% → หิวน้ำใน ${h} ชม.`);
ok(!G.spray(A, 1), 'ปิดฝาพ่นไม่ได้');
// เลี้ยงดี: พ่นเมื่อลงถึง 40% ทุกครั้ง · กี่วันถึงพรมมอส
const C = G.newSave(t0), rr = { id: 1, kind: 'river', g: 0, dryH: 0, dormant: false, wake: 0, slot: 0 }; C.rocks.push(rr); C.moist = .8;
let days = 0; for (let i = 0; i < 24 * 60 && G.stageOf(rr.g) < 5; i++) { if (C.moist < .4) { C.lid = false; G.spray(C, 3); C.lid = true } G.step(C, 1); days = i / 24 }
ok(days > 20 && days < 30, `ดูแลดี หินแม่น้ำถึงพรมมอสใน ${days.toFixed(1)} วัน`);
// ทิ้งไว้ 7 วัน → หลับ · พ่นแล้วตื่นใน 12 ชม. · ไม่เสียขั้น
const D = G.newSave(t0), q = { id: 1, kind: 'lava', g: 8, dryH: 0, dormant: false, wake: 0, slot: 0 }; D.rocks.push(q); D.moist = .5;
D.t = t0; G.catchUp(D, t0 + 7 * G.DAY);
ok(q.dormant && G.condOf(q, D.moist) === 'dormant', 'ทิ้ง 7 วัน → หลับ');
ok(G.stageOf(q.g) === 3, 'หลับแล้วยังอยู่ขั้นเดิม');
D.lid = false; G.spray(D, 4); D.lid = true; let w = 0; while (q.dormant && w < 48) { G.step(D, 1); w++ }
ok(w >= 11 && w <= 13, `พ่นแล้วตื่นใน ${w} ชม.`);
