// ---------- Test directo de 1RM: calentamiento, intentos subiendo de peso con sus descansos y el 1RM guardado para las rutinas ----------
// Protocolo de la NSCA (Haff y Triplett 2016): calentamiento general, series cada vez más pesadas con menos repeticiones y
// 3 a 5 intentos de 1 repetición con 3 a 5 min de descanso (de Salles 2009). Fiable de un día a otro (Grgic 2020), mejor con
// técnica dominada (Ritti-Dias 2011). Menores de 18: test de repeticiones (6 a 12) y 1RM estimado con Epley y Brzycki, sin
// intentos máximos (criterio de Ímpetu, en línea con el límite del 80 % del gimnasio; Faigenbaum 2009). Menores de 12: sin test con carga.
// Usa de app.js: $, esc, db, athlete, perf, persist, fx, uid, exKey, rmOf, CALC, sonido, say, injActive, vbt1RM, T, pregunta, renderRoutine;
// de salud.js: salUlt, salEstado, salAbre. El test a medias se guarda en este teléfono (saltolab_rm1run) por si se cierra la app.

const R1_KEY = 'saltolab_rm1run';
// ejercicio: [tren superior (1) o inferior (0), cuándo cuenta la repetición, seguridad: a = ayudante o topes, p = soltar la barra al suelo, m = máquina]
const R1_EJ = {
  'Sentadilla': [0, 'Cuenta si la cadera baja hasta que el muslo queda paralelo al suelo (o más abajo) y subes sin ayuda.', 'a'],
  'Press de banca': [1, 'Cuenta si la barra toca el pecho sin rebotar, los glúteos no se despegan del banco y terminas con los codos extendidos.', 'a'],
  'Peso muerto': [0, 'Cuenta si la espalda se mantiene recta todo el recorrido y terminas de pie con la cadera y las rodillas extendidas.', 'p'],
  'Sentadilla frontal': [0, 'Cuenta si la cadera baja hasta que el muslo queda paralelo al suelo (o más abajo), los codos siguen altos y subes sin ayuda.', 'a'],
  'Press militar con barra': [1, 'Cuenta si llevas la barra de los hombros hasta los brazos extendidos sin impulso de las piernas ni arquear la espalda.', 'a'],
  'Hip thrust': [0, 'Cuenta si arriba el tronco y los muslos quedan en línea y aguantas 1 segundo.', 'p'],
  'Prensa de piernas': [0, 'Cuenta si bajas hasta que las rodillas forman un ángulo recto (o más) y extiendes sin despegar la cadera del asiento.', 'm']
};
const R1_SEG = { a: 'Hay un ayudante atento o la barra tiene topes de seguridad a la altura correcta.', p: 'Hay espacio libre alrededor y la barra se puede soltar al suelo sin peligro.', m: 'La máquina tiene los topes de seguridad puestos.' };
const R1_VBT = { 'Sentadilla': 'Sentadilla', 'Press de banca': 'Press banca', 'Peso muerto': 'Peso muerto', 'Hip thrust': 'Hip thrust' };   // nombres del test de velocidad
// calentamiento: [% del 1RM aproximado, repeticiones, descanso después en s]
const R1_CAL = { d: [[0.5, 8, 60], [0.7, 4, 120], [0.8, 2, 180], [0.9, 1, 180]], r: [[0.4, 8, 60], [0.55, 5, 120]] };
const R1_MAX = { d: 5, r: 3 }, R1_DESC = { d: 240, r: 180 }, R1_REPS = [6, 12];
const R1F = { aid: null, ex: 'Sentadilla', otro: '', sup: '0', est: '', inc: '2.5', sk: '', sr: '', edad: '', ck: {} };   // el formulario de antes de empezar
let R1 = (() => { try { const x = JSON.parse(localStorage.getItem(R1_KEY) || 'null'); return x && typeof x === 'object' && x.aid && Array.isArray(x.cal) ? x : null; } catch { return null; } })();
const r1Pon = () => R1 ? localStorage.setItem(R1_KEY, JSON.stringify(R1)) : localStorage.removeItem(R1_KEY);
const r1Ocupado = () => !!R1 && R1.f !== 'fin';   // con el test en marcha la app no se recarga sola para actualizarse
const r1Kg = x => fx(x, x % 1 ? 1 : 0, 'kg');
const r1Red = (x, inc = R1.inc) => Math.max(inc, Math.round(x / inc) * inc);
const r1Ico = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const r1Nom = id => db.athletes.find(x => x.id === id)?.name ?? '';
const r1Edad = a => +a?.age > 0 ? (+a.age < 12 ? 'n' : +a.age < 18 ? 'm' : 'a') : R1F.edad;
const r1Ex = () => R1F.ex === 'Otro' ? R1F.otro.trim().slice(0, 30) : R1F.ex;
const r1Sup = () => R1F.ex === 'Otro' ? R1F.sup === '1' : !!R1_EJ[R1F.ex]?.[0];

