// ---------- Planes: gratis y Atleta Pro para atletas; gratis, Entrenador Pro y Club para entrenadores ----------
// Nace apagado (servidor: supabase/planes.sql). Apagado, este archivo no cambia nada: ni límites, ni avisos, ni botones; solo la cuenta
// del dueño ve en ⚙ cómo quedarían. Los precios y los topes llegan del servidor, no están aquí. Si el servidor no contesta, no hay límites.
// Lo que ya existe no se borra ni se esconde: los planes solo frenan hacer cosas nuevas. Siempre es gratis lo que cuida la salud (cuestionario,
// lesiones, bienestar, energía disponible, calor) y lo que un entrenador le manda a su atleta. El plan Club abre todo también a sus atletas.
// Los topes de la IA los cumple el servidor; los demás los mira la app.
const pL = (...a) => a[{ es: 0, en: 1, pt: 2 }[LANG] ?? 0] ?? a[0];
const PL = { d: opGet('saltolab_plan', null), eq: null, prueba: null, lista: null };   // prueba: el dueño mira la app con los topes de un plan, hasta cerrarla
const plN = p => ({ gratis: pL('Gratis', 'Free', 'Grátis'), atleta: pL('Atleta Pro', 'Athlete Pro', 'Atleta Pro'), pro: pL('Entrenador Pro', 'Coach Pro', 'Treinador Pro'), club: 'Club' })[p] ?? p;
const plPlan = () => PL.prueba ?? (PL.d?.activo === true ? PL.d.plan : 'libre');
const plPlata = n => '$' + Math.round(n).toLocaleString('es-CO').replace(/,/g, '.');
const plTope = k => { const n = PL.d?.cfg?.gratis?.[k]; return Number.isFinite(n) ? n : Infinity; };
const plAtletas = () => db.athletes.filter(a => a.id !== selfId() && !(a.name === 'Atleta 1' && a.kg === 75 && a.cm === 175)).length;

// herramientas exclusivas: de Atleta Pro para el atleta y de Entrenador Pro para el entrenador
const plEs = (es, en, pt, pl) => () => { const n = plN(perf === 'coach' ? 'pro' : 'atleta'); return pL(`${es} ${pl ? 'son' : 'es'} de ${n}.`, `${en} ${pl ? 'are' : 'is'} part of ${n}.`, `${pt} ${pl ? 'são' : 'é'} do ${n}.`); };
const plFV = plEs('El perfil fuerza-velocidad', 'The force-velocity profile', 'O perfil força-velocidade');
// qué frena cada plan: [qué se toca, desde qué plan se puede, cuándo frena, cómo se cuenta]
const PL_FRENO = [
  ['#gyVer, #gyOtra, #gyPlan, [data-gcam]', 'atleta', null, plEs('Armar rutinas de gimnasio', 'Building gym routines', 'Montar treinos de academia')],
  ['#npGen, #npGen7', 'atleta', null, plEs('El plan de comidas', 'The meal plan', 'O plano de refeições')],
  ['[data-dcam], [data-gtec], #gyCam', 'atleta', null, plEs('Revisar la técnica con la cámara', 'Checking technique with the camera', 'Revisar a técnica com a câmera')],
  ['[data-cugo], [data-cugal]', 'atleta', null, plEs('La evaluación con fotos', 'The photo assessment', 'A avaliação com fotos')],
  ['nav.seg [data-mode="fv"]', 'atleta', null, plFV],
  ['#entApl', 'atleta', null, () => perf === 'coach' ? pL('Poner un macrociclo en el plan de tus atletas es de Entrenador Pro.', 'Adding a macrocycle to your athletes’ plan is part of Coach Pro.', 'Colocar um macrociclo no plano dos seus atletas é do Treinador Pro.') : pL('Tener tu propio macrociclo es de Atleta Pro.', 'Having your own macrocycle is part of Athlete Pro.', 'Ter o seu próprio macrociclo é do Atleta Pro.')],
  ['#entXls, #entPdf', 'atleta', () => !!ENT.prev, plEs('Descargar un macrociclo nuevo', 'Downloading a new macrocycle', 'Baixar um macrociclo novo')],
  ['#addAthlete, #csvLoad, [data-ginv]', 'pro', () => plAtletas() >= plTope('atletas'), () => pL(`El plan gratis llega hasta ${plTope('atletas')} atletas.`, `The free plan covers up to ${plTope('atletas')} athletes.`, `O plano grátis vai até ${plTope('atletas')} atletas.`)],
  ['#grpNew, [data-cnew]', 'pro', () => db.groups.length >= plTope('equipos'), () => plTope('equipos') === 1 ? pL('El plan gratis es para un equipo.', 'The free plan is for one team.', 'O plano grátis é para uma equipe.') : pL(`El plan gratis llega hasta ${plTope('equipos')} equipos.`, `The free plan covers up to ${plTope('equipos')} teams.`, `O plano grátis vai até ${plTope('equipos')} equipes.`)],
  ['[data-panel]', 'pro', null, plEs('El panel del atleta', 'The athlete dashboard', 'O painel do atleta')],
  ['[data-dtab="z"]', 'pro', null, plEs('La pizarra', 'The tactics board', 'A prancheta')],
  ['#coInv', 'club', null, () => pL('Trabajar con varios entrenadores es del plan Club.', 'Working with several coaches is part of the Club plan.', 'Trabalhar com vários treinadores é do plano Club.')],
  ['#mqBox button, [data-mqabre]', 'club', null, () => pL('Las mensualidades son del plan Club.', 'Monthly fees are part of the Club plan.', 'As mensalidades são do plano Club.')],
  ['[data-pt="ntorneo"]', 'club', null, () => pL('Crear torneos y ligas es del plan Club.', 'Creating tournaments and leagues is part of the Club plan.', 'Criar torneios e ligas é do plano Club.')]];
