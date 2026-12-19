// ---------- Evaluación con fotos: postura, lado izquierdo frente al derecho y forma del cuerpo ----------
// Usa utilidades de app.js ($, esc, fx, db, athlete, perf, coach, selfId, uid, persist, refresh, pregunta, aviso, say, sonido, T,
// POSE_V, angle3, ectoHC) y de clase.js / guia.js para los ejercicios (clMedia, clDesc, ejGuiaHtml).
// Tres fotos guiadas (de frente, de lado y de espaldas). El detector de postura de MediaPipe (BlazePose) y su silueta corren
// EN EL TELÉFONO: las fotos no se suben a ningún servidor ni a la IA. Al terminar se borran, salvo que un adulto elija
// guardarlas en este teléfono (IndexedDB). Los menores de 18 nunca guardan fotos y solo ven la postura.
// Es una orientación (cribado), no un diagnóstico. Precisión esperada con el teléfono recto y quieto: ±2–3° en las
// inclinaciones, ±1–2 cm en las distancias, ±3–5 cm en la cintura y ±5 puntos en el % de grasa estimado.
// Privacidad: el resultado (solo números) queda en este teléfono (saltolab_cuerpo). Con «Compartir» va a db.tests
// (test 'postura') y lo ve su entrenador; nunca va a Comunidad. Las fotos nunca se comparten.

const CU = { v: 'inicio', i: 0, F: [null, null, null], res: null, msg: '', lm: null, s: null, face: 'environment', vivo: null,
  ok0: 0, cuenta: 0, tCuenta: null, mot: null, motT: 0, ult: null, dat: null, guardaFotos: localStorage.getItem('saltolab_cufotos') !== '0', ver: null, cmp: null };
const CU_KEY = 'saltolab_cuerpo', CU_FIG = 'saltolab_cuerpofig';
const CU_VIS = [
  { k: 'fr', n: 'De frente', c: 'Foto 1 de 3', ins: 'Ponte de frente a la cámara, con los pies separados al ancho de la cadera y los brazos un poco separados del cuerpo. Mira al frente.' },
  { k: 'la', n: 'De lado', c: 'Foto 2 de 3', ins: 'Gira un cuarto de vuelta a tu izquierda: tu lado derecho queda hacia la cámara. Brazos relajados a los lados y mirada al frente.' },
  { k: 'es', n: 'De espaldas', c: 'Foto 3 de 3', ins: 'Gira otro cuarto de vuelta: la espalda hacia la cámara. Pies al ancho de la cadera y brazos un poco separados del cuerpo.' }];
const cuIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const cuLocal = () => { try { const v = JSON.parse(localStorage.getItem(CU_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const cuLocalSet = L => localStorage.setItem(CU_KEY, JSON.stringify(L));
const cuYo = () => perf === 'atleta' || athlete()?.id === selfId();
const cuDe = id => [...cuLocal().filter(x => x.athlete === id).map(x => ({ ...x, priv: true })),
  ...db.tests.filter(x => x.athlete === id && x.test === 'postura' && x.m)].sort((a, b) => a.date < b.date ? 1 : -1);
const cuMenor = d => !(d.edad >= 18);

// ---------- medidas (funciones puras: se prueban sin cámara) ----------
// L: 33 puntos de BlazePose normalizados {x, y, v}; M: silueta {w, h, d: Uint8Array 0/1} o null; W, H: tamaño de la foto en px
const CU_DEG = 180 / Math.PI;
const cuElipse = (a, b) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));   // perímetro (Ramanujan)
function cuRuns(M, W, H, y) {   // tramos de silueta en una fila de la foto, en px de la foto
  const my = Math.round(y * M.h / H); if (my < 0 || my >= M.h) return [];
  const o = my * M.w, R = []; let a = -1;
  for (let x = 0; x <= M.w; x++) { const on = x < M.w && M.d[o + x]; if (on && a < 0) a = x; else if (!on && a >= 0) { R.push([a * W / M.w, x * W / M.w]); a = -1; } }
  return R;
}
function cuBordes(M, W, H, x0, x1) {   // fila más alta y más baja de la silueta entre x0 y x1 (px de la foto)
  const a = Math.max(0, Math.floor(x0 * M.w / W)), b = Math.min(M.w - 1, Math.ceil(x1 * M.w / W));
  let top = -1, bot = -1;
  for (let y = 0; y < M.h && top < 0; y++) for (let x = a; x <= b; x++) if (M.d[y * M.w + x]) { top = y; break; }
  for (let y = M.h - 1; y >= 0 && bot < 0; y--) for (let x = a; x <= b; x++) if (M.d[y * M.w + x]) { bot = y; break; }
  return top < 0 ? null : [top * H / M.h, (bot + 1) * H / M.h];
}
function cuVista(k, L, M, W, H) {
  const P = L.map(q => [q.x * W, q.y * H, q.v ?? q.visibility ?? 1]);
  const mid = (i, j) => [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2];
  const r = { k, W, H, err: [] };
  const lado = k === 'la';
  // lado más visible (de perfil la pierna de atrás queda tapada)
  const vis = ids => ids.reduce((s, i) => s + P[i][2], 0), cerca = vis([7, 11, 23, 25, 27]) >= vis([8, 12, 24, 26, 28]) ? 0 : 1;
  const ix = n => lado ? [7, 11, 23, 25, 27, 29, 31][n] + cerca : null;
  const clave = lado ? [0, ix(0), ix(1), ix(2), ix(3), ix(4)] : [0, 11, 12, 23, 24, 25, 26, 27, 28];
  if (clave.some(i => P[i][2] < 0.45)) r.err.push('No se ve bien todo el cuerpo: que aparezcan de la cabeza a los pies.');
  // estatura en px: de la coronilla (silueta) a la planta (silueta o talones)
  const xs = [0, 11, 12, 23, 24, 27, 28].map(i => P[i][0]), x0 = Math.min(...xs) - 0.06 * W, x1 = Math.max(...xs) + 0.06 * W;
  const bd = M ? cuBordes(M, W, H, x0, x1) : null;
  const pie = Math.max(P[29][1], P[30][1], P[27][1], P[28][1]);
  let top = bd ? bd[0] : P[0][1] - (pie - P[0][1]) * 0.081, bot = bd ? Math.max(bd[1], pie) : pie + (pie - P[0][1]) * 0.01;
  if (bd && bd[0] <= H * 0.005) r.err.push('La cabeza queda cortada arriba.');
  if (bot >= H * 0.995 || pie > H * 0.99) r.err.push('Los pies quedan cortados abajo.');
  r.top = top; r.bot = bot; r.hpx = bot - top;
  if (r.hpx < H * 0.45) r.err.push('Estás muy lejos: acércate hasta que el cuerpo ocupe casi toda la foto.');
  const f = y => (y - top) / r.hpx;   // altura como fracción de la estatura (0 arriba)
  if (!lado) {
    const sh = mid(11, 12), hp = mid(23, 24), an = mid(27, 28), ear = mid(7, 8), front = k === 'fr';
    if (Math.abs(P[11][0] - P[12][0]) < 0.3 * Math.abs(hp[1] - sh[1])) r.err.push(front ? 'Parece una foto de lado: ponte de frente.' : 'Parece una foto de lado: ponte de espaldas.');
    // pares ordenados por la imagen; el lado izquierdo de la persona queda a la derecha de la foto de frente y a la izquierda de espaldas
    const par = (i, j) => { const a = P[i][0] <= P[j][0] ? P[i] : P[j], b = a === P[i] ? P[j] : P[i]; return front ? { iz: b, de: a } : { iz: a, de: b }; };
    const incl = (i, j) => { const { iz, de } = par(i, j); return { dy: iz[1] - de[1], a: Math.atan2(iz[1] - de[1], Math.abs(iz[0] - de[0]) || 1) * CU_DEG }; };   // + = el izquierdo más bajo
    r.cab = incl(7, 8); r.hom = incl(11, 12); r.pel = incl(23, 24);
    const sg = front ? 1 : -1;   // + = hacia la izquierda de la persona
    r.tro = (sh[0] - an[0]) * sg; r.cabX = (ear[0] - an[0]) * sg;
    // rodillas: cuánto se sale la rodilla de la línea cadera-tobillo; + = hacia dentro (valgo)
    const pierna = (h, kn, a) => { const xl = h[0] + (a[0] - h[0]) * (kn[1] - h[1]) / ((a[1] - h[1]) || 1), m = (hp[0] + an[0]) / 2;
      const dev = 180 - angle3(h, kn, a); return Math.abs(kn[0] - m) < Math.abs(xl - m) ? dev : -dev; };
    const pI = par(23, 24), kI = par(25, 26), aI = par(27, 28);
    r.rodI = pierna(pI.iz, kI.iz, aI.iz); r.rodD = pierna(pI.de, kI.de, aI.de);
    // anchos con la silueta (solo de frente): cintura, cadera, hombros, muslos y pantorrillas
    if (M && front) {
      const tor = hp[1] - sh[1], cx = y => sh[0] + (hp[0] - sh[0]) * (y - sh[1]) / (tor || 1), hw = Math.abs(P[23][0] - P[24][0]);
      const muneca = (y, a, b) => [15, 16].some(i => P[i][2] > 0.3 && Math.abs(P[i][1] - y) < 0.14 * tor && P[i][0] > a - 0.03 * W && P[i][0] < b + 0.03 * W);
      const tramo = y => { const R = cuRuns(M, W, H, y), c = cx(y); return R.find(([a, b]) => a <= c && c <= b) || null; };
      let w = [];
      for (let t = 0.42; t <= 0.9; t += 0.01) { const y = sh[1] + t * tor, s = tramo(y); if (s && !muneca(y, s[0], s[1])) w.push([s[1] - s[0], y]); }
      if (w.length >= 5) { const sm = w.map((q, i) => [(w[Math.max(0, i - 1)][0] + q[0] + w[Math.min(w.length - 1, i + 1)][0]) / 3, q[1]]), m = sm.reduce((a, b) => b[0] < a[0] ? b : a);
        r.cin = m[0]; r.fCin = f(m[1]); }
      // cadera: lo más ancho de la pelvis a la parte alta del muslo, juntando las dos piernas, sin las manos
      let cad = null;
      for (let t = -0.08; t <= 0.42; t += 0.01) { const y = hp[1] + t * tor, R = cuRuns(M, W, H, y).filter(([a, b]) => (a + b) / 2 > hp[0] - 1.2 * hw && (a + b) / 2 < hp[0] + 1.2 * hw);
        if (!R.length) continue; const a = Math.min(...R.map(s => s[0])), b = Math.max(...R.map(s => s[1]));
        if (muneca(y, a, b) || b - a > 2.6 * hw) continue; if (!cad || b - a > cad[0]) cad = [b - a, y]; }
      if (cad) { r.cad = cad[0]; r.fCad = f(cad[1]); }
      const yd = sh[1] + 0.1 * tor, sd = tramo(yd); if (sd) r.del = sd[1] - sd[0];
      // muslos y pantorrillas de cada pierna (la pierna izquierda de la persona es la derecha de la foto de frente)
      const piernas = (y) => { const R = cuRuns(M, W, H, y).filter(([a, b]) => b > Math.min(P[25][0], P[26][0]) - 0.6 * hw && a < Math.max(P[25][0], P[26][0]) + 0.6 * hw);
        if (R.length !== 2 || muneca(y, R[0][0], R[1][1])) return null; return { iz: R[1][1] - R[1][0], de: R[0][1] - R[0][0] }; };
      const ky = (P[25][1] + P[26][1]) / 2, ay = (P[27][1] + P[28][1]) / 2;
      const mu = piernas(hp[1] + 0.4 * (ky - hp[1])); if (mu) { r.musI = mu.iz; r.musD = mu.de; r.fMus = f(hp[1] + 0.4 * (ky - hp[1])); }
      let pa = null, py = 0;
      for (let t = 0.15; t <= 0.6; t += 0.02) { const y = ky + t * (ay - ky), q = piernas(y); if (q && (!pa || q.iz + q.de > pa.iz + pa.de)) { pa = q; py = y; } }
      if (pa) { r.panI = pa.iz; r.panD = pa.de; r.fPan = f(py); }
    }
  } else {
    // de lado: hacia dónde mira (la nariz va por delante de la oreja; si no, los dedos por delante del talón)
    const o = P[ix(0)], hom = P[ix(1)], cad = P[ix(2)], rod = P[ix(3)], tob = P[ix(4)];
    let dir = Math.sign(P[0][0] - o[0]); if (!dir || Math.abs(P[0][0] - o[0]) < 0.004 * W) dir = Math.sign(P[ix(6)][0] - P[ix(5)][0]) || 1;
    if (Math.abs(P[11][0] - P[12][0]) > 0.45 * Math.abs(P[23][1] - P[11][1])) r.err.push('No parece una foto de lado: gira un cuarto de vuelta.');
    const fw = p => (p[0] - tob[0]) * dir;   // + = por delante del tobillo
    r.dir = dir; r.cerca = cerca;
    r.cabAd = fw(o) - fw(hom); r.homAd = fw(hom) - fw(cad); r.cadAd = fw(cad);
    r.cabAng = Math.atan2(fw(o) - fw(hom), hom[1] - o[1]) * CU_DEG;
    // rodilla: + = por detrás de la línea cadera-tobillo (hiperextensión), − = doblada
    const xl = cad[0] + (tob[0] - cad[0]) * (rod[1] - cad[1]) / ((tob[1] - cad[1]) || 1), dev = 180 - angle3(cad, rod, tob);
    r.rodL = (rod[0] - xl) * dir < 0 ? dev : -dev;
    r.pts = { o, hom, cad, rod, tob };
    // fondo del cuerpo (de delante a atrás) a la altura que se pida, para cruzarlo con el ancho de frente
    if (M) r.fondo = (fr, rango, max) => { let best = null;
      for (let t = fr - rango; t <= fr + rango + 1e-9; t += 0.004) { const R = cuRuns(M, W, H, top + t * r.hpx); if (!R.length) continue;
        const w = Math.max(...R.map(([a, b]) => b - a)); if (best == null || (max ? w > best : w < best)) best = w; }
      return best; };
  }
  return r;
}
// junta las tres vistas: posturas en cm y grados, asimetrías y (adultos) la forma del cuerpo
function cuCombina(V, d) {
  const [fr, la, es] = V, cm = d.cm, m = {}, sc = v => cm / v.hpx;
  const prom = (k, cmK) => { const A = [fr, es].filter(v => v && v[k]); if (!A.length) return;
    m[k] = A.reduce((s, v) => s + v[k].dy * sc(v), 0) / A.length; m[k + 'A'] = A.reduce((s, v) => s + v[k].a, 0) / A.length; };
  prom('cab'); prom('hom'); prom('pel');
  const L2 = (k, f = 1) => { const A = [fr, es].filter(v => v && isFinite(v[k])); if (A.length) m[k] = A.reduce((s, v) => s + v[k] * (f ? sc(v) : 1), 0) / A.length; };
  L2('tro'); L2('rodI', 0); L2('rodD', 0);
  if (la) { const s = sc(la); m.cabAd = la.cabAd * s; m.homAd = la.homAd * s; m.cadAd = la.cadAd * s; m.rodL = la.rodL; m.cabAng = la.cabAng; }
  if (fr && fr.musI && fr.musD) m.mus = (fr.musI - fr.musD) / ((fr.musI + fr.musD) / 2) * 100;
  if (fr && fr.panI && fr.panD) m.pan = (fr.panI - fr.panD) / ((fr.panI + fr.panD) / 2) * 100;
  Object.keys(m).forEach(k => m[k] = +m[k].toFixed(1));
  // forma del cuerpo: solo adultos y con la foto de frente y la de lado
  let b = null;
  if (!cuMenor(d) && fr && la && la.fondo && fr.cin && fr.cad) {
    const sf = sc(fr), sl = sc(la), dc = la.fondo(fr.fCin, 0.025, false), dh = la.fondo(fr.fCad, 0.03, true);
    if (dc && dh) {
      const cin = cuElipse(fr.cin * sf / 2, dc * sl / 2), cad = cuElipse(fr.cad * sf / 2, dh * sl / 2);
      if (cin / cm > 0.3 && cin / cm < 0.85 && cad > cin * 0.85) {
        b = { cin: +cin.toFixed(1), cad: +cad.toFixed(1), whtr: +(cin / cm).toFixed(2), whr: +(cin / cad).toFixed(2) };
        b.grasa = +Math.max(3, Math.min(60, (d.sexo === 'F' ? 76 : 64) - 20 * cm / cin)).toFixed(1);   // RFM, Woolcott y Bergman 2018
        b.endo = +Math.max(0.5, Math.min(9, 1.5 + (b.grasa - (d.sexo === 'F' ? 17 : 9)) / 4.5)).toFixed(1);   // misma escala que la figura de Hoy
        if (d.kg > 0) b.ecto = +ectoHC(d.kg, cm).toFixed(1);
        if (fr.del) b.v = +(fr.del / fr.cin).toFixed(2);   // hombros (con los brazos) / cintura
      }
    }
  }
  return { m, b };
}
// ---------- lectura de cada medida: nivel 0 bien, 1 leve, 2 para revisar; confianza y ejercicios ----------
const CU_EJ = {
  cabeza: ['Face pull', 'Rotación externa con banda', 'Remo en polea baja', 'Movilidad y respiración'],
  hombros: ['Remo con mancuerna', 'Plancha lateral', 'Press Pallof', 'Paseo del granjero'],
  pelvis: ['Plancha lateral', 'Peso muerto a una pierna', 'Copenhagen', 'Press Pallof'],
  valgo: ['Puente de glúteos', 'Peso muerto a una pierna', 'Zancada búlgara', 'Subida al cajón'],
  varo: ['Copenhagen', 'Sentadilla goblet', 'Zancada caminando'],
  hiper: ['Peso muerto rumano', 'Nórdico', 'Sentadilla isométrica en pared', 'Elevación de talones'],
  cadera: ['Dead bug', 'Plancha', 'Puente de glúteos', 'Bird dog'],
  asim: ['Zancada búlgara', 'Peso muerto a una pierna', 'Elevación de talones'],
  base: ['Bird dog', 'Plancha lateral', 'Face pull'] };
const cuNv = (v, a, b) => Math.abs(v) >= b ? 2 : Math.abs(v) >= a ? 1 : 0;
function cuLee(m) {
  const I = [], cmB = v => `<b>${fx(Math.abs(v), 1, 'cm')}</b>`, gB = v => `<b>${fx(Math.abs(v), 0)}°</b>`;
  const add = (z, t, v, lv, conf, ej, txt) => I.push({ z, t, v, lv, conf, ej: lv ? ej : null, txt });
  if (isFinite(m.cab)) { const lv = cuNv(m.cabA, 3, 6);
    add('fr', lv ? (m.cab > 0 ? 'Cabeza inclinada hacia la izquierda' : 'Cabeza inclinada hacia la derecha') : 'Cabeza recta', gB(m.cabA), lv, 'media', 'hombros',
      'Línea entre las orejas respecto a la horizontal.'); }
  if (isFinite(m.hom)) { const lv = cuNv(m.hom, 1.5, 2.5);
    add('fr', lv ? (m.hom > 0 ? 'Hombro izquierdo más bajo' : 'Hombro derecho más bajo') : 'Hombros a la misma altura', `${cmB(m.hom)} · ${gB(m.homA)}`, lv, 'alta', 'hombros',
      'Diferencia de altura entre los dos hombros. Hasta 1–1,5 cm es frecuente, sobre todo en deportes de un solo lado.'); }
  if (isFinite(m.pel)) { const lv = cuNv(m.pel, 1.5, 2.5);
    add('fr', lv ? (m.pel > 0 ? 'Cadera izquierda más baja' : 'Cadera derecha más baja') : 'Cadera nivelada', cmB(m.pel), lv, 'baja', 'pelvis',
      'El detector calcula la cadera por debajo de la ropa: tómalo como una pista. Una diferencia real de largo de piernas solo la mide un profesional.'); }
  if (isFinite(m.tro)) { const lv = cuNv(m.tro, 2, 3.5);
    add('fr', lv ? (m.tro > 0 ? 'Tronco desplazado hacia la izquierda' : 'Tronco desplazado hacia la derecha') : 'Tronco centrado sobre los pies', cmB(m.tro), lv, 'media', 'pelvis',
      'Centro de los hombros respecto al centro de los tobillos.'); }
  [['rodI', 'Rodilla izquierda'], ['rodD', 'Rodilla derecha']].forEach(([k, n]) => { if (!isFinite(m[k])) return; const lv = cuNv(m[k], 6, 10);
    add('fr', lv ? `${n} ${m[k] > 0 ? 'hacia dentro' : 'hacia fuera'}` : `${n} alineada`, gB(m[k]), lv, 'media', m[k] > 0 ? 'valgo' : 'varo',
      m[k] > 0 ? 'De pie y quieto. Para ver cómo se mueve la rodilla al saltar, usa el aviso de rodillas en Medir (video de frente).' : 'De pie y quieto; las piernas un poco arqueadas son frecuentes y muchas veces no dan problemas.'); });
  if (isFinite(m.cabAd)) { const lv = m.cabAd >= 8 ? 2 : m.cabAd >= 5 ? 1 : 0;
    add('la', lv ? 'Cabeza adelantada' : 'Cabeza sobre los hombros', `${cmB(m.cabAd)}${isFinite(m.cabAng) ? ` · ${gB(m.cabAng)}` : ''}`, lv, 'media', 'cabeza',
      'Cuánto va la oreja por delante del hombro, visto de lado. Es habitual con muchas horas de móvil o de escritorio.'); }
  if (isFinite(m.homAd)) { const lv = m.homAd >= 8 ? 2 : m.homAd >= 5 ? 1 : m.homAd <= -8 ? 2 : m.homAd <= -5 ? 1 : 0;
    add('la', lv ? (m.homAd > 0 ? 'Hombros adelantados' : 'Tronco echado hacia atrás') : 'Hombros sobre la cadera', cmB(m.homAd), lv, 'media', m.homAd > 0 ? 'cabeza' : 'cadera',
      'Hombro respecto a la cadera, visto de lado.'); }
  if (isFinite(m.cadAd)) { const lv = m.cadAd >= 11 ? 2 : m.cadAd >= 7 ? 1 : m.cadAd <= -6 ? 1 : 0;
    add('la', lv ? (m.cadAd > 0 ? 'Cadera adelantada' : 'Cadera atrasada') : 'Cadera sobre los tobillos', cmB(m.cadAd), lv, 'media', 'cadera',
      'Cadera respecto al tobillo (la línea de la plomada).'); }
  if (isFinite(m.rodL)) { const lv = m.rodL >= 10 ? 2 : m.rodL >= 5 ? 1 : m.rodL <= -12 ? 1 : 0;
    add('la', lv ? (m.rodL > 0 ? 'Rodillas en hiperextensión' : 'Rodillas dobladas de pie') : 'Rodillas rectas de lado', gB(m.rodL), lv, 'media', m.rodL > 0 ? 'hiper' : 'cadera',
      m.rodL > 0 ? 'La rodilla se va hacia atrás más allá de recta. Aprende a estar de pie con las rodillas «sueltas».' : 'De pie, con las rodillas un poco dobladas.'); }
  [['mus', 'Muslos: el izquierdo más ancho', 'Muslos: el derecho más ancho', 'Muslos parecidos'], ['pan', 'Pantorrillas: la izquierda más ancha', 'Pantorrillas: la derecha más ancha', 'Pantorrillas parecidas']].forEach(([k, ti, td, ok]) => { if (!isFinite(m[k])) return; const lv = cuNv(m[k], 6, 10);
    add('fr', lv ? (m[k] > 0 ? ti : td) : ok, `<b>${fx(Math.abs(m[k]), 0, '%')}</b>`, lv, 'baja', 'asim',
      'Ancho de cada pierna en la foto. La ropa y la luz influyen: compáralo con una cinta métrica.'); });
  return I;
}
function cuEjercicios(I) {
  // de cada cosa marcada (primero lo más marcado) se toman los primeros ejercicios, por turnos, hasta 6
  const ks = [...new Set(I.filter(x => x.lv).sort((a, b) => b.lv - a.lv).map(x => x.ej))], hay = e => typeof clDesc !== 'function' || !!clDesc(e);
  if (!ks.length) return CU_EJ.base.filter(hay);
  const G = ks.map(k => CU_EJ[k].filter(hay)), L = [];
  for (let r = 0; L.length < 6 && r < 4; r++) G.forEach(g => { if (L.length < 6 && g[r] && !L.includes(g[r])) L.push(g[r]); });
  return L;
}

// ---------- detector (se descarga la primera vez y queda en el teléfono) ----------
async function cuLm() {
  if (CU.lm) return CU.lm;
  const { FilesetResolver, PoseLandmarker } = await import(POSE_V + '/vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(POSE_V + '/wasm');
  const mk = delegate => PoseLandmarker.createFromOptions(files, { runningMode: 'IMAGE', numPoses: 1, outputSegmentationMasks: true,
    baseOptions: { delegate, modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task' } });
  // con tarjeta gráfica (WebGL2) va más rápido; si no la hay o tarda, se usa el procesador
  const plazo = (pr, ms) => Promise.race([pr, new Promise((_, ko) => setTimeout(() => ko(new Error('tiempo')), ms))]);
  const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  return CU.lm = gl ? await plazo(mk('GPU'), 15000).catch(() => mk('CPU')) : await mk('CPU');
}
function cuDetecta(lm, src, conMascara) {
  // una foto ya dibujada se pasa como píxeles: así también funciona en teléfonos sin tarjeta gráfica (WebGL)
  if (src instanceof HTMLCanvasElement) try { src = src.getContext('2d').getImageData(0, 0, src.width, src.height); } catch {}
  const r = lm.detect(src), L = r.landmarks?.[0]?.map(q => ({ x: q.x, y: q.y, v: q.visibility ?? 1 })) || null;
  let M = null; const mk = r.segmentationMasks?.[0];
  if (mk && conMascara && L) try { const f = mk.getAsFloat32Array(), d = new Uint8Array(f.length); for (let i = 0; i < f.length; i++) d[i] = f[i] > 0.5 ? 1 : 0; M = { w: mk.width, h: mk.height, d }; } catch {}   // sin silueta: se mide la postura, no la forma
  try { r.segmentationMasks?.forEach(x => x.close?.()); r.close?.(); } catch {}
  return { L, M };
}
// ---------- pantalla ----------
function cuShow() { if (!CU.dat) CU.v = 'inicio'; cuDibuja(); }
function cuParar() {
  clearTimeout(CU.vivo); CU.vivo = null; clearInterval(CU.tCuenta); CU.tCuenta = null; CU.cuenta = 0;
  CU.s?.getTracks().forEach(t => t.stop()); CU.s = null;
  if (CU.mot) { removeEventListener('devicemotion', CU.mot); CU.mot = null; }
}
function cuSil(k) {   // silueta de guía (viewBox 100 × 220)
  return k === 'la'
    ? '<circle cx="53" cy="19" r="11"/><path d="M49 30 L48 37 Q40 40 40 52 L41 82 Q40 96 42 112 L45 150 L44 204 Q44 211 50 211 L63 211 Q66 208 59 205 L57 150 L59 112 Q62 96 60 82 L61 54 Q61 41 55 37 L55 30"/>'
    : '<circle cx="50" cy="19" r="11"/><path d="M44 30 L44 36 Q30 38 27 46 L17 92 Q16 98 20 99 L23 97 L33 58 L35 100 Q34 112 36 120 L38 204 Q38 211 45 211 L47 211 L49 122 L51 122 L53 211 L55 211 Q62 211 62 204 L64 120 Q66 112 65 100 L67 58 L77 97 L80 99 Q84 98 83 92 L73 46 Q70 38 56 36 L56 30"/>';
}
function cuDatos() {   // estatura, peso, sexo y edad del atleta (se pueden cambiar solo para esta evaluación)
  const a = athlete() || {}; return CU.dat || { cm: +a.cm || null, kg: +a.kg || null, sexo: a.sex || '', edad: a.age > 0 ? +a.age : null };
}
function cuDibuja() {
  const c = $('#cuApp'); if (!c) return; const a = athlete(); if (!a) { c.innerHTML = ''; return; }
  let h = '';
  if (CU.v === 'inicio') h = cuInicioHtml(a);
  else if (CU.v === 'cam') h = cuCamHtml();
  else if (CU.v === 'rev') h = cuRevHtml();
  else if (CU.v === 'res') h = cuResHtml(CU.res, true);
  else if (CU.v === 'ver') h = cuResHtml(CU.ver, false);
  else if (CU.v === 'gal') h = cuGalHtml();
  else if (CU.v === 'cmp') h = cuCmpHtml();
  c.innerHTML = h + (CU.msg ? `<p class="cuMsg" role="status">${esc(CU.msg)}</p>` : '');
  cuEnlaza(c);
  if (CU.v === 'cam') cuCamara();
  if (CU.v === 'rev') cuPinta($('#cuRevC'), CU.F[CU.i], true);
  if (CU.v === 'res') [0, 1, 2].forEach(i => CU.F[i] && cuPinta($('#cuResC' + i), CU.F[i], false));
  if (CU.v === 'ver' && CU.ver) cuFotosGuardadas(CU.ver.id);
  if (CU.v === 'cmp') cuCmpFotos();
}
function cuInicioHtml(a) {
  const d = cuDatos(), yo = cuYo(), men = d.edad != null && d.edad < 18, nom = `<span translate="no">${esc(a.name)}</span>`;
  const L = cuDe(a.id);
  let h = `<div class="cuHero"><span class="cuOrb">${cuIco('atleta')}</span><div><small>Evaluación con fotos</small><h2>Postura y forma del cuerpo</h2>`
    + `<p>${yo ? 'Con 3 fotos, Ímpetu mide tu postura, compara tu lado izquierdo con el derecho y estima la forma de tu cuerpo.' : 'Con 3 fotos, Ímpetu mide la postura del atleta, compara su lado izquierdo con el derecho y estima la forma de su cuerpo.'}</p></div></div>`;
  h += `<div class="cuPriv">${cuIco('candado')}<div><b>Las fotos no salen de este teléfono</b><p>Se analizan aquí mismo, sin internet ni inteligencia artificial en un servidor, y se borran al terminar${yo && !men ? ', salvo que elijas guardarlas en este teléfono para comparar' : ''}.`
    + ` No van a Comunidad ni ${yo ? 'a tu entrenador' : 'a nadie más'}.${yo ? ' Solo los números, y solo si tú eliges compartirlos.' : ''}</p></div></div>`;
  h += `<p class="cuAviso">${cuIco('alerta')}<span>Es una orientación, no un diagnóstico médico. Si algo destaca o tienes dolor, consulta a un fisioterapeuta o a un médico del deporte.</span></p>`;
  if (men) h += `<div class="cuMen">${cuIco('escudo')}<div><b>${yo ? 'Eres menor de edad' : 'Atleta menor de edad'}</b><p>${yo
      ? 'Hazlo con tu madre, tu padre, tu tutor o tu entrenador presente. Las fotos no se guardan y solo verás los resultados de postura.'
      : 'Hazlo solo con permiso de su madre, padre o tutor y con otra persona adulta presente. Las fotos no se guardan y solo se miden la postura y las asimetrías.'}</p></div></div>`;
  h += `<h3 class="cuH3">Qué necesitas</h3><ul class="cuNec">`
    + `<li>${cuIco('atleta')}<span><b>Ropa deportiva ajustada</b> (licra o pantaloneta y camiseta o top deportivo), descalzo y con el pelo recogido. Nunca hace falta quitarse más ropa.</span></li>`
    + `<li>${cuIco('ojo')}<span><b>Buena luz y una pared lisa</b> detrás, sin muebles ni otras personas en la foto.</span></li>`
    + `<li>${cuIco('camara')}<span><b>El teléfono quieto, en vertical y a la altura de la cadera</b>, a unos 2,5–3 m (sobre una silla o una repisa), o alguien que lo sostenga recto.</span></li>`
    + `<li>${cuIco('reloj')}<span><b>2 minutos.</b> La app te avisa con la voz y dispara sola cuando estás bien colocado.</span></li></ul>`;
  h += `<h3 class="cuH3">Datos para medir</h3><div class="cuDat">`
    + `<label>Estatura (cm)<input type="number" inputmode="decimal" min="100" max="230" step="0.5" id="cuCm" value="${d.cm ?? ''}" required></label>`
    + `<label>Peso (kg)<input type="number" inputmode="decimal" min="25" max="200" step="0.1" id="cuKg" value="${d.kg ?? ''}"></label>`
    + `<label>Edad<input type="number" inputmode="numeric" min="8" max="99" step="1" id="cuEdad" value="${d.edad ?? ''}" required></label>`
    + `<label>Sexo<select id="cuSexo"><option value="">—</option><option value="M"${d.sexo === 'M' ? ' selected' : ''}>Hombre</option><option value="F"${d.sexo === 'F' ? ' selected' : ''}>Mujer</option></select></label></div>`
    + `<p class="mut cuPeq">La estatura pasa las fotos a centímetros. ${yo ? 'Tu' : 'Su'} estatura, peso y sexo sirven también para estimar la forma del cuerpo.</p>`;
  h += `<div class="cuBtns"><button class="mark set" data-cugo>${cuIco('camara')}Empezar con la cámara</button><button data-cugal>${cuIco('subir')}Usar fotos de la galería</button></div>`;
  h += `<details class="cuPrec"><summary>${cuIco('diana')}Qué tan preciso es</summary><ul>`
    + '<li><b>Inclinaciones</b> de cabeza, hombros y rodillas: unos ±2–3°, con el teléfono recto y quieto.</li>'
    + '<li><b>Distancias</b> (altura de hombros, cabeza adelantada): unos ±1–2 cm.</li>'
    + '<li><b>Cadera:</b> menos fiable, porque el detector la calcula por debajo de la ropa.</li>'
    + '<li><b>Cintura y cadera en cm:</b> unos ±3–5 cm. <b>% de grasa estimado:</b> unos ±5 puntos. Solo para adultos.</li>'
    + '<li><b>Lo que no mide:</b> las curvas de la columna, la escoliosis, los pies planos ni el largo real de las piernas. Eso lo valora un profesional a mano.</li>'
    + '<li>Para comparar en el tiempo, repite cada 4–8 semanas con la misma ropa, la misma luz y el teléfono en el mismo sitio.</li></ul></details>';
  if (L.length) h += `<h3 class="cuH3">${yo ? 'Tus evaluaciones' : `Evaluaciones de ${nom}`}</h3>`
    + (L.length > 1 ? `<div class="cuBtns"><button class="mark" data-cucmpgo="${L[1].id},${L[0].id}">${cuIco('comparar')}Comparar la última con la anterior</button></div>` : '') + `<div class="cuHist">` + L.map(x => { const I = cuLee(x.m), n = I.filter(i => i.lv).length;
    return `<div class="cuHi"><button data-cuver="${x.id}"><b>${new Date(x.date).toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' })}</b><small>${n ? (n === 1 ? '1 punto para revisar' : `${n} puntos para revisar`) : 'Todo dentro de lo habitual'}</small>`
      + `<i>${x.priv ? (cuIco('candado') + 'Solo en este teléfono') : (cuIco('equipo') + (perf === 'atleta' ? 'Compartida con tu entrenador' : 'En la ficha del atleta'))}</i></button>`
      + (x.priv && coach() && perf === 'atleta' ? `<button class="sm" data-cushare="${x.id}">Compartir</button>` : '') + `<button class="sm" data-cudel="${x.id}" aria-label="Borrar evaluación">${cuIco('no')}</button></div>`; }).join('') + '</div>';
  return h;
}
function cuCamHtml() {
  const vi = CU_VIS[CU.i];
  return `<div class="cuPaso"><span>${vi.c}</span><b>${vi.n}</b>${[0, 1, 2].map(i => `<i class="${i < CU.i ? 'ok' : i === CU.i ? 'on' : ''}"></i>`).join('')}</div>`
    + `<div class="cuCam${CU.face === 'user' ? ' esp' : ''}" id="cuCam"><video id="cuVid" playsinline muted autoplay></video>`
    + `<svg class="cuSil" viewBox="0 0 100 220" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${cuSil(vi.k)}</svg><canvas id="cuPts"></canvas>`
    + `<div class="cuCuenta" id="cuCuenta" aria-live="assertive"></div><p class="cuCarga" id="cuCarga">Preparando la cámara…</p></div>`
    + `<p class="cuIns" id="cuIns">${vi.ins}</p>`
    + `<div class="cuChecks" id="cuChecks">${[['entero', 'Cuerpo entero'], ['pos', vi.k === 'la' ? 'De lado' : vi.k === 'fr' ? 'De frente' : 'De espaldas'], ['quieto', 'Quieto'], ['nivel', 'Teléfono recto']].map(([k, n]) => `<span data-cuck="${k}">${n}</span>`).join('')}</div>`
    + `<div class="cuBtns"><button class="mark set" data-cutimer>${cuIco('reloj')}Disparar en 10 s</button><button data-cuflip>${cuIco('camara')}Cambiar cámara</button><button data-cugal1>${cuIco('subir')}Elegir foto</button>`
    + (CU.i === 2 ? '<button data-cuomit>Omitir esta foto</button>' : '') + `<button data-cufin>Cancelar</button></div>`;
}
function cuGalHtml() {   // con fotos de la galería: una por una, con lo que debe mostrar cada foto
  const vi = CU_VIS[CU.i];
  return `<div class="cuPaso"><span>${vi.c}</span><b>${vi.n}</b>${[0, 1, 2].map(i => `<i class="${i < CU.i ? 'ok' : i === CU.i ? 'on' : ''}"></i>`).join('')}</div>`
    + `<div class="cuGalSil"><svg viewBox="0 0 100 220" aria-hidden="true">${cuSil(vi.k)}</svg><p>${vi.ins}</p></div>`
    + `<p class="mut cuPeq">Una foto de cuerpo entero, con el teléfono recto a la altura de la cadera y sin efecto espejo.</p>`
    + `<div class="cuBtns"><button class="mark set" data-cugal1>${cuIco('subir')}Elegir la foto</button>${CU.i === 2 ? '<button data-cuomit>Omitir esta foto</button>' : ''}<button data-cufin>Cancelar</button></div>`;
}
function cuRevHtml() {
  const F = CU.F[CU.i], vi = CU_VIS[CU.i], err = F?.r?.err || [];
  return `<div class="cuPaso"><span>${vi.c}</span><b>${vi.n}</b>${[0, 1, 2].map(i => `<i class="${i < CU.i ? 'ok' : i === CU.i ? 'on' : ''}"></i>`).join('')}</div>`
    + `<div class="cuFoto"><canvas id="cuRevC"></canvas></div>`
    + (err.length ? `<div class="cuErr">${cuIco('alerta')}<div><b>Conviene repetir esta foto</b><ul>${err.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div></div>`
      : `<p class="cuOk">${cuIco('ok')}<span>Se ve bien: los puntos verdes caen sobre las articulaciones.</span></p>`)
    + `<div class="cuBtns"><button data-curep>${cuIco('camara')}Repetir</button><button class="${err.length ? '' : 'mark set'}" data-cusig>${CU.i < 2 ? 'Usar y seguir' : 'Usar y ver resultados'}</button></div>`;
}
function cuResHtml(R, nuevo) {
  if (!R) return '';
  const a = athlete(), yo = cuYo(), I = cuLee(R.m), rev = I.filter(x => x.lv), men = cuMenor(R.d || {});
  const conf = c => `<i class="cuConf c-${c}" title="${{ alta: 'Confianza alta', media: 'Confianza media', baja: 'Confianza baja' }[c]}">${c === 'alta' ? 'fiable' : c === 'media' ? 'orientativo' : 'solo una pista'}</i>`;
  const fila = x => `<li class="lv${x.lv}"><span class="cuDot"></span><div><b>${esc(x.t)}</b><small>${esc(x.txt)}</small></div><em><span>${x.v}</span>${conf(x.conf)}</em></li>`;
  let h = `<div class="cuHero sm"><span class="cuOrb">${cuIco(rev.length ? 'alerta' : 'ok')}</span><div><small>${new Date(R.date).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })}</small>`
    + `<h2>${rev.length ? (rev.length === 1 ? '1 punto para revisar' : `${rev.length} puntos para revisar`) : 'Postura dentro de lo habitual'}</h2>`
    + `<p>${rev.length ? 'Es una orientación: abajo tienes qué significa cada cosa y ejercicios que pueden ayudar.' : 'No hay diferencias destacadas. Mantén la fuerza del tronco y repite en unas semanas.'}</p></div></div>`;
  if (nuevo) h += `<div class="cuFotos">${[0, 1, 2].map(i => CU.F[i] ? `<figure><canvas id="cuResC${i}"></canvas><figcaption>${CU_VIS[i].n}</figcaption></figure>` : '').join('')}</div>`;
  else h += `<div class="cuFotos" id="cuFotosG"></div>`;
  const fr = I.filter(x => x.z === 'fr'), la = I.filter(x => x.z === 'la');
  if (fr.length) h += `<h3 class="cuH3">De frente y de espaldas</h3><ul class="cuLista">${fr.map(fila).join('')}</ul>`;
  if (la.length) h += `<h3 class="cuH3">De lado</h3><ul class="cuLista">${la.map(fila).join('')}</ul>`;
  const b = R.b;
  if (b) {
    h += `<h3 class="cuH3">Forma del cuerpo <small class="mut">(estimación)</small></h3><div class="cuForma">`
      + `<span><small>Cintura</small><b>${fx(b.cin, 0, 'cm')}</b></span><span><small>Cadera</small><b>${fx(b.cad, 0, 'cm')}</b></span>`
      + `<span><small>Cintura / estatura</small><b>${fx(b.whtr, 2)}</b></span><span><small>Cintura / cadera</small><b>${fx(b.whr, 2)}</b></span>`
      + `<span><small>% de grasa estimado</small><b>${fx(b.grasa, 0, '%')}</b></span>`
      + (b.v ? `<span><small>Hombros / cintura</small><b>${fx(b.v, 2)}</b></span>` : '') + '</div>'
      + `<p class="mut cuPeq">${b.whtr < 0.5 ? 'La cintura es menos de la mitad de la estatura, el valor de referencia de salud.' : 'La cintura es la mitad de la estatura o más; el valor de referencia de salud es menos de 0,5. En atletas muy musculosos puede salir alto sin exceso de grasa.'}`
      + ' El % de grasa sale de la cintura y la estatura (fórmula RFM, Woolcott y Bergman 2018): ±5 puntos. Para un valor más fiable usa Composición corporal con plicómetro o bioimpedancia.</p>'
      + `<div class="cuSoma"><span><small>Endomorfia aprox.</small><b>${fx(b.endo, 1)}</b></span><span><small>Ectomorfia</small><b>${b.ecto != null ? fx(b.ecto, 1) : '—'}</b></span><span><small>Mesomorfia</small><b>—</b></span></div>`
      + `<p class="mut cuPeq">La mesomorfia (músculo y huesos) no se puede estimar bien con fotos: necesita perímetros con cinta y diámetros con calibre (herramienta Somatotipo).</p>`;
  } else if (men) h += `<p class="mut cuPeq">${cuIco('escudo')} En menores de 18 solo se miden la postura y las asimetrías.</p>`;
  else if (nuevo && !(CU.F[0] && CU.F[1])) h += `<p class="mut cuPeq">Para estimar la forma del cuerpo hacen falta la foto de frente y la de lado.</p>`;
  // ejercicios de la app que pueden ayudar
  const E = cuEjercicios(I);
  h += `<h3 class="cuH3">${rev.length ? 'Ejercicios que pueden ayudar' : 'Para mantenerla'}</h3><p class="mut cuPeq">${rev.length ? '2–3 veces por semana, después del calentamiento: 2–3 series de 8–12 repeticiones (o 20–40 s en las planchas). Sin dolor.' : '2 veces por semana, 2–3 series.'}</p>`
    + E.map((e, k) => `<details class="clEj cuEj" style="--k:${k + 1}"><summary><b>${esc(e)}</b></summary>${typeof clMedia === 'function' ? clMedia({ ex: e }, a?.sport) : ''}<p>${esc(typeof clDesc === 'function' ? clDesc(e) : '')}</p>${typeof ejGuiaHtml === 'function' ? ejGuiaHtml({ ex: e }, {}) : ''}</details>`).join('');
  const esco = I.some(x => x.lv && /Hombro|Tronco desplazado/.test(x.t)) && I.some(x => x.lv && /Tronco desplazado|Cadera (izquierda|derecha)/.test(x.t));
  h += `<div class="cuPro">${cuIco('curita')}<div><b>Cuándo ver a un profesional</b><p>`
    + (rev.some(x => x.lv === 2) ? 'Hay al menos un punto marcado para revisar: enséñale estos resultados a un fisioterapeuta o a un médico del deporte. ' : '')
    + (esco ? (men ? 'Hombros y tronco a distinta altura a la vez: en adolescentes conviene que un profesional revise la espalda con la prueba de inclinarse hacia delante (test de Adams). ' : 'Hombros y tronco a distinta altura a la vez: un profesional puede revisar la espalda con la prueba de inclinarse hacia delante (test de Adams). ') : '')
    + 'Ve siempre si tienes dolor, hormigueo, una lesión reciente o una diferencia que notas al moverte.</p></div></div>';
  if (nuevo) {
    const share = yo && coach() && perf === 'atleta';
    h += `<div class="cuGuardar">`
      + (share ? `<label class="cuCk"><input type="checkbox" id="cuShare"><span>Compartir los números con mi entrenador <small>(nunca las fotos)</small></span></label>` : '')
      + (yo && !men ? `<label class="cuCk"><input type="checkbox" id="cuFotosK"${CU.guardaFotos ? ' checked' : ''}><span>Guardar las fotos en este teléfono para compararlas más adelante <small>(privadas: no se suben a internet ni las ve nadie más)</small></span></label>` : '')
      + (b ? `<label class="cuCk"><input type="checkbox" id="cuFig" checked><span>Usar esta estimación en la figura de Hoy <small>(hasta que midas el somatotipo con plicómetro)</small></span></label>` : '')
      + `<p class="mut cuPeq">${yo ? (perf === 'atleta' && coach() ? 'Sin marcar «Compartir», el resultado solo se guarda en este teléfono.' : 'El resultado se guarda solo en este teléfono.') : 'El resultado (solo números) se guarda en la ficha del atleta. Las fotos no se guardan.'}</p>`
      + `<div class="cuBtns"><button class="mark set" data-cusave>${cuIco('ok')}Guardar resultado</button><button data-cudesc>Descartar</button></div></div>`;
  } else { const otras = cuDe(athlete().id).filter(x => x.id !== R.id);
    h += `<div class="cuBtns">${otras.length ? `<button class="mark" data-cucmpgo="${otras.find(x => x.date < R.date)?.id || otras[0].id},${R.id}">${cuIco('comparar')}Comparar con otra evaluación</button>` : ''}<button data-cuvolver>Volver</button></div>`; }
  return h;
}
// dibuja la foto con el esqueleto y las líneas de referencia
function cuPinta(cv, F, rev) {
  if (!cv || !F) return; const img = new Image();
  img.onload = () => {
    const W = img.naturalWidth, H = img.naturalHeight, k = Math.min(1, (rev ? 900 : 520) / H);
    cv.width = Math.round(W * k); cv.height = Math.round(H * k); const g = cv.getContext('2d'); g.drawImage(img, 0, 0, cv.width, cv.height);
    const L = F.L; if (!L) return; const p = i => [L[i].x * cv.width, L[i].y * cv.height], lw = Math.max(2, cv.height / 260);
    g.lineCap = 'round';
    const lin = (a, b, col, w = lw) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
    POSE_LINES.forEach(([a, b]) => lin(p(a), p(b), 'rgba(115,226,167,.75)'));
    [0, 7, 8, 11, 12, 23, 24, 25, 26, 27, 28].forEach(i => { g.fillStyle = '#73e2a7'; g.beginPath(); g.arc(...p(i), lw * 1.6, 0, 7); g.fill(); });
    const r = F.r; if (!r) return;
    g.setLineDash([lw * 3, lw * 2]);
    if (r.k === 'la' && r.pts) {   // plomada desde el tobillo y puntos clave
      const x = r.pts.tob[0] * k; lin([x, r.top * k], [x, r.bot * k], '#ffb547');
      g.setLineDash([]); ['o', 'hom', 'cad', 'rod'].forEach(n => { g.fillStyle = '#ffb547'; g.beginPath(); g.arc(r.pts[n][0] * k, r.pts[n][1] * k, lw * 2.2, 0, 7); g.fill(); });
    } else if (r.k !== 'la') {   // líneas de orejas, hombros y caderas (prolongadas) y eje central
      [[7, 8], [11, 12], [23, 24]].forEach(([i, j]) => { const a = p(i), b = p(j), dx = b[0] - a[0], dy = b[1] - a[1], e = 0.5;
        lin([a[0] - dx * e, a[1] - dy * e], [b[0] + dx * e, b[1] + dy * e], '#ffb547'); });
      const an = [(p(27)[0] + p(28)[0]) / 2, (p(27)[1] + p(28)[1]) / 2]; lin([an[0], r.top * k], [an[0], an[1]], 'rgba(255,255,255,.55)');
    }
    g.setLineDash([]);
  };
  img.src = F.img;
}
function cuEnlaza(c) {
  const on = (s, f) => c.querySelectorAll(s).forEach(b => b.onclick = e => f(b, e));
  const leeDatos = () => { const n = id => { const v = parseFloat(String($(id)?.value || '').replace(',', '.')); return isFinite(v) && v > 0 ? v : null; };
    CU.dat = { cm: n('#cuCm'), kg: n('#cuKg'), edad: n('#cuEdad'), sexo: $('#cuSexo')?.value || '' };
    if (!(CU.dat.cm >= 100 && CU.dat.cm <= 230)) { aviso('Escribe la estatura en cm (entre 100 y 230): sin ella no se pueden pasar las fotos a centímetros.'); return false; }
    if (!(CU.dat.edad >= 8)) { aviso('Escribe la edad: en menores de 18 la evaluación cambia.'); return false; }
    return true; };
  on('[data-cugo]', () => { if (!leeDatos()) return; CU.gal = false; cuMotPermiso(); CU.F = [null, null, null]; CU.i = 0; CU.msg = ''; CU.v = 'cam'; cuDibuja(); scrollTo({ top: 0 }); });
  on('[data-cugal]', () => { if (!leeDatos()) return; CU.F = [null, null, null]; CU.i = 0; CU.msg = ''; CU.gal = true; CU.v = 'gal'; cuDibuja(); scrollTo({ top: 0 }); });
  on('[data-cugal1]', () => cuGaleria());
  on('[data-cuflip]', () => { CU.face = CU.face === 'user' ? 'environment' : 'user'; cuParar(); cuDibuja(); });
  on('[data-cutimer]', () => cuCuenta(10));
  on('[data-cuomit]', () => { cuParar(); CU.F[2] = null; cuResultado(); });
  on('[data-cufin]', () => { cuParar(); CU.v = 'inicio'; CU.F = [null, null, null]; cuDibuja(); });
  on('[data-curep]', () => { CU.F[CU.i] = null; CU.v = CU.gal ? 'gal' : 'cam'; cuDibuja(); });
  on('[data-cusig]', () => { if (CU.i < 2) { CU.i++; CU.v = CU.gal ? 'gal' : 'cam'; cuDibuja(); scrollTo({ top: 0 }); } else cuResultado(); });
  on('[data-cuver]', b => { const x = cuDe(athlete().id).find(y => y.id === b.dataset.cuver); if (!x) return; CU.ver = x; CU.v = 'ver'; CU.msg = ''; cuDibuja(); scrollTo({ top: 0 }); });
  on('[data-cuvolver]', () => { CU.v = 'inicio'; CU.ver = null; CU.cmp = null; cuDibuja(); });
  on('[data-cucmpgo]', b => { CU.cmp = b.dataset.cucmpgo.split(','); CU.v = 'cmp'; CU.msg = ''; cuDibuja(); scrollTo({ top: 0 }); });
  c.querySelectorAll('[data-cucmp]').forEach(sl => sl.onchange = () => { CU.cmp[+sl.dataset.cucmp] = sl.value; cuDibuja(); });
  on('[data-cudesc]', async () => { if (!await pregunta('¿Descartar este resultado? Las fotos se borran.')) return; CU.res = null; CU.F = [null, null, null]; CU.v = 'inicio'; CU.msg = ''; cuDibuja(); });
  on('[data-cusave]', () => cuGuarda());
  on('[data-cushare]', async b => { const L = cuLocal(), x = L.find(y => y.id === b.dataset.cushare); if (!x) return;
    if (!await pregunta('Tu entrenador podrá ver los números de esta evaluación (nunca las fotos). ¿Compartirla?')) return;
    cuLocalSet(L.filter(y => y !== x)); const { fotos, ...y } = x; db.tests.push({ ...y, test: 'postura', u: Date.now() }); persist(); refresh(); CU.msg = 'Compartida con tu entrenador.'; cuDibuja(); });
  on('[data-cudel]', async b => { if (!await pregunta('¿Borrar esta evaluación?')) return; const id = b.dataset.cudel, L = cuLocal();
    if (L.some(y => y.id === id)) cuLocalSet(L.filter(y => y.id !== id));
    else { const i = db.tests.findIndex(y => y.id === id); if (i >= 0) { db.tests.splice(i, 1); db.deleted.push({ id, kind: 'test', u: Date.now() }); persist(); refresh(); } }
    cuIdbDel(id); const fg = cuFigs(); if (fg[athlete().id]?.id === id) { delete fg[athlete().id]; localStorage.setItem(CU_FIG, JSON.stringify(fg)); }
    CU.msg = 'Borrada.'; cuDibuja(); });
  const fk = $('#cuFotosK'); if (fk) fk.onchange = () => { CU.guardaFotos = fk.checked; localStorage.setItem('saltolab_cufotos', fk.checked ? '1' : '0'); };
}
// ---------- cámara con chequeos en vivo ----------
function cuMotPermiso() {   // el nivel del teléfono (en iPhone pide permiso con un toque)
  const DM = window.DeviceMotionEvent; if (!DM) return;
  const go = () => { if (CU.mot) return; CU.mot = e => { const g = e.accelerationIncludingGravity; if (!g || g.y == null) return;
    const ay = Math.abs(g.y) || 1e-3; CU.ult = { roll: Math.atan2(g.x, ay) * CU_DEG, pitch: Math.atan2(g.z, ay) * CU_DEG, t: performance.now() }; };
    addEventListener('devicemotion', CU.mot); };
  if (typeof DM.requestPermission === 'function') DM.requestPermission().then(s => s === 'granted' && go()).catch(() => {}); else go();
}
async function cuCamara() {
  const vid = $('#cuVid'); if (!vid) return;
  if (!CU.mot) cuMotPermiso();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('sin cámara');
    CU.s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: CU.face }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    if (CU.v !== 'cam' || !$('#cuVid')) return cuParar();
    vid.srcObject = CU.s; await vid.play().catch(() => {});
    await new Promise(r => vid.videoWidth ? r() : vid.addEventListener('loadedmetadata', r, { once: true }));
    $('#cuCam').style.aspectRatio = `${vid.videoWidth} / ${vid.videoHeight}`;
  } catch (e) { const cg = $('#cuCarga'); if (cg) cg.textContent = 'No se pudo abrir la cámara. Revisa el permiso del navegador o usa «Elegir foto».'; return; }
  const cg = $('#cuCarga'); if (cg) cg.textContent = 'Descargando el detector de postura (unos 10 MB, solo la primera vez)…';
  let lm; try { lm = await cuLm(); } catch (e) { if ($('#cuCarga')) $('#cuCarga').textContent = 'No se pudo cargar el detector (la primera vez necesita internet).'; return; }
  if ($('#cuCarga')) $('#cuCarga').remove();
  CU.ok0 = 0; say(T(CU_VIS[CU.i].ins));
  const paso = () => {
    if (CU.v !== 'cam' || !CU.s || !$('#cuVid')) return;
    const t0 = performance.now(); let L = null;
    try { ({ L } = cuDetecta(lm, vid, false)); } catch {}
    cuChequea(L, vid);
    CU.vivo = setTimeout(paso, Math.max(120, 400 - (performance.now() - t0)));
  };
  paso();
}
function cuChequea(L, vid) {
  const k = CU_VIS[CU.i].k, ck = {}, cv = $('#cuPts'); let msg = '';
  if (cv) { const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    if (L) { g.fillStyle = '#73e2a7'; [0, 11, 12, 23, 24, 25, 26, 27, 28].forEach(i => { g.beginPath(); g.arc(L[i].x * r.width, L[i].y * r.height, 4, 0, 7); g.fill(); }); } }
  if (!L) { ck.entero = 0; msg = 'Colócate dentro de la silueta, de la cabeza a los pies.'; }
  else {
    const P = i => L[i], pie = Math.max(P(29).y, P(30).y, P(31).y, P(32).y), alto = pie - P(0).y;
    const dentro = P(0).y > 0.06 && pie < 0.97 && [0, 11, 12, 23, 24, 27, 28].every(i => P(i).x > 0.03 && P(i).x < 0.97) && [27, 28].some(i => P(i).v > 0.5);
    ck.entero = dentro && alto > 0.55 && alto < 0.9 ? 1 : 0;
    if (!dentro) msg = P(0).y <= 0.06 ? 'Aléjate un poco: la cabeza se sale de la foto.' : pie >= 0.97 ? 'Aléjate un poco o baja el teléfono: los pies se salen de la foto.' : 'Colócate en el centro, dentro de la silueta.';
    else if (alto <= 0.55) msg = 'Acércate un poco a la cámara.';
    else if (alto >= 0.9) msg = 'Aléjate un poco de la cámara.';
    const sw = Math.abs(P(11).x - P(12).x) / (Math.abs((P(23).y + P(24).y) / 2 - (P(11).y + P(12).y) / 2) || 1);
    ck.pos = k === 'la' ? (sw < 0.3 ? 1 : 0) : (sw > 0.42 ? 1 : 0);
    if (!msg && !ck.pos) msg = k === 'la' ? 'Gira hasta quedar de lado, con tu lado derecho hacia la cámara.' : k === 'fr' ? 'Ponte de frente a la cámara.' : 'Ponte de espaldas a la cámara.';
    if (!msg && k !== 'la') { const hw = Math.abs(P(11).x - P(12).x), sep = [[15, 23], [16, 24]].every(([w, hp]) => Math.abs(P(w).x - P(hp).x) > 0.28 * hw);
      if (!sep) msg = 'Separa un poco los brazos del cuerpo, como en la silueta.'; ck.pos = ck.pos && sep ? 1 : 0; }
    const c = [(P(23).x + P(24).x) / 2, (P(23).y + P(24).y) / 2], q = CU.prev; CU.prev = c;
    ck.quieto = q && Math.hypot(c[0] - q[0], c[1] - q[1]) < 0.008 ? 1 : 0;
    if (!msg && !ck.quieto) msg = 'Quédate quieto.';
  }
  const u = CU.ult, nivelOk = !u || performance.now() - u.t > 1500 ? null : Math.abs(u.roll) < 3 && Math.abs(u.pitch) < 8;
  ck.nivel = nivelOk == null ? -1 : nivelOk ? 1 : 0;
  if (!msg && nivelOk === false) msg = Math.abs(u.roll) >= 3 ? 'Endereza el teléfono: está inclinado hacia un lado.' : 'Pon el teléfono vertical, sin inclinarlo hacia delante ni hacia atrás.';
  $$('#cuChecks [data-cuck]').forEach(s => { const v = ck[s.dataset.cuck]; s.className = v === 1 ? 'ok' : v === -1 ? 'na' : ''; s.title = v === -1 ? T('Este teléfono no informa de su inclinación: revísalo a ojo.') : ''; });
  const todo = !msg;
  if (todo) msg = CU.cuenta ? 'No te muevas…' : '¡Bien! No te muevas.';
  const ins = $('#cuIns'); if (ins && ins.textContent !== T(msg)) { ins.textContent = msg; if (!CU.cuenta) say(T(msg)); }
  $('#cuCam')?.classList.toggle('listo', todo);
  if (todo) { if (++CU.ok0 >= 3 && !CU.cuenta) cuCuenta(3, true); }
  else { CU.ok0 = 0; if (CU.cuenta && CU.auto) { clearInterval(CU.tCuenta); CU.cuenta = 0; CU.tCuenta = null; const n = $('#cuCuenta'); if (n) n.textContent = ''; } }
}
function cuCuenta(s, auto) {
  clearInterval(CU.tCuenta); CU.cuenta = s; CU.auto = !!auto; const n = $('#cuCuenta');
  const tic = () => { if (CU.v !== 'cam') return clearInterval(CU.tCuenta);
    if (CU.cuenta <= 0) { clearInterval(CU.tCuenta); CU.tCuenta = null; if (n) n.textContent = ''; return cuDispara(); }
    if (n) n.textContent = CU.cuenta; sonido('toque'); if (CU.cuenta <= 3) say(String(CU.cuenta), true); CU.cuenta--; };
  tic(); CU.tCuenta = setInterval(tic, 1000);
}
async function cuDispara() {
  const vid = $('#cuVid'); if (!vid || !vid.videoWidth) return;
  CU.cuenta = 0; sonido('listo');
  const k = Math.min(1, 1280 / Math.max(vid.videoWidth, vid.videoHeight)), cv = document.createElement('canvas');
  cv.width = Math.round(vid.videoWidth * k); cv.height = Math.round(vid.videoHeight * k); cv.getContext('2d').drawImage(vid, 0, 0, cv.width, cv.height);
  const u = CU.ult && performance.now() - CU.ult.t < 1500 ? { roll: +CU.ult.roll.toFixed(1), pitch: +CU.ult.pitch.toFixed(1) } : null;
  cuParar(); await cuAnaliza(cv, u);
}
async function cuAnaliza(cv, nivel) {
  let lm; try { lm = await cuLm(); } catch { CU.msg = 'No se pudo cargar el detector de postura (la primera vez necesita internet).'; return cuDibuja(); }
  let L = null, M = null, k = CU_VIS[CU.i].k;
  try { ({ L, M } = cuDetecta(lm, cv, true)); } catch { CU.msg = 'No se pudo analizar la foto. Prueba con otra.'; return cuDibuja(); }
  const F = { img: cv.toDataURL('image/jpeg', 0.85), W: cv.width, H: cv.height, L, nivel };
  F.r = L ? cuVista(k, L, M, cv.width, cv.height) : { err: ['No se encontró a ninguna persona en la foto.'] };
  if (nivel && (Math.abs(nivel.roll) >= 3 || Math.abs(nivel.pitch) >= 8)) F.r.err.push('El teléfono estaba inclinado: las líneas pueden salir torcidas.');
  CU.F[CU.i] = F; CU.msg = ''; CU.v = 'rev'; cuDibuja(); scrollTo({ top: 0 });
}
function cuGaleria() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => { const f = inp.files?.[0]; if (!f) return; cuParar();
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = async () => { const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      const c = $('#cuApp'); if (c) c.insertAdjacentHTML('beforeend', `<p class="cuMsg" role="status">${esc(CU.lm ? 'Analizando la foto…' : 'Descargando el detector de postura (unos 10 MB, solo la primera vez) y analizando la foto…')}</p>`);
      await cuAnaliza(cv, null); };
    img.onerror = () => { URL.revokeObjectURL(url); aviso('No se pudo abrir esa imagen.'); };
    img.src = url; };
  inp.click();
}
function cuResultado() {
  const d = CU.dat || cuDatos(), V = CU.F.map(F => F && F.L && F.r?.k ? F.r : null);
  const { m, b } = cuCombina(V, d);
  CU.res = { id: uid(), athlete: athlete().id, date: new Date().toISOString(), m, b, d: { cm: d.cm, kg: d.kg, sexo: d.sexo, edad: d.edad }, n: V.filter(Boolean).length };
  CU.v = 'res'; CU.msg = ''; cuDibuja(); scrollTo({ top: 0 });
}
const cuFigs = () => { try { return JSON.parse(localStorage.getItem(CU_FIG) || '{}') || {}; } catch { return {}; } };
async function cuGuarda() {
  const x = CU.res; if (!x) return; const a = athlete(), yo = cuYo();
  const share = !yo || (perf === 'atleta' && !!coach() && !!$('#cuShare')?.checked);
  const fotos = yo && !cuMenor(x.d) && !!$('#cuFotosK')?.checked;
  if ($('#cuFig')?.checked && x.b) { const fg = cuFigs(); fg[a.id] = { id: x.id, endo: x.b.endo, date: x.date }; localStorage.setItem(CU_FIG, JSON.stringify(fg)); }
  if (fotos) { try { await cuIdbPut(x.id, CU.F.map(F => F ? cuPlano(F) : null)); x.fotos = 1; } catch { CU.msg = 'No se pudieron guardar las fotos en este teléfono.'; } }
  if (share) { const { fotos: _f, ...y } = x; db.tests.push({ ...y, test: 'postura', u: Date.now() }); persist(); refresh(); CU.msg = yo ? 'Guardado y compartido con tu entrenador (solo los números).' : 'Guardado en la ficha del atleta.'; }
  else { cuLocalSet([...cuLocal(), x]); CU.msg ||= 'Guardado solo en este teléfono.'; }
  sonido('guardado'); CU.res = null; CU.F = [null, null, null]; CU.v = 'inicio'; cuDibuja(); scrollTo({ top: 0 });
  if (typeof renderHome === 'function' && mode === 'home') renderHome();
}
// foto para guardar: la imagen, los puntos y las líneas de referencia (sin la silueta ni funciones)
function cuPlano(F) { const r = F.r ? JSON.parse(JSON.stringify(F.r)) : null; return { img: F.img, W: F.W, H: F.H, L: F.L, r }; }
const cuFotoDe = v => !v ? null : typeof v === 'string' ? { img: v } : v;   // las primeras guardaban solo la imagen
// figura de Hoy: endomorfia estimada con fotos, solo si no hay somatotipo medido ni % de grasa (lo decide renderHome)
function cuFigEndo(a) { const f = a && cuFigs()[a.id]; return f && isFinite(f.endo) ? f.endo : null; }
// ---------- fotos guardadas en este teléfono (IndexedDB; nunca salen de aquí) ----------
const cuIdb = () => new Promise((ok, ko) => { if (!window.indexedDB) return ko(new Error('sin IndexedDB'));
  const r = indexedDB.open('impetu-cuerpo', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const cuIdbOp = (modo, f) => cuIdb().then(db2 => new Promise((ok, ko) => { const t = db2.transaction('f', modo), q = f(t.objectStore('f')); t.oncomplete = () => ok(q?.result); t.onerror = () => ko(t.error); }));
const cuIdbPut = (k, v) => cuIdbOp('readwrite', s => s.put(v, k));
const cuIdbGet = k => cuIdbOp('readonly', s => s.get(k));
const cuIdbDel = k => cuIdbOp('readwrite', s => s.delete(k)).catch(() => {});
async function cuFotosGuardadas(id) {
  let A; try { A = await cuIdbGet(id); } catch { return; } const c = $('#cuFotosG'); if (!c) return;
  if (!A) return c.remove();
  A = A.map(cuFotoDe);
  c.innerHTML = A.map((F, i) => F ? `<figure><canvas data-cuvf="${i}"></canvas><figcaption>${CU_VIS[i].n}</figcaption></figure>` : '').join('')
    + `<button class="sm" data-cuborrafotos>${cuIco('no')}Borrar las fotos</button>`;
  c.querySelectorAll('[data-cuvf]').forEach(cv => cuPinta(cv, A[+cv.dataset.cuvf], false));
  c.querySelector('[data-cuborrafotos]').onclick = async () => { if (!await pregunta('¿Borrar las fotos de este teléfono? Los números se quedan.')) return;
    await cuIdbDel(id); const L = cuLocal(), x = L.find(y => y.id === id); if (x) { delete x.fotos; cuLocalSet(L); } if (CU.ver) delete CU.ver.fotos; c.remove(); };
}
// ---------- comparar dos evaluaciones: fotos lado a lado y cuánto cambió cada medida ----------
// [clave, nombre, unidad, decimales, lo bueno es acercarse a 0 (true) o solo informar (false)]
const CU_CMP = [['hom', 'Diferencia de altura de los hombros', 'cm', 1, 1], ['cabA', 'Inclinación de la cabeza', '°', 0, 1], ['pel', 'Diferencia de altura de la cadera', 'cm', 1, 1],
  ['tro', 'Desplazamiento del tronco', 'cm', 1, 1], ['rodI', 'Rodilla izquierda (de frente)', '°', 0, 1], ['rodD', 'Rodilla derecha (de frente)', '°', 0, 1],
  ['cabAd', 'Cabeza adelantada', 'cm', 1, 1], ['homAd', 'Hombros respecto a la cadera', 'cm', 1, 1], ['cadAd', 'Cadera respecto al tobillo', 'cm', 1, 0],
  ['rodL', 'Rodillas de lado', '°', 0, 1], ['mus', 'Diferencia de ancho de los muslos', '%', 0, 1], ['pan', 'Diferencia de ancho de las pantorrillas', '%', 0, 1]];
const CU_CMPB = [['cin', 'Cintura', 'cm', 0], ['cad', 'Cadera', 'cm', 0], ['whtr', 'Cintura / estatura', '', 2], ['grasa', '% de grasa estimado', '%', 0]];
function cuCmpHtml() {
  const L = cuDe(athlete().id), A = L.find(x => x.id === CU.cmp?.[0]), B = L.find(x => x.id === CU.cmp?.[1]);
  if (!A || !B) return '';
  const [an, ah] = new Date(A.date) <= new Date(B.date) ? [A, B] : [B, A], dt = x => new Date(x.date).toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' });
  const sel = (k, v) => `<select data-cucmp="${k}" aria-label="${k ? 'Evaluación más reciente' : 'Evaluación anterior'}">${L.map(x => `<option value="${x.id}"${x.id === v.id ? ' selected' : ''}>${dt(x)}</option>`).join('')}</select>`;
  let h = `<div class="cuHero sm"><span class="cuOrb">${cuIco('comparar')}</span><div><small>Comparar evaluaciones</small><h2>Antes y ahora</h2>`
    + `<p>Las fotos y las medidas de dos días, lado a lado. Para que la comparación valga, usa la misma ropa, la misma luz y el teléfono en el mismo sitio.</p></div></div>`
    + `<div class="cuCmpSel"><label>Antes${sel(0, an)}</label><label>Ahora${sel(1, ah)}</label></div>`
    + `<div id="cuCmpF"></div>`;
  const ff = (k, v, u, d) => isFinite(v) ? `${fx(k[4] ? Math.abs(v) : v, d)}${u === '°' ? '°' : u ? ' ' + u : ''}` : '—';
  const fil = CU_CMP.filter(k => isFinite(an.m[k[0]]) || isFinite(ah.m[k[0]])).map(k => {
    const a = an.m[k[0]], b = ah.m[k[0]], ok = isFinite(a) && isFinite(b), dif = ok ? Math.abs(b) - Math.abs(a) : NaN, um = k[2] === 'cm' ? 0.5 : k[2] === '%' ? 2 : 1.5;
    const ev = !ok || !k[4] ? '' : dif <= -um ? 'mejor' : dif >= um ? 'peor' : 'igual';
    return `<tr class="${ev}"><td>${esc(k[1])}</td><td>${ff(k, a, k[2], k[3])}</td><td><b>${ff(k, b, k[2], k[3])}</b></td><td>${ev === 'mejor' ? cuIco('baja') + '<span>Mejor</span>' : ev === 'peor' ? cuIco('sube') + '<span>Más diferencia</span>' : ev ? cuIco('igual') + '<span>Igual</span>' : ok && Math.abs(b - a) < um ? cuIco('igual') + '<span>Igual</span>' : ok ? `<span>${b > a ? '+' : ''}${ff(k, b - a, k[2], k[3])}</span>` : ''}</td></tr>`; }).join('');
  h += `<h3 class="cuH3">Postura</h3><div class="cuTW"><table class="cuCmpT"><thead><tr><th>Medida</th><th>${dt(an)}</th><th>${dt(ah)}</th><th>Cambio</th></tr></thead><tbody>${fil}</tbody></table></div>`
    + `<p class="mut cuPeq">«Mejor» quiere decir más cerca de lo habitual (más recto o más simétrico). Los cambios menores que el margen de error (unos 0,5 cm o 1–2°) cuentan como «Igual».</p>`;
  if (an.b || ah.b) h += `<h3 class="cuH3">Forma del cuerpo <small class="mut">(estimación)</small></h3><div class="cuTW"><table class="cuCmpT"><thead><tr><th>Medida</th><th>${dt(an)}</th><th>${dt(ah)}</th><th>Cambio</th></tr></thead><tbody>`
    + CU_CMPB.map(([k, n, u, d]) => { const a = an.b?.[k], b = ah.b?.[k], dv = isFinite(a) && isFinite(b) ? b - a : NaN;
      return `<tr><td>${esc(n)}</td><td>${isFinite(a) ? fx(a, d, u) : '—'}</td><td><b>${isFinite(b) ? fx(b, d, u) : '—'}</b></td><td>${isFinite(dv) ? (dv > 0 ? '+' : '') + fx(dv, d, u) : ''}</td></tr>`; }).join('')
    + `</tbody></table></div><p class="mut cuPeq">La cintura y el % de grasa estimados con fotos tienen un margen de unos ±3–5 cm y ±5 puntos: mira la tendencia de varias evaluaciones, no un solo cambio.</p>`;
  return h + `<div class="cuBtns"><button data-cuvolver>Volver</button></div>`;
}
async function cuCmpFotos() {
  const c = $('#cuCmpF'); if (!c) return; const L = cuDe(athlete().id), X = CU.cmp.map(id => L.find(x => x.id === id)).sort((a, b) => new Date(a.date) - new Date(b.date));
  let P; try { P = await Promise.all(X.map(x => cuIdbGet(x.id))); } catch { P = [null, null]; }
  P = P.map(A => A ? A.map(cuFotoDe) : null);
  if (!P[0] && !P[1]) { c.innerHTML = '<p class="mut cuPeq">No hay fotos guardadas en este teléfono para estas evaluaciones: se comparan solo los números.</p>'; return; }
  c.innerHTML = [0, 1, 2].filter(i => P[0]?.[i] || P[1]?.[i]).map(i => `<h3 class="cuH3">${CU_VIS[i].n}</h3><div class="cuCmpFila">`
    + [0, 1].map(j => `<figure>${P[j]?.[i] ? `<canvas data-cucf="${j}-${i}"></canvas>` : '<div class="cuSinFoto">Sin foto</div>'}<figcaption>${j ? 'Ahora' : 'Antes'}</figcaption></figure>`).join('') + '</div>').join('')
    + (!P[0] || !P[1] ? '<p class="mut cuPeq">Una de las dos evaluaciones no tiene fotos guardadas en este teléfono.</p>' : '');
  c.querySelectorAll('[data-cucf]').forEach(cv => { const [j, i] = cv.dataset.cucf.split('-').map(Number); cuPinta(cv, P[j][i], false); });
}
