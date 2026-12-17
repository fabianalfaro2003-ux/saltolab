// ---------- Clase: categorías de edad, aspectos técnicos por deporte y técnica con físico en los mismos ejercicios ----------
// Etapas: desarrollo a largo plazo (Balyi y Hamilton 2004), modelo de desarrollo físico juvenil (Lloyd y Oliver 2012),
// formatos de juego reducido por edad (FIFA Grassroots; FIBA mini), cabeceo limitado en menores (US Soccer 2016).
// Entrenamiento integrado y juegos reducidos para la condición física (Hill-Haas 2011; Buchheit y Laursen 2013; Halouani 2014).

// b: grupo de edad que usa el generador físico; max: minutos máximos de una clase; jug: jugadores por equipo como máximo en los juegos
const CL_CAT = {
  sub8: { n: 'Sub-8 (5–7 años)', b: 'inf', max: 60, jug: 3, et: 'Descubrir jugando',
    t: 'Sub-8: correr, saltar, lanzar, atrapar y equilibrarse jugando. Partidos de 3 contra 3 o 4 contra 4, todos tocan mucho el balón, sin posiciones fijas y con pausas para beber.' },
  sub10: { n: 'Sub-10 (8–9 años)', b: 'inf', max: 60, jug: 4, et: 'Aprender a moverse',
    t: 'Sub-10: los gestos básicos del deporte en forma de juego, agilidad, coordinación y velocidad de reacción (buena edad para la velocidad). Juegos de 4 contra 4 o 5 contra 5.' },
  sub12: { n: 'Sub-12 (10–11 años)', b: 'inf', max: 75, jug: 5, et: 'Edad de oro de la técnica',
    t: 'Sub-12: la mejor edad para aprender técnica: muchas repeticiones del gesto dentro del juego. Fuerza con su peso y buena técnica, sin cargas.' },
  sub14: { n: 'Sub-14 (12–13 años)', b: 'juv', max: 90, jug: 6, et: 'Aprender a entrenar',
    t: 'Sub-14: técnica bajo presión y primeras ideas tácticas. Empieza el estirón: cuida el número de saltos, la fuerza con técnica y cargas ligeras, y fíjate en quién está creciendo rápido.' },
  sub16: { n: 'Sub-16 (14–15 años)', b: 'juv', max: 90, jug: 7, et: 'Entrenar para entrenar',
    t: 'Sub-16: base aeróbica, fuerza con cargas que suben poco a poco y buena técnica, velocidad máxima y táctica de equipo.' },
  sub18: { n: 'Sub-18 (16–17 años)', b: 'juv', max: 120, jug: 8, et: 'Entrenar para competir',
    t: 'Sub-18: el entrenamiento se parece cada vez más al de los adultos, más específico de cada puesto, con cargas medias y altas si la técnica es buena.' },
  adu: { n: 'Adultos (18–39 años)', b: 'adu' },
  mas: { n: 'Máster (40 años o más)', b: 'mas' }
};
// categorías antiguas (clases guardadas antes): se siguen leyendo
const CL_CAT_OLD = { inf: { n: 'Niños (hasta 11 años)', b: 'inf' }, juv: { n: 'Jóvenes (12–17 años)', b: 'juv' } };
const clCat = e => CL_CAT[e] || CL_CAT_OLD[e] || CL_CAT.adu;
const clCatDeEdad = y => y < 8 ? 'sub8' : y < 10 ? 'sub10' : y < 12 ? 'sub12' : y < 14 ? 'sub14' : y < 16 ? 'sub16' : y < 18 ? 'sub18' : y >= 40 ? 'mas' : 'adu';
const clNino = e => ['sub8', 'sub10', 'sub12', 'inf'].includes(e);

