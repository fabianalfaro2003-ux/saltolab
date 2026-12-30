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
// modelos de planificación: [nombre, autor, cómo es, para qué sirve]
const ENT_MOD = {
  tra: ['Periodización tradicional', 'Matveyev', 'La temporada va de lo general a lo específico: primero mucho volumen a intensidad moderada y después menos volumen y más intensidad, en mesociclos de 3 semanas de carga y 1 de descarga.', 'Es la más segura para quien empieza y sirve para llegar en la mejor forma a una competición importante.'],
  atr: ['Periodización por bloques (ATR)', 'Issurin', 'La preparación se divide en bloques cortos, cada uno centrado en pocas capacidades: Acumulación (volumen y base), Transformación (trabajo específico e intenso) y Realización (velocidad y puesta en forma). El ciclo se repite antes de cada competición importante.', 'Sirve cuando hay varias competencias en la temporada y en deportistas con experiencia, que necesitan estímulos más concentrados para seguir mejorando.'],
  tac: ['Periodización táctica', 'Vítor Frade', 'Todo se entrena jugando: cada sesión trabaja la forma de jugar del equipo con tareas reales del juego. La semana es un morfociclo que se repite: el día después del partido se recupera, a mitad de semana se trabaja la tensión (fuerza en espacios reducidos), luego la duración (espacios grandes) y la velocidad, y la víspera se activa. Cada mesociclo se centra en un momento del juego.', 'Sirve en deportes de equipo con partido cada semana, porque el físico, la técnica, la táctica y la cabeza se entrenan juntos, como pasan en el partido.'],
  ond: ['Periodización ondulante', 'Rhea y Baker', 'La carga cambia de una semana a otra y de un día a otro: una semana media, una suave y una fuerte, y en la fuerza se alternan días de resistencia muscular, de fuerza máxima y de potencia.', 'Sirve cuando no hay una competición fija y para mejorar la fuerza y la potencia sin estancarse, porque el cuerpo recibe estímulos distintos.'],
  ccs: ['Cargas concentradas', 'Verkhoshansky', 'La preparación tiene tres bloques largos. En el bloque A se concentra mucho trabajo de fuerza y casi nada de velocidad, y el rendimiento baja un poco a propósito. En el bloque B baja el volumen de fuerza y se trabajan la técnica y la velocidad, y aparece el efecto retardado de la fuerza: el cuerpo rinde más que antes. El bloque C es el de competición.', 'Sirve en deportes de fuerza y potencia y en deportistas con experiencia, que ya no mejoran con cargas repartidas y necesitan un estímulo fuerte y concentrado.'],
  tsc: ['Altas cargas', 'Tschiene', 'La intensidad se mantiene alta durante toda la temporada y el volumen cambia poco. La preparación general es corta, se compite a menudo y, cada 2 semanas de carga, hay 1 de recuperación con menos volumen y la misma intensidad.', 'Sirve en deportistas avanzados con muchas competencias, que necesitan estar en forma casi todo el año.'],
  cam: ['Campanas estructurales', 'Forteza', 'La temporada se divide en campanas de unas 8 semanas, cada una hacia una competencia. En cada campana el volumen sube y luego baja, como una campana. Al principio mandan las direcciones condicionantes (fuerza, resistencia y base general) y al final las determinantes, las que deciden el rendimiento en tu deporte (técnica, velocidad y trabajo específico).', 'Sirve cuando hay varias competencias en la temporada y quieres llegar bien a cada una sin perder la base.'],
  pen: ['Periodización pendular', 'Arosiev y Kalinin', 'Las semanas se alternan como un péndulo: una semana general, con más volumen y esfuerzo moderado, y una semana específica, más corta e intensa y parecida a competir. Al principio hay 2 semanas generales por cada específica, a mitad 1 y 1, y antes de competir 2 específicas por cada general.', 'Sirve en deportes con muchas competencias, como los de combate, la gimnasia o los de raqueta, porque la forma no se pierde y el cuerpo se recupera en las semanas generales.'],
  est: ['Entrenamiento estructurado', 'Seirul·lo', 'El jugador se entrena como un todo. Cada día de la semana tiene una capacidad preferente (condicional, coordinativa, cognitiva o socioafectiva) que se trabaja con situaciones parecidas al juego. La fuerza es coadyuvante y progresa durante la temporada: general, dirigida, especial y competitiva. En pretemporada hay una base general y después la semana se organiza alrededor del partido.', 'Sirve en deportes de equipo, porque la parte física siempre está unida a la técnica, la táctica y la relación con los compañeros.'],
  inv: ['Periodización inversa', 'Rhea y Clemente-Suárez', 'Es la tradicional al revés: primero poco volumen y mucha intensidad (velocidad, fuerza y ritmos rápidos) y, al acercarse la competición, más volumen específico a intensidad moderada. Antes de competir hay puesta a punto.', 'Sirve en deportes de resistencia con pruebas largas y cuando la temporada empieza con poco tiempo, porque la intensidad se gana antes y el volumen específico llega cerca de la competición.'] };
// modelos solo para deportes de equipo
const ENT_EQ = ['tac', 'est'];
// bloques de cada modelo: nombre completo, nombre corto (gráfico) y qué se trabaja
const entBl = mod => mod === 'atr' ? ENT_BLX : mod === 'ccs' ? ENT_CCS : null;
const ENT_CCS = { G: ['Bloque A: fuerza concentrada', 'Bloque A', 'Mucho trabajo de fuerza y poca velocidad. Es normal notar las piernas más pesadas y rendir algo menos: es la carga que después da el salto.'],
  E: ['Bloque B: técnica y velocidad', 'Bloque B', 'Baja el volumen de fuerza y se trabajan la técnica y la velocidad a ritmo de competición. Aparece el efecto retardado de la fuerza del bloque A.'],
  P: ['Bloque C: competición', 'Bloque C', 'Poco volumen y mucha calidad: velocidad, potencia y simulaciones de la competición, para llegar en la mejor forma.'] };
// ajustes de cada fase según el modelo: volumen, esfuerzo, orientación de la carga y explicación
const ENT_MODF = {
  tsc: { G: { vol: .85, rpe: 7, ori: 'Intensidad alta, volumen moderado' }, E: { vol: .85, rpe: 8, ori: 'Intensidad alta, volumen moderado' }, P: { vol: .8, rpe: 8, ori: 'Intensidad alta' }, C: { rpe: 8, ori: 'Intensidad alta' } },
  ccs: { G: { vol: 1.1, ori: 'Fuerza concentrada' }, E: { vol: .85, rpe: 8, ori: 'Técnica y velocidad' }, P: { vol: .75, ori: 'Competición' } },
  cam: { G: { ori: 'Direcciones condicionantes' }, E: { ori: 'Condicionantes y determinantes' }, P: { ori: 'Direcciones determinantes' } },
  inv: { G: { vol: .75, rpe: 8, ori: 'Intensidad', que: 'Ganar intensidad', por: 'En el modelo inverso se empieza por lo intenso: velocidad, fuerza y ritmos rápidos con poco volumen. La base de volumen llega más tarde.' },
    E: { vol: .9, rpe: 7, ori: 'Intensidad y volumen', que: 'Sumar volumen', por: 'Se mantiene lo ganado en intensidad y empieza a subir el volumen del trabajo específico.' },
    P: { vol: 1, rpe: 6, ori: 'Volumen específico', que: 'Volumen específico', por: 'Es la etapa con más volumen, a un ritmo parecido al de la competición. Después viene la puesta a punto para llegar fresco.' } } };
const entFz = (mod, f) => ({ ...ENT_FASES[f], ...(ENT_MODF[mod]?.[f] || {}) });
// sesiones de la semana en cargas concentradas: bloque A con fuerza, bloque B con técnica y velocidad
const ENT_MICRO_CCS = {
  pot: { G: ['Fuerza', 'Pliometría', 'Fuerza', 'Técnica', 'Fuerza', 'Resistencia'], E: ['Velocidad', 'Técnica', 'Pliometría', 'Velocidad', 'Técnica', 'Fuerza'] },
  eq: { G: ['Fuerza', 'Resistencia', 'Fuerza', 'Técnica', 'Pliometría', 'Fuerza'], E: ['Técnica', 'Velocidad', 'Resistencia', 'Técnica', 'Velocidad', 'Fuerza'] },
  res: { G: ['Fuerza', 'Resistencia', 'Fuerza', 'Resistencia', 'Resistencia', 'Técnica'], E: ['Resistencia', 'Técnica', 'Resistencia', 'Velocidad', 'Resistencia', 'Fuerza'] } };
// entrenamiento estructurado: semana alrededor del partido, capacidad preferente de cada día y fuerza coadyuvante de cada etapa
const ENT_MD_EST = [[-4, 'Fuerza'], [-3, 'Resistencia'], [-2, 'Técnica'], [1, 'Otro'], [-1, 'Velocidad'], [-5, 'Pliometría']];
const ENT_SIS = { Fuerza: 'Condicional', Resistencia: 'Condicional y bioenergética', Velocidad: 'Coordinativa', Pliometría: 'Coordinativa', Técnica: 'Cognitiva', Otro: 'Socioafectiva y recuperación', Partido: 'Emotivo-volitiva' };
const ENT_COAD = { G: 'General', E: 'Dirigida', P: 'Especial', T: 'Competitiva', C: 'Competitiva', X: '—' };
// direcciones determinantes (Forteza): lo que decide el rendimiento en cada tipo de deporte
const entDeter = (t, z) => z.type === 'Partido' || z.type === 'Técnica' || (t === 'res' ? z.type === 'Resistencia' && z.rpe >= 6 : ['Velocidad', 'Pliometría'].includes(z.type) || (t === 'eq' && z.type === 'Resistencia' && z.rpe >= 7));
const ENT_BL = { G: ['Acumulación', 'Mucho volumen a intensidad moderada: base aeróbica, fuerza general y técnica.'], E: ['Transformación', 'Menos volumen y más intensidad: fuerza máxima, resistencia específica y técnica a ritmo de competición.'],
  P: ['Realización', 'Poco volumen y mucha calidad: velocidad, potencia y simulaciones de la competición, para llegar fresco.'] };
