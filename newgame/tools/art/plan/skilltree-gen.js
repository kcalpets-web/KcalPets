// node newgame/tools/art/plan/skilltree-gen.js → writes skilltree-data.js next to it
// KEALEE ต้นไม้สกิล (ร่าง 1 ธ.ค. 2026 · กติกาผู้ออกแบบ): 4 ลำต้น "เอียง" ไปทางค่าพลังหนึ่ง (~55–60%) แต่ปนค่าพลังอื่น
// ช่องค่าพลัง ≤ 3 ขั้น (1 แต้ม/ขั้น) · ช่องสกิล 2 แต้ม ซื้อครั้งเดียว · สกิลแตกกิ่งระหว่างลำต้น
const fs = require('fs'), path = require('path');
const ROWS = [1, 4, 8, 11, 14, 17, 20, 23, 26, 30, 35, 40, 45];          // spine row i = Lv ROWS[i] · twigs sit on half rows
const lvAt = r => Number.isInteger(r) ? ROWS[r] : Math.round((ROWS[Math.floor(r)] + ROWS[Math.ceil(r)]) / 2);
// stat kinds: icon, name, effect per rank, colour, family
const K = {
  atk: ['⚔️', 'แขนแรง', '+3 ATK', '#e0663f'], crit: ['💥', 'จุดอ่อน', 'คริ +1%', '#f29a3a'], critd: ['🎯', 'คมกริบ', 'แรงคริ +7% (×1.5 → ×1.71)', '#f29a3a'],
  def: ['🛡️', 'ผิวหนา', '+3 DEF', '#6f9fd8'], grit: ['🧱', 'ไม่ยอมล้ม', 'HP<30%: DEF +5%', '#6f9fd8'], still: ['🗿', 'มั่นคง', 'ตีธรรมดาไม่สะดุ้ง', '#6f9fd8'],
  hp: ['❤️', 'หัวใจ', '+15 HP', '#e05a7a'],
  en: ['⚡', 'ลมหายใจยาว', '+2 ⚡ สูงสุด', '#e8c040'], spd: ['👟', 'ฝีเท้า', 'เดิน/วิ่ง +1%', '#7cc46a'], refill: ['🌬️', 'ฟื้นไว', 'เวลาเติม ⚡ −6%', '#e8c040'], light: ['🪶', 'ตัวเบา', '⚡ พุ่ง/วิ่ง/ว่าย −6%', '#e8c040'], tire: ['🌪️', 'ไม่รู้เหนื่อย', '💦 เหนื่อยหายเร็ว ×2', '#e8c040'],
};
const ONE = { still: 1, tire: 1 };   // one-off effects = 1 rank
const TRUNKS = [
  { k: 'atk', ic: '⚔️', n: 'ทางโจมตี', col: 1, c: '#e0663f', theme: ['atk', 'crit', 'critd'] },
  { k: 'def', ic: '🛡️', n: 'ทางป้องกัน', col: 3, c: '#6f9fd8', theme: ['def', 'grit', 'still'] },
  { k: 'hp', ic: '❤️', n: 'ทางเลือด', col: 5, c: '#e05a7a', theme: ['hp'] },
  { k: 'en', ic: '⚡', n: 'ทางพลังงาน', col: 7, c: '#e8c040', theme: ['en', 'spd', 'refill', 'light', 'tire'] },
];
// spine kinds (13 rows) + twigs [half-row, side, kind]
const T = {
  atk: { spine: ['atk', 'hp', 'atk', 'crit', 'def', 'atk', 'hp', 'atk', 'crit', 'critd', 'atk', 'hp', 'atk'],
         twig: [[1.5, -1, 'crit'], [4.5, -1, 'atk'], [6.5, -1, 'spd'], [8.5, -1, 'def'], [11.5, -1, 'hp']] },
  def: { spine: ['def', 'hp', 'def', 'def', 'hp', 'grit', 'def', 'atk', 'def', 'hp', 'def', 'still', 'def'],
         twig: [[1.5, 1, 'atk'], [4.5, 1, 'def'], [6.5, 1, 'hp'], [8.5, 1, 'crit'], [11.5, 1, 'hp']] },
  hp: { spine: ['hp', 'hp', 'def', 'hp', 'atk', 'hp', 'hp', 'en', 'hp', 'def', 'hp', 'atk', 'hp'],
        twig: [[0.5, 1, 'en'], [3.5, 1, 'hp'], [5.5, 1, 'def'], [7.5, 1, 'hp'], [9.5, 1, 'atk'], [11.5, 1, 'en']] },
  en: { spine: ['en', 'spd', 'en', 'hp', 'refill', 'en', 'spd', 'atk', 'light', 'en', 'hp', 'spd', 'tire'],
        twig: [[1.5, -1, 'hp'], [4.5, -1, 'atk'], [6.5, -1, 'en'], [8.5, -1, 'def'], [10.5, -1, 'crit']] },
};
const SK = [
  { k: 'l', ic: '⚡', type: 'active', role: 'atk', n: 'สายฟ้า', col: 0, host: ['atk'], rows: [3, 6, 10, 12], need: [15, 27, 42], c: '#f3d34a', act: 'กด (วงล้อ X)', story: 'ชนะปลาไหลไฟฟ้า นาวาลี (`S.has.bolt`)',
    e: ['รอบตัว 10 ม. · ATK×1.5 − DEF×0.6 · มึน 1.5 วิ · พัก 90 วิ', 'ATK×1.9 · 12 ม. · มึน 2 วิ · พัก 75 วิ'],
    a: ['⛓️', 'สายฟ้าลูกโซ่', 'กระโดดต่อ 4 ตัว (ตัวถัดไป −20%) · ไกล 18 ม.'], b: ['⛈️', 'พายุ 3 ฟาด', 'ฟาด 3 ครั้ง ห่าง 1 วิ · ครั้งละ 70% · 12 ม.'] },
  { k: 'b', ic: '💥', type: 'active', role: 'atk', n: 'ระเบิดพลัง', col: 2, host: ['atk', 'def'], rows: [2, 6, 10, 12], need: [18, 42, 66], c: '#f08a3c', act: 'กด (วงล้อ X)',
    e: ['ATK/DEF +15% · 30 วิ · พัก 3 นาที', 'ATK/DEF +25% · 40 วิ · พัก 2.5 นาที · ตอนเปิดผลักศัตรู 3 ม.'],
    a: ['🔥', 'บ้าคลั่ง (บุก)', 'ATK +40% · DEF +10% · ตีโดนระหว่างเปิด ⚡ +3'], b: ['🗿', 'หินผา (รับ)', 'DEF +40% · ATK +10% · ไม่สะดุ้ง · ดาเมจขั้นต่ำที่โดน 15% → 10%'] },
  { k: 'u', ic: '🌳', type: 'passive', role: 'def', n: 'ตายแล้วรีเลือด', col: 4, host: ['def', 'hp'], rows: [3, 6, 10, 12], need: [18, 42, 66], c: '#5cbf6a', act: 'ติดตัว', story: 'อัญมณี 7 เม็ดรอบต้นไม้แห่งฤดูกาล (`S.has.treeBless`)', hidden: 1,
    e: ['❤️ หมด → ฟื้น 50% · พัก 6 นาที', 'ฟื้น 100% · พัก 4 นาที'],
    a: ['✨', 'อมตะชั่วครู่', 'ฟื้นแล้วไม่โดนดาเมจ 3 วิ + DEF +30% 10 วิ'], b: ['🌊', 'คลื่นชีวิต', 'ฟื้นแล้วผลักศัตรู 5 ม. · มึน 1.5 วิ · ดาเมจ HP สูงสุด×20%'] },
  { k: 'f', ic: '🦅', type: 'active', role: 'def', n: 'บิน', col: 8, host: ['en'], rows: [2, 6, 10, 12], need: [12, 24, 33], c: '#5fb3e0', act: 'กด (วงล้อ X)',
    e: ['บินขึ้น 16 ม. · พัก 60 วิ', 'บินขึ้น 24 ม. · พัก 45 วิ · ร่อนต่อ ⚡ −30%'],
    a: ['🦅', 'โฉบโจมตี', 'กลางอากาศกด X = พุ่งลง ATK×2.0 รอบ 3 ม. · มึน 1 วิ'], b: ['🪽', 'บินไกล', 'ลอยค้าง 8 วิ · ร่อน ⚡ −50% · ลมร้อนยกสูง ×2'] },
];
const SKILL_COST = 2;
const STUBS = [{ id: 'x_new1', col: 6, row: 4, host: ['hp', 'en'] }, { id: 'x_new2', col: 6, row: 9, host: ['hp', 'en'] }];

