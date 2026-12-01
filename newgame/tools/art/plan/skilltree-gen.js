// node newgame/tools/art/plan/skilltree-gen.js → writes skilltree-data.js next to it
// KEALEE ต้นไม้สกิล 4 สาย (ร่าง 1 ธ.ค. 2026) · 1 สาย = 1 สกิล · ค่าพลังก่อน → สกิล Lv1 → ค่าพลัง → Lv2 → ค่าพลัง → Lv3 เลือก 1 ใน 2
const fs = require('fs'), path = require('path');
const LINES = [
  { k: 'f', ic: '🦅', n: 'บิน', col: '#5fb3e0', kind: 'กด (วงล้อ X)', theme: '⚡ พลังงาน · 👟 ความเร็ว' },
  { k: 'l', ic: '⚡', n: 'สายฟ้า', col: '#e8c040', kind: 'กด (วงล้อ X)', theme: '⚔️ โจมตี · 💥 คริ' },
  { k: 'b', ic: '💥', n: 'ระเบิดพลัง', col: '#e0663f', kind: 'กด (วงล้อ X)', theme: '⚔️ โจมตี · 🛡️ ป้องกัน' },
  { k: 'u', ic: '🌳', n: 'ตายแล้วรีเลือด', col: '#5cbf6a', kind: 'ติดตัว', theme: '❤️ เลือด · 🛡️ ป้องกัน' },
];
// rows: 0 root · 1–4 stats A · 5 skill Lv1 · 6–8 stats B · 9 skill Lv2 · 10–11 stats C · 12 Lv3 fork · 13 future
const ROW_LV = { 1: 1, 2: 3, 3: 5, 4: 7, 6: 13, 7: 16, 8: 18, 9: 20, 10: 26, 11: 30, 12: 35 };
// stat: [row, icon, name, effect/rank, maxRank]
const S = {
  f: [[1, '⚡', 'ลมหายใจยาว', '+10 ⚡ สูงสุด', 2], [2, '👟', 'ฝีเท้า', 'เดิน/วิ่ง +3%', 2], [3, '🌬️', 'ฟื้นไว', 'เวลาเติม ⚡ −10%', 2], [4, '❤️', 'หัวใจ', '+50 HP', 2],
      [6, '⚡', 'ลมหายใจยาว II', '+10 ⚡ สูงสุด', 2], [7, '🪶', 'ตัวเบา', '⚡ พุ่ง/วิ่ง/ว่าย −10%', 2], [8, '👟', 'ฝีเท้า II', 'เดิน/วิ่ง +3%', 2],
      [10, '⚡', 'ลมหายใจยาว III', '+10 ⚡ สูงสุด', 1], [11, '❤️', 'หัวใจ', '+50 HP', 2]],
  l: [[1, '⚔️', 'แขนแรง', '+12 ATK', 2], [2, '💥', 'จุดอ่อน', 'คริ +3%', 2], [3, '⚔️', 'แขนแรง II', '+12 ATK', 2], [4, '❤️', 'หัวใจ', '+50 HP', 2],
      [6, '⚔️', 'แขนแรง III', '+12 ATK', 2], [7, '💥', 'จุดอ่อน II', 'คริ +3%', 2], [8, '🎯', 'คมกริบ', 'แรงคริ ×1.5 → ×1.7', 1],
      [10, '💥', 'จุดอ่อน III', 'คริ +3%', 1], [11, '❤️', 'หัวใจ', '+50 HP', 2]],
  b: [[1, '⚔️', 'แขนแรง', '+12 ATK', 2], [2, '🛡️', 'ผิวหนา', '+10 DEF', 2], [3, '❤️', 'หัวใจ', '+50 HP', 2], [4, '🛡️', 'ผิวหนา II', '+10 DEF', 2],
      [6, '⚔️', 'แขนแรง II', '+12 ATK', 2], [7, '🛡️', 'ผิวหนา III', '+10 DEF', 2], [8, '❤️', 'หัวใจ', '+50 HP', 2],
      [10, '🧱', 'ไม่ยอมล้ม', 'HP<30%: DEF +15%', 1], [11, '❤️', 'หัวใจ', '+50 HP', 2]],
  u: [[1, '❤️', 'หัวใจแกร่ง', '+50 HP', 2], [2, '🛡️', 'ผิวหนา', '+10 DEF', 2], [3, '❤️', 'หัวใจแกร่ง II', '+50 HP', 2], [4, '❤️', 'หัวใจแกร่ง III', '+50 HP', 2],
      [6, '❤️', 'หัวใจทอง', '+50 HP', 2], [7, '🛡️', 'ผิวหนา II', '+10 DEF', 2], [8, '❤️', 'หัวใจทอง II', '+50 HP', 1],
      [10, '❤️', 'หัวใจนิรันดร์', '+50 HP', 2], [11, '❤️', 'หัวใจนิรันดร์ II', '+50 HP', 1]],
};
// skills: Lv1 (row 5) · Lv2 (row 9) · Lv3 a/b (row 12)
const K = {
  f: { lv1: 8, story: 'เสนอ: เควสเหยี่ยวที่เกาะ (รอผู้ออกแบบ)',
       s1: ['บิน Lv1', 'บินขึ้น 16 ม. · พัก 60 วิ'], s2: ['บิน Lv2', 'บินขึ้น 24 ม. · พัก 45 วิ · ร่อนต่อ ⚡ −30%'],
       a: ['🦅', 'โฉบโจมตี', 'กลางอากาศกด X = พุ่งลง ดาเมจ ATK×2.0 รอบ 3 ม. · มึน 1 วิ'], b: ['🪽', 'บินไกล', 'ลอยค้าง 8 วิ · ร่อน ⚡ −50% · ลมร้อนยกสูง ×2'] },
  l: { lv1: 10, story: 'ชนะปลาไหลไฟฟ้า นาวาลี (`S.has.bolt`)',
       s1: ['สายฟ้า Lv1', 'รอบตัว 10 ม. · ATK×1.5 − DEF×0.6 · มึน 1.5 วิ · พัก 90 วิ'], s2: ['สายฟ้า Lv2', 'ATK×1.9 · 12 ม. · มึน 2 วิ · พัก 75 วิ'],
       a: ['⛓️', 'สายฟ้าลูกโซ่', 'กระโดดต่อ 4 ตัว (ตัวถัดไป −20%) · ไกล 18 ม.'], b: ['⛈️', 'พายุ 3 ฟาด', 'ฟาด 3 ครั้ง ห่าง 1 วิ · ครั้งละ 70% · 12 ม.'] },
  b: { lv1: 8, story: 'เสนอ: ลานฝึก (`TRAIN`) หลังสอบยศ E (รอผู้ออกแบบ)',
       s1: ['ระเบิดพลัง Lv1', 'ATK/DEF +15% · 30 วิ · พัก 3 นาที'], s2: ['ระเบิดพลัง Lv2', 'ATK/DEF +25% · 40 วิ · พัก 2.5 นาที · ตอนเปิดผลักศัตรู 3 ม.'],
       a: ['🔥', 'บ้าคลั่ง (บุก)', 'ATK +40% · DEF +10% · ตีโดนระหว่างเปิด = ⚡ +3'], b: ['🗿', 'หินผา (รับ)', 'DEF +40% · ATK +10% · ไม่สะดุ้ง · ดาเมจขั้นต่ำที่โดน 15% → 10%'] },
  u: { lv1: 10, story: 'ต้นไม้แห่งฤดูกาล ซิลวาเรน (`S.has.treeBless`) · ดูคำถามข้อ 2',
       s1: ['ตายแล้วรีเลือด Lv1', '❤️ หมด → ฟื้น 50% · พัก 6 นาที'], s2: ['ตายแล้วรีเลือด Lv2', 'ฟื้น 100% · พัก 4 นาที'],
       a: ['✨', 'อมตะชั่วครู่', 'ฟื้นแล้วไม่โดนดาเมจ 3 วิ + DEF +30% 10 วิ'], b: ['🌊', 'คลื่นชีวิต', 'ฟื้นแล้วผลักศัตรู 5 ม. · มึน 1.5 วิ · ดาเมจ HP สูงสุด×20%'] },
};
const COST = { s1: 3, s2: 4, s3: 4 };
const nodes = [{ id: 'root', line: '', kind: 'root', lv: 1, pos: { col: 1.5, row: 0 }, links: [], cost: 0, maxRank: 0, ic: '🌱', n: 'เริ่มต้น', effect: 'ได้ฟรี · แยก 4 สาย' }];
const E = [];
LINES.forEach((L, c) => {
  const id = s => `${L.k}_${s}`; let prev = 'root';
  const add = (o, link = true) => { nodes.push(Object.assign({ line: L.k, links: [] }, o)); if (link) E.push([prev, o.id]); prev = o.id };
  const st = S[L.k], k = K[L.k];
  let i = 0;
  for (const [row, ic, n, effect, maxRank] of st) {
    if (row === 6) add({ id: id('sk1'), kind: 'skill', lv: k.lv1, pos: { col: c, row: 5 }, cost: COST.s1, maxRank: 1, ic: L.ic, n: k.s1[0], effect: k.s1[1], story: k.story, sk: 1 });
    if (row === 10) add({ id: id('sk2'), kind: 'skill', lv: 20, pos: { col: c, row: 9 }, cost: COST.s2, maxRank: 1, ic: L.ic, n: k.s2[0], effect: k.s2[1], sk: 2 });
    add({ id: id('s' + (++i)), kind: 'stat', lv: ROW_LV[row], pos: { col: c, row }, cost: 1, maxRank, ic, n, effect: effect + '/ขั้น' });
  }
  const last = prev;
  for (const [j, s] of [['a', k.a], ['b', k.b]]) {
    nodes.push({ id: id('sk3' + j), line: L.k, kind: 'branch', lv: 35, pos: { col: c + (j === 'a' ? -.27 : .27), row: 12 }, links: [], cost: COST.s3, maxRank: 1, ic: s[0], n: `${L.n} Lv3 · ${s[1]}`, effect: s[2], excl: id('sk3' + (j === 'a' ? 'b' : 'a')), sk: 3 });
    E.push([last, id('sk3' + j)]);
    nodes.push({ id: id('lv4' + j), line: L.k, kind: 'future', lv: 45, pos: { col: c + (j === 'a' ? -.27 : .27), row: 13 }, links: [], cost: 0, maxRank: 0, ic: '…', n: 'Lv4 (อนาคต)', effect: 'รอผู้ออกแบบ' });
    E.push([id('sk3' + j), id('lv4' + j)]);
  }
});
// cross-links between neighbouring lines (stat tiers only) → mix 2 lines
E.push(['f_s5', 'l_s5'], ['l_s7', 'b_s7'], ['b_s5', 'u_s5']);
const by = Object.fromEntries(nodes.map(n => [n.id, n]));
for (const [a, b] of E) { by[a].links.push(b); by[b].links.push(a) }
const pts = { lv: 49, boss: 7 };
const lineCost = k => nodes.filter(n => n.line === k && n.kind !== 'future' && !(n.kind === 'branch' && n.id.endsWith('b'))).reduce((s, n) => s + n.cost * n.maxRank, 0);
const out = `/* KEALEE · ต้นไม้สกิล 4 สาย (ร่าง 1 ธ.ค. 2026 · ยังไม่อนุมัติ) — สร้างจาก skilltree-gen.js (แก้ที่นั่น)
   1 สาย = 1 สกิล: ค่าพลัง → สกิล Lv1 → ค่าพลัง → Lv2 → ค่าพลัง → Lv3 เลือก 1 ใน 2 (excl)
   kind: root · stat (○) · skill (⬡ Lv1/Lv2) · branch (⬡ Lv3 แยก) · future (อนาคต)
   pos.col = สาย (0 บิน · 1 สายฟ้า · 2 ระเบิดพลัง · 3 ตายแล้วรีเลือด) · pos.row = ชั้น (บน→ล่าง)
   lv = เลเวลผู้เล่นขั้นต่ำ · links = ช่องติดกัน (กฎทางเดิน) · cost = แต้ม/ขั้น · story = ต้องปลดล็อกในเรื่องด้วย */
const ST = {
  points: ${JSON.stringify(pts)},
  lines: ${JSON.stringify(LINES)},
  rowLv: ${JSON.stringify({ ...ROW_LV, 5: 'Lv8–10', 13: 'อนาคต' })},
  nodes: [
${nodes.map(n => '    ' + JSON.stringify(n)).join(',\n')},
  ],
};
ST.total = () => ST.points.lv + ST.points.boss;
ST.lineCost = k => ST.nodes.filter(n => n.line === k && n.kind !== 'future' && !(n.kind === 'branch' && n.id.endsWith('b'))).reduce((s, n) => s + n.cost * n.maxRank, 0);
if (typeof module !== 'undefined') module.exports = ST;
`;
fs.writeFileSync(path.join(__dirname, 'skilltree-data.js'), out);
let tot = 0; for (const L of LINES) { const c = lineCost(L.k); tot += c; console.log(L.ic, L.n, 'nodes', nodes.filter(n => n.line === L.k && n.kind !== 'future').length, 'cost', c) }
const r = re => nodes.filter(n => n.kind === 'stat' && re.test(n.effect)).reduce((s, n) => s + n.maxRank, 0);
console.log('total', tot, (tot / 56).toFixed(2), '× · HP', r(/HP$|HP\//) * 50, 'ATK', r(/ATK/) * 12, 'DEF', r(/\+10 DEF/) * 10, 'EN', r(/⚡ สูงสุด/) * 10, '· nodes', nodes.length);
