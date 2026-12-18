// ---------- Gimnasio: rutina semanal de fuerza por días, para un atleta o para un equipo ----------
// Usa utilidades de app.js ($, esc, db, athlete, selfId, perf, esCoach, uid, persist, refresh, dayKey, planId, rmOf, sportOf, GS, gsDraw, mmss, say),
// de entreno.js (entParaOps, entObjetivo, entParaNom, entIco, ENT_EXTRA, ejFoto, eLunes, eMas), de clase.js (clMedia, clDesc, CL_RMK, clT, clKgTxt, clEsC),
// de tecnica.js (clCatDeEdad, clNino), de guia.js (ejGuiaHtml) y de salud.js (salUlt, salEstado, salAbre).
// Solo usa ejercicios con foto, animación y guía paso a paso.
// Dosis: ACSM (2009) para la progresión de fuerza e hipertrofia; Schoenfeld (2016, 2017) para volumen y descansos;
// Lloyd y cols. (2014) para niños y jóvenes; van Dyk (2019) para el nórdico; Harøy (2019) para el Copenhagen.

const GYM_KEY = 'saltolab_gym';
const GYM = { r: null };
const gymSt = () => { try { return { o: {}, apl: {}, ...JSON.parse(localStorage.getItem(GYM_KEY) || '{}') }; } catch { return { o: {}, apl: {} }; } };
const gymGuarda = st => { try { localStorage.setItem(GYM_KEY, JSON.stringify(st)); } catch {} };

const GYM_OBJ = {
  dep: ['Fuerza para tu deporte', 'Piernas, cadera y tronco fuertes, un ejercicio de potencia al empezar y ejercicios que previenen lesiones.'],
  hip: ['Ganar músculo', 'Más volumen con cargas medias: series de 8 a 12 repeticiones cerca del fallo técnico.'],
  fza: ['Fuerza máxima', 'Cargas altas, pocas repeticiones y descansos largos.'],
  pot: ['Potencia', 'Saltos, lanzamientos y levantamientos rápidos con cargas ligeras y medias, cada repetición a máxima velocidad.'],
  res: ['Resistencia muscular', 'Muchas repeticiones con cargas ligeras y descansos cortos.'] };
const GYM_NIV = { ini: ['Principiante', 'Menos de 6 meses entrenando fuerza con regularidad.'], int: ['Intermedio', 'De 6 meses a 2 años de entrenamiento de fuerza.'],
  ava: ['Avanzado', 'Más de 2 años entrenando fuerza con buena técnica.'] };
const GYM_MAT = { gym: 'Gimnasio completo', manc: 'Mancuernas y banco', pc: 'Peso corporal y una banda' };
const GYM_DN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const GYM_DIAS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5] };
// [series, repeticiones, % del 1RM, repeticiones en reserva, descanso (s)] por objetivo y nivel
const GYM_PR = {
  dep: { ini: [2, 10, 65, 3, 90], int: [3, 6, 77, 2, 150], ava: [4, 5, 82, 2, 180] },
  hip: { ini: [2, 12, 65, 3, 90], int: [3, 10, 70, 2, 90], ava: [4, 8, 75, 1, 120] },
  fza: { ini: [3, 8, 70, 3, 120], int: [4, 5, 80, 2, 180], ava: [5, 3, 87, 1, 240] },
  pot: { ini: [3, 6, 60, 4, 120], int: [4, 4, 70, 3, 150], ava: [5, 3, 75, 3, 180] },
  res: { ini: [2, 15, 50, 3, 45], int: [3, 15, 55, 2, 45], ava: [3, 20, 55, 2, 45] } };
const GYM_RPE = { dep: 7, hip: 8, fza: 8, pot: 7, res: 7 };
// ejercicios por patrón de movimiento y material (todos tienen foto, animación y guía)
const GYM_EJ = {
  rodilla: { gym: ['Sentadilla trasera', 'Zancada búlgara', 'Sentadilla goblet'], manc: ['Sentadilla goblet', 'Zancada búlgara', 'Zancada hacia atrás'],
    pc: ['Sentadilla búlgara con peso corporal', 'Sentadilla con peso corporal', 'Zancada hacia atrás'] },
  cadera: { gym: ['Peso muerto rumano', 'Puente de glúteos', 'Peso muerto rumano con mancuernas'], manc: ['Peso muerto rumano con mancuernas', 'Puente de glúteos', 'Puente de glúteos a una pierna'],
    pc: ['Puente de glúteos a una pierna', 'Puente de glúteos', 'Nórdico'] },
  empuje: { gym: ['Press de banca', 'Press militar con mancuernas', 'Flexiones'], manc: ['Press militar con mancuernas', 'Flexiones'], pc: ['Flexiones'] },
  tiron: { gym: ['Dominadas', 'Remo con mancuerna', 'Remo invertido'], manc: ['Remo con mancuerna', 'Remo invertido'], pc: ['Remo invertido', 'Dominadas'] },
  pot: { gym: ['Cargada colgante', 'Lanzamiento de balón medicinal', 'Sentadilla con salto con barra', 'Saltos al cajón'], manc: ['Salto con mancuernas', 'Saltos al cajón', 'Lanzamiento de balón medicinal'],
    pc: ['Sentadilla con salto', 'Saltos al cajón', 'Salto horizontal'] },
  tronco: { gym: ['Plancha', 'Paseo del granjero', 'Plancha lateral'], manc: ['Plancha', 'Paseo del granjero', 'Plancha lateral'], pc: ['Plancha', 'Plancha lateral'] },
  hombro: { gym: ['Rotación externa con banda'], manc: ['Rotación externa con banda'], pc: ['Rotación externa con banda'] },
  prev: null };   // prevención: según el deporte (gymPrev)
