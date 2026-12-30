// ---------- Entrenador con IA: «¿entreno fuerte hoy?» respondido con los datos del atleta ----------
// Usa utilidades de app.js ($, esc, fx, db, athlete, selfId, coach, perf, esCoach, dayKey, readiness, RD, hrvStats, acwrAt, metrics,
// dailyBest, dailyLoads, enfActiva, enfGrave, ENF_T, injActive, planId, sportOf, SPORTS, ia, auth, T, VACIO_ACC, rcMira), de salud.js
// (salUlt, salEstado) y de entreno.js (entFaseDe, ENT_FASES, eMas). Se carga después de Hoy (MODS).
// La respuesta la da Claude por la función «ia» (modo 'entreno'). El teléfono calcula el semáforo y un tope: la IA no puede pasarlo.
// Privacidad: se envían edad, sexo, deporte y los datos de icaDatos(), sin nombre, correo, peso, notas ni textos de lesiones. Tampoco
// el pulso en reposo ni el ciclo menstrual, que no salen del teléfono. La primera vez se pide permiso y se enseña qué se envía.
// Las respuestas de hoy quedan en este teléfono (saltolab_ica) y repetir la misma pregunta con los mismos datos no gasta otro uso.
// Hablarle: el micrófono dicta una pregunta y «En vivo» encadena turnos (escucha, piensa, contesta en voz alta y vuelve a escuchar). Oye con el
// reconocimiento de voz del teléfono (OIDO, de charla.js) y contesta con la voz del propio teléfono: ni el sonido ni la voz pasan por Ímpetu ni por la IA.
// Fotos: una por pregunta, reducida a 1024 px y sin sus datos ocultos; va a la IA con la pregunta y no se guarda en el teléfono ni en la nube de Ímpetu.
// La primera foto pide permiso aparte. Lo de peligro (ASIS_CRI) se contesta en el teléfono, sin IA.

const ICA = { dlg: null, busy: false, img: null, vivo: false, turno: 0, vac: 0, est: '', calla: null };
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
    + '<ul><li>Edad, sexo, deporte y posición.</li><li>Saltos, otras marcas, sesiones, plan y días para competir.</li><li>Sueño, bienestar y si la VFC está en su rango.</li><li>Molestias, lesiones, enfermedades y el resultado del cuestionario de salud.</li><li>La foto, las imágenes del video o el archivo, si adjuntas uno.</li></ul>'
    + '<p>Anthropic lo guarda 30 días. Ímpetu no guarda ni la pregunta, ni lo que adjuntas, ni la respuesta en la nube.</p>'
    + (men ? `<label class="chk"><input type="checkbox" id="icaMen"> <span>${yo ? 'Mi madre, mi padre o mi tutor saben que uso esta IA con mis datos y están de acuerdo.' : 'Tengo permiso de su madre, su padre o su tutor para usar esta IA con sus datos.'}</span></label>` : '')
    + `<div class="asisGo"><button class="mark set" id="icaSi"${men ? ' disabled' : ''}>Aceptar y seguir</button><button data-icax>Ahora no</button></div><p class="mut icaPeq"><a href="${PRIV_F}" target="_blank" rel="noopener">Política de privacidad</a></p></div>`;
}

// ---------- adjuntos: una foto, un video o un archivo por pregunta ----------
// La primera vez de cada clase se enseña qué pasa con él y se pide permiso. Con menores o sin edad, otra vez el visto bueno de la familia.
// foto: se reduce y va una imagen. video: de él salen 8 imágenes en el teléfono y solo esas van; el video y su sonido no salen. arch: un PDF corto o un texto (.txt, .csv).
// Nada de esto se guarda: ni en el teléfono ni en la nube. Las reglas de salud de lo que se adjunta están en el servidor (FOTO_REGLAS y ARCHIVO_REGLAS).
const ICA_ADJ = { foto: ['foto', 'fmen'], video: ['video', 'vmen'], arch: ['arch', 'amen'] }, ICA_FK = { foto: 1, video: 2, arch: 3 }, ICA_FM = { 1: ['camara', 'Con una foto'], 2: ['video', 'Con un video'], 3: ['nota', 'Con un archivo'] };
const ICA_VN = 8, ICA_VLADO = 768, ICA_VMAX = 30, ICA_PDF_MAX = 1.5e6, ICA_TXT_MAX = 12000;
const icaAdjOk = (k, a) => { const p = icaLee(ICA_OK, {}), [ok, men] = ICA_ADJ[k]; return !!p[ok] && (!icaMenor(a) || !!p[men]?.includes(a.id)); };
const icaFotoOk = a => icaAdjOk('foto', a);
const ICA_ADJ_T = {
  foto: { ic: 'camara', t: 'Antes de enviar una foto',
    p: ['La foto va a Anthropic, la empresa de la IA (Claude), con tu pregunta y tus datos de entrenamiento. Anthropic la guarda 30 días. Ímpetu no la guarda: ni en tu teléfono ni en la nube.', 'La foto va a Anthropic, la empresa de la IA (Claude), con tu pregunta y los datos de entrenamiento del atleta. Anthropic la guarda 30 días. Ímpetu no la guarda: ni en tu teléfono ni en la nube.'],
    l: ['Envía solo fotos tuyas o con permiso de quien sale en ellas.', 'Nada de fotos sin ropa ni de zonas íntimas.', 'Tapa o recorta lo que no quieras enviar: caras, nombres, direcciones.', 'La IA describe lo que se ve y puede equivocarse. No es un diagnóstico.'],
    m: ['Mi madre, mi padre o mi tutor saben que envío fotos a esta IA y están de acuerdo.', 'Tengo permiso de su madre, su padre o su tutor para enviar fotos suyas a esta IA.'] },
  video: { ic: 'video', t: 'Antes de enviar un video',
    p: ['De tu video salen 8 imágenes y solo esas van a Anthropic, la empresa de la IA (Claude), con tu pregunta y tus datos de entrenamiento. El video y su sonido no salen de tu teléfono. Anthropic guarda esas imágenes 30 días. Ímpetu no las guarda: ni en tu teléfono ni en la nube.', 'Del video salen 8 imágenes y solo esas van a Anthropic, la empresa de la IA (Claude), con tu pregunta y los datos de entrenamiento del atleta. El video y su sonido no salen de tu teléfono. Anthropic guarda esas imágenes 30 días. Ímpetu no las guarda: ni en tu teléfono ni en la nube.'],
    l: ['Envía solo videos tuyos o con permiso de quien sale en ellos.', 'Nada de videos sin ropa ni de zonas íntimas.', 'Mejor un video corto, de hasta 30 segundos, con el movimiento completo y buena luz.', 'La IA ve imágenes sueltas, no el movimiento entero ni el sonido, y puede equivocarse. No es un diagnóstico.'],
    m: ['Mi madre, mi padre o mi tutor saben que envío videos a esta IA y están de acuerdo.', 'Tengo permiso de su madre, su padre o su tutor para enviar videos suyos a esta IA.'] },
  arch: { ic: 'nota', t: 'Antes de enviar un archivo',
    p: ['El archivo va a Anthropic, la empresa de la IA (Claude), con tu pregunta y tus datos de entrenamiento. Anthropic lo guarda 30 días. Ímpetu no lo guarda: ni en tu teléfono ni en la nube.', 'El archivo va a Anthropic, la empresa de la IA (Claude), con tu pregunta y los datos de entrenamiento del atleta. Anthropic lo guarda 30 días. Ímpetu no lo guarda: ni en tu teléfono ni en la nube.'],
    l: ['Sirve un PDF de hasta unas 8 páginas o un archivo de texto (.txt o .csv): un plan, una tabla de resultados, un informe.', 'Envía solo archivos tuyos o que tengas permiso de compartir.', 'Quita antes lo que no quieras enviar: nombres, documentos, direcciones y datos de otras personas.', 'La IA no interpreta exámenes médicos: eso lo explica tu médico. Puede equivocarse y no es un diagnóstico.'],
    m: ['Mi madre, mi padre o mi tutor saben que envío archivos a esta IA y están de acuerdo.', 'Tengo permiso de su madre, su padre o su tutor para enviar archivos suyos a esta IA.'] } };
