// ---------- Entrenador: explica cada sesión a quien no sabe de entrenamiento y arma el macrociclo según el deporte ----------
// Usa utilidades de app.js ($, $$, esc, fx, db, athlete, crew, selfId, coach, perf, sportOf, SPORTS, readiness, planId, dayKey, uid,
// persist, refresh, mode, vIr, setMode, toolOpen, TOOLS, GS, gsDraw, mmss, say, esCoach, LOC).
// No crea tablas nuevas: el macrociclo se guarda en este teléfono y lo que produce va al Planificador semanal (db.plans, que ya llega
// a la app de cada atleta) y al Calendario de temporada (db.events).
// Base: periodización clásica por fases (Matveyev; Bompa y Buzzichelli 2018), mesociclos con semana de descarga, bloques para
// deportes de potencia (Issurin 2010), puesta a punto con ~50 % menos de volumen y la misma intensidad (Bosquet 2007),
// carga = minutos × RPE (Foster 2001). Orienta: no sustituye a un entrenador ni a un profesional de la salud.

const ENT = { v: 'hoy', f: null, prev: null, msg: '' };
const ENT_KEY = 'saltolab_ent';
const entSt = () => { try { return { nivel: 'medio', macros: {}, ...JSON.parse(localStorage.getItem(ENT_KEY) || '{}') }; } catch { return { nivel: 'medio', macros: {} }; } };
const entGuarda = s => localStorage.setItem(ENT_KEY, JSON.stringify(s));

// --- fechas (claves AAAA-MM-DD en hora local) ---
const eD = k => new Date(k + 'T12:00');
const eMas = (k, n) => { const d = eD(k); d.setDate(d.getDate() + n); return dayKey(d); };
const eLunes = k => eMas(k, -((eD(k).getDay() + 6) % 7));
const eDia = k => (eD(k).getDay() + 6) % 7;   // 0 = lunes
const eFecha = (k, o = { day: 'numeric', month: 'short' }) => eD(k).toLocaleDateString(typeof LOC === 'string' ? LOC : undefined, o);
const DSEM = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], DSEM3 = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// --- fases del macrociclo ---
const ENT_FASES = {
  G: { n: 'Preparación general', c: '#67d4f0', ev: 'Pretemporada', vol: 1, rpe: 6, que: 'Construir la base',
    por: 'El cuerpo aprende a aguantar más entrenamiento: fuerza en todo el cuerpo, resistencia y buena técnica. Hay bastante volumen y el esfuerzo es moderado. Las marcas todavía no importan.' },
  E: { n: 'Preparación específica', c: '#73e2a7', ev: 'Pretemporada', vol: .9, rpe: 7, que: 'Llevarlo a tu deporte',
    por: 'Lo ganado se convierte en lo que pide tu deporte: más fuerza máxima, más velocidad y ejercicios parecidos a la competición. Baja un poco el volumen y sube la intensidad.' },
  P: { n: 'Precompetitiva', c: '#ffd166', ev: 'Pretemporada', vol: .8, rpe: 8, que: 'Afinar',
    por: 'Sesiones más cortas e intensas, muy parecidas a competir. Manda la calidad: si un ejercicio ya no sale rápido o bien hecho, se para.' },
  C: { n: 'Competitiva', c: '#ff8a5c', ev: 'Periodo competitivo', vol: .75, rpe: 7, que: 'Rendir y mantener',
    por: 'Lo importante es llegar fresco a cada partido o competición. Se mantienen la fuerza y la velocidad con poco volumen y se cuida la recuperación.' },
  T: { n: 'Puesta a punto', c: '#ffb547', ev: 'Puesta a punto', vol: .45, rpe: 8, que: 'Llegar fresco',
    por: 'Antes de la competición importante se entrena cerca de la mitad de tiempo con la misma intensidad. El cansancio baja más rápido que la forma, así que llegas con más energía.' },
  X: { n: 'Transición', c: '#8fa39a', ev: 'Transición', vol: .6, rpe: 3, que: 'Descansar activo',
    por: 'Descanso activo: otros deportes, juego y movimiento suave. Sirve para recuperar el cuerpo y la cabeza antes del siguiente ciclo.' } };
const ENT_DESC = 'Semana de descarga: menos volumen para que el cuerpo asimile lo trabajado. Es parte del plan, no un paso atrás.';
const ENT_ORDEN = ['G', 'E', 'P', 'T', 'C', 'X'];

// tipos de sesión de cada semana según el tipo de deporte y la fase (los primeros N si entrenas N días)
const ENT_DIAS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
const ENT_MICRO = {
  pot: { G: ['Fuerza', 'Resistencia', 'Técnica', 'Fuerza', 'Pliometría', 'Velocidad'], E: ['Fuerza', 'Velocidad', 'Técnica', 'Pliometría', 'Fuerza', 'Resistencia'],
    P: ['Velocidad', 'Fuerza', 'Técnica', 'Pliometría', 'Velocidad', 'Técnica'], C: ['Técnica', 'Velocidad', 'Fuerza', 'Técnica', 'Pliometría', 'Resistencia'] },
  eq: { G: ['Resistencia', 'Fuerza', 'Técnica', 'Resistencia', 'Fuerza', 'Velocidad'], E: ['Fuerza', 'Técnica', 'Resistencia', 'Velocidad', 'Técnica', 'Pliometría'],
    P: ['Técnica', 'Velocidad', 'Fuerza', 'Resistencia', 'Técnica', 'Pliometría'], C: ['Técnica', 'Fuerza', 'Resistencia', 'Velocidad', 'Técnica', 'Pliometría'] },
  res: { G: ['Resistencia', 'Fuerza', 'Resistencia', 'Técnica', 'Resistencia', 'Fuerza'], E: ['Resistencia', 'Fuerza', 'Resistencia', 'Resistencia', 'Técnica', 'Pliometría'],
    P: ['Resistencia', 'Resistencia', 'Fuerza', 'Técnica', 'Resistencia', 'Velocidad'], C: ['Resistencia', 'Resistencia', 'Fuerza', 'Técnica', 'Resistencia', 'Velocidad'] } };
// semana de partido en deportes de equipo: días antes (−) o después (+) del partido
const ENT_MD = [[-4, 'Fuerza'], [-3, 'Resistencia'], [-2, 'Técnica'], [-1, 'Velocidad'], [-5, 'Técnica'], [1, 'Otro']];
// RPE de la 1.ª, 2.ª y 3.ª sesión de resistencia de la semana
const ENT_RES = { res: { G: [6, 4, 4], E: [8, 4, 6], P: [8, 4, 7], C: [7, 4, 5], T: [7, 4, 4], X: [3, 3, 3] },
  eq: { G: [6, 7, 6], E: [8, 7, 7], P: [8, 8, 7], C: [7, 7, 7], T: [7, 7, 7], X: [3, 3, 3] },
  pot: { G: [5, 5, 5], E: [6, 5, 5], P: [6, 5, 5], C: [5, 5, 5], T: [5, 5, 5], X: [3, 3, 3] } };
const ENT_NIV = { nuevo: ['Principiante', 'Nunca o casi nunca he entrenado con un plan', .85], medio: ['Intermedio', 'Entreno hace más de 6 meses', 1], avanzado: ['Avanzado', 'Varios años entrenando y compitiendo', 1.1] };
const r5 = x => Math.max(15, Math.min(180, Math.round(x / 5) * 5));

