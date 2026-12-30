// ---------- Pliometría: de la fuerza en el gimnasio a los saltos más exigentes, por etapas ----------
// Pestaña «Pliometría» de Entrenador. Usa utilidades de app.js (db, esc, athlete, dayKey, rmOf, injActive, readiness, GS…), de entreno.js, de guia.js y de clase.js.
// La etapa de cada atleta vive en db.tests (test 'plio', un solo registro por atleta), así la ven él y su entrenador.
// Qué está medido y qué es criterio nuestro: fuerza primero, aterrizaje, volumen, descanso y edad salen de los estudios de PM_REF; el número exacto
// de semanas de cada etapa y los topes por edad son una elección prudente dentro de lo estudiado, y la pantalla lo dice.
const pmL = x => Array.isArray(x) ? x[{ es: 0, en: 1, pt: 2 }[LANG] ?? 0] ?? x[0] : x, pmT = s => esc(typeof T === 'function' ? T(s) : s);

// ---------- ejercicios nuevos: figura, músculos, descripción y guía (nombres y textos con clave en i18n/en.json y pt.json) ----------
const PM_FR = { f2: 180 };   // las figuras de lado a lado se ven de frente
Object.assign(EJ_ANIM, {
  pmQuieto: { d: 3.2, k: [EJ_DE_PIE, { tr: 24, t1: 54, k1: 78, t2: 54, k2: 78, u1: -40, e1: 10, u2: -44, e2: 10 }, { tr: 2, f1: 45, f2: 45, u1: 160, e1: 4, u2: 157, e2: 4, up: 18 },
    { tr: 28, t1: 62, k1: 90, t2: 62, k2: 90, u1: 60, e1: 10, u2: 56, e2: 10 }, { tr: 28, t1: 62, k1: 90, t2: 62, k2: 90, u1: 60, e1: 10, u2: 56, e2: 10 }] },
  pmLado2: { d: 1.8, k: [{ ...PM_FR, t1: 18, k1: 24, t2: -10, k2: -24, u1: 30, e1: 90, u2: -30, e2: -90, dx: -16 }, { ...PM_FR, t1: 14, k1: 34, t2: -8, k2: -34, u1: 60, e1: 60, u2: -60, e2: -60, up: 16, dx: 4 },
    { ...PM_FR, t1: 18, k1: 24, t2: -10, k2: -24, u1: 30, e1: 90, u2: -30, e2: -90, dx: 24 }, { ...PM_FR, t1: 14, k1: 34, t2: -8, k2: -34, u1: 60, e1: 60, u2: -60, e2: -60, up: 16, dx: 4 }] },
  pmSkip: { d: 1.4, ref: 'P', k: [{ tr: 6, t1: 20, k1: 24, t2: -20, k2: 40, f2: 40, u1: -20, e1: 80, u2: 20, e2: 80 }, { tr: 2, t1: 88, k1: 92, t2: -10, k2: 4, f2: 45, u1: -40, e1: 80, u2: 110, e2: 60, up: 20 },
    { tr: 6, t2: 20, k2: 24, t1: -20, k1: 40, f1: 40, u2: -20, e2: 80, u1: 20, e1: 80 }, { tr: 2, t2: 88, k2: 92, t1: -10, k1: 4, f1: 45, u2: -40, e2: 80, u1: 110, e1: 60, up: 20 }] },
  pmPatin: { d: 2.2, ref: 'P', k: [{ ...PM_FR, tr: 8, t1: 10, k1: 26, t2: 24, k2: -44, u1: 40, e1: 60, u2: -60, e2: -40, dx: 24 }, { ...PM_FR, t1: 34, k1: 20, t2: -34, k2: -20, u1: 70, e1: 20, u2: -70, e2: -20, up: 12, dx: 0 },
    { ...PM_FR, tr: -8, t1: -24, k1: 44, t2: -10, k2: -26, u1: 60, e1: 40, u2: -40, e2: -60, dx: -24 }, { ...PM_FR, t1: 34, k1: 20, t2: -34, k2: -20, u1: 70, e1: 20, u2: -70, e2: -20, up: 12, dx: 0 }] },
  pmZancada: { d: 2, k: [{ tr: 4, t1: 74, k1: 78, t2: -18, k2: 66, f2: 58, u1: -30, e1: 80, u2: 40, e2: 80 }, { tr: 2, t1: 12, k1: 30, t2: -8, k2: 30, f1: 40, f2: 40, u1: 20, e1: 80, u2: 20, e2: 80, up: 24 },
    { tr: 4, t2: 74, k2: 78, t1: -18, k1: 66, f1: 58, u2: -30, e2: 80, u1: 40, e1: 80, ref: 'P' }, { tr: 2, t2: 12, k2: 30, t1: -8, k1: 30, f1: 40, f2: 40, u1: 20, e1: 80, u2: 20, e2: 80, up: 24 }], ref: 'P' },
  pmTres: { d: 3, k: [{ tr: 34, t1: 60, k1: 88, t2: 60, k2: 88, u1: -50, e1: 10, u2: -54, e2: 10, dx: -44 }, { tr: 24, t1: 56, k1: 60, t2: 56, k2: 60, u1: 110, e1: 10, u2: 106, e2: 10, up: 16, dx: -28 },
    { tr: 30, t1: 60, k1: 88, t2: 60, k2: 88, u1: -30, e1: 10, u2: -34, e2: 10, dx: -10 }, { tr: 24, t1: 56, k1: 60, t2: 56, k2: 60, u1: 110, e1: 10, u2: 106, e2: 10, up: 16, dx: 8 },
    { tr: 30, t1: 60, k1: 88, t2: 60, k2: 88, u1: -30, e1: 10, u2: -34, e2: 10, dx: 26 }, { tr: 24, t1: 56, k1: 60, t2: 56, k2: 60, u1: 110, e1: 10, u2: 106, e2: 10, up: 16, dx: 44 }, { tr: 30, t1: 70, k1: 96, t2: 70, k2: 96, u1: 70, e1: 10, u2: 66, e2: 10, dx: 62 }] },
  pmPecho: { d: 1.8, k: [{ tr: 22, t1: 50, k1: 74, t2: 50, k2: 74, u1: -40, e1: 10, u2: -44, e2: 10 }, { tr: 8, t1: 128, k1: 132, t2: 126, k2: 132, f1: 20, f2: 20, u1: 74, e1: 40, u2: 70, e2: 40, up: 26 }] },
  pmGiro: { d: 2.4, k: [{ tr: 20, t1: 50, k1: 74, t2: 50, k2: 74, u1: -40, e1: 10, u2: -44, e2: 10 }, { t1: 8, k1: 10, t2: -8, k2: -10, f1: 45, f2: 135, u1: 40, e1: 80, u2: -40, e2: -80, up: 26 },
    { tr: -20, t1: -50, k1: -74, t2: -50, k2: -74, f1: 180, f2: 180, u1: -50, e1: -10, u2: -46, e2: -10 }, { t1: 8, k1: 10, t2: -8, k2: -10, f1: 45, f2: 135, u1: 40, e1: 80, u2: -40, e2: -80, up: 26 }] },
  pmBound: { d: 1.3, ref: 'P', k: [{ tr: 10, t1: 74, k1: 78, t2: -40, k2: 14, f2: 45, u1: -50, e1: 60, u2: 70, e2: 60, up: 20 }, { tr: 8, t1: 24, k1: 20, t2: 10, k2: 80, f2: 20, u1: 0, e1: 60, u2: 0, e2: 60 },
    { tr: 10, t2: 74, k2: 78, t1: -40, k1: 14, f1: 45, u2: -50, e2: 60, u1: 70, e1: 60, up: 20 }, { tr: 8, t2: 24, k2: 20, t1: 10, k1: 80, f1: 20, u2: 0, e2: 60, u1: 0, e1: 60 }] },
  pmHop: { d: 1.8, k: [{ tr: 14, t1: 34, k1: 50, t2: 10, k2: 90, u1: -40, e1: 40, u2: -44, e2: 40, dx: -34 }, { tr: 10, t1: 60, k1: 96, t2: 40, k2: 70, f1: 30, u1: 70, e1: 40, u2: 66, e2: 40, up: 18, dx: -12 },
    { tr: 14, t1: 34, k1: 50, t2: 10, k2: 90, u1: -40, e1: 40, u2: -44, e2: 40, dx: 10 }, { tr: 10, t1: 60, k1: 96, t2: 40, k2: 70, f1: 30, u1: 70, e1: 40, u2: 66, e2: 40, up: 18, dx: 32 }, { tr: 14, t1: 34, k1: 50, t2: 10, k2: 90, u1: -40, e1: 40, u2: -44, e2: 40, dx: 54 }] },
  pmQuieta: { d: 3, k: [{ tr: 14, t1: 34, k1: 50, t2: 10, k2: 90, u1: -40, e1: 40, u2: -44, e2: 40, dx: -20 }, { tr: 10, t1: 50, k1: 50, t2: 20, k2: 80, f1: 20, u1: 90, e1: 10, u2: 86, e2: 10, up: 14, dx: 4 },
    { tr: 20, t1: 48, k1: 70, t2: 14, k2: 90, u1: 66, e1: 10, u2: 62, e2: 10, dx: 28 }, { tr: 20, t1: 48, k1: 70, t2: 14, k2: 90, u1: 66, e1: 10, u2: 62, e2: 10, dx: 28 }] },
  pmDropF: { d: 2.8, esc: 'cajonI', k: [{ g: 24, dx: -30 }, { g: 24, dx: -10, t1: 30, k1: 30, up: 6 }, { tr: 22, t1: 40, k1: 60, t2: 40, k2: 60, u1: -40, e1: 10, u2: -44, e2: 10, dx: 6 },
    { tr: 26, t1: 56, k1: 56, t2: 56, k2: 56, f1: 20, f2: 20, u1: 120, e1: 10, u2: 116, e2: 10, up: 20, dx: 36 }, { tr: 30, t1: 74, k1: 98, t2: 74, k2: 98, u1: 66, e1: 10, u2: 62, e2: 10, dx: 62 }] },
  pmPase: { d: 2, pr: 'mb', esc: 'pared', k: [{ tr: 4, t1: 26, k1: 26, t2: -14, k2: 10, u1: 20, e1: 116, u2: 18, e2: 116, dx: -4 }, { tr: 12, t1: 32, k1: 30, t2: -20, k2: 6, f2: 24, u1: 88, e1: 2, u2: 86, e2: 2, dx: -4 },
    { tr: 12, t1: 32, k1: 30, t2: -20, k2: 6, f2: 24, u1: 88, e1: 2, u2: 86, e2: 2, dx: -4 }], bola: [null, null, [96, 50]] },
  pmSuelo: { d: 2.2, pr: 'mb', k: [{ f1: 30, f2: 30, u1: 172, e1: 8, u2: 170, e2: 8 }, { tr: 46, t1: 50, k1: 66, t2: 50, k2: 66, u1: 40, e1: 0, u2: 38, e2: 0 }, { tr: 50, t1: 54, k1: 70, t2: 54, k2: 70, u1: 30, e1: 0, u2: 28, e2: 0 }], bola: [null, null, [98, 105]] },
  pmGiroB: { d: 2.2, pr: 'mb', esc: 'pared', k: [{ tr: -4, t1: 24, k1: 26, t2: -10, k2: 30, u1: -30, e1: 10, u2: -24, e2: 10, dx: 16 }, { tr: 8, t1: 30, k1: 20, t2: -24, k2: 20, f2: 40, u1: 80, e1: 4, u2: 74, e2: 4, dx: 16 },
    { tr: 8, t1: 30, k1: 20, t2: -24, k2: 20, f2: 40, u1: 84, e1: 4, u2: 78, e2: 4, dx: 16 }], bola: [null, null, [98, 56]] },
  pmFlex: { d: 1.8, ref: 'T1', k: [{ tr: 84, t1: -84, t2: -84, f1: 60, f2: 60, u1: -62, e1: 64, u2: -60, e2: 64, c: ['T1', 'W1'] }, { tr: 68, t1: -68, t2: -68, f1: 60, f2: 60, u1: 0, e1: 0, u2: 2, e2: 0, c: ['T1', 'W1', 9] }] } });