function icaAdjHtml(k, a) {
  const y = icaYo(a) ? 0 : 1, men = icaMenor(a), X = ICA_ADJ_T[k];
  return `<div class="icaCard"><b class="icaT">${icaIco(X.ic)}<span>${X.t}</span></b><p>${X.p[y]}</p><ul>${X.l.map(x => `<li>${x}</li>`).join('')}</ul>`
    + (men ? `<label class="chk"><input type="checkbox" id="icaFMen"> <span>${X.m[y]}</span></label>` : '')
    + `<div class="asisGo"><button class="mark set" id="icaFSi"${men ? ' disabled' : ''}>Aceptar y adjuntar</button><button id="icaFNo">Ahora no</button></div><p class="mut icaPeq"><a href="${PRIV_F}" target="_blank" rel="noopener">Política de privacidad</a></p></div>`;
}
const ICA_ADJ_F = { foto: 'No se pudo leer esa imagen. Prueba con otra (JPG o PNG).', video: 'No se pudo leer ese video. Prueba con otro, o envía una foto del momento que quieres mostrar.', largo: 'Ese video es muy largo. Recórtalo a 30 segundos o menos en tu galería y adjúntalo otra vez.',
  arch: 'No se pudo leer ese archivo. Prueba con un PDF o con un archivo de texto (.txt o .csv).', peso: 'Ese archivo pesa demasiado. Envía un PDF de hasta 1,5 MB, de unas 8 páginas, o un texto más corto.', vacio: 'Ese archivo está vacío.',
  otro: 'Ese tipo de archivo todavía no lo leo. Envía una foto, un video, un PDF o un archivo de texto (.txt o .csv).' };
const icaClase = f => /^image\//.test(f.type) ? 'foto' : /^video\//.test(f.type) ? 'video' : f.type === 'application/pdf' || /\.(pdf|txt|csv)$/i.test(f.name) || /^text\/(plain|csv)$/.test(f.type) ? 'arch' : null;
function icaFotoPide() { const a = athlete(); if (ICA.busy || !icaPermiso(a)) return; $('#icaFile').click(); }   // se elige primero; el permiso de esa clase de adjunto se pide antes de prepararlo
// lo que la persona eligió: se pide el permiso de su clase (la primera vez) y se prepara. Hasta que pregunta, nada sale del teléfono
function icaAdjEntra(f) {
  const a = athlete(), k = icaClase(f); if (ICA.busy || !icaPermiso(a)) return; $('.icaFPide')?.remove();
  if (!k) return icaNota(ICA_ADJ_F.otro);
  const pon = async () => { $('.icaNota')?.remove(); try { await ICA_PON[k](f); } catch (e) { icaNota(ICA_ADJ_F[e?.message] ?? ICA_ADJ_F[k]); } };
  if (icaAdjOk(k, a)) return pon();
  const c = icaPon(icaAdjHtml(k, a), 'icaFPide'), m = $('#icaFMen'), s = $('#icaFSi'); if (m) m.onchange = () => s.disabled = !m.checked;
  $('#icaFNo').onclick = () => c.remove();
  s.onclick = () => { const p = icaLee(ICA_OK, {}), [ok, men] = ICA_ADJ[k]; p[ok] = dayKey(Date.now()); if (icaMenor(a)) p[men] = [...new Set([...(p[men] ?? []), a.id])]; localStorage.setItem(ICA_OK, JSON.stringify(p)); c.remove(); pon(); };
  icaBaja(c);
}
// la foto se reduce a 1024 px de lado mayor y se vuelve a guardar como JPEG: así no lleva el lugar, la fecha ni el teléfono con que se tomó
async function icaFotoPon(f) {
  const bm = await createImageBitmap(f), k = Math.min(1, 1024 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bm.width * k)); c.height = Math.max(1, Math.round(bm.height * k)); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); bm.close?.();
  const url = c.toDataURL('image/jpeg', 0.8); ICA.img = { k: 'foto', b: url.split(',')[1], url }; icaAdj();
}
// el video se abre en el teléfono y de él salen 8 imágenes repartidas de principio a fin, de 768 px de lado mayor. El video y su sonido no salen del teléfono
async function icaCuadros(f) {
  const src = URL.createObjectURL(f), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
  const espera = (ev, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('video')), ms), fin = () => { clearTimeout(t); v.removeEventListener(ev, bien); v.removeEventListener('error', mal); }, bien = () => { fin(); ok(); }, mal = () => { fin(); no(new Error('video')); }; v.addEventListener(ev, bien); v.addEventListener('error', mal); });
  try {
    const listo = espera('loadeddata', 20000); v.src = src; await listo;
    if (!isFinite(v.duration)) { const s = espera('seeked', 8000); v.currentTime = 1e7; await s; }   // hay grabaciones que no dicen cuánto duran hasta ir al final
    const d = v.duration; if (!(d > 0) || !isFinite(d) || !v.videoWidth) throw new Error('video'); if (d > ICA_VMAX + 1) throw new Error('largo');
    const k = Math.min(1, ICA_VLADO / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'), x = c.getContext('2d'), L = []; let mini = '';
    c.width = Math.max(1, Math.round(v.videoWidth * k)); c.height = Math.max(1, Math.round(v.videoHeight * k));
    for (let i = 0; i < ICA_VN; i++) {
      const s = espera('seeked', 8000); v.currentTime = Math.max(0, Math.min(d - .04, d * (i + .5) / ICA_VN)); await s; await new Promise(r => setTimeout(r, 40));   // un respiro: hay teléfonos que avisan antes de tener la imagen
      x.drawImage(v, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .72); L.push(u.split(',')[1]); if (i === ICA_VN >> 1) mini = u;
    }
    return { L, mini, d };
  } finally { URL.revokeObjectURL(src); try { v.removeAttribute('src'); v.load(); } catch {} }
}
async function icaVideoPon(f) { icaNota('Preparando el video…'); const { L, mini, d } = await icaCuadros(f); $('.icaNota')?.remove(); ICA.img = { k: 'video', L, url: mini, d }; icaAdj(); }
// un PDF va tal cual (la IA lee su texto y mira sus páginas); un texto se lee aquí y va solo el comienzo si es largo
async function icaArchPon(f) {
  if (!f.size) throw new Error('vacio'); const nom = String(f.name || '').slice(0, 80);
  if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
    if (f.size > ICA_PDF_MAX) throw new Error('peso'); const b = new Uint8Array(await f.arrayBuffer()); if (String.fromCharCode(...b.subarray(0, 5)) !== '%PDF-') throw new Error('arch');
    let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); ICA.img = { k: 'arch', pdf: btoa(s), nom };
  } else {
    if (f.size > 4e5) throw new Error('peso'); const t = (await f.text()).replace(/\u0000/g, '').trim(); if (!t) throw new Error('vacio'); if ((t.match(/\uFFFD/g)?.length ?? 0) > 20) throw new Error('arch');   // no era texto
    ICA.img = { k: 'arch', txt: t.slice(0, ICA_TXT_MAX), corta: t.length > ICA_TXT_MAX, nom };
  }
  icaAdj();
}
const ICA_PON = { foto: icaFotoPon, video: icaVideoPon, arch: icaArchPon };
const icaAdjH = i => i.k === 'video' ? i.L.map(x => x.length).join('.') + i.L[0].slice(-40) : i.k === 'arch' ? (i.pdf ?? i.txt).length + (i.pdf ?? i.txt).slice(-80) : i.b.length + i.b.slice(-80);   // para saber si es la misma pregunta con el mismo adjunto
function icaAdj() {
  const el = $('#icaAdj'), i = ICA.img; if (!el) return; el.classList.toggle('hide', !i);
  const mini = !i ? '' : i.url ? `<img src="${i.url}" alt="${esc(T(i.k === 'video' ? 'Video adjunto' : 'Foto adjunta'))}">` : `<span class="icaDoc" aria-hidden="true">${icaIco('nota')}</span>`;
  const txt = !i ? '' : i.k === 'video' ? T('Video listo: la IA verá 8 imágenes de él. Escribe o di qué quieres saber.') : i.k === 'arch' ? `<b translate="no">${esc(i.nom)}</b> ${T(i.corta ? 'Archivo listo, pero es largo: la IA leerá solo el comienzo.' : 'Archivo listo. Escribe o di qué quieres saber de él.')}` : T('Foto lista. Escribe o di qué quieres saber de ella.');
  const quita = T(i?.k === 'foto' ? 'Quitar la foto' : 'Quitar el adjunto');
  el.innerHTML = i ? `${mini}<span>${txt}</span><button type="button" id="icaFotoX" aria-label="${esc(quita)}" title="${esc(quita)}"><svg class="ic" aria-hidden="true"><use href="#i-no"/></svg></button>` : '';
  if (i) $('#icaFotoX').onclick = () => { ICA.img = null; icaAdj(); };
  icaHueco(); const a = athlete(), pie = $('.icaPie .asisChips'); if (pie && a) pie.outerHTML = icaChipsHtml(a, icaHoy(a.id).map(x => x.q)) || '<div class="asisChips"></div>';
}
const ICA_HUECO = { foto: 'Pregunta sobre la foto…', video: 'Pregunta sobre el video…', arch: 'Pregunta sobre el archivo…' }, ICA_QDEF = { foto: '¿Qué ves en esta foto?', video: '¿Qué ves en este video?', arch: '¿Qué dice este archivo?' };
const icaHueco = () => { const q = $('#icaQ'); if (q) q.placeholder = T(ICA.est === 'oye' ? 'Te escucho…' : ICA.img ? ICA_HUECO[ICA.img.k] : 'Escribe tu pregunta…'); };

