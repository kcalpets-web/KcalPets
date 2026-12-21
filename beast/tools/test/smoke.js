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
  ok(await p.evaluate(() => __bw.S.stage) === 1, 'ฟักแล้ว ขั้น 1');
  await closeModal();
  const feedN = async (ids) => { for (const id of ids) { await p.evaluate(() => __bw.emptyBelly()); await p.click(`[data-f="${id}"]`); await p.waitForTimeout(1400) } };
  await feedN(['w_red', 'w_red', 'w_blue']); await shot('3-feeding-worms'); await thai();
  await feedN(['w_red', 'w_blue', 'w_red', 'w_green', 'w_red', 'w_blue', 'w_purple']);
  await p.click('#bEvo'); await p.waitForTimeout(2600); await shot('4-evo1'); await thai();
  ok(await p.evaluate(() => __bw.S.eye) === 'red', 'ตาสีแดง (กินแดงมากสุด)'); await closeModal();
  await feedN(['f_grape', 'f_grape', 'f_grape', 'f_grape', 'f_peach', 'f_peach', 'f_banana', 'f_grape', 'f_peach', 'f_kiwi']);
  await p.click('#bEvo'); await p.waitForTimeout(2600); await shot('5-evo2'); await thai();
  ok(await p.evaluate(() => __bw.S.body) === 'purple' && await p.evaluate(() => __bw.S.belly2) === 'pink', 'ตัวม่วง ท้องชมพู'); await closeModal();
  const tabs = ['meat', 'dairy', 'veg', 'rice', 'bread'];
  const plan = [['meat', 'm_beef'], ['meat', 'm_chick'], ['dairy', 'd_cheese'], ['veg', 'v_corn'], ['rice', 'r_sticky'], ['bread', 'b_crois'], ['meat', 'm_beef'], ['meat', 'm_pork'], ['rice', 'r_white'], ['bread', 'b_bag'], ['dairy', 'd_duck'], ['meat', 'm_beef']];
  for (const [t, id] of plan) { await p.click(`[data-tab="${t}"]`); await feedN([id]); if (id === 'd_cheese') await shot('6-feeding-food') }
  await thai();
  await p.click('#bEvo'); await p.waitForTimeout(2600); await shot('7-evo3'); await thai();
  ok(await p.evaluate(() => __bw.S.size) === 'l', 'อาหารหนัก → ตัวใหญ่');
  await p.click('#mOk'); await p.waitForTimeout(300); await shot('8-weapons'); await thai();
  await p.click('[data-w="sword"]'); await p.waitForTimeout(800); await shot('9-final'); await thai();
  await p.click('#bStat'); await shot('10-stats'); await thai(); await p.click('#mX');
  // ทุกอาวุธ × ทุกขนาด (ภาพรวม)
  const sheet = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 80 * 5 * 2; c.height = 80 * 3 * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#78bb5c'; g.fillRect(0, 0, c.width, c.height);
    const ws = ['dagger', 'bow', 'spear', 'sword', 'staff'], zs = ['s', 'm', 'l'], tr = [['horn', 'fangs'], ['wings'], ['flame', 'stripes'], ['mane'], ['longears', 'star']], cols = ['red', 'blue', 'green', 'orange', 'white'];
    zs.forEach((z, j) => ws.forEach((w, i) => { const st = Object.assign(__bw.fresh(), { stage: 4, size: z, weapon: w, traits: tr[i], eye: cols[(i + j) % 5], body: cols[(i + 2 * j + 1) % 5], belly2: cols[(i + 3) % 5] }); g.drawImage(__bw.drawBeast(__bw.beastLook(st), {}), i * 160, j * 160, 160, 160) }));
    return c.toDataURL() });
  require('fs').writeFileSync(`${out}/${lang}-11-sheet.png`, Buffer.from(sheet.split(',')[1], 'base64'));
  // เซฟ/โหลด
  await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => __bw.S.weapon) === 'sword', 'โหลดเซฟแล้วยังเป็นดาบ+โล่');
  ok(errs.length === 0, 'ไม่มี error ' + errs.join(' | '));
  await b.close(); process.exit(fail ? 1 : 0);
})();
