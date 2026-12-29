// ---------- Entrenador con IA: «¿entreno fuerte hoy?» respondido con los datos del atleta ----------
// Usa utilidades de app.js ($, esc, fx, db, athlete, selfId, coach, perf, esCoach, dayKey, readiness, RD, hrvStats, acwrAt, metrics,
// dailyBest, dailyLoads, enfActiva, enfGrave, ENF_T, injActive, planId, sportOf, SPORTS, ia, auth, T, VACIO_ACC, rcMira), de salud.js
// (salUlt, salEstado) y de entreno.js (entFaseDe, ENT_FASES, eMas). Se carga después de Hoy (MODS).
// La respuesta la da Claude por la función «ia» (modo 'entreno'). El teléfono calcula el semáforo y un tope: la IA no puede pasarlo.
// Privacidad: se envían edad, sexo, deporte y los datos de icaDatos(), sin nombre, correo, peso, notas ni textos de lesiones. Tampoco
// el pulso en reposo ni el ciclo menstrual, que no salen del teléfono. La primera vez se pide permiso y se enseña qué se envía.
// Las respuestas de hoy quedan en este teléfono (saltolab_ica) y repetir la misma pregunta con los mismos datos no gasta otro uso.

const ICA = { dlg: null, busy: false };
const ICA_KEY = 'saltolab_ica', ICA_OK = 'saltolab_icaOk', ICA_MIN = 13;
const ICA_N = { fuerte: ['g', 'Puedes entrenar fuerte', 'Puede entrenar fuerte'], moderado: ['y', 'Entrena moderado', 'Que entrene moderado'], suave: ['o', 'Hoy, suave', 'Hoy, suave'], descanso: ['r', 'Hoy, descanso', 'Hoy, descanso'] };
const icaYo = a => perf === 'atleta' || a.id === selfId();
const icaLee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const icaIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;

