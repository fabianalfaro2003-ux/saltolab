const G = 9.81;
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// ---------- idiomas: la app está escrita en español y un diccionario (i18n/en.json, i18n/pt.json) traduce lo que se ve ----------
// Claves = textos en español; {} marca un valor que cambia (número, nombre…). No se tocan los datos guardados, solo lo que se muestra.
let I18N = null;
// ---------- deporte: cada atleta (o su equipo) tiene uno y la app se adapta ----------
const SPORTS = {
  futbol: { n: "Fútbol", t: 'eq', jump: 'CMJ', sprint: 'sprint', dists: '5,10,20,30', tests: "CMJ, sprint de 30 m con parciales, 5-0-5 y 30-15 IFT", tools: ["30-15 IFT", "Test RAST", "Carga por RPE", "Bienestar diario", "Valoración del aterrizaje", "Registro de lesiones"] },
  futsal: { n: "Fútbol sala", t: 'eq', jump: 'CMJ', sprint: 'sprint', dists: '5,10,15,20', tests: "CMJ, sprint de 20 m con parciales, 5-0-5 y 30-15 IFT", tools: ["30-15 IFT", "Test RAST", "Carga por RPE", "Bienestar diario", "Registro de lesiones"] },
  baloncesto: { n: "Baloncesto", t: 'eq', jump: 'CMJ', sprint: 'T', dists: '5,10,15,20', tests: "CMJ, Drop Jump (RSI), sprint de 20 m, Test T y 30-15 IFT", tools: ["Índices de salto", "30-15 IFT", "Valoración del aterrizaje", "Carga por RPE", "Bienestar diario"] },
  voleibol: { n: "Voleibol", t: 'eq', jump: 'CMJ', sprint: 'T', dists: '5,10,15,20', tests: "CMJ, Drop Jump (RSI), saltos a una pierna y Test T", tools: ["Índices de salto", "Valoración del aterrizaje", "Vuelta al deporte", "Carga por RPE", "Bienestar diario"] },
  balonmano: { n: "Balonmano", t: 'eq', jump: 'CMJ', sprint: 'sprint', dists: '5,10,20,30', tests: "CMJ, sprint de 30 m con parciales, 5-0-5 y 30-15 IFT", tools: ["30-15 IFT", "Test RAST", "Prensión manual", "Carga por RPE", "Bienestar diario"] },
  rugby: { n: "Rugby", t: 'eq', jump: 'CMJ', sprint: 'sprint', dists: '5,10,20,30,40', tests: "CMJ, sprint de 40 m con parciales, fuerza máxima y 30-15 IFT", tools: ["Fuerza máxima", "Fuerza relativa", "Composición corporal", "30-15 IFT", "Test Bronco", "Carga por RPE"] },
  ultimate: { n: "Ultimate frisbee", t: 'eq', jump: 'CMJ', sprint: 'sprint', dists: '5,10,20,30', tests: "CMJ, sprint de 30 m con parciales, 5-0-5, 5-10-5, lanzamiento de disco y Yo-Yo IR1", tools: ["Lanzamiento de disco", "Copenhagen y puente", "30-15 IFT", "Test RAST", "Carga por RPE", "Bienestar diario", "Valoración del aterrizaje", "Registro de lesiones"] },
  raqueta: { n: "Tenis y deportes de raqueta", t: 'eq', jump: 'CMJ', sprint: '505', dists: '5,10,15,20', tests: "5-0-5, Test T, CMJ y tiempo de reacción", tools: ["Tiempo de reacción", "Tasa de sudoración", "Movilidad", "Carga por RPE", "Bienestar diario"] },
  velocidad: { n: "Atletismo: velocidad y vallas", t: 'pot', jump: 'DJ', sprint: 'sprint', dists: '10,20,30,40,60', tests: "Sprint de 60 m con parciales, sprint lanzado, Drop Jump (RSI) y zancada", tools: ["Índices de salto", "Fuerza relativa", "Fuerza máxima", "Tiempo de reacción", "Intervalos según velocidad"] },
  saltos: { n: "Atletismo: saltos", t: 'pot', jump: 'DJ', sprint: 'flying', dists: '5,10,20,30', tests: "Drop Jump (RSI), CMJ, salto horizontal y sprint lanzado", tools: ["Índices de salto", "Salto horizontal", "Fuerza relativa", "Fuerza máxima", "Valoración del aterrizaje"] },
  lanzamiento: { n: "Atletismo: lanzamientos", t: 'pot', jump: 'CMJ', sprint: 'vbt', dists: '5,10,20,30', tests: "CMJ, salto horizontal, fuerza máxima y velocidad de barra", tools: ["Fuerza máxima", "Fuerza relativa", "Calculadora de discos", "Prensión manual", "Salto horizontal"] },
  fondo: { n: "Atletismo: medio fondo y fondo", t: 'res', jump: 'HOP', sprint: 'gct', dists: '5,10,20,30', tests: "Saltitos de tobillo, tiempo de contacto en carrera, Test de Cooper y VFC", tools: ["Zonas de frecuencia", "Ritmo, velocidad", "Test de Cooper", "Variabilidad de la frecuencia", "Tasa de sudoración", "Intervalos según velocidad", "Energía disponible"] },
  triatlon: { n: "Triatlón", t: 'res', jump: 'HOP', sprint: 'gct', dists: '5,10,20,30', tests: "Saltitos de tobillo, tiempo de contacto en carrera, Test de Cooper y VFC", tools: ["Zonas de frecuencia", "Ritmo, velocidad", "Variabilidad de la frecuencia", "Tasa de sudoración", "Carga por RPE", "Energía disponible"] },
  ciclismo: { n: "Ciclismo", t: 'res', jump: 'CMJ', sprint: 'vbt', dists: '5,10,20,30', tests: "CMJ, velocidad de barra, zonas de frecuencia cardiaca y VFC", tools: ["Zonas de frecuencia", "Variabilidad de la frecuencia", "Tasa de sudoración", "Fuerza máxima", "Carga por RPE", "Energía disponible"] },
  natacion: { n: "Natación", t: 'res', jump: 'CMJ', sprint: 'vbt', dists: '5,10,20,30', tests: "CMJ, prensión manual, zonas de frecuencia cardiaca y movilidad", tools: ["Zonas de frecuencia", "Variabilidad de la frecuencia", "Prensión manual", "Movilidad", "Carga por RPE"] },
  pesas: { n: "Halterofilia y powerlifting", t: 'pot', jump: 'CMJ', sprint: 'vbt', dists: '5,10,20,30', tests: "Velocidad de barra, pérdida de velocidad en la serie, fuerza máxima y CMJ", tools: ["Fuerza máxima", "Fuerza relativa", "Calculadora de discos", "Composición corporal", "Movilidad"] },
  combate: { n: "Deportes de combate", t: 'eq', jump: 'CMJ', sprint: 'T', dists: '5,10,20,30', tests: "CMJ, prensión manual, Test RAST y tiempo de reacción", tools: ["Composición corporal", "Prensión manual", "Test RAST", "Tiempo de reacción", "Tasa de sudoración", "Energía disponible"] },
  gimnasia: { n: "Gimnasia", t: 'pot', jump: 'DJ', sprint: 'sprint', dists: '5,10,20', tests: "Drop Jump (RSI), CMJ, fuerza relativa y movilidad", tools: ["Fuerza relativa", "Movilidad", "Índices de salto", "Maduración", "Valoración del aterrizaje", "Energía disponible"] },
  beisbol: { n: "Béisbol y softbol", t: 'pot', jump: 'CMJ', sprint: 'sprint', dists: '5,10,20,27', tests: "Sprint de 27 m con parciales, CMJ, prensión manual y tiempo de reacción", tools: ["Prensión manual", "Fuerza máxima", "Tiempo de reacción", "Movilidad", "Carga por RPE"] },
  patinaje: { n: "Patinaje de velocidad", t: 'pot', jump: 'CMJ', sprint: 'sprint', dists: '5,10,20,30', tests: "CMJ, salto horizontal, sprint con parciales y zonas de frecuencia cardiaca", tools: ["Índices de salto", "Salto horizontal", "Fuerza relativa", "Zonas de frecuencia", "Carga por RPE"] },
  bmx: { n: "BMX", t: 'pot', jump: 'CMJ', sprint: 'vbt', dists: '5,10,20,30', tests: "CMJ, fuerza máxima, velocidad de barra y tiempo de reacción", tools: ["Fuerza máxima", "Fuerza relativa", "Tiempo de reacción", "Índices de salto", "Carga por RPE"] },
  general: { n: "Entrenamiento general", t: 'pot', jump: 'CMJ', sprint: 'sprint', dists: '5,10,20,30', tests: "CMJ, sprint de 30 m, fuerza máxima y Test de Cooper", tools: ["Composición corporal", "Fuerza máxima", "Test de Cooper", "Movilidad", "Bienestar diario"] }
};
// carbohidratos g/kg/día [día normal, día de mucha carga] según la carga típica del deporte (Burke 2011)
const CHO = { pot: [3, 5, 5, 7, 'de fuerza, potencia o técnica'], eq: [5, 7, 6, 10, 'intermitente'], res: [6, 10, 8, 12, 'de resistencia'] };
const okSport = x => typeof x === 'string' && Object.hasOwn(SPORTS, x) ? x : null;
const grpSport = a => db.groups.find(g => g.id === a?.grp)?.sport;
const sportOf = a => okSport(a?.sport) || okSport(grpSport(a));
let hubSport;
function applySport() {   // al cambiar de atleta o de deporte: pruebas y distancias por defecto de ese deporte
  const a = athlete(), k = sportOf(a), s = SPORTS[k], tag = (a?.id ?? '') + ':' + (k ?? '');
  if (s && localStorage.getItem('saltolab_sportap') !== tag) {
    localStorage.setItem('saltolab_sportap', tag);
    [['#type', s.jump], ['#sTest', s.sprint], ['#dists', s.dists]].forEach(([id, v]) => { const e = $(id); if (e && e.value !== v) { e.value = v; e.dispatchEvent(new Event('change')); } });
  }
  if (mode === 'tools' && hubSport !== k) renderToolHub();
}
function pickSport(title, cur, inh) {
  const d = $('#sportDlg'); $('#sportTtl').textContent = title;
  $('#sportSel').innerHTML = `<option value="">${inh ? `El de su equipo: ${esc(SPORTS[inh].n)}` : 'Sin deporte'}</option>`
    + Object.entries(SPORTS).map(([k, x]) => `<option value="${k}">${esc(x.n)}</option>`).join('');
  $('#sportSel').value = cur || '';
  return new Promise(ok => {
    $('#sportOk').onclick = () => { ok($('#sportSel').value); d.close(); };
    $('#sportNo').onclick = () => d.close(); d.onclose = () => ok(null);
    d.showModal();
  });
}
async function editSport(a) {
  if (!a) return; const mine = perf === 'atleta';
  const v = await pickSport(mine ? '¿Qué deporte practicas?' : `¿Qué deporte practica ${a.name}?`, okSport(a.sport) || '', okSport(grpSport(a))); if (v === null) return;
  if (v) a.sport = v; else delete a.sport; a.u = Date.now(); persist(); renderAthletes(); refresh();
  const c = mine && coach(); if (c && a.id === c.aid) try { await rpc('sl_athlete_sport', { token: c.tok, sport: v || null }); } catch {}   // le llega a su entrenador
}
function T(s) {
  if (!I18N || s == null) return s;
  s = String(s); const k = s.replace(/\s+/g, ' ').trim();
  if (!k || !/[a-zá-úñ]/i.test(k)) return s;
  let r = I18N.cache.get(k);
  if (r === undefined) {
    r = I18N.exact[k] ?? null;
    if (r == null) for (const [re, tr] of I18N.pats) { const m = re.exec(k); if (m) { let i = 0; r = tr.replace(/\{\}/g, () => T(m[++i])); break; } }
    if (r == null) {   // «3. texto», «● texto», «texto 5» o «texto (algo)»: se traduce cada parte
      let m = /^((?:[\d.,]+[.)]?|[^\p{L}\p{N}¿¡«(]+)\s*)(\S.*)$/u.exec(k);
      if (m) { const b = T(m[2]); if (b !== m[2]) r = m[1] + b; }
      else if ((m = /^(.+?)(\s+[\d.,]+)$/.exec(k))) { const a = T(m[1]); if (a !== m[1]) r = a + m[2]; }
      else if ((m = /^(.+?)\s*(\([^()]*\))$/.exec(k))) { const a = T(m[1]), b = T(m[2]); if (a !== m[1] || b !== m[2]) r = a + ' ' + b; } }
    if (r == null && /^\p{Ll}/u.test(k)) { const up = k[0].toUpperCase() + k.slice(1), t = T(up); if (t !== up) r = t[0].toLowerCase() + t.slice(1); }   // «pase y control» dentro de una frase: se traduce como «Pase y control»
    I18N.cache.set(k, r);
  }
  return r == null ? s : s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
}
const tLines = s => String(s).split('\n').map(T).join('\n');
function trNode(n) {
  if (n.nodeType === 3) { if (n._t === n.nodeValue || n.parentElement?.closest('[translate="no"]')) return; const t = T(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = n._t = t; return; }   // _t: no volver a traducir lo ya traducido
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName) || n.getAttribute('translate') === 'no') return;   // nombres y textos escritos por la gente
  if (n.tagName === 'OPTION' && !n.hasAttribute('value')) n.setAttribute('value', n.textContent);   // el valor sigue en español para la lógica
  for (const a of ['placeholder', 'title', 'aria-label']) { const v = n.getAttribute(a); if (v) { const t = T(v); if (t !== v) n.setAttribute(a, t); } }
  if (n.tagName !== 'TEXTAREA') n.childNodes.forEach(trNode);
}
document.documentElement.lang = LANG;
$$('.langSel').forEach(x => { x.value = LANG; x.onchange = e => { localStorage.setItem('saltolab_lang', e.target.value); location.reload(); }; });
if (LANG !== 'es') {
  for (const f of ['alert', 'confirm', 'prompt']) { const o = window[f].bind(window); window[f] = (m, ...a) => o(tLines(m ?? ''), ...a); }
  const ft = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { return ft.call(this, T(t), ...a); };
  if (navigator.share) { const sh = navigator.share.bind(navigator); navigator.share = d => sh({ ...d, ...(d.title && { title: tLines(d.title) }), ...(d.text && { text: tLines(d.text) }) }); }
  if (navigator.clipboard?.writeText) { const w = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = t => w(tLines(t)); }
  const show = () => document.documentElement.style.visibility = '';
  setTimeout(show, 4000);   // sin diccionario (sin internet la primera vez) se ve en español
  fetch(`i18n/${LANG}.json`).then(r => r.json()).then(d => {
    const esc = x => x.replace(/[.*+?^$()|[\]\\]/g, '\\$&'), exact = {}, pats = [];
    for (const [k, v] of Object.entries(d)) {
      if (!k.includes('{}')) exact[k] = v;
      else pats.push([new RegExp('^' + k.split('{}').map(esc).join('(.*?)') + '$'), v, k.replace(/\{\}/g, '').length]);
    }
    pats.sort((a, b) => b[2] - a[2]);   // primero las plantillas más específicas
    I18N = { exact, pats: pats.map(x => [x[0], x[1]]), cache: new Map() };
    trNode(document.body); document.title = T(document.title);
    new MutationObserver(ms => ms.forEach(m => m.type === 'childList' ? m.addedNodes.forEach(trNode) : trNode(m.target)))
      .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
  }).catch(() => {}).finally(show);
}

// ---------- cálculos ----------
// altura por tiempo de vuelo: h = g·t²/8 (Bosco, 1983)
const heightFromFlight = t => G * t * t / 8;
// marcas: despegue = último frame en el suelo; aterrizaje/apoyo = primer frame en el suelo.
// El instante real cae entre dos frames, así que en promedio el vuelo es 1 frame menos que la resta y el contacto 1 más.
const flightT = (to, ld, f) => (ld - to - 1) / f, contactT = (ap, to, f) => (to - ap + 1) / f;
// margen por la resolución del video: ±1 frame en el vuelo → ±g·t/(4·fps) en la altura
const heightErr = (t, f) => G * t / (4 * f) * 100;

function linreg(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  let sxy = 0, sxx = 0, syy = 0;
  xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; });
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, r2: sxy * sxy / (sxx * syy) };
}

// Sprint: x(t) = Vmax·(t + τ·(e^(−t/τ) − 1)). Para cada τ, Vmax sale por mínimos cuadrados cerrados.
// ponytail: barrido de τ en pasos de 1 ms (2800 iteraciones), suficiente; usar Levenberg-Marquardt si hace falta más precisión.
// Paralaje: con la cámara a D m de los conos y los conos e m por delante del carril, el atleta parece alinearse
// con el cono de la marca d cuando en realidad está en C + (d − C)·(D + e)/D (C = marca frente a la cámara).
const parallaxD = (d, e, D, C) => e && D > 0 ? C + (d - C) * (D + e) / D : d;
const sprintX = (t, { vmax, tau }) => vmax * (t + tau * (Math.exp(-t / tau) - 1));   // posición del modelo
const sprintT = (d, m) => { let a = 0, b = 30; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; sprintX(c, m) < d ? a = c : b = c; } return (a + b) / 2; };
function fitSprint(ts, ds) {
  let best = null;
  for (let tau = 0.2; tau <= 3; tau += 0.001) {
    const gs = ts.map(t => t + tau * (Math.exp(-t / tau) - 1));
    const V = gs.reduce((s, g, i) => s + g * ds[i], 0) / gs.reduce((s, g) => s + g * g, 0);
    const err = gs.reduce((s, g, i) => s + (V * g - ds[i]) ** 2, 0);
    if (!best || err < best.err) best = { vmax: V, tau, err };
  }
  return best;
}

// Perfil F-V horizontal (Samozino et al., 2016), con resistencia del aire.
// Densidad del aire: presión de la atmósfera estándar (ISO 2533) a esa altitud y gas ideal (R = 287,05 J/kg/K).
// 0 m y 20 °C → 1,204 kg/m³; Bogotá (2600 m, 14 °C) ≈ 0,89 kg/m³.
const airRho = (alt = 0, tC = 20) => 101325 * (1 - 2.25577e-5 * alt) ** 5.25588 / (287.05 * (tC + 273.15));
function sprintProfile({ vmax, tau }, kg, heightM, rho = 1.204) {
  const Af = 0.2025 * heightM ** 0.725 * kg ** 0.425 * 0.266;   // área frontal (m²)
  const k = 0.5 * rho * Af * 0.9;                                  // Cd 0.9
  const vs = [], fs = [];
  for (let t = 0; t <= 6 * tau; t += 0.01) {
    const v = vmax * (1 - Math.exp(-t / tau)), a = (vmax / tau) * Math.exp(-t / tau);
    vs.push(v); fs.push(kg * a + k * v * v);
  }
  const { slope, intercept } = linreg(vs, fs);
  const F0 = intercept / kg, V0 = -intercept / slope, Pmax = F0 * V0 / 4, km = k / kg;
  return { F0, V0, Pmax, km, Sfv: -F0 / V0 };
}

// Tiempo para recorrer d metros con un perfil (F0 N/kg, V0 m/s) y arrastre km (1/m):
// dv/dt = F0·(1 − v/V0) − km·v²
function sprintTime(F0, V0, km, d) {
  let t = 0, x = 0, v = 0; const dt = 0.001;
  while (x < d && t < 30) { v += (F0 * (1 - v / V0) - km * v * v) * dt; x += v * dt; t += dt; }
  return t;
}
// Perfil óptimo de sprint (Samozino et al., 2022): con la misma Pmax, el que minimiza el tiempo en d metros.
// Depende de la distancia: distancias cortas piden un perfil más orientado a fuerza.
// ponytail: barrido de F0 cada 0.02 N/kg con integración de Euler (~1M pasos), ~decenas de ms.
function optimalSprint(Pmax, km, d) {
  let best = { t: Infinity };
  for (let F0 = 2; F0 <= 20; F0 += 0.02) {
    const V0 = 4 * Pmax / F0, t = sprintTime(F0, V0, km, d);
    if (t < best.t) best = { F0, V0, t, Sfv: -F0 / V0 };
  }
  return best;
}

// Diagnóstico común (umbrales de Jiménez-Reyes et al., 2017). ratio = Sfv/Sfv_opt: <1 falta fuerza, >1 falta velocidad.
function diagnosis(imb, ratio, forceTip, speedTip) {
  if (imb < 10) return '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>Perfil equilibrado: entrena potencia general.';
  return `${imb > 40 ? '<i class="dot r" aria-hidden="true"></i>Déficit alto' : '<i class="dot y" aria-hidden="true"></i>Déficit bajo/moderado'} de ${ratio < 1 ? 'FUERZA → ' + forceTip : 'VELOCIDAD → ' + speedTip}`;
}

// Perfil F-V vertical (Samozino et al., 2008): F = m·g·(h/hpo + 1), v = √(g·h/2)
function jumpProfile(rows, kg, hpo) {
  const pts = rows.map(r => {
    const m = kg + r.load, h = r.h / 100;
    return { F: m * G * (h / hpo + 1) / kg, v: Math.sqrt(G * h / 2), ...r };
  });
  const { slope, intercept, r2 } = linreg(pts.map(p => p.v), pts.map(p => p.F));
  const F0 = intercept, V0 = -F0 / slope, Pmax = F0 * V0 / 4;
  const opt = optimalProfile(Pmax, hpo);
  return { F0, V0, Pmax, Sfv: slope, r2, pts, opt, hTheo: jumpHeight(F0, V0, hpo),
    ratio: slope / opt.Sfv, FVimb: 100 * Math.abs(1 - slope / opt.Sfv) };
}

// Altura de salto que predice un perfil (F0 N/kg, V0 m/s) con empuje hpo (Samozino et al., 2010):
// g + vTO²/(2·hpo) = F0 − (F0/V0)·vTO/2  →  cuadrática en la velocidad de despegue vTO.
function jumpHeight(F0, V0, hpo) {
  const a = 1 / (2 * hpo), b = F0 / (2 * V0), c = G - F0, d = b * b - 4 * a * c;
  if (d < 0) return 0;
  const vTO = (-b + Math.sqrt(d)) / (2 * a);
  return vTO > 0 ? vTO * vTO / (2 * G) : 0;
}
// Perfil óptimo (Samozino et al., 2012): con la misma Pmax, la pendiente que maximiza la altura.
// ponytail: búsqueda numérica sobre F0 en vez de la fórmula cerrada; precisión 0.01 N/kg, de sobra.
function optimalProfile(Pmax, hpo) {
  let best = { h: -1 };
  for (let F0 = 5; F0 <= 150; F0 += 0.01) {
    const V0 = 4 * Pmax / F0, h = jumpHeight(F0, V0, hpo);
    if (h > best.h) best = { F0, V0, h, Sfv: -F0 / V0 };
  }
  return best;
}

// autocomprobaciones
console.assert(Math.abs(heightFromFlight(0.5) - 0.3066) < 1e-3, 'altura');
{ const x = t => 9 * (t + 1.2 * (Math.exp(-t / 1.2) - 1)), ts = [1.2, 1.9, 3.2, 4.4];
  const f = fitSprint(ts, ts.map(x));
  console.assert(Math.abs(f.vmax - 9) < 0.02 && Math.abs(f.tau - 1.2) < 0.01, 'ajuste sprint', f);
  // sin arrastre, la simulación debe coincidir con el modelo exponencial (F0 = Vmax/τ, V0 = Vmax)
  console.assert(Math.abs(sprintTime(9 / 1.2, 9, 0, x(4)) - 4) < 0.01, 'simulación sprint'); }
{ const r = linreg([1, 2, 3], [5, 3, 1]); console.assert(r.slope === -2 && r.intercept === 7, 'linreg'); }
{ // el modelo debe reproducir la altura que generó el punto: F = g(h/hpo+1), v = √(gh/2) en una recta que pasa por él
  const hpo = 0.4, h = 0.3, F = G * (h / hpo + 1), vm = Math.sqrt(G * h / 2), F0 = 2 * F, V0 = 2 * vm;
  console.assert(Math.abs(jumpHeight(F0, V0, hpo) - h) < 1e-6, 'altura por perfil');
  const o = optimalProfile(F0 * V0 / 4, hpo);
  console.assert(o.h >= jumpHeight(F0, V0, hpo) - 1e-6 &&o.h >= jumpHeight(o.F0 * 1.1, o.V0 / 1.1, hpo), 'óptimo es máximo'); }

// ---------- datos ----------
// registro de errores en este teléfono (sin datos de los atletas): el usuario lo comparte desde Copia de seguridad
const APPV = 'v104', ERR = (() => { try { return JSON.parse(localStorage.getItem('saltolab_err')) || []; } catch { return []; } })();
function logErr(m, st) {
  ERR.push({ t: new Date().toISOString(), v: APPV, m: String(m ?? '').slice(0, 200), s: String(st ?? '').split('\n').slice(0, 3).join(' | ').slice(0, 300) });
  ERR.splice(0, ERR.length - 30); try { localStorage.setItem('saltolab_err', JSON.stringify(ERR)); } catch {}
}
addEventListener('error', e => logErr(e.message, e.error?.stack || `${e.filename}:${e.lineno}`));
addEventListener('unhandledrejection', e => logErr(e.reason?.message ?? e.reason, e.reason?.stack));
// teléfono de gama baja: sin figura 3D y con el detector ligero desde el principio
const LOWEND = (navigator.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2 || !!navigator.connection?.saveData;
const db = JSON.parse(localStorage.getItem('saltolab') || '{"athletes":[{"id":1,"name":"Atleta 1","kg":75,"cm":175}],"jumps":[]}');
db.sprints ??= [];
db.bodies ??= [];
db.sessions ??= [];
db.wellness ??= [];
db.tests ??= [];
db.injuries ??= [];
db.plans ??= [];
db.routines ??= [];
db.rms ??= [];
db.events ??= [];
db.notes ??= [];
db.atts ??= []; db.segs ??= []; db.kudos ??= []; db.cmts ??= []; db.posts ??= []; db.chals ??= [];
db.foods ??= [];
db.waters ??= [];
db.mplans ??= [];
db.groups ??= [];   // equipos del entrenador; cada atleta tiene grp = id del equipo
db.cfgs ??= [];
db.videos ??= [];   // vídeos del atleta a su entrenador: aquí solo los datos; el archivo está en el servidor 30 días   // planificación del entrenador (macrociclos, Mis clases, plan técnico, gimnasio): viaja con la sincronización y la cuenta
db.deleted ??= [];   // registros borrados, para avisar a los otros teléfonos
const uid = () => crypto.randomUUID();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// ---------- avisos, preguntas y campos propios de la app (en vez de las ventanas grises del navegador) ----------
// aviso(texto) muestra un mensaje; pregunta(texto, {si, no, peligro}) devuelve una promesa con true o false;
// pedir(texto, valor, {tipo}) devuelve el texto escrito o null. Se encolan: si llegan varios, salen uno detrás de otro.
const MSG = { q: Promise.resolve() };
const msgTxt = m => { m = String(m ?? ''); return LANG !== 'es' && typeof I18N !== 'undefined' && I18N ? tLines(m) : m; };
function msgDlg({ txt, si = 'Aceptar', no = null, peligro = false, campo = null }) {
  const run = () => new Promise(res => {
    const d = $('#msgDlg'); if (!d) return res(campo ? null : !no);
    d.innerHTML = `<p class="msgTxt"></p>${campo ? `<input id="msgIn" class="msgIn" ${campo.tipo === 'num' ? 'inputmode="decimal"' : campo.tipo === 'fecha' ? 'type="date"' : ''} autocomplete="off">` : ''}`
      + `<div class="msgBtns">${no ? `<button type="button" id="msgNo">${esc(no)}</button>` : ''}<button type="button" id="msgSi" class="${peligro ? 'msgPeligro' : 'mark set'}">${esc(si)}</button></div>`;
    d.querySelector('.msgTxt').textContent = msgTxt(txt);
    const inp = d.querySelector('#msgIn'); if (inp) inp.value = campo.valor ?? '';
    let hecho = false;
    const fin = v => { if (hecho) return; hecho = true; d.onclose = null; if (d.open) d.close(); res(v); };
    d.querySelector('#msgSi').onclick = () => fin(campo ? inp.value : true);
    d.querySelector('#msgNo')?.addEventListener('click', () => fin(campo ? null : false));
    if (inp) inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); fin(inp.value); } };
    d.onclose = () => fin(campo ? null : !no);   // atrás o Escape: cancelar
    d.showModal(); (inp || d.querySelector(no ? '#msgNo' : '#msgSi')).focus();
    if (inp) inp.select?.();
  });
  return MSG.q = MSG.q.then(run, run);
}
const aviso = txt => msgDlg({ txt });
const pregunta = (txt, o = {}) => { const v = !o.si && String(txt).match(/^¿(Borrar|Quitar|Descartar|Bloquear)/);
  return msgDlg({ txt, si: o.si || (v ? v[1] : 'Aceptar'), no: o.no || 'Cancelar', peligro: o.peligro ?? !!v }); };
const pedir = (txt, valor = '', o = {}) => msgDlg({ txt, si: o.si || 'Aceptar', no: 'Cancelar', campo: { valor: valor ?? '', tipo: o.tipo } });
window.alert = m => { aviso(m); };
// elegir(texto, [[valor, etiqueta], …]): una lista de botones; devuelve el valor elegido o null
function elegir(txt, ops) {
  const run = () => new Promise(res => {
    const d = $('#msgDlg'); if (!d) return res(null);
    d.innerHTML = `<p class="msgTxt"></p><div class="msgOps">${ops.map(([v, n]) => `<button type="button" data-msgop="${esc(v)}">${esc(n)}</button>`).join('')}</div><div class="msgBtns"><button type="button" id="msgNo">Cancelar</button></div>`;
    d.querySelector('.msgTxt').textContent = msgTxt(txt);
    let hecho = false; const fin = v => { if (hecho) return; hecho = true; d.onclose = null; if (d.open) d.close(); res(v); };
    d.querySelectorAll('[data-msgop]').forEach(b => b.onclick = () => fin(b.dataset.msgop));
    d.querySelector('#msgNo').onclick = () => fin(null); d.onclose = () => fin(null);
    d.showModal();
  });
  return MSG.q = MSG.q.then(run, run);
}
// ficha de un atleta en una sola ventana: nombre, peso y estatura (antes eran tres ventanas seguidas)
function pedirFicha(a = {}) {
  const run = () => new Promise(res => {
    const d = $('#msgDlg'); if (!d) return res(null);
    d.innerHTML = `<h2 class="msgTit">${a.id ? 'Editar atleta' : 'Nuevo atleta'}</h2>
      <label class="msgLab">Nombre<input id="mfN" maxlength="60" autocomplete="off"></label>
      <div class="msgFila"><label class="msgLab">Peso (kg)<input id="mfKg" type="number" inputmode="decimal" step="any" min="20" max="250"></label>
      <label class="msgLab">Estatura (cm)<input id="mfCm" type="number" inputmode="decimal" step="any" min="100" max="230"></label></div>
      <p class="msgErr" id="mfErr"></p>
      <div class="msgBtns"><button type="button" id="msgNo">Cancelar</button><button type="button" id="msgSi" class="mark set">Guardar</button></div>`;
    const N = d.querySelector('#mfN'), K = d.querySelector('#mfKg'), C = d.querySelector('#mfCm'), E = d.querySelector('#mfErr');
    N.value = a.name && a.name !== 'Atleta 1' ? a.name : (a.name === 'Atleta 1' ? '' : a.name ?? ''); K.value = a.kg ?? ''; C.value = a.cm ?? '';
    let hecho = false; const fin = v => { if (hecho) return; hecho = true; d.onclose = null; if (d.open) d.close(); res(v); };
    const ok = () => {
      const name = N.value.trim().slice(0, 60), kg = parseFloat(String(K.value).replace(',', '.')), cm = parseFloat(String(C.value).replace(',', '.'));
      if (!name) { E.textContent = msgTxt('Escribe el nombre.'); return N.focus(); }
      if (!(kg >= 20 && kg <= 250)) { E.textContent = msgTxt('Escribe un peso entre 20 y 250 kg.'); return K.focus(); }
      if (!(cm >= 100 && cm <= 230)) { E.textContent = msgTxt('Escribe una estatura entre 100 y 230 cm: la cámara la usa para medir.'); return C.focus(); }
      fin({ name, kg, cm });
    };
    d.querySelector('#msgSi').onclick = ok; d.querySelector('#msgNo').onclick = () => fin(null); d.onclose = () => fin(null);
    [N, K, C].forEach(i => i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    d.showModal(); N.focus();
  });
  return MSG.q = MSG.q.then(run, run);
}
// migración: ids únicos (no 1, 2, 3…) para poder juntar datos de varios teléfonos; u = última edición
{ const map = {}, now = Date.now();
  db.athletes.forEach(a => { if (typeof a.id !== 'string') { map[a.id] = uid(); a.id = map[a.id]; } a.u ??= now; });
  [...db.jumps, ...db.sprints].forEach(r => { r.id ??= uid(); if (r.athlete in map) r.athlete = map[r.athlete]; r.u ??= now; }); }
const persistLocal = () => localStorage.setItem('saltolab', JSON.stringify(db));
const persist = () => {   // en modo solo lectura no se guarda nada: se recarga para descartar el cambio
  if (db.ro) { aviso('Modo solo lectura: este cambio no se guarda.').then(() => location.reload()); return; }
  persistLocal(); scheduleSync(); clearTimeout(logros.t); logros.t = setTimeout(logros, 500);
  if (typeof redRetosTras === 'function') redRetosTras();   // las marcas del ranking y de los retos se ponen al día solas
  hechoTras(); };   // el botón «Guardar…» que se acaba de tocar se vuelve un check
// nunca queda sin atleta: si la lista está vacía (datos borrados o recién sincronizados) se crea «Atleta 1»
const athDefault = () => { if (!db.athletes.length) db.athletes.push({ id: uid(), name: 'Atleta 1', kg: 75, cm: 175, u: Date.now() }); return db.athletes[0]; };
const athlete = () => db.athletes.find(a => a.id === $('#athlete').value) ?? athDefault();
const selfId = () => localStorage.getItem('saltolab_self'), selfAth = () => db.athletes.find(a => a.id === selfId());

function renderAthletes() {
  const keep = $('#athlete').value;
  athDefault();
  db.athletes.sort((x, y) => x.name.localeCompare(y.name));
  const opt = a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`, gs = db.groups ?? [], me = selfAth();
  const solo = me && localStorage.getItem('saltolab_perfil') === 'atleta', all = db.athletes.filter(a => a !== me);
  $('#addAthlete').classList.toggle('hide', !!solo); $('.athrow').classList.toggle('hide', !!solo);
  $('#athlete').innerHTML = solo ? opt(me) : !gs.length && !me ? all.map(opt).join('')
    : [...gs.map(g => [g.name, all.filter(a => a.grp === g.id)]), [gs.length ? 'Sin equipo' : 'Atletas', all.filter(a => !gs.some(g => g.id === a.grp))], ['Tú', me ? [me] : []]]
      .filter(([, as]) => as.length).map(([n, as]) => `<optgroup label="${esc(n)}">${as.map(opt).join('')}</optgroup>`).join('');
  if (db.athletes.some(a => a.id === keep)) $('#athlete').value = keep;
  if ($('#athlete').selectedIndex < 0) $('#athlete').selectedIndex = 0;
  showAthPic();
}
async function askAthlete(a = {}) {   // una sola ventana con nombre, peso y estatura
  const r = await pedirFicha(a); return r ? { ...a, ...r } : null;
}
$('#addAthlete').onclick = async () => {
  const a = await askAthlete(); if (!a) return;
  const id = uid();
  db.athletes.push({ ...a, id, u: Date.now() });
  // el «Atleta 1» de ejemplo que trae la app nueva se quita al añadir el primero de verdad (solo si nadie lo tocó)
  const ej = db.athletes.find(x => x.name === 'Atleta 1' && x.kg === 75 && x.cm === 175 && x.id !== selfId() && !Object.values(LISTS).some(L => L().some(r => r.athlete === x.id)));
  if (ej) { db.athletes.splice(db.athletes.indexOf(ej), 1); db.deleted.push({ id: ej.id, kind: 'athlete', u: Date.now() }); }
  persist(); renderAthletes();
  $('#athlete').value = id; refresh();
};
$('#editAthlete').onclick = async () => {
  const a = await askAthlete(athlete()); if (!a) return;
  Object.assign(athlete(), a, { u: Date.now() }); const id = a.id; persist(); renderAthletes(); $('#athlete').value = id; refresh();
};
$('#athlete').onchange = refresh;

// ---------- fotos: la del atleta (junto al selector) y la del perfil de quien usa la app ----------
const initials = n => String(n ?? '').trim().split(/\s+/).slice(0, 2).map(w => w[0] ?? '').join('').toUpperCase() || '?';
const who = a => `<span class="who"><span class="av sm">${avHtml(a.foto, a.name)}</span>${esc(a.name)}</span>`;
const avHtml = (foto, name) => foto ? `<img src="${esc(foto)}" alt="">` : esc(initials(name));
function pickPhoto(logo = false) {
  return new Promise(ok => {
    const f = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    f.onchange = async () => {
      try {
        const img = await createImageBitmap(f.files[0]), c = document.createElement('canvas'), z = Math.min(img.width, img.height);
        c.width = c.height = 160; const x = c.getContext('2d');
        if (logo) { const k = 144 / Math.max(img.width, img.height), w = img.width * k, h = img.height * k;
          x.fillStyle = '#fff'; x.fillRect(0, 0, 160, 160); x.drawImage(img, (160 - w) / 2, (160 - h) / 2, w, h); }
        else x.drawImage(img, (img.width - z) / 2, (img.height - z) / 2, z, z, 0, 0, 160, 160);
        ok(c.toDataURL('image/jpeg', 0.8));
      } catch { alert('No se pudo leer esa imagen. Prueba con otra (JPG o PNG).'); ok(null); }
    };
    f.click();
  });
}
function showAthPic() { const a = athlete(); $('#athPic').innerHTML = a ? avHtml(a.foto, a.name) : '<svg class="ic"><use href="#i-atleta"/></svg>'; }
$('#athPic').onclick = async () => {
  const a = athlete(); if (!a) return;
  if (a.foto && !await pregunta(`¿Cambiar la foto de ${a.name}?`)) { if (await pregunta(`¿Quitar la foto de ${a.name}?`)) { delete a.foto; a.u = Date.now(); persist(); showAthPic(); } return; }
  const x = await pickPhoto(); if (!x) return;
  a.foto = x; a.u = Date.now(); persist(); showAthPic();
};

// ---------- pestañas ----------
let mode = 'jump', subSel = null;   // subSel: pantalla abierta de Progreso, Todo el equipo o Nutrición (null = menú)
// ---------- rapidez: Entrenador (clases, técnica, gimnasio, guías), asistente, psicología y suplementos se cargan después de mostrar Hoy ----------
// Así la app abre sin leer unos 570 KB de código que la primera pantalla no usa. Si se toca una de esas pantallas antes, se espera a que lleguen.
const MODS = { listo: false, de: new Set(['entreno', 'psico', 'nutri']), L: ['tecnica', 'guia', 'clase', 'asistente', 'psico', 'gym', 'supl'] };
MODS.p = new Promise(ok => MODS.ok = ok);
function modsCarga() {
  if (MODS.ini) return MODS.p; MODS.ini = 1; let n = MODS.L.length;
  const fin = () => { if (--n) return; MODS.listo = true; MODS.ok(); if (mode !== 'home') refresh(); };
  MODS.L.forEach(f => { const s = document.createElement('script'); s.src = f + '.js'; s.async = false; s.onload = s.onerror = fin; document.body.append(s); });   // async = false: corren en este orden
  return MODS.p;
}
document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => setTimeout(modsCarga, 30)));
addEventListener('click', e => {   // botones de esos archivos tocados antes de que lleguen: se repite el toque al llegar
  if (MODS.listo) return; const b = e.target.closest?.('#asisFab, #nSupBtn, [data-supgo]'); if (!b) return;
  e.preventDefault(); e.stopImmediatePropagation(); modsCarga().then(() => b.click());
}, true);
const MEASURE = ['jump', 'sprint', 'fv', 'gps'];
let lastMeasure = 'jump';
function setMode(m) {
  if (m === 'measure') m = lastMeasure;
  if (!MODS.listo && MODS.de.has(m)) { MODS.quiere = m; modsCarga().then(() => { if (MODS.quiere === m) { MODS.quiere = null; setMode(m); } }); return; }   // su archivo aún no llega
  MODS.quiere = null;
  if (m !== mode) lineChart.vistas?.clear();   // al volver a Progreso las líneas se dibujan otra vez
  if (m !== mode) subSel = null;
  if (MEASURE.includes(m)) lastMeasure = m;
  const prev = mode; mode = m;
  $$('nav.seg button').forEach(x => x.classList.toggle('on', x.dataset.mode === m));
  $$('#tabbar button').forEach(x => { const t = x.dataset.mode;
    x.classList.toggle('on', t === m || t === 'measure' && MEASURE.includes(m) || t === 'tools' && (m === 'sci' || m === 'lesion' || m === 'red' || m === 'entreno' || m === 'psico' || m === 'cuerpo' || m === 'nutri' && $('#tabbar [data-mode="nutri"]').classList.contains('hide'))); });
  $$('[data-show]').forEach(el => el.classList.toggle('hide', !el.dataset.show.split(' ').includes(mode)));
  if (localStorage.getItem('saltolab_perfil') === 'atleta') $('#progSeg').classList.add('hide');   // un atleta no compara equipos
  refresh();
  toolView(); subView(); renderCoachCard(); renderWall();
  if (m !== prev && m === 'tools' && !toolSel) cascada($('#toolCats'));
  if (m === 'home' && prev !== 'home') requestAnimationFrame(escanea);
  if (m === 'red' && typeof redShow === 'function') redShow();
  if (m === 'entreno' && typeof entShow === 'function') entShow();
  if (m === 'psico' && typeof psiShow === 'function') psiShow();
  if (m === 'cuerpo' && typeof cuShow === 'function') cuShow();
  if (prev === 'cuerpo' && m !== 'cuerpo' && typeof cuParar === 'function') cuParar();
  particulas();
}
const tabHist = [];   // pestañas visitadas, para que el botón «atrás» del teléfono vuelva a la anterior
$$('nav button').forEach(b => b.onclick = () => {
  const was = mode, pa = navPos(); setMode(b.dataset.mode); if (mode !== was) { tabHist.push(was); tabHist.splice(0, tabHist.length - 30); desliza(pa, navPos()); }
  if (b.closest('#tabbar')) { if (b.dataset.mode === 'tools' && was === 'tools' && toolSel) toolOpen(null); scrollTo({ top: 0 }); }
  if (b.dataset.mode === was && subSel != null) subOpen(null);
});

// botón «atrás» de Android: cierra la ventana abierta, vuelve a la pantalla anterior y, al llegar al principio, sale con dos toques seguidos
if (window.Capacitor?.isNativePlatform?.() && Capacitor.Plugins?.App) { let last = 0;
  Capacitor.Plugins.App.addListener('backButton', () => {
    const d = [...$$('dialog[open]')].at(-1);
    if (d) { const e = new Event('cancel', { cancelable: true }); d.dispatchEvent(e); if (!e.defaultPrevented) return d.close(); }   // las que hay que responder la primera vez no se cierran
    else if (history.state?.cam || history.state?.tool || history.state?.sub || history.state?.red) return history.back();
    else if (tabHist.length) { setMode(tabHist.pop()); return scrollTo({ top: 0 }); }
    if (Date.now() - last < 2000) return Capacitor.Plugins.App.exitApp();
    last = Date.now();
    const t = Object.assign(document.createElement('div'), { className: 'backToast', role: 'status', textContent: T('Vuelve a pulsar atrás para salir') });
    document.body.append(t); setTimeout(() => t.remove(), 2000);
  }); }

// ---------- video ----------
const v = $('#v'), seek = $('#seek');
const fps = () => +$('#fps').value;
// cámara lenta exportada a velocidad normal: cada segundo del archivo es 1/x segundos reales, así que los fps reales son fps × x
const slowX = () => +$('#slow')?.value || 1, fpsJ = () => fps() * slowX();
// El navegador muestra el frame f mientras f/fps ≤ t < (f+1)/fps: se busca el centro del frame (sin errores de redondeo
// que muestren el anterior) y el número de frame es el que se ve en pantalla.
const frame = () => Math.floor(v.currentTime * fps() + 1e-6);
const frameT = f => (Math.floor(f) + 0.5) / fps();
// En celulares (sobre todo iPhone) el video no carga su duración hasta reproducirse:
// forzamos la carga con play→pause y no limitamos el avance mientras la duración sea desconocida.
function useVideo(blob) {
  trkReset();
  if (v.src) URL.revokeObjectURL(v.src);
  v.src = URL.createObjectURL(blob); v.preload = 'auto'; v.load();
  // los WebM grabados en el navegador no traen duración: se fuerza a calcularla saltando al final
  v.addEventListener('loadedmetadata', () => {
    if (v.duration === Infinity) { v.currentTime = 1e101; v.addEventListener('durationchange', () => { v.currentTime = 0; }, { once: true }); }
  }, { once: true });
  v.play().then(() => { v.pause(); v.currentTime = 0; }).catch(() => {});
  clearMarks(); $('#slow').value = '1'; $('#detTocar')?.classList.add('hide');
  $('#vEmpty').classList.add('hide'); $('#flowM').classList.remove('noVid'); $('#vPair').classList.remove('hide'); $('#pbHint').classList.add('hide'); $('#vState').textContent = 'Vídeo cargado';
  v.addEventListener('loadeddata', () => setTimeout(async () => {
    trkSkip(true); await detectFps(); trkSkip(false);
    if (mode === 'jump' && ['CMJ', 'SJ'].includes($('#type').value)) detStart('jump');
    if (mode === 'jump' && isVB()) vbAnalyze();
  }, 400), { once: true });
}
// Mide los fps reales del archivo: reproduce a 1/8 de velocidad y toma el menor salto entre frames presentados.
// ponytail: a 1/8 una pantalla de 60 Hz ve hasta 480 fps; videos de 960 fps se leerían como 480.
async function detectFps() {
  if (!('requestVideoFrameCallback' in HTMLVideoElement.prototype)) return;
  const ts = [], m = v.muted; v.muted = true; v.playbackRate = 0.125; $('#vState').textContent = 'Midiendo fps del video…';
  await new Promise(res => {
    const tick = (_, md) => { ts.push(md.mediaTime); ts.length < 30 ? v.requestVideoFrameCallback(tick) : res(); };
    v.requestVideoFrameCallback(tick); v.play().catch(res); setTimeout(res, 2500);
  });
  v.pause(); v.playbackRate = 1; v.muted = m; v.currentTime = 0;
  const d = ts.slice(1).map((t, i) => t - ts[i]).filter(x => x > 1e-4).sort((a, b) => a - b);
  $('#vState').textContent = 'Vídeo cargado';
  if (d.length < 4) return;
  const raw = 1 / d[Math.floor(d.length * 0.2)], f = [24, 25, 30, 48, 50, 60, 90, 100, 120, 240, 480].reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a);
  const sel = $('#fps'), was = +sel.value;
  if (![...sel.options].some(o => +o.value === f)) sel.add(new Option(f));
  sel.value = f; $('#vState').textContent = `Vídeo cargado · ${f} fps` + (was !== f ? ` (detectado; estaba en ${was})` : '');
  refresh();
}
$('#upBtn').onclick = () => $('#file').click();
$('#file').onchange = e => { const f = e.target.files[0]; if (f) useVideo(f); };
const duration = () => isFinite(v.duration) && v.duration > 0 ? v.duration : Infinity;
const showFrame = () => {
  if (isFinite(duration())) seek.max = duration();
  seek.value = v.currentTime; $('#frameInfo').textContent = 'frame ' + frame();
};
v.onloadedmetadata = v.ontimeupdate = v.onseeked = showFrame;
seek.oninput = () => { v.currentTime = +seek.value; };
const v2 = $('#v2'), v2on = () => !$('#v2box').classList.contains('hide') && v2.src;
const step = n => {
  sonido('cuadro'); v.pause(); v.currentTime = Math.max(0, Math.min(duration(), frameT(frame() + n))); showFrame();
  if (v2on()) { v2.pause(); v2.currentTime = Math.max(0, frameT(Math.floor(v2.currentTime * fps() + 1e-6) + n)); }   // los dos videos avanzan juntos
};
$$('[data-step]').forEach(b => b.onclick = () => step(+b.dataset.step));
$('#play').onclick = () => { const go = v.paused; go ? v.play() : v.pause(); if (v2on()) go ? v2.play() : v2.pause(); };
// --- comparar con un segundo video (avanza frame a frame junto al principal; «2º ±1» los alinea) ---
$('#cmpBtn').onclick = () => $('#file2').click();
$('#file2').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  if (v2.src) URL.revokeObjectURL(v2.src);
  v2.src = URL.createObjectURL(f); v2.load(); v2.play().then(() => { v2.pause(); v2.currentTime = 0; }).catch(() => {});
  $('#v2box').classList.remove('hide'); $('#vPair').classList.add('two'); $('#v2ctl').classList.remove('hide'); angClear();
};
$$('[data-step2]').forEach(b => b.onclick = () => { sonido('cuadro'); v2.pause(); v2.currentTime = Math.max(0, frameT(Math.floor(v2.currentTime * fps() + 1e-6) + +b.dataset.step2)); });
$('#cmpClose').onclick = () => { v2.pause(); $('#v2box').classList.add('hide'); $('#vPair').classList.remove('two'); $('#v2ctl').classList.add('hide'); $('#file2').value = ''; angClear(); };

// --- medidor de ángulos: 2 puntos = inclinación, 3 puntos = ángulo en el punto del medio ---
const ang = { on: false, pts: [] }, angC = $('#angC');
const angle3 = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]];
  return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)))) * 180 / Math.PI; };
const incline = (a, b) => { const dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]); return { vsH: Math.atan2(dy, dx) * 180 / Math.PI, vsV: Math.atan2(dx, dy) * 180 / Math.PI }; };
function angDraw() {
  const r = angC.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  angC.width = r.width * dpr; angC.height = r.height * dpr;
  const g = angC.getContext('2d'); g.scale(dpr, dpr); g.lineWidth = 3; g.strokeStyle = '#ffb547'; g.fillStyle = '#ffb547';
  const P = ang.pts.map(([x, y]) => [x * r.width, y * r.height]);
  if (P.length > 1) { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  P.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); });
  let txt = ang.pts.length < 2 ? 'Toca 2 puntos (inclinación) o 3 puntos (ángulo).' : '';
  if (P.length === 2) { const i = incline(P[0], P[1]); txt = `Inclinación: ${fx(i.vsH, 1)}° respecto a la horizontal · ${fx(i.vsV, 1)}° respecto a la vertical`; }
  if (P.length === 3) { const a = angle3(P[0], P[1], P[2]); txt = `Ángulo: ${fx(a, 1)}°`;
    g.font = 'bold 18px system-ui'; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(a.toFixed(0) + '°', P[1][0] + 10, P[1][1] - 10); g.fillText(a.toFixed(0) + '°', P[1][0] + 10, P[1][1] - 10); }
  $('#angOut').textContent = ang.on ? txt : '';
}
function angClear() { ang.pts = []; if (ang.on) angDraw(); }
$('#angBtn').onclick = () => {
  if (!v.src) return alert('Primero carga un video');
  if (pose.on) $('#poseBtn').click();
  ang.on = !ang.on; v.pause(); angC.classList.toggle('hide', !ang.on); $('#angBtn').classList.toggle('set', ang.on); $('#angBtn').classList.toggle('mark', ang.on);
  ang.pts = []; angDraw();
};
let angT = null;   // un toque cuenta al soltar el dedo, si no se pellizcó ni se arrastró el zoom entre medias
angC.addEventListener('pointerdown', e => { angT = { id: e.pointerId, x: e.clientX, y: e.clientY, g: VZ.gest }; });
angC.addEventListener('pointerup', e => {
  const t = angT; angT = null;
  if (!t || t.id !== e.pointerId || t.g !== VZ.gest || VZ.p.size || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 12) return;
  if (det.wait) return detTap(e);
  if (pose.on || VB.on && !ang.on) return;
  const r = angC.getBoundingClientRect(); if (ang.pts.length >= 3) ang.pts = [];
  ang.pts.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]); angDraw();
});
addEventListener('resize', () => { if (ang.on) angDraw(); });
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;
  if (e.key === 'ArrowRight') { e.preventDefault(); step(e.shiftKey ? 10 : 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(e.shiftKey ? -10 : -1); }
});
$('#fps').onchange = refresh;
$('#slow').onchange = refresh;

// --- detección automática de despegue y aterrizaje (CMJ/SJ) ---
// Compara una franja alrededor de los pies con el frame de referencia (atleta quieto): en el aire los pies desaparecen
// de la franja y la diferencia se dispara. ponytail: diferencia de píxeles simple; falla con cámara movida o sombras fuertes.
const det = { wait: false, _b: false, get busy() { return this._b; }, set busy(x) { if (x && !this._b) sonido('analiza'); this._b = x; document.body.classList.toggle('analiza', !!x); anaPct(x ? 0 : null); if (!x) setTimeout(() => trkPaused(), 0); } };   // mientras analiza, una línea recorre el vídeo
function detStart(mode, tocar) {
  if (!v.src) return alert('Primero carga un video');
  if (det.busy) return;
  if (ang.on) $('#angBtn').click();
  if (pose.on) $('#poseBtn').click();
  if (mode === 'jump' && !tocar) return detAutoRun();   // sin tocar: el esqueleto busca los pies; si no puede, se pide el toque
  const sd = sprintDists();
  v.pause(); det.wait = true; det.mode = mode; det.pts = []; det.need = sTest() === 'flying' ? 2 : sTest() === 'sprint' ? sd.length : 1; angC.classList.remove('hide');
  $('#angOut').textContent = mode === 'line' && sTest() === 'sprint' ? `Toca la línea del cono de ${sd[0]} m, donde la cruza el atleta (a la altura de la cadera).`
    : mode === 'line' ? (det.need === 2 ? 'Ve a un frame en que el atleta todavía no llegó al cono 1 y toca la línea del cono 1, donde la cruza el atleta.'
    : 'Ve a un frame en que el atleta todavía no llegó a la línea y toca la línea de cronometraje.') : mode === 'bar' ? 'Ve al inicio de la serie y toca el centro del disco más grande (el extremo de la barra).'
    : 'Si el atleta no está quieto en este frame, avanza hasta uno en que esté de pie antes del salto. Luego toca justo donde sus pies tocan el suelo.';
  if (mode === 'jump') { $('#liveJump').innerHTML = '<svg class="ic t" aria-hidden="true"><use href="#i-toque"/></svg>Toca donde los pies del atleta tocan el suelo'; v.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}
$('#detBtn').onclick = () => detStart('jump');
$('#detTocar').onclick = () => detStart('jump', true);
// Sin tocar: el esqueleto encuentra los pies en el frame en que el atleta está de pie, y con ese punto se hace lo mismo que
// con el toque (la franja de los pies, rápida y precisa al frame). Luego se comprueba con el esqueleto que a mitad del vuelo
// los pies de verdad están arriba; si no cuadra, se siguen los pies del esqueleto frame a frame. Si nada funciona, se pide el toque.
// ponytail: necesita que se vea al atleta entero y de pie en el primer frame analizado.
const PIES = [27, 28, 29, 30, 31, 32];
async function poseFrame(f) {
  await seekTo(f); const L = (await poseLoad()).detect(v).landmarks?.[0];
  return L ? L.map(q => [q.x * v.videoWidth, q.y * v.videoHeight, q.visibility ?? 1]) : null;
}
function piesDe(P) {   // el suelo es el punto del pie más bajo en pantalla; la pierna da la escala
  if (!P) return null;
  const vis = PIES.filter(i => P[i][2] > 0.3); if (vis.length < 3) return null;
  const xs = vis.map(i => P[i][0]), d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  return { y: Math.max(...vis.map(i => P[i][1])), x: (Math.min(...xs) + Math.max(...xs)) / 2, pierna: (d(23, 27) + d(24, 28)) / 2 };
}
async function detAuto() {
  const f0 = frame();
  $('#angOut').textContent = 'Buscando los pies con el esqueleto…';
  const P0 = await poseFrame(f0); anaPose(P0); const p = piesDe(P0);
  if (!p || p.pierna < 0.06 * v.videoHeight) return null;
  $('#angOut').textContent = 'Buscando los pies con el esqueleto…';
  const px = p.x / v.videoWidth, py = Math.min(0.995, (p.y + 0.004 * v.videoHeight) / v.videoHeight);
  let r = await detectJump(px, py);
  if (r) { const q = piesDe(await poseFrame(Math.round((r.takeoff + r.landing) / 2))); if (!q || p.y - q.y < 0.08 * p.pierna) r = null; }   // a mitad del vuelo, pies arriba
  if (!r) { await seekTo(f0); r = await detectJumpPose(f0, p); }
  return r;
}
async function detectJumpPose(f0, p) {   // los pies del esqueleto frame a frame: en el aire están claramente por encima del suelo
  const fp = fps(), fEnd = Math.min(f0 + 10 * fp, Math.floor(duration() * fp) - 1), cs = Math.max(1, Math.round(fp / 15)), H = {};
  const alto = async f => { if (!(f in H)) { const P = await poseFrame(f); anaPose(P); const q = piesDe(P); H[f] = q ? p.y - q.y : null; } return H[f]; };
  const fs = []; for (let f = f0; f <= fEnd; f += cs) fs.push(f);
  if (fs.length < 8) return null;
  for (let i = 0; i < fs.length; i++) { await alto(fs[i]); anaPct(i / fs.length * 100); if (i % 5 === 0) $('#angOut').textContent = `Siguiendo los pies… ${Math.round(i / fs.length * 100)} %`; }
  const arriba = 0.08 * p.pierna, suelo = 0.03 * p.pierna;
  let best = null, start = -1;   // la racha más larga con los pies arriba (un frame sin persona no la corta)
  fs.concat(-1).forEach((f, i) => {
    const h = f < 0 ? 0 : H[f], up = h == null ? start >= 0 : h > arriba;
    if (up && start < 0) start = i;
    if (!up && start >= 0) { if (!best || i - start > best[1] - best[0]) best = [start, i]; start = -1; }
  });
  if (!best) return null;
  let takeoff = fs[best[0]], landing = fs[best[1] - 1];   // afinar frame a frame: último frame en el suelo antes y primero después
  while (takeoff > f0) { takeoff--; const h = await alto(takeoff); if (h != null && h <= suelo) break; }
  while (landing < fEnd) { landing++; const h = await alto(landing); if (h != null && h <= suelo) break; }
  return (landing - takeoff - 1) / fp < 0.2 ? null : { takeoff, landing };
}
async function detAutoRun() {
  v.pause(); const f0 = frame(); let r = null;
  det.busy = true; $('#detBtn').disabled = true; $('#detTocar').classList.add('hide');
  try { r = await detAuto(); } catch { r = null; }
  det.busy = false; $('#detBtn').disabled = false; $('#detTocar').classList.remove('hide');
  if (r) return detShow(r, true);
  await seekTo(f0); sonido('error');
  detStart('jump', true);   // como antes: el toque en los pies
  $('#angOut').textContent = 'No encontré los pies solo. Avanza hasta un frame en que el atleta esté de pie antes del salto y toca justo donde sus pies tocan el suelo.';
}
async function detTap(e) {
  const r = v.getBoundingClientRect(), k = Math.min(r.width / v.videoWidth, r.height / v.videoHeight);   // el video puede tener bandas negras
  const px = (e.clientX - r.left - (r.width - v.videoWidth * k) / 2) / (v.videoWidth * k), py = (e.clientY - r.top - (r.height - v.videoHeight * k) / 2) / (v.videoHeight * k);
  if (!(px >= 0 && px <= 1 && py >= 0 && py <= 1)) return $('#angOut').textContent = 'Toca dentro del video.';
  if (det.mode === 'bar' && det.pts.push([px, py]) < 2) return $('#angOut').textContent = 'Ahora toca el borde de arriba del mismo disco: con su diámetro la app mide el recorrido real de cada repetición.';
  if (det.mode === 'line' && det.pts.push(px) < det.need) return $('#angOut').textContent = sTest() === 'sprint' ? `Ahora toca la línea del cono de ${sprintDists()[det.pts.length]} m.` : 'Ahora toca la línea del cono 2 (10 m).';
  det.wait = false; angC.classList.add('hide');
  det.busy = true; $('#detBtn').disabled = true;
  try { det.mode === 'bar' ? barShow(await trackBar(...det.pts[0], det.pts[1])) : det.mode === 'line' ? (sTest() === 'sprint' ? sprintLineShow : lineShow)(await detectLines(det.pts)) : detShow(await detectJump(px, py)); }
  catch (err) { $('#angOut').textContent = 'No se pudo analizar el video: ' + err.message; }
  det.busy = false; $('#detBtn').disabled = false;
}
// Salto: compara una franja a la altura de los pies con el primer frame (de pie antes) y con el último (de pie después).
// En el aire difiere de los dos; así un aterrizaje unos centímetros más adelante ya no alarga el vuelo hasta el final del vídeo.
async function detectJump(px, py) {
  const W = 320, H = Math.max(2, Math.round(W * v.videoHeight / v.videoWidth)), c = document.createElement('canvas');
  c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  const x0 = Math.max(0, Math.round((px - 0.12) * W)), x1 = Math.min(W, Math.round((px + 0.12) * W));
  const y0 = Math.max(0, Math.round((py - 0.02) * H)), y1 = Math.min(H, Math.round((py + 0.02) * H) + 1);
  const fp = fps(), f0 = frame(), fEnd = Math.min(f0 + 10 * fp, Math.floor(duration() * fp) - 1), cs = Math.max(1, Math.round(fp / 60));
  const grab = async f => {
    await new Promise(res => { const t = setTimeout(res, 1500); v.addEventListener('seeked', () => { clearTimeout(t); res(); }, { once: true }); v.currentTime = (f + 0.5) / fp; });
    g.drawImage(v, 0, 0, W, H); const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data, out = new Float32Array(d.length / 4);
    for (let i = 0; i < out.length; i++) out[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    return out;
  };
  if (fEnd - f0 < 10 * cs) return null;
  const md = (a, r) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - r[i]); return s / a.length; };
  const ref = await grab(f0), fin = await grab(fEnd), A = {}, B = {};
  const diff = async f => { if (A[f] == null) { const a = await grab(f); A[f] = md(a, ref); B[f] = md(a, fin); anaPies([x0 / W, y0 / H, x1 / W, y1 / H], a, ref, x1 - x0); } return Math.min(A[f], B[f]); };
  const fs = []; for (let f = f0 + cs; f <= fEnd; f += cs) fs.push(f);
  for (let i = 0; i < fs.length; i++) { await diff(fs[i]); anaPct(i / fs.length * 100); if (i % 10 === 0) $('#angOut').textContent = `Analizando… ${Math.round(i / fs.length * 100)} %`; }
  const vals = fs.map(f => Math.min(A[f], B[f])), sorted = [...vals].sort((a, b) => a - b), base = sorted[Math.floor(sorted.length * 0.2)] ?? 0, max = sorted.at(-1) ?? 0;
  if (fs.length < 10 || max - base < 5) return null;
  const thr = base + 0.5 * (max - base);
  let best = null, start = -1;   // la racha más larga de muestras «en el aire»
  vals.concat(0).forEach((x, i) => {
    if (x > thr && start < 0) start = i;
    if (x <= thr && start >= 0) { if (!best || i - start > best[1] - best[0]) best = [start, i]; start = -1; }
  });
  if (!best) return null;
  // Afinar: el despegue es el mayor salto de la diferencia en la primera mitad, el aterrizaje la mayor caída en la segunda.
  const P = [f0, ...fs], m = Math.floor((best[0] + best[1] - 1) / 2) + 1;
  const step = async (p, q, sgn) => { await diff(p); await diff(q); return Math.max(sgn * (A[q] - A[p]), sgn * (B[q] - B[p])); };
  const edge = async (j0, j1, sgn) => {
    let bj = j0, bv = -Infinity;
    for (let j = j0; j <= j1; j++) { const s = await step(P[j - 1], P[j], sgn); if (s > bv) { bv = s; bj = j; } }
    let bf = P[bj]; bv = -Infinity;
    for (let f = P[bj - 1] + 1; f <= P[bj]; f++) { const s = await step(f - 1, f, sgn); if (s > bv) { bv = s; bf = f; } }   // frame a frame
    return bf;
  };
  const takeoff = await edge(Math.max(1, best[0] - 2), m, 1) - 1, landing = await edge(m + 1, Math.min(P.length - 1, best[1] + 3), -1);
  return (landing - takeoff - 1) / fp < 0.2 ? null : { takeoff, landing };
}
function detShow(r, auto) {
  sonido(r ? 'listo' : 'error');
  if (!r) $('#liveJump').textContent = '';
  if (!r) return $('#angOut').textContent = 'No se detectó el salto. Revisa que la cámara esté fija y que tocaste los pies, o marca a mano.';
  Object.assign(marks, r);
  $$('[data-mark=takeoff], [data-mark=landing]').forEach(b => { b.classList.add('set'); b.textContent = b.textContent.replace(/ · f\d+$/, '') + ' · f' + marks[b.dataset.mark]; });
  v.currentTime = frameT(r.takeoff); refresh();
  $('#liveJump').textContent = '';
  $('#angOut').textContent = auto ? `Encontrado con el esqueleto: despegue f${r.takeoff}, aterrizaje f${r.landing}. Revísalos frame a frame antes de guardar; si no cuadran, usa «Tocar los pies».`
    : `Detectado: despegue f${r.takeoff}, aterrizaje f${r.landing}. Revísalos frame a frame antes de guardar.`;
  rodRevisa();
}

// ---------- rodillas al caer: con el vídeo de frente, el esqueleto mira si las rodillas se van hacia dentro al aterrizar ----------
// Las mismas medidas que el aterrizaje en vivo, en el punto más bajo de la cadera en los 0,35 s después de tocar el suelo:
// KASR (Mizner 2012, separación de rodillas / de tobillos) y ángulo frontal de cada rodilla (FPPA, + = por dentro).
// Se avisa si KASR < 0,8 o una rodilla pasa de 10° hacia dentro. De lado no se puede ver: se pide grabar de frente.
// ponytail: 2D con una cámara; orienta la técnica, no es un diagnóstico.
const ROD = { f: null, r: null, busy: false };
async function rodRevisa() {
  const ld = marks.landing;
  if (ld == null || ROD.busy || !v.videoWidth || !current || current.bad || isVB() || ['BOSCO', 'HOP'].includes($('#type').value)) return;
  ROD.busy = true; ROD.f = ld; ROD.r = { st: 'busy' }; rodShow(); $('#detBtn').disabled = true;
  const fp = fps(), cs = Math.max(1, Math.round(fp / 30)), fEnd = Math.min(ld + Math.round(0.35 * fp), Math.floor(duration() * fp) - 1), t0 = v.currentTime, S = [];
  let r = null;
  try {
    for (let f = ld; f <= fEnd; f += cs) {
      const P = await poseFrame(f); anaPose(P); anaPct((f - ld) / Math.max(1, fEnd - ld) * 100);
      if (P && [11, 12, 23, 24, 25, 26, 27, 28].every(i => P[i][2] > 0.5)) S.push(P);
    }
    r = rodMide(S);
  } catch { r = null; }
  anaPct(null); v.currentTime = t0;
  ROD.busy = false; $('#detBtn').disabled = false;
  ROD.r = marks.landing === ld ? r || { st: 'nada' } : null; rodShow();
}
function rodMide(S) {
  if (S.length < 2) return null;
  const hy = P => (P[23][1] + P[24][1]) / 2, i = S.reduce((b, P, j) => hy(P) > hy(S[b]) ? j : b, 0), W = S.slice(Math.max(0, i - 1), i + 2);
  const med = f => { const a = W.map(f).sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
  const d = (P, a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  const pierna = med(P => (d(P, 23, 27) + d(P, 24, 28)) / 2), hombros = med(P => Math.abs(P[11][0] - P[12][0]));
  if (!(pierna > 0)) return null;
  if (hombros / pierna < 0.3) return { st: 'lado' };   // de frente los hombros miden la mitad de la pierna o más; de lado, casi nada
  const kasr = med(P => Math.abs(P[25][0] - P[26][0]) / (Math.abs(P[27][0] - P[28][0]) || 1));
  const mid = P => (P[23][0] + P[24][0]) / 2, L = med(P => fppa(P, 23, 25, 27, mid(P))), R = med(P => fppa(P, 24, 26, 28, mid(P)));
  if (!(kasr > 0 && kasr < 3)) return null;
  const peor = Math.max(L, R);
  return { st: kasr < 0.6 || peor > 15 ? 'mucho' : kasr < 0.8 || peor > 10 ? 'algo' : 'bien', kasr, L, R };
}
function rodShow() {
  const el = $('#rodCard'); if (!el) return;
  const ok = current && !current.bad && marks.landing != null && !isVB() && !['BOSCO', 'HOP'].includes($('#type').value) && v.videoWidth;
  const r = ok && ROD.f === marks.landing ? ROD.r : null;
  el.className = 'rod' + (!ok ? ' hide' : r?.st === 'mucho' || r?.st === 'algo' ? ' mal' : r?.st === 'bien' ? ' bien' : '');
  if (!ok) return void (el.innerHTML = '');
  const num = r?.kasr != null ? `<small>Rodillas / tobillos ${fx(r.kasr, 2)} · ángulo hacia dentro: izq. ${fx(Math.max(0, r.L), 0)}°, der. ${fx(Math.max(0, r.R), 0)}°</small>` : '';
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  el.innerHTML = !r ? `<button id="rodBtn">${ic('atleta')}Revisar las rodillas al caer</button>`
    : r.st === 'busy' ? `<p>${ic('atleta')}Revisando las rodillas al caer…</p>`
    : r.st === 'lado' ? `<p>${ic('atleta')}<span><b>Rodillas al caer</b>De lado no se ve si las rodillas se van hacia dentro. Graba un intento de frente para revisarlas.</span></p>`
    : r.st === 'nada' ? `<p>${ic('atleta')}<span><b>Rodillas al caer</b>No vi bien las piernas al caer. Graba de frente, con todo el cuerpo a la vista.</span></p><button id="rodBtn">Probar otra vez</button>`
    : r.st === 'bien' ? `<p>${ic('ok')}<span><b>Rodillas en línea al caer</b>Caen encima de la punta de los pies.${num}</span></p>`
    : `<p>${ic('alerta')}<span><b>Las rodillas se van hacia dentro al caer</b>${r.st === 'mucho' ? 'Se juntan bastante. ' : 'Se juntan un poco. '}Es una señal de riesgo de lesión de rodilla: al caer, las rodillas deben quedar encima de la punta de los pies.${num}</span></p><button id="rodLes">Cómo corregirlo ›</button>`;
  $('#rodBtn')?.addEventListener('click', rodRevisa);
  $('#rodLes')?.addEventListener('click', () => { setMode('lesion'); if (typeof lesGo === 'function') lesGo(3); /* 3 = Prevenir */ scrollTo({ top: 0 }); });
}

// Barra: sigue un recuadro alrededor del disco (búsqueda por diferencia mínima) y separa cada subida por sus puntos de giro.
// ponytail: plantilla fija del primer frame; si el disco se tapa o la cámara se mueve, se pierde. Hasta 20 s de video.
const seekTo = f => new Promise(res => { const t = setTimeout(res, 1500); v.addEventListener('seeked', () => { clearTimeout(t); res(); }, { once: true }); v.currentTime = frameT(f); });
async function trackBar(px, py, edge) {
  const W = 240, H = Math.max(2, Math.round(W * v.videoHeight / v.videoWidth)), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }), fp = fps(), f0 = frame(), cs = Math.max(1, Math.round(fp / 30));
  const fEnd = Math.min(f0 + 20 * fp, Math.floor(duration() * fp) - 1);
  const gray = async f => { await seekTo(f); g.drawImage(v, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, o = new Float32Array(W * H);
    for (let i = 0; i < o.length; i++) o[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; return o; };
  const r = Math.max(4, Math.round(W * 0.03)), cl = (x, a, b) => Math.max(a, Math.min(b, x)), first = await gray(f0);
  let cx = cl(Math.round(px * (W - 1)), r, W - 1 - r), cy = cl(Math.round(py * (H - 1)), r, H - 1 - r);
  const tpl = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) tpl.push(first[(cy + y) * W + cx + x]);
  const match = (img, x0, y0, sx, sy) => { let best = Infinity, b = [x0, y0];
    for (let yy = Math.max(r, y0 - sy); yy <= Math.min(H - 1 - r, y0 + sy); yy++) for (let xx = Math.max(r, x0 - sx); xx <= Math.min(W - 1 - r, x0 + sx); xx++) {
      let s = 0, k = 0; for (let y = -r; y <= r && s < best; y++) { const row = (yy + y) * W + xx; for (let x = -r; x <= r; x++) s += Math.abs(img[row + x] - tpl[k++]); }
      if (s < best) { best = s; b = [xx, yy]; } }
    return b; };
  const sx = Math.round(W * 0.04), sy = Math.round(H * 0.12), Y = { [f0]: cy }, XS = { [f0]: cx }, fs = [f0];
  for (let f = f0 + cs, n = 0; f <= fEnd; f += cs, n++) {
    [cx, cy] = match(await gray(f), cx, cy, sx, sy); Y[f] = cy; XS[f] = cx; fs.push(f);
    anaPct((f - f0) / (fEnd - f0) * 100); if (n % 10 === 0) $('#angOut').textContent = `Siguiendo la barra… ${Math.round((f - f0) / (fEnd - f0) * 100)} %`;
  }
  const hs = fs.map(f => -Y[f]), R = Math.max(...hs) - Math.min(...hs);
  if (fs.length < 10 || R < 4) return null;
  const th = 0.15 * R, piv = []; let mode = 0, ei = 0, lo = 0, hi = 0;   // zigzag: puntos de giro alternos
  for (let i = 1; i < hs.length; i++) {
    if (mode === 0) { if (hs[i] <= hs[lo]) lo = i; if (hs[i] > hs[hi]) hi = i;
      if (hs[i] - hs[lo] >= th) { piv.push([lo, 'b']); mode = 1; ei = i; } else if (hs[hi] - hs[i] >= th) { piv.push([hi, 't']); mode = -1; ei = i; } }
    else if (mode === 1) { if (hs[i] > hs[ei]) ei = i; else if (hs[ei] - hs[i] >= th) { piv.push([ei, 't']); mode = -1; ei = i; } }
    else { if (hs[i] <= hs[ei]) ei = i; else if (hs[i] - hs[ei] >= th) { piv.push([ei, 'b']); mode = 1; ei = i; } }
  }
  if (mode === 1) piv.push([ei, 't']);
  const reps = [];
  for (let k = 0; k + 1 < piv.length; k++) if (piv[k][1] === 'b' && piv[k + 1][1] === 't' && hs[piv[k + 1][0]] - hs[piv[k][0]] >= 0.5 * R) reps.push([piv[k][0], piv[k + 1][0]]);
  const refine = async (i, top) => {   // afinar el punto de giro frame a frame
    let bf = fs[i], bh = hs[i], px0 = cx;
    for (let f = Math.max(f0, fs[i] - cs + 1); f < Math.min(fEnd, fs[i] + cs); f++) { if (f === fs[i]) continue;
      const [, y] = match(await gray(f), px0, Y[fs[i]], sx, Math.round(sy / 2)); if (top ? -y > bh : -y <= bh) { bh = -y; bf = f; } }
    return bf; };
  const out = [];
  for (const [b, t] of reps) { out.push(await refine(b, false), await refine(t, true)); $('#angOut').textContent = `Afinando repeticiones… ${out.length / 2} de ${reps.length}`; }
  if (!out.length) return null;
  // Recorrido de cada subida: el disco se vuelve a buscar a más resolución en el frame de abajo y el de arriba,
  // con precisión de fracción de píxel (parábola sobre el coste), y se pasa a cm con el radio del disco tocado.
  const W2 = Math.min(v.videoWidth, 960), H2 = Math.round(W2 * v.videoHeight / v.videoWidth), k2 = W2 / W, c2 = document.createElement('canvas'); c2.width = W2; c2.height = H2;
  const g2 = c2.getContext('2d', { willReadFrequently: true }), r2 = Math.round(r * k2);
  const gray2 = async f => { await seekTo(f); g2.drawImage(v, 0, 0, W2, H2); const d = g2.getImageData(0, 0, W2, H2).data, o = new Float32Array(W2 * H2);
    for (let i = 0; i < o.length; i++) o[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; return o; };
  const im0 = await gray2(f0), x0 = Math.round(px * (W2 - 1)), y0 = Math.round(py * (H2 - 1)), tpl2 = [];
  for (let y = -r2; y <= r2; y++) for (let x = -r2; x <= r2; x++) tpl2.push(im0[cl(y0 + y, 0, H2 - 1) * W2 + cl(x0 + x, 0, W2 - 1)]);
  const cost = (img, xx, yy) => { let s = 0, k = 0; for (let y = -r2; y <= r2; y++) { const row = cl(yy + y, 0, H2 - 1) * W2; for (let x = -r2; x <= r2; x++) s += Math.abs(img[row + cl(xx + x, 0, W2 - 1)] - tpl2[k++]); } return s; };
  const yAt = async (f, near) => {   // near = posición aproximada (rejilla baja) → y fina en píxeles de W2
    const img = await gray2(f), sp = Math.ceil(3 * k2); let b = [Infinity, 0, 0];
    for (let yy = Math.round(near[1] * k2) - sp; yy <= Math.round(near[1] * k2) + sp; yy++) for (let xx = Math.round(near[0] * k2) - sp; xx <= Math.round(near[0] * k2) + sp; xx++) {
      const c = cost(img, xx, yy); if (c < b[0]) b = [c, xx, yy]; }
    const [, bx, by] = b, a = cost(img, bx, by - 1), m = b[0], z = cost(img, bx, by + 1), den = a - 2 * m + z;
    return by + (den > 0 ? 0.5 * (a - z) / den : 0);
  };
  const near = f => { let best = fs[0]; for (const x of fs) if (Math.abs(x - f) < Math.abs(best - f)) best = x; return [XS[best], Y[best]]; };
  const rPx = edge ? Math.hypot((edge[0] - px) * W2, (edge[1] - py) * H2) : 0, plate = +$('#vbtPlate').value || 45;
  const roms = [];
  if (rPx > 3) for (let i = 0; i + 1 < out.length; i += 2) {
    const yb = await yAt(out[i], near(out[i])), yt = await yAt(out[i + 1], near(out[i + 1]));
    roms.push((yb - yt) * (plate / 2) / rPx); $('#angOut').textContent = `Midiendo recorridos… ${roms.length} de ${out.length / 2}`;
  }
  return { fr: out, roms };
}
const sRom = [];   // recorrido medido en el video de cada repetición (cm); se descarta si se cambian las marcas a mano
function barShow(res) {
  if (!res) return $('#angOut').textContent = 'No se detectaron repeticiones. Toca el centro del disco, con la cámara fija y el disco siempre visible, o marca a mano.';
  const { fr, roms } = res;
  if (sTest() === 'vbt') {   // una repetición: la subida con más recorrido (la serie completa si hay varias)
    let k = 0; roms.forEach((x, i) => { if (x > roms[k]) k = i; });
    sMarks[0] = fr[2 * k]; sMarks.end = fr[2 * k + 1]; sRom.length = 0; if (roms.length) sRom.push(roms[k]); markLabels();
    v.currentTime = frameT(sMarks[0]); refresh();
    return $('#angOut').textContent = `Subida detectada (f${sMarks[0]} → f${sMarks.end})` + (roms.length ? ` con un recorrido de ${roms[k].toFixed(1)} cm.` : '.') + ' Revísala frame a frame antes de guardar.';
  }
  sMulti.length = 0; sMulti.push(...fr); buildSprintMarksKeep(); sRom.length = 0; sRom.push(...roms); v.currentTime = frameT(fr[0]); refresh();
  $('#angOut').textContent = `Detectadas ${fr.length / 2} repeticiones` + (roms.length ? ` con su recorrido medido (${roms.map(x => x.toFixed(0)).join(', ')} cm).` : '.') + ' Revisa cada marca antes de guardar.';
}

// ---------- marcas (salto y sprint comparten mecánica) ----------
const marks = {};
let sMarks = {};   // se recrea junto con sus botones en buildSprintMarks
function bindMark(b, store) {
  b.onclick = () => {
    if (!v.src) return alert('Primero carga un video');
    store[b.dataset.mark] = frame(); b.classList.add('set');
    sonido({ takeoff: 'marcaDespegue', landing: 'marcaAterrizaje' }[b.dataset.mark] || 'marca');
    b.textContent = b.textContent.replace(/ · f[\d.]+$/, '') + ' · f' + store[b.dataset.mark];
    if (store === marks) stripShot(b.dataset.mark);   // cuadro del vídeo para la tira del resultado
    navigator.vibrate?.(25);
    refresh();
  };
}
$$('[data-mark]').forEach(b => bindMark(b, marks));
// al reproducir un salto ya marcado suena el despegue y el aterrizaje en su cuadro
v.addEventListener('play', () => {
  let antes = frame();
  const mira = () => {
    if (v.paused || v.ended) return;
    const f = frame();
    if (mode === 'jump' && f > antes && f - antes < 30) {   // solo hacia delante y sin saltos grandes (mover la barra no suena)
      if (marks.takeoff != null && antes < marks.takeoff && f >= marks.takeoff) sonido('despegue');
      if (marks.landing != null && antes < marks.landing && f >= marks.landing) sonido('aterrizaje');
    }
    antes = f;
    v.requestVideoFrameCallback ? v.requestVideoFrameCallback(mira) : requestAnimationFrame(mira);
  };
  mira();
});
// tests cronometrados por video (salida → llegada); el sprint lanzado da velocidad sobre 10 m
const TESTS = {
  flying: { name: 'Sprint lanzado 10 m', a: 'Cono 1 (0 m)', b: 'Cono 2 (10 m)', d: 10,
    help: 'Carrera de impulso de 20–30 m. Graba de lado los dos conos separados 10 m. Marca cuando la cadera cruza cada cono.' },
  '505': { name: '5-0-5', a: 'Cruza la línea', b: 'Vuelve a cruzar', d: 10,
    help: 'Sale 10 m antes de la línea de cronometraje, corre 5 m más, gira 180° en la línea de giro y vuelve. Marca cuando la cadera cruza la línea al ir y al volver.' },
  pro: { name: '5-10-5 (pro-agility)', a: 'Salida', b: 'Llegada', d: 20,
    help: 'Tres conos en línea, a 5 m uno del otro. Sale desde el cono central, corre 5 m hacia un lado y toca la línea con la mano, corre 10 m hasta el otro lado y toca, y vuelve 5 m al centro. Graba con los tres conos a la vista. Marca el primer movimiento y cuando la cadera cruza la línea central al volver.' },
  T: { name: 'Test T', a: 'Salida', b: 'Llegada', d: 40,
    help: 'Corre 10 m al frente, 5 m lateral a la izquierda, 10 m lateral a la derecha, 5 m a la izquierda y 10 m de espaldas. Marca el primer movimiento y la llegada.' },
  vbt: { name: 'Velocidad de barra', a: 'Inicio subida', b: 'Final subida',
    help: 'Graba de lado, con la barra entera a la vista. Marca el frame en que la barra empieza a subir y el frame en que termina de subir. Escribe la carga y el recorrido de la barra.' },
  vbtset: { name: 'Pérdida de velocidad', multi: true,
    help: 'Graba de lado la serie completa. En cada repetición marca el inicio y el final de la subida de la barra. Escribe la carga y el recorrido. Pérdida = (mejor rep − última) ÷ mejor rep.' },
  gct: { name: 'Tiempo de contacto', multi: true,
    help: 'Graba de lado en cámara lenta (120 fps o más). En cada paso marca el apoyo (primer frame con el pie en el suelo) y el despegue (último frame con el pie en el suelo). El instante real cae entre dos frames: el contacto suma 1 frame y el vuelo resta 1.' },
  stride: { name: 'Zancada', multi: true,
    help: 'Graba de lado la zona de máxima velocidad. Marca cada apoyo (cuando el pie toca el suelo) y escribe la distancia entre el primer y el último apoyo (usa conos o líneas medidas).' },
  illinois: { name: 'Illinois', a: 'Salida', b: 'Llegada', d: 60,
    help: 'Circuito de 10 × 5 m con 4 conos centrales en zigzag; sale tumbado boca abajo. Marca el primer movimiento y cuando cruza la llegada.' },
};
const sTest = () => $('#sTest').value;
const EXTRA_TESTS = { tec: 'Nota técnica', broad: 'Salto horizontal', triple: 'Triple salto', ybal: 'Y-Balance', grip: 'Prensión manual', nav: 'Course Navette', ift: '30-15 IFT', hrv: 'VFC (rMSSD)', less: 'LESS (aterrizaje)', tuck: 'Tuck jump', chrono: 'Cronómetro', ostrc: 'Molestias semanales (OSTRC)', psico: 'Perfil mental', postura: 'Postura con fotos', parq: 'Salud antes de entrenar', warm: 'Calentamiento preventivo', vstat: 'Estadísticas de voleibol', mat: 'Maduración', mjump: 'Saltos en un partido', sway: 'Equilibrio a una pierna', mbt: 'Lanzamiento de balón medicinal', disc: 'Lanzamiento de disco', cop: 'Copenhagen (aductores)', slb: 'Puente a una pierna', bronco: 'Test Bronco' };
const HOPS = { single: { name: 'Salto simple a una pierna', unit: 'cm' }, cmj1: { name: 'CMJ a una pierna', unit: 'cm' }, cross: { name: 'Triple salto cruzado', unit: 'cm' }, timed: { name: 'Salto 6 m cronometrado', unit: 's', time: true } };
const MOB = { lunge: { name: 'Rodilla a la pared', unit: 'cm' }, lungeA: { name: 'Inclinación de la tibia', unit: '°' }, slr: { name: 'Elevación de pierna recta', unit: '°' } };
// nota técnica (1–5) de un aspecto del deporte, guardada como «deporte:aspecto»
const tecNom = ex => { const [sp, k] = String(ex ?? '').split(':'); return ((typeof clAspDe === 'function' && clAspDe(sp, k)?.n) || k || 'técnica').toLowerCase(); };
const testName = x => x.test === 'tec' ? `Técnica: ${esc(tecNom(x.ex))}` : x.test === 'vbt' ? `VBT ${esc(x.ex ?? '')}` : x.test === 'vbtset' ? `Serie ${esc(x.ex ?? '')}` : x.test === 'mob' ? MOB[x.ex]?.name ?? 'Movilidad' : x.test === 'hop' ? HOPS[x.ex]?.name ?? 'Salto a una pierna' : TESTS[x.test]?.name ?? EXTRA_TESTS[x.test] ?? x.test;
function testCells(x) {
  if (x.test === 'tec') return `<td><b>${x.v} de 5</b></td><td></td>`;
  if (x.test === 'vbt') return `<td><b>${fx(x.v, 2, 'm/s')}</b></td><td>${fx(x.kg, 1, 'kg')}</td>`;
  if (x.test === 'vbtset') return `<td><b>−${fx(x.loss, 1, '%')}</b></td><td>${fx(x.kg, 1, 'kg')} · ${x.n} reps</td>`;
  if (x.test === 'stride') return `<td><b>${fx(x.freq, 2, 'p/s')}</b></td><td>${fx(x.len, 2, 'm')}</td>`;
  if (x.test === 'broad') return `<td><b>${fx(x.dist, 0, 'cm')}</b></td><td></td>`;
  if (x.test === 'grip') return `<td><b>I ${fx(x.left, 1)} · D ${fx(x.right, 1)} kg</b></td><td>media ${fx((x.left + x.right) / 2, 1, 'kg')}</td>`;
  if (x.test === 'nav') return `<td><b>etapa ${fx(x.n, 1)}</b></td><td>${fx(x.v, 1, 'km/h')}</td>`;
  if (x.test === 'ift') return `<td><b>VIFT ${fx(x.v, 1, 'km/h')}</b></td><td></td>`;
  if (x.test === 'hrv') return `<td><b>${fx(x.v, 0, 'ms')}</b></td><td>ln ${fx(Math.log(x.v), 2)}</td>`;
  if (x.test === 'gct') return `<td><b>${fx(x.ct * 1000, 0, 'ms')}</b> contacto</td><td>vuelo ${fx(x.ft * 1000, 0, 'ms')}</td>`;
  if (x.test === 'ybal') return `<td><b>I ${fx(x.left, 0)} · D ${fx(x.right, 0)} %</b></td><td>dif. ant. ${fx(x.d, 1, 'cm')}</td>`;
  if (x.test === 'mob') return `<td><b>I ${fx(x.left, 1)} · D ${fx(x.right, 1)} ${MOB[x.ex]?.unit ?? ''}</b></td><td></td>`;
  if (x.test === 'less' || x.test === 'tuck') return `<td><b>${x.n} ${x.test === 'less' ? 'errores' : 'fallos'}</b></td><td>${x.n >= (x.test === 'less' ? 5 : 6) ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>revisar técnica' : ''}</td>`;
  if (x.test === 'hop') return `<td><b>I ${fx(x.left, HOPS[x.ex]?.time ? 2 : 0)} · D ${fx(x.right, HOPS[x.ex]?.time ? 2 : 0)} ${HOPS[x.ex]?.unit ?? ''}</b></td><td></td>`;
  if (x.test === 'chrono') return `<td><b>${fx(x.t, 2, 's')}</b></td><td>${x.n} ${x.n > 1 ? 'vueltas' : 'vuelta'}${x.d ? ' · ' + fx(x.d / x.t, 2, 'm/s') : ''}</td>`;
  if (x.test === 'sway') return `<td><b>I ${fx(x.left, 1)} · D ${fx(x.right, 1)} cm</b></td><td>${x.n} apoyos</td>`;
  if (x.test === 'warm') return '<td><b>hecho</b></td><td></td>';
  if (x.test === 'vstat') return `<td><b>${esc(x.name || 'Partido')}</b></td><td>${Object.entries(x.c).map(([k, v]) => `${VS_SK[k]} ${vsTxt(v)}`).join(' · ')}</td>`;
  if (x.test === 'psico') return `<td><b>${typeof psiMedia === 'function' && x.s ? psiMedia(x.s) : '—'}/100</b></td><td>media de 8 habilidades</td>`;
  if (x.test === 'postura') { const n = typeof cuLee === 'function' && x.m ? cuLee(x.m).filter(i => i.lv).length : 0; return `<td><b>${n ? (n === 1 ? '1 punto para revisar' : n + ' puntos para revisar') : 'dentro de lo habitual'}</b></td><td>${x.b ? 'cintura ' + fx(x.b.cin, 0, 'cm') : ''}</td>`; }
  if (x.test === 'parq') return `<td><b>${x.ok ? 'apto' : x.med ? 'visto bueno médico' : 'consultar a un médico'}</b></td><td></td>`;
  if (x.test === 'ostrc') return `<td><b>${x.v}/100</b></td><td>${x.sub ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>problema importante' : x.v ? 'problema leve' : 'sin problemas'}${x.v && OS_TP[x.tp] ? ` · <span>${OS_TP[x.tp].toLowerCase()}</span>` : ''}</td>`;
  if (x.test === 'enf') return `<td><b><span>${ENF_T[x.ex] ?? 'Enfermedad'}</span></b></td><td>${x.fb ? '<span>con fiebre</span> · ' : ''}${x.fin ? `${enfDias(x)} <span>días</span>` : '<span>sigue enfermo</span>'}</td>`;
  if (x.test === 'mat') return `<td><b>${x.off > 0 ? '+' : ''}${fx(x.off, 1, 'años')}</b></td><td>${matBand(x.off)}</td>`;
  if (x.test === 'mjump') return `<td><b>${x.n} saltos</b></td><td>media ${fx(x.h, 1, 'cm')} · máx. ${fx(x.max, 1, 'cm')}</td>`;
  if (x.test === 'mbt') return `<td><b>${fx(x.v, 1, 'm/s')}</b></td><td>${fx(x.kg, 1, 'kg')}</td>`;
  if (x.test === 'triple') return `<td><b>I ${fx(x.left, 0)} · D ${fx(x.right, 0)} cm</b></td><td></td>`;
  if (x.test === 'disc') return `<td><b>Revés ${fx(x.left, 0)} · derecho ${fx(x.right, 0)} m</b></td><td>${x.pb != null || x.pf != null ? `precisión ${x.pb ?? '—'}/10 y ${x.pf ?? '—'}/10${x.d ? ' a ' + fx(x.d, 0, 'm') : ''}` : ''}</td>`;
  if (x.test === 'cop' || x.test === 'slb') { const p = asymPct(x.left, x.right);
    return `<td><b>I ${fx(x.left, 0)} · D ${fx(x.right, 0)} ${x.test === 'cop' ? 's' : 'rep.'}</b></td><td>${x.test === 'cop' ? `palanca ${x.n === 2 ? 'larga' : 'corta'} · ` : ''}asimetría ${fx(p, 0, '%')}${p > 15 ? ' <svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>' : ''}</td>`; }
  if (x.test === 'bronco') return `<td><b>${mmss(Math.round(x.t))}</b></td><td>${fx(4320 / x.t, 1, 'km/h')}</td>`;
  const cd = x.test === '505' ? codDef(x) : NaN;
  return `<td><b>${x.t.toFixed(2)} s</b></td><td>${x.test === 'flying' ? (36 / x.t).toFixed(1) + ' km/h' : ((TESTS[x.test]?.d ?? 0) / x.t).toFixed(2) + ' m/s'}${isFinite(cd) ? ` · déficit ${fx(cd, 2, 's')}` : ''}</td>`;
}
// asimetría entre lados: diferencia ÷ el lado más fuerte
const asymPct = (l, r) => Math.abs(l - r) / Math.max(l, r) * 100;
// déficit de cambio de dirección (Nimphius 2016): 5-0-5 menos el mejor 10 m en línea recta del atleta en los 30 días anteriores (hasta ese mismo día)
function codDef(x, S = db.sprints) {
  const end = new Date(dayKey(x.date) + 'T00:00').getTime() + 864e5, ini = end - 31 * 864e5;
  const t10 = S.filter(s => s.athlete === x.athlete && Date.parse(s.date) >= ini && Date.parse(s.date) < end).flatMap(s => s.splits.filter(p => p[0] === 10).map(p => p[1])).filter(t => t > 0);
  return t10.length ? x.t - Math.min(...t10) : NaN;
}
// muestra u oculta los campos que dependen del test o del tipo de salto (también al cambiar de pestaña)
function syncTestUI() {
  const t = sTest(), sp = mode === 'sprint', jt = $('#type').value;
  $('#distsL').classList.toggle('hide', !sp || !!TESTS[t]); $('#parL').classList.toggle('hide', !sp || !!TESTS[t] && t !== 'flying' && t !== '505'); $('#airL').classList.toggle('hide', !sp || !!TESTS[t]);
  $('#parCL').classList.toggle('hide', !!TESTS[t]); $('#parXL').classList.toggle('hide', t !== '505');
  $$('.tx-vbt').forEach(el => el.classList.toggle('hide', !sp || (t !== 'vbt' && t !== 'vbtset')));
  $$('.tx-stride').forEach(el => el.classList.toggle('hide', !sp || t !== 'stride'));
  $('#load').closest('label').classList.toggle('hide', mode !== 'jump' || jt === 'BOSCO' || jt === 'HOP');
  $('#detBtn').classList.toggle('hide', jt !== 'CMJ' && jt !== 'SJ');
  const vb = mode === 'jump' && (jt === 'ATQ' || jt === 'BLQ');
  $('#vbBtn').classList.toggle('hide', !vb); $('#liveRow').classList.toggle('hide', mode !== 'jump' && mode !== 'sprint'); $$('.tx-vb').forEach(el => el.classList.toggle('hide', !vb)); $('#load').closest('label').classList.toggle('hide', mode !== 'jump' || jt === 'BOSCO' || jt === 'HOP' || vb);
}
{ const P = JSON.parse(localStorage.getItem('saltolab_par') || '{}');   // la geometría de la pista se recuerda en este teléfono
  ['parE', 'parD', 'parC', 'parX', 'airAlt', 'airT'].forEach(k => { if (P[k] != null) $('#' + k).value = P[k];
    $('#' + k).addEventListener('input', () => { P[k] = $('#' + k).value; localStorage.setItem('saltolab_par', JSON.stringify(P)); if (mode === 'sprint') calcSprint(); }); }); }
['#vbtKg', '#vbtRom', '#vbtPlate', '#strD', '#vbtEx'].forEach(id => $(id).addEventListener('input', () => { if (mode === 'sprint') calcSprint(); }));
$('#sTest').onchange = () => {
  const t = TESTS[sTest()];
  $('#sfvBox').classList.toggle('hide', !!t); syncTestUI();
  $('#sHistBox').classList.toggle('hide', !!t); $('#tHistBox').classList.toggle('hide', !t);
  $('#saveSprint').textContent = t ? 'Guardar test' : 'Guardar sprint';
  $('#sHelp').textContent = t ? t.help : 'Graba de lado. Marca «Salida» en el primer movimiento y cada distancia cuando la cadera cruza el cono (o usa «Detectar cruces»). Usa 4–5 distancias.';
  buildSprintMarks();
};
const sMulti = [];
function buildSprintMarksKeep() {   // rehace los botones conservando las marcas detectadas
  const keep = [...sMulti], kr = [...sRom]; buildSprintMarks(); sMulti.push(...keep); sRom.push(...kr);
  $('#strMark').textContent = `${sMulti.length % 2 ? 'Fin' : 'Inicio'} rep ${(sMulti.length >> 1) + 1}`; refresh();
}
const sprintDists = () => $('#dists').value.split(/[,; ]+/).map(Number).filter(d => d > 0).sort((a, b) => a - b);
function buildSprintMarks() {
  sMarks = {}; sMulti.length = 0; sRom.length = 0;
  const tt = TESTS[sTest()];
  if (tt?.multi) {
    const lbl = () => sTest() === 'vbtset' ? `${sMulti.length % 2 ? 'Fin' : 'Inicio'} rep ${(sMulti.length >> 1) + 1}`
      : sTest() === 'gct' ? `${sMulti.length % 2 ? 'Despegue' : 'Apoyo'} ${(sMulti.length >> 1) + 1}` : `Apoyo ${sMulti.length + 1}`;
    $('#sprintMarks').innerHTML = `<button class="mark" id="strMark">${lbl()}</button><button id="strUndo">↶ Deshacer</button>${sTest() === 'vbtset' ? '<button id="barDet"><svg class="ic t" aria-hidden="true"><use href="#i-buscar"/></svg>Detectar repeticiones</button>' : ''}`;
    $('#barDet')?.addEventListener('click', () => detStart('bar'));
    $('#strMark').onclick = () => {
      if (!v.src) return alert('Primero carga un video');
      const f = frame(); if (sMulti.length && f <= sMulti.at(-1)) return alert('Avanza el video: cada marca debe ir después de la anterior.');
      sMulti.push(f); sRom.length = 0; $('#strMark').textContent = lbl(); refresh();
    };
    $('#strUndo').onclick = () => { sMulti.pop(); sRom.length = 0; $('#strMark').textContent = lbl(); refresh(); };
    return refresh();
  }
  if (tt) {
    $('#sprintMarks').innerHTML = `<button class="mark" data-mark="0">${tt.a}</button><button class="mark" data-mark="end">${tt.b}</button>${['flying', '505'].includes(sTest()) ? '<button id="lineDet"><svg class="ic t" aria-hidden="true"><use href="#i-buscar"/></svg>Detectar cruces</button>' : ''}${sTest() === 'vbt' ? '<button id="barDet"><svg class="ic t" aria-hidden="true"><use href="#i-buscar"/></svg>Detectar subida</button>' : ''}`;
    $$('#sprintMarks [data-mark]').forEach(b => { bindMark(b, sMarks); b.addEventListener('click', () => { if (sRom.length) { sRom.length = 0; refresh(); } }); });   // marca a mano: el recorrido medido ya no vale
    $('#barDet')?.addEventListener('click', () => detStart('bar'));
    $('#lineDet')?.addEventListener('click', () => detStart('line'));
    return refresh();
  }
  const ds = sprintDists();
  $('#sprintMarks').innerHTML = ['<button class="mark" data-mark="0">Salida</button>',
    ...ds.map(d => `<button class="mark" data-mark="${d}">${d} m</button>`), '<button id="lineDet"><svg class="ic t" aria-hidden="true"><use href="#i-buscar"/></svg>Detectar cruces</button>'].join('');
  $('#lineDet').addEventListener('click', () => sMarks[0] == null ? alert('Marca primero «Salida» en el primer movimiento y quédate en ese frame.') : detStart('line'));
  $$('#sprintMarks [data-mark]').forEach(b => bindMark(b, sMarks));
  refresh();
}
$('#dists').onchange = buildSprintMarks;
// voleibol (remate y bloqueo): esqueleto de cada frame, guardado para dibujarlo encima del video
const VB = { on: false, res: null, F: new Map() };
const SHOTS = {};   // cuadros del vídeo en despegue, aterrizaje y contacto, para la tira del resultado
const isVB = () => ['ATQ', 'BLQ'].includes($('#type').value);
function clearMarks() {
  bMarks.length = 0; bLabel(); VB.on = false; VB.res = null; VB.F = new Map(); $('#vbOut')?.classList.add('hide');
  for (const k in marks) delete marks[k];   // vaciar en el mismo objeto: los botones guardan una referencia a él
  for (const k in SHOTS) delete SHOTS[k];
  $$('[data-show~=jump] [data-mark]').forEach(b => { b.classList.remove('set'); b.textContent = b.textContent.replace(/ · f\d+$/, ''); });
  buildSprintMarks();
}
$$('.clear').forEach(b => b.onclick = clearMarks);
// ---------- grabar con la cámara, con guía paso a paso ----------
const sleep = ms => new Promise(r => setTimeout(r, ms));
const JUMP_SETUP = 'Pon el teléfono fijo (trípode o apoyado) de lado al atleta, no de frente, a 2–3 m y a la altura de los tobillos. No lo muevas al grabar.';
const JUMP_LAND = 'Cae en el mismo sitio con las piernas estiradas y en punta de pies: si caes con las rodillas dobladas el vuelo dura más y la altura sale inflada.';
const JUMP_FRAME = 'Encuadra: los pies del atleta sobre la línea verde y todo el cuerpo dentro del recuadro, con espacio arriba para el salto.';
const GUIDES = {
  CMJ: () => [JUMP_SETUP, JUMP_FRAME,
    'Posición inicial: de pie, quieto y con las manos en la cintura durante todo el salto.',
    'Pulsa ● Grabar. Tras la cuenta: baja rápido y salta lo más alto posible. Luego pulsa ■ Detener.', JUMP_LAND, 'Haz 3 saltos (con 30–60 s de pausa) y usa el promedio.'],
  SJ: () => [JUMP_SETUP, JUMP_FRAME,
    'Posición inicial: sentadilla con rodillas a ~90°, manos en la cintura. Quieto 2–3 segundos.',
    'Pulsa ● Grabar. Tras la cuenta: sin rebotar ni bajar más, salta lo más alto posible. Luego pulsa ■ Detener.', JUMP_LAND, 'Haz 3 saltos (con 30–60 s de pausa) y usa el promedio.'],
  DJ: () => [JUMP_SETUP,
    'Encuadra el cajón y la zona de caída: la base del cajón y el punto de caída sobre la línea verde.',
    'Sube al cajón (30–40 cm es lo habitual). Manos en la cintura.',
    'Pulsa ● Grabar. Tras la cuenta: déjate caer (no saltes del cajón) y al tocar el suelo rebota lo más rápido y alto posible. Luego pulsa ■ Detener.'],
  HOP: () => [JUMP_SETUP, JUMP_FRAME,
    'Posición inicial: de pie, manos en la cintura. Serán unos 10–15 saltitos seguidos.',
    'Pulsa ● Grabar. Tras la cuenta: saltitos rápidos casi sin doblar las rodillas, rebotando con los tobillos y tocando el suelo lo menos posible. Luego pulsa ■ Detener.'],
  ATQ: () => ['Pon el teléfono fijo de lado, a la altura de la cadera y a 6–8 m, perpendicular a la carrera: el atleta debe cruzar la pantalla de lado a lado, sin acercarse ni alejarse de la cámara.',
    'Encuadra la carrera completa (3–4 pasos), el salto y las manos por encima de la cabeza: que no se corte el brazo arriba. Mejor a 120 o 240 fps.',
    'Revisa que la estatura del atleta esté bien en su perfil: la app la usa para pasar de píxeles a centímetros.',
    'Pulsa ● Grabar. Tras la cuenta: carrera de ataque, salto y golpe (con o sin balón). Luego pulsa ■ Detener. La app busca el esqueleto, el despegue, el aterrizaje y el punto más alto de la mano.'],
  BLQ: () => ['Pon el teléfono fijo de lado, a la altura de la cadera y a 5–7 m del atleta. No lo muevas al grabar.',
    'Encuadra todo el cuerpo con espacio arriba para los brazos extendidos. Mejor a 120 o 240 fps.',
    'Revisa que la estatura del atleta esté bien en su perfil: la app la usa para pasar de píxeles a centímetros.',
    'Pulsa ● Grabar. Tras la cuenta: salto de bloqueo con los dos brazos arriba (desde quieto o con desplazamiento lateral). Luego pulsa ■ Detener.'],
  BOSCO: () => [JUMP_SETUP, JUMP_FRAME,
    'Posición inicial: de pie, manos en la cintura. Decide la duración: 15, 30 o 60 segundos.',
    'Pulsa ● Grabar. Tras la cuenta: salta seguido, lo más alto posible y con poco tiempo en el suelo, doblando las rodillas a ~90°. Al terminar el tiempo pulsa ■ Detener.'],
  sprint: () => [`Pon un cono en la salida y uno en cada distancia: ${$('#dists').value.replace(/,\s*/g, ', ')} m. Mejor 4–5 distancias: así el ajuste detecta una marca mal puesta.`,
    'Pon los conos justo en la línea por donde corre el atleta (o una cinta en el suelo que cruce su carril). Si quedan más cerca de la cámara, escribe cuánto en «Corrección de paralaje».',
    'Pon el teléfono fijo de lado, perpendicular a la pista y a la altura de la cadera, lo bastante lejos para ver la salida y todos los conos (unos 10–15 m).',
    'Encuadra: la pista cruza la pantalla de lado a lado, con los pies sobre la línea verde. No muevas el teléfono al grabar.',
    'Pulsa ● Grabar. Tras la cuenta: salida de pie y corre al máximo hasta pasar el último cono. Luego pulsa ■ Detener.'],
};
const testGuide = k => () => [TESTS[k].help.split('. ')[0] + '.',
  'Pon el teléfono fijo de lado, perpendicular al recorrido, donde se vean ' + (k === 'flying' || k === '505' ? 'las líneas que vas a marcar.' : 'la salida y la llegada.'),
  ...(k === '505' ? ['Pon el teléfono justo frente a la línea de cronometraje: así no hay paralaje aunque los conos queden fuera del carril.']
    : k === 'flying' ? ['Pon los conos justo en la línea por donde corre el atleta. Si quedan más cerca de la cámara, escribe cuánto en «Corrección de paralaje».'] : []),
  'Encuadra: los pies sobre la línea verde. No muevas el teléfono al grabar.',
  'Pulsa ● Grabar. Tras la cuenta: ¡a máxima velocidad! Al terminar pulsa ■ Detener.'];
Object.keys(TESTS).forEach(k => GUIDES[k] = testGuide(k));
GUIDES.vbt = () => ['Pon el teléfono fijo de lado, a la altura de la barra, a 2–3 m.', 'Encuadra: debe verse la barra en todo su recorrido. No muevas el teléfono.',
  'Escribe la carga total y mide el recorrido de la barra (cm) en una repetición.', 'Pulsa ● Grabar. Tras la cuenta: sube la barra lo más rápido posible (bajada controlada). Luego pulsa ■ Detener.'];
GUIDES.vbtset = () => [...GUIDES.vbt().slice(0, 3), 'Pulsa ● Grabar. Tras la cuenta: haz la serie completa, cada subida lo más rápido posible. Luego pulsa ■ Detener.'];
GUIDES.gct = () => ['Elige una zona de la carrera donde el atleta ya vaya rápido.', 'Pon el teléfono fijo de lado, cerca del suelo, en cámara lenta (120 fps o más).',
  'Encuadra: los pies sobre la línea verde, que se vean 2–4 pasos. No muevas el teléfono.', 'Pulsa ● Grabar. Tras la cuenta: el atleta corre por la zona. Luego pulsa ■ Detener.'];
GUIDES.stride = () => ['Marca con conos una zona de 10–20 m donde el atleta ya vaya a máxima velocidad.', 'Pon el teléfono fijo de lado, perpendicular, que se vea toda la zona.',
  'Encuadra: los pies sobre la línea verde. No muevas el teléfono al grabar.', 'Pulsa ● Grabar. Tras la cuenta: el atleta corre lanzado al máximo por la zona. Luego pulsa ■ Detener.'];
const camSteps = () => GUIDES[mode === 'sprint' ? sTest() : $('#type').value]();
let camStream = null, camRec = null, camStep = 0, camFps = 30, camTick;
function camShow() {
  const s = camSteps(); camStep = Math.max(0, Math.min(s.length - 1, camStep));
  $('#camStepN').textContent = `Paso ${camStep + 1} de ${s.length}`; $('#camTxt').textContent = s[camStep];
  $('#camPrev').disabled = camStep === 0; $('#camNext').disabled = camStep === s.length - 1;
}
$('#camPrev').onclick = () => { camStep--; camShow(); };
$('#camNext').onclick = () => { camStep++; camShow(); };
$('#camOpen').onclick = async () => {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    return alert('Este navegador no permite grabar desde la app. Graba con la cámara del teléfono y sube el video.');
  try {
    camStream = await navigator.mediaDevices.getUserMedia({ audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 240 } } });
  } catch (e) { return alert('No se pudo abrir la cámara (' + e.message + '). Revisa que la app tenga permiso de cámara.'); }
  camFps = Math.round(camStream.getVideoTracks()[0].getSettings().frameRate || 30);
  $('#camFps').textContent = `cámara a ${camFps} fps` + (camFps < 60 ? ' (para más precisión, graba en cámara lenta con la cámara del teléfono y sube el video)' : '');
  $('#camV').srcObject = camStream; $('#camG').dataset.kind = mode === 'sprint' ? 'sprint' : 'jump';
  $('#camRec').disabled = false; $('#camRec').textContent = '● Grabar';
  camStep = 0; camShow(); $('#cam').classList.remove('hide'); history.pushState({ cam: 1 }, '');
};
function closeCam() {
  if (history.state?.cam) return history.back();   // vuelve por el historial: el popstate de abajo cierra
  if (camRec?.state === 'recording') { camRec.onstop = null; camRec.stop(); }
  clearInterval(camTick); camRec = null;
  camStream?.getTracks().forEach(t => t.stop()); camStream = null;
  $('#camCount').textContent = ''; $('#camRecT').classList.add('hide'); $('#cam').classList.add('hide');
}
$('#camClose').onclick = closeCam;
addEventListener('popstate', () => { if (!$('#cam').classList.contains('hide')) closeCam(); });
$('#camRec').onclick = async () => {
  if (camRec?.state === 'recording') return camRec.stop();
  const btn = $('#camRec'); btn.disabled = true;
  camStep = camSteps().length - 1; camShow();
  for (let n = 3; n > 0; n--) { $('#camCount').textContent = n; await sleep(1000); if (!camStream) return; }
  $('#camCount').textContent = '';
  const type = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  const chunks = [], t0 = Date.now(), MAX = 30, rec = new MediaRecorder(camStream, { ...(type && { mimeType: type }), videoBitsPerSecond: 12e6 });
  camRec = rec;
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    const blob = new Blob(chunks, { type: rec.mimeType || type || 'video/webm' });
    const sel = $('#fps'); if (![...sel.options].some(o => +o.value === camFps)) sel.add(new Option(camFps)); sel.value = camFps;
    closeCam(); useVideo(blob); v.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  rec.start(250);
  $('#camRecT').classList.remove('hide'); $('#camRecT').textContent = '● 0 s';
  camTick = setInterval(() => {
    const t = Math.round((Date.now() - t0) / 1000); $('#camRecT').textContent = `● ${t} s`;
    if (t >= MAX && rec.state === 'recording') rec.stop();   // límite para no llenar la memoria del teléfono
  }, 500);
  btn.textContent = '■ Detener'; btn.disabled = false;
};

// --- test de Bosco: despegues y aterrizajes alternados ---
const bMarks = [];
function bLabel() {
  const n = Math.floor(bMarks.length / 2) + 1;
  $('#bMark').textContent = bMarks.length % 2 ? `Aterrizaje ${n}` : `Despegue ${n}`;
}
$('#bMark').onclick = () => {
  if (!v.src) return alert('Primero carga un video');
  const f = frame();
  if (bMarks.length && f <= bMarks.at(-1)) return alert('Avanza el video: cada marca debe ir después de la anterior.');
  bMarks.push(f); bLabel(); refresh();
};
$('#bUndo').onclick = () => { bMarks.pop(); bLabel(); refresh(); };
// Bosco (1983): P = g²·Tv·Tt / (4·n·(Tt − Tv)), en W/kg
function boscoStats(pairs, fpsv) {
  const tf = pairs.map(([a, b]) => flightT(a, b, fpsv)), tc = pairs.slice(1).map(([a], i) => contactT(pairs[i][1], a, fpsv));
  const hs = tf.map(t => heightFromFlight(t) * 100), n = pairs.length, Tv = tf.reduce((a, b) => a + b, 0);
  const Tt = flightT(pairs[0][0], pairs.at(-1)[1], fpsv), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const k = n >= 10 ? 5 : Math.floor(n / 2), first = mean(hs.slice(0, k)), last = mean(hs.slice(-k));
  return { n, h: mean(hs), ft: mean(tf) * 1000, ct: tc.length ? mean(tc) * 1000 : undefined,
    rsi: tc.length ? mean(hs.slice(1).map((h, i) => h / 100 / tc[i])) : undefined,
    pwkg: 9.81 ** 2 * Tv * Tt / (4 * n * (Tt - Tv)), dur: Tt, fatigue: k ? (1 - last / first) * 100 : 0 };
};
function calcBosco() {
  const pairs = []; for (let i = 0; i + 1 < bMarks.length; i += 2) pairs.push([bMarks[i], bMarks[i + 1]]);
  const r = pairs.length >= 2 ? boscoStats(pairs, fpsJ()) : null, kg = athlete().kg, hop = $('#type').value === 'HOP';
  if (r && hop && r.ct) r.stiff = CALC.stiffness(kg, r.ft / 1000, r.ct / 1000) / 1000;
  current = r ? { ...r, pw: r.pwkg * kg } : null;
  $('#height').textContent = r ? fx(r.h, 1, 'cm') : '— cm';
  $('#ft').textContent = r ? r.ft.toFixed(0) + ' ms' : '—';
  $('#pw').textContent = r ? (r.pwkg * kg).toFixed(0) + ' W' : '—';
  $('#ct').textContent = r?.ct ? r.ct.toFixed(0) + ' ms' : '—'; $('#rsi').textContent = r?.rsi ? r.rsi.toFixed(2) : '—';
  $('#bN').textContent = r ? r.n : pairs.length || '—'; $('#bDur').textContent = r ? r.dur.toFixed(1) + ' s' : '—';
  $('#bFat').textContent = r ? r.fatigue.toFixed(1) + ' %' : '—';
  $('#bPL').textContent = hop ? 'Rigidez de piernas' : 'Potencia Bosco';
  $('#bP').textContent = !r ? '—' : hop ? fx(r.stiff, 1, 'kN/m') : r.pwkg.toFixed(1) + ' W/kg';
  $('#jumpHint').textContent = r ? '' : 'Marca despegue y aterrizaje de cada salto (mínimo 2 saltos). El botón alterna solo.';
  $('#liveJump').textContent = r ? `${r.n} saltos · altura media ${r.h.toFixed(1)} cm` : '';
  jumpCtx();
}

$('#type').onchange = () => {
  const t = $('#type').value, dj = t === 'DJ', bo = t === 'BOSCO' || t === 'HOP';
  $$('.dj').forEach(el => el.classList.toggle('hide', !dj && !bo));
  $$('[data-mark=contact]').forEach(el => el.classList.toggle('hide', !dj));
  $$('.bosco').forEach(el => el.classList.toggle('hide', !bo));
  $$('[data-mark=takeoff], [data-mark=landing]').forEach(el => el.classList.toggle('hide', bo));
  syncTestUI();
  clearMarks();
};

// ---------- salto ----------
let current = null;

// ---------- pantalla de resultado: el número grande, frente a la medición anterior, la mejor marca y el nivel ----------
let resSavedId = null;   // la marca recién guardada no se compara consigo misma
function spark(S, up) {   // línea de las últimas mediciones; arriba siempre es mejor
  const W = 240, H = 44, k = up ? 1 : -1, lo = Math.min(...S.map(v => v * k)), r = Math.max(...S.map(v => v * k)) - lo || 1;
  const X = i => (6 + i * (W - 12) / (S.length - 1)).toFixed(1), Y = v => (H - 6 - (v * k - lo) / r * (H - 12)).toFixed(1);
  const dot = (i, c) => `<line class="${c}" x1="${X(i)}" y1="${Y(S[i])}" x2="${X(i)}" y2="${Y(S[i])}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${S.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>${S.map((_, i) => dot(i, i === S.length - 1 ? 'dn' : 'd')).join('')}</svg>`;
}
function resCtx(el, o) {   // o: { v, dec, unit, up, prev: marcas guardadas de la más vieja a la más nueva, lv: [nivel, etiqueta] o null }
  if (!el) return;
  el.classList.toggle('hide', !isFinite(o.v)); if (!isFinite(o.v)) return void (el.innerHTML = '');
  const P = o.prev.filter(isFinite), last = P.at(-1), best = P.length ? (o.up ? Math.max : Math.min)(...P) : NaN;
  const d = o.v - last, eq = Math.abs(d) < 0.5 * 10 ** -o.dec, good = o.up ? d > 0 : d < 0, pr = P.length > 0 && (o.up ? o.v > best : o.v < best);
  const cell = (l, b, c = '') => `<div class="rc${c}"><small>${l}</small><b>${b}</b></div>`;
  const cs = P.length ? [
    cell('Frente a la anterior', eq ? 'Igual' : `<svg class="ic" aria-hidden="true"><use href="#i-${d > 0 ? 'sube' : 'baja'}"/></svg><span>${d > 0 ? '+' : '−'}${fx(Math.abs(d), o.dec, o.unit)}</span>`, eq ? '' : good ? ' ok' : ' bad'),
    pr ? cell('Marca personal', '<svg class="ic" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Nueva!', ' pr') : cell('Tu mejor marca', `<span>${fx(best, o.dec, o.unit)}</span>`)]
    : [cell('Primera medición', 'de esta prueba')];
  if (o.lv && o.lv[0] >= 0) cs.push(cell(o.lv[1], `<span class="badge lv${o.lv[0]}">${LV[o.lv[0]]}</span>`));
  const S = [...P.slice(-9), o.v];
  el.innerHTML = `<div class="rcs">${cs.join('')}</div>` + (S.length >= 3 ? `<div class="rSpark"><small>Últimas mediciones</small>${spark(S, o.up)}</div>` : '');
}
const refLv = (k, x, lbl) => { try { const r = REF[k][athlete().sex === 'F' ? 'F' : 'M']; return isFinite(x) ? [CALC.refLevel(x, r, REF[k].up), lbl] : null; } catch { return null; } };
const byDate = (x, y) => x.date < y.date ? -1 : 1;
function jumpCtx() {
  if (current?.bad) return resCtx($('#jCtx'), { v: NaN });
  const a = athlete(), ty = $('#type').value, ld = ['BOSCO', 'HOP'].includes(ty) ? 0 : +$('#load').value || 0;
  const P = db.jumps.filter(j => j.athlete === a.id && j.type === ty && Math.abs((j.load || 0) - ld) < 0.01 && !(j.id === resSavedId && current && Math.abs(j.h - current.h) < 1e-6)).sort(byDate).map(j => j.h);
  const lv = !current || ld ? null : ty === 'CMJ' ? refLv('cmj', current.h, 'Nivel') : ty === 'DJ' ? refLv('rsi', current.rsi, 'Nivel (RSI)') : null;
  resCtx($('#jCtx'), { v: current?.h, dec: 1, unit: 'cm', up: true, prev: P, lv });
}
// botón «Compartir en la Comunidad»: solo con el salto propio recién guardado (red.js)
function jShareShow() {
  const row = $('#jShareRow'), b = $('#jShare'); if (!row) return;
  const j = resSavedId && db.jumps.find(x => x.id === resSavedId);
  const on = !!(j && current && !current.bad && Math.abs(j.h - current.h) < 1e-6 && typeof redPuedeCompartir === 'function' && redPuedeCompartir(j));
  row.classList.toggle('hide', !on);
  if (on && b.dataset.j !== j.id) { b.dataset.j = j.id; const ya = redCompartidos.has(j.id); b.disabled = ya; b.lastChild.textContent = ' ' + T(ya ? 'Compartido' : 'Compartir en la Comunidad'); }
}
$('#jShare').onclick = () => { const j = db.jumps.find(x => x.id === $('#jShare').dataset.j); if (j && typeof redCompartirSalto === 'function') redCompartirSalto(j); };
function sprintCtx(ds, ts) {
  const on = ds.length > 0; $('#sBig').classList.toggle('hide', !on);
  if (!on) return resCtx($('#sCtx'), { v: NaN });
  const dl = ds.at(-1), tl = ts.at(-1), a = athlete(), at = (sp, d) => sp.splits?.find(p => p[0] === d)?.[1];
  $('#sBig').innerHTML = `${fx(tl, 2, 's')}<small>${dl} m</small>`;
  const P = db.sprints.filter(x => x.athlete === a.id && !(x.id === resSavedId && Math.abs(at(x, dl) - tl) < 1e-6)).sort(byDate).map(x => at(x, dl)).filter(isFinite);
  const rd = ds.includes(30) ? 30 : ds.includes(10) ? 10 : 0;
  resCtx($('#sCtx'), { v: tl, dec: 2, unit: 's', up: false, prev: P, lv: rd ? refLv(rd === 30 ? 's30' : 's10', ts[ds.indexOf(rd)], `Nivel (${rd} m)`) : null });
}
const JMAX = 120;   // cm: el récord de salto vertical ronda los 120 cm (≈ 1 s en el aire)
// botones para corregir un vídeo en cámara lenta: cada uno muestra la altura que quedaría
function slowFix() {
  const el = $('#slowFix'); if (!el) return;
  const x0 = slowX(), op = current?.bad ? [2, 4, 8].filter(x => x > x0 && current.h * (x0 / x) ** 2 <= JMAX) : [];
  el.classList.toggle('hide', !op.length);
  el.innerHTML = op.map(x => `<button data-slow="${x}">Cámara lenta ×${x}<small>${fx(current.h * (x0 / x) ** 2, 1, 'cm')}</small></button>`).join('');
  el.querySelectorAll('[data-slow]').forEach(b => b.onclick = () => { $('#slow').value = b.dataset.slow; refresh(); });
}
function calcJump() {
  current = null;
  if (['BOSCO', 'HOP'].includes($('#type').value)) { rodShow(); $('#jShareRow')?.classList.add('hide'); return calcBosco(); }
  const out = { h: '— cm', ft: '—', pw: '—', ct: '—', rsi: '—' };
  if (marks.takeoff != null && marks.landing > marks.takeoff + 1) {
    const t = flightT(marks.takeoff, marks.landing, fpsJ());
    const h = heightFromFlight(t) * 100;
    const pw = 60.7 * h + 45.3 * athlete().kg - 2055;   // Sayers et al. (1999)
    current = { h, ft: t * 1000, pw };
    Object.assign(out, { h: fx(h, 1, 'cm'), ft: (t * 1000).toFixed(0) + ' ms', pw: pw.toFixed(0) + ' W' });
    if (h > JMAX) { current.bad = true; Object.assign(out, { h: '— cm', pw: '—' }); }   // más de ~1 s en el aire: no es un salto real
    if ($('#type').value === 'DJ' && marks.contact != null && marks.takeoff > marks.contact) {
      const tc = contactT(marks.contact, marks.takeoff, fpsJ());
      current.ct = tc * 1000; current.rsi = (h / 100) / tc;
      Object.assign(out, { ct: (tc * 1000).toFixed(0) + ' ms', rsi: current.rsi.toFixed(2) });
    }
  }
  if (isVB() && current) {   // Sayers es para CMJ: en remate y bloqueo no se calcula la potencia
    delete current.pw; out.pw = '—';
    const r = VB.res, st = nv('#vbStand');
    if (r) Object.assign(current, { reach: r.reach, hipRise: r.hipRise, vapp: r.vapp, knee: r.knee }, st > 100 ? { reachJ: r.reach - st } : {});
  }
  vbShow();
  for (const k in out) $('#' + (k === 'h' ? 'height' : k)).textContent = out[k];
  const { takeoff: to, landing: ld } = marks;
  $('#jumpHint').textContent =
    to == null && ld == null ? 'Marca el despegue y el aterrizaje.'
    : to == null ? 'Falta marcar el despegue.'
    : ld == null ? 'Falta marcar el aterrizaje.'
    : ld <= to + 1 ? `El aterrizaje (f${ld}) debe estar después del despegue (f${to}). Avanza el video entre una marca y otra.`
    : current.bad ? `Esto no es un salto real: ${out.ft} en el aire darían ${fx(current.h, 0, 'cm')}. Casi siempre es un vídeo en cámara lenta guardado a velocidad normal. Elige abajo cuánto está ralentizado o sube el vídeo original.`
    : `${slowX() > 1 ? `Cámara lenta ×${slowX()}: se cuenta a ${fpsJ()} fps reales. ` : ''}Margen por la resolución del video (${fpsJ()} fps): ± ${heightErr(current.ft / 1000, fpsJ()).toFixed(1)} cm. Promedia 3 saltos para reducir el error.`;
  slowFix();
  jumpCtx(); jShareShow(); stripShow(); rodShow();
  $('#liveJump').textContent = current?.bad ? 'Revisa el vídeo: parece cámara lenta' : current ? `Altura: ${out.h} · vuelo ${out.ft}${current.reach ? ` · alcance ${fx(current.reach / 100, 2, 'm')}` : ''}` : '';
}
$('#save').onclick = () => {
  if (!current) return alert('Marca despegue y aterrizaje primero');
  if (current.bad || current.h > JMAX) return alert('Ese salto no se puede guardar: más de 1 segundo en el aire no es posible. Si el vídeo es cámara lenta, elige cuánto en «Más ajustes → Cámara lenta».');
  if ($('#type').value === 'DJ' && current.rsi == null) return alert('En Drop Jump marca también el contacto');
  const j = { id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), type: $('#type').value,
    load: ['BOSCO', 'HOP'].includes($('#type').value) ? 0 : +$('#load').value || 0, fps: fpsJ(), ...(slowX() > 1 ? { slow: slowX() } : {}), ...current };
  resSavedId = j.id; db.jumps.push(j);
  persist(); refresh();
};

// ---------- voleibol: remate y bloqueo con esqueleto (MediaPipe BlazePose) ----------
// Escala: tronco (hombro–cadera) + pierna (cadera–tobillo) ≈ 0,779 de la estatura; mano ≈ 0,108 (Drillis y Contini 1966).
// Suelo: donde están los pies la mayor parte del video. En el aire: los dos pies 4 % de la estatura por encima del suelo.
// ponytail: 2D con una cámara; si el atleta se acerca o se aleja de la cámara cambia la escala. Hasta 8 s de video.
const vbD = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), vbMid = (P, i, j) => [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2];
const vbFoot = P => Math.max(...[27, 28, 29, 30, 31, 32].map(i => P[i][1]));
const vbSpx = P => (vbD(vbMid(P, 11, 12), vbMid(P, 23, 24)) + Math.max(vbD(P[23], P[25]) + vbD(P[25], P[27]), vbD(P[24], P[26]) + vbD(P[26], P[28]))) / 0.779;
// punta de los dedos: desde la muñeca, en la dirección codo→muñeca, un largo de mano
const vbTip = (P, Spx) => Math.min(...[[13, 15], [14, 16]].map(([e, w]) => P[w][1] + (P[w][1] - P[e][1]) / (vbD(P[e], P[w]) || 1) * 0.108 * Spx));
const vbPct = (A, q) => { const x = [...A].sort((m, n) => m - n); return x[Math.min(x.length - 1, Math.floor(q * x.length))]; };
const vbHcm = a => db.bodies.filter(b => b.athlete === a.id && b.cm).sort((x, y) => x.date < y.date ? 1 : -1)[0]?.cm ?? a.cm;
async function vbAnalyze() {
  if (!v.src) return alert('Primero carga un video');
  const a = athlete(), Hcm = vbHcm(a);
  if (!(Hcm > 100)) return alert('Falta la estatura del atleta: la app la usa para pasar de píxeles a centímetros. Escríbela en su perfil.');
  if (det.busy) return;
  if (pose.on) $('#poseBtn').click(); if (ang.on) $('#angBtn').click();
  det.busy = true; $('#vbBtn').disabled = true; VB.on = false; v.pause();
  const out = t => $('#angOut').textContent = t;
  try {
    const lm = await poseLoad(), fp = fps(), vw = v.videoWidth, vh = v.videoHeight, F = new Map();
    const f0 = frame(), last = isFinite(duration()) ? Math.floor(duration() * fp) - 1 : f0 + 8 * fp, fEnd = Math.min(f0 + 8 * fp, last);
    const get = async f => { if (!F.has(f)) { await seekTo(f); const L = lm.detect(v).landmarks?.[0]; F.set(f, L ? L.map(q => [q.x * vw, q.y * vh]) : null); anaPose(F.get(f)); } return F.get(f); };
    const cs = Math.max(1, Math.round(fp / 30)), fs = [];
    for (let f = f0; f <= fEnd; f += cs) fs.push(f);
    for (let i = 0; i < fs.length; i++) { await get(fs[i]); anaPct(i / fs.length * 100); if (i % 5 === 0) out(`Buscando el esqueleto en cada frame… ${Math.round(i / fs.length * 100)} %`); }
    const mid = vbMid, foot = vbFoot, pct = vbPct, hipY = P => mid(P, 23, 24)[1];
    const ok = fs.filter(f => F.get(f));
    if (ok.length < 10) return out('No se encontró al atleta en el video. Graba de lado, con todo el cuerpo dentro del cuadro.');
    const Spx = pct(ok.map(f => vbSpx(F.get(f))), 0.8);
    const floor = pct(ok.map(f => foot(F.get(f))), 0.85), air = P => foot(P) < floor - 0.04 * Spx;
    let best = null, st = -1;   // el tramo en el aire más largo es el salto (los pasos de la carrera vuelan mucho menos)
    ok.concat(null).forEach((f, i) => { const A = f != null && air(F.get(f));
      if (A && st < 0) st = i; if (!A && st >= 0) { if (!best || i - st > best[1] - best[0]) best = [st, i]; st = -1; } });
    if (!best || (ok[best[1] - 1] - ok[best[0]]) / fp < 0.2) return out('No se encontró el salto. Revisa que se vea todo el cuerpo, que la cámara esté fija y que el video empiece antes de la carrera.');
    // afinar frame a frame: despegue = último frame en el suelo; aterrizaje = primero que vuelve a tocarlo
    // con un umbral más fino (1,5 % de la estatura): el de 4 % recorta unos 20 ms de vuelo en cada extremo
    const airF = P => foot(P) < floor - 0.015 * Spx, lim = Math.round(0.2 * fp);
    let to = ok[best[0]] - 1, ld = ok[best[1] - 1] + 1;
    out('Afinando el despegue y el aterrizaje…');
    for (let f = ok[best[0]] - 1; f > ok[best[0]] - lim; f--) { const P = await get(f); if (P && !airF(P)) { to = f; break; } }
    for (let f = ok[best[1] - 1] + 1; f < ok[best[1] - 1] + lim; f++) { const P = await get(f); if (P && !airF(P)) { ld = f; break; } }
    const fl = [...F.keys()].filter(f => f > to && f < ld && F.get(f)).sort((x, y) => x - y);
    const tip = P => vbTip(P, Spx);
    let top = Infinity, apex = to; fl.forEach(f => { const y = tip(F.get(f)); if (y < top) { top = y; apex = f; } });
    const cm = px => px / Spx * Hcm, P0 = F.get(to) ?? await get(to);
    const g = ok.filter(f => f <= to && f >= to - 0.8 * fp), w = Math.max(1, Math.round(0.1 * fp / cs));
    let vx = 0; for (let i = w; i < g.length; i++) vx = Math.max(vx, Math.abs(mid(F.get(g[i]), 23, 24)[0] - mid(F.get(g[i - w]), 23, 24)[0]) / ((g[i] - g[i - w]) / fp));
    const kn = Math.min(...g.filter(f => f >= to - 0.5 * fp).map(f => { const P = F.get(f); return Math.min(angle3(P[23], P[25], P[27]), angle3(P[24], P[26], P[28])); }));
    VB.res = { reach: cm(floor - top), hipRise: P0 ? cm(hipY(P0) - Math.min(...fl.map(f => hipY(F.get(f))))) : NaN, vapp: cm(vx) / 100, knee: 180 - kn, top, floor, apex };
    VB.F = F; VB.on = true;
    Object.assign(marks, { takeoff: to, landing: ld });
    $$('[data-mark=takeoff], [data-mark=landing]').forEach(b => { b.classList.add('set'); b.textContent = b.textContent.replace(/ · f\d+$/, '') + ' · f' + marks[b.dataset.mark]; });
    await seekTo(apex); refresh(); vbDraw();
    out(`Listo: despegue f${to}, aterrizaje f${ld}, punto más alto f${apex}. Revisa con −1/+1 que el esqueleto cae sobre el cuerpo; puedes corregir el despegue y el aterrizaje a mano.`);
  } catch (e) { out('No se pudo analizar el video (la primera vez necesita internet para el detector): ' + e.message); }
  finally { det.busy = false; $('#vbBtn').disabled = false; }
}
$('#vbBtn').onclick = vbAnalyze;
$('#vbStand').onchange = () => { const a = athlete(), x = nv('#vbStand'); if (x > 100) a.reach = a.reachT = x; else delete a.reach, delete a.reachT; a.u = Date.now(); persist(); calcJump(); };
function vbShow() {
  const on = isVB() && mode === 'jump';
  if (on && document.activeElement !== $('#vbStand')) $('#vbStand').value = athlete().reach ?? '';
  const c = on && current?.reach ? current : null;
  $('#vbOut').classList.toggle('hide', !c);
  if (c) $('#vbOut').innerHTML = `<div>Alcance en el aire<b>${fx(c.reach / 100, 2, 'm')}</b></div>`
    + `<div>Salto por alcance<b>${c.reachJ ? fx(c.reachJ, 0, 'cm') : '<small>escribe el alcance de pie</small>'}</b></div>`
    + `<div>Subida de la cadera<b>${fx(c.hipRise, 0, 'cm')}</b></div>`
    + `<div>Velocidad de la carrera<b>${fx(c.vapp, 1, 'm/s')}</b></div>`
    + `<div>Flexión de rodilla en la batida<b>${fx(c.knee, 0, '°')}</b></div>`;
}
// ---------- voleibol en vivo: esqueleto sobre la cámara; primero el alcance de pie y luego cada salto, solos ----------
// Vuelo: cruce del umbral (1,5 % de la estatura) interpolado entre frames, más el tiempo que tarda el cuerpo en subir
// ese umbral a la velocidad de despegue (vuelo balístico: v0 = g·T/2). Altura = g·T²/8.
// ponytail: cámara a 30–60 fps; un frame perdido por el detector se nota en la precisión. Para máxima precisión, video a 240 fps.
const LIVE_CAM = 'Pon el teléfono fijo, <b>de lado a la carrera</b>, a la altura de la cadera y a unos 4–5 m. Que se vea todo el cuerpo, con las manos arriba.';
const LIVE = { on: false, s: null, lm: null, lite: localStorage.getItem('saltolab_lite') === '1' || LOWEND, fast: localStorage.getItem('saltolab_fast') === '1', face: 'environment', B: [], ph: 'reach', air: null, lt: 0, ts: 0, msg: '', wake: null };
async function liveLm(lite) {   // completo (más preciso) o ligero (para teléfonos lentos)
  const k = lite ? 'lmL' : 'lmF', n = lite ? 'lite' : 'full'; if (LIVE[k]) return LIVE[k];
  const { FilesetResolver, PoseLandmarker } = await import(POSE_V + '/vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(POSE_V + '/wasm');
  const mk = delegate => PoseLandmarker.createFromOptions(files, { runningMode: 'VIDEO', numPoses: 1,
    baseOptions: { delegate, modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${n}/float16/latest/pose_landmarker_${n}.task` } });
  return LIVE[k] = await mk('GPU').catch(() => mk('CPU'));
}
const liveMsg = h => { if (h !== LIVE.msg) { $('#liveMsg').innerHTML = LIVE.msg = h; say(h); } };
async function liveCam() {
  LIVE.s?.getTracks().forEach(t => t.stop());
  LIVE.s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: LIVE.face }, ...(LIVE.fast ? { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 120 } } : { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } }) } });
  const V = $('#liveV'); V.srcObject = LIVE.s; await V.play();
  $('#live').classList.toggle('mirror', LIVE.face === 'user');
  if ('requestVideoFrameCallback' in V) V.requestVideoFrameCallback(liveFrame);
  else { const tick = () => { if (LIVE.on) { liveFrame(performance.now(), {}); requestAnimationFrame(tick); } }; requestAnimationFrame(tick); }
}
$('#liveBtn').onclick = async () => {
  const a = athlete(), Hcm = vbHcm(a);
  if (!(Hcm > 100)) return alert('Falta la estatura del atleta: la app la usa para pasar de píxeles a centímetros. Escríbela en su perfil.');
  if (!navigator.mediaDevices?.getUserMedia) return alert('Este navegador no deja usar la cámara.');
  const jt = $('#type').value, st = sTest();
  $('#liveType').value = mode === 'sprint' ? (st === 'vbt' || st === 'vbtset' ? 'SQ' : st === '505' ? 'A505' : 'SPR') : jt === 'BOSCO' ? 'RJ' : ['ATQ', 'BLQ', 'CMJ', 'DJ'].includes(jt) ? jt : 'CMJ';
  Object.assign(LIVE, { on: true, B: [], ph: 'reach', air: null, pend: null, Scal: null, spCal: null, Hcm, floor: null, reach: null, reachY: null, lt: 0, msg: '', saved: [], cones: null, ldWait: 0, t0: null, swap: false, dt: null, F: [] });
  Object.values(LIVE.clips ?? {}).forEach(u => URL.revokeObjectURL(u)); LIVE.clips = {};
  LIVE.mot = null; window.DeviceMotionEvent?.requestPermission?.().catch(() => {}); addEventListener('devicemotion', liveMot);
  liveSync(); liveWho();
  $('#liveTape').value = a.reachT ?? '';
  $('#live').classList.remove('hide'); $('#liveRes').classList.add('hide'); liveList();
  liveMsg('Preparando la cámara y el detector de postura (la primera vez se descargan unos MB)…');
  try { LIVE.lm = await liveLm(LIVE.lite); await liveCam(); LIVE.wake = await navigator.wakeLock?.request('screen').catch(() => null); }
  catch (e) { liveMsg('No se pudo abrir la cámara o el detector: ' + esc(e.message) + '. Revisa el permiso de cámara y la conexión.'); }
};
// movimiento del teléfono (sin gravedad), suavizado: si pasa de ~0,8 m/s² el suelo y la escala no valen
const liveMot = e => { const a = e.acceleration; if (a?.x != null) LIVE.mot = (LIVE.mot ?? 0) * 0.9 + Math.hypot(a.x, a.y, a.z) * 0.1; };
function liveClose() {
  removeEventListener('devicemotion', liveMot);
  LIVE.on = false; LIVE.s?.getTracks().forEach(t => t.stop()); LIVE.s = null; LIVE.wake?.release?.(); LIVE.wake = null;
  $('#liveV').srcObject = null; $('#live').classList.add('hide'); refresh();
  if (GS?.live) { GS.live = false; GS.i++; const g = db.athletes.find(x => x.id === GS.aid); setMode('home'); if (g) gsOpen(g); }   // vuelve a la sesión guiada
}
$('#liveClose').onclick = liveClose;
const liveRecal = () => { Object.assign(LIVE, { ph: 'reach', B: [], air: null, pend: null, Scal: null, floor: null, reachY: null }); $('#liveRes').classList.add('hide'); };
$('#liveTape').onchange = () => { const a = athlete(), x = nv('#liveTape'); if (x > 100) a.reach = a.reachT = x; else delete a.reachT; a.u = Date.now(); persist(); liveRecal(); };
$('#liveFlip').onclick = async () => { LIVE.face = LIVE.face === 'user' ? 'environment' : 'user'; liveRecal(); try { await liveCam(); } catch (e) { liveMsg('No se pudo cambiar de cámara: ' + esc(e.message)); } };
$('#liveReach').onclick = liveRecal;
// cámara rápida: menos resolución a cambio de más fotogramas (si el teléfono y el navegador lo permiten; la app muestra los fps reales)
$('#liveFast').checked = LIVE.fast;
$('#liveFast').onchange = async () => { LIVE.fast = $('#liveFast').checked; localStorage.setItem('saltolab_fast', LIVE.fast ? '1' : '0'); liveRecal(); try { await liveCam(); } catch (e) { liveMsg('No se pudo cambiar la cámara: ' + esc(e.message)); } };
// calibrar la escala con un objeto de largo conocido, de pie junto al atleta y a su misma distancia de la cámara
$('#liveObj').onclick = async () => {
  const L = parseFloat(String(await pedir('Largo del objeto en cm (por ejemplo, una regla o un palo de 100 cm). Ponlo vertical junto al atleta, a su misma distancia de la cámara; luego toca sus dos extremos en la imagen.', '100') ?? '').replace(',', '.'));
  if (L > 10) { LIVE.obj = { L, pts: [] }; liveRes('Calibrar<b>Toca un extremo</b>del objeto en la imagen'); }
};
function liveSync() {   // al cambiar de prueba: sus campos y su estado desde cero
  const ty = $('#liveType').value, vb = ty === 'ATQ' || ty === 'BLQ';
  $('#liveTapeL').classList.toggle('hide', !vb); $('#liveReach').classList.toggle('hide', !vb); $('#liveObj').classList.toggle('hide', vb || ['SPR', 'A505', 'LAND'].includes(ty));
  $('#liveKgL').classList.toggle('hide', ty !== 'SQ' && ty !== 'MB'); $('#liveDistL').classList.toggle('hide', ty !== 'SPR');
  $('#liveKgB').classList.toggle('hide', ty === 'MB'); $('#liveKgM').classList.toggle('hide', ty !== 'MB');
  Object.assign(LIVE, { rj: null, bal: null, mb: null, air: null, pend: null, ld: null, sq: null, spr: null, dj: null, uni: {}, leg: 'L', floor: null, reachY: null, msg: '' }); $('#liveRes').classList.add('hide');
}
// sesión de equipo: los atletas pasan uno tras otro; cada medida se guarda a nombre del elegido
function liveWho() {
  const a = athlete(), L = crew().some(x => x.id === a.id) ? crew() : [a, ...crew()];
  $('#liveWho').innerHTML = L.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join(''); $('#liveWho').value = a.id;
  $('#liveWhoL').classList.toggle('hide', L.length < 2);
}
$('#liveWho').onchange = () => {
  $('#athlete').value = $('#liveWho').value; refresh();
  const a = athlete(), h = vbHcm(a); LIVE.Hcm = h > 100 ? h : LIVE.Hcm; $('#liveTape').value = a.reachT ?? '';
  liveRecal(); liveSync(); liveRes(`Turno de<b>${esc(a.name)}</b>${h > 100 ? '' : 'Sin estatura en su perfil: se usa la del anterior'}`);
};
// compartir una marca como imagen (para Instagram o WhatsApp)
const SHARE_BTN = '<br><button data-share style="margin-top:8px;padding:6px 14px">Compartir</button>';
$('#liveRes').addEventListener('click', e => { if (e.target.closest('[data-share]') && LIVE.share) shareMark(LIVE.share); });
async function shareMark({ t, v, s: sub }) {
  const a = athlete(), c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 }), g = c.getContext('2d'), F = (w, z) => `${w} ${z}px system-ui, -apple-system, Segoe UI, sans-serif`;
  g.fillStyle = '#0c1010'; g.fillRect(0, 0, 1080, 1350);
  const img = $('#hImg'); if (img?.complete && img.naturalWidth) { g.globalAlpha = .22; const k = 1250 / img.naturalHeight; g.drawImage(img, 1080 - img.naturalWidth * k * .8, 120, img.naturalWidth * k, 1250); g.globalAlpha = 1; }
  g.fillStyle = '#73e2a7'; g.fillRect(80, 120, 120, 10);
  g.fillStyle = '#f3f7f5'; g.font = F(700, 56); g.fillText(a.name.slice(0, 26), 80, 230);
  g.fillStyle = '#9fb3ad'; g.font = F(500, 44); g.fillText(t.slice(0, 32), 80, 520);
  g.fillStyle = '#73e2a7'; g.font = F(800, v.length > 9 ? 130 : 190); g.fillText(v, 72, 720);
  g.fillStyle = '#f3f7f5'; g.font = F(500, 40); (sub || '').split(' · ').forEach((x, i) => g.fillText(x.slice(0, 40), 80, 820 + i * 56));
  g.fillStyle = '#9fb3ad'; g.font = F(500, 36); g.fillText(new Date().toLocaleDateString(), 80, 1180);
  g.fillStyle = '#f3f7f5'; g.font = F(800, 48); g.fillText('Ímpetu', 80, 1260);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], 'impetu-marca.png', { type: 'image/png' });
  try { if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: 'Ímpetu', text: `${a.name}: ${t} ${v}` }); } catch (e) { if (e.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob); Object.assign(document.createElement('a'), { href: url, download: 'impetu-marca.png' }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
$('#liveType').onchange = liveSync;
// sprint: toca la imagen sobre cada cono (la imagen puede estar en espejo y con bandas negras)
$('#liveC').onclick = ev => {
  const ty = $('#liveType').value; if (ty !== 'SPR' && ty !== 'A505' && !LIVE.obj) return;
  const c = $('#liveC'), r = c.getBoundingClientRect(), k = Math.min(r.width / c.width, r.height / c.height);
  let x = (ev.clientX - r.left - (r.width - c.width * k) / 2) / k; if (LIVE.face === 'user') x = c.width - x;
  if (LIVE.obj) {
    const O = LIVE.obj; O.pts.push([x, (ev.clientY - r.top - (r.height - c.height * k) / 2) / k]);
    if (O.pts.length < 2) return liveRes('Calibrar<b>Ahora el otro extremo</b>del objeto');
    const sp = vbPct(LIVE.B.filter(z => z.t > LIVE.lt - 1).map(z => z.sp), 0.5), d = vbD(...O.pts); LIVE.obj = null;
    if (!(sp > 0) || !(d > 20)) return liveRes('No se pudo calibrar<b>—</b>Que se vea al atleta entero y toca los dos extremos');
    Object.assign(LIVE, { Scal: d / O.L * LIVE.Hcm, spCal: sp });
    return liveRes(`Escala calibrada<b>${fx(d / O.L, 2)} px/cm</b>con un objeto de ${fx(O.L, 0, 'cm')}`);
  }
  LIVE.cones = ty === 'SPR' && LIVE.cones?.length === 1 ? [LIVE.cones[0], x] : [x]; LIVE.spr = null;
};
function liveFrame(now, md) {
  const V = $('#liveV'); if (!LIVE.on || !V.srcObject) return;
  if ('requestVideoFrameCallback' in V) V.requestVideoFrameCallback(liveFrame);
  const t = (md?.captureTime ?? now) / 1000; if (t <= LIVE.lt) return; LIVE.lt = t;
  LIVE.ts = Math.max(LIVE.ts + 1, now);   // el detector pide marcas de tiempo crecientes
  const d0 = performance.now(), L = LIVE.lm.detectForVideo(V, LIVE.ts).landmarks?.[0], dt = performance.now() - d0, vw = V.videoWidth, vh = V.videoHeight, c = $('#liveC');
  if (!vw) return;
  if (c.width !== vw || c.height !== vh) { c.width = vw; c.height = vh; }
  const g = c.getContext('2d'); g.clearRect(0, 0, vw, vh);
  (LIVE.fr ??= []).push(t); while (LIVE.fr[0] < t - 1) LIVE.fr.shift();
  LIVE.dt = LIVE.dt == null ? dt : LIVE.dt * 0.9 + dt * 0.1; LIVE.t0 ??= t;
  // teléfono lento: si el detector completo no llega a ~20 fps, se pasa al ligero (más rápido, algo menos preciso)
  if (!LIVE.lite && !LIVE.swap && t - LIVE.t0 > 4 && LIVE.fr.length < 20 && LIVE.dt > 35) { LIVE.swap = true;
    liveLm(true).then(m => { LIVE.lm = m; LIVE.lite = true; localStorage.setItem('saltolab_lite', '1'); liveRes('Teléfono lento<b>Detector ligero</b>Más rápido, algo menos preciso'); }).catch(() => {}); }
  $('#liveInfo').textContent = `${athlete().name} · estatura ${fx(LIVE.Hcm, 0, 'cm')} · cámara a ${LIVE.fr.length} fps${LIVE.fr.length < 25 ? ' (lento: el salto pierde precisión)' : ''}${LIVE.lite ? ' · detector ligero' : ''}${LIVE.reach ? ` · alcance de pie ${fx(LIVE.reach / 100, 2, 'm')}` : ''}`;
  if (t - (LIVE.lu ?? 0) > 1) {   // luz: brillo medio de la imagen, una vez por segundo
    LIVE.lu = t; const lc = LIVE.lc ??= Object.assign(document.createElement('canvas'), { width: 32, height: 18 }), lg = lc.getContext('2d', { willReadFrequently: true });
    lg.drawImage(V, 0, 0, 32, 18); const px = lg.getImageData(0, 0, 32, 18).data; let sl = 0;
    for (let i = 0; i < px.length; i += 4) sl += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]; LIVE.luma = sl / (px.length / 4);
  }
  const bad = LIVE.luma < 35 ? 'Hay <b>poca luz</b>: el detector falla. Enciende luces o busca un lugar más iluminado.'
    : LIVE.mot > 0.8 ? 'El <b>teléfono se mueve</b>: apóyalo o fíjalo (trípode, pared, botella) para medir.' : '';
  if (bad) { LIVE.B = []; LIVE.air = LIVE.pend = null; return liveMsg(bad); }
  if (!L) { LIVE.B = []; LIVE.air = null; return liveMsg(liveTip()); }
  const P = L.map(q => [q.x * vw, q.y * vh]), vis = L.map(q => q.visibility ?? 1), ok = b => b ? '✓' : '✗';
  $('#liveInfo').textContent += ` · ${ok(LIVE.luma >= 60)} luz · ${ok([0, 27, 28].every(i => vis[i] > 0.5 && P[i][1] > 0 && P[i][1] < vh))} cuerpo entero · ${ok(LIVE.fr.length >= 25)} fps${LIVE.mot == null ? '' : ` · ${ok(LIVE.mot < 0.3)} teléfono quieto`}`;
  liveStep(t, P, vis, vh);
  liveDraw(g, P, vw, vh); liveGrab(t, V, P);
}
function liveDraw(g, P, vw, vh = g.canvas.height) {
  const lw = Math.max(3, vw / 220);
  g.lineCap = 'round'; g.setLineDash([lw * 3, lw * 2]); g.lineWidth = lw / 1.5;
  if (LIVE.floor != null) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(0, LIVE.floor); g.lineTo(vw, LIVE.floor); g.stroke(); }
  if (LIVE.reachY != null) { g.strokeStyle = '#ffb547'; g.beginPath(); g.moveTo(0, LIVE.reachY); g.lineTo(vw, LIVE.reachY); g.stroke(); }
  if (['SPR', 'A505'].includes($('#liveType').value)) { g.strokeStyle = '#ffb547'; g.lineWidth = lw; (LIVE.cones || []).forEach(x => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, vh); g.stroke(); }); }
  g.setLineDash([]); g.lineWidth = lw; g.strokeStyle = '#73e2a7';
  [...POSE_LINES, [11, 13], [12, 14], [0, 11], [0, 12], [15, 19], [16, 20]].forEach(([a, b]) => { g.beginPath(); g.moveTo(...P[a]); g.lineTo(...P[b]); g.stroke(); });
  g.fillStyle = '#ffb547'; [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 31, 32].forEach(i => { g.beginPath(); g.arc(...P[i], lw * 1.4, 0, 7); g.fill(); });
}
// Escala: se calibra con el atleta quieto (alcance de pie). Con el alcance de pie medido con cinta, la escala es exacta
// para ese atleta a esa distancia; si no, sale de la estatura (tronco + pierna ≈ 0,779). Después solo se corrige por cuánto
// cambia el tamaño del cuerpo en la imagen (si se acerca o se aleja de la cámara).
function liveStep(t, P, vis, vh) {
  // pies: mediana de los 3 últimos frames (quita el temblor; el retraso de 1 frame es igual al despegar y al caer)
  const B = LIVE.B, e = { t, P, fr: vbFoot(P), sp: vbSpx(P) }, ty = $('#liveType').value;
  B.push(e); while (B[0].t < t - 4) B.shift();
  e.fy = vbPct(B.slice(-3).map(x => x.fr), 0.5);
  const Spx = LIVE.Scal ? LIVE.Scal * vbPct(B.filter(x => x.t > t - 1).map(x => x.sp), 0.5) / LIVE.spCal : vbPct(B.filter(x => x.t > t - 2).map(x => x.sp), 0.8);
  const seen = [0, 15, 16, 27, 28].every(i => vis[i] > 0.5 && P[i][1] > 0 && P[i][1] < vh);
  if (ty === 'LAND') return liveLand(t, P, Spx);
  if (ty === 'SQ') return liveSq(t, Spx);
  if (ty === 'SPR') return liveSpr(t, P);
  if (ty === 'DJ') return liveDJ(t, Spx);
  if (ty === 'RJ') return liveRJ(t, Spx);
  if (ty === 'A505') return liveAgi(t, P);
  if (ty === 'BAL') return liveBal(t, P, Spx);
  if (ty === 'MB') return liveMB(t, P, Spx);
  if ((ty === 'ATQ' || ty === 'BLQ') && LIVE.ph === 'reach') {
    if (!seen) { LIVE.hold = null; return liveMsg(liveTip()); }
    const up = Math.min(P[15][1], P[16][1]) < P[0][1] - 0.05 * Spx;
    if (!up) { LIVE.hold = null; return liveMsg('Alcance de pie: quieto, con los pies en el suelo, <b>sube los brazos lo más alto que puedas</b>.'); }
    const W = B.filter(x => x.t > t - 1), rg = f => { const A = W.map(f); return vbPct(A, 0.9) - vbPct(A, 0.1); };   // sin los extremos: aguanta el temblor del detector
    const still = W.length > 5 && rg(x => vbTip(x.P, Spx)) < 0.04 * Spx && rg(x => x.fy) < 0.03 * Spx;
    if (!still) { LIVE.hold = null; return liveMsg('Mantén los brazos arriba, sin moverte…'); }
    LIVE.hold ??= t; const k = Math.min(1, (t - LIVE.hold) / 1);
    if (k < 1) return liveMsg(`Mantén… <i style="width:${Math.round(k * 100)}%"></i>`);
    const a = athlete(), tape = a.reachT > 100 ? a.reachT : 0, med = A => vbPct(A, 0.5);
    const fl = med(W.map(x => x.fy)), tyy = med(W.map(x => vbTip(x.P, Spx))), sp = med(W.map(x => x.sp));
    Object.assign(LIVE, { floor: fl, reachY: tyy, spCal: sp, Scal: tape ? (fl - tyy) / tape * LIVE.Hcm : sp, ph: 'jump', hold: null, B: [] });
    LIVE.reach = tape || (fl - tyy) / sp * LIVE.Hcm;
    if (!tape) { a.reach = Math.round(LIVE.reach); a.u = Date.now(); persist(); }
    navigator.vibrate?.(120);
    liveRes(`${tape ? 'Calibrado con tu alcance de pie medido' : 'Alcance de pie'}<b>${fx(LIVE.reach / 100, 2, 'm')}</b>Ahora puedes saltar`);
    return;
  }
  // salto: el suelo es el de los pies en los últimos 0,6 s (sigue al atleta en la carrera) y se congela al despegar
  const A = LIVE.air, floor = A ? A.floor : vbPct(B.filter(x => x.t > t - 0.6).map(x => x.fy), 0.85), sp = A ? A.sp : Spx, hgt = floor - e.fy;
  LIVE.floor = floor; LIVE.reachY = LIVE.reach && (ty === 'ATQ' || ty === 'BLQ') ? floor - LIVE.reach / LIVE.Hcm * sp : null;
  if (!A && !LIVE.pend) liveMsg(seen || B.length < 3 ? { BLQ: 'Salta a <b>bloquear</b> con los dos brazos arriba.', CMJ: '<b>CMJ</b>: manos en la cintura, baja y salta lo más alto que puedas.', ABK: '<b>Abalakov</b>: baja y salta lo más alto que puedas, <b>con impulso de brazos</b>.', CMJ1: `CMJ con la pierna <b>${LIVE.leg === 'R' ? 'derecha' : 'izquierda'}</b>: manos en la cintura y la otra pierna levantada.` }[ty] ?? 'Haz tu <b>entrada de ataque</b> y salta.' : 'Que se vea todo el cuerpo: pies, cabeza y manos.');
  if (LIVE.pend) { if (t - LIVE.pend.tL >= 0.25) { const Q = LIVE.pend; LIVE.pend = null; liveJump(B, Q); } }   // espera 0,25 s para ver el suelo del aterrizaje
  else if (!A && hgt > 0.04 * sp) LIVE.air = { e0: e, sp, floor };
  else if (A && t - A.e0.t > 1.5) LIVE.air = null;   // demasiado largo: no era un salto
  else if (A && hgt <= 0.015 * sp) { LIVE.air = null; if (t - A.e0.t >= 0.2) LIVE.pend = { ...A, tL: t }; }
}
const liveRes = h => { $('#liveRes').innerHTML = h; $('#liveRes').classList.remove('hide'); say(h, true); };
const liveTip = () => ({ LAND: 'Pon el teléfono fijo, <b>de frente</b>, a 3–4 m y a la altura de la rodilla. Que se vea todo el cuerpo y el cajón.',
  SQ: 'Pon el teléfono fijo, <b>de lado</b>, a la altura de la cadera y a 3–4 m. Que se vea todo el cuerpo.',
  SPR: 'Pon el teléfono fijo, <b>de lado a la carrera</b>, a 8–10 m, de forma que se vean los dos conos. Luego <b>toca la imagen sobre cada cono</b>.',
  RJ: 'Pon el teléfono fijo, <b>de lado</b>, a la altura de la cadera y a 3–4 m. Que se vea todo el cuerpo.',
  A505: 'Pon el teléfono fijo, <b>de lado</b>, a 6–8 m frente a la línea de cronometraje (a 5 m de la de giro). Luego <b>toca la imagen sobre esa línea</b>.',
  BAL: 'Pon el teléfono fijo, <b>de frente</b>, a 3 m y a la altura de la cadera. Que se vea todo el cuerpo.',
  MB: 'Pon el teléfono fijo, <b>de lado</b>, a 3–4 m y a la altura del pecho. Que se vean los brazos enteros.' })[$('#liveType').value] ?? LIVE_CAM;
// ¿es marca personal? (antes de guardar el registro nuevo)
const isPR = (L, v, up) => { const xs = L.map(Number).filter(isFinite); return xs.length > 0 && (up ? v > Math.max(...xs) : v < Math.min(...xs)); };
// Vuelo: primero un corte aproximado con un umbral; después, para que un frame tembloroso no mueva el despegue, se ajusta
// la trayectoria de los pies en los 0,15 s tras despegar (y antes de caer) a h = v·t − g·t²/2 y se despeja cuándo h = 0.
// El suelo del despegue y el del aterrizaje se miden aparte (mediana de los pies apoyados justo antes y justo después).
// ajusta h = v·|t − t0| − g/2·(t − t0)² a los pies en los 0,15 s después (dir 1: despegue) o antes (dir −1: contacto) de t0
function ballFit(B, t0, dir, fl, gpx) {
  const pts = B.filter(x => dir * (x.t - t0) > 0 && dir * (x.t - t0) <= 0.15).map(x => ({ t: x.t, h: fl - x.fr }));
  if (pts.length < 2) return null;
  for (let it = 0; it < 4; it++) {
    const X = pts.map(q => dir * (q.t - t0)), Y = pts.map((q, i) => q.h + gpx / 2 * X[i] ** 2), n = X.length;
    const sx = X.reduce((a, b) => a + b), sy = Y.reduce((a, b) => a + b), sxx = X.reduce((a, b) => a + b * b, 0), sxy = X.reduce((a, b, i) => a + b * Y[i], 0);
    const v = (n * sxy - sx * sy) / (n * sxx - sx * sx), c = (sy - v * sx) / n;
    if (!(v > 0) || !isFinite(c)) return null; t0 -= dir * c / v;
  }
  return t0;
}
function liveJump(B, A) {
  const Spx = A.sp, th = 0.015 * Spx, i0 = B.indexOf(A.e0); if (i0 < 1) return;
  const pre = B.filter(x => x.t >= A.e0.t - 0.3 && x.t < A.e0.t && A.floor - x.fy < 0.04 * Spx);
  const fT = pre.length > 2 ? vbPct(pre.map(x => x.fr), 0.5) : A.floor, fL = vbPct(B.filter(x => x.t >= A.tL).map(x => x.fr), 0.5);
  const hT = x => fT - x.fy, hL = x => fL - x.fy;
  let k = i0; while (k > 0 && hT(B[k]) > th) k--;   // último frame en el suelo
  let m = i0 + 1; while (m < B.length && hL(B[m]) > th) m++;   // primero de vuelta en el suelo
  if (k < 1 || m >= B.length || m <= k + 1) return;
  const cross = (a, b, h) => a.t + (th - h(a)) / (h(b) - h(a)) * (b.t - a.t);
  let tTo = cross(B[k], B[k + 1], hT), tLd = cross(B[m], B[m - 1], hL);
  const gpx = 981 * Spx / LIVE.Hcm, fTo = ballFit(B, tTo, 1, fT, gpx), fLd = ballFit(B, tLd, -1, fL, gpx);
  let T;
  if (fTo != null && fLd != null && Math.abs(fTo - tTo) < 0.08 && Math.abs(fLd - tLd) < 0.08) T = fLd - fTo, tTo = fTo;
  else { T = tLd - tTo; const em = th / Spx * LIVE.Hcm / 100; T += 2 * em / (9.81 * T / 2); }
  if (T < 0.25 || T > 1.3) return;
  const fl = B.slice(k + 1, m), cm = px => px / Spx * LIVE.Hcm, hip = x => vbMid(x.P, 23, 24)[1];
  const top = Math.min(...fl.map(x => vbTip(x.P, Spx))), out = top < 0;
  const dk = Math.abs(Spx / LIVE.Scal - 1), far = dk > 0.12;   // cambió mucho la distancia a la cámara
  const front = vbD(B[k].P[11], B[k].P[12]) / Spx > 0.12;   // hombros anchos en la imagen: cámara de frente
  const g = B.filter(x => x.t <= tTo && x.t >= tTo - 0.8); let vx = 0;
  for (let i = 1; i < g.length; i++) { const j = g.findIndex(x => x.t >= g[i].t - 0.1); if (j < i && g[i].t > g[j].t) vx = Math.max(vx, Math.abs(vbMid(g[i].P, 23, 24)[0] - vbMid(g[j].P, 23, 24)[0]) / (g[i].t - g[j].t)); }
  const kn = Math.min(...g.filter(x => x.t >= tTo - 0.5).map(x => Math.min(angle3(x.P[23], x.P[25], x.P[27]), angle3(x.P[24], x.P[26], x.P[28]))));
  const r = { h: 9.81 * T * T / 8 * 100, ft: T * 1000, reach: cm(fT - top), hipRise: cm(hip(B[k]) - Math.min(...fl.map(hip))), vapp: cm(vx) / 100, knee: isFinite(kn) ? 180 - kn : undefined };
  if (LIVE.reach) r.reachJ = r.reach - LIVE.reach;
  const a = athlete(), ty = $('#liveType').value, j = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), type: ty, load: 0, fps: LIVE.fr?.length, ...r };
  if (ty === 'CMJ1') {   // a una pierna: primero la izquierda, luego la derecha; se guarda el par
    const U = LIVE.uni ??= {}, leg = LIVE.leg ?? 'L'; U[leg] = r.h; LIVE.leg = leg === 'L' ? 'R' : 'L'; navigator.vibrate?.(120);
    if (!(U.L && U.R)) return liveRes(`Pierna ${leg === 'L' ? 'izquierda' : 'derecha'}<b>${fx(r.h, 1, 'cm')}</b>Ahora con la ${leg === 'L' ? 'derecha' : 'izquierda'}`);
    const x = { id: uid(), u: Date.now(), athlete: a.id, date: j.date, test: 'hop', ex: 'cmj1', left: U.L, right: U.R, fps: LIVE.fr?.length }, asy = Math.abs(U.L - U.R) / Math.max(U.L, U.R) * 100;
    db.tests.push(x); persist(); liveKeep({ k: 'test', id: x.id }); LIVE.uni = {}; liveList();
    LIVE.share = { t: 'CMJ a una pierna', v: `${fx(U.L, 1)} / ${fx(U.R, 1)} cm`, s: `Izquierda / derecha · diferencia ${fx(asy, 0, '%')}` };
    return liveRes(`Diferencia entre piernas<b>${fx(asy, 0, '%')}</b>Izq. ${fx(U.L, 1, 'cm')} · der. ${fx(U.R, 1, 'cm')}${asy > 10 ? '<br><svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Más del 10 %: conviene igualarlas antes de volver a competir' : ''}${SHARE_BTN}`);
  }
  const bot = g.reduce((p, x) => hip(x) > hip(p) ? x : p, g[0]), apx = fl.reduce((p, x) => hip(x) < hip(p) ? x : p, fl[0]);
  if (!front && bot && apx) j.sk = [...skOf(bot, Spx), ...skOf(apx, Spx)];   // de frente no se compara la técnica
  const cmj = ty === 'CMJ' || ty === 'ABK';
  if (out || far || cmj) delete j.reach, delete j.reachJ;   // el alcance no vale (o no se mide en el CMJ)
  if (front || cmj) delete j.vapp;   // de frente no se ve la velocidad de la carrera
  if (cmj) delete j.hipRise;
  const pr = isPR(db.jumps.filter(x => x.athlete === a.id && x.type === ty && !(x.load > 0)).map(x => x.h), j.h, true);
  const pvH = db.jumps.filter(x => x.athlete === a.id && x.type === ty && !(x.load > 0)).sort(byDate).at(-1)?.h, dH = r.h - pvH;
  const vsPrev = !pr && isFinite(dH) ? `<span class="${dH >= 0 ? 'up' : 'dn'}">${dH >= 0 ? '+' : '−'}${fx(Math.abs(dH), 1, 'cm')}</span> frente al anterior` : '';
  db.jumps.push(j); persist(); liveKeep({ k: 'jump', id: j.id }); liveList(); navigator.vibrate?.(pr ? [80, 60, 80, 60, 200] : [80, 60, 80]);
  // aporte de los brazos: Abalakov frente al mejor CMJ de los últimos 60 días (suele ser ~10 % más; Harman et al., 1990)
  const cB = Math.max(...db.jumps.filter(x => x.athlete === a.id && x.type === 'CMJ' && !(x.load > 0) && Date.now() - Date.parse(x.date) < 60 * 864e5).map(x => x.h));
  const why = ty === 'ABK' ? (isFinite(cB) ? `Los brazos suman ${fx((r.h - cB) / cB * 100, 0, '%')} sobre tu mejor CMJ (${fx(cB, 1, 'cm')})` : 'Mide también el CMJ con las manos en la cintura para ver cuánto suman los brazos') : ty === 'CMJ' ? '' : out ? 'Las manos salieron del cuadro: aleja la cámara para medir el alcance.' : far ? `Cambiaste tu distancia a la cámara (${Math.round(dk * 100)} %): ponla de lado a la carrera para medir el alcance.` : '';
  const warn = front && !cmj ? '<br>Cámara de frente: el salto puede salir unos cm más bajo. Ponla de lado a la carrera.' : (LIVE.fr?.length ?? 0) < 25 ? '<br>Cámara lenta: menos precisión' : '';
  LIVE.share = { t: { ATQ: 'Salto en el remate', BLQ: 'Salto en el bloqueo', ABK: 'Salto Abalakov' }[ty] ?? 'Salto CMJ', v: fx(r.h, 1, 'cm'), s: [pr ? 'Marca personal' : '', j.reach ? `Alcance ${fx(r.reach / 100, 2, 'm')}` : ''].filter(Boolean).join(' · ') };
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Marca personal!' : 'Salto'}<b>${fx(r.h, 1, 'cm')}</b>${why || (j.reach ? `Alcance ${fx(r.reach / 100, 2, 'm')}${r.reachJ ? ` · ${fx(r.reachJ, 0, 'cm')} sobre tu alcance de pie` : ''}` : vsPrev)}${warn}${SHARE_BTN}`);
}
// ---------- Drop Jump: caída de un cajón, contacto y rebote (de lado) ----------
// RSI = altura del rebote (m) / tiempo de contacto (s). Los cruces del umbral se corrigen por el tiempo que el pie tarda en
// recorrerlo: al caer, a la velocidad de impacto √(2·g·cajón); al despegar, a la de despegue g·T/2.
// ponytail: a 30 fps el contacto (150–300 ms) tiene ±10–15 ms de error; mejor con 60 fps o más.
function liveDJ(t, Spx) {
  const B = LIVE.B, D = LIVE.dj;
  if (!D) {
    liveMsg('Drop Jump: súbete al cajón, de lado a la cámara, <b>déjate caer</b> y rebota lo más rápido y alto que puedas.');
    if (LIVE.ldWait > t) return;
    const W = B.filter(x => x.t > t - 1 && x.t < t - 0.25); if (W.length < 5) return;
    const F = W.map(x => x.fr), lv = vbPct(F, 0.5);
    if (vbPct(F, 0.9) - vbPct(F, 0.1) < 0.03 * Spx && B.at(-1).fr - lv > 0.08 * Spx) LIVE.dj = { t0: t, box: lv, sp: Spx };   // estaba quieto arriba y los pies bajan
    return;
  }
  if (t - D.t0 < 2.2) return liveMsg('Midiendo…');
  LIVE.dj = null; LIVE.ldWait = t + 1;
  const E = B.filter(x => x.t >= D.t0 - 0.1), fL = vbPct(E.map(x => x.fr), 0.85), th = 0.015 * D.sp, h = x => fL - x.fr;
  const i = E.findIndex(x => h(x) <= th); if (i < 1) return;
  let j = i; while (j < E.length && h(E[j]) <= th) j++;
  let k = j; while (k < E.length && h(E[k]) > th) k++;
  if (k >= E.length || j - i < 2) return liveRes('No se pudo medir: repite la caída, con todo el cuerpo a la vista.');
  const cross = (a, b) => a.t + (th - h(a)) / (h(b) - h(a)) * (b.t - a.t);
  const tC = cross(E[i], E[i - 1]), tTo = cross(E[j - 1], E[j]), tLd = cross(E[k], E[k - 1]);
  const thm = th / D.sp * LIVE.Hcm / 100, boxH = (fL - D.box) / D.sp * LIVE.Hcm, gpx = 981 * D.sp / LIVE.Hcm;
  // con el ajuste de trayectoria (caída, despegue y aterrizaje); si no sale, los cruces del umbral corregidos
  const fC = ballFit(E, tC, -1, fL, gpx), fTo = ballFit(E, tTo, 1, fL, gpx), fLd = ballFit(E, tLd, -1, fL, gpx), near = (a, b) => a != null && Math.abs(a - b) < 0.06;
  let T, ct;
  if (near(fC, tC) && near(fTo, tTo) && near(fLd, tLd)) T = fLd - fTo, ct = fTo - fC;
  else { T = tLd - tTo; const vto = 9.81 * T / 2; T += 2 * thm / vto; ct = (tTo - thm / vto) - (tC + thm / Math.sqrt(2 * 9.81 * Math.max(0.05, boxH / 100))); }
  if (T < 0.15 || T > 1.2 || ct < 0.08 || ct > 1) return liveRes('No se pudo medir: repite la caída.');
  const hh = 9.81 * T * T / 8 * 100, rsi = hh / 100 / ct, a = athlete();
  const pr = isPR(db.jumps.filter(x => x.athlete === a.id && x.type === 'DJ' && x.rsi != null).map(x => x.rsi), rsi, true);
  const jj = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), type: 'DJ', load: 0, fps: LIVE.fr?.length, h: hh, ft: T * 1000, ct: ct * 1000, rsi };
  db.jumps.push(jj); persist(); liveKeep({ k: 'jump', id: jj.id }); liveList(); navigator.vibrate?.(pr ? [80, 60, 200] : 120);
  LIVE.share = { t: 'Drop Jump (RSI)', v: fx(rsi, 2), s: `Salto ${fx(hh, 1, 'cm')} · contacto ${fx(ct * 1000, 0, 'ms')}${pr ? ' · Marca personal' : ''}` };
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Marca personal!' : 'RSI'}<b>${fx(rsi, 2)}</b>Salto ${fx(hh, 1, 'cm')} · contacto ${fx(ct * 1000, 0, 'ms')} · cajón ≈ ${fx(boxH, 0, 'cm')}${(LIVE.fr?.length ?? 0) < 50 ? '<br>A menos de 50 fps el contacto es aproximado' : ''}${SHARE_BTN}`);
}
// ---------- aterrizaje: caída desde un cajón, cámara de frente ----------
// KASR (Mizner 2012): separación entre rodillas / separación entre tobillos en el punto más bajo del aterrizaje.
// 1 = rodillas en línea con los tobillos; menos de 1 = las rodillas se van hacia dentro (valgo).
// Ángulo de proyección en el plano frontal (FPPA): positivo si la rodilla cae por dentro de la línea cadera–tobillo.
// ponytail: 2D con una cámara; sirve para seguir al mismo atleta, no es un diagnóstico.
const fppa = (P, h, k, a, mid) => {
  const lx = P[h][0] + (P[a][0] - P[h][0]) * (P[k][1] - P[h][1]) / ((P[a][1] - P[h][1]) || 1);
  return (Math.abs(mid - P[k][0]) < Math.abs(mid - lx) ? 1 : -1) * (180 - angle3(P[h], P[k], P[a]));
};
function liveLand(t, P, Spx) {
  const B = LIVE.B, hy = x => vbMid(x.P, 23, 24)[1];
  if (vbD(P[11], P[12]) / Spx < 0.12) { LIVE.ld = null; return liveMsg('Aterrizaje: ponte <b>de frente</b> a la cámara, con todo el cuerpo a la vista.'); }
  if (!LIVE.ld) liveMsg('Súbete a un cajón de unos 30 cm, <b>déjate caer</b> con los dos pies y salta hacia arriba nada más tocar el suelo.');
  if (LIVE.ldWait > t) return;
  const top = Math.min(...B.filter(x => x.t > t - 0.6).map(hy));   // ventana corta: el vuelo del rebote no cuenta como cajón
  if (!LIVE.ld && hy(B.at(-1)) - top > 0.10 * Spx) LIVE.ld = { t0: t };   // empezó a caer
  if (!LIVE.ld || t - LIVE.ld.t0 < 0.9) return;
  // el punto más bajo de la cadera en los 0,9 s siguientes es el del primer aterrizaje (el rebote cae después)
  const W = B.filter(x => x.t >= LIVE.ld.t0 && x.t <= LIVE.ld.t0 + 0.9); LIVE.ld = null; LIVE.ldWait = t + 1.5;
  const i = W.reduce((b, x, j) => hy(x) > hy(W[b]) ? j : b, 0), S = W.slice(Math.max(0, i - 1), i + 2), med = f => vbPct(S.map(f), 0.5);
  const kasr = med(x => Math.abs(x.P[25][0] - x.P[26][0]) / (Math.abs(x.P[27][0] - x.P[28][0]) || 1));
  const mid = x => (x.P[23][0] + x.P[24][0]) / 2, L = med(x => fppa(x.P, 23, 25, 27, mid(x))), R = med(x => fppa(x.P, 24, 26, 28, mid(x)));
  if (!(kasr > 0 && kasr < 3)) return;
  const a = athlete(), x = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), test: 'kasr', v: kasr, left: L, right: R, fps: LIVE.fr?.length };
  db.tests.push(x); persist(); liveKeep({ k: 'test', id: x.id }); liveList(); navigator.vibrate?.(120);
  liveRes(`Rodillas / tobillos (KASR)<b>${fx(kasr, 2)}</b>${kasr < 0.8 ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Las rodillas se juntan al caer (valgo).' : 'Rodillas alineadas con los tobillos.'}<br>Ángulo frontal: izq. ${fx(L, 0, '°')} · der. ${fx(R, 0, '°')}`);
}
// ---------- sentadillas: repeticiones y velocidad media de la subida ----------
// La barra va sobre los hombros: su velocidad vertical ≈ la de los hombros vistos de lado.
// Pérdida de velocidad en la serie = (mejor − última) / mejor (González-Badillo 2011).
// ponytail: estimación por esqueleto a 30–60 fps; menos precisa que un encoder lineal.
function liveSq(t, Spx) {
  const B = LIVE.B, sy = x => vbMid(x.P, 11, 12)[1], kg = nv('#liveKg'), S = LIVE.sq ??= { st: 'up', reps: [], tl: 0 };
  if (!(kg > 0)) return liveMsg('Escribe abajo el <b>peso de la barra</b> (kg) para empezar.');
  const e = B.at(-1), y = sy(e), top = Math.min(...B.filter(x => x.t > t - 3).map(sy)), cmS = px => px / Spx * LIVE.Hcm / 100;
  if (S.st === 'up') {
    if (S.reps.length >= 2 && t - S.tl > 4) liveSqSave(kg);   // 4 s quieto tras la serie: se guarda sola
    if (y - top > 0.12 * Spx) Object.assign(S, { st: 'down', top0: top, bot: e });
    else if (!S.reps.length) liveMsg('Sentadillas: baja y sube. Cada repetición se cuenta sola; al parar 4 s se guarda la serie.');
  } else if (S.st === 'down') {
    if (y > sy(S.bot)) S.bot = e;
    else if (sy(S.bot) - y > 0.03 * Spx) S.st = 'conc';
    if (t - S.bot.t > 6) S.st = 'up';
  } else if (y - S.top0 < 0.03 * Spx) {   // volvió arriba: repetición completa
    const d = sy(S.bot) - y, v = cmS(d) / (t - S.bot.t); S.st = 'up'; S.tl = t;
    if (sy(S.bot) - S.top0 > 0.15 * Spx && v > 0.05 && v < 3) {
      S.reps.push(v); const best = Math.max(...S.reps), loss = (best - v) / best * 100;
      liveRes(`Repetición ${S.reps.length}<b>${fx(v, 2, 'm/s')}</b>${S.reps.length > 1 ? `Pérdida de velocidad ${fx(loss, 0, '%')}` : 'velocidad media de la subida'}`);
      liveMsg(S.reps.map((x, i) => `${i + 1}: ${fx(x, 2)}`).join(' · '));
    }
  } else if (t - S.bot.t > 6) S.st = 'up';
}
function liveSqSave(kg) {
  const S = LIVE.sq, n = S.reps.length, best = Math.max(...S.reps), loss = (best - S.reps.at(-1)) / best * 100, a = athlete(), base = { u: Date.now(), athlete: a.id, date: new Date().toISOString(), ex: 'Sentadilla', kg, fps: LIVE.fr?.length };
  const pr = isPR(db.tests.filter(x => x.athlete === a.id && x.test === 'vbt' && x.ex === 'Sentadilla' && x.kg === kg).map(x => x.v), best, true);
  const set = { id: uid(), test: 'vbtset', n, v: best, loss: Math.max(0, loss), ...base }, rep = { id: uid(), test: 'vbt', v: best, ...base };
  db.tests.push(set, rep); persist(); liveKeep({ k: 'test', id: set.id, also: rep.id }); LIVE.sq = null; liveList(); navigator.vibrate?.(120);
  // Sentadilla completa (Sánchez-Medina et al., 2017): ~0,55 m/s ≈ 85 % del 1RM (fuerza) y ~0,95 m/s ≈ 60 % (potencia); 1RM a la velocidad mínima
  const f = lvFit(vbtPts(a.id, 'Sentadilla')), at = v => Math.max(0, Math.round((kg + (v - best) / f.b) / 2.5) * 2.5);
  const sug = f ? `<br>Hoy: fuerza (0,55 m/s) <b>${at(0.55)} kg</b> · potencia (0,95 m/s) <b>${at(0.95)} kg</b> · 1RM ≈ ${at(MVT.Sentadilla)} kg` : '<br>Con series de 2 pesos distintos, la app calcula tu 1RM y el peso de hoy para cada objetivo.';
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Mejor velocidad con este peso!' : 'Serie guardada'}<b>${n} rep.</b>Mejor ${fx(best, 2, 'm/s')} · pérdida ${fx(loss, 0, '%')}${sug}`);
}
// ---------- sprint entre dos conos: el tronco cruza la línea de cada cono ----------
// ponytail: el atleta debe correr en el plano de los conos y la cámara quedar perpendicular, lejos (8–10 m) para que la perspectiva no tuerza las líneas.
function liveSpr(t, P) {
  const C = LIVE.cones, d = nv('#liveDist');
  if (!C || C.length < 2) return liveMsg(C?.length ? 'Ahora toca la imagen sobre el <b>segundo cono</b>.' : liveTip());
  if (!(d > 0)) return liveMsg('Escribe abajo la <b>distancia entre los conos</b> (m).');
  const x = (P[11][0] + P[12][0] + P[23][0] + P[24][0]) / 4, S = LIVE.spr ??= {}, p = S.p;
  S.p = { t, x };
  if (!S.tA) liveMsg('Listo: corre pasando por los dos conos.');
  if (!p || t - p.t > 0.2) return;   // hace falta el frame anterior para interpolar el cruce
  const cross = c => (p.x - c) * (x - c) <= 0 && p.x !== x ? p.t + (c - p.x) / (x - p.x) * (t - p.t) : null;
  if (!S.tA) { for (const [i, c] of C.entries()) { const tc = cross(c); if (tc != null) { S.tA = tc; S.b = C[1 - i]; liveMsg('¡Cronometrando!'); } } return; }
  if (t - S.tA > 10) { LIVE.spr = null; return; }
  const tB = cross(S.b); if (tB == null) return;
  const T = tB - S.tA; LIVE.spr = { p: S.p }; if (T < 0.3) return;
  const a = athlete(), pr = isPR(db.tests.filter(y => y.athlete === a.id && y.test === 'chrono' && y.d === d).map(y => y.t), T, false);
  const r = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), test: 'chrono', t: T, n: 1, d, fps: LIVE.fr?.length };
  db.tests.push(r); persist(); liveKeep({ k: 'test', id: r.id }); liveList(); navigator.vibrate?.(pr ? [80, 60, 200] : 120);
  LIVE.share = { t: `Sprint ${fx(d, 1, 'm')}`, v: fx(T, 2, 's'), s: `${fx(d / T * 3.6, 1, 'km/h')} de media${pr ? ' · Marca personal' : ''}` };
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Marca personal!' : `Sprint ${fx(d, 1, 'm')}`}<b>${fx(T, 2, 's')}</b>${fx(d / T * 3.6, 1, 'km/h')} de media${SHARE_BTN}`);
}
// ---------- saltos repetidos 15 s (Bosco 1983), de lado: P = g²·Tv·Tt / (4·n·(Tt − Tv)) ----------
// Cada vuelo: cruce del umbral (1,5 % de la estatura) interpolado, corregido como en el CMJ por el tiempo que tarda el pie en subir el umbral.
function liveRJ(t, Spx) {
  const B = LIVE.B, n = B.length, e = B[n - 1], S = LIVE.rj ??= { st: 'wait', F: [] };
  if (S.st === 'wait') {
    LIVE.floor = vbPct(B.filter(x => x.t > t - 0.6).map(x => x.fy), 0.85);
    if (!(n > 5 && LIVE.floor - e.fy > 0.04 * Spx)) return liveMsg('Saltos repetidos: <b>salta sin parar durante 15 s</b>, manos en la cintura y rodillas casi rectas. Empieza cuando quieras.');
    Object.assign(S, { fl: LIVE.floor, sp: Spx, st: 'gnd' });
  }
  const h = x => S.fl - x.fy, th = 0.015 * S.sp, cr = (a, b) => a.t + (th - h(a)) / (h(b) - h(a)) * (b.t - a.t);
  if (S.st === 'gnd' && h(e) > 2 * th) {   // despegue
    let k = n - 1; while (k > 0 && h(B[k]) > th) k--;
    S.tTo = h(B[k]) <= th ? cr(B[k], B[k + 1]) : B[k].t; S.t0 ??= S.tTo; S.st = 'air';
  } else if (S.st === 'air' && h(e) <= th) {   // aterrizaje
    // despegue y aterrizaje por ajuste de la trayectoria (como en el CMJ); si no se puede, corrección del umbral repartida a los dos lados
    const tL = cr(B[n - 2], e), T0 = tL - S.tTo, gpx = 981 * S.sp / LIVE.Hcm, c = 2 * (th / S.sp * LIVE.Hcm / 100) / (9.81 * T0 / 2);
    const fa = ballFit(B, S.tTo, 1, S.fl, gpx), fb = ballFit(B, tL, -1, S.fl, gpx), fit = fa != null && fb != null && Math.abs(fa - S.tTo) < 0.08 && Math.abs(fb - tL) < 0.08;
    const to = fit ? fa : S.tTo - c / 2, ld = fit ? fb : tL + c / 2;
    S.st = 'gnd'; S.tL = tL; if (T0 > 0.1 && T0 < 1.2) S.F.push({ to, ld, T: ld - to });
  } else if (S.st === 'air' && t - S.tTo > 1.5) { LIVE.rj = null; return; }
  const el = S.t0 == null ? 0 : t - S.t0;
  if (!(S.st === 'gnd' && S.F.length && (el >= 15 || t - S.tL > 1.5))) return liveMsg(`Saltos: <b>${S.F.length}</b> · quedan ${Math.max(0, Math.ceil(15 - el))} s`);
  LIVE.rj = null; const F = S.F, k = F.length;
  if (k < 5) return liveRes('Muy pocos saltos<b>—</b>Haz al menos 5 seguidos, sin pararte');
  const Tv = F.reduce((x, f) => x + f.T, 0), Tt = F[k - 1].ld - F[0].to, hs = F.map(f => 9.81 * f.T ** 2 / 8 * 100), ct = F.slice(1).map((f, i) => f.to - F[i].ld);
  const q = k >= 10 ? 5 : Math.floor(k / 2), a = athlete();
  const j = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), type: 'BOSCO', load: 0, fps: LIVE.fr?.length, n: k, h: mean(hs), ft: mean(F.map(f => f.T)) * 1000,
    ct: mean(ct) * 1000, rsi: mean(hs.slice(1).map((x, i) => x / 100 / ct[i])), pwkg: 9.81 ** 2 * Tv * Tt / (4 * k * (Tt - Tv)), dur: Tt, fatigue: (1 - mean(hs.slice(-q)) / mean(hs.slice(0, q))) * 100 };
  const pr = isPR(db.jumps.filter(x => x.athlete === a.id && x.type === 'BOSCO' && x.pwkg).map(x => x.pwkg), j.pwkg, true);
  db.jumps.push(j); persist(); liveKeep({ k: 'jump', id: j.id }); liveList(); navigator.vibrate?.(pr ? [80, 60, 200] : 120);
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Marca personal!' : 'Saltos repetidos'}<b>${fx(j.pwkg, 1, 'W/kg')}</b>${k} saltos en ${fx(Tt, 1, 's')} · altura media ${fx(j.h, 1, 'cm')} · contacto ${fx(j.ct, 0, 'ms')} · fatiga ${fx(j.fatigue, 0, '%')}`);
}
// ---------- 5-0-5 (de lado): el tronco cruza la línea de cronometraje al ir y al volver ----------
function liveAgi(t, P) {
  const C = LIVE.cones; if (!C?.length) return liveMsg(liveTip());
  const x = (P[11][0] + P[12][0] + P[23][0] + P[24][0]) / 4, S = LIVE.spr ??= {}, p = S.p; S.p = { t, x };
  if (!S.tA) liveMsg('Listo: sal 10 m antes de la línea, gira en la línea de 5 m y vuelve.');
  if (!p || t - p.t > 0.2) return;
  const c = C[0], tc = (p.x - c) * (x - c) <= 0 && p.x !== x ? p.t + (c - p.x) / (x - p.x) * (t - p.t) : null; if (tc == null) return;
  if (!S.tA || tc - S.tA > 8) { S.tA = tc; return liveMsg('¡Cronometrando!'); }
  const T = tc - S.tA; if (T < 1.2) return;   // temblor sobre la línea: un 5-0-5 dura más de ~1,8 s
  LIVE.spr = { p: S.p };
  const a = athlete(), pr = isPR(db.tests.filter(y => y.athlete === a.id && y.test === '505').map(y => y.t), T, false);
  const r = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), test: '505', t: T, fps: LIVE.fr?.length };
  db.tests.push(r); persist(); liveKeep({ k: 'test', id: r.id }); liveList(); navigator.vibrate?.(pr ? [80, 60, 200] : 120);
  LIVE.share = { t: 'Agilidad 5-0-5', v: fx(T, 2, 's'), s: pr ? 'Marca personal' : '' };
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Marca personal!' : '5-0-5'}<b>${fx(T, 2, 's')}</b>ida y vuelta de 5 m con giro${SHARE_BTN}`);
}
// ---------- equilibrio a una pierna, 20 s por pierna (de frente) ----------
// Balanceo = desviación típica de la posición lateral del tronco (media de caderas y hombros) en cm; apoyos = veces que baja el otro pie.
// ponytail: el detector tiembla ~0,5–1 cm, del orden del balanceo de un buen equilibrio; sirve para comparar piernas y fechas con la misma cámara.
function liveBal(t, P, Spx) {
  const S = LIVE.bal ??= { R: {}, n: 0 }, d = P[27][1] - P[28][1];
  const leg = d > 0.06 * Spx ? 'left' : d < -0.06 * Spx ? 'right' : null;   // apoya la pierna cuyo tobillo está más abajo
  const want = S.R.left == null ? 'left' : 'right', nm = want === 'left' ? 'izquierda' : 'derecha';
  if (!S.t0) {
    if (leg !== want) { S.h = null; return liveMsg(`Equilibrio: párate sobre la pierna <b>${nm}</b>, manos en la cintura, y aguanta 20 s.`); }
    S.h ??= t; if (t - S.h < 0.5) return;
    Object.assign(S, { t0: t, xs: [], tch: 0, dn: null });
  }
  S.xs.push((P[11][0] + P[12][0] + P[23][0] + P[24][0]) / 4);
  if (leg !== want) S.dn ??= t; else if (S.dn != null) { if (t - S.dn > 0.15) S.tch++; S.dn = null; }
  const el = t - S.t0;
  if (el < 20) return liveMsg(`Pierna ${nm}: quedan <b>${Math.ceil(20 - el)} s</b>${S.tch ? ` · ${S.tch} apoyo${S.tch > 1 ? 's' : ''}` : ''}`);
  const sd = sdev(S.xs) / Spx * LIVE.Hcm; S.R[want] = sd; S.n += S.tch; S.t0 = S.h = null; navigator.vibrate?.(120);
  if (want === 'left') return liveRes(`Pierna izquierda<b>${fx(sd, 1, 'cm')}</b>de balanceo · ${S.tch} apoyos. Ahora la derecha`);
  const a = athlete(), L = S.R.left, Rr = S.R.right, x = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), test: 'sway', left: L, right: Rr, n: S.n, fps: LIVE.fr?.length };
  LIVE.bal = null; db.tests.push(x); persist(); liveKeep({ k: 'test', id: x.id }); liveList();
  liveRes(`Equilibrio<b>${fx(L, 1)} / ${fx(Rr, 1)} cm</b>balanceo izq. / der. · ${S.n} apoyos${Math.max(L, Rr) / Math.min(L, Rr) > 1.2 ? `<br><svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>La ${L > Rr ? 'izquierda' : 'derecha'} se balancea un 20 % más o más: trabaja su equilibrio` : ''}`);
}
// ---------- balón medicinal (de lado): velocidad máxima de las manos al soltar, que es casi la del balón ----------
// ponytail: el detector no ve el balón; a 30 fps el pico se queda algo corto (mejor con 60 fps).
function liveMB(t, P, Spx) {
  const kg = nv('#liveKg'); if (!(kg > 0)) return liveMsg('Escribe abajo el <b>peso del balón</b> (kg) para empezar.');
  const S = LIVE.mb ??= { W: [], pk: 0 }; S.W.push({ t, w: [(P[15][0] + P[16][0]) / 2, (P[15][1] + P[16][1]) / 2] }); while (S.W[0].t < t - 0.5) S.W.shift();
  const W = S.W, n = W.length; if (n < 4 || t < (S.cool ?? 0)) return;
  const a = W[n - 4], b = W[n - 1], v = Math.hypot(b.w[0] - a.w[0], b.w[1] - a.w[1]) / (b.t - a.t) / Spx * LIVE.Hcm / 100;   // en 3 frames: menos temblor
  if (v > S.pk) Object.assign(S, { pk: v, tp: t }); else if (t - S.tp > 1) S.pk = 0;
  if (!(S.pk > 2.5 && t - S.tp > 0.3 && v < S.pk * 0.4)) return liveMsg('Balón medicinal: lanza <b>hacia delante desde el pecho</b>, con las dos manos y de lado a la cámara.');
  const V = S.pk; Object.assign(S, { pk: 0, cool: t + 2 });
  const at = athlete(), pr = isPR(db.tests.filter(y => y.athlete === at.id && y.test === 'mbt' && y.kg === kg).map(y => y.v), V, true);
  const r = { id: uid(), u: Date.now(), athlete: at.id, date: new Date().toISOString(), test: 'mbt', v: V, kg, fps: LIVE.fr?.length };
  db.tests.push(r); persist(); liveKeep({ k: 'test', id: r.id }); liveList(); navigator.vibrate?.(pr ? [80, 60, 200] : 120);
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Marca personal!' : 'Lanzamiento'}<b>${fx(V, 1, 'm/s')}</b>velocidad de las manos al soltar · balón de ${fx(kg, 1, 'kg')}`);
}
// ---------- voz: lee las instrucciones y los resultados (manos libres) ----------
const VOZ = { on: localStorage.getItem('saltolab_voz') === '1', last: '', t: 0 };
$('#liveVoice').checked = VOZ.on;
$('#liveVoice').onchange = () => { VOZ.on = $('#liveVoice').checked; localStorage.setItem('saltolab_voz', VOZ.on ? '1' : '0'); window.speechSynthesis?.cancel(); if (VOZ.on) say('Voz activada', true); };
function say(h, now) {   // now: los resultados interrumpen; las instrucciones esperan a que termine
  if (!VOZ.on || !window.speechSynthesis || /<i\b/.test(h)) return;   // sin barras de progreso
  let t = h.replace(/<button[^]*?<\/button>/g, '').replace(/<b>/g, ' ').replace(/<br>|<\/b>/g, '. ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  if (/^\d+: /.test(t)) t = t.split(' · ').at(-1).replace(/^\d+: /, '');   // sentadillas: solo la última repetición
  if (!t || (t === VOZ.last && Date.now() - VOZ.t < 8000) || (!now && speechSynthesis.speaking)) return;
  VOZ.last = t; VOZ.t = Date.now(); speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = document.documentElement.lang || 'es'; u.rate = 1.05; speechSynthesis.speak(u);
}
// ---------- clip del intento: los últimos 3,5 s en pequeño (video + esqueleto), solo en memoria ----------
const CLIP_MIME = window.MediaRecorder?.isTypeSupported ? ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) : null;
const liveKeep = x => { LIVE.saved.push(x); liveClip(x.id); };
function liveGrab(t, V, P) {
  if (!CLIP_MIME || t - (LIVE.gt ?? 0) < 1 / 16) return; LIVE.gt = t;   // ~15 fps bastan para ver la técnica
  const vw = V.videoWidth, vh = V.videoHeight, w = 320, h = Math.round(w * vh / vw / 2) * 2, c = LIVE.gc ??= document.createElement('canvas');
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(V, 0, 0, w, h);
  g.setTransform(w / vw, 0, 0, w / vw, 0, 0); liveDraw(g, P, vw, vh);
  const F = LIVE.F ??= []; F.push({ t, im: g.getImageData(0, 0, w, h) }); while (F[0].t < t - 3.5) F.shift();
}
function liveClip(id) {   // se recodifica a tiempo real en un canvas aparte; uno detrás de otro
  const F = (LIVE.F ?? []).slice(); if (!CLIP_MIME || F.length < 10) return;
  LIVE.enc = (LIVE.enc ?? Promise.resolve()).then(() => new Promise(res => {
    const c = Object.assign(document.createElement('canvas'), { width: F[0].im.width, height: F[0].im.height }), g = c.getContext('2d'), ch = [];
    const M = new MediaRecorder(c.captureStream(30), { mimeType: CLIP_MIME, videoBitsPerSecond: 1.5e6 });
    M.ondataavailable = e => e.data.size && ch.push(e.data);
    M.onstop = () => { (LIVE.clips ??= {})[id] = URL.createObjectURL(new Blob(ch, { type: CLIP_MIME.split(';')[0] })); liveList(); res(); };
    M.onerror = res; g.putImageData(F[0].im, 0, 0); M.start();
    let i = 0; const t0 = performance.now();
    const step = () => { const el = F[0].t + (performance.now() - t0) / 1000; while (i < F.length - 1 && F[i + 1].t <= el) i++;
      g.putImageData(F[i].im, 0, 0); setTimeout(i < F.length - 1 ? step : () => M.stop(), i < F.length - 1 ? 33 : 150); };
    step();
  })).catch(() => {});
}
// ---------- técnica: pose de abajo (antes de despegar) y de arriba (vuelo), de lado y a escala de la estatura ----------
const SKJ = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28], SKJ_B = [[1, 2], [1, 3], [3, 5], [2, 4], [4, 6], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12], [0, 1], [0, 2]];
const skOf = (x, Spx) => { const [hx, hy] = vbMid(x.P, 23, 24), d = Math.sign(x.P[31][0] + x.P[32][0] - x.P[29][0] - x.P[30][0]) || 1;   // mirando a la derecha
  return SKJ.flatMap(i => [Math.round((x.P[i][0] - hx) * d / Spx * 1000) / 1000, Math.round((hy - x.P[i][1]) / Spx * 1000) / 1000]); };
function techHtml(j) {
  const L = db.jumps.filter(x => x.athlete === j.athlete && x.type === j.type && x.sk?.length === 52 && x.date < j.date).sort((x, y) => x.date < y.date ? -1 : 1);
  const o = L.filter(x => Date.parse(j.date) - Date.parse(x.date) >= 21 * 864e5).at(-1) ?? L[0];   // de hace 3 semanas o más; si no, el más antiguo
  const pose = (sk, k, col, dash) => { const q = i => [sk[k + i * 2], -sk[k + i * 2 + 1]];
    return SKJ_B.map(([a, b]) => `<line x1="${q(a)[0]}" y1="${q(a)[1]}" x2="${q(b)[0]}" y2="${q(b)[1]}" stroke="${col}" stroke-width=".02" stroke-linecap="round"${dash ? ' stroke-dasharray=".04 .03"' : ''}/>`).join(''); };
  const pan = (k, t) => `<figure style="margin:0;flex:1;text-align:center"><svg viewBox="-0.55 -0.8 1.1 1.4" style="width:100%;max-height:260px">${o ? pose(o.sk, k, '#9fb3ad', true) : ''}${pose(j.sk, k, '#73e2a7')}</svg><figcaption class="mut">${t}</figcaption></figure>`;
  const pt = (sk, i) => [sk[i * 2], sk[i * 2 + 1]];
  const kn = sk => Math.max(180 - angle3(pt(sk, 7), pt(sk, 9), pt(sk, 11)), 180 - angle3(pt(sk, 8), pt(sk, 10), pt(sk, 12)));
  const tr = sk => Math.atan2(Math.abs((sk[2] + sk[4] - sk[14] - sk[16]) / 2), (sk[3] + sk[5] - sk[15] - sk[17]) / 2) * 180 / Math.PI;
  const row = (n, f) => `<tr><td>${n}</td><td><b>${fx(f(j.sk), 0, '°')}</b></td>${o ? `<td>${fx(f(o.sk), 0, '°')}</td>` : ''}</tr>`;
  return `<h2 style="margin:12px 0 4px">Técnica</h2><div style="display:flex;gap:8px">${pan(0, 'Abajo, antes de despegar')}${pan(26, 'Arriba, en el vuelo')}</div>
    <table><thead><tr><th></th><th>Este salto (${fx(j.h, 1, 'cm')})</th>${o ? `<th>${new Date(o.date).toLocaleDateString()} (${fx(o.h, 1, 'cm')})</th>` : ''}</tr></thead>
    <tbody>${row('Flexión de rodilla abajo', kn)}${row('Inclinación del tronco abajo', tr)}</tbody></table>
    <p class="mut" style="margin:6px 0 0">${o ? 'Verde: este salto. Gris punteado: el de esa fecha.' : 'Aún no hay otro salto de este tipo con esqueleto: los próximos se compararán con este.'} Cadera en el centro, a escala de la estatura.</p>`;
}
function liveSee({ s, x }) {
  const u = LIVE.clips?.[s.id];
  $('#lvBody').innerHTML = (u ? `<video src="${u}" controls autoplay loop muted playsinline style="width:100%;border-radius:10px;background:#000"></video><div class="row"><button id="lvShare" style="flex:1">Compartir video</button></div>` : '')
    + (x.sk ? techHtml(x) : '');
  if (u) $('#lvShare').onclick = async () => {
    const b = await (await fetch(u)).blob(), f = new File([b], 'impetu-intento.' + (b.type.includes('mp4') ? 'mp4' : 'webm'), { type: b.type });
    try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f], title: 'Ímpetu' }); } catch (e) { if (e.name === 'AbortError') return; }
    Object.assign(document.createElement('a'), { href: u, download: f.name }).click(); };
  $('#lvDlg').showModal();
}
$('#lvClose').onclick = () => $('#lvDlg').close();
$('#lvDlg').onclose = () => { $('#lvBody').innerHTML = ''; };
// fatiga de la sesión: CMJ de hoy, primer bloque frente al último (bloques separados por 30 min o más; si es uno solo, 3 primeros frente a 3 últimos)
// fiabilidad: en los días con 3 o más CMJ sin carga, variación entre saltos del mismo día (DE intra-sujeto agrupada)
// → cambio mínimo real MDC95 = 1,96·√2·DE (Weir 2005). Un cambio menor puede ser ruido de la medida.
function relOf(aid, ty = 'CMJ') {
  const by = {}; db.jumps.filter(j => j.athlete === aid && j.type === ty && !(j.load > 0)).forEach(j => (by[dayKey(j.date)] ??= []).push(j.h));
  const D = Object.values(by).filter(a => a.length >= 3); if (!D.length) return null;
  const sw = Math.sqrt(mean(D.map(a => sdev(a) ** 2)));
  return { n: D.length, cv: sw / mean(D.flat()) * 100, sem: sw, mdc: 1.96 * Math.SQRT2 * sw };
}
function relTxt(aid) {
  if ($('#liveType').value !== 'CMJ') return '';
  const td = dayKey(Date.now()), H = db.jumps.filter(j => j.athlete === aid && j.type === 'CMJ' && !(j.load > 0) && dayKey(j.date) === td).map(j => j.h), r = relOf(aid);
  if (H.length < 3) return `<p class="mut" style="margin:8px 0 0">Prueba de repetibilidad: haz ${3 - H.length} CMJ más hoy para saber cuánto varía tu medida.</p>`;
  return `<p class="mut" style="margin:8px 0 0">Repetibilidad de hoy: CV ${fx(sdev(H) / mean(H) * 100, 1, '%')} en ${H.length} saltos.${r ? ` Con ${r.n} día${r.n > 1 ? 's' : ''} de datos, un cambio menor de <b>${fx(r.mdc, 1, 'cm')}</b> puede ser solo ruido de la medida.` : ''}</p>`;
}
// modo competencia: con 2 o más atletas en la sesión, ranking en directo de la prueba elegida (se puede proyectar la pantalla)
function liveRank(R, nm) {
  const ty = $('#liveType').value, [ok, val, dec, u, up] = { DJ: [x => x.type === 'DJ', x => x.rsi, 2, '', true], RJ: [x => x.type === 'BOSCO', x => x.pwkg, 1, 'W/kg', true],
    SPR: [x => x.test === 'chrono', x => x.t, 2, 's', false], A505: [x => x.test === '505', x => x.t, 2, 's', false], SQ: [x => x.test === 'vbtset', x => x.v, 2, 'm/s', true],
    MB: [x => x.test === 'mbt', x => x.v, 1, 'm/s', true], LAND: [x => x.test === 'kasr', x => x.v, 2, '', true] }[ty] ?? [x => x.type === ty, x => x.h, 1, 'cm', true];
  const best = {}; R.forEach(({ x }) => { if (!ok(x)) return; const v = val(x); if (isFinite(v) && (best[x.athlete] == null || (up ? v > best[x.athlete] : v < best[x.athlete]))) best[x.athlete] = v; });
  const L = Object.entries(best).sort((a, b) => up ? b[1] - a[1] : a[1] - b[1]); if (L.length < 2) return '';
  const li = L.map(([id, v]) => `<li><b>${esc(nm(id))}</b> ${fx(v, dec, u)}</li>`).join('');
  const fs = $('#rkFs'); if (fs) fs.querySelector('ol').innerHTML = li;   // la pantalla completa se actualiza con cada intento
  LIVE.rk = { li, t: $('#liveType').selectedOptions[0]?.text ?? '' };
  return `<h3 style="margin:10px 0 4px"><svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>Ranking de la sesión <button data-rkfs style="padding:2px 8px;font-size:14px"><svg class="ic t" aria-hidden="true"><use href="#i-expandir"/></svg>Pantalla completa</button></h3><ol style="margin:0;padding-left:24px;font-size:18px">${li}</ol>`;
}
// ranking a pantalla completa para proyectarlo en una TV o una tableta; se cierra con un toque
$('#liveList').addEventListener('click', e => {
  if (!e.target.closest('[data-rkfs]') || !LIVE.rk) return;
  const d = document.createElement('div'); d.id = 'rkFs';
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:var(--bg,#0c1010);color:var(--tx,#fff);padding:4vh 6vw;overflow:auto;cursor:pointer';
  d.innerHTML = `<h1 style="font-size:6vh;margin:0 0 2vh"><svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>${esc(LIVE.rk.t)}</h1><ol style="font-size:5.5vh;line-height:1.35;margin:0;padding-left:1.4em">${LIVE.rk.li}</ol><p style="opacity:.6;font-size:2.2vh;margin-top:3vh">Toca para cerrar</p>`;
  d.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); d.remove(); };
  document.body.append(d); d.requestFullscreen?.().catch(() => {});
});
function sessFat(aid) {
  const td = dayKey(Date.now()), J = db.jumps.filter(j => j.athlete === aid && j.type === 'CMJ' && !(j.load > 0) && dayKey(j.date) === td).sort((x, y) => x.date < y.date ? -1 : 1);
  const G = []; J.forEach((j, i) => { if (!i || Date.parse(j.date) - Date.parse(J[i - 1].date) >= 30 * 6e4) G.push([]); G.at(-1).push(j.h); });
  const [A, Z, lab] = G.length > 1 ? [G[0], G.at(-1), 'primer bloque → último bloque'] : J.length >= 6 ? [G[0].slice(0, 3), G[0].slice(-3), '3 primeros → 3 últimos'] : [];
  if (!A) return '';
  const a = mean(A), z = mean(Z), d = (z - a) / a * 100;
  return `<p class="mut" style="margin:8px 0 0">CMJ de hoy (${lab}): ${fx(a, 1, 'cm')} → <b>${fx(z, 1, 'cm')}</b> (${d > 0 ? '+' : ''}${fx(d, 1, '%')}). `
    + (d < -5 ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Bajó más que la variación normal entre saltos (≈3–5 %): señal de fatiga. Baja la intensidad o termina la parte de potencia.' : d > 5 ? 'Subió: el calentamiento funcionó.' : 'Estable: dentro de la variación normal.') + '</p>';
}
function liveList() {
  const R = LIVE.saved.map(s => ({ s, x: (s.k === 'jump' ? db.jumps : db.tests).find(y => y.id === s.id) })).filter(r => r.x).reverse();
  const multi = new Set(R.map(r => r.x.athlete)).size > 1, nm = id => db.athletes.find(a => a.id === id)?.name ?? '';
  const row = ({ s, x }) => s.k === 'jump' ? [{ ATQ: 'Remate', BLQ: 'Bloqueo', DJ: 'Drop Jump', BOSCO: 'Saltos 15 s', ABK: 'Abalakov' }[x.type] ?? x.type, x.type === 'BOSCO' ? fx(x.pwkg, 1, 'W/kg') : fx(x.h, 1, 'cm'),
      x.type === 'BOSCO' ? `${x.n} saltos · altura media ${fx(x.h, 1, 'cm')} · fatiga ${fx(x.fatigue, 0, '%')}` : x.type === 'DJ' ? `RSI ${fx(x.rsi, 2)} · contacto ${fx(x.ct, 0, 'ms')}` : x.reach ? `alcance ${fx(x.reach / 100, 2, 'm')}${x.reachJ ? ` (${fx(x.reachJ, 0, 'cm')} sobre el de pie)` : ''}` : '']
    : x.test === 'hop' ? ['CMJ a una pierna', `${fx(x.left, 1)} / ${fx(x.right, 1)} cm`, `izq. / der. · diferencia ${fx(Math.abs(x.left - x.right) / Math.max(x.left, x.right) * 100, 0, '%')}`]
    : x.test === 'kasr' ? ['Aterrizaje', `KASR ${fx(x.v, 2)}`, `ángulo izq. ${fx(x.left, 0, '°')} · der. ${fx(x.right, 0, '°')}`]
    : x.test === 'vbtset' ? ['Sentadillas', fx(x.v, 2, 'm/s'), `${x.n} rep. · pérdida ${fx(x.loss, 0, '%')} · ${fx(x.kg, 1, 'kg')}`]
    : x.test === '505' ? ['5-0-5', fx(x.t, 2, 's'), 'ida y vuelta de 5 m']
    : x.test === 'sway' ? ['Equilibrio', `${fx(x.left, 1)} / ${fx(x.right, 1)} cm`, `balanceo izq. / der. · ${x.n} apoyos`]
    : x.test === 'mbt' ? ['Balón medicinal', fx(x.v, 1, 'm/s'), `balón de ${fx(x.kg, 1, 'kg')}`]
    : ['Sprint', fx(x.t, 2, 's'), `${fx(x.d, 1, 'm')} · ${fx(x.d / x.t * 3.6, 1, 'km/h')}`];
  $('#liveList').innerHTML = (R.length ? `<table><thead><tr><th>Prueba</th><th>Resultado</th><th>Detalle</th><th></th></tr></thead><tbody>${R.map((r, i) => { const [a, b, c] = row(r);
    return `<tr><td>${multi ? `<b>${esc(nm(r.x.athlete))}</b><br>` : ''}${esc(a)}</td><td><b>${b}</b></td><td>${c}</td><td style="white-space:nowrap">${LIVE.clips?.[r.s.id] || r.x.sk ? `<button data-lvsee="${i}" style="padding:2px 8px" aria-label="Ver el intento">▶</button> ` : ''}<button data-lvdel="${i}" style="padding:2px 8px" aria-label="Borrar este registro">✕</button></td></tr>`; }).join('')}</tbody></table>`
    : '<p class="mut" style="margin:6px 0 0">Cada medida se guarda sola. Si alguna salió mal, bórrala aquí.</p>') + liveRank(R, nm) + sessFat(athlete().id) + relTxt(athlete().id);
  $$('[data-lvsee]').forEach(b => b.onclick = () => liveSee(R[+b.dataset.lvsee]));
  $$('[data-lvdel]').forEach(b => b.onclick = () => { const { s } = R[+b.dataset.lvdel], L = s.k === 'jump' ? db.jumps : db.tests;
    [s.id, s.also].filter(Boolean).forEach(id => { const i = L.findIndex(x => x.id === id); if (i >= 0) { L.splice(i, 1); db.deleted.push({ id, kind: s.k, u: Date.now() }); } });
    LIVE.saved.splice(LIVE.saved.indexOf(s), 1); persist(); liveList(); });
}
// dibuja el esqueleto del frame que se ve, el suelo y la altura máxima de la mano
function vbDraw() {
  if (!VB.on || !VB.res || pose.on || ang.on || det.wait) return;
  const f = frame(); let k0 = null; for (const k of VB.F.keys()) if (VB.F.get(k) && Math.abs(k - f) <= Math.max(1, Math.round(fps() / 30)) && (k0 == null || Math.abs(k - f) < Math.abs(k0 - f))) k0 = k;
  angC.classList.remove('hide');
  const r = angC.getBoundingClientRect(), vr = v.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  angC.width = r.width * dpr; angC.height = r.height * dpr; const g = angC.getContext('2d'); g.scale(dpr, dpr);
  const vw = v.videoWidth, vh = v.videoHeight, k = Math.min(vr.width / vw, vr.height / vh), ox = vr.left - r.left + (vr.width - vw * k) / 2, oy = vr.top - r.top + (vr.height - vh * k) / 2;
  const X = x => ox + x * k, Y = y => oy + y * k, R = VB.res;
  g.setLineDash([6, 5]); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(X(0), Y(R.floor)); g.lineTo(X(vw), Y(R.floor)); g.stroke();
  g.strokeStyle = '#ffb547'; g.beginPath(); g.moveTo(X(0), Y(R.top)); g.lineTo(X(vw), Y(R.top)); g.stroke(); g.setLineDash([]);
  g.font = 'bold 15px system-ui'; g.lineWidth = 4; g.strokeStyle = '#000'; g.fillStyle = '#ffb547';
  const lab = `Alcance ${fx(R.reach / 100, 2, 'm')}`; g.strokeText(lab, X(8), Y(R.top) - 6); g.fillText(lab, X(8), Y(R.top) - 6);
  const P = k0 != null && VB.F.get(k0); if (!P || TRK.on) return;   // con el seguimiento encendido, el esqueleto lo dibuja él en el frame exacto
  g.lineWidth = 4; g.strokeStyle = '#73e2a7'; g.lineCap = 'round';
  [...POSE_LINES, [0, 11], [0, 12]].forEach(([a, b]) => { g.beginPath(); g.moveTo(X(P[a][0]), Y(P[a][1])); g.lineTo(X(P[b][0]), Y(P[b][1])); g.stroke(); });
  g.fillStyle = '#ffb547'; [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].forEach(i => { g.beginPath(); g.arc(X(P[i][0]), Y(P[i][1]), 4, 0, 7); g.fill(); });
}
v.addEventListener('seeked', vbDraw); v.addEventListener('timeupdate', vbDraw); addEventListener('resize', vbDraw);

// ---------- sprint ----------
let currentSprint = null;
let currentTest = null;
// perfil carga-velocidad: regresión lineal y 1RM = carga a la velocidad mínima del ejercicio
const MVT = { 'Sentadilla': 0.3, 'Press banca': 0.17, 'Peso muerto': 0.15, 'Hip thrust': 0.25, 'Otro': 0.3 };
// recta carga-velocidad; con la del día (peso y velocidad de hoy) se mueve en paralelo: el peso para una velocidad objetivo es el de hoy
const lvFit = pts => {
  if (new Set(pts.map(p => p[0])).size < 2) return null;
  const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  const b = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  return b < 0 ? { a: my - b * mx, b } : null;
};
const vbtPts = (aid, ex) => db.tests.filter(x => x.athlete === aid && x.test === 'vbt' && x.ex === ex && Date.now() - Date.parse(x.date) < 60 * 864e5).map(x => [x.kg, x.v]);
const lv1RM = (pts, mvt) => {
  if (new Set(pts.map(p => p[0])).size < 2) return NaN;
  const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  const b = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0), a = my - b * mx;
  return b < 0 ? (mvt - a) / b : NaN;
};
function vbt1RM(aid, ex, extra) {
  const pts = db.tests.filter(x => x.athlete === aid && x.test === 'vbt' && x.ex === ex && Date.now() - Date.parse(x.date) < 60 * 864e5).map(x => [x.kg, x.v]);
  if (extra) pts.push(extra);
  return lv1RM(pts, MVT[ex] ?? 0.3);
}
const strideStats = (frames, fpsv, d) => { const t = (frames.at(-1) - frames[0]) / fpsv, steps = frames.length - 1;
  return { t, n: frames.length, freq: steps / t, len: d / steps, v: d / t }; };
function calcTest(tt) {
  currentTest = null;
  if (sTest() === 'stride') {
    const d = nv('#strD'), ok = sMulti.length >= 3 && d > 0, r = ok ? strideStats(sMulti, fps(), d) : null;
    if (ok) currentTest = { test: 'stride', t: r.t, n: r.n, d, freq: r.freq, len: r.len };
    $('#splits').innerHTML = ok ? `<tr><td>Frecuencia</td><td><b>${fx(r.freq, 2, 'pasos/s')}</b></td><td>Amplitud</td><td><b>${fx(r.len, 2, 'm')}</b></td></tr>
      <tr><td>Velocidad</td><td>${fx(r.v, 2, 'm/s')}</td><td>${fx(r.v * 3.6, 1, 'km/h')}</td><td>${r.n - 1} pasos</td></tr>`
      : `<tr><td colspan="4" class="mut">Marca al menos 3 apoyos (${sMulti.length} marcados) y escribe la distancia.</td></tr>`;
    return;
  }
  if (sTest() === 'gct') {
    const f = fps(), ct = [], ft = [];
    for (let i = 0; i + 1 < sMulti.length; i += 2) { ct.push(contactT(sMulti[i], sMulti[i + 1], f)); if (sMulti[i + 2] != null) ft.push(flightT(sMulti[i + 1], sMulti[i + 2], f)); }
    const mean = a => a.reduce((s, x) => s + x, 0) / a.length, ok = ct.length >= 1;
    if (ok) currentTest = { test: 'gct', n: ct.length, ct: mean(ct), ft: ft.length ? mean(ft) : undefined };
    $('#splits').innerHTML = ok ? ct.map((c, i) => `<tr><td>Paso ${i + 1}</td><td>contacto <b>${fx(c * 1000, 0, 'ms')}</b></td><td colspan="2">${ft[i] != null ? 'vuelo ' + fx(ft[i] * 1000, 0, 'ms') : ''}</td></tr>`).join('')
      + `<tr><td>Promedio</td><td><b>${fx(mean(ct) * 1000, 0, 'ms')}</b></td><td colspan="2">${ft.length ? 'vuelo ' + fx(mean(ft) * 1000, 0, 'ms') : ''}</td></tr>`
      : `<tr><td colspan="4" class="mut">Marca el apoyo y el despegue de al menos un paso (${sMulti.length} marcas).${fps() < 120 ? ' Usa 120 fps o más para que sea preciso.' : ''}</td></tr>`;
    return;
  }
  if (sTest() === 'vbtset') {
    const kg = nv('#vbtKg'), typed = nv('#vbtRom'), ex = $('#vbtEx').value, f = fps(), vs = [], rs = [];
    const meas = sRom.length * 2 === sMulti.length - sMulti.length % 2 && sRom.every(x => x > 0);   // recorridos medidos en el video
    for (let i = 0; i + 1 < sMulti.length; i += 2) { const rc = meas ? sRom[i / 2] : typed; rs.push(rc); vs.push(rc / 100 / ((sMulti[i + 1] - sMulti[i]) / f)); }
    const rom = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : typed;
    const best = Math.max(...vs), loss = (best - vs.at(-1)) / best * 100, ok = vs.length >= 2 && kg > 0 && rom > 0;
    if (ok) currentTest = { test: 'vbtset', ex, kg, rom, n: vs.length, v: best, loss, t: (sMulti.at(-1) - sMulti[0]) / f };
    $('#splits').innerHTML = ok ? vs.map((v, i) => `<tr><td>Rep ${i + 1}</td><td><b>${fx(v, 2, 'm/s')}</b></td><td>${v === best ? 'la más rápida' : '−' + fx((best - v) / best * 100, 0, '%')}</td><td class="mut">${meas ? fx(rs[i], 1, 'cm') : ''}</td></tr>`).join('')
      + `<tr><td colspan="4" class="mut">${meas ? `Recorrido medido en el video en cada repetición (disco de ${$('#vbtPlate').value} cm).` : `Recorrido fijo de ${typed} cm: usa «Detectar repeticiones» para medirlo en cada una.`}</td></tr>`
      + `<tr><td>Pérdida de velocidad</td><td><b>${fx(loss, 1, '%')}</b></td><td colspan="2" class="mut">${loss <= 25 ? 'Cerca del 20 %: mejora la fuerza igual que con 40 %, con menos fatiga y más mejora del salto (Pareja-Blanco 2017).'
        : loss >= 35 ? 'Cerca del 40 %: más hipertrofia, pero menos mejora del salto y más fatiga (Pareja-Blanco 2017).' : 'Entre 25 y 35 %: zona intermedia.'}</td></tr>`
      : `<tr><td colspan="4" class="mut">Marca inicio y final de la subida en cada repetición (al menos 2 reps; llevas ${vs.length}) y escribe la carga y el recorrido.</td></tr>`;
    return;
  }
  if (sTest() === 'vbt') {
    const ok = sMarks[0] != null && sMarks.end > sMarks[0], t = ok ? (sMarks.end - sMarks[0]) / fps() : NaN;
    const meas = sRom.length === 1 && sRom[0] > 0, rom = meas ? sRom[0] : nv('#vbtRom'), vel = rom / 100 / t, kg = nv('#vbtKg'), ex = $('#vbtEx').value;
    if (ok && kg && rom) currentTest = { test: 'vbt', t, kg, rom, v: vel, ex };
    const rm = currentTest ? vbt1RM(athlete().id, ex, [kg, vel]) : NaN;
    $('#splits').innerHTML = currentTest ? `<tr><td>Velocidad media</td><td><b>${fx(vel, 2, 'm/s')}</b></td><td>Tiempo</td><td>${fx(t, 2, 's')}</td></tr>
      <tr><td>1RM estimado</td><td colspan="3"><b>${isFinite(rm) ? fx(rm, 1, 'kg') : '—'}</b> <span class="mut">${isFinite(rm) ? '(perfil carga-velocidad de los últimos 60 días)' : 'guarda series con al menos 2 cargas distintas'}</span></td></tr>
      <tr><td colspan="4" class="mut">${meas ? `Recorrido medido en el video: ${fx(rom, 1, 'cm')} (disco de ${$('#vbtPlate').value} cm).` : `Recorrido fijo de ${rom} cm: usa «Detectar subida» para medirlo en el video.`}</td></tr>`
      : `<tr><td colspan="4" class="mut">Marca «Inicio subida» y «Final subida» y escribe la carga y el recorrido.</td></tr>`;
    return;
  }
  const ok = sMarks[0] != null && sMarks.end > sMarks[0], tm = ok ? (sMarks.end - sMarks[0]) / fps() : NaN;
  const e = +$('#parE').value || 0, D = +$('#parD').value || 0, par = e !== 0 && D > 0, k = sTest();
  // Sprint lanzado: el paralaje escala igual las dos marcas, así que el atleta recorre 10·(D + e)/D m;
  // a velocidad máxima (constante) el tiempo de 10 m reales es tm·D/(D + e).
  const t = k === 'flying' && par ? tm * D / (D + e) : tm;
  // 5-0-5: los dos cruces se ven en el mismo punto, desplazado X·e/D de la línea → el tramo mide 10 ± 2·X·e/D m.
  // No se corrige con una fórmula (la velocidad cambia en el giro): la solución exacta es poner la cámara frente a la línea.
  const sh = k === '505' && par ? Math.abs(+$('#parX').value || 0) * e / D : 0;
  if (ok) currentTest = { test: k, t };
  const note = !ok ? '' : `<tr><td colspan="4" class="mut">Margen por la resolución del video (${fps()} fps): ± ${(1 / fps()).toFixed(3)} s.`
    + (k === 'flying' && par ? ` Corregido por paralaje: el atleta recorrió ${(10 * (D + e) / D).toFixed(2)} m entre las marcas (medido: ${tm.toFixed(3)} s).` : '')
    + (sh >= 0.05 ? ` <svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Paralaje: cada cruce se ve desplazado ${sh.toFixed(2)} m, así que el tiempo corresponde a unos 10 ± ${(2 * sh).toFixed(1)} m. Pon la cámara justo frente a la línea de cronometraje: así el desfase es 0.` : '')
    + '</td></tr>';
  $('#splits').innerHTML = ok ? `<tr><td>${tt.name}</td><td><b>${t.toFixed(2)} s</b></td><td>${k === 'flying' ? (36 / t).toFixed(1) + ' km/h' : ''}</td>
    <td>${(tt.d / t).toFixed(2)} m/s</td></tr>` + note : `<tr><td colspan="4" class="mut">Marca «${tt.a}» y «${tt.b}»</td></tr>`;
}
function calcSprint() {
  currentSprint = null;
  const tt = TESTS[sTest()]; if (tt) { $('#sBig').classList.add('hide'); resCtx($('#sCtx'), { v: NaN }); return calcTest(tt); }
  const ds = Object.keys(sMarks).map(Number).filter(d => d > 0 && sMarks[0] != null && sMarks[d] > sMarks[0]).sort((a, b) => a - b);
  const tm = ds.map(d => (sMarks[d] - sMarks[0]) / fps());   // tiempos medidos al alinearse con cada cono
  const e = +$('#parE').value || 0, D = +$('#parD').value || 0, C = $('#parC').value === '' ? (ds.at(-1) ?? 0) / 2 : +$('#parC').value;
  const corr = e !== 0 && D > 0, dx = ds.map(d => parallaxD(d, e, D, C));   // dónde estaba de verdad el atleta
  const fit = ds.length >= 2 ? fitSprint(tm, dx) : null;
  const ts = corr && fit ? ds.map(d => sprintT(d, fit)) : tm;   // con paralaje: tiempo del modelo en cada marca real
  const res = fit ? tm.map((t, i) => sprintX(t, fit) - dx[i]) : [];   // residuo del ajuste (m)
  const worst = res.length >= 3 ? res.reduce((w, x, i) => Math.abs(x) > Math.abs(res[w]) ? i : w, 0) : -1;
  // ponytail: 0,2 m ≈ 25 ms a 8 m/s, más que un error normal de marcado; umbral fijo, no estadístico
  const bad = worst >= 0 && Math.abs(res[worst]) > 0.2;
  $('#splits').innerHTML = ds.map((d, i) => {
    const dt = ts[i] - (ts[i - 1] ?? 0), dd = d - (ds[i - 1] ?? 0);
    return `<tr${bad && i === worst ? ' style="color:var(--bad, #c0392b)"' : ''}><td>${d} m${bad && i === worst ? ' <svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>' : ''}</td><td><b>${ts[i].toFixed(2)} s</b></td><td>${dt.toFixed(2)} s</td><td>${(dd / dt).toFixed(2)} m/s</td></tr>`;
  }).join('') + (ds.length ? `<tr><td colspan="4" class="mut">Margen por la resolución del video (${fps()} fps): ± ${(1 / fps()).toFixed(3)} s por parcial.`
    + (corr ? ` Tiempos corregidos por paralaje (conos ${e} m por delante del carril).` : '')
    + (ds.length === 2 ? ' Con solo 2 distancias el ajuste pasa justo por los puntos y no detecta errores de marcado: usa 4–5 distancias.'
      : res.length >= 3 ? ` Ajuste del modelo: error medio ± ${Math.sqrt(res.reduce((s, x) => s + x * x, 0) / res.length).toFixed(2)} m.`
        + (bad ? ` El parcial de ${ds[worst]} m se desvía ${Math.abs(res[worst]).toFixed(2)} m: revisa esa marca.` : '') : '')
    + '</td></tr>' : '<tr><td colspan="4" class="mut">Marca la salida y las distancias</td></tr>');
  let r = null;
  if (fit) {
    const a = athlete();
    r = { ...fit, ...sprintProfile(fit, a.kg, (a.cm ?? 175) / 100, airRho(+$('#airAlt').value || 0, $('#airT').value === '' ? 20 : +$('#airT').value)) };
    r.d = ds.at(-1);
    r.opt = optimalSprint(r.Pmax, r.km, r.d);
    r.tModel = sprintTime(r.F0, r.V0, r.km, r.d);
    r.ratio = r.Sfv / r.opt.Sfv; r.FVimb = 100 * Math.abs(1 - r.ratio);
    currentSprint = { ...r, opt: undefined, splits: ds.map((d, i) => [d, ts[i]]) };
  }
  sprintCtx(ds, ts);
  showSprint(r);
}
function showSprint(r) {
  $('#sF0').textContent = r ? r.F0.toFixed(2) + ' N/kg' : '—';
  $('#sV0').textContent = r ? r.V0.toFixed(2) + ' m/s' : '—';
  $('#sP').textContent = r ? r.Pmax.toFixed(1) + ' W/kg' : '—';
  $('#sVmax').textContent = r ? r.vmax.toFixed(2) + ' m/s' : '—';
  $('#sS').textContent = r ? r.Sfv.toFixed(2) : '—';
  $('#sD').textContent = r ? `(${r.d} m)` : '';
  $('#sSo').textContent = r ? r.opt.Sfv.toFixed(2) : '—';
  $('#sImb').textContent = r ? r.FVimb.toFixed(0) + ' %' : '—';
  $('#sTo').textContent = r ? `${r.opt.t.toFixed(2)} s (−${(r.tModel - r.opt.t).toFixed(2)})` : '—';
  $('#sDx').innerHTML = r ? diagnosis(r.FVimb, r.ratio,
    'sprints resistidos pesados (trineo, cuestas), fuerza máxima.',
    'sprints de velocidad máxima, asistidos o con salida lanzada.') : '';
  $('#sPlot').innerHTML = r ? plot([], r.F0, r.V0, 'Velocidad (m/s)', 'Fuerza (N/kg)', r.opt) : '';
}
$('#saveSprint').onclick = () => {
  if (TESTS[sTest()]) {
    if (!currentTest) return alert('Completa las marcas y los datos del test');
    db.tests.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), fps: fps(), ...currentTest });
    return persist(), refresh();
  }
  if (!currentSprint) return alert('Marca la salida y al menos 2 distancias');
  const sp = { id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), fps: fps(), ...currentSprint };
  resSavedId = sp.id; db.sprints.push(sp);
  persist(); refresh();
  if ($('#sCtx .rc.pr')) { navigator.vibrate?.([40, 50, 40, 50, 160]); destello($('#sBig')); } else sonido('guardado');
};

// ---------- perfil F-V vertical ----------
$('#hpo').onchange = () => { Object.assign(athlete(), { hpo: +$('#hpo').value, u: Date.now() }); persist(); refresh(); };
$('#fvType').onchange = refresh;
function calcFV() {
  const a = athlete();
  $('#hpo').value = a.hpo ?? '';
  const best = {};
  db.jumps.filter(j => j.athlete === a.id && j.type === $('#fvType').value)
    .forEach(j => { const l = j.load ?? 0; if (!best[l] || j.h > best[l].h) best[l] = { load: l, h: j.h }; });
  const rows = Object.values(best).sort((x, y) => x.load - y.load);
  let r = null, msg = '';
  if (!a.hpo) msg = 'Ingresa la distancia de empuje hpo.';
  else if (rows.length < 2) msg = `Necesitas saltos ${$('#fvType').value} con al menos 2 cargas distintas (tienes ${rows.length}).`;
  else r = jumpProfile(rows, a.kg, a.hpo / 100);
  $('#fvRows').innerHTML = rows.map((row, i) => `<tr><td>${row.load} kg</td><td>${row.h.toFixed(1)} cm</td>
    <td>${r ? r.pts[i].F.toFixed(1) + ' N/kg' : '—'}</td><td>${r ? r.pts[i].v.toFixed(2) + ' m/s' : '—'}</td></tr>`).join('')
    || '<tr><td colspan="4" class="mut">Sin saltos de este tipo</td></tr>';
  $('#vF0').textContent = r ? r.F0.toFixed(1) + ' N/kg' : '—';
  $('#vV0').textContent = r ? r.V0.toFixed(2) + ' m/s' : '—';
  $('#vP').textContent = r ? r.Pmax.toFixed(1) + ' W/kg' : '—';
  $('#vS').textContent = r ? r.Sfv.toFixed(1) : '—';
  $('#vSo').textContent = r ? r.opt.Sfv.toFixed(1) : '—';
  $('#vImb').textContent = r ? r.FVimb.toFixed(0) + ' %' : '—';
  $('#vH').textContent = r ? (r.hTheo * 100).toFixed(1) + ' cm' : '—';
  $('#vHo').textContent = r ? `${(r.opt.h * 100).toFixed(1)} cm (+${((r.opt.h - r.hTheo) * 100).toFixed(1)})` : '—';
  $('#fvDx').innerHTML = r ? diagnosis(r.FVimb, r.ratio,
    'prioriza cargas altas (sentadilla pesada, >80 % 1RM).',
    'prioriza saltos sin carga o asistidos, pliometría.') : '';
  $('#fvMsg').textContent = r ? `R² = ${r.r2.toFixed(3)}${r.r2 < 0.95 ? ' · ajuste pobre, revisa los saltos' : ''}` : msg;
  $('#fvPlot').innerHTML = r ? plot(r.pts.map(p => [p.v, p.F]), r.F0, r.V0, 'Velocidad (m/s)', 'Fuerza (N/kg)', r.opt) : '';
}

// gráfico F-V: recta de F0 a V0 + puntos medidos
function plot(pts, F0, V0, xl, yl, opt) {
  const W = 320, H = 200, p = 34, mx = Math.max(V0, opt?.V0 ?? 0) * 1.05, my = Math.max(F0, opt?.F0 ?? 0) * 1.1;
  const X = x => p + x / mx * (W - p - 8), Y = y => H - p - y / my * (H - p - 8);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:440px;margin-top:12px">
    <line x1="${p}" y1="${H - p}" x2="${W - 4}" y2="${H - p}" stroke="#2b3834"/>
    <line x1="${p}" y1="4" x2="${p}" y2="${H - p}" stroke="#2b3834"/>
    <line x1="${X(0)}" y1="${Y(F0)}" x2="${X(V0)}" y2="${Y(0)}" stroke="#73e2a7" stroke-width="2"/>
    ${opt ? `<line x1="${X(0)}" y1="${Y(opt.F0)}" x2="${X(opt.V0)}" y2="${Y(0)}" stroke="#ffb547" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${W - 8}" y="16" text-anchor="end" style="fill:#ffb547">- - óptimo</text>` : ''}
    ${pts.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="#e8eaf0"/>`).join('')}
    <text x="${p + 4}" y="${Y(F0) - 4}">F0 ${F0.toFixed(1)}</text>
    <text x="${X(V0) - 40}" y="${H - p - 6}">V0 ${V0.toFixed(2)}</text>
    <text x="${W / 2}" y="${H - 8}" text-anchor="middle">${xl}</text>
    <text x="12" y="${H / 2}" transform="rotate(-90 12 ${H / 2})" text-anchor="middle">${yl}</text></svg>`;
}

// ---------- historiales ----------
const noteOf = id => db.notes.filter(n => n.ref === id);
const cmBtn = id => localStorage.getItem('saltolab_perfil') === 'coach' && id ? `<button data-cm="${esc(id)}" title="Comentar al atleta" aria-label="Comentar al atleta" style="padding:2px 8px${noteOf(id).length ? ';border-color:var(--acc);color:var(--acc)' : ''}"><svg class="ic t" aria-hidden="true"><use href="#i-coment"/></svg></button> ` : '';
function refDesc(id) {
  const j = db.jumps.find(x => x.id === id); if (j) return `salto ${j.type} del ${new Date(j.date).toLocaleDateString()} (${j.h.toFixed(1)} cm)`;
  const s = db.sprints.find(x => x.id === id); if (s) return `sprint del ${new Date(s.date).toLocaleDateString()} (${s.splits.at(-1)[0]} m en ${s.splits.at(-1)[1].toFixed(2)} s)`;
  const t = db.tests.find(x => x.id === id); if (t) return `${testName(t)} del ${new Date(t.date).toLocaleDateString()}`;
  const v = db.videos.find(x => x.id === id); if (v) return `vídeo del ${new Date(v.date).toLocaleDateString()}`;
  return 'una medición';
}
function jDeslizar(H) {   // arrastrar a la izquierda abre «Borrar»; tocar fuera o arrastrar a la derecha lo cierra
  if (H._ok) return; H._ok = 1;
  let g = null;
  const cierra = ex => H.querySelectorAll('.jRow.abierta').forEach(r => r !== ex && r.classList.remove('abierta'));
  H.addEventListener('pointerdown', e => { const r = e.target.closest('.jRow'); if (!r || e.target.closest('button')) return;
    g = { r, x: e.clientX, y: e.clientY, dx: 0, on: r.classList.contains('abierta'), lock: 0 }; });
  H.addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.lock) { if (Math.hypot(dx, dy) < 8) return; g.lock = Math.abs(dx) > Math.abs(dy) ? 1 : -1; if (g.lock < 0) return void (g = null); cierra(g.r); g.r.classList.add('mueve'); }
    g.dx = dx; const x = Math.max(-110, Math.min(0, (g.on ? -88 : 0) + dx)); g.r.querySelector('.jIn').style.transform = `translateX(${x}px)`; });
  const fin = () => { if (!g) return; const G = g; g = null; if (G.lock !== 1) return;
    G.r.classList.remove('mueve'); G.r.querySelector('.jIn').style.transform = '';
    const x = (G.on ? -88 : 0) + G.dx; G.r.classList.toggle('abierta', x < -44);
 };
  H.addEventListener('pointerup', fin); H.addEventListener('pointercancel', fin);
  document.addEventListener('pointerdown', e => { if (!e.target.closest?.('#hist .jRow.abierta')) cierra(); }, { passive: true });
}
function renderHist() {
  const a = athlete();
  const del = (list, i) => (['jumps', 'sprints', 'tests'].includes(list) ? cmBtn(db[list][i]?.id) : '') + `<button data-del="${list}:${i}" style="padding:2px 8px">✕</button>`;
  const jumps = db.jumps.map((j, i) => ({ ...j, i })).filter(j => j.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1);
  // tarjetas: fecha, tipo, barra según la altura (frente a su mejor salto) y la mejor de cada tipo marcada; borrar deslizando a la izquierda
  const TN = { BOSCO: 'Bosco', HOP: 'Saltitos', ATQ: 'Remate', BLQ: 'Bloqueo', ABK: 'Abalakov' }, top = {};
  jumps.forEach(j => { if (!(j.load > 0) && (top[j.type] == null || j.h > top[j.type].h)) top[j.type] = j; });
  const rg = {}; jumps.forEach(j => { const r = rg[j.type] ??= [Infinity, -Infinity]; r[0] = Math.min(r[0], j.h); r[1] = Math.max(r[1], j.h); });
  const ancho = j => { const [lo, hi] = rg[j.type]; return hi > lo ? 30 + 70 * (j.h - lo) / (hi - lo) : 100; };   // barra frente a los saltos del mismo tipo: el peor al 30 %, el mejor lleno
  const H = $('#hist'), nuevo = H.dataset.a !== a.id || H.dataset.n !== String(jumps.length);
  const ult = H.dataset.a === a.id && +H.dataset.n < jumps.length ? jumps[0]?.id : null;
  H.classList.toggle('sinBarra', !nuevo);
  H.innerHTML = jumps.map((j, k) => { const d = new Date(j.date), mej = top[j.type] === j && jumps.filter(x => x.type === j.type && !(x.load > 0)).length > 1;
    return `<div class="jRow${mej ? ' mejor' : ''}${j.id && j.id === ult ? ' nueva' : ''}" style="--i:${k}"><button class="jDel" data-del="jumps:${j.i}" aria-label="Borrar salto del ${d.toLocaleDateString(LOC)}"><svg class="ic" aria-hidden="true"><use href="#i-no"/></svg>Borrar</button>
      <div class="jIn"><span class="jFe"><b>${d.getDate()}</b><small>${d.toLocaleDateString(LOC, { month: 'short' }).replace('.', '')}</small></span>
      <span class="jMid"><span><b>${esc(TN[j.type] ?? j.type)}</b>${j.load > 0 ? `<span class="jTag">${fx(j.load, 0)} kg</span>` : ''}${j.rsi != null ? `<span class="jTag">RSI ${fx(j.rsi, 2)}</span>` : ''}${mej ? '<span class="jMejor"><svg class="ic" aria-hidden="true"><use href="#i-trofeo"/></svg>Mejor</span>' : ''}</span>
      <span class="jBar"><i style="--w:${ancho(j).toFixed(1)}%"></i></span></span>
      <span class="jCm"><b>${fx(j.h, 1)}</b><small>cm</small></span>
      <span class="jAcc">${cmBtn(j.id)}</span></div></div>`; }).join('')
    || '<p class="jVacio">Sin saltos guardados</p>';
  H.dataset.a = a.id; H.dataset.n = jumps.length;
  if (jumps.length && !H.nextElementSibling?.classList.contains('jPista')) H.insertAdjacentHTML('afterend', '<p class="jPista">Desliza un salto a la izquierda para borrarlo.</p>');
  H.nextElementSibling?.classList.contains('jPista') && H.nextElementSibling.classList.toggle('hide', !jumps.length);
  jDeslizar(H);
  const sprints = db.sprints.map((s, i) => ({ ...s, i })).filter(s => s.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1);
  $('#sHist').innerHTML = sprints.map(s => { const [d, t] = s.splits.at(-1);
    return `<tr><td>${new Date(s.date).toLocaleDateString()}</td><td>${d} m</td><td><b>${t.toFixed(2)} s</b></td>
    <td>${s.F0.toFixed(1)}</td><td>${s.V0.toFixed(2)}</td><td>${del('sprints', s.i)}</td></tr>`; }).join('')
    || '<tr><td colspan="6" class="mut">Sin sprints guardados</td></tr>';
  const bodies = db.bodies.map((b, i) => ({ ...b, i })).filter(b => b.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1);
  $('#bHist').innerHTML = bodies.map(b => `<tr><td>${new Date(b.date).toLocaleDateString()}</td><td><b>${fx(b.kg, 1)}</b></td>
    <td>${fx(b.bmi, 1)}</td><td>${fx(b.fat, 1)}</td><td>${fx(b.waist, 1)}</td><td>${del('bodies', b.i)}</td></tr>`).join('')
    || '<tr><td colspan="6" class="mut">Sin mediciones guardadas</td></tr>';
  const sess = db.sessions.map((x, i) => ({ ...x, i })).filter(x => x.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1).slice(0, 30);
  $('#sHist2').innerHTML = sess.map(x => `<tr><td>${new Date(x.date).toLocaleDateString()}</td><td>${esc(x.type)}</td><td>${x.min}</td>
    <td>${x.rpe}</td><td><b>${Math.round(x.load)}</b></td><td>${del('sessions', x.i)}</td></tr>`).join('')
    || '<tr><td colspan="6" class="mut">Sin sesiones guardadas</td></tr>';
  calcLoad();
  const wl = db.wellness.map((x, i) => ({ ...x, i })).filter(x => x.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1).slice(0, 14);
  $('#wHist').innerHTML = wl.map(x => `<tr><td>${new Date(x.date).toLocaleDateString()}</td><td>${x.sleep}${x.hrs ? ` · ${fx(x.hrs, 1)} h` : ''}</td><td>${x.fatigue}</td><td>${x.soreness}</td>
    <td>${x.stress}</td><td>${x.mood}</td><td><b>${x.score}</b></td><td>${del('wellness', x.i)}</td></tr>`).join('')
    || '<tr><td colspan="8" class="mut">Sin registros</td></tr>';
  calcWellness();
  const tl = db.tests.map((x, i) => ({ ...x, i })).filter(x => x.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1);
  $('#tHist').innerHTML = tl.map(x => `<tr><td>${new Date(x.date).toLocaleDateString()}</td><td>${testName(x)}</td>${testCells(x)}<td>${del('tests', x.i)}</td></tr>`).join('')
    || '<tr><td colspan="5" class="mut">Sin tests guardados</td></tr>';
  renderExtraHist(a, del);
  $$('[data-cm]').forEach(b => b.onclick = async () => {
    const id = b.dataset.cm, prev = noteOf(id).map(n => `· ${n.text}`).join('\n');
    const t = (await pedir(`Comentario para ${athlete().name} sobre el ${refDesc(id)}:${prev ? '\n\nYa le escribiste:\n' + prev : ''}`))?.trim(); if (!t) return;
    db.notes.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), text: t.slice(0, 300), ref: id }); persist(); refresh();
  });
  $$('[data-del]').forEach(b => b.onclick = async () => {
    const [list, i] = b.dataset.del.split(':');
    if (await pregunta('¿Borrar este registro?')) {
      const [r] = db[list].splice(+i, 1);
      db.deleted.push({ id: r.id, kind: { jumps: 'jump', sprints: 'sprint', bodies: 'body', sessions: 'session', wellness: 'wellness', tests: 'test', injuries: 'injury', events: 'event', notes: 'note' }[list], u: Date.now() });
      persist(); refresh();
    }
  });
}

$$('.csv').forEach(b => b.onclick = () => {
  const who = id => db.athletes.find(x => x.id === id) || {};
  const f = (x, n) => x == null ? '' : x.toFixed(n);
  const name = id => `"${String(who(id).name ?? '').replace(/"/g, '""')}"`;   // entre comillas: el nombre puede llevar comas
  const none = n => Array(n).fill('');
  const lines = ['registro,atleta,peso_kg,fecha,tipo,carga_kg,altura_cm,vuelo_ms,potencia_w,contacto_ms,rsi,distancia_m,tiempo_s,splits,F0_Nkg,V0_ms,Pmax_Wkg,estatura_cm,imc,cintura_cm,cuello_cm,cadera_cm,grasa_pct,masa_magra_kg,duracion_min,rpe_sesion,carga_ua,sueno,energia,dolor,estres,animo,bienestar_total',
    ...db.jumps.map(j => ['salto', name(j.athlete), who(j.athlete).kg, j.date, j.type, j.load ?? 0, f(j.h, 1), f(j.ft, 0), f(j.pw, 0), f(j.ct, 0), f(j.rsi, 2), ...none(6), ...none(7), ...none(3), ...none(6)].join(',')),
    ...db.sprints.map(s => ['sprint', name(s.athlete), who(s.athlete).kg, s.date, 'sprint', ...none(6),
      s.splits.at(-1)[0], f(s.splits.at(-1)[1], 2), s.splits.map(([d, t]) => `${d}m=${t.toFixed(2)}`).join(' '), f(s.F0, 2), f(s.V0, 2), f(s.Pmax, 1), ...none(7), ...none(3), ...none(6)].join(',')),
    ...db.bodies.map(b => ['medicion', name(b.athlete), f(b.kg, 1), b.date, 'medicion', ...none(12),
      f(b.cm, 1), f(b.bmi, 1), f(b.waist, 1), f(b.neck, 1), f(b.hip, 1), f(b.fat, 1), f(b.ffm, 1), ...none(3), ...none(6)].join(',')),
    ...db.sessions.map(x => ['sesion', name(x.athlete), who(x.athlete).kg, x.date, x.type, ...none(19), x.min, x.rpe, Math.round(x.load), ...none(6)].join(',')),
    ...db.wellness.map(x => ['bienestar', name(x.athlete), who(x.athlete).kg, x.date, 'bienestar', ...none(22), x.sleep, x.fatigue, x.soreness, x.stress, x.mood, x.score].join(',')),
    ...db.tests.map(x => ['test', name(x.athlete), who(x.athlete).kg, x.date, `"${x.test === 'vbt' ? 'VBT ' + (x.ex ?? '') : TESTS[x.test]?.name ?? EXTRA_TESTS[x.test] ?? x.test}"`,
      x.kg ?? '', ...none(5), x.test === 'broad' ? f(x.dist / 100, 2) : x.d ?? TESTS[x.test]?.d ?? '', f(x.t, 2),
      x.test === 'vbt' ? `v=${f(x.v, 2)}m/s rom=${x.rom}cm` : x.test === 'stride' ? `frecuencia=${f(x.freq, 2)} amplitud=${f(x.len, 2)}` : x.test === 'vbtset' ? `pérdida=${f(x.loss, 1)}% reps=${x.n}` : x.test === 'gct' ? `contacto=${f(x.ct * 1000, 0)}ms vuelo=${f((x.ft ?? 0) * 1000, 0)}ms` : x.test === 'hrv' || x.test === 'ift' ? `v=${f(x.v, 1)}` : x.test === 'nav' ? `etapa=${x.n}` : x.test === 'disc' ? `reves=${f(x.left, 1)} derecho=${f(x.right, 1)}${x.pb != null ? ' precision_reves=' + x.pb : ''}${x.pf != null ? ' precision_derecho=' + x.pf : ''}` : x.test === 'triple' || x.test === 'ybal' || x.test === 'mob' || x.test === 'grip' || x.test === 'cop' || x.test === 'slb' ? `${x.test === 'mob' ? MOB[x.ex]?.name + ' ' : ''}izq=${f(x.left, 1)} der=${f(x.right, 1)}` : x.test === 'hop' ? `${HOPS[x.ex]?.name} izq=${f(x.left, 2)} der=${f(x.right, 2)}` : x.n != null ? `n=${x.n}` : '',
      ...none(3), ...none(7), ...none(3), ...none(6)].join(','))];
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: 'saltolab.csv' }).click();
});

// el óptimo de sprint tarda ~0.2 s: solo se recalcula en su pestaña
// ---------- progreso ----------
// Cada métrica: de dónde sale el valor, si más alto es mejor y cómo se muestra. Se agrupa el mejor valor de cada día.
function metrics(id = athlete().id, D = db) {
  const J = D.jumps.filter(j => j.athlete === id), S = D.sprints.filter(s => s.athlete === id);
  const jump = (type, label) => ({ label, items: J.filter(j => j.type === type && !(j.load > 0)), get: j => j.h, up: true, unit: 'cm', dec: 1 });
  const list = [jump('CMJ', 'Altura CMJ'), jump('ABK', 'Altura Abalakov'), jump('SJ', 'Altura SJ'), jump('DJ', 'Altura Drop Jump'),
    { label: 'RSI Drop Jump', items: J.filter(j => j.type === 'DJ' && j.rsi != null), get: j => j.rsi, up: true, unit: '', dec: 2 },
    jump('BOSCO', 'Bosco altura media'), jump('ATQ', 'Altura del remate'), jump('BLQ', 'Altura del bloqueo'),
    { label: 'Alcance en el remate', items: J.filter(j => j.type === 'ATQ' && j.reach), get: j => j.reach, up: true, unit: 'cm', dec: 0 },
    { label: 'Alcance en el bloqueo', items: J.filter(j => j.type === 'BLQ' && j.reach), get: j => j.reach, up: true, unit: 'cm', dec: 0 },
    { label: 'Bosco potencia', items: J.filter(j => j.type === 'BOSCO' && j.pwkg != null), get: j => j.pwkg, up: true, unit: 'W/kg', dec: 1 },
    { label: 'Bosco caída de altura', items: J.filter(j => j.type === 'BOSCO' && j.fatigue != null), get: j => j.fatigue, up: false, unit: '%', dec: 1 }];
  [...new Set(S.map(s => s.splits.at(-1)[0]))].sort((x, y) => x - y).forEach(d =>
    list.push({ label: `Sprint ${d} m`, items: S.filter(s => s.splits.at(-1)[0] === d), get: s => s.splits.at(-1)[1], up: false, unit: 's', dec: 2 }));
  if (S.length) list.push(
    { label: 'Sprint F0', items: S, get: s => s.F0, up: true, unit: 'N/kg', dec: 2 },
    { label: 'Sprint V0', items: S, get: s => s.V0, up: true, unit: 'm/s', dec: 2 },
    { label: 'Sprint Pmax', items: S, get: s => s.Pmax, up: true, unit: 'W/kg', dec: 1 });
  const B = D.bodies.filter(b => b.athlete === id), body = (label, k, up, unit, dec) =>
    ({ label, items: B.filter(b => b[k] != null), get: b => b[k], up, unit, dec, last: true });
  list.push(body('Peso', 'kg', null, 'kg', 1), body('% grasa', 'fat', false, '%', 1), body('Masa magra', 'ffm', true, 'kg', 1),
    body('IMC', 'bmi', null, '', 1), body('Cintura', 'waist', false, 'cm', 1),
    { label: 'Bienestar (sobre 25)', items: D.wellness.filter(w => w.athlete === id), get: w => w.score, up: true, unit: '', dec: 0, last: true });
  const T = D.tests.filter(x => x.athlete === id);
  list.push(...[...new Set(T.filter(x => x.test === 'tec').map(x => x.ex))].map(ex => ({ label: `Técnica: ${tecNom(ex)}`, items: T.filter(x => x.test === 'tec' && x.ex === ex), get: x => x.v, up: true, unit: 'de 5', dec: 0 })));
  list.push({ label: 'Sprint lanzado 10 m (velocidad)', items: T.filter(x => x.test === 'flying'), get: x => 36 / x.t, up: true, unit: 'km/h', dec: 1 },
    ...['505', 'pro', 'T', 'illinois'].map(k => ({ label: TESTS[k].name, items: T.filter(x => x.test === k), get: x => x.t, up: false, unit: 's', dec: 2 })),
    { label: 'Déficit de cambio de dirección (5-0-5)', items: T.filter(x => x.test === '505' && isFinite(codDef(x, D.sprints))), get: x => codDef(x, D.sprints), up: false, unit: 's', dec: 2 },
    { label: 'Lanzamiento de disco: revés', items: T.filter(x => x.test === 'disc'), get: x => x.left, up: true, unit: 'm', dec: 0 },
    { label: 'Lanzamiento de disco: derecho', items: T.filter(x => x.test === 'disc'), get: x => x.right, up: true, unit: 'm', dec: 0 },
    { label: 'Precisión de revés (de 10)', items: T.filter(x => x.test === 'disc' && x.pb != null), get: x => x.pb, up: true, unit: '', dec: 0 },
    { label: 'Precisión de derecho (de 10)', items: T.filter(x => x.test === 'disc' && x.pf != null), get: x => x.pf, up: true, unit: '', dec: 0 },
    ...[1, 2].flatMap(lv => [['left', 'izq.'], ['right', 'der.']].map(([sd, n]) => ({ label: `Copenhagen palanca ${lv === 2 ? 'larga' : 'corta'} ${n}`, items: T.filter(x => x.test === 'cop' && (x.n === 2 ? 2 : 1) === lv), get: x => x[sd], up: true, unit: 's', dec: 0 }))),
    ...[['left', 'izq.'], ['right', 'der.']].map(([sd, n]) => ({ label: `Puente a una pierna ${n}`, items: T.filter(x => x.test === 'slb'), get: x => x[sd], up: true, unit: 'rep.', dec: 0 })),
    { label: 'Test Bronco (1200 m)', items: T.filter(x => x.test === 'bronco'), get: x => x.t, up: false, unit: 's', dec: 0 },
    { label: 'Rigidez de piernas (saltitos)', items: J.filter(j => j.type === 'HOP' && j.stiff != null), get: j => j.stiff, up: true, unit: 'kN/m', dec: 1 },
    { label: 'Frecuencia de zancada', items: T.filter(x => x.test === 'stride'), get: x => x.freq, up: true, unit: 'pasos/s', dec: 2 },
    { label: 'Amplitud de zancada', items: T.filter(x => x.test === 'stride'), get: x => x.len, up: true, unit: 'm', dec: 2 },
    { label: 'Salto horizontal', items: T.filter(x => x.test === 'broad'), get: x => x.dist, up: true, unit: 'cm', dec: 0 },
    { label: 'Triple salto pierna izq.', items: T.filter(x => x.test === 'triple'), get: x => x.left, up: true, unit: 'cm', dec: 0 },
    { label: 'Triple salto pierna der.', items: T.filter(x => x.test === 'triple'), get: x => x.right, up: true, unit: 'cm', dec: 0 },
    ...Object.keys(HOPS).flatMap(k => [['left', 'izq.'], ['right', 'der.']].map(([sd, n]) => ({ label: `${HOPS[k].name} ${n}`, items: T.filter(x => x.test === 'hop' && x.ex === k), get: x => x[sd], up: !HOPS[k].time, unit: HOPS[k].unit, dec: HOPS[k].time ? 2 : 0 }))),
    { label: 'LESS (errores)', items: T.filter(x => x.test === 'less'), get: x => x.n, up: false, unit: '', dec: 0 },
    { label: 'Tuck jump (fallos)', items: T.filter(x => x.test === 'tuck'), get: x => x.n, up: false, unit: '', dec: 0 },
    ...[['left', 'izq.'], ['right', 'der.']].map(([sd, n]) => ({ label: `Equilibrio: balanceo ${n}`, items: T.filter(x => x.test === 'sway'), get: x => x[sd], up: false, unit: 'cm', dec: 1 })),
    { label: 'Balón medicinal: velocidad', items: T.filter(x => x.test === 'mbt'), get: x => x.v, up: true, unit: 'm/s', dec: 1 },
    { label: 'Aterrizaje: rodillas / tobillos (KASR)', items: T.filter(x => x.test === 'kasr'), get: x => x.v, up: true, unit: '', dec: 2 },
    ...[['left', 'izq.'], ['right', 'der.']].map(([sd, n]) => ({ label: `Aterrizaje: ángulo frontal ${n}`, items: T.filter(x => x.test === 'kasr'), get: x => x[sd], up: false, unit: '°', dec: 0 })),
    ...[...new Set(T.filter(x => x.test === 'chrono').map(x => x.d ?? 0))].map(d => ({ label: `Cronómetro${d ? ' ' + d + ' m' : ''}`, items: T.filter(x => x.test === 'chrono' && (x.d ?? 0) === d), get: x => x.t, up: false, unit: 's', dec: 2 })),
    { label: 'Y-Balance compuesto izq.', items: T.filter(x => x.test === 'ybal'), get: x => x.left, up: true, unit: '%', dec: 1 },
    { label: 'Y-Balance compuesto der.', items: T.filter(x => x.test === 'ybal'), get: x => x.right, up: true, unit: '%', dec: 1 },
    { label: 'Prensión manual (media)', items: T.filter(x => x.test === 'grip'), get: x => (x.left + x.right) / 2, up: true, unit: 'kg', dec: 1 },
    { label: 'Course Navette (etapa)', items: T.filter(x => x.test === 'nav'), get: x => x.n, up: true, unit: '', dec: 1 },
    { label: '30-15 IFT (VIFT)', items: T.filter(x => x.test === 'ift'), get: x => x.v, up: true, unit: 'km/h', dec: 1 },
    { label: 'Tiempo de contacto (sprint)', items: T.filter(x => x.test === 'gct'), get: x => x.ct * 1000, up: false, unit: 'ms', dec: 0 },
    { label: 'VFC (ln rMSSD)', items: T.filter(x => x.test === 'hrv'), get: x => Math.log(x.v), up: true, unit: '', dec: 2, last: true },
    ...Object.keys(MOB).flatMap(k => [['left', 'izq.'], ['right', 'der.']].map(([s, n]) => ({ label: `${MOB[k].name} ${n}`, items: T.filter(x => x.test === 'mob' && x.ex === k), get: x => x[s], up: true, unit: MOB[k].unit, dec: 1 }))),
    ...[...new Set(T.filter(x => x.test === 'vbt').map(x => x.ex))].map(ex => ({ label: `VBT ${ex} (velocidad)`, items: T.filter(x => x.test === 'vbt' && x.ex === ex), get: x => x.v, up: true, unit: 'm/s', dec: 2 })),
    ...[...new Set(T.filter(x => x.test === 'vbtset').map(x => x.ex))].map(ex => ({ label: `Pérdida de velocidad ${ex}`, items: T.filter(x => x.test === 'vbtset' && x.ex === ex), get: x => x.loss, up: null, unit: '%', dec: 1, last: true })));
  return list.filter(m => m.items.length);
}
// cambio de la mejor marca de las últimas 4 semanas frente a la de las 4 anteriores (null si falta alguna)
function trend(m) {
  const p = dailyBest(m), w = (a, b) => p.filter(x => { const d = Date.now() - Date.parse(x.day); return d >= a * 864e5 && d < b * 864e5; }).map(x => x.v);
  const A = w(0, 28), B = w(28, 56), f = m.up ? Math.max : Math.min;
  return A.length && B.length ? f(...A) - f(...B) : null;
}
// mejor valor de cada día, ordenado por fecha
function dailyBest(m) {
  const byDay = {};
  m.items.forEach(it => { const day = new Date(it.date).toLocaleDateString('sv'), v = m.get(it);
    const d = byDay[day] ??= { day, v, n: 0, t: 0 }; d.n++; const t = Date.parse(it.date);
    if (m.last ? t >= d.t : m.up ? v > d.v : v < d.v) { d.v = v; d.t = t; } });
  return Object.values(byDay).sort((x, y) => x.day < y.day ? -1 : 1);
}

// ---------- comparar atletas ----------
// ---------- resumen semanal del equipo (lunes a domingo) ----------
function weekData() {
  const off = renderWeek.off || 0, m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7 + off * 7);
  const keys = o => Array.from({ length: 7 }, (_, i) => { const d = new Date(m); d.setDate(m.getDate() + i + o); return dayKey(d); });
  const W = keys(0), P = keys(-7), inW = (d, K = W) => K.includes(dayKey(d));
  const rows = crew().map(a => {
    const S = db.sessions.filter(x => x.athlete === a.id), sum = K => S.filter(x => inW(x.date, K)).reduce((t, x) => t + (x.load || 0), 0);
    const cmj = K => Math.max(...db.jumps.filter(j => j.athlete === a.id && j.type === 'CMJ' && !(j.load > 0) && inW(j.date, K)).map(j => j.h));
    const wl = db.wellness.filter(w => w.athlete === a.id && inW(w.date)).map(w => w.score);
    return { a, done: new Set(S.filter(x => inW(x.date)).map(x => dayKey(x.date))).size,
      plan: db.plans.filter(x => x.athlete === a.id && x.type !== 'Descanso' && inW(x.date)).length,
      load: sum(W), prev: sum(P), well: wl.length ? mean(wl) : NaN, c: cmj(W), cp: cmj(P) };
  });
  const f = k => new Date(k + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  return { rows, lbl: `${f(W[0])} – ${f(W[6])}` };
}
function wkTxt(r) { return { ses: r.plan ? `${r.done}/${r.plan}` : String(r.done),
  load: r.load ? fx(r.load) + (r.prev ? ` (${r.load >= r.prev ? '+' : '−'}${fx(Math.abs(r.load - r.prev) / r.prev * 100)} %)` : '') : '—',
  well: fx(r.well, 1), cmj: isFinite(r.c) ? fx(r.c, 1, 'cm') + (isFinite(r.cp) ? ` (${r.c >= r.cp ? '+' : '−'}${fx(Math.abs(r.c - r.cp), 1)})` : '') : "—" }; }
function renderWeek() {
  const { rows, lbl } = weekData();
  $('#wkLbl').textContent = lbl; $('#wkNext').disabled = !(renderWeek.off < 0);
  $('#wkTb').innerHTML = rows.length ? rows.map(r => { const t = wkTxt(r);
    return `<tr><td>${who(r.a)}</td><td>${t.ses}</td><td>${t.load}</td><td>${t.well}</td><td>${t.cmj}</td></tr>`; }).join('')
    : '<tr><td colspan="5" class="mut">No hay atletas en este equipo.</td></tr>';
}
$('#wkPrev').onclick = () => { renderWeek.off = (renderWeek.off || 0) - 1; renderWeek(); };
$('#wkNext').onclick = () => { renderWeek.off = Math.min(0, (renderWeek.off || 0) + 1); renderWeek(); };
$('#wkShare').onclick = async () => {
  const { rows, lbl } = weekData(), g = db.groups.find(x => x.id === localStorage.getItem('saltolab_grp'));
  const txt = `Resumen de la semana ${lbl}${g ? ' · ' + g.name : ''}\n\n` + rows.map(r => { const t = wkTxt(r);
    return `${r.a.name}: sesiones ${t.ses} · carga ${t.load} UA · bienestar ${t.well}/25 · CMJ ${t.cmj}`; }).join('\n');
  try { if (navigator.share) await navigator.share({ title: 'Ímpetu', text: txt }); else { await navigator.clipboard.writeText(txt); alert('Resumen copiado: pégalo en WhatsApp o en tu correo.'); } } catch {}
};
function renderTeamGoals() {
  const C = crew(), by = {};
  db.goals.filter(g => C.some(a => a.id === g.athlete)).forEach(g => (by[g.metric] ??= []).push(g));
  const H = Object.entries(by).filter(([, G]) => G.length > 1).map(([lab, G]) => {
    const rows = G.map(g => { const a = C.find(x => x.id === g.athlete), m = metrics(a.id).find(x => x.label === lab); if (!m) return null;
      const st = goalStatus(g, m, a.id), f = v => v == null ? '—' : fx(v, m.dec, m.unit); return { a, g, st, f }; }).filter(Boolean);
    const ok = rows.filter(r => r.st.reached).length;
    return `<h3 style="margin:12px 0 4px;font-size:15px">${esc(lab)} · ${ok} de ${rows.length} lo cumplen</h3><div style="overflow-x:auto"><table><thead><tr><th>Atleta</th><th>Objetivo</th><th>Actual</th><th>Avance</th></tr></thead><tbody>${rows.sort((x, y) => y.st.pct - x.st.pct).map(r => `<tr><td>${who(r.a)}</td><td>${r.f(r.g.target)}</td><td>${r.f(r.st.last)}</td><td>${r.st.reached ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>Cumplido' : fx(r.st.pct, 0, '%')}</td></tr>`).join('')}</tbody></table></div>`;
  });
  $('#tgBox').innerHTML = H.join('') || '<p class="mut" style="margin:0">Todavía no hay objetivos compartidos por el equipo.</p>';
  vacioEn($('#tgBox').closest('section'), !H.length && 'tg', () => vacio({ ic: 'diana', t: 'Todavía no hay objetivos del equipo', p: 'Crea uno en Progreso y marca «Para todo el equipo». Cada atleta avanza desde su propia marca.',
    b: [['objetivo', 'Crear un objetivo']] }));
}
// por métrica: la mejor marca de cada atleta (la última en peso y medidas), con n, media, DE, mínimo, máximo y su percentil dentro del equipo
function teamStats() {
  const per = crew().map(a => ({ a, ms: metrics(a.id) })), labels = [...new Set(per.flatMap(p => p.ms.map(m => m.label)))];
  return labels.map(l => {
    const R = per.map(({ a, ms }) => { const m = ms.find(x => x.label === l), pts = m ? dailyBest(m) : []; if (!pts.length) return null;
      const vs = pts.map(q => q.v), lastv = m.last || m.up == null, v = lastv ? vs.at(-1) : m.up ? Math.max(...vs) : Math.min(...vs);
      return { a, m, v, day: pts[lastv ? vs.length - 1 : vs.indexOf(v)].day }; }).filter(Boolean);
    if (!R.length) return null;
    const m = R[0].m, xs = R.map(r => r.v), n = xs.length, low = m.up === false;
    R.forEach(r => r.pct = n < 2 ? null : (xs.filter(x => low ? x > r.v : x < r.v).length + 0.5 * xs.filter(x => x === r.v).length) / n * 100);
    R.sort((x, y) => low ? x.v - y.v : y.v - x.v);
    return { m, R, n, mean: mean(xs), sd: n > 1 ? sdev(xs) : null, lo: Math.min(...xs), hi: Math.max(...xs) };
  }).filter(Boolean);
}
$('#tRep').onclick = () => {
  const T = teamStats(), gn = db.groups.find(x => x.id === localStorage.getItem('saltolab_grp'))?.name, f = (m, v) => v == null || !isFinite(v) ? '—' : fx(v, m.dec, m.unit);
  if (!T.length) return alert('Aún no hay marcas del equipo.');
  $('#report').innerHTML = `<h1>Informe del equipo${gn ? ': ' + esc(gn) : ''}</h1><p>${crew().length} atletas · ${new Date().toLocaleDateString()}</p>
    <section><h2>Resumen por métrica</h2><table><thead><tr><th>Métrica</th><th>n</th><th>Media</th><th>DE</th><th>Mín.</th><th>Máx.</th></tr></thead><tbody>
    ${T.map(t => `<tr><td>${esc(t.m.label)}</td><td>${t.n}</td><td>${f(t.m, t.mean)}</td><td>${f(t.m, t.sd)}</td><td>${f(t.m, t.lo)}</td><td>${f(t.m, t.hi)}</td></tr>`).join('')}</tbody></table></section>
    ${T.map(t => `<section><h2>${esc(t.m.label)}</h2><table><thead><tr><th>Atleta</th><th>Posición</th><th>${t.m.last || t.m.up == null ? 'Último' : 'Mejor'}</th><th>Fecha</th><th>Percentil en el equipo</th></tr></thead><tbody>
      ${t.R.map(r => `<tr><td>${esc(r.a.name)}</td><td>${esc(r.a.pos ?? '')}</td><td><b>${f(t.m, r.v)}</b></td><td>${new Date(r.day + 'T12:00').toLocaleDateString()}</td><td>${r.pct == null ? '—' : Math.round(r.pct)}</td></tr>`).join('')}</tbody></table></section>`).join('')}
    <p style="color:#888;margin-top:16px;font-size:10px">Mejor marca de cada atleta (en peso y medidas, la última). DE: desviación estándar de la muestra. El percentil es la posición dentro de este equipo, no frente a normas de población. Generado con Ímpetu el ${new Date().toLocaleDateString()}.</p>`;
  const t = document.title; document.title = `Informe del equipo ${new Date().toLocaleDateString('sv')}`;
  addEventListener('afterprint', () => { document.title = t; }, { once: true });
  window.print();
};
$('#tCsv').onclick = () => {
  const T = teamStats(), c = (m, v) => v == null || !isFinite(v) ? '' : v.toFixed(m.dec).replace('.', ','), q = x => `"${String(x ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  if (!T.length) return alert('Aún no hay marcas del equipo.');
  const L = ['atleta;posicion;metrica;unidad;valor;fecha;percentil_equipo;n_equipo;media_equipo;de_equipo;min_equipo;max_equipo',
    ...T.flatMap(t => t.R.map(r => [q(r.a.name), q(r.a.pos), q(t.m.label), q(t.m.unit), c(t.m, r.v), r.day, r.pct == null ? '' : Math.round(r.pct), t.n, c(t.m, t.mean), c(t.m, t.sd), c(t.m, t.lo), c(t.m, t.hi)].join(';')))];
  const url = URL.createObjectURL(new Blob(['\uFEFF' + L.join('\n')], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: `impetu-equipo-${new Date().toLocaleDateString('sv')}.csv` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
};
function renderHeat() {
  const T = teamStats().filter(t => t.n >= 2 && t.m.up != null && !t.m.last), A = crew();
  vacioEn($('#hmBox').closest('section'), !A.some(a => metrics(a.id).length) && (A.length ? 'rk' : 'rk0'), vacioEquipo);
  $('#hmBox').innerHTML = T.length ? `<table><thead><tr><th>Atleta</th>${T.map(t => `<th>${esc(t.m.label)}${t.m.unit ? ` (${esc(t.m.unit)})` : ''}</th>`).join('')}</tr></thead><tbody>${A.map(a => `<tr><td><b>${esc(a.name)}</b></td>${T.map(t => {
    const r = t.R.find(x => x.a.id === a.id); return r ? `<td style="background:rgba(115,226,167,${(0.05 + r.pct / 100 * 0.45).toFixed(2)})" title="Percentil ${Math.round(r.pct)} en el equipo">${fx(r.v, t.m.dec)}</td>` : '<td class="mut">—</td>'; }).join('')}</tr>`).join('')}</tbody></table>`
    : '<p class="mut" style="margin:0">Hace falta que al menos 2 atletas tengan la misma prueba.</p>';
}
function renderCompare() {
  renderTeamGoals(); renderHeat();
  const me = athlete(), onlyPos = $('#cPos').checked && me?.pos, per = crew().filter(a => !onlyPos || nrm(a.pos ?? '') === nrm(me.pos)).map(a => ({ a, ms: metrics(a.id) }));
  const labels = [...new Set(per.flatMap(p => p.ms.map(m => m.label)))];
  const sel = $('#cMetric'), prev = sel.value;
  sel.innerHTML = labels.map(l => `<option>${l}</option>`).join('');
  if (labels.includes(prev)) sel.value = prev;
  const which = $('#cWhich').value;
  const rows = per.map(({ a, ms }) => {
    const m = ms.find(x => x.label === sel.value); if (!m) return null;
    const pts = dailyBest(m), vals = pts.map(p => p.v);
    const best = m.up ? Math.max(...vals) : Math.min(...vals);
    return { a, m, best, last: pts.at(-1).v, prev: pts.at(-2)?.v, lastDay: pts.at(-1).day, bestDay: pts.find(p => p.v === best).day };
  }).filter(Boolean);
  $('#cChart').innerHTML = ''; $('#cTable').innerHTML = '';
  // por posición o categoría (lo escrito en «Posición»): media de cada grupo frente a la del equipo
  const gv = r => which === 'best' ? r.best : r.last, GP = {}, m0 = rows[0]?.m;
  const byMat = $('#cGrpBy').value === 'mat', matOf = id => db.tests.filter(x => x.athlete === id && x.test === 'mat' && Date.now() - Date.parse(x.date) < 365 * 864e5).sort(SORT_DESC)[0];
  rows.forEach(r => { const mt = byMat && matOf(r.a.id), k = byMat ? (mt ? matBand(mt.off) : '') : (r.a.pos ?? '').trim(); if (k) (GP[nrm(k)] ??= { n: k, v: [] }).v.push(gv(r)); });
  const gl = Object.values(GP), tmn = rows.length ? mean(rows.map(gv)) : NaN;
  $('#cGrp').innerHTML = gl.length >= 2 && m0 ? `<h3 style="margin:14px 0 4px">${byMat ? 'Por maduración (guárdala en Herramientas → Maduración)' : 'Por posición o categoría'}</h3><table><thead><tr><th>Grupo</th><th>n</th><th>Media</th><th>vs. equipo</th></tr></thead><tbody>${gl
    .sort((x, y) => m0.up === false ? mean(x.v) - mean(y.v) : mean(y.v) - mean(x.v)).map(g => { const d = mean(g.v) - tmn;
      return `<tr><td>${esc(g.n)}</td><td>${g.v.length}</td><td><b>${fx(mean(g.v), m0.dec, m0.unit)}</b></td><td>${d >= 0 ? '+' : '−'}${fx(Math.abs(d), m0.dec, m0.unit)}</td></tr>`; }).join('')}</tbody></table>` : '';
  // efecto de la edad relativa (Cobley 2009): nacidos por trimestre del año
  { const B = crew().filter(a => a.birth), Q = [0, 0, 0, 0]; B.forEach(a => Q[Math.floor((+a.birth.slice(5, 7) - 1) / 3)]++);
    $('#raBox').innerHTML = B.length < 6 ? '' : `<h3 style="margin:14px 0 4px">Edad relativa: nacidos por trimestre</h3><table><thead><tr><th>Trimestre</th><th>Atletas</th><th>%</th></tr></thead><tbody>${Q.map((n, i) => `<tr><td>${['Ene–mar', 'Abr–jun', 'Jul–sep', 'Oct–dic'][i]}</td><td>${n}</td><td><b>${fx(n / B.length * 100, 0, '%')}</b></td></tr>`).join('')}</tbody></table>
      <p class="mut" style="margin:4px 0 0">${B.length} atletas con fecha de nacimiento. Lo esperable es ~25 % por trimestre. ${Q[0] >= 2 * Math.max(Q[3], 1) && Q[0] - Q[3] >= 3 ? '<b>Hay muchos más nacidos a principios de año que a final:</b> puede haber sesgo de edad relativa al seleccionar (los mayores dentro de la misma categoría suelen estar más maduros).' : 'No se ve un sesgo claro, aunque con pocos atletas es difícil saberlo.'}</p>`; }
  vacioEn($('#cMsg').closest('section'), !labels.length && !onlyPos && (crew().length ? 'rk' : 'rk0'), vacioEquipo);
  if (!rows.length) { $('#cTitle').textContent = ''; $('#cMsg').textContent = 'Todavía no hay registros guardados.'; return; }
  const m = rows[0].m, fmt = v => v.toFixed(m.dec) + (m.unit ? ' ' + m.unit : '');
  const val = r => r[which];
  rows.sort((x, y) => m.up ? val(y) - val(x) : val(x) - val(y));
  const top = val(rows[0]);
  $('#cTitle').textContent = `${m.label}${m.unit ? ' (' + m.unit + ')' : ''} · ${which === 'best' ? 'mejor marca' : 'último día'} · ${m.up ? 'más es mejor' : 'menos es mejor'}`;
  $('#cMsg').textContent = rows.length < 2 ? 'Solo un atleta tiene registros de esta métrica.' : '';
  // cambio del último día frente al anterior: verde si mejoró, ámbar si empeoró
  const chg = r => { if (r.prev == null) return '—'; const d = r.last - r.prev, good = m.up == null ? null : m.up ? d > 0 : d < 0;
    return d === 0 ? '=' : `<span style="color:${good ? 'var(--acc)' : '#ffb547'}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}</span>`; };
  const gap = r => r === rows[0] ? '—' : `${(Math.abs(val(r) - top) / top * 100).toFixed(1)} % ${m.up ? 'menos' : 'más'}`;
  $('#cTable').innerHTML = rows.map((r, i) => `<tr${r.a.id === athlete().id ? ' style="font-weight:600"' : ''}><td>${i + 1}</td><td>${who(r.a)}</td>
    <td>${fmt(r.best)}</td><td>${fmt(r.last)}</td><td>${chg(r)}</td><td>${gap(r)}</td></tr>`).join('');
  $('#cChart').innerHTML = barChart(rows, val, fmt);
  // tooltip por barra
  const tip = $('#cTip');
  $$('#cChart [data-i]').forEach(g => {
    g.onpointerenter = g.onpointerdown = () => {
      const r = rows[+g.dataset.i], box = g.getBoundingClientRect(), wrap = $('#cChart').getBoundingClientRect();
      tip.innerHTML = `<b>${who(r.a)}</b><br>Mejor ${fmt(r.best)} <span class="mut">(${r.bestDay})</span><br>Último ${fmt(r.last)} <span class="mut">(${r.lastDay})</span>`;
      tip.style.display = 'block';
      tip.style.left = Math.min(Math.max(box.left - wrap.left + 8, 0), wrap.width - tip.offsetWidth) + 'px';
      tip.style.top = Math.max(box.top - wrap.top - tip.offsetHeight - 4, 0) + 'px';
    };
    g.onpointerleave = () => tip.style.display = 'none';
  });
}
$('#cMetric').onchange = $('#cWhich').onchange = $('#cPos').onchange = $('#cGrpBy').onchange = renderCompare;

// Barras horizontales desde cero, ordenadas; el atleta seleccionado en verde y el resto en gris.
function barChart(rows, val, fmt) {
  const W = Math.max(280, Math.round($('#cChart').clientWidth) || 640), bh = 22, gap = 12, nameW = Math.min(120, W * 0.3), valW = 76;
  const H = rows.length * (bh + gap) + 8, max = Math.max(...rows.map(val)), plotW = W - nameW - valW;
  const me = athlete().id;
  const bar = (x, y, w, h, r) => `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;margin-top:8px" role="img" aria-label="Comparación entre atletas">
    <line x1="${nameW}" x2="${nameW}" y1="0" y2="${H - 4}" stroke="#2b3834"/>
    ${rows.map((r, i) => {
      const y = 4 + i * (bh + gap), w = Math.max(2, val(r) / max * plotW), mine = r.a.id === me;
      const name = esc(r.a.name.length > 14 ? r.a.name.slice(0, 13) + '…' : r.a.name);
      return `<g data-i="${i}" style="cursor:default">
        <rect x="0" y="${y - gap / 2}" width="${W}" height="${bh + gap}" fill="transparent"/>
        <text x="${nameW - 8}" y="${y + bh / 2 + 4}" text-anchor="end" style="fill:var(--tx);font-size:13px${mine ? ';font-weight:700' : ''}">${name}</text>
        <path d="${bar(nameW + 1, y, w, bh, Math.min(4, w / 2))}" fill="${mine ? 'var(--acc)' : '#5b6474'}"/>
        <text x="${nameW + w + 6}" y="${y + bh / 2 + 4}" style="fill:var(--tx);font-size:12px">${fmt(val(r))}</text>
      </g>`;
    }).join('')}
  </svg><div id="cTip" style="position:absolute;pointer-events:none;background:var(--raise);border:1px solid var(--line);border-radius:8px;padding:6px 8px;font-size:13px;display:none;white-space:nowrap"></div>`;
}

// ---------- objetivos ----------
db.goals ??= [];
const goalOf = (aid, label) => db.goals.filter(g => g.athlete === aid && g.metric === label).sort((x, y) => y.u - x.u)[0];
function goalStatus(g, m, aid) {   // progreso desde el valor que había al crear el objetivo
  const pts = dailyBest({ ...m, items: m.items }), last = pts.at(-1)?.v, up = g.target >= g.start;
  const reached = last != null && (up ? last >= g.target : last <= g.target);
  const pct = g.target === g.start ? (reached ? 100 : 0) : Math.max(0, Math.min(100, (last - g.start) / (g.target - g.start) * 100));
  const days = g.deadline ? Math.round((Date.parse(g.deadline + 'T12:00') - Date.parse(dayKey(Date.now()) + 'T12:00')) / 864e5) : null;
  return { last, reached, pct, days };
}
function renderGoal(m, fmt) {
  const a = athlete(), g = m && goalOf(a.id, m.label);
  $('#goalBox').classList.toggle('hide', !m);
  if (!m) return;
  if (document.activeElement !== $('#gTarget')) $('#gTarget').value = g ? g.target : '';
  if (document.activeElement !== $('#gDate')) $('#gDate').value = g?.deadline ?? '';
  $('#gDel').classList.toggle('hide', !g); $('#gBar').classList.toggle('hide', !g);
  if (!g) { $('#gTxt').textContent = 'Pon una meta para esta métrica y verás cuánto falta.'; return; }
  const st = goalStatus(g, m, a.id);
  $('#gBar i').style.width = st.pct + '%';
  $('#gTxt').innerHTML = st.reached ? `<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Objetivo cumplido! (${fmt(g.target)})`
    : `${st.pct.toFixed(0)} % del camino · faltan ${fmt(Math.abs(g.target - st.last))}` +
      (st.days == null ? '' : st.days >= 0 ? ` · quedan ${st.days} días` : ` · la fecha límite pasó hace ${-st.days} días`);
}
function renderGoalList() {
  const a = athlete(), ms = metrics(a.id);
  const gs = db.goals.filter(g => g.athlete === a.id).sort((x, y) => y.u - x.u).filter((g, i, arr) => arr.findIndex(h => h.metric === g.metric) === i);
  $('#gList').innerHTML = gs.map(g => { const m = ms.find(x => x.label === g.metric); if (!m) return '';
    const st = goalStatus(g, m, a.id), f = v => v == null ? '—' : v.toFixed(m.dec) + (m.unit ? ' ' + m.unit : '');
    return `<tr><td>${esc(g.metric)}</td><td>${f(g.target)}</td><td>${f(st.last)}</td><td>${st.reached ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>Cumplido' : st.pct.toFixed(0) + ' %'}</td></tr>`; }).join('')
    || '<tr><td colspan="4" class="mut">Sin objetivos: elige una métrica arriba y ponle una meta.</td></tr>';
}
$('#gSave').onclick = () => {
  const m = metrics().find(x => x.label === $('#metric').value), target = parseFloat($('#gTarget').value);
  if (!m || !isFinite(target)) return alert('Escribe el valor del objetivo.');
  if ($('#gTeam').checked) {   // el mismo objetivo para cada atleta del equipo que ya tenga esa métrica medida
    let n = 0, sin = [];
    crew().forEach(x => { const mm = metrics(x.id).find(y => y.label === m.label); if (!mm) return sin.push(x.name);
      db.goals.filter(g => g.athlete === x.id && g.metric === m.label).forEach(g => { db.goals.splice(db.goals.indexOf(g), 1); db.deleted.push({ id: g.id, kind: 'goal', u: Date.now() }); });
      db.goals.push({ id: uid(), u: Date.now(), athlete: x.id, date: new Date().toISOString(), metric: m.label, target, start: dailyBest(mm).at(-1).v, deadline: $('#gDate').value || null }); n++; });
    persist(); renderProgress();
    return alert(`Objetivo guardado para ${n} atleta${n === 1 ? '' : 's'}.${sin.length ? ` Sin esa métrica medida: ${sin.join(', ')}.` : ''} El avance del equipo está en Comparar.`);
  }
  const pts = dailyBest(m), a = athlete();
  db.goals.filter(g => g.athlete === a.id && g.metric === m.label).forEach(g => {   // uno por métrica
    db.goals.splice(db.goals.indexOf(g), 1); db.deleted.push({ id: g.id, kind: 'goal', u: Date.now() }); });
  db.goals.push({ id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), metric: m.label, target,
    start: pts.at(-1).v, deadline: $('#gDate').value || null });
  persist(); renderProgress();
};
$('#gDel').onclick = () => {
  const a = athlete(), label = $('#metric').value;
  db.goals.filter(g => g.athlete === a.id && g.metric === label).forEach(g => {
    db.goals.splice(db.goals.indexOf(g), 1); db.deleted.push({ id: g.id, kind: 'goal', u: Date.now() }); });
  persist(); renderProgress();
};

function renderWho() {
  { const a = athlete(); $('#hSub').innerHTML = a ? `<div class="chips"><button id="whoSp">${sportOf(a) ? esc(SPORTS[sportOf(a)].n) : '+ Deporte'}</button><button id="whoPos">${a.pos ? esc(a.pos) : '+ Posición'}</button><button id="whoBirth">${a.birth ? (a.age ? a.age + ' años' : new Date(a.birth + 'T12:00').toLocaleDateString()) : '+ Fecha de nacimiento'}</button>${$('.athrow').classList.contains('hide') ? '<button id="whoEd">Peso y estatura</button><button id="whoPic">Foto</button>' : ''}</div>` : '';
    if (a) { $('#whoSp').onclick = () => editSport(a); if ($('#whoEd')) { $('#whoEd').onclick = () => $('#editAthlete').click(); $('#whoPic').onclick = () => $('#athPic').click(); }   // el atleta no tiene la fila del selector
      $('#whoPos').onclick = async () => { const v = await pedir('Posición o categoría (ej.: central, opuesto, punta, armador, líbero; delantero; sub-17)', a.pos ?? ''); if (v == null) return;
        if (v.trim()) a.pos = v.trim().slice(0, 30); else delete a.pos; a.u = Date.now(); persist(); refresh(); };
      $('#whoBirth').onclick = async () => { const v = await pedir('Fecha de nacimiento', a.birth ?? '', { tipo: 'fecha' }); if (v == null) return;
        const t = v.trim(); if (t && !(/^\d{4}-\d{2}-\d{2}$/.test(t) && isFinite(Date.parse(t)) && t < dayKey(Date.now()))) return alert('Escribe la fecha como AAAA-MM-DD.');
        if (t) a.birth = t; else delete a.birth; a.u = Date.now(); persist(); refresh(); }; } }
}
function renderProgress() {
  const ms = metrics(), sel = $('#metric'), prev = sel.value;
  sel.innerHTML = ms.map(m => `<option>${m.label}</option>`).join('');
  if (ms.some(m => m.label === prev)) sel.value = prev;
  const m = ms.find(x => x.label === sel.value);
  const fmt = v => v.toFixed(m.dec) + (m.unit ? ' ' + m.unit : '');
  const clear = msg => { ['pBest', 'pLast', 'pDelta'].forEach(id => $('#' + id).textContent = '—'); $('#pReal').textContent = '';
    $('#pTitle').textContent = ''; $('#pChart').innerHTML = ''; $('#pTable').innerHTML = ''; $('#pMsg').textContent = msg; };
  renderGoalList();
  vacioEn($('#pMsg').closest('section'), !m && 'prog', () => vacio({ ic: 'prog', t: 'Todavía no hay marcas guardadas', p: 'Mide un salto o un sprint, o apunta una prueba. Cada marca que guardes se dibuja aquí con su evolución.',
    b: [['medir', 'Medir un salto'], ...(esCoach() ? [['prueba', 'Sesión rápida de tests']] : [])] }));
  if (!m) { renderGoal(null); return clear('Todavía no hay registros guardados para este atleta.'); }
  renderGoal(m, fmt);
  const pts = dailyBest(m);
  const vals = pts.map(p => p.v), best = m.up ? Math.max(...vals) : Math.min(...vals);
  const first = pts[0].v, last = pts.at(-1).v, pct = (last - first) / first * 100, better = m.up ? pct > 0 : pct < 0;
  $('#pBest').textContent = m.up === null ? '—' : fmt(best);
  $('#pLast').textContent = fmt(last);
  $('#pDelta').textContent = pts.length < 2 ? '—' : `${pct > 0 ? '↑' : pct < 0 ? '↓' : ''} ${m.unit === '%' ? Math.abs(last - first).toFixed(1) + ' puntos' : Math.abs(pct).toFixed(1) + ' %'} ${pct === 0 || m.up === null ? '' : better ? 'mejor' : 'peor'}`;
  const rc = CALC.realChange(vals);
  $('#pReal').innerHTML = !rc ? (pts.length > 1 ? 'Con 5 días o más de registros se indica si el último cambio es real o ruido de medición.' : '')
    : `Último vs. promedio de los 3 anteriores: ${rc.ch > 0 ? '+' : rc.ch < 0 ? '−' : ''}${fmt(Math.abs(rc.ch))} · error típico ±${fmt(rc.te)} → `
      + (Math.abs(rc.ch) <= rc.te ? 'dentro del ruido de medición (no es un cambio claro)' : m.up === null ? 'cambio real'
        : (rc.ch > 0) === m.up ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>mejora real' : '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>empeoró de verdad');
  $('#pTitle').textContent = `${m.label}${m.unit ? ' (' + m.unit + ')' : ''} · ${m.last ? 'última medición' : 'mejor'} de cada día`;
  $('#pMsg').textContent = pts.length < 2 ? 'Guarda registros en al menos 2 días distintos para ver la tendencia.' : '';
  $('#pTable').innerHTML = pts.slice().reverse().map(p => `<tr><td>${p.day}</td><td>${fmt(p.v)}</td><td>${p.n}</td></tr>`).join('');
  CH.W = Math.max(280, Math.round($('#pChart').clientWidth) || 640);   // dibujar a tamaño real: el texto no se encoge en el celular
  CH.H = CH.W < 500 ? 220 : 250;
  CH.goal = goalOf(athlete().id, m.label)?.target ?? null;
  $('#pChart').innerHTML = lineChart(pts, best, fmt);
  bindHover(pts, fmt); CH.goal = null;
}
$('#metric').onchange = renderProgress;

// ---------- informe PDF (se imprime con la ventana del sistema → «Guardar como PDF») ----------
function buildReport() {
  const a = athlete(), ms = metrics(a.id), today = new Date().toLocaleDateString();
  const fmtM = m => v => v.toFixed(m.dec) + (m.unit ? ' ' + m.unit : '');
  const row = m => { const pts = dailyBest(m), f = fmtM(m), vals = pts.map(p => p.v);
    const best = m.up === null ? null : m.up ? Math.max(...vals) : Math.min(...vals), first = pts[0].v, last = pts.at(-1).v;
    const ch = pts.length < 2 ? '—' : m.unit === '%' ? `${last > first ? '+' : ''}${(last - first).toFixed(1)} pts` : `${last > first ? '+' : ''}${((last - first) / first * 100).toFixed(1)} %`;
    return `<tr><td>${m.label}</td><td>${best == null ? '—' : f(best)}</td><td><b>${f(last)}</b></td><td>${ch}</td><td>${new Date(pts.at(-1).day + 'T12:00').toLocaleDateString()}</td></tr>`; };
  const lastSprint = db.sprints.filter(s => s.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1)[0];
  const lastBody = db.bodies.filter(b => b.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1)[0];
  const txt = id => $(id).textContent;
  const fvOk = txt('#vF0') !== '—';
  // gráficas de las métricas con al menos 2 días (máx. 4)
  const W0 = CH.W, H0 = CH.H; CH.W = 700; CH.H = 190;
  const charts = ms.filter(m => dailyBest(m).length >= 2).slice(0, 4).map(m => {
    const pts = dailyBest(m), vals = pts.map(p => p.v), best = m.up === false ? Math.min(...vals) : Math.max(...vals);
    CH.goal = goalOf(a.id, m.label)?.target ?? null; const svg = lineChart(pts, best, fmtM(m)); CH.goal = null;
    return `<section><h2>${m.label}${m.unit ? ' (' + m.unit + ')' : ''}</h2>${svg.replace(/<div id="pTip"[^]*$/, '')}</section>`; });
  CH.W = W0; CH.H = H0;
  const goals = $('#gList').innerHTML, rd = readiness(a.id), hv = hrvStats(a.id);
  renderRadar(); const radarSvg = $('#radar').querySelector('svg')?.outerHTML ?? '';
  const injs = db.injuries.filter(x => x.athlete === a.id && injActive(x)), notes = db.notes.filter(x => x.athlete === a.id).sort(SORT_DESC).slice(0, 5);
  const extra = `<section><h2>Disponibilidad de hoy</h2><p><b>${RD[rd.lv][0]} ${RD[rd.lv][1]}</b> · ${RD[rd.lv][2]}</p><p>${rd.why.map(w => esc(w[1])).join(' · ')}</p></section>`
    + (radarSvg ? `<section><h2>Perfil frente al equipo (z)</h2><div class="rdr" style="max-width:440px">${radarSvg}</div></section>` : '')
    + (hv ? `<section><h2>Variabilidad de la frecuencia cardíaca</h2><p>ln rMSSD media 7 días ${fx(hv.m7, 2)}${isFinite(hv.bm) ? ` · base ${fx(hv.bm, 2)}` : ''} · ${esc(hv.txt)}</p></section>` : '')
    + (injs.length ? `<section><h2>Lesiones activas</h2><p>${injs.map(x => `${esc(x.zone)} (${x.days} días)`).join(' · ')}</p></section>` : '')
    + (notes.length ? `<section><h2>Notas del entrenador</h2><ul>${notes.map(x => `<li>${new Date(x.date).toLocaleDateString()}: ${esc(x.text)}</li>`).join('')}</ul></section>` : '');
  $('#report').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #15925f;padding-bottom:8px">
      <div style="display:flex;align-items:center;gap:14px">${a.foto ? `<img src="${esc(a.foto)}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover">` : ''}<div><div style="color:#15925f;font-weight:700">Ímpetu · Informe del atleta</div><h1>${esc(a.name)}</h1></div></div>
      <div style="text-align:right;color:#555">${today}</div></div>
    <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
      <div>Peso<b>${fx(a.kg, 1, 'kg')}</b></div><div>Estatura<b>${fx(a.cm, 0, 'cm')}</b></div>
      <div>Edad<b>${a.age ? a.age + ' años' : '—'}</b></div><div>Sexo<b>${a.sex === 'F' ? 'Mujer' : a.sex === 'M' ? 'Hombre' : '—'}</b></div></div>
    <section><h2>Resumen de resultados</h2>
      <table><thead><tr><th>Métrica</th><th>Mejor</th><th>Último</th><th>Cambio</th><th>Fecha</th></tr></thead>
      <tbody>${ms.map(row).join('') || '<tr><td colspan="5">Sin registros</td></tr>'}</tbody></table></section>
    ${fvOk ? `<section><h2>Perfil fuerza-velocidad vertical</h2><div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
      <div>F0<b>${txt('#vF0')}</b></div><div>V0<b>${txt('#vV0')}</b></div><div>Pmax<b>${txt('#vP')}</b></div><div>Desbalance<b>${txt('#vImb')}</b></div></div>
      <p><b>${txt('#fvDx')}</b></p></section>` : ''}
    ${lastSprint ? `<section><h2>Perfil del sprint (último, ${new Date(lastSprint.date).toLocaleDateString()})</h2><div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
      <div>F0<b>${lastSprint.F0.toFixed(2)} N/kg</b></div><div>V0<b>${lastSprint.V0.toFixed(2)} m/s</b></div><div>Pmax<b>${lastSprint.Pmax.toFixed(1)} W/kg</b></div>
      <div>Desbalance<b>${lastSprint.FVimb != null ? lastSprint.FVimb.toFixed(0) + ' %' : '—'}</b></div></div>
      ${lastSprint.FVimb != null ? `<p><b>${diagnosis(lastSprint.FVimb, lastSprint.ratio, 'sprints resistidos pesados (trineo, cuestas), fuerza máxima.', 'sprints de velocidad máxima, asistidos o con salida lanzada.')}</b></p>` : ''}</section>` : ''}
    ${lastBody ? `<section><h2>Composición corporal (${new Date(lastBody.date).toLocaleDateString()})</h2><div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
      <div>Peso<b>${fx(lastBody.kg, 1, 'kg')}</b></div><div>IMC<b>${fx(lastBody.bmi, 1)}</b></div>
      <div>% grasa<b>${lastBody.fat != null ? fx(lastBody.fat, 1, '%') : '—'}</b></div><div>Masa magra<b>${lastBody.ffm != null ? fx(lastBody.ffm, 1, 'kg') : '—'}</b></div></div></section>` : ''}
    ${db.sessions.some(x => x.athlete === a.id) ? `<section><h2>Carga de entrenamiento</h2><div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
      <div>Aguda (7 d)<b>${txt('#oAcute')}</b></div><div>Crónica<b>${txt('#oChronic')}</b></div><div>Aguda:crónica<b>${txt('#oAcwr')}</b></div><div>Bienestar 7 d<b>${txt('#oWAvg')}</b></div></div>
      <p>${txt('#oAcwrTxt')}</p></section>` : ''}
    ${extra}
    <section><h2>Objetivos</h2><table><thead><tr><th>Métrica</th><th>Objetivo</th><th>Actual</th><th>Progreso</th></tr></thead><tbody>${goals}</tbody></table></section>
    ${charts.join('')}
    <p style="color:#888;margin-top:16px;font-size:10px">Generado con Ímpetu el ${today}.</p>`;
}
// informe para la familia: el progreso de los últimos 3 meses en palabras sencillas
$('#famBtn').onclick = () => {
  const a = athlete(), from = Date.now() - 92 * 864e5, mine = x => x.athlete === a.id, D = x => new Date(x + 'T12:00').toLocaleDateString();
  const L = metrics(a.id).filter(m => m.up != null && !m.last).map(m => { const q = dailyBest(m).filter(x => Date.parse(x.day) >= from); if (q.length < 2) return null;
    const d = q.at(-1).v - q[0].v, good = m.up ? d > 0 : d < 0;
    return `<li><b>${esc(m.label)}:</b> ${fx(q[0].v, m.dec, m.unit)} → <b>${fx(q.at(-1).v, m.dec, m.unit)}</b>, ${d === 0 ? 'se mantuvo' : good ? 'mejoró' : 'bajó'} (del ${D(q[0].day)} al ${D(q.at(-1).day)})</li>`; }).filter(Boolean).slice(0, 8);
  const A = db.atts.filter(x => Date.parse(x.date) >= from && x.all.includes(a.id)), att = A.length ? A.filter(x => x.ids.includes(a.id)).length / A.length * 100 : null;
  const ses = db.sessions.filter(x => mine(x) && Date.parse(x.date) >= Date.now() - 28 * 864e5).length, notes = db.notes.filter(x => mine(x) && !x.ref).sort(SORT_DESC).slice(0, 3);
  $('#report').innerHTML = `<h1>${esc(a.name)}: cómo va su entrenamiento</h1><p>Últimos 3 meses · ${new Date().toLocaleDateString()}</p>
    <section><h2>Sus marcas</h2>${L.length ? `<ul>${L.join('')}</ul>` : '<p>Aún no hay marcas repetidas para comparar.</p>'}</section>
    <section><h2>Constancia</h2><p>${att != null ? `Asistió al ${fx(att, 0, '%')} de los entrenamientos con asistencia registrada. ` : ''}Registró ${ses} ${ses === 1 ? 'sesión' : 'sesiones'} en las últimas 4 semanas.</p></section>
    ${notes.length ? `<section><h2>Comentarios del entrenador</h2><ul>${notes.map(n => `<li>${esc(n.text)}</li>`).join('')}</ul></section>` : ''}
    <p style="color:#888;margin-top:16px;font-size:10px">En deportistas jóvenes las marcas suben y bajan con el crecimiento, el descanso y el día: lo importante es la tendencia. Compártelo solo con la autorización del atleta o de su tutor. Generado con Ímpetu.</p>`;
  const t = document.title; document.title = `Informe para la familia ${a.name}`; addEventListener('afterprint', () => { document.title = t; }, { once: true }); window.print();
};
$('#reportBtn').onclick = () => {
  renderGoalList(); buildReport();
  const t = document.title; document.title = `Informe ${athlete().name} ${new Date().toLocaleDateString('sv')}`;
  addEventListener('afterprint', () => { document.title = t; }, { once: true });
  window.print();
};
addEventListener('resize', () => { lineChart.quieto = true; try { if (mode === 'prog') renderProgress(); if (mode === 'cmp') renderCompare(); } finally { lineChart.quieto = false; } });

function niceTicks(lo, hi, n = 4) {
  if (lo === hi) { lo -= 1; hi += 1; }
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= raw);
  const ticks = []; for (let t = Math.floor(lo / step) * step; t <= hi + step * 1e-9; t += step) ticks.push(+t.toFixed(10));
  if (ticks.at(-1) < hi) ticks.push(ticks.at(-1) + step);
  return ticks;
}
console.assert(JSON.stringify(niceTicks(28, 41)) === '[25,30,35,40,45]', 'niceTicks', niceTicks(28, 41));

// Línea de una serie: eje y propio, línea 2px, puntos 8px, rejilla tenue, etiquetas solo en el mejor y el último.
const CH = { W: 640, H: 250, l: 44, r: 16, t: 30, b: 28 };
function chartScales(pts) {   // CH.goal: si hay objetivo, también entra en la escala
  const ts = pts.map(p => Date.parse(p.day)), t0 = ts[0], t1 = ts.at(-1) === t0 ? t0 + 864e5 : ts.at(-1);
  const vs = pts.map(p => p.v).concat(CH.goal != null ? [CH.goal] : []);
  const ticks = niceTicks(Math.min(...vs), Math.max(...vs));
  const y0 = ticks[0], y1 = ticks.at(-1);
  const X = t => CH.l + (pts.length === 1 ? (CH.W - CH.l - CH.r) / 2 : (t - t0) / (t1 - t0) * (CH.W - CH.l - CH.r));
  const Y = v => CH.t + (1 - (v - y0) / (y1 - y0)) * (CH.H - CH.t - CH.b);
  return { X, Y, ticks, ts };
}
function lineChart(pts, best, fmt) {
  const { X, Y, ticks, ts } = chartScales(pts);
  // la línea se dibuja de izquierda a derecha la primera vez que se ve con estos datos (no al girar el teléfono ni al refrescar)
  const vistas = lineChart.vistas ??= new Set(), clave = pts.map(p => p.day + ':' + p.v).join('|') + '#' + CH.goal, dib = !lineChart.quieto && !vistas.has(clave);
  vistas.add(clave); if (dib) requestAnimationFrame(trazas);
  const xy = pts.map((p, i) => [X(ts[i]), Y(p.v)]);
  const dm = d => d.slice(8, 10) + '/' + d.slice(5, 7);
  const xLabels = pts.length <= 6 ? pts.map((p, i) => i) : [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
  const bi = pts.findIndex(p => p.v === best), li = pts.length - 1;
  const label = (i, txt) => `<text x="${xy[i][0]}" y="${xy[i][1] - 12}" text-anchor="${i === 0 ? 'start' : i === li ? 'end' : 'middle'}" style="fill:var(--tx);font-size:12px;font-weight:600">${txt}</text>`;
  return `<svg${dib ? ' class="trazaEsp"' : ''} viewBox="0 0 ${CH.W} ${CH.H}" style="width:100%;display:block;margin-top:8px" role="img" aria-label="Progreso">
    ${ticks.map(t => `<line x1="${CH.l}" x2="${CH.W - CH.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="#2b3834" stroke-width="1"/>
      <text x="${CH.l - 8}" y="${Y(t) + 4}" text-anchor="end">${+t.toFixed(2)}</text>`).join('')}
    ${xLabels.map(i => `<text x="${xy[i][0]}" y="${CH.H - 8}" text-anchor="${i === 0 && pts.length > 1 ? 'start' : i === li && pts.length > 1 ? 'end' : 'middle'}">${dm(pts[i].day)}</text>`).join('')}
    ${CH.goal != null ? `<line x1="${CH.l}" x2="${CH.W - CH.r}" y1="${Y(CH.goal)}" y2="${Y(CH.goal)}" stroke="#ffb547" stroke-width="1.5" stroke-dasharray="6 4"/>
      <text x="${CH.W - CH.r}" y="${Y(CH.goal) - 5}" text-anchor="end" style="fill:#ffb547;font-size:12px;font-weight:600">Objetivo ${fmt(CH.goal)}</text>` : ''}
    <polyline${dib ? ' class="traza" pathLength="1"' : ''} points="${xy.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <g${dib ? ' class="trazaPts"' : ''}>${xy.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="var(--acc)" stroke="var(--card)" stroke-width="2"/>`).join('')}</g>
    ${label(li, fmt(pts[li].v))}${bi !== li ? label(bi, 'Mejor ' + fmt(best)) : ''}
    <line id="pCross" y1="${CH.t}" y2="${CH.H - CH.b}" stroke="var(--mut)" stroke-width="1" stroke-dasharray="3 3" visibility="hidden"/>
    <circle id="pDot" r="6" fill="var(--acc)" stroke="var(--tx)" stroke-width="2" visibility="hidden"/>
    <rect id="pHit" x="${CH.l}" y="0" width="${CH.W - CH.l - CH.r}" height="${CH.H}" fill="transparent" style="touch-action:pan-y"/>
  </svg><div id="pTip" style="position:absolute;pointer-events:none;background:var(--raise);border:1px solid var(--line);border-radius:8px;padding:6px 8px;font-size:13px;display:none;white-space:nowrap"></div>`;
}
// crosshair + tooltip: el punto más cercano en x al dedo/cursor
function bindHover(pts, fmt) {
  const hit = $('#pHit'); if (!hit) return;
  const svg = hit.ownerSVGElement, tip = $('#pTip'), { X, Y, ts } = chartScales(pts);
  const show = e => {
    const r = svg.getBoundingClientRect(), k = r.width / CH.W, mx = (e.clientX - r.left) / k;
    let i = 0; ts.forEach((t, j) => { if (Math.abs(X(t) - mx) < Math.abs(X(ts[i]) - mx)) i = j; });
    const x = X(ts[i]), y = Y(pts[i].v);
    $('#pCross').setAttribute('x1', x); $('#pCross').setAttribute('x2', x); $('#pCross').setAttribute('visibility', 'visible');
    $('#pDot').setAttribute('cx', x); $('#pDot').setAttribute('cy', y); $('#pDot').setAttribute('visibility', 'visible');
    tip.innerHTML = `<span class="mut">${new Date(pts[i].day + 'T12:00').toLocaleDateString()}</span><br><b>${fmt(pts[i].v)}</b>${pts[i].n > 1 ? ` <span class="mut">· ${pts[i].n} intentos</span>` : ''}`;
    tip.style.display = 'block';
    const left = Math.min(Math.max(x * k - tip.offsetWidth / 2, 0), r.width - tip.offsetWidth);
    tip.style.left = left + 'px'; tip.style.top = Math.max(y * k - tip.offsetHeight - 14, 0) + 'px';
  };
  const hide = () => { tip.style.display = 'none'; $('#pCross').setAttribute('visibility', 'hidden'); $('#pDot').setAttribute('visibility', 'hidden'); };
  hit.onpointermove = hit.onpointerdown = show;
  hit.onpointerleave = hide;
}

// ---------- calculadoras ----------
// Fórmulas puras (se comprueban con checkCalc() en la consola).
const CALC = {
  bmi: (kg, cm) => kg / (cm / 100) ** 2,
  bmiClass: b => b < 18.5 ? 'Bajo peso' : b < 25 ? 'Normal' : b < 30 ? 'Sobrepeso' : 'Obesidad',
  navyFat: (sex, cm, waist, neck, hip) => sex === 'F'
    ? 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(cm)) - 450
    : 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(cm)) - 450,
  bmr: (sex, kg, cm, age) => 10 * kg + 6.25 * cm - 5 * age + (sex === 'F' ? -161 : 5),
  oneRM: (w, r) => r === 1 ? w : (w * (1 + r / 30) + w * 36 / (37 - r)) / 2,
  hrMax: age => 208 - 0.7 * age,
  cooperVo2: d => (d - 504.9) / 44.73,
  rpePct: (reps, rpe) => 1 / (1 + (reps + 10 - rpe - 1) / 30),   // Epley con reps en reserva; 1 rep a RPE 10 = 100 %
  riegel: (t1, d1, d2) => t1 * (d2 / d1) ** 1.06,
  navette: (v, age) => age < 18 ? 31.025 + 3.238 * v - 3.248 * age + 0.1536 * v * age : 6 * v - 24.4,
  // error típico (Hopkins 2000): DE de las diferencias entre días seguidos ÷ √2, sin contar el último valor
  realChange: vals => {
    if (vals.length < 5) return null;
    const prev = vals.slice(0, -1), d = prev.slice(1).map((x, i) => x - prev[i]), md = d.reduce((a, b) => a + b, 0) / d.length;
    const te = Math.sqrt(d.reduce((a, x) => a + (x - md) ** 2, 0) / (d.length - 1)) / Math.SQRT2, base = prev.slice(-3);
    return { te, ch: vals.at(-1) - base.reduce((a, b) => a + b, 0) / base.length };
  },
  // Moore 2015: años desde el pico de velocidad de crecimiento
  moore: (sex, age, cm, sit) => sex === 'F' ? -7.709133 + 0.0042232 * age * cm : -8.128741 + 0.0070346 * age * sit,
  // Buchheit 2008: G = 1 hombre, 2 mujer
  iftVo2: (v, sex, age, kg) => 28.3 - 2.15 * (sex === 'F' ? 2 : 1) - 0.741 * age - 0.0357 * kg + 0.0586 * age * v + 1.03 * v,
  ybal: (a, pm, pl, leg) => (a + pm + pl) / (3 * leg) * 100,
  sweat: (pre, post, drink, urine, min) => { const L = pre - post + drink - urine; return { L, rate: L / (min / 60), pct: (pre - post) / pre * 100 }; },
};
const parseTime = txt => {   // "22:30", "1:05:00" o segundos
  const p = String(txt).trim().split(':').map(Number);
  return p.length && p.every(x => x >= 0) && p.at(-1) >= 0 ? p.reduce((a, x) => a * 60 + x, 0) || NaN : NaN;
};
const fmtTime = sec => { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = String(sec % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
// ponytail: rsi de las series Bosco se reescala de forma aproximada y la fatiga no se toca (no se guardan los frames de cada salto)
const FRAME_FIX = 1796099429761;   // saltos guardados antes de corregir el sesgo de un frame
{ let n = 0;
  db.jumps.forEach(r => {
    if (!(r.u < FRAME_FIX) || !(r.fps > 0) || !(r.ft > 1000 / r.fps)) return;
    const d = 1 / r.fps, t = r.ft / 1000, h0 = r.h, ct0 = r.ct;
    if (['BOSCO', 'HOP'].includes(r.type)) {   // media de g·t²/8 con todos los vuelos 1 frame más cortos
      r.h = h0 - G / 8 * (2 * d * t - d * d) * 100; r.ft = (t - d) * 1000;
      if (r.ct > 0) { r.ct += d * 1000; if (r.rsi > 0) r.rsi *= r.h / h0 * ct0 / r.ct; }
      if (r.dur > d && r.n > 0 && r.pwkg > 0) {
        const kg = r.pw / r.pwkg; r.dur -= d; const Tv = r.n * r.ft / 1000;
        r.pwkg = G ** 2 * Tv * r.dur / (4 * r.n * (r.dur - Tv)); if (kg > 0) r.pw = r.pwkg * kg;
        if (r.stiff > 0 && kg > 0 && r.ct > 0) r.stiff = CALC.stiffness(kg, r.ft / 1000, r.ct / 1000) / 1000;
      }
    } else {
      r.ft = (t - d) * 1000; r.h = heightFromFlight(t - d) * 100;
      if (Number.isFinite(r.pw)) r.pw += 60.7 * (r.h - h0);   // Sayers: lineal en la altura
      if (r.ct > 0) { r.ct += d * 1000; r.rsi = r.h / 100 / (r.ct / 1000); }
    }
    r.u = Date.now(); n++;
  });
  // tiempo de contacto en carrera (sprint): mismo sesgo; ct y ft se guardan en segundos
  db.tests.forEach(r => {
    if (r.test !== 'gct' || !(r.u < 1796099741700) || !(r.fps > 0) || !(r.ct > 0)) return;
    r.ct += 1 / r.fps; if (r.ft > 1 / r.fps) r.ft -= 1 / r.fps; r.u = Date.now(); n++;
  });
  if (n) persistLocal(); }
function checkCalc() {
  const near = (a, b, t = 0.1) => console.assert(Math.abs(a - b) < t, a, b);
  near(CALC.bmi(70, 175), 22.86); near(CALC.bmr('M', 70, 175, 25), 1673.75); near(CALC.bmr('F', 60, 165, 30), 1320.25);
  near(CALC.navyFat('M', 178, 85, 38), 16.4, 0.2); near(CALC.oneRM(100, 1), 100); near(CALC.oneRM(100, 5), 114.6);
  near(CALC.hrMax(20), 194); near(CALC.cooperVo2(2800), 51.3);
  near(CALC.rpePct(1, 10), 1, 1e-9); near(CALC.rpePct(5, 10), 0.882, 0.001); near(CALC.rpePct(3, 8), 0.882, 0.001);
  near(CALC.riegel(1200, 5000, 10000), 2502, 1); near(CALC.navette(13, 30), 53.6); near(parseTime('22:30'), 1350); near(parseTime('1:05:00'), 3900);
  console.assert(fmtTime(59.6) === '1:00' && fmtTime(3725) === '1:02:05', 'fmtTime');
  console.assert(JSON.stringify(CALC.plates(102.5, 20)) === '{"out":[25,15,1.25],"rest":0}', 'plates', CALC.plates(102.5, 20));
  near(CALC.plates(101, 20).rest, 1, 1e-9);
  const w = [100, 0, 0, 0, 0, 0, 0], r = CALC.acwr([...w, ...w, ...w, ...w]); near(r.ratio, 1, 1e-9); near(CALC.acwr([...w, ...Array(21).fill(0)]).ratio, 4, 1e-9);
  near(CALC.monotony([50, 50, 50, 50, 50, 50, 60]), 14.7, 0.05);
  near(CALC.dots('M', 100, 700), 430.9, 0.2); near(CALC.dots('F', 60, 300), 332.6, 0.1);
  const ra = CALC.rast(70, [5, 5, 5, 5, 5, 5.5]); near(ra.max, 686); near(ra.min, 515.4, 0.1); near(ra.dec, 1.67, 0.01);
  console.assert(JSON.stringify(parseTimes('4,9 5.0;5,25')) === '[4.9,5,5.25]', 'parseTimes');
  // Bosco: 15 saltos de 0,5 s de vuelo y 0,5 s de contacto a 100 fps → 30,7 cm y P = 9,81²·7,5·14,5/(4·15·7) ≈ 24,9 W/kg
  const bp = Array.from({ length: 15 }, (_, i) => [i * 100, i * 100 + 51]), bo = boscoStats(bp, 100);
  near(airRho(0, 20), 1.204, 0.001); near(airRho(2600, 14), 0.895, 0.005);
  near(parallaxD(30, 1, 10, 15), 31.5, 1e-9); near(parallaxD(0, 1, 10, 15), -1.5, 1e-9); near(parallaxD(20, 0, 10, 15), 20, 1e-9);
  { const m = { vmax: 9, tau: 1.2 }; near(sprintX(sprintT(20, m), m), 20, 1e-6); }
  near(flightT(10, 61, 100), 0.5, 1e-9); near(contactT(61, 80, 100), 0.2, 1e-9); near(heightErr(0.5, 100), 1.23, 0.01);
  const nav = beepPlan('nav'), yo = beepPlan('yoyo');
  console.assert(nav[0].n === 7 && nav.filter(e => e.stage === 2).length === 8, 'navette etapas', nav[0].n);
  near(nav[0].s, 8.47, 0.01); near(yo.filter(e => e.leg === 2).at(-1).dist, 3640, 1e-9); near(CALC.yoyoVo2(1000), 44.8);
  near(CALC.stiffness(70, 0.25, 0.18) / 1000, 31.77, 0.05); near(angle3([1, 0], [0, 0], [0, 1]), 90, 1e-9); near(incline([0, 0], [1, 1]).vsH, 45, 1e-9);
  near(lv1RM([[60, 1], [100, 0.6]], 0.3), 130, 1e-6); const st = strideStats([0, 25, 50, 75, 100], 100, 8); near(st.freq, 4, 1e-9); near(st.len, 2, 1e-9);
  near(CALC.refLevel(45, [30, 40, 50], true), 2, 1e-9); near(CALC.refLevel(1.8, [2, 1.85, 1.75], false), 2, 1e-9); near(CALC.round25(81.2), 80, 1e-9);
  const rc = CALC.realChange([10, 11, 10, 11, 12]); near(rc.te, 0.8165, 1e-3); near(rc.ch, 1.3333, 1e-3); console.assert(CALC.realChange([1, 2, 3, 4]) === null, 'realChange');
  near(CALC.moore('M', 14, 0, 80), -0.25, 1e-3); near(CALC.moore('F', 12, 150), -0.1074, 1e-3); near(CALC.iftVo2(19, 'M', 20, 70), 50.67, 0.01);
  near(CALC.ybal(60, 100, 95, 85), 100, 1e-9); const sw = CALC.sweat(70, 69, 0.5, 0, 60); near(sw.rate, 1.5, 1e-9); near(sw.pct, 1.4286, 1e-3);
  const ift = beepPlan('ift'); console.assert(ift[0].v === 8 && ift.filter(e => e.stage === 1 && e.run).reduce((a, e) => a + e.s, 0) - 30 < 1e-9 && ift.find(e => !e.run).s === 15, 'ift');
  near(CALC.lsi(90, 100), 90, 1e-9); near(CALC.lsi(2.2, 2, true), 90.909, 1e-3);
  const lr = CALC.loadRange(2700); near(4 * lr.hi / (2700 + lr.hi), 1.3, 1e-9); near(4 * lr.lo / (2700 + lr.lo), 0.8, 1e-9);
  console.assert(parseDay('5/3/2026') === new Date('2026-03-05T12:00').toISOString() && parseDay('2026-03-05') === parseDay('05/03/2026') && parseDay('hola') === null, 'parseDay');
  near(bo.h, 30.66, 0.05); near(bo.dur, 14.5, 1e-9); near(bo.pwkg, 24.9, 0.1); near(bo.ct, 500, 1e-6); near(bo.fatigue, 0, 1e-9);
  return 'ok';
}
const nv = id => { const x = parseFloat($(id).value); return x > 0 ? x : NaN; };
const fx = (x, d = 0, unit = '') => isFinite(x) ? (LANG === 'en' ? x.toFixed(d) : x.toFixed(d).replace('.', ',')) + (unit && ' ' + unit) : '—';
// TMB (Mifflin-St Jeor) × actividad × objetivo; proteína 1,8 g/kg (2,2 al perder grasa), grasas 25 %, resto carbohidratos
function macroTarget(sex, kg, cm, age, act, goal) {
  const bmr = CALC.bmr(sex, kg, cm, age), tdee = bmr * act, kcal = tdee * goal;
  const prot = kg * (goal < 1 ? 2.2 : 1.8), fatG = kcal * 0.25 / 9, cho = Math.max(0, (kcal - prot * 4 - fatG * 9) / 4);
  return { bmr, tdee, kcal, prot, fatG, cho };
}
function fillTools() {   // pasa los datos del atleta a los campos (sin pisar lo que se está escribiendo)
  const a = athlete();
  [['#tKg', a.kg], ['#tCm', a.cm], ['#tAge', a.age ?? ''], ['#tSex', a.sex ?? 'M']]
    .forEach(([id, val]) => { if (document.activeElement !== $(id)) $(id).value = val; });
  calcTools();
}
// somatotipo antropométrico de Heath-Carter (Carter y Heath 1990; Carter 2002, manual de instrucciones)
const SOMA_IN = ['sTri', 'sSub', 'sSup', 'sCalf', 'sHum', 'sFem', 'sArm', 'sCalfG'];
// ectomorfia: solo depende de estatura y peso (índice estatura / raíz cúbica del peso)
const ectoHC = (kg, cm, hwr = cm / Math.cbrt(kg)) => Math.max(0.1, hwr >= 40.75 ? 0.732 * hwr - 28.58 : hwr > 38.25 ? 0.463 * hwr - 17.63 : 0.1);
function somatotype(kg, cm, [tri, sub, sup, calf, hum, fem, arm, calfG]) {
  const X = (tri + sub + sup) * 170.18 / cm;
  const endo = -0.7182 + 0.1451 * X - 0.00068 * X ** 2 + 0.0000014 * X ** 3;
  const meso = 0.858 * hum + 0.601 * fem + 0.188 * (arm - tri / 10) + 0.161 * (calfG - calf / 10) - 0.131 * cm + 4.5;
  return [endo, meso, ectoHC(kg, cm)].map(v => Math.max(0.1, v));
}
// las 13 categorías: dominante si supera al siguiente por más de ½; iguales si difieren ½ o menos; central si ninguno se aleja más de 1
function somaClass(S) {
  const N = [['Endomorfo', 'endomórfico'], ['Mesomorfo', 'mesomórfico'], ['Ectomorfo', 'ectomórfico']];
  const o = [0, 1, 2].sort((x, y) => S[y] - S[x]), [a, b, c] = o.map(i => S[i]);
  if (a - c <= 1) return 'Central (los tres componentes parecidos)';
  if (a - b <= 0.5) { const [x, y] = [o[0], o[1]].sort((i, j) => [1, 0, 2].indexOf(i) - [1, 0, 2].indexOf(j)); return `${N[x][0]}-${N[y][0].toLowerCase()}`; }
  return b - c <= 0.5 ? `${N[o[0]][0]} balanceado` : `${N[o[0]][0]} ${N[o[1]][1]}`;
}
function calcSoma(kg, cm) {
  const v = SOMA_IN.map(i => nv('#' + i)), ok = isFinite(kg) && isFinite(cm) && v.every(x => isFinite(x) && x > 0);
  const S = ok ? somatotype(kg, cm, v) : null;
  ['#oEndo', '#oMeso', '#oEcto'].forEach((k, i) => $(k).textContent = S ? fx(S[i], 1) : '—');
  $('#oSomaC').textContent = S ? `${somaClass(S)} (${S.map(x => fx(x, 1)).join(' – ')})` : 'Completa las 8 medidas, el peso y la estatura.';
  // somatocarta: X = ecto − endo, Y = 2·meso − (endo + ecto); cada unidad = 8 px
  const ax = (x, y, t, a) => `<text x="${x}" y="${y}" text-anchor="${a}" fill="var(--mut)" font-size="10">${t}</text>`;
  $('#oSomaG').innerHTML = `<path d="M-96 64 Q0 -150 96 64 Q0 110 -96 64Z" fill="none" stroke="var(--line)"/><line x1="0" y1="-100" x2="0" y2="40" stroke="var(--line)"/>`
    + ax(0, -104, 'Mesomorfo', 'middle') + ax(-100, 82, 'Endomorfo', 'start') + ax(100, 82, 'Ectomorfo', 'end')
    + (S ? `<circle cx="${Math.max(-100, Math.min(100, (S[2] - S[0]) * 8))}" cy="${Math.max(-100, Math.min(100, -(2 * S[1] - S[0] - S[2]) * 8))}" r="6" fill="var(--acc)"/>` : '');
  return S;
}
$('#saveSoma').onclick = () => {
  const kg = nv('#tKg'), cm = nv('#tCm'), S = calcSoma(kg, cm);
  if (!S) return $('#somaMsg').textContent = 'Faltan medidas: escribe las 8, el peso y la estatura.';
  const m = Object.fromEntries(SOMA_IN.map(i => [i, nv('#' + i)]));
  db.bodies.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), kg, cm, bmi: CALC.bmi(kg, cm), soma: S.map(x => +x.toFixed(1)), sm: m });
  persist(); renderHist(); $('#somaMsg').textContent = 'Somatotipo guardado ✓ ' + somaClass(S);
};
function renderVal() {
  const a = athlete(); if (!a) return;
  const k = $('#valM').value, rk = k === 'h' ? 'ref' : 'refR', nm = t => $(`#type option[value="${t}"]`)?.textContent ?? t;
  const J = db.jumps.filter(j => j.athlete === a.id && j.fps && isFinite(j[k])).sort((x, y) => x.date < y.date ? 1 : -1).slice(0, 30);
  $('#valTb').innerHTML = J.length ? J.map(j => `<tr><td>${new Date(j.date).toLocaleDateString()}</td><td>${esc(nm(j.type))}</td><td>${fx(j[k], 1, 'cm')}</td><td><input type="number" step="0.1" min="0" inputmode="decimal" data-vref="${j.id}" value="${j[rk] ?? ''}" style="width:90px" aria-label="Referencia en cm"></td></tr>`).join('')
    : '<tr><td colspan="4" class="mut">Este atleta todavía no tiene saltos medidos con la cámara.</td></tr>';
  $$('[data-vref]').forEach(i => i.onchange = () => { const j = db.jumps.find(x => x.id === i.dataset.vref), v = +i.value; if (!j) return;
    if (i.value && v > 0) j[rk] = v; else delete j[rk]; j.u = Date.now(); persist(); renderVal(); });
  const P = J.filter(j => j[rk] > 0), D = P.map(j => j[k] - j[rk]), n = D.length;
  if (n < 5) { $('#valStats').innerHTML = ''; $('#valTxt').textContent = n ? `${n} de 5 pares como mínimo: escribe la referencia de ${5 - n} saltos más.` : 'Escribe la referencia de al menos 5 saltos.'; return; }
  const b = mean(D), sd = sdev(D), lo = b - 1.96 * sd, hi = b + 1.96 * sd, mae = mean(D.map(Math.abs)), pct = mean(P.map((j, i) => Math.abs(D[i]) / j[rk] * 100));
  $('#valStats').innerHTML = [['Pares', n], ['Sesgo', fx(b, 1, 'cm')], ['Límites 95 %', `${fx(lo, 1)} a ${fx(hi, 1, 'cm')}`], ['Error típico', fx(sd / Math.SQRT2, 1, 'cm')], ['Error medio', `${fx(mae, 1, 'cm')} (${fx(pct, 1, '%')})`]].map(([t, v]) => `<div>${t}<b>${v}</b></div>`).join('');
  $('#valTxt').textContent = `De media la cámara marca ${fx(Math.abs(b), 1, 'cm')} ${b >= 0 ? 'más' : 'menos'} que la referencia; el 95 % de las diferencias cae entre ${fx(lo, 1)} y ${fx(hi, 1, 'cm')}.`;
}
$('#valM').onchange = renderVal;
function calcTools() {
  renderVal();
  const kg = nv('#tKg'), cm = nv('#tCm'), age = nv('#tAge'), sex = $('#tSex').value;
  $('#tHipL').classList.toggle('hide', sex !== 'F');
  // composición corporal
  const bmi = CALC.bmi(kg, cm), waist = nv('#tWaist'), neck = nv('#tNeck'), hip = nv('#tHip');
  const fat = CALC.navyFat(sex, cm, waist, neck, hip), okFat = fat > 2 && fat < 60;
  $('#oBmi').textContent = fx(bmi, 1); $('#oBmiC').textContent = isFinite(bmi) ? CALC.bmiClass(bmi) : '—';
  $('#oFat').textContent = okFat ? fx(fat, 1, '%') : '—';
  $('#oFm').textContent = okFat ? fx(kg * fat / 100, 1, 'kg') : '—';
  $('#oFfm').textContent = okFat ? fx(kg * (1 - fat / 100), 1, 'kg') : '—';
  const whtr = waist / cm;
  $('#oWhtr').innerHTML = isFinite(whtr) ? fx(whtr, 2) + `<small> ${whtr < 0.5 ? 'saludable' : 'riesgo aumentado'}</small>` : '—';
  calcSoma(kg, cm);
  // energía
  const { bmr, tdee, kcal, prot, fatG, cho } = macroTarget(sex, kg, cm, age, +$('#tAct').value, +$('#tGoal').value);
  $('#oBmr').textContent = fx(bmr, 0, 'kcal'); $('#oTdee').textContent = fx(tdee, 0, 'kcal'); $('#oKcal').textContent = fx(kcal, 0, 'kcal');
  $('#oProt').textContent = fx(prot, 0, 'g'); $('#oFatG').textContent = fx(fatG, 0, 'g'); $('#oCho').textContent = fx(cho, 0, 'g');
  $('#oWater').textContent = fx(kg * 0.035, 1, 'L');
  if (!isFinite(age)) $('#oBmr').innerHTML = '<small>falta la edad</small>';
  // 1RM
  const reps = Math.round(nv('#tReps')), rm = reps <= 12 ? CALC.oneRM(nv('#tLift'), reps) : NaN;
  $('#o1rm').textContent = fx(rm, 1, 'kg'); $('#oRel').textContent = fx(rm / kg, 2, '× peso');
  $('#oPct').innerHTML = isFinite(rm) ? [[95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [65, 15], [60, 20]]
    .map(([p, r]) => `<tr><td>${p} %</td><td>${fx(Math.round(rm * p / 100 * 2) / 2, 1, 'kg')}</td><td>${r}</td></tr>`).join('') : '';
  // FC
  const mhr = nv('#tMhr') || CALC.hrMax(age), rhr = nv('#tRhr'), hrr = mhr - rhr;
  $('#oMhr').textContent = fx(mhr, 0, 'lpm'); $('#oHrr').textContent = fx(hrr, 0, 'lpm');
  const bpm = p => isFinite(hrr) ? rhr + hrr * p : mhr * p;   // sin FC de reposo: % de la FC máx
  $('#oZones').innerHTML = isFinite(mhr) ? [['Z1 · Recuperación', 50, 60], ['Z2 · Aeróbica base', 60, 70], ['Z3 · Tempo', 70, 80],
    ['Z4 · Umbral', 80, 90], ['Z5 · VO₂máx', 90, 100]]
    .map(([z, a, b]) => `<tr><td>${z}</td><td>${a}–${b} %</td><td>${Math.round(bpm(a / 100))}–${Math.round(bpm(b / 100))} lpm</td></tr>`).join('') : '';
  // Cooper
  const d = nv('#tCooper'), vam = d / 200, pace = 60 / vam;
  $('#oVo2').textContent = fx(CALC.cooperVo2(d), 1, 'ml/kg/min'); $('#oVam').textContent = fx(vam, 1, 'km/h');
  $('#oPace').textContent = isFinite(pace) ? fmtTime(pace * 60) + ' min/km' : '—';
  // RPE / RIR
  const rm1 = nv('#tRm') || rm, rr = Math.round(nv('#tRpeReps')), rpe = +$('#tRpe').value;
  $('#tRm').placeholder = isFinite(rm) ? `calculado: ${fx(rm, 1)}` : 'ej. 120';
  const load = r => Math.round(rm1 * CALC.rpePct(rr, r) * 2) / 2;   // redondeo a 0,5 kg
  $('#oRpeLoad').textContent = rr >= 1 && rr <= 12 ? fx(load(rpe), 1, 'kg') : '—';
  $('#oRir').textContent = fx(10 - rpe, 1).replace(',0', '');
  $('#oRpeTab').innerHTML = isFinite(rm1) && rr >= 1 && rr <= 12 ? [10, 9, 8, 7, 6].map(r =>
    `<tr><td>${r}</td><td>${10 - r}</td><td>${fx(CALC.rpePct(rr, r) * 100, 0)} %</td><td>${fx(load(r), 1, 'kg')}</td></tr>`).join('') : '';
  // ritmo y predicción
  const pd = nv('#tPdist'), pt = parseTime($('#tPtime').value), kmh = pd / pt * 3.6;
  $('#oKmh').textContent = fx(kmh, 1, 'km/h'); $('#oMs').textContent = fx(pd / pt, 2, 'm/s');
  $('#oMinKm').textContent = isFinite(kmh) ? fmtTime(pt / pd * 1000) + ' min/km' : '—';
  $('#oMin400').textContent = isFinite(kmh) ? fmtTime(pt / pd * 400) : '—';
  $('#oRiegel').innerHTML = isFinite(kmh) ? [[400, '400 m'], [800, '800 m'], [1500, '1500 m'], [3000, '3 km'], [5000, '5 km'], [10000, '10 km'], [21097, 'Media maratón'], [42195, 'Maratón']]
    .filter(([d]) => d !== pd).map(([d, n]) => { const t = CALC.riegel(pt, pd, d);
      return `<tr><td>${n}</td><td>${fmtTime(t)}</td><td>${fmtTime(t / d * 1000)} /km</td></tr>`; }).join('') : '';
  // Course Navette
  const stage = nv('#tNav'), vNav = 8 + 0.5 * stage;
  calcPlates(); calcJumpIdx(); calcRast(); calcDots();
  $('#oNavV').textContent = fx(vNav, 1, 'km/h'); $('#oNavVo2').textContent = fx(CALC.navette(vNav, age), 1, 'ml/kg/min');
  calcNew(sex, kg, cm, age);
}
$$('[data-show=tools] input, [data-show=tools] select').forEach(el => el.addEventListener('input', calcTools));
['#tKg', '#tCm', '#tAge', '#tSex'].forEach(id => $(id).addEventListener('change', () => {
  const a = athlete(), kg = nv('#tKg'), cm = nv('#tCm'), age = nv('#tAge');
  Object.assign(a, { sex: $('#tSex').value, u: Date.now() },
    kg && { kg }, cm && { cm }, age && { age: Math.round(age) });
  persist(); renderAthletes();
}));

// ---------- nutrición ----------
const MEALS = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'];
// [nombre, kcal, proteína, grasa, carbohidratos] por 100 g, y ración típica [g, nombre].
// Fuentes: USDA FoodData Central SR Legacy (2018) e ICBF, Tabla de Composición de Alimentos Colombianos (2018) para los alimentos colombianos.
// Sin valor oficial (valores típicos de etiqueta o de receta): barra de proteína, gel energético, seitán, proteína vegetal en polvo, kumis, cuajada, queso costeño,
// arepa de chócolo, pandebono, almojábana, buñuelo, mogolla, tamal, chicharrón, bocadillo y malta. Granadilla: valor del maracuyá. Aguapanela y jugos naturales: calculados con una receta casera típica.
const FOODS = [
  ['Arroz blanco cocido', 130, 2.7, 0.3, 28, 150, 'taza'], ['Arroz integral cocido', 123, 2.7, 1, 25.6, 150, 'taza'], ['Pasta cocida', 158, 5.8, 0.9, 30.9, 140, 'taza'],
  ['Pan blanco', 266, 8.9, 3.3, 49.4, 30, 'rebanada'], ['Pan integral', 252, 12.5, 3.5, 42.7, 30, 'rebanada'], ['Avena en hojuelas', 379, 13.2, 6.5, 67.7, 40, 'media taza'],
  ['Quinua cocida', 120, 4.4, 1.9, 21.3, 150, 'taza'], ['Papa cocida', 86, 1.7, 0.1, 20, 150, 'unidad mediana'], ['Batata cocida', 76, 1.4, 0.1, 17.7, 150, 'unidad'],
  ['Yuca cocida', 157, 0.7, 0.2, 36.6, 150, 'porción'], ['Plátano verde cocido', 133, 0.9, 0.3, 30.6, 150, 'porción'], ['Mazorca cocida', 96, 3.4, 1.5, 21, 100, 'mazorca'],
  ['Tortilla de maíz', 218, 5.7, 2.9, 44.6, 30, 'unidad'], ['Arepa de maíz', 162, 4.1, 0, 36.3, 90, 'unidad'], ['Galletas de soda', 418, 9.5, 8.6, 74.1, 25, 'paquete'],
  ['Cereal de maíz (copos)', 384, 5.9, 0.9, 88, 30, 'taza'], ['Granola', 489, 13.7, 24.3, 53.9, 50, 'media taza'], ['Lentejas cocidas', 116, 9, 0.4, 20.1, 180, 'taza'],
  ['Fríjoles cocidos', 127, 8.7, 0.5, 22.8, 180, 'taza'], ['Garbanzos cocidos', 164, 8.9, 2.6, 27.4, 160, 'taza'],
  ['Pechuga de pollo cocida', 165, 31, 3.6, 0, 120, 'filete'], ['Muslo de pollo cocido', 179, 24.8, 8.2, 0, 100, 'unidad'], ['Pollo asado con piel', 239, 27.3, 13.6, 0, 250, 'cuarto'],
  ['Carne de res magra cocida', 187, 29.5, 6.7, 0, 120, 'bistec'], ['Carne molida cocida', 250, 25.9, 15.4, 0, 100, 'porción'], ['Lomo de cerdo cocido', 248, 27.1, 14.7, 0, 120, 'filete'],
  ['Pescado blanco cocido', 128, 26.2, 2.7, 0, 150, 'filete'], ['Salmón cocido', 206, 22.1, 12.4, 0, 120, 'filete'], ['Atún en agua (lata)', 116, 25.5, 0.8, 0, 120, 'lata escurrida'],
  ['Atún en aceite (lata)', 198, 29.1, 8.2, 0, 120, 'lata escurrida'], ['Huevo entero', 143, 12.6, 9.5, 0.7, 50, 'unidad'], ['Clara de huevo', 52, 10.9, 0.2, 0.7, 33, 'unidad'],
  ['Jamón de pavo', 134, 19.6, 5.8, 0.9, 20, 'lonja'], ['Jamón de cerdo', 143, 14.6, 5.7, 8.3, 20, 'lonja'], ['Salchicha', 315, 11.7, 28.1, 3, 45, 'unidad'], ['Tofu', 76, 8, 4.8, 1.9, 100, 'porción'],
  ['Leche entera', 61, 3.2, 3.3, 4.8, 240, 'vaso'], ['Leche descremada', 34, 3.4, 0.1, 5, 240, 'vaso'], ['Leche chocolatada', 83, 3.2, 3.4, 10.3, 240, 'vaso'],
  ['Yogur natural', 61, 3.5, 3.3, 4.7, 200, 'envase'], ['Yogur griego natural', 97, 9, 5, 4, 170, 'envase'], ['Yogur griego descremado', 59, 10.2, 0.4, 3.6, 170, 'envase'],
  ['Queso fresco', 299, 18.1, 23.8, 3, 30, 'tajada'], ['Queso mozzarella', 296, 22.9, 21.4, 3.1, 30, 'tajada'], ['Queso cheddar', 410, 24.3, 33.8, 2.1, 30, 'tajada'], ['Requesón', 98, 11, 4.3, 3.4, 100, 'media taza'],
  ['Aceite de oliva', 884, 0, 100, 0, 14, 'cucharada'], ['Mantequilla', 717, 0.9, 81, 0.1, 14, 'cucharada'], ['Aguacate', 160, 2, 14.7, 8.5, 100, 'media unidad'],
  ['Maní', 567, 25.8, 49, 16, 30, 'puñado'], ['Almendras', 579, 21, 50, 22, 30, 'puñado'], ['Nueces', 654, 15, 65, 14, 30, 'puñado'],
  ['Mantequilla de maní', 598, 22.2, 51.4, 22.3, 16, 'cucharada'], ['Semillas de chía', 486, 16.5, 30.7, 42.1, 15, 'cucharada'],
  ['Banano', 89, 1.1, 0.3, 23, 120, 'unidad'], ['Manzana', 52, 0.3, 0.2, 14, 180, 'unidad'], ['Naranja', 47, 0.9, 0.1, 12, 150, 'unidad'], ['Mandarina', 53, 0.8, 0.3, 13, 80, 'unidad'],
  ['Fresas', 32, 0.7, 0.3, 7.7, 150, 'taza'], ['Uvas', 69, 0.7, 0.2, 18, 150, 'taza'], ['Piña', 50, 0.5, 0.1, 13, 165, 'taza'], ['Papaya', 43, 0.5, 0.3, 11, 150, 'taza'],
  ['Mango', 60, 0.8, 0.4, 15, 200, 'unidad'], ['Sandía', 30, 0.6, 0.2, 7.6, 280, 'tajada'], ['Pera', 57, 0.4, 0.1, 15, 180, 'unidad'], ['Kiwi', 61, 1.1, 0.5, 15, 75, 'unidad'],
  ['Arándanos', 57, 0.7, 0.3, 14, 150, 'taza'], ['Pasas', 299, 3.3, 0.3, 79.3, 40, 'puñado'], ['Dátiles', 282, 2.5, 0.4, 75, 24, '3 unidades'],
  ['Lechuga', 15, 1.4, 0.2, 2.9, 50, 'taza'], ['Tomate', 18, 0.9, 0.2, 3.9, 120, 'unidad'], ['Zanahoria', 41, 0.9, 0.2, 10, 70, 'unidad'], ['Brócoli cocido', 35, 2.4, 0.4, 7.2, 150, 'taza'],
  ['Espinaca', 23, 2.9, 0.4, 3.6, 30, 'taza'], ['Pepino', 15, 0.7, 0.1, 3.6, 100, 'porción'], ['Cebolla', 40, 1.1, 0.1, 9.3, 100, 'unidad'], ['Pimentón', 26, 1, 0.3, 6, 120, 'unidad'],
  ['Ahuyama cocida', 20, 0.7, 0.1, 4.9, 150, 'taza'], ['Champiñones', 22, 3.1, 0.3, 3.3, 70, 'taza'],
  ['Pizza', 268, 10.4, 12.3, 29, 107, 'porción'], ['Hamburguesa con pan', 297, 16.5, 12, 31.5, 150, 'unidad'], ['Papas fritas', 312, 3.4, 15, 41, 120, 'porción mediana'], ['Empanada', 335, 11.3, 18.4, 31.2, 120, 'unidad'],
  ['Azúcar', 387, 0, 0, 100, 5, 'cucharadita'], ['Miel', 304, 0.3, 0, 82, 21, 'cucharada'], ['Chocolate negro 70 %', 598, 7.8, 43, 46, 20, '2 cuadros'], ['Galletas dulces', 483, 4.5, 20, 72.1, 30, 'porción'],
  ['Helado', 207, 3.5, 11, 24, 66, 'bola'], ['Gaseosa', 42, 0, 0.3, 10.4, 355, 'lata'], ['Jugo de naranja', 45, 0.7, 0.2, 10, 250, 'vaso'], ['Bebida deportiva', 26, 0, 0, 6.4, 500, 'botella'],
  ['Cerveza', 43, 0.5, 0, 3.6, 330, 'lata'], ['Café negro', 1, 0.1, 0, 0, 240, 'taza'], ['Proteína whey (polvo)', 352, 78.1, 1.6, 6.3, 30, 'medida'], ['Barra de proteína', 333, 33, 12, 37, 60, 'unidad'],
  ['Gel energético', 300, 0, 0, 75, 32, 'sobre'],
  ['Tempeh', 192, 20.3, 10.8, 7.6, 100, 'porción'], ['Seitán', 141, 25, 2, 6, 100, 'porción'], ['Soya texturizada (seca)', 327, 51.5, 1.2, 33.9, 30, 'porción'],
  ['Edamame', 121, 11.9, 5.2, 8.9, 150, 'taza'], ['Chocho / tarwi cocido', 119, 15.6, 2.9, 9.9, 100, 'porción'], ['Proteína vegetal (polvo)', 380, 75, 6, 8, 30, 'medida'],
  ['Bebida de soya', 54, 3.3, 1.8, 6.3, 240, 'vaso'], ['Yogur de soya', 66, 2.6, 1.8, 9.7, 150, 'envase'], ['Hummus', 237, 7.8, 17.8, 15, 60, 'porción'],
  ['Habas cocidas', 110, 7.6, 0.4, 19.7, 150, 'taza'], ['Arvejas cocidas', 84, 5.4, 0.2, 15.6, 160, 'taza'],
  ['Semillas de calabaza', 559, 30, 49, 11, 30, 'puñado'], ['Semillas de cáñamo', 553, 31.6, 48.8, 8.7, 30, 'porción'],
  ['Plátano maduro', 130, 0.8, 0.2, 30.1, 150, 'porción'], ['Papa criolla cocida', 85, 1.4, 0, 18.1, 150, 'taza'], ['Arracacha cocida', 111, 0.9, 0.1, 26.3, 150, 'porción'],
  ['Queso campesino', 301, 17.5, 25.5, 0.3, 40, 'tajada'], ['Crema de leche', 330, 2.1, 35, 1.7, 15, 'cucharada'], ['Chorizo', 321, 24.1, 23.1, 4, 60, 'unidad'],
  ['Panela', 364, 0.6, 0.1, 90.2, 20, 'trozo'], ['Chocolate de mesa', 466, 3.6, 16.6, 75.5, 20, 'pastilla'],
  ['Guayaba', 68, 2.6, 1, 14.3, 100, 'unidad'], ['Mora', 43, 1.4, 0.5, 9.6, 100, 'taza'], ['Lulo', 25, 0.4, 0.2, 5.9, 100, 'unidad'], ['Maracuyá (pulpa)', 97, 2.2, 0.7, 23, 50, 'porción'],
  ['Tomate de árbol', 31, 2, 0.4, 3.8, 80, 'unidad'], ['Guanábana', 66, 1, 0.3, 16.8, 150, 'taza'], ['Uchuvas', 53, 1.9, 0.7, 11.2, 70, 'puñado'], ['Granadilla', 97, 2.2, 0.7, 23.4, 60, 'unidad'],
  ['Habichuela cocida', 35, 1.9, 0.3, 7.9, 120, 'taza'], ['Repollo', 25, 1.3, 0.1, 5.8, 70, 'taza'], ['Remolacha cocida', 44, 1.7, 0.2, 10, 85, 'porción'], ['Aceite vegetal', 884, 0, 100, 0, 14, 'cucharada'],
  ['Trucha cocida', 168, 23.8, 7.4, 0, 150, 'filete'], ['Sardinas en salsa de tomate', 185, 20.9, 10.5, 0.7, 75, 'media lata'], ['Hígado de res cocido', 191, 29.1, 5.3, 5.1, 100, 'porción'],
  ['Arequipe', 315, 6.8, 7.4, 55.4, 20, 'cucharada'], ['Kumis', 85, 3, 2.5, 13, 200, 'vaso'], ['Cuajada', 200, 14, 15, 3, 50, 'porción'], ['Queso costeño', 330, 20, 27, 1.5, 30, 'tajada'],
  ['Arepa de chócolo', 230, 5, 7, 37, 100, 'unidad'], ['Pandebono', 310, 8, 13, 41, 45, 'unidad'], ['Almojábana', 300, 11, 13, 35, 60, 'unidad'], ['Buñuelo', 380, 9, 21, 39, 40, 'unidad'],
  ['Mogolla integral', 270, 9, 4, 50, 60, 'unidad'], ['Tamal', 180, 7, 9, 17, 400, 'unidad'], ['Chicharrón', 450, 30, 36, 0, 50, 'porción'], ['Bocadillo de guayaba', 290, 0.4, 0.1, 72, 25, 'unidad'],
  ['Aguapanela', 36, 0.1, 0, 9, 250, 'vaso'], ['Jugo natural en agua', 38, 0.2, 0.1, 9.5, 250, 'vaso'], ['Jugo natural en leche', 64, 2.1, 2, 9.7, 250, 'vaso'], ['Malta', 55, 0.3, 0, 13.5, 330, 'botella']];
// otros nombres con los que se buscan (Colombia y otros países)
const ALIAS = { 'Huevo entero': 'perico pericos', 'Ahuyama cocida': 'zapallo calabaza auyama', 'Mazorca cocida': 'choclo elote', 'Pimentón': 'pimiento', 'Fríjoles cocidos': 'frijol frijoles porotos cargamanto',
  'Arvejas cocidas': 'alverja arveja guisantes', 'Plátano verde cocido': 'patacon platano verde', 'Queso fresco': 'queso blanco', 'Yuca cocida': 'mandioca', 'Gaseosa': 'refresco',
  'Jugo de naranja': 'zumo', 'Carne molida cocida': 'carne picada', 'Banano': 'platano guineo', 'Maracuyá (pulpa)': 'parchita fruta de la pasion', 'Lulo': 'naranjilla',
  'Cebolla': 'cebolla larga cabezona', 'Aguacate': 'palta', 'Batata cocida': 'camote', 'Requesón': 'cottage', 'Pescado blanco cocido': 'mojarra tilapia bagre basa robalo',
  'Carne de res magra cocida': 'carne desmechada posta', 'Café negro': 'tinto', 'Papa cocida': 'papa salada', 'Pandebono': 'pan de bono pan de yuca', 'Uchuvas': 'uchuva',
  'Tomate de árbol': 'tamarillo', 'Pepino': 'cohombro', 'Lomo de cerdo cocido': 'cerdo', 'Pan blanco': 'pan tajado', 'Bebida deportiva': 'hidratante', 'Malta': 'pony',
  'Chocolate de mesa': 'chocolate en pastilla', 'Kumis': 'kumiss', 'Jugo natural en agua': 'jugo de fruta lulo mora guayaba maracuya', 'Jugo natural en leche': 'jugo de fruta en leche' };
const MEAL_KEY = new Map(MEALS.map((m, i) => [m, i]));
let nOff = [];   // resultados de Open Food Facts de la última búsqueda en línea
$('#nAct').innerHTML = $('#tAct').innerHTML; $('#nGoal').innerHTML = $('#tGoal').innerHTML;
$('#nMeal').innerHTML = MEALS.map(m => `<option>${m}</option>`).join('');
$('#nMeal').value = MEALS[new Date().getHours() < 11 ? 0 : new Date().getHours() < 16 ? 1 : new Date().getHours() < 19 ? 2 : 3];
const nDay = () => $('#nDay').value || ($('#nDay').value = dayKey(Date.now()));
const nFoods = (id, day) => db.foods.filter(x => x.athlete === id && dayKey(x.date) === day);
const nSum = L => L.reduce((s, x) => ({ kcal: s.kcal + x.kcal, p: s.p + (x.p || 0), f: s.f + (x.f || 0), c: s.c + (x.c || 0) }), { kcal: 0, p: 0, f: 0, c: 0 });
const nTarget = a => macroTarget(a.sex ?? 'M', a.kg, a.cm, a.age || 25, a.act || 1.55, a.obj || 1);
const nWaterRec = (id, day) => db.waters.find(x => x.athlete === id && dayKey(x.date) === day);
function nPush(name, g, per100, meal) {   // per100: [kcal, p, f, c] por 100 g
  const k = g / 100;
  db.foods.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date(nDay() + 'T12:00').toISOString(), meal, name: name.slice(0, 60), g: Math.round(g),
    kcal: Math.round(per100[0] * k), p: +(per100[1] * k).toFixed(1), f: +(per100[2] * k).toFixed(1), c: +(per100[3] * k).toFixed(1) });
}
function nAdd(name, g, per100) { nPush(name, g, per100, $('#nMeal').value); persist(); renderNutri(); }
function anillo(k, p, r, w, cl = '') {   // aro de fondo y aro de valor (p de 0 a 100), en un viewBox de 0 a 100
  p = Math.max(0, Math.min(100, +p || 0));
  return `<circle class="fondo" cx="50" cy="50" r="${r}" stroke-width="${w}"/><circle class="val ${cl}" data-k="${k}" data-p="${p.toFixed(1)}" cx="50" cy="50" r="${r}" stroke-width="${w}" pathLength="100" stroke-dasharray="${p.toFixed(1)} 100"${p < .5 ? ' opacity="0"' : ''}/>`;
}
function conAnillos(el, html) {   // pinta y, si los anillos ya estaban, cada uno crece o baja desde su valor anterior
  const ant = {}; el.querySelectorAll('circle.val[data-k]').forEach(c => ant[c.dataset.k] = c.dataset.p);
  el.innerHTML = html;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cs = [...el.querySelectorAll('circle.val[data-k]')]; if (!cs.length) return;
  cs.forEach(c => { c.style.transition = 'none'; c.style.strokeDasharray = `${ant[c.dataset.k] ?? 0} 100`; });
  void el.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => cs.forEach(c => { c.style.transition = ''; c.style.strokeDasharray = ''; })));
}
function renderNutri() {
  renderFast();
  renderExcl(); renderPlanN();
  const a = athlete(), day = nDay(), T = nTarget(a), S = nSum(nFoods(a.id, day));
  [['#nAct', a.act || 1.55], ['#nGoal', a.obj || 1]].forEach(([id, v]) => { if (document.activeElement !== $(id)) $(id).value = v; });
  const bar = (lbl, got, need, u) => `<div class="nm"><span>${lbl}</span><b>${fx(got, 0)} / ${fx(need, 0, u)}</b></div><div class="nbar"><i class="${got > need * 1.1 ? 'over' : ''}" style="width:${Math.min(100, need > 0 ? got / need * 100 : 0)}%"></i></div>`;
  const left = T.kcal - S.kcal, [lo, hi] = nRange(T), zone = S.kcal < lo ? 'bajo' : S.kcal > hi ? 'alto' : 'ok', mx = T.kcal * 1.3, pc = v => Math.min(100, Math.max(0, v / mx * 100));
  const kbar = `<div class="nm"><span>Calorías</span><b>${fx(S.kcal, 0)} / ${fx(T.kcal, 0, 'kcal')}</b></div><div class="nrng"><s style="left:${pc(lo)}%;width:${pc(hi) - pc(lo)}%"></s><i class="${zone}" style="width:${pc(S.kcal)}%"></i></div>
    <div class="nrngT"><span style="left:${pc(lo)}%">${fx(lo, 0)}</span><span style="left:${pc(hi)}%">${fx(hi, 0)}</span></div>
    <p class="mut" style="margin:2px 0 0"><span>${zone === 'ok' ? 'Dentro de tu rango.' : zone === 'bajo' ? `Faltan ${fx(lo - S.kcal, 0)} kcal para entrar en tu rango.` : `${fx(S.kcal - hi, 0)} kcal por encima de tu rango.`}</span> El rango es ±10 % porque las fórmulas de gasto calórico tienen ese margen de error en la mayoría de personas (Frankenfield 2005).</p>`;
  // semana arriba (con punto en los días registrados), racha y resumen fijo al bajar
  const mon = new Date(day + 'T12:00'), today = dayKey(Date.now()), st = nStreak(a.id); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
  $('#nStrip').innerHTML = [...Array(7)].map((_, i) => { const d = new Date(mon); d.setDate(d.getDate() + i); const k = dayKey(d);
    return `<button data-nsd="${k}" class="${k === day ? 'on' : ''}${k === today ? ' hoy' : ''}" aria-pressed="${k === day}" aria-label="${d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric' })}"><small>${d.toLocaleDateString(LOC, { weekday: 'narrow' })}</small><b>${d.getDate()}</b><i class="${nFoods(a.id, k).length ? 'y' : ''}"></i></button>`; }).join('')
    + `<span class="nstreak" title="Días seguidos con comidas registradas"><b>${st}</b>${st === 1 ? 'día' : 'días'} de racha</span>`;
  $$('[data-nsd]').forEach(b => b.onclick = () => { $('#nDay').value = b.dataset.nsd; $('#nEndOut').innerHTML = ''; renderNutri(); });
  const mini = (l, got, need, u, z) => `<div><small>${l}</small><b>${fx(got, 0)}<span> / ${fx(need, 0)}${u}</span></b><div class="nbar"><i class="${z}" style="width:${Math.min(100, need > 0 ? got / need * 100 : 0)}%"></i></div></div>`;
  $('#nMini').innerHTML = isFinite(T.kcal) ? mini('Calorías', S.kcal, T.kcal, '', zone === 'alto' ? 'over' : zone === 'bajo' ? 'bajo' : '') + mini('Proteína', S.p, T.prot, ' g', S.p > T.prot * 1.1 ? 'over' : '')
    + mini('Carbos', S.c, T.cho, ' g', S.c > T.cho * 1.1 ? 'over' : '') + mini('Grasas', S.f, T.fatG, ' g', S.f > T.fatG * 1.1 ? 'over' : '') : '';
  renderGoalKg(a); renderSteps(a, day);
  // anillos: calorías (con tu rango ±10 % como arco fino por fuera) y uno por macronutriente; se llenan desde donde estaban
  const pcT = (v, t) => t > 0 ? Math.min(100, Math.max(0, v / t * 100)) : 0, mac = (k, cl, l, got, need) => { const p = pcT(got, need), ov = got > need * 1.1;
    return `<div class="${cl}"><span class="nMr"><svg viewBox="0 0 100 100" aria-hidden="true">${anillo(k, p, 40, 12, ov ? 'over' : '')}</svg><span>${fx(p, 0)}%</span></span><span><b>${l}</b><small>${fx(got, 0)} de ${fx(need, 0)} g</small></span></div>`; };
  const rings = isFinite(T.kcal) ? `<div class="nAn" role="img" aria-label="${fx(S.kcal, 0)} de ${fx(T.kcal, 0)} kcal; proteína ${fx(S.p, 0)} de ${fx(T.prot, 0)} g; carbohidratos ${fx(S.c, 0)} de ${fx(T.cho, 0)} g; grasas ${fx(S.f, 0)} de ${fx(T.fatG, 0)} g">
    <div class="nKc"><svg viewBox="-3 -3 106 106" aria-hidden="true"><circle class="rango" cx="50" cy="50" r="50" stroke-width="3" pathLength="100" stroke-dasharray="${(pc(hi) - pc(lo)).toFixed(1)} 100" stroke-dashoffset="${(-pc(lo)).toFixed(1)}"/>${anillo('kc', pc(S.kcal), 41, 11, zone)}</svg>
      <div><b>${fx(S.kcal, 0)}</b><small>de ${fx(T.kcal, 0)} kcal</small><em class="${left < 0 ? 'mas' : ''}">${left >= 0 ? `Te quedan ${fx(left, 0)}` : `Te pasaste ${fx(-left, 0)}`}</em></div></div>
    <div class="nMac">${mac('p', 'p', 'Proteína', S.p, T.prot)}${mac('c', 'c', 'Carbohidratos', S.c, T.cho)}${mac('g', 'g', 'Grasas', S.f, T.fatG)}</div></div>
    <p class="mut" style="margin:2px 0 0"><span>${zone === 'ok' ? 'Dentro de tu rango.' : zone === 'bajo' ? `Faltan ${fx(lo - S.kcal, 0)} kcal para entrar en tu rango.` : `${fx(S.kcal - hi, 0)} kcal por encima de tu rango.`}</span> El arco fino de fuera es tu rango (${fx(lo, 0)}–${fx(hi, 0)} kcal): ±10 % porque las fórmulas de gasto calórico tienen ese margen de error en la mayoría de personas (Frankenfield 2005).</p>` : kbar;
  conAnillos($('#nSum'), rings
    + (() => { const k = sportOf(a), c = CHO[SPORTS[k]?.t]; return c && a.kg ? `<p class="mut" style="margin:8px 0 0">${SPORTS[k].n} (deporte ${c[4]}): carbohidratos de ${c[0]}–${c[1]} g/kg en un día de entreno normal y de ${c[2]}–${c[3]} g/kg en días de mucha carga (Burke 2011). Tu objetivo de hoy: ${fx(T.cho / a.kg, 1)} g/kg.</p>` : ''; })()
    + (a.age && a.sex ? '' : '<p class="mut" style="margin:8px 0 0">Indica edad y sexo del atleta en Calculadoras → Datos del atleta para afinar el objetivo.</p>'));
  const ml = nWaterRec(a.id, day)?.ml ?? 0, needMl = a.kg * 35;
  $('#nWater').innerHTML = bar('Agua', ml, needMl, 'ml') + '<p class="mut" style="margin:2px 0 0">Base 35 ml por kg; suma 500–750 ml por hora de entrenamiento.</p>';
  const L = nFoods(a.id, day).map(x => ({ x, i: db.foods.indexOf(x) }));
  $('#nLog').innerHTML = MEALS.map(m => { const R = L.filter(r => r.x.meal === m), s = nSum(R.map(r => r.x));
    return `<h3><span>${m}</span><small style="flex:1;text-align:right">${fx(s.kcal, 0)} kcal · P ${fx(s.p, 0)} · C ${fx(s.c, 0)} · G ${fx(s.f, 0)}</small><button data-nadd="${m}" aria-label="Añadir a ${m}"><svg class="ic t" aria-hidden="true"><use href="#i-mas"/></svg></button></h3>` + (R.map(({ x, i }) =>
      `<div><span>${esc(x.name)}<small>${x.g ? x.g + ' g · ' : ''}P ${fx(x.p, 1)} · C ${fx(x.c, 1)} · G ${fx(x.f, 1)}</small></span><b>${x.kcal} kcal</b><button data-nd="${i}" aria-label="Quitar" style="padding:2px 8px">✕</button></div>`).join('')
      || '<p class="mut" style="margin:2px 0">Nada registrado</p>'); }).join('');
  $$('[data-nadd]').forEach(b => b.onclick = () => { $('#nMeal').value = b.dataset.nadd; $('#nTxt').scrollIntoView({ block: 'center' }); $('#nTxt').focus(); });
  $$('[data-nd]').forEach(b => b.onclick = () => { const [r] = db.foods.splice(+b.dataset.nd, 1); db.deleted.push({ id: r.id, kind: 'food', u: Date.now() }); persist(); renderNutri(); });
  const days = [...Array(7)].map((_, i) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() - 6 + i); return dayKey(d); });
  $('#nWeek').innerHTML = days.map(d => { const k = nSum(nFoods(a.id, d)).kcal, h = Math.min(100, k / (T.kcal * 1.3) * 100) || 0;
    return `<div title="${fx(k, 0)} kcal"><small>${k ? fx(k / 1000, 1) + 'k' : ''}</small><i class="${!k ? 'none' : k > T.kcal * 1.1 ? 'over' : ''}" style="height:${h}%"></i>${new Date(d + 'T12:00').toLocaleDateString(LOC, { weekday: 'narrow' })}</div>`; }).join('');
}
function nSearch() {
  const q = normTxt($('#nQ').value), g = nv('#nG') || 100;
  if (q.length < 2 && !nOff.length) return $('#nRes').innerHTML = '';
  const words = q.split(/\s+/), hits = q.length < 2 ? [] : FOODS.map((f, i) => ({ f, i })).filter(({ f }) => words.every(w => normTxt(f[0] + ' ' + (ALIAS[f[0]] ?? '')).includes(w))).slice(0, 12);
  $('#nRes').innerHTML = hits.map(({ f, i }) => `<div><span>${esc(f[0])}${nBad(f[0]) ? WARN : ''}<small>${f[1]} kcal · P ${fx(f[2], 1)} · C ${fx(f[4], 1)} · G ${fx(f[3], 1)} por 100 g</small></span>
      <button data-nf="${i}" data-g="${g}">+ ${fx(g, 0)} g</button><button data-nf="${i}" data-g="${f[5]}">+ 1 ${esc(f[6])}</button></div>`).join('')
    + nOff.map((o, i) => `<div><span>${esc(o[0])}${nBad(o[0], o[6]) ? WARN : ''}<small>${fx(o[1], 0)} kcal · P ${fx(o[2], 1)} · C ${fx(o[4], 1)} · G ${fx(o[3], 1)} por 100 g · Open Food Facts</small></span><button data-no="${i}" data-g="${g}">+ ${fx(g, 0)} g</button>${o[5] > 0 ? `<button data-no="${i}" data-g="${o[5]}">+ 1 porción (${fx(o[5], 0)} g)</button>` : ''}</div>`).join('')
    + (q.length < 2 ? '' : `<div><span class="mut">${hits.length ? '¿No está?' : 'No está en la lista básica.'} Busca productos envasados en línea.</span><button id="nOnline">Buscar en línea</button></div>`);
  $$('[data-nf]').forEach(b => b.onclick = () => { const f = FOODS[b.dataset.nf]; nAdd(f[0], +b.dataset.g, f.slice(1, 5)); });
  $$('[data-no]').forEach(b => b.onclick = () => { const o = nOff[b.dataset.no]; nAdd(o[0], +b.dataset.g, o.slice(1, 5)); });
  if ($('#nOnline')) $('#nOnline').onclick = async () => {
    if (!navigator.onLine) return alert('Sin conexión: la búsqueda en línea necesita internet.');
    $('#nOnline').textContent = 'Buscando…'; $('#nOnline').disabled = true;
    try {
      const r = await fetch('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=15&fields=product_name,brands,nutriments,allergens_tags&search_terms=' + encodeURIComponent($('#nQ').value.trim()));
      const P = (await r.json()).products ?? [];
      nOff = P.map(p => { const n = p.nutriments ?? {}, kcal = +n['energy-kcal_100g'];
        return [`${p.product_name || 'Producto'}${p.brands ? ' (' + p.brands.split(',')[0] + ')' : ''}`.slice(0, 60), kcal, +n.proteins_100g || 0, +n.fat_100g || 0, +n.carbohydrates_100g || 0, 0, p.allergens_tags || []]; })
        .filter(o => o[1] >= 0 && isFinite(o[1]) && o[0] !== 'Producto');
      if (!nOff.length) alert('No se encontraron productos con datos nutricionales.');
    } catch { alert('No se pudo conectar con Open Food Facts. Inténtalo más tarde.'); }
    nSearch();
  };
}
// dictado: en la app de Android, el reconocimiento de voz del sistema (plugin nativo; el visor web no lo trae);
// en el navegador, el suyo (en Chrome el audio lo procesa Google)
function dictBtn(sel, cb) {
  const b = $(sel), NSR = window.Capacitor?.isNativePlatform?.() && Capacitor.Plugins?.SpeechRecognition, WSR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!NSR && !WSR) return;
  const L = document.documentElement.lang || 'es', lang = navigator.language?.startsWith(L) ? navigator.language : { es: 'es-ES', en: 'en-US', pt: 'pt-BR' }[L] ?? 'es-ES';
  const mic = on => b.innerHTML = `<svg class="ic t${on ? ' ar' : ''}" aria-hidden="true"><use href="#i-${on ? 'grabar' : 'mic'}"/></svg>`;
  b.classList.remove('hide');
  b.onclick = async () => {
    if (NSR) {
      try {
        if ((await NSR.checkPermissions()).speechRecognition !== 'granted' && (await NSR.requestPermissions()).speechRecognition !== 'granted')
          return alert('Ímpetu necesita permiso de micrófono para dictar. Actívalo en Ajustes → Apps → Ímpetu → Permisos.');
        if (!(await NSR.available()).available) return alert('Este teléfono no tiene reconocimiento de voz. Instala o activa la app de Google.');
        mic(1); const t = (await NSR.start({ language: lang, maxResults: 1, partialResults: false, popup: true, prompt: T('Di lo que comiste') }))?.matches?.[0]; if (t) cb(t);
      } catch (e) { if (!/cancel|no match|didn.t understand|7$/i.test(e?.message ?? '')) alert('No se pudo usar el dictado: ' + (e?.message ?? e)); }
      return mic(0);
    }
    const r = new WSR(); r.lang = lang; r.interimResults = false;
    r.onresult = e => { const t = [...e.results].map(x => x[0].transcript).join(' ').trim(); if (t) cb(t); };
    r.onend = r.onerror = () => mic(0); mic(1); r.start();
  };
}
// ---------- registro rápido escribiendo o dictando, racha, «Terminar el día», meta de peso y fotos ----------
const nRange = T => [T.kcal * 0.9, T.kcal * 1.1];
function nStreak(id) {   // días seguidos con alguna comida, hasta hoy (o hasta ayer si hoy aún no hay nada)
  const D = new Set(db.foods.filter(x => x.athlete === id).map(x => dayKey(x.date))), d = new Date();
  if (!D.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (D.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n;
}
const NUMW = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, medio: 0.5, media: 0.5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, half: 0.5, um: 1, dois: 2, duas: 2, quatro: 4, meio: 0.5, meia: 0.5 },
  NSTOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'al', 'mi', 'unos', 'unas', 'of', 'the', 'my', 'do', 'da', 'dos', 'das', 'o', 'os']);
const nWords = t => normTxt(t).split(/[^a-z0-9]+/).filter(Boolean);
function nMatch(q) {   // el alimento de la lista que mejor encaja con un texto corto («huevos», «arroz integral»)
  const W = nWords(q).filter(w => !NSTOP.has(w)); let best = null;
  if (W.length) FOODS.forEach(f => { const nm = nWords(f[0]), N = nm.concat(nWords((ALIAS[f[0]] ?? '') + ' ' + (LANG === 'es' ? '' : T(f[0])))); let sc = -nm.length * 0.1;
    for (const w of W) { const m = N.includes(w) ? 3 : N.some(n => n.startsWith(w) || w.startsWith(n) && w.length - n.length <= 2) ? 2 : 0; if (!m) return; sc += m; }
    if (!best || sc > best.sc) best = { f, sc }; });   // a igual acierto gana el nombre más corto y, después, el primero de la lista
  return best?.f;
}
let nQuick = [];
function nParse(txt) {   // «2 huevos, 150 g de arroz y café» → [{ f, g }]; sin cantidad = 1 ración típica
  const Q = '(\\d+(?:[.,]\\d+)?)', G = '(?:g|gr|grs|gramos|ml)';
  return normTxt(txt).split(/\s*(?:,|;|\n|\+|\b(?:y|con|and|with|e|com)\b)\s*/).map(x => x.trim()).filter(Boolean).map(q => {
    let n = 1, g = 0, m;
    if ((m = q.match(new RegExp(`^${Q}\\s*${G}\\b\\s*`)))) { g = parseFloat(m[1].replace(',', '.')); q = q.slice(m[0].length); }
    else if ((m = q.match(new RegExp(`\\s${Q}\\s*${G}$`)))) { g = parseFloat(m[1].replace(',', '.')); q = q.slice(0, m.index); }
    else if ((m = q.match(new RegExp(`^(\\d+(?:[.,]\\d+)?|${Object.keys(NUMW).join('|')})\\s+`)))) { n = NUMW[m[1]] ?? parseFloat(m[1].replace(',', '.')); q = q.slice(m[0].length); }
    const f = nMatch(q); return { q, f, g: f ? Math.round(g || n * f[5]) : 0 };
  });
}
function renderQuick() {
  const kc = x => `${fx(x.f[1] * x.g / 100, 0)} kcal · P ${fx(x.f[2] * x.g / 100, 1)} · C ${fx(x.f[4] * x.g / 100, 1)} · G ${fx(x.f[3] * x.g / 100, 1)}`, ok = nQuick.filter(x => x.f);
  $('#nTxtOut').innerHTML = nQuick.map((x, i) => x.f
    ? `<div><span>${esc(x.f[0])}${nBad(x.f[0]) ? WARN : ''}<small id="nqk${i}">${kc(x)}</small></span><input type="number" data-nqg="${i}" value="${x.g}" min="1" step="1" inputmode="decimal" aria-label="Gramos de ${esc(x.f[0])}" style="width:72px"> g<button data-nqx="${i}" aria-label="Quitar">✕</button></div>`
    : `<div><span class="mut">«${esc(x.q)}» no está en la lista básica</span><button data-nqs="${i}">Buscarlo</button><button data-nqx="${i}" aria-label="Quitar">✕</button></div>`).join('')
    ;
  $('#nTxtAdd').innerHTML = ok.length ? `<button id="nQAdd" class="mark set" style="flex:1">Añadir ${ok.length === 1 ? '1 alimento' : ok.length + ' alimentos'} a ${esc($('#nMeal').value)}</button>` : '';
  $$('[data-nqg]').forEach(e => e.oninput = () => { const x = nQuick[e.dataset.nqg]; x.g = Math.max(0, +e.value || 0); $('#nqk' + e.dataset.nqg).textContent = kc(x); });
  $$('[data-nqx]').forEach(b => b.onclick = () => { nQuick.splice(+b.dataset.nqx, 1); renderQuick(); });
  $$('[data-nqs]').forEach(b => b.onclick = () => { $('#nQ').value = nQuick[b.dataset.nqs].q; nSearch(); $('#nQ').scrollIntoView({ block: 'center' }); });
  if ($('#nQAdd')) $('#nQAdd').onclick = () => { nQuick.filter(x => x.f && x.g > 0).forEach(x => nPush(x.f[0], x.g, x.f.slice(1, 5), $('#nMeal').value));
    nQuick = []; $('#nTxt').value = ''; renderQuick(); persist(); renderNutri(); };
}
function nEndDay() {   // resumen al cerrar el día: qué se cumplió y qué faltó, con cifras
  const a = athlete(), day = nDay(), T = nTarget(a), S = nSum(nFoods(a.id, day)), [lo, hi] = nRange(T), ml = nWaterRec(a.id, day)?.ml ?? 0, need = a.kg * 35, st = nStreak(a.id);
  if (!S.kcal) return $('#nEndOut').innerHTML = '<p class="mut">Todavía no hay comidas registradas este día.</p>';
  const L = [S.kcal < lo ? [0, `Calorías: ${fx(S.kcal, 0)} de ${fx(T.kcal, 0)}. Te faltaron ${fx(lo - S.kcal, 0)} kcal para tu rango. Comer poco varios días seguidos se nota en la recuperación y en el rendimiento.`]
      : S.kcal > hi ? [0, `Calorías: ${fx(S.kcal, 0)} de ${fx(T.kcal, 0)}, ${fx(S.kcal - hi, 0)} por encima de tu rango.`] : [1, `Calorías dentro de tu rango: ${fx(S.kcal, 0)} de ${fx(T.kcal, 0)}.`],
    S.p >= T.prot * 0.9 ? [1, `Proteína cubierta: ${fx(S.p, 0)} de ${fx(T.prot, 0)} g.`] : [0, `Te faltaron ${fx(T.prot - S.p, 0)} g de proteína (${fx(S.p, 0)} de ${fx(T.prot, 0)} g). Una lata de atún aporta unos 30 g y un yogur griego unos 15 g.`],
    S.c >= T.cho * 0.8 ? [1, `Carbohidratos: ${fx(S.c, 0)} de ${fx(T.cho, 0)} g.`] : [0, `Carbohidratos bajos: ${fx(S.c, 0)} de ${fx(T.cho, 0)} g. Son el combustible principal del entrenamiento intenso.`],
    ml >= need * 0.9 ? [1, `Agua: ${fx(ml, 0)} de ${fx(need, 0)} ml.`] : [0, ml ? `Agua: ${fx(ml, 0)} de ${fx(need, 0)} ml.` : 'No registraste agua este día.']];
  $('#nEndOut').innerHTML = `<h2 style="margin-top:16px">Resumen del día</h2><ul class="nend">${L.map(([o, t]) => `<li class="${o ? 'ok' : 'no'}"><svg class="ic" aria-hidden="true"><use href="#i-${o ? 'ok' : 'alerta'}"/></svg><span>${t}</span></li>`).join('')}</ul>`
    + (st ? `<p class="mut">Llevas ${st} ${st === 1 ? 'día' : 'días seguidos'} registrando tus comidas.</p>` : '');
}
function renderGoalKg(a) {   // meta de peso con fecha estimada a ritmos recomendados y el ritmo real de las últimas 6 semanas
  const B = db.bodies.filter(b => b.athlete === a.id && b.kg > 0).sort((x, y) => x.date < y.date ? -1 : 1), now = B.at(-1)?.kg ?? a.kg, g = a.goalKg;
  if (document.activeElement !== $('#nGoalKg')) $('#nGoalKg').value = g ?? '';
  if (document.activeElement !== $('#nKg') && !$('#nKg').value) $('#nKg').placeholder = fx(now, 1);
  if (!(g > 0)) return $('#nGoalOut').innerHTML = '<p class="mut" style="margin:4px 0 0">Escribe tu peso meta para ver cuánto falta y una fecha estimada.</p>';
  const diff = g - now, up = diff > 0, R = up ? [0.0025, 0.005] : [0.005, 0.01], wk = R.map(p => Math.abs(diff) / (now * p)).reverse();
  const when = w => new Date(Date.now() + w * 6048e5).toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' });
  const X = B.filter(b => Date.parse(b.date) > Date.now() - 42 * 864e5), span = X.length > 1 ? (Date.parse(X.at(-1).date) - Date.parse(X[0].date)) / 6048e5 : 0;
  let real = '';
  if (span >= 1) { const k = (X.at(-1).kg - X[0].kg) / span, pct = k / now;
    real = `<p style="margin:6px 0 0">Tu ritmo real en las últimas semanas: <b>${k >= 0 ? '+' : ''}${fx(k, 2)} kg por semana</b>. ${Math.abs(diff) < 0.3 ? '' : (up ? k <= 0 : k >= 0) ? 'Vas en dirección contraria a tu meta.'
      : up && pct > 0.005 ? 'Es más rápido de lo recomendado: parte de lo que ganes será grasa.' : !up && pct < -0.01 ? 'Es más rápido de lo recomendado: aumenta el riesgo de perder músculo y rendimiento.' : 'Está dentro del ritmo recomendado.'}</p>`; }
  const mism = Math.abs(diff) >= 0.3 && (up ? (a.obj || 1) <= 1 : (a.obj || 1) >= 1) ? `<p class="mut" style="margin:6px 0 0">Tu objetivo calórico de arriba no te lleva hacia esta meta: cámbialo para que coincidan.</p>` : '';
  $('#nGoalOut').innerHTML = `<div class="stats" style="grid-template-columns:1fr 1fr 1fr"><div>Ahora<b>${fx(now, 1, 'kg')}</b></div><div>Meta<b>${fx(g, 1, 'kg')}</b></div><div>${up ? 'Por ganar' : 'Por perder'}<b>${fx(Math.abs(diff), 1, 'kg')}</b></div></div>`
    + (Math.abs(diff) < 0.3 ? '<p style="margin:6px 0 0">Ya estás en tu meta.</p>'
      : `<p style="margin:6px 0 0">A un ritmo recomendado (${up ? '0,25–0,5' : '0,5–1'} % de tu peso por semana) llegarías en <b>${fx(wk[0], 0)}–${fx(wk[1], 0)} semanas</b>, entre el ${when(wk[0])} y el ${when(wk[1])}.</p>`)
    + real + mism + `<p class="mut" style="margin:6px 0 0">Ritmos de referencia: Helms y cols. 2014 para perder grasa sin perder músculo; Iraki y cols. 2019 para ganar músculo con poca grasa.</p>`;
}
const nPhKey = () => 'ph:' + athlete().id;
async function renderPhotos() {
  const L = (await IDB.get(nPhKey()).catch(() => null)) ?? [], fig = (p, i) => `<figure><img src="${p.src}" alt="Foto del ${p.d}"><figcaption>${new Date(p.d + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: '2-digit' })}</figcaption>${i == null ? '' : `<button data-nphx="${i}" aria-label="Borrar foto">✕</button>`}</figure>`;
  $('#nPhList').innerHTML = (L.length > 1 ? `<p class="mut" style="margin:8px 0 0">Primera y última</p><div class="nph cmp">${fig(L[0])}${fig(L.at(-1))}</div>` : '')
    + (L.length ? `<div class="nph">${L.map(fig).join('')}</div>` : '<p class="mut">Todavía no hay fotos.</p>');
  $$('[data-nphx]').forEach(b => b.onclick = async () => { if (!await pregunta('¿Borrar esta foto? No se puede recuperar.')) return; L.splice(+b.dataset.nphx, 1); await IDB.put(nPhKey(), L); renderPhotos(); });
}
// ---------- pasos: a mano o desde Health Connect (app de Android); solo en este teléfono ----------
const HC = window.Capacitor?.isNativePlatform?.() && Capacitor.Plugins?.Health;
const sGet = () => JSON.parse(localStorage.getItem('saltolab_pasos') || '{}'), sSet = o => localStorage.setItem('saltolab_pasos', JSON.stringify(o));
function renderSteps(a, day) {
  const S = sGet(), me = S[a.id] ??= { d: {}, goal: 8000 }, n = me.d[day] ?? 0, g = me.goal;
  $('#nSteps').innerHTML = `<div class="nm"><span>Pasos</span><b>${fx(n, 0)} / ${fx(g, 0)}</b></div><div class="nbar"><i style="width:${Math.min(100, n / g * 100)}%"></i></div>
    <p class="mut" style="margin:2px 0 0">Entre 6000 y 10 000 pasos al día se asocian con menos mortalidad en adultos; el beneficio se estabiliza hacia los 8000–10 000 en menores de 60 años (Paluch y cols. 2022). En deportistas cuentan sobre todo como actividad fuera del entrenamiento.</p>`;
  if (document.activeElement !== $('#nStepIn')) $('#nStepIn').value = me.d[day] ?? '';
  if (document.activeElement !== $('#nStepGoal')) $('#nStepGoal').value = g;
  $('#nStepSync').classList.toggle('hide', !HC); sSet(S);
}
$('#nStepIn').addEventListener('change', () => { const S = sGet(), me = S[athlete().id] ??= { d: {}, goal: 8000 }, v = Math.round(+$('#nStepIn').value);
  if (v >= 0 && v <= 100000) me.d[nDay()] = v; else delete me.d[nDay()]; sSet(S); renderNutri(); });
$('#nStepGoal').addEventListener('change', () => { const S = sGet(), me = S[athlete().id] ??= { d: {}, goal: 8000 }, v = Math.round(+$('#nStepGoal').value);
  if (v >= 1000 && v <= 40000) me.goal = v; sSet(S); renderNutri(); });
async function hcSync(ask) {   // los últimos 7 días, sumados por día; ask = abrir la pantalla de permisos si hace falta
  if (!HC) return;
  try {
    if (!(await HC.isAvailable()).available) { if (ask && await pregunta(T('Health Connect no está instalado o está desactivado. ¿Abrir sus ajustes?'))) await HC.openHealthConnectSettings(); return; }
    if (ask) await HC.requestAuthorization({ read: ['steps'] });
    const end = new Date(), start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 6);
    const r = await HC.queryAggregated({ dataType: 'steps', startDate: start.toISOString(), endDate: end.toISOString(), bucket: 'day', aggregation: 'sum' });
    const S = sGet(), me = S[athlete().id] ??= { d: {}, goal: 8000 };
    (r?.samples ?? []).forEach(x => { if (x.value >= 0) me.d[dayKey(new Date(x.startDate))] = Math.round(x.value); });
    sSet(S); localStorage.setItem('saltolab_hc', '1'); renderNutri();
  } catch (e) { if (ask) alert(T('No se pudieron leer los pasos de Health Connect: {}').replace('{}', e?.message ?? e)); }
}
$('#nStepSync').onclick = () => hcSync(true);
if (HC && localStorage.getItem('saltolab_hc')) hcSync(false);   // ya dio permiso antes: se actualiza al abrir la app
// ---------- sueño, pulso en reposo y VFC del reloj, desde Health Connect (app de Android) ----------
// Lee los últimos 8 días. El sueño de cada noche (sin los ratos despierto) llena las horas del bienestar de ese día; la VFC
// (rMSSD de la noche, mediana) entra como medición de VFC del día, salvo que ese día ya haya una escrita a mano; el pulso en
// reposo se queda solo en este teléfono y avisa si sube 5 lpm o más sobre su media (Buchheit 2014).
const HCD_K = 'saltolab_hcsalud', HCD_TIPOS = ['sleep', 'restingHeartRate', 'heartRateVariability'];
const hcdGet = () => { try { return JSON.parse(localStorage.getItem(HCD_K) || '{}'); } catch { return {}; } };
const hcdImp = () => { try { return new Set(JSON.parse(localStorage.getItem('saltolab_hcimp') || '[]')); } catch { return new Set(); } };
const hcdMed = L => { const s = [...L].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// noches de sueño: cada tramo cuenta para el día en que termina si termina antes de las 14:00 (las siestas no cuentan)
function hcdSueno(samples) {
  const N = {};
  (samples ?? []).forEach(x => {
    const fin = new Date(x.endDate); if (isNaN(fin) || fin.getHours() >= 14) return;
    const min = x.stages?.length ? x.stages.filter(s => s.stage !== 'awake' && s.stage !== 'inBed').reduce((t, s) => t + (s.durationMinutes ?? (Date.parse(s.endDate) - Date.parse(s.startDate)) / 6e4), 0)
      : x.sleepState === 'awake' || x.sleepState === 'inBed' ? 0 : +x.value;
    if (min > 0) { const d = dayKey(fin); N[d] = (N[d] || 0) + min; }
  });
  return Object.fromEntries(Object.entries(N).filter(([, m]) => m >= 60 && m <= 16 * 60).map(([d, m]) => [d, Math.round(m / 6) / 10]));
}
// VFC de la noche: mediana de las mediciones entre las 00:00 y las 10:00
function hcdVfc(samples) {
  const N = {};
  (samples ?? []).forEach(x => { const t = new Date(x.startDate), v = +x.value; if (isNaN(t) || t.getHours() >= 10 || !(v > 3 && v < 300)) return; (N[dayKey(t)] ??= []).push(v); });
  return Object.fromEntries(Object.entries(N).map(([d, L]) => [d, Math.round(hcdMed(L) * 10) / 10]));
}
async function hcdTrae(ask) {
  const msg = t => { const m = $('#hcdMsg'); if (m) m.textContent = t; };
  if (!HC) return;
  try {
    if (!(await HC.isAvailable()).available) {
      if (ask && await pregunta(T('Health Connect no está instalado o está desactivado. ¿Abrir sus ajustes?'))) await HC.openHealthConnectSettings(); return; }
    if (ask) {
      msg(T('Pidiendo permiso a Health Connect…'));
      let r; try { r = await HC.requestAuthorization({ read: HCD_TIPOS }); }
      catch { return msg(T('Esta versión de la app de Android no puede leer el sueño, el pulso ni la VFC. Hace falta actualizarla.')); }
      if (Array.isArray(r?.readAuthorized) && !r.readAuthorized.some(t => HCD_TIPOS.includes(t))) return msg(T('Health Connect no dio permiso. Puedes darlo en sus ajustes, en los permisos de Ímpetu.'));
    }
    msg(T('Leyendo Health Connect…'));
    const a = athlete(), end = new Date(), start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 7);
    const q = { startDate: start.toISOString(), endDate: end.toISOString() }, lee = p => p.catch(() => null);
    const [S, R, V] = await Promise.all([lee(HC.readSamples({ ...q, dataType: 'sleep', limit: 300 })),
      lee(HC.queryAggregated({ ...q, dataType: 'restingHeartRate', bucket: 'day', aggregation: 'average' })), lee(HC.readSamples({ ...q, dataType: 'heartRateVariability', limit: 500 }))]);
    if (!S && !R && !V) return msg(T('No se pudo leer Health Connect. Revisa que Ímpetu tenga permiso en sus ajustes.'));
    const D = hcdGet(), me = D[a.id] ??= {}, dia = d => (me[d] ??= {});
    const sue = hcdSueno(S?.samples), vfc = hcdVfc(V?.samples);
    Object.entries(sue).forEach(([d, h]) => dia(d).s = h);
    (R?.samples ?? []).forEach(x => { const v = +x.value; if (v > 25 && v < 130) dia(dayKey(new Date(x.startDate))).r = Math.round(v); });
    Object.entries(vfc).forEach(([d, v]) => dia(d).v = v);
    Object.keys(me).filter(d => Date.now() - Date.parse(d) > 60 * 864e5).forEach(d => delete me[d]);
    localStorage.setItem(HCD_K, JSON.stringify(D));
    // al bienestar y a la VFC del atleta: sin pisar lo escrito a mano
    let ch = false; const imp = hcdImp();
    Object.entries(sue).forEach(([d, h]) => db.wellness.filter(w => w.athlete === a.id && dayKey(w.date) === d && !w.hrs).forEach(w => { w.hrs = h; w.u = Date.now(); ch = true; }));
    Object.entries(vfc).forEach(([d, v]) => {
      const L = db.tests.filter(t => t.athlete === a.id && t.test === 'hrv' && dayKey(t.date) === d);
      if (L.some(t => !imp.has(t.id))) return;   // ese día la escribió a mano
      const t = L[0]; if (t && t.v === v) return;
      if (t) { t.v = v; t.u = Date.now(); } else { const id = uid(); db.tests.push({ id, u: Date.now(), athlete: a.id, date: new Date(d + 'T07:00').toISOString(), test: 'hrv', v }); imp.add(id); }
      ch = true;
    });
    localStorage.setItem('saltolab_hcimp', JSON.stringify([...imp].slice(-200)));
    const hoy = me[dayKey(Date.now())]?.s; if (hoy && $('#wHrs') && !$('#wHrs').value && document.activeElement !== $('#wHrs')) $('#wHrs').value = String(hoy).replace('.', ',');
    localStorage.setItem('saltolab_hcd', '1');
    if (ch) persist();
    msg(Object.keys(sue).length + Object.keys(vfc).length + (R?.samples?.length || 0) ? '' : T('Health Connect no tiene datos de sueño, pulso ni VFC de esta semana. Revisa que la app de tu reloj los guarde en Health Connect.'));
    renderHcd(); if (ch) refresh();
  } catch (e) { if (ask) msg(T('No se pudo leer Health Connect: {}').replace('{}', e?.message ?? e)); }
}
// pulso en reposo de hoy (o el último) frente a la media de los días anteriores
function hcdPulso(aid) {
  const me = hcdGet()[aid] ?? {}, L = Object.keys(me).filter(d => me[d].r && Date.now() - Date.parse(d) < 9 * 864e5).sort();
  if (L.length < 5) return null;
  const ult = L.at(-1); if (Date.now() - Date.parse(ult + 'T12:00') > 2 * 864e5) return null;
  const hoy = me[ult].r, base = mean(L.slice(0, -1).map(d => me[d].r));
  return { hoy, base, alto: hoy >= base + 5 };
}
function renderHcd() {
  const box = $('#hcdOut'); if (!box) return;
  $('#hcdGo').classList.toggle('hide', !HC); $('#hcdNo').classList.toggle('hide', !!HC);
  const a = athlete(), me = hcdGet()[a.id] ?? {}, td = new Date(); td.setHours(12, 0, 0, 0);
  const dias = [...Array(7)].map((_, i) => dayKey(new Date(td - i * 864e5)));
  if (!dias.some(d => me[d])) { box.innerHTML = HC ? `<p class="mut" style="margin:0">${T('Toca «Traer de Health Connect» para ver la última semana.')}</p>` : ''; return; }
  const c = v => v == null ? '<span class="mut">—</span>' : v;
  let h = `<table><thead><tr><th>Día</th><th>Sueño</th><th>Pulso en reposo</th><th>VFC (rMSSD)</th></tr></thead><tbody>`
    + dias.map(d => { const x = me[d] ?? {}; return `<tr><td>${new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</td><td>${c(x.s != null ? fx(x.s, 1, 'h') : null)}</td><td>${c(x.r != null ? fx(x.r, 0, 'lpm') : null)}</td><td>${c(x.v != null ? fx(x.v, 0, 'ms') : null)}</td></tr>`; }).join('') + '</tbody></table>';
  const S = dias.map(d => me[d]?.s).filter(Boolean), mn = a.age && a.age < 18 ? 8 : 7, P = hcdPulso(a.id), V = hrvStats(a.id), L = [];
  if (S.length >= 3) { const m = mean(S); L.push([m >= mn ? 2 : m >= mn - 1 ? 1 : 0, `<span>Sueño:</span> <b>${fx(m, 1, 'h')}</b> <span>de media.</span> ${m >= mn ? '<span>Bien.</span>' : `<span>${mn === 8 ? 'A su edad se recomiendan 8–10 horas.' : 'Se recomiendan 7–9 horas.'}</span>`}`]); }
  if (P) L.push([P.alto ? 1 : 2, `<span>Pulso en reposo:</span> <b>${fx(P.hoy, 0, 'lpm')}</b> <span>(habitual ${fx(P.base, 0)}).</span> ${P.alto ? '<span>5 lpm o más por encima: puede ser cansancio, poco sueño, calor o el comienzo de una enfermedad.</span>' : '<span>Normal.</span>'}`]);
  if (V) L.push([V.low ? 1 : 2, `<span>VFC:</span> <span>${V.txt}</span>`]);
  h += L.length ? `<ul style="margin:8px 0 0;padding-left:0;list-style:none">${L.map(([l, t]) => `<li style="margin:6px 0">${['<i class="dot r" aria-hidden="true"></i>', '<i class="dot y" aria-hidden="true"></i>', '<i class="dot g" aria-hidden="true"></i>'][l]} ${t}</li>`).join('')}</ul>` : '';
  box.innerHTML = h;
}
$('#hcdGo').onclick = () => hcdTrae(true);
if (HC && localStorage.getItem('saltolab_hcd')) setTimeout(() => hcdTrae(false), 2500);   // ya dio permiso: se actualiza al abrir la app
// ---------- enfermedades, aparte de las lesiones (consenso del COI sobre infecciones respiratorias, Schwellnus 2022) ----------
// Cada enfermedad es una medición 'enf' (sincroniza como las demás): tipo, fiebre, inicio y, al curarse, fin. Mientras dura,
// el semáforo y las alertas del entrenador la muestran. Al curarse: prueba suave y vuelta gradual, parando ante señales de alarma.
const ENF_T = { cab: 'Nariz o garganta (resfriado)', pec: 'Pecho: tos, flema o falta de aire', gen: 'Malestar general o dolor de cuerpo', gi: 'Estómago: vómito o diarrea', otra: 'Otra' };
const enfActiva = x => x.test === 'enf' && !x.fin && Date.now() - Date.parse(x.date) < 21 * 864e5;
const enfDe = aid => db.tests.filter(x => x.athlete === aid && x.test === 'enf').sort((x, y) => x.date < y.date ? 1 : -1);
const enfGrave = x => x.fb || x.ex === 'pec' || x.ex === 'gen' || x.ex === 'gi';   // fiebre o síntomas «por debajo del cuello»: descanso
const enfDias = x => Math.max(1, Math.round(((x.fin ? Date.parse(x.fin) : Date.now()) - Date.parse(x.date)) / 864e5));
function renderEnf() {
  const box = $('#enfOut'); if (!box) return;
  const a = athlete(), L = enfDe(a.id), act = L.find(enfActiva), ult = L.find(x => x.fin && Date.now() - Date.parse(x.fin) < 14 * 864e5);
  $('#enfForm').classList.toggle('hide', !!act);
  let h = '';
  if (act) {
    h += `<div class="enfCaja"><p style="margin:0"><b><span>${ENF_T[act.ex]}</span></b>${act.fb ? ' · <span>con fiebre</span>' : ''} · <span>desde hace</span> ${enfDias(act)} ${enfDias(act) === 1 ? '<span>día</span>' : '<span>días</span>'}</p>`
      + (enfGrave(act) ? `<p style="margin:8px 0 0"><i class="dot r" aria-hidden="true"></i> <b>Hoy: descanso.</b> <span>Con fiebre o con síntomas en el pecho, el estómago o todo el cuerpo no se entrena: hacer ejercicio con fiebre puede dañar el corazón. Descanso, líquidos y dormir.</span></p>`
        : `<p style="margin:8px 0 0"><i class="dot y" aria-hidden="true"></i> <b>Hoy: suave o descanso.</b> <span>Con síntomas leves solo de nariz o garganta y sin fiebre, puede moverse suave (caminar, movilidad) si se siente bien. Nada intenso ni de competencia.</span></p>`)
      + `<p class="mut" style="margin:8px 0 0">Consulta a un médico si tiene fiebre más de 3 días, le cuesta respirar, le duele el pecho o empeora.</p>`
      + `<div class="row"><button class="mark set" id="enfCura">Ya me siento bien</button><button id="enfFiebre">${act.fb ? 'Ya no tiene fiebre' : 'Tiene fiebre'}</button></div></div>`;
  } else if (ult) {
    const d = enfDias(ult), largo = ult.fb || d > 7, pas = Math.floor((Date.now() - Date.parse(ult.fin)) / 864e5);
    h += `<div class="enfCaja"><p style="margin:0"><b>Vuelta después de estar enfermo</b> · <span>${ENF_T[ult.ex]}</span>, ${d} ${d === 1 ? '<span>día</span>' : '<span>días</span>'}</p>`
      + `<ol style="margin:8px 0 0;padding-left:22px">`
      + `<li${pas >= 1 ? ' class="mut"' : ''}><b>Prueba suave:</b> <span>10–20 minutos al 60–70 % de lo normal. Si a los 10–20 minutos y al día siguiente se siente bien, sigue.</span></li>`
      + `<li${pas >= (largo ? 4 : 2) ? ' class="mut"' : ''}><b>Entrenamiento reducido:</b> <span>${largo ? 'unos 3 días con la mitad del volumen y sin máximos, porque tuvo fiebre o estuvo enfermo más de una semana.' : '1–2 días con menos volumen y sin máximos.'}</span></li>`
      + `<li><b>Entrenamiento completo</b><span>, y después competir, si cada sesión fue bien.</span></li></ol>`
      + `<p style="margin:8px 0 0"><i class="dot r" aria-hidden="true"></i> <b>Para y consulta a un médico</b> <span>si aparece cansancio exagerado, falta de aire, dolor o presión en el pecho, mareo, palpitaciones, dolor de músculos o articulaciones, u orina muy oscura hasta 24 horas después.</span></p></div>`;
  }
  const H = L.slice(0, 8);
  h += H.length ? `<table style="margin-top:10px"><thead><tr><th>Inicio</th><th>Qué</th><th>Días</th></tr></thead><tbody>${H.map(x => `<tr><td>${new Date(x.date).toLocaleDateString()}</td><td><span>${ENF_T[x.ex]}</span>${x.fb ? ' · <span>fiebre</span>' : ''}</td><td>${x.fin ? enfDias(x) : '<span>sigue</span>'}</td></tr>`).join('')}</tbody></table>`
    + (L.length >= 2 ? `<p class="mut" style="margin:6px 0 0"><span>Enfermedades en los últimos 12 meses:</span> ${L.filter(x => Date.now() - Date.parse(x.date) < 365 * 864e5).length}</p>` : '') : '';
  box.innerHTML = h;
  $('#enfCura')?.addEventListener('click', () => { act.fin = new Date().toISOString(); act.n = enfDias(act); act.u = Date.now(); persist(); refresh(); sonido('guardado'); });
  $('#enfFiebre')?.addEventListener('click', () => { act.fb = !act.fb; act.u = Date.now(); persist(); refresh(); });
}
$('#enfGo').onclick = () => {
  const ex = $('#enfTipo').value, fb = $('#enfFb').checked, a = athlete();
  if (!Object.hasOwn(ENF_T, ex)) return;
  const ini = $('#enfIni').value, date = ini ? new Date(ini + 'T08:00').toISOString() : new Date().toISOString();
  if (Date.parse(date) > Date.now() + 864e5) return aviso('La fecha de inicio no puede ser futura.');
  db.tests.push({ id: uid(), u: Date.now(), athlete: a.id, date, test: 'enf', ex, fb, n: 0 });
  $('#enfFb').checked = false; $('#enfIni').value = ''; persist(); refresh(); sonido('guardado');
};
// ---------- IA (Claude) a través de la función «ia» de Supabase: la clave vive en el servidor ----------
async function ia(body) {
  const tok = await authTok().catch(() => null); if (!tok) throw new Error(T('Entra con tu cuenta para usar la IA.'));
  const r = await fetch(`${SB_URL}/functions/v1/ia`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, lang: LANG }) });
  const j = await r.json().catch(() => ({ error: 'Sin conexión.' })); if (j.error) throw new Error(T(j.error));
  return j;
}
const iaLeft = j => j.left != null ? ' ' + T('Te quedan {} usos este mes.').replace('{}', j.left) : '';
$('#iaPh').onclick = () => $('#iaPhFile').click();
$('#iaPhFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const msg = $('#iaPhMsg'); msg.textContent = T('Analizando la foto…'); $('#iaPh').disabled = true;
  try {
    const bm = await createImageBitmap(f), k = Math.min(1, 1024 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
    c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    const j = await ia({ mode: 'foto', img: c.toDataURL('image/jpeg', 0.8).split(',')[1] });
    if (!j.items.length) { msg.textContent = T('No se reconoció comida en la foto.') + iaLeft(j); return; }
    // la IA solo estima qué hay y cuántos gramos; calorías y macros salen de la base de alimentos de la app
    $('#nTxt').value = j.items.map(x => `${x.gramos} g ${x.nombre}`).join(', '); $('#nTxtGo').click();
    msg.textContent = T('Revisa las cantidades: la IA las estima a ojo.') + iaLeft(j);
  } catch (err) { msg.textContent = err.message; }
  finally { $('#iaPh').disabled = false; }
};
$('#iaQGo').onclick = async () => {
  const q = $('#iaQ').value.trim(); if (!q) return; const a = athlete();
  $('#iaA').textContent = T('Pensando…'); $('#iaQGo').disabled = true;
  try { const j = await ia({ mode: 'coach', q, ctx: { peso_kg: a.kg, edad: a.age, sexo: a.sex, deporte: a.sport, posicion: a.pos, hoy: $('#nMini').innerText.replace(/\s+/g, ' ') } });
    $('#iaA').textContent = j.txt + '\n\n' + iaLeft(j).trim(); }
  catch (err) { $('#iaA').textContent = err.message; }
  finally { $('#iaQGo').disabled = false; }
};
// ---------- ayuno: solo en este teléfono (localStorage), por atleta ----------
const fGet = () => JSON.parse(localStorage.getItem('saltolab_ayuno') || '{}'), fSet = o => localStorage.setItem('saltolab_ayuno', JSON.stringify(o));
const hhmm = ms => { const m = Math.max(0, Math.round(ms / 6e4)); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
function renderFast() {
  const a = athlete(); if (!a) return;
  const F = fGet(), me = F[a.id] ??= { hist: [] }, cur = me.start, minor = a.age > 0 && a.age < 18;
  $('#fWarn').innerHTML = minor ? '<p><b>No se recomienda ayunar a menores de 18 años:</b> necesitan energía y proteína repartidas a lo largo del día para crecer y recuperarse.</p>'
    : '<p class="mut" style="margin-top:0">El ayuno no mejora el rendimiento. Para perder grasa funciona igual que comer algo menos cada día (Aragon y cols. 2017, ISSN), así que úsalo solo si te resulta más cómodo. No ayunes en días de entrenamiento intenso o doble sesión, reparte la proteína en 3–4 comidas de unos 0,4 g/kg (Schoenfeld y Aragon 2018) y no lo hagas si estás embarazada o has tenido un trastorno de la alimentación.</p>';
  $('#fGo').classList.toggle('hide', minor && !cur); $('#fGoal').closest('label').classList.toggle('hide', minor || !!cur);
  if (cur) { const g = me.goal * 36e5, el = Date.now() - cur, p = Math.min(1, el / g), C = 2 * Math.PI * 52;
    $('#fNow').innerHTML = `<div class="fring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="var(--line)"/><circle cx="60" cy="60" r="52" stroke="var(--acc)" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}"/></svg>
      <div><small class="mut">${p >= 1 ? 'Meta cumplida' : 'En ayuno'}</small><b>${hhmm(el)}</b><span class="mut">${p >= 1 ? `de ${me.goal} h` : `Termina a las ${new Date(cur + g).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}`}</span></div></div>`;
    $('#fGo').textContent = T('Terminar el ayuno'); }
  else { $('#fNow').innerHTML = ''; $('#fGo').textContent = T('Empezar el ayuno'); $('#fGoal').value = me.goal ?? 14; }
  $('#fHist').innerHTML = me.hist.slice(-7).reverse().map(h => `<div><span>${new Date(h.s).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short' })}<small>Meta ${h.goal} h</small></span><b>${hhmm(h.e - h.s)}</b></div>`).join('')
    || '<p class="mut" style="margin:2px 0">Todavía no hay ayunos.</p>';
  fSet(F);
}
$('#fGo').onclick = () => {
  const F = fGet(), me = F[athlete().id] ??= { hist: [] };
  if (me.start) { me.hist.push({ s: me.start, e: Date.now(), goal: me.goal }); me.hist = me.hist.slice(-60); delete me.start; }
  else Object.assign(me, { start: Date.now(), goal: +$('#fGoal').value });
  fSet(F); renderFast();
};
setInterval(() => { if (!$('#fNow').closest('section').classList.contains('hide')) renderFast(); }, 30000);
// ---------- plan de comidas ----------
// Cada comida: huecos con alimentos posibles. x = ración fija (fruta, verdura), p = cubre la proteína, f = cubre la grasa, c = completa las calorías.
const FRUTA = ['Banano', 'Mango', 'Papaya', 'Piña', 'Guayaba', 'Mandarina', 'Naranja', 'Fresas', 'Granadilla', 'Uchuvas', 'Manzana', 'Pera', 'Sandía'];
const VERDURA = ['Lechuga', 'Tomate', 'Zanahoria', 'Habichuela cocida', 'Repollo', 'Remolacha cocida', 'Ahuyama cocida', 'Pepino', 'Brócoli cocido', 'Espinaca', 'Pimentón'];
const PLATO = { c: ['Arroz blanco cocido', 'Arroz integral cocido', 'Papa cocida', 'Papa criolla cocida', 'Yuca cocida', 'Plátano verde cocido', 'Plátano maduro', 'Arracacha cocida', 'Mazorca cocida', 'Fríjoles cocidos', 'Lentejas cocidas', 'Pasta cocida'],
  p: ['Pechuga de pollo cocida', 'Muslo de pollo cocido', 'Carne de res magra cocida', 'Pescado blanco cocido', 'Trucha cocida', 'Lomo de cerdo cocido', 'Atún en agua (lata)'], f: ['Aceite vegetal', 'Aguacate'] };
const NPLAN = {
  Desayuno: [['p', ['Huevo entero', 'Queso campesino', 'Cuajada', 'Yogur griego natural']], ['x', FRUTA], ['c', ['Arepa de maíz', 'Pan integral', 'Pan blanco', 'Avena en hojuelas', 'Arepa de chócolo', 'Mogolla integral']]],
  Almuerzo: [['p', PLATO.p], ['x', VERDURA], ['f', PLATO.f], ['c', PLATO.c]],
  Merienda: [['p', ['Yogur griego descremado', 'Queso campesino', 'Huevo entero', 'Proteína whey (polvo)']], ['c', [...FRUTA, 'Galletas de soda', 'Arepa de maíz', 'Pan integral', 'Almojábana']]],
  Cena: [['p', [...PLATO.p, 'Huevo entero', 'Hígado de res cocido']], ['x', VERDURA], ['f', PLATO.f], ['c', PLATO.c]] };
const NSHARE = { Desayuno: 0.25, Almuerzo: 0.35, Merienda: 0.15, Cena: 0.25 };
const FOOD_BY = new Map(FOODS.map(f => [f[0], f]));
// nombres de antes de adaptar la lista a Colombia: los planes ya guardados los siguen usando
const NOLD = { 'Aguacate / palta': 'Aguacate', 'Plátano / banano': 'Banano', 'Frijoles / porotos cocidos': 'Fríjoles cocidos', 'Arvejas / guisantes cocidos': 'Arvejas cocidas',
  'Choclo / elote cocido': 'Mazorca cocida', 'Camote / batata cocido': 'Batata cocida', 'Zapallo / calabaza cocida': 'Ahuyama cocida', 'Pimiento': 'Pimentón', 'Requesón / cottage': 'Requesón' };
Object.entries(NOLD).forEach(([o, n]) => FOOD_BY.set(o, FOOD_BY.get(n)));
// Alergias y dietas: [nombre, patrón sobre el nombre del alimento, alérgenos de Open Food Facts]
const EXCL = {
  lact: ['Lácteos', /leche|yogur(?! de soya)|queso|requeson|helado|whey|pizza|^mantequilla$|kumis|cuajada|arequipe|almojabana|pandebono|bunuelo|chocolo/, ['en:milk']],
  huevo: ['Huevo', /huevo|almojabana|pandebono|bunuelo/, ['en:eggs']],
  pesc: ['Pescado y mariscos', /pescado|salmon|trucha|sardina|atun/, ['en:fish', 'en:crustaceans', 'en:molluscs']],
  nuez: ['Maní y frutos secos', /mani|almendra|nuez|nueces|granola/, ['en:nuts', 'en:peanuts']],
  glut: ['Gluten', /\bpan\b|pasta|avena|galleta|pizza|hamburguesa|empanada|cereal|granola|cerveza|barra de proteina|seitan|mogolla|malta/, ['en:gluten']],
  soya: ['Soya', /tofu|soya|tempeh|edamame/, ['en:soybeans']],
  cerdo: ['Cerdo', /cerdo|salchicha|chorizo|chicharron|tamal/, []],
  vegt: ['Vegetariano (sin carne ni pescado)', /pollo|\bres\b|carne|cerdo|pescado|salmon|trucha|sardina|atun|jamon|salchicha|chorizo|hamburguesa|empanada|higado|chicharron|tamal/, ['en:fish', 'en:crustaceans', 'en:molluscs']],
  vegan: ['Vegano', /pollo|\bres\b|carne|cerdo|pescado|salmon|trucha|sardina|atun|jamon|salchicha|chorizo|hamburguesa|empanada|higado|chicharron|tamal|leche|yogur(?! de soya)|queso|requeson|helado|whey|pizza|^mantequilla$|kumis|cuajada|arequipe|almojabana|pandebono|bunuelo|chocolo|huevo|miel|barra de proteina|arequipe/, ['en:milk', 'en:eggs', 'en:fish', 'en:crustaceans', 'en:molluscs']] };
const nDislikes = a => String(a.dislike || '').split(',').map(normTxt).filter(w => w.length >= 3);
function nBad(name, tags = []) {   // ¿el atleta seleccionado no debe comer esto?
  const a = athlete(), n = normTxt(name);
  return (a.excl || []).some(k => EXCL[k] && (EXCL[k][1].test(n) || EXCL[k][2].some(t => tags.includes(t)))) || nDislikes(a).some(w => n.includes(w));
}
const WARN = ' <b class="warnx"><svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>excluido</b>';
// si una comida se queda sin opciones (p. ej. vegano en el desayuno), se buscan sustitutos aquí
const NFALL = { p: [...new Set([...Object.values(NPLAN).flatMap(m => m.filter(s => s[0] === 'p').flatMap(s => s[1])), 'Tofu', 'Tempeh', 'Seitán', 'Soya texturizada (seca)', 'Edamame', 'Chocho / tarwi cocido', 'Proteína vegetal (polvo)', 'Clara de huevo'])],
  c: [...PLATO.c, 'Avena en hojuelas', 'Pan integral', 'Arepa de maíz', ...FRUTA], f: [...PLATO.f, 'Maní', 'Almendras', 'Nueces'] };
function renderExcl() {
  const a = athlete(), ex = a.excl || [], dis = nDislikes(a);
  $('#nExList').innerHTML = Object.entries(EXCL).map(([k, [lbl]]) => `<label class="chk"><input type="checkbox" data-ex="${k}"${ex.includes(k) ? ' checked' : ''}> ${lbl}</label>`).join('');
  if (document.activeElement !== $('#nDis')) $('#nDis').value = a.dislike || '';
  const n = ex.filter(k => EXCL[k]).length + dis.length;
  $('#nExN').textContent = n ? `(${ex.filter(k => EXCL[k]).map(k => EXCL[k][0].split(' (')[0].toLowerCase()).concat(dis).join(', ')})` : '';
}
function saveExcl() {
  Object.assign(athlete(), { excl: [...$$('[data-ex]')].filter(x => x.checked).map(x => x.dataset.ex), dislike: $('#nDis').value.trim().slice(0, 120), u: Date.now() });
  persist(); renderExcl(); nSearch();
  renderPlanN();   // los planes guardados no se rehacen: se marca con <svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>lo que ahora está excluido
}
$('#nExList').addEventListener('change', saveExcl);
$('#nDis').addEventListener('change', saveExcl);
// Recetas: ingredientes de la lista FOODS en gramos para una ración base; se escalan a las calorías de la comida.
const R_D = ['Desayuno'], R_DM = ['Desayuno', 'Merienda'], R_M = ['Merienda'], R_AC = ['Almuerzo', 'Cena'];
const RECIPES = [
  { id: 'avena-platano', n: 'Avena en leche con banano y maní', m: R_D, t: 10, i: [['Avena en hojuelas', 50], ['Leche descremada', 200], ['Banano', 100], ['Mantequilla de maní', 16]],
    s: ['Pon la leche y la avena en una olla a fuego medio.', 'Cocina 5 minutos removiendo hasta que espese.', 'Sirve con el banano en rodajas y la mantequilla de maní por encima.'] },
  { id: 'tostada-palta', n: 'Tostadas con aguacate y huevo', m: R_D, t: 10, i: [['Pan integral', 60], ['Aguacate', 60], ['Huevo entero', 50], ['Tomate', 40]],
    s: ['Tuesta el pan.', 'Cuece el huevo 8 minutos en agua hirviendo (o hazlo a la plancha).', 'Aplasta el aguacate con un tenedor y úntalo en el pan.', 'Pon encima el tomate en rodajas y el huevo.'] },
  { id: 'yogur-granola', n: 'Yogur griego con fresas y granola', m: R_DM, t: 3, i: [['Yogur griego natural', 170], ['Fresas', 100], ['Granola', 30], ['Miel', 10]],
    s: ['Sirve el yogur en un bol.', 'Añade las fresas en trozos y la granola.', 'Termina con un hilo de miel.'] },
  { id: 'batido-whey', n: 'Batido de proteína, banano y avena', m: R_DM, t: 3, i: [['Leche descremada', 250], ['Proteína whey (polvo)', 30], ['Banano', 100], ['Avena en hojuelas', 30]],
    s: ['Pon todo en la licuadora.', 'Licúa 30 segundos hasta que quede cremoso.', 'Si lo quieres más frío, añade hielo.'] },
  { id: 'tofu-revuelto', n: 'Revuelto de tofu con espinaca', m: R_D, t: 10, i: [['Tofu', 150], ['Espinaca', 30], ['Cebolla', 30], ['Aceite vegetal', 5], ['Arepa de maíz', 90]],
    s: ['Desmenuza el tofu con las manos.', 'Sofríe la cebolla picada en el aceite 2 minutos.', 'Añade el tofu, sal, pimienta y una pizca de cúrcuma; cocina 4 minutos.', 'Agrega la espinaca al final, que se ablande, y sirve con la arepa asada.'] },
  { id: 'avena-soya', n: 'Avena con bebida de soya y fresas', m: R_D, t: 10, i: [['Avena en hojuelas', 50], ['Bebida de soya', 200], ['Fresas', 100], ['Semillas de chía', 10]],
    s: ['Cocina la avena con la bebida de soya 5 minutos removiendo.', 'Sirve con las fresas en trozos y la chía por encima.'] },
  { id: 'arepa-aguacate', n: 'Arepa con aguacate y tomate', m: R_M, t: 10, i: [['Arepa de maíz', 90], ['Aguacate', 60], ['Tomate', 40]],
    s: ['Asa la arepa en la sartén o en el tiesto.', 'Ábrela y rellénala con el aguacate en tajadas y el tomate con sal y limón.'] },
  { id: 'yogur-manzana', n: 'Yogur con manzana y almendras', m: R_M, t: 3, i: [['Yogur griego descremado', 170], ['Manzana', 120], ['Almendras', 15]],
    s: ['Corta la manzana en cubos.', 'Mézclala con el yogur y una pizca de canela.', 'Añade las almendras picadas.'] },
  { id: 'batido-vegetal', n: 'Batido de fresa y proteína vegetal', m: R_M, t: 3, i: [['Bebida de soya', 250], ['Proteína vegetal (polvo)', 30], ['Fresas', 100]],
    s: ['Pon todo en la licuadora.', 'Licúa 30 segundos y sirve frío.'] },
  { id: 'sandwich-pavo', n: 'Sándwich de pavo y queso', m: R_M, t: 5, i: [['Pan integral', 60], ['Jamón de pavo', 40], ['Queso mozzarella', 20], ['Tomate', 40]],
    s: ['Arma el sándwich con el pavo, el queso y el tomate.', 'Si quieres, caliéntalo en la sartén 2 minutos por lado.'] },
  { id: 'bowl-pollo', n: 'Pechuga a la plancha con arroz, ensalada y aguacate', m: R_AC, t: 25, i: [['Pechuga de pollo cocida', 130], ['Arroz blanco cocido', 150], ['Aguacate', 50], ['Tomate', 60], ['Lechuga', 30], ['Aceite vegetal', 5]],
    s: ['Cocina el arroz.', 'Sazona el pollo con sal, ajo y comino y hazlo a la plancha 5–6 minutos por lado.', 'Sirve con el arroz, una ensalada de lechuga y tomate con limón y el aguacate en tajadas.'] },
  { id: 'pasta-atun', n: 'Pasta con atún y tomate', m: R_AC, t: 20, i: [['Pasta cocida', 160], ['Atún en agua (lata)', 100], ['Tomate', 120], ['Cebolla', 30], ['Aceite vegetal', 7]],
    s: ['Cuece la pasta según el paquete.', 'Sofríe la cebolla en el aceite, añade el tomate picado y cocina 8 minutos.', 'Agrega el atún escurrido y mezcla con la pasta.'] },
  { id: 'trucha-papa', n: 'Trucha al horno con papa y brócoli', m: R_AC, t: 30, i: [['Trucha cocida', 150], ['Papa cocida', 150], ['Brócoli cocido', 120], ['Aceite vegetal', 5]],
    s: ['Corta la papa en cascos, úntala con el aceite y hornéala 15 minutos a 200 °C.', 'Añade la trucha con sal, ajo y limón y hornea 12 minutos más.', 'Cuece el brócoli al vapor 5 minutos y sirve todo junto.'] },
  { id: 'carne-asada', n: 'Carne asada con papa salada y ensalada', m: R_AC, t: 30, i: [['Carne de res magra cocida', 130], ['Papa cocida', 150], ['Lechuga', 40], ['Tomate', 80], ['Cebolla', 30], ['Aceite vegetal', 5]],
    s: ['Adoba la carne con sal, ajo y comino y ásala a la plancha 4–5 minutos por lado.', 'Cocina las papas con cáscara en agua con bastante sal, 20 minutos.', 'Sirve con una ensalada de lechuga, tomate y cebolla con limón y el aceite.'] },
  { id: 'arepa-pollo', n: 'Arepa rellena de pollo desmechado', m: R_AC, t: 25, i: [['Arepa de maíz', 90], ['Muslo de pollo cocido', 110], ['Tomate', 60], ['Cebolla', 30], ['Aguacate', 40], ['Aceite vegetal', 5]],
    s: ['Desmecha el pollo cocido.', 'Haz un hogao con el tomate, la cebolla y el aceite, y mezcla el pollo en él 5 minutos.', 'Asa la arepa, ábrela y rellénala con el pollo y el aguacate.'] },
  { id: 'pescado-sudado', n: 'Pescado sudado con arroz y ensalada', m: R_AC, t: 30, i: [['Pescado blanco cocido', 150], ['Arroz blanco cocido', 150], ['Tomate', 100], ['Cebolla', 40], ['Pimentón', 30], ['Repollo', 50], ['Aceite vegetal', 5]],
    s: ['Haz un hogao con el tomate, la cebolla, el pimentón y el aceite.', 'Pon el pescado encima con sal y un poco de agua, tapa y cocina 10 minutos a fuego bajo.', 'Sirve con el arroz y una ensalada de repollo con limón.'] },
  { id: 'tortilla-papa', n: 'Tortilla de papa y espinaca', m: R_AC, t: 25, i: [['Huevo entero', 150], ['Papa cocida', 150], ['Espinaca', 30], ['Cebolla', 30], ['Aceite vegetal', 7]],
    s: ['Corta la papa cocida en láminas y sofríe la cebolla en el aceite.', 'Bate los huevos con sal y mezcla con la papa, la cebolla y la espinaca.', 'Cuaja en la sartén a fuego bajo 5 minutos, dale la vuelta con un plato y cocina 3 minutos más.'] },
  { id: 'cerdo-yuca', n: 'Cerdo a la plancha con yuca y ensalada', m: R_AC, t: 30, i: [['Lomo de cerdo cocido', 120], ['Yuca cocida', 150], ['Lechuga', 40], ['Tomate', 60], ['Aceite vegetal', 5]],
    s: ['Cuece la yuca en agua con sal 20 minutos.', 'Haz el lomo a la plancha 4 minutos por lado.', 'Sirve con la ensalada de lechuga y tomate aliñada con el aceite.'] },
  { id: 'higado-encebollado', n: 'Hígado encebollado con arroz', m: R_AC, t: 20, i: [['Hígado de res cocido', 120], ['Cebolla', 80], ['Tomate', 60], ['Arroz blanco cocido', 150], ['Aceite vegetal', 5]],
    s: ['Corta el hígado en tiras y sazónalo con sal, ajo y comino.', 'Sofríe la cebolla en aros en el aceite hasta que esté blanda y añade el tomate.', 'Agrega el hígado y cocina 4–5 minutos, sin pasarlo para que no se ponga duro.', 'Sirve con el arroz.'] },
  { id: 'garbanzos-guiso', n: 'Garbanzos guisados con arroz y ahuyama', m: R_AC, t: 25, i: [['Garbanzos cocidos', 180], ['Arroz blanco cocido', 120], ['Ahuyama cocida', 100], ['Tomate', 80], ['Cebolla', 40], ['Aceite vegetal', 5]],
    s: ['Haz un hogao con el tomate, la cebolla y el aceite.', 'Agrega los garbanzos, la ahuyama en cubos, comino y un poco de agua; cocina 15 minutos.', 'Sirve con el arroz.'] },
  { id: 'carne-desmechada', n: 'Carne desmechada con arroz, maduro y ensalada', m: R_AC, t: 50, i: [['Carne de res magra cocida', 120], ['Arroz blanco cocido', 150], ['Plátano maduro', 80], ['Tomate', 60], ['Cebolla', 30], ['Lechuga', 30], ['Aceite vegetal', 5]],
    s: ['Cocina la carne en agua con sal y cebolla larga 40 minutos (20 en olla a presión) y desmenúzala.', 'Mézclala con un hogao de tomate, cebolla y el aceite, y cocina 5 minutos.', 'Sirve con el arroz, el maduro asado y la ensalada.'] }];
// Recetas colombianas
RECIPES.push(
  { id: 'huevos-pericos', n: 'Huevos pericos con arepa', m: R_D, t: 10, i: [['Huevo entero', 100], ['Tomate', 60], ['Cebolla', 30], ['Aceite vegetal', 5], ['Arepa de maíz', 90]],
    s: ['Pica finito el tomate y la cebolla larga.', 'Sofríelos en el aceite 2 minutos.', 'Agrega los huevos batidos con sal y revuelve a fuego bajo hasta que cuajen.', 'Asa la arepa en la sartén o en el tiesto y sirve.'] },
  { id: 'calentado', n: 'Calentado con huevo y arepa', m: R_D, t: 15, i: [['Fríjoles cocidos', 120], ['Arroz blanco cocido', 100], ['Huevo entero', 50], ['Arepa de maíz', 90], ['Aceite vegetal', 5]],
    s: ['Calienta en la sartén los frijoles y el arroz (los del día anterior sirven) con un poco de hogao.', 'Haz el huevo frito o a la plancha.', 'Sirve con la arepa asada.'] },
  { id: 'changua', n: 'Changua', m: R_D, t: 15, i: [['Leche descremada', 250], ['Huevo entero', 100], ['Cebolla', 20], ['Pan integral', 30]],
    s: ['Hierve la leche con igual cantidad de agua, sal y la cebolla larga picada.', 'Baja el fuego y casca los huevos dentro; cocina 3–4 minutos sin remover.', 'Sirve con cilantro picado y el pan en trozos (o calado).'] },
  { id: 'arepa-chocolate', n: 'Arepa con queso y chocolate caliente', m: R_D, t: 10, i: [['Arepa de maíz', 90], ['Queso campesino', 40], ['Leche descremada', 200], ['Chocolate de mesa', 20]],
    s: ['Asa la arepa y sírvela con el queso encima o por dentro.', 'Calienta la leche y disuelve la pastilla de chocolate batiendo con el molinillo hasta que haga espuma.'] },
  { id: 'arepa-frijoles', n: 'Arepa con frijoles, aguacate y hogao', m: R_D, t: 15, i: [['Arepa de maíz', 90], ['Fríjoles cocidos', 100], ['Aguacate', 60], ['Tomate', 60], ['Cebolla', 30], ['Aceite vegetal', 5]],
    s: ['Haz el hogao: sofríe la cebolla larga y el tomate picados en el aceite con sal y comino, 8 minutos.', 'Calienta los frijoles.', 'Asa la arepa y sírvela con los frijoles, el hogao y el aguacate en tajadas.'] },
  { id: 'caldo-carne', n: 'Caldo de carne con papa', m: R_D, t: 40, i: [['Carne de res magra cocida', 100], ['Papa cocida', 150], ['Cebolla', 20], ['Arepa de maíz', 45]],
    s: ['Cocina la carne en agua con cebolla larga, ajo y sal 25 minutos.', 'Añade la papa en trozos y cocina 15 minutos más.', 'Sirve con cilantro picado y la arepa.'] },
  { id: 'avena-colombiana', n: 'Avena colombiana', m: R_DM, t: 15, i: [['Avena en hojuelas', 40], ['Leche descremada', 250], ['Panela', 10]],
    s: ['Cocina la avena en la leche con canela y clavos 10 minutos, removiendo.', 'Endulza con la panela rallada.', 'Licúa, deja enfriar y sírvela fría.'] },
  { id: 'maduro-queso', n: 'Plátano maduro asado con queso', m: R_DM, t: 25, i: [['Plátano maduro', 150], ['Queso campesino', 40]],
    s: ['Hornea el plátano con cáscara 20 minutos a 200 °C (o ásalo en la sartén sin aceite).', 'Ábrelo a lo largo y rellénalo con el queso.'] },
  { id: 'salpicon', n: 'Salpicón de frutas', m: R_M, t: 10, i: [['Papaya', 100], ['Piña', 80], ['Banano', 60], ['Mango', 60], ['Jugo de naranja', 100]],
    s: ['Pica las frutas en cubos pequeños.', 'Mézclalas con el jugo de naranja (o de sandía) y sirve frío.'] },
  { id: 'guayaba-queso', n: 'Guayaba con queso campesino', m: R_M, t: 3, i: [['Guayaba', 100], ['Queso campesino', 40]],
    s: ['Parte la guayaba en tajadas.', 'Sírvela con el queso en trozos.'] },
  { id: 'jugo-mora', n: 'Jugo de mora en leche con galletas', m: R_M, t: 5, i: [['Mora', 100], ['Leche descremada', 200], ['Panela', 10], ['Galletas de soda', 25]],
    s: ['Licúa la mora con la leche y la panela.', 'Cuela si no te gustan las semillas y sirve con las galletas.'] },
  { id: 'ajiaco', n: 'Ajiaco', m: R_AC, t: 60, i: [['Pechuga de pollo cocida', 120], ['Papa cocida', 150], ['Papa criolla cocida', 100], ['Mazorca cocida', 80], ['Crema de leche', 15], ['Aguacate', 40]],
    s: ['Cocina el pollo en agua con cebolla larga, ajo y sal 25 minutos; sácalo y desméchalo.', 'En ese caldo cocina la papa en rodajas, la papa criolla y la mazorca en ruedas 30 minutos, hasta que la criolla espese el caldo.', 'Agrega guascas los últimos 5 minutos.', 'Sirve con el pollo, la crema, alcaparras y el aguacate.'] },
  { id: 'sancocho', n: 'Sancocho de pollo', m: R_AC, t: 60, i: [['Muslo de pollo cocido', 120], ['Yuca cocida', 100], ['Plátano verde cocido', 80], ['Papa cocida', 80], ['Mazorca cocida', 60], ['Arroz blanco cocido', 80], ['Aguacate', 30]],
    s: ['Cocina el pollo en agua con cebolla larga, ajo, comino y sal 20 minutos.', 'Añade el plátano verde y la mazorca; a los 10 minutos, la yuca y la papa.', 'Cocina 25 minutos más y termina con cilantro.', 'Sirve con el arroz y el aguacate.'] },
  { id: 'bandeja-ligera', n: 'Bandeja paisa (versión ligera)', m: R_AC, t: 45, i: [['Fríjoles cocidos', 150], ['Arroz blanco cocido', 120], ['Carne molida cocida', 80], ['Huevo entero', 50], ['Plátano maduro', 80], ['Aguacate', 40], ['Arepa de maíz', 45]],
    s: ['Calienta los frijoles con un poco de hogao.', 'Sofríe la carne molida con hogao y comino hasta que dore.', 'Asa el maduro al horno o en la sartén sin aceite y haz el huevo a la plancha.', 'Sirve todo con el arroz, el aguacate y la arepa.'] },
  { id: 'arroz-pollo', n: 'Arroz con pollo', m: R_AC, t: 40, i: [['Pechuga de pollo cocida', 120], ['Arroz blanco cocido', 180], ['Zanahoria', 40], ['Arvejas cocidas', 50], ['Pimentón', 30], ['Aceite vegetal', 5]],
    s: ['Cocina y desmecha el pollo; guarda el caldo.', 'Sofríe en el aceite el pimentón, la zanahoria y la cebolla con color (achiote).', 'Añade el arroz, las arvejas y el pollo con un poco de caldo; cocina tapado a fuego bajo 10 minutos.'] },
  { id: 'sudado-pollo', n: 'Sudado de pollo con papa y yuca', m: R_AC, t: 45, i: [['Muslo de pollo cocido', 130], ['Papa cocida', 120], ['Yuca cocida', 80], ['Tomate', 80], ['Cebolla', 40], ['Aceite vegetal', 5]],
    s: ['Haz un hogao con el tomate, la cebolla y el aceite.', 'Añade el pollo, la papa y la yuca en trozos y medio vaso de agua.', 'Tapa y cocina a fuego bajo 30 minutos, hasta que la yuca esté blanda.'] },
  { id: 'pescado-patacon', n: 'Pescado con patacones y ensalada', m: R_AC, t: 30, i: [['Pescado blanco cocido', 150], ['Plátano verde cocido', 120], ['Aceite vegetal', 10], ['Lechuga', 40], ['Tomate', 60]],
    s: ['Corta el plátano verde en trozos gruesos, ásalos o fríelos poco, aplástalos y vuelve a dorarlos (en horno o freidora de aire usan menos aceite).', 'Haz el pescado a la plancha con sal y limón, 3–4 minutos por lado.', 'Sirve con ensalada de lechuga y tomate.'] },
  { id: 'bistec-caballo', n: 'Bistec a caballo con arroz', m: R_AC, t: 25, i: [['Carne de res magra cocida', 130], ['Huevo entero', 50], ['Tomate', 80], ['Cebolla', 50], ['Arroz blanco cocido', 150], ['Aceite vegetal', 7]],
    s: ['Haz la carne a la plancha con sal y comino.', 'Sofríe el tomate y la cebolla en el aceite y ponlos sobre la carne.', 'Corónala con el huevo a la plancha y sirve con el arroz.'] },
  { id: 'lentejas-maduro', n: 'Lentejas con arroz y maduro', m: R_AC, t: 40, i: [['Lentejas cocidas', 200], ['Arroz blanco cocido', 120], ['Plátano maduro', 80], ['Tomate', 40], ['Cebolla', 30], ['Aceite vegetal', 5]],
    s: ['Haz un hogao con el tomate, la cebolla y el aceite; añade las lentejas cocidas con comino y un poco de agua.', 'Cocina 10 minutos a fuego bajo.', 'Sirve con el arroz y el maduro asado.'] },
  { id: 'frijoles-maduro', n: 'Frijoles con arroz, maduro y aguacate', m: R_AC, t: 40, i: [['Fríjoles cocidos', 200], ['Arroz blanco cocido', 120], ['Plátano maduro', 80], ['Aguacate', 50], ['Tomate', 40], ['Cebolla', 20]],
    s: ['Calienta los frijoles con un hogao de tomate y cebolla.', 'Asa el maduro al horno o en la sartén sin aceite.', 'Sirve con el arroz y el aguacate.'] },
  { id: 'patacon-guacamole', n: 'Patacones con guacamole y frijoles', m: R_AC, t: 30, i: [['Plátano verde cocido', 150], ['Aceite vegetal', 10], ['Aguacate', 60], ['Tomate', 40], ['Cebolla', 20], ['Fríjoles cocidos', 100]],
    s: ['Prepara los patacones: trozos de plátano verde asados o poco fritos, aplastados y dorados otra vez.', 'Machaca el aguacate con tomate, cebolla, limón y sal para el guacamole.', 'Sirve los patacones con el guacamole y los frijoles calientes.'] });
RECIPES.push(
  { id: 'arepa-chocolo', n: 'Arepa de chócolo con cuajada', m: R_DM, t: 10, i: [['Arepa de chócolo', 100], ['Cuajada', 50]],
    s: ['Asa la arepa en la sartén a fuego medio, 3 minutos por lado.', 'Sírvela con la cuajada encima.'] },
  { id: 'tamal', n: 'Tamal con chocolate', m: R_D, t: 20, i: [['Tamal', 250], ['Leche descremada', 200], ['Chocolate de mesa', 20]],
    s: ['Calienta el tamal en su hoja en agua hirviendo 15 minutos (o en el microondas).', 'Calienta la leche y disuelve el chocolate batiendo con el molinillo.', 'Es un desayuno pesado: mejor en un día de descanso o de entreno largo.'] },
  { id: 'pandebono-kumis', n: 'Pandebono con kumis y mango', m: R_M, t: 3, i: [['Pandebono', 45], ['Kumis', 200], ['Mango', 100]],
    s: ['Calienta el pandebono unos segundos si es del día anterior.', 'Sirve con el kumis frío y el mango en trozos.'] },
  { id: 'almojabana-jugo', n: 'Almojábana con jugo de guayaba en leche', m: R_M, t: 5, i: [['Almojábana', 60], ['Guayaba', 100], ['Leche descremada', 200], ['Panela', 10]],
    s: ['Licúa la guayaba con la leche y la panela y cuélala.', 'Sirve con la almojábana.'] },
  { id: 'sopa-pollo', n: 'Sopa de verduras con pollo', m: R_AC, t: 40, i: [['Pechuga de pollo cocida', 100], ['Papa cocida', 120], ['Zanahoria', 50], ['Habichuela cocida', 60], ['Arvejas cocidas', 40], ['Cebolla', 20], ['Arroz blanco cocido', 80]],
    s: ['Cocina el pollo en agua con cebolla larga, ajo y sal 20 minutos.', 'Añade la papa, la zanahoria, la habichuela y las arvejas picadas y cocina 20 minutos más.', 'Desmecha el pollo, devuélvelo a la sopa y sirve con cilantro y el arroz aparte.'] });
const REC_BY = new Map(RECIPES.map(r => [r.id, r]));
const recOk = (r, meal, used) => r.m.includes(meal) && !used.has(r.id) && r.i.every(([n]) => !nBad(n));
function planRecipe(meal, T, r) {   // escala la receta a las calorías de la comida
  const need = T.kcal * NSHARE[meal], base = planTot(r.i).kcal, k = Math.min(2, Math.max(0.5, need / base));
  return r.i.map(([n, g]) => { const f = FOOD_BY.get(n), u = f[5] <= 50 && /unidad|rebanada/.test(f[6]);
    return [n, u ? Math.max(1, Math.round(g * k / f[5])) * f[5] : Math.max(5, Math.round(g * k / 5) * 5)]; });
}
// un plan del día: comidas mezcladas o recetas (más o menos la mitad), sin repetir receta en el día
function genMeal(meal, T, P, useRec) {
  const used = new Set(Object.values(P.rec)), C = RECIPES.filter(r => recOk(r, meal, used));
  if (useRec ?? (C.length && Math.random() < 0.5)) { const r = pick(C); if (r) { P.rec[meal] = r.id; return P.meals[meal] = planRecipe(meal, T, r); } }
  delete P.rec[meal];
  P.meals[meal] = planMeal(meal, T, meal === 'Cena' ? P.meals.Almuerzo?.[0]?.[0] : meal === 'Almuerzo' ? P.meals.Cena?.[0]?.[0] : null);
}
const mpId = (aid, day) => 'mp' + day.replaceAll('-', '') + aid.slice(0, 50);
const mpGet = day => { const R = db.mplans.find(x => x.id === mpId(athlete().id, day));
  if (R) MEALS.forEach(m => (R.meals[m] || []).forEach(it => { if (NOLD[it[0]]) it[0] = NOLD[it[0]]; }));   // planes guardados con los nombres de antes
  return R; };
function mpSave(day, P) {
  const a = athlete(), id = mpId(a.id, day), r = db.mplans.find(x => x.id === id), u = Date.now(), { meals, rec } = P;
  if (r) Object.assign(r, { meals, rec, u }); else db.mplans.push({ id, u, athlete: a.id, date: new Date(day + 'T12:00').toISOString(), meals, rec });
  const t = db.deleted.findIndex(x => x.id === id); if (t >= 0) db.deleted.splice(t, 1);
}
const genDay = T => { const P = { meals: {}, rec: {} }; MEALS.forEach(m => genMeal(m, T, P)); return P; };
const addDays = (day, n) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() + n); return dayKey(d); };
const pick = L => L[Math.floor(Math.random() * L.length)];
// Raciones máximas realistas: así la comida se completa con un acompañamiento en vez de 600 g de un solo alimento.
const LEG = /lentejas|frijoles|garbanzos/;
const capG = (role, f) => { const [n, , , , , por] = f;
  return role === 'x' ? por : role === 'f' ? Math.min(2 * por, 150) : role === 'p' ? Math.min(2.5 * por, 300)
    : FRUTA.includes(n) ? 2 * por : LEG.test(normTxt(n)) ? 250 : Math.min(3 * por, 350); };
const NEXTRA = { Desayuno: [...FRUTA, 'Arepa de maíz', 'Pan integral'], Almuerzo: ['Arepa de maíz', 'Plátano maduro', 'Jugo natural en agua', ...FRUTA],
  Merienda: ['Galletas de soda', 'Pan integral', 'Arepa de maíz', ...FRUTA], Cena: ['Arepa de maíz', 'Pan integral', ...FRUTA] };
function planMeal(meal, T, avoid) {
  const sh = NSHARE[meal], need = { kcal: T.kcal * sh, p: T.prot * sh, f: T.fatG * sh }, key = { p: 'p', f: 'f', c: 'kcal', e: 'kcal' };
  const used = new Set([avoid]), okF = n => !nBad(n) && !used.has(n);
  const slot = (role, C) => { if (!C.length) return null; const f = FOOD_BY.get(pick(C)); used.add(f[0]); return { role, f, g: role === 'x' ? f[5] : 0 }; };
  const S = NPLAN[meal].map(([role, L]) => { let C = L.filter(okF); if (!C.length && role !== 'x') C = NFALL[role].filter(okF); return slot(role, C); }).filter(Boolean);
  const val = (f, k) => f[{ kcal: 1, p: 2, f: 3 }[k]] / 100;
  const solve = () => { for (let it = 0; it < 8; it++)   // cada hueco cubre lo que le falta a su nutriente, contando lo que aportan los demás
    for (const s of S) if (s.role !== 'x') {
      const k = key[s.role], rest = S.reduce((t, o) => o === s ? t : t + o.g * val(o.f, k) * (s.role === 'p' && (o.role === 'c' || o.role === 'e') ? 0.5 : 1), 0);   // la proteína de legumbres y pan cuenta a medias: así no se queda sin carne o huevo
      s.g = Math.min(capG(s.role, s.f), Math.max({ f: 0, c: s.f[5] / 2, p: s.f[5] / 2, e: 0 }[s.role], (need[k] - rest) / val(s.f, k)));
    } };
  solve();
  const kc = () => S.reduce((t, o) => t + o.g * val(o.f, 'kcal'), 0);
  if (kc() < need.kcal * 0.92) { const e = slot('e', NEXTRA[meal].filter(okF)); if (e) { S.push(e); solve(); } }   // falta energía: acompañamiento
  return S.map(({ f, g }) => [f[0], f[5] <= 50 ? Math.round(g / f[5]) * f[5] : Math.round(g / 5) * 5])   // huevos, pan, medidas: unidades enteras
    .filter(([n, g]) => g >= (FOOD_BY.get(n)[5] <= 50 ? 1 : 15));
}
const planTot = items => nSum(items.map(([n, g]) => { const f = FOOD_BY.get(n); return { kcal: f[1] * g / 100, p: f[2] * g / 100, f: f[3] * g / 100, c: f[4] * g / 100 }; }));
function renderPlanN() {
  const day = nDay(), mon = addDays(day, -((new Date(day + 'T12:00').getDay() + 6) % 7));
  $('#npWeek').innerHTML = [...Array(7)].map((_, i) => { const d = addDays(mon, i), dt = new Date(d + 'T12:00');
    return `<button data-npd="${d}" class="${d === day ? 'on' : ''}${mpGet(d) ? ' has' : ''}">${dt.toLocaleDateString(LOC, { weekday: 'short' }).replace('.', '')}<br><b>${dt.getDate()}</b></button>`; }).join('');
  $$('[data-npd]').forEach(b => b.onclick = () => { $('#nDay').value = b.dataset.npd; renderNutri(); });
  renderShop(mon);
  const R = mpGet(day), nPlan = R?.meals, rec = R?.rec ?? {};
  $('#npAll').textContent = 'Añadir todo al diario';
  ['#npAll', '#npDel'].forEach(id => $(id).classList.toggle('hide', !R));
  $('#npGen').textContent = R ? 'Rehacer el plan de este día' : 'Generar plan de este día';
  if (!R) return $('#npOut').innerHTML = `<p class="mut">No hay plan guardado para el ${new Date(day + 'T12:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}.</p>`;
  const T = nTarget(athlete()), all = planTot(MEALS.flatMap(m => nPlan[m]));
  $('#npOut').innerHTML = `<div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div>Calorías<b>${fx(all.kcal, 0)}<small> / ${fx(T.kcal, 0)}</small></b></div><div>Proteína<b>${fx(all.p, 0)}<small> / ${fx(T.prot, 0)} g</small></b></div>
      <div>Carbohidratos<b>${fx(all.c, 0)}<small> / ${fx(T.cho, 0)} g</small></b></div><div>Grasas<b>${fx(all.f, 0)}<small> / ${fx(T.fatG, 0)} g</small></b></div></div>
    <div class="nplan">${MEALS.map(m => { const s = planTot(nPlan[m]), r = REC_BY.get(rec[m]), canR = RECIPES.some(x => recOk(x, m, new Set()));
      return `<div><h3>${m}<small>${fx(s.kcal, 0)} kcal · P ${fx(s.p, 0)} g</small></h3>${r ? `<p class="rtit">${esc(r.n)}</p>` : ''}${nPlan[m].map(([n, g]) => { const f = FOOD_BY.get(n), u = g / f[5];
        return `<p>${esc(n)}${nBad(n) ? WARN : ''} <small>· ${g} g${Math.abs(u - Math.round(u)) < 0.05 && !/^[\d]|^media/.test(f[6]) ? ` (${Math.round(u)} ${esc(Math.round(u) > 1 ? f[6].replace(/^(\S+?)(ón)?(?=\s|$)/, (w, a, on) => on ? a + 'ones' : /[dlnr]$/.test(a) ? a + 'es' : a + 's') : f[6])})` : ''} · ${fx(f[1] * g / 100, 0)} kcal</small></p>`; }).join('')}
        ${r ? `<details><summary>Preparación · ${r.t} min</summary><ol>${r.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>` : ''}
        <div class="row"><button data-npr="${m}">Otra opción</button>${r || canR ? `<button data-npt="${m}">${r ? 'Sin receta' : 'Con receta'}</button>` : ''}<button data-npa="${m}">Añadir al diario</button></div></div>`; }).join('')}</div>`;
  const redo = (m, useRec) => { const P = { meals: nPlan, rec: { ...rec } }, was = P.rec[m]; delete P.rec[m];
    if (useRec && was) { const C = RECIPES.filter(x => x.id !== was && recOk(x, m, new Set(Object.values(P.rec)))); if (!C.length) useRec = false; else { P.rec[m] = pick(C).id; nPlan[m] = planRecipe(m, nTarget(athlete()), REC_BY.get(P.rec[m])); } }
    if (!(useRec && was)) genMeal(m, nTarget(athlete()), P, useRec);
    mpSave(day, P); persist(); renderPlanN(); };
  $$('[data-npr]').forEach(b => b.onclick = () => redo(b.dataset.npr, !!rec[b.dataset.npr]));   // otra receta u otra mezcla, según lo que haya
  $$('[data-npt]').forEach(b => b.onclick = () => { const m = b.dataset.npt; if (rec[m]) { const P = { meals: nPlan, rec: { ...rec } }; genMeal(m, nTarget(athlete()), P, false); mpSave(day, P); persist(); renderPlanN(); } else redo(m, true); });
  $$('[data-npa]').forEach(b => b.onclick = () => { const m = b.dataset.npa; nPlanAdd([m]); $(`[data-npa="${m}"]`).textContent = 'Añadido ✓'; });
}
function nPlanAdd(meals) {
  const R = mpGet(nDay()), P = R.meals;
  meals.forEach(m => { const r = REC_BY.get(R.rec?.[m]);
    if (r) { const t = planTot(P[m]), g = P[m].reduce((x, [, q]) => x + q, 0); nPush(r.n, g, [t.kcal, t.p, t.f, t.c].map(v => v * 100 / g), m); }   // la receta entra como un solo plato
    else P[m].forEach(([n, g]) => nPush(n, g, FOOD_BY.get(n).slice(1, 5), m)); });
  persist(); renderNutri();
}
// ---------- lista de la compra ----------
const SHOP_CATS = [['Proteínas', /proteina|whey|pollo|\bres\b|carne|cerdo|pescado|salmon|atun|jamon|salchicha|chorizo|huevo|tofu|tempeh|seitan|soya texturizada|chocho|edamame|trucha|sardina|higado|chicharron/],
  ['Lácteos y bebidas vegetales', /leche|yogur|queso|requeson|helado|bebida de soya|kumis|cuajada|arequipe/],
  ['Cereales, pan y tubérculos', /arroz|pasta|\bpan\b|avena|quinua|tortilla|arepa|galleta|cereal|granola|\bpapa\b|camote|yuca|arracacha|platano verde|mazorca|batata|pandebono|almojabana|bunuelo|mogolla|tamal/],
  ['Legumbres', /lentejas|frijoles|garbanzos|habas|arvejas|hummus/],
  ['Frutas y verduras', null], ['Despensa', /./]];
const shopCat = n => { const t = normTxt(n); return SHOP_CATS.find(([, re]) => re ? re.test(t) : FRUTA.includes(n) || VERDURA.includes(n) || /cebolla|aguacate|tomate|lechuga|espinaca|pepino|uvas|sandia|pasas|datiles|maracuya|platano maduro|mora|lulo|guanabana|guayaba/.test(t))[0]; };
// cocido → lo que se compra: granos y legumbres en seco, carnes en crudo (pierden agua al cocinarse)
const RAW = [[/arroz|quinua/, 0.35, 'en seco'], [/pasta/, 0.4, 'en seco'], [/lentejas|frijoles|garbanzos|habas|arvejas/, 0.4, 'en seco'],
  [/pollo|\bres\b|carne|cerdo|pescado|salmon|trucha|higado/, 1.33, 'en crudo']];
const fmtQ = (g, liq) => g >= 1000 ? fx(g / 1000, 1, liq ? 'L' : 'kg') : Math.round(g / 10) * 10 + (liq ? ' ml' : ' g');
const shopKey = mon => 'shop' + athlete().id + mon;
const shopDone = mon => new Set(JSON.parse(localStorage.getItem('saltolab_shop') || '{}')[shopKey(mon)] || []);
function shopList(mon) {
  const tot = new Map(); let days = 0;
  for (let i = 0; i < 7; i++) { const R = mpGet(addDays(mon, i)); if (!R) continue; days++;
    MEALS.forEach(m => R.meals[m].forEach(([n, g]) => tot.set(n, (tot.get(n) || 0) + g))); }
  const rows = [...tot].map(([n, g]) => {
    const f = FOOD_BY.get(n), t = normTxt(n), liq = /leche|bebida|jugo|gaseosa|cerveza|kumis|aguapanela|malta/.test(t), unit = f[5] <= 60 && /^(unidad|rebanada)$/.test(f[6]);
    const raw = RAW.find(([re]) => re.test(t)), name = n.replace(/ cocid[oa]s?$/, '');
    const q = unit ? `${Math.ceil(g / f[5])} ${f[6] === 'unidad' ? 'unidades' : 'rebanadas'}` : fmtQ(g, liq);
    return { n, cat: shopCat(n), name, q, extra: raw ? `≈ ${fmtQ(g * raw[1])} ${raw[2]}` : '' };
  }).sort((a, b) => a.name.localeCompare(b.name));
  return { days, rows };
}
function renderShop(mon) {
  const { days, rows } = shopList(mon), done = shopDone(mon);
  $('#npShare').parentElement.classList.toggle('hide', !rows.length);
  if (!rows.length) return $('#npShop').innerHTML = '<p class="mut">No hay planes guardados esta semana. Usa «Generar 7 días» para tener la lista completa.</p>';
  $('#npShop').innerHTML = `<p class="mut" style="margin:8px 0 0">${days} de 7 días con plan · ${rows.filter(r => !done.has(r.n)).length} cosas por comprar</p>`
    + SHOP_CATS.map(([c]) => { const R = rows.filter(r => r.cat === c); return R.length ? `<h3>${c}</h3>` + R.map(r =>
      `<label class="${done.has(r.n) ? 'ok' : ''}"><input type="checkbox" data-shop="${esc(r.n)}"${done.has(r.n) ? ' checked' : ''}><span>${esc(r.name)}${r.extra ? `<small>${r.extra}</small>` : ''}</span><b style="white-space:nowrap">${r.q}</b></label>`).join('') : ''; }).join('');
  $$('[data-shop]').forEach(b => b.onchange = () => {
    const all = JSON.parse(localStorage.getItem('saltolab_shop') || '{}'), set = new Set(all[shopKey(mon)] || []);
    b.checked ? set.add(b.dataset.shop) : set.delete(b.dataset.shop); all[shopKey(mon)] = [...set];
    localStorage.setItem('saltolab_shop', JSON.stringify(all)); renderShop(mon);
  });
  $('#npUncheck').onclick = () => { const all = JSON.parse(localStorage.getItem('saltolab_shop') || '{}'); delete all[shopKey(mon)]; localStorage.setItem('saltolab_shop', JSON.stringify(all)); renderShop(mon); };
  $('#npShare').onclick = async () => {
    const d0 = new Date(mon + 'T12:00'), d6 = new Date(addDays(mon, 6) + 'T12:00'), opt = { day: 'numeric', month: 'short' };
    const txt = `Lista de la compra · ${athlete().name} · ${d0.toLocaleDateString(LOC, opt)} – ${d6.toLocaleDateString(LOC, opt)}\n`
      + SHOP_CATS.map(([c]) => { const R = rows.filter(r => r.cat === c && !done.has(r.n)); return R.length ? `\n${c}\n` + R.map(r => `- ${r.name}: ${r.q}${r.extra ? ` (${r.extra})` : ''}`).join('\n') : ''; }).join('');
    try { if (navigator.share) await navigator.share({ title: 'Lista de la compra', text: txt }); else { await navigator.clipboard.writeText(txt); alert('Lista copiada: pégala en WhatsApp o en tus notas.'); } }
    catch (e) { if (e.name !== 'AbortError') alert('No se pudo compartir la lista.'); }
  };
}
const nTargetOk = () => { const T = nTarget(athlete()); if (!isFinite(T.kcal)) alert('Faltan el peso o la estatura del atleta.'); return isFinite(T.kcal) && T; };
$('#npGen').onclick = async () => {
  const T = nTargetOk(); if (!T) return;
  if (mpGet(nDay()) && !await pregunta('¿Reemplazar el plan guardado de este día?')) return;
  mpSave(nDay(), genDay(T)); persist(); renderPlanN();
};
$('#npGen7').onclick = async () => {
  const T = nTargetOk(); if (!T) return;
  const days = [...Array(7)].map((_, i) => addDays(nDay(), i)), had = days.filter(d => mpGet(d)).length;
  if (!await pregunta(`¿Generar planes del ${new Date(days[0] + 'T12:00').toLocaleDateString()} al ${new Date(days[6] + 'T12:00').toLocaleDateString()}?` + (had ? `\n${had} día(s) ya tienen plan y se reemplazarán.` : ''))) return;
  days.forEach(d => mpSave(d, genDay(T))); persist(); renderPlanN();
};
$('#npDel').onclick = async () => {
  const R = mpGet(nDay()); if (!R || !await pregunta('¿Borrar el plan de este día?')) return;
  db.mplans.splice(db.mplans.indexOf(R), 1); db.deleted.push({ id: R.id, kind: 'mplan', u: Date.now() }); persist(); renderPlanN();
};
$('#npAll').onclick = async () => { if (await pregunta('¿Añadir las cuatro comidas del plan al diario de este día?')) { nPlanAdd(MEALS); $('#npAll').textContent = 'Añadido ✓'; } };

// ---------- escáner de códigos de barras ----------
// BarcodeDetector nativo (Chrome Android); si no existe (iPhone, Firefox) se carga el mismo API hecho con ZXing.
let scanStream = null;
async function scanStart(fmts = ['ean_13', 'ean_8', 'upc_a', 'upc_e'], onHit = nBarcode, msg = 'Apunta al código de barras del envase') {
  if (!navigator.mediaDevices?.getUserMedia) return alert('Este navegador no deja usar la cámara. Escribe el número del código.');
  $('#scanBox').classList.remove('hide'); $('#scanMsg').textContent = 'Preparando la cámara…';
  try {
    const native = 'BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes(fmts[0]);
    const BD = native ? BarcodeDetector : (await import('https://cdn.jsdelivr.net/npm/barcode-detector@3.2.5/dist/es/ponyfill.js')).BarcodeDetector;
    const det = new BD({ formats: fmts });
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
    if ($('#scanBox').classList.contains('hide')) return scanStop();   // se cerró mientras pedía la cámara
    const v = $('#scanV'); v.srcObject = scanStream; await v.play();
    $('#scanMsg').textContent = msg;
    while (scanStream) {
      const [c] = await det.detect(v).catch(() => []);
      if (c?.rawValue) { navigator.vibrate?.(80); scanStop(); return onHit(c.rawValue); }
      await new Promise(r => setTimeout(r, 150));
    }
  } catch (e) {
    scanStop();
    alert(e.name === 'NotAllowedError' ? 'No hay permiso para usar la cámara. Actívalo en los ajustes del navegador o escribe el número del código.' : 'No se pudo abrir el escáner. Escribe el número del código.');
  }
}
function scanStop() { scanStream?.getTracks().forEach(t => t.stop()); scanStream = null; $('#scanV').srcObject = null; $('#scanBox').classList.add('hide'); }
async function nBarcode(raw) {
  const code = String(raw).replace(/\D/g, '');
  if (code.length < 8) return alert('El código debe tener al menos 8 números.');
  if (!navigator.onLine) return alert('Sin conexión: buscar un código necesita internet.');
  nOff = []; $('#nQ').value = ''; $('#nCode').value = code;
  $('#nRes').innerHTML = '<p class="mut">Buscando el producto…</p>';
  try {
    const j = await (await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_quantity,allergens_tags`)).json();
    const P = j.product, n = P?.nutriments ?? {}, kcal = +n['energy-kcal_100g'];
    if (!P || !isFinite(kcal)) return $('#nRes').innerHTML = `<p class="mut">El código ${code} no está en Open Food Facts o no tiene datos nutricionales. Añádelo en «Alimento propio» con los datos de la etiqueta.</p>`;
    nOff = [[`${P.product_name || 'Producto ' + code}${P.brands ? ' (' + P.brands.split(',')[0] + ')' : ''}`.slice(0, 60), kcal, +n.proteins_100g || 0, +n.fat_100g || 0, +n.carbohydrates_100g || 0, +P.serving_quantity || 0, P.allergens_tags || []]];
    nSearch();
  } catch { $('#nRes').innerHTML = '<p class="mut">No se pudo conectar con Open Food Facts. Inténtalo más tarde.</p>'; }
}
$('#scanBtn').onclick = () => scanStart();
$('#scanClose').onclick = scanStop;
document.addEventListener('visibilitychange', () => { if (document.hidden && scanStream) scanStop(); });
$('#nCodeGo').onclick = () => nBarcode($('#nCode').value);
$('#nCode').addEventListener('keydown', e => { if (e.key === 'Enter') nBarcode($('#nCode').value); });

let nT; $('#nQ').addEventListener('input', () => { nOff = []; clearTimeout(nT); nT = setTimeout(nSearch, 200); });
$('#nG').addEventListener('input', nSearch);
$('#nDay').addEventListener('change', renderNutri);
['#nAct', '#nGoal'].forEach(id => $(id).addEventListener('change', () => { Object.assign(athlete(), { act: +$('#nAct').value, obj: +$('#nGoal').value, u: Date.now() }); persist(); renderNutri(); }));
$$('[data-nw]').forEach(b => b.onclick = () => {
  const a = athlete(), day = nDay(), id = 'w' + day.replaceAll('-', '') + a.id.slice(0, 50), rec = db.waters.find(x => x.id === id);
  const ml = Math.max(0, (rec?.ml ?? 0) + +b.dataset.nw);
  if (rec) Object.assign(rec, { ml, u: Date.now() }); else db.waters.push({ id, u: Date.now(), athlete: a.id, date: new Date(day + 'T12:00').toISOString(), ml });
  persist(); renderNutri();
});
$('#nCAdd').onclick = () => {
  const name = $('#nCName').value.trim(), k = parseFloat($('#nCK').value);
  if (!name || !(k >= 0)) return alert('Escribe al menos el nombre y las calorías.');
  const v = id => Math.max(0, parseFloat($(id).value) || 0);
  db.foods.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date(nDay() + 'T12:00').toISOString(), meal: $('#nMeal').value, name: name.slice(0, 60),
    kcal: Math.round(k), p: v('#nCP'), f: v('#nCF'), c: v('#nCC') });
  ['#nCName', '#nCK', '#nCP', '#nCC', '#nCF'].forEach(id => $(id).value = '');
  persist(); renderNutri();
};
$('#nTxtGo').onclick = () => { nQuick = nParse($('#nTxt').value); if (!nQuick.length) return $('#nTxt').focus(); renderQuick(); };
$('#nMeal').addEventListener('change', () => nQuick.length && renderQuick());
dictBtn('#nMic', t => { $('#nTxt').value = ($('#nTxt').value + ', ' + t).replace(/^,\s*/, '').slice(0, 300); $('#nTxtGo').click(); });
$('#nEnd').onclick = nEndDay;
$('#nKgSave').onclick = () => {
  const a = athlete(), kg = parseFloat($('#nKg').value);
  if (!(kg >= 20 && kg <= 250)) return alert('Escribe un peso entre 20 y 250 kg.');
  db.bodies.push({ id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), kg, ...(a.cm ? { cm: a.cm, bmi: CALC.bmi(kg, a.cm) } : {}) });
  Object.assign(a, { kg, u: Date.now() }); $('#nKg').value = ''; persist(); renderNutri();
};
$('#nGoalKg').addEventListener('change', () => { const v = parseFloat($('#nGoalKg').value), a = athlete();
  if (v >= 20 && v <= 250) a.goalKg = v; else delete a.goalKg; a.u = Date.now(); persist(); renderNutri(); });
$('#nPhAdd').onclick = () => $('#nPhFile').click();
$('#nPhFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {   // se reduce a 720 px de lado mayor en JPEG para que quepan muchas en el teléfono
    const bm = await createImageBitmap(f), k = Math.min(1, 720 / Math.max(bm.width, bm.height)), c = Object.assign(document.createElement('canvas'), { width: Math.round(bm.width * k), height: Math.round(bm.height * k) });
    c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    const L = (await IDB.get(nPhKey()).catch(() => null)) ?? [];
    L.push({ d: dayKey(Date.now()), src: c.toDataURL('image/jpeg', 0.75) }); L.sort((x, y) => x.d < y.d ? -1 : 1);
    await IDB.put(nPhKey(), L); renderPhotos();
  } catch { alert('No se pudo guardar la foto en este teléfono.'); }
};
$('#nPhList').closest('details').addEventListener('toggle', e => e.target.open && renderPhotos());
$('#nCopy').onclick = () => {
  const a = athlete(), day = nDay(), d = new Date(day + 'T12:00'); d.setDate(d.getDate() - 1);
  const prev = nFoods(a.id, dayKey(d));
  if (!prev.length) return alert('El día anterior no tiene comidas registradas.');
  prev.forEach(x => db.foods.push({ ...x, id: uid(), u: Date.now(), date: new Date(day + 'T12:00').toISOString() }));
  persist(); renderNutri();
};

// ---------- temporizador de intervalos ----------
const TM = { plan: [], i: 0, left: 0, end: 0, running: false, tick: 0, lock: null, ac: null };
function beep(freq = 880, ms = 150) {
  try {
    TM.ac ??= new AudioContext(); const o = TM.ac.createOscillator(), g = TM.ac.createGain();
    o.frequency.value = freq; g.gain.value = 0.25; o.connect(g).connect(TM.ac.destination);
    o.start(); o.stop(TM.ac.currentTime + ms / 1000);
  } catch {}
}
function tmPlan() {   // lista de fases: preparación 10 s y luego trabajo/descanso por ronda
  const w = Math.max(1, Math.round(+$('#tmWork').value || 0)), r = Math.max(0, Math.round(+$('#tmRest').value || 0)), n = Math.max(1, Math.round(+$('#tmRounds').value || 0));
  const plan = [{ ph: 'prep', s: 10, n: 0 }];
  for (let k = 1; k <= n; k++) { plan.push({ ph: 'work', s: w, n: k }); if (r && k < n) plan.push({ ph: 'rest', s: r, n: k }); }
  return { plan, total: n * w + (n - 1) * r, n };
}
const TM_NAME = { prep: 'Prepárate', work: 'Trabajo', rest: 'Descanso', idle: 'Listo', done: '¡Terminado!' };
function tmShow(ph, left, dur, info) {
  $('#tmBox').dataset.ph = ph; $('#tmPhase').textContent = TM_NAME[ph];
  $('#tmTime').textContent = fmtTime(Math.ceil(left)); $('#tmInfo').textContent = info;
  $('#tmBar i').style.width = dur ? (1 - left / dur) * 100 + '%' : '0';
}
function tmIdle() { const { total, n } = tmPlan(); tmShow('idle', total, 0, `${n} rondas · total ${fmtTime(total)}`); }
function tmStep() {
  const cur = TM.plan[TM.i], left = (TM.end - Date.now()) / 1000;
  if (left <= 0) {
    TM.i++;
    if (TM.i >= TM.plan.length) { tmStop(); tmShow('done', 0, 0, 'Buen trabajo'); beep(1320, 600); navigator.vibrate?.([300, 100, 300]); return; }
    const nx = TM.plan[TM.i]; TM.end = Date.now() + nx.s * 1000; TM.last = null;
    beep(nx.ph === 'work' ? 1320 : 660, 400); navigator.vibrate?.(nx.ph === 'work' ? 400 : 200);
    return tmStep();
  }
  const sec = Math.ceil(left); if (sec <= 3 && sec !== TM.last) { TM.last = sec; beep(880, 120); }
  const rounds = TM.plan.filter(p => p.ph === 'work').length;
  tmShow(cur.ph, left, cur.s, cur.ph === 'prep' ? `Empieza en ${sec} s` : `Ronda ${cur.n} de ${rounds}`);
}
async function tmRun() {
  TM.running = true; $('#tmStart').innerHTML = '<svg class="ic t" aria-hidden="true"><use href="#i-pausa"/></svg>Pausar';
  TM.end = Date.now() + TM.left * 1000; TM.tick = setInterval(tmStep, 100); tmStep();
  try { TM.lock = await navigator.wakeLock?.request('screen'); } catch {}
}
function tmStop() {
  clearInterval(TM.tick); TM.running = false; $('#tmStart').textContent = '▶ Iniciar';
  TM.lock?.release?.(); TM.lock = null;
}
$('#tmStart').onclick = () => {
  beep(0, 1);   // desbloquea el audio en iPhone (necesita un toque del usuario)
  if (TM.running) { TM.left = (TM.end - Date.now()) / 1000; tmStop(); $('#tmStart').textContent = '▶ Seguir'; return; }
  if (!TM.plan.length || TM.i >= TM.plan.length) { TM.plan = tmPlan().plan; TM.i = 0; TM.left = TM.plan[0].s; }
  tmRun();
};
$('#tmReset').onclick = () => { tmStop(); TM.plan = []; TM.i = 0; tmIdle(); };
$$('[data-tm]').forEach(b => b.onclick = () => {
  const [w, r, n] = b.dataset.tm.split(','); $('#tmWork').value = w; $('#tmRest').value = r; $('#tmRounds').value = n; $('#tmReset').click();
});
['#tmWork', '#tmRest', '#tmRounds'].forEach(id => $(id).addEventListener('input', () => { if (!TM.running) { TM.plan = []; tmIdle(); } }));
document.addEventListener('visibilitychange', async () => {   // el bloqueo de pantalla se pierde al cambiar de app
  if (TM.running && document.visibilityState === 'visible') try { TM.lock = await navigator.wakeLock?.request('screen'); } catch {}
});
tmIdle();

// ---------- carga de entrenamiento (sRPE, Foster) ----------
const dayKey = d => new Date(d).toLocaleDateString('sv');   // AAAA-MM-DD en hora local
// cargas diarias de los últimos n días (índice 0 = hoy), contando días sin entrenar como 0
function dailyLoads(list, n, now = Date.now()) {
  const byDay = {}; list.forEach(x => byDay[dayKey(x.date)] = (byDay[dayKey(x.date)] ?? 0) + x.load);
  return Array.from({ length: n }, (_, k) => byDay[dayKey(now - k * 864e5)] ?? 0);
}
CALC.acwr = days28 => { const acute = days28.slice(0, 7).reduce((a, b) => a + b, 0), chronic = days28.reduce((a, b) => a + b, 0) / 4;
  return { acute, chronic, ratio: acute / chronic }; };
CALC.monotony = days7 => { const m = days7.reduce((a, b) => a + b, 0) / 7, sd = Math.sqrt(days7.reduce((a, b) => a + (b - m) ** 2, 0) / 7);
  return sd ? m / sd : NaN; };
function calcLoad() {
  const list = db.sessions.filter(x => x.athlete === athlete().id);
  const d28 = dailyLoads(list, 28), { acute, chronic, ratio } = CALC.acwr(d28), mono = CALC.monotony(d28.slice(0, 7));
  const oldest = list.length ? Math.min(...list.map(x => Date.parse(x.date))) : Date.now(), weeks = (Date.now() - oldest) / 864e5 / 7;
  $('#oAcute').textContent = list.length ? fx(acute, 0, 'UA') : '—';
  $('#oChronic').textContent = list.length ? fx(chronic, 0, 'UA') : '—';
  $('#oAcwr').textContent = fx(ratio, 2); $('#oMono').textContent = fx(mono, 1);
  $('#oAcwrTxt').innerHTML = !list.length ? '' : weeks < 3 ? 'Registra al menos 3–4 semanas para que la relación aguda:crónica sea fiable.'
    : ratio < 0.8 ? '<svg class="ic t" aria-hidden="true"><use href="#i-baja"/></svg>Carga baja respecto a lo habitual: el atleta puede perder forma.'
    : ratio <= 1.3 ? '✓ Zona óptima: la carga sube de forma segura.'
    : ratio <= 1.5 ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Precaución: la carga subió rápido esta semana.' : '<svg class="ic t ar" aria-hidden="true"><use href="#i-prohibido"/></svg>Riesgo alto: la carga de esta semana es muy superior a la habitual.';
  // totales de las últimas 6 semanas (de lunes a domingo)
  const monday = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
  const rows = Array.from({ length: 6 }, (_, k) => { const from = monday(Date.now() - k * 7 * 864e5), to = +from + 7 * 864e5;
    const xs = list.filter(x => Date.parse(x.date) >= +from && Date.parse(x.date) < to);
    return `<tr><td>${k ? from.toLocaleDateString() : 'Esta semana'}</td><td>${xs.length}</td><td><b>${Math.round(xs.reduce((a, x) => a + x.load, 0))}</b></td></tr>`; });
  $('#oWeeks').innerHTML = list.length ? rows.join('') : '<tr><td colspan="3" class="mut">Sin sesiones guardadas</td></tr>';
  const s3 = d28.slice(0, 21).reduce((a, b) => a + b, 0), rp = parseFloat($('#sugRpe').value) || 6, lr = CALC.loadRange(s3);
  $('#oSug').textContent = !list.length ? '' : weeks < 3 || !s3 ? 'Hace falta registrar al menos 3 semanas de sesiones.'
    : `Entre ${fx(lr.lo, 0)} y ${fx(lr.hi, 0)} UA en total ≈ de ${fx(lr.lo / rp, 0)} a ${fx(lr.hi / rp, 0)} minutos a RPE ${fx(rp, 1)}.`;
}
$('#sDate').value = dayKey(Date.now());
$('#saveSess').onclick = () => {
  const min = Math.round(nv('#sMin')), rpe = +$('#sRpe').value, day = $('#sDate').value;
  if (!(min > 0) || !day) return $('#sessMsg').textContent = 'Escribe la fecha y la duración en minutos.';
  db.sessions.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date(day + 'T12:00').toISOString(), min, rpe, load: min * rpe, type: $('#sType').value });
  persist(); renderHist(); $('#sMin').value = ''; sonido('sesion');
  $('#sessMsg').textContent = `Sesión guardada ✓ · carga ${min * rpe} UA`;
};

// ---------- bienestar diario (cuestionario tipo Hooper/McLean, 5 = mejor) ----------
const W_KEYS = ['sleep', 'fatigue', 'soreness', 'stress', 'mood'], W_IDS = ['#wSleep', '#wFatigue', '#wSoreness', '#wStress', '#wMood'];
function calcWellness() {
  const list = db.wellness.filter(x => x.athlete === athlete().id), today = dayKey(Date.now());
  const last = (day) => list.filter(x => dayKey(x.date) === day).sort((x, y) => x.date < y.date ? 1 : -1)[0];
  const t = last(today), prev = [];
  for (let k = 1; k <= 7; k++) { const x = last(dayKey(Date.now() - k * 864e5)); if (x) prev.push(x.score); }
  const avg = prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length : NaN;
  $('#oWToday').textContent = t ? `${t.score} / 25` : '—'; $('#oWAvg').textContent = isFinite(avg) ? fx(avg, 1) + ' / 25' : '—';
  $('#oWTxt').innerHTML = !t ? '' : t.score <= 12 ? '<svg class="ic t ar" aria-hidden="true"><use href="#i-prohibido"/></svg>Bienestar muy bajo: considera descanso o una sesión suave.'
    : isFinite(avg) && t.score < avg * 0.9 ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Más bajo de lo habitual: reduce la intensidad o el volumen hoy.'
    : '✓ Listo para entrenar con normalidad.';
}
$('#saveWell').onclick = () => {
  const vals = W_IDS.map(id => +$(id).value), w = { id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), score: vals.reduce((a, b) => a + b, 0) };
  W_KEYS.forEach((k, i) => w[k] = vals[i]);
  const hr = parseFloat(String($('#wHrs').value).replace(',', '.')); if (hr > 0 && hr <= 16) w.hrs = hr; $('#wHrs').value = '';
  // un registro por día: el nuevo reemplaza al de hoy
  db.wellness.filter(x => x.athlete === w.athlete && dayKey(x.date) === dayKey(w.date)).forEach(x => {
    db.wellness.splice(db.wellness.indexOf(x), 1); db.deleted.push({ id: x.id, kind: 'wellness', u: Date.now() }); });
  db.wellness.push(w); persist(); renderHist();
  $('#wellMsg').textContent = `Guardado ✓ · ${w.score} / 25`;
};

// ---------- RAST ----------
const parseTimes = txt => String(txt).trim().split(/[\s;]+/).map(x => parseFloat(x.replace(',', '.'))).filter(x => x > 0);
CALC.rast = (kg, ts) => {
  const P = ts.map(t => kg * 35 ** 2 / t ** 3), max = Math.max(...P), min = Math.min(...P), tot = ts.reduce((a, b) => a + b, 0);
  return { max, min, mean: P.reduce((a, b) => a + b, 0) / P.length, fi: (max - min) / tot, dec: (1 - tot / (Math.min(...ts) * ts.length)) * -100, tot };
};
function calcRast() {
  const ts = parseTimes($('#rTimes').value), kg = nv('#tKg'), ok = ts.length >= 2 && isFinite(kg);
  const r = ok ? CALC.rast(kg, ts) : {}, w = x => ok ? `${fx(x, 0)} W<small> · ${fx(x / kg, 1)} W/kg</small>` : '—';
  $('#oRpMax').innerHTML = w(r.max); $('#oRpMean').innerHTML = w(r.mean); $('#oRpMin').innerHTML = w(r.min);
  $('#oRfi').textContent = ok ? fx(r.fi, 1, 'W/s') : '—'; $('#oRdec').textContent = ok ? fx(r.dec, 1, '%') : '—';
  $('#oRtot').textContent = ok ? fx(r.tot, 2, 's') + (ts.length !== 6 ? ` (${ts.length} sprints)` : '') : '—';
}

// ---------- DOTS ----------
CALC.dots = (sex, bw, total) => {
  const [a, b, c, d, e] = sex === 'F' ? [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706]
    : [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093];
  const x = Math.min(Math.max(bw, 40), sex === 'F' ? 150 : 210);
  return total * 500 / (a + b * x + c * x ** 2 + d * x ** 3 + e * x ** 4);
};
function calcDots() {
  const t = nv('#dTotal'), kg = nv('#tKg');
  $('#oDots').textContent = fx(CALC.dots($('#tSex').value, kg, t), 1); $('#oDotsRel').textContent = fx(t / kg, 2, '× peso');
}

// ---------- tiempo de reacción ----------
const RT = { st: 'idle', t0: 0, timer: 0, times: [] };
function rtShow(txt) {
  const ts = RT.times, pad = $('#rtPad'); pad.dataset.st = RT.st; pad.textContent = txt;
  $('#oRtLast').textContent = ts.length ? ts.at(-1) + ' ms' : '—';
  $('#oRtBest').textContent = ts.length ? Math.min(...ts) + ' ms' : '—';
  $('#oRtAvg').textContent = ts.length ? Math.round(ts.reduce((a, b) => a + b, 0) / ts.length) + ' ms' : '—';
  $('#oRtN').textContent = `${ts.length} de 5`;
}
$('#rtPad').addEventListener('pointerdown', e => {
  e.preventDefault();
  if (RT.st === 'wait') { clearTimeout(RT.timer); RT.st = 'idle'; return rtShow('Muy pronto · toca para repetir'); }
  if (RT.st === 'go') {
    RT.times.push(Math.round(performance.now() - RT.t0)); RT.st = 'idle';
    return rtShow(RT.times.length >= 5 ? `¡Listo! Promedio ${Math.round(RT.times.reduce((a, b) => a + b, 0) / 5)} ms · toca para otra serie`
      : `${RT.times.at(-1)} ms · toca para el siguiente`);
  }
  if (RT.times.length >= 5) RT.times = [];
  RT.st = 'wait'; rtShow('Espera el verde…');
  RT.timer = setTimeout(() => { RT.st = 'go'; rtShow('¡TOCA!'); requestAnimationFrame(() => RT.t0 = performance.now()); }, 1500 + Math.random() * 2500);
});

// ---------- pitidos para Course Navette y Yo-Yo IR1 ----------
// Cada evento termina con un pitido: { s: duración, run, stage/level, k/n (ida dentro de la etapa), dist acumulada al acabarlo }
function beepPlan(test) {
  const ev = []; let dist = 0;
  if (test === 'nav') {
    for (let st = 1; st <= 21; st++) {
      const v = 8 + 0.5 * st, n = Math.round(v / 3.6 * 60 / 20);   // ~1 min por etapa
      for (let k = 1; k <= n; k++) ev.push({ s: 20 / (v / 3.6), run: true, stage: st, k, n, v, dist: dist += 20 });
    }
  } else if (test === 'ift') {   // 30 s de ida y vuelta en 40 m (pitido cada 20 m) + 15 s caminando
    for (let st = 1; st <= 35; st++) {
      const v = 8 + 0.5 * (st - 1), leg = 20 / (v / 3.6); let t = 0, k = 0;
      while (t + leg <= 30 + 1e-9) { t += leg; ev.push({ s: leg, run: true, stage: st, k: ++k, n: 0, v, dist: dist += 20 }); }
      if (30 - t > 1e-9) ev.push({ s: 30 - t, run: true, stage: st, k: ++k, n: 0, v, dist: dist += (30 - t) * v / 3.6 });
      ev.push({ s: 15, run: false, stage: st, k, n: 0, v, dist });
    }
  } else {
    const L = [[5, 10, 1], [9, 12, 1], [11, 13, 2], [12, 13.5, 3], [13, 14, 4], [14, 14.5, 8], [15, 15, 8], [16, 15.5, 8], [17, 16, 8],
      [18, 16.5, 8], [19, 17, 8], [20, 17.5, 8], [21, 18, 8], [22, 18.5, 8], [23, 19, 8]];
    L.forEach(([lv, v, nb]) => { for (let b = 1; b <= nb; b++) {
      ev.push({ s: 20 / (v / 3.6), run: true, stage: lv, k: b, n: nb, v, leg: 1, dist });
      ev.push({ s: 20 / (v / 3.6), run: true, stage: lv, k: b, n: nb, v, leg: 2, dist: dist += 40 });
      ev.push({ s: 10, run: false, stage: lv, k: b, n: nb, v, dist });
    } });
  }
  return ev;
}
CALC.yoyoVo2 = d => d * 0.0084 + 36.4;
const BP = { ev: [], i: 0, end: 0, tick: 0, on: false, lock: null };
function bpResult() {   // lo completado hasta el último pitido
  const done = BP.ev[BP.i - 1], test = $('#bpTest').value;
  if (!done || done.stage === 0) return 'Sin datos: el atleta no completó ninguna ida.';
  if (test === 'nav') {
    const stage = done.k >= done.n / 2 ? done.stage : done.stage - 0.5;
    $('#tNav').value = Math.max(1, stage); calcTools();
    return `Etapa ${done.stage} · ida ${done.k} de ${done.n} · ${done.dist} m → etapa ${String(Math.max(1, stage)).replace('.', ',')} (copiada a la calculadora de Course Navette: VO₂máx ${$('#oNavVo2').textContent})`;
  }
  if (test === 'ift') {   // VIFT = última etapa completa (si paró durante la carrera, la anterior)
    const st = done.run ? done.stage - 1 : done.stage;
    if (st < 1) return 'No completó ninguna etapa.';
    $('#tIft').value = 8 + 0.5 * (st - 1); calcTools();
    return `Última etapa completa: ${st} → VIFT ${fx(8 + 0.5 * (st - 1), 1, 'km/h')} (copiada a la calculadora 30-15 IFT: VO₂máx ${$('#oIftVo2').textContent})`;
  }
  return `Nivel ${done.stage}.${done.k} · ${done.dist} m → VO₂máx estimado ${fx(CALC.yoyoVo2(done.dist), 1, 'ml/kg/min')}`;
}
function bpStep() {
  const left = (BP.end - Date.now()) / 1000;
  if (left <= 0) {
    const prev = BP.ev[BP.i]; BP.i++;
    const nx = BP.ev[BP.i];
    if (!nx) { bpStop(); $('#bpRes').textContent = '¡Completó el test! ' + bpResult(); return; }
    if (nx.stage !== prev.stage) { beep(1320, 120); setTimeout(() => beep(1320, 120), 200); setTimeout(() => beep(1320, 120), 400); navigator.vibrate?.([200, 100, 200]); }
    else if (!nx.run && $('#bpTest').value === 'ift') { beep(660, 150); setTimeout(() => beep(660, 150), 250); }
    else beep(nx.run ? 990 : 660, 200);
    BP.end += nx.s * 1000; return bpStep();
  }
  const e = BP.ev[BP.i], yo = $('#bpTest').value === 'yoyo';
  if ($('#bpTest').value === 'ift') {
    $('#bpPhase').textContent = e.run ? `Etapa ${e.stage} · corre (tramo ${e.k} de 20 m)` : 'Camina 15 s hasta la línea más cercana';
    $('#bpBig').textContent = left.toFixed(1) + ' s'; $('#bpInfo').textContent = fx(e.v, 1, 'km/h'); return;
  }
  $('#bpPhase').textContent = e.run ? (yo ? `Nivel ${e.stage}.${e.k} · ${e.leg === 1 ? 'ida' : 'vuelta'}` : `Etapa ${e.stage} · ida ${e.k} de ${e.n}`) : 'Recuperación (camina 5 m y vuelve)';
  $('#bpBig').textContent = left.toFixed(1) + ' s';
  $('#bpInfo').textContent = `${fx(e.v, 1, 'km/h')} · ${e.run ? (e.leg === 1 ? e.dist : e.dist - 20) : e.dist} m completados`;
}
async function bpStartFn() {
  beep(0, 1);
  BP.ev = beepPlan($('#bpTest').value); BP.i = 0; BP.on = true; $('#bpRes').textContent = '';
  // cuenta regresiva de 5 s como primer evento
  BP.ev.unshift({ s: 5, run: false, stage: 0, k: 0, n: 0, v: 0, dist: 0 }); BP.end = Date.now() + 5000;
  $('#bpStart').disabled = true; BP.tick = setInterval(() => {
    if (BP.i === 0) { const l = (BP.end - Date.now()) / 1000; $('#bpPhase').textContent = 'Prepárate en la línea'; $('#bpBig').textContent = Math.ceil(l) + ''; $('#bpInfo').textContent = 'Sale con el pitido'; if (l <= 0) bpStep(); return; }
    bpStep();
  }, 50);
  try { BP.lock = await navigator.wakeLock?.request('screen'); } catch {}
}
function bpStop() { clearInterval(BP.tick); BP.on = false; $('#bpStart').disabled = false; BP.lock?.release?.(); BP.lock = null; $('#bpBig').textContent = '—'; $('#bpPhase').textContent = 'Detenido'; }
$('#bpStart').onclick = bpStartFn;
$('#bpStop').onclick = () => { if (!BP.on) return; bpStop(); $('#bpRes').textContent = bpResult(); };

// ---------- metrónomo (programado con el reloj de audio para que no se desfase) ----------
const MT = { on: false, next: 0, beat: 0, timer: 0 };
function mtDots() { const n = +$('#mtBar').value; $('#mtDots').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i === 0 && n > 1 ? 'acc' : ''}"></i>`).join(''); }
function mtTone(at, accent) {
  const ac = TM.ac, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = accent ? 1500 : 1000; g.gain.setValueAtTime(0.3, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
  o.connect(g).connect(ac.destination); o.start(at); o.stop(at + 0.06);
}
function mtTick() {
  const ac = TM.ac, bpm = Math.min(300, Math.max(20, +$('#mtBpm').value || 60)), n = +$('#mtBar').value;
  while (MT.next < ac.currentTime + 0.12) {
    const b = MT.beat % n, at = MT.next; mtTone(at, n > 1 && b === 0);
    setTimeout(() => $$('#mtDots i').forEach((d, i) => d.classList.toggle('on', i === b)), Math.max(0, (at - ac.currentTime) * 1000));
    MT.next += 60 / bpm; MT.beat++;
  }
}
$('#mtStart').onclick = async () => {
  if (MT.on) { clearInterval(MT.timer); MT.on = false; $('#mtStart').textContent = '▶ Iniciar'; $$('#mtDots i').forEach(d => d.classList.remove('on')); return; }
  TM.ac ??= new AudioContext(); await TM.ac.resume();
  MT.on = true; MT.beat = 0; MT.next = TM.ac.currentTime + 0.05; MT.timer = setInterval(mtTick, 25); mtTick();
  $('#mtStart').textContent = '■ Detener';
};
$('#mtBar').onchange = () => { mtDots(); MT.beat = 0; };
$$('[data-bpm]').forEach(b => b.onclick = () => { $('#mtBpm').value = b.dataset.bpm; });
mtDots();

// ---------- calculadora de discos ----------
const PLATES = [[25, '#e5484d'], [20, '#3e8ef7'], [15, '#f5c542'], [10, '#73e2a7'], [5, '#e8eaf0'], [2.5, '#8a91a3'], [1.25, '#8a91a3']];
CALC.plates = (target, bar) => {   // reparto por lado, de mayor a menor
  let side = (target - bar) / 2; const out = [];
  for (const [p] of PLATES) while (side >= p - 1e-9) { out.push(p); side -= p; }
  return { out, rest: side * 2 };
};
function calcPlates() {
  const target = nv('#pTarget'), bar = +$('#pBar').value;
  if (!isFinite(target)) { $('#oPlTxt').textContent = '—'; $('#oPlates').innerHTML = ''; return; }
  if (target < bar) { $('#oPlTxt').textContent = 'El peso es menor que la barra.'; $('#oPlates').innerHTML = ''; return; }
  const { out, rest } = CALC.plates(target, bar), color = p => PLATES.find(x => x[0] === p)[1];
  $('#oPlTxt').textContent = out.length ? 'Por lado: ' + out.map(p => String(p).replace('.', ',')).join(' + ') + ' kg' : 'Solo la barra';
  $('#oPlates').innerHTML = out.map(p => `<span class="plate" style="background:${color(p)}">${String(p).replace('.', ',')}</span>`).join('');
  $('#oPlNote').textContent = rest > 1e-9 ? `No se puede exacto: con estos discos quedan ${fx(target - rest, 2)} kg (faltan ${fx(rest, 2)} kg).`
    : 'Discos de 25, 20, 15, 10, 5, 2,5 y 1,25 kg. Cada lado lleva lo mismo.';
}

// ---------- índices de salto ----------
function calcJumpIdx() {
  const J = db.jumps.filter(j => j.athlete === athlete().id && !(j.load > 0));
  const best = t => Math.max(...J.filter(j => j.type === t).map(j => j.h));
  const cmj = best('CMJ'), sj = best('SJ'), ei = (cmj - sj) / sj * 100;
  $('#oCmj').textContent = fx(cmj, 1, 'cm'); $('#oSj').textContent = fx(sj, 1, 'cm');
  $('#oElast').textContent = fx(ei, 1, '%');
  $('#oElastC').textContent = !isFinite(ei) ? 'faltan CMJ y SJ' : ei < 10 ? 'Bajo' : ei <= 20 ? 'Normal' : 'Alto';
  const l = nv('#aLeft'), r = nv('#aRight'), asym = Math.abs(l - r) / Math.max(l, r) * 100;
  $('#oAsym').textContent = isFinite(asym) ? fx(asym, 1, '%') + (asym < 10 ? ' · aceptable' : asym <= 15 ? ' · moderada' : ' · alta') : '—';
  $('#oWeak').textContent = !isFinite(asym) ? '—' : l === r ? 'Iguales' : l < r ? 'Izquierda' : 'Derecha';
}

$('#saveBody').onclick = () => {
  const kg = nv('#tKg'), cm = nv('#tCm'), waist = nv('#tWaist'), neck = nv('#tNeck'), hip = nv('#tHip'), sex = $('#tSex').value;
  if (!kg || !cm) return $('#bodyMsg').textContent = 'Escribe al menos el peso y la estatura.';
  const fat = CALC.navyFat(sex, cm, waist, neck, hip), okFat = fat > 2 && fat < 60;
  const b = { id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), kg, cm, bmi: CALC.bmi(kg, cm) };
  if (waist) b.waist = waist; if (neck) b.neck = neck; if (hip && sex === 'F') b.hip = hip;
  if (okFat) Object.assign(b, { fat, ffm: kg * (1 - fat / 100) });
  db.bodies.push(b); persist(); renderHist();
  $('#bodyMsg').textContent = 'Medición guardada ✓' + (okFat ? '' : ' (sin % grasa: faltan cintura y cuello' + (sex === 'F' ? ' y cadera' : '') + ')');
};

const HOME = [   // y: altura de la etiqueta (en % de la imagen)
  { k: 'cm', n: 'Estatura', s: 'L', y: 8, go: 'body' },
  { k: 'kg', n: 'Peso', s: 'R', y: 21, go: 'body' },
  { k: 'fat', n: 'Grasa corporal', s: 'L', y: 37, go: 'body' },
  { k: 'cmj', n: 'Salto CMJ', s: 'R', y: 58, go: 'jump' },
  { k: 'spr', n: 'Sprint', s: 'L', y: 80, go: 'sprint' }];
// avatar según el sexo del atleta; sin sexo indicado, la figura neutra. Puntos del cuerpo: [x, y] en % de la imagen
const AVATAR = {
  M: ['cuerpo-m.webp', { cm: [50, 2.6], kg: [57.5, 24.5], fat: [45.8, 38.5], cmj: [61.7, 63.5], spr: [35.8, 85.4] }],
  F: ['cuerpo-f.webp', { cm: [49, 5.7], kg: [57.5, 26], fat: [47.5, 40], cmj: [60, 62.5], spr: [36.7, 84.4] }],
  N: ['cuerpo.webp', { cm: [50, 2.2], kg: [57, 23], fat: [45, 39], cmj: [60, 64], spr: [37, 86] }] };
// figura 3D que gira con el dedo. Modelos de Quaternius (CC0) horneados en pose relajada: ver cuerpo-m.bin / cuerpo-f.bin
// formato: [nV, nI] uint32, mín xyz y tamaño xyz float32, posiciones uint16 x3, normal + parte (1 = pelo) int8 x4, índices uint16
const H3 = { th: .35, v: 0, idle: 0, raf: 0, bufs: {} };
// puntos del cuerpo en metros (x hacia la derecha de quien mira, z hacia delante); y como fracción de la estatura
const H3PTS = { cm: [0, 1, 0, 0, 0, 0], kg: [.085, .735, .105, .009, .006, .0045], fat: [-.05, .565, .1, .023, 0, .0045], cmj: [.11, .41, .065, .003, .0045, .0045], spr: [-.11, .2, .035, .003, .0045, .0045] };
// el modelo de base es atlético: se toma como somatotipo 1,5 – 5,5 – 2,5 y se deforma según la diferencia (ilustrativo, no es un escaneo)
const H3REF = [1.5, 5.5, 2.5], H3LIM = [[-1.5, 6], [-4, 3], [-2.5, 5]];
H3.D = [0, 0, 0]; H3.Dt = [0, 0, 0];
function h3Init() {
  const cv = $('#h3d'), gl = cv.getContext('webgl', { antialias: true }); if (!gl) return null;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 aP; attribute vec4 aN; uniform mat4 uM; uniform float uC, uS, uH, uK; uniform vec3 uMin, uSz, uD;
    varying vec3 vN; varying float vY, vH;
    void main() { vec3 p = uMin + aP * uSz; float yf = p.y / uH, ax = abs(p.x);
      // ni cabeza, ni pelo, ni plantas de los pies; tronco, barriga y parte alta del tronco por separado
      float body = (1. - aN.w * 127.) * (1. - smoothstep(.83, .87, yf)) * smoothstep(0., .06, yf);
      float tr = (1. - smoothstep(.12, .21, ax)) * smoothstep(.4, .5, yf), up = smoothstep(.62, .74, yf);
      float belly = exp(-pow((yf - .56) / .08, 2.)) * smoothstep(-.02, .08, p.z) * tr;
      float off = uD.x * (.003 + .006 * tr + .014 * belly) + uD.y * (.0045 * (1. - tr) + .006 * tr * up) - uD.z * .0045;
      p += aN.xyz * clamp(off, -.008, .06) * body; p *= uK; vY = p.y; vH = aN.w * 127.; vN = vec3(uC * aN.x + uS * aN.z, aN.y, -uS * aN.x + uC * aN.z); gl_Position = uM * vec4(p, 1.); }`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float; varying vec3 vN; varying float vY, vH; uniform float uL;
    void main() { vec3 n = normalize(vN); float d = max(dot(n, normalize(vec3(-.45, .6, .7))), 0.), rim = pow(1. - max(n.z, 0.), 2.4);
      float scan = smoothstep(.93, 1., sin(vY * 150.)) * .13 * (1. - vH);
      vec3 c = (vec3(.03, .065, .07) + vec3(.08, .15, .16) * d) * (1. - vH * .45) + vec3(.45, .886, .655) * (rim * .9 + scan);
      // tema claro: grafito con luz suave y borde verde oscuro, para que destaque sobre fondo claro
      vec3 cl = (vec3(.13, .19, .2) + vec3(.42, .5, .5) * d) * (1. - vH * .35) + vec3(.06, .54, .33) * rim * .6;
      cl = mix(cl, vec3(.02, .48, .3), clamp(scan * 4., 0., 1.));
      gl_FragColor = vec4(mix(c, cl, uL), 1.); }`));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  // arrastrar para girar; suelta con inercia y vuelve a girar sola despacio
  let x0 = null; const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cv.onpointerdown = e => { x0 = e.clientX; H3.v = 0; H3.idle = 1e9; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (x0 === null) return; const dx = (e.clientX - x0) * .012; H3.th += dx; H3.v = Math.max(-.12, Math.min(.12, dx)); x0 = e.clientX; h3Go(); };
  cv.onpointerup = cv.onpointercancel = () => { x0 = null; H3.idle = performance.now() + 2500; h3Go(); };
  return { gl, cv, pr, U: { M: U('uM'), C: U('uC'), S: U('uS'), Min: U('uMin'), Sz: U('uSz'), H: U('uH'), D: U('uD'), K: U('uK'), L: U('uL') }, aP: gl.getAttribLocation(pr, 'aP'), aN: gl.getAttribLocation(pr, 'aN'), rm };
}
async function h3Load(sex) {
  const f = sex === 'F' ? 'cuerpo-f.bin' : 'cuerpo-m.bin';
  if (!H3.bufs[f]) H3.bufs[f] = fetch(f).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(ab => {
    const { gl } = H3.g, [nV, nI] = new Uint32Array(ab, 0, 2), hd = new Float32Array(ab, 8, 6), o1 = 32 + (nV * 3 + nV * 3 % 2) * 2, o2 = o1 + nV * 4;
    const mk = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    return { nI, min: hd.slice(0, 3), sz: hd.slice(3, 6), p: mk(gl.ARRAY_BUFFER, new Uint16Array(ab, 32, nV * 3)), n: mk(gl.ARRAY_BUFFER, new Int8Array(ab, o1, nV * 4)), i: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ab, o2, nI)) };
  });
  return H3.bufs[f];
}
function h3Frame(t) {
  H3.raf = 0; const g = H3.g, m = H3.m; if (!m || mode !== 'home' || document.hidden) return;
  if (H3.v) { H3.th += H3.v *= .93; if (Math.abs(H3.v) < 1e-4) H3.v = 0; }
  if (!g.rm && t > H3.idle) H3.th += .004;
  const { gl, cv, U } = g, w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  if (!w) return;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // cámara en perspectiva suave que encuadra la figura entera; el modelo gira sobre su eje
  const H = m.min[1] + m.sz[1], f = 1 / Math.tan(10 * Math.PI / 180), d = 2.12 / 2 * f, asp = w / h, c = Math.cos(H3.th), sn = Math.sin(H3.th), cy = 1.03;
  // la figura se escala a la estatura del atleta (de 1,00 a 2,10 m); sin estatura, la del modelo
  const Kt = H3.cm >= 100 && H3.cm <= 210 ? H3.cm / 100 / H : 1, K = H3.K = g.rm || Math.abs(Kt - (H3.K || Kt)) < .002 ? Kt : H3.K + (Kt - H3.K) * .08;
  const proj = (x, y, z) => { const X = c * x + sn * z, Z = -sn * x + c * z, D = d - Z; return [f / asp * X / D, f * (y - cy) / D, D, Z]; };
  // la matriz equivalente a proj() para la GPU (por columnas)
  const n0 = .1, f0 = 20, A = (f0 + n0) / (n0 - f0), B = 2 * f0 * n0 / (n0 - f0);
  gl.uniformMatrix4fv(U.M, false, [f / asp * c, 0, -A * sn, sn, 0, f, 0, 0, f / asp * sn, 0, A * c, -c, 0, -f * cy, B - A * d, d]); gl.uniform1f(U.C, c); gl.uniform1f(U.S, sn); gl.uniform3fv(U.Min, m.min); gl.uniform3fv(U.Sz, m.sz);
  // el cuerpo se transforma de a poco cuando cambia el somatotipo
  H3.D = H3.D.map((v, i) => g.rm || Math.abs(H3.Dt[i] - v) < .01 ? H3.Dt[i] : v + (H3.Dt[i] - v) * .08); gl.uniform3fv(U.D, H3.D); gl.uniform1f(U.H, H); gl.uniform1f(U.K, K); gl.uniform1f(U.L, document.documentElement.dataset.tema === 'claro' ? 1 : 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(g.aP); gl.vertexAttribPointer(g.aP, 3, gl.UNSIGNED_SHORT, true, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.enableVertexAttribArray(g.aN); gl.vertexAttribPointer(g.aN, 4, gl.BYTE, true, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.nI, gl.UNSIGNED_SHORT, 0);
  // las líneas y los puntos siguen al cuerpo; lo que queda de espaldas se apaga
  const L = $('#hLines').children, Dt = $$('#hTags .hDot');
  HOME.forEach((hh, i) => { const [x, yf, z0, we, wm, wc] = H3PTS[hh.k], z = z0 + Math.max(-.008, we * H3.D[0] + wm * H3.D[1] - wc * H3.D[2]), [px, py, , Z] = proj(x * K, yf * H * K, z * K), X = (px / 2 + .5) * 100, Y = (.5 - py / 2) * 100, op = Z < -.02 ? .25 : 1;
    if (L[i]) { L[i].setAttribute('x2', X); L[i].setAttribute('y2', Y); L[i].style.opacity = op * .7; }
    if (Dt[i]) { Dt[i].style.left = X + '%'; Dt[i].style.top = Y + '%'; Dt[i].style.opacity = op; } });
  if (H3.v || !g.rm) h3Go();
}
function h3Go() { if (!H3.raf) H3.raf = requestAnimationFrame(h3Frame); }
async function h3Show(sex, soma, cm) {
  H3.cm = cm;
  H3.Dt = soma ? soma.map((v, i) => Math.max(H3LIM[i][0], Math.min(H3LIM[i][1], v - H3REF[i]))) : [0, 0, 0];
  if (LOWEND) return;   // se queda la imagen fija
  try {
    if (H3.g === undefined) H3.g = h3Init(); if (!H3.g) return;
    H3.m = await h3Load(sex); $('.hFig').classList.add('d3'); h3Go();
  } catch { $('.hFig').classList.remove('d3'); }   // sin WebGL o sin el archivo: se queda la imagen
}
// perfil F-V vertical más reciente posible (CMJ o SJ con al menos 2 cargas), como en la pestaña Perfil F-V
function fvNow(a, since = '') {
  if (!a.hpo) return null;
  for (const ty of ['CMJ', 'SJ']) {
    const best = {}; db.jumps.filter(j => j.athlete === a.id && j.type === ty && dayKey(j.date) >= since).forEach(j => { const l = j.load ?? 0; if (!best[l] || j.h > best[l].h) best[l] = { load: l, h: j.h }; });
    const rows = Object.values(best).sort((x, y) => x.load - y.load); if (rows.length >= 2) return jumpProfile(rows, a.kg, a.hpo / 100);
  }
  return null;
}
// sesión sugerida hoy: el plan manda; si no hay plan, el estado de hoy y luego el déficit fuerza-velocidad (Jiménez-Reyes et al., 2017)
// bloque de 6 semanas según el déficit F-V (Jiménez-Reyes et al., 2017): 3 sesiones por semana desde el lunes, semana 4 de descarga.
// Guarda el perfil de partida en este teléfono para compararlo con el retest al terminar.
const BLK = JSON.parse(localStorage.getItem('saltolab_blk') || '{}');
function makeBlock(a, fv) {
  const ty = fv.FVimb < 10 ? ['Fuerza', 'Pliometría', 'Velocidad'] : fv.ratio < 1 ? ['Fuerza', 'Fuerza', 'Pliometría'] : ['Pliometría', 'Velocidad', 'Pliometría'];
  const m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() + ((8 - m.getDay()) % 7 || 7));   // el próximo lunes
  let n = 0;
  for (let w = 0; w < 6; w++) [0, 2, 4].forEach((d, i) => {
    const x = new Date(m); x.setDate(m.getDate() + w * 7 + d); const day = dayKey(x), id = planId(day, a.id);
    if (db.plans.some(p => p.id === id)) return;   // no pisa lo que ya está planificado
    db.plans.push({ id, u: Date.now(), athlete: a.id, date: new Date(day + 'T12:00').toISOString(), type: ty[i], min: 60, rpe: w === 3 ? 5 : 7 });
    db.deleted = db.deleted.filter(z => z.id !== id); n++;
  });
  const end = new Date(m); end.setDate(m.getDate() + 42);
  BLK[a.id] = { start: dayKey(m), end: dayKey(end), imb: fv.FVimb, F0: fv.F0, V0: fv.V0, Pmax: fv.Pmax, kind: fv.FVimb < 10 ? 'potencia' : fv.ratio < 1 ? 'fuerza' : 'velocidad' };
  localStorage.setItem('saltolab_blk', JSON.stringify(BLK)); persist(); return n;
}
function blkTxt(a) {
  const b = BLK[a.id], td = dayKey(Date.now()); if (!b) return '';
  if (td < b.start) return `<svg class="ic t" aria-hidden="true"><use href="#i-cal"/></svg>Bloque de ${b.kind}: empieza el ${new Date(b.start + 'T12:00').toLocaleDateString()}.<br>`;
  if (td < b.end) return `<svg class="ic t" aria-hidden="true"><use href="#i-cal"/></svg>Bloque de ${b.kind}: semana <b>${Math.floor((Date.parse(td) - Date.parse(b.start)) / 7 / 864e5) + 1} de 6</b>.<br>`;
  const f = fvNow(a, b.end);
  return f ? `<svg class="ic t" aria-hidden="true"><use href="#i-matraz"/></svg>Bloque de ${b.kind} terminado: desbalance F-V <b>${fx(b.imb, 0, '%')} → ${fx(f.FVimb, 0, '%')}</b> · Pmax ${fx(b.Pmax, 1)} → ${fx(f.Pmax, 1, 'W/kg')}.<br>`
    : `<svg class="ic t" aria-hidden="true"><use href="#i-matraz"/></svg>Terminó tu bloque de ${b.kind}: repite el perfil F-V (CMJ con 3–4 cargas) para ver el cambio.<br>`;
}
// ---------- sesión guiada: los pasos del plan de hoy con el reloj de la sesión; al final, el RPE (carga = min × RPE, Foster 2001) ----------
let GS = null;
const mmss = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
function gsOpen(a) {
  const p = db.plans.find(x => x.id === planId(dayKey(Date.now()), a.id)); if (!p) return;
  if (GS?.aid !== a.id) { const rt = p.rt && db.routines.find(r => r.id === p.rt);
    GS = { aid: a.id, type: p.type, t0: Date.now(), i: 0, end: 0, S: [
      ['Calentamiento', '10 min: trote suave, movilidad y 3–4 aceleraciones progresivas.', 600],
      ['CMJ de control', '3 saltos con la cámara. Si bajan más de lo normal, la app te avisa y conviene bajar la carga.', 0, 1],
      [`Parte principal: ${p.type}`, rt ? rt.rows.map(([ex, n, r, pc]) => `${esc(ex)}: ${n} × ${esc(r)}${pc ? ` al ${pc} %` : ''}`).join('<br>') : `${p.min ? `${p.min} min en total` : 'Lo planificado'}${p.rpe ? `, a RPE ${p.rpe}` : ''}.`, 0],
      ['Vuelta a la calma', '5 min de trote muy suave y estiramientos.', 300]] }; }
  gsDraw(); if (!$('#lvDlg').open) $('#lvDlg').showModal();
  clearInterval(GS.iv); GS.iv = setInterval(() => { if (!GS || !$('#lvDlg').open) return; const c = $('#gsClk'), cd = $('#gsCd'); if (c) c.textContent = mmss((Date.now() - GS.t0) / 1000);
    if (cd && GS.end) { const left = (GS.end - Date.now()) / 1000; cd.textContent = mmss(Math.max(0, left)); if (left <= 0) { GS.end = 0; navigator.vibrate?.([300, 100, 300]); say('Tiempo', true); } } }, 500);
}
function gsDraw() {
  const G = GS, [t, d, sec, cmj] = G.S[G.i] ?? [];
  $('#lvBody').innerHTML = `<p class="mut" style="margin:0">Sesión guiada · ${esc(G.type)} · <b id="gsClk">${mmss((Date.now() - G.t0) / 1000)}</b></p>` + (G.i >= G.S.length
    ? `<h2 style="margin:8px 0">¿Qué tan dura fue la sesión?</h2><label>RPE (0 = reposo, 10 = máximo) <select id="gsRpe">${[...Array(11).keys()].map(i => `<option${i === 6 ? ' selected' : ''}>${i}</option>`).join('')}</select></label>
       <div class="row"><button id="gsSave" class="mark set" style="flex:1">Guardar la sesión</button></div>`
    : `<p class="mut" style="margin:8px 0 0">Paso ${G.i + 1} de ${G.S.length}</p><h2 style="margin:2px 0 6px">${esc(t)}</h2><p>${d}</p>`
      + (sec ? `<div class="row"><button id="gsTm" style="flex:1">${G.end ? 'Quedan <b id="gsCd"></b>' : `Iniciar temporizador de ${sec / 60} min`}</button></div>` : '')
      + (cmj ? '<div class="row"><button id="gsCmj" class="mark set" style="flex:1">Medir el CMJ con la cámara</button></div>' : '')
      + `<div class="row"><button id="gsNext" style="flex:1">${G.i + 1 < G.S.length ? 'Siguiente paso' : 'Terminar'}</button></div>`);
  $('#gsTm')?.addEventListener('click', () => { GS.end = Date.now() + sec * 1000; gsDraw(); });
  $('#gsNext')?.addEventListener('click', () => { GS.i++; GS.end = 0; gsDraw(); });
  $('#gsCmj')?.addEventListener('click', () => { GS.live = true; $('#lvDlg').close(); firstCmj(); });
  $('#gsSave')?.addEventListener('click', () => {
    const min = Math.max(1, Math.round((Date.now() - GS.t0) / 6e4)), rpe = +$('#gsRpe').value;
    db.sessions.push({ id: uid(), u: Date.now(), athlete: GS.aid, date: new Date().toISOString(), min, rpe, load: min * rpe, type: GS.type });
    clearInterval(GS.iv); GS = null; persist(); $('#lvDlg').close(); refresh(); sonido('sesion'); alert(`Sesión guardada: ${min} min · RPE ${rpe} · carga ${min * rpe} UA.`);
  });
}
function todaySug(a) {
  const p = db.plans.find(x => x.id === planId(dayKey(Date.now()), a.id));
  if (p) {
    if (p.type === 'Descanso') return '<svg class="ic t" aria-hidden="true"><use href="#i-luna"/></svg><b>Hoy toca descanso</b> según el plan.';
    // ajuste automático: si el CMJ de hoy bajó más que su variación normal (estado amarillo o rojo), se propone bajar la carga
    const rd = readiness(a.id), low = rd.lv <= 1 && rd.why.some(([, t]) => t.startsWith('CMJ')), adj = localStorage.getItem('saltolab_adj') === p.id;
    // puesta a punto (Bosquet 2007): 8–14 días antes de competir, ~50 % menos volumen con la misma intensidad
    const td = dayKey(Date.now()), cp = db.events.filter(x => x.type === 'Competición' && dayKey(x.date) > td).sort((x, y) => x.date < y.date ? -1 : 1)[0];
    const dd = cp ? Math.round((Date.parse(dayKey(cp.date)) - Date.parse(td)) / 864e5) : 99, tap = localStorage.getItem('saltolab_tap') === p.id;
    const tapH = dd <= 14 ? `<br><svg class="ic t" aria-hidden="true"><use href="#i-bandera"/></svg>Faltan ${dd} ${dd === 1 ? 'día' : 'días'} para ${esc(cp.name || 'la competición')}: toca puesta a punto, menos volumen y la misma intensidad.` + (tap ? ' <svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>Aplicada hoy.' : adj ? '' : `<br><button data-tap style="margin-top:6px;padding:4px 10px">Aplicar: −50 % de tiempo, mismo RPE</button>`) : '';
    return `<svg class="ic t" aria-hidden="true"><use href="#i-pesa"/></svg><b>Hoy toca: ${esc(p.type)}</b>${p.min ? ` · ${p.min} min` : ''}${p.rpe ? ` · RPE ${p.rpe}` : ''}, según el plan.`
      + tapH + (adj ? '<br><svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>Plan de hoy ajustado a tu estado.' : low ? '<br><svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Tu CMJ de hoy bajó más de lo normal: conviene bajar la carga.<br><button data-adj style="margin-top:6px;padding:4px 10px">Ajustar: −25 % de tiempo y RPE −2</button>' : '')
      + `<br><button data-gs style="margin-top:6px;padding:4px 10px">${GS?.aid === a.id ? '▶ Seguir la sesión guiada' : '▶ Empezar la sesión guiada'}</button>`;
  }
  const r = readiness(a.id), has = r.why.length > 0;
  if (has && r.lv === 0) return '<i class="dot r" aria-hidden="true"></i><b>Hoy: recuperación.</b> Movilidad o trote suave de 20–30 min (RPE 3 o menos), sin saltos ni sprints al máximo. Tu estado de hoy está bastante por debajo de lo habitual.';
  if (has && r.lv === 1) return '<i class="dot y" aria-hidden="true"></i><b>Hoy: técnica y carga baja.</b> RPE 5 o menos, pocas repeticiones y sin buscar marcas.';
  const fv = fvNow(a), ok = has ? '<i class="dot g" aria-hidden="true"></i>Estado normal. ' : '';
  if (!fv) return has ? ok + 'Entrena según lo previsto.' : '';
  const rm = vbt1RM(a.id, 'Sentadilla'), blk = BLK[a.id] && dayKey(Date.now()) < BLK[a.id].end ? '' : '<br><button data-blk style="margin-top:6px;padding:4px 10px">Crear un bloque de 6 semanas para esto</button>';
  if (fv.FVimb < 10) return `${ok}<b>Hoy: potencia.</b> Saltos con carga ligera (20–40 % del 1RM), 4 × 5 lo más rápido posible. Tu perfil fuerza-velocidad está equilibrado.${blk}`;
  return fv.ratio < 1 ? `${ok}<b>Hoy: fuerza.</b> Sentadilla pesada (80–90 % del 1RM), 4 × 3–5 con descansos largos. Tu perfil tiene déficit de fuerza (${fx(fv.FVimb, 0, '%')}).${isFinite(rm) ? ` Peso orientativo: ~${Math.round(rm * 0.85 / 2.5) * 2.5} kg (85 % de tu 1RM estimado).` : ''}${blk}`
    : `${ok}<b>Hoy: velocidad.</b> Saltos sin carga o asistidos y lanzamientos, 4 × 5 a máxima velocidad. Tu perfil tiene déficit de velocidad (${fx(fv.FVimb, 0, '%')}).${blk}`;
}
// pestaña Equipo: la lista de atletas arriba del menú, con lo que hay que mirar de cada uno; tocar uno abre su ficha en Hoy
function renderEqLista() {
  const box = $('#eqRows'); if (!box) return; const td = dayKey(Date.now()), C = crew().sort((x, y) => x.name.localeCompare(y.name));
  const ult = a => Math.max(0, ...[db.jumps, db.sprints, db.tests, db.sessions, db.wellness].flatMap(L => L.filter(r => r.athlete === a.id).map(r => Date.parse(r.date))));
  const fila = a => { const t = ult(a), d = t ? Math.floor((Date.now() - t) / 864e5) : null, al = athAlerts(a).filter(([c]) => c === 'lv0'), bi = db.wellness.some(w => w.athlete === a.id && dayKey(w.date) === td);
    return `<button class="eqR" data-eqid="${esc(a.id)}"><span class="av sm">${avHtml(a.foto, a.name)}</span><span><b translate="no">${esc(a.name)}</b><small><span>${d == null ? 'Sin datos todavía' : d === 0 ? 'Último registro: hoy' : d === 1 ? 'Último registro: ayer' : `Último registro: hace ${d} días`}</span>${bi ? ' · <span>bienestar de hoy ✓</span>' : ''}</small></span>${al.length ? `<em>${esc(al[0][1])}</em>` : ''}<svg class="ic chev" aria-hidden="true"><use href="#i-chev"/></svg></button>`; };
  box.innerHTML = !C.length ? '<p class="mut">Todavía no hay atletas. Añádelos o invítalos para empezar.</p>'
    : C.slice(0, 8).map(fila).join('') + (C.length > 8 ? `<details><summary>Ver los ${C.length}</summary>${C.slice(8).map(fila).join('')}</details>` : '');
  box.querySelectorAll('[data-eqid]').forEach(b => b.onclick = () => { $('#athlete').value = b.dataset.eqid; refresh(); setMode('home'); scrollTo({ top: 0 }); });
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-eqa]'); if (!b) return; const k = b.dataset.eqa;
  if (k === 'atleta') $('#addAthlete').click();
  else if (k === 'invitar') { $('#teamErr').textContent = ''; showTeam(); showCoach(); renderGroups(); $('#teamDlg').showModal(); }
  else if (k === 'ent' && typeof ENT === 'object') { ENT.v = 'hoy'; ENT.msg = ''; vIr('entreno'); } });
// el día del equipo para el entrenador, arriba de la ficha del atleta (la figura 3D sigue igual debajo)
// el día de cada equipo para el entrenador, plegado: solo los nombres; al tocar uno se abre su día (la figura 3D sigue igual debajo)
const HEQ_OPEN = new Set();
function renderEquipoHoy(on, AL) {
  const box = $('#hEquipo'); box.classList.toggle('hide', !on); if (!on) return;
  const td = dayKey(Date.now()), sId = selfId(), C = db.athletes.filter(x => x.id !== sId && !(x.name === 'Atleta 1' && !db.jumps.some(j => j.athlete === x.id))), n = C.length;
  const sinCon = !db.team || !Object.keys(invAll()).length;
  if (!n) { box.innerHTML = `<div class="hEqTop"><small>Tu equipo hoy</small><b>Todavía no tienes atletas</b></div><p class="mut" style="margin:0">Añádelos con su peso y estatura, o invítalos para que lo que midan en su teléfono te llegue solo.</p>`
    + '<div class="row"><button data-heq="atleta" class="mark set">Añadir atleta</button><button data-heq="invitar">Invitar</button></div>'; }
  else {
    const ic = k => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`, nom = A => `<span translate="no">${A.slice(0, 4).map(x => esc(x.name)).join(', ')}</span>` + (A.length > 4 ? ` <span>y ${A.length - 4} más</span>` : '');
    // un grupo por equipo; los que no tienen equipo van juntos; sin equipos, uno solo con todos
    const G = db.groups.map(g => ({ id: g.id, g, A: C.filter(a => a.grp === g.id) })).filter(x => x.A.length), libres = C.filter(a => !G.some(x => x.A.includes(a)));
    if (libres.length) G.push({ id: '_', g: null, A: libres, n: G.length ? 'Sin equipo' : 'Todos tus atletas' });
    const fila = ({ id, g, A, n: nm }) => {
      const ids = new Set(A.map(x => x.id)), k = A.length, L = [];
      const bi = A.filter(x => db.wellness.some(w => w.athlete === x.id && dayKey(w.date) === td)), falta = A.filter(x => !bi.includes(x));
      L.push(`<li>${ic('corazon')}<span><span>Bienestar de hoy:</span> <b>${bi.length}/${k}</b>${falta.length && bi.length ? `<span class="mut"><span>Faltan:</span> ${nom(falta)}</span>` : !bi.length ? '<span class="mut">Nadie lo ha enviado todavía.</span>' : ''}</span></li>`);
      const al = AL.filter(r => ids.has(r.x.id));
      L.push(al.length ? `<li class="al">${ic('alerta')}<span><b>${al.length}</b> <span>${al.length === 1 ? 'necesita atención' : 'necesitan atención'}</span><span class="mut">${al.slice(0, 4).map(r => `<span translate="no">${esc(r.x.name)}</span> (${r.al.map(z => `<span>${esc(z[1].toLowerCase())}</span>`).join(', ')})`).join(' · ')}</span></span></li>`
        : `<li>${ic('ok')}<span>Nadie con alertas de bienestar, carga o lesiones.</span></li>`);
      const rg = A.map(x => [x, rtsEstado(x)]).filter(([, e]) => e);
      if (rg.length) L.push(`<li>${ic('bandera')}<span><span>Vuelven de lesión:</span> <b>${rg.length}</b><span class="mut">${rg.slice(0, 4).map(([x, e]) => `<span translate="no">${esc(x.name)}</span> (<span>${e[0]}</span>${e[1] ? ` <span>${e[1]}</span>` : ''})`).join(' · ')}</span></span></li>`);
      const vis = vidVistos(), vn = A.filter(x => db.videos.some(v => v.athlete === x.id && vidVivo(v) && !vis.has(v.id)));
      if (vn.length) L.push(`<li>${ic('video')}<span><span>Vídeos sin ver de:</span> ${nom(vn)} <button class="vdLnk" data-heq="videos">Verlos</button></span></li>`);
      const cnt = {}; db.plans.filter(p => ids.has(p.athlete) && dayKey(p.date) === td && p.type !== 'Descanso').forEach(p => cnt[p.type] = (cnt[p.type] || 0) + 1);
      const tipos = Object.entries(cnt).sort((x, y) => y[1] - x[1]);
      L.push(`<li>${ic('cal')}<span>${tipos.length ? `<span>Hoy toca:</span> ${tipos.map(([t, c]) => `<b>${esc(t)}</b> (${c})`).join(' · ')}` : '<span>Hoy no hay nada planificado.</span>'}</span></li>`);
      const comp = db.events.filter(e => e.type === 'Competición' && dayKey(e.date) >= td && (e.athlete === 'equipo' || ids.has(e.athlete))).sort((x, y) => x.date < y.date ? -1 : 1)[0];
      if (comp) { const dd = Math.round((Date.parse(dayKey(comp.date) + 'T12:00') - Date.parse(td + 'T12:00')) / 864e5);
        L.push(`<li>${ic('trofeo')}<span><span>Próxima competición:</span> ${comp.name ? `<b translate="no">${esc(comp.name)}</b>` : '<b>Competición</b>'} <span>${dd === 0 ? 'hoy' : dd === 1 ? 'mañana' : `en ${dd} días`}</span></span></li>`); }
      const nombre = g ? `<b translate="no">${esc(g.name)}</b>` : `<b>${nm}</b>`, aviso = al.length ? `<em class="hEqAl">${al.length} ${al.length === 1 ? 'alerta' : 'alertas'}</em>` : '';
      return `<details class="hEqT" data-heqg="${esc(id)}"${HEQ_OPEN.has(id) ? ' open' : ''}><summary><span class="av sm">${g ? avHtml(g.foto, g.name) : ic('equipo')}</span>${nombre}<span class="mut">${k} ${k === 1 ? 'atleta' : 'atletas'}</span>${aviso}<svg class="ic chev" aria-hidden="true"><use href="#i-chev"/></svg></summary>`
        + `<ul>${L.join('')}</ul><div class="row"><button data-heq="eq" data-heqv="${esc(id)}" class="mark set">Ver el equipo</button><button data-heq="clase">Clase de hoy</button></div></details>`;
    };
    box.innerHTML = `<div class="hEqTop"><small>Tu equipo hoy</small></div>${G.map(fila).join('')}`
      + (sinCon ? `<button class="hEqInv" data-heq="invitar">${ic('qr')}<span>Invita a tus atletas y su bienestar te llega solo</span></button>` : '');
    box.querySelectorAll('details[data-heqg]').forEach(d => d.ontoggle = () => { const k = d.dataset.heqg; d.open ? HEQ_OPEN.add(k) : HEQ_OPEN.delete(k); });
  }
  box.querySelectorAll('[data-heq]').forEach(b => b.onclick = () => { const k = b.dataset.heq;
    if (k === 'eq') { const v = b.dataset.heqv; if (v) { localStorage.setItem(GRP_KEY, v === '_' ? '' : v); renderGroups(); } setMode('cmp'); scrollTo({ top: 0 }); }
    else if (k === 'atleta') $('#addAthlete').click();
    else if (k === 'invitar') { $('#teamErr').textContent = ''; showTeam(); showCoach(); renderGroups(); $('#teamDlg').showModal(); }
    else if (k === 'clase' && typeof ENT === 'object') { ENT.v = 'clase'; ENT.msg = ''; vIr('entreno'); }
    else if (k === 'videos') vidIr(); });
}
function renderHome() {
  const a = athlete(); if (!a) return;
  clearTimeout(logros.t); logros.t = setTimeout(logros, 500);   // reto u objetivo recién cumplido: celebración
  const mine = r => r.athlete === a.id, last = L => L.filter(mine).reduce((x, y) => !x || y.date > x.date ? y : x, null);
  const b = last(db.bodies), fatB = db.bodies.filter(x => mine(x) && isFinite(x.fat)).reduce((x, y) => !x || y.date > x.date ? y : x, null);
  const cmj = Math.max(...db.jumps.filter(j => mine(j) && j.type === 'CMJ' && !j.load).map(j => j.h));
  const sp = last(db.sprints), d = sp?.splits?.at(-1)?.[0];
  const st = d ? Math.min(...db.sprints.filter(mine).map(x => x.splits?.find(y => y[0] === d)?.[1]).filter(isFinite)) : NaN;
  const dec = v => Number.isInteger(v) ? 0 : 1;
  const V = { cm: [b?.cm ?? a.cm, 0, 'cm'], kg: [b?.kg ?? a.kg, dec(b?.kg ?? a.kg), 'kg'], fat: [fatB?.fat, 1, '%'], cmj: [cmj, 1, 'cm'], spr: [st, 2, 's'] };
  const sp0 = SPORTS[sportOf(a)]?.n;
  $('#hName').textContent = a.name; renderWho();
  const [src, P] = AVATAR[a.sex] || AVATAR.N; if (!$('#hImg').src.endsWith(src)) $('#hImg').src = src; $('#hImg').classList.toggle('n', src === AVATAR.N[0]);
  $('#hLines').innerHTML = HOME.map(h => `<line x1="${h.s === 'L' ? 31 : 69}" y1="${h.y}" x2="${P[h.k][0]}" y2="${P[h.k][1]}"/>`).join('');
  $('#hTags').innerHTML = HOME.map(h => { const [v, dd, u] = V[h.k], ok = isFinite(v), n = h.k === 'spr' && d ? `Sprint ${d} m` : h.n;
    return `<span class="hDot" style="left:${P[h.k][0]}%;top:${P[h.k][1]}%"></span><button class="hTag ${h.s}${ok ? '' : ' empty'}" data-hgo="${h.go}" style="top:${h.y}%" aria-label="${esc(n)}: ${ok ? fx(v, dd, u) : 'sin medir'}">`
      + `<small>${esc(n)}</small><b>${ok ? `${fx(v, dd)}<i>${u}</i>` : '—'}</b>${ok ? '' : '<em>Medir</em>'}</button>`; }).join('');
  $$('[data-hgo]').forEach(x => x.onclick = () => { const g = x.dataset.hgo;
    if (g === 'body') { setMode('tools'); toolOpen(TOOLS.find(t => t.t.startsWith('Composición corporal'))); } else { setMode(g); scrollTo({ top: 0 }); } });
  // último somatotipo guardado (herramienta Somatotipo)
  const so = db.bodies.filter(x => mine(x) && x.soma).reduce((x, y) => !x || y.date > x.date ? y : x, null);
  $('#hSoma').innerHTML = so ? `<span><small>Somatotipo</small><b>${esc(somaClass(so.soma))}</b></span><i>${so.soma.map(x => fx(x, 1)).join(' – ')}</i>`
    : '<span><small>Somatotipo</small><b>¿Ectomorfo, mesomorfo o endomorfo?</b></span><em>Medir</em>';
  $('#hSoma').setAttribute('aria-label', so ? `Somatotipo: ${somaClass(so.soma)}` : 'Somatotipo: sin medir');
  $('#hSoma').onclick = () => { setMode('tools'); toolOpen(TOOLS.find(t => t.t.startsWith('Somatotipo'))); };
  // racha: semanas seguidas (lunes a domingo) con algún registro; marcas personales de los últimos 14 días
  const wk = t => Math.floor((Date.parse(t) / 864e5 + 3) / 7), WK = new Set([db.jumps, db.sprints, db.tests, db.sessions, db.wellness].flatMap(L => L.filter(mine).map(x => wk(x.date))));
  let streak = 0, w = wk(new Date().toISOString()); if (!WK.has(w)) w--; while (WK.has(w)) streak++, w--;
  const MS = metrics(a.id).filter(m => !m.last && m.up != null), SH = [];
  const prs = MS.map(m => { const p = dailyBest(m), vs = p.map(x => x.v), best = m.up ? Math.max(...vs) : Math.min(...vs), i = vs.indexOf(best);
    if (!(i > 0 && Date.now() - Date.parse(p[i].day) < 14 * 864e5)) return '';
    SH.push({ t: m.label, v: fx(best, m.dec, m.unit), s: 'Marca personal' }); return `<button data-hsh="${SH.length - 1}" aria-label="Compartir ${esc(m.label)}"><svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>${esc(m.label)} <b>${fx(best, m.dec, m.unit)}</b></button>`; }).filter(Boolean);
  // tendencia: mejor marca de las últimas 4 semanas frente a la de las 4 anteriores
  const tr = MS.map(m => { const d = trend(m); return d == null || d === 0 ? null : { m, d, good: m.up ? d > 0 : d < 0 }; }).filter(Boolean).slice(0, 3)
    .map(({ m, d, good }) => { const rl = m.label === 'Altura CMJ' ? relOf(a.id) : null, noise = rl && Math.abs(d) < rl.mdc;
      return `<span>${noise ? '<svg class="ic t" aria-hidden="true"><use href="#i-igual"/></svg>' : good ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-sube"/></svg>' : '<svg class="ic t ar" aria-hidden="true"><use href="#i-baja"/></svg>'} ${esc(m.label)} <b>${d > 0 ? '+' : '−'}${fx(Math.abs(d), m.dec, m.unit)}</b> en 4 semanas${noise ? ' (dentro del margen de medida)' : ''}</span>`; });
  // retos de la semana: sesiones (las planificadas o 3) y +1 cm sobre su mejor CMJ de las 4 semanas anteriores
  const w0 = wk(new Date().toISOString()), daysIn = w => new Set(db.sessions.filter(x => mine(x) && wk(x.date) === w).map(x => dayKey(x.date))).size;
  const plN = db.plans.filter(x => mine(x) && wk(x.date) === w0 && x.type !== 'Descanso').length, goalS = plN || 3, RT = [];
  const rAn = (k, p) => `<svg class="rAn" viewBox="0 0 100 100" aria-hidden="true">${anillo(k, p, 38, 14)}</svg>`;   // anillo de progreso del reto
  if (plN || db.sessions.some(mine)) { const dn = Math.min(daysIn(w0), goalS), ok = dn >= goalS;
    RT.push(`<span class="hReto${ok ? ' listo' : ''}">${ok ? '<svg class="ic t au" aria-hidden="true"><use href="#i-medalla"/></svg>' : rAn('rs', dn / goalS * 100)} Reto: <b>${dn}/${goalS}</b> sesiones esta semana</span>`); }
  const cj = db.jumps.filter(j => mine(j) && j.type === 'CMJ' && !(j.load > 0)), p4 = cj.filter(j => wk(j.date) < w0 && wk(j.date) >= w0 - 4).map(j => j.h), nw = cj.filter(j => wk(j.date) === w0).map(j => j.h);
  if (p4.length) { const tg = Math.max(...p4) + 1, bw = nw.length ? Math.max(...nw) : -1, b0 = Math.max(...p4) - 4; RT.push(`<span class="hReto${bw >= tg ? ' listo' : ''}">${bw >= tg ? '<svg class="ic t au" aria-hidden="true"><use href="#i-medalla"/></svg>' : rAn('rc', bw > 0 ? (bw - b0) / (tg - b0) * 100 : 0)} Reto: CMJ de <b>${fx(tg, 1, 'cm')}</b>${bw > 0 ? ` (llevas ${fx(bw, 1, 'cm')})` : ''}</span>`); }
  const won = [...Array(12).keys()].filter(i => daysIn(w0 - 1 - i) >= 3).length; if (won) RT.push(`<span><svg class="ic t au" aria-hidden="true"><use href="#i-medalla"/></svg><b>${won}</b> de las últimas 12 semanas con 3 sesiones o más</span>`);
  const mo = dayKey(Date.now()).slice(0, 7), inM = x => dayKey(x.date).slice(0, 7) === mo;
  const moN = new Set([db.sessions, db.jumps, db.sprints, db.tests].flatMap(L => L.filter(x => mine(x) && inM(x)).map(x => dayKey(x.date)))).size;
  if (moN) RT.push('<button data-hmo><svg class="ic t" aria-hidden="true"><use href="#i-cal"/></svg>Resumen del mes</button>');
  if (/^\d+$/.test(localStorage.getItem('saltolab_tourI') ?? '')) RT.unshift('<button data-tour><svg class="ic t" aria-hidden="true"><use href="#i-brujula"/></svg>Seguir el recorrido de inicio</button>');
  if (localStorage.getItem('saltolab_perfil') === 'atleta') RT.push('<button data-myqr><svg class="ic t" aria-hidden="true"><use href="#i-qr"/></svg>Mi código de asistencia</button>');
  if ((localStorage.getItem('saltolab_perfil') === 'atleta' || db.sessions.some(mine)) && !db.tests.some(x => mine(x) && x.test === 'ostrc' && Date.now() - Date.parse(x.date) < 7 * 864e5))
    RT.push('<button data-os><svg class="ic t" aria-hidden="true"><use href="#i-curita"/></svg>Molestias de la semana (1 min)</button>');
  conAnillos($('#hPR'), RT.join('') + (streak ? `<span class="hRacha"><span class="hLlama" aria-hidden="true"><svg class="ic t af"><use href="#i-fuego"/></svg><i></i><i></i><i></i></span><b>${streak}</b> ${streak === 1 ? 'semana' : 'semanas seguidas'} midiendo o entrenando</span>` : '') + prs.slice(0, 6).join('') + tr.join(''));
  $$('[data-hsh]').forEach(b => b.onclick = () => shareMark(SH[+b.dataset.hsh]));
  $('[data-hmo]')?.addEventListener('click', () => {   // imagen del mes para compartir
    const B = MS.map(m => { const v = dailyBest(m).filter(x => x.day.slice(0, 7) === mo).map(x => x.v); return v.length ? `${m.label}: ${fx(m.up ? Math.max(...v) : Math.min(...v), m.dec, m.unit)}` : null; }).filter(Boolean).slice(0, 5);
    shareMark({ t: `Mi mes · ${new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`, v: `${moN} días`, s: ['activos', ...B, streak ? `${streak} semanas seguidas` : ''].filter(Boolean).join(' · ') });
  });
  // primer uso: sin saltos, directo a medir un CMJ con la cámara
  const first = !db.jumps.some(mine); $('#hFirst').classList.toggle('hide', !first);
  $('#hFirst').onclick = () => { setMode('jump'); $('#type').value = 'CMJ'; $('#type').onchange(); $('#liveBtn').click(); };
  $('#hToday').innerHTML = (first ? '' : blkTxt(a) + todaySug(a)) + (typeof entBoton === 'function' ? entBoton() : '');
  // sin cuenta y ya con datos: recordar que solo están en este teléfono (se puede posponer 30 días)
  const sinCta = noAcc() && !auth() && !document.body.classList.contains('ath') && (db.jumps.length + db.sprints.length + db.tests.length + db.sessions.length > 0)
    && !(Date.now() - +(localStorage.getItem('saltolab_ctaNo') || 0) < 30 * 864e5);
  if (sinCta) {
    $('#hToday').insertAdjacentHTML('afterbegin', `<div class="hCuenta" role="note"><svg class="ic" aria-hidden="true"><use href="#i-candado"/></svg><div><b>Tus datos solo están en este teléfono</b><span>Crea tu cuenta gratis y no los pierdes si cambias de teléfono o se borra la app.</span>`
      + `<div class="row"><button id="hCtaSi" class="mark set">Crear mi cuenta</button><button id="hCtaNo">Ahora no</button></div></div></div>`);
    $('#hCtaSi').onclick = () => { $('#accMsg').textContent = ''; $('#loginDlg').showModal(); };
    $('#hCtaNo').onclick = () => { localStorage.setItem('saltolab_ctaNo', String(Date.now())); renderHome(); };
  }
  $('[data-adj]')?.addEventListener('click', () => { const q = db.plans.find(x => x.id === planId(dayKey(Date.now()), a.id)); if (!q) return;
    Object.assign(q, { min: Math.round(q.min * 0.75), rpe: Math.max(2, q.rpe - 2), u: Date.now() }); localStorage.setItem('saltolab_adj', q.id); persist(); refresh(); });
  $('[data-gs]')?.addEventListener('click', () => gsOpen(a));
  $('[data-tap]')?.addEventListener('click', () => { const q = db.plans.find(x => x.id === planId(dayKey(Date.now()), a.id)); if (!q) return;
    Object.assign(q, { min: Math.round(q.min * 0.5), u: Date.now() }); localStorage.setItem('saltolab_tap', q.id); persist(); refresh(); });
  $('[data-os]')?.addEventListener('click', () => { setMode('tools'); toolOpen(TOOLS.find(t => t.t.startsWith('Molestias semanales'))); });
  $('[data-tour]')?.addEventListener('click', () => tourGo(+localStorage.getItem('saltolab_tourI')));
  $('[data-myqr]')?.addEventListener('click', myQR);
  const bb = $('[data-blk]'); if (bb) bb.onclick = () => { const f = fvNow(a); if (!f) return; const n = makeBlock(a, f); alert(`Listo: ${n} sesiones planificadas en 6 semanas desde el lunes (Planificador semanal). Al terminar, repite el perfil F-V.`); refresh(); };
  // al entrenador: quién necesita atención hoy
  const AL = localStorage.getItem('saltolab_perfil') === 'coach' || crew().length > 1 ? crew().map(x => ({ x, al: athAlerts(x).filter(([c]) => c === 'lv0') })).filter(r => r.al.length) : [];
  $('#hAlert').innerHTML = AL.length ? `<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg><b>${AL.length === 1 ? '1 atleta necesita' : AL.length + ' atletas necesitan'} atención hoy:</b> ${AL.map(r => `${esc(r.x.name)} (${r.al.map(z => z[1].toLowerCase()).join(', ')})`).join(' · ')}` : '';
  const cEq = esCoach(); $('#hAlert').classList.toggle('hide', !AL.length || cEq); $('#hAlert').onclick = () => { setMode('cmp'); scrollTo({ top: 0 }); };
  renderEquipoHoy(cEq, AL);
  $('#hFirst').innerHTML = `<svg class="ic"><use href="#i-atleta"/></svg>` + (cEq ? `<span>Medir el salto de </span><span translate="no">${esc(a.name)}</span>` : '<span>Mide tu salto en 1 minuto con la cámara</span>');
  // forma de la figura: músculo del somatotipo; delgadez por el peso y la estatura de hoy;
  // grasa por el % de grasa si es más reciente que el somatotipo (~4,5 puntos de % grasa por unidad de endomorfia; base atlética 9 % en hombres, 17 % en mujeres)
  // sin somatotipo ni % de grasa medidos, la endomorfia estimada con fotos (Evaluación con fotos, si el atleta lo eligió)
  const kgN = V.kg[0], cmN = V.cm[0], fatNew = fatB && (!so || fatB.date > so.date), cuE = !so && !fatNew && typeof cuFigEndo === 'function' ? cuFigEndo(a) : null;
  h3Show(a.sex, so || fatNew || cuE != null || isFinite(kgN / cmN) ? [
    fatNew ? H3REF[0] + (fatB.fat - (a.sex === 'F' ? 17 : 9)) / 4.5 : so ? so.soma[0] : cuE ?? H3REF[0],
    so ? so.soma[1] : H3REF[1],
    isFinite(kgN / cmN) && kgN > 0 ? ectoHC(kgN, cmN) : so ? so.soma[2] : H3REF[2]] : null, cmN);
}
function refresh() { if (mode === 'home') renderHome(); showAthPic(); applySport(); if (mode === 'gps') renderActs(athlete()); syncTestUI(); calcJump(); if (mode === 'sprint') calcSprint(); calcFV(); renderHist(); if (mode === 'prog') { renderProgress(); renderReady(); renderLoadPerf(); } if (mode === 'cmp' || $('#teamDlg').open) renderGroups(); if (mode === 'cmp') { renderEqLista(); renderWeek(); renderCompare(); renderTeam(); renderQS(); renderRadar(); renderGC(); renderAtt(); } if (mode === 'nutri') renderNutri(); if (mode === 'tools') { fillTools(); renderRefs(); calcHorizontal(); calcField(); renderPlan(); renderRoutine(); renderRTS(); renderEA(); renderCalor(); renderJov(); renderRecu(); renderVid(); renderHcd(); renderEnf(); } renderRemind(); renderWall(); }

// app instalable y offline; pedir almacenamiento persistente para que el teléfono no borre los datos
// Si al abrir se descarga una versión nueva, recargar una vez para mostrarla (no en la primera instalación).
if ('serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.()) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  const reload = () => { if (!reloaded) { reloaded = true; location.reload(); } };
  // ocupado: con un vídeo cargado, la cámara, una grabación GPS, un cronómetro o una ventana abierta no se recarga sola
  const ocupado = () => !!(v.src || LIVE.on || REC.on || GS || GC.t0 || !$('#cam').classList.contains('hide') || document.querySelector('dialog[open]') || document.activeElement?.matches('input, textarea, select'));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    if (!ocupado()) return reload();
    // si está haciendo algo, se avisa con una franja y se recarga cuando lo pida o al volver a la app sin nada a medias
    if (!$('#nuevaV')) { const b = document.createElement('div'); b.id = 'nuevaV'; b.className = 'nuevaV'; b.setAttribute('role', 'status');
      b.innerHTML = '<span>Hay una versión nueva de Ímpetu</span><button type="button">Actualizar</button>'; b.querySelector('button').onclick = reload; document.body.append(b); }
    addEventListener('visibilitychange', () => { if (!document.hidden && !ocupado()) reload(); });
  });
  // se instala al terminar de abrir, para no quitarle internet a la primera pantalla; 15 s después se guarda el resto de a poco (no con ahorro de datos)
  addEventListener('load', () => { navigator.serviceWorker.register('sw.js');
    setTimeout(() => { if (!navigator.connection?.saveData) navigator.serviceWorker.ready.then(r => r.active?.postMessage('rellena')).catch(() => {}); }, 15000); });
  // la app instalada puede quedar abierta días en segundo plano: al volver a ella se busca una versión nueva
  document.addEventListener('visibilitychange', () => { if (!document.hidden && H3.m) h3Go(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => {}); });
}
navigator.storage?.persist?.();

// ---------- equipo compartido (Supabase) ----------
// El servidor solo se usa con el código del equipo; las tablas no son accesibles directamente.
const SB_URL = 'https://vropwhnzmdqiigrtiapr.supabase.co', SB_KEY = 'sb_publishable_SSB1Uxgk3yCq_S0HM0PT4Q_zBDUXF7A';
async function rpc(fn, args, tok) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(args) });
  const body = await r.json().catch(() => null);
  if (!r.ok) throw new Error(body?.message || `Error ${r.status}`);
  return body;
}

// Todo lo que llega de otro teléfono se valida: solo campos conocidos y del tipo correcto.
const num = x => Number.isFinite(+x) ? +x : undefined;
const okId = x => typeof x === 'string' && /^[\w-]{1,64}$/.test(x) ? x : null;
const okFoto = x => typeof x === 'string' && x.length <= 30000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x);
const okDate = x => isNaN(Date.parse(x)) ? null : new Date(x).toISOString();
const NUMS = { cfg: [], test: ['t', 'fps', 'rom', 'kg', 'v', 'n', 'd', 'freq', 'len', 'dist', 'left', 'right', 'loss', 'ct', 'ft', 'pb', 'pf'], event: [], note: ['s'], video: ['dur', 'mb'], att: [], food: ['g', 'kcal', 'p', 'f', 'c'], group: [], water: ['ml'], mplan: [], injury: ['sev', 'days'], plan: ['min', 'rpe'], routine: [], rm: ['kg'],
  athlete: ['kg', 'cm', 'hpo', 'age', 'act', 'obj', 'goalKg', 'reach', 'reachT', 'wkm', 'mkm'], seg: ['len'], kudo: [], cmt: [], post: [], chal: ['goal'], body: ['kg', 'cm', 'bmi', 'waist', 'neck', 'hip', 'fat', 'ffm'], session: ['min', 'rpe', 'load', 'km', 'up', 'hr', 'hrMax', 'trimp', 'pw'], wellness: ['sleep', 'fatigue', 'soreness', 'stress', 'mood', 'score'], jump: ['load', 'fps', 'h', 'ft', 'pw', 'ct', 'rsi', 'n', 'dur', 'fatigue', 'pwkg', 'stiff', 'reach', 'reachJ', 'hipRise', 'vapp', 'knee', 'ref', 'refR'], goal: ['target', 'start'],
  sprint: ['fps', 'vmax', 'tau', 'err', 'F0', 'V0', 'Pmax', 'km', 'Sfv', 'd', 'tModel', 'ratio', 'FVimb'] };
// campos propios de algunas mediciones (molestias, salud, psicología, postura, enfermedad): solo números, sí/no y textos cortos
const T_LIBRE = { ostrc: ['q', 'sub', 'tp'], parq: ['ok', 'med'], psico: ['s', 'r'], postura: ['m', 'b', 'd'], enf: ['ex', 'fb'] };
const tPlano = (x, n = 0) => n > 6 ? undefined : typeof x === 'number' ? (isFinite(x) ? x : undefined) : typeof x === 'boolean' ? x
  : typeof x === 'string' ? x.replace(/[<>"'`]/g, '').slice(0, 80) : Array.isArray(x) ? x.slice(0, 80).map(y => tPlano(y, n + 1) ?? null)
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).slice(0, 80).filter(([k]) => /^[\w-]{1,30}$/.test(k)).map(([k, v]) => [k, tPlano(v, n + 1)]).filter(([, v]) => v !== undefined)) : undefined;
function clean(kind, d, id, u) {
  if (!d || typeof d !== 'object' || !okId(id)) return null;
  const o = { id, u };
  if (okId(d.by)) o.by = d.by;   // qué entrenador del equipo lo creó (lo anota el servidor)
  NUMS[kind].forEach(k => { const v = num(d[k]); if (v !== undefined) o[k] = v; });
  if (kind === 'body' && Array.isArray(d.soma) && d.soma.length === 3 && d.soma.every(x => num(x) !== undefined)) o.soma = d.soma.map(num);
  if (kind === 'athlete') {
    o.name = String(d.name ?? 'Atleta').slice(0, 60) || 'Atleta'; o.kg ??= 75; o.cm ??= 175;
    if (d.sex === 'M' || d.sex === 'F') o.sex = d.sex;
    if (Array.isArray(d.excl)) o.excl = d.excl.filter(k => Object.hasOwn(EXCL, k));
    if (d.dislike) o.dislike = String(d.dislike).slice(0, 120);
    if (okId(d.grp)) o.grp = d.grp;
    if (okFoto(d.foto)) o.foto = d.foto;
    if (okSport(d.sport)) o.sport = d.sport;
    if (d.pos) o.pos = String(d.pos).slice(0, 30);
    return o;
  }
  // segmentos, aplausos, comentarios y retos: sin atleta propio
  if (kind === 'seg') { const p = v => Array.isArray(v) && v.length === 2 && v.every(z => Math.abs(num(z)) <= 180) ? v.map(num) : null;
    o.name = String(d.name ?? '').slice(0, 40) || 'Segmento'; o.a = p(d.a); o.b = p(d.b); o.type = AC_T.includes(d.type) ? d.type : 'Carrera'; return o.a && o.b && o.len > 0 ? o : null; }
  if (kind === 'post') { o.dev = okId(d.dev); o.by = String(d.by ?? '').slice(0, 40) || 'Alguien'; o.date = okDate(d.date); o.txt = String(d.txt ?? '').slice(0, 500).trim(); return o.date && o.txt ? o : null; }
  if (kind === 'kudo' || kind === 'cmt') { o.act = okId(d.act); o.dev = okId(d.dev); o.by = String(d.by ?? '').slice(0, 40) || 'Alguien'; o.date = okDate(d.date);
    if (kind === 'cmt') o.txt = String(d.txt ?? '').slice(0, 280).trim(); return o.act && o.date && (kind === 'kudo' || o.txt) ? o : null; }
  if (kind === 'chal') { o.name = String(d.name ?? '').slice(0, 40); o.m = CH_M[d.m] ? d.m : 'km'; o.type = AC_T.includes(d.type) ? d.type : ''; o.from = okDate(d.from); o.to = okDate(d.to); return o.name && o.from && o.to ? o : null; }
  if (kind === 'cfg') { const k = CFG_KEYS[String(id).replace(/^cfg_/, '').replace(/^mis_[\w-]+$/, 'mis')]; if (!k || d.k !== k || typeof d.v !== 'string' || d.v.length > 400000) return null; try { JSON.parse(d.v); } catch { return null; } o.k = k; o.v = d.v; return o; }
  if (kind === 'group') { o.name = String(d.name ?? '').slice(0, 40); if (okSport(d.sport)) o.sport = d.sport; if (okFoto(d.foto)) o.foto = d.foto; return o.name ? o : null; }
  o.athlete = okId(d.athlete); o.date = okDate(d.date);
  if (!o.athlete || !o.date) return null;
  if (kind === 'body') return o.kg !== undefined ? o : null;
  if (kind === 'test' && T_LIBRE[d.test]) {   // resultados con forma propia: se copian limpios (antes se perdían al llegar a otro teléfono)
    const k = d.test; T_LIBRE[k].forEach(f => { const v = tPlano(d[f]); if (v !== undefined) o[f] = v; else delete o[f]; });
    if (k === 'enf') { o.fin = okDate(d.fin) ?? undefined; if (!o.fin) delete o.fin; }
    const ok = k === 'ostrc' ? o.v >= 0 && o.v <= 100 : k === 'parq' ? typeof o.ok === 'boolean' : k === 'psico' ? !!o.s && typeof o.s === 'object'
      : k === 'postura' ? !!o.m && typeof o.m === 'object' : k === 'enf' ? ['cab', 'pec', 'gen', 'gi', 'otra'].includes(o.ex) && (o.fb === undefined || typeof o.fb === 'boolean') : false;
    return ok ? (o.test = k, o) : null;
  }
  if (kind === 'test') {
    const k = d.test, ok = k === 'tec' ? o.v >= 1 && o.v <= 5 && /^[a-z]{2,15}:[a-z]{2,15}$/.test(d.ex) : k === 'vbt' ? o.v > 0 && o.kg > 0 : k === 'vbtset' ? o.v > 0 && o.kg > 0 && o.n >= 2 && o.loss >= 0 && o.loss < 100 : k === 'stride' ? o.freq > 0 && o.len > 0 : k === 'broad' ? o.dist > 0
      : k === 'triple' ? o.left > 0 && o.right > 0 : k === 'ybal' ? o.left > 0 && o.right > 0 && o.d >= 0
      : k === 'mob' ? o.left > 0 && o.right > 0 && Object.hasOwn(MOB, d.ex) : k === 'grip' ? o.left > 0 && o.right > 0
      : k === 'nav' ? o.n > 0 : k === 'ift' || k === 'hrv' ? o.v > 0 : k === 'gct' ? o.ct > 0 && o.n >= 1 : k === 'chrono' ? o.t > 0 && o.n >= 1 : k === 'less' ? o.n >= 0 && o.n <= 19 : k === 'tuck' ? o.n >= 0 && o.n <= 10
      : k === 'kasr' ? o.v > 0 && o.v < 3 : k === 'sway' ? o.left > 0 && o.right > 0 && o.n >= 0 : k === 'mbt' ? o.v > 0 && o.v < 30 && o.kg > 0 : k === 'hop' ? o.left > 0 && o.right > 0 && Object.hasOwn(HOPS, d.ex)
      : k === 'disc' ? o.left > 0 && o.right > 0 && [o.pb, o.pf].every(p => p === undefined || p >= 0 && p <= 10)
      : k === 'cop' || k === 'slb' ? o.left >= 0 && o.right >= 0 && o.left + o.right > 0 : k === 'bronco' ? o.t > 0 : TESTS[k] && o.t > 0;
    if (k === 'mob' || k === 'hop' || k === 'tec') o.ex = d.ex;
    if (k === 'vbt' || k === 'vbtset') o.ex = Object.keys(MVT).includes(d.ex) ? d.ex : 'Otro';
    return ok ? (o.test = k, o) : null;
  }
  if (kind === 'event') {
    o.type = EV_TYPES.includes(d.type) ? d.type : null; o.name = String(d.name ?? '').slice(0, 40); o.end = okDate(d.end) ?? o.date;
    return o.type && o.end >= o.date ? o : null;
  }
  if (kind === 'att') {
    const ids = x => Array.isArray(x) ? x.slice(0, 300).map(okId).filter(Boolean) : [];
    o.ids = ids(d.ids); o.all = ids(d.all); return o.all.length ? o : null;
  }
  if (kind === 'food') { o.name = String(d.name ?? '').slice(0, 60); o.meal = MEALS.includes(d.meal) ? d.meal : MEALS[0]; return o.name && o.kcal >= 0 ? o : null; }
  if (kind === 'water') return o.ml >= 0 ? o : null;
  if (kind === 'mplan') {
    const m = d.meals && typeof d.meals === 'object' ? d.meals : {};
    const rc = d.rec && typeof d.rec === 'object' ? d.rec : {};
    o.rec = Object.fromEntries(MEALS.filter(k => REC_BY.has(rc[k])).map(k => [k, rc[k]]));
    o.meals = Object.fromEntries(MEALS.map(k => [k, Array.isArray(m[k]) ? m[k].slice(0, 8).filter(r => Array.isArray(r) && FOOD_BY.has(r[0]) && num(r[1]) > 0).map(r => [r[0], num(r[1])]) : []]));
    return o;
  }
  if (kind === 'note') { o.text = String(d.text ?? '').slice(0, 300); if (okId(d.ref)) o.ref = d.ref; return o.text ? o : null; }
  if (kind === 'video') { o.ext = ['mp4', 'webm', 'mov'].includes(d.ext) ? d.ext : null; o.txt = String(d.txt ?? '').slice(0, 200); return o.ext && o.dur > 0 && o.dur <= 60 ? o : null; }   // vídeo para el entrenador (el archivo va aparte)
  if (kind === 'injury') {
    o.zone = INJ_ZONES.includes(d.zone) ? d.zone : 'Otra'; o.side = ['—', 'Izquierda', 'Derecha', 'Ambos'].includes(d.side) ? d.side : '—';
    o.note = String(d.note ?? '').slice(0, 120);
    // vuelta al deporte: lo que marcó el fisio (ck), protocolo de conmoción (cc) y fecha del alta
    if (d.ck && typeof d.ck === 'object') o.ck = Object.fromEntries(['dol', 'mov', 'fza', 'ges', 'conf', 'med'].filter(k => d.ck[k] === 1).map(k => [k, 1]));
    const cc = d.cc && typeof d.cc === 'object' ? d.cc : null, cs = num(cc?.s), ct = num(cc?.t);
    if (cs >= 1 && cs <= 6 && ct > 0) { o.cc = { s: Math.round(cs), t: ct, log: Array.isArray(cc.log) ? cc.log.slice(-40).filter(r => Array.isArray(r) && r.length === 3 && r.every(z => num(z) !== undefined)).map(r => r.map(num)) : [] };
      ['m4', 'm6', 'sch'].forEach(k => { if (cc[k] === 1) o.cc[k] = 1; }); }
    if (num(d.alta) > 0) o.alta = num(d.alta);
    return o.days >= 0 && o.sev >= 1 && o.sev <= 3 ? o : null;
  }
  if (kind === 'plan') { o.type = [...SESS_TYPES, 'Descanso'].includes(d.type) ? d.type : null; if (okId(d.rt)) o.rt = d.rt;
    // del macrociclo del entrenador: fase, descarga, días hasta la competición, opciones de la clase y su «por qué»; y la clase que él mismo armó
    if (/^[GEPTCX]$/.test(d.f)) o.f = d.f; if (d.ds === 1) o.ds = 1; if ([-1, 0, 1].includes(d.cd)) o.cd = d.cd;
    const plano = x => x && typeof x === 'object' && !Array.isArray(x) && JSON.stringify(x).length <= 3000 && Object.values(x).every(v => v == null || ['string', 'number', 'boolean'].includes(typeof v));
    if (plano(d.co)) o.co = Object.fromEntries(Object.entries(d.co).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/[<>"'`]/g, '').slice(0, 60) : v]));
    if (Array.isArray(d.cw)) o.cw = d.cw.slice(0, 8).filter(w => Array.isArray(w) && typeof w[1] === 'string').map(([k, t]) => [String(k).slice(0, 12), t.slice(0, 200)]);
    if (d.cr && typeof d.cr === 'object' && Array.isArray(d.cr.B) && JSON.stringify(d.cr).length <= 60000) {   // la clase se pinta tal cual: ningún texto puede traer marcas de HTML
      const lim = (x, n = 0) => n > 8 ? null : typeof x === 'string' ? x.replace(/[<>"'`]/g, '').slice(0, 400) : typeof x === 'number' ? (isFinite(x) ? x : 0) : typeof x === 'boolean' || x == null ? x
        : Array.isArray(x) ? x.slice(0, 200).map(y => lim(y, n + 1)) : typeof x === 'object' ? Object.fromEntries(Object.entries(x).slice(0, 80).map(([k, v]) => [String(k).replace(/[^\w-]/g, '').slice(0, 30), lim(v, n + 1)])) : null;
      o.cr = lim(d.cr); }
    if (typeof d.cn === 'string') o.cn = d.cn.slice(0, 60);
    return o.type && o.min >= 0 && o.rpe >= 0 ? o : null; }
  if (kind === 'rm') { o.ex = String(d.ex ?? '').slice(0, 30); return o.ex && o.kg > 0 ? o : null; }
  if (kind === 'routine') {
    o.name = String(d.name ?? '').slice(0, 40);
    o.rows = Array.isArray(d.rows) ? d.rows.slice(0, 30).filter(Array.isArray).map(([ex, sets, reps, pct]) => [String(ex ?? '').slice(0, 40), num(sets) || 1, String(reps ?? '').slice(0, 10), num(pct) || 0]).filter(r => r[0]) : [];
    return o.name && o.rows.length ? o : null;
  }
  if (kind === 'goal') {
    o.metric = String(d.metric ?? '').slice(0, 60); o.deadline = /^\d{4}-\d{2}-\d{2}$/.test(d.deadline) ? d.deadline : null;
    return o.metric && o.target !== undefined && o.start !== undefined ? o : null;
  }
  if (kind === 'wellness') return o.score >= 5 && o.score <= 25 ? o : null;
  if (kind === 'session') { o.type = SESS_TYPES.includes(d.type) || AC_T.includes(d.type) ? d.type : 'Otro';
    if (/^(gps|gpx):[\w.:-]{1,80}$/.test(d.src ?? '')) { o.src = d.src;   // actividad con GPS: llega el resumen; la ruta se queda en el teléfono donde se grabó
      const obj = (v, ok) => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).slice(0, 40).filter(([k, x]) => ok(k) && num(x) > 0).map(([k, x]) => [k, num(x)]));
      o.splits = Array.isArray(d.splits) ? d.splits.slice(0, 300).map(q => [num(q?.[0]), num(q?.[1]) ?? null]).filter(q => q[0] > 0) : [];
      o.laps = Array.isArray(d.laps) ? d.laps.slice(0, 200).map(q => [num(q?.[0]), num(q?.[1]) ?? 0]).filter(q => q[0] > 0) : [];
      o.be = obj(d.be, k => /^\d{1,6}$/.test(k)); o.pb = obj(d.pb, k => /^\d{1,5}$/.test(k)); o.seg = obj(d.seg, okId); }
    return o.min > 0 && o.rpe > 0 && o.load >= 0 ? o : null; }
  if (kind === 'jump') { o.type = ['CMJ', 'SJ', 'DJ', 'BOSCO', 'HOP', 'ATQ', 'BLQ', 'ABK'].includes(d.type) ? d.type : null;
    if (Array.isArray(d.sk) && d.sk.length === 52 && d.sk.every(x => Math.abs(num(x)) < 3)) o.sk = d.sk.map(num);
    return o.type && o.h !== undefined ? o : null; }
  o.splits = Array.isArray(d.splits) ? d.splits.slice(0, 20).map(s => [num(s?.[0]), num(s?.[1])]).filter(s => s[0] > 0 && s[1] > 0) : [];
  return o.splits.length && o.F0 !== undefined && o.V0 !== undefined && o.Pmax !== undefined ? o : null;
}

const SESS_TYPES = ['Fuerza', 'Velocidad', 'Pliometría', 'Resistencia', 'Técnica', 'Partido', 'Otro'], AC_T = ['Carrera', 'Ciclismo', 'Caminata'];
const CH_M = { km: ['Distancia', 'km'], min: ['Tiempo', 'min'], n: ['Actividades', ''], up: ['Desnivel', 'm'] };
const LISTS = { athlete: () => db.athletes, jump: () => db.jumps, sprint: () => db.sprints, body: () => db.bodies, session: () => db.sessions, wellness: () => db.wellness, goal: () => db.goals, test: () => db.tests,
  injury: () => db.injuries, plan: () => db.plans, routine: () => db.routines, rm: () => db.rms, event: () => db.events, note: () => db.notes, att: () => db.atts, food: () => db.foods, water: () => db.waters, mplan: () => db.mplans, group: () => db.groups,
  seg: () => db.segs, kudo: () => db.kudos, cmt: () => db.cmts, chal: () => db.chals, post: () => db.posts, cfg: () => db.cfgs, video: () => db.videos };
// planificación guardada en el teléfono que también viaja a los otros teléfonos del equipo (y a la cuenta, que usa la misma sincronización)
const CFG_MAX = 190000;   // el servidor guarda hasta 200 KB por planificación
const CFG_KEYS = { ent: 'saltolab_ent', mis: 'saltolab_misclases', pt: 'saltolab_plantec', gym: 'saltolab_gym', asp: 'saltolab_claspvisto' };
// llega la planificación de otro teléfono: se junta con la de este (nada se pierde) y lo que cambie se vuelve a subir
function cfgAplica(it) {
  const loc = localStorage.getItem(it.k); let v = it.v;
  if (loc && loc !== it.v) try {
    const L = JSON.parse(loc), R = JSON.parse(it.v);
    if (Array.isArray(L) && Array.isArray(R)) { const ids = new Set(R.map(x => x?.id)); v = JSON.stringify([...R, ...L.filter(x => x?.id && !ids.has(x.id))]); }
    else if (L && R && typeof L === 'object' && typeof R === 'object') v = JSON.stringify({ ...L, ...R, ...(L.macros || R.macros ? { macros: { ...(L.macros || {}), ...(R.macros || {}) } } : {}), ...(L.apl || R.apl ? { apl: { ...(L.apl || {}), ...(R.apl || {}) } } : {}) });
  } catch {}
  try { localStorage.setItem(it.k, v); } catch {}
  if (typeof ENT_C === 'object' && ENT_C?.clear) ENT_C.clear();
}
function cfgScan() {   // lo que cambió en este teléfono pasa a db.cfgs para subirse
  if (db.ro) return; let ch = false;
  for (const [s, k] of Object.entries(CFG_KEYS)) { let v = localStorage.getItem(k); if (v == null) continue;
    // un ayudante solo sube sus propias clases guardadas; el macrociclo y lo demás son del entrenador principal
    if (db.rol) { if (s !== 'mis') continue; try { v = JSON.stringify(JSON.parse(v).filter(x => x?.by === db.cid)); } catch { continue; } }
    const id = 'cfg_' + s + (db.rol ? '_' + db.cid : ''), it = db.cfgs.find(x => x.id === id); if (it?.v === v) continue;
    if (it) Object.assign(it, { v, u: Date.now() }); else db.cfgs.push({ id, k, v, u: Date.now() }); ch = true; }
  if (ch) persistLocal(); return ch;
}
function merge(rows) {
  let changed = false;
  for (const r of rows) {
    if (!LISTS[r.kind]) continue;
    const list = LISTS[r.kind](), i = list.findIndex(x => x.id === r.id);
    const tomb = db.deleted.find(d => d.id === r.id), localU = (i >= 0 ? list[i].u : tomb?.u) ?? 0, u = +r.u;
    if (!(u > localU)) continue;   // gana la edición más reciente
    if (r.deleted) {
      if (i >= 0) list.splice(i, 1);
      if (tomb) tomb.u = u; else db.deleted.push({ id: r.id, kind: r.kind, u });
    } else {
      const item = clean(r.kind, r.data, r.id, u); if (!item) continue;
      if (i >= 0) list[i] = item; else list.push(item);
      if (r.kind === 'cfg') cfgAplica(item);   // la planificación de otro teléfono del equipo
      if (tomb) db.deleted.splice(db.deleted.indexOf(tomb), 1);
    }
    changed = true;
  }
  return changed;
}

let syncing = false, syncAgain = false, syncTimer;
function scheduleSync() { clearTimeout(syncTimer); if (db.team || coach()) syncTimer = setTimeout(sync, 1500); }
function syncState(txt) { $('#syncState').textContent = txt; $('#teamBtn').classList.toggle('warn', /Error|Sin conexión/.test(txt)); $('#fab')?.classList.toggle('warn', /Error|Sin conexión/.test(txt)); $('#teamInfo').textContent = db.syncedAt ? 'Última sincronización: ' + new Date(db.syncedAt).toLocaleString() : ''; }
async function sync() {
  if (!db.team) { if (coach()) return coachSync(); return syncState('Sin sincronizar'); }
  if (!navigator.onLine) return syncState('Sin conexión');
  if (syncing) { syncAgain = true; return; }
  syncing = true; syncState('Sincronizando…');
  try {
    if (db.rol && !await cInfo()) return;   // entrenador invitado: rol y equipos al día (o le pasaron el mando, o lo quitaron)
    // 1) subir lo editado desde la última subida
    cfgScan(); const t = Date.now(), since = db.pushedAt ?? 0;
    const grande = (kind, x) => kind === 'cfg' || JSON.stringify(x).length > 19000;
    const rows = Object.entries(LISTS).flatMap(([kind, get]) => get().filter(x => x.u > since || db.cfgPend && grande(kind, x))
        .map(x => ({ id: x.id, kind, data: x, deleted: false, u: x.u })))
      .concat(db.deleted.filter(d => d.u > since).map(d => ({ id: d.id, kind: d.kind, data: null, deleted: true, u: d.u })));
    // la planificación y las clases grandes van aparte: si el servidor no las acepta, el resto del equipo se sincroniza igual
    const big = rows.filter(r => !r.deleted && grande(r.kind, r.data)), base = rows.filter(r => !big.includes(r));
    // un ayudante sube con su propia clave: lo que no le toca cambiar vuelve y se deshace en su teléfono
    const rej = [], push = async L => { if (!db.rol) return rpc('sl_push', { code: db.team, rows: L }); const r = await rpc('sl_c_push', { token: db.team, rows: L }); rej.push(...(r?.rej || [])); };
    if (!db.ro) for (let i = 0; i < base.length; i += 500) await push(base.slice(i, i + 500));
    if (!db.ro && big.length) try { for (let i = 0; i < big.length; i += 20) await push(big.slice(i, i + 20).filter(r => JSON.stringify(r.data).length < CFG_MAX)); db.cfgPend = false; }
      catch (e) { db.cfgPend = true; console.warn('planificación sin sincronizar:', e.message); }
    db.pushedAt = t;
    let changed = rej.length ? await cDeshace([...new Set(rej)], rows) : false;
    // 2) bajar lo que cambió en el servidor (el servidor repite los últimos 5 min por seguridad)
    const since0 = db.pulledAt ?? '1970-01-01T00:00:00Z', got = await (db.rol ? rpc('sl_c_pull', { token: db.team, since: since0 }) : db.ro ? rpc('sl_ro_pull', { token: db.team, since: since0 }) : rpc('sl_pull', { code: db.team, since: since0 }));
    if (got.length) db.pulledAt = got.at(-1).updated_at;
    changed = merge(got) || changed;
    db.syncedAt = Date.now(); persistLocal();
    if (changed) { renderAthletes(); refresh(); }
    syncState(db.ro ? 'Solo lectura' : rej.length ? 'Sincronizado · hay cambios que solo hace el entrenador principal' : 'Sincronizado');
    if (rej.length) cAvisoNo();
    if (coach()) await coachSync();
    accSave().catch(() => {}); pushSave().catch(() => {});
  } catch (e) {
    syncState('Error'); $('#teamErr').textContent = 'No se pudo sincronizar: ' + e.message;
  } finally {
    syncing = false;
    if (syncAgain) { syncAgain = false; sync(); }
  }
}
addEventListener('online', sync);

// ---------- varios entrenadores: el principal tiene el código; ayudantes y «solo ver» entran con su propia clave ----------
const C_ROL = { ayudante: 'Ayudante', lector: 'Solo ver' };
// lo que el servidor no aceptó (cambiar algo del principal, de otro entrenador o del atleta) vuelve a como está allí
async function cDeshace(ids, sent) {
  let got = []; try { got = await rpc('sl_c_get', { token: db.team, ids }); } catch { return false; }
  const kindOf = new Map(sent.map(r => [r.id, r.kind])), srv = new Map(got.map(r => [r.id, r]));
  for (const id of ids) {
    const r = srv.get(id), kind = r?.kind ?? kindOf.get(id); if (!LISTS[kind]) continue;
    const L = LISTS[kind](), i = L.findIndex(x => x.id === id); if (i >= 0) L.splice(i, 1);
    db.deleted = db.deleted.filter(d => d.id !== id);
    if (!r) continue;   // no existía en el servidor: lo creado aquí se quita
    if (r.deleted) { db.deleted.push({ id, kind, u: +r.u }); continue; }
    const it = clean(kind, r.data, id, +r.u); if (!it) continue; L.push(it);
    if (kind === 'cfg') { try { localStorage.setItem(it.k, it.v); } catch {} if (typeof ENT_C === 'object' && ENT_C?.clear) ENT_C.clear(); }
  }
  persistLocal(); return true;
}
let cAvisado = 0;
function cAvisoNo() { if (Date.now() - cAvisado < 6e5) return; cAvisado = Date.now();
  aviso('Algunos cambios no se guardaron: solo el entrenador principal puede hacerlos (equipos, macrociclo, borrar atletas o cambiar lo que registró otro entrenador). En tu teléfono volvieron a como estaban.'); }
async function cInfo() {   // false: este teléfono dejó de usar su clave de entrenador invitado
  let r; try { r = await rpc('sl_c_info', { token: db.team }); }
  catch (e) {
    if (!/acceso retirado/.test(e.message)) throw e;
    cSalir(); syncState('Sin sincronizar'); showTeam();
    aviso('El entrenador principal te quitó del equipo. Lo que ya estaba en este teléfono se queda aquí, pero ya no se sincroniza.'); return false;
  }
  if (r.promo) {   // le pasaron el mando: desde ahora usa el código del equipo
    Object.assign(db, { team: r.promo, ro: false, pushedAt: 0, pulledAt: null }); ['rol', 'cid', 'chead', 'cgrps', 'cname'].forEach(k => delete db[k]);
    persistLocal(); cCuerpo(); showTeam();
    aviso('Ahora eres el entrenador principal del equipo. Desde «Mis atletas y equipos» puedes invitar entrenadores, cambiar lo que puede hacer cada uno o quitarlos.');
    return true;
  }
  const g = JSON.stringify(r.grps ?? null);
  // le cambiaron los equipos o el rol: se baja todo de nuevo (sin las marcas de «borrado» de los atletas que antes no veía)
  if (g !== JSON.stringify(db.cgrps ?? null) || r.role !== db.rol) { db.pulledAt = null; db.deleted = db.deleted.filter(d => d.u > (db.pushedAt ?? 0)); }
  Object.assign(db, { rol: r.role, cid: r.id, chead: r.head || db.chead || '', cgrps: r.grps ?? null, cname: r.name, ro: r.role === 'lector' }); persistLocal(); cCuerpo();
  return true;
}
function cSalir() { Object.assign(db, { team: null, ro: false, pushedAt: null, pulledAt: null, syncedAt: null }); ['rol', 'cid', 'chead', 'cgrps', 'cname'].forEach(k => delete db[k]); persistLocal(); cCuerpo(); }
function cCuerpo() { document.body.classList.toggle('cAyu', !!db.rol); document.body.classList.toggle('cLec', db.rol === 'lector'); }
cCuerpo();
const coachCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(16))].map(x => A[x % 32]).join('').replace(/(.{4})(?=.)/g, '$1-'); };
const cClave = () => [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join('');
// un entrenador acepta la invitación con el código que le pasó el principal
async function cUnirme(code) {
  $('#teamErr').textContent = ''; let inf;
  try { inf = await rpc('sl_coach_invite_info', { invite: code }); }
  catch (e) { $('#teamErr').textContent = /no válida/.test(e.message) ? 'Esa invitación no existe o ya venció (dura 7 días y sirve una vez).' : 'Error: ' + e.message; return; }
  const quien = inf.head ? `${inf.head} te invita` : 'Te invitan', como = inf.role === 'lector' ? 'a ver los datos del equipo (sin cambiar nada)' : 'como ayudante';
  if (db.team && !await pregunta('Este teléfono ya sincroniza otros datos. Si te unes, dejará de sincronizarlos (no se borran). ¿Continuar?')) return;
  if (!await pregunta(`${quien} ${como}. ¿Unirte?`, { si: 'Unirme' })) return;
  const nom = (me()?.name || inf.name || '').trim() || (await pedir('Tu nombre (lo verá el entrenador principal)', ''))?.trim(); if (!nom) return;
  const tok = cClave(); let r;
  try { r = await rpc('sl_coach_join', { invite: code, token: tok, name: nom }); }
  catch (e) { $('#teamErr').textContent = 'No se pudo unir: ' + e.message; return; }
  dropUntouchedDefault();
  Object.assign(db, { team: tok, rol: r.role, cid: r.id, chead: r.head || '', cgrps: r.grps ?? null, cname: nom, ro: r.role === 'lector', pushedAt: 0, pulledAt: null }); persistLocal(); cCuerpo();
  if (perf !== 'coach') { localStorage.setItem('saltolab_perfil', 'coach'); applyPerf('coach'); }
  showTeam(); showCoach(); await sync(); renderAthletes(); renderGroups(); refresh();
  $('#teamErr').textContent = r.role === 'lector' ? 'Listo: ya ves los datos del equipo ✓' : 'Listo: ya eres ayudante del equipo ✓';
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 60000);

// --- ventana de equipo ---
function showTeam() {
  $('#teamOff').classList.toggle('hide', !!db.team); $('#teamOn').classList.toggle('hide', !db.team);
  $('#teamShow').textContent = db.team ?? ''; syncState($('#syncState').textContent);
  $('#athLinkName').textContent = athlete().name; $('#athLinkOut').classList.add('hide');
  $('#teamEdit').classList.toggle('hide', !!db.ro || !!db.rol); $('#roNote').classList.toggle('hide', !db.ro || !!db.rol); $('#roShow').classList.add('hide');
  // entrenador invitado: entra con su propia clave, que no se muestra ni se comparte
  $('#teamCodeBox').classList.toggle('hide', !!db.rol); $('#teamCopy').classList.toggle('hide', !!db.rol); $('#teamRolNote').classList.toggle('hide', !db.rol);
  if (db.rol) $('#teamRolNote').textContent = T(db.rol === 'lector' ? 'Entras para ver los datos con tu propia clave: no necesitas código.' : 'Entras como ayudante con tu propia clave: no necesitas código.') + (db.chead ? ' ' + T(`Entrenador principal: ${db.chead}.`) : '');
  $('#teamLeave').textContent = T(db.rol ? 'Salir del equipo' : 'Dejar de sincronizar este teléfono');
}
function newCode() {   // 12 caracteres sin letras confusas (≈60 bits)
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(12));
  return [...b].map(x => A[x % 32]).join('').replace(/(.{4})(?=.)/g, '$1-');
}
// al entrar a un equipo: el «Atleta 1» vacío que trae la app nueva no se sube
function dropUntouchedDefault() {
  const a = db.athletes;
  if (a.length === 1 && a[0].name === 'Atleta 1' && !db.jumps.length && !db.sprints.length) db.athletes = [];
}
async function enterTeam(code, create) {
  $('#teamErr').textContent = ''; let ro = false;
  try {
    if (create) await rpc('sl_create_team', { code });
    else await rpc('sl_pull', { code, since: new Date().toISOString() });   // comprueba que el código existe
  } catch (e) {
    if (!create && /no encontrado/.test(e.message)) try { await rpc('sl_ro_pull', { token: code, since: new Date().toISOString() }); ro = true; } catch {}
    if (!ro) { $('#teamErr').textContent = /no encontrado/.test(e.message) ? 'Ese código de equipo no existe.' : 'Error: ' + e.message; return; }
  }
  if (!create) dropUntouchedDefault();
  ['rol', 'cid', 'chead', 'cgrps', 'cname'].forEach(k => delete db[k]);
  Object.assign(db, { team: code, ro, pushedAt: 0, pulledAt: null }); persistLocal(); cCuerpo();
  showTeam(); await sync(); renderAthletes(); refresh();
}
$('#teamBtn').onclick = () => { $('#teamErr').textContent = ''; showTeam(); showCoach(); renderGroups(); $('#teamDlg').showModal(); };
$('#teamClose').onclick = () => $('#teamDlg').close();
$('#teamCreate').onclick = () => enterTeam(newCode(), true);
$('#teamJoin').onclick = () => {
  const code = $('#teamCode').value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{4})(?=.)/g, '$1-');
  if (code.length === 19) return cUnirme(code);   // invitación de entrenador: 16 letras o números
  if (code.length !== 14) return $('#teamErr').textContent = 'El código tiene 12 letras o números (XXXX-XXXX-XXXX), o 16 si es una invitación de entrenador.';
  enterTeam(code, false);
};
$('#teamCopy').onclick = () => navigator.clipboard?.writeText(db.team).then(() => $('#teamCopy').textContent = 'Copiado ✓');
$('#teamSync').onclick = sync;
$('#teamLeave').onclick = async () => {
  if (db.rol) return $('#coSalir').onclick();
  if (!await pregunta('Este teléfono dejará de sincronizar. Los datos que ya tiene se quedan aquí. ¿Continuar?')) return;
  Object.assign(db, { team: null, ro: false, pushedAt: null, pulledAt: null, syncedAt: null }); persistLocal(); showTeam(); syncState('Sin sincronizar');
};
// ======================= herramientas del entrenador =======================
const SORT_DESC = (x, y) => x.date < y.date ? 1 : -1;
const lastOf = (list, f) => list.filter(f).sort(SORT_DESC)[0];
const WEEK = 6048e5;
// rigidez vertical por saltitos (Dalleau et al. 2004), en N/m; tf y tc en segundos
CALC.stiffness = (kg, tf, tc) => kg * Math.PI * (tf + tc) / (tc ** 2 * ((tf + tc) / Math.PI - tc / 4));
CALC.refLevel = (x, th, up) => th.filter(t => up ? x >= t : x <= t).length;   // 0 bajo … 3 élite
CALC.round25 = kg => Math.round(kg / 2.5) * 2.5;

// --- lesiones ---
const INJ_ZONES = ['Tobillo', 'Pie', 'Rodilla', 'Isquiotibiales', 'Cuádriceps', 'Gemelo / Aquiles', 'Aductores', 'Cadera / ingle', 'Lumbar', 'Hombro', 'Codo / muñeca', 'Cabeza', 'Otra'];
$('#iZone').innerHTML = INJ_ZONES.map(z => `<option>${z}</option>`).join('');
$('#iDate').value = dayKey(Date.now());
const injActive = x => !x.alta && Date.parse(x.date) + x.days * 864e5 > Date.now();   // con el alta dada deja de estar activa
const acwrAt = (aid, t) => CALC.acwr(dailyLoads(db.sessions.filter(s => s.athlete === aid), 28, t)).ratio;
$('#iSave').onclick = () => {
  const day = $('#iDate').value, days = parseInt($('#iDays').value);
  if (!day || !(days >= 0)) return $('#iMsg').textContent = 'Escribe la fecha y los días de baja estimados.';
  db.injuries.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date(day + 'T12:00').toISOString(), zone: $('#iZone').value,
    side: $('#iSide').value, sev: +$('#iSev').value, days, note: $('#iNote').value.trim().slice(0, 120) });
  $('#iNote').value = $('#iDays').value = ''; $('#iMsg').textContent = 'Lesión guardada ✓'; persist(); refresh();
};
function renderExtraHist(a, del) {
  const SEV = ['', 'leve', 'moderada', 'grave'], withI = list => list.map((x, i) => ({ ...x, i })).filter(x => x.athlete === a.id).sort(SORT_DESC);
  $('#iHist').innerHTML = withI(db.injuries).map(x => {
    const r = acwrAt(a.id, Date.parse(x.date)), back = new Date(Date.parse(x.date) + x.days * 864e5).toLocaleDateString();
    return `<tr><td>${new Date(x.date).toLocaleDateString()}</td><td>${esc(x.zone)}${x.side !== '—' ? ' ' + esc(x.side).toLowerCase() : ''} · ${SEV[x.sev] ?? ''}${x.note ? `<br><span class="mut">${esc(x.note)}</span>` : ''}</td>
      <td>${x.days} d</td><td>${injActive(x) ? `<span class="badge lv0">Activa</span> <span class="mut">vuelve ~${back}</span>` : '<span class="badge lv2">Alta</span>'}</td>
      <td>${isFinite(r) ? fx(r, 2) + (r > 1.5 ? ' <svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>carga muy alta' : r > 1.3 ? ' <svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>' : '') : '—'}</td><td>${del('injuries', x.i)}</td></tr>`;
  }).join('') || '<tr><td colspan="6" class="mut">Sin lesiones registradas</td></tr>';
  $('#hHist').innerHTML = withI(db.tests).filter(x => x.test === 'broad' || x.test === 'triple').slice(0, 10)
    .map(x => `<tr><td>${new Date(x.date).toLocaleDateString()}</td><td>${testName(x)}</td>${testCells(x)}<td>${del('tests', x.i)}</td></tr>`).join('')
    || '<tr><td colspan="5" class="mut">Sin saltos guardados</td></tr>';
  const row = x => `<tr><td>${new Date(x.date).toLocaleDateString()}</td><td>${testName(x)}</td>${testCells(x)}<td>${del('tests', x.i)}</td></tr>`;
  $('#dcHist').innerHTML = withI(db.tests).filter(x => x.test === 'disc').slice(0, 10).map(row).join('') || '<tr><td colspan="5" class="mut">Sin registros</td></tr>';
  $('#cpHist').innerHTML = withI(db.tests).filter(x => x.test === 'cop' || x.test === 'slb').slice(0, 10).map(row).join('') || '<tr><td colspan="5" class="mut">Sin registros</td></tr>';
  $('#brHist').innerHTML = withI(db.tests).filter(x => x.test === 'bronco').slice(0, 10).map(row).join('') || '<tr><td colspan="5" class="mut">Sin registros</td></tr>';
  $('#yHist').innerHTML = withI(db.tests).filter(x => x.test === 'ybal').slice(0, 8).map(row).join('') || '<tr><td colspan="5" class="mut">Sin registros</td></tr>';
  $('#mobHist').innerHTML = withI(db.tests).filter(x => x.test === 'mob').slice(0, 10).map(row).join('') || '<tr><td colspan="5" class="mut">Sin registros</td></tr>';
  $('#gpHist').innerHTML = withI(db.tests).filter(x => ['grip', 'nav', 'ift'].includes(x.test)).slice(0, 10).map(row).join('') || '<tr><td colspan="5" class="mut">Sin registros</td></tr>';
  $('#hrvHist').innerHTML = withI(db.tests).filter(x => x.test === 'hrv').slice(0, 14).map(row).join('') || '<tr><td colspan="5" class="mut">Sin registros</td></tr>';
  $('#lsHist').innerHTML = withI(db.tests).filter(x => x.test === 'less' || x.test === 'tuck').slice(0, 10).map(row).join('') || '<tr><td colspan="5" class="mut">Sin valoraciones</td></tr>';
  $('#rtsHist').innerHTML = withI(db.tests).filter(x => x.test === 'hop' || x.test === 'triple').slice(0, 12).map(row).join('') || '<tr><td colspan="5" class="mut">Sin tests guardados</td></tr>';
  $('#noteList').innerHTML = withI(db.notes).slice(0, 20).map(x => `<tr><td style="white-space:nowrap">${new Date(x.date).toLocaleDateString()}</td><td>${x.ref ? `<span class="mut">Sobre el ${refDesc(x.ref)}:</span> ` : ''}${esc(x.text)}</td><td>${del('notes', x.i)}</td></tr>`).join('')
    || '<tr><td class="mut">Sin notas para este atleta</td></tr>';
  const td = dayKey(Date.now());
  $('#evList').innerHTML = db.events.map((x, i) => ({ ...x, i })).filter(x => dayKey(x.end) >= td).sort((p, q) => p.date < q.date ? -1 : 1)
    .map(x => `<tr><td>${evDates(x)}</td><td>${esc(x.type)}</td><td>${esc(x.name)}</td><td>${del('events', x.i)}</td></tr>`).join('') || '<tr><td colspan="4" class="mut">Sin eventos próximos</td></tr>';
}

// --- salto horizontal y triple salto ---
const pushTest = o => { db.tests.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), ...o }); persist(); refresh(); };
$('#hBroadSave').onclick = () => { const v = nv('#hBroad'); if (!v) return $('#hTxt').textContent = 'Escribe la distancia.'; $('#hBroad').value = ''; pushTest({ test: 'broad', dist: v }); };
$('#hTriSave').onclick = () => { const l = nv('#hTriL'), r = nv('#hTriR'); if (!l || !r) return $('#hTxt').textContent = 'Escribe las dos piernas.';
  $('#hTriL').value = $('#hTriR').value = ''; pushTest({ test: 'triple', left: l, right: r }); };

// --- pruebas de campo: lanzamiento de disco, Copenhagen, puente a una pierna y Test Bronco ---
const vIn = id => { const s = $(id).value.trim(); return s === '' ? NaN : +s; };   // acepta 0 (p. ej. 0 aciertos)
$('#dcSave').onclick = () => {
  const b = nv('#dcB'), f = nv('#dcF'), pb = vIn('#dcPB'), pf = vIn('#dcPF'), pd = nv('#dcPD');
  if (!b || !f) return $('#dcTxt').textContent = 'Escribe la mejor distancia de revés y de derecho.';
  if ([pb, pf].some(p => !isNaN(p) && !(Number.isInteger(p) && p >= 0 && p <= 10))) return $('#dcTxt').textContent = 'La precisión va de 0 a 10 aciertos.';
  const o = { test: 'disc', left: b, right: f };
  if (!isNaN(pb)) o.pb = pb; if (!isNaN(pf)) o.pf = pf; if ((o.pb ?? o.pf) != null && pd) o.d = pd;
  ['#dcB', '#dcF', '#dcPB', '#dcPF'].forEach(id => $(id).value = ''); $('#dcTxt').textContent = ''; pushTest(o);
};
const sidesSave = (test, l, r, msg, extra = {}) => {
  const L = vIn(l), R = vIn(r);
  if (!(L >= 0 && R >= 0 && L + R > 0)) return $('#cpTxt').textContent = msg;
  $(l).value = $(r).value = ''; $('#cpTxt').textContent = ''; pushTest({ test, left: L, right: R, ...extra });
};
$('#cpSave').onclick = () => sidesSave('cop', '#cpL', '#cpR', 'Escribe los segundos de cada lado.', { n: +$('#cpLev').value === 2 ? 2 : 1 });
$('#sbSave').onclick = () => sidesSave('slb', '#sbL', '#sbR', 'Escribe las repeticiones de cada pierna.');
$('#brSave').onclick = () => {
  const m = vIn('#brM'), s = vIn('#brS'), t = (m || 0) * 60 + (s || 0);
  if (!(m >= 0) || (s && !(s >= 0 && s < 60)) || !(t >= 120 && t <= 1800)) return $('#brTxt').textContent = 'Escribe el tiempo total en minutos y segundos (entre 2 y 30 minutos).';
  $('#brM').value = $('#brS').value = ''; $('#brTxt').textContent = ''; pushTest({ test: 'bronco', t });
};
function calcField() {
  const a = athlete(), T = db.tests.filter(x => x.athlete === a.id);
  const dc = lastOf(T, x => x.test === 'disc'), cp = lastOf(T, x => x.test === 'cop'), sb = lastOf(T, x => x.test === 'slb'), br = T.filter(x => x.test === 'bronco').sort(SORT_DESC);
  const asym = (l, r) => { const p = asymPct(l, r); return fx(p, 1, '%') + (p < 10 ? ' · aceptable' : p <= 15 ? ' · moderada' : ' · alta') + (l === r ? '' : ` · más débil la ${l < r ? 'izquierda' : 'derecha'}`); };
  $('#oDcB').textContent = dc ? fx(dc.left, 0, 'm') + (dc.pb != null ? ` · ${dc.pb}/10` : '') : '—';
  $('#oDcF').textContent = dc ? fx(dc.right, 0, 'm') + (dc.pf != null ? ` · ${dc.pf}/10` : '') : '—';
  $('#oDcAs').textContent = dc ? `${fx(dc.right / dc.left * 100, 0, '%')} del revés` : '—';
  $('#oCpAs').textContent = cp ? asym(cp.left, cp.right) : '—';
  $('#oSbAs').textContent = sb ? asym(sb.left, sb.right) : '—';
  $('#oBrT').textContent = br[0] ? mmss(Math.round(br[0].t)) : '—';
  $('#oBrV').textContent = br[0] ? fx(4320 / br[0].t, 1, 'km/h') : '—';
  const dt = br[1] ? Math.round(br[0].t - br[1].t) : NaN;
  $('#oBrD').textContent = !isFinite(dt) ? '—' : dt === 0 ? 'igual' : `${dt < 0 ? '−' : '+'}${mmss(Math.abs(dt))} · ${dt < 0 ? 'mejor' : 'peor'}`;
}

// --- suplementos con evidencia: la sección completa está en supl.js (dosis por peso, días de entreno y descanso, seguridad) ---
function renderSup() { if (typeof supDibuja === 'function') supDibuja(); }
// --- sueño: horas de los últimos 7 días frente a lo recomendado (Walsh 2021; adolescentes 8–10 h, Paruthi 2016) ---
function renderSleep(a) {
  const H = db.wellness.filter(w => w.athlete === a.id && w.hrs && Date.now() - Date.parse(w.date) < 7 * 864e5).map(w => w.hrs), mn = a.age && a.age < 18 ? 8 : 7, low = H.filter(h => h < mn).length;
  $('#oWSleep').innerHTML = !H.length ? '' : `Sueño de los últimos 7 días: ${fx(mean(H), 1, 'h')} de media (${H.length} ${H.length === 1 ? 'noche' : 'noches'}).` + (low >= 3 ? ` <svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>${low} noches con menos de ${mn} h: dormir poco varios días seguidos baja el rendimiento y sube el riesgo de lesión; intenta acostarte antes.` : '');
}
// --- calentamiento preventivo (basado en el FIFA 11+) con temporizador ---
const WU = [['Trote en línea recta', 60], ['Trote abriendo la cadera', 60], ['Trote cerrando la cadera', 60], ['Trote rodeando al compañero', 60], ['Trote con saltos y contacto de hombros', 60], ['Carrera rápida adelante y atrás', 60],
  ['Plancha frontal', 60], ['Plancha lateral (30 s por lado)', 60], ['Nórdicos de isquios (3–5 repeticiones lentas)', 60], ['Equilibrio a una pierna (30 s por pierna)', 60], ['Sentadillas, rodillas en línea con los pies', 60],
  ['Saltos verticales con caída suave', 60], ['Saltos laterales a una pierna', 60], ['Saltos y caída en 2 tiempos, sin que la rodilla se meta hacia dentro', 60],
  ['Carrera a ritmo creciente', 60], ['Carrera con zancadas largas', 60], ['Cambios de dirección', 60], ['Carrera suave y respiración', 60]];
$('#wuList').innerHTML = WU.map(([t, d], i) => `<li data-wu="${i}"><img class="wuMini" src="calentamiento/m${i + 1}.webp" alt="" width="160" height="120" loading="lazy" decoding="async"><span>${i + 1}. ${t} <span class="mut">(${d} s)</span></span></li>`).join('');
// foto del ejercicio: la que toca mientras corre el temporizador, o la que se toca en la lista
const wuFoto = i => { if (i < 0) return $('#wuFig').classList.add('hide'); const f = $('#wuFoto'), n = WU[i][0]; if (f.dataset.i !== String(i)) { f.src = `calentamiento/${i + 1}.webp`; f.dataset.i = i; } f.alt = T(n); $('#wuCap').textContent = n; $('#wuFig').classList.remove('hide'); };
$('#wuList').onclick = e => { const li = e.target.closest('[data-wu]'); if (li && WUS.i < 0) wuFoto(+li.dataset.wu); };
const WUS = { i: -1, end: 0, iv: 0, lock: null };
const wuStop = () => { clearInterval(WUS.iv); WUS.lock?.release?.().catch?.(() => {}); WUS.i = -1; $('#wuStep').textContent = $('#wuLeft').textContent = '—'; $$('[data-wu]').forEach(li => li.style.fontWeight = ''); wuFoto(-1); };
$('#wuStop').onclick = wuStop;
$('#wuGo').onclick = async () => {
  wuStop(); WUS.lock = await navigator.wakeLock?.request('screen').catch(() => null); WUS.i = 0; WUS.end = Date.now() + WU[0][1] * 1000; beep(1320, 300);
  WUS.iv = setInterval(() => {
    let left = (WUS.end - Date.now()) / 1000;
    if (left <= 0) { WUS.i++; if (WUS.i >= WU.length) { wuStop(); beep(1320, 600); $('#wuTxt').textContent = '¡Hecho! Guárdalo para llevar la cuenta.'; return; } WUS.end = Date.now() + WU[WUS.i][1] * 1000; left = WU[WUS.i][1]; beep(1320, 250); say?.(WU[WUS.i][0]); }
    else if (Math.ceil(left) === 3 && !WUS.b3) { WUS.b3 = true; beep(880, 120); } if (left > 3.5) WUS.b3 = false;
    $('#wuStep').textContent = `${WUS.i + 1}/${WU.length} · ${WU[WUS.i][0]}`; $('#wuLeft').textContent = `${Math.ceil(left)} s`;
    $$('[data-wu]').forEach(li => li.style.fontWeight = +li.dataset.wu === WUS.i ? '700' : ''); wuFoto(WUS.i);
  }, 250);
};
function wuAdh(a) {
  const wk = id => db.tests.filter(x => x.athlete === id && x.test === 'warm' && Date.now() - Date.parse(x.date) < 7 * 864e5).length, C = crew();
  $('#wuTxt').textContent = `Esta semana: ${wk(a.id)} ${wk(a.id) === 1 ? 'vez' : 'veces'} ${a.name}` + (C.length > 1 ? ` · equipo: ${fx(mean(C.map(x => wk(x.id))), 1)} de media por atleta` : '') + ' (objetivo: 2 o más).';
}
const wuPush = ids => { const d = new Date().toISOString(); ids.forEach(id => db.tests.push({ id: uid(), u: Date.now(), athlete: id, date: d, test: 'warm' })); persist(); refresh(); };
$('#wuSave').onclick = () => wuPush([athlete().id]);
$('#wuSaveT').onclick = async () => { const C = crew(); if (C.length && await pregunta(`¿Guardar el calentamiento para ${C.length} atletas?`)) wuPush(C.map(a => a.id)); };
// --- día de competición: horario hacia atrás desde la hora del partido ---
const BAG = ['Uniforme y uno de repuesto', 'Calzado', 'Rodilleras, canilleras o protecciones', 'Botella de agua', 'Comida y snack conocidos', 'Documento o carné', 'Cinta o vendaje', 'Toalla', 'Medicación personal', 'Cargador del teléfono'];
function renderCd(a) {
  const kg = a?.kg || 70, [h, m] = ($('#cdTime').value || '10:00').split(':').map(Number), t0 = h * 60 + m, at = d => { const x = ((t0 + d) % 1440 + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
  const caf = $('#cdCaf').checked && !(a?.age < 18);
  const P = [[-240, `Bebe ${fx(5 * kg, 0)}–${fx(7 * kg, 0)} ml de agua (5–7 ml/kg) a lo largo de la mañana o la tarde.`],
    [-210, `Comida principal: unos ${fx(2 * kg, 0)} g de carbohidratos (arroz, pasta, pan, arepa, fruta), algo de proteína, poca grasa y fibra. Algo que ya conozcas.`],
    [-60, 'Snack pequeño si tienes hambre (fruta, pan, galletas). Ve al baño.'], ...(caf ? [[-60, `Cafeína: unos ${fx(3 * kg, 0)} mg (3 mg/kg), si ya la has probado en entrenamientos.`]] : []),
    [-45, 'Llega, cámbiate y revisa el material.'], [-30, 'Calentamiento: 15–20 min, los últimos minutos con gestos del deporte a máxima intensidad.'],
    [0, 'Partido. En las pausas, sorbos de agua; si dura más de 1 h, también bebida o gel con carbohidratos (30–60 g por hora).'],
    [60, `Al terminar (en la primera hora): unos ${fx(1 * kg, 0)} g de carbohidratos y ${fx(0.3 * kg, 0)} g de proteína (por ejemplo, leche con cereal o un sándwich), y agua.`]];
  $('#cdPlan').innerHTML = P.map(([d, t]) => `<li><b>${d === 60 ? 'Después' : at(d)}</b> · ${t}</li>`).join('');
  const ck = JSON.parse(localStorage.getItem('saltolab_bag') || '[]');
  $('#cdBag').innerHTML = BAG.map((t, i) => `<label class="chk" style="display:block"><input type="checkbox" data-bag="${i}"${ck.includes(i) ? ' checked' : ''}> ${t}</label>`).join('');
  $$('[data-bag]').forEach(c => c.onchange = () => localStorage.setItem('saltolab_bag', JSON.stringify($$('[data-bag]').filter(x => x.checked).map(x => +x.dataset.bag))));
}
$('#cdTime').oninput = $('#cdCaf').onchange = () => renderCd(athlete());
$('#cdBagReset').onclick = () => { localStorage.removeItem('saltolab_bag'); renderCd(athlete()); };
// --- importar .gpx: duración y distancia (fórmula del haversine) como sesión del atleta ---
const hav = (a, b) => { const R = 6371e3, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r, h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
function gpxParse(txt) {
  const x = new DOMParser().parseFromString(txt, 'application/xml'), num = (q, n) => { const e = q.getElementsByTagNameNS('*', n)[0]; return e ? +e.textContent : null; };
  const Q = [...x.getElementsByTagName('trkpt')].map(q => [Date.parse(q.getElementsByTagName('time')[0]?.textContent), +q.getAttribute('lat'), +q.getAttribute('lon'), num(q, 'ele'), num(q, 'hr'), num(q, 'power'), num(q, 'cad')]).filter(q => isFinite(q[0]));
  if (Q.length < 2) return null;
  const ty = (x.getElementsByTagName('type')[0]?.textContent ?? '').toLowerCase(), t0 = Q[0][0];
  return { t0, P: Q.map(q => [(q[0] - t0) / 1000, ...q.slice(1)]), type: /run|carrera|9/.test(ty) ? 'Carrera' : /cycl|bik|ride|1/.test(ty) ? 'Ciclismo' : /walk|hik/.test(ty) ? 'Caminata' : /swim/.test(ty) ? 'Natación' : 'Actividad' };
}
$('#gpxIn').onchange = async () => {
  const a = athlete(), rpe = +$('#gpxRpe').value, out = [];
  for (const f of $('#gpxIn').files) { const g = gpxParse(await f.text()); if (!g) { out.push(`${f.name}: sin puntos con hora`); continue; }
    const src = 'gpx:' + g.t0; if (db.sessions.some(x => x.athlete === a.id && x.src === src)) { out.push(`${f.name}: ya estaba`); continue; }
    const x = await actSave(g.P, g.type, rpe, src, a, g.t0); out.push(`${g.type} del ${new Date(g.t0).toLocaleDateString()}: ${x.min} min, ${fx(x.km, 2, 'km')}`); }
  $('#gpxIn').value = ''; refresh(); $('#gpxTxt').innerHTML = out.map(esc).join('<br>');
};
// ---------- actividades con GPS: puntos [t (s), lat, lon, altitud, pulso, potencia, cadencia]; la ruta completa se guarda solo en este teléfono (IndexedDB) ----------
const IDB = (() => { let o; const op = () => o ??= new Promise((ok, ko) => { const r = indexedDB.open('impetu', 1); r.onupgradeneeded = () => r.result.createObjectStore('trk'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  const tx = (m, f) => op().then(d => new Promise((ok, ko) => { const q = f(d.transaction('trk', m).objectStore('trk')); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); }));
  return { get: k => tx('readonly', st => st.get(k)), put: (k, v) => tx('readwrite', st => st.put(v, k)) }; })();
const ll = q => [q[1], q[2]], isRide = t => t === 'Ciclismo';
const BE_D = { run: [400, 1000, 1609, 5000, 10000, 21097, 42195], ride: [5000, 10000, 20000, 40000] }, PB_T = [5, 60, 300, 1200];
const beName = D => ({ 400: '400 m', 1609: '1 milla', 21097: 'Media maratón', 42195: 'Maratón' }[D] ?? fx(D / 1000, 0, 'km')), pbName = T => T < 60 ? `${T} s` : `${T / 60} min`;
const hms = x => { x = Math.round(x); const h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), s = String(x % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
const paceTxt = (type, m, sec) => !(m > 0 && sec > 0) ? '—' : isRide(type) ? fx(m / sec * 3.6, 1, 'km/h') : hms(sec / m * 1000) + ' /km';
// TRIMP de Banister (Morton 1990): min × ΔFC × 0,64·e^(1,92·ΔFC) (hombres) o 0,86·e^(1,67·ΔFC) (mujeres), ΔFC = fracción de la FC de reserva
function actAnalyze(P, type, a) {
  const n = P.length, d = [0], rhr = a?.hrr || 60, mhr = a?.hrm || CALC.hrMax(a?.age || 25), [k, b] = a?.sex === 'F' ? [0.86, 1.67] : [0.64, 1.92];
  let mov = 0, trimp = 0, hs = 0, ht = 0, hmax = 0, ws = 0, wt = 0;
  for (let i = 1; i < n; i++) { const dt = P[i][0] - P[i - 1][0], s = dt > 30 ? 0 : hav(ll(P[i - 1]), ll(P[i])); d.push(d[i - 1] + s);   // tras una pausa larga no se suma el salto
    if (dt <= 30 && s / dt > 0.6) mov += dt; const h = P[i][4], w = P[i][5], dc = Math.min(dt, 10);
    if (h > 0) { hs += h * dc; ht += dc; hmax = Math.max(hmax, h); const x = Math.max(0, Math.min(1, (h - rhr) / (mhr - rhr))); trimp += dc / 60 * x * k * Math.exp(b * x); }
    if (w != null) { ws += w * dc; wt += dc; } }
  // desnivel positivo: altitud suavizada (±5 puntos) e histéresis de 4 m para no sumar el ruido del GPS
  const E = P.map((q, i) => { const W = P.slice(Math.max(0, i - 5), i + 6).map(z => z[3]).filter(v => v != null); return W.length ? mean(W) : null; }).filter(v => v != null);
  let up = 0, ref = E[0]; E.forEach(e => { if (e - ref > 4) { up += e - ref; ref = e; } else if (e < ref) ref = e; });
  const at = D => { const j = d.findIndex(v => v >= D); if (j < 1) return null; return P[j - 1][0] + (D - d[j - 1]) / (d[j] - d[j - 1] || 1) * (P[j][0] - P[j - 1][0]); };
  const U = isRide(type) ? 5000 : 1000, splits = []; for (let D = U, t = 0; D <= d.at(-1); D += U) { const tt = at(D), H = P.filter(q => q[0] > t && q[0] <= tt && q[4] > 0).map(q => q[4]); splits.push([Math.round(tt - t), H.length ? Math.round(mean(H)) : null]); t = tt; }
  const be = {}; for (const D of BE_D[isRide(type) ? 'ride' : 'run']) { if (d.at(-1) < D) break; let i = 0, best = Infinity;
    for (let j = 1; j < n; j++) { if (d[j] - d[0] < D) continue; while (d[j] - d[i + 1] >= D) i++; const ts = P[i][0] + (d[j] - D - d[i]) / (d[i + 1] - d[i] || 1) * (P[i + 1][0] - P[i][0]); best = Math.min(best, P[j][0] - ts); }
    if (isFinite(best)) be[D] = Math.round(best); }
  const pb = {}; if (wt) { const C = [0]; for (let i = 1; i < n; i++) C.push(C[i - 1] + (P[i][5] ?? 0) * Math.min(P[i][0] - P[i - 1][0], 10));
    for (const T of PB_T) { let i = 0, best = 0; for (let j = 1; j < n; j++) { while (P[j][0] - P[i + 1][0] >= T) i++; const dt = P[j][0] - P[i][0]; if (dt >= T) best = Math.max(best, (C[j] - C[i]) / dt); } if (best) pb[T] = Math.round(best); } }
  return { d, km: Math.round(d.at(-1) / 10) / 100, mov, el: P.at(-1)[0] - P[0][0], up: Math.round(up), hr: ht ? Math.round(hs / ht) : null, hrMax: hmax || null, trimp: ht ? Math.round(trimp) : null, pw: wt ? Math.round(ws / wt) : null, splits, be, pb };
}
// segmentos: del punto A al punto B (a menos de 25 m) con una distancia recorrida parecida (±15 %)
function segTime(P, d, g) {
  let best = null;
  for (let i = 0; i < P.length; i++) { if (hav(ll(P[i]), g.a) > 25) continue;
    for (let j = i + 1; j < P.length && d[j] - d[i] < 1.15 * g.len; j++) if (d[j] - d[i] > 0.85 * g.len && hav(ll(P[j]), g.b) < 25) { const t = P[j][0] - P[i][0]; if (best == null || t < best) best = t; break; } }
  return best == null ? null : Math.round(best);
}
async function actSave(P, type, rpe, src, a, t0) {
  const A = actAnalyze(P, type, a), min = Math.max(1, Math.round((A.mov || A.el) / 60)), id = uid(), seg = {};
  db.segs.forEach(g => { const t = segTime(P, A.d, g); if (t) seg[g.id] = t; });
  const x = { id, u: Date.now(), athlete: a.id, date: new Date(t0).toISOString(), min, rpe, load: min * rpe, type, km: A.km, up: A.up, hr: A.hr, hrMax: A.hrMax, trimp: A.trimp, pw: A.pw, splits: A.splits, be: A.be, pb: A.pb, seg, src };
  db.sessions.push(x); persist(); sonido('sesion'); await IDB.put(id, { t0, P }).catch(() => {}); return x;
}
function mapSvg(P, H = 340, live) {
  const W = 600, L = P.filter((_, i) => i % Math.ceil(P.length / 1500) === 0 || i === P.length - 1).map(ll), la = L.map(q => q[0]), lo = L.map(q => q[1]);
  const mx = (v, z) => (v + 180) / 360 * 256 * 2 ** z, my = (v, z) => { const r = v * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 256 * 2 ** z; };
  const [a0, a1, o0, o1] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)]; let z = 17;
  while (z > 2 && (mx(o1, z) - mx(o0, z) > W - 40 || my(a0, z) - my(a1, z) > H - 40)) z--;
  const ox = (mx(o1, z) + mx(o0, z) - W) / 2, oy = (my(a0, z) + my(a1, z) - H) / 2, N = 2 ** z; let T = '';
  for (let x = Math.floor(ox / 256); x <= Math.floor((ox + W) / 256); x++) for (let y = Math.max(0, Math.floor(oy / 256)); y <= Math.min(N - 1, Math.floor((oy + H) / 256)); y++)
    T += `<image href="https://tile.openstreetmap.org/${z}/${(x % N + N) % N}/${y}.png" x="${x * 256 - ox}" y="${y * 256 - oy}" width="256.6" height="256.6"/>`;
  const pts = L.map(([a, b]) => `${(mx(b, z) - ox).toFixed(1)},${(my(a, z) - oy).toFixed(1)}`), [s0, s1] = [pts[0].split(','), pts.at(-1).split(',')];
  const OSM = `<rect x="${W - 170}" y="${H - 18}" width="170" height="18" fill="#fff" opacity=".8"/><text x="${W - 6}" y="${H - 5}" font-size="11" text-anchor="end" fill="#333">© OpenStreetMap contributors</text>`;
  if (live) {   // pantalla de grabación: mapa gris oscuro, ruta menta y tu posición al final
    const [cx, cy] = pts.at(-1).split(','), R = L.length > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="#0c1010" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/><polyline points="${pts.join(' ')}" fill="none" stroke="#73e2a7" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${s0[0]}" cy="${s0[1]}" r="6" fill="#0c1010" stroke="#73e2a7" stroke-width="3"/>` : '';
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" style="display:block;background:#202624" role="img" aria-label="${L.length > 1 ? 'Tu ruta' : 'Tu posición'}"><g class="tiles">${T}</g>${R}<circle cx="${cx}" cy="${cy}" r="22" fill="#73e2a7" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="9" fill="#73e2a7" stroke="#fff" stroke-width="3"/>${OSM}</svg>`; }
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;border-radius:10px;background:#dfe7e3" role="img" aria-label="Mapa de la ruta"><g class="tiles">${T}</g>
    <polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pts.join(' ')}" fill="none" stroke="#178a56" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${s0[0]}" cy="${s0[1]}" r="7" fill="#178a56" stroke="#fff" stroke-width="2"/><circle cx="${s1[0]}" cy="${s1[1]}" r="7" fill="#0c1010" stroke="#fff" stroke-width="2"/>
    ${OSM}</svg>`;
}
// redibuja el mapa en vivo sin parpadeo: las teselas que ya estaban se mueven en vez de volver a cargarse
function mapLive(html) {
  const box = $('#acMap'), old = box.querySelector('svg'); if (!old) return box.innerHTML = html;
  const t = document.createElement('div'); t.innerHTML = html; const nw = t.firstElementChild, keep = new Map([...old.querySelectorAll('image')].map(i => [i.getAttribute('href'), i]));
  nw.querySelectorAll('image').forEach(i => { const o = keep.get(i.getAttribute('href')); if (o) { o.setAttribute('x', i.getAttribute('x')); o.setAttribute('y', i.getAttribute('y')); i.replaceWith(o); } });
  box.replaceChildren(nw);
}
// ---------- grabación ----------
const REC = { P: [], on: false, pause: false };
const NATIVE = !!window.Capacitor?.isNativePlatform?.(), BGEO = NATIVE ? Capacitor.Plugins?.BackgroundGeolocation ?? null : null;
const bleFresh = k => Date.now() - (REC[k + 'T'] ?? 0) < 5000 ? REC[k] : null;
function acShow() {
  const P = REC.P, ty = REC.type ?? $('#acType').value, h = bleFresh('hr'), w = bleFresh('pw');
  $('#acH').textContent = h ? fx(h, 0, 'lpm') : '—'; $('#acW').textContent = w != null ? `${fx(w, 0, 'W')}${bleFresh('cad') ? ` · ${bleFresh('cad')} rpm` : ''}` : '—';
  if (!REC.on) return; $('#acT').textContent = hms((Date.now() - REC.t0) / 1000 - REC.paused - (REC.pause ? (Date.now() - REC.ps) / 1000 : 0));   // el reloj se detiene en la pausa (la barra de arriba dice «En pausa»)
  if (P.length < 2) { if (!glUpd() && REC.cur && (!REC.mapT || Date.now() - REC.mapT > 4000)) { REC.mapT = Date.now(); mapLive(mapSvg([[0, ...REC.cur]], recMapH(), true)); } return; }
  const A = actAnalyze(P, ty, athlete()), L = P.filter(q => q[0] > P.at(-1)[0] - 30), i0 = P.indexOf(L[0]);
  $('#acD').textContent = fx(A.km, 2, 'km'); $('#acA').textContent = paceTxt(ty, A.d.at(-1), A.mov); $('#acU').textContent = P.some(q => q[3] != null) ? fx(A.up, 0, 'm') : '—';
  $('#acP').textContent = paceTxt(ty, A.d.at(-1) - A.d[i0], P.at(-1)[0] - L[0][0]);
  if (!glUpd() && (!REC.mapT || Date.now() - REC.mapT > (recOpenNow() ? 5000 : 15000))) { REC.mapT = Date.now(); mapLive(mapSvg(P, recMapH(), true)); }
}
$('#acRhr').onchange = $('#acMhr').onchange = () => { const a = athlete(), r = nv('#acRhr'), m = nv('#acMhr'); if (r) a.hrr = r; else delete a.hrr; if (m) a.hrm = m; else delete a.hrm; a.u = Date.now(); persist(); };
$('#acGo').onclick = async () => {
  if (!BGEO && !navigator.geolocation) return alert('Este teléfono o navegador no da la ubicación.');
  if (!REC.on && BLE && !(await BLE.isLocationEnabled().catch(() => ({ value: true }))).value) {   // la ubicación del teléfono (no el permiso) está apagada
    if (await pregunta('La ubicación del teléfono está apagada. ¿Abrir los ajustes para encenderla?')) BLE.openLocationSettings(); return; }
  if (REC.on) return acResume(false);
  preStop(); Object.assign(REC, { P: [], on: true, pause: false, paused: 0, t0: Date.now(), type: $('#acType').value, gap: false, mapT: 0, dist: 0, kmN: 0, kT: 0, auto: $('#acAuto').checked, autoP: false, anc: null, cur: PRE.last, laps: [] });
  const onPos = (c, ts) => {
    REC.cur = [+c.latitude.toFixed(6), +c.longitude.toFixed(6)];   // posición actual (también en pausa) para el punto del mapa
    if (REC.auto && c.accuracy <= 20) { const p = [c.latitude, c.longitude];   // pausa automática: sin avanzar 8 m en 10 s se pausa; al alejarse 20 m sigue sola
      if (!REC.anc || hav(REC.anc, p) > (REC.pause ? 20 : 8)) { REC.anc = p; REC.ancT = ts; if (REC.pause && REC.autoP) acResume(true); }
      else if (!REC.pause && ts - REC.ancT > 10000) acPauseNow(true); }
    if (!REC.pause) recGps(c.accuracy);
    if (REC.pause || c.accuracy > 25) return;
    const q = [(ts - REC.t0) / 1000, +c.latitude.toFixed(6), +c.longitude.toFixed(6), c.altitude == null ? null : Math.round(c.altitude * 10) / 10, bleFresh('hr'), bleFresh('pw'), bleFresh('cad')], L = REC.P.at(-1);
    if (L && !REC.gap) { const s = hav(ll(L), ll(q)), dt = q[0] - L[0]; if (dt <= 0 || s / dt > 25 || (s < 3 && dt < 10)) return; }   // quieto (menos de 3 m) o salto del GPS
    if (REC.gap && L) q[0] = Math.max(q[0], L[0] + 31);   // marca la pausa para no sumar la distancia del salto
    const wasGap = REC.gap; REC.gap = false; REC.P.push(q);
    if (L && !wasGap) REC.dist += hav(ll(L), ll(q));
    const U = isRide(REC.type) ? 5000 : 1000, k = Math.floor(REC.dist / U);
    if (k > REC.kmN) { const el = (ts - REC.t0) / 1000 - REC.paused, lap = el - REC.kT; REC.kmN = k; REC.kT = el; beep(990, 200);
      acSay(`${k * U / 1000} ${k * U === 1000 ? 'kilómetro' : 'kilómetros'}. Tiempo ${hmsVoz(el)}. ${isRide(REC.type) ? `Velocidad ${Math.round(U / lap * 3.6)} kilómetros por hora` : `Último kilómetro en ${hmsVoz(lap)}`}${bleFresh('hr') ? `. Pulso ${bleFresh('hr')}` : ''}.`); }
  };
  if (BGEO) {   // app nativa: sigue grabando con la pantalla apagada (aviso fijo en la barra de notificaciones)
    REC.bg = await BGEO.addWatcher({ backgroundTitle: 'Ímpetu está grabando tu actividad', backgroundMessage: 'Toca para volver a la app.', requestPermissions: true, stale: false, distanceFilter: 0 },
      async (l, e) => { if (e) { const off = /disabled/i.test(e.message);   // el plugin usa NOT_AUTHORIZED también cuando la ubicación del teléfono está apagada
        $('#acDev').textContent = 'GPS: ' + (off ? 'la ubicación del teléfono está apagada' : e.code === 'NOT_AUTHORIZED' ? 'falta el permiso de ubicación' : e.message);
        if (off ? await pregunta('La ubicación del teléfono está apagada. ¿Abrir los ajustes para encenderla?') && BLE : e.code === 'NOT_AUTHORIZED' && await pregunta('Ímpetu no tiene permiso de ubicación. ¿Abrir los ajustes de la app?')) (off ? BLE.openLocationSettings() : BGEO.openSettings()); return; } if (l) onPos(l, l.time); });
  } else {
    REC.lock = await navigator.wakeLock?.request('screen').catch(() => null);
    REC.w = navigator.geolocation.watchPosition(pos => onPos(pos.coords, pos.timestamp), e => $('#acDev').textContent = 'GPS: ' + e.message, { enableHighAccuracy: true, maximumAge: 0 });
  }
  REC.iv = setInterval(() => { acShow(); if (REC.P.length && Date.now() - (REC.sv ?? 0) > 15000) { REC.sv = Date.now(); try { localStorage.setItem('saltolab_rec', JSON.stringify({ t0: REC.t0, type: REC.type, aid: athlete().id, P: REC.P })); } catch {} } }, 1000);
  $('#acGo').textContent = '● Grabando'; $('#acGo').disabled = true; $('#acPause').disabled = $('#acEnd').disabled = false; beep(1320, 300); recSt('rec');
};
function acPauseNow(auto) { if (!REC.on || REC.pause) return; REC.pause = true; REC.autoP = auto; REC.ps = Date.now(); recSt('pause', auto ? 'Pausa automática' : 'En pausa'); $('#acGo').textContent = '▶'; $('#acGo').disabled = false; $('#acPause').disabled = true; beep(660, 250); if (auto) acSay('Pausa automática'); acShow(); }
function acResume(auto) { if (!REC.on || !REC.pause) return; REC.pause = false; recSt('rec'); REC.autoP = false; REC.paused += (Date.now() - REC.ps) / 1000; REC.gap = true; REC.anc = null; $('#acGo').textContent = '● Grabando'; $('#acGo').disabled = true; $('#acPause').disabled = false; beep(1320, 150); if (auto) acSay('Seguimos'); acShow(); }
$('#acPause').onclick = () => acPauseNow(false);
// pantalla de grabación: se abre desde la tarjeta; antes de empezar muestra dónde estás y la calidad de la señal
const recOpenNow = () => !$('#recScr').classList.contains('hide'), recMapH = () => Math.round(600 * Math.max(0.6, $('#recMap').clientHeight / Math.max(1, $('#recMap').clientWidth)));
const AC_IC = { Carrera: '<svg class="ic " aria-hidden="true"><use href="#i-correr"/></svg>', Ciclismo: '<svg class="ic " aria-hidden="true"><use href="#i-bici"/></svg>', Caminata: '<svg class="ic " aria-hidden="true"><use href="#i-caminar"/></svg>' }, PRE = { w: null, last: null, t: 0 };
function recSt(st, msg) { $('#recScr').dataset.st = st; $('#acGo').setAttribute('aria-label', st === 'pause' ? 'Seguir' : 'Empezar'); $('#acGo').textContent = '▶';
  if (msg) { $('#recGpsT').textContent = msg; $('#recGps').className = 'gPau'; }
  $('#recOpen').innerHTML = st === 'idle' ? '▶ Grabar actividad' : st === 'pause' ? '<svg class="ic t" aria-hidden="true"><use href="#i-pausa"/></svg>Actividad en pausa: volver' : '● Grabando: volver a la pantalla'; }
function recGps(acc) { const ok = acc <= 25; $('#recGps').className = ok ? 'gOk' : ''; $('#recGpsT').textContent = ok ? `GPS listo · ±${Math.round(acc)} m` : `Señal GPS débil · ±${Math.round(acc)} m`; }
function preStop() { if (PRE.w != null) { if (BGEO) PRE.w.then(id => id && BGEO.removeWatcher({ id })); else navigator.geolocation?.clearWatch(PRE.w); } PRE.w = null; }
function recShow() {
  $('#recScr').classList.remove('hide'); document.body.style.overflow = 'hidden'; $('#recTypeIc').innerHTML = AC_IC[$('#acType').value];
  if (REC.on) { REC.mapT = 0; GL.map?.resize(); GL.follow = true; acShow(); glInit(); return; }
  recSt('idle'); $('#recGps').className = ''; $('#recGpsT').textContent = 'Buscando señal GPS…'; $('#acT').textContent = '0:00'; ['acD', 'acP', 'acA', 'acU'].forEach(k => $('#' + k).textContent = '—'); acShow();
  if (GL.map) { GL.map.resize(); glUpd(); } else if (PRE.last) mapLive(mapSvg([[0, ...PRE.last]], recMapH(), true)); else $('#acMap').innerHTML = '';
  glInit();
  const preFix = c => { if (REC.on) return preStop(); recGps(c.accuracy); const q = [+c.latitude.toFixed(6), +c.longitude.toFixed(6)];
    if (!PRE.last || Date.now() - PRE.t > 4000) { PRE.last = q; PRE.t = Date.now(); if (!glUpd()) mapLive(mapSvg([[0, ...q]], recMapH(), true)); } };
  if (PRE.w != null) return;
  if (BGEO) PRE.w = Promise.resolve(BGEO.addWatcher({ requestPermissions: false, stale: false, distanceFilter: 0 }, (l, e) => l ? preFix(l) : $('#recGpsT').textContent = 'Buscando señal GPS…')).catch(() => null);   // app de Android: GPS del sistema (sin aviso fijo: solo con la pantalla abierta)
  else if (navigator.geolocation) PRE.w = navigator.geolocation.watchPosition(p => preFix(p.coords), e => { $('#recGpsT').textContent = e.code === 1 ? 'Sin permiso de ubicación' : 'Buscando señal GPS…'; }, { enableHighAccuracy: true, maximumAge: 0 });
}
function recClose() { preStop(); $('#recScr').classList.add('hide'); $('#recSet').classList.add('hide'); document.body.style.overflow = ''; }
$('#recOpen').onclick = recShow;
$('#recBack').onclick = recClose;   // si está grabando, sigue grabando: se vuelve con el botón de la tarjeta
$('#recSetB').onclick = () => { const h = $('#recSet').classList.toggle('hide'); $('#recSetB').setAttribute('aria-expanded', !h); };
$('#recMore').onclick = () => { const b = $('#recScr').classList.toggle('recX'); $('#recMore').setAttribute('aria-expanded', b); };
$('#acType').addEventListener('change', () => { $('#recTypeIc').innerHTML = AC_IC[$('#acType').value]; $('#acPaceL').lastChild.textContent = isRide($('#acType').value) ? 'Velocidad' : 'Ritmo actual'; });
// ---------- mapa de la grabación con MapLibre (código abierto): tipos de mapa, 3D con relieve, capas, mapa de calor propio y ruta cargada ----------
// Si no carga (sin internet la primera vez o sin WebGL) se usa el mapa SVG de siempre.
const GL = { map: null, fail: false, type: localStorage.getItem('saltolab_mapT') || 'std', d3: localStorage.getItem('saltolab_map3d') === '1', poi: localStorage.getItem('saltolab_mapPoi') !== '0',
  bike: localStorage.getItem('saltolab_mapBike') === '1', relief: localStorage.getItem('saltolab_mapRel') === '1', heatOn: localStorage.getItem('saltolab_mapHeat') === '1', heat: null, follow: true, styles: {},
  plan: (() => { try { return JSON.parse(localStorage.getItem('saltolab_plan')); } catch { return null; } })() };
// Satélite: Esri exige cuenta de ArcGIS Location Platform y una clave (gratis hasta 2 millones de imágenes al mes).
// Es una clave pública de navegador, limitada al permiso «Static basemap tiles» y a los dominios de la app. Sin clave no se ofrece.
const ESRI_KEY = 'AAPTaB8RBsAKuPLu9wqeF1d-Xzg..iL0Hk6CZIQKr4ZdVLiOrvdNKszqpOD2s6SWcUtcUiN74PH5nilrLFVlg4M7iSsS_q5rQl4QpOyCoXPRLla88ZPQJf2AElHaWNbmC7wPxDcluz3CgztmvJww2IkVefvePUY3fAUe0oYt2JAjFtFbMHAt7hqqMrLAApyQ2Sc3JhmntXd9_rFmMyQVFXuKKku9BWfUadBehkLEPup9bsxvEQxIk-2mX4RPqAElFANF3EMfODplmq4o3rNCUBs1bAT1_9FdY9aj4';   // caduca el 9/12/2027: crear otra antes en location.arcgis.com
const ESRI = 'https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer';   // World Imagery con clave (el servicio estático no trae la foto)
const MAP_T = { std: ['Estándar', '#dfe8d8'], dark: ['Oscuro', '#2a302e'], ...(ESRI_KEY && { sat: ['Satélite', '#36513a'], hyb: ['Híbrido', 'linear-gradient(135deg,#36513a 55%,#f4d36b 55%)'] }) };
if (!MAP_T[GL.type]) GL.type = 'std';
const SAT = { type: 'raster', tiles: [`${ESRI}/tile/{z}/{y}/{x}?token=${ESRI_KEY}`], tileSize: 256, maxzoom: 19, attribution: 'Powered by Esri' };
const DEM = () => ({ type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 15, attribution: 'Relieve: Mapzen y AWS Open Data' });
const fcLine = C => ({ type: 'FeatureCollection', features: C.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: C } }] : [] });
const fcPt = c => ({ type: 'FeatureCollection', features: c ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [c[1], c[0]] } }] : [] });
const glCur = () => REC.on ? REC.cur : PRE.last;
const glRoute = () => fcLine(REC.on ? REC.P.map(q => [q[2], q[1]]) : []);
async function glStyle() {
  const n = GL.type === 'dark' ? 'dark' : 'liberty', b = structuredClone(GL.styles[n] ??= await fetch('https://tiles.openfreemap.org/styles/' + n).then(r => r.json()));
  let L = GL.type === 'sat' ? [] : GL.type === 'hyb' ? b.layers.filter(l => l.type === 'line' || l.type === 'symbol') : b.layers;
  if (GL.type === 'sat' || GL.type === 'hyb') {
    SAT.cp ??= await fetch(`${ESRI}?f=json&token=${ESRI_KEY}`).then(r => r.json()).then(d => d.copyrightText || '').catch(() => '');   // atribución que pide Esri
    b.sources.sat = { ...SAT, attribution: 'Powered by Esri' + (SAT.cp ? ' | ' + SAT.cp : '') }; delete b.sources.sat.cp; L.unshift({ id: 'sat', type: 'raster', source: 'sat' }); }
  if (!GL.poi) L = L.filter(l => !/^poi/.test(l.id));
  b.sources.dem = DEM(); b.sources.hill = DEM();
  if (GL.relief) { const k = L.findIndex(l => l.type === 'line' || l.type === 'symbol'); L.splice(k < 0 ? L.length : k, 0, { id: 'hill', type: 'hillshade', source: 'hill', paint: { 'hillshade-exaggeration': 0.45 } }); }
  if (GL.bike) L.push({ id: 'bike', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', filter: ['==', ['get', 'subclass'], 'cycleway'], paint: { 'line-color': '#38bdf8', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.5, 17, 4], 'line-dasharray': [2, 1] } });
  Object.assign(b.sources, { heat: { type: 'geojson', data: GL.heatOn && GL.heat || fcLine([]) }, plan: { type: 'geojson', data: fcLine(GL.plan?.c ?? []) }, route: { type: 'geojson', data: glRoute() }, me: { type: 'geojson', data: fcPt(glCur()) } });
  L.push({ id: 'heat', type: 'line', source: 'heat', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#a78bfa', 'line-width': 3, 'line-opacity': 0.35, 'line-blur': 1 } },
    { id: 'plan', type: 'line', source: 'plan', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 4, 'line-opacity': 0.85, 'line-dasharray': [1.5, 1.2] } },
    { id: 'route-c', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0c1010', 'line-width': 9, 'line-opacity': 0.7 } },
    { id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#73e2a7', 'line-width': 5 } },
    { id: 'me-h', type: 'circle', source: 'me', paint: { 'circle-radius': 20, 'circle-color': '#73e2a7', 'circle-opacity': 0.25 } },
    { id: 'me', type: 'circle', source: 'me', paint: { 'circle-radius': 8, 'circle-color': '#73e2a7', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
  return { ...b, layers: L, ...(GL.d3 ? { terrain: { source: 'dem', exaggeration: 1.4 } } : {}) };
}
async function glInit() {
  if (GL.map || GL.fail || GL.busy) return; GL.busy = true;
  try {
    if (!window.__ml) { const k = document.createElement('link'); k.rel = 'stylesheet'; k.href = 'vendor/maplibre/maplibre-gl.css'; document.head.append(k); window.__ml = await import('./vendor/maplibre/maplibre-gl.mjs'); }
    const c = glCur() ?? [4.65, -74.09], box = $('#acMap'); box.innerHTML = '';
    GL.map = new __ml.Map({ container: box, style: await glStyle(), center: [c[1], c[0]], zoom: glCur() ? 16 : 11, pitch: GL.d3 ? 60 : 0, maxPitch: 75, attributionControl: { compact: true } });
    GL.map.on('dragstart', () => GL.follow = false);
    const tag = Object.assign(document.createElement('span'), { className: 'esriTag', textContent: 'Powered by Esri' }); box.append(tag);   // Esri pide este crédito siempre visible
    GL.map.on('styledata', () => { box.querySelector('.maplibregl-compact-show')?.classList.remove('maplibregl-compact-show'); tag.hidden = GL.type !== 'sat' && GL.type !== 'hyb'; });   // el resto de créditos, plegados en el botón «i»
    GL.map.on('error', e => console.warn('mapa', e.error?.message));
    if (GL.heatOn) glHeat();
  } catch (e) { console.warn('mapa', e); GL.fail = true; GL.map = null; } finally { GL.busy = false; }
}
function glUpd() {
  const m = GL.map; if (!m) return false; const c = glCur();
  m.getSource('route')?.setData(glRoute()); m.getSource('me')?.setData(fcPt(c));
  if (c && GL.follow) m.easeTo({ center: [c[1], c[0]], duration: 700, ...(m.getZoom() < 14 ? { zoom: 16 } : {}) });
  return true;
}
async function glRestyle() { if (!GL.map) return; GL.map.setStyle(await glStyle()); }
async function glHeat() {   // todas las rutas guardadas de este atleta (la ruta completa solo está en este teléfono)
  const a = athlete(), L = db.sessions.filter(x => x.athlete === a.id && /^(gps|gpx):/.test(x.src ?? '')).slice(-150), F = [];
  for (const x of L) { const T = await IDB.get(x.id).catch(() => null); if (T?.P?.length > 1) F.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: T.P.filter((_, i) => i % 3 === 0).map(q => [q[2], q[1]]) } }); }
  GL.heat = { type: 'FeatureCollection', features: F }; GL.map?.getSource('heat')?.setData(GL.heatOn ? GL.heat : fcLine([]));
  return F.length;
}
$('#rec3d').setAttribute('aria-pressed', GL.d3);
$('#rec3d').onclick = () => { GL.d3 = !GL.d3; localStorage.setItem('saltolab_map3d', GL.d3 ? '1' : '0'); $('#rec3d').setAttribute('aria-pressed', GL.d3); const m = GL.map; if (!m) return;
  m.setTerrain(GL.d3 ? { source: 'dem', exaggeration: 1.4 } : null); m.easeTo({ pitch: GL.d3 ? 60 : 0, duration: 800 }); };
$('#recCtr').onclick = () => { GL.follow = true; const c = glCur(), m = GL.map; if (m && c) m.easeTo({ center: [c[1], c[0]], zoom: Math.max(16, m.getZoom()), duration: 600 }); };
function mapDlgRender() {
  const btn = (k, on, lbl, bg) => `<button data-mk="${k}" aria-pressed="${on}"><i style="background:${bg}"></i>${lbl}</button>`;
  $('#mapTypes').innerHTML = Object.entries(MAP_T).map(([k, [l, bg]]) => btn('t:' + k, GL.type === k, l, bg)).join('');
  $('#mapHeat').innerHTML = btn('heat', GL.heatOn, 'Personal', 'linear-gradient(135deg,#2a302e 40%,#a78bfa 40% 55%,#2a302e 55%)');
  $('#mapLayers').innerHTML = btn('poi', GL.poi, 'Puntos de interés', '#2a302e radial-gradient(circle at 50% 45%,#f472b6 0 18%,transparent 19%)') + btn('bike', GL.bike, 'Carriles bici', 'repeating-linear-gradient(135deg,#2a302e 0 10px,#38bdf8 10px 14px)') + btn('relief', GL.relief, 'Relieve', 'linear-gradient(160deg,#59605c,#1c201f)');
  $$('#mapDlg [data-mk]').forEach(b => b.onclick = async () => { const k = b.dataset.mk;
    if (k.startsWith('t:')) { GL.type = k.slice(2); localStorage.setItem('saltolab_mapT', GL.type); }
    else if (k === 'heat') { GL.heatOn = !GL.heatOn; localStorage.setItem('saltolab_mapHeat', GL.heatOn ? '1' : '0'); if (GL.heatOn && !GL.heat) { const n = await glHeat(); if (!n) alert('Todavía no hay rutas guardadas en este teléfono para este atleta.'); } }
    else { GL[k] = !GL[k]; localStorage.setItem({ poi: 'saltolab_mapPoi', bike: 'saltolab_mapBike', relief: 'saltolab_mapRel' }[k], GL[k] ? '1' : '0'); }
    mapDlgRender(); glRestyle(); });
}
$('#recLay').onclick = () => { if (GL.fail) return alert('El mapa avanzado necesita internet y un teléfono con WebGL. Se usa el mapa sencillo.'); mapDlgRender(); $('#mapDlg').showModal(); };
$('#mapOk').onclick = () => $('#mapDlg').close();
$('#mapDlg').onclick = e => { if (e.target === $('#mapDlg')) $('#mapDlg').close(); };
// ruta para seguir: un .gpx de una ruta o de una actividad (solo se dibuja; no se guarda como actividad)
const planShow = () => { $('#planTxt').textContent = GL.plan ? `${GL.plan.name} · ${fx(GL.plan.km, 1, 'km')}` : 'Sigue una ruta de un archivo .gpx'; $('#planDel').hidden = !GL.plan; };
$('#planIn').onchange = async () => { const f = $('#planIn').files[0]; $('#planIn').value = ''; if (!f) return;
  const x = new DOMParser().parseFromString(await f.text(), 'application/xml'), C = [...x.querySelectorAll('trkpt, rtept')].map(q => [+q.getAttribute('lon'), +q.getAttribute('lat')]).filter(p => isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[1]) <= 90);
  if (C.length < 2) return alert('Ese archivo no trae una ruta (.gpx con puntos de recorrido).');
  const c = C.filter((_, i) => i % Math.ceil(C.length / 4000) === 0); let km = 0; for (let i = 1; i < C.length; i++) km += hav([C[i - 1][1], C[i - 1][0]], [C[i][1], C[i][0]]) / 1000;
  GL.plan = { name: (x.querySelector('name')?.textContent || f.name.replace(/\.gpx$/i, '')).slice(0, 40), km, c }; try { localStorage.setItem('saltolab_plan', JSON.stringify(GL.plan)); } catch {}
  planShow(); GL.follow = false; GL.map?.getSource('plan')?.setData(fcLine(c));
  if (GL.map) { const lo = c.map(p => p[0]), la = c.map(p => p[1]); GL.map.fitBounds([[Math.min(...lo), Math.min(...la)], [Math.max(...lo), Math.max(...la)]], { padding: 50, duration: 800 }); } };
$('#planDel').onclick = () => { GL.plan = null; localStorage.removeItem('saltolab_plan'); planShow(); GL.map?.getSource('plan')?.setData(fcLine([])); };
planShow();
// vueltas a mano
$('#acLaps').checked = localStorage.getItem('saltolab_acLaps') === '1'; $('#recScr').classList.toggle('laps', $('#acLaps').checked);
$('#acLaps').onchange = () => { localStorage.setItem('saltolab_acLaps', $('#acLaps').checked ? '1' : '0'); $('#recScr').classList.toggle('laps', $('#acLaps').checked); };
$('#acLap').onclick = () => { if (!REC.on || REC.pause) return; const el = (Date.now() - REC.t0) / 1000 - REC.paused, d = REC.dist, L = REC.laps.at(-1) ?? [0, 0]; REC.laps.push([el, d]); beep(880, 150); navigator.vibrate?.(40);
  $('#recGpsT').textContent = `Vuelta ${REC.laps.length} · ${hms(el - L[0])}`; acSay(`Vuelta ${REC.laps.length}. ${hmsVoz(el - L[0])}.`); };
$('#recSens').onclick = $('#recAj').onclick = () => { $('#recSet').classList.remove('hide'); $('#recSetB').setAttribute('aria-expanded', true); $('#recMenu').open = false; };
// avisos por voz de la grabación (independientes de la voz de las pruebas)
const hmsVoz = x => { x = Math.round(x); const h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), s = x % 60; return [h && `${h} ${h === 1 ? 'hora' : 'horas'}`, m && `${m} ${m === 1 ? 'minuto' : 'minutos'}`, (s || !(h || m)) && `${s} segundos`].filter(Boolean).join(' '); };
function acSay(t) { if (!$('#acVoz').checked) return;
  const TTS = NATIVE && Capacitor.Plugins?.TextToSpeech; if (TTS) return TTS.speak({ text: t, lang: 'es-ES', rate: 1.0, queueStrategy: 0 }).catch(() => {});   // la app de Android no trae la voz de la web: usa la del sistema
  if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = 1.05; speechSynthesis.speak(u); }
['acAuto', 'acVoz'].forEach(k => { $('#' + k).checked = localStorage.getItem('saltolab_' + k) === '1'; $('#' + k).onchange = () => { localStorage.setItem('saltolab_' + k, $('#' + k).checked ? '1' : '0'); if (k === 'acAuto' && REC.on) { REC.auto = $('#acAuto').checked; REC.anc = null; } if (k === 'acVoz' && $('#acVoz').checked) acSay('Avisos por voz activados'); }; });
$('#acEnd').onclick = async () => {
  if (!REC.on || !await pregunta('¿Terminar la actividad?')) return;
  if (REC.bg != null) { BGEO.removeWatcher({ id: REC.bg }); REC.bg = null; } else navigator.geolocation.clearWatch(REC.w); clearInterval(REC.iv); REC.lock?.release?.().catch?.(() => {}); REC.on = false; localStorage.removeItem('saltolab_rec');
  $('#acGo').textContent = '▶ Empezar'; $('#acGo').disabled = false; $('#acPause').disabled = $('#acEnd').disabled = true; recSt('idle'); recClose();
  if (REC.P.length < 5) return alert('La actividad es demasiado corta o no hubo señal de GPS: no se guardó.');
  const r = Math.max(0, Math.min(10, Math.round(+(await pedir('¿Qué tan dura fue? RPE de 0 (reposo) a 10 (máximo)', '5', { tipo: 'num' })) || 5)));
  const x = await actSave(REC.P, REC.type, r, 'gps:' + REC.t0, athlete(), REC.t0);
  if (REC.laps.length) { x.laps = REC.laps.map(q => [Math.round(q[0]), Math.round(q[1])]); x.u = Date.now(); persist(); }
  GL.heat = null; refresh(); actOpen(x.id);
};
// actividad sin guardar (el teléfono cerró la app): se ofrece guardarla
{ const v = (() => { try { return JSON.parse(localStorage.getItem('saltolab_rec')); } catch { return null; } })();
  if (v?.P?.length > 4) setTimeout(async () => { const a = db.athletes.find(x => x.id === v.aid); localStorage.removeItem('saltolab_rec');
    if (a && await pregunta(`Hay una actividad de ${a.name} sin guardar (${new Date(v.t0).toLocaleString()}). ¿Guardarla?`)) { await actSave(v.P, v.type, 5, 'gps:' + v.t0, a, v.t0); refresh(); } }, 1500); }
// ---------- Bluetooth: banda de pulso (servicio 0x180D) y potenciómetro (0x1818, con cadencia si la envía) ----------
// en la app nativa (Android) el Web Bluetooth no existe: se usa el plugin @capacitor-community/bluetooth-le, que entrega los datos en hexadecimal
const BLE = NATIVE ? Capacitor.Plugins?.BluetoothLe ?? null : null, bleU = x => `0000${x}-0000-1000-8000-00805f9b34fb`;
const hexDV = h => new DataView(new Uint8Array((String(h).match(/[0-9a-f]{2}/gi) ?? []).map(b => parseInt(b, 16))).buffer);
async function bleConnect(kind) {
  if (!BLE && !navigator.bluetooth) return alert('Este navegador no permite Bluetooth (en iPhone no funciona). Usa Chrome en Android o en el ordenador.');
  const [svc, chr] = kind === 'hr' ? ['heart_rate', 'heart_rate_measurement'] : ['cycling_power', 'cycling_power_measurement'], gone = () => { delete REC['dev' + kind]; bleDev(); };
  try {
    if (BLE) {
      const S = bleU(kind === 'hr' ? '180d' : '1818'), C = bleU(kind === 'hr' ? '2a37' : '2a63');
      await BLE.initialize({}); const dev = await BLE.requestDevice({ services: [S] }), id = dev.deviceId;
      await BLE.addListener(`disconnected|${id}`, gone); await BLE.connect({ deviceId: id });
      await BLE.addListener(`notification|${id}|${S}|${C}`, ev => { bleParse(kind, typeof ev?.value === 'string' ? hexDV(ev.value) : ev.value); acShow(); });
      await BLE.startNotifications({ deviceId: id, service: S, characteristic: C });
      REC['dev' + kind] = dev.name || (kind === 'hr' ? 'banda' : 'potenciómetro'); return bleDev();
    }
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [svc] }] }), ch = await (await (await dev.gatt.connect()).getPrimaryService(svc)).getCharacteristic(chr);
    ch.addEventListener('characteristicvaluechanged', e => { bleParse(kind, e.target.value); acShow(); });
    await ch.startNotifications(); REC['dev' + kind] = dev.name || (kind === 'hr' ? 'banda' : 'potenciómetro');
    dev.addEventListener('gattserverdisconnected', gone); bleDev();
  } catch (e) { if (e.name !== 'NotFoundError' && !/cancel/i.test(e.message)) alert('No se pudo conectar: ' + e.message); }
}
function bleParse(kind, v) {
  if (kind === 'hr') { REC.hr = v.getUint8(0) & 1 ? v.getUint16(1, true) : v.getUint8(1); REC.hrT = Date.now(); return; }
  const f = v.getUint16(0, true); REC.pw = v.getInt16(2, true); REC.pwT = Date.now(); let o = 4; if (f & 1) o += 1; if (f & 4) o += 2; if (f & 16) o += 6;
  if (f & 32) { const rev = v.getUint16(o, true), tt = v.getUint16(o + 2, true), L = REC.crank;
    if (L && tt !== L[1]) { const dr = (rev - L[0] + 65536) % 65536, dt = ((tt - L[1] + 65536) % 65536) / 1024; if (dt > 0 && dr < 10) { REC.cad = Math.round(dr / dt * 60); REC.cadT = Date.now(); } }
    REC.crank = [rev, tt]; }
}
if (NATIVE) { $('#acScr').textContent = 'Puedes apagar la pantalla'; $('#acScr2').textContent = ': la app sigue grabando y lo indica con un aviso en la barra de notificaciones.'; }
const bleDev = () => $('#acDev').innerHTML = [REC.devhr && `<svg class="ic t ar" aria-hidden="true"><use href="#i-corazon"/></svg>${esc(REC.devhr)}`, REC.devpw && `<svg class="ic t au" aria-hidden="true"><use href="#i-rayo"/></svg>${esc(REC.devpw)}`].filter(Boolean).join(' · ') || '';
$('#acHr').onclick = () => bleConnect('hr'); $('#acPw').onclick = () => bleConnect('pw');
// ---------- lista, detalle, mejores marcas, segmentos y forma ----------
const actsOf = id => db.sessions.filter(x => x.athlete === id && x.km != null && /^(gps|gpx):/.test(x.src ?? '')).sort(SORT_DESC);
function renderActs(a) {
  $('#acRhr').value = a.hrr ?? ''; $('#acMhr').value = a.hrm ?? '';
  $('#acList').innerHTML = actsOf(a.id).slice(0, 15).map(x => `<tr data-act="${x.id}" style="cursor:pointer"><td>${new Date(x.date).toLocaleDateString()}</td><td><b>${esc(x.type)}</b></td><td>${fx(x.km, 2, 'km')}</td><td>${hms(x.min * 60)}</td><td>${paceTxt(x.type, x.km * 1000, x.min * 60)}</td><td>${x.hr ? fx(x.hr, 0, 'lpm') : '—'}</td></tr>`).join('')
    || '<tr><td colspan="6" class="mut">Sin actividades. Graba una o importa un .gpx.</td></tr>';
  $$('[data-act]').forEach(r => r.onclick = () => actOpen(r.dataset.act));
  // mejores marcas de todas sus actividades
  const A = actsOf(a.id), best = (k, K) => { const o = {}; A.forEach(x => Object.entries(x[k] ?? {}).forEach(([D, v]) => { if (o[D] == null || (k === 'pb' ? v > o[D][0] : v < o[D][0])) o[D] = [v, x]; })); return o; };
  vacioEn($('#beBox').closest('section'), !A.length && 'be', () => vacio({ ic: 'medalla', t: 'Todavía no hay mejores marcas', p: 'Salen solas de las actividades con GPS: tu mejor 1 km, 5 km o 10 km, y en bici tu mejor potencia.',
    b: [['gps', 'Grabar una actividad']] }));
  const BR = best('be'), BP = best('pb'), runs = Object.entries(BR).filter(([, [, x]]) => !isRide(x.type)), rides = Object.entries(BR).filter(([, [, x]]) => isRide(x.type));
  const tb = (h, rows) => rows.length ? `<h3 style="margin:10px 0 4px">${h}</h3><table><tbody>${rows.join('')}</tbody></table>` : '';
  $('#beBox').innerHTML = (tb('Carrera y caminata', runs.map(([D, [v, x]]) => `<tr><td>${beName(+D)}</td><td><b>${hms(v)}</b></td><td>${paceTxt('Carrera', +D, v)}</td><td class="mut">${new Date(x.date).toLocaleDateString()}</td></tr>`))
    + tb('Bici: distancia', rides.map(([D, [v, x]]) => `<tr><td>${beName(+D)}</td><td><b>${hms(v)}</b></td><td>${paceTxt('Ciclismo', +D, v)}</td><td class="mut">${new Date(x.date).toLocaleDateString()}</td></tr>`))
    + tb('Bici: potencia', Object.entries(BP).map(([T, [v, x]]) => `<tr><td>${pbName(+T)}</td><td><b>${fx(v, 0, 'W')}</b></td><td>${a.kg ? fx(v / a.kg, 2, 'W/kg') : ''}</td><td class="mut">${new Date(x.date).toLocaleDateString()}</td></tr>`))) || '<p class="mut">Aún no hay actividades con GPS.</p>';
  // segmentos: mejor tiempo de cada atleta del equipo
  const C = [a, ...crew().filter(x => x.id !== a.id)];
  $('#segBox').innerHTML = db.segs.map(g => { const R = C.map(p => { const T = db.sessions.filter(x => x.athlete === p.id && x.seg?.[g.id]).map(x => x.seg[g.id]); return T.length ? [p, Math.min(...T)] : null; }).filter(Boolean).sort((x, y) => x[1] - y[1]);
    return `<h3 style="margin:12px 0 4px"><svg class="ic t" aria-hidden="true"><use href="#i-pin"/></svg>${esc(g.name)} <span class="mut" style="font-weight:400">(${fx(g.len / 1000, 2, 'km')})</span> <button data-segdel="${g.id}" style="padding:2px 8px" aria-label="Borrar segmento">✕</button></h3>`
      + (R.length ? `<ol style="margin:0;padding-left:22px">${R.map(([p, t]) => `<li>${p.id === a.id ? '<b>' : ''}${esc(p.name)}${p.id === a.id ? '</b>' : ''}: ${hms(t)} · ${paceTxt(g.type, g.len, t)}</li>`).join('')}</ol>` : '<p class="mut" style="margin:0">Nadie lo ha recorrido todavía.</p>'); }).join('');
  $$('[data-segdel]').forEach(b => b.onclick = async () => { if (!await pregunta('¿Borrar este segmento?')) return; const id = b.dataset.segdel; db.segs = db.segs.filter(g => g.id !== id); db.deleted.push({ id, kind: 'seg', u: Date.now() }); db.sessions.forEach(x => { if (x.seg?.[id]) { delete x.seg[id]; x.u = Date.now(); } }); persist(); refresh(); });
  ffRender(a); renderFeed(); renderGoals(a);
}
async function actOpen(id) {
  const x = db.sessions.find(y => y.id === id); if (!x) return; const T = await IDB.get(id).catch(() => null), a = db.athletes.find(y => y.id === x.athlete), U = isRide(x.type) ? 5 : 1;
  $('#lvBody').innerHTML = `<h2>${esc(x.type)} · ${new Date(x.date).toLocaleString()}</h2>${T ? mapSvg(T.P) : '<p class="mut">La ruta está guardada en el teléfono donde se grabó.</p>'}
    <div class="stats s3"><div>Distancia<b>${fx(x.km, 2, 'km')}</b></div><div>Tiempo en movimiento<b>${hms(x.min * 60)}</b></div><div>${isRide(x.type) ? 'Velocidad' : 'Ritmo'}<b>${paceTxt(x.type, x.km * 1000, x.min * 60)}</b></div></div>
      <dl class="kv"><div>Desnivel +<b>${x.up != null ? fx(x.up, 0, 'm') : '—'}</b></div><div>Pulso medio<b>${x.hr ? fx(x.hr, 0, 'lpm') : '—'}</b></div><div>Esfuerzo (TRIMP)<b>${x.trimp ?? '—'}</b></div>${x.pw ? `<div>Potencia media<b>${fx(x.pw, 0, 'W')}</b></div>` : ''}<div>Carga (min × RPE)<b>${x.load}</b></div></dl>
    ${T ? actCharts(T.P, x, a) : ''}${splitBars(x)}
    ${x.splits?.length ? `<h3 style="margin:12px 0 4px">Parciales cada ${U} km</h3><table><thead><tr><th>Km</th><th>Tiempo</th><th>${isRide(x.type) ? 'Velocidad' : 'Ritmo'}</th><th>Pulso</th></tr></thead><tbody>${x.splits.map(([t, h], i) => `<tr><td>${(i + 1) * U}</td><td>${hms(t)}</td><td>${paceTxt(x.type, U * 1000, t)}</td><td>${h ?? '—'}</td></tr>`).join('')}</tbody></table>` : ''}
    ${x.laps?.length ? `<h3 style="margin:12px 0 4px">Vueltas marcadas</h3><table><thead><tr><th>Vuelta</th><th>Tiempo</th><th>Distancia</th><th>${isRide(x.type) ? 'Velocidad' : 'Ritmo'}</th></tr></thead><tbody>${x.laps.map((q, i, L) => { const t = q[0] - (L[i - 1]?.[0] ?? 0), d = q[1] - (L[i - 1]?.[1] ?? 0); return `<tr><td>${i + 1}</td><td>${hms(t)}</td><td>${fx(d / 1000, 2, 'km')}</td><td>${d > 20 ? paceTxt(x.type, d, t) : '—'}</td></tr>`; }).join('')}</tbody></table>` : ''}
    ${Object.keys(x.be ?? {}).length ? `<h3 style="margin:12px 0 4px">Mejores esfuerzos</h3><p style="margin:0">${Object.entries(x.be).map(([D, v]) => `${beName(+D)}: <b>${hms(v)}</b>`).join(' · ')}</p>` : ''}
    ${T ? `<h3 style="margin:12px 0 4px">Crear un segmento con un tramo de esta ruta</h3><div class="row" style="margin-top:0"><label>Desde (km)<input type="number" id="sgA" step="0.1" min="0" value="0" style="width:80px"></label><label>Hasta (km)<input type="number" id="sgB" step="0.1" min="0" value="${fx(Math.min(x.km, 1), 1).replace(',', '.')}" style="width:80px"></label><label class="wide">Nombre<input id="sgN" maxlength="40" placeholder="ej. Subida al parque"></label><button id="sgGo">Crear</button></div>` : ''}`;
  $('#lvDlg').showModal();
  $('#sgGo')?.addEventListener('click', async () => {
    const A = actAnalyze(T.P, x.type, a), ka = nv('#sgA') * 1000 || 0, kb = nv('#sgB') * 1000, ia = A.d.findIndex(v => v >= ka), ib = A.d.findIndex(v => v >= kb);
    if (!(ib > ia && ia >= 0) || A.d[ib] - A.d[ia] < 100) return alert('Elige un tramo de al menos 100 m dentro de la ruta.');
    const g = { id: uid(), u: Date.now(), name: $('#sgN').value.trim().slice(0, 40) || `Segmento ${db.segs.length + 1}`, a: ll(T.P[ia]), b: ll(T.P[ib]), len: Math.round(A.d[ib] - A.d[ia]), type: x.type }; db.segs.push(g);
    for (const y of db.sessions.filter(y => /^(gps|gpx):/.test(y.src ?? ''))) { const Ty = y.id === x.id ? T : await IDB.get(y.id).catch(() => null); if (!Ty) continue;
      const t = segTime(Ty.P, actAnalyze(Ty.P, y.type, a).d, g); if (t) { (y.seg ??= {})[g.id] = t; y.u = Date.now(); } }
    persist(); $('#lvDlg').close(); refresh(); alert(`Segmento «${g.name}» creado (${fx(g.len / 1000, 2, 'km')}).`);
  });
}
// gráficas de la actividad: ritmo (o velocidad), pulso y altura a lo largo de la distancia, y tiempo en cada zona de pulso
function actChart(X, Y, col, lbl, fmt) {
  const pts = X.map((x, i) => [x, Y[i]]).filter(p => p[1] != null && isFinite(p[1])); if (pts.length < 5) return '';
  const ys = pts.map(p => p[1]).sort((a, b) => a - b), lo = ys[Math.floor(ys.length * 0.02)], hi = ys[Math.ceil(ys.length * 0.98) - 1], r = hi - lo || 1;   // sin los extremos del GPS
  const W = 600, H = 130, x0 = pts[0][0], x1 = pts.at(-1)[0], px = x => 4 + (x - x0) / (x1 - x0 || 1) * (W - 8), py = y => 8 + (1 - (Math.min(hi, Math.max(lo, y)) - lo) / r) * (H - 28);
  const st = Math.ceil(pts.length / 600), L = pts.filter((_, i) => i % st === 0).map(p => `${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(' ');
  return `<h3 style="margin:12px 0 2px;font-size:15px">${lbl} <span class="mut" style="font-weight:400">${fmt(lo)} – ${fmt(hi)}</span></h3><svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img" aria-label="${lbl} a lo largo del recorrido"><polygon points="${px(x0).toFixed(1)},${H - 20} ${L} ${px(x1).toFixed(1)},${H - 20}" fill="${col}" fill-opacity=".14"/><polyline points="${L}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/><text x="4" y="${H - 5}" font-size="11" fill="var(--mut)">0 km</text><text x="${W - 4}" y="${H - 5}" font-size="11" text-anchor="end" fill="var(--mut)">${fx(x1, 1, 'km')}</text></svg>`;
}
function actCharts(P, x, a) {
  const A = actAnalyze(P, x.type, a), D = A.d.map(v => v / 1000), n = P.length, V = []; let j = 0;
  for (let i = 0; i < n; i++) { while (P[i][0] - P[j][0] > 20) j++; const dt = P[i][0] - P[j][0]; V.push(dt >= 5 && P[i][0] - P[Math.max(0, i - 1)][0] <= 30 ? (A.d[i] - A.d[j]) / dt : null); }   // velocidad en ventanas de 20 s
  const ride = isRide(x.type), sp = v => ride ? fx(v * 3.6, 1, 'km/h') : hms(1000 / v) + ' /km';
  const E = P.map((q, i) => { const W = P.slice(Math.max(0, i - 5), i + 6).map(z => z[3]).filter(v => v != null); return W.length ? mean(W) : null; });
  let h = actChart(D, V.map(v => v > 0.3 ? v : null), '#73e2a7', ride ? 'Velocidad' : 'Ritmo', sp) + actChart(D, P.map(q => q[4] > 0 ? q[4] : null), '#ff6b6b', 'Pulso', v => fx(v, 0, 'lpm')) + actChart(D, E, '#9aa6a2', 'Altura', v => fx(v, 0, 'm'));
  const mhr = a?.hrm || CALC.hrMax(a?.age || 25), Z = [0, 0, 0, 0, 0];
  for (let i = 1; i < n; i++) { const hr = P[i][4], dt = Math.min(P[i][0] - P[i - 1][0], 10); if (hr > 0) Z[Math.max(0, Math.min(4, Math.floor((hr / mhr * 100 - 50) / 10)))] += dt; }
  const tot = Z.reduce((s, v) => s + v, 0), ZN = ['Z1 suave', 'Z2 base', 'Z3 tempo', 'Z4 umbral', 'Z5 máximo'], ZC = ['#9aa6a2', '#73e2a7', '#ffd166', '#ffb547', '#ff6b6b'];
  if (tot > 60) h += `<h3 style="margin:12px 0 4px;font-size:15px">Tiempo en zonas de pulso <span class="mut" style="font-weight:400">(Z1 &lt;60 · Z2 60–70 · Z3 70–80 · Z4 80–90 · Z5 &gt;90 % de tu FC máx de ${Math.round(mhr)} lpm)</span></h3>` + Z.map((v, i) => `<div style="display:flex;align-items:center;gap:8px;font-size:13px;margin:3px 0"><span style="flex:0 0 84px" title="${['<60', '60–70', '70–80', '80–90', '>90'][i]} % de la FC máx">${ZN[i]}</span><span style="flex:1;height:12px;background:var(--raise);border-radius:6px;overflow:hidden"><span style="display:block;height:100%;width:${(v / tot * 100).toFixed(1)}%;background:${ZC[i]}"></span></span><span style="flex:0 0 92px;text-align:right">${hms(v)} · ${fx(v / tot * 100, 0, '%')}</span></div>`).join('');
  return h;
}
// barras de los parciales: más alta = más rápido (también sin la ruta, con el resumen que llega del equipo)
function splitBars(x, small) {
  const S = (x.splits ?? []).filter(q => q[0] > 0); if (S.length < 2) return '';
  const U = isRide(x.type) ? 5 : 1, v = S.map(q => U * 1000 / q[0]), mx = Math.max(...v), mn = Math.min(...v) * 0.85, W = 600, H = small ? 60 : 110, bw = W / S.length;
  return `${small ? '' : `<h3 style="margin:12px 0 2px;font-size:15px">Parciales <span class="mut" style="font-weight:400">más alta = más rápida</span></h3>`}<svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img" aria-label="Tiempo de cada parcial">${v.map((s, i) => { const hh = 6 + (s - mn) / (mx - mn || 1) * (H - (small ? 10 : 26)); return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - (small ? 0 : 16) - hh).toFixed(1)}" width="${Math.max(1, bw - 3).toFixed(1)}" height="${hh.toFixed(1)}" rx="3" fill="${s === mx ? '#73e2a7' : '#178a56'}"><title>${(i + 1) * U} km: ${hms(S[i][0])}</title></rect>`; }).join('')}${small ? '' : `<text x="2" y="${H - 3}" font-size="11" fill="var(--mut)">${U} km</text><text x="${W - 2}" y="${H - 3}" font-size="11" text-anchor="end" fill="var(--mut)">${S.length * U} km</text>`}</svg>`;
}
// ---------- actividades del equipo (como un muro): aplausos y comentarios que se sincronizan con el equipo ----------
const devId = () => localStorage.getItem('saltolab_dev') || (localStorage.setItem('saltolab_dev', uid()), localStorage.getItem('saltolab_dev'));
const myName = () => me().name || auth()?.name || selfAth()?.name || (localStorage.getItem('saltolab_perfil') === 'coach' ? 'Entrenador' : 'Atleta');
const FEED = { n: 10, open: new Set() };
const avTag = a => `<span class="av" style="width:40px;height:40px;font-size:14px">${a?.foto ? `<img src="${esc(a.foto)}" alt="">` : esc(initials(a?.name))}</span>`;
const isAct = x => x.km != null && /^(gps|gpx):/.test(x.src ?? '');
function feedPeople() { const s = selfAth(); return [...(s ? [s] : []), ...crew()]; }
function renderFeed() {
  const P = new Map(feedPeople().map(a => [a.id, a])), all = db.sessions.filter(x => P.has(x.athlete) && isAct(x)).sort(SORT_DESC), A = all.slice(0, FEED.n);
  vacioEn($('#feedBox').closest('section'), !A.length && 'feed', () => vacio({ ic: 'correr', t: 'Todavía no hay actividades', p: 'Graba una carrera, una ruta en bici o una caminata. Aquí aparecen las de todo el equipo, con aplausos y comentarios.',
    b: [['gps', 'Grabar una actividad']] }));
  if (!A.length) return $('#feedBox').innerHTML = '<p class="mut">Todavía no hay actividades. Cuando alguien del equipo grabe una, aparece aquí.</p>';
  $('#feedBox').innerHTML = A.map(x => { const a = P.get(x.athlete), K = db.kudos.filter(k => k.act === x.id), C = db.cmts.filter(c => c.act === x.id).sort((p, q) => p.date < q.date ? -1 : 1), mine = K.some(k => k.dev === devId());
    const prev = all.filter(y => y.athlete === x.athlete && y.date < x.date), pr = Object.entries(x.be ?? {}).filter(([D, v]) => prev.every(y => !(y.be?.[D] <= v))).map(([D, v]) => `${beName(+D)} ${hms(v)}`);
    return `<article style="border-top:1px solid var(--line);padding:12px 0">
      <div style="display:flex;gap:10px;align-items:center">${avTag(a)}<div style="min-width:0"><b>${esc(a.name)}</b><div class="mut" style="font-size:13px">${new Date(x.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · ${esc(x.type)}</div></div></div>
      <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(90px,1fr));margin-top:8px"><div>Distancia<b>${fx(x.km, 2, 'km')}</b></div><div>Tiempo<b>${hms(x.min * 60)}</b></div><div>${isRide(x.type) ? 'Velocidad' : 'Ritmo'}<b>${paceTxt(x.type, x.km * 1000, x.min * 60)}</b></div>${x.hr ? `<div>Pulso<b>${fx(x.hr, 0, 'lpm')}</b></div>` : x.up ? `<div>Desnivel<b>${fx(x.up, 0, 'm')}</b></div>` : ''}</div>
      ${splitBars(x, true)}${pr.length ? `<p style="margin:6px 0 0"><svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg><b>Mejor marca personal:</b> ${pr.join(' · ')}</p>` : ''}
      <div class="row" style="margin-top:8px"><button data-kudo="${x.id}" aria-pressed="${mine}"${mine ? ' class="mark set"' : ''}><svg class="ic t" aria-hidden="true"><use href="#i-mano"/></svg>${K.length || 'Aplaudir'}</button><button data-cmto="${x.id}"><svg class="ic t" aria-hidden="true"><use href="#i-coment"/></svg>${C.length || 'Comentar'}</button><button data-act="${x.id}">Ver detalle</button></div>
      ${K.length ? `<p class="mut" style="margin:4px 0 0;font-size:13px">Aplaudieron: ${K.map(k => esc(k.by)).join(', ')}</p>` : ''}
      <div class="${FEED.open.has(x.id) || C.length ? '' : 'hide'}" style="margin-top:6px">${C.map(c => `<p style="margin:4px 0"><b>${esc(c.by)}:</b> ${esc(c.txt)} ${c.dev === devId() ? `<button data-cmtdel="${c.id}" style="padding:0 6px" aria-label="Borrar comentario">✕</button>` : ''}</p>`).join('')}
        <div class="row ${FEED.open.has(x.id) ? '' : 'hide'}" style="margin-top:4px"><input data-cmtin="${x.id}" maxlength="280" placeholder="Escribe un comentario" style="flex:1;min-width:0"><button data-cmtgo="${x.id}" class="mark set">Enviar</button></div></div>
    </article>`; }).join('') + (all.length > FEED.n ? '<button id="feedMore" style="width:100%">Ver más actividades</button>' : '');
  $$('#feedBox [data-act]').forEach(b => b.onclick = () => actOpen(b.dataset.act));
  $$('[data-kudo]').forEach(b => b.onclick = () => { const id = `k-${b.dataset.kudo.slice(0, 28)}-${devId().slice(0, 28)}`, i = db.kudos.findIndex(k => k.id === id);
    if (i >= 0) { db.kudos.splice(i, 1); db.deleted.push({ id, kind: 'kudo', u: Date.now() }); }
    else { db.deleted = db.deleted.filter(d => d.id !== id); db.kudos.push({ id, u: Date.now(), act: b.dataset.kudo, dev: devId(), by: myName(), date: new Date().toISOString() }); navigator.vibrate?.(15); }
    persist(); renderFeed(); });
  $$('[data-cmto]').forEach(b => b.onclick = () => { FEED.open.add(b.dataset.cmto); renderFeed(); $(`[data-cmtin="${b.dataset.cmto}"]`)?.focus(); });
  $$('[data-cmtgo]').forEach(b => b.onclick = () => { const t = $(`[data-cmtin="${b.dataset.cmtgo}"]`).value.trim().slice(0, 280); if (!t) return;
    db.cmts.push({ id: uid(), u: Date.now(), act: b.dataset.cmtgo, dev: devId(), by: myName(), txt: t, date: new Date().toISOString() }); persist(); renderFeed(); });
  $$('[data-cmtin]').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') $(`[data-cmtgo="${i.dataset.cmtin}"]`).click(); });
  $$('[data-cmtdel]').forEach(b => b.onclick = async () => { const i = db.cmts.findIndex(c => c.id === b.dataset.cmtdel); if (i < 0 || !await pregunta('¿Borrar tu comentario?')) return; db.cmts.splice(i, 1); db.deleted.push({ id: b.dataset.cmtdel, kind: 'cmt', u: Date.now() }); persist(); renderFeed(); });
  $('#feedMore') && ($('#feedMore').onclick = () => { FEED.n += 10; renderFeed(); });
}
// ---------- muro y ranking del equipo: solo entre el entrenador y sus atletas ----------
// Con código de equipo todo va en db (se sincroniza con sl_push/sl_pull); el atleta enlazado lo recibe con sl_athlete_team.
let TW = null;
async function loadTW() {
  const c = coach(); if (!c || db.team) return;
  try {
    const rows = await rpc('sl_athlete_team', { token: c.tok }), W = { posts: [], kudos: [], cmts: [], jumps: [], sprints: [], bodies: [], wellness: [], tests: [], names: new Map() };
    const L = { post: 'posts', kudo: 'kudos', cmt: 'cmts', jump: 'jumps', sprint: 'sprints' };
    rows.forEach(r => { if (r.kind === 'athlete') return W.names.set(r.id, String(r.data?.name ?? 'Atleta').slice(0, 60)); const x = L[r.kind] && clean(r.kind, r.data, r.id, +r.u); if (x) W[L[r.kind]].push(x); });
    TW = W; renderWall();
  } catch {}
}
function renderWall() {
  const on = mode === 'home' && !!(db.team || coach()); $('#wallCard').classList.toggle('hide', !on); if (!on) return;
  const W = db.team ? db : TW; if (!W) return $('#wList').innerHTML = '<p class="mut">Cargando…</p>';
  const boss = localStorage.getItem('saltolab_perfil') === 'coach', P = [...W.posts].sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 30);
  $('#wList').innerHTML = P.map(p => { const K = W.kudos.filter(k => k.act === p.id), C = W.cmts.filter(c => c.act === p.id).sort((x, y) => x.date < y.date ? -1 : 1), mine = K.some(k => k.dev === devId());
    return `<article style="border-top:1px solid var(--line);padding:10px 0;margin-top:10px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(p.by)}</b><span class="mut" style="font-size:13px">${new Date(p.date).toLocaleString(LOC, { dateStyle: 'medium', timeStyle: 'short' })}</span></div>
      <p style="margin:4px 0;white-space:pre-wrap">${esc(p.txt)}</p>
      <div class="row" style="margin-top:4px"><button data-wk="${p.id}" aria-pressed="${mine}"${mine ? ' class="mark set"' : ''}><svg class="ic t" aria-hidden="true"><use href="#i-mano"/></svg>${K.length || 'Aplaudir'}</button>${p.dev === devId() || boss ? `<button data-wdel="${p.id}">Borrar</button>` : ''}</div>
      ${K.length ? `<p class="mut" style="margin:4px 0 0;font-size:13px">Aplaudieron: ${K.map(k => esc(k.by)).join(', ')}</p>` : ''}
      ${C.map(c => `<p style="margin:4px 0"><b>${esc(c.by)}:</b> ${esc(c.txt)}</p>`).join('')}
      <div class="row" style="margin-top:4px"><input data-wcin="${p.id}" maxlength="280" placeholder="Escribe un comentario" style="flex:1;min-width:0"><button data-wc="${p.id}">Enviar</button></div></article>`; }).join('')
    || '<p class="mut">Todavía no hay publicaciones. Escribe la primera.</p>';
  // ranking: la mejor marca de cada atleta del equipo en la métrica elegida (sin medidas corporales ni bienestar)
  const ids = db.team ? crew().map(a => [a.id, a.name]) : [...W.names], per = ids.map(([id, name]) => ({ id, name, ms: metrics(id, W).filter(m => !m.last && m.up !== null && m.items.length) }));
  const labels = [...new Set(per.flatMap(p => p.ms.map(m => m.label)))], sel = $('#wMetric'), prev = sel.value, me = coach()?.aid ?? selfAth()?.id;
  sel.innerHTML = labels.map(l => `<option>${esc(l)}</option>`).join(''); if (labels.includes(prev)) sel.value = prev;
  const rows = per.map(p => { const m = p.ms.find(x => x.label === sel.value), v = m ? m.items.map(m.get).filter(Number.isFinite) : [];
    return v.length ? { ...p, m, v: (m.up ? Math.max : Math.min)(...v) } : null; }).filter(Boolean).sort((a, b) => a.m.up ? b.v - a.v : a.v - b.v);
  $('#wRank').innerHTML = rows.length ? `<table style="margin-top:8px"><tbody>${rows.map((r, i) => `<tr${r.id === me ? ' style="background:var(--raise)"' : ''}><td>${i + 1}</td><td>${esc(r.name)}</td><td><b>${fx(r.v, r.m.dec, r.m.unit)}</b></td></tr>`).join('')}</tbody></table>`
    : '<p class="mut">Todavía no hay marcas de salto o sprint en el equipo.</p>';
}
async function wallPut(kind, o, del) {
  if (db.team) { const L = LISTS[kind](), i = L.findIndex(x => x.id === o.id); if (i >= 0) L.splice(i, 1);
    if (del) db.deleted.push({ id: o.id, kind, u: Date.now() }); else { db.deleted = db.deleted.filter(d => d.id !== o.id); L.push(o); }
    persist(); return renderWall(); }
  try { await rpc('sl_athlete_push_rows', { token: coach().tok, rows: [{ id: o.id, kind, data: o, u: Date.now(), deleted: !!del }] }); await loadTW(); }
  catch { alert(T('No se pudo enviar. Revisa la conexión a internet.')); }
}
$('#wallCard').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return;
  const meta = () => ({ u: Date.now(), dev: devId(), by: myName(), date: new Date().toISOString() });
  if (b.id === 'wGo') { const t = $('#wTxt').value.trim().slice(0, 500); if (!t) return; $('#wTxt').value = ''; wallPut('post', { id: uid(), ...meta(), txt: t }); }
  else if (b.dataset.wk) { const id = `k-${b.dataset.wk.slice(0, 28)}-${devId().slice(0, 28)}`; wallPut('kudo', { id, ...meta(), act: b.dataset.wk }, (db.team ? db : TW).kudos.some(k => k.id === id)); navigator.vibrate?.(15); }
  else if (b.dataset.wc) { const t = $(`[data-wcin="${b.dataset.wc}"]`).value.trim().slice(0, 280); if (t) wallPut('cmt', { id: uid(), ...meta(), act: b.dataset.wc, txt: t }); }
  else if (b.dataset.wdel && await pregunta(T('¿Borrar esta publicación?'))) wallPut('post', { id: b.dataset.wdel }, true);
};
$('#wallCard').onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.wcin) $(`[data-wc="${e.target.dataset.wcin}"]`).click(); };
$('#wMetric').onchange = renderWall;
// ---------- metas (semana y mes) y retos del equipo ----------
const weekStart = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
const bar = (v, g) => `<div style="height:10px;background:var(--raise);border-radius:6px;overflow:hidden;margin:4px 0"><div style="height:100%;width:${Math.min(100, v / g * 100).toFixed(1)}%;background:var(--acc)"></div></div>`;
const chVal = (m, L) => m === 'km' ? L.reduce((s, x) => s + x.km, 0) : m === 'min' ? L.reduce((s, x) => s + x.min, 0) : m === 'up' ? L.reduce((s, x) => s + (x.up || 0), 0) : L.length;
const chTxt = (m, v) => m === 'km' ? fx(v, 1, 'km') : m === 'min' ? hms(v * 60) : m === 'up' ? fx(v, 0, 'm') : `${v} ${v === 1 ? 'actividad' : 'actividades'}`;
function renderGoals(a) {
  const A = db.sessions.filter(x => x.athlete === a.id && isAct(x)), w0 = weekStart(), m0 = new Date(w0.getFullYear(), new Date().getMonth(), 1), inP = (x, t0) => Date.parse(x.date) >= +t0;
  const blk = (lbl, L, g) => { const km = chVal('km', L); return `<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;gap:8px"><b>${lbl}</b><span>${fx(km, 1, 'km')}${g ? ` de ${fx(g, 0, 'km')}` : ''} · ${chTxt('n', L.length)} · ${hms(chVal('min', L) * 60)}</span></div>${g ? bar(km, g) + `<p class="mut" style="margin:0;font-size:13px">${km >= g ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Meta cumplida!' : `Faltan ${fx(g - km, 1, 'km')}`}</p>` : ''}</div>`; };
  const W = Array.from({ length: 12 }, (_, i) => { const t = new Date(w0); t.setDate(t.getDate() - 7 * (11 - i)); const e = new Date(t); e.setDate(e.getDate() + 7); return [t, chVal('km', A.filter(x => inP(x, t) && Date.parse(x.date) < +e))]; }), mx = Math.max(1, ...W.map(w => w[1]));
  $('#goalBox').innerHTML = blk('Esta semana', A.filter(x => inP(x, w0)), a.wkm) + blk(new Date().toLocaleDateString([], { month: 'long' }).replace(/^./, c => c.toUpperCase()), A.filter(x => inP(x, m0)), a.mkm)
    + `<svg viewBox="0 0 600 90" style="width:100%;margin-top:6px" role="img" aria-label="Kilómetros de las últimas 12 semanas">${W.map(([t, v], i) => `<rect x="${i * 50 + 6}" y="${72 - v / mx * 62}" width="38" height="${Math.max(1, v / mx * 62)}" rx="4" fill="${i === 11 ? '#73e2a7' : '#178a56'}"><title>Semana del ${t.toLocaleDateString()}: ${fx(v, 1, 'km')}</title></rect>`).join('')}<text x="4" y="87" font-size="11" fill="var(--mut)">hace 12 semanas</text><text x="596" y="87" font-size="11" text-anchor="end" fill="var(--mut)">esta semana</text></svg>`;
  $('#gWk').value = a.wkm ?? ''; $('#gMo').value = a.mkm ?? '';
  const ppl = feedPeople(), now = Date.now();
  $('#chalBox').innerHTML = [...db.chals].sort((p, q) => q.to < p.to ? -1 : 1).map(c => { const L = ppl.map(p => [p, chVal(c.m, db.sessions.filter(x => x.athlete === p.id && isAct(x) && (!c.type || x.type === c.type) && x.date >= c.from && x.date <= c.to))]).filter(r => r[1] > 0).sort((p, q) => q[1] - p[1]);
    const st = now < Date.parse(c.from) ? 'Empieza el ' + new Date(c.from).toLocaleDateString() : now > Date.parse(c.to) ? 'Terminó' : `Quedan ${Math.ceil((Date.parse(c.to) - now) / 864e5)} días`;
    return `<div style="border-top:1px solid var(--line);padding:8px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b><svg class="ic t" aria-hidden="true"><use href="#i-bandera"/></svg>${esc(c.name)}</b><button data-chdel="${c.id}" style="padding:2px 8px" aria-label="Borrar reto">✕</button></div>
      <p class="mut" style="margin:0;font-size:13px">${CH_M[c.m][0]}${c.type ? ` · ${esc(c.type)}` : ''} · ${new Date(c.from).toLocaleDateString()} – ${new Date(c.to).toLocaleDateString()} · ${st}${c.goal ? ` · meta ${chTxt(c.m, c.goal)}` : ''}</p>
      ${L.length ? `<ol style="margin:6px 0 0;padding-left:22px">${L.map(([p, v], i) => `<li>${i === 0 ? '<svg class="ic t au" aria-hidden="true"><use href="#i-medalla"/></svg>' : ''}${p.id === a.id ? '<b>' : ''}${esc(p.name)}${p.id === a.id ? '</b>' : ''}: ${chTxt(c.m, v)}${c.goal ? bar(v, c.goal) : ''}</li>`).join('')}</ol>` : '<p class="mut" style="margin:4px 0 0">Aún nadie suma en este reto.</p>'}</div>`; }).join('') || '<p class="mut">No hay retos. Crea uno para todo el equipo: cuentan las actividades con GPS de cada atleta.</p>';
  $$('[data-chdel]').forEach(b => b.onclick = async () => { if (!await pregunta('¿Borrar este reto para todo el equipo?')) return; db.chals = db.chals.filter(c => c.id !== b.dataset.chdel); db.deleted.push({ id: b.dataset.chdel, kind: 'chal', u: Date.now() }); persist(); renderGoals(athlete()); });
}
['gWk', 'gMo'].forEach(k => $('#' + k).onchange = () => { const a = athlete(), v = Math.round(+$('#' + k).value); a[k === 'gWk' ? 'wkm' : 'mkm'] = v > 0 ? v : undefined; a.u = Date.now(); persist(); renderGoals(a); });
{ const t = new Date(), e = new Date(t.getFullYear(), t.getMonth() + 1, 0); $('#chF').value = dayKey(t); $('#chTo').value = dayKey(e); }
$('#chGo').onclick = () => { const name = $('#chN').value.trim().slice(0, 40), f = $('#chF').value, t = $('#chTo').value; if (!name) return alert('Ponle un nombre al reto.'); if (!f || !t || t < f) return alert('Revisa las fechas: «Hasta» debe ser igual o posterior a «Desde».');
  db.chals.push({ id: uid(), u: Date.now(), name, m: $('#chM').value, type: $('#chT').value, from: new Date(f + 'T00:00').toISOString(), to: new Date(t + 'T23:59:59').toISOString(), ...(+$('#chG').value > 0 ? { goal: +$('#chG').value } : {}) });
  $('#chN').value = ''; $('#chG').value = ''; persist(); renderGoals(athlete()); };

// forma (42 días), fatiga (7 días) y frescura (Banister 1975), con la carga diaria por RPE
function ffRender(a) {
  const L = {}; db.sessions.filter(x => x.athlete === a.id).forEach(x => { const k = dayKey(x.date); L[k] = (L[k] ?? 0) + (x.load || 0); });
  const ks = Object.keys(L).sort(); if (!ks.length) { $('#ffChart').innerHTML = ''; $('#ffTxt').textContent = 'Registra sesiones (con su RPE) para ver la curva.'; $('#oCtl').textContent = $('#oAtl').textContent = $('#oTsb').textContent = '—'; return; }
  const S = []; let c = 0, f = 0; for (let t = Date.parse(ks[0] + 'T12:00'), end = Date.now(); t <= end; t += 864e5) { const k = dayKey(t), l = L[k] ?? 0; c += (l - c) / 42; f += (l - f) / 7; S.push({ k, c, f, tsb: c - f }); }
  const z = S.at(-1); $('#oCtl').textContent = fx(z.c, 0); $('#oAtl').textContent = fx(z.f, 0); $('#oTsb').textContent = (z.tsb > 0 ? '+' : '') + fx(z.tsb, 0);
  $('#ffTxt').textContent = S.length < 28 ? 'Con menos de 4 semanas de datos la curva todavía no es fiable.' : z.tsb < -0.3 * z.c ? 'Mucha fatiga acumulada respecto a tu forma: buen momento para una semana más suave.' : z.tsb > 0.1 * z.c ? 'Estás fresco: buen momento para competir o para una prueba.' : 'Carga equilibrada.';
  const V = S.slice(-90), W = 600, H = 200, mx = Math.max(1, ...V.flatMap(v => [v.c, v.f])), mn = Math.min(0, ...V.map(v => v.tsb)), y = v => 10 + (mx - v) / (mx - mn) * (H - 30), x = i => 4 + i / Math.max(1, V.length - 1) * (W - 8);
  const line = (k, col, dash = '') => `<polyline points="${V.map((v, i) => `${x(i).toFixed(1)},${y(v[k]).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  $('#ffChart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img" aria-label="Forma, fatiga y frescura de los últimos 90 días"><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>${line('f', '#ffb547')}${line('c', '#73e2a7')}${line('tsb', '#9aa6a2', '5 4')}
    <text x="4" y="${H - 4}" font-size="11" fill="var(--mut)">${new Date(V[0].k + 'T12:00').toLocaleDateString()}</text><text x="${W - 4}" y="${H - 4}" font-size="11" text-anchor="end" fill="var(--mut)">hoy</text></svg>
    <p style="margin:2px 0 0;font-size:13px"><span style="color:#73e2a7">━ Forma</span> · <span style="color:#ffb547">━ Fatiga</span> · <span style="color:#9aa6a2">┅ Frescura</span></p>`;
}

// --- estadísticas de partido de voleibol (en este teléfono hasta guardarlas) ---
const VS_SK = { S: 'Saque', R: 'Recepción', A: 'Ataque', B: 'Bloqueo', D: 'Defensa' }, VS_K = ['#', '+', '!', '−', '='];
const VS = (() => { try { return JSON.parse(localStorage.getItem('saltolab_vs')) || { c: {}, log: [] }; } catch { return { c: {}, log: [] }; } })();
const vsTxt = v => { const n = v.reduce((x, y) => x + y, 0); return n ? `${n} (eficacia ${fx((v[0] + v[1]) / n * 100, 0, '%')}, eficiencia ${fx((v[0] - v[4]) / n * 100, 0, '%')})` : '—'; };
function vsDraw() {
  const sk = $('#vsSk').value, C = crew(), tot = [0, 0, 0, 0, 0];
  $('#vsGrid').innerHTML = !C.length ? '<p class="mut">Añade atletas para usar las estadísticas.</p>' : `<table><thead><tr><th>Jugador</th>${VS_K.map(k => `<th>${k}</th>`).join('')}<th>${VS_SK[sk]}</th></tr></thead><tbody>${C.map(a => { const v = VS.c[a.id]?.[sk] ?? [0, 0, 0, 0, 0]; v.forEach((n, i) => tot[i] += n);
    return `<tr><td>${esc(a.name)}</td>${VS_K.map((k, i) => `<td><button data-vs="${a.id}|${i}" style="min-width:44px;padding:6px">${k} ${v[i] || ''}</button></td>`).join('')}<td>${vsTxt(v)}</td></tr>`; }).join('')}
    <tr><td><b>Equipo</b></td>${tot.map(n => `<td><b>${n}</b></td>`).join('')}<td><b>${vsTxt(tot)}</b></td></tr></tbody></table>`;
  $$('[data-vs]').forEach(b => b.onclick = () => { const [id, i] = b.dataset.vs.split('|'); ((VS.c[id] ??= {})[sk] ??= [0, 0, 0, 0, 0])[+i]++; VS.log.push([id, sk, +i]); localStorage.setItem('saltolab_vs', JSON.stringify(VS)); navigator.vibrate?.(20); vsDraw(); });
}
$('#vsSk').onchange = vsDraw;
$('#vsUndo').onclick = () => { const l = VS.log.pop(); if (!l) return; VS.c[l[0]][l[1]][l[2]]--; localStorage.setItem('saltolab_vs', JSON.stringify(VS)); vsDraw(); };
$('#vsReset').onclick = async () => { if (!VS.log.length || await pregunta('¿Borrar las estadísticas de este partido sin guardarlas?')) { VS.c = {}; VS.log = []; localStorage.removeItem('saltolab_vs'); vsDraw(); } };
$('#vsSave').onclick = () => {
  const E = Object.entries(VS.c).filter(([, c]) => Object.values(c).some(v => v.some(n => n))); if (!E.length) return alert('Todavía no hay acciones anotadas.');
  const d = new Date().toISOString(), name = $('#vsName').value.trim().slice(0, 40);
  E.forEach(([id, c]) => db.tests.push({ id: uid(), u: Date.now(), athlete: id, date: d, test: 'vstat', name, c: Object.fromEntries(Object.entries(c).filter(([, v]) => v.some(n => n))) }));
  VS.c = {}; VS.log = []; localStorage.removeItem('saltolab_vs'); $('#vsName').value = ''; persist(); refresh(); alert(`Partido guardado para ${E.length} jugadores.`);
};
// --- plan y calendario al calendario del teléfono (.ics) ---
$('#plIcs').onclick = () => {
  const a = athlete(), td = dayKey(Date.now()), ds = d => d.replace(/-/g, ''), nx = d => dayKey(Date.parse(d + 'T12:00') + 864e5), e = t => String(t).replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' ');
  const P = db.plans.filter(x => x.athlete === a.id && dayKey(x.date) >= td).map(x => [dayKey(x.date), nx(dayKey(x.date)), `${x.type}${x.min ? ` · ${x.min} min` : ''}${x.rpe ? ` · RPE ${x.rpe}` : ''}`, x.id]);
  const E = db.events.filter(x => dayKey(x.end) >= td).map(x => [dayKey(x.date), nx(dayKey(x.end)), `${x.type}${x.name ? ': ' + x.name : ''}`, x.id]);
  if (!P.length && !E.length) return alert('No hay sesiones planificadas ni eventos próximos.');
  const st = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Impetu//ES', 'CALSCALE:GREGORIAN', ...[...P, ...E].flatMap(([d0, d1, t, id]) => ['BEGIN:VEVENT', `UID:${id}@impetu`, `DTSTAMP:${st}`, `DTSTART;VALUE=DATE:${ds(d0)}`, `DTEND;VALUE=DATE:${ds(d1)}`, `SUMMARY:${e(t)}`, 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  Object.assign(document.createElement('a'), { href: url, download: `impetu-${(a.name || 'plan').replace(/[^\w-]+/g, '_')}.ics` }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
// --- Cooper con el GPS del teléfono: 12 min, se suman los tramos con buena precisión ---
const GPS = { w: null };
$('#cooGps').onclick = async () => {
  if (GPS.w != null) return GPS.stop('Parado.');
  if (!navigator.geolocation) return alert('Este teléfono o navegador no da la ubicación.');
  if (!await pregunta('Sal al aire libre, lejos de edificios altos. Pulsa «Empezar» justo al empezar a correr: la app cuenta 12 minutos y la distancia.', { si: 'Empezar' })) return;
  const lock = await navigator.wakeLock?.request('screen').catch(() => null), t0 = Date.now(); let d = 0, last = null, b6 = false, b11 = false;
  GPS.stop = msg => { navigator.geolocation.clearWatch(GPS.w); GPS.w = null; clearInterval(GPS.iv); lock?.release?.().catch?.(() => {}); $('#cooGps').innerHTML = '<svg class="ic t" aria-hidden="true"><use href="#i-pin"/></svg>Medir con el GPS'; $('#cooGpsTxt').textContent = msg; };
  GPS.w = navigator.geolocation.watchPosition(p => {
    const c = p.coords; if (c.accuracy > 20) return; const q = [c.latitude, c.longitude, p.timestamp];
    if (last) { const s = hav(last, q), dt = (q[2] - last[2]) / 1000; if (dt > 0 && s / dt < 10) d += s; }   // más de 10 m/s es un salto del GPS
    last = q;
  }, e => GPS.stop('Sin GPS: ' + e.message), { enableHighAccuracy: true, maximumAge: 0 });
  $('#cooGps').innerHTML = '<svg class="ic t" aria-hidden="true"><use href="#i-parar"/></svg>Parar'; beep(1320, 300);
  GPS.iv = setInterval(() => {
    const el = (Date.now() - t0) / 1000, left = 720 - el;
    if (el >= 360 && !b6) { b6 = true; beep(880, 200); } if (el >= 660 && !b11) { b11 = true; beep(880, 200); setTimeout(() => beep(880, 200), 300); }
    if (left <= 0) { beep(1320, 700); navigator.vibrate?.([300, 100, 300]); $('#tCooper').value = Math.round(d); $('#tCooper').dispatchEvent(new Event('input', { bubbles: true })); return GPS.stop(`Terminado: ${fx(d, 0, 'm')} en 12 minutos.`); }
    $('#cooGpsTxt').textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')} · ${fx(d, 0, 'm')}${last ? '' : ' · buscando señal…'}`;
  }, 500);
};
// --- pulso y VFC con la cámara (fotopletismografía): el dedo tapa la cámara y la linterna; cada latido oscurece la imagen ---
function ppgCalc(S) {
  const n = S.length; if (n < 200) return null;
  const fs = (n - 1) / (S[n - 1].t - S[0].t), ma = (a, k) => { const c = [0]; a.forEach(v => c.push(c.at(-1) + v)); return a.map((_, i) => { const lo = Math.max(0, i - k), hi = Math.min(a.length - 1, i + k); return (c[hi + 1] - c[lo]) / (hi - lo + 1); }); };
  const x = S.map(s => -s.v), base = ma(x, Math.round(fs * 0.75)), y = ma(x.map((v, i) => v - base[i]), Math.max(1, Math.round(fs * 0.03)));
  const md = 0.33, pk = [];   // ponytail: máx. 180 lpm
  for (let i = 1; i < n - 1; i++) { if (!(y[i] > 0 && y[i] > y[i - 1] && y[i] >= y[i + 1])) continue;
    const den = y[i - 1] - 2 * y[i] + y[i + 1], off = den ? 0.5 * (y[i - 1] - y[i + 1]) / den : 0, t = S[i].t + off * (S[i + 1].t - S[i - 1].t) / 2;   // pico afinado con una parábola
    if (pk.length && t - pk.at(-1).t < md) { if (y[i] > pk.at(-1).y) pk[pk.length - 1] = { t, y: y[i] }; } else pk.push({ t, y: y[i] }); }
  const I = pk.slice(1).map((p, i) => (p.t - pk[i].t) * 1000); if (I.length < 20) return null;
  const m = vbPct(I, 0.5), ok = I.map(v => v > 0.8 * m && v < 1.2 * m), D = [];
  for (let i = 1; i < I.length; i++) if (ok[i] && ok[i - 1]) D.push(I[i] - I[i - 1]);
  return { hr: 60000 / m, rmssd: Math.sqrt(mean(D.map(d => d * d))), n: ok.filter(Boolean).length, q: ok.filter(Boolean).length / I.length, fs };
}
$('#hrvCam').onclick = async () => {
  $('#lvBody').innerHTML = `<h2>VFC con la cámara</h2><p>Tumbado o sentado, quieto y respirando normal. Tapa la cámara trasera <b>y la linterna</b> con la yema del dedo, sin apretar. Dura 1 minuto.</p>
    <video id="ppV" playsinline muted autoplay style="width:80px;height:60px;border-radius:8px;background:#000"></video><p id="ppTxt" style="font-weight:600">Abriendo la cámara…</p>
    <p class="mut">A 30 fotogramas por segundo el rMSSD tiene algo de error; comparado con un electrocardiograma, este método funciona bien (Plews 2017). Mide siempre igual: al despertar, en la misma posición.</p>`;
  $('#lvDlg').showModal();
  let st; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 30 } } }); } catch (e) { $('#ppTxt').textContent = 'No se pudo abrir la cámara: ' + e.message; return; }
  const V = $('#ppV'), tr = st.getVideoTracks()[0]; V.srcObject = st; $('#lvDlg').addEventListener('close', () => st.getTracks().forEach(t => t.stop()), { once: true });
  const torch = await tr.applyConstraints({ advanced: [{ torch: true }] }).then(() => true).catch(() => false);
  const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d', { willReadFrequently: true }), S = []; let t0 = null;
  const frame = (now, md) => {
    if (!$('#lvDlg').open || !$('#ppTxt')) return;
    g.drawImage(V, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let r = 0, gr = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; } r /= 576; gr /= 576;
    const t = (md?.mediaTime ?? now / 1000), on = r > 80 && r > 1.6 * gr;
    if (!on) { S.length = 0; t0 = null; $('#ppTxt').textContent = `Pon el dedo sobre la cámara${torch ? ' y la linterna' : ' (este teléfono no deja encender la linterna: busca buena luz)'}…`; }
    else { t0 ??= t; if (t - t0 > 5) S.push({ t, v: r }); const el = t - t0;
      if (el >= 65) { const R = ppgCalc(S); $('#ppTxt').innerHTML = !R || R.q < 0.8 ? 'La señal salió con mucho ruido: vuelve a intentarlo sin mover el dedo.'
        : `Pulso <b>${fx(R.hr, 0, 'lpm')}</b> · rMSSD <b>${fx(R.rmssd, 0, 'ms')}</b> (${R.n} latidos)<br><button id="ppUse" class="mark set" style="margin-top:8px">Usar este rMSSD</button>`;
        $('#ppUse')?.addEventListener('click', () => { $('#hrvIn').value = Math.round(R.rmssd); $('#lvDlg').close(); }); return; }
      $('#ppTxt').textContent = el < 5 ? 'Estabilizando…' : `Midiendo… ${Math.ceil(65 - el)} s`; }
    'requestVideoFrameCallback' in V ? V.requestVideoFrameCallback(frame) : requestAnimationFrame(t => frame(t));
  };
  'requestVideoFrameCallback' in V ? V.requestVideoFrameCallback(frame) : requestAnimationFrame(t => frame(t));
};
// --- molestias semanales (OSTRC-O2/H2, Clarsen 2020): 0–100; «importante» si redujo volumen o rendimiento de forma moderada o más, o no pudo participar ---
const OS_Q = [['¿Has podido participar con normalidad en entrenamientos y competiciones por alguna lesión, dolor o enfermedad?', [['Participación completa, sin problemas', 0], ['Participación completa, pero con problemas', 8], ['Participación reducida por problemas', 17], ['No pude participar', 25]]],
  ['¿Cuánto has reducido tu volumen de entrenamiento por ese problema?', [['Nada', 0], ['Un poco', 6], ['Moderadamente', 13], ['Mucho', 19], ['No pude participar', 25]]],
  ['¿Cuánto ha afectado a tu rendimiento?', [['Nada', 0], ['Un poco', 6], ['Moderadamente', 13], ['Mucho', 19], ['No pude participar', 25]]],
  ['¿Cuánto dolor o síntomas has tenido?', [['Ninguno', 0], ['Leves', 8], ['Moderados', 17], ['Intensos', 25]]]];
const OS_TP = { les: 'Lesión o dolor', enf: 'Enfermedad', amb: 'Las dos' };
$('#osQ').innerHTML = OS_Q.map(([q, O], i) => `<fieldset data-osq="${i}" style="border:0;padding:0;margin:0 0 10px"><legend style="font-weight:600;margin-bottom:4px">${i + 1}. ${q}</legend>${O.map(([t, v], k) => `<label class="chk" style="display:block"><input type="radio" name="os${i}" value="${v}"${k ? '' : ' checked'}> ${t}</label>`).join('')}</fieldset>`).join('');
$('#osQ').insertAdjacentHTML('beforeend', `<fieldset id="osTp" style="border:0;padding:0;margin:0 0 10px"><legend style="font-weight:600;margin-bottom:4px">5. ¿Qué fue?</legend>${Object.entries(OS_TP).map(([k, t], i) => `<label class="chk" style="display:block"><input type="radio" name="osTp" value="${k}"${i ? '' : ' checked'}> ${t}</label>`).join('')}</fieldset>`);
const osSync = () => { const none = $('[name=os0]:checked').value === '0'; $('#osTp').disabled = none; $('#osTp').style.opacity = none ? 0.4 : 1; $$('[data-osq]').forEach(f => { if (f.dataset.osq !== '0') { f.disabled = none; f.style.opacity = none ? 0.4 : 1; } }); };
$$('[name=os0]').forEach(r => r.onchange = osSync); osSync();
$('#osSave').onclick = () => {
  const v = OS_Q.map((_, i) => i && $('[name=os0]:checked').value === '0' ? 0 : +$(`[name=os${i}]:checked`).value), sc = v.reduce((x, y) => x + y, 0);
  const sub = v[0] === 25 || v[1] >= 13 || v[2] >= 13;
  const tp = sc ? $('[name=osTp]:checked').value : undefined;
  pushTest({ test: 'ostrc', v: sc, q: v, sub, ...(tp ? { tp } : {}) });
  const sinReg = tp && tp !== 'les' && !db.tests.some(x => x.athlete === athlete().id && enfActiva(x));
  if (sinReg) setTimeout(() => { $('#osTxt').insertAdjacentHTML('beforeend', ` <button id="osEnf" class="vdLnk">Registrar la enfermedad</button>`); $('#osEnf').onclick = () => { setMode('tools'); toolOpen(TOOLS.find(x => x.t.startsWith('Enfermedades'))); }; }, 0);
  $('#osTxt').textContent = sub ? `Puntuación ${sc}/100: problema importante. Avísale a tu entrenador o a tu fisioterapeuta.` : sc ? `Puntuación ${sc}/100: problema leve; vigílalo la próxima semana.` : 'Sin problemas esta semana.';
  $('[name=os0][value="0"]').checked = true; osSync();
};
// ---------- carga sana en jóvenes (menores de 18): horas frente a la edad, juego libre, especialización y descanso (Jayanthi 2015; Brenner 2016) ----------
const jovGet = () => { try { const o = JSON.parse(localStorage.getItem('saltolab_jov') || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
function jovCalc(a, now = Date.now()) {
  if (!(a.age > 0 && a.age < 18)) return null;
  const S = db.sessions.filter(x => x.athlete === a.id && x.min > 0), d7 = dailyLoads(S.map(x => ({ date: x.date, load: x.min })), 28, now);
  const h7 = d7.slice(0, 7).reduce((t, m) => t + m, 0) / 60, h4 = d7.reduce((t, m) => t + m, 0) / 60 / 4, desc = d7.slice(0, 7).filter(m => !m).length;
  const P = jovGet()[a.id] ?? {}, esp = (P.e ?? []).filter(Boolean).length, mat = lastOf(db.tests, x => x.athlete === a.id && x.test === 'mat');
  return { age: a.age, h7, h4, desc, libre: P.l, esp, off: mat?.off, ses: S.length };
}
function renderJov() {
  const a = athlete(), r = jovCalc(a), P = jovGet()[a.id] ?? {};
  if (document.activeElement !== $('#jvLibre')) $('#jvLibre').value = P.l ?? '';
  $$('[data-jve]').forEach(c => c.checked = !!(P.e ?? [])[+c.dataset.jve]);
  if (!r) { $('#jvOut').innerHTML = `<p class="mut" style="margin:0">${a.age >= 18 ? 'Esta herramienta es para menores de 18 años.' : 'Escribe la edad del atleta (arriba) para usarla.'}</p>`; $('#jvTxt').textContent = ''; return; }
  const ic = ok => `<svg class="ic t ${ok ? 'ag' : 'aw'}" aria-hidden="true"><use href="#i-${ok ? 'ok' : 'alerta'}"/></svg>`, L = [];
  if (!r.ses) L.push('<li class="mut">Registra las sesiones con su duración en «Carga de entrenamiento» para contar las horas.</li>');
  else {
    L.push(`<li>${ic(r.h7 <= r.age)} <span>Últimos 7 días:</span> <b>${fx(r.h7, 1, 'h')}</b> <span>de deporte organizado, con</span> <b>${fx(r.age, 0)}</b> <span>años.</span> ${r.h7 > r.age ? '<span>Son más horas que años: baja el volumen.</span>' : '<span>Por debajo de su edad.</span>'}</li>`);
    L.push(`<li>${ic(r.desc >= 1)} <span>Días sin entrenar esta semana:</span> <b>${r.desc}</b>. ${r.desc >= 1 ? '<span>Bien: 1 o 2 días de descanso por semana.</span>' : '<span>Necesita al menos 1 o 2 días de descanso por semana.</span>'}</li>`);
    if (r.libre > 0) { const q = r.h7 / r.libre; L.push(`<li>${ic(q <= 2)} <span>Deporte organizado frente a juego libre:</span> <b>${fx(q, 1)} a 1</b>. ${q > 2 ? '<span>Más del doble: que tenga más tiempo de juego libre.</span>' : '<span>Equilibrado.</span>'}</li>`); }
    else if (r.libre === 0) L.push(`<li>${ic(false)} <span>Sin juego libre: jugar sin entrenador (en el parque, con amigos) también cuenta y protege.</span></li>`);
  }
  if (isFinite(r.off) && Math.abs(r.off) <= 1) L.push(`<li>${ic(false)} <span>Está en el estirón (Maduración): vigila el volumen de saltos y las cargas altas, y los dolores de rodilla o talón.</span></li>`);
  $('#jvOut').innerHTML = `<ul style="margin:0;padding-left:0;list-style:none;display:grid;gap:6px">${L.join('')}</ul>`;
  $('#jvTxt').innerHTML = r.esp >= 3 ? `<span>Especialización alta.</span> ${r.age < 15 ? '<span>Antes de los 15 o 16 años conviene probar varios deportes y tener 2 o 3 meses al año sin su deporte.</span>' : '<span>Que tenga 2 o 3 meses al año sin su deporte, repartidos.</span>'}`
    : r.esp === 2 ? '<span>Especialización moderada.</span>' : '<span>Especialización baja.</span>';
}
$('#jvLibre').addEventListener('input', () => { const a = athlete(), O = jovGet(), v = parseFloat($('#jvLibre').value); (O[a.id] ??= {}).l = isFinite(v) && v >= 0 ? v : undefined; localStorage.setItem('saltolab_jov', JSON.stringify(O)); renderJov(); });
$$('[data-jve]').forEach(c => c.onchange = () => { const a = athlete(), O = jovGet(), P = O[a.id] ??= {}; P.e = [0, 1, 2].map(i => $(`[data-jve="${i}"]`).checked ? 1 : 0); localStorage.setItem('saltolab_jov', JSON.stringify(O)); renderJov(); });
// ---------- energía disponible (REDs): (kcal comidas − gasto del ejercicio) ÷ masa libre de grasa; señales de alerta solo en este teléfono ----------
const EA_Q = [['reg', 'Le falta la regla 3 meses o más, o le llega muy irregular (sin anticonceptivos hormonales)', 'F'], ['hue', 'Ha tenido una fractura por estrés u otra lesión de hueso en el último año'],
  ['can', 'Está cansado o sin energía casi todos los días, aunque duerma bien'], ['pes', 'Ha bajado de peso sin buscarlo o rinde menos sin un motivo claro'],
  ['dig', 'Tiene a menudo hinchazón, dolor de barriga o estreñimiento'], ['enf', 'Se enferma (gripa, infecciones) más que antes']];
const eaGet = () => { try { const o = JSON.parse(localStorage.getItem('saltolab_reds') || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const eaMet = rpe => rpe <= 2 ? 3.5 : rpe <= 4 ? 5 : rpe <= 6 ? 7 : rpe <= 8 ? 9 : 11;   // METs aproximados según el RPE (Ainsworth 2011), criterio de Ímpetu
function eaCalc(a, now = Date.now()) {
  const B = lastOf(db.bodies, x => x.athlete === a.id && (x.ffm > 0 || x.fat > 0)), ffm = B ? (B.ffm > 0 ? B.ffm : (B.kg || a.kg) * (1 - B.fat / 100)) : NaN;
  const D = [];
  for (let k = 1; k <= 7; k++) {   // los 7 días anteriores (hoy aún no termina)
    const day = dayKey(now - k * 864e5), F = nFoods(a.id, day); if (F.length < 3) continue;   // días con al menos 3 comidas anotadas
    const ei = nSum(F).kcal, eee = db.sessions.filter(x => x.athlete === a.id && dayKey(x.date) === day && x.min > 0).reduce((t, x) => t + (eaMet(x.rpe || 5) - 1) * a.kg * x.min / 60, 0);
    D.push({ day, ei, eee, ea: (ei - eee) / ffm });
  }
  const ea = D.length >= 3 && ffm > 0 ? D.reduce((t, x) => t + x.ea, 0) / D.length : NaN;
  return { ffm, D, ea, lv: !isFinite(ea) ? null : ea >= 45 ? 2 : ea >= 30 ? 1 : 0 };
}
function renderEA() {
  const a = athlete(), menor = a.age > 0 && a.age < 18, r = eaCalc(a), S = eaGet()[a.id] ?? {}, M = S.r ?? {};
  const LV = [['r', 'Baja para lo que entrena'], ['y', 'Algo justa'], ['g', 'Adecuada']];
  let h;
  if (!(r.ffm > 0)) h = '<p class="mut" style="margin:0">Falta la masa libre de grasa: mide la composición corporal (% de grasa) para calcularla.</p><div class="row"><button data-eago="comp">Medir la composición corporal</button></div>';
  else if (!isFinite(r.ea)) h = `<p class="mut" style="margin:0"><span>Faltan días con comidas anotadas:</span> <b>${r.D.length}/3</b>. <span>Anota en Nutrición todo lo que come al menos 3 días (3 comidas o más por día).</span></p><div class="row"><button data-eago="nutri">Ir a Nutrición</button></div>`;
  else h = `<div class="stats"><div>Energía disponible<b><i class="dot ${LV[r.lv][0]}" aria-hidden="true"></i>${LV[r.lv][1]}</b>${menor ? '' : `<small>${fx(r.ea, 0)} kcal/kg MLG</small>`}</div><div>Días anotados<b>${r.D.length}/7</b></div>${menor ? '' : `<div>Masa libre de grasa<b>${fx(r.ffm, 1, 'kg')}</b></div>`}</div>`
    + `<p style="margin:8px 0 0">${['Es baja: el cuerpo no tiene bastante energía para entrenar y además reparar, crecer y mantener las hormonas y los huesos. Si se repite varias semanas, conviene hablar con un médico o un nutricionista.', 'Es algo justa: si dura semanas puede afectar a la recuperación y al rendimiento. Comer más los días de entrenamiento fuerte ayuda.', 'Es adecuada para lo que entrena.'][r.lv]}</p>`
    + (a.sex === 'M' ? '<p class="mut" style="margin:4px 0 0">En hombres los problemas suelen aparecer con valores algo más bajos que en mujeres.</p>' : '')
    + '<p class="mut" style="margin:4px 0 0">El gasto del ejercicio es una estimación según la duración y el RPE de cada sesión.</p>';
  $('#eaOut').innerHTML = h;
  const Q = EA_Q.filter(([, , s]) => !s || a.sex !== 'M');
  $('#eaQ').innerHTML = Q.map(([k, t]) => `<label class="chk" style="margin:6px 0"><input type="checkbox" data-eaq="${k}"${M[k] ? ' checked' : ''}> ${t}</label>`).join('');
  const n = Q.filter(([k]) => M[k]).length, rojo = M.reg || M.hue || r.lv === 0 && n >= 1, amar = n >= 1 || r.lv === 0 || r.lv === 1;
  $('#eaTxt').innerHTML = rojo ? '<i class="dot r" aria-hidden="true"></i> <span>Varias señales juntas pueden indicar falta de energía (REDs). Lo recomendable es consultar a un médico del deporte o a un nutricionista.</span>'
    : amar ? '<i class="dot y" aria-hidden="true"></i> <span>Hay alguna señal: vigílalo y vuelve a mirarlo en 2 semanas. Si sigue igual, consulta a un profesional.</span>'
    : r.lv === 2 ? '<i class="dot g" aria-hidden="true"></i> <span>Sin señales de falta de energía.</span>' : '';
}
$('#eaQ').onchange = e => { const k = e.target.dataset?.eaq; if (!k) return; const a = athlete(), O = eaGet(), S = O[a.id] ??= { r: {} };
  S.r = { ...S.r }; if (e.target.checked) S.r[k] = 1; else delete S.r[k]; S.d = dayKey(Date.now()); localStorage.setItem('saltolab_reds', JSON.stringify(O)); renderEA(); };
$('#eaOut').onclick = e => { const b = e.target.closest('[data-eago]'); if (!b) return;
  if (b.dataset.eago === 'nutri') { setMode('nutri'); return scrollTo({ top: 0 }); }
  toolOpen(TOOLS.find(t => t.t.startsWith('Composición corporal'))); };
// ---------- recuperación con evidencia (Dupuy 2018; Moore 2022; Piñero 2024; Mah 2011; Botonis 2021) ----------
const RC = { sue: ['A', 'Dormir lo suficiente', 'Adultos 7–9 horas; jóvenes 8–10. Dormir más mejora el rendimiento: basquetbolistas que buscaron 10 horas en la cama corrieron más rápido y acertaron más tiros.'],
  com: ['A', 'Comer y beber', 'En las 2 horas siguientes, carbohidratos y unos 0,3 g de proteína por kilo; repón entre el 100 % y el 120 % del peso perdido en líquidos.'],
  sie: ['B', 'Siesta', 'De 20–30 minutos, o más larga (35–90 minutos) si durmió poco. Deja al menos 30 minutos entre la siesta y entrenar para despertarse del todo.'],
  mas: ['B', 'Masaje', 'Es el método con más efecto sobre el dolor muscular y la sensación de cansancio.'],
  cmp: ['B', 'Ropa de compresión', 'Medias o mallas de compresión unas horas después: bajan el dolor muscular y la sensación de cansancio.'],
  fri: ['B', 'Agua fría', 'Unos 10 minutos a 10–15 °C ayudan a recuperar la potencia y bajan el dolor a las 24 horas. Justo después de la fuerza puede frenar la ganancia de músculo: úsala en torneos y semanas de partidos, no después del gimnasio.'],
  act: ['C', 'Recuperación activa', 'Trote o bici suave 10–15 minutos: baja un poco el dolor, pero no el cansancio.'],
  est: ['No sirve', 'Estiramientos para el dolor muscular', 'No reducen el dolor ni el cansancio después de entrenar. Sirven para la movilidad, en otro momento.'] };
const RC_PLAN = { fza: ['sue', 'com', 'mas', 'cmp'], par: ['com', 'sue', 'fri', 'cmp', 'mas', 'sie'], res: ['com', 'sue', 'cmp', 'act'], sua: ['sue', 'com'] };
const rcChip = n => `<span class="badge ${n === 'A' || n === 'B' ? 'lv2' : n === 'C' ? 'lv1' : 'lv0'}" style="margin-right:6px">${n}</span>`;
function renderRecu() {
  const a = athlete(), ses = $('#rcSes').value, px = +$('#rcProx').value, L = [...RC_PLAN[ses]];
  if (px === 1 && !L.includes('sie')) L.push('sie'); if (px === 3 && ses === 'par') L.splice(L.indexOf('fri'), 1);
  const W = lastOf(db.wellness, w => w.athlete === a.id && w.hrs && Date.now() - Date.parse(w.date) < 2 * 864e5), mn = a.age && a.age < 18 ? 8 : 7;
  $('#rcPlan').innerHTML = `<ol style="margin:0;padding-left:22px">${L.map(k => `<li style="margin:6px 0">${rcChip(RC[k][0])}<b>${RC[k][1]}</b><br><span class="mut">${RC[k][2]}</span></li>`).join('')}</ol>`
    + (ses === 'fza' ? '<p style="margin:6px 0 0">Hoy sin agua fría: después de la fuerza puede frenar la ganancia de músculo.</p>' : '')
    + (W ? `<p style="margin:6px 0 0"><span>Anoche durmió</span> <b>${fx(W.hrs, 1, 'h')}</b>. ${W.hrs < mn ? '<span>Es poco: hoy la siesta y acostarse antes cuentan más que cualquier otra cosa.</span>' : '<span>Bien.</span>'}</p>` : '');
  $('#rcLista').innerHTML = `<ul style="margin:0;padding-left:0;list-style:none">${Object.values(RC).map(([n, t, d]) => `<li style="margin:8px 0">${rcChip(n)}<b>${t}</b><br><span class="mut">${d}</span></li>`).join('')}</ul>`;
}
['#rcSes', '#rcProx'].forEach(id => $(id).onchange = renderRecu);
// ---------- vídeos del atleta a su entrenador ----------
// El atleta unido al equipo graba o elige un vídeo corto: el teléfono lo pasa a 720p sin sonido (hasta 30 s) y lo sube por
// la función «video» del servidor, que firma la subida y cada vista (el depósito es privado). El entrenador lo ve a cámara
// lenta, cuadro a cuadro, y comenta en el segundo exacto: cada comentario es una nota (ref = vídeo, s = segundo) que el
// atleta recibe como los demás mensajes. Los vídeos se borran solos a los 30 días; la fila y los comentarios quedan.
const VID_S = 30, VID_MB = 15, VID_DIAS = 30;
const VID = { sel: null, file: null, ini: 0, dur: 0, msg: '', busy: false, prev: null };
const vidBlobs = new Map();
const vidVivo = v => Date.now() - Date.parse(v.date) < VID_DIAS * 864e5;
const vidSeg = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const vidVistos = () => { try { return new Set(JSON.parse(localStorage.getItem('saltolab_vvisto') || '[]')); } catch { return new Set(); } };
function vidVisto(id) { const S = vidVistos(); if (S.has(id)) return; localStorage.setItem('saltolab_vvisto', JSON.stringify([...S, id].slice(-500))); }
function vidQuien() {   // quién pide en este teléfono: atleta unido, entrenador principal, ayudante o solo ver
  const c = coach(); if (localStorage.getItem('saltolab_perfil') === 'atleta' && c) return { q: 'a', tok: c.tok, ath: c.aid };
  if (db.team) return { q: db.ro ? (db.rol ? 'c' : 'r') : db.rol ? 'c' : 'h', tok: db.team };
  return null;
}
async function vidApi(o) {
  const w = vidQuien(); if (!w) throw new Error('sin equipo');
  const r = await fetch(`${SB_URL}/functions/v1/video`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...o, q: w.q, tok: w.tok, ath: o.ath ?? w.ath ?? null }) });
  const b = await r.json().catch(() => null);
  if (!r.ok) { const e = new Error(b?.error || `Error ${r.status}`); e.st = r.status; throw e; }
  return b;
}
async function vidTrae(v) {   // el archivo del vídeo, con un enlace firmado que vale 10 minutos
  if (vidBlobs.has(v.id)) return vidBlobs.get(v.id);
  const { url } = await vidApi({ op: 'ver', id: v.id, ext: v.ext, ath: v.athlete });
  const r = await fetch(url); if (!r.ok) { const e = new Error('no está'); e.st = 404; throw e; }
  const u = URL.createObjectURL(await r.blob()); vidBlobs.set(v.id, u); return u;
}
// el teléfono lo pasa a 720p y ~2 Mbps sin sonido: 30 s ≈ 8 MB. Sin MediaRecorder se envía tal cual si es corto y liviano.
async function vidPrepara(file, ini, onP) {
  const src = URL.createObjectURL(file), v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src;
  v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; document.body.append(v);
  try {
    await new Promise((ok, ko) => { v.onloadedmetadata = ok; v.onerror = () => ko(new Error('formato')); });
    const D = isFinite(v.duration) ? v.duration : 0, fin = Math.min(D, ini + VID_S), dur = fin - ini;
    const original = () => {
      if (D > VID_S + 0.5) throw new Error('largo'); if (file.size > VID_MB * 1048576) throw new Error('grande');
      return { blob: file, ext: /quicktime/.test(file.type) ? 'mov' : /webm/.test(file.type) ? 'webm' : 'mp4', dur: D };
    };
    const tipo = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported?.(t));
    const cv = document.createElement('canvas');
    if (!tipo || !cv.captureStream || !(v.videoWidth > 0) || !(dur > 0)) return original();
    const k = Math.min(1, 720 / Math.min(v.videoWidth, v.videoHeight));
    cv.width = Math.round(v.videoWidth * k / 2) * 2; cv.height = Math.round(v.videoHeight * k / 2) * 2;
    const g = cv.getContext('2d'), st = cv.captureStream(30), C = [];
    const rec = new MediaRecorder(st, { mimeType: tipo, videoBitsPerSecond: 2e6 });
    rec.ondataavailable = e => { if (e.data.size) C.push(e.data); };
    v.currentTime = ini; await new Promise(ok => { v.onseeked = ok; setTimeout(ok, 3000); });
    const parado = new Promise(ok => rec.onstop = ok);
    g.drawImage(v, 0, 0, cv.width, cv.height); rec.start(1000); await v.play();
    await new Promise((ok, ko) => {
      let ult = v.currentTime, quieto = 0;
      const vigila = setInterval(() => {   // si el teléfono pausa el vídeo (pantalla apagada, otra app), se intenta seguir
        if (v.currentTime > ult) { ult = v.currentTime; quieto = 0; return; }
        if (++quieto >= 15) { clearInterval(vigila); ko(new Error('pausa')); } else v.play().catch(() => {});
      }, 1000);
      const paso = () => {
        g.drawImage(v, 0, 0, cv.width, cv.height); onP?.(Math.min(1, (v.currentTime - ini) / dur));
        if (v.ended || v.currentTime >= fin) { clearInterval(vigila); return ok(); }
        v.requestVideoFrameCallback ? v.requestVideoFrameCallback(paso) : requestAnimationFrame(paso);
      };
      paso();
    });
    v.pause(); rec.stop(); await parado; st.getTracks().forEach(t => t.stop());
    const blob = new Blob(C, { type: tipo.split(';')[0] });
    if (!blob.size) return original();
    if (blob.size > VID_MB * 1048576) throw new Error('grande');
    return { blob, ext: /mp4/.test(tipo) ? 'mp4' : 'webm', dur };
  } finally { v.remove(); URL.revokeObjectURL(src); }
}
const VID_MIME = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' };
function vidSube(url, blob, ext, onP) {
  return new Promise((ok, ko) => {
    const x = new XMLHttpRequest(); x.open('PUT', url); x.setRequestHeader('Content-Type', VID_MIME[ext]); x.setRequestHeader('x-upsert', 'false');
    x.upload.onprogress = e => { if (e.lengthComputable) onP?.(e.loaded / e.total); };
    x.onload = () => x.status < 300 ? ok() : ko(new Error('subida ' + x.status)); x.onerror = () => ko(new Error('red')); x.send(blob);
  });
}
const vidMenor = () => { const a = db.athletes.find(x => x.id === coach()?.aid) ?? athlete(); return !!(a?.age && a.age < 18); };
// lo que se envía: elegir, recortar, nota y botón
function vidNuevo() {
  const box = $('#vdNew'), w = vidQuien(); if (!box) return;
  if (w?.q !== 'a') { box.innerHTML = ''; return; }
  if (VID.prev) { URL.revokeObjectURL(VID.prev); VID.prev = null; }
  if (!VID.file) {
    const men = vidMenor(), tut = localStorage.getItem('saltolab_vidtutor') === '1';
    box.innerHTML = `<p style="margin:0 0 8px"><span>Graba o elige un vídeo de hasta 30 segundos.</span> <span class="mut">Se envía sin sonido, lo ven solo tu entrenador y sus ayudantes, y se borra a los 30 días.</span></p>`
      + (men ? `<label class="chk" style="margin:0 0 8px"><input type="checkbox" id="vdTut"${tut ? ' checked' : ''}> <span>Mi madre, mi padre o mi tutor saben que envío vídeos a mi entrenador.</span></label>` : '')
      + `<button class="mark set" id="vdElegir"${men && !tut ? ' disabled' : ''}><svg class="ic" aria-hidden="true"><use href="#i-grabar"/></svg><span>Grabar o elegir un vídeo</span></button>`
      + (VID.msg ? `<p style="margin:8px 0 0">${VID.msg}</p>` : '');
    $('#vdTut')?.addEventListener('change', e => { localStorage.setItem('saltolab_vidtutor', e.target.checked ? '1' : '0'); vidNuevo(); });
    $('#vdElegir').onclick = () => { VID.msg = ''; $('#vdFile').value = ''; $('#vdFile').click(); };
    return;
  }
  VID.prev = URL.createObjectURL(VID.file);
  const largo = VID.dur > VID_S + 0.5;
  box.innerHTML = `<video id="vdPrev" src="${VID.prev}" muted playsinline controls preload="metadata" style="width:100%;max-height:50vh;border-radius:12px;background:#000"></video>`
    + (largo ? `<label style="display:block;margin-top:8px"><span>Dura</span> ${vidSeg(VID.dur)}<span>: se envían 30 segundos desde el</span> <b id="vdIniT">${vidSeg(VID.ini)}</b>
      <input type="range" id="vdIni" min="0" max="${Math.floor(VID.dur - VID_S)}" step="1" value="${VID.ini}" style="width:100%"></label>` : '')
    + `<label style="display:block;margin-top:8px">Qué quieres que mire tu entrenador<textarea id="vdTxt" maxlength="200" rows="2" style="width:100%" placeholder="Por ejemplo: la caída del salto"></textarea></label>`
    + `<div class="row"><button class="mark set" id="vdGo"${VID.busy ? ' disabled' : ''}>Enviar a mi entrenador</button><button id="vdNo"${VID.busy ? ' disabled' : ''}>Cancelar</button></div>`
    + `<p id="vdMsg" style="margin:8px 0 0">${VID.msg}</p>`;
  $('#vdIni')?.addEventListener('input', e => { VID.ini = +e.target.value; $('#vdIniT').textContent = vidSeg(VID.ini); const p = $('#vdPrev'); if (p) p.currentTime = VID.ini; });
  $('#vdNo').onclick = () => { VID.file = null; VID.msg = ''; vidNuevo(); };
  $('#vdGo').onclick = vidEnvia;
}
$('#vdFile').onchange = async e => {
  const f = e.target.files?.[0]; if (!f) return;
  if (!/^video\//.test(f.type) && !/\.(mp4|mov|webm|m4v)$/i.test(f.name)) { VID.msg = 'Ese archivo no es un vídeo.'; return vidNuevo(); }
  const v = document.createElement('video'), u = URL.createObjectURL(f); v.preload = 'metadata'; v.muted = true; v.src = u;
  VID.dur = await new Promise(ok => { v.onloadedmetadata = () => ok(isFinite(v.duration) ? v.duration : 0); v.onerror = () => ok(-1); setTimeout(() => ok(0), 8000); });
  URL.revokeObjectURL(u);
  if (VID.dur < 0) { VID.msg = 'Este teléfono no puede abrir ese vídeo. Prueba con otro.'; return vidNuevo(); }
  Object.assign(VID, { file: f, ini: 0, msg: '' }); vidNuevo();
};
async function vidEnvia() {
  const c = coach(); if (!c || !VID.file || VID.busy) return;
  if (!navigator.onLine) { VID.msg = 'Sin conexión: el vídeo se envía con internet.'; return vidNuevo(); }
  const txt = ($('#vdTxt')?.value || '').trim().slice(0, 200), pon = t => { VID.msg = t; const m = $('#vdMsg'); if (m) m.textContent = t; };
  VID.busy = true; vidNuevo(); $('#vdTxt') && ($('#vdTxt').value = txt);
  try {
    pon('Preparando el vídeo… deja Ímpetu abierta.');
    const P = await vidPrepara(VID.file, VID.ini, p => pon(`Preparando el vídeo… ${Math.round(p * 100)} %`));
    const id = uid(), mb = Math.max(0.01, Math.round(P.blob.size / 1048576 * 100) / 100);
    pon('Enviando…');
    const { url } = await vidApi({ op: 'subir', id, ext: P.ext, mb });
    await vidSube(url, P.blob, P.ext, p => pon(`Enviando… ${Math.round(p * 100)} %`));
    db.videos.push({ id, u: Date.now(), athlete: c.aid, date: new Date().toISOString(), dur: Math.round(P.dur * 10) / 10, mb, ext: P.ext, txt });
    vidBlobs.set(id, URL.createObjectURL(P.blob)); persist();
    VID.file = null; VID.msg = 'Enviado ✓ Tu entrenador lo verá en su app y te contestará aquí.'; sonido?.('guardar');
  } catch (e) {
    VID.msg = e.message === 'largo' ? 'Este teléfono no puede recortar el vídeo: recórtalo a 30 segundos en la galería y vuelve a elegirlo.'
      : e.message === 'grande' ? 'El vídeo pesa demasiado (más de 15 MB). Recórtalo en la galería o grábalo más corto.'
      : e.message === 'formato' ? 'Este teléfono no puede abrir ese vídeo. Prueba con otro.'
      : e.message === 'pausa' ? 'Se pausó mientras se preparaba. Deja Ímpetu abierta y con la pantalla encendida, e inténtalo de nuevo.'
      : e.message === 'cupo' ? 'Tu equipo llegó al límite de vídeos guardados. Los vídeos se borran solos a los 30 días; también puedes borrar los tuyos que ya vio tu entrenador.'
      : e.st === 403 ? 'Tu entrenador te quitó del equipo o renovó tu acceso. Pídele una nueva invitación.'
      : 'No se pudo enviar (¿hay internet?). Inténtalo de nuevo.';
  } finally { VID.busy = false; vidNuevo(); renderVid(); }
}
// las listas: el atleta ve los suyos; el entrenador, los que no ha visto de todo el equipo y los del atleta elegido
function vidFila(v, nom) {
  const n = db.notes.filter(x => x.ref === v.id).length, vivo = vidVivo(v), nuevo = vidQuien()?.q !== 'a' && vivo && !vidVistos().has(v.id);
  return `<button class="vdFila${VID.sel === v.id ? ' on' : ''}" data-vdab="${esc(v.id)}"><svg class="ic" aria-hidden="true"><use href="#i-video"/></svg><span>`
    + (nom ? `<b translate="no">${esc(nom)}</b> · ` : '') + `<span>${new Date(v.date).toLocaleDateString()}</span> · ${vidSeg(v.dur)}`
    + (v.txt ? `<br><span class="mut" translate="no">«${esc(v.txt)}»</span>` : '')
    + `<br><span class="mut">${!vivo ? '<span>Se borró a los 30 días</span>' : n ? `<span>${n === 1 ? '1 comentario' : `${n} comentarios`}</span>` : '<span>Sin comentarios todavía</span>'}</span>`
    + `</span>${nuevo ? '<em class="badge lv1">Nuevo</em>' : ''}</button>`;
}
function renderVid() {
  const box = $('#vdLista'); if (!box) return;
  const w = vidQuien(), D = (L) => L.sort((x, y) => x.date < y.date ? 1 : -1);
  if (!w) {
    const atl = localStorage.getItem('saltolab_perfil') === 'atleta';
    box.innerHTML = `<p style="margin:0">${atl ? 'Para enviar vídeos a tu entrenador, únete a su equipo con la invitación que te dio.' : 'Tus atletas te envían vídeos aquí cuando se unen a tu equipo con su invitación.'}</p>`
      + `<button id="vdEq" style="margin-top:8px">${atl ? 'Unirme a un equipo' : 'Invitar a mis atletas'}</button>`;
    $('#vdEq').onclick = () => { $('#teamErr').textContent = ''; showTeam(); showCoach(); renderGroups(); $('#teamDlg').showModal(); };
    $('#vdVer').innerHTML = ''; VID.sel = null; return;
  }
  if (!$('#vdNew').childElementCount) vidNuevo();
  let h = '';
  if (w.q === 'a') {
    const M = D(db.videos.filter(v => v.athlete === w.ath));
    h = M.length ? `<h3 class="vdH">Tus vídeos</h3>${M.map(v => vidFila(v)).join('')}` : '';
  } else {
    const vis = vidVistos(), N = D(db.videos.filter(v => vidVivo(v) && !vis.has(v.id) && db.athletes.some(a => a.id === v.athlete)));
    const a = athlete(), M = D(db.videos.filter(v => v.athlete === a.id));
    h = (N.length ? `<h3 class="vdH"><span>Sin ver</span> (${N.length})</h3>${N.map(v => vidFila(v, db.athletes.find(x => x.id === v.athlete)?.name)).join('')}` : '<p class="mut" style="margin:0">No tienes vídeos nuevos.</p>')
      + `<h3 class="vdH"><span>De</span> <span translate="no">${esc(a.name)}</span></h3>`
      + (M.length ? M.map(v => vidFila(v)).join('') : '<p class="mut" style="margin:0">Todavía no te ha enviado vídeos.</p>');
  }
  box.innerHTML = h;
  box.querySelectorAll('[data-vdab]').forEach(b => b.onclick = () => vidAbre(b.dataset.vdab));
  vidComentarios();
}
// el reproductor: cámara lenta, cuadro a cuadro y comentarios en el segundo exacto
async function vidAbre(id, s) {
  const v = db.videos.find(x => x.id === id), box = $('#vdVer'); if (!v || !box) return;
  VID.sel = id; const w = vidQuien(), nom = db.athletes.find(x => x.id === v.athlete)?.name ?? '';
  if (w?.q !== 'a') vidVisto(id);
  const puede = w && w.q !== 'a' && !db.ro, borra = w && (w.q === 'a' || w.q === 'h');
  box.innerHTML = `<div class="vdCaja"><div class="vdTit"><b>${w?.q === 'a' ? '<span>Tu vídeo</span>' : `<span translate="no">${esc(nom)}</span>`}</b> · <span>${new Date(v.date).toLocaleDateString()}</span><button class="vdLnk" id="vdCerrar">Cerrar</button></div>`
    + (v.txt ? `<p style="margin:4px 0 8px" translate="no">«${esc(v.txt)}»</p>` : '')
    + (vidVivo(v) ? `<video id="vdPlay" playsinline controls muted preload="auto" style="width:100%;max-height:60vh;border-radius:12px;background:#000"></video>
      <div class="row vdCtl"><button data-vdv="0.25">0,25×</button><button data-vdv="0.5">0,5×</button><button data-vdv="1" class="on">1×</button><button data-vdq="-1" aria-label="Cuadro anterior">‹</button><button data-vdq="1" aria-label="Cuadro siguiente">›</button></div>
      <p class="mut" id="vdEst" style="margin:4px 0 0">Cargando el vídeo…</p>`
      : '<p class="mut">Este vídeo se borró a los 30 días. Los comentarios siguen aquí.</p>')
    + `<div id="vdCms"></div>`
    + (puede && vidVivo(v) ? `<label style="display:block;margin-top:8px">Comentario<textarea id="vdCm" maxlength="300" rows="2" style="width:100%" placeholder="Por ejemplo: la rodilla se va hacia dentro al caer"></textarea></label>
      <button class="mark set" id="vdCmGo">Comentar en el <span id="vdCmT">0:00</span></button>` : '')
    + (borra ? `<p style="margin:12px 0 0"><button class="vdLnk" id="vdBorra">Borrar este vídeo</button></p>` : '') + `</div>`;
  $('#vdCerrar').onclick = () => { VID.sel = null; box.innerHTML = ''; renderVid(); };
  renderVid(); box.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  const P = $('#vdPlay');
  if (P) {
    box.querySelectorAll('[data-vdv]').forEach(b => b.onclick = () => { P.playbackRate = +b.dataset.vdv; box.querySelectorAll('[data-vdv]').forEach(x => x.classList.toggle('on', x === b)); });
    box.querySelectorAll('[data-vdq]').forEach(b => b.onclick = () => { P.pause(); P.currentTime = Math.max(0, Math.min(P.duration || 0, P.currentTime + b.dataset.vdq / 30)); });
    P.ontimeupdate = () => { const t = $('#vdCmT'); if (t) t.textContent = vidSeg(P.currentTime); };
    try { P.src = await vidTrae(v); $('#vdEst').textContent = ''; if (s != null) P.onloadedmetadata = () => { P.currentTime = s; }; }
    catch (e) { $('#vdEst').textContent = e.st === 404 ? 'Este vídeo ya no está en el servidor (se borran a los 30 días).' : e.st === 403 ? 'Ya no tienes acceso a este vídeo.' : 'No se pudo cargar el vídeo (¿hay internet?).'; }
  }
  $('#vdCmGo')?.addEventListener('click', () => {
    const t = $('#vdCm').value.trim(); if (!t) return $('#vdCm').focus();
    db.notes.push({ id: uid(), u: Date.now(), athlete: v.athlete, date: new Date().toISOString(), text: t.slice(0, 300), ref: v.id, s: Math.round((P?.currentTime || 0) * 10) / 10 });
    $('#vdCm').value = ''; persist(); vidComentarios(); renderVid(); sonido?.('guardar');
  });
  $('#vdBorra')?.addEventListener('click', async () => {
    if (!await pregunta('¿Borrar este vídeo? Se borra también del teléfono de tu entrenador y no se puede recuperar. Los comentarios quedan.', { si: 'Borrar', peligro: true })) return;
    try { if (vidVivo(v)) await vidApi({ op: 'borrar', id: v.id, ext: v.ext, ath: v.athlete }); }
    catch (e) { if (e.st !== 404) return aviso('No se pudo borrar (¿hay internet?). Inténtalo de nuevo.'); }
    const i = db.videos.findIndex(x => x.id === v.id); if (i >= 0) db.videos.splice(i, 1);
    db.deleted.push({ id: v.id, kind: 'video', u: Date.now() }); const u = vidBlobs.get(v.id); if (u) { URL.revokeObjectURL(u); vidBlobs.delete(v.id); }
    VID.sel = null; box.innerHTML = ''; persist(); renderVid();
  });
  vidComentarios();
}
function vidComentarios() {
  const box = $('#vdCms'); if (!box || !VID.sel) return;
  const L = db.notes.filter(n => n.ref === VID.sel).sort((x, y) => (x.s ?? 0) - (y.s ?? 0) || (x.date < y.date ? -1 : 1));
  box.innerHTML = L.length ? `<h3 class="vdH">Comentarios</h3>` + L.map(n => `<p class="vdCm"><button class="vdLnk" data-vds="${n.s ?? 0}">${vidSeg(n.s)}</button> <span translate="no">${esc(n.text)}</span></p>`).join('')
    : (vidQuien()?.q === 'a' ? '<p class="mut" style="margin:8px 0 0">Tu entrenador todavía no lo ha comentado.</p>' : '');
  box.querySelectorAll('[data-vds]').forEach(b => b.onclick = () => { const P = $('#vdPlay'); if (P) { P.pause(); P.currentTime = +b.dataset.vds; } });
}
// atajo desde la tarjeta «De tu entrenador» y desde Hoy del entrenador
function vidIr(id, s) { setMode('tools'); toolOpen(TOOLS.find(x => x.t.startsWith('Vídeos para el entrenador'))); if (id) vidAbre(id, s); }
// ---------- calor (WBGT) y altitud ----------
// límites de WBGT (°C) de la ISO 7243 según el gasto (moderado, alto, muy alto), aclimatado / no aclimatado (Brimicombe 2024)
const HC_LIM = { m: [28, 26], a: [26, 23], x: [25, 20] };
const hcWbgt = (t, rh) => 0.567 * t + 0.393 * (rh / 100 * 6.105 * Math.exp(17.27 * t / (237.7 + t))) + 3.94;   // fórmula simple (ACSM 1987); se queda corta al sol
const HC_LV = [['g', 'Bajo', 'Sin restricciones. Pausas normales (unos 10 minutos por hora) y beber según la sed.'],
  ['y', 'Moderado', 'Pausas a la sombra de 12–15 minutos por hora, bebida fresca a mano y más cuidado con quien no está acostumbrado al calor.'],
  ['o', 'Alto', 'Baja la intensidad, 2 horas como máximo y pausas de 20–30 minutos por hora. Quita el equipo de protección (cascos, petos) en el trabajo físico.'],
  ['r', 'Muy alto', 'Cambia la hora (temprano en la mañana o al atardecer) o entrena bajo techo. Si no se puede, solo trabajo muy suave y 1 hora como máximo; con calor extremo, suspende.']];
const AL_CIU = [['Bogotá', 2600], ['Tunja', 2800], ['Pasto', 2530], ['Manizales', 2150], ['Popayán', 1760], ['Medellín', 1500], ['Armenia', 1480], ['Pereira', 1410], ['Ibagué', 1280], ['Cali', 1000], ['Bucaramanga', 960], ['Villavicencio', 470], ['Neiva', 440], ['Cúcuta', 320], ['Montería', 20], ['Barranquilla', 20], ['Santa Marta', 10], ['Cartagena', 5], ['Quito', 2850], ['La Paz', 3640], ['Ciudad de México', 2240]];
const alDrop = h => Math.max(0, (h - 300) / 1000 * 6.3);   // % de VO2máx perdido frente a 300 m (Wehrlin y Hallén 2006)
let hcIni = false;
function renderCalor() {
  if (!hcIni) { hcIni = true; const o = '<option value="">Otra altura</option>' + AL_CIU.map(([n]) => `<option>${n}</option>`).join('');
    $('#alDe').innerHTML = o; $('#alA').innerHTML = o; const P = JSON.parse(localStorage.getItem('saltolab_alt') || '{}');
    if (P.de != null) $('#alDeM').value = P.de; if (P.a != null) $('#alAM').value = P.a; $('#alDe').value = P.cde ?? ''; $('#alA').value = P.ca ?? ''; }
  const t = parseFloat($('#hcT').value), rh = parseFloat($('#hcH').value), wm = parseFloat($('#hcW').value), sol = $('#hcSol').value === '1', it = $('#hcInt').value, ac = $('#hcAc').value === '1';
  const med = isFinite(wm), W = med ? wm : isFinite(t) && rh >= 0 && rh <= 100 ? hcWbgt(t, rh) : NaN;
  if (!isFinite(W)) $('#hcOut').innerHTML = '<p class="mut" style="margin:0">Escribe la temperatura y la humedad del lugar (las da cualquier app del clima), o el WBGT si tienes un medidor.</p>';
  else {
    const lim = HC_LIM[it][ac ? 0 : 1], d = W - lim; let lv = d < -2 ? 0 : d < 0 ? 1 : d < 3 ? 2 : 3; const sube = !med && sol && lv < 3; if (sube) lv++;
    const L = HC_LV[lv], a = athlete(), menor = a.age > 0 && a.age < 18;
    $('#hcOut').innerHTML = `<div class="stats"><div>${med ? 'WBGT medido' : 'WBGT estimado'}<b>${fx(W, 1, '°C')}</b></div><div>Límite para esta intensidad<b>${fx(lim, 0, '°C')}</b></div><div>Riesgo por calor<b><i class="dot ${L[0] === 'o' ? 'y' : L[0]}" aria-hidden="true"${L[0] === 'o' ? ' style="background:#ff9f43"' : ''}></i>${L[1]}</b></div></div>`
      + `<p style="margin:8px 0 0">${L[2]}</p>` + (sube ? '<p class="mut" style="margin:4px 0 0">Se subió un nivel porque es pleno sol y el WBGT es estimado.</p>' : '')
      + (!ac && lv >= 1 ? '<p class="mut" style="margin:4px 0 0">Sin aclimatación el cuerpo suda peor y se calienta antes: quien viene de tierra fría (Bogotá, Tunja, Pasto) necesita unas 2 semanas para adaptarse.</p>' : '')
      + (menor && lv >= 1 ? '<p class="mut" style="margin:4px 0 0">Los niños y adolescentes necesitan pausas y bebida más a menudo: que no esperen a tener sed.</p>' : '');
  }
  const de = parseFloat($('#alDeM').value), A = parseFloat($('#alAM').value);
  localStorage.setItem('saltolab_alt', JSON.stringify({ de: isFinite(de) ? de : null, a: isFinite(A) ? A : null, cde: $('#alDe').value, ca: $('#alA').value }));
  if (!isFinite(de) || !isFinite(A)) return $('#alOut').innerHTML = '<p class="mut" style="margin:0">Elige dónde vive y a dónde va a entrenar o competir.</p>';
  const dif = A - de, dv = alDrop(A) - alDrop(de); let h;
  if (Math.abs(dif) < 700) h = '<p style="margin:0">La diferencia de altura es pequeña: casi no cambia el rendimiento.</p>';
  else if (dif > 0) h = `<p style="margin:0"><b><span>El VO₂máx baja cerca de</span> ${fx(dv, 0, '%')}</b> <span>frente a donde vive: en las pruebas largas el mismo ritmo cuesta más.</span></p><ul style="margin:6px 0 0;padding-left:18px">`
    + '<li>Los primeros 2 o 3 días, sesiones más suaves; guíate por el pulso y el RPE, no por el ritmo.</li><li>Bebe más: el aire de la altura es seco. Las primeras noches se duerme peor.</li>'
    + '<li>Los sprints y los saltos casi no se afectan: el aire es menos denso.</li>'
    + (A >= 2100 ? '<li>Para que suba la hemoglobina hace falta quedarse al menos 2 semanas por encima de 2100 m. Antes de una concentración en la altura, revisa el hierro (ferritina) con el médico.</li>' : '') + '</ul>';
  else h = `<p style="margin:0"><b><span>Desciende</span> ${fx(-dif, 0, 'm')}</b>: <span>la resistencia rinde mejor que en casa, y la adaptación a la altura se va perdiendo en unas semanas.</span></p>`
    + (A < 800 ? '<p style="margin:6px 0 0">En tierra caliente, mira arriba el riesgo por calor: si no está acostumbrado, llega con tiempo o aclimátate antes, y lleva bebida con sal.</p>' : '');
  $('#alOut').innerHTML = h;
}
['#hcT', '#hcH', '#hcW', '#hcSol', '#hcInt', '#hcAc', '#alDeM', '#alAM'].forEach(id => $(id).addEventListener('input', renderCalor));
['#alDe', '#alA'].forEach(id => $(id).onchange = () => { const c = AL_CIU.find(([n]) => n === $(id).value); if (c) $(id + 'M').value = c[1]; renderCalor(); });
['#alDeM', '#alAM'].forEach(id => $(id).addEventListener('input', () => { const s = $(id.slice(0, -1)), c = AL_CIU.find(([n]) => n === s.value); if (c && String(c[1]) !== $(id).value) s.value = ''; }));
$('#hcSud').onclick = () => toolOpen(TOOLS.find(t => t.t.startsWith('Tasa de sudoración')));
// --- ciclo menstrual: solo en este teléfono (localStorage), nunca en db ni en la nube ---
const CY = () => { try { return (JSON.parse(localStorage.getItem('saltolab_cy')) || []).sort(); } catch { return []; } };
function cyInfo(day = dayKey(Date.now())) {
  const S = CY(), D = S.slice(1).map((d, i) => (Date.parse(d) - Date.parse(S[i])) / 864e5).filter(x => x >= 21 && x <= 45);
  const L = D.length ? Math.round(mean(D)) : 28, st = S.filter(d => d <= day).at(-1); if (!st) return { L, n: D.length };
  const dc = Math.round((Date.parse(day) - Date.parse(st)) / 864e5) + 1, ov = L - 14;
  return { L, n: D.length, st, dc, ph: dc <= 5 ? 'menstrual' : dc < ov - 1 ? 'folicular' : dc <= ov + 1 ? 'ovulatoria (estimada)' : dc <= L ? 'lútea' : null, next: new Date(Date.parse(st) + L * 864e5) };
}
function renderCy() {
  const c = cyInfo(), a = athlete();
  $('#oCyDay').textContent = c.dc ? `${c.dc}${c.ph ? ' · ' + c.ph : ''}` : '—';
  $('#oCyLen').textContent = c.n ? `${c.L} días` : '—'; $('#oCyNext').textContent = c.next ? c.next.toLocaleDateString() : '—';
  // CMJ de esta atleta por fase (solo con 3 o más saltos en cada fase)
  const by = {}; if (a && CY().length) db.jumps.filter(j => j.athlete === a.id && j.type === 'CMJ' && !(j.load > 0)).forEach(j => { const ph = cyInfo(dayKey(j.date)).ph?.split(' ')[0]; if (ph) (by[ph] ??= []).push(j.h); });
  const P = Object.entries(by).filter(([, v]) => v.length >= 3);
  $('#cyTxt').innerHTML = !CY().length ? 'Guarda el primer día de tu último periodo para empezar.' : c.dc > c.L + 7 ? 'El periodo se ha retrasado más de una semana respecto a tu media: si pasa a menudo, consúltalo con un profesional de la salud.'
    : P.length >= 2 ? 'Tu CMJ por fase: ' + P.map(([k, v]) => `${k} ${fx(mean(v), 1, 'cm')} (${v.length})`).join(' · ') : c.n < 2 ? 'Con 3 periodos guardados la app calcula tu duración media.' : '';
}
$('#cyDate').value = dayKey(Date.now());
$('#cySave').onclick = () => { const d = $('#cyDate').value; if (!d) return; const S = CY(); if (!S.includes(d)) S.push(d); localStorage.setItem('saltolab_cy', JSON.stringify(S.sort().slice(-24))); renderCy(); };
$('#cyDel').onclick = async () => { if (await pregunta('¿Borrar todos los datos del ciclo de este teléfono?')) { localStorage.removeItem('saltolab_cy'); renderCy(); } };
// --- saltos en un video de partido: tiempo de vuelo de cada salto (h = g·t²/8) del jugador más visible ---
function mjCount(S, Hcm = 175) {
  const J = []; let air = null, w0 = 0, gnd = false;   // gnd: en el frame anterior estaba en el suelo
  for (let i = 0; i < S.length; i++) {
    const e = S[i]; while (S[w0].t < e.t - 1.5) w0++;
    if (!air) { const W = S.slice(w0, i + 1).map(x => x.fy); if (W.length < 8) continue; const fl = vbPct(W, 0.85), th = 0.03 * e.sp;
      const up = fl - e.fy > th; if (up && gnd) air = { t: e.t, fl, th, sp: e.sp }; gnd = !up; }
    else if (air.fl - e.fy <= air.th) {
      // tiempo por encima del umbral → altura sobre el umbral; se le suma el umbral (h = g·t²/8 + umbral)
      const T = e.t - air.t, h = 981 * T * T / 8 + air.th / air.sp * Hcm;
      if (T >= 0.15 && T <= 1.0 && h >= 10 && Math.abs(e.sp - air.sp) < 0.2 * air.sp) J.push({ t: air.t, h });
      air = null; gnd = true;
    } else if (e.t - air.t > 1.2) air = null, gnd = false;   // demasiado largo: no es un salto (cambio de persona, cámara…)
  }
  return J;
}
let MJ = null;
$('#mjGo').onclick = async () => {
  const f = $('#mjFile').files[0], V = $('#mjV'); if (!f) return alert('Elige un video.');
  if (!('requestVideoFrameCallback' in V)) return alert('Este navegador no permite analizar el video fotograma a fotograma. Prueba con Chrome.');
  MJ = null; $('#mjSave').classList.add('hide'); V.classList.remove('hide'); V.src = URL.createObjectURL(f); $('#mjTxt').textContent = 'Cargando el detector…';
  const lm = await liveLm(LIVE.lite).catch(() => null); if (!lm) return $('#mjTxt').textContent = 'No se pudo cargar el detector (la primera vez hace falta internet).';
  const S = [], done = new Promise(r => V.onended = r);
  const step = (now, md) => {
    LIVE.ts = Math.max((LIVE.ts ?? 0) + 1, performance.now()); const L = lm.detectForVideo(V, LIVE.ts).landmarks?.[0];
    if (L) { const P = L.map(q => [q.x * V.videoWidth, q.y * V.videoHeight]); S.push({ t: md.mediaTime, fy: vbFoot(P), sp: vbSpx(P) }); }
    $('#mjTxt').textContent = `Analizando… ${fx(V.currentTime / V.duration * 100, 0, '%')}`;
    if (!V.ended) V.requestVideoFrameCallback(step);
  };
  V.requestVideoFrameCallback(step); await V.play(); await done;
  const J = mjCount(S, athlete()?.cm || 175), dur = S.length ? S.at(-1).t - S[0].t : 0, fps = S.length / Math.max(dur, 1e-3);
  if (!J.length) return $('#mjTxt').textContent = 'No se detectaron saltos. Revisa que la cámara esté fija y el jugador entero en la imagen.';
  MJ = { n: J.length, h: mean(J.map(x => x.h)), max: Math.max(...J.map(x => x.h)), dur: Math.round(dur) };
  $('#mjTxt').innerHTML = `<b>${MJ.n} saltos</b> en ${fx(dur / 60, 1, 'min')} · altura media ${fx(MJ.h, 1, 'cm')} · máxima ${fx(MJ.max, 1, 'cm')}${fps < 25 ? ` · video a ${fx(fps, 0)} fps: alturas con menos precisión` : ''}`;
  $('#mjSave').classList.remove('hide');
};
$('#mjSave').onclick = () => { if (!MJ) return; pushTest({ test: 'mjump', ...MJ }); $('#mjSave').classList.add('hide'); $('#mjTxt').textContent += ' · guardado.'; };
// --- tobillo con la cámara: inclinación de la tibia en la rodilla a la pared (ángulo con la vertical) ---
$('#mobCam').onclick = async () => {
  $('#lvBody').innerHTML = `<h2>Tobillo con la cámara</h2><div style="position:relative"><video id="mcV" playsinline muted autoplay style="width:100%;display:block;border-radius:10px;background:#000"></video><canvas id="mcC" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
    <p id="mcTxt" style="font-weight:600">Cargando el detector…</p><p class="mut">Teléfono quieto y derecho, de lado y a la altura de la rodilla. Haz la rodilla a la pared y quédate quieto 2 segundos. Error típico de ±3°.</p>
    <div class="row"><button id="mcL" style="flex:1">Usar para la izquierda</button><button id="mcR" style="flex:1">Usar para la derecha</button></div>`;
  $('#lvDlg').showModal();
  let st; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } }); } catch (e) { $('#mcTxt').textContent = 'No se pudo abrir la cámara: ' + e.message; return; }
  const V = $('#mcV'); V.srcObject = st; $('#lvDlg').addEventListener('close', () => st.getTracks().forEach(t => t.stop()), { once: true });
  const lm = await liveLm(LIVE.lite).catch(() => null); if (!lm) { $('#mcTxt').textContent = 'No se pudo cargar el detector (la primera vez hace falta internet).'; return; }
  const A = [], ang = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1)) * 180 / Math.PI; };
  const tick = () => {
    if (!$('#lvDlg').open || !$('#mcC')) return;
    if (V.videoWidth) {
      LIVE.ts = Math.max((LIVE.ts ?? 0) + 1, performance.now()); const L = lm.detectForVideo(V, LIVE.ts).landmarks?.[0], c = $('#mcC'), g = c.getContext('2d');
      if (c.width !== V.videoWidth) { c.width = V.videoWidth; c.height = V.videoHeight; } g.clearRect(0, 0, c.width, c.height);
      if (L) {   // la pierna adelantada es la de la rodilla más doblada
        const P = L.map(q => [q.x * c.width, q.y * c.height]), [k, an] = [[23, 25, 27], [24, 26, 28]].map(([h, k, a]) => [P[k], P[a], ang(P[h], P[k], P[a])]).sort((x, y) => x[2] - y[2])[0];
        A.push(Math.atan2(Math.abs(k[0] - an[0]), an[1] - k[1]) * 180 / Math.PI); if (A.length > 30) A.shift();
        g.lineWidth = 6; g.strokeStyle = '#73e2a7'; g.beginPath(); g.moveTo(...k); g.lineTo(...an); g.stroke();
        g.setLineDash([10, 8]); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(an[0], an[1]); g.lineTo(an[0], k[1]); g.stroke(); g.setLineDash([]);
        $('#mcTxt').textContent = `Inclinación de la tibia: ${fx(vbPct(A, 0.5), 0, '°')}`;
      } else $('#mcTxt').textContent = 'No se ve la pierna entera.';
    }
    requestAnimationFrame(tick);
  };
  tick();
  const use = id => { if (A.length < 10) return alert('Quédate quieto un momento para que la medida se estabilice.'); $('#mobEx').value = 'lungeA'; $(id).value = Math.round(vbPct(A, 0.5)); $(id).dispatchEvent(new Event('input', { bubbles: true })); A.length = 0; };
  $('#mcL').onclick = () => use('#mobL'); $('#mcR').onclick = () => use('#mobR');
};
// --- maduración guardada: sirve para agrupar a los jóvenes en Comparar (Cumming 2017) ---
const matBand = off => off < -1 ? 'antes del estirón' : off <= 1 ? 'en el estirón' : 'después del estirón';
$('#mSave').onclick = () => {
  const a = athlete(), bd = Date.parse($('#mBirth').value), age = isFinite(bd) ? (Date.now() - bd) / (365.25 * 864e5) : a.age;
  const off = CALC.moore(a.sex ?? 'M', age, nv('#mCm') || a.cm, nv('#mSit'));
  if (!isFinite(off)) return alert(`Escribe la fecha de nacimiento${a.sex === 'F' ? '' : ' y la talla sentado'}.`);
  pushTest({ test: 'mat', off: Math.round(off * 10) / 10, age: Math.round(age * 10) / 10 });
};
// --- maduración, 30-15 IFT, Y-Balance, movilidad, intervalos y sudoración ---
let ybCur = null;
function calcNew(sex, kg, cm, age) {
  const bd = Date.parse($('#mBirth').value), mAge = isFinite(bd) ? (Date.now() - bd) / (365.25 * 864e5) : age;
  const off = CALC.moore(sex, mAge, nv('#mCm') || cm, nv('#mSit'));
  $('#mSitL').classList.toggle('hide', sex === 'F');
  $('#oMAge').textContent = fx(mAge, 1, 'años');
  $('#oMOff').textContent = isFinite(off) ? (off > 0 ? '+' : '') + fx(off, 1, 'años') : '—';
  $('#oMPhv').textContent = fx(mAge - off, 1, 'años');
  $('#oMTxt').textContent = !isFinite(off) ? `Escribe la fecha de nacimiento${sex === 'F' ? '' : ' y la talla sentado'}.`
    : off < -1 ? 'Antes del estirón (pre-pico).' : off <= 1 ? 'Alrededor del pico de crecimiento: etapa sensible. Ajusta el volumen de saltos y las cargas altas y vigila dolores de rodilla o talón.'
    : 'Después del pico de crecimiento (post-pico).';
  const vift = nv('#tIft');
  $('#oIftVo2').textContent = fx(CALC.iftVo2(vift, sex, age, kg), 1, 'ml/kg/min');
  if (vift && !age) $('#oIftVo2').innerHTML = '<small>falta la edad</small>';
  const y = k => nv('#y' + k), leg = nv('#yLeg'), cL = CALC.ybal(y('AL'), y('PML'), y('PLL'), leg), cR = CALC.ybal(y('AR'), y('PMR'), y('PLR'), leg), dA = Math.abs(y('AL') - y('AR'));
  $('#oYL').textContent = fx(cL, 1, '%'); $('#oYR').textContent = fx(cR, 1, '%'); $('#oYA').textContent = fx(dA, 1, 'cm');
  ybCur = isFinite(cL) && isFinite(cR) ? { test: 'ybal', left: cL, right: cR, d: dA } : null;
  const fl = [dA > 4 && `<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Diferencia anterior de ${fx(dA, 1, 'cm')} (más de 4 cm): más riesgo de lesión.`,
    sex === 'F' && Math.min(cL, cR) < 94 && '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Compuesto menor de 94 %: en mujeres se asoció a más riesgo de lesión.'].filter(Boolean);
  $('#oYTxt').innerHTML = ybCur ? fl.join(' ') || '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>Sin señales de riesgo según los criterios de Plisky (2006).' : '';
  const ml = nv('#mobL'), mr = nv('#mobR'), mu = MOB[$('#mobEx').value].unit;
  $('#oMobTxt').textContent = !(ml && mr) ? '' : ml === mr ? 'Sin diferencia entre piernas.'
    : `Diferencia: ${fx(Math.abs(ml - mr), 1, mu)} (${fx(Math.abs(ml - mr) / Math.max(ml, mr) * 100, 0, '%')}) · más limitada la ${ml < mr ? 'izquierda' : 'derecha'}.`;
  const iv = nv('#ivV');
  $('#ivTab').innerHTML = iv ? [['10 s / 20 s', 10], ['15 s / 15 s', 15], ['30 s / 30 s', 30], ['4 min / 2–3 min', 240]].map(([n, t]) =>
    `<tr><td>${n}</td>${[80, 90, 100, 110, 120].map(p => `<td>${t > 60 && p > 100 ? '—' : Math.round(iv / 3.6 * t * p / 100) + ' m'}</td>`).join('')}</tr>`).join('')
    : '<tr><td colspan="6" class="mut">Escribe una velocidad o usa la de un test.</td></tr>';
  const sw = CALC.sweat(nv('#swPre'), nv('#swPost'), parseFloat($('#swDrink').value) || 0, parseFloat($('#swUrine').value) || 0, nv('#swMin'));
  $('#oSwL').textContent = fx(sw.L, 2, 'L'); $('#oSwRate').textContent = fx(sw.rate, 2, 'L/h'); $('#oSwPct').textContent = fx(sw.pct, 1, '%');
  $('#oSwTxt').innerHTML = !isFinite(sw.pct) ? '' : sw.pct > 2 ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>Perdió más del 2 % del peso: en sesiones así debe beber más.'
    : sw.pct < 0 ? 'Ganó peso: bebió más de lo que sudó. Beber de más tampoco es bueno.' : '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>Perdió menos del 2 % del peso.';
  renderMore(kg);
}
$('#ySave').onclick = () => { if (!ybCur) return $('#oYTxt').textContent = 'Completa el largo de pierna y los 6 alcances.'; pushTest(ybCur); };
$('#mobSave').onclick = () => { const l = nv('#mobL'), r = nv('#mobR'); if (!l || !r) return $('#oMobTxt').textContent = 'Escribe las dos piernas.';
  $('#mobL').value = $('#mobR').value = ''; pushTest({ test: 'mob', ex: $('#mobEx').value, left: l, right: r }); };
$$('[data-iv]').forEach(b => b.onclick = () => {
  const k = b.dataset.iv, x = k === 'ift' ? nv('#tIft') : parseFloat($(k === 'vam' ? '#oVam' : '#oNavV').textContent.replace(',', '.'));
  if (!(x > 0)) return alert('Primero completa ese test en su calculadora.');
  $('#ivV').value = x; calcTools();
});
function calcHorizontal() {
  const a = athlete(), T = db.tests.filter(x => x.athlete === a.id);
  const b = lastOf(T, x => x.test === 'broad'), tr = lastOf(T, x => x.test === 'triple'), cmj = lastOf(db.jumps, j => j.athlete === a.id && j.type === 'CMJ');
  const ratio = b && cmj ? b.dist / cmj.h : NaN, asym = tr ? Math.abs(tr.left - tr.right) / Math.max(tr.left, tr.right) * 100 : NaN;
  $('#oHRatio').textContent = fx(ratio, 1);
  $('#oHAsym').textContent = !tr ? '—' : fx(asym, 1, '%') + (asym < 10 ? ' · aceptable' : asym <= 15 ? ' · moderada' : ' · alta')
    + (tr.left === tr.right ? '' : ` · más débil la ${tr.left < tr.right ? 'izquierda' : 'derecha'}`);
  $('#hTxt').textContent = isFinite(ratio) ? `Último salto horizontal ${fx(b.dist, 0, 'cm')} ÷ último CMJ ${fx(cmj.h, 1, 'cm')}. Más alto = perfil más horizontal (aceleración); más bajo = más vertical.`
    : 'La relación necesita un salto horizontal y un CMJ guardados.';
}

// --- valores de referencia (orientativos) ---
const REF = {   // umbrales para pasar a medio, alto y élite
  cmj: { name: 'Salto CMJ', unit: 'cm', dec: 1, up: true, M: [30, 40, 50], F: [22, 30, 38] },
  rsi: { name: 'RSI Drop Jump', unit: '', dec: 2, up: true, M: [1, 1.5, 2], F: [0.8, 1.2, 1.7] },
  s10: { name: 'Sprint 10 m', unit: 's', dec: 2, up: false, M: [2, 1.85, 1.75], F: [2.2, 2.05, 1.95] },
  s30: { name: 'Sprint 30 m', unit: 's', dec: 2, up: false, M: [4.6, 4.3, 4.1], F: [5.1, 4.8, 4.55] },
  t505: { name: '5-0-5', unit: 's', dec: 2, up: false, M: [2.6, 2.4, 2.3], F: [2.8, 2.6, 2.5] },
  vo2: { name: 'VO₂máx', unit: 'ml/kg/min', dec: 1, up: true },
  fat: { name: '% grasa', unit: '%', dec: 1, up: false, M: [20, 15, 10], F: [28, 22, 17] },
};
const vo2Ref = (sex, age) => (age < 30 ? [38, 45, 52] : age < 40 ? [35, 42, 49] : age < 50 ? [32, 39, 46] : [28, 35, 42]).map(x => sex === 'F' ? x - 6 : x);
const LV = ['Bajo', 'Medio', 'Alto', 'Élite'];
function renderRefs() {
  const a = athlete(), sex = a.sex === 'F' ? 'F' : 'M', age = a.age || 25;
  const J = db.jumps.filter(j => j.athlete === a.id), best = (arr, up) => arr.length ? (up ? Math.max : Math.min)(...arr) : NaN;
  const split = d => db.sprints.filter(x => x.athlete === a.id).flatMap(x => x.splits.filter(p => p[0] === d).map(p => p[1]));
  const vo2 = nv('#refVo2') || [$('#oNavVo2'), $('#oVo2')].map(e => parseFloat(e.textContent.replace(',', '.'))).find(x => x > 0);
  const val = { cmj: best(J.filter(j => j.type === 'CMJ').map(j => j.h), true), rsi: best(J.filter(j => j.type === 'DJ' && j.rsi).map(j => j.rsi), true),
    s10: best(split(10), false), s30: best(split(30), false), t505: best(db.tests.filter(x => x.athlete === a.id && x.test === '505').map(x => x.t), false),
    vo2, fat: lastOf(db.bodies, b => b.athlete === a.id && b.fat != null)?.fat };
  renderRefKids(); renderRefSport(a, sex, split, val);
  $('#refWho').textContent = `${a.name} · ${sex === 'F' ? 'mujer' : 'hombre'} · ${age} años` + (a.sex && a.age ? '' : ' (indica sexo y edad en «Datos del atleta»)');
  $('#refBody').innerHTML = Object.entries(REF).map(([k, r]) => {
    const th = k === 'vo2' ? vo2Ref(sex, age) : r[sex], x = val[k], lv = isFinite(x) ? CALC.refLevel(x, th, r.up) : -1, op = r.up ? '≥' : '≤';
    return `<tr><td>${r.name}</td><td>${fx(x, r.dec, r.unit)}</td><td>${lv < 0 ? '—' : `<span class="badge lv${lv}">${LV[lv]}</span>`}</td>
      <td class="mut">medio ${op}${fx(th[0], r.dec)} · alto ${op}${fx(th[1], r.dec)} · élite ${op}${fx(th[2], r.dec)}</td></tr>`;
  }).join('');
}
$('#refVo2').oninput = renderRefs;
// --- por deporte: tablas publicadas, copiadas tal cual ---
// Sprint: Haugen 2019, tabla 1 (selección nacional de Noruega). [n, [media, DE] a 10, 20, 30 y 40 m] en s
const SPR_SPORT = {
  futbol: { F: [93, [2.17, .06], [3.55, .11], [4.84, .16], [6.12, .22]], M: [57, [2.01, .05], [3.24, .08], [4.39, .12], [5.51, .16]] },
  baloncesto: { M: [10, [2.06, .07], [3.36, .12], [4.55, .17], [5.74, .22]] },
  voleibol: { M: [23, [2.04, .05], [3.34, .09], [4.56, .13], [5.78, .16]] },
  balonmano: { F: [32, [2.15, .07], [3.50, .13], [4.77, .18], [6.03, .24]], M: [18, [2.03, .04], [3.27, .07], [4.43, .10], [5.58, .14]] },
  raqueta: { F: [7, [2.25, .07], [3.70, .12], [5.08, .18], [6.48, .24]], M: [11, [2.07, .05], [3.37, .07], [4.57, .10], [5.78, .13]] },
  velocidad: { F: [5, [2.00, .02], [3.24, .04], [4.39, .05], [5.51, .09]], M: [8, [1.90, .03], [3.05, .05], [4.09, .08], [5.13, .11]] },
  saltos: { F: [8, [2.10, .06], [3.40, .10], [4.60, .15], [5.79, .19]], M: [9, [1.97, .05], [3.16, .06], [4.23, .09], [5.28, .11]] },
  lanzamiento: { F: [10, [2.16, .06], [3.53, .09], [4.81, .14], [6.08, .20]], M: [14, [2.03, .07], [3.30, .11], [4.45, .15], [5.58, .20]] },
  pesas: { M: [13, [2.12, .07], [3.45, .10], [4.71, .17], [5.96, .22]] },
  combate: { F: [17, [2.30, .07], [3.78, .12], [5.20, .19], [6.62, .26]], M: [32, [2.08, .07], [3.38, .11], [4.59, .16], [5.80, .23]] } };
// % de grasa por DXA: Santos 2014, anexo S2, tabla 5 (estimación de P5, P25, P50, P75 y P95; deportistas portugueses en temporada)
const ATH_F = [12.49, 15.95, 18.36, 20.76, 24.23], ATH_M = [6.46, 9.20, 11.11, 13.02, 15.77];
const FAT_SPORT = {
  futbol: { M: [7.51, 10.34, 12.31, 14.28, 17.11] },
  baloncesto: { F: [17.96, 22.40, 25.49, 28.58, 33.03], M: [8.53, 12.22, 14.78, 17.34, 21.02] },
  voleibol: { F: [18.17, 22.47, 25.46, 28.44, 32.74], M: [8.99, 12.29, 14.59, 16.88, 20.18] },
  balonmano: { M: [8.01, 12.92, 16.34, 19.75, 24.66] },
  rugby: { M: [7.75, 14.10, 18.51, 22.92, 29.26] },
  raqueta: { M: [9.16, 13.92, 17.22, 20.53, 25.29] },
  velocidad: { F: ATH_F, M: ATH_M }, saltos: { F: ATH_F, M: ATH_M }, lanzamiento: { F: ATH_F, M: ATH_M }, fondo: { F: ATH_F, M: ATH_M },
  triatlon: { F: [11.46, 16.67, 20.28, 23.90, 29.10], M: [8.15, 10.45, 12.05, 13.64, 15.94] },
  natacion: { F: [18.73, 21.42, 23.29, 25.15, 27.84], M: [6.92, 10.31, 12.66, 15.02, 18.41] },
  gimnasia: { F: [15.35, 19.70, 22.72, 25.75, 30.10] },
  combate: { F: [14.10, 19.36, 23.01, 26.66, 31.92], M: [7.22, 10.23, 12.33, 14.42, 17.43] } };
// Fútbol sala (hombres de élite, ≥ 20 años): valores de estudios recopilados en Spyrou 2020 (tablas 2 y 3), copiados tal cual
// Ciclismo de ruta: medianas [RIC] por nivel de VO₂máx según De Pauw (Sitko 2023, tabla 1); grasa por 4 pliegues (ISAK)
const MSD_SPORT = {
  futsal: { note: { M: 'Fútbol sala: media ± DE de jugadores hombres de élite de 20 años o más, de estudios recopilados en Spyrou 2020; cada fila indica su estudio. ', F: 'Fútbol sala (mujeres): media ± DE de 41 jugadoras de la Segunda División española (22 ± 5 años; Albalad-Aiguabella 2025). Sprint con fotocélulas; CMJ en plataforma de fuerza con las manos en la cadera; grasa por DXA. ' }, F: [
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 25.70, sd: 4.44, t: '25,70 ± 4,44', src: 'Albalad-Aiguabella 2025, 41 jugadoras' },
    { k: 's10', n: 'Sprint 10 m', u: 's', d: 2, up: false, m: 1.98, sd: 0.10, t: '1,98 ± 0,10', src: 'Albalad-Aiguabella 2025, 41 jugadoras' },
    { k: 's15', n: 'Sprint 15 m', u: 's', d: 2, up: false, m: 2.72, sd: 0.14, t: '2,72 ± 0,14', src: 'Albalad-Aiguabella 2025, 41 jugadoras' },
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 29.3, sd: 5.40, t: '29,3 ± 5,40', src: 'Albalad-Aiguabella 2025, DXA' }], M: [
    { k: 'vo2', n: 'VO₂máx', u: 'ml/kg/min', d: 1, up: true, m: 58, sd: 6.37, t: '58 ± 6,37', src: 'Baroni y Leal Junior 2010, 186 jugadores' },
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 38.50, sd: 4.88, t: '38,50 ± 4,88', src: 'Loturco y col. 2018, 63 jugadores' },
    { k: 's10', n: 'Sprint 10 m', u: 's', d: 2, up: false, m: 1.78, sd: 0.06, t: '1,78 ± 0,06', src: 'Nakamura y col. 2016, 18 jugadores' },
    { k: 's20', n: 'Sprint 20 m', u: 's', d: 2, up: false, m: 3.05, sd: 0.10, t: '3,05 ± 0,10', src: 'Nakamura y col. 2016, 18 jugadores' }] },
  // Ultimate: 40 hombres de club (Bucaramanga, Colombia), Hernández 2026 tablas 2 y 4, columna «Total»
  ultimate: { note: 'Ultimate frisbee: media ± DE de 40 jugadores hombres de club de Colombia (25 ± 4 años; Hernández 2026). La grasa se midió con pliegues (fórmula de Faulkner) y la de Ímpetu usa otra fórmula: pueden diferir unos puntos. ', M: [
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 38.53, sd: 5.03, t: '38,53 ± 5,03', src: 'Hernández 2026, 40 jugadores' },
    { k: 's20', n: 'Sprint 20 m', u: 's', d: 2, up: false, m: 3.16, sd: 0.17, t: '3,16 ± 0,17', src: 'Hernández 2026, 40 jugadores' },
    { k: 's30', n: 'Sprint 30 m', u: 's', d: 2, up: false, m: 4.41, sd: 0.33, t: '4,41 ± 0,33', src: 'Hernández 2026, 40 jugadores' },
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 13.14, sd: 2.67, t: '13,14 ± 2,67', src: 'Hernández 2026, pliegues (Faulkner)' }] },
  baloncesto: { note: 'Baloncesto (mujeres): media ± DE de 14 jugadoras españolas de un mismo equipo, de nivel «altamente entrenado» (21 ± 6 años; Nieto-Acevedo 2025). CMJ en plataforma de fuerza con las manos en la cadera. ', F: [
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 26.64, sd: 3.52, t: '26,64 ± 3,52', src: 'Nieto-Acevedo 2025, 14 jugadoras' },
    { k: 's10', n: 'Sprint 10 m', u: 's', d: 2, up: false, m: 1.96, sd: 0.09, t: '1,96 ± 0,09', src: 'Nieto-Acevedo 2025, 14 jugadoras' },
    { k: 's20', n: 'Sprint 20 m', u: 's', d: 2, up: false, m: 3.40, sd: 0.15, t: '3,40 ± 0,15', src: 'Nieto-Acevedo 2025, 14 jugadoras' }] },
  futbol: { note: 'Fútbol (mujeres): % de grasa por DXA de las selecciones de México en 2026, adulta y sub-20 (Ríos-Limas 2026). La fórmula de Ímpetu puede dar unos puntos de diferencia con la DXA. ', F: [
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 20.69, sd: 3.57, t: '20,69 ± 3,57', src: 'Ríos-Limas 2026, selección adulta de México, 27 jugadoras' },
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 25.38, sd: 3.45, t: '25,38 ± 3,45', src: 'Ríos-Limas 2026, selección sub-20 de México, 28 jugadoras' }] },
  balonmano: { note: 'Balonmano (mujeres): % de grasa por DXA de 85 jugadoras de las ligas italianas A1, A2 y B al inicio de la temporada (Cavedon 2018). La fórmula de Ímpetu puede dar unos puntos de diferencia con la DXA. ', F: [
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 25.4, sd: 5.6, t: '25,4 ± 5,6', src: 'Cavedon 2018, 85 jugadoras' }] },
  voleibol: { note: 'Voleibol (mujeres): media ± DE de dos equipos españoles en la última semana de la temporada 2014–15: uno de la Superliga (octavo puesto) y uno amateur de cuarta división (Brazo-Sayavera 2017). CMJ en Optojump con un palo sobre los hombros (sin brazos). Son muestras pequeñas. ', F: [
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 28.84, sd: 3.86, t: '28,84 ± 3,86', src: 'Brazo-Sayavera 2017, 10 jugadoras de Superliga' },
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 24.63, sd: 5.20, t: '24,63 ± 5,20', src: 'Brazo-Sayavera 2017, 11 jugadoras amateur' }] },
  rugby: { note: 'Rugby (mujeres): media ± DE de las jugadoras de las selecciones de Francia de rugby 7 y de rugby 15 en 2019–20 (Imbert 2023). Salida de pie con el pie delantero 0,5 m detrás de la línea y fotocélulas a la altura de la cadera. Grasa: DXA de 30 jugadoras de rugby 15 de élite de Nueva Zelanda a mitad de temporada (Posthumus 2020); la fórmula de Ímpetu puede dar unos puntos de diferencia. ', F: [
    { k: 's10', n: 'Sprint 10 m', u: 's', d: 2, up: false, m: 1.83, sd: 0.08, t: '1,83 ± 0,08', src: 'Imbert 2023, rugby 7' },
    { k: 's20', n: 'Sprint 20 m', u: 's', d: 2, up: false, m: 3.24, sd: 0.12, t: '3,24 ± 0,12', src: 'Imbert 2023, rugby 7' },
    { k: 's10', n: 'Sprint 10 m', u: 's', d: 2, up: false, m: 1.87, sd: 0.09, t: '1,87 ± 0,09', src: 'Imbert 2023, rugby 15, tres cuartos' },
    { k: 's20', n: 'Sprint 20 m', u: 's', d: 2, up: false, m: 3.23, sd: 0.11, t: '3,23 ± 0,11', src: 'Imbert 2023, rugby 15, tres cuartos' },
    { k: 's10', n: 'Sprint 10 m', u: 's', d: 2, up: false, m: 1.92, sd: 0.12, t: '1,92 ± 0,12', src: 'Imbert 2023, rugby 15, delanteras' },
    { k: 's20', n: 'Sprint 20 m', u: 's', d: 2, up: false, m: 3.35, sd: 0.19, t: '3,35 ± 0,19', src: 'Imbert 2023, rugby 15, delanteras' },
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 20.8, sd: 3.0, t: '20,8 ± 3,0', src: 'Posthumus 2020, 15 tres cuartos' },
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 26.5, sd: 3.1, t: '26,5 ± 3,1', src: 'Posthumus 2020, 15 delanteras' }] },
  raqueta: { note: 'Tenis (mujeres): % de grasa de 30 jugadoras juveniles de Chile de 14 a 16 años, del top 50 del ranking nacional, antes de una gira internacional (Luna-Villouta 2024). Se calculó con pliegues (fórmula de Slaughter) y la de Ímpetu usa otra fórmula: pueden diferir unos puntos. ', F: [
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, m: 16.4, sd: 1.4, t: '16,4 ± 1,4', src: 'Luna-Villouta 2024, 30 tenistas de 14 a 16 años' }] },
  pesas: { note: 'Halterofilia: media ± DE de 21 mujeres y 31 hombres de nivel universitario a internacional en EE. UU. (Travis 2018). CMJ en plataforma de fuerza con un palo de PVC sobre los hombros (sin brazos). ', F: [
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 27.0, sd: 4.6, t: '27,0 ± 4,6', src: 'Travis 2018, 21 mujeres' }], M: [
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 38.4, sd: 7.0, t: '38,4 ± 7,0', src: 'Travis 2018, 31 hombres' }] },
  // Sóftbol: 21 jugadoras NCAA División II en pretemporada (Alfaro 2024, tabla 2)
  beisbol: { note: 'Sóftbol: media ± DE de 21 jugadoras universitarias de EE. UU. (NCAA División II; Alfaro 2024). El CMJ se midió en alfombra de contacto con impulso de brazos: con las manos en la cadera se salta menos. ', F: [
    { k: 'cmj', n: 'Salto CMJ', u: 'cm', d: 1, up: true, m: 48.2, sd: 5.4, t: '48,2 ± 5,4', src: 'Alfaro 2024, 21 jugadoras de sóftbol' }] } };
const LVL_SPORT = {
  ciclismo: [
    { k: 'vo2', n: 'VO₂máx', u: 'ml/kg/min', d: 1, up: true, lv: [['recreativo', 50.52, '48,25–52,75'], ['entrenado', 59.15, '57,11–61,52'], ['bien entrenado', 66.91, '65,25–65,98'], ['profesional', 71.88, '71,51–73,53']] },
    { k: 'fat', n: '% grasa', u: '%', d: 1, up: false, lv: [['recreativo', 14.2, '11,6–16,4'], ['entrenado', 10.2, '9,4–16,1'], ['bien entrenado', 8.7, '6,5–11,8'], ['profesional', 8.1, '5,8–10']] }] };
const pub = x => LANG === 'en' ? String(x) : String(x).replace('.', ',');   // número publicado, sin redondear
function renderRefSport(a, sex, split, val) {
  const fat = val.fat, k0 = sportOf(a), X = new Proxy(val, { get: (o, k) => k in o ? o[k] : /^s\d+$/.test(k) ? (v => v.length ? Math.min(...v) : NaN)(split(+k.slice(1))) : NaN });
  const M = MSD_SPORT[k0]?.[sex] ?? [], L = LVL_SPORT[k0] ?? [];
  const extra = M.map(r => { const x = X[r.k], z = (r.up ? r.m - x : x - r.m) / r.sd, ok = r.up ? x >= r.m : x <= r.m;
    return `<tr><td>${r.n}</td><td>${fx(x, r.d, r.u)}</td><td>${LANG === 'en' ? r.t.replace(/,/g, '.') : r.t} ${r.u}<br><small class="mut">${r.src}</small></td><td>${!isFinite(x) ? '—' : ok ? '<b>Igual o mejor que la media</b>' : z <= 1 ? 'A menos de 1 DE de la media' : z <= 2 ? `Entre 1 y 2 DE ${r.up ? 'por debajo' : r.u === 's' ? 'más lento' : 'por encima'}` : `Más de 2 DE ${r.up ? 'por debajo' : r.u === 's' ? 'más lento' : 'por encima'}`}</td></tr>`; })
    .concat(L.map(r => { const x = X[r.k];
      const where = !isFinite(x) ? '—' : r.up ? ((i => i < 0 ? 'Por debajo de la mediana de recreativos' : `Igual o por encima de la mediana de ${r.lv[i][0]}`)(r.lv.findLastIndex(l => x >= l[1])))
        : `Más parecido a: ${r.lv.reduce((b, l) => Math.abs(l[1] - x) < Math.abs(b[1] - x) ? l : b)[0]}`;
      return `<tr><td>${r.n}</td><td>${fx(x, r.d, r.u)}</td><td class="mut">${r.lv.map(l => `${l[0]} ${pub(l[1])} (${l[2]})`).join(' · ')}</td><td>${where === '—' ? where : `<b>${where}</b>`}</td></tr>`; }));
  renderRefSport0(a, sex, split, fat, extra, M.length ? (n => typeof n === 'string' ? n : n[sex])(MSD_SPORT[k0].note) : L.length ? 'Ciclismo: medianas (y rango intercuartil) de 46 ciclistas de ruta con licencia en España, agrupados por nivel según su VO₂máx; la grasa se estimó con 4 pliegues (Sitko 2023). El artículo no separa por sexo. ' : '');
}
function renderRefSport0(a, sex, split, fat, extra = [], extraNote = '') {
  const k = sportOf(a), S = SPR_SPORT[k]?.[sex], F = FAT_SPORT[k]?.[sex], box = $('#refSport');
  box.classList.toggle('hide', !k); if (!k) return;
  $('#refSpT').textContent = `Comparado con su deporte: ${SPORTS[k].n}`;
  const best = d => { const v = split(d); return v.length ? Math.min(...v) : NaN; };
  const rows = S ? [10, 20, 30, 40].map((d, i) => { const [m, sd] = S[i + 1], x = best(d), z = (x - m) / sd;
    return `<tr><td>Sprint ${d} m</td><td>${fx(x, 2, 's')}</td><td>${fx(m, 2)} ± ${fx(sd, 2)} s</td><td>${!isFinite(x) ? '—' : x <= m ? '<b>Igual o mejor que la media</b>' : z <= 1 ? 'A menos de 1 DE de la media' : z <= 2 ? 'Entre 1 y 2 DE más lento' : 'Más de 2 DE más lento'}</td></tr>`; }) : [];
  rows.push(...extra);
  if (F) rows.push(`<tr><td>% grasa</td><td>${fx(fat, 1, '%')}</td><td>P25–P75: ${fx(F[1], 2)}–${fx(F[3], 2)} % (P50 ${fx(F[2], 2)} %)</td><td>${isFinite(fat) ? `<b>${pctBand(fat, [5, 25, 50, 75, 95], F)}</b>` : '—'}</td></tr>`);
  $('#refSpTb').innerHTML = rows.join('') || `<tr><td colspan="4" class="mut">Todavía no hay valores publicados de ${SPORTS[k].n} para ${sex === 'F' ? 'mujeres' : 'hombres'} en Ímpetu.</td></tr>`;
  $('#refSpNote').textContent = extraNote + (S ? `Sprint: media ± DE de la selección nacional de Noruega (${S[0]} atletas; Haugen 2019). Salida de pie y el tiempo empieza al despegar el pie delantero de una plataforma: con otra forma de salida los tiempos cambian. ` : '')
    + (F ? 'Grasa: percentiles de deportistas portugueses en temporada medidos con DXA (Santos 2014); la fórmula de la Marina de Ímpetu puede dar unos puntos de diferencia. ' : '')
    + 'Es una referencia de deportistas que ya compiten en ese deporte, no una nota.';
}
// Tablas publicadas, copiadas de los artículos (edad en años cumplidos): [percentiles, {M: {edad: valores}, F: {...}}]
const NORM = {
  broad: { n: 'Salto horizontal', u: 'cm', d: 0, src: 'Thomas 2020 (7 países de Europa)', P: [10, 20, 30, 40, 50, 60, 70, 80, 90],
    M: { 6: [101, 113, 116, 119, 124, 125, 128, 131, 138], 7: [103.6, 116, 119.9, 122.2, 125, 127, 132.2, 135.8, 153.2], 8: [100, 109.6, 119.8, 130, 133, 137.4, 145, 150, 159.2],
      9: [104.6, 116.2, 120, 127, 133, 138.6, 147.2, 159.8, 179.4], 10: [111.1, 124.2, 129.3, 135, 142, 148, 152.7, 160, 172.9], 11: [117.4, 137.2, 143, 148, 152.5, 155.6, 164, 168, 177.7],
      12: [137.4, 150, 158, 161, 163.5, 169.6, 178, 182.6, 192.8], 13: [135, 149, 153.5, 160, 167.5, 175, 179.5, 183, 188], 14: [130.3, 141, 153.3, 160.4, 166, 178, 183, 192.4, 205],
      15: [132.2, 145, 153, 164.8, 170, 176.4, 181.8, 192, 197.8], 16: [135, 149.2, 164.4, 172.2, 180, 190, 200, 210.4, 223.2], 17: [150, 165, 175, 184.8, 195, 200, 210, 216.2, 228],
      18: [146.2, 154.8, 160, 172.6, 178, 190.2, 196, 200.2, 219.8] },
    F: { 6: [95.1, 104.6, 108.9, 113, 115.5, 117.8, 122, 127.4, 133.4], 7: [94.4, 105.6, 112.6, 120, 122, 123.4, 128, 134, 148.6], 8: [88, 101.2, 108, 114.6, 122, 129.8, 135.4, 147.4, 161.8],
      9: [100, 112.6, 117.7, 120, 122.5, 129.4, 135, 143.6, 154.5], 10: [109, 116, 123, 130, 138, 149, 154, 162, 175], 11: [106.2, 122.4, 139.6, 143.8, 152, 155, 160, 165, 174.8],
      12: [122.2, 131.4, 139.1, 146.8, 150.5, 155, 160, 163.2, 174.9], 13: [121.4, 129, 130.6, 135, 142, 149.2, 154.4, 160, 178], 14: [111.4, 116.4, 125.2, 130, 137.5, 145, 150.9, 160.6, 167.3],
      15: [112, 121, 127, 134, 139, 145, 150, 160, 176], 16: [101.6, 115, 120, 127.2, 131, 140, 148.4, 156, 164.8], 17: [95, 108, 112, 120, 126, 134, 140, 152, 169],
      18: [100, 110, 114.4, 120, 123, 130.6, 137, 151, 157] } },
  grip: { n: 'Prensión manual', u: 'kg', d: 1, src: 'Martínez-Torres 2022 (Colombia)', P: [5, 10, 25, 50, 75, 90, 95],
    M: { 6: [6.5, 6.7, 7.4, 8.7, 10.5, 13.9, 15.0], 7: [8.2, 8.8, 9.9, 9.9, 10.8, 12.7, 14.3], 8: [8.0, 8.0, 9.9, 11.3, 13.6, 16.2, 20.5], 9: [9.3, 10.4, 11.3, 14.0, 14.7, 15.1, 15.5],
      10: [10.9, 11.7, 13.5, 14.3, 15.5, 18.0, 19.4], 11: [11.8, 12.8, 14.6, 16.1, 18.9, 22.2, 23.2], 12: [10.4, 14.5, 15.0, 18.5, 21.0, 25.3, 31.0], 13: [14.4, 15.8, 19.6, 23.2, 27.5, 31.7, 33.7],
      14: [18.8, 19.7, 21.9, 26.5, 31.3, 34.7, 36.7], 15: [20.3, 23.3, 26.6, 30.7, 36.3, 39.0, 42.8], 16: [24.5, 27.3, 30.5, 34.2, 38.3, 41.9, 43.9], 17: [24.2, 27.1, 30.1, 35.7, 39.4, 44.7, 47.8] },
    F: { 6: [5.7, 5.9, 6.7, 7.8, 10.7, 12.4, 14.6], 7: [7.1, 7.6, 8.3, 8.3, 9.7, 11.0, 11.1], 8: [6.4, 6.8, 7.4, 9.9, 12.8, 15.4, 16.1], 9: [8.6, 8.8, 9.4, 11.5, 12.9, 15.5, 17.1],
      10: [10.1, 10.7, 12.9, 14.4, 16.9, 19.0, 20.9], 11: [10.8, 10.8, 12.1, 13.6, 16.2, 20.1, 21.9], 12: [12.3, 13.9, 14.3, 18.5, 20.7, 23.8, 27.7], 13: [11.8, 13.8, 16.9, 19.9, 22.0, 24.4, 25.6],
      14: [11.0, 13.5, 16.1, 20.1, 23.6, 26.6, 33.6], 15: [15.0, 15.9, 18.3, 21.1, 23.9, 26.8, 28.8], 16: [14.1, 15.9, 18.2, 22.3, 26.1, 29.4, 30.2], 17: [14.4, 14.6, 19.4, 23.2, 25.0, 25.8, 27.4] } },
  vo2: { n: 'VO₂pico (Course Navette)', u: 'ml/kg/min', d: 1, src: 'Ramírez-Vélez 2019 (Latinoamérica)', P: [3, 10, 25, 50, 75, 90, 97],
    M: { 13: [35.15, 39.12, 43.10, 47.08, 51.07, 55.06, 59.06], 14: [33.99, 37.93, 41.89, 45.88, 49.88, 53.91, 57.94], 15: [32.84, 36.74, 40.68, 44.66, 48.66, 52.70, 56.76] },
    F: { 13: [33.34, 35.20, 37.40, 40.06, 43.37, 47.65, 53.47], 14: [31.87, 33.58, 35.61, 38.06, 41.09, 44.99, 50.26], 15: [30.37, 31.95, 33.81, 36.05, 38.82, 42.36, 47.11] } } };
// Banda de percentil: el más alto cuyo valor no supera al resultado
function pctBand(x, P, v) {
  let i = -1; v.forEach((y, k) => { if (x >= y) i = k; });
  return i < 0 ? `< P${P[0]}` : i === P.length - 1 ? `> P${P.at(-1)}` : `P${P[i]}–P${P[i + 1]}`;
}
function renderRefKids() {
  const a = athlete(), age = Math.floor(a.age), sex = a.sex === 'F' ? 'F' : a.sex === 'M' ? 'M' : null, T = db.tests.filter(x => x.athlete === a.id);
  const show = sex && age >= 6 && age <= 18; $('#refKids').classList.toggle('hide', !show); if (!show) return;
  const g = lastOf(T, x => x.test === 'grip'), vo2 = nv('#refVo2') || parseFloat($('#oNavVo2').textContent.replace(',', '.'));
  const val = { broad: Math.max(...T.filter(x => x.test === 'broad').map(x => x.dist)), grip: g ? (g.left + g.right) / 2 : NaN, vo2 };
  $('#refKidsTb').innerHTML = Object.entries(NORM).map(([k, N]) => { const v = N[sex][age], x = val[k];
    return `<tr><td>${N.n}</td><td>${fx(x, N.d, N.u)}</td><td><b>${v ? (isFinite(x) && x > 0 ? pctBand(x, N.P, v) : '—') : 'sin tabla a esta edad'}</b></td>
      <td>${v ? fx(v[N.P.indexOf(50)], 1, N.u) : '—'}</td><td class="mut">${N.src}</td></tr>`; }).join('');
}

// --- panel del equipo ---
// alertas de un atleta (panel del equipo y aviso en Inicio para el entrenador)
function athAlerts(a) {
  const today = dayKey(Date.now()), W = db.wellness.filter(w => w.athlete === a.id), wt = W.find(w => dayKey(w.date) === today);
  const prev = W.filter(w => dayKey(w.date) !== today && Date.now() - Date.parse(w.date) < 8 * 864e5), avg = prev.reduce((t, w) => t + w.score, 0) / prev.length;
  const r = acwrAt(a.id, Date.now()), rd = readiness(a.id);
  const lastTest = Math.max(0, ...[...db.jumps, ...db.sprints, ...db.tests].filter(x => x.athlete === a.id).map(x => Date.parse(x.date)));
  const al = [];
  if (rd.why.some(([l, t]) => l === 0 && t.startsWith('CMJ'))) al.push(['lv0', 'CMJ muy bajo']);
  if (wt && (wt.score <= 12 || wt.score < 0.9 * avg)) al.push(['lv0', 'Bienestar bajo']);
  if (r > 1.5) al.push(['lv0', 'Carga muy alta']); else if (r > 1.3) al.push(['lv1', 'Carga en aumento']);
  if (db.injuries.some(x => x.athlete === a.id && injActive(x))) al.push(['lv0', 'Lesionado']);
  const en = db.tests.find(x => x.athlete === a.id && enfActiva(x)); if (en) al.push([enfGrave(en) ? 'lv0' : 'lv1', 'Enfermo']);
  const jv = jovCalc(a); if (jv && jv.h7 > jv.age) al.push(['lv1', 'Más horas que años']);
  if (!lastTest) al.push(['lv1', 'Sin tests']); else if (Date.now() - lastTest > 4 * WEEK) al.push(['lv1', `Sin tests hace ${Math.floor((Date.now() - lastTest) / WEEK)} sem.`]);
  return al;
}
function renderTeam() {
  const today = dayKey(Date.now());
  $('#teamTb').innerHTML = crew().map(a => {
    const cmj = lastOf(db.jumps, j => j.athlete === a.id && j.type === 'CMJ'), sp = lastOf(db.sprints, x => x.athlete === a.id);
    const W = db.wellness.filter(w => w.athlete === a.id), wt = W.find(w => dayKey(w.date) === today);
    const prev = W.filter(w => dayKey(w.date) !== today && Date.now() - Date.parse(w.date) < 8 * 864e5), avg = prev.reduce((t, w) => t + w.score, 0) / prev.length;
    const r = acwrAt(a.id, Date.now());
    const al = athAlerts(a);
    return `<tr><td>${who(a)}</td><td>${RD[readiness(a.id).lv][0]}</td><td>${cmj ? fx(cmj.h, 1, 'cm') : '—'}</td>
      <td>${sp ? `${fx(sp.splits.at(-1)[1], 2, 's')} <span class="mut">${sp.splits.at(-1)[0]} m</span>` : '—'}</td>
      <td>${wt ? wt.score + '/25' : '<span class="mut">sin dato</span>'}</td><td>${fx(r, 2)}</td>
      <td>${al.map(([c, t]) => `<span class="badge ${c}">${t}</span>`).join(' ') || '<span class="badge lv2">OK</span>'}</td></tr>`;
  }).join('');
}

// --- sesión rápida: un valor por atleta ---
const QS = { CMJ: ['Salto CMJ', 'cm'], SJ: ['Salto SJ', 'cm'], flying: ['Sprint lanzado 10 m', 's'], '505': ['5-0-5', 's'], T: ['Test T', 's'],
  illinois: ['Illinois', 's'], broad: ['Salto horizontal', 'cm'], peso: ['Peso corporal', 'kg'], sesion: ['Sesión de entrenamiento', ''] };
$('#qsTest').innerHTML = Object.entries(QS).map(([k, [n, u]]) => `<option value="${k}">${n}${u ? ` (${u})` : ' (min y RPE)'}</option>`).join('');
$('#qsType').innerHTML = SESS_TYPES.map(t => `<option>${t}</option>`).join('');
let qsKey = '';
function renderQS() {
  const k = $('#qsTest').value, ses = k === 'sesion', key = k + crew().map(a => a.id + a.name).join();
  if (key === qsKey) return;   // no borrar lo que se está escribiendo
  qsKey = key; $('#qsTypeL').classList.toggle('hide', !ses);
  $('#qsHead').innerHTML = `<tr><th>Atleta</th>${ses ? '<th>Minutos</th><th>RPE (1–10)</th>' : `<th>${QS[k][0]} (${QS[k][1]})</th>`}</tr>`;
  $('#qsBody').innerHTML = crew().map(a => `<tr><td>${who(a)}</td>${(ses ? ['min', 'rpe'] : ['v']).map(f =>
    `<td><input type="number" step="any" min="0" inputmode="decimal" data-qs="${a.id}" data-f="${f}"></td>`).join('')}</tr>`).join('');
}
$('#qsTest').onchange = () => { $('#qsMsg').textContent = ''; renderQS(); };
$('#qsSave').onclick = () => {
  const k = $('#qsTest').value, u = Date.now(), date = new Date().toISOString(); let n = 0;
  db.athletes.forEach(a => {
    const val = f => parseFloat($(`[data-qs="${a.id}"][data-f="${f}"]`)?.value), base = { id: uid(), u, athlete: a.id, date }, v = val('v');
    if (k === 'sesion') { const min = val('min'), rpe = val('rpe'); if (min > 0 && rpe > 0 && rpe <= 10) { db.sessions.push({ ...base, min, rpe, load: min * rpe, type: $('#qsType').value }); n++; } return; }
    if (!(v > 0)) return;
    addValue(k, a, v, base); n++;
  });
  if (!n) return $('#qsMsg').textContent = 'No hay valores para guardar.';
  qsKey = ''; persist(); refresh(); sonido(k === 'sesion' ? 'sesion' : 'guardado'); $('#qsMsg').textContent = `Guardados ${n} resultados ✓`;
};

// --- planificador semanal (un registro por día y atleta) ---
let plOff = 0;
const planId = (day, aid) => 'p' + day + aid;
const weekDays = () => { const m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7 + plOff * 7);
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return dayKey(d); }); };
function renderPlan() {
  const a = athlete(), days = weekDays(), RT = db.routines.slice().sort((x, y) => x.name.localeCompare(y.name)), DN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  $('#plWeek').textContent = `Semana del ${new Date(days[0] + 'T12:00').toLocaleDateString()}`;
  let tp = 0, tr = 0;
  $('#plBody').innerHTML = days.map((day, i) => {
    const p = db.plans.find(x => x.id === planId(day, a.id)), plan = p ? p.min * p.rpe : 0;
    const real = db.sessions.filter(x => x.athlete === a.id && dayKey(x.date) === day).reduce((t, x) => t + x.load, 0);
    tp += plan; tr += real;
    return `<tr${day === dayKey(Date.now()) ? ' style="background:rgba(255,181,71,.12)"' : ''}><td>${DN[i]} ${+day.slice(8)}</td>
      <td><select data-pl="${day}" data-f="type"><option value="">—</option>${[...SESS_TYPES, 'Descanso'].map(t => `<option${p?.type === t ? ' selected' : ''}>${t}</option>`).join('')}</select></td>
      <td><input type="number" min="0" step="5" inputmode="numeric" data-pl="${day}" data-f="min" value="${p?.min || ''}" style="width:64px"></td>
      <td><input type="number" min="0" max="10" step="1" inputmode="numeric" data-pl="${day}" data-f="rpe" value="${p?.rpe || ''}" style="width:52px"></td>
      <td><select data-pl="${day}" data-f="rt" style="max-width:130px"><option value="">—</option>${RT.map(r => `<option value="${esc(r.id)}"${p?.rt === r.id ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></td>
      <td>${plan ? Math.round(plan) : '—'}</td><td>${real ? Math.round(real) : '—'}</td></tr>`;
  }).join('');
  $('#plTot').textContent = `Carga planificada ${Math.round(tp)} UA · real ${Math.round(tr)} UA` + (tp ? ` (${Math.round(tr / tp * 100)} % de lo planificado)` : '') + '. La carga real sale de las sesiones guardadas en «Carga sRPE».';
  $$('[data-pl]').forEach(el => el.onchange = () => savePlan(el.dataset.pl));
}
function savePlan(day) {
  const a = athlete(), id = planId(day, a.id), get = f => $(`[data-pl="${day}"][data-f="${f}"]`).value, u = Date.now();
  const type = get('type') || (get('min') || get('rpe') ? 'Otro' : ''), rest = type === 'Descanso';
  const i = db.plans.findIndex(x => x.id === id), tomb = db.deleted.findIndex(d => d.id === id);
  if (!type) { if (i >= 0) { db.plans.splice(i, 1); db.deleted.push({ id, kind: 'plan', u }); } }
  else {
    const p = { id, u, athlete: a.id, date: new Date(day + 'T12:00').toISOString(), type, min: rest ? 0 : Math.max(0, +get('min') || 0), rpe: rest ? 0 : Math.min(10, Math.max(0, +get('rpe') || 0)) };
    if (!rest && get('rt')) p.rt = get('rt');
    if (i >= 0) db.plans[i] = p; else db.plans.push(p);
    if (tomb >= 0) db.deleted.splice(tomb, 1);
  }
  persist(); renderPlan(); renderRemind();
}
$('#plPrev').onclick = () => { plOff--; renderPlan(); };
$('#plCopy').onclick = async () => {
  const a = athlete(), to = db.athletes.filter(x => x.id !== a.id && (a.grp ? x.grp === a.grp : true));
  const g = db.groups.find(x => x.id === a.grp), src = weekDays().map(d => [d, db.plans.find(x => x.id === planId(d, a.id))]).filter(([, p]) => p);
  if (!src.length) return alert('Primero planifica algún día de esta semana para ' + a.name + '.');
  if (!to.length) return alert(g ? `${a.name} es el único atleta de «${g.name}».` : 'No hay más atletas.');
  if (!await pregunta(`¿Copiar los ${src.length} días planificados de ${a.name} a ${to.length} atletas${g ? ` de «${g.name}»` : ''}? Se reemplaza lo que tengan esos días.`)) return;
  const u = Date.now();
  to.forEach(t => src.forEach(([d, p]) => { const id = planId(d, t.id), q = { ...p, id, u, athlete: t.id }, i = db.plans.findIndex(x => x.id === id);
    if (i >= 0) db.plans[i] = q; else db.plans.push(q); db.deleted = db.deleted.filter(x => x.id !== id); }));
  persist(); renderPlan(); alert('Semana copiada ✓');
};
$('#plNext').onclick = () => { plOff++; renderPlan(); };

// --- rutinas (del equipo) y 1RM de cada atleta ---
const exKey = ex => ex.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '').slice(0, 20);
// si no hay 1RM con ese nombre exacto, se usa el del levantamiento base (Sentadilla trasera → Sentadilla, Peso muerto rumano → Peso muerto)
const rmOf = (aid, ex) => db.rms.find(r => r.athlete === aid && exKey(r.ex) === exKey(ex))
  || (typeof CL_RMK === 'object' && CL_RMK[ex] ? db.rms.find(r => r.athlete === aid && exKey(r.ex) === exKey(CL_RMK[ex])) : undefined);
const parseRoutine = txt => txt.split('\n').map(l => l.split(/[;\t]/).map(x => x.trim())).filter(p => p[0])
  .map(([ex, sets, reps, pct]) => [ex.slice(0, 40), parseInt(sets) || 1, String(reps ?? '').slice(0, 10), parseFloat(String(pct ?? '').replace(',', '.')) || 0]);
function renderRoutine() {
  const R = db.routines.slice().sort((x, y) => x.name.localeCompare(y.name)), sel = $('#rtSel'), cur = sel.value, a = athlete();
  sel.innerHTML = R.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('') || '<option value="">Sin rutinas: crea una abajo</option>';
  if (R.some(r => r.id === cur)) sel.value = cur;
  const r = db.routines.find(x => x.id === sel.value);
  $('#rtBody').innerHTML = r ? r.rows.map(([ex, sets, reps, pct]) => { const rm = rmOf(a.id, ex);
    return `<tr><td>${esc(ex)}</td><td>${sets} × ${esc(reps)}</td><td>${pct ? fx(pct, pct % 1 ? 1 : 0, '%') : '—'}</td>
      <td>${!pct ? '—' : rm ? `<b>${fx(CALC.round25(rm.kg * pct / 100), 1, 'kg')}</b>` : '<span class="mut">falta 1RM</span>'}</td></tr>`; }).join('') : '';
  const mine = db.rms.filter(x => x.athlete === a.id);
  $('#rmTxt').textContent = (mine.length ? `1RM de ${a.name}: ` + mine.map(x => `${x.ex} ${fx(x.kg, 1, 'kg')}`).join(' · ') : `Sin 1RM guardados para ${a.name}.`)
    + '. Para cambiar uno, guárdalo otra vez con el mismo nombre.';
  $('#rmList').innerHTML = [...new Set([...db.routines.flatMap(x => x.rows.map(w => w[0])), ...db.rms.map(x => x.ex)])].map(e => `<option value="${esc(e)}">`).join('');
}
$('#rtSel').onchange = renderRoutine;
$('#rtSave').onclick = () => {
  const name = $('#rtName').value.trim().slice(0, 40), rows = parseRoutine($('#rtRows').value);
  if (!name || !rows.length) return $('#rtMsg').textContent = 'Escribe un nombre y al menos un ejercicio.';
  const id = uid(); db.routines.push({ id, u: Date.now(), athlete: 'team', date: new Date().toISOString(), name, rows });
  $('#rtName').value = $('#rtRows').value = ''; $('#rtMsg').textContent = 'Rutina guardada ✓';
  persist(); renderRoutine(); $('#rtSel').value = id; renderRoutine();
};
$('#rtDel').onclick = async () => {
  const i = db.routines.findIndex(x => x.id === $('#rtSel').value);
  if (i < 0 || !await pregunta('¿Borrar esta rutina para todo el equipo?')) return;
  const [r] = db.routines.splice(i, 1); db.deleted.push({ id: r.id, kind: 'routine', u: Date.now() }); persist(); renderRoutine();
};
$('#rmSave').onclick = () => {
  const ex = $('#rmEx').value.trim().slice(0, 30), kg = nv('#rmKg'), a = athlete();
  if (!exKey(ex) || !kg) return $('#rmTxt').textContent = 'Escribe el ejercicio y el 1RM en kg.';
  const id = 'rm' + a.id + '_' + exKey(ex), i = db.rms.findIndex(x => x.id === id), r = { id, u: Date.now(), athlete: a.id, date: new Date().toISOString(), ex, kg };
  if (i >= 0) db.rms[i] = r; else db.rms.push(r);
  $('#rmEx').value = $('#rmKg').value = ''; persist(); renderRoutine();
};

// --- recordatorios (aviso dentro de la app) ---
const REM = Object.assign({ well: true, plan: true, weeks: 4, off: '' }, JSON.parse(localStorage.getItem('saltolab_rem') || '{}'));
const saveRem = () => localStorage.setItem('saltolab_rem', JSON.stringify(REM));
$('#remWell').checked = REM.well; $('#remPlan').checked = REM.plan; $('#remWeeks').value = REM.weeks;
$('#remWell').onchange = $('#remPlan').onchange = $('#remWeeks').oninput = () => {
  Object.assign(REM, { well: $('#remWell').checked, plan: $('#remPlan').checked, weeks: Math.max(0, +$('#remWeeks').value || 0), off: '' }); saveRem(); renderRemind();
};
function renderRemind() {
  const a = athlete(), today = dayKey(Date.now()), msg = [];
  if (a && REM.off !== today) {
    const W = db.wellness.filter(w => w.athlete === a.id);   // solo a quien ya usa el cuestionario
    if (REM.well && W.length && !W.some(w => dayKey(w.date) === today)) msg.push('<svg class="ic t" aria-hidden="true"><use href="#i-nota"/></svg>Falta el cuestionario de bienestar de hoy (Calculadoras → Bienestar).');
    const p = REM.plan && db.plans.find(x => x.id === planId(today, a.id));
    if (p) msg.push(p.type === 'Descanso' ? '<svg class="ic t" aria-hidden="true"><use href="#i-luna"/></svg>Hoy toca descanso.' : `<svg class="ic t" aria-hidden="true"><use href="#i-pesa"/></svg>Hoy toca: ${esc(p.type)}${p.min ? ` · ${p.min} min` : ''}${p.rpe ? ` · RPE ${p.rpe}` : ''}.`);
    if (REM.weeks) [['salto', db.jumps], ['sprint', db.sprints]].forEach(([n, L]) => {
      const t = Math.max(0, ...L.filter(x => x.athlete === a.id).map(x => Date.parse(x.date)));
      if (t && Date.now() - t > REM.weeks * WEEK) msg.push(`<svg class="ic t" aria-hidden="true"><use href="#i-reloj"/></svg>Hace ${Math.floor((Date.now() - t) / WEEK)} semanas sin test de ${n}: toca repetirlo.`);
    });
    if (db.injuries.some(x => x.athlete === a.id && injActive(x))) msg.push('<svg class="ic t" aria-hidden="true"><use href="#i-curita"/></svg>Lesión activa: adapta el entrenamiento.');
  }
  $('#remTxt').innerHTML = msg.length ? `<b>${who(a)}</b><br>${msg.join('<br>')}` : '';
  $('#remind').classList.toggle('hide', !msg.length);
}
$('#remOff').onclick = () => { REM.off = dayKey(Date.now()); saveRem(); renderRemind(); };

// ---------- base científica (pestaña Ciencia) ----------
const SCI = [
  ['Altura de salto por video (CMJ, SJ)', 'Altura = g·t²/8 con el tiempo de vuelo medido frame a frame.', [
    'Bosco C, Luhtanen P, Komi PV (1983). A simple method for measurement of mechanical power in jumping. European Journal of Applied Physiology, 50(2), 273–282.',
    'Linthorne NP (2001). Analysis of standing vertical jumps using a force platform. American Journal of Physics, 69(11), 1198–1204.',
    'Balsalobre-Fernández C, Glaister M, Lockey RA (2015). The validity and reliability of an iPhone app for measuring vertical jump performance. Journal of Sports Sciences, 33(15), 1574–1579.']],
  ['Detección automática del salto', 'Compara una franja alrededor de los pies con un frame en que el atleta está quieto: en el aire los pies desaparecen de la franja. Es una ayuda de Ímpetu, no un método validado: revisa siempre las marcas frame a frame.', []],
  ['Cronometraje automático de sprints', 'Compara una franja vertical sobre cada línea con un frame sin el atleta y toma el centro del paso del cuerpo. Es una ayuda de Ímpetu, no un método validado: revisa las marcas.', []],
  ['Potencia del salto', 'Potencia pico = 60,7 × altura (cm) + 45,3 × peso (kg) − 2055.', [
    'Sayers SP, Harackiewicz DV, Harman EA, Frykman PN, Rosenstein MT (1999). Cross-validation of three jump power equations. Medicine & Science in Sports & Exercise, 31(4), 572–577.']],
  ['Drop Jump y RSI', 'RSI = altura (m) ÷ tiempo de contacto (s).', [
    'Young W (1995). Laboratory strength assessment of athletes. New Studies in Athletics, 10.',
    'Flanagan EP, Comyns TM (2008). The use of contact time and the reactive strength index to optimize fast stretch-shortening cycle training. Strength and Conditioning Journal, 30(5), 32–38.']],
  ['Test de Bosco (saltos repetidos)', 'Potencia = g² · tiempo de vuelo · tiempo total ÷ (4 · n · (tiempo total − tiempo de vuelo)).', [
    'Bosco C, Luhtanen P, Komi PV (1983). A simple method for measurement of mechanical power in jumping. European Journal of Applied Physiology, 50(2), 273–282.']],
  ['Saltitos: rigidez de piernas', 'Método de Dalleau con el peso, el tiempo de vuelo y el tiempo de contacto.', [
    'Dalleau G, Belli A, Viale F, Lacour JR, Bourdin M (2004). A simple method for field measurements of leg stiffness in hopping. International Journal of Sports Medicine, 25(3), 170–176.']],
  ['Índice CMJ − SJ', 'Aprovechamiento del ciclo estiramiento-acortamiento.', [
    'McGuigan MR, Doyle TL, Newton M, Edwards DJ, Nimphius S, Newton RU (2006). Eccentric utilization ratio: effect of sport and phase of training. Journal of Strength and Conditioning Research, 20(4), 992–995.']],
  ['Perfil fuerza-velocidad vertical', 'Método de Samozino con saltos con carga y perfil óptimo.', [
    'Samozino P, Morin JB, Hintzy F, Belli A (2008). A simple method for measuring force, velocity and power output during squat jump. Journal of Biomechanics, 41(14), 2940–2945.',
    'Samozino P, Morin JB, Hintzy F, Belli A (2010). Jumping ability: a theoretical integrative approach. Journal of Theoretical Biology, 264(1), 11–18.',
    'Samozino P, Rejc E, Di Prampero PE, Belli A, Morin JB (2012). Optimal force-velocity profile in ballistic movements. Altius: citius or fortius? Medicine & Science in Sports & Exercise, 44(2), 313–322.',
    'Morin JB, Samozino P (2016). Interpreting power-force-velocity profiles for individualized and specific training. International Journal of Sports Physiology and Performance, 11(2), 267–272.',
    'Jiménez-Reyes P, Samozino P, Brughelli M, Morin JB (2017). Effectiveness of an individualized training based on force-velocity profiling during jumping. Frontiers in Physiology, 7, 677.']],
  ['Perfil del sprint', 'Modelo exponencial de velocidad con resistencia del aire; F0, V0, Pmáx y perfil óptimo.', [
    'Samozino P, Rabita G, Dorel S, et al. (2016). A simple method for measuring power, force, velocity properties, and mechanical effectiveness in sprint running. Scandinavian Journal of Medicine & Science in Sports, 26(6), 648–658.',
    'Samozino P, Peyrot N, Edouard P, et al. (2022). Optimal mechanical force-velocity profile for sprint acceleration performance. Scandinavian Journal of Medicine & Science in Sports, 32(3), 559–575.',
    'Romero-Franco N, Jiménez-Reyes P, Castaño-Zambudio A, et al. (2017). Sprint performance and mechanical outputs computed with an iPhone app: comparison with existing reference methods. European Journal of Sport Science, 17(4), 386–392.',
    'Haugen T, Buchheit M (2016). Sprint running performance monitoring: methodological and practical considerations. Sports Medicine, 46(5), 641–656.']],
  ['Cambio de dirección y agilidad', '5-0-5, test T, Illinois y sprint lanzado.', [
    'Draper JA, Lancaster MG (1985). The 505 test: a test for agility in the horizontal plane. Australian Journal of Science and Medicine in Sport, 17(1).',
    'Nimphius S, Callaghan SJ, Spiteri T, Lockie RG (2016). Change of direction deficit: a more isolated measure of change of direction performance than total 505 time. Journal of Strength and Conditioning Research, 30(11), 3024–3032.',
    'Pauole K, Madole K, Garhammer J, Lacourse M, Rozenek R (2000). Reliability and validity of the T-test as a measure of agility, leg power, and leg speed in college-aged men and women. Journal of Strength and Conditioning Research, 14(4), 443–450.',
    'Getchell B (1979). Physical fitness: a way of life (2.ª ed.). New York: John Wiley & Sons.']],
  ['Zancada', 'Frecuencia y amplitud de paso; velocidad = frecuencia × amplitud.', [
    'Hunter JP, Marshall RN, McNair PJ (2004). Interaction of step length and step rate during sprint running. Medicine & Science in Sports & Exercise, 36(2), 261–271.']],
  ['Tiempo de contacto en carrera', 'Contacto = despegue − apoyo; vuelo = siguiente apoyo − despegue, medidos frame a frame. A más velocidad, contactos más cortos con más fuerza contra el suelo.', [
    'Weyand PG, Sternlight DB, Bellizzi MJ, Wright S (2000). Faster top running speeds are achieved with greater ground forces not more rapid leg movements. Journal of Applied Physiology, 89(5), 1991–1999.']],
  ['Medidor de ángulos', 'Ángulos e inclinaciones a partir de puntos marcados sobre el video, como en Kinovea.', [
    'Puig-Diví A, Escalona-Marfil C, Padullés-Riu JM, Busquets A, Padullés-Chando X, Marcos-Ruiz D (2019). Validity and reliability of the Kinovea program in obtaining angles and distances using coordinates in 4 perspectives. PLoS ONE, 14(6), e0216448.']],
  ['Ángulos automáticos (detección de postura)', 'Modelo BlazePose (MediaPipe): 33 puntos del cuerpo por frame. Ángulos en 2D sobre la imagen: dependen de que la cámara esté bien de frente o de lado. Menos preciso que el marcado manual cuidadoso o los sistemas de laboratorio.', [
    'Bazarevsky V, Grishchenko I, Raveendran K, Zhu T, Zhang F, Grundmann M (2020). BlazePose: on-device real-time body pose tracking. arXiv:2006.10204 (CVPR Workshop on Computer Vision for Augmented and Virtual Reality).']],
  ['Velocidad de barra (VBT) y 1RM por velocidad', 'Regresión carga-velocidad hasta la velocidad mínima del ejercicio (sentadilla 0,30 · banca 0,17 · peso muerto 0,15 m/s).', [
    'González-Badillo JJ, Sánchez-Medina L (2010). Movement velocity as a measure of loading intensity in resistance training. International Journal of Sports Medicine, 31(5), 347–352.',
    'Sánchez-Medina L, González-Badillo JJ (2011). Velocity loss as an indicator of neuromuscular fatigue during resistance training. Medicine & Science in Sports & Exercise, 43(9), 1725–1734.',
    'Sánchez-Medina L, Pallarés JG, Pérez CE, Morán-Navarro R, González-Badillo JJ (2017). Estimation of relative load from bar velocity in the full back squat exercise. Sports Medicine International Open, 1(2), E80–E88.',
    'Ruf L, Chéry C, Taylor KL (2018). Validity and reliability of the load-velocity relationship to predict the one-repetition maximum in deadlift. Journal of Strength and Conditioning Research, 32(3), 681–689.',
    'Jidovtseff B, Harris NK, Crielaard JM, Cronin JB (2011). Using the load-velocity relationship for 1RM prediction. Journal of Strength and Conditioning Research, 25(1), 267–270.',
    'Banyard HG, Nosaka K, Haff GG (2017). Reliability and validity of the load-velocity relationship to predict the 1RM back squat. Journal of Strength and Conditioning Research, 31(7), 1897–1904.']],
  ['Pérdida de velocidad en la serie', 'Pérdida = (repetición más rápida − última) ÷ más rápida. Perder ~20 % mejoró la fuerza igual que ~40 %, con menos fatiga y más mejora del salto; ~40 % dio más hipertrofia.', [
    'Sánchez-Medina L, González-Badillo JJ (2011). Velocity loss as an indicator of neuromuscular fatigue during resistance training. Medicine & Science in Sports & Exercise, 43(9), 1725–1734.',
    'Pareja-Blanco F, Rodríguez-Rosell D, Sánchez-Medina L, et al. (2017). Effects of velocity loss during resistance training on athletic performance, strength gains and muscle adaptations. Scandinavian Journal of Medicine & Science in Sports, 27(7), 724–735.']],
  ['Detección automática de repeticiones', 'Sigue el disco frame a frame y separa cada subida por sus puntos de giro. Es una ayuda de Ímpetu, no un método validado: revisa las marcas.', []],
  ['Fuerza máxima (1RM) y carga por RPE / RIR', 'Promedio de Epley y Brzycki; repeticiones en reserva.', [
    'Epley B (1985). Poundage chart. Boyd Epley Workout (p. 86). Lincoln, NE: Body Enterprises.',
    'Brzycki M (1993). Strength testing: predicting a one-rep max from reps-to-fatigue. Journal of Physical Education, Recreation & Dance, 64(1), 88–90.',
    'LeSuer DA, McCormick JH, Mayhew JL, Wasserstein RL, Arnold MD (1997). The accuracy of prediction equations for estimating 1-RM performance in the bench press, squat, and deadlift. Journal of Strength and Conditioning Research, 11(4), 211–213.',
    'Zourdos MC, Klemp A, Dolan C, et al. (2016). Novel resistance training-specific rating of perceived exertion scale measuring repetitions in reserve. Journal of Strength and Conditioning Research, 30(1), 267–275.',
    'Helms ER, Cronin J, Storey A, Zourdos MC (2016). Application of the repetitions in reserve-based rating of perceived exertion scale for resistance training. Strength and Conditioning Journal, 38(4), 42–49.']],
  ['Plantillas de rutinas (% del 1RM)', 'Series, repeticiones e intensidad según el objetivo.', [
    'American College of Sports Medicine (2009). Progression models in resistance training for healthy adults. Medicine & Science in Sports & Exercise, 41(3), 687–708.']],
  ['Fuerza relativa (DOTS)', 'Fórmula creada en la comunidad de powerlifting (Konertz, 2019) y adoptada por varias federaciones. No está publicada en una revista científica.', []],
  ['Clase completa: vías energéticas y descansos', 'Aporte de cada vía energética según la duración, la intensidad y las pausas del esfuerzo; recuperación de la fosfocreatina; descansos de fuerza según la intensidad; calentamiento RAMP; juegos reducidos; intervalos y repetición de sprints; fuerza en jóvenes.', [
    'Gastin PB (2001). Energy system interaction and relative contribution during maximal exercise. Sports Medicine, 31(10), 725–741.',
    'Gaitanos GC, Williams C, Boobis LH, Brooks S (1993). Human muscle metabolism during intermittent maximal exercise. Journal of Applied Physiology, 75(2), 712–719.',
    'Bogdanis GC, Nevill ME, Boobis LH, Lakomy HK (1996). Contribution of phosphocreatine and aerobic metabolism to energy supply during repeated sprint exercise. Journal of Applied Physiology, 80(3), 876–884.',
    'Harris RC, Edwards RH, Hultman E, Nordesjö LO, Nylind B, Sahlin K (1976). The time course of phosphorylcreatine resynthesis during recovery of the quadriceps muscle in man. Pflügers Archiv, 367(2), 137–142.',
    'Glaister M (2005). Multiple sprint work: physiological responses, mechanisms of fatigue and the influence of aerobic fitness. Sports Medicine, 35(9), 757–777.',
    'Haff GG, Triplett NT (2016). Essentials of strength training and conditioning (4.ª ed.). Champaign: Human Kinetics.',
    'González-Badillo JJ, Sánchez-Medina L (2010). Movement velocity as a measure of loading intensity in resistance training. International Journal of Sports Medicine, 31(5), 347–352.',
    'Jeffreys I (2007). Warm-up revisited: the RAMP method of optimizing warm-ups. Professional Strength and Conditioning, 6, 12–18.',
    'Hill-Haas SV, Dawson B, Impellizzeri FM, Coutts AJ (2011). Physiology of small-sided games training in football. Sports Medicine, 41(3), 199–220.',
    'Buchheit M, Laursen PB (2013). High-intensity interval training, solutions to the programming puzzle. Sports Medicine, 43(5), 313–338.',
    'Helgerud J, et al. (2007). Aerobic high-intensity intervals improve VO2max more than moderate training. Medicine & Science in Sports & Exercise, 39(4), 665–671.',
    'Bishop D, Girard O, Mendez-Villanueva A (2011). Repeated-sprint ability, part II: recommendations for training. Sports Medicine, 41(9), 741–756.',
    'Seitz LB, Haff GG (2016). Factors modulating post-activation potentiation of jump, sprint, throw, and upper-body ballistic performances. Sports Medicine, 46(2), 231–240.',
    'Lloyd RS, et al. (2014). Position statement on youth resistance training: the 2014 International Consensus. British Journal of Sports Medicine, 48(7), 498–505.',
    'van der Horst N, et al. (2015). The preventive effect of the Nordic hamstring exercise on hamstring injuries in amateur soccer players. American Journal of Sports Medicine, 43(6), 1316–1323.'
  ]],
  ['Entrenador y macrociclo', 'Fases de preparación general, específica y precompetitiva, competición y transición; mesociclos de 3 semanas de carga y 1 de descarga; puesta a punto con la mitad de volumen y la misma intensidad; semana de partido organizada alrededor del día de juego.', [
    'Matveyev LP (1981). Fundamentals of sports training. Moscú: Progress.',
    'Bompa TO, Buzzichelli C (2018). Periodization: theory and methodology of training (6.ª ed.). Champaign: Human Kinetics.',
    'Issurin VB (2010). New horizons for the methodology and physiology of training periodization. Sports Medicine, 40(3), 189–206.',
    'Bosquet L, Montpetit J, Arvisais D, Mujika I (2007). Effects of tapering on performance: a meta-analysis. Medicine & Science in Sports & Exercise, 39(8), 1358–1365.',
    'Helgerud J, Høydal K, Wang E, et al. (2007). Aerobic high-intensity intervals improve VO2max more than moderate training. Medicine & Science in Sports & Exercise, 39(4), 665–671.',
    'Gabbett TJ (2016). The training–injury prevention paradox: should athletes be training smarter and harder? British Journal of Sports Medicine, 50(5), 273–280.']],
  ['Energía disponible (REDs)', 'Energía disponible = (calorías comidas − gasto del ejercicio) ÷ kg de masa libre de grasa, media de los últimos días con comidas anotadas. Gasto del ejercicio estimado con METs según el RPE de cada sesión (sin el gasto en reposo). Guías: 45 o más, adecuada; menos de 30, baja (en hombres los problemas aparecen con cifras algo más bajas). No es un diagnóstico: el valor de 30 es una guía, no un límite clínico.', [
    'Mountjoy M, Ackerman KE, Bailey DM, et al. (2023). 2023 International Olympic Committee\'s (IOC) consensus statement on Relative Energy Deficiency in Sport (REDs). British Journal of Sports Medicine, 57(17), 1073–1097.',
    'Loucks AB, Kiens B, Wright HH (2011). Energy availability in athletes. Journal of Sports Sciences, 29(sup1), S7–S15.',
    'Ainsworth BE, Haskell WL, Herrmann SD, et al. (2011). 2011 Compendium of Physical Activities: a second update of codes and MET values. Medicine & Science in Sports & Exercise, 43(8), 1575–1581.']],
  ['Recuperación con evidencia', 'Niveles de evidencia de cada método a partir de metaanálisis: masaje, compresión e inmersión reducen el dolor muscular y la sensación de cansancio; los estiramientos no; el agua fría ayuda a recuperar la potencia y el dolor a las 24 h, pero justo después de la fuerza puede frenar la ganancia de músculo. Dormir más mejora el rendimiento. El plan según la sesión es un criterio de Ímpetu.', [
    'Dupuy O, Douzi W, Theurot D, Bosquet L, Dugué B (2018). An evidence-based approach for choosing post-exercise recovery techniques to reduce markers of muscle damage, soreness, fatigue, and inflammation: a systematic review with meta-analysis. Frontiers in Physiology, 9, 403.',
    'Moore E, Fuller JT, Buckley JD, et al. (2022). Impact of cold-water immersion compared with passive recovery following a single bout of strenuous exercise on athletic performance in physically active participants: a systematic review with meta-analysis and meta-regression. Sports Medicine, 52(7), 1667–1688.',
    'Piñero A, Burke R, Augustin F, et al. (2024). Throwing cold water on muscle growth: a systematic review with meta-analysis of the effects of postexercise cold water immersion on resistance training-induced hypertrophy. European Journal of Sport Science, 24(2), 177–189.',
    'Mah CD, Mah KE, Kezirian EJ, Dement WC (2011). The effects of sleep extension on the athletic performance of collegiate basketball players. Sleep, 34(7), 943–950.',
    'Botonis PG, Koutouvakis N, Toubekis AG (2021). The impact of daytime napping on athletic performance: a narrative review. Scandinavian Journal of Medicine & Science in Sports, 31(12), 2164–2177.']],
  ['Calor y altitud', 'WBGT estimado = 0,567 × temperatura + 0,393 × presión de vapor + 3,94 (fórmula simple que en pleno sol se queda corta: por eso se sube un nivel). Límites de WBGT según la intensidad y la aclimatación de la norma ISO 7243; los niveles del semáforo son un criterio de Ímpetu. Pausas según el nivel de calor (Hosokawa 2021). Aclimatación de 60–90 min al día durante 2 semanas (Racinais 2023). Altitud: el VO₂máx baja ~6,3 % por cada 1000 m sobre los 300 m.', [
    'Racinais S, Hosokawa Y, Akama T, et al. (2023). IOC consensus statement on recommendations and regulations for sport events in the heat. British Journal of Sports Medicine, 57(1), 8–25.',
    'Hosokawa Y, Adams WM, Casa DJ, et al. (2021). Roundtable on preseason heat safety in secondary school athletics: environmental monitoring during activities in the heat. Journal of Athletic Training, 56(4), 362–371.',
    'Brimicombe C, Gao C, Otto IM (2024). Vulnerable to heat stress: gaps in international standard metric thresholds. International Journal of Biometeorology, 68(12), 2495–2506.',
    'Brimicombe C, Lo CHB, Pappenberger F, et al. (2023). Wet Bulb Globe Temperature: indicating extreme heat risk on a global grid. GeoHealth, 7(2), e2022GH000701.',
    'Wehrlin JP, Hallén J (2006). Linear decrease in VO2max and performance with increasing altitude in endurance athletes. European Journal of Applied Physiology, 96(4), 404–412.',
    'Garvican-Lewis LA, Halliday I, Abbiss CR, Saunders PU, Gore CJ (2015). Altitude exposure at 1800 m increases haemoglobin mass in distance runners. Journal of Sports Science and Medicine, 14(2), 413–417.']],
  ['Carga sana en jóvenes', 'Horas de deporte organizado de los últimos 7 días (minutos de las sesiones) frente a la edad en años; relación con las horas de juego libre; especialización con 3 preguntas (0–1 baja, 2 moderada, 3 alta); días sin sesión en la semana.', [
    'Jayanthi NA, LaBella CR, Fischer D, Pasulka J, Dugas LR (2015). Sports-specialized intensive training and the risk of injury in young athletes: a clinical case-control study. American Journal of Sports Medicine, 43(4), 794–801.',
    'Brenner JS, Council on Sports Medicine and Fitness (2016). Sports specialization and intensive training in young athletes. Pediatrics, 138(3), e20162148.']],
  ['Sueño, pulso y VFC del reloj', 'Horas de sueño recomendadas (7–9 en adultos, 8–10 en adolescentes); pulso en reposo 5 lpm o más sobre su media como señal de cansancio o enfermedad; VFC como media de 7 días del ln rMSSD.', [
    'Watson NF, Badr MS, Belenky G, et al. (2015). Recommended amount of sleep for a healthy adult: a joint consensus statement of the American Academy of Sleep Medicine and Sleep Research Society. Sleep, 38(6), 843–844.',
    'Paruthi S, Brooks LJ, D\'Ambrosio C, et al. (2016). Recommended amount of sleep for pediatric populations: a consensus statement of the American Academy of Sleep Medicine. Journal of Clinical Sleep Medicine, 12(6), 785–786.',
    'Buchheit M (2014). Monitoring training status with HR measures: do all roads lead to Rome? Frontiers in Physiology, 5, 73.',
    'Plews DJ, Laursen PB, Stanley J, Kilding AE, Buchheit M (2013). Training adaptation and heart rate variability in elite endurance athletes: opening the door to effective monitoring. Sports Medicine, 43(9), 773–781.']],
  ['Enfermedades y vuelta después de estar enfermo', 'Con fiebre o síntomas por debajo del cuello, descanso; al curarse, prueba suave al 60–70 % durante 10–20 minutos y vuelta gradual según la respuesta, parando ante señales de alarma. Lesiones y enfermedades se registran por separado.', [
    'Schwellnus M, Adami PE, Bougault V, et al. (2022). International Olympic Committee (IOC) consensus statement on acute respiratory illness in athletes part 1: acute respiratory infections. British Journal of Sports Medicine, 56(19), 1066–1088.',
    'Bahr R, Clarsen B, Derman W, et al. (2020). International Olympic Committee consensus statement: methods for recording and reporting of epidemiological data on injury and illness in sport 2020. British Journal of Sports Medicine, 54(7), 372–389.',
    'Clarsen B, Bahr R, Myklebust G, et al. (2020). Improved reporting of overuse injuries and health problems in sport: an update of the Oslo Sport Trauma Research Center questionnaires. British Journal of Sports Medicine, 54(7), 390–396.']],
  ['Carga de entrenamiento y planificador', 'Carga = RPE de sesión × minutos; monotonía; relación aguda:crónica (7 / 28 días).', [
    'Foster C (1998). Monitoring training in athletes with reference to overtraining syndrome. Medicine & Science in Sports & Exercise, 30(7), 1164–1168.',
    'Foster C, Florhaug JA, Franklin J, et al. (2001). A new approach to monitoring exercise training. Journal of Strength and Conditioning Research, 15(1), 109–115.',
    'Impellizzeri FM, Marcora SM, Coutts AJ (2019). Internal and external training load: 15 years on. International Journal of Sports Physiology and Performance, 14(2), 270–273.',
    'Hulin BT, Gabbett TJ, Lawson DW, Caputi P, Sampson JA (2016). The acute:chronic workload ratio predicts injury: high chronic workload may decrease injury risk in elite rugby league players. British Journal of Sports Medicine, 50(4), 231–236.',
    'Gabbett TJ (2016). The training-injury prevention paradox: should athletes be training smarter and harder? British Journal of Sports Medicine, 50(5), 273–280.',
    'Impellizzeri FM, Tenan MS, Kempton T, Novak A, Coutts AJ (2020). Acute:chronic workload ratio: conceptual issues and fundamental pitfalls. International Journal of Sports Physiology and Performance, 15(6), 907–913.']],
  ['Sugerencia de carga semanal', 'Carga de los próximos 7 días X tal que 4X ÷ (carga de las 3 semanas anteriores + X) quede entre 0,8 y 1,3, es decir, entre 0,25 y 0,48 veces la carga de esas 3 semanas. La relación aguda:crónica tiene limitaciones importantes: úsala como guía.', [
    'Gabbett TJ (2016). The training-injury prevention paradox: should athletes be training smarter and harder? British Journal of Sports Medicine, 50(5), 273–280.',
    'Impellizzeri FM, Tenan MS, Kempton T, Novak A, Coutts AJ (2020). Acute:chronic workload ratio: conceptual issues and fundamental pitfalls. International Journal of Sports Physiology and Performance, 15(6), 907–913.']],
  ['Bienestar diario', 'Cuestionario de sueño, fatiga, dolor muscular, estrés y ánimo.', [
    'Hooper SL, Mackinnon LT (1995). Monitoring overtraining in athletes. Sports Medicine, 20(5), 321–327.',
    'McLean BD, Coutts AJ, Kelly V, McGuigan MR, Cormack SJ (2010). Neuromuscular, endocrine, and perceptual fatigue responses during different length between-match microcycles in professional rugby league players. International Journal of Sports Physiology and Performance, 5(3), 367–383.']],
  ['Variabilidad de la frecuencia cardíaca (VFC)', 'Media móvil de 7 días del logaritmo natural del rMSSD y su coeficiente de variación. El rango normal (media de 4 semanas ± 0,5 DE) es criterio de Ímpetu.', [
    'Plews DJ, Laursen PB, Kilding AE, Buchheit M (2012). Heart rate variability in elite triathletes, is variation in variability the key to effective training? A case comparison. European Journal of Applied Physiology, 112, 3729–3741.',
    'Plews DJ, Laursen PB, Stanley J, Kilding AE, Buchheit M (2013). Training adaptation and heart rate variability in elite endurance athletes: opening the door to effective monitoring. Sports Medicine, 43, 773–781.']],
  ['Modo atleta', 'El atleta envía desde su teléfono el mismo cuestionario de bienestar y el RPE de sesión (carga = RPE × minutos).', [
    'Foster C, Florhaug JA, Franklin J, et al. (2001). A new approach to monitoring exercise training. Journal of Strength and Conditioning Research, 15(1), 109–115.',
    'Hooper SL, Mackinnon LT (1995). Monitoring overtraining in athletes. Sports Medicine, 20(5), 321–327.']],
  ['Panel del equipo', 'Alertas por CMJ, carga y bienestar (ver también los apartados de carga y bienestar).', [
    'Claudino JG, Cronin J, Mezêncio B, et al. (2017). The countermovement jump to monitor neuromuscular status: a meta-analysis. Journal of Science and Medicine in Sport, 20(4), 397–402.']],
  ['Semáforo de disponibilidad', 'Criterios de Ímpetu: CMJ de hoy frente a sus días previos (1 y 2 errores típicos), bienestar, relación aguda:crónica, VFC y lesiones activas. Los umbrales del semáforo no son normas validadas.', [
    'Claudino JG, Cronin J, Mezêncio B, et al. (2017). The countermovement jump to monitor neuromuscular status: a meta-analysis. Journal of Science and Medicine in Sport, 20(4), 397–402.',
    'Hopkins WG (2000). Measures of reliability in sports medicine and science. Sports Medicine, 30(1), 1–15.',
    'Hooper SL, Mackinnon LT (1995). Monitoring overtraining in athletes. Sports Medicine, 20(5), 321–327.',
    'Foster C, Florhaug JA, Franklin J, et al. (2001). A new approach to monitoring exercise training. Journal of Strength and Conditioning Research, 15(1), 109–115.']],
  ['Progreso: cambio real o ruido', 'Error típico = desviación estándar de las diferencias entre días seguidos ÷ √2. El último valor se compara con el promedio de los 3 anteriores: si la diferencia es menor que el error típico, puede ser ruido de medición.', [
    'Hopkins WG (2000). Measures of reliability in sports medicine and science. Sports Medicine, 30(1), 1–15.',
    'Turner A, Brazier J, Bishop C, Chavda S, Cree J, Read P (2015). Data analysis for strength and conditioning coaches: using Excel to analyze reliability, differences, and relationships. Strength and Conditioning Journal, 37(1), 76–83.']],
  ['Perfil radar frente al equipo', 'z = (mejor marca del atleta − media del equipo) ÷ desviación estándar del equipo; signo invertido cuando menos es mejor.', [
    'Turner A, Brazier J, Bishop C, Chavda S, Cree J, Read P (2015). Data analysis for strength and conditioning coaches: using Excel to analyze reliability, differences, and relationships. Strength and Conditioning Journal, 37(1), 76–83.']],
  ['Déficit de cambio de dirección', 'Déficit = tiempo del 5-0-5 − mejor tiempo de 10 m en línea recta de los 30 días anteriores. Separa la habilidad de girar de la velocidad lineal: cuanto menor, mejor.', [
    'Nimphius S, Callaghan SJ, Spiteri T, Lockie RG (2016). Change of direction deficit: a more isolated measure of change of direction performance than total 505 time. Journal of Strength and Conditioning Research, 30(11), 3024–3032.']],
  ['Copenhagen y puente a una pierna', 'Segundos sostenidos (Copenhagen) y repeticiones hasta no poder seguir (puente) de cada lado; asimetría = diferencia ÷ el lado más fuerte.', [
    'Freckleton G, Cook J, Pizzari T (2014). The predictive validity of a single leg bridge test for hamstring injuries in Australian Rules Football Players. British Journal of Sports Medicine, 48(8), 713–717.',
    'Harøy J, Clarsen B, Wiger EG, et al. (2019). The Adductor Strengthening Programme prevents groin problems among male football players: a cluster-randomised controlled trial. British Journal of Sports Medicine, 53(3), 150–157.']],
  ['Registro de lesiones', 'Zona, gravedad y días de baja según los consensos de registro de lesiones.', [
    'Fuller CW, Ekstrand J, Junge A, et al. (2006). Consensus statement on injury definitions and data collection procedures in studies of football (soccer) injuries. British Journal of Sports Medicine, 40(3), 193–201.',
    'Bahr R, Clarsen B, Derman W, et al. (2020). International Olympic Committee consensus statement: methods for recording and reporting of epidemiological data on injury and illness in sport 2020. British Journal of Sports Medicine, 54(7), 372–389.']],
  ['Asimetría, salto horizontal y triple salto', 'Asimetría = diferencia ÷ pierna más fuerte; umbrales de 10 y 15 %.', [
    'Bishop C, Turner A, Read P (2018). Effects of inter-limb asymmetries on physical and sports performance: a systematic review. Journal of Sports Sciences, 36(10), 1135–1144.',
    'Noyes FR, Barber SD, Mangine RE (1991). Abnormal lower limb symmetry determined by function hop tests after anterior cruciate ligament rupture. American Journal of Sports Medicine, 19(5), 513–518.',
    'Hamilton RT, Shultz SJ, Schmitz RJ, Perrin DH (2008). Triple-hop distance as a valid predictor of lower limb strength and power. Journal of Athletic Training, 43(2), 144–151.']],
  ['Valoración del aterrizaje: LESS y Tuck Jump', 'LESS: 17 ítems sobre el video de una caída desde 30 cm con salto inmediato, de 0 a 19 errores; en jóvenes futbolistas, 5 o más errores fue el punto de corte asociado a lesión del LCA (pocos casos: es orientativo). Tuck jump: 10 fallos posibles en 10 s de saltos; 6 o más indica priorizar la técnica.', [
    'Padua DA, Marshall SW, Boling MC, Thigpen CA, Garrett WE Jr, Beutler AI (2009). The Landing Error Scoring System (LESS) is a valid and reliable clinical assessment tool of jump-landing biomechanics: the JUMP-ACL study. American Journal of Sports Medicine, 37(10), 1996–2002.',
    'Padua DA, DiStefano LJ, Beutler AI, de la Motte SJ, DiStefano MJ, Marshall SW (2015). The Landing Error Scoring System as a screening tool for an anterior cruciate ligament injury prevention program in elite-youth soccer athletes. Journal of Athletic Training, 50(6), 589–595.',
    'Myer GD, Ford KR, Hewett TE (2008). Tuck jump assessment for reducing anterior cruciate ligament injury risk. Athletic Therapy Today, 13(5), 39–44.']],
  ['Vuelta al deporte por fases', 'Simetría = pierna lesionada ÷ sana × 100 (en el salto cronometrado, sana ÷ lesionada). Criterio habitual: 90 % o más en los saltos y en la fuerza del cuádriceps; tras reconstrucción del LCA, volver antes de 9 meses y sin cumplir los criterios se asoció a más relesiones. Conmoción: 6 pasos de al menos 24 h del consenso de Ámsterdam 2022. Carga para volver: media semanal de las 4 semanas antes de la lesión; el 85 % de carga crónica es un criterio de Ímpetu, no una norma validada.', [
    'Patricios JS, Schneider KJ, Dvorak J, et al. (2023). Consensus statement on concussion in sport: the 6th International Conference on Concussion in Sport, Amsterdam, October 2022. British Journal of Sports Medicine, 57(11), 695–711.',
    'Blanch P, Gabbett TJ (2016). Has the athlete trained enough to return to play safely? The acute:chronic workload ratio permits clinicians to quantify a player\'s risk of subsequent injury. British Journal of Sports Medicine, 50(8), 471–475.',
    'Noyes FR, Barber SD, Mangine RE (1991). Abnormal lower limb symmetry determined by function hop tests after anterior cruciate ligament rupture. American Journal of Sports Medicine, 19(5), 513–518.',
    'Grindem H, Snyder-Mackler L, Moksnes H, Engebretsen L, Risberg MA (2016). Simple decision rules can reduce reinjury risk by 84% after ACL reconstruction: the Delaware-Oslo ACL cohort study. British Journal of Sports Medicine, 50(13), 804–808.']],
  ['Prensión manual y batería ALPHA', 'Media del mejor intento de cada mano, relativa al peso y asimetría; batería de prioridad alta: prensión, salto horizontal, Course Navette, IMC y cintura.', [
    'Ruiz JR, Castro-Piñero J, España-Romero V, et al. (2011). Field-based fitness assessment in young people: the ALPHA health-related fitness test battery for children and adolescents. British Journal of Sports Medicine, 45(6), 518–524.']],
  ['Y-Balance (equilibrio dinámico)', 'Compuesto = (anterior + posteromedial + posterolateral) ÷ (3 × largo de pierna) × 100. Diferencia anterior > 4 cm y, en mujeres, compuesto < 94 % se asociaron a más lesiones.', [
    'Plisky PJ, Rauh MJ, Kaminski TW, Underwood FB (2006). Star Excursion Balance Test as a predictor of lower extremity injury in high school basketball players. Journal of Orthopaedic & Sports Physical Therapy, 36(12), 911–919.']],
  ['Movilidad', 'Rodilla a la pared (cm o grados de la tibia) y elevación de pierna recta. Se compara izquierda con derecha; no se usan puntos de corte.', [
    'Bennell KL, Talbot RC, Wajswelner H, Techovanich W, Kelly DH, Hall AJ (1998). Intra-rater and inter-rater reliability of a weight-bearing lunge measure of ankle dorsiflexion. Australian Journal of Physiotherapy, 44(3), 175–180.']],
  ['Voleibol: remate y bloqueo', 'Altura por tiempo de vuelo; esqueleto con MediaPipe BlazePose; escala y largo de la mano por proporciones del cuerpo.', [
    'Bosco C, Luhtanen P, Komi PV (1983). A simple method for measurement of mechanical power in jumping. European Journal of Applied Physiology, 50(2), 273–282.',
    'Bazarevsky V, Grishchenko I, Raveendran K, Zhu T, Zhang F, Grundmann M (2020). BlazePose: on-device real-time body pose tracking. arXiv:2006.10204.',
    'Drillis R, Contini R (1966). Body segment parameters. Technical Report 1166-03. New York University, School of Engineering and Science.']],
  ['Somatotipo', 'Endomorfia, mesomorfia y ectomorfia por el método antropométrico de Heath-Carter, con sus 13 categorías y la somatocarta.', [
    'Carter JEL, Heath BH (1990). Somatotyping: development and applications. Cambridge: Cambridge University Press.',
    'Carter JEL (2002). The Heath-Carter anthropometric somatotype: instruction manual. San Diego State University.']],
  ['Composición corporal y nutrición', '% de grasa por perímetros (Marina de EE. UU.), IMC, TMB de Mifflin-St Jeor y proteína por kg.', [
    'Hodgdon JA, Beckett MB (1984). Prediction of percent body fat for U.S. Navy men from body circumferences and height. Report No. 84-11. San Diego: Naval Health Research Center.',
    'Hodgdon JA, Beckett MB (1984). Prediction of percent body fat for U.S. Navy women from body circumferences and height. Report No. 84-29. San Diego: Naval Health Research Center.',
    'World Health Organization (2000). Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894.',
    'Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO (1990). A new predictive equation for resting energy expenditure in healthy individuals. American Journal of Clinical Nutrition, 51(2), 241–247.',
    'Jäger R, Kerksick CM, Campbell BI, et al. (2017). International Society of Sports Nutrition position stand: protein and exercise. Journal of the International Society of Sports Nutrition, 14, 20.',
    'Helms ER, Aragon AA, Fitschen PJ (2014). Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation. Journal of the International Society of Sports Nutrition, 11, 20.']],
  ['Composición de los alimentos', 'Calorías y macronutrientes por 100 g de la lista de alimentos. Los alimentos colombianos (yuca, plátano, arepa, papa criolla, arracacha, queso campesino, crema de leche, chorizo, panela, chocolate de mesa, mozzarella y jamón) vienen del ICBF; el resto, del USDA. La arracacha usa el valor en crudo (el ICBF no la publica cocida). Barra de proteína, gel energético, seitán, proteína vegetal en polvo, kumis, cuajada, queso costeño, arepa de chócolo, pandebono, almojábana, buñuelo, mogolla, tamal, chicharrón, bocadillo y malta no tienen valor oficial: son valores típicos de etiqueta o de receta, revisa la del producto. La granadilla usa el valor del maracuyá, y la aguapanela y los jugos naturales están calculados con una receta casera típica. Los productos escaneados usan Open Food Facts (datos de etiqueta aportados por usuarios).', [
    'Instituto Colombiano de Bienestar Familiar – ICBF (2018). Tabla de Composición de Alimentos Colombianos (TCAC). Bogotá: ICBF.',
    'U.S. Department of Agriculture, Agricultural Research Service (2018). FoodData Central: SR Legacy. fdc.nal.usda.gov.']],
  ['Zonas de frecuencia cardíaca', 'FC máx = 208 − 0,7 × edad; zonas por FC de reserva.', [
    'Tanaka H, Monahan KD, Seals DR (2001). Age-predicted maximal heart rate revisited. Journal of the American College of Cardiology, 37(1), 153–156.',
    'Karvonen MJ, Kentala E, Mustala O (1957). The effects of training on heart rate: a longitudinal study. Annales Medicinae Experimentalis et Biologiae Fenniae, 35(3), 307–315.']],
  ['Resistencia: Cooper, Course Navette, Yo-Yo y predicción de tiempos', 'VO₂máx estimado y fórmula de Riegel.', [
    'Cooper KH (1968). A means of assessing maximal oxygen intake: correlation between field and treadmill testing. JAMA, 203(3), 201–204.',
    'Léger LA, Mercier D, Gadoury C, Lambert J (1988). The multistage 20 metre shuttle run test for aerobic fitness. Journal of Sports Sciences, 6(2), 93–101.',
    'Krustrup P, Mohr M, Amstrup T, et al. (2003). The Yo-Yo intermittent recovery test: physiological response, reliability, and validity. Medicine & Science in Sports & Exercise, 35(4), 697–705.',
    'Bangsbo J, Iaia FM, Krustrup P (2008). The Yo-Yo intermittent recovery test: a useful tool for evaluation of physical performance in intermittent sports. Sports Medicine, 38(1), 37–51.',
    'Riegel PS (1981). Athletic records and human endurance. American Scientist, 69(3), 285–290.']],
  ['30-15 IFT', 'VO₂máx = 28,3 − 2,15 × sexo − 0,741 × edad − 0,0357 × peso + 0,0586 × edad × VIFT + 1,03 × VIFT (sexo: 1 hombre, 2 mujer).', [
    'Buchheit M (2008). The 30-15 intermittent fitness test: accuracy for individualizing interval training of young intermittent sport players. Journal of Strength and Conditioning Research, 22(2), 365–374.']],
  ['Intervalos según velocidad aeróbica', 'Distancia de cada repetición = velocidad × tiempo × %. La VIFT es más alta que la VAM, por eso con ella se usan porcentajes menores.', [
    'Buchheit M, Laursen PB (2013). High-intensity interval training, solutions to the programming puzzle: Part I: cardiopulmonary emphasis. Sports Medicine, 43(5), 313–338.',
    'Buchheit M (2008). The 30-15 intermittent fitness test: accuracy for individualizing interval training of young intermittent sport players. Journal of Strength and Conditioning Research, 22(2), 365–374.']],
  ['Test RAST', 'Potencia = peso × distancia² ÷ tiempo³; índice de caída.', [
    'Zagatto AM, Beck WR, Gobatto CA (2009). Validity of the running anaerobic sprint test for assessing anaerobic power and predicting short-distance performances. Journal of Strength and Conditioning Research, 23(6), 1820–1827.']],
  ['Maduración (pico de crecimiento)', 'Moore: niños = −8,128741 + 0,0070346 × (edad × talla sentado); niñas = −7,709133 + 0,0042232 × (edad × estatura). Resultado en años respecto al pico de velocidad de crecimiento; error ±0,5 años.', [
    'Moore SA, McKay HA, Macdonald H, et al. (2015). Enhancing a somatic maturity prediction model. Medicine & Science in Sports & Exercise, 47(8), 1755–1764.']],
  ['Tasa de sudoración', 'Sudor = (peso antes − peso después) + bebida − orina. Recomendación de evitar perder más del 2 % del peso por deshidratación y de individualizar la bebida.', [
    'Sawka MN, Burke LM, Eichner ER, Maughan RJ, Montain SJ, Stachenfeld NS (2007). American College of Sports Medicine position stand. Exercise and fluid replacement. Medicine & Science in Sports & Exercise, 39(2), 377–390.']],
  ['Valores de referencia', 'Rangos orientativos de Ímpetu resumidos de la literatura para personas que entrenan, de 18 a 35 años. No son normas oficiales.', [
    'American College of Sports Medicine (2021). ACSM\u2019s guidelines for exercise testing and prescription (11.ª ed.). Philadelphia: Wolters Kluwer.',
    'Haugen T, Buchheit M (2016). Sprint running performance monitoring: methodological and practical considerations. Sports Medicine, 46(5), 641–656.',
    'Flanagan EP, Comyns TM (2008). The use of contact time and the reactive strength index to optimize fast stretch-shortening cycle training. Strength and Conditioning Journal, 30(5), 32–38.']],
  ['Percentiles por edad y sexo (6 a 18 años)', 'Tablas publicadas, copiadas tal cual: salto horizontal (P10–P90, 6–18 años, escolares de 7 países europeos), prensión manual absoluta con la media de las dos manos (P5–P95, 6–17 años, escolares colombianos) y VO₂pico de Course Navette con la fórmula de Léger (P3–P97, 13–15 años, adolescentes latinoamericanos). Se muestra entre qué percentiles cae el resultado; no se interpola.', [
    'Thomas E, Petrigna L, Tabacchi G, Teixeira E, Pajaujiene S, Sturm DJ, et al. (2020). Percentile values of the standing broad jump in children and adolescents aged 6–18 years old. European Journal of Translational Myology, 30(2), 9050. doi:10.4081/ejtm.2019.9050',
    'Martínez-Torres J, Gallo-Villegas JA, Aguirre-Acevedo DC (2022). Normative values for handgrip strength in Colombian children and adolescents from 6 to 17 years of age: estimation using quantile regression. Jornal de Pediatria, 98(6), 590 y ss. doi:10.1016/j.jped.2022.02.004',
    'Ramírez-Vélez R, García-Hermoso A, Alonso-Martínez AM, Agostinis-Sobrinho C, Correa-Bautista JE, Triana-Reina HR, Izquierdo M (2019). Cardiorespiratory fitness normative values in Latin-American adolescents: role of fatness parameters. International Journal of Environmental Research and Public Health, 16(20), 3889. doi:10.3390/ijerph16203889']],
  ['Carbohidratos según el deporte', 'Guía diaria según la carga de entrenamiento: ligera o de técnica 3–5 g/kg; moderada (≈1 h al día) 5–7 g/kg; alta (1–3 h al día de intensidad moderada a alta) 6–10 g/kg; muy alta (más de 4–5 h al día) 8–12 g/kg. Ímpetu asocia cada deporte con su carga típica; ajústalo a la carga real de cada día. Las pruebas y herramientas sugeridas por deporte son una selección de Ímpetu entre las que ya tiene la app.', [
    'Burke LM, Hawley JA, Wong SHS, Jeukendrup AE (2011). Carbohydrates for training and competition. Journal of Sports Sciences, 29(sup1), S17–S27.',
    'Thomas DT, Erdman KA, Burke LM (2016). American College of Sports Medicine joint position statement. Nutrition and athletic performance. Medicine & Science in Sports & Exercise, 48(3), 543–568.']],
  ['Valores de referencia por deporte', 'Sprint: tiempos a 10, 20, 30 y 40 m (media ± DE) de 666 atletas de las selecciones nacionales de Noruega, medidos en el Centro Olímpico de Oslo entre 1995 y 2018 (tabla 1). % de grasa: percentiles por DXA de deportistas portugueses en temporada (anexo S2, tabla 5; solo deportes con 8 o más personas). Se copian tal cual de los artículos.', [
    'Haugen TA, Breitschädel F, Seiler S (2019). Sprint mechanical variables in elite athletes: Are force-velocity profiles sport specific or individual? PLoS One, 14(7), e0215551. doi:10.1371/journal.pone.0215551',
    'Santos DA, Dawson JA, Matias CN, Rocha PM, Minderico CS, Allison DB, Sardinha LB, Silva AM (2014). Reference values for body composition and anthropometric measurements in athletes. PLoS One, 9(5), e97846. doi:10.1371/journal.pone.0097846',
    'Spyrou K, Freitas TT, Marín-Cascales E, Alcaraz PE (2020). Physical and physiological match-play demands and player characteristics in futsal: a systematic review. Frontiers in Psychology, 11, 569897. doi:10.3389/fpsyg.2020.569897 (fútbol sala: VO₂máx de Baroni y Leal Junior 2010, CMJ de Loturco y col. 2018 y sprint de Nakamura y col. 2016, tal como aparecen en sus tablas 2 y 3)',
    'Hernández C, Camacho-Villa MA, Sánchez-Hernández N, Rangel Caballero LG, Gómez-Camacho J, Saavedra JC, Buitrago-Espitia JE, De la Rosa A (2026). Beyond the disc: positional differences in morphological and physical performance characteristics among male ultimate frisbee players. Journal of Functional Morphology and Kinesiology, 11(1), 128. doi:10.3390/jfmk11010128 (ultimate frisbee: CMJ, sprint de 20 y 30 m y % de grasa, tablas 2 y 4)',
    'Alfaro EL, Shields JE, Zaragoza JA, Lopes dos Santos M, Dawes JJ, Smith DB (2024). Correlation between lower-body strength and performance tests among female NCAA Division II softball players. International Journal of Exercise Science, 17(4), 212–219. doi:10.70252/CIQD4720 (sóftbol: CMJ, tabla 2)',
    'Albalad-Aiguabella R, Mainer-Pardos E, Roso-Moliner A, Lozano D, Vicente-Rodríguez G, Muniz-Pardos B (2025). Fitness profiles of highly trained female futsal players according to their playing positions. International Journal of Sports Physiology and Performance, 20(3), 473–480. doi:10.1123/ijspp.2024-0424 (fútbol sala, mujeres: tablas 2 y 3)',
    'Nieto-Acevedo R, García-Sánchez C, Abián P, Abián-Vicén J, Bravo-Sánchez A, Díaz-Lara J (2025). Exploring the relationship between vertical jump and short sprint performance in female basketball players. Applied Sciences, 15(9), 4868. doi:10.3390/app15094868 (baloncesto, mujeres: tabla 1, todas las jugadoras)',
    'Ríos-Limas I, Herrera-Amante CA, Morón-López CD, Sánchez-Manzo MF, Mendoza-Sánchez KJ, Aguilar G, Fernández R, González U, Lara A, Yáñez-Sepúlveda R, López-Gil JF (2026). DXA-derived body composition across the Mexican national football pathway by sex, age category, and playing position. Sports, 14(11), 504. doi:10.3390/sports14110504 (fútbol, mujeres: % de grasa, tabla 2)',
    'Cavedon V, Zancanaro C, Milanese C (2018). Anthropometric prediction of DXA-measured body composition in female team handball players. PeerJ, 6, e5913. doi:10.7717/peerj.5913 (balonmano, mujeres: % de grasa, tabla 2)',
    'Posthumus L, Macgregor C, Winwood P, Tout J, Morton L, Driller M, Gill N (2020). The physical characteristics of elite female rugby union players. International Journal of Environmental Research and Public Health, 17(18), 6457. doi:10.3390/ijerph17186457 (rugby, mujeres: % de grasa por DXA, tabla 1)',
    'Luna-Villouta P, Valenzuela Contreras L, Martínez Salazar C, Flández Valderrama J, Matus-Castillo C, Flores-Rivera C, Paredes-Arias M, Vargas-Vitoria R (2024). Changes in body composition and physical performance after a six-week international tour in young Chilean female tennis players. Sports, 12(3), 78. doi:10.3390/sports12030078 (tenis, mujeres juveniles: % de grasa antes de la gira, tabla 1)',
    'Brazo-Sayavera J, Nikolaidis PT, Camacho-Cardenosa A, Camacho-Cardenosa M, Timón R, Olivares PR (2017). Acute effects of block jumps in female volleyball players: the role of performance level. Sports, 5(2), 30. doi:10.3390/sports5020030 (voleibol, mujeres: CMJ inicial de cada equipo, apartado de resultados)',
    'Imbert S, Piscione J, Couderc A, Joncheray H, Daussin FN (2023). Evolution of the physical characteristics of the French women’s rugby players: a 10-year longitudinal analysis by position and team. Frontiers in Sports and Active Living, 5, 1120162. doi:10.3389/fspor.2023.1120162 (rugby, mujeres: tablas 2 a 4, temporada 2019–20)',
    'Travis SK, Goodin JR, Beckham GK, Bazyler CD (2018). Identifying a test to monitor weightlifting performance in competitive male and female weightlifters. Sports, 6(2), 46. doi:10.3390/sports6020046 (halterofilia: CMJ, tabla 1)',
    'Sitko S, Cirer-Sastre R, Garatachea N, López-Laval I (2023). Anthropometric characteristics of road cyclists of different performance levels. Applied Sciences, 13(1), 224. doi:10.3390/app13010224 (ciclismo: VO₂máx y % de grasa por nivel, tabla 1)']],
  ['Calendario, notas, informe y copia de seguridad', 'Herramientas de organización: no usan fórmulas que necesiten respaldo.', []],
  ['Cronómetro de grupo, asistencia, importación, carga frente a rendimiento y solo lectura', 'Herramientas de organización y visualización: no usan fórmulas que necesiten respaldo.', []],
  ['Tiempo de reacción', 'Test práctico de pantalla táctil; sirve para comparar al mismo atleta con el mismo teléfono, no con valores de laboratorio.', []],
  ['Molestias semanales (OSTRC-O2 / H2)', 'Cuatro preguntas (participación, volumen, rendimiento, síntomas); puntuación 0–100. «Problema importante» si redujo el volumen o el rendimiento de forma moderada o más, o no pudo participar.', [
    'Clarsen B, Bahr R, Myklebust G, et al. (2020). Improved reporting of overuse injuries and health problems in sport: an update of the Oslo Sport Trauma Research Center questionnaires. British Journal of Sports Medicine, 54(7), 390–396.']],
  ['Puesta a punto antes de competir', 'Bajar el volumen un 41–60 % durante 8–14 días, manteniendo la intensidad y la frecuencia, mejora el rendimiento en la competición.', [
    'Bosquet L, Montpetit J, Arvisais D, Mujika I (2007). Effects of tapering on performance: a meta-analysis. Medicine & Science in Sports & Exercise, 39(8), 1358–1365.']],
  ['Ciclo menstrual y rendimiento', 'En promedio el efecto de la fase del ciclo sobre el rendimiento es trivial y muy variable entre mujeres: se recomienda un enfoque individual.', [
    'McNulty KL, Elliott-Sale KJ, Dolan E, et al. (2020). The effects of menstrual cycle phase on exercise performance in eumenorrheic women: a systematic review and meta-analysis. Sports Medicine, 50(10), 1813–1827.']],
  ['Agrupar por maduración (bio-banding)', 'Comparar a los jóvenes por su madurez biológica y no solo por la edad: antes, durante y después del estirón.', [
    'Cumming SP, Lloyd RS, Oliver JL, Eisenmann JC, Malina RM (2017). Bio-banding in sport: applications to competition, talent identification, and strength and conditioning of youth athletes. Strength and Conditioning Journal, 39(2), 34–47.']],
  ['Suplementos con evidencia', 'Proteína 1,4–2,0 g/kg al día y 0,3 g/kg por comida; creatina 3–5 g al día (o carga de 0,3 g/kg durante 5–7 días); cafeína 3–6 mg/kg 60 min antes; beta-alanina ~65 mg/kg al día en tomas de 0,8–1,6 g; bicarbonato 0,2–0,3 g/kg 1–3 h antes; nitratos 310–560 mg 2–3 h antes. Niveles de evidencia A, B, C y D del AIS. Sin suplementos para el rendimiento en menores de 18 años.', [
    'Maughan RJ, Burke LM, Dvorak J, et al. (2018). IOC consensus statement: dietary supplements and the high-performance athlete. British Journal of Sports Medicine, 52(7), 439–455.',
    'Australian Institute of Sport (2021). AIS Sports Supplement Framework: ABCD classification system. Canberra: Australian Sports Commission.',
    'Jäger R, Kerksick CM, Campbell BI, et al. (2017). International Society of Sports Nutrition position stand: protein and exercise. Journal of the International Society of Sports Nutrition, 14, 20.',
    'Morton RW, Murphy KT, McKellar SR, et al. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. British Journal of Sports Medicine, 52(6), 376–384.',
    'Kreider RB, Kalman DS, Antonio J, et al. (2017). International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine. Journal of the International Society of Sports Nutrition, 14, 18.',
    'Antonio J, Candow DG, Forbes SC, et al. (2021). Common questions and misconceptions about creatine supplementation: what does the scientific evidence really show? Journal of the International Society of Sports Nutrition, 18, 13.',
    'Guest NS, VanDusseldorp TA, Nelson MT, et al. (2021). International Society of Sports Nutrition position stand: caffeine and exercise performance. Journal of the International Society of Sports Nutrition, 18, 1.',
    'Trexler ET, Smith-Ryan AE, Stout JR, et al. (2015). International Society of Sports Nutrition position stand: beta-alanine. Journal of the International Society of Sports Nutrition, 12, 30.',
    'Grgic J, Pedisic Z, Saunders B, et al. (2021). International Society of Sports Nutrition position stand: sodium bicarbonate and exercise performance. Journal of the International Society of Sports Nutrition, 18, 61.',
    'Jones AM, Thompson C, Wylie LJ, Vanhatalo A (2018). Dietary nitrate and physical performance. Annual Review of Nutrition, 38, 303–328.',
    'Wolfe RR (2017). Branched-chain amino acids and muscle protein synthesis in humans: myth or reality? Journal of the International Society of Sports Nutrition, 14, 30.',
    'Shaw G, Lee-Barthel A, Ross ML, Wang B, Baar K (2017). Vitamin C-enriched gelatin supplementation before intermittent activity augments collagen synthesis. American Journal of Clinical Nutrition, 105(1), 136–143.',
    'Philpott JD, Witard OC, Galloway SDR (2019). Applications of omega-3 polyunsaturated fatty acid supplementation for sport performance. Research in Sports Medicine, 27(2), 219–237.',
    'Howatson G, McHugh MP, Hill JA, et al. (2010). Influence of tart cherry juice on indices of recovery following marathon running. Scandinavian Journal of Medicine & Science in Sports, 20(6), 843–852.',
    'McDermott BP, Anderson SA, Armstrong LE, et al. (2017). National Athletic Trainers’ Association position statement: fluid replacement for the physically active. Journal of Athletic Training, 52(9), 877–895.',
    'Owens DJ, Allison R, Close GL (2018). Vitamin D and the athlete: current perspectives and new challenges. Sports Medicine, 48(Suppl 1), 3–16.',
    'Sim M, Garvican-Lewis LA, Cox GR, et al. (2019). Iron considerations for the athlete: a narrative review. European Journal of Applied Physiology, 119(7), 1463–1478.']],
  ['Sueño del deportista', 'Adultos: 7–9 h; adolescentes: 8–10 h. Dormir poco de forma repetida empeora el rendimiento y la recuperación.', [
    'Walsh NP, Halson SL, Sargent C, et al. (2021). Sleep and the athlete: narrative review and 2021 expert consensus recommendations. British Journal of Sports Medicine, 55(7), 356–368.',
    'Paruthi S, Brooks LJ, D\'Ambrosio C, et al. (2016). Recommended amount of sleep for pediatric populations: a consensus statement of the American Academy of Sleep Medicine. Journal of Clinical Sleep Medicine, 12(6), 785–786.']],
  ['Calentamiento preventivo', 'Programas como el FIFA 11+ (carrera, fuerza, saltos y equilibrio) reducen las lesiones en fútbol si se hacen 2 o más veces por semana.', [
    'Thorborg K, Krommes KK, Esteve E, Clausen MB, Bartels EM, Rathleff MS (2017). Effect of specific exercise-based football injury prevention programmes on the overall injury rate in football: a systematic review and meta-analysis of the FIFA 11 and 11+ programmes. British Journal of Sports Medicine, 51(7), 562–571.']],
  ['Comida y bebida el día de competición', 'Comida 1–4 g/kg de carbohidratos 1–4 h antes; 30–60 g/h en esfuerzos de más de 1 h; recuperación con ~1–1,2 g/kg de carbohidratos y 0,25–0,3 g/kg de proteína.', [
    'Thomas DT, Erdman KA, Burke LM (2016). American College of Sports Medicine joint position statement: nutrition and athletic performance. Medicine & Science in Sports & Exercise, 48(3), 543–568.']],
  ['Efecto de la edad relativa', 'En categorías por año, los nacidos a principios de año están sobrerrepresentados entre los seleccionados.', [
    'Cobley S, Baker J, Wattie N, McKenna J (2009). Annual age-grouping and athlete development: a meta-analytical review of relative age effects in sport. Sports Medicine, 39(3), 235–256.']],
  ['VFC con la cámara del teléfono', 'La fotopletismografía con la cámara y el dedo da un rMSSD muy parecido al del electrocardiograma en reposo.', [
    'Plews DJ, Scott B, Altini M, Wood M, Kilding AE, Laursen PB (2017). Comparison of heart-rate-variability recording with smartphone photoplethysmography, Polar H7 chest strap, and electrocardiography. International Journal of Sports Physiology and Performance, 12(10), 1324–1328.']],
  ['Esfuerzo por pulso (TRIMP)', 'Minutos × fracción de la FC de reserva × 0,64·e^(1,92·x) en hombres o 0,86·e^(1,67·x) en mujeres. FC máxima estimada = 208 − 0,7 × edad si no se mide.', [
    'Morton RH, Fitz-Clarke JR, Banister EW (1990). Modeling human performance in running. Journal of Applied Physiology, 69(3), 1171–1177.',
    'Tanaka H, Monahan KD, Seals DR (2001). Age-predicted maximal heart rate revisited. Journal of the American College of Cardiology, 37(1), 153–156.']],
  ['Forma, fatiga y frescura', 'Modelo de impulso-respuesta: la forma sigue a la carga de las últimas ~6 semanas y la fatiga a la de ~1 semana; la frescura es la diferencia.', [
    'Banister EW, Calvert TW, Savage MV, Bach T (1975). A systems model of training for athletic performance. Australian Journal of Sports Medicine, 7(3), 57–61.']],
];
$('#sciList').innerHTML = SCI.map(([t, d, refs]) => `<details class="sci"><summary>${t}${refs.length ? ` <span class="mut" style="font-weight:400">· ${refs.length}</span>` : ''}</summary><p class="mut" style="margin:6px 0">${d}</p>`
  + (refs.length ? `<ul style="margin:0;padding-left:18px">${refs.map(r => `<li style="margin:4px 0;font-size:13px;line-height:1.4"><a href="https://scholar.google.com/scholar?q=${encodeURIComponent(r)}" target="_blank" rel="noopener" style="color:var(--tx)">${esc(r)}</a></li>`).join('')}</ul>` : '') + '</details>').join('');

// ---------- semáforo de disponibilidad (criterios de Ímpetu) ----------
const RD = [['<i class="dot r" aria-hidden="true"></i>', 'Rojo', 'Sesión suave o descanso; habla con el atleta.'], ['<i class="dot y" aria-hidden="true"></i>', 'Amarillo', 'Entrena, pero baja el volumen o la intensidad y vigila cómo responde.'],
  ['<i class="dot g" aria-hidden="true"></i>', 'Verde', 'Entrena normal.'], ['<i class="dot w" aria-hidden="true"></i>', 'Sin datos', 'Registra el CMJ o el bienestar de hoy.']];
const mean = a => a.reduce((s, x) => s + x, 0) / a.length, sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
function hrvStats(aid) {
  const now = Date.now(), H = db.tests.filter(x => x.athlete === aid && x.test === 'hrv').map(x => ({ t: Date.parse(x.date), l: Math.log(x.v) }));
  const w7 = H.filter(x => now - x.t < 7 * 864e5).map(x => x.l), base = H.filter(x => now - x.t >= 7 * 864e5 && now - x.t < 35 * 864e5).map(x => x.l);
  if (w7.length < 3) return null;
  const r = { m7: mean(w7), cv7: sdev(w7) / mean(w7) * 100, n7: w7.length, bm: base.length >= 7 ? mean(base) : NaN, bsd: base.length >= 7 ? sdev(base) : NaN };
  r.low = r.m7 < r.bm - 0.5 * r.bsd;
  r.txt = !isFinite(r.bm) ? 'Faltan datos de base: al menos 7 días en las 4 semanas anteriores.' : r.low ? 'Por debajo de su rango normal: posible fatiga acumulada.'
    : r.m7 > r.bm + 0.5 * r.bsd ? 'Por encima de su rango normal.' : 'Dentro de su rango normal.';
  return r;
}
function readiness(aid) {
  const today = dayKey(Date.now()), why = []; let lv = 3, data = 0;
  const set = (l, t) => { why.push([l, t]); lv = Math.min(lv, l); data++; };
  const byDay = {};
  db.jumps.filter(j => j.athlete === aid && j.type === 'CMJ' && !(j.load > 0) && Date.now() - Date.parse(j.date) < 60 * 864e5)
    .forEach(j => { const d = dayKey(j.date); byDay[d] = Math.max(byDay[d] ?? 0, j.h); });
  const tdy = byDay[today], base = Object.keys(byDay).filter(d => d !== today).sort().slice(-10).map(d => byDay[d]);
  if (tdy != null) {
    if (base.length < 3) set(2, `CMJ de hoy ${fx(tdy, 1, 'cm')} (faltan 3 días anteriores para comparar)`);
    else {
      const m = mean(base), d = base.slice(1).map((x, i) => x - base[i]), te = Math.max(sdev(d) / Math.SQRT2, 0.01 * m), drop = m - tdy;   // ponytail: mínimo 1 % para no dividir entre 0
      set(drop > 2 * te ? 0 : drop > te ? 1 : 2, `CMJ ${fx(tdy, 1, 'cm')} frente a ${fx(m, 1, 'cm')} habitual` + (drop > te ? ` (${fx(drop / m * 100, 0, '%')} menos)` : ''));
    }
  }
  const W = db.wellness.filter(w => w.athlete === aid), wt = W.find(w => dayKey(w.date) === today);
  const prev = W.filter(w => dayKey(w.date) !== today && Date.now() - Date.parse(w.date) < 8 * 864e5);
  if (wt) set(wt.score <= 12 ? 0 : prev.length && wt.score < 0.9 * mean(prev.map(w => w.score)) ? 1 : 2, `Bienestar ${wt.score}/25${prev.length ? ` (media 7 días ${fx(mean(prev.map(w => w.score)), 1)})` : ''}`);
  const r = acwrAt(aid, Date.now());
  if (isFinite(r)) { why.push([r > 1.5 ? 0 : r > 1.3 ? 1 : 2, `Relación aguda:crónica ${fx(r, 2)}`]); if (r > 1.3) lv = Math.min(lv, r > 1.5 ? 0 : 1); }
  const hv = hrvStats(aid);
  if (hv && isFinite(hv.bm)) set(hv.low ? 1 : 2, `VFC: ${hv.txt.toLowerCase()}`);
  const pr = hcdPulso(aid);   // del reloj, por Health Connect
  if (pr) set(pr.alto ? 1 : 2, `Pulso en reposo ${fx(pr.hoy, 0, 'lpm')} (habitual ${fx(pr.base, 0)})`);
  const os = db.tests.filter(x => x.athlete === aid && x.test === 'ostrc' && Date.now() - Date.parse(x.date) < 8 * 864e5).sort(SORT_DESC)[0];
  if (os) set(os.sub ? 1 : 2, `Molestias de la semana: ${os.v}/100${os.sub ? ' (problema importante)' : ''}`);
  if (db.injuries.some(x => x.athlete === aid && injActive(x))) { why.push([0, 'Lesión activa']); lv = 0; data++; }
  const en = db.tests.find(x => x.athlete === aid && enfActiva(x));
  if (en) { const g = enfGrave(en); why.push([g ? 0 : 1, g ? 'Enfermo: descanso' : 'Enfermedad leve: solo suave']); lv = Math.min(lv, g ? 0 : 1); data++; }
  return { lv: data ? lv : 3, why };
}
function renderReady() {
  const r = readiness(athlete().id), [ic, nm, rec] = RD[r.lv];
  $('#rdBox').innerHTML = `<div style="font-size:22px;font-weight:700">${ic} ${nm}</div><p style="margin:6px 0">${rec}</p>`
    + `<ul style="margin:0;padding-left:18px">${r.why.map(([l, t]) => `<li>${RD[l][0]} ${esc(t)}</li>`).join('')}</ul>`
    + (r.lv === 3 ? `<div class="vBtns izq"><button data-vgo="cmj" class="mark set">Medir el CMJ</button><button data-vgo="bienestar">Registrar el bienestar</button></div>` : '');
}

// ---------- prensión, batería ALPHA, VFC, calendario, notas y copia de seguridad ----------
const EV_TYPES = ['Competición', 'Pretemporada', 'Periodo competitivo', 'Puesta a punto', 'Semana de descarga', 'Transición'];
const evDates = x => dayKey(x.date) === dayKey(x.end) ? new Date(x.date).toLocaleDateString() : `${new Date(x.date).toLocaleDateString()} – ${new Date(x.end).toLocaleDateString()}`;
function renderMore(kg) {
  const a = athlete(), T = db.tests.filter(x => x.athlete === a.id), lg = lastOf(T, x => x.test === 'grip');
  const gl = nv('#gpL') || lg?.left, gr = nv('#gpR') || lg?.right, gm = (gl + gr) / 2;
  $('#oGpM').textContent = fx(gm, 1, 'kg'); $('#oGpRel').textContent = fx(gm / kg, 2, 'kg/kg');
  $('#oGpAs').textContent = gl && gr ? fx(Math.abs(gl - gr) / Math.max(gl, gr) * 100, 0, '%') + (gl === gr ? '' : ` · más débil la ${gl < gr ? 'izquierda' : 'derecha'}`) : '—';
  const lb = lastOf(db.bodies, b => b.athlete === a.id), lw = lastOf(db.bodies, b => b.athlete === a.id && b.waist != null);
  const it = (n, x, val) => `<tr><td>${n}</td><td>${x ? `<b>${val(x)}</b>` : '<span class="mut">falta</span>'}</td><td>${x ? new Date(x.date).toLocaleDateString() : ''}</td></tr>`;
  $('#alphaTb').innerHTML = it('Prensión manual (media)', lg, x => fx((x.left + x.right) / 2, 1, 'kg')) + it('Salto horizontal', lastOf(T, x => x.test === 'broad'), x => fx(x.dist, 0, 'cm'))
    + it('Course Navette', lastOf(T, x => x.test === 'nav'), x => 'etapa ' + fx(x.n, 1)) + it('IMC', lb, x => fx(x.bmi ?? CALC.bmi(x.kg, a.cm), 1)) + it('Cintura', lw, x => fx(x.waist, 1, 'cm'));
  const hv = hrvStats(a.id);
  $('#oHrv7').textContent = hv ? `${fx(hv.m7, 2)} (${hv.n7} días)` : '—';
  $('#oHrvB').textContent = hv && isFinite(hv.bm) ? `${fx(hv.bm - 0.5 * hv.bsd, 2)} a ${fx(hv.bm + 0.5 * hv.bsd, 2)}` : '—';
  $('#oHrvCv').textContent = hv ? fx(hv.cv7, 1, '%') : '—';
  $('#oHrvTxt').textContent = hv ? hv.txt : 'Se necesitan al menos 3 mediciones en los últimos 7 días.';
  const td = dayKey(Date.now()), cur = db.events.filter(x => x.type !== 'Competición' && dayKey(x.date) <= td && dayKey(x.end) >= td).map(x => x.type + (x.name ? ` (${x.name})` : ''));
  const nx = db.events.filter(x => x.type === 'Competición' && dayKey(x.end) >= td).sort((p, q) => p.date < q.date ? -1 : 1)[0];
  const days = nx ? Math.round((Date.parse(dayKey(nx.date)) - Date.parse(td)) / 864e5) : 0;
  const t = [cur.length ? 'Fase actual: ' + cur.join(', ') : '', nx ? `Próxima competición: ${nx.name || 'sin nombre'} ${days > 0 ? `en ${days} días` : 'hoy'}` : ''].filter(Boolean).join(' · ');
  $('#calNow').textContent = t || 'Sin fase ni competiciones próximas.'; $('#plPhase').textContent = t;
  renderCy(); renderActs(a); renderSup(a); renderSleep(a); wuAdh(a); renderCd(a); vsDraw();
  if (a.birth) $('#mBirth').value = a.birth;
  $('#osHist').innerHTML = db.tests.filter(x => x.athlete === a.id && x.test === 'ostrc').sort(SORT_DESC).slice(0, 8).map(x => `<tr><td>${new Date(x.date).toLocaleDateString()}</td>${testCells(x)}</tr>`).join('') || '<tr><td colspan="3" class="mut">Sin cuestionarios</td></tr>';
}
$('#gpSave').onclick = () => { const l = nv('#gpL'), r = nv('#gpR'); if (!l || !r) return alert('Escribe el mejor intento de cada mano.');
  $('#gpL').value = $('#gpR').value = ''; pushTest({ test: 'grip', left: l, right: r }); };
$('#navSave').onclick = () => { const st = nv('#tNav'); if (!st) return alert('Escribe la etapa alcanzada.'); pushTest({ test: 'nav', n: st, v: 8 + 0.5 * st }); };
$('#iftSave').onclick = () => { const x = nv('#tIft'); if (!x) return alert('Escribe la VIFT.'); pushTest({ test: 'ift', v: x }); };
$('#hrvSave').onclick = () => {
  const x = nv('#hrvIn'); if (!x) return $('#oHrvTxt').textContent = 'Escribe el rMSSD en milisegundos.';
  const a = athlete().id, td = dayKey(Date.now());
  db.tests.filter(t => t.athlete === a && t.test === 'hrv' && dayKey(t.date) === td).forEach(t => { db.tests.splice(db.tests.indexOf(t), 1); db.deleted.push({ id: t.id, kind: 'test', u: Date.now() }); });
  $('#hrvIn').value = ''; pushTest({ test: 'hrv', v: x });
};
$('#evType').innerHTML = EV_TYPES.map(t => `<option>${t}</option>`).join('');
$('#evSave').onclick = () => {
  const a = $('#evFrom').value, b = $('#evTo').value || a;
  if (!a) return alert('Elige la fecha de inicio.'); if (b < a) return alert('La fecha final es anterior a la inicial.');
  db.events.push({ id: uid(), u: Date.now(), athlete: 'equipo', date: new Date(a + 'T12:00').toISOString(), end: new Date(b + 'T12:00').toISOString(), type: $('#evType').value, name: $('#evName').value.trim().slice(0, 40) });
  $('#evName').value = $('#evFrom').value = $('#evTo').value = ''; persist(); refresh();
};
dictBtn('#noteMic', t => $('#noteTxt').value = ($('#noteTxt').value + ' ' + t).trim().slice(0, 300));
$('#noteSave').onclick = () => {
  const t = $('#noteTxt').value.trim(); if (!t) return;
  db.notes.push({ id: uid(), u: Date.now(), athlete: athlete().id, date: new Date().toISOString(), text: t.slice(0, 300) });
  $('#noteTxt').value = ''; persist(); refresh();
};
const bkInfo = () => { const t = +localStorage.getItem('saltolab_bk'); $('#bkMsg').textContent = t ? 'Última copia descargada: ' + new Date(t).toLocaleDateString() : 'Todavía no has descargado ninguna copia.'; };
$('#bkSave').onclick = () => {
  const data = Object.fromEntries(Object.entries(LISTS).map(([k, g]) => [k, g()]));
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'Ímpetu', v: 1, date: new Date().toISOString(), data, deleted: db.deleted })], { type: 'application/json' }));
  Object.assign(document.createElement('a'), { href: url, download: `saltolab-copia-${dayKey(Date.now())}.json` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  localStorage.setItem('saltolab_bk', Date.now()); bkInfo();
};
$('#bkLoad').onclick = () => $('#bkFile').click();
$('#bkFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {   // todo pasa por clean() dentro de merge(): solo entran campos conocidos y válidos
    const j = JSON.parse(await f.text());
    if (!['Ímpetu', 'SaltoLab'].includes(j?.app) || !j.data || typeof j.data !== 'object') throw new Error('el archivo no es una copia de Ímpetu');
    const rows = Object.keys(LISTS).flatMap(k => (Array.isArray(j.data[k]) ? j.data[k] : []).map(x => ({ id: x?.id, kind: k, data: x, u: +x?.u || 1 })))
      .concat((Array.isArray(j.deleted) ? j.deleted : []).filter(d => LISTS[d?.kind]).map(d => ({ id: d.id, kind: d.kind, deleted: true, u: +d.u || 1 })));
    merge(rows); db.pushedAt = 0; persist(); renderAthletes(); refresh();
    $('#bkMsg').textContent = `Copia restaurada ✓ · ${rows.length} registros en el archivo; ahora tienes ${Object.values(LISTS).reduce((n, g) => n + g().length, 0)} en total.`;
  } catch (err) { $('#bkMsg').textContent = 'No se pudo restaurar: ' + err.message; }
};
bkInfo();
async function athProgress() {   // el atleta ve solo sus propios resultados (el servidor filtra por su enlace)
  try {
    const rows = await rpc('sl_athlete_pull', { token: athTok() }), D = { jumps: [], sprints: [], bodies: [], wellness: [], tests: [] };
    const L = { jump: 'jumps', sprint: 'sprints', body: 'bodies', wellness: 'wellness', test: 'tests' }; let id = null;
    rows.forEach(r => { const x = L[r.kind] && clean(r.kind, r.data, r.id, +r.u); if (x) { D[L[r.kind]].push(x); id = x.athlete; } });
    $('#athProg').innerHTML = (id ? metrics(id, D) : []).map(m => {
      const pts = dailyBest(m), vals = pts.map(p => p.v), best = (m.up ? Math.max : Math.min)(...vals), last = pts.at(-1);
      return `<tr><td>${esc(m.label)}</td><td>${m.last || m.up === null ? '—' : fx(best, m.dec, m.unit)}</td><td><b>${fx(last.v, m.dec, m.unit)}</b></td><td>${last.day}</td></tr>`;
    }).join('') || '<tr><td colspan="4" class="mut">Todavía no hay resultados tuyos.</td></tr>';
  } catch { $('#athProg').innerHTML = '<tr><td colspan="4" class="mut">No se pudo cargar (¿hay internet?).</td></tr>'; }
}

// ---------- perfil radar frente al equipo (z-scores) ----------
function renderRadar() {
  const a = athlete(), bestOf = m => { const v = m.items.map(m.get).filter(Number.isFinite); return v.length ? (m.up ? Math.max : Math.min)(...v) : NaN; };
  const team = crew().map(x => metrics(x.id)), mine = metrics(a.id).filter(m => !m.last && m.up !== null);   // sin medidas corporales ni bienestar
  const ax = mine.map(m => {
    const vals = team.map(ms => ms.find(x => x.label === m.label)).filter(Boolean).map(bestOf).filter(Number.isFinite);
    if (vals.length < 3) return null;
    const mean = vals.reduce((s, x) => s + x, 0) / vals.length, sd = Math.sqrt(vals.reduce((s, x) => s + (x - mean) ** 2, 0) / (vals.length - 1));
    if (!(sd > 0)) return null;
    const val = bestOf(m), z = (val - mean) / sd * (m.up ? 1 : -1);
    return { m, val, mean, z, zc: Math.max(-2.5, Math.min(2.5, z)) };
  }).filter(Boolean).slice(0, 8);
  const f = (x, m) => fx(x, m.dec, m.unit);
  $('#radarTb').innerHTML = ax.map(r => `<tr><td>${esc(r.m.label)}</td><td><b>${f(r.val, r.m)}</b></td><td>${f(r.mean, r.m)}</td><td>${r.z > 0 ? '+' : ''}${fx(r.z, 1)}</td></tr>`).join('')
    || '<tr><td colspan="4" class="mut">Hace falta que el atleta y al menos 3 atletas tengan la misma métrica.</td></tr>';
  if (ax.length < 3) return $('#radar').innerHTML = `<p class="mut">${ax.length ? 'Se necesitan al menos 3 métricas comparables para dibujar el radar.' : ''}</p>`;
  const C = 210, R = 120, pt = (i, z) => { const t = -Math.PI / 2 + i * 2 * Math.PI / ax.length, r = R * (z + 2.5) / 5; return [C + r * Math.cos(t), 180 + r * Math.sin(t)]; };
  const poly = z => ax.map((r, i) => pt(i, z ?? r.zc).map(n => n.toFixed(1)).join(',')).join(' ');
  $('#radar').innerHTML = `<svg viewBox="-80 0 580 370" role="img" aria-label="Radar de ${esc(a.name)} frente al equipo">
    ${[-2, -1, 1, 2].map(z => `<polygon points="${poly(z)}" fill="none" stroke="var(--line)"/>`).join('')}
    ${ax.map((r, i) => { const [x, y] = pt(i, 2.5); return `<line x1="${C}" y1="180" x2="${x}" y2="${y}" stroke="var(--line)"/>`; }).join('')}
    <polygon points="${poly(0)}" fill="none" stroke="var(--mut)" stroke-width="2" stroke-dasharray="5 4"/>
    <polygon points="${poly()}" fill="var(--acc)" fill-opacity=".25" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round"/>
    ${ax.map((r, i) => { const [x, y] = pt(i, r.zc); return `<circle cx="${x}" cy="${y}" r="5" fill="var(--acc)" stroke="var(--card)" stroke-width="2"><title>${esc(r.m.label)}: ${f(r.val, r.m)} · z ${fx(r.z, 1)}</title></circle>`; }).join('')}
    ${ax.map((r, i) => { const [x, y] = pt(i, 3.2), c = x - C, lb = r.m.label.length > 22 ? r.m.label.slice(0, 21) + '…' : r.m.label;
      return `<text x="${x}" y="${y + 4}" text-anchor="${Math.abs(c) < 20 ? 'middle' : c > 0 ? 'start' : 'end'}">${esc(lb)}</text>`; }).join('')}
    <line x1="120" y1="356" x2="140" y2="356" stroke="var(--acc)" stroke-width="3"/><text x="146" y="360">${esc(a.name)}</text>
    <line x1="250" y1="356" x2="270" y2="356" stroke="var(--mut)" stroke-width="2" stroke-dasharray="5 4"/><text x="276" y="360">Media del equipo</text></svg>`;
}

// ---------- modo atleta: envía bienestar y RPE con un enlace, sin ver los datos del equipo ----------
const athTok = () => localStorage.getItem('saltolab_ath');
$('#athLinkMk').onclick = async () => {
  const a = athlete(), abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', tok = [...crypto.getRandomValues(new Uint8Array(24))].map(x => abc[x % 32]).join('');
  $('#teamErr').textContent = '';
  try { await rpc('sl_athlete_link', { code: db.team, athlete: a.id, name: a.name, token: tok }); }
  catch (e) { return $('#teamErr').textContent = 'Error: ' + e.message; }
  const url = location.origin + location.pathname + '#atleta=' + tok;
  $('#athLinkOut').value = url; $('#athLinkOut').classList.remove('hide'); $('#athLinkOut').select();
  try { await navigator.share({ title: 'Ímpetu', text: `${a.name}: tu enlace para enviar bienestar y RPE`, url }); }
  catch { try { await navigator.clipboard.writeText(url); $('#teamErr').textContent = 'Enlace copiado ✓ (el anterior de este atleta deja de funcionar)'; } catch {} }
};
$('#athLinkOff').onclick = async () => {
  try { await rpc('sl_athlete_unlink', { code: db.team, athlete: athlete().id }); $('#athLinkOut').classList.add('hide'); $('#teamErr').textContent = 'Enlace revocado ✓'; }
  catch (e) { $('#teamErr').textContent = 'Error: ' + e.message; }
};
async function athPush(kind, id, data) {
  $('#athMsg').textContent = 'Enviando…';
  try { await rpc('sl_athlete_push', { token: athTok(), kind, id, data, u: Date.now() }); return true; }
  catch (e) { $('#athMsg').textContent = /no válido/.test(e.message) ? 'Este enlace ya no es válido. Pide uno nuevo a tu entrenador.' : 'No se pudo enviar (¿hay internet?): ' + e.message; return false; }
}
function athStart() {
  document.body.classList.add('ath');
  const copy = ids => ids.map(id => $(id).closest('label').outerHTML.replace(/id="(\w+)"/, 'id="a$1"')).join('');
  $('#athW').innerHTML = copy(W_IDS); $('#athS').innerHTML = copy(['#sMin', '#sRpe', '#sType']);
  rpc('sl_athlete_info', { token: athTok() }).then(n => { $('#athName').textContent = n; athProgress(); })
    .catch(() => { $('#athName').closest('h2').textContent = 'Enlace no válido'; $('#athMsg').textContent = 'Este enlace no es válido o fue revocado. Pide uno nuevo a tu entrenador.'; });
}
$('#athWell').onclick = async () => {
  const vals = W_IDS.map(id => +$('#a' + id.slice(1)).value), day = new Date().toLocaleDateString('sv');
  const dev = localStorage.getItem('saltolab_dev') || (localStorage.setItem('saltolab_dev', uid().slice(-6).replace(/\W/g, 'x')), localStorage.getItem('saltolab_dev'));
  const w = { date: new Date().toISOString(), score: vals.reduce((s, x) => s + x, 0) }; W_KEYS.forEach((k, i) => w[k] = vals[i]);
  if (await athPush('wellness', `aw${day.replaceAll('-', '')}${dev}`, w)) { athProgress(); $('#athMsg').textContent = `Bienestar enviado ✓ · ${w.score} / 25 (si lo envías otra vez hoy, se reemplaza)`; }
};
$('#athSess').onclick = async () => {
  const min = Math.round(nv('#asMin')), rpe = +$('#asRpe').value;
  if (!(min > 0)) return $('#athMsg').textContent = 'Escribe la duración en minutos.';
  if (await athPush('session', 'as' + uid(), { date: new Date(new Date().toLocaleDateString('sv') + 'T12:00').toISOString(), min, rpe, load: min * rpe, type: $('#asType').value })) {
    $('#asMin').value = ''; athProgress(); $('#athMsg').textContent = `Sesión enviada ✓ · carga ${min * rpe} UA`; }
};
$('#athExit').onclick = () => { localStorage.removeItem('saltolab_ath'); document.body.classList.remove('ath'); };
{ const m = location.hash.match(/^#atleta=([A-Za-z0-9]{20,64})$/);
  if (m) { localStorage.setItem('saltolab_ath', m[1]); history.replaceState(null, '', location.pathname + location.search); }
  if (athTok()) athStart(); }

// ======================= aterrizaje, vuelta al deporte, video automático, grupo y análisis =======================
CALC.lsi = (inv, uninv, time) => time ? uninv / inv * 100 : inv / uninv * 100;   // índice de simetría entre piernas (100 % = iguales)
CALC.loadRange = s3 => ({ lo: 0.25 * s3, hi: 1.3 / 2.7 * s3 });   // carga de 7 días X para que 4X / (s3 + X) quede entre 0,8 y 1,3
function addValue(k, a, v, base) {   // un resultado suelto (sesión rápida e importación CSV)
  if (k === 'CMJ' || k === 'SJ') db.jumps.push({ ...base, type: k, load: 0, h: v, ft: Math.sqrt(8 * v / 100 / 9.81) * 1000, pw: 60.7 * v + 45.3 * a.kg - 2055 });
  else if (k === 'peso') db.bodies.push({ ...base, kg: v, ...(a.cm ? { cm: a.cm, bmi: CALC.bmi(v, a.cm) } : {}) });
  else if (k === 'broad') db.tests.push({ ...base, test: 'broad', dist: v });
  else if (k === 'nav') db.tests.push({ ...base, test: 'nav', n: v, v: 8 + 0.5 * v });
  else if (k === 'ift' || k === 'hrv') db.tests.push({ ...base, test: k, v });
  else db.tests.push({ ...base, test: k, t: v });
}

// --- LESS (Padua 2009) y Tuck jump (Myer 2008): 1 punto por error ---
const LESS = [['Contacto inicial', ['Rodilla flexionada 30° o menos', 'Cadera sin flexionar', 'Tronco sin flexionar (vertical)', 'Cae con el talón o con el pie plano, no de punta a talón',
    'Rodilla por dentro del centro del pie', 'Tronco inclinado hacia un lado', 'Pies más separados que los hombros', 'Pies más juntos que los hombros',
    'Un pie girado hacia dentro más de 30°', 'Un pie girado hacia fuera más de 30°', 'Los dos pies no tocan el suelo a la vez']],
  ['Máxima flexión de rodilla', ['La rodilla se flexiona menos de 45° desde el contacto', 'La cadera no se flexiona más tras el contacto', 'El tronco no se flexiona más tras el contacto', 'Rodilla por dentro del dedo gordo']]];
const LESS3 = [['Amortiguación', ['Blanda (0)', 'Media (1)', 'Rígida (2)']], ['Impresión general', ['Excelente (0)', 'Media (1)', 'Mala (2)']]];
const TUCK = [['Rodillas y muslos', ['Rodillas hacia dentro al caer', 'Los muslos no llegan a paralelo en el punto más alto', 'Los muslos no van a la par durante el vuelo']],
  ['Pies al caer', ['Pies no separados a la anchura de los hombros', 'Un pie adelantado respecto al otro', 'Los dos pies no tocan el suelo a la vez', 'Aterrizaje ruidoso']],
  ['Ritmo', ['Pausa entre saltos', 'La técnica empeora antes de los 10 s', 'No cae en la misma huella']]];
function buildLs() {
  const k = $('#lsKind').value; let n = 0;
  $('#lsHelp').textContent = k === 'less' ? 'Cae desde un cajón de 30 cm a una distancia de la mitad de su estatura y salta lo más alto posible en cuanto toca el suelo. Graba de frente y de lado, y revisa el contacto inicial y la máxima flexión de rodilla frame a frame. Marca cada error.'
    : 'Saltos seguidos durante 10 s llevando las rodillas al pecho. Graba de frente y de lado y marca cada fallo que veas en algún salto.';
  $('#lsItems').innerHTML = (k === 'less' ? LESS : TUCK).map(([h, it]) => `<p class="mut" style="margin:10px 0 4px"><b>${h}</b></p>` + it.map(t => `<label class="chk"><input type="checkbox" data-ls> ${++n}. ${t}</label>`).join('')).join('')
    + (k === 'less' ? '<div class="row">' + LESS3.map(([h, o]) => `<label>${++n}. ${h}<select data-ls>${o.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></label>`).join('') + '</div>' : '');
  $$('[data-ls]').forEach(x => x.onchange = calcLs); calcLs();
}
function calcLs() {
  const k = $('#lsKind').value, n = [...$$('[data-ls]')].reduce((t, x) => t + (x.type === 'checkbox' ? +x.checked : +x.value), 0);
  $('#oLs').textContent = `${n} ${k === 'less' ? 'de 19 errores' : 'de 10 fallos'}`;
  $('#oLsTxt').innerHTML = k === 'less' ? (n >= 5 ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>5 errores o más: en jóvenes futbolistas fue el punto de corte de mayor riesgo de lesión del LCA (Padua 2015). Conviene trabajar la técnica de aterrizaje.' : '✓ Menos de 5 errores.')
    : n >= 6 ? '<svg class="ic t aw" aria-hidden="true"><use href="#i-alerta"/></svg>6 fallos o más: Myer 2008 lo usa como señal para dar prioridad al trabajo técnico.' : n ? 'Corrige los fallos marcados y vuelve a evaluar.' : '✓ Sin fallos marcados.';
  return n;
}
$('#lsKind').onchange = buildLs;
$('#lsSave').onclick = () => { pushTest({ test: $('#lsKind').value, n: calcLs() }); buildLs(); };
buildLs();

// --- vuelta al deporte: batería de saltos a una pierna con simetría, ligada al registro de lesiones ---
const RTS = [['single', 'Salto simple', 'cm'], ['triple', 'Triple salto', 'cm'], ['cross', 'Triple salto cruzado', 'cm'], ['timed', '6 m cronometrado', 's']];
const rtsLast = (T, k) => lastOf(T, x => k === 'triple' ? x.test === 'triple' : x.test === 'hop' && x.ex === k);
// zonas de la pierna: saltos a una pierna; cabeza: protocolo de conmoción; el resto: fases según lo que comprueba el fisio
const RTS_PIERNA = ['Tobillo', 'Pie', 'Rodilla', 'Isquiotibiales', 'Cuádriceps', 'Gemelo / Aquiles', 'Aductores', 'Cadera / ingle'];
const rtsTipo = inj => !inj ? 'pierna' : inj.zone === 'Cabeza' ? 'cabeza' : RTS_PIERNA.includes(inj.zone) ? 'pierna' : 'otra';
const RTS_CK = [['dol', 'Sin dolor ni hinchazón al entrenar ni al día siguiente'], ['mov', 'Movilidad completa, igual que el otro lado'],
  ['fza', 'Fuerza del lado lesionado de 90 % o más del otro (medida por el fisio)'], ['ges', 'Hace el gesto de su deporte a toda velocidad sin dolor'],
  ['conf', 'Se siente con confianza para volver'], ['med', 'Visto bueno del médico o del fisioterapeuta']];
const ckOk = (inj, k) => inj?.ck?.[k] === 1 ? true : null;
const RTS_NOM = { pierna: ['movilidad, fuerza y control', 'correr', 'saltar y cambiar de dirección', 'entrenar con el equipo', 'competir'],
  otra: ['calmar el dolor y recuperar la movilidad', 'recuperar la fuerza', 'gesto del deporte', 'entrenar con el equipo', 'competir'] };
// conmoción: estrategia de vuelta al deporte del consenso de Ámsterdam 2022 (Patricios et al. 2023); cada paso dura al menos 24 h
const CC = [['Actividades del día a día', 'Caminar y las tareas de casa, del colegio o del trabajo que no empeoren los síntomas. Los primeros 1 o 2 días, reposo relativo (no en cama).'],
  ['Ejercicio aeróbico suave', 'Caminar o bicicleta estática, primero suave (hasta 55 % de la frecuencia máxima) y luego moderado (hasta 70 %). Pesas ligeras solo si los síntomas apenas cambian.'],
  ['Ejercicio individual del deporte', 'Correr, cambios de dirección y ejercicios del deporte solo, lejos del equipo. Nada con riesgo de golpe en la cabeza.'],
  ['Entrenamiento sin contacto', 'Ejercicios más intensos con compañeros, como pases, sin contacto. Vuelve la intensidad normal.'],
  ['Entrenamiento con contacto', 'Entrenamiento normal con contacto, para recuperar la confianza.'],
  ['Volver a competir', 'Partidos y competencias.']];
// carga de antes de la lesión (media semanal de las 4 semanas previas) frente a la de ahora (Blanch y Gabbett 2016)
function rtsCarga(a, inj) {
  const S = db.sessions.filter(x => x.athlete === a.id), pre = dailyLoads(S, 28, Date.parse(inj.date) - 864e5).reduce((x, y) => x + y, 0) / 4;
  const d28 = dailyLoads(S, 28), ag = d28.slice(0, 7).reduce((x, y) => x + y, 0), s3 = d28.slice(7).reduce((x, y) => x + y, 0), cr = (ag + s3) / 4;
  return { pre, ag, s3, cr };
}
function rtsCargaHtml(a, inj) {
  const { pre, ag, s3, cr } = rtsCarga(a, inj), h = '<h2 style="margin-top:16px">Carga para volver</h2>';
  if (!(pre > 0)) return h + '<p class="mut" style="margin:0">No hay sesiones registradas en las 4 semanas antes de la lesión. Registra cada sesión con su duración y RPE en «Carga de entrenamiento» para ver aquí cuánto le falta para llegar a su carga de antes.</p>';
  const lr = s3 > 0 ? CALC.loadRange(s3) : null;
  return h + `<div class="stats"><div>Antes de la lesión<b>${fx(pre, 0)} UA</b><small>por semana</small></div><div>Últimos 7 días<b>${fx(ag, 0)} UA</b><small>${fx(ag / pre * 100, 0, '%')}</small></div><div>Carga crónica<b>${fx(cr, 0)} UA</b><small>${fx(cr / pre * 100, 0, '%')}</small></div></div>`
    + `<p style="margin:8px 0 0">${lr ? `<span>Próxima semana, para que la relación aguda:crónica quede entre 0,8 y 1,3:</span> <b>${fx(lr.lo, 0)}–${fx(lr.hi, 0)} UA</b>.` : '<span>Lleva 3 semanas casi sin carga: empieza con sesiones cortas y suaves y súbelas cada semana. Si sube de golpe, la relación aguda:crónica se dispara.</span>'}</p>`
    + `<p class="mut" style="margin:6px 0 0">${cr / pre >= 0.85 ? 'Su carga crónica ya está cerca de la de antes de la lesión.' : 'Volver a competir con la carga crónica cerca de la de antes protege más que volver de golpe (Blanch y Gabbett 2016).'}</p>`;
}
// fases y criterios de la lesión (también para el resumen del entrenador)
function rtsFases(a, inj, side = inj?.side === 'Derecha' ? 'right' : 'left') {
  const T = db.tests.filter(x => x.athlete === a.id), tipo = rtsTipo(inj), oth = side === 'left' ? 'right' : 'left';
  const { pre, cr } = inj ? rtsCarga(a, inj) : {}, carga = pre > 0 ? [[cr / pre >= 0.85, 'Carga crónica de 85 % o más de la de antes de la lesión']] : [];
  const fin = [[ckOk(inj, 'dol'), 'Sin dolor ni hinchazón al entrenar ni al día siguiente'], [ckOk(inj, 'conf'), 'Se siente con confianza para volver'], [ckOk(inj, 'med'), 'Visto bueno del médico o del fisioterapeuta'], ...carga];
  let G;
  if (tipo === 'otra') G = [['Recuperar la fuerza', [[ckOk(inj, 'mov'), 'Movilidad completa, igual que el otro lado']]],
    ['Gesto del deporte', [[ckOk(inj, 'fza'), 'Fuerza del lado lesionado de 90 % o más del otro (medida por el fisio)']]],
    ['Entrenar con el equipo', [[ckOk(inj, 'ges'), 'Hace el gesto de su deporte a toda velocidad sin dolor'], [inj ? !injActive(inj) : null, 'Baja estimada cumplida']]],
    ['Competir', fin]];
  else {
    const lsi = k => { const r = rtsLast(T, k); return r ? CALC.lsi(r[side], r[oth], k === 'timed') : NaN; }, yb = lastOf(T, x => x.test === 'ybal');
    // cada fase se abre al cumplir los criterios medidos de la anterior (sin dato = pendiente). Lo de antes de la lesión es la referencia.
    const post = x => !inj || x.date >= inj.date, pre0 = x => inj && x.date < inj.date, L = f => lastOf(T, x => post(x) && f(x));
    const sw = L(x => x.test === 'sway'), c1 = L(x => x.test === 'hop' && x.ex === 'cmj1'), ka = L(x => x.test === 'kasr'), le = L(x => x.test === 'less');
    const spd = k => { const q = L(x => x.test === k); if (!q) return null; const b = Math.min(...T.filter(x => pre0(x) && x.test === k && (k !== 'chrono' || x.d === q.d)).map(x => x.t)); return isFinite(b) ? b / q.t * 100 : null; };
    const pct = (v, lim) => v == null ? null : v >= lim, hops = RTS.map(([k]) => lsi(k)).filter(isFinite), sp = spd('chrono'), ag = spd('505');
    G = [['Correr', [[inj ? !injActive(inj) : null, 'Baja estimada cumplida'], [yb ? yb.d < 4 : null, 'Y-Balance: diferencia anterior menor de 4 cm'],
        [sw ? CALC.lsi(sw[side], sw[oth], true) >= 90 : null, 'Equilibrio a una pierna (en vivo): simetría de 90 % o más']]],
      ['Saltar y cambiar de dirección', [[c1 ? CALC.lsi(c1[side], c1[oth]) >= 90 : null, 'CMJ a una pierna (en vivo): simetría de 90 % o más'],
        [ka ? ka.v >= 0.8 : le ? le.n < 5 : null, 'Aterrizaje: KASR de 0,8 o más (o LESS menor de 5)']]],
      ['Entrenar con el equipo', [[hops.length === RTS.length ? hops.every(x => x >= 90) : hops.some(x => x < 90) ? false : null, 'Saltos a una pierna: simetría de 90 % o más en los 4'],
        [pct(sp, 95), `Sprint: 95 % o más de su marca de antes de la lesión${sp ? ` (${fx(sp, 0, '%')})` : ''}`], [pct(ag, 95), `5-0-5: 95 % o más de su marca de antes de la lesión${ag ? ` (${fx(ag, 0, '%')})` : ''}`],
        [ckOk(inj, 'fza'), 'Fuerza del lado lesionado de 90 % o más del otro (medida por el fisio)']]],
      ['Competir', fin]];
  }
  let ph = 0; while (ph < G.length && G[ph][1].every(([ok]) => ok === true)) ph++;
  return { G, ph, nom: RTS_NOM[tipo === 'otra' ? 'otra' : 'pierna'] };
}
const rtsCk = (ok, t) => `<li>${ok == null ? '<svg class="ic t" aria-hidden="true"><use href="#i-circulo"/></svg>' : ok ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>' : '<svg class="ic t ar" aria-hidden="true"><use href="#i-no"/></svg>'} ${t}</li>`;
const rtsFasesHtml = ({ G, ph, nom }) => `<h2 style="margin:0 0 4px">Fase actual: ${nom[ph]}</h2>`
  + G.map(([n, C], i) => `<p style="margin:8px 0 2px"><b>${i < ph ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>' : i === ph ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-flecha"/></svg>' : '<svg class="ic t" aria-hidden="true"><use href="#i-candado"/></svg>'} <span>Para pasar a</span> «<span>${n.toLowerCase()}</span>»</b></p><ul style="margin:0;padding-left:18px;list-style:none">${C.map(([ok, t]) => rtsCk(ok, t)).join('')}</ul>`).join('');
// resumen para el entrenador: en qué va cada atleta que vuelve de una lesión (null si no está volviendo)
function rtsEstado(a) {
  const inj = lastOf(db.injuries, x => x.athlete === a.id);
  if (!inj || inj.alta) return null;
  const plan = inj.cc || Object.keys(inj.ck ?? {}).length;
  if (!injActive(inj) && !(plan && Date.now() - Date.parse(inj.date) < 365 * 864e5)) return null;
  if (rtsTipo(inj) === 'cabeza') return inj.cc ? ['conmoción, paso', inj.cc.s + '/6'] : ['conmoción', ''];
  const f = rtsFases(a, inj); return ['fase:', f.nom[f.ph]];
}
function rtsCcHtml(a, inj) {
  const c = inj.cc, menor = a.age > 0 && a.age < 18;
  let h = '<h2 style="margin:0 0 4px">Conmoción: vuelta al deporte en 6 pasos</h2><p class="mut" style="margin:0 0 8px">Cada paso dura al menos 24 horas. En los pasos 1 a 3 se aceptan síntomas leves (hasta 2 puntos más de 10) que pasan en menos de 1 hora. Desde el paso 4, sin síntomas. Ante cualquier señal de alarma, a urgencias.</p>';
  if (menor) h += '<p class="mut" style="margin:0 0 8px">En menores de edad la vuelta suele ser más lenta: primero el colegio, a ratos, luego media jornada y luego el día completo, y solo entonces volver a competir.</p>';
  if (!c) return h + '<div class="row"><button class="mark" data-cc="ini">Empezar el protocolo</button></div><p class="mut" id="ccMsg"></p>';
  h += `<ol style="margin:0 0 8px;padding-left:22px">${CC.map(([n, d], i) => `<li style="margin:4px 0;${i + 1 < c.s ? 'opacity:.6' : ''}">${i + 1 < c.s ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg> ' : i + 1 === c.s ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-flecha"/></svg> ' : ''}<b>${n}</b>${i + 1 === c.s ? `<br><span class="mut">${d}</span>` : ''}</li>`).join('')}</ol>`;
  const desde = new Date(c.t + 864e5), listo = Date.now() >= c.t + 864e5;
  h += `<p style="margin:0 0 6px"><b><span>Paso actual:</span> ${c.s}/6</b> · ${listo ? '<span>Ya lleva 24 horas en este paso.</span>' : `<span>Puede pasar al siguiente desde:</span> ${desde.toLocaleString(LOC, { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`}</p>`;
  const chk = (k, t) => `<label class="chk" style="margin:6px 0"><input type="checkbox" data-ccm="${k}"${c[k] ? ' checked' : ''}> ${t}</label>`;
  if (c.s === 3) h += chk('m4', 'El médico dio el visto bueno para entrenar con compañeros');
  if (c.s === 5) h += chk('m6', 'El médico dio el visto bueno por escrito para volver a competir') + (menor ? chk('sch', 'Ya va al colegio el día completo sin que empeoren los síntomas') : '');
  h += c.s < 6 ? `<p style="margin:8px 0 4px;font-weight:600">¿Cómo le fue hoy en este paso?</p><div class="row" style="margin-top:0;flex-wrap:wrap"><button class="mark" data-cc="ok">Sin síntomas</button>${c.s <= 3 ? '<button data-cc="leve">Síntomas leves que pasaron en menos de 1 hora</button>' : ''}<button data-cc="mal">${c.s <= 3 ? 'Síntomas más fuertes o que duraron más' : 'Volvieron los síntomas'}</button></div>`
    : '<p style="margin:8px 0 4px"><b>Ya puede volver a competir.</b> <span>Si vuelven los síntomas, para y vuelve al paso 3.</span></p><div class="row" style="margin-top:0"><button data-cc="mal">Volvieron los síntomas</button></div>';
  return h + '<p class="mut" id="ccMsg" style="margin:6px 0 0"></p>';
}
function ccAccion(a, inj, k) {
  const now = Date.now(), menor = a.age > 0 && a.age < 18; let msg = '';
  if (k === 'ini') inj.cc = { s: 1, t: now, log: [] };
  else {
    const c = inj.cc, code = { ok: 0, leve: 1, mal: 2 }[k]; c.log = [...(c.log ?? []), [now, c.s, code]].slice(-40);
    if (code === 2 || code === 1 && c.s > 3) {
      if (c.s >= 4) { c.s = 3; c.t = now; msg = 'Vuelve al paso 3 hasta que los síntomas desaparezcan con el esfuerzo.'; }
      else { c.t = now; msg = 'Para por hoy y repite este paso mañana.'; }
    }
    else if (now - c.t < 864e5) msg = 'Bien. Cada paso dura al menos 24 horas: sigue en este paso hasta la hora indicada.';
    else if (c.s === 3 && !c.m4) msg = 'Para pasar al paso 4, con compañeros, hace falta el visto bueno del médico.';
    else if (c.s === 5 && (!c.m6 || menor && !c.sch)) msg = menor ? 'Para volver a competir hace falta el visto bueno del médico por escrito y que ya vaya al colegio el día completo.' : 'Para volver a competir hace falta el visto bueno del médico por escrito.';
    else { c.s++; c.t = now; msg = 'Paso superado: empieza el siguiente.'; }
  }
  inj.u = now; persist(); renderRTS(); const m = $('#ccMsg'); if (m) m.textContent = msg;
}
let rtsKey = '', rtsAth = '', rtsSel = '', rtsLado = '';
function renderRTS() {
  const a = athlete(), Ls = db.injuries.filter(x => x.athlete === a.id).sort(SORT_DESC), inj = Ls.find(x => x.id === rtsSel) ?? Ls[0], T = db.tests.filter(x => x.athlete === a.id), tipo = rtsTipo(inj);
  $('#rtsWhich').innerHTML = Ls.length ? Ls.map(x => `<option value="${x.id}"${x === inj ? ' selected' : ''}>${new Date(x.date).toLocaleDateString()} · ${esc(x.zone)}${x.side !== '—' ? ' ' + esc(x.side).toLowerCase() : ''}${x.alta ? ' · con alta' : ''}</option>`).join('') : '<option value="">Sin lesiones registradas</option>';
  const lk = a.id + (inj?.id ?? '');
  if (rtsLado !== lk) { rtsLado = lk; rtsKey = ''; if (inj?.side === 'Izquierda' || inj?.side === 'Derecha') $('#rtsSide').value = inj.side === 'Izquierda' ? 'left' : 'right'; }
  rtsAth = a.id;
  ['#rtsLeg', '#rtsCc', '#rtsUp'].forEach((id, i) => $(id).classList.toggle('hide', ['pierna', 'cabeza', 'otra'][i] !== tipo));
  $('#rtsInj').textContent = inj ? `Lesión: ${inj.zone}${inj.side !== '—' ? ' ' + inj.side.toLowerCase() : ''}, ${new Date(inj.date).toLocaleDateString()} · `
    + (inj.alta ? `alta dada el ${new Date(inj.alta).toLocaleDateString()}` : injActive(inj) ? `activa: faltan ~${Math.ceil((Date.parse(inj.date) + inj.days * 864e5 - Date.now()) / 864e5)} días de la baja estimada` : 'baja estimada cumplida')
    : 'Sin lesiones registradas para este atleta: elige la pierna lesionada o la más débil. Registra la lesión en «Registro de lesiones» para seguir su vuelta por fases.';
  if (tipo === 'pierna') {
    const side = $('#rtsSide').value, oth = side === 'left' ? 'right' : 'left';
  const lsi = k => { const r = rtsLast(T, k); return r ? CALC.lsi(r[side], r[oth], k === 'timed') : NaN; };
  const key = a.id + side + T.filter(x => x.test === 'hop' || x.test === 'triple').map(x => x.id).join();
  if (key !== rtsKey) {   // no borrar lo que se está escribiendo
    rtsKey = key;
    $('#rtsBody').innerHTML = RTS.map(([k, n, u]) => { const r = rtsLast(T, k), l = lsi(k);
      return `<tr><td>${n} (${u})</td>${['left', 'right'].map(sd => `<td><input type="number" step="any" min="0" inputmode="decimal" data-rts="${k}" data-f="${sd}" placeholder="${r ? fx(r[sd], u === 's' ? 2 : 0) : ''}"></td>`).join('')}
        <td>${isFinite(l) ? `<b>${fx(l, 0, '%')}</b> ${l >= 90 ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>' : '<svg class="ic t ar" aria-hidden="true"><use href="#i-no"/></svg>'}` : '—'}</td><td class="mut">${r ? new Date(r.date).toLocaleDateString() : ''}</td></tr>`; }).join('');
  }
  const yb = lastOf(T, x => x.test === 'ybal'), ck = (ok, t) => `<li>${ok == null ? '<svg class="ic t" aria-hidden="true"><use href="#i-circulo"/></svg>' : ok ? '<svg class="ic t ag" aria-hidden="true"><use href="#i-ok"/></svg>' : '<svg class="ic t ar" aria-hidden="true"><use href="#i-no"/></svg>'} ${t}</li>`;
  $('#rtsCrit').innerHTML = RTS.map(([k, n]) => { const l = lsi(k); return ck(isFinite(l) ? l >= 90 : null, `${n}: simetría de 90 % o más${isFinite(l) ? ` (${fx(l, 0, '%')})` : ''}`); }).join('')
    + ck(yb ? yb.d < 4 : null, `Y-Balance: diferencia anterior menor de 4 cm${yb ? ` (${fx(yb.d, 1, 'cm')})` : ''}`)
    + ck(inj ? !injActive(inj) : null, 'Baja estimada cumplida (registro de lesiones)')
    + ck(ckOk(inj, 'fza'), 'Fuerza de cuádriceps e isquios con simetría de 90 % o más (tarjeta de asimetría)')
    + ck(ckOk(inj, 'dol') && ckOk(inj, 'mov') && ckOk(inj, 'conf'), 'Sin dolor ni derrame, movilidad completa y confianza para volver')
    + ck(null, 'Tras una reconstrucción del LCA: al menos 9 meses desde la cirugía (Grindem 2016)');
    $('#rtsPhase').innerHTML = rtsFasesHtml(rtsFases(a, inj, side));
  }
  if (tipo === 'otra') $('#rtsUp').innerHTML = rtsFasesHtml(rtsFases(a, inj)) + '<p class="mut" style="margin:8px 0 0">Para hombro, codo, muñeca, espalda y otras zonas, las fases avanzan con lo que comprueba el fisioterapeuta, abajo. La lista orienta: el alta la decide el equipo médico.</p>';
  if (tipo === 'cabeza') $('#rtsCc').innerHTML = rtsCcHtml(a, inj);
  $('#rtsCk').innerHTML = inj && tipo !== 'cabeza' ? '<h2 style="margin-top:16px">Lo que comprueba el fisio o el médico</h2>' + RTS_CK.filter(([k]) => tipo === 'otra' || k !== 'ges')
    .map(([k, t]) => `<label class="chk" style="margin:6px 0"><input type="checkbox" data-rck="${k}"${inj.ck?.[k] ? ' checked' : ''}> ${t}</label>`).join('') : '';
  $('#rtsLoad').innerHTML = inj ? rtsCargaHtml(a, inj) : '';
  $('#rtsAltaBox').innerHTML = !inj ? '' : inj.alta ? '<button id="rtsAlta" data-alta="0">Quitar el alta</button>' : '<button id="rtsAlta" class="mark" data-alta="1">Dar el alta</button>';
}
$('#rtsWhich').onchange = () => { rtsSel = $('#rtsWhich').value; renderRTS(); };
$('#rtsCk').onchange = e => { const k = e.target.dataset?.rck, a = athlete(), inj = db.injuries.find(x => x.id === $('#rtsWhich').value); if (!k || !inj) return;
  inj.ck = { ...inj.ck }; if (e.target.checked) inj.ck[k] = 1; else delete inj.ck[k]; inj.u = Date.now(); persist(); renderRTS(); };
$('#rtsCc').onclick = e => { const b = e.target.closest('[data-cc]'), inj = db.injuries.find(x => x.id === $('#rtsWhich').value); if (b && inj) ccAccion(athlete(), inj, b.dataset.cc); };
$('#rtsCc').onchange = e => { const k = e.target.dataset?.ccm, inj = db.injuries.find(x => x.id === $('#rtsWhich').value); if (!k || !inj?.cc) return;
  if (e.target.checked) inj.cc[k] = 1; else delete inj.cc[k]; inj.u = Date.now(); persist(); };
$('#rtsAltaBox').onclick = async e => { const b = e.target.closest('[data-alta]'), inj = db.injuries.find(x => x.id === $('#rtsWhich').value); if (!b || !inj) return;
  if (b.dataset.alta === '1') { if (!await pregunta('¿Dar el alta de esta lesión? Dejará de contar como lesión activa.', { si: 'Dar el alta' })) return; inj.alta = Date.now(); } else delete inj.alta;
  inj.u = Date.now(); persist(); refresh(); };
$('#rtsSide').onchange = renderRTS;
$('#rtsSave').onclick = () => {
  const a = athlete().id, u = Date.now(), date = new Date().toISOString(); let n = 0;
  RTS.forEach(([k]) => { const val = sd => parseFloat($(`[data-rts="${k}"][data-f="${sd}"]`).value), l = val('left'), r = val('right');
    if (l > 0 && r > 0) { db.tests.push({ id: uid(), u, athlete: a, date, ...(k === 'triple' ? { test: 'triple' } : { test: 'hop', ex: k }), left: l, right: r }); n++; } });
  if (!n) return $('#rtsMsg').textContent = 'Escribe las dos piernas en al menos un test.';
  rtsKey = ''; persist(); refresh(); $('#rtsMsg').textContent = `Guardados ${n} tests ✓`;
};

// --- cronometraje automático: el atleta cruza una línea vertical (sprint lanzado: 2 líneas; 5-0-5: 1 línea, ida y vuelta) ---
// ponytail: diferencia de una franja frente al primer frame; toma el centro del paso del cuerpo, los brazos pueden adelantarlo 1–2 frames.
async function detectLines(xs) {
  const W = 240, H = Math.max(2, Math.round(W * v.videoHeight / v.videoWidth)), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }), fp = fps(), f0 = frame(), cs = Math.max(1, Math.round(fp / 60));
  const fEnd = Math.min(f0 + 15 * fp, Math.floor(duration() * fp) - 1), hw = Math.max(1, Math.round(W * 0.012));
  const strips = xs.map(px => { const x = Math.round(px * (W - 1)); return [Math.max(0, x - hw), Math.min(W, x + hw + 1)]; });
  const grab = async f => { await seekTo(f); g.drawImage(v, 0, 0, W, H);
    return strips.map(([a, b]) => { const d = g.getImageData(a, 0, b - a, H).data, o = new Float32Array(d.length / 4);
      for (let i = 0; i < o.length; i++) o[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; return o; }); };
  const ref = await grab(f0), fs = [], D = strips.map(() => []);
  for (let f = f0 + cs, n = 0; f <= fEnd; f += cs, n++) {
    (await grab(f)).forEach((a, k) => { let sum = 0; for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - ref[k][i]); D[k].push(sum / a.length); });
    fs.push(f); anaPct((f - f0) / (fEnd - f0) * 100); if (n % 10 === 0) $('#angOut').textContent = `Buscando los cruces… ${Math.round((f - f0) / (fEnd - f0) * 100)} %`;
  }
  const passes = vals => {   // rachas por encima del umbral, de la más larga a la más corta, con su frame central
    const so = [...vals].sort((a, b) => a - b), base = so[Math.floor(so.length * 0.2)] ?? 0, max = so.at(-1) ?? 0;
    if (vals.length < 10 || max - base < 5) return [];
    const thr = base + 0.5 * (max - base), out = []; let st = -1;
    vals.concat(0).forEach((x, i) => {
      if (x > thr && st < 0) st = i;
      if (x <= thr && st >= 0) { let w = 0, m = 0; for (let j = st; j < i; j++) { w += vals[j] - thr; m += fs[j] * (vals[j] - thr); } out.push({ len: i - st, f: Math.round(m / w * 100) / 100 }); st = -1; }
    });
    return out.sort((a, b) => b.len - a.len);
  };
  if (strips.length >= 2) { const r = D.map(d => passes(d)[0]?.f); return r.every((f, i) => f != null && (i === 0 || f > r[i - 1])) ? r : null; }
  const pp = passes(D[0]).slice(0, 2).map(x => x.f).sort((a, b) => a - b);
  return pp.length === 2 ? pp : null;
}
const markLabels = () => $$('#sprintMarks [data-mark]').forEach(b => { if (sMarks[b.dataset.mark] == null) return;
  b.classList.add('set'); b.textContent = b.textContent.replace(/ · f[\d.]+$/, '') + ' · f' + Math.round(sMarks[b.dataset.mark]); });
function sprintLineShow(r) {
  if (!r) return $('#angOut').textContent = 'No se detectaron todos los cruces (deben ir en orden). Usa la cámara fija, empieza en el frame de la salida y toca justo sobre cada línea, o marca a mano.';
  sprintDists().forEach((d, i) => sMarks[d] = r[i]); markLabels();
  v.currentTime = frameT(r[0]); refresh();
  $('#angOut').textContent = `Detectados ${r.length} cruces (el cuerpo centrado en cada línea, con fracción de frame). Revísalos frame a frame antes de guardar.`;
}
function lineShow(r) {
  if (!r) return $('#angOut').textContent = 'No se detectaron los cruces. Usa la cámara fija, empieza en un frame sin el atleta en la línea y toca justo sobre la línea, o marca a mano.';
  sMarks['0'] = r[0]; sMarks.end = r[1];
  markLabels();
  v.currentTime = frameT(r[0]); refresh();
  $('#angOut').textContent = `Detectado: f${r[0]} y f${r[1]} (${fx((r[1] - r[0]) / fps(), 2, 's')}). Es el momento en que el cuerpo está centrado en la línea: revísalo frame a frame.`;
}

// --- ángulos automáticos con detección de postura (MediaPipe BlazePose, se descarga la primera vez) ---
const pose = { on: false, lm: null, busy: false };
const POSE_V = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3';
const POSE_LINES = [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [27, 31], [24, 26], [26, 28], [28, 32]];
async function poseLoad() {
  if (pose.lm) return pose.lm;
  $('#angOut').textContent = 'Descargando el detector de postura (unos 20 MB, solo la primera vez)…';
  const { FilesetResolver, PoseLandmarker } = await import(POSE_V + '/vision_bundle.mjs');
  const files = await FilesetResolver.forVisionTasks(POSE_V + '/wasm');
  return pose.lm = await PoseLandmarker.createFromOptions(files, { runningMode: 'IMAGE', numPoses: 1,
    baseOptions: { modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${LOWEND ? 'lite' : 'full'}/float16/latest/pose_landmarker_${LOWEND ? 'lite' : 'full'}.task` } });
}
async function poseRun() {
  if (pose.busy) return; pose.busy = true;
  try {
    const lm = await poseLoad(); if (!pose.on) return;
    angC.classList.remove('hide');   // primero mostrarlo: oculto mide 0
    const L = lm.detect(v).landmarks?.[0], r = angC.getBoundingClientRect(), vr = v.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    angC.width = r.width * dpr; angC.height = r.height * dpr;
    const g = angC.getContext('2d'); g.scale(dpr, dpr);
    if (!L) return $('#angOut').textContent = 'No se encontró a ninguna persona en este frame.';
    const vw = v.videoWidth, vh = v.videoHeight, k = Math.min(vr.width / vw, vr.height / vh), ox = vr.left - r.left + (vr.width - vw * k) / 2, oy = vr.top - r.top + (vr.height - vh * k) / 2;
    const S = L.map(q => [ox + q.x * vw * k, oy + q.y * vh * k]), P = L.map(q => [q.x * vw, q.y * vh]);
    g.lineWidth = 3; g.strokeStyle = '#73e2a7'; g.fillStyle = '#ffb547';
    POSE_LINES.forEach(([a, b]) => { g.beginPath(); g.moveTo(...S[a]); g.lineTo(...S[b]); g.stroke(); });
    [11, 12, 23, 24, 25, 26, 27, 28].forEach(i => { g.beginPath(); g.arc(...S[i], 5, 0, 7); g.fill(); });
    const mid = (a, b) => [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2], sh = mid(11, 12), hp = mid(23, 24);
    const kl = angle3(P[23], P[25], P[27]), kr = angle3(P[24], P[26], P[28]), frontal = Math.abs(P[11][0] - P[12][0]) > 0.35 * Math.abs(sh[1] - hp[1]);
    let txt;
    if (frontal) {   // de frente: cuánto se sale la rodilla de la línea cadera-tobillo, y hacia dónde
      const dev = (h, kn, an, ka) => { const xl = P[h][0] + (P[an][0] - P[h][0]) * (P[kn][1] - P[h][1]) / ((P[an][1] - P[h][1]) || 1);
        return `${fx(180 - ka, 0)}° hacia ${Math.sign(P[kn][0] - xl) === Math.sign(hp[0] - xl) ? 'dentro' : 'fuera'}`; };
      txt = `De frente · rodilla izq. ${dev(23, 25, 27, kl)} · rodilla der. ${dev(24, 26, 28, kr)}`;
    } else txt = `De lado · flexión de rodilla izq. ${fx(180 - kl, 0)}°, der. ${fx(180 - kr, 0)}° · ángulo de cadera izq. ${fx(angle3(P[11], P[23], P[25]), 0)}°, der. ${fx(angle3(P[12], P[24], P[26]), 0)}° · tronco ${fx(incline(hp, sh).vsV, 0)}° respecto a la vertical (la pierna más alejada de la cámara es menos fiable)`;
    $('#angOut').textContent = txt + '. Estimación 2D: comprueba que los puntos caen sobre las articulaciones.';
  } catch (e) {
    pose.on = false; $('#poseBtn').classList.remove('set', 'mark'); angC.classList.add('hide');
    $('#angOut').textContent = 'No se pudo usar el detector de postura (la primera vez necesita internet): ' + e.message;
  } finally { pose.busy = false; }
}
$('#poseBtn').onclick = () => {
  if (!v.src) return alert('Primero carga un video');
  pose.on = !pose.on; $('#poseBtn').classList.toggle('set', pose.on); $('#poseBtn').classList.toggle('mark', pose.on);
  if (!pose.on) { angC.classList.add('hide'); $('#angOut').textContent = ''; return; }
  if (ang.on) $('#angBtn').click();
  v.pause(); poseRun();
};
v.addEventListener('seeked', () => { if (pose.on && !det.busy) poseRun(); });   // al avanzar frame a frame se recalcula

// --- cronómetro de grupo ---
const GC = { t0: 0, laps: {}, hist: [], timer: 0 };
const gcT = () => (performance.now() - GC.t0) / 1000;
function renderGC() {
  $('#gcBtns').innerHTML = crew().map(a => { const L = GC.laps[a.id] ?? [];
    return `<button class="gcb" data-gc="${esc(a.id)}">${who(a)}<small>${L.length ? `${fx(L.at(-1), 2, 's')} · ${L.length} ${L.length > 1 ? 'vueltas' : 'vuelta'}` : '—'}</small></button>`; }).join('');
  $$('[data-gc]').forEach(b => b.onclick = () => {
    if (!GC.t0) return $('#gcMsg').textContent = 'Primero pulsa ▶ Salida.';
    (GC.laps[b.dataset.gc] ??= []).push(gcT()); GC.hist.push(b.dataset.gc); renderGC();
  });
}
$('#gcGo').onclick = async () => {
  if (GC.hist.length && !await pregunta('¿Empezar de nuevo? Se pierden los tiempos sin guardar.')) return;
  Object.assign(GC, { t0: performance.now(), laps: {}, hist: [] }); clearInterval(GC.timer);
  GC.timer = setInterval(() => $('#gcClock').textContent = fx(gcT(), 1), 100); $('#gcMsg').textContent = ''; renderGC();
};
$('#gcUndo').onclick = () => { const id = GC.hist.pop(); if (id) { GC.laps[id].pop(); renderGC(); } };
$('#gcSave').onclick = () => {
  const as = $('#gcAs').value, d = nv('#gcD'), u = Date.now(), date = new Date().toISOString(); let n = 0;
  db.athletes.forEach(a => { const L = GC.laps[a.id]; if (!L?.length) return;
    db.tests.push({ id: uid(), u, athlete: a.id, date, ...(as === 'chrono' ? { test: 'chrono', t: L.at(-1), n: L.length, ...(d ? { d: d * L.length } : {}) } : { test: as, t: L.at(-1) }) }); n++; });
  if (!n) return $('#gcMsg').textContent = 'No hay tiempos para guardar.';
  clearInterval(GC.timer); Object.assign(GC, { t0: 0, laps: {}, hist: [] }); persist(); refresh(); $('#gcMsg').textContent = `Guardados ${n} tiempos ✓`;
};

// --- asistencia: un registro por día con los presentes y la plantilla de ese día ---
$('#atDate').value = dayKey(Date.now()); $('#atMonth').value = dayKey(Date.now()).slice(0, 7);
let atKey = '';
const atRec = day => db.atts.find(x => dayKey(x.date) === day);
function renderAtt() {
  const day = $('#atDate').value, rec = atRec(day), key = day + crew().map(a => a.id).join() + (rec?.u ?? '');
  if (key !== atKey) {
    atKey = key;
    $('#atList').innerHTML = crew().map(a => `<label class="chk"><input type="checkbox" data-at="${esc(a.id)}"${!rec || rec.ids.includes(a.id) ? ' checked' : ''}> ${who(a)}</label>`).join('');
    $('#atMsg').textContent = rec ? 'Este día ya está guardado: puedes corregirlo.' : '';
  }
  const R = db.atts.filter(x => dayKey(x.date).startsWith($('#atMonth').value)).sort((p, q) => p.date < q.date ? -1 : 1);
  $('#atTb').innerHTML = R.length ? crew().map(a => { const tot = R.filter(x => x.all.includes(a.id)).length, n = R.filter(x => x.ids.includes(a.id)).length;
    return `<tr><td>${who(a)}</td><td>${n} de ${tot}</td><td><b>${tot ? fx(n / tot * 100, 0, '%') : '—'}</b></td></tr>`; }).join('')
    : '<tr><td colspan="3" class="mut">Sin asistencia registrada este mes</td></tr>';
  $('#atDays').textContent = R.length ? `Días registrados (${R.length}): ` + R.map(x => new Date(x.date).toLocaleDateString()).join(', ') : '';
}
$('#atDate').onchange = $('#atMonth').onchange = renderAtt;
// QR versión 1-L (21×21, hasta 17 bytes, máscara 0), según ISO/IEC 18004; el contenido es «IMP:» + el inicio del id del atleta
function qrSvg(text, px = 200) {
  const N = 21, M = [...Array(N)].map(() => Array(N).fill(0)), F = [...Array(N)].map(() => Array(N).fill(false)), set = (x, y, v) => { M[y][x] = v ? 1 : 0; F[y][x] = true; };
  [[3, 3], [N - 4, 3], [3, N - 4]].forEach(([cx, cy]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, dd = Math.max(Math.abs(dx), Math.abs(dy));
    if (x >= 0 && x < N && y >= 0 && y < N) set(x, y, dd !== 2 && dd !== 4); } });
  for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  let rem = 8; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);   // formato: nivel L, máscara 0
  const fb = ((8 << 10) | rem) ^ 0x5412, b = i => (fb >>> i) & 1;
  for (let i = 0; i <= 5; i++) set(8, i, b(i)); set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, b(i));
  for (let i = 0; i < 8; i++) set(N - 1 - i, 8, b(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, b(i)); set(8, N - 8, 1);
  const by = [...new TextEncoder().encode(text)].slice(0, 17), bits = [0, 1, 0, 0], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
  put(by.length, 8); by.forEach(v => put(v, 8)); bits.push(...Array(Math.min(4, 152 - bits.length)).fill(0)); while (bits.length % 8) bits.push(0);
  const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let k = 0; D.length < 19; k++) D.push(k % 2 ? 17 : 236);
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
  const G = [0, 0, 0, 0, 0, 0, 1]; let root = 1;
  for (let i = 0; i < 7; i++) { for (let j = 0; j < 7; j++) { G[j] = mul(G[j], root); if (j + 1 < 7) G[j] ^= G[j + 1]; } root = mul(root, 2); }
  const E = Array(7).fill(0); D.forEach(v => { const f = v ^ E.shift(); E.push(0); G.forEach((c, i) => { E[i] ^= mul(c, f); }); });
  const C = [...D, ...E]; let k = 0;
  for (let r = N - 1; r >= 1; r -= 2) { if (r === 6) r = 5;
    for (let v = 0; v < N; v++) for (let j = 0; j < 2; j++) { const x = r - j, y = ((r + 1) & 2) === 0 ? N - 1 - v : v;
      if (!F[y][x] && k < C.length * 8) { M[y][x] = ((C[k >> 3] >>> (7 - (k & 7))) & 1) ^ ((x + y) % 2 === 0 ? 1 : 0); k++; } } }
  let d = ''; M.forEach((row, y) => row.forEach((v, x) => { if (v) d += `M${x} ${y}h1v1h-1z`; }));
  return `<svg viewBox="-4 -4 29 29" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect x="-4" y="-4" width="29" height="29" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const qrOf = id => 'IMP:' + String(id).slice(0, 12);
function myQR() {
  const id = coach()?.aid ?? athlete().id;
  $('#lvBody').innerHTML = `<h2>Mi código de asistencia</h2><div style="text-align:center">${qrSvg(qrOf(id), 260)}</div><p class="mut">Muéstraselo a tu entrenador al llegar al entrenamiento.</p>`;
  $('#lvDlg').showModal();
}
$('#atCodes').onclick = () => {
  $('#report').innerHTML = `<h1>Códigos de asistencia</h1><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">${crew().map(a => `<section style="text-align:center;border:1px solid #ddd;padding:8px">${qrSvg(qrOf(a.id), 150)}<p style="margin:4px 0 0"><b>${esc(a.name)}</b></p></section>`).join('')}</div>`;
  window.print();
};
$('#atQR').onclick = async () => {
  if (!('BarcodeDetector' in window)) return alert('Este navegador no lee códigos QR (sí Chrome en Android). Marca la asistencia a mano.');
  const bd = new BarcodeDetector({ formats: ['qr_code'] }), seen = new Set(), nm = id => crew().find(x => x.id === id)?.name ?? '';
  $$('[data-at]').forEach(x => x.checked = false);
  $('#lvBody').innerHTML = '<h2>Pasar lista</h2><video id="qrV" playsinline muted autoplay style="width:100%;border-radius:10px;background:#000"></video><p id="qrMsg" class="mut">Apunta al código de cada atleta.</p>';
  $('#lvDlg').showModal();
  let st; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } }); } catch (e) { $('#qrMsg').textContent = 'No se pudo abrir la cámara: ' + e.message; return; }
  $('#qrV').srcObject = st; $('#lvDlg').addEventListener('close', () => st.getTracks().forEach(t => t.stop()), { once: true });
  const tick = async () => {
    if (!$('#lvDlg').open) return;
    try { for (const c of await bd.detect($('#qrV'))) { const m = /^IMP:([\w-]{4,12})$/.exec(c.rawValue), a = m && crew().find(x => String(x.id).startsWith(m[1]));
      if (a && !seen.has(a.id)) { seen.add(a.id); const cb = [...$$('[data-at]')].find(x => x.dataset.at === String(a.id)); if (cb) cb.checked = true; navigator.vibrate?.(80); } } } catch {}
    $('#qrMsg').innerHTML = seen.size ? `Presentes (${seen.size}): <b>${[...seen].map(id => esc(nm(id))).join(', ')}</b>. Al terminar, cierra y toca «Guardar asistencia».` : 'Apunta al código de cada atleta.';
    setTimeout(tick, 300);
  };
  tick();
};
$('#errBtn').onclick = async () => {
  if (!ERR.length) return alert('No hay errores registrados en este teléfono.');
  const txt = `Ímpetu ${APPV} · ${navigator.userAgent}\n` + ERR.map(e => `${e.t} [${e.v}] ${e.m} — ${e.s}`).join('\n');
  try { if (navigator.share) await navigator.share({ title: 'Errores de Ímpetu', text: txt }); else { await navigator.clipboard.writeText(txt); alert(`Copiado: ${ERR.length} errores. Pégalo en un correo o mensaje al desarrollador.`); } } catch (e) { if (e.name === 'AbortError') return; }
  if (await pregunta('¿Borrar del teléfono los errores ya compartidos?')) { ERR.length = 0; localStorage.removeItem('saltolab_err'); }
};
$('#atAll').onclick = () => $$('[data-at]').forEach(x => x.checked = true);
$('#atNone').onclick = () => $$('[data-at]').forEach(x => x.checked = false);
$('#atSave').onclick = () => {
  const day = $('#atDate').value; if (!day) return $('#atMsg').textContent = 'Elige la fecha.';
  const id = 'att' + day.replaceAll('-', ''), old = db.atts.findIndex(x => x.id === id);
  const rec = { id, u: Date.now(), athlete: 'equipo', date: new Date(day + 'T12:00').toISOString(), ids: [...$$('[data-at]')].filter(x => x.checked).map(x => x.dataset.at), all: crew().map(a => a.id) };
  if (old >= 0) db.atts[old] = rec; else db.atts.push(rec);
  db.deleted = db.deleted.filter(x => x.id !== id);
  atKey = ''; persist(); refresh(); $('#atMsg').textContent = `Asistencia guardada ✓ · ${rec.ids.length} de ${rec.all.length}`;
};
$('#atDel').onclick = async () => {
  const rec = atRec($('#atDate').value); if (!rec || !await pregunta('¿Borrar la asistencia de este día?')) return;
  db.atts.splice(db.atts.indexOf(rec), 1); db.deleted.push({ id: rec.id, kind: 'att', u: Date.now() }); atKey = ''; persist(); refresh();
};

// --- importar desde planilla (CSV de Excel o Google Sheets) ---
const CSV_K = { cmj: 'CMJ', sj: 'SJ', peso: 'peso', 'salto horizontal': 'broad', horizontal: 'broad', '505': '505', '5-0-5': '505', t: 'T', 'test t': 'T', illinois: 'illinois', '5-10-5': 'pro', 'pro agility': 'pro', 'pro-agility': 'pro', bronco: 'bronco', 'test bronco': 'bronco',
  'sprint lanzado': 'flying', lanzado: 'flying', navette: 'nav', 'course navette': 'nav', ift: 'ift', '30-15 ift': 'ift', vfc: 'hrv', rmssd: 'hrv' };
const normTxt = x => String(x ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const numTxt = x => parseFloat(String(x ?? '').trim().replace(',', '.'));
function parseDay(x) {
  const t = String(x ?? '').trim(), m = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/), iso = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const q = m ? [m[3], m[2], m[1]] : iso ? [iso[1], iso[2], iso[3]] : null; if (!q) return null;
  const d = new Date(`${q[0]}-${q[1].padStart(2, '0')}-${q[2].padStart(2, '0')}T12:00`);
  return isNaN(d) || d.getDate() !== +q[2] ? null : d.toISOString();
}
$('#csvTpl').onclick = () => {
  const url = URL.createObjectURL(new Blob(['\uFEFFatleta;fecha;prueba;valor;peso;estatura\nAna Pérez;15/03/2026;CMJ;34,5;58;165\nAna Pérez;15/03/2026;peso;58,2;;\nLuis Gómez;15/03/2026;sprint lanzado;1,35;72;178\n'], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: 'saltolab-plantilla.csv' }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
};
$('#csvLoad').onclick = () => $('#csvFile').click();
$('#csvFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const lines = (await f.text()).replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  const sep = [';', '\t', ','].find(x => lines[0]?.includes(x)) ?? ';';
  const cells = l => l.split(sep).map(c => c.trim().replace(/^"(.*)"$/, '$1'));   // ponytail: no admite el separador dentro de comillas
  const H = cells(lines[0] ?? '').map(normTxt), [ia, idt, ip, iv, ikg, icm] = ['atleta', 'fecha', 'prueba', 'valor', 'peso', 'estatura'].map(n => H.indexOf(n));
  if (ia < 0) return $('#csvMsg').textContent = 'Falta la columna «atleta» en la primera fila. Descarga la plantilla para ver el formato.';
  const u = Date.now(), bad = []; let n = 0, na = 0;
  lines.slice(1).forEach((l, i) => {
    const c = cells(l), name = (c[ia] ?? '').slice(0, 60); if (!name) return bad.push(i + 2);
    let a = db.athletes.find(x => normTxt(x.name) === normTxt(name));
    if (!a) { a = { id: uid(), u, name, kg: numTxt(c[ikg]) > 0 ? numTxt(c[ikg]) : 75, cm: numTxt(c[icm]) > 0 ? numTxt(c[icm]) : 175 }; db.athletes.push(a); na++; }
    if (ip < 0 || !c[ip]) return;
    const k = CSV_K[normTxt(c[ip])], val = numTxt(c[iv]), date = parseDay(c[idt]);
    if (!k || !(val > 0) || !date) return bad.push(i + 2);
    addValue(k, a, val, { id: uid(), u, athlete: a.id, date }); n++;
  });
  if (n || na) { persist(); renderAthletes(); refresh(); }
  $('#csvMsg').textContent = `Importados ${n} resultados${na ? ` y ${na} ${na > 1 ? 'atletas nuevos' : 'atleta nuevo'}` : ''} ✓`
    + (bad.length ? ` · ${bad.length} filas no se entendieron (filas ${bad.slice(0, 8).join(', ')}${bad.length > 8 ? '…' : ''}): revisa la prueba, el valor y la fecha.` : '');
};

// --- carga frente a rendimiento: 12 semanas alineadas ---
function renderLoadPerf() {
  const a = athlete(), ms = metrics(a.id).filter(m => !m.last && m.up !== null), sel = $('#lpMetric'), prev = sel.value;
  sel.innerHTML = ms.map(m => `<option>${esc(m.label)}</option>`).join(''); if (ms.some(m => m.label === prev)) sel.value = prev;
  const m = ms.find(x => x.label === sel.value), S = db.sessions.filter(x => x.athlete === a.id);
  if (!S.length && !m) return $('#lpChart').innerHTML = '<p class="mut">Registra sesiones (carga) y tests para ver esta gráfica.</p>';
  const mon = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return +d; };
  const wk = Array.from({ length: 12 }, (_, i) => mon(Date.now() - (11 - i) * WEEK)), idx = t => { for (let i = 11; i >= 0; i--) if (t >= wk[i]) return i; return -1; };
  const L = Array(12).fill(0), P = Array(12).fill(NaN);
  S.forEach(x => { const i = idx(Date.parse(x.date)); if (i >= 0) L[i] += x.load; });
  m?.items.forEach(it => { const i = idx(Date.parse(it.date)), val = m.get(it); if (i >= 0 && Number.isFinite(val) && !(m.up ? val <= P[i] : val >= P[i])) P[i] = val; });
  const X0 = 56, bw = 576 / 12, lmax = Math.max(...L) || 1, pv = P.filter(Number.isFinite), pmin = Math.min(...pv), pmax = Math.max(...pv);
  const pad = (pmax - pmin) * 0.15 || Math.abs(pmax) * 0.05 || 1, yL = x => 130 - x / lmax * 110, yP = x => 290 - (x - pmin + pad) / (pmax - pmin + 2 * pad) * 110;
  const wl = i => new Date(wk[i]).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' });
  const T = (x, y, t, an = 'start') => `<text x="${x}" y="${y}" text-anchor="${an}" fill="var(--mut)" font-size="11">${t}</text>`;
  const pts = P.map((x, i) => Number.isFinite(x) ? [X0 + (i + 0.5) * bw, yP(x), x, i] : null).filter(Boolean);
  $('#lpChart').innerHTML = `<svg viewBox="0 0 640 318" role="img" aria-label="Carga semanal y ${esc(m?.label ?? 'rendimiento')} de las últimas 12 semanas" style="width:100%;height:auto;display:block">
    ${T(X0, 10, 'Carga semanal (UA)')}${T(X0 - 6, yL(lmax) + 4, fx(lmax, 0), 'end')}${T(X0 - 6, 134, '0', 'end')}
    <line x1="${X0}" y1="130" x2="632" y2="130" stroke="var(--line)"/>
    ${L.map((x, i) => x ? `<rect x="${(X0 + i * bw + 5).toFixed(1)}" y="${yL(x).toFixed(1)}" width="${(bw - 10).toFixed(1)}" height="${(130 - yL(x)).toFixed(1)}" rx="3" fill="var(--acc)" opacity=".8"><title>Semana del ${wl(i)}: ${Math.round(x)} UA</title></rect>` : '').join('')}
    ${T(X0, 166, m ? esc(m.label) + (m.unit ? ` (${m.unit})` : '') + (m.up ? '' : ' · menos es mejor') + (pv.length ? '' : ' · sin datos en estas semanas') : 'Sin tests')}
    ${pv.length ? T(X0 - 6, yP(pmax) + 4, fx(pmax, m.dec), 'end') + (pmax !== pmin ? T(X0 - 6, yP(pmin) + 4, fx(pmin, m.dec), 'end') : '') : ''}
    <line x1="${X0}" y1="290" x2="632" y2="290" stroke="var(--line)"/>
    ${pts.length > 1 ? `<path d="${pts.map((q, j) => (j ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="none" stroke="#ffb547" stroke-width="2"/>` : ''}
    ${pts.map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5" fill="#ffb547" stroke="var(--card)" stroke-width="2"><title>Semana del ${wl(q[3])}: ${fx(q[2], m.dec, m.unit)}</title></circle>`).join('')}
    ${wk.map((_, i) => i % 2 ? '' : T(X0 + (i + 0.5) * bw, 310, wl(i), 'middle')).join('')}</svg>`;
}
$('#lpMetric').onchange = renderLoadPerf;
$('#sugRpe').oninput = calcLoad;

// --- código de solo lectura (ayudantes, padres) ---
$('#roMk').onclick = async () => {
  const code = newCode(); $('#teamErr').textContent = '';
  try { await rpc('sl_ro_set', { code: db.team, token: code }); } catch (e) { return $('#teamErr').textContent = 'Error: ' + e.message; }
  $('#roShow').textContent = code; $('#roShow').classList.remove('hide');
  const note = 'Anótalo: no se vuelve a mostrar. El código anterior de solo lectura deja de funcionar.';
  try { await navigator.clipboard.writeText(code); $('#teamErr').textContent = 'Código copiado ✓ ' + note; } catch { $('#teamErr').textContent = note; }
};
$('#roOff').onclick = async () => {
  try { await rpc('sl_ro_set', { code: db.team, token: null }); $('#roShow').classList.add('hide'); $('#teamErr').textContent = 'Código de solo lectura revocado ✓'; }
  catch (e) { $('#teamErr').textContent = 'Error: ' + e.message; }
};

renderAthletes();
buildSprintMarks();
// ---------- guías: cómo hacer cada test y cómo meter los datos ----------
const CAM = 'Cámara de lado, quieta (trípode o apoyada) a la altura de los pies, a 2–4 m, con el cuerpo entero en el cuadro. Graba a 120–240 fps si el teléfono lo permite.';
const GUIDE = {
  CMJ: { mat: 'Teléfono, suelo firme y plano. ' + CAM,
    pasos: ['Calienta 5–10 min: trote suave, movilidad y 3–5 saltos progresivos.', 'De pie, quieto, con las manos en la cintura durante todo el salto.', 'Baja rápido hasta la profundidad que te salga natural y, sin pausa, salta lo más alto posible.', 'En el aire mantén las piernas estiradas y los pies en punta; no encojas las rodillas.', 'Cae en el mismo sitio con las piernas estiradas y luego amortigua.', 'Haz 3 saltos válidos con 30–60 s de descanso. Un vídeo por salto.'],
    app: 'Elige «CMJ», pon los fps con los que grabaste y sube el vídeo (o usa «Grabar con guía»). Toca los pies del atleta cuando te lo pida y la app detecta el despegue y el aterrizaje. Si falla, márcalos a mano: despegue = último frame con los pies en el suelo; aterrizaje = primer frame que toca. Pulsa guardar.',
    ojo: 'Soltar las manos, encoger las rodillas en el aire o caer con las rodillas dobladas: alargan el vuelo y dan más altura de la real.' },
  SJ: { mat: 'Teléfono. ' + CAM,
    pasos: ['Calienta igual que para el CMJ.', 'Manos en la cintura. Baja a media sentadilla (rodillas a unos 90°) y quédate quieto 2–3 s.', 'Salta lo más alto posible sin bajar antes: nada de rebote ni contramovimiento.', 'Piernas estiradas en el aire y caída con las piernas estiradas.', '3 saltos válidos, 30–60 s de descanso.'],
    app: 'Elige «SJ» y sigue los mismos pasos que en el CMJ. Usa siempre la misma profundidad para poder comparar.',
    ojo: 'Si baja un poco justo antes de subir ya es un CMJ: repite el salto.' },
  DJ: { mat: 'Cajón estable de 30 cm (20–40 cm según el nivel). ' + CAM + ' Que se vea el cajón y el suelo.',
    pasos: ['Sube al cajón con las manos en la cintura.', 'Da un paso al frente y déjate caer: no saltes hacia arriba desde el cajón.', 'Cae con los dos pies a la vez y rebota lo más alto y lo más rápido posible.', 'Piensa en «suelo caliente»: tocar el suelo el menor tiempo posible.', '3 saltos válidos con 1 min de descanso.'],
    app: 'Elige «Drop Jump». Marca tres frames: contacto (primer frame que toca el suelo al caer del cajón), despegue y aterrizaje. La app calcula el tiempo de contacto y el RSI.',
    ojo: 'Si el contacto pasa de 250 ms ya no es un rebote rápido: baja la altura del cajón.' },
  BOSCO: { mat: 'Cronómetro. ' + CAM,
    pasos: ['Manos en la cintura.', 'Salta seguido durante el tiempo elegido (15, 30 o 60 s), lo más alto posible en cada salto.', 'Baja hasta unos 90° de rodilla en cada apoyo y estira las piernas en el aire.', 'Haz un solo intento: es muy fatigante.'],
    app: 'Elige «Bosco». Ve frame a frame y pulsa el botón que va cambiando de nombre: Despegue 1, Aterrizaje 1, Despegue 2… en cada salto. Con «Deshacer» quitas la última marca.',
    ojo: 'Con 60 s el vídeo es largo: graba a 120 fps para que el teléfono no se quede sin memoria.' },
  HOP: { mat: CAM,
    pasos: ['Manos en la cintura.', 'Haz 10–20 saltitos seguidos solo con los tobillos, con las rodillas casi rectas.', 'Contactos cortos y a ritmo constante, como saltar a la comba.'],
    app: 'Elige «Saltitos de tobillo». Marca despegue y aterrizaje de cada saltito con el botón que va cambiando de nombre. La app calcula la rigidez de piernas.',
    ojo: 'Si dobla mucho las rodillas mide otra cosa: repite con las piernas más rígidas.' },
  sprint: { mat: 'Conos a las distancias que vayas a medir (por ejemplo 0, 5, 10, 20 y 30 m), cinta métrica y teléfono.',
    pasos: ['Coloca los conos en línea recta y mide bien las distancias.', 'Pon la cámara lejos (10–15 m), de lado y a mitad del recorrido, para ver todos los conos. Mejor en horizontal.', 'Pon un segundo cono al otro lado de la pista, alineado con cada cono y la cámara: así ves bien cuándo cruza.', 'Calienta con progresivos. Salida parada con un pie adelantado, sin balanceo.', 'Corre al máximo hasta pasar el último cono. 2–3 intentos con 2–3 min de descanso.'],
    app: 'Elige «Sprint con parciales» y escribe las distancias separadas por comas. Marca «Salida» en el primer movimiento y cada distancia cuando la cadera cruza el cono.',
    ojo: 'Si la cámara está muy cerca o en diagonal, los conos lejanos se ven desplazados y los tiempos salen mal.' },
  flying: { mat: 'Conos para 20–30 m de impulso y una zona de 10 m.',
    pasos: ['Marca la zona de 10 m con dos conos en el carril por donde corre el atleta.', 'Cámara de lado, centrada en la zona, que se vean los dos conos. Si los conos quedan por delante del carril, usa «Corrección de paralaje».', 'El atleta acelera 20–30 m antes de la zona y la cruza a máxima velocidad.', '2–3 intentos con 3 min de descanso.'],
    app: 'Elige «Sprint lanzado». Usa «Detectar cruces» o marca cuando la cadera cruza cada cono. La app da el tiempo y la velocidad máxima.' },
  '505': { mat: 'Tres líneas o conos: salida, línea de cronometraje 10 m después y línea de giro 5 m más allá.',
    pasos: ['Sale desde 10 m antes de la línea de cronometraje.', 'Corre, cruza esa línea, llega a la línea de giro, la pisa con un pie, gira 180° y vuelve.', 'El tiempo es solo el de los 10 m: 5 m de ida y 5 m de vuelta desde la línea de cronometraje.', 'Haz 2 intentos girando con cada pierna.'],
    app: 'Elige «5-0-5». Graba de lado con el teléfono justo frente a la línea de cronometraje (así no hay paralaje) y marca cuando la cadera la cruza al ir y al volver (o usa «Detectar cruces»).',
    ojo: 'Si no pisa la línea de giro, el intento no vale.' },
  pro: { mat: 'Tres conos o líneas en fila, a 5 m uno del otro (10 m de punta a punta).',
    pasos: ['Se coloca de lado, con los pies a ambos lados del cono central.', 'Corre 5 m hacia un lado y toca la línea con la mano.', 'Corre 10 m hasta la línea del otro lado y la toca con la otra mano.', 'Vuelve 5 m y cruza la línea central: ahí para el tiempo.', 'Haz 2 intentos saliendo hacia cada lado y guarda el mejor.'],
    app: 'Elige «5-10-5 (pro-agility)». Graba de frente con los tres conos a la vista y marca el primer movimiento y cuando la cadera cruza la línea central al volver. Para cronometrar a varios a la vez usa el Cronómetro de grupo.',
    ojo: 'Si no toca la línea con la mano, el intento no vale.' },
  disc: { mat: 'Disco de 175 g, cinta métrica o conos cada 5 m y, para la precisión, un aro o una zona marcada de 2 × 2 m.',
    pasos: ['Calienta los lanzamientos unos minutos.', 'Distancia: 3 lanzamientos de revés y 3 de derecho con el mismo impulso (por ejemplo, un paso de pivote). Mide hasta donde el disco toca el suelo por primera vez y anota el mejor de cada tipo.', 'Precisión: 10 lanzamientos de cada tipo a un compañero quieto o a la zona marcada, siempre a la misma distancia (por ejemplo, 20 m). Cuenta los que caen dentro o se atrapan sin salir de la zona.'],
    app: 'Escribe la mejor distancia de cada lanzamiento y, si la hiciste, la precisión y su distancia. La app compara el derecho con el revés y guarda la evolución.',
    ojo: 'El viento cambia mucho el resultado: mide en días tranquilos o anota el viento en una nota.' },
  cop: { mat: 'Un banco o una caja a la altura de la rodilla, un cajón de unos 60 cm y un cronómetro.',
    pasos: ['Copenhagen: de lado, con la pierna de arriba apoyada en el banco por la rodilla (palanca corta) o por el tobillo (palanca larga).', 'Sube la cadera hasta que el cuerpo quede recto y aguanta; el tiempo se para cuando la cadera baja.', 'Puente a una pierna: boca arriba, el talón de la pierna evaluada sobre el cajón con la rodilla un poco doblada, la otra pierna vertical y los brazos cruzados.', 'Sube la cadera hasta tocar la mano de quien evalúa y baja hasta rozar el suelo, sin pausas, hasta que no pueda seguir con buena técnica.', 'Evalúa siempre los dos lados.'],
    app: 'Escribe los segundos de cada lado del Copenhagen (y qué palanca usaste) y las repeticiones de cada pierna del puente. La app calcula la asimetría.',
    ojo: 'Compara siempre con el mismo protocolo: el tiempo con palanca larga es mucho menor que con palanca corta.' },
  bronco: { mat: '4 conos o líneas a 0, 20, 40 y 60 m y un cronómetro.',
    pasos: ['Una serie es ir y volver a los 20 m, a los 40 m y a los 60 m (240 m).', 'Se hacen 5 series seguidas sin descanso: 1200 m en total.', 'Hay que pisar o cruzar cada línea antes de girar.', 'El tiempo se para al terminar la quinta serie.'],
    app: 'Escribe el tiempo total en minutos y segundos, o cronometra a todo el grupo con el Cronómetro de grupo y guárdalo como «Test Bronco».',
    ojo: 'No hay una fórmula de VO₂máx validada para este test: sirve para comparar al mismo atleta a lo largo de la temporada.' },
  T: { mat: '4 conos: A (salida), B a 10 m al frente, C y D a 5 m a izquierda y derecha de B.',
    pasos: ['Sale desde A y corre al frente hasta B; toca la base del cono.', 'Se desplaza de lado (sin cruzar los pies) 5 m a la izquierda hasta C y lo toca.', 'Lateral 10 m a la derecha hasta D y lo toca.', 'Lateral 5 m a la izquierda, de vuelta a B, y lo toca.', 'Vuelve a A corriendo de espaldas.', '2 intentos con 3 min de descanso.'],
    app: 'Elige «Test T». Graba desde atrás o de lado con todo el circuito a la vista y marca el primer movimiento y la llegada a A.',
    ojo: 'Cruzar los pies o no tocar los conos anula el intento.' },
  illinois: { mat: '8 conos: un rectángulo de 10 × 5 m y 4 conos centrales en línea, separados 3,3 m.',
    pasos: ['Empieza tumbado boca abajo, con las manos junto a los hombros, detrás de la salida.', 'A la señal se levanta, corre 10 m, gira y vuelve.', 'Hace el zigzag entre los conos centrales, ida y vuelta.', 'Corre los últimos 10 m, gira y cruza la llegada.', '2 intentos con 3 min de descanso.'],
    app: 'Elige «Test de Illinois». Graba con todo el circuito a la vista y marca el primer movimiento y la llegada.' },
  stride: { mat: 'Conos o líneas para medir una zona de 10–20 m. ' + CAM,
    pasos: ['Graba de lado la zona donde va a máxima velocidad (después de 20–30 m de aceleración).', 'Mide la distancia exacta entre dos marcas del suelo.'],
    app: 'Elige «Zancada». Marca cada apoyo (el frame en que el pie toca el suelo) y escribe la distancia entre el primer y el último apoyo. La app da la frecuencia y la longitud de zancada.' },
  vbt: { mat: 'Barra con discos, teléfono en trípode de lado a la altura de la barra, a 1,5–3 m.',
    pasos: ['Calienta con cargas ligeras.', 'Que se vea el extremo de la barra (el centro del disco) durante toda la repetición.', 'Haz la subida lo más rápido posible con buena técnica.', 'Mide el recorrido de la barra en cm (desde abajo hasta arriba) con una cinta.'],
    app: 'Elige «Velocidad de barra», el ejercicio, la carga total (barra + discos) y el recorrido. Marca el frame en que la barra empieza a subir y el frame en que termina.',
    ojo: 'Si la cámara está en diagonal, el recorrido se ve más corto y la velocidad sale baja.' },
  vbtset: { mat: 'La misma que para la velocidad de barra.',
    pasos: ['Graba la serie completa sin cortar.', 'Cada repetición, lo más rápido posible.'],
    app: 'Elige «VBT: pérdida de velocidad». En cada repetición marca el inicio y el final de la subida. La app calcula cuánto cae la velocidad en la serie (20–30 % suele ser un buen límite para la fuerza).' },
  gct: { mat: 'Cámara de lado a la altura del suelo, a 120–240 fps.',
    pasos: ['Graba la zona de carrera rápida, de lado, con los pies bien visibles.', 'Unos 4–6 pasos en el cuadro bastan.'],
    app: 'Elige «Tiempo de contacto en carrera». En cada paso marca el primer y el último frame con el pie en el suelo.' },
  fv: { mat: 'Barra o máquina Smith y discos, cinta métrica, cajón o banco para controlar la profundidad.',
    pasos: ['Mide el largo de la pierna estirada: de la cresta ilíaca (hueso de la cadera) a la punta del pie, con el tobillo en punta.', 'En la posición de inicio del salto (rodillas a 90°), mide la altura de la cresta ilíaca al suelo.', 'hpo = largo de pierna − esa altura.', 'Haz SJ (o CMJ) con 4–5 cargas, de 0 kg hasta una con la que salte unos 10 cm (por ejemplo 0, 20, 40, 60 kg).', 'Con cada carga, 2–3 saltos con 2 min de descanso; con barra, que no se separe de los hombros.'],
    app: 'Graba cada salto en la pestaña Salto, escribiendo la «Carga extra» de cada uno. Luego vuelve aquí, elige el tipo de salto y escribe el hpo: la app usa el mejor salto de cada carga.' },
  body: { mat: 'Cinta métrica flexible (no metálica).',
    pasos: ['Mide por la mañana, en ayunas, de pie y relajado, sin apretar la cinta.', 'Cuello: justo por debajo de la nuez.', 'Cintura: hombres a la altura del ombligo; mujeres en la parte más estrecha.', 'Cadera (solo mujeres): en la parte más ancha de los glúteos.', 'Mide dos veces y usa la media.'],
    app: 'Escribe las medidas y guarda. Usa el peso y la estatura de «Datos del atleta».',
    ojo: 'Es una estimación (método de la Marina de EE. UU.): sirve para ver la tendencia, no el valor exacto.' },
  rm: { mat: 'Barra y discos, y alguien que asista (spotter).',
    pasos: ['Calienta con 2–3 series ligeras.', 'Elige una carga con la que puedas hacer entre 3 y 10 repeticiones con buena técnica.', 'Haz todas las repeticiones posibles sin perder la técnica.'],
    app: 'Escribe el peso levantado y las repeticiones. Cuantas menos repeticiones (≤ 10), más precisa la estimación del 1RM.' },
  hr: { mat: 'Pulsómetro o reloj.',
    pasos: ['FC en reposo: al despertar, tumbado, después de 1–2 min tranquilo; anota la más baja.', 'FC máxima (opcional): la más alta que veas al final de un test máximo, como la Course Navette o el 30-15 IFT.'],
    app: 'Escribe las dos. Si no tienes la máxima medida, la app la estima por la edad.' },
  cooper: { mat: 'Pista de atletismo de 400 m (o un circuito medido), conos cada 50 m y cronómetro.',
    pasos: ['Calienta 10 min.', 'Corre (o camina si hace falta) la mayor distancia posible en 12 minutos.', 'Al sonar el final, para y anota hasta qué cono llegó.'],
    app: 'Escribe la distancia en metros. La app estima el VO₂máx.' },
  nav: { mat: 'Espacio de 20 m entre dos líneas, conos y los pitidos de la tarjeta «Pitidos para tests de resistencia».',
    pasos: ['Marca dos líneas separadas exactamente 20 m.', 'Pon los pitidos de la Course Navette con el altavoz alto.', 'Corre de una línea a otra al ritmo de los pitidos: pisa la línea antes de que suene el siguiente.', 'Empieza a 8,5 km/h y cada minuto va 0,5 km/h más rápido.', 'El test acaba cuando falla dos pitidos seguidos.'],
    app: 'Escribe la última etapa que completó. Se pueden evaluar varios atletas a la vez.' },
  ift: { mat: 'Espacio de 40 m con una zona de 3 m en el centro y en cada extremo, y los pitidos del 30-15 IFT.',
    pasos: ['Corre 30 s de ida y vuelta en los 40 m al ritmo de los pitidos y camina 15 s.', 'Empieza a 8 km/h y sube 0,5 km/h en cada etapa.', 'El test acaba cuando no llega a la zona de 3 m tres veces.'],
    app: 'Escribe la velocidad de la última etapa completa (VIFT). Sirve para programar intervalos.' },
  rast: { mat: 'Recta de 35 m, conos y cronómetro (mejor fotocélulas o el cronómetro de grupo).',
    pasos: ['Calienta 10 min con algún sprint corto.', 'Haz 6 sprints de 35 m al máximo.', 'Entre sprints hay solo 10 s de pausa: se hacen yendo y volviendo.'],
    app: 'Escribe los 6 tiempos en segundos. La app calcula la potencia y el índice de fatiga con el peso del atleta.' },
  react: { pasos: ['Siéntate cómodo, con el teléfono en la mano o sobre la mesa.', 'Toca la zona para empezar y espera a que se ponga verde.', 'Toca lo más rápido posible. Son 5 intentos.'],
    app: 'Se guarda solo. Compara siempre con el mismo teléfono.' },
  broad: { mat: 'Cinta métrica en el suelo y una línea de salida. Suelo que no resbale.',
    pasos: ['Salto horizontal: pies juntos detrás de la línea, balancea los brazos y salta lo más lejos posible.', 'Cae con los dos pies y sin irte hacia atrás.', 'Mide desde la línea hasta el talón más cercano.', 'Triple salto: tres saltos seguidos con la misma pierna y aguanta el aterrizaje 2 s.', 'Mejor de 2–3 intentos.'],
    app: 'Escribe la distancia en cm de cada prueba y guarda.',
    ojo: 'Si apoya las manos o se cae hacia atrás, el intento no vale.' },
  less: { mat: 'Cajón de 30 cm y dos teléfonos (o grabar dos veces): de frente y de lado.',
    pasos: ['LESS: cae desde el cajón a una distancia de la mitad de la estatura y salta lo más alto posible en cuanto toca el suelo.', 'Tuck jump: saltos seguidos durante 10 s subiendo las rodillas al pecho.', 'Haz 2–3 intentos de práctica y luego graba el bueno.'],
    app: 'Elige la prueba, revisa el vídeo frame a frame (contacto inicial y máxima flexión de rodilla) y marca cada error de la lista.' },
  rts: { mat: 'Cinta métrica en el suelo, una línea de 15 cm de ancho (para el triple cruzado) y un cronómetro.',
    pasos: ['Salto simple: salta lo más lejos posible con una pierna y aguanta el aterrizaje 2 s.', 'Triple cruzado: tres saltos seguidos con una pierna, cruzando la línea en cada salto.', '6 m cronometrado: recorre 6 m a la pata coja lo más rápido posible.', 'Haz 1–2 intentos de práctica y 2 válidos con cada pierna. Empieza por la sana.'],
    app: 'Elige la pierna lesionada y escribe el mejor resultado de cada pierna. La app calcula la simetría.',
    ojo: 'Si pierde el equilibrio al caer, el intento no vale. Hazlo solo con el permiso del equipo médico.' },
  mat: { mat: 'Tallímetro o cinta en la pared, un banco de altura conocida y báscula.',
    pasos: ['Estatura: descalzo, de espaldas a la pared, mirando al frente.', 'Talla sentado: sentado en el banco con la espalda recta; resta la altura del banco.', 'Mide dos veces y usa la media.'],
    app: 'Escribe la fecha de nacimiento, la estatura y la talla sentado. El peso se toma de «Datos del atleta».' },
  ybal: { mat: 'Cinta métrica y tres cintas en el suelo en forma de Y (o el kit Y-Balance).',
    pasos: ['Descalzo, de pie sobre una pierna en el centro, con las manos en la cintura.', 'Empuja con el otro pie lo más lejos posible hacia delante, atrás-dentro y atrás-fuera.', 'El pie que se estira solo roza el suelo: no apoya peso ni da patadas.', 'Haz 3–4 intentos de práctica y luego 3 válidos por dirección.'],
    app: 'Escribe el largo de pierna y el mejor alcance de cada dirección con cada pierna de apoyo.' },
  mob: { mat: 'Pared, cinta métrica y el teléfono para medir ángulos.',
    pasos: ['Rodilla a la pared: descalzo, lleva la rodilla a tocar la pared sin levantar el talón y aleja el pie todo lo que puedas.', 'Mide del dedo gordo a la pared.', 'Elevación de pierna recta: boca arriba, otra persona sube la pierna estirada hasta que la rodilla empiece a doblarse.'],
    app: 'Elige el test y escribe izquierda y derecha. Para los ángulos, graba un vídeo y usa «Medir ángulo».' },
  grip: { mat: 'Dinamómetro de mano ajustado al tamaño de la mano.',
    pasos: ['De pie, con el brazo estirado y separado del cuerpo.', 'Aprieta al máximo durante 2–3 s.', '2 intentos con cada mano alternando, con 1 min de descanso.'],
    app: 'Escribe el mejor resultado de cada mano en kg.' },
  hrv: { mat: 'Banda de pecho o una app validada que mida con la cámara del teléfono.',
    pasos: ['Cada mañana al despertar, después de ir al baño.', 'Siempre en la misma posición (tumbado o sentado), respirando normal.', 'Mide 1–5 minutos.'],
    app: 'Escribe el rMSSD en ms. La app lo compara con la media de los últimos días.',
    ojo: 'Un solo día no dice mucho: lo útil es medir todos los días.' },
  sweat: { mat: 'Báscula y una botella para medir lo que bebe.',
    pasos: ['Pésate antes del entrenamiento, con poca ropa y seco.', 'Apunta todo lo que bebes durante la sesión.', 'Al terminar, sécate el sudor y pésate con la misma ropa.', 'Si orinas durante la sesión, apunta la cantidad aproximada.'],
    app: 'Escribe los pesos, lo bebido, la orina y la duración. La app calcula cuánto sudas por hora.' },
  wellness: { pasos: ['Respóndelo cada mañana al despertar, antes de entrenar.', 'Contesta con sinceridad: no hay respuestas buenas ni malas.'],
    app: 'Elige un valor en cada pregunta y guarda.' },
  rpe: { pasos: ['Unos 30 minutos después de entrenar, pregunta al atleta: «¿Qué tan dura fue la sesión?».', 'Usa la escala de 1 a 10 de la lista.', 'La duración es la de toda la sesión en minutos, calentamiento incluido.'],
    app: 'Escribe la fecha, la duración y el RPE. La app calcula la carga (minutos × RPE).' },
  asym: { pasos: ['Haz el mismo test con cada pierna, por ejemplo un CMJ a una pierna, una sentadilla búlgara o una isometría.', 'Usa el mejor intento de cada pierna.'],
    app: 'Escribe el resultado de cada pierna en la tarjeta «Asimetría entre piernas».' },
};
// búsqueda de vídeos de ejemplo en YouTube (enlaces de búsqueda: no se rompen si borran un vídeo)
const GQ = { CMJ: 'salto con contramovimiento CMJ test protocolo', SJ: 'squat jump test protocolo', DJ: 'drop jump RSI test protocolo', BOSCO: 'test de Bosco saltos repetidos',
  HOP: 'pogo jumps ankle hops test', sprint: 'test sprint 30 metros parciales', flying: 'flying 10 m sprint test', '505': 'test 505 agilidad cambio de dirección', T: 'T test agilidad protocolo',
  illinois: 'test de agilidad Illinois', pro: 'pro agility 5-10-5 test', disc: 'ultimate frisbee throwing distance accuracy test', cop: 'Copenhagen adductor hold test', bronco: 'bronco test 1200 m', stride: 'longitud y frecuencia de zancada sprint análisis vídeo', vbt: 'velocity based training velocidad de barra', vbtset: 'pérdida de velocidad en la serie VBT',
  gct: 'tiempo de contacto en carrera sprint', fv: 'perfil fuerza velocidad Samozino salto', body: 'medir circunferencia cintura cuello método Navy', rm: 'test 1RM estimación por repeticiones',
  hr: 'cómo medir frecuencia cardíaca en reposo', cooper: 'test de Cooper 12 minutos', nav: 'test Course Navette 20 m protocolo', ift: '30-15 intermittent fitness test protocolo',
  rast: 'RAST test running anaerobic sprint test', react: 'test tiempo de reacción', broad: 'salto horizontal a pies juntos test', less: 'Landing Error Scoring System LESS test',
  rts: 'hop test battery single hop crossover triple hop 6 m timed', mat: 'medir talla sentado maduración pico de crecimiento', ybal: 'Y Balance test protocolo',
  mob: 'knee to wall test dorsiflexión tobillo', grip: 'test dinamometría prensión manual', hrv: 'cómo medir HRV rMSSD por la mañana', sweat: 'cómo calcular tasa de sudoración',
  wellness: 'cuestionario de bienestar deportistas wellness', rpe: 'RPE de sesión Foster carga de entrenamiento', asym: 'test asimetría entre piernas salto a una pierna' };
// vídeo de ejemplo de cada test (comprobados: existen y se pueden incrustar)
const GV = {"CMJ": "46aNKGQiHLY", "SJ": "L2Hzr16Q2zA", "DJ": "OCIxj-uhm1w", "BOSCO": "YYCWpgmaalo", "HOP": "j0nl5dWuqN4", "sprint": "V9MAKODCfFk", "flying": "tKzeKgMKRfk", "505": "zxnBwf0XRVk", "T": "uceDmmo9Rg0", "illinois": "M71542AkYeY", "stride": "ntmgm3-TC4w", "vbt": "sBhU48y6_Oo", "vbtset": "mdObGxbN5aE", "gct": "dN9sChyubSc", "fv": "5CqCOpM4Xhw", "body": "fo_3A8ZOkSw", "rm": "NIatFT-NDGA", "hr": "zFsMMoxBp7I", "cooper": "c9KCIo8bjN4", "nav": "H2YB-cuCkHM", "ift": "zbvb-Nf-Pqg", "rast": "zMGmOrfGX9g", "broad": "08lOyHI9XAo", "less": "BSQFmnZmJSM", "rts": "mZk26NvfIVI", "mat": "JENGHUMZwaY", "ybal": "7K35e9mndt4", "mob": "U7woPNLUT3Q", "grip": "uUKpbHZ_OtI", "hrv": "zrCjD8VfMZg", "sweat": "xx2IK6CRRLY", "wellness": "0GHwGSkzm5A", "rpe": "4xZ9v5oUSYA", "asym": "sClrsX29DVc"};
// tarjetas de Calculadoras → guía
const GUIDE_CARD = { 'Composición corporal': 'body', 'Fuerza máxima (1RM)': 'rm', 'Zonas de frecuencia cardíaca': 'hr', 'Test de Cooper (12 minutos)': 'cooper',
  'Course Navette (test de 20 m)': 'nav', '30-15 IFT (test intermitente)': 'ift', 'Test RAST (sprints repetidos)': 'rast', 'Tiempo de reacción': 'react',
  'Salto horizontal y triple salto': 'broad', 'Valoración del aterrizaje (LESS y Tuck Jump)': 'less', 'Vuelta al deporte: saltos a una pierna': 'rts',
  'Maduración (pico de crecimiento)': 'mat', 'Y-Balance (equilibrio dinámico)': 'ybal', 'Movilidad': 'mob', 'Prensión manual y batería ALPHA': 'grip',
  'Variabilidad de la frecuencia cardíaca (VFC)': 'hrv', 'Tasa de sudoración': 'sweat', 'Bienestar diario': 'wellness', 'Carga de entrenamiento (RPE de sesión)': 'rpe',
  'Índices de salto': 'asym', 'Lanzamiento de disco (ultimate)': 'disc', 'Copenhagen y puente a una pierna': 'cop', 'Test Bronco (1200 m)': 'bronco', 'Saltos con carga (método Samozino)': 'fv' };
// ---------- animaciones propias de cada test (se dibujan en la app: funcionan sin internet) ----------
const { ANIM, animStart } = (() => {
const AW = 640, AH = 360, GY = 300, FONT = 'Inter, system-ui, sans-serif';
const C_TX = '#f3f7f5', C_MUT = '#a0b2a9', C_FAR = '#6f827b', C_ACC = '#73e2a7', C_LINE = '#2b3834', C_PROP = '#4b5d57', C_BG = '#0f1615';
const rad = d => d * Math.PI / 180, ease = u => u * u * (3 - 2 * u);
const dn = (p, l, a) => [p[0] + l * Math.sin(rad(a)), p[1] + l * Math.cos(rad(a))];   // a: grados desde la vertical hacia abajo, + = hacia delante
const upw = (p, l, a) => [p[0] + l * Math.sin(rad(a)), p[1] - l * Math.cos(rad(a))];
function stroke(g, pts, col, w = 7, dash) {
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.setLineDash(dash || []);
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]);
}
function txt(g, s, x, y, { size = 15, col = C_MUT, w = 600, al = 'center' } = {}) { g.font = `${w} ${size * 1.45}px ${FONT}`; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function bg(g, ground = true) { g.fillStyle = C_BG; g.fillRect(0, 0, AW, AH); if (ground) stroke(g, [[0, GY], [AW, GY]], C_LINE, 2); }
function arrowH(g, x0, x1, y, label) {
  stroke(g, [[x0, y], [x1, y]], C_ACC, 2); stroke(g, [[x0, y - 6], [x0, y + 6]], C_ACC, 2); stroke(g, [[x1, y - 6], [x1, y + 6]], C_ACC, 2);
  txt(g, label, (x0 + x1) / 2, y + 16, { col: C_ACC, size: 14 });
}
function arrowV(g, x, y0, y1, label) {
  stroke(g, [[x, y0], [x, y1]], C_ACC, 2); stroke(g, [[x - 6, y0], [x + 6, y0]], C_ACC, 2); stroke(g, [[x - 6, y1], [x + 6, y1]], C_ACC, 2);
  txt(g, label, x + 12, (y0 + y1) / 2, { col: C_ACC, size: 14, al: 'left' });
}

// --- figura de perfil (mira a la derecha). Brazos relativos al tronco ---
function figPts(P, X, Y) {
  const hip = [X, Y], sho = upw(hip, 62, P.t), head = upw(sho, 18, P.t);
  const leg = (a, b, c) => { const k = dn(hip, 46, a), an = dn(k, 46, b); return [hip, k, an, dn(an, 16, c)]; };
  const arm = (a, b) => { const e = dn(sho, 34, a - P.t); return [sho, e, dn(e, 32, b - P.t)]; };
  return { hip, sho, head, L: leg(P.l0, P.l1, P.l2), R: leg(P.r0, P.r1, P.r2), A: arm(P.a0, P.a1), B: arm(P.b0, P.b1) };
}
function drawFig(g, f, P) {
  stroke(g, f.R, C_FAR); stroke(g, f.B, C_FAR);
  if (P.plate > 1) { stroke(g, [[f.sho[0] - 30, f.sho[1] + 4], [f.sho[0] + 26, f.sho[1] + 4]], '#8a9a94', 4); g.fillStyle = C_PROP; g.beginPath(); g.arc(f.sho[0] - 4, f.sho[1] + 4, P.plate, 0, 7); g.fill(); g.strokeStyle = '#8a9a94'; g.lineWidth = 2; g.stroke(); }
  stroke(g, [f.hip, f.sho], C_TX, 8);
  g.fillStyle = C_TX; g.beginPath(); g.arc(f.head[0], f.head[1], 12, 0, 7); g.fill();
  stroke(g, f.L, C_TX); stroke(g, f.A, C_TX);
}
const CARRY = ['x', 'gy', 'plate', 'gl'];
function kfs(list) {
  const keep = { x: 320, gy: 0, plate: 0, gl: 0 }; let t = 0;
  return list.map(k => {
    CARRY.forEach(c => { if (k[c] !== undefined) keep[c] = k[c]; }); t += k.d ?? 0.5;
    return { a0: 0, a1: 10, ...k, ...keep, air: k.air ?? 0, r0: k.r0 ?? k.l0, r1: k.r1 ?? k.l1, r2: k.r2 ?? k.l2, b0: k.b0 ?? k.a0 ?? 0, b1: k.b1 ?? k.a1 ?? 10, at: t };
  });
}
function poseAt(F, t) {
  if (t <= F[0].at) return F[0];
  for (let i = 1; i < F.length; i++) if (t <= F[i].at) {
    const a = F[i - 1], b = F[i], u = ease(Math.min(1, (t - a.at) / ((b.at - a.at) || 1))), o = { ...b };
    for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number' && k !== 'at') o[k] = a[k] + (b[k] - a[k]) * u;
    return o;
  }
  return F[F.length - 1];
}
function capAt(F, t) { let c = ''; F.forEach((k, i) => { if (k.cap && (i ? F[i - 1].at : 0) <= t) c = k.cap; }); return c; }
const PROPS = {
  box: (g, p) => { g.fillStyle = C_PROP; g.fillRect(p.x, GY - p.h, p.w, p.h); txt(g, p.label ?? '30 cm', p.x + p.w / 2, GY - p.h / 2, { size: 12, col: C_TX }); },
  wall: (g, p) => { g.fillStyle = C_PROP; g.fillRect(p.x, 70, 16, GY - 70); txt(g, 'Pared', p.x + 8, 58, { size: 12 }); },
  tape: (g, p) => { for (let i = 0; i <= p.n; i++) { const x = p.x0 + i * p.px; stroke(g, [[x, GY], [x, GY + (i ? 8 : 14)]], i ? C_MUT : C_ACC, 2); txt(g, i ? i + ' m' : 'Línea', x, GY + 24, { size: 12 }); } },
  mark: (g, p) => { stroke(g, [[p.x - 18, GY + 1], [p.x + 18, GY + 1]], C_ACC, 4); txt(g, p.label, p.x, GY + 18, { size: 12, col: C_ACC }); },
};
function stickScene(s) {
  const F = kfs(s.f), dur = F[F.length - 1].at + (s.hold ?? 1);
  const at = P => { const f0 = figPts(P, 0, 0), pts = P.gl ? f0.L.slice(1) : [...f0.L.slice(1), ...f0.R.slice(1)]; return figPts(P, P.x, GY - P.gy - Math.max(...pts.map(p => p[1])) - P.air); };
  const marks = s.run ? F.filter((k, i) => i % 3 === 0).map(k => [k.at, (k.run ? at({ ...k, l0: k.r0, l1: k.r1, l2: k.r2 }) : at(k)).L[2][0]]) : [];
  return { dur, cap: t => capAt(F, t), draw(g, t) {
    bg(g); (s.props || []).forEach(p => PROPS[p.k](g, p, t));
    marks.forEach(([mt, x], i) => { if (t >= mt) { stroke(g, [[x - 10, GY + 2], [x + 10, GY + 2]], C_ACC, 4); txt(g, String(i + 1), x, GY + 18, { size: 12, col: C_ACC }); } });
    const P = poseAt(F, t), f = at(P); drawFig(g, f, P); s.over?.(g, t, P, f);
  } };
}
// --- vista de campo desde arriba (metros), con corredor, conos y estela ---
function timed(pts, v, t0 = 0.5) { let t = t0; return pts.map((p, i) => { if (i) t += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) / v; return [p[0], p[1], t, p[2]]; }); }
function fieldScene(s) {
  const pts = s.path, dur = pts[pts.length - 1][2] + (s.hold ?? 1.2);
  const all = [...s.cones, ...pts, ...(s.lines || []).flatMap(l => [[l[0], l[1]], [l[2], l[3]]]), ...(s.cam ? [s.cam] : [])];
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sc = Math.min((AW - 140) / ((x1 - x0) || 1), (AH - 120) / ((y1 - y0) || 1));
  const P = p => [AW / 2 + (p[0] - (x0 + x1) / 2) * sc, AH / 2 + 8 - (p[1] - (y0 + y1) / 2) * sc];
  const pos = t => {
    if (t <= pts[0][2]) return [pts[0], 0];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][2]) { const a = pts[i - 1], b = pts[i], u = (t - a[2]) / ((b[2] - a[2]) || 1); return [[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], i]; }
    return [pts[pts.length - 1], pts.length - 1];
  };
  return { dur, cap: t => { let c = ''; (s.caps || []).forEach(([ct, tx]) => { if (t >= ct) c = tx; }); return c; }, draw(g, t) {
    bg(g, false);
    (s.zones || []).forEach(([a, b, lab]) => { const p = P([a, y1 + 1]), q = P([b, y0 - 1]); g.fillStyle = '#1b2a26'; g.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); if (lab) txt(g, lab, (p[0] + q[0]) / 2, q[1] + 14, { size: 12, col: C_ACC }); });
    (s.lines || []).forEach(l => stroke(g, [P(l), P([l[2], l[3]])], l[5] || C_LINE, 3, l[6]));
    if (s.track) stroke(g, s.track.map(P), C_LINE, 10);
    if (s.cam) { const c = P(s.cam); (s.camTo || []).forEach(i => stroke(g, [c, P(s.cones[i])], '#3b4c47', 1.5, [5, 5])); g.fillStyle = C_MUT; g.fillRect(c[0] - 12, c[1] - 8, 24, 16); txt(g, 'Cámara', c[0], c[1] + 20, { size: 12 }); }
    s.cones.forEach(c => { const p = P(c); g.fillStyle = '#ffb547'; g.beginPath(); g.moveTo(p[0], p[1] - 8); g.lineTo(p[0] - 7, p[1] + 6); g.lineTo(p[0] + 7, p[1] + 6); g.fill();
      if (c[2]) txt(g, c[2], p[0], p[1] + (c[5] ?? -20), { size: 12 }); if (c[3] != null && t >= c[3]) txt(g, c[4], p[0], p[1] + 24, { size: 13, col: C_ACC }); });
    const tr = []; for (let u = Math.max(0, t - 1.2); u <= t; u += 0.04) tr.push(P(pos(u)[0])); if (tr.length > 1) stroke(g, tr, '#2f5f4a', 5);
    if (s.beep) pts.forEach((p, i) => { const dt = t - p[2]; if (i && p[3] !== 'w' && dt >= 0 && dt < 0.4) { const q = P(p); g.strokeStyle = C_ACC; g.globalAlpha = 1 - dt / 0.4; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 10 + dt * 60, 0, 7); g.stroke(); g.globalAlpha = 1; txt(g, '¡pip!', q[0], q[1] - 26, { col: C_ACC, size: 13 }); } });
    const [p, i] = pos(t), q = P(p); g.fillStyle = pts[i]?.[3] === 'w' ? C_MUT : C_ACC; g.beginPath(); g.arc(q[0], q[1], 9, 0, 7); g.fill();
    const h = s.hud?.(t, p); if (h) txt(g, h, AW - 20, 30, { size: 20, col: C_TX, w: 700, al: 'right' });
  } };
}
// --- pasos animados (cuestionarios y mediciones sencillas) ---
function wrap(g, s, maxW) { const out = []; let line = ''; s.split(' ').forEach(w => { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; }); out.push(line); return out; }
function slideScene(s) {
  const T = s.T ?? 3.4, n = s.steps.length, dur = n * T;
  return { dur, cap: () => '', draw(g, t) {
    bg(g, false); const i = Math.max(0, Math.min(n - 1, Math.floor(t / T))), u = Math.max(0, (t - i * T) / T), al = Math.min(1, u * 5, (1 - u) * 5);
    for (let k = 0; k < n; k++) { g.fillStyle = k === i ? C_ACC : C_LINE; g.beginPath(); g.arc(AW / 2 + (k - (n - 1) / 2) * 22, 34, 5, 0, 7); g.fill(); }
    g.globalAlpha = al; const dx = (1 - Math.min(1, u * 5)) * 30;
    g.fillStyle = C_ACC; g.beginPath(); g.arc(96 + dx, 150, 44, 0, 7); g.fill(); txt(g, String(i + 1), 96 + dx, 152, { size: 30, col: '#0b281b', w: 700 });
    txt(g, s.steps[i][0], 164 + dx, 118, { size: 24, col: C_TX, w: 700, al: 'left' });
    g.font = `400 ${17 * 1.45}px ${FONT}`; wrap(g, s.steps[i][1], 440).forEach((l, k) => txt(g, l, 164 + dx, 168 + k * 34, { size: 17, col: C_MUT, w: 400, al: 'left' }));
    g.globalAlpha = 1;
    if (s.pulse) { const pts = []; for (let x = 40; x <= AW - 40; x += 3) { const ph = ((x + t * 160) % 150) / 150; const y = ph > 0.45 && ph < 0.5 ? -40 : ph >= 0.5 && ph < 0.55 ? 22 : Math.sin(ph * 6.28 * 2) * 3; pts.push([x, 300 + y]); } stroke(g, pts, '#e5484d', 2.5); }
  } };
}

// posturas base
const ST = { t: 0, l0: 0, l1: 0, l2: 90 }, HI = { a0: -25, a1: 70 }, AD = { a0: 4, a1: 12 }, BAR = { a0: -55, a1: 155 };
const SQ = { t: 38, l0: 82, l1: -38, l2: 90 }, SQ2 = { t: 28, l0: 62, l1: -34, l2: 90 }, QS = { t: 18, l0: 38, l1: -24, l2: 90 }, EX = { t: 4, l0: -3, l1: 0, l2: 35 };
const SL = { r0: 30, r1: -75, r2: 30 };
const onR = X => ({ ...X, r0: X.l0, r1: X.l1, r2: X.l2, l0: 30, l1: -75, l2: 30 });
const jump = (A, air = 55, cap) => [{ ...EX, ...A, d: 0.22, cap }, { ...EX, ...A, air, d: 0.36 }, { ...EX, ...A, air: 0, d: 0.36 }, { ...QS, ...A, d: 0.22 }, { ...ST, ...A, d: 0.55 }];
const mir = o => ({ ...o, l0: o.r0, l1: o.r1, l2: o.r2, r0: o.l0, r1: o.l1, r2: o.l2, a0: o.b0, a1: o.b1, b0: o.a0, b1: o.a1, run: 1 });
function runFrames(n, x0 = 50, dx = 31, dt = 0.2) {
  const C = { t: 12, l0: 22, l1: 2, l2: 95, r0: -15, r1: -95, r2: 40, a0: -35, a1: 45, b0: 35, b1: 110 };
  const O = { t: 12, l0: -28, l1: -35, l2: 35, r0: 55, r1: -15, r2: 95, a0: 30, a1: 100, b0: -35, b1: 40 };
  const Fl = { t: 12, l0: -10, l1: -100, l2: 30, r0: 45, r1: 10, r2: 95, a0: 20, a1: 90, b0: -20, b1: 50, air: 10 };
  return Array.from({ length: n }, (_, i) => { const ph = [C, O, Fl][i % 3]; return { ...(Math.floor(i / 3) % 2 ? mir(ph) : ph), x: x0 + i * dx, d: i ? dt : 0 }; });
}
const reps = (vs, down = 0.85) => vs.flatMap(([up, cap]) => [{ ...SQ, ...BAR, d: down }, { ...ST, ...BAR, d: up, cap }]);
const stadium = laps => { const out = [], N = 48; for (let k = 0; k <= laps * N; k++) { const s = (k % N) / N * 400; let p;
  if (s < 80) p = [-40 + s, -38]; else if (s < 199.4) { const a = (s - 80) / 119.4 * Math.PI; p = [40 + 38 * Math.sin(a), -38 * Math.cos(a)]; }
  else if (s < 279.4) p = [40 - (s - 199.4), 38]; else { const a = (s - 279.4) / 120.6 * Math.PI; p = [-40 - 38 * Math.sin(a), 38 * Math.cos(a)]; } out.push(p); } return out; };

const ANIM = {
  CMJ: { kind: 'stick', f: [{ ...ST, ...HI, d: 0, cap: 'De pie, quieto, con las manos en la cintura' }, { ...ST, ...HI, d: 1.3 },
    { ...SQ2, ...HI, d: 0.45, cap: 'Baja rápido a la profundidad que te salga natural…' }, ...jump(HI, 60, '…y salta sin pausa, lo más alto posible'),
    { ...ST, ...HI, d: 1.1, cap: 'Piernas estiradas en el aire · 3 saltos, 30–60 s de descanso' }] },
  SJ: { kind: 'stick', f: [{ ...ST, ...HI, d: 0, cap: 'Manos en la cintura' }, { ...ST, ...HI, d: 0.8 }, { ...SQ, ...HI, d: 0.9, cap: 'Baja a media sentadilla (rodillas a 90°)' },
    { ...SQ, ...HI, d: 1.8, cap: 'Quieto 2–3 segundos' }, ...jump(HI, 55, 'Salta sin bajar antes: nada de rebote')] },
  DJ: { kind: 'stick', props: [{ k: 'box', x: 196, w: 84, h: 50 }], f: [
    { ...ST, ...HI, x: 236, gy: 50, d: 0, cap: 'Sube al cajón, manos en la cintura' }, { ...ST, ...HI, d: 1 },
    { ...ST, ...HI, l0: 35, l1: 5, l2: 70, r0: 0, r1: 0, r2: 90, d: 0.4, cap: 'Da un paso al frente y déjate caer (no saltes)' },
    { ...EX, ...HI, x: 262, d: 0.25 }, { ...EX, ...HI, gy: 0, air: 50, d: 0 },
    { ...EX, ...HI, x: 318, air: 0, d: 0.32, cap: 'Cae con los dos pies a la vez' },
    { ...QS, ...HI, d: 0.12, cap: 'Rebota lo más rápido y alto posible: «suelo caliente»' }, ...jump(HI, 55)] },
  BOSCO: { kind: 'stick', f: [{ ...ST, ...HI, d: 0, cap: 'Manos en la cintura' }, { ...ST, ...HI, d: 0.6 },
    ...[0, 1, 2, 3].flatMap(i => [{ ...SQ, ...HI, d: 0.34, cap: ['Salta seguido durante 15, 30 o 60 s', null, 'Rodillas a 90° en cada apoyo', 'Piernas estiradas en el aire'][i] }, { ...EX, ...HI, d: 0.2 }, { ...EX, ...HI, air: 50, d: 0.32 }, { ...EX, ...HI, air: 0, d: 0.32 }]),
    { ...ST, ...HI, d: 0.6, cap: 'Marca despegue y aterrizaje de cada salto' }] },
  HOP: { kind: 'stick', f: [{ ...ST, ...HI, d: 0, cap: 'Manos en la cintura, rodillas casi rectas' }, { ...ST, ...HI, d: 0.6 },
    ...Array.from({ length: 8 }, (_, i) => [{ ...ST, ...HI, l2: 45, air: 16, d: 0.17, cap: i === 1 ? 'Saltitos seguidos solo con los tobillos' : i === 5 ? 'Contactos cortos, como saltar a la comba' : null }, { ...ST, ...HI, l2: 100, d: 0.17 }]).flat()] },
  broad: { kind: 'stick', props: [{ k: 'tape', x0: 180, px: 80, n: 4 }], f: [
    { ...ST, ...AD, x: 166, d: 0, cap: 'Pies juntos detrás de la línea' }, { ...ST, ...AD, d: 0.8 },
    { ...SQ2, a0: -60, a1: -40, d: 0.6, cap: 'Balancea los brazos hacia atrás…' }, { ...EX, t: 30, a0: 150, a1: 160, x: 190, d: 0.25, cap: '…y salta lo más lejos posible' },
    { t: 20, l0: 40, l1: 10, l2: 70, a0: 120, a1: 130, x: 280, air: 55, d: 0.35 }, { t: 30, l0: 75, l1: 30, l2: 80, a0: 80, a1: 90, x: 345, air: 10, d: 0.3 },
    { ...SQ, a0: 60, a1: 70, x: 350, air: 0, d: 0.18, cap: 'Cae con los dos pies, sin irte hacia atrás' }, { ...ST, ...AD, d: 0.7, cap: 'Mide desde la línea hasta el talón más cercano' }],
    hold: 1.6, over: (g, t, P, f) => { if (t > 3.6) arrowH(g, 180, f.L[2][0], GY + 32, ((f.L[2][0] - 180) / 80).toFixed(2).replace('.', ',') + ' m'); } },
  less: { kind: 'stick', props: [{ k: 'box', x: 118, w: 80, h: 50 }, { k: 'mark', x: 300, label: 'mitad de tu estatura' }], f: [
    { ...ST, ...AD, x: 156, gy: 50, d: 0, cap: 'LESS: de pie en un cajón de 30 cm' }, { ...ST, ...AD, d: 0.8 },
    { ...EX, ...AD, x: 182, d: 0.3, cap: 'Salta hacia la marca…' }, { ...EX, ...AD, gy: 0, air: 50, d: 0 }, { ...EX, a0: 30, a1: 40, x: 296, air: 0, d: 0.45 },
    { ...QS, a0: 20, a1: 30, d: 0.14, cap: '…y en cuanto toca el suelo, salta lo más alto posible' }, ...jump({ a0: 150, a1: 160 }, 55),
    { ...ST, ...AD, x: 470, d: 0, cap: 'Tuck jump: 10 s seguidos, rodillas al pecho' }, { ...ST, ...AD, d: 0.6 },
    ...[0, 1].flatMap(() => [{ ...QS, a0: -30, a1: -20, d: 0.22 }, { ...EX, a0: 60, a1: 70, d: 0.14 }, { t: 10, l0: 110, l1: -15, l2: 50, a0: 70, a1: 80, air: 55, d: 0.3 }, { ...EX, ...AD, air: 0, d: 0.3 }]),
    { ...ST, ...AD, d: 0.5, cap: 'Graba de frente y de lado' }] },
  rts: { kind: 'stick', props: [{ k: 'tape', x0: 180, px: 80, n: 3 }], f: [
    { ...ST, ...HI, ...SL, x: 172, d: 0, cap: 'De pie sobre la pierna que vas a evaluar' }, { ...ST, ...HI, ...SL, d: 0.8 },
    { ...SQ2, ...HI, ...SL, d: 0.45, cap: 'Salta lo más lejos posible con una pierna' }, { ...EX, ...HI, ...SL, x: 196, d: 0.2 },
    { t: 15, l0: 35, l1: 15, l2: 60, ...HI, ...SL, x: 285, air: 40, d: 0.35 }, { ...EX, ...HI, ...SL, x: 336, air: 0, d: 0.3 },
    { ...SQ2, ...HI, ...SL, x: 340, d: 0.18, cap: 'Aguanta el aterrizaje 2 s sin perder el equilibrio' }, { ...SQ2, ...HI, ...SL, d: 1.6 },
    { ...ST, ...HI, ...SL, d: 0.5, cap: '2 intentos válidos por pierna; empieza por la sana' }] },
  fv: { kind: 'stick', f: [[0, 6, 58], [20, 16, 38], [40, 22, 20]].flatMap(([kg, pl, air], i) => [
    { ...ST, ...BAR, plate: pl, d: i ? 0.4 : 0, cap: `Carga extra: ${kg} kg` }, { ...ST, ...BAR, d: 0.5 }, { ...SQ, ...BAR, d: 0.8, cap: 'Baja a 90°, quieto 2 s…' }, { ...SQ, ...BAR, d: 0.8 },
    ...jump(BAR, air, '…y salta sin rebote')]).concat([{ ...ST, ...BAR, d: 0.8, cap: 'Con más carga se salta menos: la app usa el mejor salto de cada carga' }]) },
  vbt: { kind: 'stick', f: [{ ...ST, ...BAR, plate: 22, x: 300, d: 0, cap: 'Cámara de lado: que se vea el disco entero' }, { ...ST, ...BAR, d: 1.2 },
    { ...SQ, ...BAR, d: 0.9, cap: 'Baja controlado…' }, { ...ST, ...BAR, d: 0.42, cap: '…y sube lo más rápido posible' }, { ...ST, ...BAR, d: 1.2, cap: 'Marca el inicio y el final de la subida' }],
    over: (g, t, P, f) => stroke(g, [[f.sho[0] + 36, 140], [f.sho[0] + 36, 200]], '#3b4c47', 2, [4, 4]) },
  vbtset: { kind: 'stick', f: [{ ...ST, ...BAR, plate: 22, x: 300, d: 0, cap: 'Graba la serie completa' }, { ...ST, ...BAR, d: 0.8 },
    ...reps([[0.42, 'Rep 1: 0,82 m/s'], [0.48, 'Rep 2: 0,76 m/s'], [0.56, 'Rep 3: 0,68 m/s'], [0.68, 'Rep 4: 0,61 m/s']]), { ...ST, ...BAR, d: 1.2, cap: 'Pérdida de velocidad: 26 %' }] },
  rm: { kind: 'stick', f: [{ ...ST, ...BAR, plate: 22, x: 300, d: 0, cap: 'Carga con la que hagas entre 3 y 10 repeticiones' }, { ...ST, ...BAR, d: 0.8 },
    ...reps([[0.5, 'Rep 1'], [0.55, 'Rep 2'], [0.6, 'Rep 3'], [0.7, 'Rep 4'], [0.85, 'Rep 5'], [1.1, 'Rep 6: la última con buena técnica']]), { ...ST, ...BAR, d: 1.2, cap: 'Escribe el peso y las repeticiones' }] },
  asym: { kind: 'stick', f: [{ ...ST, ...HI, ...SL, d: 0, cap: 'CMJ a una pierna: pierna cercana' }, { ...ST, ...HI, ...SL, d: 0.7 },
    { ...SQ2, ...HI, ...SL, d: 0.4 }, ...jump({ ...HI, ...SL }, 40), { ...ST, ...HI, ...SL, d: 0.6, cap: 'Resultado: 18 cm' },
    { ...onR(ST), ...HI, d: 0.5, cap: 'Ahora la otra pierna' }, { ...onR(SQ2), ...HI, d: 0.4 }, { ...onR(EX), ...HI, d: 0.22 }, { ...onR(EX), ...HI, air: 32, d: 0.34 }, { ...onR(EX), ...HI, air: 0, d: 0.34 }, { ...onR(QS), ...HI, d: 0.22 },
    { ...onR(ST), ...HI, d: 0.6, cap: 'Resultado: 15 cm → asimetría del 17 %' }], hold: 1.6 },
  mob: { kind: 'stick', props: [{ k: 'wall', x: 400 }], f: (() => {
    const base = { t: 5, l0: 40, l1: -10, l2: 90, r0: -28, r1: -35, r2: 62, ...HI, gl: 1 }, lean = { t: 10, l0: 55, l1: -38, l2: 90, r0: -40, r1: -75, r2: 40, ...HI };
    return [{ ...base, x: 354, d: 0, cap: 'Descalzo, con el pie de delante cerca de la pared' }, { ...base, d: 0.8 },
      { ...lean, x: 366, d: 0.9, cap: 'Lleva la rodilla a tocar la pared sin levantar el talón' }, { ...lean, d: 0.6 }, { ...base, x: 354, d: 0.6 },
      { ...base, x: 342, d: 0.6, cap: 'Aleja el pie poco a poco y repite' }, { ...lean, x: 354, d: 0.9 }, { ...lean, d: 0.3, cap: 'Mide del dedo gordo a la pared' }];
  })(), hold: 1.8, over: (g, t, P, f) => { if (t > 5.4) arrowH(g, f.L[3][0], 400, GY + 30, '8 cm'); } },
  grip: { kind: 'stick', f: [{ ...ST, a0: 14, a1: 14, d: 0, cap: 'De pie, con el brazo estirado y sin tocar el cuerpo' }, { ...ST, a0: 14, a1: 14, d: 1.5, cap: 'Aprieta al máximo 2–3 s' },
    { ...ST, a0: 14, a1: 14, d: 2.5, cap: '2 intentos por mano; se anota el mejor' }, { ...ST, a0: 14, a1: 14, d: 1.6 }], hold: 0,
    over: (g, t, P, f) => { const h = f.A[2], on = t > 1.5 && t < 4; g.fillStyle = C_PROP; g.fillRect(h[0] - 7, h[1] - 6, 14, 28); g.strokeStyle = on ? C_ACC : '#8a9a94'; g.lineWidth = 2; g.strokeRect(h[0] - 7, h[1] - 6, 14, 28);
      const v = t < 1.5 ? 0 : Math.min(1, (t - 1.5) / 1.2); g.fillStyle = C_LINE; g.fillRect(430, 120, 160, 14); g.fillStyle = C_ACC; g.fillRect(430, 120, 160 * v, 14); txt(g, Math.round(42 * v) + ' kg', 510, 100, { size: 22, col: C_TX, w: 700 }); } },
  stride: { kind: 'stick', run: 1, f: runFrames(18).map((k, i) => i === 0 ? { ...k, cap: 'Graba de lado la zona de máxima velocidad' } : i === 6 ? { ...k, cap: 'Marca cada apoyo: el frame en que el pie toca el suelo' } : k)
    .concat([{ ...runFrames(18)[17], d: 0.6, cap: 'Escribe la distancia entre el primer y el último apoyo' }]), hold: 1.4 },
  gct: { kind: 'stick', run: 1, f: runFrames(18).map((k, i) => i === 0 ? { ...k, cap: 'Graba de lado en cámara lenta (120 fps o más)' } : i === 6 ? { ...k, cap: 'En cada paso: primer y último frame con el pie en el suelo' } : k)
    .concat([{ ...runFrames(18)[17], d: 0.6, cap: 'Contacto = despegue − apoyo' }]), hold: 1.4 },
  sprint: { kind: 'field', cam: [15, -14], camTo: [0, 1, 2, 3, 4],
    cones: [[0, 0, '0 m', 0.6, ''], [5, 0, '5 m', 1.65, '1,05 s'], [10, 0, '10 m', 2.4, '1,80 s'], [20, 0, '20 m', 3.7, '3,10 s'], [30, 0, '30 m', 4.9, '4,30 s'], [5, 4], [10, 4], [20, 4], [30, 4]],
    path: [[0, 0, 0.6], [5, 0, 1.65], [10, 0, 2.4], [20, 0, 3.7], [30, 0, 4.9], [34, 0, 5.3]],
    caps: [[0, 'Conos a cada distancia y su pareja al otro lado'], [0.6, 'Salida parada: corre al máximo hasta pasar el último cono'], [5.3, 'Cámara lejos y a mitad del recorrido: marca cuando la cadera cruza cada cono']], hold: 2 },
  flying: { kind: 'field', zones: [[30, 40, 'zona cronometrada']], cones: [[0, 0, 'Inicio'], [30, 0, '30 m'], [40, 0, '40 m', 4.4, '1,05 s']],
    path: [[0, 0, 0.4], [30, 0, 3.6], [40, 0, 4.4], [46, 0, 4.9]],
    caps: [[0, 'Acelera 20–30 m antes de la zona'], [3.6, 'Cruza los 10 m a máxima velocidad'], [4.6, 'Marca cuando la cadera cruza cada cono']], hold: 1.6 },
  '505': { kind: 'field', zones: [[10, 15, '5 m']], lines: [[10, -2, 10, 2, '', C_ACC], [15, -2, 15, 2, '', C_MUT]],
    cones: [[0, 0, 'Salida'], [10, 0, 'Cronometraje', 3.9, '2,35 s'], [15, 0, 'Giro']],
    path: [[0, 0, 0.5], [10, 0, 2.2], [15, 0, 2.9], [15, 0, 3.12], [10, 0, 3.9], [5, 0, 4.5]],
    caps: [[0, 'Sale 10 m antes de la línea de cronometraje'], [2.2, 'Pisa la línea de giro y gira 180°'], [3.2, 'Se cronometran solo los 5 m de ida y los 5 de vuelta'], [4.5, 'Haz 2 intentos girando con cada pierna']], hold: 1.6 },
  T: { kind: 'field', cones: [[0, 0, 'A · salida', null, null, 20], [0, 10, 'B'], [-5, 10, 'C'], [5, 10, 'D']],
    path: [[0, 0, 0.5], [0, 10, 2.1], [-5, 10, 3.2], [5, 10, 5.1], [0, 10, 6.1], [0, 0, 7.7]],
    caps: [[0, 'Sprint al frente hasta B y toca el cono'], [2.1, 'De lado, sin cruzar los pies, hasta C'], [3.2, 'De lado 10 m hasta D'], [5.1, 'De lado de vuelta a B'], [6.1, 'De espaldas hasta A']], hold: 1.2 },
  illinois: { kind: 'field', cones: [[0, 0, 'Salida', null, null, 20], [0, 10], [5, 0, 'Llegada', null, null, 20], [5, 10], [2.5, 0], [2.5, 3.33], [2.5, 6.67], [2.5, 10]],
    path: timed([[0, 0], [0, 10], [2.5, -0.6], [3.2, 1.65], [1.8, 5], [3.2, 8.35], [2.5, 10.6], [1.8, 8.35], [3.2, 5], [1.8, 1.65], [2.5, -0.6], [5, 10], [5, 0]], 8),
    caps: [[0, 'Sale tumbado boca abajo: se levanta y corre 10 m'], [2, 'Zigzag entre los conos centrales, ida y vuelta'], [7.2, 'Últimos 10 m, gira y cruza la llegada']] },
  nav: { kind: 'field', beep: true, lines: [[0, -3, 0, 3, '', C_ACC], [20, -3, 20, 3, '', C_ACC]], cones: [[0, -3, 'Línea', null, null, -16], [20, -3, '20 m', null, null, -16]],
    path: (() => { const p = [[0, 0, 0.5]]; let t = 0.5; [1.5, 1.5, 1.4, 1.4, 1.3, 1.3, 1.2, 1.2].forEach((d, i) => { t += d; p.push([i % 2 ? 0 : 20, 0, t]); }); p.push([17, 0, t + 1.2, 'w']); return p; })(),
    hud: t => 'Etapa ' + (t < 3.5 ? 1 : t < 6.3 ? 2 : t < 8.9 ? 3 : 4),
    caps: [[0, 'Ida y vuelta entre dos líneas a 20 m'], [2, 'Pisa la línea antes de que suene el pitido'], [5, 'Cada minuto, un poco más rápido'], [11.2, 'Dos pitidos sin llegar: fin. Anota la última etapa']], hold: 1.6 },
  ift: { kind: 'field', zones: [[-3, 0], [17, 23], [40, 43]], lines: [[0, -3, 0, 3, '', C_ACC], [20, -3, 20, 3, '', C_MUT, [6, 6]], [40, -3, 40, 3, '', C_ACC]],
    cones: [[0, -3, '0 m', null, null, -16], [20, -3, '20 m', null, null, -16], [40, -3, '40 m', null, null, -16]],
    path: [[0, 0, 0.4], [40, 0, 1.8], [0, 0, 3.2], [3, 0, 3.4], [3, 0, 3.4, 'w'], [8, 0, 4.9, 'w'], [8, 0, 4.9], [40, 0, 6.0], [0, 0, 7.3], [6, 0, 7.6]],
    caps: [[0, '30 s de ida y vuelta en 40 m al ritmo de los pitidos'], [3.4, '15 s caminando hasta la siguiente línea'], [4.9, 'Cada etapa, 0,5 km/h más rápido'], [7.6, 'Fin: no llega a la zona de 3 m tres veces. Anota la VIFT']], hold: 1.6 },
  rast: { kind: 'field', lines: [[0, -3, 0, 3, '', C_ACC], [35, -3, 35, 3, '', C_ACC]], cones: [[0, -3, '0 m', null, null, -16], [35, -3, '35 m', null, null, -16]],
    path: (() => { const p = [[0, 0, 0.4]]; let t = 0.4; for (let i = 0; i < 6; i++) { t += 1.2 + i * 0.06; p.push([i % 2 ? 0 : 35, 0, t]); if (i < 5) { t += 0.8; p.push([i % 2 ? 0 : 35, 0, t, 'w']); } } return p; })(),
    hud: t => { const k = Math.min(5, Math.floor((t - 0.4) / 2.15)); return t < 0.4 ? '' : ((t - 0.4) % 2.15 > 1.2 + k * 0.06 && k < 5 ? 'Pausa 10 s' : `Sprint ${k + 1} de 6`); },
    caps: [[0, '6 sprints de 35 m al máximo'], [1.6, 'Solo 10 s de pausa entre sprints'], [12.5, 'Escribe los 6 tiempos']], hold: 1.4 },
  cooper: { kind: 'field', track: stadium(1), cones: Array.from({ length: 8 }, (_, i) => stadium(1)[i * 6]), path: timed(stadium(2), 100, 0.4),
    hud: t => { const s = Math.max(0, Math.min(720, Math.round((t - 0.4) / 8 * 720))); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; },
    caps: [[0, 'Corre la mayor distancia posible en 12 minutos'], [3, 'Conos cada 50 m para saber dónde acabó'], [7.6, 'Al final, anota los metros recorridos']], hold: 1.6 },
  ybal: { kind: 'field', lines: [[0, 0, 0, 90, '', C_LINE], [0, 0, -64, -64, '', C_LINE], [0, 0, 64, -64, '', C_LINE]],
    cones: [[0, 0, 'Pie de apoyo', null, null, 22], [0, 90, 'Anterior'], [-64, -64, 'Posteromedial', null, null, 20], [64, -64, 'Posterolateral', null, null, 20]],
    path: timed([[0, 0], [0, 74], [0, 0], [-50, -50], [0, 0], [53, -53], [0, 0]], 70),
    hud: (t, p) => Math.round(Math.hypot(p[0], p[1])) + ' cm',
    caps: [[0, 'Sobre una pierna, manos en la cintura'], [0.5, 'Empuja con el otro pie lo más lejos posible'], [2.6, 'En las 3 direcciones, rozando el suelo'], [6.2, 'Mejor de 3 intentos por dirección']], hold: 1.4 },
  body: { dur: 9.6, cap: t => ['Cuello: justo por debajo de la nuez', 'Cintura: hombres en el ombligo; mujeres en la parte más estrecha', 'Cadera (solo mujeres): la parte más ancha'][Math.min(2, Math.floor(t / 3.2))],
    draw(g, t) {
      bg(g); const i = Math.min(2, Math.floor(t / 3.2)), fill = '#2a3a35';
      g.fillStyle = fill; g.beginPath(); g.moveTo(268, 128); g.lineTo(372, 128); g.lineTo(356, 206); g.lineTo(374, 250); g.lineTo(266, 250); g.lineTo(284, 206); g.closePath(); g.fill();
      g.fillRect(310, 100, 20, 30); g.fillRect(278, 248, 34, GY - 248); g.fillRect(328, 248, 34, GY - 248);
      stroke(g, [[270, 134], [246, 250]], fill, 18); stroke(g, [[370, 134], [394, 250]], fill, 18);
      g.fillStyle = C_TX; g.beginPath(); g.arc(320, 78, 24, 0, 7); g.fill();
      const Y = [116, 206, 240], RX = [16, 40, 56]; g.strokeStyle = C_ACC; g.lineWidth = 4; g.setLineDash([8, 5]); g.beginPath(); g.ellipse(320, Y[i], RX[i], 7, 0, 0, 7); g.stroke(); g.setLineDash([]);
      stroke(g, [[320 + RX[i] + 6, Y[i]], [460, Y[i]]], C_ACC, 2); txt(g, ['Cuello', 'Cintura', 'Cadera'][i], 470, Y[i], { col: C_ACC, size: 18, al: 'left' });
      txt(g, 'Cinta flexible, sin apretar · mide 2 veces', AW / 2, 334, { size: 13 });
    } },
  mat: { dur: 8.4, cap: t => t < 4.2 ? 'Estatura: descalzo, de espaldas a la pared' : 'Talla sentado: en un banco, espalda recta; resta la altura del banco',
    draw(g, t) {
      bg(g); g.fillStyle = C_PROP; g.fillRect(236, 60, 14, GY - 60);
      if (t < 4.2) { const f = figPts({ ...ST, a0: 2, a1: 6, b0: 2, b1: 6, r0: 0, r1: 0, r2: 90 }, 270, GY - 92); drawFig(g, f, {}); arrowV(g, 360, GY, f.head[1] - 12, 'Estatura'); }
      else { g.fillStyle = C_PROP; g.fillRect(252, GY - 50, 70, 50); const P = { t: 0, l0: 90, l1: 0, l2: 90, r0: 90, r1: 0, r2: 90, a0: 30, a1: 80, b0: 30, b1: 80 }, f = figPts(P, 270, GY - 54); drawFig(g, f, P);
        arrowV(g, 360, GY - 50, f.head[1] - 12, 'Talla sentado'); txt(g, 'banco', 287, GY - 25, { size: 12, col: C_TX }); }
    } },
  hr: { kind: 'slides', pulse: 1, steps: [['Al despertar', 'Tumbado y tranquilo 1–2 minutos, antes de levantarte.'], ['Mide el pulso', 'Con pulsómetro, reloj o contando 60 s en la muñeca.'], ['Anota la más baja', 'Escríbela en «FC en reposo». La máxima sale del final de un test máximo.']] },
  hrv: { kind: 'slides', pulse: 1, steps: [['Cada mañana', 'Al despertar, después de ir al baño.'], ['Misma posición', 'Tumbado o sentado, siempre igual, respirando normal.'], ['Mide 1–5 minutos', 'Con banda de pecho o una app validada.'], ['Anota el rMSSD', 'La app lo compara con tus últimos días.']] },
  sweat: { kind: 'slides', steps: [['Pésate antes', 'Con poca ropa y seco.'], ['Entrena y apunta', 'Todo lo que bebes y, si vas al baño, la orina.'], ['Pésate después', 'Sécate el sudor y usa la misma ropa.'], ['Escríbelo', 'La app calcula cuánto sudas por hora.']] },
  wellness: { kind: 'slides', steps: [['Al despertar', 'Cada día, antes de entrenar.'], ['5 preguntas', 'Sueño, energía, dolor muscular, estrés y ánimo, de 1 a 5.'], ['Con sinceridad', 'No hay respuestas buenas ni malas.']] },
  rpe: { kind: 'slides', steps: [['30 min después', 'Cuando acaba la sesión, espera unos 30 minutos.'], ['Pregunta', '«¿Qué tan dura fue la sesión?», de 1 a 10.'], ['Duración', 'Minutos de toda la sesión, calentamiento incluido.'], ['Carga', 'Minutos × RPE. Por ejemplo, 60 × 6 = 360.']] },
};
const ANIM_KIND = { stick: stickScene, field: fieldScene, slides: slideScene };
function animStart(el) {
  if (el._run) return;
  const cap = el.querySelector('.acap'), btn = el.querySelector('.ap'), bar = el.querySelector('.abar i'), c = el.querySelector('canvas');
  let S, g;
  try { const spec = ANIM[el.dataset.k]; S = spec._s ??= spec.draw ? spec : ANIM_KIND[spec.kind](spec); } catch (e) { cap.textContent = 'No se pudo preparar la animación.'; console.error(e); return; }
  // tamaño según lo que ocupa en pantalla (no 1280 × 720 fijo): los teléfonos limitan la memoria total de los lienzos
  const fit = () => { const w = Math.round(Math.min(2, devicePixelRatio || 1) * (c.clientWidth || 320)); if (c.width !== w) { c.width = w; c.height = Math.round(w * AH / AW); } g = c.getContext('2d'); if (!g) throw new Error('sin lienzo'); g.setTransform(w / AW, 0, 0, w / AW, 0, 0); };
  let t = Math.max(0, el._t || 0), last = performance.now(); el._run = true;
  const frame = () => { fit(); S.draw(g, t); bar.style.width = (t / S.dur * 100).toFixed(1) + '%'; const tx = S.cap(t); if (cap.textContent !== tx) cap.textContent = tx; };
  const stop = () => { el._run = false; el._t = t; c.width = c.height = 0; };   // libera la memoria del lienzo al cerrar la guía
  const tick = now => {
    if (!el.isConnected || !el.closest('details')?.open) return stop();
    if (!el._pause) t = (t + Math.max(0, Math.min(0.1, (now - last) / 1000))) % S.dur; last = now;   // el reloj de rAF puede ir por detrás de performance.now()
    try { frame(); } catch (e) { stop(); cap.textContent = 'No se pudo dibujar la animación en este teléfono.'; console.error(e); return; }
    requestAnimationFrame(tick);
  };
  btn.onclick = c.onclick = () => { el._pause = !el._pause; btn.textContent = el._pause ? '▶' : '❚❚'; btn.setAttribute('aria-label', el._pause ? 'Reproducir' : 'Pausar'); };
  try { frame(); } catch (e) { stop(); cap.textContent = 'No se pudo dibujar la animación en este teléfono.'; console.error(e); return; }
  requestAnimationFrame(tick);
}

return { ANIM, animStart };
})();
const guideHTML = (g, k) => `<details class="guide"><summary>Cómo hacer el test</summary>${ANIM[k] ? `<div class="anim" data-k="${k}"><canvas role="img" aria-label="Animación de cómo hacer el test"></canvas><div class="actl"><button class="ap" aria-label="Pausar">❚❚</button><div class="abar"><i></i></div></div><p class="acap"></p></div>` : ''}${GV[k] ? `<button class="ytb" data-id="${GV[k]}">▶ Ver un vídeo real (YouTube)</button>` : ''}${GQ[k] ? `<a class="vid" href="https://www.youtube.com/results?search_query=${encodeURIComponent(GQ[k])}" target="_blank" rel="noopener">Más vídeos en YouTube ›</a>` : ''}${g.mat ? `<p><b>Material:</b> ${g.mat}</p>` : ''}<ol>${g.pasos.map(x => `<li>${x}</li>`).join('')}</ol>`
  + `<p><b>Para meter los datos en Ímpetu:</b> ${g.app}</p>${g.ojo ? `<p class="mut"><b>Ojo:</b> ${g.ojo}</p>` : ''}</details>`;
$$('.card > h2:first-child').forEach(h => { const k = GUIDE_CARD[(h.querySelector('.n') ? h.textContent.slice(1) : h.textContent).trim()]; if (GUIDE[k]) h.insertAdjacentHTML('afterend', guideHTML(GUIDE[k], k)); });
// al abrir una guía arranca su animación; el vídeo de YouTube solo si se pide
document.addEventListener('toggle', e => { const a = e.target.classList?.contains('guide') && e.target.open && e.target.querySelector('.anim'); if (a) animStart(a); }, true);
document.addEventListener('click', e => {
  const b = e.target.closest('.ytb'); if (!b) return;
  b.outerHTML = `<div class="yt on">${navigator.onLine ? `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.id}?rel=0&autoplay=1" title="Vídeo de ejemplo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : '<span>Necesitas internet para ver el vídeo</span>'}</div>`;
});
function showGuideV() { const k = mode === 'jump' ? $('#type').value : sTest(); $('#guideV').innerHTML = GUIDE[k] ? guideHTML(GUIDE[k], k) : ''; }
$('#type').addEventListener('change', showGuideV); $('#sTest').addEventListener('change', showGuideV);
$$('nav button').forEach(b => b.addEventListener('click', showGuideV));

// ---------- índice de herramientas: una a la vez, por categorías y con buscador ----------
const TOOL_CATS = [
  ['Atleta y salud', ['Composición corporal', 'Somatotipo', 'Bienestar diario', 'Molestias semanales', 'Ciclo menstrual', 'Energía y nutrición diaria', 'Energía disponible', 'Maduración', 'Carga sana en jóvenes', 'Tasa de sudoración', 'Variabilidad de la frecuencia', 'Sueño, pulso y VFC del reloj', 'Enfermedades', 'Registro de lesiones', 'Salud antes de entrenar']],
  ['Fuerza y potencia', ['Fuerza máxima', 'Fuerza relativa', 'Índices de salto', 'Saltos en un video de partido', 'Salto horizontal', 'Lanzamiento de disco', 'Prensión manual', 'Calculadora de discos']],
  ['Velocidad y resistencia', ['Zonas de frecuencia', 'Test de Cooper', 'Ritmo, velocidad', 'Course Navette', '30-15 IFT', 'Intervalos según velocidad', 'Test RAST', 'Test Bronco', 'Tiempo de reacción']],
  ['Movimiento y vuelta al deporte', ['Vídeos para el entrenador', 'Valoración del aterrizaje', 'Vuelta al deporte', 'Y-Balance', 'Movilidad', 'Copenhagen y puente', 'Calentamiento preventivo']],
  ['Planificación y carga', ['Carga de entrenamiento', 'Carga por RPE', 'Planificador semanal', 'Calendario de temporada', 'Plantillas de rutinas', 'Recordatorios', 'Día de competición', 'Recuperación con evidencia', 'Calor y altitud', 'Importar actividades del reloj']],
  ['Durante la sesión', ['Temporizador de intervalos', 'Pitidos para tests', 'Metrónomo', 'Estadísticas de partido']],
  ['Datos y referencias', ['Valores de referencia', 'Validación de la cámara', 'Copia de seguridad', 'Importar desde planilla']]];
const NO_ATH = ['Planificación y carga', 'Durante la sesión', 'Datos y referencias'];   // no usan peso, estatura ni edad
const nrm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const h2txt = h => [...h.childNodes].filter(n => !n.classList?.contains('n') && !n.classList?.contains('st')).map(n => n.textContent).join('').trim();
const TOOLS = [...$$('main section.card')].filter(c => c.closest('[data-show]')?.dataset.show.split(' ').includes('tools') && !['toolHub', 'toolAth'].includes(c.id) && c.querySelector('h2'))
  .map(c => { const t = h2txt(c.querySelector('h2')), cat = TOOL_CATS.find(([, ts]) => ts.some(x => t.startsWith(x)))?.[0] ?? 'Otras'; return { c, t, cat, q: nrm(t + ' ' + cat + ' ' + c.textContent) }; });
let toolSel = null;
function toolView() {
  if (mode !== 'tools') return;
  $('#toolHub').classList.toggle('hide', !!toolSel); $('#toolBack').classList.toggle('hide', !toolSel);
  $('#toolAth').classList.toggle('hide', !toolSel || NO_ATH.includes(toolSel.cat));
  TOOLS.forEach(x => x.c.classList.toggle('hide', x !== toolSel));
}
function toolOpen(x, push = true) {
  toolSel = x; if (x && push) history.pushState({ tool: 1 }, '');
  toolView(); scrollTo({ top: 0 });
}
const TOOL_D = {   // ícono y para qué sirve cada herramienta (por el comienzo de su título)
  'Composición corporal': ['atleta', 'IMC y % de grasa con cinta métrica (método de la Marina).'],
  'Somatotipo': ['atleta', 'Forma del cuerpo: endo, meso y ectomorfia.'],
  'Bienestar diario': ['corazon', 'Sueño, energía y otras sensaciones, cada mañana.'],
  'Molestias semanales': ['curita', 'Cuestionario OSTRC de molestias y lesiones.'],
  'Salud antes de entrenar': ['escudo', 'Cuestionario tipo PAR-Q: ¿puede empezar a entrenar con seguridad?'],
  'Ciclo menstrual': ['luna', 'Fases del ciclo y síntomas, solo en este teléfono.'],
  'Energía y nutrición diaria': ['fuego', 'Calorías y macronutrientes según el entrenamiento.'],
  'Energía disponible': ['fuego', 'Si come lo suficiente para lo que entrena (REDs).'],
  'Maduración': ['sube', 'Pico de crecimiento y edad biológica en jóvenes.'],
  'Carga sana en jóvenes': ['escudo', 'Horas de deporte frente a la edad, juego libre y especialización.'],
  'Tasa de sudoración': ['matraz', 'Cuánto líquido pierde y cuánto beber.'],
  'Variabilidad de la frecuencia': ['corazon', 'VFC de la mañana para ver la recuperación.'],
  'Enfermedades': ['corazon', 'Resfriados, fiebre o estómago: cuándo descansar y cómo volver.'],
  'Registro de lesiones': ['curita', 'Lesiones, días de baja y vuelta al entrenamiento.'],
  'Fuerza máxima': ['pesa', '1RM estimado a partir de repeticiones.'],
  'Fuerza relativa': ['pesa', 'Puntaje DOTS para comparar atletas de distinto peso.'],
  'Índices de salto': ['rayo', 'Índice de elasticidad: el CMJ frente al SJ.'],
  'Saltos en un video de partido': ['camara', 'Cuenta y mide los saltos de un partido grabado.'],
  'Salto horizontal': ['flecha', 'Salto a pies juntos y triple salto, con su asimetría.'],
  'Lanzamiento de disco': ['diana', 'Distancia y precisión de revés y de derecho.'],
  'Prensión manual': ['mano', 'Fuerza de agarre con dinamómetro y batería ALPHA.'],
  'Calculadora de discos': ['pesa', 'Qué discos poner en la barra.'],
  'Zonas de frecuencia': ['corazon', 'Zonas de pulso a partir de la máxima y la de reposo.'],
  'Test de Cooper': ['correr', 'Distancia en 12 minutos y VO₂máx estimado.'],
  'Ritmo, velocidad': ['reloj', 'Pasa de ritmo a velocidad y predice tiempos.'],
  'Course Navette': ['correr', 'Test de ida y vuelta de 20 m y VO₂máx.'],
  '30-15 IFT': ['correr', 'Test intermitente y velocidad para series.'],
  'Intervalos según velocidad': ['diana', 'Distancias de cada serie según su velocidad.'],
  'Test RAST': ['rayo', 'Sprints repetidos: potencia y fatiga.'],
  'Test Bronco': ['correr', '1200 m de ida y vuelta: resistencia intermitente.'],
  'Tiempo de reacción': ['toque', 'Toca la pantalla al ver la señal.'],
  'Valoración del aterrizaje': ['alerta', 'LESS y Tuck Jump: riesgo al caer de un salto.'],
  'Vuelta al deporte': ['bandera', 'Fases tras una lesión, conmoción en 6 pasos y carga para volver.'],
  'Y-Balance': ['brujula', 'Equilibrio y alcance en tres direcciones.'],
  'Movilidad': ['expandir', 'Tobillo y elevación de pierna recta, a cada lado.'],
  'Copenhagen y puente': ['curita', 'Aductores e isquios de cada lado, para prevenir lesiones.'],
  'Calentamiento preventivo': ['fuego', 'Programa basado en el FIFA 11+ para prevenir lesiones.'],
  'Carga de entrenamiento': ['prog', 'Registra cada sesión con su duración y esfuerzo (RPE).'],
  'Carga por RPE': ['pesa', 'Peso de cada serie según el RPE y las repeticiones.'],
  'Planificador semanal': ['cal', 'Sesiones de la semana con su carga prevista.'],
  'Calendario de temporada': ['cal', 'Fases, partidos y competiciones del año.'],
  'Plantillas de rutinas': ['nota', 'Ejercicios, series y cargas según el 1RM.'],
  'Recordatorios': ['reloj', 'Avisos al teléfono: plan, vídeos, lesiones, bienestar y el recordatorio diario.'],
  'Día de competición': ['trofeo', 'Comida, líquidos, cafeína y maleta del día.'],
  'Sueño, pulso y VFC del reloj': ['luna', 'Trae de Health Connect el sueño, el pulso en reposo y la VFC.'],
  'Vídeos para el entrenador': ['video', 'El atleta envía un vídeo y el entrenador lo comenta en el segundo exacto.'],
  'Recuperación con evidencia': ['luna', 'Sueño, siesta, agua fría, masaje y compresión: qué funciona y cuándo.'],
  'Calor y altitud': ['sol', 'Riesgo por calor, aclimatación y viajes entre la altura y la costa.'],
  'Importar actividades del reloj': ['descargar', 'Trae actividades .gpx de Strava, Garmin u otras apps.'],
  'Temporizador de intervalos': ['reloj', 'Trabajo y descanso con avisos de sonido.'],
  'Pitidos para tests': ['mic', 'Course Navette, Yo-Yo y 30-15 IFT con sus pitidos.'],
  'Metrónomo': ['reloj', 'Marca el ritmo de pasos o repeticiones.'],
  'Estadísticas de partido': ['nota', 'Anota saques, recepciones y ataques del partido.'],
  'Valores de referencia': ['medalla', 'Niveles orientativos para cada prueba.'],
  'Validación de la cámara': ['camara', 'Compara la cámara con una plataforma u otra referencia.'],
  'Copia de seguridad': ['descargar', 'Guarda o recupera todos los datos.'],
  'Importar desde planilla': ['descargar', 'Trae atletas y marcas desde Excel o Google Sheets.'] };
const toolD = t => Object.entries(TOOL_D).find(([k]) => t.startsWith(k))?.[1] ?? ['engranaje', ''];
const toolBtn = (i, t) => { const [ic, d] = i === 'sci' ? ['matraz', 'Los estudios en los que se basa cada cálculo.'] : toolD(t); return `<button data-tool="${i}"><span class="ico"><svg class="ic"><use href="#i-${ic}"/></svg></span><span><b>${esc(t)}</b>${d ? `<small>${d}</small>` : ''}</span><svg class="ic chev"><use href="#i-chev"/></svg></button>`; };
function toolUsadas() { try { const v = JSON.parse(localStorage.getItem('saltolab_toolrec') || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 4) : []; } catch { return []; } }
function toolUsada(t) { localStorage.setItem('saltolab_toolrec', JSON.stringify([t, ...toolUsadas().filter(x => x !== t)].slice(0, 4))); }
function renderToolHub() {
  const q = nrm($('#toolQ').value.trim()), sk = hubSport = sportOf(athlete()), sp = SPORTS[sk];
  const fo = q ? [] : obTools();
  const rec = q ? [] : [...new Set([...fo, ...(sp ? sp.tools : [])])].map(n => TOOLS.findIndex(x => x.t.startsWith(n))).filter(i => i >= 0);
  const hit = w => !q || nrm(w).includes(q) || nrm(w).split(' ').some(x => x.startsWith(q));
  const secs = [hit('entrenador entrenar entrenamiento plan planificar periodizar periodizacion macrociclo mesociclo microciclo temporada pretemporada rutina sesion coach') && ['entreno', 'brujula', 'Entrenador', 'Qué toca hoy y cómo hacerlo, y el macrociclo de la temporada según el deporte.'],
    $('#tabbar [data-mode="nutri"]').classList.contains('hide') && hit('nutricion comida calorias dieta menu ayuno agua') && ['nutri', 'nutri', 'Nutrición', 'Calorías, comidas, menú, agua y ayuno.'],
    hit('lesiones lesion prevencion prevenir dolor esguince torcedura golpe vendaje vendar esparadrapo kinesiotape tape primeros auxilios conmocion foto') && ['lesion', 'curita', 'Lesiones', 'Qué hacer, tipos, prevención, vendajes y orientación con foto.'],
    hit('psicologia psicologo mente mental mentalidad motivacion confianza concentracion ansiedad nervios presion test perfil habilidades') && ['psico', 'mente', 'Psicología del deporte', 'Test de habilidades mentales para tus jugadores y cómo entrenar la mente.'],
    hit('postura cuerpo fotos foto evaluacion escoliosis hombros cadera rodillas asimetria simetria cintura forma somatotipo grasa espalda columna') && ['cuerpo', 'atleta', 'Evaluación con fotos', 'Postura, lado izquierdo frente al derecho y forma del cuerpo con 3 fotos.'],
    hit('comunidad red social perfil perfiles seguir seguidores amigos fotos me gusta like deportistas') && ['red', 'equipo', 'Comunidad', 'Perfiles de otros deportistas, sus marcas, fotos, me gusta y seguidores.']].filter(Boolean);
  // fichas en cuadrícula: secciones grandes arriba, «Para ti» (usadas hace poco y recomendadas) y luego cada tema sin repetir las de arriba
  const tile = (i, t) => { const [ic, d] = i === 'sci' ? ['matraz', 'Los estudios en los que se basa cada cálculo.'] : toolD(t); return `<button data-tool="${i}"><span class="ico"><svg class="ic"><use href="#i-${ic}"/></svg></span><b>${esc(t)}</b>${d ? `<small>${d}</small>` : ''}</button>`; };
  const usadas = q ? [] : toolUsadas().map(n => TOOLS.findIndex(x => x.t === n)).filter(i => i >= 0);
  const pt = [...new Set([...usadas, ...rec])].slice(0, 6), enPt = new Set(pt);
  $('#toolCats').innerHTML = (secs.length ? `<div class="tGrid secs" id="toolSecs">${secs.map(([m, ic, n, d]) => `<button data-go="${m}"><span class="ico"><svg class="ic"><use href="#i-${ic}"/></svg></span><b>${n}</b><small>${d}</small></button>`).join('')}</div>` : '')
    + (pt.length ? `<h3>${usadas.length ? 'Para ti' : fo.length ? 'Recomendado para ti' : `Recomendado para ${esc(sp.n)}`}${usadas.length ? '<small>Usadas hace poco y recomendadas</small>' : ''}</h3>${sp && rec.length ? `<p class="mut" style="margin:0 0 8px">Pruebas sugeridas: ${esc(sp.tests)}.</p>` : ''}<div class="tGrid paraTi">${pt.map(i => tile(i, TOOLS[i].t)).join('')}</div>` : '') + ([...catOrder(), 'Otras'].map(cat => {
    const xs = TOOLS.map((x, i) => [x, i]).filter(([x, i]) => x.cat === cat && !enPt.has(i) && (!q || x.q.includes(q)));
    const sci = cat === 'Datos y referencias' && (!q || nrm('ciencia estudios referencias').includes(q));
    const n = xs.length + (sci ? 1 : 0);
    return n ? `<h3>${cat}<small>${n}</small></h3><div class="tGrid">${xs.map(([x, i]) => tile(i, x.t)).join('')}${sci ? tile('sci', 'Ciencia: estudios y referencias') : ''}</div>` : '';
  }).join('') || '<p class="mut">No hay herramientas con ese nombre.</p>');
  $$('[data-go]').forEach(b => b.onclick = () => { const was = mode; setMode(b.dataset.go); tabHist.push(was); scrollTo({ top: 0 }); });
  $$('[data-tool]').forEach(b => b.onclick = () => b.dataset.tool === 'sci' ? (setMode('sci'), scrollTo({ top: 0 })) : (toolUsada(TOOLS[+b.dataset.tool].t), toolOpen(TOOLS[+b.dataset.tool])));
  if (!q) cascada($('#toolCats'));
  if (typeof asisHub === 'function') asisHub($('#toolQ').value.trim());   // asistente: acceso arriba o, con búsqueda, se le pasa la pregunta
}
$('#toolQ').addEventListener('input', renderToolHub);   // se dibuja al aplicar el perfil
$('#toolBackB').onclick = () => history.state?.tool ? history.back() : toolOpen(null);
addEventListener('popstate', () => { if (toolSel) { toolSel = null; toolView(); } });
$('#sciBack').onclick = () => { setMode('tools'); scrollTo({ top: 0 }); };

// ---------- pantallas vacías con guía: qué hacer primero cuando aún no hay datos ----------
function esCoach() { return !$('#tabbar [data-mode="cmp"]').classList.contains('hide'); }
function vIr(m) { if (m !== mode) { const was = mode; setMode(m); tabHist.push(was); } scrollTo({ top: 0 }); }
const VACIO_ACC = {
  medir: () => vIr('jump'),
  cmj: () => { vIr('jump'); const t = $('#type'); if (t && t.value !== 'CMJ' && [...t.options].some(o => o.value === 'CMJ')) { t.value = 'CMJ'; t.dispatchEvent(new Event('change')); } },
  prueba: () => { vIr('cmp'); const i = subCards('cmp').findIndex(c => c.contains($('#qsTest'))); if (i >= 0) subOpen(i); },
  atleta: () => $('#addAthlete').click(),
  bienestar: () => { vIr('tools'); const t = TOOLS.find(x => x.t.startsWith('Bienestar diario')); if (t) toolOpen(t); },
  gps: () => { vIr('gps'); $('#recOpen').click(); },
  objetivo: () => { vIr('prog'); subOpen(0); const g = $('#gTeam'), t = $('#gTarget');
    if ($('#pMsg').closest('section').classList.contains('sinDatos')) return;   // sin marcas no hay objetivo: la pantalla ya dice cómo empezar
    if (g) g.checked = true; t?.scrollIntoView({ block: 'center' }); t?.focus({ preventScroll: true }); } };
function vacio({ ic, t, p, b = [] }) { return `<span class="vIco" aria-hidden="true"><svg class="ic"><use href="#i-${ic}"/></svg></span><b>${t}</b><p>${p}</p>`
  + (b.length ? `<div class="vBtns">${b.map(([k, l], i) => `<button data-vgo="${k}"${i ? '' : ' class="mark set"'}>${l}</button>`).join('')}</div>` : ''); }
function vacioEquipo() { return esCoach() && !crew().length
  ? vacio({ ic: 'equipo', t: 'Todavía no hay atletas en el equipo', p: 'Añade a tus atletas con su peso y estatura. Cuando los midas, aquí verás quién va primero en cada prueba.', b: [['atleta', 'Añadir un atleta']] })
  : vacio({ ic: 'trofeo', t: 'Todavía no hay marcas para comparar', p: 'Mide a tus atletas o escribe los resultados de todos a la vez. Aquí verás quién va primero en cada prueba.', b: [['prueba', 'Sesión rápida de tests'], ['medir', 'Medir un salto']] }); }
// k = clave del estado vacío (o false si hay datos); html solo se arma cuando cambia
function vacioEn(card, k, html) {
  if (!card) return;
  let v = card.querySelector(':scope > .vacio');
  card.classList.toggle('sinDatos', !!k);
  if (!k) { v?.remove(); return; }
  if (v?.dataset.k === k) return;
  v?.remove(); v = document.createElement('div'); v.className = 'vacio'; v.dataset.k = k; v.innerHTML = html();
  card.querySelector('h2').after(v);
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-vgo]'); if (b) VACIO_ACC[b.dataset.vgo]?.(); });

// las fichas de un menú entran una tras otra (con «menos movimiento» no se mueve nada)
function cascada(el) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gs = el.querySelector(':scope > .tGrid') ? [...el.querySelectorAll(':scope > .tGrid')] : [el];
  let n = 0;
  gs.forEach(g => { [...g.children].forEach(c => c.style.setProperty('--i', n++)); g.classList.remove('casc'); void g.offsetWidth; g.classList.add('casc'); });
}
// ---------- «Todo el equipo»: un menú y cada bloque en su propia pantalla ----------
const SUB = {
  cmp: { n: 'Todo el equipo', d: [
  ['cal', 'Sesiones, carga, bienestar y mejor salto de cada atleta, semana a semana.'],
  ['trofeo', 'Quién va primero en cada métrica.'],
  ['compv', 'La mejor marca de cada atleta en cada prueba, en colores.'],
  ['diana', 'Metas del equipo y cuánto le falta a cada uno.'],
  ['prog', 'Alertas de bienestar, carga y lesiones de todo el equipo.'],
  ['atleta', 'Cuánto se aleja cada atleta de la media del equipo en cada prueba.'],
  ['rayo', 'Escribe el resultado de todos los atletas y guárdalo de una vez.'],
  ['reloj', 'Tiempos de llegada o de cada vuelta de varios atletas, sin video.'],
  ['ok', 'Pasa lista y guarda quién vino a cada sesión.']] },
  prog: { n: 'Progreso', d: [
    ['prog', 'Cada marca a lo largo del tiempo, con objetivos e informes en PDF.'],
    ['coment', 'Mensajes para el atleta; le llegan a su app.'],
    ['pesa', 'Carga semanal frente a la mejor marca de cada semana.']] },
  nutri: { n: 'Nutrición', d: [
    ['diana', 'Calorías y macros de hoy, agua, peso y meta.'],
    ['buscar', 'Escríbelo, díctalo, búscalo o escanea su código.'],
    ['nota', 'Menú del día o de la semana, alergias y lista de la compra.'],
    ['cal', 'Lo que comió hoy y los últimos 7 días.'],
    ['reloj', 'Ventana de ayuno con temporizador y avisos para deportistas.'],
    ['matraz', 'Qué tomar, cuánto según tu peso, qué días y qué no sirve.']] },
  lesion: { n: 'Lesiones', d: [
    ['camara', 'Responde unas preguntas y, si quieres, añade una foto.'],
    ['curita', 'Qué hacer en los primeros días y cómo volver.'],
    ['nota', 'Esguinces, roturas, tendones, fracturas y más.'],
    ['fuego', 'Lo que de verdad reduce las lesiones, con estudios.'],
    ['mano', 'Esparadrapo, venda elástica y kinesiotape.'],
    ['prog', 'Registro de lesiones, molestias y vuelta al deporte.']] } };
const subCards = m => [...$$(`.subS[data-show="${m}"]`)];
function subDato() {   // [texto, ¿alerta?] por ficha; si algo falla, la ficha queda sin dato
  const D = [];
  try {
    const C = crew(), n = C.length; if (!n) return D;
    const atl = `${n} ${n === 1 ? 'atleta' : 'atletas'}`;
    D[0] = [atl]; D[2] = [atl];
    const al = C.filter(a => athAlerts(a).some(([c]) => c === 'lv0')).length;
    D[4] = al ? [`${al} con alerta`, 1] : ['Todo bien'];
    const ses = (db.atts || []).find(x => dayKey(x.date) === dayKey(Date.now()));
    if (ses?.ids) D[8] = [`Hoy ${ses.ids.length}/${n}`];
  } catch { }
  return D;
}
function subView() {
  if (!['prog', 'cmp', 'nutri', 'lesion'].includes(mode)) return;
  const S = SUB[mode];
  const cs = subCards(mode), open = subSel != null;
  $('#subHub').classList.toggle('hide', open); $('#subBack').classList.toggle('hide', !open);
  $('#subBackB').textContent = '‹ ' + S.n; $('#subHub').setAttribute('aria-label', S.n);
  $$(`.subK[data-show="${mode}"]`).forEach(c => { c.classList.toggle('hide', open); $('#subHub').before(c); });   // lo de un vistazo va encima del menú
  cs.forEach((c, i) => c.classList.toggle('hide', i !== subSel));
  if (open) return;
  const fichas = mode === 'cmp', dato = fichas ? subDato() : [];
  $('#subHub').classList.toggle('fichas', fichas);
  $('#subHub').innerHTML = cs.map((c, i) => `<button data-sub="${i}"><span class="ico"><svg class="ic"><use href="#i-${S.d[i]?.[0] ?? 'prog'}"/></svg></span><span><b>${esc(h2txt(c.querySelector('h2')))}</b><small>${S.d[i]?.[1] ?? ''}</small></span>${dato[i] ? `<em class="fDato${dato[i][1] ? ' alerta' : ''}">${esc(dato[i][0])}</em>` : ''}<svg class="ic chev"><use href="#i-chev"/></svg></button>`).join('');
  $$('[data-sub]').forEach(b => b.onclick = () => subOpen(+b.dataset.sub));
  cascada($('#subHub'));
}
function subOpen(i, push = true) {
  subSel = i < 0 ? null : i; if (subSel != null && push) history.pushState({ sub: 1 }, '');
  subView(); if (subSel != null) { lineChart.vistas?.clear(); refresh(); } scrollTo({ top: 0 });
}
$('#subBackB').onclick = () => history.state?.sub ? history.back() : subOpen(null);
addEventListener('popstate', () => { if (subSel != null) { subSel = null; subView(); scrollTo({ top: 0 }); } });


// ---------- ciencia: temas plegables con buscador ----------
$('#sciList').insertAdjacentHTML('beforebegin', '<input type="search" id="sciQ" placeholder="Buscar un estudio o un tema…" aria-label="Buscar en ciencia" style="width:100%;margin-bottom:4px">');
$('#sciQ').addEventListener('input', () => { const q = nrm($('#sciQ').value.trim());
  $$('#sciList details').forEach(d => { const hit = !q || nrm(d.textContent).includes(q); d.classList.toggle('hide', !hit); d.open = !!q && hit; }); });

// ---------- equipos del entrenador ----------
const GRP_KEY = 'saltolab_grp';
function crew() { const g = localStorage.getItem('saltolab_grp'), s = selfId(); return (g && db.groups.some(x => x.id === g) ? db.athletes.filter(a => a.grp === g) : db.athletes).filter(a => a.id !== s); }
const shortCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(10))].map(x => A[x % 32]).join('').replace(/(.{5})(?=.)/, '$1-'); };
function renderGroups() {
  const g = localStorage.getItem(GRP_KEY), gs = db.groups;
  $('#grpSel').innerHTML = `<option value="">Todos los atletas (${db.athletes.length})</option>` + gs.map(x => `<option value="${esc(x.id)}">${esc(x.name)} (${db.athletes.filter(a => a.grp === x.id).length})</option>`).join('');
  $('#grpSel').value = gs.some(x => x.id === g) ? g : ''; $('#grpFilter').style.display = gs.length ? '' : 'none'; showGrpLogo();
  renderCoaches();
  if (db.rol) { $('#grpList').innerHTML = gs.length ? gs.map(x => `<div class="row" style="align-items:center"><span class="av">${avHtml(x.foto, x.name)}</span><span style="flex:1;min-width:0"><b>${esc(x.name)}</b><br><span class="mut" style="font-size:13px">${db.athletes.filter(a => a.grp === x.id).length} atletas</span></span></div>`).join('') : '<p class="mut">Todavía no hay equipos.</p>'; return; }
  $('#grpList').innerHTML = gs.length ? gs.map(x => `<div class="row" style="align-items:center"><button class="av" data-glogo="${esc(x.id)}" title="Logo del equipo" aria-label="Logo de ${esc(x.name)}">${avHtml(x.foto, x.name)}</button><span style="flex:1;min-width:0"><b>${esc(x.name)}</b><br><span class="mut" style="font-size:13px">${db.athletes.filter(a => a.grp === x.id).length} atletas</span>${x.sport ? `<span class="mut" style="font-size:13px"> · ${esc(SPORTS[x.sport]?.n ?? '')}</span>` : ''}</span>
    <button data-ginv="${esc(x.id)}" class="mark set">Invitar</button><button data-gsp="${esc(x.id)}">Deporte</button><button data-gren="${esc(x.id)}" aria-label="Renombrar ${esc(x.name)}"><svg class="ic"><use href="#i-editar"/></svg></button><button data-gdel="${esc(x.id)}" aria-label="Borrar ${esc(x.name)}">✕</button></div>`).join('')
    : '<p class="mut">Todavía no tienes equipos.</p>';
  $('#grpAssign').innerHTML = db.athletes.map(a => `<div class="row" style="align-items:center;margin-top:6px"><span style="flex:1">${who(a)}</span>
    <select data-gath="${esc(a.id)}" style="max-width:55%"><option value="">Sin equipo</option>${gs.map(x => `<option value="${esc(x.id)}"${a.grp === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`).join('');
  $$('[data-ginv]').forEach(b => b.onclick = () => invOpen(gs.find(x => x.id === b.dataset.ginv)));
  $$('[data-glogo]').forEach(b => b.onclick = () => grpLogo(gs.find(x => x.id === b.dataset.glogo)));
  $$('[data-gren]').forEach(b => b.onclick = async () => { const x = gs.find(y => y.id === b.dataset.gren), n = (await pedir('Nombre del equipo', x.name))?.trim();
    if (n) { x.name = n.slice(0, 40); x.u = Date.now(); persist(); renderAthletes(); refresh(); } });
  $$('[data-gsp]').forEach(b => b.onclick = async () => { const x = gs.find(y => y.id === b.dataset.gsp), v = await pickSport(`¿Qué deporte practica «${x.name}»?`, x.sport || '');
    if (v === null) return; if (v) x.sport = v; else delete x.sport; x.u = Date.now(); persist(); renderAthletes(); refresh(); $('#teamDlg').open || $('#teamDlg').showModal(); });
  $$('[data-gdel]').forEach(b => b.onclick = async () => { const x = gs.find(y => y.id === b.dataset.gdel);
    if (!await pregunta(`¿Borrar el equipo «${x.name}»? Sus atletas y sus datos no se borran: quedan «sin equipo».`)) return;
    const u = Date.now(); db.athletes.filter(a => a.grp === x.id).forEach(a => { delete a.grp; a.u = u; });
    gs.splice(gs.indexOf(x), 1); db.deleted.push({ id: x.id, kind: 'group', u });
    if (db.team) rpc('sl_invite_set', { code: db.team, grp: x.id, gname: x.name, token: null }).catch(() => {});
    persist(); renderAthletes(); refresh(); });
  $$('[data-gath]').forEach(sl => sl.onchange = () => { const a = db.athletes.find(y => y.id === sl.dataset.gath);
    if (sl.value) a.grp = sl.value; else delete a.grp; a.u = Date.now(); persist(); renderAthletes(); refresh(); });
}
async function grpLogo(x, ask = true) {
  if (ask && x.foto && !await pregunta(`¿Cambiar el logo de «${x.name}»?`)) { if (await pregunta(`¿Quitar el logo de «${x.name}»?`)) { delete x.foto; x.u = Date.now(); persist(); renderAthletes(); refresh(); } return; }
  const f = await pickPhoto(true); if (!f) return;
  x.foto = f; x.u = Date.now(); persist(); renderAthletes(); refresh(); $('#teamDlg').open || $('#teamDlg').showModal();
}
function showGrpLogo() { const g = db.groups.find(x => x.id === $('#grpSel').value); $('#grpLogo').innerHTML = g ? avHtml(g.foto, g.name) : ''; $('#grpLogo').classList.toggle('hide', !g); }
$('#grpSel').onchange = () => { localStorage.setItem(GRP_KEY, $('#grpSel').value); showGrpLogo(); refresh(); };
// equipo nuevo en una sola ventana: nombre y deporte (el logo se pone después tocando su círculo)
function pedirEquipo() {
  const run = () => new Promise(res => {
    const d = $('#msgDlg'); if (!d) return res(null);
    d.innerHTML = `<h2 class="msgTit">Nuevo equipo</h2>
      <label class="msgLab">Nombre<input id="meN" maxlength="40" autocomplete="off" placeholder="Por ejemplo «Sub-17» o «Velocidad»"></label>
      <label class="msgLab">Deporte<select id="meS"><option value="">Sin deporte</option>${Object.entries(SPORTS).map(([k, x]) => `<option value="${k}">${esc(x.n)}</option>`).join('')}</select></label>
      <p class="mut" style="margin:6px 0 0">El logo se lo pones después tocando su círculo.</p><p class="msgErr" id="meErr"></p>
      <div class="msgBtns"><button type="button" id="msgNo">Cancelar</button><button type="button" id="msgSi" class="mark set">Crear equipo</button></div>`;
    const N = d.querySelector('#meN'), S = d.querySelector('#meS'); S.value = obGet()?.sport || '';
    let hecho = false; const fin = v => { if (hecho) return; hecho = true; d.onclose = null; if (d.open) d.close(); res(v); };
    const ok = () => { const name = N.value.trim().slice(0, 40); if (!name) { d.querySelector('#meErr').textContent = msgTxt('Escribe el nombre del equipo.'); return N.focus(); } fin({ name, sport: S.value }); };
    d.querySelector('#msgSi').onclick = ok; d.querySelector('#msgNo').onclick = () => fin(null); d.onclose = () => fin(null);
    N.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
    d.showModal(); N.focus();
  });
  return MSG.q = MSG.q.then(run, run);
}
$('#grpNew').onclick = async () => { const r = await pedirEquipo(); if (!r) { $('#teamDlg').open || $('#teamDlg').showModal(); return; }
  const x = { id: uid(), name: r.name, u: Date.now(), ...(okSport(r.sport) ? { sport: r.sport } : {}) }; db.groups.push(x); persist(); renderAthletes(); refresh();
  $('#teamDlg').open || $('#teamDlg').showModal(); };

// invitación: un código por equipo; el teléfono del entrenador lo recuerda para volver a mostrarlo
const INV_KEY = 'saltolab_inv', invAll = () => JSON.parse(localStorage.getItem(INV_KEY) || '{}');
let invG = null;
async function invShow() {
  const code = invAll()[invG.id], url = location.origin + location.pathname + '#unirse=' + code;
  $('#invName').textContent = 'Invitar a ' + invG.name; $('#invCode').textContent = code;
  $('#invQr').innerHTML = '<span class="mut">Cargando QR…</span>';
  try { const qrcode = (await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm')).default, q = qrcode(0, 'M');
    q.addData(url); q.make(); $('#invQr').innerHTML = `<img alt="Código QR de la invitación" style="width:200px;height:200px;image-rendering:pixelated" src="${q.createDataURL(8, 2)}">`; }
  catch { $('#invQr').innerHTML = '<span style="color:#333;padding:12px">No se pudo crear el QR sin internet. Comparte el enlace o el código.</span>'; }
}
async function invMake() {
  const code = shortCode(); $('#invMsg').textContent = 'Creando la invitación…';
  try { await rpc('sl_invite_set', { code: db.team, grp: invG.id, gname: invG.name, token: code }); }
  catch (e) { return $('#invMsg').textContent = 'No se pudo crear (¿hay internet?): ' + e.message; }
  localStorage.setItem(INV_KEY, JSON.stringify({ ...invAll(), [invG.id]: code })); $('#invMsg').textContent = ''; invShow();
}
async function invOpen(g) {
  if (db.ro) return alert('En modo solo lectura no se pueden crear invitaciones.');
  if (!db.team) {
    if (!await pregunta('Para invitar atletas, tus datos se guardan en internet con un código privado de sincronización (solo lo tienen tus teléfonos). ¿Activarlo ahora?')) return;
    await enterTeam(newCode(), true); if (!db.team) return alert($('#teamErr').textContent || 'No se pudo activar la sincronización.');
  }
  invG = g; $('#invMsg').textContent = ''; $('#invDlg').showModal();
  invAll()[g.id] ? invShow() : invMake();
}
$('#invNew').onclick = async () => await pregunta('La invitación anterior dejará de funcionar (los atletas que ya se unieron siguen en el equipo). ¿Crear una nueva?') && invMake();
$('#invOff').onclick = async () => {
  try { await rpc('sl_invite_set', { code: db.team, grp: invG.id, gname: invG.name, token: null }); } catch (e) { return $('#invMsg').textContent = 'Error: ' + e.message; }
  const all = invAll(); delete all[invG.id]; localStorage.setItem(INV_KEY, JSON.stringify(all)); $('#invDlg').close();
};
$('#invShare').onclick = async () => {
  const code = invAll()[invG.id], url = location.origin + location.pathname + '#unirse=' + code;
  try { await navigator.share({ title: 'Ímpetu', text: `Únete al equipo ${invG.name} en Ímpetu (código ${code})`, url }); }
  catch { try { await navigator.clipboard.writeText(url); $('#invMsg').textContent = 'Enlace copiado ✓'; } catch {} }
};
$('#invClose').onclick = () => $('#invDlg').close();

// ---------- entrenadores del equipo (los ve y maneja el principal) ----------
const CO_INV = 'saltolab_coinv', coInvAll = () => { try { return JSON.parse(localStorage.getItem(CO_INV) || '{}'); } catch { return {}; } };
const cMiNombre = () => (me()?.name || auth()?.name || '').trim().slice(0, 60);
const coGrpTxt = g => !g?.length ? 'Todos los equipos' : g.map(id => db.groups.find(x => x.id === id)?.name).filter(Boolean).join(', ') || 'Equipos borrados';
const coVisto = t => { const h = (Date.now() - Date.parse(t)) / 36e5; return !isFinite(h) ? '' : h < 2 ? 'Activo hace poco' : h < 48 ? `Visto hace ${Math.round(h)} h` : `Visto hace ${Math.round(h / 24)} días`; };
let CO = null;
async function renderCoaches() {
  const box = $('#coBox'), yo = $('#coYo'); if (!box) return;
  box.classList.toggle('hide', !!db.rol || !!db.ro); yo.classList.toggle('hide', !db.rol);
  if (db.rol) {
    const qq = db.rol === 'lector' ? 'Ves los datos del equipo' : 'Eres ayudante del equipo';
    $('#coYoTxt').textContent = T(db.chead ? `${qq} de ${db.chead} · ${coGrpTxt(db.cgrps)}.` : `${qq} · ${coGrpTxt(db.cgrps)}.`);
    $('#coYoPuede').textContent = T(db.rol === 'lector' ? 'Ves los atletas y sus datos, pero no puedes cambiar nada.'
      : 'Puedes medir, registrar sesiones, bienestar, tests y lesiones, y preparar tus clases. El macrociclo, los equipos y lo que registró otro entrenador solo los cambia el entrenador principal.');
    return;
  }
  if (db.ro) return;
  const L = $('#coList'), yoF = `<div class="coF"><span class="av">${avHtml(null, cMiNombre() || 'Tú')}</span><span><b>Tú${cMiNombre() ? ` <span class="mut" translate="no">· ${esc(cMiNombre())}</span>` : ''}</b><small>Entrenador principal · todos los equipos</small></span></div>`;
  if (!db.team) { L.innerHTML = yoF + '<p class="mut" style="margin:6px 0">Al invitar al primero se activa la sincronización de tus datos.</p>'; return; }
  L.innerHTML = yoF + '<p class="mut" style="margin:6px 0">Cargando…</p>';
  try { CO = await rpc('sl_coach_list', { code: db.team, head: cMiNombre() || null }); }
  catch (e) { L.innerHTML = yoF + `<p class="mut" style="margin:6px 0">${esc(T('No se pudo cargar la lista de entrenadores (¿hay internet?).'))}</p>`; return; }
  const ci = coInvAll();
  L.innerHTML = yoF + CO.coaches.map(c => `<div class="coF"><span class="av">${avHtml(null, c.name)}</span><span><b translate="no">${esc(c.name)}</b><small>${esc(T(C_ROL[c.role]))} · ${esc(T(coGrpTxt(c.grps)))}${c.pend ? ' · ' + esc(T('recibirá el mando al abrir la app')) : c.seen ? ' · ' + esc(T(coVisto(c.seen))) : ''}</small></span>${c.pend ? '' : `<button data-coed="${esc(c.id)}">Cambiar</button>`}</div>`).join('')
    + CO.invites.map(v => `<div class="coF coPend"><span class="av">${avHtml(null, v.name)}</span><span><b translate="no">${esc(v.name)}</b><small>${esc(T('Invitación pendiente'))} · ${esc(T(C_ROL[v.role]))} · ${esc(T('vence el'))} ${new Date(v.exp).toLocaleDateString(LOC, { day: 'numeric', month: 'short' })}</small></span>${ci[v.id] ? `<button data-coinv="${esc(v.id)}">Código</button>` : ''}<button data-coinvx="${esc(v.id)}" aria-label="Cancelar la invitación de ${esc(v.name)}">✕</button></div>`).join('');
  $$('[data-coed]').forEach(b => b.onclick = () => coEditar(CO.coaches.find(c => c.id === b.dataset.coed)));
  $$('[data-coinv]').forEach(b => b.onclick = () => { const v = CO.invites.find(x => x.id === b.dataset.coinv); coCodigo(v.name, coInvAll()[v.id]); });
  $$('[data-coinvx]').forEach(b => b.onclick = async () => { const v = CO.invites.find(x => x.id === b.dataset.coinvx);
    if (!await pregunta(`¿Cancelar la invitación de ${v.name}? Su código dejará de servir.`, { si: 'Cancelar invitación', no: 'Volver', peligro: true })) return;
    try { await rpc('sl_coach_invite_del', { code: db.team, id: v.id }); } catch (e) { return aviso('No se pudo cancelar: ' + e.message); }
    const a = coInvAll(); delete a[v.id]; localStorage.setItem(CO_INV, JSON.stringify(a)); renderCoaches(); });
}
// ventana con nombre, rol y equipos (para invitar o para cambiar a un entrenador)
function pedirCoach(c = {}, edita = false) {
  const run = () => new Promise(res => {
    const d = $('#msgDlg'); if (!d) return res(null);
    const gs = db.groups, sel = new Set(c.grps || []);
    d.innerHTML = `<h2 class="msgTit">${edita ? esc(c.name) : 'Invitar entrenador'}</h2>`
      + (edita ? '' : `<label class="msgLab">Nombre<input id="coN" maxlength="60" autocomplete="off" placeholder="Por ejemplo «Carlos, preparador físico»"></label>`)
      + `<label class="msgLab">Qué puede hacer<select id="coR"><option value="ayudante">Ayudante: mide, registra y prepara sus clases</option><option value="lector">Solo ver: no cambia nada</option></select></label>`
      + (gs.length ? `<p class="msgLab" style="margin-bottom:0">Equipos que ve</p><div class="coChk"><label class="chk"><input type="checkbox" id="coTodos"${sel.size ? '' : ' checked'}> Todos</label>${gs.map(x => `<label class="chk"><input type="checkbox" data-cog="${esc(x.id)}"${sel.has(x.id) ? ' checked' : ''}> <span translate="no">${esc(x.name)}</span></label>`).join('')}</div>` : '')
      + `<p class="msgErr" id="coErr"></p><div class="msgBtns" style="flex-wrap:wrap">`
      + (edita ? `<button type="button" id="coQuita" class="msgPeligro">Quitar del equipo</button><button type="button" id="coMando">Hacerlo principal</button>` : '')
      + `<button type="button" id="msgNo">Cancelar</button><button type="button" id="msgSi" class="mark set">${edita ? 'Guardar' : 'Crear invitación'}</button></div>`;
    d.querySelector('#coR').value = c.role || 'ayudante';
    const todos = d.querySelector('#coTodos'), gch = [...d.querySelectorAll('[data-cog]')];
    if (todos) { todos.onchange = () => { if (todos.checked) gch.forEach(x => x.checked = false); }; gch.forEach(x => x.onchange = () => { todos.checked = !gch.some(y => y.checked); }); }
    let hecho = false; const fin = v => { if (hecho) return; hecho = true; d.onclose = null; if (d.open) d.close(); res(v); };
    const datos = () => ({ name: edita ? c.name : d.querySelector('#coN').value.trim().slice(0, 60), role: d.querySelector('#coR').value, grps: gch.filter(x => x.checked).map(x => x.dataset.cog) });
    d.querySelector('#msgSi').onclick = () => { const r = datos(); if (!r.name) { d.querySelector('#coErr').textContent = msgTxt('Escribe su nombre.'); return d.querySelector('#coN').focus(); } fin({ que: 'guardar', ...r }); };
    d.querySelector('#msgNo').onclick = () => fin(null); d.onclose = () => fin(null);
    d.querySelector('#coQuita')?.addEventListener('click', () => fin({ que: 'quitar' }));
    d.querySelector('#coMando')?.addEventListener('click', () => fin({ que: 'mando' }));
    d.showModal(); (d.querySelector('#coN') || d.querySelector('#coR')).focus();
  });
  return MSG.q = MSG.q.then(run, run);
}
function coCodigo(name, code) {
  const run = () => new Promise(res => {
    const d = $('#msgDlg'); if (!d) return res();
    const url = location.origin + location.pathname + '#entrenador=' + code;
    d.innerHTML = `<h2 class="msgTit">Invitación para <span translate="no">${esc(name)}</span></h2>
      <p class="mut" style="margin:0">Pásale este código. Lo escribe en Ímpetu, en Mis atletas › Mis teléfonos y enlaces, o abre el enlace. Sirve una sola vez y vence en 7 días.</p>
      <p class="coCode" translate="no">${esc(code)}</p><p class="msgErr" id="coErr"></p>
      <div class="msgBtns"><button type="button" id="msgNo">Cerrar</button><button type="button" id="msgSi" class="mark set">Compartir</button></div>`;
    let hecho = false; const fin = () => { if (hecho) return; hecho = true; d.onclose = null; if (d.open) d.close(); res(); };
    d.querySelector('#msgSi').onclick = async () => {
      try { await navigator.share({ title: 'Ímpetu', text: `Te invito como entrenador de mi equipo en Ímpetu (código ${code})`, url }); }
      catch { try { await navigator.clipboard.writeText(url); d.querySelector('#coErr').textContent = msgTxt('Enlace copiado ✓'); } catch {} } };
    d.querySelector('#msgNo').onclick = fin; d.onclose = fin; d.showModal();
  });
  return MSG.q = MSG.q.then(run, run);
}
const coVuelve = () => { $('#teamDlg').open || $('#teamDlg').showModal(); renderCoaches(); };
$('#coInv').onclick = async () => {
  if (db.ro || db.rol) return;
  if (!db.team) {
    if (!await pregunta('Para invitar entrenadores, tus datos se guardan en internet con un código privado de sincronización (solo lo tienen tus teléfonos). ¿Activarlo ahora?')) return;
    await enterTeam(newCode(), true); if (!db.team) return aviso($('#teamErr').textContent || 'No se pudo activar la sincronización.');
  }
  const r = await pedirCoach(); if (!r) return coVuelve();
  const code = coachCode(); let id;
  try { id = await rpc('sl_coach_invite', { code: db.team, invite: code, name: r.name, role: r.role, grps: r.grps.length ? r.grps : null }); }
  catch (e) { await aviso('No se pudo crear la invitación (¿hay internet?): ' + e.message); return coVuelve(); }
  localStorage.setItem(CO_INV, JSON.stringify({ ...coInvAll(), [id]: code })); await coCodigo(r.name, code); coVuelve();
};
async function coEditar(c) {
  const r = await pedirCoach(c, true); if (!r) return coVuelve();
  try {
    if (r.que === 'guardar') await rpc('sl_coach_set', { code: db.team, id: c.id, role: r.role, grps: r.grps.length ? r.grps : null });
    else if (r.que === 'quitar') {
      if (!await pregunta(`¿Quitar a ${c.name} del equipo? Dejará de ver y sincronizar los datos. Lo que ya registró se queda.`, { si: 'Quitar', peligro: true })) return coVuelve();
      await rpc('sl_coach_remove', { code: db.team, id: c.id });
    } else if (r.que === 'mando') await coMando(c);
  } catch (e) { await aviso('No se pudo: ' + e.message); }
  coVuelve();
}
// pasar el mando: el equipo cambia de código; el elegido lo recibe solo y quien era principal queda como ayudante
async function coMando(c) {
  if (!await pregunta(`${c.name} pasará a ser el entrenador principal y tú quedarás como ayudante de todos los equipos. El código de sincronización cambiará: tus otros teléfonos con el código actual dejarán de sincronizar. Las invitaciones de atletas y el código de solo lectura siguen sirviendo. ¿Continuar?`, { si: 'Pasar el mando', peligro: true })) return;
  await sync();
  const nc = newCode(), tok = cClave(), nom = cMiNombre() || 'Entrenador';
  const id = await rpc('sl_coach_transfer', { code: db.team, id: c.id, newcode: nc, mytoken: tok, myname: nom });
  Object.assign(db, { team: tok, rol: 'ayudante', cid: id, chead: c.name, cgrps: null, cname: nom, ro: false, pushedAt: Date.now(), pulledAt: null });
  localStorage.removeItem(CO_INV); persistLocal(); cCuerpo(); showTeam(); renderGroups();
  await aviso(`Listo: ${c.name} es ahora el entrenador principal. Recibirá el nuevo código la próxima vez que abra Ímpetu.`);
}
$('#coSalir').onclick = async () => {
  if (!await pregunta('¿Salir del equipo? Dejarás de ver y sincronizar sus datos. Lo que ya está en este teléfono se queda aquí.', { si: 'Salir', peligro: true })) return;
  try { await rpc('sl_c_leave', { token: db.team }); } catch {}
  cSalir(); syncState('Sin sincronizar'); showTeam(); showCoach(); renderGroups();
};
{ const m = location.hash.match(/^#entrenador=([A-Za-z0-9-]{16,19})$/);   // enlace de invitación para un entrenador
  if (m) { history.replaceState(null, '', location.pathname + location.search);
    setTimeout(() => { TEAMV = 'tel'; showTeam(); showCoach(); $('#teamDlg').showModal(); cUnirme(m[1].toUpperCase()); }, 300); } }

// ---------- atleta unido al equipo de su entrenador ----------
const C_KINDS = ['jump', 'sprint', 'test', 'body', 'wellness', 'session', 'video'], C_FROM = ['plan', 'routine', 'rm', 'note', 'event'];   // C_FROM: solo los escribe el entrenador
// lo que el atleta elige compartir además: sus lesiones (sí, salvo que lo quite) y su alimentación (solo si lo activa)
const C_INJ = ['injury'], C_NUT = ['food', 'water', 'mplan'];
const cKinds = (c = coach()) => [...C_KINDS, ...(c?.shInj !== false ? C_INJ : []), ...(c?.shNut ? C_NUT : [])];
async function coachPushKinds(kinds, borrar) {   // al activar se envía todo lo de esos tipos; al quitarlo se borra de lo que ve el entrenador
  const c = coach(); if (!c) return;
  const rows = kinds.flatMap(k => LISTS[k]().filter(r => r.athlete === c.aid).map(x => borrar ? { id: x.id, kind: k, deleted: true, u: Date.now() } : { id: x.id, kind: k, data: x, deleted: false, u: x.u }));
  for (let i = 0; i < rows.length; i += 400) await rpc('sl_athlete_push_rows', { token: c.tok, rows: rows.slice(i, i + 400) });
}
function coach() { return JSON.parse(localStorage.getItem('saltolab_coach') || 'null'); }   // declaradas como función: scheduleSync las usa desde el arranque
function setCoach(c) {
  // al salir guarda el último enlace: con él este teléfono puede volver a unirse con el mismo atleta
  if (!c) { const o = coach(); if (o?.tok) localStorage.setItem('saltolab_coach_prev', o.tok); }
  c ? localStorage.setItem('saltolab_coach', JSON.stringify(c)) : localStorage.removeItem('saltolab_coach');
}
function showCoach() {
  const c = coach(), ath = perf === 'atleta';
  $('#teamAth').classList.toggle('hide', !ath); if (ath) { $('#teamOff').classList.add('hide'); $('#teamOn').classList.add('hide'); }
  // entrenador: primero sus atletas y equipos; los teléfonos, ayudantes y enlaces van aparte
  const tel = perf !== 'atleta' && TEAMV === 'tel';
  $('#grpBox').classList.toggle('hide', perf !== 'coach' || tel); $('#teamTel').classList.toggle('hide', ath || perf === 'coach' && !tel); $('#teamTelBack').classList.toggle('hide', !tel);
  $('#teamTitle').textContent = perf === 'atleta' ? 'Mi equipo' : tel ? 'Mis teléfonos y enlaces' : 'Mis atletas y equipos';
  $('#syncLine').classList.toggle('hide', ath);
  $('#cOff').classList.toggle('hide', !!c); $('#cOn').classList.toggle('hide', !c);
  if (c) { $('#cName').textContent = c.name; $('#cLogo').innerHTML = avHtml(c.gfoto, c.name); $('#cAth').textContent = db.athletes.find(a => a.id === c.aid)?.name ?? 'tu atleta';
    $('#cShInj').checked = c.shInj !== false; $('#cShNut').checked = !!c.shNut; }
}
// el atleta decide qué más ve su entrenador; al quitarlo, se borra de lo que su entrenador ya tenía
[['#cShInj', 'shInj', C_INJ], ['#cShNut', 'shNut', C_NUT]].forEach(([sel, k, kinds]) => $(sel).onchange = async () => {
  const c = coach(); if (!c) return; const on = $(sel).checked;
  setCoach({ ...c, [k]: on }); $('#teamErr').textContent = on ? 'Enviando…' : 'Quitando…';
  try { await coachPushKinds(kinds, !on); $('#teamErr').textContent = on ? 'Listo: tu entrenador ya lo ve.' : 'Listo: tu entrenador ya no lo ve.'; }
  catch { setCoach({ ...coach(), [k]: !on }); $(sel).checked = !on; $('#teamErr').textContent = 'No se pudo conectar (¿hay internet?). No cambió nada: inténtalo con conexión.'; }
});
var TEAMV = 'atl';   // var: showCoach puede correr antes de esta línea al arrancar
$('#teamTelBtn').onclick = () => { TEAMV = 'tel'; showTeam(); showCoach(); $('#teamDlg').scrollTop = 0; };
$('#teamTelBack').onclick = () => { TEAMV = 'atl'; showTeam(); showCoach(); renderGroups(); $('#teamDlg').scrollTop = 0; };
$('#teamDlg').addEventListener('close', () => { TEAMV = 'atl'; });
async function coachJoin(raw) {
  const code = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{5})(?=.)/, '$1-');
  $('#teamErr').textContent = '';
  if (code.length !== 11) return $('#teamErr').textContent = 'El código tiene 10 letras o números (XXXXX-XXXXX).';
  let name; try { name = await rpc('sl_invite_info', { invite: code }); }
  catch (e) { return $('#teamErr').textContent = /no válida/.test(e.message) ? 'Esa invitación no existe o fue desactivada. Pide una nueva a tu entrenador.' : 'No se pudo conectar (¿hay internet?).'; }
  let a = athlete();
  if (!await pregunta(`¿Unirte al equipo «${name}» como ${a.name}?\n\nTus mediciones de ${a.name} y las lesiones que registres se enviarán a tu entrenador. Lo que comes solo si lo activas en «Mi equipo». Puedes cambiarlo cuando quieras.`)) return;
  if (a.name === 'Atleta 1') { const b = await askAthlete(a); if (!b) return; Object.assign(a, b, { u: Date.now() }); persist(); renderAthletes(); }
  const tok = [...crypto.getRandomValues(new Uint8Array(24))].map(x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
  const prev = coach()?.tok || localStorage.getItem('saltolab_coach_prev');
  try { await rpc('sl_join', { invite: code, athlete: a.id, token: tok, prev_token: prev, data: { name: a.name, kg: a.kg, cm: a.cm, ...(a.sex ? { sex: a.sex } : {}) } }); }
  catch (e) { return $('#teamErr').textContent = /ya registrado/.test(e.message) ? `${a.name} ya está en ese equipo desde otro teléfono. Pide a tu entrenador que te envíe tu enlace de atleta.` : 'No se pudo unir: ' + e.message; }
  localStorage.removeItem('saltolab_coach_prev');
  setCoach({ tok, name, aid: a.id, pushedAt: 0 }); showCoach(); $('#teamErr').textContent = `¡Listo! Ya estás en «${name}». Enviando tus mediciones…`;
  await coachSync(); $('#teamErr').textContent = `¡Listo! Ya estás en «${name}».`;
}
let cSyncing = false;
async function coachSync() {
  const c = coach(); if (!c || cSyncing || !navigator.onLine) return; cSyncing = true;
  try {
    const t = Date.now(), mine = r => r.athlete === c.aid && r.u > c.pushedAt;
    const K = cKinds(c), rows = K.flatMap(k => LISTS[k]().filter(mine).map(x => ({ id: x.id, kind: k, data: x, deleted: false, u: x.u })))
      .concat(db.deleted.filter(d => K.includes(d.kind) && d.u > c.pushedAt).map(d => ({ id: d.id, kind: d.kind, deleted: true, u: d.u })));
    for (let i = 0; i < rows.length; i += 400) await rpc('sl_athlete_push_rows', { token: c.tok, rows: rows.slice(i, i + 400) });
    setCoach({ ...c, pushedAt: t });
    // lo que el entrenador le midió: entra con el mismo id de atleta (gana la edición más reciente)
    const got = await rpc('sl_athlete_pull', { token: c.tok }), ids = got.filter(r => C_FROM.includes(r.kind)).map(r => r.id);
    let ch = merge(got.filter(r => [...C_KINDS, ...C_FROM, ...C_INJ].includes(r.kind)).map(r => ({ ...r, data: r.kind === 'routine' || r.kind === 'event' && r.data?.athlete === 'equipo' ? r.data : { ...r.data, athlete: c.aid } })));
    // lo que el entrenador borró o cambió de atleta desaparece también aquí
    (c.from ?? []).filter(id => !ids.includes(id)).forEach(id => C_FROM.forEach(k => { const L = LISTS[k](), i = L.findIndex(x => x.id === id); if (i >= 0) { L.splice(i, 1); db.deleted.push({ id, kind: k, u: Date.now() }); ch = true; } }));
    const g = got.find(r => r.kind === 'group')?.data;
    setCoach({ ...coach(), from: ids, ...(g ? { name: String(g.name || coach().name).slice(0, 40), gfoto: okFoto(g.foto) ? g.foto : undefined } : {}) }); showCoach();
    if (ch) { persistLocal(); refresh(); }
    renderCoachCard(); loadTW();
    syncState('Sincronizado'); accSave().catch(() => {}); pushSave().catch(() => {});
  } catch (e) {
    if (/no válido/.test(e.message)) { setCoach(null); showCoach(); alert('Tu entrenador te quitó del equipo o renovó tu acceso. Pídele una nueva invitación.'); }
    else syncState('Sin conexión');
  } finally { cSyncing = false; }
}
function renderCoachCard() {
  const c = coach(), on = localStorage.getItem('saltolab_perfil') === 'atleta' && !!c && (MEASURE.includes(mode) || mode === 'home');
  $('#coachCard').classList.toggle('hide', !on); if (!on) return;
  $('#ccLogo').innerHTML = avHtml(c.gfoto, c.name); $('#ccLogo').title = c.name;
  const td = dayKey(Date.now()), DN = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const plans = db.plans.filter(p => p.athlete === c.aid && dayKey(p.date) >= td).sort((x, y) => x.date < y.date ? -1 : 1);
  const today = plans.find(p => dayKey(p.date) === td), done = db.sessions.some(x => x.athlete === c.aid && dayKey(x.date) === td);
  const rtHTML = p => { const r = db.routines.find(x => x.id === p.rt); if (!r) return '';
    return `<p style="margin:8px 0 4px"><b>${esc(r.name)}</b></p><table><tbody>${r.rows.map(([ex, sets, reps, pct]) => { const rm = rmOf(c.aid, ex);
      return `<tr><td>${esc(ex)}</td><td>${sets} × ${esc(reps)}</td><td>${pct ? (rm ? `<b>${fx(CALC.round25(rm.kg * pct / 100), 1, 'kg')}</b>` : fx(pct, 0, '% 1RM')) : ''}</td></tr>`; }).join('')}</tbody></table>`; };
  $('#ccToday').innerHTML = !today ? '<p class="mut" style="margin:0">Hoy no tienes nada planificado.</p>'
    : today.type === 'Descanso' ? '<p style="margin:0"><b>Hoy: descanso.</b></p>'
    : `<p style="margin:0"><b>Hoy: ${esc(today.type)}</b>${today.min ? ` · ${today.min} min` : ''}${today.rpe ? ` · esfuerzo objetivo ${today.rpe}/10` : ''}</p>${rtHTML(today)}${typeof entBoton === 'function' ? entBoton() : ''}`
      + (done ? '<p style="margin:8px 0 0;color:var(--acc);font-weight:600">Sesión de hoy enviada ✓</p>'
        : `<div class="row" style="align-items:flex-end"><label>Minutos<input type="number" id="ccMin" min="1" inputmode="numeric" value="${today.min || ''}" style="width:80px"></label>
           <label>¿Qué tan duro fue? (RPE)<select id="ccRpe">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option${n === (today.rpe || 5) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
           <button id="ccDone" class="mark set">Hecho</button></div>`);
  const next = plans.filter(p => dayKey(p.date) > td).slice(0, 6);
  $('#ccNext').innerHTML = next.length ? `<p class="mut" style="margin:10px 0 2px">Próximos días</p><p style="margin:0">${next.map(p => `${DN[new Date(p.date).getDay()]} ${+dayKey(p.date).slice(8)}: ${esc(p.type)}${p.rt ? ' · ' + esc(db.routines.find(r => r.id === p.rt)?.name ?? '') : ''}`).join(' · ')}</p>` : '';
  const notes = db.notes.filter(n => n.athlete === c.aid).sort((x, y) => x.date < y.date ? 1 : -1).slice(0, 5), seen = c.seen ?? 0;
  $('#ccMsgs').innerHTML = notes.length ? `<p class="mut" style="margin:10px 0 2px">Mensajes</p>` + notes.map(n => { const vd = n.ref && db.videos.some(v => v.id === n.ref);
    return `<p style="margin:4px 0">${n.u > seen ? '<b style="color:var(--acc)">● </b>' : ''}${vd ? `<span class="mut">${new Date(n.date).toLocaleDateString()} · </span><span class="mut">sobre tu vídeo</span><span class="mut"> (${vidSeg(n.s)}):</span>` : `<span class="mut">${new Date(n.date).toLocaleDateString()}${n.ref ? ' · sobre tu ' + refDesc(n.ref) : ''}:</span>`} ${esc(n.text)}${vd ? ` <button class="vdLnk" data-ccvd="${esc(n.ref)}" data-ccs="${n.s ?? 0}">Ver el vídeo</button>` : ''}</p>`; }).join('') : '';
  $('#ccMsgs').innerHTML += `<button id="ccVid" style="margin-top:10px"><svg class="ic" aria-hidden="true"><use href="#i-grabar"/></svg><span>Enviar un vídeo a mi entrenador</span></button>`;
  $('#ccMsgs').querySelectorAll('[data-ccvd]').forEach(b => b.onclick = () => vidIr(b.dataset.ccvd, +b.dataset.ccs));
  $('#ccVid').onclick = () => vidIr();
  if (notes.length && notes[0].u > seen) setTimeout(() => setCoach({ ...coach(), seen: Math.max(...notes.map(n => n.u)) }), 4000);   // se marcan leídos tras verlos
  $('#ccDone')?.addEventListener('click', () => {
    const min = Math.round(nv('#ccMin')), rpe = +$('#ccRpe').value; if (!(min > 0)) return alert('Escribe cuántos minutos entrenaste.');
    db.sessions.push({ id: uid(), u: Date.now(), athlete: c.aid, date: new Date(td + 'T12:00').toISOString(), min, rpe, load: min * rpe, type: today.type });
    persist(); refresh(); renderCoachCard(); sonido('sesion');
  });
}
$('#cJoin').onclick = () => coachJoin($('#cCode').value);
$('#cCode').addEventListener('keydown', e => { if (e.key === 'Enter') coachJoin($('#cCode').value); });
$('#cSync').onclick = async () => { $('#teamErr').textContent = 'Enviando…'; await coachSync(); $('#teamErr').textContent = 'Enviado ✓'; };
$('#cLeave').onclick = async () => { if (await pregunta('¿Salir del equipo? Tus datos siguen en este teléfono; tu entrenador conserva lo que ya le enviaste.')) { setCoach(null); showCoach(); syncState('Sin sincronizar'); } };
$('#cScan').onclick = () => { $('#teamDlg').close(); scanStart(['qr_code'], raw => { $('#teamDlg').showModal(); showCoach();
  const m = String(raw).match(/unirse=([A-Za-z0-9-]{10,12})/) || String(raw).match(/^([A-Za-z0-9]{5}-?[A-Za-z0-9]{5})$/);
  m ? coachJoin(m[1]) : $('#teamErr').textContent = 'Ese QR no es una invitación de Ímpetu.'; }, 'Apunta al código QR de la invitación'); };

// ---------- perfiles: cada uno abre su sección y ordena las herramientas según lo que busca ----------
const PERF = {
  coach: { n: 'Entrenador', d: 'Mide y sigue a varios atletas, compara al equipo y planifica la temporada.', ic: 'i-equipo',
    tabs: ['home', 'prog', 'measure', 'cmp', 'tools'], cats: [] },
  atleta: { n: 'Atleta', d: 'Mide tus saltos y sprints, sigue tu progreso, tu recuperación y tu alimentación.', ic: 'i-atleta',
    tabs: ['home', 'prog', 'measure', 'nutri', 'tools'], cats: ['Durante la sesión', 'Fuerza y potencia', 'Velocidad y resistencia', 'Atleta y salud'] } };
let perf = PERF[localStorage.getItem('saltolab_perfil')] ? localStorage.getItem('saltolab_perfil') : null;
const catOrder = () => { const gs = obGet()?.goals || [], c = gs.length ? [...new Set(gs.flatMap(g => OB_CATS[g] || PERF.atleta.cats))] : PERF[perf]?.cats || []; return [...c, ...TOOL_CATS.map(([x]) => x).filter(x => !c.includes(x))]; };
function applyPerf(k) {
  perf = k; localStorage.setItem('saltolab_perfil', k);
  const gs = obGet()?.goals || [], P = { ...PERF[k], ...(k === 'atleta' && !gs.includes('sport') && OB_TABS[gs[0]] ? { tabs: OB_TABS[gs[0]] } : {}) }, bar = $('#tabbar');
  if (k === 'atleta' && localStorage.getItem('saltolab_simple') === '1') P.tabs = P.tabs.filter(t => ['home', 'measure', 'prog'].includes(t));   // modo sencillo
  $$('#tabbar button').forEach(b => b.classList.toggle('hide', !P.tabs.includes(b.dataset.mode)));
  P.tabs.forEach(t => bar.append(bar.querySelector(`[data-mode="${t}"]`)));
  $('#perfName').textContent = P.n; $('#perfBtn use').setAttribute('href', '#' + P.ic); $('#teamLbl').textContent = k === 'atleta' ? 'Mi equipo' : 'Mis atletas'; if ($('#fabEqD')) $('#fabEqD').textContent = k === 'atleta' ? 'Unirte al equipo de tu entrenador' : 'Equipos e invitaciones';
  toolSel = null; renderToolHub();
  renderAthletes(); const me = selfAth();
  if (k === 'atleta' && me) $('#athlete').value = me.id;
  else if (k === 'coach' && me && athlete() === me) { const o = db.athletes.find(a => a !== me); if (o) $('#athlete').value = o.id; }
  showAthPic(); bar.querySelector(`[data-mode="${P.tabs[0]}"]`).click();
}
// ---------- primer uso: para qué se usa la app; según eso se ordenan pestañas y herramientas (todas siguen disponibles) ----------
const OB_FOCUS = {
  sport: [['salto', 'Salto y potencia'], ['vel', 'Velocidad'], ['fuerza', 'Fuerza'], ['resis', 'Resistencia'], ['lesion', 'Prevenir lesiones o volver de una']],
  gym: [['musculo', 'Ganar músculo'], ['fuerza', 'Ganar fuerza'], ['grasa', 'Perder grasa'], ['mant', 'Mantenerme']],
  fit: [['grasa', 'Perder grasa'], ['cond', 'Mejorar mi condición física'], ['mant', 'Mantenerme en forma']],
  health: [['mover', 'Moverme más'], ['dormir', 'Dormir y recuperarme mejor'], ['peso', 'Controlar mi peso'], ['rehab', 'Recuperarme de una lesión']] };
const OB_TOOLS = {
  salto: ['Índices de salto', 'Salto horizontal', 'Fuerza relativa', 'Valoración del aterrizaje'],
  vel: ['Test RAST', 'Ritmo, velocidad', 'Tiempo de reacción', '30-15 IFT'],
  fuerza: ['Fuerza máxima', 'Fuerza relativa', 'Calculadora de discos', 'Plantillas de rutinas'],
  resis: ['Zonas de frecuencia', 'Test de Cooper', '30-15 IFT', 'Intervalos según velocidad'],
  lesion: ['Registro de lesiones', 'Vuelta al deporte', 'Y-Balance', 'Movilidad', 'Valoración del aterrizaje'],
  musculo: ['Plantillas de rutinas', 'Fuerza máxima', 'Calculadora de discos', 'Carga por RPE', 'Composición corporal', 'Energía y nutrición diaria'],
  grasa: ['Composición corporal', 'Energía y nutrición diaria', 'Temporizador de intervalos', 'Zonas de frecuencia', 'Plantillas de rutinas'],
  cond: ['Test de Cooper', 'Zonas de frecuencia', 'Temporizador de intervalos', 'Intervalos según velocidad', 'Composición corporal'],
  mant: ['Planificador semanal', 'Plantillas de rutinas', 'Bienestar diario', 'Composición corporal', 'Temporizador de intervalos'],
  mover: ['Recordatorios', 'Planificador semanal', 'Zonas de frecuencia', 'Bienestar diario', 'Movilidad'],
  dormir: ['Bienestar diario', 'Variabilidad de la frecuencia', 'Carga por RPE', 'Recordatorios'],
  peso: ['Composición corporal', 'Energía y nutrición diaria', 'Zonas de frecuencia', 'Recordatorios'],
  rehab: ['Registro de lesiones', 'Vuelta al deporte', 'Movilidad', 'Y-Balance', 'Bienestar diario'] };
const OB_CATS = { gym: ['Fuerza y potencia', 'Planificación y carga', 'Atleta y salud', 'Durante la sesión'],
  fit: ['Velocidad y resistencia', 'Durante la sesión', 'Atleta y salud', 'Fuerza y potencia'],
  health: ['Atleta y salud', 'Movimiento y vuelta al deporte', 'Planificación y carga'] };
const OB_TABS = {};   // la barra es la misma para todos: Hoy, Progreso, Medir en el centro, Equipo (entrenador) o Nutrición (atleta) y Más
function obGet() {
  let o; try { o = JSON.parse(localStorage.getItem('saltolab_obj')); } catch {} if (!o) return null;
  return o.goals ? o : { ...o, goals: o.goal ? [o.goal] : [], focus: o.goal && o.focus ? { [o.goal]: o.focus } : {} };
}
const obArr = x => Array.isArray(x) ? x : x ? [x] : [];
const obFoci = () => Object.values(obGet()?.focus || {}).flatMap(obArr);
// herramientas de cada objetivo intercaladas: primero la principal de cada uno
const obTools = () => { const L = obFoci().map(f => OB_TOOLS[f] || []), out = []; for (let i = 0; i < 8; i++) L.forEach(l => l[i] && out.push(l[i])); return [...new Set(out)]; };
let obA = {};
const obSalud = () => { try { return !salVigente(salUlt(athlete()?.id)); } catch { return false; } };   // salud.js carga después
const obSteps = a => { const G = a.goals.length ? a.goals : ['sport'], at = (a.role || 'atleta') === 'atleta';   // sin respuesta aún: se cuenta como atleta de rendimiento, así el total no salta
  // primero para quién es: desde el paso 2 el total ya es el de su camino (atleta o entrenador)
  return ['role', 'goal', ...(G.includes('sport') ? ['sport'] : []), ...G.map(g => 'focus:' + g), ...(at ? ['data', 'days', ...(obSalud() || a.salud ? ['salud'] : [])] : ['cname'])]; };
function obQ(k, a) {
  const co = a.role === 'coach';
  if (k === 'goal') return [co ? '¿Con qué trabajas con tus atletas?' : '¿Para qué quieres usar Ímpetu?', 'Puedes elegir una o varias. Así te mostramos primero lo que más te sirve; todas las herramientas siguen disponibles cuando las necesites.', [
    ['sport', 'Rendimiento deportivo', 'Saltar más alto, correr más rápido y rendir mejor en tu deporte.'],
    ['gym', 'Gimnasio y fuerza', 'Ganar músculo o fuerza con rutinas, cargas y tu 1RM.'],
    ['fit', 'Fitness y forma física', 'Mejorar tu condición, perder grasa o mantenerte en forma.'],
    ['health', 'Salud y bienestar', 'Moverte más, descansar mejor y cuidar tu cuerpo.']]];
  if (k === 'role') return ['¿Cómo vas a usar Ímpetu?', '', [['atleta', 'Para mí', 'Llevo mi propio entrenamiento.'],
    ['coach', 'Para entrenar a otros', 'Soy entrenador o preparador: sigo a varios atletas o clientes.']]];
  if (k === 'sport') return [co ? '¿Qué deporte entrenas?' : '¿Qué deporte practicas?', 'Ajusta las pruebas y los valores de referencia a ese deporte.', null];
  if (k === 'data') return ['Tus datos', 'Con esto se calculan tu nutrición, tus valores de referencia y tus percentiles por edad. Solo los ves tú (y tu entrenador si te unes a su equipo).', null];
  if (k.startsWith('focus:')) { const g = k.slice(6), gn = OB_GOALS[g]; if (!OB_FOCUS[g]) return ['', '', []];
    return [co ? '¿En qué trabajan más tus atletas?' : g === 'sport' ? '¿Qué quieres mejorar?' : '¿Cuáles son tus objetivos?', (a.goals.length > 1 ? `<b>${gn}</b><br>` : '') + 'Puedes elegir varias.', OB_FOCUS[g].map(([v, n]) => [v, n, ''])]; }
  return ['¿Cuántos días a la semana haces ejercicio?', 'Sirve para calcular tu gasto de energía en Nutrición.', [['0', 'Casi nunca: quiero empezar', ''], ['2', '1 o 2 días', ''], ['4', '3 a 5 días', ''], ['6', '6 o 7 días', '']]];
}
const OB_GOALS = { sport: 'Rendimiento deportivo', gym: 'Gimnasio y fuerza', fit: 'Fitness y forma física', health: 'Salud y bienestar' };
function obShow(i) {
  const st = obSteps(obA), k = st[i]; if (!k) return obDone();
  if (k === 'salud') return obSalShow(i, st.length);
  if (k === 'cname') return obNomShow(i, st.length);
  const [q, d, opts] = obQ(k, obA), g = k.startsWith('focus:') && k.slice(6), cur = obA[k];
  const sel = k === 'goal' ? obA.goals : g ? (obA.focus[g] = obArr(obA.focus[g])) : null;   // preguntas de varias respuestas
  $('#obBox').innerHTML = `<p class="mut" style="margin:4px 0 0;font-size:13px">${i ? `Paso ${i + 1} de ${st.length}` : 'Paso 1'}</p><h2 style="margin-top:4px">${q}</h2>${d ? `<p class="mut" style="margin:0">${d}</p>` : ''}`
    + (k === 'data' ? (d => `<div class="row" style="margin-top:12px;flex-wrap:wrap">
        <label style="flex:1 1 100%">Nombre<input id="obName" maxlength="60" value="${esc(d.name ?? '')}"></label>
        <label style="flex:1">Sexo<select id="obSex"><option value="">Elige</option><option value="M">Hombre</option><option value="F">Mujer</option></select></label>
        <label style="flex:1">Edad (años)<input id="obAge" type="number" inputmode="numeric" min="5" max="99" value="${d.age ?? ''}"></label>
        <label style="flex:1">Peso (kg)<input id="obKg" type="number" inputmode="decimal" step="any" min="20" max="250" value="${d.kg ?? ''}"></label>
        <label style="flex:1">Estatura (cm)<input id="obCm" type="number" inputmode="decimal" step="any" min="100" max="230" value="${d.cm ?? ''}"></label></div>
        <p id="obErr" style="color:var(--warn,#ffb547);margin:6px 0 0"></p>
        <button id="obDataOk" style="width:100%;margin-top:10px;background:var(--acc);color:#0c1010;border-color:var(--acc)">Continuar</button>`)(obA.data ?? obData0())
    : opts ? opts.map(([v, n, x]) => `<button class="perf${(sel ? sel.includes(v) : cur === v) ? ' on' : ''}" data-ob="${v}"${sel ? ` aria-pressed="${sel.includes(v)}"` : ''}><b>${n}</b>${x ? `<span>${x}</span>` : ''}</button>`).join('')
      + (sel ? `<button id="obGoalOk" style="width:100%;margin-top:10px;background:var(--acc);color:#0c1010;border-color:var(--acc)"${sel.length ? '' : ' disabled'}>Continuar</button>` : '')
      : `<select id="obSport" style="width:100%;margin-top:12px"><option value="">Otro deporte</option>${Object.entries(SPORTS).map(([v, x]) => `<option value="${v}">${esc(x.n)}</option>`).join('')}</select><button id="obSpOk" style="width:100%;margin-top:10px;background:var(--acc);color:#0c1010;border-color:var(--acc)">Continuar</button>`)
    + (i ? '<button id="obBack" style="margin-top:12px">Atrás</button>' : '');
  if (sel) {   // se marcan y desmarcan; el orden en que se eligen decide cuál va primero
    $$('[data-ob]').forEach(b => b.onclick = () => { const v = b.dataset.ob, nx = sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v];
      if (g) obA.focus[g] = nx; else obA.goals = nx; obShow(i); });
    $('#obGoalOk').onclick = () => obShow(i + 1);
  } else $$('[data-ob]').forEach(b => b.onclick = () => { obA[k] = b.dataset.ob; obShow(i + 1); });
  if (k === 'data') { $('#obSex').value = obA.data?.sex ?? obData0().sex ?? '';
    $('#obDataOk').onclick = () => {
      const n = $('#obName').value.trim().slice(0, 60), sex = $('#obSex').value, age = +$('#obAge').value, kg = +$('#obKg').value, cm = +$('#obCm').value;
      if (!n) return $('#obErr').textContent = 'Escribe tu nombre.';
      if (!sex) return $('#obErr').textContent = 'Elige tu sexo: cambia las fórmulas y los valores de referencia.';
      if (!(age >= 5 && age <= 99)) return $('#obErr').textContent = 'Escribe una edad entre 5 y 99 años.';
      if (!(kg >= 20 && kg <= 250)) return $('#obErr').textContent = 'Escribe un peso entre 20 y 250 kg.';
      if (!(cm >= 100 && cm <= 230)) return $('#obErr').textContent = 'Escribe una estatura entre 100 y 230 cm.';
      obA.data = { name: n, sex, age, kg, cm }; obShow(i + 1); };
  } else if (!opts) { $('#obSport').value = obA.sport || ''; $('#obSpOk').onclick = () => { obA.sport = $('#obSport').value; obShow(i + 1); }; }
  if (i) $('#obBack').onclick = () => obShow(i - 1);
}
// entrenador: su nombre (lo ven sus atletas en los mensajes y en el muro) y, si quiere, el de su club
function obNomShow(i, n) {
  const d0 = obData0();
  $('#obBox').innerHTML = `<p class="mut" style="margin:4px 0 0;font-size:13px">Paso ${i + 1} de ${n}</p><h2 style="margin-top:4px">¿Cómo te llamas?</h2>`
    + `<p class="mut" style="margin:0">Tus atletas verán este nombre en tus mensajes y en el muro del equipo.</p>`
    + `<label style="display:block;margin-top:12px">Tu nombre<input id="obCN" maxlength="60" autocomplete="name" style="width:100%"></label><p id="obErr" style="color:var(--warn,#ffb547);margin:6px 0 0"></p>`
    + `<button id="obCNOk" style="width:100%;margin-top:10px;background:var(--acc);color:#0c1010;border-color:var(--acc)">Continuar</button><button id="obBack" style="margin-top:12px">Atrás</button>`;
  $('#obCN').value = obA.cname ?? d0.name ?? '';
  $('#obCNOk').onclick = () => { const v = $('#obCN').value.trim().slice(0, 60); if (!v) return $('#obErr').textContent = 'Escribe tu nombre.'; obA.cname = v; obShow(i + 1); };
  $('#obCN').onkeydown = e => { if (e.key === 'Enter') $('#obCNOk').click(); };
  $('#obBack').onclick = () => obShow(i - 1);
}
function obSalShow(i, n) {
  obA.salud = 1; const R = obA.salR ||= Array(SAL_Q.length).fill(null), listo = R.every(v => v != null);
  $('#obBox').innerHTML = `<p class="mut" style="margin:4px 0 0;font-size:13px">Paso ${i + 1} de ${n}</p><h2 style="margin-top:4px">Tu salud antes de entrenar</h2>`
    + `<p class="mut" style="margin:0">8 preguntas rápidas para saber si puedes empezar con seguridad. Si tienes menos de 18 años, respóndelo junto a tu madre, padre o tutor.</p>`
    + `<ol class="salQs">${SAL_Q.map((q, j) => `<li><p>${esc(q)}</p><div class="salSN" role="radiogroup" aria-label="Pregunta ${j + 1}"><button type="button" role="radio" aria-checked="${R[j] === 1}" data-obs="${j}:1" class="${R[j] === 1 ? 'si' : ''}">Sí</button><button type="button" role="radio" aria-checked="${R[j] === 0}" data-obs="${j}:0" class="${R[j] === 0 ? 'no' : ''}">No</button></div></li>`).join('')}</ol>`
    + `<p class="mut" style="margin:6px 0 0">Las respuestas se quedan en este teléfono.</p>`
    + `<button id="obSalOk" style="width:100%;margin-top:10px;background:var(--acc);color:#0c1010;border-color:var(--acc)"${listo ? '' : ' disabled'}>${listo ? 'Continuar' : 'Responde las 8 preguntas'}</button><button id="obBack" style="margin-top:12px">Atrás</button>`;
  $$('[data-obs]').forEach(b => b.onclick = () => { const [j, v] = b.dataset.obs.split(':').map(Number); R[j] = v; const d = $('#obDlg'), y = d.scrollTop; obSalShow(i, n); d.scrollTop = y; });
  $('#obSalOk').onclick = () => obShow(i + 1);
  $('#obBack').onclick = () => obShow(i - 1);
}
// lo que ya se sabe de quien usa la app (su ficha si ya la llenó, su nombre de la cuenta)
function obData0() {
  const a = selfAth() || (db.athletes.length === 1 ? db.athletes[0] : null), dflt = !a || a.name === 'Atleta 1';
  return { name: (dflt ? '' : a.name) || me().name || auth()?.name || '', ...(a && !dflt ? { kg: a.kg, cm: a.cm } : {}), ...(a?.sex ? { sex: a.sex } : {}), ...(a?.age ? { age: a.age } : {}) };
}
function startOb() {
  if (document.body.classList.contains('ath')) return;
  const o = obGet() || {}; obA = { ...o, goals: [...(o.goals || [])], focus: Object.fromEntries(Object.entries(o.focus || {}).map(([g, f]) => [g, obArr(f)])) }; $('#perfDlg').close(); $('#obDlg').open || $('#obDlg').showModal(); obShow(0);
}
$('#obDlg').addEventListener('cancel', e => { if (!perf) e.preventDefault(); });   // la primera vez hay que responder
$('#obRedo').onclick = startOb;
async function obDone() {
  const o = { goals: obA.goals, role: obA.role, focus: Object.fromEntries(obA.goals.map(g => [g, obArr(obA.focus[g])]).filter(([, f]) => f.length)),
    ...(obA.goals.includes('sport') && obA.sport ? { sport: obA.sport } : {}), ...(obA.role === 'atleta' && obA.days ? { days: obA.days } : {}) };
  localStorage.setItem('saltolab_obj', JSON.stringify(o));
  if (o.role === 'coach' && obA.cname) { localStorage.setItem('saltolab_me', JSON.stringify({ ...me(), name: obA.cname })); }
  await pickPerf(o.role, obA.data);
  if (o.role === 'atleta' && perf === 'atleta') {   // lo que ya sabemos se guarda en su ficha: deporte, objetivo de energía y actividad
    const a = athlete(); if (o.sport) a.sport = o.sport;
    if (obA.data) { Object.assign(a, obA.data); if (!me().name) localStorage.setItem('saltolab_me', JSON.stringify({ ...me(), name: obA.data.name })); showMe(); }
    const F = Object.values(o.focus).flat(), up = F.includes('musculo'), down = F.some(f => f === 'grasa' || f === 'peso');
    a.obj = up && !down ? 1.1 : down && !up ? 0.85 : 1;   // ganar músculo y perder grasa a la vez: se mantiene el peso
    if (o.days) a.act = { 0: 1.2, 2: 1.375, 4: 1.55, 6: 1.725 }[o.days];
    if (obA.salR?.every(v => v != null) && typeof salGuardaR === 'function') salGuardaR(a, obA.salR);
    a.u = Date.now(); persist(); renderAthletes(); refresh();
  }
  accSave().catch(() => {}); renderToolHub();
  const fn = o.goals.flatMap(g => obArr(o.focus[g]).map(f => OB_FOCUS[g].find(([v]) => v === f)?.[1])).filter(Boolean), ts = obTools().filter(n => TOOLS.some(x => x.t.startsWith(n))).slice(0, 5);
  const at = o.role === 'atleta', salMal = at && obA.salR?.some(v => v);
  $('#obBox').innerHTML = `<h2 style="margin-top:4px">¡Listo!</h2><p>Ímpetu quedó ajustada para ${fn.map(x => `«${esc(x)}»`).join(', ')}.${ts.length ? ` En Más verás primero: ${ts.map(esc).join(', ')}.` : ''}</p>`
    + (salMal ? `<p class="obSalMal"><b>Antes de entrenar fuerte, consulta a un médico.</b> <span>Respondiste «Sí» en el cuestionario de salud. Mientras tanto, solo actividad suave. Lo ves en Más → Salud antes de entrenar.</span></p>` : '')
    + `<p class="mut">Puedes cambiar estas respuestas cuando quieras en «Mi perfil» → «Cambiar mis objetivos».</p>
    <button id="obEnd" style="width:100%;background:var(--acc);color:#0c1010;border-color:var(--acc)">${at ? 'Medir mi primer salto' : 'Añadir mi primer atleta'}</button>
    <button id="obVer" style="width:100%;margin-top:8px">Ver la app primero</button>`;
  if (!localStorage.getItem('saltolab_tourI')) localStorage.setItem('saltolab_tourI', '0');   // el recorrido queda en Hoy, sin abrirse encima
  $('#obEnd').onclick = () => { $('#obDlg').close(); (at ? firstCmj : () => $('#addAthlete').click())(); };
  $('#obVer').onclick = () => { $('#obDlg').close(); setMode('home'); };
}
// un entrenador que también entrena: su ficha de atleta se crea aparte la primera vez que cambia a atleta
async function pickPerf(k, data) {
  if (k === 'atleta' && !perf && localStorage.getItem('saltolab_simple') == null) localStorage.setItem('saltolab_simple', '1');   // atleta nuevo: empieza sencillo
  if (k === 'atleta' && !selfAth() && (db.groups?.length || db.athletes.length > 1)) {
    if (!await pregunta('Vas a usar Ímpetu como atleta. Se creará tu ficha personal, aparte de tus atletas: no se mezcla con sus datos ni sale en las comparaciones del equipo. Puedes volver a entrenador cuando quieras desde el botón de arriba a la derecha.')) return;
    const m = me(), a = data || await askAthlete({ name: m.name || auth()?.name || '' }); if (!a) return;
    const x = { ...a, id: uid(), u: Date.now(), ...(m.foto ? { foto: m.foto } : {}) };
    db.athletes.push(x); localStorage.setItem('saltolab_self', x.id); persist(); accSave().catch(() => {});
  }
  applyPerf(k); showMe();
}
$('#perfList').innerHTML = Object.entries(PERF).map(([k, P]) => `<button class="perf" data-perf="${k}"><svg class="ic"><use href="#${P.ic}"/></svg><div><b>${P.n}</b><span>${P.d}</span></div></button>`).join('');
$$('[data-perf]').forEach(b => b.onclick = () => { $('#perfDlg').close(); pickPerf(b.dataset.perf); });
$('#perfDlg').addEventListener('cancel', e => { if (!perf) e.preventDefault(); });   // la primera vez hay que elegir
$('#simpleChk').checked = localStorage.getItem('saltolab_simple') === '1';
$('#simpleChk').onchange = () => { localStorage.setItem('saltolab_simple', $('#simpleChk').checked ? '1' : '0'); if (perf) applyPerf(perf); };
$('#tourBtn').onclick = () => { $('#perfDlg').close(); tourGo(0); };
// ---------- recorrido de inicio: pocos pasos, cada uno con un botón para hacerlo ----------
const firstCmj = () => { setMode('jump'); $('#type').value = 'CMJ'; $('#type').onchange(); $('#liveBtn').click(); };
const TOUR = {
  coach: [['Crea a tus atletas', 'Toca el botón «+» de abajo a la derecha, elige «Añadir atleta» y escribe nombre, peso y estatura. La estatura hace falta para medir con la cámara.', () => $('#addAthlete').click()],
    ['Mide el primer salto', 'Con el teléfono fijo y de lado, la app mide un CMJ sola en 1 minuto.', firstCmj],
    ['Mira el progreso', 'En Progreso ves cada marca en el tiempo, los objetivos y el estado de cada día.', () => setMode('prog')],
    ['Invita a tu equipo', 'En «Equipos» creas el equipo y compartes el código: cada atleta ve sus datos y su plan en su teléfono.', () => $('#teamBtn').click()],
    ['Planifica la semana', 'En el Planificador semanal pones el tipo de sesión de cada día; la pantalla Hoy te dice qué toca cada día.', () => { setMode('tools'); toolOpen(TOOLS.find(t => t.t.startsWith('Planificador semanal'))); }]],
  atleta: [['Completa tu perfil', 'Revisa tu peso y tu estatura: la cámara la usa para medir.', () => $('#editAthlete').click()],
    ['Mide tu primer salto', 'Con el teléfono fijo y de lado, la app mide tu CMJ sola en 1 minuto.', firstCmj],
    ['Mira tu progreso', 'En Progreso ves tus marcas en el tiempo y cómo llegas a cada día.', () => setMode('prog')],
    ['Únete a tu entrenador', 'Si tu entrenador usa Ímpetu, pídele el código y entra en «Mi equipo».', () => $('#teamBtn').click()]] };
function tourGo(i) {
  const a0 = athlete(), S = TOUR[localStorage.getItem('saltolab_perfil') === 'atleta' ? 'atleta' : 'coach'].filter(([t]) => !(t === 'Completa tu perfil' && a0?.kg && a0?.cm && a0.name !== 'Atleta 1'));
  if (i >= S.length) { localStorage.setItem('saltolab_tourI', 'done'); if ($('#lvDlg').open) $('#lvDlg').close(); return; }
  localStorage.setItem('saltolab_tourI', String(i));
  const [t, d, go] = S[i];
  $('#lvBody').innerHTML = `<p class="mut" style="margin:0">Recorrido de inicio · paso ${i + 1} de ${S.length}</p><h2 style="margin:4px 0 6px">${t}</h2><p>${d}</p>
    <div class="row"><button id="tGo" class="mark set" style="flex:1">Hacerlo ahora</button><button id="tNx" style="flex:1">${i + 1 < S.length ? 'Siguiente' : 'Terminar'}</button></div>
    <button id="tSk" style="width:100%;margin-top:8px">No mostrar más</button>`;
  $('#tGo').onclick = () => { localStorage.setItem('saltolab_tourI', i + 1 < S.length ? String(i + 1) : 'done'); $('#lvDlg').close(); go(); if (mode === 'home') renderHome(); };
  $('#tNx').onclick = () => tourGo(i + 1);
  $('#tSk').onclick = () => { localStorage.setItem('saltolab_tourI', 'done'); $('#lvDlg').close(); if (mode === 'home') renderHome(); };
  if (!$('#lvDlg').open) $('#lvDlg').showModal();
}
$('#perfBtn').onclick = () => { $$('[data-perf]').forEach(b => b.classList.toggle('on', b.dataset.perf === perf)); $('#perfDlg').showModal(); };

{ const m = location.hash.match(/^#unirse=([A-Za-z0-9-]{10,12})$/);
  if (m) { history.replaceState(null, '', location.pathname + location.search);
    if (!perf) { localStorage.setItem('saltolab_perfil', 'atleta'); perf = 'atleta'; }
    setTimeout(() => { $('#teamErr').textContent = ''; showTeam(); showCoach(); $('#teamDlg').showModal(); $('#cCode').value = m[1]; coachJoin(m[1]); }, 300); } }
// ---------- cuenta con correo (Supabase Auth): guarda las «llaves» de los datos para recuperarlos en otro teléfono ----------
const noAcc = () => localStorage.getItem('saltolab_noacc') === '1';   // eligió usar la app sin cuenta (datos solo en el teléfono)
function auth() { try { return JSON.parse(localStorage.getItem('saltolab_auth')); } catch { return null; } }
async function authPost(path, body) {
  const r = await fetch(`${SB_URL}/auth/v1/${path}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.msg || j?.error_description || j?.message || `Error ${r.status}`);
  return j;
}
function setAuth(j) {
  const pl = JSON.parse(atob(j.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  const md = pl.user_metadata || {};
  localStorage.setItem('saltolab_auth', JSON.stringify({ email: pl.email, name: md.full_name || md.name, pic: md.avatar_url || md.picture, at: j.access_token, rt: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }));
}
async function authTok() {
  const a = auth(); if (!a) return null;
  if (a.exp - Date.now() < 60e3) {
    try { setAuth(await authPost('token?grant_type=refresh_token', { refresh_token: a.rt })); }
    catch (e) { if (navigator.onLine) { localStorage.removeItem('saltolab_auth'); showAcc(); } throw e; }   // sesión caducada: hay que volver a entrar
  }
  return auth().at;
}
const accKeys = () => { const c = coach();
  return { team: db.team || null, ro: !!db.ro, ...(db.rol ? { rol: db.rol, cid: db.cid, chead: db.chead || '', cgrps: db.cgrps ?? null } : {}), coach: c && { tok: c.tok, name: c.name, aid: c.aid }, perfil: localStorage.getItem('saltolab_perfil'), obj: obGet(), self: selfId(), me: me(), inv: JSON.parse(localStorage.getItem('saltolab_inv') || '{}') }; };
async function accSave() {
  if (!auth()) return; const k = accKeys(), t = JSON.stringify(k);
  if (t === localStorage.getItem('saltolab_acck')) return;
  await rpc('sl_account_set', { k }, await authTok()); localStorage.setItem('saltolab_acck', t);
}
async function accEnter(j) {
  setAuth(j); $('#accMsg').textContent = 'Recuperando tus datos…';
  let k; try { k = await rpc('sl_account_get', {}, await authTok()); }
  catch (e) { localStorage.removeItem('saltolab_auth'); showAcc(); $('#accMsg').textContent = ''; throw e; }   // sesión rechazada: no queda a medias
  if (k && (k.team || k.coach)) {   // cuenta con datos: se traen a este teléfono
    if (db.team && k.team && db.team !== k.team && !await pregunta('Este teléfono ya sincroniza otros datos. ¿Cambiarlos por los de tu cuenta? Lo que solo esté en este teléfono no se borra.')) return showAcc();
    if (k.perfil) localStorage.setItem('saltolab_perfil', k.perfil);
    if (k.self) localStorage.setItem('saltolab_self', k.self);
    if (k.obj) localStorage.setItem('saltolab_obj', JSON.stringify(k.obj));
    if (k.inv) localStorage.setItem('saltolab_inv', JSON.stringify(k.inv));
    if (k.me) localStorage.setItem('saltolab_me', JSON.stringify(k.me));
    if (k.coach) setCoach({ ...k.coach, pushedAt: 0, from: [], seen: 0 });
    if (k.team && k.team !== db.team) { dropUntouchedDefault(); ['rol', 'cid', 'chead', 'cgrps', 'cname'].forEach(x => delete db[x]);
      Object.assign(db, { team: k.team, ro: !!k.ro, pushedAt: 0, pulledAt: null, ...(k.rol ? { rol: k.rol, cid: k.cid, chead: k.chead, cgrps: k.cgrps ?? null } : {}) }); persistLocal(); }
    localStorage.setItem('saltolab_acck', JSON.stringify(k));
    await sync(); location.reload(); return;
  }
  if (!db.team) await enterTeam(newCode(), true);   // cuenta nueva: se activa la copia en la nube
  await accSave(); showAcc(); $('#accMsg').textContent = 'Listo: tus datos se guardan en tu cuenta.';
}
function showAcc() {
  const a = auth(), g = $('#loginDlg'); $('#accOff').classList.toggle('hide', !!a); $('#accOn').classList.toggle('hide', !a);
  if (!a && !noAcc() && !g.open && !document.body.classList.contains('ath')) { $('#perfDlg').close(); $('#obDlg').close(); g.showModal(); }
  if (a && g.open) { g.close(); if (!perf) startOb(); }
  if (a) { $('#accWho').textContent = a.email; showMe(); } $('#perfCloseRow').classList.toggle('hide', !localStorage.getItem('saltolab_perfil'));
}
$('#accSend').onclick = async () => {
  const email = $('#accMail').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return $('#accMsg').textContent = 'Escribe un correo válido.';
  $('#accSend').disabled = true; $('#accMsg').textContent = 'Enviando…';
  try {
    await authPost('otp?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { email, create_user: true });
    $('#accCodeRow').classList.remove('hide'); $('#accCode').focus();
    $('#accMsg').textContent = `Te enviamos un código a ${email}. Escríbelo aquí (o toca el enlace del correo en este teléfono). Si no llega en un par de minutos, mira en spam.`;
  } catch (e) { $('#accMsg').textContent = /rate|seconds|limit/i.test(e.message) ? 'Se enviaron muchos correos seguidos. Espera unos minutos y vuelve a intentarlo.' : 'No se pudo enviar: ' + e.message; }
  finally { $('#accSend').disabled = false; }
};
$('#loginDlg').addEventListener('cancel', e => { if (!noAcc()) e.preventDefault(); });   // la primera vez hay que elegir: cuenta o sin cuenta
$('#accSkip').onclick = () => { localStorage.setItem('saltolab_noacc', '1'); $('#accMsg').textContent = ''; $('#loginDlg').close(); if (!perf) startOb(); };
fetch(`${SB_URL}/auth/v1/settings`, { headers: { apikey: SB_KEY } }).then(r => r.json()).then(j => $('#accGoogleRow').classList.toggle('hide', !j.external?.google)).catch(() => {});
$('#accGoogle').onclick = () => { $('#accMsg').textContent = 'Abriendo Google…';
  location.href = `${SB_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + location.pathname)}`; };
$('#accOk').onclick = async () => {
  const token = $('#accCode').value.replace(/\D/g, ''); if (token.length < 6) return $('#accMsg').textContent = 'Escribe el código que te llegó al correo.';
  try { await accEnter(await authPost('verify', { type: 'email', email: $('#accMail').value.trim(), token })); }
  catch (e) { $('#accMsg').textContent = /expired|invalid/i.test(e.message) ? 'El código no es válido o caducó. Pide otro.' : 'Error: ' + e.message; }
};
$('#accOut').onclick = async () => { if (!await pregunta('¿Salir de la cuenta? Los datos siguen en este teléfono y en la nube.')) return;
  localStorage.removeItem('saltolab_auth'); localStorage.removeItem('saltolab_acck'); $('#accMsg').textContent = ''; showAcc(); };
$('#perfClose').onclick = () => $('#perfDlg').close();
function me() { try { return JSON.parse(localStorage.getItem('saltolab_me')) || {}; } catch { return {}; } }
function showMe() {
  const m = me(), a = auth() || {}, name = m.name || a.name || '', foto = m.foto || a.pic;
  $('#meFoto').innerHTML = foto ? `<img src="${esc(foto)}" alt="" referrerpolicy="no-referrer">` : esc(initials(name || a.email));
  if (document.activeElement !== $('#meName')) $('#meName').value = name;
  $('#meRole').textContent = PERF[perf]?.n ?? ''; $('#meFotoOff').classList.toggle('hide', !m.foto);
  $('#meMAv').innerHTML = $('#meFoto').innerHTML;
  $('#meBtn').innerHTML = foto ? $('#meFoto').innerHTML : '<svg class="ic"><use href="#i-engranaje"/></svg>';   // sin foto: ajustes, para no confundirlo con el atleta
  $('#meMName').textContent = name || a.email || ''; $('#meMMail').textContent = [a.email, PERF[perf]?.n].filter(Boolean).join(' · ');
  const ic = $('#perfBtn .ic:not(.chev)'), av = $('#perfBtn .av');
  if (foto && a.email) { (av || ic.insertAdjacentElement('afterend', Object.assign(document.createElement('span'), { className: 'av' }))).innerHTML = `<img src="${esc(foto)}" alt="" referrerpolicy="no-referrer">`; ic.classList.add('hide'); }
  else { av?.remove(); ic.classList.remove('hide'); }
}
// el perfil del atleta es también su ficha: la foto le llega a su entrenador
async function saveMe(m) {
  localStorage.setItem('saltolab_me', JSON.stringify(m)); showMe(); accSave().catch(() => {});
  if (perf !== 'atleta') return;
  const c = coach(), at = c ? db.athletes.find(x => x.id === c.aid) : athlete();
  if (at) { if (m.foto) at.foto = m.foto; else delete at.foto; if (m.name) at.name = m.name; at.u = Date.now(); persist(); renderAthletes(); }
  if (c) try { await rpc('sl_athlete_photo', { token: c.tok, foto: m.foto ?? null }); } catch {}
}
// menú del botón de perfil (popover nativo: se cierra solo al tocar fuera o con Esc)
$('#meMenu').addEventListener('beforetoggle', e => {
  if (e.newState !== 'open') return;
  const r = $('#meBtn').getBoundingClientRect(); Object.assign($('#meMenu').style, { top: r.bottom + 8 + 'px', right: Math.max(12, innerWidth - r.right) + 'px' });
  const sp = SPORTS[sportOf(sportTarget())]?.n; $('#meMSport').textContent = perf === 'atleta' ? (sp ? `Mi deporte: ${sp}` : 'Mi deporte') : (sp ? `Deporte del atleta: ${sp}` : 'Deporte del atleta');
  $('#meMOut').textContent = auth() ? 'Salir de la cuenta' : 'Entrar o crear cuenta'; $('#meMDel').classList.toggle('hide', !auth());
  const o = perf === 'coach' ? 'atleta' : 'coach'; $('#meMRole').textContent = `Usar como ${PERF[o].n.toLowerCase()}`; $('#meMRole').dataset.to = o;
});
const meClose = () => $('#meMenu').hidePopover();
function sportTarget() { const c = perf === 'atleta' && coach(); return (c && db.athletes.find(x => x.id === c.aid)) || athlete(); }
$('#meMSport').onclick = () => { meClose(); editSport(sportTarget()); };
$('#meMEdit').onclick = () => { meClose(); $('#perfBtn').click(); };
$('#meMRole').onclick = e => { meClose(); pickPerf(e.target.dataset.to); };
$('#meMOut').onclick = () => { meClose(); if (auth()) $('#accOut').click(); else $('#loginDlg').showModal(); };
$('#meMDel').onclick = async () => { meClose();
  const c = coach();
  const t = 'Se borrarán tu cuenta y tus datos en la nube y en este teléfono: atletas, registros, perfil y avisos. No se puede deshacer.'
    + (c ? ' Lo que tu entrenador tenga guardado de ti sigue en su app.' : '') + '\n\nEscribe BORRAR para confirmar.';
  if (((await pedir(t, '', { si: 'Borrar' })) ?? '').trim().toUpperCase() !== 'BORRAR') return;
  try {
    if (typeof redBorraTodo === 'function') try { await redBorraTodo(); } catch {}   // fotos y perfil de la comunidad
    await rpc('sl_account_delete', {}, await authTok());
    const pc = pushCfg(); if (pc) try { await rpc('sl_push_del', { endpoint: pc.ep }); } catch {}
    try { await (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription())?.unsubscribe(); } catch {}
    Object.keys(localStorage).filter(k => k.startsWith('saltolab_') && k !== 'saltolab_lang').forEach(k => localStorage.removeItem(k));
    await aviso('Tu cuenta y tus datos se borraron.'); location.reload();
  } catch (e) { alert('No se pudo borrar la cuenta: ' + e.message + '. Revisa la conexión e inténtalo de nuevo.'); }
};
const meTool = (name, el) => { meClose(); setMode('tools'); toolOpen(TOOLS.find(x => x.t.startsWith(name))); if (el) $(el).scrollIntoView({ block: 'center' }); };
$('#meMPush').onclick = () => meTool('Recordatorios', '#avTitulo');
$('#meMRed').onclick = () => { meClose(); vIr('red'); };
$('#meMBk').onclick = () => meTool('Copia de seguridad');
// ---------- botón flotante: acciones rápidas ----------
(() => {
  const fab = $('#fab'), menu = $('#fabMenu'); if (!fab || !menu) return;
  const ACC = { cmj: VACIO_ACC.cmj, sprint: () => vIr('sprint'), gps: VACIO_ACC.gps, bienestar: VACIO_ACC.bienestar, atleta: VACIO_ACC.atleta,
    equipo: () => $('#teamBtn').click(), red: () => vIr('red'), entreno: () => vIr('entreno'),
    calent: () => { if (mode !== 'tools') tabHist.push(mode); lesTool('Calentamiento preventivo'); scrollTo({ top: 0 }); } };
  menu.addEventListener('beforetoggle', e => { if (e.newState !== 'open') return;
    menu.querySelector('[data-fab="atleta"]').classList.toggle('hide', !esCoach());
    $('#fabEqL').textContent = $('#teamLbl').textContent;
    menu.querySelectorAll('.fabGrid button:not(.hide)').forEach((b, i) => b.style.setProperty('--i', i)); });   // orden de la cascada
  menu.addEventListener('toggle', e => { const abre = e.newState === 'open'; fab.classList.toggle('abierto', abre);
    if (abre) { fab.classList.remove('boom'); void fab.offsetWidth; fab.classList.add('boom'); }   // reinicia la onda en cada apertura
    sonido(abre ? 'fabAbre' : 'fabCierra'); });
  fab.querySelector('.fabOnda')?.addEventListener('animationend', () => fab.classList.remove('boom'));
  menu.addEventListener('click', e => { const b = e.target.closest('[data-fab]'); if (!b) return; try { menu.hidePopover(); } catch {} ACC[b.dataset.fab]?.(); });
})();
// instalar: Chrome/Android dan el aviso del sistema; en iPhone se explica el paso; instalada ya no se muestra
let instEv = null;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent), installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const showInst = () => $('#meMInst').classList.toggle('hide', installed() || !(instEv || isIOS));
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; showInst(); });
addEventListener('appinstalled', () => { instEv = null; showInst(); });
showInst();
$('#meMInst').onclick = async () => { meClose();
  if (instEv) { instEv.prompt(); await instEv.userChoice; instEv = null; showInst(); }
  else alert('En Safari, toca el botón Compartir y luego «Agregar a pantalla de inicio».'); };
$('#meFoto').onclick = async () => { const x = await pickPhoto(); if (x) saveMe({ ...me(), foto: x }); };
$('#meFotoOff').onclick = () => { const m = me(); delete m.foto; saveMe(m); };
$('#meName').onchange = () => { const n = $('#meName').value.trim().slice(0, 60); if (n) saveMe({ ...me(), name: n }); };
$('#perfBtn').addEventListener('click', showAcc);
// vuelta desde el enlace del correo o desde Google: #access_token=…
{ const go = new URLSearchParams(location.search).get('go');   // atajos del ícono de la app
  if (go) { history.replaceState(null, '', location.pathname); setTimeout(() => go === 'cmj' ? firstCmj() : go === 'lista' ? (setMode('cmp'), subOpen(subCards('cmp').findIndex(c => c.contains($('#atSave'))))) : ['videos', 'equipo', 'red', 'plan'].includes(go) ? avisoIr(go) : setMode('home'), 400); } }   // también los avisos: ?go=videos…
{ const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('access_token')) { history.replaceState(null, '', location.pathname); accEnter(Object.fromEntries(h)).catch(e => alert('No se pudo entrar: ' + e.message)); }
  else if (h.get('error_description')) { history.replaceState(null, '', location.pathname); alert('No se pudo entrar: ' + h.get('error_description').replace(/\+/g, ' ')); } }
showAcc();

// ---------- avisos al teléfono con la app cerrada ----------
// Web: Web Push; el servidor despierta al teléfono y el service worker pide sus avisos (sl_push_pend).
// App de Android: notificaciones de Firebase en el canal «impetu_avisos», que suena con el tono propio de Ímpetu.
// Avisos: el aviso diario (a la hora elegida) y lo que pasa en el equipo (plan, vídeos, lesiones…) y en Comunidad.
const VAPID_PUB = 'BEyyJGpcc1fbFELQ-hL3M4SelEEUkWmmbqHghmpt7-rqkspoq1vThf-k1p_Nx_xc6ZsBWhnTMStpuNxEv3CxVBo';
const PN = NATIVE ? Capacitor.Plugins?.PushNotifications ?? null : null, AV_VIBRA = [60, 40, 60, 40, 180];
const AV_TIPOS = {   // [clave, texto, a quién]
  coach: [['video', 'Un atleta te envía un vídeo'], ['lesion', 'Un atleta registra una lesión'], ['bienestar', 'Un atleta marca un bienestar bajo (12 de 25 o menos)'], ['enfermo', 'Un atleta avisa que está enfermo'], ['equipo', 'Un atleta se une a tu equipo']],
  atleta: [['plan', 'Tu entrenador cambia tu plan o te asigna una rutina'], ['nota', 'Tu entrenador comenta tu vídeo o te deja una nota'], ['evento', 'Hay una competición nueva en el calendario']],
  red: [['red', 'Comunidad: comentarios, seguidores y retos'], ['like', 'Comunidad: «me gusta»']]
};
function pushCfg() { try { return JSON.parse(localStorage.getItem('saltolab_push')); } catch { return null; } }
function pushCfgSet(c) { localStorage.setItem('saltolab_push', JSON.stringify(c)); }
function pushTexts() {
  const isCoach = localStorage.getItem('saltolab_perfil') === 'coach', a = (coach() && db.athletes.find(x => x.id === coach().aid)) || athlete(), out = {};
  for (let i = 0; i < 8; i++) {
    const d = new Date(); d.setDate(d.getDate() + i); const k = dayKey(d), msg = [];
    if (isCoach) {
      const n = crew().filter(x => db.plans.some(p => p.athlete === x.id && dayKey(p.date) === k && p.type !== 'Descanso')).length;
      if (n) msg.push(`Hoy hay sesión planificada para ${n} atleta${n > 1 ? 's' : ''}.`);
    } else if (a) {
      const p = REM.plan && db.plans.find(x => x.athlete === a.id && dayKey(x.date) === k);
      if (p) msg.push(p.type === 'Descanso' ? 'Hoy toca descanso.' : `Hoy toca: ${p.type}${p.min ? ` · ${p.min} min` : ''}${p.rpe ? ` · esfuerzo ${p.rpe}/10` : ''}.`);
      const W = db.wellness.filter(w => w.athlete === a.id);   // solo a quien ya usa el cuestionario
      if (REM.well && W.length && !W.some(w => dayKey(w.date) === k)) msg.push('Responde el cuestionario de bienestar.');
    }
    if (msg.length) out[k] = msg.map(T).join(' ');
  }
  return out;
}
async function pushSave() {
  const c = pushCfg(); if (!c || !navigator.onLine) return;
  const [h, m] = (c.hour || '07:00').split(':').map(Number), n = new Date(); n.setHours(h, m, 0, 0); if (n <= Date.now()) n.setDate(n.getDate() + 1);
  const texts = c.diario === false ? {} : pushTexts(), sig = JSON.stringify([c.hour, texts, dayKey(Date.now())]);
  if (sig !== c.sig) { await rpc('sl_push_set', { endpoint: c.ep, next_at: n.toISOString(), tz: -n.getTimezoneOffset(), texts }); pushCfgSet({ ...pushCfg(), sig }); }
  await avisosYo();
}
// quién es este teléfono para el servidor: con el mismo código o enlace con que ya sincroniza (entrenador, ayudante o atleta)
function avQuien() {
  const at = coach()?.tok || athTok(), coachP = localStorage.getItem('saltolab_perfil') === 'coach';
  if (db.team && !db.ro && (coachP || !at)) return db.rol ? { rol: 'coach', ctok: db.team } : { rol: 'coach', code: db.team };
  if (at) return { rol: 'atleta', atok: at };
  return { rol: null };
}
async function avisosYo() {
  const c = pushCfg(); if (!c || !navigator.onLine) return;
  const q = avQuien(), args = { endpoint: c.ep, code: q.code ?? null, ctok: q.ctok ?? null, atok: q.atok ?? null, prefs: c.prefs || {}, diario: c.diario !== false };
  const sig = JSON.stringify(args) + '|' + (auth()?.email || '');
  if (sig === c.yo) return;
  await rpc('sl_avisos_yo', args, auth() ? await authTok().catch(() => null) : null);
  pushCfgSet({ ...pushCfg(), yo: sig });
}
// app de Android: canal con el tono propio y token de Firebase (el canal no se puede cambiar después: su sonido queda fijo)
let pnListo = null;
function pnEscucha() {
  if (!PN || pnListo) return pnListo; 
  pnListo = new Promise((ok, no) => {
    PN.addListener('registration', t => ok('fcm:' + t.value));
    PN.addListener('registrationError', e => no(new Error(e?.error || 'Firebase no respondió')));
  });
  PN.addListener('pushNotificationReceived', n => avisoLlega([{ titulo: n.title, cuerpo: n.body, ir: n.data?.ir }]));   // con la app abierta
  PN.addListener('pushNotificationActionPerformed', a => avisoIr(a.notification?.data?.ir));
  return pnListo;
}
async function pushNativo() {
  await PN.createChannel({ id: 'impetu_avisos', name: 'Avisos de Ímpetu', description: 'Plan, vídeos, lesiones, Comunidad y el aviso diario', importance: 4, sound: 'impetu_aviso.wav', vibration: true, lights: true, lightColor: '#73E2A7', visibility: 1 });
  let p = await PN.checkPermissions(); if (p.receive !== 'granted') p = await PN.requestPermissions();
  if (p.receive !== 'granted') throw new Error('no diste permiso para notificaciones. Puedes activarlo en Ajustes → Apps → Ímpetu → Notificaciones');
  const tok = pnEscucha(); await PN.register();
  return Promise.race([tok, new Promise((_, no) => setTimeout(() => no(new Error('Firebase no respondió; revisa la conexión e inténtalo de nuevo')), 15000))]);
}
async function pushWeb() {
  if (NATIVE) throw new Error('esta versión de la app de Android todavía no trae los avisos. Llegan con la próxima actualización');   // la app nativa no usa el service worker
  if (!('PushManager' in window) || !navigator.serviceWorker || !('Notification' in window))
    throw new Error('este navegador no permite avisos con la app cerrada. En iPhone (iOS 16.4 o más) primero instala la app: Compartir → «Añadir a pantalla de inicio», y ábrela desde el ícono');
  if (await Notification.requestPermission() !== 'granted') throw new Error('no diste permiso para notificaciones. Puedes activarlo en los ajustes del navegador para esta página');
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('la app no terminó de instalarse; recarga la página e inténtalo de nuevo')), 8000))]), key = Uint8Array.from(atob(VAPID_PUB.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
  const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  return sub.endpoint;
}
function showPush() {
  const c = pushCfg(); $('#pushOn').classList.toggle('hide', !!c); $('#pushOff').classList.toggle('hide', !c); $('#avOpc').classList.toggle('hide', !c);
  $('#avTono').textContent = T(PN ? 'Suenan con el tono de Ímpetu.' : 'Con la app abierta suenan con el tono de Ímpetu. Con la app cerrada el teléfono usa su tono de notificaciones, porque los navegadores no dejan poner uno propio; en la app de Android suenan con el tono de Ímpetu.');
  if (!c) return;
  $('#pushHour').value = c.hour || '07:00'; $('#avDiario').checked = c.diario !== false; $('#pushHour').disabled = c.diario === false;
  const q = avQuien(), P = c.prefs || {}, L = [...(q.rol ? AV_TIPOS[q.rol] : []), ...(auth() ? AV_TIPOS.red : [])];
  const fila = ([k, t]) => `<label class="chk avChk"><input type="checkbox" data-av="${k}"${P[k] ?? k !== 'like' ? ' checked' : ''}> ${esc(T(t))}</label>`;
  $('#avTipos').innerHTML = L.map(fila).join('') + (q.rol ? '' : `<p class="mut" style="margin:4px 0 0">${esc(T('Para los avisos del equipo, une este teléfono a tu equipo en Equipo (con tu código de entrenador o el enlace que te envió tu entrenador).'))}</p>`)
    + (auth() ? '' : `<p class="mut" style="margin:4px 0 0">${esc(T('Con una cuenta también te avisa de Comunidad: comentarios, seguidores y retos.'))}</p>`);
  $('#avTipos').querySelectorAll('[data-av]').forEach(x => x.onchange = () => { const c2 = pushCfg(); if (!c2) return; pushCfgSet({ ...c2, prefs: { ...(c2.prefs || {}), [x.dataset.av]: x.checked } }); avisosYo().catch(() => {}); });
}
$('#pushOn').onclick = async () => {
  const msg = t => $('#pushMsg').textContent = t; msg(T('Activando…'));
  try {
    const ep = PN ? await pushNativo() : await pushWeb();
    pushCfgSet({ ep, hour: $('#pushHour').value || '07:00', diario: true, prefs: {} });
    await pushSave(); showPush(); msg(T('Listo: te avisaremos de lo que pase en el equipo y cada día a las {} si hay algo planificado.').replace('{}', pushCfg().hour));
  } catch (e) { localStorage.removeItem('saltolab_push'); showPush(); msg(T('No se pudieron activar:') + ' ' + T(e.message) + '.'); }
};
$('#pushOff').onclick = async () => {
  const c = pushCfg(); localStorage.removeItem('saltolab_push'); showPush(); $('#pushMsg').textContent = T('Avisos desactivados.');
  if (c) try { await rpc('sl_push_del', { endpoint: c.ep }); } catch {}
  if (PN) { try { await PN.unregister(); } catch {} return; }
  try { await (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription())?.unsubscribe(); } catch {}
};
$('#pushHour').onchange = () => { const c = pushCfg(); if (!c) return; pushCfgSet({ ...c, hour: $('#pushHour').value || '07:00', sig: '' }); pushSave().catch(() => {}); };
$('#avDiario').onchange = () => { const c = pushCfg(); if (!c) return; pushCfgSet({ ...c, diario: $('#avDiario').checked, sig: '' }); $('#pushHour').disabled = !$('#avDiario').checked; pushSave().catch(() => {}); };
$('#avSonido').onclick = () => { sndDespierta(); setTimeout(() => sonido('aviso'), 30); navigator.vibrate?.(AV_VIBRA); };
$('#avPrueba').onclick = async () => {
  const c = pushCfg(), msg = t => $('#pushMsg').textContent = t; if (!c) return;
  try { await pushSave(); await rpc('sl_avisos_prueba', { endpoint: c.ep }); msg(T('Aviso de prueba enviado. Si tienes la app abierta, suena aquí; ciérrala o bloquea el teléfono para verlo como notificación.')); }
  catch (e) { msg(T('No se pudo enviar:') + ' ' + T(e.message)); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) pushSave().catch(() => {}); });   // al cerrar la app se envían los textos al día
// un aviso que llega con la app abierta y a la vista: suena el tono de Ímpetu y sale una franja arriba (tocarla lleva a lo avisado)
function avisoLlega(L) {
  if (!L?.length) return;
  sonido('aviso'); navigator.vibrate?.(AV_VIBRA);
  const a = L[L.length - 1], b = document.createElement('button'); b.type = 'button'; b.className = 'avisoT'; b.setAttribute('role', 'status');
  b.innerHTML = `<svg class="ic t" aria-hidden="true"><use href="#i-campana"/></svg><span><b>${esc(a.titulo || 'Ímpetu')}</b>${esc(a.cuerpo || '')}${L.length > 1 ? ` <i>${esc(T('y {} más').replace('{}', L.length - 1))}</i>` : ''}</span>`;
  b.onclick = () => { b.remove(); avisoIr(a.ir); };
  $$('.avisoT').forEach(x => x.remove()); document.body.append(b); setTimeout(() => b.classList.add('fuera'), 6000); setTimeout(() => b.remove(), 6500);
  if (mode === 'red' || a.ir === 'red') typeof redMiraAvisos === 'function' && redMiraAvisos();
}
function avisoIr(k) {
  if (k === 'videos') vidIr();
  else if (k === 'equipo') { setMode(localStorage.getItem('saltolab_perfil') === 'coach' ? 'cmp' : 'home'); scrollTo({ top: 0 }); }
  else if (k === 'red') setMode('red');
  else setMode('home');
}
navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.avisos) avisoLlega(e.data.avisos); else if (e.data?.ir) avisoIr(e.data.ir); });
if (PN && pushCfg()) pnEscucha();   // para oír los avisos que llegan con la app abierta y abrir el que se toca
showPush(); pushSave().catch(() => {});

if (perf) applyPerf(perf);
else { renderToolHub(); $('nav button.on').click(); if (auth() || noAcc()) startOb(); }
sync();

// ---------- pulido: movimiento corto, tira de cuadros y pantalla de carga ----------
const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// cambio de pantalla: cuando la pantalla nueva ya está puesta, entra deslizándose un poco desde el lado de la pestaña tocada
function navPos() {   // posición de la pestaña activa: barra de abajo y, dentro de Medir, la sub-pestaña
  const on = l => l.findIndex(x => x.classList.contains('on'));
  return [on([...$$('#tabbar button:not(.hide)')]), on([...$$('nav.seg button')])];
}
function desliza(pa, pb) {   // se llama también al arrancar, antes de que exista «calma»
  sonido('pestana');
  const m = $('main'); if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d = pb[0] !== pa[0] ? pb[0] - pa[0] : pb[1] - pa[1];
  m.style.setProperty('--dx', (d > 0 ? 14 : d < 0 ? -14 : 0) + 'px');
  m.classList.remove('desliza'); void m.offsetWidth; m.classList.add('desliza');
  clearTimeout(m._fin); m._fin = setTimeout(() => {
    m.classList.remove('desliza');
    // al quitar la clase, el navegador vuelve a empezar «aparece» en cada tarjeta y la pantalla parpadea otra vez: se terminan antes de pintar
    m.getAnimations?.({ subtree: true }).forEach(a => { if (a.animationName === 'aparece') a.finish(); });
  }, 260);
}
// al guardar: el número sube contando hasta el resultado y el teléfono vibra
function cuenta(el, x, dec, unit) {
  if (!el || !isFinite(x) || calma()) return;
  const t0 = performance.now(), D = 650, txt = el.innerHTML;
  const paso = t => { const k = Math.min(1, (t - t0) / D), e = 1 - (1 - k) ** 3;
    el.textContent = fx(x * e, dec, unit); if (k < 1) requestAnimationFrame(paso); else el.innerHTML = txt; };
  requestAnimationFrame(paso);
  el.classList.remove('late'); void el.offsetWidth; el.classList.add('late');
}
$('#save').addEventListener('click', () => { if (!current || resSavedId == null) return;
  const j = db.jumps.find(x => x.id === resSavedId); if (!j || Math.abs(j.h - current.h) > 1e-6) return;
  cuenta($('#height'), j.h, 1, 'cm'); navigator.vibrate?.($('#jCtx .rc.pr') ? [40, 50, 40, 50, 160] : [40, 50, 90]); if ($('#jCtx .rc.pr')) destello($('#height')); else sonido('guardado'); });
// tira de cuadros: los cuadros marcados de despegue y aterrizaje, para ver de dónde sale la medida
function stripShot(k) {
  if (!['contact', 'takeoff', 'landing'].includes(k) || !v.videoWidth) return;
  try { const c = document.createElement('canvas'), w = 240; c.width = w; c.height = Math.round(w * v.videoHeight / v.videoWidth);
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); SHOTS[k] = { src: c.toDataURL('image/jpeg', 0.7), f: marks[k] }; } catch {}
}
function stripShow() {
  const el = $('#jStrip'); if (!el) return;
  const to = SHOTS.takeoff?.f === marks.takeoff ? SHOTS.takeoff : null, ld = SHOTS.landing?.f === marks.landing ? SHOTS.landing : null;
  const ct = $('#type').value === 'DJ' && SHOTS.contact?.f === marks.contact ? SHOTS.contact : null;
  if (!current || !to || !ld) return void (el.classList.add('hide'), el.innerHTML = '');
  const fr = (s, l) => `<figure><img src="${s.src}" alt=""><figcaption>${l}<small>f${s.f}</small></figcaption></figure>`;
  el.innerHTML = (ct ? fr(ct, 'Contacto') + `<i>${Math.round(current.ct)} ms</i>` : '') + fr(to, 'Despegue') + `<i>${Math.round(current.ft)} ms<small>en el aire</small></i>` + fr(ld, 'Aterrizaje');
  el.classList.remove('hide');
}
// pantalla de carga: se va en cuanto la app está lista
setTimeout(() => { const s = $('#splash'); if (!s) return; s.classList.add('fuera'); setTimeout(() => s.remove(), 400); }, calma() ? 0 : 450);

// ---------- animaciones: destello de récord y toque de luz (nada de esto corre con «reducir movimiento») ----------
const quieta = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function estalla(el, tipo = 'cor') {   // «me gusta»: corazones que saltan del botón; «seguir»: anillo y chispas de color
  if (!el || quieta()) return;
  const r = (el.querySelector('.ic') || el).getBoundingClientRect(); if (!r.width) return;
  const d = document.createElement('div'); d.className = 'estalla ' + tipo; d.setAttribute('aria-hidden', 'true');
  d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height / 2 + 'px';
  d.append(document.createElement('i'));
  const n = tipo === 'cor' ? 7 : 10;
  for (let i = 0; i < n; i++) { const b = document.createElement('b'); b.style.setProperty('--a', (i * 360 / n + (Math.random() * 18 - 9)) + 'deg');
    b.style.setProperty('--d', (34 + Math.random() * 22) + 'px'); b.style.animationDelay = Math.random() * 60 + 'ms';
    if (tipo === 'cor') b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21Z"/></svg>';
    d.append(b); }
  document.body.append(d); setTimeout(() => d.remove(), 1000);
}
setTimeout(() => $('#intro')?.remove(), 1300);   // el logo de entrada ya terminó (y con «menos movimiento» ni se ve)
function destello(el) {   // ondas de luz y chispas que salen del número al guardar una marca nueva
  if (el) sonido('record');
  if (!el || quieta()) return;
  const r = el.getBoundingClientRect(); if (!r.width) return;
  const d = document.createElement('div'); d.className = 'destello'; d.setAttribute('aria-hidden', 'true');
  d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height / 2 + 'px';
  for (let i = 0; i < 3; i++) d.append(document.createElement('i'));
  for (let i = 0; i < 12; i++) { const b = document.createElement('b'); b.style.setProperty('--a', i * 30 + 'deg'); d.append(b); }
  document.body.append(d); setTimeout(() => d.remove(), 1400);
}
addEventListener('pointerdown', e => {   // un brillo verde donde se toca un botón
  const b = e.target.closest?.('button, [role="button"], .tgrid a, summary');
  if (!b || b.disabled || e.button > 0 || quieta()) return;
  const t = document.createElement('span'); t.className = 'toqueLuz'; t.setAttribute('aria-hidden', 'true');
  t.style.left = e.clientX + 'px'; t.style.top = e.clientY + 'px';
  document.body.append(t); setTimeout(() => t.remove(), 600);
}, { passive: true });
function trazas() {   // la línea espera a que la gráfica se vea en pantalla para dibujarse
  const sv = [...document.querySelectorAll('svg.trazaEsp:not(.vigilada)')]; if (!sv.length) return;
  if (!window.IntersectionObserver) return sv.forEach(x => x.classList.remove('trazaEsp'));
  const io = trazas.io ??= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('trazaEsp'); io.unobserve(e.target); } }), { threshold: 0.4 });
  sv.forEach(x => { x.classList.add('vigilada'); io.observe(x); });
}

// ---------- animaciones 2: escaneo de la figura, celebración, esqueleto del análisis y partículas de Hoy ----------
// Son declaraciones de función (no const) porque setMode y det las llaman antes de llegar a esta parte del archivo.
function sinMov() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
function escanea() {   // una línea de luz sube por la figura y los datos aparecen a su paso
  const f = $('.hFig'); if (!f || sinMov() || document.hidden || $('#splash') || Date.now() - (escanea.at || 0) < 1600) return;
  escanea.at = Date.now(); sonido('escaneo');
  const dl = y => ((1 - y / 100) * 1.25).toFixed(2) + 's';
  $$('#hTags .hTag, #hTags .hDot').forEach(e => e.style.setProperty('--sd', dl(parseFloat(e.style.top) || 50)));
  [...$('#hLines').children].forEach(l => l.style.setProperty('--sd', dl(+l.getAttribute('y1') || 50)));
  f.classList.remove('escanea'); void f.offsetWidth; f.classList.add('escanea');
  clearTimeout(escanea.t); escanea.t = setTimeout(() => f.classList.remove('escanea'), 2200);
}
function celebra(tit, partes) {   // lluvia de luz y una tarjeta con el logro; con «reducir movimiento» solo la tarjeta
  $('.celebra')?.remove();
  const d = document.createElement('div'), q = sinMov(), C = ['var(--acc)', 'var(--cyan)', 'var(--gold)', '#fff'];
  d.className = 'celebra'; d.setAttribute('role', 'status');
  d.innerHTML = (q ? '' : '<i></i><i></i><i></i>' + Array.from({ length: 40 }, (_, i) => `<b style="--a:${i * 9 + Math.round(Math.random() * 8)}deg;--r:${120 + Math.round(Math.random() * 140)}px;--t:${(1 + Math.random() * .8).toFixed(2)}s;--c:${C[i % 4]}"></b>`).join(''))
    + `<div class="celTxt"><svg class="ic" aria-hidden="true"><use href="#i-trofeo"/></svg><small>${esc(tit)}</small><strong>${partes.map(x => `<span>${esc(x)}</span>`).join(' ')}</strong></div>`;
  document.body.append(d); navigator.vibrate?.([60, 60, 60, 60, 220]); sonido('logro');
  setTimeout(() => d.remove(), 3200);
}
function logros() {   // compara los retos y objetivos cumplidos con los ya celebrados (por atleta, en este teléfono)
  const a = athlete(); if (!a || db.ro) return;
  const mine = r => r.athlete === a.id, wk = t => Math.floor((Date.parse(t) / 864e5 + 3) / 7), w0 = wk(new Date().toISOString()), got = [];
  const plN = db.plans.filter(x => mine(x) && wk(x.date) === w0 && x.type !== 'Descanso').length, goalS = plN || 3;
  if (new Set(db.sessions.filter(x => mine(x) && wk(x.date) === w0).map(x => dayKey(x.date))).size >= goalS) got.push(['s' + w0, '¡Reto cumplido!', [`${goalS} sesiones esta semana`]]);
  const cj = db.jumps.filter(j => mine(j) && j.type === 'CMJ' && !(j.load > 0)), p4 = cj.filter(j => wk(j.date) < w0 && wk(j.date) >= w0 - 4).map(j => j.h), nw = cj.filter(j => wk(j.date) === w0).map(j => j.h);
  if (p4.length && nw.length && Math.max(...nw) >= Math.max(...p4) + 1) got.push(['c' + w0, '¡Reto cumplido!', [`CMJ de ${fx(Math.max(...p4) + 1, 1, 'cm')}`]]);
  const gs = db.goals.filter(mine).sort((x, y) => y.u - x.u).filter((g, i, L) => L.findIndex(h => h.metric === g.metric) === i);
  if (gs.length) { const MS = metrics(a.id);
    gs.forEach(g => { const m = MS.find(x => x.label === g.metric); if (m && goalStatus(g, m, a.id).reached) got.push(['g' + g.id, '¡Objetivo cumplido!', [g.metric, fx(g.target, m.dec, m.unit)]]); }); }
  let S; try { S = JSON.parse(localStorage.getItem('saltolab_logros') || '{}'); } catch { S = {}; }
  const seen = S[a.id], nuevo = seen ? got.filter(x => !seen.includes(x[0])) : [];   // la primera vez solo se anota, sin celebrar lo de antes
  if (seen && !nuevo.length) return;
  S[a.id] = [...new Set([...(seen || []), ...got.map(x => x[0])])].slice(-60); localStorage.setItem('saltolab_logros', JSON.stringify(S));
  if (nuevo.length) celebra(nuevo[0][1], nuevo[0][2]);
}
function anaPct(p) {   // anillo con el porcentaje mientras se analiza el vídeo (null = terminó)
  const h = $('#anaHud'); if (!h) return;
  if (p == null) { const c = $('#anaC'); c?.getContext('2d').clearRect(0, 0, c.width, c.height); return; }
  const n = Math.max(0, Math.min(100, Math.round(p)));
  if (h.dataset.p === String(n)) return; h.dataset.p = n;
  h.querySelector('.p').setAttribute('stroke-dashoffset', 100 - n); h.querySelector('b').textContent = n + '%';
}
function anaLienzo() {   // el lienzo encima del vídeo y cómo pasar de píxeles del vídeo a la pantalla (con bandas negras)
  const c = $('#anaC'); if (!c || !v.videoWidth || sinMov()) return null;
  const r = c.getBoundingClientRect(), vr = v.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (!r.width) return null;
  if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height);
  const vw = v.videoWidth, vh = v.videoHeight, k = Math.min(vr.width / vw, vr.height / vh), ox = vr.left - r.left + (vr.width - vw * k) / 2, oy = vr.top - r.top + (vr.height - vh * k) / 2;
  return { g, X: x => ox + x * k, Y: y => oy + y * k, vw, vh };
}
function anaPose(P) {   // puntos del cuerpo que va encontrando el detector, frame a frame
  const L = P && anaLienzo(); if (!L) return; const { g, X, Y } = L;
  g.lineCap = 'round'; g.lineWidth = 2; g.strokeStyle = 'rgba(103,212,240,.55)'; g.shadowColor = '#67d4f0'; g.shadowBlur = 8;
  POSE_LINES.forEach(([a, b]) => { g.beginPath(); g.moveTo(X(P[a][0]), Y(P[a][1])); g.lineTo(X(P[b][0]), Y(P[b][1])); g.stroke(); });
  g.fillStyle = '#73e2a7'; g.shadowColor = '#73e2a7'; g.shadowBlur = 12;
  [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 31, 32].forEach(i => { g.beginPath(); g.arc(X(P[i][0]), Y(P[i][1]), 3.5, 0, 7); g.fill(); });
}
function anaPies(box, a, ref, w) {   // «Detectar salto» mira la franja de los pies: cada punto se enciende cuanto más cambia esa zona
  const L = anaLienzo(); if (!L) return; const { g, X, Y, vw, vh } = L, [u0, v0, u1, v1] = box, N = 14, h = a.length / w;
  const x0 = X(u0 * vw), x1 = X(u1 * vw), ym = Y((v0 + v1) / 2 * vh);
  g.setLineDash([5, 5]); g.lineWidth = 1.5; g.strokeStyle = 'rgba(103,212,240,.6)'; g.strokeRect(x0, Y(v0 * vh) - 8, x1 - x0, Y(v1 * vh) - Y(v0 * vh) + 16); g.setLineDash([]);
  for (let j = 0; j < N; j++) {
    let s = 0, n = 0; const c0 = Math.floor(j * w / N), c1 = Math.floor((j + 1) * w / N);
    for (let y = 0; y < h; y++) for (let x = c0; x < c1; x++) { const i = y * w + x; s += Math.abs(a[i] - ref[i]); n++; }
    const d = Math.min(1, (n ? s / n : 0) / 40), x = x0 + (j + .5) * (x1 - x0) / N;
    g.fillStyle = `rgba(115,226,167,${.25 + .75 * d})`; g.shadowColor = '#73e2a7'; g.shadowBlur = 4 + 14 * d;
    g.beginPath(); g.arc(x, ym, 2.5 + 4 * d, 0, 7); g.fill();
  }
}
function particulas() {   // puntos de luz que flotan detrás de Hoy: pocos, a 30 por segundo y parados fuera de Hoy o con la app oculta
  const c = $('#hPart'); if (!c) return;
  const P = particulas, ok = () => mode === 'home' && !document.hidden && !sinMov() && !LOWEND && c.offsetWidth > 0;
  if (!ok()) { c.classList.remove('on'); return; }
  c.classList.add('on'); if (P.raf) return;
  const g = c.getContext('2d'); let last = 0;
  P.pts ??= Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, s: .004 + Math.random() * .01, f: Math.random() * 6.3, c: Math.random() < .7 ? 0 : 1 }));
  const paso = t => {
    if (!ok()) { P.raf = 0; c.classList.remove('on'); return; }
    P.raf = requestAnimationFrame(paso); if (t - last < 33) return; const dt = Math.min(.1, (t - last) / 1000 || .033); last = t;
    const dpr = Math.min(1.5, devicePixelRatio || 1), W = c.offsetWidth, H = c.offsetHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const col = document.documentElement.dataset.tema === 'claro' ? ['15,138,85', '11,132,165'] : ['115,226,167', '103,212,240'];
    P.pts.forEach(p => { p.y -= p.s * dt * 6; p.f += dt * .8; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      const al = .25 + .35 * (.5 + .5 * Math.sin(p.f * 2)), x = (p.x + .012 * Math.sin(p.f)) * W, y = p.y * H;
      g.fillStyle = `rgba(${col[p.c]},${al})`; g.beginPath(); g.arc(x, y, p.r, 0, 7); g.fill();
      g.fillStyle = `rgba(${col[p.c]},${al * .18})`; g.beginPath(); g.arc(x, y, p.r * 3.5, 0, 7); g.fill(); });
  };
  P.raf = requestAnimationFrame(paso);
}
document.addEventListener('visibilitychange', particulas);
setTimeout(() => { if (mode === 'home') escanea(); particulas(); }, sinMov() ? 0 : 1000);   // después de la portada

// ---------- esqueleto que sigue a la persona en el vídeo ----------
// Al reproducir: detector en modo vídeo, que sigue a la persona de un frame al siguiente y la vuelve a buscar si la pierde
// (por ejemplo en un movimiento muy rápido). Parado o frame a frame: detector de imagen sobre ese frame exacto, sin suavizado,
// y se guarda para redibujarlo al momento si se vuelve a él. Se apaga mientras la app analiza o se mide un ángulo a mano.
// ponytail: el detector completo pide un teléfono decente; si tarda más de ~45 ms por frame se pasa al ligero.
var TRK = { on: localStorage.getItem('saltolab_trk') ? localStorage.getItem('saltolab_trk') === '1' : !LOWEND, lite: LOWEND,
  vid: null, vidLite: null, carga: null, ts: 0, base: 0, F: new Map(), skip: false, busy: false, dt: null, n: 0, loop: false, raf: 0 };
const TRK_LINES = [...POSE_LINES, [0, 11], [0, 12], [15, 19], [16, 20], [27, 29], [29, 31], [28, 30], [30, 32]];
const TRK_DOTS = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
function trkActivo() {
  return TRK.on && !!v.src && !pose.on && !ang.on && !det.busy && !TRK.skip && !document.hidden && v.offsetWidth > 0 && v.videoWidth > 0;
}
function trkVid() {   // detector en modo vídeo (completo o ligero); con GPU si se puede
  if (TRK.vid && TRK.vidLite === TRK.lite) return Promise.resolve(TRK.vid);
  if (TRK.carga) return TRK.carga;
  const n = TRK.lite ? 'lite' : 'full';
  return TRK.carga = (async () => {
    const { FilesetResolver, PoseLandmarker } = await import(POSE_V + '/vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(POSE_V + '/wasm');
    const mk = delegate => PoseLandmarker.createFromOptions(files, { runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.6,   // con poca confianza vuelve a buscar a la persona
      baseOptions: { delegate, modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${n}/float16/latest/pose_landmarker_${n}.task` } });
    const m = await mk('GPU').catch(() => mk('CPU'));
    try { TRK.vid?.close?.(); } catch {}
    Object.assign(TRK, { vid: m, vidLite: TRK.lite, ts: 0, base: 0, n: 0, dt: null });
    return m;
  })().finally(() => { TRK.carga = null; });
}
function trkStamp(t) {   // el detector pide tiempos crecientes: al volver atrás o repetir, se sigue contando hacia delante
  let ms = TRK.base + t * 1000;
  if (ms <= TRK.ts) { TRK.base += TRK.ts - ms + 1000; ms = TRK.base + t * 1000; }
  return TRK.ts = ms;
}
const trkPts = L => L ? L.map(q => [q.x * v.videoWidth, q.y * v.videoHeight, q.visibility ?? 1]) : null;
function trkDraw(P) {
  const c = $('#trkC'); if (!c) return;
  const r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  if (!P || !trkActivo()) return;
  const vr = v.getBoundingClientRect(), vw = v.videoWidth, vh = v.videoHeight, k = Math.min(vr.width / vw, vr.height / vh);
  const ox = vr.left - r.left + (vr.width - vw * k) / 2, oy = vr.top - r.top + (vr.height - vh * k) / 2;
  g.scale(dpr, dpr); const X = i => ox + P[i][0] * k, Y = i => oy + P[i][1] * k, lw = Math.max(2.5, Math.min(4, vr.width / 140));
  g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = '#73e2a7'; g.shadowColor = 'rgba(115,226,167,.75)'; g.shadowBlur = 8;
  TRK_LINES.forEach(([a, b]) => { g.globalAlpha = Math.min(P[a][2], P[b][2]) < 0.35 ? 0.3 : 1; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); });
  g.fillStyle = '#ffb547'; g.shadowColor = 'rgba(255,181,71,.8)';
  TRK_DOTS.forEach(i => { g.globalAlpha = P[i][2] < 0.35 ? 0.3 : 1; g.beginPath(); g.arc(X(i), Y(i), lw * 1.15, 0, 7); g.fill(); });
  g.globalAlpha = 1; g.shadowBlur = 0;
}
function trkLoop() {
  if (TRK.loop) return; TRK.loop = true;
  if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(trkTick);
  else TRK.raf = requestAnimationFrame(now => trkTick(now, { mediaTime: v.currentTime }));
}
function trkTick(now, md) {   // un frame nuevo en pantalla mientras se reproduce
  TRK.loop = false;
  if (v.paused || v.ended) return;
  trkLoop();
  if (!trkActivo()) return trkDraw(null);
  if (!TRK.vid || TRK.vidLite !== TRK.lite) { trkVid().catch(() => {}); return; }
  const t = md?.mediaTime ?? v.currentTime, d0 = performance.now(); let L;
  try { L = TRK.vid.detectForVideo(v, trkStamp(t)).landmarks?.[0]; } catch { return; }
  const dt = performance.now() - d0; TRK.dt = TRK.dt == null ? dt : TRK.dt * 0.9 + dt * 0.1;
  trkDraw(trkPts(L));
  if (!TRK.lite && ++TRK.n > 30 && TRK.dt > 45) { TRK.lite = true; trkVid().catch(() => {}); }   // teléfono lento: detector ligero
}
async function trkPaused() {   // parado o frame a frame: el frame exacto, sin suavizado
  if (!trkActivo()) return trkDraw(null);
  if (!v.paused || TRK.busy) return;
  const f = frame();
  if (TRK.F.has(f)) return trkDraw(TRK.F.get(f));
  TRK.busy = true;
  try {
    const msg = $('#angOut').textContent, st = $('#vState'), carga = !pose.lm && st.textContent === 'Vídeo cargado';
    if (carga) st.textContent = 'Preparando el esqueleto…';   // la primera vez baja el detector: que se vea que algo pasa
    const lm = await poseLoad().finally(() => { if (carga && st.textContent === 'Preparando el esqueleto…') st.textContent = 'Vídeo cargado'; });
    if ($('#angOut').textContent.startsWith('Descargando el detector')) $('#angOut').textContent = msg.startsWith('Descargando el detector') ? '' : msg;
    if (!trkActivo() || !v.paused || frame() !== f) return;
    const P = trkPts(lm.detect(v).landmarks?.[0]); TRK.F.set(f, P); trkDraw(P);
  } catch { trkDraw(null); }
  finally { TRK.busy = false; if (v.paused && trkActivo() && frame() !== f) trkPaused(); }
}
function trkReset() { TRK.F.clear(); trkDraw(null); }
function trkSkip(x) { TRK.skip = x; if (!x) { trkReset(); trkPaused(); } }
function trkBtn() { $('#trkBtn')?.classList.toggle('set', TRK.on); }
$('#trkBtn').onclick = () => {
  TRK.on = !TRK.on; localStorage.setItem('saltolab_trk', TRK.on ? '1' : '0'); trkBtn();
  if (!TRK.on) return trkDraw(null);
  if (!v.src) return;
  if (pose.on) $('#poseBtn').click(); if (ang.on) $('#angBtn').click();
  trkVid().catch(() => {}); v.paused ? trkPaused() : trkLoop();
};
trkBtn();
v.addEventListener('play', () => { if (TRK.on) { trkVid().catch(() => {}); trkLoop(); } });
['pause', 'seeked', 'loadeddata'].forEach(ev => v.addEventListener(ev, () => requestAnimationFrame(() => trkPaused())));
$('#fps').addEventListener('change', trkReset);
['#poseBtn', '#angBtn'].forEach(s => $(s).addEventListener('click', () => setTimeout(() => v.paused ? trkPaused() : trkDraw(null), 0)));
addEventListener('resize', () => { if (v.paused) { const P = TRK.F.get(frame()); if (P !== undefined) trkDraw(P); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && v.paused) trkPaused(); });

// ---------- sonidos: efectos cortos hechos con el propio navegador (sin archivos ni servidores) ----------

// ---------- zoom del vídeo: pellizcar, doble toque, rueda o botones; pantalla completa con sus controles ----------
var VZ = { s: 1, x: 0, y: 0, p: new Map(), g: null, gest: 0, ult: null, raf: 0 };
function vzRedibuja() { if (!VZ.raf) VZ.raf = requestAnimationFrame(() => { VZ.raf = 0; dispatchEvent(new Event('resize')); }); }   // los lienzos se ajustan al nuevo tamaño
function vzAplica() {
  const z = $('#vzoom'), b = $('#vbox1'); if (!z || !b) return;
  const W = b.clientWidth, H = z.offsetHeight;
  VZ.s = Math.min(6, Math.max(1, VZ.s));
  if (VZ.s < 1.02) { VZ.s = 1; VZ.x = VZ.y = 0; }
  VZ.x = Math.min(0, Math.max(W - W * VZ.s, VZ.x)); VZ.y = Math.min(0, Math.max(H - H * VZ.s, VZ.y));   // sin dejar huecos en los bordes
  z.style.transform = VZ.s === 1 ? '' : `translate(${VZ.x.toFixed(1)}px,${VZ.y.toFixed(1)}px) scale(${VZ.s.toFixed(3)})`;
  b.classList.toggle('zoomed', VZ.s > 1);
  $('#vzNivel').textContent = (Math.round(VZ.s * 10) / 10).toString().replace('.', ',') + '×';
  $('#vzNivel').classList.toggle('hide', VZ.s === 1); $('#vzMenos').classList.toggle('hide', VZ.s === 1);
  vzRedibuja();
}
function vzA(s, cx, cy) {   // zoom s alrededor del punto (cx, cy) de la pantalla; sin punto, el centro
  const b = $('#vbox1').getBoundingClientRect();
  const bx = cx == null ? b.width / 2 : cx - b.left, by = cy == null ? b.height / 2 : cy - b.top;
  const ux = (bx - VZ.x) / VZ.s, uy = (by - VZ.y) / VZ.s;
  VZ.s = Math.min(6, Math.max(1, s)); VZ.x = bx - ux * VZ.s; VZ.y = by - uy * VZ.s; vzAplica();
}
function vzReset() { VZ.s = 1; VZ.x = VZ.y = 0; VZ.p.clear(); VZ.g = null; vzAplica(); }
(() => {
  const b = $('#vbox1'); if (!b) return;
  const ctl = e => e.target.closest('#vzCtl');
  b.addEventListener('pointerdown', e => {
    if (ctl(e) || !v.src) return;
    VZ.p.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (VZ.p.size === 2) {   // pellizco: se guarda el punto del vídeo que queda entre los dedos
      const [a, c] = [...VZ.p.values()], br = b.getBoundingClientRect(), mx = (a.x + c.x) / 2 - br.left, my = (a.y + c.y) / 2 - br.top;
      VZ.g = { pin: true, d0: Math.hypot(a.x - c.x, a.y - c.y) || 1, s0: VZ.s, ux: (mx - VZ.x) / VZ.s, uy: (my - VZ.y) / VZ.s }; VZ.gest++;
    } else if (VZ.p.size === 1) VZ.g = { pin: false, sx: e.clientX, sy: e.clientY, x0: VZ.x, y0: VZ.y, mov: false, t: Date.now() };
  }, true);
  b.addEventListener('pointermove', e => {
    if (!VZ.p.has(e.pointerId) || !VZ.g) return;
    VZ.p.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (VZ.g.pin && VZ.p.size >= 2) {
      const [a, c] = [...VZ.p.values()], br = b.getBoundingClientRect(), mx = (a.x + c.x) / 2 - br.left, my = (a.y + c.y) / 2 - br.top;
      VZ.s = Math.min(6, Math.max(1, VZ.g.s0 * Math.hypot(a.x - c.x, a.y - c.y) / VZ.g.d0)); VZ.x = mx - VZ.g.ux * VZ.s; VZ.y = my - VZ.g.uy * VZ.s; vzAplica();
      e.preventDefault();
    } else if (!VZ.g.pin && VZ.s > 1) {   // con zoom, un dedo mueve la imagen
      const dx = e.clientX - VZ.g.sx, dy = e.clientY - VZ.g.sy;
      if (!VZ.g.mov && Math.hypot(dx, dy) > 8) { VZ.g.mov = true; VZ.gest++; }
      if (VZ.g.mov) { VZ.x = VZ.g.x0 + dx; VZ.y = VZ.g.y0 + dy; vzAplica(); e.preventDefault(); }
    }
  }, true);
  const fin = e => {
    if (!VZ.p.has(e.pointerId)) return;
    VZ.p.delete(e.pointerId);
    const g = VZ.g;
    if (e.type === 'pointerup' && g && !g.pin && !g.mov && !VZ.p.size && !e.target.closest('#angC:not(.hide)')) {   // doble toque: acerca al punto o vuelve a 1×
      const u = VZ.ult, ahora = Date.now();
      if (u && ahora - u.t < 320 && Math.hypot(e.clientX - u.x, e.clientY - u.y) < 30) { VZ.ult = null; VZ.s > 1 ? vzReset() : vzA(2.5, e.clientX, e.clientY); }
      else VZ.ult = { t: ahora, x: e.clientX, y: e.clientY };
    }
    if (!VZ.p.size) VZ.g = null;
    else if (VZ.p.size === 1) { const [q] = [...VZ.p.values()]; VZ.g = { pin: false, sx: q.x, sy: q.y, x0: VZ.x, y0: VZ.y, mov: true }; }   // al soltar un dedo del pellizco se sigue moviendo con el otro
  };
  b.addEventListener('pointerup', fin, true); b.addEventListener('pointercancel', fin, true);
  b.addEventListener('wheel', e => {   // ratón: Ctrl + rueda (o pellizco del trackpad); con zoom, la rueda sola también
    if (!v.src || !(e.ctrlKey || VZ.s > 1)) return;
    e.preventDefault(); vzA(VZ.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
  }, { passive: false });
  b.addEventListener('gesturestart', e => e.preventDefault());   // Safari: que no se amplíe toda la página
  $('#vzMas').onclick = () => vzA(VZ.s < 1.5 ? 2 : VZ.s * 1.5);
  $('#vzMenos').onclick = () => vzA(VZ.s / 1.5);
  $('#vzNivel').onclick = vzReset;
  $('#vzFull').onclick = () => vzFull(!document.body.classList.contains('vFull'));
  v.addEventListener('loadedmetadata', vzReset);
})();
function vzFull(on) {   // pantalla completa: el vídeo arriba y los controles a mano abajo
  if (on === document.body.classList.contains('vFull')) return;
  document.body.classList.toggle('vFull', on);
  $('#vzFull use')?.setAttribute('href', on ? '#i-no' : '#i-expandir'); $('#vzFull').setAttribute('aria-label', on ? 'Salir de pantalla completa' : 'Pantalla completa');
  if (on) { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); vzBarSync(); }
  else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  VZ.s = 1; VZ.x = VZ.y = 0; requestAnimationFrame(vzAplica);
}
function vzBarSync() {   // la barra copia el estado de las marcas y el número de frame
  $$('#vzBar .vzMk').forEach(x => {
    const m = $(`[data-show~=jump] [data-mark="${x.dataset.vz}"]`);
    x.classList.toggle('hide', mode !== 'jump' || !m || m.classList.contains('hide'));
    if (m) { x.textContent = m.textContent; x.classList.toggle('set', m.classList.contains('set')); }
  });
  const f = $('#vzFrame'); if (f) f.textContent = $('#frameInfo').textContent;
}
$$('#vzBar [data-vz]').forEach(x => x.addEventListener('click', () => {
  const k = x.dataset.vz;
  if (k === 'play') $('#play').click();
  else if (k === 'salir') vzFull(false);
  else $(`[data-show~=jump] [data-mark="${k}"]`)?.click();
  setTimeout(vzBarSync, 0);
}));
['timeupdate', 'seeked'].forEach(ev => v.addEventListener(ev, () => { if (document.body.classList.contains('vFull')) vzBarSync(); }));
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('vFull')) vzFull(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('vFull')) vzFull(false); });

// Suenan solo después de que la persona toca algo (el navegador lo exige) y se pueden apagar en el menú de perfil.
var SND = { on: localStorage.getItem('saltolab_snd') !== '0', ac: null, out: null, t: {} };
function sndCtx(crear) {
  if (!SND.ac) {
    if (!crear) return null;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { SND.ac = new AC(); } catch { return null; }
    const comp = SND.ac.createDynamicsCompressor(); SND.out = SND.ac.createGain(); SND.out.gain.value = 1;
    try { comp.threshold.value = -8; comp.knee.value = 4; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.12; } catch {}   // solo frena los picos para poder subir todo sin que cruja
    SND.out.connect(comp).connect(SND.ac.destination);
  }
  if (SND.ac.state === 'suspended') SND.ac.resume().catch(() => {});
  return SND.ac;
}
const SND_FUERTE = 3.5;   // los altavoces del teléfono necesitan bastante más volumen que unos auriculares
function sndNota(f, t0, dur, { tipo = 'sine', vol = 0.3, f2, ataque = 0.006 } = {}) {   // una nota con subida y caída suaves
  vol = Math.min(0.95, vol * SND_FUERTE); if (f < 220) f2 = f2 && Math.max(f2, 110);   // los graves muy bajos no salen por el altavoz
  const ac = SND.ac, o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + dur + 0.02);
}
function sndAire(t0, dur, f1, f2, vol = 0.18) {   // un soplido: ruido filtrado que barre de f1 a f2
  vol = Math.min(0.95, vol * SND_FUERTE);
  const ac = SND.ac, n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(f1, t0); bp.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(bp).connect(g).connect(SND.out); s.start(t0); s.stop(t0 + dur + 0.02);
}
function sonido(k) {
  if (typeof SND === 'undefined' || !SND || !SND.on || document.hidden) return;   // desliza la llama al arrancar, antes de esta parte
  const ac = sndCtx(false); if (!ac || ac.state !== 'running') return;   // nunca antes del primer toque
  const ahora = performance.now(); if (ahora - (SND.t[k] || 0) < (k === 'cuadro' ? 35 : 70)) return; SND.t[k] = ahora;   // sin ráfagas
  const t = ac.currentTime + 0.01;
  try {
    if (k === 'toque') sndNota(1900, t, 0.035, { tipo: 'triangle', vol: 0.05, f2: 1500, ataque: 0.002 });
    else if (k === 'pestana') { sndAire(t, 0.16, 900, 3200, 0.07); sndNota(660, t + 0.02, 0.09, { vol: 0.04, f2: 990 }); }
    else if (k === 'analiza') { sndNota(440, t, 0.18, { tipo: 'triangle', vol: 0.08, f2: 880 }); sndNota(880, t + 0.12, 0.14, { vol: 0.05, f2: 1320 }); }
    else if (k === 'listo') { sndNota(988, t, 0.12, { vol: 0.14 }); sndNota(1319, t + 0.09, 0.22, { vol: 0.12 }); }
    else if (k === 'error') { sndNota(330, t, 0.14, { tipo: 'triangle', vol: 0.12 }); sndNota(247, t + 0.12, 0.2, { tipo: 'triangle', vol: 0.12 }); }
    else if (k === 'guardado') { sndNota(784, t, 0.1, { vol: 0.13 }); sndNota(1175, t + 0.08, 0.2, { vol: 0.12 }); }
    else if (k === 'record') {   // arpegio que sube y un brillo
      [523, 659, 784, 1047, 1319].forEach((f, i) => sndNota(f, t + i * 0.065, 0.32, { tipo: i % 2 ? 'sine' : 'triangle', vol: 0.11 }));
      sndAire(t + 0.25, 0.45, 4000, 9000, 0.05); sndNota(2093, t + 0.34, 0.5, { vol: 0.05 });
    } else if (k === 'cuadro') sndNota(1250, t, 0.022, { tipo: 'triangle', vol: 0.035, ataque: 0.001 });   // tic muy suave por cuadro
    else if (k === 'despegue') { sndAire(t, 0.22, 600, 3200, 0.08); sndNota(520, t, 0.18, { tipo: 'triangle', vol: 0.08, f2: 1100 }); }
    else if (k === 'aterrizaje') { sndNota(150, t, 0.2, { vol: 0.24, f2: 70, ataque: 0.002 }); sndNota(440, t, 0.12, { tipo: 'triangle', vol: 0.07, f2: 220, ataque: 0.002 }); sndAire(t, 0.09, 400, 150, 0.08); }
    else if (k === 'escaneo') { sndAire(t, 1.15, 500, 4500, 0.04); sndNota(330, t, 1.15, { vol: 0.025, f2: 990, ataque: 0.2 }); }
    else if (k === 'marcaDespegue') { sndNota(880, t, 0.07, { vol: 0.1, f2: 1320 }); sndNota(1320, t + 0.06, 0.1, { vol: 0.07 }); }   // sube
    else if (k === 'marcaAterrizaje') { sndNota(880, t, 0.07, { vol: 0.1, f2: 587 }); sndNota(587, t + 0.06, 0.12, { vol: 0.08 }); }   // baja
    else if (k === 'marca') sndNota(1047, t, 0.06, { tipo: 'triangle', vol: 0.08 });
    else if (k === 'fabAbre') {   // soplido que sube y tres notas que brillan, para el botón flotante
      sndAire(t, 0.24, 700, 5200, 0.07); [784, 1175, 1568].forEach((f, i) => sndNota(f, t + 0.04 + i * 0.045, 0.16, { vol: 0.06 }));
    } else if (k === 'fabCierra') { sndAire(t, 0.16, 3000, 800, 0.05); sndNota(1047, t, 0.1, { vol: 0.05, f2: 698 }); }
    else if (k === 'aviso') sndAviso(t);
    else if (k === 'entrada') sndEntrada(t);
    else if (k === 'sesion') {   // acorde cálido
      [523, 659, 784].forEach((f, i) => sndNota(f, t + i * 0.05, 0.5, { tipo: 'triangle', vol: 0.08 })); sndNota(1047, t + 0.18, 0.45, { vol: 0.05 });
    } else if (k === 'logro') {   // pequeña fanfarria
      [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.38, 0.6]].forEach(([f, d, du]) => { sndNota(f, t + d, du, { tipo: 'triangle', vol: 0.12 }); sndNota(f * 2, t + d, du, { vol: 0.04 }); });
      sndNota(523, t + 0.38, 0.6, { vol: 0.08 }); sndAire(t + 0.38, 0.6, 5000, 10000, 0.05);
    }
  } catch {}
}
// El tono de Ímpetu: tres notas que suben como un salto (sol, re, sol) y un brillo. Es el de los avisos y el final de la entrada.
// El mismo tono, grabado, va en la app de Android como sonido de las notificaciones (sonidos/impetu_aviso.wav).
function sndAviso(t) {
  sndNota(784, t, 0.14, { tipo: 'triangle', vol: 0.13 }); sndNota(1175, t + 0.1, 0.16, { tipo: 'triangle', vol: 0.13 });
  sndNota(1568, t + 0.2, 0.5, { vol: 0.11 }); sndNota(3136, t + 0.2, 0.35, { vol: 0.025 }); sndAire(t + 0.18, 0.35, 3000, 8000, 0.035);
}
// entrada: un golpe suave y un soplido mientras suben las barras del logo, una nota por barra, y el tono cuando se dibuja el nombre
function sndEntrada(t) {
  sndNota(130, t + 0.02, 0.25, { vol: 0.18, f2: 90 }); sndAire(t, 0.55, 300, 4200, 0.06);
  [392, 440, 523, 587, 659].forEach((f, i) => sndNota(f, t + 0.06 + i * 0.05, 0.12, { tipo: 'triangle', vol: 0.05 }));
  sndAviso(t + 0.36);
}
// En el móvil el navegador solo deja arrancar el audio al SOLTAR el dedo (pointerup, touchend o click), no al apoyarlo.
// iPhone además pide que suene algo en ese momento, así que se toca un instante de silencio. Si el audio se corta
// (llamada, app en segundo plano), el siguiente toque lo vuelve a despertar.
function sndDespierta() {
  if (!SND.on) return;
  const ac = sndCtx(true); if (!ac || ac.state === 'running' && SND.listo) return;
  try { const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch {}
  if (ac.state === 'running') SND.listo = true;
  else ac.resume().then(() => { SND.listo = ac.state === 'running'; }).catch(() => {});
}
['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, sndDespierta, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && SND.ac && SND.ac.state !== 'running') SND.listo = false; });
addEventListener('pointerdown', e => {   // cada botón hace un clic suave (el audio ya despertó en un toque anterior)
  if (!SND.on) return;
  sndCtx(true);
  const b = e.target.closest?.('button, [role="button"], [role="menuitem"], summary');
  if (b && !b.disabled && e.button <= 0 && !b.closest('#tabbar, nav.seg')) sonido('toque');   // las pestañas suenan al cambiar
}, { passive: true, capture: true });
// sonido de la entrada: solo donde se puede sonar sin tocar antes la pantalla (la app de Android y, en Android, la app instalada desde
// Chrome). En el navegador y en iPhone el audio sigue bloqueado hasta el primer toque y la entrada queda muda, como antes.
// Va a tiempo con la animación aunque el código termine de cargar tarde; si ya pasó casi toda, no suena.
{ const svg = $('#intro svg');
  if (svg && SND.on && !document.hidden) {
    const ac = sndCtx(true), va = () => {
      const an = svg.getAnimations?.()[0], pas = an ? an.currentTime / 1000 : 0;
      if (ac?.state !== 'running' || !$('#intro') || pas > 0.7) return;
      try { sndEntrada(ac.currentTime + 0.01 - pas); } catch {}
    };
    if (ac) ac.state === 'running' ? va() : ac.resume().then(va).catch(() => {});
  } }
function sndBtn() { const b = $('#meMSnd'); if (b) b.textContent = SND.on ? 'Sonidos: activados' : 'Sonidos: desactivados'; }
$('#meMSnd')?.addEventListener('click', () => {
  SND.on = !SND.on; localStorage.setItem('saltolab_snd', SND.on ? '1' : '0'); sndBtn();
  if (SND.on) { sndCtx(true); setTimeout(() => sonido('listo'), 30); }
});
sndBtn();
// ---------- deslizar el dedo a los lados: pasa a la pestaña de al lado de la barra de abajo ----------
(() => {
  const NO = 'input, textarea, select, canvas, video, [contenteditable], .vbox, .leaflet-container, dialog, [data-noswipe]';
  const rueda = el => { for (; el && el !== document.body; el = el.parentElement) {   // tablas y filas que se mueven a los lados no cambian de pestaña
    const o = getComputedStyle(el).overflowX; if ((o === 'auto' || o === 'scroll') && el.scrollWidth > el.clientWidth + 2) return true; } return false; };
  const vecina = d => { const bs = [...$$('#tabbar button:not(.hide)')], i = bs.findIndex(b => b.classList.contains('on')); return i < 0 ? null : bs[i + d] || null; };
  const suelta = suave => { const el = $('main'); if (!el || !el.style.transform) return;
    if (suave && !calma()) { el.style.transition = 'transform .18s ease-out'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 200); }
    else { el.style.transition = ''; el.style.transform = ''; } };
  let g = null;
  addEventListener('touchstart', e => {
    g = null; const t = e.touches[0], tg = e.target;
    if (e.touches.length !== 1 || !tg.closest?.('main') || tg.closest(NO) || $('dialog[open]') || $('#splash') || document.body.classList.contains('vFull')) return;
    if (t.clientX < 24 || t.clientX > innerWidth - 24 || rueda(tg)) return;   // los bordes son del gesto «atrás» del teléfono
    g = { x: t.clientX, y: t.clientY, t: Date.now(), lock: 0, dx: 0 };
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!g) return; if (e.touches.length !== 1) { g = null; return suelta(true); }
    const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.lock) { if (Math.hypot(dx, dy) < 12) return; g.lock = Math.abs(dx) > 1.6 * Math.abs(dy) ? 1 : -1; if (g.lock < 0) return void (g = null); }
    g.dx = dx;
    if (!calma()) { const el = $('main'), k = vecina(dx < 0 ? 1 : -1) ? .3 : .1;   // la pantalla sigue un poco al dedo; sin pestaña a ese lado, casi nada
      el.style.transition = ''; el.style.transform = `translateX(${Math.max(-48, Math.min(48, dx * k)).toFixed(1)}px)`; }
  }, { passive: true });
  const fin = e => {
    if (!g) return; const G = g; g = null;
    if (G.lock !== 1 || e.type === 'touchcancel') return suelta(true);
    const ad = Math.abs(G.dx), vel = ad / Math.max(1, Date.now() - G.t), b = vecina(G.dx < 0 ? 1 : -1);
    if (b && (ad >= 70 || ad >= 40 && vel > .45)) { suelta(false); b.click(); } else suelta(true);
  };
  addEventListener('touchend', fin, { passive: true }); addEventListener('touchcancel', fin, { passive: true });
})();
// ---------- tema: oscuro (por defecto), claro o como el teléfono ----------
(() => {
  const mq = matchMedia('(prefers-color-scheme: light)'), sel = $('#temaSel');
  const pref = () => ['claro', 'auto'].includes(localStorage.getItem('saltolab_tema')) ? localStorage.getItem('saltolab_tema') : 'oscuro';
  const aplica = () => { const t = pref(), claro = t === 'claro' || t === 'auto' && mq.matches, d = document.documentElement;
    if (claro) d.dataset.tema = 'claro'; else delete d.dataset.tema;
    $('meta[name="theme-color"]')?.setAttribute('content', claro ? '#eef3f1' : '#070b0b');
    if (sel) sel.value = t;
    window.dispatchEvent(new Event('resize'));   // gráficas y lienzos se vuelven a dibujar con los colores nuevos
    if (typeof H3 !== 'undefined' && H3.g && H3.m) h3Go();   // la figura 3D cambia de colores
  };
  sel?.addEventListener('change', () => { localStorage.setItem('saltolab_tema', sel.value); aplica(); });
  mq.addEventListener?.('change', () => { if (pref() === 'auto') aplica(); });
  aplica();
})();

// ---------- botones flotantes: al bajar por una lista se encogen y el del asistente se aparta; al subir vuelven ----------
(() => {
  let y0 = scrollY;
  addEventListener('scroll', () => { const y = scrollY, d = y - y0; if (Math.abs(d) < 6) return;
    document.body.classList.toggle('fabMini', d > 0 && y > 140 && innerHeight + y < document.documentElement.scrollHeight - 40); y0 = y; }, { passive: true });
})();
// ---------- selector de Medir y de Progreso: una pastilla que se desliza hasta la opción elegida ----------
function segMueve(n, sinAnim) {
  const p = n.querySelector('.segPas'), b = n.querySelector('button.on'); if (!p) return;
  if (!b || !b.offsetWidth) { if (n.classList.contains('pista')) n.classList.remove('pista'); return; }   // sin medida (oculto): cada botón con su estilo
  const primera = !n.classList.contains('pista'); if (primera) n.classList.add('pista');
  if (sinAnim || primera) p.style.transition = 'none';
  p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px';
  if (p.style.transition) { void p.offsetWidth; p.style.transition = ''; }
}
$$('nav.seg').forEach(n => {
  n.insertAdjacentHTML('afterbegin', '<span class="segPas" aria-hidden="true"></span>');
  new MutationObserver(() => segMueve(n)).observe(n, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if (window.ResizeObserver) new ResizeObserver(() => segMueve(n, true)).observe(n);
  segMueve(n, true);
});
// ---------- al guardar: el botón «Guardar…» tocado se vuelve un check que se dibuja ----------
addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && /^save|Save/.test(b.id)) { hechoTras.b = b; hechoTras.t = Date.now(); } }, true);
function hechoTras() {   // la llama persist(): solo cuenta si se guardó justo después de tocar el botón
  const b = hechoTras.b; if (!b || Date.now() - hechoTras.t > 1500) return; hechoTras.b = null;
  if (!b.isConnected || !b.offsetWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!b.querySelector('.okMorph')) b.insertAdjacentHTML('beforeend', '<span class="okMorph" aria-hidden="true"><svg viewBox="0 0 24 24"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>');
  b.classList.remove('hecho'); void b.offsetWidth; b.classList.add('hecho');
  clearTimeout(b._ok); b._ok = setTimeout(() => { b.classList.remove('hecho'); b.querySelector('.okMorph')?.remove(); }, 1100);
}

// ---------- SOLO VISTA PREVIA (rama avisos-demo, no publicar): #demoavisos o #demoavisos-atleta ----------
if (/^#demoavisos/.test(location.hash)) {
  const atl = location.hash === '#demoavisos-atleta', rpc0 = rpc;
  rpc = async (fn, args, tok) => ['sl_push_set', 'sl_avisos_yo', 'sl_avisos_prueba', 'sl_push_del'].includes(fn) ? null : rpc0(fn, args, tok);
  if (atl) localStorage.setItem('saltolab_coach', JSON.stringify({ tok: 'DEMO', aid: 'demo' })); else db.team ||= 'DEMO';
  pushCfgSet({ ep: 'https://demo', hour: '07:00', diario: true, prefs: {} });
  setTimeout(() => { meTool('Recordatorios', '#avTitulo'); showPush(); }, 1200);
  const L = atl ? [{ titulo: 'Comentario en tu vídeo', cuerpo: 'Tu entrenador comentó tu vídeo: buen despegue, cuida la rodilla al caer.', ir: 'videos' }]
    : [{ titulo: 'Vídeo nuevo', cuerpo: 'Ana te envió un vídeo: mira mi salto de hoy.', ir: 'videos' }];
  setTimeout(() => avisoLlega(L), 3500);
  $('#avPrueba').onclick = () => { avisoLlega([{ titulo: 'Ímpetu', cuerpo: 'Así suenan y se ven los avisos de Ímpetu.', ir: 'home' }]); $('#pushMsg').textContent = 'Vista previa: así llega con la app abierta.'; };
}