const ENT_BLX = Object.fromEntries(Object.entries(ENT_BL).map(([f, [n, d]]) => [f, ['Bloque de ' + n.toLowerCase(), n, d]]));
const ENT_PRIN = ['Organización ofensiva', 'Organización defensiva', 'Transición defensa-ataque', 'Transición ataque-defensa'];
// morfociclo de la periodización táctica: días antes (−) o después (+) del partido
const ENT_MD_PT = [[-4, 'Fuerza'], [-3, 'Resistencia'], [-2, 'Velocidad'], [-1, 'Técnica'], [-5, 'Técnica'], [1, 'Otro']];
const ENT_FZD = { G: 'Resistencia muscular', E: 'Fuerza máxima', P: 'Potencia' };
// modelo del plan: los planes guardados antes no tienen y siguen como estaban (tradicional)
function entModDe(o, t, C, nivel) {
  if (!o.mod) return 'tra';
  if (ENT_MOD[o.mod] && (!ENT_EQ.includes(o.mod) || t === 'eq')) return o.mod;
  const A = C.filter(c => c.p === 'A');
  if (t === 'eq' && (nivel !== 'nuevo' || (o.fin && C.length))) return 'tac';
  if (A.length >= 2 || (nivel === 'avanzado' && C.length)) return 'atr';
  if (t === 'pot' && !C.length) return 'ond';
  return 'tra';
}
// competencias del plan, ordenadas: [{ d, n, p }] (p: 'A' principal, 'B' secundaria). Son opcionales.
// Los planes guardados antes tenían una sola (meta y metaNom).
const ENT_MAXC = 12;
function entComps(o) {
  const L = Array.isArray(o.comps) ? o.comps : o.meta ? [{ d: o.meta, n: o.metaNom || '', p: 'A' }] : [], vista = new Set();
  return L.filter(c => c && /^\d{4}-\d\d-\d\d$/.test(c.d || '') && !vista.has(c.d) && vista.add(c.d))
    .map(c => ({ d: c.d, n: String(c.n || '').trim().slice(0, 30), p: c.p === 'B' ? 'B' : 'A' })).sort((x, y) => x.d < y.d ? -1 : 1);
}
const entSem = (ini, d) => Math.round((eD(eLunes(d)) - eD(eLunes(ini))) / 6048e5);
function entValida(o) {
  if (!o.ini) return 'Elige la fecha de inicio.';
  if ((o.comps || []).some(c => c && !c.d && (c.n || '').trim())) return 'Pon la fecha de cada competencia.';
  const C = entComps(o);
  if (C.length > ENT_MAXC) return `Puedes poner hasta ${ENT_MAXC} competencias.`;
  if (!C.length && !o.fin) return 'Pon la fecha en que termina el plan o agrega una competencia.';
  if (C.some(c => c.d < o.ini)) return 'Hay una competencia antes de la fecha de inicio.';
  const A = C.find(c => c.p === 'A') || C[0];
  if (A && entSem(o.ini, A.d) < 2) return 'La competencia principal tiene que ser al menos 2 semanas después del inicio.';
  if (o.fin && C.length && o.fin <= C.at(-1).d) return 'La fecha de fin tiene que ser después de la última competencia.';
  if (o.fin && !C.length && entSem(o.ini, o.fin) < 3) return 'El plan tiene que durar al menos 4 semanas.';
  const tot = entSem(o.ini, o.fin || C.at(-1).d) + 3;
  if (tot > 56) return 'El plan pasa de un año. Acorta las fechas (máximo 52 semanas).';
  return '';
}
// semanas del macrociclo: fase, mesociclo, descarga, factor de volumen y sesiones.
// Una competencia principal: preparación general, específica y precompetitiva, y puesta a punto. Con varias principales: si entre dos
// hay 10 semanas o más, una semana de transición y otro ciclo de preparación (doble periodización); si están más cerca, periodo
// competitivo con la puesta a punto en la semana de cada una. Las secundarias no cambian las fases: el día antes es de activación
// y el siguiente, de recuperación. Sin competencias: preparación general y específica hasta la fecha de fin.
function entGenera(o) {
  const t = entTipo(o), ini = eLunes(o.ini), C = entComps(o), sem = d => entSem(ini, d), nivel = ENT_NIV[o.nivel] ? o.nivel : 'medio';
  const temporada = t === 'eq' && !!o.fin && C.length > 0 && o.fin > C[0].d;
  const mod = entModDe(o, t, C, nivel);
  // altas cargas: preparación general corta
  const w = mod === 'tsc' ? [.2, .4, .4] : { pot: [.4, .35, .25], eq: [.45, .35, .2], res: [.5, .3, .2] }[t];
  const twDe = W => W >= 6 ? (t === 'res' || W >= 12 ? 2 : 1) : 1;
  // len semanas que terminan con tw semanas de puesta a punto
  const parte = (len, tw, wt) => { const prep = len - tw; let g = 0, e = 0, p = prep;
    if (prep >= 3) { g = Math.max(1, Math.round(prep * wt[0])); p = Math.max(1, Math.round(prep * wt[2])); e = prep - g - p; if (e < 1) { e = 1; g = prep - e - p; } }
    else if (prep === 2) { e = 1; p = 1; }
    return [...Array(g).fill('G'), ...Array(e).fill('E'), ...Array(p).fill('P'), ...Array(tw).fill('T')]; };
  const A = C.filter(c => c.p === 'A'), anc = A[0] || C[0], finW = Math.max(o.fin ? sem(o.fin) : 0, C.length ? sem(C.at(-1).d) : 0);
  let F = [];
  if (!anc) { const N = finW + 1; let g = N >= 2 ? Math.max(1, Math.round(N * w[0] / (w[0] + w[1]))) : N; if (N >= 2 && N - g < 1) g = N - 1;
    F = [...Array(g).fill('G'), ...Array(N - g).fill('E')]; }
  else if (temporada || anc.p === 'B') F = parte(sem(anc.d), 0, w);
  else {
    F = parte(sem(anc.d) + 1, twDe(sem(anc.d)), w);
    const w2 = [w[0] / 2, w[1] + w[0] / 2, w[2]];
    A.slice(1).forEach(a => { const g = sem(a.d) - (F.length - 1); if (g <= 0) return;
      if (g >= 10) F.push('X', ...parte(g - 1, twDe(g - 2), w2));
      else { for (let k = 1; k < g; k++) F.push('C'); F.push('T'); } });
  }
  while (F.length <= finW) F.push('C');
  if (anc) F.push('X', 'X');   // sin competencias el plan termina en la fecha de fin
  // bloques ATR: cada tramo de preparación se reparte en ciclos de unas 6 semanas (acumulación, transformación y realización)
  // cargas concentradas: un ciclo largo por tramo (bloques A, B y C); campanas estructurales: campanas de unas 8 semanas hacia cada competencia
  const bl = F.map(() => ''), cb = F.map(() => 0), pd = F.map(() => ''), GEP = f => ['G', 'E', 'P'].includes(f); let nCb = 0;
  if (['atr', 'ccs', 'cam'].includes(mod)) for (let i = 0; i < F.length;) {
    if (!GEP(F[i])) { i++; continue; }
    let n = 0; while (GEP(F[i + n])) n++;
    const nc = Math.max(1, Math.round(n / { atr: 6, ccs: 16, cam: 8 }[mod]));
    for (let c = 0, p = i; c < nc; c++) {
      const m = Math.round(n * (c + 1) / nc) - Math.round(n * c / nc); let a = m, tr = 0, r = 0;
      if (m >= 3) { a = Math.max(1, Math.round(m * .45)); tr = Math.max(1, Math.round(m * .35)); r = m - a - tr; if (r < 1) { r = 1; a = m - tr - r; } }
      else if (m === 2) { a = 1; r = 1; }
      nCb++;
      [...Array(a).fill('G'), ...Array(tr).fill('E'), ...Array(r).fill('P')].forEach((f, j) => { F[p + j] = f; if (mod === 'cam') cb[p + j] = nCb; else bl[p + j] = f; });
      p += m;
    }
    i += n;
    if (mod === 'cam') while (F[i] === 'T') cb[i++] = nCb;   // la puesta a punto cierra la campana
  }
  // pendular: semanas generales (G) y específicas (E); 2 generales por cada específica al principio, 1 y 1 a mitad y 2 específicas por cada general al final
  if (mod === 'pen') for (let i = 0; i < F.length;) {
    if (!GEP(F[i])) { i++; continue; }
    let n = 0; while (GEP(F[i + n])) n++;
    const PAT = [['G', 'G', 'E'], ['G', 'E'], ['E', 'E', 'G']];
    for (let r = 0, seg = -1, k = 0; r < n; r++) { const q = Math.min(2, Math.floor(3 * r / n)); if (q !== seg) { seg = q; k = 0; } pd[i + r] = PAT[seg][k++ % PAT[seg].length]; }
    i += n;
  }
  // mesociclos: 3 semanas de carga + 1 de descarga (2 + 1 en principiantes); en competición, bloques de 4 sin descarga
  // ATR: cada bloque es un mesociclo, sin descarga; ondulante: semana media, suave y fuerte, y luego descarga
  // cargas concentradas: cada bloque es un mesociclo y el bloque A termina con descarga; campanas: cada campana es un mesociclo, con el volumen en campana
  // altas cargas: 2 semanas de carga y 1 de recuperación; pendular: sin descarga, las semanas generales hacen de recuperación
  const L0 = nivel === 'nuevo' || mod === 'tsc' ? 3 : 4, S = []; let meso = 0;
  const clave = i => mod === 'cam' && cb[i] ? 'c' + cb[i] : F[i];
  for (let i = 0; i < F.length;) {
    const f = F[i], k0 = clave(i); let n = 0; while (i + n < F.length && clave(i + n) === k0) n++;
    const blq = !!bl[i], bell = mod === 'cam' && !!cb[i], L = blq || bell ? n : L0, nb = bell ? F.slice(i, i + n).filter(GEP).length : 0;
    for (let b = 0; b * L < n || (b === 0 && n === 0); b++) {
      const len = Math.min(L, n - b * L); meso++;
      const conDesc = blq ? mod === 'ccs' && f === 'G' && len >= 4 : !bell && mod !== 'pen' && GEP(f) && len >= 3 && !(f === 'P' && b * L + len === n && F[i + n] === 'T'), k = len - (conDesc ? 1 : 0);
      for (let j = 0; j < len; j++) {
        const x = i + b * L + j, ff = F[x], desc = conDesc && j === len - 1;
        const wf = desc ? .6 : bell ? (GEP(ff) ? .8 + .35 * Math.sin(Math.PI * (j + .5) / Math.max(1, nb)) : 1) : blq ? (mod === 'ccs' ? 1 : { G: 1, E: .9, P: .8 }[f])
          : mod === 'ond' && GEP(f) ? [1, .85, 1.1][j % 3] : mod === 'tsc' && GEP(f) ? [1, 1.05][j % 2] : mod === 'pen' ? 1
          : ['C', 'X', 'T'].includes(f) || k === 1 ? 1 : .9 + .2 * j / (k - 1);
        S.push({ i: x, lunes: eMas(ini, 7 * x), f: ff, meso, desc, wf, ...(blq ? { bl: 1 } : {}), ...(bell ? { cb: cb[x] } : {}), ...(pd[x] ? { pd: pd[x] } : {}),
          ...(mod === 'tac' && f !== 'X' ? { pr: ENT_PRIN[(meso - 1) % 4] } : {}) });
      }
    }
    i += n;
  }
  const nf = ENT_NIV[nivel][2], md = Number.isInteger(+o.md) ? +o.md : 5, C0 = C[0]?.d || '9999';
  const cDia = Object.fromEntries(C.map(c => [c.d, c])), cSes = (d, c) => ({ d, type: 'Partido', min: t === 'eq' ? 90 : 60, rpe: 8, meta: c.p === 'A' ? 1 : 2, nom: c.n });
  S.forEach(s => {
    const R = ENT_RES[t][mod === 'inv' ? { G: 'P', P: 'G' }[s.f] || s.f : s.f] || [5, 5, 5], ses = [], cnt = {}, dom = eMas(s.lunes, 6), cSem = C.filter(c => c.d >= s.lunes && c.d <= dom);
    const add = (d, type) => {
      if (!temporada && cSem.some(c => c.p === 'A' && d > c.d)) return;   // después de una competición principal ya no se entrena esa semana
      const n = cnt[type] = (cnt[type] ?? -1) + 1, Fz = { ...entFz(mod, s.f), ...(s.pd ? { vol: s.pd === 'E' ? .8 : 1, rpe: s.pd === 'E' ? 8 : 6 } : {}) };
      if (cDia[d]) return ses.push(cSes(d, cDia[d]));
      if (temporada && s.f === 'C' && eDia(d) === md && d > C0) return ses.push({ d, type: 'Partido', min: 90, rpe: 8 });
      if (cDia[eMas(d, 1)]) return ses.push({ d, type: 'Técnica', min: 30, rpe: 3, act: 1 });
      if (!temporada && s.f !== 'X' && cDia[eMas(d, -1)]) return ses.push({ d, type: 'Otro', min: r5(o.min * .6 * nf), rpe: 3, rec: 1 });   // el día después de competir: recuperación
      let mt = { Resistencia: t === 'res' ? (n === 1 ? 1.5 : 1.1) : 1, Velocidad: .75, Pliometría: .6, Otro: .8 }[type] ?? 1;
      let rpe = type === 'Resistencia' ? R[Math.min(n, 2)] : Fz.rpe + ({ Técnica: -2, Otro: -1 }[type] ?? 0);
      if (mod === 'tsc' && type === 'Resistencia' && rpe >= 6) rpe += 1;   // altas cargas: la intensidad no baja
      if (s.f === 'X') rpe = 3;
      if (s.desc && mod !== 'tsc') rpe -= 1;
      if (temporada && s.f === 'C' && eDia(d) === (md + 6) % 7) { rpe = Math.min(rpe, 5); mt *= .7; }   // día antes del partido: corto y rápido, sin fatiga
      // ondulante: los días de fuerza alternan resistencia muscular, fuerza máxima y potencia
      const fz = mod === 'ond' && type === 'Fuerza' && ['G', 'E', 'P'].includes(s.f) && !s.desc ? ['G', 'E', 'P'][(n + s.i) % 3] : '';
      if (fz) { rpe += { G: -1, E: 1, P: 0 }[fz]; mt *= { G: 1.1, E: .9, P: .8 }[fz]; }
      if (nivel === 'nuevo') rpe = Math.min(rpe, 7);
      ses.push({ d, type, min: r5(o.min * mt * Fz.vol * s.wf * nf), rpe: Math.max(2, Math.min(9, rpe)), ...(fz ? { fz } : {}) });
    };
    if (s.f === 'X') ENT_DIAS[Math.min(+o.dias, 3)].forEach((x, j) => add(eMas(s.lunes, x), ['Otro', 'Resistencia', 'Otro'][j]));
    else if (temporada && s.f === 'C' || mod === 'tac' || mod === 'est' && s.f !== 'G') {
      (mod === 'tac' ? ENT_MD_PT : mod === 'est' ? ENT_MD_EST : ENT_MD).slice(0, +o.dias).forEach(([off, ty]) => { const x = (md + off + 7) % 7; add(eMas(s.lunes, x), ty); });
      const pd = eMas(s.lunes, md); if (temporada && s.f === 'C' && pd > C0 && !cDia[pd] && !ses.some(z => z.d === pd)) ses.push({ d: pd, type: 'Partido', min: 90, rpe: 8 });
    } else {
      const ty = mod === 'ccs' && s.bl && ENT_MICRO_CCS[t][s.f] || ENT_MICRO[t][s.pd ? (s.pd === 'E' ? 'P' : 'G') : mod === 'inv' ? { G: 'P', P: 'G', T: 'P' }[s.f] || s.f : s.f === 'T' ? 'P' : s.f], dd = ENT_DIAS[+o.dias] || ENT_DIAS[3];
      dd.forEach((x, j) => add(eMas(s.lunes, x), ty[j]));
    }
    cSem.forEach(c => { if (!ses.some(z => z.d === c.d && z.meta)) ses.push(cSes(c.d, c)); });
    // dos sesiones el mismo día no: gana el partido
    s.ses = ses.filter((z, i) => !ses.some((y, j) => j !== i && y.d === z.d && (y.type === 'Partido' && z.type !== 'Partido' || (y.type === z.type || z.type !== 'Partido') && j < i))).sort((x, y) => x.d < y.d ? -1 : 1);
    s.ua = s.ses.reduce((a, z) => a + z.min * z.rpe, 0); s.min = s.ses.reduce((a, z) => a + z.min, 0);
    s.rpe = s.ses.length ? s.ses.reduce((a, z) => a + z.rpe, 0) / s.ses.length : 0;
  });
  // fases seguidas para el calendario
  const fases = []; S.forEach(s => { const l = fases.at(-1); if (l?.f === s.f) { l.hasta = eMas(s.lunes, 6); l.n++; } else fases.push({ f: s.f, desde: s.lunes, hasta: eMas(s.lunes, 6), n: 1 }); });
  const { meta, metaNom, ...oo } = o;
  return { o: { ...oo, nivel, comps: C }, t, C, temporada, mod, S, fases, fin: eMas(S.at(-1).lunes, 6), mesos: meso };
}
// nombre de una competencia para mostrarla (las que no tienen nombre se numeran)
function entCompNom(G, c, tx = x => x) {
  if (c.n) return c.n; const i = G.C.findIndex(x => x.d === c.d);
  return G.temporada && i === 0 ? tx('Primer partido') : G.C.length === 1 ? tx(c.p === 'A' ? 'Competición principal' : 'Competición') : `${tx('Competición')} ${i + 1}`;
}

// --- a quién se aplica ---
function entParaOps() {
  const a = athlete(), O = a ? [['a:' + a.id, `Solo ${a.name}`]] : [];
  if (perf === 'coach' || esCoach()) { grpOrden().forEach(g => O.push(['g:' + g.id, `Equipo ${grpNom(g)} (${db.athletes.filter(x => x.grp === g.id).length})`]));
    if (db.athletes.length > 1) O.push(['todos', `Todos los atletas (${db.athletes.filter(x => x.id !== selfId()).length})`]); }
  return O;
}
function entObjetivo(para) {
  if (para === 'todos') return db.athletes.filter(x => x.id !== selfId());
  if (para?.startsWith('g:')) return db.athletes.filter(x => x.grp === para.slice(2));
  const a = db.athletes.find(x => x.id === para?.slice(2)); return a ? [a] : [];
}
// este evento ya vale para todos los de «para» (un atleta, un equipo o todos)
const entEvDe = (e, para) => para?.startsWith('a:') ? evToca(e, entObjetivo(para)[0]) : (!e.athlete || e.athlete === 'equipo') && (!e.grp || 'g:' + e.grp === para);
const entParaNom = (para, corto) => { const g = para?.startsWith('g:') && db.groups.find(g => g.id === para.slice(2)); return !g ? '' : corto ? g.name : grpNom(g); };   // corto: sin el club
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
  if (G) { const s = G.S.find(x => day >= x.lunes && day <= eMas(x.lunes, 6)); return s && { f: s.f, desc: s.desc, meso: s.meso, sem: s.i + 1, tot: G.S.length, G, bl: s.bl, pd: s.pd }; }
  const pl = a && db.plans.find(x => x.id === planId(day, a.id));   // el plan que mandó el entrenador trae la fase del macrociclo
  if (pl?.f && ENT_FASES[pl.f]) return { f: pl.f, desc: !!pl.ds };
  const E = db.events.filter(x => dayKey(x.date) <= day && dayKey(x.end ?? x.date) >= day && (!a || evToca(x, a))), has = t => E.find(x => x.type === t);
  const desc = !!has('Semana de descarga'), pre = has('Pretemporada');
  const f = has('Puesta a punto') ? 'T' : has('Transición') ? 'X' : has('Periodo competitivo') ? 'C'
    : pre ? (/general/i.test(pre.name) ? 'G' : /precompet/i.test(pre.name) ? 'P' : 'E') : null;
  return f || desc ? { f: f || 'E', desc } : null;
}

