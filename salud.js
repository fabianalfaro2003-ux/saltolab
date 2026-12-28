// ---------- Salud antes de entrenar: cuestionario de aptitud para la actividad física, tipo PAR-Q ----------
// Usa utilidades de app.js ($, $$, esc, db, athlete, selfAth, crew, coach, perf, esCoach, uid, persist, refresh, mode, LOC, TOOLS, toolOpen).
// Las preguntas están escritas para Ímpetu sobre los mismos temas que el PAR-Q+ (PAR-Q+ Collaboration; Warburton y cols. 2011):
// el PAR-Q+ oficial solo puede usarse completo y sin cambios, así que no se copia y, si hay algún «sí», se enlaza el oficial.
// Al atleta se le pide al abrir la app (perfil Atleta) si no lo ha respondido en los últimos 12 meses.
// Privacidad: las respuestas una por una se quedan en este teléfono (saltolab_parq). A db.tests (test 'parq'), que ve su entrenador,
// solo va el resultado: apto, consultar a un médico o con el visto bueno de su médico. No es un diagnóstico.

const SAL_KEY = 'saltolab_parq';
const SAL_Q = [
  '¿Algún médico te ha dicho que tienes un problema de corazón o la tensión (presión) alta?',
  '¿Sientes dolor en el pecho en reposo, en tu día a día o al hacer actividad física?',
  'En los últimos 12 meses, ¿has perdido el equilibrio por mareo o has perdido el conocimiento? Responde «No» si el mareo fue por respirar muy rápido durante un esfuerzo intenso.',
  '¿Te han diagnosticado alguna otra enfermedad crónica, como asma, diabetes o epilepsia?',
  '¿Tomas medicamentos recetados para una enfermedad crónica?',
  '¿Tienes ahora, o tuviste en los últimos 12 meses, un problema de huesos, articulaciones, músculos, ligamentos o tendones que podría empeorar al hacer más actividad física? Responde «No» si ya no te limita.',
  '¿Algún médico te ha dicho que solo debes hacer actividad física con supervisión médica?',
  '¿Hay alguna otra razón por la que creas que no deberías hacer actividad física, como un embarazo, una operación reciente o una enfermedad de estos días?'];
