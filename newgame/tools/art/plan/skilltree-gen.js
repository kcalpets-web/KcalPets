// generates newgame/tools/art/plan/skilltree-data.js (web version)
const fs = require('fs');
const LV = { 0: 1, 1: 1, 1.5: 4, 2: 8, 2.5: 11, 3: 14, 3.5: 17, 4: 20, 4.5: 23, 5: 26, 5.5: 29, 6: 32, 6.5: 35, 7: 38, 7.5: 41, 8: 44, 9: 46 };
// [id, type, size, col, row, maxRank, cost, icon, name, effect, extra]
const N = [
  ['start', 'X', 'b', 0, 2, 0, 0, '🌱', 'เริ่มต้น', 'ได้ฟรี · ทุกเส้นเริ่มที่นี่'],
  // top spur
  ['e_arDef', 'E', 'm', 2, 0, 1, 1, '🥋', 'ชุดแน่น', 'DEF จากหมวก+ชุด+กางเกง +12%'],
  ['p_en2', 'P', 'm', 3, 0, 1, 1, '🌬️', 'ฟื้นไว', 'เวลาเติม ⚡ −20% (8 → 6.4 วิ)'],
  ['p_light', 'P', 'm', 7, 0, 1, 1, '🪶', 'ตัวเบา', '⚡ ของพุ่ง/วิ่ง/ว่าย −20%'],
  ['p_capEn', 'P', 'b', 9, 0, 1, 3, '🌪️', 'ไม่รู้เหนื่อย', '+20 ⚡ · 💦 เหนื่อยหายเร็ว ×2', { cap: 1, lv: 46 }],
  // row 1 · top lane: body + defence gear
  ['p_hp1', 'P', 'm', 1, 1, 3, 1, '❤️', 'หัวใจแกร่ง I', '+50 HP/ขั้น'],
  ['m_def1', 'P', 's', 1.5, 1, 2, 1, '🛡️', 'ผิวหนา', '+10 DEF/ขั้น'],
  ['e_shParry', 'E', 'm', 2, 1, 2, 1, '⏱️', 'ปัดแม่น', 'ช่วงปัด +60 มิลลิวิ/ขั้น (300 → 420)'],
  ['m_hp2', 'P', 's', 2.5, 1, 2, 1, '❤️', 'หัวใจ', '+50 HP/ขั้น'],
  ['p_grit', 'P', 'm', 3, 1, 2, 1, '🧱', 'ไม่ยอมล้ม', 'HP < 30%: DEF +15%/ขั้น'],
  ['m_def2', 'P', 's', 3.5, 1, 2, 1, '🛡️', 'ผิวหนา', '+10 DEF/ขั้น'],
  ['e_shCounter', 'E', 'm', 4, 1, 1, 1, '↩️', 'สวนกลับ', 'สวน ×2 → ×2.5 · ช่วงสวน +0.4 วิ'],
  ['m_hp3', 'P', 's', 4.5, 1, 3, 1, '❤️', 'หัวใจ', '+50 HP/ขั้น'],
  ['e_arMove', 'E', 'm', 5, 1, 1, 1, '👣', 'คล่องในเกราะ', 'ใส่ชุดครบ 3 ชิ้น เดิน +6%'],
  ['m_def3', 'P', 's', 5.5, 1, 2, 1, '🛡️', 'ผิวหนา', '+10 DEF/ขั้น'],
  ['e_shCap', 'E', 'b', 6, 1, 1, 2, '🏰', 'กำแพงเหล็ก', 'ถือโล่กด B ด้านหน้า ดาเมจ −50% · ปัดแม่น +10 ⚡'],
  ['m_hp4', 'P', 's', 6.5, 1, 3, 1, '❤️', 'หัวใจ', '+50 HP/ขั้น'],
  ['p_hp2', 'P', 'm', 7, 1, 3, 1, '❤️', 'หัวใจแกร่ง II', '+50 HP/ขั้น'],
  ['m_def4', 'P', 's', 7.5, 1, 2, 1, '🛡️', 'ผิวหนา', '+10 DEF/ขั้น'],
  ['e_arCap', 'E', 'b', 8, 1, 1, 2, '🗻', 'ภูผา', 'ใส่ชุดครบ: ดาเมจขั้นต่ำที่โดน 15% → 10%'],
  ['p_capTitan', 'P', 'b', 9, 1, 1, 3, '🗿', 'ร่างยักษ์', 'HP รวม +6% · ตีธรรมดาไม่สะดุ้ง', { cap: 1, lv: 48 }],
  // connectors between rows
  ['c_kb', 'E', 's', 1.5, 1.5, 1, 1, '💨', 'กระแทก', 'สองมือ: กระเด็น +1 ม. · กวาด +20%'],
  ['c_all', 'P', 's', 4.5, 1.5, 1, 1, '🤸', 'ฝึกรอบด้าน', '+6 ATK · +5 DEF'],
  ['c_smith', 'E', 's', 1.5, 2.5, 1, 1, '🔨', 'ลูกค้าประจำ', 'ค่าอัปเลเวลอุปกรณ์ (🪙) −10%'],
  ['c_forge', 'E', 's', 5.5, 2.5, 1, 1, '⚒️', 'มือหลอม', 'หลอมรวม 5 ชิ้น: โอกาสขึ้นขอบ +5%'],
  ['c_refund', 'E', 's', 7.5, 2.5, 1, 1, '♻️', 'เก็บลูกคืน', 'ธนู: 25% ไม่เสียลูกธนู'],
  // row 2 · middle lane: offence + melee weapons
  ['p_atk1', 'P', 'm', 1, 2, 2, 1, '⚔️', 'แขนแรง', '+12 ATK/ขั้น'],
  ['e_1hCrit', 'E', 's', 1.5, 2, 1, 1, '🎯', 'คมแม่น', 'มือเดียว: คริ +8%'],
  ['e_spReach', 'E', 'm', 2, 2, 1, 1, '📏', 'ด้ามยาว', 'หอก: ระยะ +0.8 ม. (3.3 → 4.1)'],
  ['m_atk2', 'P', 's', 2.5, 2, 2, 1, '⚔️', 'แขนแรง', '+12 ATK/ขั้น'],
  ['e_combo', 'E', 'b', 3, 2, 1, 2, '🗡️', 'คอมโบ 4', 'มือเดียว: คอมโบ 3 → 4 จังหวะ (ตีที่ 4 ×1.5)'],
  ['m_crit', 'P', 's', 3.5, 2, 2, 1, '💥', 'จุดอ่อน', 'คริ +5%/ขั้น (คริ = ×1.5)'],
  ['e_pierce', 'E', 'm', 4, 2, 1, 1, '🔱', 'แทงทะลุ', 'หอก: โดนตัวที่ 2 ในแนว (70%)'],
  ['m_atk3', 'P', 's', 4.5, 2, 2, 1, '⚔️', 'แขนแรง', '+12 ATK/ขั้น'],
  ['e_charge', 'E', 'm', 5, 2, 1, 1, '🔋', 'ชาร์จฟัน', 'สองมือ: ค้าง A 1 วิ = ×2.0 (⚡ 15)'],
  ['m_atk4', 'P', 's', 5.5, 2, 2, 1, '⚔️', 'แขนแรง', '+12 ATK/ขั้น'],
  ['e_2hCap', 'E', 'b', 6, 2, 1, 2, '🌋', 'แผ่นดินแยก', 'สองมือ: ชาร์จ = คลื่น 3 ม. มึน 1 วิ · เดินช้า .82 → .95'],
  ['m_hp5', 'P', 's', 6.5, 2, 3, 1, '❤️', 'หัวใจ', '+50 HP/ขั้น'],
  ['e_spCap', 'E', 'b', 7, 2, 1, 2, '🌀', 'พายุหอก', 'หอก: ทุก 3 แทง พุ่ง 4 ม. ข้าม DEF 30%'],
  ['m_hp6', 'P', 's', 7.5, 2, 3, 1, '❤️', 'หัวใจ', '+50 HP/ขั้น'],
  ['e_1hCap', 'E', 'b', 8, 2, 1, 2, '💃', 'ระบำดาบ', 'มือเดียว: ATK +8% · ช่วงต่อคอมโบ 950 → 1,300 มิลลิวิ'],
  ['p_capFury', 'P', 'b', 9, 2, 1, 3, '🔥', 'ใจนักสู้', 'จบคอมโบหรือปัดแม่น → ATK +12% 6 วิ', { cap: 1, lv: 50 }],
  // row 3 · bottom lane: skills + bow + utility
  ['s_glide1', 'S', 'm', 1, 3, 2, 1, '🍃', 'ใบไม้เบา', 'ร่อน ⚡ −2/วิ ต่อขั้น (8 → 4)'],
  ['m_en1', 'P', 's', 1.5, 3, 2, 1, '⚡', 'ลมหายใจยาว', '+10 ⚡ สูงสุด/ขั้น'],
  ['s_ride1', 'S', 'm', 2, 3, 2, 1, '🐴', 'ขี่คล่อง', 'ม้า/อูฐ เร็ว +7.5%/ขั้น (ควบ 11.5 → 13.2)'],
  ['m_en2', 'P', 's', 2.5, 3, 2, 1, '⚡', 'ลมหายใจยาว', '+10 ⚡ สูงสุด/ขั้น'],
  ['s_bolt1', 'S', 'm', 3, 3, 2, 1, '⚡', 'สายฟ้าแรง', 'สายฟ้า: ดาเมจ +0.3×ATK/ขั้น (1.5 → 2.1)'],
  ['e_bowDraw', 'E', 's', 3.5, 3, 1, 1, '🏹', 'ง้างไว', 'ธนู: ง้างเต็มเร็ว −30% (.6 → .42 วิ)'],
  ['s_tree1', 'S', 'm', 4, 3, 2, 1, '🌳', 'พรเร็ว', 'พรต้นไม้: พัก −60 วิ/ขั้น (6:00 → 4:00)'],
  ['s_glide2', 'S', 's', 4.5, 3, 1, 1, '🪁', 'ลมส่ง', 'ร่อน: ตกช้าลง −0.5 ม./วิ · เร็ว +0.8'],
  ['s_bolt2', 'S', 'm', 5, 3, 2, 1, '🌩️', 'สายฟ้ากว้าง', 'สายฟ้า: รัศมี +1.5 ม. · มึน +0.5 วิ ต่อขั้น'],
  ['s_cd', 'S', 's', 5.5, 3, 1, 1, '⏳', 'สมาธิ', 'พักทุกสกิล −8%'],
  ['s_capBolt', 'S', 'b', 6, 3, 1, 2, '⛈️', 'พายุลูกโซ่', 'หลังฟาด 8 วิ: ตีทุกครั้ง +20% ATK เป็นสายฟ้า'],
  ['s_tree2', 'S', 's', 6.5, 3, 1, 1, '🌱', 'รากหยั่ง', 'ฟื้นด้วยพรแล้ว: ไม่โดนดาเมจ 3 วิ + ผลักศัตรู 4 ม.'],
  ['s_ride2', 'S', 'm', 7, 3, 1, 1, '🐎', 'คู่ใจ', 'ฝึกม้าง่ายขึ้น · ผิวปากเรียกม้า/อูฐ 60 ม.'],
  ['m_en3', 'P', 's', 7.5, 3, 1, 1, '⚡', 'ลมหายใจยาว', '+10 ⚡ สูงสุด/ขั้น'],
  ['e_bowCap', 'E', 'b', 8, 3, 1, 2, '🦅', 'ตาเหยี่ยว', 'ธนู: ง้างเต็ม ×1.3 + ทะลุ 1 ตัว'],
  ['s_capWind', 'S', 'b', 9, 3, 1, 3, '🌬️', 'นักเดินลม', 'ร่อน 5 วิแรกไม่เสีย ⚡ · ลงพื้น = คลื่นลม 3 ม.', { cap: 1, lv: 46 }],
  // bottom spur · the designer's new skills
  ['s_new1', 'S', 'm', 2, 4, 1, 2, '❔', 'สกิลใหม่ 1', 'รอผู้ออกแบบ', { tbd: 1 }],
  ['s_new2', 'S', 'm', 4, 4, 1, 2, '❔', 'สกิลใหม่ 2', 'รอผู้ออกแบบ', { tbd: 1 }],
  ['s_new3', 'S', 'm', 6, 4, 1, 2, '❔', 'สกิลใหม่ 3', 'รอผู้ออกแบบ', { tbd: 1 }],
  ['s_new4', 'S', 'b', 8, 4, 1, 3, '❔', 'สกิลใหม่ 4', 'รอผู้ออกแบบ (ปลายทาง)', { tbd: 1, cap: 1 }],
];
const E = [
  // start bus
  ['start', 'p_hp1'], ['start', 'p_atk1'], ['start', 's_glide1'],
  // lanes
  ...['p_hp1 m_def1 e_shParry m_hp2 p_grit m_def2 e_shCounter m_hp3 e_arMove m_def3 e_shCap m_hp4 p_hp2 m_def4 e_arCap p_capTitan',
    'p_atk1 e_1hCrit e_spReach m_atk2 e_combo m_crit e_pierce m_atk3 e_charge m_atk4 e_2hCap m_hp5 e_spCap m_hp6 e_1hCap p_capFury',
    's_glide1 m_en1 s_ride1 m_en2 s_bolt1 e_bowDraw s_tree1 s_glide2 s_bolt2 s_cd s_capBolt s_tree2 s_ride2 m_en3 e_bowCap s_capWind',
    'e_arDef p_en2', 'p_light p_capEn', 's_new1 s_new2 s_new3 s_new4'].flatMap(l => { const a = l.split(' '); return a.slice(1).map((x, i) => [a[i], x]) }),
  // spurs
  ['e_shParry', 'e_arDef'], ['p_grit', 'p_en2'], ['p_hp2', 'p_light'],
  ['s_ride1', 's_new1'], ['s_tree1', 's_new2'], ['s_capBolt', 's_new3'], ['e_bowCap', 's_new4'],
  // ramps
  ['p_hp1', 'c_kb'], ['c_kb', 'e_spReach'], ['p_atk1', 'c_smith'], ['c_smith', 's_ride1'],
  ['e_shCounter', 'c_all'], ['c_all', 'e_charge'], ['e_charge', 'c_forge'], ['c_forge', 's_capBolt'],
  ['e_spCap', 'c_refund'], ['c_refund', 'e_bowCap'],
  // straight cross-links
  ['p_grit', 'e_combo'], ['e_shCap', 'e_2hCap'], ['e_arCap', 'e_1hCap'], ['e_spReach', 's_ride1'], ['e_pierce', 's_tree1'], ['e_spCap', 's_ride2'],
];
const nodes = N.map(([id, type, size, col, row, maxRank, cost, ic, n, effect, x = {}]) => ({ id, type, size, lv: x.lv || LV[col], pos: { col, row }, links: [], cost, maxRank, ic, n, effect, ...(x.cap ? { cap: 1 } : {}), ...(x.tbd ? { tbd: 1 } : {}) }));
const by = Object.fromEntries(nodes.map(n => [n.id, n]));
for (const [a, b] of E) { if (!by[a] || !by[b]) throw new Error('bad edge ' + a + ' ' + b); by[a].links.push(b); by[b].links.push(a) }
for (const n of nodes) if (!n.links.length) throw new Error('lonely ' + n.id);
const body = `/* KEALEE · ต้นไม้สกิลแบบใยเดียว (แผน 1 ธ.ค. 2026 · ยังไม่อนุมัติ) — ข้อมูลเดียวกับ docs/plan-skilltree.md
   สร้างจากสคริปต์ · ใช้โดย skilltree.html (ผังภาพ) · skilltree-mock.html (หน้าจอจำลอง)
   type: P 💪 กายภาพ · S ✨ สกิล · E 🗡️ อุปกรณ์ · X จุดเริ่ม  ·  size: s เล็ก · m กลาง · b ใหญ่
   lv = เลเวลผู้เล่นขั้นต่ำ · pos.col = แถบเลเวล (0 เริ่ม … 9 ปลายทาง) · pos.row = เลน (0 บนสุด … 4 ล่างสุด)
   links = ช่องที่ติดกัน (กฎทางเดิน: ซื้อได้เมื่อเลเวลถึง และติดกับช่องที่มีแล้ว) · cost = แต้มต่อขั้น · maxRank = ขั้นสูงสุด */
const ST = {
  points: { lv: 49, boss: 7 },
  types: { P: { icon: '💪', name: 'กายภาพ', col: '#d9573f' }, S: { icon: '✨', name: 'สกิล', col: '#8a5ad8' }, E: { icon: '🗡️', name: 'อุปกรณ์', col: '#2f8f7a' }, X: { icon: '🌱', name: 'เริ่ม', col: '#6d6257' } },
  bands: [[1, 'Lv1–5'], [2, 'Lv8'], [3, 'Lv14'], [4, 'Lv20'], [5, 'Lv26'], [6, 'Lv32'], [7, 'Lv38'], [8, 'Lv44'], [9, 'Lv46–50']],
  lanes: [[0, 'ชุดเกราะ · พลังงาน'], [1, '🛡️ อึด · ป้องกัน'], [2, '⚔️ โจมตี · อาวุธ'], [3, '✨ สกิล · ธนู'], [4, '❔ สกิลใหม่']],
  nodes: [
${nodes.map(n => '    ' + JSON.stringify(n).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'")).join(',\n')},
  ],
};
ST.total = () => ST.points.lv + ST.points.boss;
ST.cost = f => ST.nodes.filter(f || (() => 1)).reduce((s, n) => s + n.maxRank * n.cost, 0);
if (typeof module !== 'undefined') module.exports = ST;
`;
fs.writeFileSync(process.argv[2], body);
const sum = f => nodes.filter(f).reduce((s, n) => s + n.maxRank * n.cost, 0);
console.log('nodes', nodes.length - 1, 'edges', E.length);
for (const t of 'PSE') console.log(t, nodes.filter(n => n.type === t).length, 'cost', sum(n => n.type === t), 's/m/b', ['s', 'm', 'b'].map(z => nodes.filter(n => n.type === t && n.size === z).length).join('/'));
console.log('size', ['s', 'm', 'b'].map(z => z + ':' + nodes.filter(n => n.type !== 'X' && n.size === z).length).join(' '));
console.log('total', sum(() => 1), 'tbd', sum(n => n.tbd), 'ratio', (sum(() => 1) / 56).toFixed(2));
const st = k => nodes.filter(n => n.effect.startsWith(k)).reduce((s, n) => s + n.maxRank, 0);
console.log('HP ranks', st('+50 HP'), 'ATK', st('+12 ATK'), 'DEF', st('+10 DEF'), 'EN', st('+10 ⚡'));