// ---------- lo que se envía ----------
function icaDatos(a) {
  const td = dayKey(Date.now()), mia = x => x.athlete === a.id, hace = (x, n) => Date.now() - Date.parse(x.date) < n * 864e5, n1 = x => Math.round(x * 10) / 10;
  const por = (p, q) => p.date < q.date ? -1 : 1, rd = readiness(a.id), sp = SPORTS[sportOf(a)], D = { hoy: td, dia_semana: new Date().toLocaleDateString('es', { weekday: 'long' }), pregunta: icaYo(a) ? 'atleta' : 'entrenador' };
  D.atleta = { edad: a.age || undefined, sexo: a.sex === 'F' ? 'mujer' : a.sex === 'M' ? 'hombre' : undefined, deporte: sp?.n, posicion: a.pos || undefined };
  D.semaforo = { color: RD[rd.lv][1], motivos: rd.why.map(([, t]) => t).filter(t => !t.startsWith('Pulso en reposo')) };
  // saltos: el mejor CMJ sin carga de cada día
  const J = {}; db.jumps.filter(j => mia(j) && j.type === 'CMJ' && !(j.load > 0) && hace(j, 60)).forEach(j => { const d = dayKey(j.date); J[d] = Math.max(J[d] ?? 0, j.h); });
  const jd = Object.keys(J).sort().slice(-8); if (jd.length) D.salto_cmj_cm = jd.map(d => ({ dia: d, mejor: n1(J[d]) }));
  // otras marcas de los últimos 60 días: la última y la mejor de antes (sin peso, grasa ni notas de técnica)
  const M = metrics(a.id).filter(m => m.up != null && !m.reg && !/^(Altura CMJ|Peso|% grasa|Masa magra|IMC|Cintura|Bienestar|VFC|Técnica)/.test(m.label)).map(m => {
    const P = dailyBest(m), u = P.at(-1), an = P.slice(0, -1).map(x => x.v); if (!u || Date.now() - Date.parse(u.day) > 60 * 864e5) return null;
    return { prueba: m.label, dia: u.day, valor: +u.v.toFixed(m.dec), mejor_anterior: an.length ? +(m.up ? Math.max(...an) : Math.min(...an)).toFixed(m.dec) : undefined, unidad: m.unit || undefined, mejor_si: m.up ? 'sube' : 'baja' }; }).filter(Boolean)
    .sort((x, y) => x.dia < y.dia ? 1 : -1).slice(0, 6); if (M.length) D.otras_marcas = M;
  // carga
  const S = db.sessions.filter(mia), c = dailyLoads(S, 28), ac = acwrAt(a.id, Date.now()), sum = L => Math.round(L.reduce((p, q) => p + q, 0));
  const s14 = S.filter(x => hace(x, 14)).sort(por).slice(-20).map(x => ({ dia: dayKey(x.date), tipo: x.type, min: Math.round(x.min) || undefined, esfuerzo: x.rpe || undefined }));
  if (s14.length) D.sesiones_14_dias = s14;
  if (sum(c)) D.carga = { ultimos_7_dias: sum(c.slice(0, 7)), los_7_anteriores: sum(c.slice(7, 14)), aguda_cronica: isFinite(ac) ? Math.round(ac * 100) / 100 : undefined };
  // sueño y bienestar
  const W = db.wellness.filter(w => mia(w) && hace(w, 8)).sort(por).slice(-7);
  if (W.length) D.bienestar = W.map(w => ({ dia: dayKey(w.date), total_de_25: w.score, sueno: w.sleep, horas_dormidas: w.hrs ? n1(w.hrs) : undefined, energia: w.fatigue, dolor_muscular: w.soreness, estres: w.stress, animo: w.mood }));
  const hv = hrvStats(a.id); if (hv && isFinite(hv.bm)) D.vfc = hv.txt;
  // molestias, lesiones, enfermedad y cuestionario de salud (solo el resultado)
  const os = db.tests.filter(x => mia(x) && x.test === 'ostrc' && hace(x, 8)).sort(por).at(-1); if (os) D.molestias_semana = { dia: dayKey(os.date), puntos_de_100: Math.round(os.v), problema_importante: !!os.sub };
  const I = db.injuries.filter(x => mia(x) && (injActive(x) || x.alta && Date.now() - x.alta < 28 * 864e5)).slice(-4).map(x => ({ zona: x.zone, lado: x.side !== '—' ? x.side : undefined, gravedad: ['', 'leve', 'moderada', 'grave'][x.sev], desde: dayKey(x.date), estado: injActive(x) ? 'activa' : 'con alta hace menos de 4 semanas' }));
  if (I.length) D.lesiones = I;
  const en = db.tests.find(x => mia(x) && enfActiva(x)); if (en) D.enfermedad = { que: ENF_T[en.ex], fiebre: !!en.fb, desde: dayKey(en.date) };
  if (typeof salEstado === 'function') { const e = salEstado(salUlt(a.id)); if (e[0] !== 'sin') D.salud = e[1]; }
  // plan
  const P = [...Array(7).keys()].map(i => { const d = eMas(td, i), p = db.plans.find(x => x.id === planId(d, a.id)); return p && { dia: d, tipo: p.type, min: p.min || undefined, esfuerzo: p.rpe || undefined }; }).filter(Boolean); if (P.length) D.plan_7_dias = P;
  const f = entFaseDe(a, td); if (f) D.fase = ENT_FASES[f.f].n + (f.desc ? ' (semana de descarga)' : '');
  const cp = db.events.filter(x => x.type === 'Competición' && evToca(x, a) && dayKey(x.end ?? x.date) >= td).sort(por)[0], dd = cp && Math.max(0, Math.round((Date.parse(dayKey(cp.date)) - Date.parse(td)) / 864e5)); if (cp && dd <= 60) D.dias_para_competir = dd;
  const F = [!W.some(w => dayKey(w.date) === td) && 'el bienestar de hoy', !J[td] && 'un salto CMJ de hoy', !s14.length && 'las sesiones de las últimas 2 semanas'].filter(Boolean); if (F.length) D.no_registrado = F;
  return D;
}
// hasta dónde puede llegar hoy la IA: lo mismo que ya dice el semáforo, y menos con enfermedad, golpe en la cabeza o aviso de salud
function icaTope(a) {
  const mia = x => x.athlete === a.id, en = db.tests.find(x => mia(x) && enfActiva(x));
  if (en && enfGrave(en) || db.injuries.some(x => mia(x) && injActive(x) && x.zone === 'Cabeza')) return 'descanso';
  const s = typeof salEstado === 'function' ? salEstado(salUlt(a.id))[0] : 'sin', lv = readiness(a.id).lv;
  return en || s === 'med' || lv === 0 ? 'suave' : lv === 2 ? 'fuerte' : 'moderado';   // sin datos de hoy (3) no hay base para decir «fuerte»
}

