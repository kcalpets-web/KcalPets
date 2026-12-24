// หลายภาพในโหลดเดียว: node multi.js <out.jpg prefix> <q> <กว้าง> <สูง> 'เวลา,ฝน,ยืนx,y,z,มองx,y,z' ...
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const [out, q, w, h, ...views] = process.argv.slice(2), mt = { '.js': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mt[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage(); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 800)));
  await pg.goto(`http://localhost:${srv.address().port}/index.html?still&q=${q}`); await pg.waitForFunction('window.__ready', null, { timeout: 90000 });
  console.log(await pg.evaluate(() => JSON.stringify(__rw.groups.map(g => g.n + (g.levels[1] ? '*' : '')))));
  for (let i = 0; i < views.length; i++) { const [t, r, ...n] = views[i].split(','), v = n.map(Number); const [info, u] = await pg.evaluate(([t, r, v, w, h]) => { __rw.sky.set(t, +r, true); v[1] += __rw.height(v[0], v[2]); const i = __rw.shot(w, h, v.slice(3), v.slice(0, 3)); return [i, document.getElementById('c').toDataURL('image/jpeg', .93)]; }, [t, r, v, +w, +h]); console.log(views[i], JSON.stringify(info)); fs.writeFileSync(out + i + '.jpg', Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); srv.close(); });
