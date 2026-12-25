// ---------- Opiniones: quien usa la app cuenta qué falla o qué le falta, y el dueño las lee aquí mismo ----------
// Se abre desde el pie de cada pantalla, ⚙ › «Dar mi opinión» y el asistente. Va con el nombre de la pantalla que se ve.
// Es anónima: no lleva cuenta, correo, equipo ni datos de atletas (servidor: supabase/opiniones.sql). Sin internet espera
// en el teléfono y sale sola al volver la conexión. «Opiniones recibidas» (⚙) solo aparece en la cuenta del dueño.
// Los textos van aquí en los tres idiomas; lo que escribe la gente nunca se traduce.
const oL = (...a) => a[{ es: 0, en: 1, pt: 2 }[LANG] ?? 0] ?? a[0];
const OPI = { n: null, L: [], v: 'pend', p: '', env: null };
const OPI_T = {
  falla: { ic: 'alerta', t: oL('Algo falla', 'Something’s wrong', 'Algo não funciona'), ph: oL('¿Qué hiciste y qué pasó?', 'What did you do and what happened?', 'O que você fez e o que aconteceu?') },
  falta: { ic: 'mas', t: oL('Me falta algo', 'Something’s missing', 'Falta algo'), ph: oL('¿Qué te gustaría poder hacer?', 'What would you like to be able to do?', 'O que você gostaria de poder fazer?') },
  otra: { ic: 'coment', t: oL('Otra cosa', 'Something else', 'Outra coisa'), ph: oL('Cuéntanos lo que quieras de Ímpetu.', 'Tell us anything about Ímpetu.', 'Conte o que quiser sobre o Ímpetu.') } };
const opIco = ic => `<svg class="ic" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const opGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

// ---------- lo que acompaña al mensaje ----------
// la pantalla que se ve, con el mismo nombre que usan los recorridos (en español: así la lee el dueño)
function opPant() { let e = null; try { const k = rcClave(true); e = k && rcDe(k); } catch {} return String(e?.t || (typeof RCT === 'object' && RCT[mode]?.t) || 'Ímpetu').trim().slice(0, 80); }
function opEquipo() {
  const u = navigator.userAgent, ios = /iP(hone|ad|od)/.exec(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1 && ['iPad']);
  const so = ios ? ios[0] + (/OS (\d+[_\d]*)/.exec(u) ? ' iOS ' + /OS (\d+[_\d]*)/.exec(u)[1].replace(/_/g, '.') : '') : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux|CrOS/.test(u) ? 'Linux' : '?';
  const nav = NATIVE ? 'app de Android' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /Edg/.test(u) ? 'Edge' : /OPR/.test(u) ? 'Opera' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'otro navegador';
  return [so, nav, !NATIVE && matchMedia('(display-mode: standalone)').matches && 'instalada', innerWidth + '×' + innerHeight].filter(Boolean).join(' · ').slice(0, 80);
}
async function opVersion() { try { return (await caches.keys()).map(k => /^saltolab-(v\d+)$/.exec(k)?.[1]).filter(Boolean).sort((a, b) => b.slice(1) - a.slice(1))[0] || null; } catch { return null; } }
// el último error que la app anotó en la última media hora, sin direcciones ni textos entre comillas (podrían ser datos)
function opError() {
  const e = typeof ERR !== 'undefined' && ERR.at(-1); if (!e || Date.now() - Date.parse(e.t) > 18e5) return null;
  return `${e.m} | ${e.s}`.replace(/https?:\/\/[^\s|)]*\//g, '').replace(/"[^"]*"|'[^']*'|«[^»]*»/g, '…').slice(0, 400);
}
// número al azar de este teléfono: el servidor solo lo usa para frenar envíos repetidos y lo olvida al día siguiente
function opTel() { let t = localStorage.getItem('saltolab_opiTel'); if (!t) { t = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('saltolab_opiTel', t); } return t; }

// ---------- enviar ----------
// si no llega (sin internet, servidor caído) queda en este teléfono hasta 14 días y se reintenta al abrir la app o al volver la conexión
const opCola = () => opGet('saltolab_opi', []).filter(x => x?.o && Date.now() - x.t < 12096e5);
const opGuarda = L => L.length ? localStorage.setItem('saltolab_opi', JSON.stringify(L.slice(-10))) : localStorage.removeItem('saltolab_opi');
const opMal = e => e?.status === 400 && !/limite/.test(e.message);   // el servidor no la acepta: reintentar no sirve
function opVacia() {
  if (OPI.env || !navigator.onLine || !opCola().length) return OPI.env;
  return OPI.env = (async () => {
    for (const x of opCola()) {
      try { await rpc('sl_opinion', { o: x.o }); } catch (e) { if (!opMal(e)) break; }
      opGuarda(opCola().filter(y => y.t !== x.t));
    }
  })().finally(() => { OPI.env = null; });
}
async function opEnvia(o) {   // 'ok', 'luego' (guardada), 'limite' o 'mal'
  if (navigator.onLine) try { await rpc('sl_opinion', { o }); return 'ok'; } catch (e) { if (/limite/.test(e.message)) return 'limite'; if (opMal(e)) return 'mal'; }
  opGuarda([...opCola(), { t: Date.now(), o }]); return 'luego';
}

// ---------- ventana para escribir ----------
function opCss() {
  if ($('#opCss')) return;
  const s = document.createElement('style'); s.id = 'opCss';
  s.textContent = `
