// SOLO VISTA PREVIA (rama duelo-personajes-demo): una atleta inventada para probar el minijuego «Duelo de salida» del test de reacción.
// Nunca publicar. Nada sale de esta página: no hay cuenta ni nube. ?lang=es|en|pt · ?nuevo=1 borra el récord de la vista previa
(() => {
  const q = new URLSearchParams(location.search), lang = ['en', 'pt'].includes(q.get('lang')) ? q.get('lang') : 'es', k = 'demoreac-2-' + lang;
  const f0 = window.fetch.bind(window);
  window.fetch = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.reject(new TypeError('Vista previa sin nube')) : f0(u, o);
  if (localStorage.saltolab_demo !== k || q.get('nuevo')) {
    Object.keys(localStorage).filter(x => x.startsWith('saltolab')).forEach(x => localStorage.removeItem(x));
    const u = Date.now(), d = (n, h = 9) => { const x = new Date(u - n * 864e5); x.setHours(h, 0, 0, 0); return new Date(Math.min(+x, u - 6e5)).toISOString(); };
    const A = [{ id: 'a0', name: 'Ana (ejemplo)', age: 24, sex: 'F', kg: 60, cm: 168, sport: 'raqueta', u }];
    const J = [12, 8, 4, 0].map((n, i) => ({ id: 'j' + i, u, athlete: 'a0', date: d(n, 8), type: 'CMJ', h: 34 + [.4, -.3, .2, .1][i], fps: 240 }));
    const L = { saltolab: { athletes: A, groups: [], jumps: J, sprints: [], sessions: [], tests: [{ id: 'pq', u, athlete: 'a0', date: d(5), test: 'parq', ok: true }], wellness: [], plans: [], routines: [], rms: [], events: [], injuries: [], deleted: [], team: null },
      saltolab_perfil: 'atleta', saltolab_self: 'a0', saltolab_obj: { goals: ['sport'], sport: 'raqueta', focus: {}, done: 1 }, saltolab_noacc: '1', saltolab_ctaNo: String(u), saltolab_simple2: '1', saltolab_tourI: '1', saltolab_unid: 'm',
      saltolab_parq: { a0: { ok: 1, n: 0, med: 0, t: u, r: [0, 0, 0, 0, 0, 0, 0, 0] } }, saltolab_masc: { on: false }, saltolab_priv: { v: '2026-12-29a', t: 1 }, saltolab_lang: lang, saltolab_demo: k };
    for (const x in L) localStorage[x] = typeof L[x] === 'string' ? L[x] : JSON.stringify(L[x]);
  }
  addEventListener('load', () => { const t = setInterval(() => {
    if (typeof MODS === 'undefined' || !MODS.listo || typeof TOOLS === 'undefined' || document.querySelector('#intro, #splash')) return; clearInterval(t);
    const x = TOOLS.find(y => y.t === 'Tiempo de reacción'); if (x) { setMode('tools'); toolOpen(x); }   // abre directamente el test de reacción
  }, 300); });
})();