function entTipo(o) { return SPORTS[o.sport]?.t || 'pot'; }
function entValida(o) {
  if (!o.ini || !o.meta) return 'Elige la fecha de inicio y la de la competición.';
  const W = Math.round((eD(eLunes(o.meta)) - eD(eLunes(o.ini))) / 6048e5);
  if (W < 2) return 'La competición tiene que ser al menos 2 semanas después del inicio.';
  if (o.fin && o.fin <= o.meta) return 'El fin de la temporada tiene que ser después del primer partido.';
  const tot = Math.round((eD(eLunes(o.fin || o.meta)) - eD(eLunes(o.ini))) / 6048e5) + 3;
  if (tot > 56) return 'El plan pasa de un año. Acorta las fechas (máximo 52 semanas).';
  return '';
}
// semanas del macrociclo: fase, mesociclo, descarga, factor de volumen y sesiones
function entGenera(o) {
  const t = entTipo(o), ini = eLunes(o.ini), mL = eLunes(o.meta), W = Math.round((eD(mL) - eD(ini)) / 6048e5);
  const temporada = t === 'eq' && o.fin && o.fin > o.meta, nivel = ENT_NIV[o.nivel] ? o.nivel : 'medio';
  const tw = temporada ? 0 : W >= 6 ? (t === 'res' || W >= 12 ? 2 : 1) : 1, prep = temporada ? W : W + 1 - tw;
  const w = { pot: [.4, .35, .25], eq: [.45, .35, .2], res: [.5, .3, .2] }[t];
  let g = 0, e = 0, p = prep;
  if (prep >= 3) { g = Math.max(1, Math.round(prep * w[0])); p = Math.max(1, Math.round(prep * w[2])); e = prep - g - p; if (e < 1) { e = 1; g = prep - e - p; } }
  else if (prep === 2) { e = 1; p = 1; }
  const F = [...Array(g).fill('G'), ...Array(e).fill('E'), ...Array(p).fill('P'), ...Array(tw).fill('T')];
  const finW = temporada || o.fin > o.meta ? Math.round((eD(eLunes(o.fin)) - eD(ini)) / 6048e5) : W;
  for (let i = F.length; i <= finW; i++) F.push('C');
  F.push('X', 'X');
  // mesociclos: 3 semanas de carga + 1 de descarga (2 + 1 en principiantes); en competición, bloques de 4 sin descarga
  const L = nivel === 'nuevo' ? 3 : 4, S = []; let meso = 0;
  for (let i = 0; i < F.length;) {
    const f = F[i]; let n = 0; while (F[i + n] === f) n++;
    for (let b = 0; b * L < n || (b === 0 && n === 0); b++) {
      const len = Math.min(L, n - b * L); meso++;
      const conDesc = ['G', 'E', 'P'].includes(f) && len >= 3 && !(f === 'P' && b * L + len === n && F[i + n] === 'T'), k = len - (conDesc ? 1 : 0);
      for (let j = 0; j < len; j++) {
        const desc = conDesc && j === len - 1, wf = desc ? .6 : ['C', 'X', 'T'].includes(f) || k === 1 ? 1 : .9 + .2 * j / (k - 1);
        S.push({ i: i + b * L + j, lunes: eMas(ini, 7 * (i + b * L + j)), f, meso, desc, wf });
      }
    }
    i += n;
  }
  const nf = ENT_NIV[nivel][2], md = Number.isInteger(+o.md) ? +o.md : 5;
  S.forEach(s => {
    const R = ENT_RES[t][s.f] || [5, 5, 5], ses = [], cnt = {};
    const add = (d, type) => {
      if (s.lunes <= o.meta && d > o.meta && !temporada) return;   // después de la competición principal ya no se entrena esa semana
      const n = cnt[type] = (cnt[type] ?? -1) + 1, Fz = ENT_FASES[s.f];
      if (d === o.meta) return ses.push({ d, type: 'Partido', min: t === 'eq' ? 90 : 60, rpe: 8, meta: 1 });
      if (temporada && s.f === 'C' && eDia(d) === md && d > o.meta) return ses.push({ d, type: 'Partido', min: 90, rpe: 8 });
      if (eMas(d, 1) === o.meta) return ses.push({ d, type: 'Técnica', min: 30, rpe: 3, act: 1 });
      let mt = { Resistencia: t === 'res' ? (n === 1 ? 1.5 : 1.1) : 1, Velocidad: .75, Pliometría: .6, Otro: .8 }[type] ?? 1;
      let rpe = type === 'Resistencia' ? R[Math.min(n, 2)] : Fz.rpe + ({ Técnica: -2, Otro: -1 }[type] ?? 0);
      if (s.f === 'X') rpe = 3;
      if (s.desc) rpe -= 1;
      if (temporada && s.f === 'C' && eDia(d) === (md + 6) % 7) { rpe = Math.min(rpe, 5); mt *= .7; }   // día antes del partido: corto y rápido, sin fatiga
      if (nivel === 'nuevo') rpe = Math.min(rpe, 7);
      ses.push({ d, type, min: r5(o.min * mt * Fz.vol * s.wf * nf), rpe: Math.max(2, Math.min(9, rpe)) });
    };
    if (s.f === 'X') ENT_DIAS[Math.min(+o.dias, 3)].forEach((x, j) => add(eMas(s.lunes, x), ['Otro', 'Resistencia', 'Otro'][j]));
    else if (temporada && s.f === 'C') {
      ENT_MD.slice(0, +o.dias).forEach(([off, ty]) => { const x = (md + off + 7) % 7; add(eMas(s.lunes, x), ty); });
      const pd = eMas(s.lunes, md); if (pd > o.meta && !ses.some(z => z.d === pd)) ses.push({ d: pd, type: 'Partido', min: 90, rpe: 8 });
      if (s.lunes === mL && !ses.some(z => z.d === o.meta)) ses.push({ d: o.meta, type: 'Partido', min: 90, rpe: 8, meta: 1 });
    } else {
      const ty = ENT_MICRO[t][s.f === 'T' ? 'P' : s.f], dd = ENT_DIAS[+o.dias] || ENT_DIAS[3];
      dd.forEach((x, j) => add(eMas(s.lunes, x), ty[j]));
      if (s.lunes === mL && !ses.some(z => z.d === o.meta)) ses.push({ d: o.meta, type: 'Partido', min: t === 'eq' ? 90 : 60, rpe: 8, meta: 1 });
    }
    // dos sesiones el mismo día no: gana el partido
    s.ses = ses.filter((z, i) => !ses.some((y, j) => j !== i && y.d === z.d && (y.type === 'Partido' && z.type !== 'Partido' || (y.type === z.type || z.type !== 'Partido') && j < i))).sort((x, y) => x.d < y.d ? -1 : 1);
    s.ua = s.ses.reduce((a, z) => a + z.min * z.rpe, 0); s.min = s.ses.reduce((a, z) => a + z.min, 0);
    s.rpe = s.ses.length ? s.ses.reduce((a, z) => a + z.rpe, 0) / s.ses.length : 0;
  });
  // fases seguidas para el calendario
  const fases = []; S.forEach(s => { const l = fases.at(-1); if (l?.f === s.f) { l.hasta = eMas(s.lunes, 6); l.n++; } else fases.push({ f: s.f, desde: s.lunes, hasta: eMas(s.lunes, 6), n: 1 }); });
  return { o: { ...o, nivel }, t, S, fases, fin: eMas(S.at(-1).lunes, 6), mesos: meso };
}

// --- a quién se aplica ---
function entParaOps() {
  const a = athlete(), O = a ? [['a:' + a.id, `Solo ${a.name}`]] : [];
  if (perf === 'coach' || esCoach()) { db.groups.forEach(g => O.push(['g:' + g.id, `Equipo ${g.name} (${db.athletes.filter(x => x.grp === g.id).length})`]));
    if (db.athletes.length > 1) O.push(['todos', `Todos los atletas (${db.athletes.filter(x => x.id !== selfId()).length})`]); }
  return O;
}
function entObjetivo(para) {
  if (para === 'todos') return db.athletes.filter(x => x.id !== selfId());
  if (para?.startsWith('g:')) return db.athletes.filter(x => x.grp === para.slice(2));
  const a = db.athletes.find(x => x.id === para?.slice(2)); return a ? [a] : [];
}
const entParaNom = para => para?.startsWith('g:') ? db.groups.find(g => g.id === para.slice(2))?.name ?? '' : '';
// el macrociclo guardado que cubre a este atleta en esta fecha
function entMacroDe(a, day) {
  const M = Object.values(entSt().macros).filter(m => m.ids && (m.para === 'a:' + a.id || m.para === 'g:' + a.grp || m.para === 'todos'));
  const P = { a: 0, g: 1, t: 2 }; M.sort((x, y) => P[x.para[0]] - P[y.para[0]]);
  for (const m of M) { const G = entGenCache(m); if (day >= G.S[0].lunes && day <= G.fin) return G; }
  return null;
}
const ENT_C = new Map();
function entGenCache(m) { const k = JSON.stringify(m.o); if (!ENT_C.has(k)) ENT_C.set(k, entGenera(m.o)); return ENT_C.get(k); }
// fase de un día: el macrociclo de este teléfono o, si no hay, el calendario de temporada
function entFaseDe(a, day) {
  const G = entMacroDe(a, day);
  if (G) { const s = G.S.find(x => day >= x.lunes && day <= eMas(x.lunes, 6)); return s && { f: s.f, desc: s.desc, meso: s.meso, sem: s.i + 1, tot: G.S.length, G }; }
  const E = db.events.filter(x => dayKey(x.date) <= day && dayKey(x.end ?? x.date) >= day), has = t => E.find(x => x.type === t);
  const desc = !!has('Semana de descarga'), pre = has('Pretemporada');
  const f = has('Puesta a punto') ? 'T' : has('Transición') ? 'X' : has('Periodo competitivo') ? 'C'
    : pre ? (/general/i.test(pre.name) ? 'G' : /precompet/i.test(pre.name) ? 'P' : 'E') : null;
  return f || desc ? { f: f || 'E', desc } : null;
}

// --- guardar en el planificador y el calendario ---
function entAplica(G) {
  const o = G.o, st = entSt(), prev = st.macros[o.para], A = entObjetivo(o.para), u = Date.now();
  if (!A.length) return 'No hay atletas para este plan.';
  // lo que puso el macrociclo anterior de este grupo (y nadie cambió después) se quita
  if (prev?.ids) {
    prev.ids.p.forEach(id => { const i = db.plans.findIndex(x => x.id === id); if (i >= 0 && db.plans[i].u <= prev.apl) { db.plans.splice(i, 1); db.deleted.push({ id, kind: 'plan', u }); } });
    prev.ids.e.forEach(id => { const i = db.events.findIndex(x => x.id === id); if (i >= 0 && db.events[i].u <= prev.apl) { db.events.splice(i, 1); db.deleted.push({ id, kind: 'event', u }); } });
  }
  const ses = G.S.flatMap(s => s.ses), choca = A.reduce((n, a) => n + ses.filter(z => db.plans.some(p => p.id === planId(z.d, a.id))).length, 0);
  const pisa = !choca || confirm(`Hay ${choca} días que ya tienen algo en el Planificador semanal.\n\nAceptar: los reemplaza el macrociclo.\nCancelar: se quedan como están y el macrociclo rellena el resto.`);
  const ids = { p: [], e: [] };
  A.forEach(a => ses.forEach(z => {
    const id = planId(z.d, a.id), i = db.plans.findIndex(x => x.id === id); if (i >= 0 && !pisa) return;
    const p = { id, u, athlete: a.id, date: new Date(z.d + 'T12:00').toISOString(), type: z.type, min: z.min, rpe: z.rpe };
    if (i >= 0) db.plans[i] = p; else db.plans.push(p);
    db.deleted = db.deleted.filter(x => x.id !== id); ids.p.push(id);
  }));
  const pre = entParaNom(o.para) ? entParaNom(o.para).slice(0, 14) + ' · ' : '', ev = (type, name, d0, d1) => {
    const e = { id: uid(), u, athlete: 'equipo', date: new Date(d0 + 'T12:00').toISOString(), end: new Date(d1 + 'T12:00').toISOString(), type, name: (pre + name).slice(0, 40) };
    db.events.push(e); ids.e.push(e.id); };
  G.fases.forEach(x => ev(ENT_FASES[x.f].ev, ENT_FASES[x.f].n, x.desde, x.hasta));
  G.S.filter(s => s.desc).forEach(s => ev('Semana de descarga', `Descarga · mesociclo ${s.meso}`, s.lunes, eMas(s.lunes, 6)));
  if (!db.events.some(x => x.type === 'Competición' && dayKey(x.date) === o.meta)) ev('Competición', o.metaNom || (G.t === 'eq' && o.fin ? 'Primer partido' : 'Competición principal'), o.meta, o.meta);
  st.macros[o.para] = { para: o.para, o, ids, apl: u }; entGuarda(st); ENT_C.clear();
  persist(); refresh();
  return '';
}
function entQuita(para) {
  const st = entSt(), m = st.macros[para]; if (!m) return;
  if (!confirm('¿Quitar este macrociclo? Se borran del Planificador y del Calendario las sesiones y fases que puso y que nadie cambió después.')) return;
  const u = Date.now();
  m.ids?.p.forEach(id => { const i = db.plans.findIndex(x => x.id === id); if (i >= 0 && db.plans[i].u <= m.apl) { db.plans.splice(i, 1); db.deleted.push({ id, kind: 'plan', u }); } });
  m.ids?.e.forEach(id => { const i = db.events.findIndex(x => x.id === id); if (i >= 0 && db.events[i].u <= m.apl) { db.events.splice(i, 1); db.deleted.push({ id, kind: 'event', u }); } });
  delete st.macros[para]; entGuarda(st); ENT_C.clear(); ENT.prev = null; ENT.f = null; persist(); refresh(); entDibuja();
}