const PL_NIV = { gratis: 0, atleta: 1, pro: 2, club: 3 };
const plMio = () => PL.prueba == null && perf === 'atleta' && PL.eq === 'club' ? 'club' : plPlan();   // el atleta de un club con plan Club tiene la app completa
// al atleta solo lo frena lo de Atleta Pro; al entrenador principal, todo lo que pida más que su plan. A los ayudantes nunca: trabajan con el plan de quien los invitó
const plFrena = min => { const n = PL_NIV[plMio()]; if (n == null || db.rol) return false;
  return perf === 'coach' ? n < Math.max(2, PL_NIV[min]) : perf === 'atleta' && min === 'atleta' && n < 1; };
const plPide = min => perf === 'coach' && min === 'atleta' ? 'pro' : min;
addEventListener('click', e => {
  const n = PL_NIV[plMio()]; if (n == null || n === 3) return;
  const f = PL_FRENO.find(([s, min, si]) => e.target.closest?.(s) && plFrena(min) && (!si || si()));
  if (f) { e.preventDefault(); e.stopImmediatePropagation(); plAbre(f[3](), plPide(f[1])); }
}, true);
// el perfil F-V se abre también desde un botón de otra pantalla o al volver a Medir
{ const antes = setMode; setMode = m => {
  if ((m === 'fv' || m === 'measure' && lastMeasure === 'fv') && plFrena('atleta')) { if (m === 'fv') return plAbre(plFV(), plPide('atleta')); lastMeasure = 'jump'; }
  antes(m); plMarca(); }; }
