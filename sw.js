/* Offline support. Network first so a new deploy shows up immediately; cache is the fallback. */
const CACHE = 'levelup-v2';
const CORE = ['./', 'styles.css', 'game.css', 'core.js', 'dhikr-data.js', 'dhikr-core.js', 'together-core.js', 'icons.js', 'memdb.js', 'store.js', 'together-store.js', 'i18n.js', 'app.js', 'dhikr-views.js', 'together-views.js', 'views.js', 'game.js', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).then(() => fetch('./').then((r) => r.text()).then((html) => c.addAll([...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]))))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !fonts) || u.pathname.startsWith('/api/') || u.pathname.startsWith('/__/')) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then((m) => m || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