.opPie { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; max-width:440px; min-height:48px; margin:18px auto 0; padding:10px 16px; background:none; border:1px dashed var(--line2, var(--line)); border-radius:14px; color:var(--mut); font-size:14px; line-height:1.3; }
.opPie .ic { width:18px; height:18px; flex:none; color:var(--acc); } .opPie:hover, .opPie:focus-visible { color:var(--tx); border-color:var(--acc); }
.opDlg { width:min(480px, calc(100vw - 20px)); max-width:none; max-height:calc(100dvh - 28px); overflow:auto; overscroll-behavior:contain; }
.opCab { display:flex; align-items:center; gap:10px; margin:0 0 12px; } .opCab h2 { margin:0; flex:1; font-size:20px; } .opCab button { flex:none; width:44px; height:44px; min-height:0; padding:0; display:grid; place-items:center; background:none; border:0; color:var(--mut); }
.opTipos { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; border:0; padding:0; margin:0 0 14px; min-width:0; }
.opTipos label { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; min-height:72px; margin:0; padding:8px 4px; border:1px solid var(--line); border-radius:14px; color:var(--tx); font-size:13.5px; line-height:1.2; text-align:center; cursor:pointer; }
.opTipos input { position:absolute; opacity:0; inset:0; width:100%; height:100%; margin:0; cursor:pointer; } .opTipos .ic { width:20px; height:20px; color:var(--mut); }
.opTipos label:has(:checked) { border-color:var(--acc); background:color-mix(in srgb, var(--acc) 14%, transparent); font-weight:600; } .opTipos label:has(:checked) .ic { color:var(--acc); }
.opTipos label:has(:focus-visible) { outline:2px solid var(--acc); outline-offset:2px; }
.opLab { display:block; margin:0 0 12px; font-size:14px; color:var(--mut); } .opLab select, .opLab textarea { display:block; width:100%; box-sizing:border-box; margin-top:6px; font-size:16px; color:var(--tx); }
.opLab textarea { min-height:118px; resize:vertical; line-height:1.4; padding:12px; font-family:inherit; }
.opNota { margin:0 0 6px; font-size:13px; line-height:1.45; color:var(--mut); } .opDlg details { margin:0 0 10px; font-size:13px; color:var(--mut); } .opDlg summary { cursor:pointer; padding:6px 0; color:var(--acc); } .opDlg details ul { margin:0; padding-left:18px; line-height:1.5; overflow-wrap:anywhere; }
.opErr { min-height:1.2em; margin:0 0 8px; font-size:14px; color:var(--warn, #ffb547); }
.opDlg .opSi { width:100%; min-height:50px; font-size:16px; }
.opGra { text-align:center; padding:10px 0 4px; } .opGra .ic { width:44px; height:44px; color:var(--acc); } .opGra h2 { margin:10px 0 6px; font-size:20px; } .opGra p { margin:0 0 18px; color:var(--mut); line-height:1.45; }
.opFil { display:flex; gap:8px; margin:0 0 12px; flex-wrap:wrap; } .opFil button { flex:1 1 120px; min-height:44px; } .opFil button.on { border-color:var(--acc); background:color-mix(in srgb, var(--acc) 14%, transparent); font-weight:600; } .opFil select { flex:1 1 100%; min-height:44px; font-size:15px; }
.opi { border:1px solid var(--line); border-radius:14px; padding:12px 14px; margin:0 0 10px; } .opi.nueva { border-color:var(--acc); }
.opiH { display:flex; align-items:center; gap:7px; flex-wrap:wrap; font-size:13px; color:var(--mut); } .opiH .ic { width:16px; height:16px; color:var(--acc); } .opiH b { color:var(--tx); font-size:14px; } .opiH time { margin-left:auto; }
.opi .opiT { margin:8px 0; font-size:15.5px; line-height:1.45; white-space:pre-line; overflow-wrap:anywhere; } .opi small { display:block; font-size:12.5px; line-height:1.4; color:var(--mut); overflow-wrap:anywhere; }
.opiB { display:flex; gap:8px; margin-top:10px; } .opiB button { flex:1; min-height:44px; font-size:14px; }
.opVac { text-align:center; color:var(--mut); padding:22px 8px; line-height:1.5; margin:0; }
#meBtn.opNueva { position:relative; overflow:visible; } #meBtn.opNueva::after { content:""; position:absolute; top:-2px; right:-2px; width:12px; height:12px; border-radius:50%; background:var(--acc); border:2px solid var(--bg); }
#meBtn.opNueva img { border-radius:inherit; }`;
  document.head.append(s);
}
function opDlg(id, tit) {
  opCss(); let d = $('#' + id);
  if (!d) { d = document.createElement('dialog'); d.id = id; d.className = 'opDlg'; d.setAttribute('translate', 'no'); document.body.append(d);
    d.addEventListener('click', e => { if (e.target.closest('[data-opx]')) d.close(); }); }
  d.setAttribute('aria-label', tit); return d;
}
const opCab = t => `<div class="opCab"><h2>${esc(t)}</h2><button type="button" data-opx aria-label="${oL('Cerrar', 'Close', 'Fechar')}">${opIco('no')}</button></div>`;
async function opAbre({ tipo = null, texto = '' } = {}) {
  const pant = opPant(), eq = opEquipo(), ver = await opVersion(), err = opError(), tit = oL('Cuéntanos', 'Tell us', 'Conte para nós'), d = opDlg('opDlg', tit), B = opGet('saltolab_opiB', {});   // B: lo que quedó a medio escribir
  if (d.open) return;
  const gen = oL('Toda la app', 'The whole app', 'O app todo'), perfil = localStorage.getItem('saltolab_perfil');
  d.innerHTML = opCab(tit) + `<form>
    <fieldset class="opTipos" aria-label="${oL('Tipo de opinión', 'Type of feedback', 'Tipo de opinião')}">${Object.entries(OPI_T).map(([k, x]) => `<label><input type="radio" name="opT" value="${k}">${opIco(x.ic)}${esc(x.t)}</label>`).join('')}</fieldset>
    <label class="opLab">${oL('Sobre qué pantalla', 'About which screen', 'Sobre qual tela')}<select id="opP"><option value="${esc(pant)}">${esc(T(pant))}</option><option value="Toda la app">${gen}</option></select></label>
    <label class="opLab">${oL('Tu mensaje', 'Your message', 'Sua mensagem')}<textarea id="opM" maxlength="1000" rows="4"></textarea></label>
    <p class="opNota">${oL('Es anónimo, así que no podremos responderte. No escribas nombres, teléfonos ni datos de salud.', 'It’s anonymous, so we can’t reply to you. Don’t write names, phone numbers or health information.', 'É anônimo, então não poderemos responder. Não escreva nomes, telefones nem dados de saúde.')}</p>
    <details><summary>${oL('Ver qué se envía', 'See what is sent', 'Ver o que é enviado')}</summary><ul id="opQ"></ul></details>
    <p class="opErr" role="alert"></p><button class="mark set opSi" id="opSi">${oL('Enviar', 'Send', 'Enviar')}</button></form>`;
  const M = d.querySelector('#opM'), E = d.querySelector('.opErr'), P = d.querySelector('#opP'), tp = () => d.querySelector('[name="opT"]:checked')?.value;
  const rol = perfil === 'coach' ? oL('Entrenador', 'Coach', 'Treinador') : perfil === 'atleta' ? oL('Atleta', 'Athlete', 'Atleta') : null;
  const pinta = () => { M.placeholder = OPI_T[tp()]?.ph ?? '';
    d.querySelector('#opQ').innerHTML = [oL('Tu mensaje, el tipo y la pantalla', 'Your message, its type and the screen', 'Sua mensagem, o tipo e a tela'), rol && oL('Perfil: ', 'Profile: ', 'Perfil: ') + rol, oL('Teléfono: ', 'Phone: ', 'Celular: ') + eq, oL('Idioma: ', 'Language: ', 'Idioma: ') + LANG, ver && oL('Versión de la app: ', 'App version: ', 'Versão do app: ') + ver,
      err && tp() === 'falla' && oL('Último error de la app: ', 'Last app error: ', 'Último erro do app: ') + err, oL('Un número al azar para frenar envíos repetidos; se borra al día siguiente', 'A random number to stop repeated sends; deleted the next day', 'Um número aleatório para evitar envios repetidos; é apagado no dia seguinte')].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join(''); };
  const t0 = tipo || B.tipo; if (t0 && OPI_T[t0]) d.querySelector(`[name="opT"][value="${t0}"]`).checked = true;
  M.value = String(texto || B.texto || '').slice(0, 1000); pinta();
  const borr = () => M.value.trim() ? localStorage.setItem('saltolab_opiB', JSON.stringify({ tipo: tp(), texto: M.value })) : localStorage.removeItem('saltolab_opiB');
  d.querySelector('.opTipos').onchange = () => { E.textContent = ''; pinta(); borr(); }; M.oninput = () => { E.textContent = ''; borr(); };
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const b = d.querySelector('#opSi'), m = M.value.trim(); if (b.disabled) return;
    if (!tp()) { E.textContent = oL('Elige primero una de las tres opciones.', 'First choose one of the three options.', 'Escolha primeiro uma das três opções.'); return d.querySelector('[name="opT"]').focus(); }
    if (m.length < 3) { E.textContent = oL('Escribe tu mensaje.', 'Write your message.', 'Escreva sua mensagem.'); return M.focus(); }
    b.disabled = true; b.textContent = oL('Enviando…', 'Sending…', 'Enviando…');
    const r = await opEnvia({ tipo: tp(), texto: m, pantalla: P.value, perfil, version: ver, equipo: eq, idioma: LANG, error: tp() === 'falla' ? err : null, tel: opTel() });
    if (r === 'limite' || r === 'mal') { b.disabled = false; b.textContent = oL('Enviar', 'Send', 'Enviar');
      E.textContent = r === 'mal' ? oL('No se pudo enviar. Cambia un poco el mensaje e inténtalo otra vez.', 'It couldn’t be sent. Change the message a little and try again.', 'Não deu para enviar. Mude um pouco a mensagem e tente de novo.') : oL('Hoy ya no se pueden enviar más. Tu mensaje queda aquí: inténtalo mañana.', 'No more can be sent today. Your message stays here: try again tomorrow.', 'Hoje não dá para enviar mais. Sua mensagem fica aqui: tente amanhã.'); return; }
    localStorage.removeItem('saltolab_opiB');
    d.innerHTML = `<div class="opGra" role="status">${opIco(r === 'ok' ? 'ok' : 'reloj')}<h2>${oL('Gracias', 'Thank you', 'Obrigado')}</h2><p>${r === 'ok' ? oL('Tu opinión llegó a quien hace Ímpetu.', 'Your feedback reached the person who makes Ímpetu.', 'Sua opinião chegou a quem faz o Ímpetu.')
      : oL('Quedó guardada en este teléfono. Se envía sola cuando vuelva la conexión y abras la app.', 'It’s saved on this phone. It will be sent by itself when you’re back online and open the app.', 'Ficou salva neste celular. Será enviada sozinha quando a conexão voltar e você abrir o app.')}</p><button type="button" class="mark set opSi" data-opx>${oL('Listo', 'Done', 'Pronto')}</button></div>`;
    d.querySelector('[data-opx]').focus(); if (r === 'ok' && typeof sonido === 'function') try { sonido('guardado'); } catch {}
    if (OPI.n != null) opMira(true);
  };
  d.showModal(); if (t0) M.focus({ preventScroll: true });
}

