// ออฟไลน์ของ UNKNOWN · อัป VERSION ทุกครั้งที่แก้ไฟล์ใน party/
const VERSION = 'unknown-v10';
const CORE = ['./', './index.html', './manifest.webmanifest', './peerjs.min.js', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './fonts/mali-thai-500-normal.woff2', './fonts/mali-thai-700-normal.woff2', './fonts/mali-latin-500-normal.woff2', './fonts/mali-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('unknown-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const put = (k, r) => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(k, cp)) } return r };
  // หน้าเว็บ: เน็ตก่อน ไม่มีเน็ตใช้ของที่เก็บไว้ · ไฟล์อื่น: ของที่เก็บไว้ก่อน (เก็บเพิ่มเอง เพราะ sw ของ Luthonia ล้างแคชทุกเกมตอนอัปเดต)
  if (req.mode === 'navigate') { e.respondWith(fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(r => put('./index.html', r)).catch(() => caches.match('./index.html'))); return }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => put(req, r))));
});
