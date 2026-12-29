// NODE_PATH=$(npm root -g) node gacha/tools/test.js <outdir>
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs');
const out = process.argv[2] || '/tmp/gacha'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (w, h, hash = '') => { const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text())); await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + hash); await p.evaluate(() => document.fonts.ready); return p; };
  const p = await open(390, 844), shot = n => p.screenshot({ path: `${out}/${n}.png` }), st = () => p.evaluate(() => JSON.parse(JSON.stringify(__gacha.S)));
  await shot('1-start'); await p.keyboard.press('Escape'); assert(await p.locator('#sheet').evaluate(e => e.open), 'หน้าเลือกแรกต้องปิดไม่ได้');
  await p.click('#ok'); assert.equal((await st()).coins.length, 3); await shot('2-machine');
  // หมุนจริงทางหน้าจอ
  await p.click('#spin'); await p.waitForTimeout(900); await shot('3-spinning'); assert.equal((await st()).spins, 1, 'บันทึกผลทันที');
  await p.waitForSelector('#tap', { timeout: 6000 }); await p.waitForTimeout(200); await shot('4-capsule');
  for (let i = 0; i < 3; i++) await p.click('#tap'); await p.waitForSelector('#keep'); await p.waitForTimeout(1000); await shot('5-open'); await p.click('#keep');
  await p.waitForTimeout(200); assert.equal((await st()).coins.length, 2); await shot('6-after');
  // ภารกิจ: ทำ ยกเลิก ครบ โบนัส
  await p.click('nav [data-t=tasks]'); const T = i => p.click(`.task[data-id=${i}]`);
  await T('water'); assert.equal((await st()).coins.length, 3); await T('water'); assert.equal((await st()).coins.length, 2);
  await T('water'); await T('walk'); await shot('7-tasks'); await T('eyes'); let s = await st(); assert.equal(s.coins.length, 6, 'ครบได้โบนัส');
  await T('eyes'); assert.equal((await st()).coins.length, 4, 'ยกเลิกคืนโบนัส'); await T('eyes'); assert.equal((await st()).coins.length, 6);
  // เพดานต่อวัน + ไม่ได้โบนัสซ้ำเมื่อสลับข้อ
  await p.click('#edit'); await shot('8-chooser'); for (const i of ['tidy', 'sleep']) await p.click(`.pick [data-id=${i}]`); await p.click('#ok');
  await T('tidy'); await T('sleep'); assert.equal((await st()).coins.length, 8); assert.equal((await p.evaluate(() => __gacha.toggleTask('breathe'))).ok, false);
  // ใช้เหรียญหมดแล้วยกเลิกไม่ได้
  await p.evaluate(() => { while (__gacha.pull()); }); assert.equal((await p.evaluate(() => __gacha.toggleTask('water'))).ok, false);
  await p.click('nav [data-t=machine]'); await shot('9-empty'); await p.click('#spin'); assert(await p.locator('#tasks').isVisible());
  // แลกดาว สมุด ความสนิท
  await p.evaluate(() => { const S = __gacha.S; delete S.pets.fox; S.stars = 41; S.care.water = 16; S.pets.bear = { n: 2, d: '2026-12-29', t: 'water' }; });
  await p.click('nav [data-t=book]'); await p.click('.card[data-k=fox]'); await shot('10-locked'); await p.click('#buy'); await p.waitForSelector('#tap'); for (let i = 0; i < 3; i++) await p.click('#tap'); await p.waitForSelector('#keep'); await p.waitForTimeout(900); await shot('11-secret'); await p.click('#keep');
  s = await st(); assert(s.pets.fox); assert.equal(s.stars, 1); await p.waitForTimeout(150); await shot('12-book');
  await p.click('.card[data-k=bear]'); await shot('13-detail'); await p.click('#poke'); await p.click('#close'); await p.click('#rate'); await shot('14-rates'); await p.click('#close');
  // โหลดซ้ำ เซฟอยู่
  await p.reload(); s = await st(); assert(s.pets.fox && s.stars === 1);
  // เรต + การันตี (จำลองแสนครั้ง)
  const r = await p.evaluate(() => { const n = [0, 0, 0, 0], N = 1e5; for (let i = 0; i < N; i++) n[__gacha.rollTier(0)]++; let q = 0, gap = 0, hi = 0; for (let i = 0; i < N; i++) { const t = __gacha.rollTier(q); if (t >= 2) { hi++; q = 0; } else q++; gap = Math.max(gap, q); } return { base: n.map(x => x / N * 100), gap, hi: hi / N * 100 }; });
  console.log('เรต', r); [70, 22, 7, 1].forEach((v, i) => assert(Math.abs(r.base[i] - v) < 1)); assert.equal(r.gap, 9);
  // จออื่น ๆ
  for (const [w, h] of [[320, 568], [360, 640], [1280, 800]]) { const q = await open(w, h, '#try'); await q.click('#ok'); assert.equal(await q.evaluate(() => __gacha.S.coins.length), 30); await q.screenshot({ path: `${out}/s-${w}-machine.png` }); await q.click('nav [data-t=tasks]'); await q.screenshot({ path: `${out}/s-${w}-tasks.png` }); assert(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); }
  assert.deepEqual(errs, []); console.log('ผ่านทั้งหมด'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
