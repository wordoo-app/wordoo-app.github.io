// Offline support: the whole app is stored on the phone at install.
// "dev" is replaced with the commit id when the site is deployed.
const CACHE = 'wordoo-dev';
const FILES = [
  './', 'css/style.css', 'manifest.webmanifest',
  'js/app.js', 'js/dates.js', 'js/db.js', 'js/diff.js', 'js/dom.js', 'js/gemini.js', 'js/grammar.js', 'js/idioms.js', 'js/parts.js', 'js/picker.js', 'js/recorder.js', 'js/speech.js', 'js/srs.js', 'js/store.js', 'js/vocabulary.js',
  'js/views/add.js', 'js/views/daily.js', 'js/views/entry.js', 'js/views/grammar.js', 'js/views/history.js', 'js/views/home.js', 'js/views/idioms.js', 'js/views/notes.js', 'js/views/review.js', 'js/views/settings.js', 'js/views/test.js', 'js/views/vocabulary.js',
  'fonts/hanken-grotesk.woff2', 'fonts/mukta-mahee-400.woff2', 'fonts/mukta-mahee-500.woff2', 'fonts/mukta-mahee-600.woff2', 'fonts/outfit-word.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('wordoo-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Calls to Gemini are never touched or stored here.
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true }))
      .then((hit) => hit || fetch(request)),
  );
});
