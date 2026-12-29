// ---------- Palabras técnicas con un toque: CMJ, RAST, RPE, macrociclo… ----------
// Usa de app.js: $, T, I18N, LANG, esc. Llega con los demás archivos después de mostrar Hoy (MODS en app.js).
// Qué hace: en los textos de la app (títulos, párrafos, etiquetas), cada sigla o palabra técnica de GLO queda subrayada con puntos
// y, al tocarla, se abre una ventana corta que dice qué es. No se toca lo que ya es un botón, un enlace o una lista: ahí un toque ya hace otra cosa.
// No cambia ningún dato ni ningún cálculo: solo envuelve la palabra en una etiqueta propia (<gl-w class="gl">). Los textos de las explicaciones están en español
// y se traducen con el diccionario de siempre (i18n/en.json, i18n/pt.json).
// Para añadir una palabra: una entrada en GLO (título y explicación) y, si en inglés o portugués se escribe distinto, su forma en GLO_FORMAS.
const GLO = {
  'CMJ': ['CMJ: salto con contramovimiento', 'Es el salto vertical de siempre: de pie, bajas rápido y saltas lo más alto que puedas, con las manos en la cintura. Dice cuánta potencia tienen tus piernas.'],
  'SJ': ['SJ: salto desde media sentadilla', 'Te quedas quieto abajo, en media sentadilla, unos 2 segundos y saltas sin tomar impulso. Comparado con el CMJ muestra cuánto aprovechas el rebote.'],
  'RSI': ['RSI: índice de fuerza reactiva', 'Qué tan alto saltas dividido por el tiempo que tus pies pasan en el suelo. Sale del drop jump y dice qué tan bien rebotas.'],
  'Drop Jump': ['Drop jump: salto con caída', 'Te dejas caer de un cajón bajo y, apenas tocas el suelo, saltas lo más alto y rápido que puedas. Mide qué tan bien rebotas.'],
  'Bosco': ['Bosco: saltos repetidos', 'Saltas seguido, sin parar, durante 15 segundos o más. Mide cuánta potencia mantienes cuando llega el cansancio.'],
  'RAST': ['RAST: test de sprints repetidos', 'Son 6 sprints de 35 metros con 10 segundos de descanso entre uno y otro. Mide tu potencia al correr y cuánto la pierdes con el cansancio.'],
  '30-15 IFT': ['30-15 IFT: test de carrera intermitente', 'Corres 30 segundos y caminas 15, cada vez más rápido, siguiendo unos pitidos, hasta que ya no llegas. Da tu velocidad para programar las series de carrera.'],
  'RPE': ['RPE: esfuerzo percibido', 'Qué tan duro se sintió, de 0 (nada) a 10 (lo máximo). En una serie con pesas, 10 es no poder hacer ni una repetición más y 8 es que te sobraban 2.'],
  'RIR': ['RIR: repeticiones en reserva', 'Cuántas repeticiones te sobraban al terminar la serie. RIR 2 quiere decir que podías hacer 2 más.'],
  'UA': ['UA: unidades de carga', 'Los minutos de la sesión multiplicados por su RPE. Por ejemplo, 60 minutos a RPE 5 son 300 UA. Sirve para comparar cuánto se entrenó cada semana.'],
  '1RM': ['1RM: una repetición máxima', 'El mayor peso que puedes levantar una sola vez con buena técnica. Las rutinas usan un porcentaje de ese peso.'],
  'macrociclo': ['Macrociclo', 'El plan de toda la temporada, o de varios meses, desde la preparación hasta la competencia. Se divide en mesociclos.'],
  'mesociclo': ['Mesociclo', 'Un bloque de 3 a 6 semanas con un mismo objetivo, por ejemplo ganar fuerza. Varios mesociclos forman el macrociclo.'],
  'microciclo': ['Microciclo', 'Una semana de entrenamiento, con sus sesiones y sus descansos.'],
  'VFC': ['VFC: variabilidad de la frecuencia cardíaca', 'Cuánto cambia el tiempo entre un latido y el siguiente. Medida al despertar, cuando baja más de lo normal suele indicar cansancio o estrés.'],
  'VO₂máx': ['VO₂máx: consumo máximo de oxígeno', 'La mayor cantidad de oxígeno que tu cuerpo puede usar en un esfuerzo. Cuanto más alto, más resistencia tienes.'],
  'ATP-PC': ['ATP-PC: la energía más rápida', 'La energía que el músculo tiene lista para unos 10 segundos de esfuerzo máximo, como un sprint o un salto. Se recarga descansando unos minutos.'] };
