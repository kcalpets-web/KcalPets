// กติกาล้วน (ไม่มีภาพ): อาชีพ งาน การต่อรอง การให้คะแนนภาพ เซฟ — ทดสอบด้วย tools/rules-test.mjs
export const ROLES = {
  hunter: { n: 'นักล่าสมบัติ', d: 'รับจ้างหาของ ต่อรองค่าจ้างเอง ไม่มีใครบอกว่ายากแค่ไหน' },
  explorer: { n: 'นักสำรวจ', d: 'ถ่ายภาพหุบเขาไปขาย และดูแลสิ่งที่ควรอยู่ที่เดิม' } };
export const JOBS = {
  h1: { role: 'hunter', who: 'ยายคำ', t: 'หีบของตา', open: 120, max: [190, 260], patience: 4, kindly: true, area: 'log', item: 'chest', itemN: 'หีบไม้เก่า',
    letter: 'ตาแกจากไปสิบปีแล้ว ก่อนไปแกบอกว่าฝังหีบไว้ “ใกล้ไม้ใหญ่ที่ล้มข้ามน้ำ” ยายเดินไม่ไหวแล้ว ช่วยไปเอามาให้ทีเถอะ', hint: 'หาแถวขอนไม้ที่ล้มข้ามลำธาร',
    done: 'ข้างในมีแต่รูปถ่ายกับจดหมาย แต่ยายคำยิ้มทั้งน้ำตา', say: { hi: 'โอ๊ย ยายไม่มีมากขนาดนั้นหรอกลูก', mid: 'สูงไปนิดนะ ลดให้ยายหน่อยได้ไหม', near: 'เกือบได้แล้ว ขยับลงอีกนิดเถอะ', deal: 'ตกลงจ้ะ ฝากด้วยนะ', walk: 'ไม่เป็นไรลูก ยายจะลองถามคนอื่นดู' } },
  h2: { role: 'hunter', who: 'คุณวิชัย นายหน้าของเก่า', t: 'แจกันในสวนหิน', open: 260, max: [420, 620], patience: 3, area: 'rocks', item: 'vase', itemN: 'แจกันโบราณ', choice: true,
    letter: 'มีแจกันอยู่ในสวนหินมอส เจ้าของคนก่อนไม่ต้องการมันแล้ว เอามาให้ผม ไม่ต้องถามมาก', hint: 'หาในสวนหินมอส ทางขวาของลำธาร',
    done: 'คุณวิชัยห่อแจกันอย่างรวดเร็ว แล้วบอกให้ลืมเรื่องนี้ไป', say: { hi: 'คุณล้อผมเล่นใช่ไหม', mid: 'ราคานั้นผมจ้างคนอื่นได้สองคน', near: 'ใกล้แล้ว แต่ยังไม่ใช่', deal: 'ตกลง แล้วอย่าให้ใครเห็น', walk: 'งั้นเราไม่มีอะไรต้องคุยกันแล้ว' } },
  h3: { role: 'hunter', who: 'จดหมายไม่ลงชื่อ', t: 'ผู้เฝ้าสระ', open: 180, max: [330, 480], patience: 3, item: 'cat', itemN: 'แมวหินเรืองแสง', night: true,
    letter: 'ริมสระมีบางอย่างเฝ้าอยู่ กลางวันคุณจะเดินผ่านมันไป มันตื่นเมื่อคุณควรหลับ', hint: 'หาริมสระในป่า ตอนกลางคืน',
    done: 'วันรุ่งขึ้นไม่มีใครมารับแมวหิน แต่ซองเงินวางอยู่บนโต๊ะแล้ว', say: { hi: '(ตัวหนังสือบนกระดาษค่อย ๆ จางลง)', mid: '“มากเกินกว่าที่มันมีค่า”', near: '“อีกนิดเดียว”', deal: '“ตกลง ไปตอนกลางคืน”', walk: '(กระดาษว่างเปล่า ไม่มีคำตอบอีกเลย)' } },
  e1: { role: 'explorer', who: 'นิตยสารป่าเหนือ', t: 'ปกฉบับหน้า', pay: 260, area: 'pool', want: { id: 'pool', time: ['evening'], stars: 3 }, letter: 'เราอยากได้ภาพสระในป่าตอนเย็นสำหรับขึ้นปก ขอให้เห็นสระชัด ๆ อย่างน้อย 3 ดาว', hint: 'ถ่ายสระในป่าตอนเย็น (3 ดาวขึ้นไป)', done: 'ภาพของคุณอยู่บนปกแล้ว' },
  e2: { role: 'explorer', who: 'ดร.พิม นักวิจัยแมลง', t: 'แสงเล็ก ๆ', pay: 340, want: { id: 'fly', time: ['night'], stars: 2 }, letter: 'หิ่งห้อยหายไปจากหลายพื้นที่ ช่วยถ่ายเป็นหลักฐานว่าหุบเขานี้ยังมีอยู่ คืนที่ฝนไม่ตกนะคะ', hint: 'ถ่ายหิ่งห้อยตอนกลางคืน ฝนไม่ตก (2 ดาวขึ้นไป)', done: 'ดร.พิมบอกว่าภาพนี้ช่วยให้หุบเขาได้รับการคุ้มครองง่ายขึ้น' },
  e3: { role: 'explorer', who: 'ภัณฑารักษ์อร', t: 'ของที่ควรอยู่ที่เดิม', pay: 300, area: 'rocks', want: { id: 'vase', stars: 3 }, letter: 'ในสวนหินมอสมีแจกันที่ชาวบ้านวางไหว้มาหลายชั่วคน ช่วยถ่ายบันทึกไว้ก่อนมันจะหายไป โปรดอย่าแตะต้อง', hint: 'ถ่ายแจกันในสวนหินมอส (3 ดาวขึ้นไป)', done: 'อรขอบคุณ แล้วกระซิบว่าช่วงนี้มีนายหน้ามาถามหาแจกันใบนี้' } };