// ---------- aspectos técnicos ----------
// cada ejercicio: [nombre, cómo, trabajo (s), series, descanso (s), intensidad (0–1), vía [PCr, glu, aer] o null, marcas]
// marcas: j = juego que vale para niños; a = solo desde sub-14 (más complejo o con riesgo en niños). «{n}» jugadores por equipo, «{c}» tamaño del campo.
const CL_ASP = {
  futbol: [
    { k: 'pase', n: 'Pase y control', d: 'Pase a uno y dos toques, control orientado y apoyos al compañero.', ej: [
      ['Rondo 5 contra 2', 'Cinco por fuera a dos toques y dos en medio. Si los de medio roban, entra quien perdió el balón. Se pide control orientado hacia el lado libre.', 180, 3, 60, .65, [8, 12, 80], 'j'],
      ['Cuadrado de pases con desmarque', 'Cuatro conos en un cuadrado de 12 m: pasa, sigue tu pase y desmárcate antes de recibir. Cambia de pierna cada minuto.', 120, 3, 45, .6, [6, 10, 84], ''],
      ['Posesión {n} contra {n} con 2 comodines', 'Posesión en {c}: el equipo con balón juega con dos comodines; 10 pases seguidos valen un punto.', 180, 4, 90, .85, null, 'j']] },
    { k: 'conduccion', n: 'Conducción y regate', d: 'Llevar el balón pegado, cambiar de ritmo y superar al rival en el 1 contra 1.', ej: [
      ['Conducción por puertas', 'Muchas puertas de conos de 1 m repartidas en un cuadrado: cada uno cruza el máximo de puertas en 45 s, con las dos piernas y cambiando de dirección.', 45, 6, 45, .75, null, 'j'],
      ['Regate ante defensor pasivo', 'Amagos y cambios de ritmo (bicicleta, recorte, pisada) ante un compañero que defiende al 50 %: primero despacio y luego a toda velocidad.', 120, 3, 45, .6, [10, 12, 78], ''],
      ['1 contra 1 a portería pequeña', 'Un atacante contra un defensor en un pasillo de 10 × 15 m: regatea y marca en la miniportería. Se cambian los papeles cada vez.', 10, 8, 40, .95, null, 'j']] },
    { k: 'finalizacion', n: 'Finalización', d: 'Tiro y remate: elegir la zona, golpear con calidad y llegar al área.', ej: [
      ['Tiro tras pared', 'Pared con un compañero en la frontal del área y tiro a la primera, alternando pierna y lado. El portero trabaja de verdad.', 8, 10, 30, .9, null, 'j'],
      ['Centro y remate', 'Desde la banda, centro al área y dos rematadores atacan el primer y el segundo palo.', 10, 10, 40, .85, null, 'a'],
      ['Partido de gol rápido {n} contra {n}', 'Partido en {c} con porteros: solo vale el gol con 3 toques o menos. Muchas llegadas y muchos tiros.', 180, 4, 90, .9, null, 'j']] },
    { k: 'defensa', n: 'Defensa y presión', d: 'Defender el 1 contra 1, presionar en equipo y recuperar rápido el balón.', ej: [
      ['1 contra 1 defensivo', 'El defensor espera de perfil, con pasos cortos, y lleva al atacante hacia la banda. Gana si roba o lo saca del pasillo.', 10, 8, 40, .9, null, 'j'],
      ['Presión tras pérdida {n} contra {n}', 'Partido en {c}: el equipo que pierde el balón tiene 5 s para recuperarlo; si lo consigue, vale doble.', 180, 4, 90, .9, null, 'a'],
      ['Línea defensiva de 4', 'Cuatro defensores se mueven juntos según el balón (bascular, cerrar y salir) mientras los atacantes lo mueven de lado a lado.', 240, 3, 60, .6, [8, 10, 82], 'a']] },
    { k: 'aereo', n: 'Juego aéreo', d: 'Controlar balones altos y ganar los duelos de cabeza con buena técnica.', ej: [
      ['Control de balón aéreo', 'Balones altos con la mano o con el pie: controla con el pecho, el muslo o el pie y sal conduciendo hacia un lado.', 120, 3, 45, .55, [8, 10, 82], 'j'],
      ['Cabeceo por parejas', 'Uno lanza con la mano y el otro cabecea con la frente, ojos abiertos y cuello firme, hacia el pecho del compañero. Pocas repeticiones y balón blando.', 60, 3, 45, .5, [10, 10, 80], 'a'],
      ['Despeje y segunda jugada', 'Balones colgados desde la banda: el defensor despeja de cabeza lejos y el equipo gana la segunda jugada.', 10, 8, 40, .8, null, 'a']] },
    { k: 'transicion', n: 'Transiciones y contraataque', d: 'Pasar rápido de defender a atacar y al revés.', ej: [
      ['Contraataque 3 contra 2', 'Tres atacan a dos defensores; quien pierde el balón se queda defendiendo y entran tres nuevos.', 15, 10, 40, .95, null, 'j'],
      ['Recuperar y salir', 'El entrenador pierde un balón a propósito: el equipo lo recupera y sale en 3 pases hacia una de las dos porterías pequeñas de los lados.', 20, 8, 40, .9, null, ''],
      ['Partido de transiciones {n} contra {n}', 'Partido en {c}: al robar hay 8 s para tirar; si no, el balón pasa al otro equipo.', 180, 4, 120, .92, null, 'a']] }
  ],
  futsal: [
    { k: 'pase', n: 'Pase y control', d: 'Pase con la planta y el interior, control orientado y juego a un toque.', ej: [
      ['Rondo 4 contra 2 en espacio corto', 'Rondo en 10 × 10 m a un toque: velocidad de decisión.', 150, 3, 60, .65, [8, 14, 78], 'j'],
      ['Pases con la planta en rombo', 'Rombo de 8 m: recibir con la planta, orientar y pasar, siguiendo el pase.', 120, 3, 45, .6, [6, 10, 84], ''],
      ['Posesión {n} contra {n} + comodín', 'Posesión en {c} con un comodín: 8 pases seguidos valen un punto.', 150, 4, 90, .85, null, 'j']] },
    { k: 'conduccion', n: 'Conducción y 1 contra 1', d: 'Conducción con la planta, protección del balón y regate en poco espacio.', ej: [
      ['Conducción con la planta', 'Conducción en un cuadrado pequeño con la planta, cambios de dirección y pisadas a la señal.', 45, 6, 45, .7, null, 'j'],
      ['1 contra 1 con pivote', 'El pivote de espaldas recibe, protege y gira para encarar al defensor.', 10, 8, 40, .95, null, 'a'],
      ['1 contra 1 a portería', 'Un atacante contra un defensor desde medio campo hasta la portería con portero.', 8, 8, 40, .95, null, 'j']] },
    { k: 'finalizacion', n: 'Finalización', d: 'Tiro rápido, de puntera y al segundo palo.', ej: [
      ['Tiro tras conducción', 'Conducción corta y tiro rápido, de puntera o de interior, antes de que llegue el defensor.', 6, 10, 30, .9, null, 'j'],
      ['Segundo palo', 'Pase cruzado raso y llegada al segundo palo para empujar el balón.', 8, 10, 40, .85, null, ''],
      ['Partido a gol rápido {n} contra {n}', 'Partido en {c}: el gol con 2 toques o menos vale doble.', 150, 4, 90, .9, null, 'j']] },
    { k: 'defensa', n: 'Defensa y presión', d: 'Presión, ayudas y cambios de marca en defensa.', ej: [
      ['Defensa en rombo', 'Cuatro defensores se ayudan y cambian de marca mientras los atacantes rotan el balón.', 150, 3, 60, .7, [10, 14, 76], 'a'],
      ['Presión alta {n} contra {n}', 'Partido en {c}: si se roba en campo rival, el gol vale doble.', 150, 4, 90, .9, null, 'a'],
      ['1 contra 1 defensivo', 'El defensor cierra el centro con pasos cortos y orienta al atacante hacia la banda.', 8, 8, 40, .9, null, 'j']] },
    { k: 'transicion', n: 'Transiciones', d: 'Ataque rápido tras robo y repliegue tras pérdida.', ej: [
      ['Ataque contra defensa 3 contra 2', 'Salidas rápidas de 3 atacantes contra 2 defensores hasta finalizar; se rota.', 20, 10, 40, .95, null, 'j'],
      ['Oleadas 2 contra 1', 'Dos atacan a uno, y el defensor sale atacando contra la siguiente pareja.', 12, 10, 40, .95, null, ''],
      ['Repliegue tras pérdida', 'Al perder, todos corren por dentro hacia su campo antes de presionar.', 20, 8, 45, .9, null, 'a']] }
  ],
  baloncesto: [
    { k: 'tiro', n: 'Tiro', d: 'Mecánica de tiro, tiro tras bote y tiros libres con cansancio.', ej: [
      ['Mecánica de tiro cerca del aro', 'Tiros a una mano desde 1–2 m: codo bajo el balón, muñeca que cae y piernas que empujan.', 120, 3, 45, .45, [6, 6, 88], 'j'],
      ['Tiro tras bote', 'Uno o dos botes hacia un lado y tiro en suspensión desde 5 posiciones.', 120, 3, 60, .7, [12, 14, 74], ''],
      ['Tiros libres con cansancio', 'Carrera de ida y vuelta de la cancha y 2 tiros libres; se cuentan los aciertos.', 20, 8, 40, .8, null, '']] },
    { k: 'bote', n: 'Bote y manejo', d: 'Bote con las dos manos, cambios de mano y protección del balón.', ej: [
      ['Bote con las dos manos', 'Bote alto, bajo, cambios por delante, entre las piernas y por detrás, primero quieto y luego en movimiento.', 60, 4, 30, .55, [10, 12, 78], 'j'],
      ['Robar el balón', 'Todos botan en un círculo y tratan de quitar el balón a los demás sin perder el suyo.', 60, 4, 45, .8, [14, 20, 66], 'j'],
      ['Cambios de mano ante defensor', 'Cambio de ritmo y de mano para superar a un defensor en un pasillo de media cancha.', 8, 8, 40, .9, null, '']] },
    { k: 'pase', n: 'Pase', d: 'Pase de pecho, picado y por encima de la cabeza, y pase al compañero libre.', ej: [
      ['Pases en movimiento', 'Parejas que avanzan por la cancha pasando de pecho y picado sin botar.', 60, 4, 30, .6, [8, 12, 80], 'j'],
      ['Pasar y cortar', 'Pasa y corta hacia el aro pidiendo el balón de vuelta (dame y vete).', 10, 10, 30, .8, null, ''],
      ['Juego de pases {n} contra {n}', 'Medio campo sin botar: 5 pases seguidos valen un punto.', 150, 4, 90, .85, null, 'j']] },
    { k: 'defensa', n: 'Defensa', d: 'Posición defensiva, desplazamientos y ayudas.', ej: [
      ['Desplazamientos defensivos', 'Posición baja y desplazamientos laterales siguiendo al entrenador, sin cruzar los pies.', 20, 8, 30, .85, null, 'j'],
      ['1 contra 1 en pasillo', 'El defensor mantiene al atacante delante en un pasillo de 4 m hasta el aro.', 8, 8, 40, .95, null, ''],
      ['Ayuda y recuperación 2 contra 2', 'Dos contra dos: el defensor del lado débil ayuda y vuelve a su marca.', 20, 8, 45, .9, null, 'a']] },
    { k: 'rebote', n: 'Rebote', d: 'Bloquear el rebote y atrapar el balón arriba.', ej: [
      ['Bloqueo de rebote', 'Tras el tiro, cada defensor se gira, contacta con su atacante y lo deja detrás.', 6, 10, 30, .85, null, 'a'],
      ['Rebote y pase de salida', 'Rebote atrapado arriba con las dos manos y pase rápido al base por la banda.', 8, 8, 30, .85, null, 'j'],
      ['Rebote 3 contra 3', 'Partido en medio campo: el rebote ofensivo vale un punto extra.', 120, 4, 90, .9, null, 'a']] },
    { k: 'contraataque', n: 'Contraataque y juego sin balón', d: 'Correr la cancha, ocupar los carriles y crear ventajas sin balón.', ej: [
      ['Contraataque 3 contra 2', 'Tres atacan contra dos a lo largo de la cancha; el que defiende bien sale a atacar.', 15, 10, 45, .95, null, 'j'],
      ['Carriles de contraataque', 'Tres jugadores corren por los tres carriles y finalizan sin botar más de dos veces.', 10, 10, 40, .9, null, ''],
      ['Bloqueo directo 2 contra 2', 'El pívot pone un bloqueo al base y los dos leen la defensa para pasar, tirar o continuar.', 15, 10, 45, .85, null, 'a']] }
  ],
  voleibol: [
    { k: 'saque', n: 'Saque', d: 'Saque de abajo, de tenis o en salto, a zonas.', ej: [
      ['Saque a zonas', 'Se marcan zonas en el campo rival; cada saque busca una zona concreta.', 8, 10, 30, .6, [40, 20, 40], 'j'],
      ['Saque en salto', 'Carrera de 3 pasos, salto y saque potente. Pocas repeticiones con descanso completo.', 6, 8, 60, .95, [60, 30, 10], 'a'],
      ['Saque bajo presión', 'Cada saque fallado suma un punto al otro equipo; series de 5.', 8, 10, 30, .7, [40, 20, 40], '']] },
    { k: 'recepcion', n: 'Recepción', d: 'Antebrazos, posición baja y dirigir el balón al colocador.', ej: [
      ['Antebrazos por parejas', 'Toques de antebrazos por parejas, piernas flexionadas y brazos juntos, primero a 3 m y luego a 6 m.', 120, 3, 45, .45, [8, 8, 84], 'j'],
      ['Recepción de saque', 'Recepción de saques reales hacia la zona del colocador; cuenta las buenas.', 300, 2, 60, .55, [8, 8, 84], ''],
      ['Recepción en movimiento', 'El entrenador lanza a los lados y delante: desplazarse y recibir bien orientado.', 20, 8, 30, .8, null, '']] },
    { k: 'colocacion', n: 'Colocación', d: 'Toque de dedos limpio y colocación a cada zona de ataque.', ej: [
      ['Toque de dedos', 'Toques de dedos contra la pared y por parejas, manos en triángulo encima de la frente.', 120, 3, 45, .45, [8, 8, 84], 'j'],
      ['Colocación a zona 4 y 2', 'El colocador recibe del entrenador y coloca alternando a zona 4 y zona 2.', 180, 3, 60, .6, [10, 10, 80], ''],
      ['Colocación en carrera', 'El colocador sale corriendo desde zona 1 a su puesto y coloca.', 10, 8, 40, .8, null, 'a']] },
    { k: 'ataque', n: 'Ataque', d: 'Carrera de aproximación, salto y remate.', ej: [
      ['Aproximación sin balón', 'Carrera de 3 pasos, brazos atrás y salto con los dos pies, sin balón.', 6, 8, 45, .8, null, 'j'],
      ['Ataque con aproximación', 'Carrera de aproximación de 3 pasos, salto y remate. 6–8 remates por serie con descanso completo.', 8, 8, 60, .95, [60, 30, 10], ''],
      ['Ataque contra bloqueo', 'Remate contra uno o dos bloqueadores buscando la línea o la diagonal.', 8, 8, 60, .95, [60, 30, 10], 'a']] },
    { k: 'bloqueo', n: 'Bloqueo', d: 'Posición de manos, desplazamiento en la red y salto a tiempo.', ej: [
      ['Bloqueo en la red', 'Desplazamiento lateral junto a la red y salto con manos firmes por encima de la cinta.', 6, 8, 45, .85, null, 'a'],
      ['Bloqueo doble', 'Dos bloqueadores se juntan a tiempo frente al atacante.', 8, 8, 60, .9, null, 'a'],
      ['Juego de bloqueo', 'Sobre el banco, el entrenador ataca y el bloqueador intenta tocar el balón.', 6, 8, 45, .8, null, 'j']] },
    { k: 'defensa', n: 'Defensa en campo', d: 'Lectura del ataque, posición baja y defensa de remates.', ej: [
      ['Defensa de remates', 'El entrenador remata desde un banco y los defensores levantan el balón alto al centro.', 20, 8, 40, .85, null, ''],
      ['Caídas y planchas', 'Caídas laterales y planchas con técnica segura sobre colchoneta, luego con balón.', 20, 6, 40, .7, null, 'a'],
      ['Juego reducido {n} contra {n}', 'Partido {n} contra {n} en media cancha; puntos rápidos, rotan al ganar.', 240, 3, 90, .75, [20, 20, 60], 'j']] }
  ],
  balonmano: [
    { k: 'pase', n: 'Pase y recepción', d: 'Pase en carrera, en apoyo y en salto con buena recepción.', ej: [
      ['Pases en carrera', 'Pases y recepciones en carrera por parejas a lo largo del campo, con lanzamiento al final.', 180, 3, 60, .65, [10, 14, 76], 'j'],
      ['Pases en triángulo', 'Tres jugadores pasan y cambian de puesto siguiendo el pase, a ritmo cada vez más alto.', 120, 3, 45, .65, [8, 12, 80], ''],
      ['Juego de 10 pases {n} contra {n}', 'Posesión en {c}: 10 pases seguidos valen un punto.', 180, 4, 90, .85, null, 'j']] },
    { k: 'lanzamiento', n: 'Lanzamiento', d: 'Lanzamiento en apoyo y en salto, a las esquinas.', ej: [
      ['Lanzamiento en apoyo', 'Lanzamientos a las cuatro esquinas desde 9 m, con el brazo alto.', 6, 10, 30, .85, null, 'j'],
      ['Lanzamiento en salto', 'Tres pasos, salto y lanzamiento por encima del defensor.', 6, 10, 40, .9, null, ''],
      ['Lanzamiento desde el extremo', 'Salto hacia el área desde el extremo para abrir el ángulo y lanzar.', 6, 8, 40, .9, null, 'a']] },
    { k: 'uno', n: '1 contra 1 y fintas', d: 'Fintas, cambios de dirección y superar al defensor.', ej: [
      ['1 contra 1 en ataque', 'El atacante busca superar a su defensor en un pasillo de 6 m y lanzar.', 10, 8, 50, .95, null, 'j'],
      ['Fintas ante cono', 'Finta de paso y cambio de dirección ante un cono y luego ante un defensor pasivo.', 8, 10, 30, .8, null, 'j'],
      ['2 contra 2 en la línea de 9 m', 'Dos atacantes juegan contra dos defensores fijando y pasando.', 15, 8, 45, .9, null, 'a']] },
    { k: 'defensa', n: 'Defensa', d: 'Desplazamientos, blocaje y defensa en línea.', ej: [
      ['Desplazamientos defensivos', 'Desplazamientos laterales, salir al atacante y volver a la línea de 6 m.', 20, 8, 30, .85, null, 'j'],
      ['Defensa 6:0', 'Los seis defensores se mueven juntos según el balón, salen y vuelven a su sitio.', 180, 3, 60, .7, [10, 12, 78], 'a'],
      ['Blocaje de lanzamiento', 'El defensor salta con los brazos arriba para tapar el lanzamiento.', 6, 8, 40, .85, null, 'a']] },
    { k: 'contraataque', n: 'Contraataque', d: 'Salida rápida tras robo o parada del portero.', ej: [
      ['Contraataque directo', 'Tras la parada, el portero pasa largo al extremo que ya corre.', 8, 10, 40, .95, null, 'j'],
      ['Contraataque 3 contra 2', 'Tres atacan a dos que repliegan.', 15, 10, 45, .95, null, ''],
      ['Partido de contraataque {n} contra {n}', 'Partido en {c}: el gol de contraataque vale doble.', 180, 4, 120, .9, null, 'a']] }
  ],
  rugby: [
    { k: 'pase', n: 'Pase', d: 'Pase hacia atrás en carrera, a los dos lados y con precisión.', ej: [
      ['Pases en carrera', 'Líneas de 4 pasándose el balón hacia atrás mientras avanzan, cada vez más rápido.', 120, 4, 60, .7, [10, 15, 75], 'j'],
      ['Pase largo de giro', 'Pases de giro a 8–10 m, alternando izquierda y derecha.', 120, 3, 45, .6, [8, 12, 80], 'a'],
      ['Rugby de toque {n} contra {n}', 'Rugby de toque {n} contra {n} en {c}: al tocar, se suelta el balón y se reorganiza.', 180, 4, 120, .9, null, 'j']] },
    { k: 'placaje', n: 'Placaje seguro', d: 'Placaje con la cabeza a un lado, hombro y brazos que rodean.', ej: [
      ['Placaje de rodillas', 'De rodillas sobre colchoneta: hombro al muslo, cabeza a un lado y brazos que rodean.', 20, 6, 40, .6, null, 'a'],
      ['Placaje con escudo', 'Placaje a un escudo a baja velocidad: hombro, cabeza al lado y brazos que rodean. La técnica protege el cuello.', 30, 6, 60, .7, [30, 30, 40], 'a'],
      ['Caídas seguras', 'Caer de lado, rodar y levantarse rápido sin apoyar la mano estirada.', 20, 6, 30, .6, null, 'j']] },
    { k: 'ruck', n: 'Ruck y lucha por el balón', d: 'Llegar al ruck, limpiar y asegurar el balón.', ej: [
      ['Limpieza de ruck', 'Llegar bajo, con la espalda recta, y empujar al rival fuera del balón contra un escudo.', 15, 8, 45, .85, null, 'a'],
      ['Presentación del balón', 'El portador cae y presenta el balón hacia atrás; el apoyo llega y lo asegura.', 15, 8, 40, .8, null, 'a'],
      ['Juego de ruck {n} contra {n}', 'Partido en {c}: en cada placaje hay que formar ruck antes de seguir.', 150, 4, 120, .9, null, 'a']] },
    { k: 'defensa', n: 'Defensa en línea', d: 'Subir juntos, comunicarse y elegir a quién placar.', ej: [
      ['Subida en línea', 'Cuatro defensores suben juntos ante cinco atacantes, hablando y sin dejar huecos.', 20, 8, 45, .85, null, ''],
      ['Rugby de toque con línea', 'Rugby de toque en {c}: los defensores deben subir en línea y sin huecos.', 180, 4, 120, .85, null, 'j'],
      ['Defensa 2 contra 3', 'Dos defensores retrasan a tres atacantes hasta que llega la ayuda.', 15, 8, 45, .9, null, 'a']] },
    { k: 'pie', n: 'Juego con el pie', d: 'Patada de despeje, patada a seguir y recepción de balones altos.', ej: [
      ['Patada de despeje', 'Patada larga a la línea lateral con el empeine, alternando pie.', 10, 8, 30, .7, null, 'a'],
      ['Recepción de balón alto', 'Atrapar balones altos con los brazos en cesta y girar el cuerpo de lado.', 10, 8, 30, .6, null, 'j'],
      ['Patada a seguir', 'Patada corta por encima de la defensa y carrera para recuperar el balón.', 8, 8, 40, .9, null, 'a']] }
  ],
  ultimate: [
    { k: 'lanzamiento', n: 'Lanzamientos', d: 'Revés, derecha y lanzamientos con curva.', ej: [
      ['Lanzamientos por parejas', 'Revés y derecha a 10, 20 y 30 m, con pivote. Varía la altura y la curva.', 300, 2, 60, .4, [5, 5, 90], 'j'],
      ['Lanzar con marcador', 'Lanzamientos con un marcador delante: pivotar y lanzar por el lado libre.', 120, 3, 45, .6, [8, 10, 82], ''],
      ['Lanzamiento largo', 'Lanzamientos de 40 m o más hacia una zona marcada.', 120, 3, 60, .5, [6, 8, 86], 'a']] },
    { k: 'cortes', n: 'Cortes y recepción', d: 'Cambios de ritmo y dirección para quedar libre y recibir.', ej: [
      ['Cortes y recepción', 'El cortador hace un cambio de ritmo y dirección y recibe el disco en carrera; se repite desde cada lado.', 8, 10, 40, .95, null, 'j'],
      ['Corte en profundidad', 'Amago hacia el disco y corte largo hacia la zona de anotación.', 8, 8, 45, .95, null, ''],
      ['Juego reducido {n} contra {n}', 'Partido {n} contra {n} en {c} con zonas de anotación pequeñas.', 240, 4, 120, .9, null, 'j']] },
    { k: 'defensa', n: 'Marcaje y defensa', d: 'Marcar al lanzador, seguir al cortador y cerrar líneas de pase.', ej: [
      ['Marcaje al lanzador', 'El marcador cuenta y cierra un lado mientras el lanzador busca pasar.', 30, 6, 40, .8, null, 'j'],
      ['Defensa al cortador', 'El defensor sigue al cortador y trata de tocar el disco.', 8, 8, 40, .95, null, ''],
      ['Defensa en zona', 'Defensa en zona ante un ataque que mueve el disco de lado a lado.', 180, 3, 90, .8, [10, 14, 76], 'a']] }
  ],
  raqueta: [
    { k: 'fondo', n: 'Golpes de fondo', d: 'Derecha y revés con profundidad y regularidad.', ej: [
      ['Peloteo cruzado', 'Golpes de fondo cruzados buscando profundidad y regularidad.', 300, 2, 60, .55, [8, 12, 80], 'j'],
      ['Derecha y revés alternos', 'El entrenador envía a un lado y al otro: golpear y volver al centro.', 30, 6, 40, .85, null, ''],
      ['Paralelo y cruzado', 'Peloteo en el que uno juega siempre paralelo y el otro siempre cruzado.', 180, 3, 60, .7, [10, 14, 76], 'a']] },
    { k: 'saque', n: 'Saque y resto', d: 'Saque a zonas, segundo saque seguro y resto.', ej: [
      ['Saque a zonas', 'Saques a tres zonas del cuadro, contando los aciertos.', 8, 12, 25, .7, [40, 20, 40], 'j'],
      ['Saque y primer golpe', 'Saque a una zona y ataque del primer golpe.', 15, 10, 30, .8, [40, 25, 35], ''],
      ['Resto', 'Resto de saques reales hacia el fondo o a los pies del rival.', 8, 12, 25, .8, [40, 20, 40], '']] },
    { k: 'red', n: 'Juego en la red', d: 'Volea, remate y subida a la red.', ej: [
      ['Voleas por parejas', 'Voleas cortas por parejas cerca de la red, raqueta delante.', 60, 4, 30, .6, [10, 12, 78], 'j'],
      ['Aproximación y volea', 'Golpe de aproximación, subida a la red y volea.', 10, 10, 40, .9, null, ''],
      ['Remate', 'Globos del entrenador y remate a zonas.', 6, 10, 40, .9, null, 'a']] },
    { k: 'desplaz', n: 'Desplazamientos', d: 'Primer paso, apoyos y recuperación del centro.', ej: [
      ['Paso de ajuste y regreso', 'Salto de ajuste, desplazamiento a cada esquina y vuelta al centro sin pelota.', 20, 8, 40, .9, null, 'j'],
      ['Estrella de desplazamientos', 'Ir a los 6 puntos de la pista que marca el entrenador, golpear en el aire y volver.', 20, 8, 40, .95, null, ''],
      ['Puntos de 10 s', 'Puntos jugados con intensidad máxima de unos 10 s, como en partido; pausa como entre puntos.', 10, 12, 25, .95, null, 'a']] }
  ],
  combate: [
    { k: 'guardia', n: 'Guardia y desplazamientos', d: 'Postura, distancia y movimiento sin perder el equilibrio.', ej: [
      ['Desplazamientos en guardia', 'Pasos adelante, atrás y laterales en guardia, sin cruzar los pies, siguiendo al entrenador.', 60, 4, 30, .6, [10, 14, 76], 'j'],
      ['Juego de distancia', 'Por parejas, tocar el hombro del compañero sin que te toque.', 60, 4, 45, .8, [14, 20, 66], 'j'],
      ['Técnica en sombra', 'Combinaciones de golpes o desplazamientos sin compañero, a ritmo controlado.', 180, 2, 60, .6, [8, 12, 80], '']] },
    { k: 'ataque', n: 'Ataque y combinaciones', d: 'Combinaciones de golpes o entradas rápidas y precisas.', ej: [
      ['Técnica con compañero', 'Combinaciones o entradas con compañero que colabora, buscando precisión.', 180, 3, 60, .7, [10, 15, 75], 'j'],
      ['Manoplas o paos', 'Combinaciones que pide el entrenador con manoplas o paos, a máxima velocidad.', 120, 3, 60, .9, null, ''],
      ['Asaltos de alta intensidad', 'Asaltos a ritmo de competición (con compañero o saco), como en un combate.', 120, 3, 60, .95, null, 'a']] },
    { k: 'defensa', n: 'Defensa y contraataque', d: 'Bloquear, esquivar y contraatacar.', ej: [
      ['Bloqueo y respuesta', 'El compañero ataca despacio y tú bloqueas o esquivas y respondes.', 120, 3, 45, .65, [10, 14, 76], 'j'],
      ['Contraataque a la señal', 'A la señal del compañero, esquiva y contraataca lo más rápido posible.', 6, 10, 30, .9, null, ''],
      ['Asalto de defensa', 'Uno solo ataca y el otro solo defiende y contraataca; se cambian los papeles.', 90, 4, 60, .85, null, 'a']] },
    { k: 'agarre', n: 'Agarre y derribo', d: 'Agarres, desequilibrios, proyecciones y caídas seguras (judo, lucha).', ej: [
      ['Caídas seguras', 'Caídas hacia atrás, de lado y rodando sobre el tatami, con la cabeza protegida.', 60, 4, 30, .5, [10, 10, 80], 'j'],
      ['Entradas sin proyectar', 'Entradas de la técnica de proyección sin terminar, por series, buscando velocidad.', 20, 6, 30, .8, null, ''],
      ['Lucha por el agarre', 'Asaltos cortos solo para conseguir el mejor agarre.', 60, 4, 45, .9, null, 'a']] }
  ],
  beisbol: [
    { k: 'bateo', n: 'Bateo', d: 'Postura, giro de cadera y contacto con la pelota.', ej: [
      ['Bateo sobre soporte', 'Bateo sobre soporte (tee) buscando contacto limpio y giro de cadera.', 120, 3, 45, .6, [30, 20, 50], 'j'],
      ['Bateo con lanzamiento suave', 'Bateo con lanzamientos suaves desde delante, buscando el contacto.', 180, 3, 60, .7, [30, 20, 50], ''],
      ['Bateo a zonas', 'Batear hacia el lado contrario o hacia el centro según pide el entrenador.', 180, 3, 60, .75, [30, 20, 50], 'a']] },
    { k: 'lanzamiento', n: 'Lanzamiento', d: 'Mecánica del brazo, control y cuidado del hombro y el codo.', ej: [
      ['Mecánica de lanzamiento', 'Lanzamientos cortos y progresivos cuidando el brazo; nunca al máximo sin calentar el hombro.', 300, 1, 60, .5, [10, 10, 80], 'j'],
      ['Lanzar a zonas', 'Lanzamientos al guante del receptor en distintas zonas, contando lanzamientos y respetando el límite por edad.', 6, 15, 30, .75, null, 'a'],
      ['Lanzamientos largos', 'Lanzamientos largos y progresivos para fortalecer el brazo.', 180, 2, 60, .55, [10, 10, 80], 'a']] },
    { k: 'fildeo', n: 'Fildeo', d: 'Atrapar rodados y elevados y lanzar a la base correcta.', ej: [
      ['Rodados', 'Rodados a los dos lados: atrapar bajo, con el guante delante, y lanzar a primera.', 10, 10, 30, .8, null, 'j'],
      ['Elevados', 'Atrapar elevados llamando la pelota y con las dos manos.', 10, 8, 30, .7, null, 'j'],
      ['Doble play', 'Rodado al campocorto, pase a segunda y lanzamiento a primera.', 10, 8, 40, .85, null, 'a']] },
    { k: 'bases', n: 'Corrido de bases', d: 'Salida, robo y giro en las bases.', ej: [
      ['Robo de base', 'Salida y sprint de 27 m entre bases al máximo.', 4, 6, 120, 1, null, ''],
      ['Giro en primera', 'Carrera de home a segunda pisando primera por dentro.', 8, 6, 90, .95, null, 'j'],
      ['Lectura del lanzador', 'Lectura del movimiento del lanzador y salida a tiempo.', 4, 8, 60, .9, null, 'a']] }
  ],
  velocidad: [
    { k: 'salida', n: 'Salida', d: 'Posición en los tacos y primeros pasos.', ej: [
      ['Salidas de tacos', 'Salida a la voz o al disparo y 20 m al máximo; vuelve caminando.', 4, 6, 180, 1, null, 'a'],
      ['Salidas desde diferentes posiciones', 'Salidas tumbado, sentado o de espaldas a la señal, 10 m.', 3, 8, 90, 1, null, 'j'],
      ['Salida de pie', 'Salida de pie con un pie delante y empuje fuerte de los dos primeros pasos.', 3, 6, 90, .95, null, 'j']] },
    { k: 'aceleracion', n: 'Aceleración', d: 'Inclinación, empuje y frecuencia en los primeros 30 m.', ej: [
      ['Aceleraciones de 20 m', 'Aceleraciones con el cuerpo inclinado y empuje largo, 20 m.', 3, 6, 120, 1, null, 'j'],
      ['Aceleración con marcas', 'Marcas en el suelo que se alargan para guiar la amplitud de los pasos.', 4, 6, 120, .95, null, ''],
      ['Arrastre de trineo ligero', 'Aceleración de 15 m con trineo ligero (10 % del peso).', 4, 5, 150, 1, null, 'a']] },
    { k: 'maxima', n: 'Velocidad máxima', d: 'Postura alta, pies debajo de la cadera y brazos relajados.', ej: [
      ['Técnica de carrera', 'Skipping, multisaltos de tobillo y carrera con postura alta.', 300, 1, 60, .5, [10, 10, 80], 'j'],
      ['Sprint lanzado', '20 m de impulso y 20–30 m a máxima velocidad.', 3, 5, 180, 1, null, ''],
      ['Entrar y salir', '30 m alternando 10 m a tope, 10 m relajado y 10 m a tope.', 4, 5, 180, .95, null, 'a']] },
    { k: 'vallas', n: 'Vallas', d: 'Ataque a la valla, pierna de paso y ritmo entre vallas.', ej: [
      ['Pierna de ataque y de paso', 'Caminando junto a las vallas, trabajo de la pierna de ataque y la de paso.', 120, 3, 45, .45, [10, 5, 85], 'j'],
      ['Ritmo de vallas', '3–5 vallas a distancia reducida, buscando ritmo de 3 pasos.', 6, 6, 150, .9, null, ''],
      ['Salida y primera valla', 'Salida de tacos y paso de la primera valla a velocidad de competición.', 4, 6, 180, 1, null, 'a']] }
  ],
  saltos: [
    { k: 'impulso', n: 'Carrera de impulso', d: 'Carrera de impulso regular y que acelera hasta la batida.', ej: [
      ['Carrera de impulso con marcas', 'Carreras de impulso completas sin saltar, ajustando las marcas.', 6, 6, 120, .9, null, ''],
      ['Últimos pasos', 'Los tres últimos pasos antes de la batida, más rápidos y con la cadera alta.', 4, 8, 90, .9, null, 'j'],
      ['Impulso corto', 'Carrera de 6–8 pasos con batida a una marca.', 4, 8, 90, .9, null, 'j']] },
    { k: 'batida', n: 'Batida', d: 'Batida activa y rápida, con la cadera alta.', ej: [
      ['Batida corta', 'Batidas con 4–6 pasos de impulso, buscando una batida activa y rápida.', 4, 8, 120, .95, null, 'j'],
      ['Saltos a una pierna seguidos', 'Saltos encadenados a una pierna con batida corta y rápida.', 5, 6, 90, .9, null, 'a'],
      ['Batida sobre cajón bajo', 'Batida y llegada a un cajón bajo con la pierna libre arriba.', 4, 8, 90, .9, null, '']] },
    { k: 'vuelo', n: 'Vuelo y caída', d: 'Posición en el aire y caída segura.', ej: [
      ['Ejercicios de vuelo', 'Saltos desde batida corta trabajando la posición en el aire y la caída.', 4, 6, 120, .9, null, ''],
      ['Caídas en el foso', 'Saltos cortos al foso cuidando la caída con las piernas delante.', 4, 8, 60, .8, null, 'j'],
      ['Salto completo', 'Saltos completos con carrera media al 90 %.', 6, 5, 180, .95, null, 'a']] }
  ],
  lanzamiento: [
    { k: 'posicion', n: 'Posición de salida', d: 'Postura de inicio, agarre y equilibrio.', ej: [
      ['Gesto por partes', 'El gesto de lanzar por partes con implemento ligero, despacio y bien.', 300, 1, 60, .4, [10, 5, 85], 'j'],
      ['Lanzamiento de pie', 'Lanzamientos sin desplazamiento, solo con la acción de piernas, cadera y brazo.', 4, 8, 90, .8, null, 'j'],
      ['Agarre y salida', 'Repetir el agarre y la salida hasta que sea igual siempre.', 120, 2, 45, .4, [10, 5, 85], '']] },
    { k: 'desplazamiento', n: 'Desplazamiento o giro', d: 'Desplazamiento, giro o carrera antes del lanzamiento.', ej: [
      ['Giros o desplazamientos sin implemento', 'Repeticiones del desplazamiento o del giro sin implemento, a ritmo creciente.', 120, 3, 45, .55, [10, 8, 82], ''],
      ['Lanzamientos técnicos', 'Lanzamientos completos al 80 % con el implemento de competición.', 4, 8, 120, .85, null, 'a'],
      ['Lanzamiento con implemento ligero', 'Lanzamientos completos con implemento más ligero que el de competición.', 4, 8, 90, .9, null, 'j']] },
    { k: 'final', n: 'Final del lanzamiento', d: 'Bloqueo del lado izquierdo y salida del implemento.', ej: [
      ['Lanzamiento de balón medicinal', 'Lanzamientos de balón de 3–5 kg en el gesto de tu prueba, lo más lejos posible.', 3, 8, 90, 1, null, 'j'],
      ['Final con bloqueo', 'Lanzamientos desde la posición final cuidando el bloqueo del lado libre.', 4, 8, 90, .85, null, ''],
      ['Lanzamiento completo', 'Lanzamientos completos a máxima distancia, con descanso completo.', 4, 6, 180, 1, null, 'a']] }
  ],
  fondo: [
    { k: 'tecnica', n: 'Técnica de carrera', d: 'Postura, apoyo debajo de la cadera y brazos relajados.', ej: [
      ['Técnica de carrera', 'Skipping, talones al glúteo y 4–6 progresivos de 80 m con postura alta y brazos relajados.', 300, 1, 60, .5, [6, 6, 88], 'j'],
      ['Progresivos', 'Rectas de 80–100 m acelerando poco a poco y relajado.', 20, 6, 60, .8, null, 'j'],
      ['Cuestas cortas', 'Cuestas de 10 s al máximo con vuelta caminando: fuerza específica y técnica.', 10, 8, 90, 1, null, '']] },
    { k: 'ritmo', n: 'Ritmo de carrera', d: 'Correr a ritmo de competición y saber regularlo.', ej: [
      ['Ritmo de competición', 'Tramos al ritmo de tu carrera objetivo para que el cuerpo lo memorice.', 120, 4, 60, .85, null, ''],
      ['Vueltas a ritmo exacto', 'Vueltas de 400 m a un tiempo exacto; se gana por acertar, no por correr más.', 90, 5, 60, .8, null, 'j'],
      ['Carrera con cambios de ritmo', 'Carrera de 20 min con 1 min rápido cada 4 min.', 1200, 1, 0, .75, null, 'a']] },
    { k: 'final', n: 'Cambios de ritmo y final', d: 'Responder a un cambio de ritmo y terminar fuerte.', ej: [
      ['Final rápido', 'Series de 300 m: los últimos 100 m al máximo.', 50, 5, 120, .95, null, 'a'],
      ['Cambios de ritmo en grupo', 'Carrera en grupo: a la señal, el último pasa al frente acelerando.', 600, 2, 120, .8, null, 'j'],
      ['Series cortas a ritmo de 1.500', 'Series de 200 m a ritmo de 1.500 m.', 35, 8, 60, .92, null, '']] }
  ],
  natacion: [
    { k: 'brazada', n: 'Brazada', d: 'Entrada, agarre y empuje del agua.', ej: [
      ['Técnica de tu estilo', 'Ejercicios de técnica (respiración, agarre, patada) en 50 m a ritmo cómodo.', 60, 6, 20, .55, [4, 8, 88], 'j'],
      ['Brazada a un brazo', 'Nado a un brazo para sentir el agarre y la rotación.', 60, 6, 20, .5, [4, 8, 88], ''],
      ['Nado con pocas brazadas', '25 m contando brazadas y tratando de hacer una menos cada vez.', 30, 8, 20, .6, [4, 10, 86], '']] },
    { k: 'patada', n: 'Patada y posición', d: 'Patada continua y cuerpo alineado en el agua.', ej: [
      ['Patada con tabla', 'Patada con tabla a ritmo medio, piernas casi estiradas y pies relajados.', 60, 6, 20, .6, [4, 10, 86], 'j'],
      ['Patada de lado', 'Patada de lado con un brazo delante, cuerpo largo y cabeza alineada.', 60, 4, 20, .55, [4, 8, 88], ''],
      ['Patada rápida', '15 m de patada al máximo.', 10, 8, 50, 1, null, 'a']] },
    { k: 'respiracion', n: 'Respiración', d: 'Respirar a los dos lados sin perder la posición.', ej: [
      ['Respiración bilateral', 'Nado respirando cada 3 brazadas, a los dos lados.', 60, 6, 20, .55, [4, 8, 88], 'j'],
      ['Burbujas y apnea corta', 'Soltar el aire debajo del agua y tomarlo rápido; 15 m sin respirar si el nivel lo permite.', 30, 6, 30, .5, null, 'j'],
      ['Respiración hipóxica', 'Nado respirando cada 5 brazadas, solo con nivel avanzado.', 60, 4, 30, .65, [4, 10, 86], 'a']] },
    { k: 'salidas', n: 'Salidas y virajes', d: 'Salida desde el poyete y virajes rápidos.', ej: [
      ['Salidas y virajes', 'Salidas desde el poyete y virajes al máximo con 15 m de nado.', 8, 8, 90, 1, null, 'a'],
      ['Viraje de voltereta', 'Viraje con voltereta y salida en deslizamiento, a ritmo medio.', 15, 8, 30, .7, null, ''],
      ['Salida desde el borde', 'Salidas sentado o de rodillas desde el borde, deslizando lejos.', 6, 8, 30, .6, null, 'j']] }
  ],
  ciclismo: [
    { k: 'pedaleo', n: 'Pedaleo', d: 'Pedaleo redondo, cadencia alta y sin rebotar.', ej: [
      ['Cadencia alta', 'Pedaleo a 100–110 pedaladas por minuto con poca resistencia, sin rebotar en el sillín.', 60, 6, 60, .6, null, 'j'],
      ['Pedaleo a una pierna', 'Pedaleo con una sola pierna para mejorar el pedaleo redondo.', 30, 6, 30, .6, null, ''],
      ['Cambios de cadencia', 'Alternar 1 min a 70 y 1 min a 110 pedaladas por minuto.', 120, 4, 60, .65, null, '']] },
    { k: 'manejo', n: 'Manejo de la bici', d: 'Curvas, frenada y conducción en grupo.', ej: [
      ['Slalom entre conos', 'Slalom lento entre conos para ganar equilibrio y control.', 60, 4, 30, .45, [8, 8, 84], 'j'],
      ['Curvas y frenada', 'Entrada en curva: frenar antes, mirar la salida e inclinar la bici.', 30, 6, 45, .6, null, ''],
      ['Rueda en grupo', 'Rodar en fila a medio metro de la rueda de delante y relevarse.', 600, 1, 0, .65, null, 'a']] },
    { k: 'sprint', n: 'Sprint y arrancada', d: 'Salida de pie y sprint final.', ej: [
      ['Salidas y sprints', 'Arrancadas desde parado o lanzadas al máximo.', 10, 6, 180, 1, null, ''],
      ['Arrancada de pie', 'Salida de pie sobre los pedales con un desarrollo duro, 8 s.', 8, 6, 150, 1, null, 'a'],
      ['Sprint final', 'Sprint de 15 s saliendo de la rueda de un compañero.', 15, 5, 180, 1, null, 'a']] },
    { k: 'subida', n: 'Subida', d: 'Subir sentado y de pie con buena técnica.', ej: [
      ['Subida sentado', 'Subida a cadencia de 70–80 con el tronco quieto.', 240, 3, 120, .8, null, ''],
      ['Subida de pie', 'Tramos de 20 s de pie sobre los pedales, balanceando la bici.', 20, 6, 60, .9, null, 'a'],
      ['Cuesta corta', 'Cuestas de 30 s al máximo con bajada suave.', 30, 6, 120, .95, null, 'a']] }
  ],
  triatlon: [
    { k: 'nado', n: 'Natación en aguas abiertas', d: 'Orientación, respiración y nado en grupo.', ej: [
      ['Técnica de nado', 'Ejercicios de brazada y respiración bilateral en series de 50 m.', 60, 6, 20, .6, [4, 8, 88], 'j'],
      ['Orientación', 'Cada 6 brazadas levantar la vista al frente sin perder el ritmo.', 120, 4, 30, .65, [4, 8, 88], ''],
      ['Salida en grupo', 'Salida rápida de 50 m todos juntos y luego ritmo de carrera.', 60, 4, 60, .9, null, 'a']] },
    { k: 'transiciones', n: 'Transiciones', d: 'Cambios de natación a bici y de bici a carrera.', ej: [
      ['Transición bici-carrera', 'Bloque de bici seguido de carrera corta para acostumbrar las piernas.', 600, 2, 120, .8, null, ''],
      ['Montar y desmontar', 'Montar y desmontar en marcha con las zapatillas puestas en los pedales.', 20, 8, 30, .6, null, 'a'],
      ['Ensayo de transición', 'Ensayo de la zona de transición: casco, zapatillas y salida, cronometrado.', 60, 4, 60, .7, null, 'j']] },
    { k: 'bici', n: 'Bici', d: 'Cadencia y posición aerodinámica.', ej: [
      ['Cadencia en bici', 'Pedaleo a 95–105 pedaladas por minuto con poca resistencia.', 120, 4, 60, .6, null, 'j'],
      ['Posición acoplada', 'Tramos en posición acoplada manteniendo la potencia.', 300, 3, 60, .75, null, 'a'],
      ['Ritmo de competición en bici', 'Tramos a ritmo de carrera.', 480, 2, 120, .8, null, '']] },
    { k: 'carrera', n: 'Carrera', d: 'Técnica de carrera con las piernas cansadas.', ej: [
      ['Técnica de carrera', 'Skipping, talones al glúteo y progresivos con postura alta.', 300, 1, 60, .5, [6, 6, 88], 'j'],
      ['Progresivos tras la bici', 'Cuatro progresivos de 100 m justo después de bajar de la bici.', 20, 4, 60, .8, null, ''],
      ['Ritmo de carrera', 'Tramos al ritmo de la carrera del triatlón.', 240, 3, 90, .82, null, 'a']] }
  ],
  pesas: [
    { k: 'arrancada', n: 'Arrancada', d: 'Posiciones, tirón y recepción de la arrancada.', ej: [
      ['Técnica con barra sola', 'Arrancada por partes con barra sola o palo: posición, extensión y recepción.', 300, 1, 60, .4, [10, 5, 85], 'j'],
      ['Arrancada colgante', 'Arrancada desde encima de la rodilla, 2 repeticiones al 60–70 %.', 6, 5, 120, .8, null, 'a'],
      ['Tirones de arrancada', 'Tirones con 80–90 % del máximo de arrancada.', 6, 4, 150, .9, null, 'a']] },
    { k: 'envion', n: 'Cargada y envión', d: 'Cargada, recepción en sentadilla y envión.', ej: [
      ['Cargada por partes', 'Cargada por partes con barra ligera: tirón, codos rápidos y recepción.', 300, 1, 60, .45, [10, 5, 85], 'j'],
      ['Levantamiento técnico', 'Levantamiento completo al 70–80 %, 2 repeticiones por serie, técnica perfecta.', 6, 5, 150, .85, null, 'a'],
      ['Envión desde soportes', 'Envión desde soportes al 70 %, cuidando el bloqueo arriba.', 4, 5, 120, .8, null, 'a']] },
    { k: 'basicos', n: 'Sentadilla, banca y peso muerto', d: 'Técnica de los tres levantamientos de potencia.', ej: [
      ['Sentadilla con pausa', 'Sentadilla con 2 s de pausa abajo, 60–70 %.', 10, 4, 150, .75, null, 'a'],
      ['Banca con pausa', 'Press de banca con pausa en el pecho, 60–70 %.', 10, 4, 150, .75, null, 'a'],
      ['Bisagra de cadera con palo', 'Bisagra con un palo en la espalda tocando cabeza, espalda y cadera.', 60, 3, 30, .3, [10, 5, 85], 'j']] }
  ],
  gimnasia: [
    { k: 'posiciones', n: 'Posiciones básicas', d: 'Hueco, arco, vela y apoyos bien sostenidos.', ej: [
      ['Posiciones básicas', 'Hueco, arco, vela y apoyos: posiciones del cuerpo bien sostenidas.', 30, 6, 30, .6, [20, 20, 60], 'j'],
      ['Pino contra la pared', 'Pino de cara a la pared, cuerpo recto y hombros abiertos.', 30, 5, 45, .7, [20, 20, 60], ''],
      ['Balanceos en barra', 'Balanceos en barra en posición de hueco y arco.', 20, 6, 45, .7, null, '']] },
    { k: 'acrobacia', n: 'Acrobacia', d: 'Volteretas, rueda, rondada y flic-flac.', ej: [
      ['Volteretas y rueda', 'Voltereta adelante, atrás y rueda en línea recta.', 60, 4, 30, .6, [10, 12, 78], 'j'],
      ['Elementos del aparato', 'Elementos de tu aparato por partes, con ayuda si hace falta.', 10, 10, 90, .9, null, ''],
      ['Serie acrobática', 'Unir dos o tres elementos seguidos con ayuda del entrenador.', 10, 6, 120, .95, null, 'a']] },
    { k: 'aterrizajes', n: 'Aterrizajes', d: 'Caer fijo, con rodillas alineadas y sin dar pasos.', ej: [
      ['Aterrizajes controlados', 'Saltos y caídas con las dos piernas, quedándose quieto 2 s.', 3, 10, 30, .8, null, 'j'],
      ['Salto desde plinto', 'Salto desde un plinto bajo y caída fija en colchoneta.', 3, 8, 30, .8, null, ''],
      ['Caída tras giro', 'Saltos con medio giro y caída fija.', 3, 8, 45, .85, null, 'a']] }
  ],
  general: [
    { k: 'patrones', n: 'Patrones básicos', d: 'Sentadilla, bisagra de cadera, empuje y tracción bien hechos.', ej: [
      ['Técnica de ejercicios básicos', 'Sentadilla, bisagra de cadera, empuje y tracción con poco peso, despacio y bien.', 300, 1, 60, .5, [10, 10, 80], 'j'],
      ['Bisagra de cadera con palo', 'Bisagra con un palo en la espalda tocando cabeza, espalda y cadera.', 60, 3, 30, .3, [10, 5, 85], 'j'],
      ['Zancadas con giro', 'Zancada adelante con giro de tronco hacia la pierna de delante.', 60, 3, 30, .5, [10, 10, 80], '']] },
    { k: 'coordinacion', n: 'Coordinación y agilidad', d: 'Escalera de agilidad, saltos y cambios de dirección.', ej: [
      ['Circuito de coordinación', 'Escalera de agilidad, saltos laterales y lanzamientos de balón.', 30, 6, 30, .7, null, 'j'],
      ['Escalera de agilidad', 'Distintos apoyos en la escalera, primero bien y luego rápido.', 15, 8, 30, .75, null, 'j'],
      ['Reacción a colores', 'A la voz de un color, correr al cono de ese color y volver.', 6, 8, 40, .9, null, 'j']] },
    { k: 'juego', n: 'Juegos en equipo', d: 'Juegos para moverse y disfrutar en grupo.', ej: [
      ['Juego en equipo', 'Juego con balón por equipos para disfrutar moviéndose.', 300, 2, 120, .75, [10, 15, 75], 'j'],
      ['Balón tiro', 'Dos equipos se lanzan un balón blando; quien es tocado pasa al otro lado.', 240, 3, 90, .7, [10, 15, 75], 'j'],
      ['Relevos con balón', 'Relevos por equipos llevando el balón en distintas formas.', 20, 8, 40, .85, null, 'j']] }
  ]
};
const clAspDe = (sp, k) => (CL_ASP[sp] || []).find(x => x.k === k) || null;
// ejercicios de un aspecto que valen para esta edad: en niños sin los marcados «a», y en sub-8 y sub-10 primero los juegos
function clAspEj(sp, k, edad) {
  const A = clAspDe(sp, k); if (!A) return [];
  let E = A.ej.slice();
  if (clNino(edad)) { E = E.filter(x => !x[7]?.includes('a')); if (edad === 'sub8' || edad === 'sub10') E.sort((x, y) => (y[7]?.includes('j') ? 1 : 0) - (x[7]?.includes('j') ? 1 : 0)); }
  return E.length ? E : A.ej.filter(x => x[7]?.includes('j')).slice(0, 1);
}

