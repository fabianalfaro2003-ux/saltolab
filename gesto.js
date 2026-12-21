// ---------- Técnica con la cámara: tu gesto comparado con la figura de la lección ----------
// Todo pasa en el teléfono: el vídeo no se sube ni se guarda. MediaPipe encuentra las articulaciones en cada fotograma,
// se calculan los mismos ángulos que usa la figura (tronco, muslo, rodilla, brazo, codo; vista de lado) y se buscan,
// en orden, los fotogramas que más se parecen a cada postura clave de la figura.
// Depende de app.js (POSE_V, esc, $, sonido, athlete), guia.js (EJ_ANIM, EJ_ANIM_DE, ejFrames, ejPiezas, ejCaja, ejAnim, EJ_SUELO, EJ_ESC)
// y deporte.js (depLecDe, depT, depCamGuarda, depCamMejor, depInsignias).
const GESTO = { lm: null, carga: null, ts: 0, dlg: null, sp: '', id: '' };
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
// ---------- ventana ----------
function gcAbre(sp, id) {
  const l = depLecDe(sp, id), A = l?.fig && EJ_ANIM[l.fig]; if (!A) return;
  Object.assign(GESTO, { sp, id });
  if (!GESTO.dlg) {
    GESTO.dlg = document.createElement('dialog'); GESTO.dlg.id = 'gcDlg'; GESTO.dlg.className = 'gcDlg'; GESTO.dlg.setAttribute('aria-labelledby', 'gcTit');
    document.body.append(GESTO.dlg);
    GESTO.dlg.addEventListener('close', () => { GESTO.parar = true; });
  }
  gcInicio(); if (!GESTO.dlg.open) GESTO.dlg.showModal(); if (typeof rcMira === 'function') rcMira();
}
function gcCab(l) {
  return `<div class="gcCab"><h3 id="gcTit"><svg class="ic" aria-hidden="true"><use href="#i-camara"/></svg><span>${esc(depT('Compárate con la figura'))}</span></h3>`
    + `<button class="gcX" id="gcCerrar" aria-label="${esc(gestoT('Cerrar'))}"><svg class="ic" aria-hidden="true"><use href="#i-no"/></svg></button></div><p class="gcLec">${esc(l.n)}</p>`;
}
function gcInicio() {
  const l = depLecDe(GESTO.sp, GESTO.id), a = athlete(), mej = a ? depCamMejor(a.id, GESTO.sp, GESTO.id) : 0;
  GESTO.dlg.innerHTML = gcCab(l) + ejAnim('dep:' + l.fig, 'gcFig')
    + `<ol class="gcTips"><li>${esc(depT('Graba de lado, con todo el cuerpo dentro de la imagen y buena luz.'))}</li>`
    + `<li>${esc(depT('Haz el gesto una vez, completo, en 3 a 10 segundos de vídeo.'))}</li>`
    + `<li>${esc(depT('Deja el teléfono quieto, apoyado a la altura de tu cadera, a unos 3 o 4 metros.'))}</li></ol>`
    + (mej > 0 ? `<p class="mut">${esc(depT('Tu mejor resultado en este gesto:'))} <b>${mej}</b><b>%</b></p>` : '')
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
  const l = depLecDe(GESTO.sp, GESTO.id), A = EJ_ANIM[l.fig];
  GESTO.parar = false;
  GESTO.dlg.innerHTML = gcCab(l) + `<div class="gcProg"><p id="gcEst">${esc(depT('Preparando el detector…'))}</p><div class="depBarra"><i id="gcBar" style="width:0%"></i></div></div>`;
  gcEnlaza();
  const url = URL.createObjectURL(file), v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  try {
    const [lm] = await Promise.all([gcModelo(), gcEspera(v, 'loadedmetadata')]);
    const dur = Math.min(v.duration || 0, 15), paso = .1, w = v.videoWidth, h = v.videoHeight;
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
    const F = ejFrames(A), Fk = F.map(gcFig), E = gcMejor(Fk, Ls, w, h);
    if (!E || E.some(x => !x.r)) return gcFallo(depT('No pude comparar tu gesto con la figura. Prueba con otro vídeo, grabado de lado.'), url);
    const d = E.reduce((s, x) => s + x.r.d, 0) / E.length, pct = gcPct(d), tips = gcConsejos(E);
    // el paso con más diferencia: se enseña tu fotograma junto a la figura
    const peor = E.reduce((b, x, i) => x.r.d > E[b].r.d ? i : b, 0);
    v.currentTime = T0[E[peor].j]; await gcEspera(v, 'seeked');
    const cv = document.createElement('canvas'), es = Math.min(1, 480 / Math.max(w, h)); cv.width = Math.round(w * es); cv.height = Math.round(h * es);
    const cx = cv.getContext('2d'); cx.drawImage(v, 0, 0, cv.width, cv.height);
    GESTO.ts = Math.max(GESTO.ts + 1, performance.now());
    const L = lm.detectForVideo(v, GESTO.ts)?.landmarks?.[0]; if (L) gcEsqueleto(cx, L, cv.width, cv.height);
    URL.revokeObjectURL(url);
    const a = athlete(), antes = a ? depCamMejor(a.id, GESTO.sp, GESTO.id) || null : null;
    if (a) depCamGuarda(a.id, GESTO.sp + ':' + GESTO.id, pct);
    gcResultado(l, A, F, pct, tips, peor, cv, antes);
  } catch (e) {
    console.warn('gesto', e);
    gcFallo(depT('No pude abrir el vídeo o cargar el detector. Revisa tu conexión la primera vez y prueba con un vídeo más corto.'), url);
  }
}
function gcFallo(txt, url) {
  if (url) URL.revokeObjectURL(url);
  const l = depLecDe(GESTO.sp, GESTO.id);
  GESTO.dlg.innerHTML = gcCab(l) + `<p class="depOjo">${esc(txt)}</p><div class="vBtns"><button class="mark set" id="gcOtra">${esc(depT('Probar otra vez'))}</button></div>`;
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
function gcResultado(l, A, F, pct, tips, peor, cv, antes) {
  const fr = pct >= 80 ? 'Muy parecido a la figura.' : pct >= 60 ? 'Bastante parecido a la figura.' : pct >= 40 ? 'Hay diferencias claras con la figura.' : 'Muy distinto a la figura: repasa los pasos de la lección.';
  const nuevo = antes == null || pct > antes;
  GESTO.dlg.innerHTML = gcCab(l)
    + `<div class="gcRes"><b class="gcPct"><span>${pct}</span><small>%</small></b><p>${esc(depT(fr))}</p></div>`
    + (tips.length ? `<p class="ejGt">${esc(depT('Para parecerte más'))}</p><ul class="ejOk gcCons">${tips.map(t => `<li>${esc(depT(t))}</li>`).join('')}</ul>` : `<p class="mut">${esc(depT('Tus ángulos se parecen a los de la figura en todos los pasos.'))}</p>`)
    + `<p class="ejGt">${esc(depT('Donde más te alejas: paso {}').replace('{}', peor + 1))}</p><div class="gcComp"><figure><div class="gcCv"></div><figcaption>${esc(depT('Tú'))}</figcaption></figure>`
    + `<figure>${gcFigPaso(A, F, peor)}<figcaption>${esc(depT('La figura'))}</figcaption></figure></div>`
    + (athlete() ? `<p class="mut">${esc(nuevo ? depT('Guardado. Es tu mejor resultado en este gesto.') : depT('Guardado. Tu mejor resultado en este gesto:'))}${nuevo ? '' : ` <b>${antes}</b><b>%</b>`}</p>` : '')
    + `<p class="mut gcNota">${esc(depT('Es una guía orientativa: compara ángulos de tu cuerpo con los de la figura. Para la nota de 1 a 5, piensa también en si te sale en partido o en competición.'))}</p>`
    + `<div class="vBtns"><button class="mark set" id="gcOtra">${esc(depT('Probar otra vez'))}</button><button id="gcFin">${esc(gestoT('Cerrar'))}</button></div>`;
  GESTO.dlg.querySelector('.gcCv').append(cv);
  gcEnlaza(); $('#gcOtra').onclick = gcInicio; $('#gcFin').onclick = () => GESTO.dlg.close();
  if (typeof sonido === 'function') sonido(pct >= 80 ? 'logro' : 'listo');
  if (typeof depDibuja === 'function') depDibuja();
}