export const UPS = {
  detector: { role: 'hunter', n: 'เครื่องตรวจหาของ', d: 'ดังถี่ขึ้นเมื่อเข้าใกล้ของที่รับจ้างหา', c: 200 },
  lens: { role: 'explorer', n: 'เลนส์ซูม', d: 'ซูมได้ถึง 3 เท่า ถ่ายของไกลได้ชัด', c: 200 },
  album: { role: 'explorer', n: 'อัลบั้มเล่มใหญ่', d: 'เก็บภาพได้ 40 ภาพ จากเดิม 24', c: 150 },
  boots: { n: 'รองเท้าเดินป่า', d: 'เดินเร็วขึ้น 30%', c: 150 } };
const D = { dawn: .8, morning: .9, noon: .7, evening: .9, night: .15 };
// สิ่งที่ถ่ายขายได้: r = ขนาด (ม.) · h = สูงจากพื้น · light = คะแนนแสงแต่ละช่วง · rain = ตัวคูณเมื่อฝนตก
export const SUBJECTS = {
  pool: { n: 'สระในป่า', base: 60, r: 2.6, h: .3, light: { ...D, evening: 1, dawn: .95 }, rain: .9 }, meadow: { n: 'ทุ่งแดด', base: 45, r: 2.4, h: .8, light: { ...D, noon: 1, morning: 1 }, rain: .5 },
  giant: { n: 'ต้นไม้ยักษ์', base: 55, r: 2.2, h: 3, light: { ...D, evening: 1 }, rain: .8 }, rocks: { n: 'สวนหินมอส', base: 45, r: 2, h: 1, light: { ...D, noon: 1 }, rain: 1.1 },
  log: { n: 'ขอนไม้ล้ม', base: 25, r: 1.4, h: .8, light: { ...D, morning: 1 }, rain: .9 }, vase: { n: 'แจกันโบราณ', base: 70, r: .3, h: .25, light: { ...D, morning: 1, noon: .95 }, rain: .8 },
  fly: { n: 'หิ่งห้อย', base: 80, light: { night: 1 }, rain: 0, ambient: true } };
