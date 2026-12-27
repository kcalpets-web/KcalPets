import { press as tap } from './press.js';
import { makeUpdate } from './update.js';
// เปลือกเกม: หน้าแรก เมนูหยุดเกม ปุ่มลัด · เนื้อเกมอยู่ใน fox.js
const $ = i => document.getElementById(i);
export function startGame({ walk, fox }) {
  const HI = new URLSearchParams(location.search).get('q') || (() => { try { return localStorage.getItem('realworld_q'); } catch {} })(); let pausedAt = 0;
  function front() { const b = document.createElement('button'), t = document.createElement('b'), s = document.createElement('small'), place = fox.saved(); b.className = 'start'; b.id = 'start'; t.textContent = place ? 'เดินทางต่อ' : 'ออกเดินทาง'; s.textContent = place || ''; b.append(t, s); b.onclick = e => fox.begin(e); $('front').replaceChildren(b); if (!place) return;
    // เริ่มใหม่: ถามก่อนลบเซฟ แล้วโหลดหน้าใหม่ (ฉากเปิดต้องโหลดตัวละครครอบครัว)
    const el = (n, t, f, c = '') => { const o = document.createElement(n); o.textContent = t; o.className = c; if (f) o.onclick = f; return o; }, again = el('button', 'เริ่มใหม่ตั้งแต่ต้น', () => { const q = el('div', ''), row = el('div', ''); q.id = 'ask'; row.append(el('button', 'ไม่ เล่นต่อที่เดิม', front, 'go'), el('button', 'เริ่มใหม่', () => { fox.restart(); location.reload(); })); q.append(el('p', 'เริ่มใหม่ตั้งแต่ฉากเปิดไหม ความคืบหน้าเดิมจะหายไป'), row); $('front').replaceChildren(q); }, 'again'); again.id = 'again'; $('front').append(again); }
  // เมนูหยุดเกม: ภาพ เสียง หยุดหมด
  function pause() { if (!fox.on || !$('menu').hidden) return; pausedAt = performance.now(); walk.lock = true; walk.stop(); walk.free(); $('minfo').textContent = fox.info(); $('menu').hidden = false; fox.save(); window.__game?.update.check(); }
  function resume() { $('menu').hidden = true; walk.lock = !$('fend').hidden; walk.go(); walk.grab(); }
  function home() { fox.leave(); $('menu').hidden = $('hud').hidden = true; $('acts').replaceChildren(); walk.lock = true; walk.free(); $('intro').hidden = false; front(); }
  walk.tick = dt => { if (fox.on) fox.tick(dt); }; walk.click = () => { if (fox.on) fox.click(); }; walk.onfree = walk.onhide = pause; fox.home = home;
  tap($('opt'), pause); $('resume').onclick = resume; $('home').onclick = home;
  // ปุ่มเลือกในเมนู: ภาพ (โหลดใหม่แล้วเล่นต่อที่เดิม) และมุมกล้อง
  const press = (id, k, v) => { for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset[k] === v); }; press('gfx', 'q', HI === 'lo' ? 'lo' : 'hi'); for (const b of $('gfx').children) b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') return; fox.save(); try { localStorage.setItem('realworld_q', b.dataset.q); } catch {} const u = new URL(location.href); u.searchParams.delete('q'); location.replace(u); };
  addEventListener('keydown', e => { if (!fox.on || e.repeat || e.ctrlKey || e.metaKey) return; const esc = e.code === 'Escape' || e.code === 'KeyP'; if (!$('menu').hidden) { if (esc && performance.now() - pausedAt > 300) resume(); return; } if (esc) return pause(); const k = { KeyE: 'E', KeyQ: 'Q', KeyC: 'C' }[e.code]; if (k) fox.key(k); });
  // มุมกล้อง: เมนู · V บนคอม · ล้อเมาส์ซูมเข้าออก
  const me = walk.me, NAME = { back: 'ใกล้', far: 'ไกล', eye: 'ผ่านตา' }; let vt = 0; const views = say => { press('view', 'v', me.view); if (say) { $('vtip').textContent = 'กล้อง: ' + NAME[me.view]; $('vtip').hidden = false; clearTimeout(vt); vt = setTimeout(() => { $('vtip').hidden = true; }, 1200); } }; views();
  for (const b of $('view').children) b.onclick = () => { me.set(b.dataset.v); views(); };
  addEventListener('keydown', e => { if (e.code === 'KeyV' && fox.on && !e.repeat && !walk.lock) { me.next(); views(true); } });
  let wt = 0; $('c').addEventListener('wheel', e => { if (!fox.on || walk.lock || Math.abs(e.deltaY) < 4 || e.timeStamp - wt < 260) return; wt = e.timeStamp; if (me.zoom(e.deltaY > 0 ? 1 : -1)) views(true); }, { passive: true });
  $('load').hidden = true; front(); const update = makeUpdate({ save: () => { if (fox.on) fox.save(); } }); window.__game = { walk, update };
}
