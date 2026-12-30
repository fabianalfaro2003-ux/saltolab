// SOLO VISTA PREVIA (rama *-demo): un atleta de ejemplo, inventado, para abrir directo la guía de recuperación. Nunca publicar.
// #recudemo=ent | les | fis | menor
(function () {
  const m = location.hash.match(/recudemo=?(\w*)/); if (!m) return; const que = m[1] || 'ent', menor = que === 'menor';
  Object.keys(localStorage).filter(k => k.startsWith('saltolab') && k !== 'saltolab_lang' && k !== 'saltolab_tema').forEach(k => localStorage.removeItem(k));
  const nac = menor ? '2011-04-12' : '1998-04-12';
  const a = { id: 'yo', name: menor ? 'Sofía (ejemplo)' : 'Tú (ejemplo)', sex: menor ? 'F' : 'M', kg: menor ? 48 : 70, cm: menor ? 158 : 176, birth: nac, age: Math.floor((Date.now() - Date.parse(nac)) / 31557600000), sport: 'atletismo', u: 1 };
  const db = { athletes: [a], tests: [{ id: 'pq', u: 1, athlete: 'yo', date: new Date().toISOString(), test: 'parq', ok: true, n: 0, med: false }] };
  'jumps sprints wellness sessions rms injuries groups clubs atts bodies deleted plans goals notes events routines segs kudos cmts chals posts videos foods waters mplans cfgs'.split(' ').forEach(k => db[k] = []);
  const L = { saltolab: db, saltolab_perfil: 'atleta', saltolab_self: 'yo', saltolab_obj: { rol: 'atleta', goals: ['rend'], focus: {}, done: 1 }, saltolab_pasos: '99', saltolab_priv: { v: '2026-12-29c', t: 1 },
    saltolab_masc: { on: false, hola: '2000-01-01', bien: false, habla: false, oye: false, voz: 'no' }, saltolab_noacc: '1', saltolab_ctaNo: String(Date.now()), saltolab_rcOff: '1', saltolab_tourI: 'done' };
  for (const k in L) localStorage.setItem(k, typeof L[k] === 'string' ? L[k] : JSON.stringify(L[k]));
  addEventListener('load', () => { const t = setInterval(() => { if (typeof MODS === 'undefined' || !MODS.listo || typeof rqIr !== 'function') return; clearInterval(t);
    if (que === 'les' || que === 'fis') rqIr(que); else asisIr('t:Recuperación con evidencia'); }, 200); });
})();
