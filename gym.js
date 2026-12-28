// ---------- Gimnasio: rutina semanal de fuerza por días, para un atleta o para un equipo ----------
// Usa utilidades de app.js ($, esc, db, athlete, selfId, perf, esCoach, uid, persist, refresh, dayKey, planId, rmOf, sportOf, GS, gsDraw, mmss, say),
// de entreno.js (entParaOps, entObjetivo, entParaNom, entIco, ENT_EXTRA, ejFoto, eLunes, eMas), de clase.js (clMedia, clDesc, CL_RMK, clT, clKgTxt, clEsC),
// de tecnica.js (clCatDeEdad, clNino), de guia.js (ejGuiaHtml), de salud.js (salUlt, salEstado, salAbre) y de gesto.js (gcGymFig, gcGymUlt, gcAbreGym).
// Solo usa ejercicios con animación y guía paso a paso (y foto cuando ya la hay).
// Dosis: ACSM (2009) para la progresión de fuerza e hipertrofia; Schoenfeld (2016, 2017) para volumen y descansos;
// Lloyd y cols. (2014) para niños y jóvenes; van Dyk (2019) para el nórdico; Harøy (2019) para el Copenhagen.

const GYM_KEY = 'saltolab_gym';
const GYM = { r: null };
const gymSt = () => { try { return { o: {}, apl: {}, ...JSON.parse(localStorage.getItem(GYM_KEY) || '{}') }; } catch { return { o: {}, apl: {} }; } };
const gymGuarda = st => { try { localStorage.setItem(GYM_KEY, JSON.stringify(st)); } catch {} };

const GYM_OBJ = {
  dep: ['Fuerza para tu deporte', 'Piernas, cadera y tronco fuertes, un ejercicio de potencia al empezar y ejercicios que previenen lesiones.'],
  hip: ['Ganar músculo', 'Entre 8 y 12 repeticiones por comodidad. Cuenta más llegar a 10 series o más por músculo a la semana y terminar cerca del fallo que el peso exacto.'],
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
  pot: { ini: [3, 6, 60, 4, 120], int: [4, 4, 70, 3, 150], ava: [5, 3, 70, 3, 180] },   // potencia: 30–70 % del 1RM (ACSM 2026)
  res: { ini: [2, 15, 50, 3, 45], int: [3, 15, 55, 2, 45], ava: [3, 20, 55, 2, 45] } };
const GYM_RPE = { dep: 7, hip: 8, fza: 8, pot: 7, res: 7 };
// ejercicios por patrón de movimiento y material (todos tienen foto, animación y guía)
const GYM_EJ = {
  rodilla: { gym: ['Sentadilla trasera', 'Zancada búlgara', 'Sentadilla goblet', 'Sentadilla frontal', 'Prensa de piernas', 'Subida al cajón', 'Zancada caminando', 'Zancada lateral'],
    manc: ['Sentadilla goblet', 'Zancada búlgara', 'Zancada hacia atrás', 'Subida al cajón', 'Zancada caminando', 'Zancada lateral'],
    pc: ['Sentadilla búlgara con peso corporal', 'Sentadilla con peso corporal', 'Zancada hacia atrás', 'Subida al cajón', 'Zancada caminando', 'Zancada lateral'] },
  cadera: { gym: ['Peso muerto rumano', 'Puente de glúteos', 'Peso muerto rumano con mancuernas', 'Peso muerto', 'Hip thrust con barra', 'Peso muerto a una pierna', 'Swing con pesa rusa', 'Curl femoral deslizante'],
    manc: ['Peso muerto rumano con mancuernas', 'Puente de glúteos', 'Puente de glúteos a una pierna', 'Peso muerto a una pierna', 'Swing con pesa rusa', 'Curl femoral deslizante'],
    pc: ['Puente de glúteos a una pierna', 'Puente de glúteos', 'Nórdico', 'Peso muerto a una pierna', 'Curl femoral deslizante'] },
  empuje: { gym: ['Press de banca', 'Press militar con mancuernas', 'Flexiones', 'Press inclinado con mancuernas', 'Press de banca con mancuernas', 'Fondos en paralelas', 'Press militar con barra'],
    manc: ['Press militar con mancuernas', 'Flexiones', 'Press de banca con mancuernas', 'Press inclinado con mancuernas', 'Fondos en banco'], pc: ['Flexiones', 'Flexiones con pies elevados', 'Fondos en banco'] },
  tiron: { gym: ['Dominadas', 'Remo con mancuerna', 'Remo invertido', 'Jalón al pecho', 'Remo con barra', 'Remo en polea baja'], manc: ['Remo con mancuerna', 'Remo invertido'], pc: ['Remo invertido', 'Dominadas', 'Remo con banda'] },
  pot: { gym: ['Cargada colgante', 'Lanzamiento de balón medicinal', 'Sentadilla con salto con barra', 'Saltos al cajón', 'Push press'], manc: ['Salto con mancuernas', 'Saltos al cajón', 'Lanzamiento de balón medicinal', 'Swing con pesa rusa'],
    pc: ['Sentadilla con salto', 'Saltos al cajón', 'Salto horizontal'] },
  tronco: { gym: ['Plancha', 'Paseo del granjero', 'Plancha lateral', 'Press Pallof', 'Dead bug', 'Rueda abdominal', 'Bird dog', 'Elevación de piernas colgado'],
    manc: ['Plancha', 'Paseo del granjero', 'Plancha lateral', 'Dead bug', 'Press Pallof', 'Bird dog'], pc: ['Plancha', 'Plancha lateral', 'Dead bug', 'Bird dog', 'Press Pallof'] },
  hombro: { gym: ['Rotación externa con banda', 'Face pull', 'Elevaciones laterales'], manc: ['Rotación externa con banda', 'Face pull', 'Elevaciones laterales'], pc: ['Rotación externa con banda', 'Face pull'] },
  brazo: { gym: ['Curl de bíceps con mancuernas', 'Extensión de tríceps por encima de la cabeza'], manc: ['Curl de bíceps con mancuernas', 'Extensión de tríceps por encima de la cabeza'], pc: ['Curl de bíceps con banda', 'Extensión de tríceps con banda'] },
  prev: null };   // prevención: según el deporte (gymPrev)
// los de la v285: una rutina hecha antes (sin o.v2) no los usa hasta que se arma otra, para que no cambie sola a mitad de las semanas
const GYM_N2 = new Set(['Zancada lateral', 'Curl femoral deslizante', 'Remo con banda', 'Elevaciones laterales', 'Curl de bíceps con banda', 'Extensión de tríceps con banda', 'Elevación de puntas de pie', 'Paso lateral con banda']);
const GYM_BAN = new Set(['Remo con banda', 'Curl de bíceps con banda', 'Extensión de tríceps con banda', 'Paso lateral con banda']);
const GYM_POR = {
  rodilla: 'Piernas fuertes para saltar, frenar y cambiar de dirección (cuádriceps y glúteos).',
  cadera: 'Glúteos e isquiotibiales: sprints más rápidos y menos lesiones en la parte de atrás del muslo.',
  empuje: 'Pecho, hombros y tríceps: empujar, lanzar y ganar los choques.',
  tiron: 'Espalda y bíceps: equilibra el empuje y protege los hombros.',
  pot: 'Aplicar fuerza rápido. Va al principio, cuando estás fresco, porque con fatiga se pierde velocidad.',
  tronco: 'Un tronco estable pasa la fuerza de las piernas a los brazos sin perderla.',
  hombro: 'Manguito rotador fuerte: hombros más estables al lanzar, golpear o nadar.',
  brazo: 'Bíceps y tríceps: más músculo en los brazos y codos más fuertes para empujar y tirar.' };