const nodes = [{ id: 'root', kind: 'root', lv: 1, pos: { col: 4, row: -1 }, links: [], cost: 0, maxRank: 0, ic: '🌱', n: 'เริ่มต้น', effect: 'ได้ฟรี · แยก 4 ทาง' }], E = [];
const sid = (k, i) => `${k}_${String(i + 1).padStart(2, '0')}`;
const stat = (o, kind) => { const [ic, n, e, c] = K[kind], r = ONE[kind] || 3; return Object.assign(o, { kind: 'stat', stat: kind, c, links: [], cost: 1, maxRank: r, ic, n, effect: e + (r > 1 ? '/ขั้น' : '') }) };
for (const t of TRUNKS) {
  T[t.k].spine.forEach((kind, i) => { nodes.push(stat({ id: sid(t.k, i), trunk: t.k, lv: ROWS[i], pos: { col: t.col, row: i } }, kind)); E.push([i ? sid(t.k, i - 1) : 'root', sid(t.k, i)]) });
  T[t.k].twig.forEach(([row, side, kind], j) => { const id = `${t.k}_t${j + 1}`; nodes.push(stat({ id, trunk: t.k, twig: side, lv: lvAt(row), pos: { col: t.col + side * .42, row } }, kind));
    E.push([sid(t.k, Math.floor(row)), id], [id, sid(t.k, Math.ceil(row))]) });
}
for (const s of SK) {
  const id = j => `${s.k}_sk${j}`;
  [1, 2].forEach(j => nodes.push({ id: id(j), kind: 'skill', skill: s.k, sk: j, lv: ROWS[s.rows[j - 1]], pos: { col: s.col, row: s.rows[j - 1] }, links: [], cost: SKILL_COST, maxRank: 1, ic: s.ic, n: `${s.n} Lv${j}`, effect: s.e[j - 1], need: { from: s.host, n: s.need[j - 1] }, ...(j === 1 && s.story ? { story: s.story } : {}), ...(s.hidden ? { hidden: 1 } : {}) }));
  for (const h of s.host) E.push([sid(h, s.rows[0]), id(1)]);
  E.push([id(1), id(2)]);
  for (const [j, d] of [['a', s.a], ['b', s.b]]) {
    nodes.push({ id: id('3' + j), kind: 'branch', skill: s.k, sk: 3, lv: ROWS[s.rows[2]], pos: { col: s.col + (j === 'a' ? -.34 : .34), row: s.rows[2] }, links: [], cost: SKILL_COST, maxRank: 1, ic: d[0], n: `${s.n} Lv3 · ${d[1]}`, effect: d[2], need: { from: s.host, n: s.need[2] }, excl: id('3' + (j === 'a' ? 'b' : 'a')), ...(s.hidden ? { hidden: 1 } : {}) });
    E.push([id(2), id('3' + j)]);
    nodes.push({ id: id('4' + j), kind: 'future', skill: s.k, lv: ROWS[s.rows[3]], pos: { col: s.col + (j === 'a' ? -.34 : .34), row: s.rows[3] }, links: [], cost: 0, maxRank: 0, ic: '…', n: `${s.n} Lv4 (อนาคต)`, effect: 'รอผู้ออกแบบ' });
    E.push([id('3' + j), id('4' + j)]);
  }
}
for (const x of STUBS) { nodes.push({ id: x.id, kind: 'future', lv: ROWS[x.row], pos: { col: x.col, row: x.row }, links: [], cost: 0, maxRank: 0, ic: '＋', n: 'สกิลใหม่ (อนาคต)', effect: 'แตกกิ่งใหม่ได้ทุกทาง/ทุกคู่' }); for (const h of x.host) E.push([sid(h, x.row), x.id]) }
E.push(['atk_01', 'def_01'], ['def_01', 'hp_01'], ['hp_01', 'en_01'], ['en_01', 'atk_01']);   // Lv1 ring
const by = Object.fromEntries(nodes.map(n => [n.id, n]));
for (const [a, b] of E) { if (!by[a] || !by[b]) throw new Error(a + ' ' + b); by[a].links.push(b); by[b].links.push(a) }

