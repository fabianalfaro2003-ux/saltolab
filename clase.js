// ---------- Clase completa: arma una sesión entera según deporte, nivel, edad, objetivo, duración, jugadores y material ----------
// Cada ejercicio lleva: series y repeticiones, intensidad, tipo de carga, vía energética (estimada) y el descanso calculado.
// Base: aporte energético según duración e intensidad del esfuerzo (Gastin 2001; Gaitanos 1993; Bogdanis 1996),
// recuperación de la fosfocreatina con vida media de ~30 s (Harris 1976), descansos de fuerza según la intensidad (NSCA, Haff y Triplett 2016),
// carácter del esfuerzo y pérdida de velocidad (González-Badillo y Sánchez-Medina 2010, 2017), calentamiento RAMP (Jeffreys 2007),
// juegos reducidos (Hill-Haas 2011), intervalos de alta intensidad (Buchheit y Laursen 2013), repetición de sprints (Bishop 2011),
// fuerza en jóvenes (Lloyd 2014). Es una propuesta de partida: el entrenador la ajusta.

const CL = { o: null, r: null, run: null, seed: 0 };
const CL_KEY = 'saltolab_clase';
const clSt = () => { try { return JSON.parse(localStorage.getItem(CL_KEY) || '{}'); } catch { return {}; } };

const CL_NIV = {
  ini: { n: 'Iniciación o recreativo', d: 'aprende el deporte o juega por salud', vol: .6, rpe: 6 },
  ama: { n: 'Amateur', d: 'entrena 2–3 días y juega ligas locales', vol: .8, rpe: 7 },
  comp: { n: 'Competitivo', d: 'federado, entrena 4–5 días', vol: 1, rpe: 8 },
  alto: { n: 'Alto rendimiento', d: 'élite o profesional, entrena a diario', vol: 1.2, rpe: 9 }
};
const CL_EDAD = { inf: 'Niños (hasta 11 años)', juv: 'Jóvenes (12–17 años)', adu: 'Adultos (18–39 años)', mas: 'Máster (40 años o más)' };
const CL_OBJ = {
  fuerza: ['Fuerza', 'Fuerza'], potencia: ['Potencia y saltos', 'Pliometría'], velocidad: ['Velocidad y agilidad', 'Velocidad'],
  aerobica: ['Resistencia aeróbica', 'Resistencia'], anaerobica: ['Resistencia anaeróbica (repetir esfuerzos)', 'Resistencia'],
  tecnica: ['Técnica y táctica', 'Técnica'], prevencion: ['Prevención y recuperación', 'Otro'], activacion: ['Activación antes de competir', 'Técnica']
};
const CL_MAT = { gym: 'Gimnasio con barras y discos', mancuernas: 'Mancuernas, balones medicinales y conos', campo: 'Solo campo, pista o cancha' };
const CL_MAT_IND = { gym: 'En el gimnasio', mancuernas: 'En casa con mancuernas o material', campo: 'En la cancha, la pista o el parque, sin pesas' };
const CL_DUR = [45, 60, 75, 90, 120];

// ---------- vía energética ----------
// aporte aeróbico en un esfuerzo máximo según su duración (Gastin 2001) y parte de la fosfocreatina dentro de lo anaeróbico
const CL_AER = [[2, .02], [5, .03], [10, .06], [15, .12], [20, .18], [30, .27], [45, .37], [60, .45], [75, .51], [90, .56], [120, .63], [180, .73], [240, .79], [360, .87], [600, .93], [1200, .97], [3600, .99]];
const CL_PCR = [[2, .85], [5, .7], [10, .55], [15, .45], [20, .38], [30, .3], [60, .2], [120, .14], [300, .1], [3600, .05]];
const clInt = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a); } return P.at(-1)[1]; };
const clRecPcr = s => 1 - Math.exp(-s * Math.LN2 / 30);   // fosfocreatina recuperada tras s segundos (vida media ≈ 30 s)
// t: duración de cada esfuerzo (s), i: intensidad (1 = máximo), rep: esfuerzos seguidos, pausa: descanso entre ellos (s)
function clEner(t, i, rep = 1, pausa = null) {
  let aer = clInt(CL_AER, t); const pf = clInt(CL_PCR, t); let pcr = (1 - aer) * pf, gli = (1 - aer) * (1 - pf);
  const s = Math.max(0, Math.min(1, (.93 - i) / .38));   // por debajo del máximo, cada vez más aeróbico
  aer += (1 - aer) * s; pcr *= 1 - s; gli *= 1 - s;
  if (rep > 1 && pausa != null) {   // pausa incompleta: no se repone la fosfocreatina y sube lo aeróbico (Gaitanos 1993; Bogdanis 1996)
    // simula la reserva de fosfocreatina: un esfuerzo máximo gasta ~8 % por segundo y se recupera con vida media de 30 s
    let S = 1, disp = 0; const gasto = Math.min(.9, .08 * t * Math.max(.3, i)), rec = clRecPcr(pausa);
    for (let k = 0; k < Math.min(rep, 60); k++) { disp += Math.min(1, S / gasto); S = Math.max(0, S - gasto); S += (1 - S) * rec; }
    const m = disp / Math.min(rep, 60), quita = pcr * (1 - m);
    pcr -= quita; gli += quita * .55; aer += quita * .45;
    // con pausas cortas el consumo de oxígeno no llega a bajar y lo aeróbico pesa cada vez más (Glaister 2005)
    if (pausa < 90) { const k = Math.min(.55, (rep - 1) * .04) * (1 - pausa / 90), q = 1 - k; pcr *= q; gli *= q; aer = 1 - (1 - aer) * q; }
  }
  const T = pcr + gli + aer, P = Math.round(pcr / T * 100), G = Math.round(gli / T * 100);
  return [P, G, 100 - P - G];
}
const CL_VIAS = [['Anaeróbica aláctica (ATP-PC)', '#ffd166', 'Esfuerzos máximos de hasta unos 10 s. Usa la fosfocreatina del músculo: muy rápida pero se gasta enseguida y tarda unos 3 min en reponerse del todo.'],
  ['Anaeróbica láctica (glucolítica)', '#ff8a5c', 'Esfuerzos muy intensos de unos 10 s a 2 min. Quema glucosa sin oxígeno, produce lactato y fatiga: el ardor en las piernas.'],
  ['Aeróbica (oxidativa)', '#67d4f0', 'Esfuerzos largos o moderados. Usa oxígeno, grasas y glucosa; casi no se agota, y es la que ayuda a recuperar entre esfuerzos.']];
const CL_BLQ = { cal: '#ffb347', fis: '#ff5f7e', tec: '#8b6cff', cal2: '#67d4f0' }, CL_BLQN = { cal: 'Calentamiento', fis: 'Física', tec: 'Técnica y táctica', cal2: 'Vuelta a la calma' };
const clDomina = e => e.indexOf(Math.max(...e));

