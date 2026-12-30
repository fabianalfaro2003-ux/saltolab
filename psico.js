// ---------- Psicología del deporte: perfil de habilidades mentales, ejercicios para entrenar la mente y vista del equipo ----------
// Usa utilidades de app.js ($, $$, esc, db, athlete, crew, selfId, coach, perf, esCoach, uid, persist, refresh, mode, LOC, dayKey).
// El test es propio de Ímpetu: 24 frases escritas para la app sobre 8 habilidades que la psicología del deporte estudia desde hace
// décadas (inspiradas en las dimensiones del ACSI-28, Smith y cols. 1995, y del PPI de Loehr, cuyos textos tienen derechos de autor
// y no se copian). No es un instrumento validado ni un diagnóstico: orienta qué habilidad entrenar y se compara con uno mismo.
// Privacidad: el atleta decide. Sin marcar «Compartir», el resultado solo se guarda en su teléfono (saltolab_psico).
// Compartido, va a db.tests (test 'psico') y lo ve su entrenador; los compañeros nunca (sl_athlete_team solo da saltos y sprints).

const PSI = { v: 'test', i: -1, r: [], res: null, msg: '' };
const PSI_KEY = 'saltolab_psico';
const PSI_DIM = {
  mot: ['Motivación', 'Ganas de entrenar y de esforzarte', 'fuego'],
  conf: ['Confianza', 'Creer que puedes rendir', 'medalla'],
  conc: ['Concentración', 'Atención en lo que toca hacer', 'diana'],
  pres: ['Rendir bajo presión', 'Los momentos decisivos', 'rayo'],
  err: ['Afrontar errores', 'Reponerte rápido de lo que sale mal', 'sube'],
  meta: ['Metas y preparación', 'Objetivos claros, rutinas e imaginación', 'brujula'],
  apr: ['Aprender', 'Escuchar y aplicar las correcciones', 'nota'],
  calma: ['Calma antes de competir', 'Nervios y preocupaciones bajo control', 'corazon'] };
const PSI_K = Object.keys(PSI_DIM);
// [habilidad, frase, se puntúa al revés]: en el test se intercalan para que no vayan seguidas las de la misma habilidad
const PSI_ITEMS = [
  ['mot', 'Entreno con ganas aunque nadie me esté mirando.'],
  ['conf', 'Confío en que puedo rendir bien cuando compito.'],
  ['conc', 'Durante el partido o la prueba me centro en lo que tengo que hacer en cada momento.'],
  ['pres', 'Rindo igual o mejor cuando el momento es decisivo.'],
  ['err', 'Después de un error lo dejo atrás y me centro en la siguiente jugada.'],
  ['meta', 'Tengo metas claras de lo que quiero mejorar.'],
  ['apr', 'Escucho las correcciones de mi entrenador y las pongo en práctica.'],
  ['calma', 'Antes de competir me preocupa mucho fallar.', 1],
  ['mot', 'Doy el máximo incluso en los ejercicios que no me gustan.'],
  ['conf', 'Dudo de mí cuando las cosas se ponen difíciles.', 1],
  ['conc', 'Me distraigo con facilidad por lo que pasa alrededor: público, ruido o rivales.', 1],
  ['pres', 'En los momentos de presión me bloqueo o tomo malas decisiones.', 1],
  ['err', 'Cuando algo sale mal me enfado o me vengo abajo durante mucho rato.', 1],
  ['meta', 'Antes de competir tengo una rutina que me ayuda a prepararme.'],
  ['apr', 'Me molesta que me corrijan.', 1],
  ['calma', 'Pienso demasiado en lo que dirán los demás de cómo juego.', 1],
  ['mot', 'Me cuesta encontrar motivos para ir a entrenar.', 1],
  ['conf', 'Contra rivales mejores que yo, creo que puedo competir de igual a igual.'],
  ['conc', 'Si me desconcentro, sé volver a centrarme rápido.'],
  ['pres', 'Me gusta tener la responsabilidad en los momentos importantes.'],
  ['err', 'Mantengo la calma cuando el árbitro o un rival me provocan.'],
  ['meta', 'Me imagino haciendo bien los gestos de mi deporte antes de hacerlos.'],
  ['apr', 'Pregunto cuando no entiendo algo del entrenamiento.'],
  ['calma', 'Los días de competición estoy tranquilo: duermo y como con normalidad.']];