// ================= HUB layout variant (ST.hub) · root in the centre · 4 arms fork into lines like rivers =================
// arm: trunk T (r1–r2) → forks into L · C · R (r3+) · L/R run into the wedge clusters · C splits again into CL/CR → ＋ slots at the arm end
// lines: L = −v side · R = v side (v = clockwise neighbour arm) · row = level band (distance from centre)
const HROWS = [1, 4, 8, 11, 17, 23, 30, 38];                      // row r (1-based) = Lv HROWS[r-1]
const ARMS = [
  { k: 'atk', ang: -90, ic: '⚔️', n: 'โจมตี', c: '#e0663f' }, { k: 'def', ang: 0, ic: '🛡️', n: 'ป้องกัน', c: '#6f9fd8' },
  { k: 'hp', ang: 90, ic: '❤️', n: 'เลือด', c: '#e05a7a' }, { k: 'en', ang: 180, ic: '⚡', n: 'พลังงาน', c: '#e8c040' }];
// arm v2 (designer 1 ธ.ค.: 9 new skills): trunk T (r1–r2) → L · C · R · centre splits at r5 into CL/CR → each ends in a NEW arm-end skill cluster
// side lines L/R run r3–r8 (❤️ L to r9) past the wedge clusters · 3 faint ＋ slots stay at side-line ends
const SLOTS = [['T', 1], ['T', 2], ['L', 3], ['C', 3], ['R', 3], ['L', 4], ['C', 4], ['R', 4], ['L', 5], ['CL', 5], ['CR', 5], ['R', 5], ['L', 6], ['R', 6], ['L', 7], ['R', 7], ['L', 8], ['R', 8], ['L', 9]];
const HK = {
  atk: ['atk', 'crit', 'spd', 'atk', 'def', 'crit', 'atk', 'hp', 'hp', 'atk', 'atk', 'def', 'crit', 'critd', 'atk', 'hp', 'atk', 'hp'],
  def: ['def', 'atk', 'crit', 'def', 'hp', 'atk', 'def', 'hp', 'def', 'grit', 'def', 'hp', 'def', 'still', 'def', 'hp', 'def', 'hp'],
  hp: ['hp', 'def', 'def', 'hp', 'en', 'hp', 'hp', 'atk', 'def', 'hp', 'hp', 'en', 'hp', 'atk', 'hp', 'en', 'hp', 'atk', 'hp'],
  en: ['en', 'spd', 'hp', 'en', 'atk', 'hp', 'refill', 'en', 'def', 'spd', 'crit', 'atk', 'hp', 'light', 'en', 'spd', 'en', 'tire'],
};
const hnodes = [{ id: 'root', kind: 'root', lv: 1, pos: { ang: 0, row: 0, line: 'T' }, links: [], cost: 0, maxRank: 0, ic: '🌱', n: 'เริ่มต้น', effect: 'ได้ฟรี · แยก 4 ทาง' }], HE = [];
const hid = (a, line, r) => `${a}_${line}${r}`.toLowerCase();
for (const A of ARMS) HK[A.k].forEach((kind, i) => { const [line, row] = SLOTS[i]; hnodes.push(stat({ id: hid(A.k, line, row), arm: A.k, trunk: A.k, lv: HROWS[Math.min(row, 8) - 1] + (row > 8 ? 7 : 0), pos: { ang: A.ang, row, line } }, kind)) });
const hby = () => Object.fromEntries(hnodes.map(n => [n.id, n])), has = id => hnodes.some(n => n.id === id);
const main = (a, b) => HE.push([a, b, 'main']), cross = (a, b) => HE.push([a, b, 'cross']);
for (const A of ARMS) { const h = (l, r) => hid(A.k, l, r);
  main('root', h('T', 1)); main(h('T', 1), h('T', 2));
  for (const l of ['L', 'C', 'R']) main(h('T', 2), h(l, 3));
  for (const l of ['L', 'R']) for (let r = 3; r < 9; r++) if (has(h(l, r + 1))) main(h(l, r), h(l, r + 1));
  main(h('C', 3), h('C', 4)); main(h('C', 4), h('CL', 5)); main(h('C', 4), h('CR', 5));
  cross(h('L', 4), h('C', 4)); cross(h('C', 4), h('R', 4)); cross(h('L', 5), h('CL', 5)); cross(h('CR', 5), h('R', 5)); }