// --- guardar en el planificador y el calendario ---
function entExtra(G, ses) {
  const semDe = new Map(G.S.flatMap(s => s.ses.map(z => [z, s]))), cDias = new Set(G.C.map(c => c.d)), P = typeof clMacroP === 'function' ? clMacroP(G) : null;
  return new Map(ses.map(z => { const s = semDe.get(z), x = { f: s?.f, ...(s?.desc ? { ds: 1 } : {}) };
    if (cDias.has(eMas(z.d, 1))) x.cd = -1; else if (cDias.has(z.d)) x.cd = 0; else if (cDias.has(eMas(z.d, -1))) x.cd = 1;
    if (P && s) try { const o = clMacroO(G, s, z, P); if (o) { const { quien, ...co } = o; x.co = co; x.cw = clMacroWhy(G, s, z, o).slice(0, 8).map(([k, t]) => [k, String(t).slice(0, 200)]); } } catch {}
    return [z, x]; }));
}
// Atletas que entraron al equipo después de aplicar su macrociclo: no tienen ninguna de sus sesiones.
// Cuenta solo el macrociclo de un equipo o de todos, a quien no estaba cuando se aplicó y no tiene nada planificado en los días que quedan.
function entFaltan(para) {
  const m = entSt().macros[para]; if (!m?.ids || !/^(todos$|g:)/.test(para) || (typeof db === 'object' && (db.rol || db.ro))) return [];
  let G; try { G = entGenCache(m); } catch { return []; }
  const hoy = dayKey(Date.now()), fut = G.S.flatMap(s => s.ses).filter(z => z.d >= hoy); if (!fut.length) return [];
  const puestos = new Set(m.ids.p), todas = G.S.flatMap(s => s.ses);
  return entObjetivo(para).filter(a => entMacroDe(a, fut[0].d) === G && !todas.some(z => puestos.has(planId(z.d, a.id))) && !fut.some(z => db.plans.some(p => p.id === planId(z.d, a.id))));
}
const entFaltanDe = A => { const ids = new Set(A.map(a => a.id)); return [...new Set(Object.keys(entSt().macros).flatMap(entFaltan))].filter(a => ids.has(a.id)); };
// les pone las sesiones que quedan desde hoy, sin tocar lo que ya tengan planificado ni a los demás atletas
function entCompleta(para) {
  const F = entFaltan(para); if (!F.length) return 0;
  const st = entSt(), m = st.macros[para], G = entGenCache(m), hoy = dayKey(Date.now()), u = Date.now(), ses = G.S.flatMap(s => s.ses).filter(z => z.d >= hoy), extra = entExtra(G, ses);
  m.ids.x ||= {};   // cuándo se puso cada sesión añadida después: al quitar el macrociclo se sabe si alguien la cambió
  F.forEach(a => ses.forEach(z => { const id = planId(z.d, a.id); if (db.plans.some(x => x.id === id)) return;
    db.plans.push({ id, u, athlete: a.id, date: new Date(z.d + 'T12:00').toISOString(), type: z.type, min: z.min, rpe: z.rpe, ...extra.get(z) });
    db.deleted = db.deleted.filter(x => x.id !== id); m.ids.p.push(id); m.ids.x[id] = u; }));
  entGuarda(st); persist(); refresh();
  return F.length;
}
const entCompletaTodo = () => Object.keys(entSt().macros).reduce((n, k) => n + entCompleta(k), 0);
async function entAplica(G) {
  if (typeof db === 'object' && db.rol) return 'Solo el entrenador principal puede aplicar el macrociclo. Puedes verlo y generar una vista previa.';
  const o = G.o, st = entSt(), prev = st.macros[o.para], A = entObjetivo(o.para), u = Date.now();
  if (!A.length) return 'No hay atletas para este plan.';
  // lo que puso el macrociclo anterior de este grupo (y nadie cambió después) se quita
  if (prev?.ids) {
    prev.ids.p.forEach(id => { const i = db.plans.findIndex(x => x.id === id); if (i >= 0 && db.plans[i].u <= (prev.ids.x?.[id] ?? prev.apl)) { db.plans.splice(i, 1); db.deleted.push({ id, kind: 'plan', u }); } });
    prev.ids.e.forEach(id => { const i = db.events.findIndex(x => x.id === id); if (i >= 0) { db.events.splice(i, 1); db.deleted.push({ id, kind: 'event', u }); } });
  }
  const ses = G.S.flatMap(s => s.ses), choca = A.reduce((n, a) => n + ses.filter(z => db.plans.some(p => p.id === planId(z.d, a.id))).length, 0);
  const pisa = !choca || await pregunta(`Hay ${choca} días que ya tienen algo en el Planificador semanal. ¿Los reemplaza el macrociclo o se quedan como están y el macrociclo rellena el resto?`, { si: 'Reemplazarlos', no: 'Rellenar el resto' });
  const ids = { p: [], e: [] };
  // lo que el atleta necesita para ver en su teléfono la misma clase y el mismo «por qué» que el entrenador: fase, descarga, competición cerca y opciones de la clase
  const extra = entExtra(G, ses);
  A.forEach(a => ses.forEach(z => {
    const id = planId(z.d, a.id), i = db.plans.findIndex(x => x.id === id); if (i >= 0 && !pisa) return;
    const p = { id, u, athlete: a.id, date: new Date(z.d + 'T12:00').toISOString(), type: z.type, min: z.min, rpe: z.rpe, ...extra.get(z) };
    if (i >= 0) db.plans[i] = p; else db.plans.push(p);
    db.deleted = db.deleted.filter(x => x.id !== id); ids.p.push(id);
  }));
  // cada fecha queda a nombre de quien le toca: el atleta, el equipo o todos (así cada uno ve solo lo suyo)
  const de = o.para.startsWith('a:') ? { athlete: o.para.slice(2) } : { athlete: 'equipo', ...(o.para.startsWith('g:') ? { grp: o.para.slice(2) } : {}) }, ev = (type, name, d0, d1) => {
    const e = { id: uid(), u, ...de, date: new Date(d0 + 'T12:00').toISOString(), end: new Date(d1 + 'T12:00').toISOString(), type, name: name.slice(0, 40) };
    db.events.push(e); ids.e.push(e.id); };
  G.fases.forEach(x => ev(ENT_FASES[x.f].ev, ENT_FASES[x.f].n, x.desde, x.hasta));
  G.S.filter(s => s.desc).forEach(s => ev('Semana de descarga', `Descarga · mesociclo ${s.meso}`, s.lunes, eMas(s.lunes, 6)));
  G.C.forEach(c => { if (!db.events.some(x => x.type === 'Competición' && dayKey(x.date) === c.d && entEvDe(x, o.para))) ev('Competición', entCompNom(G, c), c.d, c.d); });
  st.macros[o.para] = { para: o.para, o, ids, apl: u }; entGuarda(st); ENT_C.clear();
  persist(); refresh();
  return '';
}
async function entQuita(para) {
  if (typeof db === 'object' && db.rol) return aviso('Solo el entrenador principal puede quitar el macrociclo.');
  const st = entSt(), m = st.macros[para]; if (!m) return;
  if (!await pregunta('¿Quitar este macrociclo? Se borran del Planificador y del Calendario las sesiones y fases que puso y que nadie cambió después.')) return;
  const u = Date.now();
  m.ids?.p.forEach(id => { const i = db.plans.findIndex(x => x.id === id); if (i >= 0 && db.plans[i].u <= (m.ids.x?.[id] ?? m.apl)) { db.plans.splice(i, 1); db.deleted.push({ id, kind: 'plan', u }); } });
  m.ids?.e.forEach(id => { const i = db.events.findIndex(x => x.id === id); if (i >= 0) { db.events.splice(i, 1); db.deleted.push({ id, kind: 'event', u }); } });
  cfgBorra('macros', para); delete st.macros[para]; entGuarda(st); ENT_C.clear(); ENT.prev = null; ENT.f = null; persist(); refresh(); entDibuja();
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
  'Paseo del granjero': 'Camina 20–30 m con una mancuerna pesada en cada mano, el cuerpo erguido y pasos cortos.',
  'Sentadilla frontal': 'Barra apoyada delante de los hombros, con los dedos debajo de ella y los codos altos. Toma aire y baja recto entre las piernas hasta el paralelo o algo más. Sube empujando el suelo sin dejar caer los codos.',
  'Prensa de piernas': 'Siéntate con la espalda y la cadera apoyadas y los pies al ancho de la cadera en la plataforma. Suelta los seguros y baja la plataforma hasta que las rodillas lleguen cerca del pecho sin despegar la cadera. Empuja con todo el pie hasta casi estirar las piernas.',
  'Subida al cajón': 'Frente a un cajón o banco a la altura de la rodilla, apoya un pie entero arriba. Sube empujando solo con esa pierna hasta quedar de pie sobre el cajón. Baja despacio con la misma pierna y repite.',
  'Zancada caminando': 'De pie, con una mancuerna en cada mano si usas peso. Da un paso largo hacia delante y baja hasta que la rodilla de atrás casi toque el suelo. Empuja con la pierna de delante y enlaza el siguiente paso con la otra pierna.',
  'Sentadilla isométrica en pared': 'Espalda apoyada en la pared y pies un paso por delante. Baja hasta que las rodillas queden dobladas a unos 90°. Aguanta el tiempo marcado respirando con normalidad.',
  'Peso muerto': 'La barra sobre la mitad del pie; agárrala con las manos fuera de las piernas. Baja la cadera, pecho alto y espalda recta; toma aire y aprieta el abdomen. Empuja el suelo con las piernas y sube con la barra pegada al cuerpo hasta quedar de pie.',
  'Hip thrust con barra': 'La parte alta de la espalda apoyada en un banco, la barra sobre la cadera con una almohadilla. Pies al ancho de la cadera y rodillas dobladas. Sube la cadera hasta que el tronco quede horizontal, aprieta los glúteos 1 s y baja despacio.',
  'Peso muerto a una pierna': 'De pie sobre una pierna, con una mancuerna en cada mano o en la mano contraria. Inclina el tronco hacia delante mientras la otra pierna se va atrás, en línea con la espalda. Vuelve arriba apretando el glúteo de la pierna de apoyo.',
  'Swing con pesa rusa': 'Pies algo más abiertos que los hombros, la pesa delante en el suelo. Llévala entre las piernas con la cadera atrás y la espalda recta. Empuja la cadera hacia delante con fuerza para que la pesa suba hasta la altura del pecho.',
  'Press de banca con mancuernas': 'Tumbado en el banco, una mancuerna en cada mano a la altura del pecho. Empuja hacia arriba hasta estirar los brazos. Baja despacio con los codos a unos 45° del cuerpo.',
  'Press inclinado con mancuernas': 'Banco inclinado a unos 30°, la espalda apoyada y una mancuerna en cada mano. Empuja hacia arriba por encima del pecho. Baja despacio hasta la altura del pecho.',
  'Press militar con barra': 'De pie, la barra delante de los hombros y las manos algo más abiertas que ellos. Aprieta glúteos y abdomen y empuja la barra recta hacia arriba, apartando la cabeza. Baja controlado hasta los hombros.',
  'Push press': 'De pie, la barra delante de los hombros. Dobla un poco las rodillas, rápido y con el tronco recto. Estira las piernas con fuerza y aprovecha el impulso para llevar la barra arriba.',
  'Fondos en paralelas': 'Sujétate en las paralelas con los brazos estirados. Baja doblando los codos hasta que los hombros queden a la altura de los codos. Empuja hasta estirar los brazos.',
  'Fondos en banco': 'Manos en el borde de un banco detrás de ti y piernas estiradas delante. Baja doblando los codos, con la espalda cerca del banco. Empuja hasta estirar los brazos.',
  'Flexiones con pies elevados': 'Los pies sobre un banco o cajón y las manos en el suelo, algo más abiertas que los hombros. Baja el pecho hasta casi tocar el suelo con el cuerpo recto. Empuja hasta estirar los brazos.',
  'Jalón al pecho': 'Sentado, con las piernas sujetas, agarra la barra un poco más abierta que los hombros. Tira de la barra hacia la parte alta del pecho llevando los codos hacia las costillas. Sube despacio hasta estirar los brazos.',
  'Remo con barra': 'Inclina el tronco a unos 45° con la cadera atrás y la espalda recta. Tira de la barra hacia el ombligo juntando las escápulas. Bájala despacio hasta estirar los brazos.',
  'Remo en polea baja': 'Sentado, con los pies apoyados y las rodillas un poco dobladas. Tira del agarre hacia el ombligo con el tronco quieto y las escápulas juntas. Vuelve despacio hasta estirar los brazos.',
  'Face pull': 'Polea o banda a la altura de la cara, agarre con las dos manos. Tira hacia la cara separando las manos, con los codos altos. Aguanta 1 s y vuelve despacio.',
  'Curl de bíceps con mancuernas': 'De pie, una mancuerna en cada mano y los codos pegados al cuerpo. Sube las pesas doblando los codos sin mover los hombros. Baja despacio hasta estirar los brazos.',
  'Extensión de tríceps por encima de la cabeza': 'De pie o sentado, una mancuerna sujeta con las dos manos por encima de la cabeza. Bájala detrás de la cabeza doblando solo los codos. Estira los brazos de nuevo sin abrir los codos.',
  'Press Pallof': 'De lado a una polea o banda, sujeta el agarre pegado al pecho con las dos manos. Estira los brazos al frente sin dejar que el tronco gire. Aguanta 2 s y vuelve al pecho; cambia de lado.',
  'Dead bug': 'Boca arriba, brazos hacia el techo y caderas y rodillas dobladas a 90°. Estira a la vez un brazo hacia atrás y la pierna contraria hacia delante, sin tocar el suelo. Vuelve al centro y cambia de lado.',
  'Bird dog': 'A cuatro patas, manos debajo de los hombros y rodillas debajo de la cadera. Estira un brazo al frente y la pierna contraria atrás, en línea con la espalda. Aguanta 2 s, vuelve y cambia de lado.',
  'Rueda abdominal': 'De rodillas, las manos en la rueda debajo de los hombros. Rueda hacia delante despacio con el abdomen firme hasta donde no se arquee la espalda. Vuelve tirando con el abdomen.',
  'Elevación de piernas colgado': 'Cuélgate de una barra con los brazos estirados. Sube las piernas hasta la altura de la cadera sin balancearte. Bájalas despacio.',
  'Zancada lateral': 'De pie, da un paso ancho a un lado. Baja llevando la cadera atrás y doblando solo esa pierna; la otra queda estirada. Empuja el suelo y vuelve al centro.',
  'Curl femoral deslizante': 'Boca arriba, con los talones sobre una toalla en un suelo liso y la cadera arriba. Aleja los talones despacio y tráelos de vuelta sin dejar caer la cadera. Fortalece los isquiotibiales sin máquina.',
  'Elevación de puntas de pie': 'Con la espalda en una pared y los pies un paso por delante, sube las puntas de los pies con los talones en el suelo. Baja despacio. Fortalece la parte de delante de la pierna.',
  'Paso lateral con banda': 'Banda por encima de las rodillas y rodillas un poco dobladas. Camina de lado con pasos cortos, sin que la banda se afloje ni las rodillas se vayan hacia dentro.',
  'Remo con banda': 'Sentado en el suelo, con la banda alrededor de los pies y la espalda recta. Tira de la banda hacia el ombligo juntando las escápulas y vuelve despacio.',
  'Curl de bíceps con banda': 'De pie sobre la banda, con un extremo en cada mano. Sube las manos hacia los hombros con los codos quietos y baja despacio.',
  'Extensión de tríceps con banda': 'Pisa la banda por detrás y sujétala detrás de la cabeza con las dos manos. Estira los brazos hacia el techo sin mover los codos y baja despacio.',
  'Elevaciones laterales': 'De pie, una mancuerna ligera en cada mano. Sube los brazos hacia los lados hasta la altura de los hombros, con los codos un poco doblados, y baja despacio.' };
// fotos de los ejercicios (hechas con Gemini): ejercicios/N.webp; las del calentamiento se reutilizan (calentamiento/N.webp)
const EJ_FOTO = { 'Sentadilla trasera': 'e1', 'Sentadilla': 'e1', 'Sentadilla goblet': 'e2', 'Peso muerto rumano': 'e3', 'Peso muerto rumano con mancuernas': 'e4',
  'Zancada búlgara': 'e5', 'Sentadilla búlgara con peso corporal': 'e5', 'Zancada hacia atrás': 'e6', 'Puente de glúteos': 'e7', 'Puente de glúteos a una pierna': 'e8',
  'Press de banca': 'e9', 'Press militar con mancuernas': 'e10', 'Dominadas': 'e11', 'Remo con mancuerna': 'e12', 'Remo invertido': 'e13', 'Flexiones': 'e14',
  'Copenhagen': 'e15', 'Elevación de talones': 'e16', 'Paseo del granjero': 'e18',
  'Trote suave': 'c1', 'Carrera continua': 'c1', 'Plancha': 'c7', 'Plancha lateral': 'c8', 'Nórdico': 'c9', 'Equilibrio a una pierna': 'c10',
  'Sentadilla con peso corporal': 'c11', 'Sentadilla con salto': 'c12', 'Saltos laterales a una pierna': 'c13', 'Aterrizaje pegado': 'c14',
  'Aceleraciones progresivas': 'c15', 'Progresivos': 'c15', 'Cambios de dirección 5-0-5': 'c17',
  'Sentadilla con salto con barra': 'e19', 'Salto con mancuernas': 'e20', 'Cargada colgante': 'e21', 'Lanzamiento de balón medicinal': 'e22',
  'Saltos al cajón': 'e23', 'Contraste: sentadilla + saltos al cajón': 'e23', 'Drop jump': 'e24', 'Saltos de vallas bajas': 'e25', 'Saltos de vallas': 'e25', 'Salto horizontal': 'e26',
  'Salto a una pierna hacia delante': 'e27', 'Saltos a la comba': 'e28', 'Saltitos de tobillo': 'e29', 'Saltos de activación': 'e29',
  'Skipping A': 'e30', 'Técnica de carrera': 'e30', 'Talones al glúteo': 'e31', 'Aceleraciones desde parado': 'e32', 'Sprint resistido en cuesta': 'e33',
  'Intervalos 15-15': 'e35', 'Intervalos 4 × 4': 'e36', 'Series de tolerancia': 'e36', 'Relevos de reacción': 'e37', 'Juego de persecución': 'e38',
  'Movilidad dinámica': 'e39', 'Activación de glúteos y tronco': 'e40', 'Movilidad de tobillo y cadera': 'e41', 'Trote y estiramientos suaves': 'e42',
  'Movilidad y respiración': 'e43', 'Rodillo de espuma': 'e44', 'Bicicleta o remo suave': 'e45',
  'Rotación externa con banda': 'e17', 'Sprint lanzado': 'e34', 'Repetición de sprints': 'e34', 'Series de producción': 'e34',
  'Sentadilla frontal': 'e46', 'Prensa de piernas': 'e47', 'Subida al cajón': 'e48', 'Zancada caminando': 'e49', 'Sentadilla isométrica en pared': 'e50',
  'Peso muerto': 'e51', 'Hip thrust con barra': 'e52', 'Peso muerto a una pierna': 'e53', 'Swing con pesa rusa': 'e54',
  'Press de banca con mancuernas': 'e55', 'Press inclinado con mancuernas': 'e56', 'Press militar con barra': 'e57', 'Push press': 'e58', 'Fondos en paralelas': 'e59',
  'Fondos en banco': 'e60', 'Flexiones con pies elevados': 'e61', 'Jalón al pecho': 'e62', 'Remo con barra': 'e63',
  'Face pull': 'e65', 'Extensión de tríceps por encima de la cabeza': 'e67', 'Press Pallof': 'e68', 'Dead bug': 'e69', 'Rueda abdominal': 'e71', 'Elevación de piernas colgado': 'e72',
  'Conducción libre': 'e73', 'Bote libre': 'e74', 'Pases en movimiento': 'e75', 'Juego del pañuelo': 'e76', 'Relevos con balón': 'e77', 'Juego de animales': 'e78', 'Carrera con cambios de dirección': 'e79',
  // del 80 en adelante, hechas con ElevenLabs (nano banana 2.1): cada foto enseña un momento, y ejMedio deja al lado el dibujo animado
  'Curl de bíceps con banda': 'e80', 'Extensión de tríceps con banda': 'e81', 'Curl femoral deslizante': 'e82', 'Elevación de puntas de pie': 'e83',
  'Zancada lateral': 'e84', 'Zancada con giro de tronco': 'e85', 'Flexión explosiva': 'e86', 'Pase de pecho con balón medicinal': 'e87',
  'Lanzamiento lateral con giro': 'e88', 'Drop jump con salto al frente': 'e89', 'Multisaltos alternos': 'e90', 'Salto a una pierna y quieto': 'e91',
  'Salto con giro': 'e92', 'Saltos a una pierna seguidos': 'e93', 'Saltos laterales con dos pies': 'e94', 'Skipping con salto': 'e95',
  'Tres saltos seguidos': 'e96', 'Zancada con salto': 'e97', 'Salto del patinador': 'e98',
  'Movilidad en desplazamiento (FIFA 11+)': 'c2' };
