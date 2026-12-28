// เล่นจริงในเบราว์เซอร์จนจบเกม: NODE_PATH=$(npm root -g) node tools/smoke.js [โฟลเดอร์ภาพ]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b) }) }).listen(0);
(async () => {
  const b = await chromium.launch(), url = `http://localhost:${srv.address().port}/`; let bad = 0;
  await Promise.all([[390, 750, 3, 1], [360, 600, 5, 2], [700, 800, 2, 1], [430, 850, 4, 1]].map(async ([w, h, total, humans]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), seen = {}, id = `${w}x${h}`;
    const err = m => { bad++; console.log('✗', id, m) };
    p.on('pageerror', e => err(e.message)); p.on('console', m => m.type() === 'error' && !/favicon/.test(m.location().url) && err(m.text()));
    const shot = async n => { if (seen[n]) return; seen[n] = 1; if (out) await p.screenshot({ path: `${out}/${id}-${n}.png` });
      const o = await p.evaluate(() => { const r = [], W = innerWidth, H = innerHeight; if (document.documentElement.scrollWidth > W) r.push('ล้นข้าง'); document.querySelectorAll('.act .btn,.p,.ev,.back,.say').forEach(e => { const b = e.getBoundingClientRect(); if (b.bottom > H + 1 || b.top < -1 || b.right > W + 1) r.push(e.className + ' นอกจอ') }); document.querySelectorAll('.ev,.p .v,.c .st').forEach(e => { if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) r.push(e.className + ' ล้น ' + e.scrollHeight + '>' + e.clientHeight + ' ' + e.scrollWidth + '>' + e.clientWidth) }); const c = [...document.querySelectorAll('.pick .c')].map(e => e.getBoundingClientRect()); if (c[3] && c[3].top < c[0].bottom) r.push('การ์ดซ้อนกัน'); const m = document.querySelector('.mid'), a = m && m.firstElementChild; if (m && m.scrollHeight > m.clientHeight + 2) r.push('mid ล้น'); return r }); if (o.length) err(n + ': ' + o.join(', ')) };
    await p.goto(url); await p.waitForTimeout(300); await shot('home');
    await p.click(`[data-o=total][data-v="${total}"]`); await p.click(`[data-o=humans][data-v="${humans}"]`); await p.click('[data-a=new]'); await shot('pick');
    for (let i = 0; i < humans; i++) { await p.click('[data-a=randpick]'); await p.click('[data-a=pickok]') }
    if (await p.$('[data-a=passok]')) await p.click('[data-a=passok]');
    const t0 = Date.now(); let end = 0;
    while (Date.now() - t0 < 50000) {
      const s = await p.evaluate(() => { const G = __fw.G; return { ph: G.phase, bot: G.pl[G.cur].bot, boss: G.boss, foe: G.foe, coins: G.pl[G.cur].coins, now: G.res && G.res.now, ok: G.res && G.res.ok } });
      if (s.ph === 'over') { await p.waitForTimeout(150); await shot('over'); end = 1; break }
      if (s.bot) { const f = await p.$('text=แตะเพื่อเร่ง'); if (f) await f.click().catch(() => { }); await p.waitForTimeout(60); continue }
      const pass = await p.$('[data-a=passok]'); if (pass) { await shot('pass'); await pass.click(); continue }
      if (s.ph === 'send') { await p.waitForTimeout(20); const [, x] = await p.evaluate(() => RULES.bot(__fw.G)); for (const i of x) await p.click(`[data-c="${i}"]`); await p.waitForTimeout(260); await shot(s.boss ? 'boss' : s.foe !== null ? 'monster' : 'test'); await p.click('[data-a=send]'); continue }
      await p.waitForTimeout(s.ph === 'refresh' ? 260 : 0); await shot(s.ph + (s.ph === 'result' ? (s.now ? '-now' : s.ok ? '-ok' : '-no') : ''));
      const a = await p.evaluate(() => { const r = RULES.bot(__fw.G); return r[0] === 'refresh' ? r : [r[0]] });
      await p.click(a[0] === 'refresh' ? `[data-c="${a[1]}"]` : `[data-a=${a[0]}]`);
    }
    if (!end) err('ไม่จบเกมใน 50 วิ'); else console.log('✓', id, 'จบเกม', Object.keys(seen).join(' '));
  }));
  // แผ่นรวมภาพการ์ดทั้งหมด
  if (out) { const p = await b.newPage({ viewport: { width: 1000, height: 900 } }); await p.goto(url); await p.evaluate(() => { document.body.style.overflow = 'auto'; document.body.innerHTML = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' + [...MONSTER, ...BOSS, ...EVENT].map(m => `<div class="ev" style="padding:4px"><div class="pic" style="height:105px">${ART(m.a, m.g)}</div>${m.n}</div>`).join('') + '</div>' }); await p.screenshot({ path: out + '/art.png', fullPage: true }) }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