const GYM_POR_EJ = { 'Nórdico': 'Fortalece los isquiotibiales al alargarse: reduce cerca de la mitad sus lesiones (van Dyk 2019).',
  'Copenhagen': 'Aductores fuertes: menos problemas de ingle en deportes con cambios de dirección (Harøy 2019).',
  'Elevación de talones': 'Pantorrillas y tendón de Aquiles fuertes para correr y saltar más y con menos molestias.',
  'Rotación externa con banda': GYM_POR.hombro, 'Paseo del granjero': 'Agarre y tronco firmes mientras caminas con peso: fuerza que se usa en el deporte.',
  'Sentadilla isométrica en pared': 'Aguantar con las rodillas dobladas calma el dolor del tendón rotuliano y fortalece el cuádriceps sin impacto (Rio 2015).',
  'Face pull': 'Hombros atrás y manguito rotador fuerte: equilibra tanto press y protege los hombros.',
  'Press Pallof': 'El tronco aprende a no girar cuando una fuerza tira de él, como en un choque o un cambio de dirección.',
  'Peso muerto a una pierna': 'Glúteos e isquiotibiales de cada pierna por separado, con equilibrio: así se corre y se salta.',
  'Swing con pesa rusa': 'Extensión de cadera rápida y potente, la misma de un sprint o un salto.',
  'Zancada lateral': 'Fuerza para empujar y frenar de lado, que las sentadillas y las zancadas hacia delante trabajan menos.',
  'Curl femoral deslizante': 'Isquiotibiales al doblar la rodilla, sin máquina ni compañero.',
  'Elevación de puntas de pie': 'La parte de delante de la pierna: levanta la punta del pie al correr y ayuda a frenar cada apoyo.',
  'Paso lateral con banda': 'Glúteos del lado de la cadera: ayudan a que la rodilla no se vaya hacia dentro al aterrizar o cambiar de dirección.',
  'Elevaciones laterales': 'La parte de fuera del hombro, que los press trabajan menos.' };
// ejercicios de apoyo con dosis fija: [series, repeticiones a la vista, repeticiones cortas para la plantilla]
const GYM_ACC = { 'Plancha': [3, '30 s', '30 s'], 'Plancha lateral': [2, '25 s por lado', '25 s/lado'], 'Paseo del granjero': [3, '30 m', '30 m'],
  'Copenhagen': [2, '6 por lado', '6/lado'], 'Nórdico': [2, '5', '5'], 'Elevación de talones': [3, '12 por pierna', '12/pierna'],
  'Rotación externa con banda': [2, '12 por brazo', '12/brazo'], 'Puente de glúteos': [3, '12', '12'], 'Puente de glúteos a una pierna': [3, '10 por pierna', '10/pierna'],
  'Sentadilla isométrica en pared': [3, '30 s', '30 s'], 'Press Pallof': [3, '10 por lado', '10/lado'], 'Dead bug': [3, '8 por lado', '8/lado'], 'Bird dog': [3, '8 por lado', '8/lado'],
  'Rueda abdominal': [3, '8', '8'], 'Elevación de piernas colgado': [3, '10', '10'], 'Face pull': [3, '15', '15'],
  'Curl de bíceps con mancuernas': [3, '12', '12'], 'Extensión de tríceps por encima de la cabeza': [3, '12', '12'], 'Elevaciones laterales': [3, '12', '12'],
  'Curl de bíceps con banda': [3, '15', '15'], 'Extensión de tríceps con banda': [3, '15', '15'], 'Elevación de puntas de pie': [2, '15', '15'], 'Paso lateral con banda': [2, '10 por lado', '10/lado'] };
const GYM_PC = new Set(['Flexiones', 'Dominadas', 'Remo invertido', 'Sentadilla con peso corporal', 'Sentadilla búlgara con peso corporal', 'Puente de glúteos a una pierna', 'Nórdico',
  'Fondos en paralelas', 'Fondos en banco', 'Flexiones con pies elevados', 'Curl femoral deslizante']);
const GYM_UNI = { 'Zancada búlgara': 'pierna', 'Sentadilla búlgara con peso corporal': 'pierna', 'Zancada hacia atrás': 'pierna', 'Puente de glúteos a una pierna': 'pierna', 'Remo con mancuerna': 'brazo',
  'Subida al cajón': 'pierna', 'Zancada caminando': 'pierna', 'Zancada lateral': 'pierna', 'Peso muerto a una pierna': 'pierna' };
// ejercicios cuyo peso sale de otro 1RM: [1RM, % de ese 1RM]
const GYM_RMX = { 'Sentadilla con salto con barra': ['Sentadilla', 30] };
// ejercicios cuyo 1RM, si no se ha medido, se estima con otro: [1RM base, proporción, nota]
const GYM_RAT = { 'Sentadilla frontal': ['Sentadilla', .85, 'Si no has medido el 1RM de sentadilla frontal, se estima como el 85 % del de sentadilla.'],
  'Peso muerto': ['Peso muerto', 1, ''], 'Press militar con barra': ['Press de banca', .62, 'Si no has medido el 1RM de press militar, se estima como el 62 % del de press de banca.'] };
// métodos de series: cómo cambian las repeticiones y el peso de una serie a otra
const GYM_MET = {
  con: ['Series fijas', 'Todas las series con el mismo peso y las mismas repeticiones. Es lo más fácil de controlar y de hacer progresar.'],
  asc: ['Pirámide ascendente', 'El peso sube y las repeticiones bajan en cada serie. Las primeras series preparan y la última es la más pesada.'],
  desc: ['Pirámide descendente', 'Tras calentar, la serie más pesada va primero, cuando estás fresco; luego el peso baja y las repeticiones suben.'],
  tri: ['Pirámide doble', 'El peso sube hasta la serie más pesada y luego vuelve a bajar: fuerza y volumen en el mismo ejercicio.'],
  ola: ['Cargas en ola', 'Dos olas de tres series que suben de peso; la segunda ola va un poco más pesada, porque la primera prepara al sistema nervioso.'],
  clu: ['Series en racimo', 'Cada serie se parte en bloques de 2 repeticiones con 20 segundos de pausa: la barra se mueve más rápido y con mejor técnica (Tufano 2017).'],
  dro: ['Serie descendente (drop set)', 'En la última serie, al terminar, bajas el peso un 20 a 25 % y sigues sin descanso hasta quedarte a 1 repetición del fallo: mucho estímulo en poco tiempo (Schoenfeld 2017).'],
  rp: ['Descanso-pausa', 'En la última serie, al terminar, descansas 15 segundos y haces 2 o 3 repeticiones más; repites esa pausa una vez más.'],
  sup: ['Superseries', 'Un ejercicio de empuje y uno de tirón seguidos, con 30 segundos entre ellos: el mismo rendimiento en menos tiempo (Robbins 2010).'],
  cir: ['Circuito', 'Todos los ejercicios seguidos con 20 segundos entre uno y otro, y 2 minutos de descanso al acabar cada vuelta.'],
  con2: ['Contraste', 'Una serie pesada de piernas y, tras 4 minutos, saltos a máxima velocidad: la serie pesada ayuda a saltar más (Seitz y Haff 2016).'] };
const GYM_MET_AUTO = { dep: { ini: 'con', int: 'asc', ava: 'con2' }, hip: { ini: 'con', int: 'asc', ava: 'desc' }, fza: { ini: 'con', int: 'asc', ava: 'ola' },
  pot: { ini: 'con', int: 'clu', ava: 'con2' }, res: { ini: 'cir', int: 'cir', ava: 'cir' } };
// % del 1RM para unas repeticiones y repeticiones en reserva (Brzycki 1993)
const gymBrz = (r, rir) => Math.max(40, Math.round(100 * (1.0278 - .0278 * (r + rir)) / 2.5) * 2.5);
// lesiones activas: patrones y ejercicios que se quitan por zona
const GYM_LES = {
  'Tobillo': [['pot'], ['Zancada caminando', 'Zancada lateral', 'Subida al cajón', 'Elevación de talones', 'Elevación de puntas de pie', 'Paso lateral con banda', 'Paseo del granjero', 'Swing con pesa rusa']],
  'Pie': [['pot'], ['Zancada caminando', 'Zancada lateral', 'Subida al cajón', 'Elevación de talones', 'Elevación de puntas de pie', 'Paso lateral con banda', 'Paseo del granjero']],
  'Gemelo / Aquiles': [['pot'], ['Elevación de talones', 'Zancada caminando', 'Zancada lateral', 'Curl femoral deslizante', 'Subida al cajón']],
  'Rodilla': [['pot', 'rodilla'], ['Swing con pesa rusa']],
  'Cuádriceps': [['pot', 'rodilla'], []],
  'Isquiotibiales': [['pot', 'cadera'], ['Nórdico']],
  'Aductores': [['pot'], ['Copenhagen', 'Zancada lateral', 'Paso lateral con banda', 'Zancada búlgara', 'Zancada hacia atrás', 'Zancada caminando', 'Sentadilla búlgara con peso corporal']],
  'Cadera / ingle': [['pot'], ['Copenhagen', 'Zancada lateral', 'Paso lateral con banda', 'Zancada búlgara', 'Zancada hacia atrás', 'Zancada caminando', 'Sentadilla búlgara con peso corporal']],
  'Lumbar': [['pot'], ['Peso muerto', 'Peso muerto a una pierna', 'Peso muerto rumano', 'Peso muerto rumano con mancuernas', 'Sentadilla trasera', 'Sentadilla frontal', 'Remo con barra', 'Swing con pesa rusa',
    'Rueda abdominal', 'Paseo del granjero', 'Elevación de piernas colgado', 'Push press', 'Press militar con barra']],
  'Hombro': [['empuje'], ['Dominadas', 'Jalón al pecho', 'Cargada colgante', 'Lanzamiento de balón medicinal', 'Push press', 'Extensión de tríceps por encima de la cabeza', 'Extensión de tríceps con banda', 'Elevación de piernas colgado', 'Rueda abdominal', 'Elevaciones laterales']],
  'Codo / muñeca': [['empuje', 'tiron', 'brazo'], ['Plancha', 'Plancha lateral', 'Bird dog', 'Rueda abdominal', 'Elevación de piernas colgado', 'Paseo del granjero', 'Swing con pesa rusa', 'Cargada colgante', 'Push press', 'Lanzamiento de balón medicinal']],
  'Cabeza': [['pot'], []], 'Otra': [[], []] };