const PSI_ESC = ['Casi nunca', 'A veces', 'A menudo', 'Casi siempre'];
// nivel orientativo de cada habilidad (0–100): sirve para elegir qué entrenar, no para etiquetar a nadie
const psiNivel = v => v >= 70 ? ['ok', 'Fortaleza'] : v >= 45 ? ['mid', 'En desarrollo'] : ['low', 'Para trabajar'];
// tema de saber.js que explica los estudios de cada habilidad y de cada técnica
const PSI_SAB = { mot: 'motivar', conf: 'hablarte', conc: 'plena', pres: 'presion', err: 'hablarte', meta: 'metas', apr: 'corregir', calma: 'nervios' };
const psiSab = id => id && typeof sabBoton === 'function' ? sabBoton(id) : '';
// cómo entrenar cada habilidad: técnicas habituales de la psicología del deporte, al día con las revisiones de estudios de saber.js
const PSI_TIPS = {
  mot: ['Ponte metas de proceso, no solo de resultado: «esta semana llego 10 minutos antes y hago el calentamiento completo».', 'Apunta después de cada entrenamiento una cosa que mejoraste: ver el progreso alimenta las ganas.', 'Recuerda por qué empezaste en tu deporte y qué disfrutas de él.'],
  conf: ['Haz una lista de tus mejores actuaciones y entrenamientos y léela antes de competir.', 'Cambia «no puedo fallar» por frases que te ayuden: «estoy preparado», «confío en mi trabajo».', 'La confianza sale de la preparación: entrena en serio lo que te toca hacer en el partido.'],
  conc: ['Elige una palabra clave para cada momento («pies», «balón», «ahora») y repítela para volver al presente.', 'Practica atención: 5 minutos al día fijándote solo en tu respiración; cuando la mente se vaya, vuelve sin enfadarte.', 'Entrena con distracciones (ruido, música, público) para acostumbrarte.'],
  pres: ['Simula presión en el entrenamiento: penaltis con algo ligero en juego, últimos segundos, todos mirando.', 'Antes de un momento decisivo haz siempre lo mismo: respiración larga, palabra clave y acción.', 'Piensa en lo que tienes que hacer, no en el marcador ni en lo que pasará si fallas.'],
  err: ['Crea un gesto de «borrar» (tocarte la camiseta, soltar aire) y úsalo después de cada error.', 'Regla de los 5 segundos: date ese tiempo para el enfado y luego piensa «siguiente jugada».', 'Después del partido, no durante: analiza el error con calma y busca qué cambiar.'],
  meta: ['Escribe una meta para la temporada, una para el mes y una para la semana, que dependan de ti.', 'Prepara una rutina de antes de competir (comida, música, calentamiento, palabra clave) y repítela siempre.', 'Visualiza tus gestos bien hechos unos 10 minutos, 3 veces por semana, con todos los sentidos y a velocidad real.'],
  apr: ['Cuando te corrijan, repite con tus palabras lo que te pidieron y pruébalo en la siguiente repetición.', 'Pregunta «¿qué puedo hacer mejor?» al acabar el entrenamiento.', 'Ve la corrección como información para mejorar, no como una crítica a ti.'],
  calma: ['Respiración lenta: entra el aire en 4 segundos y sale en 6, durante 2 minutos (está en Entrena tu mente).', 'Los nervios son normales y ayudan a rendir: llámalos «activación», no «miedo».', 'Escribe lo que te preocupa la noche antes y al lado qué puedes hacer tú con eso.'] };

