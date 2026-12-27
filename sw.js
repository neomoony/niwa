// 電波がなくても開けるように、アプリの部品を端末に控えておく
const CACHE = 'niwa-v1';
const FILES = ['./', 'index.html', 'css/style.css', 'js/logic.js', 'js/plants.js', 'js/app.js', 'js/screens.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('niwa-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const font = FONT_HOSTS.includes(url.hostname);
  if (!font && url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request);
    if (font && saved) return saved; // 文字は控えを優先
    try {
      const fresh = await fetch(e.request); // アプリは新しいものを優先
      if (fresh.ok || fresh.type === 'opaque') cache.put(e.request, fresh.clone());
      return fresh;
    } catch (err) {
      if (saved) return saved;
      throw err;
    }
  })());
});