Object.assign(EJ_ANIM_DE, { 'Salto vertical con aterrizaje quieto': 'pmQuieto', 'Saltos laterales con dos pies': 'pmLado2', 'Skipping con salto': 'pmSkip', 'Salto del patinador': 'pmPatin', 'Zancada con salto': 'pmZancada',
  'Tres saltos seguidos': 'pmTres', 'Salto con rodillas al pecho': 'pmPecho', 'Salto con giro': 'pmGiro', 'Multisaltos alternos': 'pmBound', 'Saltos a una pierna seguidos': 'pmHop', 'Salto a una pierna y quieto': 'pmQuieta',
  'Drop jump con salto al frente': 'pmDropF', 'Pase de pecho con balón medicinal': 'pmPase', 'Lanzamiento contra el suelo': 'pmSuelo', 'Lanzamiento lateral con giro': 'pmGiroB', 'Flexión explosiva': 'pmFlex' });
Object.assign(EJ_MUS, Object.fromEntries(Object.entries({   // de la biblioteca de Styrki (CC BY 4.0), por el ejercicio igual o el más parecido
  'Salto vertical con aterrizaje quieto': 'cua glu|isq', 'Saltos laterales con dos pies': 'cua glu pan|abd isq', 'Skipping con salto': 'cua glu fle|pan isq', 'Salto del patinador': 'cua glu pan|isq', 'Zancada con salto': 'cua glu|isq',
  'Tres saltos seguidos': 'cua glu pan|isq abd', 'Salto con rodillas al pecho': 'cua glu|pan fle abd', 'Salto con giro': 'cua glu|isq', 'Multisaltos alternos': 'cua glu fle|pan isq', 'Saltos a una pierna seguidos': 'cua glu pan|isq abd',
  'Salto a una pierna y quieto': 'cua glu pan|isq abd', 'Drop jump con salto al frente': 'cua|glu pan', 'Pase de pecho con balón medicinal': 'pec hom|tri', 'Lanzamiento contra el suelo': 'abd|', 'Lanzamiento lateral con giro': 'abd glu isq|', 'Flexión explosiva': 'pec|hom tri',
  'Aterrizaje pegado': 'cua glu|isq', 'Saltitos de tobillo': 'pan|', 'Saltos a la comba': 'pan|' }).map(([e, m]) => [e, m.split('|').map(x => x.split(' ').filter(Boolean))])));
Object.assign(ENT_EJ, {
  'Salto vertical con aterrizaje quieto': 'Salta hacia arriba a media intensidad y aterriza con los dos pies a la vez. Quédate quieto 2 segundos: aprender a frenar viene antes que saltar más.',
  'Saltos laterales con dos pies': 'Con los pies juntos, salta de lado a lado por encima de una línea, con saltos bajos y rápidos.',
  'Skipping con salto': 'Avanza con saltos de una pierna a la otra: sube fuerte una rodilla y empuja el suelo con la otra pierna.',
  'Salto del patinador': 'Salta de lado de una pierna a la otra, como un patinador, y controla cada caída antes de volver.',
  'Zancada con salto': 'Desde la zancada, salta hacia arriba y cambia de pierna en el aire. Aterriza suave en la zancada contraria.',
  'Tres saltos seguidos': 'Tres saltos hacia delante con los dos pies, sin pausa entre ellos. En el último, aterriza y quédate quieto.',
  'Salto con rodillas al pecho': 'Salta lo más alto que puedas y sube las rodillas hacia el pecho. Aterriza suave y prepara el siguiente.',
  'Salto con giro': 'Salta y gira medio giro en el aire. Aterriza con los dos pies y quieto, y vuelve girando hacia el otro lado.',
  'Multisaltos alternos': 'Corre con zancadas muy largas y elásticas, de una pierna a la otra, buscando distancia en cada apoyo.',
  'Saltos a una pierna seguidos': 'Saltos hacia delante con la misma pierna, sin pausa y con contactos cortos. Es muy exigente: pocas repeticiones.',
  'Salto a una pierna y quieto': 'Da un salto corto hacia delante con una pierna, cae sobre la misma y quédate quieto 2 segundos.',
  'Drop jump con salto al frente': 'Déjate caer del cajón y, al tocar el suelo, salta rápido hacia delante. Aterriza estable con los dos pies.',
  'Pase de pecho con balón medicinal': 'De pie frente a una pared firme, lanza el balón desde el pecho con fuerza y recógelo del rebote.',
  'Lanzamiento contra el suelo': 'Sube el balón por encima de la cabeza y lánzalo contra el suelo con todo el cuerpo. Usa un balón que no rebote.',
  'Lanzamiento lateral con giro': 'De lado a una pared firme, gira la cadera y el tronco y lanza el balón contra la pared.',
  'Flexión explosiva': 'Baja como en una flexión y empuja tan rápido que las manos se despeguen del suelo. Cae con los codos blandos.' });
Object.assign(EJ_GUIA, {
  'Salto vertical con aterrizaje quieto': { p: ['Pies al ancho de la cadera.', 'Baja rápido a un cuarto de sentadilla y salta a media intensidad.', 'Aterriza con los dos pies a la vez, dobla rodillas y cadera y quédate quieto 2 s.'], k: ['aterr', 'rodPie', 'estable'], x: ['rodDentro', 'ruido'], f: 'Ponte de puntillas y baja rápido a la posición de aterrizaje', d: 'Salta más alto con el mismo silencio al caer' },
  'Saltos laterales con dos pies': { p: ['Pies juntos al lado de una línea.', 'Salta por encima de la línea y vuelve, con saltos bajos.', 'Mantén el tronco quieto: se mueven las piernas.'], k: ['contacto', 'rodPie', 'antepie'], x: ['rodDentro', 'largo'], f: 'Con una pausa en cada lado', d: 'Por encima de un cono bajo' },
  'Skipping con salto': { p: ['Empieza caminando y sube una rodilla a la altura de la cadera.', 'Empuja el suelo con la otra pierna hasta despegar.', 'Cae sobre la pierna que empujó y enlaza con la otra.'], k: ['brazos', 'antepie', 'aterr'], x: ['tronco', 'ruido'], f: 'Skipping A, sin despegar', d: 'Busca más altura o más distancia' },
  'Salto del patinador': { p: ['De pie sobre una pierna, con la rodilla un poco doblada.', 'Empuja de lado y cae sobre la otra pierna.', 'Controla la caída con la cadera atrás y vuelve.'], k: ['rodLinea', 'aterr', 'estable'], x: ['rodDentro', 'tronco'], f: 'Salto corto y apoya un momento el otro pie', d: 'Más distancia o sin pausa' },
  'Zancada con salto': { p: ['Ponte en zancada, con el tronco recto.', 'Salta hacia arriba y cambia de pierna en el aire.', 'Aterriza suave en la zancada contraria y sigue.'], k: ['aterr', 'pecho', 'rodPie'], x: ['rodDentro', 'ruido', 'fatiga'], f: 'Zancada hacia atrás, sin salto', d: 'Más altura en cada cambio' },
  'Tres saltos seguidos': { p: ['Pies juntos, brazos atrás.', 'Enlaza tres saltos largos sin pararte.', 'En el tercero, aterriza y aguanta 2 s.'], k: ['brazos', 'contacto', 'estable'], x: ['largo', 'ruido', 'rodDentro'], f: 'Salto horizontal, uno cada vez', d: 'Más distancia total' },
  'Salto con rodillas al pecho': { p: ['Baja a un cuarto de sentadilla.', 'Salta alto y sube las rodillas hacia el pecho.', 'Estira las piernas antes de caer y aterriza suave.'], k: ['explos', 'aterr', 'brazos'], x: ['espRed', 'ruido', 'fatiga'], f: 'Sentadilla con salto', d: 'Saltos seguidos, con contacto corto' },
  'Salto con giro': { p: ['Pies al ancho de los hombros.', 'Salta y gira medio giro en el aire.', 'Aterriza con los dos pies a la vez y quieto. Alterna el lado.'], k: ['aterr', 'rodPie', 'estable'], x: ['rodDentro', 'ruido'], f: 'Un cuarto de giro', d: 'Encadena el giro con un salto vertical' },
  'Multisaltos alternos': { p: ['Toma 3–4 pasos de carrera suave.', 'Empuja fuerte y sube la rodilla contraria: una zancada muy larga.', 'Cae con el pie debajo del cuerpo y enlaza con la otra pierna.'], k: ['contacto', 'brazos', 'antepie'], x: ['frenar', 'largo', 'fatiga'], f: 'Skipping con salto', d: 'Más distancia en los mismos apoyos' },
  'Saltos a una pierna seguidos': { p: ['De pie sobre una pierna.', 'Salta hacia delante y vuelve a saltar en cuanto toques el suelo.', 'Aterriza estable en el último.'], k: ['contacto', 'rodLinea', 'brazos'], x: ['rodDentro', 'largo', 'fatiga'], f: 'Salto a una pierna hacia delante, con pausa', d: 'Más distancia, sin alargar el contacto' },
  'Salto a una pierna y quieto': { p: ['De pie sobre una pierna, con la rodilla un poco doblada.', 'Salta corto hacia delante y cae sobre la misma pierna.', 'Quédate quieto 2 s antes de repetir.'], k: ['rodLinea', 'aterr', 'estable'], x: ['rodDentro', 'tronco'], f: 'Salta con una pierna y cae con las dos', d: 'Más distancia o hacia los lados' },
  'Drop jump con salto al frente': { p: ['Súbete a un cajón de 20–30 cm.', 'Déjate caer con los dos pies y, al tocar el suelo, salta hacia delante.', 'Aterriza estable y vuelve caminando.'], k: ['contacto', 'aterr', 'brazos'], x: ['largo', 'ruido', 'fatiga'], f: 'Aterrizaje pegado', d: 'Más distancia, con el mismo cajón' },
  'Pase de pecho con balón medicinal': { p: ['De pie a un paso de una pared firme, balón en el pecho.', 'Estira los brazos y lanza con fuerza, ayudándote con las piernas.', 'Recoge el balón con los codos doblados y repite.'], k: ['explos', 'core', 'hombros'], x: ['arquear', 'encoge'], f: 'Balón más ligero', d: 'Desde rodillas, solo con el tronco y los brazos' },
  'Lanzamiento contra el suelo': { p: ['Pies al ancho de los hombros, balón en las manos.', 'Súbelo por encima de la cabeza y estírate.', 'Lánzalo contra el suelo doblando la cadera y las rodillas.'], k: ['explos', 'core', 'espalda'], x: ['espRed', 'brazosSolo'], f: 'Balón más ligero', d: 'Lánzalo a un lado y al otro' },
  'Lanzamiento lateral con giro': { p: ['De lado a la pared, a unos dos pasos, balón junto a la cadera de atrás.', 'Gira primero la cadera y después el tronco.', 'Suelta el balón contra la pared y repite. Cambia de lado.'], k: ['explos', 'core', 'espalda'], x: ['brazosSolo', 'espRed'], f: 'Balón más ligero y más despacio', d: 'Con un paso previo' },
  'Flexión explosiva': { p: ['Colócate en posición de flexión.', 'Baja con control y empuja lo más rápido posible.', 'Despega un poco las manos y cae con los codos blandos.'], k: ['recto', 'codos', 'explos'], x: ['cadCae', 'codAbre', 'fatiga'], f: 'Con las manos en un banco', d: 'Con palmada' } });