// ---------- opiniones recibidas (solo la cuenta del dueño; el servidor lo comprueba en cada llamada) ----------
async function opMira(ya) {
  if (false || !navigator.onLine || (!ya && Date.now() - opGet('saltolab_opiNo', 0) < 6048e5)) return;   // a quien no es el dueño se le pregunta una vez por semana
  try { const n = await rpc('sl_opiniones_yo', {}, null); if (n == null) { localStorage.setItem('saltolab_opiNo', Date.now()); OPI.n = null; } else { localStorage.removeItem('saltolab_opiNo'); OPI.n = n; } opMenu(); } catch {}
}
function opMenu() {
  const b = $('#meMOpiR'); if (!b) return; b.classList.toggle('hide', OPI.n == null );
  b.textContent = oL('Opiniones recibidas', 'Feedback received', 'Opiniões recebidas') + (OPI.n ? ` (${OPI.n > 99 ? '99+' : OPI.n})` : '');
  if (OPI.n) opCss(); $('#meBtn').classList.toggle('opNueva', !!OPI.n && !false);
}
async function opRecibidas() {
  const tit = oL('Opiniones recibidas', 'Feedback received', 'Opiniões recebidas'), d = opDlg('opiDlg', tit);
  d.innerHTML = opCab(tit) + `<p class="opVac">${oL('Cargando…', 'Loading…', 'Carregando…')}</p>`; if (!d.open) d.showModal();
  try {
    if (false) throw new Error('cuenta');
    OPI.L = await rpc('sl_opiniones', {}, null); OPI.n = 0; OPI.p = ''; OPI.v = 'pend'; opMenu(); opPinta();
  } catch (e) {
    d.querySelector('.opVac').textContent = /cuenta|autorizado/.test(e.message) ? oL('Solo se ven con la cuenta del dueño de Ímpetu.', 'Only the Ímpetu owner’s account can see this.', 'Só a conta do dono do Ímpetu vê isto.') : oL('No se pudieron cargar. Revisa la conexión e inténtalo de nuevo.', 'They couldn’t be loaded. Check your connection and try again.', 'Não deu para carregar. Confira a conexão e tente de novo.');
  }
}
const opFecha = f => { const x = new Date(f), hoy = dayKey(x) === dayKey(Date.now()); return x.toLocaleString(LOC, hoy ? { hour: 'numeric', minute: '2-digit' } : { day: 'numeric', month: 'short', ...(x.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }); };
function opPinta() {
  const d = $('#opiDlg'), pend = OPI.L.filter(x => !x.hecha), base = OPI.v === 'pend' ? pend : OPI.L.filter(x => x.hecha), n = {};
  base.forEach(x => n[x.pantalla] = (n[x.pantalla] || 0) + 1); if (OPI.p && !n[OPI.p]) OPI.p = '';
  const L = base.filter(x => !OPI.p || x.pantalla === OPI.p), pc = pushCfg(), roles = { atleta: oL('Atleta', 'Athlete', 'Atleta'), coach: oL('Entrenador', 'Coach', 'Treinador') };
  d.innerHTML = opCab(oL('Opiniones recibidas', 'Feedback received', 'Opiniões recebidas'))
    + `<div class="opFil"><button type="button" data-opv="pend" aria-pressed="${OPI.v === 'pend'}">${oL('Pendientes', 'Pending', 'Pendentes')} (${pend.length})</button><button type="button" data-opv="hechas" aria-pressed="${OPI.v !== 'pend'}">${oL('Resueltas', 'Resolved', 'Resolvidas')} (${OPI.L.length - pend.length})</button>`
    + (Object.keys(n).length > 1 ? `<select aria-label="${oL('Pantalla', 'Screen', 'Tela')}"><option value="">${oL('Todas las pantallas', 'All screens', 'Todas as telas')}</option>${Object.entries(n).sort((a, b) => b[1] - a[1]).map(([p, c]) => `<option value="${esc(p)}"${p === OPI.p ? ' selected' : ''}>${esc(T(p))} (${c})</option>`).join('')}</select>` : '') + '</div>'
    + (L.map(x => `<article class="opi${x.nueva ? ' nueva' : ''}" data-opi="${+x.id}"><div class="opiH">${opIco(OPI_T[x.tipo]?.ic ?? 'coment')}<b>${esc(T(x.pantalla || '?'))}</b><span>${esc(OPI_T[x.tipo]?.t ?? '')}</span><time datetime="${esc(x.creado)}">${esc(opFecha(x.creado))}</time></div>
      <p class="opiT">${esc(x.texto)}</p><small>${esc([roles[x.perfil], x.equipo, x.version, x.idioma && x.idioma !== 'es' && { en: 'English', pt: 'Português' }[x.idioma]].filter(Boolean).join(' · '))}</small>${x.error ? `<small>${oL('Error de la app: ', 'App error: ', 'Erro do app: ')}${esc(x.error)}</small>` : ''}
      <div class="opiB"><button type="button" data-opm="${x.hecha ? 'abrir' : 'hecha'}"${x.hecha ? '' : ' class="mark set"'}>${x.hecha ? oL('Volver a pendientes', 'Back to pending', 'Voltar a pendentes') : oL('Marcar resuelta', 'Mark resolved', 'Marcar resolvida')}</button><button type="button" data-opm="borrar">${oL('Borrar', 'Delete', 'Apagar')}</button></div></article>`).join('')
      || `<p class="opVac">${OPI.v !== 'pend' ? oL('Aquí quedan las que marques como resueltas.', 'The ones you mark as resolved stay here.', 'Aqui ficam as que você marcar como resolvidas.') : OPI.L.length ? oL('No queda ninguna pendiente.', 'Nothing pending.', 'Nenhuma pendente.') : oL('Todavía no hay ninguna. Cuando alguien te escriba desde la app, aparece aquí.', 'None yet. When someone writes to you from the app, it shows up here.', 'Ainda não há nenhuma. Quando alguém escrever pelo app, aparece aqui.')}</p>`)
    + (pc ? `<label class="chk"><input type="checkbox" id="opAv"${(pc.prefs?.opinion ?? true) ? ' checked' : ''}> ${oL('Avisarme en este teléfono cuando llegue una', 'Notify me on this phone when one arrives', 'Me avisar neste celular quando chegar uma')}</label>`
      : `<p class="opNota">${oL('Para que te avise cuando llegue una, activa los avisos de este teléfono en ⚙ › «Avisos al teléfono».', 'To be notified when one arrives, turn on this phone’s notifications in ⚙ › “Phone notifications”.', 'Para receber um aviso quando chegar uma, ative os avisos deste celular em ⚙ › «Avisos no celular».')}</p>`);
  d.querySelectorAll('[data-opv]').forEach(b => { b.classList.toggle('on', b.dataset.opv === OPI.v); b.onclick = () => { OPI.v = b.dataset.opv; OPI.p = ''; opPinta(); }; });
  const s = d.querySelector('.opFil select'); if (s) s.onchange = () => { OPI.p = s.value; opPinta(); };
  const av = d.querySelector('#opAv'); if (av) av.onchange = () => { const c = pushCfg(); if (!c) return; pushCfgSet({ ...c, prefs: { ...(c.prefs || {}), opinion: av.checked } }); avisosYo().catch(() => {}); };
  d.querySelectorAll('[data-opm]').forEach(b => b.onclick = async () => {
    const id = +b.closest('[data-opi]').dataset.opi, que = b.dataset.opm;
    if (que === 'borrar' && !await pregunta(oL('¿Borrar esta opinión? No se puede deshacer.', 'Delete this feedback? It can’t be undone.', 'Apagar esta opinião? Não dá para desfazer.'), { si: oL('Borrar', 'Delete', 'Apagar'), no: oL('Cancelar', 'Cancel', 'Cancelar'), peligro: true })) return;
    b.disabled = true;
    try { await rpc('sl_opinion_marca', { id, que }, null); if (que === 'borrar') OPI.L = OPI.L.filter(x => x.id !== id); else { const x = OPI.L.find(x => x.id === id); x.hecha = que === 'hecha'; x.nueva = false; } const y = d.scrollTop; opPinta(); d.scrollTop = y; }
    catch { b.disabled = false; aviso(oL('No se pudo guardar el cambio. Revisa la conexión e inténtalo de nuevo.', 'The change couldn’t be saved. Check your connection and try again.', 'Não deu para salvar a mudança. Confira a conexão e tente de novo.')); }
  });
}

// ---------- accesos ----------
(() => {
  const pie = document.querySelector('footer.more'); if (!pie) return; opCss();
  const boton = (id, txt, ic) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.setAttribute('translate', 'no'); b.innerHTML = (ic ? opIco(ic) : '') + `<span>${txt}</span>`; return b; };
  const p = boton('opPie', oL('¿Algo falla o te falta algo aquí? Cuéntanos', 'Is something wrong or missing here? Tell us', 'Algo não funciona ou falta aqui? Conte para nós'), 'coment'); p.className = 'opPie'; p.onclick = () => opAbre(); pie.prepend(p);
  const ay = $('#meMExp'); if (ay) {
    const m = boton('meMOpi', oL('Dar mi opinión', 'Give feedback', 'Dar minha opinião')); m.setAttribute('role', 'menuitem'); m.onclick = () => { meClose(); opAbre(); }; ay.after(m);
    const r = boton('meMOpiR', ''); r.setAttribute('role', 'menuitem'); r.className = 'hide'; r.onclick = () => { meClose(); opRecibidas(); }; m.after(r);
    $('#meMenu').addEventListener('beforetoggle', e => { if (e.newState === 'open') opMenu(); });
  }
  addEventListener('online', () => setTimeout(opVacia, 1500));
  setTimeout(() => { opVacia(); opMira(); }, 4000);
})();

