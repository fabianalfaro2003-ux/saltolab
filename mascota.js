// ---------- Brinco, la mascota de Ímpetu: acompaña, guía y recuerda ----------
// Es un robot con un resorte en vez de piernas; las tres barras de su cabeza son el logo. Su dibujo y sus gestos están en brinco.js.
// Usa utilidades de app.js ($, $$, esc, fx, uid, db, athlete, selfId, crew, perf, esCoach, mode, vIr, VACIO_ACC, TOOLS, TOOL_D, toolOpen, dayKey, planId,
// readiness, athAlerts, injActive, pushCfg, pushTexts, pushSave, showPush, rpc, REM, WEEK, NATIVE, T, LANG, sonido, avisoIr), de salud.js, de
// recorrido.js (rcManual) y de asistente.js (asisAbre). Se carga después de Hoy (MODS), así que no frena el arranque.
// Con la app abierta: da la bienvenida cada vez que se entra y pregunta en qué ayuda, dice qué hay para hoy, celebra lo que se guarda y lleva a cada pantalla.
// Con la app cerrada: sus recordatorios salen como notificación. Los calcula este archivo (masRecs) y los entrega el servidor
// (sl_rec_set, avisos web) o, en la app de Android, el propio teléfono (plugin LocalNotifications, sin Firebase).
// Nunca regaña ni cuenta los días que faltaste: la usan menores. Se puede esconder o callar (saltolab_masc).
// Los textos van en [español, inglés, portugués]. El nombre está solo aquí, en sw.js y en supabase/mascota.sql.

const MAS_N = 'Brinco';
const mL = (...a) => a[{ es: 0, en: 1, pt: 2 }[LANG] ?? 0] ?? a[0];
const masLee = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return { ...d }; } };
// on: se ve · habla: dice cosas por su cuenta · voz: christian, tel, bips o no · bien: da la bienvenida al entrar · bienV: y en voz alta, sin tocarlo · sola: en voz alta también lo demás que dice por su cuenta · traje: el que lleva puesto (vacío, ninguno) · hola: último día que saludó · turno: cuál saludo toca · n: globos de hoy
const MAS = Object.assign({ v: 'hoy', cola: [], t: null, cnt: null, vistos: new Set(), hechas: 0 }, { cfg: masLee('saltolab_masc', { on: true, habla: true, voz: 'christian', sola: false, bienV: true }) });
MAS.cfg.bien ??= MAS.cfg.habla;   // a quien ya lo tenía callado no le aparece la bienvenida
BRINCO.viste(MAS.cfg.traje);
const masGuarda = o => { Object.assign(MAS.cfg, o); localStorage.setItem('saltolab_masc', JSON.stringify(MAS.cfg)); masSu.manda(); };
const masCalma = () => BRINCO.calma();

// ---------- el dibujo está en brinco.js: un robot con cara de luces y un resorte en vez de piernas ----------
// gestos: normal, saluda, feliz, salto, piensa, calma, duerme, aviso, fuerza; y los sueltos guino, corazon, toque, llega y los de BRINCO.MUEVE. Sus trajes, en brinco-trajes.js
const masSvg = (p, cls) => BRINCO.svg(p, cls);

// ---------- lo que hay para hoy, con los datos de la app ----------
const masEnt = () => localStorage.getItem('saltolab_perfil') === 'coach' || !perf && esCoach();
const masTool = t => { const x = TOOLS.find(y => y.t.startsWith(t)); if (!x) return; if (mode !== 'tools') { const was = mode; setMode('tools'); tabHist.push(was); } toolOpen(x); };
const masEntreno = v => { if (typeof ENT !== 'object') return; ENT.v = v; ENT.msg = ''; if (mode === 'entreno') entShow(); else vIr('entreno'); };
const masDias = d => Math.round((Date.parse(dayKey(d) + 'T12:00') - Date.parse(dayKey(Date.now()) + 'T12:00')) / 864e5);
const masEnDias = n => n === 0 ? mL('hoy', 'today', 'hoje') : n === 1 ? mL('mañana', 'tomorrow', 'amanhã') : mL(`en ${n} días`, `in ${n} days`, `em ${n} dias`);
const masSesion = p => T(p.type) + (p.min ? `, ${p.min} min` : '');
const masCompe = ids => db.events.filter(e => e.type === 'Competición' && !e.mt?.fin && masDias(e.date) >= 0 && db.athletes.some(a => ids.has(a.id) && evToca(e, a))).sort((x, y) => x.date < y.date ? -1 : 1)[0];
const masRegistrar = () => { masTool('Carga de entrenamiento'); setTimeout(() => $('#sMin')?.scrollIntoView({ block: 'center' }), 120); };
// cada cosa: [icono, texto, botón, qué hace, gesto]
function masPend() {
  const td = dayKey(Date.now()), L = [], hoy = r => dayKey(r.date) === td, pon = (...x) => L.push(x);
  if (masEnt()) {
    const C = crew(), ids = new Set(C.map(x => x.id)); if (!C.length) return L;
    const mal = C.filter(x => athAlerts(x).some(([c]) => c === 'lv0'));
    if (mal.length) pon('alerta', mal.length === 1 ? mL(`${mal[0].name} necesita atención hoy.`, `${mal[0].name} needs attention today.`, `${mal[0].name} precisa de atenção hoje.`) : mL(`${mal.length} atletas necesitan atención hoy.`, `${mal.length} athletes need attention today.`, `${mal.length} atletas precisam de atenção hoje.`), mL('Ver el equipo', 'See the team', 'Ver a equipe'), () => vIr('cmp'), 'calma');
    const vis = vidVistos(), vn = db.videos.filter(v => ids.has(v.athlete) && vidVivo(v) && !vis.has(v.id)).length;
    if (vn) pon('video', vn === 1 ? mL('Tienes un vídeo sin ver.', 'You have one video to watch.', 'Você tem um vídeo para ver.') : mL(`Tienes ${vn} vídeos sin ver.`, `You have ${vn} videos to watch.`, `Você tem ${vn} vídeos para ver.`), mL('Verlos', 'Watch', 'Ver'), () => vidIr(), 'normal');
    const ses = new Set(db.plans.filter(p => ids.has(p.athlete) && hoy(p) && p.type !== 'Descanso').map(p => p.athlete)).size;
    if (ses) pon('cal', ses === 1 ? mL('Hoy hay sesión para un atleta.', 'One athlete has a session today.', 'Hoje há sessão para um atleta.') : mL(`Hoy hay sesión para ${ses} atletas.`, `${ses} athletes have a session today.`, `Hoje há sessão para ${ses} atletas.`), mL('Ver la clase', 'See the class', 'Ver a aula'), () => masEntreno('clase'), 'fuerza');
    const bi = C.filter(x => db.wellness.some(w => w.athlete === x.id && hoy(w))).length;
    if (bi && bi < C.length) pon('corazon', mL(`${bi} de ${C.length} ya enviaron su bienestar.`, `${bi} of ${C.length} have sent their wellness.`, `${bi} de ${C.length} já enviaram o bem-estar.`), mL('Ver quién falta', 'See who’s left', 'Ver quem falta'), () => vIr('cmp'), 'normal');
    const c = masCompe(ids); if (c && masDias(c.date) <= 7) pon('trofeo', mL(`${c.name || 'Competición'}: ${masEnDias(masDias(c.date))}.`, `${c.name || 'Competition'}: ${masEnDias(masDias(c.date))}.`, `${c.name || 'Competição'}: ${masEnDias(masDias(c.date))}.`), mL('Ver el plan', 'See the plan', 'Ver o plano'), () => masEntreno('plan'), 'salto');
    return L;
  }
  const a = athlete(), mia = r => r.athlete === a.id; if (!a) return L;
  if (typeof salEstado === 'function' && salEstado(salUlt(a.id))[0] === 'med') pon('escudo', mL('Antes de entrenar fuerte, consulta a un médico.', 'See a doctor before training hard.', 'Antes de treinar forte, consulte um médico.'), mL('Ver por qué', 'See why', 'Ver por quê'), () => masTool('Salud antes de entrenar'), 'calma');
  const les = db.injuries.find(x => mia(x) && injActive(x));
  if (les) pon('curita', mL('Tienes una lesión activa. Volvemos poco a poco.', 'You have an active injury. We’ll come back step by step.', 'Você tem uma lesão ativa. Voltamos aos poucos.'), mL('Ver las fases', 'See the phases', 'Ver as fases'), () => masTool('Vuelta al deporte'), 'calma');
  const p = db.plans.find(x => x.id === planId(td, a.id)), hecha = db.sessions.some(s => mia(s) && hoy(s));
  if (p && p.type === 'Descanso') pon('luna', mL('Hoy toca descanso. También cuenta como entrenar.', 'Today is a rest day. That counts as training too.', 'Hoje é dia de descanso. Também conta como treino.'), mL('Ver la semana', 'See the week', 'Ver a semana'), () => masEntreno('plan'), 'duerme');
  else if (p && !hecha) pon('pesa', mL(`Hoy toca ${masSesion(p)}.`, `Today: ${masSesion(p)}.`, `Hoje: ${masSesion(p)}.`), mL('Ver la sesión', 'See the session', 'Ver a sessão'), () => masEntreno('hoy'), 'fuerza');
  const W = db.wellness.filter(mia);
  if (W.length && !W.some(hoy)) pon('corazon', mL('Cuéntame cómo te sientes hoy. Son 5 preguntas.', 'Tell me how you feel today. It’s 5 questions.', 'Conte como você está hoje. São 5 perguntas.'), mL('Responder', 'Answer', 'Responder'), VACIO_ACC.bienestar, 'saluda');
  const c = masCompe(new Set([a.id])); if (c && masDias(c.date) <= 7) pon('trofeo', mL(`${c.name || 'Tu competición'}: ${masEnDias(masDias(c.date))}.`, `${c.name || 'Your competition'}: ${masEnDias(masDias(c.date))}.`, `${c.name || 'Sua competição'}: ${masEnDias(masDias(c.date))}.`), mL('Preparar la maleta', 'Pack the bag', 'Preparar a mala'), masBolsa, 'salto');
  const j = Math.max(0, ...db.jumps.filter(mia).map(x => Date.parse(x.date)));
  if (!les && REM.weeks && j && Date.now() - j > REM.weeks * WEEK) pon('sube', mL('Es buen momento para volver a medir tu salto.', 'It’s a good time to measure your jump again.', 'É um bom momento para medir seu salto de novo.'), mL('Medir', 'Measure', 'Medir'), VACIO_ACC.cmj, 'salto');
  return L;
}
const masBolsa = () => masTool('Día de competición');
// el camino de quien empieza: [hecho, texto, qué hace]
function masCamino() {
  const avisos = [!!pushCfg() || !!masNat.on(), mL('Deja que te recuerde cosas', 'Let me remind you of things', 'Deixe que eu lembre você'), () => masVe('rec')];
  if (masEnt()) { const C = crew(), con = C.length && !(C.length === 1 && C[0].name === 'Atleta 1'), ids = new Set(C.map(x => x.id));
    return [[con, mL('Añade a tus atletas', 'Add your athletes', 'Adicione seus atletas'), VACIO_ACC.atleta], [!!db.team, mL('Invítalos a tu equipo', 'Invite them to your team', 'Convide-os para sua equipe'), () => $('#teamBtn').click()],
      [db.jumps.some(j => ids.has(j.athlete)) || db.tests.some(j => ids.has(j.athlete)), mL('Mide a uno de ellos', 'Test one of them', 'Teste um deles'), VACIO_ACC.cmj], [db.plans.some(x => ids.has(x.athlete)), mL('Prepara la semana', 'Plan the week', 'Planeje a semana'), () => masEntreno('plan')], avisos]; }
  const a = athlete(), mia = r => r.athlete === a.id;
  return [[a.name !== 'Atleta 1' && a.kg > 0 && a.cm > 0, mL('Completa tu ficha', 'Complete your profile', 'Complete seu perfil'), () => $('#editAthlete').click()],
    [typeof salEstado !== 'function' || salEstado(salUlt(a.id))[0] !== 'sin', mL('Responde el cuestionario de salud', 'Answer the health questionnaire', 'Responda o questionário de saúde'), () => salAbre(a)],
    [db.jumps.some(mia), mL('Mide tu primer salto', 'Measure your first jump', 'Meça seu primeiro salto'), VACIO_ACC.cmj], [db.wellness.some(mia), mL('Cuenta cómo te sientes', 'Tell how you feel', 'Conte como você está'), VACIO_ACC.bienestar],
    [db.plans.some(mia) || db.sessions.some(mia), mL('Mira tu sesión de hoy', 'See today’s session', 'Veja sua sessão de hoje'), () => masEntreno('hoy')], avisos];
}
// una herramienta que todavía no ha abierto (cambia cada día)
function masDescubre() {
  const v = typeof rcVistos === 'function' ? rcVistos() : new Set(), L = TOOLS.filter(x => { const k = Object.keys(TOOL_D).find(k => x.t.startsWith(k)); return k && ![...v].some(z => z.startsWith('h:') && x.t.startsWith(z.replace(/^h:\??/, ''))); });
  if (!L.length) return null;
  const x = L[Math.floor(Date.parse(dayKey(Date.now())) / 864e5) % L.length], d = TOOL_D[Object.keys(TOOL_D).find(k => x.t.startsWith(k))];
  return { t: x.t, ic: d[0], d: d[1], x };
}