// ---------- catálogo: etapa en la que entra, dirección (v arriba, h adelante, l de lado, t tronco y brazos, a frenar), material y para qué sirve ----------
const PM_EJ = {
  'Saltitos de tobillo': [0, 'v', '', 'Tobillos firmes que rebotan. Prepara el tendón de Aquiles.', 'Firm ankles that bounce. Prepares the Achilles tendon.', 'Tornozelos firmes que quicam. Prepara o tendão de Aquiles.'],
  'Saltos a la comba': [0, 'v', '', 'Rebote suave y ritmo: buen calentamiento de cualquier etapa.', 'Gentle bounce and rhythm: a good warm-up at any stage.', 'Rebote suave e ritmo: bom aquecimento em qualquer etapa.'],
  'Aterrizaje pegado': [0, 'a', '', 'Aprender a frenar el cuerpo antes de pedirle que rebote.', 'Learn to brake your body before asking it to bounce.', 'Aprender a frear o corpo antes de pedir que ele quique.'],
  'Salto vertical con aterrizaje quieto': [0, 'a', '', 'Une un salto suave con una caída controlada.', 'Joins a gentle jump with a controlled landing.', 'Une um salto suave com uma queda controlada.'],
  'Saltos laterales con dos pies': [0, 'l', '', 'Primeros saltos de lado, con poca altura.', 'First sideways jumps, at low height.', 'Primeiros saltos de lado, com pouca altura.'],
  'Sentadilla con salto': [1, 'v', '', 'El primer salto con intención de altura.', 'The first jump with real intent for height.', 'O primeiro salto com intenção de altura.'],
  'Salto horizontal': [1, 'h', '', 'Empujar hacia delante, como al arrancar.', 'Pushing forward, like at a start.', 'Empurrar para a frente, como na arrancada.'],
  'Skipping con salto': [1, 'h', '', 'Empuje de una pierna con poco impacto. Coordina brazos y rodillas.', 'One-leg push with low impact. Coordinates arms and knees.', 'Impulso de uma perna com pouco impacto. Coordena braços e joelhos.'],
  'Saltos al cajón': [1, 'v', 'caj', 'Saltar alto con una caída más suave, porque aterrizas arriba.', 'Jumping high with a softer landing, because you land on top.', 'Saltar alto com uma queda mais suave, porque você aterrissa em cima.'],
  'Pase de pecho con balón medicinal': [1, 't', 'bal', 'Empuje rápido de brazos: pases, golpes y placajes.', 'Fast arm push: passes, punches and tackles.', 'Empurrão rápido de braços: passes, golpes e tackles.'],
  'Zancada con salto': [2, 'v', '', 'Potencia con las piernas separadas, como al correr.', 'Power with split legs, like when running.', 'Potência com as pernas separadas, como ao correr.'],
  'Salto con rodillas al pecho': [2, 'v', '', 'Más altura y un rebote más rápido.', 'More height and a faster rebound.', 'Mais altura e um rebote mais rápido.'],
  'Salto con giro': [2, 'v', '', 'Controlar la caída después de girar en el aire.', 'Controlling the landing after turning in the air.', 'Controlar a queda depois de girar no ar.'],
  'Tres saltos seguidos': [2, 'h', '', 'Encadenar saltos hacia delante sin perder velocidad.', 'Linking forward jumps without losing speed.', 'Encadear saltos para a frente sem perder velocidade.'],
  'Salto del patinador': [2, 'l', '', 'Empujar y frenar de lado: cambios de dirección.', 'Pushing and braking sideways: changes of direction.', 'Empurrar e frear de lado: mudanças de direção.'],
  'Salto a una pierna y quieto': [2, 'a', '', 'Primer aterrizaje a una pierna, con control de la rodilla.', 'First one-leg landing, with knee control.', 'Primeira aterrissagem com uma perna, com controle do joelho.'],
  'Lanzamiento de balón medicinal': [2, 't', 'bal', 'Potencia de todo el cuerpo sin impacto al caer.', 'Whole-body power with no landing impact.', 'Potência do corpo todo sem impacto na queda.'],
  'Lanzamiento contra el suelo': [2, 't', 'bal', 'Tronco y hombros rápidos: remates, saques y lanzamientos.', 'Fast trunk and shoulders: spikes, serves and throws.', 'Tronco e ombros rápidos: cortadas, saques e arremessos.'],
  'Saltos de vallas bajas': [3, 'v', 'val', 'Rebotar seguido con contactos cortos.', 'Rebounding in a row with short contacts.', 'Quicar em sequência com contatos curtos.'],
  'Salto a una pierna hacia delante': [3, 'h', '', 'Encadenar saltos con una pierna y terminar estable.', 'Linking one-leg hops and finishing steady.', 'Encadear saltos com uma perna e terminar estável.'],
  'Saltos laterales a una pierna': [3, 'l', '', 'Control de rodilla y tobillo en apoyos rápidos de lado.', 'Knee and ankle control in quick sideways steps.', 'Controle de joelho e tornozelo em apoios rápidos de lado.'],
  'Multisaltos alternos': [3, 'h', '', 'La zancada de carrera, más larga y más potente.', 'The running stride, longer and more powerful.', 'A passada de corrida, mais longa e mais potente.'],
  'Salto con mancuernas': [3, 'v', 'man', 'Saltar con un poco de peso: une la fuerza con la velocidad.', 'Jumping with a little weight: joins strength and speed.', 'Saltar com um pouco de peso: une força e velocidade.'],
  'Lanzamiento lateral con giro': [3, 't', 'bal', 'Pasar la fuerza de la cadera al tronco y a los brazos.', 'Passing force from hips to trunk and arms.', 'Passar a força do quadril para o tronco e os braços.'],
  'Flexión explosiva': [3, 't', '', 'El rebote, pero con los brazos.', 'The rebound, but with your arms.', 'O rebote, mas com os braços.'],
  'Drop jump': [4, 'v', 'caj', 'El rebote más exigente: caer y salir disparado hacia arriba.', 'The toughest rebound: drop and shoot straight up.', 'O rebote mais exigente: cair e sair disparado para cima.'],
  'Drop jump con salto al frente': [4, 'h', 'caj', 'Convertir la caída en salto hacia delante.', 'Turning the drop into a forward jump.', 'Transformar a queda em salto para a frente.'],
  'Saltos a una pierna seguidos': [4, 'h', '', 'Toda la carga en una pierna, sin pausa.', 'All the load on one leg, with no pause.', 'Toda a carga em uma perna, sem pausa.'],
  'Sentadilla con salto con barra': [4, 'v', 'bar', 'Saltar con la barra ligera, para quien ya domina la sentadilla.', 'Jumping with a light bar, for those who have mastered the squat.', 'Saltar com a barra leve, para quem já domina o agachamento.'] };
const pmPara = ex => pmL(PM_EJ[ex].slice(3));
const PM_MAT = { caj: ['Cajón o escalón', 'Box or step', 'Caixa ou degrau'], val: ['Vallas o conos bajos', 'Low hurdles or cones', 'Barreiras ou cones baixos'], man: ['Mancuernas', 'Dumbbells', 'Halteres'], bal: ['Balón medicinal', 'Medicine ball', 'Bola medicinal'], bar: ['Barra', 'Barbell', 'Barra'] };
const PM_ALT = { 'Saltos al cajón': 'Sentadilla con salto', 'Salto con mancuernas': 'Zancada con salto', 'Saltos de vallas bajas': 'Salto con rodillas al pecho', 'Drop jump': 'Saltos de vallas bajas', 'Drop jump con salto al frente': 'Tres saltos seguidos' };   // sin ese material

// ---------- las 5 etapas ----------
// saltos: [ejercicio, series en las semanas 1 a 4, repeticiones, 'p' por pierna o 'l' por lado, descanso en s]. fz: bloque de fuerza de la etapa de base
const PM_ET = [
  { n: ['Base de fuerza', 'Strength base', 'Base de força'], c: ['Fuerza', 'Strength', 'Força'], rpe: 6,
    q: ['Fuerza en el gimnasio para preparar músculos y tendones, y aprender a caer. Los saltos son pocos y suaves.', 'Gym strength to prepare muscles and tendons, and learning to land. The jumps are few and gentle.', 'Força na academia para preparar músculos e tendões, e aprender a cair. Os saltos são poucos e suaves.'],
    A: [['Saltitos de tobillo', [2, 2, 2, 2], 10, '', 60], ['Aterrizaje pegado', [2, 3, 3, 3], 5, '', 60], ['Salto vertical con aterrizaje quieto', [2, 2, 3, 3], 5, '', 60]],
    B: [['Saltitos de tobillo', [2, 2, 2, 2], 10, '', 60], ['Salto vertical con aterrizaje quieto', [2, 3, 3, 3], 5, '', 60], ['Saltos laterales con dos pies', [1, 1, 2, 2], 8, '', 60]],
    fA: [['Sentadilla goblet', 'Sentadilla con peso corporal', '3 × 10', 90], ['Peso muerto rumano con mancuernas', 'Puente de glúteos a una pierna', '3 × 10', 90], ['Elevación de talones', '', '3 × 12', 60], ['Plancha', '', '3 × 30 s', 45]],
    fB: [['Zancada hacia atrás', '', '3 × 8 por pierna', 90], ['Puente de glúteos a una pierna', '', '3 × 10 por pierna', 60], ['Elevación de talones', '', '3 × 12', 60], ['Plancha lateral', '', '2 × 20 s por lado', 45]] },
  { n: ['Saltos básicos', 'Basic jumps', 'Saltos básicos'], c: ['Básicos', 'Basic', 'Básicos'], rpe: 5,
    q: ['Saltos con los dos pies y de baja intensidad. La meta es caer suave y en silencio, no saltar más.', 'Two-foot, low-intensity jumps. The goal is to land softly and quietly, not to jump higher.', 'Saltos com os dois pés e de baixa intensidade. A meta é cair suave e em silêncio, não saltar mais.'],
    A: [['Saltitos de tobillo', [2, 2, 2, 2], 10, '', 60], ['Sentadilla con salto', [2, 3, 3, 3], 5, '', 90], ['Salto horizontal', [2, 3, 3, 3], 4, '', 90], ['Saltos laterales con dos pies', [2, 2, 3, 3], 8, '', 60], ['Pase de pecho con balón medicinal', [2, 3, 3, 3], 6, '', 60]],
    B: [['Saltitos de tobillo', [2, 2, 2, 2], 10, '', 60], ['Saltos al cajón', [2, 3, 3, 3], 5, '', 90], ['Salto vertical con aterrizaje quieto', [2, 3, 3, 3], 5, '', 60], ['Skipping con salto', [2, 2, 2, 3], 10, '', 60], ['Pase de pecho con balón medicinal', [2, 3, 3, 3], 6, '', 60]] },
  { n: ['Saltos de potencia', 'Power jumps', 'Saltos de potência'], c: ['Potencia', 'Power', 'Potência'], rpe: 6,
    q: ['Más altura y más distancia, y los primeros aterrizajes a una pierna.', 'More height and distance, and the first one-leg landings.', 'Mais altura e distância, e as primeiras aterrissagens com uma perna.'],
    A: [['Saltos al cajón', [3, 3, 4, 4], 5, '', 120], ['Zancada con salto', [2, 3, 3, 3], 6, '', 90], ['Salto con rodillas al pecho', [2, 3, 3, 3], 5, '', 120], ['Salto con giro', [2, 2, 2, 3], 4, '', 60], ['Saltitos de tobillo', [2, 2, 2, 2], 12, '', 60], ['Lanzamiento de balón medicinal', [3, 3, 3, 3], 5, '', 60]],
    B: [['Tres saltos seguidos', [5, 5, 6, 6], 3, '', 60], ['Salto del patinador', [2, 3, 3, 3], 8, '', 90], ['Salto a una pierna y quieto', [2, 2, 2, 2], 4, 'p', 60], ['Skipping con salto', [2, 2, 3, 3], 10, '', 60], ['Lanzamiento contra el suelo', [3, 3, 3, 3], 6, '', 60]] },
  { n: ['Una pierna y rebote', 'One leg and rebound', 'Uma perna e rebote'], c: ['1 pierna', '1 leg', '1 perna'], rpe: 7,
    q: ['Contactos cortos con el suelo y más trabajo a una pierna, como en la carrera y los cambios de dirección.', 'Short ground contacts and more one-leg work, like in running and changes of direction.', 'Contatos curtos com o chão e mais trabalho com uma perna, como na corrida e nas mudanças de direção.'],
    A: [['Saltos de vallas bajas', [3, 4, 4, 4], 5, '', 120], ['Salto a una pierna hacia delante', [3, 3, 3, 4], 3, 'p', 90], ['Salto con mancuernas', [3, 3, 4, 4], 4, '', 120], ['Saltitos de tobillo', [3, 3, 3, 3], 10, '', 60], ['Lanzamiento contra el suelo', [3, 3, 3, 3], 6, '', 60]],
    B: [['Multisaltos alternos', [3, 3, 4, 4], 8, '', 120], ['Saltos laterales a una pierna', [2, 2, 3, 3], 5, 'p', 90], ['Tres saltos seguidos', [5, 5, 5, 5], 3, '', 60], ['Salto del patinador', [2, 3, 3, 3], 6, '', 90], ['Lanzamiento lateral con giro', [2, 3, 3, 3], 5, 'l', 60]] },
  { n: ['Alta intensidad', 'High intensity', 'Alta intensidade'], c: ['Máxima', 'Maximum', 'Máxima'], rpe: 7,
    q: ['Los saltos más exigentes, como el drop jump. Menos cantidad, máxima calidad y descansos largos.', 'The toughest jumps, like the drop jump. Less volume, top quality and long rests.', 'Os saltos mais exigentes, como o drop jump. Menos quantidade, máxima qualidade e pausas longas.'],
    A: [['Drop jump', [2, 3, 3, 4], 5, '', 150], ['Saltos de vallas bajas', [3, 3, 4, 4], 5, '', 120], ['Saltos a una pierna seguidos', [2, 2, 2, 2], 4, 'p', 120], ['Salto con mancuernas', [3, 3, 3, 3], 4, '', 120], ['Flexión explosiva', [3, 3, 3, 3], 5, '', 60]],
    B: [['Multisaltos alternos', [3, 4, 4, 4], 8, '', 120], ['Drop jump con salto al frente', [2, 3, 3, 3], 4, '', 150], ['Saltos laterales a una pierna', [2, 3, 3, 3], 5, 'p', 90], ['Lanzamiento lateral con giro', [3, 3, 3, 3], 5, 'l', 60]] }];
