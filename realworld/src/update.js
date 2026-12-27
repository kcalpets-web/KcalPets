// ปุ่ม "มีเวอร์ชันใหม่": โผล่เฉพาะเมื่อ version.json บนเว็บต่างจากตัวที่เปิดอยู่ · อยู่หน้าแรกกับเมนูหยุดเกมเท่านั้น ไม่เด้งระหว่างเล่น
// เลขเวอร์ชันมาจาก tools/version.js (รันก่อนขึ้นเว็บทุกครั้ง)
const MINE = document.querySelector('meta[name=version]')?.content || '', EVERY = 60e3;
export function makeUpdate({ save }) {
  let last = -1e9, fresh = false, busy = false; const spots = ['upfront', 'upmenu'].map(i => document.getElementById(i));
  const show = () => { for (const b of spots) b.hidden = !fresh; };
  async function check() { if (fresh || !MINE || performance.now() - last < EVERY) return fresh; last = performance.now(); try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) { const v = (await r.json()).v; fresh = !!v && v !== MINE; } } catch {} /* ไม่มีเน็ต = เล่นต่อได้ตามปกติ */ show(); return fresh; }
  // ถามเซิร์ฟเวอร์ทุกไฟล์ที่เกมใช้ว่าเปลี่ยนไหม (ไฟล์เดิมไม่ต้องโหลดซ้ำ) แล้วค่อยเปิดหน้าใหม่ จะได้ไม่ปนกันระหว่างเก่ากับใหม่
  async function go() { if (busy) return; busy = true; save(); for (const b of spots) { b.disabled = true; b.textContent = 'กำลังอัปเดต…'; }
    const base = new URL('./', location.href).href, urls = [...new Set([location.href.split('#')[0], ...performance.getEntriesByType('resource').map(e => e.name)])].filter(u => u.startsWith(base) && !u.includes('version.json')), q = [...urls]; let bad = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) try { const r = await fetch(q.pop(), { cache: 'no-cache' }); await r.arrayBuffer(); } catch { bad++; } }));
    if (bad) { busy = false; for (const b of spots) { b.disabled = false; b.textContent = 'อัปเดตไม่สำเร็จ ลองอีกครั้ง'; } return; } location.reload(); }
  for (const b of spots) b.onclick = go; addEventListener('pageshow', check); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); check();
  return { check, reset() { last = -1e9; }, get fresh() { return fresh; } }; }