const psiLocal = () => { try { return JSON.parse(localStorage.getItem(PSI_KEY) || '[]'); } catch { return []; } };
const psiLocalSet = L => localStorage.setItem(PSI_KEY, JSON.stringify(L));
const psiYo = () => perf === 'atleta' || athlete()?.id === selfId();
// resultados del atleta: los privados de este teléfono y los compartidos (db.tests)
const psiDe = id => [...psiLocal().filter(x => x.athlete === id).map(x => ({ ...x, priv: true })),
  ...db.tests.filter(x => x.athlete === id && x.test === 'psico' && x.s)].sort((a, b) => a.date < b.date ? 1 : -1);
function psiPuntua(r) {
  const s = {}; PSI_K.forEach(k => s[k] = 0);
  PSI_ITEMS.forEach(([k, , inv], i) => s[k] += inv ? 3 - r[i] : r[i]);
  PSI_K.forEach(k => s[k] = Math.round(s[k] / 9 * 100));
  return s;
}
const psiMedia = s => Math.round(PSI_K.reduce((t, k) => t + s[k], 0) / PSI_K.length);
const psiLista = ks => ks.map(k => `<span>${esc(PSI_DIM[k][0])}</span>`).join(' · ');
const psiIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const psiFecha = d => new Date(d).toLocaleDateString(typeof LOC === 'string' ? LOC : undefined, { day: 'numeric', month: 'short', year: 'numeric' });

function psiShow() { if (mode !== 'psico') return; psiDibuja(); }
const psiTabs = () => ({ test: ['Test', 'nota'], mente: ['Entrena tu mente', 'brujula'], ...(perf === 'coach' || esCoach() ? { equipo: ['Equipo', 'equipo'] } : {}), ayuda: ['Pedir ayuda', 'corazon'] });
function psiDibuja() {
  const c = $('#psiApp'); if (!c || mode !== 'psico') return;
  const T = psiTabs(), K = Object.keys(T); if (!K.includes(PSI.v)) PSI.v = 'test';
  c.innerHTML = `<div class="psiHero"><span class="psiOrb" aria-hidden="true"><svg class="ic"><use href="#i-mente"/></svg></span><div><small>Psicología del deporte</small><h2>La cabeza también se entrena</h2><p>Descubre tus fortalezas mentales y cómo mejorar las demás.</p></div></div>`
    + `<nav class="psiNav" role="tablist">${K.map(k => `<button role="tab" data-psv="${k}" aria-selected="${PSI.v === k}" class="${PSI.v === k ? 'on' : ''}">${psiIco(T[k][1])}<span>${T[k][0]}</span></button>`).join('')}</nav>`
    + `<div class="psiCuerpo">${PSI.v === 'mente' ? psiMenteHtml() : PSI.v === 'equipo' ? psiEquipoHtml() : PSI.v === 'ayuda' ? psiAyudaHtml() : psiTestHtml()}</div>`;
  c.querySelectorAll('[data-psv]').forEach(b => b.onclick = () => { PSI.v = b.dataset.psv; PSI.msg = ''; psiDibuja(); });
  psiEnlaza(c);
}

