// Only public, self-contained documents are available offline.
// Staff pages, API traffic, RSC payloads and session responses never enter this cache.
const STATIC_CACHE = 'sankofa-static-civic-verify-v4';
const DEMO = '/demo.html';
const PRECACHE_URLS = [
  DEMO,
  '/offline',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-512x512-maskable.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        cache.addAll(
          PRECACHE_URLS.map((path) => new Request(path, { cache: 'reload', redirect: 'error' })),
        ),
      ),
  );
});
self.addEventListener('message', (event) => {
  if (event.data === 'APPLY_UPDATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => /^sankofa-(static|runtime)-civic-verify-/.test(key) && key !== STATIC_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function cached(path) {
  const cache = await caches.open(STATIC_CACHE);
  return (await cache.match(path)) || new Response('Offline. Reconnect and try again.', { status: 503 });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    /^\/(api|auth)(\/|$)/.test(url.pathname)
  )
    return;
  if (request.mode === 'navigate') {
    const fallback = [DEMO, '/'].includes(url.pathname) ? DEMO : '/offline';
    event.respondWith(fetch(request).catch(() => cached(fallback)));
  } else if (
    PRECACHE_URLS.includes(url.pathname) &&
    !url.search &&
    ![DEMO, '/offline'].includes(url.pathname)
  ) {
    event.respondWith(fetch(request).catch(() => cached(url.pathname)));
  }
});
