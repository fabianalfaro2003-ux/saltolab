// ---------- Lesiones: orientación con preguntas y foto, primeros auxilios, tipos, prevención y vendajes ----------
// Usa las utilidades de app.js ($, $$, esc, T, ia, iaLeft, athlete, setMode, toolOpen, TOOLS, subOpen, subCards, sportOf, SPORTS).
// Orienta, no diagnostica: las reglas de abajo deciden el nivel de alarma y la IA (si hay foto) solo puede subirlo.

const LES_ZONES = [['cabeza', 'Cabeza o cara'], ['cuello', 'Cuello'], ['hombro', 'Hombro o clavícula'], ['codo', 'Brazo o codo'], ['muneca', 'Muñeca o mano'], ['dedos', 'Dedos'],
  ['espalda', 'Espalda'], ['cadera', 'Cadera o ingle'], ['musloA', 'Muslo (delante)'], ['musloP', 'Muslo (detrás)'], ['rodilla', 'Rodilla'], ['pierna', 'Pierna o gemelo'], ['tobillo', 'Tobillo o Aquiles'], ['pie', 'Pie']];
const LES_MECH = [['torcedura', 'Se torció o se dobló'], ['golpe', 'Golpe o choque'], ['carrera', 'Pinchazo al correr, saltar o estirar'], ['caida', 'Caída'], ['poco', 'Fue apareciendo poco a poco'], ['herida', 'Corte, raspón o ampolla']];
const LES_WHEN = [['hoy', 'Hoy'], ['dias', 'Hace 1 a 14 días'], ['semanas', 'Hace más de 2 semanas']];
const LES_LOW = ['cadera', 'musloA', 'musloP', 'rodilla', 'pierna', 'tobillo', 'pie'], LES_UP = ['hombro', 'codo', 'muneca', 'dedos'];
const LES_LIMB = [...LES_LOW, ...LES_UP];
// [id, texto, zonas donde se pregunta (null = todas), solo con esta forma de lesionarse]
const LES_CHK = [
  ['ko', 'Perdió el conocimiento, aunque fuera un momento', ['cabeza', 'cuello']],
  ['symp', 'Dolor de cabeza, mareo, confusión, visión borrosa o no recuerda lo que pasó', ['cabeza']],
  ['worse', 'Vómitos, convulsión, visión doble, mucho sueño, dolor de cabeza que empeora o está cada vez más agitado', ['cabeza']],
  ['skull', 'Líquido claro o sangre por el oído, o un hundimiento en el cráneo', ['cabeza']],
  ['tooth', 'Se le salió un diente entero', ['cabeza']],
  ['toothMov', 'Un diente se rompió, se mueve o cambió de sitio', ['cabeza']],
  ['neck', 'Dolor en el cuello, u hormigueo o debilidad en brazos o piernas', ['cabeza', 'cuello']],
  ['pop', 'Se oyó o se notó un chasquido', LES_LIMB],
  ['swellFast', 'Se hinchó mucho en menos de 2 horas', LES_LIMB],
  ['noWeight', 'No puede apoyar ni dar 4 pasos seguidos', LES_LOW],
  ['limp', 'Cojea al caminar', ['cadera', 'musloA', 'rodilla']],
  ['testi', 'Dolor o hinchazón en un testículo', ['cadera']],
  ['noUse', 'No puede mover o usar la zona por el dolor', [...LES_UP, 'cuello']],
  ['deform', 'Se ve deformado, torcido o fuera de su sitio', LES_LIMB],
  ['bonePain', 'Duele mucho al presionar un punto del hueso', LES_LIMB],
  ['numb', 'Hormigueo o adormecimiento, o más abajo está frío, pálido o azulado', LES_LIMB],
  ['giving', 'La articulación falla, «se va» o se bloquea', ['rodilla', 'tobillo', 'hombro']],
  ['noFlex', 'No puede doblar la rodilla hasta 90°', ['rodilla']],
  ['tiptoe', 'No puede ponerse de puntillas con esa pierna', ['pierna', 'tobillo']],
  ['mallet', 'No puede estirar sola la punta del dedo', ['dedos']],
  ['snuff', 'Duele en la base del pulgar, en el borde de la muñeca', ['muneca']],
  ['bigBruise', 'Moratón grande o zona muy tensa', ['cadera', 'musloA', 'musloP', 'pierna']],
  ['dvt', 'Pantorrilla hinchada, caliente y roja sin haber tenido un golpe', ['pierna']],
  ['cauda', 'Adormecimiento entre las piernas o problemas para orinar o controlar el intestino', ['espalda']],
  ['legNerve', 'El dolor baja por la pierna con hormigueo o debilidad', ['espalda']],
  ['archBack', 'Duele al arquear la espalda hacia atrás', ['espalda']],
  ['night', 'Duele en reposo o de noche', null],
  ['deep', 'Herida profunda o abierta, o que sangra tras 10 minutos de presión', null, 'herida'],
  ['dirty', 'Herida sucia, por mordedura o por un objeto oxidado', null, 'herida'],
  ['infect', 'Enrojecimiento que se extiende, calor, pus o fiebre', null, 'herida']];
const lesChks = (z, m, sx) => LES_CHK.filter(([k, , zs, mm]) => !(k === 'testi' && sx === 'F') && (!zs || zs.includes(z)) && (!mm || mm === m));

