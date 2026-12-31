// ponytail: caché primero, todo offline. Al cambiar index.html o app.js, sube la versión para que los teléfonos la actualicen.
const CACHE = 'saltolab-v312', MODELS = 'saltolab-modelos';   // el detector de postura (~20 MB) no se borra al actualizar
// Al instalar solo se baja lo necesario para abrir (código, iconos y la figura de Hoy). Las fotos se guardan al verlas y,
// con el teléfono quieto unos segundos después de abrir, el resto se baja de a poco (rellena). Otros idiomas y el mapa, al usarlos.
const FILES = ['./', './index.html', './privacidad.html', './privacidad-en.html', './privacidad-pt.html', './lang.js', './mudanza.js', './avisos.js', './app.js', './lesiones.js', './red.js', './entreno.js', './tecnica.js', './guia.js', './clase.js', './pizarra.js', './gesto.js', './deporte.js', './reglas.js', './partidos.js', './asistente.js', './psico.js', './cuerpo.js', './salud.js', './gym.js', './registro.js', './supl.js', './rm1.js', './velo.js', './iacoach.js', './panel.js', './expediente.js', './gpsx.js', './brinco.js', './brinco-trajes.js', './brinco-voz.js', './mascota.js', './charla.js', './oido.js', './oreja.js', './oido-voz.js', './oido-w.js', './opinion.js', './mensajes.js', './planes.js', './cuotas.js', './plio.js', './repaso.js', './nutricionista.js', './dieta.js', './saber.js', './recupera.js', './recorrido.js', './glosa.js', './guia-salto.webp', './manifest.json', './icon-192.png', './icon-512.png', './maskable-512.png', './monochrome-512.png', './apple-touch-icon.png', './favicon.ico', './favicon.svg', './cuerpo.webp', './cuerpo-m.webp', './cuerpo-f.webp', './cuerpo-m.bin', './cuerpo-f.bin', './fuentes/inter.woff2', './fuentes/space-grotesk.woff2'];
const LUEGO = ['./avisos/b-app.webp', './avisos/b-com.webp', './avisos/b-comp.webp', './avisos/b-des.webp', './avisos/b-equipo.webp', './avisos/b-like.webp', './avisos/b-meta.webp', './avisos/b-nota.webp', './avisos/b-plan.webp', './avisos/b-rec.webp', './avisos/b-reto.webp', './avisos/b-salud.webp', './avisos/b-ses.webp', './avisos/b-video.webp', './avisos/f-app.webp', './avisos/f-com.webp', './avisos/f-comp.webp', './avisos/f-des.webp', './avisos/f-equipo.webp', './avisos/f-like.webp', './avisos/f-meta.webp', './avisos/f-nota.webp', './avisos/f-plan.webp', './avisos/f-rec.webp', './avisos/f-reto.webp', './avisos/f-salud.webp', './avisos/f-ses.webp', './avisos/f-video.webp', './avisos/g-balon.webp', './avisos/g-corre.webp', './avisos/g-descansa.webp', './avisos/g-estira.webp', './avisos/g-fuerza.webp', './avisos/g-salta.webp', './avisos/g-trofeo.webp', './aterrizaje-bien.webp', './aterrizaje-mal.webp', './calentamiento/1.webp', './calentamiento/m1.webp', './calentamiento/2.webp', './calentamiento/m2.webp', './calentamiento/3.webp', './calentamiento/m3.webp', './calentamiento/4.webp', './calentamiento/m4.webp', './calentamiento/5.webp', './calentamiento/m5.webp', './calentamiento/6.webp', './calentamiento/m6.webp', './calentamiento/7.webp', './calentamiento/m7.webp', './calentamiento/8.webp', './calentamiento/m8.webp', './calentamiento/9.webp', './calentamiento/m9.webp', './calentamiento/10.webp', './calentamiento/m10.webp', './calentamiento/11.webp', './calentamiento/m11.webp', './calentamiento/12.webp', './calentamiento/m12.webp', './calentamiento/13.webp', './calentamiento/m13.webp', './calentamiento/14.webp', './calentamiento/m14.webp', './calentamiento/15.webp', './calentamiento/m15.webp', './calentamiento/16.webp', './calentamiento/m16.webp', './calentamiento/17.webp', './calentamiento/m17.webp', './calentamiento/18.webp', './calentamiento/m18.webp', './ejercicios/1.webp', './ejercicios/2.webp', './ejercicios/3.webp', './ejercicios/4.webp', './ejercicios/5.webp', './ejercicios/6.webp', './ejercicios/7.webp', './ejercicios/8.webp', './ejercicios/9.webp', './ejercicios/10.webp', './ejercicios/11.webp', './ejercicios/12.webp', './ejercicios/13.webp', './ejercicios/14.webp', './ejercicios/15.webp', './ejercicios/16.webp', './ejercicios/17.webp', './ejercicios/18.webp', './ejercicios/19.webp', './ejercicios/20.webp', './ejercicios/21.webp', './ejercicios/22.webp', './ejercicios/23.webp', './ejercicios/24.webp', './ejercicios/25.webp', './ejercicios/26.webp', './ejercicios/27.webp', './ejercicios/28.webp', './ejercicios/29.webp', './ejercicios/30.webp', './ejercicios/31.webp', './ejercicios/32.webp', './ejercicios/33.webp', './ejercicios/34.webp', './ejercicios/35.webp', './ejercicios/36.webp', './ejercicios/37.webp', './ejercicios/38.webp', './ejercicios/39.webp', './ejercicios/40.webp', './ejercicios/41.webp', './ejercicios/42.webp', './ejercicios/43.webp', './ejercicios/44.webp', './ejercicios/45.webp', './ejercicios/46.webp', './ejercicios/47.webp', './ejercicios/48.webp', './ejercicios/49.webp', './ejercicios/50.webp', './ejercicios/51.webp', './ejercicios/52.webp', './ejercicios/53.webp', './ejercicios/54.webp', './ejercicios/55.webp', './ejercicios/56.webp', './ejercicios/57.webp', './ejercicios/58.webp', './ejercicios/59.webp', './ejercicios/60.webp', './ejercicios/61.webp', './ejercicios/62.webp', './ejercicios/63.webp', './ejercicios/65.webp', './ejercicios/67.webp', './ejercicios/68.webp', './ejercicios/69.webp', './ejercicios/71.webp', './ejercicios/72.webp', './ejercicios/73.webp', './ejercicios/74.webp', './ejercicios/75.webp', './ejercicios/76.webp', './ejercicios/77.webp', './ejercicios/78.webp', './ejercicios/79.webp', './ejercicios/80.webp', './ejercicios/81.webp', './ejercicios/82.webp', './ejercicios/83.webp', './ejercicios/84.webp', './ejercicios/85.webp', './ejercicios/86.webp', './ejercicios/87.webp', './ejercicios/88.webp', './ejercicios/89.webp', './ejercicios/90.webp', './ejercicios/91.webp', './ejercicios/92.webp', './ejercicios/93.webp', './ejercicios/94.webp', './ejercicios/95.webp', './ejercicios/96.webp', './ejercicios/97.webp', './ejercicios/98.webp', './recupera/agua-fria.webp', './recupera/contraste.webp', './recupera/hielo.webp', './recupera/isquiotibiales.webp', './recetas/arepa-aguacate.webp', './recetas/arepa-frijoles.webp', './recetas/avena-colombiana.webp', './recetas/avena-platano.webp', './recetas/avena-soya.webp', './recetas/batido-vegetal.webp', './recetas/batido-whey.webp', './recetas/bistec-caballo.webp', './recetas/bowl-pollo.webp', './recetas/calentado.webp', './recetas/cerdo-yuca.webp', './recetas/frijoles-maduro.webp', './recetas/garbanzos-guiso.webp', './recetas/jugo-mora.webp', './recetas/maduro-queso.webp', './recetas/sudado-pollo.webp', './suplementos/col.webp', './suplementos/aa.webp', './suplementos/vitd.webp', './deporte/baloncesto-gancho.webp', './deporte/raqueta-dejada.webp', './deporte/raqueta-despeje.webp', './deporte/saltos-pertigabasica.webp', './deporte/lanzamiento-pesogiro.webp', './deporte/lanzamiento-martillo.webp', './deporte/pesas-pesomuertosumo.webp', './deporte/combate-proyeccion.webp', './deporte/gimnasia-ruedalateral.webp', './deporte/gimnasia-paradarol.webp', './deporte/beisbol-toque.webp', './deporte/patinaje-curvacruce.webp', './deporte/patinaje-dobleempuje.webp', './deporte/patinaje-irarueda.webp', './deporte/bmx-manual.webp', './deporte/bmx-bunnyhop.webp', './deporte/raqueta-resto.webp', './deporte/raqueta-salidapared.webp', './vendajes/tobillo.webp', './vendajes/compresion.webp', './vendajes/dedos.webp', './vendajes/pulgar.webp', './vendajes/muneca.webp', './vendajes/arco.webp', './vendajes/ktRodilla.webp', './vendajes/ktGemelo.webp', './vendajes/ktLumbar.webp', './vendajes/ktHombro.webp', './lesiones/esguince.webp', './lesiones/lca.webp', './lesiones/menisco.webp', './lesiones/luxacion.webp', './lesiones/dedo.webp', './lesiones/distension.webp', './lesiones/contusion.webp', './lesiones/tendinopatia.webp', './lesiones/aquiles.webp', './lesiones/fascitis.webp', './lesiones/fractura.webp', './lesiones/estres.webp', './lesiones/periostitis.webp', './lesiones/conmocion.webp', './lesiones/diente.webp', './lesiones/lumbalgia.webp', './lesiones/herida.webp', './sc-cmj.png', './sc-lista.png', './sc-hoy.png'];
const EXTRA = ['./i18n/en.json', './i18n/pt.json', './vendor/maplibre/maplibre-gl.mjs', './vendor/maplibre/maplibre-gl-worker.mjs', './vendor/maplibre/maplibre-gl.css'];   // solo se conservan si ya estaban guardados
const isModel = url => /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe|storage\.googleapis\.com\/mediapipe-models|fonts\.(googleapis|gstatic)\.com)\//.test(url);

