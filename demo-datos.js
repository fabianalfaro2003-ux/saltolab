// SOLO VISTA PREVIA: datos inventados y en memoria. No lee ni toca los datos reales ni la nube.
(() => {
  const Q = new URLSearchParams(location.search), caso = /^[123]$/.test(Q.get('caso') ?? '') ? Q.get('caso') : '1', lang = Q.get('lang') || 'es';
  const now = Date.now(), DIA = 864e5, iso = (d, h = 9) => { const x = new Date(now - d * DIA); x.setHours(h, 0, 0, 0); return new Date(Math.min(+x, now - 6e5)).toISOString(); };
  const key = d => { const x = new Date(now + d * DIA); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  let n = 0; const id = () => 'demo' + (++n), coach = caso === '2', db = { athletes: [], jumps: [], sprints: [], sessions: [], wellness: [], tests: [], injuries: [], plans: [], events: [], groups: [] };
  const pone = (a, base) => { db.athletes.push({ u: now, ...a });
    [27, 23, 19, 15, 11, 7, 4].forEach((d, i) => db.jumps.push({ id: id(), u: now, athlete: a.id, date: iso(d), type: 'CMJ', h: base + [.4, -.3, .2, -.5, .6, -.2, .3][i], fps: 240 }));
    [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].forEach((d, i) => db.sessions.push({ id: id(), u: now, athlete: a.id, date: iso(d, 17), min: 60, rpe: 6, load: 360, type: ['Técnica', 'Fuerza', 'Resistencia'][i % 3] }));
    for (let d = 1; d < 7; d++) db.wellness.push({ id: id(), u: now, athlete: a.id, date: iso(d, 7), sleep: 4, fatigue: 4, soreness: 4, stress: 4, mood: 4, hrs: 7.8, score: 20 });
    db.tests.push({ id: id(), u: now, athlete: a.id, date: iso(20), test: 'parq', ok: true });
    [[0, 'Fuerza', 60, 7], [1, 'Técnica', 60, 5], [3, 'Velocidad', 50, 8]].forEach(([d, type, min, rpe]) => db.plans.push({ id: 'p' + key(d) + a.id, u: now, athlete: a.id, date: new Date(key(d) + 'T12:00').toISOString(), type, min, rpe })); };
  if (caso === '3') db.athletes.push({ id: 'demoA', name: 'Alex', sex: 'M', age: 21, kg: 70, cm: 175, u: now });
  else { pone({ id: 'demoA', name: 'Alex', sex: 'M', age: 21, kg: 70, cm: 175, sport: 'futbol', pos: 'Lateral' }, 42);
    if (coach) { pone({ id: 'demoB', name: 'Sam', sex: 'F', age: 22, kg: 61, cm: 168, sport: 'futbol', pos: 'Portera' }, 36); pone({ id: 'demoC', name: 'Noa', sex: 'F', age: 20, kg: 58, cm: 165, sport: 'futbol', pos: 'Delantera' }, 38);
      db.injuries.push({ id: id(), u: now, athlete: 'demoC', date: iso(3, 12), zone: 'Tobillo', side: 'Derecha', sev: 1, days: 10, note: '' }); db.wellness.push({ id: id(), u: now, athlete: 'demoB', date: iso(0, 7), sleep: 4, fatigue: 4, soreness: 4, stress: 4, mood: 4, hrs: 8, score: 20 }); }
    db.events.push({ id: id(), u: now, athlete: 'equipo', date: new Date(key(5) + 'T12:00').toISOString(), type: 'Competición', name: 'Partido' }); }
  const M = new Map(Object.entries({ saltolab: JSON.stringify(db), saltolab_lang: lang, saltolab_tema: Q.get('tema') === 'claro' ? 'claro' : 'oscuro', saltolab_perfil: coach ? 'coach' : 'atleta', saltolab_self: coach ? 'otro' : 'demoA', ...(Q.get('recorrido') ? {} : { saltolab_rcOff: '1' }), saltolab_noacc: '1', saltolab_tourI: 'done', saltolab_ctaNo: String(now),
    ...(Q.get('micro') ? { saltolab_masc: JSON.stringify({ on: true, habla: true, bien: Q.get('micro') !== '3', bienV: true, voz: 'christian', hola: key(0), charla: 1, turno: 5, oye: true }) } : {}), ...(Q.get('hola') ? (() => { const v = +(sessionStorage.demoV || 0); sessionStorage.demoV = v + 1; return { saltolab_masc: JSON.stringify({ on: true, habla: true, hola: v ? key(0) : '2000-01-01', turno: v }) }; })() : !location.search || Q.get('ver') ? { saltolab_masc: JSON.stringify({ on: true, habla: true, bien: true, bienV: true, voz: 'christian', hola: '2000-01-01', charla: 1, turno: 0 }) } : {}), saltolab_obj: JSON.stringify({ role: coach ? 'coach' : 'atleta', goals: ['sport'], sport: 'futbol', focus: {}, done: 1 }) }));
  if (caso === '3') { const d = JSON.parse(M.get('saltolab')); d.tests.push({ id: 'pq', u: now, athlete: 'demoA', date: iso(1), test: 'parq', ok: true }); M.set('saltolab', JSON.stringify(d)); }
  const mem = { getItem: k => M.has(String(k)) ? M.get(String(k)) : null, setItem: (k, v) => void M.set(String(k), String(v)), removeItem: k => void M.delete(String(k)), clear: () => M.clear(), key: i => [...M.keys()][i] ?? null, get length() { return M.size; } };
  Object.defineProperty(window, 'localStorage', { value: mem, configurable: true });
  const f = window.fetch?.bind(window); window.fetch = (u, o) => { const m = /voces\/christian\/([\w-]+)\.mp3/.exec(String(u?.url ?? u)), v = m && window.DEMO_VOCES?.[m[1]]; return v ? Promise.resolve(new Response(Uint8Array.from(atob(v), c => c.charCodeAt(0)), { headers: { 'content-type': 'audio/mpeg' } })) : f2(u, o); }; const f2 = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.reject(new TypeError('Vista previa sin nube')) : f(u, o);
  addEventListener('load', () => {   // los avisos: permiso de verdad, sin guardar nada en el servidor
    window.rpc = async () => null;
    if (Q.get('diag')) fetch('./voces/christian/hola.mp3').then(async r => { const b = await r.arrayBuffer(), n = b.byteLength, d = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(b); document.title = `mp3 ${r.status} ${r.headers.get('content-type')} ${n} bytes, ${d.duration.toFixed(2)} s`; }).catch(e => document.title = 'mp3 falla: ' + e);
    if (Q.get('voz')) { const th = setInterval(() => { if (typeof masAbre === 'function' && typeof MODS === 'object' && MODS.listo && !document.querySelector('#intro, #splash')) { clearInterval(th); masAbre('op'); } }, 200); }   // abre directo en sus voces
    window.pushWeb = async () => { if (!('Notification' in window) || !navigator.serviceWorker) throw new Error('este navegador no permite avisos'); if (await Notification.requestPermission() !== 'granted') throw new Error('no diste permiso para notificaciones. Puedes activarlo en los ajustes del navegador para esta página'); return 'https://vista-previa'; };
  });
})();
