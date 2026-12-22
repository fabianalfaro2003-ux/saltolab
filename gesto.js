// ---------- Técnica con la cámara: tu gesto comparado con la figura de la lección ----------
// Todo pasa en el teléfono: el vídeo no se sube ni se guarda. MediaPipe encuentra las articulaciones en cada fotograma,
// se calculan los mismos ángulos que usa la figura (tronco, muslo, rodilla, brazo, codo; vista de lado) y se buscan,
// en orden, los fotogramas que más se parecen a cada postura clave de la figura.
// Depende de app.js (POSE_V, esc, $, sonido, athlete), guia.js (EJ_ANIM, EJ_ANIM_DE, ejFrames, ejPiezas, ejCaja, ejAnim, EJ_SUELO, EJ_ESC)
// y deporte.js (depLecDe, depT, depCamGuarda, depCamMejor, depInsignias).
// En Gimnasio (gcAbreGym) se graba una serie entera: se cuentan las repeticiones, cada una se compara con la figura del ejercicio
// y se miden la bajada, la profundidad de la sentadilla, la barra pegada a las piernas y la línea del cuerpo cuando el ejercicio lo pide.
const GESTO = { lm: null, carga: null, ts: 0, dlg: null, sp: '', id: '', src: null };
const GC_PESO = { tr: 1.5, t: 1, k: 1, u: 1, e: .5 };
const gestoT = s => typeof T === 'function' ? T(s) : s;
function gcModelo() {
  if (GESTO.lm) return Promise.resolve(GESTO.lm);
  return GESTO.carga ??= (async () => {
    const { FilesetResolver, PoseLandmarker } = await import(POSE_V + '/vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(POSE_V + '/wasm');
    const mk = delegate => PoseLandmarker.createFromOptions(files, { runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
      baseOptions: { delegate, modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task' } });
    return GESTO.lm = await mk('GPU').catch(() => mk('CPU'));
  })().finally(() => { GESTO.carga = null; });
}
// ---------- ángulos (mismas convenciones que guia.js; x hacia delante, y hacia abajo) ----------
const gcG = r => r * 180 / Math.PI;
const gcN = g => { g = ((g + 180) % 360 + 360) % 360 - 180; return g === -180 ? 180 : g; };
const gcAbajo = (A, B) => gcG(Math.atan2(B[0] - A[0], B[1] - A[1]));      // de la vertical hacia abajo, + hacia delante
const gcArriba = (A, B) => gcG(Math.atan2(B[0] - A[0], A[1] - B[1]));     // de la vertical hacia arriba, + hacia delante
function gcLado(P, K, A, S, E, W) {
  const o = {};
  if (P && K) o.t = gcAbajo(P, K);
  if (P && K && A) o.k = gcN(o.t - gcAbajo(K, A));
  if (S && E) o.u = gcAbajo(S, E);
  if (S && E && W) o.e = gcN(gcAbajo(E, W) - o.u);
  return o;
}
// la figura: articulaciones de ejPose
function gcFig(J) {
  return { tr: gcArriba(J.P, J.S), a: gcLado(J.P, J.K1, J.A1, J.S, J.E1, J.W1), b: gcLado(J.P, J.K2, J.A2, J.S, J.E2, J.W2) };
}
// tu vídeo: puntos de MediaPipe (0..1) pasados a píxeles; sg = -1 da la vuelta (si miras hacia la izquierda).
// Se prueban los dos sentidos para todo el vídeo y se queda el que mejor encaja con la figura.
function gcVid(L, w, h, sg = 1) {
  const p = i => L[i] && (L[i].visibility ?? 1) >= .5 ? [L[i].x * w * sg, L[i].y * h] : null, m = (a, b) => a && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a || b;
  const H = m(p(11), p(12)), C = m(p(23), p(24)); if (!H || !C) return null;
  return { tr: gcArriba(C, H), a: gcLado(p(23), p(25), p(27), p(11), p(13), p(15)), b: gcLado(p(24), p(26), p(28), p(12), p(14), p(16)) };
}
// diferencia entre una postura de la figura y un fotograma (se prueban las dos formas de emparejar los lados)
function gcDif(F, V) {
  let mejor = null;
  for (const [x, y] of [['a', 'b'], ['b', 'a']]) {
    let s = 0, p = 0; const D = {};
    const suma = (k, f, v) => { if (f == null || v == null) return; const d = gcN(v - f), w = GC_PESO[k]; s += Math.abs(d) * w; p += w; (D[k] ??= []).push(d); };
    suma('tr', F.tr, V.tr);
    for (const k of ['t', 'k', 'u', 'e']) { suma(k, F.a[k], V[x][k]); suma(k, F.b[k], V[y][k]); }
    if (p >= 3 && (!mejor || s / p < mejor.d)) mejor = { d: s / p, D };
  }
  return mejor;
}
// empareja en orden cada postura clave con un fotograma (programación dinámica)
function gcEmpareja(Fk, Vs) {
  const n = Fk.length, m = Vs.length; if (!m) return null;
  const C = Fk.map(F => Vs.map(V => V ? gcDif(F, V) : null)), INF = 1e9, estricto = m >= n;
  const cost = (i, j) => C[i][j] ? C[i][j].d : 90;
  let prev = Vs.map((_, j) => cost(0, j)), de = [Vs.map(() => -1)];
  for (let i = 1; i < n; i++) {
    const cur = Array(m).fill(INF), fr = Array(m).fill(-1); let bm = INF, bj = -1;
    for (let j = 0; j < m; j++) {
      if (!estricto && prev[j] < bm) { bm = prev[j]; bj = j; }
      if (bj >= 0) { cur[j] = bm + cost(i, j); fr[j] = bj; }
      if (estricto && prev[j] < bm) { bm = prev[j]; bj = j; }
    }
    prev = cur; de.push(fr);
  }
  let j = prev.indexOf(Math.min(...prev)); const sel = [];
  for (let i = n - 1; i >= 0; i--) { sel[i] = j; j = de[i][j]; }
  return sel.map((j, i) => ({ j, r: C[i][j] }));
}
function gcMejor(Fk, Ls, w, h) {
  const coste = E => E ? E.reduce((s, x) => s + (x.r ? x.r.d : 90), 0) : Infinity;
  const [a, b] = [1, -1].map(sg => gcEmpareja(Fk, Ls.map(L => L ? gcVid(L, w, h, sg) : null)));
  return coste(a) <= coste(b) ? a : b;
}
const gcPct = d => Math.max(0, Math.min(100, Math.round(100 - d * 100 / 45)));
// el consejo más útil: el ángulo que más se aleja de la figura, con el signo de la diferencia
function gcConsejos(E) {
  const S = {};
  E.forEach(({ r }) => r && Object.entries(r.D).forEach(([k, L]) => L.forEach(d => (S[k] ??= []).push(d))));
  const tx = {
    k: ['Dobla más las rodillas.', 'Dobla un poco menos las rodillas.'],
    tr: ['Inclina más el tronco hacia delante.', 'Endereza un poco el tronco.'],
    t: ['Lleva más la pierna hacia delante.', 'Lleva más la pierna hacia atrás.'],
    u: ['Sube más los brazos.', 'Baja un poco los brazos.'],
    e: ['Dobla más los codos.', 'Estira más los codos.'] };
  return Object.entries(S).map(([k, L]) => { const md = L.reduce((a, b) => a + b, 0) / L.length; return { k, md, w: Math.abs(md) * GC_PESO[k] }; })
    .filter(x => Math.abs(x.md) >= 12).sort((a, b) => b.w - a.w).slice(0, 2).map(x => tx[x.k][x.md < 0 ? 0 : 1]);
}
// ---------- de dónde sale la figura: una lección de «Tu deporte» o un ejercicio de Gimnasio ----------
function gcSrcDep(sp, id) {
  const l = depLecDe(sp, id), A = l?.fig && EJ_ANIM[l.fig]; if (!A) return null;
  return { modo: 'gesto', dlg: 'gcDlg', n: l.n, A, fig: 'dep:' + l.fig, max: 15,
    tips: ['Graba de lado, con todo el cuerpo dentro de la imagen y buena luz.', 'Haz el gesto una vez, completo, en 3 a 10 segundos de vídeo.', 'Deja el teléfono quieto, apoyado a la altura de tu cadera, a unos 3 o 4 metros.'],
    mejor: aid => depCamMejor(aid, sp, id), guarda: (aid, pct) => depCamGuarda(aid, sp + ':' + id, pct), tras: () => typeof depDibuja === 'function' && depDibuja() };
}
function gcAbre(sp, id) { const s = gcSrcDep(sp, id); if (!s) return; Object.assign(GESTO, { sp, id }); gcVentana(s); }
function gcVentana(src) {
  GESTO.src = src;
  if (!GESTO.dlg) {
    GESTO.dlg = document.createElement('dialog'); GESTO.dlg.className = 'gcDlg'; GESTO.dlg.setAttribute('aria-labelledby', 'gcTit');
    document.body.append(GESTO.dlg);
    GESTO.dlg.addEventListener('close', () => { GESTO.parar = true; });
  }
  GESTO.dlg.id = src.dlg;   // cada ventana tiene su recorrido (recorrido.js, RC_DLG)
  gcInicio(); if (!GESTO.dlg.open) GESTO.dlg.showModal(); if (typeof rcMira === 'function') rcMira();
}
function gcCab() {
  const g = GESTO.src.modo === 'serie';
  return `<div class="gcCab"><h3 id="gcTit"><svg class="ic" aria-hidden="true"><use href="#i-camara"/></svg><span>${esc(depT(g ? 'Revisa tu técnica' : 'Compárate con la figura'))}</span></h3>`
    + `<button class="gcX" id="gcCerrar" aria-label="${esc(gestoT('Cerrar'))}"><svg class="ic" aria-hidden="true"><use href="#i-no"/></svg></button></div><p class="gcLec">${esc(GESTO.src.n)}</p>`;
}
function gcInicio() {
  const S = GESTO.src, a = athlete(), mej = a ? S.mejor(a.id) : 0, g = S.modo === 'serie';
  GESTO.dlg.innerHTML = gcCab() + ejAnim(S.fig, 'gcFig')
    + `<ol class="gcTips">${S.tips.map(t => `<li>${esc(depT(t))}</li>`).join('')}</ol>`
    + (S.aviso ? `<p class="depOjo">${esc(depT(S.aviso))}</p>` : '')
    + (mej > 0 ? `<p class="mut">${esc(depT(g ? 'Tu mejor resultado en este ejercicio:' : 'Tu mejor resultado en este gesto:'))} <b>${mej}</b><b>%</b></p>` : '')
    + `<div class="vBtns"><button class="mark set" id="gcGrabB"><svg class="ic" aria-hidden="true"><use href="#i-grabar"/></svg><span>${esc(depT('Grabar vídeo'))}</span></button>`
    + `<button class="mark" id="gcEligeB"><svg class="ic" aria-hidden="true"><use href="#i-subir"/></svg><span>${esc(depT('Elegir un vídeo'))}</span></button>`
    + `<input type="file" accept="video/*" capture="environment" id="gcGrab" style="display:none"><input type="file" accept="video/*" id="gcElige" style="display:none"></div>`
    + `<p class="mut gcNota">${esc(depT('Tu vídeo no sale del teléfono: se analiza aquí y no se guarda. Es una guía orientativa: la cámara ve en 2D, así que los giros y los gestos de frente se miden peor.'))}</p>`;
  gcEnlaza();
  $('#gcGrabB').onclick = () => $('#gcGrab').click(); $('#gcEligeB').onclick = () => $('#gcElige').click();
  ['#gcGrab', '#gcElige'].forEach(s => { $(s).onchange = e => { const f = e.target.files?.[0]; if (f) gcAnaliza(f); }; });
}
function gcEnlaza() { $('#gcCerrar').onclick = () => GESTO.dlg.close(); }
const gcEspera = (v, ev) => new Promise((ok, mal) => { const f = () => { v.removeEventListener(ev, f); v.removeEventListener('error', e); ok(); }, e = () => { v.removeEventListener(ev, f); mal(new Error('video')); }; v.addEventListener(ev, f); v.addEventListener('error', e); });
async function gcAnaliza(file) {
  const S = GESTO.src, A = S.A, serie = S.modo === 'serie';
  GESTO.parar = false;
  GESTO.dlg.innerHTML = gcCab() + `<div class="gcProg"><p id="gcEst">${esc(depT('Preparando el detector…'))}</p><div class="depBarra"><i id="gcBar" style="width:0%"></i></div></div>`;
  gcEnlaza();
  const url = URL.createObjectURL(file), v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  try {
    const [lm] = await Promise.all([gcModelo(), gcEspera(v, 'loadedmetadata')]);
    const dur = Math.min(v.duration || 0, S.max), paso = .1, w = v.videoWidth, h = v.videoHeight;
    if (!dur || !w) throw new Error('video');
    const Ls = [], T0 = [];
    $('#gcEst').textContent = depT('Buscando tus articulaciones…');
    for (let t = 0; t <= dur; t += paso) {
      if (GESTO.parar) return URL.revokeObjectURL(url);
      v.currentTime = t; await gcEspera(v, 'seeked');
      GESTO.ts = Math.max(GESTO.ts + 1, performance.now());
      const r = lm.detectForVideo(v, GESTO.ts), L = r?.landmarks?.[0];
      Ls.push(L || null); T0.push(t);
      const b = $('#gcBar'); if (b) b.style.width = Math.round(t / dur * 100) + '%';
    }
    const vistos = Ls.filter(L => L && gcVid(L, w, h)).length;
    if (vistos < Math.max(4, Ls.length * .3)) return gcFallo(depT('No te encontré bien en el vídeo. Graba de lado, con todo el cuerpo dentro de la imagen y buena luz.'), url);
    const F = ejFrames(A), Fk = F.map(gcFig);
    let R, tFrame, peorK;
    if (serie) {
      R = gcSerie(S.k, F, Ls, T0, w, h); if (!R) return gcFallo(depT('No pude comparar tu movimiento con la figura. Prueba con otro vídeo, grabado de lado y con todo el cuerpo a la vista.'), url);
      tFrame = T0[R.ver.j]; peorK = R.ver.k;
    } else {
      const E = gcMejor(Fk, Ls, w, h);
      if (!E || E.some(x => !x.r)) return gcFallo(depT('No pude comparar tu gesto con la figura. Prueba con otro vídeo, grabado de lado.'), url);
      const d = E.reduce((s, x) => s + x.r.d, 0) / E.length;
      peorK = E.reduce((b, x, i) => x.r.d > E[b].r.d ? i : b, 0);   // el paso con más diferencia: se enseña tu fotograma junto a la figura
      R = { pct: gcPct(d), tips: gcConsejos(E) }; tFrame = T0[E[peorK].j];
    }
    v.currentTime = tFrame; await gcEspera(v, 'seeked');
    const cv = document.createElement('canvas'), es = Math.min(1, 480 / Math.max(w, h)); cv.width = Math.round(w * es); cv.height = Math.round(h * es);
    const cx = cv.getContext('2d'); cx.drawImage(v, 0, 0, cv.width, cv.height);
    GESTO.ts = Math.max(GESTO.ts + 1, performance.now());
    const L = lm.detectForVideo(v, GESTO.ts)?.landmarks?.[0]; if (L) gcEsqueleto(cx, L, cv.width, cv.height);
    URL.revokeObjectURL(url);
    const a = athlete(), antes = a ? S.mejor(a.id) || null : null;
    if (a) S.guarda(a.id, R.pct, R);
    gcResultado(A, F, R, peorK, cv, antes);
  } catch (e) {
    console.warn('gesto', e);
    gcFallo(depT('No pude abrir el vídeo o cargar el detector. Revisa tu conexión la primera vez y prueba con un vídeo más corto.'), url);
  }
}
function gcFallo(txt, url) {
  if (url) URL.revokeObjectURL(url);
  GESTO.dlg.innerHTML = gcCab() + `<p class="depOjo">${esc(txt)}</p><div class="vBtns"><button class="mark set" id="gcOtra">${esc(depT('Probar otra vez'))}</button></div>`;
  gcEnlaza(); $('#gcOtra').onclick = gcInicio;
}
function gcEsqueleto(cx, L, w, h) {
  const P = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]];
  cx.lineWidth = Math.max(2, w / 160); cx.strokeStyle = '#2ee6a6'; cx.lineCap = 'round';
  P.forEach(([a, b]) => { if ((L[a].visibility ?? 1) < .5 || (L[b].visibility ?? 1) < .5) return; cx.beginPath(); cx.moveTo(L[a].x * w, L[a].y * h); cx.lineTo(L[b].x * w, L[b].y * h); cx.stroke(); });
}
// una postura de la figura, quieta
function gcFigPaso(A, F, i) {
  const V = F.map(J => ejPiezas(J, A.pr)), B = ejCaja(V, A), v = V[i];
  return `<svg viewBox="${B.x} ${B.y} ${B.w} ${B.h}" aria-hidden="true">${EJ_ESC[A.esc] || ''}<path d="M${B.x + 4} ${EJ_SUELO}H${B.x + B.w - 4}" class="eaS"/>`
    + `<g class="eaF"><path class="eaM f" d="${v.p2}"/><path class="eaM f" d="${v.b2}"/><path class="eaM" d="${v.tr}"/><path class="eaM" d="${v.p1}"/><path class="eaM" d="${v.b1}"/><circle class="eaH" r="7" cx="${v.hx}" cy="${v.hy}"/></g></svg>`;
}
function gcResultado(A, F, R, peor, cv, antes) {
  const S = GESTO.src, g = S.modo === 'serie', pct = R.pct, tips = R.tips;
  const fr = pct >= 80 ? 'Muy parecido a la figura.' : pct >= 60 ? 'Bastante parecido a la figura.' : pct >= 40 ? 'Hay diferencias claras con la figura.' : g ? 'Muy distinto a la figura: repasa cómo se hace el ejercicio.' : 'Muy distinto a la figura: repasa los pasos de la lección.';
  const nuevo = antes == null || pct > antes, un = g ? 'ejercicio' : 'gesto';
  const dec = x => typeof fx === 'function' ? fx(x, 1) : x.toFixed(1);
  GESTO.dlg.innerHTML = gcCab()
    + `<div class="gcRes"><b class="gcPct"><span>${pct}</span><small>%</small></b><p>${esc(depT(fr))}</p></div>`
    + (g ? (R.n ? `<div class="entDatos gcDatos"><span><small>${esc(depT('Repeticiones que vi'))}</small><b>${R.n}</b></span><span><small>${esc(depT('Cada repetición'))}</small><b>${dec(R.dur)} s</b></span>`
        + (R.baj != null ? `<span><small>${esc(depT('Bajada'))}</small><b>${dec(R.baj)} s</b></span>` : '') + `</div>`
        + `<p class="ejGt">${esc(depT('Repetición a repetición'))}</p><div class="gcReps" role="list">${R.reps.map((x, i) => `<span role="listitem" class="${i === R.peor ? 'peor' : ''}" style="--v:${x.pct}"><b>${x.pct}</b><i></i><small>${i + 1}</small></span>`).join('')}</div>`
      : `<p class="mut">${esc(depT('No vi repeticiones completas, así que comparé todo tu movimiento con la figura. Para contar repeticiones, graba la serie entera y vuelve a la posición de partida al terminar cada una.'))}</p>`) : '')
    + (tips.length ? `<p class="ejGt">${esc(depT(g ? 'Qué corregir' : 'Para parecerte más'))}</p><ul class="ejOk gcCons">${tips.map(t => `<li>${esc(depT(t))}</li>`).join('')}</ul>` : `<p class="mut">${esc(depT(g ? 'Tus ángulos se parecen a los de la figura en todas las repeticiones.' : 'Tus ángulos se parecen a los de la figura en todos los pasos.'))}</p>`)
    + `<p class="ejGt">${esc(g && R.n ? depT('Donde más te alejas: repetición {}').replace('{}', R.peor + 1) : depT('Donde más te alejas: paso {}').replace('{}', peor + 1))}</p><div class="gcComp"><figure><div class="gcCv"></div><figcaption>${esc(depT('Tú'))}</figcaption></figure>`
    + `<figure>${gcFigPaso(A, F, peor)}<figcaption>${esc(depT('La figura'))}</figcaption></figure></div>`
    + (athlete() ? `<p class="mut">${esc(nuevo ? depT(`Guardado. Es tu mejor resultado en este ${un}.`) : depT(`Guardado. Tu mejor resultado en este ${un}:`))}${nuevo ? '' : ` <b>${antes}</b><b>%</b>`}</p>` : '')
    + `<p class="mut gcNota">${esc(depT(g ? 'Es una guía orientativa: compara los ángulos de tu cuerpo, vistos de lado, con los de la figura. No ve si la espalda se redondea ni si las rodillas se van hacia dentro: para eso, que te mire un entrenador.' : 'Es una guía orientativa: compara ángulos de tu cuerpo con los de la figura. Para la nota de 1 a 5, piensa también en si te sale en partido o en competición.'))}</p>`
    + `<div class="vBtns"><button class="mark set" id="gcOtra">${esc(depT('Probar otra vez'))}</button><button id="gcFin">${esc(gestoT('Cerrar'))}</button></div>`;
  GESTO.dlg.querySelector('.gcCv').append(cv);
  gcEnlaza(); $('#gcOtra').onclick = gcInicio; $('#gcFin').onclick = () => GESTO.dlg.close();
  if (typeof sonido === 'function') sonido(pct >= 80 ? 'logro' : 'listo');
  S.tras?.();
}

// ---------- Gimnasio: una serie entera, repetición a repetición ----------
// Por figura: sq sentadillas (profundidad), bis bisagras (rodillas), barra (pesas pegadas a las piernas),
// linea (cuerpo recto de hombros a tobillos), bajo: índice de la postura de abajo, para medir cuánto dura la bajada.
const GC_GYM = {
  sq: ['sentadilla', 'goblet', 'trasera', 'frontal'], bis: ['bisagra', 'bisagraB', 'pmUna'], barra: ['bisagra', 'bisagraB', 'pesoMuerto', 'remoB', 'pmUna'],
  linea: ['flexion', 'flexionPies', 'remoI'],
  bajo: { sentadilla: 1, goblet: 1, trasera: 1, frontal: 1, bulgara: 1, zancada: 1, bisagra: 1, bisagraB: 1, pmUna: 1, flexion: 1, flexionPies: 1, banca: 0, bancaDb: 0, inclinado: 0, fondos: 1, fondosB: 1, nordico: 1 },
  // quietos, de frente o con giros: la vista de lado no sirve para compararlos
  no: ['plancha', 'planchaL', 'granjero', 'pallof', 'deadbug', 'birddog', 'copenhagen', 'talones'] };
const gcGymFig = ex => { const k = typeof EJ_ANIM_DE === 'object' && EJ_ANIM_DE[ex], A = k && EJ_ANIM[k]; return A && A.k.length >= 2 && !GC_GYM.no.includes(k) ? k : null; };
// puntos de la figura y del vídeo con los mismos nombres (media de los dos lados cuando se ven)
const gcMed = (...P) => { const Q = P.filter(Boolean); return Q.length ? [Q.reduce((s, p) => s + p[0], 0) / Q.length, Q.reduce((s, p) => s + p[1], 0) / Q.length] : null; };
const gcPtsFig = J => ({ S: J.S, P: J.P, K: gcMed(J.K1, J.K2), A: gcMed(J.A1, J.A2), W: gcMed(J.W1, J.W2) });
function gcPtsVid(L, w, h, sg) {
  const p = i => L[i] && (L[i].visibility ?? 1) >= .5 ? [L[i].x * w * sg, L[i].y * h] : null;
  return { S: gcMed(p(11), p(12)), P: gcMed(p(23), p(24)), K: gcMed(p(25), p(26)), A: gcMed(p(27), p(28)), W: gcMed(p(15), p(16)) };
}
const gcDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// pesas por delante de los tobillos, en largos de pierna (cadera–tobillo)
const gcBarra = Q => Q.W && Q.A && Q.P ? (Q.W[0] - Q.A[0]) / (gcDist(Q.P, Q.A) || 1) : null;
// cadera por debajo (+) o por encima (−) de la recta hombro–tobillo, en largos de cuerpo
const gcLinea = Q => { if (!Q.S || !Q.A || !Q.P) return null; const dx = Q.A[0] - Q.S[0]; if (Math.abs(dx) < 1e-6) return null;
  return (Q.P[1] - (Q.S[1] + (Q.P[0] - Q.S[0]) / dx * (Q.A[1] - Q.S[1]))) / (gcDist(Q.S, Q.A) || 1); };
const gcPromLados = (V, k) => { const L = [V?.a?.[k], V?.b?.[k]].filter(x => x != null); return L.length ? L.reduce((s, x) => s + x, 0) / L.length : null; };
const gcMedia = L => { const Q = L.filter(x => x != null && isFinite(x)); return Q.length ? Q.reduce((s, x) => s + x, 0) / Q.length : null; };
// separa las repeticiones: s = 0 en la postura de descanso, 1 en la del otro extremo; una repetición sale del descanso, llega al otro extremo y vuelve
function gcCortaReps(Fk, Vs) {
  let g = 1, dm = -1;
  for (let i = 1; i < Fk.length; i++) { const d = gcDif(Fk[0], Fk[i])?.d ?? 0; if (d > dm) { dm = d; g = i; } }
  let s = Vs.map(V => { const a = V && gcDif(Fk[0], V), b = V && gcDif(Fk[g], V); return a && b ? a.d / (a.d + b.d + 1e-6) : null; });
  // huecos: el valor más cercano; luego media de 3
  const idx = s.map((x, i) => x == null ? -1 : i).filter(i => i >= 0); if (idx.length < 4) return null;
  s = s.map((x, i) => x != null ? x : s[idx.reduce((b, j) => Math.abs(j - i) < Math.abs(b - i) ? j : b, idx[0])]);
  s = s.map((x, i) => (s[Math.max(0, i - 1)] + x + s[Math.min(s.length - 1, i + 1)]) / 3);
  // descanso: la postura en la que empieza el vídeo
  const ini = s.slice(0, Math.max(3, Math.round(s.length * .1))).sort((a, b) => a - b), med = ini[ini.length >> 1], rest = med > .5 ? g : 0;
  if (rest) s = s.map(x => 1 - x);
  // umbrales según el recorrido que se ve (una sentadilla corta también cuenta como repetición)
  const ord = [...s].sort((a, b) => a - b), p5 = ord[Math.floor(ord.length * .05)], p95 = ord[Math.floor(ord.length * .95)], amp = p95 - p5;
  if (amp < .2) return { reps: [], rest, g, s };
  const lo = p5 + amp * .35, hi = p5 + amp * .65, reps = []; let enRep = false, i0 = null, ip = 0;
  s.forEach((x, i) => {
    if (!enRep) { if (x < lo) i0 = i; else if (x > hi && i0 != null) { enRep = true; ip = i; } }
    else { if (x > s[ip]) ip = i; if (x < lo) { reps.push({ i0, ip, i1: i }); enRep = false; i0 = i; } }
  });
  // figuras de varias posturas (saltos): si el gesto pasa dos veces cerca del otro extremo (agacharse y caer), se juntan esas puntas en una repetición
  if (!rest && Fk.length > 2) {
    const sf = [...Fk, Fk[0]].map(F => { const a = gcDif(Fk[0], F)?.d ?? 0, b = gcDif(Fk[g], F)?.d ?? 0; return a / (a + b + 1e-6); });
    let pp = 0, ar = false; sf.forEach(x => { if (!ar && x > .65) { ar = true; pp++; } else if (ar && x < .25) ar = false; });
    if (pp > 1) { const J = []; for (let i = 0; i + pp <= reps.length; i += pp) { const G = reps.slice(i, i + pp); J.push({ i0: G[0].i0, ip: G.reduce((b, r) => s[r.ip] > s[b] ? r.ip : b, G[0].ip), i1: G[pp - 1].i1 }); } reps.splice(0, reps.length, ...J); }
  }
  // cada repetición empieza y acaba en el punto más cercano al descanso entre su punta y la de al lado
  const minEn = (a, b) => { let m = a; for (let i = a; i <= b; i++) if (s[i] < s[m]) m = i; return m; };
  reps.forEach((r, n) => { r.i0 = minEn(n ? reps[n - 1].ip : 0, r.ip); r.i1 = minEn(r.ip, n < reps.length - 1 ? reps[n + 1].ip : s.length - 1); });
  // el movimiento empieza al dejar el descanso y acaba al volver (para medir tiempos sin contar la pausa)
  const tol = amp * .08;
  reps.forEach(r => { let a = r.ip; while (a > r.i0 && s[a - 1] > s[r.i0] + tol) a--; r.m0 = Math.max(r.i0, a - 1);
    let b = r.ip; while (b < r.i1 && s[b + 1] > s[r.i1] + tol) b++; r.m1 = Math.min(r.i1, b + 1); });
  return { reps, rest, g, s };
}
// análisis de la serie: devuelve % global, % por repetición, tiempos, consejos y el fotograma que se enseña
function gcSerie(k, F, Ls, T0, w, h) {
  const Fk = F.map(gcFig), P0 = F.map(gcPtsFig);
  const coste = E => E ? E.reduce((s, x) => s + (x.r ? x.r.d : 90), 0) : Infinity;
  const op = [1, -1].map(sg => { const Vs = Ls.map(L => L ? gcVid(L, w, h, sg) : null); return { sg, Vs, E: gcEmpareja(Fk, Vs) }; });
  const { sg, Vs } = coste(op[0].E) <= coste(op[1].E) ? op[0] : op[1];
  const Q = Ls.map(L => L ? gcPtsVid(L, w, h, sg) : null);
  const corte = gcCortaReps(Fk, Vs), R = [];
  (corte?.reps || []).slice(0, 30).forEach(({ i0, ip, i1, m0, m1 }) => {
    const E = gcEmpareja(Fk, Vs.slice(i0, i1 + 1)); if (!E || E.some(x => !x.r)) return;
    E.forEach(x => { x.j += i0; });
    R.push({ i0, ip, i1, m0, m1, E, pct: gcPct(E.reduce((s, x) => s + x.r.d, 0) / E.length) });
  });
  let todo = !R.length;
  if (todo) {   // sin repeticiones completas: todo el vídeo como un solo gesto
    const E = gcEmpareja(Fk, Vs); if (!E || E.some(x => !x.r)) return null;
    R.push({ i0: 0, ip: E[E.length - 1].j, i1: Vs.length - 1, m0: 0, m1: Vs.length - 1, E, pct: gcPct(E.reduce((s, x) => s + x.r.d, 0) / E.length) });
  }
  const pct = Math.round(R.reduce((s, r) => s + r.pct, 0) / R.length), peor = R.reduce((b, r, i) => r.pct < R[b].pct ? i : b, 0);
  const Ep = R[peor].E, kp = Ep.reduce((b, x, i) => x.r.d > Ep[b].r.d ? i : b, 0);
  // medidas propias del ejercicio, en la postura de abajo (o la más lejana del descanso)
  const b = GC_GYM.bajo[k] ?? corte?.g ?? F.length - 1, en = r => todo ? r.E[Math.min(b, r.E.length - 1)].j : r.ip;   // el punto de giro de cada repetición
  const esp = [], fuera = new Set();
  // un consejo propio cuenta si falla en al menos un tercio de las repeticiones; si no son todas, se dice en cuáles
  const cuales = L => { const n = L.filter(Boolean).length; return n && n >= Math.max(1, Math.ceil(L.length / 3)) ? (n === L.length || todo ? '' : ` (${n === 1 ? 'repetición' : 'repeticiones'} ${gcLista(L.map((x, i) => x ? i + 1 : 0).filter(Boolean))})`) : null; };
  const pon = (L, t, ...k) => { const c = cuales(L); if (c == null) return; esp.push({ t, c }); k.forEach(x => fuera.add(x)); };
  if (GC_GYM.sq.includes(k)) {   // profundidad: el muslo de la figura queda paralelo al suelo o un poco más abajo
    const f = gcPromLados(Fk[b], 't');
    if (f != null) pon(R.map(r => { const v = gcPromLados(Vs[en(r)], 't'); return v != null && f - v > 18; }), 'Baja más: busca los muslos paralelos al suelo, sin perder la espalda recta.', 't', 'k');
  }
  if (GC_GYM.bis.includes(k)) {
    const f = gcPromLados(Fk[b], 'k');
    if (f != null) pon(R.map(r => { const v = gcPromLados(Vs[en(r)], 'k'); return v != null && v - f > 25; }), 'Dobla menos las rodillas: lleva la cadera hacia atrás, no hacia abajo.', 'k');
  }
  if (GC_GYM.barra.includes(k)) {
    const f = gcBarra(P0[b]);
    if (f != null) pon(R.map(r => { const v = Q[en(r)] && gcBarra(Q[en(r)]); return v != null && v - f > .2; }), /remo/i.test(k) ? 'Tira de la barra hacia el ombligo, cerca del cuerpo.' : 'Lleva el peso pegado a las piernas durante toda la bajada y la subida.');
  }
  if (GC_GYM.linea.includes(k)) {
    const dr = R.map(r => gcMedia(r.E.map((x, i) => { const q = Q[x.j] && gcLinea(Q[x.j]), f = gcLinea(P0[i]); return q != null && f != null ? q - f : null; })));
    pon(dr.map(d => d != null && d > .05), 'La cadera se te cae: aprieta glúteos y abdomen para ir recto de hombros a tobillos.', 'tr');
    if (!fuera.has('tr')) pon(dr.map(d => d != null && d < -.05), 'Llevas la cadera alta: bájala hasta formar una línea recta de hombros a tobillos.', 'tr');
  }
  // tiempos: duración de cada repetición y de la bajada
  const dur = todo ? null : gcMedia(R.map(r => T0[r.m1] - T0[r.m0]));
  let baj = null;
  if (!todo && GC_GYM.bajo[k] != null && F.length === 2) {
    const rest = corte.rest, B = R.map(r => rest !== b ? T0[r.ip] - T0[r.m0] : T0[r.m1] - T0[r.ip]);
    baj = gcMedia(B);
    if (k === 'nordico') pon(B.map(x => x < 1.5), 'Baja más despacio: frena la caída todo lo que puedas, unos 3 segundos o más.');
    else pon(B.map(x => x < .8), 'Controla la bajada: de 1 a 2 segundos, sin dejarte caer.');
  }
  if (R.length >= 4) {
    const pri = (R[0].pct + R[1].pct) / 2, ult = (R[R.length - 1].pct + R[R.length - 2].pct) / 2;
    if (pri - ult >= 12) esp.push({ t: 'Tu técnica empeora en las últimas repeticiones: baja un poco el peso o haz menos repeticiones por serie.', c: '' });
  }
  const gen = gcConsejosK(R.flatMap(r => r.E)).filter(x => !fuera.has(x.k)).map(x => x.t);
  return { pct, n: todo ? 0 : R.length, reps: todo ? [] : R.map(r => ({ pct: r.pct })), peor, dur, baj,
    tips: [...esp.map(x => depT(x.t) + x.c), ...gen].slice(0, 3), ver: { j: Ep[kp].j, k: kp } };
}
const gcLista = L => L.join(', ');
// los consejos de siempre, con su ángulo (para no repetir lo que ya dice un consejo propio del ejercicio)
function gcConsejosK(E) {
  const t = gcConsejos(E), S = {};
  E.forEach(({ r }) => r && Object.entries(r.D).forEach(([k, L]) => L.forEach(d => (S[k] ??= []).push(d))));
  const tx = { k: ['Dobla más las rodillas.', 'Dobla un poco menos las rodillas.'], tr: ['Inclina más el tronco hacia delante.', 'Endereza un poco el tronco.'],
    t: ['Lleva más la pierna hacia delante.', 'Lleva más la pierna hacia atrás.'], u: ['Sube más los brazos.', 'Baja un poco los brazos.'], e: ['Dobla más los codos.', 'Estira más los codos.'] };
  return t.map(s => ({ t: s, k: Object.keys(tx).find(k => tx[k].includes(s)) }));
}
// lo guardado: por atleta y ejercicio, los 10 últimos {d, v, n}
const GC_GYM_KEY = 'saltolab_gymcam';
const gcGymCam = () => { try { return JSON.parse(localStorage.getItem(GC_GYM_KEY) || '{}'); } catch { return {}; } };
function gcGymGuarda(aid, ex, v, n) { const o = gcGymCam(), L = ((o[aid] ??= {})[ex] ??= []); L.push({ d: new Date().toISOString(), v: Math.round(v), n: n || 0 }); o[aid][ex] = L.slice(-10); try { localStorage.setItem(GC_GYM_KEY, JSON.stringify(o)); } catch {} }
const gcGymMejor = (aid, ex) => Math.max(0, ...(gcGymCam()[aid]?.[ex] || []).map(x => x.v));
const gcGymUlt = (aid, ex) => (gcGymCam()[aid]?.[ex] || []).at(-1) || null;
function gcSrcGym(ex) {
  const k = gcGymFig(ex); if (!k) return null;
  const a = athlete(), menor = a?.age && +a.age < 18;
  return { modo: 'serie', dlg: 'gcgDlg', n: ex, k, A: EJ_ANIM[k], fig: ex, max: 30,
    tips: ['Pon el teléfono de lado, quieto, a la altura de la cadera y a 3 o 4 metros, con todo el cuerpo y el peso dentro de la imagen.',
      'Graba una serie entera, de 3 a 10 repeticiones (hasta 30 segundos). Empieza y termina cada repetición en la posición de partida.',
      'Usa un peso con el que hagas bien todas las repeticiones. Si algo duele, para.'],
    aviso: menor ? 'Si tienes menos de 18 años, graba con poco peso o solo con la barra, y con un adulto que sepa de técnica cerca.' : '',
    mejor: aid => gcGymMejor(aid, ex), guarda: (aid, pct, R) => gcGymGuarda(aid, ex, pct, R?.n), tras: () => typeof entDibuja === 'function' && document.querySelector('.gymForm') && entDibuja() };
}
function gcAbreGym(ex) { const s = gcSrcGym(ex); if (s) gcVentana(s); }
// ---------- SOLO VISTA PREVIA (rama tecnica-gimnasio-demo, no publicar): #gcgdemo enseña un resultado con posturas simuladas ----------
if (location.hash === '#gcgdemo') addEventListener('load', () => setTimeout(() => (typeof modsCarga === 'function' ? modsCarga() : Promise.resolve()).then(gcDemo), 2500));
function gcDemo() {
  const ex = 'Sentadilla trasera', S = gcSrcGym(ex); gcVentana(S);
  const F = ejFrames(S.A), W = 360, H = 480, lerp = (A, B, t) => Object.fromEntries(Object.keys(A).filter(k => Array.isArray(A[k])).map(k => [k, [A[k][0] + (B[k][0] - A[k][0]) * t, A[k][1] + (B[k][1] - A[k][1]) * t]]));
  const m = { 11: 'S', 12: 'S', 23: 'P', 24: 'P', 25: 'K1', 26: 'K2', 27: 'A1', 28: 'A2', 13: 'E1', 14: 'E2', 15: 'W1', 16: 'W2', 31: 'T1', 32: 'T2', 0: 'H' };
  const lm = J => [...Array(33)].map((_, i) => m[i] ? { x: (J[m[i]][0] * 2.6 + 30) / W, y: (J[m[i]][1] * 2.6 + 110) / H, visibility: .9 } : { x: .5, y: .5, visibility: 0 });
  const Ls = [], T0 = []; let t = 0; const push = J => { Ls.push(lm(J)); T0.push(+t.toFixed(1)); t += .1; };
  const prof = [1, 1, .95, .75, .7, .65];
  prof.forEach((d, r) => { for (let x = 0; x < .6; x += .1) push(F[0]); const dn = r < 3 ? 1.5 : .6; for (let x = 0; x < dn; x += .1) push(lerp(F[0], F[1], d * x / dn)); for (let x = 0; x < 1; x += .1) push(lerp(F[0], F[1], d * (1 - x))); });
  for (let x = 0; x < .6; x += .1) push(F[0]);
  const R = gcSerie(S.k, F, Ls, T0, W, H), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d'); cx.fillStyle = '#1b2422'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#3a4744'; cx.fillRect(0, (EJ_SUELO * 2.6 + 110), W, H);
  gcEsqueleto(cx, Ls[R.ver.j], W, H);
  gcResultado(S.A, F, R, R.ver.k, cv, null);
}