const GYM_LES_TXT = { 'Tobillo': 'los saltos, las zancadas y lo que carga el tobillo', 'Pie': 'los saltos, las zancadas y lo que carga el pie', 'Gemelo / Aquiles': 'los saltos, las zancadas y las elevaciones de talones',
  'Rodilla': 'los saltos y los ejercicios de rodilla', 'Cuádriceps': 'los saltos y los ejercicios de rodilla', 'Isquiotibiales': 'los saltos, el nórdico y los ejercicios de cadera',
  'Aductores': 'los saltos, el Copenhagen y las zancadas', 'Cadera / ingle': 'los saltos, el Copenhagen y las zancadas', 'Lumbar': 'los saltos y los ejercicios que cargan la espalda baja',
  'Hombro': 'los ejercicios de empuje y los que suben los brazos por encima de la cabeza', 'Codo / muñeca': 'los ejercicios de empuje, tirón y brazos, las planchas y lo que carga las manos o el agarre', 'Cabeza': 'los saltos y los lanzamientos' };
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
const gymPrev = sport => { const x = typeof ENT_EXTRA === 'object' && ENT_EXTRA[sport]?.[0], L = ['Nórdico', 'Copenhagen', 'Elevación de talones', 'Elevación de puntas de pie', 'Paso lateral con banda'];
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
  const o = { dias: 3, obj: 'dep', niv: 'int', mat: 'gym', min: 60, sem: 6, var: 0, met: 'auto', cam: {}, ...st.o };
  if (!esC) o.para = a ? 'a:' + a.id : '';
  else if (!ops.some(x => x[0] === o.para)) o.para = (ops.find(x => x[0].startsWith('g:')) || ops[0])?.[0] || '';
  if (o.met !== 'auto' && !GYM_MET[o.met]) o.met = 'auto';
  if (!GYM_DIAS[o.dias]) o.dias = 3; if (!GYM_OBJ[o.obj]) o.obj = 'dep'; if (!GYM_NIV[o.niv]) o.niv = 'int'; if (!GYM_MAT[o.mat]) o.mat = 'gym';
  return o;
}
function gymLee() {
  const v = id => $('#' + id)?.value, o = gymForm();
  return { ...o, dias: +v('gyDias') || o.dias, obj: v('gyObj') || o.obj, niv: v('gyNiv') || o.niv, mat: v('gyMat') || o.mat, min: +v('gyMin') || o.min,
    sem: +v('gySem') || o.sem, met: v('gyMet') || o.met, para: clEsC() ? v('gyPara') ?? o.para : o.para };
}