// ---------- contenido de cada sesión, en palabras sencillas ----------
const ENT_EJ = {
  'Sentadilla goblet': 'Sostén una mancuerna o una pesa rusa pegada al pecho. Pies al ancho de los hombros, baja como si te sentaras en una silla hasta que los muslos queden paralelos al suelo, con la espalda recta y las rodillas hacia la punta de los pies. Sube empujando el suelo.',
  'Sentadilla': 'Barra apoyada en la parte alta de la espalda, pies al ancho de los hombros. Baja con el pecho alto y las rodillas siguiendo a la punta de los pies hasta que el muslo quede paralelo o un poco más abajo. Sube rápido sin redondear la espalda.',
  'Puente de glúteos': 'Boca arriba, rodillas dobladas y pies en el suelo. Sube la cadera apretando los glúteos hasta formar una línea de rodillas a hombros, aguanta 1 segundo arriba y baja despacio.',
  'Zancada hacia atrás': 'De pie, da un paso largo hacia atrás y baja hasta que la rodilla de atrás casi toque el suelo. La rodilla de delante queda encima del pie. Vuelve empujando con la pierna de delante.',
  'Zancada búlgara': 'El pie de atrás apoyado en un banco. Baja recto hasta que la rodilla de atrás casi toque el suelo y sube con la pierna de delante. Empieza sin peso y luego con mancuernas.',
  'Flexiones': 'Manos un poco más abiertas que los hombros y el cuerpo recto como una tabla. Baja el pecho casi hasta el suelo y empuja. Si no te salen, apoya las manos en un banco o las rodillas en el suelo.',
  'Remo con mancuerna': 'Una mano y una rodilla apoyadas en un banco, espalda recta. Tira de la mancuerna hacia la cadera llevando el codo hacia atrás y bájala despacio.',
  'Plancha': 'Apoyado en antebrazos y puntas de los pies, el cuerpo recto de cabeza a talones. Aprieta el abdomen y los glúteos; no dejes caer la cadera.',
  'Plancha lateral': 'De lado, apoyado en un antebrazo y en el borde del pie. Sube la cadera hasta que el cuerpo quede recto y aguanta.',
  'Peso muerto rumano': 'De pie con la barra o las mancuernas delante de los muslos. Lleva la cadera hacia atrás con las rodillas un poco dobladas y la espalda recta, bajando el peso pegado a las piernas hasta media tibia. Sube apretando los glúteos.',
  'Press de banca': 'Tumbado en el banco, pies en el suelo. Baja la barra hasta el pecho con los codos a unos 45° del cuerpo y empuja hacia arriba. Con cargas altas, siempre con alguien que te ayude.',
  'Dominadas': 'Cuelga de la barra con los brazos estirados y sube hasta pasar la barbilla por encima. Si aún no te salen, usa una banda elástica o haz remo invertido en una barra baja.',
  'Nórdico': 'De rodillas con los tobillos sujetos por un compañero o un mueble firme. Déjate caer hacia delante lo más despacio que puedas con el cuerpo recto y frena con las manos al final. Protege los isquiotibiales.',
  'Salto con mancuernas': 'Mancuernas ligeras en las manos. Baja a media sentadilla y salta lo más alto que puedas; aterriza suave con las rodillas dobladas y repite cuando estés estable.',
  'Cargada colgante': 'Barra a la altura de los muslos. Extiende rápido cadera, rodillas y tobillos, encoge los hombros y recibe la barra sobre los hombros en media sentadilla. Solo si ya conoces la técnica; si no, haz salto con mancuernas.',
  'Lanzamiento de balón medicinal': 'Con un balón de 3–5 kg, baja a media sentadilla y lánzalo hacia delante y arriba con todo el cuerpo, lo más lejos posible.',
  'Saltos a la comba': 'Saltitos pequeños y rápidos sobre las puntas de los pies, con los tobillos firmes y las rodillas casi rectas.',
  'Saltitos de tobillo': 'Saltos seguidos y pequeños usando casi solo los tobillos, tocando el suelo lo menos posible, como un muelle.',
  'Aterrizaje pegado': 'Salta desde un escalón bajo y aterriza con los dos pies a la vez, rodillas dobladas encima de la punta de los pies, y quédate quieto 2 segundos. Aprendes a frenar bien.',
  'Sentadilla con salto': 'Baja a media sentadilla y salta lo más alto que puedas. Aterriza suave, con las rodillas hacia fuera, nunca hacia dentro.',
  'Saltos al cajón': 'Salta con los dos pies a un cajón estable de altura media y aterriza suave arriba. Baja caminando, no saltando.',
  'Salto horizontal': 'Con los pies juntos, balancea los brazos y salta lo más lejos posible. Aterriza estable y aguanta 2 segundos.',
  'Saltos laterales a una pierna': 'Sobre una pierna, salta de lado a lado por encima de una línea y aterriza estable con la rodilla alineada con el pie.',
  'Drop jump': 'Déjate caer de un cajón de 30 cm y, al tocar el suelo, rebota hacia arriba lo más rápido y alto posible. Contacto corto, como si el suelo quemara. Mídelo con la app para ver tu RSI.',
  'Saltos de vallas bajas': 'Salta seguido por encima de 4–5 vallas o conos bajos con los dos pies, tocando el suelo lo menos posible.',
  'Salto a una pierna hacia delante': 'Sobre una pierna, salta hacia delante 3 veces seguidas y aterriza estable en el último.',
  'Skipping A': 'Carrera de pasos cortos subiendo la rodilla hasta la altura de la cadera, apoyando con la parte delantera del pie y moviendo los brazos.',
  'Talones al glúteo': 'Carrera suave llevando los talones hacia los glúteos de forma rápida.',
  'Aceleraciones progresivas': 'Empieza suave y ve subiendo la velocidad hasta casi el máximo al final de la distancia, relajado.',
  'Aceleraciones desde parado': 'Desde parado, con un pie adelantado, arranca lo más rápido que puedas con el cuerpo inclinado hacia delante y brazos potentes.',
  'Sprint lanzado': 'Toma impulso suave y corre los metros marcados a tu máxima velocidad, con la postura alta y relajada.',
  'Cambios de dirección 5-0-5': 'Corre fuerte 10 m, frena con pasos cortos, gira 180° tocando la línea y sal rápido otros 5 m. Alterna el pie de giro.',
  'Progresivos': 'Durante 20 segundos sube el ritmo hasta ir rápido pero sin tensión; luego camina o ve muy suave hasta recuperar.',
  'Copenhagen': 'De lado, con la pierna de arriba apoyada en un banco y el cuerpo recto. Sube la cadera y aguanta. Fortalece los aductores.',
  'Elevación de talones': 'De pie sobre un escalón, sube a puntas de pie lo más alto posible y baja despacio por debajo del escalón. A una pierna cuando sea fácil.',
  'Rotación externa con banda': 'Codo pegado al cuerpo y doblado a 90°. Gira el antebrazo hacia fuera contra la banda elástica y vuelve despacio. Cuida el hombro.',
  'Paseo del granjero': 'Camina 20–30 m con una mancuerna pesada en cada mano, el cuerpo erguido y pasos cortos.' };