// ---------- recordatorios ----------
// ses: hora de entrenar · reg: anotar la sesión · dormir · comp: la víspera de competir · test: volver a medir el salto · own: los que escribe cada uno
MAS.rec = masLee('saltolab_masrec', { ses: true, sesH: '17:00', reg: true, regH: '20:30', dormir: false, dormirH: '22:00', comp: true, test: true, own: [] });
if (!Array.isArray(MAS.rec.own)) MAS.rec.own = []; MAS.rec.own = MAS.rec.own.filter(o => !o.una || o.una >= dayKey(Date.now()));   // los de un solo día que ya pasaron
const masRecGuarda = o => { Object.assign(MAS.rec, o); localStorage.setItem('saltolab_masrec', JSON.stringify(MAS.rec)); masProx(); };
// los que vienen: [{ at, tag, texto, ir }]. Lo que sale de los datos, 8 días (sin abrir la app una semana, Brinco se calla); los propios, 4 semanas
function masRecs() {
  const R = MAS.rec, now = Date.now(), L = [], coachP = masEnt(), C = coachP ? crew() : [], ids = new Set(coachP ? C.map(x => x.id) : [athlete()?.id]);
  const pon = (d, h, tag, texto, ir) => { const m = /^(\d\d?):(\d\d)$/.exec(h || ''), x = new Date(); if (!m) return; x.setDate(x.getDate() + d); x.setHours(+m[1], +m[2], 0, 0);
    if (+x > now) L.push({ at: x.toISOString(), tag: tag + ':' + dayKey(x), texto: String(texto).slice(0, 180), ir }); };
  R.own.filter(o => o.on !== false).forEach(o => { for (let d = 0; d < 28; d++) { const x = new Date(); x.setDate(x.getDate() + d); if (o.una ? dayKey(x) === o.una : o.d.includes(x.getDay())) pon(d, o.h, 'own-' + o.id, o.t, 'home'); } });
  for (let d = 0; d < 8; d++) {
    const x = new Date(); x.setDate(x.getDate() + d); const k = dayKey(x), P = db.plans.filter(p => ids.has(p.athlete) && dayKey(p.date) === k && p.type !== 'Descanso'), hecha = db.sessions.some(s => ids.has(s.athlete) && dayKey(s.date) === k);
    if (P.length && coachP) { const n = new Set(P.map(p => p.athlete)).size; if (R.ses) pon(d, R.sesH, 'ses', n === 1 ? mL('Hoy hay sesión para un atleta. La clase está lista en Entrenador.', 'One athlete has a session today. The class is ready in Coach.', 'Hoje há sessão para um atleta. A aula está pronta em Treinador.') : mL(`Hoy hay sesión para ${n} atletas. La clase está lista en Entrenador.`, `${n} athletes have a session today. The class is ready in Coach.`, `Hoje há sessão para ${n} atletas. A aula está pronta em Treinador.`), 'clase'); }
    else if (P.length && !hecha) {
      if (R.ses) pon(d, R.sesH, 'ses', mL(`Hoy toca ${masSesion(P[0])}. ¿Empezamos?`, `Today: ${masSesion(P[0])}. Shall we start?`, `Hoje: ${masSesion(P[0])}. Vamos começar?`), 'plan');
      if (R.reg) pon(d, R.regH, 'reg', mL('Si entrenaste hoy, anótalo aquí. Es un minuto.', 'If you trained today, log it here. It takes a minute.', 'Se você treinou hoje, anote aqui. Leva um minuto.'), 'sesion');
    }
    if (R.dormir) pon(d, R.dormirH, 'dormir', mL('Hora de ir bajando el ritmo. Dormir bien también entrena.', 'Time to wind down. Good sleep is training too.', 'Hora de desacelerar. Dormir bem também é treino.'), 'home');
    if (masNat.on() && !pushCfg()) { const t = pushTexts()[k]; if (t) pon(d, '07:00', 'dia', t, 'home'); }   // en Android sin Firebase, el de la mañana también sale del teléfono
  }
  const c = masCompe(ids); if (R.comp && c) { const n = masDias(c.date) - 1; if (n >= 0 && n < 8) pon(n, '18:00', 'comp', mL(`Mañana: ${c.name || 'competición'}. Deja lista la maleta esta noche.`, `Tomorrow: ${c.name || 'competition'}. Pack your bag tonight.`, `Amanhã: ${c.name || 'competição'}. Deixe a mala pronta hoje à noite.`), 'maleta'); }
  if (R.test && !coachP && REM.weeks && !db.injuries.some(x => ids.has(x.athlete) && injActive(x))) { const j = Math.max(0, ...db.jumps.filter(x => ids.has(x.athlete)).map(x => Date.parse(x.date))), n = j ? masDias(j + REM.weeks * WEEK) : -1;
    if (n >= 0 && n < 8) pon(n, R.sesH, 'test', mL('Es buen momento para volver a medir tu salto.', 'It’s a good time to measure your jump again.', 'É um bom momento para medir seu salto de novo.'), 'cmj'); }
  return L.sort((x, y) => x.at < y.at ? -1 : 1).slice(0, 180);
}
const masHash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h; };
// app de Android: los programa el propio teléfono con @capacitor/local-notifications (sin servidor ni Firebase)
const masNat = { P: NATIVE ? Capacitor.Plugins?.LocalNotifications ?? null : null, on: () => masNat.P && localStorage.getItem('saltolab_masnat') === '1',
  async pide() { let p = await masNat.P.checkPermissions(); if (p.display !== 'granted') p = await masNat.P.requestPermissions(); if (p.display !== 'granted') throw new Error('no diste permiso para notificaciones. Puedes activarlo en Ajustes → Apps → Ímpetu → Notificaciones');
    await masNat.P.createChannel({ id: 'impetu_brinco', name: 'Recordatorios de ' + MAS_N, importance: 4, sound: 'impetu_aviso.wav', vibration: true, lights: true, lightColor: '#73E2A7' }); localStorage.setItem('saltolab_masnat', '1'); },
  async pon(L) { const V = (await masNat.P.getPending()).notifications.filter(n => n.extra?.mas); if (V.length) await masNat.P.cancel({ notifications: V.map(n => ({ id: n.id })) });
    if (L.length) await masNat.P.schedule({ notifications: L.map(x => ({ id: masHash(x.tag) >>> 1, title: AVI.titRec(x, LANG), body: x.texto, channelId: 'impetu_brinco', schedule: { at: new Date(x.at), allowWhileIdle: true }, extra: { mas: 1, ir: x.ir } })) }); } };
// manda la lista a quien la entrega con la app cerrada; solo si cambió
let masEnv = null;   // de a uno: dos envíos a la vez chocaban en el servidor y uno se perdía
const masEnvia = () => masEnv = (masEnv ?? Promise.resolve()).catch(() => {}).then(masEnviaYa);
async function masEnviaYa() {
  const L = masRecs(), c = pushCfg(), nat = masNat.on(), s = String(masHash(JSON.stringify([L, c?.ep, nat && 3]))); if (s === localStorage.getItem('saltolab_masSig')) return;
  if (nat) await masNat.pon(L); else if (!c || !navigator.onLine) return; else await rpc('sl_rec_set', { endpoint: c.ep, rows: L });
  localStorage.setItem('saltolab_masSig', s);
}
function masProx() { MAS.prox = masRecs(); clearTimeout(MAS.te); MAS.te = setTimeout(() => { masEnvia().catch(() => {}); masSu.manda(); }, 4000); }
// con la app a la vista, a la hora justa lo dice él mismo; con la app cerrada lo hace la notificación
function masReloj() {
  if (document.hidden || !MAS.prox) return; const ya = MAS.prox.filter(x => Date.parse(x.at) <= Date.now()); if (!ya.length) return;
  MAS.prox = MAS.prox.filter(x => !ya.includes(x)); const x = ya.at(-1); if (Date.now() - Date.parse(x.at) < 36e5) avisoLlega([{ tipo: 'mascota', titulo: MAS_N, cuerpo: x.texto, ir: x.ir, tag: 'rec:' + x.tag }]);
}
const masDond = { home: () => MAS.cfg.on ? masAbre() : setMode('home'), plan: () => masEntreno('hoy'), clase: () => masEntreno('clase'), sesion: masRegistrar, cmj: VACIO_ACC.cmj, maleta: masBolsa, bienestar: VACIO_ACC.bienestar };
const masIr = k => (masDond[k] ?? masDond.home)();
// un aviso suyo que llega con la app abierta (del servidor o de su reloj): lo dice en su globo. Devuelve true si se encargó
function masAviso(a) {
  if (!MAS.cfg.on || !['diario', 'mascota'].includes(a.tipo)) return false;
  const tag = String(a.tag || a.cuerpo); if (MAS.vistos.has(tag)) return true; MAS.vistos.add(tag);
  masDi({ t: a.cuerpo, p: 'aviso', b: mL('Vamos', 'Let’s go', 'Vamos'), f: () => a.tipo === 'diario' ? avisoIr(a.ir) : masIr(a.ir), ya: 1, son: 'aviso' }); navigator.vibrate?.([60, 40, 60]); return true;
}
// encender los avisos del teléfono desde su ventana
async function masActiva() {
  if (masNat.P) { await masNat.pide(); localStorage.removeItem('saltolab_masSig'); return masEnvia(); }
  if (!pushCfg()) { await $('#pushOn').onclick(); if (!pushCfg()) throw new Error($('#pushMsg').textContent); }
  localStorage.removeItem('saltolab_masSig'); await masEnvia();
}
// prueba real: en 8 segundos sale la notificación, para verla con la app cerrada
async function masPrueba() {
  const t = mL('Así te recuerdo las cosas con la app cerrada.', 'This is how I remind you with the app closed.', 'É assim que lembro você com o app fechado.');
  if (masNat.P) return masNat.P.schedule({ notifications: [{ id: 7, title: MAS.cfg.on ? MAS_N : 'Ímpetu', body: t, channelId: 'impetu_brinco', schedule: { at: new Date(Date.now() + 8000), allowWhileIdle: true }, extra: { ir: 'home' } }] });
  if (NATIVE) return $('#avPrueba').onclick();   // app de Android con Firebase: el aviso de prueba de siempre
  const r = await navigator.serviceWorker?.getRegistration(); if (!r?.active) throw new Error('la app no terminó de instalarse; recarga la página e inténtalo de nuevo');
  r.active.postMessage({ masPrueba: { titulo: MAS_N, cuerpo: t, ir: 'home', tag: 'mas-prueba-' + Date.now(), tipo: 'mascota' } });
}

// ---------- hablar: un globo encima de él ----------
// nunca encima de una ventana, de un vídeo a pantalla completa ni mientras alguien escribe
const masLibre = () => !document.hidden && !$('dialog[open]') && !$('.avN') && !$('#intro') && !$('#splash') && !$('.celebra') && !document.querySelector(':popover-open') && !document.body.classList.contains('vFull') && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
function masDi(m) { if (!MAS.cfg.on) return; if (m.ya) MAS.cola.unshift(m); else if (MAS.cola.length < 3) MAS.cola.push(m); m.hasta = Date.now() + (m.ya || m.b ? 3e5 : 4e4); masHabla(); }
function masHabla() {
  clearTimeout(MAS.th); MAS.cola = MAS.cola.filter(m => m.hasta > Date.now()); if (!MAS.cola.length) return;
  if (!masLibre() || $('#masGlobo')) { MAS.th = setTimeout(masHabla, 900); return; }
  const m = MAS.cola.shift(), g = document.createElement('div'); g.id = 'masGlobo'; g.setAttribute('role', 'status'); g.setAttribute('translate', 'no');
  g.innerHTML = `<button type="button" class="masGx" aria-label="${mL('Cerrar', 'Close', 'Fechar')}"><svg class="ic"><use href="#i-no"/></svg></button>${masVozOn() ? `<button type="button" class="masGx masOye" aria-label="${mL('Oírlo', 'Hear it', 'Ouvir')}">${masIco('voz')}</button>` : ''}<p>${esc(m.t)}</p>${m.b ? `<button type="button" class="mark set masGb">${esc(m.b)}</button>` : ''}${m.ops ? `<p class="masToca" hidden>${mL('Toca la pantalla y te hablo.', 'Tap the screen and I’ll talk.', 'Toque na tela e eu falo.')}</p><div class="masOps">${m.ops.map(([ic, t], i) => `<button type="button" data-mop="${i}">${masIco(ic)}<span>${esc(t)}</span></button>`).join('')}</div>` : ''}`; if (m.ops) g.classList.add('bien');
  const fin = () => { if (!g.isConnected || g.fin) return; g.fin = 1; g.suelta?.(); masCalla(); g.classList.add('fuera'); setTimeout(() => { g.remove(); masPose(); masHabla(); }, masCalma() ? 0 : 220); };
  g.querySelector('.masGx').onclick = fin; const oy = g.querySelector('.masOye'); if (oy) oy.onclick = () => { if (BVOZ.habla) return masCalla(); masVoz(m.t, () => $('#masFab')); clearTimeout(MAS.tg); MAS.tg = setTimeout(fin, m.ops ? 25000 : 12000); }; g.querySelector('.masGb')?.addEventListener('click', () => { fin(); m.f?.(); }); g.querySelectorAll('[data-mop]').forEach(b => b.onclick = () => { fin(); m.ops[+b.dataset.mop][2](); });
  document.body.append(g); if (masVozOn() && masModo() === 'christian') BVOZ.prepara(m.t); masPose(m.p || 'saluda', masTarda(m.t)); if (m.p === 'salto' || m.p === 'feliz') masSalta(); if (m.son && typeof sonido === 'function') sonido(m.son); setTimeout(() => { if (g.isConnected && !g.fin) m.ops ? masRecibe(m.voz ?? m.t, g) : masVoz(m.t, () => $('#masFab'), true); }, m.son ? 900 : 350);
  clearTimeout(MAS.tg); MAS.tg = setTimeout(fin, m.ops ? 25000 : m.b ? 12000 : 7000);
}
// la bienvenida en voz alta. Suena sola en la app de Android y en la instalada desde Chrome; en el navegador y en iPhone el sistema no deja
// sonar nada hasta el primer toque: ahí queda escrita y la dice en cuanto toquen cualquier parte de la pantalla, si el globo sigue
async function masRecibe(t, g) {
  if (!MAS.cfg.bienV || !masVozOn() || masOcupado()) return;
  const vivo = () => g.isConnected && !g.fin, di = () => { if (vivo() && !BVOZ.habla && !masOcupado()) masVoz(t, () => $('#masFab')); };
  if (await BVOZ.puede(masModo(), LANG)) return di(); if (!vivo()) return;
  const ev = ['pointerup', 'touchend', 'click', 'keydown'], aviso = g.querySelector('.masToca'); aviso.hidden = false; let ya = false;
  g.suelta = () => { ev.forEach(e => removeEventListener(e, toca, true)); aviso.hidden = true; };
  async function toca(e) { if (e.target.closest?.('#masGlobo button, #masFab')) return g.suelta(); if (await BVOZ.puede(masModo(), LANG) && !ya && vivo()) { ya = true; g.suelta(); di(); } }
  ev.forEach(e => addEventListener(e, toca, true));
}
// cambia de gesto sin volver a dibujarlo, así pasa de uno a otro con suavidad; con «menos movimiento», la pose fija
// ---------- su voz (brinco-voz.js) ----------
// en voz alta cuando la persona entra (masRecibe), lo abre o lo toca; lo demás por su cuenta, solo si lo pidió, y nunca encima de la cámara, el GPS, un cronómetro o un vídeo
const masVozOn = () => MAS.cfg.on && typeof BVOZ === 'object' && MAS.cfg.voz !== 'no' && (typeof SND === 'undefined' || SND.on) && !document.hidden;
const masGrab = () => typeof BVOZ === 'object' && LANG === 'es' && BVOZ.conVoz(), masModo = () => MAS.cfg.voz === 'christian' && !masGrab() ? 'tel' : MAS.cfg.voz;   // Christian solo está grabado en español
const masOcupado = () => { try { return !!(LIVE.on || REC.on || GS || GC.t0 || !$('#cam').classList.contains('hide') || typeof r1Ocupado === 'function' && r1Ocupado()) || [...$$('video, audio')].some(m => !m.paused && !m.muted); } catch { return false; } };
const masVoz = (t, el, sola) => masVozOn() && !(sola && (!MAS.cfg.sola || masOcupado())) && BVOZ.di(t, { modo: masModo(), lang: LANG, boca: f => BRINCO.de(el())?.dice(f) });
const masCalla = () => { if (typeof BVOZ === 'object' && BVOZ.habla) BVOZ.calla(); };
const masGesto = (el, p, habla = 0) => { const v = BRINCO.de(el); if (!v) { el.innerHTML = masSvg(p); return; } v.haz(p); if (habla) v.habla(habla); };
const masPose = (p = masBase(), habla = 0) => { const f = $('#masFab'); if (f && (f.dataset.p !== p || habla)) { f.dataset.p = p; masGesto(f, p, habla); } };
const masTarda = t => Math.min(3.2, .5 + String(t).length * .038);   // lo que mueve la boca según lo largo del texto
// de noche, si nadie le habla, duerme
const masBase = () => { const h = new Date().getHours(); return h >= 23 || h < 5 ? 'duerme' : 'normal'; };
function masSalta(el = $('#masFab')) { const v = el && BRINCO.de(el); if (v && !['salta', 'celebra', 'corazon', 'baila', 'toque', 'voltereta', 'trofeo', 'cuerda', 'aplaude'].includes(v.m.ac)) v.haz('salto'); }

