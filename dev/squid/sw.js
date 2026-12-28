// Lets Squid open without a network once something is kept on this device. With a network it always takes what the server has now, so an old Squid is never shown while a newer one can be had.
const ART = 'squid-art', SHELL = 'squid-shell-', HERE = new URL('./', location).href, kept = new Set(); // pages that came from here, so that all their parts do too
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const shell = async (url, any) => { const names = (await caches.keys()).filter(n => n.startsWith(SHELL)).sort().reverse(); for (const n of names) { const c = await caches.open(n); if (!await c.match(HERE + '__whole')) continue; return c.match(url, { ignoreSearch: any }); } };
const first = (go, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('slow')), ms); go.then(ok, no).finally(() => clearTimeout(t)); });
// All of a new Squid is fetched before the last one is let go. Keys a page was served with are blanked out
async function save(urls) {
  const name = SHELL + Date.now(), c = await caches.open(name);
  try {
    await Promise.all([...new Set([HERE, ...urls])].map(async u => { let r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error('missing'); if (/javascript|html/.test(r.headers.get('content-type') || '')) r = new Response((await r.text()).replace(/("VITE_\w*(?:KEY|TOKEN)":\s*)"[^"]*"/g, '$1""'), { headers: { 'Content-Type': r.headers.get('content-type') } }); await c.put(u, r); }));
    await c.put(HERE + '__whole', new Response('yes')); for (const n of await caches.keys()) if (n.startsWith(SHELL) && n !== name) await caches.delete(n); return true;
  } catch { await caches.delete(name); return false; }
}
self.addEventListener('message', e => { if (e.data && e.data.shell) e.waitUntil(save(e.data.shell).then(ok => { if (e.ports[0]) e.ports[0].postMessage(ok); })); });
async function page(e) { try { const n = await first(fetch(e.request), 5000); if (n.status !== 404 || !await shell(HERE, true)) return n; throw new Error('not there now'); } catch (x) { const r = await shell(HERE, true); if (!r) throw x; if (e.resultingClientId) kept.add(e.resultingClientId); return r; } }
async function part(e) { if (kept.has(e.clientId)) { const r = await shell(e.request.url); if (r) return r; } try { const n = await fetch(e.request); if (n.status !== 404) return n; return await shell(e.request.url) || n; } catch (x) { const r = await shell(e.request.url); if (r) return r; throw x; } }
async function picture(r, path, tag) {
  if (!await caches.has(ART)) return fetch(r); const c = await caches.open(ART), key = 'https://art.invalid' + path, own = await c.match(`${key}?tag=${tag}`); if (own) return own; const old = await c.match(key, { ignoreSearch: true }); if (!old) return fetch(r); try { return await first(fetch(r), 2500); } catch { return old; }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return; const art = /\/Items\/[^/]+\/Images\/\w+(\/\d+)?$/.exec(u.pathname); if (art && r.destination === 'image') return e.respondWith(picture(r, art[0], u.searchParams.get('tag') || ''));
  if (u.origin !== location.origin) return; if (r.mode === 'navigate') return e.respondWith(page(e)); if (/^(script|style|font|image|worker)$/.test(r.destination)) e.respondWith(part(e));
});