// etiqueta «Pro» en lo que el plan no trae, para no descubrirlo al tocar
function plMarca() {
  let s = $('#plPro'); const L = PL_FRENO.filter(([, min, si]) => min !== 'club' && !si && plFrena(min)).flatMap(([q]) => q.split(', '));
  if (!s) { if (!L.length) return; s = document.createElement('style'); s.id = 'plPro'; document.head.append(s); }
  const css = L.length ? L.map(q => q + '::after').join(',') + '{content:"Pro";display:inline-block;margin-left:6px;padding:1px 6px;border-radius:99px;border:1px solid currentColor;font-size:10.5px;font-weight:700;line-height:1.4;vertical-align:middle;letter-spacing:.02em}[data-cugo],[data-cugal]{position:relative}[data-cugo]::after,[data-cugal]::after{position:absolute;top:-9px;right:10px;margin:0;background:var(--card);color:var(--tx)}' : '';
  if (s.textContent !== css) s.textContent = css;
}
// el atleta manda vídeos si el plan de su entrenador los trae
addEventListener('click', e => {
  if (!['gratis', 'atleta'].includes(PL.eq) || !e.target.closest?.('#vdElegir, #vdGo')) return;
  e.preventDefault(); e.stopImmediatePropagation(); aviso(pL('El plan de tu entrenador no incluye vídeos. Díselo si los necesitas.', 'Your coach’s plan doesn’t include videos. Tell them if you need them.', 'O plano do seu treinador não inclui vídeos. Avise se você precisar.'));
}, true);

// ---------- preguntar al servidor ----------
async function plMira(ya) {
  const a = auth(), quien = a?.email ?? '', t = opGet('saltolab_planT', null);
  if (PL.d && PL.d.q !== quien) { PL.d = null; localStorage.removeItem('saltolab_plan'); }   // otra cuenta: no se hereda su plan
  if (!navigator.onLine || (!ya && t?.q === quien && Date.now() - t.t < (PL.d?.activo ? 36e5 : 864e5))) return;   // una vez al día; cada hora si están encendidos
  try {
    const c = perf === 'atleta' ? coach() : null, tok = a ? await authTok() : null;
    const d = await rpc('sl_plan_yo', { code: perf === 'coach' && !db.rol && !db.ro ? db.team ?? null : null }, tok);
    if (d && typeof d === 'object') { PL.d = { ...d, q: quien }; localStorage.setItem('saltolab_plan', JSON.stringify(PL.d)); }
    PL.eq = c && PL.d?.activo ? await rpc('sl_plan_atleta', { token: c.tok }) : null;
    localStorage.setItem('saltolab_planT', JSON.stringify({ q: quien, t: Date.now() })); plMenu(); plMarca();
  } catch {}
}

