// SOLO VISTA PREVIA: datos inventados y en memoria. No lee ni toca los datos reales ni la nube.
(() => {
  const caso = /^[123]$/.test(new URLSearchParams(location.search).get('caso') ?? '') ? new URLSearchParams(location.search).get('caso') : '2';
  const lang = (() => { try { return localStorage.getItem('saltolab_lang'); } catch { return null; } })() || new URLSearchParams(location.search).get('lang') || 'es';
  const now = Date.now(), H = 36e5, DIA = 864e5, iso = (d, h = 9) => { const x = new Date(now - d * DIA); x.setHours(h, 0, 0, 0); return new Date(Math.min(+x, now - 6e4)).toISOString(); };
  const key = d => { const x = new Date(now + d * DIA); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  let n = 0; const id = () => 'demo' + (++n);
  const A = { 1: { name: 'Atleta A', sex: 'F', age: 22, kg: 61, cm: 168, sport: 'voleibol', pos: 'Opuesto' }, 2: { name: 'Atleta B', sex: 'M', age: 24, kg: 74, cm: 179, sport: 'futbol', pos: 'Lateral' }, 3: { name: 'Atleta C', sex: 'F', age: 16, kg: 57, cm: 166, sport: 'baloncesto', pos: 'Base' } }[caso];
  const a = { id: 'demoA', ...A, u: now }, db = { athletes: [a], jumps: [], sessions: [], wellness: [], tests: [], injuries: [], plans: [], events: [] };
  const base = { 1: 41, 2: 44, 3: 33 }[caso], hoy = { 1: 41.6, 2: 43.1, 3: 32.8 }[caso], ruido = [.4, -.3, .2, -.5, .6, -.2, .3];
  [27, 23, 19, 15, 11, 7, 4].forEach((d, i) => db.jumps.push({ id: id(), u: now, athlete: a.id, date: iso(d), type: 'CMJ', h: base + ruido[i], fps: 240 }));
  db.jumps.push({ id: id(), u: now, athlete: a.id, date: iso(0, 7), type: 'CMJ', h: hoy, fps: 240 });
  const S = { 1: [[1, 45, 5], [3, 60, 6], [5, 60, 6], [8, 60, 6], [10, 60, 6], [12, 60, 6], [15, 60, 6], [17, 60, 6], [19, 60, 6], [22, 60, 6], [24, 60, 6], [26, 60, 6]],
    2: [[1, 90, 8], [2, 75, 7], [4, 80, 7], [6, 60, 7], [9, 70, 7], [11, 70, 7], [13, 75, 7], [16, 80, 7], [18, 70, 7], [20, 75, 7], [23, 80, 7], [25, 75, 7], [27, 70, 7]],
    3: [[4, 60, 6], [6, 60, 6], [9, 70, 6], [11, 70, 6], [13, 70, 6], [16, 70, 6], [18, 70, 6], [20, 70, 6], [23, 70, 6], [25, 70, 6]] }[caso], TY = ['Técnica', 'Fuerza', 'Resistencia'];
  S.forEach(([d, min, rpe], i) => db.sessions.push({ id: id(), u: now, athlete: a.id, date: iso(d, 17), min, rpe, load: min * rpe, type: TY[i % 3] }));
  const W = { 1: [[4, 4, 4, 4, 4, 8], [4, 4, 4, 4, 4, 7.8]], 2: [[2, 3, 2, 4, 4, 5.5], [4, 4, 3, 4, 4, 7.5]], 3: [[3, 3, 2, 3, 3, 8], [4, 4, 3, 4, 4, 8.5]] }[caso];
  for (let d = 0; d < 7; d++) { const [sleep, fatigue, soreness, stress, mood, hrs] = W[d ? 1 : 0]; db.wellness.push({ id: id(), u: now, athlete: a.id, date: iso(d, 7), sleep, fatigue, soreness, stress, mood, hrs: hrs - (d % 2) * .3, score: sleep + fatigue + soreness + stress + mood }); }
  db.tests.push({ id: id(), u: now, athlete: a.id, date: iso(20), test: 'parq', ok: true });
  if (caso === '3') db.injuries.push({ id: id(), u: now, athlete: a.id, date: iso(3, 12), zone: 'Tobillo', side: 'Derecha', sev: 1, days: 10, note: '' });
  [[0, 'Fuerza', 60, 7], [1, 'Técnica', 60, 5], [3, 'Velocidad', 50, 8]].forEach(([d, type, min, rpe]) => db.plans.push({ id: 'p' + key(d) + a.id, u: now, athlete: a.id, date: new Date(key(d) + 'T12:00').toISOString(), type, min, rpe }));
  if (caso !== '3') db.events.push({ id: id(), u: now, athlete: 'equipo', date: new Date(key(caso === '1' ? 18 : 5) + 'T12:00').toISOString(), end: new Date(key(caso === '1' ? 18 : 5) + 'T12:00').toISOString(), type: 'Competición', name: 'Partido' });
  const M = new Map(Object.entries({ saltolab: JSON.stringify(db), saltolab_lang: lang, saltolab_perfil: caso === '3' ? 'coach' : 'atleta', saltolab_self: caso === '3' ? 'otro' : a.id, saltolab_rcOff: '1', saltolab_noacc: '1', saltolab_tourI: 'done', saltolab_ctaNo: String(now), saltolab_snd: '0',
    saltolab_obj: JSON.stringify({ role: caso === '3' ? 'coach' : 'atleta', goals: ['sport'], sport: a.sport, focus: {}, done: 1 }) }));
  const mem = { getItem: k => M.has(String(k)) ? M.get(String(k)) : null, setItem: (k, v) => void M.set(String(k), String(v)), removeItem: k => void M.delete(String(k)), clear: () => M.clear(), key: i => [...M.keys()][i] ?? null, get length() { return M.size; } };
  Object.defineProperty(window, 'localStorage', { value: mem, configurable: true });
  const f = window.fetch?.bind(window); window.fetch = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.reject(new TypeError('Vista previa sin nube')) : f(u, o);
  window.DEMO = { caso };
})();