// --- fichas de cada tipo de lesión ---
const LES_CAT = [
  { id: 'esguince', g: 'Articulación', n: 'Esguince (ligamento)', what: 'Estiramiento o rotura de un ligamento, la banda que une dos huesos. El más común en el deporte es el de tobillo, al doblarse el pie hacia dentro.',
    signs: ['Dolor e hinchazón alrededor de la articulación', 'Moratón en las horas o días siguientes', 'Grado I: estiramiento, puede apoyar. Grado II: rotura parcial, cojea. Grado III: rotura completa, inestable'],
    first: ['PEACE los primeros días: protege, eleva y comprime', 'Apoya y camina en cuanto el dolor lo permita, con tobillera si hace falta', 'Movilidad, fuerza y equilibrio desde la primera semana: así hay menos recaídas'],
    time: 'Grado I: 1–2 semanas. Grado II: 3–6 semanas. Grado III: 6–12 semanas o más.',
    doc: ['No puede apoyar ni dar 4 pasos, o duele al presionar el hueso (posible fractura)', 'Se siente inestable o se tuerce a menudo', 'No mejora en 1–2 semanas'], tape: ['compresion', 'tobillo'] },
  { id: 'lca', g: 'Articulación', n: 'Ligamento cruzado anterior (LCA)', what: 'Rotura del ligamento central de la rodilla al girar, frenar o caer de un salto con la rodilla hacia dentro, muchas veces sin contacto.',
    signs: ['Chasquido y la rodilla «se va»', 'Se hincha mucho en las primeras horas', 'Sensación de inestabilidad al girar'],
    first: ['PEACE y muletas si no puede apoyar bien', 'Recuperar pronto la extensión completa de la rodilla', 'Valoración por un médico o fisioterapeuta en los próximos días'],
    time: '9–12 meses o más para volver a deportes con giros, con o sin cirugía.',
    doc: ['Siempre que haya chasquido con hinchazón rápida o la rodilla falle'] },
  { id: 'menisco', g: 'Articulación', n: 'Menisco', what: 'Rotura del cartílago en forma de media luna de la rodilla, al girar con el pie apoyado. A partir de los 35 años puede ser por desgaste.',
    signs: ['Dolor en un lado de la rodilla, en la línea de la articulación', 'Hinchazón en las primeras 24 horas', 'Enganches o bloqueos: la rodilla no termina de estirarse'],
    first: ['PEACE y carga según el dolor', 'Ejercicios de fuerza: muchas roturas mejoran sin cirugía'],
    time: 'De semanas a 2–3 meses; más si se opera.',
    doc: ['La rodilla se bloquea y no se puede estirar', 'Sigue hinchándose o fallando'] },
  { id: 'luxacion', g: 'Articulación', n: 'Luxación (articulación fuera de su sitio)', what: 'Los huesos de una articulación se separan. En el deporte las más comunes son las de hombro, dedos y rótula.',
    signs: ['Deformidad clara', 'Dolor intenso y la articulación no se puede mover'],
    first: ['No intentes recolocarla tú', 'Inmoviliza en la postura más cómoda; en el hombro, con un cabestrillo', 'Ve a urgencias; si hay hormigueo o frío más abajo, llama a emergencias'],
    time: 'Hombro: 6–12 semanas. Dedo: 3–6 semanas.', doc: ['Siempre'] },
  { id: 'dedo', g: 'Articulación', n: 'Dedos: esguince y dedo en martillo', what: 'El balón golpea la punta del dedo: suele ser un esguince, pero puede haber una fractura o una rotura del tendón que estira la punta (dedo en martillo).',
    signs: ['Dedo hinchado y doloroso', 'Dedo en martillo: la punta queda doblada y no se estira sola'],
    first: ['Esguince leve: hielo y vendar con el dedo de al lado (sindactilia)', 'Dedo en martillo: férula que mantenga la punta recta día y noche; consulta en los primeros días'],
    time: 'Esguince: 2–4 semanas. Dedo en martillo: 6–8 semanas de férula.',
    doc: ['El dedo se ve torcido o no estira la punta', 'Dolor fuerte en el hueso'], tape: ['dedos'] },
  { id: 'distension', g: 'Músculo', n: 'Distensión o rotura muscular', what: 'Rotura de fibras de un músculo en un esfuerzo rápido: sprint, salto, cambio de dirección o estiramiento brusco. Isquiotibiales, aductores, cuádriceps y gemelo son los más afectados.',
    signs: ['Pinchazo o dolor brusco que obliga a parar', 'Duele al contraer o estirar el músculo', 'En las roturas grandes, moratón o un hueco al palpar'],
    first: ['Para: seguir jugando la agrava', 'PEACE 2–3 días, sin masaje fuerte ni estiramientos fuertes al principio', 'Después, fuerza progresiva: primero isométricos y luego excéntricos'],
    time: 'Leve: 1–3 semanas. Moderada: 3–8 semanas. Rotura grande o del tendón: meses.',
    doc: ['Chasquido, hueco o moratón grande', 'No puede caminar con normalidad', 'Es una recaída en el mismo músculo'], tape: ['ktGemelo'] },
  { id: 'contusion', g: 'Músculo', n: 'Contusión (golpe)', what: 'Un golpe directo daña el músculo o el tejido bajo la piel. En el muslo es muy típica en deportes de contacto.',
    signs: ['Dolor en el punto del golpe y moratón', 'Rigidez y dificultad para doblar la articulación cercana'],
    first: ['Comprime y, en el muslo, mantén la rodilla doblada unos 120° las primeras horas', 'Sin masaje fuerte ni calor los primeros 2 días', 'Movilidad suave y vuelta progresiva'],
    time: 'Leve: días. Fuerte: 2–4 semanas.',
    doc: ['El dolor aumenta mucho en las horas siguientes y la zona está muy tensa: urgencias (síndrome compartimental)', 'A las 2–3 semanas aparece un bulto duro que no deja doblar'] },
  { id: 'tendinopatia', g: 'Tendón', n: 'Tendinopatía (tendón sobrecargado)', what: 'Dolor de un tendón que recibe más carga de la que tolera: Aquiles, rotuliano, hombro, codo o ingle. Aparece poco a poco, no por un golpe.',
    signs: ['Dolor y rigidez al empezar a moverse o por la mañana, que mejora al calentar', 'Duele al saltar, correr o presionar el tendón'],
    first: ['El reposo total no ayuda: ajusta la carga para que el dolor no pase de 3–4 de 10 y se calme en 24 horas', 'Fuerza del tendón 2–3 veces por semana: isométricos y después ejercicios lentos y pesados', 'Vuelve a saltar y correr de forma progresiva'],
    time: 'De 6 a 12 semanas o más; mejora con ejercicio constante.',
    doc: ['No mejora tras 6–8 semanas de ejercicio bien hecho', 'Un chasquido con pérdida brusca de fuerza (posible rotura)'], tape: ['ktRodilla', 'ktGemelo', 'ktHombro'] },
  { id: 'aquiles', g: 'Tendón', n: 'Rotura del tendón de Aquiles', what: 'Rotura del tendón que une el gemelo con el talón, al acelerar o saltar. Es más frecuente a partir de los 30 años.',
    signs: ['Sensación de patada en el talón, a veces con chasquido', 'No puede ponerse de puntillas con esa pierna', 'Hueco al palpar encima del talón'],
    first: ['No apoyes y que lo vea un médico hoy: el tratamiento va mejor si empieza pronto', 'Pie en punta, relajado e inmovilizado mientras llegas'],
    time: '6–12 meses para volver al deporte.', doc: ['Siempre, en el mismo día'] },
  { id: 'fascitis', g: 'Tendón', n: 'Fascitis plantar (dolor en el talón)', what: 'Dolor en la planta del pie, cerca del talón, por sobrecarga de la fascia plantar.',
    signs: ['Dolor fuerte en los primeros pasos de la mañana o al levantarse tras estar sentado', 'Duele al presionar la parte interna del talón'],
    first: ['Estira la planta y el gemelo y fortalece: elevación de talones con los dedos sobre una toalla enrollada', 'Calzado con buena amortiguación; el vendaje del arco alivia unos días', 'Baja la carrera durante un tiempo'],
    time: 'De semanas a meses; casi siempre mejora sin cirugía.', doc: ['No mejora en 2–3 meses', 'Adormecimiento del pie'], tape: ['arco'] },
  { id: 'fractura', g: 'Hueso', n: 'Fractura', what: 'Rotura de un hueso por un golpe, una caída o una torcedura fuerte.',
    signs: ['Dolor intenso al presionar el hueso', 'Deformidad, crujido o imposibilidad de usar o apoyar la zona', 'Hinchazón y moratón'],
    first: ['Inmoviliza la zona tal como está, sin intentar recolocarla', 'Frío con un paño y a urgencias', 'Si el hueso se ve o hay deformidad, llama a emergencias'],
    time: '6–12 semanas para que suelde, más la recuperación.',
    doc: ['Siempre: necesita radiografía', 'Tras una caída sobre la mano, dolor en la base del pulgar: radiografía aunque parezca leve (escafoides)'] },
  { id: 'estres', g: 'Hueso', n: 'Fractura por estrés', what: 'Fisura del hueso por impactos repetidos al correr o saltar, sin un golpe concreto. Típica en tibia, metatarsianos y cadera. Hay más riesgo si se come poco para lo que se entrena o, en mujeres, si se pierde la regla.',
    signs: ['Dolor que aparece poco a poco y empeora con el impacto', 'Dolor en un punto concreto del hueso al presionar', 'Al final duele incluso en reposo o de noche'],
    first: ['Deja el impacto y consulta: puede necesitar una resonancia', 'Mantén la forma sin impacto: bici o piscina', 'Revisa si comes lo suficiente para lo que entrenas'],
    time: '6–8 semanas la mayoría; algunas zonas (cadera, navicular) más.', doc: ['Siempre que haya un punto de dolor en el hueso que no se va', 'Dolor en la ingle o la cadera al correr o con cojera: el mismo día y sin apoyar esa pierna, porque puede ser el cuello del fémur'] },
  { id: 'cadera', g: 'Hueso', nf: 1, n: 'Cadera en crecimiento (epifisiolisis)', what: 'En niños y adolescentes, la cabeza del fémur puede deslizarse por la zona donde el hueso crece. Es poco frecuente, sobre todo entre los 8 y los 15 años, pero muchas veces se confunde con un tirón y se descubre tarde.',
    signs: ['Cojera, a veces desde hace semanas', 'Dolor en la cadera o la ingle, o solo en el muslo o la rodilla', 'Cuesta girar la pierna hacia dentro'],
    first: ['Que no apoye esa pierna: muletas o silla de ruedas hasta que lo vea el médico', 'Al médico hoy mismo: necesita una radiografía de las dos caderas', 'No lo trates como un tirón de la ingle: a esas edades es raro'],
    time: 'Suele necesitar cirugía. Cuándo volver al deporte lo decide el cirujano.', doc: ['Siempre, el mismo día', 'Si no puede apoyar la pierna: urgencias'] },
  { id: 'crecimiento', g: 'Hueso', nf: 1, n: 'Rodilla o talón que duelen al crecer (Osgood-Schlatter y Sever)', what: 'En niños y adolescentes, el tendón tira de una zona del hueso que aún crece y la irrita. En la rodilla duele el bulto que hay debajo de la rótula; en el talón, la parte de atrás. Es frecuente en deportes con carrera y saltos.',
    signs: ['Aparece poco a poco, a menudo durante un estirón', 'Duele al correr, saltar o arrodillarse, y mejora al descansar', 'Duele al presionar ese punto, a veces con un bulto'],
    first: ['Que un médico lo confirme la primera vez: el dolor en un punto del hueso también puede ser una fisura', 'No hace falta parar del todo: baja la carrera y los saltos y súbelos por pasos, según el dolor', 'Fuerza de muslo y cadera; en el talón, también gemelo y una plantilla que lo levante un poco'],
    time: 'De semanas a varios meses. Casi siempre se quita al terminar de crecer, sin cirugía.', doc: ['Cojea, o duele la cadera, la ingle o el muslo: hoy mismo y sin apoyar esa pierna, porque puede ser la cadera', 'Duele en reposo o de noche, o hay fiebre', 'Dolor de golpe al saltar, con un chasquido, o no puede estirar la rodilla: urgencias'] },
  { id: 'periostitis', g: 'Hueso', n: 'Dolor en la espinilla (periostitis tibial)', what: 'Dolor en el borde interno de la tibia por sobrecarga de carrera o saltos. Su nombre técnico es síndrome de estrés tibial medial.',
    signs: ['Dolor en una franja larga (más de 5 cm) del borde interno de la tibia', 'Duele al empezar a correr y a veces mejora al calentar'],
    first: ['Baja unas semanas la carrera y los saltos; mantén la forma con bici o piscina', 'Fortalece gemelo y sóleo y vuelve a correr poco a poco', 'Revisa el calzado y los cambios bruscos de superficie o de carga'],
    time: '2–6 semanas, a veces más.', doc: ['El dolor está en un punto pequeño y duele al saltar a una pierna o de noche (posible fractura por estrés)'] },
  { id: 'conmocion', g: 'Cabeza', n: 'Conmoción cerebral', what: 'Alteración del funcionamiento del cerebro tras un golpe en la cabeza o una sacudida fuerte, aunque no haya pérdida del conocimiento.',
    signs: ['Dolor de cabeza, mareo, náuseas o visión borrosa', 'Confusión, no recuerda la jugada, lento o «en las nubes»', 'Molesta la luz o el ruido; sueño o irritabilidad'],
    first: ['Si hay duda, fuera: no vuelve a jugar ese día', 'No se queda sola las primeras horas; nada de alcohol ni conducir', 'Los 2 primeros días, camina suave y usa poco las pantallas: no hace falta quedarse en cama. Después, actividad que no empeore los síntomas, y vuelta al deporte por fases con permiso médico'],
    time: 'Muchos mejoran en 2–4 semanas; en jóvenes puede tardar más.',
    doc: ['Pérdida del conocimiento, vómitos, convulsión, dolor de cabeza que empeora, mucho sueño, debilidad u hormigueo: urgencias', 'Siempre: valoración médica antes de volver a jugar'] },
  { id: 'diente', g: 'Cabeza', nf: 1, n: 'Diente roto o que se salió', what: 'Un golpe en la boca puede romper un diente, moverlo o sacarlo entero. Un diente definitivo que se sale puede salvarse si vuelve a su sitio en minutos.',
    signs: ['Falta un diente o se ve más largo, más corto o girado', 'Un trozo roto o sangre en la encía'],
    first: ['Primero mira que respire bien y que no haya perdido el conocimiento', 'Coge el diente por la parte blanca, nunca por la raíz; si está sucio, enjuágalo un momento con leche o suero, sin frotar', 'Si es definitivo, ponlo enseguida en su sitio y que muerda un pañuelo', 'Si no se puede, llévalo en leche, nunca seco', 'Un diente de leche no se vuelve a poner'],
    time: 'El dentista suele sujetarlo unas 2 semanas. Pregúntale cuándo volver a los deportes de contacto.', doc: ['Diente que se salió: dentista o urgencias ahora mismo', 'Roto, movido o que sangra: el mismo día, y guarda el trozo', 'Con mareo, vómitos, dolor de cabeza o confusión: puede haber una conmoción'] },
  { id: 'lumbalgia', g: 'Espalda', n: 'Dolor de espalda baja (lumbalgia)', what: 'Dolor en la parte baja de la espalda, casi siempre sin una lesión grave detrás. En jóvenes que arquean mucho la espalda (gimnasia, lanzadores, fútbol) puede ser una fractura por estrés de una vértebra (espondilólisis).',
    signs: ['Dolor y rigidez lumbar, a veces tras un esfuerzo', 'En la espondilólisis, duele al arquear la espalda hacia atrás'],
    first: ['Mantente activo: el reposo en cama empeora la espalda', 'Calor y movimiento suave; vuelve a entrenar de forma progresiva', 'Fortalece el tronco y la cadera'],
    time: 'La mayoría mejora en 2–6 semanas.',
    doc: ['Adormecimiento entre las piernas o problemas para orinar o controlar el intestino: urgencias', 'Dolor que baja por la pierna con debilidad u hormigueo', 'Joven con dolor al arquear la espalda más de 2 semanas', 'Fiebre, pérdida de peso sin motivo o dolor nocturno que no cede'], tape: ['ktLumbar'] },
  { id: 'herida', g: 'Piel', n: 'Heridas, raspones y ampollas', what: 'Lesiones de la piel: cortes, raspones al caer en pista o césped artificial y ampollas por roce.',
    signs: ['Sangrado, piel levantada o una burbuja de líquido'],
    first: ['Lava con agua limpia y jabón y quita la suciedad', 'Si sangra, presiona 10 minutos con una gasa', 'Cubre con un apósito; si una ampolla no molesta, no la revientes: protégela con un apósito acolchado'],
    time: 'Días.',
    doc: ['Herida profunda, abierta, en la cara o que sangra tras 10 minutos de presión: puede necesitar puntos', 'Enrojecimiento que se extiende, calor, pus o fiebre', 'Herida sucia o por mordedura y no sabes si tienes al día la vacuna del tétanos'] }];
