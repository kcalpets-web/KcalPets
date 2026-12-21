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
// v0.2 รา · ที่วาง · ปื้นเหลือง
const mk = (S, g = 8) => { const x = { id: 1, kind: 'river', g, dryH: 0, dormant: false, wake: 0, slot: 0, mold: 0, patch: 0 }; S.rocks.push(x); return x };
{ const S = G.newSave(t0), x = mk(S); S.moist = 1; let h = 0; for (; h < 24 * 4 && !(x.mold > 0); h++) G.step(S, 1, t0 + h * G.H);
  ok(!(x.mold > 0), 'พ่นเต็มแล้วปิดฝา 1 ครั้ง ไม่ขึ้นรา'); }
{ const S = G.newSave(t0), x = mk(S); let h = 0; for (; h < 24 * 6 && !(x.mold > 0); h++) { if (S.moist < .8) S.moist = 1; G.step(S, 1, t0 + h * G.H) }
  ok(h > 24 && h < 48, `พ่นทุกครั้งที่ลงต่ำกว่า 80% ปิดฝาตลอด → ราขึ้นใน ${h} ชม.`);
  for (let k = 0; k < 24; k++) G.step(S, 1, t0 + (h + k) * G.H); const full = x.mold;
  S.lid = false; let f = 0; while (x.mold > 0 && f < 48) { G.step(S, 1, t0 + (h + 24 + f) * G.H); f++ }
  ok(full > .9 && f > 6 && f < 24, `เปิดฝาระบาย ราหายใน ${f} ชม.`);
  x.mold = .5; ok(G.clean(x) && x.mold === 0, 'เขี่ยราออกได้'); }
const grow = (spot, low = .45) => { const S = G.newSave(t0), x = mk(S, 0); S.spot = spot; S.moist = .7; for (let h = 0; h < 24 * 10; h++) { if (S.moist < low) S.moist = .7; G.step(S, 1, t0 + h * G.H) } return x };
{ const a = grow('mid'), b = grow('corner'), c = grow('window', .55), d = grow('window');
  ok(b.g < a.g * .6, `มุมห้องโตช้ากว่า (${b.g.toFixed(1)} vs ${a.g.toFixed(1)} วัน)`);
  ok(c.g > a.g && c.patch < .1, `ริมหน้าต่าง ชื้นพอ: โตเร็วกว่าและไม่ไหม้ (${c.g.toFixed(1)} · ปื้น ${c.patch.toFixed(2)})`);
  ok(d.patch > .5, `ริมหน้าต่าง ปล่อยให้ลงถึง 45% ก่อนพ่น → มีปื้น ${d.patch.toFixed(2)}`); }
{ const S = G.newSave(t0), x = mk(S, 10); S.spot = 'window'; S.moist = .4; const noon = new Date(2026, 11, 19, 10).getTime();
  for (let h = 0; h < 5; h++) G.step(S, 1, noon + h * G.H);
  ok(x.patch > .5, `ริมหน้าต่างแดดเที่ยง ชื้นน้อย → ปื้นเหลือง ${x.patch.toFixed(2)}`);
  const g0 = x.g; ok(G.trim(x) && x.patch === 0 && x.g < g0, `เล็มแล้วปื้นหาย เสียการโต ${(g0 - x.g).toFixed(1)} วัน`); }
{ const S = G.newSave(t0), x = mk(S, 10); S.spot = 'mid'; S.moist = .4; const noon = new Date(2026, 11, 19, 10).getTime();
  for (let h = 0; h < 5; h++) G.step(S, 1, noon + h * G.H); ok(x.patch === 0, 'วางห่างหน้าต่าง ไม่ไหม้'); }
