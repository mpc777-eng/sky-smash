const CACHE='sky-smash-v2';
const FILES=["index.html","manifest.webmanifest","icons/favicon-32.png","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","assets/index-BNAJWqM8.js","assets/index-Dn2B0tG2.css"];
const root = new URL('./', self.location.href);
const assetUrl = (file) => new URL(file, root).href;
const ASSETS = [root.href, ...FILES.map(assetUrl)];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== root.origin || !url.href.startsWith(root.href)) return;
  event.respondWith(
    caches.match(event.request).then((hit) => {
      if (hit) return hit;
      return fetch(event.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return res;
      }).catch(() => (event.request.mode === 'navigate' ? caches.match(assetUrl('index.html')) : undefined));
    }),
  );
});