// fotos reales de Wikimedia Commons para ejercicios sin foto propia: [carpeta, archivo, autor, licencia, qué se ve]
const EJ_REAL = {
  'Bird dog': ['8/82', 'Bird_dog_exercise.jpg', 'PTPioneer', 'CC BY 2.0', 'Bird dog: brazo y pierna contrarios estirados'],
  'Curl de bíceps con mancuernas': ['2/2b', 'Young_woman_doing_biceps_curls_with_dumbbell_at_home_closeup,_back_view.jpg', 'Nenad Stojkovic', 'CC BY 2.0', 'Curl de bíceps con mancuerna'],
  'Remo en polea baja': ['0/0a', 'Woman_using_a_seated_cable_row_machine_at_the_gym.jpg', 'Miguel Angel Omaña Rojas', 'CC0', 'Remo sentado en polea baja'],
  'Rondo de calentamiento': ['2/2d', 'Entreno_del_FCB_de_Navidad_2012_(6641505199).jpg', 'Xavier Rondón Medina', 'CC BY-SA 2.0', 'Rondo en un entrenamiento de fútbol'],
  'Nado suave con técnica': ['9/9e', 'Sharona_Young_in_50_meter_freestyle_event,_2014.jpg', 'DoD News', 'Dominio público', 'Nado de crol'],
  // Pexels: cada foto enseña un momento del ejercicio; el dibujo animado sigue al lado con el gesto completo
  'Elevaciones laterales': ['px', 6922170, 'Kampus Production', 'Pexels', 'Arriba: brazos a la altura de los hombros'],
  'Escalera de coordinación': ['px', 39423291, 'Franco Monsalvo', 'Pexels', 'Pasos rápidos en la escalera', 'alta 50% 100%'],
  'Sombra de boxeo': ['px', 5320025, 'cottonbro studio', 'Pexels', 'Sombra de boxeo al aire libre', '30% 50%'],
  'Paso lateral con banda': ['px', 4587418, 'Anna Shvets', 'Pexels', 'Dónde va la banda: por encima de las rodillas', 'alta'],
  'Remo con banda': ['px', 5067736, 'Anna Shvets', 'Pexels', 'Remo sentado con la banda en los pies', 'alta'],
  'Movilidad de hombros con banda': ['px', 863977, 'Andrea Piacquadio', 'Pexels', 'Banda por encima de la cabeza'],
  'Lanzamiento contra el suelo': ['px', 4853906, 'Ketut Subiyanto', 'Pexels', 'Balón arriba, justo antes de lanzarlo al suelo', 'alta'],
  'Salto con rodillas al pecho': ['px', 13327298, 'Jordan Bergendahl', 'Pexels', 'En el aire, con las rodillas arriba', 'alta'],
  'Salto vertical con aterrizaje quieto': ['px', 4971058, 'Gustavo Fring', 'Pexels', 'En el aire, antes de aterrizar', 'alta'],
  'Salidas de reacción': ['px', 3764538, 'Andrea Piacquadio', 'Pexels', 'Listos para salir'] };
// videos cortos reales (Wikimedia Commons, FitnessScape, CC BY 3.0): se cargan solo al pulsar «Ver video real»
const EJ_VID_FS = (d, n) => [d, n + '_-_exercise_demonstration_video.webm', 'FitnessScape', 'CC BY 3.0'];
const EJ_VID = { 'Sentadilla trasera': EJ_VID_FS('5/5c', 'Squat'), 'Sentadilla': EJ_VID_FS('5/5c', 'Squat'), 'Peso muerto': EJ_VID_FS('6/62', 'Deadlift'),
  'Press de banca': EJ_VID_FS('d/df', 'Bench_press'), 'Press militar con barra': EJ_VID_FS('6/69', 'Shoulder_press'), 'Remo con barra': EJ_VID_FS('b/b2', 'Bent-over_row'),
  'Dominadas': EJ_VID_FS('1/15', 'Pull-ups'), 'Elevación de piernas colgado': EJ_VID_FS('b/bf', 'Leg_raises'),
  // Pexels (licencia gratuita que permite uso comercial; se muestra el autor y se abre su página)
  'Puente de glúteos': ['px', '6525487/6525487-sd_960_540_25fps.mp4', 'Polina Tankilevitch', 'Pexels License', 'woman-doing-glute-bridge-exercise-6525487'],
  'Zancada hacia atrás': ['px', '6525491/6525491-hd_1280_720_25fps.mp4', 'Polina Tankilevitch', 'Pexels License', '6525491'],
  'Saltos a la comba': ['px', '4159115/4159115-sd_540_960_24fps.mp4', 'Michelangelo Buonarroti', 'Pexels License', 'a-woman-doing-jump-ropes-4159115'],
  'Saltos al cajón': ['px', '9033213/9033213-sd_540_960_25fps.mp4', 'Max Bonda', 'Pexels License', '9033213'] };
// YouTube: videos cortos de canales serios, revisados uno por uno (id del video, canal)
const EJ_YT = { 'Plancha': ['d0atctiI7Vw', 'DeportesUncomo'], 'Flexiones': ['44JzAk3rvRM', 'Sport Life España'], 'Swing con pesa rusa': ['3YDtpRWJISI', 'Squat University Español'] };
const ejVideo = ex => { const t = typeof T === 'function' ? T(ex) : ex;
  return EJ_VID[ex] && typeof wmVideo === 'function' ? wmVideo(EJ_VID[ex], t) : EJ_YT[ex] && typeof ytVideo === 'function' ? ytVideo(...EJ_YT[ex], t) : ''; };
const ejFotoSrc = ex => { const k = EJ_FOTO[ex]; return k ? `${k[0] === 'e' ? 'ejercicios' : 'calentamiento'}/${k.slice(1)}.webp` : ''; };
const ejFoto = (ex, cl = '') => { const s = ejFotoSrc(ex); if (!s && EJ_REAL[ex] && typeof wmFoto === 'function') return wmFoto(EJ_REAL[ex], 'ejReal' + (cl ? ' ' + cl : '')); return s ? `<img class="ejFoto${cl ? ' ' + cl : ''}" src="${s}" alt="${esc(typeof T === 'function' ? T(ex) : ex)}" width="800" height="600" loading="lazy" decoding="async">` : ''; };
// lo que se ve en cada ejercicio: la foto propia; si la foto es de un momento (la real, o de la 80 en adelante), también el dibujo animado; si no hay foto, el dibujo
const ejMedio = ex => (ejFotoSrc(ex) || EJ_REAL[ex] ? ejFoto(ex) : '') + (EJ_FOTO[ex] && !/^e([89]\d|\d{3})$/.test(EJ_FOTO[ex]) ? '' : typeof ejAnim === 'function' ? ejAnim(ex) : '');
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
  patinaje: 'Posición baja, empuje lateral completo y recuperación de la pierna, primero sin patines (imitaciones) y luego en curva y recta.',
  bmx: 'Salidas desde la rampa con el semáforo, pedaleo de pie a máxima cadencia y paso de saltos y peraltes a baja velocidad.',
  general: 'Técnica de los ejercicios básicos (sentadilla, bisagra de cadera, empuje y tracción) con poco peso, despacio y bien.' };
const ENT_MODO = { natacion: 'nadando', ciclismo: 'en bici', patinaje: 'patinando', bmx: 'en bici', triatlon: 'nadando, en bici o corriendo', combate: 'saltando la comba o con el saco', pesas: 'en bici estática o caminando rápido' };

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
  let n, obj, int = entRpeTxt(r), rows, nota = '', plio = 0;
  const men = !!a && !esAdulto(a), nino = +a?.age > 0 && +a.age < 12;   // menores o sin edad: hasta el 80 % del 1RM y 5 repeticiones o más; menores de 12, sin cargas
  if (p.type === 'Fuerza') {
    if (nuevo || nino) { n = 'Fuerza básica'; obj = 'Aprender los movimientos y hacer más fuertes los músculos y los tendones, con tu peso o con mancuernas.';
      rows = [['Sentadilla goblet', '3 × 10', 60], ['Puente de glúteos', '3 × 12', 60], ['Zancada hacia atrás', '2 × 8 por pierna', 60], ['Flexiones', '3 × 6–10', 60], ['Remo con mancuerna', '3 × 10 por brazo', 60], ['Plancha', '3 × 30 s', 60]];
      nota = 'Elige un peso con el que la última repetición cueste pero salga bien. Nunca llegues al fallo: si la técnica se rompe, para.'; }
    else if (f === 'G' || (!f && r <= 6) || men && (f === 'E' || (!f && r <= 8))) { n = 'Fuerza general'; obj = 'Ganar músculo y fuerza en todo el cuerpo para aguantar el entrenamiento que viene.';
      rows = [['Sentadilla', '4 × 8 (≈70 % del 1RM)', 120], ['Peso muerto rumano', '3 × 8', 120], ['Zancada búlgara', '3 × 8 por pierna', 60], ['Press de banca', '3 × 8', 120], ['Dominadas', '3 × 6–8', 120], ['Nórdico', '2 × 5', 120], ['Plancha lateral', '2 × 30 s por lado', 60]];
      nota = 'Te deben quedar 2–3 repeticiones en reserva en cada serie.'; }
    else if (f === 'E' || (!f && r <= 8 && r > 6)) { n = 'Fuerza máxima'; obj = 'Subir la fuerza máxima: pocas repeticiones con mucho peso y descansos largos.';
      rows = [['Sentadilla', '4 × 4–5 (80–85 % del 1RM)', 180], ['Peso muerto rumano', '3 × 5', 120], ['Zancada búlgara', '3 × 6 por pierna', 120], ['Press de banca', '4 × 5', 180], ['Dominadas', '4 × 5', 120], ['Nórdico', '3 × 4', 120]];
      nota = 'Descansa de verdad entre series (2–3 min). Si la barra va muy lenta, baja un poco el peso.'; }
    else { n = 'Fuerza explosiva'; obj = 'Convertir la fuerza en potencia: mover cargas moderadas lo más rápido posible.';
      rows = [[nivel === 'avanzado' && !men ? 'Cargada colgante' : 'Salto con mancuernas', nivel === 'avanzado' && !men ? '4 × 3' : '4 × 4 (10–20 % de tu peso)', 120], ['Sentadilla', men ? '3 × 5 rápida (≈70 % del 1RM)' : '3 × 3 rápida (70–75 % del 1RM)', 180], ['Lanzamiento de balón medicinal', '3 × 5', 60], ['Dominadas', '3 × 4', 120], ['Nórdico', '2 × 4', 120]];
      nota = 'Cada repetición, a máxima velocidad. Cuando notes que va más lenta, termina la serie.'; }
    if (ENT_EXTRA[k]) rows.push(ENT_EXTRA[k]);
    if (f === 'C' && !nuevo) { rows = rows.slice(0, 4); nota += ' En temporada: lejos del partido (3–4 días antes) y sin llegar cansado.'; }
  } else if (p.type === 'Pliometría') {
    // la sesión sale de la etapa del atleta en «Pliometría» (plio.js): nunca pasa de lo que permiten su edad, su fuerza y sus lesiones
    ({ n, obj, rows, nota } = pmEnt(p, a, f, nivel, baja ? (f === 'T' ? 2 : 1) : 0) || { n: 'Saltos básicos', obj: '', rows: [], nota: '' });
    plio = 1;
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
  if (baja && rows.length && !plio && !['Partido', 'Resistencia', 'Técnica', 'Otro'].includes(p.type)) rows = rows.map(([e, d, s]) => [e, entMenos(d, f === 'T' ? 2 : 1), s]);
  const pre = !baja || ['Partido', 'Descanso', 'Otro'].includes(p.type) ? '' : ctx?.desc ? (['Resistencia', 'Técnica'].includes(p.type) ? 'Semana de descarga: un poco menos de tiempo, misma calidad.' : 'Semana de descarga: una serie menos en cada ejercicio, misma técnica.')
    : f === 'T' ? (['Resistencia', 'Técnica'].includes(p.type) ? 'Puesta a punto: la mitad de tiempo, la misma intensidad.' : 'Puesta a punto: la mitad de series, la misma intensidad.') : '';
  return { n, obj, int, rows, nota, pre, warm: !['Descanso', 'Otro', 'Partido'].includes(p.type) };
}

// ---------- pantalla ----------
function entShow() { if (mode !== 'entreno') return; entDibuja(); }
const ENT_TABS = { hoy: ['Hoy', 'inicio', 'Qué toca hoy, cómo hacerlo y por qué'], clase: ['Clase', 'pesa', 'Una sesión completa, ejercicio por ejercicio'],
  gym: ['Gimnasio', 'rayo', 'Tu rutina de gimnasio por días de la semana'], plio: ['Pliometría', 'sube', 'De la fuerza a los saltos, por etapas'], plan: ['Plan', 'cal', 'La temporada planificada por fases'], aprende: ['Aprende', 'brujula', 'Lo que sabe un entrenador profesional'] };
// el atleta entrena solo: su pestaña Clase es su sesión individual; el entrenador arma clases de grupo e individuales
const entTabs = () => perf === 'coach' || esCoach() ? ENT_TABS : { ...ENT_TABS, clase: ['Mi sesión', 'pesa', 'Tu entrenamiento individual: en el gimnasio o con ejercicios de tu deporte'] };
function entDibuja() {
  const c = $('#entApp'); if (!c || mode !== 'entreno') return;
  const ENT_TABS = entTabs(), K = Object.keys(ENT_TABS); if (!K.includes(ENT.v)) ENT.v = 'hoy';
  if (ENT.v === 'gym' && typeof gymRecupera === 'function') gymRecupera();
  const i = K.indexOf(ENT.v), i0 = K.indexOf(ENT.antes ?? ENT.v), nueva = ENT.antes !== ENT.v; ENT.antes = ENT.v;
  const b = v => `<button data-ev="${v}" class="${ENT.v === v ? 'on' : ''}"><svg class="ic"><use href="#i-${ENT_TABS[v][1]}"/></svg><span>${ENT_TABS[v][0]}</span></button>`;
  // pulso que late en la cabecera: una línea de electrocardiograma
  const ecg = '0,20 30,20 38,20 44,8 50,32 56,4 62,26 68,20 100,20 130,20 138,20 144,8 150,32 156,4 162,26 168,20 200,20';
  c.innerHTML = `<div class="entHero"><div class="entAura" aria-hidden="true"><i></i><i></i><i></i></div>`
    + `<div class="entMarca" aria-hidden="true"><span class="entAnillo"></span><svg class="ic"><use href="#i-brujula"/></svg></div>`
    + `<div class="entTit"><small>${perf === 'coach' || esCoach() ? 'Tu asistente para planificar' : 'Tu entrenador personal'}</small><h2>${ENT_TABS[ENT.v][0] === 'Hoy' ? 'Entrenador' : esc(ENT_TABS[ENT.v][0])}</h2><p>${esc(ENT_TABS[ENT.v][2])}</p></div>`
    + `<svg class="entEcg" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="${ecg}"/></svg></div>`
    + `<nav class="seg entSeg" style="--n:${K.length};--i:${i0};--c:${i0 % 3};--r:${Math.floor(i0 / 3)}"><span class="entInd" aria-hidden="true"></span>${K.map(b).join('')}</nav>`
    + `<div class="entCuerpo${nueva ? ' entEntra' : ''}">${ENT.v === 'plan' ? entPlanHtml() : ENT.v === 'aprende' ? entAprendeHtml() : ENT.v === 'clase' ? clHtml() : ENT.v === 'gym' ? gymHtml() : ENT.v === 'plio' && typeof pmHtml === 'function' ? pmHtml() : entHoyHtml()}</div>`;
  const nav = c.querySelector('.entSeg'); if (i0 !== i) requestAnimationFrame(() => requestAnimationFrame(() => { nav.style.setProperty('--i', i); nav.style.setProperty('--c', i % 3); nav.style.setProperty('--r', Math.floor(i / 3)); }));
  entEnlaza(c); if (ENT.v === 'clase') clEnlaza(c); if (ENT.v === 'gym') gymEnlaza(c); if (ENT.v === 'plio' && typeof pmEnlaza === 'function') pmEnlaza(c);
}
const entIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const entChip = f => `<span class="entChip" style="--fc:${ENT_FASES[f].c}">${esc(ENT_FASES[f].n)}</span>`;