const lesCat = id => LES_CAT.find(x => x.id === id);

// --- vendajes: foto realista (vendajes/<id>.webp) y pasos ---
const LES_TAPE = [
  { id: 'tobillo', mat: 'rig', n: 'Tobillo con esparadrapo', use: 'Prevenir torceduras o volver a entrenar tras un esguince leve. Tras un esguince fuerte, consulta antes.', need: 'Esparadrapo de 38 mm y, si quieres, prevenda.',
    steps: ['Sentado con el pie fuera de la camilla y el tobillo a 90°, como si estuviera de pie.', 'Anclas: una tira alrededor de la pierna, 10–15 cm por encima del tobillo, y otra alrededor del medio del pie, sin apretar.', 'Estribos: 3 tiras en «U» desde el ancla de arriba por dentro, bajo el talón y hacia arriba por fuera, tirando un poco hacia arriba. Cada una tapa la mitad de la anterior.', 'Herraduras: 3 tiras horizontales en «U» alrededor del talón, de un lado al otro, de abajo hacia arriba, alternadas con los estribos.', 'Ocho y cierres de talón: desde el empeine baja por dentro, pasa bajo el pie, sube por fuera y cruza el empeine; después una tira que rodea el talón por fuera y otra por dentro.', 'Cierra los huecos con tiras alrededor de la pierna, de abajo arriba, sin tensión.', 'Comprueba que camina bien, los dedos tienen buen color y no hay hormigueo.'] },
  { id: 'compresion', mat: 'ela', n: 'Venda elástica compresiva', use: 'Las primeras 48–72 horas tras un esguince o un golpe, para limitar la hinchazón.', need: 'Venda elástica de 7,5–10 cm y un poco de algodón o gasa.',
    steps: ['Pie a 90°. Empieza en la base de los dedos.', 'Da vueltas en espiral hacia arriba y en ocho alrededor del tobillo, tapando la mitad de la vuelta anterior.', 'Aprieta más abajo que arriba y sube hasta media pierna.', 'Revisa los dedos cada pocas horas: si están fríos, azulados o con hormigueo, aflójala.', 'Para dormir, aflójala o quítala y deja el pie en alto.'] },
  { id: 'dedos', mat: 'rig', n: 'Dedos juntos (sindactilia)', use: 'Esguince leve de un dedo de la mano o del pie: el dedo sano hace de férula.', need: 'Esparadrapo de 12–19 mm (o uno de 38 mm cortado) y un trozo de gasa.',
    steps: ['Pon un trozo de gasa entre los dos dedos para que no rocen.', 'Una tira alrededor de los dos dedos entre el nudillo y la articulación del medio.', 'Otra entre la articulación del medio y la de la punta, dejando libres las articulaciones para que se doblen.', 'Comprueba que se doblan juntos y que las puntas tienen buen color.'] },
  { id: 'pulgar', mat: 'rig', n: 'Pulgar en espiga', use: 'Esguince leve del pulgar, típico al recibir el balón o caer con la mano.', need: 'Esparadrapo de 25 mm (o uno de 38 mm cortado).',
    steps: ['Mano relajada y pulgar en posición de agarre, como sujetando una lata.', 'Ancla: una vuelta suave alrededor de la muñeca.', 'Desde la muñeca, rodea la base del pulgar y vuelve a la muñeca formando un ocho.', 'Repite 2–3 veces, cada tira un poco más hacia la punta, tapando la mitad de la anterior.', 'Cierra con otra vuelta en la muñeca y comprueba el color del pulgar.'] },
  { id: 'muneca', mat: 'rig', n: 'Muñeca', use: 'Muñecas que duelen al apoyar (gimnasia, porteros, pesas) o tras un esguince leve.', need: 'Esparadrapo de 38 mm.',
    steps: ['Abre la mano y separa los dedos: así no apretará al cerrar el puño.', '2–3 vueltas alrededor de la muñeca, tapando la mitad de la anterior.', 'Para que no se doble tanto hacia atrás: ancla en la mano y en el antebrazo y únelas por la palma con 2–3 tiras en «X» antes de las vueltas.', 'Comprueba que cierra el puño sin hormigueo.'] },
  { id: 'arco', mat: 'rig', n: 'Arco del pie (low-dye)', use: 'Fascitis plantar o dolor en el arco: alivia unos días.', need: 'Esparadrapo de 25–38 mm.',
    steps: ['Pie relajado a 90°, con la persona tumbada boca abajo o sentada.', 'Desde la base del dedo pequeño, rodea el talón por detrás y llega a la base del dedo gordo, por el borde del pie, sin apretar.', 'Repite 2–3 veces tapando la mitad de la anterior.', 'Pon tiras cortas de lado a lado por la planta, del talón hacia los dedos, sin cerrarlas por encima del pie.', 'Cierra con una tira a lo largo de cada borde del pie.'] },
  { id: 'ktRodilla', mat: 'kt', n: 'Rodilla: dolor delante (kinesiotape)', use: 'Dolor delante de la rodilla, en la rótula o el tendón rotuliano.', need: 'Kinesiotape de 5 cm: una tira en «Y» y una tira corta.',
    steps: ['Sentado con la rodilla doblada.', 'Tira en «Y»: base sin tensión en el muslo, unos 10 cm por encima de la rótula; rodea la rótula con cada brazo, uno por dentro y otro por fuera, con poca tensión (10–20 %).', 'Tira corta: el centro, con tensión media (40–50 %), justo debajo de la rótula sobre el tendón; los extremos sin tensión a los lados.', 'Frota para que pegue con el calor.'] },
  { id: 'ktGemelo', mat: 'kt', n: 'Gemelo y Aquiles (kinesiotape)', use: 'Sobrecarga del gemelo o molestias del Aquiles.', need: 'Kinesiotape de 5 cm: una tira en «Y».',
    steps: ['Boca abajo, con el pie fuera de la camilla y llevado hacia arriba para estirar el gemelo.', 'Base sin tensión en la planta, bajo el talón.', 'Sube por el Aquiles con poca tensión (15–25 %).', 'Abre la «Y»: un brazo por cada lado del gemelo hasta debajo de la rodilla, con el final sin tensión.'] },
  { id: 'ktLumbar', mat: 'kt', n: 'Espalda baja (kinesiotape)', use: 'Molestias de la espalda baja: da sensación de sujeción.', need: 'Kinesiotape de 5 cm: dos tiras rectas.',
    steps: ['De pie, inclinado hacia delante como para tocarse las rodillas.', 'Base sin tensión a la altura de las nalgas, a cada lado de la columna.', 'Sube cada tira paralela a la columna, sobre los músculos, con poca tensión (10–15 %).', 'Si quieres, añade una tira horizontal con tensión media sobre el punto de más dolor.'] },
  { id: 'ktHombro', mat: 'kt', n: 'Hombro (kinesiotape)', use: 'Molestias de hombro por sobrecarga: lanzar, nadar o sacar.', need: 'Kinesiotape de 5 cm: una tira en «Y».',
    steps: ['Sentado con el brazo relajado.', 'Base sin tensión en la cara externa del brazo, a media altura.', 'Brazo de delante: con el brazo llevado hacia atrás, pégalo por la parte delantera del hombro hasta la clavícula, con poca tensión.', 'Brazo de atrás: con el brazo cruzado por delante del pecho, pégalo por detrás del hombro hasta arriba.', 'Frota para que pegue.'] }];