// ---- the 4 original skills: wedge clusters (lat = sideways px)
const HC = { b: { ang: -45, sq: 1, at: [['atk', 'R', 3], ['def', 'L', 3]], at2: [['atk', 'R', 6], ['def', 'L', 6]] },
  u: { ang: 45, sq: 0, at: [['def', 'R', 4], ['hp', 'L', 4]], at2: [['def', 'R', 6], ['hp', 'L', 6]] },
  l: { ang: -127, rr: [305, 398, 474, 542], sq: 1, at: [['atk', 'L', 4]], at2: [['atk', 'L', 6]] },
  f: { ang: -143, rr: [305, 398, 474, 542], sq: 1, at: [['en', 'R', 3]], at2: [['en', 'R', 6]] } };
for (const s of SK) { const C = HC[s.k], id = j => `${s.k}_sk${j}`, src = nodes.find(n => n.id === id(1)), src2 = nodes.find(n => n.id === id(2)), R = C.rr || [270, 362, 446, 520];
  hnodes.push(Object.assign({}, src, { links: [], pos: { ang: C.ang, rad: R[0], big: 1 }, shape: C.sq ? 'square' : 'hex', type: s.type, role: s.role }), Object.assign({}, src2, { links: [], pos: { ang: C.ang, rad: R[1] }, shape: C.sq ? 'square' : 'hex' }));
  for (const [a, l, r] of C.at) main(hid(a, l, r), id(1)); for (const [a, l, r] of C.at2) cross(hid(a, l, r), id(2));
  main(id(1), id(2));
  for (const j of ['a', 'b']) { const b3 = nodes.find(n => n.id === id('3' + j)), b4 = nodes.find(n => n.id === id('4' + j)), lat = (j === 'a' ? -1 : 1) * 44;
    hnodes.push(Object.assign({}, b3, { links: [], pos: { ang: C.ang, rad: R[2], lat }, shape: C.sq ? 'square' : 'hex' }), Object.assign({}, b4, { links: [], pos: { ang: C.ang, rad: R[3], lat }, shape: C.sq ? 'square' : 'hex' }));
    main(id(2), id('3' + j)); main(id('3' + j), id('4' + j)); } }
