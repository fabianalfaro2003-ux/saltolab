// SOLO VISTA PREVIA (rama *-demo): equipo inventado para ver el «Expediente» y las «Novedades». Nunca publicar.
(function () {
  if (!/exdemo/.test(location.hash) || sessionStorage.getItem('exdemo') === '1' && !/exdemo=nuevo/.test(location.hash)) return;
  sessionStorage.setItem('exdemo', '1');
  Object.keys(localStorage).filter(k => k.startsWith('saltolab')).forEach(k => localStorage.removeItem(k));   // lo que dejó otra vista previa en esta misma dirección no se mezcla
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, uid = () => 'd' + Math.floor(rnd() * 1e12).toString(36);
  const day = (k, h = 17, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); d.setDate(d.getDate() - k); return d.toISOString(); };
  const C = { id: 'cdemo', name: 'Club Halcones', u: 1 }, G = [{ id: 'gdemo', name: 'Sub-20', sport: 'futbol', club: 'cdemo', u: 1 }, { id: 'gdemo2', name: 'Sub-17', sport: 'futbol', club: 'cdemo', u: 1 }];
  const A = [['Valentina Ríos', 'F', 58, 165, '2004-03-11', 36, 0], ['Santiago Mejía', 'M', 74, 180, '2003-07-02', 44, 0], ['Mateo Cárdenas', 'M', 66, 174, '2010-05-20', 37, 1],
    ['Isabella Gómez', 'F', 61, 168, '2005-01-30', 32, 0], ['Juan Pablo Osorio', 'M', 79, 184, '2002-11-14', 47, 0], ['Camila Herrera', 'F', 54, 160, '2009-09-08', 30, 1]]
    .map(([name, sex, kg, cm, birth, cmj, g], i) => ({ id: 'a' + i, name, sex, kg, cm, birth, age: Math.floor((Date.now() - Date.parse(birth)) / 31557600000), grp: G[g].id, sport: 'futbol',
      pos: ['Volante', 'Delantero', 'Lateral', 'Central', 'Portero', 'Extremo'][i], u: 1, _cmj: cmj }));
  const db = { athletes: [], jumps: [], sprints: [], tests: [], wellness: [], sessions: [], rms: [], injuries: [], groups: G, clubs: [C], atts: [], bodies: [], deleted: [], plans: [], goals: [], notes: [], events: [], routines: [], segs: [], kudos: [], cmts: [], chals: [], posts: [], videos: [], foods: [], waters: [], mplans: [], cfgs: [] };
  const nov = [], llega = (id, kind, aid, minAntes) => nov.push([id, kind, aid, Date.now() - minAntes * 6e4]);
  A.forEach((a, i) => {
    const F = a.sex === 'F', c0 = a._cmj; delete a._cmj; db.athletes.push(a);
    for (let k = 84; k >= 2; k -= 7 + Math.floor(rnd() * 4)) {
      const prog = (84 - k) / 84, h = c0 * (0.93 + 0.08 * prog) + (rnd() - 0.5) * 1.4;
      db.jumps.push({ id: uid(), u: 1, athlete: a.id, date: day(k), type: 'CMJ', load: 0, h, ft: Math.sqrt(8 * h / 100 / 9.81) * 1000 });
      const t30 = (F ? 4.75 : 4.25) - 0.15 * prog + (rnd() - 0.5) * 0.06 - i * 0.01, V0 = 30 / t30 * 1.18;
      if (k % 2 === 0) db.sprints.push({ id: uid(), u: 1, athlete: a.id, date: day(k), fps: 60, splits: [[10, t30 * 0.43], [20, t30 * 0.72], [30, t30]], vmax: V0 * 0.9, tau: 1.1, F0: F ? 7.2 : 8.1, V0, Pmax: V0 * (F ? 7.2 : 8.1) / 4 });
      db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(k + 1), test: '505', t: (F ? 2.62 : 2.38) - 0.08 * prog + (rnd() - 0.5) * 0.05 });
    }
    db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(30), test: 'nav', n: Math.round(((F ? 8.5 : 10.5) + rnd() * 2) * 2) / 2, v: 12 });
    db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(20), test: 'broad', dist: Math.round((F ? 190 : 235) + rnd() * 25) });
    db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(40), test: 'parq', ok: true });
    db.rms.push({ id: 'rm' + a.id + '_Sentadilla', u: 1, athlete: a.id, date: day(15), ex: 'Sentadilla', kg: Math.round(a.kg * ((F ? 1.2 : 1.55) + rnd() * 0.4)) });
    for (let k = 20; k >= 1; k--) {
      if (k % 7 !== 6 && rnd() > 0.25) { const min = 55 + Math.round(rnd() * 35), rpe = 4 + Math.round(rnd() * 4); db.sessions.push({ id: uid(), u: 1, athlete: a.id, date: day(k, 18), min, rpe, load: min * rpe, type: ['Fuerza', 'Técnica', 'Velocidad', 'Resistencia'][k % 4] }); }
      db.wellness.push({ id: uid(), u: 1, athlete: a.id, date: day(k, 7, 30), sleep: 4, fatigue: 3, soreness: 3, stress: 4, mood: 4, score: Math.round(15 + rnd() * 8), hrs: 7 + Math.round(rnd() * 3) / 2 });
    }
    db.bodies.push({ id: uid(), u: 1, athlete: a.id, date: day(10), kg: a.kg, cm: a.cm, bmi: a.kg / (a.cm / 100) ** 2, fat: F ? 21 : 12 });
    db.goals.push({ id: uid(), u: 1, athlete: a.id, date: day(25), metric: 'CMJ (cm)', target: Math.round(c0 * 1.06), start: c0, deadline: new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10) });
  });
  // lo que «acaba de llegar» de los teléfonos de tres atletas
  const pon = (L, kind, o, aid, minAntes) => { const x = { id: uid(), u: 2, athlete: aid, ...o }; L.push(x); llega(x.id, kind, aid, minAntes); return x; };
  pon(db.jumps, 'jump', { date: day(0, 16, 5), type: 'CMJ', load: 0, h: 37.8, ft: 555 }, 'a0', 12);
  pon(db.jumps, 'jump', { date: day(0, 16, 7), type: 'CMJ', load: 0, h: 38.4, ft: 559 }, 'a0', 12);
  pon(db.sessions, 'session', { date: day(0, 17, 30), type: 'Fuerza', min: 62, rpe: 7, load: 434, ej: [{ ex: 'Sentadilla trasera', p: [4, 6, 0, 2, 70], s: [[70, 6, 2], [70, 6, 2], [72.5, 6, 1], [72.5, 5, 1]] }, { ex: 'Press de banca', p: [3, 8, 0, 2, 37.5], s: [[37.5, 8, 2], [37.5, 8, 2], [37.5, 7, 1]] }] }, 'a0', 9);
  pon(db.wellness, 'wellness', { date: day(0, 7, 20), sleep: 4, fatigue: 4, soreness: 3, stress: 4, mood: 5, score: 20, hrs: 8 }, 'a0', 300);
  pon(db.tests, 'test', { date: day(0, 15, 40), test: 'reac', v: 268, t: 241, n: 4 }, 'a2', 48);
  pon(db.tests, 'test', { date: day(0, 15, 55), test: 'broad', dist: 228 }, 'a2', 47);
  pon(db.sessions, 'session', { date: day(0, 6, 40), type: 'Carrera', min: 34, rpe: 5, load: 170, km: 6.2, up: 48 }, 'a2', 600);
  db.rms.push({ id: 'rma1_press-de-banca', u: 2, athlete: 'a1', date: day(0, 18, 10), ex: 'Press de banca', kg: 62.5, m: 'e' });
  pon(db.tests, 'test', { date: day(0, 18, 10), test: 'rm1', ex: 'Press de banca', kg: 62.5, tipo: 'r', a: [[55, 5]] }, 'a1', 3);
  pon(db.bodies, 'body', { date: day(0, 8, 0), kg: 74.4, cm: 180, bmi: 74.4 / 3.24, fat: 11.6 }, 'a1', 700);
  pon(db.goals, 'goal', { date: day(0, 18, 20), metric: 'Sprint 30 m (s)', target: 4.05, start: 4.18, deadline: new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10) }, 'a1', 2);
  // ayer: vistos
  pon(db.jumps, 'jump', { date: day(1, 16, 0), type: 'SJ', load: 0, h: 33.1 }, 'a3', 1500);
  pon(db.sessions, 'session', { date: day(1, 18, 0), type: 'Técnica', min: 75, rpe: 6, load: 450 }, 'a3', 1490);
  nov.sort((p, q) => p[3] - q[3]);
  db.injuries.push({ id: uid(), u: 1, athlete: 'a3', date: day(4), zone: 'Tobillo', side: 'Derecho', sev: 1, days: 14 });
  localStorage.setItem('saltolab', JSON.stringify(db));
  localStorage.setItem('saltolab_nov', JSON.stringify({ L: nov, v: Date.now() - 1200 * 6e4, a: {} }));
  localStorage.setItem('saltolab_perfil', 'coach');
  localStorage.setItem('saltolab_obj', JSON.stringify({ rol: 'coach', goals: ['rend'], focus: {}, done: 1 }));
  localStorage.setItem('saltolab_pasos', '99'); localStorage.setItem('saltolab_grp', '');
  localStorage.setItem('saltolab_priv', JSON.stringify({ v: '2026-12-29c', t: 1 }));   // la política ya aceptada: la vista previa abre directo
  localStorage.setItem('saltolab_masc', JSON.stringify({ on: false, hola: '2000-01-01', bien: false, habla: false, oye: false, voz: 'no' }));   // sin el saludo de Brinco encima
  localStorage.setItem('saltolab_noacc', '1'); localStorage.setItem('saltolab_ctaNo', String(Date.now()));
  localStorage.setItem('saltolab_rcVisto', JSON.stringify(['expediente']));   // sin la explicación de primera vez encima
})();
// la vista previa abre sola el expediente de una atleta inventada
if (/exdemo/.test(location.hash)) addEventListener('load', () => { const abre = n => { if (typeof modsCarga !== 'function') return n > 0 && setTimeout(() => abre(n - 1), 500);
  modsCarga().then(() => { if (typeof exAbrir === 'function' && !document.querySelector('dialog[open]')) exAbrir('a0'); }); }; setTimeout(() => abre(20), 1200); });