// ---------- datos del atleta (si los hay) ----------
function clDatos(a) {
  if (!a) return {};
  const T = db.tests.filter(x => x.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1);
  const ift = T.find(x => x.test === 'ift')?.v, vam = T.find(x => x.test === 'nav')?.v;
  const rm = ex => typeof rmOf === 'function' ? rmOf(a.id, ex)?.kg : null;
  const fcm = a.hrm || (a.age ? Math.round(208 - .7 * a.age) : null);
  return { a, rm, ift, vam, fcm };
}
const clKg = (D, ex, pct) => { const r = D.rm?.(ex); return r && pct ? Math.round(r * pct / 100 / 2.5) * 2.5 : null; };
const clRnd = (x, s = 5) => Math.max(s, Math.round(x / s) * s);
const clT = s => s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`) : `${s} s`;

// ---------- ejercicios ----------
const CL_EJ = {
  'Trote suave': 'Trote cómodo, pudiendo hablar, para subir la temperatura y el pulso.',
  'Juego de persecución': 'Juego de pillar en un espacio marcado: sube el pulso jugando. Cambia quién persigue cada 30 s.',
  'Movilidad dinámica': 'Balanceos de pierna adelante y atrás y de lado, zancadas con giro de tronco, rotaciones de cadera y de hombros. 8–10 por lado, sin rebotes.',
  'Activación de glúteos y tronco': 'Puente de glúteos, plancha y paso lateral con banda elástica: 1 serie corta de cada uno para que se enciendan los músculos que protegen la rodilla y la espalda.',
  'Técnica de carrera': 'Skipping, talones al glúteo y zancadas cortas y rápidas, 2 × 15 m de cada uno.',
  'Aceleraciones progresivas': 'Empieza suave y ve subiendo la velocidad hasta casi el máximo al final de la distancia, relajado.',
  'Saltos de activación': 'Saltitos de tobillo y 3 saltos verticales al máximo: preparan el sistema nervioso para lo rápido (potenciación).',
  'Trote y estiramientos suaves': 'Trote o caminata muy suave y estiramientos suaves de 20–30 s de lo que más se trabajó. Baja el pulso y se habla de la sesión.',
  'Movilidad y respiración': 'Movilidad suave de cadera, columna y hombros y 1 min de respiración lenta (inspira 4 s, espira 6 s) para empezar a recuperar.',
  'Sentadilla trasera': 'Barra apoyada en la parte alta de la espalda, pies al ancho de los hombros. Baja con el pecho alto y las rodillas siguiendo la punta de los pies hasta que el muslo quede paralelo o un poco más abajo. Sube rápido sin redondear la espalda.',
  'Sentadilla con salto con barra': 'Barra ligera en la espalda. Media sentadilla y salta lo más alto que puedas; aterriza suave y rearma.',
  'Sentadilla con peso corporal': 'Pies al ancho de los hombros, brazos al frente. Baja controlado hasta el paralelo y sube. Si es fácil, más lento al bajar.',
  'Sentadilla búlgara con peso corporal': 'El pie de atrás en un banco o escalón. Baja recto y sube con la pierna de delante.',
  'Puente de glúteos a una pierna': 'Boca arriba, un pie en el suelo y la otra pierna estirada. Sube la cadera apretando el glúteo y baja despacio.',
  'Peso muerto rumano con mancuernas': 'Mancuernas delante de los muslos. Lleva la cadera atrás con la espalda recta y las rodillas un poco dobladas, baja hasta media tibia y sube apretando glúteos.',
  'Press militar con mancuernas': 'De pie, mancuernas a la altura de los hombros. Empuja arriba sin arquear la espalda y baja controlado.',
  'Remo invertido': 'Colgado de una barra baja o una mesa firme, cuerpo recto. Tira del pecho hacia la barra y baja despacio.',
  'Equilibrio a una pierna': 'De pie sobre una pierna con la rodilla un poco doblada. Aguanta; para más difícil, cierra los ojos o pasa un balón.',
  'Movilidad de tobillo y cadera': 'Rodilla hacia la pared sin levantar el talón (tobillo) y 90/90 sentado (cadera), despacio.',
  'Salidas de reacción': 'Salidas de 10 m al máximo desde distintas posiciones: de pie, sentado, tumbado o de espaldas. Sal cuando quieras, como si sonara una señal.',
  'Relevos de reacción': 'En parejas, a la señal (palmada, color o número) salen corriendo 10 m. Juego para entrenar la reacción y la aceleración.',
  'Sprint resistido en cuesta': 'Sprint de 10–15 m cuesta arriba, con el cuerpo inclinado y brazos potentes. Vuelve caminando.',
  'Contraste: sentadilla + saltos al cajón': 'Una serie pesada de sentadilla y, a los 3–4 min, saltos al cajón al máximo. La serie pesada «despierta» los músculos y el salto sale más potente (potenciación).',
  'Repetición de sprints': 'Sprints al máximo con poca pausa entre ellos. Se trabaja recuperar rápido entre esfuerzos intensos, como en un partido.',
  'Intervalos 15-15': '15 s corriendo rápido y 15 s caminando, sin parar el bloque. Se marcan con conos la distancia que hay que recorrer en 15 s.',
  'Intervalos 4 × 4': '4 min a ritmo fuerte, como para hablar solo palabras sueltas, y 3 min suaves trotando.',
  'Carrera continua': 'Ritmo cómodo y constante, sin parar.',
  'Series de tolerancia': 'Esfuerzos de 30 s muy intensos con poca pausa: se aprende a seguir rindiendo con lactato alto. Solo para deportistas entrenados.',
  'Series de producción': 'Esfuerzos de 20–30 s al máximo con pausas largas, para que cada uno salga a tope.',
  'Bicicleta o remo suave': 'Pedaleo o remo a ritmo muy cómodo para que la sangre circule y se recupere.',
  'Rodillo de espuma': '30–60 s por zona (gemelos, cuádriceps, isquios, glúteos), presión cómoda.'
};
const clDesc = ex => CL_EJ[ex] || (typeof CL_CAL_EJ === 'object' ? CL_CAL_EJ[ex] : '') || (typeof ENT_EJ === 'object' ? ENT_EJ[ex] : '') || '';

// ---------- técnica y táctica por deporte: [nombre, cómo, trabajo (s), series, descanso (s), intensidad (0–1), vía [PCr, glu, aer] o null] ----------
// En los juegos reducidos «{n}» es el número por equipo y «{c}» el tamaño del campo
const CL_TEC = {
  futbol: [['Rondo 4 contra 1', 'Cuatro por fuera pasan a uno o dos toques y uno en medio intenta robar. Quien pierde el balón entra al medio.', 180, 3, 60, .6, [8, 12, 80]],
    ['Juego reducido {n} contra {n}', 'Partido en un campo de {c} con miniporterías, sin porteros o con comodines. Cuanto más pequeño el campo y menos jugadores, más intenso.', 240, 4, 120, .9, null],
    ['Partido condicionado', 'Partido en campo grande con una regla que obliga a lo que se quiere mejorar (por ejemplo, gol solo tras centro o a 3 toques).', 600, 2, 120, .8, [6, 10, 84]]],
  futsal: [['Rondo en espacio corto', 'Rondo 4 contra 2 en 10 × 10 m a un toque: velocidad de decisión.', 150, 3, 60, .65, [8, 14, 78]],
    ['Juego reducido {n} contra {n}', 'Partido en {c} con porterías pequeñas; regla de 2 toques si el nivel lo permite.', 180, 4, 90, .9, null],
    ['Ataque contra defensa 3 contra 2', 'Salidas rápidas de 3 atacantes contra 2 defensores hasta finalizar; se rota.', 20, 10, 40, .95, null]],
  baloncesto: [['Rueda de tiro', 'Tiro de media distancia en 5 posiciones; quien encesta suma. Luego tiros libres con cansancio.', 300, 2, 60, .55, [6, 8, 86]],
    ['Juego reducido {n} contra {n}', 'Medio campo, {n} contra {n}: se gana a 11 puntos o a 3 min.', 180, 4, 90, .9, null],
    ['Contraataque 3 contra 2', 'Tres atacan contra dos a lo largo de la cancha; el que defiende bien sale a atacar.', 15, 10, 45, .95, null]],
  voleibol: [['Recepción y colocación', 'En parejas o tríos, recepción de saque al colocador y colocación a zona 4. Calidad antes que cantidad.', 300, 2, 60, .5, [8, 8, 84]],
    ['Ataque con aproximación', 'Carrera de aproximación de 3 pasos, salto y remate. 6–8 remates por serie con descanso completo.', 8, 3, 120, .95, [60, 30, 10]],
    ['Juego reducido {n} contra {n}', 'Partido {n} contra {n} en media cancha; puntos rápidos, rotan al ganar.', 240, 3, 90, .75, [20, 20, 60]]],
  balonmano: [['Pases en carrera', 'Pases y recepciones en carrera por parejas a lo largo del campo, con lanzamiento al final.', 180, 3, 60, .65, [10, 14, 76]],
    ['Juego reducido {n} contra {n}', 'Partido en {c}, con regla de 3 pases antes de lanzar.', 240, 4, 120, .9, null],
    ['1 contra 1 en ataque', 'El atacante busca superar a su defensor en un pasillo de 6 m y lanzar.', 10, 8, 50, .95, null]],
  rugby: [['Pases en carrera', 'Líneas de 4 pasándose el balón hacia atrás mientras avanzan, a ritmo cada vez más alto.', 120, 4, 60, .7, [10, 15, 75]],
    ['Juego reducido {n} contra {n}', 'Rugby de toque {n} contra {n} en {c}: al tocar, se suelta el balón y se reorganiza.', 180, 4, 120, .9, null],
    ['Placaje con técnica segura', 'Placaje con escudo a baja velocidad: hombro, cabeza al lado y brazos que rodean. La técnica protege el cuello.', 30, 6, 60, .7, [30, 30, 40]]],
  ultimate: [['Lanzamientos por parejas', 'Revés y derecha a 10, 20 y 30 m, con pivote. Varía la altura y la curva.', 300, 2, 60, .4, [5, 5, 90]],
    ['Juego reducido {n} contra {n}', 'Partido {n} contra {n} en {c} con zonas de anotación pequeñas.', 240, 4, 120, .9, null],
    ['Cortes y recepción', 'El cortador hace un cambio de ritmo y dirección y recibe el disco en carrera; se repite desde cada lado.', 8, 10, 40, .95, null]],
  raqueta: [['Peloteo cruzado', 'Golpes de fondo cruzados buscando profundidad y regularidad.', 300, 2, 60, .55, [8, 12, 80]],
    ['Puntos de 10 s', 'Puntos jugados con intensidad máxima de unos 10 s, como en partido; pausa como entre puntos.', 10, 12, 25, .95, null],
    ['Saque y primer golpe', 'Saque a una zona y ataque del primer golpe.', 15, 10, 30, .8, [40, 25, 35]]],
  velocidad: [['Salidas de tacos', 'Salida a la voz o al disparo y 20 m al máximo; vuelve caminando.', 4, 6, 180, 1, null],
    ['Ritmo de vallas', '3–5 vallas a distancia reducida, buscando ritmo de 3 pasos.', 6, 6, 150, .9, null],
    ['Técnica de carrera', 'Skipping, multisaltos de tobillo y carrera con postura alta.', 300, 1, 60, .5, [10, 10, 80]]],
  saltos: [['Carrera de impulso con marcas', 'Carreras de impulso completas sin saltar, ajustando las marcas.', 6, 6, 120, .9, null],
    ['Batida corta', 'Batidas con 4–6 pasos de impulso, buscando una batida activa y rápida.', 4, 8, 120, .95, null],
    ['Ejercicios de vuelo', 'Saltos desde batida corta trabajando la posición en el aire y la caída.', 4, 6, 120, .9, null]],
  lanzamiento: [['Gesto por partes', 'El gesto de lanzar por partes con implemento ligero, despacio y bien.', 300, 1, 60, .4, [10, 5, 85]],
    ['Lanzamientos técnicos', 'Lanzamientos completos al 80 % con el implemento de competición.', 4, 8, 120, .85, null],
    ['Lanzamiento de balón medicinal', 'Lanzamientos de balón de 3–5 kg en el gesto de tu prueba, lo más lejos posible.', 3, 8, 90, 1, null]],
  fondo: [['Técnica de carrera', 'Skipping, talones al glúteo y 4–6 progresivos de 80 m con postura alta y brazos relajados.', 300, 1, 60, .5, [6, 6, 88]],
    ['Ritmo de competición', 'Tramos al ritmo de tu carrera objetivo para que el cuerpo lo memorice.', 120, 4, 60, .85, null],
    ['Cuestas cortas', 'Cuestas de 10 s al máximo con vuelta caminando: fuerza específica y técnica.', 10, 8, 90, 1, null]],
  triatlon: [['Técnica de nado', 'Ejercicios de brazada y respiración bilateral en series de 50 m.', 60, 6, 20, .6, [4, 8, 88]],
    ['Transición bici-carrera', 'Bloque de bici seguido de carrera corta para acostumbrar las piernas.', 600, 2, 120, .8, null],
    ['Cadencia en bici', 'Pedaleo a 95–105 pedaladas por minuto con poca resistencia.', 120, 4, 60, .6, null]],
  ciclismo: [['Cadencia alta', 'Pedaleo a 100–110 pedaladas por minuto con poca resistencia, sin rebotar en el sillín.', 60, 6, 60, .6, null],
    ['Pedaleo a una pierna', 'Pedaleo con una sola pierna para mejorar el pedaleo redondo.', 30, 6, 30, .6, null],
    ['Salidas y sprints', 'Arrancadas desde parado o lanzadas al máximo.', 10, 6, 180, 1, null]],
  natacion: [['Técnica de tu estilo', 'Ejercicios de técnica (respiración, agarre, patada) en 50 m a ritmo cómodo.', 60, 6, 20, .55, [4, 8, 88]],
    ['Salidas y virajes', 'Salidas desde el poyete y virajes al máximo con 15 m de nado.', 8, 8, 90, 1, null],
    ['Ritmo de prueba', 'Series cortas al ritmo de la prueba objetivo.', 60, 6, 60, .85, null]],
  pesas: [['Técnica con barra sola', 'Arrancada o cargada por partes con barra sola: posición, extensión y recepción.', 300, 1, 60, .4, [10, 5, 85]],
    ['Tirones', 'Tirones de arrancada o de cargada con 80–90 % del máximo del levantamiento.', 6, 4, 150, .9, null],
    ['Levantamiento técnico', 'Levantamiento completo al 70–80 %, 2 repeticiones por serie, técnica perfecta.', 6, 5, 150, .85, null]],
  combate: [['Técnica en sombra', 'Combinaciones de golpes o desplazamientos sin compañero, a ritmo controlado.', 180, 2, 60, .6, [8, 12, 80]],
    ['Técnica con compañero', 'Combinaciones o entradas con compañero que colabora, buscando precisión.', 180, 3, 60, .7, [10, 15, 75]],
    ['Asaltos de alta intensidad', 'Asaltos a ritmo de competición (con compañero o saco), como en un combate.', 120, 3, 60, .95, null]],
  gimnasia: [['Posiciones básicas', 'Hueco, arco, vela y apoyos: posiciones del cuerpo bien sostenidas.', 30, 6, 30, .6, [20, 20, 60]],
    ['Elementos del aparato', 'Elementos de tu aparato por partes, con ayuda si hace falta.', 10, 10, 90, .9, null],
    ['Aterrizajes controlados', 'Saltos y caídas con las dos piernas, quedándose quieto 2 s.', 3, 10, 30, .8, null]],
  beisbol: [['Mecánica de lanzamiento', 'Lanzamientos cortos y progresivos cuidando el brazo; nunca al máximo sin calentar el hombro.', 300, 1, 60, .5, [10, 10, 80]],
    ['Bateo', 'Bateo sobre soporte y lanzamiento suave, buscando el contacto.', 180, 3, 60, .7, [30, 20, 50]],
    ['Robo de base', 'Salida y sprint de 27 m entre bases al máximo.', 4, 6, 120, 1, null]],
  general: [['Técnica de ejercicios básicos', 'Sentadilla, bisagra de cadera, empuje y tracción con poco peso, despacio y bien.', 300, 1, 60, .5, [10, 10, 80]],
    ['Circuito de coordinación', 'Escalera de agilidad, saltos laterales y lanzamientos de balón.', 30, 6, 30, .7, null],
    ['Juego en equipo', 'Juego con balón por equipos para disfrutar moviéndose.', 300, 2, 120, .75, [10, 15, 75]]]
};
const CL_AREA = { futbol: 90, futsal: 45, balonmano: 40, rugby: 110, ultimate: 100 };
function clCampo(k, n) {
  const A = CL_AREA[k]; if (!A) return '';
  const tot = A * 2 * n, L = clRnd(Math.sqrt(tot * 1.5)), W = clRnd(tot / L);
  return `${L} × ${W} m`;
}

// ---------- una fila de la clase ----------
// f: { ex, b (bloque), s (series), rep (texto), n (repeticiones por serie), w (s de cada esfuerzo), pr (pausa entre esfuerzos, s), d (descanso entre series, s),
//      i (intensidad 0–1), int (texto), carga (texto), man (manifestación), por (para qué), dw (por qué ese descanso), e (vía), rpe, vol }
function clFila(f) {
  const n = f.n ?? 1, cont = f.cont || !(f.pr >= 10);
  // series continuas: cada serie es un esfuerzo; con pausa entre repeticiones: cada repetición es un esfuerzo
  f.e = f.e || clEner(cont ? n * f.w : f.w, f.i, cont ? f.s : n * f.s, (cont ? f.d : f.pr) || null);
  f.set = n * f.w + (n - 1) * (f.pr ?? 0);   // segundos de una serie
  f.t = Math.round(f.s * f.set + (f.s - 1) * (f.d ?? 0) + (f.cambio ?? 45));   // con el cambio de ejercicio
  f.rpe = f.rpe ?? Math.max(2, Math.min(10, Math.round(f.i * 10)));
  if (f.d && !f.dw) f.dw = `Recuperas cerca del ${Math.round(clRecPcr(f.d) * 100)} % de la fosfocreatina.`;
  return f;
}

// ---------- calentamiento dinámico (RAMP de Jeffreys: elevar, activar y movilizar, potenciar) ----------
// cada fase elige entre varias tareas según el deporte, la edad y si la sesión es en grupo; cambia de una clase a otra
const CL_CAL_EJ = {
  'Carrera con cambios de dirección': 'Trote por el espacio y, a cada palmada, cambia de dirección: adelante, atrás, de lado y en diagonal. Cada vez un poco más rápido.',
  'Rondo de calentamiento': 'Rueda de 4–5 jugadores con 1–2 en el medio: se pasan el balón a uno o dos toques y el que pierde el balón entra al medio. Sube el pulso jugando.',
  'Conducción libre': 'Cada uno con su balón por el espacio: conduce con las dos piernas, cambia de ritmo y de dirección y esquiva a los demás sin chocar.',
  'Bote libre': 'Cada uno con su balón por el espacio: bota con las dos manos, cambia de mano, de ritmo y de dirección sin mirar el balón.',
  'Pases en movimiento': 'En parejas o tríos, trotando por el espacio: pases sin parar, cada vez más rápido y a más distancia.',
  'Juego del pañuelo': 'Dos equipos numerados frente a frente. Se dice un número y salen los dos jugadores a por el pañuelo del centro: quien lo lleva a su campo sin que lo pillen gana el punto.',
  'Relevos con balón': 'Equipos en fila: cada uno lleva el balón hasta un cono y vuelve para dársela al siguiente. Cambia la forma cada ronda: botando, conduciendo, de espaldas o saltando.',
  'Juego de animales': 'Desplazamientos imitando animales: oso (manos y pies), cangrejo (boca arriba), rana (saltos) y canguro. Activa piernas, brazos y tronco jugando.',
  'Escalera de coordinación': 'Escalera en el suelo (o líneas de tiza): un pie en cada hueco, dos pies en cada hueco, lateral y entrar-salir. Primero bien, después rápido.',
  'Movilidad en desplazamiento (FIFA 11+)': 'Del calentamiento FIFA 11+: avanzando entre conos, cadera hacia fuera, cadera hacia dentro, rodeo del compañero y saltos con choque de hombros.',
  'Zancada con giro de tronco': 'Zancada larga adelante y gira el tronco hacia el lado de la pierna de delante con los brazos estirados. Alterna 6–8 por lado.',
  'Sombra de boxeo': 'En guardia, moviéndote sin parar: golpes al aire, esquivas y desplazamientos, de suave a rápido.',
  'Movilidad de hombros con banda': 'Banda elástica sujeta con las manos separadas: pásala por encima de la cabeza hacia atrás y vuelve, sin doblar los codos. Después rotaciones de hombro.',
  'Nado suave con técnica': 'Nado suave variando estilos y con ejercicios de técnica (brazo estirado, respiración cada 3), subiendo el ritmo al final.',
  'Saltos a la comba': 'Saltos a la comba suaves sobre la parte delantera del pie: pies juntos, alternos y al final unos segundos rápidos.' };
// gestos del deporte a ritmo creciente: lo último del calentamiento se parece a lo que viene
const CL_GESTO = { futbol: 'Pases, controles y conducciones de suave a rápido, con un remate al final de cada ronda.', futsal: 'Pases cortos, controles con la planta y conducciones en espacio reducido, de suave a rápido.',
  baloncesto: 'Entradas, pases picados y tiros cercanos, cada ronda más rápida.', voleibol: 'Toques de dedos y antebrazos en parejas, después ataques suaves y saques, cada vez con más fuerza.',
  balonmano: 'Pases en carrera y lanzamientos a portería al 50, 70 y 90 %.', rugby: 'Pases en línea corriendo y cambios de ritmo, de suave a rápido.', ultimate: 'Pases de revés y de derecha en carrera, cada vez más largos.',
  raqueta: 'Peloteo suave desde cerca y cada vez desde más lejos, con desplazamientos.', combate: 'Golpes y técnicas al aire o con el compañero, de suave a rápido.', beisbol: 'Lanzamientos cortos y cada vez más largos y swings suaves que suben de velocidad.',
  natacion: 'Series cortas del estilo de competición de suave a rápido, con salida y viraje.', gimnasia: 'Elementos básicos del ejercicio (rodadas, giros, saltos) de sencillos a completos.',
  ciclismo: 'En la bici, 3–4 aceleraciones de 10 s, cada una más fuerte, con pedaleo suave entre ellas.', lanzamiento: 'Lanzamientos con poco impulso y cada vez más completos, con un implemento ligero.', saltos: 'Batidas cortas y saltos con pocos pasos, cada vez más rápidos.', pesas: 'El movimiento de competición con la barra sola y después con cargas ligeras.' };
const clHash = t => [...String(t)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function clCalent(o, min) {
  const k = o.sport, t = SPORTS[k]?.t || 'pot', inf = o.edad === 'inf', grupo = !o.ind && (o.jug || 0) >= 4, F = [];
  const sal = clHash(`${k}|${o.obj}|${o.cat || o.edad}|${o.fase || ''}`) + (o.seed || 0) * 3 + (o.v || 0) * 5;
  const elige = (L, j) => L[(sal + j) % L.length];
  const tE = Math.max(3, Math.round(min * .35)), tM = Math.max(3, Math.round(min * .35)), tP = Math.max(2, min - tE - tM);
  const balonPie = ['futbol', 'futsal', 'hockey'].includes(k), balonMano = ['baloncesto', 'balonmano'].includes(k);
  // 1. elevar: subir la temperatura y el pulso, con balón y jugando si se puede
  let E;
  if (k === 'natacion') E = ['Nado suave con técnica'];
  else if (k === 'ciclismo') E = ['Bicicleta o remo suave'];
  else if (inf && grupo) E = ['Juego de persecución', 'Juego del pañuelo', 'Relevos con balón', 'Juego de animales'];
  else if (inf) E = ['Juego de animales', 'Carrera con cambios de dirección'];
  else if (k === 'combate') E = ['Saltos a la comba', 'Sombra de boxeo', 'Trote suave'];
  else if (t === 'eq' && grupo) E = [...(balonPie ? ['Rondo de calentamiento', 'Conducción libre'] : balonMano ? ['Bote libre', 'Pases en movimiento'] : k === 'raqueta' ? [] : ['Pases en movimiento']), 'Carrera con cambios de dirección', 'Juego de persecución'];
  else if (t === 'eq') E = [balonPie ? 'Conducción libre' : balonMano ? 'Bote libre' : 'Carrera con cambios de dirección', 'Trote suave'];
  else E = ['Trote suave', 'Carrera con cambios de dirección', 'Escalera de coordinación'];
  const ex1 = elige(E, 0), jueg = /Juego|Rondo|Relevos/.test(ex1);
  F.push(clFila({ ex: ex1, b: 'cal', s: 1, rep: `${tE} min`, w: tE * 60, i: jueg ? .6 : .5, cont: 1, int: jueg ? 'Suave a moderado, jugando' : 'Suave: se puede hablar', carga: /balón|Rondo|Bote|Conducción|Pases/.test(ex1) ? 'Peso corporal y balón' : 'Peso corporal',
    man: 'Elevar la temperatura y el pulso', por: jueg ? 'Sube la temperatura y el pulso jugando: más motivación y ya se toman decisiones como en el deporte.' : 'Sube la temperatura del músculo y el pulso: el cuerpo rinde más y se lesiona menos.', cambio: 15 }));
  // 2. movilizar y activar
  const M = ['Movilidad dinámica', 'Zancada con giro de tronco', ...(t === 'eq' && grupo && !inf ? ['Movilidad en desplazamiento (FIFA 11+)'] : [])];
  if (['raqueta', 'voleibol', 'natacion', 'combate', 'lanzamiento', 'beisbol', 'pesas'].includes(k)) M.unshift('Movilidad de hombros con banda');
  const ex2 = inf ? 'Movilidad dinámica' : elige(M, 1);
  F.push(clFila({ ex: ex2, b: 'cal', s: 1, rep: `${Math.ceil(tM / 2)} min`, w: Math.ceil(tM / 2) * 60, i: .35, cont: 1, int: 'Muy suave', carga: /banda/.test(ex2) ? 'Banda elástica' : 'Peso corporal', man: 'Movilizar', por: 'Mueve las articulaciones en el rango que pedirá la sesión.', cambio: 15 }));
  const ex3 = inf ? (ex1 === 'Juego de animales' ? 'Equilibrio a una pierna' : 'Juego de animales') : 'Activación de glúteos y tronco';
  F.push(clFila({ ex: ex3, b: 'cal', s: 1, rep: `${Math.floor(tM / 2) || 1} min`, w: (Math.floor(tM / 2) || 1) * 60, i: .45, cont: 1, int: 'Suave', carga: inf ? 'Peso corporal' : 'Peso corporal o banda elástica', man: 'Activar', por: 'Enciende los músculos que estabilizan la rodilla, la cadera y la espalda. El calentamiento preventivo (FIFA 11+) reduce las lesiones.', cambio: 15 }));
  // 3. potenciar: lo rápido, o el gesto del deporte cada vez más rápido
  const rapido = ['fuerza', 'potencia', 'velocidad', 'anaerobica', 'activacion'].includes(o.obj) || ['pot', 'eq'].includes(t), salto = o.obj === 'potencia' || o.obj === 'fuerza';
  const gesto = CL_GESTO[k] && !(o.ind && t === 'eq');
  const P = rapido ? [salto ? 'salto' : 'acel', ...(gesto && !salto ? ['gesto'] : []), ...(t === 'eq' && !inf && o.obj !== 'fuerza' ? ['505'] : [])] : ['natacion', 'ciclismo'].includes(k) ? ['gesto'] : [gesto ? 'gesto' : 'tec', 'tec', ...(inf ? [] : ['esc'])];
  const p = elige(P, 2);
  F.push(clFila(p === 'salto' ? { ex: 'Saltos de activación', b: 'cal', s: 1, n: 4, rep: '4 saltos', w: 3, pr: 30, i: .85, int: 'Del 70 al 95 %, cada uno más alto', carga: 'Peso corporal', man: 'Potenciar', por: 'Prepara el sistema nervioso para lo rápido que viene después (potenciación).', cambio: 30 }
    : p === 'acel' ? { ex: 'Aceleraciones progresivas', b: 'cal', s: 1, n: 4, rep: '4 × 30 m', w: 6, pr: 30, i: .85, int: 'Del 70 al 95 %, cada una más rápida', carga: 'Peso corporal', man: 'Potenciar', por: 'Prepara el sistema nervioso para lo rápido que viene después (potenciación).', cambio: 30 }
    : p === '505' ? { ex: 'Cambios de dirección 5-0-5', b: 'cal', s: 1, n: 4, rep: '4 repeticiones', w: 4, pr: 30, i: .85, int: 'Del 70 al 95 %, frenando bien', carga: 'Peso corporal', man: 'Potenciar', por: 'Frenar y cambiar de dirección rápido, como en el partido, con el cuerpo ya caliente.', cambio: 30 }
    : p === 'gesto' ? { ex: 'Gestos del deporte a ritmo creciente', desc: CL_GESTO[k], b: 'cal', s: 1, rep: `${tP} min`, w: tP * 60, i: .7, cont: 1, int: 'De suave a casi competición', carga: 'Material del deporte', man: 'Potenciar con el gesto', por: 'El final del calentamiento se parece a lo que viene: el cuerpo y la cabeza llegan listos.', cambio: 15 }
    : p === 'esc' ? { ex: 'Escalera de coordinación', b: 'cal', s: 1, rep: `${tP} min`, w: tP * 60, i: .6, cont: 1, int: 'Primero bien, después rápido', carga: 'Escalera o líneas en el suelo', man: 'Coordinación', por: 'Pies rápidos y coordinados antes del trabajo principal.', cambio: 15 }
    : { ex: 'Técnica de carrera', b: 'cal', s: 1, rep: `${tP} min`, w: tP * 60, i: .6, cont: 1, int: 'Moderado', carga: 'Peso corporal', man: 'Coordinación', por: 'Afina la técnica antes del trabajo principal.', cambio: 15 }));
  return F;
}

// ---------- parte principal física según el objetivo ----------
function clFisico(o, D) {
  const L = o.nivel, inf = o.edad === 'inf', juv = o.edad === 'juv', mas = o.edad === 'mas', k = o.sport, t = SPORTS[k]?.t || 'pot';
  // en la preparación general del macrociclo, los saltos y la velocidad se quedan en lo básico (técnica antes que intensidad)
  const iLv0 = { ini: 0, ama: 1, comp: 2, alto: 3 }[L], iLv = o.fase === 'G' && ['potencia', 'velocidad'].includes(o.obj) ? Math.min(iLv0, 1) : iLv0;
  const F = [], gym = o.mat === 'gym' && !inf, man = o.mat !== 'campo';
  const modo = { natacion: 'nadando', ciclismo: 'en bici', triatlon: 'corriendo o en bici' }[k] || 'corriendo', corre = modo === 'corriendo';
  const fcTxt = (a, b) => D.fcm ? ` (${Math.round(D.fcm * a / 100)}–${Math.round(D.fcm * b / 100)} lpm)` : '';
  if (o.obj === 'fuerza') {
    // series × repeticiones, % del 1RM, repeticiones en reserva y descanso según el nivel (NSCA; González-Badillo)
    let [s, n, pct, rir, d] = [[2, 12, 60, 4, 90], [3, 8, 72, 3, 120], [4, 5, 82, 2, 180], [5, 3, 88, 1, 240]][iLv];
    // fase del macrociclo: general = más repeticiones y menos peso; específica = fuerza máxima; precompetitiva y puesta a punto = explosiva; competición = mantener con menos series
    const vel = o.fase === 'P' || o.fase === 'T';
    if (o.fase === 'G') { n = Math.min(12, n + 3); pct = Math.max(55, pct - 12); rir = Math.min(4, rir + 1); d = Math.max(60, d - 60); }
    else if (vel) { n = Math.max(3, Math.min(5, n - 2)); pct = Math.min(pct, 80); rir = Math.max(rir, 2); }
    else if (o.fase === 'C') s = Math.max(2, s - 1);
    if (juv && pct > 80) { pct = 80; n = 5; }   // jóvenes: técnica primero y sin cargas máximas (Lloyd 2014)
    if (mas) d = Math.round(d * 1.2 / 15) * 15;
    const dw = pct >= 85 ? 'Con más del 85 % del 1RM, el sistema nervioso y la fosfocreatina necesitan 3–5 min para que la siguiente serie salga igual de fuerte.'
      : pct >= 75 ? 'Con cargas del 75–85 %, 2–3 min dejan recuperar casi toda la fosfocreatina sin enfriarse.'
      : 'Con cargas moderadas basta con 1–2 min: se busca técnica y algo de fatiga para ganar músculo.';
    const carga = (ex, base) => { const kg = clKg(D, ex, pct); return `${base}, ${pct} % del 1RM${kg ? ` (≈ ${kg} kg para ${D.a.name})` : ''}`; };
    const rirTxt = vel ? `Cada repetición a máxima velocidad; deja ${rir} en reserva` : `Deja ${rir} repeticiones en reserva`;
    const vbt = L === 'alto' ? '. Con encoder: corta la serie si la velocidad cae más de un 20 %' : '';
    const base = (ex, b, man, por, x = {}) => clFila({ ex, b: 'fis', s, n, rep: `${s} × ${n}`, w: 2.5, pr: 0, i: .6 + pct / 250, d, int: rirTxt + vbt, rpe: 10 - rir, carga: b, man, por, dw, ...x });
    if (inf) {
      F.push(clFila({ ex: 'Sentadilla con peso corporal', b: 'fis', s: 2, n: 10, rep: '2 × 10', w: 3, pr: 0, i: .55, d: 60, int: 'Con buena técnica, sin cansarse del todo', carga: 'Peso corporal', man: 'Fuerza general y técnica', por: 'En niños, la fuerza con su peso y buena técnica mejora la coordinación y protege de lesiones (Lloyd 2014).', dw: 'Descanso corto: la carga es ligera.' }));
      F.push(clFila({ ex: 'Flexiones', b: 'fis', s: 2, n: 8, rep: '2 × 6–8', w: 3, pr: 0, i: .6, d: 60, int: 'Con las rodillas apoyadas si hace falta', carga: 'Peso corporal', man: 'Fuerza general', por: 'Fuerza del tren superior y del tronco.', dw: 'Descanso corto: la carga es ligera.' }));
      F.push(clFila({ ex: 'Plancha', b: 'fis', s: 2, n: 1, rep: '2 × 20 s', w: 20, pr: 0, i: .5, d: 40, int: 'Cuerpo recto', carga: 'Peso corporal', man: 'Estabilidad del tronco', por: 'Un tronco fuerte transmite mejor la fuerza y protege la espalda.', dw: 'Descanso corto.' }));
      F.push(clFila({ ex: 'Equilibrio a una pierna', b: 'fis', s: 2, n: 2, rep: '2 × 20 s por pierna', w: 20, pr: 10, i: .4, d: 30, int: 'Sin apoyar el otro pie', carga: 'Peso corporal', man: 'Equilibrio', por: 'Mejora el control de la rodilla y el tobillo.', dw: 'Descanso corto.' }));
      return F;
    }
    if (gym) {
      F.push(base('Sentadilla trasera', carga('Sentadilla', 'Barra'), 'Fuerza máxima de piernas', 'El ejercicio base de fuerza de piernas: más fuerza para saltar, acelerar y frenar.'));
      F.push(base('Peso muerto rumano', carga('Peso muerto', 'Barra'), 'Fuerza de cadera e isquiotibiales', 'Fortalece la cadena posterior, clave para correr rápido y proteger los isquios.', { s: Math.max(2, s - 1), rep: `${Math.max(2, s - 1)} × ${n}` }));
      F.push(base(t === 'res' ? 'Zancada búlgara' : 'Press de banca', t === 'res' ? 'Mancuernas, peso que permita la técnica' : carga('Press de banca', 'Barra'), t === 'res' ? 'Fuerza a una pierna' : 'Fuerza de empuje', t === 'res' ? 'Trabaja cada pierna por separado, como al correr o pedalear.' : 'Fuerza del tren superior para empujar, lanzar y aguantar contactos.'));
      F.push(base('Dominadas', `Peso corporal${iLv >= 2 ? ' o lastre' : ''}`, 'Fuerza de tracción', 'Equilibra la espalda con el pecho y protege el hombro.', { rep: `${s} × ${Math.max(3, n - 2)}–${n}` }));
    } else if (man) {
      F.push(base('Sentadilla goblet', 'Mancuerna o pesa rusa pegada al pecho', 'Fuerza de piernas', 'La sentadilla con mancuerna enseña la técnica y da fuerza sin barra.', { int: `Elige un peso con el que te queden ${rir} repeticiones`, carga: 'Mancuerna o pesa rusa' }));
      F.push(base('Peso muerto rumano con mancuernas', 'Mancuernas', 'Fuerza de cadera e isquiotibiales', 'Cadena posterior fuerte para correr y proteger los isquios.', { int: `Te deben quedar ${rir} repeticiones`, carga: 'Mancuernas' }));
      F.push(base('Zancada búlgara', 'Mancuernas', 'Fuerza a una pierna', 'Cada pierna por separado, como en el deporte.', { int: `Te deben quedar ${rir} repeticiones`, carga: 'Mancuernas', rep: `${s} × ${n} por pierna` }));
      F.push(base('Press militar con mancuernas', 'Mancuernas', 'Fuerza de empuje', 'Hombros y brazos fuertes y estables.', { int: `Te deben quedar ${rir} repeticiones`, carga: 'Mancuernas' }));
      F.push(base('Remo con mancuerna', 'Mancuerna', 'Fuerza de tracción', 'Espalda fuerte para equilibrar el empuje.', { int: `Te deben quedar ${rir} repeticiones`, carga: 'Mancuerna', rep: `${s} × ${n} por brazo` }));
    } else {
      F.push(base('Sentadilla búlgara con peso corporal', 'Peso corporal', 'Fuerza a una pierna', 'Sin pesas, trabajar a una pierna da carga suficiente.', { int: 'Baja en 3 s y sube rápido', carga: 'Peso corporal', rep: `${s} × ${Math.max(8, n)} por pierna`, n: Math.max(8, n) }));
      F.push(base('Puente de glúteos a una pierna', 'Peso corporal', 'Fuerza de cadera', 'Glúteos fuertes para correr, saltar y proteger la rodilla.', { int: 'Aguanta 2 s arriba', carga: 'Peso corporal', rep: `${s} × 10 por pierna`, n: 10 }));
      F.push(base('Flexiones', 'Peso corporal', 'Fuerza de empuje', 'Tren superior y tronco sin material.', { int: 'Cerca del fallo pero con técnica', carga: 'Peso corporal', rep: `${s} × 8–15`, n: 12 }));
      F.push(base('Remo invertido', 'Peso corporal', 'Fuerza de tracción', 'Espalda fuerte con una barra baja o una mesa firme.', { int: 'Cuerpo recto', carga: 'Peso corporal', rep: `${s} × 8–12`, n: 10 }));
    }
    F.push(clFila({ ex: 'Nórdico', b: 'fis', s: Math.min(3, s), n: iLv ? 5 : 3, rep: `${Math.min(3, s)} × ${iLv ? 5 : 3}`, w: 4, pr: 0, i: .8, d: 90, int: 'Baja lo más despacio que puedas', carga: 'Peso corporal (excéntrico)', man: 'Fuerza excéntrica', por: 'Reduce a la mitad las lesiones de isquiotibiales en deportes con sprint (van der Horst 2015).', dw: 'El nórdico cansa mucho el músculo: 90 s para hacerlo bien.' }));
    const ex = ENT_EXTRA?.[k];
    if (ex) F.push(clFila({ ex: ex[0], b: 'fis', s: 2, n: 8, rep: ex[1], w: 3, pr: 0, i: .6, d: 45, int: 'Controlado', carga: 'Peso corporal o banda', man: 'Prevención específica', por: `Protege la zona que más se lesiona en ${SPORTS[k].n.toLowerCase()}.`, dw: 'Descanso corto: ejercicio de baja carga.' }));
  } else if (o.obj === 'potencia') {
    const cont = [40, 60, 90, 110][iLv] * (mas ? .7 : 1) * (inf ? .6 : 1), dj = juv ? 0 : [0, 0, 30, 40][iLv];   // sin drop jumps en clases de menores (plio.js: solo desde los 16, en su propia etapa)
    const dw = 'Cada salto debe salir al máximo: con 1,5–2 min recuperas más del 90 % de la fosfocreatina.';
    const pl = (ex, s, n, rep, i, man, por, x = {}) => clFila({ ex, b: 'fis', s, n, rep, w: 1, pr: 5, i, d: 120, int: 'Máxima altura o distancia, aterrizaje estable', carga: 'Peso corporal', man, por, dw, ...x });
    if (inf || iLv === 0) {
      F.push(pl('Saltos a la comba', 3, 30, '3 × 30 s', .7, 'Rigidez del tobillo', 'Tobillos rápidos y elásticos.', { w: 30, n: 1, d: 60, dw: 'Descanso corto: baja intensidad.' }));
      F.push(pl('Aterrizaje pegado', 3, 5, '3 × 5', .7, 'Frenado', 'Aprender a aterrizar bien es la base de saltar más y lesionarse menos.', { d: 60, dw: 'Descanso corto: baja intensidad.' }));
      F.push(pl('Sentadilla con salto', 3, 5, '3 × 5', .95, 'Explosiva', 'Primer salto de potencia con buen aterrizaje.'));
      F.push(pl('Salto horizontal', 3, 4, '3 × 4', .95, 'Explosiva horizontal', 'Potencia hacia delante, como al arrancar.'));
    } else {
      if (gym && iLv >= 2) F.push(clFila({ ex: 'Contraste: sentadilla + saltos al cajón', b: 'fis', s: [0, 0, 3, 4][iLv], n: 5, rep: `${[0, 0, 3, 4][iLv]} × (${juv ? 5 : 3} sentadillas al ${juv ? 80 : iLv === 3 ? 87 : 85} % + 5 saltos)`, w: 2.5, pr: 0, i: .97, d: 240, int: 'La sentadilla pesada pero rápida; los saltos al máximo', carga: `Barra al ${juv ? 80 : iLv === 3 ? 87 : 85} % del 1RM${clKg(D, 'Sentadilla', juv ? 80 : iLv === 3 ? 87 : 85) ? ` (≈ ${clKg(D, 'Sentadilla', juv ? 80 : iLv === 3 ? 87 : 85)} kg)` : ''} + peso corporal`, man: 'Potenciación post-activación', por: 'La serie pesada activa al máximo el sistema nervioso y los saltos posteriores salen más potentes (Seitz y Haff 2016).', dw: 'Entre 3 y 4 min: la potenciación es mayor cuando la fatiga ya ha bajado.' }));
      if (gym) F.push(clFila({ ex: iLv === 3 ? 'Cargada colgante' : 'Sentadilla con salto con barra', b: 'fis', s: 4, n: 3, rep: '4 × 3', w: 2, pr: 0, i: .95, d: 150, int: 'Máxima velocidad. Con encoder: pérdida de velocidad menor al 10 %', carga: iLv === 3 ? 'Barra, 70–80 % del 1RM de cargada' : 'Barra, 20–30 % del 1RM de sentadilla', man: 'Fuerza explosiva', por: 'Mover una carga moderada lo más rápido posible desarrolla la potencia.', dw: '2–3 min: la calidad manda; sin fatiga la barra va más rápida.' }));
      else if (man) F.push(clFila({ ex: 'Salto con mancuernas', b: 'fis', s: 4, n: 4, rep: '4 × 4', w: 1.5, pr: 3, i: .95, d: 120, int: 'Máxima altura', carga: 'Mancuernas del 10–20 % del peso corporal', man: 'Fuerza explosiva', por: 'Saltar con poca carga mejora la potencia sin la técnica de la halterofilia.', dw }));
      if (man) F.push(clFila({ ex: 'Lanzamiento de balón medicinal', b: 'fis', s: 3, n: 5, rep: '3 × 5', w: 1.5, pr: 10, i: .95, d: 90, int: 'Máxima distancia', carga: 'Balón de 3–5 kg', man: 'Potencia de todo el cuerpo', por: 'Une piernas, tronco y brazos en un gesto explosivo.', dw }));
      F.push(pl('Saltos al cajón', 4, 5, '4 × 5', .95, 'Explosiva vertical', 'Saltar alto aterrizando arriba reduce el impacto.'));
      if (dj) F.push(pl('Drop jump', 3, 5, `3 × 5 desde ${dj} cm`, 1, 'Reactiva (ciclo estiramiento-acortamiento)', 'Rebotar rápido del suelo: tiempo de contacto corto, como en el deporte. Mídelo con la app para ver el RSI.', { w: .25, int: 'Contacto lo más corto posible y alto' }));
      F.push(pl(iLv >= 2 ? 'Saltos de vallas bajas' : 'Saltos laterales a una pierna', 3, 5, '3 × 5', .9, 'Reactiva', 'Rebotes encadenados y cambios de dirección.'));
    }
    F.forEach(f => f.vol = 'contactos');
    F.push({ nota: `Volumen de saltos: unos ${Math.round(cont)} contactos en total, adecuado para el nivel ${CL_NIV[L].n.toLowerCase()} (Chu).` });
  } else if (o.obj === 'velocidad') {
    const metros = [150, 200, 300, 400][iLv] * (mas ? .8 : 1), d10 = s => Math.max(90, Math.min(240, s * 6));
    if (inf) F.push(clFila({ ex: o.ind ? 'Salidas de reacción' : 'Relevos de reacción', b: 'fis', s: 3, n: 4, rep: '3 × 4 salidas de 10 m', w: 2.5, pr: 30, i: .95, d: 90, int: 'Al máximo, en juego', carga: 'Peso corporal', man: 'Reacción y aceleración', por: 'En niños la velocidad se entrena jugando: reacción, salidas y relevos.', dw: 'Pausas largas para que cada salida sea rápida.' }));
    else {
      F.push(clFila({ ex: 'Aceleraciones desde parado', b: 'fis', s: 2, n: 4, rep: '2 × 4 × 15 m', w: 2.5, pr: 90, i: 1, d: 180, int: iLv ? 'Al máximo' : 'Al 90 %', carga: 'Peso corporal', man: 'Aceleración', por: 'Los primeros metros deciden la mayoría de las jugadas.', dw: '1 min por cada 10 m: recuperas más del 90 % de la fosfocreatina y cada sprint sale igual de rápido.' }));
      if (iLv >= 1 && corre) F.push(clFila({ ex: 'Sprint resistido en cuesta', b: 'fis', s: 1, n: 4, rep: '4 × 15 m en cuesta suave', w: 3, pr: 120, i: 1, d: 0, int: 'Al máximo', carga: 'Pendiente del 5–10 % (o trineo con ~10 % del peso)', man: 'Fuerza aplicada a la aceleración', por: 'La cuesta obliga a empujar más el suelo con el cuerpo inclinado.', dw: 'Vuelta caminando: 2 min.' }));
      if (iLv >= 2 && corre) F.push(clFila({ ex: 'Sprint lanzado', b: 'fis', s: 1, n: 3, rep: '3 × 20 m lanzados (20 m de impulso)', w: 2.5, pr: d10(40), i: 1, d: 0, int: 'Máxima velocidad', carga: 'Peso corporal', man: 'Velocidad máxima', por: 'Entrena la velocidad punta y la técnica de carrera rápida.', dw: 'Distancia total de 40 m: unos 4 min para recuperar del todo.' }));
      if (t === 'eq' || k === 'combate' || k === 'raqueta') F.push(clFila({ ex: 'Cambios de dirección 5-0-5', b: 'fis', s: 1, n: 6, rep: '6 (3 con cada pie de giro)', w: 2.5, pr: 90, i: 1, d: 0, int: 'Máximo, frenando con pasos cortos', carga: 'Peso corporal', man: 'Agilidad', por: 'Frenar y volver a salir rápido sin perder el control de la rodilla.', dw: '90 s: esfuerzo corto y máximo.' }));
    }
    F.push({ nota: `Volumen de sprint: ${Math.round(metros)} m como máximo a alta velocidad. Si se nota que van más lentos, se para: cansado ya no se entrena velocidad.` });
  } else if (o.obj === 'aerobica') {
    if (inf || iLv === 0) F.push(clFila({ ex: corre ? 'Carrera continua' : 'Carrera continua', b: 'fis', s: 1, rep: `${clRnd(15 * CL_NIV[L].vol + 5)} min ${modo}`, w: (clRnd(15 * CL_NIV[L].vol + 5)) * 60, i: .65, cont: 1, int: `Cómodo: se puede hablar${fcTxt(65, 75)}`, carga: 'Interna: 65–75 % de la frecuencia cardiaca máxima', man: 'Base aeróbica', por: 'Más capilares y mitocondrias: se recupera mejor entre esfuerzos.' }));
    else if (t === 'eq') {
      const v = D.ift ? D.ift * .95 : null;
      F.push(clFila({ ex: 'Intervalos 15-15', b: 'fis', s: [0, 2, 3, 3][iLv], n: 16, rep: `${[0, 2, 3, 3][iLv]} bloques de 8 min (15 s rápido / 15 s caminando)`, w: 15, pr: 15, i: .9, d: 180, int: `95 % de la VIFT del 30-15${v ? ` (${Math.round(v * .95 / 3.6 * 15)} m en 15 s para ${D.a.name})` : ''}`, carga: 'Externa: velocidad de carrera; interna: más del 90 % de la FC máxima al final', man: 'Potencia aeróbica', por: 'Pasa mucho tiempo cerca del consumo máximo de oxígeno con esfuerzos parecidos a los del partido (Buchheit y Laursen 2013).', dw: '3 min entre bloques: el pulso baja a ~120–130 lpm y el siguiente bloque se hace a la misma velocidad.' }));
    } else {
      const s = [0, 4, 5, 6][iLv];
      F.push(clFila({ ex: 'Intervalos 4 × 4', b: 'fis', s: Math.min(4, s), n: 1, rep: `${Math.min(4, s)} × 4 min ${modo}`, w: 240, pr: 0, i: .9, d: 180, int: `90–95 % de la FC máxima${fcTxt(90, 95)}${D.vam && corre ? `; ≈ ${Math.round(D.vam * .9 * 10) / 10} km/h (90 % de la VAM)` : ''}`, carga: 'Interna: frecuencia cardiaca; externa: ritmo', man: 'Potencia aeróbica (VO₂máx)', por: 'Es de los métodos más eficaces para subir el VO₂máx (Helgerud 2007).', dw: '3 min trotando suave (1:0,75): el pulso baja lo justo para repetir a la misma intensidad.' }));
      if (iLv >= 2) F.push(clFila({ ex: 'Carrera continua', b: 'fis', s: 1, rep: `15 min ${modo} suave`, w: 900, i: .65, cont: 1, int: `Zona 2${fcTxt(65, 75)}`, carga: 'Interna', man: 'Base aeróbica', por: 'Suma volumen aeróbico sin fatiga extra.' }));
    }
  } else if (o.obj === 'anaerobica') {
    if (inf) F.push(clFila({ ex: o.ind ? 'Salidas de reacción' : 'Relevos de reacción', b: 'fis', s: 3, n: 5, rep: o.ind ? '3 × 5 salidas de 10 m' : '3 × 5 relevos', w: 4, pr: 20, i: .9, d: 120, int: 'En juego', carga: 'Peso corporal', man: 'Repetir esfuerzos jugando', por: 'En niños no se entrena el lactato a propósito: se juega a relevos con pausas.', dw: '2 min entre rondas.' }));
    else {
      const sp = iLv >= 2 ? 30 : 20, ser = [2, 2, 3, 3][iLv];
      F.push(clFila({ ex: 'Repetición de sprints', b: 'fis', s: ser, n: 6, rep: `${ser} × 6 × ${sp} m (salida cada 25 s)`, w: sp / 6.5, pr: Math.round(25 - sp / 6.5), i: 1, d: 240, int: 'Cada sprint al máximo', carga: 'Peso corporal', man: 'Capacidad de repetir sprints', por: 'Mejora la capacidad de repetir esfuerzos máximos con poca pausa, como en un partido (Bishop 2011).', dw: 'Entre sprints la pausa es corta a propósito (~20 s: recuperas solo ~40 % de la fosfocreatina). Entre series, 4 min.' }));
      if (iLv >= 2) {
        const tol = iLv === 3;
        F.push(clFila({ ex: tol ? 'Series de tolerancia' : 'Series de producción', b: 'fis', s: 1, n: tol ? 6 : 4, rep: tol ? `6 × 30 s ${modo} (pausa 30 s)` : `4 × 20 s ${modo} al máximo (pausa 2 min)`, w: tol ? 30 : 20, pr: tol ? 30 : 120, i: tol ? .92 : 1, d: 0, int: tol ? 'Muy intenso y constante' : 'Máximo', carga: 'Interna: lactato alto, RPE 9–10', man: tol ? 'Tolerancia láctica' : 'Potencia glucolítica', por: tol ? 'Acostumbra al cuerpo a seguir rindiendo con mucho lactato. Solo en deportistas muy entrenados y lejos de un partido.' : 'Esfuerzos de 20 s al máximo: suben la potencia de la vía glucolítica.', dw: tol ? 'Pausa 1:1, incompleta a propósito.' : 'Pausa 1:6 para que cada repetición salga al máximo.' }));
      }
    }
  } else if (o.obj === 'prevencion' || o.obj === 'activacion') {
    if (o.obj === 'activacion') {
      F.push(clFila({ ex: 'Aceleraciones desde parado', b: 'fis', s: 1, n: 4, rep: '4 × 10 m', w: 2, pr: 60, i: .95, d: 0, int: 'Rápido pero sin forzar', carga: 'Peso corporal', man: 'Activación', por: 'Mañana se compite: estímulos cortos y rápidos para llegar despierto sin fatiga.', dw: '1 min: sin fatiga.' }));
      F.push(clFila({ ex: 'Saltos de activación', b: 'fis', s: 1, n: 5, rep: '5 saltos', w: 1, pr: 20, i: .9, d: 0, int: 'Rápidos', carga: 'Peso corporal', man: 'Activación', por: 'Pocos saltos rápidos activan sin cansar.', dw: 'Pausa corta.' }));
    } else {
      F.push(clFila({ ex: 'Rodillo de espuma', b: 'fis', s: 1, rep: '5 min', w: 300, i: .3, cont: 1, int: 'Presión cómoda', carga: 'Rodillo', man: 'Recuperación', por: 'Reduce la sensación de cargas y mejora el rango de movimiento por un rato.' }));
      F.push(clFila({ ex: 'Nórdico', b: 'fis', s: 2, n: 4, rep: '2 × 4', w: 4, pr: 0, i: .8, d: 90, int: 'Despacio', carga: 'Peso corporal (excéntrico)', man: 'Fuerza excéntrica', por: 'Reduce las lesiones de isquiotibiales.', dw: '90 s.' }));
      F.push(clFila({ ex: 'Copenhagen', b: 'fis', s: 2, n: 6, rep: '2 × 6 por lado', w: 3, pr: 0, i: .7, d: 60, int: 'Controlado', carga: 'Peso corporal', man: 'Fuerza de aductores', por: 'Reduce las lesiones de ingle (Harøy 2019).', dw: '1 min.' }));
      F.push(clFila({ ex: 'Equilibrio a una pierna', b: 'fis', s: 2, n: 2, rep: '2 × 30 s por pierna', w: 30, pr: 10, i: .4, d: 30, int: 'Rodilla alineada con el pie', carga: 'Peso corporal', man: 'Control neuromuscular', por: 'Menos esguinces de tobillo y lesiones de rodilla.', dw: 'Pausa corta.' }));
      F.push(clFila({ ex: 'Plancha lateral', b: 'fis', s: 2, n: 2, rep: '2 × 30 s por lado', w: 30, pr: 10, i: .5, d: 30, int: 'Cadera alta', carga: 'Peso corporal', man: 'Estabilidad del tronco', por: 'Tronco estable para proteger la espalda.', dw: 'Pausa corta.' }));
      F.push(clFila({ ex: 'Movilidad de tobillo y cadera', b: 'fis', s: 1, rep: '5 min', w: 300, i: .3, cont: 1, int: 'Suave', carga: 'Peso corporal', man: 'Movilidad', por: 'Más rango de movimiento en las articulaciones que más trabajan.' }));
    }
  }
  return F;
}

// ---------- parte técnico-táctica del deporte ----------
// tareas del aspecto para la edad; si quedan menos de 2 (p. ej. sin contacto con niños), se completan con la técnica general del deporte
function clAspPara(sp, k, cat) {
  const E = clAspEj(sp, k, cat); if (E.length >= 2) return E;
  return E.concat((CL_TEC[sp] || CL_TEC.general).filter(x => !E.some(y => y[0] === x[0])).slice(0, 2 - E.length + 1));
}
function clTecnica(o, minDisp, modo) {
  const k = CL_TEC[o.sport] ? o.sport : 'general', L = o.nivel, iLv = { ini: 0, ama: 1, comp: 2, alto: 3 }[L] ?? 1;
  const cat = clCat(o.cat), n = Math.max(2, Math.min(Math.min(5, cat.jug || 5), Math.floor((o.jug || 10) / 2))), campo = clCampo(k, n);
  const asp = o.asp && clAspDe(o.sport, o.asp), base = o.ind ? clSoloPara(o.sport, asp ? o.asp : '', o.cat) : asp ? clAspPara(o.sport, o.asp, o.cat) : CL_TEC[k];
  let D = base.slice();
  if (modo === 'aprende') D = base.filter(x => !/\{n\}/.test(x[0])).sort((x, y) => x[5] - y[5]).slice(0, 2);
  else if (modo === 'juego') { const J = base.filter(x => /\{n\}/.test(x[0])); D = J.length ? J : base.filter(x => x[5] >= .8); }
  else if (o.obj === 'activacion') D = D.slice(0, 1);
  else if (['fuerza', 'potencia'].includes(o.obj)) D = D.filter(x => x[5] <= .9).slice(0, 2);
  else if (o.obj === 'prevencion') D = D.filter(x => x[5] <= .7).slice(0, 1);
  if (!D.length) D = base.slice(0, 1);
  if ((o.jug || 0) < 4) D = D.filter(x => !/\{n\}/.test(x[0]));
  if (!D.length) D = base.filter(x => !/\{n\}/.test(x[0])).slice(0, 1);
  if (!D.length) D = (o.ind ? base : CL_TEC[k]).slice(0, 1);
  const F = D.map(([ex, como, w, s, d, i, e]) => {
    const exN = ex.replace(/\{n\}/g, n), nombre = exN, juego = /\{n\}/.test(ex);
    // juegos reducidos: menos jugadores y campo más pequeño = más intensidad (Hill-Haas 2011)
    const ii = juego ? Math.min(.95, .8 + (5 - n) * .04) : i;
    const ee = e || (juego ? [Math.round(14 + (5 - n) * 2), Math.round(22 + (5 - n) * 3), 0].map((v, j, A) => j < 2 ? v : 100 - A[0] - A[1]) : null);
    const sF = Math.max(1, Math.round(s * Math.min(1.2, .7 + iLv * .17)));
    const cont = w >= 60;
    return clFila({ ex: nombre, ex0: ex, solo: o.ind || undefined, jug: juego || /rondo|partido|juego|puntos de|\d+ contra \d+/i.test(nombre) ? 1 : 0, asp: o.asp || undefined, esp: juego && campo ? campo : undefined, desc: como.replace(/\{n\}/g, n).replace(/\{c\}/g, campo || 'un espacio reducido'), b: 'tec', s: cont ? sF : 1, n: cont ? 1 : sF,
      rep: cont ? `${sF} × ${clT(w)}` : `${sF} repeticiones`, w, pr: cont ? 0 : d, d: cont ? d : 0, i: ii, e: ee,
      int: ii >= .9 ? 'Alta, como en competición' : ii >= .7 ? 'Media-alta' : 'Media, con atención a la técnica',
      carga: juego ? 'Interna: FC y RPE; se regula con el tamaño del campo, el número de jugadores y las reglas' : 'Técnica del deporte',
      man: juego ? 'Técnico-táctica con carga física' : 'Técnica', por: modo === 'aprende' ? 'Aprender el gesto sin cansancio, con muchas repeticiones de calidad, antes de usarlo en las tareas exigentes.'
        : juego ? 'Junta técnica, decisión y condición física en una situación real de juego.' : 'Repetir los gestos del deporte con calidad.',
      dw: juego ? `Pausa de la mitad del tiempo de juego (1:${Math.round(d / w * 10) / 10 || .5}): se recupera lo justo para que el siguiente bloque sea igual de intenso.` : d >= 120 ? 'Pausa completa: cada repetición debe salir a máxima calidad.' : 'Pausa corta para corregir y repetir.' });
  });
  return clAjusta(F, minDisp);
}
// ajustar al tiempo disponible: se reparten series o repeticiones entre las tareas (hasta 4 veces lo previsto) o se quitan
function clAjusta(F, minDisp) {
  const cuenta = f => f.w >= 60 || f.s > 1 ? 's' : 'n';
  const reRep = f => { f.rep = f.rk === 'sxn' && f.s > 1 ? `${f.s} × ${f.n} repeticiones` : f.w >= 60 ? `${f.s} × ${clT(f.w)}` : `${f.n} repeticiones`; clFila(f); };
  F.forEach(f => { f.k0 = cuenta(f); f.base = f[f.k0]; });
  let tot = F.reduce((x, f) => x + f.t, 0);
  for (let g = 0; g < 80 && tot < minDisp * 60 * .92; g++) {
    const f = F.filter(x => x[x.k0] < x.base * 4).sort((x, y) => x[x.k0] / x.base - y[y.k0] / y.base)[0]; if (!f) break;
    f[f.k0]++; reRep(f); tot = F.reduce((x, f) => x + f.t, 0);
  }
  for (let g = 0; g < 80 && tot > minDisp * 60 * 1.1; g++) {
    const f = F.slice().sort((x, y) => y.t - x.t)[0];
    if (f[f.k0] <= (f.k0 === 's' ? 1 : 3)) { if (F.length > 1) F.splice(F.indexOf(f), 1); else break; } else { f[f.k0]--; reRep(f); }
    tot = F.reduce((x, y) => x + y.t, 0);
  }
  F.forEach(f => { delete f.base; delete f.k0; });
  return F;
}

// ---------- técnica y físico juntos: las tareas del aspecto técnico, cambiadas para entrenar la capacidad física elegida ----------
const CL_INT_CARGA = { fuerza: 'Oposición del compañero o banda elástica', potencia: 'Peso corporal: saltos antes de la acción', velocidad: 'Peso corporal, a máxima velocidad',
  anaerobica: 'Interna: esfuerzos repetidos con pausa incompleta', aerobica: 'Interna: FC al 85–90 % de la máxima' };
function clIntegra(o, minDisp) {
  const X = CL_INT[o.obj], iLv = { ini: 0, ama: 1, comp: 2, alto: 3 }[o.nivel] ?? 1, cat = clCat(o.cat), nino = clNino(o.cat);
  const nMax = Math.min(o.obj === 'aerobica' ? 6 : 5, cat.jug || 6), n0 = Math.max(2, Math.min(nMax, Math.floor((o.jug || 10) / 2)));
  const pool = () => o.ind ? clSoloPara(o.sport, o.asp, o.cat) : clAspPara(o.sport, o.asp, o.cat);
  let E = pool();
  if ((o.jug || 0) < 4) E = E.filter(x => !/\{n\}/.test(x[0]));
  if (!E.length) E = pool().slice(0, 1);
  // solo o en deportes sin duelos, la fuerza es el gesto contra resistencia
  const sinDuelo = o.ind || clIntSinDuelo(o.sport), XS = sinDuelo && CL_INT_SOLO_X[o.obj];
  const F = E.slice(0, 3).map(([ex, como, w, s, d, i]) => {
    const juego = /\{n\}/.test(ex), n = juego ? Math.max(1, Math.min(nMax, n0 + X.n)) : n0, campo = clCampo(CL_AREA[o.sport] ? o.sport : 'futbol', Math.max(2, n));
    let t = X.T(w, s, d, i, w >= 60, iLv, juego);
    // con niños nada de lactato: esfuerzos cortos con pausa completa
    if (nino && o.obj === 'anaerobica') t = { w: 10, s: 2, n: 5, pr: 50, d: 150, i: .9 };
    const regla = o.ind ? (nino && CL_INT_SOLO_NINO[o.obj]) || CL_INT_SOLO[o.obj] || X.reglaS
      : nino && CL_INT_NINO[o.obj] ? CL_INT_NINO[o.obj] : juego ? X.regla : sinDuelo && CL_INT_SOLO[o.obj] && o.obj === 'fuerza' ? CL_INT_SOLO.fuerza : X.reglaS, ii = Math.min(1, t.i - (nino ? .05 : 0));
    const row = t.cont ? { s: t.s, n: 1, w: t.w, pr: 0, d: t.d, rep: `${t.s} × ${clT(t.w)}` } : { s: t.s, n: t.n, w: t.w, pr: t.pr, d: t.d, rk: 'sxn', rep: t.s > 1 ? `${t.s} × ${t.n} repeticiones` : `${t.n} repeticiones` };
    return clFila({ ex: ex.replace(/\{n\}/g, n), solo: o.ind || undefined, tar: 1, jug: juego ? 1 : 0, asp: o.asp || undefined, esp: juego && campo ? campo : undefined, desc: `${como.replace(/\{n\}/g, n).replace(/\{c\}/g, campo || 'un espacio reducido')} ${regla}`, b: 'fis', ...row, i: ii,
      int: ii >= .9 ? 'Alta, como en competición' : ii >= .75 ? 'Media-alta' : 'Media',
      carga: juego ? 'Interna: FC y RPE; se regula con el espacio, los jugadores y las reglas' : XS ? 'Banda elástica, chaleco lastrado o cuesta' : CL_INT_CARGA[o.obj], man: X.man, por: XS?.por || X.por, dw: XS?.dw || X.dw });
  });
  return clAjusta(F, minDisp);
}
const clPrevCorta = () => [clFila({ ex: 'Nórdico', b: 'fis', s: 2, n: 4, rep: '2 × 4', w: 4, pr: 0, i: .8, d: 90, int: 'Despacio', carga: 'Peso corporal (excéntrico)', man: 'Fuerza excéntrica',
  por: 'Reduce las lesiones de isquiotibiales. Va al final porque en las tareas integradas no hay fuerza aparte.', dw: '90 s.' })];

// ---------- vuelta a la calma ----------
function clCalma(o, min) {
  return [clFila({ ex: o.obj === 'prevencion' ? 'Movilidad y respiración' : 'Trote y estiramientos suaves', b: 'cal2', s: 1, rep: `${min} min`, w: min * 60, i: .3, cont: 1, int: 'Muy suave', carga: 'Peso corporal', man: 'Recuperación', por: 'Baja el pulso poco a poco, se estira suave y se habla de la sesión. Después: agua y una comida con carbohidratos y proteína.', cambio: 0 })];
}

// ---------- modelo de enseñanza de la parte técnico-táctica ----------
// global (enseñanza comprensiva, TGfU: Bunker y Thorpe 1982): juego → preguntas → tarea → juego; mixto: juego → tarea → juego; analítico: de lo simple a lo complejo
const CL_ENS = {
  global: ['Modelo global (enseñanza comprensiva)', 'Bunker y Thorpe 1982', 'Se empieza jugando un juego modificado para que aparezca el problema táctico. Se para, se pregunta al grupo qué pasó y cómo resolverlo, se practica el gesto que hacía falta y se vuelve al juego para usarlo. En los estudios ayuda a decidir mejor; en la técnica sale parecido a los ejercicios sueltos.'],
  mixto: ['Modelo mixto (juego, tarea, juego)', 'Método integrado', 'Se juega, se para a practicar el gesto concreto y se vuelve a jugar. Va bien en deportes de raqueta y de combate, donde la técnica pesa mucho pero siempre hay un rival.'],
  analitico: ['Modelo analítico (de lo simple a lo complejo)', 'Progresión técnica', 'Primero el gesto despacio y sin oposición, después más rápido y con más dificultad, y al final en una situación real. Es práctico en deportes individuales, con gestos nuevos o cuando hay riesgo.'] };
function clEnsDe(o) {
  if (CL_ENS[o.ens]) return o.ens;
  const t = SPORTS[o.sport]?.t;
  return o.ind ? 'analitico' : ['combate', 'raqueta'].includes(o.sport) ? 'mixto' : t === 'eq' ? 'global' : 'analitico';
}
const CL_FZ = { ju: 'Juego aplicado', jm: 'Juego modificado', pr: 'Preguntas al grupo', ta: 'Tarea', jf: 'Juego final', pg: 'Progresión' };
function clEnsena(o, F) {
  const m = clEnsDe(o), grande = f => /\{n\}/.test(f.ex0 || '') || /partido|juego|puntos de/i.test(f.ex), G = F.filter(grande), D = F.filter(f => !grande(f));
  if (m === 'analitico' || !G.length) { D.sort((x, y) => x.i - y.i); D.forEach((f, i) => f.fz = D.length > 1 ? `${CL_FZ.pg} ${i + 1}` : CL_FZ.ta); G.forEach((f, i) => f.fz = i === G.length - 1 ? CL_FZ.jf : CL_FZ.ju); return [...D, ...G]; }
  let ini = G[0], fin = G.slice(1);
  // un solo juego y alguna tarea: el juego se parte, una parte al principio y otra al final
  const k = ini.s >= 2 ? 's' : (ini.n || 1) >= 6 ? 'n' : '';
  if (!fin.length && D.length && k) {
    const b = { ...ini, [k]: Math.floor(ini[k] / 2) }; ini[k] -= b[k];
    [ini, b].forEach(f => { f.rep = f.w >= 60 ? `${f.s} × ${clT(f.w)}` : f.rk === 'sxn' && f.s > 1 ? `${f.s} × ${f.n} repeticiones` : `${f.n} repeticiones`; clFila(f); }); fin = [b];
  }
  ini.fz = CL_FZ.jm; D.forEach(f => f.fz = CL_FZ.ta); fin.forEach(f => f.fz = CL_FZ.jf);
  return [ini, ...(m === 'global' ? [clPreg(o)] : []), ...D, ...fin];
}
// pausa para preguntar al grupo (enseñanza comprensiva)
const clPreg = o => clFila({ ex: 'Preguntas al grupo', preg: 1, b: 'tec', s: 1, rep: '2 min', w: 120, i: .2, cont: 1, rpe: 2, e: [0, 0, 100], fz: CL_FZ.pr, solo: o.ind || undefined,
  desc: 'Para el juego y reúne al grupo cerca. Pregunta qué problema tuvieron y cómo podrían resolverlo; que respondan ellos. Después se practica eso.', int: 'Descanso activo', carga: 'Ninguna', man: 'Comprensión táctica',
  por: 'Entender el porqué antes de practicar el cómo: así aprenden a decidir en el partido (enseñanza comprensiva).', cambio: 0 });

// ---------- la clase completa ----------
const CL_FZ_N = { G: 'Fuerza general', E: 'Fuerza máxima', P: 'Fuerza explosiva', T: 'Fuerza explosiva', C: 'Fuerza de mantenimiento' };
// para quién es la clase, si se sabe: un deportista, un equipo o todos
const clQuienes = o => o.para === 'todos' || /^g:/.test(o.para || '') ? entObjetivo(o.para) : o.a ? [o.a] : /^a:/.test(o.para || '') ? entObjetivo(o.para) : o.quien ? db.athletes.filter(x => x.id === o.quien) : [];
const clAdulta = cat => ['adu', 'mas'].includes(clCat(cat).b);
// menores y deportistas sin fecha de nacimiento entre los que harán una clase de categoría adulta
const clSinAdulto = (cat, A) => clAdulta(cat) ? A.filter(x => !esAdulto(x)) : [];
function clGenera(o0) {
  // categoría de edad (sub-8 … máster): o.cat guarda la categoría y o.edad el grupo que usa el generador físico
  const o = { ...o0 }; o.cat = o.cat || o.edad || 'adu';
  // sin edad se aplican los cuidados de menores, igual que en Gimnasio: la clase se arma como Sub-18 (o con la categoría de su edad si es un solo deportista)
  const Q0 = clQuienes(o), jov = clSinAdulto(o.cat, Q0), catPed = o.cat;
  if (jov.length) o.cat = Q0.length === 1 && +Q0[0].age > 0 ? clCatDeEdad(+Q0[0].age) : 'sub18';
  o.edad = clCat(o.cat).b;
  o.ind = o.tipo === 'ind'; if (o.ind) o.jug = 1; else delete o.tipo;   // sesión individual: un solo deportista, sin compañeros ni rivales
  const asp = o.asp && clAspDe(o.sport, o.asp); if (!asp) o.asp = '';
  const integ = !!(asp && o.mod === 'int' && CL_INT[o.obj]); if (!integ) o.mod = 'sep';
  const lv = CL_NIV[o.nivel] || CL_NIV.ama, D = clDatos(o.a), cat = clCat(o.cat);
  const tope = { activacion: 50, prevencion: 75 }[o.obj]; let tot = tope && o.min > tope ? tope : o.min;
  const porCat = cat.max && tot > cat.max; if (porCat) tot = cat.max;
  const cal = Math.min(20, Math.max(10, Math.round(tot * .18))) + (o.edad === 'mas' ? 3 : 0), calma = tot >= 75 ? 10 : tot >= 60 ? 8 : 5;
  const B = [{ k: 'cal', n: 'Calentamiento', min: cal, f: clCalent(o, cal) }];
  const fis = clFisico(o, D), notas = fis.filter(x => x.nota).map(x => x.nota), fisF = fis.filter(x => !x.nota);
  // volumen según el nivel: ajustar las series de la parte física
  if (o.nivel === 'ini' || o.nivel === 'ama') fisF.forEach(f => { if (f.s > 2 && !f.cont) { f.s = Math.max(2, Math.round(f.s * lv.vol + .2)); f.rep = f.rep.replace(/^\d+ ×/, `${f.s} ×`).replace(/^\d+ bloques/, `${f.s} bloques`); clFila(f); } });
  // semana de descarga: una serie menos; puesta a punto: la mitad de las series, con la misma intensidad
  const baja = o.fase === 'T' ? 2 : o.desc ? 1 : 0;
  if (baja && !['activacion', 'prevencion'].includes(o.obj)) fisF.forEach(f => { if (f.s > 1 && !f.cont) { f.s = baja === 2 ? Math.max(1, Math.ceil(f.s / 2)) : f.s - 1; f.rep = f.rep.replace(/^\d+ ×/, `${f.s} ×`).replace(/^\d+ bloques/, `${f.s} bloques`); clFila(f); } });
  let tFis = fisF.reduce((x, f) => x + f.t, 0) / 60;
  const resto = tot - cal - calma;
  // el bloque físico no debe pasar de lo que queda: se recortan ejercicios del final (menos el primero)
  while (tFis > resto * (o.obj === 'tecnica' ? .35 : .75) && fisF.length > 1) { fisF.pop(); tFis = fisF.reduce((x, f) => x + f.t, 0) / 60; }
  const tTec = Math.max(0, resto - tFis);
  const tecN = asp ? `Técnica: ${asp.n.toLowerCase()}` : `Técnica y táctica: ${(SPORTS[o.sport]?.n || 'tu deporte').toLowerCase()}`;
  if (integ) {
    // primero se aprende el gesto sin cansancio y luego se usa con la carga física: un solo bloque principal con técnica y físico juntos
    const prev = o.edad !== 'inf' && SPORTS[o.sport]?.t === 'eq' && ['fuerza', 'potencia', 'velocidad', 'anaerobica'].includes(o.obj) && resto >= 40 ? clPrevCorta() : [];
    const tPrev = prev.reduce((x, f) => x + f.t, 0) / 60, tAp = Math.max(6, Math.round((resto - tPrev) * .25));
    const apF = clTecnica(o, tAp, 'aprende'), tAp2 = apF.reduce((x, f) => x + f.t, 0) / 60;
    const inF = clIntegra(o, Math.max(8, resto - tAp2 - tPrev));
    if (apF.length) B.push({ k: 'tec', n: `${tecN}: aprender el gesto`, f: apF });
    // modelo global (periodización táctica): una pausa para preguntar antes del juego con carga
    if (o.ens === 'global' && !o.ind && inF.length) apF.length ? apF.push(clPreg(o)) : inF.splice(Math.min(1, inF.length), 0, clPreg(o));
    B.push({ k: 'fis', n: `${asp.n} con ${CL_OBJ[o.obj][0].toLowerCase()}: técnica y físico juntos`, f: [...inF, ...prev] });
  } else {
    const tecF = o.obj === 'tecnica' || tTec >= 8 ? clTecnica(o, tTec, o.etapa === 'aprende' ? 'aprende' : o.etapa === 'partido' || o.etapa === 'evalua' ? 'juego' : undefined) : [];
    const fisB = { k: 'fis', n: o.obj === 'tecnica' ? 'Prevención y condición física' : `Parte principal: ${(o.obj === 'fuerza' && CL_FZ_N[o.fase] || CL_OBJ[o.obj][0]).toLowerCase()}`, f: fisF };
    o.ens = clEnsDe(o);
    const tecB = { k: 'tec', n: tecN, f: tecF.length ? clEnsena(o, tecF) : tecF };
    if (o.obj === 'tecnica') { if (tecF.length) B.push(tecB); if (fisF.length) B.push(fisB); }
    else { if (fisF.length) B.push(fisB); if (tecF.length) B.push(tecB); }
  }
  B.push({ k: 'cal2', n: 'Vuelta a la calma', f: clCalma(o, calma) });
  if (o.ind) B.forEach(b => b.f.forEach(f => { f.solo = true; }));
  const av0 = [...notas];
  if (jov.length) { const sinF = jov.filter(x => !(+x.age > 0)), tope = 'sin cargas de más del 80 % del 1RM ni saltos desde altura';
    av0.push(Q0.length === 1 && !sinF.length ? `${Q0[0].name} tiene ${+Q0[0].age} años: armé la clase con su categoría (${clCat(o.cat).n}) en lugar de ${clCat(catPed).n}.`
      : sinF.length === 1 ? `Falta la fecha de nacimiento de ${sinF[0].name}: armé la clase como Sub-18, ${tope}. Escríbela en su ficha.`
      : sinF.length ? `Falta la fecha de nacimiento de ${sinF.length} deportistas: armé la clase como Sub-18, ${tope}. Escríbela en su ficha.`
      : `En el grupo hay menores de 18 años (${jov.length}): armé la clase como Sub-18, ${tope}.`); }
  if (o.ind) av0.push(o.edad === 'inf' ? 'Sesión individual para un niño: que un adulto esté cerca y que sea más juego que ejercicio.'
    : 'Sesión individual: todo se hace solo. Si un ejercicio pide una pared, una portería, un aro o un saco, búscalo antes de empezar.');
  if (cat.t) av0.push(cat.t);
  else if (o.edad === 'inf') av0.push('Con niños: más juego que ejercicio, sin cargas máximas ni series de lactato, y cada uno a su ritmo de maduración.');
  else if (o.edad === 'juv') av0.push('Con jóvenes: la técnica antes que el peso, y atención al estirón (crecen rápido y se lesionan más en esa etapa).');
  if (asp?.k === 'aereo' && clNino(o.cat)) av0.push('Con niños no se trabaja el cabeceo: solo el control de balones altos.');
  else if (asp && !clAspEj(o.sport, asp.k, o.cat).length) av0.push(`Con la categoría ${clCat(o.cat).n} ${asp.n.toLowerCase()} no se trabaja todavía: usé la técnica general del deporte.`);
  if (CL_ETAPA[o.etapa]) av0.push(CL_ETAPA[o.etapa].av);
  if (baja && !['activacion', 'prevencion'].includes(o.obj)) av0.push(baja === 2 ? 'Puesta a punto: la mitad de series, la misma intensidad.' : 'Semana de descarga: una serie menos en cada ejercicio, misma técnica.');
  if (integ) av0.push('En las tareas integradas manda la calidad del gesto: si la técnica se rompe por el cansancio, alarga la pausa o baja la intensidad.');
  if (o.edad === 'mas') av0.push('Con máster: calentamiento más largo, menos saltos y descansos algo mayores.');
  if (o.obj === 'anaerobica' && o.nivel !== 'ini') av0.push('Sesión muy exigente: no más de 1–2 por semana y nunca a 2 días o menos de un partido.');
  if (porCat) av0.push(`Con la categoría ${cat.n.split(' (')[0]} una clase no debería pasar de ${cat.max} min: la dejé en ${tot} min en lugar de ${o.min}.`);
  else if (tot < o.min) av0.push(o.obj === 'activacion' ? `Una activación antes de competir no debe cansar: la dejé en ${tot} min en lugar de ${o.min}.` : `Una sesión de prevención y recuperación no necesita más de ${tot} min: la dejé así en lugar de ${o.min}.`);
  return clResumen({ o, D, B, tot, av0 });
}
// resumen: tiempo, trabajo efectivo, densidad, vía energética de la sesión, RPE y carga (se recalcula al editar)
function clResumen(R) {
  const o = R.o, lv = CL_NIV[o.nivel] || CL_NIV.ama, B = R.edit ? R.B : R.B.filter(b => b.f.length);
  R.B = B; B.forEach(b => b.min = Math.round(b.f.reduce((x, f) => x + f.t, 0) / 60));
  const F = B.flatMap(b => b.f), dur = B.reduce((x, b) => x + b.min, 0);
  const trab = F.reduce((x, f) => x + f.s * (f.n ?? 1) * f.w, 0) / 60;
  const pes = F.map(f => f.s * (f.n ?? 1) * f.w * (f.i * f.i));   // pondera por tiempo de trabajo e intensidad
  const pt = pes.reduce((x, y) => x + y, 0) || 1, E = [0, 1, 2].map(j => F.reduce((x, f, i) => x + f.e[j] * pes[i], 0) / pt);
  const E2 = E.map(Math.round); E2[2] = 100 - E2[0] - E2[1];
  const rMax = Math.max(...F.filter(f => f.b !== 'cal' && f.b !== 'cal2').map(f => f.rpe), 3);
  const rMed = F.length ? F.reduce((x, f) => x + f.rpe * f.t, 0) / (F.reduce((x, f) => x + f.t, 0) || 1) : 3;
  let rpe = Math.round(.5 * rMax + .5 * rMed); rpe = Math.max(2, Math.min(lv.rpe + (o.obj === 'anaerobica' ? 1 : 0), rpe, 10));
  if (o.obj === 'activacion' || o.obj === 'prevencion') rpe = Math.min(rpe, 4);
  const avisos = [...(R.av0 || [])], tot = R.tot || o.min;
  if (dur < tot - 10 && !R.edit) avisos.push(`La sesión sale de ${dur} min: con este objetivo no conviene alargarla más. Puedes sumar técnica o juego libre hasta los ${tot}.`);
  if (dur > tot + 8) avisos.push(`La sesión sale de ${dur} min: puedes quitar una tarea para quedarte en ${tot}.`);
  return Object.assign(R, { dur, trab: Math.round(trab), dens: Math.round(trab / Math.max(1, dur) * 100), E: E2, rpe, ua: rpe * dur, avisos });
}

// ---------- pantalla ----------
const clEsC = () => perf === 'coach' || esCoach();
function clForm() {
  const a = athlete(), st = clSt(), g = a && db.groups.find(x => x.id === a.grp);
  const r = { sport: sportOf(a) || g?.sport || 'general', nivel: 'ama', edad: 'adu', obj: 'fuerza', min: 75, jug: g ? db.athletes.filter(x => x.grp === g.id).length || 12 : 12, mat: 'mancuernas', para: 'a', asp: '', mod: 'sep', tipo: 'grupo', ...st.o, ...CL.o };
  if (!CL_CAT[r.edad]) r.edad = { inf: 'sub10', juv: 'sub16' }[r.edad] || 'adu';
  // el atleta solo entrena de forma individual; el entrenador elige clase de grupo o individual para un deportista
  if (!clEsC()) { r.tipo = 'ind'; r.jug = 1; r.para = 'a'; r.quien = a?.id; if (!st.o?.edad && !CL.o?.edad && a?.age) r.edad = clCatDeEdad(+a.age); }
  else if (r.tipo === 'ind') { const q = db.athletes.find(x => x.id === r.quien) || a; r.quien = q?.id; r.jug = 1; r.para = q ? 'a:' + q.id : 'n'; }
  else r.tipo = 'grupo';
  if (r.asp && !clAspDe(r.sport, r.asp)) r.asp = '';
  return r;
}
// ---------- clase automática del día: plan, fase del macrociclo, cómo llega y carga de las últimas semanas ----------
const CL_TIPO = { Fuerza: 'fuerza', 'Pliometría': 'potencia', Velocidad: 'velocidad', Resistencia: 'aerobica', 'Técnica': 'tecnica', Otro: 'prevencion' };
const CL_NIVS = ['ini', 'ama', 'comp', 'alto'];
const CL_FASE_OBJ = { G: ['fuerza', 'aerobica', 'tecnica', 'potencia'], E: ['fuerza', 'potencia', 'velocidad', 'aerobica', 'tecnica'], P: ['velocidad', 'potencia', 'tecnica', 'anaerobica'],
  C: ['tecnica', 'velocidad', 'fuerza', 'potencia'], T: ['velocidad', 'tecnica'], X: ['prevencion'] };
const clDur = m => CL_DUR.reduce((b, x) => Math.abs(x - m) < Math.abs(b - m) ? x : b, CL_DUR[0]);
const clFechaC = d => eFecha(d, { weekday: 'long', day: 'numeric', month: 'long' });
function clAuto(a) {
  if (!a) return null;
  const td = dayKey(Date.now()), base = clForm(), st = clSt(), why = [];
  const pl = d => db.plans.find(x => x.id === planId(d, a.id));
  const compite = d => pl(d)?.type === 'Partido' || db.events.some(x => x.type === 'Competición' && dayKey(x.date) === d && evToca(x, a));
  const nivel0 = st.o?.nivel || { nuevo: 'ini', medio: 'ama', avanzado: 'comp' }[entSt().nivel] || 'ama';
  const edad = a.age ? clCatDeEdad(a.age) : base.edad;
  const ctx = entFaseDe(a, td), p = pl(td);
  let obj = null, min = base.min, nivel = nivel0, descanso = false;
  if (ctx) why.push(['fase', `Fase del macrociclo: ${ENT_FASES[ctx.f].n}${ctx.desc ? ', semana de descarga' : ''}.`]);
  const cd = d => pl(d)?.cd;   // el plan del entrenador dice si hay competición cerca aunque el calendario no esté en este teléfono
  if (compite(td) || cd(td) === 0) { obj = 'activacion'; min = 45; why.push(['plan', 'Hoy compite: solo una activación corta que despierte sin cansar.']); }
  else if (compite(eMas(td, 1)) || cd(td) === -1) { obj = 'activacion'; min = 45; why.push(['plan', 'Mañana compite: activación corta con estímulos rápidos y nada de fatiga.']); }
  else if (compite(eMas(td, -1)) || cd(td) === 1) { obj = 'prevencion'; min = 45; why.push(['plan', 'Ayer compitió: hoy toca recuperar.']); }
  else if (p && p.type !== 'Descanso') {
    obj = CL_TIPO[p.type] || 'tecnica';
    if (obj === 'aerobica' && (p.rpe || 0) >= 8 && SPORTS[sportOf(a)]?.t === 'eq' && nivel !== 'ini') obj = 'anaerobica';
    if (p.min) min = clDur(p.min);
    why.push(['plan', `El plan de hoy dice: ${p.type}${p.min ? `, ${p.min} min` : ''}${p.rpe ? `, RPE ${p.rpe}/10` : ''}.`]);
  } else if (p) { descanso = true; obj = 'prevencion'; min = 45; why.push(['plan', 'El plan de hoy es descanso. Si quieres moverte, aquí tienes una sesión suave de recuperación.']); }
  else {
    // sin plan: lo que lleva más tiempo sin trabajarse, entre lo que pide la fase
    const ops = ctx ? CL_FASE_OBJ[ctx.f] : ['fuerza', 'velocidad', 'aerobica', 'tecnica', 'potencia'];
    const ult = o => Math.max(0, ...db.sessions.filter(s => s.athlete === a.id && s.type === CL_OBJ[o][1]).map(s => Date.parse(s.date)));
    obj = ops.slice().sort((x, y) => ult(x) - ult(y))[0];
    const u = ult(obj);
    if (ctx) min = clDur(base.min * ENT_FASES[ctx.f].vol * (ctx.desc ? .75 : 1));
    why.push(['plan', `No hay nada planificado hoy. Elegí «${CL_OBJ[obj][0]}» porque es lo que lleva más tiempo sin trabajarse${u ? ` (última vez el ${clFechaC(dayKey(u))})` : ''}.`]);
  }
  // cómo llega hoy (CMJ, bienestar, carga aguda:crónica, VFC, molestias, lesión)
  const rd = readiness(a.id), r = acwrAt(a.id, Date.now());
  if (isFinite(r)) why.push(['carga', r > 1.5 ? `Carga de la última semana muy por encima de lo habitual (relación aguda:crónica ${fx(r, 2)}).`
    : r > 1.3 ? `Carga de la última semana algo por encima de lo habitual (relación aguda:crónica ${fx(r, 2)}).`
    : r < .8 ? `Carga de la última semana por debajo de lo habitual (relación aguda:crónica ${fx(r, 2)}): se puede subir poco a poco.`
    : `Carga de la última semana parecida a la habitual (relación aguda:crónica ${fx(r, 2)}).`]);
  if (!rd.why.length) why.push(['estado', 'No sé cómo llega hoy: con el bienestar de 1 minuto o un CMJ ajusto la clase a su estado.']);
  else if (rd.lv === 0 && obj !== 'activacion') { obj = 'prevencion'; min = 45; why.push(['estado', `Llega bastante por debajo de lo normal (${rd.why.filter(x => x[0] === 0).map(x => x[1]).join('; ')}): hoy solo recuperación y prevención.`]); }
  else if (rd.lv === 1 && obj !== 'activacion' && obj !== 'prevencion') {
    const i = CL_NIVS.indexOf(nivel); if (i > 0) nivel = CL_NIVS[i - 1]; min = Math.max(45, clDur(min * .85));
    why.push(['estado', `Llega un poco por debajo de lo normal (${rd.why.filter(x => x[0] === 1).map(x => x[1]).join('; ')}): bajé el volumen y la duración.`]); }
  else why.push(['estado', 'Llega bien: la clase va como está planificada.']);
  const o = { ...base, edad, nivel, obj, min, para: 'a', quien: a.id };
  // con macrociclo: la fuerza va según la fase, menos series en descarga y, si hoy hay sesión del plan, el aspecto técnico y la variante de su clase
  if (ctx?.G) { o.fase = ctx.f; o.desc = !!ctx.desc;
    const s = ctx.G.S.find(x => td >= x.lunes && td <= eMas(x.lunes, 6)), z = s?.ses.find(y => y.d === td), M = z && !descanso ? clMacroO(ctx.G, s, z, clMacroP(ctx.G)) : null;
    if (M && M.obj === obj) { Object.assign(o, { asp: M.asp, etapa: M.etapa, mod: M.mod, v: M.v }); const as = M.asp && clAspDe(M.sport, M.asp); if (as) why.push(['nota', M.etapa ? `Aspecto técnico de este mesociclo: ${as.n}. ${CL_ETAPA[M.etapa].n}.` : `Aspecto técnico de este mesociclo: ${as.n}.`]); } }
  // sin el macrociclo en este teléfono (el atleta): la clase sale de las opciones que mandó su entrenador con el plan
  else if (p?.co && !descanso && p.co.obj === obj) { const M = p.co;
    Object.assign(o, { asp: M.asp || '', etapa: M.etapa || '', mod: M.mod || 'sep', v: M.v || 0, ...(M.fase ? { fase: M.fase, desc: !!M.desc } : {}), ...(M.ens ? { ens: M.ens, pr: M.pr } : {}) });
    (p.cw || []).filter(([k]) => k !== 'plan' && k !== 'fase').forEach(w => why.push(w)); }
  return { o, why, descanso };
}
const CL_WHY = { plan: 'cal', fase: 'brujula', carga: 'prog', estado: 'corazon', nota: 'nota', ciencia: 'ciencia' };
function clAutoHtml(A) {
  return `<ul class="clPor">${A.why.map(([k, t]) => `<li>${entIco(CL_WHY[k] || 'nota')}<span>${esc(t)}</span></li>`).join('')}</ul>`;
}
// ---------- opinión del entrenador para el equipo: lee sus datos, dice qué le falta y propone la clase de hoy ----------
const CL_ASPH = 'saltolab_claspvisto';   // cuándo se trabajó cada aspecto técnico con cada equipo (en este teléfono)
const clAspH = () => { try { return JSON.parse(localStorage.getItem(CL_ASPH) || '{}'); } catch { return {}; } };
const clOpEqOps = () => entParaOps().filter(([k]) => (k === 'todos' || k.startsWith('g:')) && entObjetivo(k).length);
const clDias = (a, b) => Math.round((Date.parse(b + 'T12:00') - Date.parse(a + 'T12:00')) / 864e5);
function clOpSport(para) {
  const g = para?.startsWith('g:') ? db.groups.find(x => x.id === para.slice(2)) : null, cnt = {};
  entObjetivo(para).forEach(a => { const k = sportOf(a); if (k) cnt[k] = (cnt[k] || 0) + 1; });
  return okSport(g?.sport) || Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0] || 'general';
}
// la semana antes de competir (días que faltan → lo que toca)
const CL_MD = { 0: 'Competición', 1: 'Activación corta, sin fatiga', 2: 'Velocidad y táctica, poco volumen', 3: 'Resistencia en juegos reducidos', 4: 'Fuerza y potencia', 5: 'Técnica y táctica, carga media', 6: 'Recuperación o descanso', 7: 'Recuperación o descanso' };
function clOpina(para, cuesta) {
  const A = entObjetivo(para); if (!A.length) return null;
  const td = dayKey(Date.now()), ids = new Set(A.map(a => a.id)), g = para.startsWith('g:') ? db.groups.find(x => x.id === para.slice(2)) : null;
  const sport = clOpSport(para), f = clForm(), V = [], now = Date.now();
  const noms = L => L.slice(0, 4).map(x => x.name).join(', ') + (L.length > 4 ? ` y ${L.length - 4} más` : '');
  // edad y categoría
  const ed = A.map(a => +a.age).filter(x => x > 0).sort((x, y) => x - y), edM = ed.length ? ed[ed.length >> 1] : null;
  const cat = edM ? clCatDeEdad(edM) : CL_CAT[f.edad] ? f.edad : 'adu', nino = clNino(cat);
  V.push(['equipo', edM ? `${A.length} deportistas, edad media ${edM} años: categoría ${CL_CAT[cat].n.split(' (')[0]}.` : `${A.length} deportistas. No tengo sus edades: uso la categoría ${CL_CAT[cat].n}.`]);
  // cómo llegan hoy y lesiones
  const R = A.map(a => [a, readiness(a.id)]), conD = R.filter(([, r]) => r.why.length), mal = conD.filter(([, r]) => r.lv <= 1).map(x => x[0]), muyMal = conD.filter(([, r]) => r.lv === 0);
  const les = A.filter(a => db.injuries.some(x => x.athlete === a.id && injActive(x)));
  V.push(['corazon', !conD.length ? 'No sé cómo llegan hoy: con el bienestar de 1 minuto o un CMJ de cada uno ajusto mejor la clase.'
    : mal.length ? `${mal.length} de ${conD.length} con datos llegan por debajo de lo normal: ${noms(mal)}.` : `Los ${conD.length} con datos de hoy llegan bien.`]);
  if (les.length) V.push(['curita', `${les.length === 1 ? 'Lesionado' : 'Lesionados'}: ${noms(les)}. Que hagan su readaptación aparte.`]);
  // carga de las últimas semanas
  const rr = A.map(a => acwrAt(a.id, now)).filter(isFinite), rM = rr.length ? mean(rr) : NaN, r13 = rr.filter(x => x > 1.3).length, r15 = rr.filter(x => x > 1.5).length;
  if (rr.length) V.push(['prog', `Carga de la última semana: relación aguda:crónica media ${fx(rM, 2)}${r13 ? `, ${r13} por encima de 1,3` : ', todos en su zona habitual'}.`]);
  // asistencia de las últimas 4 semanas (la de la pantalla Asistencia y la que se guarda al terminar cada clase)
  const AT = db.atts.filter(x => now - Date.parse(x.date) < 28 * 864e5 && x.all.some(i => ids.has(i))).sort((p, q) => p.date < q.date ? -1 : 1);
  const at2 = AT.slice(-2), faltan = at2.length === 2 ? A.filter(a => at2.every(x => x.all.includes(a.id) && !x.ids.includes(a.id))) : [];
  if (AT.length >= 2) {
    const P = A.map(a => { const L = AT.filter(x => x.all.includes(a.id)); return L.length ? L.filter(x => x.ids.includes(a.id)).length / L.length : null; }).filter(x => x != null);
    if (P.length) V.push(['cal', `Asistencia de las últimas 4 semanas: ${Math.round(mean(P) * 100)} % de media en ${AT.length} días.`]);
    if (faltan.length) V.push(['cal', `Faltaron a las 2 últimas clases: ${noms(faltan)}.`]);
  }
  // competiciones
  const compD = [...db.events.filter(x => x.type === 'Competición' && A.some(a => evToca(x, a))).map(x => dayKey(x.date)),
    ...db.plans.filter(p => p.type === 'Partido' && ids.has(p.athlete)).map(p => dayKey(p.date))];
  const prox = compD.filter(d => d >= td).sort()[0], ult = compD.filter(d => d < td).sort().pop();
  const dN = prox ? clDias(td, prox) : null, dP = ult ? clDias(ult, td) : null;
  V.push(['trofeo', prox ? (dN === 0 ? 'Hoy hay competición.' : `Próxima competición: ${clFechaC(prox)} (${dN === 1 ? 'mañana' : `en ${dN} días`}).`) : 'No hay competiciones en el calendario.']);
  // fase del macrociclo
  const ctx = entFaseDe(A[0], td);
  if (ctx) V.push(['brujula', `Fase del macrociclo: ${ENT_FASES[ctx.f].n}${ctx.desc ? ', semana de descarga' : ''}.`]);
  // lo que menos se ha entrenado
  const ultO = o => Math.max(0, ...db.sessions.filter(x => ids.has(x.athlete) && x.type === CL_OBJ[o][1]).map(x => Date.parse(x.date)));
  const ord = (ctx ? CL_FASE_OBJ[ctx.f] : ['fuerza', 'velocidad', 'aerobica', 'potencia', 'tecnica']).filter(o => o !== 'prevencion').map(o => nino && o === 'anaerobica' ? 'aerobica' : o)
    .filter((o, i, L) => L.indexOf(o) === i).sort((x, y) => ultO(x) - ultO(y));
  const falta = ord[0] || 'tecnica', uF = ultO(falta);
  V.push(['diana', uF ? `Lo que lleva más tiempo sin entrenarse: ${CL_OBJ[falta][0].toLowerCase()} (última vez el ${clFechaC(dayKey(uF))}).` : `No hay ninguna sesión de ${CL_OBJ[falta][0].toLowerCase()} registrada.`]);
  // tests sin medir
  const ult2 = L => Math.max(0, ...L.map(x => Date.parse(x.date)));
  const viejos = [[ult2(db.jumps.filter(j => ids.has(j.athlete) && j.type === 'CMJ')), 'el CMJ'], [ult2(db.sprints.filter(j => ids.has(j.athlete))), 'el sprint'],
    [ult2(db.tests.filter(x => ids.has(x.athlete) && ['ift', 'nav', 'bronco'].includes(x.test))), 'una prueba de resistencia como el 30-15 IFT']].filter(([t]) => now - t > 42 * 864e5).map(x => x[1]);
  if (viejos.length) V.push(['ciencia', `Sin medir en las últimas 6 semanas: ${viejos.join(', ').replace(/, ([^,]*)$/, ' y $1')}. Medirlo ayuda a ajustar las cargas y a ver si mejoran.`]);
  // la decisión
  const eq = SPORTS[sport]?.t === 'eq', ASP = CL_ASP[sport] || CL_ASP.general, hist = clAspH()[para] || {};
  const NT = clTecEq(para).filter(x => x.m != null).sort((x, y) => x.m - y.m), porNota = !(cuesta && ASP.some(x => x.k === cuesta)) && NT.length ? NT[0] : null;
  if (NT.length) V.push(['nota', `Nota técnica más baja del equipo: ${NT[0].n.toLowerCase()} (${fx(NT[0].m, 1)} de 5).`]);
  const aspK = cuesta && ASP.some(x => x.k === cuesta) ? cuesta : porNota ? porNota.k : ASP.slice().sort((x, y) => (hist[x.k] || 0) - (hist[y.k] || 0))[0].k, aspN = ASP.find(x => x.k === aspK).n.toLowerCase();
  let obj, min = clDur(f.min || 75), porQ, suave = true;
  if (dN === 0) { obj = 'activacion'; min = 45; porQ = 'hoy compiten: solo una activación corta que despierte sin cansar'; }
  else if (dN === 1) { obj = 'activacion'; min = 45; porQ = 'mañana compiten: estímulos cortos y rápidos y nada de fatiga'; }
  else if (dP === 1) { obj = 'prevencion'; min = 45; porQ = 'ayer compitieron y hoy toca recuperar'; }
  else if ((conD.length >= 2 && (muyMal.length / conD.length >= .3 || mal.length / conD.length >= .4)) || r15 >= 2 || rM > 1.5) { obj = 'prevencion'; min = 45; porQ = 'una buena parte llega cansada o con la carga muy alta, y hoy conviene bajar y recuperar'; }
  else {
    suave = false;
    if (dN === 2) { obj = 'velocidad'; porQ = 'faltan 2 días para competir: velocidad y táctica, con poco volumen'; }
    else if (dN === 3) { obj = eq && !nino && f.nivel !== 'ini' ? 'anaerobica' : 'aerobica'; porQ = 'faltan 3 días para competir, el mejor día para la resistencia específica'; }
    else if (dN === 4) { obj = 'fuerza'; porQ = 'faltan 4 días para competir y hay tiempo de recuperar de la fuerza'; }
    else { obj = falta; porQ = uF ? 'es lo que lleva más tiempo sin entrenarse' : `no hay ninguna sesión de ${CL_OBJ[falta][0].toLowerCase()} registrada`; }
    if (ctx) min = clDur(min * (ENT_FASES[ctx.f].vol || 1) * (ctx.desc ? .8 : 1));
  }
  const modDe = o => ['aerobica', 'anaerobica'].includes(o) ? 'int' : 'sep';
  const porMod = o => !CL_INT[o] ? null : modDe(o) === 'int' ? ['ciencia', `Técnica y físico juntos: en juegos reducidos el corazón trabaja como en el partido y repiten ${aspN} con cansancio.`]
    : ['ciencia', 'Técnica y físico por separado: la fuerza, la potencia y la velocidad salen mejor sin cansancio, y la técnica después, con calidad.'];
  const base = { sport, nivel: f.nivel, edad: cat, jug: A.length, mat: f.mat, para, asp: aspK };
  const oA = { ...base, obj, min, mod: modDe(obj) };
  const whyA = [['plan', `${CL_OBJ[obj][0]}: ${porQ}.`], ['nota', `Aspecto técnico: ${aspN}, ${cuesta ? 'lo que dijiste que más le cuesta' : porNota ? 'el que tiene la nota técnica más baja del equipo' : 'el que lleva más tiempo sin trabajarse en estas clases'}.`], porMod(obj)].filter(Boolean);
  let oB, whyB;
  if (suave) { oB = { ...base, obj: 'tecnica', min: 45, mod: 'sep' }; whyB = [['plan', `Técnica suave de ${aspN}, sin fatiga, si prefieres que toquen balón.`]]; }
  else { const ob = ord.find(x => x !== obj) || 'tecnica'; oB = { ...base, obj: ob, min, mod: modDe(ob) };
    whyB = [['plan', ob === falta ? `${CL_OBJ[ob][0]}: es lo que lleva más tiempo sin entrenarse.` : `${CL_OBJ[ob][0]}: lo siguiente que más le falta en esta fase.`], porMod(ob)].filter(Boolean); }
  const quien = g ? `al equipo ${grpNom(g)}` : 'al grupo';
  // frases sueltas: cada una se traduce por separado
  const tx = [`Para hoy propongo ${CL_OBJ[obj][0].toLowerCase()} con ${aspN} como aspecto técnico, porque ${porQ}.`];
  if (oB.obj === falta && obj !== falta) tx.push(`Lo que más le falta ${quien} es ${CL_OBJ[falta][0].toLowerCase()}: lo tienes en la opción B.`);
  if (faltan.length) tx.push(faltan.length === 1 ? 'A quien faltó a las 2 últimas clases, dale menos volumen hoy: vuelve sin la carga de los demás.' : `A los ${faltan.length} que faltaron a las 2 últimas clases, dales menos volumen hoy: vuelven sin la carga de los demás.`);
  if (les.length) tx.push(les.length === 1 ? 'Deja fuera a quien está lesionado.' : `Deja fuera a los ${les.length} lesionados.`);
  const txt = tx.join(' ');
  const sem = [];
  if (dN != null && dN >= 1 && dN <= 7) for (let i = 0; i <= dN; i++) sem.push([eMas(td, i), CL_MD[dN - i]]);
  return { para, sport, V, txt, tx, sem, op: [{ t: 'Opción A', o: oA, why: whyA }, { t: 'Opción B', o: oB, why: whyB }] };
}
function clOpHtml() {
  const O = clOpEqOps(); if (!O.length) return '';
  const para = O.some(([k]) => k === CL.opEq) ? CL.opEq : O[0][0], ASP = CL_ASP[clOpSport(para)] || CL_ASP.general;
  const cu = ASP.some(x => x.k === CL.opCu) ? CL.opCu : '';
  let h = `<div class="clHoy clOp"><div class="clHoyT"><small>${entIco('equipo')}Opinión del entrenador</small><h3>¿Qué necesita tu equipo hoy?</h3></div>`
    + `<p class="mut">Leo los datos del equipo (cómo llegan, la carga, las lesiones, las competiciones y los tests), te digo qué le falta y te propongo la clase de hoy.</p>`
    + `<div class="entForm clForm clOpF"><label>Equipo<select id="clOpEq">${O.map(([k, n]) => `<option value="${k}"${k === para ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`
    + `<label>Lo que más le cuesta en el juego<select id="clOpCu"><option value="">${clTecEq(para).some(x => x.m != null) ? 'Según la nota técnica' : 'No lo sé'}</option>${ASP.map(x => `<option value="${x.k}"${x.k === cu ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></div>`
    + `<div class="vBtns izq"><button id="clOpVer" class="mark set">${entIco('ciencia')}Ver qué necesita</button></div>`;
  const P = CL.op && CL.op.para === para ? CL.op : null;
  if (P) h += `<div class="clOpRes"><p class="clOpYo">${entIco('nota')}<span><b>Mi opinión.</b> ${(P.tx || [P.txt]).map(t => `<span>${esc(t)}</span>`).join(' ')}</span></p>`
    + `<p class="clOpH">Lo que veo en el equipo</p><ul class="clPor">${P.V.map(([i, t]) => `<li>${entIco(i)}<span>${esc(t)}</span></li>`).join('')}</ul>`
    + `<div class="clOpOs">${P.op.map((x, i) => `<div class="clOpO"><small>${esc(x.t)}</small><b>${esc(CL_OBJ[x.o.obj][0])} · ${clMinReal(x.o, null)} min</b>`
      + `<span class="mut">${esc(clAspDe(x.o.sport, x.o.asp)?.n || '')}${CL_INT[x.o.obj] ? ` · ${x.o.mod === 'int' ? 'técnica y físico juntos' : 'técnica y físico por separado'}` : ''}</span>`
      + clAutoHtml(x) + `<button data-clop="${i}"${i ? '' : ' class="mark set"'}>${entIco('play')}Armar esta clase</button></div>`).join('')}</div>`
    + (P.sem.length ? `<p class="clOpH">La semana hasta la competición</p><ul class="clSem">${P.sem.map(([d, t]) => `<li><b>${esc(eFecha(d, { weekday: 'short', day: 'numeric' }))}</b><span>${esc(t)}</span></li>`).join('')}</ul>` : '')
    + `</div>`;
  return h + '</div>';
}
function clOpArma(P) {
  const o = { ...P.o }; CL.o = { ...o }; localStorage.setItem(CL_KEY, JSON.stringify({ o: CL.o }));
  CL.seed = 0; CL.msg = ''; CL.ed = false;
  CL.r = clGenera({ ...o, a: null, seed: 0 }); CL.r.eq = entObjetivo(o.para).map(x => x.id); CL.r.auto = { o, why: P.why };
  const H = clAspH(); (H[o.para] ||= {})[o.asp] = Date.now(); localStorage.setItem(CL_ASPH, JSON.stringify(H));
}

// ---------- nota técnica de cada jugador: de 1 a 5 en cada aspecto, una vez al mes (se guarda como test «tec», se ve en Progreso) ----------
const CL_NT_ESC = ['No le sale', 'Le sale a veces', 'Le sale sin presión', 'Le sale con presión', 'Lo usa bien en el partido'];
const clTecDe = (aid, ex) => db.tests.filter(x => x.test === 'tec' && x.athlete === aid && x.ex === ex).sort((p, q) => p.date < q.date ? -1 : 1);
// nota media del equipo en cada aspecto (la última de cada jugador)
function clTecEq(para) {
  const A = entObjetivo(para), sp = clOpSport(para), ASP = CL_ASP[sp] || CL_ASP.general, spk = CL_ASP[sp] ? sp : 'general';
  return ASP.map(x => { const ex = spk + ':' + x.k, L = A.map(a => clTecDe(a.id, ex).at(-1)?.v).filter(v => v != null); return { k: x.k, n: x.n, ex, m: L.length ? mean(L) : null, c: L.length }; });
}
function clNotaHtml() {
  const O = clOpEqOps(); if (!O.length) return '';
  const para = O.some(([k]) => k === CL.ntEq) ? CL.ntEq : O[0][0], sp = clOpSport(para), spk = CL_ASP[sp] ? sp : 'general', ASP = CL_ASP[spk];
  const asp = ASP.some(x => x.k === CL.ntAsp) ? CL.ntAsp : ASP[0].k, ex = spk + ':' + asp, A = entObjetivo(para), E = clTecEq(para).filter(x => x.m != null).sort((x, y) => x.m - y.m);
  const ult = Math.max(0, ...A.flatMap(a => clTecDe(a.id, ex).map(x => Date.parse(x.date)))), nt = CL.nt || {};
  let h = `<div class="clHoy clNt"><div class="clHoyT"><small>${entIco('diana')}Nota técnica</small><h3>¿Cómo hace cada jugador el gesto?</h3></div>`
    + `<p class="mut">Una vez al mes, pon de 1 a 5 cómo hace cada uno el gesto. En Progreso verás si sube, y la opinión del entrenador trabaja lo que tiene la nota más baja.</p>`
    + `<div class="entForm clForm clNtF"><label>Equipo<select id="clNtEq">${O.map(([k, n]) => `<option value="${k}"${k === para ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`
    + `<label>Aspecto técnico<select id="clNtAsp">${ASP.map(x => `<option value="${x.k}"${x.k === asp ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label></div>`;
  if (E.length) h += `<p class="clOpH">Nota media del equipo</p><div class="clNtRes">${E.map((x, i) => `<span${i ? '' : ' class="bajo"'}><small>${esc(x.n)}</small><b>${fx(x.m, 1)}</b></span>`).join('')}</div>`;
  if (ult) h += `<p class="mut clCatD">${Date.now() - ult > 30 * 864e5 ? `La última nota de este aspecto es del ${clFechaC(dayKey(ult))}: ya toca ponerla otra vez.` : `Última nota de este aspecto: ${clFechaC(dayKey(ult))}.`}</p>`;
  h += `<div class="clNtL">${A.map(a => { const L = clTecDe(a.id, ex), u = L.at(-1), pr = L.at(-2), tr = u && pr ? (u.v > pr.v ? ' ↑' : u.v < pr.v ? ' ↓' : ' =') : '';
      return `<div class="clNtJ"><span translate="no">${esc(a.name)}</span><small class="mut">${u ? `${u.v}${tr}` : '—'}</small><div class="clNtB" role="group" aria-label="${esc(T('Nota de 1 a 5'))}">`
        + [1, 2, 3, 4, 5].map(v => `<button data-nt="${a.id}" data-v="${v}" title="${esc(T(CL_NT_ESC[v - 1]))}" aria-pressed="${nt[a.id] === v}">${v}</button>`).join('') + `</div></div>`; }).join('')}</div>`
    + `<p class="mut clNtLey">${CL_NT_ESC.map((t, i) => `<span><b>${i + 1}</b> ${esc(t)}</span>`).join('')}</p>`
    + `<div class="vBtns izq"><button id="clNtSave" class="mark set">Guardar las notas</button></div>` + (CL.ntMsg ? `<p class="mut">${esc(CL.ntMsg)}</p>` : '');
  return h + '</div>';
}
function clNtGuarda() {
  const para = $('#clNtEq')?.value, sp = clOpSport(para), spk = CL_ASP[sp] ? sp : 'general', asp = $('#clNtAsp')?.value, nt = CL.nt || {};
  if (!para || !clAspDe(spk, asp)) return 0;
  const ex = spk + ':' + asp, td = dayKey(Date.now()), u = Date.now(), A = entObjetivo(para).filter(a => nt[a.id] >= 1 && nt[a.id] <= 5);
  A.forEach(a => { const v = nt[a.id], hoy = db.tests.find(x => x.test === 'tec' && x.athlete === a.id && x.ex === ex && dayKey(x.date) === td);
    if (hoy) Object.assign(hoy, { v, u }); else db.tests.push({ id: uid(), u, athlete: a.id, date: new Date().toISOString(), test: 'tec', ex, v }); });
  return A.length;
}

// ---------- plan técnico de varias semanas: aprender el gesto → hacerlo con presión → usarlo en el partido ----------
const CL_PT = 'saltolab_plantec';
const CL_ETAPA = {
  aprende: { n: 'Aprender el gesto', d: 'Sin oposición y sin cansancio: muchas repeticiones de calidad y mucha corrección.', av: 'Semana de aprender el gesto: corrige mucho, sin oposición ni cansancio. Primero que salga bien, después que salga rápido.' },
  presion: { n: 'Hacerlo con presión', d: 'Con oposición, poco espacio o cansancio: el gesto tiene que salir igual de bien.', av: 'Semana de presión: el gesto con oposición y con cansancio. Si se rompe, alarga la pausa o quita un defensor.' },
  partido: { n: 'Usarlo en el partido', d: 'Juegos con reglas que premian el gesto, como en la competición.', av: 'Semana de partido: juegos con reglas que premian el gesto. Fíjate en si lo eligen solos y en el momento justo.' },
  evalua: { n: 'Usarlo en el partido y poner la nota', d: 'Juego real. Al final de la semana pon la nota técnica de cada jugador para ver cuánto mejoró.', av: 'Última semana del plan técnico: al terminar, pon la nota técnica de cada jugador para ver cuánto mejoró.' }
};
const CL_PT_SEQ = { 4: ['aprende', 'presion', 'partido', 'evalua'], 5: ['aprende', 'aprende', 'presion', 'partido', 'evalua'], 6: ['aprende', 'aprende', 'presion', 'presion', 'partido', 'evalua'] };
const clPts = () => { try { return JSON.parse(localStorage.getItem(CL_PT) || '[]'); } catch { return []; } };
const clPtsSet = L => localStorage.setItem(CL_PT, JSON.stringify(L));
// la capacidad física de la semana de presión: la primera de la fase del macrociclo que se puede juntar con la técnica
function clPtFis(para, dia) {
  const A = entObjetivo(para), ctx = A[0] && entFaseDe(A[0], dia), cat = clCatDeEdad(mean(A.map(a => +a.age).filter(x => x > 0)) || 25);
  const ops = (ctx ? CL_FASE_OBJ[ctx.f] : ['aerobica', 'velocidad', 'fuerza']).filter(o => CL_INT[o] && !(clNino(cat) && o === 'anaerobica'));
  return { obj: ops[0] || 'aerobica', ctx };
}
function clPtClase(P, i) {
  const A = entObjetivo(P.para); if (!A.length) return null;
  const et = CL_PT_SEQ[P.sem][i], dia = eMas(P.ini, i * 7), f = clForm(), ed = A.map(a => +a.age).filter(x => x > 0).sort((x, y) => x - y);
  const cat = ed.length ? clCatDeEdad(ed[ed.length >> 1]) : CL_CAT[f.edad] ? f.edad : 'adu';
  const base = { sport: P.sport, nivel: f.nivel, edad: cat, jug: A.length, mat: f.mat, para: P.para, asp: P.asp, min: clDur(f.min || 75), etapa: et };
  if (et === 'presion') { const { obj, ctx } = clPtFis(P.para, dia); return { ...base, obj, mod: 'int', ctx }; }
  return { ...base, obj: 'tecnica', mod: 'sep' };
}
function clPtHtml() {
  const O = clOpEqOps(); if (!O.length) return '';
  const td = dayKey(Date.now()), L = clPts().filter(p => O.some(([k]) => k === p.para) && eMas(p.ini, p.sem * 7) >= eMas(td, -7));
  const para = O.some(([k]) => k === CL.ptEq) ? CL.ptEq : O[0][0], sp = clOpSport(para), ASP = CL_ASP[sp] || CL_ASP.general;
  const E = clTecEq(para).filter(x => x.m != null).sort((x, y) => x.m - y.m), asp0 = ASP.some(x => x.k === CL.ptAsp) ? CL.ptAsp : E[0]?.k || ASP[0].k;
  const lunes = eMas(td, (8 - new Date(td + 'T12:00').getDay()) % 7);
  let h = `<div class="clHoy clPt"><div class="clHoyT"><small>${entIco('cal')}Plan técnico</small><h3>Mejorar un gesto en varias semanas</h3></div>`
    + `<p class="mut">Elige un aspecto técnico. Semana a semana pasa de aprender el gesto, a hacerlo con presión y a usarlo en el partido. La última semana pones la nota técnica para ver cuánto mejoró.</p>`;
  L.forEach(P => {
    const cur = Math.floor(clDias(P.ini, td) / 7), an = clTr(clAspDe(P.sport, P.asp)?.n || '').toLowerCase(), nom = O.find(([k]) => k === P.para)?.[1] || '';
    h += `<div class="clPtP"><div class="clPtC"><b>${esc(T(clAspDe(P.sport, P.asp)?.n || ''))}</b><small class="mut">${esc(nom)} · ${clPon('{} semanas', P.sem)} · ${clPon('{} clases por semana', P.n)}</small></div><ol class="clPtS">`
      + CL_PT_SEQ[P.sem].map((et, i) => { const d = eMas(P.ini, i * 7), ctx = entObjetivo(P.para)[0] && entFaseDe(entObjetivo(P.para)[0], d), E2 = CL_ETAPA[et];
        return `<li class="${i === cur ? 'hoy' : i < cur ? 'hecha' : ''}"><div><small>${esc(clPon('Semana {}', i + 1))} · ${esc(eFecha(d, { day: 'numeric', month: 'short' }))}${i === cur ? ` · ${esc(T('esta semana'))}` : ''}</small><b>${esc(E2.n)}</b>`
          + `<span class="mut">${esc(clTr(E2.d))}${et === 'presion' ? ` ${esc(clPon('Con {}.', clTr(CL_OBJ[clPtFis(P.para, d).obj][0]).toLowerCase()))}` : ''}${ctx ? ` ${esc(clPon('Fase del macrociclo: {}.', clTr(ENT_FASES[ctx.f].n)))}` : ''}</span></div>`
          + `<button data-ptw="${P.id}:${i}"${i === cur ? ' class="mark set"' : ''}>${entIco('play')}Armar la clase</button></li>`; }).join('')
      + `</ol>${cur >= P.sem - 1 ? `<p class="mut clCatD">${esc(clPon('Al terminar, pon la nota técnica de {} en «Nota técnica» para ver cuánto mejoró.', an))}</p>` : ''}`
      + `<div class="vBtns izq"><button data-ptdel="${P.id}">Borrar el plan</button></div></div>`;
  });
  h += `<p class="clOpH">${L.length ? 'Otro plan' : 'Nuevo plan'}</p><div class="entForm clForm clPtF">`
    + `<label>Equipo<select id="clPtEq">${O.map(([k, n]) => `<option value="${k}"${k === para ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`
    + `<label>Aspecto técnico<select id="clPtAsp">${ASP.map(x => `<option value="${x.k}"${x.k === asp0 ? ' selected' : ''}>${esc(x.n)}${E.length && x.k === E[0].k ? ` · ${esc(T('nota más baja'))}` : ''}</option>`).join('')}</select></label>`
    + `<label>Semanas<select id="clPtSem">${[4, 5, 6].map(n => `<option value="${n}"${n === (CL.ptSem || 4) ? ' selected' : ''}>${clPon('{} semanas', n)}</option>`).join('')}</select></label>`
    + `<label>Clases por semana con este aspecto<select id="clPtN">${[1, 2, 3, 4].map(n => `<option value="${n}"${n === (CL.ptN || 2) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`
    + `<label>Empieza<input type="date" id="clPtIni" value="${CL.ptIni || lunes}"></label></div>`
    + `<div class="vBtns izq"><button id="clPtCrea" class="mark set">${entIco('cal')}Crear el plan</button></div>` + (CL.ptMsg ? `<p class="mut">${esc(CL.ptMsg)}</p>` : '');
  return h + '</div>';
}
function clPtArma(P, i) {
  const o = clPtClase(P, i); if (!o) return false;
  const ctx = o.ctx; delete o.ctx; CL.o = { ...o }; localStorage.setItem(CL_KEY, JSON.stringify({ o: CL.o }));
  CL.seed = 0; CL.msg = ''; CL.ed = false;
  const et = CL_ETAPA[o.etapa], why = [['plan', clPon('Plan técnico, semana {} de {}: {}.', i + 1, P.sem, clTr(et.n).toLowerCase())], ['nota', et.d]];
  if (o.obj !== 'tecnica') why.push(['ciencia', clPon('Con presión física: {}, con la técnica y el físico juntos en los mismos ejercicios.', clTr(CL_OBJ[o.obj][0]).toLowerCase())]);
  if (ctx) why.push(['fase', `Fase del macrociclo: ${ENT_FASES[ctx.f].n}${ctx.desc ? ', semana de descarga' : ''}.`]);
  CL.r = clGenera({ ...o, a: null, seed: 0 }); CL.r.eq = entObjetivo(o.para).map(x => x.id); CL.r.auto = { o, why };
  const H = clAspH(); (H[o.para] ||= {})[o.asp] = Date.now(); localStorage.setItem(CL_ASPH, JSON.stringify(H));
  return true;
}
// ---------- clase para un equipo: pesos, ritmos y pulsaciones de cada deportista ----------
const CL_RMK = { 'Sentadilla trasera': 'Sentadilla', 'Peso muerto rumano': 'Peso muerto', 'Press de banca': 'Press de banca', 'Contraste: sentadilla + saltos al cajón': 'Sentadilla' };
const clEqDe = R => (R.eq || []).map(id => db.athletes.find(a => a.id === id)).filter(Boolean);
const clFcm = a => a.hrm || (a.age ? Math.round(208 - .7 * a.age) : null);
const clKgTxt = kg => `${String(kg).replace('.', ',')} kg`;
// lo que le toca a cada uno en un ejercicio, o null si el ejercicio no depende de sus datos
function clPorAtleta(f, a) {
  const ex = f.cod || f.ex, k = CL_RMK[ex], pct = +(/(\d+) % del 1RM/.exec(f.carga || '') || [])[1];
  if (k && pct) { const r = typeof rmOf === 'function' ? rmOf(a.id, k)?.kg : null; return r ? clKgTxt(Math.round(r * pct / 100 / 2.5) * 2.5) : 'Sin 1RM medido'; }
  const T2 = db.tests.filter(x => x.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1), fc = clFcm(a);
  const lpm = (x, y) => fc ? `${Math.round(fc * x / 100)}–${Math.round(fc * y / 100)} lpm` : 'Sin FC máxima';
  if (ex === 'Intervalos 15-15') { const v = T2.find(x => x.test === 'ift')?.v; return v ? `${Math.round(v * .95 / 3.6 * 15)} m en 15 s` : 'Sin test 30-15'; }
  if (ex === 'Intervalos 4 × 4') { const v = T2.find(x => x.test === 'nav')?.v; return lpm(90, 95) + (v && /corriendo/.test(f.rep) ? ` · ${String(Math.round(v * .9 * 10) / 10).replace('.', ',')} km/h` : ''); }
  if (ex === 'Carrera continua') return lpm(65, 75);
  return null;
}
function clEqTabla(f, R) {
  const A = clEqDe(R); if (!A.length) return '';
  const V = A.map(a => [a, clPorAtleta(f, a)]); if (V.every(x => x[1] == null)) return '';
  return `<table class="clEqT"><tbody>${V.map(([a, v]) => `<tr><td translate="no">${esc(a.name)}</td><td>${esc(v ?? '—')}</td></tr>`).join('')}</tbody></table>`;
}
const clEqUsa = (f, R) => clEqDe(R).some(a => clPorAtleta(f, a) != null);

// ---------- mis clases: guardadas en este teléfono para repetirlas o cambiarlas ----------
const CL_MIS = 'saltolab_misclases';
const clMis = () => { try { return JSON.parse(localStorage.getItem(CL_MIS) || '[]').filter(c => c && c.id && c.R && c.R.o && Array.isArray(c.R.B)); } catch { return []; } };   // una clase dañada no puede tumbar la pantalla
const clMisSet = L => localStorage.setItem(CL_MIS, JSON.stringify(L));
function clGuarda(R, nombre) {
  const L = clMis(), x = { ...R, o: { ...R.o, a: undefined }, D: undefined, auto: undefined, mid: undefined, mn: undefined, edit: undefined };
  // un ayudante guarda como copia suya la clase de otro entrenador (la original no cambia)
  let id = R.mid || uid(); const yo = typeof db === 'object' && db.rol ? db.cid : null;
  if (yo && L.find(c => c.id === id && c.by !== yo)) id = uid();
  const i = L.findIndex(c => c.id === id), e = { id, n: nombre || R.mn, u: Date.now(), R: JSON.parse(JSON.stringify(x)), ...(yo ? { by: yo } : L[i]?.by ? { by: L[i].by } : {}) };
  if (i >= 0) L[i] = e; else L.unshift(e); clMisSet(L); R.mid = id; R.mn = e.n; return e;
}
function clAbre(id) { const c = clMis().find(x => x.id === id); if (!c) return null; const R = JSON.parse(JSON.stringify(c.R));
  if (!CL_OBJ[R.o.obj] || !CL_NIV[R.o.nivel] || !Array.isArray(R.E) || !Array.isArray(R.avisos) || !R.B.every(b => b && Array.isArray(b.f))) return null; R.mid = c.id; R.mn = c.n; R.D = {}; return R; }
function clMisHtml() {
  const L = clMis(); if (!L.length) return '';
  return `<h3 class="entH3">${entIco('nota')}Mis clases <small class="mut">· ${L.length}</small></h3><div class="clMis">${L.map(c => `<div class="clMisF"><div><b translate="no">${esc(c.n)}</b><small class="mut">${esc(CL_OBJ[c.R.o.obj]?.[0] || '')} · ${+c.R.dur || 0} min · ${esc(SPORTS[c.R.o.sport]?.n || '')}</small></div>`
    + `<button data-clabre="${esc(c.id)}">Abrir</button><button class="clX" data-clborra="${esc(c.id)}" aria-label="Borrar ${esc(c.n)}">${entIco('no')}</button></div>`).join('')}</div>`;
}

// ---------- editar la clase: series, repeticiones, descansos, orden y ejercicios ----------
const CL_DESC_OPS = [0, 15, 20, 30, 45, 60, 90, 120, 150, 180, 240, 300];
// el texto de volumen tras editar: cambia el número de series, de repeticiones o los minutos y deja el resto
function clRepNuevo(f, k, viejo) {
  const m = /^(\d+) × /.exec(viejo || ''); let core = m ? viejo.slice(m[0].length) : (viejo || '');
  if (k === 'n') core = core.replace(/^\d+(–\d+)?/, String(f.n));
  if (k === 'min') core = /^\d+ min( \d+ s)?|^\d+ s/.test(core) ? core.replace(/^\d+ min( \d+ s)?|^\d+ s/, clT(f.w)) : clT(f.w);
  return (m || f.s > 1 ? `${f.s} × ` : '') + core;
}
const clPuedeN = f => f.n != null && !f.cont && new RegExp(`^(\\d+ × )?(\\d+–)?${f.n}(?!\\d)`).test(f.rep || '');
const clPuedeMin = f => f.cont && f.w >= 60 && (f.n ?? 1) === 1;
function clEdHtml(f, bi, fi, nB) {
  const desc = f.d || f.pr || 0, ops = CL_DESC_OPS.includes(desc) ? CL_DESC_OPS : [...CL_DESC_OPS, desc].sort((x, y) => x - y);
  return `<div class="clEd" data-b="${bi}" data-f="${fi}"><div class="clEdT"><input class="clEdN" data-k="ex" value="${esc(f.ex)}" aria-label="Ejercicio">`
    + `<button data-cmov="-1" aria-label="Subir"${fi ? '' : ' disabled'}>↑</button><button data-cmov="1" aria-label="Bajar"${fi < nB - 1 ? '' : ' disabled'}>↓</button><button class="clX" data-cdel aria-label="Quitar">${entIco('no')}</button></div>`
    + `<div class="clEdC"><label>Series<input type="number" min="1" max="12" data-k="s" value="${f.s}"></label>`
    + (clPuedeMin(f) ? `<label>Minutos<input type="number" min="1" max="60" data-k="min" value="${Math.max(1, Math.round(f.w / 60))}"></label>` : '')
    + (clPuedeN(f) ? `<label>Repeticiones<input type="number" min="1" max="60" data-k="n" value="${f.n}"></label>` : '')
    + `<label>Descanso<select data-k="d">${ops.map(x => `<option value="${x}"${x === desc ? ' selected' : ''}>${x ? clT(x) : 'Sin descanso'}</option>`).join('')}</select></label>`
    + `<label>Esfuerzo (RPE)<select data-k="rpe">${[...Array(10).keys()].map(i => i + 1).map(i => `<option${i === f.rpe ? ' selected' : ''}>${i}</option>`).join('')}</select></label></div></div>`;
}
const clCatalogo = () => [...new Set([...Object.keys(CL_EJ), ...(typeof ENT_EJ === 'object' ? Object.keys(ENT_EJ) : [])])].sort((x, y) => x.localeCompare(y));
function clEdCambia(R, bi, fi, k, v) {
  const f = R.B[bi].f[fi], viejo = f.rep;
  if (k === 'ex') { const x = String(v).trim().slice(0, 60); if (x && x !== f.ex) { if (!f.cod) f.cod = f.ex; f.ex = x; f.desc = clDesc(x) || ''; } return; }
  if (k === 's') f.s = Math.max(1, Math.min(12, Math.round(+v) || 1));
  if (k === 'n') f.n = Math.max(1, Math.min(60, Math.round(+v) || 1));
  if (k === 'min') f.w = Math.max(1, Math.min(60, Math.round(+v) || 1)) * 60;
  if (k === 'd') { const x = +v; if (f.cont || !(f.pr >= 10) || f.s > 1) f.d = x; else f.pr = x; f.dw = x ? `Recuperas cerca del ${Math.round(clRecPcr(x) * 100)} % de la fosfocreatina.` : ''; }
  if (k === 'rpe') { f.rpe = +v; f.i = Math.max(.3, Math.min(1, f.rpe / 10)); }
  if (k === 's' || k === 'n' || k === 'min') f.rep = clRepNuevo(f, k, viejo);
  f.e = null; clFila(f);
}
function clEdNuevo(ex, b) {
  return clFila({ ex, b, desc: clDesc(ex), s: 3, n: 10, rep: '3 × 10', w: 3, pr: 0, i: .7, d: 60, int: 'Controlado, con buena técnica', carga: 'Peso corporal', man: 'Añadido por ti', por: 'Ejercicio que añadiste a la clase.', rpe: 7 });
}
// de quién se toman los datos: un deportista, nadie o cada deportista de un equipo
function clParaOps() {
  const a = athlete(), O = a ? [['a', a.name]] : [];
  if (perf === 'coach' || esCoach()) entParaOps().filter(([k]) => k !== 'a:' + a?.id).forEach(([k, n]) => {
    const A = entObjetivo(k); if (A.length) O.push([k, k === 'todos' ? `Cada deportista: todos (${A.length})` : `Cada deportista del equipo ${entParaNom(k)} (${A.length})`]); });
  O.push(['n', 'Nadie (solo porcentajes)']); return O;
}
function clHtml() {
  const a = athlete(), f = clForm(), esC = clEsC();
  const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const A = a && clAuto(a), pc = !esC && a && db.plans.find(x => x.id === planId(dayKey(Date.now()), a.id))?.cr && db.plans.find(x => x.id === planId(dayKey(Date.now()), a.id));
  let h = pc ? `<div class="clHoy"><div class="clHoyT"><small>${entIco('brujula')}De tu entrenador</small><h3>Hoy: ${esc(pc.cn || CL_OBJ[pc.cr.o?.obj]?.[0] || pc.type)} <span class="mut">· ${+pc.cr.dur || pc.min} min</span></h3></div>`
      + `<p class="mut" style="margin:4px 0 0">Tu entrenador preparó esta clase para hoy y te la mandó tal cual.</p>` + clAutoHtml({ why: A.why.filter(([k]) => k === 'estado' || k === 'carga') })
      + `<div class="vBtns izq"><button id="clAuto" class="mark set">${entIco('play')}Ver la clase de tu entrenador</button></div></div>`
    : A ? `<div class="clHoy"><div class="clHoyT"><small>${entIco('rayo')}Clase automática</small><h3>${A.descanso ? 'Hoy toca descanso' : `Hoy: ${esc(CL_OBJ[A.o.obj][0])}`} <span class="mut">· ${clMinReal(A.o, a, A.o.v)} min</span></h3></div>`
    + clAutoHtml(A) + `<div class="vBtns izq"><button id="clAuto" class="mark set">${entIco('play')}${A.descanso ? 'Armar la sesión suave' : 'Armar la clase de hoy'}</button></div></div>` : '';
  const op = esC ? clOpHtml() + clPtHtml() + clNotaHtml() : ''; h += op;
  if (A || op) h += `<h3 class="entH3">O ármala a tu medida</h3>`;
  const ind = f.tipo === 'ind', yo = !esC;
  h += (yo ? `<p class="mut">Tu sesión individual: entrenas solo, en el gimnasio o con ejercicios específicos de tu deporte. Ímpetu la arma entera: calentamiento, parte principal, técnica y vuelta a la calma, con la vía energética, el descanso y el tipo de carga de cada ejercicio.</p>`
      : `<p class="mut">Arma una clase para tu grupo según el deporte y las edades, o una sesión individual para un deportista. Ímpetu la arma entera: calentamiento, parte principal, técnica y táctica y vuelta a la calma. Cada ejercicio trae su vía energética, el descanso necesario y el tipo de carga.</p>`)
    + `<div class="entForm clForm">`
    + (esC ? `<label>Tipo de clase${sel('clTipo', [['grupo', 'Para el grupo'], ['ind', 'Individual para un deportista']], f.tipo)}</label>` : '')
    + (esC && ind ? `<label>Deportista${sel('clQuien', db.athletes.filter(x => x.id !== selfId() || db.athletes.length === 1).map(x => [x.id, x.name]), f.quien)}</label>` : '')
    + `<label>${yo ? 'Tu deporte' : 'Deporte'}${sel('clDep', Object.entries(SPORTS).map(([k, x]) => [k, x.n]), f.sport)}</label>`
    + `<label>${yo ? 'Tu nivel' : ind ? 'Nivel del deportista' : 'Nivel de los deportistas'}${sel('clNiv', Object.entries(CL_NIV).map(([k, x]) => [k, x.n]), f.nivel)}</label>`
    + `<label>${yo ? 'Tu categoría' : ind ? 'Edad o categoría del deportista' : 'Edad o categoría'}${sel('clEdad', Object.entries(CL_CAT).map(([k, x]) => [k, x.n]), f.edad)}</label>`
    + `<label>Objetivo de la sesión${sel('clObj', Object.entries(CL_OBJ).map(([k, x]) => [k, x[0]]), f.obj)}</label>`
    + `<label>Aspecto técnico a mejorar${sel('clAsp', [['', 'Lo general del deporte'], ...(CL_ASP[f.sport] || CL_ASP.general).map(x => [x.k, x.n])], f.asp)}</label>`
    + (f.asp && CL_INT[f.obj] ? `<label>Técnica y condición física${sel('clMod', [['sep', 'Por separado'], ['int', 'Juntas en los mismos ejercicios']], f.mod)}</label>` : '')
    + (CL_ENS ? `<label>Modelo de enseñanza${sel('clEns', [['auto', 'Automático según el deporte'], ...Object.entries(CL_ENS).map(([k, x]) => [k, x[0]])], f.ens || 'auto')}</label>` : '')
    + `<label>Duración${sel('clMin', CL_DUR.map(m => [m, `${m} min`]), f.min)}</label>`
    + (ind ? '' : `<label>Deportistas en la clase<input type="number" id="clJug" min="1" max="40" value="${f.jug}"></label>`)
    + (ind ? `<label>${yo ? 'Dónde entrenas' : 'Dónde entrena'}${sel('clMat', Object.entries(CL_MAT_IND), f.mat)}</label>` : `<label>Material${sel('clMat', Object.entries(CL_MAT), f.mat)}</label>`)
    + (!ind && clParaOps().length > 1 ? `<label>Calcular pesos y ritmos con los datos de${sel('clPara', clParaOps(), f.para)}</label>` : '')
    + `</div><p class="mut" id="clNivD"><b>${esc(CL_NIV[f.nivel]?.n || '')}</b> · <span>${esc(CL_NIV[f.nivel]?.d || '')}</span></p>`
    + (CL_CAT[f.edad]?.et ? `<p class="mut clCatD"><b>${esc(CL_CAT[f.edad].et)}</b> · <span>${esc(CL_CAT[f.edad].t.replace(/^[^:]+: /, ''))}</span></p>` : '')
    + (f.asp ? `<p class="mut clCatD"><b>${esc(clAspDe(f.sport, f.asp).n)}</b> · <span>${esc(clAspDe(f.sport, f.asp).d)}</span></p>` : '')
    + (f.asp && f.mod === 'int' && CL_INT[f.obj] ? `<p class="mut clCatD"><b>Juntas</b> · <span>${esc(CL_INT[f.obj].por)}</span></p>` : '')
    + `<div class="vBtns izq"><button id="clVer" class="mark set">${entIco('play')}${f.tipo === 'ind' ? (esC ? 'Armar la sesión individual' : 'Armar mi sesión') : 'Armar la clase'}</button>${CL.r && !CL.r.mid ? '<button id="clOtra">Otra variante</button>' : ''}</div>`;
  h += clMisHtml();
  if (CL.r) h += clVista(CL.r, esC);
  return h;
}
const clBarra = (E, alto = 10) => `<div class="clBarra" style="height:${alto}px" role="img" aria-label="${E.map((v, j) => `${CL_VIAS[j][0]} ${v} %`).join(', ')}">${E.map((v, j) => v ? `<i style="width:${v}%;background:${CL_VIAS[j][1]}"></i>` : '').join('')}</div>`;
// a quién se le puede poner o guardar la clase: con la individual, ese deportista primero
function clParaDe(R) { const O = entParaOps(), q = R?.o?.quien && db.athletes.find(x => x.id === R.o.quien);
  if (q && R.o.tipo === 'ind') return [['a:' + q.id, clPon('Solo {}', q.name)], ...O.filter(([k]) => k !== 'a:' + q.id)]; return O; }
function clVista(R, esC) {
  const o = R.o, sp = SPORTS[o.sport]?.n || '';
  let h = `<div class="entVista clVista"><div class="entCab"><div><small>${esc(sp)} · ${esc(CL_NIV[o.nivel].n)} · ${esc(clCat(o.cat || o.edad).n)}${o.asp && clAspDe(o.sport, o.asp) ? ` · ${esc(clAspDe(o.sport, o.asp).n)}` : ''}</small><h2>${esc(CL_OBJ[o.obj][0])}</h2>${o.tipo === 'ind' ? `<p class="clInd">${entIco('atleta')}${esc(T('Sesión individual'))}${R.quienN ? ` · <b translate="no">${esc(R.quienN)}</b>` : ''}</p>` : ''}</div></div>`
    + `<div class="entDatos"><span><small>Duración</small><b>${R.dur} min</b></span><span><small>Trabajo efectivo</small><b>${R.trab} min</b></span><span><small>Densidad</small><b>${R.dens} %</b></span><span><small>RPE previsto</small><b>${R.rpe}/10</b></span><span><small>Carga (min × RPE)</small><b>${R.ua} UA</b></span></div>`
    + `<div class="clLinea">${R.B.map(b => `<div style="--m:${Math.max(1, b.min)};--bc:${CL_BLQ[b.k]}"><b>${b.min} min</b><small>${esc(CL_BLQN[b.k])}</small></div>`).join('')}</div>`
    + `<div class="clEner"><div class="clEnerF"><div class="clDona" style="background:conic-gradient(${CL_VIAS[0][1]} 0 ${R.E[0]}%, ${CL_VIAS[1][1]} 0 ${R.E[0] + R.E[1]}%, ${CL_VIAS[2][1]} 0)"><span><b>${R.E[clDomina(R.E)]} %</b>${esc(['aláctica', 'láctica', 'aeróbica'][clDomina(R.E)])}</span></div>`
    + `<div><p><b>Vías energéticas de la sesión</b></p><div class="entLey">${CL_VIAS.map(([n, c], j) => `<span><i style="background:${c}"></i>${esc(n)}: <b>${R.E[j]} %</b></span>`).join('')}</div></div></div>`
    + `<p class="mut">Estimación según la duración, la intensidad y las pausas de cada ejercicio (Gastin 2001). Domina la ${esc(CL_VIAS[clDomina(R.E)][0].toLowerCase())}.</p></div>`
    + (R.eq?.length ? `<p class="entNota">${entIco('equipo')}Clase para ${R.eq.length} deportistas: en cada ejercicio con pesos, metros o pulsaciones verás lo que le toca a cada uno.</p>` : '')
    + (R.mn ? `<p class="entNota">${entIco('nota')}De Mis clases: <b translate="no">${esc(R.mn)}</b></p>` : '')
    + (R.auto ? `<div class="clHoy clHoyV"><p><b>Por qué esta clase hoy</b></p>${clAutoHtml(R.auto)}</div>` : '')
    + (CL_ENS[R.o.ens] && R.B.some(b => b.f.some(f => f.fz)) ? `<details class="entPaso clEns"><summary>${entIco('brujula')}<b>${esc(CL_ENS[R.o.ens][0])}</b> <small class="mut">${esc(CL_ENS[R.o.ens][1])}</small></summary><p>${esc(CL_ENS[R.o.ens][2])}</p>${typeof sabBoton === 'function' ? sabBoton('juego') : ''}</details>` : '')
    + (esC && typeof rpClase === 'function' ? rpClase(R) : '')
    + (R.avisos.length ? R.avisos.map(t => `<p class="entAviso">${entIco('alerta', 'aw')}${esc(t)}</p>`).join('') : '');
  let num = 0;
  if (CL.ed) {
    h += `<p class="entNota">${entIco('editar')}Cambia lo que quieras: el tiempo, las vías energéticas, el RPE y la carga se recalculan solos.</p>`;
    const cat = clCatalogo();
    R.B.forEach((b, bi) => {
      h += `<h3 class="entH3">${esc(b.n)} <small class="mut">· ${b.min} min</small></h3>` + b.f.map((f, fi) => clEdHtml(f, bi, fi, b.f.length)).join('')
        + `<label class="clAdd">${entIco('mas')}<select data-cadd="${bi}"><option value="">Añadir ejercicio…</option>${cat.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>`;
    });
  } else R.B.forEach(b => {
    h += `<h3 class="entH3">${esc(b.n)} <small class="mut">· ${b.min} min</small></h3>`;
    b.f.forEach(f => {
      num++; const dom = clDomina(f.e), pc = f.d || f.pr ? Math.round(clRecPcr(f.d || f.pr) * 100) : null;
      h += `<details class="clEj" style="--vc:${CL_VIAS[dom][1]};--k:${num}"><summary>${f.fz ? `<i class="clFz">${esc(f.fz)}</i>` : ''}<b><span class="clNum">${num}</span>${esc(f.ex)}</b><small><span>${esc(f.rep)}</span>${f.d || f.pr ? `<span> · descanso ${clT(f.d || f.pr)}</span>` : ''}</small>${clBarra(f.e, 5)}</summary>`
        + clMedia(f, o.sport) + `<p>${esc(f.desc || clDesc(f.ex))}</p>` + (typeof ejGuiaHtml === 'function' ? ejGuiaHtml(f, o) : '')
        + `<dl class="clDl">`
        + `<dt>Para qué</dt><dd>${esc(f.por)}</dd>`
        + `<dt>Manifestación</dt><dd>${esc(f.man)}</dd>`
        + `<dt>Volumen</dt><dd>${esc(f.rep)}</dd>`
        + `<dt>Intensidad</dt><dd>${esc(f.int)} <span class="mut">(RPE ${f.rpe}/10)</span></dd>`
        + `<dt>Tipo de carga</dt><dd>${esc(f.carga)}</dd>`
        + `<dt>Vía energética</dt><dd><b>${esc(CL_VIAS[dom][0])}</b>${clBarra(f.e, 6)}<span class="mut">${CL_VIAS.map(([n], j) => `${esc(n.split(' (')[0])} ${f.e[j]} %`).join(' · ')}</span></dd>`
        + (f.pr && f.n > 1 ? `<dt>Pausa entre repeticiones</dt><dd>${clT(f.pr)}</dd>` : '')
        + (f.d ? `<dt>Descanso entre series</dt><dd>${clT(f.d)}${pc != null ? ` <span class="mut">(recuperas cerca del ${pc} % de la fosfocreatina)</span>` : ''}</dd>` : '')
        + (f.dw && (f.d || f.pr) ? `<dt>Por qué ese descanso</dt><dd>${esc(f.dw)}</dd>` : '')
        + `<dt>Tiempo</dt><dd>${clT(Math.round(f.t / 60) * 60 || 60)}</dd>`
        + (R.eq?.length && clEqUsa(f, R) ? `<dt>Para cada deportista</dt><dd>${clEqTabla(f, R)}</dd>` : '')
        + `</dl></details>`;
    });
  });
  h += `<details class="entPaso"><summary><b>Las tres vías energéticas</b></summary>${CL_VIAS.map(([n, c, d]) => `<p><i class="dot" style="background:${c}"></i><b>${esc(n)}.</b> ${esc(d)}</p>`).join('')}<p class="mut">Las tres trabajan siempre a la vez; lo que cambia es cuál aporta más según cuánto dura el esfuerzo, lo intenso que es y cuánto se descansa.</p></details>`;
  h += CL.ed ? `<div class="vBtns izq"><button id="clEd" class="mark set">${entIco('ok')}Terminar de editar</button></div>`
    : `<div class="vBtns izq"><button id="clDar" class="mark set">${entIco('play')}Dar la clase</button><button id="clEd">${entIco('editar')}Editar la clase</button>`
      + `<button id="clGuardaMis">${entIco('nota')}${R.mid ? 'Guardar los cambios' : 'Guardar en Mis clases'}</button><button id="clComp">Compartir la clase</button></div>`;
  if (esC || athlete()) h += `<div class="entForm clForm clPlan"><label>Fecha<input type="date" id="clFecha" value="${dayKey(Date.now())}"></label>${clParaDe(R).length ? `<label>Para${`<select id="clParaP">${clParaDe(R).map(([k, n]) => `<option value="${k}"${k === R.o.para ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`}</label>` : ''}</div><div class="vBtns izq"><button id="clPlanif">${esC ? 'Mandarla a sus atletas' : 'Ponerla en el Planificador semanal'}</button></div>${esC ? '<p class="mut">Queda en el Planificador semanal y a cada atleta unido a tu equipo le llega esta misma clase en su app, con tus cambios.</p>' : ''}`;
  if (CL.msg) h += `<p class="entNota">${entIco('ok')}${esc(CL.msg)}</p>`;
  h += `<p class="mut">Es una propuesta de partida basada en la ciencia del entrenamiento: ajústala a tu grupo. Ímpetu no sustituye a un entrenador ni a un profesional de la salud.</p></div>`;
  return h;
}
function clLee() {
  const v = id => $('#' + id)?.value;
  const r = { sport: v('clDep'), nivel: v('clNiv'), edad: v('clEdad'), obj: v('clObj'), min: +v('clMin'), jug: Math.max(1, Math.min(40, +v('clJug') || 1)), mat: v('clMat'), para: v('clPara') || 'n', asp: v('clAsp') || '', mod: v('clMod') || 'sep', ens: v('clEns') || 'auto',
    tipo: clEsC() ? v('clTipo') || 'grupo' : 'ind', quien: clEsC() ? v('clQuien') || CL.o?.quien : athlete()?.id };
  if (r.tipo === 'ind') { r.jug = 1; r.para = clEsC() ? (r.quien ? 'a:' + r.quien : 'n') : 'a'; }
  return r;
}
// los minutos que se anuncian antes de armar son los de la clase tal como va a salir (antes se anunciaban los pedidos: «75 min» y, ya armada, «71 min»)
function clMinReal(o, a, v) { try { const d = clMacroVar(clGenera({ ...o, a, seed: 0 }), v).dur; return d > 0 ? d : o.min; } catch { return o.min; } }
function clArmaAuto() { const a = athlete(), A = clAuto(a); if (!A) return null; CL.seed = 0;
  const p = a && db.plans.find(x => x.id === planId(dayKey(Date.now()), a.id));
  if (p?.cr && !clEsC()) {   // la clase que armó y mandó su entrenador, tal cual
    const R = JSON.parse(JSON.stringify(p.cr)); R.D = {}; R.o = { ...(R.o || {}), quien: a.id }; R.avisos ||= [];
    R.auto = { o: { ...A.o, ...R.o }, why: [['plan', `Tu entrenador preparó esta clase para hoy${p.cn ? `: ${p.cn}` : ''}.`], ...A.why.filter(([k]) => k === 'estado' || k === 'carga')], deEnt: 1 };
    return CL.r = R; }
  CL.r = clMacroVar(clGenera({ ...A.o, a, seed: 0 }), A.o.v); CL.r.auto = A; return CL.r; }
function clArma() {
  const f = clLee(), a = athlete(); CL.o = f; localStorage.setItem(CL_KEY, JSON.stringify({ o: f }));
  const q = f.para?.startsWith('a:') ? db.athletes.find(x => x.id === f.para.slice(2)) : null;
  CL.r = clGenera({ ...f, a: f.para === 'a' ? a : q, seed: CL.seed }); CL.msg = ''; CL.ed = false;
  if (f.tipo === 'ind') { const w = q || a; if (w) { CL.r.o.quien = w.id; CL.r.o.para = 'a:' + w.id; if (clEsC()) CL.r.quienN = w.name; } }
  if (f.para === 'todos' || f.para?.startsWith('g:')) CL.r.eq = entObjetivo(f.para).map(x => x.id);
}
function clTexto(R) {
  // cada parte pasa por T(): son los mismos textos que se ven en pantalla, así el texto compartido sale en el idioma de la app
  const o = R.o; let t = `${T(CL_OBJ[o.obj][0])} · ${T(SPORTS[o.sport]?.n)} · ${T(CL_NIV[o.nivel].n)}\n${R.dur} min · RPE ${R.rpe}/10 · ${R.ua} ${T('UA')}\n`;
  t += `${T('Vías')}: ${CL_VIAS.map(([n], j) => `${T(n.split(' (')[0])} ${R.E[j]} %`).join(', ')}\n`;
  let i = 0; R.B.forEach(b => { t += `\n${String(T(b.n)).toUpperCase()} (${b.min} min)\n`; b.f.forEach(f => { i++; t += `${i}. ${T(f.ex)}: ${T(f.rep)}${f.d || f.pr ? `, ${T('descanso')} ${T(clT(f.d || f.pr))}` : ''}. ${T(f.int)}. ${T(f.carga)}. ${T('Vía')}: ${T(CL_VIAS[clDomina(f.e)][0])}.\n`;
    if (R.eq?.length && clEqUsa(f, R)) t += clEqDe(R).map(a => `   · ${a.name}: ${T(clPorAtleta(f, a) ?? '—')}\n`).join(''); }); });
  return t + '\nImpetu';
}
function clEnlaza(c) {
  const on = (s, f) => c.querySelectorAll(s).forEach(b => b.onclick = f);
  on('#clAuto', () => { if (!clArmaAuto()) return; CL.msg = ''; entDibuja(); $('.clVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  on('#clVer', () => { clArma(); entDibuja(); $('.clVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  on('#clOtra', () => { CL.seed++; const au = CL.r?.auto; if (au) { const eq = au.o.para === 'todos' || au.o.para?.startsWith('g:'); CL.r = clGenera({ ...au.o, a: eq ? null : athlete(), seed: CL.seed }); CL.r.auto = au; if (eq) CL.r.eq = entObjetivo(au.o.para).map(x => x.id); } else clArma(); if (CL.seed % 2) clVaria(CL.r); else { CL.r.B.forEach(b => { if (b.k === 'tec' && b.f.length > 1) b.f.unshift(b.f.pop()); }); } entDibuja(); });
  c.querySelectorAll('.clForm:not(.clPlan):not(.clOpF):not(.clNtF):not(.clPtF) select, .clForm:not(.clPlan):not(.clOpF):not(.clNtF):not(.clPtF) input').forEach(x => x.onchange = () => { CL.o = clLee(); localStorage.setItem(CL_KEY, JSON.stringify({ o: CL.o }));
    if (x.id === 'clTipo' || x.id === 'clQuien') { const q = CL.o.tipo === 'ind' && (db.athletes.find(z => z.id === CL.o.quien) || athlete());
      if (q) { CL.o.quien = q.id; CL.o.sport = sportOf(q) || CL.o.sport; if (q.age) CL.o.edad = clCatDeEdad(+q.age); if (!clAspDe(CL.o.sport, CL.o.asp)) CL.o.asp = '';
        if (!CL_MAT_IND[CL.o.mat]) CL.o.mat = 'mancuernas'; localStorage.setItem(CL_KEY, JSON.stringify({ o: CL.o })); } }
    if (['clDep', 'clObj', 'clAsp', 'clEdad', 'clMod', 'clTipo', 'clQuien'].includes(x.id)) return entDibuja();
    const L = CL_NIV[CL.o.nivel], d = $('#clNivD'); if (d && L) d.innerHTML = `<b>${esc(T(L.n))}</b> · <span>${esc(T(L.d))}</span>`; });
  // opinión del entrenador para el equipo
  c.querySelectorAll('.clOpF select').forEach(x => x.onchange = () => { CL.opEq = $('#clOpEq')?.value; CL.opCu = x.id === 'clOpEq' ? '' : $('#clOpCu')?.value; CL.op = null; entDibuja(); });
  on('#clOpVer', () => { CL.opEq = $('#clOpEq')?.value; CL.opCu = $('#clOpCu')?.value || ''; CL.op = clOpina(CL.opEq, CL.opCu); entDibuja(); $('.clOpRes')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  c.querySelectorAll('[data-clop]').forEach(x => x.onclick = () => { const P = CL.op?.op[+x.dataset.clop]; if (!P) return; clOpArma(P); entDibuja(); $('.clVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  // nota técnica
  c.querySelectorAll('.clNtF select').forEach(x => x.onchange = () => { CL.ntEq = $('#clNtEq')?.value; CL.ntAsp = x.id === 'clNtEq' ? '' : $('#clNtAsp')?.value; CL.nt = {}; CL.ntMsg = ''; entDibuja(); });
  c.querySelectorAll('[data-nt]').forEach(x => x.onclick = () => { const nt = CL.nt ||= {}, id = x.dataset.nt, v = +x.dataset.v; nt[id] = nt[id] === v ? 0 : v;
    c.querySelectorAll(`[data-nt="${id}"]`).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === nt[id]))); });
  on('#clNtSave', () => { CL.ntEq = $('#clNtEq')?.value; CL.ntAsp = $('#clNtAsp')?.value; const n = clNtGuarda();
    if (!n) { CL.ntMsg = 'Toca una nota de 1 a 5 al lado de cada jugador.'; return entDibuja(); }
    persist(); refresh(); CL.nt = {}; CL.ntMsg = n === 1 ? 'Nota guardada. La ves en Progreso.' : clPon('Notas guardadas para {} jugadores. Las ves en Progreso.', n);
    if (typeof sonido === 'function') sonido('ok'); entDibuja(); });
  // plan técnico
  c.querySelectorAll('.clPtF select, .clPtF input').forEach(x => x.onchange = () => { CL.ptEq = $('#clPtEq')?.value; CL.ptAsp = x.id === 'clPtEq' ? '' : $('#clPtAsp')?.value;
    CL.ptSem = +$('#clPtSem')?.value || 4; CL.ptN = +$('#clPtN')?.value || 2; CL.ptIni = $('#clPtIni')?.value || ''; CL.ptMsg = ''; if (x.id === 'clPtEq') entDibuja(); });
  on('#clPtCrea', () => { const para = $('#clPtEq')?.value, asp = $('#clPtAsp')?.value, ini = $('#clPtIni')?.value, sem = +$('#clPtSem')?.value, sport = clOpSport(para);
    if (!para || !ini || !CL_PT_SEQ[sem] || !clAspDe(CL_ASP[sport] ? sport : 'general', asp)) { CL.ptMsg = 'Elige el equipo, el aspecto y la fecha de inicio.'; return entDibuja(); }
    const L = clPts(); L.unshift({ id: uid(), u: Date.now(), para, sport: CL_ASP[sport] ? sport : 'general', asp, sem, n: +$('#clPtN')?.value || 2, ini }); clPtsSet(L.slice(0, 12));
    CL.ptMsg = ''; CL.ptIni = ''; if (typeof sonido === 'function') sonido('ok'); entDibuja(); $('.clPtP')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  c.querySelectorAll('[data-ptw]').forEach(x => x.onclick = () => { const [id, i] = x.dataset.ptw.split(':'), P = clPts().find(p => p.id === id); if (!P || !clPtArma(P, +i)) return;
    entDibuja(); $('.clVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  c.querySelectorAll('[data-ptdel]').forEach(x => x.onclick = async () => { if (!await pregunta(T('¿Borrar este plan técnico?'))) return; clPtsSet(clPts().filter(p => p.id !== x.dataset.ptdel)); entDibuja(); });
  on('#clDar', () => clDar(CL.r));
  // editar la clase
  const R = CL.r, recalc = () => { R.edit = true; clResumen(R); entDibuja(); };
  on('#clEd', () => { CL.ed = !CL.ed; CL.msg = ''; if (R) { R.edit = true; clResumen(R); } entDibuja(); });
  c.querySelectorAll('.clEd [data-k]').forEach(x => x.onchange = () => { const d = x.closest('.clEd'); clEdCambia(R, +d.dataset.b, +d.dataset.f, x.dataset.k, x.value); recalc(); });
  c.querySelectorAll('.clEd [data-cmov]').forEach(x => x.onclick = () => { const d = x.closest('.clEd'), F = R.B[+d.dataset.b].f, i = +d.dataset.f, j = i + +x.dataset.cmov;
    if (j < 0 || j >= F.length) return; [F[i], F[j]] = [F[j], F[i]]; recalc(); });
  c.querySelectorAll('.clEd [data-cdel]').forEach(x => x.onclick = () => { const d = x.closest('.clEd'); R.B[+d.dataset.b].f.splice(+d.dataset.f, 1); recalc(); });
  c.querySelectorAll('[data-cadd]').forEach(x => x.onchange = () => { if (!x.value) return; const b = R.B[+x.dataset.cadd]; b.f.push(clEdNuevo(x.value, b.k)); recalc(); });
  // mis clases
  on('#clGuardaMis', async () => { if (!R) return; let n = R.mn;
    if (!R.mid) { n = await pedir(T('Nombre de la clase'), `${T(CL_OBJ[R.o.obj][0])} · ${T(SPORTS[R.o.sport]?.n || '')}`); if (n == null) return; n = n.trim().slice(0, 50) || T(CL_OBJ[R.o.obj][0]); }
    const nueva = !R.mid; clGuarda(R, n); CL.msg = nueva ? (db.team ? `Guardada en Mis clases como «${n}». También llega a tus otros teléfonos y a tu cuenta.` : `Guardada en Mis clases como «${n}». Queda en este teléfono; con tu cuenta o la sincronización activada también se guarda en internet.`) : 'Cambios guardados en Mis clases.';
    if (typeof sonido === 'function') sonido('ok'); entDibuja(); });
  c.querySelectorAll('[data-clabre]').forEach(x => x.onclick = () => { const r = clAbre(x.dataset.clabre); if (!r) return alert('Esta clase guardada está dañada y no se puede abrir.'); CL.r = r; CL.ed = false; CL.msg = ''; entDibuja(); $('.clVista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  c.querySelectorAll('[data-clborra]').forEach(x => x.onclick = async () => { const L = clMis(), k = L.find(z => z.id === x.dataset.clborra); if (!k) return;
    if (!await pregunta(T('¿Borrar «{}» de Mis clases?').replace('{}', () => k.n))) return; cfgBorra('mis', k.id); clMisSet(L.filter(z => z.id !== k.id)); if (CL.r?.mid === k.id) { delete CL.r.mid; delete CL.r.mn; } entDibuja(); });
  on('#clComp', async () => { const t = clTexto(CL.r); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); CL.msg = 'Clase copiada: pégala donde quieras.'; entDibuja(); } } catch {} });
  on('#clPlanif', async () => {
    const R = CL.r, d = $('#clFecha').value, para = $('#clParaP')?.value || 'a:' + athlete()?.id, A = entObjetivo(para), u = Date.now(); if (!d || !A.length) return;
    const jv = clSinAdulto(R.o.cat || R.o.edad, A);
    if (jv.length) return aviso(`Esta clase es de categoría adulta y ${jv.length === 1 ? jv[0].name + ' es menor de 18 años o no tiene fecha de nacimiento' : jv.length + ' de esos deportistas son menores de 18 años o no tienen fecha de nacimiento'}. Ármala otra vez eligiendo a quién va: saldrá con los cuidados de menores.`);
    const ya = A.filter(a => db.plans.some(p => p.id === planId(d, a.id))).length;
    if (ya && !await pregunta(`${ya} ${ya === 1 ? 'atleta ya tiene' : 'atletas ya tienen'} algo ese día en el Planificador semanal. ¿Reemplazarlo por esta clase?`)) return;
    // la clase completa viaja con el plan (sin los datos de cada atleta): el atleta la ve igual en su app
    const cr = clEsC() ? JSON.parse(JSON.stringify({ ...R, o: { ...R.o, a: undefined }, D: undefined, auto: undefined, mid: undefined, edit: undefined })) : null, crOk = cr && JSON.stringify(cr).length <= 60000;
    A.forEach(a => { const id = planId(d, a.id), i = db.plans.findIndex(x => x.id === id), old = i >= 0 ? db.plans[i] : null;
      const p = { id, u, athlete: a.id, date: new Date(d + 'T12:00').toISOString(), type: CL_OBJ[R.o.obj][1], min: R.dur, rpe: R.rpe, ...(old?.f ? { f: old.f } : {}), ...(old?.ds ? { ds: 1 } : {}), ...(old?.cd != null ? { cd: old.cd } : {}), ...(crOk ? { cr, cn: (R.mn || CL_OBJ[R.o.obj][0]).slice(0, 60) } : {}) };
      if (i >= 0) db.plans[i] = p; else db.plans.push(p); db.deleted = db.deleted.filter(x => x.id !== id); });
    persist(); refresh(); CL.msg = `Lista en el Planificador semanal para ${A.length === 1 ? A[0].name : A.length + ' atletas'}: ${CL_OBJ[R.o.obj][1]}, ${R.dur} min, RPE ${R.rpe}.${crOk ? ' Los atletas unidos a tu equipo la ven completa en su app.' : ''}`;
    if (typeof sonido === 'function') sonido('sesion'); entDibuja();
  });
}
// otra variante: cambia ejercicios por otros equivalentes y el orden de las tareas técnicas
const CL_ALT = { 'Saltos al cajón': 'Salto horizontal', 'Salto horizontal': 'Saltos al cajón', 'Saltos de vallas bajas': 'Saltos laterales a una pierna', 'Saltos laterales a una pierna': 'Saltos de vallas bajas',
  'Sentadilla goblet': 'Zancada hacia atrás', 'Zancada hacia atrás': 'Sentadilla goblet', 'Dominadas': 'Remo invertido', 'Remo con mancuerna': 'Remo invertido', 'Trote suave': 'Juego de persecución', 'Juego de persecución': 'Trote suave' };
const CL_ALT_CARGA = { 'Remo invertido': 'Peso corporal' };
function clVaria(R) {
  R.B.forEach(b => { if (b.k === 'tec' && b.f.length > 1) b.f.push(b.f.shift());
    b.f.forEach(f => { const x = CL_ALT[f.ex]; if (x && !(R.o.ind && x === 'Juego de persecución')) { f.ex = x; if (CL_ALT_CARGA[x]) f.carga = CL_ALT_CARGA[x]; } }); });
}

// ---------- voz durante la clase: anuncia cada ejercicio, las series, los descansos y la cuenta atrás ----------
const CL_VOZ = 'saltolab_clvoz';
const clVozOn = () => localStorage.getItem(CL_VOZ) !== '0';
function clHabla(t, corta = true) {
  if (!clVozOn() || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
  try { if (corta) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = document.documentElement.lang || 'es'; u.rate = 1.05; speechSynthesis.speak(u); } catch {}
}
const clTr = s => typeof T === 'function' ? T(s) : s, clPon = (k, ...v) => v.reduce((t, x) => t.replace('{}', () => x), clTr(k));
// tiempo dicho en voz: "1 minuto y 30 segundos"
function clTv(s) { const m = Math.floor(s / 60), r = Math.round(s % 60);
  if (!m) return clPon(r === 1 ? '{} segundo' : '{} segundos', r);
  return r ? clPon(m === 1 ? '1 minuto y {} segundos' : '{} minutos y {} segundos', ...(m === 1 ? [r] : [m, r])) : clPon(m === 1 ? '{} minuto' : '{} minutos', m); }
// el volumen dicho en voz: "3 × 10" → "3 series de 10"
function clRepV(rep) { const x = clTr(rep).replace(/(\d+) min\b/g, (_, n) => clPon(n === '1' ? '{} minuto' : '{} minutos', n)).replace(/(\d+) s\b/g, (_, n) => clPon('{} segundos', n)).replace(/(\d+) m\b/g, (_, n) => clPon('{} metros', n));
  const m = /^(\d+) × (.+)$/.exec(x); return m ? clPon('{} series de {}', m[1], m[2]) : x; }
function clDiPaso(r) {
  const p = r.P[r.i]; if (!p) return clHabla(clTr('Clase terminada. ¡Buen trabajo!'));
  const f = p.f; clHabla(p.s > 1 ? clPon('Serie {} de {}. {}', p.s, p.de, clTr(f.ex)) : `${clTr(f.ex)}. ${clRepV(f.rep)}`);
}

// ---------- dar la clase: paso a paso con cronómetro de trabajo y de descanso ----------
function clDar(R) {
  const P = [];
  R.B.forEach(b => b.f.forEach(f => {
    const series = f.cont ? 1 : f.s;
    for (let s = 1; s <= series; s++) P.push({ f, b: b.n, s, de: series, trab: f.cont || f.w >= 10 ? f.set : 0, desc: s < series ? f.d || 0 : 0 });
  }));
  CL.run = { P, i: 0, t0: Date.now(), fin: 0, modo: '', dur: 0, uc: 99 };
  clDibRun(); if (!$('#lvDlg').open) $('#lvDlg').showModal(); clDiPaso(CL.run);
  clearInterval(CL.iv); CL.iv = setInterval(() => {
    const r = CL.run; if (!r || !$('#lvDlg').open) return clearInterval(CL.iv);
    const k = $('#clClk'); if (k) k.textContent = mmss((Date.now() - r.t0) / 1000);
    const cd = $('#clCd'); if (cd && r.fin) { const left = (r.fin - Date.now()) / 1000; cd.textContent = mmss(Math.max(0, left));
      const seg = Math.ceil(left);   // cuenta atrás en voz: "10 segundos" y 3, 2, 1
      if (seg < r.uc && seg > 0) { r.uc = seg; if (seg === 10 && r.dur > 15) clHabla(clTr('10 segundos')); else if (seg <= 3) clHabla(String(seg)); }
      if (left <= 0) { const era = r.modo; r.fin = 0; r.modo = ''; r.uc = 99; navigator.vibrate?.([300, 100, 300]); if (typeof sonido === 'function') sonido('ok');
        if (era === 'desc') { r.i++; clDiPaso(r); } else clHabla(clTr('Tiempo')); clDibRun(); } }
  }, 400);
}
// asistencia del día desde la clase: se suma al registro del día (el mismo de la pantalla Asistencia) sin borrar a los de otros grupos
function clAsiste(todos, vinieron, dia) {
  const day = dia || dayKey(Date.now()), id = 'att' + day.replaceAll('-', ''), old = db.atts.find(x => x.id === id);
  const all = [...new Set([...(old?.all || []), ...todos])], ids = [...new Set([...(old?.ids || []).filter(x => !todos.includes(x)), ...vinieron])];
  const rec = { id, u: Date.now(), athlete: 'equipo', date: old?.date || new Date(day + 'T12:00').toISOString(), ids, all };
  if (old) db.atts[db.atts.indexOf(old)] = rec; else db.atts.push(rec);
  db.deleted = db.deleted.filter(x => x.id !== id);
  return rec;
}
function clDibRun() {
  const r = CL.run, R = CL.r; if (!r) return;
  if (r.i >= r.P.length) {
    const ops = n => [...Array(11).keys()].map(i => `<option${i === n ? ' selected' : ''}>${i}</option>`).join('');
    $('#lvBody').innerHTML = `<p class="mut" style="margin:0">Clase · <b id="clClk">${mmss((Date.now() - r.t0) / 1000)}</b></p><h2 style="margin:8px 0">¡Clase terminada!</h2>`
      + `<label>RPE de la sesión (0 = reposo, 10 = máximo) <select id="clRpe">${ops(R.rpe)}</select></label>`
      + `<label>Guardar para<select id="clSavePara">${clParaDe(R).map(([k, n]) => `<option value="${k}"${k === R.o.para ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`
      + `<div id="clJugs"></div>`
      + `<div class="row"><button id="clSave" class="mark set" style="flex:1">Guardar la sesión</button></div><div class="row"><button id="clCerrar" style="flex:1">Cerrar sin guardar</button></div>`;
    // esfuerzo de cada jugador: quién vino y su RPE (por defecto el de la sesión); cada uno guarda su propia carga
    const jug = () => {
      const A = entObjetivo($('#clSavePara').value), g = +$('#clRpe').value;
      $('#clJugs').innerHTML = A.length < 2 ? '' : `<p class="mut" style="margin:6px 0 2px">Marca quién vino y cuánto le costó a cada uno: así cada deportista guarda su carga real y la asistencia del día.</p>`
        + `<div class="clJug">${A.map(a => `<label class="clJugF"><input type="checkbox" data-cv="${esc(a.id)}" checked><span>${esc(a.name)}</span><select data-cr="${esc(a.id)}" aria-label="RPE">${ops(g)}</select></label>`).join('')}</div>`
        + `<p class="mut" id="clJugN" style="margin:2px 0 6px"></p>`;
      const cuenta = () => { const n = [...$$('[data-cv]')].filter(x => x.checked).length; const t = $('#clJugN'); if (t) t.textContent = clPon('Vinieron {} de {}', n, A.length); };
      $$('[data-cv]').forEach(x => x.onchange = () => { const sel = $(`[data-cr="${x.dataset.cv}"]`); if (sel) sel.disabled = !x.checked; cuenta(); });
      $$('[data-cr]').forEach(x => x.onchange = () => x.dataset.toc = '1');
      cuenta();
    };
    $('#clSavePara').onchange = jug;
    $('#clRpe').onchange = () => { const g = $('#clRpe').value; $$('[data-cr]').forEach(x => { if (!x.dataset.toc) x.value = g; }); };
    jug();
    $('#clSave').onclick = () => { const min = Math.max(1, Math.round((Date.now() - r.t0) / 6e4)), rpe = +$('#clRpe').value, A = entObjetivo($('#clSavePara').value);
      const vino = a => { const c = $(`[data-cv="${a.id}"]`); return !c || c.checked; }, su = a => { const x = $(`[data-cr="${a.id}"]`); return x ? +x.value : rpe; };
      const V = A.filter(vino), now = new Date().toISOString();
      V.forEach(a => { const q = su(a); db.sessions.push({ id: uid(), u: Date.now(), athlete: a.id, date: now, min, rpe: q, load: min * q, type: CL_OBJ[R.o.obj][1] }); });
      if (A.length > 1) clAsiste(A.map(a => a.id), V.map(a => a.id));
      clearInterval(CL.iv); CL.run = null; persist(); $('#lvDlg').close(); refresh(); if (typeof sonido === 'function') sonido('sesion');
      const ua = V.length ? Math.round(V.reduce((x, a) => x + min * su(a), 0) / V.length) : 0;
      alert(A.length === 1 ? `Sesión guardada para ${A[0].name}: ${min} min · RPE ${rpe} · carga ${min * rpe} UA.`
        : `Sesión guardada: vinieron ${V.length} de ${A.length} · ${min} min · carga media ${ua} UA.`); };
    $('#clCerrar').onclick = () => { clearInterval(CL.iv); CL.run = null; $('#lvDlg').close(); };
    return;
  }
  const p = r.P[r.i], f = p.f, sig = r.P[r.i + 1];
  const enDesc = r.modo === 'desc';
  const tab = !enDesc && R.eq?.length && clEqUsa(f, R) ? `<p class="mut" style="margin:0">Para cada deportista</p>${clEqTabla(f, R)}` : '';
  $('#lvBody').innerHTML = `<div class="clRunT"><p class="mut" style="margin:0">Clase · ${esc(p.b)} · <b id="clClk">${mmss((Date.now() - r.t0) / 1000)}</b></p>`
    + `<button id="clVoz" class="clVozB" aria-pressed="${clVozOn()}">${entIco(clVozOn() ? 'mic' : 'prohibido')}${clVozOn() ? 'Voz: sí' : 'Voz: no'}</button></div>`
    + `<p class="mut" style="margin:8px 0 0">Paso ${r.i + 1} de ${r.P.length}${p.de > 1 ? ` · serie ${p.s} de ${p.de}` : ''}</p>`
    + `<h2 style="margin:2px 0 6px">${esc(enDesc ? 'Descanso' : f.ex)}</h2>`
    + (enDesc ? (sig ? clFoto(sig.f, R.o.sport, 'ejSig') : '') : clFoto(f, R.o.sport))
    + (enDesc ? `<p class="clGrande"><b id="clCd"></b></p><p>Siguiente: <b>${esc(sig ? sig.f.ex : '')}</b>${sig && sig.de > 1 ? ` · serie ${sig.s} de ${sig.de}` : ''}</p><p class="mut">${esc(f.dw || '')}</p>`
      : `<p><b>${esc(f.rep)}</b> · ${esc(f.int)}</p><p>${esc(f.desc || clDesc(f.ex))}</p><p class="mut">${esc(f.carga)} · ${esc(CL_VIAS[clDomina(f.e)][0])}</p>` + tab
        + (r.modo === 'trab' ? `<p class="clGrande"><b id="clCd"></b></p>` : ''))
    + `<div class="row">${!enDesc && p.trab && r.modo !== 'trab' ? `<button id="clTrab" class="mark set" style="flex:1">Empezar ${clT(p.trab)}</button>` : ''}`
    + `${!enDesc ? `<button id="clHecho" style="flex:1"${p.trab && r.modo !== 'trab' ? '' : ' class="mark set"'}>${p.desc ? `Serie hecha: descansar ${clT(p.desc)}` : r.i + 1 < r.P.length ? 'Hecho: siguiente' : 'Terminar'}</button>` : `<button id="clSaltar" style="flex:1">Saltar el descanso</button>`}</div>`
    + `<div class="row"><button id="clAtras" style="flex:1"${r.i ? '' : ' disabled'}>Paso anterior</button></div>`;
  $('#clVoz')?.addEventListener('click', () => { const on = !clVozOn(); localStorage.setItem(CL_VOZ, on ? '1' : '0'); if (!on) try { speechSynthesis.cancel(); } catch {} clDibRun(); if (on) clHabla(clTr('Voz activada')); });
  $('#clTrab')?.addEventListener('click', () => { r.modo = 'trab'; r.dur = p.trab; r.uc = 99; r.fin = Date.now() + p.trab * 1000; clHabla(clTr('A trabajar')); clDibRun(); });
  $('#clHecho')?.addEventListener('click', () => { r.uc = 99; if (p.desc) { r.modo = 'desc'; r.dur = p.desc; r.fin = Date.now() + p.desc * 1000; const sg = r.P[r.i + 1];
      clHabla(clPon('Descanso de {}. Siguiente: {}', clTv(p.desc), sg ? (sg.f === p.f ? clPon('serie {} de {}', sg.s, sg.de) : clTr(sg.f.ex)) : clTr('terminar'))); }
    else { r.modo = ''; r.fin = 0; r.i++; clDiPaso(r); } clDibRun(); });
  $('#clSaltar')?.addEventListener('click', () => { r.modo = ''; r.fin = 0; r.uc = 99; r.i++; clDiPaso(r); clDibRun(); });
  $('#clAtras')?.addEventListener('click', () => { r.modo = ''; r.fin = 0; r.uc = 99; r.i = Math.max(0, r.i - 1); clDiPaso(r); clDibRun(); });
}

// ---------- dibujo de cada ejercicio sin foto: el campo del deporte con conos, jugadores y flechas ----------
const CL_SUP = { futbol: 'campo', rugby: 'campo', ultimate: 'campo', beisbol: 'campo', general: 'campo', futsal: 'pista', balonmano: 'pista', baloncesto: 'pista', voleibol: 'red', raqueta: 'red',
  velocidad: 'atle', saltos: 'atle', lanzamiento: 'atle', fondo: 'atle', triatlon: 'atle', ciclismo: 'atle', natacion: 'agua', combate: 'tapiz', gimnasia: 'tapiz', pesas: 'tapiz' };
const CL_META = { futbol: 'gol', futsal: 'gol', balonmano: 'gol', baloncesto: 'aro', rugby: 'linea', ultimate: 'linea' };
let clDibN = 0;
function clDib(f, sport, cl = '') {
  if (!f || f.b === 'cal2') return '';
  const sp = CL_SUP[sport] ? sport : 'general', meta = CL_META[sp] || '', id = 'cd' + (++clDibN);
  const t = `${f.ex} ${f.desc || ''}`.toLowerCase(), nm = f.ex.toLowerCase(), q = re => re.test(nm), qt = re => re.test(t);
  const sup = q(/técnica de nado|brazada/) ? 'agua' : q(/técnica de ejercicios básicos|bisagra|técnica con barra/) ? 'tapiz' : CL_SUP[sp];
  const W = 320, H = 190, P = [], fondo = [];
  const col = { A: '#ff7a1a', B: '#2457c5', C: '#f5c518' };
  // sesión individual: solo el deportista, sin compañeros ni rivales
  const solo = !!f.solo, soloD = solo && !!CL_SOLO[sp] && (f.b === 'tec' || !!f.desc);
  const jug = (x, y, e = 'A') => { if (solo && e !== 'A') return; P.push(`<circle cx="${x}" cy="${y}" r="8" fill="${col[e]}" stroke="#fff" stroke-width="2"/>`); };
  const cono = (x, y) => P.push(`<path d="M${x} ${y - 6}L${x + 5} ${y + 4}H${x - 5}Z" fill="#ffb020" stroke="#7a4b00" stroke-width=".8"/>`);
  const balon = (x, y) => P.push(`<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#222" stroke-width="1"/>`);
  const fl = (d, pase) => P.push(`<path d="${d}" fill="none" stroke="${pase ? '#fff7c2' : '#fff'}" stroke-width="2.2"${pase ? ' stroke-dasharray="6 5"' : ''} marker-end="url(#${id}m)"/>`);
  const rec = (x1, y1, x2, y2, pase) => fl(`M${x1} ${y1}L${x2} ${y2}`, pase), cur = (x1, y1, cx, cy, x2, y2, pase) => fl(`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, pase);
  const L = 'stroke="rgba(255,255,255,.75)" stroke-width="2" fill="none"';
  // superficie
  if (sup === 'campo') fondo.push(`<rect width="${W}" height="${H}" rx="12" fill="#2f7d46"/><rect x="10" y="10" width="300" height="170" ${L}/><path d="M160 10V180" ${L}/><circle cx="160" cy="95" r="22" ${L}/>`);
  else if (sup === 'pista') fondo.push(`<rect width="${W}" height="${H}" rx="12" fill="#c58a4e"/><rect x="10" y="10" width="300" height="170" ${L}/><path d="M160 10V180" ${L}/><circle cx="160" cy="95" r="18" ${L}/>`
    + (sp === 'baloncesto' ? `<path d="M310 65H262V125H310M262 95A22 22 0 0 0 262 95" ${L}/><path d="M310 25A80 70 0 0 0 310 165" ${L}/>` : `<path d="M310 50A48 45 0 0 0 310 140" ${L}/>`));
  else if (sup === 'red') fondo.push(`<rect width="${W}" height="${H}" rx="12" fill="${sp === 'raqueta' ? '#3d7f63' : '#2f6db3'}"/><rect x="20" y="20" width="280" height="150" ${L}/><path d="M160 12V178" stroke="#fff" stroke-width="4"/><circle cx="160" cy="12" r="3" fill="#fff"/><circle cx="160" cy="178" r="3" fill="#fff"/>`);
  else if (sup === 'atle') fondo.push(`<rect width="${W}" height="${H}" rx="12" fill="#b5452f"/>${[40, 75, 110, 145].map(y => `<path d="M0 ${y}H${W}" stroke="rgba(255,255,255,.7)" stroke-width="1.5"/>`).join('')}<path d="M40 5V185" stroke="#fff" stroke-width="3"/>`);
  else if (sup === 'agua') fondo.push(`<rect width="${W}" height="${H}" rx="12" fill="#3a8fc9"/>${[40, 75, 110, 145].map(y => `<path d="M0 ${y}H${W}" stroke="#fff" stroke-width="2" stroke-dasharray="8 6"/>`).join('')}<path d="M8 5V185" stroke="#e8eef3" stroke-width="10"/>`);
  else fondo.push(`<rect width="${W}" height="${H}" rx="12" fill="#2f5d8a"/><rect x="40" y="15" width="240" height="160" rx="6" fill="#d24b4b" opacity=".85"/><rect x="60" y="30" width="200" height="130" rx="4" fill="#3c6fa6"/>`);
  const gol = (x, lado) => fondo.push(meta === 'aro' ? `<path d="M${x + 6 * lado} 80V110" stroke="#fff" stroke-width="3"/><circle cx="${x}" cy="95" r="6" fill="none" stroke="#ff6a00" stroke-width="2.5"/>`
    : meta === 'linea' ? `<path d="M${x} 10V180" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/>` : `<rect x="${lado > 0 ? x : x - 8}" y="75" width="8" height="40" fill="none" stroke="#fff" stroke-width="3"/>`);
  const NUM = /(\d+) contra (\d+)/.exec(nm), red = sup === 'red';
  let hecho = true;
  if (soloD && !q(/escalera/)) {
    if (q(/pared|frontón/)) { fondo.push(`<rect x="292" y="20" width="18" height="150" rx="3" fill="#8c8f96" stroke="#fff" stroke-width="2"/>`); jug(110, 95); balon(122, 88); rec(124, 86, 284, 70, true); cur(284, 112, 200, 140, 126, 104, true); }
    else if (q(/saco|placaje|ruck|goma/)) { P.push(`<rect x="200" y="60" width="26" height="70" rx="10" fill="#c9a46a" stroke="#fff" stroke-width="2"/>`); jug(120, 95); rec(130, 95, 192, 95); }
    else if (q(/sombra|guardia|esquiva|combinaciones|caídas|técnica de ejercicios/)) { jug(160, 95); cur(150, 85, 110, 60, 125, 120); cur(170, 105, 210, 130, 195, 70); }
    else if (q(/rebote|elevados|alto|aéreo|toques sin|autopases|autolanz|antebrazos en movimiento|saltos de bloqueo|bloqueo|aproximación/)) {
      if (meta === 'aro') gol(296, 1); jug(150, 125); balon(150, 62); cur(150, 116, 118, 40, 148, 66, true); if (q(/bloqueo|aproximación|saltos/)) rec(170, 130, 170, 80); }
    else if (q(/tiro|remate|lanzamiento|diana|patada|saque|zonas|palos|entrada|bateo|lanzar/)) {
      const dn = q(/diana|zonas|lanzar a/) || !meta;
      if (meta && !dn) gol(meta === 'aro' ? 296 : 310, 1);
      else [[262, 60], [262, 130]].forEach(([x, y]) => P.push(`<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="4" fill="#ff5f7e"/>`));
      jug(110, 95); balon(122, 100); rec(126, 95, dn ? 248 : meta === 'aro' ? 288 : 300, dn ? 66 : 95, true); }
    else if (q(/conos|conducción|bote|desplaz|cambio|frenar|subida|corte|fintas|regate|estrella|paso|carrera|ida y vuelta|arrancada|contraataque|habilidad|obstáculos|robo|giro|circuito|salida/)) {
      [80, 120, 160, 200, 240].forEach((x, i) => cono(x, i % 2 ? 115 : 75)); jug(40, 95); fl('M48 95C65 60 95 60 100 95S135 130 140 95 175 60 180 95 215 130 220 95 255 60 270 80');
      if (q(/conducción|bote|balón|regate|fintas|contraataque/)) balon(52, 104); }
    else { jug(130, 95); balon(142, 88); cur(140, 84, 170, 40, 200, 90, true); cono(220, 60); cono(220, 130); }
  } else if (sp === 'beisbol') {
    fondo.push(`<path d="M160 170L240 95L160 20L80 95Z" fill="#b9874f" stroke="#fff" stroke-width="2"/><path d="M160 170L300 30M160 170L20 30" stroke="rgba(255,255,255,.75)" stroke-width="2"/>${[[240, 95], [160, 20], [80, 95]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#fff" transform="rotate(45 ${x} ${y})"/>`).join('')}<circle cx="160" cy="105" r="9" fill="#c99a62"/>`);
    if (q(/bateo/)) { jug(150, 172); jug(160, 103, 'B'); rec(160, 112, 158, 160, true); cur(162, 160, 230, 120, 270, 45, true); if (q(/zonas/)) [[250, 40], [70, 40]].forEach(([x, y]) => cono(x, y)); }
    else if (q(/lanza|mecánica/)) { jug(160, 103); jug(160, 178, 'B'); rec(160, 112, 160, 166, true); if (q(/zonas/)) [[150, 170], [170, 170]].forEach(([x, y]) => cono(x, y)); }
    else if (q(/elevados/)) { jug(230, 45); cur(160, 165, 260, -10, 232, 38, true); }
    else if (q(/doble play/)) { jug(200, 55); jug(165, 28); jug(232, 95, 'B'); rec(193, 52, 170, 33, true); rec(170, 32, 228, 88, true); }
    else { jug(240, 95); rec(232, 88, 170, 28); jug(160, 103, 'B'); }
  } else if (sp === 'lanzamiento' && sup === 'atle') {
    fondo.length = 0; fondo.push(`<rect width="${W}" height="${H}" rx="12" fill="#2f7d46"/><path d="M40 95L310 20M40 95L310 170" stroke="#fff" stroke-width="2"/><circle cx="40" cy="95" r="14" fill="#9a9a9a" stroke="#fff" stroke-width="2"/>${[140, 200, 260].map(x => `<path d="M${x} ${95 - (x - 40) * .28}Q${x + 12} 95 ${x} ${95 + (x - 40) * .28}" stroke="rgba(255,255,255,.6)" fill="none"/>`).join('')}`);
    jug(40, 95); balon(52, 88); cur(52, 86, 140, -10, 230, 95, true); [140, 200, 260].forEach(x => cono(x, 95));
  } else if (sup === 'agua') {
    if (q(/viraje/)) { cur(120, 57, 2, 57, 120, 92); jug(130, 57); }
    else if (q(/salida/)) { if (solo) { rec(20, 92, 200, 92); jug(18, 92); } else { rec(20, 57, 200, 57); jug(18, 57); rec(20, 127, 200, 127); jug(18, 127); } }
    else if (solo) { rec(30, 92, 290, 92); jug(60, 92); }
    else { rec(30, 57, 290, 57); jug(60, 57); rec(290, 92, 30, 92); jug(250, 92, 'B'); rec(30, 127, 290, 127); jug(110, 127); }
  } else if (sup === 'tapiz') {
    if (sp === 'combate') { jug(130, 95); jug(190, 95, 'B'); cur(138, 90, 160, 70, 180, 88); cur(182, 102, 160, 120, 140, 100, true); }
    else if (sp === 'gimnasia') { jug(90, 130); cur(98, 124, 160, 30, 225, 124); jug(230, 130, 'B'); }
    else { P.push(`<path d="M110 95H210" stroke="#ddd" stroke-width="5"/><rect x="100" y="78" width="10" height="34" rx="2" fill="#333"/><rect x="210" y="78" width="10" height="34" rx="2" fill="#333"/>`); jug(160, 122); rec(240, 135, 240, 80); }
  } else if (NUM || q(/rondo|posesión|partido|juego de (10 )?pases|juego de ruck|juego de bloqueo|rugby de toque|juego en equipo|balón tiro|presión alta|presión tras/) || (meta && q(/defensa|defensiv|marcaje|repliegue|robar|recuperar|despeje|contraataque|carriles|cortar|corte/))) {
    const at = !NUM && !q(/rondo|posesión|partido|juego|rugby de toque|presión/), a = NUM ? +NUM[1] : q(/rondo 5/) ? 5 : at ? 3 : 4, b = NUM ? +NUM[2] : q(/rondo/) ? 2 : at ? 2 : 4, nA = Math.min(a, 6), nB = Math.min(b, 6);
    if (q(/rondo/)) {
      for (let i = 0; i < nA; i++) { const g = i / nA * 2 * Math.PI; jug(Math.round(160 + 62 * Math.cos(g)), Math.round(95 + 62 * Math.sin(g))); }
      for (let i = 0; i < nB; i++) jug(150 + i * 20 - (nB - 1) * 0, 95 + (i % 2 ? 12 : -12), 'B');
      cur(222, 95, 200, 140, 175, 150, true); cur(160, 157, 110, 150, 108, 125, true); balon(214, 108);
      for (let i = 0; i < 4; i++) { const g = (i + .5) / 4 * 2 * Math.PI; cono(Math.round(160 + 82 * Math.cos(g)), Math.round(95 + 82 * Math.sin(g))); }
    } else if (!q(/partido|juego|posesión|rugby de toque|presión|rondo/) && meta) {
      // ataque contra defensa hacia la meta
      gol(310, 1);
      const yA = i => 95 + (i - (nA - 1) / 2) * 36, yB = i => 95 + (i - (nB - 1) / 2) * 34;
      for (let i = 0; i < nA; i++) { jug(110, yA(i)); rec(118, yA(i), 190, yA(i) + (95 - yA(i)) * .4); }
      for (let i = 0; i < nB; i++) jug(235, yB(i), 'B');
      balon(124, yA(0) + 8); if (nA > 1) rec(115, yA(0) + 8, 115, yA(1) - 8, true);
    } else {
      // partido: dos equipos y metas en los dos lados
      if (meta === 'gol' || meta === 'aro') { gol(meta === 'aro' ? 296 : 310, 1); gol(meta === 'aro' ? 24 : 10, -1); }
      else if (meta === 'linea') { gol(14, -1); gol(306, 1); }
      else [[20, 40], [20, 150], [300, 40], [300, 150]].forEach(([x, y]) => cono(x, y));
      const y = (i, n) => 95 + (i - (n - 1) / 2) * Math.min(40, 140 / Math.max(1, n - 1 || 1));
      for (let i = 0; i < nA; i++) jug(i % 2 ? 125 : 85, Math.round(y(i, nA)));
      for (let i = 0; i < nB; i++) jug(i % 2 ? 195 : 235, Math.round(y(i, nB)), 'B');
      if (q(/comodín/)) { jug(160, 40, 'C'); if (q(/2 comodines/)) jug(160, 150, 'C'); }
      if (nA > 1) cur(93, Math.round(y(0, nA)), 110, 95, 125, Math.round(y(1, nA)) - 8, true);
      rec(133, Math.round(y(1, nA)), 175, Math.round(y(1, nA)) - 18); balon(98, Math.round(y(0, nA)) + 9);
    }
  } else if (red) {
    if (q(/saque|resto/)) { jug(28, 150); balon(36, 142); cur(36, 140, 150, -10, 250, 60, true); [235, 265].forEach(x => cono(x, 45)); jug(270, 110, 'B'); }
    else if (q(/bloqueo/)) { jug(178, 75, 'B'); jug(178, 110, 'B'); jug(120, 95); balon(140, 70); cur(126, 88, 150, 50, 170, 60, true); rec(186, 120, 186, 90); }
    else if (q(/colocación|toque de dedos/)) { jug(80, 140); jug(140, 95); jug(110, 50); cur(85, 132, 110, 80, 132, 98, true); cur(142, 88, 140, 40, 118, 48, true); balon(140, 80); }
    else if (q(/ataque|remate|aproximación/)) { jug(140, 60); jug(70, 120); rec(78, 114, 125, 75); cur(146, 55, 175, 40, 250, 120, true); balon(150, 52); jug(240, 100, 'B'); }
    else if (q(/recepción|defensa/)) { jug(260, 60, 'B'); cur(252, 60, 170, 10, 90, 110, true); jug(80, 118); jug(80, 70); rec(80, 78, 80, 108); }
    else { jug(70, 95); jug(250, 95, 'B'); cur(78, 92, 160, 20, 242, 92, true); cur(242, 100, 160, 170, 78, 100, true); balon(84, 92); }
  } else if (q(/escalera/)) {
    for (let i = 0; i < 7; i++) P.push(`<rect x="${70 + i * 26}" y="80" width="26" height="30" fill="none" stroke="#ffd34d" stroke-width="2.5"/>`);
    jug(50, 95); fl('M58 95C80 75 95 115 120 95S160 75 180 95 230 115 260 95');
  } else if (q(/slalom|conos|zigzag|puertas|fintas|regate|conducción|bote|cambios de mano|cambios de dirección|desplazamientos|estrella|circuito/)) {
    if (q(/puertas/)) { [[90, 60], [160, 120], [230, 60]].forEach(([x, y]) => { cono(x - 12, y); cono(x + 12, y); }); jug(40, 120); fl('M48 116C70 90 80 64 90 60S140 125 160 120 215 60 230 60 280 90 290 100'); }
    else if (q(/estrella/)) { cono(160, 95); [[160, 30], [225, 95], [160, 160], [95, 95]].forEach(([x, y]) => { cono(x, y); rec(160, 95, x + (x - 160) * -.15, y + (y - 95) * -.15); }); jug(160, 108); }
    else { [80, 120, 160, 200, 240].forEach((x, i) => cono(x, i % 2 ? 115 : 75)); jug(40, 95); fl('M48 95C65 60 95 60 100 95S135 130 140 95 175 60 180 95 215 130 220 95 255 60 270 80'); balon(52, 104);
      if (q(/regate|fintas|defensor|cambios de mano/)) jug(285, 95, 'B'); }
  } else if (q(/tiro|remate|finaliz|lanzamiento desde|lanzamiento en|centro|segundo palo|mecánica de tiro|tiros libres|blocaje|patada a seguir|patada de despeje/) && meta) {
    gol(meta === 'aro' ? 296 : 310, 1);
    if (q(/centro|segundo palo/)) { jug(240, 165); balon(248, 160); cur(244, 158, 300, 140, 262, 88, true); jug(200, 105); rec(208, 100, 255, 88); }
    else if (q(/pared/)) { jug(120, 120); jug(190, 60, 'B'); rec(126, 114, 182, 66, true); rec(128, 124, 200, 118); rec(190, 68, 205, 108, true); cur(210, 112, 260, 105, 300, 95, true); }
    else { [[120, 60], [100, 95], [120, 130]].forEach(([x, y]) => { jug(x, y); }); rec(128, 95, 200, 95); balon(210, 95); rec(216, 95, meta === 'aro' ? 288 : 302, 95, true); [180, 180].forEach((x, i) => cono(x, i ? 130 : 60)); }
  } else if (q(/pase|pases|pared|triángulo|rombo|cuadrado|lanzamientos por parejas|voleas|antebrazos|cabeceo|control|recepción|patada|placaje|ruck|presentación|lanzar con marcador|lanzamiento largo/)) {
    if (q(/triángulo/)) { const T3 = [[110, 140], [210, 140], [160, 50]]; T3.forEach(([x, y]) => jug(x, y)); rec(118, 136, 202, 136, true); rec(206, 132, 165, 58, true); rec(155, 58, 113, 132, true); balon(124, 132); }
    else if (q(/rombo|cuadrado/)) { const R4 = [[160, 30], [235, 95], [160, 160], [85, 95]]; R4.forEach(([x, y]) => { cono(x, y + 14); jug(x, y); }); rec(92, 90, 152, 36, true); rec(168, 36, 228, 90, true); rec(228, 100, 168, 154); balon(98, 86); }
    else if (q(/placaje/)) { jug(110, 95); jug(200, 95, 'B'); rec(118, 95, 190, 95); P.push(`<rect x="208" y="80" width="10" height="30" rx="3" fill="#eee"/>`); }
    else if (q(/ruck|presentación/)) { jug(150, 105); jug(170, 95, 'B'); jug(130, 90); jug(130, 120); rec(120, 140, 145, 112); balon(158, 120); }
    else if (q(/pared/)) { jug(80, 130); jug(170, 60, 'B'); rec(88, 126, 162, 66, true); rec(88, 136, 230, 130); rec(170, 68, 228, 122, true); balon(94, 126); }
    else { jug(80, 70); jug(240, 70); jug(80, 130); jug(240, 130); rec(90, 66, 230, 66, true); rec(230, 74, 90, 74, true); rec(90, 126, 230, 126, true); rec(230, 134, 90, 134, true); balon(100, 66); [160].forEach(x => { cono(x, 40); cono(x, 160); }); }
  } else if (q(/salida|sprint|aceleraci|cuesta|progresivo|ritmo|carrera|tirones|vallas|series|vueltas|zancadas|cadencia|pedaleo|subida|rodados|curvas|rueda|transición|trote|intervalos|relevos|reacción|persecución|batida|impulso|últimos pasos|pierna de ataque|salto completo|vuelo|foso|saltos a una pierna|montar|acoplada|orientación|arrancada de pie|final rápido|entrar y salir|trineo/)) {
    const y3 = solo ? [sup === 'atle' ? 92 : 95] : sup === 'atle' ? [57, 92, 127] : [60, 95, 130];
    if (sup !== 'atle') y3.forEach(y => { cono(40, y + 14); cono(280, y + 14); });
    if (q(/vallas|pierna de ataque/)) y3.forEach(y => [110, 170, 230].forEach(x => P.push(`<path d="M${x} ${y - 10}V${y + 10}" stroke="#fff" stroke-width="4"/>`)));
    if (q(/batida|impulso|últimos pasos|salto completo|vuelo|foso|saltos a una pierna/)) P.push(`<rect x="230" y="40" width="80" height="110" rx="6" fill="#e9d6a8" opacity=".9"/><path d="M222 40V150" stroke="#fff" stroke-width="4"/>`);
    y3.forEach((y, i) => { jug(50 + i * 8, y, i === 1 ? 'B' : 'A'); rec(62 + i * 8, y, q(/batida|impulso|últimos pasos|salto completo|vuelo|foso|saltos a una pierna/) ? 215 : 285, y); });
    if (q(/reacción/)) [60, 130].forEach(y => cono(160, y));
  } else hecho = false;
  if (!hecho && f.b !== 'tec') return '';
  if (!hecho) { jug(90, 95); jug(230, 95, 'B'); rec(100, 90, 220, 90, true); rec(220, 100, 100, 100, true); balon(104, 86); cono(160, 60); cono(160, 130); }
  const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(typeof T === 'function' ? T('Dibujo del ejercicio') : 'Dibujo del ejercicio')}"><defs><marker id="${id}m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>${fondo.join('')}${P.join('')}</svg>`;
  return `<figure class="clDib${cl ? ' ' + cl : ''}">${svg}<figcaption><span><i class="cdA"></i>${solo ? 'Tú' : 'Tu equipo'}</span>${/fill="#2457c5"/.test(svg) ? '<span><i class="cdB"></i>Rivales o compañeros</span>' : ''}<span><i class="cdL"></i>Carrera</span><span><i class="cdP"></i>Pase o balón</span></figcaption></figure>`;
}
const clFoto = (f, sport, cl = '') => ejFoto(f.ex, cl) || clDib(f, sport, cl);
// foto y figura animada juntas; si no hay ninguna de las dos, el dibujo de la tarea en el campo
const clMedia = (f, sport) => { const fo = ejFoto(f.ex), an = typeof ejAnim === 'function' ? ejAnim(f.ex) : '';
  return (fo || an ? `<div class="clMedia${fo && an ? ' dos' : ''}">${fo}${an}</div>` : clDib(f, sport)) + (typeof ejVideo === 'function' ? ejVideo(f.ex) : ''); };

// ---------- clases del macrociclo: la clase completa de cada sesión del plan, según su tipo, la fase y la semana del mesociclo ----------
const CL_NIV_ENT = { nuevo: 'ini', medio: 'ama', avanzado: 'comp' };
// categoría, nivel y material de las clases del plan (se guardan por macrociclo en este teléfono); grupo o individual según para quién es el plan
function clMacroP(G) {
  const para = G.o.para, q = entSt().clp?.[para] || {}, A = entObjetivo(para), ed = A.map(a => +a.age).filter(x => x > 0).sort((x, y) => x - y);
  const ind = !clEsC() || !!para?.startsWith('a:'), quien = ind ? (para?.startsWith('a:') ? para.slice(2) : athlete()?.id) : null;
  return { cat: CL_CAT[q.cat] ? q.cat : ed.length ? clCatDeEdad(ed[ed.length >> 1]) : 'adu', nivel: CL_NIV[q.nivel] ? q.nivel : CL_NIV_ENT[G.o.nivel] || 'ama',
    mat: CL_MAT[q.mat] ? q.mat : CL_MAT[clSt().o?.mat] ? clSt().o.mat : 'mancuernas', tipo: ind ? 'ind' : 'grupo', jug: ind ? 1 : Math.max(2, A.length || 12), quien };
}
// opciones de la clase de una sesión: objetivo según el tipo de sesión; un aspecto técnico por mesociclo que pasa de aprender el gesto a usarlo en el partido;
// técnica y físico juntos en días alternos; y una variante de ejercicios distinta cada día para que las clases no se repitan
function clMacroO(G, s, z, P) {
  if (!z || z.type === 'Partido' || z.type === 'Descanso') return null;
  const sp = G.o.sport, nino = clNino(P.cat), L = s.ses.filter(y => y.type !== 'Partido'), j = Math.max(0, L.indexOf(z));
  let obj = z.act ? 'activacion' : z.rec || z.type === 'Otro' ? 'prevencion' : CL_TIPO[z.type] || 'tecnica', nivel = P.nivel;
  if (obj === 'aerobica' && (z.rpe || 0) >= 8 && G.t === 'eq' && nivel !== 'ini' && !nino) obj = 'anaerobica';
  if (obj === 'aerobica' && (z.rpe || 0) <= 4) nivel = 'ini';   // rodaje suave: carrera continua
  const ASP = (CL_ASP[sp] || []).filter(x => clAspEj(sp, x.k, P.cat).length), asp = ASP.length ? ASP[(s.meso - 1) % ASP.length].k : '';
  const W = G.S.filter(x => x.meso === s.meso && !x.desc), k = W.indexOf(s);
  const etapa = !asp || s.f === 'X' || ['activacion', 'prevencion'].includes(obj) ? '' : s.desc ? 'evalua' : ['C', 'T'].includes(s.f) ? 'partido' : k <= 0 ? 'aprende' : k >= W.length - 1 ? 'partido' : 'presion';
  // periodización táctica: todo jugando, técnica y físico juntos siempre que se pueda
  const tac = (G.mod === 'tac' || G.mod === 'est') && G.t === 'eq', mod = asp && CL_INT[obj] && (tac ? !['activacion', 'prevencion'].includes(obj) && !nino : obj !== 'fuerza' && ['presion', 'partido'].includes(etapa) && (s.i + j) % 2 === 0) ? 'int' : 'sep';
  return { sport: sp, nivel, cat: P.cat, edad: P.cat, obj, min: Math.max(30, z.min || 60), jug: P.jug, mat: P.mat, para: G.o.para, asp, mod, etapa, tipo: P.tipo, quien: P.quien,
    fase: z.fz || s.f, desc: !!s.desc, v: (s.i + j) % 3, ...(tac ? { ens: G.mod === 'est' ? 'mixto' : 'global', pr: s.pr } : {}) };
}
// variante del día: ejercicios equivalentes u otro orden de las tareas técnicas
function clMacroVar(R, v) {
  if (v === 1) clVaria(R); else if (v === 2) R.B.forEach(b => { if (b.k === 'tec' && b.f.length > 1) b.f.unshift(b.f.pop()); });
  return R;
}
function clMacroWhy(G, s, z, o) {
  const why = [['plan', `Sesión del plan: ${z.type}, ${z.min} min, RPE ${z.rpe}/10.`], ['fase', `Fase del macrociclo: ${ENT_FASES[s.f].n}${s.desc ? ', semana de descarga' : ''}.`]];
  const md = typeof ENT_MOD === 'object' && G.mod && G.mod !== 'tra' && ENT_MOD[G.mod];
  if (md) why.push(['ciencia', `Modelo de planificación: ${md[0]} (${md[1]}).`]);
  if (s.bl && G.mod === 'ccs' && typeof ENT_CCS === 'object' && ENT_CCS[s.f]) why.push(['fase', `${ENT_CCS[s.f][0]}. ${ENT_CCS[s.f][2]}`]);
  else if (s.bl && ENT_BL[s.f]) why.push(['fase', `Bloque de ${ENT_BL[s.f][0].toLowerCase()}: ${ENT_BL[s.f][1]}`]);
  if (s.pd) why.push(['carga', s.pd === 'E' ? 'Semana específica del péndulo: más corta e intensa, parecida a competir.' : 'Semana general del péndulo: más volumen y esfuerzo moderado.']);
  if (s.cb && typeof ENT_MODF === 'object' && ENT_MODF.cam[s.f]) why.push(['fase', `Campana estructural ${s.cb}: ${ENT_MODF.cam[s.f].ori.toLowerCase()}.`]);
  if (G.mod === 'tsc') why.push(['carga', 'Altas cargas: la intensidad se mantiene alta y el volumen cambia poco.']);
  if (G.mod === 'inv' && typeof ENT_MODF === 'object' && ENT_MODF.inv[s.f]) why.push(['fase', `Periodización inversa: ${ENT_MODF.inv[s.f].que.toLowerCase()}.`]);
  if (G.mod === 'est' && typeof ENT_SIS === 'object' && ENT_SIS[z.type]) why.push(['nota', `Capacidad preferente del día: ${ENT_SIS[z.type].toLowerCase()}. Fuerza coadyuvante ${ENT_COAD[s.f].toLowerCase()}.`]);
  if (s.pr) why.push(['nota', `Momento del juego de este mesociclo: ${s.pr}. Las tareas y las preguntas giran alrededor de él.`]);
  if (z.fz && ENT_FZD[z.fz]) why.push(['carga', `Día de ${ENT_FZD[z.fz].toLowerCase()} dentro de la semana ondulante.`]);
  if (z.act) why.push(['plan', 'Mañana compite: activación corta con estímulos rápidos y nada de fatiga.']);
  else if (z.rec) why.push(['plan', 'Ayer compitió: hoy toca recuperar.']);
  const a = o.asp && clAspDe(o.sport, o.asp);
  if (a && o.etapa) why.push(['nota', `Aspecto técnico de este mesociclo: ${a.n}. ${CL_ETAPA[o.etapa].n}.`]);
  else if (a) why.push(['nota', `Aspecto técnico de este mesociclo: ${a.n}.`]);
  if (o.mod === 'int') why.push(['ciencia', 'Técnica y físico juntos en los mismos ejercicios.']);
  return why;
}
function clMacroClase(G, s, z, P = clMacroP(G)) {
  const o = clMacroO(G, s, z, P); if (!o) return null;
  const a = o.quien ? db.athletes.find(x => x.id === o.quien) : null;
  const R = clMacroVar(clGenera({ ...o, a, seed: 0 }), o.v);
  R.auto = { o, why: clMacroWhy(G, s, z, o) };
  // si la clase sale más o menos intensa que la sesión del plan, se dice (no se maquilla el RPE)
  if (z.rpe && R.rpe >= z.rpe + 2) R.avisos.push(`Esta clase sale más intensa (RPE ${R.rpe}/10) que la sesión del plan (RPE ${z.rpe}/10). Para respetar la carga de la semana, alarga las pausas o acorta las tareas más intensas.`);
  else if (z.rpe && R.rpe <= z.rpe - 2) R.avisos.push(`Esta clase sale más suave (RPE ${R.rpe}/10) que la sesión del plan (RPE ${z.rpe}/10). Puedes subir el ritmo de las tareas o acortar las pausas.`);
  if (o.tipo === 'grupo') R.eq = entObjetivo(o.para).map(x => x.id); else if (a) { R.quienN = clEsC() ? a.name : ''; R.o.quien = a.id; }
  return R;
}
// abrir la clase de una sesión en «Clase» para darla con cronómetro y voz, editarla o guardarla
function clMacroAbre(G, s, z) {
  const R = clMacroClase(G, s, z); if (!R) return false;
  const { fase, desc, v, etapa, ...keep } = R.auto.o; CL.o = keep; localStorage.setItem(CL_KEY, JSON.stringify({ o: keep }));
  CL.seed = 0; CL.msg = ''; CL.ed = false; CL.r = R; return true;
}
const clMacroCompTxt = (G, z, tx = x => x) => `${tx(G.t === 'eq' ? 'Partido' : 'Competición')}${z.nom ? `: ${z.nom}` : ''}`;
function clMacroHtml(G) {
  const P = clMacroP(G), n = G.S.length, td = dayKey(Date.now()), esC = clEsC();
  if (!(ENT.clSem >= 0 && ENT.clSem < n)) { const i = G.S.findIndex(s => td >= s.lunes && td <= eMas(s.lunes, 6)); ENT.clSem = i < 0 ? 0 : i; }
  const w = ENT.clSem, s = G.S[w], sel = (id, ops, v, lab) => `<label>${lab}<select id="${id}">${ops.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  let h = `<h3 class="entH3" id="entClH">Clases de cada sesión</h3><p class="mut">${esC ? 'Cada sesión del plan ya tiene su clase completa: calentamiento, parte principal, técnica del deporte y vuelta a la calma. Cambia con el tipo de sesión, la fase y la semana del mesociclo, y cada mesociclo trabaja un aspecto técnico distinto.'
    : 'Cada sesión de tu plan ya tiene su entrenamiento completo, ejercicio por ejercicio. Cambia con el tipo de sesión, la fase y la semana del mesociclo.'}</p>`
    + `<div class="entForm clForm entClF">` + sel('entClSem', G.S.map((x, i) => [i, `${x.desc ? `Semana ${i + 1} · ${eFecha(x.lunes)} · ${ENT_FASES[x.f].n} · descarga` : `Semana ${i + 1} · ${eFecha(x.lunes)} · ${ENT_FASES[x.f].n}`}`]), w, 'Semana')
    + (esC ? sel('entClCat', Object.entries(CL_CAT).map(([k, x]) => [k, x.n]), P.cat, 'Categoría') : '')
    + sel('entClNiv', Object.entries(CL_NIV).map(([k, x]) => [k, x.n]), P.nivel, 'Nivel')
    + sel('entClMat', Object.entries(P.tipo === 'ind' ? CL_MAT_IND : CL_MAT), P.mat, 'Material') + '</div>';
  h += `<div class="entCls">` + (s.ses.length ? s.ses.map((z, i) => {
    const dia = `<span class="entClD"><b>${esc(DSEM[eDia(z.d)])}</b><small translate="no">${esc(eFecha(z.d))}</small></span>`;
    if (z.type === 'Partido') { const S = entSesion({ type: 'Partido' }, null, { f: s.f });
      return `<div class="entCl comp">${dia}<div class="entClT"><b><span>${G.t === 'eq' ? 'Partido' : 'Competición'}</span>${z.nom ? `: <span translate="no">${esc(z.nom)}</span>` : ''}</b><small>${esc(S.rows.map(r => `${r[0]}: ${r[1]}`)[0])}</small></div></div>`; }
    const R = clMacroClase(G, s, z, P); if (!R) return '';
    const a = R.o.asp && clAspDe(R.o.sport, R.o.asp);
    return `<details class="entCl"><summary>${dia}<span class="entClT"><b>${esc(CL_OBJ[R.o.obj][0])}</b><small>${esc(a ? `${R.dur} min · RPE ${R.rpe}/10 · ${a.n}` : `${R.dur} min · RPE ${R.rpe}/10`)}</small></span>${clBarra(R.E, 5)}</summary>`
      + clAutoHtml(R.auto) + R.avisos.map(t => `<p class="entAviso">${entIco('alerta', 'aw')}${esc(t)}</p>`).join('')
      + R.B.map(b => `<h4 class="entClB" style="--bc:${CL_BLQ[b.k]}">${esc(b.n)} <small class="mut">· ${b.min} min</small></h4><ol class="entClE">`
        + b.f.map(f => `<li><b>${esc(f.ex)}</b><span>${esc(f.rep)}</span>${f.d || f.pr ? `<small>Descanso: ${clT(f.d || f.pr)}</small>` : ''}<small>${esc(f.int)}</small></li>`).join('') + '</ol>').join('')
      + `<div class="vBtns izq"><button data-encl="${i}" class="mark set">${entIco('play')}Abrir la clase completa</button></div></details>`;
  }).join('') : '<p class="mut">Semana sin sesiones.</p>') + '</div>'
    + `<div class="vBtns izq"><button id="entClPdf">${entIco('nota')}Imprimir las clases de esta semana</button></div>`
    + `<p class="mut">«Abrir la clase completa» la lleva a Clase: con fotos y dibujos de cada ejercicio, vías energéticas, cronómetro y voz, y la puedes editar o guardar. El Excel del macrociclo trae también una hoja con todas las clases.</p>`;
  return h;
}
// puntos clave o preguntas de un ejercicio, en una línea, para el PDF
function clGuiaCorta(f, o) {
  const g = typeof ejGuia === 'function' && ejGuia(f, o); if (!g) return '';
  const L = g.q?.length && f.preg ? ['Preguntas', g.q] : g.k?.length ? ['Claves', g.k.slice(0, 2)] : null;
  return L ? `<br><small><b>${esc(L[0])}</b>: ${L[1].map(x => `<span>${esc(x)}</span>`).join(' · ')}</small>` : '';
}
// imprimir o guardar en PDF las clases de una semana
function clMacroImprime(G, w) {
  const s = G.S[w], P = clMacroP(G), tx = entTx, sp = SPORTS[G.o.sport]?.n || '';
  const cab = `${tx('Clases de la semana')} ${w + 1}: ${eFecha(s.lunes)} – ${eFecha(eMas(s.lunes, 6))}`;
  let h = `<style>@page { size: A4; margin: 10mm; }</style><div class="entRep entClRep"><h1>${esc(cab)}</h1><p>${esc(tx(sp))} · ${esc(tx(ENT_FASES[s.f].n))}${s.desc ? ` · ${esc(tx('Semana de descarga'))}` : ''} · ${esc(tx(clCat(P.cat).n))} · ${esc(tx(CL_NIV[P.nivel].n))}</p>`;
  s.ses.forEach(z => {
    const dia = `${tx(DSEM[eDia(z.d)])} ${eFecha(z.d)}`;
    if (z.type === 'Partido') { h += `<h2 translate="no">${esc(dia)} · ${esc(clMacroCompTxt(G, z, tx))}</h2>`; return; }
    const R = clMacroClase(G, s, z, P); if (!R) return;
    const a = R.o.asp && clAspDe(R.o.sport, R.o.asp);
    h += `<div class="entClRepS"><h2>${esc(dia)} · ${esc(CL_OBJ[R.o.obj][0])}</h2><p>${R.dur} min · RPE ${R.rpe}/10 · ${R.ua} UA${a ? ` · ${esc(a.n)}` : ''}</p>`
      + `<ul>${R.auto.why.slice(1).map(([, t]) => `<li>${esc(t)}</li>`).join('')}${R.avisos.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
      + `<table class="entClTab"><thead><tr><th>Ejercicio</th><th>Volumen</th><th>Intensidad</th><th>Descanso</th><th>Tipo de carga</th></tr></thead><tbody>`
      + R.B.map(b => `<tr class="blq"><th colspan="5">${esc(b.n)} · ${b.min} min</th></tr>` + b.f.map(f => `<tr><td>${f.fz ? `<i>${esc(f.fz)}</i> ` : ''}<b>${esc(f.ex)}</b><br><small>${esc(f.desc || clDesc(f.ex))}</small>${clGuiaCorta(f, R.o)}</td><td>${esc(f.rep)}</td><td>${esc(f.int)}</td><td>${f.d || f.pr ? clT(f.d || f.pr) : ''}</td><td>${esc(f.carga)}</td></tr>`).join('')).join('')
      + '</tbody></table></div>';
  });
  h += `<p style="color:#888;font-size:9px">${esc(tx('Generado con Ímpetu el'))} ${new Date().toLocaleDateString(typeof LOC === 'string' ? LOC : undefined)}.</p></div>`;
  $('#report').innerHTML = h;
  if (typeof trNode === 'function') trNode($('#report'));   // traducir ya: print() no espera al observador
  const t = document.title; document.title = `${cab} ${dayKey(Date.now())}`;
  addEventListener('afterprint', () => { document.title = t; $('#report').innerHTML = ''; }, { once: true });
  window.print();
}
// filas para la hoja «Clases» del Excel del macrociclo: una cabecera por sesión y una fila por ejercicio
function clMacroFilas(G) {
  const P = clMacroP(G), tx = entTx, out = [];
  G.S.forEach((s, w) => s.ses.forEach(z => {
    const base = [w + 1, eFecha(z.d), tx(DSEM[eDia(z.d)]), tx(ENT_FASES[s.f].n) + (s.desc ? ` · ${tx('descarga')}` : '')];
    if (z.type === 'Partido') { out.push({ cab: 1, f: s.f, v: [...base, clMacroCompTxt(G, z, tx), '', '', '', '', '', '', '', ''] }); return; }
    const R = clMacroClase(G, s, z, P); if (!R) return;
    const a = R.o.asp && clAspDe(R.o.sport, R.o.asp);
    out.push({ cab: 1, f: s.f, v: [...base, `${tx(CL_OBJ[R.o.obj][0])} · ${R.dur} min · RPE ${R.rpe}/10`, a ? tx(a.n) + (R.o.etapa ? ` · ${tx(CL_ETAPA[R.o.etapa].n)}` : '') : '', '', '', '', '', '', '', R.dur] });
    R.B.forEach(b => b.f.forEach((f, i) => out.push({ v: ['', '', '', '', '', i ? '' : tx(b.n), tx(f.ex), tx(f.rep), tx(f.int), f.d || f.pr ? clT(f.d || f.pr) : '', tx(f.carga), tx(CL_VIAS[clDomina(f.e)][0]), Math.round(f.t / 60) || 1] })));
  }));
  return out;
}