// fotos de los ejercicios (hechas con Gemini): ejercicios/N.webp; las del calentamiento se reutilizan (calentamiento/N.webp)
const EJ_FOTO = { 'Sentadilla trasera': 'e1', 'Sentadilla': 'e1', 'Sentadilla goblet': 'e2', 'Peso muerto rumano': 'e3', 'Peso muerto rumano con mancuernas': 'e4',
  'Zancada búlgara': 'e5', 'Sentadilla búlgara con peso corporal': 'e5', 'Zancada hacia atrás': 'e6', 'Puente de glúteos': 'e7', 'Puente de glúteos a una pierna': 'e8',
  'Press de banca': 'e9', 'Press militar con mancuernas': 'e10', 'Dominadas': 'e11', 'Remo con mancuerna': 'e12', 'Remo invertido': 'e13', 'Flexiones': 'e14',
  'Copenhagen': 'e15', 'Elevación de talones': 'e16', 'Paseo del granjero': 'e18',
  'Trote suave': 'c1', 'Carrera continua': 'c1', 'Plancha': 'c7', 'Plancha lateral': 'c8', 'Nórdico': 'c9', 'Equilibrio a una pierna': 'c10',
  'Sentadilla con peso corporal': 'c11', 'Sentadilla con salto': 'c12', 'Saltos laterales a una pierna': 'c13', 'Aterrizaje pegado': 'c14',
  'Aceleraciones progresivas': 'c15', 'Progresivos': 'c15', 'Cambios de dirección 5-0-5': 'c17',
  'Sentadilla con salto con barra': 'e19', 'Salto con mancuernas': 'e20', 'Cargada colgante': 'e21', 'Lanzamiento de balón medicinal': 'e22',
  'Saltos al cajón': 'e23', 'Contraste: sentadilla + saltos al cajón': 'e23', 'Drop jump': 'e24', 'Saltos de vallas bajas': 'e25', 'Salto horizontal': 'e26',
  'Salto a una pierna hacia delante': 'e27', 'Saltos a la comba': 'e28', 'Saltitos de tobillo': 'e29', 'Saltos de activación': 'e29',
  'Skipping A': 'e30', 'Técnica de carrera': 'e30', 'Talones al glúteo': 'e31', 'Aceleraciones desde parado': 'e32', 'Sprint resistido en cuesta': 'e33',
  'Intervalos 15-15': 'e35', 'Intervalos 4 × 4': 'e36', 'Series de tolerancia': 'e36', 'Relevos de reacción': 'e37', 'Juego de persecución': 'e38',
  'Movilidad dinámica': 'e39', 'Activación de glúteos y tronco': 'e40', 'Movilidad de tobillo y cadera': 'e41', 'Trote y estiramientos suaves': 'e42',
  'Movilidad y respiración': 'e43', 'Rodillo de espuma': 'e44', 'Bicicleta o remo suave': 'e45',
  'Rotación externa con banda': 'e17', 'Sprint lanzado': 'e34', 'Repetición de sprints': 'e34', 'Series de producción': 'e34' };
const ejFotoSrc = ex => { const k = EJ_FOTO[ex]; return k ? `${k[0] === 'e' ? 'ejercicios' : 'calentamiento'}/${k.slice(1)}.webp` : ''; };
const ejFoto = (ex, cl = '') => { const s = ejFotoSrc(ex); return s ? `<img class="ejFoto${cl ? ' ' + cl : ''}" src="${s}" alt="${esc(typeof T === 'function' ? T(ex) : ex)}" width="800" height="600" loading="lazy" decoding="async">` : ''; };
const ENT_EXTRA = { futbol: ['Copenhagen', '2 × 6 por lado', 60], futsal: ['Copenhagen', '2 × 6 por lado', 60], ultimate: ['Copenhagen', '2 × 6 por lado', 60],
  baloncesto: ['Elevación de talones', '3 × 10 por pierna', 60], voleibol: ['Elevación de talones', '3 × 10 por pierna', 60], fondo: ['Elevación de talones', '3 × 12 por pierna', 60],
  triatlon: ['Elevación de talones', '3 × 12 por pierna', 60], natacion: ['Rotación externa con banda', '3 × 12 por brazo', 60], raqueta: ['Rotación externa con banda', '3 × 12 por brazo', 60],
  beisbol: ['Rotación externa con banda', '3 × 12 por brazo', 60], balonmano: ['Rotación externa con banda', '3 × 12 por brazo', 60], combate: ['Paseo del granjero', '3 × 30 m', 60], rugby: ['Paseo del granjero', '3 × 30 m', 60] };
const ENT_TEC = {
  futbol: 'Rondos de 4 contra 1 y juegos reducidos de 4 contra 4: pases a uno y dos toques, controles orientados y tiro a portería.',
  futsal: 'Rondos en espacio corto, pases a un toque, conducción con la planta y finalización.',
  baloncesto: 'Bote con las dos manos, tiro de media distancia y tiros libres, pases en movimiento y 2 contra 2.',
  voleibol: 'Recepción y colocación, saque y remate con la carrera de aproximación, en series cortas.',
  balonmano: 'Pases y recepciones en carrera, lanzamiento en apoyo y en suspensión, 1 contra 1 en ataque.',
  rugby: 'Pases en carrera, placaje con técnica segura (hombro, cabeza a un lado) y rucks a baja intensidad.',
  ultimate: 'Lanzamientos de revés y de derecha a distintas distancias, cortes y recepciones en carrera.',
  raqueta: 'Golpes de fondo cruzados, voleas y saque, con desplazamientos cortos entre golpes.',
  velocidad: 'Salidas, técnica de carrera y, si haces vallas, pasos de valla a ritmo.',
  saltos: 'Carrera de impulso con marcas, batida y ejercicios de la fase de vuelo, pocas repeticiones y de calidad.',
  lanzamiento: 'Gesto de lanzamiento por partes con implementos ligeros y después con el de competición.',
  fondo: 'Técnica de carrera: postura alta, pasos cortos y rápidos, brazos relajados; skipping y 4–6 progresivos de 80 m.',
  triatlon: 'Técnica de nado (respiración y brazada), transiciones y pedaleo suave con cadencia alta.',
  ciclismo: 'Cadencia alta (90–100 pedaladas por minuto) con poca resistencia, pedaleo a una pierna y manejo de la bici.',
  natacion: 'Ejercicios de técnica de tu estilo (respiración, agarre, patada) en series cortas a ritmo cómodo.',
  pesas: 'Técnica de los levantamientos con la barra sola o con poco peso, despacio y con buena postura.',
  combate: 'Técnica en sombra y con compañero: combinaciones de golpes o agarres a ritmo controlado.',
  gimnasia: 'Elementos básicos de tu aparato, posiciones de hueco y arco, y aterrizajes controlados.',
  beisbol: 'Mecánica de lanzamiento y de bateo a baja intensidad, recepción y lanzamientos cortos.',
  general: 'Técnica de los ejercicios básicos (sentadilla, bisagra de cadera, empuje y tracción) con poco peso, despacio y bien.' };
const ENT_MODO = { natacion: 'nadando', ciclismo: 'en bici', triatlon: 'nadando, en bici o corriendo', combate: 'saltando la comba o con el saco', pesas: 'en bici estática o caminando rápido' };

function entRpeTxt(r) {
  return r <= 2 ? 'Muy suave: casi no cuesta.' : r <= 4 ? 'Suave: puedes hablar sin problema.' : r <= 6 ? 'Moderado: puedes hablar con frases cortas.'
    : r <= 8 ? 'Duro: solo te salen unas palabras. En fuerza, te quedan 2–3 repeticiones antes de no poder más.' : r === 9 ? 'Muy duro: te queda 1 repetición o unos segundos.' : 'Máximo: no podrías hacer más.';
}
// una serie menos (o dos) cuando toca bajar: «4 × 5» → «3 × 5»
const entMenos = (x, k) => x.replace(/^(\d+) ×/, (_, n) => `${Math.max(1, +n - k)} ×`);

