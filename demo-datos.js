// SOLO VISTA PREVIA (rama pliometria-demo): atleta inventada para ver Pliometría. Nunca publicar.
(() => {
  const q = new URLSearchParams(location.search), caso = q.get('caso') || 'atleta', k = 'demoplio-1-' + caso;
  if (localStorage.saltolab_demo !== k) {
    Object.keys(localStorage).filter(x => x.startsWith('saltolab')).forEach(x => localStorage.removeItem(x));
    const u = Date.now(), d = n => new Date(u - n * 864e5).toISOString(), at = (id, name, age, sex, kg, cm) => ({ id, name, age, sex, kg, cm, sport: 'voleibol', grp: caso === 'coach' ? 'g1' : '', u });
    const A = caso === 'coach' ? [at('a0', 'Ana (ejemplo)', 22, 'F', 62, 172), at('a1', 'Luis (ejemplo)', 25, 'M', 80, 186), at('a2', 'Eva (ejemplo)', 14, 'F', 52, 163)] : [at('a0', 'Ana (ejemplo)', 22, 'F', 62, 172)];
    const T = A.map(a => ({ id: 'pq' + a.id, u, athlete: a.id, date: d(5), test: 'parq', ok: true }));
    if (caso === 'coach') T.push(...[['a1', 3, 3], ['a2', 0, 0]].map(([id, et, fz]) => ({ id: 'plio_' + id, u, athlete: id, date: d(9), test: 'plio', et, ini: d(9), fz, sa: 1, dias: 2, mat: ['caj', 'man', 'bal'], ck: [] })));
    const L = { saltolab: { athletes: A, groups: caso === 'coach' ? [{ id: 'g1', name: 'Voleibol', sport: 'voleibol', u }] : [], jumps: [], sprints: [], sessions: [], tests: T, wellness: [], plans: [], routines: [], rms: [], events: [], deleted: [], team: null },
      saltolab_perfil: caso === 'coach' ? 'coach' : 'atleta', saltolab_self: 'a0', saltolab_grp: caso === 'coach' ? 'g1' : '', saltolab_obj: { goals: ['sport'], sport: 'voleibol', focus: {}, done: 1 }, saltolab_noacc: '1', saltolab_ctaNo: String(u), saltolab_simple2: '1',
      saltolab_masc: { on: false }, saltolab_priv: { v: '2026-12-26e', t: 1 }, saltolab_lang: 'es', saltolab_demo: k };
    if (caso === 'coach') delete L.saltolab_self;
    for (const x in L) localStorage[x] = typeof L[x] === 'string' ? L[x] : JSON.stringify(L[x]);
  }
  addEventListener('load', () => { const t = setInterval(() => { if (typeof MODS === 'undefined' || !MODS.listo || typeof pmHtml !== 'function') return; clearInterval(t); ENT.v = 'plio'; vIr('entreno'); }, 200); });
})();