// ---- 9 NEW skills (hub only) · arm-end clusters on CL5/CR5 · 💚 in the ❤️+⚡ wedge
const NEW = [
  { k: 'sp', arm: 'atk', end: 'CL', ic: '🗡️', n: 'ดาบลอย', type: 'active', role: 'atk', c: '#e0663f',
    e: ['ปาดาบวิญญาณไปข้างหน้า ~8 ม. แล้วบินกลับ · โดนทั้งขาไปและขากลับ ครั้งละ ATK×1.2 − DEF×0.6 · ⚡ 10 · พัก 12 วิ', 'ปา 2 เล่มเป็นรูปพัดแคบ · พัก 10 วิ'],
    a: ['🌀', 'ดาบวน', 'ดาบหมุนรอบตัว 4 วิ ฟันทุกตัวรอบตัว (ครั้งละ ATK×0.6 ทุก 0.5 วิ)'], b: ['📍', 'ทะลุ+ตีตรา', 'ทะลุทุกตัวในแนว · ติดตรา → ตีระยะประชิดครั้งถัดไป +30%'] },
  { k: 'hu', arm: 'atk', end: 'CR', ic: '🌑', n: 'พรางตัว', type: 'active', role: 'def', c: '#8a7ac8',
    e: ['ศัตรูมองไม่เห็นเรา 5 วิ · ตีแรก = ลอบโจมตี ×2 · พัก 30 วิ', '7 วิ · ระหว่างพรางเดินเร็ว +15% · พัก 25 วิ'],
    a: ['🫥', 'หายไร้ร่องรอย', 'ระหว่างพราง ศัตรูเลิกไล่ ลืมเราทันที'], b: ['💥', 'ลอบสังหาร', 'ตีแรกจากพราง = คริ + มึน 1 วิ'] },
  { k: 'rf', arm: 'def', end: 'CL', ic: '🔰', n: 'โล่สะท้อน', type: 'active', role: 'def', c: '#6f9fd8',
    e: ['3 วิ · สะท้อนดาเมจที่โดน 30% กลับใส่ผู้ตี · พัก 45 วิ', '4 วิ · สะท้อน 50% · พัก 35 วิ'],
    a: ['🪞', 'สะท้อนแรง', 'สะท้อน 100% (บอส 50%)'], b: ['🐾', 'บังน้อง', 'น้องผจญภัยไม่โดนดาเมจระหว่างเปิด'] },
  { k: 'ta', arm: 'def', end: 'CR', ic: '📢', n: 'ยั่วยุ', type: 'active', role: 'def', c: '#8fb4e8',
    e: ['ศัตรูรอบ 8 ม. หันมาตีเรา · DEF +20% 6 วิ · พัก 30 วิ', '10 ม. · DEF +30% 8 วิ · พัก 25 วิ'],
    a: ['📣', 'เสียงดัง', 'ระยะ 15 ม. · ดึงศัตรูที่ไล่น้องมาหาเรา'], b: ['💫', 'ข่มขวัญ', 'ศัตรูที่โดนยั่ว มึน 1.5 วิ'] },
  { k: 'bl', arm: 'hp', end: 'CL', ic: '🩸', n: 'กระหายเลือด', type: 'passive', role: 'atk', c: '#e05a7a',
    e: ['ล้มมอนสเตอร์ → ฟื้น 5% HP สูงสุด', 'ฟื้น 8%'],
    a: ['❤️‍🔥', 'กระหายหนัก', 'ฟื้น 12%'], b: ['🔥', 'เลือดเดือด', 'ล้มแล้ว ATK +15% 8 วิ (ซ้อนได้ 3)'] },
  { k: 'ir', arm: 'hp', end: 'CR', ic: '🍖', n: 'ท้องเหล็ก', type: 'passive', role: 'def', c: '#e07a8a',
    e: ['อาหารฟื้น +30% · บัพอาหารนานขึ้น 30%', 'ฟื้น +50% · บัพนาน +50%'],
    a: ['🍴', 'กินกลางศึก', 'กินระหว่างสู้ได้ (ช้า 1 วิ)'], b: ['🛡️', 'อิ่มแล้วแกร่ง', 'กินแล้วได้โล่ 10% HP สูงสุด 10 วิ'] },
  { k: 'sh', arm: 'en', end: 'CL', ic: '💨', n: 'ก้าวเงา', type: 'active', role: 'def', c: '#e8c040',
    e: ['พุ่ง 4 ม. ไม่โดนดาเมจ 0.4 วิ · ⚡ 15 · พัก 8 วิ', '5 ม. · 0.5 วิ · ⚡ 10 · พัก 6 วิ'],
    a: ['👥', 'เงาล่อ', 'ทิ้งเงา 2 วิ ศัตรูหันไปตีเงา'], b: ['⏩', 'สองก้าว', 'เก็บได้ 2 ครั้ง (2 ชาร์จ)'] },
  { k: 'ga', arm: 'en', end: 'CR', ic: '🌪️', n: 'ลมกรด', type: 'passive', role: 'atk', c: '#7cc46a',
    e: ['วิ่ง ≥ 1 วิ แล้วตีครั้งแรก +40% · กระเด็น 2 ม.', '+60% · กระเด็น 3 ม.'],
    a: ['🌬️', 'พายุพัด', 'กระเด็น 5 ม. · ชนศัตรู/กำแพงโดนดาเมจ 30%'], b: ['🤸', 'ล้มคว่ำ', 'ศัตรูล้ม 1.5 วิ'] },
  { k: 'he', wedge: 1, ic: '💚', n: 'ฟื้นฟู', type: 'active', role: 'def', c: '#5cbf6a',
    e: ['ฟื้น 20% HP ใน 5 วิ · พัก 90 วิ', 'ฟื้น 25% · พัก 75 วิ'],
    a: ['🐾', 'ฟื้นน้องด้วย', 'น้องผจญภัยฟื้น 25% ด้วย'], b: ['🧪', 'ล้างพิษ', 'ล้างพิษ/ไฟไหม้ และกันได้ 5 วิ'] },
];
const NEED_END = [21, 33, 45], NEED_WEDGE = [24, 48, 72], NEW_LV = { end: [17, 26, 38], wedge: [14, 26, 38] };
for (const s of NEW) {
  const host = s.wedge ? ['hp', 'en'] : [s.arm], need = s.wedge ? NEED_WEDGE : NEED_END, LVS = s.wedge ? NEW_LV.wedge : NEW_LV.end, shape = s.type === 'active' ? 'square' : 'hex', id = j => `${s.k}_sk${j}`;
  const A = s.wedge ? null : ARMS.find(a => a.k === s.arm), ang = s.wedge ? 135 : A.ang, lat0 = s.wedge ? 0 : (s.end === 'CL' ? -74 : 74), R = s.wedge ? [270, 362, 446, 520] : [398, 476, 552, 616];
  const base = { skill: s.k, cost: SKILL_COST, maxRank: 1, shape, links: [], need: { from: host, n: 0 }, new: 1 };
  hnodes.push(Object.assign({}, base, { id: id(1), kind: 'skill', sk: 1, lv: LVS[0], pos: { ang, rad: R[0], lat: lat0, big: 1 }, ic: s.ic, n: `${s.n} Lv1`, effect: s.e[0], need: { from: host, n: need[0] }, type: s.type, role: s.role }),
    Object.assign({}, base, { id: id(2), kind: 'skill', sk: 2, lv: LVS[1], pos: { ang, rad: R[1], lat: lat0 }, ic: s.ic, n: `${s.n} Lv2`, effect: s.e[1], need: { from: host, n: need[1] } }));
  main(id(1), id(2));
  if (s.wedge) { main(hid('hp', 'R', 4), id(1)); main(hid('en', 'L', 4), id(1)); cross(hid('hp', 'R', 6), id(2)); cross(hid('en', 'L', 6), id(2)) }
  else main(hid(s.arm, s.end, 5), id(1));
  for (const j of ['a', 'b']) { const d = j === 'a' ? s.a : s.b, sg = j === 'a' ? -1 : 1, lat = lat0 + sg * (s.wedge ? 44 : 32);
    hnodes.push(Object.assign({}, base, { id: id('3' + j), kind: 'branch', sk: 3, lv: LVS[2], pos: { ang, rad: R[2], lat }, ic: d[0], n: `${s.n} Lv3 · ${d[1]}`, effect: d[2], need: { from: host, n: need[2] }, excl: id('3' + (j === 'a' ? 'b' : 'a')) }),
      { id: id('4' + j), kind: 'future', skill: s.k, lv: 45, pos: { ang, rad: R[3], lat }, links: [], cost: 0, maxRank: 0, ic: '…', n: `${s.n} Lv4 (อนาคต)`, effect: 'รอผู้ออกแบบ', shape });
    main(id(2), id('3' + j)); main(id('3' + j), id('4' + j)); }
}
// ---- 3 faint ＋ slots kept for future skills (end of side lines)
for (const [a, l] of [['atk', 'L'], ['def', 'R'], ['en', 'L']]) { const id = `x_${a}_${l}`.toLowerCase(), last = [9, 8].map(r => hid(a, l, r)).find(has), A = ARMS.find(x => x.k === a);
  hnodes.push({ id, kind: 'future', lv: 45, pos: { ang: A.ang, row: 9, line: l }, links: [], cost: 0, maxRank: 0, ic: '＋', n: 'สกิลใหม่ (อนาคต)', effect: 'ต่อกิ่งใหม่จากปลายสาย' }); main(last, id) }
{ const B = hby(); for (const [a, b, t] of HE) { if (!B[a] || !B[b]) throw new Error('hub ' + a + ' ' + b); B[a].links.push(b); B[b].links.push(a) } }
const HUB = { rows: HROWS, arms: ARMS, edges: HE, nodes: hnodes, newSkills: NEW.map(s => ({ k: s.k, ic: s.ic, n: s.n, type: s.type, role: s.role, c: s.c, host: s.wedge ? ['hp', 'en'] : [s.arm], need: s.wedge ? NEED_WEDGE : NEED_END, lv: s.wedge ? NEW_LV.wedge : NEW_LV.end, e: s.e, a: s.a, b: s.b })) };