function entHoyHtml() {
  const a = athlete(); if (!a) return '';
  const td = dayKey(Date.now()), st = entSt(), nivel = st.nivel, ctx = entFaseDe(a, td), sp = SPORTS[sportOf(a)];
  const p = db.plans.find(x => x.id === planId(td, a.id)), done = db.sessions.some(x => x.athlete === a.id && dayKey(x.date) === td);
  const yo = perf === 'atleta' || a.id === selfId(), quien = yo ? 'tú' : a.name;
  let h = (typeof srAvisoEtapa === 'function' ? srAvisoEtapa(a) : '') + `<div class="entCab"><div><small>${esc(eFecha(td, { weekday: 'long', day: 'numeric', month: 'long' }))}</small><h2>${yo ? 'Tu entrenamiento de hoy' : `Hoy de ${esc(a.name)}`}</h2></div>`
    + `<label class="entNiv">Nivel<select id="entNivel">${Object.entries(ENT_NIV).map(([k, [n]]) => `<option value="${k}"${k === nivel ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  if (!sp) h += `<p class="entAviso">${entIco('alerta', 'aw')}Elige ${yo ? 'tu deporte' : 'su deporte'} para que los ejercicios se adapten. <button data-edep class="entMini">Elegir deporte</button></p>`;
  if (ctx) h += `<div class="entFase" style="--fc:${ENT_FASES[ctx.f].c}"><p>${entChip(ctx.f)}${ctx.desc ? '<span class="entChip" style="--fc:#8fa39a">Semana de descarga</span>' : ''}${ctx.sem ? `<small>Semana ${ctx.sem} de ${ctx.tot} · mesociclo ${ctx.meso}</small>` : ''}</p>${ctx.bl && entBl(ctx.G?.mod)?.[ctx.f] ? `<p><b>${esc(entTx(entBl(ctx.G.mod)[ctx.f][0]))}.</b> ${esc(entBl(ctx.G.mod)[ctx.f][2])}</p>` : `<p><b>${esc(entFz(ctx.G?.mod, ctx.f).que)}.</b> ${esc(entFz(ctx.G?.mod, ctx.f).por)}</p>`}${ctx.pd ? `<p class="mut">${ctx.pd === 'E' ? 'Semana específica: más corta e intensa, parecida a competir.' : 'Semana general: más volumen y esfuerzo moderado.'}</p>` : ''}${ctx.desc ? `<p class="mut">${ENT_DESC}</p>` : ''}</div>`;
  // cómo llega hoy
  const rd = readiness(a.id), hay = rd.why.length > 0;
  const est = !hay ? null : rd.lv === 0 ? ['r', 'Hoy llegas bastante por debajo de lo normal.', 'Haz la versión suave: calentamiento, técnica y 20–30 min tranquilos. Nada al máximo. Si te duele algo, no lo entrenes y consulta a un profesional.']
    : rd.lv === 1 ? ['y', 'Hoy llegas un poco por debajo de lo normal.', 'Baja un poco: una serie menos en cada ejercicio y el esfuerzo 1–2 puntos menos.']
    : ['g', 'Hoy llegas bien.', 'Entrena como está planificado.'];
  h += `<div class="entEst">${est ? `<p><i class="dot ${est[0]}" aria-hidden="true"></i><b>${est[1]}</b> ${est[2]}</p><p class="mut">${rd.why.map(([, t]) => esc(t)).join(' · ')}</p>`
    : `<p>${entIco('corazon')}<b>¿Cómo ${yo ? 'llegas' : 'llega'} hoy?</b> Con el bienestar de 1 minuto o un CMJ, la sesión se ajusta a ${yo ? 'tu' : 'su'} estado.</p>`}
    <div class="vBtns izq"><button data-eir="bienestar">Registrar el bienestar</button><button data-eir="cmj">Medir un CMJ</button><button data-ica>${entIco('rayo')}Pregunta al entrenador (IA)</button></div></div>`;
  if (!p) {
    const enMacro = ctx?.G || Object.keys(st.macros).length;
    h += `<div class="entSes"><h3>${entIco('luna')}${enMacro ? 'Hoy no hay sesión: descanso' : 'Hoy no hay nada planificado'}</h3>`
      + (enMacro ? `<p>${entSesion({ type: 'Descanso' }, a, ctx, nivel).obj} Duerme bien, come variado y bebe agua. Un paseo o movilidad suave también valen.</p>`
        : coach() && perf === 'atleta' ? '<p>Tu entrenador todavía no ha planificado este día. Mientras tanto puedes hacer el calentamiento preventivo o descansar.</p>'
        : `<p>Arma el plan de la temporada y cada día ${yo ? 'te diré' : 'verás'} qué toca, cómo hacerlo y por qué.</p><div class="vBtns izq"><button class="mark set" data-ev="plan">${perf === 'coach' || esCoach() ? 'Armar el macrociclo' : 'Crear mi plan'}</button></div>`) + '</div>';
  } else {
    const S = entSesion(p, a, ctx, nivel), rt = p.rt && db.routines.find(r => r.id === p.rt);
    const rows = rt ? rt.rows.map(([ex, s, r, pc]) => [ex, `${s} × ${r}${pc ? ` al ${pctDe(a, pc)} % del 1RM` : ''}`, 120]) : S.rows;
    h += `<div class="entSes"><p class="entTipo">${esc(p.type === 'Partido' ? S.n : p.type)}${done ? ` <span class="entOk">${entIco('ok')}Hecha</span>` : ''}</p><h3>${esc(rt ? rt.name : S.n)}</h3>`
      + `<p><b>Para qué:</b> ${esc(S.obj)}</p>`
      + (p.type !== 'Descanso' ? `<div class="entDatos"><span><small>Duración</small><b>${p.min ? `${p.min} min` : '—'}</b></span><span><small>Esfuerzo</small><b>${p.rpe ? `${p.rpe}/10` : '—'}</b></span></div><p class="mut">${esc(S.int)}</p>` : '')
      + (S.warm ? `<details class="entPaso"><summary><b>1. Calentamiento</b><small>10–15 min</small></summary><p>Trote suave, movilidad de cadera y tobillos, y 3–4 aceleraciones progresivas. El calentamiento preventivo (FIFA 11+) reduce las lesiones si lo haces 2 o más veces por semana.</p><button class="entMini" data-eir="calent">Abrir el calentamiento preventivo</button></details>` : '')
      + rows.map(([ex, d, s], i) => `<details class="entPaso"${st.nivel === 'nuevo' && i === 0 ? ' open' : ''}><summary><b>${S.warm ? i + 2 : i + 1}. ${esc(ex)}</b><small><span>${esc(d)}</span>${s ? `<span> · descanso ${s >= 120 ? s / 60 + ' min' : s + ' s'}</span>` : ''}</small></summary>${ejMedio(ex)}${ejVideo(ex)}<p>${esc(ENT_EJ[ex] || (rt ? 'Ejercicio de la rutina de tu entrenador.' : d))}</p></details>`).join('')
      + (S.warm ? `<details class="entPaso"><summary><b>${rows.length + 2}. Vuelta a la calma</b><small>5–10 min</small></summary><p>Trote o pedaleo muy suave y estiramientos suaves de lo que más trabajaste. Bebe agua.</p></details>` : '')
      + (S.nota || S.pre ? `<p class="entNota">${entIco('nota')}${S.pre ? `<b>${esc(S.pre)}</b> ` : ''}${esc(S.nota)}</p>` : '')
      + (p.type !== 'Descanso' && !done && (rows.length || p.type !== 'Pliometría') ? `<div class="vBtns izq"><button class="mark set" data-egs>${entIco('play')}Empezar la sesión guiada</button><button data-eclase>${entIco('pesa')}Ver la clase completa de hoy</button></div>` : '')
      + '</div>';
  }
  if (typeof rpHoy === 'function') h += rpHoy(a);
  // esta semana
  const L = eLunes(td), wk = [...Array(7).keys()].map(i => eMas(L, i));
  h += `<h3 class="entH3">${yo ? 'Tu semana' : 'Su semana'}</h3><div class="entSem">` + wk.map((d, i) => {
    const q = db.plans.find(x => x.id === planId(d, a.id)), hecho = db.sessions.some(x => x.athlete === a.id && dayKey(x.date) === d);
    return `<div class="${d === td ? 'hoy' : ''}${q ? '' : ' libre'}"><small>${DSEM3[i]} ${+d.slice(8)}</small><b>${q ? esc(q.type === 'Partido' ? (SPORTS[sportOf(a)]?.t === 'eq' ? 'Partido' : 'Competición') : q.type) : (Object.keys(entSt().macros).length || ctx ? 'Descanso' : 'Sin plan')}</b>${q && q.type !== 'Descanso' ? `<small>${q.min} min · ${q.rpe}/10</small>` : ''}${hecho ? entIco('ok', 'ag') : ''}</div>`; }).join('') + '</div>';
  return h;
}

function entForm() {
  const a = athlete(), st = entSt(), ops = entParaOps(), para = ENT.f?.para ?? (ops.find(([k]) => st.macros[k])?.[0] || ops[0]?.[0]);
  const m = st.macros[para]?.o, g = para?.startsWith('g:') && db.groups.find(x => x.id === para.slice(2));
  const sport = ENT.f?.sport ?? m?.sport ?? (g?.sport || sportOf(a) || 'general');
  const td = dayKey(Date.now()), lunesSig = eMas(eLunes(td), 7);
  // sin plan guardado: las competencias que ya están en el Calendario de temporada (dentro de un año)
  const cal = db.events.filter(x => x.type === 'Competición' && !x.mt && dayKey(x.date) > eMas(td, 14) && dayKey(x.date) < eMas(td, 360) && entEvDe(x, para)).sort((x, y) => x.date < y.date ? -1 : 1)
    .slice(0, ENT_MAXC).map(x => ({ d: dayKey(x.date), n: (x.name || '').slice(0, 30), p: 'A' }));
  const comps = m ? entComps(m) : cal;
  return { para, sport, nivel: m?.nivel ?? st.nivel, ini: m?.ini ?? lunesSig, comps, fin: m?.fin ?? (comps.length ? '' : eMas(lunesSig, 16 * 7 - 1)),
    dias: m?.dias ?? 3, md: m?.md ?? 5, min: m?.min ?? 60, mod: m ? m.mod || 'tra' : 'auto', ...ENT.f };
}
// lista de competencias del formulario: fecha, nombre e importancia de cada una (todas opcionales)
function entCompsHtml(f, t) {
  const L = f.comps || [];
  return `<div class="entComps" id="entComps"><p class="entCompsT"><b>${t === 'eq' ? 'Competencias y partidos clave' : 'Competencias'}</b> <small class="mut">(opcional)</small></p>`
    + `<p class="mut">${t === 'eq' ? 'Agrega torneos o partidos importantes con su fecha y su nombre. La primera marca el inicio de la competición y, si pones el fin de la temporada, Ímpetu añade un partido cada semana en el día habitual. El día antes de cada una es de activación.'
      : 'Agrega las competencias de la temporada con su fecha y su nombre. Principal: llegas en tu mejor forma, con puesta a punto. Secundaria: se entrena a través de ella; el día antes es de activación y el siguiente, de recuperación.'}</p>`
    + L.map((c, i) => `<div class="entComp"><input type="date" class="cD" aria-label="Fecha" value="${esc(c.d || '')}"><input class="cN" maxlength="30" aria-label="Nombre" placeholder="Nombre, ej. Torneo regional" value="${esc(c.n || '')}">`
      + `<select class="cP" aria-label="Importancia"><option value="A"${c.p !== 'B' ? ' selected' : ''}>Principal</option><option value="B"${c.p === 'B' ? ' selected' : ''}>Secundaria</option></select>`
      + `<button class="entCx" data-cx="${i}" aria-label="Quitar">${entIco('no')}</button></div>`).join('')
    + (L.length < ENT_MAXC ? `<button id="entCMas" class="entMini">+ Añadir competencia</button>` : '') + '</div>';
}
function entPlanHtml() {
  const a = athlete(); if (!a) return '';
  const st = entSt(), conCoach = perf === 'atleta' && coach(), esC = perf === 'coach' || esCoach();
  if (conCoach && !Object.keys(st.macros).length) return entPlanAtleta(a);
  const f = entForm(), t = SPORTS[f.sport]?.t || 'pot', guardado = st.macros[f.para];
  const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  let h = `<div class="entCab"><div><small>${esC ? 'Periodización por deporte' : 'Tu plan de la temporada'}</small><h2>${esC ? 'Macrociclo' : 'Crear mi plan'}</h2></div></div>`
    + `<p class="mut">${esC ? 'Elige el deporte, las fechas y cuántos días entrenan. Ímpetu reparte la temporada en fases, mesociclos y semanas con su carga, y lo pasa al Planificador semanal y al Calendario de temporada.'
      : 'Responde 6 preguntas. Ímpetu reparte tu temporada en fases y cada día te dice qué toca, cómo hacerlo y por qué.'}</p>`
    + (typeof db === 'object' && db.rol ? `<p class="mut entAyu">Este macrociclo es del entrenador principal: puedes verlo y generar una vista previa, pero solo él lo aplica o lo quita.</p>` : '');
  h += `<div class="entForm">`
    + (esC && entParaOps().length > 1 ? `<label>Para${sel('entPara', entParaOps(), f.para)}</label>` : '')
    + `<label>Deporte${sel('entDep', Object.entries(SPORTS).map(([k, x]) => [k, x.n]), f.sport)}</label>`
    + `<label>Nivel${sel('entNiv', Object.entries(ENT_NIV).map(([k, [n, d]]) => [k, `${n}: ${d}`]), f.nivel)}</label>`
    + `<label>Modelo de planificación${sel('entMod', [['auto', 'Automático: el que mejor encaja'], ...Object.entries(ENT_MOD).filter(([k]) => !ENT_EQ.includes(k) || t === 'eq').map(([k, [n, a]]) => [k, `${n} (${a})`])], ENT_EQ.includes(f.mod) && t !== 'eq' ? 'auto' : f.mod)}</label>`
    + `<label>Empieza el<input type="date" id="entIni" value="${f.ini}"></label>`
    + `<label>${t === 'eq' ? 'Fin de la temporada' : 'Termina el'}<input type="date" id="entFin" value="${f.fin || ''}"><small class="mut">${f.comps?.length ? 'Opcional si pones competencias' : 'Sin competencias, el plan llega hasta esta fecha'}</small></label>`
    + (t === 'eq' ? `<label>Día de partido habitual${sel('entMd', DSEM.map((d, i) => [i, d]), f.md)}</label>` : '')
    + `<label>Días de entrenamiento por semana${sel('entDias', [2, 3, 4, 5, 6].map(n => [n, String(n)]), f.dias)}</label>`
    + `<label>Minutos por sesión${sel('entMin', [30, 45, 60, 75, 90, 120].map(n => [n, `${n} min`]), f.min)}</label>`
    + `</div>` + entCompsHtml(f, t)
    + `<div class="vBtns izq"><button class="mark set" id="entVer">Ver el plan</button>${guardado ? '<button id="entQuitar">Quitar el macrociclo</button>' : ''}</div>`;
  if (ENT.msg) h += `<p class="entMsg">${ENT.msg}</p>`;
  const nuevos = guardado && esC ? entFaltan(f.para) : [];
  if (nuevos.length) h += `<p class="entAviso">${entIco('alerta', 'aw')}<span>${nuevos.length === 1 ? `<b translate="no">${esc(nuevos[0].name)}</b> <span>entró al equipo después de aplicar este macrociclo y no tiene sus sesiones.</span>` : `<b>${nuevos.length}</b> <span>atletas entraron al equipo después de aplicar este macrociclo y no tienen sus sesiones.</span>`}</span></p><div class="vBtns izq"><button id="entNuevos">Darles las sesiones que quedan</button></div>`;
  const G = ENT.prev || (guardado && entGenCache(guardado));
  if (!ENT.prev && typeof srBloqueHtml === 'function') h += srBloqueHtml(f.para);   // ¿funcionó la etapa? (registro.js)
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
    + (W.every(w => !w.n) ? '<p>Todavía no hay sesiones planificadas.</p>' : '') + (typeof srBloqueHtml === 'function' ? srBloqueHtml('a:' + a.id) : '');
}
function entVista(G, aplicado) {
  const o = G.o, n = G.S.length, mx = Math.max(...G.S.map(s => s.ua), 1), Wd = 12, X0 = 26, H = 110, top = 18;
  let svg = `<svg class="entGraf" viewBox="0 0 ${X0 + n * Wd + 6} ${top + H + 34}" role="img" aria-label="Carga semanal del macrociclo">`;
  G.fases.forEach(x => { const i0 = G.S.findIndex(s => s.lunes === x.desde); svg += `<rect x="${X0 + i0 * Wd}" y="0" width="${x.n * Wd}" height="12" rx="3" fill="${ENT_FASES[x.f].c}" opacity=".85"/>`
    + (x.n >= 3 ? `<text x="${X0 + i0 * Wd + 3}" y="9" font-size="8" fill="#06231a">${G.mod === 'atr' && ENT_BL[x.f] ? (x.n >= 5 ? ENT_BL[x.f][0] : ENT_BL[x.f][0].slice(0, 5) + '.') : G.mod === 'ccs' && ENT_CCS[x.f] && G.S[i0]?.bl ? ENT_CCS[x.f][1] : x.f === 'T' ? 'P. a punto' : x.f === 'G' ? 'General' : x.f === 'E' ? 'Específica' : x.f === 'P' ? 'Precomp.' : x.f === 'C' ? 'Competitiva' : 'Transición'}</text>` : ''); });
  [0, .5, 1].forEach(v => svg += `<line x1="${X0}" x2="${X0 + n * Wd}" y1="${top + H - v * H}" y2="${top + H - v * H}" stroke="var(--line)" stroke-width=".5"/><text x="${X0 - 3}" y="${top + H - v * H + 3}" font-size="7" text-anchor="end" fill="var(--mut)">${Math.round(mx * v)}</text>`);
  let mes = '';
  G.S.forEach((s, i) => { const h = s.ua / mx * H, x = X0 + i * Wd;
    svg += `<rect x="${x + 1.5}" y="${top + H - h}" width="${Wd - 3}" height="${h}" rx="2" fill="${ENT_FASES[s.f].c}" opacity="${s.desc ? .45 : .95}"><title>${esc(eFecha(s.lunes))}: ${Math.round(s.ua)} UA</title></rect>`;
    const ms = eFecha(s.lunes, { month: 'short' }); if (ms !== mes) { mes = ms; svg += `<text x="${x + 1}" y="${top + H + 11}" font-size="7.5" fill="var(--mut)">${esc(ms)}</text>`; }
    if (s.ses.some(z => z.meta)) svg += `<path d="M${x + Wd / 2} ${top + H + 15} l0 14 M${x + Wd / 2} ${top + H + 15} l7 3 l-7 3" stroke="var(--tx)" stroke-width="1.2" fill="var(--tx)" opacity="${s.ses.some(z => z.meta === 1) ? 1 : .45}"/>`; });
  const pts = G.S.map((s, i) => `${X0 + i * Wd + Wd / 2},${top + H - s.rpe / 10 * H}`).join(' ');
  svg += `<polyline points="${pts}" fill="none" stroke="var(--tx)" stroke-width="1.2" stroke-dasharray="3 2" opacity=".8"/></svg>`;
  const totS = G.S.reduce((x, s) => x + s.ses.filter(z => z.type !== 'Partido').length, 0), pico = G.S.reduce((x, s) => s.ua > x.ua ? s : x);
  let h = `<div class="entVista"><h3 class="entH3">${aplicado ? 'Macrociclo aplicado' : 'Vista previa'}</h3>`
    + `<div class="entDatos"><span><small>Semanas</small><b>${n}</b></span><span><small>Mesociclos</small><b>${G.mesos}</b></span><span><small>Sesiones</small><b>${totS}</b></span><span><small>Semana más cargada</small><b>${Math.round(pico.ua)} UA</b></span></div>`
    + entModHtml(G) + `<div class="entGrafBox">${svg}</div><p class="mut entLey"><span><i style="background:var(--mut)"></i>Barras: carga de la semana (minutos × RPE). Más claras: semanas de descarga.</span><span><i class="lin"></i>Línea: intensidad media (RPE).</span>${G.C.map(c => `<span>${entIco('bandera')}<b${c.n ? ' translate="no"' : ''}>${esc(entCompNom(G, c))}</b>, <span translate="no">${esc(eFecha(c.d))}</span>${c.p === 'B' ? ' <small>(secundaria)</small>' : ''}</span>`).join('')}${G.C.length ? '' : '<span>Sin competencias: preparación general y específica hasta el final del plan.</span>'}</p>`;
  h += '<h3 class="entH3">Fases</h3><div class="entFases">' + G.fases.map(x => {
    const S = G.S.filter(s => s.f === x.f && s.lunes >= x.desde && s.lunes <= x.hasta), w0 = S.find(s => !s.desc) || S[0], Fz = entFz(G.mod, x.f), w1 = w0.pd && S.find(s => !s.desc && s.pd && s.pd !== w0.pd), ms = [...new Set(S.map(s => s.meso))], nd = S.filter(s => s.desc).length;
    return `<details class="entFase" style="--fc:${ENT_FASES[x.f].c}"><summary>${entChip(x.f)}<small>${esc(eFecha(x.desde))} – ${esc(eFecha(x.hasta))} · ${x.n} ${x.n === 1 ? 'semana' : 'semanas'}</small></summary>`
      + (entBl(G.mod)?.[x.f] && S[0]?.bl ? `<p><b>${esc(entTx(entBl(G.mod)[x.f][0]))}.</b> ${esc(entBl(G.mod)[x.f][2])}</p>` : `<p><b>${esc(Fz.que)}.</b> ${esc(Fz.por)}</p>`)
      + (S[0]?.cb ? `<p class="mut">${esc(entTx('Campana estructural'))} ${[...new Set(S.map(z => z.cb))].join(', ')}: ${esc(entTx(Fz.ori || ''))}.</p>` : '')
      + (G.mod === 'est' ? `<p class="mut">${esc(entTx('Fuerza coadyuvante'))}: ${esc(entTx(ENT_COAD[x.f]))}.</p>` : '')
      + (S[0]?.pr ? `<p class="mut">${esc(entTx('Momento del juego'))}: ${[...new Set(S.map(z => z.pr))].map(z => esc(entTx(z))).join(' · ')}.</p>` : '')
      + (ms.length > 1 || nd ? `<p class="mut">${ms.length} ${ms.length === 1 ? 'mesociclo' : 'mesociclos'}${nd ? `, ${nd} ${nd === 1 ? 'semana' : 'semanas'} de descarga` : ''}.</p>` : '')
      + [w0, w1].filter(Boolean).map(w => `<p class="mut" style="margin-bottom:4px">${w.pd ? (w.pd === 'E' ? 'Semana específica (microciclo):' : 'Semana general (microciclo):') : 'Semana tipo (microciclo):'}</p><div class="entSem">${[...Array(7).keys()].map(i => { const z = w.ses.find(y => eDia(y.d) === i);
        return `<div class="${z ? '' : 'libre'}"><small>${DSEM3[i]}</small><b>${z ? esc(z.type === 'Partido' ? (G.t === 'eq' ? 'Partido' : 'Competición') : z.type) : 'Descanso'}</b>${z ? `<small>${z.min} min · ${z.rpe}/10</small>` : ''}${z && G.mod === 'est' && ENT_SIS[z.type] ? `<small>${esc(entTx(ENT_SIS[z.type]))}</small>` : ''}</div>`; }).join('')}</div>`).join('') + '</details>';
  }).join('') + '</div>';
  const M = entTabla(G);
  h += `<h3 class="entH3">Tabla del macrociclo</h3><p class="mut">Todo el plan semana a semana: periodos, mesociclos, volumen, intensidad, carga, densidad, contenidos, días de test y qué test hacer, competencias y controles.</p>`
    + `<div class="vBtns izq"><button id="entXls">${entIco('descargar')}Descargar en Excel</button><button id="entPdf">${entIco('nota')}Imprimir o guardar en PDF</button></div>`
    + `<details class="entTabBox"><summary>Ver la tabla aquí</summary><div class="entTabScroll">${entTablaHtml(M)}</div><div class="entTabNotas">${entNotasHtml(M)}</div></details>`;
  if (typeof clMacroHtml === 'function') h += clMacroHtml(G);
  const A = entObjetivo(o.para);
  h += `<div class="vBtns izq"><button class="mark set" id="entApl">${aplicado ? 'Volver a aplicar' : A.length > 1 ? `Aplicar a ${A.length} atletas` : 'Aplicar el plan'}</button>${aplicado ? '<button id="entPlanif">Ver el Planificador semanal</button>' : ''}</div>`
    + '<p class="mut">Aplicar pone cada sesión en el Planificador semanal (le llega a la app de cada atleta unido al equipo) y las fases en el Calendario de temporada. Después puedes cambiar cualquier día a mano.</p></div>';
  return h;
}

// tarjeta del modelo de planificación del plan
function entModHtml(G) {
  const m = ENT_MOD[G.mod || 'tra']; if (!m) return '';
  let x = '';
  if (G.mod === 'atr') x = `<ul class="ejPasosL">${Object.values(ENT_BL).map(([n, d]) => `<li><b>${esc(n)}:</b> ${esc(d)}</li>`).join('')}</ul>`;
  else if (G.mod === 'tac') x = `<p class="mut">${esc('Morfociclo: día +1 recuperación · −4 tensión (fuerza en espacio reducido) · −3 duración (espacio grande) · −2 velocidad · −1 activación · partido.')}</p>`
    + `<p class="mut">${esc('Momentos del juego, uno por mesociclo')}: ${ENT_PRIN.map(esc).join(' · ')}.</p>`;
  else if (G.mod === 'ond') x = `<p class="mut">${esc('Días de fuerza')}: ${Object.values(ENT_FZD).map(esc).join(' · ')}.</p>`;
  else if (G.mod === 'ccs') x = `<ul class="ejPasosL">${Object.values(ENT_CCS).map(([n, , d]) => `<li><b>${esc(entTx(n))}:</b> ${esc(d)}</li>`).join('')}</ul>`;
  else if (G.mod === 'tsc') x = `<p class="mut">${esc('Cada 2 semanas de carga hay 1 de recuperación: menos volumen y la misma intensidad.')}</p>`;
  else if (G.mod === 'cam') x = `<p class="mut">${esc(entTx('Campanas en este plan'))}: ${new Set(G.S.map(s => s.cb).filter(Boolean)).size}.</p><p class="mut">${esc('Direcciones condicionantes: fuerza, resistencia y base general. Direcciones determinantes: técnica, velocidad y trabajo específico de tu deporte.')}</p>`;
  else if (G.mod === 'pen') x = `<p class="mut">${esc('Semana general: más volumen y esfuerzo moderado. Semana específica: más corta, intensa y parecida a competir.')}</p>`;
  else if (G.mod === 'est') x = `<p class="mut">${esc('Capacidad preferente de cada día: 4 días antes del partido condicional (fuerza), 3 días antes condicional y bioenergética, 2 días antes cognitiva (técnica y táctica), la víspera coordinativa (velocidad) y el día después socioafectiva y recuperación.')}</p>`
    + `<p class="mut">${esc(entTx('Fuerza coadyuvante'))}: ${['G', 'E', 'P', 'C'].map(f => esc(entTx(ENT_COAD[f]))).filter((v, i, a) => a.indexOf(v) === i).join(' · ')}.</p>`;
  else if (G.mod === 'inv') x = `<ul class="ejPasosL">${['G', 'E', 'P'].map(f => `<li><b>${esc(entTx(ENT_MODF.inv[f].que))}:</b> ${esc(ENT_MODF.inv[f].por)}</li>`).join('')}</ul>`;
  return `<details class="entPaso entModC"><summary>${entIco('brujula')}<b>${esc(m[0])}</b> <small class="mut">(${esc(m[1])})</small></summary><p>${esc(m[2])}</p><p><b>${esc(entTx('Por qué este modelo'))}:</b> ${esc(m[3])}</p>${x}</details>`;
}
const ENT_LECC = [
  ['¿Qué es periodizar?', 'Es ordenar el entrenamiento en el tiempo para llegar en tu mejor forma al momento importante. No se entrena igual todo el año: primero se construye la base, luego se lleva a lo que pide tu deporte, se afina y se compite. Después se descansa y se empieza otro ciclo.'],
  ['Macrociclo, mesociclo y microciclo', 'El macrociclo es la temporada entera (o el camino hasta una competición). Se divide en mesociclos de 3–4 semanas con un objetivo cada uno, y cada mesociclo en microciclos: las semanas, con sus sesiones día a día.'],
  ['El esfuerzo: la escala RPE de 0 a 10', 'RPE es lo duro que sientes una sesión o una serie. 1–2: muy suave. 3–4: suave, hablas sin problema. 5–6: moderado, hablas con frases cortas. 7–8: duro, solo unas palabras; en fuerza te quedan 2–3 repeticiones. 9: muy duro. 10: el máximo. Al terminar cada sesión, Ímpetu te pregunta el RPE.'],
  ['La carga de entrenamiento', 'Carga = minutos × RPE de la sesión (Foster). Una hora a RPE 6 son 360 unidades. Sumando la semana sabes cuánto entrenaste de verdad y puedes compararlo con lo planificado.'],
  ['Por qué hay semanas de descarga', 'El entrenamiento cansa y el cuerpo se adapta mientras se recupera. Por eso el plan baja el volumen cada 3–4 semanas y deja la intensidad parecida. Es lo que más usan los entrenadores; no hay una frecuencia exacta demostrada. Si llegas muy cansado, adelántala; bajar el volumen funciona mejor que parar del todo.'],
  ['Subir poco a poco', 'Tu cuerpo se adapta mejor si la carga sube de a poco. En corredores, lo que más se asoció a lesiones fue hacer una sola carrera mucho más larga que las del último mes. Ímpetu sube la carga de forma gradual y te avisa cuando la de los últimos 7 días es mucho mayor que la de las 4 semanas anteriores.'],
  ['Dormir y comer', 'Dormir 7–9 horas (más si eres adolescente) y comer suficiente, con carbohidratos alrededor del entrenamiento y proteína en cada comida, es parte del plan. Sin eso, el entrenamiento rinde menos.'],
  ['Cuándo parar', 'Para si sientes un dolor agudo o que va a más, mareo, falta de aire fuera de lo normal o dolor en el pecho, y consulta a un profesional de la salud. Las molestias musculares de los días siguientes son normales; el dolor en una articulación no lo es.'],
  ['Cómo arma Ímpetu el macrociclo', 'Divide el tiempo hasta tu competición en preparación general, específica y precompetitiva (más larga la general en deportes de resistencia), con mesociclos de 3 semanas de carga y 1 de descarga (2 + 1 en principiantes). Antes de la competición importante baja el volumen a la mitad manteniendo la intensidad (puesta a punto, Bosquet 2007). En deportes de equipo, la semana de temporada se organiza alrededor del partido: fuerza 4 días antes, lo más intenso 3 días antes y activación corta el día anterior. Es una propuesta de partida: el entrenador la ajusta.'],
  ['Varias competencias o ninguna', 'Puedes poner todas las competencias de la temporada, cada una con su nombre y su fecha. Las principales son las que importan: llegas a ellas con puesta a punto, y si entre dos principales hay 10 semanas o más, el plan descansa y vuelve a construir la forma (doble pico). Las secundarias se usan como entrenamiento: el día antes es suave y el siguiente, de recuperación. Si no pones ninguna, el plan es solo de preparación hasta la fecha de fin.'],
  ['Modelos de planificación', 'No hay una sola forma de periodizar. La tradicional (Matveyev) va de lo general a lo específico y es la más segura para empezar. La de bloques ATR (Issurin) concentra el trabajo en bloques cortos de acumulación, transformación y realización, y encaja con varias competencias. La periodización táctica (Frade) entrena todo jugando, con una semana tipo que se repite alrededor del partido. La ondulante cambia la carga de un día a otro y va bien para la fuerza sin competición fija. Las cargas concentradas (Verkhoshansky) meten mucha fuerza en un bloque y aprovechan su efecto retardado. Las altas cargas (Tschiene) mantienen la intensidad alta todo el año. Las campanas estructurales (Forteza) suben y bajan el volumen hacia cada competencia, de lo condicionante a lo determinante. La pendular (Arosiev y Kalinin) alterna semanas generales y específicas. El entrenamiento estructurado (Seirul·lo), para equipos, da a cada día una capacidad preferente. La inversa empieza por la intensidad y suma el volumen al final. Ímpetu elige el modelo según tu deporte, tu nivel y tus competencias, y puedes cambiarlo en «Modelo de planificación».']];
function entAprendeHtml() {
  return `<div class="entCab"><div><small>Para entender tu entrenamiento</small><h2>Aprende</h2></div></div>` + (typeof sabAprendeHtml === 'function' ? sabAprendeHtml() + `<h3 class="sabT">${esc('Cómo se arma tu entrenamiento')}</h3>` : '') + ENT_LECC.map(([t, p], i) => `<details class="entPaso"><summary><b>${esc(t)}</b></summary><p>${esc(p)}</p></details>`).join('')
    + '<p class="mut">Ímpetu orienta y no sustituye a un entrenador ni a un profesional de la salud.</p>';
}

// ---------- acciones ----------
function entLee() {
  const v = id => $('#' + id)?.value;
  const comps = [...document.querySelectorAll('#entComps .entComp')].map(r => ({ d: r.querySelector('.cD').value, n: r.querySelector('.cN').value.slice(0, 30), p: r.querySelector('.cP').value }));
  return { para: v('entPara') ?? entForm().para, sport: v('entDep'), nivel: v('entNiv'), ini: v('entIni'), comps,
    fin: v('entFin') || '', dias: +v('entDias'), md: v('entMd') != null ? +v('entMd') : 5, min: +v('entMin'), mod: v('entMod') || 'auto' };
}
function entEnlaza(c) {
  const on = (s, f) => c.querySelectorAll(s).forEach(b => b.onclick = f);
  on('[data-ev]', e => { ENT.v = e.currentTarget.dataset.ev; ENT.msg = ''; entDibuja(); scrollTo({ top: 0 }); });
  $('#entNivel')?.addEventListener('change', e => { const s = entSt(); s.nivel = e.target.value; entGuarda(s); entDibuja(); });
  on('[data-edep]', () => typeof editSport === 'function' && editSport(athlete(), false).then(() => entDibuja()));
  on('[data-eir]', e => { const k = e.currentTarget.dataset.eir;
    if (k === 'cmj') return VACIO_ACC.cmj();
    const t = TOOLS.find(x => x.t.startsWith(k === 'calent' ? 'Calentamiento preventivo' : 'Bienestar diario')); vIr('tools'); if (t) toolOpen(t); });
  on('[data-egs]', () => entGuiada(athlete()));
  on('[data-eclase]', () => { ENT.v = 'clase'; ENT.msg = ''; if (typeof clArmaAuto === 'function') clArmaAuto(); entDibuja(); scrollTo({ top: 0 }); });
  // plan
  // en la lista de competencias no se redibuja al cambiar un campo, así el toque en el siguiente campo no se pierde
  c.querySelectorAll('#entComps input, #entComps select').forEach(x => x.onchange = () => { ENT.f = entLee(); ENT.msg = ''; c.querySelector('.entMsg')?.remove();
    if (ENT.prev) { ENT.prev = null; c.querySelector('.entVista')?.remove(); } });
  c.querySelectorAll('.entForm:not(.clForm):not(.gymForm) select, .entForm:not(.clForm):not(.gymForm) input').forEach(x => x.onchange = () => { ENT.f = entLee(); ENT.prev = null; ENT.msg = '';
    if (x.id === 'entPara') { ENT.f = { para: ENT.f.para }; }
    entDibuja(); });
  on('#entCMas', () => { const o = entLee(), L = o.comps, u = [...L].map(c => c.d).filter(Boolean).sort().at(-1);
    if (L.length >= ENT_MAXC) return; L.push({ d: u ? eMas(u, 21) : eMas(eLunes(o.ini || dayKey(Date.now())), 12 * 7 + 5), n: '', p: 'A' });
    ENT.f = o; ENT.prev = null; ENT.msg = ''; entDibuja(); [...document.querySelectorAll('#entComps .cN')].pop()?.focus(); });
  on('[data-cx]', e => { const o = entLee(); o.comps.splice(+e.currentTarget.dataset.cx, 1); ENT.f = o; ENT.prev = null; ENT.msg = ''; entDibuja(); });
  on('#entVer', () => { const o = entLee(), err = entValida(o); ENT.f = o; ENT.msg = err; ENT.prev = err ? null : entGenera(o); entDibuja();
    if (!err) $('.entVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  on('#entApl', async () => { const G = ENT.prev || entGenCache(entSt().macros[entForm().para]); if (!G) return;
    const err = await entAplica(G); const ns = G.S.reduce((x, s) => x + s.ses.length, 0) * entObjetivo(G.o.para).length;
    ENT.prev = null; ENT.f = null; ENT.msg = err || `Listo: ${ns} sesiones en el Planificador semanal y ${G.fases.length} fases en el Calendario de temporada.`;
    if (!err && typeof sonido === 'function') sonido('sesion'); entDibuja(); });
  on('#entQuitar', () => entQuita(entForm().para));
  on('#entNuevos', () => { const n = entCompleta(entForm().para); ENT.msg = n ? `Listo: ${n === 1 ? '1 atleta tiene' : n + ' atletas tienen'} ya las sesiones que quedan del macrociclo.` : ''; if (n && typeof sonido === 'function') sonido('sesion'); entDibuja(); });
  const gVista = () => ENT.prev || entGenCache(entSt().macros[entForm().para]);
  on('#entXls', () => { const G = gVista(); if (G) entDescarga(G); });
  on('#entPdf', () => { const G = gVista(); if (G) entImprime(G); });
  // clases de cada sesión: semana, categoría, nivel y material (se guardan con el macrociclo); abrir una clase en «Clase»; imprimir la semana
  c.querySelectorAll('.entClF select').forEach(x => x.onchange = () => { const G = gVista(); if (!G) return;
    if (x.id === 'entClSem') ENT.clSem = +x.value;
    else { const st = entSt(), q = (st.clp ||= {})[G.o.para] ||= {}; q[{ entClCat: 'cat', entClNiv: 'nivel', entClMat: 'mat' }[x.id]] = x.value; entGuarda(st); }
    entDibuja(); });
  on('[data-encl]', e => { const G = gVista(), s = G?.S[ENT.clSem]; if (!s) return;
    if (clMacroAbre(G, s, s.ses[+e.currentTarget.dataset.encl])) { ENT.v = 'clase'; ENT.msg = ''; entDibuja(); scrollTo({ top: 0 }); } });
  on('#entClPdf', () => { const G = gVista(); if (G && G.S[ENT.clSem]) clMacroImprime(G, ENT.clSem); });
  on('#entPlanif', () => { const t = TOOLS.find(x => x.t.startsWith('Planificador semanal')); vIr('tools'); if (t) toolOpen(t); });
}
// sesión guiada con los pasos explicados (usa el diálogo de la sesión guiada de app.js)
function entGuiada(a) {
  const td = dayKey(Date.now()), p = db.plans.find(x => x.id === planId(td, a.id)); if (!p) return;
  const st = entSt(), S = entSesion(p, a, entFaseDe(a, td), st.nivel), rt = p.rt && db.routines.find(r => r.id === p.rt);
  const rows = rt ? rt.rows.map(([ex, s, r, pc]) => [ex, `${s} × ${r}${pc ? ` al ${pctDe(a, pc)} % del 1RM` : ''}`, 120]) : S.rows;
  if (p.type === 'Pliometría' && !rows.length) return;   // hoy sin saltos: no hay sesión guiada ni CMJ de control
  const sr = typeof srTxt === 'function' && (rt || p.type === 'Fuerza');   // con series que anotar (registro.js)
  if (typeof srPend === 'function' && srPend(a)) return;
  const paso = ([ex, d, s], i) => [ex, `${ejMedio(ex)}${ejVideo(ex)}<b>${esc(d)}</b><br>${esc(ENT_EJ[ex] || '')}${s ? `<br><span class="mut">Descanso entre series: ${s >= 120 ? s / 60 + ' min' : s + ' s'}.</span>` : ''}`, s >= 60 ? Math.round(s / 60) * 60 : 0, 0, '', !sr ? undefined : rt ? srRt(a, rt.rows[i], p.rpe) : srTxt(a, [ex, d, s], p.rpe) || undefined];
  if (GS?.aid !== a.id || GS.ent !== td) GS = { aid: a.id, ent: td, type: p.type, t0: Date.now(), i: 0, end: 0, S: [
    ...(S.warm ? [['Calentamiento', 'Trote suave, movilidad de cadera y tobillos, y 3–4 aceleraciones progresivas.', 600]] : []),
    ...(['Fuerza', 'Pliometría', 'Velocidad'].includes(p.type) ? [['CMJ de control', '3 saltos con la cámara. Si bajan más de lo normal, la app te avisa y conviene bajar la carga.', 0, 1]] : []),
    ...rows.map(paso),
    ...(S.warm ? [['Vuelta a la calma', '5 min muy suaves y estiramientos suaves.', 300]] : [])] };
  gsAbre();
}
// botón en la pantalla Hoy y en la tarjeta del entrenador
function entBoton() { return `<div class="entB"><button data-ent>${entIco('brujula')}${perf === 'coach' || esCoach() ? 'Entrenador: qué toca hoy y cómo darlo' : 'Tu entrenador: qué toca y cómo hacerlo'}</button><button data-ica>${entIco('rayo')}Pregunta al entrenador (IA)</button></div>`; }
document.addEventListener('click', e => { if (e.target.closest?.('[data-ent]')) { ENT.v = 'hoy'; vIr('entreno'); } });
if (mode === 'home') renderHome();   // el botón del Entrenador aparece en Hoy (antes refresh() rehacía también Medir y Progreso)

// ---------- Tabla del macrociclo: la misma información en pantalla, en Excel (.xlsx) y para imprimir o guardar en PDF ----------
// Periodos y tipos de mesociclo y microciclo según la nomenclatura clásica (Matveyev; Bompa y Buzzichelli 2018).
// Las semanas de test y de controles son una propuesta: semana 1 (diagnóstico), semanas de descarga (control) y antes de competir.
const ENT_PER = { G: 'Preparatorio', E: 'Preparatorio', P: 'Competitivo', T: 'Competitivo', C: 'Competitivo', X: 'Transitorio' };
const ENT_ORI = { G: 'Volumen', E: 'Volumen e intensidad', P: 'Intensidad', T: 'Intensidad, poco volumen', C: 'Mantenimiento', X: 'Recuperación' };
const ENT_DENS = { G: '1:1', E: '1:2', P: '1:3', T: '1:3', C: '1:2', X: '—' };
const ENT_CAP = [['Fuerza', 'Fuerza'], ['Resistencia', 'Resistencia'], ['Velocidad', 'Velocidad'], ['Pliometría', 'Pliometría'], ['Técnica', 'Técnica y táctica'], ['Otro', 'Recuperación y otros deportes'], ['Partido', 'Partido o competición']];
const entTx = x => typeof T === 'function' ? T(x) : x;
function entTabla(G) {
  const o = G.o, S = G.S, n = S.length, tx = entTx, sp = SPORTS[o.sport] || SPORTS.general, eq = G.t === 'eq';
  const idx = f => S.findIndex(s => s.f === f), ult = f => S.findLastIndex(s => s.f === f), en = i => i >= 0 && i < n;
  const mxMin = Math.max(1, ...S.map(s => s.min)), mxUa = Math.max(1, ...S.map(s => s.ua));
  const sinPartido = s => s.ses.filter(z => z.type !== 'Partido');
  const iMeta = S.findIndex(s => s.ses.some(z => z.meta === 1)), m0 = S[0].meso;
  const mesoTipo = s => s.bl && entBl(G.mod)?.[s.f] ? entBl(G.mod)[s.f][1] : s.f === 'G' ? (s.meso === m0 ? 'Entrante' : 'Básico desarrollador') : s.f === 'E' ? (s.meso === m0 ? 'Entrante' : 'Básico estabilizador')
    : s.f === 'P' ? 'Precompetitivo' : s.f === 'T' ? 'Puesta a punto' : s.f === 'C' ? 'Competitivo' : 'Recuperación';
  const microTipo = (s, i) => s.desc || s.f === 'X' ? 'Recuperación' : s.ses.some(z => z.type === 'Partido') ? 'Competitivo' : s.f === 'T' ? 'Aproximación'
    : S[i + 1]?.desc && S[i + 1].meso === s.meso ? 'Choque' : 'Ordinario';
  const nivel = p => p >= .85 ? 'Muy alto' : p >= .65 ? 'Alto' : p >= .4 ? 'Medio' : 'Bajo';
  const zona = r => !r ? '—' : r <= 3 ? 'Muy bajo' : r <= 5 ? 'Bajo' : r <= 6.5 ? 'Medio' : r <= 7.5 ? 'Alto' : 'Muy alto';
  // semanas de test, competencias y controles
  const marca = (...L) => { const z = new Set(); L.flat().forEach(i => { if (en(i)) z.add(i); }); return S.map((_, i) => z.has(i) ? 1 : 0); };
  const descs = [], c0 = idx('C'), cMid = [];   // test en descarga: al cerrar cada etapa o si pasaron 7 semanas o más desde el anterior
  S.forEach((s, i) => { if (s.desc && (i - (descs.at(-1) ?? 0) >= 7 || !S.slice(i + 1).some(y => y.desc && y.f === s.f))) descs.push(i); });
  // tramos seguidos de cada fase (con varias competencias puede haber más de un ciclo de preparación)
  const tramos = []; S.forEach((s, i) => { const l = tramos.at(-1); if (l?.f === s.f) l.b = i; else tramos.push({ f: s.f, a: i, b: i }); });
  const de = f => tramos.filter(x => x.f === f), x0x = S.findIndex((s, i) => s.f === 'X' && S.slice(i).every(y => y.f === 'X')), x0 = x0x < 0 && !G.C.length ? S.length - 1 : x0x;
  de('C').forEach(x => { for (let i = x.a + 5; i <= x.b; i += 6) cMid.push(i); });
  const xMid = de('X').map(x => x.a).filter(i => i !== x0x), finEt = ['G', 'E', 'P'].flatMap(f => de(f).map(x => x.b));
  const preComp = idx('T') >= 0 ? idx('T') : iMeta >= 1 ? iMeta - 1 : -1;
  const tFis = marca(0, descs, cMid, xMid, x0), tTec = marca(0, finEt, xMid, x0), tBio = marca(0, de('E').map(x => x.a), preComp);
  const partidos = S.map(s => s.ses.filter(z => z.type === 'Partido' && !z.meta).length), fund = S.map(s => s.ses.filter(z => z.meta === 1).length);
  const secund = S.map(s => s.ses.filter(z => z.meta === 2).length), nomC = S.map(s => s.ses.filter(z => z.meta).map(z => G.C.find(c => c.d === z.d)).filter(Boolean).map(c => entCompNom(G, c, tx)).join(' · '));
  const okPrep = i => i >= 2 && en(i) && !S[i].desc && !partidos[i] && !fund[i];
  const prepE = ult('E'), prepP = S.findIndex((s, i) => s.f === 'P' && okPrep(i) && i < iMeta - 1 && i >= prepE + 2);
  // competencia de preparación sugerida solo si no pusiste otras
  const prepar = eq && partidos.some(Boolean) || G.C.length !== 1 ? S.map(() => 0) : marca(okPrep(prepE) ? prepE : -1, prepP);
  const pIni = idx('P') >= 0 ? idx('P') : c0, aSem = fund.map((x, i) => x ? i : -1).filter(i => i >= 1);
  const cMed = marca(0, de('P').map(x => x.a), pIni, x0), cNut = marca(0, pIni, c0 >= 0 && c0 !== pIni ? c0 : -1), cFis = marca(descs, x0), cPsi = marca(0, pIni, aSem.map(i => i - 1));
  const cap = k => S.map(s => s.ses.filter(z => z.type === k).reduce((a, z) => a + z.min, 0)), totMin = S.reduce((a, s) => a + s.min, 0);
  const sum = v => v.reduce((a, x) => a + (+x || 0), 0), media = v => { const w = v.filter(x => x); return w.length ? sum(w) / w.length : 0; };
  const fc = S.map(s => ENT_FASES[s.f].c), mesoMin = {}, mesoUa = {};
  S.forEach(s => { mesoMin[s.meso] = (mesoMin[s.meso] || 0) + s.min; mesoUa[s.meso] = (mesoUa[s.meso] || 0) + s.ua; });
  const R = [];
  const sec = k => R.push({ sec: tx(k) }), fila = (k, v, x = {}) => R.push({ k: tx(k), v, ...x });
  sec('Estructura');
  fila('Modelo de planificación', S.map(() => tx(ENT_MOD[G.mod || 'tra'][0])), { merge: 1, b: 1 });
  fila('Periodo', S.map(s => tx(ENT_PER[s.f])), { merge: 1, fill: fc, b: 1 });
  fila('Etapa', S.map(s => tx(ENT_FASES[s.f].n)), { merge: 1, fill: fc });
  fila('Mesociclo', S.map(s => s.meso), { merge: 1, key: S.map(s => s.meso), fill: fc, b: 1 });
  fila('Tipo de mesociclo', S.map(s => tx(mesoTipo(s))), { merge: 1, key: S.map(s => s.meso), fill: fc });
  if (S.some(s => s.pr)) fila('Momento del juego', S.map(s => s.pr ? tx(s.pr) : '—'), { merge: 1, key: S.map(s => s.meso) });
  if (S.some(s => s.ses.some(z => z.fz))) fila('Días de fuerza', S.map(s => s.ses.filter(z => z.fz).map(z => tx(ENT_FZD[z.fz])).join(' · ') || '—'));
  fila('Tipo de microciclo', S.map((s, i) => tx(microTipo(s, i))), { light: S.map(s => s.desc) });
  fila('Orientación de la carga', S.map(s => tx(s.desc ? 'Recuperación' : ENT_MODF[G.mod]?.[s.f]?.ori || ENT_ORI[s.f])), { merge: 1 });
  if (S.some(s => s.cb)) { fila('Campana estructural', S.map(s => s.cb || '—'), { merge: 1 });
    fila('Direcciones determinantes (%)', S.map(s => s.min ? s.ses.filter(z => entDeter(G.t, z)).reduce((a, z) => a + z.min, 0) / s.min : 0), { fmt: 'p' }); }
  if (S.some(s => s.pd)) fila('Microciclo pendular', S.map(s => tx(s.pd ? (s.pd === 'E' ? 'Específico' : 'General') : '—')));
  if (G.mod === 'est') { fila('Fuerza coadyuvante', S.map(s => tx(ENT_COAD[s.f])), { merge: 1 });
    fila('Capacidades preferentes', S.map(s => [...new Set(s.ses.map(z => ENT_SIS[z.type]).filter(Boolean))].map(tx).join(' · ') || '—')); }
  sec('Volumen, intensidad y densidad');
  fila('Frecuencia (sesiones por semana)', S.map(s => sinPartido(s).length), { tot: 'sum' });
  fila('Volumen de la semana (min)', S.map(s => s.min), { tot: 'sum', b: 1 });
  fila('Volumen (% de la semana máxima)', S.map(s => s.min / mxMin), { fmt: 'p' });
  fila('Volumen del mesociclo (min)', S.map(s => mesoMin[s.meso]), { merge: 1, key: S.map(s => s.meso) });
  fila('Intensidad media (RPE 0-10)', S.map(s => s.rpe ? Math.round(s.rpe * 10) / 10 : 0), { tot: 'media', fmt: 'd' });
  fila('Intensidad (%)', S.map(s => Math.round(s.rpe * 10) / 100), { fmt: 'p', tot: 'mediap' });
  fila('Nivel de intensidad', S.map(s => tx(zona(s.rpe))));
  fila('Carga de la semana (UA = min × RPE)', S.map(s => Math.round(s.ua)), { tot: 'sum', b: 1 });
  fila('Carga (% de la semana máxima)', S.map(s => s.ua / mxUa), { fmt: 'p' });
  fila('Nivel de carga', S.map(s => tx(nivel(s.ua / mxUa))));
  fila('Carga del mesociclo (UA)', S.map(s => Math.round(mesoUa[s.meso])), { merge: 1, key: S.map(s => s.meso) });
  fila('Densidad semanal (días con sesión : descanso)', S.map(s => { const d = new Set(s.ses.map(z => z.d)).size; return `${d}:${7 - d}`; }));
  fila('Densidad de la sesión (trabajo : pausa)', S.map(s => ENT_DENS[s.f]), { merge: 1 });
  sec('Contenidos (minutos por semana)');
  ENT_CAP.forEach(([k, nom]) => { const v = cap(k); if (sum(v)) fila(eq || k !== 'Partido' ? nom : 'Competición', v, { tot: 'sum', pct: sum(v) / Math.max(1, totMin), cero: 1 }); });
  sec('Test');
  fila('Test físicos', tFis, { tot: 'sum', mark: 1 });
  fila('Test técnico', tTec, { tot: 'sum', mark: 1 });
  fila('Salto y aterrizaje en vídeo', tBio, { tot: 'sum', mark: 1 });
  if (sum(prepar) + sum(partidos) + sum(fund) + sum(secund)) sec('Competencias');
  if (sum(prepar)) fila('Competencia de preparación (sugerida)', prepar, { tot: 'sum', mark: 1 });
  if (sum(partidos)) fila(eq ? 'Partidos' : 'Competencias', partidos, { tot: 'sum', mark: 1 });
  if (sum(fund)) fila(G.temporada && G.C.length === 1 ? 'Primer partido de la temporada' : sum(fund) > 1 ? 'Competencias principales' : 'Competición principal', fund, { tot: 'sum', mark: 2 });
  if (sum(secund)) fila('Competencias secundarias', secund, { tot: 'sum', mark: 1 });
  if (nomC.some(Boolean)) fila('Nombre de la competencia', nomC, { notr: 1 });
  sec('Controles');
  fila('Médico', cMed, { tot: 'sum', mark: 1 }); fila('Nutricionista', cNut, { tot: 'sum', mark: 1 });
  fila('Fisioterapia', cFis, { tot: 'sum', mark: 1 }); fila('Psicología', cPsi, { tot: 'sum', mark: 1 });
  R.forEach(r => { if (!r.v) return; if (r.tot === 'sum') r.t = sum(r.v); else if (r.tot === 'media') r.t = Math.round(media(r.v) * 10) / 10; else if (r.tot === 'mediap') r.t = media(r.v); });
  const quien = entObjetivo(o.para), nom = o.para?.startsWith('g:') ? `${tx('Equipo')} ${entParaNom(o.para)}` : o.para === 'todos' ? tx('Todos los atletas') : quien[0]?.name || '';
  const meta = !G.C.length ? tx('Sin competencias') : G.C.length === 1 ? `${entCompNom(G, G.C[0], tx)}: ${eFecha(G.C[0].d, { day: 'numeric', month: 'long', year: 'numeric' })}`
    : `${G.C.length} ${tx('competencias')}: ${G.C.map(c => `${entCompNom(G, c, tx)} (${eFecha(c.d)}${c.p === 'B' ? ', ' + tx('secundaria') : ''})`).join(', ')}`;
  return { G, S, R, tx,
    titulo: `${tx('Macrociclo')} · ${tx(sp.n)}${nom ? ' · ' + nom : ''}`,
    info: [`${tx('Nivel')}: ${tx(ENT_NIV[o.nivel][0])}`, `${tx('Del')} ${eFecha(S[0].lunes, { day: 'numeric', month: 'short', year: 'numeric' })} ${tx('al')} ${eFecha(G.fin, { day: 'numeric', month: 'short', year: 'numeric' })}`,
      meta, `${n} ${tx('semanas')}`, `${G.mesos} ${tx('mesociclos')}`, `${o.dias} ${tx('días por semana')}`, `${o.min} ${tx('min por sesión')}`],
    mes: S.map(s => eFecha(s.lunes, { month: 'long', year: 'numeric' })), fecha: S.map(s => eFecha(s.lunes)),
    notas: [['Qué test hacer', ''],
      ['Test físicos', tx(sp.tests) + '. ' + tx('En la semana 1 para saber de dónde partes, en la descarga que cierra cada etapa (como mucho cada 8 semanas), cada 6 semanas en competición y al terminar. Hazlos descansado, el mismo día de la semana y a la misma hora.')],
      ['Test técnico', tx('Una tarea fija de tu deporte con nota de 1 a 5 por aspecto (en Progreso). Al empezar y al final de cada etapa de preparación.')],
      ['Salto y aterrizaje en vídeo', tx('Salto en Medir y Valoración del aterrizaje (rodillas que se van hacia dentro). Al empezar, al pasar a la etapa específica y antes de competir.')],
      ['Controles', tx('Médico antes de empezar y antes de competir. Nutricionista al empezar y al pasar a competir. Fisioterapia en las semanas de descarga. Psicología al empezar, al pasar a competir y la semana antes de cada competición principal.')],
      ['Cómo leer la tabla', ''],
      ['Modelo de planificación', `${tx(ENT_MOD[G.mod || 'tra'][0])} (${tx(ENT_MOD[G.mod || 'tra'][1])}). ${tx(ENT_MOD[G.mod || 'tra'][2])}`],
      ['Volumen y carga', tx('El volumen son los minutos de la semana; la carga, minutos × RPE (Foster). Los porcentajes comparan cada semana con la semana más alta del macrociclo.')],
      ['Intensidad', tx('RPE medio de las sesiones de 0 a 10; el porcentaje es el RPE × 10.')],
      ['Densidad', tx('Semanal: días con sesión frente a días de descanso. De la sesión: proporción orientativa entre trabajo y pausa en los ejercicios intensos; las pausas crecen al subir la intensidad.')],
      ['Microciclos', tx('Ordinario: carga normal. Choque: la semana más exigente antes de una descarga. Recuperación: descarga. Aproximación: puesta a punto antes de competir. Competitivo: semana con partido o competición.')],
      ['', tx('Las fechas de test, competencias de preparación y controles son una propuesta: ajústalas a tu calendario. Ímpetu orienta y no sustituye a un entrenador ni a un profesional de la salud.')]]
      .map(([a, b]) => [a ? tx(a) : '', b]) };
}
// spans de celdas iguales seguidas (por la clave de la fila o por el texto) dentro de [a, b)
function entSpans(r, a, b) {
  const k = r.key || r.v, out = []; let i = a;
  while (i < b) { let j = i + 1; if (r.merge) while (j < b && k[j] === k[i]) j++; out.push([i, j - i]); i = j; }
  return out;
}
const entPct = x => `${Math.round(x * 100)} %`;
const entVal = (r, v) => r.cero && !v ? '' : r.fmt === 'p' ? entPct(v) : r.mark ? (v ? (r.mark === 2 ? '★' : '●') : '') : typeof v === 'number' ? fx(v, r.fmt === 'd' ? 1 : 0) : String(v);
function entTablaHtml(M, a = 0, b = M.S.length) {
  const span = (v, cl) => { const sp = []; let i = a; while (i < b) { let j = i + 1; while (j < b && v[j] === v[i]) j++; sp.push(`<th colspan="${j - i}"${cl ? ` class="${cl}"` : ''}>${esc(v[i])}</th>`); i = j; } return sp.join(''); };
  let h = `<table class="entTab"><thead><tr><th class="k">${esc(M.tx('Mes'))}</th>${span(M.mes, 'mes')}<th rowspan="3" class="tot">${esc(M.tx('Total'))}</th></tr>`
    + `<tr><th class="k">${esc(M.tx('Semana del'))}</th>${M.fecha.slice(a, b).map(x => `<th>${esc(x)}</th>`).join('')}</tr>`
    + `<tr><th class="k">${esc(M.tx('Microciclo'))}</th>${M.S.slice(a, b).map(s => `<th>${s.i + 1}</th>`).join('')}</tr></thead><tbody>`;
  M.R.forEach(r => {
    if (r.sec) return h += `<tr class="sec"><th class="k" colspan="${b - a + 2}">${esc(r.sec)}</th></tr>`;
    h += `<tr${r.b ? ' class="b"' : ''}><th class="k">${esc(r.k)}</th>` + entSpans(r, a, b).map(([i, c]) => {
      const v = r.v[i], st = r.fill ? ` style="--fc:${r.fill[i]}" class="f"` : r.mark && v ? ` class="m${r.mark}"` : r.light?.[i] ? ' class="l"' : '';
      return `<td${c > 1 ? ` colspan="${c}"` : ''}${st}${r.notr ? ' translate="no" class="nom"' : ''}>${esc(entVal(r, v))}</td>`; }).join('')
      + `<td class="tot">${r.t == null ? '' : esc(r.tot === 'mediap' ? entPct(r.t) : fx(r.t, r.tot === 'media' ? 1 : 0))}${r.pct != null ? ` <small>(${entPct(r.pct)})</small>` : ''}</td></tr>`;
  });
  return h + '</tbody></table>';
}
function entNotasHtml(M) { return M.notas.map(([a, b]) => !b ? `<h4>${esc(a)}</h4>` : `<p>${a ? `<b>${esc(a)}.</b> ` : ''}${esc(b)}</p>`).join(''); }
function entImprime(G) {
  const M = entTabla(G), n = M.S.length, P = 13, partes = [];
  for (let a = 0; a < n; a += P) partes.push([a, Math.min(n, a + P)]);
  $('#report').innerHTML = `<style>@page { size: A4 landscape; margin: 8mm; }</style><div class="entRep"><h1>${esc(M.titulo)}</h1><p>${M.info.map(esc).join(' · ')}</p>`
    + partes.map(([a, b], k) => `<section${k ? ' style="break-before:page"' : ''}>${partes.length > 1 ? `<h2>${esc(M.tx('Semanas'))} ${a + 1}–${b}</h2>` : ''}${entTablaHtml(M, a, b)}</section>`).join('')
    + `<section style="break-before:page">${entNotasHtml(M)}<p style="color:#888;font-size:9px">${esc(M.tx('Generado con Ímpetu el'))} ${new Date().toLocaleDateString(typeof LOC === 'string' ? LOC : undefined)}.</p></section></div>`;
  const t = document.title; document.title = `${M.titulo} ${dayKey(Date.now())}`;
  addEventListener('afterprint', () => { document.title = t; $('#report').innerHTML = ''; }, { once: true });
  window.print();
}

// --- Excel (.xlsx) sin librerías: hoja con estilos, celdas combinadas y paneles fijos, empaquetada en un zip sin compresión ---
const ENT_CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function entZip(F) {
  const te = new TextEncoder(), loc = [], cen = []; let off = 0;
  F.forEach(([name, txt]) => {
    const nb = te.encode(name), d = te.encode(txt); let c = 0xFFFFFFFF; for (const x of d) c = ENT_CRC[(c ^ x) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
    h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nb.length, true);
    const z = new DataView(new ArrayBuffer(46)); z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true);
    z.setUint16(14, 0x21, true); z.setUint32(16, c, true); z.setUint32(20, d.length, true); z.setUint32(24, d.length, true); z.setUint16(28, nb.length, true); z.setUint32(42, off, true);
    loc.push(new Uint8Array(h.buffer), nb, d); cen.push(new Uint8Array(z.buffer), nb); off += 30 + nb.length + d.length;
  });
  const cs = cen.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, F.length, true); e.setUint16(10, F.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...loc, ...cen, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const xCol = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - 1 - m) / 26; } return s; };
