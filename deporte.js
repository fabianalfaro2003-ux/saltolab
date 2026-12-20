// ---------- Tu deporte: qué pruebas y herramientas de Ímpetu le sirven a cada deporte y lecciones de técnica de sus gestos básicos ----------
// Lecciones: puntos de enseñanza de los manuales de cada federación y de la literatura de entrenamiento (FIVB Coaches Manual; FIBA Coaching Manual;
// FIFA Grassroots; ITF Coaching; World Athletics Kids' Athletics y manuales de técnica; USA Weightlifting; NSCA Essentials 2016; World Rugby Tackle Ready;
// FIG Age Group Program). Cabeceo limitado en menores (US Soccer 2016). Las pruebas y herramientas recomendadas son una selección de Ímpetu entre las que ya tiene.
// Usa de app.js: $, $$, esc, db, athlete, perf, SPORTS, sportOf, okSport, editSport, setMode, vIr, TOOLS, toolOpen, toolUsada, T, clCatDeEdad;
// de tecnica.js: clAspEj, clSoloPara, clAspDe; de guia.js: EJ_ANIM, EJ_ANIM_DE, EJ_ESC, EJ_ESC_BOX, ejAnim, ejFrames.

// pruebas: clave → [nombre, cómo se abre: j = salto, s = test de sprint, t = herramienta]
const DEP_T = {
  CMJ: ['CMJ (salto con contramovimiento)', 'j:CMJ'], SJ: ['SJ (salto sin contramovimiento)', 'j:SJ'], DJ: ['Drop Jump (RSI)', 'j:DJ'],
  BOSCO: ['Bosco (saltos repetidos)', 'j:BOSCO'], HOP: ['Saltitos de tobillo (rigidez)', 'j:HOP'], ATQ: ['Salto de ataque (remate)', 'j:ATQ'], BLQ: ['Salto de bloqueo', 'j:BLQ'],
  SPR: ['Sprint con parciales', 's:sprint'], FLY: ['Sprint lanzado (10 m)', 's:flying'], C505: ['5-0-5 (cambio de dirección)', 's:505'], PRO: ['5-10-5 (pro-agility)', 's:pro'],
  TT: ['Test T (agilidad)', 's:T'], ILL: ['Test de Illinois', 's:illinois'], STR: ['Zancada (frecuencia y amplitud)', 's:stride'], VBT: ['Velocidad de barra (VBT)', 's:vbt'],
  VBS: ['VBT: pérdida de velocidad en la serie', 's:vbtset'], GCT: ['Tiempo de contacto en carrera', 's:gct'],
  HOR: ['Salto horizontal y triple salto', 't:Salto horizontal'], GRIP: ['Prensión manual', 't:Prensión manual'], IFT: ['30-15 IFT', 't:30-15 IFT'], COOP: ['Test de Cooper', 't:Test de Cooper'],
  NAV: ['Course Navette', 't:Course Navette'], RAST: ['Test RAST', 't:Test RAST'], BRON: ['Test Bronco', 't:Test Bronco'], REAC: ['Tiempo de reacción', 't:Tiempo de reacción'],
  YB: ['Y-Balance', 't:Y-Balance'], MOV: ['Movilidad', 't:Movilidad'], LESS: ['Valoración del aterrizaje', 't:Valoración del aterrizaje'], DISCO: ['Lanzamiento de disco', 't:Lanzamiento de disco'],
  RM: ['Fuerza máxima (1RM estimado)', 't:Fuerza máxima'], RM1: ['Test directo de 1RM', 't:Test directo de 1RM'], VFC: ['VFC de la mañana', 't:Variabilidad de la frecuencia'],
  COPE: ['Copenhagen y puente', 't:Copenhagen y puente'], VID: ['Saltos en un video de partido', 't:Saltos en un video de partido'], FOTO: ['Evaluación con fotos', 'm:cuerpo'],
  PSI: ['Perfil mental', 'm:psico'] };

// por deporte: p = pruebas [clave, para qué le sirve en este deporte]; h = herramientas [nombre, para qué le sirve]
const DEP = {
  futbol: {
    p: [['CMJ', 'La potencia de piernas para saltar al cabeceo, arrancar y frenar.'], ['SPR', 'La aceleración en 5–10 m y la velocidad en 30 m, las que deciden quién llega primero al balón.'],
      ['C505', 'Frenar y girar rápido, como en cada cambio de dirección del partido.'], ['IFT', 'La resistencia para esfuerzos repetidos y la velocidad para tus series.'],
      ['COPE', 'Aductores e isquios fuertes, las lesiones musculares más comunes del fútbol.']],
    h: [['Calentamiento preventivo', 'El FIFA 11+: hecho 2 veces por semana reduce las lesiones de forma clara.'], ['Carga por RPE', 'Ajusta el peso del gimnasio a cómo te sientes ese día.'],
      ['Carga de entrenamiento', 'Evita los saltos bruscos de carga entre semanas, típicos de pretemporada.'], ['Bienestar diario', 'Ve cómo llegas al partido: sueño, cansancio y dolor.'],
      ['Test RAST', 'Los sprints repetidos: cuánto pierdes del primero al último.'], ['Registro de lesiones', 'Lleva el control de cada lesión y de la vuelta al campo.']] },
  futsal: {
    p: [['CMJ', 'La potencia de piernas para arrancar en espacios cortos.'], ['SPR', 'La aceleración en 5–10 m: en la cancha casi nunca se corre más de 20 m.'],
      ['C505', 'Frenar y girar sin perder tiempo, la acción más repetida del futsal.'], ['IFT', 'La resistencia para un juego de ida y vuelta sin pausas.']],
    h: [['Calentamiento preventivo', 'Prevención de lesiones de rodilla y tobillo con el programa FIFA 11+.'], ['Test RAST', 'Sprints repetidos: cuánta velocidad mantienes al final.'],
      ['Carga de entrenamiento', 'Controla la carga cuando hay varios partidos por semana.'], ['Bienestar diario', 'Cómo te recuperas entre partidos.'], ['Registro de lesiones', 'Control de lesiones y regreso a la cancha.']] },
  baloncesto: {
    p: [['CMJ', 'Tu salto vertical: rebote, tapón y entrada a canasta.'], ['DJ', 'El rebote rápido del suelo (RSI), clave para saltar varias veces seguidas.'],
      ['TT', 'Desplazamientos laterales y hacia atrás, como en la defensa.'], ['SPR', 'Aceleración en 20 m para el contraataque.'], ['IFT', 'Resistencia a esfuerzos cortos repetidos.']],
    h: [['Índices de salto', 'Compara el CMJ con el SJ: si aprovechas bien la elasticidad.'], ['Valoración del aterrizaje', 'Cómo caes de un salto: el mayor riesgo para la rodilla en baloncesto.'],
      ['Saltos en un video de partido', 'Cuenta cuántas veces y qué tan alto saltas en un partido real.'], ['Carga por RPE', 'Ajusta las cargas del gimnasio a tu día.'], ['Bienestar diario', 'Cómo llegas a cada entrenamiento.']] },
  voleibol: {
    p: [['ATQ', 'La altura de tu salto de remate con carrera, el salto que más importa en el voleibol.'], ['BLQ', 'Tu salto de bloqueo sin carrera, frente a la red.'],
      ['CMJ', 'La potencia de piernas sin la técnica de la carrera: así ves si mejora tu fuerza.'], ['DJ', 'El rebote rápido del suelo, útil para encadenar bloqueos.'],
      ['TT', 'Desplazamientos cortos hacia los lados y hacia atrás, como en la defensa.']],
    h: [['Saltos en un video de partido', 'Cuenta los saltos de un partido grabado: la carga real para tus rodillas.'], ['Valoración del aterrizaje', 'Cómo caes del remate y del bloqueo: cuida rodillas y tobillos.'],
      ['Índices de salto', 'Si aprovechas la elasticidad del contramovimiento.'], ['Estadísticas de partido', 'Anota saques, recepciones y ataques para ver qué gesto practicar.'],
      ['Vídeos para el entrenador', 'Grábate atacando o recibiendo y tu entrenador te corrige en el segundo exacto.'], ['Carga por RPE', 'Ajusta las cargas del gimnasio a tu día.']] },
  balonmano: {
    p: [['CMJ', 'La potencia para el lanzamiento en suspensión.'], ['SPR', 'Aceleración para el contraataque.'], ['C505', 'Cambios de dirección en el 1 contra 1.'],
      ['GRIP', 'La fuerza de agarre, que ayuda a controlar el balón y a lanzar.'], ['IFT', 'La resistencia para un juego con muchos esfuerzos cortos.']],
    h: [['Prensión manual', 'Fuerza de agarre de cada mano y su diferencia.'], ['Test RAST', 'Sprints repetidos: potencia y fatiga.'], ['Movilidad', 'Movilidad para un hombro que lanza mucho.'],
      ['Carga por RPE', 'Ajusta las cargas del gimnasio a tu día.'], ['Bienestar diario', 'Cómo te recuperas entre partidos.']] },
  rugby: {
    p: [['SPR', 'Aceleración y velocidad en 40 m, la distancia típica de una carrera con balón.'], ['RM', 'La fuerza máxima para el contacto, el placaje y el scrum.'],
      ['CMJ', 'La potencia de piernas para el contacto y el line-out.'], ['BRON', 'La resistencia intermitente con ida y vuelta, la prueba clásica del rugby.']],
    h: [['Fuerza máxima', 'Calcula tu 1RM sin levantar el máximo.'], ['Fuerza relativa', 'Compara tu fuerza con la de jugadores de otro peso.'], ['Composición corporal', 'Masa muscular y grasa según tu puesto.'],
      ['Vuelta al deporte', 'Los 6 pasos para volver tras una conmoción, muy importante en el rugby.'], ['Carga por RPE', 'Ajusta las cargas del gimnasio a tu día.']] },
  ultimate: {
    p: [['DISCO', 'La distancia y la precisión de tu revés y tu derecha.'], ['SPR', 'Aceleración para los cortes.'], ['C505', 'Cambios de dirección para despegarte de tu marcador.'],
      ['PRO', 'Agilidad con dos cambios de dirección.'], ['CMJ', 'Salto para ganar el disco en el aire.']],
    h: [['Lanzamiento de disco', 'Mide y sigue tu revés y tu derecha.'], ['Copenhagen y puente', 'Aductores e isquios fuertes para tantos cambios de dirección.'],
      ['Valoración del aterrizaje', 'Cómo caes tras atrapar el disco en el aire.'], ['30-15 IFT', 'Resistencia intermitente y velocidad para tus series.'], ['Carga de entrenamiento', 'Controla la carga en torneos de varios partidos.']] },
  raqueta: {
    p: [['C505', 'Frenar y volver hacia el centro de la pista.'], ['TT', 'Desplazamientos laterales y hacia atrás.'], ['REAC', 'Qué tan rápido reaccionas a una señal, como a la bola del rival.'],
      ['CMJ', 'La potencia de piernas para el saque y para arrancar.'], ['GRIP', 'La fuerza de agarre del brazo que juega.']],
    h: [['Tiempo de reacción', 'Entrena y mide tu reacción.'], ['Tasa de sudoración', 'Cuánto beber en partidos largos con calor.'], ['Movilidad', 'Movilidad para el hombro y la cadera.'],
      ['Calor y altitud', 'Juega seguro en torneos con mucho calor.'], ['Carga de entrenamiento', 'Controla la carga en semanas de torneo.']] },
  velocidad: {
    p: [['SPR', 'Tu salida y aceleración con los parciales a 10, 20 y 30 m.'], ['FLY', 'Tu velocidad máxima, sin la salida.'], ['DJ', 'El rebote corto del suelo, el mismo que en cada apoyo del sprint.'],
      ['STR', 'Frecuencia y amplitud de tu zancada.'], ['REAC', 'La reacción al disparo.']],
    h: [['Índices de salto', 'Si aprovechas bien la elasticidad.'], ['Intervalos según velocidad', 'A qué ritmo correr cada serie.'], ['Fuerza relativa', 'La fuerza por kilo de peso, lo que importa en un velocista.'],
      ['Fuerza máxima', 'Tu 1RM sin levantar el máximo.'], ['Copenhagen y puente', 'Isquios fuertes: la lesión más típica del sprint.']] },
  saltos: {
    p: [['DJ', 'El rebote rápido del suelo, la base de la batida.'], ['CMJ', 'La potencia de piernas.'], ['HOR', 'El salto horizontal y el triple, con la diferencia entre piernas.'],
      ['FLY', 'La velocidad de tu carrera de impulso.']],
    h: [['Índices de salto', 'Si aprovechas bien la elasticidad.'], ['Valoración del aterrizaje', 'Cómo caes de los saltos.'], ['Fuerza relativa', 'La fuerza por kilo de peso.'],
      ['Salto horizontal', 'Sigue tu salto a pies juntos y tu triple.'], ['Fuerza máxima', 'Tu 1RM sin levantar el máximo.']] },
  lanzamiento: {
    p: [['CMJ', 'La potencia de piernas, de donde sale el lanzamiento.'], ['HOR', 'La potencia horizontal de todo el cuerpo.'], ['RM', 'La fuerza máxima en sentadilla y press.'],
      ['VBT', 'La velocidad con la que mueves la barra: potencia en el gimnasio.']],
    h: [['Fuerza máxima', 'Tu 1RM sin levantar el máximo.'], ['Test directo de 1RM', 'Mide tu máximo real paso a paso.'], ['Calculadora de discos', 'Qué discos poner en la barra.'],
      ['Prensión manual', 'La fuerza de agarre.'], ['Movilidad', 'Movilidad de hombro y cadera para el giro.']] },
  fondo: {
    p: [['COOP', 'Tu resistencia aeróbica y tu VO₂máx estimado.'], ['HOP', 'La rigidez del tobillo: cuánto rebotas en cada apoyo.'], ['GCT', 'Cuánto tiempo pasa tu pie en el suelo al correr.'],
      ['VFC', 'Tu recuperación cada mañana.']],
    h: [['Zonas de frecuencia', 'Entrena cada día en la intensidad que toca.'], ['Ritmo, velocidad', 'Tus ritmos y tus tiempos previstos.'], ['Intervalos según velocidad', 'A qué ritmo correr cada serie.'],
      ['Tasa de sudoración', 'Cuánto beber en tiradas largas.'], ['Energía disponible', 'Si comes lo suficiente para lo que entrenas.']] },
  triatlon: {
    p: [['COOP', 'Tu resistencia aeróbica.'], ['HOP', 'La rigidez del tobillo para correr eficiente tras la bici.'], ['GCT', 'El contacto del pie al correr.'], ['VFC', 'Tu recuperación con tres deportes a la vez.']],
    h: [['Zonas de frecuencia', 'Intensidad correcta en cada deporte.'], ['Variabilidad de la frecuencia', 'Cuándo aflojar.'], ['Tasa de sudoración', 'Cuánto beber en la carrera.'],
      ['Energía disponible', 'Si comes lo suficiente para tanto volumen.'], ['Carga de entrenamiento', 'Suma la carga de nadar, pedalear y correr.']] },
  ciclismo: {
    p: [['CMJ', 'La potencia de piernas para el sprint y la arrancada.'], ['VBT', 'La potencia en el gimnasio.'], ['VFC', 'Tu recuperación cada mañana.']],
    h: [['Zonas de frecuencia', 'Entrena en la intensidad que toca.'], ['Variabilidad de la frecuencia', 'Cuándo aflojar.'], ['Tasa de sudoración', 'Cuánto beber en salidas largas.'],
      ['Fuerza máxima', 'La fuerza de piernas que sostiene la potencia.'], ['Energía disponible', 'Si comes lo suficiente para tantas horas.']] },
  natacion: {
    p: [['CMJ', 'La potencia de piernas para la salida y los virajes.'], ['GRIP', 'La fuerza de agarre, una forma sencilla de seguir la fuerza del tren superior.'], ['MOV', 'La movilidad de tobillo: un tobillo flexible da una patada mejor.'],
      ['VFC', 'Tu recuperación cada mañana.']],
    h: [['Zonas de frecuencia', 'Entrena en la intensidad que toca.'], ['Prensión manual', 'Fuerza de agarre de cada mano.'], ['Movilidad', 'Tobillo y cadera.'],
      ['Carga de entrenamiento', 'Controla el volumen semanal.'], ['Energía disponible', 'Si comes lo suficiente para tanto volumen.']] },
  pesas: {
    p: [['RM1', 'Tu máximo real en cada levantamiento.'], ['VBT', 'La velocidad de la barra: te dice si estás fresco o cansado.'], ['VBS', 'Cuánta velocidad pierdes en la serie, para cortar a tiempo.'],
      ['CMJ', 'La potencia de piernas, muy ligada a la arrancada y la cargada.']],
    h: [['Fuerza máxima', 'Tu 1RM sin levantar el máximo.'], ['Fuerza relativa', 'Puntaje DOTS para comparar con atletas de otro peso.'], ['Calculadora de discos', 'Qué discos poner en la barra.'],
      ['Carga por RPE', 'El peso de cada serie según el esfuerzo.'], ['Movilidad', 'Tobillo y cadera para bajar bien en la sentadilla.']] },
  combate: {
    p: [['CMJ', 'La potencia de piernas para entrar y proyectar.'], ['GRIP', 'La fuerza de agarre para el judo, la lucha y el jiu-jitsu.'], ['RAST', 'La potencia en esfuerzos repetidos, como en un asalto.'],
      ['REAC', 'Qué tan rápido reaccionas.']],
    h: [['Composición corporal', 'Para competir en tu categoría de peso con salud.'], ['Energía disponible', 'Evita las bajadas de peso peligrosas antes del pesaje.'], ['Tasa de sudoración', 'Cuánto líquido pierdes entrenando.'],
      ['Tiempo de reacción', 'Entrena y mide tu reacción.'], ['Vuelta al deporte', 'Los 6 pasos para volver tras una conmoción.']] },
  gimnasia: {
    p: [['DJ', 'El rebote rápido para las acrobacias.'], ['CMJ', 'La potencia de piernas.'], ['MOV', 'La movilidad que tu deporte necesita.'], ['LESS', 'Cómo caes de los saltos.']],
    h: [['Fuerza relativa', 'La fuerza por kilo de peso.'], ['Movilidad', 'Tobillo y cadera, a cada lado.'], ['Maduración', 'En jóvenes, ajusta la carga al momento del estirón.'],
      ['Energía disponible', 'Si comes lo suficiente para lo que entrenas.'], ['Valoración del aterrizaje', 'Aterrizajes más seguros.']] },
  beisbol: {
    p: [['SPR', 'La velocidad entre bases: 27 m con parciales.'], ['CMJ', 'La potencia de piernas para batear y lanzar.'], ['GRIP', 'La fuerza de agarre del bate y la pelota.'], ['REAC', 'Tu reacción ante la pelota.']],
    h: [['Prensión manual', 'Fuerza de agarre de cada mano.'], ['Movilidad', 'Movilidad de cadera para el giro.'], ['Fuerza máxima', 'Tu 1RM sin levantar el máximo.'],
      ['Tiempo de reacción', 'Entrena y mide tu reacción.'], ['Carga de entrenamiento', 'Controla la carga del brazo que lanza.']] },
  patinaje: {
    p: [['CMJ', 'La potencia de piernas para el empuje.'], ['HOR', 'La potencia horizontal, parecida al empuje lateral.'], ['SPR', 'La salida y la aceleración.'], ['VFC', 'Tu recuperación.']],
    h: [['Índices de salto', 'Si aprovechas bien la elasticidad.'], ['Salto horizontal', 'Sigue tu salto horizontal y su diferencia entre piernas.'], ['Fuerza relativa', 'La fuerza por kilo de peso.'],
      ['Zonas de frecuencia', 'Entrena en la intensidad que toca.'], ['Carga de entrenamiento', 'Controla la carga semanal.']] },
  bmx: {
    p: [['CMJ', 'La potencia de piernas para la salida de la rampa.'], ['RM', 'La fuerza máxima que sostiene la potencia.'], ['VBT', 'La potencia en el gimnasio.'], ['REAC', 'La reacción a la puerta de salida.']],
    h: [['Fuerza máxima', 'Tu 1RM sin levantar el máximo.'], ['Fuerza relativa', 'La fuerza por kilo de peso.'], ['Tiempo de reacción', 'Entrena y mide tu reacción.'],
      ['Vuelta al deporte', 'Los 6 pasos para volver tras una conmoción.'], ['Carga de entrenamiento', 'Controla la carga semanal.']] },
  general: {
    p: [['CMJ', 'Tu potencia de piernas.'], ['SPR', 'Tu velocidad.'], ['RM', 'Tu fuerza máxima, sin levantar el máximo.'], ['COOP', 'Tu resistencia aeróbica.'], ['MOV', 'Tu movilidad de tobillo y cadera.']],
    h: [['Composición corporal', 'Tu % de grasa con una cinta métrica.'], ['Plantillas de rutinas', 'Rutinas con cargas según tu 1RM.'], ['Bienestar diario', 'Cómo te recuperas.'],
      ['Zonas de frecuencia', 'Entrena en la intensidad que toca.'], ['Movilidad', 'Tobillo y cadera, a cada lado.']] }
};
// para todos: secciones que suman en cualquier deporte
const DEP_SIEMPRE = [['m:entreno', 'Entrenador', 'Qué toca hoy y el plan de la temporada según tu deporte.'], ['m:lesion', 'Lesiones', 'Prevención y qué hacer si te lesionas.'],
  ['m:psico', 'Psicología del deporte', 'Concentración, confianza y nervios antes de competir.']];