// ---------- técnica y físico juntos: cómo cambia cada tarea técnica según la capacidad física que se busca ----------
// n: cambio de jugadores por equipo en los juegos; T: transforma [trabajo, series, descanso, intensidad, ¿continuo?] de la tarea y añade la regla
const CL_INT = {
  aerobica: { n: +1, regla: 'Resistencia aeróbica: bloques largos sin parar, más espacio, el balón siempre en juego (se repone enseguida) y todos atacan y defienden.',
    reglaS: 'Resistencia aeróbica: la tarea se repite sin pausa, en circuito, a un ritmo que deja hablar con frases cortas.',
    por: 'Mejora la resistencia aeróbica con el gesto del deporte: el corazón trabaja al 85–90 % y el jugador repite la técnica cansado, como en el partido.',
    dw: 'Pausa de la mitad del bloque o menos: el pulso no baja del todo y el trabajo sigue siendo aeróbico.', man: 'Resistencia aeróbica con técnica',
    T: (w, s, d, i, cont, iLv) => ({ w: 240, s: [2, 3, 4, 4][iLv], d: 120, i: .88, cont: 1 }) },
  anaerobica: { n: -1, regla: 'Repetir esfuerzos: menos jugadores y espacio más pequeño, bloques cortos a tope y pausa igual o mayor que el bloque.',
    reglaS: 'Repetir esfuerzos: cada repetición empieza con un sprint de 10–15 m y termina con la acción técnica a tope; sale una cada 25 s.',
    por: 'Mejora la capacidad de repetir esfuerzos intensos y de jugar bien con lactato alto, como al final de un partido.',
    dw: 'Pausa incompleta a propósito: no se repone del todo la fosfocreatina y se entrena tolerar y quitar el lactato.', man: 'Resistencia anaeróbica con técnica',
    T: (w, s, d, i, cont, iLv, juego) => juego ? { w: 75, s: [3, 4, 5, 6][iLv], d: 90, i: .95, cont: 1 } : { w: 8, s: 2, n: 6, pr: 20, d: 180, i: .95 } },
  velocidad: { n: -2, regla: 'Velocidad: cada acción empieza con una salida o un cambio de ritmo al máximo de 5–15 m, a la señal, y termina con el gesto técnico a toda velocidad. Se vuelve caminando.',
    reglaS: 'Velocidad: cada acción empieza con una salida o un cambio de ritmo al máximo de 5–15 m, a la señal, y termina con el gesto técnico a toda velocidad. Se vuelve caminando.',
    por: 'Entrena la velocidad y la reacción en la situación real del deporte: acelerar, decidir y ejecutar la técnica sin perder velocidad.',
    dw: 'Pausa larga (unas 12 veces lo que dura el esfuerzo): cada repetición debe salir a máxima velocidad; cansado ya no se entrena velocidad.', man: 'Velocidad y agilidad con técnica',
    T: (w, s, d, i, cont, iLv) => ({ w: 6, s: 2, n: [4, 5, 6, 6][iLv], pr: 75, d: 150, i: 1 }) },
  potencia: { n: -2, regla: 'Potencia: antes de la acción técnica, 2 o 3 saltos con rebote o un salto al máximo; luego la acción a toda velocidad.',
    reglaS: 'Potencia: antes de la acción técnica, 2 o 3 saltos con rebote o un salto al máximo; luego la acción a toda velocidad.',
    por: 'Une saltos y gesto técnico: la fuerza explosiva se transfiere mejor al deporte cuando se usa en la misma acción.',
    dw: 'Pausa casi completa: cada salto y cada acción deben salir al máximo.', man: 'Potencia con técnica',
    T: (w, s, d, i, cont, iLv) => ({ w: 5, s: 3, n: [3, 4, 5, 5][iLv], pr: 45, d: 120, i: .95 }) },
  fuerza: { n: -3, regla: 'Fuerza: con oposición y contacto. Duelos 1 contra 1 por la posición o el balón, proteger y cargar dentro del reglamento, o salir con una banda elástica que frena.',
    reglaS: 'Fuerza: con oposición y contacto. Duelos 1 contra 1 por la posición o el balón, proteger y cargar dentro del reglamento, o salir con una banda elástica que frena.',
    por: 'Trabaja la fuerza que se usa en el juego: duelos, protección del balón y arrancadas contra resistencia.',
    dw: 'Pausa larga: los duelos son esfuerzos máximos y cada uno debe salir con toda la fuerza.', man: 'Fuerza aplicada al deporte',
    T: (w, s, d, i, cont, iLv) => ({ w: 15, s: 3, n: [3, 4, 5, 6][iLv], pr: 45, d: 150, i: .9 }) }
};
const CL_INT_OBJ = Object.keys(CL_INT);
// la regla para niños: siempre jugando
const CL_INT_NINO = { fuerza: 'Fuerza jugando: luchas de empuje y de equilibrio por parejas (sacar al otro de un círculo, robar la cola) antes o durante la tarea técnica.',
  anaerobica: 'Repetir esfuerzos jugando: relevos y retos cortos con la técnica de la tarea, con pausas para recuperar del todo.' };

