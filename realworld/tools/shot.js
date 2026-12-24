// ถ่ายภาพฉาก: node shot.js <out.png> <กว้าง> <สูง> [query] [look x,y,z] [pos x,y,z]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [out, w = 720, h = 1280, q = '', look, pos] = process.argv.slice(2), root = path.join(__dirname, '..');
const mt = { '.js': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mt[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: 400, height: 400 } });
  pg.on('console', m => console.log(m.type(), m.text().slice(0, 1500))); pg.on('pageerror', e => console.log('ERR', e.message));
  try { await pg.goto(`http://localhost:${srv.address().port}/index.html?still&${q}`); await pg.waitForFunction('window.__ready', null, { timeout: 90000 }); pg.setDefaultTimeout(240000);
    const v = s => s ? s.split(',').map(Number) : undefined;
    const [info, url] = await pg.evaluate(([w, h, l, p]) => { const i = __rw.shot(w, h, l, p); return [i, document.getElementById('c').toDataURL('image/png')]; }, [+w, +h, v(look), v(pos)]);
    console.log(JSON.stringify(info)); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); } catch (e) { console.log('FAIL', e.message); } await b.close(); srv.close(); });
