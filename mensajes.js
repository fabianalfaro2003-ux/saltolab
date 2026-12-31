// mensajes.js — chat entre amigos de Comunidad (prefijo mj). Lo dibuja red.js en su pestaña «Chat»; la conversación se abre en su ventana (#mjDlg).
// Quién puede escribirle a quién lo decide SIEMPRE el servidor (supabase/mensajes.sql): las dos personas se siguen, las dos dicen tener 18 años o más,
// sin bloqueos y con el chat encendido. Aquí solo se enseña. Solo texto: sin fotos y sin enlaces que se puedan tocar.
// No va cifrado de extremo a extremo: no lo digas en ningún texto. Mientras la conversación está a la vista se pregunta cada pocos segundos si hay algo nuevo.
// Textos propios en tres idiomas (mjL); todo lleva translate="no" para que el diccionario no los toque ni traduzca lo que escribe la gente.
const mjL = (es, en, pt) => LANG === 'en' ? en : LANG === 'pt' ? pt : es;
const mjIc = k => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const CHM = { L: null, A: null, o: null, q: null, M: [], P: [], puede: true, amigos: true, sil: false, visto: 0, mas: false, borr: new Set(), t: 0, uso: 0, err: '', borrador: {}, den: null };
const CHM_MAX = 1000;
// la pestaña sale cuando el servidor ya trae el chat y la persona no dijo que es menor
const mjHay = () => !!RED.yo?.chat_estado && RED.yo.chat_estado.e !== 'menor';
// si su propia ficha de atleta dice que tiene menos de 18, el chat no se abre aunque en Comunidad haya puesto otra cosa
const mjFichaMenor = () => { const a = typeof selfAth === 'function' && selfAth(); return !!a && +a.age > 0 && +a.age < 18; };
const mjEstado = () => mjFichaMenor() ? { e: 'ficha' } : RED.yo?.chat_estado ?? { e: 'menor' };
const mjHora = d => new Date(d).toLocaleTimeString(LOC, { hour: 'numeric', minute: '2-digit' });
const mjDia = d => { const x = new Date(d), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(x).setHours(0, 0, 0, 0)) / 864e5);
  return n === 0 ? mjL('Hoy', 'Today', 'Hoje') : n === 1 ? mjL('Ayer', 'Yesterday', 'Ontem') : x.toLocaleDateString(LOC, n < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'short', ...(x.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }); };
const mjCuando = d => new Date(d).toDateString() === new Date().toDateString() ? mjHora(d) : mjDia(d);
// los avisos del servidor llegan en español
const mjErr = e => e?.sinRed ? mjL('Sin conexión. Revisa tu internet.', 'No connection. Check your internet.', 'Sem conexão. Confira sua internet.')
  : ({ 'Ahora no pueden escribirse por aquí': mjL('Ahora no pueden escribirse por aquí.', 'You can’t message each other here right now.', 'Agora vocês não podem se escrever por aqui.'),
    'Has enviado muchos mensajes en poco tiempo. Espera un rato.': mjL('Has enviado muchos mensajes en poco tiempo. Espera un rato.', 'You’ve sent a lot of messages in a short time. Wait a while.', 'Você enviou muitas mensagens em pouco tempo. Espere um pouco.'),
    'Has empezado muchas conversaciones hoy. Prueba mañana.': mjL('Has empezado muchas conversaciones hoy. Prueba mañana.', 'You’ve started a lot of conversations today. Try tomorrow.', 'Você começou muitas conversas hoje. Tente amanhã.'),
    'Demasiadas denuncias hoy': mjL('Hoy ya enviaste muchas denuncias. Prueba mañana.', 'You’ve sent a lot of reports today. Try tomorrow.', 'Você já enviou muitas denúncias hoje. Tente amanhã.') })[e?.message]
  ?? mjL('No se pudo. Inténtalo de nuevo en un momento.', 'That didn’t work. Try again in a moment.', 'Não deu certo. Tente de novo daqui a pouco.');

