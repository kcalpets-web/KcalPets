// node realworld/tools/rules-test.mjs
import * as R from '../src/rules.js';
let bad = 0; const ok = (c, m) => { console.log(c ? 'ผ่าน ' : 'ตก  ', m); if (!c) bad++; };
let sd = 9; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
for (const id of ['h1', 'h2', 'h3']) { const st = { fair: [0, 0], greedy: [0, 0], first: 0 }; const N = 4000;
  for (let i = 0; i < N; i++) { const S = R.newSave('hunter'); let d = R.openDeal(S, id, rnd), x = R.JOBS[id].open * 1.8; while (!d.over) { R.ask(d, x); x = Math.max(d.offer, x * .85); } if (d.over === 'deal') { st.fair[0]++; st.fair[1] += d.pay; if (d.pay > d.max) throw 'เกินงบ'; }
    d = R.openDeal(S, id, rnd); while (!d.over) R.ask(d, R.JOBS[id].open * 4); if (d.over === 'deal') st.greedy[0]++; }
  const avg = st.fair[1] / st.fair[0]; ok(st.fair[0] / N > .8 && avg > R.JOBS[id].open * 1.15, `${id} ต่อรองพอดี: ได้งาน ${Math.round(st.fair[0] / N * 100)}% เฉลี่ย ${Math.round(avg)} (เปิด ${R.JOBS[id].open})`); ok(st.greedy[0] === 0, `${id} เรียก 4 เท่าไม่ยอมลด: ถูกปฏิเสธทุกครั้ง`); }
{ const S = R.newSave('hunter'), d = R.openDeal(S, 'h1', rnd); R.ask(d, 120); ok(d.over === 'deal' && d.pay === 120, 'รับราคาแรกได้ทันที'); R.settle(S, d); ok(R.active(S).id === 'h1', 'มีงานค้าง 1 งาน'); S.jobs.h1.s = 'got'; const c = S.coins; ok(R.finish(S) === 120 && S.coins === c + 120, 'ส่งของได้เงินตามตกลง');
  R.refuse(S, 'h2'); ok(R.state(S, 'h2') === 'lost', 'งานที่ปฏิเสธหายไป'); S.play += 300; ok(R.state(S, 'h2') === 'new', 'แล้วกลับมาหลัง 4 นาที'); S.jobs.h2 = { s: 'active', pay: 400 }; const k = S.kind; R.leaveItem(S); ok(S.kind === k + 2 && R.state(S, 'h2') === 'done', 'วางแจกันไว้ที่เดิมได้'); ok(!R.active(S), 'ไม่มีงานค้าง'); }
{ const S = R.newSave('explorer'), good = { off: .1, size: .6, seen: 1, id: 'pool', time: 'evening' }; ok(R.stars(R.scorePhoto(good)) === 5, 'ภาพดี = 5 ดาว'); ok(R.scorePhoto({ ...good, off: .9, size: .05 }) < 58, 'ภาพไกล/เอียง ไม่ถึง 3 ดาว'); ok(R.scorePhoto({ ...good, seen: .1 }) === 0, 'ถูกบังไม่นับ'); ok(R.scorePhoto({ off: 0, seen: 1, ambient: 1, id: 'fly', time: 'night', rain: 1 }) === 0, 'หิ่งห้อยไม่ออกตอนฝน');
  R.takeJob(S, 'e1'); S.photos.push({ id: 'pool', sc: 90, time: 'noon' }); ok(R.submit(S) === 0, 'ผิดเวลา ส่งไม่ได้'); S.photos.push({ id: 'pool', sc: 90, time: 'evening' }); ok(R.submit(S) === 338 && S.photos.length === 1, 'ส่งภาพถูก ได้โบนัส 5 ดาว');
  let p = []; for (let i = 0; i < 4; i++) { S.photos.unshift({ id: 'log', sc: 90, time: 'noon' }); p.push(R.sell(S, 0)); } ok(p[0] > p[1] && p[1] > p[3], 'ขายซ้ำราคาตก ' + p); S.coins = 200; ok(R.buy(S, 'lens') && !R.buy(S, 'detector') && !R.buy(S, 'boots'), 'ซื้ออุปกรณ์ตามอาชีพและเงิน'); }
process.exitCode = bad ? 1 : 0;
