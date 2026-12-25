// ---------- Hablar con Brinco: una conversación por voz ----------
// Se abre al tocarlo o al decir su nombre (oido.js). Escucha, piensa, contesta en voz alta y vuelve a escuchar, hasta que la persona se despide o cierra.
// Oír: el reconocimiento de voz del teléfono (en Chrome lo hace Google; en la app de Android, el plugin SpeechRecognition). Sin él, se escribe.
// Pensar: primero lo que la app ya sabe (chaLocal: hoy, plan, saltos, competición, recordatorios, trajes, ir a una pantalla y la guía del asistente).
// Lo demás lo contesta la IA (función «ia», modo 'charla') cuando esté encendida: CHA_IA. Mientras tanto lo dice claro y ofrece lo que sí sabe.
// Usa mascota.js (MAS, mL, masPend…), brinco-voz.js (BVOZ), asistente.js (asisBusca, asisBueno, asisIr) y utilidades de app.js. Se carga después de mascota.js.
const CHA_IA = false;   // se enciende cuando la clave de la IA esté puesta en el servidor y el modo 'charla' publicado
const CHA = { dlg: null, st: '', turno: 0, H: [], vac: 0, pide: null, voz: true, llamado: false };

// ---------- oír ----------
const OIDO = { r: null, n: 0,
  nat: () => typeof NATIVE !== 'undefined' && NATIVE && Capacitor.isPluginAvailable?.('SpeechRecognition') !== false && Capacitor.Plugins?.SpeechRecognition || null,
  web: () => window.SpeechRecognition || window.webkitSpeechRecognition || null,
  hay: () => !!(OIDO.nat() || !(typeof NATIVE !== 'undefined' && NATIVE) && OIDO.web()),
  lang: () => navigator.language?.toLowerCase().startsWith(LANG) ? navigator.language : { es: 'es-CO', en: 'en-US', pt: 'pt-BR' }[LANG] ?? 'es-CO',
  para() { OIDO.n++; const r = OIDO.r; OIDO.r = null; try { r?.abort?.(); } catch {} try { r?.stop?.(); } catch {} },
  // cb: parcial(texto), fin(texto) y falla('permiso' | 'nada' | 'red' | 'no'). Llama a fin o a falla una sola vez
  oye(cb) {
    OIDO.para(); const yo = OIDO.n, vivo = () => yo === OIDO.n; let t = '', ya = false, err = '';
    const acaba = () => { if (ya || !vivo()) return; ya = true; clearTimeout(tope); OIDO.para(); t.trim() ? cb.fin(t.trim()) : cb.falla(err || 'nada'); };
    const tope = setTimeout(acaba, 20000), N = OIDO.nat();
    if (N) { (async () => { try {
        if ((await N.checkPermissions()).speechRecognition !== 'granted' && (await N.requestPermissions()).speechRecognition !== 'granted') { err = 'permiso'; return acaba(); }
        if (!(await N.available()).available) { err = 'no'; return acaba(); } if (!vivo()) return;
        const L = [await N.addListener('partialResults', e => { if (vivo() && e.matches?.[0]) { t = e.matches[0]; cb.parcial(t); } }), await N.addListener('listeningState', e => { if (e.status === 'stopped') setTimeout(acaba, 250); })];
        OIDO.r = { stop: () => { L.forEach(l => l.remove?.()); N.stop().catch(() => {}); } };
        await N.start({ language: OIDO.lang(), maxResults: 1, partialResults: true, popup: false });
      } catch (e) { err = /permi/i.test(e?.message ?? '') ? 'permiso' : 'nada'; acaba(); } })(); return; }
    const R = OIDO.web(); if (!R) { err = 'no'; return void setTimeout(acaba); }
    const r = OIDO.r = new R(); r.lang = OIDO.lang(); r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = e => { if (!vivo()) return; const F = [...e.results], x = F.filter(z => z.isFinal && z[0].transcript.trim()); t = (x.length ? x.at(-1)[0].transcript.length >= x.map(z => z[0].transcript).join('').length / 2 ? x.at(-1)[0].transcript : x.map(z => z[0].transcript).join(' ') : F.map(z => z[0].transcript).join(' ')).trim(); cb.parcial(t); if (x.length) acaba(); };   // Chrome en Android repite lo ya dicho en cada resultado: vale el último
    r.onerror = e => { err = { 'not-allowed': 'permiso', 'service-not-allowed': 'permiso', 'audio-capture': 'permiso', network: 'red', 'language-not-supported': 'no' }[e.error] ?? 'nada'; };
    r.onend = acaba; try { r.start(); } catch { err = 'nada'; acaba(); }
  } };