// --- test ---
function psiTestHtml() {
  const a = athlete(); if (!a) return '<p class="mut">Primero añade un atleta.</p>';
  const yo = psiYo();
  if (PSI.i >= 0 && PSI.i < PSI_ITEMS.length) {   // una frase cada vez, con botones grandes
    const [, txt] = PSI_ITEMS[PSI.i], n = PSI_ITEMS.length;
    return `<div class="psiQ"><div class="psiBar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${PSI.i}"><i style="width:${PSI.i / n * 100}%"></i></div>`
      + `<p class="mut psiCnt"><span>Frase</span> <b>${PSI.i + 1}</b> <span>de</span> <b>${n}</b></p>`
      + `<p class="psiFrase">${esc(txt)}</p>`
      + `<div class="psiOpc">${PSI_ESC.map((t, v) => `<button data-psr="${v}" class="${PSI.r[PSI.i] === v ? 'mark set' : ''}">${t}</button>`).join('')}</div>`
      + `<div class="row"><button data-psatras${PSI.i ? '' : ' disabled'}>‹ Anterior</button><button data-pssalir>Salir del test</button></div></div>`;
  }
  if (PSI.res) return psiResHtml(PSI.res, true);
  const H = psiDe(a.id), ult = H[0];
  let h = `<h3>Perfil de habilidades mentales</h3>`
    + `<p>${yo ? '24 frases sobre cómo entrenas y compites. Responde cómo eres normalmente, no cómo te gustaría ser: no hay respuestas buenas ni malas.' : `24 frases sobre cómo entrena y compite. Pásale el teléfono a ${esc(a.name)} para que responda en privado: no hay respuestas buenas ni malas.`}</p>`
    + `<ul class="psiDims">${PSI_K.map(k => `<li>${psiIco(PSI_DIM[k][2])}<b>${PSI_DIM[k][0]}</b><small>${PSI_DIM[k][1]}</small></li>`).join('')}</ul>`
    + `<p class="mut">Unos 4 minutos. Repítelo cada 2 o 3 meses para ver cómo cambias.</p>`
    + `<div class="row"><button data-psgo class="mark set" style="flex:1">${psiIco('play')}Empezar el test</button></div>`
    + `<p class="mut psiNota">${psiIco('candado')}<span>${psiPrivTxt()}</span></p>`;
  if (ult) h += `<h3>Último resultado</h3>` + psiResHtml(ult, false);
  if (H.length) h += `<h3>Historial</h3><table class="psiHist"><thead><tr><th>Fecha</th><th>Media</th><th>Quién lo ve</th><th></th></tr></thead><tbody>${H.map(x => `<tr><td>${psiFecha(x.date)}</td><td><b>${psiMedia(x.s)}</b></td><td>${x.priv ? 'Solo en este teléfono' : 'Compartido con el entrenador'}</td><td>${x.priv && coach() ? `<button data-psshare="${esc(x.id)}" class="psiMini">Compartir</button>` : ''}<button data-psdel="${esc(x.id)}" class="psiMini" aria-label="Borrar">Borrar</button></td></tr>`).join('')}</tbody></table>`;
  return h + (PSI.msg ? `<p class="psiMsg">${esc(PSI.msg)}</p>` : '');
}
function psiPrivTxt() {
  if (perf === 'atleta') return coach() ? 'Tus respuestas son privadas. Al terminar eliges si compartes el resultado con tu entrenador; si no, solo se guarda en este teléfono.' : 'Tus respuestas son privadas: el resultado solo se guarda en este teléfono.';
  return 'El resultado se guarda en la ficha de este atleta, con sus demás datos del equipo. Sus compañeros no lo ven.';
}
// cada habilidad son 3 frases: una respuesta distinta mueve 11 puntos. Solo se marca como cambio lo que pasa de una respuesta
const PSI_MIN = 22, PSI_CAM = 'Se marca un cambio a partir de 22 puntos. Uno más pequeño puede ser solo una respuesta distinta.';
function psiBarras(s, prev) {
  return `<div class="psiRes">${PSI_K.map(k => { const v = s[k], [cl, n] = psiNivel(v), d = prev && Math.abs(v - prev[k]) >= PSI_MIN ? v - prev[k] : null;
    return `<div class="psiFila"><span class="psiNom">${psiIco(PSI_DIM[k][2])}${PSI_DIM[k][0]}</span><span class="psiPista"><i class="${cl}" style="width:${Math.max(v, 3)}%"></i></span><b class="psiVal">${v}</b><small class="psiNiv ${cl}">${n}</small>${d ? `<small class="psiDif ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d}</small>` : ''}</div>`; }).join('')}</div>`;
}
function psiResHtml(x, nuevo) {
  const s = x.s, H = psiDe(x.athlete), prev = H.find(y => y.date < x.date)?.s;
  const ord = [...PSI_K].sort((a, b) => s[b] - s[a]), fuertes = ord.slice(0, 2), flojas = ord.slice(-2).reverse().filter(k => s[k] < 70);
  let h = (nuevo ? `<h3>Tu perfil mental</h3>` : '') + `<p class="psiMed"><span>Media</span> <b>${psiMedia(s)}</b> <span>de 100</span>${nuevo ? '' : ` <small class="mut">· ${psiFecha(x.date)}</small>`}</p>` + psiBarras(s, prev) + (prev ? `<p class="mut">${PSI_CAM}</p>` : '');
  h += `<div class="psiPar"><div><h4>${psiIco('medalla')}Puntos fuertes</h4><p>${psiLista(fuertes)}</p></div>`
    + `<div><h4>${psiIco('diana')}Para entrenar</h4><p>${flojas.length ? psiLista(flojas) : 'Todas las habilidades están en buen nivel. Mantenlas.'}</p></div></div>`;
  if (flojas.length) h += flojas.map(k => `<details class="psiTip"${nuevo ? ' open' : ''}><summary>${psiIco(PSI_DIM[k][2])}<span>Cómo mejorar: ${esc(PSI_DIM[k][0])}</span></summary><ul>${PSI_TIPS[k].map(t => `<li>${esc(t)}</li>`).join('')}</ul>${psiSab(PSI_SAB[k])}</details>`).join('');
  h += `<p class="mut">Es una orientación para entrenar habilidades mentales, no un diagnóstico psicológico. Compárate contigo mismo con el tiempo, no con otros.</p>`;
  if (nuevo) {
    const share = perf === 'atleta' && coach();
    h += (share ? `<label class="chk psiShare"><input type="checkbox" id="psiCompartir"> <span>Compartir el resultado con mi entrenador</span></label><p class="mut" style="margin-top:0">Si no lo marcas, solo se guarda en este teléfono. Tus compañeros nunca lo ven.</p>` : '')
      + `<div class="row"><button data-pssave class="mark set" style="flex:1">${psiIco('ok')}Guardar el resultado</button><button data-psnosave>Descartar</button></div>`;
  }
  return h;
}