// v0.3 ชนิดมอส
{ const S = G.newSave(t0); const got = []; for (let w = 0; w < 12; w++) { const r = G.takeRock(S, t0 + w * G.WEEK + G.H); got.push(r.sp) }
  ok(got[0] === 'hypnum' && new Set(got).size >= 4, `หินประจำสัปดาห์ได้มอสหลายชนิด: ${new Set(got).size} ชนิดใน 12 ก้อน · ก้อนแรก ${got[0]}`); }
{ const old = G.fixSave({ ...G.newSave(t0), rocks: [{ id: 1, kind: 'river', g: 3, slot: 0 }] }); ok(old.rocks[0].sp === 'hypnum' && old.had.hypnum, 'เซฟเก่า: หินเดิมเป็นมอสแผ่น'); }
const growSp = (sp, spot = 'mid', low = .45) => { const S = G.newSave(t0), x = mk(S, 0); x.sp = sp; S.spot = spot; S.moist = .7; for (let h = 0; h < 24 * 10; h++) { if (S.moist < low) S.moist = .7; G.step(S, 1, t0 + h * G.H) } return x };
{ const a = growSp('thuidium', 'corner'), b = growSp('hypnum', 'corner'); ok(a.g > b.g * 1.4, `มุมห้อง: มอสเฟิร์นโตดีกว่ามอสแผ่น (${a.g.toFixed(1)} vs ${b.g.toFixed(1)})`); }
{ const a = growSp('polytrichum', 'window'), b = growSp('thuidium', 'window'); ok(a.patch < b.patch, `ริมหน้าต่าง: มอสขนสนไหม้น้อยกว่ามอสเฟิร์น (${a.patch.toFixed(2)} vs ${b.patch.toFixed(2)})`); }
{ const r = { sp: 'leucobryum', dormant: false }; ok(G.condOf(r, .9) === 'soggy' && G.condOf({ sp: 'hypnum' }, .9) === 'fresh', 'มอสหมอนแฉะง่ายกว่า (ชื้น 90%)'); }
{ const r = { sp: 'thuidium', dormant: false }; ok(G.condOf(r, .4) === 'thirsty' && G.condOf({ sp: 'hypnum' }, .4) === 'fresh', 'มอสเฟิร์นหิวน้ำเร็วกว่า (ชื้น 40%)'); }
{ const moldAt = sp => { const S = G.newSave(t0), x = mk(S); x.sp = sp; let h = 0; for (; h < 24 * 6 && !(x.mold > .5); h++) { if (S.moist < .8) S.moist = 1; G.step(S, 1, t0 + h * G.H) } return h };
  ok(moldAt('dicranum') < moldAt('hypnum'), `มอสหวีลมราขึ้นเร็วกว่า (${moldAt('dicranum')} vs ${moldAt('hypnum')} ชม. ถึงครึ่ง)`); }
