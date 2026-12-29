// ---------- Repaso, estándares del equipo y corrección corta: tres costumbres de los mejores entrenadores ----------
// Usa utilidades de app.js ($, esc, db, athlete, selfId, coach, perf, esCoach, dayKey, persist, stdOk, grpOrden, grpNom, LOC, mode) y de
// entreno.js (entIco, entDibuja). Se carga después de Hoy (MODS). Los textos van aquí en los tres idiomas.
// De dónde sale cada cosa (los temas con sus fuentes están en saber.js, área «Los mejores entrenadores»):
// - Repaso en tres preguntas: los repasos estructurados mejoran el rendimiento (Tannenbaum y Cerasoli 2013); habla primero el deportista,
//   se repasa también lo bueno y se termina con una acción (Orme 2025); justo después de competir, solo hechos (Pfaff 2016).
// - Estándares del equipo: conductas que el equipo escribe, no reglas con castigo (Krzyzewski; Summitt). Nunca ejercicio como castigo.
// - Corregir en 20 segundos: lo que se midió en las prácticas de John Wooden (Gallimore y Tharp 2004).
// Dónde se guarda: el repaso solo en este teléfono (saltolab_repaso). Los estándares van dentro del equipo (group.std), así que se
// sincronizan con el resto del equipo y cada atleta recibe los del suyo (coach().std). Solo los cambia el entrenador principal.
const rpL = (...a) => a[{ es: 0, en: 1, pt: 2 }[LANG] ?? 0] ?? a[0];
const RP_KEY = 'saltolab_repaso', RP_MAX = 12, RP = { v: 'rep', k: null, msg: '' };
const rpTx = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const rpLee = () => { try { const o = JSON.parse(localStorage.getItem(RP_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } };
const rpDe = k => (Array.isArray(rpLee()[k]) ? rpLee()[k] : []).filter(x => x && /^\d{4}-\d\d-\d\d$/.test(x.d) && rpTx(x.a, 100));
function rpPon(k, L) { const o = rpLee(); L.length ? o[k] = L.slice(-RP_MAX) : delete o[k]; try { localStorage.setItem(RP_KEY, JSON.stringify(o)); } catch (e) { logErr('sin espacio: ' + e.message); } }
const rpIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const rpFecha = d => new Date(d + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short' });

// ---------- de quién es el repaso ----------
const rpEsC = () => perf === 'coach' || esCoach();
const rpPrincipal = () => rpEsC() && !db.rol && !db.ro;
// la clave: el atleta repasa su sesión ('a:id'); el entrenador, la clase de un equipo ('g:id') o de todos sus atletas ('todos')
function rpClave(a = athlete()) {
  if (!a) return null;
  if (!rpEsC() || a.id === selfId()) return 'a:' + a.id;
  return db.groups.some(g => g.id === a.grp) ? 'g:' + a.grp : 'todos';
}
const rpClaveO = o => /^g:/.test(o?.para || '') && db.groups.some(g => 'g:' + g.id === o.para) ? o.para : o?.para === 'todos' ? 'todos' : null;   // la de una clase de equipo
const rpGrp = k => k?.startsWith('g:') ? db.groups.find(g => g.id === k.slice(2)) : null;
const rpNom = k => k?.startsWith('g:') ? grpNom(rpGrp(k)) : k === 'todos' ? rpL('Todos tus atletas', 'All your athletes', 'Todos os seus atletas') : '';
const rpStd = k => k?.startsWith('g:') ? stdOk(rpGrp(k)?.std) : k?.startsWith('a:') && !rpEsC() ? stdOk(coach()?.std) : [];
const rpUlt = k => rpDe(k).at(-1);
// ¿compite hoy? Entonces, solo hechos: el repaso a fondo queda para otro día
function rpCompite(k) {
  const td = dayKey(Date.now()), A = k?.startsWith('a:') ? [k.slice(2)] : k?.startsWith('g:') ? db.athletes.filter(a => a.grp === k.slice(2)).map(a => a.id) : db.athletes.map(a => a.id), S = new Set(A);
  return db.sessions.some(x => S.has(x.athlete) && x.type === 'Partido' && dayKey(x.date) === td) || db.plans.some(p => S.has(p.athlete) && p.type === 'Partido' && dayKey(p.date) === td);
}

// ---------- textos ----------
const RP_T = {
  rep: () => rpL('Repaso', 'Review', 'Revisão'), std: () => rpL('Estándares del equipo', 'Team standards', 'Padrões da equipe'),
  bien: () => rpL('¿Qué salió bien?', 'What went well?', 'O que deu certo?'), mej: () => rpL('¿Qué cambiarías?', 'What would you change?', 'O que você mudaria?'),
  acc: () => rpL('Una acción para la próxima vez', 'One action for next time', 'Uma ação para a próxima vez'),
  cerrar: () => rpL('Cerrar', 'Close', 'Fechar'),
};
// ideas de estándares: conductas que se ven. El equipo las cambia a sus palabras
const RP_IDEAS = () => [
  rpL('Llegamos 10 minutos antes.', 'We arrive 10 minutes early.', 'Chegamos 10 minutos antes.'),
  rpL('Siguiente jugada: tras un error, a lo que viene.', 'Next play: after a mistake, on to what comes.', 'Próxima jogada: depois de um erro, ao que vem.'),
  rpL('Escuchamos mirando a quien habla.', 'We listen looking at whoever is speaking.', 'Ouvimos olhando para quem fala.'),
  rpL('Animamos a quien falla.', 'We encourage whoever makes a mistake.', 'Apoiamos quem erra.'),
  rpL('Recogemos el material entre todos.', 'We all put the equipment away.', 'Guardamos o material entre todos.'),
  rpL('Decimos la verdad sobre cómo llegamos.', 'We tell the truth about how we feel today.', 'Dizemos a verdade sobre como chegamos.'),
  rpL('Sin excusas: decimos qué haremos distinto.', 'No excuses: we say what we will do differently.', 'Sem desculpas: dizemos o que faremos diferente.'),
];
// corregir en 20 segundos
const RP_COR = () => [
  rpL('Una sola cosa, en menos de 20 segundos, y que vuelvan a practicar.', 'One thing only, in under 20 seconds, and get them practising again.', 'Uma coisa só, em menos de 20 segundos, e que voltem a praticar.'),
  rpL('Muestra el gesto bien, imita el error que viste y muéstralo bien otra vez. Unos 3 segundos cada vez.', 'Show the move done right, imitate the error you saw, then show it right again. About 3 seconds each.', 'Mostre o gesto certo, imite o erro que viu e mostre certo outra vez. Uns 3 segundos cada vez.'),
  rpL('Di qué hacer, no qué evitar, en 1 o 2 palabras: «codo alto».', 'Say what to do, not what to avoid, in 1 or 2 words: “elbow high”.', 'Diga o que fazer, não o que evitar, em 1 ou 2 palavras: «cotovelo alto».'),
  rpL('Antes de corregir, pregunta: «¿qué notaste?».', 'Before correcting, ask: “what did you notice?”.', 'Antes de corrigir, pergunte: «o que você notou?».'),
  rpL('Al error, ánimo e instrucción. Sin gritos y nunca ejercicio como castigo.', 'For a mistake: encouragement plus instruction. No shouting, and never exercise as punishment.', 'Diante do erro, apoio e instrução. Sem gritos e nunca exercício como castigo.'),
];

// ---------- estilos ----------
function rpCss() {
  if ($('#rpCss')) return; const s = document.createElement('style'); s.id = 'rpCss';
  s.textContent = `
.rpHoy { margin-top:12px; } .rpHoy h3 { margin:0 0 4px; } .rpHoy p { margin:6px 0; } .rpHoy .rpEq { margin:0 0 6px; color:var(--mut); font-size:13.5px; }
.rpPen { border-left:3px solid var(--acc); padding:6px 10px; border-radius:0 8px 8px 0; background:color-mix(in srgb, var(--acc) 8%, transparent); }
.rpStd { margin:6px 0 2px; padding-left:22px; } .rpStd li { margin:3px 0; } .rpCor ol { margin:6px 0 8px; padding-left:22px; } .rpCor li { margin:4px 0; color:var(--tx); }
#rpDlg { width:min(560px, 100vw); max-width:none; height:min(820px, calc(100dvh - 24px)); max-height:none; padding:0; overflow:hidden; } #rpDlg[open] { display:flex; flex-direction:column; }
@media (max-width:640px) { #rpDlg#rpDlg { width:100vw; height:100dvh; margin:0; border:0; border-radius:0; inset:0; } }
.rpCab { flex:none; display:flex; align-items:center; gap:6px; padding:max(10px, env(safe-area-inset-top)) 10px 10px 16px; border-bottom:1px solid var(--line); } .rpTit { flex:1; min-width:0; } .rpTit h2 { display:block; margin:0; font-size:19px; }
.rpTit small { display:block; font-size:13px; color:var(--mut); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.rpCab button { flex:none; width:44px; height:44px; min-height:0; padding:0; display:grid; place-items:center; background:none; border:0; color:var(--mut); }
.rpCu { flex:1; overflow:auto; padding:12px 16px calc(20px + env(safe-area-inset-bottom)); } .rpCu > p { margin:0 0 10px; }
.rpCu label { display:block; margin:12px 0 0; font-weight:600; } .rpCu label small { display:block; font-weight:400; color:var(--mut); margin:2px 0 4px; font-size:13px; }
.rpCu textarea, .rpCu input[type=text] { display:block; width:100%; box-sizing:border-box; margin-top:4px; font:inherit; } .rpCu textarea { min-height:64px; resize:vertical; }
.rpCu .rpGo { margin-top:16px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; } .rpMsg { color:var(--ok); font-weight:600; margin:10px 0 0; } .rpErr { color:var(--bad); font-weight:600; margin:8px 0 0; }
.rpCu h3 { margin:22px 0 6px; font-size:16px; } .rpAnt { border-top:1px solid var(--line); padding:8px 0; } .rpAnt summary { cursor:pointer; display:flex; gap:8px; align-items:baseline; } .rpAnt summary small { color:var(--mut); flex:none; }
.rpAnt summary b { flex:1; min-width:0; font-weight:600; } .rpAnt p { margin:6px 0; } .rpAnt .rpSi { color:var(--ok); } .rpAnt .rpNo { color:var(--mut); }
.rpIdeas { display:flex; flex-wrap:wrap; gap:6px; margin:8px 0 0; } .rpIdeas button { padding:6px 10px; font-size:13.5px; text-align:left; }
.rpFila { display:flex; gap:8px; align-items:center; margin-top:8px; } .rpFila span { flex:none; width:20px; text-align:right; color:var(--mut); } .rpFila input { margin-top:0 !important; }
.rpAv { font-size:13.5px; color:var(--mut); border-top:1px solid var(--line); padding-top:10px; margin-top:16px !important; }`;
  document.head.append(s);
}

// ---------- tarjeta en Entrenador › Hoy ----------
function rpHoy(a) {
  const k = rpClave(a); if (!k) return ''; rpCss();
  const yo = k.startsWith('a:'), u = rpUlt(k), td = dayKey(Date.now()), S = rpStd(k), pen = u && u.ok == null && u.d < td, hoy = u?.d === td;
  const hecha = yo && db.sessions.some(x => x.athlete === a.id && dayKey(x.date) === td);
  let h = `<div class="entSes rpHoy" translate="no" data-rpk="${esc(k)}"><h3>${rpIco('comparar')}${yo ? rpL('Repaso de 2 minutos', '2-minute review', 'Revisão de 2 minutos') : rpL('Repaso y estándares del equipo', 'Team review and standards', 'Revisão e padrões da equipe')}</h3>`
    + (yo ? '' : `<p class="rpEq">${esc(rpNom(k))}</p>`);
  if (pen) h += `<p class="rpPen"><b>${yo ? rpL('Tu acción de la última vez', 'Your action from last time', 'Sua ação da última vez') : rpL('La acción del último repaso', 'The action from the last review', 'A ação da última revisão')}</b> <small class="mut">· ${esc(rpFecha(u.d))}</small><br>«${esc(u.a)}»</p>`
    + `<div class="vBtns izq"><button data-rp="ok:1">${rpIco('ok')}${yo ? rpL('La hice', 'I did it', 'Fiz') : rpL('Se cumplió', 'It was done', 'Foi cumprida')}</button><button data-rp="ok:0">${rpL('Todavía no', 'Not yet', 'Ainda não')}</button></div>`;
  else if (hoy) h += `<p>${rpIco('ok', 'ag')}${rpL('Repaso de hoy hecho. Para la próxima vez:', 'Today’s review is done. For next time:', 'Revisão de hoje feita. Para a próxima vez:')} «${esc(u.a)}»</p>`;
  else h += `<p class="mut">${yo ? rpL('Al terminar de entrenar: qué salió bien, qué cambiarías y una acción para la próxima vez.', 'When you finish training: what went well, what you would change and one action for next time.', 'Ao terminar o treino: o que deu certo, o que você mudaria e uma ação para a próxima vez.')
    : rpL('Al terminar la clase, cinco minutos con el equipo: qué salió bien, qué cambiarían y una acción para la próxima vez.', 'When the session ends, five minutes with the team: what went well, what they would change and one action for next time.', 'Ao terminar a aula, cinco minutos com a equipe: o que deu certo, o que mudariam e uma ação para a próxima vez.')}</p>`;
  if (S.length) h += `<p><b>${yo ? rpL('Los estándares de tu equipo', 'Your team’s standards', 'Os padrões da sua equipe') : rpL('Estándares del equipo', 'Team standards', 'Padrões da equipe')}</b></p><ol class="rpStd">${S.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  h += `<div class="vBtns izq"><button data-rp="rep"${hecha && !hoy && !pen ? ' class="mark set"' : ''}>${hoy ? (yo ? rpL('Ver mis repasos', 'See my reviews', 'Ver minhas revisões') : rpL('Ver los repasos', 'See the reviews', 'Ver as revisões')) : yo ? rpL('Hacer el repaso', 'Do the review', 'Fazer a revisão') : rpL('Repaso de la clase', 'Session review', 'Revisão da aula')}</button>`
    + (!yo && k !== 'todos' ? `<button data-rp="std">${S.length ? rpL('Estándares', 'Standards', 'Padrões') : rpL('Escribir los estándares', 'Write the standards', 'Escrever os padrões')}</button>` : '')
    + (typeof sabBoton === 'function' ? sabBoton('repaso') : '') + '</div></div>';
  return h;
}

// ---------- en la clase del entrenador: el estándar del día, la acción del último repaso y cómo corregir ----------
function rpClase(R) {
  rpCss(); const k = rpClaveO(R.o), S = rpStd(k), u = k && rpUlt(k), n = Math.floor(Date.now() / 864e5);
  return `<div translate="no"${k ? ` data-rpk="${esc(k)}"` : ''}>`
    + (S.length ? `<p class="entNota">${rpIco('bandera')}<b>${rpL('Estándar de hoy', 'Today’s standard', 'Padrão de hoje')}:</b> «${esc(S[n % S.length])}»</p>` : '')
    + (u ? `<p class="entNota">${rpIco('comparar')}<b>${rpL('Del último repaso', 'From the last review', 'Da última revisão')}</b> (${esc(rpFecha(u.d))}): «${esc(u.a)}»</p>` : '')
    + `<details class="entPaso clEns rpCor"><summary>${rpIco('coment')}<b>${rpL('Corregir en 20 segundos', 'Correct in 20 seconds', 'Corrigir em 20 segundos')}</b> <small class="mut">${rpL('Lo que se midió en las prácticas de John Wooden', 'What was measured in John Wooden’s practices', 'O que foi medido nos treinos de John Wooden')}</small></summary>`
    + `<ol>${RP_COR().map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="vBtns izq">${typeof sabBoton === 'function' ? sabBoton('wooden') : ''}${k ? `<button class="entMini" data-rp="rep">${rpL('Repaso de la clase', 'Session review', 'Revisão da aula')}</button>` : ''}</div></details></div>`;
}

// ---------- ventana ----------
function rpDlg() {
  rpCss(); let d = $('#rpDlg'); if (d) return d;
  d = document.createElement('dialog'); d.id = 'rpDlg'; d.setAttribute('translate', 'no'); d.setAttribute('aria-label', RP_T.rep());
  d.innerHTML = '<div class="rpCab"></div><div class="rpCu"></div>'; document.body.append(d);
  d.addEventListener('close', rpRefresca); d.addEventListener('submit', rpEnvia);
  return d;
}
const rpRefresca = () => { if (mode === 'entreno' && typeof entDibuja === 'function') entDibuja(); };
function rpAbre(v, k) {
  k ||= rpClave(); if (!k) return; if (v === 'std' && !k.startsWith('g:')) v = 'rep';
  Object.assign(RP, { v, k, msg: '' }); const d = rpDlg(); rpPinta(); if (!d.open) d.showModal(); d.querySelector('.rpCu').scrollTop = 0; rpTour();
}
function rpPinta() {
  const d = rpDlg(), k = RP.k, yo = k.startsWith('a:');
  d.querySelector('.rpCab').innerHTML = `<div class="rpTit"><h2>${RP.v === 'std' ? RP_T.std() : yo ? rpL('Repaso de la sesión', 'Session review', 'Revisão da sessão') : rpL('Repaso de la clase', 'Session review', 'Revisão da aula')}</h2>${yo ? '' : `<small>${esc(rpNom(k))}</small>`}</div>`
    + `<button type="button" data-rp="x" aria-label="${RP_T.cerrar()}">${rpIco('no')}</button>`;
  d.querySelector('.rpCu').innerHTML = RP.v === 'std' ? rpStdHtml(k) : rpRepHtml(k);
}
function rpRepHtml(k) {
  const yo = k.startsWith('a:'), L = rpDe(k), u = L.at(-1), td = dayKey(Date.now()), pen = u && u.ok == null && u.d < td, hoy = u?.d === td ? u : null, comp = rpCompite(k);
  let h = `<p>${yo ? rpL('Dos minutos al terminar. Empieza por lo bueno y acaba con una sola acción que dependa de ti.', 'Two minutes when you finish. Start with the good and end with a single action that depends on you.', 'Dois minutos ao terminar. Comece pelo que foi bom e acabe com uma única ação que dependa de você.')
    : rpL('Cinco minutos con el equipo. Primero hablan ellos: escribe lo que digan. Repasen también lo bueno y acaben con una sola acción.', 'Five minutes with the team. They speak first: write down what they say. Review the good things too and end with a single action.', 'Cinco minutos com a equipe. Primeiro falam eles: escreva o que disserem. Revisem também o que foi bom e acabem com uma única ação.')}</p>`;
  if (comp) h += `<p class="rpPen">${rpIco('trofeo')}${rpL('Hoy hubo competición: anota solo los hechos. El repaso a fondo, mañana y con calma.', 'There was a competition today: note the facts only. The deep review comes tomorrow, calmly.', 'Hoje teve competição: anote só os fatos. A revisão a fundo fica para amanhã, com calma.')}</p>`;
  if (pen) h += `<p class="rpPen"><b>${rpL('La acción de la última vez', 'The action from last time', 'A ação da última vez')}</b> <small class="mut">· ${esc(rpFecha(u.d))}</small><br>«${esc(u.a)}»</p><div class="vBtns izq"><button type="button" data-rp="ok:1">${rpIco('ok')}${yo ? rpL('La hice', 'I did it', 'Fiz') : rpL('Se cumplió', 'It was done', 'Foi cumprida')}</button><button type="button" data-rp="ok:0">${rpL('Todavía no', 'Not yet', 'Ainda não')}</button></div>`;
  h += `<form id="rpF" autocomplete="off"><label>1. ${RP_T.bien()}<textarea name="b" maxlength="160" placeholder="${yo ? rpL('Mantuve el ritmo en las últimas series', 'I kept the pace in the last sets', 'Mantive o ritmo nas últimas séries') : rpL('Se hablaron más en defensa', 'They talked more on defence', 'Falaram mais na defesa')}">${esc(hoy?.b ?? '')}</textarea></label>`
    + `<label>2. ${RP_T.mej()}<textarea name="m" maxlength="160" placeholder="${yo ? rpL('Calenté con prisa', 'I rushed the warm-up', 'Aqueci com pressa') : rpL('El último juego se alargó y llegaron cansados', 'The last game ran long and they got tired', 'O último jogo se alongou e chegaram cansados')}">${esc(hoy?.m ?? '')}</textarea></label>`
    + `<label>3. ${RP_T.acc()}<small>${rpL('Algo que se pueda ver y que dependa de ti, no del resultado.', 'Something you can see and that depends on you, not on the result.', 'Algo que se possa ver e que dependa de você, não do resultado.')}</small><input type="text" name="a" maxlength="100" required placeholder="${yo ? rpL('Llego 10 minutos antes para calentar', 'I arrive 10 minutes early to warm up', 'Chego 10 minutos antes para aquecer') : rpL('Empezamos con el juego y dejamos lo físico al final', 'We start with the game and leave fitness for the end', 'Começamos com o jogo e deixamos o físico para o fim')}" value="${esc(hoy?.a ?? '')}"></label>`
    + `<p class="rpErr" id="rpErr" role="alert" hidden></p><div class="rpGo"><button class="mark set">${hoy ? rpL('Guardar los cambios', 'Save changes', 'Salvar as mudanças') : rpL('Guardar el repaso', 'Save the review', 'Salvar a revisão')}</button>${typeof sabBoton === 'function' ? sabBoton('repaso') : ''}</div>`
    + (RP.msg ? `<p class="rpMsg" role="status">${rpIco('ok')}${esc(RP.msg)}</p>` : '') + '</form>';
  const A = L.filter(x => x !== hoy).reverse();
  if (A.length) h += `<h3>${rpL('Repasos anteriores', 'Earlier reviews', 'Revisões anteriores')}</h3>` + A.map(x => `<details class="rpAnt"><summary><small>${esc(rpFecha(x.d))}</small><b>${esc(x.a)}</b>${x.ok === 1 ? `<span class="rpSi">${rpIco('ok')}</span>` : x.ok === 0 ? `<small class="rpNo">${rpL('pendiente', 'pending', 'pendente')}</small>` : ''}</summary>`
    + (x.b ? `<p><b>${RP_T.bien()}</b> ${esc(x.b)}</p>` : '') + (x.m ? `<p><b>${RP_T.mej()}</b> ${esc(x.m)}</p>` : '') + `<button type="button" class="entMini" data-rp="del:${esc(x.d)}">${rpL('Borrar', 'Delete', 'Apagar')}</button></details>`).join('');
  h += `<p class="rpAv">${yo ? rpL('Tu repaso se guarda solo en este teléfono: tu entrenador no lo ve.', 'Your review is saved only on this phone: your coach doesn’t see it.', 'Sua revisão fica só neste celular: seu treinador não vê.')
    : rpL('El repaso se guarda solo en este teléfono. Con menores: corto, sin regaños y sin señalar a nadie delante del grupo.', 'The review is saved only on this phone. With minors: short, no scolding and nobody singled out in front of the group.', 'A revisão fica só neste celular. Com menores: curta, sem broncas e sem expor ninguém diante do grupo.')}</p>`;
  return h;
}
function rpStdHtml(k) {
  const g = rpGrp(k), S = stdOk(g?.std), ed = rpPrincipal(), I = RP_IDEAS();
  let h = `<p>${rpL('De 3 a 5 conductas que se puedan ver, escritas con tus jugadores y en sus palabras. No son reglas con castigo: son lo que este equipo hace siempre.', '3 to 5 behaviours you can see, written with your players in their own words. They aren’t rules with punishments: they are what this team always does.', 'De 3 a 5 condutas que se possam ver, escritas com seus jogadores e nas palavras deles. Não são regras com castigo: são o que esta equipe sempre faz.')}</p>`;
  if (!ed) return h + (S.length ? `<ol class="rpStd">${S.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : `<p class="mut">${rpL('Este equipo todavía no tiene estándares.', 'This team has no standards yet.', 'Esta equipe ainda não tem padrões.')}</p>`)
    + `<p class="rpAv">${rpL('Solo el entrenador principal puede cambiarlos.', 'Only the head coach can change them.', 'Só o treinador principal pode mudá-los.')}</p>`;
  h += `<form id="rpS" autocomplete="off">` + [0, 1, 2, 3, 4].map(i => `<div class="rpFila"><span>${i + 1}.</span><input type="text" name="s${i}" maxlength="90" aria-label="${rpL('Estándar', 'Standard', 'Padrão')} ${i + 1}" value="${esc(S[i] ?? '')}"></div>`).join('')
    + `<label>${rpL('Ideas para empezar', 'Ideas to start from', 'Ideias para começar')}<small>${rpL('Toca una para añadirla y cámbiala a las palabras del equipo.', 'Tap one to add it, then change it to the team’s words.', 'Toque em uma para adicionar e mude para as palavras da equipe.')}</small></label><div class="rpIdeas">${I.map((x, i) => `<button type="button" data-rp="idea:${i}">${esc(x)}</button>`).join('')}</div>`
    + `<p class="rpErr" id="rpErr" role="alert" hidden></p><div class="rpGo"><button class="mark set">${rpL('Guardar los estándares', 'Save the standards', 'Salvar os padrões')}</button>${typeof sabBoton === 'function' ? sabBoton('estandares') : ''}</div>`
    + (RP.msg ? `<p class="rpMsg" role="status">${rpIco('ok')}${esc(RP.msg)}</p>` : '') + '</form>';
  h += `<p class="rpAv">${rpL('Los atletas de este equipo los ven en su app, en Entrenador, y tú en cada clase. Si alguien no cumple, háblalo en privado y ese mismo día. Nunca vueltas ni flexiones como castigo.', 'This team’s athletes see them in their app, under Coach, and you see them in every session. If someone falls short, talk in private, the same day. Never laps or push-ups as punishment.', 'Os atletas desta equipe veem no app, em Treinador, e você em cada aula. Se alguém não cumprir, converse em particular e no mesmo dia. Nunca voltas nem flexões como castigo.')}</p>`;
  return h;
}

// ---------- guardar ----------
function rpEnvia(e) {
  e.preventDefault(); const f = e.target, k = RP.k, err = t => { const p = f.querySelector('#rpErr'); p.textContent = t; p.hidden = false; };
  if (f.id === 'rpF') {
    const b = rpTx(f.b.value, 160), m = rpTx(f.m.value, 160), a = rpTx(f.a.value, 100), td = dayKey(Date.now());
    if (!a) { err(rpL('Escribe una acción para la próxima vez.', 'Write one action for next time.', 'Escreva uma ação para a próxima vez.')); return f.a.focus(); }
    const L = rpDe(k), i = L.findIndex(x => x.d === td), r = { d: td, ...(b && { b }), ...(m && { m }), a }; if (i >= 0) { if (L[i].ok != null && L[i].a === a) r.ok = L[i].ok; L[i] = r; } else L.push(r);
    rpPon(k, L); RP.msg = rpL('Repaso guardado. La próxima vez te recordaré tu acción.', 'Review saved. Next time I’ll remind you of your action.', 'Revisão salva. Da próxima vez vou lembrar a sua ação.'); rpPinta(); rpRefresca();
  } else if (f.id === 'rpS') {
    const g = rpGrp(k); if (!g || !rpPrincipal()) return;
    const S = stdOk([0, 1, 2, 3, 4].map(i => f['s' + i].value));
    if (S.length) g.std = S; else delete g.std; g.u = Date.now(); persist();
    RP.msg = !S.length ? rpL('Estándares borrados.', 'Standards removed.', 'Padrões apagados.') : db.team ? rpL('Guardados. Tus atletas los verán cuando su app se sincronice.', 'Saved. Your athletes will see them when their app syncs.', 'Salvos. Seus atletas vão ver quando o app deles sincronizar.') : rpL('Guardados en este teléfono. Cuando invites a tus atletas, les llegarán.', 'Saved on this phone. When you invite your athletes, they will receive them.', 'Salvos neste celular. Quando você convidar seus atletas, eles vão receber.');
    rpPinta(); rpRefresca();
  }
}
document.addEventListener('click', e => {
  if (e.target.closest?.('[data-sabgo]')) return void $('#rpDlg')?.close();   // «Abrir» de un tema lleva a otra pantalla: esta ventana no se queda encima
  const b = e.target.closest?.('[data-rp]'); if (!b) return;
  const [q, x] = b.dataset.rp.split(':'), k = $('#rpDlg')?.open ? RP.k : b.closest('[data-rpk]')?.dataset.rpk || rpClave();
  if (q === 'x') return $('#rpDlg')?.close();
  if (q === 'rep' || q === 'std') return rpAbre(q, k);
  if (q === 'ok') { const L = rpDe(k), u = L.at(-1); if (!u) return; u.ok = +x ? 1 : 0; rpPon(k, L); if ($('#rpDlg')?.open) { RP.msg = ''; rpPinta(); } return rpRefresca(); }
  if (q === 'del') { rpPon(k, rpDe(k).filter(r => r.d !== x)); RP.msg = ''; rpPinta(); return rpRefresca(); }
  if (q === 'idea') { const I = [...b.closest('form').querySelectorAll('.rpFila input')], t = RP_IDEAS()[+x], v = I.find(i => !i.value.trim());
    if (I.some(i => i.value.trim() === t)) return; if (v) { v.value = t; v.focus(); } else { const p = $('#rpErr'); p.textContent = rpL('Ya hay 5. Borra uno para añadir otro.', 'There are already 5. Clear one to add another.', 'Já há 5. Apague um para adicionar outro.'); p.hidden = false; } }
});

// ---------- explicación de primera vez ----------
function rpTour() { if (typeof RCT !== 'object' || typeof RC_DLG !== 'object' || typeof rcMira !== 'function') return;
  RC_DLG.rpDlg = 'repaso'; RCT.repaso ??= { t: rpL('Repaso y estándares', 'Review and standards', 'Revisão e padrões'), ic: 'comparar',
    f: rpL('Un repaso corto al terminar y, en equipo, los estándares que escriben juntos.', 'A short review when you finish and, as a team, the standards you write together.', 'Uma revisão curta ao terminar e, em equipe, os padrões que escrevem juntos.'),
    q: rpL('Un repaso corto después de entrenar y los estándares que el equipo escribe.', 'A short review after training and the standards the team writes.', 'Uma revisão curta depois do treino e os padrões que a equipe escreve.'),
    s: rpL('Aprender de cada sesión: los grupos que repasan lo que hicieron rinden más.', 'Learning from every session: groups that review what they did perform better.', 'Aprender com cada sessão: os grupos que revisam o que fizeram rendem mais.'),
    u: rpL('Hazlo al terminar, en dos a cinco minutos. La próxima vez verás tu acción antes de empezar.', 'Do it when you finish, in two to five minutes. Next time you’ll see your action before you start.', 'Faça ao terminar, em dois a cinco minutos. Da próxima vez você verá sua ação antes de começar.'),
    m: rpL('La costumbre de terminar cada sesión sabiendo qué harás distinto.', 'The habit of ending each session knowing what you will do differently.', 'O costume de terminar cada sessão sabendo o que fará diferente.'),
    p: [['#rpF textarea', rpL('Empieza por lo que salió bien: de lo bueno también se aprende.', 'Start with what went well: you learn from the good things too.', 'Comece pelo que deu certo: do que foi bom também se aprende.')], ['#rpF input', rpL('Una sola acción, que dependa de ti. Te la recordaré la próxima vez.', 'One single action that depends on you. I’ll remind you next time.', 'Uma única ação, que dependa de você. Vou lembrar da próxima vez.')]] };
  rcMira(); }