const PM_SEM = 4, PM_SEM0 = [8, 4, 2, 2];   // semanas de cada etapa; la de fuerza depende de lo que ya haya entrenado (criterio nuestro)
// lo que hay que cumplir para pasar a la etapa siguiente
const PM_CK = {
  tec: ['Hago 10 sentadillas y 10 zancadas por pierna con buena técnica y sin dolor.', 'I do 10 squats and 10 lunges per leg with good technique and no pain.', 'Faço 10 agachamentos e 10 avanços por perna com boa técnica e sem dor.'],
  uni: ['Aguanto 30 segundos quieto sobre cada pierna.', 'I hold still for 30 seconds on each leg.', 'Aguento 30 segundos parado em cada perna.'],
  caida: ['Caigo quieto y en silencio 5 veces seguidas, con las rodillas en línea con los pies.', 'I land still and quietly 5 times in a row, with knees in line with my feet.', 'Caio parado e em silêncio 5 vezes seguidas, com os joelhos alinhados aos pés.'],
  sent1: ['Me siento y me levanto de un banco con una pierna, 5 veces, sin que la rodilla se meta hacia dentro.', 'I sit down on and stand up from a bench on one leg, 5 times, without the knee caving in.', 'Sento e levanto de um banco com uma perna, 5 vezes, sem o joelho entrar para dentro.'],
  una: ['Salto a una pierna y me quedo quieto 2 segundos, 3 veces con cada una.', 'I hop on one leg and hold still for 2 seconds, 3 times on each.', 'Salto com uma perna e fico parado 2 segundos, 3 vezes com cada uma.'],
  fza: ['Hago 5 sentadillas en 5 segundos con el 60 % de mi peso, o ya levanto 1,5 veces mi peso en sentadilla.', 'I do 5 squats in 5 seconds with 60% of my body weight, or I already squat 1.5 times my body weight.', 'Faço 5 agachamentos em 5 segundos com 60 % do meu peso, ou já levanto 1,5 vez meu peso no agachamento.'],
  dolor: ['Salto sin dolor: como mucho 2 de 10 mientras salto, y al día siguiente ha desaparecido.', 'I jump without pain: 2 out of 10 at most while jumping, and gone by the next day.', 'Salto sem dor: no máximo 2 de 10 enquanto salto, e no dia seguinte já passou.'] };
const PM_PASA = [['tec', 'uni', 'caida', 'dolor'], ['caida', 'dolor'], ['sent1', 'una', 'dolor'], ['fza', 'una', 'dolor']];
// en qué dirección salta más cada deporte
const PM_DEP = { voleibol: 'v', baloncesto: 'v', saltos: 'v', gimnasia: 'v', futbol: 'h', rugby: 'h', velocidad: 'h', ultimate: 'h', beisbol: 'h', fondo: 'h', triatlon: 'h', bmx: 'h', futsal: 'l', balonmano: 'l', raqueta: 'l', patinaje: 'l', combate: 'l' };

// ---------- la etapa de cada atleta ----------
const PM = { f: null, ed: 0, q: 'mia', msg: '', abre: 0 };
const PM_ARRIBA = ['Hombro', 'Codo / muñeca'];   // al volver de estas, se salta, pero sin lanzamientos ni flexiones por ahora
const pmR = a => a && db.tests.find(x => x.athlete === a.id && x.test === 'plio');
const pmEt = (r, i) => Math.max(0, Math.min(r.et, i.tope));
// qué puede hacer hoy: edad, lesiones y tope de etapa. Sin edad se trata como a un menor de 16
function pmInfo(a) {
  const ed = +a.age > 0 ? +a.age : null, i = { ed, nino: ed != null && ed < 12, men: ed == null || ed < 18, mayor: ed >= 60, sinBrazos: false, blo: '', tope: ed == null ? 2 : ed < 12 ? 2 : ed < 16 ? 3 : ed >= 70 ? 1 : ed >= 60 ? 2 : 4, porque: '' };
  i.edad = i.tope; i.porque = ed == null ? 'edad' : ed < 12 ? 'nino' : ed < 16 ? 'joven' : ed >= 60 ? 'mayor' : '';
  (db.injuries || []).filter(x => x.athlete === a.id).forEach(x => {
    if (injActive(x)) { if (i.blo !== 'cabeza') { i.blo = x.zone === 'Cabeza' ? 'cabeza' : 'lesion'; i.zona = x.zone; } }   // con cualquier lesión activa, como el semáforo de la app: sin saltos
    else if (Date.now() - (+x.alta || Date.parse(x.date) + x.days * 864e5) < (x.days > 7 ? 56 : 14) * 864e5) { if (PM_ARRIBA.includes(x.zone)) i.sinBrazos = true; else if (i.tope > 1) { i.tope = 1; i.porque = 'vuelve'; i.larga = x.days > 7; } } });
  return i;
}
// semanas con al menos una sesión hecha desde que empezó la etapa (en la de fuerza también cuentan las de gimnasio)
function pmMarcha(a, r) {
  const S = db.sessions.filter(x => x.athlete === a.id && x.date >= r.ini), P = S.filter(x => x.type === 'Pliometría'), V = r.et === 0 ? S.filter(x => x.type === 'Pliometría' || x.type === 'Fuerza') : P;
  const W = new Set(V.map(x => eLunes(dayKey(x.date)))), L = eLunes(dayKey(Date.now())), hechas = W.size, meta = r.et === 0 ? PM_SEM0[r.fz ?? 0] : PM_SEM;
  const ult = db.sessions.filter(x => x.athlete === a.id && x.type === 'Pliometría').reduce((m, x) => Math.max(m, Date.parse(x.date)), 0);
  return { hechas, meta, sem: hechas + (W.has(L) ? 0 : 1), n: P.length, esta: V.filter(x => eLunes(dayKey(x.date)) === L).length, ult };
}
// sesión de saltos: et etapa, sem semana, letra A o B, i lo que devuelve pmInfo, mat material, menos series que se quitan hoy, dep dirección del deporte
function pmSesion(et, sem, letra, i, mat, menos = 0, dep = '') {
  const E = PM_ET[et], w = Math.min(4, Math.max(1, sem)) - 1, ya = new Set(); let extra = !menos && !i.nino && et > 0 && w > 0 ? dep : '';
  const saltos = E[letra].map(([ex0, S, n, u, d]) => {
    let ex = ex0; const m = PM_EJ[ex][2]; if (m && !mat.includes(m)) { ex = PM_ALT[ex]; if (ex && PM_EJ[ex][2] && !mat.includes(PM_EJ[ex][2])) ex = PM_ALT[ex]; }
    if (!ex || ya.has(ex) || PM_EJ[ex][1] === 't' && i.sinBrazos) return null; ya.add(ex);
    if (ex !== ex0 && ex === 'Tres saltos seguidos') { n = 3; S = [4, 4, 5, 5]; }
    let s = S[w]; if (i.nino) s = Math.min(s, 2); if (extra && PM_EJ[ex][1] === extra) { s++; extra = ''; } s = Math.max(1, s - menos);
    return { ex, s, n, u, d, t: PM_EJ[ex][1], rep: `${s} × ${n}${u === 'p' ? ' por pierna' : u === 'l' ? ' por lado' : ''}${ex === 'Drop jump' ? ' desde 20–30 cm' : ''}` }; }).filter(Boolean);
  const fz = et ? [] : E['f' + letra].map(([ex, pc, rep, d]) => ({ ex: pc && (i.nino || !mat.includes('man')) ? pc : ex, rep: pc === 'Puente de glúteos a una pierna' && !mat.includes('man') ? '3 × 10 por pierna' : rep, d, fz: 1 }));
  const con = saltos.filter(x => x.t !== 't').reduce((z, x) => z + x.s * x.n * (x.u ? 2 : 1), 0);
  const seg = [...saltos, ...fz].reduce((z, x) => z + (x.s || 3) * (35 + x.d), 0);
  return { et, letra, saltos, fz, con, min: Math.round((seg / 60 + 15) / 5) * 5 };
}
// la sesión que le toca a un atleta con su etapa elegida
function pmToca(a, r, menos = 0) {
  const i = pmInfo(a), m = pmMarcha(a, r), et = pmEt(r, i);
  return pmSesion(et, m.sem, m.n % 2 ? 'B' : 'A', i, r.mat || [], menos, PM_DEP[sportOf(a)] || '');
}
// para «Hoy», el macrociclo y el Planificador: la sesión «Pliometría» sale de la etapa del atleta; sin etapa, del nivel, sin pasar nunca de su tope
function pmEnt(p, a, f, nivel, menos) {
  if (!a) return null; const i = pmInfo(a), r = pmR(a), rpe = p.rpe || 5;
  const med = typeof salUlt === 'function' && salEstado(salUlt(a.id))[0] === 'med'; if (med) i.blo ||= 'medico';
  if (i.blo) return { n: pmL(['Hoy sin saltos', 'No jumps today', 'Hoje sem saltos']), rows: [], nota: '',
    obj: i.blo === 'cabeza' ? pmL(['Hay un golpe en la cabeza registrado: nada de saltos hasta que un médico lo autorice.', 'There is a head injury on record: no jumping until a doctor clears it.', 'Há uma pancada na cabeça registrada: nada de saltos até um médico liberar.'])
      : i.blo === 'medico' ? pmL(['El cuestionario de salud pide consultar a un médico antes de entrenar fuerte: los saltos esperan a su visto bueno.', 'The health questionnaire says to see a doctor before training hard: jumps wait until cleared.', 'O questionário de saúde pede consultar um médico antes de treinar forte: os saltos esperam a liberação.'])
      : pmL(['Hay una lesión activa: los saltos vuelven con el alta. Sigue lo que te haya mandado tu médico o fisioterapeuta.', 'There is an active injury: jumps come back once cleared. Follow what your doctor or physiotherapist told you.', 'Há uma lesão ativa: os saltos voltam com a alta. Siga o que seu médico ou fisioterapeuta mandou.']) };
  const lvl = f === 'G' || (!f && rpe <= 5) ? 0 : f === 'E' || (!f && rpe <= 7) ? 1 : 2, et = r ? pmEt(r, i) : Math.min(i.tope, ({ nuevo: [0, 1, 1], medio: [1, 2, 3], avanzado: [1, 2, 4] }[nivel] || [0, 1, 1])[lvl]);
  const S = r ? pmToca(a, r, menos) : pmSesion(et, 2, 'A', i, ['caj', 'val'], menos), E = PM_ET[et];
  return { n: pmL(E.n), obj: pmL(E.q), rows: [...S.saltos, ...S.fz].map(x => [x.ex, x.rep, x.d]),
    nota: 'Pocos saltos y de calidad. Aterriza suave, con las rodillas encima de la punta de los pies (nunca hacia dentro). Si te cansas y aterrizas mal, para.' };
}
function pmGuarda(a, x) {   // un solo registro por atleta: gana el más nuevo en todos los teléfonos
  const u = Date.now(), r = pmR(a); if (r) Object.assign(r, x, { u }); else db.tests.push({ id: 'plio_' + a.id, u, athlete: a.id, test: 'plio', date: new Date(u).toISOString(), et: 0, ini: new Date(u).toISOString(), dias: 2, mat: [], ck: [], ...x });
  db.deleted = db.deleted.filter(z => z.id !== 'plio_' + a.id); persist(); refresh();
}
const pmInicio = (fz, sa) => fz < 2 ? 0 : fz === 3 && sa === 2 ? 2 : 1;   // por dónde se empieza
const pmSube = (r, et) => ({ et, ini: new Date().toISOString(), date: new Date().toISOString(), ck: [] });
// fuerza de sentadilla frente al peso: si ya pasa de 1,5 veces, el requisito se marca solo (solo adultos: a los menores no se les pide un 1RM)
function pmFza(a, i) { const kg = !i.men && +a.kg > 0 ? rmOf(a.id, 'Sentadilla')?.kg : 0; return kg > 0 ? kg / a.kg : 0; }

