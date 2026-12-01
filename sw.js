// ponytail: caché primero, todo offline. Al cambiar index.html, sube la versión para que los teléfonos la actualicen.
const CACHE = 'saltolab-v59', MODELS = 'saltolab-modelos';   // el detector de postura (~20 MB) no se borra al actualizar
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './maskable-512.png', './apple-touch-icon.png', './favicon.ico', './favicon.svg'];
const isModel = url => /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe|storage\.googleapis\.com\/mediapipe-models|fonts\.(googleapis|gstatic)\.com)\//.test(url);

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MODELS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && isModel(e.request.url)) { const copy = res.clone(); caches.open(MODELS).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
