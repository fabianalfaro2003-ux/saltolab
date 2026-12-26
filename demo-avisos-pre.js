// SOLO VISTA PREVIA: deja la app lista para probar los avisos sin pasar por las preguntas del principio
(() => { const p = new URLSearchParams(location.search), s = (k, v) => localStorage.setItem(k, v);
  if (p.get('i')) s('saltolab_lang', p.get('i')); if (p.get('t')) s('saltolab_tema', p.get('t'));
  if (!localStorage.getItem('demo_av') ) { s('demo_av', '1'); s('saltolab_perfil', 'coach'); s('saltolab_priv', JSON.stringify({ v: '2026-12-26', t: Date.now() })); s('saltolab_rcOff', '1'); s('saltolab_ctaNo', String(Date.now())); if (!localStorage.getItem('saltolab_lang')) s('saltolab_lang', 'es'); }
  const m = JSON.parse(localStorage.getItem('saltolab_masc') || '{}'); s('saltolab_masc', JSON.stringify({ ...m, on: p.get('m') ? p.get('m') === '1' : m.on ?? true, bien: false, hola: new Date().toISOString().slice(0, 10), pre: 1 })); })();
