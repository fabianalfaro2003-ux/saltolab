// SOLO VISTA PREVIA (rama pizarra-pantalla-completa-demo): equipo inventado para probar la pizarra en pantalla completa. Nunca publicar.
// ?deporte=ultimate (por defecto) | futbol | futsal | baloncesto | voleibol | balonmano | rugby | beisbol · ?lang=es|en|pt.
// Nada sale de esta página: las llamadas al servidor se contestan vacías.
(() => {
  const q = new URLSearchParams(location.search), D = ['ultimate', 'futbol', 'futsal', 'baloncesto', 'voleibol', 'balonmano', 'rugby', 'beisbol'];
  const sp = D.includes(q.get('deporte')) ? q.get('deporte') : 'ultimate', lang = ['en', 'pt'].includes(q.get('lang')) ? q.get('lang') : 'es', k = 'demopz-1-' + sp + lang;
  const f0 = window.fetch.bind(window);
  window.fetch = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.resolve(new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } })) : f0(u, o);
  if (localStorage.saltolab_demo !== k) {
    Object.keys(localStorage).filter(x => x.startsWith('saltolab')).forEach(x => localStorage.removeItem(x));
    const u = Date.now(), at = (id, name, age, sex, kg, cm) => ({ id, name, age, sex, kg, cm, sport: sp, grp: 'g1', u });
    const A = [at('a0', 'Ana (ejemplo)', 22, 'F', 58, 168), at('a1', 'Luis (ejemplo)', 24, 'M', 70, 180), at('a2', 'Eva (ejemplo)', 21, 'F', 52, 163)];
    const L = { saltolab: { athletes: A, groups: [{ id: 'g1', name: 'Equipo de ejemplo', sport: sp, u }], jumps: [], sprints: [], sessions: [], tests: [], wellness: [], plans: [], routines: [], rms: [], events: [], deleted: [], team: null },
      saltolab_perfil: 'coach', saltolab_grp: 'g1', saltolab_obj: { goals: ['sport'], sport: sp, focus: {}, done: 1 }, saltolab_noacc: '1', saltolab_ctaNo: String(u), saltolab_simple2: '1', saltolab_tourI: '1',
      saltolab_masc: { on: false }, saltolab_priv: { v: '2026-12-26e', t: 1 }, saltolab_lang: lang, saltolab_demo: k };
    for (const x in L) localStorage[x] = typeof L[x] === 'string' ? L[x] : JSON.stringify(L[x]);
  }
  // abre directamente la pizarra y deja una jugada de ejemplo en «Mis jugadas»
  addEventListener('load', () => { const t = setInterval(() => {
    if (typeof MODS === 'undefined' || !MODS.listo || typeof pzDibuja !== 'function' || typeof depIr !== 'function') return; clearInterval(t);
    if (!localStorage.saltolab_pizarra) { const i = PZ_LIB[sp].findIndex(E => E.t === 'j'), j = pzDeLib(sp, Math.max(0, i));
      j.n = { es: 'Jugada de ejemplo', en: 'Example play', pt: 'Jogada de exemplo' }[lang]; j.pasos.forEach(P => { if (P.t) { P.t = typeof T === 'function' ? T(P.t) : P.t; P.tp = 1; } });
      localStorage.saltolab_pizarra = JSON.stringify({ [sp]: [j] }); }
    DEPV.tab = 'z'; depIr('t:Tu deporte'); setTimeout(() => document.querySelector('#pzBox')?.scrollIntoView({ block: 'start' }), 600);
  }, 200); });
})();