function mjCss() {
  if ($('#mjCss')) return; const s = document.createElement('style'); s.id = 'mjCss';
  s.textContent = `
.mjTop { display:flex; align-items:center; justify-content:space-between; gap:8px; } .mjTop h3 { margin:0 !important; } .mjTop button { flex:none; padding:9px 14px; }
.mjNota { display:flex; gap:10px; margin:0; padding:10px 12px; border-radius:12px; background:var(--raise); border:1px solid var(--line); font-size:13.5px; line-height:1.45; color:var(--mut); } .mjNota .ic { flex:none; width:18px; height:18px; margin-top:1px; color:var(--acc); } .mjNota b { color:var(--tx); }
.mjLista { display:grid; gap:4px; }
.mjF { display:flex; align-items:center; gap:12px; width:100%; min-height:64px; padding:8px 10px; text-align:left; background:none; border:1px solid transparent; border-radius:14px; } .mjF:hover { background:var(--raise); }
.mjF.nuevo { background:color-mix(in srgb, var(--acc) 9%, var(--raise)); border-color:color-mix(in srgb, var(--acc) 30%, var(--line)); }
.mjF > span:nth-child(2) { flex:1; min-width:0; display:grid; gap:2px; } .mjF b, .mjF small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .mjF b { font-size:15.5px; color:var(--tx); } .mjF small { font-size:13.5px; font-weight:400; color:var(--mut); } .mjF.nuevo small { color:var(--tx); }
.mjF .chev { flex:none; width:16px; height:16px; color:var(--mut); transform:rotate(-90deg); }
.mjFd { flex:none; display:grid; justify-items:end; gap:5px; font-size:12px; font-weight:400; color:var(--mut); } .mjFd > span { display:flex; align-items:center; gap:5px; min-height:18px; } .mjFd .ic { width:15px; height:15px; } .mjFd .redN { background:var(--acc); color:var(--onacc, #06231a); }
#mjDlg { width:min(640px, 100%); max-width:100%; height:100dvh; max-height:100dvh !important; margin:0 auto; padding:0 !important; border:0; border-radius:0 !important; display:none; flex-direction:column; overflow:hidden; background:var(--bg); color:var(--tx); }
#mjDlg[open] { display:flex; padding:0 !important; border-radius:0 !important; } #mjDlg[open]::before { display:none !important; } #mjDlg [hidden] { display:none !important; }
@media (min-width:760px) { #mjDlg[open] { margin:auto; height:min(860px, 94dvh); max-height:94dvh !important; border:1px solid var(--line); border-radius:18px !important; } }
#mjDlg .mjCab { flex:none; display:flex; align-items:center; gap:8px; padding:calc(8px + env(safe-area-inset-top)) 8px 8px; border-bottom:1px solid var(--line); background:var(--card); }
#mjDlg .mjB { flex:none; display:grid; place-items:center; width:44px; height:44px; min-height:0; padding:0; border:0; border-radius:12px; background:none; color:var(--tx); font-size:22px; line-height:1; } #mjDlg .mjB .ic { width:20px; height:20px; } #mjDlg .mjB.atras .ic { transform:rotate(90deg); }
#mjDlg .mjQ { flex:1; min-width:0; display:flex; align-items:center; gap:10px; min-height:44px; padding:0; border:0; background:none; text-align:left; color:var(--tx); } #mjDlg .mjQ > span:last-child { min-width:0; display:grid; } #mjDlg .mjQ b, #mjDlg .mjQ small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } #mjDlg .mjQ b { font-size:16px; } #mjDlg .mjQ small { font-size:12.5px; font-weight:400; color:var(--mut); }
#mjDlg .mjCu { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:12px 12px 6px; display:flex; flex-direction:column; gap:3px; }
#mjDlg .mjCu > :first-child { margin-top:auto; }
#mjDlg .mjCu .mjNota { margin-bottom:10px; } #mjDlg .mjMas { align-self:center; margin-bottom:10px; min-height:44px; }
#mjDlg .mjD { align-self:center; margin:12px 0 6px; padding:3px 12px; border-radius:99px; background:var(--raise); font-size:12px; color:var(--mut); } #mjDlg .mjD::first-letter { text-transform:uppercase; }
#mjDlg .mjM { align-self:flex-start; max-width:min(82%, 460px); padding:8px 12px 6px; border-radius:16px; background:var(--raise); border:1px solid var(--line); text-align:left; font-size:15.5px; line-height:1.4; color:var(--tx); cursor:pointer; }
#mjDlg .mjM p { margin:0; white-space:pre-wrap; overflow-wrap:anywhere; } #mjDlg .mjM small { display:flex; justify-content:flex-end; align-items:center; gap:4px; margin-top:2px; font-size:12px; color:var(--mut); } #mjDlg .mjM small .ic { width:12px; height:12px; }
#mjDlg .mjM.yo { align-self:flex-end; background:color-mix(in srgb, var(--acc) 20%, var(--card)); border-color:color-mix(in srgb, var(--acc) 38%, var(--line)); }
#mjDlg .mjM.fin { margin-bottom:7px; } #mjDlg .mjM.fin:not(.yo) { border-bottom-left-radius:5px; } #mjDlg .mjM.yo.fin { border-bottom-right-radius:5px; }
#mjDlg .mjM.no { cursor:default; background:none; border-style:dashed; color:var(--mut); font-style:italic; } #mjDlg .mjM.va { opacity:.7; } #mjDlg .mjM.mal { border-color:var(--bad, #ff6b6b); } #mjDlg .mjM.mal small { color:var(--bad, #ff8a80); }
#mjDlg .mjV { align-self:flex-end; margin:-2px 4px 4px; font-size:12px; color:var(--mut); }
#mjDlg .mjPie { flex:none; padding:8px 10px calc(8px + env(safe-area-inset-bottom)); border-top:1px solid var(--line); background:var(--card); } #mjDlg .mjPie form { display:flex; align-items:flex-end; gap:8px; margin:0; }
#mjDlg .mjPie textarea { flex:1; min-width:0; min-height:46px; max-height:132px; box-sizing:border-box; resize:none; padding:11px 14px; border-radius:22px; border:1px solid var(--line); background:var(--raise); color:var(--tx); font:400 16px/1.4 Inter, system-ui, sans-serif; }
#mjDlg .mjEnv { flex:none; width:46px; height:46px; min-height:0; padding:0; display:grid; place-items:center; border-radius:50%; } #mjDlg .mjEnv .ic { width:20px; height:20px; } #mjDlg .mjEnv:disabled { opacity:.4; }
#mjDlg .mjPie .mjNo { margin:4px 6px; font-size:14px; line-height:1.45; color:var(--mut); text-align:center; } #mjDlg .mjLe { margin:0 8px 6px; font-size:12.5px; color:var(--mut); text-align:right; } #mjDlg .mjLe.mal { color:var(--bad, #ff8a80); }
.mjWin { width:min(480px, calc(100vw - 20px)); max-width:none; max-height:calc(100dvh - 28px); overflow:auto; overscroll-behavior:contain; } .mjWin .mjWc { display:flex; align-items:center; gap:10px; margin:0 0 10px; } .mjWin .mjWc h2 { flex:1; margin:0; font-size:20px; } .mjWin .mjWc button { flex:none; width:44px; height:44px; min-height:0; padding:0; display:grid; place-items:center; background:none; border:0; color:var(--mut); }
.mjWin .chk { min-height:44px; margin:0; font-size:15px; } .mjWin .chk input { flex:none; width:20px; height:20px; min-height:0; accent-color:var(--acc); } .mjWin textarea { display:block; width:100%; box-sizing:border-box; min-height:76px; margin:6px 0 12px; padding:10px 12px; font:400 16px/1.4 inherit; font-family:inherit; color:var(--tx); background:var(--raise); border:1px solid var(--line); border-radius:12px; resize:vertical; }
.mjWin p { margin:0 0 10px; font-size:14px; line-height:1.45; color:var(--mut); } .mjWin .mjSi { width:100%; min-height:48px; } .mjWin .mjEr { color:var(--bad, #ff8a80); min-height:1.2em; margin:0 0 6px; }
.mjDen { border:1px solid var(--line); border-radius:14px; padding:12px 14px; margin:0 0 10px; } .mjDen.nueva { border-color:var(--acc); } .mjDen h3 { margin:0 0 4px; font-size:15.5px; } .mjDen time { font-size:12.5px; color:var(--mut); } .mjDen p { margin:6px 0; color:var(--tx); overflow-wrap:anywhere; white-space:pre-line; } .mjDen summary { min-height:44px; display:flex; align-items:center; color:var(--acc); cursor:pointer; font-size:14px; }
.mjDen ol { list-style:none; margin:0 0 8px; padding:0; display:grid; gap:6px; } .mjDen li { font-size:14px; line-height:1.4; overflow-wrap:anywhere; white-space:pre-wrap; } .mjDen li small { display:block; color:var(--mut); font-size:12px; } .mjDen .row button { flex:1 1 130px; min-height:44px; font-size:14px; }`;
  document.head.append(s);
}

