/* Service Worker para Asistente Anillo */
const CACHE_VERSION = 'v1.0.0';
const STATIC_CACHE  = `static-${CACHE_VERSION}`;

const CORE_ASSETS = [
  '/',                    // raíz
  '/index.html',
  '/styles.css',
  '/manifest.webmanifest',
  './src/app.js',
  '/src/ring.js',
  // Iconos
  '/assets/icons/icon-72.png',
  '/assets/icons/icon-96.png',
  '/assets/icons/icon-128.png',
  '/assets/icons/icon-144.png',
  '/assets/icons/icon-152.png',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-384.png',
  '/assets/icons/icon-512.png',
  // Dependencia externa (THREE) — se cachea como respuesta opaca
  'https://unpkg.com/three@0.168.0/build/three.module.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(k => (k !== STATIC_CACHE ? caches.delete(k) : null)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Estrategia: "cache-first" para estáticos; "network-first con fallback" para resto
  if (request.method !== 'GET') return;

  event.respondWith((async () => {
    const url = new URL(request.url);
    const isCore = CORE_ASSETS.some(a => request.url.includes(a));

    if (isCore) {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;
    }

    try {
      const net = await fetch(request);
      // Actualiza caché de responses GET
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, net.clone());
      return net;
    } catch (err) {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;
      // Fallback mínimo
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});

// Permite activar inmediatamente la nueva versión
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
