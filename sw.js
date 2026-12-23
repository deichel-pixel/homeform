// HomeForm Service Worker: offline-fähig, aktualisiert sich im Hintergrund
const CACHE = 'homeform-v41';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/figure.js', 'js/body3d.js', 'js/charts.js', 'js/motion.js', 'js/exercises.js', 'js/exercises2.js', 'js/exercises3.js', 'js/exercises4.js', 'js/exercises5.js', 'js/exercises6.js', 'js/plan.js', 'js/progress.js', 'js/achieve.js', 'js/i18n.js', 'js/lang/en.js', 'js/lang/es.js', 'js/lang/ex-en.js', 'js/lang/ex-es.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Erst das Netz fragen (immer die neueste Version), offline aus dem Cache antworten.
// Nach 3 s ohne Antwort ebenfalls aus dem Cache, damit schlechtes Netz nicht bremst.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const fresh = fetch(e.request, { cache: 'no-cache' }).then((res) => {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      });
      const cached = await cache.match(e.request, { ignoreSearch: true });
      if (!cached) return fresh;
      const slow = new Promise((ok) => setTimeout(() => ok(cached), 3000));
      return Promise.race([fresh.catch(() => cached), slow]);
    })
  );
});