// lecciones de técnica: n = gesto; a = aspecto técnico de tecnica.js (de ahí salen los ejercicios para practicarlo); para = para qué sirve;
// p = cómo se hace (pasos); k = puntos clave; x = errores comunes; ojo = aviso; fig = figura animada; min = edad mínima recomendada
const DEP_L = {
  voleibol: [
    { n: 'Recepción de antebrazo', a: 'recepcion', fig: 'vbRecep', para: 'Recibir el saque y los balones bajos y enviarlos al colocador.',
      p: ['Espera en posición baja: pies algo más abiertos que los hombros, uno un poco adelantado, rodillas dobladas y el peso hacia delante.', 'Muévete con pasos cortos para quedar detrás del balón antes de que llegue.',
        'Junta las manos, una encima de la otra con los pulgares juntos y paralelos, y estira los codos: los antebrazos forman una plataforma.', 'Golpea con los antebrazos, por encima de las muñecas, con un empuje suave de las piernas y la plataforma mirando hacia el colocador.'],
      k: ['Primero los pies y después los brazos: llega antes que el balón.', 'Brazos rectos y quietos: la fuerza viene de las piernas.', 'Orienta la plataforma hacia el objetivo, no hacia arriba.'],
      x: ['Golpear con las manos o con los puños.', 'Doblar los codos o balancear los brazos hacia arriba.', 'Recibir de pie, con las piernas estiradas.'] },
    { n: 'Toque de dedos: armar con volea', a: 'colocacion', fig: 'vbColoca', para: 'Colocar el balón para que un compañero ataque. También sirve para pasar balones altos.',
      p: ['Ponte debajo del balón, con los pies hacia donde quieres enviarlo y las rodillas un poco dobladas.', 'Sube las manos por encima de la frente formando un triángulo con pulgares e índices, con los codos hacia fuera.',
        'Recibe el balón con las yemas de los dedos y estira a la vez los brazos y las piernas.', 'Termina con los brazos estirados hacia el objetivo, como si te asomaras por una ventana.'],
      k: ['El balón se toca encima de la frente, no delante del pecho.', 'Dedos firmes pero flexibles: el balón no se golpea, se empuja.', 'Piernas y brazos se estiran juntos.'],
      x: ['Tocar con las palmas en vez de con las yemas.', 'Dejar caer el balón hasta el pecho antes de tocarlo.', 'Retener el balón o tocarlo con una mano antes que con la otra (doble).'] },
    { n: 'Saque de abajo', a: 'saque', fig: 'vbSaqueAbajo', para: 'El primer saque que se aprende: seguro y fácil de controlar.',
      p: ['De pie, de frente a la red, con el pie contrario a la mano que golpea un paso por delante.', 'Sostén el balón delante de la cadera con la otra mano, con el brazo estirado.',
        'Lleva hacia atrás el brazo que golpea, recto, como un péndulo.', 'Golpea el balón con el talón de la mano y pasa el peso al pie de delante: el brazo sigue hacia la zona donde quieres sacar.'],
      k: ['Mira el balón hasta golpearlo.', 'Brazo recto y balanceo suave: primero la precisión, después la fuerza.', 'Elige la zona antes de sacar.'],
      x: ['Lanzar el balón al aire en lugar de golpearlo desde la mano.', 'Doblar el brazo que golpea.', 'Golpear con los dedos.'] },
    { n: 'Saque de tenis (flotante)', a: 'saque', fig: 'vbSaqueTenis', min: 10, para: 'Un saque por encima de la cabeza, más rápido y difícil de recibir.',
      p: ['Con el pie contrario a la mano que golpea adelantado, sostén el balón a la altura del hombro.', 'Lanza el balón poco alto, un poco por delante del hombro que golpea y sin que gire.',
        'Arma el brazo: el codo alto, a la altura de la oreja o por encima, y la mano detrás de la cabeza.', 'Golpea en el punto más alto con la palma firme, en el centro del balón, y frena el brazo para que el balón flote.'],
      k: ['Un lanzamiento siempre igual: es la mitad del saque.', 'Codo alto antes de golpear.', 'Golpe seco en el centro del balón.'],
      x: ['Lanzar el balón demasiado alto o hacia atrás.', 'Bajar el codo y golpear con el brazo doblado.', 'Mirar la red en vez del balón.'] },
    { n: 'Entrada de ataque', a: 'ataque', fig: 'vbEntrada', para: 'La carrera de 3 o 4 pasos que convierte tu velocidad en altura para el remate.',
      p: ['Empieza detrás de la línea de 3 m, mirando al colocador. Si eres diestro: izquierda, derecha, izquierda (en 4 pasos empieza con la derecha). Si eres zurdo, al revés.',
        'Los primeros pasos son cortos y sirven para ajustar la dirección: cada paso es más largo y rápido que el anterior.', 'El penúltimo paso es el más largo y bajo, con los dos brazos estirados hacia atrás.',
        'Cierra con el último pie casi al lado del otro, apoyando el talón primero y con las rodillas dobladas, y salta con los dos pies a la vez llevando los brazos arriba con fuerza.'],
      k: ['Ritmo de lento a rápido: acelera en los dos últimos pasos.', 'Brazos atrás en el penúltimo paso y arriba en el salto: te dan altura.', 'Salta hacia arriba, no hacia la red.'],
      x: ['Arrancar demasiado pronto o demasiado tarde respecto al balón.', 'Dar todos los pasos iguales, sin acelerar.', 'Saltar con los brazos quietos o desde un solo pie.'] },
    { n: 'Gesto de ataque: el remate', a: 'ataque', fig: 'vbAtaque', para: 'Golpear el balón desde arriba para ganar el punto.',
      p: ['En el aire, sube los dos brazos. El que golpea se arma hacia atrás con el codo alto, por encima del hombro, como si tensaras un arco.', 'El otro brazo apunta al balón y luego baja para ayudar a girar el tronco.',
        'Golpea el balón con la mano abierta y firme, en el punto más alto y un poco por delante de la cabeza.', 'Mueve la muñeca hacia abajo y deja que el brazo siga su recorrido por el lado del cuerpo. Cae con los dos pies y las rodillas dobladas.'],
      k: ['Codo alto: el golpe nace del hombro, no del codo.', 'Golpea por delante de la cabeza, con el brazo estirado.', 'Mano abierta envolviendo el balón y muñeca rápida.'],
      x: ['Golpear con el balón detrás de la cabeza.', 'Golpear con el brazo doblado o el codo por debajo del hombro.', 'Caer sobre un solo pie o con las rodillas rígidas.'],
      ojo: 'Cada remate es un salto: cuida cuántos saltos haces por sesión, sobre todo en jóvenes. Puedes contarlos con «Saltos en un video de partido».' },
    { n: 'Bloqueo', a: 'bloqueo', fig: 'vbBloqueo', para: 'Cortar el ataque del rival en la red o frenarlo para que tu equipo defienda.',
      p: ['Frente a la red, a un brazo de distancia: pies al ancho de los hombros, rodillas un poco dobladas y manos a la altura de los hombros.', 'Desplázate con pasos laterales cortos, o con un paso cruzado si vas lejos, hasta quedar frente al atacante, no frente al balón.',
        'Salta con los dos pies un instante después de que salte el atacante.', 'Estira los brazos juntos y pasa las manos por encima de la red, con los dedos abiertos y firmes, inclinadas hacia el campo rival. Baja los brazos sin tocar la red y cae con los dos pies.'],
      k: ['Mira al atacante, no al balón.', 'Manos firmes, por encima de la red y cerca del balón.', 'Sube y baja sin tocar la red.'],
      x: ['Saltar a la vez que el colocador o demasiado pronto.', 'Bajar las manos para balancearlas antes de saltar.', 'Tocar la red o caer en el campo contrario.'] },
    { n: 'Defensa en campo', a: 'defensa', para: 'Levantar los remates del rival para poder contraatacar.',
      p: ['Ponte más bajo que en la recepción, con el peso adelante y los brazos separados delante del cuerpo.', 'Lee al atacante: su carrera y su brazo te dicen hacia dónde va el remate.',
        'Quédate quieto en el momento del golpe y amortigua el balón con los antebrazos, enviándolo hacia arriba.', 'Si el balón va lejos, da un paso largo y usa una caída lateral o una plancha para llegar.'],
      k: ['Quieto cuando golpea el atacante.', 'El balón hacia arriba y hacia el centro de tu campo.', 'Bajo y con el peso adelante.'],
      x: ['Defender de pie, con las piernas estiradas.', 'Moverse justo cuando golpea el atacante.', 'Devolver un balón fuerte hacia la red.'] }],
  futbol: [
    { n: 'Pase con el interior del pie', a: 'pase', fig: 'ftPase', para: 'El pase más preciso para distancias cortas y medias.',
      p: ['Apoya el pie que no golpea al lado del balón, apuntando hacia donde quieres pasar.', 'Gira hacia fuera el pie que golpea y bloquea el tobillo.', 'Golpea el centro del balón con el interior del pie y sigue el movimiento hacia el compañero.'],
      k: ['Mira al compañero antes de pasar y al balón al golpearlo.', 'Tobillo firme.', 'El pie de apoyo apunta al objetivo.'],
      x: ['Pie de apoyo demasiado lejos o detrás del balón.', 'Tobillo flojo: el pase sale sin fuerza ni dirección.', 'Golpear con la punta.'] },
    { n: 'Control orientado', a: 'pase', para: 'Recibir el balón y dejarlo, con el primer toque, hacia el espacio donde vas a jugar.',
      p: ['Antes de recibir, mira por encima del hombro dónde está el espacio libre y dónde el rival.', 'Ve hacia el balón y ofrece la superficie de control: interior, exterior o planta.', 'Amortigua y dirige el balón en el mismo toque hacia el lado libre, lejos del rival.'],
      k: ['Mira antes de recibir.', 'El primer toque ya te lleva hacia donde vas.', 'Cuerpo abierto hacia el campo.'],
      x: ['Esperar el balón quieto.', 'Controlar el balón debajo del cuerpo y quedarte parado.', 'Dejarlo hacia el lado del rival.'] },
    { n: 'Conducción', a: 'conduccion', para: 'Avanzar con el balón controlado y levantando la vista.',
      p: ['Lleva el balón cerca, con toques suaves del exterior o el interior del pie.', 'Toca el balón en cada paso o cada dos pasos, según el espacio que tengas.', 'Levanta la vista entre toque y toque y protege el balón con el cuerpo si llega un rival.'],
      k: ['Balón cerca cuando hay rivales y más largo cuando hay espacio.', 'Mira arriba.', 'Cambia de ritmo para superar al rival.'],
      x: ['Mirar siempre el balón.', 'Toques demasiado largos con un rival cerca.', 'Conducir con la punta.'] },
    { n: 'Tiro con el empeine', a: 'finalizacion', para: 'El golpeo más potente, para tirar a portería.',
      p: ['Llega al balón en una pequeña diagonal y apoya el pie de apoyo a su lado.', 'Baja la punta del pie que golpea y bloquea el tobillo.', 'Golpea el centro del balón con los cordones, con el cuerpo encima del balón, y sigue hacia la portería.'],
      k: ['La rodilla por encima del balón para que no se eleve.', 'Mira el balón al golpear.', 'Primero la precisión, después la potencia.'],
      x: ['Echar el cuerpo hacia atrás: el balón se va por encima.', 'Golpear con la punta.', 'Mirar la portería en el momento del golpe.'] },
    { n: 'Cabeceo', a: 'aereo', min: 11, para: 'Ganar los balones altos para despejar, pasar o rematar.',
      p: ['Mira el balón todo el tiempo, con los ojos abiertos.', 'Lleva el tronco hacia atrás como un arco, con el cuello firme y la barbilla metida.', 'Golpea el balón con la frente, en la línea del pelo, llevando el tronco hacia delante.'],
      k: ['Con la frente, nunca con la coronilla.', 'Cuello firme: la cabeza y el tronco se mueven juntos.', 'Ojos abiertos.'],
      x: ['Cerrar los ojos.', 'Dejar que el balón te golpee en vez de ir a golpearlo.', 'Golpear con la parte de arriba de la cabeza.'],
      ojo: 'Menores de 11 años: sin cabeceo. De 11 a 13 años: poco, con balón blando y solo practicando la técnica (US Soccer 2016).' },
    { n: 'Defensa 1 contra 1', a: 'defensa', para: 'Evitar que el rival te supere y recuperar el balón.',
      p: ['Acércate rápido y frena en los últimos metros con pasos cortos.', 'Ponte de perfil, con las rodillas dobladas y a un brazo de distancia.', 'Llévalo hacia la banda o hacia tu pierna fuerte y entra al balón cuando se le separe del pie.'],
      k: ['Paciencia: no te lances.', 'Mira el balón, no los amagos del cuerpo.', 'Peso en la parte delantera del pie.'],
      x: ['Ponerse de frente, con los pies paralelos.', 'Lanzarse al suelo sin necesidad.', 'Llegar corriendo sin frenar.'] }],
  futsal: [
    { n: 'Pase con el interior y la planta', a: 'pase', para: 'Pasar rápido y preciso en poco espacio.',
      p: ['Pie de apoyo junto al balón, apuntando al compañero.', 'Pasa con el interior del pie, tenso y raso, a la pierna lejana del rival.', 'Para pases muy cortos, empuja el balón con la planta.'],
      k: ['Pase raso y fuerte.', 'Muévete después de pasar.', 'Mira al compañero antes de pasar.'],
      x: ['Pases flojos que el rival intercepta.', 'Quedarte quieto tras el pase.', 'Levantar el balón sin necesidad.'] },
    { n: 'Control con la planta', a: 'pase', para: 'Parar el balón en seco en una cancha rápida y dura.',
      p: ['Ve hacia el balón con el pie de control un poco levantado.', 'Pisa el balón con la planta en la parte de arriba, sin bloquearlo del todo.', 'Arrástralo con la planta hacia el lado libre para seguir la jugada.'],
      k: ['Mira antes de recibir.', 'Planta suave, no un pisotón.', 'Controla hacia el espacio, no hacia el rival.'],
      x: ['Pisar demasiado fuerte y perder el balón.', 'Esperar el balón quieto.', 'Controlar de espaldas sin mirar.'] },
    { n: 'Conducción y protección', a: 'conduccion', para: 'Mantener el balón con un rival encima.',
      p: ['Lleva el balón con la planta y el exterior, muy cerca del pie.', 'Pon el cuerpo entre el rival y el balón, con los brazos abiertos para sentirlo.', 'Gira con la planta hacia el lado libre en cuanto se abra un espacio.'],
      k: ['Cuerpo bajo y ancho.', 'El balón en el pie lejano al rival.', 'Mira arriba.'],
      x: ['Darle la espalda al rival sin sentirlo.', 'Llevar el balón demasiado lejos.', 'Mirar solo el balón.'] },
    { n: 'Tiro con puntera y empeine', a: 'finalizacion', para: 'Tirar rápido en una portería pequeña y con poco tiempo.',
      p: ['Con poco espacio, la puntera permite tirar sin preparar el golpe.', 'Con más tiempo, golpea con el empeine y el cuerpo encima del balón.', 'Tira a los palos y raso: es más difícil para el portero.'],
      k: ['Tira rápido: el portero está cerca.', 'Raso y a los palos.', 'Sigue la jugada por si hay rechace.'],
      x: ['Preparar demasiado el tiro.', 'Tirar al centro, al cuerpo del portero.', 'Echar el cuerpo atrás.'] },
    { n: 'Defensa 1 contra 1', a: 'defensa', para: 'Defender en una cancha pequeña sin cometer faltas.',
      p: ['Ponte de perfil y cerca del rival, a un brazo.', 'Pasos cortos y rápidos, con las rodillas dobladas.', 'Cierra la línea de pase o de tiro y entra al balón solo si es seguro.'],
      k: ['Paciencia: las faltas se acumulan.', 'Mira el balón.', 'Cierra hacia el lado débil del rival.'],
      x: ['Lanzarse al suelo (en futsal es falta en muchos casos).', 'Ponerse de frente.', 'Quedarse lejos del rival.'] }],
  baloncesto: [
    { n: 'Bote', a: 'bote', para: 'Avanzar con el balón y protegerlo del defensor.',
      p: ['Bota con la yema de los dedos, empujando el balón, no golpeándolo.', 'Mantén el balón a la altura de la cintura o más bajo, al lado del cuerpo.', 'Levanta la vista y protege el balón con el cuerpo y el brazo libre.'],
      k: ['Dedos, no la palma.', 'Mira arriba, no el balón.', 'Practica con las dos manos.'],
      x: ['Golpear el balón con la palma.', 'Botar demasiado alto o delante del cuerpo.', 'Mirar el balón todo el tiempo.'] },
    { n: 'Tiro en suspensión', a: 'tiro', fig: 'bbTiro', para: 'El tiro de media y larga distancia.',
      p: ['Pies al ancho de los hombros y apuntando al aro, rodillas dobladas y balón en la mano de tiro, delante de la frente.', 'El codo de tiro debajo del balón; la otra mano solo lo sujeta por el lado.',
        'Salta hacia arriba y suelta el balón en el punto más alto estirando el brazo.', 'Termina con la muñeca doblada hacia el aro, como si metieras la mano en una canasta.'],
      k: ['Codo debajo del balón y alineado con el aro.', 'Piernas, brazo y muñeca en una misma acción.', 'Mantén la mano arriba hasta que el balón llegue al aro.'],
      x: ['Abrir el codo hacia fuera.', 'Empujar con la mano que solo debe sujetar.', 'Tirar hacia delante en vez de arriba: el tiro sale plano.'] },
    { n: 'Entrada a canasta (bandeja)', a: 'tiro', para: 'Terminar cerca del aro en carrera.',
      p: ['Recoge el balón con las dos manos en el último bote.', 'Da dos pasos: para un diestro por la derecha, derecha e izquierda, y salta con la pierna izquierda.', 'Sube la rodilla derecha y deja el balón en el tablero, en el cuadrado, con la mano derecha.'],
      k: ['Salta hacia arriba, no hacia delante.', 'Protege el balón con el cuerpo.', 'Practica por los dos lados.'],
      x: ['Dar más de dos pasos (pasos).', 'Saltar con la pierna equivocada.', 'Lanzar fuerte en vez de dejar el balón suave.'] },
    { n: 'Pase de pecho', a: 'pase', para: 'El pase más rápido y seguro entre compañeros.',
      p: ['Sujeta el balón con las dos manos delante del pecho, con los codos abiertos.', 'Da un paso hacia el compañero.', 'Estira los brazos y gira las muñecas hacia fuera, con los pulgares hacia abajo al terminar.'],
      k: ['Paso hacia el compañero.', 'Pulgares hacia abajo al final.', 'Pasa al pecho del compañero o a la mano que te pide.'],
      x: ['Pasar sin mirar.', 'Pasar flojo o bombeado.', 'No acompañar con el paso.'] },
    { n: 'Posición defensiva', a: 'defensa', para: 'Impedir que tu rival avance hacia el aro.',
      p: ['Pies más abiertos que los hombros, rodillas dobladas y espalda recta.', 'Una mano hacia el balón y la otra hacia el pase.', 'Desplázate de lado sin juntar ni cruzar los pies.'],
      k: ['Cadera baja.', 'Entre tu rival y el aro.', 'Pasos cortos y rápidos.'],
      x: ['Cruzar los pies al desplazarte.', 'Ponerse de pie, con las piernas estiradas.', 'Saltar a cada amago.'] },
    { n: 'Bloqueo del rebote', a: 'rebote', para: 'Ganar el rebote colocándote antes que el rival.',
      p: ['Cuando sale el tiro, busca a tu rival.', 'Gira y ponle la espalda y la cadera en contacto, con los brazos arriba.', 'Mira el balón y salta a buscarlo con las dos manos en el punto más alto.'],
      k: ['Primero el contacto, después el balón.', 'Brazos arriba.', 'Atrapa con las dos manos y protégelo.'],
      x: ['Mirar el balón y olvidar al rival.', 'Saltar demasiado pronto.', 'Bajar el balón tras atraparlo.'] }],
  balonmano: [
    { n: 'Pase de hombro y recepción', a: 'pase', para: 'Pasar rápido y fuerte a media distancia.',
      p: ['Recibe con las dos manos formando un triángulo con pulgares e índices, con los brazos hacia el balón.', 'Arma el brazo por encima del hombro, con el codo a la altura del hombro o más arriba.', 'Da un paso con la pierna contraria y pasa al pecho del compañero.'],
      k: ['Codo alto.', 'Pierna contraria adelante.', 'Recibe y arma en un solo gesto.'],
      x: ['Bajar el codo y empujar el balón.', 'Pasar con la pierna del mismo lado.', 'Recibir con los brazos rígidos.'] },
    { n: 'Lanzamiento en apoyo', a: 'lanzamiento', para: 'Lanzar fuerte con los pies en el suelo.',
      p: ['Pierna contraria adelante y brazo armado detrás de la cabeza.', 'Gira la cadera y luego el tronco hacia la portería.', 'Golpea con el codo por delante y la muñeca al final, apuntando a un rincón.'],
      k: ['La fuerza nace del suelo y de la cadera.', 'Codo alto.', 'Mira la portería, no al portero.'],
      x: ['Lanzar solo con el brazo.', 'Bajar el codo.', 'Lanzar siempre al mismo sitio.'] },
    { n: 'Lanzamiento en suspensión', a: 'lanzamiento', para: 'Lanzar por encima de la defensa o más cerca de la portería.',
      p: ['Tres pasos como máximo con el balón; el último impulso con la pierna contraria al brazo de lanzar.', 'Sube la rodilla del lado del brazo y arma el brazo arriba.', 'Lanza en el punto más alto y cae con los dos pies, con las rodillas dobladas.'],
      k: ['Sube primero y lanza arriba.', 'Brazo armado antes de despegar.', 'Caída controlada.'],
      x: ['Despegar con la pierna equivocada.', 'Lanzar al bajar.', 'Caer rígido o sobre un pie.'] },
    { n: 'Finta y 1 contra 1', a: 'uno', para: 'Superar al defensor para lanzar o pasar.',
      p: ['Acércate al defensor con el balón listo para pasar o lanzar.', 'Amaga con un paso fuerte hacia un lado, moviendo el tronco y el balón.', 'Sal con un paso explosivo hacia el otro lado, protegiendo el balón.'],
      k: ['El amago tiene que parecer real.', 'Cambio de dirección explosivo.', 'Cerca del defensor, no lejos.'],
      x: ['Amagar sin mover el tronco.', 'Hacer la finta demasiado lejos del defensor.', 'Dar más de tres pasos.'] },
    { n: 'Defensa', a: 'defensa', para: 'Frenar al atacante sin hacer faltas graves.',
      p: ['Posición baja, brazos arriba y hacia delante.', 'Sal hacia el atacante con el balón y vuelve a tu sitio cuando lo suelta.', 'Contacta de frente, con el cuerpo y no con los brazos por detrás.'],
      k: ['Brazos arriba.', 'Sal y vuelve.', 'Contacto de frente y limpio.'],
      x: ['Agarrar por detrás o por el brazo de lanzar.', 'Quedarse atrás sin salir.', 'Bajar los brazos.'] }],
  rugby: [
    { n: 'Pase', a: 'pase', para: 'Mover el balón hacia los lados para encontrar espacio.',
      p: ['Sujeta el balón con las dos manos, los dedos abiertos y sin pegarlo al pecho.', 'Gira la cadera y los hombros hacia el receptor.', 'Empuja el balón con las dos manos y termina con los dedos señalando al compañero.'],
      k: ['El pase va hacia atrás o hacia el lado, nunca hacia delante.', 'Pasa por delante del pecho del compañero.', 'Las manos terminan apuntando al objetivo.'],
      x: ['Pasar con un solo brazo.', 'Pasar a donde está el compañero y no a donde va a estar.', 'Llevar el balón pegado al cuerpo.'] },
    { n: 'Placaje seguro', a: 'placaje', min: 12, para: 'Parar al rival con la técnica que protege tu cabeza y tu cuello.',
      p: ['Acércate con pasos cortos y baja el centro de gravedad.', 'Pon la cabeza a un lado del rival, nunca delante: mejilla contra su cadera.', 'Contacta con el hombro a la altura de la cintura o un poco más abajo, abraza las piernas y empuja con las tuyas.'],
      k: ['Cabeza detrás y a un lado.', 'Mira hacia arriba, con la espalda recta.', 'Abraza y empuja con las piernas.'],
      x: ['Poner la cabeza delante del rival.', 'Placar con la cabeza baja o mirando al suelo.', 'Placar por encima de los hombros (es peligroso y está prohibido).'],
      ojo: 'Aprende el placaje con un entrenador y por pasos: de rodillas, en cuclillas y luego de pie y en carrera (World Rugby Tackle Ready).' },
    { n: 'Caer con el balón y el ruck', a: 'ruck', para: 'No perder el balón cuando te placan.',
      p: ['Al ir al suelo, gira para caer de lado con el balón protegido.', 'Coloca el balón hacia tu equipo con los brazos estirados.', 'Los compañeros llegan por detrás, bajos y empujando hacia delante sobre el balón.'],
      k: ['Balón hacia tu equipo.', 'Llegar bajo y empujar.', 'Suelta el balón rápido tras caer.'],
      x: ['Caer de cara con el balón debajo.', 'Quedarse agarrado al balón en el suelo.', 'Entrar al ruck por el lado.'] },
    { n: 'Patada', a: 'pie', para: 'Ganar terreno o sacar el balón de tu campo.',
      p: ['Sujeta el balón con las dos manos delante del cuerpo.', 'Déjalo caer hacia el pie, sin lanzarlo hacia arriba.', 'Golpea con el empeine y sigue con la pierna alta hacia el objetivo.'],
      k: ['Suelta el balón, no lo lances.', 'Mira el balón hasta golpearlo.', 'Pierna alta al final.'],
      x: ['Lanzar el balón hacia arriba.', 'Golpear con la punta.', 'Mirar el objetivo antes de golpear.'] },
    { n: 'Defensa en línea', a: 'defensa', para: 'Defender todos juntos para no dejar huecos.',
      p: ['Ponte en línea con tus compañeros, mirando hacia dentro.', 'Avanzad juntos hacia los atacantes cuando sale el balón.', 'Cada uno marca a su rival y habla con el de al lado.'],
      k: ['Línea recta.', 'Hablad todo el tiempo.', 'Salid juntos.'],
      x: ['Salir solo y dejar un hueco.', 'Ir hacia el balón y no hacia tu rival.', 'Callarse.'] }],
  ultimate: [
    { n: 'Revés (backhand)', a: 'lanzamiento', para: 'El lanzamiento más usado y el primero que se aprende.',
      p: ['Agarra el disco con el pulgar arriba y los demás dedos debajo del borde.', 'Da un paso hacia el lado del lanzamiento y lleva el disco hacia atrás, plano.', 'Gira la cadera y suelta el disco con un golpe de muñeca, plano y hacia el objetivo.'],
      k: ['El disco plano al soltarlo.', 'La muñeca da el giro.', 'Paso hacia el objetivo.'],
      x: ['Soltar el disco inclinado.', 'Lanzar solo con el brazo.', 'Agarre flojo.'] },
    { n: 'Derecha (forehand o flick)', a: 'lanzamiento', para: 'Lanzar por el otro lado del marcador.',
      p: ['Dedos índice y medio debajo del borde y el pulgar encima.', 'Codo cerca del cuerpo y el disco a la altura de la cintura.', 'Suelta el disco con un latigazo de muñeca, como al tirar una piedra de lado.'],
      k: ['El giro sale de la muñeca, no del brazo.', 'Disco plano.', 'Paso hacia el lado.'],
      x: ['Mover todo el brazo.', 'Soltar el disco alto.', 'Disco inclinado: se va hacia un lado.'] },
    { n: 'Recepción (pancake)', a: 'cortes', para: 'Atrapar el disco de la forma más segura.',
      p: ['Ve hacia el disco, no lo esperes.', 'Una mano arriba y la otra abajo, separadas.', 'Atrapa el disco entre las dos palmas, como un sándwich.'],
      k: ['Mira el disco hasta tenerlo.', 'Atácalo.', 'Dos manos.'],
      x: ['Esperar el disco quieto.', 'Atraparlo con una sola mano sin necesidad.', 'Quitar la vista antes de tenerlo.'] },
    { n: 'Cortes', a: 'cortes', para: 'Despegarte de tu marcador para recibir.',
      p: ['Aléjate primero del sitio donde quieres recibir.', 'Frena y cambia de dirección de forma explosiva.', 'Ofrece un blanco claro al lanzador con las manos.'],
      k: ['Cambio de ritmo.', 'Corta hacia un espacio libre.', 'Si no recibes, sal y deja el espacio.'],
      x: ['Correr siempre a la misma velocidad.', 'Cortar hacia donde ya hay un compañero.', 'Quedarse quieto tras el corte.'] },
    { n: 'Marcaje', a: 'defensa', para: 'Impedir que tu rival reciba o lance cómodo.',
      p: ['Ponte entre tu rival y el espacio al que quiere ir.', 'Pasos cortos y el peso adelante.', 'Al lanzador, márcalo a un brazo, sin tocarlo, cerrando un lado.'],
      k: ['Mira al rival y al disco.', 'Sin contacto: es un deporte sin árbitro y de juego limpio.', 'Cierra el lado que acordó tu equipo.'],
      x: ['Contactar al rival.', 'Seguir al rival por detrás.', 'Cruzar los pies.'] }],
  raqueta: [
    { n: 'Posición de espera y paso de ajuste', a: 'desplaz', para: 'Estar listo para salir hacia cualquier bola.',
      p: ['Pies al ancho de los hombros, rodillas dobladas y raqueta delante del cuerpo.', 'Justo cuando el rival golpea, da un pequeño salto (split step).', 'Cae sobre la parte delantera de los pies y sal hacia la bola.'],
      k: ['El saltito justo al golpe del rival.', 'Peso adelante.', 'Vuelve al centro después de cada golpe.'],
      x: ['Esperar de pie y con los talones apoyados.', 'Saltar demasiado pronto o tarde.', 'Quedarse mirando tu golpe.'] },
    { n: 'Derecha', a: 'fondo', para: 'El golpe de fondo principal.',
      p: ['Gira los hombros y lleva la raqueta atrás pronto, en cuanto ves la bola.', 'Apoya el pie y golpea la bola delante del cuerpo, a la altura de la cintura.', 'Termina con la raqueta por encima del hombro contrario.'],
      k: ['Prepara pronto.', 'Golpea por delante del cuerpo.', 'El golpe nace de las piernas y la cadera.'],
      x: ['Preparar tarde.', 'Golpear la bola junto al cuerpo o detrás.', 'Cortar el golpe sin terminarlo.'] },
    { n: 'Revés', a: 'fondo', para: 'El golpe de fondo por el lado contrario.',
      p: ['Gira los hombros hasta dar casi la espalda a la red.', 'Golpea delante del cuerpo, con una mano o con las dos.', 'Termina con la raqueta alta, hacia el objetivo.'],
      k: ['Giro de hombros completo.', 'Golpea por delante.', 'Mantén la vista en el punto de golpeo.'],
      x: ['Golpear solo con el brazo.', 'Golpear con la bola encima.', 'Levantar la cabeza antes de golpear.'] },
    { n: 'Saque', a: 'saque', para: 'Empezar el punto con ventaja.',
      p: ['Lanza la bola alta y un poco por delante del cuerpo, siempre igual.', 'Arma la raqueta detrás de la espalda con el codo alto.', 'Golpea en el punto más alto con el brazo estirado y deja que la raqueta siga hacia delante.'],
      k: ['El lanzamiento siempre igual.', 'Golpea arriba, con el brazo estirado.', 'La misma rutina antes de cada saque.'],
      x: ['Lanzamiento distinto cada vez.', 'Golpear con el brazo doblado.', 'Cambiar la rutina por los nervios.'] },
    { n: 'Volea', a: 'red', para: 'Terminar el punto cerca de la red.',
      p: ['Raqueta delante del cuerpo y a la altura del pecho.', 'Golpe corto, sin llevar la raqueta atrás: es un bloqueo.', 'Da un paso hacia la bola al golpear.'],
      k: ['Golpe corto.', 'Raqueta delante.', 'Paso hacia la bola.'],
      x: ['Hacer un golpe largo como desde el fondo.', 'Dejar que la bola llegue al cuerpo.', 'Muñeca floja.'] }],
  velocidad: [
    { n: 'Salida de tacos', a: 'salida', fig: 'arrancada', para: 'Salir rápido y en buena postura.',
      p: ['A sus puestos: manos detrás de la línea, a la anchura de los hombros, rodilla de atrás en el suelo.', 'Listos: sube la cadera un poco por encima de los hombros, con la rodilla delantera a unos 90°.', 'Al disparo, empuja fuerte con las dos piernas y lanza el brazo contrario a la pierna adelantada.'],
      k: ['Empuja, no saltes.', 'Cuerpo inclinado los primeros pasos.', 'Brazos rápidos y amplios.'],
      x: ['Levantarse enseguida.', 'Pasos cortos sin empujar.', 'Anticiparse al disparo.'] },
    { n: 'Aceleración', a: 'aceleracion', fig: 'arrancada', para: 'Ganar velocidad en los primeros 20–30 m.',
      p: ['Mantén el cuerpo inclinado hacia delante, en línea del tobillo a la cabeza.', 'Empuja el suelo hacia atrás en cada paso, apoyando debajo y un poco detrás de la cadera.', 'Ve subiendo el cuerpo poco a poco hasta quedar erguido hacia los 20–30 m.'],
      k: ['Empujar el suelo hacia atrás.', 'Subir poco a poco.', 'Brazos potentes.'],
      x: ['Ponerse vertical de golpe.', 'Apoyar el pie por delante del cuerpo.', 'Cabeza levantada y espalda arqueada.'] },
    { n: 'Velocidad máxima', a: 'maxima', fig: 'sprint', para: 'Mantener la máxima velocidad con buena técnica.',
      p: ['Cuerpo erguido, cadera alta y mirada al frente.', 'Apoyo con la parte delantera del pie, debajo de la cadera, y contacto corto.', 'Rodillas altas delante y brazos del hombro a la cadera, relajados.'],
      k: ['Relajado aunque vayas al máximo.', 'Cadera alta.', 'Contacto corto, como si el suelo quemara.'],
      x: ['Tensar la cara y los hombros.', 'Sentarse con la cadera baja.', 'Frenar con el talón por delante.'] },
    { n: 'Paso de valla', a: 'vallas', para: 'Pasar la valla rápido y perdiendo poca velocidad.',
      p: ['Ataca la valla con la rodilla de la pierna de ataque, alta y recta hacia delante.', 'Inclina el tronco hacia la valla y lleva el brazo contrario hacia delante.', 'La pierna de detrás pasa de lado, con la rodilla alta, y vuelve rápido al suelo para seguir corriendo.'],
      k: ['Ataca con la rodilla, no con el pie.', 'Pasa cerca de la valla, sin saltar alto.', 'Sigue corriendo al caer.'],
      x: ['Saltar la valla por encima.', 'Pierna de detrás baja: golpea la valla.', 'Frenar antes de la valla.'],
      ojo: 'Empieza con vallas bajas o con picas en el suelo.' }],
  saltos: [
    { n: 'Carrera de impulso', a: 'impulso', para: 'Llegar a la batida rápido y siempre en el mismo sitio.',
      p: ['Marca tu salida y cuenta tus pasos: la carrera tiene que ser siempre igual.', 'Acelera de forma progresiva, sin llegar al máximo al principio.', 'Mantén la postura alta y el ritmo hasta la batida.'],
      k: ['La misma carrera cada vez.', 'Acelera poco a poco.', 'Mira al frente, no a la tabla.'],
      x: ['Cambiar la longitud de la carrera.', 'Mirar la tabla y frenar.', 'Llegar sin velocidad.'] },
    { n: 'Batida', a: 'batida', para: 'Convertir la velocidad en salto.',
      p: ['El último paso es un poco más corto y rápido.', 'Apoya todo el pie, plano y activo, debajo del cuerpo.', 'Sube la rodilla libre y los brazos con fuerza, con el tronco erguido.'],
      k: ['Apoyo rápido y activo.', 'Rodilla libre arriba.', 'Tronco erguido.'],
      x: ['Apoyar el talón muy por delante y frenar.', 'Inclinar el tronco atrás.', 'Dejar los brazos quietos.'] },
    { n: 'Caída en longitud', a: 'vuelo', fig: 'horizontal', para: 'Aprovechar al máximo el salto en la arena.',
      p: ['En el aire, mantén el tronco erguido y las piernas detrás.', 'Antes de caer, lleva las piernas hacia delante y los brazos atrás.', 'Cae con los talones primero, dobla las rodillas y lleva el cuerpo hacia delante para no caer atrás.'],
      k: ['Piernas adelante antes de caer.', 'Cuerpo hacia delante al caer.', 'Rodillas blandas.'],
      x: ['Caer de pie y rígido.', 'Caer hacia atrás con la mano en la arena.', 'Bajar las piernas demasiado pronto.'] },
    { n: 'Salto de altura (Fosbury)', a: 'vuelo', min: 10, para: 'Pasar el listón de espaldas.',
      p: ['Carrera en forma de J: recta y luego curva hacia el listón.', 'Bate con la pierna lejana al listón, subiendo la rodilla libre.', 'Gira de espaldas al listón, arquea la espalda y sube la cadera; al pasar, levanta las piernas y cae sobre la espalda en la colchoneta.'],
      k: ['La curva te da el giro.', 'Cadera arriba.', 'Mete la barbilla para caer.'],
      x: ['Correr recto todo el tiempo.', 'Batir con la pierna cercana.', 'Bajar la cadera sobre el listón.'],
      ojo: 'Solo con colchoneta reglamentaria.' }],
  lanzamiento: [
    { n: 'Lanzamiento de peso', a: 'final', para: 'Empujar el peso lo más lejos posible desde el cuello.',
      p: ['El peso apoyado en la base de los dedos, pegado al cuello y con el codo alto.', 'De espaldas o de lado a la zona de caída, con las piernas dobladas.', 'Empuja con las piernas, gira la cadera y luego el tronco, y estira el brazo hacia arriba y adelante, a unos 40°.'],
      k: ['El peso se empuja, no se lanza.', 'Piernas, cadera y brazo, en ese orden.', 'Codo detrás del peso.'],
      x: ['Lanzar el peso como una pelota.', 'Usar solo el brazo.', 'Soltar el peso del cuello antes de tiempo.'],
      ojo: 'Usa un peso de tu categoría y lanza solo cuando la zona esté libre.' },
    { n: 'Disco: el giro básico', a: 'desplazamiento', para: 'Lanzar el disco con el giro de todo el cuerpo.',
      p: ['Sujeta el disco con la punta de los dedos y el brazo relajado.', 'Haz balanceos y gira sobre la parte delantera del pie hasta el centro del círculo.', 'Termina con las piernas, gira la cadera y suelta el disco a la altura del hombro, con el brazo largo.'],
      k: ['Brazo largo y relajado.', 'La cadera adelanta al brazo.', 'Equilibrio en el giro.'],
      x: ['Tirar del disco con el brazo.', 'Caerse en el giro.', 'Soltar el disco demasiado pronto o tarde.'],
      ojo: 'Lanza solo dentro de la jaula y cuando la zona esté libre.' },
    { n: 'Jabalina', a: 'final', para: 'Lanzar la jabalina en carrera.',
      p: ['Corre con la jabalina por encima del hombro, la punta a la altura de los ojos.', 'En los últimos pasos lleva la jabalina atrás con el brazo estirado y haz un paso cruzado.', 'Bloquea con la pierna de delante y lanza con el codo alto por encima del hombro.'],
      k: ['Codo alto.', 'Bloqueo con la pierna de delante.', 'Lanza por encima de la cabeza, no de lado.'],
      x: ['Lanzar con el codo bajo, lo que daña el codo.', 'No bloquear y pasar por encima.', 'Lanzar con la punta alta.'],
      ojo: 'Lanza solo cuando la zona esté libre y recoge las jabalinas todos a la vez.' }],
  fondo: [
    { n: 'Postura y apoyo', a: 'tecnica', fig: 'trote', para: 'Correr gastando menos energía y con menos golpes.',
      p: ['Cuerpo erguido y un poco inclinado desde los tobillos.', 'Apoya el pie debajo de la cadera, no muy por delante.', 'Pasos ligeros y silenciosos.'],
      k: ['Apoyo debajo del cuerpo.', 'Erguido y relajado.', 'Pasos ligeros.'],
      x: ['Dar zancadas largas con el talón muy adelante.', 'Encorvarse cuando llega el cansancio.', 'Pisar fuerte y con ruido.'] },
    { n: 'Cadencia y braceo', a: 'tecnica', para: 'Un ritmo de pasos eficiente y unos brazos que ayudan.',
      p: ['Cuenta tus pasos en 1 minuto: si subes un 5–10 %, sueles apoyar más cerca del cuerpo.', 'Codos doblados a unos 90°, los brazos de atrás adelante, sin cruzar el pecho.', 'Manos y hombros relajados.'],
      k: ['Muchos pasos cortos mejor que pocos largos.', 'Brazos hacia delante y atrás.', 'Hombros bajos.'],
      x: ['Cruzar los brazos delante del cuerpo.', 'Subir los hombros.', 'Puños apretados.'] },
    { n: 'Subidas y bajadas', a: 'ritmo', para: 'Correr bien en cuestas.',
      p: ['Subiendo: pasos más cortos, braceo más fuerte y la vista unos metros adelante.', 'Mantén el esfuerzo y no la velocidad.', 'Bajando: inclínate un poco hacia delante y deja que los pasos sean rápidos y cortos.'],
      k: ['El mismo esfuerzo, no el mismo ritmo.', 'Pasos cortos en las dos direcciones.', 'No frenes con el talón al bajar.'],
      x: ['Mantener la zancada larga en la subida.', 'Echarse atrás en la bajada.', 'Mirar los pies.'] },
    { n: 'Repartir el esfuerzo', a: 'final', para: 'Llegar al final sin quedarte sin energía.',
      p: ['Conoce tu ritmo objetivo con la herramienta Ritmo, velocidad.', 'Sal a ese ritmo o un poco más lento, no más rápido.', 'Guarda energía para acelerar en el último tramo.'],
      k: ['Salida controlada.', 'Ritmo parejo.', 'Final más rápido.'],
      x: ['Salir demasiado rápido.', 'Cambiar el ritmo con cada rival.', 'Llegar sin poder acelerar.'] }],
  triatlon: [
    { n: 'Nadar en aguas abiertas', a: 'nado', para: 'Nadar recto sin líneas ni paredes.',
      p: ['Cada 6–10 brazadas, levanta solo los ojos hacia delante para ver la boya (orientación).', 'Respira hacia los dos lados para corregir la dirección.', 'Busca los pies de otro nadador para ir a su rebufo.'],
      k: ['Mira poco y rápido.', 'Brazada larga y tranquila.', 'Respira a los dos lados.'],
      x: ['Levantar toda la cabeza para mirar.', 'Nadar sin mirar y zigzaguear.', 'Salir demasiado rápido.'] },
    { n: 'Primera transición: del agua a la bici', a: 'transiciones', para: 'Ganar segundos sin errores.',
      p: ['Ten tu material ordenado y siempre en el mismo sitio.', 'Quítate el neopreno mientras corres hacia la bici.', 'Ponte primero el casco y abróchalo antes de tocar la bici.'],
      k: ['Casco primero.', 'Practícalo en los entrenamientos.', 'Orden fijo.'],
      x: ['Tocar la bici sin el casco abrochado (descalifica).', 'Buscar el material.', 'Montar antes de la línea.'] },
    { n: 'Segunda transición y correr tras la bici', a: 'carrera', para: 'Correr bien con las piernas cansadas.',
      p: ['Al final de la bici, sube la cadencia y suelta las piernas.', 'Baja antes de la línea y corre con la bici hasta tu sitio.', 'Empieza a correr con pasos cortos y rápidos y alarga cuando las piernas respondan.'],
      k: ['Cadencia alta al final de la bici.', 'Pasos cortos al principio.', 'Practica entrenamientos de bici y carrera seguidos.'],
      x: ['Salir a correr a tope.', 'Zancada larga con las piernas pesadas.', 'No entrenar la transición.'] },
    { n: 'Posición en la bici', a: 'bici', fig: 'bici', para: 'Ser rápido y cómodo para poder correr después.',
      p: ['Ajusta el sillín: con el pedal abajo, la rodilla queda un poco doblada.', 'Codos doblados y hombros relajados.', 'Mantén una cadencia de unas 80–95 pedaladas por minuto.'],
      k: ['Cadencia estable.', 'Tronco quieto.', 'Hombros sueltos.'],
      x: ['Sillín muy bajo o muy alto.', 'Ir con marchas muy duras.', 'Mover el tronco al pedalear.'] }],
  ciclismo: [
    { n: 'Pedalada y cadencia', a: 'pedaleo', fig: 'bici', para: 'Pedalear con eficiencia y sin castigar las piernas.',
      p: ['Ajusta el sillín: con el pedal abajo, la rodilla queda un poco doblada.', 'Empuja hacia delante arriba y hacia abajo, y arrastra el pie atrás abajo, como raspando barro.', 'En llano, busca unas 80–95 pedaladas por minuto.'],
      k: ['Pedalada redonda.', 'Cadencia estable.', 'Tronco quieto.'],
      x: ['Pedalear solo empujando hacia abajo.', 'Marchas muy duras y cadencia muy baja.', 'Mover la cadera en el sillín.'] },
    { n: 'Curvas', a: 'manejo', para: 'Tomar las curvas rápido y seguro.',
      p: ['Frena antes de la curva, no dentro.', 'Pedal exterior abajo con el peso encima y pedal interior arriba.', 'Mira la salida de la curva e inclina la bici más que el cuerpo.'],
      k: ['Frena en recto.', 'Mira la salida.', 'Pedal de fuera abajo.'],
      x: ['Frenar fuerte en mitad de la curva.', 'Pedal interior abajo: toca el suelo.', 'Mirar la rueda delantera.'] },
    { n: 'Subida', a: 'subida', para: 'Subir sin quemarte.',
      p: ['Cambia a una marcha más fácil antes de que la cuesta empiece.', 'Sentado: manos arriba del manillar, tronco relajado y cadencia estable.', 'De pie: para cambios de ritmo cortos, balanceando la bici suavemente.'],
      k: ['Cambia antes de necesitarlo.', 'Esfuerzo constante.', 'Respira profundo.'],
      x: ['Cambiar tarde, con la cadena en tensión.', 'Subir siempre de pie.', 'Empezar la subida demasiado rápido.'] },
    { n: 'Sprint', a: 'sprint', para: 'Ganar en los últimos metros.',
      p: ['Elige una marcha dura antes de lanzar el sprint.', 'De pie, manos abajo del manillar y brazos tirando.', 'Balancea la bici bajo el cuerpo y mantén la línea recta.'],
      k: ['Marcha adecuada.', 'Brazos tiran del manillar.', 'Línea recta.'],
      x: ['Cambiar de línea y poner en peligro a otros.', 'Lanzar el sprint muy lejos.', 'Mirar atrás.'] }],
  natacion: [
    { n: 'Crol: posición del cuerpo', a: 'patada', para: 'Ir más rápido ofreciendo menos resistencia.',
      p: ['Cuerpo horizontal y largo, con la cadera cerca de la superficie.', 'Cabeza neutra, mirando al fondo de la piscina.', 'Abdomen firme y rotación del cuerpo de lado a lado con cada brazada.'],
      k: ['Cadera arriba.', 'Mirada al fondo.', 'Gira el cuerpo, no solo los brazos.'],
      x: ['Llevar la cabeza alta: la cadera se hunde.', 'Nadar plano, sin girar.', 'Cuerpo flojo.'] },
    { n: 'Crol: brazada', a: 'brazada', para: 'Avanzar con cada brazada.',
      p: ['Entra con la mano delante del hombro y estira el brazo.', 'Agarra el agua con el codo alto y la mano hacia el fondo.', 'Empuja hacia atrás hasta el muslo y saca el brazo relajado.'],
      k: ['Codo alto bajo el agua.', 'Empuje largo hasta el muslo.', 'Recobro relajado.'],
      x: ['Cruzar la mano por delante de la cabeza.', 'Dejar caer el codo.', 'Sacar la mano antes de terminar el empuje.'] },
    { n: 'Respiración', a: 'respiracion', para: 'Respirar sin perder la posición.',
      p: ['Suelta el aire bajo el agua por la nariz y la boca.', 'Gira la cabeza con el cuerpo, sin levantarla, y respira por la boca.', 'Un ojo dentro del agua y vuelve rápido a mirar al fondo.'],
      k: ['Suelta el aire debajo del agua.', 'Gira, no levantes.', 'Respira a los dos lados.'],
      x: ['Aguantar el aire y soltarlo todo fuera.', 'Levantar la cabeza para respirar.', 'Respirar siempre por el mismo lado.'] },
    { n: 'Patada', a: 'patada', para: 'Estabilizar el cuerpo y ayudar a avanzar.',
      p: ['La patada nace de la cadera, con la pierna casi estirada.', 'Tobillos sueltos y puntas estiradas.', 'Patadas cortas y rápidas, sin salir mucho del agua.'],
      k: ['Desde la cadera.', 'Tobillos flexibles.', 'Patada corta.'],
      x: ['Patear doblando mucho la rodilla, como en bici.', 'Pies en flexión, como al caminar.', 'Patadas muy grandes.'] },
    { n: 'Viraje de voltereta', a: 'salidas', min: 8, para: 'Cambiar de sentido sin perder velocidad.',
      p: ['Al llegar a la pared, mete la barbilla y da una voltereta hacia delante.', 'Apoya los pies en la pared con las rodillas dobladas.', 'Empuja fuerte de espaldas o de lado, en posición de flecha, y gira mientras te deslizas.'],
      k: ['Barbilla al pecho.', 'Empuje fuerte con brazos en flecha.', 'Suelta el aire por la nariz.'],
      x: ['Llegar demasiado lejos o cerca de la pared.', 'Respirar justo antes de la voltereta.', 'Salir sin posición de flecha.'] },
    { n: 'Salida de cabeza', a: 'salidas', min: 8, para: 'Empezar rápido desde el poyete.',
      p: ['Pie adelantado con los dedos agarrando el borde y manos en el borde.', 'Al salir, empuja con las piernas y lanza los brazos hacia delante.', 'Entra en el agua por un solo agujero: manos, cabeza y cuerpo en línea.'],
      k: ['Brazos juntos y cabeza entre los brazos.', 'Entrada limpia.', 'Deslizamiento antes de nadar.'],
      x: ['Caer de plancha.', 'Levantar la cabeza al entrar.', 'Empezar a nadar antes de tiempo.'],
      ojo: 'Aprende la salida de cabeza con un entrenador y en una zona con profundidad suficiente.' }],
  pesas: [
    { n: 'Sentadilla', a: 'basicos', fig: 'trasera', para: 'La base de la fuerza de piernas.',
      p: ['Barra en la parte alta de la espalda, pies al ancho de los hombros o algo más.', 'Toma aire, aprieta el abdomen y baja con la cadera atrás y las rodillas hacia fuera.', 'Baja al menos hasta el paralelo y sube rápido sin perder la espalda recta.'],
      k: ['Rodillas en la dirección de los pies.', 'Todo el pie apoyado.', 'Espalda recta.'],
      x: ['Rodillas hacia dentro.', 'Levantar los talones.', 'Redondear la espalda abajo.'] },
    { n: 'Peso muerto', a: 'basicos', fig: 'pesoMuerto', para: 'Fuerza de la cadera y de toda la espalda.',
      p: ['Barra sobre el medio del pie, agarre justo fuera de las piernas.', 'Baja la cadera, pecho alto y espalda recta: estira los brazos y tensa la barra.', 'Empuja el suelo con las piernas y lleva la barra pegada al cuerpo hasta quedar de pie.'],
      k: ['Barra pegada a las piernas.', 'Espalda recta todo el recorrido.', 'Empuja el suelo.'],
      x: ['Redondear la espalda.', 'Tirar con los brazos.', 'Separar la barra del cuerpo.'] },
    { n: 'Press de banca', a: 'basicos', fig: 'banca', para: 'Fuerza de empuje del tren superior.',
      p: ['Tumbado, ojos debajo de la barra, escápulas juntas y pies firmes en el suelo.', 'Baja la barra controlada a la parte baja del pecho, con los codos a unos 45°.', 'Empuja hasta estirar los brazos sin despegar los glúteos.'],
      k: ['Escápulas juntas.', 'Codos a 45°.', 'Siempre con ayudante o topes.'],
      x: ['Rebotar la barra en el pecho.', 'Abrir los codos en cruz.', 'Levantar los glúteos del banco.'] },
    { n: 'Cargada (clean)', a: 'envion', fig: 'cargada', min: 12, para: 'Llevar la barra del suelo a los hombros con potencia.',
      p: ['Posición como en el peso muerto: barra pegada, espalda recta.', 'Sube la barra hasta las rodillas y luego extiende con fuerza tobillos, rodillas y cadera.', 'Mete el cuerpo debajo de la barra y recíbela en los hombros con los codos altos.'],
      k: ['La barra sube pegada.', 'La extensión explosiva la hacen las piernas.', 'Codos rápidos y altos.'],
      x: ['Tirar con los brazos antes de extender.', 'Separar la barra del cuerpo.', 'Recibir con los codos bajos.'],
      ojo: 'Aprende con una pica o una barra técnica y un entrenador antes de cargar.' },
    { n: 'Arrancada (snatch)', a: 'arrancada', min: 12, para: 'Llevar la barra del suelo a encima de la cabeza en un solo gesto.',
      p: ['Agarre ancho: la barra queda en la cadera con los brazos estirados.', 'Sube como en la cargada y extiende con fuerza.', 'Métete debajo y recibe la barra con los brazos estirados encima de la cabeza, en sentadilla.'],
      k: ['Barra pegada al cuerpo.', 'Extensión completa.', 'Brazos bloqueados arriba.'],
      x: ['La barra se aleja hacia delante.', 'Doblar los brazos arriba.', 'Tirar con los brazos.'],
      ojo: 'Aprende con una pica o una barra técnica y un entrenador antes de cargar.' },
    { n: 'Envión (jerk)', a: 'envion', min: 12, para: 'Llevar la barra de los hombros a encima de la cabeza.',
      p: ['Barra en los hombros, codos un poco adelante.', 'Flexiona un poco las rodillas con el tronco recto y extiende con fuerza.', 'Métete debajo con un paso de tijera y bloquea los brazos arriba.'],
      k: ['Flexión corta y recta.', 'Piernas primero, brazos después.', 'Brazos bloqueados.'],
      x: ['Inclinar el tronco en la flexión.', 'Empujar solo con los brazos.', 'Tijera muy corta.'] }],
  combate: [
    { n: 'Guardia y desplazamientos', a: 'guardia', fig: 'sombra', para: 'Estar protegido y listo para atacar o defender.',
      p: ['Pies al ancho de los hombros, uno adelantado y de lado, rodillas un poco dobladas.', 'Manos arriba protegiendo la cara, codos cerca del cuerpo y barbilla baja.', 'Muévete con pasos cortos sin cruzar los pies: el pie que va hacia el lado se mueve primero.'],
      k: ['Manos arriba.', 'Barbilla abajo.', 'Pies sin cruzar.'],
      x: ['Bajar las manos.', 'Cruzar los pies.', 'Pies en línea, sin equilibrio.'] },
    { n: 'Golpe directo', a: 'ataque', fig: 'sombra', para: 'El golpe más rápido y el que abre las combinaciones.',
      p: ['Desde la guardia, estira el brazo delantero recto hacia el objetivo.', 'Gira el puño al final y avanza un poco con el pie delantero.', 'Vuelve rápido a la guardia por el mismo camino.'],
      k: ['Recto y rápido.', 'La otra mano protege la cara.', 'Vuelve a la guardia.'],
      x: ['Bajar la mano que no golpea.', 'Lanzar el golpe en curva.', 'Dejar el brazo estirado.'] },
    { n: 'Golpe de potencia', a: 'ataque', fig: 'sombra', para: 'El golpe fuerte que nace de las piernas.',
      p: ['Desde la guardia, gira el pie de atrás y la cadera hacia el objetivo.', 'El brazo de atrás sale recto, con el hombro protegiendo la barbilla.', 'Vuelve a la guardia girando de nuevo.'],
      k: ['La fuerza nace de las piernas y la cadera.', 'Gira el pie de atrás.', 'Respira al golpear.'],
      x: ['Golpear solo con el brazo.', 'Inclinarse hacia delante y perder el equilibrio.', 'Dejar la cara descubierta.'] },
    { n: 'Defensa y esquiva', a: 'defensa', para: 'Evitar el golpe y quedar listo para contraatacar.',
      p: ['Bloquea con los guantes y los antebrazos, sin cerrar los ojos.', 'Esquiva moviendo la cabeza fuera de la línea con un pequeño giro del tronco.', 'Contraataca nada más defender.'],
      k: ['Ojos abiertos.', 'Movimientos cortos.', 'Defensa y contraataque juntos.'],
      x: ['Cerrar los ojos.', 'Esquivar hacia atrás sin moverse de la línea.', 'Quedarse quieto tras defender.'] },
    { n: 'Caída hacia atrás (ukemi)', a: 'agarre', para: 'Caer sin hacerte daño en judo, lucha o jiu-jitsu.',
      p: ['Desde de pie, baja doblando las rodillas y siéntate cerca de los talones.', 'Rueda sobre la espalda redondeada con la barbilla pegada al pecho.', 'Golpea el tatami con los brazos estirados a unos 45° del cuerpo para repartir el golpe.'],
      k: ['Barbilla al pecho.', 'Espalda redondeada.', 'Brazos golpean el suelo.'],
      x: ['Dejar que la cabeza toque el suelo.', 'Apoyar las manos para frenar.', 'Caer con la espalda recta.'],
      ojo: 'Practícalo siempre sobre tatami y con un entrenador.' }],
  gimnasia: [
    { n: 'Posiciones de cuerpo', a: 'posiciones', para: 'Las formas de cuerpo que se usan en todos los elementos.',
      p: ['Carpa: piernas juntas y estiradas, tronco doblado hacia ellas.', 'Agrupado: rodillas al pecho, abrazadas.', 'Hueco: tumbado boca arriba, lumbar pegada al suelo y brazos y piernas un poco levantados.'],
      k: ['Puntas estiradas.', 'Abdomen firme.', 'Piernas juntas.'],
      x: ['Arquear la lumbar en el hueco.', 'Separar las piernas.', 'Pies en flexión.'] },
    { n: 'Rol hacia delante', a: 'acrobacia', para: 'El primer elemento acrobático.',
      p: ['De cuclillas, apoya las manos delante, al ancho de los hombros.', 'Mete la barbilla al pecho y levanta la cadera.', 'Rueda sobre la espalda redondeada y levántate sin apoyar las manos.'],
      k: ['Barbilla al pecho.', 'Apoya la nuca, no la cabeza.', 'Espalda redonda.'],
      x: ['Apoyar la cabeza.', 'Abrir las piernas.', 'Usar las manos para levantarse.'] },
    { n: 'Rueda lateral', a: 'acrobacia', para: 'Un giro lateral apoyando manos y pies en línea.',
      p: ['De frente a la línea, brazos arriba y un pie adelantado.', 'Apoya una mano y luego la otra en la línea mientras las piernas pasan por arriba, abiertas.', 'Cae primero un pie y luego el otro, terminando de lado a la línea.'],
      k: ['Todo sobre una línea.', 'Piernas estiradas y abiertas.', 'Brazos firmes.'],
      x: ['Doblar los brazos.', 'Piernas dobladas.', 'Salirse de la línea.'] },
    { n: 'Parada de manos', a: 'acrobacia', min: 8, para: 'Base de muchos elementos de la gimnasia.',
      p: ['Apoya las manos al ancho de los hombros con los dedos abiertos.', 'Empuja el suelo con los hombros pegados a las orejas.', 'Sube las piernas juntas hasta que el cuerpo quede recto, como una línea.'],
      k: ['Empuja el suelo.', 'Cuerpo en línea.', 'Mira las manos.'],
      x: ['Arquear la espalda.', 'Doblar los brazos.', 'Hombros flojos.'],
      ojo: 'Empieza contra la pared o con ayuda de un entrenador.' },
    { n: 'Aterrizajes', a: 'aterrizajes', fig: 'aterrizaje', para: 'Caer con control y protegiendo las rodillas.',
      p: ['Cae sobre la parte delantera de los pies y baja los talones.', 'Dobla tobillos, rodillas y cadera a la vez, con las rodillas sobre los pies.', 'Quédate quieto 2 segundos con los brazos arriba.'],
      k: ['Rodillas sobre los pies.', 'Caída silenciosa.', 'Quieto al final.'],
      x: ['Caer con las piernas rectas.', 'Rodillas hacia dentro.', 'Dar pasos al caer.'] }],
  beisbol: [
    { n: 'Lanzamiento por encima del hombro', a: 'lanzamiento', para: 'Lanzar fuerte y preciso, el gesto que usan todos los jugadores.',
      p: ['Agarra la pelota con los dedos, no con la palma.', 'Ponte de lado al objetivo y lleva el brazo atrás con el codo a la altura del hombro.', 'Da un paso hacia el objetivo, gira la cadera y luego el tronco, y suelta la pelota delante con la muñeca.'],
      k: ['De lado al objetivo.', 'Codo a la altura del hombro.', 'Paso, cadera y brazo, en ese orden.'],
      x: ['Lanzar de frente, solo con el brazo.', 'Codo bajo.', 'Paso hacia un lado y no hacia el objetivo.'],
      ojo: 'En jóvenes, respeta los límites de lanzamientos por día y los días de descanso de tu liga.' },
    { n: 'Bateo', a: 'bateo', para: 'Golpear la pelota con potencia y control.',
      p: ['Pies algo más abiertos que los hombros, rodillas dobladas y bate atrás, a la altura del hombro.', 'Da un pequeño paso hacia el lanzador manteniendo las manos atrás.', 'Gira la cadera y lleva el bate en línea a la pelota, delante del cuerpo, y termina el swing.'],
      k: ['Ojos en la pelota.', 'La cadera gira primero.', 'Golpea delante del cuerpo.'],
      x: ['Adelantar las manos con el paso.', 'Abrir el hombro antes de tiempo.', 'Levantar la cabeza.'] },
    { n: 'Fildeo de rodado', a: 'fildeo', para: 'Atrapar una pelota que viene por el suelo.',
      p: ['Ve hacia la pelota y baja con las piernas abiertas.', 'Guante abierto en el suelo delante del cuerpo, la otra mano encima.', 'Atrapa, lleva la pelota al pecho y lanza.'],
      k: ['Bajo y con las piernas.', 'Guante delante.', 'Dos manos.'],
      x: ['Esperar la pelota quieto.', 'Atrapar con las piernas rectas.', 'Guante detrás o al lado del cuerpo.'] },
    { n: 'Atrapar una elevada', a: 'fildeo', para: 'Atrapar una pelota alta.',
      p: ['Busca la pelota y corre al sitio donde va a caer.', 'Colócate un poco detrás para atraparla avanzando.', 'Atrapa con el guante por encima de la cabeza y cubre con la otra mano.'],
      k: ['Corre al sitio, no mirando la pelota todo el rato.', 'Atrapa avanzando.', 'Dos manos.'],
      x: ['Retroceder de espaldas.', 'Atrapar a la altura de la cintura.', 'Llegar tarde y saltar.'] },
    { n: 'Corrido de bases', a: 'bases', para: 'Llegar a la base lo antes posible.',
      p: ['Sal tras batear sin mirar la pelota.', 'Para seguir a la siguiente base, abre la curva antes y pisa la esquina interior de la base.', 'Mira al entrenador de base para saber si sigues o paras.'],
      k: ['Sal rápido.', 'Curva abierta antes de la base.', 'Pisa la esquina interior.'],
      x: ['Quedarse mirando la pelota.', 'Frenar antes de la primera base.', 'Curvas muy cerradas.'] }],
  patinaje: [
    { n: 'Posición básica', a: '', para: 'La postura que te da velocidad y equilibrio.',
      p: ['Rodillas dobladas a unos 90–110° y tobillos hacia delante.', 'Tronco inclinado y casi horizontal, espalda recta.', 'El peso en el centro del patín, ni en la punta ni en el talón.'],
      k: ['Bajo.', 'Espalda recta.', 'Peso en el centro.'],
      x: ['Ir demasiado de pie.', 'Espalda redondeada.', 'Peso en la punta.'] },
    { n: 'Empuje lateral', a: '', para: 'Avanzar empujando hacia el lado.',
      p: ['Empuja hacia el lado, no hacia atrás, con todo el patín.', 'Estira la pierna del todo y recógela bajo el cuerpo.', 'Pasa el peso de una pierna a otra con ritmo.'],
      k: ['Empuje hacia el lado.', 'Extensión completa.', 'Recoge la pierna rápido.'],
      x: ['Empujar con la punta hacia atrás.', 'Empuje corto.', 'Ponerse de pie entre empujes.'] },
    { n: 'Curva con cruce', a: '', para: 'Mantener la velocidad en la curva.',
      p: ['Inclina el cuerpo hacia el interior de la curva.', 'El pie de fuera cruza por delante del de dentro.', 'Los dos pies empujan hacia el exterior.'],
      k: ['Inclínate hacia dentro.', 'Cruza por delante.', 'Mira la salida.'],
      x: ['Ponerse de pie en la curva.', 'Dejar de empujar.', 'Mirar los patines.'] },
    { n: 'Salida', a: '', para: 'Arrancar rápido desde parado.',
      p: ['Pies abiertos en V y rodillas muy dobladas.', 'Primeros pasos cortos y rápidos, casi corriendo sobre las puntas.', 'Pasa poco a poco al empuje lateral largo.'],
      k: ['Pasos cortos al principio.', 'Cuerpo bajo e inclinado.', 'Brazos activos.'],
      x: ['Empujes largos desde el principio.', 'Levantarse enseguida.', 'Brazos quietos.'] }],
  bmx: [
    { n: 'Posición de ataque', a: '', para: 'La postura de pie que te da control en la pista.',
      p: ['De pie sobre los pedales, con los pedales a la misma altura.', 'Rodillas y codos doblados, como un muelle.', 'Cadera atrás y mirada al frente, varios metros adelante.'],
      k: ['Codos y rodillas doblados.', 'Mira lejos.', 'Pedales nivelados.'],
      x: ['Ir con brazos y piernas rectos.', 'Mirar la rueda delantera.', 'Sentarse en el sillín.'] },
    { n: 'Salida de la rampa', a: '', para: 'Salir rápido cuando cae la puerta.',
      p: ['Pedal delantero arriba, a unas 2 en punto, y el peso hacia atrás.', 'Cuando la puerta empieza a caer, lleva el peso adelante y empuja el pedal.', 'Primeros pedaleos de pie y con fuerza, con los brazos tirando del manillar.'],
      k: ['Reacciona al ritmo de la puerta.', 'Peso atrás y luego adelante.', 'Brazos tiran.'],
      x: ['Empujar contra la puerta.', 'Arrancar sentado.', 'Mirar la puerta en vez de la pista.'] },
    { n: 'Pump', a: '', para: 'Ganar velocidad sin pedalear usando los saltos y las bajadas.',
      p: ['Al subir una rampa, deja que la bici suba hacia ti doblando brazos y piernas.', 'En la bajada, empuja la bici hacia el suelo estirando brazos y piernas.', 'Repite el gesto con ritmo en cada desnivel.'],
      k: ['Absorbe al subir.', 'Empuja al bajar.', 'Con ritmo.'],
      x: ['Ir rígido.', 'Empujar en la subida.', 'Perder el ritmo.'] },
    { n: 'Curva con peralte', a: '', para: 'Pasar la curva sin perder velocidad.',
      p: ['Entra por arriba y baja hacia dentro en la salida.', 'Inclina la bici y mira la salida de la curva.', 'Pedalea en la salida si hay sitio.'],
      k: ['Mira la salida.', 'Línea limpia.', 'Inclina la bici.'],
      x: ['Frenar en la curva.', 'Mirar la rueda.', 'Cerrar la línea a otros.'] }],
  general: [
    { n: 'Sentadilla', a: 'patrones', fig: 'sentadilla', para: 'El patrón de piernas para levantarte, saltar y frenar.',
      p: ['Pies al ancho de los hombros y brazos al frente.', 'Baja llevando la cadera atrás y abajo hasta el paralelo.', 'Sube empujando el suelo con todo el pie.'],
      k: ['Rodillas en la dirección de los pies.', 'Todo el pie apoyado.', 'Pecho alto.'],
      x: ['Rodillas hacia dentro.', 'Levantar los talones.', 'Redondear la espalda.'] },
    { n: 'Bisagra de cadera', a: 'patrones', fig: 'bisagra', para: 'Doblarte desde la cadera para levantar cosas sin cargar la espalda.',
      p: ['De pie, rodillas un poco dobladas.', 'Lleva la cadera atrás como si cerraras una puerta con el trasero, con la espalda recta.', 'Vuelve arriba empujando la cadera hacia delante.'],
      k: ['La cadera va atrás.', 'Espalda recta.', 'Aprieta los glúteos al subir.'],
      x: ['Redondear la espalda.', 'Doblar mucho las rodillas: se convierte en sentadilla.', 'Arquear la lumbar arriba.'] },
    { n: 'Flexión de brazos', a: 'patrones', fig: 'flexion', para: 'El patrón de empuje del tren superior.',
      p: ['Manos un poco más abiertas que los hombros y cuerpo recto.', 'Baja el pecho hasta casi tocar el suelo, con los codos a unos 45°.', 'Empuja hasta estirar los brazos.'],
      k: ['Cuerpo recto como una tabla.', 'Codos a 45°.', 'Abdomen firme.'],
      x: ['Dejar caer la cadera.', 'Abrir los codos en cruz.', 'Bajar poco.'] },
    { n: 'Remo', a: 'patrones', fig: 'remo', para: 'El patrón de tirón que equilibra el empuje y cuida la espalda.',
      p: ['Apoya una mano y una rodilla en un banco, con la espalda recta.', 'Tira de la mancuerna hacia la cadera con el codo pegado.', 'Baja controlado.'],
      k: ['Escápula atrás.', 'Codo pegado.', 'Espalda recta.'],
      x: ['Girar el tronco.', 'Tirar con impulso.', 'Encoger el hombro.'] },
    { n: 'Carrera', a: 'coordinacion', fig: 'trote', para: 'Correr con buena postura y menos impacto.',
      p: ['Cuerpo erguido y relajado.', 'Apoya el pie debajo de la cadera.', 'Braceo de delante a atrás con los codos doblados.'],
      k: ['Apoyo debajo del cuerpo.', 'Relajado.', 'Brazos activos.'],
      x: ['Talón muy por delante.', 'Hombros tensos.', 'Cruzar los brazos.'] },
    { n: 'Aterrizaje de un salto', a: 'coordinacion', fig: 'aterrizaje', para: 'Caer seguro y proteger las rodillas.',
      p: ['Cae sobre la parte delantera de los pies y baja los talones.', 'Dobla tobillos, rodillas y cadera, con las rodillas sobre los pies.', 'Quédate estable 2 segundos.'],
      k: ['Caída silenciosa.', 'Rodillas sobre los pies.', 'Estable.'],
      x: ['Caer rígido.', 'Rodillas hacia dentro.', 'Dar pasos al caer.'] }]
};