// ---------- la voz que contesta ----------
// christian: la voz de Brinco, dicha en vivo. El texto de la respuesta (el nivel y la respuesta directa) pasa por ElevenLabs, así que la persona la elige a propósito.
//   Solo con la app en español y con un atleta mayor de edad. El interruptor y el tope del mes están en el servidor (supabase/voz_entrenador.sql).
// tel: la voz del propio teléfono; la respuesta no sale de él. Es la de inglés y portugués, la de menores y sin edad, y el respaldo cuando la de Christian no llega.
const icaVozHay = a => LANG === 'es' && !!a && esAdulto(a) && typeof BVOZ === 'object' && typeof sndCtx === 'function';
const icaVozEs = () => icaLee(ICA_OK, {}).voz;   // 'christian' | 'tel'; sin valor, todavía no eligió
const icaVozCh = a => icaVozHay(a) && icaVozEs() === 'christian' && (typeof SND === 'undefined' || SND.on);
const icaVozHtml = () => `<div class="icaCard"><b class="icaT">${icaIco('voz')}<span>¿Con qué voz te contesto?</span></b>`
  + '<p><b>Voz de Christian:</b> la misma de Brinco, fluida y natural. Para eso, el texto de cada respuesta que digo en voz alta pasa por ElevenLabs, el servicio que lo convierte en voz, y puede mencionar tus datos de entrenamiento o de salud. No recibe tu pregunta, lo que adjuntas ni tu nombre.</p>'
  + '<p><b>Voz de tu teléfono:</b> la respuesta no sale de tu teléfono, pero suena más robótica.</p>'
  + `<div class="asisGo"><button class="mark set" id="icaVCh">Voz de Christian</button><button id="icaVTel">Voz de mi teléfono</button></div><p class="mut icaPeq">Puedes cambiarla cuando quieras con el botón de la voz, arriba. <a href="${PRIV_F}" target="_blank" rel="noopener">Política de privacidad</a></p></div>`;
const icaVozMarca = () => { const b = $('#icaVozB'), a = athlete(); if (!b) return; const hay = icaVozHay(a) && icaPermiso(a) && !!auth(); b.classList.toggle('hide', !hay); const ch = icaVozEs() === 'christian'; b.setAttribute('aria-label', T(ch ? 'Voz: Christian. Toca para cambiarla' : 'Voz: la de tu teléfono. Toca para cambiarla')); b.title = b.getAttribute('aria-label'); };
// pregunta con qué voz contestar; sigue(): lo que la persona iba a hacer cuando salió la pregunta
function icaVozPide(sigue) {
  if (ICA.busy) return; $('.icaVPide')?.remove(); icaVivo(false);
  const c = icaPon(icaVozHtml(), 'icaVPide'), pon = v => { const p = icaLee(ICA_OK, {}); p.voz = v; localStorage.setItem(ICA_OK, JSON.stringify(p)); c.remove(); icaVozMarca(); if (v === 'christian') icaVozLista(); sigue?.(); };
  $('#icaVCh').onclick = () => pon('christian'); $('#icaVTel').onclick = () => pon('tel'); icaBaja(c);
}
// el sonido de la app tiene que estar despierto para cuando llegue la respuesta: se despierta con el toque
const icaVozLista = () => { try { if (icaVozCh(athlete())) BVOZ.puede('christian', 'es'); } catch {} };
// antes de oír: si puede elegir voz y no ha elegido, primero la elige
const icaConVoz = va => { const a = athlete(); if (icaVozHay(a) && !icaVozEs()) return icaVozPide(va); icaVozLista(); va(); };
// la voz del teléfono: si el teléfono dice cuáles son de hombre, una de esas (casi siempre en iPhone y computador; Android no lo dice)
const ICA_VM = /\b(jorge|juan|diego|carlos|enrique|pablo|andr[eé]s|[aá]lvaro|ra[uú]l|daniel|alex|aaron|arthur|oliver|felipe|ant[oó]nio|luciano)\b/i;
function icaVozTel() {
  if (typeof BVOZ !== 'object') return undefined; const v = BVOZ.voz(LANG); if (!v) return v;
  try { const M = speechSynthesis.getVoices().filter(x => x.localService !== false && String(x.lang || '').replace('_', '-').toLowerCase().split('-')[0] === LANG && ICA_VM.test(x.name)); return M.find(x => !/-es$/i.test(String(x.lang).replace('_', '-'))) ?? M[0] ?? v; } catch { return v; }
}