// ---------- pantalla ----------
const pmBt = (d, t, cl = '', ic = '') => `<button type="button" ${d}${cl ? ` class="${cl}"` : ''}>${ic ? entIco(ic) : ''}${esc(t)}</button>`;
function pmMini(ex) {   // miniatura: la foto si la hay; si no, la figura quieta en su momento más claro
  const s = ejFotoSrc(ex); if (s) return `<img class="pmMi" src="${s}" alt="" width="64" height="48" loading="lazy" decoding="async">`;
  const L = ejPasosFig(ex).match(/<svg[\s\S]*?<\/svg>/g) || [], k = { Plancha: 0 }[ex] ?? Math.min(L.length - 1, L.length > 4 ? 2 : 1);
  return `<span class="pmMi">${(L[k] || '').replace(/<text[\s\S]*?<\/text>/, '')}</span>`;
}
const pmUnd = r => esc(r.replace(' por pierna', pmL([' por pierna', ' per leg', ' por perna'])).replace(' por lado', pmL([' por lado', ' per side', ' por lado'])).replace(' desde ', pmL([' desde ', ' from ', ' de '])));
const pmDes = d => `${pmL(['descanso', 'rest', 'descanso'])} ${d >= 120 ? String(d / 60).replace('.', LANG === 'en' ? '.' : ',') + ' min' : d + ' s'}`;
function pmCuerpo(ex, i) {   // ficha completa: se arma al abrirla
  const e = PM_EJ[ex], fo = ejFotoSrc(ex), no = e && i && e[0] > i.edad;
  return (no ? `<p class="entAviso">${entIco('candado', 'aw')}${pmL(['Todavía no es para ti: por tu edad, tu plan llega hasta la etapa', 'Not for you yet: at your age, your plan goes up to stage', 'Ainda não é para você: pela sua idade, seu plano vai até a etapa'])} ${i.edad}.</p>` : '')
    + clMedia({ ex }) + `<p>${pmT(ENT_EJ[ex] || clDesc(ex))}</p>` + ejGuiaHtml({ ex }, {})
    + (e?.[2] ? `<p class="mut">${pmL(['Material', 'Equipment', 'Material'])}: ${esc(pmL(PM_MAT[e[2]]).toLowerCase())}.</p>` : '')
    + (fo || EJ_REAL[ex] ? '' : `<p class="mut">${pmL(['Este ejercicio todavía no tiene foto: guíate por la figura y los pasos.', 'This exercise has no photo yet: follow the figure and the steps.', 'Este exercício ainda não tem foto: siga a figura e os passos.'])}</p>`);
}
const pmFila = (ex, sub, der = '') => `<details class="pmE" data-pme="${esc(ex)}"><summary>${pmMini(ex)}<span><b>${pmT(ex)}</b><small>${sub}</small></span>${der}</summary><div class="pmB"></div></details>`;
function pmEscala(et, tope, i) {
  return `<ol class="pmEsc">${PM_ET.map((E, k) => { const no = k > i.edad; return `<li class="${et == null ? '' : k < et ? 'ok' : k === et ? 'on' : ''}${no ? ' no' : ''}"${k === et ? ' aria-current="step"' : ''}><i>${et != null && k < et ? entIco('ok') : no ? entIco('candado') : k}</i><span>${esc(pmL(E.c))}</span></li>`; }).join('')}</ol>`;
}
const pmPorque = {
  edad: ['Falta la fecha de nacimiento. Mientras tanto, el plan llega hasta la etapa 2.', 'The date of birth is missing. Until then, the plan goes up to stage 2.', 'Falta a data de nascimento. Enquanto isso, o plano vai até a etapa 2.'],
  nino: ['Antes de los 12 años se aprende jugando: saltos suaves, sin pesas y hasta la etapa 2.', 'Under 12, you learn by playing: gentle jumps, no weights and up to stage 2.', 'Antes dos 12 anos se aprende brincando: saltos suaves, sem pesos e até a etapa 2.'],
  joven: ['Antes de los 16 años el plan llega hasta la etapa 3, sin drop jumps. Con un adulto que sepa mirar la técnica.', 'Under 16, the plan goes up to stage 3, with no drop jumps. With an adult who can check technique.', 'Antes dos 16 anos o plano vai até a etapa 3, sem drop jumps. Com um adulto que saiba observar a técnica.'],
  mayor: ['Desde los 60 años el plan llega hasta la etapa 2, y desde los 70, hasta la 1. Salta con un apoyo cerca si hace falta.', 'From age 60, the plan goes up to stage 2, and from 70, up to stage 1. Jump with support nearby if needed.', 'A partir dos 60 anos o plano vai até a etapa 2, e a partir dos 70, até a 1. Salte com um apoio por perto se precisar.'],
  vuelve: ['Vienes de una lesión reciente: por ahora, saltos básicos, y se vuelve a subir por etapas. Si duele, para y consulta.', 'You are coming back from a recent injury: basic jumps for now, then up again stage by stage. If it hurts, stop and get it checked.', 'Você vem de uma lesão recente: por enquanto, saltos básicos, e depois se sobe de novo por etapas. Se doer, pare e consulte.'] };