const GYM_POR = {
  rodilla: 'Piernas fuertes para saltar, frenar y cambiar de dirección (cuádriceps y glúteos).',
  cadera: 'Glúteos e isquiotibiales: sprints más rápidos y menos lesiones en la parte de atrás del muslo.',
  empuje: 'Pecho, hombros y tríceps: empujar, lanzar y ganar los choques.',
  tiron: 'Espalda y bíceps: equilibra el empuje y protege los hombros.',
  pot: 'Aplicar fuerza rápido. Va al principio, cuando estás fresco, porque con fatiga se pierde velocidad.',
  tronco: 'Un tronco estable pasa la fuerza de las piernas a los brazos sin perderla.',
  hombro: 'Manguito rotador fuerte: hombros más estables al lanzar, golpear o nadar.' };
const GYM_POR_EJ = { 'Nórdico': 'Fortalece los isquiotibiales al alargarse: reduce cerca de la mitad sus lesiones (van Dyk 2019).',
  'Copenhagen': 'Aductores fuertes: menos problemas de ingle en deportes con cambios de dirección (Harøy 2019).',
  'Elevación de talones': 'Pantorrillas y tendón de Aquiles fuertes para correr y saltar más y con menos molestias.',
  'Rotación externa con banda': GYM_POR.hombro, 'Paseo del granjero': 'Agarre y tronco firmes mientras caminas con peso: fuerza que se usa en el deporte.' };
// ejercicios de apoyo con dosis fija: [series, repeticiones a la vista, repeticiones cortas para la plantilla]
const GYM_ACC = { 'Plancha': [3, '30 s', '30 s'], 'Plancha lateral': [2, '25 s por lado', '25 s/lado'], 'Paseo del granjero': [3, '30 m', '30 m'],
  'Copenhagen': [2, '6 por lado', '6/lado'], 'Nórdico': [2, '5', '5'], 'Elevación de talones': [3, '12 por pierna', '12/pierna'],
  'Rotación externa con banda': [2, '12 por brazo', '12/brazo'], 'Puente de glúteos': [3, '12', '12'], 'Puente de glúteos a una pierna': [3, '10 por pierna', '10/pierna'] };
const GYM_PC = new Set(['Flexiones', 'Dominadas', 'Remo invertido', 'Sentadilla con peso corporal', 'Sentadilla búlgara con peso corporal', 'Puente de glúteos a una pierna', 'Nórdico']);
const GYM_UNI = { 'Zancada búlgara': 'pierna', 'Sentadilla búlgara con peso corporal': 'pierna', 'Zancada hacia atrás': 'pierna', 'Puente de glúteos a una pierna': 'pierna', 'Remo con mancuerna': 'brazo' };
// ejercicios cuyo peso sale de otro 1RM: [1RM, % de ese 1RM]
const GYM_RMX = { 'Sentadilla con salto con barra': ['Sentadilla', 30] };
// días tipo: [nombre, [patrón, papel, variante]]; papel: pot = potencia, pri = principal, sec = secundario, acc = de apoyo
const GYM_DIA = {
  A: ['Cuerpo completo A', [['pot', 'pot', 0], ['rodilla', 'pri', 0], ['empuje', 'pri', 0], ['tiron', 'pri', 0], ['cadera', 'sec', 1], ['tronco', 'acc', 0], ['prev', 'acc', 0]]],
  B: ['Cuerpo completo B', [['pot', 'pot', 1], ['cadera', 'pri', 0], ['tiron', 'pri', 1], ['empuje', 'pri', 1], ['rodilla', 'sec', 1], ['tronco', 'acc', 1], ['prev', 'acc', 1]]],
  C: ['Cuerpo completo C', [['pot', 'pot', 2], ['rodilla', 'pri', 2], ['cadera', 'sec', 2], ['empuje', 'sec', 2], ['tiron', 'sec', 2], ['tronco', 'acc', 2], ['prev', 'acc', 2]]],
  TA: ['Torso A', [['pot', 'pot', 1], ['empuje', 'pri', 0], ['tiron', 'pri', 0], ['empuje', 'sec', 1], ['tiron', 'sec', 1], ['tronco', 'acc', 0], ['hombro', 'acc', 0]]],
  PA: ['Pierna A', [['pot', 'pot', 0], ['rodilla', 'pri', 0], ['cadera', 'pri', 0], ['rodilla', 'sec', 1], ['prev', 'acc', 0], ['prev', 'acc', 1]]],
  TB: ['Torso B', [['tiron', 'pri', 1], ['empuje', 'pri', 1], ['tiron', 'sec', 2], ['empuje', 'sec', 2], ['tronco', 'acc', 2], ['hombro', 'acc', 0]]],
  PB: ['Pierna B', [['pot', 'pot', 2], ['cadera', 'pri', 0], ['rodilla', 'pri', 2], ['cadera', 'sec', 1], ['prev', 'acc', 2], ['tronco', 'acc', 1]]],
  EM: ['Empuje', [['pot', 'pot', 1], ['empuje', 'pri', 0], ['empuje', 'pri', 1], ['empuje', 'sec', 2], ['tronco', 'acc', 0], ['hombro', 'acc', 0]]],
  TI: ['Tirón', [['tiron', 'pri', 0], ['tiron', 'pri', 1], ['tiron', 'sec', 2], ['cadera', 'sec', 1], ['tronco', 'acc', 2]]] };

