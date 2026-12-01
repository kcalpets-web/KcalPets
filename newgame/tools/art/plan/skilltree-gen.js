// node newgame/tools/art/plan/skilltree-gen.js → writes skilltree-data.js next to it
// KEALEE ต้นไม้สกิล: 4 ลำต้นค่าพลัง (บน→ล่าง ตามเลเวล) + สกิลแตกกิ่งออกข้าง (ร่าง 1 ธ.ค. 2026)
const fs = require('fs'), path = require('path');
// columns (x): 0 กิ่งซ้าย · 1 ⚔️ · 2 ช่อง ⚔️|🛡️ · 3 🛡️ · 4 ช่อง 🛡️|❤️ · 5 ❤️ · 6 ช่อง ❤️|⚡ · 7 ⚡ · 8 กิ่งขวา
const ROWS = [1, 4, 8, 11, 14, 17, 20, 23, 26, 30, 35, 40, 45];          // row i = Lv ROWS[i]
const TRUNKS = [
  { k: 'atk', ic: '⚔️', n: 'โจมตี', col: 1, c: '#e0663f', sub: '⚔️ ATK · 💥 คริ' },
  { k: 'def', ic: '🛡️', n: 'ป้องกัน', col: 3, c: '#6f9fd8', sub: '🛡️ DEF · 🧱 อึด' },
  { k: 'hp', ic: '❤️', n: 'เลือด', col: 5, c: '#e05a7a', sub: '❤️ HP (หัวใจวิญญาณเดิม)' },
  { k: 'en', ic: '⚡', n: 'พลังงาน', col: 7, c: '#e8c040', sub: '⚡ พลังงาน · 👟 ความเร็ว' },
];
// stat kinds: icon, name, effect per rank
const K = {
  atk: ['⚔️', 'แขนแรง', '+4 ATK'], crit: ['💥', 'จุดอ่อน', 'คริ +1%'], critd: ['🎯', 'คมกริบ', 'แรงคริ +7% (×1.5 → ×1.71)'],
  def: ['🛡️', 'ผิวหนา', '+4 DEF'], grit: ['🧱', 'ไม่ยอมล้ม', 'HP<30%: DEF +5%'], still: ['🗿', 'มั่นคง', 'ตีธรรมดาไม่สะดุ้ง'],
  hp: ['❤️', 'หัวใจ', '+20 HP'],
  en: ['⚡', 'ลมหายใจยาว', '+3 ⚡ สูงสุด'], spd: ['👟', 'ฝีเท้า', 'เดิน/วิ่ง +1%'], refill: ['🌬️', 'ฟื้นไว', 'เวลาเติม ⚡ −3%'], light: ['🪶', 'ตัวเบา', '⚡ พุ่ง/วิ่ง/ว่าย −3%'], tire: ['🌪️', 'ไม่รู้เหนื่อย', '💦 เหนื่อยหายเร็ว ×2'],
};
// per trunk: one [kind, ranks] per row
const KCOST = { still: 3, tire: 3 };   // one-off effects cost 3 (= 1 level of points)
const T = {
  atk: [['atk', 6], ['crit', 3], ['atk', 6], ['crit', 3], ['atk', 3], ['crit', 3], ['atk', 6], ['crit', 3], ['atk', 3], ['critd', 3], ['atk', 3], ['crit', 3], ['atk', 3]],
  def: [['def', 3], ['def', 3], ['def', 3], ['def', 3], ['def', 3], ['grit', 3], ['def', 3], ['def', 3], ['grit', 3], ['def', 3], ['def', 3], ['still', 1], ['def', 3]],
  hp: [['hp', 5], ['hp', 5], ['hp', 5], ['hp', 3], ['hp', 5], ['hp', 2], ['hp', 5], ['hp', 3], ['hp', 5], ['hp', 2], ['hp', 5], ['hp', 2], ['hp', 3]],
  en: [['en', 6], ['spd', 3], ['en', 3], ['refill', 3], ['spd', 3], ['en', 3], ['light', 3], ['spd', 3], ['refill', 3], ['en', 3], ['light', 3], ['spd', 3], ['tire', 1]],
};
// skills: column, host trunks, rows of Lv1/Lv2/Lv3/Lv4, trunk ranks needed, texts
const SK = [
  { k: 'l', ic: '⚡', n: 'สายฟ้า', col: 0, host: ['atk'], rows: [3, 6, 10, 12], need: [15, 30, 42], c: '#e8c040', act: 'กด (วงล้อ X)', story: 'ชนะปลาไหลไฟฟ้า นาวาลี (`S.has.bolt`)',
    e: ['รอบตัว 10 ม. · ATK×1.5 − DEF×0.6 · มึน 1.5 วิ · พัก 90 วิ', 'ATK×1.9 · 12 ม. · มึน 2 วิ · พัก 75 วิ'],
    a: ['⛓️', 'สายฟ้าลูกโซ่', 'กระโดดต่อ 4 ตัว (ตัวถัดไป −20%) · ไกล 18 ม.'], b: ['⛈️', 'พายุ 3 ฟาด', 'ฟาด 3 ครั้ง ห่าง 1 วิ · ครั้งละ 70% · 12 ม.'] },
  { k: 'b', ic: '💥', n: 'ระเบิดพลัง', col: 2, host: ['atk', 'def'], rows: [2, 6, 10, 12], need: [18, 42, 66], c: '#f08a3c', act: 'กด (วงล้อ X)', story: '',
    e: ['ATK/DEF +15% · 30 วิ · พัก 3 นาที', 'ATK/DEF +25% · 40 วิ · พัก 2.5 นาที · ตอนเปิดผลักศัตรู 3 ม.'],
    a: ['🔥', 'บ้าคลั่ง (บุก)', 'ATK +40% · DEF +10% · ตีโดนระหว่างเปิด ⚡ +3'], b: ['🗿', 'หินผา (รับ)', 'DEF +40% · ATK +10% · ไม่สะดุ้ง · ดาเมจขั้นต่ำที่โดน 15% → 10%'] },
  { k: 'u', ic: '🌳', n: 'ตายแล้วรีเลือด', col: 4, host: ['def', 'hp'], rows: [3, 6, 10, 12], need: [18, 42, 66], c: '#5cbf6a', act: 'ติดตัว', story: 'อัญมณี 7 เม็ดรอบต้นไม้แห่งฤดูกาล (`S.has.treeBless`)', hidden: 1,
    e: ['❤️ หมด → ฟื้น 50% · พัก 6 นาที', 'ฟื้น 100% · พัก 4 นาที'],
    a: ['✨', 'อมตะชั่วครู่', 'ฟื้นแล้วไม่โดนดาเมจ 3 วิ + DEF +30% 10 วิ'], b: ['🌊', 'คลื่นชีวิต', 'ฟื้นแล้วผลักศัตรู 5 ม. · มึน 1.5 วิ · ดาเมจ HP สูงสุด×20%'] },
  { k: 'f', ic: '🦅', n: 'บิน', col: 8, host: ['en'], rows: [2, 6, 10, 12], need: [12, 24, 33], c: '#5fb3e0', act: 'กด (วงล้อ X)', story: '',
    e: ['บินขึ้น 16 ม. · พัก 60 วิ', 'บินขึ้น 24 ม. · พัก 45 วิ · ร่อนต่อ ⚡ −30%'],
    a: ['🦅', 'โฉบโจมตี', 'กลางอากาศกด X = พุ่งลง ATK×2.0 รอบ 3 ม. · มึน 1 วิ'], b: ['🪽', 'บินไกล', 'ลอยค้าง 8 วิ · ร่อน ⚡ −50% · ลมร้อนยกสูง ×2'] },
];
const COST = [8, 10, 12];
// future skill stubs: column, row, hosts
const STUBS = [{ id: 'x_new1', col: 6, row: 4, host: ['hp', 'en'] }, { id: 'x_new2', col: 6, row: 9, host: ['hp', 'en'] }];

