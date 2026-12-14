// ponytail: caché primero, todo offline. Al cambiar index.html o app.js, sube la versión para que los teléfonos la actualicen.
const CACHE = 'saltolab-v170', MODELS = 'saltolab-modelos';   // el detector de postura (~20 MB) no se borra al actualizar
const FILES = ['./', './index.html', './lang.js', './app.js', './lesiones.js', './red.js', './guia-salto.webp', './aterrizaje-bien.webp', './aterrizaje-mal.webp', './vendajes/tobillo.webp', './vendajes/compresion.webp', './vendajes/dedos.webp', './vendajes/pulgar.webp', './vendajes/muneca.webp', './vendajes/arco.webp', './vendajes/ktRodilla.webp', './vendajes/ktGemelo.webp', './vendajes/ktLumbar.webp', './vendajes/ktHombro.webp', './manifest.json', './icon-192.png', './icon-512.png', './maskable-512.png', './monochrome-512.png', './sc-cmj.png', './sc-lista.png', './sc-hoy.png', './apple-touch-icon.png', './favicon.ico', './favicon.svg', './cuerpo.webp', './cuerpo-m.webp', './cuerpo-f.webp', './cuerpo-m.bin', './cuerpo-f.bin', './i18n/en.json', './i18n/pt.json', './vendor/maplibre/maplibre-gl.mjs', './vendor/maplibre/maplibre-gl-worker.mjs', './vendor/maplibre/maplibre-gl.css'];
const isModel = url => /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe|storage\.googleapis\.com\/mediapipe-models|fonts\.(googleapis|gstatic)\.com)\//.test(url);

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MODELS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && isModel(e.request.url)) { const copy = res.clone(); caches.open(MODELS).then(c => c.put(e.request, copy)); }
    return res;
  })));
});

// Aviso diario: llega vacío y aquí se pide el texto del día al servidor.
const SB = 'https://vropwhnzmdqiigrtiapr.supabase.co', SB_KEY = 'sb_publishable_SSB1Uxgk3yCq_S0HM0PT4Q_zBDUXF7A';
self.addEventListener('push', e => e.waitUntil((async () => {
  let body = 'Abre Ímpetu para ver lo que toca hoy.';
  try {
    const sub = await self.registration.pushManager.getSubscription();
    const r = await fetch(`${SB}/rest/v1/rpc/sl_push_texts`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
    const t = await r.json(), d = new Date().toLocaleDateString('sv');
    if (t && t[d]) body = t[d];
  } catch {}
  await self.registration.showNotification('Ímpetu', { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'diario' });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./')));
});