const gymLet = k => String.fromCharCode(65 + k);
const gymNum = r => parseInt(r) || 10;
const gymPrev = sport => { const x = typeof ENT_EXTRA === 'object' && ENT_EXTRA[sport]?.[0], L = ['Nórdico', 'Copenhagen', 'Elevación de talones'];
  return x ? [x, ...L.filter(e => e !== x)] : L; };
function gymSplit(o) {
  if (o.mat === 'pc') return ['A', 'B', 'C', 'A', 'B'].slice(0, o.dias);
  if (o.dias === 2) return ['A', 'B'];
  if (o.dias === 3) return o.obj === 'hip' && o.niv !== 'ini' ? ['EM', 'TI', 'PA'] : ['A', 'B', 'C'];
  if (o.dias === 4) return ['TA', 'PA', 'TB', 'PB'];
  return ['TA', 'PA', 'EM', 'TI', 'PB'];
}

// ---------- opciones ----------
function gymForm() {
  const st = gymSt(), a = athlete(), esC = clEsC(), ops = esC ? entParaOps() : [];
  const o = { dias: 3, obj: 'dep', niv: 'int', mat: 'gym', min: 60, sem: 6, var: 0, ...st.o };
  if (!esC) o.para = a ? 'a:' + a.id : '';
  else if (!ops.some(x => x[0] === o.para)) o.para = (ops.find(x => x[0].startsWith('g:')) || ops[0])?.[0] || '';
  if (!GYM_DIAS[o.dias]) o.dias = 3; if (!GYM_OBJ[o.obj]) o.obj = 'dep'; if (!GYM_NIV[o.niv]) o.niv = 'int'; if (!GYM_MAT[o.mat]) o.mat = 'gym';
  return o;
}
function gymLee() {
  const v = id => $('#' + id)?.value, o = gymForm();
  return { ...o, dias: +v('gyDias') || o.dias, obj: v('gyObj') || o.obj, niv: v('gyNiv') || o.niv, mat: v('gyMat') || o.mat, min: +v('gyMin') || o.min,
    sem: +v('gySem') || o.sem, para: clEsC() ? v('gyPara') ?? o.para : o.para };
}