// ---------- respuestas de hoy, en este teléfono ----------
const icaHoy = id => { const x = icaLee(ICA_KEY, {})[id]; return x?.d === dayKey(Date.now()) && Array.isArray(x.L) ? x.L : []; };
function icaGuarda(id, r) {
  const td = dayKey(Date.now()), o = Object.fromEntries(Object.entries(icaLee(ICA_KEY, {})).filter(([, x]) => x?.d === td));   // lo de otros días se borra
  o[id] = { d: td, L: [...icaHoy(id), r].slice(-6) }; localStorage.setItem(ICA_KEY, JSON.stringify(o));
}
// lo de otros días se borra al abrir la app
{ const o = icaLee(ICA_KEY, null); if (o) { const v = Object.entries(o).filter(([, x]) => x?.d === dayKey(Date.now())); v.length ? localStorage.setItem(ICA_KEY, JSON.stringify(Object.fromEntries(v))) : localStorage.removeItem(ICA_KEY); } }
const icaHuella = (q, D, tope) => { const s = q.trim().toLowerCase() + tope + LANG + JSON.stringify(D); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

// ---------- permiso la primera vez ----------
const icaMenor = a => !esAdulto(a);   // sin edad también se pide el visto bueno del acudiente
const icaPermiso = a => { const p = icaLee(ICA_OK, {}); return !!p.ok && (!icaMenor(a) || !!p.men?.includes(a.id)); };
function icaPideHtml(a) {
  const yo = icaYo(a), men = icaMenor(a);
  return `<div class="icaCard"><b class="icaT">${icaIco('candado')}<span>Antes de empezar</span></b>`
    + `<p>${yo ? 'Para responderte, Ímpetu envía a Anthropic, la empresa de la IA (Claude), tu pregunta y estos datos tuyos, sin tu nombre ni tu correo:' : 'Para responder, Ímpetu envía a Anthropic, la empresa de la IA (Claude), tu pregunta y estos datos del atleta elegido, sin su nombre ni su correo:'}</p>`
    + '<ul><li>Edad, sexo, deporte y posición.</li><li>Saltos, otras marcas, sesiones, plan y días para competir.</li><li>Sueño, bienestar y si la VFC está en su rango.</li><li>Molestias, lesiones, enfermedades y el resultado del cuestionario de salud.</li></ul>'
    + '<p>Anthropic lo guarda 30 días. Ímpetu no guarda ni la pregunta ni la respuesta en la nube.</p>'
    + (men ? `<label class="chk"><input type="checkbox" id="icaMen"> <span>${yo ? 'Mi madre, mi padre o mi tutor saben que uso esta IA con mis datos y están de acuerdo.' : 'Tengo permiso de su madre, su padre o su tutor para usar esta IA con sus datos.'}</span></label>` : '')
    + `<div class="asisGo"><button class="mark set" id="icaSi"${men ? ' disabled' : ''}>Aceptar y seguir</button><button data-icax>Ahora no</button></div><p class="mut icaPeq"><a href="${PRIV_F}" target="_blank" rel="noopener">Política de privacidad</a></p></div>`;
}

// ---------- ventana ----------
const ICA_CSS = `#icaDlg { padding:0 !important; width:min(560px, calc(100vw - 20px)); max-width:none; height:min(740px, calc(100dvh - 32px)); max-height:none; border-radius:var(--r-l) !important; overflow:hidden; }
#icaDlg[open] { display:flex; flex-direction:column; }
#icaDlg .asisHead > span:nth-child(2) { flex:1; min-width:0; display:grid; } #icaDlg .asisHead small { color:var(--mut); font-size:12.5px; }
#icaX { background:none; border:0; padding:6px; min-height:0; color:var(--mut); }
#icaLog { flex:1; overflow:auto; padding:14px; display:flex; flex-direction:column; gap:10px; overscroll-behavior:contain; }
#icaLog > * { flex:none; }
.icaCard { padding:12px 14px; border-radius:16px; background:var(--raise); border:1px solid var(--line); line-height:1.45; font-size:15px; }
.icaCard p { margin:0 0 8px; } .icaCard p:last-child { margin-bottom:0; } .icaCard ul, .icaCard ol { margin:4px 0 10px; padding-left:20px; } .icaCard li { margin:4px 0; }
.icaCard h4 { margin:10px 0 2px; font-size:13px; color:var(--mut); font-weight:600; } .icaCard .chk { display:flex; gap:8px; align-items:flex-start; margin:0 0 8px; }
.icaT { display:flex; align-items:center; gap:6px; margin-bottom:6px; } .icaPeq { font-size:12.5px; } .icaPre { margin:10px 0; padding:8px 10px; border-left:3px solid var(--acc); border-radius:0 8px 8px 0; background:var(--raise); }
.icaNiv { display:flex; align-items:center; gap:10px; margin:0 0 8px; font-weight:700; font-size:18px; } .icaNiv i { width:14px; height:14px; border-radius:50%; flex:none; background:var(--c); box-shadow:0 0 0 5px color-mix(in srgb, var(--c) 22%, transparent); margin:0 4px; }
.icaNiv.g { --c:var(--ok); } .icaNiv.y { --c:var(--gold); } .icaNiv.o { --c:var(--warn); } .icaNiv.r { --c:var(--bad); }
.icaCard details { margin-top:8px; font-size:13.5px; } .icaCard summary { cursor:pointer; color:var(--mut); } .icaCard details p { margin:6px 0 0; }
#icaForm { display:flex; gap:8px; padding:10px 12px calc(10px + env(safe-area-inset-bottom)); border-top:1px solid var(--line); background:var(--card); }
#icaQ { flex:1; min-width:0; border-radius:999px; padding-left:16px; } #icaEnv { flex:none; width:44px; padding:0; border-radius:50%; display:grid; place-items:center; }`;
function icaCrea() {
  if (ICA.dlg) return ICA.dlg;
  document.head.append(Object.assign(document.createElement('style'), { textContent: ICA_CSS }));
  const d = document.createElement('dialog'); d.id = 'icaDlg'; d.setAttribute('aria-labelledby', 'icaTit');
  d.innerHTML = `<div class="asisHead"><span class="asisOrb" aria-hidden="true"><svg class="ic"><use href="#i-rayo"/></svg></span><span><b id="icaTit">Entrenador con IA</b><small id="icaQuien"></small></span><button id="icaX" type="button" aria-label="Cerrar" title="Cerrar"><svg class="ic"><use href="#i-no"/></svg></button></div>`
    + `<div id="icaLog" aria-live="polite"></div><form id="icaForm"><input id="icaQ" type="text" enterkeyhint="send" autocomplete="off" maxlength="300" placeholder="Escribe tu pregunta…" aria-label="Pregunta"><button id="icaEnv" class="mark set" aria-label="Enviar" title="Enviar"><svg class="ic"><use href="#i-flecha"/></svg></button></form>`;
  document.body.append(d); ICA.dlg = d;
  $('#icaX').onclick = () => d.close();
  $('#icaForm').onsubmit = e => { e.preventDefault(); const q = $('#icaQ').value.trim(); if (q) icaPregunta(q); };
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-icax]')) return d.close();   // tocar fuera cierra
    const b = e.target.closest('[data-icaq],[data-icav]'); if (!b) return;
    if (b.dataset.icaq) return icaPregunta(b.dataset.icaq);
    d.close(); if (b.dataset.icav === 'login') $('#loginDlg').showModal(); else VACIO_ACC[b.dataset.icav]?.();
  });
  return d;
}
const icaBaja = el => requestAnimationFrame(() => el?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
function icaPon(html, cl = 'icaCard') { const b = document.createElement('div'); b.className = cl; b.innerHTML = html; $('#icaLog').append(b); return b; }
// las preguntas se guardan y se envían en el idioma de la app
const icaChips = a => icaYo(a) ? ['¿Entreno fuerte hoy?', '¿Qué hago hoy?', '¿Cómo va mi salto?', '¿Estoy descansando bien?'] : ['¿Puede entrenar fuerte hoy?', '¿Qué le pongo hoy?', '¿Cómo va su salto?', '¿Está descansando bien?'];
const icaChipsHtml = (a, ya = []) => { const L = icaChips(a).map(q => T(q)).filter(q => !ya.includes(q)); return L.length ? `<div class="asisChips" translate="no">${L.map(q => `<button data-icaq="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''; };
function icaRes(r, a) {
  const n = ICA_N[r.nivel], L = (t, A, o) => A?.length ? `<h4>${t}</h4><${o} translate="no">${A.map(x => `<li>${esc(x)}</li>`).join('')}</${o}>` : '';
  return (n ? `<p class="icaNiv ${n[0]}"><i aria-hidden="true"></i><span>${n[icaYo(a) ? 1 : 2]}</span></p>` : '') + `<p translate="no">${esc(r.respuesta)}</p>` + L('Por qué', r.porque, 'ul') + L('Qué hacer', r.hacer, 'ol')
    + (r.pregunta ? `<p class="icaPre" translate="no"><b>${T(icaYo(a) ? 'Para pensar' : 'Para preguntarle')}:</b> ${esc(r.pregunta)}</p>` : '') + (r.falta ? `<p class="mut" translate="no">${esc(r.falta)}</p>` : '') + '<p class="mut icaPeq">Respuesta de la IA (Claude) con tus registros: puede equivocarse. No es un diagnóstico; con dolor o síntomas, consulta a un profesional de la salud.</p>';
}
// los datos, tal como van: en palabras de la app y solo los que hay
const ICA_D = { atleta: 'Perfil', semaforo: 'Disponibilidad', salto_cmj_cm: 'Saltos CMJ', otras_marcas: 'Otras marcas', sesiones_14_dias: 'Sesiones de 14 días', carga: 'Carga', bienestar: 'Sueño y bienestar', vfc: 'VFC', molestias_semana: 'Molestias de la semana', lesiones: 'Lesiones', enfermedad: 'Enfermedad', salud: 'Cuestionario de salud', plan_7_dias: 'Plan de 7 días', fase: 'Fase', dias_para_competir: 'Días para competir' };
const ICA_K = { sueno: 'sueño', horas_dormidas: 'horas dormidas', energia: 'energía', dolor_muscular: 'dolor muscular', estres: 'estrés', animo: 'ánimo', total_de_25: 'total de 25', posicion: 'posición', aguda_cronica: 'relación aguda:crónica',
  ultimos_7_dias: 'últimos 7 días', los_7_anteriores: 'los 7 anteriores', puntos_de_100: 'puntos de 100', problema_importante: 'problema importante', que: 'qué', mejor_anterior: 'mejor anterior', mejor_si: 'mejor si' };
const icaVal = v => v === true ? T('sí') : v === false ? T('no') : typeof v === 'number' ? (LANG === 'en' ? String(v) : String(v).replace('.', ',')) : /^\d{4}-\d\d-\d\d$/.test(v) ? new Date(v + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) : T(v);
const icaPlano = v => Array.isArray(v) ? v.map(x => esc(icaPlano(x))).join('<br>') : v && typeof v === 'object' ? (v.dia ? icaVal(v.dia) + ' · ' : '') + Object.entries(v).filter(([k, x]) => k !== 'dia' && x !== undefined && !Array.isArray(x)).map(([k, x]) => `${T(ICA_K[k] ?? k)}: ${icaVal(x)}`).join(', ') : icaVal(v);
const icaVerHtml = D => `<details><summary>Ver los datos que se envían</summary>${Object.entries(ICA_D).filter(([k]) => D[k] !== undefined).map(([k, t]) => `<p><b>${t}</b><br><span translate="no">${Array.isArray(D[k]) ? icaPlano(D[k]) : esc(icaPlano(D[k]))}${D[k].motivos?.length ? `<br>${icaPlano(D[k].motivos)}` : ''}</span></p>`).join('')}</details>`;
function icaPinta() {
  const a = athlete(), log = $('#icaLog'), yo = icaYo(a); log.innerHTML = '';
  $('#icaQuien').innerHTML = `<span translate="no">${esc(a.name)}</span>`; $('#icaForm').classList.add('hide');
  const rd = readiness(a.id);
  if (a.age > 0 && a.age < ICA_MIN) return void icaPon(`<b class="icaT">${icaIco('escudo')}<span>Desde los 13 años</span></b><p>El entrenador con IA no se usa con menores de 13 años. La disponibilidad de hoy está en Progreso y la sesión, en Entrenador.</p>`);
  icaPon(`<b class="icaT">${RD[rd.lv][0]}<span>${yo ? 'Tu semáforo de hoy:' : 'Su semáforo de hoy:'}</span> <span>${RD[rd.lv][1]}</span></b>`
    + (rd.why.length ? `<ul>${rd.why.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${yo ? 'Registra tu bienestar o mide un salto y la respuesta será mucho más precisa.' : 'Registra su bienestar o mide un salto y la respuesta será mucho más precisa.'}</p><div class="asisGo"><button data-icav="bienestar">Registrar el bienestar</button><button data-icav="cmj">Medir un CMJ</button></div>`)
    + icaVerHtml(icaDatos(a)));
  if (!icaPermiso(a)) { icaPon(icaPideHtml(a), 'icaPide'); const m = $('#icaMen'), s = $('#icaSi'); if (m) m.onchange = () => s.disabled = !m.checked;
    s.onclick = () => { const p = icaLee(ICA_OK, {}); p.ok = dayKey(Date.now()); if (icaMenor(a)) p.men = [...new Set([...(p.men ?? []), a.id])]; localStorage.setItem(ICA_OK, JSON.stringify(p)); icaPinta(); }; return; }
  const H = icaHoy(a.id); let ult = null;
  H.forEach(x => { ult = icaPon(`<p>${esc(x.q)}</p>`, 'asisB tu'); ult.setAttribute('translate', 'no'); icaPon(icaRes(x.r, a)); });
  if (!auth()) { icaPon('<p>Para preguntarle a la IA, entra con tu cuenta.</p><div class="asisGo"><button class="mark set" data-icav="login">Entrar</button></div>'); return; }
  icaPon(`<p class="mut" style="margin:0">Cada pregunta gasta 1 de tus 20 usos de IA del mes.</p>${icaChipsHtml(a, H.map(x => x.q))}`, 'icaPie');
  $('#icaForm').classList.remove('hide'); if (ult) icaBaja(ult); if (typeof rcMira === 'function') rcMira();
}
function icaAbre() { const d = icaCrea(); icaPinta(); if (!d.open) d.showModal(); }
async function icaPregunta(q) {
  const a = athlete(); if (ICA.busy || !icaPermiso(a)) return;
  const D = icaDatos(a), cc = typeof sabPara === 'function' && sabPara(q, a); if (cc && JSON.stringify(D).length + JSON.stringify(cc).length < 8500) D.ciencia = cc;   // notas de Aprende que tocan la pregunta
  const tope = icaTope(a), h = icaHuella(q, D, tope), H = icaHoy(a.id);
  $('#icaQ').value = ''; $('.icaPie')?.remove();
  const b = icaPon(`<p>${esc(q)}</p>`, 'asisB tu'); b.setAttribute('translate', 'no');
  const r0 = H.find(x => x.h === h), c = icaPon('<p class="asisPiensa">Mirando los datos…</p>'); icaBaja(b);
  const pie = (t = '') => { const l = icaPon(`${t ? `<p class="mut" style="margin:0" translate="no">${esc(t)}</p>` : ''}${icaChipsHtml(a, [...H.map(x => x.q), q])}`, 'icaPie'); return l; };
  if (r0) { c.innerHTML = icaRes(r0.r, a); pie(T('Ya lo preguntaste hoy con los mismos datos: esta respuesta no gastó otro uso.')); return; }
  if (!navigator.onLine) { c.innerHTML = '<p>Para preguntarle a la IA necesitas internet.</p>'; pie(); return; }
  ICA.busy = true; $('#icaEnv').disabled = true;
  try {
    const j = await ia({ mode: 'entreno', q, tope, ctx: D, prev: H.slice(-2).map(x => ({ q: x.q, r: x.r.respuesta })) });
    if (!j.res?.respuesta) throw new Error(T('La IA no pudo terminar la respuesta. Inténtalo de nuevo.'));
    icaGuarda(a.id, { q, h, r: j.res });
    if (athlete().id !== a.id) return;
    c.innerHTML = icaRes(j.res, a); pie(j.left != null ? T('Te quedan {} usos este mes.').replace('{}', j.left) : ''); icaBaja(b);   // la respuesta, desde la pregunta
  } catch (e) { c.innerHTML = `<p translate="no">${esc(e.message === 'Failed to fetch' ? T('Sin conexión.') : e.message)}</p>`; pie(); $('#icaQ').value = q; }
  finally { ICA.busy = false; $('#icaEnv').disabled = false; }
}
// entradas: Hoy, Entrenador › Hoy y el asistente
document.addEventListener('click', e => { if (e.target.closest?.('[data-ica]')) icaAbre(); });