// Al actualizar solo se baja lo que cambió: cada archivo se pide con el ETag de la versión anterior y, si el servidor
// responde 304 (sin cambios), se copia de la caché vieja. Antes se volvían a bajar todos (unos 10 MB) en cada versión.
async function trae(c, viejo, f) {
  const prev = viejo && await viejo.match(f), et = prev?.headers.get('ETag');
  const r = await fetch(f, et ? { cache: 'no-store', headers: { 'If-None-Match': et } } : { cache: 'no-cache' });   // no-cache: si el navegador ya lo bajó al abrir, se confirma con el servidor (304) y no se baja otra vez
  if (r.status === 304 && prev) return c.put(f, prev);
  if (!r.ok) throw new Error(f + ' ' + r.status);
  // Cloudflare manda index.html a «/»: una respuesta que viene de un desvío no sirve para abrir la app sin internet, así que se guarda limpia
  return c.put(f, r.redirected ? new Response(await r.blob(), { headers: r.headers }) : r);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const ks = (await caches.keys()).filter(k => /^saltolab-v\d+$/.test(k) && k !== CACHE).sort((a, b) => +b.slice(10) - +a.slice(10));
  const viejo = ks.length ? await caches.open(ks[0]) : null, c = await caches.open(CACHE);
  await Promise.all(FILES.map(f => trae(c, viejo, f)));
  if (viejo) for (const f of LUEGO) { const r = await viejo.match(f); if (r) await c.put(f, r); }   // lo que ya estaba guardado no se vuelve a bajar
  // idioma y mapa: si ya estaban, se confirman con el servidor (304 = se copia); sin internet se queda la copia vieja y la instalación no falla
  if (viejo) for (const f of EXTRA) { const r = await viejo.match(f); if (r) try { await trae(c, viejo, f); } catch { await c.put(f, r); } }
})()); });
// el resto, de a dos archivos y sin apuro; lo que ya está se revisa con su ETag (304 = sin cambios)
let llenando = false;
async function rellena() {
  if (llenando) return; llenando = true;
  try {
    const c = await caches.open(CACHE); if (await c.match('./__lleno')) return;
    const L = [...LUEGO]; for (const f of EXTRA) if (await c.match(f)) L.push(f);
    const uno = async () => { for (let f; (f = L.shift());) try { await trae(c, c, f); } catch {} };
    await Promise.all([uno(), uno()]);
    await c.put('./__lleno', new Response('1'));
  } finally { llenando = false; }
}
self.addEventListener('message', e => { if (e.data === 'rellena') e.waitUntil(rellena()); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MODELS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && isModel(e.request.url)) { const copy = res.clone(); caches.open(MODELS).then(c => c.put(e.request, copy)); }
    else if (res.ok && e.request.url.startsWith(self.registration.scope) && /\.(webp|jpe?g|png|mp3|bin)$|\/i18n\/.*\.json$|\/vendor\/.*\.(m?js|css)$/i.test(new URL(e.request.url).pathname)) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }   // fotos, voz, idioma y mapa al usarlos: quedan para usarlos sin internet
    return res;
  })));
});