// ---------- sesión individual: ejercicios que el deportista hace solo (gimnasio o su deporte), sin compañeros ni rivales ----------
// mismo formato que CL_ASP: [nombre, cómo, trabajo (s), series, descanso (s), intensidad, vía o null, marcas]; «_» es lo general del deporte
const CL_SOLO = {
  futbol: {
    _: [['Toques contra la pared', 'Pasa contra una pared a 5–8 m y controla el rebote con un toque orientado. Alterna pierna y superficie: interior, exterior y planta.', 120, 4, 45, .55, [6, 10, 84], 'j'],
      ['Conducción entre conos', 'Conducción en zigzag entre 6 u 8 conos separados 1,5 m, con el interior y el exterior de las dos piernas. Vuelve trotando.', 30, 8, 30, .75, null, 'j'],
      ['Tiro a una zona marcada', 'Desde 16–20 m, tiro a una zona marcada en la pared o en la portería vacía, alternando pierna. Cuenta los aciertos.', 8, 12, 30, .8, null, '']],
    pase: [['Toques contra la pared', 'Pasa contra una pared a 5–8 m y controla el rebote con un toque orientado. Alterna pierna y superficie: interior, exterior y planta.', 120, 4, 45, .55, [6, 10, 84], 'j'],
      ['Control orientado y pase', 'Pasa a la pared, controla el rebote orientado hacia un cono a tu lado y vuelve a pasar con la otra pierna, cada vez más rápido.', 90, 4, 45, .6, [6, 10, 84], 'j']],
    conduccion: [['Conducción entre conos', 'Conducción en zigzag entre 6 u 8 conos separados 1,5 m, con el interior y el exterior de las dos piernas. Vuelve trotando.', 30, 8, 30, .75, null, 'j'],
      ['Regate ante un cono', 'Conduce hacia un cono como si fuera un defensor, haz un amago (bicicleta, recorte o pisada) y sal acelerando 5 m.', 8, 10, 30, .85, null, 'j']],
    finalizacion: [['Tiro a una zona marcada', 'Desde 16–20 m, tiro a una zona marcada en la pared o en la portería vacía, alternando pierna. Cuenta los aciertos.', 8, 12, 30, .8, null, ''],
      ['Conducción y tiro', 'Conduce 10 m a buena velocidad, ajusta el último apoyo y tira a una esquina de la portería. Alterna pierna.', 8, 10, 40, .85, null, 'j']],
    defensa: [['Pasos defensivos entre conos', 'De perfil y con pasos cortos, sigue una línea de conos: avanza, frena, retrocede y sal hacia un lado sin cruzar los pies.', 20, 8, 40, .8, null, 'j'],
      ['Frenar y cambiar de dirección', 'Sprint de 5 m, frena en dos pasos bajando la cadera y sal hacia un lado, como si cerraras a un atacante.', 6, 10, 40, .9, null, '']],
    aereo: [['Control de balón aéreo solo', 'Lanza el balón alto con la mano y contrólalo con el pecho, el muslo o el pie. Sal conduciendo hacia un lado.', 60, 4, 40, .5, [6, 10, 84], 'j'],
      ['Toques sin que caiga', 'Toques seguidos con los pies y los muslos sin que caiga el balón. Intenta superar tu marca.', 60, 4, 30, .5, [6, 10, 84], 'j']],
    transicion: [['Arrancada a por el balón', 'De espaldas al balón, date la vuelta cuando quieras, sprint de 10 m hasta él y sal conduciendo rápido hacia un cono.', 8, 8, 45, .95, null, ''],
      ['Ida y vuelta con balón', 'Conduce rápido 20 m, deja el balón y vuelve corriendo a tu sitio, como en un repliegue. Descansa caminando.', 12, 8, 50, .9, null, '']]
  },
  futsal: {
    _: [['Pases con la planta contra la pared', 'Pasa a una pared a 4–6 m, recibe con la planta, orienta y vuelve a pasar. Alterna pierna.', 90, 4, 40, .55, [6, 10, 84], 'j'],
      ['Conducción con la planta', 'Conducción en un cuadrado pequeño con la planta: cambios de dirección y pisadas, cada vez más rápido.', 30, 8, 30, .75, null, 'j'],
      ['Tiro tras conducción', 'Conducción corta y tiro rápido, de puntera o de interior, a una esquina de la portería.', 6, 10, 40, .85, null, '']],
    pase: [['Pases con la planta contra la pared', 'Pasa a una pared a 4–6 m, recibe con la planta, orienta y vuelve a pasar. Alterna pierna.', 90, 4, 40, .55, [6, 10, 84], 'j'],
      ['Control orientado y pase', 'Pasa a la pared, controla el rebote orientado hacia un cono a tu lado y vuelve a pasar con la otra pierna, cada vez más rápido.', 60, 4, 40, .6, [6, 10, 84], 'j']],
    conduccion: [['Conducción con la planta', 'Conducción en un cuadrado pequeño con la planta: cambios de dirección y pisadas, cada vez más rápido.', 30, 8, 30, .75, null, 'j'],
      ['Fintas ante un cono', 'Conduce hacia un cono, haz una finta (pisada, bicicleta o cambio de dirección) y acelera 5 m.', 6, 10, 30, .85, null, 'j']],
    finalizacion: [['Tiro tras conducción', 'Conducción corta y tiro rápido, de puntera o de interior, a una esquina de la portería.', 6, 10, 40, .85, null, ''],
      ['Tiro a los palos', 'Tiros desde 10 m buscando los dos palos, de interior o de puntera. Cuenta los aciertos.', 6, 12, 30, .75, null, 'j']],
    defensa: [['Pasos defensivos entre conos', 'De perfil y con pasos cortos, sigue una línea de conos: avanza, frena, retrocede y sal hacia un lado sin cruzar los pies.', 20, 8, 40, .8, null, 'j'],
      ['Frenar y cambiar de dirección', 'Sprint de 5 m, frena en dos pasos bajando la cadera y sal hacia un lado, como si cerraras a un atacante.', 6, 10, 40, .9, null, '']],
    transicion: [['Arrancada a por el balón', 'De espaldas al balón, date la vuelta cuando quieras, sprint de 10 m hasta él y sal conduciendo rápido hacia un cono.', 8, 8, 45, .95, null, ''],
      ['Ida y vuelta con balón', 'Conduce rápido 20 m, deja el balón y vuelve corriendo a tu sitio, como en un repliegue. Descansa caminando.', 12, 8, 50, .9, null, '']]
  },
  baloncesto: {
    _: [['Mecánica de tiro cerca del aro', 'Tiros a una mano desde 1–2 m: codo bajo el balón, muñeca que cae y piernas que empujan.', 180, 3, 60, .5, [6, 8, 86], 'j'],
      ['Tiro tras bote', 'Uno o dos botes hacia un lado y tiro en suspensión desde 5 posiciones.', 180, 3, 60, .65, [10, 15, 75], ''],
      ['Bote con las dos manos', 'Bote alto, bajo, cambios por delante, entre las piernas y por detrás, primero quieto y luego en movimiento.', 60, 4, 30, .55, [6, 10, 84], 'j']],
    tiro: [['Mecánica de tiro cerca del aro', 'Tiros a una mano desde 1–2 m: codo bajo el balón, muñeca que cae y piernas que empujan.', 180, 3, 60, .5, [6, 8, 86], 'j'],
      ['Tiro tras bote', 'Uno o dos botes hacia un lado y tiro en suspensión desde 5 posiciones.', 180, 3, 60, .65, [10, 15, 75], ''],
      ['Tiros libres con cansancio', 'Carrera de ida y vuelta de la cancha y 2 tiros libres; se cuentan los aciertos.', 20, 8, 40, .8, null, '']],
    bote: [['Bote con las dos manos', 'Bote alto, bajo, cambios por delante, entre las piernas y por detrás, primero quieto y luego en movimiento.', 60, 4, 30, .55, [6, 10, 84], 'j'],
      ['Bote entre conos', 'Bote en zigzag entre conos con cambio de mano en cada uno: por delante, entre las piernas y por detrás.', 30, 8, 30, .75, null, 'j']],
    pase: [['Pases contra la pared', 'Pases de pecho, picado y por encima de la cabeza contra una pared a 3–4 m, primero con las dos manos y luego con una.', 60, 4, 30, .5, [6, 10, 84], 'j'],
      ['Pase y entrada a canasta', 'Pasa contra la pared en carrera, recibe el rebote sin frenar y termina con una entrada a canasta.', 10, 8, 40, .8, null, '']],
    defensa: [['Desplazamientos defensivos entre conos', 'Posición baja y desplazamientos laterales de cono a cono sin cruzar los pies, con un cierre hacia atrás en diagonal.', 20, 8, 40, .8, null, 'j'],
      ['Cierre y salida', 'Desde debajo del aro, sal a un cono en la línea de tres con pasos cortos, frena con las manos arriba y vuelve.', 6, 10, 30, .85, null, '']],
    rebote: [['Rebote propio', 'Lanza el balón contra el tablero, salta y atrápalo arriba con las dos manos. Cae equilibrado y protege el balón.', 6, 10, 30, .8, null, 'j'],
      ['Rebote y salida en bote', 'Lanza al tablero, atrapa el rebote arriba, gira hacia fuera y sal en bote rápido hasta medio campo.', 8, 8, 40, .85, null, '']],
    contraataque: [['Entrada en carrera', 'Bote rápido desde tu campo y entrada a canasta por la derecha y por la izquierda, con dos botes como máximo al final.', 8, 10, 40, .9, null, 'j'],
      ['Carrera por el carril y tiro', 'Sprint con bote por un carril lateral y tiro en suspensión desde la esquina o la línea de tres.', 8, 8, 45, .9, null, '']]
  },
  voleibol: {
    _: [['Toque de dedos contra la pared', 'Toques de dedos seguidos contra la pared a 1–2 m, manos en triángulo encima de la frente. Luego alterna un toque alto y uno bajo.', 60, 4, 30, .45, [6, 10, 84], 'j'],
      ['Antebrazos contra la pared', 'Toques de antebrazos contra la pared, piernas flexionadas y brazos juntos. Dirige cada toque a una marca.', 60, 4, 30, .5, [6, 10, 84], 'j'],
      ['Saque a zonas', 'Se marcan zonas en el campo contrario; cada saque busca una zona concreta.', 180, 3, 60, .5, [20, 15, 65], 'j']],
    saque: [['Saque a zonas', 'Se marcan zonas en el campo contrario; cada saque busca una zona concreta.', 180, 3, 60, .5, [20, 15, 65], 'j'],
      ['Saque en salto', 'Carrera de 3 pasos, salto y saque potente. Pocas repeticiones con descanso completo.', 6, 8, 60, .9, null, 'a']],
    recepcion: [['Antebrazos contra la pared', 'Toques de antebrazos contra la pared, piernas flexionadas y brazos juntos. Dirige cada toque a una marca.', 60, 4, 30, .5, [6, 10, 84], 'j'],
      ['Antebrazos en movimiento', 'Toques de antebrazos hacia arriba mientras te desplazas adelante, atrás y a los lados, sin que caiga el balón.', 45, 4, 30, .55, [6, 10, 84], 'j']],
    colocacion: [['Toque de dedos contra la pared', 'Toques de dedos seguidos contra la pared a 1–2 m, manos en triángulo encima de la frente. Luego alterna un toque alto y uno bajo.', 60, 4, 30, .45, [6, 10, 84], 'j'],
      ['Autopases de dedos', 'Toques de dedos hacia arriba, uno alto y otro bajo, girando el cuerpo hacia zona 4 y hacia zona 2 sin que caiga.', 45, 4, 30, .5, [6, 10, 84], 'j']],
    ataque: [['Aproximación sin balón', 'Carrera de 3 pasos, brazos atrás y salto con los dos pies, sin balón.', 6, 8, 45, .85, null, 'j'],
      ['Remate con autolanzamiento', 'Lanza el balón alto delante de ti, aproximación de 3 pasos, salto y remate a una zona del campo contrario.', 8, 8, 90, .9, null, '']],
    bloqueo: [['Saltos de bloqueo con desplazamiento', 'Junto a la red: paso lateral, salto con las manos firmes por encima de la cinta y caída equilibrada. A los dos lados.', 6, 8, 45, .85, null, 'j'],
      ['Bloqueo en la red', 'Desplazamiento lateral junto a la red y salto con manos firmes por encima de la cinta.', 6, 8, 45, .9, null, 'a']],
    defensa: [['Defensa contra la pared', 'Lanza el balón con fuerza contra la pared y levántalo de antebrazos alto y al centro, con la posición baja y el peso adelante.', 45, 4, 40, .65, [10, 15, 75], 'j'],
      ['Caídas y planchas', 'Caídas laterales y planchas con técnica segura sobre colchoneta, luego con balón.', 30, 6, 45, .75, null, 'a']]
  },
  balonmano: {
    _: [['Pases a una mano contra la pared', 'Pases a una mano contra una pared a 5–6 m, con el brazo alto, y recepción con las dos manos. Primero de pie y luego en carrera.', 60, 4, 30, .55, [6, 10, 84], 'j'],
      ['Lanzamiento en apoyo', 'Lanzamientos a las cuatro esquinas desde 9 m, con el brazo alto.', 180, 3, 60, .7, [30, 20, 50], 'j'],
      ['Fintas ante un cono', 'Finta de paso y cambio de dirección ante un cono, y lanzamiento o salida en carrera. A los dos lados.', 6, 10, 30, .85, null, 'j']],
    pase: [['Pases a una mano contra la pared', 'Pases a una mano contra una pared a 5–6 m, con el brazo alto, y recepción con las dos manos. Primero de pie y luego en carrera.', 60, 4, 30, .55, [6, 10, 84], 'j'],
      ['Recepción en carrera', 'Lanza el balón contra la pared mientras corres y recíbelo sin frenar. Termina con tres pasos y lanzamiento.', 10, 8, 40, .8, null, '']],
    lanzamiento: [['Lanzamiento en apoyo', 'Lanzamientos a las cuatro esquinas desde 9 m, con el brazo alto.', 180, 3, 60, .7, [30, 20, 50], 'j'],
      ['Lanzamiento en salto tras tres pasos', 'Tres pasos, salto y lanzamiento a una esquina de la portería con el brazo alto.', 6, 10, 45, .9, null, '']],
    uno: [['Fintas ante un cono', 'Finta de paso y cambio de dirección ante un cono, y lanzamiento o salida en carrera. A los dos lados.', 6, 10, 30, .85, null, 'j'],
      ['Cambio de dirección y lanzamiento', 'Arrancada, cambio de dirección ante un cono a 6 m y lanzamiento a portería.', 6, 8, 45, .9, null, '']],
    defensa: [['Desplazamientos defensivos', 'Desplazamientos laterales, salir al atacante y volver a la línea de 6 m.', 20, 8, 30, .85, null, 'j'],
      ['Salida y blocaje', 'Desde la línea de 6 m, sal a un cono a 9 m, salta con los brazos arriba como para tapar un lanzamiento y vuelve.', 6, 8, 45, .85, null, '']],
    contraataque: [['Contraataque en solitario', 'Sprint de campo a campo botando el balón y lanzamiento a portería al llegar.', 10, 8, 60, .95, null, ''],
      ['Autopase largo y lanzamiento', 'Lanza el balón alto hacia delante, sprint, recíbelo en carrera y lanza a portería.', 8, 8, 50, .9, null, '']]
  },
  rugby: {
    _: [['Pase de giro contra la pared', 'Pases de giro a una pared a 5–8 m, alternando izquierda y derecha, con las manos hacia el objetivo al soltar.', 60, 4, 30, .5, [6, 10, 84], 'j'],
      ['Caídas seguras', 'Caer de lado, rodar y levantarse rápido sin apoyar la mano estirada.', 30, 6, 30, .6, null, 'j'],
      ['Recepción de balón alto solo', 'Lánzate el balón alto o patéalo y atrápalo con los brazos en cesta, girando el cuerpo de lado.', 60, 4, 40, .55, [10, 15, 75], 'j']],
    pase: [['Pase de giro contra la pared', 'Pases de giro a una pared a 5–8 m, alternando izquierda y derecha, con las manos hacia el objetivo al soltar.', 60, 4, 30, .5, [6, 10, 84], 'j'],
      ['Pase a una diana', 'Pases de giro en carrera a una diana o un poste a 8–10 m, alternando el lado.', 60, 4, 40, .6, [6, 10, 84], '']],
    placaje: [['Caídas seguras', 'Caer de lado, rodar y levantarse rápido sin apoyar la mano estirada.', 30, 6, 30, .6, null, 'j'],
      ['Placaje a un saco', 'Placaje a un saco o escudo apoyado, a baja velocidad: hombro, cabeza al lado y brazos que rodean.', 30, 6, 60, .7, [30, 30, 40], 'a']],
    ruck: [['Presentación del balón solo', 'Cae al suelo de lado y presenta el balón hacia atrás con los brazos estirados. Levántate rápido.', 5, 10, 30, .7, null, 'j'],
      ['Postura de ruck contra un saco', 'Entrada baja con la espalda recta y empuje contra un saco o escudo apoyado durante 3–5 s.', 5, 8, 45, .85, null, 'a']],
    defensa: [['Subida y frenada', 'Sube en línea recta 10 m, frena con pasos cortos y la posición baja, como ante un atacante, y vuelve.', 6, 8, 40, .9, null, 'j'],
      ['Frenar y cambiar de dirección', 'Sprint de 5 m, frena en dos pasos bajando la cadera y sal hacia un lado, como si cerraras a un atacante.', 6, 10, 40, .9, null, '']],
    pie: [['Recepción de balón alto solo', 'Lánzate el balón alto o patéalo y atrápalo con los brazos en cesta, girando el cuerpo de lado.', 60, 4, 40, .55, [10, 15, 75], 'j'],
      ['Patada de despeje', 'Patada larga a la línea lateral con el empeine, alternando pie.', 180, 2, 60, .6, [20, 15, 65], 'a'],
      ['Patada a seguir', 'Patada corta por encima de la defensa y carrera para recuperar el balón.', 8, 8, 45, .85, null, 'a']]
  },
  ultimate: {
    _: [['Lanzamientos a una diana', 'Revés y derecha a una diana o un poste a 10, 20 y 30 m, con pivote. Varía la altura y la curva.', 300, 2, 60, .4, [5, 5, 90], 'j'],
      ['Corte en profundidad', 'Amago hacia el disco y corte largo hacia la zona de anotación.', 8, 8, 45, .9, null, ''],
      ['Cortes con cambio de ritmo', 'Carrera suave, amago y cambio de dirección al máximo durante 5–10 m. Repite hacia cada lado.', 8, 10, 40, .95, null, 'j']],
    lanzamiento: [['Lanzamientos a una diana', 'Revés y derecha a una diana o un poste a 10, 20 y 30 m, con pivote. Varía la altura y la curva.', 300, 2, 60, .4, [5, 5, 90], 'j'],
      ['Lanzamiento largo', 'Lanzamientos de 40 m o más hacia una zona marcada.', 180, 2, 60, .55, [10, 10, 80], 'a']],
    cortes: [['Cortes con cambio de ritmo', 'Carrera suave, amago y cambio de dirección al máximo durante 5–10 m. Repite hacia cada lado.', 8, 10, 40, .95, null, 'j'],
      ['Corte en profundidad', 'Amago hacia el disco y corte largo hacia la zona de anotación.', 8, 8, 45, .9, null, '']],
    defensa: [['Pasos defensivos entre conos', 'De perfil y con pasos cortos, sigue una línea de conos: avanza, frena, retrocede y sal hacia un lado sin cruzar los pies.', 20, 8, 40, .8, null, 'j'],
      ['Frenar y cambiar de dirección', 'Sprint de 5 m, frena en dos pasos bajando la cadera y sal hacia un lado, como si cerraras a un atacante.', 6, 10, 40, .9, null, '']]
  },
  raqueta: {
    _: [['Golpes contra la pared', 'Derechas y reveses contra un frontón o una pared, buscando la misma altura y profundidad en cada golpe.', 120, 4, 45, .55, [8, 12, 80], 'j'],
      ['Saque a zonas', 'Saques a tres zonas del cuadro, contando los aciertos.', 180, 3, 60, .5, [20, 15, 65], 'j'],
      ['Paso de ajuste y regreso', 'Salto de ajuste, desplazamiento a cada esquina y vuelta al centro sin pelota.', 20, 8, 40, .85, null, 'j']],
    fondo: [['Golpes contra la pared', 'Derechas y reveses contra un frontón o una pared, buscando la misma altura y profundidad en cada golpe.', 120, 4, 45, .55, [8, 12, 80], 'j'],
      ['Golpes en sombra', 'Derecha y revés sin pelota, delante de un espejo o con los apoyos marcados: preparación, golpe y vuelta al centro.', 60, 4, 30, .5, [8, 12, 80], 'j']],
    saque: [['Saque a zonas', 'Saques a tres zonas del cuadro, contando los aciertos.', 180, 3, 60, .5, [20, 15, 65], 'j'],
      ['Saque y recuperación', 'Saque a una zona y vuelta enseguida a la posición de espera con un salto de ajuste, como si fueras a jugar el primer golpe.', 10, 10, 30, .75, [40, 25, 35], '']],
    red: [['Voleas contra la pared', 'Voleas cortas contra la pared a 2–3 m, raqueta delante y golpe corto, alternando derecha y revés.', 45, 4, 30, .6, [8, 12, 80], 'j'],
      ['Subida a la red en sombra', 'Golpe de aproximación sin pelota, subida a la red con un salto de ajuste y volea en sombra a los dos lados.', 10, 10, 30, .8, null, '']],
    desplaz: [['Paso de ajuste y regreso', 'Salto de ajuste, desplazamiento a cada esquina y vuelta al centro sin pelota.', 20, 8, 40, .85, null, 'j'],
      ['Estrella de desplazamientos', 'Desde el centro, ve a 6 puntos marcados de la pista en el orden que quieras, golpea en el aire y vuelve.', 20, 8, 40, .95, null, '']]
  },
  combate: {
    _: [['Técnica en sombra', 'Combinaciones de golpes o desplazamientos sin compañero, a ritmo controlado.', 180, 2, 60, .6, [8, 12, 80], 'j'],
      ['Trabajo en saco', 'Combinaciones al saco por asaltos: primero precisión y luego velocidad, sin bajar la guardia.', 120, 3, 60, .85, [15, 25, 60], ''],
      ['Desplazamientos en guardia', 'Pasos adelante, atrás y laterales en guardia, sin cruzar los pies, cambiando de dirección cada pocos segundos.', 60, 4, 30, .6, [10, 14, 76], 'j']],
    guardia: [['Desplazamientos en guardia', 'Pasos adelante, atrás y laterales en guardia, sin cruzar los pies, cambiando de dirección cada pocos segundos.', 60, 4, 30, .6, [10, 14, 76], 'j'],
      ['Técnica en sombra', 'Combinaciones de golpes o desplazamientos sin compañero, a ritmo controlado.', 180, 2, 60, .6, [8, 12, 80], 'j']],
    ataque: [['Trabajo en saco', 'Combinaciones al saco por asaltos: primero precisión y luego velocidad, sin bajar la guardia.', 120, 3, 60, .85, [15, 25, 60], ''],
      ['Combinaciones en sombra', 'Combinaciones de 2 a 4 golpes o técnicas en sombra, a máxima velocidad, volviendo siempre a la guardia.', 30, 6, 45, .9, null, 'j']],
    defensa: [['Esquivas en sombra', 'En guardia, esquiva, bloquea y responde en sombra imaginando el ataque del rival. Cambia de lado cada serie.', 60, 4, 40, .7, [10, 15, 75], 'j'],
      ['Esquiva y contraataque al saco', 'Esquiva o bloqueo imaginario y contraataque inmediato al saco, lo más rápido posible.', 20, 6, 40, .9, null, '']],
    agarre: [['Caídas seguras', 'Caídas hacia atrás, de lado y rodando sobre el tatami, con la cabeza protegida.', 30, 6, 30, .6, null, 'j'],
      ['Entradas con goma', 'Entradas de la técnica de proyección con una goma elástica atada a un poste, por series y buscando velocidad.', 20, 6, 45, .8, null, '']]
  },
  beisbol: {
    _: [['Bateo sobre soporte', 'Bateo sobre soporte (tee) buscando contacto limpio y giro de cadera.', 180, 3, 60, .65, [30, 20, 50], 'j'],
      ['Mecánica de lanzamiento', 'Lanzamientos cortos y progresivos cuidando el brazo; nunca al máximo sin calentar el hombro.', 300, 1, 60, .5, [10, 10, 80], 'j'],
      ['Robo de base', 'Salida y sprint de 27 m entre bases al máximo.', 4, 6, 120, 1, null, '']],
    bateo: [['Bateo sobre soporte', 'Bateo sobre soporte (tee) buscando contacto limpio y giro de cadera.', 180, 3, 60, .65, [30, 20, 50], 'j'],
      ['Bateo en sombra', 'Swing sin pelota delante de un espejo: posición, paso, giro de cadera y acabado. Primero despacio y luego a velocidad.', 30, 6, 30, .5, [10, 10, 80], 'j']],
    lanzamiento: [['Mecánica de lanzamiento', 'Lanzamientos cortos y progresivos cuidando el brazo; nunca al máximo sin calentar el hombro.', 300, 1, 60, .5, [10, 10, 80], 'j'],
      ['Lanzar a una diana', 'Lanzamientos a una diana en la pared o en una red, a distintas alturas, contando los lanzamientos y respetando el límite por edad.', 300, 1, 60, .6, [10, 10, 80], '']],
    fildeo: [['Rodados contra la pared', 'Lanza la pelota contra una pared para que vuelva rodando; atrápala abajo con el guante delante y haz el gesto de lanzar.', 60, 4, 40, .6, [10, 15, 75], 'j'],
      ['Elevados solo', 'Lánzate la pelota alta y atrápala con las dos manos, colocándote debajo a tiempo.', 60, 4, 40, .55, [10, 15, 75], 'j']],
    bases: [['Robo de base', 'Salida y sprint de 27 m entre bases al máximo.', 4, 6, 120, 1, null, ''],
      ['Giro en primera', 'Carrera de home a segunda pisando primera por dentro.', 6, 6, 90, .95, null, 'j']]
  },
  general: {
    _: [['Técnica de ejercicios básicos', 'Sentadilla, bisagra de cadera, empuje y tracción con poco peso, despacio y bien.', 300, 1, 60, .5, [10, 10, 80], 'j'],
      ['Circuito de coordinación', 'Escalera de agilidad, saltos laterales y lanzamientos de balón.', 30, 6, 30, .7, null, 'j'],
      ['Juegos de habilidad con balón', 'Retos con un balón: lanzar y atrapar, botar mientras caminas, dar toques sin que caiga. Intenta superar tu marca.', 60, 5, 30, .6, [10, 15, 75], 'j']],
    juego: [['Juegos de habilidad con balón', 'Retos con un balón: lanzar y atrapar, botar mientras caminas, dar toques sin que caiga. Intenta superar tu marca.', 60, 5, 30, .6, [10, 15, 75], 'j'],
      ['Carrera de obstáculos', 'Recorrido con conos, aros y vallas bajas: saltar, gatear y correr. Repite intentando hacerlo más rápido.', 30, 6, 45, .8, null, 'j']]
  }
};
// en los deportes individuales se usan sus propios ejercicios, menos los que piden grupo, rival o ayuda
const CL_SOLO_NO = new Set(['Serie acrobática', 'Cambios de ritmo en grupo', 'Salida en grupo', 'Rueda en grupo', 'Sprint final', 'Reacción a colores', 'Juego en equipo', 'Balón tiro', 'Relevos con balón']);
function clSoloPara(sp, k, cat) {
  const S = CL_SOLO[sp], nino = clNino(cat), sinA = E => nino ? E.filter(x => !x[7]?.includes('a')) : E;
  const gen = (S?._ || (CL_TEC[sp] || CL_TEC.general).filter(x => !CL_SOLO_NO.has(x[0])));
  let E = S?.[k] || (k && clAspDe(sp, k) ? clAspDe(sp, k).ej.filter(x => !CL_SOLO_NO.has(x[0])) : gen);
  E = sinA(E);
  if (E.length < 2) E = E.concat(sinA(gen).filter(x => !E.some(y => y[0] === x[0]))).slice(0, 2);
  return E.length ? E : gen.slice(0, 1);
}
// técnica y físico juntos cuando entrena solo: sin duelos ni juegos con otros
const CL_INT_SOLO = { fuerza: 'Fuerza: el gesto del deporte contra resistencia (banda elástica, chaleco lastrado, cuesta arriba o arrastre), sin perder la técnica.',
  velocidad: 'Velocidad: cada acción empieza con una salida o un cambio de ritmo al máximo de 5–15 m y termina con el gesto técnico a toda velocidad. Se vuelve caminando.' };
const CL_INT_SOLO_NINO = { fuerza: 'Fuerza jugando: saltos, cuadrupedias y equilibrios antes o durante la tarea técnica.',
  anaerobica: 'Repetir esfuerzos jugando: retos cortos con la técnica de la tarea, con pausas para recuperar del todo.' };
const CL_INT_SOLO_X = { fuerza: { por: 'Trabaja la fuerza que se usa en el deporte: arrancadas y gestos contra resistencia.', dw: 'Pausa larga: cada repetición contra resistencia debe salir con toda la fuerza.' } };
// fuerza integrada en deportes sin contacto ni balón: el gesto contra resistencia, no duelos
const clIntSinDuelo = sp => !['futbol', 'futsal', 'baloncesto', 'voleibol', 'balonmano', 'rugby', 'ultimate', 'combate', 'raqueta', 'beisbol'].includes(sp);