// sesión explicada: p = { type, min, rpe, rt? }, ctx = { f, desc } (fase si se conoce)
function entSesion(p, a, ctx, nivel) {
  const k = sportOf(a) || 'general', t = SPORTS[k]?.t || 'pot', f = ctx?.f, r = p.rpe || 5, nuevo = nivel === 'nuevo';
  const baja = ctx?.desc || f === 'T' || f === 'X' ? 1 : 0, modo = ENT_MODO[k] || 'corriendo';
  let n, obj, int = entRpeTxt(r), rows, nota = '';
  if (p.type === 'Fuerza') {
    if (nuevo) { n = 'Fuerza básica'; obj = 'Aprender los movimientos y hacer más fuertes los músculos y los tendones, con tu peso o con mancuernas.';
      rows = [['Sentadilla goblet', '3 × 10', 60], ['Puente de glúteos', '3 × 12', 60], ['Zancada hacia atrás', '2 × 8 por pierna', 60], ['Flexiones', '3 × 6–10', 60], ['Remo con mancuerna', '3 × 10 por brazo', 60], ['Plancha', '3 × 30 s', 60]];
      nota = 'Elige un peso con el que la última repetición cueste pero salga bien. Nunca llegues al fallo: si la técnica se rompe, para.'; }
    else if (f === 'G' || (!f && r <= 6)) { n = 'Fuerza general'; obj = 'Ganar músculo y fuerza en todo el cuerpo para aguantar el entrenamiento que viene.';
      rows = [['Sentadilla', '4 × 8 (≈70 % del 1RM)', 120], ['Peso muerto rumano', '3 × 8', 120], ['Zancada búlgara', '3 × 8 por pierna', 60], ['Press de banca', '3 × 8', 120], ['Dominadas', '3 × 6–8', 120], ['Nórdico', '2 × 5', 120], ['Plancha lateral', '2 × 30 s por lado', 60]];
      nota = 'Te deben quedar 2–3 repeticiones en reserva en cada serie.'; }
    else if (f === 'E' || (!f && r <= 8 && r > 6)) { n = 'Fuerza máxima'; obj = 'Subir la fuerza máxima: pocas repeticiones con mucho peso y descansos largos.';
      rows = [['Sentadilla', '4 × 4–5 (80–85 % del 1RM)', 180], ['Peso muerto rumano', '3 × 5', 120], ['Zancada búlgara', '3 × 6 por pierna', 120], ['Press de banca', '4 × 5', 180], ['Dominadas', '4 × 5', 120], ['Nórdico', '3 × 4', 120]];
      nota = 'Descansa de verdad entre series (2–3 min). Si la barra va muy lenta, baja un poco el peso.'; }
    else { n = 'Fuerza explosiva'; obj = 'Convertir la fuerza en potencia: mover cargas moderadas lo más rápido posible.';
      rows = [[nivel === 'avanzado' ? 'Cargada colgante' : 'Salto con mancuernas', nivel === 'avanzado' ? '4 × 3' : '4 × 4 (10–20 % de tu peso)', 120], ['Sentadilla', '3 × 3 rápida (70–75 % del 1RM)', 180], ['Lanzamiento de balón medicinal', '3 × 5', 60], ['Dominadas', '3 × 4', 120], ['Nórdico', '2 × 4', 120]];
      nota = 'Cada repetición, a máxima velocidad. Cuando notes que va más lenta, termina la serie.'; }
    if (ENT_EXTRA[k]) rows.push(ENT_EXTRA[k]);
    if (f === 'C' && !nuevo) { rows = rows.slice(0, 4); nota += ' En temporada: lejos del partido (3–4 días antes) y sin llegar cansado.'; }
  } else if (p.type === 'Pliometría') {
    const lvl = nuevo ? (f === 'G' || r <= 5 ? 0 : 1) : f === 'G' || (!f && r <= 5) ? 0 : f === 'E' || (!f && r <= 7) ? 1 : 2;
    [n, obj, rows] = [
      ['Saltos básicos', 'Aprender a saltar y, sobre todo, a aterrizar bien. Prepara tendones y tobillos.', [['Saltos a la comba', '3 × 30 s', 60], ['Saltitos de tobillo', '3 × 10', 60], ['Aterrizaje pegado', '3 × 5', 60], ['Sentadilla con salto', '3 × 5', 60]]],
      ['Saltos de potencia', 'Saltar más alto y más lejos con aterrizajes estables.', [['Saltos al cajón', '4 × 5', 120], ['Salto horizontal', '3 × 4', 120], ['Saltos laterales a una pierna', '3 × 5 por pierna', 60], ['Saltitos de tobillo', '2 × 10', 60]]],
      ['Saltos reactivos', 'Rebotar rápido del suelo, como en el deporte: poco tiempo de contacto y mucha altura.', [['Drop jump', '3 × 5 desde 30 cm', 120], ['Saltos de vallas bajas', '3 × 5', 120], ['Salto a una pierna hacia delante', '2 × 4 por pierna', 120]]]][lvl];
    nota = 'Pocos saltos y de calidad. Aterriza suave, con las rodillas encima de la punta de los pies (nunca hacia dentro). Si te cansas y aterrizas mal, para.';
  } else if (p.type === 'Velocidad') {
    if (t === 'res') { n = 'Cambios de ritmo'; obj = 'Mejorar la economía y la velocidad sin cansarte de más.'; rows = [['Progresivos', `6 × 20 s ${modo}`, 60]]; }
    else if (f === 'G' || (!f && r <= 5)) { n = 'Técnica de carrera y aceleraciones'; obj = 'Correr con buena técnica antes de ir al máximo.';
      rows = [['Skipping A', '3 × 15 m', 60], ['Talones al glúteo', '2 × 15 m', 60], ['Aceleraciones progresivas', '6 × 30 m al 80 %', 60]]; }
    else { n = 'Velocidad máxima'; obj = 'Arrancar y correr más rápido. La velocidad se entrena fresco y con descansos completos.';
      rows = [['Skipping A', '2 × 15 m', 60], ['Aceleraciones desde parado', `${f === 'T' ? 4 : 6} × 15 m ${nuevo ? 'al 90 %' : 'al máximo'}`, 120], ['Sprint lanzado', `3 × 20 m ${nuevo ? 'al 90 %' : 'al máximo'}`, 180]];
      if (['eq', 'pot'].includes(t) && ['futbol', 'futsal', 'baloncesto', 'balonmano', 'rugby', 'ultimate', 'raqueta', 'combate', 'voleibol'].includes(k)) rows.push(['Cambios de dirección 5-0-5', '4 por lado', 120]); }
    nota = 'Descansa caminando de vuelta (más o menos 1 minuto por cada 10 m). Si notas que vas más lento, deja la sesión ahí: cansado ya no se entrena velocidad.';
  } else if (p.type === 'Resistencia') {
    const m = Math.max(10, (p.min || 40) - 15);
    if (r <= 4) { n = 'Rodaje suave'; obj = 'Construir la base aeróbica: el corazón y los músculos aprenden a gastar mejor la energía.'; rows = [['Continuo suave', `${m} min ${modo}, sin parar`, 0]]; nota = 'Si no puedes hablar en frases completas, vas demasiado rápido.'; }
    else if (r <= 6) { n = 'Ritmo sostenido'; obj = 'Aguantar un ritmo exigente más tiempo sin cansarte.'; rows = [['Bloques a ritmo', `3 × 8 min ${modo} a ritmo cómodo-duro`, 120]]; nota = '2 min suaves entre bloques. Puedes hablar, pero con frases cortas.'; }
    else if (r <= 8) { [n, obj, rows] = t === 'eq' ? ['Intervalos 30-15', 'Repetir esfuerzos intensos y recuperar rápido, como en un partido.', [['30-15', '2 bloques de 6 min: 15 s rápido y 15 s caminando', 180]]]
        : ['Intervalos 4 × 4', 'Subir tu capacidad aeróbica máxima (VO₂máx).', [['Intervalos', `4 × 4 min fuerte ${modo}`, 180]]];
      nota = t === 'eq' ? '3 min suaves entre bloques. Ritmo alto pero que puedas mantener igual todo el bloque.' : '3 min suaves entre intervalos. Fuerte, pero el último debe salir igual que el primero.'; }
    else { n = 'Repeticiones cortas'; obj = 'Tolerar esfuerzos muy intensos.'; rows = [['Repeticiones', `2 series de 8 × (30 s muy rápido y 30 s suave) ${modo}`, 240]]; nota = '4 min suaves entre series.'; }
  } else if (p.type === 'Técnica') {
    n = p.rpe <= 3 && p.min <= 30 ? 'Activación' : `Técnica de ${(SPORTS[k]?.n || 'tu deporte').toLowerCase()}`;
    obj = n === 'Activación' ? 'Mañana compites: movimientos cortos y rápidos para llegar despierto, sin cansarte.' : 'Repetir los gestos de tu deporte bien hechos. La técnica se aprende fresco.';
    rows = [['Gestos de tu deporte', ENT_TEC[k], 0]].concat(t === 'eq' && n !== 'Activación' ? [['Juego reducido', '4 × 4 min con 2 min de pausa', 120]] : []);
    nota = 'Mejor bien que rápido. Cuando la técnica se ensucie por cansancio, descansa.';
  } else if (p.type === 'Partido') {
    n = t === 'eq' ? 'Partido' : 'Competición'; obj = 'Hoy compites. Todo lo entrenado es para este momento.'; int = 'Máximo: das lo mejor de ti.';
    rows = [['Activación', '15–20 min: trote, movilidad, 3–4 aceleraciones y gestos de tu deporte', 0], ['Competir', 'Bebe agua en las pausas.', 0], ['Después', '10 min suaves, agua y una comida con carbohidratos y proteína en las 2 horas siguientes.', 0]];
    nota = 'Al terminar, anota el RPE del partido o la competición: también es carga.';
  } else if (p.type === 'Descanso') {
    n = 'Descanso'; obj = 'Descansar también es entrenar: el cuerpo se adapta y se hace más fuerte mientras descansa.'; int = 'Nada intenso.'; rows = []; nota = '';
  } else {
    n = f === 'X' ? 'Descanso activo' : 'Juego u otro deporte'; obj = 'Moverte sin presión: recuperar el cuerpo y la cabeza.';
    rows = [['Algo que te guste', `${p.min || 30} min a ritmo cómodo: nadar, bici, caminar o jugar con amigos`, 0]]; nota = '';
  }
  if (baja && rows.length && !['Partido', 'Resistencia', 'Técnica', 'Otro'].includes(p.type)) rows = rows.map(([e, d, s]) => [e, entMenos(d, f === 'T' ? 2 : 1), s]);
  const pre = !baja || ['Partido', 'Descanso', 'Otro'].includes(p.type) ? '' : ctx?.desc ? (['Resistencia', 'Técnica'].includes(p.type) ? 'Semana de descarga: un poco menos de tiempo, misma calidad.' : 'Semana de descarga: una serie menos en cada ejercicio, misma técnica.')
    : f === 'T' ? (['Resistencia', 'Técnica'].includes(p.type) ? 'Puesta a punto: la mitad de tiempo, la misma intensidad.' : 'Puesta a punto: la mitad de series, la misma intensidad.') : '';
  return { n, obj, int, rows, nota, pre, warm: !['Descanso', 'Otro', 'Partido'].includes(p.type) };
}

// ---------- pantalla ----------
function entShow() { if (mode !== 'entreno') return; entDibuja(); }
const ENT_TABS = { hoy: ['Hoy', 'inicio', 'Qué toca hoy, cómo hacerlo y por qué'], clase: ['Clase', 'pesa', 'Una sesión completa, ejercicio por ejercicio'],
  plan: ['Plan', 'cal', 'La temporada planificada por fases'], aprende: ['Aprende', 'brujula', 'Lo que sabe un entrenador profesional'] };
function entDibuja() {
  const c = $('#entApp'); if (!c || mode !== 'entreno') return;
  const K = Object.keys(ENT_TABS); if (!K.includes(ENT.v)) ENT.v = 'hoy';
  const i = K.indexOf(ENT.v), i0 = K.indexOf(ENT.antes ?? ENT.v), nueva = ENT.antes !== ENT.v; ENT.antes = ENT.v;
  const b = v => `<button data-ev="${v}" class="${ENT.v === v ? 'on' : ''}"><svg class="ic"><use href="#i-${ENT_TABS[v][1]}"/></svg><span>${ENT_TABS[v][0]}</span></button>`;
  // pulso que late en la cabecera: una línea de electrocardiograma
  const ecg = '0,20 30,20 38,20 44,8 50,32 56,4 62,26 68,20 100,20 130,20 138,20 144,8 150,32 156,4 162,26 168,20 200,20';
  c.innerHTML = `<div class="entHero"><div class="entAura" aria-hidden="true"><i></i><i></i><i></i></div>`
    + `<div class="entMarca" aria-hidden="true"><span class="entAnillo"></span><svg class="ic"><use href="#i-brujula"/></svg></div>`
    + `<div class="entTit"><small>Tu entrenador personal</small><h2>${ENT_TABS[ENT.v][0] === 'Hoy' ? 'Entrenador' : esc(ENT_TABS[ENT.v][0])}</h2><p>${esc(ENT_TABS[ENT.v][2])}</p></div>`
    + `<svg class="entEcg" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="${ecg}"/></svg></div>`
    + `<nav class="seg entSeg" style="--n:${K.length};--i:${i0}"><span class="entInd" aria-hidden="true"></span>${K.map(b).join('')}</nav>`
    + `<div class="entCuerpo${nueva ? ' entEntra' : ''}">${ENT.v === 'plan' ? entPlanHtml() : ENT.v === 'aprende' ? entAprendeHtml() : ENT.v === 'clase' ? clHtml() : entHoyHtml()}</div>`;
  const nav = c.querySelector('.entSeg'); if (i0 !== i) requestAnimationFrame(() => requestAnimationFrame(() => nav.style.setProperty('--i', i)));
  entEnlaza(c); if (ENT.v === 'clase') clEnlaza(c);
}
const entIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const entChip = f => `<span class="entChip" style="--fc:${ENT_FASES[f].c}">${esc(ENT_FASES[f].n)}</span>`;