export const newSave = role => ({ v: 1, role, coins: role === 'hunter' ? 40 : 60, rep: 0, kind: 0, up: {}, jobs: {}, photos: [], sold: {}, n: 0, play: 0, note: '', t: 8, day: 1, rain: 0, wx: 9 });
// ---- นาฬิกา: 1 วันในเกม = 24 นาทีจริง · t = ชั่วโมง 0-24 · wx = ชั่วโมงที่เหลือก่อนฝนเริ่ม/หยุด ----
export const PHASES = { dawn: [5, 7], morning: [7, 11], noon: [11, 16], evening: [16, 19], night: [19, 5] };
export const phase = t => { t = ((t % 24) + 24) % 24; return t < 5 || t >= 19 ? 'night' : t < 7 ? 'dawn' : t < 11 ? 'morning' : t < 16 ? 'noon' : 'evening'; };
export const clock = t => { const m = Math.floor(t * 12 + 1e-6) * 5 % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export function pass(S, h, rnd = Math.random) { S.t += h; if (S.t >= 24) { S.t -= 24; S.day++; } S.wx -= h; if (S.wx <= 0) { S.rain = S.rain ? 0 : 1; S.wx = S.rain ? 1 + rnd() * 2 : 6 + rnd() * 9; } }
export const need = a => a?.night ? 'night' : a?.want?.time?.[0] || null; // งานนี้ต้องทำช่วงไหน
export function rest(S, name, rnd) { const h = ((PHASES[name][0] - S.t) % 24 + 24) % 24 || 24; for (let i = 0; i < 48; i++) pass(S, h / 48, rnd); S.t = PHASES[name][0]; S.play += h * 60; return h; }
export const jobsOf = S => Object.entries(JOBS).filter(([, j]) => j.role === S.role).map(([id, j]) => ({ id, ...j, s: state(S, id) }));
export function state(S, id) { const j = S.jobs[id]; if (!j) return 'new'; if (j.s === 'lost' && (S.n > j.n || S.play > j.at + 240)) { delete S.jobs[id]; return 'new'; } return j.s; } // งานที่หลุดไปกลับมาใหม่เมื่อทำงานอื่นเสร็จ หรือผ่านไป 4 นาที
export const active = S => { const e = Object.entries(S.jobs).find(([, j]) => j.s === 'active' || j.s === 'got'); return e ? { id: e[0], ...JOBS[e[0]], ...e[1] } : null; };
// หมุด: พาไปถึงบริเวณ (area) ไม่ชี้ตัวของ · งานที่ไม่มี area (h3, e2) มีแค่คำใบ้ · พร้อมส่งหรือยังไม่มีงาน = ชี้ร้าน
export function target(S) { const a = active(S); if (!a) return jobsOf(S).some(j => j.s === 'new') ? 'shop' : null; if (a.s === 'got' || (a.want && S.photos.some(f => fits(a.want, f)))) return 'shop'; return a.area || null; }
// ---- ต่อรอง: งบสูงสุดและความอดทนเป็นความลับ ----
export function openDeal(S, id, rnd = Math.random) { const j = JOBS[id], [a, b] = j.max; const m = (a + rnd() * (b - a)) * (1 + Math.min(.25, S.rep * .05)) * (j.kindly ? 1 + Math.max(-.2, Math.min(.2, S.kind * .1)) : 1); return { id, offer: j.open, max: Math.round(m / 5) * 5, left: j.patience, say: '', over: null }; }
export function ask(d, x) { const j = JOBS[d.id]; if (d.over) return d; x = Math.round(x);
  if (x <= d.offer) { d.over = 'deal'; d.pay = d.offer; d.say = j.say.deal; return d; }
  const r = x / d.max; d.left -= r > 1.6 ? 2 : 1;
  if (r <= 1 && (x <= d.offer + (d.max - d.offer) * .6 || d.left <= 0)) { d.over = 'deal'; d.pay = x; d.say = j.say.deal; return d; }
  if (d.left <= 0) { d.over = 'walk'; d.say = j.say.walk; return d; }
  d.offer = Math.min(x - 5, Math.round((d.offer + (d.max - d.offer) * (r <= 1 ? .5 : .3)) / 5) * 5); d.say = r > 1.6 ? j.say.hi : r > 1.12 ? j.say.mid : j.say.near; return d; }
export function settle(S, d) { if (d.over === 'deal') S.jobs[d.id] = { s: 'active', pay: d.pay, spot: Math.floor(Math.random() * 3) }; else if (d.over === 'walk') S.jobs[d.id] = { s: 'lost', n: S.n, at: S.play }; }
export const refuse = (S, id) => { S.jobs[id] = { s: 'lost', n: S.n, at: S.play }; };
export function finish(S, bonus = 1) { const a = active(S); if (!a) return 0; const pay = Math.round((a.pay || 0) * bonus); S.jobs[a.id] = { s: 'done', pay }; S.coins += pay; S.rep++; S.n++; if (a.kindly) S.kind++; if (a.choice) S.kind--; S.note = a.done; return pay; }
export function leaveItem(S) { const a = active(S); if (!a?.choice) return; S.jobs[a.id] = { s: 'done', pay: 0, left: true }; S.kind += 2; S.n++; S.coins += 150; S.note = 'คุณวางแจกันไว้ที่เดิม คุณวิชัยไม่พอใจ แต่มีซองไม่ลงชื่อฝากไว้ให้ 150 เหรียญ เขียนว่า “ขอบคุณที่ไม่เอามันไป”'; }
export function buy(S, id) { const u = UPS[id]; if (!u || S.up[id] || S.coins < u.c || (u.role && u.role !== S.role)) return false; S.coins -= u.c; S.up[id] = 1; return true; }
// ---- คะแนนภาพ: กลางภาพ 40 · ขนาดในภาพ 35 · แสง/อากาศ 25 ----
export function scorePhoto({ off, size, time, rain, seen, ambient, id }) { const s = SUBJECTS[id], li = Math.min(1, (s.light[time] ?? 0) * (rain ? s.rain : 1)); if (li <= 0 || seen < .35) return 0;
  const c = Math.max(0, 1 - Math.pow(off, 1.6)), z = ambient ? 1 : size < .32 ? Math.pow(size / .32, 1.2) : size > .95 ? Math.max(.25, 1 - (size - .95) * .4) : 1; return Math.round((40 * c + 35 * z + 25 * li) * (.4 + .6 * seen) * (li < .3 ? .5 : 1)); }
export const stars = sc => sc >= 88 ? 5 : sc >= 74 ? 4 : sc >= 58 ? 3 : sc >= 40 ? 2 : 1;
export const price = (S, ph) => ph.id ? Math.max(3, Math.round(SUBJECTS[ph.id].base * (.3 + ph.sc / 100) * Math.pow(.6, S.sold[ph.id] || 0))) : 2;
export function sell(S, i) { const ph = S.photos[i]; if (!ph) return 0; const p = price(S, ph); S.coins += p; if (ph.id) S.sold[ph.id] = (S.sold[ph.id] || 0) + 1; S.photos.splice(i, 1); return p; }
export const cap = S => S.up.album ? 40 : 24;
export const drop = (S, i) => S.photos.splice(i, 1).length;
export const fits = (w, ph) => ph.id === w.id && (!w.time || w.time.includes(ph.time)) && stars(ph.sc) >= w.stars;
export function takeJob(S, id) { S.jobs[id] = { s: 'active', pay: JOBS[id].pay }; }
export function submit(S) { const a = active(S); if (!a?.want) return 0; let b = -1; S.photos.forEach((p, i) => { if (fits(a.want, p) && (b < 0 || p.sc > S.photos[b].sc)) b = i; }); if (b < 0) return 0; const st = stars(S.photos[b].sc); S.photos.splice(b, 1); S.kind++; return finish(S, 1 + Math.max(0, st - 3) * .15); }
const K = r => 'realworld_save_' + r;
export const load = r => { try { const s = JSON.parse(localStorage.getItem(K(r))); return s && s.v === 1 ? { ...newSave(r), ...s } : null; } catch { return null; } };
export const save = S => { try { localStorage.setItem(K(S.role), JSON.stringify(S)); return true; } catch { return false; } };
