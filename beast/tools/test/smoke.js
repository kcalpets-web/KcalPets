// เล่นอัตโนมัติ + ภาพหน้าจอ: NODE_PATH=$(npm root -g) node beast/tools/test/smoke.js <out> [th|en]
// ต้องเปิด python3 -m http.server 8765 ที่ราก repo ก่อน
const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp', lang = process.argv[3] || 'th';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, locale: lang === 'en' ? 'en-US' : 'th-TH' });
  const errs = []; let fail = 0;
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const ok = (c, m) => { if (!c) fail++; console.log(c ? 'ok  ' : 'FAIL', m) };
  const shot = async n => { await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${lang}-${n}.png` }) };
  const thai = async () => { if (lang !== 'en') return; const t = await p.evaluate(() => document.body.innerText.replace(/ไทย/g, '')); ok(!/[\u0E00-\u0E7F]/.test(t), 'ไม่มีไทยในโหมดอังกฤษ ' + (t.match(/.{0,20}[\u0E00-\u0E7F]+.{0,20}/) || [''])[0]) };
  const closeModal = async () => { while (await p.isVisible('#modal.on')) { await p.click('#mOk, #mX'); await p.waitForTimeout(200) } };
  await p.goto('http://localhost:8765/beast/?fast=1'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  await shot('1-egg'); await thai();
  for (let i = 0; i < 6; i++) { await p.click('#cv'); await p.waitForTimeout(120) }
  await p.waitForTimeout(1200); await shot('2-hatched'); await thai();
  ok(await p.evaluate(() => __bw.S.stage) === 1, 'ฟักแล้ว ขั้น 1'); ok(await p.evaluate(() => { const f = __bw.S.form; return f.horns.length <= 4 && f.eyes >= 1 && f.eyes <= 3 }), 'สุ่มเขา 0–4 ตา 1–3');
  await closeModal();
  const dragFeed = async (id, shotName) => { const b = await p.locator(`[data-f="${id}"]`).boundingBox(); const c = await p.locator('#cv').boundingBox(); const k = await p.evaluate(() => __bw.beastLook().k);
    const mx = c.x + c.width / 2, my = c.y + (86 - 26 * k) / 96 * c.height;
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(b.x + b.width / 2 + (mx - b.x - b.width / 2) * i / 8, b.y + b.height / 2 + (my - b.y - b.height / 2) * i / 8);
    if (shotName) await shot(shotName); await p.mouse.up() };
  const feedN = async (ids) => { for (const id of ids) { await p.evaluate(id => { __bw.emptyBelly(); const S = __bw.S; if (!S.pl.includes(id)) { S.pl[0] = id; __bw.render() } }, id); await dragFeed(id); await p.waitForTimeout(1400) } };
  await feedN(['w_red', 'w_red']); await p.evaluate(() => __bw.emptyBelly()); await dragFeed('w_blue', '3b-dragging'); await p.waitForTimeout(1400); await shot('3-feeding-worms'); await thai();
  ok(await p.evaluate(() => document.querySelectorAll('[data-f]').length === 6 && new Set(__bw.S.pl).size === 6), 'จานสุ่ม 6 ใบ ไม่ซ้ำกัน');
  const n0 = await p.evaluate(() => __bw.S.cnt[1]); await p.click('[data-f]'); await p.waitForTimeout(300); ok(await p.evaluate(() => __bw.S.cnt[1]) === n0 && n0 === 3, 'แตะเฉย ๆ ไม่ป้อน · ลากเข้าปากถึงป้อน');
  await feedN(['w_red', 'w_blue', 'w_red', 'w_green', 'w_red', 'w_blue', 'w_purple']);
  await p.click('#bEvo'); await p.waitForTimeout(2600); await shot('4-evo1'); await thai();
  ok(await p.evaluate(() => __bw.S.eye) === 'red', 'ตาสีแดง (กินแดงมากสุด)'); await closeModal();
  await feedN(['f_grape', 'f_grape', 'f_grape', 'f_grape', 'f_peach', 'f_peach', 'f_banana', 'f_grape', 'f_peach', 'f_kiwi']);
  await p.click('#bEvo'); await p.waitForTimeout(2600); await shot('5-evo2'); await thai();
  ok(await p.evaluate(() => __bw.S.body) === 'purple' && await p.evaluate(() => __bw.S.belly2) === 'pink', 'ตัวม่วง ท้องชมพู'); await closeModal();
  const tabs = ['meat', 'dairy', 'veg', 'rice', 'bread'];
  const plan = [['meat', 'm_beef'], ['meat', 'm_chick'], ['dairy', 'd_cheese'], ['veg', 'v_corn'], ['rice', 'r_sticky'], ['bread', 'b_crois'], ['meat', 'm_beef'], ['meat', 'm_pork'], ['rice', 'r_white'], ['bread', 'b_bag'], ['dairy', 'd_duck'], ['meat', 'm_beef']];
  for (const [t, id] of plan) { await feedN([id]); if (id === 'd_cheese') await shot('6-feeding-food') }
  await thai();
  await p.click('#bEvo'); await p.waitForTimeout(2600); await shot('7-evo3'); await thai();
  ok(await p.evaluate(() => __bw.S.size) === 'l', 'อาหารหนัก → ตัวใหญ่');
  await closeModal(); await p.waitForTimeout(800); await shot('9-final'); await thai();
  await p.click('#bStat'); await shot('10-stats'); await thai(); await p.click('#mX');
  // รูปร่างสุ่ม 18 แบบ (ภาพรวม)
  const sheet = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 160 * 6; c.height = 160 * 3; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#78bb5c'; g.fillRect(0, 0, c.width, c.height);
    const cols = Object.keys(__bw.COLORS);
    for (let i = 0; i < 18; i++) { const st = Object.assign(__bw.fresh(), { stage: 4, size: ['s', 'm', 'l'][i % 3], form: __bw.rollForm(), eye: cols[i * 3 % 8], body: cols[(i * 5 + 1) % 8], belly2: cols[(i + 4) % 8] }); g.drawImage(__bw.drawBeast(__bw.beastLook(st), {}), (i % 6) * 160, Math.floor(i / 6) * 160, 160, 160) }
    return c.toDataURL() });
  require('fs').writeFileSync(`${out}/${lang}-11-sheet.png`, Buffer.from(sheet.split(',')[1], 'base64'));
  // ทุกจำนวนตา 1–8 × เขา 0–6 วาดได้ไม่ error
  ok(await p.evaluate(() => { for (let e = 1; e <= 3; e++) for (let h = 0; h <= 4; h++) __bw.drawBeast(__bw.beastLook(Object.assign(__bw.fresh(), { stage: 4, size: 'l', form: { horns: Array(h).fill(2), hc: 0, eyes: e } })), {}); return true }), 'วาดได้ครบ ตา 1–3 × เขา 0–4');
  // ลานประลอง
  await p.click('#bFight'); await shot('12-arena-menu'); await thai();
  await p.click('[data-n="3"]'); const e0 = await p.evaluate(() => __bw.R.energy); await p.waitForTimeout(3500); await shot('13-battle'); await thai();
  await p.evaluate(() => { document.getElementById('bSpd').click(); document.getElementById('bSpd').click() });
  await p.waitForFunction(() => !__bw.B, null, { timeout: 120000 }); await shot('14-result'); await thai();
  const c1 = await p.evaluate(() => __bw.R.coins); ok(c1 >= 0, 'จบการต่อสู้ เหรียญ ' + c1);
  await closeModal();
  // พลังงาน: เข้าสู้ใช้ ⚡1 · หมดแล้วกดไม่ได้ · ฟื้นตามเวลา (fast = 6 วิ/ช่อง)
  ok(e0 === 7, 'สู้ 3 ตัวใช้พลังงาน 3 (เหลือ 7)');
  await p.evaluate(() => { __bw.R.energy = 2; __bw.R.enT = Date.now(); __bw.render() }); await p.click('#bFight'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const d = [...document.querySelectorAll('[data-n]')].map(b => b.disabled); return !d[0] && !d[1] && d[2] && __bw.startBattle(3) === false && !__bw.B && __bw.R.energy === 2 }), 'พลังงาน 2 → สู้ 3 ตัวไม่ได้'); await shot('12b-no-energy'); await thai();
  await p.evaluate(() => { __bw.R.enT = Date.now() - 6000 * 3 - 100; __bw.enTick() });
  ok(await p.evaluate(() => __bw.R.energy) === 5, 'ฟื้นพลังงานตามเวลา (+3)'); await p.evaluate(() => { __bw.R.energy = 10; __bw.render() }); await closeModal();
  const sims = await p.evaluate(() => [1, 2, 3].map(n => __bw.simBattle(n).res)); ok(sims.every(r => r === 'win' || r === 'lose'), 'จำลองสู้ 1–3 ตัวจบได้ ' + sims);
  // ร้านไข่ + น้องหลายตัว
  await p.evaluate(() => { __bw.R.coins = 120 }); await p.click('#bMenu'); await shot('15-roster'); await thai();
  await p.click('#mBuy'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __bw.R.beasts.length === 2 && __bw.S.stage === 0 && __bw.R.coins === 20), 'ซื้อไข่ใบใหม่ได้ (เหลือ 20 เหรียญ)');
  await shot('16-new-egg'); await thai();
  await p.click('#bMenu'); await p.click('.rb[data-i="0"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __bw.S.stage === 4), 'สลับกลับไปตัวแรกได้');
  // เซฟ/โหลด
  await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => __bw.S.stage === 4 && __bw.S.size === 'l' && !!__bw.S.form), 'โหลดเซฟแล้วยังเป็นร่างสุดท้าย');
  // เซฟเก่า v1 ย้ายเป็นแบบหลายตัว
  await p.evaluate(() => { const b = __bw.fresh(); Object.assign(b, { v: 1, lang: 'th', stage: 2, form: { horns: [1], hc: 0, eyes: 2 }, name: 'เก่า' }); localStorage.setItem('beastwarrior_save_v1', JSON.stringify(b)) });
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.evaluate(() => __bw.R.v === 2 && __bw.R.beasts.length === 1 && __bw.S.name === 'เก่า' && __bw.S.stage === 2), 'ย้ายเซฟเก่า v1 ได้');
  ok(errs.length === 0, 'ไม่มี error ' + errs.join(' | '));
  await b.close(); process.exit(fail ? 1 : 0);
})();