// ---------- la lista de conversaciones (pestaña «Chat» de Comunidad) ----------
function mjAvisoEstado(x) {
  const c = (ic, t) => `<p class="mjNota">${mjIc(ic)}<span>${t}</span></p>`;
  if (x.e === 'espera') return c('reloj', mjL(`Hace poco dijiste que tienes menos de 18 años. El chat es solo para mayores de edad y se abre el ${new Date(x.hasta).toLocaleDateString(LOC, { day: 'numeric', month: 'long' })}.`, `You recently said you’re under 18. The chat is only for adults and opens on ${new Date(x.hasta).toLocaleDateString(LOC, { day: 'numeric', month: 'long' })}.`, `Há pouco você disse que tem menos de 18 anos. O chat é só para maiores de idade e abre em ${new Date(x.hasta).toLocaleDateString(LOC, { day: 'numeric', month: 'long' })}.`));
  if (x.e === 'ficha') return c('candado', mjL('El chat es solo para mayores de 18 años, y tu ficha de atleta dice que tienes menos.', 'The chat is only for people 18 or over, and your athlete profile says you’re younger.', 'O chat é só para maiores de 18 anos, e sua ficha de atleta diz que você tem menos.'));
  if (x.e === 'cerrado') return c('candado', mjL('Tu chat está cerrado por una denuncia. Puedes leer lo que ya tenías, pero no escribir.', 'Your chat is closed because of a report. You can read what you already had, but not write.', 'Seu chat está fechado por causa de uma denúncia. Você pode ler o que já tinha, mas não escrever.'));
  if (x.e === 'apagado') return c('mudo', mjL('Tienes el chat apagado: nadie puede escribirte y tú tampoco puedes escribir.', 'Your chat is off: nobody can message you and you can’t message anyone.', 'Seu chat está desligado: ninguém pode escrever para você e você também não pode escrever.'));
  return '';
}
const mjUlt = m => m.texto == null ? mjL('Mensaje borrado', 'Message deleted', 'Mensagem apagada') : (m.yo ? mjL('Tú: ', 'You: ', 'Você: ') : '') + m.texto.replace(/\s+/g, ' ');
const mjFila = (x, i) => `<button type="button" class="mjF${+x.nuevos && !x.silencio ? ' nuevo' : ''}" data-mjo="${esc(x.quien.uid)}">${redAv(x.quien)}<span><b>${esc(x.quien.nombre)}</b><small>${esc(mjUlt(x.ultimo))}</small></span><span class="mjFd"><time datetime="${esc(x.ultimo.creado)}">${esc(mjCuando(x.ultimo.creado))}</time><span>${x.silencio ? `<svg class="ic" role="img" aria-label="${mjL('Silenciado', 'Muted', 'Silenciado')}"><use href="#i-mudo"/></svg>` : ''}${+x.nuevos ? `<span class="redN">${+x.nuevos > 99 ? '99+' : +x.nuevos}</span>` : ''}</span></span></button>`;
function mjHtml() {
  mjCss(); const x = mjEstado(), corta = ['ficha', 'espera', 'menor'].includes(x.e);
  let h = `<div translate="no" style="display:grid;gap:10px"><div class="mjTop"><h3>${mjL('Mensajes', 'Messages', 'Mensagens')}</h3>${x.e === 'si' ? `<button type="button" class="mark set" id="mjNuevo">${mjL('Escribir a un amigo', 'Message a friend', 'Escrever a um amigo')}</button>` : ''}</div>${mjAvisoEstado(x)}`;
  if (corta) return h + '</div>';
  h += CHM.L == null ? (CHM.err ? `<p class="mut">${esc(CHM.err)}</p><button type="button" id="mjReint">${mjL('Reintentar', 'Try again', 'Tentar de novo')}</button>` : redEsq('fila', 4)) : CHM.L.length ? `<div class="mjLista">${CHM.L.map(mjFila).join('')}</div>`
    : x.e !== 'si' ? '' : redVacio('coment', mjL('Aún no tienes mensajes', 'You don’t have any messages yet', 'Você ainda não tem mensagens'), mjL('Puedes escribirte con tus amigos de Comunidad: las personas que sigues y que también te siguen a ti.', 'You can message your Community friends: people you follow who also follow you.', 'Você pode trocar mensagens com seus amigos da Comunidade: pessoas que você segue e que também seguem você.'),
      `<div class="vBtns"><button type="button" data-rv="buscar">${mjL('Buscar deportistas', 'Find athletes', 'Buscar atletas')}</button></div>`);
  h += `<p class="mut" style="margin:6px 0 0;font-size:13px;line-height:1.45">${mjL('El chat es solo para personas de 18 años o más que se siguen mutuamente.', 'The chat is only for people 18 or over who follow each other.', 'O chat é só para pessoas de 18 anos ou mais que se seguem.')}</p>`;
  if (x.e !== 'cerrado') h += `<label class="chk" style="min-height:44px"><input type="checkbox" id="mjOn"${x.e === 'si' ? ' checked' : ''}> ${mjL('Recibir y enviar mensajes', 'Receive and send messages', 'Receber e enviar mensagens')}</label>`;
  return h + '</div>';
}
function mjNuevoHtml() {
  mjCss();
  return `<button class="redVolver" data-rback>‹ Volver</button><div translate="no" style="display:grid;gap:10px"><h3>${mjL('¿A quién le escribes?', 'Who do you want to message?', 'Para quem você quer escrever?')}</h3>${CHM.A == null ? redEsq('fila', 4)
    : CHM.A.length ? `<div class="mjLista">${CHM.A.map(p => `<button type="button" class="mjF" data-mjo="${esc(p.uid)}">${redAv(p)}<span><b>${esc(p.nombre)}</b><small>@${esc(p.usuario)}</small></span><svg class="ic chev"><use href="#i-chev"/></svg></button>`).join('')}</div>`
      : redVacio('equipo', mjL('Todavía no hay nadie a quien escribir', 'There’s nobody to message yet', 'Ainda não há ninguém para escrever'), mjL('Aquí salen tus amigos: las personas de 18 años o más que sigues, que también te siguen y que tienen el chat encendido.', 'Your friends show up here: people 18 or over you follow, who also follow you and have the chat on.', 'Aqui aparecem seus amigos: pessoas de 18 anos ou mais que você segue, que também seguem você e que têm o chat ligado.'),
        `<div class="vBtns"><button type="button" class="mark set" data-rv="buscar">${mjL('Buscar deportistas', 'Find athletes', 'Buscar atletas')}</button></div>`)}</div>`;
}
// red.js llama a esto cada vez que dibuja su pantalla
function mjEnlaza(c) {
  c.querySelectorAll('[data-mjo]').forEach(b => b.onclick = () => { const p = [...(CHM.L || []).map(x => x.quien), ...(CHM.A || [])].find(q => q.uid === b.dataset.mjo); if (p) mjAbre(p); });
  const on = (s, f) => { const b = c.querySelector(s); if (b) b.onclick = f; };
  on('#mjNuevo', mjElige); on('#mjReint', () => { CHM.err = ''; redDibuja(); mjCarga(); });
  on('#redMjB', () => mjAbre(RED.perfil));
  const s = c.querySelector('#mjOn'); if (s) s.onchange = async () => { const si = s.checked; s.disabled = true;
    try { RED.yo.chat_estado = await redRpc('red_chat_poner', { si }); } catch (e) { aviso(mjErr(e)); } if (RED.v === 'chat') redDibuja(); };
}
async function mjElige() { CHM.A = null; redIr('chatNuevo'); try { CHM.A = await redRpc('red_chat_amigos'); } catch (e) { CHM.A = []; aviso(mjErr(e)); } if (RED.v === 'chatNuevo') redDibuja(); }
async function mjCarga() {
  if (!mjHay() || ['ficha', 'espera'].includes(mjEstado().e)) return;
  try { CHM.L = await redRpc('red_chat_lista'); CHM.err = ''; mjCuenta(); } catch (e) { if (CHM.L == null) CHM.err = mjErr(e); }
  if (RED.v === 'chat' && mode === 'red') redDibuja();
}
function mjCuenta() { if (!RED.yo || !CHM.L) return; RED.yo.mensajes = CHM.L.reduce((n, x) => n + (x.silencio ? 0 : +x.nuevos), 0); redBadge(); }
function mjIr() { Object.assign(RED, { v: 'chat', pila: [] }); if (mode === 'red') redShow(); else setMode('red'); mjCarga(); }   // desde un aviso
setInterval(() => { if (mode === 'red' && RED.v === 'chat' && !document.hidden && !$('dialog[open]')) mjCarga(); }, 15000);

