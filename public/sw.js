/**
 * codebro service worker.
 *
 * The app is a static SPA, so the worker has two jobs: keep the shell and the
 * hashed bundles available offline, and cache the wasm runtimes once they have
 * been fetched. The 700 MB `public/wasm` tree is never precached — only the
 * runtimes a visit actually downloads land in the runtime cache.
 *
 * Strategies:
 * - navigations are network-first with a cached fallback (and `/` as the last
 *   resort, so deep links resolve through the SPA router offline);
 * - hashed bundles, fonts and images are cache-first: their filenames change
 *   with their content, so a cached hit can never be stale;
 * - everything else passes through to the network.
 *
 * Updates: `skipWaiting` plus `clients.claim` activate a new worker on the next
 * navigation; because bundles are cache-first and immutable while navigations
 * are network-first, a deploy reaches open tabs without a cache bust.
 */
const VERSION = 'codebro-v1';
const SHELL = `${VERSION}-shell`;
const ASSETS = `${VERSION}-assets`;
const RUNTIME = `${VERSION}-runtime`;
const CACHES = [SHELL, ASSETS, RUNTIME];
const ASSET_RE = /\.(?:js|css|png|svg|webp|jpe?g|woff2?|ttf|otf|webmanifest|json)$/;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys()).filter((name) => !CACHES.includes(name)).map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }
  if (url.pathname.startsWith('/wasm/')) {
    event.respondWith(cacheFirst(request, RUNTIME));
    return;
  }
  if (url.pathname.startsWith('/assets/') || ASSET_RE.test(url.pathname)) {
    event.respondWith(cacheFirst(request, ASSETS));
  }
});

/** Network first, falling back to the cache; navigations end at `/` offline. */
async function networkFirst(request) {
  const cache = await caches.open(SHELL);
  try {
    const response = await fetch(request);
    if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = (await cache.match(request)) ?? (await cache.match('/'));
    if (cached) return cached;
    throw error;
  }
}

/** Cache first for immutable content; only successful responses are stored. */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  // Only whole 200s are cached: a stored 206 would answer later full GETs with
  // a partial body.
  if (response.status === 200) cache.put(request, response.clone());
  return response;
}