// ---------- pensar ----------
const chaN = s => nrm(String(s).normalize('NFC')).replace(/[¿?¡!.,;:«»"“”…–-]/g, ' ').replace(/\s+/g, ' ').trim();
const chaSin = s => s.replace(/^(?:(?:oye|hola|hey|ey|ok|oi|hi|ola)\s+)?brinco\s*/i, '');   // «Brinco, ¿…?»
const chaCorta = (t, n = 2) => String(t).split(/(?<=[.!?…])\s+/).slice(0, n).join(' ');
const chaDia = d => new Date(dayKey(d) + 'T12:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
const CHA_NUM = { una: 1, un: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, uma: 1, duas: 2, tres_: 3, quatro: 4, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12 };
const CHA_DIAS = [/\bdomingos?\b|\bsundays?\b/, /\blunes\b|\bmondays?\b|\bsegundas?(?: feira)?\b/, /\bmartes\b|\btuesdays?\b|\btercas?(?: feira)?\b/, /\bmiercoles\b|\bwednesdays?\b|\bquartas?(?: feira)?\b/, /\bjueves\b|\bthursdays?\b|\bquintas?(?: feira)?\b/, /\bviernes\b|\bfridays?\b|\bsextas?(?: feira)?\b/, /\bsabados?\b|\bsaturdays?\b/];
// la hora como se dice: «8 de la noche», «8:30 de la mañana»
const chaHora = h => { const [a, m] = h.split(':').map(Number); return LANG === 'es' ? `${a % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${a < 1 ? 'de la noche' : a < 12 ? 'de la mañana' : a < 13 ? 'del mediodía' : a < 19 ? 'de la tarde' : 'de la noche'}` : new Date('2024-01-01T' + h).toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' }); }, chaUna = h => +h.slice(0, 2) % 12 === 1;
// «a las 8 de la noche», «at 8 pm», «às 20h»: { h: 'HH:MM', corte: [desde, hasta] } o null. Sin decir mañana o noche, la próxima que tenga sentido
function chaLeeHora(s, ahora = new Date()) {
  const n = Object.keys(CHA_NUM).join('|'), m = new RegExp(`\\b(?:(?:a|para|como a) las?|at|as|a)\\s+(\\d{1,2}|${n})(?:\\s*[: ]\\s*(\\d{2})\\b|\\s+y\\s+(media|cuarto)|\\s*h(?:oras?|s)?\\b|\\s+(e meia))?(?:\\s*(?:(?:de|en|por|da|in the|no|na)\\s+(?:la\\s+|the\\s+)?)?(manana|madrugada|tarde|noche|noite|manha|morning|afternoon|evening|night|a ?m|p ?m)\\b)?`).exec(s);
  if (!m) return /\bal mediodia\b|\bat noon\b|\bao meio dia\b/.test(s) ? { h: '12:00', corte: [s.search(/\bal mediodia\b|\bat noon\b|\bao meio dia\b/), 99] } : null;
  let h = +m[1] || CHA_NUM[m[1]], min = m[2] ? +m[2] : m[3] === 'media' || m[4] ? 30 : m[3] ? 15 : 0; const f = m[5]?.replace(' ', ''); if (!(h >= 0 && h < 24) || min > 59) return null;
  if (f && /tarde|noche|noite|afternoon|evening|night|pm/.test(f)) { if (h < 12) h += 12; } else if (f) { if (h === 12) h = 0; }
  else if (h > 0 && h <= 12) { const y = ahora.getHours() * 60 + ahora.getMinutes(), C = [h % 12, h % 12 + 12].filter(x => x >= 5 && x < 23); h = C.find(x => x * 60 + min > y) ?? C[0] ?? h; }
  return { h: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`, corte: [m.index, m.index + m[0].length] };
}
function chaRecuerda(q) {
  const o = String(q).normalize('NFC').replace(/[¿?¡!.,;«»"-]/g, ' ').replace(/\s+/g, ' ').trim(), s = nrm(o), P = CHA.pide; let txt, ini;
  if (P) { txt = P.txt; }
  else { const m = /(?:recuerdame|acuerdame|recordarme|recordatorio(?: para| de)?|avisame|remind me|lembre me|me lembre|me lembra|lembra me)(?:(?: que| de que| de| to| that| about)(?=\s))?\s*/.exec(s); if (!m) return null; ini = m.index + m[0].length; }
  const H = chaLeeHora(s), todos = /todos los dias|cada dia|diario|every ?day|todos os dias|todo dia/.test(s), sem = /entre semana|lunes a viernes|weekdays|dias uteis/.test(s), D = CHA_DIAS.map((re, i) => re.test(s) ? i : -1).filter(i => i >= 0), man = /\bmanana\b(?! *$)|\btomorrow\b|\bamanha\b/.test(s.replace(/de la manana|da manha|in the morning/g, '')) || /(^|[^a] )manana$/.test(s) && !/de la manana$/.test(s);
  if (!P) {   // lo que hay que recordar: lo dicho, sin la hora ni los días
    let a = [...o]; const quita = (i, j) => { for (let k = i; k < j && k < a.length; k++) a[k] = '\u0000'; }; quita(0, ini); if (H) quita(H.corte[0], H.corte[1]);
    for (const re of [/\b(?:todos los dias|cada dia|a diario|every ?day|todos os dias|todo dia|entre semana|de lunes a viernes|on weekdays|hoy|today|hoje|tomorrow|amanha)\b/g, /\b(?:(?:todos )?(?:los|el|every|on|no|na|as|aos)\s+)?(?:lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|(?:segunda|terca|quarta|quinta|sexta)s?(?: feira)?)\b(?:\s+(?:y|and|e)\b(?=\s+(?:el\s+|los\s+)?(?:lunes|martes|mier|jueves|viernes|sab|dom|mon|tue|wed|thu|fri|sat|sun|seg|ter|qua|qui|sex)))?/g, ...(man ? [/(?<!la )\bmanana\b/g] : [])]) for (const m of s.matchAll(re)) quita(m.index, m.index + m[0].length);
    txt = a.join('').replace(/\u0000+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:que|de|to|y|a)\s+/i, '').replace(/\s+(?:a|el|los|para|y|on|at|e)$/i, '').slice(0, 80);
  }
  if (!txt) { CHA.pide = null; return { t: mL('¿Qué quieres que te recuerde? Dímelo con la hora.', 'What should I remind you of? Tell me the time too.', 'O que devo lembrar? Diga também a hora.'), p: 'piensa' }; }
  if (!H) { if (P?.veces) { CHA.pide = null; return { t: mL('No entendí la hora. Lo puedes poner en tus recordatorios.', 'I didn’t catch the time. You can set it in your reminders.', 'Não entendi a hora. Você pode colocar nos seus lembretes.'), b: [mL('Mis recordatorios', 'My reminders', 'Meus lembretes'), () => masAbre('rec')] }; }
    CHA.pide = { txt, veces: 1 }; return { t: mL('¿A qué hora?', 'What time?', 'A que horas?'), p: 'piensa' }; }
  CHA.pide = null; const own = MAS.rec.own.filter(x => !x.una || x.una >= dayKey(Date.now())); if (own.length >= 6) return { t: mL('Ya tienes seis recordatorios. Quita uno y lo pongo.', 'You already have six reminders. Remove one and I’ll add it.', 'Você já tem seis lembretes. Remova um e eu adiciono.'), b: [mL('Mis recordatorios', 'My reminders', 'Meus lembretes'), () => masAbre('rec')] };
  const T = txt[0].toUpperCase() + txt.slice(1), r = { id: uid(), t: T, h: H.h, on: true, d: todos ? [0, 1, 2, 3, 4, 5, 6] : sem ? [1, 2, 3, 4, 5] : D }; let cuando;
  if (r.d.length) cuando = todos ? mL('todos los días', 'every day', 'todos os dias') : sem ? mL('de lunes a viernes', 'on weekdays', 'de segunda a sexta') : mL('los ', 'every ', 'toda ') + D.map(d => masDiaN(d).replace(/(sábado|domingo)$/, '$1s')).join(mL(' y ', ' and ', ' e '));
  else { const x = new Date(), [h, m] = H.h.split(':').map(Number); if (man || h * 60 + m <= x.getHours() * 60 + x.getMinutes()) { x.setDate(x.getDate() + 1); cuando = mL('mañana', 'tomorrow', 'amanhã'); } else cuando = mL('hoy', 'today', 'hoje'); r.una = dayKey(x); r.d = [x.getDay()]; }
  masRecGuarda({ own: [...own, r] }); const avisa = masNat.on() || !!pushCfg();
  return { t: mL(`Listo. Te recuerdo ${cuando} a ${chaUna(H.h) ? 'la' : 'las'} ${chaHora(H.h)}: ${T}.`, `Done. I’ll remind you ${cuando} at ${chaHora(H.h)}: ${T}.`, `Pronto. Lembro você ${cuando} às ${chaHora(H.h)}: ${T}.`) + (avisa ? '' : ' ' + mL('Para avisarte con la app cerrada, activa los avisos.', 'To reach you with the app closed, turn notifications on.', 'Para avisar com o app fechado, ative as notificações.')), p: 'aviso', b: avisa ? null : [mL('Activar avisos', 'Turn them on', 'Ativar avisos'), () => masAbre('rec')] };
}
const chaCmj = a => { const J = {}; db.jumps.filter(j => j.athlete === a.id && j.type === 'CMJ' && !(j.load > 0)).forEach(j => { const d = dayKey(j.date); J[d] = Math.max(J[d] ?? 0, j.h); }); return Object.keys(J).sort().map(d => [d, J[d]]); };
const CHA_PANT = [[/\bhoy\b|\binicio\b|\bhome\b|\btoday\b|\bhoje\b/, 'home', ['Hoy', 'Today', 'Hoje']], [/\bprogreso\b|\bprogress/, 'prog', ['Progreso', 'Progress', 'Progresso']], [/\bnutricion\b|\bcomidas?\b|\bnutri/, 'nutri', ['Nutrición', 'Nutrition', 'Nutrição']], [/\bequipo\b|\bteam\b|\bequipe\b/, 'cmp', ['Equipo', 'Team', 'Equipe']], [/\blesion/, 'lesion', ['Lesiones', 'Injuries', 'Lesões']], [/\bentrenador\b|\bcoach\b|\btreinador\b/, 'entreno', ['Entrenador', 'Coach', 'Treinador']], [/\bcomunidad\b|\bcommunity\b|\bcomunidade\b/, 'red', ['Comunidad', 'Community', 'Comunidade']]];

// lo que la app ya sabe contestar, sin internet. Devuelve { t, p: gesto, b: [botón, qué hace], ir: lo hace y cierra, cierra } o null
function chaLocal(q) {
  const s = chaSin(chaN(q)), es = re => re.test(s), a = athlete(), eq = masEnt(), mia = r => r.athlete === a?.id, td = dayKey(Date.now()), N = t => a && eq ? `${a.name}: ${t}` : t, cm = v => fx(v, 1, 'cm');
  if (!s) return { t: mL('Aquí estoy. Dime.', 'I’m right here. Go ahead.', 'Estou aqui. Diga.'), p: 'saluda' };
  // primero, que la persona esté bien
  if (es(/suicid|quitarme la vida|matarme|no quiero vivir|quiero morir|hacerme dano|cortarme|kill myself|want to die|hurt myself|me matar|quero morrer|me machucar de proposito/)) return { t: mL('Siento mucho que te sientas así. No tienes que pasarlo a solas. Habla ahora con alguien de confianza, y si estás en peligro llama a emergencias.', 'I’m so sorry you feel this way. You don’t have to go through it alone. Talk now to someone you trust, and if you’re in danger call emergency services.', 'Sinto muito que você se sinta assim. Você não precisa passar por isso a sós. Fale agora com alguém de confiança e, se estiver em perigo, ligue para a emergência.'), p: 'calma', serio: 1 };
  if (es(/dolor en el pecho|duele el pecho|no puedo respirar|falta el aire|me desmaye|me voy a desmayar|golpe en la cabeza|chest pain|can.?t breathe|fainted|hit my head|dor no peito|nao consigo respirar|desmaiei|bati a cabeca/)) return { t: mL('Para ahora mismo y avisa a alguien. Eso lo tiene que ver un médico ya. Si es fuerte o empeora, llama a emergencias.', 'Stop right now and tell someone. A doctor needs to see that at once. If it’s severe or getting worse, call emergency services.', 'Pare agora mesmo e avise alguém. Um médico precisa ver isso já. Se for forte ou piorar, ligue para a emergência.'), p: 'calma', serio: 1 };
  const rec = CHA.pide || es(/recuerdame|acuerdame|recordarme|recordatorio|avisame|remind me|lembre me|me lembr|lembra me/) ? /mis recordatorios|my reminders|meus lembretes|ver .*recordatorios/.test(s) ? { ir: () => masAbre('rec'), t: mL('Aquí están.', 'Here they are.', 'Aqui estão.') } : chaRecuerda(chaSin2(q)) : null; if (rec) return rec;
  if (es(/^(?:adios|chao|chau|hasta luego|hasta manana|nos vemos|eso es todo|nada mas|ya no mas|no gracias|no nada|bye|goodbye|see you|that s all|tchau|ate logo|e so isso)\b/)) return { t: mL('¡Nos vemos! Aquí estoy cuando quieras.', 'See you! I’m here whenever you like.', 'Até mais! Estou aqui quando quiser.'), p: 'saluda', cierra: 1 };
  if (es(/^(?:muchas )?gracias|^thank|^valeu|^(?:muito )?obrigad/)) return { t: mL('¡Para eso estoy! ¿Algo más?', 'That’s what I’m here for! Anything else?', 'É para isso que estou aqui! Mais alguma coisa?'), p: 'corazon' };
  if (es(/^(?:callate|silencio|para ya|basta|shut up|be quiet|cale a boca|silencio)\b/)) return { t: mL('Listo, me callo.', 'OK, I’ll be quiet.', 'Certo, fico quieto.'), p: 'guino', cierra: 1 };
  if (es(/^(?:repite|repitelo|otra vez|como dijiste|que dijiste|no te (?:oi|escuche)|repeat|say (?:it|that) again|repita|o que voce disse)/) && CHA.ult) return { ...CHA.ult, cierra: 0, ir: null };
  if (es(/como te llamas|quien eres|what.?s your name|who are you|quem e voce|qual (?:e )?o seu nome/)) return { t: mL('Soy Brinco, un robot con un resorte en vez de piernas. Vivo aquí, en Ímpetu, y te acompaño a entrenar.', 'I’m Brinco, a robot with a spring instead of legs. I live here in Ímpetu and keep you company while you train.', 'Sou o Brinco, um robô com uma mola no lugar das pernas. Moro aqui, no Ímpetu, e acompanho você nos treinos.'), p: 'presume' };
  if (es(/eres (?:una? )?(?:ia|robot|persona|humano|real|inteligencia)|are you (?:an? )?(?:ai|robot|human|real)|voce e (?:uma? )?(?:ia|robo|humano|real)/)) return { t: mL('Soy un programa, no una persona. Pero me gusta mucho charlar contigo.', 'I’m a program, not a person. But I do like chatting with you.', 'Sou um programa, não uma pessoa. Mas gosto muito de conversar com você.'), p: 'robot' };
  if (es(/que (?:puedes|sabes) hacer|en que (?:me )?(?:puedes )?ayud|para que sirves|what can you do|how can you help|o que voce (?:pode|sabe) fazer/)) return { t: mL('Te digo qué toca hoy, cómo van tus saltos, cuándo compites y cómo estás para entrenar. También te pongo recordatorios y te llevo a cualquier parte de la app.', 'I can tell you what’s on today, how your jumps are going, when you compete and how ready you are. I can also set reminders and take you anywhere in the app.', 'Digo o que há para hoje, como vão seus saltos, quando você compete e como está para treinar. Também crio lembretes e levo você a qualquer parte do app.'), p: 'feliz' };
  if (es(/como (?:estas|te va|andas|vas tu)|que tal|que mas|how are you|como voce esta|tudo bem/)) return { t: mL('¡Con mucha energía! Acabo de aceitar mi resorte. ¿Y tú?', 'Full of energy! I just oiled my spring. And you?', 'Com muita energia! Acabei de lubrificar minha mola. E você?'), p: 'baila' };
  if (es(/chiste|broma|hazme reir|algo gracioso|joke|make me laugh|piada/)) { const i = MAS_FR.findIndex(f => f[0].startsWith('Tengo resortes')), j = MAS_FR.findIndex(f => f[0].startsWith('Hoy amanecí')), f = masSaca(CHA.bro ??= MAS_FR.slice(i, j + 1)); return { t: mL(...f), p: f[3] }; }
  if (es(/consejo|motivame|animame|dame animo|motivacion|algun tip|\btip\b|advice|motivate|cheer me|conselho|dica|me anime/)) { const i = MAS_FR.findIndex(f => f[0].startsWith('Tengo resortes')), f = masSaca(CHA.con ??= MAS_FR.slice(3, i).filter(f => !/^¡Otra/.test(f[0]))); return { t: mL(...f), p: f[3] }; }
  if (es(/te quiero|te amo|eres (?:el mejor|genial|lindo|chevere)|i love you|you re (?:great|the best|cute)|eu te amo|voce e (?:demais|o melhor)/)) return { t: mL('¡Se me calentó el circuito! Yo también te aprecio.', 'My circuits just got warm! I like you too.', 'Meu circuito esquentou! Eu também gosto de você.'), p: 'corazon' };
  if (es(/que hora es|la hora\b|what time is it|que horas sao/)) return { t: mL(`${chaUna(new Date().toTimeString()) ? 'Es la' : 'Son las'} ${chaHora(new Date().toTimeString().slice(0, 5))}.`, `It’s ${chaHora(new Date().toTimeString().slice(0, 5))}.`, `São ${chaHora(new Date().toTimeString().slice(0, 5))}.`) };
  if (es(/que (?:dia|fecha) es|a que estamos|what day is|what.?s the date|que dia e hoje/)) return { t: mL(`Hoy es ${chaDia(Date.now())}.`, `Today is ${chaDia(Date.now())}.`, `Hoje é ${chaDia(Date.now())}.`) };
  // su cuerpo: trajes y movimientos
  if (es(/ponte|vistete|traje|disfra|wear|put on|outfit|vista|roupa|fantasia/)) { const k = Object.keys(BRINCO.trajes).find(k => BRINCO.trajes[k].n.some(n => chaN(n).split(' ').some(w => w.length > 3 && !/^(?:traje|para|outfit|roupa|with)$/.test(w) && s.includes(w)))); if (k) { masGuarda({ traje: BRINCO.viste(k) }); return { t: mL(...BRINCO.trajes[k].d), p: BRINCO.trajes[k].g }; } if (es(/quitate|sin traje|take .*off|tire a roupa/)) { masGuarda({ traje: BRINCO.viste('') }); return { t: mL(...MAS_SINT), p: 'giro' }; } return { t: mL('Mira mi armario y elige.', 'Take a look at my wardrobe and pick one.', 'Olhe meu armário e escolha.'), ir: () => masAbre('arm') }; }
  { const m = es(/^(?:haz|hazme|has|puedes|baila|salta|corre|boxea|da |do |dance|jump|faz|faca|dance|pule|muestra)/) && (es(/baila|bailar|dance|danc/) ? 'robot' : BRINCO.MUEVE.find(([k, ...n]) => s.includes(k) || n.some(x => chaN(x).split(' ').some(w => w.length > 4 && s.includes(w))))?.[0] || es(/^salta|^jump|^pule/) && 'salto'); if (m) return { t: mL('¡Mira esto!', 'Watch this!', 'Olhe só!'), p: m }; }
  // cómo se siente
  if (es(/me duele|tengo (?:un )?dolor|me lastime|me lesione|it hurts|my .* hurts|i m injured|i got hurt|doi|me machuquei|me lesionei/)) return { t: mL('Siento que te duela. Deja quieta esa zona por hoy y anótalo en Lesiones. Si no puedes apoyar, se hincha o empeora, que te vea un profesional.', 'Sorry it hurts. Rest that area today and log it under Injuries. If you can’t put weight on it, it swells or gets worse, have a professional look at it.', 'Sinto que esteja doendo. Descanse essa área hoje e anote em Lesões. Se não conseguir apoiar, inchar ou piorar, procure um profissional.'), p: 'calma', b: [mL('Abrir Lesiones', 'Open Injuries', 'Abrir Lesões'), () => vIr('lesion')] };
  if (es(/(?:estoy|me siento|i m|i feel|estou|me sinto) (?:muy |so |very |muito )?(?:triste|mal|sol[oa]|deprimid|ansios|nervios|estresad|sad|lonely|anxious|nervous|stressed|sozinh|nervos)/)) return { t: mL('Gracias por contármelo. Hablarlo con alguien de confianza ayuda mucho. Y si quieres, hacemos unas respiraciones en la parte de psicología.', 'Thanks for telling me. Talking to someone you trust helps a lot. And if you like, we can do some breathing in the psychology section.', 'Obrigado por me contar. Falar com alguém de confiança ajuda muito. E se quiser, fazemos umas respirações na parte de psicologia.'), p: 'corazon', b: [mL('Abrir Psicología', 'Open Psychology', 'Abrir Psicologia'), () => vIr('psico')] };
  // sus datos
  if (a) {
    if (es(/entren\w* (?:fuerte|duro)|estoy list|puedo entrenar|como estoy (?:hoy|para)|como amaneci|semaforo|train hard|am i ready|readiness|treinar forte|estou pront/)) { const lv = readiness(a.id).lv, med = typeof salEstado === 'function' && salEstado(salUlt(a.id))[0] === 'med', les = db.injuries.some(x => mia(x) && injActive(x));
      if (med) return { t: N(mL('Antes de entrenar fuerte, consulta a un médico. Así lo dice tu cuestionario de salud.', 'See a doctor before training hard. That’s what your health questionnaire says.', 'Antes de treinar forte, consulte um médico. É o que diz seu questionário de saúde.')), p: 'calma' };
      return { t: N([mL('Hoy, suave. Tus datos piden una sesión ligera o descanso.', 'Take it easy today. Your data calls for a light session or rest.', 'Hoje, leve. Seus dados pedem uma sessão leve ou descanso.'), mL('Puedes entrenar, pero baja un poco el volumen o la intensidad.', 'You can train, but bring the volume or intensity down a bit.', 'Pode treinar, mas reduza um pouco o volume ou a intensidade.'), mL('Estás en verde. Entrena normal.', 'You’re in the green. Train as usual.', 'Você está no verde. Treine normalmente.'), mL('Todavía no tengo datos de hoy. Cuéntame cómo te sientes y te digo.', 'I don’t have today’s data yet. Tell me how you feel and I’ll let you know.', 'Ainda não tenho dados de hoje. Conte como você está e eu digo.')][lv]) + (les && lv > 0 ? ' ' + mL('Y cuida la zona de tu lesión.', 'And look after your injured area.', 'E cuide da área lesionada.') : ''), p: ['calma', 'piensa', 'fuerza', 'saluda'][lv], b: lv === 3 ? [mL('Responder', 'Answer', 'Responder'), VACIO_ACC.bienestar] : null }; }
    if (es(/(?:cuando|cual|que dia).*(?:partido|compet|juego|carrera|torneo|campeonato)|proxim\w (?:partido|compet|juego|carrera|torneo)|next (?:game|match|competition|race)|when .*(?:compete|play|game|match|race)|proxim\w (?:jogo|corrida|prova)|quando .*(?:jogo|compito)/)) { const c = masCompe(eq ? new Set(crew().map(x => x.id)) : new Set([a.id])); if (!c) return { t: mL('No tengo ninguna competición anotada. Si me la pones en el calendario, te aviso la víspera.', 'I don’t have any competition on the calendar. Add it and I’ll remind you the day before.', 'Não tenho nenhuma competição anotada. Se você colocar no calendário, aviso na véspera.'), p: 'piensa' };
      const n = masDias(c.date); return { t: `${c.name || mL('Tu competición', 'Your competition', 'Sua competição')} ${n < 2 ? mL(`es ${masEnDias(n)}`, `is ${masEnDias(n)}`, `é ${masEnDias(n)}`) : mL(`es el ${chaDia(c.date)}, ${masEnDias(n)}`, `is on ${chaDia(c.date)}, ${masEnDias(n)}`, `é ${chaDia(c.date)}, ${masEnDias(n)}`)}.`, p: 'trofeo', b: n < 3 ? [mL('Preparar la maleta', 'Pack the bag', 'Preparar a mala'), masBolsa] : null }; }
    if (es(/(?:mi|cuanto|cual|mejor|ultimo|record|marca|como (?:va|voy|van)|my|best|last|how high|how .*(?:doing|going)|meu|melhor|quanto|como (?:vou|estao)).*(?:salt|cmj|jump|brinc)|^como voy|^(?:mi )?progreso$|mejorado|improv|melhor(?:ei|ado)/)) { const J = chaCmj(a); if (!J.length) return { t: N(mL('Todavía no has medido ningún salto. Son dos minutos con la cámara. ¿Vamos?', 'You haven’t measured a jump yet. It takes two minutes with the camera. Shall we?', 'Você ainda não mediu nenhum salto. São dois minutos com a câmera. Vamos?')), p: 'salto', b: [mL('Medir un salto', 'Measure a jump', 'Medir um salto'), VACIO_ACC.cmj] };
      const u = J.at(-1), mx = J.reduce((x, y) => y[1] > x[1] ? y : x), an = J.slice(0, -1).slice(-5), m = an.length ? an.reduce((x, y) => x + y[1], 0) / an.length : null, d = m == null ? 0 : u[1] - m;
      return { t: N(u === mx && J.length > 1 ? mL(`Tu último salto fue de ${cm(u[1])}, y es tu mejor marca.`, `Your last jump was ${cm(u[1])}, and it’s your best.`, `Seu último salto foi de ${cm(u[1])}, e é sua melhor marca.`) : J.length === 1 ? mL(`Tienes un salto medido, de ${cm(u[1])}. Con el siguiente ya podemos comparar.`, `You have one jump measured, ${cm(u[1])}. With the next one we can compare.`, `Você tem um salto medido, de ${cm(u[1])}. Com o próximo já podemos comparar.`) : mL(`Tu último salto fue de ${cm(u[1])}. Tu mejor marca es ${cm(mx[1])}.`, `Your last jump was ${cm(u[1])}. Your best is ${cm(mx[1])}.`, `Seu último salto foi de ${cm(u[1])}. Sua melhor marca é ${cm(mx[1])}.`)) + (an.length > 1 && Math.abs(d) >= .5 ? ' ' + (d > 0 ? mL(`Vas ${cm(d)} por encima de lo tuyo. ¡Bien!`, `That’s ${cm(d)} above your usual. Nice!`, `Está ${cm(d)} acima do seu normal. Boa!`) : mL(`Está ${cm(-d)} por debajo de lo habitual. Un día flojo no borra un mes bueno.`, `That’s ${cm(-d)} below your usual. One slow day doesn’t erase a good month.`, `Está ${cm(-d)} abaixo do habitual. Um dia fraco não apaga um mês bom.`)) : ''), p: d >= 0 ? 'salto' : 'corazon', b: [mL('Ver mi progreso', 'See my progress', 'Ver meu progresso'), () => vIr('prog')] }; }
    if (es(/(?:toca|hay|tengo|hago|entren\w*|sesion|plan|what|training|tem|tenho|treino).*(?:\bmanana\b|tomorrow|amanha)|^(?:y )?manana$/) && !es(/de la manana/)) { const x = new Date(); x.setDate(x.getDate() + 1); const k = dayKey(x), P = db.plans.find(p => p.id === planId(k, a.id)); return { t: N(!P ? mL('Mañana no hay nada en el plan.', 'There’s nothing on the plan for tomorrow.', 'Amanhã não há nada no plano.') : P.type === 'Descanso' ? mL('Mañana toca descanso.', 'Tomorrow is a rest day.', 'Amanhã é dia de descanso.') : mL(`Mañana toca ${masSesion(P)}.`, `Tomorrow: ${masSesion(P)}.`, `Amanhã: ${masSesion(P)}.`)), p: P?.type === 'Descanso' ? 'duerme' : 'fuerza', b: [mL('Ver el plan', 'See the plan', 'Ver o plano'), () => masEntreno('plan')] }; }
    if (es(/que (?:me |nos )?(?:toca|hay|tengo|hago|hacemos)|(?:entreno|entrenamiento|sesion|plan|tarea)\w*(?: \w+)? (?:de |para )?hoy|para hoy|mi (?:sesion|entreno|plan)|what.?s (?:on |up )?(?:for )?today|what do i (?:have|do)|my (?:session|training|plan)|o que (?:tem|ha|faco|tenho)|treino de hoje|meu treino/)) { const P = masPend(), x = P[0]; return x ? { t: P.slice(0, 2).map(y => y[1].replace(/[.!?]?$/, '.')).join(' '), p: x[4], b: [x[2], x[3]] } : { t: mL('Hoy no tienes nada pendiente. ¿Medimos un salto o estiramos un rato?', 'Nothing’s pending today. Shall we measure a jump or stretch a little?', 'Hoje não há nada pendente. Vamos medir um salto ou alongar um pouco?'), p: 'feliz', b: [mL('Medir un salto', 'Measure a jump', 'Medir um salto'), VACIO_ACC.cmj] }; }
  }
  // ir a una pantalla
  if (es(/^(?:quiero |vamos a |puedes |let s |i want to |quero |vamos )?(?:medir|mide|measure|medir) (?:mi |un |el |my |a |meu |um )?(?:salto|jump)/)) return { t: mL('Vamos a medirlo.', 'Let’s measure it.', 'Vamos medir.'), p: 'salto', ir: VACIO_ACC.cmj };
  const ab = /^(?:por favor )?(?:abre|abrir|abreme|llevame|lleva|ve|vamos|muestrame|mostrar|ensename|quiero ver|open|take me|go|show me|abra|me leve|leve me|va|mostre)(?: me)?(?: a| al| to| para| en)?(?: la| el| las| los| mi| mis| the| my| a| o| as| os| meu| minha)?\s+(.+)$/.exec(s);
  if (ab) { const x = CHA_PANT.find(([re]) => re.test(ab[1])); if (x) return { t: mL(`Vamos a ${x[2][0]}.`, `Off to ${x[2][1]}.`, `Vamos para ${x[2][2]}.`), p: 'corre', ir: () => vIr(x[1]) }; const r = asisBusca(ab[1])[0]; if (r && r.s >= 2 && r.d.g.go[0]) return { t: mL(`Te llevo: ${aL(r.d.g.t)}.`, `Taking you there: ${aL(r.d.g.t)}.`, `Levo você: ${aL(r.d.g.t)}.`), p: 'corre', ir: () => asisIr(r.d.g.go[0][0]) }; }
  if (es(/^(?:hola|buenas|buenos dias|buenas (?:tardes|noches)|hi|hello|hey|oi|ola|bom dia|boa (?:tarde|noite))\b/)) return { t: `${mL('¡Hola', 'Hi', 'Oi')}${masNombre()}! ${mL('¿Qué quieres saber?', 'What would you like to know?', 'O que você quer saber?')}`, p: 'saluda' };
  if (es(/^(?:si|sip|claro|dale|ok|okay|vale|bueno|yes|yeah|sure|sim|certo)$/) && CHA.ult?.b) return { t: mL('¡Vamos!', 'Let’s go!', 'Vamos!'), p: 'feliz', ir: CHA.ult.b[1] };
  if (es(/^(?:no|nop|nada|nope|nao)$/)) return { t: mL('Listo. Aquí estoy si me necesitas.', 'OK. I’m here if you need me.', 'Certo. Estou aqui se precisar.'), p: 'guino', cierra: 1 };
  return null;
}
const chaSin2 = q => String(q).replace(/^(?:(?:oye|hola|hey|ey|ok|oi)[,\s]+)?brinco[,.!\s]*/i, '');
// la guía del asistente, dicha en corto
function chaGuia(q) {
  const r = asisBusca(chaSin2(q)), x = r[0]; if (!asisBueno(x)) return null; const g = x.d.g, L = (g.a[ASIS_L] ?? g.a[0]).map(l => l.replace(/^\d+\. /, ''));
  return { t: chaCorta(L.join(' '), 2), p: 'piensa', b: g.go[0] ? [aL(g.go[0][1]), () => asisIr(g.go[0][0])] : null, guia: 1, duda: x.s < 3.2 };
}
async function chaPiensa(q) {
  const l = chaLocal(q); if (l) return l; const g = chaGuia(q); if (g && !(CHA_IA && g.duda)) return g;
  if (CHA_IA && navigator.onLine) {
    if (!auth()) return g ?? { t: mL('Para hablar de cualquier tema, entra con tu cuenta.', 'To talk about anything, sign in to your account.', 'Para falar de qualquer assunto, entre com sua conta.'), b: [mL('Entrar', 'Sign in', 'Entrar'), () => asisIr('login')] };
    try { const guia = asisBusca(q).slice(0, 5).map(x => ({ id: x.d.g.id, t: x.d.g.t[0], a: x.d.g.a[0].join(' ') })), a = athlete(), datos = typeof icaDatos === 'function' && a && localStorage.getItem(ICA_OK) ? icaDatos(a) : null;
      const j = await ia({ mode: 'charla', q: q.slice(0, 300), prev: CHA.H.slice(-6), tope: typeof icaTope === 'function' && a ? icaTope(a) : 'moderado', ctx: { pantalla: mode, perfil: perf || '', datos, guia } }), d = j.ir && (ASIS_IDX ?? asisIndice()).find(x => x.g.id === j.ir)?.g;
      return { t: String(j.txt ?? '').trim(), p: BRINCO.MUEVE.some(m => m[0] === j.gesto) ? j.gesto : 'piensa', b: d?.go[0] ? [aL(d.t), () => asisIr(d.go[0][0])] : null, ia: 1 };
    } catch (e) { return g ?? { t: e.message, p: 'calma' }; }
  }
  return g ?? { t: mL('Eso todavía no me lo sé. Pregúntame qué te toca hoy, cómo van tus saltos o cuándo compites.', 'I don’t know that one yet. Ask me what’s on today, how your jumps are going or when you compete.', 'Isso eu ainda não sei. Pergunte o que há para hoje, como vão seus saltos ou quando você compete.'), p: 'piensa', nose: 1 };
}

// ---------- hablar ----------
// lo grabado suena con la voz de Christian; lo que lleva datos, con la del teléfono
function chaVoz(t, fin) {
  const yo = CHA.turno; let ya = false; const f = () => { if (!ya && yo === CHA.turno) { ya = true; fin(); } }, lee = () => setTimeout(f, masTarda(t) * 1000 + 900);
  if (!masVozOn()) return lee(); const n = String(t).split(/(?<=[.!?…])\s+/).filter(Boolean).length, todo = LANG === 'es' && MAS.cfg.voz === 'christian' && masGrab() && BVOZ.grabadas(t).length >= n;
  const ok = BVOZ.di(t, { modo: MAS.cfg.voz === 'bips' ? 'bips' : todo ? 'christian' : 'tel', lang: LANG, boca: g => BRINCO.de(chaYo())?.dice(g), fin: f }); if (!ok) lee(); else setTimeout(f, 4000 + String(t).length * 130);   // por si el teléfono nunca avisa que terminó
}
const chaYo = () => CHA.dlg.querySelector('.chaYo');
const CHA_ST = { oye: ['Te escucho…', 'Listening…', 'Estou ouvindo…'], piensa: ['Déjame pensar…', 'Let me think…', 'Deixe-me pensar…'], habla: ['Tócame para interrumpir', 'Tap me to interrupt', 'Toque em mim para interromper'], pausa: ['Tócame para hablar', 'Tap me to talk', 'Toque em mim para falar'], texto: ['Escríbeme aquí abajo', 'Type to me below', 'Escreva para mim aqui embaixo'] };
function chaEst(st) { CHA.st = st; const d = CHA.dlg; d.dataset.st = st; $('#chaEst').textContent = mL(...CHA_ST[st]); $('#chaMic').setAttribute('aria-pressed', st === 'oye'); }
function chaCrea() {
  if (CHA.dlg) return CHA.dlg; document.head.append(Object.assign(document.createElement('style'), { textContent: CHA_CSS }));
  const d = document.createElement('dialog'); d.id = 'chaDlg'; d.setAttribute('translate', 'no'); d.setAttribute('aria-label', mL(`Hablar con ${MAS_N}`, `Talk to ${MAS_N}`, `Falar com o ${MAS_N}`));
  d.innerHTML = `<div class="chaTop"><button type="button" id="chaMenu">${masIco('cal')}<span>${mL('Lo de hoy, trajes y ajustes', 'Today, outfits and settings', 'Hoje, roupas e ajustes')}</span></button><button type="button" id="chaX" aria-label="${mL('Terminar', 'End', 'Encerrar')}">${masIco('no')}</button></div>
    <div class="chaMed"><button type="button" class="chaYo" aria-label="${mL(`Hablar con ${MAS_N}`, `Talk to ${MAS_N}`, `Falar com o ${MAS_N}`)}"></button><p id="chaEst" role="status"></p></div>
    <div class="chaTxt"><p id="chaTu"></p><p id="chaEl" aria-live="polite"></p><div id="chaB"></div><div id="chaSug" class="asisChips"></div></div>
    <form id="chaF"><input type="text" id="chaQ" autocomplete="off" enterkeyhint="send" maxlength="300" placeholder="${mL('O escríbeme…', 'Or type…', 'Ou escreva…')}" aria-label="${mL('Escribir a', 'Write to', 'Escrever para')} ${MAS_N}"><button type="button" id="chaMic" aria-label="${mL('Hablar', 'Talk', 'Falar')}">${masIco('mic')}</button></form>`;
  document.body.append(d); CHA.dlg = d;
  $('#chaX').onclick = () => d.close(); $('#chaMenu').onclick = () => { d.close(); masAbre(); }; $('#chaMic').onclick = chaToca; d.querySelector('.chaYo').onclick = chaToca;
  $('#chaF').onsubmit = e => { e.preventDefault(); const q = $('#chaQ').value.trim(); if (!q) return; $('#chaQ').value = ''; CHA.voz = false; chaOyo(q); };
  $('#chaQ').onfocus = () => { if (CHA.st === 'oye') { CHA.turno++; OIDO.para(); chaEst('pausa'); } };
  d.addEventListener('close', () => { CHA.turno++; CHA.pide = null; OIDO.para(); masCalla(); d.dataset.st = ''; masPose(); masHabla(); if (typeof LLAMA === 'object') LLAMA.mira(); });
  return d;
}
const chaTurno = () => { CHA.turno++; masCalla(); OIDO.para(); return CHA.turno; };
function chaToca() { CHA.voz = true; CHA.vac = 0; if (CHA.st === 'oye') { chaTurno(); return chaEst('pausa'); } OIDO.hay() ? chaOye() : $('#chaQ').focus(); }
function chaOye() {
  const yo = chaTurno(), vivo = () => yo === CHA.turno && CHA.dlg.open; if (!OIDO.hay()) return chaEst('texto');
  chaEst('oye'); masGesto(chaYo(), 'saluda'); $('#chaTu').textContent = '';
  OIDO.oye({ parcial: t => { if (vivo()) $('#chaTu').textContent = t; }, fin: t => { if (vivo()) { CHA.vac = 0; CHA.voz = true; chaOyo(t); } },
    falla: c => { if (!vivo()) return;
      if (c === 'permiso') { chaEst('texto'); return chaPon(mL('No tengo permiso para usar el micrófono. Actívalo en los ajustes de tu teléfono para Ímpetu o tu navegador, o escríbeme aquí abajo.', 'I don’t have permission to use the microphone. Turn it on in your phone’s settings for Ímpetu or your browser, or type to me below.', 'Não tenho permissão para usar o microfone. Ative nas configurações do celular para o Ímpetu ou seu navegador, ou escreva aqui embaixo.')); }
      if (c === 'red') { chaEst('texto'); return chaPon(mL('Para oírte necesito internet. Mientras tanto, escríbeme.', 'I need internet to hear you. For now, type to me.', 'Preciso de internet para ouvir você. Por enquanto, escreva.')); }
      if (c === 'no') { chaEst('texto'); return chaPon(mL('Este navegador no me deja oírte. Ábreme en Chrome, o escríbeme aquí abajo.', 'This browser doesn’t let me hear you. Open me in Chrome, or type to me below.', 'Este navegador não me deixa ouvir você. Abra no Chrome, ou escreva aqui embaixo.')); }
      if (CHA.llamado && CHA.H.length + CHA.vac > 0 || ++CHA.vac > 1) { if (CHA.llamado) return CHA.dlg.close(); return chaEst('pausa'); } chaOye(); } });
}
const chaPon = t => { $('#chaEl').textContent = t; };
async function chaOyo(q) {
  const yo = chaTurno(), vivo = () => yo === CHA.turno && CHA.dlg.open; $('#chaTu').textContent = q; $('#chaEl').textContent = ''; $('#chaB').innerHTML = ''; $('#chaSug').innerHTML = ''; chaEst('piensa'); masGesto(chaYo(), 'piensa');
  let r; try { r = await chaPiensa(q); } catch { r = { t: mL('Se me cruzó un cable. ¿Me lo repites?', 'I got my wires crossed. Say that again?', 'Meus fios se cruzaram. Pode repetir?'), p: 'piensa' }; } if (!vivo()) return; chaDice(r, q);
}
function chaDice(r, q) {
  const yo = CHA.turno; if (q) CHA.H.push({ q, r: r.t }); if (CHA.H.length > 12) CHA.H.shift(); if (!r.ir) CHA.ult = r; chaPon(r.t); chaEst('habla'); masGesto(chaYo(), r.p || 'normal');
  const B = $('#chaB'); B.innerHTML = r.b ? `<button type="button" class="mark set">${esc(r.b[0])}</button>` : ''; if (r.b) B.firstChild.onclick = () => { CHA.dlg.close(); r.b[1](); }; if (r.nose) chaSug();
  chaVoz(r.t, () => { if (yo !== CHA.turno || !CHA.dlg.open) return; if (r.ir) { CHA.dlg.close(); return r.ir(); } if (r.cierra) return CHA.dlg.close(); CHA.voz && OIDO.hay() ? chaOye() : chaEst(OIDO.hay() ? 'pausa' : 'texto'); });
}
function chaSug() {
  const L = masEnt() ? [mL('¿Qué hay para hoy?', 'What’s on today?', 'O que há para hoje?'), mL('¿Cuándo es el próximo partido?', 'When is the next game?', 'Quando é o próximo jogo?'), mL('Recuérdame llevar los conos mañana a las 4', 'Remind me to bring the cones tomorrow at 4', 'Lembre-me de levar os cones amanhã às 16')] : [mL('¿Qué me toca hoy?', 'What’s on today?', 'O que tenho hoje?'), mL('¿Cómo van mis saltos?', 'How are my jumps going?', 'Como vão meus saltos?'), mL('Recuérdame estirar a las 8 de la noche', 'Remind me to stretch at 8 pm', 'Lembre-me de alongar às 20')];
  $('#chaSug').innerHTML = L.map(t => `<button type="button">${esc(t)}</button>`).join(''); $('#chaSug').querySelectorAll('button').forEach(b => b.onclick = () => chaOyo(b.textContent));
}
// llamado: lo despertaron diciendo su nombre
function chaAbre({ llamado = false } = {}) {
  if (!MAS.cfg.on) return; const d = chaCrea(), pri = !MAS.cfg.charla; $('#masGlobo')?.remove(); CHA.llamado = llamado; CHA.voz = true; CHA.vac = 0; CHA.H = []; CHA.ult = null; CHA.pide = null; if (typeof LLAMA === 'object') LLAMA.suelta();
  if (!d.open) d.showModal(); masGesto(chaYo(), 'saluda'); $('#chaTu').textContent = ''; $('#chaB').innerHTML = ''; chaSug(); d.querySelector('.chaYo').focus({ preventScroll: true });
  if (pri) { masGuarda({ charla: 1 }); return chaDice({ t: mL('Ahora puedes hablar conmigo. Pregúntame lo que quieras, te escucho.', 'You can talk to me now. Ask me anything, I’m listening.', 'Agora você pode falar comigo. Pergunte o que quiser, estou ouvindo.'), p: 'saluda' }); }
  chaPon(llamado ? mL('¿Sí? Dime.', 'Yes? Go ahead.', 'Sim? Diga.') : mL('¿Qué quieres saber?', 'What would you like to know?', 'O que você quer saber?')); chaOye();
}
const CHA_CSS = `#chaDlg { padding:0 !important; border:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; border-radius:0 !important; background:radial-gradient(90% 55% at 50% 34%, color-mix(in srgb, var(--acc) 17%, var(--bg)), var(--bg) 72%); color:var(--tx); overflow:hidden; }
#chaDlg[open] { display:flex; flex-direction:column; align-items:center; }
@media (min-width:700px) { #chaDlg { width:460px; height:min(760px, calc(100dvh - 40px)); margin:auto; border:1px solid var(--line); border-radius:28px !important; } }
.chaTop { width:100%; display:flex; justify-content:space-between; gap:10px; padding:calc(12px + env(safe-area-inset-top)) 14px 0; flex:none; } .chaTop button { min-height:44px; border-radius:22px; display:flex; align-items:center; gap:8px; font-weight:500; font-size:14px; } #chaX { width:44px; padding:0; justify-content:center; } .chaTop .ic { width:20px; height:20px; flex:none; }
.chaMed { flex:1 1 auto; min-height:170px; display:grid; place-items:center; align-content:center; gap:8px; position:relative; width:100%; }
.chaYo { width:min(58vw, 236px); height:min(56vw, 228px); max-height:36dvh; padding:0; background:none !important; border:0 !important; box-shadow:none !important; position:relative; -webkit-tap-highlight-color:transparent; } .chaYo .mas { width:100%; height:100%; display:block; overflow:visible; pointer-events:none; position:relative; }
.chaYo::before { content:''; position:absolute; left:50%; top:52%; width:88%; aspect-ratio:1; border-radius:50%; translate:-50% -50%; border:2px solid var(--acc); opacity:0; }
#chaEst { margin:0; font-size:15px; color:var(--acc); font-weight:500; min-height:1.4em; } #chaDlg:is([data-st=habla], [data-st=pausa], [data-st=texto]) #chaEst { color:var(--mut); font-weight:400; }
.chaTxt { width:100%; max-height:44dvh; overflow:auto; padding:0 22px; text-align:center; flex:none; } #chaTu { margin:0 0 8px; color:var(--mut); font-size:16px; line-height:1.35; min-height:1.35em; } #chaEl { margin:0; font-size:20px; line-height:1.36; font-weight:500; text-wrap:balance; } #chaB { min-height:0; margin:14px 0 0; } #chaSug { justify-content:center; margin:14px 0 0; } #chaB:empty, #chaSug:empty { margin:0; }
#chaF { width:100%; display:flex; gap:10px; align-items:center; padding:16px 16px calc(16px + env(safe-area-inset-bottom)); margin:0; flex:none; } #chaQ { flex:1; min-width:0; margin:0; border-radius:26px; min-height:52px; padding:0 18px; font-size:16px; } #chaMic { flex:none; width:56px; height:56px; min-height:0; padding:0; border-radius:50%; display:grid; place-items:center; } #chaMic .ic { width:24px; height:24px; } #chaMic[aria-pressed=true] { background:var(--acc); color:var(--onacc); border-color:var(--acc); }
@media (max-height:620px) { .chaYo { width:150px; height:145px; } #chaEl { font-size:18px; } }
@media (prefers-reduced-motion:no-preference) { #chaDlg[data-st=oye] .chaYo::before { animation:chaOnda 1.7s ease-out infinite; } #chaDlg[data-st=piensa] #chaEst { animation:chaLat 1.1s ease-in-out infinite alternate; } #chaDlg[open] { animation:chaEntra .22s ease-out; } }
@media (prefers-reduced-motion:reduce) { #chaDlg[data-st=oye] .chaYo::before { opacity:.5; } }
@keyframes chaOnda { from { transform:scale(.72); opacity:.7; } to { transform:scale(1.28); opacity:0; } } @keyframes chaLat { from { opacity:.45; } } @keyframes chaEntra { from { opacity:0; translate:0 18px; } }`;