// cómo se ve escrita cada palabra en la pantalla, según el idioma (lo que no está aquí se escribe igual que su clave)
const GLO_FORMAS = {
  es: { 'Drop Jump': ['Drop Jump', 'Drop jump', 'drop jump'], 'macrociclo': ['macrociclo', 'macrociclos', 'Macrociclo'], 'mesociclo': ['mesociclo', 'mesociclos', 'Mesociclo'], 'microciclo': ['microciclo', 'microciclos', 'Microciclo'], 'Bosco': [] },
  en: { 'Drop Jump': ['Drop Jump', 'Drop jump', 'drop jump'], 'macrociclo': ['macrocycle', 'macrocycles', 'Macrocycle'], 'mesociclo': ['mesocycle', 'mesocycles', 'Mesocycle'], 'microciclo': ['microcycle', 'microcycles', 'Microcycle'],
    'UA': ['AU'], 'VFC': ['HRV'], 'VO₂máx': ['VO₂max'], 'Bosco': [] },
  pt: { 'Drop Jump': ['Drop Jump', 'Drop jump', 'drop jump'], 'macrociclo': ['macrociclo', 'macrociclos', 'Macrociclo'], 'mesociclo': ['mesociclo', 'mesociclos', 'Mesociclo'], 'microciclo': ['microciclo', 'microciclos', 'Microciclo'],
    'ATP-PC': ['ATP-CP', 'ATP-PC'], 'Bosco': [] } };
const GLO_V = { de: new Map(), re: null, pend: new Set(), t: 0, listo: false };
{ const F = GLO_FORMAS[typeof LANG === 'string' && GLO_FORMAS[LANG] ? LANG : 'es'], L = [];
  for (const k of Object.keys(GLO)) for (const f of F[k] ?? [k]) { GLO_V.de.set(f, k); L.push(f); }
  L.sort((a, b) => b.length - a.length);
  // sin «lookbehind» (Safari viejo): el carácter de antes se captura y se devuelve
  GLO_V.re = new RegExp('(^|[^\\p{L}\\p{N}_])(' + L.map(x => x.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}_])', 'gu'); }