const masNombre = () => { const n = masEnt() ? (typeof me === 'function' ? me().name : '') : athlete()?.name; return n && n !== 'Atleta 1' ? ', ' + n.trim().split(/\s+/)[0] : ''; };
// ---------- la bienvenida: al abrir la app y al volver después de un rato, nunca al cambiar de pestaña ni al salir un momento ----------
const MAS_VUELVE = 10 * 6e4;   // cuánto hay que estar fuera para que volver cuente como entrar
const MAS_BIEN = [['¡Qué bueno verte de nuevo#!', 'Good to see you again#!', 'Que bom ver você de novo#!'], ['¡Hola#!', 'Hi#!', 'Oi#!'], ['¡Volviste#! Me alegra verte.', 'You’re back#! Good to see you.', 'Você voltou#! Que bom ver você.'], ['¡Qué gusto verte por aquí#!', 'Nice to see you here#!', 'Que prazer ver você por aqui#!'], ['¡Aquí estamos otra vez#!', 'Here we are again#!', 'Aqui estamos de novo#!'], ['¡Te estaba esperando#!', 'I was waiting for you#!', 'Eu estava esperando você#!'], ['¡Qué alegría que llegaste#!', 'So glad you’re here#!', 'Que alegria você ter chegado#!'], ['¡Ya tenía ganas de verte#!', 'I was looking forward to seeing you#!', 'Eu já estava com vontade de ver você#!']];
const MAS_AYUDA = [['¿En qué te puedo ayudar?', 'How can I help you?', 'Em que posso ajudar?'], ['¿En qué te ayudo hoy?', 'What can I help you with today?', 'Em que ajudo você hoje?'], ['Cuéntame, ¿en qué te ayudo?', 'Tell me, how can I help?', 'Conte: em que posso ajudar?'], ['¿Qué quieres hacer hoy?', 'What would you like to do today?', 'O que você quer fazer hoje?'], ['¿Por dónde empezamos?', 'Where shall we start?', 'Por onde começamos?'], ['¿Qué necesitas hoy?', 'What do you need today?', 'Do que você precisa hoje?'], ['Dime, ¿qué hacemos?', 'Tell me, what shall we do?', 'Diga: o que vamos fazer?']];
function masSaluda() {
  if (!MAS.entra) return; if (!MAS.cfg.on || !MAS.cfg.bien) { MAS.entra = false; return; } if (mode !== 'home' && !MAS.vuelve || !perf) return;   // sin perfil todavía: espera a que termine de presentarse
  MAS.entra = MAS.vuelve = false; if (masOcupado()) return;
  const td = dayKey(Date.now()), primera = !MAS.cfg.hola, dia = MAS.cfg.hola !== td, n = MAS.cfg.turno ?? 0, P = masPend()[0], h = new Date().getHours(), s = h < 12 ? mL('Buenos días', 'Good morning', 'Bom dia') : h < 19 ? mL('Buenas tardes', 'Good afternoon', 'Boa tarde') : mL('Buenas noches', 'Good evening', 'Boa noite');
  masGuarda({ hola: td, turno: n + 1 }); const q = mL(...MAS_AYUDA[n % MAS_AYUDA.length]);
  const pre = mL('¿Quieres que te acompañe?', 'Would you like me to keep you company?', 'Quer que eu acompanhe você?');
  const t = primera ? mL(`Hola${masNombre()}, soy ${MAS_N}. Te digo qué hay para hoy, te enseño la app y te recuerdo lo que quieras. ${pre}`, `Hi${masNombre()}, I’m ${MAS_N}. I’ll tell you what’s on today, show you the app and remind you of whatever you like. ${pre}`, `Oi${masNombre()}, sou o ${MAS_N}. Digo o que há para hoje, mostro o app e lembro você do que quiser. ${pre}`)
    : dia ? `${s}${masNombre()}. ${mL('¡Te doy la bienvenida a Ímpetu!', 'Welcome to Ímpetu!', 'Boas-vindas ao Ímpetu!')} ${P ? P[1].replace(/[.!?]?$/, '.') + ' ' : ''}${q}`   // lo de hoy, una vez al día; después solo saluda
    : `${mL(...MAS_BIEN[n % MAS_BIEN.length]).replace('#', masNombre())} ${q}`;
  if (typeof BVOZ === 'object' && MAS.cfg.bienV && masModo() === 'christian') BVOZ.prepara(t);
  const voz = P && dia && !primera && ['escudo', 'curita', 'alerta'].includes(P[0]) ? t.replace(P[1].replace(/[.!?]?$/, '.') + ' ', '') : t;   // salud y lesiones: escritas, nunca en voz alta sin que lo pidan (puede haber gente cerca)
  const ops = [P ? [P[0], P[2], P[3]] : ['cal', mL('Lo de hoy', 'What’s on today', 'O de hoje'), () => masAbre()], ['sube', mL('Medir un salto', 'Measure a jump', 'Medir um salto'), VACIO_ACC.cmj], ['campana', mL('Recuérdame algo', 'Remind me', 'Lembre-me'), () => masAbre('rec')], ['mic', mL('Hablar contigo', 'Talk to you', 'Falar com você'), () => typeof chaAbre === 'function' ? chaAbre() : asisAbre()]];
  // al conocerse, y si no contestó, en las siguientes: ¿quiere que responda a su nombre? (oido.js). Sin su sí no escucha, y desde fuera parece que no funciona
  if (!primera && typeof llaFalta === 'function' && llaFalta()) { const Q = LLA_Q(); masGuarda({ oyeP: (MAS.cfg.oyeP ?? 0) + 1 }); if (MAS.cfg.oyeP > 3) masGuarda({ oye: false }); else return masDi({ t: `${dia ? s + masNombre() + '.' : mL('¡Hola', 'Hi', 'Oi') + masNombre() + '!'} ${Q}`, p: 'saluda', ya: 1, ops: llaOps(() => masDi({ t: q, p: 'saluda', ya: 1, ops })) }); }
  if (!primera && typeof llaDuda === 'function' && llaDuda()) { masGuarda({ oyeD: (MAS.cfg.oyeD ?? 0) + 1 }); return masDi({ t: `${mL('¡Hola', 'Hi', 'Oi') + masNombre()}! ${mL('¿Probamos si te oigo cuando dices mi nombre?', 'Shall we check that I hear you when you say my name?', 'Vamos testar se ouço você quando diz meu nome?')}`, p: 'saluda', ya: 1, ops: [['mic', mL('Probar ahora', 'Try it now', 'Testar agora'), llaEnciende], ['no', mL('Ahora no', 'Not now', 'Agora não'), () => masDi({ t: q, p: 'saluda', ya: 1, ops })]] }); }
  // la primera vez pregunta si lo quieren; sin respuesta se queda, y se puede quitar cuando sea
  masDi(primera ? { t, p: 'saluda', ya: 1, ops: [['ok', mL('Sí, quédate', 'Yes, stay', 'Sim, fique'), () => { const Q = typeof llaFalta === 'function' && llaFalta(); masDi({ t: `${mL('¡Qué bien! Aquí me quedo.', 'Great! I’m staying.', 'Que bom! Eu fico.')} ${Q ? LLA_Q() : q}`, p: 'celebra', ya: 1, ops: Q ? llaOps(() => masDi({ t: q, p: 'saluda', ya: 1, ops })) : ops }); }], ['no', mL('No, gracias', 'No, thanks', 'Não, obrigado'), () => masTiene(false)]] } : { t, voz, p: 'saluda', ya: 1, ops });
}
// lo que se acaba de guardar: la llama persist()
const masCuenta = () => ({ jumps: db.jumps.length, sprints: db.sprints.length, sessions: db.sessions.length, wellness: db.wellness.length });
function masGuardado() {
  const v = MAS.cnt, n = MAS.cnt = masCuenta(); masProx(); if (!v || !MAS.cfg.on) return;
  for (const k of ['jumps', 'sprints', 'wellness', 'sessions']) {
    if (n[k] !== v[k] + 1) continue; const r = db[k].at(-1); if (!r || Math.abs(Date.now() - Date.parse(r.date)) > 3 * 6e4) continue;   // una sola y de ahora: lo que llega al sincronizar no cuenta
    masSalta(); if (!MAS.cfg.habla) return; const otro = r.athlete !== selfId() && masEnt(), nom = otro ? db.athletes.find(a => a.id === r.athlete)?.name : null;
    if (k === 'jumps') { const A = db.jumps.filter(j => j !== r && j.athlete === r.athlete && j.type === r.type && (j.load || 0) === (r.load || 0)).map(j => j.h);
      if (A.length && r.h > Math.max(...A)) masDi({ t: nom ? mL(`¡Mejor ${r.type} de ${nom}: ${fx(r.h, 1, 'cm')}!`, `${nom}’s best ${r.type}: ${fx(r.h, 1, 'cm')}!`, `Melhor ${r.type} de ${nom}: ${fx(r.h, 1, 'cm')}!`) : mL(...masSaca(MAS_MARCA).map((x, i) => [`¡Tu mejor ${r.type}: ${fx(r.h, 1, 'cm')}!`, `Your best ${r.type}: ${fx(r.h, 1, 'cm')}!`, `Seu melhor ${r.type}: ${fx(r.h, 1, 'cm')}!`][i] + ' ' + x)), p: 'trofeo' });
      else if (!A.length && !nom) masDi({ t: mL(`Primer ${r.type} guardado: ${fx(r.h, 1, 'cm')}. Desde aquí se mide tu progreso.`, `First ${r.type} saved: ${fx(r.h, 1, 'cm')}. Your progress starts here.`, `Primeiro ${r.type} salvo: ${fx(r.h, 1, 'cm')}. Seu progresso começa aqui.`), p: 'feliz' }); }
    else if (k === 'wellness' && !nom) masDi(r.score <= 12 ? { t: mL('Gracias por contarlo. Hoy, suave: descansar también es entrenar.', 'Thanks for telling me. Easy today: rest is training too.', 'Obrigado por contar. Hoje, leve: descansar também é treinar.'), p: 'corazon' } : { t: mL('Anotado. Con esto la app ajusta lo de hoy.', 'Noted. The app uses this for today.', 'Anotado. Com isso o app ajusta o de hoje.'), p: 'feliz' });
    else if (k === 'sessions' && !nom) { const s = masSaca(MAS_SES); masDi({ t: mL(...s), p: s[3] }); }
    return;
  }
}

