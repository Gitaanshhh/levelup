const prefix = 'daymark:' + self.registration.scope + ':';
const cacheName = prefix + 'tracker-v4';
const shell = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './ui.js',
  './tracking.js',
  './storage.js',
  './progress.js',
  './updates.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './notebook.png'
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          shell.map(
            (path) => new Request(new URL(path, self.registration.scope), { cache: 'reload' })
          )
        )
      )
  );
});
self.addEventListener('message', (event) => {
  if (event.data?.type === 'activate-update') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
      await self.clients.claim();
    })()
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope))
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(
        event.request.mode === 'navigate' ? './index.html' : event.request
      );
      return cached ?? fetch(event.request);
    })()
  );
});