// ---------- pantalla ----------
function plCss() {
  if ($('#plCss')) return; const s = document.createElement('style'); s.id = 'plCss';
  s.textContent = `
.plP { border:1px solid var(--line); border-radius:16px; padding:14px 16px; margin:0 0 10px; } .plP.mio { border-color:var(--acc); }
.plP h3 { display:flex; align-items:baseline; flex-wrap:wrap; gap:4px 10px; margin:0; font-size:17px; } .plP h3 em { font-style:normal; font-size:12.5px; font-weight:600; color:var(--acc); }
.plP h3 span { margin-left:auto; font-size:17px; font-variant-numeric:tabular-nums; } .plP h3 small { font-size:12.5px; font-weight:400; color:var(--mut); }
.plP ul { margin:8px 0 0; padding-left:18px; font-size:14.5px; line-height:1.5; } .plP .plAn { margin:8px 0 0; font-size:13px; color:var(--mut); }
.plH { margin:18px 0 8px; font-size:15px; color:var(--mut); }
.plTxt { margin:0 0 14px; font-size:15px; line-height:1.45; } .plNota { margin:4px 0 12px; font-size:13px; line-height:1.45; color:var(--mut); }
.plDu { border-top:1px solid var(--line); margin-top:16px; padding-top:14px; } .plDu h3 { margin:0 0 6px; font-size:16px; }
.plEst { display:flex; gap:10px; align-items:flex-start; padding:12px 14px; margin:0 0 14px; border-radius:14px; background:color-mix(in srgb, var(--acc) 12%, transparent); font-size:14.5px; line-height:1.45; } .plEst .ic { flex:none; width:20px; height:20px; color:var(--acc); }
.plSeg { display:flex; gap:8px; margin:0 0 14px; } .plSeg button { flex:1; min-height:44px; padding:6px; font-size:14px; } .plSeg button[aria-pressed=true] { border-color:var(--acc); background:color-mix(in srgb, var(--acc) 14%, transparent); font-weight:600; }
.plF label { display:block; margin:0 0 10px; font-size:14px; color:var(--mut); } .plF input, .plF select { display:block; width:100%; box-sizing:border-box; margin-top:6px; min-height:46px; font-size:16px; color:var(--tx); } .plF div { display:grid; grid-template-columns:1fr 1fr; gap:10px; } .plF button { width:100%; min-height:48px; }
.plC { display:flex; gap:10px; align-items:center; padding:10px 0; border-bottom:1px solid var(--line); font-size:14px; } .plC span { flex:1; min-width:0; overflow-wrap:anywhere; } .plC small { display:block; color:var(--mut); } .plC button { flex:none; min-height:44px; }`;
  document.head.append(s);
}
function plInc(p) {   // qué trae cada plan, con los topes que manda el servidor
  const c = PL.d?.cfg ?? {}, ia = c[p === 'libreA' ? 'gratis' : p]?.ia, a = c.gratis?.atletas, q = c.gratis?.equipos;
  const usos = Number.isFinite(ia) && pL(`${ia} preguntas a la IA al mes`, `${ia} AI questions a month`, `${ia} perguntas à IA por mês`);
  return (p === 'libreA' ? [
    pL('Medir saltos y sprint, y ver tu progreso', 'Measure jumps and sprints, and see your progress', 'Medir saltos e sprint, e ver seu progresso'),
    pL('La sesión del día y lo que te mande tu entrenador', 'The session of the day and whatever your coach sends', 'O treino do dia e o que seu treinador mandar'),
    pL('Diario de comidas, tu deporte y sus reglas, y la Comunidad', 'Food diary, your sport and its rules, and the Community', 'Diário de refeições, seu esporte e as regras, e a Comunidade'),
    pL('Cuestionario de salud, lesiones y avisos de seguridad, siempre', 'Health questionnaire, injuries and safety warnings, always', 'Questionário de saúde, lesões e avisos de segurança, sempre'), usos]
    : p === 'atleta' ? [pL('Todo lo gratis', 'Everything in Free', 'Tudo do Grátis'), pL('Rutina de gimnasio y tu propio macrociclo', 'Gym routine and your own macrocycle', 'Treino de academia e seu próprio macrociclo'),
      pL('Plan de comidas', 'Meal plan', 'Plano de refeições'), pL('Técnica con la cámara y evaluación con fotos', 'Technique with the camera and photo assessment', 'Técnica com a câmera e avaliação com fotos'), pL('Perfil fuerza-velocidad', 'Force-velocity profile', 'Perfil força-velocidade'), usos]
    : p === 'gratis' ? [
    Number.isFinite(a) && Number.isFinite(q) && (q === 1 ? pL(`Un equipo de hasta ${a} atletas`, `One team of up to ${a} athletes`, `Uma equipe de até ${a} atletas`) : pL(`${q} equipos y hasta ${a} atletas`, `${q} teams and up to ${a} athletes`, `${q} equipes e até ${a} atletas`)),
    pL('Mediciones, planificación semanal, clases y partidos', 'Measurements, weekly planning, sessions and matches', 'Medições, planejamento semanal, aulas e jogos'),
    pL('Salud, lesiones y avisos de seguridad, siempre', 'Health, injuries and safety warnings, always', 'Saúde, lesões e avisos de segurança, sempre'), usos]
    : p === 'pro' ? [pL('Atletas y equipos sin límite', 'Unlimited athletes and teams', 'Atletas e equipes sem limite'), pL('Todas las herramientas de Atleta Pro, para ti', 'All the Athlete Pro tools, for you', 'Todas as ferramentas do Atleta Pro, para você'), pL('Macrociclos en el plan de tus atletas', 'Macrocycles in your athletes’ plan', 'Macrociclos no plano dos seus atletas'), pL('Panel del atleta y pizarra', 'Athlete dashboard and tactics board', 'Painel do atleta e prancheta'), pL('Vídeos de tus atletas, con tus comentarios', 'Videos from your athletes, with your comments', 'Vídeos dos seus atletas, com seus comentários'), usos]
    : [pL('La app completa para tus entrenadores y para tus atletas', 'The whole app for your coaches and your athletes', 'O app completo para seus treinadores e seus atletas'), pL('Varios entrenadores en los mismos equipos', 'Several coaches on the same teams', 'Vários treinadores nas mesmas equipes'), pL('Mensualidades de los atletas', 'Athletes’ monthly fees', 'Mensalidades dos atletas'), pL('Torneos y ligas', 'Tournaments and leagues', 'Torneios e ligas'),
      Number.isFinite(ia) && pL(`${ia} preguntas a la IA al mes para tu cuenta, y ${c.gratis?.ia ?? 0} para cada atleta`, `${ia} AI questions a month for your account, and ${c.gratis?.ia ?? 0} for each athlete`, `${ia} perguntas à IA por mês para sua conta, e ${c.gratis?.ia ?? 0} para cada atleta`)]).filter(Boolean);
}
function plTarjeta(p, mio) {
  const c = PL.d?.cfg?.[p] ?? {}, precio = !NATIVE;   // en la app de Android no se enseñan precios ni pagos: Google Play exige cobrar con su sistema
  return `<section class="plP${mio ? ' mio' : ''}"><h3>${plN(p === 'libreA' ? 'gratis' : p)}${mio ? `<em>${pL('Tu plan', 'Your plan', 'Seu plano')}</em>` : ''}${p === 'gratis' || p === 'libreA' ? `<span>${plPlata(0)}</span>` : precio && c.precio > 0 ? `<span>${plPlata(c.precio)} <small>${pL('al mes', 'a month', 'por mês')}</small></span>` : ''}</h3>
    <ul>${plInc(p).map(x => `<li>${esc(x)}</li>`).join('')}</ul>${precio && c.anual > 0 ? `<p class="plAn">${pL('O', 'Or', 'Ou')} ${plPlata(c.anual)} ${pL('al año', 'a year', 'por ano')}</p>` : ''}</section>`;
}
const plFecha = f => new Date(f).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
function plAbre(motivo = '', pide = '') {
  plCss(); const tit = pL('Planes de Ímpetu', 'Ímpetu plans', 'Planos do Ímpetu'), d = opDlg('plDlg', tit), due = !!PL.d?.dueno, p = plMio(), atl = perf === 'atleta', y = d.open ? d.scrollTop : 0;
  const pago = !NATIVE && /^https:\/\//.test(PL.d?.cfg?.pago ?? '') ? PL.d.cfg.pago : '';
  let h = opCab(tit);
  if (motivo) h += `<p class="plTxt"><b>${esc(motivo)}</b> ${pL('Lo que ya tienes sigue igual.', 'What you already have stays as it is.', 'O que você já tem continua igual.')}</p>`;
  if (due && !motivo) h += `<div class="plEst">${opIco('candado')}<span>${PL.d.activo ? pL('Los planes están <b>encendidos</b>.', 'Plans are <b>on</b>.', 'Os planos estão <b>ligados</b>.') : pL('Los planes están <b>apagados</b>: nadie los ve, nadie paga y nadie tiene límites nuevos. Esto solo lo ves tú.', 'Plans are <b>off</b>: nobody sees them, nobody pays and nobody has new limits. Only you can see this.', 'Os planos estão <b>desligados</b>: ninguém vê, ninguém paga e ninguém tem limites novos. Só você vê isto.')}</span></div>`;
  const tar = L => L.map(k => plTarjeta(k, !due && (k === p || k === 'libreA' && p === 'gratis' || k === 'gratis' && p === 'atleta' && !atl))).join(''), A = ['libreA', 'atleta'], E = ['gratis', 'pro', 'club'];
  h += due && !motivo ? `<h3 class="plH">${pL('Para atletas', 'For athletes', 'Para atletas')}</h3>${tar(A)}<h3 class="plH">${pL('Para entrenadores y clubes', 'For coaches and clubs', 'Para treinadores e clubes')}</h3>${tar(E)}`
    : atl && p === 'club' ? `<p class="plTxt">${pL('Tu club tiene el plan Club: tienes la app completa.', 'Your club has the Club plan: you have the whole app.', 'Seu clube tem o plano Club: você tem o app completo.')}</p>` : tar(atl ? A : E);
  if (atl && !motivo && !due && p !== 'club' || atl && pide) h += `<p class="plNota">${athlete()?.age < 18 ? pL('Eres menor de edad: el plan lo compra tu mamá, tu papá o tu tutor.', 'You are under 18: your parent or guardian buys the plan.', 'Você é menor de idade: quem compra o plano é sua mãe, seu pai ou seu responsável.') : pL('Si tu club tiene el plan Club, no pagas nada: tienes todo.', 'If your club has the Club plan, you pay nothing: you get everything.', 'Se o seu clube tem o plano Club, você não paga nada: tem tudo.')}</p>`;
  if (!due || motivo) h += PL.d?.hasta ? `<p class="plNota">${pL('Tu plan va hasta el', 'Your plan runs until', 'Seu plano vai até')} ${esc(plFecha(PL.d.hasta))}.</p>` : '';
  if (pide && pago) h += `<a class="mark set" style="display:block;text-align:center;padding:14px;border-radius:12px;text-decoration:none" href="${esc(pago)}" target="_blank" rel="noopener">${pL('Pedir', 'Get', 'Pedir')} ${plN(pide)}</a>`;
  if (due && !motivo) h += plDueno();
  d.innerHTML = h; if (!d.open) d.showModal(); d.scrollTop = y;
  if (due && !motivo) plOye(d);
}
function plDueno() {
  const L = PL.lista, atl = perf === 'atleta', seg = [[null, pL('Normal', 'Normal', 'Normal')], ['gratis', plN('gratis')], atl ? ['atleta', plN('atleta')] : ['pro', plN('pro')]];
  return `<div class="plDu"><h3>${pL('Prueba los límites', 'Try the limits', 'Teste os limites')}</h3><p class="plNota">${pL('Solo en este teléfono y hasta que cierres la app. Con «Gratis», lo que es de pago lleva la etiqueta «Pro». Cambia entre atleta y entrenador en ⚙ para ver los límites de cada uno.', 'Only on this phone and until you close the app. With “Free”, paid tools carry a “Pro” label. Switch between athlete and coach in ⚙ to see each one’s limits.', 'Só neste celular e até fechar o app. Com «Grátis», o que é pago leva a etiqueta «Pro». Troque entre atleta e treinador em ⚙ para ver os limites de cada um.')}</p>
    <div class="plSeg">${seg.map(([k, t]) => `<button type="button" data-plp="${k ?? ''}" aria-pressed="${PL.prueba === k}">${t}</button>`).join('')}</div></div>
    <div class="plDu"><h3>${pL('Dar un plan a una cuenta', 'Give an account a plan', 'Dar um plano a uma conta')}</h3><p class="plNota">${PL.d.activo ? pL('Cuando alguien te pague, actívalo aquí con el correo con el que entra.', 'When someone pays you, activate it here with the email they sign in with.', 'Quando alguém pagar, ative aqui com o e-mail com que entra.') : pL('Puedes dejarlo listo desde ahora; empieza a contar hoy y se nota cuando enciendas los planes.', 'You can set it up now; it starts counting today and takes effect once plans are on.', 'Dá para deixar pronto já; começa a contar hoje e vale quando os planos forem ligados.')}</p>
    <form class="plF" novalidate><label>${pL('Correo', 'Email', 'E-mail')}<input type="email" id="plM" autocomplete="off" autocapitalize="off" maxlength="120"></label><div><label>Plan<select id="plQ"><option value="atleta">${plN('atleta')}</option><option value="pro">${plN('pro')}</option><option value="club">${plN('club')}</option></select></label><label>${pL('Tiempo', 'Time', 'Tempo')}<select id="plT">${[1, 3, 6, 12].map(n => `<option value="${n}">${n} ${n === 1 ? pL('mes', 'month', 'mês') : pL('meses', 'months', 'meses')}</option>`).join('')}</select></label></div><p class="opErr" role="alert"></p><button class="mark set">${pL('Dar el plan', 'Give the plan', 'Dar o plano')}</button></form>
    ${L ? L.con.map(x => `<div class="plC"><span translate="no">${esc(x.correo)}<small>${plN(x.plan)} · ${Date.parse(x.hasta) > Date.now() ? pL('hasta el', 'until', 'até') : pL('venció el', 'ended', 'venceu em')} ${esc(plFecha(x.hasta))}</small></span><button type="button" data-plx="${esc(x.correo)}">${pL('Quitar', 'Remove', 'Tirar')}</button></div>`).join('') : ''}</div>`;
}
async function plLista() { try { PL.lista = await rpc('sl_plan_lista', {}, await authTok()); } catch { PL.lista = null; } }
function plOye(d) {
  const err = t => { const e = d.querySelector('.opErr'); if (e) e.textContent = t; }, red = pL('No se pudo. Revisa la conexión e inténtalo de nuevo.', 'It didn’t work. Check your connection and try again.', 'Não deu. Confira a conexão e tente de novo.');
  d.querySelectorAll('[data-plp]').forEach(b => b.onclick = () => { PL.prueba = b.dataset.plp || null; plMarca(); plAbre(); });
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const b = e.target.querySelector('button'), correo = $('#plM').value.trim(); if (!/^\S+@\S+\.\S+$/.test(correo)) return err(pL('Escribe el correo de la cuenta.', 'Type the account’s email.', 'Escreva o e-mail da conta.'));
    b.disabled = true; try { await rpc('sl_plan_dar', { correo, plan: $('#plQ').value, meses: +$('#plT').value }, await authTok()); await plLista(); plAbre(); }
    catch (x) { b.disabled = false; err(/sin cuenta/.test(x.message) ? pL('Nadie ha entrado a Ímpetu con ese correo.', 'Nobody has signed in to Ímpetu with that email.', 'Ninguém entrou no Ímpetu com esse e-mail.') : red); } };
  d.querySelectorAll('[data-plx]').forEach(b => b.onclick = async () => {
    if (!await pregunta(pL('¿Quitarle el plan a ', 'Remove the plan from ', 'Tirar o plano de ') + b.dataset.plx + '?', { si: pL('Quitar', 'Remove', 'Tirar'), no: pL('Cancelar', 'Cancel', 'Cancelar'), peligro: true })) return;
    b.disabled = true; try { await rpc('sl_plan_dar', { correo: b.dataset.plx, plan: 'pro', meses: 0 }, await authTok()); await plLista(); plAbre(); } catch { b.disabled = false; err(red); } });
}
function plMenu() {
  const b = $('#meMPlan'); if (!b) return; const due = !!PL.d?.dueno && !!auth();
  b.classList.toggle('hide', !due && !PL.d?.activo); b.textContent = pL('Planes', 'Plans', 'Planos') + (due && !PL.d.activo ? pL(' (solo los ves tú)', ' (only you see them)', ' (só você vê)') : '');
}
(() => {
  const tras = $('#meMOpiR') ?? $('#meMExp'); if (!tras) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'meMPlan'; b.className = 'hide'; b.setAttribute('role', 'menuitem'); b.setAttribute('translate', 'no');
  b.onclick = async () => { meClose(); await plMira(true); if (PL.d?.dueno) await plLista(); plAbre(); }; tras.after(b);
  $('#meMenu').addEventListener('beforetoggle', e => { if (e.newState === 'open') plMenu(); });
  setTimeout(plMira, 5000);
})();