// ===== SOLO VISTA PREVIA: servidor simulado en este teléfono, nada se envía. Nunca publicar esta rama. =====
{ const hace = h => new Date(Date.now() - h * 36e5).toISOString(), real = rpc; let id = 4;
  const D = [
    { id: 3, tipo: 'falla', texto: 'Ejemplo: grabo el salto, toco Guardar y se queda pensando.', pantalla: 'Medir el salto', perfil: 'atleta', version: 'v248', equipo: 'Android · Chrome · instalada · 393×786', idioma: 'es', error: null, hecha: false, creado: hace(2), nueva: true },
    { id: 2, tipo: 'falta', texto: 'Ejemplo: me gustaría ver los partidos de mi equipo en el calendario.', pantalla: 'Hoy', perfil: 'atleta', version: 'v248', equipo: 'iPhone iOS 18.1 · Safari · 390×664', idioma: 'es', error: null, hecha: false, creado: hace(20), nueva: true },
    { id: 1, tipo: 'otra', texto: 'Ejemplo: Brinco me saca una sonrisa cada mañana.', pantalla: 'Hoy', perfil: 'coach', version: 'v247', equipo: 'Android · Samsung Internet · 412×780', idioma: 'es', error: null, hecha: true, creado: hace(50), nueva: false }];
  rpc = async (fn, a, t) => {
    if (fn === 'sl_opinion') { D.unshift({ ...a.o, tel: undefined, id: id++, hecha: false, creado: new Date().toISOString(), nueva: true }); return null; }
    if (fn === 'sl_opiniones_yo') return D.filter(x => x.nueva).length;
    if (fn === 'sl_opiniones') { const r = D.map(x => ({ ...x })); D.forEach(x => x.nueva = false); return r; }
    if (fn === 'sl_opinion_marca') { const i = D.findIndex(x => x.id === a.id); if (a.que === 'borrar') D.splice(i, 1); else D[i].hecha = a.que === 'hecha'; return null; }
    return real(fn, a, t); };
  const b = document.createElement('div'); b.setAttribute('translate', 'no'); b.style.cssText = 'margin:10px auto 0;max-width:1168px;padding:12px 14px;border:1px solid var(--acc);border-radius:14px;font-size:14px;line-height:1.45';
  b.innerHTML = '<b>Vista previa.</b> Nada de lo que escribas aquí se envía. Lo que mandes con el primer botón aparece en el segundo.<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" id="dem1" class="mark set" style="flex:1 1 150px;min-height:46px">1. Lo que ve el usuario</button><button type="button" id="dem2" style="flex:1 1 150px;min-height:46px">2. Lo que ves tú</button></div>';
  document.querySelector('main').before(b); b.querySelector('#dem1').onclick = () => opAbre(); b.querySelector('#dem2').onclick = () => opRecibidas(); localStorage.removeItem('saltolab_opiNo'); opMira(true); }
