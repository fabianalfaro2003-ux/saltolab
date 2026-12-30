// SOLO VISTA PREVIA (rama *-demo): un atleta de ejemplo con actividades inventadas para ver el detalle nuevo, la imagen y el video. Nunca publicar.
// Los recorridos son inventados (vueltas dibujadas sobre un parque de Bogotá): no son de nadie.
(function () {
  if (!/gpsdemo/.test(location.hash)) return;
  const nuevo = sessionStorage.getItem('gpsdemo') !== '1' || /gpsdemo=nuevo/.test(location.hash);
  if (nuevo) {
    sessionStorage.setItem('gpsdemo', '1');
    Object.keys(localStorage).filter(k => k.startsWith('saltolab') && k !== 'saltolab_lang' && k !== 'saltolab_tema').forEach(k => localStorage.removeItem(k));   // lo que dejó otra vista previa en esta misma dirección no se mezcla
    const menor = /gpsdemo=menor/.test(location.hash), nac = menor ? '2011-04-12' : '1998-04-12';
    const a = { id: 'yo', name: menor ? 'Sofía (ejemplo)' : 'Tú (ejemplo)', sex: menor ? 'F' : 'M', kg: menor ? 48 : 70, cm: menor ? 158 : 176, birth: nac, age: Math.floor((Date.now() - Date.parse(nac)) / 31557600000), sport: 'atletismo', u: 1 };
    const db = { athletes: [a], jumps: [], sprints: [], tests: [{ id: 'pq', u: 1, athlete: 'yo', date: new Date().toISOString(), test: 'parq', ok: true, n: 0, med: false }], wellness: [], sessions: [], rms: [], injuries: [], groups: [], clubs: [], atts: [], bodies: [], deleted: [], plans: [], goals: [], notes: [], events: [], routines: [], segs: [], kudos: [], cmts: [], chals: [], posts: [], videos: [], foods: [], waters: [], mplans: [], cfgs: [] };
    localStorage.setItem('saltolab', JSON.stringify(db));
    localStorage.setItem('saltolab_perfil', 'atleta'); localStorage.setItem('saltolab_self', 'yo');
    localStorage.setItem('saltolab_obj', JSON.stringify({ rol: 'atleta', goals: ['rend'], focus: {}, done: 1 }));
    localStorage.setItem('saltolab_pasos', '99');
    localStorage.setItem('saltolab_priv', JSON.stringify({ v: window.GPSDEMO_PRIV || '2026-12-29c', t: 1 }));   // la política ya aceptada: la vista previa abre directo
    localStorage.setItem('saltolab_masc', JSON.stringify({ on: false, hola: '2000-01-01', bien: false, habla: false, oye: false, voz: 'no' }));   // sin el saludo de Brinco encima
    localStorage.setItem('saltolab_noacc', '1'); localStorage.setItem('saltolab_ctaNo', String(Date.now()));
    localStorage.setItem('saltolab_rcOff', '1'); localStorage.setItem('saltolab_tourI', 'done');
  }
  // una ruta inventada: vueltas con forma irregular alrededor de un centro; ritmo, altura y pulso que cambian con sentido
  function ruta({ km, c = [4.6585, -74.0935], R = 400, v0 = 3.1, sem = 7, fc = true, gira = 0, paso = 3, ancho = 1 }) {
    let s = sem; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [], tot = km * 1000, mLat = 111320, mLon = 111320 * Math.cos(c[0] * Math.PI / 180);
    const f1 = rnd() * 6, f2 = rnd() * 6, radio = t => R * (1 + 0.2 * Math.sin(3 * t + f1) + 0.09 * Math.cos(5 * t + f2));
    let ang = gira, d = 0, t = 0, hr = 98, pausa = 0;
    while (d < tot) {
      const fr = d / tot, r = radio(ang) * (1 + 0.03 * Math.floor(ang / (2 * Math.PI))), x = r * Math.cos(ang) * ancho, y = r * Math.sin(ang);
      const alt = 2556 + 9 * Math.sin(ang + 1) + 4 * Math.sin(2.3 * ang) + (rnd() - 0.5) * 0.8;
      let v = v0 * (0.86 + 0.2 * Math.sin(Math.PI * Math.min(1, fr * 1.15)) + 0.07 * Math.sin(fr * 23 + f1) - 0.05 * Math.cos(ang + 1) + (fr > 0.9 ? (fr - 0.9) * 2.4 : 0)) * (1 + (rnd() - 0.5) * 0.06);
      if (fr > 0.46 && fr < 0.47 && pausa < 14) { pausa++; v *= 0.35; }   // un tramo caminando a mitad de camino
      hr += ((94 + (v / v0) * 46 + fr * 9) - hr) * 0.07 + (rnd() - 0.5) * 1.2;
      P.push([+t.toFixed(1), +(c[0] + y / mLat + (rnd() - 0.5) * 6e-6).toFixed(6), +(c[1] + x / mLon + (rnd() - 0.5) * 6e-6).toFixed(6), +alt.toFixed(1), fc ? Math.round(hr) : null, null, null]);
      const av = v * paso; d += av; ang += av / Math.hypot(r * ancho * Math.sin(ang), r * Math.cos(ang)) * (ancho === 1 ? 1 : 1); t += paso;
    }
    return P;
  }
  const LISTA = [   // [días atrás, hora, tipo, RPE, opciones]
    [33, 6, 'Carrera', 5, { km: 4.0, v0: 2.9, sem: 31, R: 330 }], [26, 17, 'Caminata', 3, { km: 3.2, v0: 1.55, sem: 5, R: 260, fc: false, paso: 5 }], [19, 6, 'Carrera', 6, { km: 6.1, v0: 3.0, sem: 77, R: 395, gira: 2 }],
    [12, 7, 'Ciclismo', 6, { km: 22.5, v0: 7.4, sem: 13, R: 1750, c: [4.672, -74.085], ancho: 0.62, paso: 4 }], [8, 18, 'Carrera', 7, { km: 5.0, v0: 3.12, sem: 91, R: 400, gira: 4 }], [3, 6, 'Carrera', 4, { km: 3.4, v0: 2.85, sem: 23, R: 280 }],
    [0, 6, 'Carrera', 7, { km: 5.25, v0: 3.2, sem: 7, R: 415, gira: 1 }]];
  addEventListener('load', async () => {
    const espera = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 0; i < 200 && !(typeof MODS !== 'undefined' && MODS.listo && typeof gxAbre === 'function'); i++) { if (typeof modsCarga === 'function' && i === 5) modsCarga(); await espera(100); }
    if (typeof actSave !== 'function') return;
    const a = db.athletes.find(x => x.id === 'yo'); if (!a) return;
    if (!db.sessions.some(x => /^gps:/.test(x.src ?? ''))) {
      const snd = window.sonido; 
      for (const [dias, h, tipo, rpe, o] of LISTA) { const t0 = new Date(); t0.setDate(t0.getDate() - dias); t0.setHours(dias ? h : Math.max(0, Math.min(h, t0.getHours() - 1)), 12, 0, 0);
        const x = await actSave(ruta(o), tipo, rpe, 'gps:' + t0.getTime(), a, t0.getTime()); x.u = 1; }
      persist();
    }
    if (typeof vIr === 'function') vIr('gps'); else if (typeof setMode === 'function') setMode('gps'); refresh();
    const u = actsOf('yo')[0]; if (u && !/gpsdemo=lista/.test(location.hash)) { await espera(300); gxAbre(u.id); }
  });
})();