// ---------- oír y hablar ----------
const icaOido = () => typeof OIDO === 'object' && OIDO.hay();
const icaTts = () => typeof NATIVE !== 'undefined' && NATIVE && window.Capacitor?.Plugins?.TextToSpeech || null;
const ICA_LG = { es: 'es-US', pt: 'pt-BR', en: 'en-US' };
function icaCalla() { const c = ICA.calla; ICA.calla = null; c?.(); }
// dice t y avisa al terminar. Con audio (la voz de Christian, que llegó con la respuesta), suena ese; si no, la voz del teléfono. Sin voz en el teléfono para este idioma, o si falla, espera lo que se tarda en leerlo
function icaDi(t, fin, audio) {
  icaCalla(); let ya = false, tm = 0, t4 = 0, ini = false, mudo = false; const f = () => { if (ya) return; ya = true; clearTimeout(tm); clearTimeout(t4); ICA.calla = null; fin?.(); }, lee = () => { clearTimeout(tm); clearTimeout(t4); tm = setTimeout(f, Math.min(8000, 1200 + t.length * 45)); };
  ICA.calla = () => { ya = true; clearTimeout(tm); clearTimeout(t4); try { icaTts() ? icaTts().stop() : window.speechSynthesis?.cancel(); } catch {} };
  tm = setTimeout(f, 8000 + t.length * 130);   // por si el teléfono nunca avisa que terminó
  if (audio && typeof BVOZ === 'object') try { ICA.calla = () => { ya = true; clearTimeout(tm); clearTimeout(t4); BVOZ.calla(); }; if (BVOZ.di(t, { modo: 'christian', lang: 'es', audio, fin: f })) return; } catch {}   // si no puede sonar, la del teléfono
  ICA.calla = () => { ya = true; clearTimeout(tm); clearTimeout(t4); try { icaTts() ? icaTts().stop() : window.speechSynthesis?.cancel(); } catch {} };
  try {
    const N = icaTts(); if (N) return void N.speak({ text: t, lang: ICA_LG[LANG] ?? 'es-US', rate: 1.03, pitch: 1, queueStrategy: 0 }).then(f, lee);
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return lee();
    const v = icaVozTel(); if (v === null || v === undefined && !/Android|iPhone|iPad|iPod/.test(navigator.userAgent)) return lee();   // solo voces que viven en el aparato: la respuesta no sale de él. En el teléfono, sin lista de voces, habla la del sistema
    const u = ICA.u = new SpeechSynthesisUtterance(t); if (v) { u.voice = v; u.lang = v.lang.replace('_', '-'); } else u.lang = ICA_LG[LANG] ?? LANG;
    u.rate = 1.03; u.onstart = () => { ini = true; }; u.onend = f; u.onerror = e => { if (!mudo) /interrupted|canceled/.test(e.error) ? f() : lee(); };
    t4 = setTimeout(() => { if (ya || ini) return; mudo = true; try { speechSynthesis.cancel(); } catch {} lee(); }, 4000);   // hay teléfonos que dicen tener voz y nunca arrancan: la respuesta queda escrita
    const va = () => { if (!ya) speechSynthesis.speak(u); }; if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(va, 90); } else va();
  } catch { lee(); }
}
const ICA_E = { oye: 'Te escucho…', piensa: 'Pensando…', habla: 'Toca para interrumpir', pausa: 'En pausa. Toca para seguir' };
const ICA_F = { permiso: 'No tengo permiso para usar el micrófono. Actívalo en los ajustes de tu teléfono para Ímpetu o tu navegador, o escribe tu pregunta.', red: 'Para oírte necesito internet. Mientras tanto, escribe tu pregunta.', no: 'Este navegador no deja dictar con el micrófono. Ábreme en Chrome, o escribe tu pregunta.' };
function icaEst(st) { ICA.est = st; const d = ICA.dlg; if (!d) return; d.dataset.voz = st; $('#icaMic').setAttribute('aria-pressed', st === 'oye'); $('#icaVivE').textContent = T(ICA_E[st] ?? ''); icaHueco(); }
function icaNota(t) { $('.icaNota')?.remove(); icaBaja(icaPon(`<p class="mut" style="margin:0">${esc(T(t))}</p>`, 'icaCard icaNota')); }
// deja de oír y de hablar. No toca una pregunta que ya está en camino
function icaPara() { ICA.turno++; if (typeof OIDO === 'object') OIDO.para(); icaCalla(); }
function icaOye() {
  icaPara(); const yo = ICA.turno, vivo = () => yo === ICA.turno && ICA.dlg.open;
  if (ICA.busy) return; if (!icaOido()) { icaVivo(false); return icaNota(ICA_F.no); }
  $('.icaNota')?.remove(); $('#icaQ').value = ''; icaEst('oye');
  OIDO.oye({ parcial: t => { if (vivo()) $('#icaQ').value = t.slice(0, 300); },
    fin: t => { if (!vivo()) return; ICA.vac = 0; icaEst(''); icaPregunta(t.slice(0, 300), true); },
    falla: c => { if (!vivo()) return; icaEst(''); $('#icaQ').value = '';
      if (ICA_F[c]) { icaVivo(false); return icaNota(ICA_F[c]); }
      if (!ICA.vivo) return; if (++ICA.vac > 1) return icaEst('pausa'); icaOye(); } });   // nadie habló: una vez más, y después queda en pausa
}
// en vivo: una conversación por turnos, sin tocar nada entre uno y otro
function icaVivo(on) {
  ICA.vivo = !!on; ICA.vac = 0; const d = ICA.dlg; if (!d) return; d.classList.toggle('vivo', ICA.vivo); $('#icaVivB').setAttribute('aria-pressed', ICA.vivo);
  if (ICA.vivo) { ICA.busy ? icaEst('piensa') : icaOye(); } else { icaPara(); icaEst(''); }
}
// después de una respuesta: se dice si la pregunta llegó por voz o se está en vivo, y en vivo se vuelve a escuchar. ok = false: hubo un fallo y la conversación queda en pausa
function icaSigue(t, voz, ok = true, audio = null) {
  const yo = ++ICA.turno, vivo = () => yo === ICA.turno && ICA.dlg.open, otra = () => { if (!vivo()) return; if (!ICA.vivo) return icaEst(''); ok ? icaOye() : icaEst('pausa'); };
  if (document.hidden) return void (vivo() && icaEst(ICA.vivo ? 'pausa' : ''));   // con la app fuera de la vista no habla ni escucha
  if (!t || !(ICA.vivo || voz && (typeof SND === 'undefined' || SND.on))) return otra();
  icaEst(ICA.vivo ? 'habla' : ''); icaDi(t, otra, audio);
}

