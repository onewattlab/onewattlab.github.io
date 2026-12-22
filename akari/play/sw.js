// Akari: offline cache for this build (20261223081905)
// (other games share this site, so only ever clear caches named akari-)
const CACHE = 'akari-20261223081905';
const FILES = [
  './',
  './assets/index-gYLFDowi.js',
  './assets/web-CwarTtrq.js',
  './assets/web-TKBcfMb4.js',
  './fonts/JosefinSans.ttf',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './index.html',
  './manifest.webmanifest',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('akari-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// the page itself: try the network first (so updates arrive), fall back to the cache offline; everything else from the cache
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
