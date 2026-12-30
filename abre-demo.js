// SOLO VISTA PREVIA (rama *-demo): entrenador inventado con sus atletas y su propia ficha, para ver en quién abre la app. Nunca publicar.
(function () {
  if (!/abredemo/.test(location.hash) || sessionStorage.getItem('abredemo') === '1' && !/abredemo=nuevo/.test(location.hash)) return;
  sessionStorage.setItem('abredemo', '1');
  Object.keys(localStorage).filter(k => k.startsWith('saltolab')).forEach(k => localStorage.removeItem(k));   // lo que dejó otra vista previa en esta misma dirección no se mezcla
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, uid = () => 'd' + Math.floor(rnd() * 1e12).toString(36);
  const day = (k, h = 17, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); d.setDate(d.getDate() - k); return d.toISOString(); };
  const C = { id: 'cdemo', name: 'Club Halcones', u: 1 }, G = [{ id: 'gdemo', name: 'Sub-20', sport: 'ultimate', club: 'cdemo', u: 1 }, { id: 'gdemo2', name: 'Sub-17', sport: 'ultimate', club: 'cdemo', u: 1 }];
  const A = [['Valentina Ríos', 'F', 58, 165, '2004-03-11', 36, 0], ['Santiago Mejía', 'M', 74, 180, '2003-07-02', 44, 0], ['Mateo Cárdenas', 'M', 66, 174, '2010-05-20', 37, 1],
    ['Isabella Gómez', 'F', 61, 168, '2005-01-30', 32, 0], ['Camila Herrera', 'F', 54, 160, '2009-09-08', 30, 1]]
    .map(([name, sex, kg, cm, birth, cmj, g], i) => ({ id: 'a' + i, name, sex, kg, cm, birth, age: Math.floor((Date.now() - Date.parse(birth)) / 31557600000), grp: G[g].id, u: 1, _cmj: cmj }));
  A.push({ id: 'yo', name: 'Tú (ejemplo)', sex: 'M', kg: 72, cm: 176, birth: '2000-06-15', age: Math.floor((Date.now() - Date.parse('2000-06-15')) / 31557600000), u: 1, _cmj: 42 });   // la ficha propia del entrenador
  const db = { athletes: [], jumps: [], sprints: [], tests: [], wellness: [], sessions: [], rms: [], injuries: [], groups: G, clubs: [C], atts: [], bodies: [], deleted: [], plans: [], goals: [], notes: [], events: [], routines: [], segs: [], kudos: [], cmts: [], chals: [], posts: [], videos: [], foods: [], waters: [], mplans: [], cfgs: [] };
  A.forEach(a => { const c0 = a._cmj; delete a._cmj; db.athletes.push(a);
    for (let k = 56; k >= 1; k -= 7 + Math.floor(rnd() * 4)) { const h = c0 * (0.94 + 0.07 * (56 - k) / 56) + (rnd() - 0.5) * 1.4;
      db.jumps.push({ id: uid(), u: 1, athlete: a.id, date: day(k), type: 'CMJ', load: 0, h, ft: Math.sqrt(8 * h / 100 / 9.81) * 1000 }); } });
  localStorage.setItem('saltolab', JSON.stringify(db));
  localStorage.setItem('saltolab_self', 'yo');
  localStorage.setItem('saltolab_perfil', 'coach');
  localStorage.setItem('saltolab_obj', JSON.stringify({ rol: 'coach', goals: ['rend'], focus: {}, done: 1 }));
  localStorage.setItem('saltolab_pasos', '99'); localStorage.setItem('saltolab_grp', ''); localStorage.setItem('saltolab_tourI', '9');
  localStorage.setItem('saltolab_priv', JSON.stringify({ v: '2026-12-29c', t: 1 }));   // la política ya aceptada: la vista previa abre directo
  localStorage.setItem('saltolab_masc', JSON.stringify({ on: false, hola: '2000-01-01', bien: false, habla: false, oye: false, voz: 'no' }));   // sin el saludo de Brinco encima
  localStorage.setItem('saltolab_noacc', '1'); localStorage.setItem('saltolab_ctaNo', String(Date.now()));
})();
