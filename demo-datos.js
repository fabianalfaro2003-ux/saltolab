// SOLO VISTA PREVIA (rama voz-fotos-entrenador-demo): una atleta inventada y un Entrenador con IA SIMULADO, para ver cómo se le habla y se le envían fotos.
// Nunca publicar. Nada sale de esta página: no hay cuenta, la foto no se envía a ninguna parte y las respuestas son de ejemplo, escritas a mano.
// ?caso=menor (16 años: pide el visto bueno de la familia) · ?lang=es|en|pt
(() => {
  const q = new URLSearchParams(location.search), menor = q.get('caso') === 'menor', lang = ['en', 'pt'].includes(q.get('lang')) ? q.get('lang') : 'es', k = 'demovoz-3-' + (menor ? 'm' : 'a') + lang;
  const f0 = window.fetch.bind(window);
  window.fetch = (u, o) => /supabase\.co/.test(String(u?.url ?? u)) ? Promise.reject(new TypeError('Vista previa sin nube')) : f0(u, o);
  if (localStorage.saltolab_demo !== k) {
    Object.keys(localStorage).filter(x => x.startsWith('saltolab')).forEach(x => localStorage.removeItem(x));
    const u = Date.now(), d = (n, h = 9) => { const x = new Date(u - n * 864e5); x.setHours(h, 0, 0, 0); return new Date(Math.min(+x, u - 6e5)).toISOString(); };
    const A = [{ id: 'a0', name: 'Ana (ejemplo)', age: menor ? 16 : 24, sex: 'F', kg: 60, cm: 168, sport: 'voleibol', u }];
    const J = [27, 23, 19, 15, 11, 7, 4, 0].map((n, i) => ({ id: 'j' + i, u, athlete: 'a0', date: d(n, 8), type: 'CMJ', h: 34 + [.4, -.3, .2, -.5, .6, -.2, .3, .1][i], fps: 240 }));
    const S = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].map((n, i) => ({ id: 's' + i, u, athlete: 'a0', date: d(n, 17), min: 70, rpe: 6, load: 420, type: ['Técnica', 'Fuerza', 'Resistencia'][i % 3] }));
    const W = [0, 1, 2, 3, 4, 5].map(n => ({ id: 'w' + n, u, athlete: 'a0', date: d(n, 7), sleep: 4, fatigue: 4, soreness: 4, stress: 4, mood: 4, hrs: 7.5, score: 20 }));
    const L = { saltolab: { athletes: A, groups: [], jumps: J, sprints: [], sessions: S, tests: [{ id: 'pq', u, athlete: 'a0', date: d(5), test: 'parq', ok: true }], wellness: W, plans: [], routines: [], rms: [], events: [], injuries: [], deleted: [], team: null },
      saltolab_perfil: 'atleta', saltolab_self: 'a0', saltolab_obj: { goals: ['sport'], sport: 'voleibol', focus: {}, done: 1 }, saltolab_noacc: '1', saltolab_ctaNo: String(u), saltolab_simple2: '1', saltolab_tourI: '1', saltolab_unid: 'm',
      saltolab_parq: { a0: { ok: 1, n: 0, med: 0, t: u, r: [0, 0, 0, 0, 0, 0, 0, 0] } }, saltolab_masc: { on: false }, saltolab_priv: { v: '2026-12-29a', t: 1 }, saltolab_lang: lang, saltolab_demo: k };
    for (const x in L) localStorage[x] = typeof L[x] === 'string' ? L[x] : JSON.stringify(L[x]);
  }
  const E = { es: ['Respuesta de ejemplo de la vista previa: aquí no contesta la IA.', 'Ejemplo: aquí la IA dirá en una frase lo que ve en tu foto. En la vista previa la foto no se envía a ninguna parte.'],
    en: ['Sample answer from the preview: the AI is not answering here.', 'Sample: here the AI will say in one sentence what it sees in your photo. In the preview the photo is not sent anywhere.'],
    pt: ['Resposta de exemplo da prévia: aqui a IA não responde.', 'Exemplo: aqui a IA dirá em uma frase o que vê na sua foto. Na prévia a foto não é enviada a lugar nenhum.'] }[lang];
  const R = { es: { mod: 'Hoy te conviene una sesión moderada: dormiste bien toda la semana, pero la carga de los últimos días viene alta.', pq: ['Dormiste 7,5 horas y tu bienestar de hoy es 20 de 25: llegas descansada.', 'Llevas 6 sesiones en 12 días: conviene no apretar hoy.'], hz: ['Calienta 10 minutos y haz la sesión al 5 o 6 de 10 de esfuerzo.', 'Mide un salto CMJ antes de empezar y compáralo con el de la semana.'], pr: '¿Qué vas a cuidar hoy en el calentamiento?',
      salto: 'Tu salto está estable: 34,1 cm hoy, muy cerca de tu media del mes.', foto: 'En una foto como esta, la IA comentará lo que le preguntes: la postura, el ejercicio o lo que esté escrito.', hzF: ['Si es un gesto técnico, grábalo también en vídeo: una foto es solo un instante.'], les: 'Con una zona hinchada o que duele, hoy toca descanso y que la revise un profesional.' },
    en: { mod: 'A moderate session suits you today: you slept well all week, but the load of the last few days is high.', pq: ['You slept 7.5 hours and your wellness today is 20 out of 25: you arrive rested.', 'You have done 6 sessions in 12 days: better not to push today.'], hz: ['Warm up for 10 minutes and train at 5 or 6 out of 10 effort.', 'Measure a CMJ jump before you start and compare it with this week’s.'], pr: 'What will you look after in today’s warm-up?',
      salto: 'Your jump is stable: 34.1 cm today, very close to your average for the month.', foto: 'With a photo like this, the AI will comment on what you ask: the posture, the exercise or what is written.', hzF: ['If it is a technical movement, record it on video too: a photo is only an instant.'], les: 'With a swollen or painful area, today is a rest day and a professional should check it.' },
    pt: { mod: 'Hoje convém uma sessão moderada: você dormiu bem a semana toda, mas a carga dos últimos dias está alta.', pq: ['Você dormiu 7,5 horas e seu bem-estar de hoje é 20 de 25: chega descansada.', 'São 6 sessões em 12 dias: melhor não apertar hoje.'], hz: ['Aqueça por 10 minutos e faça a sessão a 5 ou 6 de 10 de esforço.', 'Meça um salto CMJ antes de começar e compare com o da semana.'], pr: 'O que você vai cuidar hoje no aquecimento?',
      salto: 'Seu salto está estável: 34,1 cm hoje, bem perto da sua média do mês.', foto: 'Com uma foto como esta, a IA comentará o que você perguntar: a postura, o exercício ou o que estiver escrito.', hzF: ['Se for um gesto técnico, grave também em vídeo: uma foto é só um instante.'], les: 'Com uma região inchada ou dolorida, hoje é dia de descanso e de um profissional avaliar.' } }[lang];
  const PASO = { es: 'Parar de entrenar hasta que lo vea un médico o un fisioterapeuta.', en: 'Stop training until a doctor or physiotherapist has seen it.', pt: 'Parar de treinar até que um médico ou fisioterapeuta veja.' }[lang];
  const FRASES = { es: ['¿Entreno fuerte hoy?', '¿Cómo va mi salto?', '¿Estoy descansando bien?'], en: ['Should I train hard today?', 'How is my jump going?', 'Am I resting well?'], pt: ['Treino forte hoje?', 'Como vai meu salto?', 'Estou descansando bem?'] }[lang];
  const AVISO = { es: 'Vista previa: aquí no pude usar el micrófono, así que simulo lo que dirías. Publicado, oye tu voz.', en: 'Preview: I could not use the microphone here, so I simulate what you would say. Once published, it hears your voice.', pt: 'Prévia: não consegui usar o microfone aqui, então simulo o que você diria. Publicado, ele ouve sua voz.' }[lang];
  let left = 20, n = 0;
  addEventListener('load', () => { const t = setInterval(() => {
    if (typeof MODS === 'undefined' || !MODS.listo || typeof icaAbre !== 'function' || typeof OIDO !== 'object' || document.querySelector('#intro, #splash')) return; clearInterval(t);
    const abierto = () => !!document.querySelector('#icaDlg[open]');
    window.auth = () => abierto() ? { at: 'vista-previa', exp: Date.now() + 9e8 } : null;   // «con cuenta» solo dentro de la ventana del entrenador
    window.ia = async b => { await new Promise(ok => setTimeout(ok, 1500)); left--; const p = b.q || '', tope = ['descanso', 'suave', 'moderado', 'fuerte'].indexOf(b.tope), niv = ['descanso', 'suave', 'moderado', 'moderado'][tope] ?? 'no_aplica';
      const res = { nivel: niv, respuesta: R.mod, porque: R.pq, hacer: R.hz, falta: E[0], pregunta: R.pr };
      if (/salto|jump/i.test(p)) Object.assign(res, { nivel: 'no_aplica', respuesta: R.salto, porque: R.pq.slice(0, 1), hacer: R.hz.slice(1), pregunta: '' });
      if (b.img == null) return { res, left };
      Object.assign(res, { ve: E[1], lesion: 'no', nivel: 'no_aplica', respuesta: R.foto, porque: [], hacer: R.hzF, pregunta: '' });
      if (/tobillo|rodilla|golpe|hinch|duele|dolor|lesi|ankle|knee|hurt|pain|swol|tornozelo|joelho|dor|incha/i.test(p)) Object.assign(res, { lesion: 'pronto', nivel: 'descanso', respuesta: R.les, hacer: [PASO] });
      return { res, left, foto: true }; };
    // el micrófono: primero el de verdad; si esta página no lo deja usar, se simula la frase para poder ver la conversación
    const oye = OIDO.oye, hay = OIDO.hay; OIDO.hay = () => abierto() || hay();
    const simula = cb => { const yo = OIDO.n, f = FRASES[n++]; if (!f) { n = 0; return void setTimeout(() => yo === OIDO.n && cb.falla('nada'), 900); }
      if (!simula.dicho && typeof icaPon === 'function') { simula.dicho = 1; const c = icaPon('<p class="mut" style="margin:0" translate="no"></p>'); c.firstChild.textContent = AVISO; }
      setTimeout(() => { if (yo !== OIDO.n) return; cb.parcial(f); setTimeout(() => yo === OIDO.n && cb.fin(f), 600); }, 1100); };
    // si el micrófono de verdad no da señales en 6 segundos (pasa en algunas vistas previas), también se simula
    OIDO.oye = cb => { if (!abierto()) return oye(cb); if (!hay()) return simula(cb); let algo = false; const tm = setTimeout(() => { if (algo) return; algo = true; OIDO.para(); simula(cb); }, 6000), ya = () => { const a = algo; algo = true; clearTimeout(tm); return a; };
      oye({ parcial: t => { algo = true; clearTimeout(tm); cb.parcial(t); }, fin: t => { clearTimeout(tm); algo = true; cb.fin(t); }, falla: c => { if (ya()) return; c === 'nada' ? cb.falla(c) : simula(cb); } }); };
    icaAbre();
  }, 200); });
})();