// ---------- su ventana: hoy, recordatorios y ajustes ----------
// lo que dice al tocarlo: [es, en, pt, gesto]. Una frase nueva también se graba (FRASES en brinco-voz.js). Consejos, ánimo, bromas y cosas de la app: nada de lesiones, salud ni datos de nadie, porque también las dice encima de otras apps
const MAS_FR = [
  ['Un buen salto empieza por saber caer suave.', 'A good jump starts with a soft landing.', 'Um bom salto começa por saber cair leve.', 'salto'],
  ['Las tres barras de mi cabeza son el logo de Ímpetu.', 'The three bars on my head are the Ímpetu logo.', 'As três barras da minha cabeça são o logo do Ímpetu.', 'guino'],
  ['Calienta antes de medir: la marca sale más limpia.', 'Warm up before testing: you’ll get a cleaner result.', 'Aqueça antes de medir: a marca sai mais limpa.', 'fuerza'],
  ['Al caer, las rodillas apuntan hacia los pies.', 'When you land, knees point over your feet.', 'Ao cair, os joelhos apontam para os pés.', 'toque'],
  ['Dormir bien también es entrenar.', 'Good sleep is training too.', 'Dormir bem também é treinar.', 'corazon'],
  ['Mide siempre a la misma hora y podrás comparar.', 'Always test at the same time so you can compare.', 'Meça sempre no mesmo horário e poderá comparar.', 'piensa'],
  ['¡Otra, otra!', 'Again, again!', 'De novo, de novo!', 'voltereta'],
  ['Si algo te duele, dilo. Eso también es de fuertes.', 'If something hurts, say it. That’s strength too.', 'Se algo dói, diga. Isso também é força.', 'corazon'],
  ['Aterriza como un gato: suave y sin ruido.', 'Land like a cat: soft and quiet.', 'Aterrisse como um gato: leve e sem barulho.', 'guino'],
  ['Los brazos también saltan. ¡Úsalos!', 'Your arms jump too. Use them!', 'Os braços também saltam. Use-os!', 'salto'],
  ['Baja rápido y sube más rápido.', 'Dip fast and come up faster.', 'Desça rápido e suba mais rápido ainda.', 'fuerza'],
  ['Descansa bien entre salto y salto. Así cada uno sale con todo.', 'Rest well between jumps. That way every one gets your best.', 'Descanse bem entre um salto e outro. Assim cada um sai com tudo.', 'piensa'],
  ['Mejor pocos saltos buenos que muchos cansados.', 'A few good jumps beat a lot of tired ones.', 'Melhor poucos saltos bons do que muitos cansados.', 'piensa'],
  ['Primero la técnica. Los centímetros llegan después.', 'Technique first. The centimeters come later.', 'Primeiro a técnica. Os centímetros vêm depois.', 'piensa'],
  ['Salta con zapatos que agarren bien el piso.', 'Jump in shoes that grip the floor well.', 'Salte com tênis que segurem bem no chão.', 'guino'],
  ['Fuerza hoy, centímetros mañana.', 'Strength today, centimeters tomorrow.', 'Força hoje, centímetros amanhã.', 'fuerza'],
  ['Quien frena bien cambia de dirección más rápido.', 'If you brake well, you change direction faster.', 'Quem freia bem muda de direção mais rápido.', 'guino'],
  ['El calentamiento no se salta. Es lo único que no se salta.', 'Never jump over the warm-up. It’s the one thing we don’t jump.', 'O aquecimento não se pula. É a única coisa que não se pula.', 'cuerda'],
  ['Sube la carga poco a poco. El cuerpo lo agradece.', 'Add load little by little. Your body will thank you.', 'Aumente a carga aos poucos. O corpo agradece.', 'fuerza'],
  ['¿Y tu botella de agua? Llévala siempre contigo.', 'Where’s your water bottle? Always take it with you.', 'E a sua garrafa de água? Leve sempre com você.', 'agua'],
  ['Entrenando te cansas. Descansando mejoras.', 'Training makes you tired. Resting makes you better.', 'Treinando você cansa. Descansando você melhora.', 'calma'],
  ['Lo que se mide se puede mejorar.', 'What you measure, you can improve.', 'O que se mede, dá para melhorar.', 'piensa'],
  ['Grábate de frente y mira cómo caes. Se aprende muchísimo.', 'Film yourself from the front and watch how you land. You learn a lot.', 'Grave-se de frente e veja como você cai. Dá para aprender muito.', 'guino'],
  ['Al correr, hombros sueltos y mirada al frente.', 'When you run, loose shoulders and eyes forward.', 'Ao correr, ombros soltos e olhar para a frente.', 'corre'],
  ['Aprende a caer con dos pies antes de probar con uno.', 'Learn to land on two feet before you try one.', 'Aprenda a cair com os dois pés antes de tentar com um.', 'piensa'],
  ['Respira. Suelta los hombros. ¡Y ahora sí, a saltar!', 'Breathe. Loosen your shoulders. And now, jump!', 'Respire. Solte os ombros. E agora sim, vamos saltar!', 'estira'],
  ['Hoy también cuenta.', 'Today counts too.', 'Hoje também conta.', 'fuerza'],
  ['Un poquito mejor que ayer. Con eso basta.', 'A little better than yesterday. That’s enough.', 'Um pouquinho melhor que ontem. Já está ótimo.', 'corazon'],
  ['Nadie nace saltando alto. Eso se entrena.', 'Nobody is born jumping high. You train for it.', 'Ninguém nasce saltando alto. Isso se treina.', 'fuerza'],
  ['Lo difícil era empezar, y ya estás aquí.', 'Starting was the hard part, and here you are.', 'O difícil era começar, e você já está aqui.', 'aplaude'],
  ['La constancia le gana a la motivación.', 'Consistency beats motivation.', 'A constância ganha da motivação.', 'fuerza'],
  ['Tú pones las piernas y yo pongo el ánimo.', 'You bring the legs and I’ll bring the cheering.', 'Você entra com as pernas e eu com a torcida.', 'feliz'],
  ['Confía en lo que has entrenado.', 'Trust your training.', 'Confie no que você treinou.', 'corazon'],
  ['Cada repetición suma.', 'Every rep adds up.', 'Cada repetição soma.', 'cuerda'],
  ['¡Vamos, que tú puedes!', 'Come on, you can do it!', 'Vamos, você consegue!', 'aplaude'],
  ['¡Qué gusto entrenar contigo!', 'I love training with you!', 'Que bom treinar com você!', 'corazon'],
  ['Compite contra tu marca, no contra la de los demás.', 'Compete against your own mark, not everyone else’s.', 'Compita com a sua marca, não com a dos outros.', 'trofeo'],
  ['Un día flojo no borra un mes bueno.', 'One slow day doesn’t erase a good month.', 'Um dia fraco não apaga um mês bom.', 'corazon'],
  ['Tengo resortes en las piernas. Es trampa, ya lo sé.', 'I have springs in my legs. It’s cheating, I know.', 'Tenho molas nas pernas. É trapaça, eu sei.', 'presume'],
  ['¿Sabes qué desayuno? ¡Tornillos con leche!', 'Know what I have for breakfast? Screws with milk!', 'Sabe o que eu tomo no café da manhã? Parafusos com leite!', 'risa'],
  ['Yo no sudo. Yo me oxido.', 'I don’t sweat. I rust.', 'Eu não suo. Eu enferrujo.', 'risa'],
  ['Mi ejercicio favorito es saltar. ¿Se me nota?', 'My favorite exercise is jumping. Can you tell?', 'Meu exercício favorito é saltar. Dá para notar?', 'salto'],
  ['Una vez hice yoga y se me enredó el resorte.', 'I tried yoga once and my spring got tangled.', 'Uma vez fiz ioga e minha mola se enroscou.', 'estira'],
  ['No es que yo salte mucho. Es que el suelo me empuja.', 'It’s not that I jump a lot. The floor keeps pushing me.', 'Não é que eu salte muito. É que o chão me empurra.', 'salto'],
  ['Para mí, todos los días son día de pierna.', 'For me, every day is leg day.', 'Para mim, todo dia é dia de perna.', 'fuerza'],
  ['Un día salté tan alto que me saludó un pájaro.', 'One day I jumped so high that a bird said hello.', 'Um dia saltei tão alto que um pássaro me cumprimentou.', 'voltereta'],
  ['Soy de metal, pero tengo corazón.', 'I’m made of metal, but I have a heart.', 'Sou de metal, mas tenho coração.', 'corazon'],
  ['Para dormirme cuento saltos. Anoche llegué a mil.', 'I count jumps to fall asleep. Last night I got to a thousand.', 'Para dormir, eu conto saltos. Ontem à noite cheguei a mil.', 'piensa'],
  ['¿Una carrera? Dame ventaja, que tengo las piernas cortas.', 'Fancy a race? Give me a head start, my legs are short.', 'Uma corrida? Me dê vantagem, minhas pernas são curtas.', 'corre'],
  ['Hoy amanecí con mucha energía. Debe ser la batería.', 'I woke up full of energy today. Must be the battery.', 'Hoje acordei cheio de energia. Deve ser a bateria.', 'robot'],
  ['¿Sabías que puedes medir tu salto con la cámara? Está en Medir.', 'Did you know you can measure your jump with the camera? It’s under Measure.', 'Sabia que dá para medir seu salto com a câmera? Está em Medir.', 'toque'],
  ['¿Se te olvida entrenar? Pídeme un recordatorio.', 'Do you forget to train? Ask me for a reminder.', 'Você esquece de treinar? Me peça um lembrete.', 'toque'],
  ['Tus marcas están guardadas en Progreso. ¡Míralas de vez en cuando!', 'Your marks are saved under Progress. Take a look now and then!', 'Suas marcas estão salvas em Progresso. Dê uma olhada de vez em quando!', 'trofeo'],
  ['En Nutrición hay recetas colombianas. ¡Qué hambre!', 'There are Colombian recipes under Nutrition. I’m hungry!', 'Em Nutrição há receitas colombianas. Que fome!', 'baila'],
  ['¿Vas al gimnasio? En Entrenador te armo una rutina.', 'Going to the gym? You can build a routine under Coach.', 'Vai à academia? Em Treinador dá para montar uma rotina.', 'fuerza'],
  ['¿Te gusta mi pinta? En mi armario hay más trajes.', 'Like my look? There are more outfits in my wardrobe.', 'Gostou do meu visual? No meu armário há mais roupas.', 'presume']];
// las que solo valen a ciertas horas (de, hasta sin incluirla) o un día de la semana (0 = domingo)
const MAS_HORA = [
  ['Buen momento para activarse. Empieza suave.', 'A good time to get moving. Start easy.', 'Bom momento para se ativar. Comece leve.', 'estira', 5, 11],
  ['¿Ya desayunaste? Las piernas también necesitan gasolina.', 'Had breakfast yet? Legs need fuel too.', 'Já tomou café da manhã? As pernas também precisam de combustível.', 'toque', 6, 10],
  ['Hora de almorzar. ¡Las piernas también comen!', 'Lunchtime. Legs eat too!', 'Hora de almoçar. As pernas também comem!', 'feliz', 12, 14],
  ['Buena tarde para entrenar. ¿Vamos?', 'A good afternoon to train. Shall we?', 'Boa tarde para treinar. Vamos?', 'fuerza', 15, 19],
  ['Ya es de noche. Deja el teléfono un rato y descansa.', 'It’s night already. Put the phone down for a while and rest.', 'Já é noite. Deixe o celular um pouco e descanse.', 'calma', 21, 24],
  ['Los récords de mañana se cocinan durmiendo.', 'Tomorrow’s records are cooked while you sleep.', 'Os recordes de amanhã são preparados dormindo.', 'duerme', 21, 24],
  ['¿Todavía por aquí? Yo ya tengo sueño.', 'Still up? I’m sleepy already.', 'Ainda por aqui? Eu já estou com sono.', 'duerme', 0, 4],
  ['¡Lunes! Semana nueva, marcas nuevas.', 'Monday! New week, new marks.', 'Segunda! Semana nova, marcas novas.', 'salto', 5, 20, 1],
  ['¡Viernes! Vamos a cerrar bien la semana.', 'Friday! Let’s finish the week well.', 'Sexta! Vamos fechar bem a semana.', 'baila', 5, 20, 5],
  ['Domingo tranquilo. Descansar también suma.', 'Easy Sunday. Rest adds up too.', 'Domingo tranquilo. Descansar também soma.', 'calma', 7, 20, 0]];
const MAS_COSQ = [
  ['¡Ay, que me haces cosquillas!', 'Hey, that tickles!', 'Ai, isso faz cócegas!', 'risa'],
  ['¡Oye, oye, que me mareo!', 'Whoa, whoa, I’m getting dizzy!', 'Ei, ei, estou ficando tonto!', 'giro'],
  ['¿Otra vez? Me caes muy bien.', 'Again? I really like you.', 'De novo? Gosto muito de você.', 'corazon'],
  ['¡Aquí estoy, aquí estoy!', 'I’m here, I’m here!', 'Estou aqui, estou aqui!', 'saluda']];   // si lo tocan muchas veces seguidas
const MAS_COGE = [
  ['¡Uy! ¿A dónde vamos?', 'Oops! Where are we going?', 'Opa! Aonde vamos?', 'toque'],
  ['¡Estoy volando!', 'I’m flying!', 'Estou voando!', 'toque'],
  ['¡Cuidado con el resorte!', 'Careful with the spring!', 'Cuidado com a mola!', 'toque'],
  ['¡Qué vista tan linda!', 'What a lovely view!', 'Que vista linda!', 'toque'],
  ['¡Más alto, más alto!', 'Higher, higher!', 'Mais alto, mais alto!', 'toque'],
  ['¡Despacio, que me mareo!', 'Slow down, I’m getting dizzy!', 'Devagar, que eu fico tonto!', 'toque']];   // suelto, encima de otras apps: al arrastrarlo