// lo que ya se sabe de su fuerza: el 1RM guardado o el de la velocidad de la barra
function r1Previo(a, ex) {
  const r = exKey(ex) && db.rms.find(x => x.athlete === a.id && exKey(x.ex) === exKey(ex));
  if (r) return { kg: r.kg, txt: `Último 1RM guardado: ${r1Kg(r.kg)}` };
  let v = NaN; try { if (R1_VBT[ex] && typeof vbt1RM === 'function') v = vbt1RM(a.id, R1_VBT[ex]); } catch {}
  return isFinite(v) && v > 0 ? { kg: Math.round(v * 2) / 2, txt: `Estimado con la velocidad de la barra: ${r1Kg(Math.round(v * 2) / 2)}` } : null;
}
// qué falta para poder empezar (salud, edad, lesiones) y las casillas de seguridad
function r1Puertas(a) {
  const ed = r1Edad(a), [sal] = typeof salEstado === 'function' && typeof salUlt === 'function' ? salEstado(salUlt(a.id)) : ['ok'];
  const yo = perf === 'atleta', les = db.injuries.filter(x => x.athlete === a.id && injActive(x));
  const cab = les.some(x => x.zone === 'Cabeza');   // golpe en la cabeza sin el alta: ningún esfuerzo máximo, ni con casilla
  return { ed, sal, yo, les, cab, bloq: cab || ed === 'n' || sal === 'med' || (sal === 'sin' && yo) };
}
function r1Prep(a) {
  const p = r1Puertas(a), ex = r1Ex(), pr = ex && r1Previo(a, ex), seg = R1F.ex === 'Otro' ? 'a' : R1_EJ[R1F.ex]?.[2] ?? 'a';
  let h = `<p class="mut" style="margin:0 0 8px">Un 1RM medido de verdad es la base más exacta para calcular los kilos de las rutinas. Ímpetu te guía paso a paso: calentamiento, intentos subiendo de peso y los descansos con su cronómetro.</p>`;
  if (!(+a.age > 0)) h += `<div class="row" style="margin-top:0"><label>Edad de <span translate="no">${esc(a.name)}</span><select id="r1Edad"><option value="">Elige</option><option value="a"${R1F.edad === 'a' ? ' selected' : ''}>18 años o más</option><option value="m"${R1F.edad === 'm' ? ' selected' : ''}>Entre 12 y 17 años</option><option value="n"${R1F.edad === 'n' ? ' selected' : ''}>Menos de 12 años</option></select></label></div>`;
  if (p.ed === 'n') return h + `<p class="r1Av">${r1Ico('escudo')}<span>Antes de los 12 años Ímpetu no propone tests con carga. A esta edad la fuerza se trabaja con el propio peso y con juegos; para medirla sirven el salto horizontal, el CMJ o la prensión manual.</span></p>`;
  if (p.cab) return h + `<p class="r1Av">${r1Ico('alerta', 'aw')}<span>Hay una lesión de cabeza activa. Con un golpe en la cabeza no se hace un esfuerzo máximo: primero se completan los 6 pasos de vuelta al deporte y un médico da el alta. Cuando la tenga, márcala en «Vuelta al deporte» y podrás hacer el test.</span></p><div class="row"><button data-lesvuelta>Abrir los 6 pasos de vuelta al deporte</button></div>`;
  if (p.sal === 'med') return h + `<p class="r1Av">${r1Ico('alerta', 'aw')}<span>El cuestionario de salud dice que consulte a un médico antes de entrenar fuerte. Con el visto bueno médico, márcalo en el cuestionario y podrás hacer el test.</span></p><div class="row"><button id="r1Sal">Abrir el cuestionario de salud</button></div>`;
  if (p.sal === 'sin' && p.yo) return h + `<p class="r1Av">${r1Ico('corazon', 'aw')}<span>Antes de un esfuerzo máximo, responde el cuestionario de salud. Es un minuto y se repite una vez al año.</span></p><div class="row"><button id="r1Sal" class="mark set">Responder el cuestionario</button></div>`;
  if (p.ed === 'm') h += `<p class="r1Av">${r1Ico('escudo')}<span>Para menores de 18 años Ímpetu no hace intentos de 1 repetición máxima: hace un test de 6 a 12 repeticiones y calcula el 1RM con ellas. Siempre con un entrenador al lado.</span></p>`;
  h += `<div class="row" style="margin-top:0"><label>Ejercicio<select id="r1Ex">${[...Object.keys(R1_EJ), 'Otro'].map(k => `<option value="${esc(k)}"${R1F.ex === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>`
    + (R1F.ex === 'Otro' ? `<label>Nombre<input id="r1Otro" maxlength="30" value="${esc(R1F.otro)}" style="width:140px"></label><label>Tipo<select id="r1Tren"><option value="0"${R1F.sup !== '1' ? ' selected' : ''}>Piernas o cadera</option><option value="1"${R1F.sup === '1' ? ' selected' : ''}>Brazos, pecho o espalda</option></select></label>` : '') + `</div>`;
  h += `<div class="row"><label>1RM aproximado (kg)<input type="number" id="r1Est" step="0.5" min="0" inputmode="decimal" value="${esc(R1F.est)}" style="width:100px"></label>`
    + `<label>Subir de<select id="r1Inc">${['1', '2', '2.5', '5'].map(k => `<option value="${k}"${R1F.inc === k ? ' selected' : ''}>${fx(+k, k.includes('.') ? 1 : 0, 'kg')}</option>`).join('')}</select></label></div>`;
  h += `<p class="mut" style="margin:4px 0 0">${pr ? `<span>${pr.txt}</span>. ` : ''}<span>Si no estás seguro, pon una cifra prudente: es mejor subir que fallar el primer intento.</span></p>`;
  h += `<details class="r1Calc"${R1F.sk || R1F.sr ? ' open' : ''}><summary>¿No lo sabes? Calcúlalo con una serie reciente</summary><div class="row"><label>Peso (kg)<input type="number" id="r1Sk" step="0.5" min="0" inputmode="decimal" value="${esc(R1F.sk)}" style="width:90px"></label><label>Repeticiones al fallo<input type="number" id="r1Sr" min="1" max="12" step="1" inputmode="numeric" value="${esc(R1F.sr)}" style="width:90px"></label></div></details>`;
  const ck = [['tec', 'Técnica dominada en este ejercicio con pesos altos.'], ['dol', 'Hoy sin dolor, lesión ni enfermedad.'], ['rec', 'Sin entrenamiento fuerte de estos músculos en las últimas 48 horas.'], ['seg', R1_SEG[seg]]];
  if (p.sal === 'sin') ck.push(['sal', 'Sin el cuestionario de salud al día: comprobé que puede hacer un esfuerzo máximo (sin problemas de corazón, tensión alta ni mareos).']);
  if (p.les.length) ck.push(['les', 'Lesión activa: ya hay alta o visto bueno para cargar al máximo.']);
  h += `<h3 style="margin:12px 0 4px">Antes de empezar</h3><div class="r1Ck">${ck.map(([k, t]) => `<label><input type="checkbox" data-r1ck="${k}"${R1F.ck[k] ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  if (p.sal === 'sin') h += `<div class="row"><button id="r1Sal">Responder el cuestionario de salud</button></div>`;
  h += `<p class="mut" style="margin:8px 0 0">Para el test si aparece dolor agudo o mareo, o si la técnica se rompe. Si es la primera vez con este ejercicio, practica antes 2 a 4 semanas.</p>`
    + `<div class="row"><button id="r1Go" class="mark set" style="flex:1">${r1Ico('play')}Empezar el test</button></div><p id="r1Msg" class="mut" style="margin:4px 0 0"></p>`;
  return h;
}
function r1Listo(a) {   // qué falta para empezar, o '' si está todo
  const ex = r1Ex(), est = +R1F.est, ck = [...$$('[data-r1ck]')];
  if (!r1Edad(a)) return 'Elige la edad.';
  if (!ex) return 'Escribe el nombre del ejercicio.';
  if (!(est > 0)) return 'Escribe el 1RM aproximado, o calcúlalo con una serie reciente.';
  if (ck.some(x => !x.checked)) return 'Marca las casillas de «Antes de empezar».';
  return '';
}
function r1Enlaza(a) {
  const box = $('#r1Box'), msg = () => { const m = r1Listo(a); $('#r1Msg') && ($('#r1Msg').textContent = m); $('#r1Go') && ($('#r1Go').disabled = !!m); };
  const de = (id, k, re) => { const e = $(id); if (e) e.oninput = e.onchange = () => { R1F[k] = e.value; if (re) { box._h = ''; r1Dibuja(); } else msg(); }; };
  de('#r1Edad', 'edad', 1); de('#r1Ex', 'ex', 1); de('#r1Tren', 'sup', 0); de('#r1Otro', 'otro', 0); de('#r1Inc', 'inc', 0);
  de('#r1Est', 'est', 0);
  const calc = () => { R1F.sk = $('#r1Sk').value; R1F.sr = $('#r1Sr').value; const k = +R1F.sk, r = Math.round(+R1F.sr);
    if (k > 0 && r >= 1 && r <= 12) { R1F.est = String(Math.round(CALC.oneRM(k, r) * 2) / 2); $('#r1Est').value = R1F.est; } msg(); };
  ['#r1Sk', '#r1Sr'].forEach(id => { const e = $(id); if (e) e.oninput = calc; });
  $$('[data-r1ck]').forEach(c => c.onchange = () => { R1F.ck[c.dataset.r1ck] = c.checked; msg(); });
  const s = $('#r1Sal'); if (s) s.onclick = () => { if (typeof salAbre === 'function') { salAbre(a); $('#salDlg')?.addEventListener('close', () => { box._h = ''; r1Dibuja(); }, { once: true }); } };
  const g = $('#r1Go'); if (g) g.onclick = () => { if (!r1Listo(a)) r1Empieza(a); else msg(); };
  if ($('#r1Est') && !R1F.est) { const pr = r1Previo(a, r1Ex()); if (pr) { R1F.est = String(pr.kg); $('#r1Est').value = R1F.est; } }
  if (g) msg();
}
function r1Empieza(a) {
  if (r1Puertas(a).bloq) return r1Dibuja();
  const tipo = r1Edad(a) === 'm' ? 'r' : 'd', inc = +R1F.inc || 2.5, est = +R1F.est, red = x => Math.max(inc, Math.round(x / inc) * inc);
  const cal = R1_CAL[tipo].map(([p, n, d]) => [red(est * p), n, d]);
  R1 = { aid: a.id, ex: r1Ex(), sup: r1Sup(), tipo, est, inc, cal, f: 'gen', i: 0, int: [], sig: red(est * (tipo === 'd' ? 1 : 0.7)), t: 0, av: 0, d0: new Date().toISOString() };
  R1F.ck = {}; r1Pon(); r1Wake(true); sonido?.('toque'); r1Dibuja(); scrollTo({ top: $('#r1Box').closest('section')?.offsetTop ?? 0 });
}
// siguiente intento de 1 repetición: sube según cómo se sintió; tras un fallo, el punto medio con el último válido (NSCA: 3 a 5 intentos)
function r1SigD(sens) {
  const I = R1.int, u = I.at(-1), ok = I.filter(x => x.ok), best = ok.length ? Math.max(...ok.map(x => x.kg)) : 0;
  const fallos = I.filter(x => !x.ok && x.kg > best).map(x => x.kg), techo = fallos.length ? Math.min(...fallos) : Infinity;
  if (sens === 'max' || I.length >= R1_MAX.d || (I.length >= 2 && !u.ok && !I.at(-2).ok)) return null;
  let n;
  if (u.ok) n = Math.max(best + R1.inc, r1Red(best * (1 + (sens === 'facil' ? (R1.sup ? 0.05 : 0.075) : 0.025))));
  else if (!best) return r1Red(u.kg * 0.95) < u.kg ? r1Red(u.kg * 0.95) : null;
  else n = techo;
  if (n >= techo) { const m = r1Red((best + techo) / 2); return m > best && m < techo ? m : null; }
  return n;
}
function r1SigR(n) {   // test de repeticiones: de 6 a 11 vale; 12 o más, más peso; menos de 6, menos peso
  const u = R1.int.at(-1);
  if (n >= R1_REPS[0] && n < R1_REPS[1]) return null;
  if (R1.int.length >= R1_MAX.r) return null;
  const lig = R1.int.filter(x => x.reps >= R1_REPS[1]).map(x => x.kg), pes = R1.int.filter(x => x.reps < R1_REPS[0]).map(x => x.kg);
  const lo = lig.length ? Math.max(...lig) : 0, hi = pes.length ? Math.min(...pes) : Infinity;
  let k = n >= R1_REPS[1] ? Math.max(u.kg + R1.inc, r1Red(u.kg * 1.1)) : r1Red(u.kg * (n ? 0.9 : 0.8));
  if (k <= lo || k >= hi) { k = r1Red((lo + hi) / 2); if (!(k > lo && k < hi)) return null; }   // entre el peso que fue ligero y el que fue pesado
  return k;
}
function r1Resultado() {
  const I = R1.int;
  if (R1.tipo === 'd') { const ok = I.filter(x => x.ok); return ok.length ? { kg: Math.max(...ok.map(x => x.kg)), m: 'd' } : null; }
  const v = I.filter(x => x.reps >= R1_REPS[0] && x.reps < R1_REPS[1]).at(-1) || I.filter(x => x.reps >= 1).at(-1);
  if (!v) return null;
  const r = Math.min(12, v.reps);
  return { kg: Math.round(CALC.oneRM(v.kg, r) * 2) / 2, m: 'e', apx: v.reps >= R1_REPS[1] || v.reps < R1_REPS[0], de: v };
}
function r1Descansa(s) { R1.t = Date.now() + s * 1000; R1.av = 0; }
function r1Paso(f) { f(); r1Pon(); document.getElementById('r1Box')._h = ''; r1Dibuja(); }
// pantalla del test en marcha
function r1Corre(box) {
  const a = { name: r1Nom(R1.aid) }, d = R1.tipo === 'd', ej = R1_EJ[R1.ex], nCal = R1.cal.length, sigue = Math.max(0, R1.t - Date.now());
  const tot = nCal + 1 + R1_MAX[R1.tipo], hechos = R1.f === 'gen' ? 0 : R1.f === 'cal' ? 1 + R1.i : R1.f === 'fin' ? tot : 1 + nCal + R1.int.length;
  let h = `<div class="r1Cab"><div><small><span translate="no">${esc(a.name)}</span> · ${esc(R1.ex)}</small>${d ? '' : '<b>Test de repeticiones</b>'}</div><i class="r1Bar"><i style="width:${Math.round(hechos / tot * 100)}%"></i></i></div>`;
  if (R1.f !== 'fin' && R1.f !== 'sens' && sigue > 0) h += `<div class="r1Desc"><span>Descansa</span><b id="r1Reloj">${mmss(Math.ceil(sigue / 1000))}</b><div class="row" style="margin:0"><button id="r1Mas">+30 s</button><button id="r1Ya">Saltar el descanso</button></div></div>`;
  if (R1.f === 'gen') h += `<div class="r1Paso"><small>Paso 1 · Calentamiento general</small><b>5 a 10 minutos</b><p>Movimiento suave (bici, trote o comba) y movilidad de cadera, hombros y tobillos, hasta sudar un poco.</p><div class="row"><button id="r1Hecho" class="mark set" style="flex:1">${r1Ico('ok')}Hecho</button></div></div>`;
  else if (R1.f === 'cal') { const [kg, n] = R1.cal[R1.i];
    h += `<div class="r1Paso"><small>Serie de calentamiento <span>${R1.i + 1}/${nCal}</span></small><b>${r1Kg(kg)} <span class="r1x">× ${n}</span></b><p>Rápido y con buena técnica, sin llegar a cansarse. Sirve para preparar los músculos y practicar el movimiento con peso.</p><div class="row"><button id="r1Hecho" class="mark set" style="flex:1">${r1Ico('ok')}Hecha</button></div></div>`; }
  else if (R1.f === 'int') { const n = R1.int.length + 1;
    h += `<div class="r1Paso r1Int"><small>Intento <span>${n}/${R1_MAX[R1.tipo]}</span></small><b>${r1Kg(R1.sig)} <span class="r1x">× ${d ? 1 : 'máx.'}</span></b>`
      + `<p>${d ? 'Una sola repetición, con toda la intención y la mejor técnica.' : 'Todas las repeticiones que salgan con buena técnica, hasta 12 como máximo. Para cuando la técnica empiece a fallar.'}</p>`
      + (ej ? `<p class="mut">${ej[1]}</p>` : '')
      + `<details class="r1Calc"><summary>Cambiar el peso</summary><div class="row"><label>Peso (kg)<input type="number" id="r1Sig" step="0.5" min="0" inputmode="decimal" value="${R1.sig}" style="width:100px"></label></div></details>`
      + (d ? `<div class="row"><button id="r1Ok" class="mark set" style="flex:1">${r1Ico('ok')}Válido</button><button id="r1No" style="flex:1">No válido</button></div>`
        : `<div class="row"><label>Repeticiones válidas<input type="number" id="r1Reps" min="0" max="30" step="1" inputmode="numeric" style="width:90px"></label><button id="r1RepOk" class="mark set">Guardar</button></div>`)
      + `</div>`; }
  else if (R1.f === 'sens') h += `<div class="r1Paso"><small>Intento válido: <span>${r1Kg(R1.int.at(-1).kg)}</span></small><b>¿Cómo se sintió?</b><div class="r1Sens"><button data-r1s="facil"><b>Fácil</b><small>Quedaban 2 o más</small></button><button data-r1s="duro"><b>Duro</b><small>Quedaba 1, quizá</small></button><button data-r1s="max"><b>Al máximo</b><small>Terminar aquí</small></button></div></div>`;
  else if (R1.f === 'fin') h += r1Fin();
  if (R1.int.length) h += `<table style="margin-top:10px"><thead><tr><th>Intento</th><th>Peso</th><th>Resultado</th></tr></thead><tbody>${R1.int.map((x, i) => `<tr><td>${i + 1}</td><td>${r1Kg(x.kg)}</td><td>${d ? (x.ok ? '<b>Válido</b>' : 'No válido') : `<b>${x.reps}</b> <span>reps</span>`}</td></tr>`).join('')}</tbody></table>`;
  if (R1.f !== 'fin') h += `<div class="row"><button id="r1Can" class="vdLnk">Cancelar el test</button></div>`;
  box.innerHTML = h; box._h = '';
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  on('#r1Mas', () => r1Paso(() => { R1.t = Math.max(R1.t, Date.now()) + 30000; R1.av = 0; }));
  on('#r1Ya', () => r1Paso(() => { R1.t = 0; }));
  on('#r1Hecho', () => r1Paso(() => {
    if (R1.f === 'gen') { R1.f = 'cal'; R1.i = 0; return; }
    r1Descansa(R1.cal[R1.i][2]); if (++R1.i >= nCal) R1.f = 'int'; }));
  const sig = $('#r1Sig'); if (sig) sig.onchange = () => { const v = +sig.value; if (v > 0) { R1.sig = Math.round(v * 2) / 2; r1Pon(); } };
  on('#r1Ok', () => r1Paso(() => { R1.int.push({ kg: R1.sig, ok: true }); R1.f = 'sens'; sonido?.('guardado'); }));
  on('#r1No', () => r1Paso(() => { R1.int.push({ kg: R1.sig, ok: false }); r1Sigue(r1SigD()); }));
  $$('[data-r1s]').forEach(b => b.onclick = () => r1Paso(() => r1Sigue(r1SigD(b.dataset.r1s))));
  on('#r1RepOk', () => { const n = Math.round(+$('#r1Reps').value); if (!($('#r1Reps').value !== '' && n >= 0 && n <= 30)) return $('#r1Reps').focus();
    r1Paso(() => { R1.int.push({ kg: R1.sig, reps: n }); r1Sigue(r1SigR(n)); }); });
  on('#r1Can', async () => { if (await pregunta('¿Descartar el test a medias?')) { R1 = null; r1Pon(); r1Wake(false); box._h = ''; r1Dibuja(); } });
  on('#r1Guarda', r1Guarda);
  on('#r1Otra', () => { R1 = null; r1Pon(); r1Wake(false); box._h = ''; r1Dibuja(); });
  r1Reloj();
}
function r1Sigue(n) {
  if (n == null) { R1.f = 'fin'; R1.t = 0; r1Wake(false); sonido?.('listo'); return; }
  R1.sig = n; R1.f = 'int'; r1Descansa(R1_DESC[R1.tipo]);
}
function r1Fin() {
  const r = r1Resultado(), a = db.athletes.find(x => x.id === R1.aid), d = R1.tipo === 'd';
  if (!r) { const u = R1.int.at(-1), p = u ? r1Red(u.kg * 0.9) : 0;
    return `<div class="r1Paso"><small>Test terminado</small><b>Sin intento válido</b><p>Repite el test otro día, con 48 horas de descanso, y empieza con un peso más bajo${p ? `: <span>prueba con un 1RM aproximado de</span> ${r1Kg(p)}` : ''}.</p><div class="row"><button id="r1Otra" class="mark set" style="flex:1">Cerrar</button></div></div>`; }
  const prev = db.rms.find(x => x.athlete === R1.aid && exKey(x.ex) === exKey(R1.ex)), dif = prev && !R1.guardado ? r.kg - prev.kg : NaN;
  const pcts = (d ? [95, 90, 85, 80, 75, 70, 60] : [80, 75, 70, 60, 50]).map(p => `<tr><td>${p} %</td><td>${r1Kg(r1Red(r.kg * p / 100))}</td></tr>`).join('');
  return `<div class="r1Res"><small>${d ? '1RM medido' : '1RM estimado'}</small><b>${r1Kg(r.kg)}</b>`
    + `<p>${[+a?.kg > 0 ? `<span>${fx(r.kg / a.kg, 2)}</span> <span>veces el peso corporal</span>` : '', isFinite(dif) ? (dif ? `${dif > 0 ? '+' : ''}${r1Kg(dif)} <span>frente al anterior</span> (${r1Kg(prev.kg)})` : '<span>igual que el anterior</span>') : ''].filter(Boolean).join(' · ')}</p>`
    + (d ? '' : `<p class="mut">Con ${r1Kg(r.de.kg)} × ${r.de.reps} <span>reps</span> (promedio de Epley y Brzycki).${r.apx ? ' <span>Fuera de 6 a 11 repeticiones: tómalo como aproximado.</span>' : ''}</p>`)
    + (R1.guardado ? `<p class="r1Ok">${r1Ico('ok')}<span>Guardado. Las rutinas y el gimnasio ya calculan los kilos con este 1RM.</span></p><div class="row"><button id="r1Otra" class="mark set" style="flex:1">Hacer otro test</button></div>`
      : `<div class="row"><button id="r1Guarda" class="mark set" style="flex:1">${r1Ico('ok')}Guardar este 1RM</button><button id="r1Otra">Descartar</button></div>`)
    + `</div><table style="margin-top:10px"><thead><tr><th>% 1RM</th><th>Carga</th></tr></thead><tbody>${pcts}</tbody></table>`
    + `<p class="mut" style="margin:8px 0 0">${d ? '' : 'Para menores, Ímpetu no pasa del 80 % del 1RM en las rutinas. '}El 1RM cambia con el entrenamiento: repite el test cada 6 a 8 semanas o al empezar un bloque nuevo.</p>`;
}
function r1Guarda() {
  const r = r1Resultado(); if (!r || R1.guardado) return;
  const u = Date.now(), date = new Date().toISOString(), id = 'rm' + R1.aid + '_' + exKey(R1.ex), i = db.rms.findIndex(x => x.id === id);
  const x = { id, u, athlete: R1.aid, date, ex: R1.ex, kg: r.kg, m: r.m };
  if (i >= 0) db.rms[i] = x; else db.rms.push(x);
  db.deleted = (db.deleted || []).filter(y => y.id !== id);
  db.tests.push({ id: uid(), u, athlete: R1.aid, date, test: 'rm1', ex: R1.ex, kg: r.kg, tipo: R1.tipo, a: R1.int.map(y => R1.tipo === 'd' ? [y.kg, y.ok ? 1 : 0] : [y.kg, y.reps]) });
  R1.guardado = 1; r1Pon(); persist(); sonido?.('guardado');
  if (typeof renderRoutine === 'function') try { renderRoutine(); } catch {}
  $('#r1Box')._h = ''; r1Dibuja();
}
// cronómetro del descanso: suena y avisa al terminar (también si la app estuvo en segundo plano)
let R1_TM = null;
function r1Reloj() {
  clearInterval(R1_TM); R1_TM = null;
  if (!R1 || !R1.t) return;
  const tic = () => {
    const e = document.getElementById('r1Reloj'), q = R1 && R1.t ? R1.t - Date.now() : 0;
    if (!R1 || !R1.t) { clearInterval(R1_TM); return; }
    if (q <= 0) {
      clearInterval(R1_TM); R1_TM = null;
      if (R1.av !== R1.t) { R1.av = R1.t; r1Pon(); sonido?.('listo'); navigator.vibrate?.([200, 100, 200]); say?.(T(R1.f === 'int' ? 'Descanso terminado. Siguiente intento.' : 'Descanso terminado. Siguiente serie.'), true); }
      R1.t = 0; r1Pon(); const b = $('#r1Box'); if (b) { b._h = ''; r1Dibuja(); } return;
    }
    if (e) e.textContent = mmss(Math.ceil(q / 1000));
  };
  tic(); if (R1?.t) R1_TM = setInterval(tic, 500);
}
let R1_WL = null;
async function r1Wake(on) {   // la pantalla no se apaga durante el test
  try { if (on && !R1_WL && document.visibilityState === 'visible') R1_WL = await navigator.wakeLock?.request('screen'); else if (!on && R1_WL) { await R1_WL.release(); R1_WL = null; } } catch { R1_WL = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; R1_WL = null; if (R1 && R1.f !== 'fin') { r1Wake(true); r1Reloj(); } });
function r1Dibuja() {
  const box = document.getElementById('r1Box'); if (!box) return;
  if (R1) { if (!db.athletes.some(x => x.id === R1.aid)) { R1 = null; r1Pon(); } else { if (box._h === 'run' && box.contains(document.activeElement) && document.activeElement.matches('input')) return; r1Corre(box); box._h = 'run'; return; } }
  const a = athlete();
  if (!a) { box.innerHTML = '<p class="mut">Primero añade un atleta.</p>'; box._h = ''; return; }
  if (R1F.aid !== a.id) Object.assign(R1F, { aid: a.id, est: '', sk: '', sr: '', edad: '', ck: {} });
  const h = r1Prep(a);
  if (box._h === h || (box._h && box.contains(document.activeElement) && document.activeElement.matches('input, select'))) return;
  box.innerHTML = h; box._h = h; r1Enlaza(a);
}
r1Dibuja();
if (R1 && R1.f !== 'fin') r1Reloj();