function entHoyHtml() {
  const a = athlete(); if (!a) return '';
  const td = dayKey(Date.now()), st = entSt(), nivel = st.nivel, ctx = entFaseDe(a, td), sp = SPORTS[sportOf(a)];
  const p = db.plans.find(x => x.id === planId(td, a.id)), done = db.sessions.some(x => x.athlete === a.id && dayKey(x.date) === td);
  const yo = perf === 'atleta' || a.id === selfId(), quien = yo ? 'tú' : a.name;
  let h = `<div class="entCab"><div><small>${esc(eFecha(td, { weekday: 'long', day: 'numeric', month: 'long' }))}</small><h2>${yo ? 'Tu entrenamiento de hoy' : `Hoy de ${esc(a.name)}`}</h2></div>`
    + `<label class="entNiv">Nivel<select id="entNivel">${Object.entries(ENT_NIV).map(([k, [n]]) => `<option value="${k}"${k === nivel ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  if (!sp) h += `<p class="entAviso">${entIco('alerta', 'aw')}Elige ${yo ? 'tu deporte' : 'su deporte'} para que los ejercicios se adapten. <button data-edep class="entMini">Elegir deporte</button></p>`;
  if (ctx) h += `<div class="entFase" style="--fc:${ENT_FASES[ctx.f].c}"><p>${entChip(ctx.f)}${ctx.desc ? '<span class="entChip" style="--fc:#8fa39a">Semana de descarga</span>' : ''}${ctx.sem ? `<small>Semana ${ctx.sem} de ${ctx.tot} · mesociclo ${ctx.meso}</small>` : ''}</p><p><b>${esc(ENT_FASES[ctx.f].que)}.</b> ${esc(ENT_FASES[ctx.f].por)}</p>${ctx.desc ? `<p class="mut">${ENT_DESC}</p>` : ''}</div>`;
  // cómo llega hoy
  const rd = readiness(a.id), hay = rd.why.length > 0;
  const est = !hay ? null : rd.lv === 0 ? ['r', 'Hoy llegas bastante por debajo de lo normal.', 'Haz la versión suave: calentamiento, técnica y 20–30 min tranquilos. Nada al máximo. Si te duele algo, no lo entrenes y consulta a un profesional.']
    : rd.lv === 1 ? ['y', 'Hoy llegas un poco por debajo de lo normal.', 'Baja un poco: una serie menos en cada ejercicio y el esfuerzo 1–2 puntos menos.']
    : ['g', 'Hoy llegas bien.', 'Entrena como está planificado.'];
  h += `<div class="entEst">${est ? `<p><i class="dot ${est[0]}" aria-hidden="true"></i><b>${est[1]}</b> ${est[2]}</p><p class="mut">${rd.why.map(([, t]) => esc(t)).join(' · ')}</p>`
    : `<p>${entIco('corazon')}<b>¿Cómo ${yo ? 'llegas' : 'llega'} hoy?</b> Con el bienestar de 1 minuto o un CMJ, el entrenador ajusta la sesión a ${yo ? 'tu' : 'su'} estado.</p>`}
    <div class="vBtns izq"><button data-eir="bienestar">Registrar el bienestar</button><button data-eir="cmj">Medir un CMJ</button></div></div>`;
  if (!p) {
    const enMacro = ctx?.G || Object.keys(st.macros).length;
    h += `<div class="entSes"><h3>${entIco('luna')}${enMacro ? 'Hoy no hay sesión: descanso' : 'Hoy no hay nada planificado'}</h3>`
      + (enMacro ? `<p>${entSesion({ type: 'Descanso' }, a, ctx, nivel).obj} Duerme bien, come variado y bebe agua. Un paseo o movilidad suave también valen.</p>`
        : coach() && perf === 'atleta' ? '<p>Tu entrenador todavía no ha planificado este día. Mientras tanto puedes hacer el calentamiento preventivo o descansar.</p>'
        : `<p>Arma el plan de la temporada y cada día ${yo ? 'te diré' : 'verás'} qué toca, cómo hacerlo y por qué.</p><div class="vBtns izq"><button class="mark set" data-ev="plan">${perf === 'coach' || esCoach() ? 'Armar el macrociclo' : 'Crear mi plan'}</button></div>`) + '</div>';
  } else {
    const S = entSesion(p, a, ctx, nivel), rt = p.rt && db.routines.find(r => r.id === p.rt);
    const rows = rt ? rt.rows.map(([ex, s, r, pc]) => [ex, `${s} × ${r}${pc ? ` al ${pc} % del 1RM` : ''}`, 120]) : S.rows;
    h += `<div class="entSes"><p class="entTipo">${esc(p.type === 'Partido' ? S.n : p.type)}${done ? ` <span class="entOk">${entIco('ok')}Hecha</span>` : ''}</p><h3>${esc(rt ? rt.name : S.n)}</h3>`
      + `<p><b>Para qué:</b> ${esc(S.obj)}</p>`
      + (p.type !== 'Descanso' ? `<div class="entDatos"><span><small>Duración</small><b>${p.min ? `${p.min} min` : '—'}</b></span><span><small>Esfuerzo</small><b>${p.rpe ? `${p.rpe}/10` : '—'}</b></span></div><p class="mut">${esc(S.int)}</p>` : '')
      + (S.warm ? `<details class="entPaso"><summary><b>1. Calentamiento</b><small>10–15 min</small></summary><p>Trote suave, movilidad de cadera y tobillos, y 3–4 aceleraciones progresivas. El calentamiento preventivo (FIFA 11+) reduce las lesiones si lo haces 2 o más veces por semana.</p><button class="entMini" data-eir="calent">Abrir el calentamiento preventivo</button></details>` : '')
      + rows.map(([ex, d, s], i) => `<details class="entPaso"${st.nivel === 'nuevo' && i === 0 ? ' open' : ''}><summary><b>${S.warm ? i + 2 : i + 1}. ${esc(ex)}</b><small><span>${esc(d)}</span>${s ? `<span> · descanso ${s >= 120 ? s / 60 + ' min' : s + ' s'}</span>` : ''}</small></summary>${ejFoto(ex)}<p>${esc(ENT_EJ[ex] || (rt ? 'Ejercicio de la rutina de tu entrenador.' : d))}</p></details>`).join('')
      + (S.warm ? `<details class="entPaso"><summary><b>${rows.length + 2}. Vuelta a la calma</b><small>5–10 min</small></summary><p>Trote o pedaleo muy suave y estiramientos suaves de lo que más trabajaste. Bebe agua.</p></details>` : '')
      + (S.nota || S.pre ? `<p class="entNota">${entIco('nota')}${S.pre ? `<b>${esc(S.pre)}</b> ` : ''}${esc(S.nota)}</p>` : '')
      + (p.type !== 'Descanso' && !done ? `<div class="vBtns izq"><button class="mark set" data-egs>${entIco('play')}Empezar la sesión guiada</button><button data-eclase>${entIco('pesa')}Ver la clase completa de hoy</button></div>` : '')
      + '</div>';
  }
  // esta semana
  const L = eLunes(td), wk = [...Array(7).keys()].map(i => eMas(L, i));
  h += `<h3 class="entH3">${yo ? 'Tu semana' : 'Su semana'}</h3><div class="entSem">` + wk.map((d, i) => {
    const q = db.plans.find(x => x.id === planId(d, a.id)), hecho = db.sessions.some(x => x.athlete === a.id && dayKey(x.date) === d);
    return `<div class="${d === td ? 'hoy' : ''}${q ? '' : ' libre'}"><small>${DSEM3[i]} ${+d.slice(8)}</small><b>${q ? esc(q.type === 'Partido' ? (SPORTS[sportOf(a)]?.t === 'eq' ? 'Partido' : 'Competición') : q.type) : 'Descanso'}</b>${q && q.type !== 'Descanso' ? `<small>${q.min} min · ${q.rpe}/10</small>` : ''}${hecho ? entIco('ok', 'ag') : ''}</div>`; }).join('') + '</div>';
  return h;
}

function entForm() {
  const a = athlete(), st = entSt(), ops = entParaOps(), para = ENT.f?.para ?? (ops.find(([k]) => st.macros[k])?.[0] || ops[0]?.[0]);
  const m = st.macros[para]?.o, g = para?.startsWith('g:') && db.groups.find(x => x.id === para.slice(2));
  const sport = ENT.f?.sport ?? m?.sport ?? (g?.sport || sportOf(a) || 'general');
  const td = dayKey(Date.now()), lunesSig = eMas(eLunes(td), 7);
  const comp = db.events.filter(x => x.type === 'Competición' && dayKey(x.date) > eMas(td, 14)).sort((x, y) => x.date < y.date ? -1 : 1)[0];
  return { para, sport, nivel: m?.nivel ?? st.nivel, ini: m?.ini ?? lunesSig, meta: m?.meta ?? (comp ? dayKey(comp.date) : eMas(lunesSig, 16 * 7 - 2)), metaNom: m?.metaNom ?? comp?.name ?? '',
    fin: m?.fin ?? '', dias: m?.dias ?? 3, md: m?.md ?? 5, min: m?.min ?? 60, ...ENT.f };
}
function entPlanHtml() {
  const a = athlete(); if (!a) return '';
  const st = entSt(), conCoach = perf === 'atleta' && coach(), esC = perf === 'coach' || esCoach();
  if (conCoach && !Object.keys(st.macros).length) return entPlanAtleta(a);
  const f = entForm(), t = SPORTS[f.sport]?.t || 'pot', guardado = st.macros[f.para];
  const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  let h = `<div class="entCab"><div><small>${esC ? 'Periodización por deporte' : 'Tu plan de la temporada'}</small><h2>${esC ? 'Macrociclo' : 'Crear mi plan'}</h2></div></div>`
    + `<p class="mut">${esC ? 'Elige el deporte, las fechas y cuántos días entrenan. Ímpetu reparte la temporada en fases, mesociclos y semanas con su carga, y lo pasa al Planificador semanal y al Calendario de temporada.'
      : 'Responde 6 preguntas. Ímpetu reparte tu temporada en fases y cada día te dice qué toca, cómo hacerlo y por qué.'}</p>`;
  h += `<div class="entForm">`
    + (esC && entParaOps().length > 1 ? `<label>Para${sel('entPara', entParaOps(), f.para)}</label>` : '')
    + `<label>Deporte${sel('entDep', Object.entries(SPORTS).map(([k, x]) => [k, x.n]), f.sport)}</label>`
    + `<label>Nivel${sel('entNiv', Object.entries(ENT_NIV).map(([k, [n, d]]) => [k, `${n}: ${d}`]), f.nivel)}</label>`
    + `<label>Empieza el<input type="date" id="entIni" value="${f.ini}"></label>`
    + `<label>${t === 'eq' ? 'Primer partido de la temporada' : 'Competición más importante'}<input type="date" id="entMeta" value="${f.meta}"></label>`
    + `<label>Nombre (opcional)<input id="entMetaN" maxlength="30" value="${esc(f.metaNom)}" placeholder="ej. Torneo regional"></label>`
    + (t === 'eq' ? `<label>Fin de la temporada (opcional)<input type="date" id="entFin" value="${f.fin}"></label><label>Día de partido habitual${sel('entMd', DSEM.map((d, i) => [i, d]), f.md)}</label>` : '')
    + `<label>Días de entrenamiento por semana${sel('entDias', [2, 3, 4, 5, 6].map(n => [n, String(n)]), f.dias)}</label>`
    + `<label>Minutos por sesión${sel('entMin', [30, 45, 60, 75, 90, 120].map(n => [n, `${n} min`]), f.min)}</label>`
    + `</div><div class="vBtns izq"><button class="mark set" id="entVer">Ver el plan</button>${guardado ? '<button id="entQuitar">Quitar el macrociclo</button>' : ''}</div>`;
  if (ENT.msg) h += `<p class="entMsg">${ENT.msg}</p>`;
  const G = ENT.prev || (guardado && entGenCache(guardado));
  if (G) h += entVista(G, !ENT.prev && !!guardado);
  return h;
}
// atleta con entrenador: su plan viene del entrenador; se le explica lo que hay en las próximas semanas
function entPlanAtleta(a) {
  const td = eLunes(dayKey(Date.now())), W = [...Array(8).keys()].map(i => { const l = eMas(td, 7 * i), P = db.plans.filter(p => p.athlete === a.id && dayKey(p.date) >= l && dayKey(p.date) <= eMas(l, 6) && p.type !== 'Descanso');
    return { l, n: P.length, ua: P.reduce((s, p) => s + p.min * p.rpe, 0), tipos: [...new Set(P.map(p => p.type))] }; });
  const mx = Math.max(1, ...W.map(w => w.ua));
  return `<div class="entCab"><div><small>Tu plan</small><h2>Lo planifica tu entrenador</h2></div></div><p class="mut">Tu entrenador arma tu temporada y aquí la ves explicada. Cada día, en «Hoy», tienes la sesión paso a paso.</p>`
    + `<h3 class="entH3">Próximas 8 semanas</h3><div class="entBarras">${W.map(w => `<div><span style="height:${Math.round(w.ua / mx * 100)}%"></span><small>${esc(eFecha(w.l))}</small><b>${w.n}</b></div>`).join('')}</div>`
    + `<p class="mut">Cada barra es la carga de la semana (minutos × esfuerzo) y el número, las sesiones. Que unas semanas sean más bajas es a propósito: así el cuerpo asimila el trabajo.</p>`
    + (W.every(w => !w.n) ? '<p>Todavía no hay sesiones planificadas.</p>' : '');
}
function entVista(G, aplicado) {
  const o = G.o, n = G.S.length, mx = Math.max(...G.S.map(s => s.ua), 1), Wd = 12, X0 = 26, H = 110, top = 18;
  let svg = `<svg class="entGraf" viewBox="0 0 ${X0 + n * Wd + 6} ${top + H + 34}" role="img" aria-label="Carga semanal del macrociclo">`;
  G.fases.forEach(x => { const i0 = G.S.findIndex(s => s.lunes === x.desde); svg += `<rect x="${X0 + i0 * Wd}" y="0" width="${x.n * Wd}" height="12" rx="3" fill="${ENT_FASES[x.f].c}" opacity=".85"/>`
    + (x.n >= 3 ? `<text x="${X0 + i0 * Wd + 3}" y="9" font-size="8" fill="#06231a">${x.f === 'T' ? 'P. a punto' : x.f === 'G' ? 'General' : x.f === 'E' ? 'Específica' : x.f === 'P' ? 'Precomp.' : x.f === 'C' ? 'Competitiva' : 'Transición'}</text>` : ''); });
  [0, .5, 1].forEach(v => svg += `<line x1="${X0}" x2="${X0 + n * Wd}" y1="${top + H - v * H}" y2="${top + H - v * H}" stroke="var(--line)" stroke-width=".5"/><text x="${X0 - 3}" y="${top + H - v * H + 3}" font-size="7" text-anchor="end" fill="var(--mut)">${Math.round(mx * v)}</text>`);
  let mes = '';
  G.S.forEach((s, i) => { const h = s.ua / mx * H, x = X0 + i * Wd;
    svg += `<rect x="${x + 1.5}" y="${top + H - h}" width="${Wd - 3}" height="${h}" rx="2" fill="${ENT_FASES[s.f].c}" opacity="${s.desc ? .45 : .95}"><title>${esc(eFecha(s.lunes))}: ${Math.round(s.ua)} UA</title></rect>`;
    const ms = eFecha(s.lunes, { month: 'short' }); if (ms !== mes) { mes = ms; svg += `<text x="${x + 1}" y="${top + H + 11}" font-size="7.5" fill="var(--mut)">${esc(ms)}</text>`; }
    if (s.ses.some(z => z.meta)) svg += `<path d="M${x + Wd / 2} ${top + H + 15} l0 14 M${x + Wd / 2} ${top + H + 15} l7 3 l-7 3" stroke="var(--tx)" stroke-width="1.2" fill="var(--tx)"/>`; });
  const pts = G.S.map((s, i) => `${X0 + i * Wd + Wd / 2},${top + H - s.rpe / 10 * H}`).join(' ');
  svg += `<polyline points="${pts}" fill="none" stroke="var(--tx)" stroke-width="1.2" stroke-dasharray="3 2" opacity=".8"/></svg>`;
  const totS = G.S.reduce((x, s) => x + s.ses.filter(z => z.type !== 'Partido').length, 0), pico = G.S.reduce((x, s) => s.ua > x.ua ? s : x);
  let h = `<div class="entVista"><h3 class="entH3">${aplicado ? 'Macrociclo aplicado' : 'Vista previa'}</h3>`
    + `<div class="entDatos"><span><small>Semanas</small><b>${n}</b></span><span><small>Mesociclos</small><b>${G.mesos}</b></span><span><small>Sesiones</small><b>${totS}</b></span><span><small>Semana más cargada</small><b>${Math.round(pico.ua)} UA</b></span></div>`
    + `<div class="entGrafBox">${svg}</div><p class="mut entLey"><span><i style="background:var(--mut)"></i>Barras: carga de la semana (minutos × RPE). Más claras: semanas de descarga.</span><span><i class="lin"></i>Línea: intensidad media (RPE).</span><span>${entIco('bandera')}<b>${esc(o.metaNom || (G.t === 'eq' && o.fin ? 'Primer partido' : 'Competición principal'))}</b>, ${esc(eFecha(o.meta))}</span></p>`;
  h += '<h3 class="entH3">Fases</h3><div class="entFases">' + G.fases.map(x => {
    const S = G.S.filter(s => s.f === x.f && s.lunes >= x.desde && s.lunes <= x.hasta), w0 = S.find(s => !s.desc) || S[0], ms = [...new Set(S.map(s => s.meso))], nd = S.filter(s => s.desc).length;
    return `<details class="entFase" style="--fc:${ENT_FASES[x.f].c}"><summary>${entChip(x.f)}<small>${esc(eFecha(x.desde))} – ${esc(eFecha(x.hasta))} · ${x.n} ${x.n === 1 ? 'semana' : 'semanas'}</small></summary>`
      + `<p><b>${esc(ENT_FASES[x.f].que)}.</b> ${esc(ENT_FASES[x.f].por)}</p>`
      + (ms.length > 1 || nd ? `<p class="mut">${ms.length} ${ms.length === 1 ? 'mesociclo' : 'mesociclos'}${nd ? `, ${nd} ${nd === 1 ? 'semana' : 'semanas'} de descarga` : ''}.</p>` : '')
      + `<p class="mut" style="margin-bottom:4px">Semana tipo (microciclo):</p><div class="entSem">${[...Array(7).keys()].map(i => { const z = w0.ses.find(y => eDia(y.d) === i);
        return `<div class="${z ? '' : 'libre'}"><small>${DSEM3[i]}</small><b>${z ? esc(z.type === 'Partido' ? (G.t === 'eq' ? 'Partido' : 'Competición') : z.type) : 'Descanso'}</b>${z ? `<small>${z.min} min · ${z.rpe}/10</small>` : ''}</div>`; }).join('')}</div></details>`;
  }).join('') + '</div>';
  const A = entObjetivo(o.para);
  h += `<div class="vBtns izq"><button class="mark set" id="entApl">${aplicado ? 'Volver a aplicar' : A.length > 1 ? `Aplicar a ${A.length} atletas` : 'Aplicar el plan'}</button>${aplicado ? '<button id="entPlanif">Ver el Planificador semanal</button>' : ''}</div>`
    + '<p class="mut">Aplicar pone cada sesión en el Planificador semanal (le llega a la app de cada atleta unido al equipo) y las fases en el Calendario de temporada. Después puedes cambiar cualquier día a mano.</p></div>';
  return h;
}

const ENT_LECC = [
  ['¿Qué es periodizar?', 'Es ordenar el entrenamiento en el tiempo para llegar en tu mejor forma al momento importante. No se entrena igual todo el año: primero se construye la base, luego se lleva a lo que pide tu deporte, se afina y se compite. Después se descansa y se empieza otro ciclo.'],
  ['Macrociclo, mesociclo y microciclo', 'El macrociclo es la temporada entera (o el camino hasta una competición). Se divide en mesociclos de 3–4 semanas con un objetivo cada uno, y cada mesociclo en microciclos: las semanas, con sus sesiones día a día.'],
  ['El esfuerzo: la escala RPE de 0 a 10', 'RPE es lo duro que sientes una sesión o una serie. 1–2: muy suave. 3–4: suave, hablas sin problema. 5–6: moderado, hablas con frases cortas. 7–8: duro, solo unas palabras; en fuerza te quedan 2–3 repeticiones. 9: muy duro. 10: el máximo. Al terminar cada sesión, Ímpetu te pregunta el RPE.'],
  ['La carga de entrenamiento', 'Carga = minutos × RPE de la sesión (Foster). Una hora a RPE 6 son 360 unidades. Sumando la semana sabes cuánto entrenaste de verdad y puedes compararlo con lo planificado.'],
  ['Por qué hay semanas de descarga', 'El cuerpo no mejora mientras entrena, sino mientras se recupera. Cada 3–4 semanas se baja el volumen para asimilar el trabajo. Saltarse las descargas acumula cansancio y aumenta el riesgo de lesión.'],
  ['Subir poco a poco', 'Los saltos bruscos de carga de una semana a otra se asocian a más lesiones. Ímpetu sube la carga de forma gradual y te avisa cuando la carga de los últimos 7 días es mucho mayor que la de las 4 semanas anteriores.'],
  ['Dormir y comer', 'Dormir 7–9 horas (más si eres adolescente) y comer suficiente, con carbohidratos alrededor del entrenamiento y proteína en cada comida, es parte del plan. Sin eso, el entrenamiento rinde menos.'],
  ['Cuándo parar', 'Para si sientes un dolor agudo o que va a más, mareo, falta de aire fuera de lo normal o dolor en el pecho, y consulta a un profesional de la salud. Las molestias musculares de los días siguientes son normales; el dolor en una articulación no lo es.'],
  ['Cómo arma Ímpetu el macrociclo', 'Divide el tiempo hasta tu competición en preparación general, específica y precompetitiva (más larga la general en deportes de resistencia), con mesociclos de 3 semanas de carga y 1 de descarga (2 + 1 en principiantes). Antes de la competición importante baja el volumen a la mitad manteniendo la intensidad (puesta a punto, Bosquet 2007). En deportes de equipo, la semana de temporada se organiza alrededor del partido: fuerza 4 días antes, lo más intenso 3 días antes y activación corta el día anterior. Es una propuesta de partida: el entrenador la ajusta.']];
function entAprendeHtml() {
  return `<div class="entCab"><div><small>Para entender tu entrenamiento</small><h2>Aprende</h2></div></div>` + ENT_LECC.map(([t, p], i) => `<details class="entPaso"${i ? '' : ' open'}><summary><b>${esc(t)}</b></summary><p>${esc(p)}</p></details>`).join('')
    + '<p class="mut">Ímpetu orienta y no sustituye a un entrenador ni a un profesional de la salud.</p>';
}

// ---------- acciones ----------
function entLee() {
  const v = id => $('#' + id)?.value;
  return { para: v('entPara') ?? entForm().para, sport: v('entDep'), nivel: v('entNiv'), ini: v('entIni'), meta: v('entMeta'), metaNom: (v('entMetaN') || '').trim().slice(0, 30),
    fin: v('entFin') || '', dias: +v('entDias'), md: v('entMd') != null ? +v('entMd') : 5, min: +v('entMin') };
}
function entEnlaza(c) {
  const on = (s, f) => c.querySelectorAll(s).forEach(b => b.onclick = f);
  on('[data-ev]', e => { ENT.v = e.currentTarget.dataset.ev; ENT.msg = ''; entDibuja(); scrollTo({ top: 0 }); });
  $('#entNivel')?.addEventListener('change', e => { const s = entSt(); s.nivel = e.target.value; entGuarda(s); entDibuja(); });
  on('[data-edep]', () => typeof editSport === 'function' && editSport(athlete()).then(() => entDibuja()));
  on('[data-eir]', e => { const k = e.currentTarget.dataset.eir;
    if (k === 'cmj') return VACIO_ACC.cmj();
    const t = TOOLS.find(x => x.t.startsWith(k === 'calent' ? 'Calentamiento preventivo' : 'Bienestar diario')); vIr('tools'); if (t) toolOpen(t); });
  on('[data-egs]', () => entGuiada(athlete()));
  on('[data-eclase]', () => { ENT.v = 'clase'; ENT.msg = ''; if (typeof clArmaAuto === 'function') clArmaAuto(); entDibuja(); scrollTo({ top: 0 }); });
  // plan
  c.querySelectorAll('.entForm:not(.clForm) select, .entForm:not(.clForm) input').forEach(x => x.onchange = () => { ENT.f = entLee(); ENT.prev = null; ENT.msg = '';
    if (x.id === 'entPara') { ENT.f = { para: ENT.f.para }; }
    entDibuja(); });
  on('#entVer', () => { const o = entLee(), err = entValida(o); ENT.f = o; ENT.msg = err; ENT.prev = err ? null : entGenera(o); entDibuja();
    if (!err) $('.entVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  on('#entApl', () => { const G = ENT.prev || entGenCache(entSt().macros[entForm().para]); if (!G) return;
    const err = entAplica(G); const ns = G.S.reduce((x, s) => x + s.ses.length, 0) * entObjetivo(G.o.para).length;
    ENT.prev = null; ENT.f = null; ENT.msg = err || `Listo: ${ns} sesiones en el Planificador semanal y ${G.fases.length} fases en el Calendario de temporada.`;
    if (!err && typeof sonido === 'function') sonido('sesion'); entDibuja(); });
  on('#entQuitar', () => entQuita(entForm().para));
  on('#entPlanif', () => { const t = TOOLS.find(x => x.t.startsWith('Planificador semanal')); vIr('tools'); if (t) toolOpen(t); });
}
// sesión guiada con los pasos explicados (usa el diálogo de la sesión guiada de app.js)
function entGuiada(a) {
  const td = dayKey(Date.now()), p = db.plans.find(x => x.id === planId(td, a.id)); if (!p) return;
  const st = entSt(), S = entSesion(p, a, entFaseDe(a, td), st.nivel), rt = p.rt && db.routines.find(r => r.id === p.rt);
  const rows = rt ? rt.rows.map(([ex, s, r, pc]) => [ex, `${s} × ${r}${pc ? ` al ${pc} % del 1RM` : ''}`, 120]) : S.rows;
  const paso = ([ex, d, s]) => [ex, `${ejFoto(ex)}<b>${esc(d)}</b><br>${esc(ENT_EJ[ex] || '')}${s ? `<br><span class="mut">Descanso entre series: ${s >= 120 ? s / 60 + ' min' : s + ' s'}.</span>` : ''}`, s >= 60 ? Math.round(s / 60) * 60 : 0];
  if (GS?.aid !== a.id || GS.ent !== td) GS = { aid: a.id, ent: td, type: p.type, t0: Date.now(), i: 0, end: 0, S: [
    ...(S.warm ? [['Calentamiento', 'Trote suave, movilidad de cadera y tobillos, y 3–4 aceleraciones progresivas.', 600]] : []),
    ...(['Fuerza', 'Pliometría', 'Velocidad'].includes(p.type) ? [['CMJ de control', '3 saltos con la cámara. Si bajan más de lo normal, la app te avisa y conviene bajar la carga.', 0, 1]] : []),
    ...rows.map(paso),
    ...(S.warm ? [['Vuelta a la calma', '5 min muy suaves y estiramientos suaves.', 300]] : [])] };
  gsDraw(); if (!$('#lvDlg').open) $('#lvDlg').showModal();
  clearInterval(GS.iv); GS.iv = setInterval(() => { if (!GS || !$('#lvDlg').open) return; const c = $('#gsClk'), cd = $('#gsCd'); if (c) c.textContent = mmss((Date.now() - GS.t0) / 1000);
    if (cd && GS.end) { const left = (GS.end - Date.now()) / 1000; cd.textContent = mmss(Math.max(0, left)); if (left <= 0) { GS.end = 0; navigator.vibrate?.([300, 100, 300]); say('Tiempo', true); } } }, 500);
}
// botón en la pantalla Hoy y en la tarjeta del entrenador
function entBoton() { return `<div style="margin-top:6px"><button data-ent style="padding:4px 10px">${entIco('brujula')}Tu entrenador: qué toca y cómo hacerlo</button></div>`; }
document.addEventListener('click', e => { if (e.target.closest?.('[data-ent]')) { ENT.v = 'hoy'; vIr('entreno'); } });
if (mode === 'home') refresh();