// ---------- ventana ----------
const ICA_CSS = `#icaDlg { padding:0 !important; width:min(560px, calc(100vw - 20px)); max-width:none; height:min(740px, calc(100dvh - 32px)); max-height:none; border-radius:var(--r-l) !important; overflow:hidden; }
#icaDlg[open] { display:flex; flex-direction:column; }
#icaDlg .asisHead > span:nth-child(2) { flex:1; min-width:0; display:grid; } #icaDlg .asisHead small { color:var(--mut); font-size:12.5px; }
#icaX, #icaVozB { background:none; border:0; padding:6px; min-height:0; color:var(--mut); } #icaVozB.hide { display:none; } #icaVozB .ic { width:20px; height:20px; }
#icaLog { flex:1; overflow:auto; padding:14px; display:flex; flex-direction:column; gap:10px; overscroll-behavior:contain; }
#icaLog > * { flex:none; }
.icaCard { padding:12px 14px; border-radius:16px; background:var(--raise); border:1px solid var(--line); line-height:1.45; font-size:15px; }
.icaCard p { margin:0 0 8px; } .icaCard p:last-child { margin-bottom:0; } .icaCard ul, .icaCard ol { margin:4px 0 10px; padding-left:20px; } .icaCard li { margin:4px 0; }
.icaCard h4 { margin:10px 0 2px; font-size:13px; color:var(--mut); font-weight:600; } .icaCard .chk { display:flex; gap:8px; align-items:flex-start; margin:0 0 8px; }
.icaT { display:flex; align-items:center; gap:6px; margin-bottom:6px; } .icaPeq { font-size:12.5px; } .icaPre { margin:10px 0; padding:8px 10px; border-left:3px solid var(--acc); border-radius:0 8px 8px 0; background:var(--raise); }
.icaNiv { display:flex; align-items:center; gap:10px; margin:0 0 8px; font-weight:700; font-size:18px; } .icaNiv i { width:14px; height:14px; border-radius:50%; flex:none; background:var(--c); box-shadow:0 0 0 5px color-mix(in srgb, var(--c) 22%, transparent); margin:0 4px; }
.icaNiv.g { --c:var(--ok); } .icaNiv.y { --c:var(--gold); } .icaNiv.o { --c:var(--warn); } .icaNiv.r { --c:var(--bad); }
.icaCard details { margin-top:8px; font-size:13.5px; } .icaCard summary { cursor:pointer; color:var(--mut); } .icaCard details p { margin:6px 0 0; }
.icaVe { padding:8px 10px; border-radius:10px; background:color-mix(in srgb, var(--acc) 9%, transparent); font-size:14px; } .icaLes { padding:8px 10px; border-radius:10px; border:1px solid var(--bad); font-weight:600; }
.asisB.tu .icaMin { display:block; width:132px; max-width:100%; max-height:132px; object-fit:cover; border-radius:10px; margin:0 0 6px auto; } .asisB.tu .icaConF { display:flex; align-items:center; justify-content:flex-end; gap:5px; font-size:12.5px; font-weight:400; opacity:.85; margin:0 0 4px; } .icaConF .ic { width:14px; height:14px; }
#icaAdj { display:flex; align-items:center; gap:10px; padding:8px 12px; border-top:1px solid var(--line); background:var(--card); font-size:13.5px; color:var(--mut); } #icaAdj.hide { display:none; }
#icaAdj img, #icaAdj .icaDoc { width:48px; height:48px; object-fit:cover; border-radius:8px; flex:none; } #icaAdj .icaDoc { display:grid; place-items:center; background:var(--raise); border:1px solid var(--line); } #icaAdj .icaDoc .ic { width:22px; height:22px; } #icaAdj > span:not(.icaDoc) { flex:1; min-width:0; overflow-wrap:anywhere; } #icaFotoX { flex:none; width:36px; height:36px; min-height:0; padding:0; border-radius:50%; display:grid; place-items:center; } #icaFotoX .ic { width:16px; height:16px; }
#icaViv { display:none; align-items:center; gap:10px; padding:8px 12px; border-top:1px solid var(--line); background:color-mix(in srgb, var(--acc) 10%, var(--card)); } #icaDlg.vivo #icaViv { display:flex; }
#icaVivE { flex:1; min-width:0; min-height:40px; padding:6px 4px 6px 8px; font-size:14px; line-height:1.25; background:none; border:0; text-align:left; font-weight:600; color:var(--acc); display:flex; align-items:center; gap:10px; }
#icaVivE::before { content:''; width:10px; height:10px; border-radius:50%; background:currentColor; flex:none; } #icaDlg:is([data-voz=pausa], [data-voz=""]) #icaVivE { color:var(--mut); }
#icaVivX { flex:none; min-height:36px; padding:6px 12px; font-size:13.5px; } #icaVivF { flex:none; width:40px; height:40px; min-height:0; padding:0; border-radius:50%; display:grid; place-items:center; } #icaVivF .ic { width:18px; height:18px; }
#icaHerr { display:flex; gap:6px; padding:8px 10px 0; background:var(--card); border-top:1px solid var(--line); } #icaHerr.hide, #icaDlg.vivo #icaHerr { display:none; }
#icaHerr button { flex:1 1 auto; min-width:0; min-height:40px; padding:6px 8px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; gap:6px; font-size:13.5px; font-weight:600; white-space:nowrap; } #icaHerr .ic { width:17px; height:17px; flex:none; }
#icaMic[aria-pressed=true] { background:var(--acc); color:var(--onacc); border-color:var(--acc); } #icaDlg.sinOido :is(#icaMic, #icaVivB) { display:none; } #icaDlg.sinOido #icaHerr button { flex:0 1 auto; padding:6px 14px; }
#icaForm { display:flex; gap:8px; padding:8px 10px calc(10px + env(safe-area-inset-bottom)); background:var(--card); } #icaDlg.vivo #icaForm { border-top:0; }
#icaQ { flex:1; min-width:0; border-radius:999px; padding-left:16px; } #icaEnv { flex:none; width:44px; padding:0; border-radius:50%; display:grid; place-items:center; }
@media (prefers-reduced-motion:no-preference) { #icaDlg[data-voz=oye] #icaVivE::before, #icaDlg[data-voz=oye] #icaMic { animation:icaLate 1.1s ease-in-out infinite alternate; } #icaDlg[data-voz=piensa] #icaVivE { animation:icaLate 1.1s ease-in-out infinite alternate; } }
@keyframes icaLate { from { opacity:.45; } }`;
function icaCrea() {
  if (ICA.dlg) return ICA.dlg;
  document.head.append(Object.assign(document.createElement('style'), { textContent: ICA_CSS }));
  const d = document.createElement('dialog'); d.id = 'icaDlg'; d.setAttribute('aria-labelledby', 'icaTit');
  d.innerHTML = `<div class="asisHead"><span class="asisOrb" aria-hidden="true"><svg class="ic"><use href="#i-rayo"/></svg></span><span><b id="icaTit">Entrenador con IA</b><small id="icaQuien"></small></span><button id="icaVozB" type="button" class="hide"><svg class="ic" aria-hidden="true"><use href="#i-voz"/></svg></button><button id="icaX" type="button" aria-label="Cerrar" title="Cerrar"><svg class="ic"><use href="#i-no"/></svg></button></div>`
    + `<div id="icaLog" aria-live="polite"></div><div id="icaAdj" class="hide"></div><div id="icaViv"><button type="button" id="icaVivE" aria-live="polite"></button><button type="button" id="icaVivF" aria-label="Adjuntar una foto, un video o un archivo" title="Adjuntar una foto, un video o un archivo"><svg class="ic" aria-hidden="true"><use href="#i-subir"/></svg></button><button type="button" id="icaVivX">Terminar</button></div>`
    + `<div id="icaHerr" class="hide"><button type="button" id="icaFoto" title="Adjuntar una foto, un video o un archivo"><svg class="ic" aria-hidden="true"><use href="#i-subir"/></svg><span>Adjuntar</span></button><button type="button" id="icaMic" aria-pressed="false" title="Di tu pregunta en vez de escribirla"><svg class="ic" aria-hidden="true"><use href="#i-mic"/></svg><span>Hablar</span></button><button type="button" id="icaVivB" aria-pressed="false" title="Hablar en vivo: te escucha, contesta en voz alta y vuelve a escuchar"><svg class="ic" aria-hidden="true"><use href="#i-voz"/></svg><span>En vivo</span></button></div>`
    + `<form id="icaForm"><input id="icaQ" type="text" enterkeyhint="send" autocomplete="off" maxlength="300" placeholder="Escribe tu pregunta…" aria-label="Pregunta"><button id="icaEnv" class="mark set" aria-label="Enviar" title="Enviar"><svg class="ic"><use href="#i-flecha"/></svg></button><input type="file" id="icaFile" accept="image/*,video/*,application/pdf,text/plain,text/csv,.pdf,.txt,.csv" hidden></form>`;
  document.body.append(d); ICA.dlg = d;
  $('#icaX').onclick = () => d.close();
  $('#icaForm').onsubmit = e => { e.preventDefault(); const q = $('#icaQ').value.trim() || (ICA.img ? T(ICA_QDEF[ICA.img.k]) : ''); if (!q || ICA.busy) return; icaPara(); icaEst(''); icaPregunta(q); };
  $('#icaFoto').onclick = $('#icaVivF').onclick = icaFotoPide;
  $('#icaFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) icaAdjEntra(f); };
  $('#icaMic').onclick = () => { if (ICA.est === 'oye') { icaPara(); $('#icaQ').value = ''; return icaEst(ICA.vivo ? 'pausa' : ''); } icaConVoz(() => { ICA.vac = 0; icaOye(); }); };
  $('#icaVivB').onclick = () => ICA.vivo ? icaVivo(false) : icaConVoz(() => icaVivo(true)); $('#icaVivX').onclick = () => icaVivo(false);
  $('#icaVozB').onclick = () => icaVozPide();
  $('#icaVivE').onclick = () => { if (ICA.busy) return; if (ICA.est === 'oye') { icaPara(); $('#icaQ').value = ''; return icaEst('pausa'); } ICA.vac = 0; icaVozLista(); icaOye(); };   // interrumpe lo que dice, o sigue después de una pausa
  $('#icaQ').onfocus = () => { if (ICA.est === 'oye') { icaPara(); icaEst(ICA.vivo ? 'pausa' : ''); } };   // se pone a escribir: deja de oír
  d.addEventListener('close', () => { icaVivo(false); ICA.img = null; icaAdj(); if (typeof LLAMA === 'object') LLAMA.mira(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && d.open) { ICA.vivo ? (icaPara(), icaEst('pausa')) : (icaPara(), icaEst('')); } });
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-icax]')) return d.close();   // tocar fuera cierra
    const b = e.target.closest('[data-icaq],[data-icav],[data-icair]'); if (!b) return;
    if (b.dataset.icaq) { icaPara(); icaEst(''); return icaPregunta(b.dataset.icaq); }
    d.close(); if (b.dataset.icair) return typeof asisIr === 'function' && asisIr(b.dataset.icair);
    if (b.dataset.icav === 'login') $('#loginDlg').showModal(); else VACIO_ACC[b.dataset.icav]?.();
  });
  return d;
}
const icaBaja = el => requestAnimationFrame(() => el?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
function icaPon(html, cl = 'icaCard') { const b = document.createElement('div'); b.className = cl; b.innerHTML = html; $('#icaLog').append(b); return b; }
// las preguntas se guardan y se envían en el idioma de la app
const icaChips = a => ICA.img?.k === 'arch' ? ['¿Qué dice este archivo?', '¿Cómo lo ajusto a hoy?', icaYo(a) ? '¿Qué me recomiendas con esto?' : '¿Qué le recomiendo con esto?']
  : ICA.img ? [ICA_QDEF[ICA.img.k], ...(icaYo(a) ? ['¿Cómo está mi técnica?', '¿Qué me recomiendas con lo que ves?'] : ['¿Cómo está su técnica?', '¿Qué le recomiendo con lo que ves?'])]
  : icaYo(a) ? ['¿Entreno fuerte hoy?', '¿Qué hago hoy?', '¿Cómo va mi salto?', '¿Estoy descansando bien?'] : ['¿Puede entrenar fuerte hoy?', '¿Qué le pongo hoy?', '¿Cómo va su salto?', '¿Está descansando bien?'];
const icaChipsHtml = (a, ya = []) => { const L = icaChips(a).map(q => T(q)).filter(q => !ya.includes(q)); return L.length ? `<div class="asisChips" translate="no">${L.map(q => `<button data-icaq="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''; };
const ICA_LES = { leve: 'Si duele o no mejora, la herramienta «Lesiones» te orienta con unas preguntas.', pronto: 'Puede ser una lesión que debe ver un profesional de la salud antes de volver a entrenar.', urgente: 'Esto puede necesitar atención médica ahora.' };
function icaRes(r, a) {
  const n = ICA_N[r.nivel], L = (t, A, o) => A?.length ? `<h4>${t}</h4><${o} translate="no">${A.map(x => `<li>${esc(x)}</li>`).join('')}</${o}>` : '';
  return (r.ve ? `<p class="icaVe" translate="no"><b>${T(r.de === 'video' ? 'En el video' : r.de === 'archivo' ? 'En el archivo' : 'En la foto')}:</b> ${esc(r.ve)}</p>` : '')
    + (ICA_LES[r.lesion] ? `<p class="${r.lesion === 'leve' ? 'mut' : 'icaLes'}">${ICA_LES[r.lesion]}</p>` : '')
    + (n ? `<p class="icaNiv ${n[0]}"><i aria-hidden="true"></i><span>${n[icaYo(a) ? 1 : 2]}</span></p>` : '') + `<p translate="no">${esc(r.respuesta)}</p>` + L('Por qué', r.porque, 'ul') + L('Qué hacer', r.hacer, 'ol')
    + (ICA_LES[r.lesion] ? '<div class="asisGo"><button data-icair="m:lesion">Abrir «Lesiones»</button></div>' : '')
    + (r.pregunta ? `<p class="icaPre" translate="no"><b>${T(icaYo(a) ? 'Para pensar' : 'Para preguntarle')}:</b> ${esc(r.pregunta)}</p>` : '') + (r.falta ? `<p class="mut" translate="no">${esc(r.falta)}</p>` : '')
    + `<p class="mut icaPeq">${r.de === 'video' ? 'Respuesta de la IA (Claude) con unas imágenes del video y tus registros: puede equivocarse, y unas imágenes no muestran todo el movimiento. No es un diagnóstico; con dolor o síntomas, consulta a un profesional de la salud.' : r.de === 'archivo' ? 'Respuesta de la IA (Claude) con el archivo y tus registros: puede equivocarse o leer mal una tabla. No es un diagnóstico; con dolor o síntomas, consulta a un profesional de la salud.' : r.ve ? 'Respuesta de la IA (Claude) con la foto y tus registros: puede equivocarse y una foto no lo muestra todo. No es un diagnóstico; con dolor o síntomas, consulta a un profesional de la salud.' : 'Respuesta de la IA (Claude) con tus registros: puede equivocarse. No es un diagnóstico; con dolor o síntomas, consulta a un profesional de la salud.'}</p>`;
}
// lo que se dice en voz alta: el nivel y la respuesta directa. Lo demás queda escrito
const icaDice = (r, a) => [ICA_LES[r.lesion] && r.lesion !== 'leve' ? T(ICA_LES[r.lesion]) : '', ICA_N[r.nivel] ? T(ICA_N[r.nivel][icaYo(a) ? 1 : 2]) + '.' : '', r.respuesta].filter(Boolean).join(' ');
// i: el adjunto de esta pregunta; f: su marca en lo guardado (1 foto, 2 video, 3 archivo), porque el adjunto no se guarda
const icaTuya = (q, i, f) => { f = i ? ICA_FK[i.k] : f; return (i?.url ? `<img class="icaMin" src="${i.url}" alt="${esc(T(i.k === 'video' ? 'Video adjunto' : 'Foto adjunta'))}">` : '') + (ICA_FM[f] && (!i?.url || f > 1) ? `<span class="icaConF">${icaIco(ICA_FM[f][0])}${i?.nom ? `<span>${esc(i.nom)}</span>` : T(ICA_FM[f][1])}</span>` : '') + `<p>${esc(q)}</p>`; };
// los datos, tal como van: en palabras de la app y solo los que hay
const ICA_D = { atleta: 'Perfil', semaforo: 'Disponibilidad', salto_cmj_cm: 'Saltos CMJ', otras_marcas: 'Otras marcas', sesiones_14_dias: 'Sesiones de 14 días', carga: 'Carga', bienestar: 'Sueño y bienestar', vfc: 'VFC', molestias_semana: 'Molestias de la semana', lesiones: 'Lesiones', enfermedad: 'Enfermedad', salud: 'Cuestionario de salud', plan_7_dias: 'Plan de 7 días', fase: 'Fase', dias_para_competir: 'Días para competir' };
const ICA_K = { sueno: 'sueño', horas_dormidas: 'horas dormidas', energia: 'energía', dolor_muscular: 'dolor muscular', estres: 'estrés', animo: 'ánimo', total_de_25: 'total de 25', posicion: 'posición', aguda_cronica: 'relación aguda:crónica',
  ultimos_7_dias: 'últimos 7 días', los_7_anteriores: 'los 7 anteriores', puntos_de_100: 'puntos de 100', problema_importante: 'problema importante', que: 'qué', mejor_anterior: 'mejor anterior', mejor_si: 'mejor si' };
const icaVal = v => v === true ? T('sí') : v === false ? T('no') : typeof v === 'number' ? (LANG === 'en' ? String(v) : String(v).replace('.', ',')) : /^\d{4}-\d\d-\d\d$/.test(v) ? new Date(v + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) : T(v);
const icaPlano = v => Array.isArray(v) ? v.map(x => esc(icaPlano(x))).join('<br>') : v && typeof v === 'object' ? (v.dia ? icaVal(v.dia) + ' · ' : '') + Object.entries(v).filter(([k, x]) => k !== 'dia' && x !== undefined && !Array.isArray(x)).map(([k, x]) => `${T(ICA_K[k] ?? k)}: ${icaVal(x)}`).join(', ') : icaVal(v);
const icaVerHtml = D => `<details><summary>Ver los datos que se envían</summary>${Object.entries(ICA_D).filter(([k]) => D[k] !== undefined).map(([k, t]) => `<p><b>${t}</b><br><span translate="no">${Array.isArray(D[k]) ? icaPlano(D[k]) : esc(icaPlano(D[k]))}${D[k].motivos?.length ? `<br>${icaPlano(D[k].motivos)}` : ''}</span></p>`).join('')}</details>`;
function icaPinta() {
  const a = athlete(), log = $('#icaLog'), yo = icaYo(a); log.innerHTML = ''; log.scrollTop = 0;
  $('#icaQuien').innerHTML = `<span translate="no">${esc(a.name)}</span>`; $('#icaForm').classList.add('hide'); $('#icaHerr').classList.add('hide'); ICA.dlg.classList.toggle('sinOido', !icaOido()); $('#icaVozB').classList.add('hide');
  const rd = readiness(a.id);
  if (a.age > 0 && a.age < ICA_MIN) return void icaPon(`<b class="icaT">${icaIco('escudo')}<span>Desde los 13 años</span></b><p>El entrenador con IA no se usa con menores de 13 años. La disponibilidad de hoy está en Progreso y la sesión, en Entrenador.</p>`);
  icaPon(`<b class="icaT">${RD[rd.lv][0]}<span>${yo ? 'Tu semáforo de hoy:' : 'Su semáforo de hoy:'}</span> <span>${RD[rd.lv][1]}</span></b>`
    + (rd.why.length ? `<ul>${rd.why.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${yo ? 'Registra tu bienestar o mide un salto y la respuesta será mucho más precisa.' : 'Registra su bienestar o mide un salto y la respuesta será mucho más precisa.'}</p><div class="asisGo"><button data-icav="bienestar">Registrar el bienestar</button><button data-icav="cmj">Medir un CMJ</button></div>`)
    + icaVerHtml(icaDatos(a)));
  if (!icaPermiso(a)) { icaPon(icaPideHtml(a), 'icaPide'); const m = $('#icaMen'), s = $('#icaSi'); if (m) m.onchange = () => s.disabled = !m.checked;
    s.onclick = () => { const p = icaLee(ICA_OK, {}); p.ok = dayKey(Date.now()); if (icaMenor(a)) p.men = [...new Set([...(p.men ?? []), a.id])]; localStorage.setItem(ICA_OK, JSON.stringify(p)); icaPinta(); }; return; }
  const H = icaHoy(a.id); let ult = null;
  H.forEach(x => { ult = icaPon(icaTuya(x.q, null, x.f), 'asisB tu'); ult.setAttribute('translate', 'no'); icaPon(icaRes(x.r, a)); });
  if (!auth()) { icaPon('<p>Para preguntarle a la IA, entra con tu cuenta.</p><div class="asisGo"><button class="mark set" data-icav="login">Entrar</button></div>'); return; }
  icaPon(`<p class="mut" style="margin:0">${icaOido() ? 'Escribe, habla o adjunta una foto, un video o un archivo. Cada pregunta gasta 1 de tus 20 usos de IA del mes.' : 'Escribe o adjunta una foto, un video o un archivo. Cada pregunta gasta 1 de tus 20 usos de IA del mes.'}</p>${icaChipsHtml(a, H.map(x => x.q)) || '<div class="asisChips"></div>'}`, 'icaPie');
  $('#icaForm').classList.remove('hide'); $('#icaHerr').classList.remove('hide'); if (icaOido()) icaVozMarca(); icaHueco(); if (ult) icaBaja(ult); if (typeof rcMira === 'function') rcMira();
}
function icaAbre() { const d = icaCrea(); icaVivo(false); ICA.img = null; icaAdj(); icaPinta(); if (!d.open) d.showModal(); if (typeof LLAMA === 'object') LLAMA.suelta(); }
// voz: la pregunta llegó hablando (la respuesta se dice también en voz alta)
async function icaPregunta(q, voz = false) {
  const a = athlete(); if (ICA.busy || !icaPermiso(a)) return;
  const img = ICA.img, D = icaDatos(a), cc = typeof sabPara === 'function' && sabPara(q, a); if (cc && JSON.stringify(D).length + JSON.stringify(cc).length < 8500) D.ciencia = cc;   // notas de Aprende que tocan la pregunta
  const tope = icaTope(a), h = icaHuella(q + (img ? icaAdjH(img) : ''), D, tope), H = icaHoy(a.id);
  $('#icaQ').value = ''; $('.icaPie')?.remove(); $('.icaNota')?.remove(); $('.icaFPide')?.remove(); $('.icaVPide')?.remove(); ICA.img = null; icaAdj();
  const conCh = (ICA.vivo || voz) && icaVozCh(a);   // la respuesta se va a decir, y con la voz de Christian
  const b = icaPon(icaTuya(q, img), 'asisB tu'); b.setAttribute('translate', 'no');
  const pie = (t = '') => { const l = icaPon(`${t ? `<p class="mut" style="margin:0" translate="no">${esc(t)}</p>` : ''}${icaChipsHtml(a, [...H.map(x => x.q), q]) || '<div class="asisChips"></div>'}`, 'icaPie'); return l; };
  // quien dice que quiere hacerse daño, o que alguien le hace daño, recibe ayuda y no un consejo de entrenamiento. Sin IA y sin gastar un uso
  const ayuda = () => { const t = typeof aT === 'function' ? aT('cri') : T('Siento que estés pasando por esto. No tienes que llevarlo a solas: habla hoy con alguien de confianza. Si hay peligro ahora, llama a emergencias.');
    const c = icaPon(`<p translate="no">${esc(t)}</p><div class="asisGo"><button class="mark set" data-icair="psi:ayuda" translate="no">${esc(typeof aT === 'function' ? aT('criB') : T('Ver a quién llamar'))}</button></div>`); pie(); icaBaja(b); const v = ICA.vivo || voz; icaVivo(false); if (v) icaDi(t); return c; };
  if (typeof ASIS_CRI !== 'undefined' && ASIS_CRI.test(nrm(q))) return void ayuda();
  const r0 = H.find(x => x.h === h), c = icaPon(`<p class="asisPiensa">${img ? { foto: 'Mirando la foto y los datos…', video: 'Mirando el video y los datos…', arch: 'Leyendo el archivo y los datos…' }[img.k] : 'Mirando los datos…'}</p>`); icaBaja(b);
  if (r0) { c.innerHTML = icaRes(r0.r, a); pie(T('Ya lo preguntaste hoy con los mismos datos: esta respuesta no gastó otro uso.')); return icaSigue(icaDice(r0.r, a), voz, true, conCh ? ICA.aud?.[h] : null); }
  if (!navigator.onLine) { c.innerHTML = '<p>Para preguntarle a la IA necesitas internet.</p>'; pie(); if (img) { ICA.img = img; icaAdj(); } return icaSigue('', voz, false); }
  ICA.busy = true; $('#icaEnv').disabled = true; icaEst(ICA.vivo ? 'piensa' : '');
  let dice = '', ok = true, aud = null;
  try {
    const j = await ia({ mode: 'entreno', q, tope, ctx: D, prev: H.slice(-2).map(x => ({ q: x.q, r: x.r.respuesta })), ...(img && (img.k === 'video' ? { imgs: img.L } : img.k === 'arch' ? (img.pdf ? { pdf: img.pdf } : { txt: img.txt }) : { img: img.b })), ...(conCh && { voz: true, menor: false }) });
    if (img && !j.foto) throw new Error(T({ foto: 'La foto no llegó a la IA. Inténtalo de nuevo en un momento.', video: 'El video no llegó a la IA. Inténtalo de nuevo en un momento.', arch: 'El archivo no llegó a la IA. Inténtalo de nuevo en un momento.' }[img.k]));
    if (j.alerta === 'crisis') { c.remove(); ICA.busy = false; $('#icaEnv').disabled = false; return void ayuda(); }
    if (j.alerta === 'intima') { c.innerHTML = `<p>${{ foto: 'No puedo analizar esta foto. Envía solo fotos con ropa y sin zonas íntimas.', video: 'No puedo analizar este video. Envía solo videos con ropa y sin zonas íntimas.', arch: 'No puedo analizar este archivo: trae imágenes que no debo mirar.' }[img?.k ?? 'foto']}</p>`; pie(j.left != null ? T('Te quedan {} usos este mes.').replace('{}', j.left) : ''); ok = false; return; }
    if (!j.res?.respuesta) throw new Error(T('La IA no pudo terminar la respuesta. Inténtalo de nuevo.'));
    icaGuarda(a.id, { q, h, r: j.res, ...(img && { f: ICA_FK[img.k] }) });
    if (athlete().id !== a.id) return;
    c.innerHTML = icaRes(j.res, a); pie(j.left != null ? T('Te quedan {} usos este mes.').replace('{}', j.left) : ''); icaBaja(b); dice = icaDice(j.res, a);   // la respuesta, desde la pregunta
    if (conCh && typeof j.audio === 'string' && j.audio) { aud = j.audio; const K = Object.keys(ICA.aud ??= {}); if (K.length > 5) delete ICA.aud[K[0]]; ICA.aud[h] = aud; }   // el audio no se guarda: vive solo mientras la app está abierta
  } catch (e) { ok = false; c.innerHTML = `<p translate="no">${esc(e.message === 'Failed to fetch' ? T('Sin conexión.') : e.message)}</p>`; pie(); $('#icaQ').value = voz ? '' : q; if (img) { ICA.img = img; icaAdj(); } }
  finally { ICA.busy = false; $('#icaEnv').disabled = false; if (ICA.dlg.open && athlete().id === a.id) icaSigue(dice, voz, ok, aud); else icaEst(''); }
}
// entradas: Hoy, Entrenador › Hoy y el asistente
document.addEventListener('click', e => { if (e.target.closest?.('[data-ica]')) icaAbre(); });