const MAS_CAE = [
  ['¡Aterrizaje perfecto!', 'Perfect landing!', 'Aterrissagem perfeita!', 'feliz'],
  ['Aquí me gusta.', 'I like it here.', 'Gostei daqui.', 'guino'],
  ['¡Otra vuelta, por favor!', 'One more ride, please!', 'Mais uma volta, por favor!', 'giro'],
  ['Caí en dos pies. ¿Viste?', 'I landed on two feet. See that?', 'Caí com os dois pés. Viu?', 'voltereta'],
  ['Buen sitio. Desde aquí lo veo todo.', 'Good spot. I can see everything from here.', 'Bom lugar. Daqui eu vejo tudo.', 'piensa']];   // y al dejarlo en otro sitio
const MAS_MARCA = [['¡Qué salto!', 'What a jump!', 'Que salto!'], ['¡Eso es volar!', 'That’s flying!', 'Isso é voar!'], ['¡Buen trabajo!', 'Good job!', 'Bom trabalho!'], ['¡Qué orgullo!', 'So proud!', 'Que orgulho!']], MAS_SES = [['Sesión guardada. Ahora agua, comida y a descansar.', 'Session saved. Now water, food and rest.', 'Sessão salva. Agora água, comida e descanso.', 'agua'],
  ['Sesión guardada. Eso es constancia.', 'Session saved. That’s consistency.', 'Sessão salva. Isso é constância.', 'aplaude'],
  ['Sesión guardada. Una más a la cuenta.', 'Session saved. One more on the list.', 'Sessão salva. Mais uma para a conta.', 'feliz'],
  ['Sesión guardada. Buen trabajo, ahora a recuperar.', 'Session saved. Good job, now recover.', 'Sessão salva. Bom trabalho, agora é recuperar.', 'corazon']];   // al guardar una marca y una sesión
