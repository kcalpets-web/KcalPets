/* ทำภาพวิดเจ็ตสมจริงทั้งชุด (พื้นใส ไม่มีโต๊ะ) → mossrock/art/w2/m-<ขั้น>-<อาการ>-<c|o><ไอน้ำ>.png · อาการ mold / patch = มอสสดที่มีราขาว / ปื้นเหลือง
   ต้องเปิดเซิร์ฟเวอร์ที่ราก repo: python3 -m http.server 8765 · NODE_PATH=$(npm root -g) node mossrock/tools/art/widget-art.js */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, '../../art/w2'); fs.mkdirSync(OUT, { recursive: true });
const FOG = [0, .45, .95], jobs = [];
for (let st = 0; st < 6; st++) for (const [state, lids] of [['fresh', ['c0', 'c1', 'c2', 'o0']], ['thirsty', ['c0', 'o0']], ['wilt', ['c0', 'o0']], ['dormant', ['c0', 'o0']], ['soggy', ['c2', 'o0']], ['mold', ['c2', 'o0']], ['patch', ['c0', 'o0']]])
  for (const l of lids) jobs.push({ name: `m-${st}-${state}-${l}`, q: `cut=1&st=${st}&state=${{ mold: 'fresh', patch: 'fresh' }[state] || state}${state === 'mold' ? '&mold=.8' : state === 'patch' ? '&patch=.6' : ''}&lid=${l[0] === 'c' ? 1 : 0}&fog=${FOG[+l[1]]}` });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const run = async list => { const p = await b.newPage({ viewport: { width: 420, height: 420 } });
    for (const j of list) { const f = path.join(OUT, j.name + '.png'); if (fs.existsSync(f)) continue;
      await p.goto('http://localhost:8765/mossrock/tools/art/widget-art.html?' + j.q); await p.waitForFunction(() => window.__done, null, { timeout: 60000 });
      await p.screenshot({ path: f, omitBackground: true }); console.log(j.name) } };
  const N = 4; await Promise.all(Array.from({ length: N }, (_, k) => run(jobs.filter((_, i) => i % N === k))));
  await b.close();
})();