// ---------- la rutina ----------
function gymGenera(o0) {
  const o = { ...o0 }, A = entObjetivo(o.para), a1 = A[0], sport = sportOf(a1) || 'general';
  const ed = A.map(x => +x.age).filter(Boolean).sort((x, y) => x - y), cat = ed.length ? clCatDeEdad(ed[ed.length >> 1]) : 'adu';
  const nino = clNino(cat), joven = ['sub14', 'sub16', 'sub18'].includes(cat), master = cat === 'mas', av = [];
  if (nino) { o.mat = 'pc'; if (o.obj === 'fza' || o.obj === 'hip') o.obj = 'dep'; av.push('Niños: rutina con su propio peso. La técnica y el juego van antes que la carga (Lloyd 2014).'); }
  const men = !nino && !joven ? A.filter(x => x.age && +x.age < 18) : [];
  if (men.length) av.push(`Menores de 18 en el grupo (${men.map(x => x.name).join(', ')}): como máximo el 80 % del 1RM y 5 repeticiones por serie. Sus kilos ya están ajustados.`);
  if (joven) av.push('Menores de 18: como máximo el 80 % del 1RM y 5 repeticiones por serie, siempre con supervisión y técnica perfecta (Lloyd 2014).');
  const pr0 = GYM_PR[o.obj][o.niv], prev = gymPrev(sport), pool = p => p === 'prev' ? prev : GYM_EJ[p][o.mat];
  const sinPot = o.obj === 'res' || o.obj === 'hip';
  const D = gymSplit(o).map((t, k) => {
    const [n, slots] = GYM_DIA[t], usados = new Set(), E = [];
    const S = o.obj === 'pot' && !nino ? slots.flatMap(s => s[0] === 'pot' ? [s, ['pot', 'pot', s[2] + 1]] : [s]) : slots;
    S.forEach(([pat, rol, v]) => {
      if (pat === 'pot' && sinPot) return;
      const P = pool(pat); let ex = null;
      for (let j = 0; j < P.length; j++) { const c = P[(v + o.var + j) % P.length]; if (!usados.has(c)) { ex = c; break; } }
      if (!ex) return; usados.add(ex); E.push(gymDosis(ex, pat, rol, o, pr0, { nino, joven, master, A }));
    });
    // que quepa en el tiempo: primero salen los de apoyo y luego los secundarios
    const est = () => 10 + Math.round(E.reduce((t, e) => t + e.seg, 0) / 60);
    for (const rol of ['acc', 'sec']) while (est() > o.min && E.length > 4) { const i = E.map(e => e.rol).lastIndexOf(rol); if (i < 0) break; E.splice(i, 1); }
    // ganar músculo: si sobra tiempo, una serie más en los ejercicios principales y secundarios (Schoenfeld 2017: más series, más músculo)
    if (o.obj === 'hip') E.filter(e => (e.rol === 'pri' || e.rol === 'sec') && e.s < 4).forEach(e => { if (est() + (e.w + e.d) / 60 <= o.min - 5) { e.s++; e.seg = e.s * (e.w + e.d) - e.d; } });
    while (est() > o.min) { const e = E.filter(x => x.s > 2).sort((x, y) => y.s - x.s || y.seg - x.seg)[0]; if (!e) break; e.s--; e.seg = e.s * (e.w + e.d) - e.d; }
    return { t, l: gymLet(k), n, d: GYM_DIAS[o.dias][k], E, min: Math.ceil(est() / 5) * 5 };
  });
  if (!nino && D.some(d => d.E.some(e => e.k)) && A.some(x => D.some(d => d.E.some(e => e.k && !gymRm(x, e))))) av.push(A.length === 1 ? 'Con el 1RM de sentadilla, peso muerto y press de banca verás los kilos exactos. Mientras tanto, guíate por las repeticiones en reserva.'
    : 'Con el 1RM de sentadilla, peso muerto y press de banca de cada deportista verás los kilos exactos. Mientras tanto, guíate por las repeticiones en reserva.');
  return { o, A, sport, cat, nino, joven, D, av, rpe: GYM_RPE[o.obj] };
}
function gymDosis(ex, pat, rol, o, pr0, c) {
  let [s, r, pct, rir, d] = pr0, pIn = 0, k = typeof CL_RMK === 'object' && CL_RMK[ex] || null, rc, rv, carga;
  if (rol === 'acc' || (GYM_ACC[ex] && rol === 'sec' && pat !== 'cadera')) {
    const x = GYM_ACC[ex] || [3, '12', '12']; s = x[0] + (o.niv === 'ava' && ex !== 'Copenhagen' ? 1 : 0); rv = x[1]; rc = x[2]; pct = 0; d = 60; k = null;
    carga = ex === 'Paseo del granjero' ? 'Mancuernas pesadas que puedas llevar 30 m sin encorvarte.' : ex === 'Nórdico' ? 'Tu peso corporal. Baja lo más lento que puedas.' : 'Tu peso corporal o una banda.';
    rol = 'acc';
  } else if (rol === 'pot') {
    s = { ini: 3, int: 3, ava: 4 }[o.niv] + (o.obj === 'pot' ? 1 : 0); r = { ini: 5, int: 4, ava: 3 }[o.niv]; d = o.obj === 'pot' ? 150 : 120; pct = 0; rir = 4; k = null;
    carga = ex === 'Cargada colgante' ? 'Ligera a media: la barra tiene que subir rápido. Si se frena, baja el peso.'
      : GYM_RMX[ex] ? `Ligera: cerca del ${GYM_RMX[ex][1]} % de tu 1RM de sentadilla.` : ex === 'Salto con mancuernas' ? 'Mancuernas ligeras: entre el 10 y el 20 % de tu peso corporal.' : 'Sin peso o muy ligero: lo que cuenta es la velocidad.';
  } else if (rol === 'sec') { s = Math.max(2, s - 1); r = r + 2; pct = pct ? pct - 10 : 0; d = Math.max(60, Math.round(d * .75 / 15) * 15); rir = Math.min(4, rir + 1); }
  if (rol === 'pri' || rol === 'sec') {
    if (c.joven) { pct = Math.min(pct, 80); r = Math.max(r, 5); }
    if (o.mat === 'pc' || c.nino || GYM_PC.has(ex)) { k = null; pct = 0; r = Math.max(r, c.nino ? 10 : 8); carga = `Tu peso corporal. Si te sobran más de ${rir} repeticiones, pasa a la versión más difícil.`; }
    else if (k) carga = `${pct} % del 1RM.`;
    else { pIn = pct; pct = 0; carga = `Un peso con el que terminas cada serie con ${rir} repeticiones en reserva.`; }
    if (o.obj === 'pot') carga += ' Cada repetición lo más rápido posible.';
    const u = GYM_UNI[ex]; rv = u ? `${r} por ${u}` : String(r); rc = u ? `${r}/${u}` : String(r);
  }
  if (rol === 'pot') { rv = String(r); rc = String(r); }
  if (c.master && d >= 60) d = Math.round(d * 1.2 / 15) * 15;
  const dw = rol === 'acc' ? 'Basta para repetir con buena técnica: el esfuerzo es moderado.'
    : rol === 'pot' ? 'Descanso completo: la potencia solo mejora si cada repetición sale a máxima velocidad.'
    : o.obj === 'res' ? 'Descanso corto a propósito: el objetivo es aguantar el esfuerzo con poca recuperación.'
    : Math.max(pct, pIn) >= 85 ? 'Con cargas muy altas, el sistema nervioso y la fosfocreatina necesitan de 3 a 5 minutos para rendir igual en la siguiente serie.'
    : o.obj === 'hip' ? 'Alcanza para repetir la serie con buena técnica. Descansar algo más ayuda a sumar volumen (Schoenfeld 2016).'
    : 'Dos o tres minutos recuperan casi toda la fosfocreatina, así mantienes el peso en todas las series.';
  const n = gymNum(rv), w = (/s\b/.test(rv) ? parseInt(rv) : /m$/.test(rv) ? 30 : n * 4) * (GYM_UNI[ex] || /lado|pierna|brazo/.test(rv) ? 2 : 1);
  return { ex, pat, rol, s, r: rv, rc: rc.slice(0, 10), pct, k, rir, d, dw, w, seg: s * (w + d) - d, carga, por: GYM_POR_EJ[ex] || GYM_POR[pat] || '' };
}
// 1RM de un deportista para un ejercicio: el suyo o el del levantamiento base (sentadilla, peso muerto, press de banca)
function gymRm(a, e) {
  if (typeof rmOf !== 'function') return null;
  const x = GYM_RMX[e.ex], base = x ? x[0] : e.k;
  return rmOf(a.id, e.ex)?.kg || (base ? rmOf(a.id, base)?.kg : null) || null;
}
const gymKg = (a, e) => { const rm = gymRm(a, e), p = Math.min(GYM_RMX[e.ex]?.[1] || e.pct, a.age && +a.age < 18 ? 80 : 100);
  if (a.age && +a.age < 12) return 'Con su peso corporal'; return rm && p ? clKgTxt(Math.round(rm * p / 100 / 2.5) * 2.5) : null; };