const LES_MAT = { rig: 'Esparadrapo', ela: 'Venda elástica', kt: 'Kinesiotape' };

// --- reglas de orientación ---
const LES_PROB = {
  torcedura: { tobillo: [['Esguince de tobillo', 'esguince']], rodilla: [['Esguince de rodilla', 'esguince']], muneca: [['Esguince de muñeca', 'esguince']], dedos: [['Esguince de dedo', 'dedo']],
    pie: [['Esguince del pie', 'esguince']], hombro: [['Esguince o luxación de hombro', 'luxacion']], _: [['Esguince (ligamento)', 'esguince']] },
  golpe: { cabeza: [['Posible conmoción cerebral', 'conmocion']], dedos: [['Esguince o fractura de dedo', 'dedo']], _: [['Contusión', 'contusion']] },
  carrera: { musloP: [['Distensión de isquiotibiales', 'distension']], musloA: [['Distensión de cuádriceps', 'distension']], pierna: [['Distensión del gemelo', 'distension']],
    cadera: [['Distensión de aductores (ingle)', 'distension']], espalda: [['Lumbalgia por esfuerzo', 'lumbalgia']], tobillo: [['Esguince de tobillo', 'esguince'], ['Tendinopatía de Aquiles', 'tendinopatia']],
    rodilla: [['Sobrecarga del tendón rotuliano', 'tendinopatia']], _: [['Distensión muscular', 'distension']] },
  caida: { muneca: [['Esguince de muñeca', 'esguince']], hombro: [['Contusión de hombro', 'contusion']], cabeza: [['Posible conmoción cerebral', 'conmocion']], _: [['Contusión', 'contusion']] },
  poco: { rodilla: [['Tendinopatía rotuliana o dolor femoropatelar', 'tendinopatia']], pierna: [['Dolor en la espinilla (periostitis tibial)', 'periostitis'], ['Fractura por estrés de la tibia', 'estres']],
    tobillo: [['Tendinopatía de Aquiles', 'tendinopatia']], pie: [['Fascitis plantar', 'fascitis'], ['Fractura por estrés de un metatarsiano', 'estres']], hombro: [['Tendinopatía del manguito rotador', 'tendinopatia']],
    codo: [['Epicondilalgia (codo de tenista o de golfista)', 'tendinopatia']], cadera: [['Dolor de ingle por los aductores', 'tendinopatia']], espalda: [['Lumbalgia por sobrecarga', 'lumbalgia']],
    musloP: [['Tendinopatía de isquiotibiales', 'tendinopatia']], muneca: [['Sobrecarga de los tendones de la muñeca', 'tendinopatia']], _: [['Sobrecarga de un tendón o un músculo', 'tendinopatia']] },
  herida: { _: [['Herida, raspón o ampolla', 'herida']] } };
