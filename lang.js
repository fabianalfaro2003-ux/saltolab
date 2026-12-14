(function () {   // tema claro u oscuro, antes de pintar nada
  var t = localStorage.getItem('saltolab_tema') || 'oscuro';
  if (t === 'claro' || t === 'auto' && matchMedia('(prefers-color-scheme: light)').matches) document.documentElement.dataset.tema = 'claro';
})();
var LANG = localStorage.getItem('saltolab_lang') || (/^pt/i.test(navigator.language) ? 'pt' : /^es/i.test(navigator.language) ? 'es' : 'en'), LOC = { es: 'es', en: 'en', pt: 'pt-BR' }[LANG] || 'es';
if (LANG !== 'es') document.documentElement.style.visibility = 'hidden';