const out = `/* KEALEE · ต้นไม้สกิล (ร่าง 1 ธ.ค. 2026 · ยังไม่อนุมัติ) — สร้างจาก skilltree-gen.js (แก้ที่นั่น)
   กติกา: ช่องค่าพลัง ≤ 3 ขั้น (1 แต้ม/ขั้น) · ช่องสกิล 2 แต้ม ซื้อครั้งเดียว · แต้ม 3/เลเวล + 1/บอส = 154
   kind: root · stat (○ สีตามค่าพลังของช่อง · twig = กิ่งข้างลำต้น) · skill (⬡ Lv1/Lv2) · branch (⬡ Lv3 เลือก 1 ใน 2 · excl) · future
   trunk = ทาง (เอียงไปทางค่าพลังหนึ่ง แต่ปน) · pos.col: 0 กิ่งซ้าย · 1 ⚔️ · 2 ระหว่าง · 3 🛡️ · 4 ระหว่าง · 5 ❤️ · 6 ระหว่าง · 7 ⚡ · 8 กิ่งขวา (twig = ±0.42) · pos.row = ชั้นเลเวล (ครึ่งแถว = twig)
   hub = ผังแบบดุมกลาง (แกนกลาง · 4 แขนแตกสาย L/C/R · กลุ่มสกิลในช่องระหว่างแขน) ใช้ id ค่าพลังของตัวเอง (atk_l3 …) · edges: main = เส้นหลัก · cross = ทางข้าม
   need = ต้องลงแต้มในช่องของทาง from รวม n แต้ม (ค่าพลังอะไรก็ได้) · story = ต้องได้ในเรื่อง · hidden = แสดง ❓ ??? จนได้ในเรื่อง */
const ST = {
  points: { lv: 147, boss: 7, perLv: 3 },
  rows: ${JSON.stringify(ROWS)},
  kinds: ${JSON.stringify(Object.fromEntries(Object.entries(K).map(([k, v]) => [k, { ic: v[0], n: v[1], e: v[2], c: v[3] }])))},
  trunks: ${JSON.stringify(TRUNKS)},
  skills: ${JSON.stringify(SK.map(s => ({ k: s.k, ic: s.ic, n: s.n, c: s.c, act: s.act, type: s.type, role: s.role, host: s.host, need: s.need, ...(s.hidden ? { hidden: 1 } : {}) })))},
  nodes: [
${nodes.map(n => '    ' + JSON.stringify(n)).join(',\n')},
  ],
  hub: {
    rows: ${JSON.stringify(HUB.rows)},
    arms: ${JSON.stringify(HUB.arms)},
    edges: ${JSON.stringify(HUB.edges)},
    newSkills: ${JSON.stringify(HUB.newSkills)},
    nodes: [
${HUB.nodes.map(n => '      ' + JSON.stringify(n)).join(',\n')},
    ],
  },
};
ST.total = () => ST.points.lv + ST.points.boss;
ST.trunkCost = k => ST.nodes.filter(n => n.trunk === k).reduce((s, n) => s + n.maxRank * n.cost, 0);
ST.skillCost = k => ST.nodes.filter(n => n.skill === k && (n.kind === 'skill' || n.id.endsWith('3a'))).reduce((s, n) => s + n.cost, 0);
if (typeof module !== 'undefined') module.exports = ST;
`;
fs.writeFileSync(path.join(__dirname, 'skilltree-data.js'), out);
delete require.cache[require.resolve('./skilltree-data.js')];
const ST = require('./skilltree-data.js'); let tot = 0;
for (const t of TRUNKS) { const ns = nodes.filter(n => n.trunk === t.k), th = ns.filter(n => t.theme.includes(n.stat)).length, c = ST.trunkCost(t.k); tot += c;
  const mix = {}; ns.forEach(n => mix[n.stat] = (mix[n.stat] || 0) + 1);
  console.log(t.ic, t.n, 'nodes', ns.length, 'cost', c, 'theme', th + '/' + ns.length, Math.round(th / ns.length * 100) + '%', JSON.stringify(mix)) }
