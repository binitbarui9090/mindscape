/* MINDSCAPE service worker — app shell offline support.
 * Same-origin GETs only. Cross-origin requests (knowledge APIs) are never touched here;
 * their responses are cached by the app itself in IndexedDB. */
const VERSION = 'mindscape-v1'
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION)
    // Precache the shell and every hashed asset it references (entry JS/CSS) so the first offline visit works.
    const res = await fetch('/', { cache: 'reload' }); const html = await res.clone().text()
    await c.put('/', res)
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
    await c.addAll(['/favicon.svg', ...assets])
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', (e) => {
  const req = e.request; const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin) return
  if (req.mode === 'navigate') {
    // network first so deployments show up immediately; fall back to the cached shell when offline (SPA routes)
    e.respondWith(fetch(req).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put('/', copy)); return r }).catch(() => caches.match('/', { ignoreVary: true }).then((r) => r || Response.error())))
    return
  }
  if (url.pathname.startsWith('/assets/') || url.pathname === '/favicon.svg') {
    e.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)) } return r })))
  }
})

// The page tells us which hashed assets it already loaded (before this worker took control) so they work offline too.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'cache' || !Array.isArray(e.data.urls)) return
  const urls = e.data.urls.filter((u) => typeof u === 'string' && u.startsWith('/assets/'))
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(urls.map((u) => c.match(u, { ignoreVary: true }).then((hit) => hit || c.add(u).catch(() => {}))))))
})