function lesEval(a) {
  const c = k => a.chk.includes(k), z = a.zone, m = a.mech;
  let lv = 1, today = false; const why = [], todo = [], doc = [];
  const edad = +a.age || 0, nino = !(edad >= 17), poco = m === 'poco';   // sin edad valen también las alarmas de niños y adolescentes
  // posible hueso (no tendón ni músculo): aquí no vale entrenar con dolor. Schroeder 2024, Crunkhorn 2025
  const hueso = poco && (LES_LOW.includes(z) || z === 'espalda') && (c('bonePain') || c('noWeight') || c('night') && ['pierna', 'pie', 'cadera', 'espalda', 'musloA', 'rodilla', 'tobillo'].includes(z) || z === 'cadera' && c('limp') || z === 'espalda' && c('archBack') && !(edad >= 30));
  const roto = m !== 'herida' && (c('tiptoe') || !poco && ['bonePain', 'noWeight', 'noUse', 'snuff', 'mallet'].some(c) || m === 'carrera' && c('pop'));
  const brazo = poco && (LES_UP.includes(z) || z === 'cuello') && (c('bonePain') || c('noUse'));
  const up = (l, t, hoy) => { lv = Math.max(lv, l); if (hoy) today = true; if (t && !why.includes(t)) why.push(t); };
  // 3: urgencias ahora
  if (c('ko') || c('worse')) up(3, 'Pérdida del conocimiento o síntomas graves tras un golpe en la cabeza');
  if (c('skull')) up(3, 'Líquido o sangre por el oído, o un hundimiento en el cráneo, tras un golpe');
  if (c('tooth')) up(3, 'Un diente definitivo fuera de su sitio: cada minuto cuenta para salvarlo');
  if (c('testi')) up(3, 'Dolor en un testículo: puede estar torcido, y cada hora cuenta para salvarlo');
  if (nino && z === 'cadera' && c('noWeight')) up(3, 'Un niño o adolescente que no puede apoyar por dolor de cadera: hay que descartar ya que el hueso se haya desplazado');
  if (c('neck')) up(3, 'Dolor de cuello u hormigueo tras un golpe: puede estar afectada la columna');
  if (c('deform')) up(3, 'Deformidad: posible fractura o luxación');
  if (c('numb')) up(3, 'Hormigueo, adormecimiento o cambio de color: puede haber un nervio o la circulación afectados');
  if (c('cauda')) up(3, 'Adormecimiento entre las piernas o problemas para orinar: es una urgencia de la columna');
  if (c('dvt')) up(3, 'Pantorrilla hinchada, caliente y roja sin golpe: hay que descartar un trombo');
  if (c('deep')) up(3, 'Herida profunda o que no deja de sangrar: puede necesitar puntos');
  if (m === 'golpe' && c('bigBruise') && a.pain >= 8) up(3, 'Dolor muy fuerte con la zona muy tensa tras un golpe: hay que descartar un síndrome compartimental');
  // 2: médico o fisioterapeuta pronto
  if (c('toothMov')) up(2, 'Un diente roto o que se mueve: que lo vea un dentista hoy', true);
  if (z === 'cabeza' && c('symp')) up(2, 'Posible conmoción: fuera del juego hoy y que lo vea un médico', true);
  if (['tobillo', 'pie'].includes(z) && (c('noWeight') || c('bonePain'))) up(2, 'No apoya o duele al presionar el hueso: necesita una radiografía (reglas de Ottawa)');
  if (z === 'rodilla' && (c('noWeight') || c('bonePain') || c('noFlex'))) up(2, 'No apoya, no dobla o duele el hueso: necesita una radiografía (reglas de Ottawa)');
  if (z === 'rodilla' && (c('pop') || c('swellFast') || c('giving'))) up(2, 'Chasquido, hinchazón rápida o fallos: posible lesión de ligamento o de menisco');
  if (['pierna', 'tobillo'].includes(z) && (c('tiptoe') || c('pop') && m === 'carrera')) up(2, 'Posible rotura del tendón de Aquiles: que lo vea un médico hoy', true);
  if (z === 'muneca' && c('snuff')) up(2, 'Dolor en la base del pulgar: radiografía para descartar una fractura de escafoides');
  if (z === 'dedos' && c('mallet')) up(2, 'No estira la punta del dedo: posible dedo en martillo, necesita férula');
  if (z === 'hombro' && ['caida', 'golpe', 'torcedura'].includes(m) && (c('noUse') || c('pop'))) up(2, 'Posible luxación de hombro o fractura de clavícula', true);
  if (z === 'cadera' && hueso) up(2, 'Dolor de cadera o ingle que fue apareciendo, con cojera, de noche o al apoyar: puede ser una fisura en el cuello del fémur, y seguir puede romperlo', true);
  if (nino && z === 'cadera' && ['poco', 'carrera', 'torcedura'].includes(m) || nino && poco && c('limp')) up(2, 'En niños y adolescentes, un dolor de cadera, muslo o rodilla, sobre todo si cojean, puede venir del hueso de la cadera, que aún crece', c('limp'));
  if (c('bonePain')) up(2, 'Dolor fuerte al presionar el hueso: conviene descartar una fractura');
  if (c('noWeight') || c('noUse')) up(2, 'No puede apoyar o usar la zona');
  if (hueso && !(z === 'espalda' && !c('night') && !c('bonePain'))) up(2, 'Dolor que aparece poco a poco y duele en el hueso o de noche: posible fractura por estrés');
  if (m === 'carrera' && ['musloA', 'musloP', 'pierna', 'cadera'].includes(z) && (c('pop') || c('bigBruise') || a.pain >= 7)) up(2, 'Señales de una rotura muscular moderada o mayor');
  if (c('giving') && z !== 'rodilla') up(2, 'La articulación falla o se bloquea');
  if (z === 'espalda' && c('legNerve')) up(2, 'Dolor que baja por la pierna con hormigueo o debilidad');
  if (z === 'espalda' && c('archBack') && m === 'poco') up(2, 'En deportistas jóvenes, el dolor al arquear la espalda puede ser una fractura por estrés de una vértebra');
  if (c('infect')) up(2, 'Señales de infección', true);
  if (c('dirty')) up(2, 'Herida sucia: puede necesitar la vacuna del tétanos', true);
  if (c('swellFast') && z !== 'rodilla') up(2, 'Se hinchó muy rápido');
  if (a.pain >= 7) up(2, 'Dolor muy fuerte (7 o más de 10)');
  if (a.when === 'semanas') up(2, 'Empezó hace más de 2 semanas: si no ha mejorado, que lo valore un profesional');

  // qué puede ser
  const T0 = LES_PROB[m] ?? LES_PROB.golpe, prob = [...(T0[z] ?? T0._)];
  const pre = x => { if (!prob.some(p => p[1] === x[1] && p[0] === x[0])) prob.unshift(x); };
  if (z === 'rodilla' && (c('pop') || c('swellFast') || c('giving'))) { pre(['Lesión de menisco', 'menisco']); pre(['Lesión del ligamento cruzado anterior (LCA)', 'lca']); }
  if (['pierna', 'tobillo'].includes(z) && (c('tiptoe') || c('pop') && m === 'carrera')) pre(['Rotura del tendón de Aquiles', 'aquiles']);
  if (z === 'hombro' && (c('noUse') || c('pop') || c('deform'))) pre(['Luxación de hombro o fractura de clavícula', 'luxacion']);
  if (z === 'muneca' && (c('snuff') || c('bonePain'))) pre(['Fractura de muñeca o de escafoides', 'fractura']);
  if (z === 'dedos' && c('mallet')) pre(['Dedo en martillo', 'dedo']);
  if (hueso) pre(z === 'espalda' ? ['Espondilólisis (fractura por estrés de una vértebra)', 'lumbalgia'] : ['Fractura por estrés', 'estres']);
  if (m !== 'poco' && (c('bonePain') || c('deform')) && z !== 'muneca') pre(['Fractura', 'fractura']);
  if (c('deform') && LES_LIMB.includes(z)) pre(['Luxación', 'luxacion']);
  if (nino && z === 'cadera' && m !== 'golpe' && m !== 'herida' || nino && poco && c('limp')) pre(['Cadera en crecimiento (epifisiolisis)', 'cadera']);
  // dolor en la zona donde el hueso crece (rodilla y talón): se suma como posibilidad, sin bajar nunca el nivel de alarma
  if (nino && edad >= 8 && poco && ['rodilla', 'pie', 'tobillo'].includes(z)) { const x = ['Dolor donde el hueso crece (Osgood-Schlatter o Sever)', 'crecimiento']; if (hueso || c('limp')) prob.splice(1, 0, x); else pre(x); }
  if (c('tooth') || c('toothMov')) pre(['Diente roto o fuera de su sitio', 'diente']);
  if (c('testi')) prob.length = 0;
  if (z === 'cabeza' && c('symp')) pre(['Posible conmoción cerebral', 'conmocion']);
  if (m === 'herida' && !c('testi') && prob[0][1] !== 'herida') pre(['Herida, raspón o ampolla', 'herida']);
  if (['tobillo', 'pie', 'rodilla'].includes(z) && c('noWeight') && m !== 'poco' && !prob.some(p => p[1] === 'fractura')) prob.splice(1, 0, ['Fractura (hay que descartarla con una radiografía)', 'fractura']);

  // qué hacer ahora
  const soloD = c('tooth') && !['ko', 'worse', 'skull', 'neck', 'deep'].some(c);   // lo único urgente es el diente
  if (lv === 3) {
    todo.push(soloD ? 'Ve ahora mismo a un dentista o a urgencias.' : 'Llama a emergencias o ve a urgencias ahora.');
    if (c('tooth')) todo.push('Coge el diente por la parte blanca, sin tocar la raíz. Si está sucio, enjuágalo un momento con leche o suero.', soloD ? 'Si es un diente definitivo y está bien despierto, ponlo en su sitio y que muerda un pañuelo. Si no se puede, llévalo en leche.' : 'Lleva el diente en leche, nunca seco.');
    if (soloD) todo.push('Un diente de leche no se vuelve a poner, pero que lo vea un dentista.', 'No vuelve a jugar hoy, aunque se sienta bien.', 'Si aparecen vómitos, mucho sueño, confusión o dolor de cabeza que empeora: urgencias.');
    else if (['cabeza', 'cuello'].includes(z) || c('neck')) todo.push('Tras un golpe en la cabeza o el cuello, no muevas a la persona salvo que corra peligro.');
    if (c('deep')) todo.push('Presiona la herida con una gasa o una tela limpia sin soltar.');
    if (c('deform') || c('numb')) todo.push('No intentes recolocar nada: inmoviliza la zona tal como está.');
    if (c('dvt')) todo.push('No masajees la pantorrilla.');
    if (c('testi')) todo.push('No esperes a ver si se pasa: puede necesitar una operación en las próximas horas.');
    if (z === 'cadera' && c('noWeight')) todo.push('Que no apoye esa pierna.');
    todo.push('No se queda sola hasta que llegue la ayuda.');
  } else {
    if (c('toothMov')) todo.push('No muevas el diente ni muerdas con él. Si se rompió, guarda el trozo en leche.');
    if (lv === 2) todo.push(today ? 'Que lo vea un médico hoy.' : 'Pide cita con un médico o fisioterapeuta en los próximos 1–3 días.');
    if (m === 'herida') todo.push('Lava con agua limpia y jabón.', 'Si sangra, presiona 10 minutos con una gasa.', 'Cubre con un apósito y cámbialo cada día.');
    else if (z === 'cabeza' && (m === 'golpe' || m === 'caida')) todo.push('No vuelve a jugar hoy, aunque se sienta bien.', 'No se queda sola las primeras horas; nada de alcohol ni conducir.', 'Si aparecen vómitos, mucho sueño, confusión o dolor de cabeza que empeora: urgencias.');
    else if (hueso || nino && poco && c('limp')) {
      todo.push('Para de correr, saltar y cargar peso hasta que te vea un médico: si es una fisura en el hueso, seguir puede romperlo del todo.');
      if (LES_LOW.includes(z)) todo.push('Si cojeas o duele al caminar, no apoyes esa pierna: usa muletas.');
      if (z === 'espalda') todo.push('Evita arquear la espalda hacia atrás.');
      todo.push('Aquí no vale entrenar con un poco de dolor: solo lo que hagas sin ningún dolor.');
    }
    else if (roto) {
      todo.push('No apoyes ni fuerces la zona hasta que la vea un médico: puede haber una fractura o una rotura.');
      if (a.when === 'hoy') todo.push('Eleva la zona y comprímela con una venda elástica.', 'Frío con un paño 10–15 minutos si alivia el dolor.');
    }
    else if (brazo) todo.push('Deja lo que la hace doler (lanzar, cargar, sacar) hasta que te la vea un profesional.');
    else if (m === 'poco') todo.push('Baja la carga que provoca el dolor, sin dejar de moverte.', 'Durante el ejercicio, el dolor no debe pasar de 3–4 de 10 ni empeorar al día siguiente.', 'Empieza ejercicios de fuerza para esa zona.');
    else if (a.when === 'hoy') todo.push('Protege: evita 1–3 días lo que duele; no hace falta reposo total.', 'Eleva la zona y comprímela con una venda elástica.', 'Frío con un paño 10–15 minutos si alivia el dolor.', 'Evita los antiinflamatorios los primeros días salvo que te los indique un médico.');
    else todo.push('Vuelve a cargar poco a poco: el dolor es tu guía.', 'Ejercicios de movilidad, fuerza y equilibrio.', 'Mantén la forma con ejercicio que no duela (bici o piscina).');
  }
  // cuándo consultar
  if (lv < 3) {
    doc.push('Empeora, o aparecen hormigueo, adormecimiento o cambios de color.');
    if (z === 'cadera' && !edad) doc.push('Si tiene menos de 17 años y cojea: que no apoye la pierna y que lo vea un médico hoy.');
    if (nino && poco && ['rodilla', 'musloA', 'musloP', 'pie', 'tobillo'].includes(z) && !c('limp')) doc.push('Si empieza a cojear, o duele la cadera o la ingle: que no apoye esa pierna y que lo vea un médico hoy.');
    if (hueso || roto || brazo || nino && poco && c('limp')) ;
    else if (m === 'poco') doc.push('No mejora en 4–6 semanas con la carga ajustada.');
    else if (m !== 'herida') doc.push('No mejora en 1–2 semanas.', 'No puede apoyar o usar la zona con normalidad.');
    else doc.push('Aparecen enrojecimiento, calor, pus o fiebre.');
  }
  // vendaje que puede ayudar (nunca con sospecha de fractura, rotura o urgencia)
  let tape = null;
  const noTape = lv === 3 || hueso || roto || brazo || nino && c('limp') || ['bonePain', 'deform', 'noWeight', 'tiptoe', 'snuff', 'mallet', 'numb'].some(c);
  if (!noTape) tape = z === 'tobillo' && m === 'torcedura' ? (a.when === 'hoy' ? 'compresion' : 'tobillo') : z === 'dedos' ? 'dedos' : z === 'muneca' && m !== 'poco' ? 'muneca'
    : z === 'pie' && m === 'poco' ? 'arco' : z === 'rodilla' && m === 'poco' ? 'ktRodilla' : ['pierna', 'tobillo'].includes(z) && ['poco', 'carrera'].includes(m) ? 'ktGemelo'
    : z === 'espalda' && !c('cauda') && !c('legNerve') ? 'ktLumbar' : z === 'hombro' && m === 'poco' ? 'ktHombro' : null;
  return { lv, today, why, prob: prob.slice(0, 3), todo, doc, tape };
}
const LES_LV = { 3: ['lv0', 'Urgente', 'Llama a emergencias o ve a urgencias ahora.'], 2: ['lv1', 'Consulta pronto', 'Que lo vea un médico o fisioterapeuta en 1–3 días.'], 1: ['lv2', 'Cuidar en casa', 'Puedes tratarlo en casa y vigilar cómo evoluciona.'] };
const LES_REG = { cabeza: 'Cabeza', hombro: 'Hombro', codo: 'Codo / muñeca', muneca: 'Codo / muñeca', espalda: 'Lumbar', cadera: 'Cadera / ingle', musloA: 'Cuádriceps', musloP: 'Isquiotibiales', rodilla: 'Rodilla', pierna: 'Gemelo / Aquiles', tobillo: 'Tobillo', pie: 'Pie' };

