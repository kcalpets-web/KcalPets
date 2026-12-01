/* v5.89 🎒 ร้านขยายกระเป๋า (ป้ามัลลี · the harbour plaza · designer 1 ธ.ค. · numbers tools/art/plan/v589-numbers.md)
   NODE_PATH=$(npm root -g) node newgame/tools/test/bagshop.js outDir   (screen: v589a-shop.png · v589a-mallee.png)
   only ดาบ · ธนู · โล่ · เครื่องมือ grow 25 → 50 (+5 a stage) · price per stage 🪙 + 🟫 หนัง (+ 🧣 ผ้าขนสัตว์อุ่น from stage 3) · other sections fixed · her stall + A = the shop */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8907, OUT = process.argv[2] || '/tmp/ng_bagshop', wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const SAVE = { v: 3, spiritV: 1, hpV: 1, lvV: 1, lv: 12, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1, campClear: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999,
  spirit: { hp: 0, en: 0, free: 0 }, coin: 12480, mats: { hide: 40, warmCloth: 1 } };
(async () => { const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const fails = [], errs = [], ok = (c, m) => { console.log(c ? 'ok ' : 'FAIL', m); if (!c) fails.push(m) };
  try { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_gfx', 'eco'], ['ng_nozap', '1'], ['ng_ctrl', 'pad'], ['ng_cam', 'tp']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', JSON.stringify(s)) }, SAVE);
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(2500);
    const E = (f, a) => pg.evaluate(f, a), shot = n => pg.screenshot({ path: `${OUT}/${n}.png` }), clean = () => E(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); const t = document.getElementById('toast'); if (t) t.style.display = 'none' });
    let r = await E(() => { const N = window.__ng, o = {}; for (const c of ['sword', 'bow', 'shield', 'tools', 'wear', 'mats', 'food', 'pets']) o[c] = N.bagCap(c); return o });
    ok(r.sword === 25 && r.bow === 25 && r.shield === 25 && r.tools === 25 && r.wear === 100 && r.mats === 200 && r.food === 50 && r.pets === 25, 'start: weapons 25 · wear 100 · mats 200 · food 50 · pets 25 ' + JSON.stringify(r));
    r = await E(() => window.__ng.D.BAGUP.cost); ok(JSON.stringify(r) === JSON.stringify([{ coin: 500, hide: 3 }, { coin: 1000, hide: 5 }, { coin: 2000, hide: 6, warmCloth: 2 }, { coin: 3500, hide: 8, warmCloth: 4 }, { coin: 6000, hide: 10, warmCloth: 6 }]), 'prices = v589-numbers.md (🧣 for ผ้า)');
    /* her stall in the harbour: walk up, A talks → the shop */
    r = await E(async () => { const N = window.__ng, M = N.MALLEE; if (!M) return { none: 1 }; N.placeMe(M.x + Math.cos(Math.atan2(N.D.VANEYA.harbour.z - M.z, N.D.VANEYA.harbour.x + 13 - M.x)) * 1.6, M.z + Math.sin(Math.atan2(N.D.VANEYA.harbour.z - M.z, N.D.VANEYA.harbour.x + 13 - M.x)) * 1.6); N.PL.yaw = N.PL.yawT = Math.atan2(M.x - N.me.x, M.z - N.me.z);
      await new Promise(r => setTimeout(r, 2000)); const c = N.CTX, k = c && c.k; N.actA(); await new Promise(r => setTimeout(r, 900)); return { k, at: [M.x, M.z], shop: !!document.querySelector('.ov.bshop'), area: N.S.area } });
    console.log(JSON.stringify(r)); ok(!r.none, 'ป้ามัลลี stands in the harbour'); ok(r.shop, 'A by her stall opens the bag shop (ctx ' + r.k + ')');
    await clean(); await E(() => { const N = window.__ng, M = N.MALLEE, h = N.D.VANEYA.harbour, cx = h.x + 13, cz = h.z, a = Math.atan2(M.z - cz, M.x - cx) - .35; N.placeMe(cx + Math.cos(a) * 5, cz + Math.sin(a) * 5); N.PL.yaw = N.PL.yawT = Math.atan2(M.x - N.me.x, M.z - N.me.z); N.CAM && (N.CAM.yaw = N.PL.yaw) }); await wait(3500); await shot('v589a-mallee');
    await E(() => window.__ng.openBagShop()); await wait(700);
    r = await E(() => ({ rows: document.querySelectorAll('.ov.bshop .bsr').length, txt: document.querySelector('.ov.bshop').innerText }));
    ok(r.rows === 4, 'four rows: ดาบ · ธนู · โล่ · เครื่องมือ'); ok(/ป้ามัลลี/.test(r.txt) && /25 → 30/.test(r.txt) && /หมวดอื่นคงที่/.test(r.txt), 'owner card · 25 → 30 · other sections fixed');
    await shot('v589a-shop');
    /* buy the sword stage 1 · 2 (coins + hide) */
    const c0 = await E(() => ({ coin: window.__ng.S.coin, hide: window.__ng.S.mats.hide }));
    await E(() => document.querySelector('.ov.bshop #bsBuy').click()); await wait(400);
    r = await E(() => ({ cap: window.__ng.bagCap('sword'), up: window.__ng.S.bagUp, coin: window.__ng.S.coin, hide: window.__ng.S.mats.hide, bow: window.__ng.bagCap('bow') }));
    ok(r.cap === 30 && r.coin === c0.coin - 500 && r.hide === c0.hide - 3 && r.bow === 25, `sword 25 → 30 for 🪙500 + 🟫3 (bow stays 25) ${JSON.stringify(r)}`);
    await E(() => document.querySelector('.ov.bshop #bsBuy').click()); await wait(400); r = await E(() => window.__ng.bagCap('sword')); ok(r === 35, 'stage 2 → 35');
    /* stage 3 needs 🧣 ×2: only 1 → refused */
    await E(() => document.querySelector('.ov.bshop #bsBuy').click()); await wait(400); r = await E(() => ({ cap: window.__ng.bagCap('sword'), cloth: window.__ng.S.mats.warmCloth, txt: document.querySelector('.ov.bshop').innerText }));
    ok(r.cap === 35 && r.cloth === 1, 'stage 3 without enough 🧣 → refused'); ok(/ขาดผ้า/.test(r.txt) || /✖/.test(r.txt), 'shows what is missing');
    /* the bow row: select and buy from the row button */
    await E(() => document.querySelector('.ov.bshop [data-bsb="bow"]').click()); await wait(400); r = await E(() => window.__ng.bagCap('bow')); ok(r === 30, 'the row button buys too (bow 30)');
    /* to the top: 50 and no more */
    r = await E(() => { const N = window.__ng; N.S.coin = 99999; N.S.mats.hide = 99; N.S.mats.warmCloth = 99; let n = 0; while (N.bagUpBuy('tools') && n < 9) n++; return { n, cap: N.bagCap('tools'), more: N.bagUpCost('tools') } });
    ok(r.n === 5 && r.cap === 50 && r.more == null, `tools: 5 stages → 50 · no 6th (${JSON.stringify(r)})`);
    /* a bigger section really holds more: 30 swords fit after one stage */
    r = await E(() => { const N = window.__ng; N.S.bagUp.sword = 1; const free = N.bagCap('sword') - N.bagUsed('sword'); return { cap: N.bagCap('sword'), used: N.bagUsed('sword'), free } }); ok(r.cap === 30 && r.free === 30 - r.used, 'bagUsed vs the new cap ' + JSON.stringify(r));
    /* it is saved */
    await E(() => window.__ng.save && window.__ng.save()); r = await E(() => JSON.parse(localStorage.getItem('ng_save_v3')).bagUp); ok(r && r.tools === 5 && r.bow === 1, 'S.bagUp saved ' + JSON.stringify(r));
    await clean(); await E(() => window.__ng.openBagShop()); await wait(500); await shot('v589a-shop2'); await ctx.close();
  } catch (e) { ok(false, 'threw ' + e.stack) }
  if (errs.length) ok(false, 'page errors ' + errs.join(' | '));
  await b.close(); srv.kill(); console.log(fails.length ? `${fails.length} FAIL` : 'ALL OK'); process.exit(fails.length ? 1 : 0) })();