const SAL_C = ['Corazón o tensión alta', 'Dolor en el pecho', 'Mareos o pérdida del conocimiento', 'Otra enfermedad crónica', 'Medicamentos para una enfermedad crónica', 'Problema de huesos, articulaciones o músculos', 'Actividad solo con supervisión médica', 'Otra razón (embarazo, operación o enfermedad)'];
const SAL_VIGENCIA = 365 * 864e5;   // se repite cada año o cuando cambia la salud
const SAL = { a: null, r: [], fase: 'q', x: null, forzar: false };
const salLocal = () => { try { return JSON.parse(localStorage.getItem(SAL_KEY) || '{}'); } catch { return {}; } };
const salUlt = id => db.tests.filter(x => x.athlete === id && x.test === 'parq').sort((a, b) => a.date < b.date ? 1 : -1)[0];
const salVigente = x => x && Date.now() - Date.parse(x.date) < SAL_VIGENCIA;
const salEstado = x => !x ? ['sin', 'Sin responder'] : !salVigente(x) ? ['sin', 'Hay que repetirlo'] : x.ok ? ['ok', 'Apto para entrenar'] : x.med ? ['ok', 'Con visto bueno médico'] : ['med', 'Consultar a un médico'];
const salFecha = d => new Date(d).toLocaleDateString(typeof LOC === 'string' ? LOC : undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const salIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const salYo = a => perf === 'atleta' || a?.id === (typeof selfId === 'function' ? selfId() : null);

function salAbre(a, forzar = false) {
  const d = $('#salDlg'); if (!d || !a) return;
  Object.assign(SAL, { a, r: [], fase: 'q', x: null, forzar }); salDibuja();
  if (!d.open) d.showModal();
  const t = $('#salTit'); t.tabIndex = -1; t.focus({ preventScroll: true });   // si no, el primer «Sí» sale rodeado, como si ya estuviera elegido
}
function salDibuja() {
  const d = $('#salDlg'), a = SAL.a, yo = salYo(a); if (!d || !a) return;
  let h = `<div class="salCab"><span class="salOrb" aria-hidden="true"><svg class="ic"><use href="#i-escudo"/></svg></span><div><small>Antes de entrenar</small><h2 id="salTit">${SAL.fase === 'q' ? 'Cuestionario de salud' : 'Resultado'}</h2></div></div>`;
  if (SAL.fase === 'q') {
    const listo = SAL.r.filter(v => v != null).length === SAL_Q.length;
    h += `<p>${yo ? '8 preguntas rápidas para saber si puedes empezar a entrenar con seguridad. Responde con sinceridad.' : `8 preguntas para saber si ${esc(a.name)} puede empezar a entrenar con seguridad. Que las responda con sinceridad.`}</p>`
      + `<p class="mut salMenor">${salIco('atleta')}<span>Si tienes menos de 18 años, respóndelo junto a tu madre, padre o tutor.</span></p>`
      + `<ol class="salQs">${SAL_Q.map((q, i) => `<li><p>${esc(q)}</p><div class="salSN" role="radiogroup" aria-label="Pregunta ${i + 1}"><button type="button" role="radio" aria-checked="${SAL.r[i] === 1}" data-salr="${i}:1" class="${SAL.r[i] === 1 ? 'si' : ''}">Sí</button><button type="button" role="radio" aria-checked="${SAL.r[i] === 0}" data-salr="${i}:0" class="${SAL.r[i] === 0 ? 'no' : ''}">No</button></div></li>`).join('')}</ol>`
      + `<p class="mut salNota">${salIco('candado')}<span>${perf === 'atleta' && coach() ? 'Tus respuestas se quedan en este teléfono. Tu entrenador solo verá si puedes empezar o si debes consultar a un médico.' : 'Las respuestas se quedan en este teléfono.'}</span></p>`
      + `<div class="row"><button id="salSig" class="mark set" style="flex:1"${listo ? '' : ' disabled'}>${listo ? 'Ver resultado' : 'Responde las 8 preguntas'}</button>${SAL.forzar ? '' : '<button id="salCerrar">Cerrar</button>'}</div>`;
  } else {
    const x = SAL.x, si = SAL.r.map((v, i) => v ? i : -1).filter(i => i >= 0);
    if (x.ok) h += `<div class="salRes ok">${salIco('ok')}<div><b>${yo ? 'Puedes empezar a entrenar' : 'Puede empezar a entrenar'}</b><p>Has respondido «No» a todo. Empieza poco a poco y sube la carga de forma progresiva.</p></div></div>`;
    else h += `<div class="salRes med">${salIco('alerta')}<div><b>Antes de entrenar fuerte, consulta a un médico</b><p><span>${si.length === 1 ? 'Has respondido «Sí» a una pregunta.' : `Has respondido «Sí» a ${si.length} preguntas.`}</span> <span>No quiere decir que no puedas hacer deporte: un médico te dirá qué actividad es segura para ti. Mientras tanto, solo actividad suave.</span></p></div></div>`
      + `<ul class="salSi">${si.map(i => `<li>${SAL_C[i]}</li>`).join('')}</ul>`
      + `<p class="mut">También puedes completar las páginas de seguimiento del PAR-Q+ oficial, gratis, en <a href="https://eparmedx.com/" target="_blank" rel="noopener" translate="no">eparmedx.com</a>.</p>`
      + `<label class="chk salMed"><input type="checkbox" id="salMedChk"${x.med ? ' checked' : ''}> <span>${yo ? 'Un médico ya me ha dado el visto bueno para hacer actividad física' : 'Un médico ya le ha dado el visto bueno para hacer actividad física'}</span></label>`;
    h += `<div class="salSiempre"><b>${salIco('corazon')}Para siempre, en cualquier entrenamiento</b><p>Si sientes dolor en el pecho, mareo fuerte, falta de aire que no es normal o palpitaciones raras, para y pide ayuda. Si tu salud cambia, vuelve a responder este cuestionario.</p></div>`
      + `<p class="mut">Orientación basada en los temas del PAR-Q+ (no es el formulario oficial). No sustituye una revisión médica.</p>`
      + `<div class="row"><button id="salFin" class="mark set" style="flex:1">${SAL.forzar ? 'Entrar a Ímpetu' : 'Cerrar'}</button></div>`;
  }
  d.innerHTML = h;
  d.querySelectorAll('[data-salr]').forEach(b => b.onclick = () => { const [i, v] = b.dataset.salr.split(':').map(Number); SAL.r[i] = v; const y = d.scrollTop; salDibuja(); d.scrollTop = y; });
  $('#salSig')?.addEventListener('click', salGuarda);
  $('#salCerrar')?.addEventListener('click', () => d.close());
  $('#salMedChk')?.addEventListener('change', e => { const x = SAL.x; x.med = e.target.checked; x.u = Date.now(); persist(); refresh(); salTool(); salAviso(); });
  $('#salFin')?.addEventListener('click', () => { d.close(); salTool(); salAviso(); });
}
// guarda unas respuestas ya dadas (en el primer uso se responden dentro de la bienvenida)
function salGuardaR(a, r) {
  const n = r.reduce((t, v) => t + v, 0), x = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), test: 'parq', ok: n === 0, n, med: false };
  db.tests.push(x); persist();
  const L = salLocal(); L[a.id] = { date: x.date, r: [...r] }; localStorage.setItem(SAL_KEY, JSON.stringify(L));
  return x;
}
function salGuarda() {
  if (SAL.r.filter(v => v != null).length !== SAL_Q.length) return;
  const a = SAL.a, n = SAL.r.reduce((t, v) => t + v, 0);
  const x = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), test: 'parq', ok: n === 0, n, med: false };
  db.tests.push(x); persist(); refresh();
  const L = salLocal(); L[a.id] = { date: x.date, r: [...SAL.r] }; localStorage.setItem(SAL_KEY, JSON.stringify(L));
  SAL.x = x; SAL.fase = 'res'; salDibuja(); $('#salDlg').scrollTop = 0;
}
// se pide al atleta al abrir la app; espera a que no haya otra ventana abierta (perfil, primer uso, invitación…)
function salRevisa() {
  if (perf !== 'atleta' || $('#splash') || $('#intro')) return;
  const a = (typeof selfAth === 'function' && selfAth()) || athlete(); if (!a) return;
  if (salVigente(salUlt(a.id)) || [...document.querySelectorAll('dialog')].some(d => d.open)) return;
  salAbre(a, true);
}
// aviso en Hoy mientras falte el visto bueno médico
function salAviso() {
  const h = $('#homeCard'); if (!h) return;
  let b = $('#salAvisoB'); const a = athlete(), x = a && salUlt(a.id), mal = salVigente(x) && !x.ok && !x.med;
  if (!mal) return b?.remove();
  if (!b) { b = document.createElement('button'); b.id = 'salAvisoB'; b.className = 'salAviso'; b.onclick = () => { setMode('tools'); const t = TOOLS.find(y => y.t.startsWith('Salud antes de entrenar')); if (t) toolOpen(t); }; $('#hToday')?.before(b); }
  const txt = salYo(a) ? 'Consulta a un médico antes de entrenar fuerte (cuestionario de salud)' : `${a.name}: consultar a un médico antes de entrenar fuerte`;
  if (b.dataset.t !== txt) { b.dataset.t = txt; b.innerHTML = `${salIco('alerta', 'aw')}<span>${esc(txt)}</span>`; }
}
// tarjeta en Herramientas: estado propio o del atleta elegido y, para el entrenador, el de todo el equipo
function salTool() {
  const c = $('#salTool'); if (!c) return;
  const a = athlete(); if (!a) return c.innerHTML = '<p class="mut">Primero añade un atleta.</p>';
  const x = salUlt(a.id), [cl, est] = salEstado(x), yo = salYo(a), L = salLocal()[a.id];
  let h = `<div class="salEst ${cl}">${salIco(cl === 'ok' ? 'ok' : 'alerta')}<div><b>${est}</b><small>${x ? `<span>Respondido el</span> ${salFecha(x.date)}` : yo ? 'Aún no lo has respondido.' : 'Aún no lo ha respondido.'}</small></div></div>`;
  if (L && x && L.date === x.date && L.r.some(v => v)) h += `<p class="mut" style="margin:8px 0 0"><b>«Sí» en este teléfono:</b></p><ul class="salSi">${L.r.map((v, i) => v ? `<li>${SAL_C[i]}</li>` : '').join('')}</ul>`;
  h += `<div class="row"><button id="salResp" class="mark set" style="flex:1">${x ? 'Responder de nuevo' : 'Responder ahora'}</button></div>`
    + `<p class="mut" style="margin:8px 0 0"><span>Hay que repetirlo cada año o cuando cambie la salud.</span> <span>${perf === 'atleta' ? 'Al abrir la app se te pide si no está al día.' : 'A los atletas se les pide al abrir la app si no está al día.'}</span></p>`;
  if (perf === 'coach' || esCoach()) {
    const A = crew();
    if (A.length) h += `<h3>Tu equipo</h3><table><thead><tr><th>Atleta</th><th>Estado</th><th>Fecha</th></tr></thead><tbody>${A.map(p => { const y = salUlt(p.id), [k, e] = salEstado(y);
      return `<tr><td translate="no">${esc(p.name)}</td><td class="salT ${k}">${e}</td><td>${y ? salFecha(y.date) : '—'}</td></tr>`; }).join('')}</tbody></table>`
      + `<p class="mut" style="margin:6px 0 0">Solo ves el resultado, no las respuestas de cada atleta. Si alguien debe consultar a un médico, que no haga sesiones intensas hasta tener su visto bueno.</p>`;
  }
  if (c._h === h) return; c._h = h; c.innerHTML = h;
  $('#salResp').onclick = () => salAbre(a);
}
$('#salDlg')?.addEventListener('cancel', e => { if (SAL.forzar) e.preventDefault(); });   // al entrar a la app no se puede saltar con Escape
$('#salDlg')?.addEventListener('close', () => setTimeout(() => { const d = $('#salDlg'); if (!d.open && SAL.forzar && SAL.fase === 'q') d.showModal(); }, 0));   // atrás dos veces: vuelve a salir con lo ya respondido
document.addEventListener('change', e => { if (e.target?.id === 'athlete') { salTool(); salAviso(); } });
setInterval(() => { salRevisa(); salAviso(); if (mode === 'tools') salTool(); }, 2000);
setTimeout(() => { salTool(); salAviso(); }, 0);
