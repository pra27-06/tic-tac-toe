/**
 * ⚡ GAMINZO Offline Service Worker
 * Pre-caches all core assets and game modules for full offline play.
 */
const CACHE_NAME = 'gaminzo-arcade-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css?v=gaminzo-v2',
  './script.js?v=gaminzo-v2',
  './games/board-games.js?v=gaminzo-v2',
  './games/puzzle-games.js?v=gaminzo-v2',
  './games/action-games.js?v=gaminzo-v2',
  './games/unique-games.js?v=gaminzo-v2',
  './favicon.svg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    // Network-first for Google Fonts so font stylesheets gracefully cache
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Stale-while-revalidate for same-origin app assets (instant offline load + background updates)
  event.respondWith(
    caches.match(event.request, { ignoreSearch: false }).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          }
          return res;
        })
        .catch(() => cached || caches.match('./index.html'));

      return cached || networkFetch;
    })
  );
});
