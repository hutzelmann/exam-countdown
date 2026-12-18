// Precache the app, serve cache-first. No skipWaiting: a new version waits for the next launch.
// The name ends in a hash of the precached files; tests/deploy.test.js says when it is stale.
const CACHE = 'exam-countdown-19f5d75a';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.webmanifest',
  'js/app.js',
  'js/state.js',
  'js/ui.js',
  'js/exam.js',
  'js/setup.js',
  'js/settings-view.js',
  'js/wakelock.js',
  'js/timer.js',
  'js/layout.js',
  'js/settings.js',
  'js/store.js',
  'js/fullscreen.js',
  'fonts/exam-digits.woff2',
  'icons/favicon.svg',
  'icons/favicon-32.png',
  'icons/favicon-48.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