// --- pantalla ---
// Foto real de cada lesión, de Wikimedia Commons (libre uso, con su autor). Se carga de internet al tocar el aviso; no queda guardada sin conexión.
// [carpeta, archivo, ¿miniatura de 960 px?, autor, licencia, descripción]
const LES_REAL = {
  esguince: ['3/33', 'Schwellung_Bluterguss_Baenderirss.JPG', 1, 'Usien', 'CC BY-SA 3.0', 'Rotura de ligamento del tobillo: hinchazón y hematoma en el pie.'],
  lca: ['b/bd', 'VKB-Riss_MRT_T1_PDW_sag.jpg', 1, 'Hellerhoff', 'CC BY-SA 3.0', 'Resonancia magnética: rotura del ligamento cruzado anterior.'],
  menisco: ['b/b0', 'Tear_of_medial_meniscus.jpg', 0, 'Arthroscopist', 'CC BY-SA 4.0', 'Artroscopia: rotura del menisco interno con un fragmento suelto.'],
  luxacion: ['b/bd', 'Inferiourdislocation.JPG', 1, 'James Heilman, MD', 'CC BY-SA 3.0', 'Radiografía: el hombro se ha salido hacia abajo.'],
  dedo: ['b/b4', 'Mallet_Finger_Injury.jpg', 1, 'Clappstar', 'CC BY-SA 4.0', 'Dedo en martillo: la punta del dedo medio no se puede estirar.'],
  distension: ['7/76', '2010-10-02_pulled_hamstring.jpg', 1, 'Daniel.Cardenas', 'CC BY 3.0', 'Hematoma 4 días después de una rotura de isquiotibiales.'],
  contusion: ['6/63', 'Pferdekuss.jpg', 0, 'Ribelle2289', 'CC0', 'Gran hematoma en el muslo tras un golpe.'],
  tendinopatia: ['5/57', 'Tendinitis_der_Patellarsehne_am_patellaren_Ansatz_Jumpers_Knee_54M_-_MR_PDW_FS_sagittal_-_001_-_Annotation.jpg', 1, 'Hellerhoff', 'CC BY-SA 4.0', 'Resonancia magnética: tendinopatía rotuliana (rodilla del saltador).'],
  aquiles: ['c/cb', 'Ruptured_achilles_tendon.jpg', 1, 'SSgt. Derrick C. Goode, U.S. Air Force', 'Dominio público', 'Cirugía para reparar un tendón de Aquiles roto.'],
  fascitis: ['8/8e', 'Projectional_radiography_of_calcaneal_spur.jpg', 1, 'Lucien Monfils', 'CC BY-SA 3.0', 'Radiografía del talón con fascitis plantar y espolón.'],
  fractura: ['7/7d', 'Armbreak_-_Spiral_Fracture.jpg', 1, 'ProfessorHD', 'CC BY-SA 4.0', 'Radiografía: fractura en espiral del húmero.'],
  estres: ['5/5d', 'Stress_fracture_of_the_second_metatarsal_bone1.jpg', 0, 'Personalo', 'CC BY-SA 3.0', 'Radiografía: fractura por estrés antigua del segundo metatarsiano.'],
  periostitis: ['6/65', 'Shinsplint-mri.jpg', 0, 'MBq', 'CC BY-SA 3.0', 'Resonancia magnética: inflamación alrededor de la tibia.'],
  conmocion: ['a/ad', 'Yadier_Molina_with_a_concussion_in_June_2008.jpg', 1, 'shgmom56 (Flickr)', 'CC BY-SA 2.0', 'Un receptor de béisbol inmovilizado tras una conmoción en pleno partido.'],
  lumbalgia: ['6/63', 'L4-l5-disc-herniation.png', 0, 'Edave', 'CC BY-SA 3.0', 'Resonancia magnética: hernia de disco L4-L5 que presiona un nervio.'],
  herida: ['b/b7', 'Abrasion_on_hand_20050906.jpg', 1, 'Berteun', 'Dominio público', 'Raspadura en la mano tras una caída en bicicleta.'],
  crecimiento: ['d/df', 'MaleWithOsgoodSchlatter.jpg', 1, 'D3aj86', 'CC BY 3.0', 'Bulto bajo la rótula en una rodilla con Osgood-Schlatter.'],
  cadera: ['b/bc', 'Slipped_capital_femoral_epiphysis.jpg', 0, 'Dr. Jochen Lengerke', 'CC0', 'Radiografía: la cabeza del fémur se ha deslizado por la zona de crecimiento.']
};
const lesRealSrc = ([d, f, th]) => th ? `https://thumb.wikimedia.org/wikipedia/commons/thumb/${d}/${f}/960px-${f}` : `https://upload.wikimedia.org/wikipedia/commons/${d}/${f}`;
const lesRealBtn = x => LES_REAL[x.id] ? `<div class="lesReal" data-real="${x.id}"><button type="button" class="lesRealBtn"><svg class="ic"><use href="#i-alerta"/></svg><span>Ver foto real</span></button><span class="mut">Imagen médica explícita</span></div>` : '';
function lesRealOpen(box) {
  const r = LES_REAL[box.dataset.real]; if (!r) return;
  box.innerHTML = `<figure class="lesRealFig"><img alt="" referrerpolicy="no-referrer" decoding="async"><p class="mut lesRealErr hide">Necesitas conexión a internet para ver esta foto.</p>
    <figcaption><span>${esc(r[5])}</span> <span>Foto:</span> <a translate="no" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(r[1])}" target="_blank" rel="noopener">${esc(r[3])}</a>, <span>${esc(r[4])}</span>, <span translate="no">Wikimedia Commons</span>.</figcaption></figure>`;
  const img = box.querySelector('img');
  img.alt = T(r[5]);
  img.onerror = () => { img.classList.add('hide'); box.querySelector('.lesRealErr').classList.remove('hide'); };
  img.src = lesRealSrc(r);
}
const lesUl = xs => `<ul class="lesUl">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const lesFicha = x => `<details class="lesD" id="lesC-${x.id}"><summary><b>${esc(x.n)}</b><span class="mut">${esc(x.g)}</span></summary>
  ${x.nf ? '' : `<img class="lesFoto" src="lesiones/${x.id}.webp" alt="${esc(T(x.n))}" width="800" height="600" loading="lazy" decoding="async">`}${lesRealBtn(x)}
  <p>${esc(x.what)}</p><h3>Cómo se reconoce</h3>${lesUl(x.signs)}<h3>Qué hacer</h3>${lesUl(x.first)}<h3>Tiempo orientativo</h3><p>${esc(x.time)}</p>
  <h3>Consulta a un profesional si</h3>${lesUl(x.doc)}${x.tape ? `<div class="row">${x.tape.map(t => `<button data-tape="${t}"><svg class="ic"><use href="#i-mano"/></svg>${esc(LES_TAPE.find(y => y.id === t).n)}</button>`).join('')}</div>` : ''}${x.id === 'conmocion' ? '<div class="row"><button data-lesvuelta class="mark"><svg class="ic"><use href="#i-bandera"/></svg>Vuelta al deporte en 6 pasos</button></div>' : ''}</details>`;
// conmoción: abre el protocolo de 6 pasos con su lesión de cabeza; si no hay ninguna registrada, el registro con la zona puesta
document.addEventListener('click', e => {
  if (!e.target.closest?.('[data-lesvuelta]')) return;
  const a = athlete(), c = lastOf(db.injuries, x => x.athlete === a.id && x.zone === 'Cabeza');
  if (c) { rtsSel = c.id; return lesTool('Vuelta al deporte'); }
  lesTool('Registro de lesiones'); $('#iZone').value = 'Cabeza'; $('#iMsg').textContent = 'Guarda la lesión y luego abre «Vuelta al deporte por fases» para seguir los 6 pasos.';
});
const lesGuia = x => `<details class="lesD" id="lesT-${x.id}"><summary><b>${esc(x.n)}</b><span class="badge lesM ${x.mat}">${esc(LES_MAT[x.mat])}</span></summary>
  <img class="lesFoto" src="vendajes/${x.id}.webp" alt="${esc(T(x.n))}" width="800" height="600" loading="lazy" decoding="async">
  <p><b>Para qué:</b> ${esc(x.use)}</p><p><b>Necesitas:</b> ${esc(x.need)}</p><ol class="lesUl">${x.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>`;
const LES_PREV = [
  ['pesa', 'Fuerza, lo primero', 'El entrenamiento de fuerza es lo que más reduce lesiones: en un metaanálisis las bajó a menos de un tercio, y las de sobrecarga casi a la mitad. Los estiramientos solos no las redujeron (Lauersen 2014).', null],
  ['fuego', 'Calentamiento neuromuscular', '20 minutos, 2–3 veces por semana: en fútbol reduce las lesiones un 30–40 % (Thorborg 2017) y, con programas parecidos, las de ligamento cruzado en torno a la mitad (Webster 2018).', 'Calentamiento preventivo'],
  ['correr', 'Nórdicos para los isquiotibiales', 'Reducen a la mitad las lesiones de isquiotibiales (van Dyk 2019). Empieza con 2 series de 5 a la semana y sube poco a poco.', null],
  ['curita', 'Copenhagen para la ingle', 'Redujo un 41 % los problemas de ingle en futbolistas (Harøy 2019).', 'Copenhagen y puente'],
  ['diana', 'Equilibrio para el tobillo', 'Tras un esguince, 8 semanas de ejercicios de equilibrio reducen las recaídas en un tercio (Hupperets 2009); la tobillera o el vendaje también ayudan mientras se recupera (Doherty 2017).', 'Y-Balance'],
  ['prog', 'Carga bien dosificada', 'Los aumentos bruscos de carga se asocian a más lesiones: sube el volumen poco a poco y registra cada sesión (Gabbett 2016). Es una guía, no una predicción.', 'Carga de entrenamiento'],
  ['luna', 'Sueño', 'Los adolescentes que dormían menos de 8 horas tuvieron 1,7 veces más lesiones (Milewski 2014).', 'Bienestar diario'],
  ['nutri', 'Comer lo suficiente', 'Comer poco para lo que se entrena aumenta las fracturas por estrés y otras lesiones (consenso del COI sobre RED-S, 2023).', 'nutri'],
  ['rayo', 'Técnica de aterrizaje', 'Caer de un salto con las rodillas hacia dentro se asocia a lesiones de rodilla; la valoración del aterrizaje lo detecta.', 'Valoración del aterrizaje'],
  ['nota', 'Atender las molestias', 'Anotar cada semana las molestias permite actuar antes de que obliguen a parar (Clarsen 2020).', 'Molestias semanales'],
  ['ok', 'Volver con criterios', 'Tras operarse del ligamento cruzado, se lesionaron otra vez la rodilla 38 de cada 100 que volvieron sin cumplir los criterios y 6 de cada 100 que los cumplieron (Grindem 2016). Lo prudente es esperar además 9 meses desde la operación.', 'Vuelta al deporte']];
function lesTool(name) {
  if (name === 'nutri') { setMode('nutri'); return scrollTo({ top: 0 }); }
  const t = TOOLS.find(x => x.t.startsWith(name)); if (!t) return;
  setMode('tools'); toolOpen(t);
}
function lesGo(i, id) {   // abre un apartado y, si se indica, una ficha o un vendaje concreto
  subOpen(i);
  const d = id && document.getElementById(id); if (!d) return;
  d.open = true; setTimeout(() => d.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
}
const LES_SEC = { ori: 0, aux: 1, tipos: 2, prev: 3, vend: 4, seg: 5 };
function lesRender() {
  const G = [...new Set(LES_CAT.map(x => x.g))];
  $('#lesTipos').innerHTML = G.map(g => `<h3>${esc(g)}</h3>` + LES_CAT.filter(x => x.g === g).map(lesFicha).join('')).join('');
  $('#lesVend').innerHTML = Object.keys(LES_MAT).map(k => `<h3>${esc(LES_MAT[k])}</h3>` + LES_TAPE.filter(x => x.mat === k).map(lesGuia).join('')).join('');
  $('#lesPrev').innerHTML = LES_PREV.map(([ic, n, t, tool]) => `<div class="lesP"><span class="ico"><svg class="ic"><use href="#i-${ic}"/></svg></span><div><b>${esc(n)}</b><p>${esc(t)}</p>${n === 'Técnica de aterrizaje' ? $('.aterr')?.outerHTML || '' : ''}${tool ? `<button data-lestool="${esc(tool)}"><span>Abrir</span> <b>${tool === 'nutri' ? 'Nutrición' : esc(tool)}</b> ›</button>` : ''}</div></div>`).join('');
  $('#lesZone').innerHTML = LES_ZONES.map(([k, n]) => `<button data-z="${k}" aria-pressed="false">${esc(n)}</button>`).join('');
  $('#lesMech').innerHTML = LES_MECH.map(([k, n]) => `<button data-m="${k}" aria-pressed="false">${esc(n)}</button>`).join('');
  $('#lesWhen').innerHTML = LES_WHEN.map(([k, n]) => `<button data-w="${k}" aria-pressed="${k === 'hoy'}">${esc(n)}</button>`).join('');
  lesBind(document);
}
function lesBind(root) {
  root.querySelectorAll('[data-real] .lesRealBtn').forEach(b => b.onclick = () => lesRealOpen(b.parentElement));
  root.querySelectorAll('[data-tape]').forEach(b => b.onclick = () => lesGo(LES_SEC.vend, 'lesT-' + b.dataset.tape));
  root.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => lesGo(LES_SEC.tipos, 'lesC-' + b.dataset.cat));
  root.querySelectorAll('[data-lestool]').forEach(b => b.onclick = () => lesTool(b.dataset.lestool));
  root.querySelectorAll('[data-lessec]').forEach(b => b.onclick = () => lesGo(LES_SEC[b.dataset.lessec]));
}

// --- orientación: estado del formulario ---
const LES = { zone: null, mech: null, when: 'hoy', pain: 3, chk: [], img: null };
const lesPick = (box, attr, key) => box.onclick = e => { const b = e.target.closest(`[${attr}]`); if (!b) return;
  LES[key] = b.getAttribute(attr); box.querySelectorAll(`[${attr}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); lesChkUI(); lesReady(); };