// ---------- la conversación ----------
function mjDlg() {
  let d = $('#mjDlg'); if (d) return d; mjCss();
  d = document.createElement('dialog'); d.id = 'mjDlg'; d.setAttribute('translate', 'no');
  d.innerHTML = `<div class="mjCab"><button type="button" class="mjB atras" data-mj="x" aria-label="${mjL('Cerrar', 'Close', 'Fechar')}">${mjIc('chev')}</button><button type="button" class="mjQ" data-mj="perfil"></button><button type="button" class="mjB" data-mj="op" aria-label="${mjL('Más opciones', 'More options', 'Mais opções')}">···</button></div>
    <div class="mjCu" role="log" aria-live="polite" tabindex="0"></div><div class="mjPie"></div>`;
  document.body.append(d);
  d.addEventListener('close', () => { if ($('#mjDlg[open]')) return; clearTimeout(CHM.t); const T0 = d.querySelector('textarea'); if (T0 && CHM.o) CHM.borrador[CHM.o] = T0.value; CHM.o = null; if (RED.v === 'chat') mjCarga(); else if (typeof redMiraAvisos === 'function') redMiraAvisos(); });
  d.addEventListener('click', e => { const b = e.target.closest('[data-mj], [data-mjm]'); if (!b) return; const k = b.dataset.mj;
    if (k === 'x') d.close(); else if (k === 'perfil') { const o = CHM.o; d.close(); redAbrePerfil(o); } else if (k === 'op') mjOpciones(); else if (k === 'mas') mjAntes(); else if (b.dataset.mjm) mjToca(b.dataset.mjm); });
  d.querySelector('.mjCu').addEventListener('keydown', e => { const b = e.target.closest('[data-mjm]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); mjToca(b.dataset.mjm); } });
  // con el teclado abierto, la ventana ocupa solo lo que queda a la vista: así la caja de escribir no se tapa
  const vv = window.visualViewport; if (vv) { const aj = () => { if (!d.open) return; const tec = innerWidth < 760 && innerHeight - vv.height > 90; d.style.setProperty('height', tec ? vv.height + 'px' : ''); d.style.setProperty('max-height', tec ? vv.height + 'px' : '', 'important'); d.style.transform = tec && vv.offsetTop ? `translateY(${vv.offsetTop}px)` : ''; if (tec) mjBaja(true); }; vv.addEventListener('resize', aj); vv.addEventListener('scroll', aj); }
  return d;
}
const mjCu = () => $('#mjDlg .mjCu');
const mjAbajo = () => { const c = mjCu(); return !c || c.scrollHeight - c.scrollTop - c.clientHeight < 90; };
const mjBaja = soloSi => { const c = mjCu(); if (c && (!soloSi || mjAbajo())) c.scrollTop = c.scrollHeight; };
async function mjAbre(p) {
  if (!p?.uid || !auth()) return; const d = mjDlg();
  Object.assign(CHM, { o: p.uid, q: p, M: [], P: [], puede: true, amigos: true, sil: false, visto: 0, mas: false, borr: new Set(), uso: Date.now(), cargado: false, err: '' });
  mjCab(); mjCu().innerHTML = redEsq('fila', 3); mjPie(); if (!d.open) d.showModal(); d.querySelector('.mjCu').focus({ preventScroll: true });
  if (typeof rcMira === 'function') rcMira();
  await mjTrae(true);
}
function mjCab() { const b = $('#mjDlg .mjQ'), p = CHM.q; b.innerHTML = `${redAv(p, 'p')}<span><b>${esc(p.nombre)}</b><small>@${esc(p.usuario)}${CHM.sil ? ' · ' + mjL('silenciado', 'muted', 'silenciado') : ''}</small></span>`; b.setAttribute('aria-label', mjL('Ver el perfil de ', 'View the profile of ', 'Ver o perfil de ') + p.nombre); redPinta(b); }
// al principio trae los últimos 40; después, solo lo nuevo
async function mjTrae(todo) {
  clearTimeout(CHM.t); const o = CHM.o; if (!o) return;
  const ult = CHM.M.at(-1)?.id ?? 0;
  try {
    const r = await redRpc('red_chat_ver', todo ? { o } : { o, despues: ult }); if (CHM.o !== o) return;
    if (!r) { $('#mjDlg').close(); return void aviso(mjL('Esta conversación ya no está disponible.', 'This conversation is no longer available.', 'Esta conversa não está mais disponível.')); }
    const abajo = todo || mjAbajo(), antes = CHM.M.length, sil = CHM.sil, puede = CHM.puede, amigos = CHM.amigos, firma = CHM.visto + '|' + CHM.borr.size;
    if (todo) { CHM.M = r.mensajes; CHM.mas = r.mas; CHM.q = r.quien ?? CHM.q; } else mjMete(r.mensajes);
    CHM.borr = new Set(r.borrados); CHM.M.forEach(m => { if (CHM.borr.has(m.id)) m.texto = null; });
    Object.assign(CHM, { puede: r.puede, amigos: r.amigos, sil: r.silencio, visto: +r.visto, cargado: true, err: '' });
    const nuevos = CHM.M.length - antes; if (nuevos && !todo) { CHM.uso = Date.now(); if (r.mensajes.some(m => !m.yo) && typeof sonido === 'function') sonido('guardado'); }
    if (todo || sil !== CHM.sil) mjCab(); if (todo || puede !== CHM.puede || amigos !== CHM.amigos) mjPie();
    if (todo || nuevos || firma !== CHM.visto + '|' + CHM.borr.size) { mjPinta(); if (abajo) mjBaja(); }
  } catch (e) { if (CHM.o !== o) return; if (todo) { mjCu().innerHTML = `<p class="mjNota">${mjIc('alerta')}<span>${esc(mjErr(e))}</span></p>`; } }
  mjCita();
}
const mjMete = L => { const hay = new Set(CHM.M.map(m => m.id)); L.forEach(m => { if (!hay.has(m.id)) CHM.M.push(m); if (m.cid) CHM.P = CHM.P.filter(x => x.cid !== m.cid); }); CHM.M.sort((a, b) => a.id - b.id); };
// cada 3 s mientras se conversa; más despacio cuando lleva un rato quieta (batería), y nada con la app fuera de la vista
function mjCita() { clearTimeout(CHM.t); if (!CHM.o || document.hidden) return; const q = Date.now() - CHM.uso; CHM.t = setTimeout(() => mjTrae(!CHM.cargado), q < 6e4 ? 3000 : q < 3e5 ? 6000 : 15000); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && CHM.o) mjTrae(!CHM.cargado); });
async function mjAntes() {
  const o = CHM.o, c = mjCu(), b = c.querySelector('.mjMas'); if (!CHM.M.length || !b) return; b.disabled = true;
  try { const r = await redRpc('red_chat_ver', { o, antes: CHM.M[0].id, leer: false }); if (CHM.o !== o || !r) return; const h = c.scrollHeight; mjMete(r.mensajes); CHM.mas = r.mas; mjPinta(); c.scrollTop = c.scrollHeight - h; }
  catch (e) { b.disabled = false; aviso(mjErr(e)); }
}
const mjNotaPriv = () => `<p class="mjNota">${mjIc('candado')}<span>${mjL('Lo que escriben aquí lo ven ustedes dos. No está cifrado de extremo a extremo: quien administra Ímpetu podría llegar a verlo en el servidor, y recibe una copia si alguien denuncia el chat. No envíes contraseñas, documentos ni datos de bancos.', 'What you write here is seen by the two of you. It isn’t end-to-end encrypted: whoever runs Ímpetu could get to see it on the server, and receives a copy if someone reports the chat. Don’t send passwords, documents or bank details.', 'O que vocês escrevem aqui é visto por vocês dois. Não é criptografado de ponta a ponta: quem administra o Ímpetu poderia chegar a ver no servidor, e recebe uma cópia se alguém denunciar o chat. Não envie senhas, documentos nem dados de bancos.')}</span></p>`;
function mjPinta() {
  const c = mjCu(), T0 = [...CHM.M, ...CHM.P]; let dia = '', h = CHM.mas ? `<button type="button" class="mjMas" data-mj="mas">${mjL('Ver mensajes anteriores', 'See earlier messages', 'Ver mensagens anteriores')}</button>` : mjNotaPriv();
  const ultVisto = CHM.M.findLast(m => m.yo && m.texto != null && m.id <= CHM.visto)?.id, ultYo = CHM.M.findLast(m => m.yo && m.texto != null)?.id;
  T0.forEach((m, i) => {
    const k = new Date(m.creado).toDateString(), n = T0[i + 1]; if (k !== dia) { dia = k; h += `<span class="mjD">${esc(mjDia(m.creado))}</span>`; }
    const fin = !n || n.yo !== m.yo || new Date(n.creado).toDateString() !== k || Date.parse(n.creado) - Date.parse(m.creado) > 3e5, borr = m.texto == null, id = m.id ?? 'p' + m.cid;
    const pie = m.e === 'mal' ? `${mjIc('alerta')}${mjL('No se envió. Toca para reintentar.', 'Not sent. Tap to try again.', 'Não foi enviada. Toque para tentar de novo.')}` : m.e ? `${mjIc('reloj')}${mjL('Enviando…', 'Sending…', 'Enviando…')}` : `<time datetime="${esc(m.creado)}">${esc(mjHora(m.creado))}</time>`;
    h += `<div class="mjM${m.yo ? ' yo' : ''}${fin ? ' fin' : ''}${borr ? ' no' : ''}${m.e === 'mal' ? ' mal' : m.e ? ' va' : ''}"${borr ? '' : ` data-mjm="${esc(id)}" role="button" tabindex="0"`}><span class="sr">${m.yo ? mjL('Tú:', 'You:', 'Você:') : esc(CHM.q.nombre) + ':'}</span><p>${borr ? mjL('Mensaje borrado', 'Message deleted', 'Mensagem apagada') : esc(m.texto)}</p><small>${pie}</small></div>`;
    if (m.id && m.id === ultVisto && m.id === ultYo && i === T0.length - 1) h += `<span class="mjV">${mjL('Visto', 'Seen', 'Visto')}</span>`;
  });
  c.innerHTML = h;
}
function mjPie() {
  const f = $('#mjDlg .mjPie'), e = mjEstado().e;
  if (!CHM.puede) { const t = f.querySelector('textarea'); if (t && CHM.o) CHM.borrador[CHM.o] = t.value;
    f.innerHTML = `<p class="mjNo">${e === 'apagado' ? mjL('Tienes el chat apagado. Enciéndelo en la pestaña Chat para escribir.', 'Your chat is off. Turn it on in the Chat tab to write.', 'Seu chat está desligado. Ligue na aba Chat para escrever.') : e === 'cerrado' ? mjL('Tu chat está cerrado por una denuncia.', 'Your chat is closed because of a report.', 'Seu chat está fechado por causa de uma denúncia.') : !CHM.amigos ? mjL('Para escribirse, los dos tienen que seguirse.', 'To message each other, you both need to follow each other.', 'Para trocar mensagens, os dois precisam se seguir.') : mjL('Ahora no pueden escribirse por aquí.', 'You can’t message each other here right now.', 'Agora vocês não podem se escrever por aqui.')}</p>`; return; }
  f.innerHTML = `<p class="mjLe" hidden></p><form><textarea rows="1" maxlength="${CHM_MAX}" placeholder="${mjL('Escribe un mensaje…', 'Write a message…', 'Escreva uma mensagem…')}" aria-label="${mjL('Escribe un mensaje', 'Write a message', 'Escreva uma mensagem')}" enterkeyhint="enter"></textarea><button class="mark set mjEnv" aria-label="${mjL('Enviar', 'Send', 'Enviar')}"><svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h13M12 5l7 7-7 7"/></svg></button></form>`;
  const t = f.querySelector('textarea'), b = f.querySelector('.mjEnv'), l = f.querySelector('.mjLe');
  const mide = () => { t.style.height = 'auto'; t.style.height = Math.min(132, t.scrollHeight + 2) + 'px'; b.disabled = !t.value.trim(); const q = CHM_MAX - t.value.length; l.hidden = q > 100; l.textContent = q; l.classList.toggle('mal', q === 0); };
  t.value = CHM.borrador[CHM.o] || ''; t.oninput = () => { CHM.uso = Date.now(); mide(); }; mide();
  // con teclado de verdad, Enter envía y Mayús + Enter baja de línea; en el teléfono Enter baja de línea y se envía con el botón
  t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover: hover) and (pointer: fine)').matches) { e.preventDefault(); f.querySelector('form').requestSubmit(); } };
  b.onpointerdown = e => e.preventDefault();   // no quita el teclado del teléfono
  f.querySelector('form').onsubmit = e => { e.preventDefault(); const x = t.value.trim(); if (!x) return; t.value = ''; delete CHM.borrador[CHM.o]; mide(); mjEnvia(x); };
}
async function mjEnvia(texto, otra) {
  const o = CHM.o, m = otra ?? { yo: true, texto, creado: new Date().toISOString(), cid: Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join('') };   // el mismo cid al reintentar: el servidor no lo repite
  m.e = 'va'; if (!otra) CHM.P.push(m); CHM.uso = Date.now(); mjPinta(); mjBaja();
  try { const r = await redRpc('red_chat_enviar', { o, texto: m.texto, cid: m.cid }); if (CHM.o !== o) return; mjMete([r]); mjPinta(); mjBaja(); mjCita(); }
  catch (e) { if (CHM.o !== o) return; m.e = 'mal'; mjPinta(); mjBaja(); if (!e.sinRed) { aviso(mjErr(e)); mjTrae(); } }
}
async function mjToca(id) {
  if (id[0] === 'p') { const m = CHM.P.find(x => 'p' + x.cid === id); if (m?.e !== 'mal') return; const r = await elegir(mjL('Este mensaje no se envió.', 'This message wasn’t sent.', 'Esta mensagem não foi enviada.'), [['re', mjL('Reintentar', 'Try again', 'Tentar de novo')], ['no', mjL('Descartar', 'Discard', 'Descartar')]]);
    if (r === 're') mjEnvia(null, m); else if (r === 'no') { CHM.P = CHM.P.filter(x => x !== m); mjPinta(); } return; }
  const m = CHM.M.find(x => x.id === +id); if (!m?.texto) return;
  const r = await elegir(mjL('¿Qué quieres hacer con este mensaje?', 'What do you want to do with this message?', 'O que você quer fazer com esta mensagem?'), [['co', mjL('Copiar', 'Copy', 'Copiar')], m.yo ? ['bo', mjL('Borrar para los dos', 'Delete for both', 'Apagar para os dois')] : ['de', mjL('Denunciar este chat', 'Report this chat', 'Denunciar este chat')]]);
  if (r === 'co') try { await navigator.clipboard.writeText(m.texto); } catch { aviso(mjL('No se pudo copiar.', 'It couldn’t be copied.', 'Não deu para copiar.')); }
  else if (r === 'de') mjDenuncia();
  else if (r === 'bo') try { await redRpc('red_chat_borrar', { id: m.id }); m.texto = null; mjPinta(); } catch (e) { aviso(mjErr(e)); }
}
async function mjOpciones() {
  const o = CHM.o, n = CHM.q.nombre, r = await elegir(mjL('Conversación con ', 'Conversation with ', 'Conversa com ') + n, [
    ...(CHM.M.length ? [['si', CHM.sil ? mjL('Volver a recibir avisos de este chat', 'Get notified about this chat again', 'Voltar a receber avisos deste chat') : mjL('Silenciar los avisos de este chat', 'Mute this chat’s notifications', 'Silenciar os avisos deste chat')], ['va', mjL('Vaciar la conversación (solo para mí)', 'Clear the conversation (only for me)', 'Limpar a conversa (só para mim)')], ['de', mjL('Denunciar este chat', 'Report this chat', 'Denunciar este chat')]] : []),
    ['bl', mjL('Bloquear a esta persona', 'Block this person', 'Bloquear esta pessoa')]]);
  if (!r || CHM.o !== o) return;
  try {
    if (r === 'si') { await redRpc('red_chat_silencio', { o, si: !CHM.sil }); CHM.sil = !CHM.sil; mjCab(); }
    else if (r === 'de') mjDenuncia();
    else if (r === 'va') { if (!await pregunta(mjL('¿Vaciar la conversación? Desaparece de tu teléfono y no se puede deshacer. La otra persona la sigue viendo.', 'Clear the conversation? It disappears for you and can’t be undone. The other person still sees it.', 'Limpar a conversa? Ela some para você e não dá para desfazer. A outra pessoa continua vendo.'), { si: mjL('Vaciar', 'Clear', 'Limpar'), no: mjL('Cancelar', 'Cancel', 'Cancelar'), peligro: true })) return;
      await redRpc('red_chat_vaciar', { o }); $('#mjDlg').close(); }
    else if (r === 'bl') { if (!await pregunta(mjL(`¿Bloquear a ${n}? Dejan de seguirse, no podrá ver tu perfil ni escribirte, y este chat se oculta para los dos.`, `Block ${n}? You’ll stop following each other, they won’t be able to see your profile or message you, and this chat is hidden for both.`, `Bloquear ${n}? Vocês deixam de se seguir, essa pessoa não poderá ver seu perfil nem escrever para você, e este chat fica oculto para os dois.`), { si: mjL('Bloquear', 'Block', 'Bloquear'), no: mjL('Cancelar', 'Cancel', 'Cancelar'), peligro: true })) return;
      await redRpc('red_bloquear', { o, si: true }); $('#mjDlg').close(); }
  } catch (e) { aviso(mjErr(e)); }
}