// ---------- figuras animadas de los gestos (mismo dibujo que las guías de ejercicios de guia.js) ----------
// bola: posición del balón en cada fotograma: [x, y], [articulación, dx, dy] o null (en las manos)
if (typeof EJ_ESC === 'object') {
  EJ_ESC.red = '<path d="M84 34V112" class="eaL" stroke-width="2"/><rect x="82" y="34" width="4" height="22" class="eaP"/>';
  EJ_ESC_BOX.red = [80, 32, 88, 112];
}
const DEP_ANIM = {
  vbRecep: { d: 2.2, pr: 'mb', k: [{ tr: 30, t1: 75, k1: 95, t2: 60, k2: 85, f1: 10, f2: 10, u1: 55, e1: 0, u2: 53, e2: 0, hd: -25 },
    { tr: 25, t1: 60, k1: 75, t2: 48, k2: 65, u1: 62, e1: 0, u2: 60, e2: 0, hd: -20 }, { tr: 16, t1: 32, k1: 38, t2: 24, k2: 32, f1: 20, f2: 20, u1: 76, e1: 0, u2: 74, e2: 0, hd: -15 }],
    bola: [[118, 40], ['W1', 2, -6], [100, 6]] },
  vbColoca: { d: 2, pr: 'mb', k: [{ tr: 6, t1: 45, k1: 70, t2: 35, k2: 65, u1: 128, e1: 62, u2: 126, e2: 62, hd: -15 },
    { tr: 2, t1: 12, k1: 14, t2: 8, k2: 10, f1: 20, f2: 20, u1: 160, e1: 22, u2: 158, e2: 22, hd: -15 }, { tr: 2, t1: 6, k1: 6, t2: 4, k2: 6, f1: 25, f2: 25, u1: 172, e1: 8, u2: 170, e2: 8, hd: -15 }],
    bola: [['W1', 2, -8], ['W1', 2, -9], [84, -18]] },
  vbSaqueAbajo: { d: 2.2, pr: 'mb', k: [{ tr: 25, t1: -15, k1: 10, f1: 20, t2: 22, k2: 25, u1: -45, e1: 0, u2: 50, e2: 20 },
    { tr: 20, t1: -18, k1: 12, f1: 30, t2: 18, k2: 20, u1: 30, e1: 0, u2: 25, e2: 20 }, { tr: 8, t1: -25, k1: 15, f1: 40, t2: 10, k2: 8, u1: 115, e1: 5, u2: 10, e2: 20 }],
    bola: [['W2', 3, -5], ['W1', 5, -2], [124, 28]] },
  vbSaqueTenis: { d: 2.6, pr: 'mb', k: [{ tr: -4, t1: -12, k1: 8, t2: 18, k2: 15, u1: 195, e1: 75, u2: 165, e2: 0 },
    { tr: -8, t1: -14, k1: 10, t2: 16, k2: 12, u1: 205, e1: 90, u2: 160, e2: 0 }, { tr: 6, t1: -14, k1: 6, f1: 20, t2: 14, k2: 8, u1: 172, e1: 4, u2: 50, e2: 30 },
    { tr: 14, t1: -20, k1: 8, f1: 30, t2: 12, k2: 10, u1: 100, e1: 10, u2: 20, e2: 30 }],
    bola: [['W2', 0, -10], ['W2', 6, -32], ['W1', 4, -6], [126, 40]] },
  vbEntrada: { d: 2.4, k: [{ tr: 10, t1: 25, k1: 15, t2: -20, k2: 40, f2: 20, u1: 30, e1: 70, u2: -20, e2: 70, dx: -36 },
    { tr: 24, t1: 45, k1: 40, t2: -35, k2: 30, f2: 30, u1: -68, e1: 10, u2: -70, e2: 10, dx: -12, up: 4 },
    { tr: 34, t1: 62, k1: 100, t2: 56, k2: 96, u1: -80, e1: 5, u2: -82, e2: 5, dx: 6 },
    { tr: 0, t1: 0, k1: 10, t2: 5, k2: 15, f1: 50, f2: 50, u1: 175, e1: 5, u2: 172, e2: 5, dx: 12, up: 28 }] },
  vbAtaque: { d: 2.4, pr: 'mb', k: [{ tr: -2, t1: 10, k1: 30, t2: 0, k2: 40, f1: 40, f2: 40, u1: 170, e1: 10, u2: 168, e2: 10, up: 22 },
    { tr: -12, t1: -10, k1: 70, t2: 5, k2: 60, f1: 40, f2: 40, u1: 205, e1: 90, u2: 140, e2: 0, up: 26 },
    { tr: 8, t1: 15, k1: 40, t2: 5, k2: 30, f1: 40, f2: 40, u1: 172, e1: 4, u2: 60, e2: 40, up: 24 },
    { tr: 25, t1: 40, k1: 62, t2: 34, k2: 56, u1: 60, e1: 10, u2: 30, e2: 30 }],
    bola: [['H', 22, -26], ['H', 20, -22], ['W1', 5, -5], [126, 104]] },
  vbBloqueo: { d: 2.4, esc: 'red', k: [{ tr: 4, t1: 20, k1: 25, t2: 20, k2: 25, u1: 95, e1: 85, u2: 93, e2: 85 },
    { tr: 15, t1: 55, k1: 82, t2: 55, k2: 82, u1: 90, e1: 88, u2: 88, e2: 88 },
    { tr: 10, t1: 0, k1: 5, t2: 2, k2: 8, f1: 45, f2: 45, u1: 142, e1: 0, u2: 139, e2: 0, up: 26 },
    { tr: 12, t1: 45, k1: 70, t2: 45, k2: 70, u1: 100, e1: 80, u2: 98, e2: 80 }] },
  ftPase: { d: 2, pr: 'mb', ref: 'A2', k: [{ tr: -4, t2: 8, k2: 12, t1: -40, k1: 95, f1: 30, u1: 30, e1: 30, u2: -40, e2: 30 },
    { tr: 0, t1: 25, k1: 12, f1: 0, t2: 6, k2: 16, u1: -20, e1: 30, u2: 40, e2: 30 }, { tr: -8, t1: 62, k1: 10, f1: 0, t2: 6, k2: 12, u1: -40, e1: 30, u2: 50, e2: 30 }],
    bola: [['A2', 16, -4], ['T1', 6, -3], [124, 104]] },
  bbTiro: { d: 2.4, pr: 'mb', k: [{ tr: 8, t1: 40, k1: 70, t2: 40, k2: 70, u1: 60, e1: 120, u2: 55, e2: 110 },
    { tr: 2, t1: 5, k1: 10, t2: 5, k2: 10, f1: 40, f2: 40, u1: 150, e1: 60, u2: 140, e2: 70, up: 10 },
    { tr: 0, t1: 0, k1: 5, t2: 2, k2: 8, f1: 45, f2: 45, u1: 166, e1: 14, u2: 140, e2: 40, up: 14 },
    { tr: 6, t1: 25, k1: 40, t2: 25, k2: 40, u1: 160, e1: 30, u2: 110, e2: 40 }],
    bola: [['W1', 3, -7], ['W1', 2, -8], [96, -12], [120, -30]] } };