// --- entrena tu mente: técnicas con pasos y una guía de respiración ---
// fotos reales de Pexels, una por técnica (mismo orden que PSI_TEC)
const PSI_FOTO = [
  ['px', 7968629, 'George Pak', 'Pexels', 'Sentado, con los ojos cerrados y respirando despacio', '50% 15%'],
  ['px', 8487200, 'Ron Lach', 'Pexels', 'Apuntar en un cuaderno lo que te dices', '50% 45%'],
  ['px', 31755546, 'Jan Brndiar', 'Pexels', 'Con los ojos cerrados, en un sitio tranquilo'],
  ['px', 7879928, 'MART PRODUCTION', 'Pexels', 'Atarse los tenis con calma, siempre igual', '50% 60%'],
  ['px', 19915783, 'Ahmed', 'Pexels', 'Metas escritas en un cuaderno', '50% 75%'],
  ['px', 2347868, 'Mica Asato', 'Pexels', 'Un respiro después de una jugada', '50% 35%']];
const PSI_TEC = [
  ['corazon', 'Respiración para calmar los nervios', 'Bajar la activación antes de competir o después de un error.', ['Siéntate o quédate de pie, con los hombros sueltos.', 'Toma aire por la nariz en 4 segundos, llevándolo a la barriga.', 'Suelta el aire por la boca en 6 segundos, despacio.', 'Repite 6 a 10 veces. Usa la guía de abajo.'], 'respirar'],
  ['nota', 'Diálogo interno', 'Lo que te dices cambia cómo juegas.', ['Apunta las frases negativas que te dices cuando algo sale mal («siempre fallo»).', 'Escribe al lado una frase útil y realista («respira, siguiente jugada»).', 'Cuando aparezca la negativa, no pelees con ella: di la útil y vuelve a lo que toca hacer.', 'Practícalo en los entrenamientos, no solo en los partidos.'], 'hablarte'],
  ['ojo', 'Visualización', 'Ensayar en la mente ayuda, sumado al entrenamiento real.', ['Busca un sitio tranquilo y cierra los ojos. Empieza con 3 a 5 minutos y sube hasta unos 10.', 'Imagina un gesto de tu deporte desde tus propios ojos, a velocidad real.', 'Añade sonidos, sensaciones del cuerpo y el ambiente del partido.', 'Míralo saliendo bien. Hazlo unas 3 veces por semana, durante varias semanas.'], 'visualizar'],
  ['reloj', 'Rutina antes de competir', 'Hacer siempre lo mismo da seguridad.', ['Decide qué haces las horas antes: comida, música, material.', 'Repite el mismo calentamiento y termina con tu palabra clave.', 'Para gestos cerrados (saque, tiro libre, penalti), crea una mini rutina de 3 pasos.', 'Úsala siempre, también en los entrenamientos.'], 'rutina'],
  ['diana', 'Metas que dependen de ti', 'Metas claras dan dirección y ganas.', ['Escribe una meta de resultado (dónde quieres llegar).', 'Añade 2 o 3 metas de proceso (lo que harás cada día para conseguirlo).', 'Que digan qué vas a hacer y cuándo: «20 saques después de cada entrenamiento».', 'Revísalas con tu entrenador cada mes.'], 'metas'],
  ['sube', 'Volver después de un error', 'Una forma sencilla de soltar el error y volver al juego.', ['Reconoce el error sin castigarte: «vale, ha pasado».', 'Haz tu gesto de borrar: soltar aire, tocar la camiseta o mirar un punto fijo.', 'Di tu palabra clave y céntrate en la siguiente acción.', 'Analiza el error con calma cuando acabe el partido.']]];
