// SOLO VISTA PREVIA: memoria propia (no toca lo guardado por otras vistas previas ni lo guarda al cerrar), sin cuenta ni preguntas
{ const m = { saltolab_noacc: '1', saltolab_perfil: 'coach', saltolab_rcOff: '1', saltolab_tourI: 'done', saltolab_masc: '{"on":false,"elige":1}', saltolab_lang: new URLSearchParams(location.search).get('lang') || 'es', saltolab_tema: new URLSearchParams(location.search).get('tema') || 'oscuro',
    saltolab: JSON.stringify({ athletes: [{ id: 1, name: 'Ejemplo Ana', kg: 60, cm: 170, age: 22, sexo: 'f', sport: 'voleibol' }], jumps: [] }) };
  const api = { getItem: k => Object.hasOwn(m, k) ? m[k] : null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, clear: () => { for (const k in m) delete m[k]; }, key: i => Object.keys(m)[i] ?? null };
  Object.defineProperty(window, 'localStorage', { configurable: true, value: new Proxy(m, { get: (t, k) => k in api ? api[k] : k === 'length' ? Object.keys(t).length : t[k] }) }); }
(function () {   // tema claro u oscuro, antes de pintar nada
  var t = localStorage.getItem('saltolab_tema') || 'oscuro';
  if (t === 'claro' || t === 'auto' && matchMedia('(prefers-color-scheme: light)').matches) document.documentElement.dataset.tema = 'claro';
})();
var LANG = localStorage.getItem('saltolab_lang') || (/^pt/i.test(navigator.language) ? 'pt' : /^es/i.test(navigator.language) ? 'es' : 'en'), LOC = { es: 'es', en: 'en', pt: 'pt-BR' }[LANG] || 'es';
if (LANG !== 'es') document.documentElement.style.visibility = 'hidden';
