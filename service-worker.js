/*
 * MindBridge – DBT Skills & Emotional Wellness Coach
 * Offline-First Service Worker (v2.0.0 - Phase 5 Final Release)
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

const CACHE_VERSION = 'mindbridge-v2.0.0-flat';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css',
  './database.js',
  './localization.js',
  './navigation.js',
  './safety.js',
  './skills-coach.js',
  './progress.js',
  './audio-engine.js',
  './reminders.js',
  './app.js',
  './english.json',
  './amharic.json',
  './icon-192.png',
  './icon-512.png',
  './wise-mind.svg',
  './breathing.svg',
  './grounding.svg',
  './stop-pause.svg',
  './emotional-waves.svg',
  './self-soothe.svg',
  './radical-acceptance.svg',
  './safety-anchor.svg',
  './communication.svg',
  './emotion-chain.svg',
  './abc-please.svg',
  './middle-path.svg',
  './sleep-calm.svg',
  './diary-insights.svg',
  './audio-calm.svg',
  './breath-in.wav',
  './breath-out.wav',
  './calm-chime.wav'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests (launching from Android Home Screen in Airplane Mode)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html', { ignoreSearch: true })
        .then((cached) => cached || caches.match('./', { ignoreSearch: true }))
        .then((cached) => {
          if (cached) {
            fetch(event.request)
              .then((resp) => {
                if (resp && resp.status === 200) {
                  caches.open(CACHE_VERSION).then((c) => c.put('./index.html', resp.clone()));
                }
              })
              .catch(() => {});
            return cached;
          }
          return fetch(event.request).catch(() => caches.match('./index.html'));
        })
    );
    return;
  }

  // Cache-First for all local assets & JSON datasets
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((networkResp) => {
          if (networkResp && networkResp.status === 200 && networkResp.type === 'basic') {
            const copy = networkResp.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy));
          }
          return networkResp;
        })
        .catch(() => {
          if (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html')) {
            return caches.match('./index.html');
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
