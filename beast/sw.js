// ออฟไลน์ของนักรบอสูร · อัป VERSION ทุกครั้งที่แก้ index.html
const VERSION = 'beast-v0.10.0';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
// cache:'reload' = ดึงจากเน็ตจริง ไม่เอาของเก่าในแคชเบราว์เซอร์
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('beast-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin || !url.pathname.includes('/beast')) return;
  // หน้าเว็บ: เอาจากเน็ตก่อนเสมอ (ใช้ URL ไม่ใช่ req เดิม — fetch(req ที่เป็น navigate, {…}) พังใน Safari/Chrome แล้วตกไปใช้แคชเก่าตลอด)
  if (req.mode === 'navigate') { e.respondWith(fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return r }).catch(() => caches.match('./index.html'))); return }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