// v0.4 จัดวางเอง
{ const S = G.newSave(t0); let n = 0; for (let w = 0; w < 10; w++) { if (!G.roomFor(S)) break; const r = G.takeRock(S, t0 + w * G.WEEK + G.H); if (!r) break; S.rocks.push(r); n++ }
  ok(n >= 3 && n <= 5, `โหลใส่หินได้ ${n} ก้อนจนเต็ม`);
  const a = S.rocks[0], b = S.rocks[1]; ok(!G.moveRock(S, a.id, b.x, b.z), 'วางทับหินอื่นไม่ได้'); ok(!G.moveRock(S, a.id, 1.1, 0), 'วางทะลุกระจกไม่ได้');
  ok(S.rocks.every((r, i) => S.rocks.every((o, j) => i === j || Math.hypot(r.x - o.x, r.z - o.z) >= G.footOf(r) + G.footOf(o) - 1e-9)), 'หินที่ได้ไม่ซ้อนกัน'); }
{ const S = G.newSave(t0), r = G.takeRock(S, t0); S.rocks.push(r); ok(G.moveRock(S, r.id, .3, -.2, 2) && r.x === .3 && r.rot === 2, 'ย้ายและหมุนหินได้'); }
{ const old = G.fixSave({ ...G.newSave(t0), rocks: [{ id: 1, kind: 'river', g: 3, slot: 1, seed: 8 }] }); ok(old.rocks[0].x === .45 && old.rocks[0].z === -.15 && old.rocks[0].rot === 2, 'เซฟเก่า: หินอยู่ตำแหน่งเดิม'); }
// v0.5 ตู้กระจก
{ const S = G.newSave(t0), r = G.takeRock(S, t0); S.rocks.push(r); ok(!G.unlockTank(S) && !S.tank && !G.roomFor(S, 'tank'), 'ยังไม่มีตู้จนกว่าจะมีหินโตเต็ม');
  r.g = 21; ok(G.unlockTank(S) && S.tank && !G.unlockTank(S), 'หินโตเต็มก้อนแรก → ปลดล็อกตู้ (ครั้งเดียว)');
  let n = 0; for (let w = 1; w < 12; w++) { if (!G.roomFor(S, 'tank')) break; const x = G.takeRock(S, t0 + w * G.WEEK + G.H, 'tank'); if (!x) break; S.rocks.push(x); n++ }
  ok(n >= 5, `ตู้ใส่หินได้ ${n} ก้อน`); const T = G.rocksIn(S, 'tank');
  ok(T.every(a => G.inside('tank', a.x, a.z, G.footOf(a)) && T.every(b => a === b || Math.hypot(a.x - b.x, a.z - b.z) >= G.footOf(a) + G.footOf(b) - 1e-9)), 'หินในตู้ไม่ซ้อน ไม่ทะลุกระจก');
  ok(!G.moveRock(S, T[0].id, 1.7, 0), 'ตู้: วางทะลุกระจกข้างไม่ได้');
  ok(G.rocksIn(S, 'jar').length === 1 && r.x !== undefined, 'หินในโหลไม่ชนกับหินในตู้'); }
{ const S = G.newSave(t0); S.tank = { moist: .9, lid: true, stale: 0 }; S.moist = .9; for (let h = 0; h < 24; h++) G.step(S, 1, t0 + h * G.H);
  ok(S.tank.moist < S.moist, `ตู้ฝาเลื่อนแห้งเร็วกว่าโหลปิดจุก (${Math.round(S.tank.moist * 100)}% vs ${Math.round(S.moist * 100)}% ใน 1 วัน)`);
  S.tank.lid = false; ok(G.spray(S, 1, 'tank') && !G.spray(S, 1, 'jar'), 'พ่นตู้ได้เมื่อเลื่อนฝาเปิด · โหลปิดอยู่พ่นไม่ได้'); }
{ const S = G.newSave(t0), a = G.takeRock(S, t0); S.rocks.push(a); ok(!G.moveTo(S, a.id, 'tank'), 'ยังไม่มีตู้ ย้ายไปไม่ได้'); S.tank = { moist: .3, lid: true, stale: 0 };
  ok(G.moveTo(S, a.id, 'tank') && a.c === 'tank' && G.moistOf(S, a) === .3, 'ย้ายหินจากโหลไปตู้ได้ ใช้ความชื้นของตู้'); }
{ const old = G.fixSave({ ...G.newSave(t0), tank: undefined, rocks: [{ id: 1, kind: 'river', g: 3, x: .1, z: 0, rot: 1, seed: 2 }] }); ok(old.tank === null && old.rocks[0].c === 'jar', 'เซฟเก่า: หินอยู่ในโหล ยังไม่มีตู้'); }
// v0.6 วัสดุอื่น
{ const S = G.newSave(t0), ks = []; for (let w = 0; w < 8; w++) { S.got = w; ks.push(G.nextKind(S)) }
  ok(ks[0] === 'river' && ks.filter((k, i) => i % 2 === 1).every(k => G.MATS.includes(k) && !G.TANK_ONLY[k]) && ks.filter((k, i) => i && i % 2 === 0).every(G.isRock), `ของประจำสัปดาห์สลับหิน/วัสดุ: ${ks.join(' ')}`);
  S.tank = { moist: .7, lid: true, stale: 0 }; const all = new Set(); for (let w = 1; w < 80; w += 2) { S.got = w; all.add(G.nextKind(S)) } ok(all.has('log') || all.has('drift'), 'มีตู้แล้ว ได้ขอนไม้/ไม้ลอยน้ำได้'); }
{ const S = G.newSave(t0); S.tank = { moist: .7, lid: true, stale: 0 }; ok(!G.fits(S, 0, 0, 'log', -1, 'jar') && G.fits(S, 0, 0, 'log', -1, 'tank'), 'ขอนไม้ใส่โหลไม่ได้ ใส่ตู้ได้'); }
const growOn = (kind, sp) => { const S = G.newSave(t0), x = mk(S, 0); x.kind = kind; x.sp = sp; x.at = t0 - 30 * G.DAY; S.moist = .7; for (let h = 0; h < 24 * 10; h++) { if (S.moist < .45) S.moist = .7; G.step(S, 1, t0 + h * G.H) } return x.g };
ok(growOn('log', 'hypnum') > growOn('lava', 'hypnum'), 'มอสแผ่นบนขอนไม้โตเร็วกว่าบนหิน (log moss)');
ok(growOn('log', 'polytrichum') < growOn('lava', 'polytrichum') * .7, 'มอสขนสนบนไม้โตช้า (มอสดิน)');
{ const mold = (kind, age) => { const S = G.newSave(t0), x = mk(S, 0); x.kind = kind; x.at = t0 - age * G.DAY; S.moist = .7; for (let h = 0; h < 24 * 3; h++) { if (S.moist < .65) S.moist = .7; G.step(S, 1, t0 + h * G.H) } return x.mold };
  ok(mold('branch', 0) > .5 && mold('river', 0) === 0, `ไม้ใหม่ขึ้นราขาวแม้ไม่อับ (${mold('branch', 0).toFixed(2)}) · หินไม่ขึ้น`);
  ok(mold('branch', 20) === 0, 'ไม้เกิน 2 สัปดาห์ ไม่ขึ้นราง่ายแล้ว'); }
{ const S = G.newSave(t0), x = mk(S, 0); x.kind = 'log'; x.at = t0; S.moist = .7; for (let h = 0; h < 24 * 17; h++) { if (S.moist < .65) S.moist = .7; G.step(S, 1, t0 + h * G.H) } ok(x.mold === 0, 'ราจากไม้ใหม่หายเองหลัง 2 สัปดาห์ (ไม่อับ)'); }
// v0.7 ปูนปั้น
{ const S = G.newSave(t0); S.got = 1; let k = null; for (let i = 0; i < 400 && !G.CEMENT[k]; i++) { S.start = t0 + i * 977; k = G.nextKind(S) } ok(G.CEMENT[k], 'ของประจำสัปดาห์มีปูนปั้นได้: ' + k);
  S.got = 1; const r = G.takeRock(S, S.start + G.WEEK + G.H, 'jar'); S.rocks.push(r); ok(r.lime === 1, 'ปูนปั้นมาเป็นปูนใหม่ (ด่าง)');
  S.moist = .7; for (let h = 0; h < 48; h++) { if (S.moist < .5) S.moist = .7; G.step(S, 1, t0 + h * G.H) } ok(r.g === 0, 'ปูนใหม่ มอสไม่โต');
  let T = t0 + 48 * G.H; ok(G.soak(r, T) && !G.soak(r, T + 5 * G.H), 'แช่น้ำได้วันละครั้ง');
  for (let d = 1; d <= 3; d++) ok(G.soak(r, T + d * 21 * G.H), 'แช่ครั้งที่ ' + (d + 1)); ok(r.lime === 0 && !G.soak(r, T + 200 * G.H), 'แช่ครบ 4 ครั้ง ด่างหมด');
  for (let h = 0; h < 48; h++) { if (S.moist < .5) S.moist = .7; G.step(S, 1, T + 100 * G.H + h * G.H) } ok(r.g > 0, 'ล้างด่างแล้ว มอสเริ่มโต'); }
{ const S = G.newSave(t0); S.tank = { moist: .7, lid: true, stale: 0 }; ok(!G.fits(S, 0, 0, 'taiko', -1, 'jar') && G.fits(S, 0, 0, 'taiko', -1, 'tank'), 'สะพานโค้งใส่ได้แค่ในตู้'); }
// v0.8 มาริโมะ
{ const S = G.newSave(t0); S.got = 2; ok(!G.unlockMari(S) && !S.mari, 'ยังไม่ได้มาริโมะก่อนได้ของ 3 ชิ้น'); S.got = 3; ok(G.unlockMari(S) && S.mari.balls.length === 2, 'ได้ของครบ 3 ชิ้น → ได้โหลมาริโมะ 2 ลูก');
  const T = new Date(2026, 9, 1, 20).getTime(); for (let h = 0; h < 24 * 9; h++) G.step(S, 1, T + h * G.H);
  ok(S.mari.clean < .4 && S.mari.clean > 0 && S.mari.balls[0].brown === 0, `9 วันไม่เปลี่ยนน้ำ: น้ำสะอาด ${Math.round(S.mari.clean * 100)}% ยังไม่น้ำตาล`);
  ok(S.mari.balls[0].flat === 1, 'ไม่กลิ้ง 9 วัน → ก้นแบน'); G.roll(S, T); ok(S.mari.balls.every(b => b.flat === 0), 'กลิ้งแล้วกลมคืน');
  for (let h = 0; h < 24 * 6; h++) G.step(S, 1, T + (240 + h) * G.H); ok(S.mari.balls[0].brown > .5, `น้ำสกปรกนาน → จุดน้ำตาล ${S.mari.balls[0].brown.toFixed(2)}`);
  G.changeWater(S, T); const b0 = S.mari.balls[0].brown; for (let h = 0; h < 48; h++) G.step(S, 1, T + (400 + h) * G.H); ok(S.mari.clean > .8 && S.mari.balls[0].brown < b0, 'เปลี่ยนน้ำแล้ว จุดน้ำตาลค่อย ๆ จาง'); }
{ const S = G.newSave(t0); S.got = 3; G.unlockMari(S); S.spot = 'window'; const noon = new Date(2026, 9, 1, 10).getTime(); for (let h = 0; h < 5; h++) G.step(S, 1, noon + h * G.H);
  ok(S.mari.balls[0].pale > .15 && S.mari.balls[0].brown > .1, `แดดตรงริมหน้าต่าง → ซีด ${S.mari.balls[0].pale.toFixed(2)} น้ำตาล ${S.mari.balls[0].brown.toFixed(2)}`); }
{ const a = G.newSave(t0), b = G.newSave(t0); a.got = b.got = 3; G.unlockMari(a); G.unlockMari(b); const apr = new Date(2026, 3, 1).getTime(), oct = new Date(2026, 9, 1).getTime();
  for (let h = 0; h < 24 * 5; h++) { G.step(a, 1, apr + h * G.H); G.step(b, 1, oct + h * G.H) } ok(a.mari.clean < b.mari.clean, 'หน้าร้อนน้ำสกปรกเร็วกว่า'); }
{ const old = G.fixSave({ ...G.newSave(t0), mari: undefined }); ok(old.mari === null, 'เซฟเก่า: ยังไม่มีมาริโมะ'); }