const gymEsf = (e, kg) => kg || (e.pct ? `${e.pct} % del 1RM` : e.rol === 'pot' ? 'máxima velocidad' : e.rol === 'acc' ? '' : `RIR ${e.rir}`);

// ---------- pantalla ----------
function gymHtml() {
  const a = athlete(), esC = clEsC(), o = gymForm(), ops = esC ? entParaOps() : [];
  if (!a && !ops.length) return `<p class="mut">Añade primero un deportista para armar su rutina.</p>`;
  const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  let h = `<p class="mut">${esC ? 'Arma una rutina de gimnasio por días de la semana para un deportista o para un equipo. Cada ejercicio trae series, repeticiones, peso o esfuerzo, descanso, para qué sirve y cómo se hace.'
    : 'Tu rutina de gimnasio por días de la semana. Cada ejercicio trae series, repeticiones, peso o esfuerzo, descanso, para qué sirve y cómo se hace.'}</p>`;
  const salud = gymSalud(o, esC); h += salud.html;
  h += `<div class="entForm gymForm">`
    + (esC ? `<label>Para${sel('gyPara', ops, o.para)}</label>` : '')
    + `<label>Días por semana${sel('gyDias', [2, 3, 4, 5].map(n => [n, `${n} días`]), o.dias)}</label>`
    + `<label>Objetivo${sel('gyObj', Object.entries(GYM_OBJ).map(([k, x]) => [k, x[0]]), o.obj)}</label>`
    + `<label>${esC ? 'Nivel' : 'Tu nivel'}${sel('gyNiv', Object.entries(GYM_NIV).map(([k, x]) => [k, x[0]]), o.niv)}</label>`
    + `<label>${esC ? 'Dónde entrenan' : 'Dónde entrenas'}${sel('gyMat', Object.entries(GYM_MAT), o.mat)}</label>`
    + `<label>Tiempo por sesión${sel('gyMin', [45, 60, 75, 90].map(m => [m, `${m} min`]), o.min)}</label>`
    + `</div><p class="mut gymDesc"><b>${esc(GYM_OBJ[o.obj][0])}</b> · <span>${esc(GYM_OBJ[o.obj][1])}</span></p>`
    + `<p class="mut gymDesc"><b>${esc(GYM_NIV[o.niv][0])}</b> · <span>${esc(GYM_NIV[o.niv][1])}</span></p>`;
  if (salud.bloquea) return h + `<div class="vBtns izq"><button class="mark set" data-gsal>${entIco('corazon')}Responder el cuestionario de salud</button></div>`;
  h += `<div class="vBtns izq"><button id="gyVer" class="mark set">${entIco('play')}${GYM.r ? 'Rehacer la rutina' : esC ? 'Armar la rutina' : 'Armar mi rutina'}</button>${GYM.r ? `<button id="gyOtra">${entIco('rayo')}Cambiar ejercicios</button>` : ''}</div>`;
  if (GYM.r) h += gymVista(GYM.r, esC);
  return h;
}
// cuestionario de salud: el atleta lo responde antes de su rutina; el entrenador ve quién falta o debe ir al médico
function gymSalud(o, esC) {
  if (typeof salUlt !== 'function') return { html: '' };
  if (!esC) {
    const a = athlete(), [e] = a ? salEstado(salUlt(a.id)) : ['ok'];
    if (e === 'sin') return { bloquea: true, html: `<p class="entAviso">${entIco('corazon', 'aw')}Antes de tu primera rutina, responde el cuestionario de salud. Es un minuto y se repite una vez al año.</p>` };
    if (e === 'med') return { bloquea: true, html: `<p class="entAviso">${entIco('alerta', 'aw')}Tu cuestionario de salud dice que consultes a un médico antes de entrenar fuerte. Cuando tengas su visto bueno, márcalo en el cuestionario y aquí tendrás tu rutina.</p>` };
    return { html: '' };
  }
  const A = entObjetivo(o.para), sin = A.filter(x => salEstado(salUlt(x.id))[0] === 'sin'), med = A.filter(x => salEstado(salUlt(x.id))[0] === 'med');
  const nom = L => L.slice(0, 6).map(x => `<b translate="no">${esc(x.name)}</b>`).join(', ') + (L.length > 6 ? ` +${L.length - 6}` : '');
  return { html: (med.length ? `<p class="entAviso">${entIco('alerta', 'aw')}Deben consultar a un médico antes de entrenar fuerte: ${nom(med)}.</p>` : '')
    + (sin.length ? `<p class="entNota">${entIco('corazon')}Sin cuestionario de salud vigente: ${nom(sin)}. Ímpetu se lo pide al abrir la app.</p>` : '') };
}
function gymVista(R, esC) {
  const o = R.o, nom = R.A.length === 1 ? R.A[0].name : entParaNom(o.para) || '';
  let h = `<div class="entVista gymVista"><div class="entCab"><div><small>${esc(GYM_NIV[o.niv][0])} · ${esc(GYM_MAT[o.mat])}${nom ? ` · <span translate="no">${esc(nom)}</span>` : ''}</small><h2>${esc(GYM_OBJ[o.obj][0])}</h2></div></div>`
    + `<div class="entDatos"><span><small>Días por semana</small><b>${R.D.length}</b></span><span><small>Ejercicios por día</small><b>${[...new Set([Math.min(...R.D.map(d => d.E.length)), Math.max(...R.D.map(d => d.E.length))])].join('–')}</b></span>`
    + `<span><small>Tiempo por sesión</small><b>≈ ${Math.max(...R.D.map(d => d.min))} min</b></span><span><small>RPE previsto</small><b>${R.rpe}/10</b></span></div>`
    + `<div class="gymSem">${GYM_DN.map((n, i) => { const d = R.D.find(x => x.d === i); return `<span class="${d ? 'on' : ''}"><small>${n}</small><b>${d ? d.l : '·'}</b></span>`; }).join('')}</div>`
    + R.av.map(t => `<p class="entAviso">${entIco('alerta', 'aw')}${esc(t)}</p>`).join('')
    + (R.A.length > 1 ? `<p class="entNota">${entIco('equipo')}Rutina para ${R.A.length} deportistas: en cada ejercicio con peso verás los kilos de cada uno según su 1RM.</p>` : '');
  let num = 0;
  R.D.forEach((d, k) => {
    h += `<details class="gymDia"${k === 0 ? ' open' : ''}><summary><span class="gymL">${d.l}</span><span><b>${esc(GYM_DN[d.d])} · ${esc(d.n)}</b><small>≈ ${d.min} min · ${d.E.length} ejercicios</small></span></summary>`
      + `<p class="entNota">${entIco('rayo')}<span><b>Calentamiento, 10 min:</b> 5 min de bicicleta o trote suave, movilidad dinámica y activación de glúteos y tronco. Antes del primer ejercicio con peso, 2 o 3 series de aproximación con menos peso.</span></p>`;
    d.E.forEach(e => {
      num++;
      const kg = R.A.length === 1 && (e.k || GYM_RMX[e.ex]) ? gymKg(R.A[0], e) : null;
      h += `<details class="clEj" style="--vc:${e.rol === 'pot' ? '#ffb547' : e.rol === 'acc' ? '#5fd3a3' : 'var(--acc)'};--k:${num}"><summary><b><span class="clNum">${num}</span>${esc(e.ex)}</b><small><span>${e.s} × ${esc(e.r)}</span>${gymEsf(e, kg) ? `<span> · ${esc(gymEsf(e, kg))}</span>` : ''}<span> · descanso ${clT(e.d)}</span></small></summary>`
        + clMedia({ ex: e.ex }, R.sport) + `<p>${esc(clDesc(e.ex))}</p>` + (typeof ejGuiaHtml === 'function' ? ejGuiaHtml({ ex: e.ex }, {}) : '')
        + `<dl class="clDl"><dt>Para qué</dt><dd>${esc(e.por)}</dd>`
        + `<dt>Series y repeticiones</dt><dd>${e.s} × ${esc(e.r)}</dd>`
        + `<dt>Peso o esfuerzo</dt><dd>${esc(e.carga)}${kg ? ` <b>≈ ${esc(kg)}</b>` : ''}</dd>`
        + (e.rol !== 'acc' && e.rol !== 'pot' ? `<dt>Repeticiones en reserva</dt><dd>${e.rir} <span class="mut">(RPE ${10 - e.rir}/10: te quedan ${e.rir} repeticiones antes del fallo)</span></dd>` : '')
        + `<dt>Descanso entre series</dt><dd>${clT(e.d)}</dd><dt>Por qué ese descanso</dt><dd>${esc(e.dw)}</dd>`
        + (R.A.length > 1 && (e.k || GYM_RMX[e.ex]) ? `<dt>Para cada deportista</dt><dd><table class="clEqT"><tbody>${R.A.map(a => `<tr><td translate="no">${esc(a.name)}</td><td>${esc(gymKg(a, e) || 'Sin 1RM medido')}</td></tr>`).join('')}</tbody></table></dd>` : '')
        + `</dl></details>`;
    });
    h += `<p class="entNota">${entIco('corazon')}<span><b>Vuelta a la calma, 5 min:</b> caminar, respirar despacio y estirar suave lo que más trabajaste.</span></p>`
      + (R.A.length === 1 ? `<div class="vBtns izq"><button data-gdia="${k}">${entIco('play')}Empezar este día con guía</button></div>` : '')
      + `</details>`;
  });
  h += `<h3 class="entH3">Cómo progresar</h3><ul class="gymNotas">`
    + `<li>Cuando completes todas las series con las repeticiones en reserva indicadas, sube el peso la siguiente sesión: 2,5 kg en el tren superior y 5 kg en piernas, o 1 o 2 repeticiones más.</li>`
    + `<li>Mantén los mismos ejercicios de 4 a 8 semanas. Luego toca «Cambiar ejercicios» para variar.</li>`
    + `<li>Cada 4 a 6 semanas haz una semana de descarga: la mitad de las series con el mismo peso.</li>`
    + `<li>Si un día llegas cansado o con dolor, quita una serie de cada ejercicio. Si algo duele al moverlo, no lo hagas y consulta.</li>`
    + `<li>Deja al menos un día entre dos sesiones que trabajen las mismas piernas o los mismos brazos.</li></ul>`;
  h += `<h3 class="entH3">${esC ? 'Llévala al plan' : 'Guárdala'}</h3>`
    + (esC ? `<p class="mut">Cada día queda como plantilla de rutina y se pone en el Planificador semanal en sus días: ${R.A.length === 1 ? 'el deportista la ve' : 'cada deportista la ve'} con sus kilos en su app.</p>`
      + `<div class="entForm gymForm"><label>Semanas${`<select id="gySem">${[4, 6, 8].map(n => `<option value="${n}"${n === o.sem ? ' selected' : ''}>${n} semanas</option>`).join('')}</select>`}</label></div>`
      + `<div class="vBtns izq"><button id="gyPlan" class="mark set">${entIco('cal')}Poner en el Planificador semanal</button><button id="gyImp">${entIco('nota')}Imprimir</button></div>`
      : `<p class="mut">Tu rutina queda guardada en este teléfono: cuando vuelvas a Gimnasio la verás igual.</p><div class="vBtns izq"><button id="gyImp">${entIco('nota')}Imprimir</button></div>`)
    + (GYM.msg ? `<p class="entNota gymMsg">${entIco('ok', 'ag')}${esc(GYM.msg)}</p>` : '') + `</div>`;
  return h;
}