function pmForm(a, i, esC) {
  const f = PM.f ||= { fz: null, sa: null, dias: i.men ? 1 : 2, mat: ['caj'] }, yo = !esC;
  const g = (k, t, O) => `<fieldset class="pmQ"><legend>${esc(pmL(t))}</legend><div>${O.map(([v, n]) => pmBt(`data-pmf="${k}:${v}" aria-pressed="${k === 'mat' ? f.mat.includes(v) : String(f[k]) === String(v)}"`, pmL(n), (k === 'mat' ? f.mat.includes(v) : String(f[k]) === String(v)) ? 'on' : '')).join('')}</div></fieldset>`;
  return `<div class="entSes pmF"><h3>${esc(yo ? pmL(['¿Por dónde empiezas?', 'Where do you start?', 'Por onde você começa?']) : `${pmL(['¿Por dónde empieza', 'Where does', 'Por onde começa'])} ${a.name}${LANG === 'en' ? ' start' : ''}?`)}</h3>`
    + g('fz', ['Fuerza de piernas en el gimnasio, seguida y hasta hoy', 'Leg strength at the gym, regular and up to now', 'Força de pernas na academia, seguida e até hoje'], [[0, ['Nada', 'None', 'Nada']], [1, ['Menos de 3 meses', 'Under 3 months', 'Menos de 3 meses']], [2, ['De 3 a 12 meses', '3 to 12 months', 'De 3 a 12 meses']], [3, ['Más de un año', 'Over a year', 'Mais de um ano']]])
    + g('sa', ['Experiencia con ejercicios de salto', 'Experience with jump exercises', 'Experiência com exercícios de salto'], [[0, ['Ninguna', 'None', 'Nenhuma']], [1, ['Un poco', 'A little', 'Um pouco']], [2, ['Más de 6 meses, con buena caída', 'Over 6 months, landing well', 'Mais de 6 meses, com boa queda']]])
    + g('dias', ['Días de saltos por semana', 'Jump days per week', 'Dias de saltos por semana'], [[1, ['1 día', '1 day', '1 dia']], [2, ['2 días', '2 days', '2 dias']], ...(i.men ? [] : [[3, ['3 días', '3 days', '3 dias']]])])
    + g('mat', ['Material que hay (opcional)', 'Equipment available (optional)', 'Material disponível (opcional)'], ['caj', 'val', 'man', 'bal'].map(k => [k, PM_MAT[k]]))
    + (PM.msg ? `<p class="entMsg" role="status">${esc(PM.msg)}</p>` : '') + `<div class="vBtns izq">${pmBt('id="pmIni"', pmL(['Empezar mi progresión', 'Start my progression', 'Começar minha progressão'].map((t, k) => esC ? ['Empezar la progresión', 'Start the progression', 'Começar a progressão'][k] : t)), 'mark set', 'play')}</div></div>`;
}
function pmPorqueHtml(i) {
  const li = L => `<ul>${L.map(x => `<li>${esc(pmL(x))}</li>`).join('')}</ul>`;
  return `<details class="pmD"${i.et == null ? ' open' : ''}><summary>${entIco('matraz')}<b>${pmL(['Por qué primero la fuerza', 'Why strength comes first', 'Por que a força vem primeiro'])}</b></summary>`
    + li([['Al caer de un salto, las piernas frenan varias veces el peso del cuerpo. Con más fuerza se frena mejor y se aprovecha el rebote.', 'When you land from a jump, your legs brake several times your body weight. With more strength you brake better and use the rebound.', 'Ao cair de um salto, as pernas freiam várias vezes o peso do corpo. Com mais força, você freia melhor e aproveita o rebote.'],
      ['Quien tiene poca fuerza gana lo mismo en el salto levantando peso que saltando, y además se queda con mucha más fuerza para lo que viene.', 'People with little strength gain as much jump from lifting as from jumping, and also end up with far more strength for what comes next.', 'Quem tem pouca força ganha o mesmo no salto levantando peso ou saltando, e ainda fica com muito mais força para o que vem.'],
      ['El tendón también se adapta, pero más despacio que el músculo: por eso la base dura semanas y no días.', 'Tendon adapts too, but more slowly than muscle: that is why the base lasts weeks, not days.', 'O tendão também se adapta, mas mais devagar que o músculo: por isso a base dura semanas, não dias.'],
      ['Entrenar fuerza reduce las lesiones del deporte. En jóvenes, los estudios recomiendan ese mismo orden: fuerza y después potencia.', 'Strength training reduces sports injuries. In young people, studies recommend the same order: strength, then power.', 'Treinar força reduz as lesões do esporte. Em jovens, os estudos recomendam essa mesma ordem: força e depois potência.']])
    + `<p class="entNota">${entIco('nota')}${esc(pmL(['Lo que no se sabe: ningún estudio ha probado un número exacto de semanas ni de kilos. Las semanas de cada etapa, los topes por edad y el «1,5 veces tu peso» son un criterio prudente. Los saltos suaves y las caídas sí pueden ir desde el primer día, junto con la fuerza.', 'What is not known: no study has tested an exact number of weeks or kilos. The weeks in each stage, the age limits and the “1.5 times your body weight” are a cautious rule. Gentle jumps and landings can go in from day one, together with strength.', 'O que não se sabe: nenhum estudo testou um número exato de semanas nem de quilos. As semanas de cada etapa, os limites por idade e o «1,5 vez seu peso» são um critério prudente. Os saltos suaves e as quedas podem entrar desde o primeiro dia, junto com a força.']))}</p>`
    + `<div class="vBtns izq">${pmBt('data-sab="fuerzasalto"', pmL(['Ver los estudios', 'See the studies', 'Ver os estudos']), '', 'matraz')}${pmBt('data-ev="gym"', pmL(['Ir a Gimnasio', 'Go to Gym', 'Ir para Academia']), '', 'pesa')}</div></details>`;
}
function pmReglasHtml(i) {
  const R = [['Calienta 10 minutos y salta al principio de la sesión, con el cuerpo fresco: antes de las pesas o de correr.', 'Warm up for 10 minutes and jump at the start of the session, while fresh: before weights or running.', 'Aqueça 10 minutos e salte no começo da sessão, com o corpo descansado: antes dos pesos ou da corrida.'],
    i.men ? ['Deja 3 días entre una sesión de saltos y la siguiente.', 'Leave 3 days between one jump session and the next.', 'Deixe 3 dias entre uma sessão de saltos e a seguinte.'] : ['Deja al menos 48 horas entre una sesión de saltos y la siguiente.', 'Leave at least 48 hours between one jump session and the next.', 'Deixe pelo menos 48 horas entre uma sessão de saltos e a seguinte.'],
    ['Descansa completo entre series. Es calidad, no cansancio.', 'Rest fully between sets. It is about quality, not fatigue.', 'Descanse por completo entre as séries. É qualidade, não cansaço.'],
    ['Suelo firme que amortigüe un poco (césped, pista o tarima) y zapatillas con buen agarre. Evita el cemento.', 'Firm ground with a little give (grass, track or wooden floor) and shoes with good grip. Avoid concrete.', 'Piso firme que amorteça um pouco (grama, pista ou assoalho) e tênis com boa aderência. Evite o cimento.'],
    ['Para ese ejercicio si haces ruido al caer, si las rodillas se van hacia dentro o si cada salto sale más bajo.', 'Stop that exercise if you land loudly, if your knees cave in or if each jump gets lower.', 'Pare esse exercício se fizer barulho ao cair, se os joelhos entrarem ou se cada salto sair mais baixo.'],
    ['Para la sesión si el dolor pasa de 2 sobre 10 o es punzante. Si vuelve, consulta antes de seguir saltando.', 'Stop the session if pain goes above 2 out of 10 or is sharp. If it comes back, get it checked before jumping again.', 'Pare a sessão se a dor passar de 2 em 10 ou for em pontada. Se voltar, consulte antes de continuar saltando.'],
    ['Si tu deporte ya tiene muchos saltos, esos también cuentan: en semanas de partidos, haz menos.', 'If your sport already has many jumps, those count too: in match weeks, do fewer.', 'Se o seu esporte já tem muitos saltos, esses também contam: em semanas de jogos, faça menos.'],
    ...(i.men ? [['En la edad del estirón, si duele bajo la rodilla o en el talón, deja los saltos unos días y consulta si no se va.', 'During the growth spurt, if it hurts below the knee or at the heel, leave jumps for a few days and get it checked if it does not go away.', 'Na fase do estirão, se doer abaixo do joelho ou no calcanhar, deixe os saltos alguns dias e consulte se não passar.']] : [])];
  return `<details class="pmD"><summary>${entIco('escudo')}<b>${pmL(['Reglas para no lesionarte', 'Rules to avoid injury', 'Regras para não se lesionar'])}</b></summary><ul>${R.map(x => `<li>${esc(pmL(x))}</li>`).join('')}</ul></details>`;
}
function pmBiblio(i) {
  const F = [['mia', ['Etapa actual', 'Current stage', 'Etapa atual']], ['0', ['Principiante', 'Beginner', 'Iniciante']], ['2', ['Intermedio', 'Intermediate', 'Intermediário']], ['3', ['Avanzado', 'Advanced', 'Avançado']], ['t', ['Balón y brazos', 'Ball and arms', 'Bola e braços']], ['x', ['Todos', 'All', 'Todos']]];
  const q = i.et == null && PM.q === 'mia' ? '0' : PM.q, ok = ([e, t]) => q === 'x' || (q === 't' ? t === 't' : t !== 't' && (q === 'mia' ? e === i.et : q === '0' ? e < 2 : q === '2' ? e === 2 : e > 2)), L = Object.entries(PM_EJ).filter(([, e]) => ok(e));
  return `<h3 class="entH3">${pmL(['Todos los ejercicios', 'All the exercises', 'Todos os exercícios'])}</h3><p class="mut">${pmL(['Toca uno para ver cómo se hace, los errores comunes y una versión más fácil y otra más difícil.', 'Tap one to see how to do it, common mistakes and an easier and a harder version.', 'Toque em um para ver como se faz, os erros comuns e uma versão mais fácil e outra mais difícil.'])}</p>`
    + `<div class="chips pmCh">${F.filter(([k]) => k !== 'mia' || i.et != null).map(([k, n]) => pmBt(`data-pmq="${k}" aria-pressed="${k === q}"`, pmL(n), k === q ? 'on' : '')).join('')}</div>`
    + `<div class="pmL">${L.map(([ex, e]) => pmFila(ex, esc(pmPara(ex)), `<em${e[0] > i.edad ? ' class="no"' : ''}>${e[0] > i.edad ? entIco('candado') : ''}${pmL(['Etapa', 'Stage', 'Etapa'])} ${e[0]}</em>`)).join('')}</div>`;
}
function pmEquipo(a) {   // entrenador: la etapa de cada uno de sus atletas
  const C = crew(); if (C.length < 2) return '';
  return `<details class="pmD"${PM.abre === 'eq' ? ' open' : ''}><summary>${entIco('equipo')}<b>${pmL(['La etapa de cada atleta', 'Each athlete’s stage', 'A etapa de cada atleta'])}</b></summary><div class="pmEq">${C.slice().sort((x, y) => x.name.localeCompare(y.name)).map(x => { const r = pmR(x), i = pmInfo(x), et = r ? pmEt(r, i) : null;
    return `<button type="button" data-pma="${esc(x.id)}"${x.id === a.id ? ' aria-current="true"' : ''}><b>${esc(x.name)}</b><small>${i.blo ? `<i class="dot r"></i>${pmL(['Lesión activa: sin saltos', 'Active injury: no jumps', 'Lesão ativa: sem saltos'])}` : et == null ? pmL(['Sin empezar', 'Not started', 'Sem começar']) : `${pmL(['Etapa', 'Stage', 'Etapa'])} ${et} · ${esc(pmL(PM_ET[et].n))}`}</small></button>`; }).join('')}</div></details>`;
}
const PM_DN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], PM_DD = { 1: [1], 2: [0, 3], 3: [0, 2, 4] };
function pmPlanHtml(a, r, esC) {   // al Planificador semanal: un atleta o todo su equipo, en los días elegidos
  if (!esC && coach()) return '';
  const p = PM.p ||= { d: null, eq: 0, sem: 4 }, D = p.d || PM_DD[r.dias] || [0, 3], g = esC && crew().length > 1;
  return `<details class="pmD"${PM.abre === 'plan' ? ' open' : ''}><summary>${entIco('cal')}<b>${pmL(['Ponerlo en el Planificador semanal', 'Add it to the Weekly planner', 'Colocar no Planejador semanal'])}</b></summary>`
    + `<fieldset class="pmQ"><legend>${pmL(['Días', 'Days', 'Dias'])}</legend><div>${PM_DN.map((n, k) => pmBt(`data-pmd="${k}" aria-pressed="${D.includes(k)}"`, T(n), D.includes(k) ? 'on' : '')).join('')}</div></fieldset>`
    + (g ? `<fieldset class="pmQ"><legend>${pmL(['Para', 'For', 'Para'])}</legend><div>${pmBt(`data-pmg="0" aria-pressed="${!p.eq}"`, `${pmL(['Solo', 'Only', 'Só'])} ${a.name}`, p.eq ? '' : 'on')}${pmBt(`data-pmg="1" aria-pressed="${!!p.eq}"`, pmL(['Todos, cada uno en su etapa', 'Everyone, each at their stage', 'Todos, cada um na sua etapa']), p.eq ? 'on' : '')}</div></fieldset>` : '')
    + (PM.msg ? `<p class="entMsg" role="status">${esc(PM.msg)}</p>` : '') + `<div class="vBtns izq">${pmBt('id="pmPlan"', pmL(['Poner 4 semanas en el plan', 'Add 4 weeks to the plan', 'Colocar 4 semanas no plano']), 'mark set', 'cal')}</div></details>`;
}
function pmHtml() {
  const a = athlete(), esC = clEsC(); if (!a) return `<p class="mut">${pmL(['Añade primero un deportista.', 'Add an athlete first.', 'Adicione primeiro um atleta.'])}</p>`;
  const i = pmInfo(a), r = pmR(a), salud = typeof gymSalud === 'function' ? gymSalud({ para: 'a:' + a.id }, esC) : { html: '' }, av = (t, ic = 'alerta') => `<p class="entAviso">${entIco(ic, 'aw')}${esc(t)}</p>`;
  const et = r ? pmEt(r, i) : null; i.et = et;
  let h = `<div class="entCab"><div>${esC ? `<small translate="no">${esc(a.name)}</small>` : ''}<h2>${et == null ? pmL(['De la fuerza al salto', 'From strength to jumping', 'Da força ao salto']) : `${pmL(['Etapa', 'Stage', 'Etapa'])} ${et}: ${esc(pmL(PM_ET[et].n))}`}</h2></div></div>` + pmEscala(et, i.tope, i)
    + `<p>${esc(et == null ? pmL(['La pliometría une fuerza y velocidad para saltar más, arrancar antes y cambiar de dirección. Aquí se avanza por etapas: primero fuerza en el gimnasio, después saltos suaves y, al final, los más exigentes.', 'Plyometrics joins strength and speed so you jump higher, start faster and change direction. Here you move up in stages: first gym strength, then gentle jumps and, last, the toughest ones.', 'A pliometria une força e velocidade para saltar mais, arrancar antes e mudar de direção. Aqui se avança por etapas: primeiro força na academia, depois saltos suaves e, no fim, os mais exigentes.']) : pmL(PM_ET[et].q))}</p>`;
  const cola = pmPorqueHtml(i) + pmReglasHtml(i) + (esC ? pmEquipo(a) : '') + pmBiblio(i);
  if (salud.bloquea) return `<div class="pmApp" translate="no">${h}${av(salEstado(salUlt(a.id))[0] === 'med' ? pmL(['Tu cuestionario de salud dice que consultes a un médico antes de entrenar fuerte. Cuando tengas su visto bueno, márcalo en el cuestionario y aquí tendrás tu progresión.', 'Your health questionnaire says to see a doctor before training hard. Once cleared, mark it in the questionnaire and your progression will be here.', 'Seu questionário de saúde diz para consultar um médico antes de treinar forte. Quando tiver a liberação, marque no questionário e aqui estará sua progressão.'])
      : pmL(['Antes de tu primer salto, responde el cuestionario de salud. Es un minuto y se repite una vez al año.', 'Before your first jump, answer the health questionnaire. It takes a minute and repeats once a year.', 'Antes do seu primeiro salto, responda ao questionário de saúde. Leva um minuto e se repete uma vez por ano.']), 'corazon')}`
    + `<div class="vBtns izq">${pmBt('id="pmSal"', pmL(['Responder el cuestionario de salud', 'Answer the health questionnaire', 'Responder ao questionário de saúde']), 'mark set', 'corazon')}</div>${cola}</div>`;
  let s = ''; const pre = salud.html;   // aviso del entrenador (gym.js): fuera del bloque, porque va por el diccionario
  if (i.blo) return `${pre}<div class="pmApp" translate="no">${h}${s}${av(i.blo === 'cabeza' ? pmL(['Hay un golpe en la cabeza registrado: nada de saltos hasta que un médico lo autorice.', 'There is a head injury on record: no jumping until a doctor clears it.', 'Há uma pancada na cabeça registrada: nada de saltos até um médico liberar.'])
      : `${pmL(['Lesión activa', 'Active injury', 'Lesão ativa'])} (${T(i.zona)}): ${pmL(['los saltos vuelven con el alta, y desde los más suaves.', 'jumps come back once cleared, starting with the gentlest.', 'os saltos voltam com a alta, começando pelos mais suaves.'])}`)}`
    + `<div class="vBtns izq">${pmBt('data-pmt="Vuelta al deporte"', pmL(['Ver la vuelta al deporte', 'See return to sport', 'Ver a volta ao esporte']), 'mark set', 'bandera')}${pmBt('data-pmles', pmL(['Abrir Lesiones', 'Open Injuries', 'Abrir Lesões']), '', 'curita')}</div>${cola}</div>`;
  if (i.porque) s += av(pmL(pmPorque[i.porque]), i.porque === 'vuelve' ? 'alerta' : 'escudo') + (i.porque === 'edad' ? `<div class="vBtns izq">${pmBt('id="pmEdad"', pmL(['Añadir la fecha de nacimiento', 'Add the date of birth', 'Adicionar a data de nascimento']), '', 'editar')}</div>` : '');
  if (!r || PM.ed) return `${pre}<div class="pmApp" translate="no">${h}${s}${pmForm(a, i, esC)}${cola}</div>`;
  // --- con etapa: la sesión que toca, lo que falta para la siguiente y el resto
  const m = pmMarcha(a, r), rd = readiness(a.id), c = typeof entFaseDe === 'function' ? entFaseDe(a, dayKey(Date.now())) : null, alto = rd.why.length && rd.lv === 0, menos = rd.why.length && rd.lv === 1 || c?.desc || c?.f === 'T' ? 1 : 0;
  const S = pmToca(a, r, menos), dh = (i.men ? 72 : 48) * 36e5, falta = m.ult && Date.now() - m.ult < dh, hoyH = m.ult && dayKey(m.ult) === dayKey(Date.now());
  h += s;
  if (alto) h += av(pmL(['Hoy el cuerpo llega bastante por debajo de lo normal: sin saltos. Movilidad y un paseo suave, y mañana se vuelve a mirar.', 'Today your body is well below normal: no jumps. Do mobility and an easy walk, and check again tomorrow.', 'Hoje o corpo chega bem abaixo do normal: sem saltos. Mobilidade e uma caminhada leve, e amanhã se olha de novo.']));
  else if (menos) h += av(pmL([c?.f === 'T' ? 'Puesta a punto: una serie menos en cada ejercicio.' : c?.desc ? 'Semana de descarga: una serie menos en cada ejercicio.' : 'Hoy llegas un poco por debajo de lo normal: una serie menos en cada ejercicio.', c?.f === 'T' ? 'Taper: one set less in each exercise.' : c?.desc ? 'Deload week: one set less in each exercise.' : 'Today you are a little below normal: one set less in each exercise.', c?.f === 'T' ? 'Polimento: uma série a menos em cada exercício.' : c?.desc ? 'Semana de descarga: uma série a menos em cada exercício.' : 'Hoje você chega um pouco abaixo do normal: uma série a menos em cada exercício.']), 'baja');
  if (falta && !alto) h += `<p class="entAviso">${entIco('luna', 'aw')}${esc(hoyH ? pmL(['Sesión de saltos hecha hoy.', 'Jump session done today.', 'Sessão de saltos feita hoje.']) : pmL(['Hace poco que saltaste.', 'You jumped recently.', 'Faz pouco que você saltou.']))} ${esc(pmL(['La siguiente, desde el', 'Next one from', 'A próxima, a partir de']))} ${esc(eFecha(dayKey(m.ult + dh), { weekday: 'long', day: 'numeric', month: 'long' }))}.</p>`;
  const fila = x => pmFila(x.ex, `<strong>${pmUnd(x.rep)}</strong> · ${pmDes(x.d)}`);
  h += `<div class="entSes"><p class="entTipo">${pmL(['Semana', 'Week', 'Semana'])} ${Math.min(m.sem, 99)}${m.sem <= m.meta ? ` ${pmL(['de', 'of', 'de'])} ${m.meta}` : ''} · ${pmL(['sesión', 'session', 'sessão'])} ${S.letra}</p><h3>${entIco('sube')}${pmL(falta || alto ? ['Próxima sesión', 'Next session', 'Próxima sessão'] : ['La sesión que toca', 'Your next session', 'A sessão de agora'])}</h3>`
    + `<div class="entDatos"><span><small>${pmL(['Saltos', 'Jumps', 'Saltos'])}</small><b>≈ ${S.con}</b></span><span><small>${pmL(['Duración', 'Length', 'Duração'])}</small><b>${S.min} min</b></span><span><small>${pmL(['Esta semana', 'This week', 'Esta semana'])}</small><b>${m.esta}/${r.dias}</b></span></div>`
    + `<p class="pmBl">${pmL(['Saltos, al principio y con el cuerpo fresco', 'Jumps, first and while fresh', 'Saltos, no começo e com o corpo descansado'])}</p>` + S.saltos.map(fila).join('')
    + (S.fz.length ? `<p class="pmBl">${pmL(['Fuerza', 'Strength', 'Força'])}</p>` + S.fz.map(fila).join('') + `<p class="entNota">${entIco('pesa')}${esc(i.nino ? pmL(['Todo con su propio peso. La técnica y el juego van antes que la carga.', 'Everything with body weight. Technique and play come before load.', 'Tudo com o próprio peso. A técnica e a brincadeira vêm antes da carga.']) : pmL(['Elige un peso con el que te queden 2 o 3 repeticiones y súbelo cuando te sobren más. ¿Ya sigues tu rutina de Gimnasio? Haz los saltos antes y sigue con ella en vez de este bloque: esas sesiones también cuentan.', 'Pick a weight that leaves you 2 or 3 reps in reserve and raise it when you have more to spare. Already following your Gym routine? Do the jumps first and then your routine instead of this block: those sessions count too.', 'Escolha um peso com o qual sobrem 2 ou 3 repetições e aumente quando sobrarem mais. Já segue seu treino de Academia? Faça os saltos antes e siga com ele no lugar deste bloco: essas sessões também contam.']))}</p>`
      : `<p class="entNota">${entIco('pesa')}${esc(pmL(['La fuerza no se deja: mantén 1 o 2 días de Gimnasio por semana, después de los saltos u otro día.', 'Strength doesn’t stop: keep 1 or 2 Gym days a week, after the jumps or on another day.', 'A força não para: mantenha 1 ou 2 dias de Academia por semana, depois dos saltos ou em outro dia.']))}</p>`)
    + (alto ? '' : `<div class="vBtns izq">${pmBt('id="pmGo"', pmL(['Empezar la sesión guiada', 'Start the guided session', 'Começar a sessão guiada']), falta ? '' : 'mark set', 'play')}</div>`) + '</div>';
  // requisitos de la etapa siguiente
  if (et < i.tope && et === r.et) {
    const K = PM_PASA[et], ck = r.ck || [], fza = pmFza(a, i), ya = k => ck.includes(k) || k === 'fza' && fza >= 1.5, semOk = m.hechas >= m.meta, listo = semOk && K.every(ya);
    h += `<div class="entSes pmP"><h3>${entIco('diana')}${pmL(['Para pasar a la etapa', 'To reach stage', 'Para passar à etapa'])} ${et + 1}: ${esc(pmL(PM_ET[et + 1].n))}</h3>`
      + `<div class="pmPr"><span style="width:${Math.min(100, Math.round(m.hechas / m.meta * 100))}%"></span></div><p class="pmC${semOk ? ' ok' : ''}">${entIco(semOk ? 'ok' : 'cal')}<span>${Math.min(m.hechas, m.meta)} ${pmL(['de', 'of', 'de'])} ${m.meta} ${esc(pmL(et ? ['semanas con sesión hecha', 'weeks with a session done', 'semanas com sessão feita'] : ['semanas con fuerza o saltos hechos', 'weeks with strength or jumps done', 'semanas com força ou saltos feitos']))}</span></p>`
      + K.map(k => `<label class="pmC"><input type="checkbox" data-pmk="${k}"${ya(k) ? ' checked' : ''}${k === 'fza' && fza >= 1.5 ? ' disabled' : ''}><span>${esc(pmL(PM_CK[k]))}${k === 'fza' && fza ? ` <small>${pmL(['Ahora:', 'Now:', 'Agora:'])} ${fx(fza, 2)} × ${pmL(['tu peso', 'body weight', 'seu peso'])}</small>` : ''}</span></label>`).join('')
      + `<div class="vBtns izq">${pmBt(`id="pmSig"${listo ? '' : ' disabled'}`, `${pmL(['Pasar a la etapa', 'Move to stage', 'Passar à etapa'])} ${et + 1}`, listo ? 'mark set' : '', 'sube')}${K.includes('caida') || K.includes('una') ? pmBt('data-pmt="Valoración del aterrizaje"', pmL(['Mirar mi caída con la cámara', 'Check my landing with the camera', 'Ver minha queda com a câmera']), '', 'camara') : ''}</div></div>`;
  } else if (et === r.et) h += `<p class="entNota">${entIco('trofeo')}${esc(et === 4 ? pmL(['Es la última etapa. Alterna 4 semanas aquí con 4 de la etapa anterior, y baja antes de competir.', 'This is the last stage. Alternate 4 weeks here with 4 in the previous stage, and ease off before competing.', 'É a última etapa. Alterne 4 semanas aqui com 4 da etapa anterior, e reduza antes de competir.']) : pmL(['Es la última etapa de tu plan por ahora: sigue mejorando la caída y la altura.', 'This is the last stage of your plan for now: keep improving your landing and height.', 'É a última etapa do seu plano por enquanto: continue melhorando a queda e a altura.']))}</p>`;
  h += `<div class="vBtns izq">${pmBt('data-eir="cmj"', pmL(['Medir mi salto', 'Measure my jump', 'Medir meu salto'].map((t, k) => esC ? ['Medir su salto', 'Measure the jump', 'Medir o salto'][k] : t)), '', 'medir')}${r.et > 0 ? pmBt('id="pmBaja"', pmL(['Volver una etapa', 'Go back a stage', 'Voltar uma etapa']), '', 'baja') : ''}${pmBt('id="pmOtra"', pmL(['Cambiar días o material', 'Change days or equipment', 'Mudar dias ou material']), '', 'editar')}</div><p class="mut">${esc(pmL(['Mide el salto cada 4 semanas, descansado: así ves si el plan funciona.', 'Measure your jump every 4 weeks, rested: that shows whether the plan works.', 'Meça o salto a cada 4 semanas, descansado: assim você vê se o plano funciona.']))}</p>`;
  return `${pre}<div class="pmApp" translate="no">${h}${pmPlanHtml(a, r, esC)}${cola}</div>`;
}
function pmGuiada(a) {   // con la ventana de la sesión guiada de app.js
  const r = pmR(a); if (!r || pmInfo(a).blo || typeof gsAbre !== 'function' || typeof srPend === 'function' && srPend(a)) return;   // con lesión activa no hay sesión de saltos
  const rd = readiness(a.id), c = typeof entFaseDe === 'function' ? entFaseDe(a, dayKey(Date.now())) : null, S = pmToca(a, r, rd.why.length && rd.lv === 1 || c?.desc || c?.f === 'T' ? 1 : 0);
  const paso = x => [x.ex, `<div translate="no">${clMedia({ ex: x.ex })}<b>${pmUnd(x.rep)}</b><br>${pmT(ENT_EJ[x.ex] || clDesc(x.ex))}${ejGuiaHtml({ ex: x.ex }, {})}<span class="mut">${pmDes(x.d)}.</span></div>`, x.d >= 60 ? Math.round(x.d / 60) * 60 : 0];
  GS = { aid: a.id, plio: 1, type: 'Pliometría', t0: Date.now(), i: 0, end: 0, S: [
    ['Calentamiento', pmL(['10 min: trote suave o comba, movilidad de tobillos y cadera, 10 sentadillas sin peso y 5 saltos pequeños cayendo quieto.', '10 min: easy jog or rope, ankle and hip mobility, 10 bodyweight squats and 5 small jumps landing still.', '10 min: trote leve ou corda, mobilidade de tornozelos e quadril, 10 agachamentos sem peso e 5 saltos pequenos caindo parado.']), 600],
    ...S.saltos.map(paso), ...S.fz.map(paso), ['Vuelta a la calma', pmL(['Camina 5 minutos y mueve suave los tobillos. Mañana, fíjate si algo duele.', 'Walk for 5 minutes and gently move your ankles. Tomorrow, notice if anything hurts.', 'Caminhe 5 minutos e mova os tornozelos com suavidade. Amanhã, observe se algo dói.']), 300]] };
  gsAbre();
}
async function pmAplica(a, esC) {
  const r = pmR(a), p = PM.p, D = p.d || PM_DD[r.dias] || [0, 3], u = Date.now(), hoy = dayKey(u), L = eLunes(hoy), G = esC && p.eq ? crew() : [a];
  if (!D.length) return pmL(['Elige al menos un día.', 'Pick at least one day.', 'Escolha pelo menos um dia.']);
  const S = D.slice().sort((x, y) => x - y), men = G.some(x => pmR(x) && pmInfo(x).men), min = men ? 3 : 2;
  if (S.length > 1 && S.some((d, k) => ((S[(k + 1) % S.length] - d + 7) % 7 || 7) < min)) return men ? pmL(['Con menores, deja 3 días entre una sesión de saltos y la siguiente.', 'With minors, leave 3 days between jump sessions.', 'Com menores, deixe 3 dias entre uma sessão de saltos e a seguinte.']) : pmL(['Deja al menos un día libre entre dos sesiones de saltos.', 'Leave at least one free day between two jump sessions.', 'Deixe pelo menos um dia livre entre duas sessões de saltos.']);
  const V = G.filter(x => pmR(x) && !pmInfo(x).blo && salEstado(salUlt(x.id))[0] !== 'med'), F = []; for (let w = 0; w < 5; w++) S.forEach(d => { const f = eMas(L, w * 7 + d); if (f >= hoy && f < eMas(hoy, 28)) F.push(f); });
  if (!V.length) return pmL(['Nadie tiene todavía su etapa elegida.', 'Nobody has a stage chosen yet.', 'Ninguém escolheu a etapa ainda.']);
  const choca = V.reduce((n, x) => n + F.filter(f => db.plans.some(q => q.id === planId(f, x.id))).length, 0);
  const pisa = !choca || await pregunta(`${pmL(['Días que ya tienen algo en el Planificador semanal', 'Days that already have something in the Weekly planner', 'Dias que já têm algo no Planejador semanal'])}: ${choca}. ${pmL(['¿Los reemplazo por saltos o los dejo como están?', 'Replace them with jumps or leave them as they are?', 'Substituo por saltos ou deixo como estão?'])}`, { si: pmL(['Reemplazarlos', 'Replace them', 'Substituir']), no: pmL(['Dejarlos', 'Leave them', 'Deixar']) });
  let n = 0; V.forEach(x => { const et = pmEt(pmR(x), pmInfo(x)), q = pmToca(x, pmR(x)); F.forEach(f => { const id = planId(f, x.id), k = db.plans.findIndex(z => z.id === id); if (k >= 0 && !pisa) return;
    const o = { id, u, athlete: x.id, date: new Date(f + 'T12:00').toISOString(), type: 'Pliometría', min: q.min, rpe: PM_ET[et].rpe }; if (k >= 0) db.plans[k] = o; else db.plans.push(o); db.deleted = db.deleted.filter(z => z.id !== id); n++; }); });
  persist(); const fu = G.filter(x => !V.includes(x)).map(x => x.name);
  return `${pmL(['Listo: sesiones de saltos en el Planificador', 'Done: jump sessions in the planner', 'Pronto: sessões de saltos no Planejador'])}: ${n}.${fu.length ? ` ${pmL(['Sin incluir, por lesión, salud o sin etapa', 'Not included, due to injury, health or no stage', 'Sem incluir, por lesão, saúde ou sem etapa'])}: ${fu.slice(0, 5).join(', ')}${fu.length > 5 ? ` +${fu.length - 5}` : ''}.` : ''}`;
}
function pmEnlaza(c) {
  const a = athlete(), on = (s, f) => c.querySelectorAll(s).forEach(b => b.onclick = f), otra = () => { const y = scrollY; entDibuja(); scrollTo(0, y); };
  if (PM.a !== a?.id) { PM.a = a?.id; if (PM.f || PM.msg) { PM.f = null; PM.ed = 0; PM.msg = ''; return entDibuja(); } }
  const r0 = pmR(a), i0 = r0 && pmInfo(a); if (i0?.larga && r0.et > i0.tope) { pmGuarda(a, pmSube(r0, i0.tope)); return entDibuja(); }   // tras una lesión larga se vuelve a subir desde los saltos básicos
  c.querySelectorAll('.pmE').forEach(d => d.addEventListener('toggle', () => { const b = d.querySelector('.pmB'); if (d.open && !b.childElementCount) b.innerHTML = pmCuerpo(d.dataset.pme, a && pmInfo(a)); }));
  on('[data-pmf]', e => { const [k, v] = e.currentTarget.dataset.pmf.split(':'), f = PM.f ||= {}; if (k === 'mat') f.mat = f.mat.includes(v) ? f.mat.filter(x => x !== v) : [...f.mat, v]; else f[k] = +v; PM.msg = ''; otra(); });
  on('#pmIni', () => { const f = PM.f, i = pmInfo(a), r = pmR(a); if (f.fz == null || f.sa == null) { PM.msg = pmL(['Elige una respuesta en fuerza y en saltos.', 'Choose an answer for strength and for jumps.', 'Escolha uma resposta em força e em saltos.']); return otra(); }
    const et = Math.min(i.tope, pmInicio(f.fz, f.sa)), igual = r && r.fz === f.fz && r.sa === f.sa;   // solo cambió días o material: sigue en su etapa
    PM.f = null; PM.ed = 0; PM.msg = ''; pmGuarda(a, { fz: f.fz, sa: f.sa, dias: i.men ? Math.min(2, f.dias) : f.dias, mat: f.mat, ...(igual ? {} : pmSube(r, et)) }); entDibuja(); scrollTo({ top: 0 }); });
  on('#pmOtra', () => { const r = pmR(a); PM.ed = 1; PM.f = { fz: r.fz, sa: r.sa, dias: r.dias, mat: [...(r.mat || [])] }; PM.msg = ''; entDibuja(); $('.pmF')?.scrollIntoView({ block: 'start' }); });
  c.querySelectorAll('[data-pmk]').forEach(x => x.onchange = () => { const r = pmR(a), k = x.dataset.pmk, ck = (r.ck || []).filter(z => z !== k); if (x.checked) ck.push(k); const y = scrollY; pmGuarda(a, { ck }); entDibuja(); scrollTo(0, y); });
  on('#pmSig', () => { const r = pmR(a); pmGuarda(a, pmSube(r, r.et + 1)); if (typeof sonido === 'function') sonido('sesion'); entDibuja(); scrollTo({ top: 0 }); });
  on('#pmBaja', async () => { const r = pmR(a); if (await pregunta(pmL(['¿Volver a la etapa anterior? Sus semanas empiezan de nuevo.', 'Go back to the previous stage? Its weeks start over.', 'Voltar à etapa anterior? As semanas recomeçam.']), { si: pmL(['Volver una etapa', 'Go back a stage', 'Voltar uma etapa']), no: pmL(['Seguir aquí', 'Stay here', 'Continuar aqui']) })) { pmGuarda(a, pmSube(r, Math.max(0, r.et - 1))); entDibuja(); scrollTo({ top: 0 }); } });
  on('#pmGo', () => pmGuiada(a));
  on('#pmSal', () => { salAbre(a, false); $('#salDlg')?.addEventListener('close', () => entDibuja(), { once: true }); });
  on('#pmEdad', async () => { const v = await pedir('Fecha de nacimiento', a.birth ?? '', { tipo: 'fecha' }); if (v == null) return;
    const t = v.trim(); if (!(/^\d{4}-\d{2}-\d{2}$/.test(t) && edadDe(t) != null)) return alert('Escribe la fecha como AAAA-MM-DD.');
    a.birth = t; a.age = edadDe(t); a.u = Date.now(); persist(); refresh(); entDibuja(); });
  on('[data-pmt]', e => { const t = TOOLS.find(x => x.t.startsWith(e.currentTarget.dataset.pmt)); vIr('tools'); if (t) toolOpen(t); });
  on('[data-pmles]', () => vIr('lesion'));
  on('[data-pmq]', e => { PM.q = e.currentTarget.dataset.pmq; otra(); });
  on('[data-pma]', e => { PM.abre = 'eq'; PM.f = null; PM.ed = 0; $('#athlete').value = e.currentTarget.dataset.pma; refresh(); entDibuja(); scrollTo({ top: 0 }); });
  on('[data-pmd]', e => { const k = +e.currentTarget.dataset.pmd, r = pmR(a), D = PM.p.d || PM_DD[r.dias] || [0, 3]; PM.p.d = D.includes(k) ? D.filter(x => x !== k) : [...D, k]; PM.abre = 'plan'; PM.msg = ''; otra(); });
  on('[data-pmg]', e => { PM.p.eq = +e.currentTarget.dataset.pmg; PM.abre = 'plan'; PM.msg = ''; otra(); });
  on('#pmPlan', async () => { PM.msg = await pmAplica(a, clEsC()); PM.abre = 'plan'; refresh(); otra(); });
}
// al guardar la sesión guiada o cambiar de atleta arriba, «Hoy» y «Pliometría» se ponen al día (antes seguía el atleta anterior)
const pmDia = () => setTimeout(() => { if (mode === 'entreno' && ['hoy', 'plio'].includes(ENT.v)) { const y = scrollY; entDibuja(); scrollTo(0, y); } }, 60);
$('#lvDlg').addEventListener('close', pmDia);
document.addEventListener('change', e => { if (e.target.id === 'athlete') pmDia(); });
if (mode === 'entreno' && ENT.v === 'plio') entDibuja();
