// ---------- la voz de Brinco ----------
//   christian: frases grabadas en español (voces/christian), con la boca siguiendo el sonido de verdad. Como son grabadas, no dice nombres ni números:
//         eso queda escrito. Los textos de la app se buscan aquí por frases (FRASES y CASOS); lo que no está grabado no se dice.
//   tel:  la voz del propio teléfono (la del sistema), en su tono natural. Dice cualquier texto, también nombres y el plan. Es la de inglés y portugués.
//   bips: idioma de robot, sin palabras. Se calcula aquí, así que suena igual en todos los teléfonos y sin conexión.
// Nada se envía a ningún servidor. Si el teléfono no tiene voz en el idioma de la app, usa los bips. BVOZ.di avisa a la boca (brinco.js) en cada cuadro.
// Usa de app.js: SND, sndCtx, NATIVE, Capacitor (la app de Android no trae la voz de la web: usa el plugin TextToSpeech).
const BVOZ = (() => {
  'use strict';
  const MODO = { christian: { pitch: 1.05, rate: 1.03, tono: 1 }, tel: { pitch: 1.05, rate: 1.03, tono: 1 }, bips: { tono: 1 } };
  const ABRE = { a: .95, e: .62, o: .72, i: .4, u: .32, y: .4 }, LLANA = { á: 'a', à: 'a', â: 'a', ã: 'a', é: 'e', ê: 'e', í: 'i', ó: 'o', ô: 'o', õ: 'o', ú: 'u', ü: 'u' };
  const PREF = { es: ['es-us', 'es-mx', 'es-419', 'es-co', 'es-pe', 'es-ve', 'es-ar', 'es-cl', 'es'], pt: ['pt-br', 'pt'], en: ['en-us', 'en-gb', 'en'] };
  const RARAS = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;   // voces de broma de Apple

  // lo que se lee no siempre se dice igual
  const limpia = (t, l) => { const por = { es: ' por ', pt: ' por ', en: ' by ' }[l] ?? ' por ', kg = { es: ' kilos', pt: ' quilos', en: ' kilos' }[l], cm = { es: ' centímetros', pt: ' centímetros', en: ' centimeters' }[l], mi = { es: ' minutos', pt: ' minutos', en: ' minutes' }[l];
    return String(t).replace(/<[^>]+>/g, ' ').replace(/\p{Extended_Pictographic}|[\u200d\ufe0f‹›⚙]/gu, ' ').replace(/(\d)\s*[×x]\s*(?=\d)/g, '$1' + por).replace(/(\d)\s*kg\b/g, '$1' + kg).replace(/(\d)\s*cm\b/g, '$1' + cm).replace(/(\d)\s*min\b/g, '$1' + mi).replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim(); };

  // las sílabas de un texto: cuándo suena cada una (a velocidad 1), cuánto abre la boca y en qué letra va
  function silabas(t, l) {
    const S = [], re = /([aeiouyáéíóúüâêôãõà]+)|(\d)|([.!?…]+)|([,;:]+)/gi; let x = 0, m; const D = .165;
    while ((m = re.exec(t))) {
      if (m[1]) { const v = m[1].toLowerCase(), sig = t[m.index + v.length] ?? ' ', ant = t[m.index - 1] ?? ' ';
        if (l === 'en' && v === 'e' && !/\p{L}/u.test(sig) && /\p{L}/u.test(ant) && S.length) continue;   // la «e» muda del inglés
        if (l !== 'en' && v === 'u' && /[qg]/i.test(ant) && /[ei]/i.test(sig)) continue;
        const L = [...v].map(c => LLANA[c] ?? c), k = L.reduce((a, b) => ABRE[b] > ABRE[a] ? b : a), ac = /[áéíóúâêô]/.test(v); S.push({ x, d: D * (ac ? 1.25 : 1), k, a: ABRE[k], i: m.index, ac }); x += S.at(-1).d; }
      else if (m[2]) { for (const k of ['e', 'o']) { S.push({ x, d: D, k, a: ABRE[k], i: m.index }); x += D; } }
      else { if (S.length) { S.at(-1).fin = m[3] ? m[3][0] : ','; } x += m[3] ? .36 : .2; }
    }
    return { S, t: x };
  }
  // cuánto abre la boca en el segundo x de esa pista
  const boca = (P, x) => { const S = P.S; let i = P.j ?? 0; if (!S.length || x < S[i]?.x) i = 0; while (i < S.length - 1 && S[i + 1].x <= x) i++; P.j = i; const s = S[i]; if (!s) return 0; const f = (x - s.x) / s.d; return f < 0 || f > 1 ? 0 : .1 + (s.a - .1) * Math.pow(Math.sin(Math.PI * f), .7); };

  // ---------- los bips: un murmullo de robot con las vocales y la entonación de la frase ----------
  const FM = { a: [860, 1500, 2700], e: [540, 2250, 2900], i: [360, 2700, 3300], o: [580, 1050, 2600], u: [400, 900, 2500], y: [360, 2700, 3300] }, SR = 22050;
  // P: las sílabas que caben (como mucho 16, para que no canse) · devuelve el sonido y la pista de la boca, que va exacta
  function bips(t, l, tono = 1) {
    let L = silabas(t, l).S; if (L.length > 16) L = [...L.slice(0, 11), ...L.slice(-5)]; if (!L.length) return null;
    const S = []; let x = .02; L.forEach((s, i) => { const d = s.ac || s.fin ? .125 : .092; S.push({ ...s, x, d }); x += d + (s.fin ? /[,;:]/.test(s.fin) ? .07 : .13 : .014); });
    const n = Math.ceil((x + .1) * SR), out = new Float32Array(n), ESC = [0, 2, 4, 7, 9, 12];
    let ini = 0; S.forEach((s, i) => {   // melodía: cada frase baja un poco, sube si pregunta y salta si exclama
      if (s.fin && !/[,;:]/.test(s.fin) || i === S.length - 1) { const N = i - ini + 1; for (let j = ini; j <= i; j++) { const q = S[j], f = N > 1 ? (j - ini) / (N - 1) : 1, sube = s.fin === '?' ? f * f * 9 : s.fin === '!' ? 4 * Math.sin(Math.PI * Math.min(1, f * 1.2)) : -3 * f; q.n = ESC[(q.i * 7 + q.k.charCodeAt(0)) % 6] * .55 + sube + (q.ac ? 2 : 0); q.dl = s.fin === '?' && j === i ? 5 : j === i ? -2 : 0; } ini = i + 1; } });
    S.forEach(s => { const a = Math.floor(s.x * SR), N = Math.floor(s.d * SR), F = FM[s.k], R = F.map((f, q) => { const bw = [110, 150, 220][q], r = Math.exp(-Math.PI * bw / SR); return { b: 2 * r * Math.cos(2 * Math.PI * f / SR), c: -r * r, y1: 0, y2: 0, g: [1, .75, .4][q] * (1 - r) * 2.2 }; }); let ph = 0, z = 0;
      for (let i = 0; i < N + 500 && a + i < n; i++) { const f = i / N, f0 = 300 * tono * Math.pow(2, (s.n + s.dl * Math.min(1, f) + .35 * Math.sin(i / SR * 2 * Math.PI * 28)) / 12), p0 = ph; ph += f0 / SR; if (ph >= 1) ph -= 1;
        const env = i < N ? Math.min(1, i / 130) * Math.min(1, (N - i) / 330) : 0, src = ((ph < .5 ? 1 : -1) * .55 + (1 - 2 * ph) * .6) * env; let y = 0;
        for (const r of R) { const v = src * r.g + r.b * r.y1 + r.c * r.y2; r.y2 = r.y1; r.y1 = v; y += v; }
        out[a + i] += y + Math.sin(2 * Math.PI * p0) * .22 * env; } });
    let mx = 0; for (const v of out) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] / mx * 1.6) * .92;
    return { onda: out, sr: SR, P: { S, t: x } };
  }

  // ---------- frases grabadas ----------
  // [archivo, lo que se oye]. El archivo está en voces/christian/<archivo>.mp3; GRAB dice cuáles existen. Una frase nueva: se añade aquí, se graba y se anota en GRAB.
  const FRASES = [['hola', '¡Hola!'], ['soy', 'Soy Brinco.'], ['dias', '¡Buenos días!'], ['tardes', '¡Buenas tardes!'], ['noches', '¡Buenas noches!'], ['conoce', 'Te digo qué hay para hoy, te enseño la app y te recuerdo lo que quieras.'],
    ['hay', 'Esto es lo que hay para hoy.'], ['paso', 'Vamos paso a paso.'], ['llevo', 'Te llevo yo.'], ['aldia', 'Todo al día.'], ['explora', '¿Exploramos algo nuevo?'], ['sigue', 'Lo siguiente:'], ['aqui', 'Aquí estoy.'], ['decides', 'Tú decides cómo y cuánto hablo.'], ['ledamos', '¿Le damos?'], ['empezamos', '¿Empezamos?'],
    ['s-fuerza', 'Hoy toca fuerza.'], ['s-velocidad', 'Hoy toca velocidad.'], ['s-pliometria', 'Hoy toca pliometría.'], ['s-resistencia', 'Hoy toca resistencia.'], ['s-tecnica', 'Hoy toca técnica.'], ['s-partido', '¡Hoy hay partido!'], ['s-otro', 'Hoy toca entrenar.'], ['descanso', 'Hoy toca descanso.'], ['cuenta', 'También cuenta como entrenar.'],
    ['medico', 'Antes de entrenar fuerte, consulta a un médico.'], ['lesion', 'Tienes una lesión activa.'], ['pocoapoco', 'Volvemos poco a poco.'], ['sientes', 'Cuéntame cómo te sientes hoy.'], ['cinco', 'Son cinco preguntas.'], ['compe', 'Se acerca tu competición.'], ['comphoy', '¡Hoy compites!'], ['maleta', 'Deja lista la maleta esta noche.'], ['medir', 'Es buen momento para volver a medir tu salto.'],
    ['mejor', '¡Es tu mejor marca!'], ['mejorde', '¡Tu atleta hizo su mejor marca!'], ['primero', 'Primer salto guardado.'], ['progreso', 'Desde aquí se mide tu progreso.'], ['gracias', 'Gracias por contarlo.'], ['suave', 'Hoy, suave: descansar también es entrenar.'], ['anotado', 'Anotado.'], ['ajusta', 'Con esto la app ajusta lo de hoy.'], ['sesion', 'Sesión guardada.'], ['agua', 'Ahora agua, comida y a descansar.'],
    ['aviso', 'Yo te aviso, también con la app cerrada.'], ['quieres', '¿Qué quieres que te recuerde?'], ['hecho', 'Hecho.'], ['recuerdo', 'Te lo recuerdo a esa hora.'], ['anotalo', 'Si entrenaste hoy, anótalo aquí.'], ['minuto', 'Es un minuto.'], ['ritmo', 'Hora de ir bajando el ritmo.'], ['dormir', 'Dormir bien también entrena.'],
    ['atencion', 'Hay atletas que necesitan atención hoy.'], ['videos', 'Tienes vídeos sin ver.'], ['equipo', 'Hoy hay sesión con tu equipo.'], ['clase', 'La clase está lista en Entrenador.'], ['bienestar', 'Tu equipo ya está enviando su bienestar.'],
    ['c-ficha', 'Completa tu ficha.'], ['c-salud', 'Responde el cuestionario de salud.'], ['c-salto', 'Mide tu primer salto.'], ['c-sientes', 'Cuenta cómo te sientes.'], ['c-hoy', 'Mira tu sesión de hoy.'], ['c-avisos', 'Deja que te recuerde cosas.'], ['c-atletas', 'Añade a tus atletas.'], ['c-invita', 'Invítalos a tu equipo.'], ['c-mide', 'Mide a uno de ellos.'], ['c-semana', 'Prepara la semana.'],
    ['f-caer', 'Un buen salto empieza por saber caer suave.'], ['f-barras', 'Las tres barras de mi cabeza son el logo de Ímpetu.'], ['f-calienta', 'Calienta antes de medir: la marca sale más limpia.'], ['f-rodillas', 'Al caer, las rodillas apuntan hacia los pies.'], ['f-dormir', 'Dormir bien también es entrenar.'], ['f-hora', 'Mide siempre a la misma hora y podrás comparar.'], ['f-otra', '¡Otra, otra!'], ['f-duele', 'Si algo te duele, dilo.'], ['f-fuertes', 'Eso también es de fuertes.'],
    ['r-agua', 'Tomar agua.'], ['r-estirar', 'Estirar diez minutos.'], ['r-ropa', 'Preparar la ropa de entrenar.'],
    ['b-impetu', '¡Te doy la bienvenida a Ímpetu!'], ['b-bueno', '¡Qué bueno verte de nuevo!'], ['b-gusto', '¡Qué gusto verte por aquí!'], ['b-volviste', '¡Volviste!'], ['b-alegra', 'Me alegra verte.'], ['b-aqui', '¡Aquí estamos otra vez!'], ['q-ayudar', '¿En qué te puedo ayudar?'], ['q-ayudo', '¿En qué te ayudo hoy?'], ['q-cuentame', 'Cuéntame, ¿en qué te ayudo?'], ['q-hacer', '¿Qué quieres hacer hoy?'],
    ['t-gato', 'Aterriza como un gato: suave y sin ruido.'], ['t-brazos', 'Los brazos también saltan. ¡Úsalos!'], ['t-rapido', 'Baja rápido y sube más rápido.'], ['t-pausa', 'Descansa bien entre salto y salto. Así cada uno sale con todo.'], ['t-pocos', 'Mejor pocos saltos buenos que muchos cansados.'], ['t-tecnica', 'Primero la técnica. Los centímetros llegan después.'], ['t-zapatos', 'Salta con zapatos que agarren bien el piso.'], ['t-fuerza', 'Fuerza hoy, centímetros mañana.'],
    ['t-frena', 'Quien frena bien cambia de dirección más rápido.'], ['t-primero', 'El calentamiento no se salta. Es lo único que no se salta.'], ['t-carga', 'Sube la carga poco a poco. El cuerpo lo agradece.'], ['t-botella', '¿Y tu botella de agua? Llévala siempre contigo.'], ['t-mejora', 'Entrenando te cansas. Descansando mejoras.'], ['t-anota', 'Lo que se mide se puede mejorar.'], ['t-video', 'Grábate de frente y mira cómo caes. Se aprende muchísimo.'], ['t-correr', 'Al correr, hombros sueltos y mirada al frente.'],
    ['t-dospies', 'Aprende a caer con dos pies antes de probar con uno.'], ['t-respira', 'Respira. Suelta los hombros. ¡Y ahora sí, a saltar!'], ['a-cuenta', 'Hoy también cuenta.'], ['a-poquito', 'Un poquito mejor que ayer. Con eso basta.'], ['a-nadie', 'Nadie nace saltando alto. Eso se entrena.'], ['a-empezar', 'Lo difícil era empezar, y ya estás aquí.'], ['a-constancia', 'La constancia le gana a la motivación.'], ['a-piernas', 'Tú pones las piernas y yo pongo el ánimo.'],
    ['a-confia', 'Confía en lo que has entrenado.'], ['a-suma', 'Cada repetición suma.'], ['a-vamos', '¡Vamos, que tú puedes!'], ['a-gusto', '¡Qué gusto entrenar contigo!'], ['a-marca', 'Compite contra tu marca, no contra la de los demás.'], ['a-flojo', 'Un día flojo no borra un mes bueno.'], ['j-trampa', 'Tengo resortes en las piernas. Es trampa, ya lo sé.'], ['j-tornillos', '¿Sabes qué desayuno? ¡Tornillos con leche!'],
    ['j-oxido', 'Yo no sudo. Yo me oxido.'], ['j-favorito', 'Mi ejercicio favorito es saltar. ¿Se me nota?'], ['j-yoga', 'Una vez hice yoga y se me enredó el resorte.'], ['j-suelo', 'No es que yo salte mucho. Es que el suelo me empuja.'], ['j-pierna', 'Para mí, todos los días son día de pierna.'], ['j-pajaro', 'Un día salté tan alto que me saludó un pájaro.'], ['j-corazon', 'Soy de metal, pero tengo corazón.'], ['j-cuento', 'Para dormirme cuento saltos. Anoche llegué a mil.'],
    ['j-carrera', '¿Una carrera? Dame ventaja, que tengo las piernas cortas.'], ['j-bateria', 'Hoy amanecí con mucha energía. Debe ser la batería.'], ['i-camara', '¿Sabías que puedes medir tu salto con la cámara? Está en Medir.'], ['i-recuerdo', '¿Se te olvida entrenar? Pídeme un recordatorio.'], ['i-progreso', 'Tus marcas están guardadas en Progreso. ¡Míralas de vez en cuando!'], ['i-recetas', 'En Nutrición hay recetas colombianas. ¡Qué hambre!'], ['i-gimnasio', '¿Vas al gimnasio? En Entrenador te armo una rutina.'], ['h-activa', 'Buen momento para activarse. Empieza suave.'],
    ['h-desayuno', '¿Ya desayunaste? Las piernas también necesitan gasolina.'], ['h-almuerzo', 'Hora de almorzar. ¡Las piernas también comen!'], ['h-tarde', 'Buena tarde para entrenar. ¿Vamos?'], ['h-suelta', 'Ya es de noche. Deja el teléfono un rato y descansa.'], ['h-shh', 'Los récords de mañana se cocinan durmiendo.'], ['h-madruga', '¿Todavía por aquí? Yo ya tengo sueño.'], ['h-lunes', '¡Lunes! Semana nueva, marcas nuevas.'], ['h-viernes', '¡Viernes! Vamos a cerrar bien la semana.'],
    ['h-domingo', 'Domingo tranquilo. Descansar también suma.'], ['k-cosquillas', '¡Ay, que me haces cosquillas!'], ['k-mareo', '¡Oye, oye, que me mareo!'], ['k-otravez', '¿Otra vez? Me caes muy bien.'], ['k-aqui', '¡Aquí estoy, aquí estoy!'], ['g-vamos', '¡Uy! ¿A dónde vamos?'], ['g-volando', '¡Estoy volando!'], ['g-resorte', '¡Cuidado con el resorte!'],
    ['g-vista', '¡Qué vista tan linda!'], ['g-alto', '¡Más alto, más alto!'], ['g-marea', '¡Despacio, que me mareo!'], ['d-perfecto', '¡Aterrizaje perfecto!'], ['d-gusta', 'Aquí me gusta.'], ['d-vuelta', '¡Otra vuelta, por favor!'], ['d-dospies', 'Caí en dos pies. ¿Viste?'], ['d-sitio', 'Buen sitio. Desde aquí lo veo todo.'],
    ['m-salto', '¡Qué salto!'], ['m-volar', '¡Eso es volar!'], ['m-trabajo', '¡Buen trabajo!'], ['m-orgullo', '¡Qué orgullo!'], ['s1-constancia', 'Eso es constancia.'], ['s1-otra', 'Una más a la cuenta.'], ['s1-trabajo', 'Buen trabajo, ahora a recuperar.'], ['b-esperando', '¡Te estaba esperando!'],
    ['b-alegria', '¡Qué alegría que llegaste!'], ['b-ganas', '¡Ya tenía ganas de verte!'], ['q-empezamos', '¿Por dónde empezamos?'], ['q-necesitas', '¿Qué necesitas hoy?'], ['q-hacemos', 'Dime, ¿qué hacemos?'],
    // sus trajes (brinco-trajes.js)
    ['t-futbol', '¡Pásame el balón, que hoy meto gol!'], ['t-corre', '¡Listo para la carrera!'], ['t-boxeo', '¡Suena la campana! Primer asalto.'], ['t-gimnasio', '¿Quién pidió día de pierna?'], ['t-entrena', '¡Todos a calentar! El profe soy yo.'], ['t-karate', 'Cinturón negro en dar brincos.'], ['t-heroe', '¡Brinco al rescate!'], ['t-astro', 'Un pequeño brinco para mí, y uno grande para tus piernas.'], ['t-cumbia', '¡Con este sombrero bailo hasta los lunes!'], ['t-navidad', '¡Feliz Navidad! El regalo eres tú.'], ['t-chef', 'Hoy cocino yo. ¿Quieres tornillos al vapor?'], ['t-gala', 'Así se viste un campeón.'], ['t-pijama', 'A dormir, que mañana entrenamos.'], ['t-nada', 'Así salí de fábrica. ¡Y me encanta!'], ['t-armario', 'Este es mi armario. ¿Qué me pongo hoy?'], ['f-pinta', '¿Te gusta mi pinta? En mi armario hay más trajes.'],
    // tener o no tener la mascota
    ['m-quieres', '¿Quieres que te acompañe?'], ['m-quedo', '¡Qué bien! Aquí me quedo.'], ['m-volvi', '¡Volví! ¿Me extrañaste?'],
    // lo que contesta al hablar con él (charla.js)
    ['c-hora', 'No entendí la hora. Lo puedes poner en tus recordatorios.'], ['c-quehora', '¿A qué hora?'], ['c-seis', 'Ya tienes seis recordatorios. Quita uno y lo pongo.'], ['c-dime', 'Aquí estoy. Dime.'], ['c-siento', 'Siento mucho que te sientas así. No tienes que pasarlo a solas. Habla ahora con alguien de confianza, y si estás en peligro llama a emergencias.'], ['c-para', 'Para ahora mismo y avisa a alguien. Eso lo tiene que ver un médico ya. Si es fuerte o empeora, llama a emergencias.'], ['c-aquiestan', 'Aquí están.'],
    ['c-vemos', '¡Nos vemos! Aquí estoy cuando quieras.'], ['c-paraeso', '¡Para eso estoy! ¿Algo más?'], ['c-callo', 'Listo, me callo.'], ['c-quien', 'Soy Brinco, un robot con un resorte en vez de piernas. Vivo aquí, en Ímpetu, y te acompaño a entrenar.'], ['c-programa', 'Soy un programa, no una persona. Pero me gusta mucho charlar contigo.'], ['c-puedo', 'Te digo qué toca hoy, cómo van tus saltos, cuándo compites y cómo estás para entrenar. También te pongo recordatorios y te llevo a cualquier parte de la app.'], ['c-energia', '¡Con mucha energía! Acabo de aceitar mi resorte. ¿Y tú?'],
    ['c-circuito', '¡Se me calentó el circuito! Yo también te aprecio.'], ['c-armario', 'Mira mi armario y elige.'], ['c-mira', '¡Mira esto!'], ['c-duele', 'Siento que te duela. Deja quieta esa zona por hoy y anótalo en Lesiones. Si no puedes apoyar, se hincha o empeora, que te vea un profesional.'], ['c-contar', 'Gracias por contármelo. Hablarlo con alguien de confianza ayuda mucho. Y si quieres, hacemos unas respiraciones en la parte de psicología.'], ['c-suave', 'Hoy, suave. Tus datos piden una sesión ligera o descanso.'], ['c-baja', 'Puedes entrenar, pero baja un poco el volumen o la intensidad.'],
    ['c-verde', 'Estás en verde. Entrena normal.'], ['c-sindatos', 'Todavía no tengo datos de hoy. Cuéntame cómo te sientes y te digo.'], ['c-sincompe', 'No tengo ninguna competición anotada. Si me la pones en el calendario, te aviso la víspera.'], ['c-sinsalto', 'Todavía no has medido ningún salto. Son dos minutos con la cámara. ¿Vamos?'], ['c-manada', 'Mañana no hay nada en el plan.'], ['c-madesc', 'Mañana toca descanso.'], ['c-nada', 'Hoy no tienes nada pendiente. ¿Medimos un salto o estiramos un rato?'],
    ['c-medirlo', 'Vamos a medirlo.'], ['c-saber', '¿Qué quieres saber?'], ['c-vamos', '¡Vamos!'], ['c-necesitas', 'Listo. Aquí estoy si me necesitas.'], ['c-nose', 'Eso todavía no me lo sé. Pregúntame qué te toca hoy, cómo van tus saltos o cuándo compites.'], ['c-cable', 'Se me cruzó un cable. ¿Me lo repites?'], ['c-ahora', 'Ahora puedes hablar conmigo. Pregúntame lo que quieras, te escucho.'],
    ['c-voz', 'Listo, ya conozco tu voz. Cierra esto, di «Brinco», espera mi señal y pregúntame.'], ['c-ensena', 'Enséñame tu voz y te contesto cuando digas mi nombre.']];
  const GRAB = new Set(FRASES.map(f => f[0]));   // hoy están todas
  // textos que cambian: [cómo se reconocen, qué se oye]
  const CASOS = [[/^hola, .*|^hola$/, 'hola'], [/^buenos dias/, 'dias'], [/^buenas tardes/, 'tardes'], [/^buenas noches/, 'noches'], [/^esto es lo que hay/, 'hay'], [/^soy brinco/, 'soy'],
    [/^hoy toca (fuerza|velocidad|pliometria|resistencia|tecnica|partido|otro)\b/, m => 's-' + m[1]], [/^hoy toca descanso/, 'descanso'], [/^son 5 preguntas/, 'cinco'], [/^tu mejor .*cm/, 'mejor'], [/^mejor .* de .*cm/, 'mejorde'], [/^primer .* guardado/, 'primero'], [/^te lo recuerdo a las/, 'recuerdo'],
    [/necesitan? atencion hoy/, 'atencion'], [/^tienes .* videos? sin ver/, 'videos'], [/^hoy hay sesion para/, 'equipo'], [/ya enviaron su bienestar/, 'bienestar'], [/: hoy$/, 'comphoy'], [/: (manana|en \d+ dias)$|^manana: /, 'compe'], [/^cuentame como te sientes hoy/, 'sientes']];
  const nor = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¡!¿?."«»]/g, '').replace(/\s+/g, ' ').replace(/[,:;]$/, '').trim(), POR = new Map(FRASES.map(([k, t]) => [nor(t), k]));
  // las grabaciones que dicen un texto de la app, en orden
  function grabadas(t, hay = GRAB) {
    const T = POR.get(nor(String(t))); if (T && hay.has(T)) return [T];   // el texto entero en una toma
    const L = []; for (const f of String(t).split(/(?<=[.!?…])\s+/)) { const n = nor(f); if (!n) continue; if (/^hola\b.* soy brinco/.test(n)) { L.push('hola', 'soy'); continue; } let k = POR.get(n); if (!k) { const b = POR.get(n.replace(/, [^,]+$/, '')); if (b?.startsWith('b-')) k = b; }   // «¡Volviste, Alex!»: el nombre queda escrito
      if (!k) { const c = CASOS.find(([re]) => re.test(n)); if (c) k = typeof c[1] === 'function' ? c[1](n.match(c[0])) : c[1]; }
      if (!k && n.includes(':')) { const [a, b] = [n.slice(0, n.indexOf(':')), n.slice(n.indexOf(':') + 1).trim()].map(x => POR.get(x)); if (a && b) { L.push(a, b); continue; } }   // «Lo siguiente: mide tu primer salto»
      if (k) L.push(k); }
    return L.filter((k, i) => hay.has(k) && k !== L[i - 1]);
  }
  const ONDA = new Map();   // las ya bajadas, listas para sonar
  const baja = k => { if (!ONDA.has(k)) ONDA.set(k, fetch(`./voces/christian/${k}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = sndCtx(true).decodeAudioData(b, ok, no); p?.catch?.(no); })).then(b => { const d = b.getChannelData(0), n = Math.round(b.sampleRate / 50), E = []; let mx = 1e-3; for (let i = 0; i < d.length; i += n) { let s = 0; const f = Math.min(d.length, i + n); for (let j = i; j < f; j++) s += d[j] * d[j]; E.push(Math.sqrt(s / (f - i))); mx = Math.max(mx, E.at(-1)); } return { b, E: E.map(v => Math.min(1, v / mx)) }; }).catch(e => { ONDA.delete(k); throw e; })); return ONDA.get(k); };

  const prepara = t => grabadas(t).forEach(k => { if (!ONDA.has(k)) fetch(`./voces/christian/${k}.mp3`).catch(() => {}); });   // para que suene al instante cuando la toquen

  // ---------- hablar ----------
  let turno = 0, fallos = 0, suyo = false, fuente = null, u = null, espera = 0, ritmo = 1, oye = null, TI = null;
  const hayWeb = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined', TTS = () => typeof NATIVE !== 'undefined' && NATIVE && window.Capacitor?.Plugins?.TextToSpeech || null;
  const norma = v => String(v.lang || '').replace('_', '-').toLowerCase();
  // la mejor voz del teléfono para el idioma. Solo las que viven en el aparato: el texto lleva nombres y no debe salir de ahí
  function voz(l) { if (!hayWeb()) return null; const V = speechSynthesis.getVoices(); if (!V.length) return undefined;
    const P = PREF[l] ?? PREF.es, C = V.filter(v => v.localService !== false && norma(v).split('-')[0] === l).map(v => { const k = P.indexOf(norma(v)); return [(k < 0 ? P.length : k) + (RARAS.test(v.name) ? 20 : 0) - (/enhanced|premium|mejorada|natural/i.test(v.name) ? .5 : 0), v]; }).sort((a, b) => a[0] - b[0]); return C[0]?.[1] ?? null; }
  if (hayWeb()) { try { speechSynthesis.getVoices(); speechSynthesis.addEventListener?.('voiceschanged', () => speechSynthesis.getVoices()); } catch {} }
  const sinVoz = l => !TTS() && (!hayWeb() || voz(l) === null || MODO.falla === l);   // ¿habla con bips porque no hay otra?
  const suena = o => { const ac = typeof sndCtx === 'function' && sndCtx(true); if (!ac || !o) return null; const b = ac.createBuffer(1, o.onda.length, o.sr); b.getChannelData(0).set(o.onda); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = o.g ?? .8; s.connect(g).connect(SND.out); s.start(); return s; };

  // ¿se puede oír ya, sin que nadie haya tocado la pantalla? La voz del teléfono pide un toque (menos en la app de Android); lo grabado y los bips, que el audio arranque
  async function puede(modo, l) {
    if (modo === 'tel' && TTS()) return true; if (modo === 'tel' && !sinVoz(l)) return navigator.userActivation?.hasBeenActive !== false && (!!navigator.userActivation || SND.ac?.state === 'running');
    const ac = sndCtx(true); if (!ac) return false; if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(ok => setTimeout(ok, 400))]); return ac.state === 'running';
  }

  function calla() { turno++; clearTimeout(espera); try { fuente?.stop(); } catch {} fuente = null; if (suyo) { suyo = false; u = null; try { TTS() ? TTS().stop() : speechSynthesis.cancel(); } catch {} } }
  // o: { modo, lang, boca(f) recibe la función que da la apertura en cada cuadro (null al terminar), fin() }. Devuelve false si no va a sonar
  function di(texto, o) {
    const l = o.lang ?? 'es', M = MODO[o.modo] ?? MODO.tel, T0 = String(texto), T = limpia(texto, l); if (!T) return false;
    const otra = hayWeb() && speechSynthesis.speaking && !suyo; if (otra || !TTS() && o.modo !== 'bips' && !(o.modo === 'christian' && SND.ac?.state === 'running') && navigator.userActivation?.hasBeenActive === false) return false;   // antes del primer toque el navegador no deja; la voz de la clase, de la cámara o del GPS va primero
    const seguia = suyo; calla(); const yo = turno, vivo = () => yo === turno, acaba = () => { if (!vivo()) return; clearTimeout(espera); suyo = false; u = null; fuente = null; turno++; o.fin?.(); };
    const falla = () => { if (++fallos > 1) MODO.falla = l; };   // a la segunda ya no lo intenta más en esta visita
    const conBips = () => { const b = bips(T, l); if (!b) return acaba(); let s = null; try { s = suena(b); } catch {} if (!s) return acaba(); fuente = s; const ac = s.context, t0 = ac.currentTime + (ac.outputLatency || ac.baseLatency || 0); s.onended = acaba;
      const r0 = performance.now(); o.boca?.(() => { if (!vivo()) return null; const x = ac.currentTime - t0; if (x > b.P.t || performance.now() - r0 > b.P.t * 1e3 + 1500) return null; return boca(b.P, x); }); };
    // grabada: las frases van seguidas, con un respiro entre una y otra, y la boca se abre con el volumen real de cada instante
    if (o.modo === 'christian' && l === 'es') { const K = grabadas(T0); if (K.length) {
      const RES = .2; Promise.all(K.map(baja)).then(V => { if (!vivo()) return; const ac = sndCtx(true), g = ac.createGain(); g.gain.value = 1; g.connect(SND.out); let x = ac.currentTime + .03; const S = V.map(v => { const s = ac.createBufferSource(); s.buffer = v.b; s.connect(g); s.start(x); const q = { s, x, d: v.b.duration, E: v.E }; x += v.b.duration + RES; return q; });
        fuente = { stop: () => S.forEach(q => { try { q.s.stop(); } catch {} }) }; S.at(-1).s.onended = acaba; const lat = ac.outputLatency || ac.baseLatency || 0, fin = x + 1, r0 = performance.now(), dura = (x - ac.currentTime) * 1e3 + 1500;
        o.boca?.(() => { if (!vivo() || ac.currentTime > fin || performance.now() - r0 > dura) return null; const t = ac.currentTime - lat, q = S.find(q => t >= q.x && t < q.x + q.d); return q ? Math.min(.95, (q.E[Math.floor((t - q.x) * 50)] ?? 0) * 1.15) : 0; }); })
        .catch(() => { if (vivo()) { calla(); di(texto, { ...o, modo: 'tel' }); } });   // sin conexión y sin guardar todavía: la del teléfono
      return true; }
      if (GRAB.size) { calla(); return false; } }   // nada de eso está grabado: queda escrito
    if (o.modo === 'bips' || sinVoz(l)) { conBips(); return true; }
    // con la voz del teléfono no se conoce la onda: la boca sigue las sílabas al ritmo medido en la frase anterior y se corrige con cada palabra que avisa el sistema
    const P = silabas(T, l), k = () => M.rate / ritmo; let t0 = 0, corre = 0, avisos = 0;
    const arranca = () => { if (!vivo() || t0) return; t0 = performance.now(); fallos = 0; clearTimeout(espera); o.boca?.(() => { if (!vivo()) return null; const x = (performance.now() - t0) / 1e3 * k() + corre; if (x > P.t + 14) { return null; } return x > P.t ? .16 + .3 * Math.abs(Math.sin(x * 9)) : boca(P, x); }); };
    const palabra = i => { if (!t0) arranca(); const s = P.S.find(q => q.i >= i); if (s) { corre = s.x - (performance.now() - t0) / 1e3 * k(); avisos++; } };
    const termina = () => { if (vivo() && t0 && !avisos && P.t > 1) { const real = (performance.now() - t0) / 1e3, r = real / (P.t / M.rate); if (r > .5 && r < 2) ritmo = ritmo * .4 + r * .6; } acaba(); };
    suyo = true; const N = TTS();
    if (N) { const LG = { es: ['es-US', 'es-MX', 'es-ES'], pt: ['pt-BR', 'pt-PT'], en: ['en-US'] }[l] ?? ['es-US'], va = i => { if (!vivo()) return; N.speak({ text: T, lang: LG[i], rate: M.rate, pitch: M.pitch, queueStrategy: 0 }).then(termina, () => { if (!vivo()) return; t0 = 0; if (LG[i + 1]) va(i + 1); else { suyo = false; conBips(); } }); espera = setTimeout(arranca, 280); };
      oye = palabra; if (!TI) try { TI = N.addListener('onRangeStart', e => oye?.(e.start)); } catch {} va(0); return true; }
    const habla = () => { if (!vivo()) return; try { u = new SpeechSynthesisUtterance(T); const v = voz(l); if (v) { u.voice = v; u.lang = v.lang.replace('_', '-'); } else u.lang = { es: 'es-US', pt: 'pt-BR', en: 'en-US' }[l] ?? l; u.pitch = M.pitch; u.rate = M.rate;
        u.onstart = arranca; u.onboundary = e => vivo() && e.name !== 'sentence' && palabra(e.charIndex); u.onend = termina;
        u.onerror = e => { if (!vivo()) return; if (/not-allowed|interrupted|canceled/.test(e.error)) return acaba(); suyo = false; falla(); conBips(); };   // sin permiso todavía o cortada por otra: en silencio
        speechSynthesis.speak(u); } catch { suyo = false; return conBips(); }
      espera = setTimeout(() => { if (!vivo() || t0) return; try { speechSynthesis.cancel(); } catch {} suyo = false; falla(); conBips(); }, 4500); };   // hay teléfonos que dicen tener voz y nunca arrancan
    seguia ? setTimeout(habla, 90) : habla(); return true;
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) calla(); });
  return { di, puede, calla, sinVoz, voz, bips, FRASES, GRAB, grabadas, prepara, conVoz: () => GRAB.size > 0, silabas, boca, limpia, get habla() { return suyo || !!fuente; } };
})();
if (typeof module !== 'undefined') module.exports = BVOZ;
