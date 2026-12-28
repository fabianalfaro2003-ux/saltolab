// ---------- Lo entrenado de verdad: registro de series, planeado frente a hecho e informe de cada etapa ----------
// 1. Registro de series: en la sesión guiada el atleta anota kilos, repeticiones y cuántas le sobraban (repeticiones en reserva,
//    Zourdos 2016; Helms 2016) y la app calcula el peso de la próxima sesión. Sube cuando completó todas las series con la reserva
//    pedida: 5 kg en piernas y 2,5 en el tren superior, nunca más del 10 % (ACSM 2009: del 2 al 10 %).
// 2. Planeado frente a hecho (Equipo › Resumen de la semana): a quién le falta la sesión y quién entrenó más duro o más suave.
// 3. ¿Funcionó la etapa? (Entrenador › Plan): qué cambió de verdad en saltos, velocidad y fuerza al cerrar cada etapa.
// Las series van dentro de la propia sesión (session.ej = [{ ex, k?, p: [series, rep mín, rep máx, reserva, kg], s: [[kg, n, reserva, rep pedidas?]] }]):
// así viajan con la sesión que ya se sincroniza, sin tipos nuevos ni cambios en el servidor. app.js las limpia (ejLimpia).
// La sesión a medias queda en este teléfono (saltolab_gs), una por atleta: cerrar la app no pierde las series.
// Usa de app.js: $, $$, esc, fx, db, athlete, crew, uid, persist, refresh, dayKey, planId, rmOf, exKey, CALC, readiness, injActive, enfActiva, metrics,
// dailyBest, relOf, GS, gsDraw, gsReloj, mmss, T, LANG, LOC, TOOLS; de entreno.js: eD, eMas, eLunes, eFecha, entSt, entGenCache, entObjetivo, entBl, ENT_FASES;
// de gym.js: GYM_*; de salud.js: salUlt, salEstado.
const srL = (...a) => a[{ es: 0, en: 1, pt: 2 }[LANG] ?? 0] ?? a[0];
const srIc = (k, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const srN = ex => esc(typeof T === 'function' ? T(ex) : ex);
const srKg = x => fx(x, x % 1 ? (x * 10 % 1 ? 2 : 1) : 0, 'kg'), srNum = x => fx(x, x % 1 ? (x * 10 % 1 ? 2 : 1) : 0);
const srUd = (k, n) => k === 's' ? 's' : k === 'm' ? 'm' : n === 1 ? srL('rep.', 'rep', 'rep.') : srL('rep.', 'reps', 'rep.');
const srMedia = L => L.reduce((s, x) => s + x, 0) / L.length;
const srSig = (x, d, u = '') => `${x > 0 ? '+' : x < 0 ? '−' : ''}${fx(Math.abs(x), d, u)}`;

// ---------- qué se pide en cada ejercicio ----------
// ejercicios que normalmente van sin peso: el peso queda escondido detrás de «Añadir peso»
const SR_SIN = new Set(['Plancha', 'Plancha lateral', 'Sentadilla isométrica en pared', 'Nórdico', 'Copenhagen', 'Dead bug', 'Bird dog', 'Rueda abdominal', 'Elevación de piernas colgado', 'Elevación de talones',
  'Rotación externa con banda', 'Face pull', 'Press Pallof', 'Puente de glúteos', 'Lanzamiento de balón medicinal', 'Saltos al cajón', 'Sentadilla con salto', 'Salto horizontal', 'Saltos a la comba', 'Saltitos de tobillo', 'Drop jump', 'Zancada hacia atrás',
  'Zancada lateral', 'Curl femoral deslizante', 'Remo con banda', 'Curl de bíceps con banda', 'Extensión de tríceps con banda', 'Elevación de puntas de pie', 'Paso lateral con banda']);
const srPat = ex => (typeof GYM_EJ === 'object' && Object.entries(GYM_EJ).find(([, m]) => m && Object.values(m).flat().includes(ex))?.[0])
  || (/salto|cargada|arranque|push press|lanzamiento|swing/i.test(ex) ? 'pot' : /sentadilla|prensa|zancada|cuádri|rodilla|subida/i.test(ex) ? 'rodilla' : /muerto|puente|hip|glút|femoral|nórdico|isquio/i.test(ex) ? 'cadera'
    : /press|flexion|fondos|empuj/i.test(ex) ? 'empuje' : /remo|domin|jal[oó]n|tir[oó]n|curl/i.test(ex) ? 'tiron' : '');
// «4 × 5», «3 × 6–10», «4 × 12-10-8-6», «3 × 30 s»… → series, repeticiones de cada una y tope del rango
function srT(ex, sets, reps, o = {}) {
  const x = String(reps ?? '').replace(/\(.*$/, ''), k = /\d\s*s\b/i.test(x) ? 's' : /\d\s*m\b/i.test(x) ? 'm' : 'r';
  const L = (x.match(/\d+(?:\s*[–-]\s*\d+)*/)?.[0] ?? '10').split(/[–-]/).map(n => parseInt(n)).filter(n => n > 0); if (!L.length) L.push(10);
  const n = Math.max(1, Math.min(12, Math.round(sets) || 1)); let R, hi = 0;
  if (o.R) R = o.R.slice(0, 12);
  else if (L.length > 2 || L.length === 2 && n === 2 && L[0] > L[1]) R = Array.from({ length: n }, (_, i) => L[i] ?? L.at(-1));
  else { R = Array(n).fill(Math.min(...L)); if (L.length === 2) hi = Math.max(...L); }
  const nk = SR_SIN.has(ex) || k === 's' ? 1 : 0, pc = typeof GYM_PC === 'object' && GYM_PC.has(ex) ? 1 : 0;
  return { ex: String(ex).slice(0, 40), k, n: R.length, R, hi, q: o.q == null ? null : Math.max(0, Math.min(5, Math.round(o.q))), P: o.P?.some(Boolean) ? o.P : null, rm: o.rm || 0, rmD: o.rmD || '', d: o.d ?? 120, dg: o.dg, g: o.g, nk, pc };
}
// 1RM guardado para un ejercicio, con su fecha
function srRm(a, ex) { const r = typeof rmOf === 'function' ? rmOf(a.id, ex) : null; return r ? { rm: r.kg, rmD: r.date } : {}; }
// paso de una rutina del planificador [ejercicio, series, repeticiones, % del 1RM]
const srQ = rpe => Math.max(1, Math.min(4, 10 - (rpe || 8)));
const srRt = (a, [ex, s, r, pc], rpe) => {
  const q = srPat(ex) === 'pot' || SR_SIN.has(ex) ? null : srQ(rpe), t = srT(ex, s, r, { q, P: pc ? Array(Math.max(1, s)).fill(pc) : null, ...srRm(a, ex), d: 120 });
  // repeticiones distintas por serie (pirámide, oleada): la rutina guarda solo el % de la serie más pesada, la de menos repeticiones.
  // Las demás bajan lo que corresponde a sus repeticiones, como en Gimnasio (antes todas salían con el % más alto)
  if (t.P && typeof gymBrz === 'function' && new Set(t.R).size > 1) { const mn = Math.min(...t.R), rr = q ?? 2; t.P = t.R.map(x => Math.max(40, pc - (gymBrz(mn, rr) - gymBrz(x, rr)))); }
  return t;
};
// paso de la sesión explicada del Entrenador: [ejercicio, «4 × 8 (≈70 % del 1RM)», descanso]
function srTxt(a, [ex, d, desc], rpe) {
  const m = /^(\d+) ×\s*(.+)$/.exec(d || ''); if (!m) return null; const p = /(\d+)(?:–\d+)? % del 1RM/.exec(d), x = srRt(a, [ex, +m[1], m[2], p ? +p[1] : 0], rpe); x.d = desc || 60; return x;
}
// paso de la rutina de gimnasio (gym.js), con sus series, superseries y circuitos
function srGym(a, e, sig) {
  const rm = typeof gymRm === 'function' ? gymRm(a, e) : 0, base = GYM_RMX[e.ex]?.[0] || e.k, L = [e.ex, base].filter(Boolean).map(x => rmOf(a.id, x)?.date).filter(Boolean).sort(), pct = GYM_RMX[e.ex]?.[1] || e.pct;
  return srT(e.ex, e.s, e.r, { q: e.rol === 'acc' || e.rol === 'pot' ? null : e.rir, R: e.ser?.map(x => x.r), P: rm ? (e.ser?.some(x => x.p) && e.k ? e.ser.map(x => x.p) : pct ? Array(e.s).fill(pct) : null) : null,
    rm: rm || 0, rmD: L.at(-1) || '', d: e.d, dg: e.sup?.endsWith('1') ? 30 : e.cir ? 20 : undefined, g: e.sup ? 's' + e.sup[0] : e.cir ? 'c' : e.c2 ? 'x' : undefined });
}

// ---------- lo que ya hizo ----------
function srHist(aid, ex) {   // de la más reciente a la más antigua
  const k = exKey(srAlias(ex)); return db.sessions.filter(s => s.athlete === aid && Array.isArray(s.ej)).flatMap(s => s.ej.filter(e => e.s?.length && exKey(srAlias(e.ex)) === k).map(e => ({ d: s.date, e }))).sort((x, y) => x.d < y.d ? 1 : -1);
}
const srAlias = ex => ex === 'Sentadilla trasera' ? 'Sentadilla' : ex;
// 1RM estimado de una serie: kilos y repeticiones que habría podido hacer (hechas + en reserva). Con más de 10 deja de ser fiable
const srE1 = ([kg, n, q]) => kg > 0 && n > 0 && n + (q ?? 0) <= 10 ? CALC.oneRM(kg, n + (q ?? 0)) : 0;
const srE1Ses = e => e.k ? 0 : Math.max(0, ...e.s.map(srE1));
// series con fuerza relevante: marcas para Progreso (reg: no van a la IA; est: estimadas, no son marcas personales)
function srMarcas(id, D) {
  const R = {}, M = {};
  (D.sessions || []).filter(s => s.athlete === id && Array.isArray(s.ej)).forEach(s => s.ej.forEach(e => { const v = srE1Ses(e); if (v) (R[srAlias(e.ex)] ??= []).push({ date: s.date, v }); }));
  (D.tests || []).filter(x => x.athlete === id && x.test === 'rm1' && x.kg > 0).forEach(x => (M[x.ex] ??= []).push({ date: x.date, v: x.kg }));
  const f = (O, n, est) => Object.entries(O).map(([ex, items]) => ({ label: `${n}: ${ex}`, items, get: x => x.v, up: true, unit: 'kg', dec: 1, reg: true, est }));
  return [...f(M, 'Test de 1RM', false), ...f(R, '1RM estimado', true)];
}

// ---------- qué frena la subida de peso hoy ----------
// para: no se propone peso (salud, lesión en esa zona). fija: se repite, como mucho, el último peso
function srFreno(a, ex) {
  const yo = perf === 'atleta', s = typeof salEstado === 'function' ? salEstado(salUlt(a.id))[0] : 'ok', I = db.injuries.filter(x => x.athlete === a.id && injActive(x));
  if (s === 'med') return { para: 1, t: srL('El cuestionario de salud pide consultar a un médico antes de entrenar fuerte: hoy no se proponen kilos.', 'The health questionnaire says to see a doctor before hard training: no weights are suggested today.', 'O questionário de saúde pede consultar um médico antes de treinar forte: hoje não sugerimos cargas.') };
  if (I.some(x => x.zone === 'Cabeza')) return { para: 1, t: srL('Hay un golpe en la cabeza registrado: nada de fuerza hasta que un médico lo autorice.', 'There is a head injury on record: no strength work until a doctor clears it.', 'Há uma pancada na cabeça registrada: nada de força até um médico liberar.') };
  const p = srPat(ex), z = I.find(x => { const [P, X] = GYM_LES[x.zone] || [[], []]; return P.includes(p) || X.includes(ex); });
  if (z) return { para: 1, t: srL('Hay una lesión activa en una zona que este ejercicio carga. Lo más prudente es saltarlo y seguir lo que diga el médico o fisioterapeuta.', 'There is an active injury in an area this exercise loads. The safest choice is to skip it and follow the doctor or physio.', 'Há uma lesão ativa em uma região que este exercício exige. O mais prudente é pular e seguir o médico ou fisioterapeuta.') };
  if (db.tests.some(x => x.athlete === a.id && enfActiva(x))) return { fija: 1, t: srL('Hay una enfermedad registrada: hoy no se sube.', 'An illness is on record: no increase today.', 'Há uma doença registrada: hoje não se aumenta.') };
  if (I.length) return { fija: 1, t: srL('Con una lesión activa no se sube de peso.', 'No increases while an injury is active.', 'Com uma lesão ativa não se aumenta a carga.') };
  if (s === 'sin') return { fija: 1, t: srL('Falta el cuestionario de salud: hasta entonces no se sube de peso.', 'The health questionnaire is missing: no increases until it is answered.', 'Falta o questionário de saúde: até lá não se aumenta a carga.') };
  const f = typeof entFaseDe === 'function' ? entFaseDe(a, dayKey(Date.now())) : null;
  if (f?.desc || f?.f === 'T' || f?.f === 'X') return { fija: 1, t: f.desc ? srL('Semana de descarga: mismo peso, menos series.', 'Deload week: same weight, fewer sets.', 'Semana de descarga: mesma carga, menos séries.') : f.f === 'T' ? srL('Puesta a punto: mismo peso, menos series.', 'Taper: same weight, fewer sets.', 'Polimento: mesma carga, menos séries.') : srL('Semana de transición: hoy no se sube.', 'Transition week: no increase today.', 'Semana de transição: hoje não se aumenta.') };
  if (readiness(a.id).lv <= 1) return { fija: 1, t: yo ? srL('Hoy llegas por debajo de lo normal: repite el peso.', 'You’re below your normal today: repeat the weight.', 'Hoje você está abaixo do normal: repita a carga.') : srL('Hoy llega por debajo de lo normal: que repita el peso.', 'Below their normal today: repeat the weight.', 'Hoje está abaixo do normal: que repita a carga.') };
  return null;
}
const srRed = (x, p = 2.5) => Math.floor(x / p + 1e-6) * p;
// ¿cumplió? c: todas las series con sus repeticiones; r: con la reserva pedida; m: le sobraron 2 o más de lo pedido en todas; t: llegó al tope del rango; f: series que se quedaron 2 o más por debajo
function srCumple(e) {
  const [n, lo, hi, q] = e.p || [e.s.length, 0, 0, null], pide = s => s[3] ?? lo, S = e.s;
  return { c: S.length >= n && S.every(s => s[1] >= pide(s)), r: S.every(s => s[2] == null || q == null || s[2] >= q), m: q != null && S.every(s => s[2] != null && s[2] >= q + 2),
    t: !hi || S.every(s => s[1] >= hi), mas: S.every(s => s[1] >= pide(s) + 2), f: S.filter(s => s[1] <= pide(s) - 2).length };
}
// el peso de hoy para cada serie, y por qué. cls: sube · igual · baja · rm (del 1RM) · nuevo (sin datos) · para
function srProx(a, t) {
  const nino = +a.age > 0 && +a.age < 12, menor = !esAdulto(a), H = srHist(a.id, t.ex), L = H[0], fr = srFreno(a, t.ex), O = { R: t.R.slice(), K: Array(t.n).fill(null), fr, L, nino, menor };
  const di = (cls, why) => Object.assign(O, { cls, why });
  if (menor && t.k === 'r' && !t.nk && !t.pc && !nino) O.R = O.R.map(r => Math.max(5, r));   // menores: al menos 5 repeticiones por serie
  if (fr?.para) return di('para', fr.t);
  const reps = () => {   // sin peso (o niño): progresa en repeticiones
    O.K = O.K.map((_, i) => nino ? 0 : L?.e.s[i]?.[0] ?? L?.e.s.at(-1)[0] ?? 0);
    if (!L) return di('nuevo', '');
    const c = srCumple(L.e), u = i => L.e.s[i]?.[1] ?? L.e.s.at(-1)[1];
    if (t.q == null || t.k !== 'r') { O.R = O.R.map((r, i) => Math.max(r, Math.min(u(i), t.k === 'r' ? r + 5 : r * 1.5))); return di('igual', ''); }
    if (c.c && c.r && !fr) { O.R = O.R.map((r, i) => Math.min(Math.max(r, u(i) + 1), r + 6)); return di('sube', srL('Salieron todas las series: hoy, 1 repetición más en cada una.', 'Every set came out: today, 1 more rep in each.', 'Saíram todas as séries: hoje, 1 repetição a mais em cada uma.')); }
    return di('igual', fr?.t || '');
  };
  if (nino) return reps();
  if (t.k !== 'r' || t.nk || t.pc && !(L?.e.s.some(s => s[0] > 0))) return reps();
  const rmKg = i => { const p = t.P?.[i] ?? t.P?.at(-1); return t.rm && p ? Math.round(t.rm * Math.min(p, menor ? 80 : 100) / 100 / 2.5) * 2.5 : null; };
  const conRm = t.rm && t.P, vale = L && L.e.s.some(s => s[0] > 0);
  if (!vale || conRm && t.rmD > L.d) {   // sin historial, o con un 1RM medido después de la última vez
    if (!conRm) return di('nuevo', srL('La primera vez, elige un peso con el que te sobren las repeticiones pedidas. Desde ahí la app calcula el siguiente.', 'The first time, choose a weight that leaves the reps in reserve asked for. From there the app works out the next one.', 'Na primeira vez, escolha uma carga em que sobrem as repetições pedidas. A partir daí o app calcula a próxima.'));
    O.K = O.K.map((_, i) => rmKg(i)); if (fr?.fija && vale) { const u = Math.max(...L.e.s.map(s => s[0])); O.K = O.K.map(k => Math.min(k, u)); }
    return di('rm', srL(`Calculado con el 1RM guardado (${srKg(t.rm)}).`, `Worked out from the saved 1RM (${srKg(t.rm)}).`, `Calculado com o 1RM salvo (${srKg(t.rm)}).`));
  }
  const e = L.e, [, lo, hi] = e.p || [0, 0, 0], ped = i => e.s[i]?.[3] ?? lo, dias = Math.round((Date.now() - Date.parse(L.d)) / 864e5);
  const igual = O.R.every((r, i) => r === (e.s[i] ? ped(i) : ped(e.s.length - 1))) && (hi || 0) === (t.hi || 0), var_ = new Set(O.R).size > 1;
  const kg = i => { if (var_) return e.s[i]?.[0] ?? e.s.at(-1)[0]; const W = e.s.map(s => s[0]).sort((x, y) => x - y); return W[W.length >> 1]; };   // mismas repeticiones: el peso de la mayoría de las series
  let K = O.K.map((_, i) => kg(i)); const top = Math.max(...K);
  const pierna = ['rodilla', 'cadera'].includes(srPat(t.ex)) && !GYM_UNI[t.ex] && !/mancuerna|goblet|pesa rusa/i.test(t.ex), lim = x => x <= top * .1 + 1e-6;
  // tope de los menores: 80 % de su 1RM, medido o estimado con sus series
  const tope = () => { if (!menor) return; const r = t.rm || Math.max(0, ...H.slice(0, 6).map(h => srE1Ses(h.e))); if (!r) return; const mx = Math.max(2.5, srRed(r * .8)); if (O.K.some(k => k > mx)) { O.K = O.K.map(k => Math.min(k, mx)); O.why = srL('Tope de los menores de 18: el 80 % de su máximo.', 'Under-18 limit: 80% of their maximum.', 'Limite dos menores de 18: 80 % do máximo.'); if (O.cls === 'sube') O.cls = 'igual'; } };
  const pon = (cls, f, why) => { O.K = K.map(f); di(cls, why); tope(); return O; };
  if (!igual) {   // hoy se piden otras repeticiones: el peso sale de lo que levantó la última vez
    const r1 = Math.max(0, ...H.filter(h => Date.now() - Date.parse(h.d) < 42 * 864e5).slice(0, 3).map(h => srE1Ses(h.e))), q = t.q ?? 2;
    if (!r1) return conRm ? pon('rm', (_, i) => rmKg(i), srL(`Calculado con el 1RM guardado (${srKg(t.rm)}).`, `Worked out from the saved 1RM (${srKg(t.rm)}).`, `Calculado com o 1RM salvo (${srKg(t.rm)}).`)) : pon('igual', k => k, srL('Hoy cambian las repeticiones: ajusta el peso para que te sobren las pedidas.', 'The reps change today: adjust the weight so the reserve asked for is left.', 'Hoje mudam as repetições: ajuste a carga para sobrarem as pedidas.'));
    return pon('igual', (_, i) => { const x = srRed(r1 / CALC.oneRM(1, Math.min(20, O.R[i] + q))) || 2.5; return fr?.fija ? Math.min(x, Math.max(top, 2.5)) : x; }, fr?.t || srL('Hoy se piden otras repeticiones: el peso sale de lo levantado la última vez.', 'Different reps today: the weight comes from what was lifted last time.', 'Hoje são outras repetições: a carga sai do que foi levantado na última vez.'));
  }
  if (dias > 28) return pon('baja', k => srRed(k * .9) || k, srL(`Hace ${dias} días del último: empieza un 10 % más suave.`, `It’s been ${dias} days since the last one: start 10% lighter.`, `Faz ${dias} dias do último: comece 10 % mais leve.`));
  const c = srCumple(e), ant = H[1], falloDos = !c.c && ant && !srCumple(ant.e).c && Math.max(...ant.e.s.map(s => s[0])) === Math.max(...e.s.map(s => s[0]));
  if (c.f >= Math.ceil(e.s.length / 2) || falloDos) return pon('baja', k => Math.min(srRed(k * .95), k - 2.5) > 0 ? Math.min(srRed(k * .95), k - 2.5) : k, srL('No salieron las repeticiones pedidas: baja un poco y vuelve a subir desde ahí.', 'The reps asked for didn’t come out: go a little lighter and build up again.', 'As repetições pedidas não saíram: baixe um pouco e volte a subir a partir daí.'));
  if (!c.c || !c.r) return pon('igual', k => k, fr?.t || (!c.c ? srL('Repite el peso hasta completar todas las series.', 'Repeat the weight until every set is complete.', 'Repita a carga até completar todas as séries.') : srL('Salió, pero más justo de lo pedido: repite el peso.', 'It came out, but closer to the limit than asked: repeat the weight.', 'Saiu, mas mais perto do limite do que o pedido: repita a carga.')));
  if (fr?.fija) return pon('igual', k => k, fr.t);
  if (t.hi && !c.t) { O.R = O.R.map((r, i) => Math.min(t.hi, Math.max(r, (e.s[i]?.[1] ?? r) + 1))); return pon('igual', k => k, srL(`Mismo peso y 1 repetición más. Al llegar a ${t.hi} en todas, sube.`, `Same weight and 1 more rep. When you reach ${t.hi} in every set, go up.`, `Mesma carga e 1 repetição a mais. Ao chegar a ${t.hi} em todas, aumente.`)); }
  if (t.q == null) return pon('igual', k => k, srL('Ejercicio de potencia: mismo peso mientras la barra suba rápido. Súbelo solo si tu entrenador lo indica.', 'Power exercise: same weight while the bar moves fast. Raise it only if your coach says so.', 'Exercício de potência: mesma carga enquanto a barra subir rápido. Aumente só se o seu treinador indicar.'));
  let p = pierna && lim(5) ? 5 : 2.5; if (c.m && !menor && lim(p * 2)) p *= 2;
  if (!lim(p)) {   // pesos ligeros: 2,5 kg ya es mucho; primero 2 repeticiones más y luego el salto más pequeño
    if (!c.mas) { O.R = O.R.map((r, i) => Math.min(r + 2, (e.s[i]?.[1] ?? r) + 1)); return pon('igual', k => k, srL('Con poco peso, primero suma repeticiones: 1 más en cada serie.', 'With light weights, add reps first: 1 more in each set.', 'Com pouca carga, primeiro some repetições: 1 a mais em cada série.')); }
    p = top < 12 ? 1 : 2.5; }
  return pon('sube', k => k > 0 ? k + p : k, srL(`Salieron todas las series con la reserva pedida: +${srKg(p)}.`, `Every set came out with the reserve asked for: +${srKg(p)}.`, `Saíram todas as séries com a reserva pedida: +${srKg(p)}.`));
}

// ---------- la sesión a medias, guardada en el teléfono ----------
const SR_KEY = 'saltolab_gs';
const srLee = () => { try { const o = JSON.parse(localStorage.getItem(SR_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const srEs = G => !!G?.S?.some(s => s[5]);   // sesión con series que anotar
const srSeries = G => Object.values(G?.R || {}).reduce((n, L) => n + L.length, 0);
function srGuarda(G = GS) {
  if (!srEs(G)) return; const o = srLee(), { iv, live, ...x } = G; x.v = 1; G.ult = x.ult = Date.now(); o[G.aid] = x;
  try { localStorage.setItem(SR_KEY, JSON.stringify(o)); } catch (e) { if (typeof logErr === 'function') logErr('sesión a medias: ' + e.message); }
}
function srOlvida(aid) { const o = srLee(); delete o[aid]; Object.keys(o).length ? localStorage.setItem(SR_KEY, JSON.stringify(o)) : localStorage.removeItem(SR_KEY); }
// al empezar otra sesión: si ese atleta tiene una a medias con series anotadas, se abre esa (la de otro día, en la pantalla de guardar)
function srPend(a) {
  if (GS && GS.aid !== a.id && srEs(GS)) { srGuarda(); clearInterval(GS.iv); GS = null; }
  const x = GS?.aid === a.id && srEs(GS) ? GS : srLee()[a.id]; if (!x || !srSeries(x)) { if (x && x !== GS) srOlvida(a.id); return false; }
  if (GS !== x) { GS = x; const hueco = Date.now() - (x.ult || Date.now()); if (hueco > 20 * 6e4) x.t0 += hueco; }   // el rato con la app cerrada no cuenta como entrenamiento
  if (GS.day !== dayKey(Date.now())) GS.i = GS.S.length; gsAbre(); return true;
}
const srMedias = () => { const o = srLee(); if (GS && srEs(GS)) o[GS.aid] = GS; return Object.values(o).filter(x => srSeries(x) && db.athletes.some(a => a.id === x.aid)); };
function srMediasHtml(aid) {
  const L = srMedias().filter(x => !aid || x.aid === aid); if (!L.length) return '';
  return L.map(x => { const n = srSeries(x), hoy = x.day === dayKey(Date.now()), nm = db.athletes.find(a => a.id === x.aid).name, otro = esCoach();
    return `<div class="srMed" translate="no">${srIc('pausa')}<div><b>${srL('Sesión a medias', 'Unfinished session', 'Sessão pela metade')}${otro ? ` · ${esc(nm)}` : ''}</b><span>${hoy ? srL('Hoy', 'Today', 'Hoje') : esc(eFecha(x.day))} · ${n} ${n === 1 ? srL('serie anotada', 'set logged', 'série anotada') : srL('series anotadas', 'sets logged', 'séries anotadas')}</span></div><button class="mark set" data-srsig="${esc(x.aid)}">${hoy ? srL('Seguir', 'Continue', 'Continuar') : srL('Terminar', 'Finish', 'Terminar')}</button></div>`; }).join('');
}

// ---------- pantalla de un ejercicio: un toque por serie ----------
function srBorrador(G, i = G.i) {   // lo que sale puesto en la serie que toca
  G.R ??= {}; G.D ??= {}; G.X ??= {}; const t = G.S[i][5], a = db.athletes.find(x => x.id === G.aid) || athlete(), R = G.R[i] ??= [];
  const x = G.X[i] ??= (({ K, R, cls, why, nino, menor, fr, L }) => ({ K, R, cls, why, nino, menor, para: fr?.para ? 1 : 0, L: L ? { d: L.d, s: L.e.s } : null }))(srProx(a, t));
  const j = G.ed ?? R.length, ult = R.at(-1), plan = x.K[j] ?? x.K.at(-1);
  // si hoy cambió el peso a mano, la siguiente serie sigue con el cambio
  if (!G.D[i]) { const dif = ult && x.K[R.length - 1] != null ? ult[0] - x.K[R.length - 1] : 0; G.D[i] = { kg: ult ? (plan != null ? Math.max(0, plan + dif) : ult[0]) : plan, n: x.R[j] ?? x.R.at(-1), q: t.q }; }
  return { t, a, R, x, j, D: G.D[i] };
}
const srSerieTxt = (t, [kg, n, q]) => `${kg > 0 ? `<b>${srKg(kg)}</b> × ` : ''}<b>${n}</b> ${srUd(t.k, n)}${q != null ? ` · ${srL('sobraban', 'left', 'sobravam')} ${q >= 5 ? '5+' : q}` : ''}`;
function srPide(t, x) {
  const R = x.R, r = new Set(R).size > 1 ? R.join('-') : t.hi ? `${t.R[0]}–${t.hi}` : R[0];
  return `<b>${t.n} × ${r}${t.k !== 'r' ? ' ' + t.k : ''}</b>${t.q != null ? ` · ${srL(`que te sobren ${t.q}`, `with ${t.q} left in reserve`, `com ${t.q} sobrando`)}` : ''}`;
}
function srPasoHtml(G) {
  const { t, R, x, j, D } = srBorrador(G), ed = G.ed != null, fin = !ed && R.length >= t.n && !G.otra, sinKg = x.nino || (t.nk || t.pc) && !(D.kg > 0) && !G.kgOn;
  const paso = (id, v, txt, st) => `<div class="srSt"><small>${txt}</small><div><button type="button" data-srm="${id}:-${st}" aria-label="${srL('Menos', 'Less', 'Menos')}">−</button><input id="sr_${id}" inputmode="decimal" autocomplete="off" value="${v == null ? '' : srNum(v)}" placeholder="—" aria-label="${txt}"><button type="button" data-srm="${id}:${st}" aria-label="${srL('Más', 'More', 'Mais')}">+</button></div></div>`;
  const lbl = t.pc ? srL('Peso añadido (kg)', 'Added weight (kg)', 'Peso extra (kg)') : /mancuernas|granjero/i.test(t.ex) ? srL('Kilos en cada mano', 'Kilos in each hand', 'Quilos em cada mão') : srL('Kilos', 'Kilos', 'Quilos');
  const cls = { sube: ['sube', 'ag'], baja: ['baja', 'aw'], igual: ['igual', ''], rm: ['pesa', ''], nuevo: ['nota', ''], para: ['alerta', 'aw'] }[x.cls] ?? ['nota', ''], bajo = D.kg > 0 && D.kg < 25 ? 1 : 2.5;
  const h = `<div class="srCaja" translate="no"><p class="srPide">${srPide(t, x)}</p>`
    + (x.why ? `<p class="srWhy ${x.cls}">${srIc(cls[0], cls[1])}<span>${esc(x.why)}</span></p>` : '')
    + (x.L && !R.length ? `<p class="mut srUlt">${srL('La última vez', 'Last time', 'Última vez')} (${esc(eFecha(dayKey(x.L.d)))}): ${x.L.s.map(s => `${s[0] > 0 ? srNum(s[0]) + '×' : ''}${s[1]}`).join(' · ')}</p>` : '')
    + (R.length ? `<ol class="srHe">${R.map((s, k) => `<li${G.ed === k ? ' class="ed"' : ''}><button type="button" data-sred="${k}" aria-label="${srL('Corregir la serie', 'Edit set', 'Corrigir a série')} ${k + 1}"><i>${k + 1}</i><span>${srSerieTxt(t, s)}</span>${srIc('editar')}</button></li>`).join('')}</ol>` : '')
    + (G.end || G.rest ? `<div class="srDesc${G.end ? '' : ' fin'}" id="srDesc" role="timer"><span>${srL('Descanso', 'Rest', 'Descanso')}</span><b id="gsCd">${G.end ? mmss(Math.max(0, (G.end - Date.now()) / 1000)) : ''}</b><em>${srL('¡A por la siguiente!', 'Time for the next one!', 'Vamos à próxima!')}</em><button type="button" id="srSalta">${srL('Saltar', 'Skip', 'Pular')}</button></div>` : '')
    + (fin ? '' : `<div class="srAh"><small class="srNu">${ed ? srL(`Corregir la serie ${j + 1}`, `Edit set ${j + 1}`, `Corrigir a série ${j + 1}`) : srL(`Serie ${j + 1} de ${Math.max(t.n, j + 1)}`, `Set ${j + 1} of ${Math.max(t.n, j + 1)}`, `Série ${j + 1} de ${Math.max(t.n, j + 1)}`)}</small><div class="srFs">`
      + (sinKg ? '' : paso('kg', D.kg, lbl, bajo)) + paso('n', D.n, t.k === 's' ? srL('Segundos', 'Seconds', 'Segundos') : t.k === 'm' ? srL('Metros', 'Metres', 'Metros') : srL('Repeticiones', 'Reps', 'Repetições'), t.k === 'r' ? 1 : 5) + '</div>'
      + (sinKg && !x.nino ? `<button type="button" class="srLnk" id="srMasKg">${srL('+ Añadir peso', '+ Add weight', '+ Adicionar carga')}</button>` : '')
      + (t.q != null ? `<div class="srRir"><small>${srL('¿Cuántas más podías hacer?', 'How many more could you do?', 'Quantas mais você conseguiria?')}</small><div role="group">${[0, 1, 2, 3, 4, 5].map(q => `<button type="button" data-srq="${q}" aria-pressed="${D.q === q}">${q === 5 ? '5+' : q}</button>`).join('')}</div></div>` : '')
      + `<p class="srErr" id="srErr" role="alert"></p><button type="button" id="srOk" class="mark set srOk">${srIc('ok')}<span>${ed ? srL('Guardar el cambio', 'Save the change', 'Salvar a mudança') : srL('Serie hecha', 'Set done', 'Série feita')}</span></button>`
      + (ed ? `<div class="row"><button type="button" id="srBor">${srL('Borrar esta serie', 'Delete this set', 'Apagar esta série')}</button><button type="button" id="srNoEd">${srL('Cancelar', 'Cancel', 'Cancelar')}</button></div>` : '') + '</div>')
    + (fin ? `<p class="srFin">${srIc('ok', 'ag')}<b>${srL('Series completas', 'All sets done', 'Séries completas')}</b></p>` : '') + '</div>';
  return h;
}
function srPieHtml(G) {   // botones de abajo: seguir, otra serie, terminar
  const { t, R } = srBorrador(G), fin = R.length >= t.n, ult = G.i + 1 >= G.S.length;
  return `<div class="row srPie" translate="no"><button type="button" id="gsNext" class="${fin && G.ed == null ? 'mark set' : ''}" style="flex:2">${ult ? srL('Terminar', 'Finish', 'Terminar') : fin || R.length ? srL('Siguiente ejercicio', 'Next exercise', 'Próximo exercício') : srL('Saltar este ejercicio', 'Skip this exercise', 'Pular este exercício')}</button>`
    + (fin && !G.otra ? `<button type="button" id="srOtra" style="flex:1">${srL('Otra serie', 'One more set', 'Outra série')}</button>` : '') + '</div>'
    + `<div class="srPie2" translate="no">${G.i > 0 ? `<button type="button" class="srLnk" id="srAtras">${srL('Paso anterior', 'Previous step', 'Passo anterior')}</button>` : ''}${ult ? '' : `<button type="button" class="srLnk" id="srTerm">${srL('Terminar la sesión ya', 'Finish the session now', 'Terminar a sessão agora')}</button>`}</div>`;
}
// superseries y circuitos: tras cada serie pasa al compañero del grupo que lleva menos series
function srSigue(G) {
  const g = G.S[G.i][5].g; if (!g) return null; const I = G.S.map((s, i) => i).filter(i => G.S[i][5]?.g === g), n = i => (G.R[i] || []).length, F = I.filter(i => n(i) < G.S[i][5].n);
  if (!F.length) return null; const m = Math.min(...F.map(n)), C = F.filter(i => n(i) === m); return C.find(i => i > G.i) ?? C[0];
}
const srVal = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) && x >= 0 ? x : null; };
function srEnlaza(G) {
  const c = $('#lvBody'), t = G.S[G.i][5], D = G.D[G.i], R = G.R[G.i], x = G.X[G.i], q = s => c.querySelector(s), rd = () => { srGuarda(G); gsDraw(); };
  const lee = () => { const k = q('#sr_kg'), n = q('#sr_n'); if (k) D.kg = srVal(k.value); if (n) D.n = srVal(n.value); };
  c.querySelectorAll('#sr_kg, #sr_n').forEach(i => { i.onfocus = () => i.select(); i.onchange = () => { lee(); srGuarda(G); }; });
  c.querySelectorAll('[data-srm]').forEach(b => b.onclick = () => { lee(); const [k, d] = b.dataset.srm.split(':'), max = k === 'kg' ? 600 : 999; D[k] = Math.max(k === 'kg' ? 0 : 1, Math.min(max, (D[k] ?? (k === 'kg' ? 0 : 0)) + +d)); q('#sr_' + k).value = srNum(D[k]); srGuarda(G); });
  c.querySelectorAll('[data-srq]').forEach(b => b.onclick = () => { D.q = +b.dataset.srq; c.querySelectorAll('[data-srq]').forEach(y => y.setAttribute('aria-pressed', y === b)); srGuarda(G); });
  c.querySelectorAll('[data-sred]').forEach(b => b.onclick = () => { const k = +b.dataset.sred, [kg, n, r] = R[k]; G.ed = k; G.D[G.i] = { kg, n, q: r ?? null }; if (kg > 0) G.kgOn = 1; rd(); });
  q('#srMasKg')?.addEventListener('click', () => { lee(); G.kgOn = 1; rd(); $('#sr_kg')?.focus(); });
  q('#srSalta')?.addEventListener('click', () => { G.end = 0; G.rest = 0; rd(); });
  q('#srNoEd')?.addEventListener('click', () => { G.ed = null; delete G.D[G.i]; rd(); });
  q('#srBor')?.addEventListener('click', () => { R.splice(G.ed, 1); G.ed = null; delete G.D[G.i]; rd(); });
  q('#srOtra')?.addEventListener('click', () => { G.otra = 1; delete G.D[G.i]; G.end = 0; G.rest = 0; rd(); });
  q('#srAtras')?.addEventListener('click', () => { srPasoA(G, G.i - 1); });
  q('#srTerm')?.addEventListener('click', () => { srPasoA(G, G.S.length); });
  q('#srOk')?.addEventListener('click', () => {
    lee(); const err = m => { q('#srErr').textContent = m; navigator.vibrate?.(60); }, conKg = !!q('#sr_kg');
    if (!(D.n > 0)) return err(srL('Escribe cuántas hiciste.', 'Write how many you did.', 'Escreva quantas você fez.'));
    if (conKg && D.kg == null) return err(srL('Escribe los kilos. Si fue sin peso, pon 0.', 'Write the kilos. If there was no weight, put 0.', 'Escreva os quilos. Se foi sem carga, coloque 0.'));
    const k = G.ed ?? R.length, pide = x.R[k] ?? x.R.at(-1), s = [conKg ? Math.min(600, D.kg) : 0, Math.min(999, Math.round(D.n)), t.q == null ? null : D.q ?? null], base = t.hi ? t.R[0] : t.R[k] ?? t.R.at(-1), lo = x.menor && !t.nk && !t.pc && t.k === 'r' ? Math.max(5, base) : base;
    if (lo !== srLo(t, x)) s.push(lo); R[k] = s; const ed = G.ed != null; G.ed = null; G.otra = 0; delete G.D[G.i];
    if (!ed) { sonido('toque'); navigator.vibrate?.(30); const sg = srSigue(G), quedan = sg != null || R.length < t.n, d = sg != null && sg !== G.i && sg > G.i ? t.dg ?? t.d : t.d;
      if (sg != null && sg !== G.i) { G.i = sg; G.kgOn = 0; } G.rest = quedan || G.S[G.i + 1]?.[5] ? d : 0; G.end = G.rest ? Date.now() + G.rest * 1000 : 0; }
    rd();
  });
}
const srLo = (t, x) => { const b = Math.min(...t.R); return x.menor && !t.nk && !t.pc && t.k === 'r' ? Math.max(5, b) : b; };
function srPasoA(G, i) { G.i = Math.max(0, Math.min(G.S.length, i)); G.end = 0; G.rest = 0; G.ed = null; G.otra = 0; G.kgOn = 0; srGuarda(G); gsDraw(); $('#lvDlg').scrollTop = 0; }

// ---------- sesión libre: sin plan, se eligen los ejercicios sobre la marcha ----------
function srLibre(a) {
  if (srPend(a)) return; GS = { aid: a.id, libre: 1, type: 'Fuerza', t0: Date.now(), i: 0, end: 0, S: [['+', '', 0, 0, '', { lib: 1 }]] }; gsAbre();
}
const srEjs = aid => { const h = db.sessions.filter(s => s.athlete === aid && s.ej).sort((x, y) => x.date < y.date ? 1 : -1).flatMap(s => s.ej.map(e => e.ex)); return [...new Set([...h, ...Object.values(GYM_EJ).flatMap(m => m ? Object.values(m).flat() : []), ...Object.keys(GYM_ACC)])]; };
function srEligeHtml(G) {
  const L = srEjs(G.aid), n = srSeries(G);
  return `<div class="srCaja" translate="no"><h2 style="margin:8px 0 4px">${n ? srL('¿Qué ejercicio sigue?', 'Which exercise is next?', 'Qual exercício vem agora?') : srL('¿Con qué ejercicio empiezas?', 'Which exercise do you start with?', 'Com qual exercício você começa?')}</h2>`
    + `<label class="srCp">${srL('Ejercicio', 'Exercise', 'Exercício')}<input id="srEx" list="srExL" maxlength="40" autocomplete="off" placeholder="${srL('Escribe o elige', 'Type or choose', 'Escreva ou escolha')}"></label><datalist id="srExL">${L.map(e => `<option value="${srN(e)}">`).join('')}</datalist>`
    + (L.length ? `<div class="srCh">${L.slice(0, 6).map(e => `<button type="button" data-srex="${esc(e)}">${srN(e)}</button>`).join('')}</div>` : '')
    + `<div class="row"><label class="srCp">${srL('Series', 'Sets', 'Séries')}<input id="srSe" inputmode="numeric" value="3"></label><label class="srCp">${srL('Repeticiones', 'Reps', 'Repetições')}<input id="srRe" inputmode="numeric" value="8"></label><label class="srCp">${srL('En reserva', 'In reserve', 'Em reserva')}<select id="srQu">${[1, 2, 3, 4].map(q => `<option${q === 2 ? ' selected' : ''}>${q}</option>`).join('')}</select></label></div>`
    + `<p class="srErr" id="srErr" role="alert"></p><div class="row"><button type="button" id="srMete" class="mark set" style="flex:2">${srL('Empezar este ejercicio', 'Start this exercise', 'Começar este exercício')}</button>${n ? `<button type="button" id="gsNext" style="flex:1">${srL('Terminar', 'Finish', 'Terminar')}</button>` : ''}</div></div>`;
}
function srEligeEnlaza(G) {
  const c = $('#lvBody'), a = db.athletes.find(x => x.id === G.aid), L = srEjs(G.aid), es = v => L.find(e => nrm(srN(e)) === nrm(v) || nrm(e) === nrm(v)) || v;
  c.querySelectorAll('[data-srex]').forEach(b => b.onclick = () => { const e = b.dataset.srex; c.querySelector('#srEx').value = T(e); const h = srHist(G.aid, e)[0]?.e; if (h?.p) { c.querySelector('#srSe').value = h.p[0]; c.querySelector('#srRe').value = h.p[1]; if (h.p[3] != null) c.querySelector('#srQu').value = Math.max(1, Math.min(4, h.p[3])); }
    c.querySelectorAll('[data-srex]').forEach(y => y.setAttribute('aria-pressed', y === b)); });
  c.querySelector('#srMete').onclick = () => { const ex = es(c.querySelector('#srEx').value.trim().replace(/[<>"`]/g, '').slice(0, 40)), n = srVal(c.querySelector('#srSe').value), r = srVal(c.querySelector('#srRe').value);
    if (!ex) return c.querySelector('#srErr').textContent = srL('Elige un ejercicio.', 'Choose an exercise.', 'Escolha um exercício.'); if (!(n >= 1 && n <= 12 && r >= 1)) return c.querySelector('#srErr').textContent = srL('Pon entre 1 y 12 series y cuántas repeticiones.', 'Enter 1 to 12 sets and how many reps.', 'Coloque de 1 a 12 séries e quantas repetições.');
    const k = GYM_ACC[ex]?.[2], u = /s\b/.test(k || '') ? ' s' : /m$/.test(k || '') ? ' m' : ''; G.S.splice(G.i, 0, [ex, srFotoHtml(ex), 0, 0, '', srT(ex, n, r + u, { q: SR_SIN.has(ex) || srPat(ex) === 'pot' ? null : +c.querySelector('#srQu').value, ...srRm(a, ex), d: 120 })]); srGuarda(G); gsDraw(); };
}
const srFotoHtml = ex => { try { const f = ejFotoSrc(ex) || EJ_REAL[ex] ? ejFoto(ex) : typeof ejAnim === 'function' ? ejAnim(ex) : ''; return f + (typeof clDesc === 'function' && clDesc(ex) ? `<br>${esc(clDesc(ex))}` : ''); } catch { return ''; } };

// ---------- guardar: las series entran en la sesión ----------
function srEj(G) {
  let E = G.S.map((s, i) => [s[5], G.R?.[i], G.X?.[i]]).filter(([t, R]) => t && !t.lib && R?.length).map(([t, R, x]) => { const K = (x?.K || []).filter(k => k > 0);
    return { ex: t.ex, ...(t.k !== 'r' ? { k: t.k } : {}), p: [t.n, srLo(t, x || {}), t.hi || 0, t.q, K.length ? Math.max(...K) : 0], s: R }; });
  // el mismo ejercicio en dos pasos queda junto
  E = E.reduce((L, e) => { const y = L.find(z => z.ex === e.ex && z.p[1] === e.p[1]); if (y) { y.s = [...y.s, ...e.s]; y.p[0] += e.p[0]; } else L.push(e); return L; }, []).slice(0, 16).map(e => ({ ...e, s: e.s.slice(0, 12) }));
  while (JSON.stringify(E).length > 2900 && E.length) E.sort((x, y) => y.s.length - x.s.length)[0].s.length > 5 ? E[0].s.pop() : E.pop();   // el servidor acepta hasta 4000 letras por sesión
  return E;
}
const srMin = G => { const f = G.ult && Date.now() - G.ult > 20 * 6e4 ? G.ult : Date.now(); return Math.max(1, Math.min(300, Math.round((f - G.t0) / 6e4))); };   // si la app estuvo cerrada, cuenta hasta lo último que anotó
function srFinHtml(G) {
  const E = srEj(G), a = db.athletes.find(x => x.id === G.aid);
  return `<div class="srCaja" translate="no">` + (E.length ? `<ul class="srRes">${E.map(e => `<li><b>${srN(e.ex)}</b><span>${e.s.map(s => `${s[0] > 0 ? srNum(s[0]) + ' × ' : ''}${s[1]}${e.k ? ' ' + e.k : ''}`).join(' · ')}</span></li>`).join('')}</ul>` : `<p class="mut">${srL('No anotaste ninguna serie. Puedes guardar la sesión igual.', 'You didn’t log any sets. You can still save the session.', 'Você não anotou nenhuma série. Dá para salvar a sessão mesmo assim.')}</p>`)
    + (G.day && G.day !== dayKey(Date.now()) ? `<p class="mut">${srL('Se guarda con la fecha del', 'It will be saved with the date', 'Será salva com a data de')} ${esc(eFecha(G.day).replace(/\.$/, ''))}.</p>` : '')
    + `<label class="srCp">${srL('Minutos', 'Minutes', 'Minutos')}<input id="srMi" inputmode="numeric" value="${srMin(G)}"></label></div>`;
}
const srFinPie = G => `<div class="srPie2" translate="no"><button type="button" class="srLnk" id="srVuelve">${srL('Volver a los ejercicios', 'Back to the exercises', 'Voltar aos exercícios')}</button><button type="button" class="srLnk mal" id="srTira">${srL('Descartar la sesión', 'Discard the session', 'Descartar a sessão')}</button></div>`;
function srFinEnlaza(G) {
  $('#srVuelve').onclick = () => srPasoA(G, G.libre ? G.S.length - 1 : Math.max(0, G.S.findLastIndex(s => s[5])));
  $('#srTira').onclick = async () => { if (srSeries(G) && !await pregunta(srL('¿Descartar esta sesión y sus series?', 'Discard this session and its sets?', 'Descartar esta sessão e as séries?'), { si: srL('Descartar', 'Discard', 'Descartar'), no: srL('Cancelar', 'Cancel', 'Cancelar'), peligro: true })) return;
    clearInterval(G.iv); GS = null; srOlvida(G.aid); $('#lvDlg').close(); refresh(); };
}
// lo que se añade a la sesión al guardarla (la llama gsDraw)
function srSesion(G) { const E = srEj(G), m = srVal($('#srMi')?.value), min = m > 0 ? Math.min(600, Math.round(m)) : srMin(G), otro = G.day && G.day !== dayKey(Date.now()); return { min, ...(E.length ? { ej: E } : {}), ...(otro ? { date: new Date(G.day + 'T12:00').toISOString() } : {}) }; }
// después de guardar: el peso de la próxima vez
function srGuardada(G, s) {
  srOlvida(G.aid); const a = db.athletes.find(x => x.id === G.aid), p = db.plans.find(x => x.id === planId(dayKey(s.date), a.id));
  const L = (s.ej || []).map(e => { const i = G.S.findIndex(z => z[5]?.ex === e.ex), t = G.S[i]?.[5]; if (!t) return ''; const x = srProx(a, t); if (x.cls === 'nuevo' || t.nk && x.cls !== 'sube') return '';
    const K = [...new Set(x.K.filter(k => k > 0))], v = x.cls === 'para' ? '—' : (K.length ? (K.length > 1 ? `${srNum(Math.min(...K))}–${srKg(Math.max(...K))}` : srKg(K[0])) + ' × ' : '') + (new Set(x.R).size > 1 ? x.R.join('-') : x.R[0]) + (t.k !== 'r' ? ' ' + t.k : K.length ? '' : srL(' rep.', ' reps', ' rep.'));
    return `<li><b>${srN(e.ex)}</b><em class="${x.cls}">${srIc({ sube: 'sube', baja: 'baja', para: 'alerta' }[x.cls] ?? 'igual')}${v}</em>${x.why ? `<span>${esc(x.why)}</span>` : ''}</li>`; }).filter(Boolean);
  $('#lvBody').innerHTML = `<div class="srCaja" translate="no"><h2 class="srOkT">${srIc('ok', 'ag')}${srL('Sesión guardada', 'Session saved', 'Sessão salva')}</h2><p>${s.min} min · RPE ${s.rpe} · ${srL('carga', 'load', 'carga')} ${Math.round(s.load)} UA${p?.min && p.rpe ? `<br><span class="mut">${srL('Estaba planeado', 'Planned', 'Estava planejado')}: ${p.min} min · RPE ${p.rpe}</span>` : ''}</p>`
    + (L.length ? `<h3>${srL('La próxima vez', 'Next time', 'Na próxima vez')}</h3><ul class="srPx">${L.join('')}</ul>` : '') + '</div>';
  if (!$('#lvDlg').open) $('#lvDlg').showModal(); $('#lvDlg').scrollTop = 0;
}

// ---------- Más › Registro de series ----------
const SRV = { ex: '' };
function srDibuja() {
  const b = $('#srBox'); if (!b) return; const a = athlete(); if (!a) return b.innerHTML = '';
  const td = dayKey(Date.now()), p = db.plans.find(x => x.id === planId(td, a.id)), hecha = db.sessions.some(s => s.athlete === a.id && dayKey(s.date) === td), Ses = db.sessions.filter(s => s.athlete === a.id && s.ej?.length).sort((x, y) => x.date < y.date ? 1 : -1);
  const E = [...new Set(Ses.flatMap(s => s.ej.map(e => srAlias(e.ex))))]; if (!E.includes(SRV.ex)) SRV.ex = E[0] || '';
  let h = `<p class="mut" style="margin:0 0 10px">${srL('En la sesión guiada anotas cada serie con un toque y la app calcula el peso de la próxima vez.', 'In the guided session you log each set with one tap and the app works out the weight for next time.', 'Na sessão guiada você anota cada série com um toque e o app calcula a carga da próxima vez.')}</p>` + srMediasHtml(a.id);
  if (!db.ro && !srMedias().some(x => x.aid === a.id)) h += `<div class="vBtns izq">${p && !hecha && p.type === 'Fuerza' ? `<button class="mark set" data-srhoy>${srIc('play')}${srL('Empezar la sesión de hoy', 'Start today’s session', 'Começar a sessão de hoje')}</button><button data-srlib>${srL('Otra sesión, sin plan', 'Another session, no plan', 'Outra sessão, sem plano')}</button>` : `<button class="mark set" data-srlib>${srIc('play')}${srL('Empezar una sesión de fuerza', 'Start a strength session', 'Começar uma sessão de força')}</button>`}</div>`;
  if (E.length) {
    const H = srHist(a.id, SRV.ex), u = H[0].e, t = srT(SRV.ex, u.p?.[0] || u.s.length, String(u.p?.[1] || u.s[0][1]) + (u.k ? ' ' + u.k : ''), { q: u.p?.[3], R: u.s.some(s => s[3]) ? u.s.map(s => s[3] ?? u.p[1]) : undefined, ...srRm(a, SRV.ex) }); if (u.p?.[2]) t.hi = u.p[2];
    const x = srProx(a, t), K = [...new Set(x.K.filter(k => k > 0))];
    h += `<label class="srCp">${srL('Ejercicio', 'Exercise', 'Exercício')}<select id="srSel">${E.map(e => `<option value="${esc(e)}"${e === SRV.ex ? ' selected' : ''}>${srN(e)}</option>`).join('')}</select></label>`
      + `<div class="srProx ${x.cls}"><small>${srL('La próxima vez', 'Next time', 'Na próxima vez')}</small><b>${x.cls === 'para' ? '—' : (K.length ? (K.length > 1 ? `${srNum(Math.min(...K))}–${srKg(Math.max(...K))}` : srKg(K[0])) + ' · ' : '') + `${t.n} × ${new Set(x.R).size > 1 ? x.R.join('-') : x.R[0]}${t.k !== 'r' ? ' ' + t.k : ''}`}</b>${x.why ? `<span>${esc(x.why)}</span>` : ''}</div>`
      + `<h3 class="srH3">${srL('Lo ya hecho', 'Done so far', 'O que já foi feito')}</h3><ul class="srLog">${H.slice(0, 10).map(({ d, e }) => { const m = srE1Ses(e); return `<li><small>${esc(eFecha(dayKey(d)))}</small><span>${e.s.map(s => `<b>${s[0] > 0 ? srNum(s[0]) + '×' : ''}${s[1]}</b>${s[2] != null ? `<i>${s[2] >= 5 ? '5+' : s[2]}</i>` : ''}`).join(' ')}</span>${m ? `<em>≈ ${srKg(Math.round(m * 2) / 2)}</em>` : ''}</li>`; }).join('')}</ul>`
      + `<p class="mut">${srL('El número pequeño es cuántas repeticiones le sobraban. ≈ es el 1RM estimado con la mejor serie (promedio de Epley y Brzycki, hasta 10 repeticiones). Su evolución está en Progreso.', 'The small number is how many reps were left. ≈ is the 1RM estimated from the best set (average of Epley and Brzycki, up to 10 reps). Its trend is in Progress.', 'O número pequeno é quantas repetições sobravam. ≈ é o 1RM estimado com a melhor série (média de Epley e Brzycki, até 10 repetições). A evolução está em Progresso.')}</p>`;
  } else h += `<p class="mut">${srL('Todavía no hay series anotadas.', 'No sets logged yet.', 'Ainda não há séries anotadas.')}</p>`;
  b.innerHTML = h; const s = $('#srSel'); if (s) s.onchange = () => { SRV.ex = s.value; srDibuja(); };
}

// ==================== 2. Planeado frente a hecho ====================
// Criterio de Ímpetu: un día fue más duro (o más suave) si el RPE se separó 2 puntos o más de lo planeado, o la carga (minutos × RPE,
// Foster 2001) un 30 % o más. Atletas y entrenadores no siempre perciben igual (Brink 2014), y donde más se separan es en los días suaves (Inoue 2022).
function srDia(a, k, hoy = dayKey(Date.now())) {
  const p = db.plans.find(x => x.id === planId(k, a.id)), S0 = db.sessions.filter(s => s.athlete === a.id && dayKey(s.date) === k); if (!p && !S0.length) return null;
  const plan = p && p.type !== 'Descanso' ? p : null, ig = plan ? S0.filter(s => s.type === plan.type) : [], S = ig.length ? ig : S0, o = { k, plan, desc: p?.type === 'Descanso', S };
  if (!S.length) { if (!plan) return null; const parte = plan.type === 'Partido' && db.tests.some(x => x.test === 'part' && x.athlete === a.id && dayKey(x.date) === k); if (parte) return { ...o, e: 'ok' };
    if (k >= hoy) return { ...o, e: 'pend' }; const t = Date.parse(k + 'T12:00'), les = db.injuries.some(x => x.athlete === a.id && dayKey(x.date) <= k && (x.alta ? dayKey(x.alta) > k : Date.parse(x.date) + x.days * 864e5 > t)), enf = db.tests.some(x => x.test === 'enf' && x.athlete === a.id && dayKey(x.date) <= k && (x.fin ? dayKey(x.fin) > k : t - Date.parse(x.date) < 21 * 864e5));
    return { ...o, e: 'falta', por: les ? 'les' : enf ? 'enf' : db.atts.some(x => dayKey(x.date) === k && x.ids?.includes(a.id)) ? 'vino' : '' }; }
  const min = S.reduce((t, s) => t + (s.min || 0), 0), load = S.reduce((t, s) => t + (s.load || 0), 0), rpe = min ? load / min : 0; Object.assign(o, { min, load, rpe });
  if (!plan) return { ...o, e: 'extra' }; if (!(plan.min > 0 && plan.rpe > 0) || !load) return { ...o, e: 'ok' };
  const dR = rpe - plan.rpe, r = load / (plan.min * plan.rpe); return { ...o, dR, r, e: dR >= 1.95 || r >= 1.3 && dR > -.95 ? 'duro' : dR <= -1.95 || r <= .7 && dR < .95 ? 'suave' : 'ok' };
}
function srSemana(a, W) { const D = W.map(k => srDia(a, k)).filter(Boolean), f = e => D.filter(d => d.e === e); return { a, D, plan: D.filter(d => d.plan).length, falta: f('falta'), duro: f('duro'), suave: f('suave'), pend: f('pend'), extra: f('extra'), hechas: D.filter(d => d.plan && d.S.length).length }; }
const srWd = k => esc(eD(k).toLocaleDateString(LOC, { weekday: 'short' }).replace('.', '')), srTy = t => esc(typeof T === 'function' ? T(t) : t);
const srPor = p => ({ les: srL('lesionado', 'injured', 'lesionado'), enf: srL('enfermo', 'ill', 'doente'), vino: srL('vino, falta su esfuerzo', 'attended, effort missing', 'veio, falta o esforço') })[p] || '';
function srDif(d) {   // «esfuerzo 9, no 7» o «30 % más de carga»
  if (Math.abs(d.dR) >= 1.95) return srL(`esfuerzo ${fx(d.rpe, d.rpe % 1 ? 1 : 0)} en vez de ${d.plan.rpe}`, `effort ${fx(d.rpe, d.rpe % 1 ? 1 : 0)} instead of ${d.plan.rpe}`, `esforço ${fx(d.rpe, d.rpe % 1 ? 1 : 0)} em vez de ${d.plan.rpe}`);
  const x = Math.round(Math.abs(d.r - 1) * 100); return d.r > 1 ? srL(`${x} % más de carga`, `${x}% more load`, `${x} % a mais de carga`) : srL(`${x} % menos de carga`, `${x}% less load`, `${x} % a menos de carga`);
}
const srWk = () => { const m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7 + (renderWeek.off || 0) * 7); return Array.from({ length: 7 }, (_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return dayKey(d); }); };
function srSemHtml() {
  const W = srWk(), R = crew().map(a => srSemana(a, W)); if (!R.length) return '';
  const con = R.filter(r => r.plan), li = (r, t) => `<li><button type="button" data-srat="${esc(r.a.id)}"><b>${esc(r.a.name)}</b><span>${t}</span>${srIc('chev')}</button></li>`;
  const bl = (cl, ic, t, L, f) => L.length ? `<section class="srBl ${cl}"><h3>${srIc(ic)}${t} <b>${L.length}</b></h3><ul>${L.map(r => li(r, f(r))).join('')}</ul></section>` : '';
  if (!con.length) return `<div class="srCaja" translate="no"><h3 class="srH3">${srL('Planeado frente a hecho', 'Planned versus done', 'Planejado e feito')}</h3><p class="mut">${srL('Esta semana nadie tiene sesiones en el Planificador. Con un plan, aquí verás a quién le falta la sesión y quién entrenó más duro o más suave.', 'Nobody has sessions in the planner this week. With a plan, you’ll see here who is missing the session and who trained harder or easier.', 'Nesta semana ninguém tem sessões no Planejador. Com um plano, aqui você verá quem não registrou a sessão e quem treinou mais forte ou mais leve.')}</p></div>`;
  const F = con.filter(r => r.falta.length).sort((x, y) => y.falta.length - x.falta.length), D = con.filter(r => r.duro.length).sort((x, y) => y.duro.length - x.duro.length), S = con.filter(r => r.suave.length).sort((x, y) => y.suave.length - x.suave.length), ok = con.filter(r => !r.falta.length && !r.duro.length && !r.suave.length && r.hechas), pd = con.filter(r => !r.falta.length && !r.duro.length && !r.suave.length && !r.hechas), sin = R.filter(r => !r.plan);
  const tot = con.reduce((s, r) => s + r.D.filter(d => d.plan && d.e !== 'pend').length, 0), he = con.reduce((s, r) => s + r.hechas, 0);
  return `<div class="srCaja" translate="no"><h3 class="srH3">${srL('Planeado frente a hecho', 'Planned versus done', 'Planejado e feito')}</h3>` + (tot ? `<p class="srTot"><b>${he}</b> ${srL(`de ${tot} sesiones planeadas hasta hoy están registradas.`, `of ${tot} sessions planned so far are logged.`, `de ${tot} sessões planejadas até hoje estão registradas.`)}</p>` : `<p class="mut">${srL('La semana todavía no tiene sesiones que revisar.', 'There are no sessions to review yet this week.', 'A semana ainda não tem sessões para revisar.')}</p>`)
    + bl('falta', 'reloj', srL('Les falta la sesión', 'Session missing', 'Falta a sessão'), F, r => r.falta.map(d => `${srWd(d.k)}: ${srTy(d.plan.type)}${d.por ? ` (${srPor(d.por)})` : ''}`).join(' · '))
    + bl('duro', 'sube', srL('Más duro de lo previsto', 'Harder than planned', 'Mais forte do que o previsto'), D, r => r.duro.map(d => `${srWd(d.k)}: ${srDif(d)}`).join(' · '))
    + bl('suave', 'baja', srL('Más suave de lo previsto', 'Easier than planned', 'Mais leve do que o previsto'), S, r => r.suave.map(d => `${srWd(d.k)}: ${srDif(d)}`).join(' · '))
    + (ok.length ? `<p class="srOkL">${srIc('ok', 'ag')}<span><b>${srL('Como estaba previsto', 'As planned', 'Como previsto')}:</b> ${ok.map(r => `<button type="button" class="srLnk" data-srat="${esc(r.a.id)}">${esc(r.a.name)}</button>`).join(', ')}</span></p>` : '')
    + (pd.length ? `<p class="mut">${srL('Aún no les toca', 'Not due yet', 'Ainda não é o dia')}: ${pd.map(r => esc(r.a.name)).join(', ')}.</p>` : '') + (sin.length ? `<p class="mut">${srL('Sin plan esta semana', 'No plan this week', 'Sem plano nesta semana')}: ${sin.map(r => esc(r.a.name)).join(', ')}.</p>` : '')
    + `<p class="mut">${srL('Más duro o más suave: 2 puntos de esfuerzo (RPE) o un 30 % de carga de diferencia con lo planeado. Es un criterio de Ímpetu para conversar, no un juicio. Toca un nombre para ver sus días.', 'Harder or easier: a difference of 2 effort points (RPE) or 30% of load from the plan. It’s Ímpetu’s own rule to start a conversation, not a verdict. Tap a name to see their days.', 'Mais forte ou mais leve: 2 pontos de esforço (RPE) ou 30 % de carga de diferença do planejado. É um critério do Ímpetu para conversar, não um julgamento. Toque em um nome para ver os dias.')}</p></div>`;
}
function srSemPinta() { const b = $('#wkPlan'); if (b) { srCss(); b.innerHTML = srSemHtml(); } }
const srSemTxt = r => { const x = srSemana(r.a, srWk()); if (!x.plan) return ''; return [x.falta.length && srL(`le faltan ${x.falta.length}`, `${x.falta.length} missing`, `faltam ${x.falta.length}`), x.duro.length && srL(`más duro ${x.duro.length}`, `harder ${x.duro.length}`, `mais forte ${x.duro.length}`), x.suave.length && srL(`más suave ${x.suave.length}`, `easier ${x.suave.length}`, `mais leve ${x.suave.length}`)].filter(Boolean).join(', '); };
// los días de un atleta, con las series de cada sesión de fuerza
function srAtleta(id) {
  const a = db.athletes.find(x => x.id === id); if (!a) return; const r = srSemana(a, srWk()), EST = { ok: ['ok', srL('Como estaba previsto', 'As planned', 'Como previsto')], duro: ['sube', srL('Más duro', 'Harder', 'Mais forte')], suave: ['baja', srL('Más suave', 'Easier', 'Mais leve')], falta: ['reloj', srL('Sin registrar', 'Not logged', 'Sem registro')], pend: ['cal', srL('Aún no', 'Not yet', 'Ainda não')], extra: ['mas', srL('Sin plan ese día', 'Not planned', 'Sem plano nesse dia')] };
  const ser = d => d.S.flatMap(s => s.ej || []).map(e => { const c = srCumple(e), top = Math.max(...e.s.map(s => s[0])), pk = e.p?.[4]; return `<li><b>${srN(e.ex)}</b><span>${e.p ? `${srL('pedía', 'asked', 'pedia')} ${e.p[0]} × ${e.p[2] ? `${e.p[1]}–${e.p[2]}` : e.p[1]}${pk ? ` ${srL('con', 'at', 'com')} ${srKg(pk)}` : ''} → ` : ''}${srL('hizo', 'did', 'fez')} ${e.s.length} × ${[...new Set(e.s.map(s => s[1]))].join('-')}${top ? ` ${srL('con', 'at', 'com')} ${srKg(top)}` : ''}</span>${srIc(c.c ? 'ok' : 'igual', c.c ? 'ag' : 'aw')}</li>`; }).join('');
  srVent(`<h2>${esc(a.name)}</h2><p class="mut">${esc(eFecha(srWk()[0]))} – ${esc(eFecha(srWk()[6]))}</p>` + (r.D.length ? `<ul class="srDias">${r.D.map(d => `<li class="${d.e}"><div class="srDc"><b>${srWd(d.k)} ${+d.k.slice(8)}</b><em>${srIc(EST[d.e][0])}${EST[d.e][1]}${d.por ? ` (${srPor(d.por)})` : ''}</em></div>`
    + `<div class="srCmp"><span><small>${srL('Planeado', 'Planned', 'Planejado')}</small>${d.plan ? `${srTy(d.plan.type)}<br>${d.plan.min || '—'} min · RPE ${d.plan.rpe || '—'}` : d.desc ? srL('Descanso', 'Rest', 'Descanso') : '—'}</span><span><small>${srL('Hecho', 'Done', 'Feito')}</small>${d.S.length && d.min ? `${[...new Set(d.S.map(s => srTy(s.type)))].join(', ')}<br>${d.min} min · RPE ${fx(d.rpe, d.rpe % 1 ? 1 : 0)}` : '—'}</span></div>${ser(d) ? `<ul class="srEjs">${ser(d)}</ul>` : ''}</li>`).join('')}</ul>` : `<p class="mut">${srL('Nada planeado ni registrado esta semana.', 'Nothing planned or logged this week.', 'Nada planejado nem registrado nesta semana.')}</p>`));
}
function srVent(h) {
  srCss(); let d = $('#srDlg'); if (!d) { d = document.createElement('dialog'); d.id = 'srDlg'; d.setAttribute('translate', 'no'); document.body.append(d); d.addEventListener('click', e => { if (e.target.closest('.srCi')) d.close(); }); }
  d.innerHTML = `<div class="srVe">${h}</div><div class="srVp"><button type="button" class="srCi mark set">${srL('Cerrar', 'Close', 'Fechar')}</button></div>`; if (!d.open) d.showModal(); d.querySelector('.srVe').scrollTop = 0;
}
// línea del día del equipo (Hoy): qué pasó ayer
function srHoy(A) {
  const y = eMas(dayKey(Date.now()), -1), D = A.map(a => [a, srDia(a, y)]).filter(([, d]) => d?.plan), F = D.filter(([, d]) => d.e === 'falta' && !['les', 'enf'].includes(d.por)), H = D.filter(([, d]) => d.e === 'duro'), nom = L => L.slice(0, 4).map(([a]) => esc(a.name)).join(', ') + (L.length > 4 ? ` +${L.length - 4}` : '');
  if (!F.length && !H.length) return ''; const v = `<button type="button" class="vdLnk" data-srsem="${esc(A[0]?.grp || '')}">${srL('Ver la semana', 'See the week', 'Ver a semana')}</button>`;
  return `<li translate="no">${srIc('reloj').replace('ic t', 'ic')}<span>${F.length ? `${srL('Ayer no registraron la sesión', 'Didn’t log yesterday’s session', 'Não registraram a sessão de ontem')}: <b>${F.length}</b><span class="mut">${nom(F)}</span>` : ''}${H.length ? `${F.length ? ' ' : ''}${srL('Ayer entrenaron más duro de lo previsto', 'Trained harder than planned yesterday', 'Ontem treinaram mais forte do que o previsto')}: <b>${H.length}</b><span class="mut">${nom(H)}</span>` : ''} ${v}</span></li>`;
}

// ==================== 3. ¿Funcionó la etapa? ====================
const srDd = (a, b) => Math.round((eD(b) - eD(a)) / 864e5);
// etapas del macrociclo que hay en este teléfono; si no hay (atleta con entrenador, o un plan anterior), de la fase que trae cada sesión del plan
function srEtapas(para) {
  const A = entObjetivo(para), m = entSt().macros[para], G = m?.ids && entGenCache(m); let F = [];
  if (G) F = G.fases.map(x => ({ f: x.f, d0: x.desde, d1: x.hasta, mod: G.mod, bl: !!G.S.find(s => s.lunes === x.desde)?.bl }));
  const pl = {}; A.slice(0, 40).forEach(a => db.plans.forEach(p => { if (p.athlete === a.id && p.f && ENT_FASES[p.f]) { const w = eLunes(dayKey(p.date)); ((pl[w] ??= {})[p.f] ??= 0); pl[w][p.f]++; } }));
  const lim = G ? G.S[0].lunes : '9999', V = []; Object.keys(pl).sort().filter(w => w < lim).forEach(w => { const f = Object.entries(pl[w]).sort((x, y) => y[1] - x[1])[0][0], l = V.at(-1); if (l && l.f === f && srDd(l.d1, w) <= 8) l.d1 = eMas(w, 6); else V.push({ f, d0: w, d1: eMas(w, 6) }); });
  // la transición no busca mejorar; las etapas de una semana y la puesta a punto se leen con la anterior
  const R = []; [...V, ...F].forEach(x => { const l = R.at(-1), corta = srDd(x.d0, x.d1) < 13; if (x.f === 'X') return R.push({ x: 1 }); if (l && !l.x && (x.f === 'T' || corta) && srDd(l.d1, x.d0) <= 8) { l.d1 = x.d1; l.mas = [...(l.mas || []), x.f]; } else R.push({ ...x }); });
  const E = R.filter(x => !x.x && srDd(x.d0, x.d1) >= 13);
  // bloque de 6 semanas del perfil fuerza-velocidad, guardado en este teléfono
  if (A.length === 1 && BLK[A[0].id]) { const b = BLK[A[0].id]; E.push({ f: 'E', d0: b.start, d1: eMas(b.end, -1), blk: b }); }
  return E.sort((x, y) => x.d0 < y.d0 ? -1 : 1);
}
const srEtNom = e => e.blk ? srL(`Bloque de ${e.blk.kind}`, `${T(e.blk.kind)} block`, `Bloco de ${T(e.blk.kind)}`) : [e.bl && entBl(e.mod)?.[e.f]?.[0] || ENT_FASES[e.f].n, ...(e.mas || []).map(f => ENT_FASES[f].n)].map(x => T(x)).join(' + ');
const SR_AREA = { salto: [() => srL('Saltos', 'Jumps', 'Saltos'), /^(Altura (CMJ|Abalakov|SJ|Drop Jump)|RSI Drop Jump|Salto horizontal)$/], vel: [() => srL('Velocidad', 'Speed', 'Velocidade'), /^(Sprint \d+ m|Sprint lanzado.*|Test Bronco.*)$/], fza: [() => srL('Fuerza', 'Strength', 'Força'), /^(Test de 1RM|1RM estimado): /] };
// una marca antes y después de la etapa. «De verdad» solo si pasa el error típico de Progreso (Hopkins 2000), con 5 días medidos o más,
// y, en el CMJ, también lo que varía entre saltos del mismo día (Weir 2005). El 1RM estimado parte de la reserva que dice
// el atleta, que falla cerca de 1 repetición (Halperin 2022): tiene que cambiar más de lo que vale 1 repetición (1/30, Epley)
function srCambio(a, m, E) {
  const P = dailyBest(m), len = srDd(E.d0, E.d1), mid = eMas(E.d0, Math.floor(len / 2)), a0 = eMas(E.d0, -21), a1 = [eMas(E.d0, 9), mid].sort()[0], f0 = [eMas(E.d1, -9), eMas(mid, 1)].sort()[1], f1 = eMas(E.d1, 14);
  const B = P.filter(p => p.day >= a0 && p.day <= a1).slice(-3), F = P.filter(p => p.day >= f0 && p.day <= f1).slice(-3), o = { m, B, F };
  if (!B.length && !F.length) return null; if (!B.length || !F.length) return { ...o, e: 'falta', cual: !B.length ? 'antes' : 'despues' };
  const v0 = srMedia(B.map(p => p.v)), v1 = srMedia(F.map(p => p.v)), vals = P.filter(p => p.day <= F.at(-1).day).map(p => p.v), rc = CALC.realChange(vals), ch = v1 - v0; Object.assign(o, { v0, v1, ch, nd: vals.length });
  if (!rc) return { ...o, e: 'pocas' };
  const rl = m.label === 'Altura CMJ' ? relOf(a.id)?.mdc || 0 : 0, um = Math.max(rc.te, rl, (m.est ? 1 / 30 : .01) * Math.abs(v0)); return { ...o, um, e: Math.abs(ch) <= um ? 'igual' : ch > 0 === m.up ? 'mejor' : 'peor' };
}
function srInforme(a, E) {
  const M = metrics(a.id), R = Object.fromEntries(Object.entries(SR_AREA).map(([k, [, re]]) => [k, M.filter(m => re.test(m.label)).map(m => srCambio(a, m, E)).filter(Boolean)]));
  const ORD = ['mejor', 'peor', 'igual', 'pocas', 'falta'], est = k => { const L = R[k]; if (!L.length) return 'nada'; const s = L.map(x => x.e); return s.includes('mejor') && s.includes('peor') ? 'mixto' : ORD.find(e => s.includes(e)); };
  // lo que se cumplió del plan en la etapa
  const hoy = dayKey(Date.now()), D = []; for (let k = E.d0; k <= E.d1 && k < hoy; k = eMas(k, 1)) { const d = srDia(a, k, hoy); if (d?.plan) D.push(d); }
  const he = D.filter(d => d.S.length || d.e === 'ok'), cm = he.filter(d => d.r), pl = cm.reduce((s, d) => s + d.plan.min * d.plan.rpe, 0), hc = cm.reduce((s, d) => s + d.load, 0);
  const les = D.filter(d => d.por === 'les').length + D.filter(d => d.por === 'enf').length;
  const C = { n: D.length, h: he.length, p: D.length ? he.length / D.length : NaN, r: pl ? hc / pl : NaN, dR: cm.length ? srMedia(cm.map(d => d.dR)) : NaN, duro: D.filter(d => d.e === 'duro').length, suave: D.filter(d => d.e === 'suave').length, les };
  const X = { a, E, R, A: { salto: est('salto'), vel: est('vel'), fza: est('fza') }, C }; X.Q = srQue(X); return X;
}
// qué cambiar: sale de lo que se cumplió y de lo que cambió; son cosas para probar, no una orden
function srQue({ a, E, R, A, C }) {
  const L = [], sinD = Object.entries(A).filter(([, e]) => ['nada', 'falta', 'pocas'].includes(e)).map(([k]) => SR_AREA[k][0]().toLowerCase()), ac = E.f === 'G' && !E.blk;
  if (C.n >= 4 && C.p < .7) L.push(C.les > (C.n - C.h) / 2 ? srL('Muchas sesiones se perdieron por lesión o enfermedad: vuelve con menos carga antes de juzgar el plan.', 'Many sessions were missed through injury or illness: come back with less load before judging the plan.', 'Muitas sessões foram perdidas por lesão ou doença: volte com menos carga antes de julgar o plano.')
    : srL(`Se registraron ${C.h} de ${C.n} sesiones. Antes de cambiar el plan, busca que se cumpla: menos días o sesiones más cortas.`, `${C.h} of ${C.n} sessions were logged. Before changing the plan, aim for it to be followed: fewer days or shorter sessions.`, `Foram registradas ${C.h} de ${C.n} sessões. Antes de mudar o plano, busque que ele seja cumprido: menos dias ou sessões mais curtas.`));
  if (C.r >= 1.25 || C.dR >= 1.5) L.push(srL('Entrenó más duro de lo previsto: baja un poco el esfuerzo planeado o respeta los días suaves.', 'Training was harder than planned: lower the planned effort a little or protect the easy days.', 'Treinou mais forte do que o previsto: baixe um pouco o esforço planejado ou respeite os dias leves.'));
  else if (C.r <= .75 && C.p >= .7) L.push(srL('Entrenó más suave de lo previsto: el estímulo pudo quedarse corto. Revisa si el plan se entiende y si los tiempos alcanzan.', 'Training was easier than planned: the stimulus may have fallen short. Check the plan is clear and the time is enough.', 'Treinou mais leve do que o previsto: o estímulo pode ter ficado curto. Veja se o plano está claro e se o tempo é suficiente.'));
  const peor = Object.keys(A).filter(k => A[k] === 'peor' || A[k] === 'mixto');
  if (peor.length) L.push(ac && !peor.includes('fza') ? srL('En la preparación general es habitual que bajen un poco los saltos o la velocidad por el cansancio acumulado. Repite la prueba después de una semana de descarga.', 'In general preparation, jumps or speed often drop a little from built-up fatigue. Repeat the test after a deload week.', 'Na preparação geral é comum que os saltos ou a velocidade caiam um pouco pelo cansaço acumulado. Repita o teste depois de uma semana de descarga.')
    : srL('Algo bajó: repite la prueba descansado y mira el sueño, el bienestar y la carga antes de añadir más trabajo.', 'Something dropped: repeat the test when rested and check sleep, wellness and load before adding more work.', 'Algo caiu: repita o teste descansado e veja o sono, o bem-estar e a carga antes de somar mais trabalho.'));
  const bien = !(C.n >= 4 && C.p < .7), menor = +a.age > 0 && +a.age < 18, bw = +a.kg, sq = rmOf(a.id, 'Sentadilla')?.kg;
  if (bien && A.fza === 'igual') L.push(srL('La fuerza no cambió con claridad: prueba 1 o 2 series más por semana en los ejercicios principales, sin quitar reserva.', 'Strength showed no clear change: try 1 or 2 more sets a week on the main lifts, keeping the same reserve.', 'A força não mudou com clareza: teste 1 ou 2 séries a mais por semana nos exercícios principais, mantendo a reserva.'));
  if (bien && A.salto === 'igual') L.push(sq && bw && sq / bw < 1.5 && !menor ? srL('El salto no cambió con claridad y la sentadilla está por debajo de 1,5 veces el peso corporal: la fuerza máxima aún puede ayudar más que añadir saltos (Suchomel 2016).', 'Jumping showed no clear change and the squat is below 1.5 times body weight: maximal strength may still help more than extra jumps (Suchomel 2016).', 'O salto não mudou com clareza e o agachamento está abaixo de 1,5 vez o peso corporal: a força máxima ainda pode ajudar mais do que somar saltos (Suchomel 2016).')
    : srL('El salto no cambió con claridad: prueba saltos con más intención y menos cantidad, dos días por semana y descansado.', 'Jumping showed no clear change: try fewer jumps with more intent, two days a week and rested.', 'O salto não mudou com clareza: teste menos saltos e com mais intenção, dois dias por semana e descansado.'));
  if (bien && A.vel === 'igual') L.push(srL('La velocidad no cambió con claridad: revisa que haya sprints al máximo cada semana, descansado y con pausas completas.', 'Speed showed no clear change: check there are maximal sprints every week, rested and with full recovery.', 'A velocidade não mudou com clareza: veja se há sprints no máximo toda semana, descansado e com pausas completas.'));
  if (!L.length && Object.values(A).includes('mejor')) L.push(srL('Lo que mejoró, mantenlo: cambia una sola cosa a la vez en la próxima etapa para saber qué funciona.', 'Keep what improved: change only one thing at a time in the next stage to learn what works.', 'Mantenha o que melhorou: mude uma coisa de cada vez na próxima etapa para saber o que funciona.'));
  if (sinD.length) L.push(srL(`Para poder juzgar ${sinD.join(' y ')}, mide en la primera y la última semana de cada etapa, y al menos 5 días en total.`, `To judge ${sinD.join(' and ')}, test in the first and last week of each stage, and on at least 5 days overall.`, `Para poder avaliar ${sinD.join(' e ')}, meça na primeira e na última semana de cada etapa, e em pelo menos 5 dias no total.`));
  return L.slice(0, 4);
}
const SR_EST = { mejor: ['sube', 'ag', () => srL('Mejoró de verdad', 'Really improved', 'Melhorou de verdade')], peor: ['baja', 'aw', () => srL('Bajó de verdad', 'Really dropped', 'Caiu de verdade')], mixto: ['igual', 'aw', () => srL('Unas subieron y otras bajaron', 'Some went up, some down', 'Umas subiram e outras caíram')], igual: ['igual', '', () => srL('Sin cambio claro', 'No clear change', 'Sem mudança clara')],
  pocas: ['nota', '', () => srL('Pocos datos para saberlo', 'Too little data to tell', 'Poucos dados para saber')], falta: ['nota', '', () => srL('Falta medir', 'Test missing', 'Falta medir')], nada: ['nota', '', () => srL('Sin pruebas', 'No tests', 'Sem testes')] };
function srMedHtml(x) {
  const f = v => fx(v, x.m.dec, x.m.unit), [ic, cl, n] = SR_EST[x.e], nm = srN(x.m.label);
  const d = x.e === 'falta' ? (x.cual === 'antes' ? srL('Solo hay medidas del final.', 'Only measured at the end.', 'Só há medidas do final.') : srL('Solo hay medidas del principio.', 'Only measured at the start.', 'Só há medidas do início.'))
    : `${f(x.v0)} → ${f(x.v1)} (${srSig(x.ch, x.m.dec)}). ` + (x.e === 'pocas' ? srL(`Hay ${x.nd} ${x.nd === 1 ? 'día medido' : 'días medidos'}: hacen falta 5 para separar un cambio real del ruido.`, `${x.nd} test ${x.nd === 1 ? 'day' : 'days'}: 5 are needed to tell a real change from noise.`, `Há ${x.nd} ${x.nd === 1 ? 'dia medido' : 'dias medidos'}: são necessários 5 para separar uma mudança real do ruído.`)
      : x.e === 'igual' ? srL(`Un cambio de menos de ${f(x.um)} puede ser solo ruido.`, `A change under ${f(x.um)} may just be noise.`, `Uma mudança de menos de ${f(x.um)} pode ser só ruído.`) : srL(`Pasa el margen de error de ${f(x.um)}.`, `It passes the ${f(x.um)} margin of error.`, `Passa a margem de erro de ${f(x.um)}.`));
  return `<li class="${x.e}"><b>${nm}</b><em>${srIc(ic, cl)}${n()}</em><span>${d}</span></li>`;
}
function srInfHtml(X, solo) {
  const { C, E, a } = X, mej = Object.values(X.R).flat().filter(x => x.e === 'mejor'), menor = +a.age > 0 && +a.age < 18;
  const tit = mej.length ? srL(`Mejoró de verdad: ${mej.slice(0, 2).map(x => T(x.m.label)).join(mej.length > 2 ? ', ' : ' y ')}${mej.length > 2 ? ` y ${mej.length - 2} más` : ''}.`, `Really improved: ${mej.slice(0, 2).map(x => T(x.m.label)).join(mej.length > 2 ? ', ' : ' and ')}${mej.length > 2 ? ` and ${mej.length - 2} more` : ''}.`, `Melhorou de verdade: ${mej.slice(0, 2).map(x => T(x.m.label)).join(mej.length > 2 ? ', ' : ' e ')}${mej.length > 2 ? ` e mais ${mej.length - 2}` : ''}.`)
    : Object.values(X.A).some(e => ['igual', 'peor', 'mixto'].includes(e)) ? srL('Ninguna marca mejoró de forma clara en esta etapa.', 'No mark clearly improved in this stage.', 'Nenhuma marca melhorou com clareza nesta etapa.') : srL('Todavía no hay datos suficientes para decir si funcionó.', 'There isn’t enough data yet to say whether it worked.', 'Ainda não há dados suficientes para dizer se funcionou.');
  let bk = ''; if (E.blk) { const f = fvNow(a, eMas(E.d1, 1)); bk = f ? `<p>${srL('Perfil fuerza-velocidad', 'Force-velocity profile', 'Perfil força-velocidade')}: ${srL('desbalance', 'imbalance', 'desequilíbrio')} ${fx(E.blk.imb, 0, '%')} → ${fx(f.FVimb, 0, '%')} · Pmax ${fx(E.blk.Pmax, 1)} → ${fx(f.Pmax, 1, 'W/kg')}</p>` : ''; }
  return `<div class="srInf">${solo ? '' : `<h2>${esc(a.name)}</h2>`}<p class="mut">${esc(srEtNom(E))} · ${esc(eFecha(E.d0))} – ${esc(eFecha(E.d1))}</p><p class="srTit">${tit}</p>`
    + Object.entries(SR_AREA).map(([k, [n]]) => `<h3 class="srH3">${n()}</h3>` + (X.R[k].length ? `<ul class="srCam">${X.R[k].slice(0, 6).map(srMedHtml).join('')}</ul>` : `<p class="mut">${srL('No hay pruebas en estas fechas.', 'No tests on these dates.', 'Não há testes nestas datas.')}</p>`)).join('') + bk
    + (C.n ? `<h3 class="srH3">${srL('Lo que se cumplió', 'What was followed', 'O que foi cumprido')}</h3><p>${srL(`${C.h} de ${C.n} sesiones registradas`, `${C.h} of ${C.n} sessions logged`, `${C.h} de ${C.n} sessões registradas`)}${isFinite(C.r) ? ` · ${srL('carga', 'load', 'carga')} ${fx(C.r * 100)}${LANG === 'en' ? '%' : ' %'} ${srL('de la prevista en ellas', 'of what was planned for them', 'da prevista nelas')}` : ''}.${C.duro || C.suave ? ` ${srL(`Más duras: ${C.duro}. Más suaves: ${C.suave}.`, `Harder: ${C.duro}. Easier: ${C.suave}.`, `Mais fortes: ${C.duro}. Mais leves: ${C.suave}.`)}` : ''}</p>` : '')
    + (X.Q.length ? `<h3 class="srH3">${srL('Qué probar en la próxima etapa', 'What to try in the next stage', 'O que testar na próxima etapa')}</h3><ul class="srQ">${X.Q.map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : '')
    + `<p class="mut srPie3">${srL('Compara antes y después. Que algo mejore durante la etapa no prueba que el plan sea la causa', 'This compares before and after. An improvement during the stage doesn’t prove the plan caused it', 'Compara antes e depois. Uma melhora durante a etapa não prova que o plano seja a causa')}${menor ? srL(': a esta edad también mejora por crecer.', ': at this age, growing also brings improvement.', ': nesta idade também se melhora por crescer.') : srL(': también cuentan la técnica, el descanso y las condiciones de la prueba.', ': technique, rest and test conditions count too.', ': também contam a técnica, o descanso e as condições do teste.')}</p></div>`;
}
const SRE = { para: null, i: null };
function srBloqueHtml(para) {
  if (typeof entObjetivo !== 'function') return ''; srCss(); const A = entObjetivo(para), hoy = dayKey(Date.now()), Es = srEtapas(para), C = Es.filter(e => e.d1 < hoy), act = Es.find(e => e.d0 <= hoy && e.d1 >= hoy); if (!Es.length || !A.length) return '';
  if (SRE.para !== para) { SRE.para = para; SRE.i = null; } const i = C[SRE.i] ? SRE.i : C.length - 1, E = C[i];
  let h = `<div class="srEt" id="srEt" translate="no"><h3 class="entH3">${srL('¿Funcionó la etapa?', 'Did the stage work?', 'A etapa funcionou?')}</h3>`;
  if (!E) return h + `<p class="mut">${act ? srL(`«${srEtNom(act)}» termina el ${eFecha(act.d1)}. Ese día verás aquí qué mejoró de verdad en saltos, velocidad y fuerza. Para poder compararlo, mide en la primera y en la última semana.`, `“${srEtNom(act)}” ends on ${eFecha(act.d1)}. That day you’ll see here what really improved in jumps, speed and strength. To be able to compare, test in the first and last week.`, `«${srEtNom(act)}» termina em ${eFecha(act.d1)}. Nesse dia você verá aqui o que melhorou de verdade em saltos, velocidade e força. Para poder comparar, meça na primeira e na última semana.`) : srL('Cuando termine la primera etapa del plan, aquí verás qué mejoró de verdad.', 'When the first stage of the plan ends, you’ll see here what really improved.', 'Quando a primeira etapa do plano terminar, aqui você verá o que melhorou de verdade.')}</p></div>`;
  if (C.length > 1) h += `<label class="srCp">${srL('Etapa', 'Stage', 'Etapa')}<select id="srEtS">${C.map((e, k) => `<option value="${k}"${k === i ? ' selected' : ''}>${esc(srEtNom(e))} (${esc(eFecha(e.d0))} – ${esc(eFecha(e.d1))})</option>`).join('')}</select></label>`;
  if (A.length === 1) return h + srInfHtml(srInforme(A[0], E), 1) + '</div>';
  const X = A.map(a => srInforme(a, E)), con = (k, e) => X.filter(x => [].concat(e).includes(x.A[k])).length;
  h += (C.length > 1 ? '' : `<p class="mut">${esc(srEtNom(E))} · ${esc(eFecha(E.d0))} – ${esc(eFecha(E.d1))}</p>`) + `<ul class="srEq">${Object.entries(SR_AREA).map(([k, [n]]) => { const mj = con(k, 'mejor'), v = con(k, ['mejor', 'igual', 'peor', 'mixto']); return `<li><small>${n()}</small><b>${v ? `${mj} ${srL('de', 'of', 'de')} ${v}` : '—'}</b><span>${v ? srL('mejoraron de verdad', 'really improved', 'melhoraram de verdade') : srL('sin datos suficientes', 'not enough data', 'sem dados suficientes')}</span>${v && v < X.length ? `<em>${srL(`${X.length - v} sin datos suficientes`, `${X.length - v} without enough data`, `${X.length - v} sem dados suficientes`)}</em>` : ''}</li>`; }).join('')}</ul>`
    + `<div class="srTab"><table><thead><tr><th>${srL('Atleta', 'Athlete', 'Atleta')}</th>${Object.values(SR_AREA).map(([n]) => `<th>${n()}</th>`).join('')}<th>${srL('Sesiones', 'Sessions', 'Sessões')}</th></tr></thead><tbody>${X.map(x => `<tr><td><button type="button" class="srLnk" data-srinf="${esc(x.a.id)}">${esc(x.a.name)}</button></td>${Object.keys(SR_AREA).map(k => { const [ic, cl, n] = SR_EST[x.A[k]]; return `<td title="${n()}">${['nada', 'falta', 'pocas'].includes(x.A[k]) ? '<span class="mut">—</span>' : srIc(ic, cl)}<span class="srSo">${n()}</span></td>`; }).join('')}<td>${x.C.n ? `${x.C.h}/${x.C.n}` : '—'}</td></tr>`).join('')}</tbody></table></div>`
    + `<p class="srLey mut">${['mejor', 'igual', 'peor', 'mixto'].filter(e => X.some(x => Object.values(x.A).includes(e))).map(e => `<span>${srIc(SR_EST[e][0], SR_EST[e][1])}${SR_EST[e][2]()}</span>`).join('')}${X.some(x => Object.values(x.A).some(e => ['nada', 'falta', 'pocas'].includes(e))) ? `<span>— ${srL('Sin datos suficientes', 'Not enough data', 'Sem dados suficientes')}</span>` : ''}</p>`;
  // qué cambiar para el equipo: lo que más se repite entre sus atletas
  const cu = {}; X.forEach(x => x.Q.forEach(q => cu[q.replace(/\d+/g, '#')] ??= [q, 0])); X.forEach(x => x.Q.forEach(q => cu[q.replace(/\d+/g, '#')][1]++));
  const n = X.reduce((s, x) => s + x.C.n, 0), he = X.reduce((s, x) => s + x.C.h, 0), Q = Object.entries(cu).filter(([k, [, c]]) => c >= Math.max(2, X.length / 3) && !/^(Se registraron|# of|Foram registradas)/.test(k)).sort((x, y) => y[1][1] - x[1][1]).slice(0, 3);
  h += `<h3 class="srH3">${srL('Qué probar en la próxima etapa', 'What to try in the next stage', 'O que testar na próxima etapa')}</h3><ul class="srQ">${n && he / n < .7 ? `<li>${srL(`Se registraron ${he} de ${n} sesiones del equipo. Antes de cambiar el plan, busca que se cumpla.`, `${he} of the team’s ${n} sessions were logged. Before changing the plan, aim for it to be followed.`, `Foram registradas ${he} de ${n} sessões da equipe. Antes de mudar o plano, busque que ele seja cumprido.`)}</li>` : ''}${Q.map(([, [q, c]]) => `<li>${esc(q)} <span class="mut">(${c} ${srL('de', 'of', 'de')} ${X.length})</span></li>`).join('') || (n && he / n < .7 ? '' : `<li>${srL('No hay un consejo común: mira el informe de cada atleta.', 'There’s no shared advice: see each athlete’s report.', 'Não há um conselho comum: veja o relatório de cada atleta.')}</li>`)}</ul>`
    + `<p class="mut">${srL('Toca un nombre para ver su informe. Compara antes y después: no prueba que el plan sea la causa.', 'Tap a name to see their report. It compares before and after: it doesn’t prove the plan is the cause.', 'Toque em um nome para ver o relatório. Compara antes e depois: não prova que o plano seja a causa.')}</p></div>`;
  return h;
}
const srParaDe = a => { const M = entSt().macros; return ['a:' + a.id, 'g:' + a.grp, 'todos'].find(k => M[k]?.ids) || 'a:' + a.id; };
// aviso en Entrenador › Hoy: una etapa terminó en las últimas 2 semanas
function srAvisoEtapa(a) {
  const pa = esCoach() ? srParaDe(a) : 'a:' + a.id, hoy = dayKey(Date.now()), E = srEtapas(pa).filter(e => e.d1 < hoy && srDd(e.d1, hoy) <= 14).at(-1); if (!E) return '';
  return `<div class="srMed et" translate="no">${srIc('prog')}<div><b>${srL(`Terminó «${srEtNom(E)}»`, `“${srEtNom(E)}” is over`, `Terminou «${srEtNom(E)}»`)}</b><span>${srL('Mira qué mejoró de verdad y qué probar ahora.', 'See what really improved and what to try now.', 'Veja o que melhorou de verdade e o que testar agora.')}</span></div><button class="mark set" data-srver="${esc(pa)}">${srL('Ver el informe', 'See the report', 'Ver o relatório')}</button></div>`;
}

// ---------- estilos ----------
function srCss() {
  if ($('#srCss')) return; const s = document.createElement('style'); s.id = 'srCss'; s.textContent = `
.srCaja { display:block; } .srPide { margin:2px 0 8px; font-size:18px; } .srPide b { font:700 24px/1.1 var(--num, inherit); }
.srWhy { display:flex; gap:8px; align-items:flex-start; margin:0 0 8px; padding:10px 12px; border-radius:12px; background:var(--raise); font-size:14.5px; line-height:1.4; } .srWhy .ic { flex:none; margin-top:2px; } .srWhy.para, .srWhy.baja { border:1px solid color-mix(in srgb, var(--warn) 45%, var(--line)); }
.srUlt { margin:0 0 8px; font-size:14px; }
.srHe { list-style:none; margin:0 0 10px; padding:0; display:grid; gap:6px; } .srHe button { display:flex; align-items:center; gap:10px; width:100%; min-height:48px; padding:8px 12px; text-align:left; background:var(--raise); border:1px solid var(--line); border-radius:12px; color:var(--tx); font-size:15.5px; } .srHe i { flex:none; display:grid; place-items:center; width:26px; height:26px; border-radius:99px; background:var(--acc); color:var(--onacc); font:700 13px/1 var(--num, inherit); } .srHe span { flex:1; } .srHe .ic { flex:none; color:var(--mut); } .srHe .ed button { border-color:var(--acc); }
.srDesc { display:flex; align-items:center; gap:10px; margin:0 0 10px; padding:8px 8px 8px 14px; border-radius:12px; border:1px solid color-mix(in srgb, var(--acc) 45%, var(--line)); } .srDesc b { flex:1; font:700 24px/1 var(--num, inherit); font-variant-numeric:tabular-nums; } .srDesc em { display:none; flex:1; font-style:normal; font-weight:700; } .srDesc.fin b, .srDesc.fin > span { display:none; } .srDesc.fin em { display:block; } .srDesc button { min-height:44px; }
.srAh { padding:12px; border:1px solid var(--line2, var(--line)); border-radius:16px; } .srNu { display:block; margin:0 0 8px; font-weight:700; font-size:14.5px; }
.srFs { display:grid; grid-template-columns:repeat(auto-fit, minmax(136px, 1fr)); gap:12px; } .srSt small, .srRir small { display:block; margin:0 0 4px; color:var(--mut); font-size:13.5px; } .srSt > div { display:flex; border:1px solid var(--line); border-radius:14px; overflow:hidden; background:var(--raise); } .srSt button { flex:none; width:46px; min-height:58px; padding:0; border:0; border-radius:0; background:none; font-size:26px; line-height:1; color:var(--acc); touch-action:manipulation; } .srSt input { flex:1; min-width:0; width:100%; padding:0; border:0; background:none; text-align:center; font:700 25px/1 var(--num, inherit); color:var(--tx); }
.srRir { margin-top:12px; } .srRir > div { display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; } .srRir button { min-height:48px; padding:0; border-radius:12px; font-weight:700; font-size:16px; } .srRir button[aria-pressed=true], .srCh button[aria-pressed=true] { background:color-mix(in srgb, var(--acc) 22%, var(--card)); border-color:var(--acc); color:var(--tx); }
.srErr { margin:6px 0 0; min-height:0; color:var(--bad); font-size:14px; font-weight:600; } .srErr:empty { display:none; }
button.srOk { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; min-height:64px; margin-top:12px; font-size:19px; border-radius:16px; touch-action:manipulation; } .srOk .ic { width:22px; height:22px; }
.srFin { display:flex; gap:8px; align-items:center; margin:4px 0; font-size:17px; } .srPie button { min-height:52px; } .srPie2 { display:flex; justify-content:space-between; gap:8px; margin-top:6px; }
button.srLnk { background:none; border:0; padding:8px 2px; min-height:44px; color:var(--acc); text-decoration:underline; text-underline-offset:3px; font-size:14.5px; text-align:left; box-shadow:none; } button.srLnk.mal { color:var(--bad); } .srOkL button.srLnk, .srTab button.srLnk { padding:0; }
.srCmo { margin:10px 0 0; } .srCmo summary { min-height:44px; display:flex; align-items:center; color:var(--mut); cursor:pointer; }
.srFs:has(> :nth-child(2)) { grid-template-columns:1.38fr 1fr; } @media (max-width:400px) { .srFs { gap:8px; } .srSt button { width:40px; } } @media (max-width:350px) { .srSt button { width:34px; } .srSt input { font-size:22px; } }
.srLey { display:flex; flex-wrap:wrap; gap:4px 14px; margin:8px 0 14px; font-size:13.5px; } .srLey span { display:inline-flex; align-items:center; gap:5px; } #srEt, #wkPlan { scroll-margin-top:76px; }
.srCp { display:block; margin:8px 0; color:var(--mut); font-size:13.5px; } .srCp :is(input, select) { display:block; width:100%; min-height:48px; margin-top:4px; font-size:16px; } .row > .srCp { flex:1 1 90px; margin:0; }
.srCh { display:flex; flex-wrap:wrap; gap:6px; margin:4px 0 8px; } .srCh button { min-height:44px; font-size:14px; }
.srRes, .srPx, .srLog, .srDias, .srEjs, .srCam, .srEq { list-style:none; margin:8px 0; padding:0; } .srRes li { padding:8px 0; border-bottom:1px solid var(--line); } .srRes b, .srRes span { display:block; } .srRes span { color:var(--mut); font-size:14.5px; }
.srOkT { display:flex; align-items:center; gap:8px; margin:4px 0; } .srPx li { display:grid; grid-template-columns:1fr auto; gap:2px 10px; padding:10px 0; border-bottom:1px solid var(--line); } .srPx em { font-style:normal; font-weight:700; white-space:nowrap; } .srPx em .ic { margin-right:4px; } .srPx em.sube, .srProx.sube b { color:var(--ok); } .srPx span { grid-column:1/-1; color:var(--mut); font-size:14px; }
.srMed { display:flex; align-items:center; flex-wrap:wrap; gap:10px; margin:0 0 12px; padding:12px; border:1px solid color-mix(in srgb, var(--acc) 40%, var(--line)); border-radius:14px; text-align:left; } .srMed > .ic { flex:none; width:22px; height:22px; color:var(--acc); } .srMed > div { flex:1 1 150px; } .srMed b, .srMed span { display:block; } .srMed span { color:var(--mut); font-size:14px; } .srMed button { min-height:46px; }
.srProx { margin:10px 0; padding:14px; border-radius:16px; background:var(--raise); border:1px solid var(--line); } .srProx small, .srProx span { display:block; color:var(--mut); font-size:14px; } .srProx b { display:block; margin:2px 0 4px; font:700 25px/1.2 var(--num, inherit); }
.srH3 { margin:16px 0 6px; font-size:16px; } .srLog li { display:grid; grid-template-columns:58px 1fr auto; gap:8px; align-items:baseline; padding:9px 0; border-bottom:1px solid var(--line); } .srLog small { color:var(--mut); } .srLog span { line-height:1.7; } .srLog b { font-weight:600; } .srLog i { margin:0 7px 0 2px; font-style:normal; font-size:12px; color:var(--mut); vertical-align:super; } .srLog em { font-style:normal; color:var(--mut); font-size:14px; white-space:nowrap; }
#wkPlan .srTot { margin:0 0 8px; } #wkPlan .srTot b { font:700 22px/1 var(--num, inherit); } .srBl { margin:0 0 12px; border:1px solid var(--line); border-radius:14px; overflow:hidden; } .srBl h3 { display:flex; align-items:center; gap:8px; margin:0; padding:11px 14px; font-size:15px; background:var(--raise); } .srBl h3 b { margin-left:auto; } .srBl.falta h3 .ic, .srBl.duro h3 .ic { color:var(--warn); } .srBl.suave h3 .ic { color:var(--mut); }
.srBl ul { list-style:none; margin:0; padding:0; } .srBl li button { display:grid; grid-template-columns:1fr 18px; align-items:center; gap:2px 8px; width:100%; min-height:56px; padding:9px 14px; border:0; border-top:1px solid var(--line); border-radius:0; background:none; text-align:left; color:var(--tx); box-shadow:none; } .srBl li span { grid-column:1; color:var(--mut); font-size:14px; line-height:1.35; } .srBl li .ic { grid-column:2; grid-row:1/3; width:16px; height:16px; color:var(--mut); transform:rotate(-90deg); }
.srOkL { display:flex; gap:8px; } .srOkL .ic { flex:none; margin-top:3px; } .srOkL button.srLnk { min-height:28px; }
#srDlg { width:min(600px, calc(100vw - 20px)); max-width:none; max-height:calc(100dvh - 24px); padding:0; border-radius:18px; overflow:hidden; } #srDlg[open] { display:flex; flex-direction:column; } .srVe { flex:1; overflow:auto; overscroll-behavior:contain; padding:18px 18px 6px; } .srVe h2 { margin:0; } .srVe h2 + p { margin-top:2px; } .srVp { padding:10px 18px max(14px, env(safe-area-inset-bottom)); } .srVp button { width:100%; min-height:48px; }
.srDias > li { padding:12px 0; border-bottom:1px solid var(--line); } .srDc { display:flex; justify-content:space-between; gap:8px; } .srDc b { text-transform:capitalize; } .srDc em { font-style:normal; font-size:14px; color:var(--mut); } .srDias .duro .srDc em, .srDias .falta .srDc em { color:var(--warn); } .srDc em .ic { margin-right:4px; } .srCmp { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:6px; font-size:14.5px; line-height:1.4; } .srCmp small { display:block; color:var(--mut); }
.srEjs li { display:grid; grid-template-columns:1fr 18px; gap:0 8px; padding:7px 0; font-size:14px; border-top:1px dashed var(--line); } .srEjs span { grid-column:1; color:var(--mut); } .srEjs .ic { grid-column:2; grid-row:1; }
.srEt { margin-top:22px; } .srTit { margin:4px 0; font-size:18px; font-weight:700; line-height:1.3; } .srCam li { display:grid; grid-template-columns:1fr auto; gap:2px 10px; padding:9px 0; border-bottom:1px solid var(--line); } .srCam em { font-style:normal; font-size:14px; font-weight:600; text-align:right; } .srCam em .ic { margin-right:4px; } .srCam span { grid-column:1/-1; color:var(--mut); font-size:14px; line-height:1.4; } .srCam .mejor em { color:var(--ok); } .srCam .peor em { color:var(--warn); } .srCam .falta em, .srCam .pocas em { color:var(--mut); }
.srQ { margin:6px 0; padding-left:20px; } .srQ li { margin:6px 0; line-height:1.45; } .srPie3 { margin-top:14px; }
.srEq { display:grid; grid-template-columns:repeat(auto-fit, minmax(96px, 1fr)); gap:8px; } .srEq li { padding:12px; border:1px solid var(--line); border-radius:14px; background:var(--raise); } .srEq small, .srEq span, .srEq em { display:block; color:var(--mut); font-size:13px; font-style:normal; line-height:1.3; } .srEq b { display:block; margin:2px 0; font:700 21px/1.2 var(--num, inherit); } .srEq em { margin-top:4px; font-size:12px; }
.srTab { overflow-x:auto; } .srTab table { width:100%; } .srTab td, .srTab th { text-align:center; } .srTab td:first-child, .srTab th:first-child { text-align:left; } .srSo { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
`; document.head.append(s);
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-srsig], [data-srhoy], [data-srlib], [data-srat], [data-srinf], [data-srver], [data-srsem]'); if (!b) return; const d = b.dataset;
  if (d.srsig) { const a = db.athletes.find(x => x.id === d.srsig); if (a) { if (!db.ro) srPend(a); } }
  else if ('srhoy' in d) entGuiada(athlete()); else if ('srlib' in d) srLibre(athlete()); else if (d.srat) srAtleta(d.srat);
  else if (d.srinf) { const a = db.athletes.find(x => x.id === d.srinf), hoy = dayKey(Date.now()), C = srEtapas(SRE.para).filter(x => x.d1 < hoy), E = C[SRE.i] ?? C.at(-1); if (a && E) srVent(srInfHtml(srInforme(a, E))); }
  else if (d.srver) { ENT.f = { ...(ENT.f || {}), para: d.srver }; ENT.v = 'plan'; if (mode === 'entreno') entDibuja(); else vIr('entreno'); setTimeout(() => $('#srEt')?.scrollIntoView({ block: 'start' }), 60); }
  else if ('srsem' in d) { localStorage.setItem(GRP_KEY, d.srsem); renderGroups(); renderWeek.off = eDia(dayKey(Date.now())) === 0 ? -1 : 0;   // el lunes, ayer fue la semana pasada
    vIr('cmp'); const i = subCards('cmp').findIndex(c => c.querySelector('#wkPlan')); if (i >= 0) subOpen(i); }
});
document.addEventListener('change', e => { if (e.target.id === 'srEtS') { SRE.i = +e.target.value; entDibuja(); $('#srEt')?.scrollIntoView({ block: 'start' }); } });
srCss();
MODS.p.then(() => { if (mode === 'home' && (srMedias().length || esCoach())) refresh(); });