for (const s of SK) { const c = ST.skillCost(s.k); tot += c; console.log(s.ic, s.n, 'cost', c, 'need', s.host.join('+'), s.need.join('/')) }
const sum = k => nodes.filter(n => n.stat === k).reduce((a, n) => a + n.maxRank, 0);
console.log('total', tot, '/', ST.total(), (tot / ST.total()).toFixed(2), '× · nodes', nodes.length, 'stat nodes', nodes.filter(n => n.kind === 'stat').length,
  '· HP', sum('hp') * 15, 'ATK', sum('atk') * 3, 'DEF', sum('def') * 3, 'EN', sum('en') * 2, 'crit', sum('crit'), 'spd', sum('spd'));
// check: points available in the host trunks by each skill row ≥ need
const upto = (h, r) => nodes.filter(n => n.trunk === h && n.pos.row <= r).reduce((a, n) => a + n.maxRank, 0);
for (const s of SK) s.rows.slice(0, 3).forEach((r, j) => { const have = s.host.reduce((a, h) => a + upto(h, r), 0); console.log('  ', s.k, 'Lv' + (j + 1), 'at Lv' + ROWS[r], 'have', have, 'need', s.need[j], have < s.need[j] ? '!! TOO HIGH' : '') });

const hs = HUB.nodes.filter(n => n.kind === 'stat'), hsum = k => hs.filter(n => n.stat === k).reduce((a, n) => a + n.maxRank, 0);
console.log('HUB stat nodes', hs.length, 'pts', hs.reduce((a, n) => a + n.maxRank, 0), '· HP', hsum('hp') * 15, 'ATK', hsum('atk') * 3, 'DEF', hsum('def') * 3, 'EN', hsum('en') * 2, 'crit', hsum('crit'), 'spd', hsum('spd'), '· nodes', HUB.nodes.length, 'edges', HUB.edges.length);
for (const A of ARMS) { const ns = hs.filter(n => n.arm === A.k), T = TRUNKS.find(t => t.k === A.k); console.log('  arm', A.k, ns.length, 'theme', ns.filter(n => T.theme.includes(n.stat)).length) }
for (const s of SK) [1, 2, 3].forEach(j => { const lvl = [s.rows[0], s.rows[1], s.rows[2]].map(r => ROWS[r])[j - 1]; const have = s.host.reduce((a, h) => a + hs.filter(n => n.arm === h && n.lv <= lvl).reduce((x, n) => x + n.maxRank, 0), 0); console.log('  hub', s.k, 'Lv' + j, 'at Lv' + lvl, 'have', have, 'need', s.need[j - 1], have < s.need[j - 1] ? '!! TOO HIGH' : '') });
for (const s of HUB.newSkills) s.lv.forEach((lvl, j) => { const have = s.host.reduce((a, h) => a + hs.filter(n => n.arm === h && n.lv <= lvl).reduce((x, n) => x + n.maxRank, 0), 0); console.log('  new', s.k, 'Lv' + (j + 1), 'at Lv' + lvl, 'have', have, 'need', s.need[j], have < s.need[j] ? '!! TOO HIGH' : '') });
{ const sk = HUB.nodes.filter(n => n.kind === 'skill' || (n.kind === 'branch' && n.id.endsWith('3a'))).reduce((a, n) => a + n.cost, 0), st = hs.reduce((a, n) => a + n.maxRank, 0);
  console.log('HUB total', st + sk, '= stat', st, '+ skills', sk, (((st + sk) / 154)).toFixed(2) + '×', '· skills', HUB.nodes.filter(n => n.kind === 'skill' && n.sk === 1).length, '· future', HUB.nodes.filter(n => n.kind === 'future').length, '· nodes', HUB.nodes.length) }