// ---------- la rutina ----------
function gymGenera(o0) {
  const o = { ...o0 }, A = entObjetivo(o.para), a1 = A[0], sport = sportOf(a1) || 'general';
  const ed = A.map(x => +x.age).filter(Boolean).sort((x, y) => x - y), cat = ed.length ? clCatDeEdad(ed[ed.length >> 1]) : 'adu';
  const sinEdad = A.filter(x => !(+x.age > 0));   // sin edad no se dan cargas de adulto
  const nino = clNino(cat), joven = ['sub14', 'sub16', 'sub18'].includes(cat) || sinEdad.length > 0, master = cat === 'mas' && !sinEdad.length, av = [];
  if (sinEdad.length) av.push((sinEdad.length === 1 ? 'Falta la fecha de nacimiento de ' + sinEdad[0].name : 'Falta la fecha de nacimiento de ' + sinEdad.length + ' atletas') + ': la rutina usa los topes de menores de 18 (hasta el 80 % del 1RM y 5 repeticiones o más). Escríbela en su ficha.');
  if (nino) { o.mat = 'pc'; if (o.obj === 'fza' || o.obj === 'hip') o.obj = 'dep'; av.push('Niños: rutina con su propio peso. La técnica y el juego van antes que la carga (Lloyd 2014).'); }
  const men = !nino && !joven ? A.filter(x => x.age && +x.age < 18) : [];
  if (men.length) av.push(`Menores de 18 en el grupo (${men.map(x => x.name).join(', ')}): como máximo el 80 % del 1RM y 5 repeticiones por serie. Sus kilos ya están ajustados.`);
  if (joven) av.push('Menores de 18: como máximo el 80 % del 1RM y 5 repeticiones por serie, siempre con supervisión y técnica perfecta (Lloyd 2014).');
  const pr0 = GYM_PR[o.obj][o.niv], prev = gymPrev(sport), pool = p => p === 'prev' ? prev : GYM_EJ[p][o.mat];
  // para cambiar un ejercicio: también valen los que piden menos material
  const pool2 = p => p === 'prev' ? prev : [...new Set([o.mat, ...(o.mat === 'gym' ? ['manc', 'pc'] : o.mat === 'manc' ? ['pc'] : [])].flatMap(m => GYM_EJ[p][m]))];
  const sinPot = o.obj === 'res' || o.obj === 'hip', hoy = dayKey(Date.now());
  // lesiones activas: a un deportista se le quitan los ejercicios que cargan la zona; en un equipo, se avisa quién debe saltarse qué
  const les = typeof injActive === 'function' ? (db.injuries || []).filter(x => injActive(x) && A.some(a => a.id === x.athlete)) : [], fuera = new Set(), patF = new Set();
  if (A.length === 1) les.forEach(x => { const [P, X] = GYM_LES[x.zone] || [[], []]; P.forEach(p => patF.add(p)); X.forEach(e => fuera.add(e));
    av.push(x.zone === 'Cabeza' ? 'Golpe en la cabeza registrado: nada de entrenamiento fuerte hasta que un médico lo autorice. La rutina quita los saltos y los lanzamientos.'
      : GYM_LES_TXT[x.zone] ? `Lesión activa (${x.zone}) hasta el ${new Date(Date.parse(x.date) + x.days * 864e5).toLocaleDateString(typeof LOC === 'string' ? LOC : undefined)}: la rutina quita ${GYM_LES_TXT[x.zone]}. Si algo duele, hay que parar y seguir lo que diga el médico o fisioterapeuta.`
      : 'Hay una lesión activa: evitar lo que cargue esa zona y seguir lo que diga el médico o fisioterapeuta.'); });
  else les.slice(0, 8).forEach(x => { const n = A.find(a => a.id === x.athlete)?.name || '';
    av.push(GYM_LES_TXT[x.zone] ? `${n} tiene una lesión activa (${x.zone}): que se salte ${GYM_LES_TXT[x.zone]}.` : `${n} tiene una lesión activa: que evite lo que cargue esa zona.`); });
  // fase del plan de hoy: en competición, puesta a punto, transición o descarga baja el volumen
  const fa = typeof entFaseDe === 'function' && a1 ? entFaseDe(a1, hoy) : null;
  const menos = fa?.desc ? 'mitad' : fa && ['C', 'T', 'X'].includes(fa.f) ? 'una' : '';
  if (fa?.desc) av.push('El plan marca semana de descarga: la mitad de las series con el mismo peso.');
  else if (fa?.f === 'C') av.push('El plan está en periodo competitivo: una serie menos en cada ejercicio y nada cerca del fallo, para llegar fresco a las competencias.');
  else if (fa?.f === 'T') av.push('El plan está en puesta a punto: una serie menos en cada ejercicio, mismo peso y velocidad alta.');
  else if (fa?.f === 'X') av.push('El plan está en transición: una serie menos y cargas cómodas, porque es tiempo de recuperar.');
  const metE = gymMetElige(o, { nino, menor: A.some(x => !esAdulto(x)) || joven });
  if (metE[1]) av.push(metE[1]);
  const D = gymSplit(o).map((t, k) => {
    const [n, slots] = GYM_DIA[t], usados = new Set(), E = [];
    let S = o.obj === 'pot' && !nino ? slots.flatMap(s => s[0] === 'pot' ? [s, ['pot', 'pot', s[2] + 1]] : [s]) : slots;
    if (o.obj === 'hip' && ['TA', 'TB', 'EM', 'TI', 'A', 'B', 'C'].includes(t)) S = [...S, ['brazo', 'acc', k]];
    S.forEach(([pat, rol, v], si) => {
      if (pat === 'pot' && sinPot || patF.has(pat)) return;
      const P = pool(pat).filter(x => !fuera.has(x) && (o.v2 || !GYM_N2.has(x))), sk = k + ':' + si, pide = o.cam?.[sk], off = +pide || 0; let ex = null;
      if (typeof pide === 'string' && !usados.has(pide) && !fuera.has(pide) && pool2(pat).includes(pide)) ex = pide;
      for (let j = 0; !ex && j < P.length; j++) { const c = P[(v + o.var + off + j) % P.length]; if (!usados.has(c)) { ex = c; break; } }
      if (!ex) return; usados.add(ex);
      const e = gymDosis(ex, pat, rol, o, pr0, { nino, joven, master, A }); e.sk = sk;
      if (menos && e.s > 1) { e.s = menos === 'mitad' ? Math.ceil(e.s / 2) : e.s - 1; e.seg = e.s * (e.w + e.d) - e.d; }
      E.push(e);
    });
    E.forEach(e => { e.alt = gymAlt(e.ex, pool2(e.pat).filter(x => !fuera.has(x) && !usados.has(x)), o.mat, GYM_EJ[e.pat]?.[o.mat]); });
    // que quepa en el tiempo: primero salen los de apoyo y luego los secundarios
    const est = () => 10 + Math.round(E.reduce((t, e) => t + e.seg, 0) / 60);
    for (const rol of ['acc', 'sec']) while (est() > o.min && E.length > 4) { const i = E.map(e => e.rol).lastIndexOf(rol); if (i < 0) break; E.splice(i, 1); }
    // ganar músculo: si sobra tiempo, una serie más en los ejercicios principales y secundarios (Schoenfeld 2017: más series, más músculo)
    if (o.obj === 'hip') E.filter(e => (e.rol === 'pri' || e.rol === 'sec') && e.s < 4).forEach(e => { if (est() + (e.w + e.d) / 60 <= o.min - 5) { e.s++; e.seg = e.s * (e.w + e.d) - e.d; } });
    while (est() > o.min) { const e = E.filter(x => x.s > 2).sort((x, y) => y.s - x.s || y.seg - x.seg)[0]; if (!e) break; e.s--; e.seg = e.s * (e.w + e.d) - e.d; }
    gymMetodo(E, metE[0], o, { nino, menor: joven || A.length === 1 && !esAdulto(a1) });
    return { t, l: gymLet(k), n, d: GYM_DIAS[o.dias][k], E, min: Math.ceil(est() / 5) * 5 };
  });
  // datos del deportista: bienestar de hoy y fuerza relativa
  if (A.length === 1 && a1) {
    const W = (db.wellness || []).filter(x => x.athlete === a1.id && x.score), w = W.find(x => dayKey(x.date) === hoy);
    const pre = W.filter(x => dayKey(x.date) < hoy && Date.now() - Date.parse(x.date) < 28 * 864e5), med = pre.length >= 3 ? pre.reduce((t, x) => t + x.score, 0) / pre.length : 0;
    if (w && (w.score <= 12 || med && w.score < med * .9)) av.push((med ? `Bienestar de hoy: ${w.score}/25, por debajo de la media (${Math.round(med)}).` : `Bienestar de hoy: ${w.score}/25.`) + ' Si se entrena hoy, conviene quitar una serie de cada ejercicio y dejar más repeticiones en reserva.');
    const sq = typeof rmOf === 'function' && rmOf(a1.id, 'Sentadilla')?.kg, bw = +a1.kg;
    if (!nino && sq && bw && (o.obj === 'pot' || o.obj === 'dep') && sq / bw < 1.5)
      av.push(`La sentadilla es ${String(Math.round(sq / bw * 100) / 100).replace('.', ',')} veces el peso corporal.` + ' Por debajo de 1,5 veces, ganar fuerza máxima aún mejora más el salto y el sprint que entrenar solo potencia (Suchomel 2016).');
  }
  if (!nino && D.some(d => d.E.some(e => e.k)) && A.some(x => D.some(d => d.E.some(e => e.k && !gymRm(x, e))))) av.push(A.length === 1 ? 'Con el 1RM de sentadilla, peso muerto y press de banca verás los kilos exactos. Mientras tanto, guíate por las repeticiones en reserva.'
    : 'Con el 1RM de sentadilla, peso muerto y press de banca de cada deportista verás los kilos exactos. Mientras tanto, guíate por las repeticiones en reserva.');
  return { o, A, sport, cat, nino, joven, D, av, rpe: GYM_RPE[o.obj], met: metE[0] };
}
// reemplazos de un ejercicio: primero los que trabajan los mismos músculos (2 puntos si coinciden como principales, 1 si uno ayuda)
function gymAlt(ex, L, mat, mios) {
  const A = typeof EJ_MUS === 'object' && EJ_MUS[ex] || [[], []], pt = x => { const B = typeof EJ_MUS === 'object' && EJ_MUS[x] || [[], []];
    return A[0].reduce((t, m) => t + (B[0].includes(m) ? 2 : B[1].includes(m) ? 1 : 0), 0) - .5 * B[0].filter(m => !A[0].includes(m)).length; };
  return L.map((x, i) => ({ x, p: pt(x), i, m: !mios || mat === 'pc' ? '' : GYM_EJ_PC.has(x) ? 'pc' : mios.includes(x) ? '' : 'manc' })).sort((a, b) => b.p - a.p || a.i - b.i).slice(0, 8);
}
const GYM_EJ_PC = new Set(Object.values(GYM_EJ).flatMap(m => m ? m.pc : []));
// series por músculo a la semana: 1 para el principal y media para el que ayuda (Pelland 2026); los saltos y levantamientos rápidos no cuentan
function gymVol(R) {
  const V = {}; if (typeof EJ_MUS !== 'object') return [];
  R.D.forEach(d => d.E.forEach(e => { const m = e.rol !== 'pot' && EJ_MUS[e.ex]; if (m) m.forEach((L, i) => L.forEach(x => { V[x] = (V[x] || 0) + e.s * (i ? .5 : 1); })); }));
  return Object.entries(V).sort((a, b) => b[1] - a[1]);
}
function gymVolHtml(R) {
  const V = R.nino ? [] : gymVol(R); if (!V.length) return ''; const hip = R.o.obj === 'hip', mx = Math.max(V[0][1], hip ? 10 : 0);
  return `<details class="gymVol"><summary><b>Series por músculo a la semana</b><small>Mira si algo se queda corto</small></summary>${V.map(([m, n]) => `<div class="gymVf"><span>${esc(MUS[m])}</span><i><u style="width:${Math.round(n / mx * 100)}%"></u></i><b>${gymP(n)}</b></div>`).join('')}`
    + `<p class="mut">Cada serie cuenta 1 para el músculo principal y media para el que ayuda (Pelland 2026). Los saltos no se cuentan.</p>`
    + (hip ? `<p class="mut">Para ganar músculo, busca 10 series o más en lo que quieras hacer crecer: suma un día o cambia un ejercicio.</p>` : '')
    + `<p class="mut gymCred">Músculos de cada ejercicio: adaptado de <a href="https://styrki.com/exercise-library" target="_blank" rel="noopener" translate="no">Styrki</a>, licencia <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" translate="no">CC BY 4.0</a>.</p></details>`;
}
function gymDosis(ex, pat, rol, o, pr0, c) {
  let [s, r, pct, rir, d] = pr0, pIn = 0, k = typeof CL_RMK === 'object' && CL_RMK[ex] || GYM_RAT[ex]?.[0] || null, rc, rv, carga, pc = 0;
  if (rol === 'acc' || (GYM_ACC[ex] && rol === 'sec' && pat !== 'cadera')) {
    const x = GYM_ACC[ex] || [3, '12', '12']; s = x[0] + (o.niv === 'ava' && ex !== 'Copenhagen' ? 1 : 0); rv = x[1]; rc = x[2]; pct = 0; d = 60; k = null;
    carga = ex === 'Paseo del granjero' ? 'Mancuernas pesadas que puedas llevar 30 m sin encorvarte.' : ex === 'Nórdico' ? 'Tu peso corporal. Baja lo más lento que puedas.'
      : GYM_BAN.has(ex) ? 'Una banda con la que terminas cada serie con 2 repeticiones en reserva.' : GYM_EJ.brazo.gym.includes(ex) || ex === 'Elevaciones laterales' ? 'Un peso con el que terminas cada serie con 2 repeticiones en reserva.' : ex === 'Face pull' ? 'Una banda o la polea con poco peso.'
      : ex === 'Rueda abdominal' ? 'Tu peso corporal. Llega solo hasta donde no se arquee la espalda.' : 'Tu peso corporal o una banda.';
    rol = 'acc';
  } else if (rol === 'pot') {
    s = { ini: 3, int: 3, ava: 4 }[o.niv] + (o.obj === 'pot' ? 1 : 0); r = { ini: 5, int: 4, ava: 3 }[o.niv]; d = o.obj === 'pot' ? 150 : 120; pct = 0; rir = 4; k = null;
    carga = ex === 'Cargada colgante' ? 'Ligera a media: la barra tiene que subir rápido. Si se frena, baja el peso.'
      : ex === 'Push press' ? 'Media: un peso que suba rápido por encima de la cabeza con el impulso de las piernas.' : ex === 'Swing con pesa rusa' ? 'Una pesa rusa que puedas mover rápido con la cadera, sin tirar con los brazos.'
      : GYM_RMX[ex] ? `Ligera: cerca del ${GYM_RMX[ex][1]} % de tu 1RM de sentadilla.` : ex === 'Salto con mancuernas' ? 'Mancuernas ligeras: entre el 10 y el 20 % de tu peso corporal.' : 'Sin peso o muy ligero: lo que cuenta es la velocidad.';
  } else if (rol === 'sec') { s = Math.max(2, s - 1); r = r + 2; pct = pct ? pct - 10 : 0; d = Math.max(60, Math.round(d * .75 / 15) * 15); rir = Math.min(4, rir + 1); }
  if (rol === 'pri' || rol === 'sec') {
    if (c.joven) { pct = Math.min(pct, 80); r = Math.max(r, 5); }
    if (GYM_BAN.has(ex)) { k = null; pct = 0; pc = 1; r = Math.max(r, 10); carga = `Una banda con la que terminas cada serie con ${rir} repeticiones en reserva.`; }
    else if (o.mat === 'pc' || c.nino || GYM_PC.has(ex)) { k = null; pct = 0; pc = 1; r = Math.max(r, c.nino ? 10 : 8); carga = `Tu peso corporal. Si te sobran más de ${rir} repeticiones, pasa a la versión más difícil.`; }
    else if (k) carga = `${pct} % del 1RM.` + (GYM_RAT[ex]?.[2] ? ' ' + GYM_RAT[ex][2] : '');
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
  return { ex, pat, rol, s, r: rv, rc: rc.slice(0, 12), pct, pIn, pc, k, rir, d, dw, w, seg: s * (w + d) - d, carga, por: GYM_POR_EJ[ex] || GYM_POR[pat] || '' };
}
// ---------- métodos de series ----------
function gymMetElige(o, c) {
  const pide = o.met && o.met !== 'auto' && GYM_MET[o.met], auto = GYM_MET_AUTO[o.obj][o.niv];
  let m = pide ? o.met : auto, av = '';
  const no = (L, t) => { if (L.includes(m)) { if (pide) av = t; m = 'con'; } };
  if (c.nino) no(Object.keys(GYM_MET).filter(x => x !== 'con' && x !== 'cir'), 'Niños: solo series fijas o circuito. La rutina usa series fijas.');
  if (c.menor) no(['ola', 'dro', 'rp', 'con2'], 'Menores de 18: sin cargas en ola, series descendentes, descanso-pausa ni contraste. La rutina usa series fijas.');
  if (o.niv === 'ini') no(['dro', 'rp', 'ola', 'con2', 'clu'], 'Principiante: primero series fijas para afianzar la técnica. Ese método llega con más experiencia.');
  if (o.mat === 'pc') no(['asc', 'desc', 'tri', 'ola', 'clu', 'dro', 'rp', 'con2'], 'Con peso corporal no se puede cambiar el peso de cada serie. La rutina usa series fijas.');
  if (o.obj === 'hip' || o.obj === 'res') no(['con2'], 'El contraste necesita ejercicios de potencia, y este objetivo no los lleva. La rutina usa series fijas.');
  return [m, av];
}
// reparte las repeticiones y el % de cada serie; cambia descansos y tiempo según el método
function gymMetodo(E, m, o, c) {
  const lo = c.menor ? 5 : 1, mx = c.menor ? 80 : 100, carga = e => (e.rol === 'pri' || e.rol === 'sec') && !e.pc;
  const base = e => e.pct || e.pIn, uni = e => GYM_UNI[e.ex] ? 2 : 1;
  const pon = (e, R, extra = 0) => {
    const b = base(e), b0 = gymBrz(gymNum(e.r), e.rir);
    e.ser = R.map(([r, sube = 0]) => { r = Math.max(lo, r); return { r, p: b ? Math.min(mx, Math.round((b + gymBrz(r, e.rir) - b0 + sube) / 2.5) * 2.5) : 0 }; });
    e.s = e.ser.length; e.seg = e.ser.reduce((t, x) => t + x.r * 4 * uni(e), 0) + (e.s - 1) * e.d + extra;
  };
  E.forEach(e => {
    if (!carga(e)) return;
    const n = gymNum(e.r), st = n <= 5 ? 1 : 2, esc = i => n + Math.round(st * ((e.s - 1) / 2 - i));
    if (m === 'asc') pon(e, [...Array(e.s)].map((_, i) => [esc(i)]));
    else if (m === 'desc') pon(e, [...Array(e.s)].map((_, i) => [esc(e.s - 1 - i)]));
    else if (m === 'tri') { const s = Math.max(e.s, 4), mid = s >> 1; pon(e, [...Array(s)].map((_, i) => [n + st * Math.abs(i - mid) - st])); }
    else if (m === 'ola' && e.rol === 'pri') { const w = [n + 2, n, Math.max(1, n - 1)]; pon(e, e.s >= 4 ? [...w.map(r => [r]), ...w.map(r => [r, 2.5])] : w.map(r => [r])); }
    else if (m === 'clu' && e.rol === 'pri') { pon(e, Array(e.s).fill([n]), e.s * 20 * Math.max(0, Math.ceil(n / 2) - 1)); e.blo = [...Array(Math.ceil(n / 2))].map((_, i) => Math.min(2, n - i * 2)).join('+'); }
    else if ((m === 'dro' || m === 'rp') && e.rol === 'pri' || m === 'dro' && e.rol === 'sec') { pon(e, Array(e.s).fill([n]), 30); e.fin = m; }
  });
  if (m === 'sup') {   // empuje con tirón; lo que sobra va solo
    const P = E.filter(e => e.pat === 'empuje' && e.rol !== 'acc'), Q = E.filter(e => e.pat === 'tiron' && e.rol !== 'acc');
    P.slice(0, Q.length).forEach((a, i) => { const b = Q[i], L = String.fromCharCode(65 + i);
      E.splice(E.indexOf(b), 1); E.splice(E.indexOf(a) + 1, 0, b);
      a.sup = L + '1'; b.sup = L + '2'; a.con = b.ex; b.con = a.ex; b.s = a.s = Math.min(a.s, b.s); a.dSup = 30;
      a.seg = a.s * (a.w + 30); b.seg = b.s * b.w + (b.s - 1) * b.d; });
  }
  if (m === 'cir') {
    const C = E.filter(e => e.rol !== 'pot'), v = Math.max(2, ...C.map(e => e.s));
    C.forEach((e, i) => { e.cir = 1; e.s = v; e.dCir = i === C.length - 1 ? 120 : 20; e.seg = v * (e.w + e.dCir); });
  }
  if (m === 'con2') {   // la serie pesada de piernas y, 4 minutos después, la de saltos
    const h = E.find(e => e.rol === 'pri' && (e.pat === 'rodilla' || e.pat === 'cadera') && carga(e) && e.k), p = E.find(e => e.rol === 'pot');
    if (h && p) {
      const r = 3, b = gymBrz(r, 2); h.ser = Array(h.s).fill(0).map(() => ({ r, p: Math.min(mx, b) })); h.d = 240; p.d = 120; p.s = h.s; h.con = p.ex; p.con = h.ex; h.c2 = 1; p.c2 = 2;
      h.dw = 'Unos 4 minutos después de la serie pesada el cuerpo está listo para saltar más alto: es cuando va la serie de saltos (Seitz y Haff 2016).';
      E.splice(E.indexOf(p), 1); E.splice(E.indexOf(h) + 1, 0, p);
      h.seg = h.s * (r * 4 + h.d); p.seg = p.s * (p.w + p.d) - p.d;
    }
  }
  E.forEach(e => { if (e.ser) { const R = e.ser.map(x => x.r), u = GYM_UNI[e.ex];
    if (new Set(R).size > 1) { e.r = R.join('-') + (u ? ` por ${u}` : ''); e.rc = (R.join('-') + (u ? `/${u}` : '')).slice(0, 12); }
    if (e.ser.some(x => x.p)) { const P = e.ser.map(x => x.p); e.pct = e.k ? Math.max(...P) : 0; e.pMin = Math.min(...P);
      if (e.k && e.pMin !== e.pct) e.carga = `Del ${gymP(e.pMin)} al ${gymP(e.pct)} % del 1RM, según la serie.` + (GYM_RAT[e.ex]?.[2] ? ' ' + GYM_RAT[e.ex][2] : '');
      else if (e.k) e.carga = `${gymP(e.pct)} % del 1RM.` + (GYM_RAT[e.ex]?.[2] ? ' ' + GYM_RAT[e.ex][2] : ''); }
    if (!e.k && new Set(e.ser.map(x => x.r)).size > 1) e.carga = `Ajusta el peso en cada serie para terminar con ${e.rir} repeticiones en reserva: más peso cuando hay menos repeticiones.`;
  } });
}
// 1RM de un deportista para un ejercicio: el suyo o el del levantamiento base (sentadilla, peso muerto, press de banca)
function gymRm(a, e) {
  if (typeof rmOf !== 'function') return null;
  const x = GYM_RMX[e.ex], base = x ? x[0] : e.k, f = GYM_RAT[e.ex]?.[1] || 1, b = base ? rmOf(a.id, base)?.kg : null;
  return rmOf(a.id, e.ex)?.kg || (b ? b * (x ? 1 : f) : null) || null;
}
const gymKg = (a, e) => { const rm = gymRm(a, e), p = Math.min(GYM_RMX[e.ex]?.[1] || e.pct, !esAdulto(a) ? 80 : 100);
  if (a.age && +a.age < 12) return 'Con su peso corporal'; return rm && p ? clKgTxt(Math.round(rm * p / 100 / 2.5) * 2.5) : null; };

const gymP = p => String(p).replace('.', ',');
const gymEsf = (e, kg) => kg || (e.pct ? (e.pMin && e.pMin !== e.pct ? `${gymP(e.pMin)}–${gymP(e.pct)} % del 1RM` : `${gymP(e.pct)} % del 1RM`) : e.rol === 'pot' ? 'máxima velocidad' : e.rol === 'acc' ? '' : `RIR ${e.rir}`);
const gymDes = e => e.dSup ?? e.dCir ?? e.d;
const GYM_FIN = { dro: 'Última serie: al terminar, baja el peso un 20 a 25 % y sigue sin descanso hasta quedarte a 1 repetición del fallo.',
  rp: 'Última serie: al terminar, descansa 15 segundos y haz 2 o 3 repeticiones más. Repite esa pausa una vez.' };
// notas del método en cada ejercicio: serie por serie, superserie, contraste, bloques
function gymSerHtml(e, a) {
  let h = '';
  const varia = e.ser && (new Set(e.ser.map(x => x.r)).size > 1 || new Set(e.ser.map(x => x.p)).size > 1);
  if (varia || e.blo) { const pc = e.k && e.ser.some(x => x.p), rm = a && pc ? gymRm(a, e) : null, menor = a && !esAdulto(a);
    h += `<dt>Serie por serie</dt><dd><table class="clEqT gymSer"><thead><tr><th>Serie</th><th>Repeticiones</th>${pc ? '<th>% del 1RM</th>' : ''}${rm ? '<th>Peso</th>' : ''}</tr></thead><tbody>`
      + e.ser.map((x, i) => `<tr><td>${i + 1}</td><td>${x.r}${e.blo ? ` (${e.blo})` : ''}</td>${pc ? `<td>${gymP(x.p)} %</td>` : ''}${rm ? `<td>${esc(clKgTxt(Math.round(rm * Math.min(x.p, menor ? 80 : 100) / 100 / 2.5) * 2.5))}</td>` : ''}</tr>`).join('')
      + `</tbody></table>${e.blo ? `<span class="mut">Cada serie en bloques de 2 repeticiones con 20 segundos de pausa entre bloques.</span>` : ''}</dd>`; }
  if (e.fin) h += `<dt>Al final</dt><dd>${esc(GYM_FIN[e.fin])}</dd>`;
  if (e.sup) h += `<dt>Superserie</dt><dd>${e.sup.endsWith('1') ? esc(`Haz una serie y, tras 30 segundos, una de ${e.con}.`) : esc(`Después de esta serie, descansa y vuelve a ${e.con}.`)}</dd>`;
  if (e.c2) h += `<dt>Contraste</dt><dd>${e.c2 === 1 ? esc(`Serie pesada. Unos 4 minutos después, haz la serie de ${e.con}.`) : esc(`Va después de cada serie pesada de ${e.con}, a máxima velocidad.`)}</dd>`;
  if (e.cir) h += `<dt>Circuito</dt><dd>${esc(e.dCir > 20 ? 'Último ejercicio de la vuelta: descansa 2 minutos y empieza otra.' : 'Pasa al siguiente ejercicio tras 20 segundos.')}</dd>`;
  return h;
}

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
    + `<label>Método de series${sel('gyMet', [['auto', 'Automático'], ...Object.entries(GYM_MET).map(([k, x]) => [k, x[0]])], o.met)}</label>`
    + `</div><p class="mut gymDesc"><b>${esc(GYM_OBJ[o.obj][0])}</b> · <span>${esc(GYM_OBJ[o.obj][1])}</span></p>`
    + `<p class="mut gymDesc"><b>${esc(GYM_NIV[o.niv][0])}</b> · <span>${esc(GYM_NIV[o.niv][1])}</span></p>`
    + (() => { const m = o.met === 'auto' ? GYM_MET_AUTO[o.obj][o.niv] : o.met; return `<p class="mut gymDesc">${o.met === 'auto' ? '<span>Automático:</span> ' : ''}<b>${esc(GYM_MET[m][0])}</b> · <span>${esc(GYM_MET[m][1])}</span></p>`; })();
  if (salud.bloquea) return h + `<div class="vBtns izq"><button class="mark set" data-gsal>${entIco('corazon')}Responder el cuestionario de salud</button></div>`;
  h += `<div class="vBtns izq"><button id="gyVer" class="mark set">${entIco('play')}${GYM.r ? 'Rehacer la rutina' : esC ? 'Armar la rutina' : 'Armar mi rutina'}</button>${GYM.r ? `<button id="gyOtra">${entIco('rayo')}Cambiar ejercicios</button>` : ''}</div>`;
  if (GYM.r) h += gymVista(GYM.r, esC);
  h += `<p class="entNota">${entIco('sube')}La fuerza es la base de los saltos. Cuando la tengas, sigue en Pliometría. <button data-ev="plio" class="entMini">Ver la progresión de saltos</button></p>`;
  return h + gymCamHtml(esC);
}
// ---------- revisar la técnica con la cámara (gesto.js): una serie grabada de lado, repetición a repetición ----------
const gymCamOk = ex => typeof gcGymFig === 'function' && !!gcGymFig(ex);
function gymCamUlt(ex, a) {
  const u = a && gymCamOk(ex) && typeof gcGymUlt === 'function' ? gcGymUlt(a.id, ex) : null; if (!u) return '';
  return `<p class="mut gymCamU">${entIco('camara')}<span>Última revisión con la cámara: <b>${u.v} %</b>${u.n ? ` · <span>${u.n} repeticiones</span>` : ''} · <span>${esc(new Date(u.d).toLocaleDateString(LANG === 'en' ? 'en' : LANG === 'pt' ? 'pt' : 'es', { day: 'numeric', month: 'short' }))}</span></span></p>`;
}
const GYM_CAM_G = { rodilla: 'Piernas', cadera: 'Cadera y parte de atrás del muslo', empuje: 'Empuje', tiron: 'Tirón', pot: 'Potencia', tronco: 'Tronco', brazo: 'Brazos' };
function gymCamLista() {
  const visto = new Set();
  return Object.entries(GYM_CAM_G).map(([p, n]) => {
    const L = [...Object.values(GYM_EJ[p] || {}).flat(), ...(p === 'cadera' ? ['Nórdico'] : [])].filter(e => gymCamOk(e) && !visto.has(e) && visto.add(e));
    return [n, L]; }).filter(([, L]) => L.length);
}
function gymCamHtml(esC) {
  if (typeof gcAbreGym !== 'function') return '';
  const G = gymCamLista(), tt = x => typeof T === 'function' ? T(x) : x; if (!G.length) return '';
  const sel = GYM.camEj && G.some(([, L]) => L.includes(GYM.camEj)) ? GYM.camEj : 'Sentadilla trasera';
  return `<div class="gymCam"><h3 class="entH3">${entIco('camara')}Revisa la técnica con la cámara</h3>`
    + `<p class="mut">${esC ? 'Graba de lado una serie de tu deportista' : 'Graba de lado una serie'}: Ímpetu cuenta las repeticiones, compara cada una con la figura del ejercicio y dice qué corregir. El vídeo no sale del teléfono.</p>`
    + `<div class="entForm gymForm gymCamF"><label>Ejercicio<select id="gyCamEj">${G.map(([n, L]) => `<optgroup label="${esc(tt(n))}">${L.map(e => `<option${e === sel ? ' selected' : ''}>${esc(e)}</option>`).join('')}</optgroup>`).join('')}</select></label></div>`
    + `<div class="vBtns izq"><button id="gyCam" class="mark set">${entIco('camara')}Revisar la técnica</button></div></div>`;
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
const gymAltHtml = e => !e.alt?.length ? '' : `<details class="gymAlt"><summary>${entIco('rayo')}Cambiar este ejercicio</summary><p class="mut">Primero, los que trabajan los mismos músculos.</p><div>${e.alt.map(({ x, m }) =>
  `<button data-gcam="${e.sk}" data-ex="${esc(x)}"><b>${esc(x)}</b><small>${(EJ_MUS[x]?.[0] || []).map(z => `<span>${esc(MUS[z])}</span>`).join('')}${m ? `<em>${m === 'pc' ? 'Sin máquinas' : 'Con mancuernas'}</em>` : ''}</small></button>`).join('')}</div></details>`;
function gymVista(R, esC) {
  const o = R.o, nom = R.A.length === 1 ? R.A[0].name : entParaNom(o.para) || '';
  let h = `<div class="entVista gymVista"><div class="entCab"><div><small>${esc(GYM_NIV[o.niv][0])} · ${esc(GYM_MAT[o.mat])}${nom ? ` · <span translate="no">${esc(nom)}</span>` : ''}</small><h2>${esc(GYM_OBJ[o.obj][0])}</h2></div></div>`
    + `<div class="entDatos"><span><small>Días por semana</small><b>${R.D.length}</b></span><span><small>Ejercicios por día</small><b>${[...new Set([Math.min(...R.D.map(d => d.E.length)), Math.max(...R.D.map(d => d.E.length))])].join('–')}</b></span>`
    + `<span><small>Tiempo por sesión</small><b>≈ ${Math.max(...R.D.map(d => d.min))} min</b></span><span><small>RPE previsto</small><b>${R.rpe}/10</b></span></div>`
    + `<div class="gymSem">${GYM_DN.map((n, i) => { const d = R.D.find(x => x.d === i); return `<span class="${d ? 'on' : ''}"><small>${n}</small><b>${d ? d.l : '·'}</b></span>`; }).join('')}</div>`
    + R.av.map(t => `<p class="entAviso">${entIco('alerta', 'aw')}${esc(t)}</p>`).join('')
    + (R.met && GYM_MET[R.met] ? `<p class="entNota">${entIco('rayo')}<span><b>Método de series:</b> <b>${esc(GYM_MET[R.met][0])}</b>. <span>${esc(GYM_MET[R.met][1])}</span></span></p>` : '')
    + (R.A.length > 1 ? `<p class="entNota">${entIco('equipo')}Rutina para ${R.A.length} deportistas: en cada ejercicio con peso verás los kilos de cada uno según su 1RM.</p>` : '');
  h += gymVolHtml(R);
  let num = 0;
  R.D.forEach((d, k) => {
    h += `<details class="gymDia"${k === 0 ? ' open' : ''}><summary><span class="gymL">${d.l}</span><span><b>${esc(GYM_DN[d.d])} · ${esc(d.n)}</b><small>≈ ${d.min} min · ${d.E.length} ejercicios</small></span></summary>`
      + `<p class="entNota">${entIco('rayo')}<span><b>Calentamiento, 10 min:</b> 5 min de bicicleta o trote suave, movilidad dinámica y activación de glúteos y tronco. Antes del primer ejercicio con peso, 2 o 3 series de aproximación con menos peso.</span></p>`;
    d.E.forEach(e => {
      num++;
      const kg = R.A.length === 1 && (e.k || GYM_RMX[e.ex]) ? gymKg(R.A[0], e) : null;
      h += `<details class="clEj" style="--vc:${e.rol === 'pot' ? '#ffb547' : e.rol === 'acc' ? '#5fd3a3' : 'var(--acc)'};--k:${num}"><summary><b><span class="clNum">${num}</span>${e.sup ? `<span class="gymSup">${e.sup}</span>` : ''}${esc(e.ex)}</b><small><span>${e.s} × ${esc(e.r)}</span>${gymEsf(e, kg) ? `<span> · ${esc(gymEsf(e, kg))}</span>` : ''}<span> · descanso ${clT(gymDes(e))}</span></small></summary>`
        + clMedia({ ex: e.ex }, R.sport) + `<p>${esc(clDesc(e.ex))}</p>` + (typeof ejGuiaHtml === 'function' ? ejGuiaHtml({ ex: e.ex }, {}) : '')
        + `<dl class="clDl"><dt>Para qué</dt><dd>${esc(e.por)}</dd>`
        + `<dt>Series y repeticiones</dt><dd>${e.s} × ${esc(e.r)}</dd>`
        + `<dt>Peso o esfuerzo</dt><dd>${esc(e.carga)}${kg ? ` <b>≈ ${esc(kg)}</b>` : ''}</dd>`
        + (e.rol !== 'acc' && e.rol !== 'pot' ? `<dt>Repeticiones en reserva</dt><dd>${e.rir} <span class="mut">(RPE ${10 - e.rir}/10: te quedan ${e.rir} repeticiones antes del fallo)</span></dd>` : '')
        + gymSerHtml(e, R.A.length === 1 ? R.A[0] : null)
        + `<dt>${e.sup || e.cir ? 'Descanso' : 'Descanso entre series'}</dt><dd>${clT(gymDes(e))}</dd><dt>Por qué ese descanso</dt><dd>${esc(e.cir ? 'En circuito descansas poco entre ejercicios: el objetivo es aguantar el esfuerzo con poca recuperación.' : e.sup?.endsWith('1') ? 'Mientras trabajas el músculo contrario, este descansa: así ahorras tiempo sin perder rendimiento (Robbins 2010).' : e.dw)}</dd>`
        + (R.A.length > 1 && (e.k || GYM_RMX[e.ex]) ? `<dt>Para cada deportista</dt><dd><table class="clEqT"><tbody>${R.A.map(a => `<tr><td translate="no">${esc(a.name)}</td><td>${esc(gymKg(a, e) || 'Sin 1RM medido')}</td></tr>`).join('')}</tbody></table></dd>` : '')
        + `</dl>${gymCamUlt(e.ex, R.A.length === 1 ? R.A[0] : null)}${gymCamOk(e.ex) ? `<div class="vBtns izq"><button data-gtec="${esc(e.ex)}">${entIco('camara')}Revisar la técnica con la cámara</button></div>` : ''}${gymAltHtml(e)}</details>`;
    });
    h += `<p class="entNota">${entIco('corazon')}<span><b>Vuelta a la calma, 5 min:</b> caminar, respirar despacio y estirar suave lo que más trabajaste.</span></p>`
      + (R.A.length === 1 ? `<div class="vBtns izq"><button data-gdia="${k}">${entIco('play')}Empezar este día con guía</button></div>` : '')
      + `</details>`;
  });
  h += `<h3 class="entH3">Cómo progresar</h3><ul class="gymNotas">`
    + `<li>Cuando completes todas las series con las repeticiones en reserva indicadas, sube el peso la siguiente sesión: 2,5 kg en el tren superior y 5 kg en piernas, o 1 o 2 repeticiones más.</li>`
    + (typeof srGym === 'function' ? `<li>Con «Empezar este día con guía» anotas cada serie con un toque y la app calcula ese peso por ti.</li>` : '')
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
  c.querySelectorAll('.gymForm select:not(#gyCamEj)').forEach(x => x.onchange = () => {
    const o = gymLee(); if (x.id !== 'gySem' && x.id !== 'gyMet') { o.var = 0; o.cam = {}; o.v2 = 1; } guarda(o); GYM.msg = '';
    if (GYM.r && x.id !== 'gyPara') GYM.r = gymGenera(o); else if (x.id === 'gyPara') GYM.r = null;
    entDibuja(); });
  on('#gyVer', () => { const o = gymLee(); if (!o.listo) o.v2 = 1; o.listo = 1; guarda(o); GYM.msg = ''; GYM.r = gymGenera(o); entDibuja(); $('.gymVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  on('#gyOtra', () => { const o = gymLee(); o.var = (o.var || 0) + 1; o.cam = {}; o.v2 = 1; o.listo = 1; guarda(o); GYM.msg = ''; GYM.r = gymGenera(o); entDibuja(); });
  on('[data-gcam]', e => { const sk = e.currentTarget.dataset.gcam, o = gymLee(); o.cam = { ...(o.cam || {}), [sk]: e.currentTarget.dataset.ex }; o.listo = 1; guarda(o); GYM.msg = '';
    GYM.r = gymGenera(o); entDibuja(); const b = document.querySelector(`[data-gcam="${sk}"]`)?.closest('details.clEj'); if (b) { b.open = true; b.closest('details.gymDia')?.setAttribute('open', ''); b.scrollIntoView({ block: 'center' }); } });
  on('[data-gtec]', e => typeof gcAbreGym === 'function' && gcAbreGym(e.currentTarget.dataset.gtec));
  const ce = c.querySelector('#gyCamEj'); if (ce) ce.onchange = () => { GYM.camEj = ce.value; };
  on('#gyCam', () => { const v = $('#gyCamEj')?.value; if (v && typeof gcAbreGym === 'function') { GYM.camEj = v; gcAbreGym(v); } });
  on('[data-gsal]', () => { const a = athlete(); if (a && typeof salAbre === 'function') { salAbre(a, false); $('#salDlg')?.addEventListener('close', () => entDibuja(), { once: true }); } });
  on('[data-gdia]', e => gymGuiada(GYM.r, +e.currentTarget.dataset.gdia));
  on('#gyImp', () => gymImprime(GYM.r));
  on('#gyPlan', async () => { const err = await gymAplica(GYM.r); if (err) alert(err); else entDibuja(); });
}

// ---------- al Planificador: una plantilla por día y el plan en sus días durante las semanas elegidas ----------
async function gymAplica(R) {
  if (!R) return '';
  const A = R.A, u = Date.now(), st = gymSt(), para = R.o.para, prev = st.apl[para];
  if (!A.length) return 'No hay deportistas para esta rutina.';
  // lo que puso la rutina anterior para estos mismos deportistas (y nadie cambió después) se quita, solo de hoy en adelante: lo ya pasado queda como estaba planeado
  if (prev) {
    prev.p.forEach(id => { const i = db.plans.findIndex(x => x.id === id); if (i >= 0 && db.plans[i].u <= prev.u && dayKey(db.plans[i].date) >= dayKey(u)) { db.plans.splice(i, 1); db.deleted.push({ id, kind: 'plan', u }); } });
    prev.r.forEach(id => { const i = db.routines.findIndex(x => x.id === id); if (i >= 0 && db.routines[i].u <= prev.u && !db.plans.some(p => p.rt === id)) { db.routines.splice(i, 1); db.deleted.push({ id, kind: 'routine', u }); } });
  }
  const hoy = dayKey(u), L = eLunes(hoy), F = [];
  for (let w = 0; w < R.o.sem; w++) R.D.forEach((d, k) => { const f = eMas(L, w * 7 + d.d); if (f >= hoy) F.push([f, k]); });
  const choca = A.reduce((n, a) => n + F.filter(([f]) => db.plans.some(p => p.id === planId(f, a.id))).length, 0);
  const pisa = !choca || await pregunta(`Hay ${choca} días que ya tienen algo en el Planificador semanal. ¿Los reemplaza la rutina de gimnasio o se quedan como están y la rutina rellena el resto?`, { si: 'Reemplazarlos', no: 'Rellenar el resto' });
  const pre = (A.length === 1 ? A[0].name : entParaNom(para, 1) || 'Equipo').slice(0, 12) + ' · ';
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
  const d = R?.D[k], a = R?.A[0]; if (!d || !a || typeof gsDraw !== 'function') return; if (typeof srPend === 'function' && srPend(a)) return;
  const paso = e => { const kg = gymKg(a, e);
    const nota = [e.blo && 'Cada serie en bloques de 2 repeticiones con 20 segundos de pausa entre bloques.', e.fin && GYM_FIN[e.fin], e.sup && (e.sup.endsWith('1') ? `Haz una serie y, tras 30 segundos, una de ${e.con}.` : `Después de esta serie, descansa y vuelve a ${e.con}.`),
      e.c2 === 1 && `Serie pesada. Unos 4 minutos después, haz la serie de ${e.con}.`].filter(Boolean).map(t => `<br>${esc(t)}`).join(''), dd = gymDes(e);
    return [e.ex, `${ejFotoSrc(e.ex) ? ejFoto(e.ex) : (EJ_REAL[e.ex] ? ejFoto(e.ex) : '') + (typeof ejAnim === 'function' ? ejAnim(e.ex) : '')}${ejVideo(e.ex)}<b>${e.s} × ${esc(e.r)}</b> · ${esc(kg || e.carga)}${nota}<br>${esc(clDesc(e.ex))}<br><span class="mut">Descanso: ${clT(dd)}.</span>`, dd >= 60 ? Math.round(dd / 60) * 60 : 0, 0, '', typeof srGym === 'function' ? srGym(a, e) : undefined]; };
  GS = { aid: a.id, gym: d.l, type: 'Fuerza', t0: Date.now(), i: 0, end: 0, S: [
    ['Calentamiento', '5 min de bicicleta o trote suave, movilidad dinámica y activación de glúteos y tronco. Antes del primer ejercicio con peso, 2 o 3 series de aproximación con menos peso.', 600],
    ...d.E.map(paso),
    ['Vuelta a la calma', 'Caminar, respirar despacio y estirar suave lo que más trabajaste.', 300]] };
  gsAbre();
}

// ---------- imprimir: una tabla por día ----------
function gymImprime(R) {
  if (!R) return;
  const t = s => esc(typeof T === 'function' ? T(s) : s), o = R.o, nom = R.A.length === 1 ? R.A[0].name : entParaNom(o.para) || '';
  const titulo = `${T('Rutina de gimnasio')}${nom ? ' · ' + nom : ''}`;
  $('#report').innerHTML = `<style>@page { size: A4; margin: 10mm; }</style><div class="entRep"><h1>${esc(titulo)}</h1><p>${t(GYM_OBJ[o.obj][0])} · ${t(GYM_NIV[o.niv][0])} · ${t(GYM_MAT[o.mat])} · ${R.D.length} ${t('días por semana')}${R.met ? ' · ' + t(GYM_MET[R.met][0]) : ''}</p>`
    + R.D.map(d => `<h2>${t(GYM_DN[d.d])} · ${t('Día')} ${d.l} · ${t(d.n)} <small>(≈ ${d.min} min)</small></h2><table><thead><tr><th>${t('Ejercicio')}</th><th>${t('Series × reps')}</th><th>${t('Peso o esfuerzo')}</th><th>${t('Descanso')}</th></tr></thead><tbody>`
      + d.E.map(e => { const kg = R.A.length === 1 ? gymKg(R.A[0], e) : null;
        return `<tr><td>${e.sup ? e.sup + ' · ' : ''}${t(e.ex)}</td><td>${e.s} × ${t(e.r)}</td><td>${t(gymEsf(e, kg) || '—')}</td><td>${esc(clT(gymDes(e)))}</td></tr>`; }).join('') + `</tbody></table>`).join('')
    + `<p style="color:#888;font-size:9px">${t('Generado con Ímpetu el')} ${new Date().toLocaleDateString(typeof LOC === 'string' ? LOC : undefined)}.</p></div>`;
  const tt = document.title; document.title = `${titulo} ${dayKey(Date.now())}`;
  addEventListener('afterprint', () => { document.title = tt; $('#report').innerHTML = ''; }, { once: true });
  window.print();
}

// al abrir Gimnasio, la última rutina armada vuelve igual
function gymRecupera() { if (GYM.r) return; const o = gymForm(); if (o.listo && (o.para || !clEsC())) { try { GYM.r = gymGenera(o); } catch { GYM.r = null; } } }
