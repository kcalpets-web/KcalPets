// เปลือกเกม: หน้าแรก เมนูหยุดเกม ปุ่มลัด · เนื้อเกมอยู่ใน fox.js
const $ = i => document.getElementById(i);
export function startGame({ walk, fox }) {
  const HI = new URLSearchParams(location.search).get('q') || (() => { try { return localStorage.getItem('realworld_q'); } catch {} })(); let pausedAt = 0;
  function front() { const b = document.createElement('button'), t = document.createElement('b'), s = document.createElement('small'), place = fox.saved(); b.className = 'start'; b.id = 'start'; t.textContent = place ? 'เดินทางต่อ' : 'ออกเดินทาง'; s.textContent = place || 'เป็นจิ้งจอกแดงที่พลัดหลง ตามกลิ่นครอบครัวขึ้นไปหาต้นน้ำ'; b.append(t, s); b.onclick = e => fox.begin(e); $('front').replaceChildren(b); }
  // เมนูหยุดเกม: ภาพ เสียง หยุดหมด
  function pause() { if (!fox.on || !$('menu').hidden) return; pausedAt = performance.now(); walk.lock = true; walk.stop(); walk.free(); $('minfo').textContent = fox.info(); $('menu').hidden = false; fox.save(); }
  function resume() { $('menu').hidden = true; walk.lock = !$('fend').hidden; walk.go(); walk.grab(); }
  function home() { fox.leave(); $('menu').hidden = $('hud').hidden = true; $('acts').replaceChildren(); walk.lock = true; walk.free(); $('intro').hidden = false; front(); }
  walk.tick = dt => { if (fox.on) fox.tick(dt); }; walk.click = () => { if (fox.on) fox.click(); }; walk.onfree = walk.onhide = pause; fox.home = home;
  $('opt').onclick = pause; $('resume').onclick = resume; $('home').onclick = home;
  $('gfx').textContent = HI === 'lo' ? 'เปลี่ยนเป็นภาพสวย (โหลดใหม่)' : 'เปลี่ยนเป็นภาพประหยัด (โหลดใหม่)'; $('gfx').onclick = () => { fox.save(); try { localStorage.setItem('realworld_q', HI === 'lo' ? 'hi' : 'lo'); } catch {} location.reload(); };
  addEventListener('keydown', e => { if (!fox.on || e.repeat || e.ctrlKey || e.metaKey) return; const esc = e.code === 'Escape' || e.code === 'KeyP'; if (!$('menu').hidden) { if (esc && performance.now() - pausedAt > 300) resume(); return; } if (esc) return pause(); const k = { KeyE: 'E', KeyQ: 'Q', KeyC: 'C' }[e.code]; if (k) $('acts').querySelector(`[data-k=${k}]`)?.click(); });
  // มุมกล้อง: เลือกได้ที่หน้าแรก ในเมนู หรือปุ่ม V
  const me = walk.me, views = () => { const e = me.view === 'eye'; $('vb').setAttribute('aria-pressed', !e); $('ve').setAttribute('aria-pressed', e); $('view').textContent = e ? 'มุมกล้อง: มองผ่านตา' : 'มุมกล้อง: ตามหลัง'; }, setView = v => { me.set(v); views(); };
  $('vb').onclick = () => setView('back'); $('ve').onclick = () => setView('eye'); $('view').onclick = () => { setView(me.view === 'eye' ? 'back' : 'eye'); walk.look(); }; views();
  addEventListener('keydown', e => { if (e.code === 'KeyV' && fox.on && !e.repeat && !walk.lock) $('view').onclick(); });
  $('load').hidden = true; front(); window.__game = { walk };
}
