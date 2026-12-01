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
  { k: 'l', ic: '⚡', n: 'สายฟ้า', col: 0, host: ['atk'], rows: [3, 6, 10, 12], need: [15, 27, 42], c: '#f3d34a', act: 'กด (วงล้อ X)', story: 'ชนะปลาไหลไฟฟ้า นาวาลี (`S.has.bolt`)',
    e: ['รอบตัว 10 ม. · ATK×1.5 − DEF×0.6 · มึน 1.5 วิ · พัก 90 วิ', 'ATK×1.9 · 12 ม. · มึน 2 วิ · พัก 75 วิ'],
    a: ['⛓️', 'สายฟ้าลูกโซ่', 'กระโดดต่อ 4 ตัว (ตัวถัดไป −20%) · ไกล 18 ม.'], b: ['⛈️', 'พายุ 3 ฟาด', 'ฟาด 3 ครั้ง ห่าง 1 วิ · ครั้งละ 70% · 12 ม.'] },
  { k: 'b', ic: '💥', n: 'ระเบิดพลัง', col: 2, host: ['atk', 'def'], rows: [2, 6, 10, 12], need: [18, 42, 66], c: '#f08a3c', act: 'กด (วงล้อ X)',
    e: ['ATK/DEF +15% · 30 วิ · พัก 3 นาที', 'ATK/DEF +25% · 40 วิ · พัก 2.5 นาที · ตอนเปิดผลักศัตรู 3 ม.'],
    a: ['🔥', 'บ้าคลั่ง (บุก)', 'ATK +40% · DEF +10% · ตีโดนระหว่างเปิด ⚡ +3'], b: ['🗿', 'หินผา (รับ)', 'DEF +40% · ATK +10% · ไม่สะดุ้ง · ดาเมจขั้นต่ำที่โดน 15% → 10%'] },
  { k: 'u', ic: '🌳', n: 'ตายแล้วรีเลือด', col: 4, host: ['def', 'hp'], rows: [3, 6, 10, 12], need: [18, 42, 66], c: '#5cbf6a', act: 'ติดตัว', story: 'อัญมณี 7 เม็ดรอบต้นไม้แห่งฤดูกาล (`S.has.treeBless`)', hidden: 1,
    e: ['❤️ หมด → ฟื้น 50% · พัก 6 นาที', 'ฟื้น 100% · พัก 4 นาที'],
    a: ['✨', 'อมตะชั่วครู่', 'ฟื้นแล้วไม่โดนดาเมจ 3 วิ + DEF +30% 10 วิ'], b: ['🌊', 'คลื่นชีวิต', 'ฟื้นแล้วผลักศัตรู 5 ม. · มึน 1.5 วิ · ดาเมจ HP สูงสุด×20%'] },
  { k: 'f', ic: '🦅', n: 'บิน', col: 8, host: ['en'], rows: [2, 6, 10, 12], need: [12, 24, 33], c: '#5fb3e0', act: 'กด (วงล้อ X)',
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
const out = `/* KEALEE · ต้นไม้สกิล (ร่าง 1 ธ.ค. 2026 · ยังไม่อนุมัติ) — สร้างจาก skilltree-gen.js (แก้ที่นั่น)
   กติกา: ช่องค่าพลัง ≤ 3 ขั้น (1 แต้ม/ขั้น) · ช่องสกิล 2 แต้ม ซื้อครั้งเดียว · แต้ม 3/เลเวล + 1/บอส = 154
   kind: root · stat (○ สีตามค่าพลังของช่อง · twig = กิ่งข้างลำต้น) · skill (⬡ Lv1/Lv2) · branch (⬡ Lv3 เลือก 1 ใน 2 · excl) · future
   trunk = ทาง (เอียงไปทางค่าพลังหนึ่ง แต่ปน) · pos.col: 0 กิ่งซ้าย · 1 ⚔️ · 2 ระหว่าง · 3 🛡️ · 4 ระหว่าง · 5 ❤️ · 6 ระหว่าง · 7 ⚡ · 8 กิ่งขวา (twig = ±0.42) · pos.row = ชั้นเลเวล (ครึ่งแถว = twig)
   need = ต้องลงแต้มในช่องของทาง from รวม n แต้ม (ค่าพลังอะไรก็ได้) · story = ต้องได้ในเรื่อง · hidden = แสดง ❓ ??? จนได้ในเรื่อง */
const ST = {
  points: { lv: 147, boss: 7, perLv: 3 },
  rows: ${JSON.stringify(ROWS)},
  kinds: ${JSON.stringify(Object.fromEntries(Object.entries(K).map(([k, v]) => [k, { ic: v[0], n: v[1], e: v[2], c: v[3] }])))},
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