const PSI_REF = 'Cinco de las seis técnicas tienen estudios detrás, y en cada una puedes verlos. Ayudan un poco, sumadas a entrenar bien. «Volver después de un error» junta varias de ellas y no se ha estudiado por separado.';
function psiMenteHtml() {
  return `<p>Seis técnicas que usan los deportistas para rendir mejor. Elige una, practícala 2 semanas y luego añade otra.</p>`
    + PSI_TEC.map(([ic, t, d, P, x], i) => `<details class="psiTip"${i ? '' : ' open'}><summary>${psiIco(ic)}<span><b>${t}</b><small>${d}</small></span></summary>${typeof wmFoto === 'function' ? wmFoto(PSI_FOTO[i]) : ''}<ol>${P.map(p => `<li>${p}</li>`).join('')}</ol>${x === 'respirar' ? psiRespHtml() : ''}${psiSab(x)}</details>`).join('')
    + `<p class="mut">${PSI_REF}</p>`;
}
const psiRespHtml = () => `<div class="psiResp"><div class="psiCirc" id="psiCirc" aria-hidden="true"><span id="psiCircT">Listo</span></div><div class="row"><button data-psresp class="mark set" style="flex:1">${psiIco('play')}<span id="psiRespB">Empezar 2 minutos</span></button></div></div>`;
let psiRespT = null;
function psiResp(btn) {
  const C = $('#psiCirc'), L = $('#psiCircT'), B = $('#psiRespB');
  const para = () => { clearTimeout(psiRespT); psiRespT = null; C.className = 'psiCirc'; L.textContent = 'Listo'; B.textContent = 'Empezar 2 minutos'; };
  if (psiRespT) return para();
  B.textContent = 'Parar'; const fin = Date.now() + 120e3;
  const ciclo = entra => {
    if (Date.now() >= fin || mode !== 'psico' || !document.body.contains(C)) { para(); if (document.body.contains(L)) L.textContent = '¡Bien hecho!'; return; }
    C.className = 'psiCirc ' + (entra ? 'entra' : 'sale'); L.textContent = entra ? 'Toma aire' : 'Suelta el aire';
    psiRespT = setTimeout(() => ciclo(!entra), entra ? 4000 : 6000);
  };
  ciclo(true);
}