const xMezcla = (h, p) => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, f = x => Math.round(x + (255 - x) * p).toString(16).padStart(2, '0'); return (f(r) + f(g) + f(b)).toUpperCase(); };
function entXlsx(G) {
  const M = entTabla(G), n = M.S.length, fills = ['none', 'gray125'], xfs = ['0|0|0|0|0'], xfI = new Map([['0|0|0|0|0', 0]]);
  // estilo: fuente (0 normal, 1 negrita, 2 negrita blanca, 3 título, 4 gris), relleno, borde, alineación (0 izq, 1 centro), formato (0, 9 = %, 164 = 0.0)
  const fillI = c => { if (!c) return 0; const k = fills.indexOf(c); return k >= 0 ? k : fills.push(c) - 1; };
  const st = (font = 0, fill = '', bord = 1, al = 1, num = 0) => { const k = [font, fillI(fill), bord, al, num].join('|'); if (!xfI.has(k)) { xfI.set(k, xfs.length); xfs.push(k); } return xfI.get(k); };
  const rows = [], merges = []; let r = 0;
  const cell = (c, v, s) => v === '' || v == null ? `<c r="${xCol(c)}@R@" s="${s}"/>` : typeof v === 'number' ? `<c r="${xCol(c)}@R@" s="${s}"><v>${v}</v></c>` : `<c r="${xCol(c)}@R@" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
  const fila = (cs, ht) => { r++; rows.push(`<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${cs.join('').replaceAll('@R@', r)}</row>`); };
  const mrg = (c0, c1) => { if (c1 > c0) merges.push(`${xCol(c0)}${r}:${xCol(c1)}${r}`); };
  fila([cell(0, M.titulo, st(3, '', 0, 0))], 22); mrg(0, n + 2);
  fila([cell(0, M.info.join(' · '), st(4, '', 0, 0))]); mrg(0, n + 2);
  fila([]);
  const hdr = st(2, '15925F', 1, 1), hdrK = st(2, '15925F', 1, 0);
  { const cs = [cell(0, M.tx('Mes'), hdrK)]; let i = 0; while (i < n) { let j = i + 1; while (j < n && M.mes[j] === M.mes[i]) j++; cs.push(cell(i + 1, M.mes[i], hdr)); for (let k = i + 1; k < j; k++) cs.push(cell(k + 1, '', hdr)); i = j; }
    cs.push(cell(n + 1, M.tx('Total'), hdr), cell(n + 2, '%', hdr)); fila(cs, 18);
    i = 0; while (i < n) { let j = i + 1; while (j < n && M.mes[j] === M.mes[i]) j++; mrg(i + 1, j); i = j; } }
  fila([cell(0, M.tx('Semana del'), hdrK), ...M.fecha.map((x, i) => cell(i + 1, x, hdr)), cell(n + 1, '', hdr), cell(n + 2, '', hdr)]);
  fila([cell(0, M.tx('Microciclo'), hdrK), ...M.S.map((s, i) => cell(i + 1, s.i + 1, hdr)), cell(n + 1, '', hdr), cell(n + 2, '', hdr)]);
  const fijas = r;
  M.R.forEach(R => {
    if (R.sec) { const s = st(1, 'DDEFE6', 1, 0); fila([cell(0, R.sec, s), ...M.S.map((_, i) => cell(i + 1, '', s)), cell(n + 1, '', s), cell(n + 2, '', s)]); mrg(0, n + 2); return; }
    const cs = [cell(0, R.k, st(R.b ? 1 : 0, 'F4F6F5', 1, 0))];
    entSpans(R, 0, n).forEach(([i, c]) => {
      const v = R.v[i], fill = R.fill ? xMezcla(R.fill[i], .35) : R.mark && v ? (R.mark === 2 ? 'FFB547' : 'FFE08A') : R.light?.[i] ? 'EEF2F1' : '';
      const s = st(R.b || R.mark === 2 ? 1 : 0, fill, 1, 1, R.fmt === 'p' ? 9 : R.fmt === 'd' ? 164 : 0);
      cs.push(cell(i + 1, R.mark || R.cero ? (v || '') : v, s)); for (let k = 1; k < c; k++) cs.push(cell(i + 1 + k, '', s));
    });
    const sT = st(1, 'F4F6F5', 1, 1, R.tot === 'mediap' ? 9 : R.tot === 'media' ? 164 : 0);
    cs.push(cell(n + 1, R.t ?? '', sT), cell(n + 2, R.pct ?? '', st(0, 'F4F6F5', 1, 1, 9))); fila(cs);
    entSpans(R, 0, n).forEach(([i, c]) => { if (c > 1) mrg(i + 1, i + c); });
  });
  fila([]);
  M.notas.forEach(([a, b]) => { fila([cell(0, b ? (a ? `${a}. ${b}` : b) : a, st(b ? 0 : 1, '', 0, 2))], b ? 30 : 0); mrg(0, Math.min(n + 2, 16)); });
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
    + `<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="${fijas}" topLeftCell="B${fijas + 1}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>`
    + `<cols><col min="1" max="1" width="44" customWidth="1"/><col min="2" max="${n + 1}" width="12.5" customWidth="1"/><col min="${n + 2}" max="${n + 3}" width="9" customWidth="1"/></cols>`
    + `<sheetData>${rows.join('')}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}`
    + `<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="0" fitToHeight="0"/></worksheet>`;
  // segunda hoja: la clase de cada sesión, ejercicio por ejercicio
  let sheet2 = '';
  const CF = typeof clMacroFilas === 'function' ? clMacroFilas(G) : [];
  if (CF.length) {
    rows.length = 0; merges.length = 0; r = 0;
    const cab = ['Semana', 'Fecha', 'Día', 'Fase', 'Sesión', 'Bloque', 'Ejercicio', 'Volumen', 'Intensidad', 'Descanso', 'Tipo de carga', 'Vía energética', 'Min'].map(x => M.tx(x));
    fila([cell(0, M.tx('Clases de cada sesión') + ' · ' + M.titulo, st(3, '', 0, 0))], 22); mrg(0, 12);
    fila([]);
    fila(cab.map((x, i) => cell(i, x, hdr)), 18);
    const fij = r;
    CF.forEach(F => {
      if (F.cab) { const s = st(1, xMezcla(ENT_FASES[F.f].c, .35), 1, 0); fila(F.v.map((v, i) => cell(i, v, s))); mrg(5, 11); }
      else fila(F.v.map((v, i) => cell(i, v, st(i === 5 ? 1 : 0, '', 1, i === 12 ? 1 : 0))));
    });
    sheet2 = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
      + `<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="${fij}" topLeftCell="A${fij + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      + `<cols>${[8, 11, 10, 18, 18, 18, 34, 22, 26, 11, 22, 22, 6].map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
      + `<sheetData>${rows.join('')}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}`
      + `<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  }
  const fonts = ['<font><sz val="10"/><name val="Calibri"/></font>', '<font><b/><sz val="10"/><name val="Calibri"/></font>', '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>',
    '<font><b/><sz val="14"/><color rgb="FF15925F"/><name val="Calibri"/></font>', '<font><sz val="10"/><color rgb="FF555555"/><name val="Calibri"/></font>'];
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + `<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts><fonts count="${fonts.length}">${fonts.join('')}</fonts>`
    + `<fills count="${fills.length}">${fills.map(f => f === 'none' || f === 'gray125' ? `<fill><patternFill patternType="${f}"/></fill>` : `<fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>`
    + `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left', 'right', 'top', 'bottom'].map(x => `<${x} style="thin"><color rgb="FFC9D3CF"/></${x}>`).join('')}<diagonal/></border></borders>`
    + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">`
    + xfs.map(k => { const [f, fi, b, al, nm] = k.split('|').map(Number); return `<xf numFmtId="${nm}" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0"${nm ? ' applyNumberFormat="1"' : ''} applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${['left', 'center', 'left'][al]}" vertical="center" wrapText="1"/></xf>`; }).join('')
    + `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const hoja = xe(M.tx('Macrociclo')).slice(0, 31);
  return entZip([
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>${sheet2 ? '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' : ''}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${hoja}" sheetId="1" r:id="rId1"/>${sheet2 ? `<sheet name="${xe(M.tx('Clases')).slice(0, 31)}" sheetId="2" r:id="rId3"/>` : ''}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${sheet2 ? '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>' : ''}</Relationships>`],
    ['xl/styles.xml', styles], ['xl/worksheets/sheet1.xml', sheet], ...(sheet2 ? [['xl/worksheets/sheet2.xml', sheet2]] : [])]);
}
function entDescarga(G) {
  const nom = `impetu-macrociclo-${(G.o.sport || 'plan')}-${G.S[0].lunes}.xlsx`, url = URL.createObjectURL(entXlsx(G));
  Object.assign(document.createElement('a'), { href: url, download: nom }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
