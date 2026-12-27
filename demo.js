// SOLO VISTA PREVIA: datos inventados, sin servidor. No publicar.
(() => {
const u = Date.now() - 1e9, d = n => new Date(Date.now() - n * 864e5).toISOString();
const A = [['Ana Rojas', 27, 'F', 60, 'atletismo'], ['Luis Peña', 23, 'M', 78, 'futbol'], ['Eva Mora', 15, 'F', 52, 'futbol']].map(([name, age, sex, kg, sport], i) => ({ id: 'a' + i, name, age, sex, kg, cm: 165 + i * 4, sport, grp: 'g1', u }));
const sessions = A.flatMap((a, i) => [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].map((n, k) => { const t = i ? ['Fuerza', 'Resistencia', 'Velocidad'][k % 3] : k % 3 ? 'Carrera' : 'Fuerza', rpe = [4, 7, 4, 5][k % 4], min = i === 1 && n < 7 ? 110 : 50; return { id: `s${i}${n}`, u, athlete: a.id, date: d(n), type: t, min, rpe, load: min * rpe, ...(t === 'Carrera' ? { km: [8, 6, 10, 7][k % 4], src: 'gps:1' } : {}) }; }));
const jumps = A.flatMap((a, i) => [2, 6, 10, 15].flatMap(n => [['CMJ', 34 + i * 3], ['SJ', 31 + i * 3]].map(([type, h]) => ({ id: `j${i}${n}${type}`, u, athlete: a.id, date: d(n), type, h: h - n / 10, ft: Math.sqrt(8 * (h - n / 10) / 981) * 1000, fps: 240 }))));
const wellness = A.flatMap((a, i) => [0, 1, 2, 3, 4].map(n => ({ id: `w${i}${n}`, u, athlete: a.id, date: d(n), sleep: 4, fatigue: 4, soreness: 4, stress: 4, mood: 4, score: 20, hrs: 7.2 })));
const tests = A.map(a => ({ id: 'pq' + a.id, u, athlete: a.id, date: d(20), test: 'parq', ok: true }));
const db = { athletes: A, groups: [{ id: 'g1', name: 'Equipo de prueba', sport: 'futbol', u }], jumps, sprints: [], sessions, tests, wellness, plans: [], events: [], injuries: [], deleted: [], team: null };
const de = id => ({ ...db, athletes: A.filter(a => a.id === id), groups: [], ...Object.fromEntries(['jumps', 'sessions', 'tests', 'wellness'].map(k => [k, db[k].filter(x => x.athlete === id)])) });
const pon = q => { const at = /^a\d$/.test(q), L = { saltolab: at ? de(q) : db, saltolab_perfil: at ? 'atleta' : 'coach', ...(at ? { saltolab_self: q } : { saltolab_grp: 'g1' }), saltolab_obj: { goals: ['sport'], sport: 'futbol', focus: {}, done: 1 }, saltolab_noacc: '1', saltolab_rcOff: '1', saltolab_ctaNo: String(Date.now()), saltolab_simple2: '1', saltolab_masc: { on: false },
  saltolab_priv: { v: '2026-12-26e', t: 1 }, saltolab_lang: 'es', saltolab_demo: 'ciencia1' }; const tema = localStorage.saltolab_tema; localStorage.clear(); if (tema) localStorage.saltolab_tema = tema; for (const k in L) localStorage[k] = typeof L[k] === 'string' ? L[k] : JSON.stringify(L[k]); };
if (localStorage.saltolab_demo !== 'ciencia1') { pon('a0'); sessionStorage.removeItem('demoVa'); }
const f = fetch.bind(window); window.fetch = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.reject(new TypeError('vista previa')) : f(u, o);
const VA = { aprende: ['a0', 'Aprende', 'Busca una duda y mira qué hacer y con cuánta evidencia.'], boton: ['coach', 'El botón «Qué dice la ciencia»', 'Está en las herramientas. Aquí, en Carga de entrenamiento.'], pregunta: ['a0', 'Pregúntale al asistente', 'Responde con estos temas, gratis y sin internet.'] };
const menu = () => { document.querySelector('#demoM')?.remove(); const m = document.createElement('div'); m.id = 'demoM'; m.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0b1211;color:#fff;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:22px;font:16px/1.4 Inter,system-ui,sans-serif;overflow:auto';
  m.innerHTML = '<h1 style="margin:0;font-size:24px">Vista previa</h1><p style="margin:0 0 6px;color:#b9c4c1">Los datos son inventados. ¿Qué quieres ver primero?</p>' + Object.entries(VA).map(([k, v], i) => `<button data-va="${k}" style="text-align:left;padding:16px;border:1px solid #2f5247;border-radius:14px;background:#14201d;color:#fff;font:inherit;display:block;height:auto"><b style="display:block;font-size:18px;color:#74e3a9">${i + 1}. ${v[1]}</b><span style="color:#d3dbd9">${v[2]}</span></button>`).join('');
  m.onclick = e => { const b = e.target.closest('[data-va]'); if (!b) return; pon(VA[b.dataset.va][0]); sessionStorage.demoVa = b.dataset.va; location.reload(); }; document.body.append(m); };
addEventListener('load', () => { const b = document.createElement('button'); b.textContent = 'Vista previa: cambiar'; b.style.cssText = 'position:fixed;top:6px;right:8px;z-index:9999;padding:6px 12px;min-height:0;border-radius:99px;border:1px solid #74e3a9;background:#0b1211;color:#74e3a9;font:600 13px/1.2 system-ui'; b.onclick = menu; document.body.append(b);
  const va = sessionStorage.demoVa; if (!va) return menu(); sessionStorage.demoVa = 'libre'; if (va === 'libre') return;
  const listo = () => { if (typeof MODS !== 'object' || !MODS.listo) return setTimeout(listo, 150); setTimeout(() => {
    if (va === 'aprende') { ENT.v = 'aprende'; vIr('entreno'); }
    if (va === 'boton') asisIr('t:Carga de entrenamiento');
    if (va === 'pregunta') asisAbre('¿cuántas series hago por semana?'); }, 500); }; listo(); });
})();