function lesChkUI() {
  const L = LES.zone && LES.mech ? lesChks(LES.zone, LES.mech, athlete()?.sex) : [];
  LES.chk = LES.chk.filter(k => L.some(x => x[0] === k));
  $('#lesChkBox').classList.toggle('hide', !L.length);
  $('#lesChk').innerHTML = L.map(([k, t]) => `<button data-k="${k}" aria-pressed="${LES.chk.includes(k)}">${esc(t)}</button>`).join('');
}
function lesReady() { $('#lesGo').disabled = !(LES.zone && LES.mech); $('#lesGoTxt').textContent = LES.img ? 'Ver orientación y analizar la foto' : 'Ver orientación'; $('#lesRes').innerHTML = ''; }
function lesSummary() {
  const a = athlete(), lab = (L, k) => L.find(x => x[0] === k)?.[1] ?? '—';
  return [`Zona: ${lab(LES_ZONES, LES.zone)}`, `Cómo pasó: ${lab(LES_MECH, LES.mech)}`, `Cuándo: ${lab(LES_WHEN, LES.when)}`, `Dolor: ${LES.pain}/10`,
    `Marcado: ${LES.chk.map(k => lab(LES_CHK, k)).join('; ') || 'nada'}`, a?.age ? `Edad: ${a.age}` : '', a?.sex ? `Sexo: ${a.sex === 'F' ? 'mujer' : 'hombre'}` : '',
    sportOf(a) ? `Deporte: ${SPORTS[sportOf(a)].n}` : ''].filter(Boolean).join('\n').slice(0, 1500);
}
function lesShow(r, ai) {
  const lv = Math.max(r.lv, ai?.lv ?? 0), [cls, tt, tx] = LES_LV[lv];
  const head = lv === 2 && (r.today || ai?.lv === 2 && ai.today) ? 'Que lo vea un médico hoy.' : tx;
  $('#lesRes').innerHTML = `<div class="lesLv ${cls}"><b>${tt}</b><span>${head}</span></div>`
    + (r.why.length ? `<h3>Por qué</h3>${lesUl(r.why)}` : '')
    + (!r.prob.length ? '' : `<h3>Qué puede ser</h3><div class="cmpList tl2">${r.prob.map(([n, id]) => `<button data-cat="${id}"><span class="ico"><svg class="ic"><use href="#i-curita"/></svg></span><span><b>${esc(n)}</b><small>Ver la ficha</small></span><svg class="ic chev"><use href="#i-chev"/></svg></button>`).join('')}</div>`)
    + `<h3>Qué hacer ahora</h3>${lesUl(r.todo)}` + (r.doc.length ? `<h3>Consulta a un profesional si</h3>${lesUl(r.doc)}` : '')
    + (r.tape ? `<div class="row"><button data-tape="${r.tape}"><svg class="ic"><use href="#i-mano"/></svg><span>Vendaje que puede ayudar:</span> <b>${esc(LES_TAPE.find(x => x.id === r.tape).n)}</b></button></div>` : '')
    + (lv === 1 && typeof rqIrBoton === 'function' ? rqIrBoton() : '')   // solo en lo que se cuida en casa: cómo recuperarse (recupera.js)
    + `<div id="lesAi"></div>`
    + `<div class="row"><button id="lesReg" class="mark"><svg class="ic"><use href="#i-nota"/></svg>Guardar en el registro de lesiones</button><button id="lesNew">Empezar de nuevo</button></div>`
    + '<p class="mut lesDis">Esto es una orientación, no un diagnóstico: no sustituye a un médico o fisioterapeuta.</p>';
  lesBind($('#lesRes'));
  $('#lesReg').onclick = () => {
    const t = TOOLS.find(x => x.t.startsWith('Registro de lesiones')); if (!t) return;
    setMode('tools'); toolOpen(t);
    $('#iZone').value = LES_REG[LES.zone] ?? 'Otra'; $('#iSev').value = String(lv); $('#iNote').value = T(r.prob[0]?.[0] ?? r.why[0] ?? '').slice(0, 120);
    $('#iMsg').textContent = 'Escribe los días de baja estimados y guarda.'; $('#iDays').focus();
  };
  $('#lesNew').onclick = lesReset;
}
function lesAiShow(j) {
  const R = j.res ?? {}, lv = { urgente: 3, pronto: 2, casa: 1 }[R?.nivel] ?? 1;
  const L = xs => xs?.length ? `<ul class="lesUl">${xs.slice(0, 5).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  $('#lesAi').innerHTML = `<div class="lesAiBox"><h3><svg class="ic"><use href="#i-camara"/></svg>Lo que ve la IA en la foto</h3>`
    + (R.que_se_ve ? `<p>${esc(R.que_se_ve)}</p>` : '')
    + (R.probables?.length ? `<p><b>Puede ser:</b></p><ul class="lesUl">${R.probables.slice(0, 3).map(p => `<li><b>${esc(p.nombre)}</b>: ${esc(p.porque)}</li>`).join('')}</ul>` : '')
    + (R.que_hacer?.length ? `<p><b>Recomienda:</b></p>${L(R.que_hacer)}` : '') + (R.consultar_si?.length ? `<p><b>Consulta si:</b></p>${L(R.consultar_si)}` : '')
    + `<p class="mut">Generado por IA (Claude) a partir de la foto y tus respuestas. Puede equivocarse.${iaLeft(j)}</p></div>`;
  return lv;
}
async function lesRun() {
  const at = athlete(); let edad = at?.age;
  if (!(edad > 0)) {   // la orientación cambia en niños y adolescentes: sin edad se pregunta una vez y queda en la ficha
    const v = parseInt(await pedir('¿Cuántos años tiene la persona lesionada? En niños y adolescentes la orientación cambia.', '', { tipo: 'num' }), 10);
    if (v >= 5 && v <= 99) { edad = v; if (at) { at.age = v; at.u = Date.now(); persist(); } }
  }
  const r = lesEval({ ...LES, age: edad }); lesShow(r);
  $('#lesRes').scrollIntoView({ block: 'start', behavior: 'smooth' });
  if (!LES.img) return;
  $('#lesAi').innerHTML = '<p class="mut lesWait">Analizando la foto…</p>'; $('#lesGo').disabled = true;
  try {
    const j = await ia({ mode: 'lesion', img: LES.img, q: lesSummary() });
    const box = $('#lesAi'); if (!box) return;
    const lv = lesAiShow(j), html = box.innerHTML;
    if (lv > r.lv) { lesShow(r, { lv, today: lv === 2 }); $('#lesAi').innerHTML = html; }   // la IA solo puede subir el nivel de alarma, nunca bajarlo
  } catch (err) { const box = $('#lesAi'); if (box) box.innerHTML = `<p class="mut">${esc(err.message)}</p>`; }
  finally { $('#lesGo').disabled = false; }
}
function lesReset() {
  Object.assign(LES, { zone: null, mech: null, when: 'hoy', pain: 3, chk: [], img: null });
  $$('#lesZone [data-z], #lesMech [data-m]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  $$('#lesWhen [data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === 'hoy'));
  $('#lesPain').value = 3; $('#lesPainV').textContent = '3'; $('#lesPh').innerHTML = ''; $('#lesPhDel').classList.add('hide');
  lesChkUI(); lesReady(); $('#lesOri').scrollIntoView({ block: 'start' });
}
async function lesPhoto(f) {
  const bm = await createImageBitmap(f), k = Math.min(1, 1024 / Math.max(bm.width, bm.height)), cv = document.createElement('canvas');
  cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k); cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height);
  const url = cv.toDataURL('image/jpeg', 0.8); LES.img = url.split(',')[1];
  $('#lesPh').innerHTML = `<img src="${url}" alt="Foto de la zona lesionada">`; $('#lesPhDel').classList.remove('hide'); lesReady();
}

lesRender();
lesPick($('#lesZone'), 'data-z', 'zone'); lesPick($('#lesMech'), 'data-m', 'mech'); lesPick($('#lesWhen'), 'data-w', 'when');
$('#lesChk').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, on = !LES.chk.includes(k);
  LES.chk = on ? [...LES.chk, k] : LES.chk.filter(x => x !== k); b.setAttribute('aria-pressed', on); $('#lesRes').innerHTML = ''; };
$('#lesPain').oninput = e => { LES.pain = +e.target.value; $('#lesPainV').textContent = e.target.value; $('#lesRes').innerHTML = ''; };
$('#lesPhB').onclick = () => $('#lesPhFile').click();
$('#lesPhFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) try { await lesPhoto(f); } catch { alert('No se pudo abrir la foto.'); } };
$('#lesPhDel').onclick = () => { LES.img = null; $('#lesPh').innerHTML = ''; $('#lesPhDel').classList.add('hide'); lesReady(); };
$('#lesGo').onclick = lesRun;
$('#lesSosGo').onclick = () => lesGo(LES_SEC.ori);
lesChkUI(); lesReady();
if (mode === 'lesion') subView();