function gymEnlaza(c) {
  const on = (s, f) => c.querySelectorAll(s).forEach(b => b.onclick = f);
  const guarda = o => { const st = gymSt(); st.o = o; gymGuarda(st); };
  c.querySelectorAll('.gymForm select').forEach(x => x.onchange = () => {
    const o = gymLee(); if (x.id !== 'gySem') o.var = 0; guarda(o); GYM.msg = '';
    if (GYM.r && x.id !== 'gyPara') GYM.r = gymGenera(o); else if (x.id === 'gyPara') GYM.r = null;
    entDibuja(); });
  on('#gyVer', () => { const o = gymLee(); o.listo = 1; guarda(o); GYM.msg = ''; GYM.r = gymGenera(o); entDibuja(); $('.gymVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  on('#gyOtra', () => { const o = gymLee(); o.var = (o.var || 0) + 1; o.listo = 1; guarda(o); GYM.msg = ''; GYM.r = gymGenera(o); entDibuja(); });
  on('[data-gsal]', () => { const a = athlete(); if (a && typeof salAbre === 'function') { salAbre(a, false); $('#salDlg')?.addEventListener('close', () => entDibuja(), { once: true }); } });
  on('[data-gdia]', e => gymGuiada(GYM.r, +e.currentTarget.dataset.gdia));
  on('#gyImp', () => gymImprime(GYM.r));
  on('#gyPlan', () => { const err = gymAplica(GYM.r); if (err) alert(err); else entDibuja(); });
}

// ---------- al Planificador: una plantilla por día y el plan en sus días durante las semanas elegidas ----------
function gymAplica(R) {
  if (!R) return '';
  const A = R.A, u = Date.now(), st = gymSt(), para = R.o.para, prev = st.apl[para];
  if (!A.length) return 'No hay deportistas para esta rutina.';
  // lo que puso la rutina anterior para estos mismos deportistas (y nadie cambió después) se quita
  if (prev) {
    prev.p.forEach(id => { const i = db.plans.findIndex(x => x.id === id); if (i >= 0 && db.plans[i].u <= prev.u) { db.plans.splice(i, 1); db.deleted.push({ id, kind: 'plan', u }); } });
    prev.r.forEach(id => { const i = db.routines.findIndex(x => x.id === id); if (i >= 0 && db.routines[i].u <= prev.u && !db.plans.some(p => p.rt === id)) { db.routines.splice(i, 1); db.deleted.push({ id, kind: 'routine', u }); } });
  }
  const hoy = dayKey(u), L = eLunes(hoy), F = [];
  for (let w = 0; w < R.o.sem; w++) R.D.forEach((d, k) => { const f = eMas(L, w * 7 + d.d); if (f >= hoy) F.push([f, k]); });
  const choca = A.reduce((n, a) => n + F.filter(([f]) => db.plans.some(p => p.id === planId(f, a.id))).length, 0);
  const pisa = !choca || confirm(`Hay ${choca} días que ya tienen algo en el Planificador semanal.\n\nAceptar: los reemplaza la rutina de gimnasio.\nCancelar: se quedan como están y la rutina rellena el resto.`);
  const pre = (A.length === 1 ? A[0].name : entParaNom(para) || 'Equipo').slice(0, 12) + ' · ';
  const rid = R.D.map(d => { const r = { id: uid(), u, athlete: 'team', date: new Date(u).toISOString(), name: (pre + 'Gimnasio ' + d.l + ' · ' + d.n).slice(0, 40),
    rows: d.E.map(e => [e.ex.slice(0, 40), e.s, e.rc, e.k && e.pct ? e.pct : 0]) }; db.routines.push(r); return r.id; });
  const ids = [];
  A.forEach(a => F.forEach(([f, k]) => {
    const id = planId(f, a.id), i = db.plans.findIndex(x => x.id === id); if (i >= 0 && !pisa) return;
    const p = { id, u, athlete: a.id, date: new Date(f + 'T12:00').toISOString(), type: 'Fuerza', min: R.D[k].min, rpe: R.rpe, rt: rid[k] };
    if (i >= 0) db.plans[i] = p; else db.plans.push(p);
    db.deleted = db.deleted.filter(x => x.id !== id); ids.push(id);
  }));
  st.apl[para] = { p: ids, r: rid, u }; gymGuarda(st);
  GYM.msg = `Listo: ${R.D.length} plantillas de rutina y ${ids.length} sesiones de fuerza en el Planificador semanal, ${R.o.sem} semanas desde hoy.`;
  persist(); refresh();
  return '';
}

// ---------- sesión guiada de un día ----------
function gymGuiada(R, k) {
  const d = R?.D[k], a = R?.A[0]; if (!d || !a || typeof gsDraw !== 'function') return;
  const paso = e => { const kg = gymKg(a, e);
    return [e.ex, `${ejFoto(e.ex)}<b>${e.s} × ${esc(e.r)}</b> · ${esc(kg || e.carga)}<br>${esc(clDesc(e.ex))}<br><span class="mut">Descanso entre series: ${clT(e.d)}.</span>`, e.d >= 60 ? Math.round(e.d / 60) * 60 : 0]; };
  GS = { aid: a.id, gym: d.l, type: 'Fuerza', t0: Date.now(), i: 0, end: 0, S: [
    ['Calentamiento', '5 min de bicicleta o trote suave, movilidad dinámica y activación de glúteos y tronco. Antes del primer ejercicio con peso, 2 o 3 series de aproximación con menos peso.', 600],
    ...d.E.map(paso),
    ['Vuelta a la calma', 'Caminar, respirar despacio y estirar suave lo que más trabajaste.', 300]] };
  gsDraw(); if (!$('#lvDlg').open) $('#lvDlg').showModal();
  clearInterval(GS.iv); GS.iv = setInterval(() => { if (!GS || !$('#lvDlg').open) return; const c = $('#gsClk'), cd = $('#gsCd'); if (c) c.textContent = mmss((Date.now() - GS.t0) / 1000);
    if (cd && GS.end) { const left = (GS.end - Date.now()) / 1000; cd.textContent = mmss(Math.max(0, left)); if (left <= 0) { GS.end = 0; navigator.vibrate?.([300, 100, 300]); typeof say === 'function' && say('Tiempo', true); } } }, 500);
}

// ---------- imprimir: una tabla por día ----------
function gymImprime(R) {
  if (!R) return;
  const t = s => esc(typeof T === 'function' ? T(s) : s), o = R.o, nom = R.A.length === 1 ? R.A[0].name : entParaNom(o.para) || '';
  const titulo = `${T('Rutina de gimnasio')}${nom ? ' · ' + nom : ''}`;
  $('#report').innerHTML = `<style>@page { size: A4; margin: 10mm; }</style><div class="entRep"><h1>${esc(titulo)}</h1><p>${t(GYM_OBJ[o.obj][0])} · ${t(GYM_NIV[o.niv][0])} · ${t(GYM_MAT[o.mat])} · ${R.D.length} ${t('días por semana')}</p>`
    + R.D.map(d => `<h2>${t(GYM_DN[d.d])} · ${t('Día')} ${d.l} · ${t(d.n)} <small>(≈ ${d.min} min)</small></h2><table><thead><tr><th>${t('Ejercicio')}</th><th>${t('Series × reps')}</th><th>${t('Peso o esfuerzo')}</th><th>${t('Descanso')}</th></tr></thead><tbody>`
      + d.E.map(e => { const kg = R.A.length === 1 ? gymKg(R.A[0], e) : null;
        return `<tr><td>${t(e.ex)}</td><td>${e.s} × ${t(e.r)}</td><td>${t(gymEsf(e, kg) || '—')}</td><td>${esc(clT(e.d))}</td></tr>`; }).join('') + `</tbody></table>`).join('')
    + `<p style="color:#888;font-size:9px">${t('Generado con Ímpetu el')} ${new Date().toLocaleDateString(typeof LOC === 'string' ? LOC : undefined)}.</p></div>`;
  const tt = document.title; document.title = `${titulo} ${dayKey(Date.now())}`;
  addEventListener('afterprint', () => { document.title = tt; $('#report').innerHTML = ''; }, { once: true });
  window.print();
}

// al abrir Gimnasio, la última rutina armada vuelve igual
function gymRecupera() { if (GYM.r) return; const o = gymForm(); if (o.listo && (o.para || !clEsC())) { try { GYM.r = gymGenera(o); } catch { GYM.r = null; } } }