// --- equipo (entrenador): el último resultado compartido de cada jugador ---
function psiEquipoHtml() {
  const A = crew(), F = A.map(a => [a, db.tests.filter(x => x.athlete === a.id && x.test === 'psico' && x.s).sort((x, y) => x.date < y.date ? 1 : -1)[0]]);
  const con = F.filter(([, x]) => x), sin = F.filter(([, x]) => !x);
  let h = `<p>El último perfil de cada jugador que lo ha compartido contigo. Úsalo para hablar con cada uno y decidir qué habilidad entrenar en grupo.</p>`
    + `<p class="mut psiNota">${psiIco('candado')}<span>Solo ves los resultados que cada jugador decidió compartir. Sus compañeros no los ven. Son datos personales: no los publiques ni los compares en voz alta delante del grupo.</span></p>`;
  if (!con.length) return h + `<p class="sinDatos">Todavía nadie ha compartido su perfil. Pídeles que hagan el test en <b>Más › Psicología del deporte</b> y marquen «Compartir el resultado con mi entrenador», o hazlo con cada uno en tu teléfono eligiendo su nombre arriba.</p>`;
  const med = {}; PSI_K.forEach(k => med[k] = Math.round(con.reduce((t, [, x]) => t + x.s[k], 0) / con.length));
  const flojas = [...PSI_K].sort((a, b) => med[a] - med[b]).slice(0, 2);
  h += `<h3>Media del equipo</h3><p class="mut" style="margin-top:0"><b>${con.length}</b> <span>de</span> <b>${A.length}</b> <span>jugadores</span></p>` + psiBarras(med)
    + `<p><b>Para trabajar en grupo:</b> ${psiLista(flojas)}. <span>Tienes ideas en «Entrena tu mente».</span></p>`;
  h += `<h3>Por jugador</h3><div class="psiTabla"><table><thead><tr><th>Jugador</th><th>Fecha</th>${PSI_K.map(k => `<th title="${esc(PSI_DIM[k][0])}">${psiIco(PSI_DIM[k][2])}<span class="sr">${PSI_DIM[k][0]}</span></th>`).join('')}<th>Media</th></tr></thead><tbody>`
    + con.map(([a, x]) => `<tr><td translate="no">${esc(a.name)}</td><td>${psiFecha(x.date)}</td>${PSI_K.map(k => `<td class="${psiNivel(x.s[k])[0]}">${x.s[k]}</td>`).join('')}<td><b>${psiMedia(x.s)}</b></td></tr>`).join('') + `</tbody></table></div>`
    + `<p class="mut">${PSI_K.map(k => `${psiIco(PSI_DIM[k][2])} <span>${PSI_DIM[k][0]}</span>`).join(' · ')}</p>`;
  if (sin.length) h += `<p class="mut"><b>Sin perfil compartido:</b> <span translate="no">${sin.map(([a]) => esc(a.name)).join(', ')}</span></p>`;
  return h;
}

// líneas de Colombia comprobadas el 27-12-2026 (directorio del Ministerio de Salud e ICBF); en otros países, el número de emergencias
const PSI_LIN = [['106', 'Salud mental: gratis, las 24 horas'], ['123', 'Emergencias'], ['141', 'ICBF: si un niño o adolescente está en peligro o lo maltratan']];
const psiLineas = () => `<p><b>En Colombia puedes llamar a:</b></p><ul class="lesUl psiLin">${PSI_LIN.map(([n, t]) => `<li><a href="tel:${n}" translate="no">${n}</a> <span>${t}</span></li>`).join('')}</ul>`;
// --- cuándo pedir ayuda: el test no mide la salud mental ---
function psiAyudaHtml() {
  return `<p>Este test mide habilidades para rendir, no la salud mental. Sentirse mal a veces es normal, pero hay señales que merecen hablar con alguien.</p>`
    + `<h3>Habla con un adulto de confianza o un profesional si durante más de 2 semanas</h3><ul class="lesUl"><li>Estás triste, irritable o sin ganas de nada, también fuera del deporte</li><li>Duermes mucho peor o comes muy distinto de lo normal</li><li>Los nervios o el miedo no te dejan disfrutar ni rendir</li><li>Te preocupa mucho tu peso o tu cuerpo</li><li>Dejas de ver a tus amigos o de hacer cosas que te gustaban</li><li>Usas alcohol u otras sustancias para sentirte mejor</li></ul>`
    + `<div class="psiSos"><h3>${psiIco('alerta', 'aw')}Busca ayuda ya</h3><p>Si piensas en hacerte daño o en no seguir viviendo, o te preocupa alguien que lo dice, llama al número de emergencias de tu país o ve a urgencias. Hablar de ello es el primer paso y no estás solo.</p>${psiLineas()}</div>`
    + `<h3>Para entrenadores</h3><ul class="lesUl"><li>Pregunta «¿cómo estás?» y escucha sin juzgar.</li><li>No hagas de psicólogo: anima a buscar ayuda profesional y, con menores, habla con su familia. Si el problema puede estar en casa, avisa antes a quien protege a los menores.</li><li>Cuida el ambiente: no ridiculices errores ni hables del peso o del cuerpo de nadie.</li></ul>`
    + `<p class="mut">Basado en la guía del Comité Olímpico Internacional sobre salud mental de deportistas (Reardon 2019).</p>` + psiSab('ayuda');
}