// saca una al azar sin repetir ninguna hasta que hayan salido todas
const MAS_BOL = new Map(), masSaca = L => { let b = MAS_BOL.get(L); if (!b?.length) { b = L.map((_, i) => i).sort(() => Math.random() - .5); if (b.length > 1 && b.at(-1) === MAS_BOL.get(L)?.ult) b.reverse(); MAS_BOL.set(L, b); } const i = b.pop(); b.ult = i; return L[i]; };
const masAhora = ([, , , , a, z, d], f = new Date()) => f.getHours() >= a && f.getHours() < z && (d === undefined || f.getDay() === d);
// la que toca al tocarlo: cosquillas si no paran; la primera de cada visita, una de la hora que es; después, cualquiera
function masFrase() {
  const t = Date.now(), T = MAS.toques = [...(MAS.toques ?? []).filter(x => t - x < 5000), t]; if (T.length > 3) { MAS.toques = []; return masSaca(MAS_COSQ); }
  if (!MAS.dijoH || t - MAS.dijoH > 36e5) { const H = MAS_HORA.filter(h => masAhora(h)); if (H.length) { MAS.dijoH = t; return H[Math.floor(Math.random() * H.length)]; } }
  return masSaca(MAS_FR);
}
const MAS_DIAS = [1, 2, 3, 4, 5, 6, 0], masDiaL = d => new Date(2024, 0, 7 + d).toLocaleDateString(LOC, { weekday: 'narrow' }), masDiaN = d => new Date(2024, 0, 7 + d).toLocaleDateString(LOC, { weekday: 'long' });
const masIco = (k, c = '') => `<svg class="ic${c ? ' ' + c : ''}" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const MAS_CSS = `#masFab { position:fixed; left:calc(14px + env(safe-area-inset-left)); bottom:calc(14px + env(safe-area-inset-bottom)); z-index:60; width:84px; height:81px; min-height:0; padding:0; border:0 !important; background:none !important; box-shadow:none !important; transform-origin:50% 100%; transition:translate .3s var(--ease), rotate .3s var(--ease), opacity .2s; -webkit-tap-highlight-color:transparent; }
body:has(.avN.avBr) #masFab { opacity:0; pointer-events:none; }   /* está arriba, dando el aviso */
#masFab .mas { width:100%; height:100%; display:block; overflow:visible; pointer-events:none; }
#masFab:focus-visible { outline:2px solid var(--acc); outline-offset:2px; border-radius:18px; }
body.vFull #masFab, body.vFull #masGlobo { display:none; }
body.fabMini #masFab:not(:has(~ :is(#masGlobo, #rcTip))) { translate:-46px 4px; rotate:12deg; }
#masGlobo { position:fixed; left:calc(14px + env(safe-area-inset-left)); bottom:calc(104px + env(safe-area-inset-bottom)); z-index:62; width:max-content; max-width:min(300px, calc(100vw - 100px)); padding:12px 38px 12px 14px; border-radius:18px 18px 18px 6px; background:var(--card); color:var(--tx); border:1px solid color-mix(in srgb, var(--acc) 45%, transparent); box-shadow:0 12px 32px rgba(0,0,0,.38); transition:opacity .2s, translate .2s; }
#masGlobo p { margin:0; font-size:15px; line-height:1.4; } #masGlobo .masGb { margin-top:8px; min-height:40px; padding:6px 14px; font-size:14px; }
.masGx { position:absolute; top:4px; right:4px; width:34px; height:34px; min-height:0 !important; padding:0 !important; display:grid; place-items:center; background:none !important; border:0 !important; color:var(--mut); } .masGx .ic { width:16px; height:16px; }
.masOps { display:grid; grid-template-columns:1fr 1fr; gap:6px; margin:10px -26px 0 0; } .masOps button { display:flex; align-items:center; gap:7px; min-height:44px; padding:6px 9px; font-size:13px; line-height:1.2; font-weight:500; text-align:left; white-space:normal; border-radius:12px; background:var(--raise); border:1px solid var(--line); color:var(--tx); } .masOps .ic { flex:none; width:18px; height:18px; color:var(--acc); } .masOps button:first-child { border-color:color-mix(in srgb, var(--acc) 55%, transparent); }
#masGlobo .masToca { margin-top:4px; font-size:13px; color:var(--acc); } #masGlobo.bien { max-width:min(330px, calc(100vw - 84px)); } #masGlobo.bien > p:first-of-type { min-height:42px; } #masGlobo.bien .masOps { margin-top:14px; }
#masGlobo.fuera { opacity:0; translate:0 8px; }
@media (max-width:860px) { #masFab { left:calc(8px + env(safe-area-inset-left)); bottom:calc(74px + env(safe-area-inset-bottom)); } #masGlobo { left:calc(10px + env(safe-area-inset-left)); bottom:calc(162px + env(safe-area-inset-bottom)); } }
#masDlg { padding:0 !important; width:min(520px, calc(100vw - 20px)); max-width:none; max-height:calc(100dvh - 28px); border-radius:var(--r-l) !important; overflow:hidden; }
#masDlg[open] { display:flex; flex-direction:column; }
.masCab { display:flex; align-items:center; gap:4px; padding:26px 44px 10px 6px; border-bottom:1px solid var(--line); background:radial-gradient(70% 120% at 14% 60%, color-mix(in srgb, var(--acc) 16%, transparent), transparent); flex:none; }
.masCab .masYo { flex:none; width:122px; height:118px; padding:0; min-height:0; background:none !important; border:0 !important; box-shadow:none !important; transform-origin:50% 100%; } .masYo .mas { width:100%; height:100%; display:block; overflow:visible; pointer-events:none; }
.masDice { position:relative; min-width:0; padding:10px 14px; border-radius:16px 16px 16px 5px; background:var(--raise); border:1px solid var(--line); } .masDice h2 { margin:0 0 2px !important; font-size:13px !important; color:var(--acc) !important; text-transform:none !important; letter-spacing:0 !important; } .masDice h2::before { display:none !important; } .masDice p { margin:0; font-size:15px; line-height:1.4; }
#masDlg > .masGx { top:8px; right:8px; } #masDlg > #masMudo { top:50px; } #masDlg > .masGx .ic { width:20px; height:20px; } #masGlobo .masOye { top:36px; color:var(--acc); } #masGlobo .masOye .ic { width:18px; height:18px; } #masGlobo:has(.masOye) { min-height:76px; }
.masVs { display:grid; gap:0; } .masVn { flex:none; width:26px; height:26px; border-radius:50%; display:grid; place-items:center; font-size:14px; background:color-mix(in srgb, var(--acc) 18%, transparent); color:var(--acc); } .masVb > .ic:last-child { flex:none; width:20px; height:20px; color:var(--acc); opacity:0; } .masVb[aria-pressed=true] { border-color:var(--acc); } .masVb[aria-pressed=true] > .ic:last-child { opacity:1; } .masVb > .ic:first-child { width:26px; height:22px; color:var(--mut); }
.masCue { overflow:auto; padding:14px 14px calc(16px + env(safe-area-inset-bottom)); overscroll-behavior:contain; }
.masCue h3 { margin:16px 2px 8px; font-size:14px; } .masCue h3:first-child { margin-top:0; }
.masF { display:flex; align-items:center; gap:12px; width:100%; min-height:56px; padding:10px 12px; margin:0 0 8px; text-align:left; border-radius:14px; background:var(--raise); border:1px solid var(--line); color:var(--tx); font-weight:400; }
.masF > .ic:first-child { flex:none; width:22px; height:22px; color:var(--acc); } .masF span { flex:1; min-width:0; font-size:15px; line-height:1.35; } .masF small { display:block; color:var(--mut); font-size:13px; } .masF em { flex:none; font-style:normal; font-weight:600; font-size:14px; color:var(--acc); }
.masF.ok { min-height:40px; padding:6px 12px; background:none; border-color:transparent; color:var(--mut); } .masF.ok span { font-size:14px; }
.masBar { height:6px; border-radius:3px; background:var(--line); overflow:hidden; margin:0 2px 10px; } .masBar i { display:block; height:100%; border-radius:3px; background:linear-gradient(90deg, var(--acc), var(--cyan)); }
.masTr { display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; margin-top:14px; } .masTr button { display:grid; justify-items:center; align-content:start; gap:6px; padding:12px 6px; font-size:13px; line-height:1.25; border-radius:14px; font-weight:500; white-space:normal; } .masTr .ic { width:22px; height:22px; color:var(--acc); }
.masRopa { display:grid; grid-template-columns:repeat(auto-fill, minmax(94px, 1fr)); gap:8px; } .masRopa button { position:relative; display:grid; justify-items:center; gap:4px; min-width:0; padding:8px 4px 9px; border-radius:16px; background:var(--raise); border:1.5px solid var(--line); color:var(--tx); font-size:13px; line-height:1.2; font-weight:500; white-space:normal; } .masRopa button > svg:first-child { width:78px; height:114px; pointer-events:none; } .masRopa .ic { position:absolute; top:6px; right:6px; width:20px; height:20px; padding:3px; border-radius:50%; background:var(--acc); color:var(--onacc); opacity:0; } .masRopa [aria-pressed=true] { border-color:var(--acc); background:color-mix(in srgb, var(--acc) 12%, var(--raise)); } .masRopa [aria-pressed=true] .ic { opacity:1; }
.masMv button { min-height:40px; }
#masDlg.sin :is(.masYo, #masMudo, #masAtras) { display:none; } #masDlg.sin .masCab { padding:20px 52px 14px 14px; } #masDlg.sin .masDice { padding:0; background:none; border:0; }
.masR.masTen { border:1px solid var(--line); border-radius:14px; background:var(--raise); padding:10px 12px; margin:0 0 14px; }
#meMMas { display:flex !important; align-items:center; justify-content:space-between; gap:10px; } #meMMas::after { content:''; flex:none; width:42px; height:25px; border-radius:13px; background:radial-gradient(circle at 12.5px 50%, #fff 9px, transparent 9.6px) var(--line2); transition:background-color .2s; } #meMMas[aria-checked=true]::after { background:radial-gradient(circle at 29.5px 50%, #fff 9px, transparent 9.6px) var(--acc); }
.masTen input[type=checkbox] { appearance:none; order:2; width:42px !important; height:25px !important; border:0; border-radius:13px; background:radial-gradient(circle at 12.5px 50%, #fff 9px, transparent 9.6px) var(--line2); } .masTen input[type=checkbox]:checked { background:radial-gradient(circle at 29.5px 50%, #fff 9px, transparent 9.6px) var(--acc); } .masTen label { justify-content:space-between; }
#masDlg.arm .masCab { padding:46px 44px 10px 24px; gap:6px; } #masDlg.arm .masYo { width:158px; height:152px; }
.masR { display:flex; align-items:center; gap:10px; min-height:48px; padding:4px 2px; border-bottom:1px solid var(--line); font-size:15px; } .masR label { flex:1; min-width:0; display:flex; align-items:center; gap:10px; margin:0; font-size:15px; color:var(--tx); } .masR input[type=checkbox] { flex:none; width:20px; height:20px; min-height:0; margin:0; } .masR input[type=time] { flex:none; width:auto; min-height:38px; margin:0; padding:4px 8px; } .masR small { display:block; color:var(--mut); font-size:13px; line-height:1.3; }
.masQuita { flex:none; width:40px; min-height:40px !important; padding:0 !important; display:grid; place-items:center; background:none !important; border:0 !important; color:var(--mut); }
.masEst { display:flex; gap:10px; align-items:flex-start; padding:12px; border-radius:14px; background:var(--raise); border:1px solid var(--line); font-size:14px; line-height:1.4; } .masEst > .ic { flex:none; width:22px; height:22px; color:var(--acc); } .masEst p { margin:0; } .masEst .row { margin:8px 0 0; }
.masDd { display:flex; gap:6px; margin:10px 0; } .masDd button { flex:1; min-width:0; min-height:42px; padding:0; border-radius:12px; font-size:14px; text-transform:uppercase; } .masDd button.on { background:var(--acc); color:var(--onacc); border-color:var(--acc); }
.masNvo { display:grid; gap:8px; padding:12px; border-radius:14px; border:1px dashed var(--line2); margin-top:10px; } .masNvo .row { margin:0; align-items:center; } .masNvo .row input[type=time] { flex:0 0 auto; width:auto; }
.masMsg { min-height:1em; margin:8px 2px 0; font-size:14px; color:var(--mut); }
.rcCab .rcMas, .rcBur .rcMas { flex:none; } .rcMas .mas { display:block; overflow:visible; } .rcCab .rcMas .mas { width:72px; height:69px; } .rcBur .rcMas { float:left; margin:-4px 8px 0 -6px; } .rcBur .rcMas .mas { width:58px; height:56px; }
html[data-tema="claro"] #masGlobo { box-shadow:0 12px 32px rgba(16,40,32,.18); }
@media (prefers-reduced-motion:no-preference) {
  #masFab { animation:masLlega .25s ease-out backwards; } #masGlobo { animation:masGlobo .3s cubic-bezier(.2,1.3,.4,1) backwards; transform-origin:20px 100%; }
}
@keyframes masLlega { from { opacity:0; } } @keyframes masGlobo { from { opacity:0; transform:scale(.7); } }`;

function masCrea() {
  if (MAS.dlg) return MAS.dlg; const d = document.createElement('dialog'); d.id = 'masDlg'; d.setAttribute('aria-labelledby', 'masTit'); d.setAttribute('translate', 'no');
  d.innerHTML = `<div class="masCab"><button type="button" class="masYo" aria-label="${mL('Tocar a', 'Tap', 'Tocar no')} ${MAS_N}"></button><div class="masDice"><h2 id="masTit">${MAS_N}</h2><p id="masTx" aria-live="polite"></p></div></div><button type="button" class="masGx" aria-label="${mL('Cerrar', 'Close', 'Fechar')}">${masIco('no')}</button><button type="button" class="masGx" id="masMudo"></button><div class="masCue" id="masCue"></div>`;
  document.body.append(d); MAS.dlg = d;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.masCab + .masGx')) d.close(); });   // tocar fuera cierra
  d.querySelector('.masYo').onclick = () => { const f = masFrase(); masPon(mL(...f), f[3]); if (typeof sonido === 'function' && !BVOZ.habla) sonido('despegue'); };
  d.addEventListener('close', () => { masCalla(); masPose(); masHabla(); }); d.querySelector('#masMudo').onclick = () => { if (MAS.cfg.voz !== 'no') { masCalla(); masGuarda({ voz0: MAS.cfg.voz, voz: 'no' }); } else { masGuarda({ voz: MAS.cfg.voz0 || 'christian' }); masVoz(mL('Aquí estoy.', 'Here I am.', 'Estou aqui.'), masYoEl); } masMudo(); if (MAS.v === 'op') masOpV(true); };
  return d;
}
// mas: lo que añade solo en voz alta (lo primero de la lista, que ya está escrito debajo)
const masYoEl = () => MAS.dlg.querySelector('.masYo'), masPon = (t, p, mas = '') => { $('#masTx').textContent = t; masMudo(); masCalla(); masGesto(masYoEl(), p, masTarda(t)); masVoz(mas ? t + ' ' + mas : t, masYoEl); };
const masMudo = () => { const b = $('#masMudo'), on = MAS.cfg.voz !== 'no'; if (!b) return; b.innerHTML = masIco(on ? 'voz' : 'mudo'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? mL('Quitarle la voz', 'Mute him', 'Tirar a voz') : mL('Darle voz', 'Unmute him', 'Dar voz')); };
function masAbre(v = 'hoy') { const d = masCrea(); if (!MAS.cfg.on) v = 'rec'; d.classList.toggle('sin', !MAS.cfg.on); $('#masTit').textContent = MAS.cfg.on ? MAS_N : mL('Mis recordatorios', 'My reminders', 'Meus lembretes'); $('#masGlobo')?.remove(); if (!d.open) { d.showModal(); if (typeof sonido === 'function') sonido('fabAbre'); } masVe(v); d.querySelector(MAS.cfg.on ? '.masYo' : '.masGx').focus({ preventScroll: true }); }
function masVe(v) { masCrea(); if (!MAS.dlg.open) MAS.dlg.showModal(); MAS.sale?.(); MAS.sale = null; MAS.v = v; MAS.dlg.classList.toggle('arm', v === 'arm'); ({ hoy: masHoyV, rec: masRecV, op: masOpV, arm: masArmV, oido: llaVista, oirme: llaPrueba })[v](); $('#masCue').scrollTop = 0; }
const masSale = f => () => { MAS.dlg.close(); f?.(); };
const masVolver = () => `<button type="button" class="asisLnk" id="masAtras">‹ ${mL('Volver', 'Back', 'Voltar')}</button>`;

function masHoyV() {
  const P = masPend(), K = masCamino(), falta = K.filter(x => !x[0]), D = falta.length ? null : masDescubre(), c = $('#masCue'), F = [];
  const fila = (ic, t, b, f, s = '') => `<button type="button" class="masF" data-mf="${F.push(f) - 1}">${masIco(ic)}<span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span><em>${esc(b)}</em></button>`;
  masPon(P.length ? mL(`Esto es lo que hay para hoy${masNombre()}.`, `Here’s what’s on today${masNombre()}.`, `Isto é o que há para hoje${masNombre()}.`) : falta.length ? mL('Vamos paso a paso. Te llevo yo.', 'Let’s go step by step. I’ll take you there.', 'Vamos passo a passo. Eu levo você.') : mL('Todo al día. ¿Exploramos algo nuevo?', 'All caught up. Shall we explore something new?', 'Tudo em dia. Vamos explorar algo novo?'), P[0]?.[4] ?? 'saluda', P.slice(0, 2).map(x => x[1].replace(/[.!?]?$/, '.')).join(' '));
  c.innerHTML = (P.length ? `<h3>${mL('Para hoy', 'Today', 'Para hoje')}</h3>${P.slice(0, 5).map(x => fila(x[0], x[1], x[2], x[3])).join('')}` : '')
    + (falta.length ? `<h3>${mL('Tu camino en Ímpetu', 'Your path in Ímpetu', 'Seu caminho no Ímpetu')} · ${K.length - falta.length}/${K.length}</h3><div class="masBar"><i style="width:${Math.round((K.length - falta.length) / K.length * 100)}%"></i></div>`
      + falta.slice(0, 2).map((x, i) => fila(i ? 'circulo' : 'flecha', x[1], i ? '' : mL('Ir', 'Go', 'Ir'), x[2], i ? '' : mL('Lo siguiente', 'Next up', 'O próximo passo'))).join('') : '')
    + (D ? `<h3>${mL('Hoy te enseño', 'Today I’ll show you', 'Hoje mostro a você')}</h3>${fila(D.ic, T(D.t), mL('Abrir', 'Open', 'Abrir'), () => masTool(D.t), T(D.d))}` : '')
    + `<div class="masTr"><button type="button" data-mf="${F.push(() => chaAbre()) - 1}">${masIco('mic')}${mL('Hablar contigo', 'Talk to you', 'Falar com você')}</button><button type="button" data-mf="${F.push(() => typeof rcManual === 'function' && setTimeout(rcManual, 60)) - 1}">${masIco('brujula')}${mL('Explícame esta pantalla', 'Explain this screen', 'Explique esta tela')}</button><button type="button" id="masRec">${masIco('campana')}${mL('Mis recordatorios', 'My reminders', 'Meus lembretes')}</button><button type="button" id="masArm">${masIco('armario')}${mL('Mis trajes y mis trucos', 'My outfits and tricks', 'Minhas roupas e truques')}</button></div>`
    + `<p style="margin:14px 0 0;text-align:center"><button type="button" class="asisLnk" id="masOp">${mL('Ajustes de', 'Settings for', 'Ajustes do')} ${MAS_N}</button> · <button type="button" class="asisLnk" id="masNo">${mL('No quiero mascota', 'No mascot, please', 'Não quero mascote')}</button></p>`;
  c.querySelectorAll('[data-mf]').forEach(b => { const f = F[+b.dataset.mf]; b.onclick = masSale(f); });
  $('#masRec').onclick = () => masVe('rec'); $('#masArm').onclick = () => masVe('arm'); $('#masOp').onclick = () => masVe('op'); $('#masNo').onclick = () => masTiene(false);
}
// ---------- su armario: los trajes (brinco-trajes.js) y los movimientos (BRINCO.MUEVE). El traje queda guardado y lo lleva en toda la app, en la ventana flotante y suelto ----------
const MAS_SINT = ['Así salí de fábrica. ¡Y me encanta!', 'This is how I left the factory. And I love it!', 'Foi assim que saí de fábrica. E eu adoro!'];
function masArmV() {
  const c = $('#masCue'), R = BRINCO.trajes, puesto = BRINCO.traje, S = BRINCO.foto('reposo', 0);
  masPon(mL('Este es mi armario. ¿Qué me pongo hoy?', 'This is my wardrobe. What shall I wear today?', 'Este é o meu armário. O que eu visto hoje?'), 'presume');
  c.innerHTML = `<p style="margin:0 0 6px">${masVolver()}</p><h3>${mL('Trajes', 'Outfits', 'Roupas')}</h3><div class="masRopa">${['', ...Object.keys(R)].map(k => `<button type="button" data-mtj="${k}" aria-pressed="${k === puesto}">${BRINCO.pinta(S, 'aria-hidden="true"', '18 -26 164 240', k)}<span>${k ? mL(...R[k].n) : mL('Sin traje', 'No outfit', 'Sem roupa')}</span>${masIco('ok')}</button>`).join('')}</div>`
    + `<h3>${mL('Movimientos', 'Moves', 'Movimentos')}</h3><p class="mut" style="margin:-4px 2px 8px;font-size:13px">${mL('Toca uno y míralo arriba.', 'Tap one and watch him up top.', 'Toque em um e veja lá em cima.')}</p><div class="asisChips masMv">${BRINCO.MUEVE.map(([k, ...n]) => `<button type="button" data-mmv="${k}">${mL(...n)}</button>`).join('')}</div>`;
  $('#masAtras').onclick = () => masVe('hoy');
  c.querySelectorAll('[data-mtj]').forEach(b => b.onclick = () => { const k = b.dataset.mtj; masGuarda({ traje: BRINCO.viste(k) }); c.querySelectorAll('[data-mtj]').forEach(x => x.setAttribute('aria-pressed', x === b)); masPon(mL(...(R[k]?.d ?? MAS_SINT)), R[k]?.g ?? 'giro'); if (typeof sonido === 'function' && !BVOZ.habla) sonido('despegue'); });
  c.querySelectorAll('[data-mmv]').forEach(b => b.onclick = () => masGesto(masYoEl(), b.dataset.mmv));
}
function masRecV() {
  const R = MAS.rec, c = $('#masCue'), on = masNat.on() || !!pushCfg(), puede = masNat.P || PN || !NATIVE, coachP = masEnt(), nv = MAS.nv ??= { t: '', h: '18:00', d: [1, 3, 5] };
  masPon(!MAS.cfg.on ? mL('Te llegan aunque no tengas la mascota.', 'You get them even without the mascot.', 'Eles chegam mesmo sem o mascote.') : on ? mL('Yo te aviso, también con la app cerrada.', 'I’ll let you know, even with the app closed.', 'Eu aviso você, mesmo com o app fechado.') : mL('¿Qué quieres que te recuerde?', 'What should I remind you of?', 'O que você quer que eu lembre?'), 'aviso');
  const fila = (k, t, s, h) => `<div class="masR"><label><input type="checkbox" data-mr="${k}"${R[k] ? ' checked' : ''}><span>${t}<small>${s}</small></span></label>${h ? `<input type="time" data-mh="${h}" value="${esc(R[h])}" aria-label="${mL('Hora', 'Time', 'Hora')}">` : ''}</div>`;
  const dias = o => o.una ? new Date(o.una + 'T12:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }) : o.d.length === 7 ? mL('Todos los días', 'Every day', 'Todos os dias') : MAS_DIAS.filter(d => o.d.includes(d)).map(d => new Date(2024, 0, 7 + d).toLocaleDateString(LOC, { weekday: 'short' }).replace('.', '')).join(', ');
  c.innerHTML = `<p style="margin:0 0 10px">${masVolver()}</p><div class="masEst">${masIco('campana')}<div><p>${on ? mL('Los avisos del teléfono están activados.', 'Phone notifications are on.', 'As notificações do celular estão ativadas.') : puede ? mL('Para recordarte cosas con la app cerrada necesito permiso para enviarte avisos.', 'To remind you with the app closed I need permission to send notifications.', 'Para lembrar você com o app fechado preciso de permissão para enviar notificações.') : mL('En esta versión de la app de Android solo puedo recordarte cosas con la app abierta. Con la app cerrada, desde la próxima actualización.', 'In this version of the Android app I can only remind you while the app is open. With the app closed, from the next update.', 'Nesta versão do app Android só posso lembrar você com o app aberto. Com o app fechado, a partir da próxima atualização.')}</p>${puede ? `<div class="row"><button type="button" id="masAct" class="mark set">${on ? mL('Ver un ejemplo en 8 segundos', 'See an example in 8 seconds', 'Ver um exemplo em 8 segundos') : mL('Activar avisos', 'Turn on notifications', 'Ativar notificações')}</button></div>` : ''}</div></div><p class="masMsg" id="masMsg" role="status"></p>`
    + `<h3>${mL('De tu plan', 'From your plan', 'Do seu plano')}</h3>`
    + fila('ses', coachP ? mL('La sesión de tus atletas', 'Your athletes’ session', 'A sessão dos seus atletas') : mL('Hora de entrenar', 'Time to train', 'Hora de treinar'), mL('Los días con sesión en el plan', 'On days with a planned session', 'Nos dias com sessão no plano'), 'sesH')
    + (coachP ? '' : fila('reg', mL('Anotar la sesión', 'Log the session', 'Anotar a sessão'), mL('Si ese día no la has anotado', 'If you haven’t logged it that day', 'Se você ainda não anotou nesse dia'), 'regH'))
    + fila('comp', mL('Víspera de competición', 'Day before a competition', 'Véspera de competição'), mL('La maleta, a las 6 de la tarde', 'Pack your bag, at 6 PM', 'A mala, às 18h'))
    + (coachP ? '' : fila('test', mL('Volver a medir el salto', 'Test your jump again', 'Medir o salto de novo'), mL('Cuando llevas unas semanas sin medirlo', 'When it’s been a few weeks', 'Quando faz algumas semanas')))
    + fila('dormir', mL('Hora de dormir', 'Bedtime', 'Hora de dormir'), mL('Cada noche', 'Every night', 'Toda noite'), 'dormirH')
    + `<h3>${mL('Los tuyos', 'Your own', 'Os seus')}</h3>` + R.own.map(o => `<div class="masR"><label><input type="checkbox" data-mo="${esc(o.id)}"${o.on !== false ? ' checked' : ''}><span>${esc(o.t)}<small>${esc(o.h)} · ${esc(dias(o))}</small></span></label><button type="button" class="masQuita" data-mq="${esc(o.id)}" aria-label="${mL('Quitar', 'Remove', 'Remover')} ${esc(o.t)}">${masIco('no')}</button></div>`).join('')
    + (R.own.length < 6 ? `<form class="masNvo" id="masNvo"><input type="text" id="masNt" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="${mL('Recuérdame…', 'Remind me to…', 'Lembre-me de…')}" aria-label="${mL('Qué recordar', 'What to remember', 'O que lembrar')}" value="${esc(nv.t)}"><div class="asisChips">${[mL('Tomar agua', 'Drink water', 'Beber água'), mL('Estirar 10 minutos', 'Stretch for 10 minutes', 'Alongar 10 minutos'), mL('Preparar la ropa de entrenar', 'Get my kit ready', 'Preparar a roupa de treino')].map(t => `<button type="button" data-mt="${esc(t)}">${esc(t)}</button>`).join('')}</div>`
      + `<div class="masDd" role="group" aria-label="${mL('Días', 'Days', 'Dias')}">${MAS_DIAS.map(d => `<button type="button" data-md="${d}" class="${nv.d.includes(d) ? 'on' : ''}" aria-pressed="${nv.d.includes(d)}" aria-label="${masDiaN(d)}">${masDiaL(d)}</button>`).join('')}</div><div class="row"><input type="time" id="masNh" value="${esc(nv.h)}" aria-label="${mL('Hora', 'Time', 'Hora')}"><button class="mark set" style="flex:1">${mL('Añadir', 'Add', 'Adicionar')}</button></div></form>` : '')
    + `<p class="mut" style="margin:12px 2px 0;font-size:13px">${mL('El resumen de la mañana y los avisos del equipo están en', 'The morning summary and team notifications are in', 'O resumo da manhã e os avisos da equipe estão em')} <button type="button" class="asisLnk" id="masMas">${mL('Avisos al teléfono', 'Phone notifications', 'Avisos no celular')}</button>.</p>`;
  const msg = t => $('#masMsg').textContent = t, re = () => { const y = c.scrollTop; masRecV(); c.scrollTop = y; };
  $('#masAtras').onclick = () => masVe('hoy'); $('#masMas').onclick = masSale(() => $('#meMPush').click());
  if ($('#masAct')) $('#masAct').onclick = async () => { const eraOn = on; msg(eraOn ? mL('Sal de la app o bloquea el teléfono: te aviso en 8 segundos.', 'Leave the app or lock your phone: I’ll notify you in 8 seconds.', 'Saia do app ou bloqueie o celular: aviso você em 8 segundos.') : mL('Activando…', 'Turning on…', 'Ativando…'));
    try { if (eraOn) await masPrueba(); else { await masActiva(); re(); } } catch (e) { msg(T(e.message)); } };
  c.querySelectorAll('[data-mr]').forEach(x => x.onchange = () => masRecGuarda({ [x.dataset.mr]: x.checked }));
  c.querySelectorAll('[data-mh]').forEach(x => x.onchange = () => { if (x.value) masRecGuarda({ [x.dataset.mh]: x.value }); });
  c.querySelectorAll('[data-mo]').forEach(x => x.onchange = () => { R.own.find(o => o.id === x.dataset.mo).on = x.checked; masRecGuarda({}); });
  c.querySelectorAll('[data-mq]').forEach(x => x.onclick = () => { masRecGuarda({ own: R.own.filter(o => o.id !== x.dataset.mq) }); re(); });
  const lee = () => { nv.t = $('#masNt').value; nv.h = $('#masNh').value; };
  c.querySelectorAll('[data-mt]').forEach(x => x.onclick = () => { $('#masNt').value = x.dataset.mt; lee(); });
  c.querySelectorAll('[data-md]').forEach(x => x.onclick = () => { const d = +x.dataset.md, i = nv.d.indexOf(d); i < 0 ? nv.d.push(d) : nv.d.splice(i, 1); x.classList.toggle('on', i < 0); x.setAttribute('aria-pressed', i < 0); });
  if ($('#masNvo')) $('#masNvo').onsubmit = e => { e.preventDefault(); lee(); const t = nv.t.trim();
    if (!t) return msg(mL('Escribe qué quieres que te recuerde.', 'Write what I should remind you of.', 'Escreva o que devo lembrar.')); if (!nv.d.length || !nv.h) return msg(mL('Elige la hora y al menos un día.', 'Choose a time and at least one day.', 'Escolha a hora e pelo menos um dia.'));
    masRecGuarda({ own: [...R.own, { id: uid(), t, h: nv.h, d: [...nv.d], on: true }] }); MAS.nv = null; re(); masPon(mL(`Hecho. Te lo recuerdo a las ${nv.h}.`, `Done. I’ll remind you at ${nv.h}.`, `Pronto. Lembro você às ${nv.h}.`), 'feliz'); masSalta(MAS.dlg.querySelector('.masYo')); };
}
// las voces para elegir: al tocar una, la dice con tu nombre y lo que toca hoy
const MAS_VOZ = [['christian', ['Christian', 'Christian', 'Christian'], ['Voz natural colombiana. Dice también números, horas y fechas; los nombres quedan escritos.', '', '']], ['tel', ['La de tu teléfono', 'Your phone’s voice', 'A do seu celular'], ['Dice todo, también tu nombre. Cambia según el teléfono.', 'Says everything, your name too. It depends on the phone.', 'Diz tudo, também seu nome. Muda conforme o celular.']], ['bips', ['Bips', 'Beeps', 'Bipes'], ['Idioma de robot, sin palabras', 'Robot talk, no words', 'Idioma de robô, sem palavras']], ['no', ['Sin voz', 'No voice', 'Sem voz'], ['Solo mueve la boca', 'He just moves his mouth', 'Só mexe a boca']]];
const masMuestra = () => `${mL('Hola', 'Hi', 'Oi')}${masNombre()}, ${mL('soy', 'I’m', 'sou o')} ${MAS_N}. ${(masPend()[0]?.[1] ?? mL('Todo al día', 'You’re all caught up', 'Tudo em dia')).replace(/[.!?]?$/, '.')} ${mL('¿Le damos?', 'Shall we?', 'Vamos nessa?')}`;
function masVocesV() {
  const son = typeof SND === 'undefined' || SND.on, sin = typeof BVOZ === 'object' && BVOZ.sinVoz(LANG);
  return `<h3>${mL('Mi voz', 'My voice', 'Minha voz')}</h3><p class="mut" style="margin:-4px 2px 8px;font-size:13px">${mL('Toca una para oírla y elegirla.', 'Tap one to hear it and choose it.', 'Toque em uma para ouvir e escolher.')}</p><div class="masVs">${MAS_VOZ.filter(([k]) => k !== 'christian' || masGrab()).map(([k, n, d], i) => `<button type="button" class="masF masVb" data-mv="${k}" aria-pressed="${masModo() === k}">${k === 'no' ? masIco('mudo') : `<b class="masVn">${i + 1}</b>`}<span>${mL(...n)}<small>${mL(...d)}</small></span>${masIco('ok')}</button>`).join('')}</div>`
    + (son ? '' : `<div class="masEst">${masIco('mudo')}<div><p>${mL('Los sonidos de la app están apagados, así que no me vas a oír.', 'The app’s sounds are off, so you won’t hear me.', 'Os sons do app estão desligados, então você não vai me ouvir.')}</p><div class="row"><button type="button" id="masSon">${mL('Activar los sonidos', 'Turn sounds on', 'Ativar os sons')}</button></div></div></div>`)
    + (masGrab() ? `<p class="mut" style="margin:0 2px 8px;font-size:13px">Voz creada con inteligencia artificial.</p>` : '')
    + (sin ? `<p class="mut" style="margin:0 2px 8px;font-size:13px">${mL('No encuentro una voz en español en este aparato. Mientras tanto, esa suena con bips.', 'I can’t find an English voice on this device. For now, that one uses beeps.', 'Não encontro uma voz em português neste aparelho. Por enquanto, essa usa bipes.')}</p>` : '');
}
function masOpV(callado) {
  const c = $('#masCue'), chk = (id, v, t, s) => `<div class="masR"><label><input type="checkbox" id="${id}"${v ? ' checked' : ''}><span>${t}<small>${s}</small></span></label></div>`;
  if (callado !== true) masPon(mL('Tú decides cómo y cuánto hablo.', 'You decide how, and how much, I talk.', 'Você decide como e quanto eu falo.'), 'normal');
  c.innerHTML = `<p style="margin:0 0 6px">${masVolver()}</p>` + chk('masOVer', MAS.cfg.on, mL(`Tener a ${MAS_N} en la app`, `Have ${MAS_N} in the app`, `Ter o ${MAS_N} no app`), mL('Sin él, tus recordatorios siguen. Lo recuperas en ⚙, arriba a la derecha.', 'Without him, your reminders stay on. Bring him back from ⚙, at the top right.', 'Sem ele, seus lembretes continuam. Você o recupera em ⚙, no canto superior direito.')).replace('class="masR"', 'class="masR masTen"') + (typeof llaAjuste === 'function' ? llaAjuste(chk) : '') + masVocesV() + (typeof chaAjuste === 'function' ? chaAjuste() : '') + `<h3>${mL('Cuándo', 'When', 'Quando')}</h3>` + chk('masOBien', MAS.cfg.bien, mL('Que dé la bienvenida al entrar', 'Let him welcome you when you come in', 'Que dê as boas-vindas ao entrar'), mL('Saluda y pregunta en qué ayuda al abrir la app, o al volver después de 10 minutos.', 'He says hello and asks how he can help when you open the app, or come back after 10 minutes.', 'Cumprimenta e pergunta em que ajudar ao abrir o app, ou ao voltar depois de 10 minutos.'))
    + (MAS.cfg.voz === 'no' || !MAS.cfg.bien ? '' : chk('masOBienV', MAS.cfg.bienV, mL('Que la diga en voz alta', 'Let him say it out loud', 'Que diga em voz alta'), mL('Sin tocarlo. En el navegador y en iPhone, suena al primer toque.', 'No tap needed. In the browser and on iPhone, it plays on your first tap.', 'Sem tocar nele. No navegador e no iPhone, toca no primeiro toque.')))
    + chk('masOHabla', MAS.cfg.habla, mL('Que comente lo que guardas', 'Let him comment on what you save', 'Que comente o que você salva'), mL('Aparece al guardar un salto o una sesión. Tus recordatorios siguen.', 'He pops up when you save a jump or a session. Your reminders stay on.', 'Aparece ao salvar um salto ou uma sessão. Seus lembretes continuam.'))
    + (MAS.cfg.voz === 'no' ? '' : chk('masOSola', MAS.cfg.sola, mL('Que diga en voz alta también lo demás', 'Let him say the rest out loud too', 'Que diga o resto em voz alta também'), mL('Comentarios y recordatorios con la app abierta. Apagado, salen escritos y lo tocas para oírlo.', 'Comments and reminders while the app is open. When off, they’re written and you tap to hear him.', 'Comentários e lembretes com o app aberto. Desligado, saem escritos e você toca para ouvir.')))
    + (masFl.puede() ? `<h3>${mL('Fuera de la app', 'Outside the app', 'Fora do app')}</h3><div class="masEst">${masIco('expandir')}<div><p>${mL(`En prueba: ${MAS_N} sale en una ventana pequeña que queda encima de tus otras apps y te dice lo próximo. Se cierra cuando quieras.`, `Trial: ${MAS_N} pops out in a small window that stays on top of your other apps and tells you what’s next. Close it any time.`, `Em teste: o ${MAS_N} sai em uma janela pequena que fica por cima dos outros apps e mostra o que vem a seguir. Feche quando quiser.`)}</p><div class="row"><button type="button" id="masFlo">${mL('Sacar a', 'Pop out', 'Soltar o')} ${MAS_N}</button></div></div></div><p class="masMsg" id="masMsg" role="status"></p>` : '');
  if (masSu.P) c.insertAdjacentHTML('beforeend', masSu.html(chk));
  $('#masAtras').onclick = () => masVe('hoy'); masSu.une(); if (typeof llaUne === 'function') llaUne(); if (typeof chaUne === 'function') chaUne();
  c.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { masCalla(); masGuarda({ voz: b.dataset.mv }); const y = c.scrollTop; masOpV(true); c.scrollTop = y; c.querySelector(`[data-mv="${MAS.cfg.voz}"]`).focus({ preventScroll: true }); masMudo(); const t = MAS.cfg.voz === 'no' ? mL('Vale, me quedo callado.', 'OK, I’ll keep quiet.', 'Certo, fico calado.') : masMuestra(); $('#masTx').textContent = t; masGesto(masYoEl(), MAS.cfg.voz === 'no' ? 'guino' : 'saluda', masTarda(t)); masVoz(t, masYoEl); });
  if ($('#masSon')) $('#masSon').onclick = () => { $('#meMSnd').click(); masOpV(true); }; if ($('#masOSola')) $('#masOSola').onchange = e => masGuarda({ sola: e.target.checked });
  $('#masOBien').onchange = e => { masGuarda({ bien: e.target.checked }); const y = c.scrollTop; masOpV(true); c.scrollTop = y; $('#masOBien').focus({ preventScroll: true }); }; if ($('#masOBienV')) $('#masOBienV').onchange = e => masGuarda({ bienV: e.target.checked });
  $('#masOHabla').onchange = e => masGuarda({ habla: e.target.checked }); $('#masOVer').onchange = e => masTiene(e.target.checked);
  if ($('#masFlo')) $('#masFlo').onclick = () => masFl.abre().then(() => MAS.dlg.close()).catch(() => $('#masMsg').textContent = mL('Este navegador no me dejó salir. Los recordatorios funcionan igual.', 'This browser didn’t let me out. Reminders still work.', 'Este navegador não me deixou sair. Os lembretes funcionam igual.'));
}

// ---------- ventana flotante (en prueba): un vídeo hecho con el dibujo, en imagen sobre imagen. En Android la tiene Chrome; la app instalada de Google Play no ----------
const masFl = { v: null, puede: () => !NATIVE && !!document.pictureInPictureEnabled && 'captureStream' in HTMLCanvasElement.prototype && 'requestPictureInPicture' in HTMLVideoElement.prototype,
  async abre() {
    if (masFl.v) return; const W = 360, H = 360, FPS = 8, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), I = {};
    // los cuadros de cada gesto se dibujan una vez y luego se pasan como una película
    await Promise.all((masBase() === 'duerme' ? ['descansa'] : ['guino', 'saluda', 'salta']).map(async p => I[p] = await Promise.all(BRINCO.cuadros(p, FPS).map(S => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(BRINCO.pinta(S, 'width="378" height="435"', '-26 -74 252 290')); })))));
    const lin = (t, n) => { const L = ['']; for (const w of t.split(' ')) (L.at(-1) + ' ' + w).trim().length > n ? L.push(w) : L[L.length - 1] = (L.at(-1) + ' ' + w).trim(); return L.length > 2 ? [L[0], L[1].slice(0, n - 1) + '…'] : L; };
    let n = 0; const pinta = () => { n++; const td = MAS.prox?.[0], h = td && new Date(td.at), txt = td && h - Date.now() < 864e5 ? `${h.toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' })} · ${td.texto}` : mL('Aquí estoy si me necesitas.', 'I’m here if you need me.', 'Estou aqui se precisar.');
      const pel = I.descansa ?? [...I.guino, ...I.guino, ...I.saluda, ...I.guino, ...I.salta];
      x.fillStyle = '#0f1615'; x.fillRect(0, 0, W, H); x.drawImage(pel[n % pel.length], 74, -6, 212, 244); x.fillStyle = '#f3f7f5'; x.font = '600 24px Inter, system-ui, sans-serif'; x.textAlign = 'center'; lin(txt, 28).forEach((l, i) => x.fillText(l, W / 2, 278 + i * 32)); };
    pinta(); const v = masFl.v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, srcObject: c.captureStream(FPS) }), t = setInterval(pinta, 1000 / FPS);
    const fin = () => { clearInterval(t); v.srcObject?.getTracks().forEach(k => k.stop()); masFl.v = null; };
    try { await v.play(); await v.requestPictureInPicture(); v.addEventListener('leavepictureinpicture', fin); } catch (e) { fin(); throw e; }
  } };

