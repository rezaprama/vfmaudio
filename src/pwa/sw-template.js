const STATIC_CACHE = '__STATIC_CACHE__';
const DATA_CACHE = 'vfmaudio-catalog-v1';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(STATIC_CACHE).then(cache => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('vfmaudio-shell-') && name !== STATIC_CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});

async function catalogResponse(request, event) {
  const cache = await caches.open(DATA_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      event.waitUntil(cache.put('/api/catalog', response.clone()));
      return response;
    }
    const stored = await cache.match('/api/catalog');
    if (!stored) return response;
    return markedSnapshot(stored);
  } catch {
    const stored = await cache.match('/api/catalog');
    if (stored) return markedSnapshot(stored);
    return new Response(JSON.stringify({ error: 'Katalog belum tersimpan di perangkat.' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  }
}

function markedSnapshot(response) {
  const headers = new Headers(response.headers);
  headers.set('X-VFMAUDIO-Cached', '1');
  headers.delete('Content-Encoding');
  headers.delete('Content-Length');
  return new Response(response.body, { status: 200, headers });
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname === '/api/catalog') {
    event.respondWith(catalogResponse(request, event));
    return;
  }
  // Status and authenticated admin requests must always reach the server.
  if (url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch { const stored = await (await caches.open(STATIC_CACHE)).match('/'); return stored || new Response('vfmaudio belum tersimpan. Buka sekali saat terhubung internet.', { status: 503 }); }
    })());
    return;
  }
  if (!PRECACHE.includes(url.pathname)) return;
  event.respondWith((async () => {
    const stored = await (await caches.open(STATIC_CACHE)).match(url.pathname);
    return stored || fetch(request);
  })());
});