// dónde no se subraya: lo que ya hace algo al tocarlo, lo que la gente escribe y las tablas (la misma sigla en cada fila estorba más de lo que ayuda)
const GLO_NO = 'button, a, select, option, textarea, input, summary, script, style, svg, canvas, td, .gl, #glDlg, [contenteditable], [data-nogl], [role="button"], [role="menuitem"], [role="tab"], [role="radio"], [role="option"], [role="checkbox"]';
function gloVale(p) {
  if (!p || p.closest(GLO_NO)) return false;
  const lab = p.closest('label'); if (lab && lab.querySelector('input[type="radio"], input[type="checkbox"]')) return false;
  for (let e = p, i = 0; e && e !== document.body && i < 6; e = e.parentElement, i++) if (e.onclick) return false;   // fila o tarjeta que se abre al tocarla
  return true;
}
function gloTexto(n) {
  const s = n.nodeValue; if (!s || s.length < 2) return; const re = GLO_V.re; re.lastIndex = 0; if (!re.test(s) || !gloVale(n.parentElement)) return;
  const f = document.createDocumentFragment(), tx = t => { const x = document.createTextNode(t); x._t = t; return x; };   // _t: el traductor ya no los vuelve a mirar
  let i = 0, m; re.lastIndex = 0;
  while ((m = re.exec(s))) { const ini = m.index + m[1].length, w = m[2];
    if (ini > i) f.append(tx(s.slice(i, ini)));
    const sp = document.createElement('gl-w'); sp.className = 'gl'; sp.setAttribute('role', 'button'); sp.tabIndex = 0; sp.dataset.gl = GLO_V.de.get(w); sp.append(tx(w)); f.append(sp);
    i = ini + w.length; re.lastIndex = i; }
  if (i < s.length) f.append(tx(s.slice(i)));
  // un solo envoltorio por cada texto: donde el padre reparte a sus hijos en fila o en cuadrícula (flex, grid), el texto sigue siendo una sola pieza.
  // Son etiquetas propias (gl-t, gl-w) y no <span>, para que ningún estilo pensado para los span de una tarjeta les caiga encima
  const c = document.createElement('gl-t'); c.append(f); n.replaceWith(c);
}
function gloMira(raiz) {
  if (!raiz || !raiz.isConnected) return;
  if (raiz.nodeType === 3) return gloTexto(raiz);
  if (raiz.nodeType !== 1 || raiz.closest?.(GLO_NO)) return;
  const tc = raiz.textContent; if (!tc || tc.length < 2) return; GLO_V.re.lastIndex = 0; if (!GLO_V.re.test(tc)) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), L = []; let n; while ((n = w.nextNode())) L.push(n);
  L.forEach(gloTexto);
}
function gloPasa() { GLO_V.t = 0; const L = [...GLO_V.pend]; GLO_V.pend.clear(); L.forEach(gloMira); }
function gloPide(n) { GLO_V.pend.add(n); if (!GLO_V.t) GLO_V.t = setTimeout(gloPasa, 120); }
// la ventana: una palabra, o la lista de todas
function gloDlg() {
  let d = $('#glDlg'); if (d) return d;
  d = document.createElement('dialog'); d.id = 'glDlg'; d.className = 'msgDlg glDlg'; d.setAttribute('aria-labelledby', 'glT');
  document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close(); });   // tocar fuera la cierra
  return d;
}
function gloAbre(k) {
  const g = GLO[k]; if (!g) return; const d = gloDlg();
  d.innerHTML = `<p class="glPre">Palabra técnica</p><h2 class="msgTit" id="glT">${esc(g[0])}</h2><p class="msgTxt">${esc(g[1])}</p>`
    + `<div class="msgBtns"><button type="button" id="glTodas">Ver todas</button><button type="button" id="glOk" class="mark set">Entendido</button></div>`;
  d.querySelector('#glOk').onclick = () => d.close(); d.querySelector('#glTodas').onclick = gloLista;
  if (!d.open) d.showModal(); d.scrollTop = 0; d.querySelector('#glOk').focus({ preventScroll: true });
}
function gloLista() {
  const d = gloDlg(), tr = x => typeof T === 'function' ? T(x) : x, K = Object.keys(GLO).sort((a, b) => tr(GLO[a][0]).localeCompare(tr(GLO[b][0])));
  d.innerHTML = `<h2 class="msgTit" id="glT">Palabras técnicas</h2><dl class="glLista">${K.map(k => `<dt>${esc(GLO[k][0])}</dt><dd>${esc(GLO[k][1])}</dd>`).join('')}</dl>`
    + `<div class="msgBtns glPie"><button type="button" id="glOk" class="mark set">Cerrar</button></div>`;
  d.querySelector('#glOk').onclick = () => d.close();
  if (!d.open) d.showModal(); d.scrollTop = 0;
}
// «¿Qué es?» al lado de una lista desplegable (ahí la palabra no se puede subrayar): explica la opción elegida
function gloSelect(sel, de) {
  if (!sel || sel._gl) return; sel._gl = 1;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'glQue'; b.textContent = '¿Qué es?';
  sel.before(b);   // dentro de su etiqueta, a la derecha del nombre
  const pon = () => { const k = de(sel.value); b.classList.toggle('hide', !GLO[k]); b.dataset.k = k || ''; };
  sel.addEventListener('change', pon); b.onclick = () => gloAbre(b.dataset.k); pon();
  new MutationObserver(pon).observe(sel, { childList: true });   // si cambian las opciones
}
function gloInicia() {
  if (GLO_V.listo) return; GLO_V.listo = true;
  document.addEventListener('click', e => { const g = e.target.closest?.('.gl'); if (!g) return; e.preventDefault(); e.stopPropagation(); gloAbre(g.dataset.gl); }, true);
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('gl')) { e.preventDefault(); gloAbre(e.target.dataset.gl); } });
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') gloPide(m.target); else m.addedNodes.forEach(n => { if (n.nodeType === 3 ? !n._t : n.nodeType === 1) gloPide(n); }); } })
    .observe(document.body, { subtree: true, childList: true, characterData: true });
  gloPide(document.body);
  gloSelect($('#type'), v => ({ CMJ: 'CMJ', SJ: 'SJ', DJ: 'Drop Jump', BOSCO: 'Bosco' })[v]);
}
// en inglés o portugués se espera al diccionario: primero se traduce el texto y después se subraya (si no, una frase partida quedaría sin traducir)
(function espera(n) { if (LANG === 'es' || (typeof I18N !== 'undefined' && I18N)) return gloInicia(); if (n < 240) setTimeout(() => espera(n + 1), 500); })(0);