// ---------- denunciar ----------
const CHM_MOT = [['Acoso, insultos o amenazas', 'Harassment, insults or threats', 'Assédio, ofensas ou ameaças'], ['Mensajes sexuales que no pedí', 'Sexual messages I didn’t ask for', 'Mensagens sexuais que eu não pedi'], ['Creo que es menor de edad', 'I think they’re under 18', 'Acho que é menor de idade'], ['Estafa, venta o spam', 'Scam, sales or spam', 'Golpe, venda ou spam'], ['Se hace pasar por otra persona', 'Pretends to be someone else', 'Finge ser outra pessoa'], ['Otra cosa', 'Something else', 'Outra coisa']];
function mjWin(id, tit) {
  mjCss(); let d = $('#' + id); if (!d) { d = document.createElement('dialog'); d.id = id; d.className = 'mjWin'; d.setAttribute('translate', 'no'); document.body.append(d); d.addEventListener('click', e => { if (e.target.closest('[data-mjx]')) d.close(); }); }
  d.setAttribute('aria-label', tit); d.cab = `<div class="mjWc"><h2>${esc(tit)}</h2><button type="button" data-mjx aria-label="${mjL('Cerrar', 'Close', 'Fechar')}">${mjIc('no')}</button></div>`; return d;
}
function mjDenuncia() {
  const o = CHM.o, d = mjWin('mjDen', mjL('Denunciar este chat', 'Report this chat', 'Denunciar este chat'));
  d.innerHTML = d.cab + `<form>${CHM_MOT.map((m, i) => `<label class="chk"><input type="radio" name="mjMot" value="${i}"> ${mjL(...m)}</label>`).join('')}
    <textarea maxlength="220" aria-label="${mjL('Cuenta algo más (opcional)', 'Tell us more (optional)', 'Conte algo mais (opcional)')}" placeholder="${mjL('Cuenta algo más (opcional)', 'Tell us more (optional)', 'Conte algo mais (opcional)')}"></textarea>
    <label class="chk"><input type="checkbox" id="mjTb" checked> ${mjL('Bloquear también a esta persona', 'Also block this person', 'Bloquear também esta pessoa')}</label>
    <p>${mjL('A quien administra Ímpetu le llegan el motivo, quién eres y una copia de los últimos 40 mensajes que ves aquí. A la otra persona no se le dice quién la denunció.', 'Whoever runs Ímpetu receives the reason, who you are and a copy of the last 40 messages you see here. The other person isn’t told who reported them.', 'Quem administra o Ímpetu recebe o motivo, quem é você e uma cópia das últimas 40 mensagens que você vê aqui. A outra pessoa não fica sabendo quem denunciou.')}</p>
    <p>${mjL('Si tú u otra persona están en peligro, llama primero al número de emergencias de tu país: aquí no hay nadie mirando a toda hora.', 'If you or someone else is in danger, call your country’s emergency number first: nobody is watching here around the clock.', 'Se você ou outra pessoa estiver em perigo, ligue primeiro para o número de emergência do seu país: aqui não há ninguém olhando o tempo todo.')}</p>
    <p class="mjEr" role="alert"></p><button class="mark set mjSi">${mjL('Enviar denuncia', 'Send report', 'Enviar denúncia')}</button></form>`;
  d.querySelector('form').onchange = () => { d.querySelector('.mjEr').textContent = ''; };
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const i = d.querySelector('[name="mjMot"]:checked')?.value, E = d.querySelector('.mjEr'), b = d.querySelector('.mjSi'); if (i == null) return void (E.textContent = mjL('Elige un motivo.', 'Choose a reason.', 'Escolha um motivo.'));
    b.disabled = true; E.textContent = ''; const bl = d.querySelector('#mjTb').checked, x = d.querySelector('textarea').value.trim();
    try { await redRpc('red_chat_denunciar', { o, motivo: CHM_MOT[i][0] + (x ? ': ' + x : ''), bloquear: bl }); d.close(); if (bl) $('#mjDlg').close();
      aviso(bl ? mjL('Denuncia enviada. La persona quedó bloqueada.', 'Report sent. The person is now blocked.', 'Denúncia enviada. A pessoa foi bloqueada.') : mjL('Denuncia enviada.', 'Report sent.', 'Denúncia enviada.')); }
    catch (er) { b.disabled = false; E.textContent = mjErr(er); }
  };
  d.showModal();
}