function psiEnlaza(c) {
  const a = athlete();
  c.querySelectorAll('[data-psgo]').forEach(b => b.onclick = () => { PSI.i = 0; PSI.r = []; PSI.res = null; PSI.msg = ''; psiDibuja(); scrollTo({ top: 0 }); });
  c.querySelectorAll('[data-psr]').forEach(b => b.onclick = () => {
    PSI.r[PSI.i] = +b.dataset.psr; PSI.i++;
    if (PSI.i >= PSI_ITEMS.length) { PSI.res = { id: uid(), athlete: a.id, date: new Date().toISOString(), s: psiPuntua(PSI.r), r: [...PSI.r] }; PSI.i = -1; }
    psiDibuja();
  });
  c.querySelectorAll('[data-psatras]').forEach(b => b.onclick = () => { if (PSI.i > 0) { PSI.i--; psiDibuja(); } });
  c.querySelectorAll('[data-pssalir]').forEach(b => b.onclick = () => { PSI.i = -1; PSI.r = []; psiDibuja(); });
  c.querySelectorAll('[data-pssave]').forEach(b => b.onclick = () => {
    const x = PSI.res; if (!x) return;
    const share = perf !== 'atleta' || !!$('#psiCompartir')?.checked;
    if (share) { db.tests.push({ ...x, test: 'psico', u: Date.now() }); persist(); refresh(); PSI.msg = perf === 'atleta' ? 'Guardado y compartido con tu entrenador.' : 'Guardado en la ficha del atleta.'; }
    else { psiLocalSet([...psiLocal(), x]); PSI.msg = 'Guardado solo en este teléfono.'; }
    PSI.res = null; psiDibuja();
  });
  c.querySelectorAll('[data-psnosave]').forEach(b => b.onclick = async () => { if (await pregunta('¿Descartar este resultado?')) { PSI.res = null; psiDibuja(); } });
  c.querySelectorAll('[data-psshare]').forEach(b => b.onclick = async () => {
    const L = psiLocal(), x = L.find(y => y.id === b.dataset.psshare); if (!x) return;
    if (!await pregunta('Tu entrenador podrá ver este resultado. ¿Compartirlo?')) return;
    psiLocalSet(L.filter(y => y !== x)); db.tests.push({ ...x, test: 'psico', u: Date.now() }); persist(); refresh(); PSI.msg = 'Compartido con tu entrenador.'; psiDibuja();
  });
  c.querySelectorAll('[data-psdel]').forEach(b => b.onclick = async () => {
    if (!await pregunta('¿Borrar este resultado?')) return;
    const id = b.dataset.psdel, L = psiLocal();
    if (L.some(y => y.id === id)) psiLocalSet(L.filter(y => y.id !== id));
    else { const i = db.tests.findIndex(y => y.id === id); if (i >= 0) { db.tests.splice(i, 1); db.deleted.push({ id, kind: 'test', u: Date.now() }); persist(); refresh(); } }
    PSI.msg = 'Borrado.'; psiDibuja();
  });
  c.querySelectorAll('[data-psresp]').forEach(b => b.onclick = () => psiResp(b));
}
