// Offline support. Bump VERSION whenever index.html changes so players get the update.
const VERSION = 'kpd-v1.36';
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png', './maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Other games hosted in sub-folders (e.g. /pensuk.html, /pensuk/, /newgame/, /garden/, /mossrock/, /beast/, /finalwar/, /realworld/, /pinquest/, /party/) manage themselves — never cache them as this game's page.
  if (url.pathname.includes('pensuk') || url.pathname.includes('/newgame') || url.pathname.includes('/garden') || url.pathname.includes('/mossrock') || url.pathname.includes('/beast') || url.pathname.includes('/finalwar') || url.pathname.includes('/realworld') || url.pathname.includes('/pinquest') || url.pathname.includes('/party')) return;
  // Game page: network first (fresh updates), cache fallback (offline).
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Fonts and icons: cache first.
  if (url.origin === location.origin || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
      return r;
    })));
  }
});
