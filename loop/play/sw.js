// Loop: offline cache for this build (20261223204939). Other games share this site, so only ever touch caches named loop-
const CACHE = 'loop-20261223204939';
const FILES = [
  './',
  './assets/cabin-latin-ext-wght-normal-CiC-id32.woff2',
  './assets/cabin-latin-wght-normal-DZW_uTKI.woff2',
  './assets/cabin-vietnamese-wght-normal-Ccotw_Ab.woff2',
  './assets/index-B4Ff72TD.js',
  './assets/index-t3UCobd5.css',
  './assets/web-8OkdN45G.js',
  './assets/web-C9FduajG.js',
  './assets/web-MD7RIqtL.js',
  './assets/web-ODOwJadF.js',
  './font-licence.txt',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './index.html',
  './manifest.webmanifest',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('loop-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// the page itself: network first (so updates arrive), the cache when offline; everything else from the cache.
// Whatever is fetched is kept again, in case another game's update cleared this cache.
const keep = (req, r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; };
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then((r) => keep('./', r)).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((q) => keep(req, q))));
});