// ---------- denuncias recibidas: solo la cuenta del dueño de la app (el servidor lo comprueba en cada llamada) ----------
const CHD = { n: null, L: [] }, CHD_T = { chat: ['Chat', 'Chat', 'Chat'], perfil: ['Perfil', 'Profile', 'Perfil'], post: ['Foto', 'Photo', 'Foto'], comentario: ['Comentario', 'Comment', 'Comentário'] };
async function mjdMira() { if (!auth() || typeof OPI !== 'object' || OPI.n == null || !navigator.onLine) { if (!auth()) CHD.n = null; return mjdMenu(); } try { CHD.n = await redRpc('sl_denuncias_yo'); } catch {} mjdMenu(); }
function mjdMenu() {
  let b = $('#meMDenR'); if (!b) { const r = $('#meMOpiR'); if (!r) return; b = document.createElement('button'); b.type = 'button'; b.id = 'meMDenR'; b.setAttribute('role', 'menuitem'); b.setAttribute('translate', 'no'); b.onclick = () => { meClose(); mjdAbre(); }; r.after(b); }
  b.classList.toggle('hide', CHD.n == null || !auth()); b.textContent = mjL('Denuncias recibidas', 'Reports received', 'Denúncias recebidas') + (CHD.n ? ` (${CHD.n > 99 ? '99+' : CHD.n})` : '');
}
async function mjdAbre() {
  const d = mjWin('mjdDlg', mjL('Denuncias recibidas', 'Reports received', 'Denúncias recebidas')); d.innerHTML = d.cab + `<p>${mjL('Cargando…', 'Loading…', 'Carregando…')}</p>`; if (!d.open) d.showModal();
  try { CHD.L = await redRpc('sl_denuncias'); CHD.n = 0; mjdMenu(); mjdPinta(); }
  catch (e) { d.querySelector('p').textContent = /autorizado|sesión/.test(e.message) ? mjL('Solo se ven con la cuenta del dueño de Ímpetu.', 'Only the Ímpetu owner’s account can see this.', 'Só a conta do dono do Ímpetu vê isto.') : mjErr(e); }
}
function mjdPinta() {
  const d = $('#mjdDlg'), q = p => p ? `${esc(p.nombre)} (@${esc(p.usuario)})` : mjL('una cuenta borrada', 'a deleted account', 'uma conta apagada'), L = [...CHD.L].sort((a, b) => a.hecha - b.hecha || b.id - a.id);
  d.innerHTML = d.cab + (L.map(x => `<article class="mjDen${x.nueva ? ' nueva' : ''}" data-d="${+x.id}"><h3>${mjL(...CHD_T[x.tipo])}: ${q(x.a)}</h3><time>${esc(mjDia(x.creado))}, ${esc(mjHora(x.creado))}${x.hecha ? ' · ' + mjL('resuelta', 'resolved', 'resolvida') : ''}</time><p>${esc(x.motivo || mjL('Sin motivo escrito.', 'No reason written.', 'Sem motivo escrito.'))}</p><p style="font-size:13px;color:var(--mut)">${mjL('Denunció: ', 'Reported by: ', 'Denunciou: ')}${q(x.de)}</p>${x.texto ? `<p>«${esc(x.texto)}»</p>` : ''}
    ${x.prueba?.length ? `<details><summary>${mjL('Ver los mensajes', 'See the messages', 'Ver as mensagens')} (${x.prueba.length})</summary><ol>${x.prueba.map(m => `<li><small>${m.d ? q(x.de) : q(x.a)} · ${esc(mjDia(m.c))}, ${esc(mjHora(m.c))}</small>${m.t == null ? `<i>${mjL('Mensaje borrado', 'Message deleted', 'Mensagem apagada')}</i>` : esc(m.t)}</li>`).join('')}</ol></details>` : ''}
    <div class="row">${x.a ? `<button type="button" data-q="${x.cerrado ? 'reabrir' : 'cerrar'}">${x.cerrado ? mjL('Volver a abrirle el chat', 'Reopen their chat', 'Reabrir o chat') : mjL('Cerrarle el chat', 'Close their chat', 'Fechar o chat')}</button>` : ''}<button type="button" data-q="${x.hecha ? 'abrir' : 'hecha'}">${x.hecha ? mjL('Volver a pendientes', 'Back to pending', 'Voltar a pendentes') : mjL('Marcar resuelta', 'Mark resolved', 'Marcar resolvida')}</button><button type="button" data-q="borrar">${mjL('Borrar', 'Delete', 'Apagar')}</button></div></article>`).join('')
    || `<p>${mjL('No hay ninguna. Si alguien denuncia un perfil, una foto, un comentario o un chat, aparece aquí.', 'There are none. If someone reports a profile, a photo, a comment or a chat, it shows up here.', 'Não há nenhuma. Se alguém denunciar um perfil, uma foto, um comentário ou um chat, aparece aqui.')}</p>`);
  d.querySelectorAll('[data-q]').forEach(b => b.onclick = async () => { const id = +b.closest('[data-d]').dataset.d, que = b.dataset.q, x = CHD.L.find(y => y.id === id);
    if (que === 'borrar' && !await pregunta(mjL('¿Borrar esta denuncia? No se puede deshacer.', 'Delete this report? It can’t be undone.', 'Apagar esta denúncia? Não dá para desfazer.'), { si: mjL('Borrar', 'Delete', 'Apagar'), no: mjL('Cancelar', 'Cancel', 'Cancelar'), peligro: true })) return;
    if (que === 'cerrar' && !await pregunta(mjL('¿Cerrarle el chat? Podrá leer lo que ya tenía, pero no escribir ni recibir mensajes de nadie.', 'Close their chat? They’ll be able to read what they already had, but not write or receive messages from anyone.', 'Fechar o chat? A pessoa poderá ler o que já tinha, mas não escrever nem receber mensagens de ninguém.'), { si: mjL('Cerrar', 'Close', 'Fechar'), no: mjL('Cancelar', 'Cancel', 'Cancelar'), peligro: true })) return;
    b.disabled = true;
    try { await redRpc('sl_denuncia_marca', { id, que }); if (que === 'borrar') CHD.L = CHD.L.filter(y => y !== x); else if (que === 'cerrar' || que === 'reabrir') CHD.L.forEach(y => { if (y.a?.uid === x.a.uid) y.cerrado = que === 'cerrar'; }); else x.hecha = que === 'hecha'; x.nueva = false; const s = d.scrollTop; mjdPinta(); d.scrollTop = s; }
    catch (e) { b.disabled = false; aviso(mjErr(e)); } });
}
setTimeout(mjdMira, 7000); $('#meMenu')?.addEventListener('beforetoggle', e => { if (e.newState === 'open') { mjdMenu(); if (CHD.n == null) mjdMira(); } });