// ---------- suelto, encima de las otras apps y sin recuadro: solo en la app de Android que trae la pieza «BrincoSuelto» (rama brinco-pieza) ----------
// sale al dejar la app y se guarda al volver. Solo lleva sus frases y los recordatorios de la persona: nada de lesiones ni del equipo, porque se ve encima de todo
const masSu = { P: NATIVE && Capacitor.isPluginAvailable?.('BrincoSuelto') !== false ? Capacitor.Plugins?.BrincoSuelto ?? null : null, sig: '',
  cfg() {
    const x = MAS.prox?.[0], h = x && new Date(x.at), pr = x && h - Date.now() < 864e5 ? [[`${h.toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' })} · ${x.texto}`, 'aviso']] : [], di = L => L.map(d => [mL(...d), ...d.slice(3)]);
    return { traje: BRINCO.traje, modo: typeof SND === 'undefined' || SND.on ? masModo() : 'no', lang: LANG, voz: { es: 'es-US', en: 'en-US', pt: 'pt-BR' }[LANG] ?? 'es-US', paseo: MAS.cfg.pasea !== false, hola: mL('¡Hola! Aquí estoy.', 'Hi! I’m right here.', 'Oi! Estou aqui.'), prox: pr, frases: di(MAS_FR), horas: di(MAS_HORA), cosq: di(MAS_COSQ), coge: di(MAS_COGE), cae: di(MAS_CAE), rec: (MAS.prox ?? []).slice(0, 20).map(r => ({ at: r.at, t: r.texto })),
      txt: { abrir: mL('Abrir Ímpetu', 'Open Ímpetu', 'Abrir o Ímpetu'), guardar: mL('Guardar', 'Put away', 'Guardar'), aqui: mL('Suéltalo aquí', 'Drop him here', 'Solte aqui'), aviso: mL(`${MAS_N} está en tu pantalla`, `${MAS_N} is on your screen`, `O ${MAS_N} está na sua tela`), cuerpo: mL('Toca «Guardar» cuando no lo quieras fuera.', 'Tap “Put away” when you don’t want him out.', 'Toque em «Guardar» quando não o quiser fora.'), canal: mL(`${MAS_N} fuera de la app`, `${MAS_N} outside the app`, `${MAS_N} fora do app`), desc: mL(`${MAS_N}. Toca para que hable, arrastra para moverlo.`, `${MAS_N}. Tap to hear him, drag to move him.`, `${MAS_N}. Toque para ele falar, arraste para mover.`) } };
  },
  manda(ya) { if (!masSu.P) return; const cfg = masSu.cfg(), s = JSON.stringify([cfg, MAS.cfg.suelto, MAS.cfg.on]); if (s === masSu.sig && !ya) return; masSu.sig = s; return masSu.P.ajusta({ activo: !!MAS.cfg.suelto && MAS.cfg.on, cfg }).catch(() => { masSu.sig = ''; }); },
  html: chk => `<h3>${mL('Fuera de la app', 'Outside the app', 'Fora do app')}</h3>` + chk('masOSu', MAS.cfg.suelto, mL(`Que ${MAS_N} salga contigo`, `Let ${MAS_N} come along`, `Que o ${MAS_N} saia com você`), mL('Al dejar Ímpetu se queda encima de tus otras apps, sin recuadro. Tócalo para que hable y arrástralo para moverlo. Para guardarlo, llévalo abajo.', 'When you leave Ímpetu he stays on top of your other apps, with no frame. Tap to hear him, drag to move him. To put him away, drag him to the bottom.', 'Ao sair do Ímpetu ele fica por cima dos outros apps, sem moldura. Toque para ele falar e arraste para mover. Para guardar, leve-o para baixo.'))
    + (MAS.cfg.suelto ? chk('masOPas', MAS.cfg.pasea !== false, mL('Que pasee solo', 'Let him wander', 'Que passeie sozinho'), mL('Da unos brincos de vez en cuando.', 'He hops around now and then.', 'Dá uns pulinhos de vez em quando.')) : '') + '<p class="masMsg" id="masSuMsg" role="status"></p>',
  une() {
    if (!masSu.P || !$('#masOSu')) return; const c = $('#masCue'), re = () => { const y = c.scrollTop; masOpV(true); c.scrollTop = y; $('#masOSu')?.focus({ preventScroll: true }); }, di = (t, g = 'normal') => { const m = $('#masSuMsg'); if (m) m.textContent = t; masPon(t, g); };   // también en su globo, que siempre está a la vista
    $('#masOSu').onchange = async e => {
      if (!e.target.checked) { masGuarda({ suelto: false }); return re(); }
      e.target.disabled = true; di(mL('Busca Ímpetu en la lista, activa «Mostrar sobre otras apps» y vuelve aquí.', 'Find Ímpetu in the list, turn on “Display over other apps” and come back here.', 'Procure o Ímpetu na lista, ative «Sobrepor a outros apps» e volte aqui.'));
      masGuarda({ suPide: Date.now() });   // por si el teléfono cierra la app mientras está en los ajustes
      try { const r = await masSu.P.permiso(); masGuarda({ suPide: 0 }); if (!r.permiso) { re(); return di(mL('Sin ese permiso no puedo salir. Si Android no te deja activarlo, abre la información de la app Ímpetu, toca los tres puntos y elige «Permitir ajustes restringidos».', 'I can’t come out without that permission. If Android won’t let you turn it on, open Ímpetu’s app info, tap the three dots and choose “Allow restricted settings”.', 'Sem essa permissão não posso sair. Se o Android não deixar ativar, abra as informações do app Ímpetu, toque nos três pontos e escolha «Permitir configurações restritas».')); }
        await masSu.P.avisos().catch(() => {}); masGuarda({ suelto: true }); re(); di(mL('Listo. Sal de Ímpetu y voy contigo.', 'Done. Leave Ímpetu and I’ll come along.', 'Pronto. Saia do Ímpetu e eu vou com você.'), 'feliz'); }
      catch { re(); di(mL('Tu teléfono no me dejó salir.', 'Your phone didn’t let me out.', 'Seu celular não me deixou sair.')); }
    };
    if ($('#masOPas')) $('#masOPas').onchange = e => masGuarda({ pasea: e.target.checked });
  } };