const nodes = [{ id: 'root', kind: 'root', lv: 1, pos: { col: 4, row: -1 }, links: [], cost: 0, maxRank: 0, ic: '🌱', n: 'เริ่มต้น', effect: 'ได้ฟรี · แยก 4 ลำต้น' }], E = [];
const tid = (k, i) => `${k}_${String(i + 1).padStart(2, '0')}`;
for (const t of TRUNKS) T[t.k].forEach(([kind, r], i) => {
  const [ic, n, e] = K[kind];
  nodes.push({ id: tid(t.k, i), kind: 'stat', trunk: t.k, stat: kind, lv: ROWS[i], pos: { col: t.col, row: i }, links: [], cost: KCOST[kind] || 1, maxRank: r, ic, n, effect: e + (r > 1 ? '/ขั้น' : '') });
  E.push([i ? tid(t.k, i - 1) : 'root', tid(t.k, i)]);
});
for (const s of SK) {
  const id = j => `${s.k}_sk${j}`;
  [1, 2].forEach(j => nodes.push({ id: id(j), kind: 'skill', skill: s.k, sk: j, lv: ROWS[s.rows[j - 1]], pos: { col: s.col, row: s.rows[j - 1] }, links: [], cost: COST[j - 1], maxRank: 1, ic: s.ic, n: `${s.n} Lv${j}`, effect: s.e[j - 1], need: { from: s.host, n: s.need[j - 1] }, ...(j === 1 && s.story ? { story: s.story } : {}), ...(s.hidden ? { hidden: 1 } : {}) }));
  for (const h of s.host) E.push([tid(h, s.rows[0]), id(1)]);
  E.push([id(1), id(2)]);
  for (const [j, d] of [['a', s.a], ['b', s.b]]) {
    nodes.push({ id: id('3' + j), kind: 'branch', skill: s.k, sk: 3, lv: ROWS[s.rows[2]], pos: { col: s.col + (j === 'a' ? -.34 : .34), row: s.rows[2] }, links: [], cost: COST[2], maxRank: 1, ic: d[0], n: `${s.n} Lv3 · ${d[1]}`, effect: d[2], need: { from: s.host, n: s.need[2] }, excl: id('3' + (j === 'a' ? 'b' : 'a')), ...(s.hidden ? { hidden: 1 } : {}) });
    E.push([id(2), id('3' + j)]);
    nodes.push({ id: id('4' + j), kind: 'future', skill: s.k, lv: ROWS[s.rows[3]], pos: { col: s.col + (j === 'a' ? -.34 : .34), row: s.rows[3] }, links: [], cost: 0, maxRank: 0, ic: '…', n: `${s.n} Lv4 (อนาคต)`, effect: 'รอผู้ออกแบบ' });
    E.push([id('3' + j), id('4' + j)]);
  }
}
for (const x of STUBS) { nodes.push({ id: x.id, kind: 'future', lv: ROWS[x.row], pos: { col: x.col, row: x.row }, links: [], cost: 0, maxRank: 0, ic: '＋', n: 'สกิลใหม่ (อนาคต)', effect: 'ต่อได้ทุกลำต้น/ทุกคู่' }); for (const h of x.host) E.push([tid(h, x.row), x.id]) }
// Lv1 ring: cross-links between neighbouring trunks (radial core ring)
E.push(['atk_01', 'def_01'], ['def_01', 'hp_01'], ['hp_01', 'en_01'], ['en_01', 'atk_01']);
const by = Object.fromEntries(nodes.map(n => [n.id, n]));
for (const [a, b] of E) { if (!by[a] || !by[b]) throw new Error(a + ' ' + b); by[a].links.push(b); by[b].links.push(a) }
const out = `/* KEALEE · ต้นไม้สกิล: 4 ลำต้นค่าพลัง + สกิลแตกกิ่ง (ร่าง 1 ธ.ค. 2026 · ยังไม่อนุมัติ) — สร้างจาก skilltree-gen.js (แก้ที่นั่น)
   kind: root · stat (○ บนลำต้น) · skill (⬡ Lv1/Lv2) · branch (⬡ Lv3 เลือก 1 ใน 2 · excl) · future (อนาคต)
   pos.col: 0 กิ่งซ้าย · 1 ⚔️ · 2 ระหว่าง ⚔️🛡️ · 3 🛡️ · 4 ระหว่าง 🛡️❤️ · 5 ❤️ · 6 ระหว่าง ❤️⚡ · 7 ⚡ · 8 กิ่งขวา · pos.row = ชั้นเลเวล (rows)
   lv = เลเวลผู้เล่นขั้นต่ำ · links = ช่องติดกัน · cost = แต้ม/ขั้น · need = ต้องลงแต้มในลำต้น from รวม n แต้ม · แต้ม: 3/เลเวล + 1/บอสอาณาจักร = 154 · story = ต้องปลดล็อกในเรื่องด้วย · hidden = แสดงเป็น ❓ ??? จนกว่าจะได้ในเรื่อง */
const ST = {
  points: { lv: 147, boss: 7, perLv: 3 },
  rows: ${JSON.stringify(ROWS)},
  trunks: ${JSON.stringify(TRUNKS)},
  skills: ${JSON.stringify(SK.map(s => ({ k: s.k, ic: s.ic, n: s.n, c: s.c, act: s.act, host: s.host, need: s.need, ...(s.hidden ? { hidden: 1 } : {}) })))},
  nodes: [
${nodes.map(n => '    ' + JSON.stringify(n)).join(',\n')},
  ],
};
ST.total = () => ST.points.lv + ST.points.boss;
ST.trunkCost = k => ST.nodes.filter(n => n.trunk === k).reduce((s, n) => s + n.maxRank * n.cost, 0);
ST.skillCost = k => ST.nodes.filter(n => n.skill === k && (n.kind === 'skill' || n.id.endsWith('3a'))).reduce((s, n) => s + n.cost, 0);
if (typeof module !== 'undefined') module.exports = ST;
`;
fs.writeFileSync(path.join(__dirname, 'skilltree-data.js'), out);
const ST = require('./skilltree-data.js'); let tot = 0;
for (const t of TRUNKS) { const c = ST.trunkCost(t.k); tot += c; console.log(t.ic, t.n, 'nodes', T[t.k].length, 'cost', c) }
for (const s of SK) { const c = ST.skillCost(s.k); tot += c; console.log(s.ic, s.n, 'nodes', nodes.filter(n => n.skill === s.k && n.kind !== 'future').length, 'cost', c, 'need', s.host.join('+'), s.need.join('/')) }
const sum = k => nodes.filter(n => n.stat === k).reduce((a, n) => a + n.maxRank, 0);
console.log('total', tot, (tot / 154).toFixed(2), '× · nodes', nodes.length, '· HP', sum('hp') * 20, 'ATK', sum('atk') * 4, 'crit', sum('crit'), 'DEF', sum('def') * 4, 'EN', sum('en') * 3, 'spd', sum('spd'));
// check: trunk ranks available by each skill row ≥ need
for (const s of SK) s.rows.slice(0, 3).forEach((r, j) => { const have = s.host.reduce((a, h) => a + T[h].slice(0, r + 1).reduce((x, y) => x + y[1] * (KCOST[y[0]] || 1), 0), 0); if (have < s.need[j]) console.log('!! need too high', s.k, j + 1, have, s.need[j]) });
