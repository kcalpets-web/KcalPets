// เลขเวอร์ชันจากเนื้อไฟล์ที่ขึ้นเว็บ: node tools/version.js (เขียน) · --check (ตรวจว่าตรง) · รันก่อนขึ้นเว็บทุกครั้ง ปุ่มอัปเดตในเกมใช้เลขนี้
const fs = require('fs'), path = require('path'), { execSync } = require('child_process'), root = path.join(__dirname, '..'), rx = /(<meta name="version" content=")[^"]*/;
const list = execSync('git ls-files -co --exclude-standard', { cwd: root }).toString().trim().split('\n').filter(f => !/^(tools|docs)\/|\.md$|^version\.json$/.test(f) && fs.existsSync(path.join(root, f))).sort(), h = require('crypto').createHash('sha1');
for (const f of list) { let d = fs.readFileSync(path.join(root, f)); if (f === 'index.html') d = Buffer.from(d.toString().replace(rx, '$1')); h.update(f + '\0').update(d); }
const v = h.digest('hex').slice(0, 10), I = path.join(root, 'index.html'), J = path.join(root, 'version.json'), html = fs.readFileSync(I, 'utf8'), now = [html.match(rx)?.[0].split('content="')[1], fs.existsSync(J) ? JSON.parse(fs.readFileSync(J)).v : ''];
if (process.argv[2] === '--check') { const ok = now.every(x => x === v); console.log(ok ? 'ผ่าน  เวอร์ชันตรง ' + v : `ตก   เวอร์ชันไม่ตรง ${now} ควรเป็น ${v} → รัน node tools/version.js`); process.exit(ok ? 0 : 1); }
fs.writeFileSync(I, html.replace(rx, '$1' + v)); fs.writeFileSync(J, JSON.stringify({ v }) + '\n'); console.log(v, list.length, 'ไฟล์');