// ---------- tener o no tener la mascota: ⚙, sus ajustes, su ventana y la pregunta de la primera vez ----------
// sin ella no sale, no habla ni se queda suelta, y sus avisos llegan firmados por Ímpetu. Los recordatorios de la persona siguen: se cambian en ⚙ › «Mis recordatorios»
function masTiene(on) {
  masGuarda({ on }); masCalla(); masPinta(); masProx(); masFirma();
  if (on) { masMenu(); MAS.dlg?.classList.remove('sin'); masDi({ t: mL('¡Volví! ¿Me extrañaste?', 'I’m back! Did you miss me?', 'Voltei! Sentiu minha falta?'), p: 'voltereta', ya: 1 }); return; }
  MAS.cola = []; if (masFl.v && document.pictureInPictureElement === masFl.v) document.exitPictureInPicture().catch(() => {});
  if (MAS.dlg?.open) MAS.dlg.close(); masMenu();
  avisoLlega([{ titulo: mL(`Ímpetu, sin ${MAS_N}`, `Ímpetu, without ${MAS_N}`, `Ímpetu, sem o ${MAS_N}`), cuerpo: mL('Tus recordatorios siguen. Toca aquí para traerlo de vuelta, o búscalo luego en ⚙.', 'Your reminders stay on. Tap here to bring him back, or find him later in ⚙.', 'Seus lembretes continuam. Toque aqui para trazer ele de volta, ou procure depois em ⚙.'), ir: 'home', fn: () => masTiene(true) }]);
}
const masMenu = () => { try { meClose(); } catch {} };   // si estaba abierto
const masFirma = () => { try { caches.open('saltolab-modelos').then(c => MAS.cfg.on ? c.delete('./__sinmas') : c.put('./__sinmas', new Response('1'))).catch(() => {}); } catch {} };   // lo lee sw.js: con la app cerrada no puede ver los ajustes

// ---------- en la pantalla ----------
function masPinta() {
  let b = $('#masFab'); const mb = $('#meMMas'); if (mb) { mb.textContent = mL(`${MAS_N}, la mascota`, `${MAS_N}, the mascot`, `${MAS_N}, o mascote`); mb.setAttribute('aria-checked', MAS.cfg.on); }
  const rb = $('#meMRec'); if (rb) { rb.textContent = mL('Mis recordatorios', 'My reminders', 'Meus lembretes'); rb.classList.toggle('hide', MAS.cfg.on); }
  if (!MAS.cfg.on) { b?.remove(); $('#masGlobo')?.remove(); return; }
  if (b) return; b = document.createElement('button'); b.id = 'masFab'; b.type = 'button'; b.setAttribute('translate', 'no'); b.setAttribute('aria-label', mL(`${MAS_N}, tu guía`, `${MAS_N}, your guide`, `${MAS_N}, seu guia`)); b.onclick = () => typeof chaAbre === 'function' ? chaAbre() : masAbre(); document.body.append(b); masPose(); if (masBase() === 'normal') BRINCO.de(b)?.haz('llega');
}
(() => {
  document.head.append(Object.assign(document.createElement('style'), { textContent: MAS_CSS }));
  const mb = $('#meMMas'); if (mb) { mb.setAttribute('translate', 'no'); mb.onclick = () => masTiene(!MAS.cfg.on); }
  if ($('#meMRec')) $('#meMRec').onclick = () => { meClose(); masAbre('rec'); };
  if (masNat.P) masNat.P.addListener('localNotificationActionPerformed', a => { const ir = a.notification?.extra?.ir; if (ir) masIr(ir); });
  masPinta(); MAS.cnt = masCuenta(); masProx(); if (!MAS.cfg.on) masFirma();
  if (masSu.P && MAS.cfg.suPide) { const ya = Date.now() - MAS.cfg.suPide < 6e5; masGuarda({ suPide: 0 }); if (ya) masSu.P.estado().then(r => r.permiso && masGuarda({ suelto: true })).catch(() => {}); }
  MAS.entra = true; setTimeout(masSaluda, 1700); setInterval(masReloj, 15000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { MAS.fuera = Date.now(); masEnvia().catch(() => {}); } else { if (MAS.fuera && Date.now() - MAS.fuera >= MAS_VUELVE) MAS.entra = MAS.vuelve = true; masPose(); masReloj(); masProx(); masSaluda(); masHabla(); } });
})();
