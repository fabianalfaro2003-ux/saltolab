// SOLO VISTA PREVIA: datos inventados, sin servidor. No publicar.
(() => {
const exports = {};
// equipo inventado: macrociclo en curso, sesiones con series, saltos y sprints
const u = Date.now() - 1e9, DAY = 864e5, dk = x => new Date(x).toLocaleDateString('sv'), hoy = dk(Date.now()), mas = (k, n) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return dk(d); }, iso = k => new Date(k + 'T12:00').toISOString();
const lun = k => mas(k, -((new Date(k + 'T12:00').getDay() + 6) % 7));
const N = [['Ana Rojas', 24, 'F', 60], ['Luis Peña', 23, 'M', 78], ['Eva Mora', 16, 'F', 55], ['Beto Díaz', 25, 'M', 82], ['Caro Ruiz', 22, 'F', 58], ['Dani Soto', 21, 'M', 74]];
let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, r = (a, b) => a + (b - a) * rnd();
const A = N.map(([name, age, sex, kg], i) => ({ id: 'a' + i, name, age, sex, kg, cm: 165 + i * 3, sport: 'futbol', grp: 'g1', u }));
const L0 = mas(lun(hoy), -7 * 9), tests = A.map(a => ({ id: 'pq' + a.id, u, athlete: a.id, date: iso(mas(hoy, -30)), test: 'parq', ok: true }));
const plans = [], sessions = [], jumps = [], sprints = [], T = ['Fuerza', 'Velocidad', 'Fuerza'], D = [0, 2, 4];
A.forEach((a, i) => { for (let w = 0; w < 11; w++) D.forEach((d, j) => { const k = mas(L0, w * 7 + d), f = w < 5 ? 'G' : w < 9 ? 'E' : 'P', rpe = w < 5 ? 6 : 7; plans.push({ id: 'p' + k + a.id, u, athlete: a.id, date: iso(k), type: T[j], min: 60, rpe, f });
  if (k >= hoy) return; if (i === 3 && rnd() < .5 || i === 1 && w === 9 && j === 0) return; const q = i === 4 && w >= 8 ? 9 : i === 5 && w >= 8 ? 4 : rpe + (rnd() < .3 ? 1 : 0), m = Math.round(r(52, 66)), b = [55, 95, 40, 110, 50, 90][i] + w * [2.5, 2.5, 1.25, .5, 2.5, 0][i], p = [32.5, 70, 25, 80, 30, 65][i] + w * [.75, 1.25, .5, 0, .5, 0][i], q5 = x => Math.round(x / 2.5) * 2.5;
  sessions.push({ id: 's' + k + a.id, u, athlete: a.id, date: iso(k), type: T[j], min: m, rpe: q, load: m * q, ...(T[j] === 'Fuerza' ? { ej: [{ ex: 'Sentadilla trasera', p: [4, 6, 0, 2, q5(b)], s: [0, 1, 2, 3].map(() => [q5(b), 6, 2 + (rnd() < .3 ? 1 : 0)]) }, { ex: 'Press de banca', p: [3, 8, 0, 2, q5(p)], s: [0, 1, 2].map(z => [q5(p), z === 2 && rnd() < .2 ? 7 : 8, 2]) }, { ex: 'Dominadas', p: [3, 6, 0, 2, 0], s: [0, 1, 2].map(() => [0, 6 + (w >> 2), 2]) }] } : {}) }); });
  if (i !== 5) for (const w of [0, 1, 2, 4, 5, 6, 8, 9]) { const k = mas(L0, w * 7 + 1); if (k >= hoy) continue; const g = [4, 0.3, 2, -.2, 3][i] * w / 9, b = [30, 41, 27, 44, 31][i]; for (let z = 0; z < 3; z++) jumps.push({ id: 'j' + k + a.id + z, u, athlete: a.id, date: new Date(k + 'T10:0' + z).toISOString(), type: 'CMJ', h: +(b + g + r(-.5, .5)).toFixed(1), ft: 500, fps: 60 }); }
  if (i < 3) for (const w of [0, 1, 3, 4, 6, 8, 9]) { const k = mas(L0, w * 7 + 3); if (k >= hoy) continue; const t = [3.25, 3.02, 3.4][i] - [.012, .0, .01][i] * w + r(-.015, .015); sprints.push({ id: 'sp' + k + a.id, u, athlete: a.id, date: iso(k), fps: 60, splits: [[10, +(t * .57).toFixed(2)], [20, +t.toFixed(2)]], vmax: 8, tau: 1, F0: 7, V0: 8, Pmax: 14, Sfv: -1 }); }
});
const wellness = A.slice(0, 4).map(a => ({ id: 'w' + a.id, u, athlete: a.id, date: new Date().toISOString(), sleep: 4, fatigue: 4, soreness: 4, stress: 4, mood: 4, score: 20 }));
const rms = [{ id: 'rma0_sentadilla', u, athlete: 'a0', date: iso(mas(hoy, -70)), ex: 'Sentadilla', kg: 85 }];
const rt = { id: 'rt1', u, athlete: 'team', date: iso(hoy), name: 'Fuerza A', rows: [['Sentadilla trasera', 4, '6', 75], ['Press de banca', 3, '8', 0], ['Dominadas', 3, '6', 0], ['Plancha', 3, '30 s', 0]] };
const hp = A.map(a => ({ id: 'p' + hoy + a.id, u, athlete: a.id, date: iso(hoy), type: 'Fuerza', min: 60, rpe: 8, f: 'P', rt: 'rt1' }));
const P2 = plans.filter(p => !hp.some(h => h.id === p.id)).concat(hp);
const o = { ini: L0, comps: [{ d: mas(L0, 7 * 14 + 5), n: 'Copa', p: 'A' }], fin: '', dias: 3, md: 5, min: 60, sport: 'atletismo', nivel: 'medio', mod: 'tra', para: 'g:g1' };
exports.hoy = hoy; exports.mas = mas; exports.A = A;
exports.db = { athletes: A, groups: [{ id: 'g1', name: 'Sub-23', sport: 'futbol', u }], jumps, sprints, sessions, tests, wellness, plans: P2, routines: [rt], rms, events: [], deleted: [], team: null };
exports.coach = (x = {}) => ({ saltolab: exports.db, saltolab_perfil: 'coach', saltolab_obj: { goals: ['sport'], sport: 'futbol', focus: {}, done: 1 }, saltolab_noacc: '1', saltolab_rcOff: '1', saltolab_ctaNo: String(Date.now()), saltolab_simple2: '1', saltolab_masc: { on: false }, saltolab_grp: 'g1', ...x });
const de = id => ({ ...exports.db, athletes: A.filter(a => a.id === id), groups: [], ...Object.fromEntries(['jumps', 'sprints', 'sessions', 'tests', 'wellness', 'plans', 'rms'].map(k => [k, exports.db[k].filter(x => x.athlete === id)])) });
exports.atleta = (id, x = {}) => ({ ...exports.coach(), saltolab: de(id), saltolab_perfil: 'atleta', saltolab_self: id, saltolab_grp: '', ...x }); exports.macro = { nivel: 'medio', macros: { 'g:g1': { para: 'g:g1', o, ids: { p: [], e: [] }, apl: Date.now() } } };

{ const ay = mas(hoy, -1), B = exports.db; for (const i of ['a1', 'a4', 'a0']) { const rpe = { a0: 6, a4: 9 }[i]; B.plans = B.plans.filter(p => p.id !== 'p' + ay + i); B.sessions = B.sessions.filter(p => p.id !== 's' + ay + i); B.plans.push({ id: 'p' + ay + i, u, athlete: i, date: iso(ay), type: 'Fuerza', min: 60, rpe: 6, f: 'P' }); if (rpe) B.sessions.push({ id: 's' + ay + i, u, athlete: i, date: iso(ay), type: 'Fuerza', min: 60, rpe, load: 60 * rpe }); } }
const pon = q => { const L = { ...(q === 'atleta' ? exports.atleta('a0', { saltolab_ent: '' }) : exports.coach({ saltolab_ent: exports.macro, saltolab: exports.db })), saltolab_priv: { v: '2026-12-26e', t: 1 }, saltolab_lang: 'es', saltolab_demo: 'series1' }; const tema = localStorage.saltolab_tema; localStorage.clear(); if (tema) localStorage.saltolab_tema = tema; for (const k in L) localStorage[k] = typeof L[k] === 'string' ? L[k] : JSON.stringify(L[k]); };
if (localStorage.saltolab_demo !== 'series1') { pon('coach'); sessionStorage.removeItem('demoVa'); }
const f = fetch.bind(window); window.fetch = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.reject(new TypeError('vista previa')) : f(u, o);
const VA = { series: ['atleta', 'Anotar una sesión', 'Como atleta: anota las series y mira el peso de la próxima vez.'], semana: ['coach', 'Planeado frente a hecho', 'Como entrenador: quién no registró la sesión y quién entrenó más duro.'], etapa: ['coach', '¿Funcionó la etapa?', 'Como entrenador: qué mejoró de verdad y qué probar después.'] };
const menu = () => { document.querySelector('#demoM')?.remove(); const m = document.createElement('div'); m.id = 'demoM'; m.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0b1211;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:22px;font:16px/1.4 Inter,system-ui,sans-serif;overflow:auto';
  m.innerHTML = '<h1 style="margin:0;font-size:24px">Vista previa</h1><p style="margin:0 0 6px;color:#b9c4c1">Los datos son inventados. ¿Qué quieres ver primero?</p>' + Object.entries(VA).map(([k, v], i) => `<button data-va="${k}" style="text-align:left;padding:16px;border:1px solid #2f5247;border-radius:14px;background:#14201d;color:#fff;font:inherit;display:block;height:auto"><b style="display:block;font-size:18px;color:#74e3a9">${i + 1}. ${v[1]}</b><span style="color:#d3dbd9">${v[2]}</span></button>`).join('');
  m.onclick = e => { const b = e.target.closest('[data-va]'); if (!b) return; pon(VA[b.dataset.va][0]); sessionStorage.demoVa = b.dataset.va; location.reload(); }; document.body.append(m); };
addEventListener('load', () => { const b = document.createElement('button'); b.textContent = 'Vista previa: cambiar'; b.style.cssText = 'position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:9999;padding:6px 12px;min-height:0;border-radius:99px;border:1px solid #74e3a9;background:#0b1211;color:#74e3a9;font:600 13px/1.2 system-ui'; b.onclick = menu; document.body.append(b);
  const va = sessionStorage.demoVa; if (!va) return menu(); sessionStorage.demoVa = 'libre'; if (va === 'libre') return;
  const listo = () => { if (typeof MODS !== 'object' || !MODS.listo) return setTimeout(listo, 150); setTimeout(() => {
    if (va === 'series') { entGuiada(athlete()); srPasoA(GS, GS.S.findIndex(s => s[5])); }
    if (va === 'semana') { renderWeek.off = -1; vIr('cmp'); subOpen(subCards('cmp').findIndex(c => c.querySelector('#wkPlan'))); renderWeek(); setTimeout(() => document.querySelector('#wkPlan').scrollIntoView({ block: 'start' }), 300); }
    if (va === 'etapa') { ENT.v = 'plan'; vIr('entreno'); entDibuja(); setTimeout(() => document.querySelector('#srEt')?.scrollIntoView({ block: 'start' }), 300); } }, 500); }; listo(); });
})();
