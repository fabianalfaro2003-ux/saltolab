// SOLO VISTA PREVIA (rama panel-demo): datos inventados para ver el Panel del atleta. Nunca publicar.
(function () {
  if (!/pndemo/.test(location.hash) || sessionStorage.getItem('pndemo') === '1' && !/pndemo=nuevo/.test(location.hash)) return;
  sessionStorage.setItem('pndemo', '1');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, uid = () => 'd' + Math.floor(rnd() * 1e12).toString(36);
  const day = k => { const d = new Date(); d.setHours(17, 0, 0, 0); d.setDate(d.getDate() - k); return d.toISOString(); };
  const G = { id: 'gdemo', name: 'Sub-20 Halcones', sport: 'futbol', u: Date.now() };
  const A = [['Valentina Ríos', 'F', 58, 165, '2004-03-11', 22, 36], ['Santiago Mejía', 'M', 74, 180, '2003-07-02', 23, 44], ['Mateo Cárdenas', 'M', 70, 176, '2009-05-20', 16, 38],
    ['Isabella Gómez', 'F', 61, 168, '2005-01-30', 21, 32], ['Juan Pablo Osorio', 'M', 79, 184, '2002-11-14', 24, 47], ['Camila Herrera', 'F', 55, 160, '2006-09-08', 20, 30]]
    .map(([name, sex, kg, cm, birth, age, cmj], i) => ({ id: 'a' + i, name, sex, kg, cm, birth, age, grp: G.id, pos: ['Volante', 'Delantero', 'Lateral', 'Central', 'Portero', 'Extremo'][i], u: Date.now(), _cmj: cmj }));
  const db = { athletes: [], jumps: [], sprints: [], tests: [], wellness: [], sessions: [], rms: [], injuries: [], groups: [G], atts: [], bodies: [], deleted: [], plans: [], goals: [], notes: [], events: [], routines: [], segs: [], kudos: [], cmts: [], chals: [], videos: [], foods: [], waters: [], mplans: [], cfgs: [] };
  A.forEach((a, i) => {
    const F = a.sex === 'F', c0 = a._cmj; delete a._cmj; db.athletes.push(a);
    for (let k = 120; k >= 0; k -= 7 + Math.floor(rnd() * 4)) {
      const prog = (120 - k) / 120, h = c0 * (0.92 + 0.1 * prog) + (rnd() - 0.5) * 1.6;
      db.jumps.push({ id: uid(), u: 1, athlete: a.id, date: day(k), type: 'CMJ', load: 0, h, ft: Math.sqrt(8 * h / 100 / 9.81) * 1000 });
      if (k % 3 === 0) db.jumps.push({ id: uid(), u: 1, athlete: a.id, date: day(k), type: 'SJ', load: 0, h: h * 0.9 });
      const t30 = (F ? 4.75 : 4.25) - 0.15 * prog + (rnd() - 0.5) * 0.06 - i * 0.01, V0 = 30 / t30 * 1.18;
      if (k % 2 === 0) db.sprints.push({ id: uid(), u: 1, athlete: a.id, date: day(k), splits: [[10, t30 * 0.43], [20, t30 * 0.72], [30, t30]], F0: F ? 7.2 : 8.1, V0, Pmax: V0 * (F ? 7.2 : 8.1) / 4 });
      db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(k + 1), test: '505', t: (F ? 2.62 : 2.38) - 0.08 * prog + (rnd() - 0.5) * 0.05 });
    }
    db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(30), test: 'nav', n: (F ? 8.5 : 10.5) + rnd() * 2, v: 12 });
    db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(9), test: 'flying', t: (F ? 1.22 : 1.08) + rnd() * 0.06 });
    db.tests.push({ id: uid(), u: 1, athlete: a.id, date: day(20), test: 'broad', dist: (F ? 190 : 235) + rnd() * 25 });
    db.rms.push({ id: 'rm' + a.id, u: 1, athlete: a.id, date: day(15), ex: 'Sentadilla', kg: Math.round(a.kg * ((F ? 1.2 : 1.55) + rnd() * 0.4)) });
    for (let k = 27; k >= 0; k--) {
      if (k % 7 !== 6) db.sessions.push({ id: uid(), u: 1, athlete: a.id, date: day(k), min: 60 + Math.round(rnd() * 40), rpe: 4 + Math.round(rnd() * 4), load: 0, type: 'Técnico-táctico' });
      db.wellness.push({ id: uid(), u: 1, athlete: a.id, date: day(k), score: Math.round(15 + rnd() * 8 - (i === 3 && k < 2 ? 6 : 0)) });
    }
    db.bodies.push({ id: uid(), u: 1, athlete: a.id, date: day(10), kg: a.kg, cm: a.cm, bmi: a.kg / (a.cm / 100) ** 2, fat: F ? 21 : 12 });
  });
  db.sessions.forEach(s => s.load = s.min * s.rpe);
  db.injuries.push({ id: uid(), u: 1, athlete: 'a3', date: day(4), zone: 'Tobillo', days: 14, type: 'Esguince' });
  for (let k = 80; k >= 0; k -= 3) db.atts.push({ id: uid(), u: 1, date: day(k), all: A.map(a => a.id), ids: A.map(a => a.id).filter(() => rnd() > 0.12) });
  localStorage.setItem('saltolab', JSON.stringify(db));
  localStorage.setItem('saltolab_perfil', 'coach');
  localStorage.setItem('saltolab_obj', JSON.stringify({ rol: 'coach', goals: ['rend'], focus: {}, done: 1 }));
  localStorage.setItem('saltolab_pasos', '99'); localStorage.setItem('saltolab_grp', G.id);
})();
addEventListener('load', () => setTimeout(() => {
  if (!/pndemo/.test(location.hash)) return;
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  const m = /pres=(\d)/.exec(location.hash); if (m) localStorage.setItem('saltolab_pnpres', m[1]);
  const id = (/atl=(\w+)/.exec(location.hash) || [])[1] || 'a1';
  const go = () => typeof pnAbrir === 'function' ? pnAbrir(id) : setTimeout(go, 200); go();
}, 900));