// Avisos: llegan vacíos y aquí se piden al servidor los que tiene este teléfono (plan, vídeos, lesiones, Comunidad, aviso diario).
// Con la app abierta y a la vista no sale notificación: la app hace sonar el tono de Ímpetu y lo muestra arriba.
// Los navegadores no dejan elegir el sonido de una notificación: suena el tono del teléfono, con la vibración propia de Ímpetu.
const SB = 'https://vropwhnzmdqiigrtiapr.supabase.co', SB_KEY = 'sb_publishable_SSB1Uxgk3yCq_S0HM0PT4Q_zBDUXF7A';
const IR = { videos: './?go=videos', equipo: './?go=equipo', red: './?go=red', plan: './?go=plan', clase: './?go=clase', sesion: './?go=sesion', cmj: './?go=cmj', maleta: './?go=maleta', compe: './?go=compe', bienestar: './?go=bienestar', opiniones: './?go=opiniones', novedades: './?go=novedades', mensajes: './?go=mensajes', denuncias: './?go=denuncias' }, VIBRA = [60, 40, 60, 40, 180];
importScripts('avisos.js');
const avisa = async L => {
  if (!L) try {
    const sub = await self.registration.pushManager.getSubscription();
    const r = await fetch(`${SB}/rest/v1/rpc/sl_push_pend`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) });
    if (r.ok) L = await r.json();
  } catch {}
  if (!Array.isArray(L)) L = [];
  const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(c => c.visibilityState === 'visible' && c.focused);
  if (w) { if (L.length) w.postMessage({ avisos: L }); return; }
  if (!L.length) L = [{ titulo: 'Ímpetu', cuerpo: 'Abre Ímpetu para ver lo nuevo.', tag: 'impetu', ir: 'home' }];
  // cómo se ve y qué dice cada uno está en avisos.js. Sin mascota (lo guarda masFirma en mascota.js), con fichas de color en vez de Brinco
  const c = await caches.open(MODELS), sin = !!await c.match('./__sinmas'), lang = await (await c.match('./__lang'))?.text() || /^es|^pt/i.exec(navigator.language)?.[0].toLowerCase() || 'en', luego = { es: 'En 1 hora', pt: 'Em 1 hora' }[lang] ?? 'In 1 hour';
  const V = L.map(a => ({ a, v: AVI.ve(a, lang) })), ico = k => `avisos/${sin ? 'f' : 'b'}-${k}.webp`;
  const base = { badge: 'monochrome-512.png', renotify: true, vibrate: VIBRA, timestamp: Date.now(), lang };
  if (V.length > 3) { const j = AVI.junta(V.map(x => x.v), lang); return self.registration.showNotification(j.t, { ...base, body: j.c, icon: ico('app'), tag: 'resumen', data: { ir: 'home' } }); }
  const ult = V.findLast(x => x.v.car);   // un solo cartel cada vez: si llegan varios, los demás salen sin imagen
  for (const x of V) { const { a, v } = x, img = x === ult ? await cartel(v, sin) : null;
    await self.registration.showNotification(v.t, { ...base, body: v.c, icon: ico(v.k), tag: a.tag || 'impetu', data: { ir: a.ir, texto: a.cuerpo }, ...(img && { image: img }), actions: [{ action: 'ver', title: v.b }, ...(a.tipo === 'mascota' && !a.prueba ? [{ action: 'luego', title: luego }] : [])] }); }
};
// el cartel se dibuja en el teléfono con lo que ya trae el aviso. Si algo falla o tarda, la notificación sale sin imagen y dice lo mismo
async function cartel(v, sin) {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return null;
  const trae = async f => { const r = await caches.match(f) || await fetch(f); if (!r.ok) throw new Error(f); return r; };
  const hace = async () => {
    const [fig] = await Promise.all([sin ? null : trae(`avisos/g-${AVI.GES.includes(v.g) ? v.g : 'trofeo'}.webp`).then(r => r.blob()).then(createImageBitmap).catch(() => null),
      self.fonts && typeof FontFace !== 'undefined' && !cartel.letra ? trae('fuentes/space-grotesk.woff2').then(r => r.arrayBuffer()).then(b => new FontFace('Space Grotesk', b, { weight: '500 700' }).load()).then(f => { self.fonts.add(f); cartel.letra = 1; }).catch(() => {}) : null]);
    const o = new OffscreenCanvas(1024, 512); AVI.pinta(o.getContext('2d'), v, fig);
    const b = new Uint8Array(await (await o.convertToBlob({ type: 'image/jpeg', quality: .88 })).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
    return 'data:image/jpeg;base64,' + btoa(s);   // el navegador no deja que una notificación use un archivo guardado por la app: va dentro
  };
  return Promise.race([hace().catch(() => null), new Promise(ok => setTimeout(ok, 4000, null))]);
}
self.addEventListener('push', e => e.waitUntil(avisa()));
// «Ver un ejemplo»: la misma notificación, a los 8 segundos, para verla con la app cerrada
// lo que llegó con la app abierta mientras la persona medía o grababa y no alcanzó a salir: al dejar la app, sale como notificación
self.addEventListener('message', e => { if (e.data?.avPend?.length) e.waitUntil(avisa(e.data.avPend)); });
self.addEventListener('message', e => { const a = e.data?.masPrueba; if (a) e.waitUntil(new Promise(ok => setTimeout(ok, 8000)).then(() => avisa([{ ...a, prueba: 1 }]))); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'luego') return e.waitUntil((async () => {   // otra vez en una hora
    const sub = await self.registration.pushManager.getSubscription(); if (!sub) return;
    await fetch(`${SB}/rest/v1/rpc/sl_rec_luego`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint, texto: e.notification.data.texto, ir: e.notification.data.ir || 'home' }) });
  })().catch(() => {}));
  const ir = e.notification.data?.ir, url = IR[ir] || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(w => {
    if (!w.length) return self.clients.openWindow(url);
    w[0].postMessage({ ir }); return w[0].focus();
  }));
});
