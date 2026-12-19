const $ = s => document.querySelector(s), out = $('#out');
function datos() {
  const d = { athletes: [], jumps: [], sprints: [], bodies: [], sessions: [], wellness: [], tests: [] }, now = Date.now(), rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 15; i++) {
    const id = 'a' + i + 'xxxxxxxxxx', kg = Math.round(rnd(55, 90));
    d.athletes.push({ id, name: 'Atleta ' + (i + 1), kg, cm: Math.round(rnd(160, 192)), sex: i % 2 ? 'F' : 'M', sport: 'futbol', u: now });
    for (let j = 0; j < 60; j++) {
      const date = new Date(now - j * 3 * 864e5).toISOString(), h = rnd(28, 48), type = j % 3 ? 'CMJ' : 'SJ';
      d.jumps.push({ id: 'j' + i + '_' + j, u: now, athlete: id, date, type, load: 0, h, ft: Math.sqrt(8 * h / 100 / 9.81) * 1000, pw: 60.7 * h + 45.3 * kg - 2055 });
      const min = Math.round(rnd(45, 100)), rpe = Math.round(rnd(3, 9));
      d.sessions.push({ id: 's' + i + '_' + j, u: now, athlete: id, date, min, rpe, load: min * rpe, type: 'Entreno' });
    }
  }
  localStorage.setItem('saltolab', JSON.stringify(d));
  localStorage.setItem('saltolab_perfil', 'coach'); localStorage.setItem('saltolab_noacc', '1'); localStorage.setItem('saltolab_ctaNo', String(Date.now()));
  localStorage.setItem('saltolab_lang', 'es');
  out.textContent = 'Datos listos: 15 atletas, 900 saltos, 900 sesiones.';
}
async function frio() {
  for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  for (const k of await caches.keys()) await caches.delete(k);
  carga('frío');
}
function carga(tipo) {
  out.textContent = 'Cargando (' + tipo + ')…';
  const f = $('#f'); f.src = 'about:blank';
  setTimeout(() => { f.src = $('#pag').value + '?t=' + Date.now(); f.onload = () => setTimeout(() => informe(tipo), 6000); }, 100);
}
function informe(tipo) {
  const w = $('#f').contentWindow, p = w.performance, nav = p.getEntriesByType('navigation')[0] || {}, r = x => Math.round(x);
  const fcp = (p.getEntriesByName('first-contentful-paint')[0] || {}).startTime;
  const marks = p.getEntriesByType('mark').filter(m => m.name.startsWith('m:')).map(m => m.name.slice(2) + '=' + r(m.startTime)).join(' ');
  const res = p.getEntriesByType('resource'); let tb = 0, eb = 0, db = 0;
  const big = res.map(e => { tb += e.transferSize; eb += e.encodedBodySize; db += e.decodedBodySize; return e; })
    .sort((a, b) => b.decodedBodySize - a.decodedBodySize).slice(0, 14)
    .map(e => e.name.split('/').slice(-1)[0].split('?')[0].slice(0, 28) + ' ' + r(e.encodedBodySize / 1024) + 'k/' + r(e.decodedBodySize / 1024) + 'k t' + r(e.transferSize / 1024) + ' @' + r(e.startTime) + '-' + r(e.responseEnd));
  const lt = w.__lt || [], ltSum = lt.reduce((s, x) => s + x[1], 0), ltMax = lt.reduce((s, x) => Math.max(s, x[1]), 0);
  const hoy = w.document.querySelector('#home') ? 'hoy-ok' : '';
  out.textContent = [
    'TIPO ' + tipo + ' ' + hoy + ' UA ' + navigator.hardwareConcurrency + 'cpu',
    'html ' + r(nav.responseEnd || 0) + ' interactivo ' + r(nav.domInteractive || 0) + ' DCL ' + r(nav.domContentLoadedEventEnd || 0) + ' load ' + r(nav.loadEventEnd || 0) + ' FCP ' + r(fcp || 0) + ' LCP ' + (w.__lcp || 0),
    'MARCAS ' + marks,
    'LARGAS n' + lt.length + ' suma' + ltSum + ' max' + ltMax + ' :: ' + lt.slice(0, 12).map(x => x.join('+')).join(' '),
    'RECURSOS n' + res.length + ' transfer ' + r(tb / 1024) + 'k comprimido ' + r(eb / 1024) + 'k real ' + r(db / 1024) + 'k',
    ...big
  ].join('\n');
}
function bench() { const t = performance.now(); let x = 0; for (let i = 0; i < 3e7; i++) x += Math.sqrt(i); out.textContent = 'bench ' + Math.round(performance.now() - t) + ' ms ' + (x > 0); }
async function cache() { const L = []; for (const k of await caches.keys()) { const c = await caches.open(k), ks = await c.keys(); L.push(k + ': ' + ks.length + ' archivos' + (ks.some(r => r.url.endsWith('__lleno')) ? ' (lleno)' : '') + ' fotos ' + ks.filter(r => /\.webp$/.test(r.url)).length + ' i18n ' + ks.filter(r => /i18n/.test(r.url)).length + ' mapa ' + ks.filter(r => /maplibre/.test(r.url)).length); } out.textContent = 'CACHE ' + (L.join(' | ') || 'vacía'); }
$('#bK') && ($('#bK').onclick = cache);
$('#bD').onclick = datos; $('#bF').onclick = frio; $('#bC').onclick = () => carga('caliente'); $('#bB').onclick = bench;
