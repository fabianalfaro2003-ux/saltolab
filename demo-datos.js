// SOLO VISTA PREVIA (rama mejores-entrenadores-demo): equipo y atleta inventados para ver el repaso, los estándares y la corrección corta. Nunca publicar.
// ?caso=coach (por defecto) o ?caso=atleta · ?lang=es|en|pt. Nada sale de esta página: las llamadas al servidor se contestan vacías.
(() => {
  const q = new URLSearchParams(location.search), caso = q.get('caso') === 'atleta' ? 'atleta' : 'coach', lang = ['en', 'pt'].includes(q.get('lang')) ? q.get('lang') : 'es', k = 'demoent-1-' + caso + lang;
  const f0 = window.fetch.bind(window);
  window.fetch = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.resolve(new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } })) : f0(u, o);
  if (localStorage.saltolab_demo !== k) {
    Object.keys(localStorage).filter(x => x.startsWith('saltolab')).forEach(x => localStorage.removeItem(x));
    const u = Date.now(), d = n => new Date(u - n * 864e5).toISOString(), dia = n => new Date(u - n * 864e5).toLocaleDateString('sv');
    const at = (id, name, age, sex, kg, cm) => ({ id, name, age, sex, kg, cm, sport: 'voleibol', grp: caso === 'coach' ? 'g1' : '', u });
    const A = caso === 'coach' ? [at('a0', 'Ana (ejemplo)', 16, 'F', 58, 168), at('a1', 'Luis (ejemplo)', 17, 'M', 70, 180), at('a2', 'Eva (ejemplo)', 15, 'F', 52, 163)] : [at('a0', 'Ana (ejemplo)', 16, 'F', 58, 168)];
    const T = A.map(a => ({ id: 'pq' + a.id, u, athlete: a.id, date: d(5), test: 'parq', ok: true }));
    const S = A.flatMap(a => [1, 3, 5].map(n => ({ id: 's' + a.id + n, u, athlete: a.id, date: d(n), min: 75, rpe: 6, load: 450, type: 'Técnica' })));
    const std = ['Llegamos 10 minutos antes.', 'Siguiente jugada: tras un error, a lo que viene.', 'Animamos a quien falla.'];
    const L = { saltolab: { athletes: A, groups: caso === 'coach' ? [{ id: 'g1', name: 'Voleibol sub-17', sport: 'voleibol', u, std }] : [], jumps: [], sprints: [], sessions: S, tests: T, wellness: [], plans: [], routines: [], rms: [], events: [], deleted: [], team: null },
      saltolab_perfil: caso, saltolab_self: 'a0', saltolab_grp: caso === 'coach' ? 'g1' : '', saltolab_obj: { goals: ['sport'], sport: 'voleibol', focus: {}, done: 1 }, saltolab_noacc: '1', saltolab_ctaNo: String(u), saltolab_simple2: '1', saltolab_tourI: '1',
      saltolab_parq: { a0: { ok: 1, n: 0, med: 0, t: u, r: [0, 0, 0, 0, 0, 0, 0, 0] } },
      saltolab_repaso: caso === 'coach' ? { 'g:g1': [{ d: dia(2), b: 'Se hablaron más en defensa', m: 'El último juego se alargó', a: 'Empezamos con el juego y dejamos lo físico al final' }] } : { 'a:a0': [{ d: dia(1), b: 'Mantuve el ritmo en las últimas series', m: 'Calenté con prisa', a: 'Llego 10 minutos antes para calentar' }] },
      saltolab_masc: { on: false }, saltolab_priv: { v: '2026-12-26e', t: 1 }, saltolab_lang: lang, saltolab_demo: k };
    if (caso === 'coach') delete L.saltolab_self; else L.saltolab_coach = { tok: 'demo', aid: 'a0', name: 'Voleibol sub-17', std };
    for (const x in L) localStorage[x] = typeof L[x] === 'string' ? L[x] : JSON.stringify(L[x]);
  }
  addEventListener('load', () => { const t = setInterval(() => { if (typeof MODS === 'undefined' || !MODS.listo || typeof rpHoy !== 'function') return; clearInterval(t); ENT.v = 'hoy'; vIr('entreno'); setTimeout(() => document.querySelector('.rpHoy')?.scrollIntoView({ block: 'center' }), 600); }, 200); });
})();