function depAnimIni() {
  if (typeof EJ_ANIM !== 'object' || depAnimIni.ok) return; depAnimIni.ok = 1;
  const r = n => Math.round(n * 10) / 10;
  for (const [k, A] of Object.entries(DEP_ANIM)) {
    if (A.bola) { const F = ejFrames(A); A.bola = A.bola.map((b, i) => b && typeof b[0] === 'string' ? [r(F[i][b[0]][0] + (b[1] || 0)), r(F[i][b[0]][1] + (b[2] || 0))] : b); }
    EJ_ANIM[k] = A;
  }
  Object.values(DEP_L).flat().forEach(l => { if (l.fig && EJ_ANIM[l.fig]) EJ_ANIM_DE['dep:' + l.fig] = l.fig; });
}

// ---------- pantalla «Tu deporte» (Más › Tu deporte) ----------
const DEPV = { sp: null, tab: 'p', abierta: null };   // deporte que se está mirando (si no, el del atleta), pestaña y lección abierta
const depT = s => s;
const depMin = n => /^[A-Z]{2}/.test(n) ? n : n[0].toLowerCase() + n.slice(1);   // «de voleibol», pero «de BMX»   // el texto se escribe en español y el diccionario de la página lo traduce al mostrarlo (i18n/en.json, pt.json)
function depIr(act) {
  const [k, v] = [act.slice(0, 1), act.slice(2)];
  if (k === 'j' || k === 's') { vIr(k === 'j' ? 'jump' : 'sprint'); const e = $(k === 'j' ? '#type' : '#sTest');
    if (e && [...e.options].some(o => o.value === v)) { e.value = v; e.dispatchEvent(new Event('change')); } return; }
  if (k === 'm') { vIr(v); return; }
  setMode('tools'); const t = TOOLS.find(x => x.t.startsWith(v)); if (t) { toolUsada(t.t); toolOpen(t); }
}
function depEjHtml(E, sp, cat) {   // «{n}» jugadores por equipo y «{c}» tamaño del campo, como en las clases
  const n = Math.max(2, Math.min(5, CL_CAT[cat]?.jug || 5)), c = typeof clCampo === 'function' ? clCampo(CL_AREA[sp] ? sp : 'futbol', n) : '';
  const pon = x => String(x).replace(/\{n\}/g, n).replace(/\{c\}/g, c || 'un espacio reducido');
  return `<ul class="depEj">${E.map(x => `<li><b>${esc(pon(x[0]))}</b><span>${esc(pon(x[1]))}</span></li>`).join('')}</ul>`;
}
function depLecHtml(sp, l, i, a) {
  const cat = a?.age ? clCatDeEdad(a.age) : 'adu', li = A => A.map(s => `<li>${esc(s)}</li>`).join('');
  const solo = l.a && typeof clSoloPara === 'function' ? clSoloPara(sp, l.a, cat).slice(0, 2) : [], eq = l.a && typeof clAspEj === 'function' ? clAspEj(sp, l.a, cat).filter(x => !solo.some(y => y[0] === x[0])) : [];
  const joven = l.min && a?.age && a.age < l.min;
  const fig = l.fig && EJ_ANIM_DE['dep:' + l.fig] ? ejAnim('dep:' + l.fig, 'depFig') : '';
  return `<details class="depLec" data-dl="${i}"${DEPV.abierta === sp + i ? ' open' : ''}><summary><span class="depN">${i + 1}</span><span><b>${esc(l.n)}</b><small>${esc(l.para)}</small></span></summary><div class="depLecC">`
    + (joven ? `<p class="depOjo">${esc(depT('Recomendado desde los {} años.').replace('{}', l.min))} ${esc(depT('Antes, practica los gestos más sencillos de esta lista.'))}</p>` : '')
    + fig
    + `<div class="ejGuia"><p class="ejGt">${esc(depT('Cómo se hace'))}</p><ol class="ejPasosL">${li(l.p)}</ol>`
    + `<p class="ejGt">${esc(depT('Puntos clave'))}</p><ul class="ejOk">${li(l.k)}</ul><p class="ejGt">${esc(depT('Errores comunes'))}</p><ul class="ejMal">${li(l.x)}</ul></div>`
    + (l.ojo ? `<p class="depOjo">${esc(l.ojo)}</p>` : '')
    + (solo.length ? `<p class="ejGt">${esc(depT('Para practicarlo solo'))}</p>${depEjHtml(solo.slice(0, 2), sp, cat)}` : '')
    + (eq.length ? `<p class="ejGt">${esc(depT('Para practicarlo con el equipo'))}</p>${depEjHtml(eq.slice(0, 2), sp, cat)}` : '')
    + `<div class="vBtns izq"><button data-dgo="t:Vídeos para el entrenador"><svg class="ic" aria-hidden="true"><use href="#i-video"/></svg>${esc(depT('Grábate y envíalo a tu entrenador'))}</button></div>`
    + `</div></details>`;
}
function depFila(act, n, d, btn) {
  return `<button class="depFila" data-dgo="${esc(act)}"><span><b>${esc(n)}</b><small>${esc(d)}</small></span><em>${esc(btn)}</em><svg class="ic chev" aria-hidden="true"><use href="#i-chev"/></svg></button>`;
}
function depDibuja() {
  const box = document.getElementById('depBox'); if (!box) return;
  depAnimIni();
  const a = athlete(), mio = sportOf(a), sp = okSport(DEPV.sp) || mio, S = SPORTS[sp], D = DEP[sp], L = DEP_L[sp] || [];
  const opts = `<option value="">${esc(depT('Elige un deporte'))}</option>` + Object.entries(SPORTS).map(([k, x]) => `<option value="${k}"${k === sp ? ' selected' : ''}>${esc(x.n)}</option>`).join('');
  let h = `<div class="depTop"><label>${esc(depT('Deporte'))}<select id="depSel">${opts}</select></label>`
    + (a && sp && sp !== mio ? `<button id="depMio" class="mark">${esc(perf === 'atleta' ? depT('Es mi deporte') : depT('Guardar como su deporte'))}</button>` : '') + `</div>`;
  if (!sp || !D) {
    h += `<div class="vacio depVacio"><span class="vIco" aria-hidden="true"><svg class="ic"><use href="#i-trofeo"/></svg></span><b>${esc(depT('Elige tu deporte'))}</b><p>${esc(depT('Te diré qué pruebas y herramientas de Ímpetu te sirven y cómo se hacen los gestos técnicos de tu deporte.'))}</p>`
      + (a ? `<div class="vBtns"><button id="depElegir" class="mark set">${esc(depT('Elegir deporte'))}</button></div>` : '') + `</div>`;
    box.innerHTML = h; depEnlaza(a); return;
  }
  const tabs = [['p', 'Pruebas', D.p.length], ['h', 'Herramientas', D.h.length + DEP_SIEMPRE.length], ['t', 'Técnica', L.length]];
  h += `<div class="depTabs" role="tablist">${tabs.map(([k, n, c]) => `<button role="tab" data-dtab="${k}" aria-selected="${DEPV.tab === k}">${esc(depT(n))}<small>${c}</small></button>`).join('')}</div>`;
  if (DEPV.tab === 'p') {
    h += `<p class="mut depIntro">${esc(depT('Las pruebas que más dicen de un deportista de {}. Repítelas cada 6 a 8 semanas, en las mismas condiciones, para ver si mejoras.').replace('{}', depMin(S.n)))}</p>`
      + `<div class="depLista">${D.p.map(([k, d]) => DEP_T[k] ? depFila(DEP_T[k][1], DEP_T[k][0], d, depT('Medir')) : '').join('')}</div>`;
  } else if (DEPV.tab === 'h') {
    h += `<p class="mut depIntro">${esc(depT('Herramientas de Ímpetu que te ayudan a entrenar mejor en {}.').replace('{}', depMin(S.n)))}</p>`
      + `<div class="depLista">${D.h.map(([n, d]) => depFila('t:' + n, n, d, depT('Abrir'))).join('')}${DEP_SIEMPRE.map(([k, n, d]) => depFila(k, n, d, depT('Abrir'))).join('')}</div>`;
  } else {
    h += `<p class="mut depIntro">${esc(depT('Aprende cada gesto así: primero despacio y bien, después rápido y, al final, con un rival o dentro del juego. Corrige un solo detalle cada vez.'))}</p>`
      + (L.length ? `<div class="depLecs">${L.map((l, i) => depLecHtml(sp, l, i, a)).join('')}</div>` : '');
  }
  box.innerHTML = h; depEnlaza(a);
}
function depEnlaza(a) {
  const box = document.getElementById('depBox');
  $('#depSel').onchange = e => { DEPV.sp = e.target.value || null; DEPV.abierta = null; depDibuja(); };
  if ($('#depMio')) $('#depMio').onclick = async () => { const v = okSport(DEPV.sp); if (!v || !a) return;
    a.sport = v; a.u = Date.now(); persist(); renderAthletes(); refresh(); DEPV.sp = null;
    const c = perf === 'atleta' && coach(); if (c && a.id === c.aid) try { await rpc('sl_athlete_sport', { token: c.tok, sport: v }); } catch {}
    depDibuja(); };
  if ($('#depElegir')) $('#depElegir').onclick = () => editSport(a);
  box.querySelectorAll('[data-dtab]').forEach(b => b.onclick = () => { DEPV.tab = b.dataset.dtab; depDibuja(); });
  box.querySelectorAll('[data-dgo]').forEach(b => b.onclick = () => depIr(b.dataset.dgo));
  box.querySelectorAll('details.depLec').forEach(d => d.ontoggle = () => { if (d.open) { const sp = okSport(DEPV.sp) || sportOf(athlete()); DEPV.abierta = sp + d.dataset.dl;
    box.querySelectorAll('details.depLec[open]').forEach(o => { if (o !== d) o.open = false; }); } });
}
// en la ventana de elegir deporte: qué le va a dar la app con ese deporte
function depPrevia(k) {
  const D = DEP[k], L = DEP_L[k]; if (!D) return '';
  const lst = A => A.map((x, i) => (i ? (i === A.length - 1 ? ' <span>y</span> ' : ', ') : '') + `<span>${esc(x)}</span>`).join('');
  return `<b>Con este deporte te recomiendo:</b> ${lst(D.p.map(([x]) => DEP_T[x]?.[0]).filter(Boolean))}.`
    + (L?.length ? `<br><b>Técnica:</b> ${lst(L.map(l => l.n))}.` : '');
}
depDibuja();
