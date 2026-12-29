// ---------- Partidos y torneos: marcador, minutos jugados y cifras de cada jugador ----------
// Dónde queda cada cosa (sin tablas nuevas):
//   · el partido es un evento 'Competición' con mt {rival, marcador…}. Le llega a todo el equipo: NUNCA lleva datos de jugadores.
//   · lo de cada jugador es una medición suya (db.tests, test 'part'): el servidor solo se la da a él y a sus entrenadores.
//   · un torneo es un evento 'Competición' con to {puntos, otros resultados}, o una competición del calendario con partidos dentro.
//   · el partido en juego vive en este teléfono (saltolab_ptvivo) hasta que se guarda.
const PT_KEY = 'saltolab_ptvivo';
const PT = { v: 'ini', o: {}, pila: [], tab: 'par', vivo: null, hist: [], ed: null, f: null, sq: null, sp: null, g: '', ord: null, per: 365, t: null, lock: null, inf: '' };
try { PT.vivo = JSON.parse(localStorage.getItem(PT_KEY) || 'null'); } catch {}
if (!PT.vivo?.pl || !PT.vivo.clk) PT.vivo = null;

// Cada acción: k clave · n nombre · c columna · p puntos propios · r puntos del rival · l sale en la cronología · out expulsa al llegar a ese número
// n: jugadores en cancha · per × min: tiempos · u: cómo se llama cada tiempo · st: se juega por sets · pj: cuenta los puntos que estuvo en cancha
// cr: cronología · as: al anotar pregunta quién dio el pase · mm: más/menos con cada jugador en cancha · pts: puntos en la tabla de posiciones
const PT_TA = { k: 'ta', n: 'Tarjeta amarilla', c: 'TA', l: 1 }, PT_TR = { k: 'tr', n: 'Tarjeta roja', c: 'TR', l: 1, out: 1 };
const PT_FUT = [{ k: 'g', n: 'Gol', c: 'G', p: 1, l: 1 }, { k: 'a', n: 'Pase de gol', c: 'PG' }, { k: 't', n: 'Tiro a puerta sin gol', c: 'TP' }, { k: 'tf', n: 'Tiro fuera', c: 'TF' }, { k: 'r', n: 'Balón recuperado', c: 'REC' }, { k: 'p', n: 'Balón perdido', c: 'PER' }, { k: 'pa', n: 'Parada del portero', c: 'PAR' }, { k: 'f', n: 'Falta cometida', c: 'FC' }, PT_TA, PT_TR];
const PT_DEP = {
  futbol: { n: 11, per: 2, min: 45, u: 'tiempo', cr: 1, as: 'a', mm: 1, pts: [3, 1, 0], top: ['g', 'a'], A: PT_FUT },
  futsal: { n: 5, per: 2, min: 20, u: 'tiempo', cr: 1, as: 'a', mm: 1, pts: [3, 1, 0], top: ['g', 'a'], A: PT_FUT },
  baloncesto: { n: 5, per: 4, min: 10, u: 'Cuarto', mm: 1, pts: [2, 1, 1], top: ['Pts', 'REB', 'a'],
    A: [{ k: 't2', n: 'Canasta de 2', c: 'T2', p: 2 }, { k: 't3', n: 'Canasta de 3', c: 'T3', p: 3 }, { k: 't1', n: 'Tiro libre anotado', c: 'TL', p: 1 }, { k: 'f2', n: 'Tiro de 2 fallado', c: 'T2−' }, { k: 'f3', n: 'Tiro de 3 fallado', c: 'T3−' }, { k: 'f1', n: 'Tiro libre fallado', c: 'TL−' }, { k: 'ro', n: 'Rebote ofensivo', c: 'RO' }, { k: 'rd', n: 'Rebote defensivo', c: 'RD' }, { k: 'a', n: 'Pase de canasta', c: 'PC' }, { k: 'r', n: 'Balón recuperado', c: 'REC' }, { k: 'b', n: 'Tapón', c: 'TAP' }, { k: 'p', n: 'Balón perdido', c: 'PER' }, { k: 'f', n: 'Falta personal', c: 'FP', out: 5 }],
    D: [['Pts', 'Puntos anotados', s => 2 * s('t2') + 3 * s('t3') + s('t1')], ['REB', 'Rebotes', s => s('ro') + s('rd')], ['%TC', 'Acierto en tiros de campo', s => ptPct(s('t2') + s('t3'), s('f2') + s('f3')), 1], ['%TL', 'Acierto en tiros libres', s => ptPct(s('t1'), s('f1')), 1]] },
  voleibol: { n: 6, per: 5, min: 0, u: 'Set', st: 1, pj: 1, mm: 1, top: ['Pts', 'co', 'de'],
    A: [{ k: 'at', n: 'Punto de ataque', c: 'ATQ', p: 1 }, { k: 'ac', n: 'Saque directo', c: 'SD', p: 1 }, { k: 'bl', n: 'Punto de bloqueo', c: 'BLQ', p: 1 }, { k: 'co', n: 'Colocación para punto', c: 'COL' }, { k: 'rb', n: 'Recepción buena', c: 'R+' }, { k: 'de', n: 'Defensa buena', c: 'DEF' }, { k: 'ea', n: 'Error de ataque', c: 'EA', r: 1 }, { k: 'es', n: 'Error de saque', c: 'ES', r: 1 }, { k: 'rm', n: 'Recepción fallada', c: 'R−', r: 1 }, { k: 'eo', n: 'Otro error', c: 'EO', r: 1 }],
    D: [['Pts', 'Puntos anotados', s => s('at') + s('ac') + s('bl')], ['%R', 'Recepciones buenas', s => ptPct(s('rb'), s('rm')), 1]] },
  balonmano: { n: 7, per: 2, min: 30, u: 'tiempo', as: 'a', mm: 1, pts: [2, 1, 0], top: ['g', 'a', 'pa'],
    A: [{ k: 'g', n: 'Gol', c: 'G', p: 1 }, { k: 'tf', n: 'Tiro fallado', c: 'TF' }, { k: 'a', n: 'Pase de gol', c: 'PG' }, { k: 'pa', n: 'Parada del portero', c: 'PAR' }, { k: 'r', n: 'Balón recuperado', c: 'REC' }, { k: 'p', n: 'Balón perdido', c: 'PER' }, { k: 'bl', n: 'Lanzamiento bloqueado', c: 'BLQ' }, { k: 'ex', n: 'Exclusión de 2 minutos', c: '2MIN', out: 3 }, PT_TA, PT_TR],
    D: [['%G', 'Acierto en el tiro', s => ptPct(s('g'), s('tf')), 1]] },
  rugby: { n: 15, per: 2, min: 40, u: 'tiempo', cr: 1, mm: 1, pts: [4, 2, 0], top: ['Pts', 'tk'],
    A: [{ k: 'en', n: 'Ensayo (try)', c: 'ENS', p: 5, l: 1 }, { k: 'cv', n: 'Conversión', c: 'CONV', p: 2, l: 1 }, { k: 'gp', n: 'Golpe de castigo anotado', c: 'GP', p: 3, l: 1 }, { k: 'dr', n: 'Drop anotado', c: 'DROP', p: 3, l: 1 }, { k: 'tk', n: 'Placaje hecho', c: 'PLA' }, { k: 'tm', n: 'Placaje fallado', c: 'PLA−' }, { k: 'r', n: 'Balón recuperado', c: 'REC' }, { k: 'p', n: 'Balón perdido', c: 'PER' }, { k: 'f', n: 'Golpe de castigo cometido', c: 'GC' }, PT_TA, PT_TR],
    D: [['Pts', 'Puntos anotados', s => 5 * s('en') + 2 * s('cv') + 3 * s('gp') + 3 * s('dr')], ['%PLA', 'Placajes hechos', s => ptPct(s('tk'), s('tm')), 1]] },
  ultimate: { n: 7, per: 2, min: 0, u: 'tiempo', pj: 1, as: 'a', mm: 1, pts: [1, 0, 0], top: ['g', 'a', 'd'],
    A: [{ k: 'g', n: 'Gol', c: 'G', p: 1 }, { k: 'a', n: 'Pase de gol', c: 'PG' }, { k: 'd', n: 'Bloqueo o intercepción', c: 'D' }, { k: 'p', n: 'Pase perdido', c: 'PP' }, { k: 'c', n: 'Disco caído', c: 'DC' }] },
  beisbol: { n: 9, per: 7, min: 0, u: 'Entrada', pts: [1, 0, 0], top: ['ca', 'H', 'ci'],
    A: [{ k: 'ca', n: 'Carrera anotada', c: 'C', p: 1 }, { k: 'h1', n: 'Sencillo', c: '1B' }, { k: 'h2', n: 'Doble', c: '2B' }, { k: 'h3', n: 'Triple', c: '3B' }, { k: 'hr', n: 'Jonrón', c: 'HR' }, { k: 'ci', n: 'Carrera impulsada', c: 'CI' }, { k: 'ou', n: 'Out al bate', c: 'OUT' }, { k: 'k', n: 'Ponche', c: 'K' }, { k: 'bb', n: 'Base por bolas', c: 'BB' }, { k: 'br', n: 'Base robada', c: 'BR' }, { k: 'er', n: 'Error en defensa', c: 'E' }],
    D: [['H', 'Hits', s => s('h1') + s('h2') + s('h3') + s('hr')], ['AVG', 'Promedio de bateo', s => { const h = s('h1') + s('h2') + s('h3') + s('hr'), n = h + s('ou') + s('k'); return n ? h / n : NaN; }, 2]] },
  general: { n: 7, per: 2, min: 20, u: 'tiempo', mm: 1, pts: [3, 1, 0], top: ['pu', 'a'],
    A: [{ k: 'pu', n: 'Punto anotado', c: 'PTO', p: 1 }, { k: 'a', n: 'Pase de punto', c: 'PP' }, { k: 'r', n: 'Balón recuperado', c: 'REC' }, { k: 'p', n: 'Balón perdido', c: 'PER' }, { k: 'f', n: 'Falta cometida', c: 'FC' }] } };
const PT_RON = ['Fase de grupos', 'Octavos de final', 'Cuartos de final', 'Semifinal', 'Final', 'Tercer puesto'];
function ptPct(si, no) { return si + no ? si / (si + no) * 100 : NaN; }
const ptD = sp => PT_DEP[sp] ?? PT_DEP.general;
const ptSpN = sp => sp === 'general' || !SPORTS[sp] ? 'Otro deporte de equipo' : SPORTS[sp].n;
const ptI = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const ptPuede = () => !db.ro;
const ptEsC = () => evCoach();
const ptYo = () => selfAth() ?? athlete();
const ptMio = e => ptPuede() && (!db.rol || e.by === db.cid) && !evEnt(e);   // un ayudante solo cambia lo que él anotó; un atleta, lo suyo
const ptCorta = s => String(s).slice(0, 28);
const ptIdR = (ev, a) => `pt-${ptCorta(ev)}-${ptCorta(a)}`, ptIdS = (ev, a) => `ps-${ptCorta(ev)}-${ptCorta(a)}`;
const ptFec = (d, l = 0) => new Date(d).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short', ...(l || dayKey(d).slice(0, 4) !== dayKey(Date.now()).slice(0, 4) ? { year: 'numeric' } : {}) });
const ptMMSS = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const ptMin = m => Math.round(m || 0);
const ptGrp = id => db.groups.find(g => g.id === id);
const ptEn = id => !PT.g || !!grpSet(PT.g)?.has(id);   // PT.g: '' (todos), un equipo o un club entero ('c:' + id)
const ptNos = e => grpNom(ptGrp(e?.grp)) || (coach() && !ptEsC() ? coach().name : null);
const ptNosH = e => { const n = ptNos(e); return n ? `<span translate="no">${esc(n)}</span>` : '<span>Nosotros</span>'; };
const ptRivH = m => m.riv ? `<span translate="no">${esc(m.riv)}</span>` : '<span>Rival</span>';
const ptPerN = (sp, i, n) => { const D = ptD(sp); return D.u === 'tiempo' ? i === 0 ? '1.er tiempo' : i === 1 ? '2.º tiempo' : `Prórroga ${i - 1}` : i >= (n ?? D.per) && !D.st ? `Prórroga ${i - (n ?? D.per) + 1}` : `${D.u} ${i + 1}`; };

// ---------- lo guardado ----------
function ptPartidos() {   // los del equipo elegido; en la app del atleta, solo los que le tocan
  const L = db.events.filter(e => e.mt), rep = new Set(L.map(e => e.mt.de).filter(Boolean)), me = ptEsC() ? null : ptYo();
  return L.filter(e => !rep.has(e.id) && (me ? evToca(e, me) : !e.grp || ptEn(e.grp)));
}
const ptFilas = id => db.tests.filter(t => t.test === 'part' && t.ev === id);
// filas de un atleta: si él anotó por su cuenta un partido que también anotó su entrenador el mismo día, cuenta la del entrenador
function ptDe(aid) {
  const L = db.tests.filter(t => t.test === 'part' && t.athlete === aid), co = new Set(L.filter(t => !t.yo).map(t => dayKey(t.date)));
  return L.filter(t => !t.yo || !co.has(dayKey(t.date))).sort(SORT_DESC);
}
const ptJugo = r => r.min > 0 || r.tit || Object.values(r.s || {}).some(n => n > 0);
function ptSuma(L) {
  const T = { pj: 0, tit: 0, min: 0, tot: 0, pm: 0, pp: 0, s: {} };
  L.forEach(r => { T.tot += r.tot || 0; if (!ptJugo(r)) return; T.pj++; if (r.tit) T.tit++; T.min += r.min || 0; T.pm += r.pm || 0; T.pp += r.pj || 0;
    Object.entries(r.s || {}).forEach(([k, n]) => T.s[k] = (T.s[k] || 0) + n); });
  return T;
}
// columnas de la tabla de un deporte: lo calculado primero y luego cada acción
function ptCols(sp) {
  const D = ptD(sp), get = s => k => s?.[k] || 0;
  return [...(D.D ?? []).map(([c, n, f, m]) => ({ c, n, k: c, m, v: T => f(get(T.s)) })), ...D.A.map(a => ({ c: a.c, n: a.n, k: a.k, v: T => T.s?.[a.k] || 0 }))];
}
const ptVal = (c, T) => { const v = c.v(T); return !isFinite(v) ? '—' : c.m === 1 ? fx(v, 0) + ' %' : c.m === 2 ? fx(v, 3).replace(/^0/, '') : String(v); };
const ptPtsJ = (sp, s) => ptD(sp).A.reduce((t, a) => t + (a.p || 0) * (s?.[a.k] || 0), 0);

// ---------- torneos ----------
function ptTorneos() {
  const M = ptPartidos(), me = ptEsC() ? null : ptYo(), L = new Map();
  db.events.filter(e => e.type === 'Competición' && !e.mt && (e.to || M.some(m => m.mt.tor === e.id)) && (me ? evToca(e, me) : !e.grp || ptEn(e.grp)))
    .forEach(e => L.set(e.id, { id: e.id, ev: e, n: e.name || 'Torneo', M: [] }));
  M.forEach(m => { if (!m.mt.tor && !m.mt.tn) return;
    // si el macrociclo volvió a crear la competición, su id cambió: se busca por el nombre
    const t = L.get(m.mt.tor) ?? [...L.values()].find(x => x.n === m.mt.tn && (!x.ev || (x.ev.grp ?? '') === (m.grp ?? '')));
    if (t) return t.M.push(m); const id = m.mt.tor || 'n:' + m.mt.tn; L.set(id, { id, ev: null, n: m.mt.tn || 'Torneo', M: [m] }); });
  return [...L.values()].sort((a, b) => ptTorD(a) < ptTorD(b) ? 1 : -1);
}
const ptTorD = t => t.M.reduce((x, m) => m.date > x ? m.date : x, t.ev?.date ?? '');
// Tabla de posiciones: nuestros partidos de la fase de grupos (o sin fase) y los resultados de otros equipos que se hayan anotado
function ptTabla(t) {
  const sp = t.ev?.to?.sp ?? t.M[0]?.mt.sp ?? 'futbol', D = ptD(sp), P = t.ev?.to?.pts ?? D.pts ?? [3, 1, 0], R = new Map();
  const fila = (k, n, nos) => R.get(k) ?? (R.set(k, { n, nos, j: 0, g: 0, e: 0, p: 0, f: 0, c: 0, pts: 0 }), R.get(k));
  const pon = (a, b, x, y) => [[a, x, y], [b, y, x]].forEach(([q, f, c]) => { q.j++; q.f += f; q.c += c; q[f > c ? 'g' : f < c ? 'p' : 'e']++;
    // voleibol (FIVB): 3-0 y 3-1 dan 3 puntos; 3-2 da 2 al que gana y 1 al que pierde
    q.pts += D.st ? (Math.abs(x - y) >= 2 ? (f > c ? 3 : 0) : f > c ? 2 : f < c ? 1 : 0) : f > c ? P[0] : f < c ? P[2] : P[1]; });
  t.M.filter(m => m.mt.fin && (!m.mt.ron || m.mt.ron === PT_RON[0])).forEach(m => pon(fila('*' + (m.grp || ''), ptNos(m), 1), fila(nrm(m.mt.riv || 'Rival').trim(), m.mt.riv || 'Rival'), m.mt.gf, m.mt.gc));   // una fila por cada equipo propio que juega el torneo
  (t.ev?.to?.o ?? []).forEach(([a, b, x, y]) => pon(fila(nrm(a).trim(), a), fila(nrm(b).trim(), b), x, y));
  return { sp, P, D, L: [...R.values()].sort((a, b) => b.pts - a.pts || (b.f - b.c) - (a.f - a.c) || b.f - a.f) };
}

// ---------- pantallas ----------
function ptShow() {   // la llama setMode en cada cambio de pestaña
  ptPildora(); document.body.classList.toggle('ptOn', mode === 'partidos');
  if (mode !== 'partidos') { document.body.classList.remove('ptFoco'); clearInterval(PT.t); PT.t = null; ptLuz(false); return; }
  if (PT.v === 'vivo' && !PT.vivo) { PT.v = 'ini'; PT.pila = []; }
  ptDibuja();
}
function ptIr(v, o = {}, cambia = false) {
  if (!cambia) { PT.pila.push([PT.v, PT.o]); history.pushState({ pt: 1 }, ''); }
  PT.v = v; PT.o = o; ptDibuja(); scrollTo({ top: 0 });
}
function ptInicio(v, o) { PT.pila = []; PT.v = v ?? 'ini'; PT.o = o ?? {}; if (PT.v !== 'ini') PT.pila.push(['ini', {}]); ptDibuja(); scrollTo({ top: 0 }); }
function ptVuelve() { const p = PT.pila.pop() ?? ['ini', {}]; [PT.v, PT.o] = p; if (['nuevo', 'conv'].includes(PT.v) && !PT.f || PT.v === 'edita' && !PT.ed || PT.v === 'vivo' && !PT.vivo) { PT.v = 'ini'; PT.o = {}; PT.pila = []; } ptDibuja(); scrollTo({ top: 0 }); }
const ptAtras = () => PT.pila.length && history.state?.pt ? history.back() : ptVuelve();
addEventListener('popstate', () => { if (mode === 'partidos' && PT.pila.length) ptVuelve(); });

const PT_VISTA = { ini: ptIniH, nuevo: ptNuevoH, conv: ptConvH, vivo: ptVivoH, edita: ptEditaH, ver: ptVerH, torneo: ptTorneoH, ntorneo: ptNTorneoH, jug: ptJugH };
function ptDibuja() {
  const c = $('#ptApp'); if (!c || mode !== 'partidos') return;
  c.innerHTML = PT_VISTA[PT.v](PT.o);
  c.classList.toggle('ptJuego', PT.v === 'vivo'); document.body.classList.toggle('ptFoco', ['nuevo', 'conv', 'vivo', 'edita', 'ntorneo'].includes(PT.v));
  clearInterval(PT.t); PT.t = PT.v === 'vivo' ? setInterval(ptTic, 500) : null;
  ptLuz(PT.v === 'vivo' && !!PT.vivo?.clk.t0); if (PT.v !== 'ini') ptPildora();
}
const ptCab = (t, sub = '') => `<div class="ptCab"><button data-pt="atras" aria-label="Volver">${ptI('chev')}</button><div><h2>${t}</h2>${sub ? `<p class="mut">${sub}</p>` : ''}</div></div>`;
const ptMarca = m => `<b class="ptRes ${m.gf > m.gc ? 'g' : m.gf < m.gc ? 'p' : 'e'}">${m.gf}–${m.gc}</b>`;
function ptFila(e) {
  const m = e.mt, yo = ptEsC() ? null : ptFilas(e.id).find(r => r.athlete === ptYo().id), hoy = dayKey(e.date) === dayKey(Date.now());
  return `<button class="ptFila" data-pt="ver" data-id="${esc(e.id)}"><span><b>${m.loc === 'V' ? `${ptRivH(m)} <i>–</i> ${ptNosH(e)}` : `${ptNosH(e)} <i>–</i> ${ptRivH(m)}`}</b>`
    + `<small><span translate="no">${hoy ? '' : ptFec(e.date)}</span>${hoy ? '<span>Hoy</span>' : ''}${m.h ? ` · <span translate="no">${m.h}</span>` : ''}${m.tn ? ` · <span translate="no">${esc(m.tn)}</span>` : ''}${m.ron ? ` · <span>${m.ron}</span>` : ''}</small>`
    + (yo && m.fin ? `<small class="ptYo">${ptJugo(yo) ? `<span>${yo.min ? `Jugaste ${ptMin(yo.min)} min` : 'Jugaste'}</span>` : '<span>No jugaste</span>'}</small>` : '') + `</span>${m.fin ? ptMarca(m.loc === 'V' ? { gf: m.gc, gc: m.gf } : m).replace(/ptRes \w/, 'ptRes ' + (m.gf > m.gc ? 'g' : m.gf < m.gc ? 'p' : 'e')) : ptI('chev', 'ptDer')}</button>`;
}
function ptEquipoSel() {   // elegir equipo cuando hay varios
  if (!ptEsC() || db.groups.length < 2) return ''; if (PT.g && !grpSet(PT.g)) PT.g = '';
  if (porClub().some(([c]) => c)) return `<label class="ptEqSel"><span class="sr">Equipo</span><select id="ptEq"><option value="">Todos los equipos</option>${grpOps(PT.g, { club: c => c.name })}</select></label>`;
  return `<div class="chips ptChips"><button data-ptg="" class="${PT.g ? '' : 'on'}">Todos los equipos</button>${db.groups.map(g => `<button data-ptg="${esc(g.id)}" class="${PT.g === g.id ? 'on' : ''}" translate="no">${esc(g.name)}</button>`).join('')}</div>`;
}
function ptIniH() {
  const co = ptEsC(), M = ptPartidos(), td = dayKey(Date.now()), pr = M.filter(e => !e.mt.fin).sort((a, b) => a.date < b.date ? -1 : 1), ju = M.filter(e => e.mt.fin).sort(SORT_DESC);
  const V = PT.vivo, T = { par: ['Partidos', 'trofeo'], tor: ['Torneos', 'medalla'], tem: [co ? 'Jugadores' : 'Mi temporada', 'prog'] };
  let h = `<div class="ptHero"><span class="ptOrb" aria-hidden="true"><svg class="ic"><use href="#i-trofeo"/></svg></span><div><small>Partidos y torneos</small><h2>${co ? 'El partido, jugador a jugador' : 'Tus partidos'}</h2><p>${co ? 'Lleva el marcador y los minutos desde la banda. Al final ves las cifras de cada uno.' : 'El marcador de tu equipo y tus propias cifras.'}</p></div></div>`;
  if (V) h += `<button class="ptSigue" data-pt="sigue">${ptI(V.fin ? 'nota' : 'play')}<span><b>${V.fin ? 'Partido sin guardar' : 'Partido en juego'}</b><small>${ptNosH(V)} ${V.mt.gf}–${V.mt.gc} ${ptRivH(V.mt)}</small></span><em>${V.fin ? 'Revisar' : 'Continuar'}</em></button>`;
  h += `<nav class="ptNav" role="tablist">${Object.entries(T).map(([k, [n, ic]]) => `<button role="tab" data-ptt="${k}" aria-selected="${PT.tab === k}" class="${PT.tab === k ? 'on' : ''}">${ptI(ic)}<span>${n}</span></button>`).join('')}</nav>` + ptEquipoSel();
  if (PT.tab === 'par') {
    if (ptPuede() && !V) h += `<button class="mark set ptAncho" data-pt="nuevo">${ptI('mas')}<span>${co ? 'Nuevo partido' : 'Anotar un partido mío'}</span></button>`;
    if (pr.length) h += `<h3>Próximos partidos</h3><div class="ptLista">${pr.map(ptFila).join('')}</div>`;
    if (ju.length) h += `<h3>Jugados</h3>${ptRacha(ju)}<div class="ptLista">${ju.slice(0, PT.n || 12).map(ptFila).join('')}</div>` + (ju.length > (PT.n || 12) ? '<button data-pt="mas" class="ptAncho">Ver más</button>' : '');
    if (!M.length) h += `<p class="sinDatos ptVacio">${co ? 'Todavía no hay partidos. Crea el primero: puedes llevarlo en directo o anotarlo después.' : coach() ? 'Todavía no hay partidos. Cuando tu entrenador guarde uno, lo verás aquí.' : 'Todavía no hay partidos. Anota el primero con el botón de arriba.'}</p>`;
  } else if (PT.tab === 'tor') {
    const L = ptTorneos();
    if (ptPuede() && co) h += `<button class="mark set ptAncho" data-pt="ntorneo">${ptI('mas')}<span>Nuevo torneo o liga</span></button>`;
    h += L.length ? `<div class="ptLista">${L.map(t => { const B = ptTabla(t), i = B.L.findIndex(x => x.nos), j = t.M.filter(m => m.mt.fin).length;
      return `<button class="ptFila" data-pt="torneo" data-id="${esc(t.id)}"><span><b translate="no">${esc(t.n)}</b><small><span>${j === 1 ? '1 partido jugado' : `${j} partidos jugados`}</span>${t.ev?.grp && db.groups.length > 1 ? ` · ${ptNosH(t.ev)}` : ''}</small></span>${i >= 0 && B.L.length > 2 ? `<b class="ptRes e">${i + 1}.º</b>` : ptI('chev', 'ptDer')}</button>`; }).join('')}</div>`
      : `<p class="sinDatos ptVacio">${co ? 'Crea un torneo o una liga y mete sus partidos: verás la tabla de posiciones y quién suma más.' : 'Todavía no hay torneos.'}</p>`;
  } else h += co ? ptTempH() : ptJugCuerpo(ptYo());
  return h + ptAviso();
}
const ptAviso = () => { const t = PT.msg; PT.msg = ''; return t ? `<p class="ptMsg" role="status">${ptI('ok')}<span>${t}</span></p>` : ''; };
function ptRacha(L) {
  const g = L.filter(e => e.mt.gf > e.mt.gc).length, p = L.filter(e => e.mt.gf < e.mt.gc).length, e = L.length - g - p, s = f => L.reduce((t, x) => t + f(x.mt), 0);
  return `<div class="ptTiles"><div><b>${g}</b><small>Ganados</small></div><div><b>${e}</b><small>Empatados</small></div><div><b>${p}</b><small>Perdidos</small></div><div><b>${s(m => m.gf)}–${s(m => m.gc)}</b><small>A favor y en contra</small></div></div>`;
}

// ---------- cifras por jugador ----------
function ptTablaJ(sp, F, id) {   // F: [{a, T, tit}] · se ordena al tocar una columna
  const D = ptD(sp), C = [{ k: 'pj', c: 'PJ', n: 'Partidos jugados', v: T => T.pj }, { k: 'min', c: 'MIN', n: 'Minutos', v: T => T.min, t: T => ptMin(T.min) },
    ...(D.pj ? [{ k: 'pp', c: 'PEC', n: 'Puntos del partido en que estuvo en cancha', v: T => T.pp }] : []), ...ptCols(sp), ...(D.mm ? [{ k: 'pm', c: '+/−', n: 'Diferencia del marcador con él en cancha', v: T => T.pm, t: T => (T.pm > 0 ? '+' : '') + T.pm }] : [])]
    .filter(c => id !== 'uno' || c.k !== 'pj').filter(c => ['pj', 'min'].includes(c.k) || F.some(f => { const v = c.v(f.T); return isFinite(v) && v !== 0; }));
  const o = C.find(c => c.k === PT.ord?.k) ?? C.find(c => c.k === ptD(sp).top[0]) ?? C.find(c => c.k === 'min'), z = v => isFinite(v) ? v : -1e9;
  const S = [...F].sort((x, y) => (PT.ord?.d ?? 1) * (z(o.v(y.T)) - z(o.v(x.T))) || y.T.min - x.T.min || x.a.name.localeCompare(y.a.name));
  return `<div class="ptTw"><table class="ptT"><thead><tr><th>Jugador</th>${C.map(c => `<th aria-sort="${c === o ? PT.ord?.d === -1 ? 'ascending' : 'descending' : 'none'}"><button data-pto="${c.k}" title="${esc(c.n)}" translate="no">${c.c}</button></th>`).join('')}</tr></thead><tbody>`
    + S.map(f => `<tr><td><button data-pt="jug" data-id="${esc(f.a.id)}" translate="no">${esc(f.a.name)}</button>${f.tit ? '<i class="ptTi" title="Titular">T</i>' : ''}</td>${C.map(c => `<td class="${c === o ? 'on' : ''}${c.v(f.T) === 0 ? ' cero' : ''}">${c.t ? c.t(f.T) : ptVal(c, f.T)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>'
    + `<details class="ptLey"><summary>Qué significa cada columna</summary><ul>${C.map(c => `<li><b translate="no">${c.c}</b> <span>${c.n}</span></li>`).join('')}</ul></details>`;
}
function ptTempH() {
  const desde = PT.per ? Date.now() - PT.per * 864e5 : 0, A = db.athletes.filter(a => ptEn(a.grp)), ids = new Set(A.map(a => a.id));
  const R = db.tests.filter(t => t.test === 'part' && !t.yo && ids.has(t.athlete) && Date.parse(t.date) >= desde), sps = [...new Set(R.map(r => r.sp))];
  if (!R.length) return `<p class="sinDatos ptVacio">Aquí verás los partidos, los minutos y las cifras de cada jugador en cuanto guardes el primer partido.</p>`;
  const sp = sps.includes(PT.sp) ? PT.sp : sps[0], F = A.map(a => ({ a, L: R.filter(r => r.athlete === a.id && r.sp === sp) })).filter(x => x.L.length).map(x => ({ a: x.a, T: ptSuma(x.L) }));
  const mins = F.filter(f => f.T.tot > 0).map(f => ({ a: f.a, p: Math.min(100, f.T.min / f.T.tot * 100), m: f.T.min })).sort((x, y) => y.p - x.p);
  return `<div class="row ptFil"><label>Periodo<select id="ptPer">${[[30, 'Últimos 30 días'], [90, 'Últimos 3 meses'], [365, 'Último año'], [0, 'Todo']].map(([v, n]) => `<option value="${v}"${PT.per === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>${sps.length > 1 ? `<label>Deporte<select id="ptSp">${sps.map(k => `<option value="${k}"${k === sp ? ' selected' : ''}>${ptSpN(k)}</option>`).join('')}</select></label>` : ''}</div>`
    + ptTablaJ(sp, F) + (mins.length ? `<h3>Reparto de minutos</h3><p class="mut" style="margin:0 0 8px">Parte del tiempo que jugó cada uno en los partidos a los que fue convocado.</p><div class="ptBar">${mins.map(x => `<div><span translate="no">${esc(x.a.name)}</span><i><b style="width:${x.p.toFixed(0)}%"></b></i><em>${fx(x.p, 0)} %</em></div>`).join('')}</div>` : '');
}
function ptJugH(o) {
  const a = db.athletes.find(x => x.id === o.id); if (!a) return ptCab('Jugador') + '<p class="sinDatos">Este atleta ya no está en la lista.</p>';
  return ptCab(`<span translate="no">${esc(a.name)}</span>`, a.pos ? `<span>${esc(a.pos)}</span>` : '') + ptJugCuerpo(a);
}
function ptJugCuerpo(a) {
  const L = ptDe(a.id), yo = !ptEsC(), cu = {}; L.forEach(r => cu[r.sp] = (cu[r.sp] || 0) + 1); if (!L.length) return `<p class="sinDatos ptVacio">${yo ? 'Cuando se guarde un partido tuyo, aquí verás tus minutos y tus cifras.' : 'Todavía no tiene partidos guardados.'}</p>`;
  const sps = Object.keys(cu).sort((x, y) => cu[y] - cu[x]), sp = sps.includes(PT.sp) ? PT.sp : sps[0], D = ptD(sp), R = L.filter(r => r.sp === sp), T = ptSuma(R), C = ptCols(sp);
  const J = R.filter(ptJugo), tile = (v, n) => `<div><b>${v}</b><small>${n}</small></div>`, top = D.top.map(k => C.find(c => c.k === k)).filter(Boolean);
  const G = J.slice(0, 12).reverse(), mx = Math.max(1, ...G.map(r => Math.max(r.min, r.tot || 0)));
  return (sps.length > 1 ? `<div class="chips ptChips">${sps.map(k => `<button data-ptsp="${k}" class="${k === sp ? 'on' : ''}">${ptSpN(k)}</button>`).join('')}</div>` : '')
    + `<div class="ptTiles">${tile(T.pj, 'Partidos jugados')}${tile(ptMin(T.min), 'Minutos')}${tile(T.pj ? ptMin(T.min / T.pj) : '—', 'Minutos por partido')}${top.map(c => tile(ptVal(c, T), c.n)).join('')}</div>`
    + (G.length > 1 && T.min ? `<h3>Minutos por partido</h3><div class="ptCol" role="img" aria-label="Minutos en cada partido, del más antiguo al más reciente">${G.map(r => `<span title="${esc(r.riv || '')}"><b>${ptMin(r.min)}</b><i style="height:${(r.min / mx * 70).toFixed(0)}px"></i></span>`).join('')}</div>` : '')
    + `<h3>${coach() ? 'Todas sus cifras' : 'Todas tus cifras'}</h3><div class="ptCif">${C.filter(c => { const v = c.v(T); return isFinite(v) && v !== 0; }).map(c => `<div><span>${c.n}</span><b>${ptVal(c, T)}</b>${T.pj > 1 && !c.m ? `<small>${fx(c.v(T) / T.pj, 1)} por partido</small>` : ''}</div>`).join('') || '<p class="mut">Sin acciones anotadas.</p>'}</div>`
    + `<h3>Partido a partido</h3><div class="ptLista">${R.map(r => { const ev = db.events.some(e => e.id === r.ev && e.mt);
      return `<${ev ? `button data-pt="ver" data-id="${esc(r.ev)}"` : 'div'} class="ptFila"><span><b>${ptRivH(r)}</b><small translate="no">${ptFec(r.date)}</small><small class="ptYo">${ptJugo(r) ? `<span>${ptMin(r.min)} min</span>${C.filter(c => !c.m && c.v(r)).slice(0, 5).map(c => ` · <span translate="no">${c.c} ${c.v(r)}</span>`).join('')}` : '<span>Convocado, no jugó</span>'}</small>${r.yo && !yo ? '<small><span>Lo anotó el atleta</span></small>' : ''}</span>${ptMarca(r)}</${ev ? 'button' : 'div'}>`; }).join('')}</div>`;
}

// ---------- crear o cambiar un partido ----------
function ptFNuevo(e, tor) {   // ficha del partido: vacía, de uno guardado o dentro de un torneo
  const g = e ? e.grp ?? '' : tor?.ev?.grp ?? ((PT.g?.startsWith('c:') ? grpDeClub(PT.g.slice(2))[0]?.id : PT.g) || (db.groups.length === 1 || db.rol && db.cgrps ? db.groups[0]?.id ?? '' : localStorage.getItem('saltolab_grp') || '')), m = e?.mt;
  const sp0 = m?.sp ?? tor?.ev?.to?.sp ?? tor?.M[0]?.mt.sp ?? okSport(ptGrp(g)?.sport) ?? sportOf(ptEsC() ? db.athletes.find(a => !g || a.grp === g) : ptYo()) ?? ptDe(ptEsC() ? '' : ptYo().id)[0]?.sp, sp = PT_DEP[sp0] ? sp0 : 'general', D = ptD(sp);
  return { id: e?.id ?? null, grp: ptGrp(g) ? g : '', sp, date: dayKey(e?.date ?? Date.now()), h: m?.h ?? '', riv: m?.riv ?? '', loc: m?.loc ?? 'L', tor: m?.tor ?? tor?.id ?? '', tn: m?.tn ?? tor?.n ?? '', ron: m?.ron ?? '', pn: m?.pn ?? D.per, pm: m?.pm ?? D.min, en: m?.en ?? D.n };
}
function ptNuevoH() {
  const f = PT.f ??= ptFNuevo(), D = ptD(f.sp), co = ptEsC(), sel = (v, x) => v === x ? ' selected' : '';
  // torneos y competiciones del calendario de ese equipo (o de todos)
  const me = co ? null : ptYo(), T = [...ptTorneos().map(t => [t.id, t.n]), ...db.events.filter(e => e.type === 'Competición' && !e.mt && !e.to && e.name).map(e => [e.id, e.name, e])].filter(([id, , e], i, L) => L.findIndex(x => x[0] === id) === i && (!e || (me ? evToca(e, me) : !e.grp || !f.grp || e.grp === f.grp)));
  return ptCab(f.id ? 'Cambiar el partido' : co ? 'Nuevo partido' : 'Partido mío') + `<div class="ptForm">
    <label class="ptA2">Rival<input id="ptRiv" maxlength="40" value="${esc(f.riv)}" placeholder="Nombre del otro equipo" autocomplete="off"></label>
    <label>Fecha<input type="date" id="ptFecha" value="${f.date}"></label><label>Hora (opcional)<input type="time" id="ptHora" value="${f.h}"></label>
    ${co && db.groups.length ? `<label>Equipo<select id="ptGrp">${db.rol && db.cgrps ? '' : `<option value="">Todos los atletas</option>`}${grpOps(f.grp)}</select></label>` : ''}
    <label>Deporte<select id="ptDep">${Object.keys(PT_DEP).map(k => `<option value="${k}"${sel(f.sp, k)}>${ptSpN(k)}</option>`).join('')}</select></label>
    <label>Dónde<select id="ptLoc"><option value="L"${sel(f.loc, 'L')}>En casa</option><option value="V"${sel(f.loc, 'V')}>De visita</option><option value="N"${sel(f.loc, 'N')}>Cancha neutral</option></select></label>
    <label>Torneo o liga<select id="ptTor"><option value="">Ninguno (amistoso)</option>${T.map(([id, n]) => `<option value="${esc(id)}" translate="no"${sel(f.tor, id)}>${esc(n)}</option>`).join('')}<option value="+">+ Nuevo torneo…</option></select></label>
    ${f.tor ? `<label>Fase<select id="ptRon"><option value="">Sin fase</option>${PT_RON.map(r => `<option value="${r}"${sel(f.ron, r)}>${r}</option>`).join('')}</select></label>` : ''}</div>
    <details class="ptMas"><summary>Tiempos y jugadores en cancha</summary><div class="ptForm">
      <label>${D.st ? 'Máximo de sets' : D.u === 'Entrada' ? 'Entradas' : D.u === 'Cuarto' ? 'Cuartos' : 'Número de tiempos'}<input type="number" id="ptPn" inputmode="numeric" min="1" max="15" value="${f.pn}"></label>
      ${D.min ? `<label>Minutos de cada uno<input type="number" id="ptPm" inputmode="numeric" min="1" max="60" value="${f.pm}"></label>` : ''}
      <label>Jugadores en cancha<input type="number" id="ptEn" inputmode="numeric" min="1" max="30" value="${f.en}"></label></div></details>
    <div class="ptBtns">${co ? `<button class="mark set" data-pt="fvivo">${ptI('play')}<span>Llevar el partido en directo</span></button>` : ''}
      <button ${co ? '' : 'class="mark set" '}data-pt="fya">${ptI('nota')}<span>Ya se jugó: anotar el resultado</span></button>
      <button data-pt="fluego">${ptI('cal')}<span>${f.id ? 'Guardar los cambios' : 'Guardarlo para después'}</span></button></div>
    ${co ? '<p class="mut ptNota">Si lo guardas con fecha de hoy en adelante, tus atletas unidos lo ven en su app y les llega el aviso de competición.</p>' : ''}`;
}
function ptLeeF() {
  const f = PT.f, g = id => $('#ptApp ' + id); if (!f || !g('#ptRiv')) return f;
  f.riv = g('#ptRiv').value.trim().slice(0, 40); f.date = g('#ptFecha').value || f.date; f.h = g('#ptHora').value; if (g('#ptGrp')) f.grp = g('#ptGrp').value; f.loc = g('#ptLoc').value; if (g('#ptRon')) f.ron = g('#ptRon').value;
  const n = (id, lo, hi, d) => { const x = Math.round(+g(id)?.value); return x >= lo && x <= hi ? x : d; };
  f.pn = n('#ptPn', 1, 15, f.pn); f.pm = n('#ptPm', 1, 60, f.pm); f.en = n('#ptEn', 1, 30, f.en); return f;
}
const ptISO = d => new Date(d + 'T12:00').toISOString();
const ptMt = f => ({ riv: f.riv, sp: f.sp, loc: f.loc, pn: f.pn, pm: f.pm, en: f.en, gf: 0, gc: 0, ...(f.h ? { h: f.h } : {}), ...(f.tor ? { tor: f.tor, tn: f.tn } : {}), ...(f.tor && f.ron ? { ron: f.ron } : {}) });
const ptNom = m => ('vs. ' + (m.riv || 'Rival')).slice(0, 40);
// quien solo lleva algunos equipos no puede guardar un partido «para todos» (el servidor lo rechaza y se perdía): va al equipo de la mayoría de sus jugadores
function ptGrpAyu(o) {
  if (!(db.rol && db.cgrps) || o.grp) return o.grp; const c = {};
  Object.keys(o.pl ?? {}).forEach(id => { const g = db.athletes.find(a => a.id === id)?.grp; if (db.cgrps.includes(g)) c[g] = (c[g] || 0) + 1; });
  return Object.entries(c).sort((x, y) => y[1] - x[1])[0]?.[0] ?? db.cgrps.find(g => ptGrp(g)) ?? '';
}
function ptPonEv(o) {   // guarda el partido en el calendario (nuevo o el mismo)
  const u = Date.now(), co = ptEsC(), grp = co ? ptGrpAyu(o) : '', i = db.events.findIndex(e => e.id === o.id), e = { id: o.id, u, athlete: co ? 'equipo' : ptYo().id, ...(co && grp ? { grp } : {}), ...(db.rol ? { by: db.cid } : {}), date: ptISO(o.date), end: ptISO(o.date), type: 'Competición', name: ptNom(o.mt), mt: o.mt };
  if (i >= 0) { if (db.events[i].by) e.by = db.events[i].by; db.events[i] = e; } else db.events.push(e); return e;
}
const ptPlantel = grp => ptEsC() ? db.athletes.filter(a => a.id !== selfId() && (!grp || a.grp === grp)) : [ptYo()];
// a quién se convoca: titular, suplente o no va
function ptConvH(o) {
  const f = PT.f, A = ptPlantel(f.grp), S = PT.sq ??= ptSqIni(A, ptUltSq(f)), n = v => A.filter(a => S[a.id] === v).length, ult = ptUltSq(f);
  if (!A.length) return ptCab('Quién juega') + `<p class="sinDatos ptVacio">Este equipo no tiene atletas todavía. Añádelos en la pestaña Equipo y vuelve.</p>`;
  return ptCab('Quién juega', `<span>${o.ya ? 'Marca quién empezó y quién estaba en el banquillo.' : 'Marca quién empieza y quién espera en el banquillo.'}</span>`)
    + `<div class="ptCuenta" aria-live="polite"><b class="${n(2) === f.en ? 'ok' : ''}">${n(2)}</b> <span>de</span> <b>${f.en}</b> <span>titulares</span> · <b>${n(1)}</b> <span>suplentes</span></div>`
    + `<div class="row ptFil">${ult ? '<button data-pt="squlti">Como el último partido</button>' : ''}<button data-pt="sqtodos">Todos al banquillo</button></div>`
    + `<div class="ptSq">${A.map(a => { const v = S[a.id] ?? 0, les = db.injuries.some(x => x.athlete === a.id && injActive(x));
      return `<div class="ptSqR"><span class="av sm">${avHtml(a.foto, a.name)}</span><span><b translate="no">${esc(a.name)}</b><small>${les ? `<span class="aw">Lesión activa</span>` : a.pos ? `<span>${esc(a.pos)}</span>` : ''}</small></span><span class="ptSeg" role="group" aria-label="${esc(a.name)}">${[[2, 'Titular'], [1, 'Suplente'], [0, 'No va']].map(([k, t]) => `<button data-ptsq="${esc(a.id)}|${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</span></div>`; }).join('')}</div>`
    + `<div class="ptBtns ptPie"><button class="mark set" data-pt="${o.ya ? 'sqya' : 'sqvivo'}">${ptI(o.ya ? 'nota' : 'play')}<span>${o.ya ? 'Anotar las cifras' : 'Ir al partido'}</span></button></div>`;
}
const ptSqIni = (A, U) => Object.fromEntries(A.map(a => { const r = U?.find(x => x.athlete === a.id); return [a.id, A.length === 1 ? 2 : r ? r.tit ? 2 : 1 : U ? 0 : 1]; }));   // empieza con la convocatoria del último partido
function ptUltSq(f) {   // la convocatoria del último partido de ese equipo
  const e = db.events.filter(x => x.mt?.fin && x.mt.sp === f.sp && (x.grp ?? '') === (f.grp ?? '')).sort(SORT_DESC)[0], R = e && ptFilas(e.id); return R?.length ? R : null;
}

// ---------- el partido en directo ----------
const ptGuardaV = () => { try { PT.vivo ? localStorage.setItem(PT_KEY, JSON.stringify(PT.vivo)) : localStorage.removeItem(PT_KEY); } catch {} };
const ptClk = V => V.clk.acc + (V.clk.t0 ? (Date.now() - V.clk.t0) / 1000 : 0);   // segundos de este tiempo
const ptAhora = V => V.base + ptClk(V);   // segundos jugados en todo el partido
const ptSegs = (V, p) => p.tr.reduce((t, [a, b]) => t + (b ?? ptAhora(V)) - a, 0);
function ptEmpiezaV(f, S) {
  const pl = {}; ptPlantel(f.grp).forEach(a => { if (S[a.id]) pl[a.id] = { tit: S[a.id] === 2 ? 1 : 0, on: S[a.id] === 2, tr: S[a.id] === 2 ? [[0, null]] : [], s: {}, pm: 0, pj: 0, ln: [] }; });
  PT.vivo = { id: f.id ?? uid(), nuevo: !f.id, grp: f.grp, date: f.date, mt: ptMt(f), pl, p: 0, base: 0, clk: { acc: 0, t0: null }, per: [[0, 0]], ini: 0 }; PT.hist = []; ptGuardaV();
}
const ptNomA = id => db.athletes.find(a => a.id === id)?.name ?? '—';
const ptPri = id => { const p = ptNomA(id).trim().split(/\s+/); return p[0] + (p[1] ? ' ' + p[1][0] + '.' : ''); };
function ptMinT(V) {   // minuto de la jugada: 12, 45+2…
  const m = Math.floor(ptClk(V) / 60) + 1, L = V.mt.pm; return !L ? String(Math.floor(ptAhora(V) / 60) + 1) : m > L ? `${(V.p + 1) * L}+${m - L}` : String(V.p * L + m);
}
function ptVivoH() {
  const V = PT.vivo, D = ptD(V.mt.sp), on = [], ba = [], ido = [];
  Object.entries(V.pl).forEach(([id, p]) => (p.on ? on : p.fuera ? ido : ba).push([id, p]));
  const sc = D.st ? V.per[V.p] : [V.mt.gf, V.mt.gc], run = !!V.clk.t0, ord = (x, y) => ptNomA(x[0]).localeCompare(ptNomA(y[0]));
  const fic = ([id, p]) => { const q = ptCols(V.mt.sp).filter(c => !c.m && c.v(p) && (c.k === 'Pts' || D.A.some(a => a.k === c.k && (a.p || a.out)))).slice(0, 3);
    return `<button class="ptFic" data-ptj="${esc(id)}"><b translate="no">${esc(ptPri(id))}</b><small><span data-ptm="${esc(id)}" translate="no">${ptMMSS(ptSegs(V, p))}</span></small>${q.length ? `<em translate="no">${q.map(c => c.c + ' ' + c.v(p)).join(' · ')}</em>` : ''}</button>`; };
  return `<div class="ptMarc"><div class="ptMarcA"><button data-pt="atras" class="ptX" aria-label="Volver">${ptI('chev')}</button><span>${ptPerN(V.mt.sp, V.p, V.mt.pn)}</span><button data-pt="undo"${PT.hist.length ? '' : ' disabled'}>Deshacer</button></div>
      <div class="ptMarcB"><button data-pt="pn" aria-label="Sumar a nosotros"><small>${ptNosH(V)}</small><b>${sc[0]}</b><i aria-hidden="true">+</i></button><div class="ptReloj"><b data-ptc class="${run ? 'on' : ''}" translate="no">${ptMMSS(ptClk(V))}</b>${D.st || V.per.length > 1 ? `<small translate="no">${D.st ? `${V.mt.gf}–${V.mt.gc} sets` : V.per.slice(0, -1).map(x => x.join('–')).join(' · ')}</small>` : ''}</div><button data-pt="pr" aria-label="Sumar al rival"><small>${ptRivH(V.mt)}</small><b>${sc[1]}</b><i aria-hidden="true">+</i></button></div>
      <div class="ptMarcC"><button data-pt="reloj" class="${run ? '' : 'mark set'}">${ptI(run ? 'pausa' : 'play')}<span>${run ? 'Pausar el reloj' : ptAhora(V) ? 'Seguir el reloj' : 'Empezar el partido'}</span></button><button data-pt="finp">${ptI('bandera')}<span>${D.st ? 'Cerrar el set' : 'Fin del tiempo'}</span></button></div></div>
    <p class="ptDice" aria-live="polite">${PT.dice || '<span>Toca a un jugador para anotar lo que hizo o cambiarlo.</span>'}</p>
    <h3>En la cancha <small class="${on.length > V.mt.en ? 'aw' : ''}">${on.length}/${V.mt.en}</small></h3><div class="ptGrid">${on.sort(ord).map(fic).join('') || '<p class="mut">No hay nadie en la cancha. Toca a un suplente para meterlo.</p>'}</div>
    ${ba.length ? `<h3>Banquillo <small>${ba.length}</small></h3><div class="ptGrid ptBan">${ba.sort((x, y) => ptSegs(V, x[1]) - ptSegs(V, y[1]) || ord(x, y)).map(fic).join('')}</div>` : ''}
    ${ido.length ? `<h3>Ya no pueden jugar <small>${ido.length}</small></h3><div class="ptGrid ptBan">${ido.map(fic).join('')}</div>` : ''}
    <div class="ptBtns"><button data-pt="fin">${ptI('ok')}<span>Terminar el partido</span></button><button data-pt="tira" class="ptTira">Descartar este partido</button></div>`;
}
function ptTic() {
  const V = PT.vivo; if (!V || mode !== 'partidos' || PT.v !== 'vivo') return;
  const c = $('#ptApp [data-ptc]'), s = ptClk(V); if (c) { c.textContent = ptMMSS(s); c.classList.toggle('fin', V.mt.pm > 0 && s >= V.mt.pm * 60); }
  if (V.clk.t0) $$('#ptApp [data-ptm]').forEach(x => { const p = V.pl[x.dataset.ptm]; if (p?.on) x.textContent = ptMMSS(ptSegs(V, p)); });
  if (V.clk.t0 && V.mt.pm > 0 && s >= V.mt.pm * 60 && V.av !== V.p) { V.av = V.p; ptGuardaV(); navigator.vibrate?.([200, 100, 200]); }
}
async function ptLuz(si) {   // la pantalla no se apaga mientras corre el reloj
  if (!si) { PT.lock?.release?.().catch?.(() => {}); PT.lock = null; return; }
  if (PT.lock && !PT.lock.released) return; try { PT.lock = await navigator.wakeLock?.request('screen'); } catch {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && mode === 'partidos' && PT.v === 'vivo' && PT.vivo?.clk.t0) ptLuz(true); });
// Deshacer: se guarda cómo estaban el marcador y los jugadores; el reloj sigue su curso
function ptFoto() { const V = PT.vivo; PT.hist.push(JSON.stringify({ pl: V.pl, per: V.per, mt: V.mt })); if (PT.hist.length > 60) PT.hist.shift(); }
function ptListo(txt) { PT.dice = txt; navigator.vibrate?.(20); ptGuardaV(); ptDibuja(); }
function ptPunto(lado, n) {   // lado 0: nosotros, 1: rival
  const V = PT.vivo, D = ptD(V.mt.sp); V.per[V.p][lado] += n; if (!D.st) V.mt[lado ? 'gc' : 'gf'] += n;
  Object.values(V.pl).forEach(p => { if (!p.on) return; p.pm += lado ? -n : n; if (D.pj) p.pj++; });
}
function ptAccion(id, k) {
  const V = PT.vivo, D = ptD(V.mt.sp), a = D.A.find(x => x.k === k), p = V.pl[id]; if (!a || !p) return; ptFoto();
  p.s[k] = (p.s[k] || 0) + 1; if (a.l && D.cr && p.ln.length < 30) p.ln.push([k, ptMinT(V)]);
  if (a.p) ptPunto(0, a.p); if (a.r) ptPunto(1, a.r);
  let ex = ''; const roja = k === 'ta' && p.s.ta === 2 && D.cr && V.mt.sp !== 'rugby';   // segunda amarilla: roja
  if (roja) { p.s.tr = 1; p.ln.push(['tr', ptMinT(V)]); }
  if (a.out && p.s[k] >= a.out || roja) { ptSale(p); p.fuera = 1; ex = ' <span>Sale y no puede volver a entrar.</span>'; }
  ptListo(`<span>${a.n}</span>: <b translate="no">${esc(ptNomA(id))}</b>.${ex}`);
  if (a.p && D.as && Object.entries(V.pl).some(([x, q]) => q.on && x !== id)) return ptPase(id);
  ptSetListo();
}
const ptSale = p => { p.on = false; const t = p.tr.at(-1); if (t && t[1] == null) t[1] = ptAhora(PT.vivo); };
const ptEntra = p => { p.on = true; p.tr.push([ptAhora(PT.vivo), null]); };
function ptCambia(sale, entra) {
  const V = PT.vivo; ptFoto(); if (sale) ptSale(V.pl[sale]); if (entra) ptEntra(V.pl[entra]);
  ptListo([entra ? `<span>Entra</span> <b translate="no">${esc(ptNomA(entra))}</b>` : '', sale ? `<span>Sale</span> <b translate="no">${esc(ptNomA(sale))}</b>` : ''].filter(Boolean).join(' · '));
}
// ventana de abajo con botones grandes
function ptHoja(t, h) {
  let d = $('#ptDlg'); if (!d) { d = document.createElement('dialog'); d.id = 'ptDlg'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-ptcierra]')) d.close(); }); d.addEventListener('click', ptToca); }
  d.innerHTML = `<div class="ptHj"><div class="ptHjC"><h2>${t}</h2><button data-ptcierra aria-label="Cerrar">${ptI('no')}</button></div>${h}</div>`; if (!d.open) d.showModal(); d.scrollTop = 0;
}
const ptCierraH = () => { const d = $('#ptDlg'); if (d?.open) d.close(); };
const ptLisJ = (L, at) => `<div class="ptOpc">${L.map(([id, p]) => `<button data-${at}="${esc(id)}"><b translate="no">${esc(ptNomA(id))}</b><small translate="no">${ptMMSS(ptSegs(PT.vivo, p))}</small></button>`).join('')}</div>`;
function ptJugador(id) {
  const V = PT.vivo, D = ptD(V.mt.sp), p = V.pl[id], E = Object.entries(V.pl), ban = E.filter(([, q]) => !q.on && !q.fuera), can = E.filter(([, q]) => q.on); PT.sel = id;
  const nom = `<span translate="no">${esc(ptNomA(id))}</span>`;
  if (p.fuera) return ptHoja(nom, '<p>Fue expulsado o llegó al límite de faltas. Si fue un error, usa «Deshacer».</p>');
  if (!p.on) return ptHoja(nom, (can.length < V.mt.en ? `<button class="mark set ptAncho" data-ptent="${esc(id)}">Entra a la cancha</button>` : '') + (can.length ? `<h3>Entra por…</h3>${ptLisJ(can, 'ptpor')}` : ''));
  ptHoja(nom, `<div class="ptAcc">${D.A.map(a => `<button data-pta="${a.k}" class="${a.p ? 'p' : a.r || a.out ? 'r' : ''}"><span>${a.n}</span>${p.s[a.k] ? `<em>${p.s[a.k]}</em>` : ''}</button>`).join('')}</div>`
    + (ban.length ? `<h3>Cambiar por…</h3>${ptLisJ(ban, 'ptcam')}` : '') + `<button class="ptAncho" data-ptsal="${esc(id)}">Sale sin que entre nadie</button>`);
}
function ptPase(id) {
  const V = PT.vivo, D = ptD(V.mt.sp); PT.selG = id;
  ptHoja(D.A.find(a => a.k === D.as).n, `<p class="mut" style="margin:0 0 8px">¿Quién dio el pase?</p><div class="ptOpc">${Object.entries(V.pl).filter(([x, p]) => p.on && x !== id).map(([x]) => `<button data-ptpase="${esc(x)}"><b translate="no">${esc(ptNomA(x))}</b></button>`).join('')}</div><button class="ptAncho" data-ptcierra>Nadie</button>`);
}
function ptSuma1(lado) {   // toque en el marcador: puntos sin jugador (gol en contra, error del rival…)
  const V = PT.vivo, D = ptD(V.mt.sp), L = [...new Set(D.A.map(a => a.p).filter(Boolean))].sort();
  const va = n => { ptFoto(); ptPunto(lado, n); ptListo(lado ? `<span>Suma el rival</span>: +${n}` : `<span>Sumamos sin jugador</span>: +${n}`); ptSetListo(); };
  if (L.length === 1) return va(L[0]);
  PT.va = va; ptHoja(lado ? 'Suma el rival' : 'Sumamos sin jugador', `<div class="ptOpc">${L.map(n => `<button data-ptva="${n}"><b>+${n}</b></button>`).join('')}</div>`);
}
async function ptSetListo() {   // voleibol: 25 puntos (15 en el último set) con 2 de ventaja
  const V = PT.vivo; if (!V || !ptD(V.mt.sp).st) return; const [a, b] = V.per[V.p], tope = V.p === V.mt.pn - 1 && V.mt.pn > 1 ? 15 : 25;
  if (Math.max(a, b) >= tope && Math.abs(a - b) >= 2 && await pregunta(`¿Cerrar el set con ${a}–${b}?`, { si: 'Cerrar el set', no: 'Todavía no' }) && PT.vivo === V) ptFinP(true);
}
async function ptFinP(ya) {
  const V = PT.vivo, D = ptD(V.mt.sp), [a, b] = V.per[V.p];
  if (D.st && a === b) return aviso('El set va empatado. Ciérralo cuando alguien lo gane.');
  if (!ya && !await pregunta(D.st ? `¿Cerrar el set con ${a}–${b}?` : `¿Terminó «${T(ptPerN(V.mt.sp, V.p, V.mt.pn))}»?`, { si: 'Sí, terminó', no: 'Todavía no' })) return;
  if (D.st) V.mt[a > b ? 'gf' : 'gc']++;
  V.base += ptClk(V); V.clk = { acc: 0, t0: null }; PT.hist = [];   // no se deshace hacia un tiempo ya cerrado
  const gano = D.st && Math.max(V.mt.gf, V.mt.gc) > V.mt.pn / 2, ult = V.p >= V.mt.pn - 1; V.p++; V.per.push([0, 0]);
  PT.dice = ult || gano ? '<span>Era el último. Si no hay más, termina el partido abajo.</span>' : '<span>Haz los cambios que quieras y empieza cuando se reanude.</span>'; ptGuardaV(); ptDibuja();
  if (gano || ult && !D.st) ptFin();
}
async function ptFin() {
  const V = PT.vivo; if (!await pregunta('¿Terminar el partido? Después puedes revisar y corregir todo antes de guardarlo.', { si: 'Terminar', no: 'Seguir jugando' })) return;
  V.base += ptClk(V); V.clk = { acc: 0, t0: null }; Object.values(V.pl).forEach(p => { if (p.on) { p.on = false; p.tr.at(-1)[1] = V.base; } });
  if (V.per.length > 1 && !V.per.at(-1)[0] && !V.per.at(-1)[1]) V.per.pop();   // tiempo que no se llegó a jugar
  if (ptD(V.mt.sp).st) { V.mt.gf = V.per.filter(x => x[0] > x[1]).length; V.mt.gc = V.per.filter(x => x[0] < x[1]).length; }
  V.fin = 1; PT.hist = []; PT.dice = ''; ptGuardaV(); PT.ed = ptEdDeVivo(V); ptIr('edita', {}, true);
}
const ptEdDeVivo = V => ({ id: V.id, nuevo: V.nuevo, vivo: 1, grp: V.grp, date: V.date, mt: { ...V.mt, per: V.per.map(x => [...x]) }, tot: V.base / 60,
  pl: Object.fromEntries(Object.entries(V.pl).map(([id, p]) => [id, { tit: p.tit, min: Math.round(ptSegs(V, p) / 6) / 10, s: { ...p.s }, pm: p.pm, pj: p.pj, ln: p.ln }])) });

// ---------- revisar, corregir y guardar ----------
function ptEdDe(e) {   // abrir uno guardado para corregirlo
  const R = ptFilas(e.id); return { id: e.id, nuevo: false, grp: e.grp ?? '', date: dayKey(e.date), mt: JSON.parse(JSON.stringify(e.mt)), tot: Math.max(0, ...R.map(r => r.tot || 0)) || (e.mt.pn * e.mt.pm),
    pl: Object.fromEntries(R.map(r => [r.athlete, { tit: r.tit ? 1 : 0, min: r.min, s: { ...r.s }, pm: r.pm || 0, pj: r.pj || 0, ln: r.ln || [] }])) };
}
function ptEdYa(f, S) {   // ya se jugó: los titulares empiezan con el partido entero y se corrige
  const tot = f.pn * f.pm, pl = {}; ptPlantel(f.grp).forEach(a => { if (S[a.id]) pl[a.id] = { tit: S[a.id] === 2 && ptEsC() ? 1 : 0, min: S[a.id] === 2 ? tot : 0, s: {}, pm: 0, pj: 0, ln: [] }; });
  return { id: f.id ?? uid(), nuevo: !f.id, grp: f.grp, date: f.date, mt: { ...ptMt(f), ...(ptD(f.sp).st ? { per: [[0, 0], [0, 0], [0, 0]] } : {}) }, tot, pl };
}
function ptEditaH() {
  const E = PT.ed, m = E.mt, D = ptD(m.sp), co = ptEsC(), L = Object.entries(E.pl).map(([id, p]) => [id, p, ptNomA(id)]).sort((a, b) => b[1].tit - a[1].tit || b[1].min - a[1].min || a[2].localeCompare(b[2]));
  const fal = co ? ptPlantel(E.grp).filter(a => !E.pl[a.id]) : [], paso = (at, v) => `<span class="ptPaso"><button data-ptp="${at}|-1" aria-label="Quitar uno">−</button><b>${v}</b><button data-ptp="${at}|1" aria-label="Añadir uno">+</button></span>`;
  return ptCab(E.vivo ? 'Revisa y guarda' : 'Cifras del partido', `${ptNosH(E)} – ${ptRivH(m)}`)
    + (D.st ? `<div class="ptSets">${(m.per ?? []).map((x, i) => `<div><span>${ptPerN(m.sp, i, m.pn)}</span><input type="number" inputmode="numeric" min="0" data-ptset="${i}|0" value="${x[0]}" aria-label="Nuestros puntos"><i>–</i><input type="number" inputmode="numeric" min="0" data-ptset="${i}|1" value="${x[1]}" aria-label="Puntos del rival"></div>`).join('')}<div class="row"><button data-pt="setmas">Añadir un set</button>${(m.per ?? []).length > 1 ? '<button data-pt="setmen">Quitar el último</button>' : ''}</div></div>`
      : `<div class="ptMarcE"><label>${ptNosH(E)}<input type="number" inputmode="numeric" min="0" id="ptGf" value="${m.gf}"></label><i>–</i><label>${ptRivH(m)}<input type="number" inputmode="numeric" min="0" id="ptGc" value="${m.gc}"></label></div>`)
    + `<p class="ptOjo" id="ptOjo">${ptOjo(E)}</p>`
    + `<h3>${co ? 'Jugadores' : 'Tus cifras'}</h3><div class="ptEd">${L.map(([id, p, n]) => `<details data-ptd="${esc(id)}"${!co || PT.ab === id ? ' open' : ''}><summary><b translate="no">${esc(n)}</b><small>${ptResumen(m.sp, p)}</small>${ptI('chev')}</summary>
        <div class="ptForm"><label>Minutos jugados<input type="number" inputmode="decimal" min="0" max="400" step="any" data-ptmin="${esc(id)}" value="${p.min}"></label>${co ? `<label class="chk"><input type="checkbox" data-pttit="${esc(id)}"${p.tit ? ' checked' : ''}> <span>Fue titular</span></label>` : ''}</div>
        <div class="ptPasos">${D.A.map(a => `<div><span>${a.n}</span>${paso(esc(id) + '|' + a.k, p.s[a.k] || 0)}</div>`).join('')}</div>${co ? `<button data-ptq="${esc(id)}" class="ptTira">Quitar de este partido</button>` : ''}</details>`).join('')}</div>`
    + (fal.length ? `<label class="ptAncho" style="display:block;margin-top:10px">Añadir un jugador<select id="ptMasJ"><option value="">Elige…</option>${fal.map(a => `<option value="${esc(a.id)}" translate="no">${esc(a.name)}</option>`).join('')}</select></label>` : '')
    + `<h3>Carga del partido</h3><label class="ptAncho" style="display:block">¿Qué tan duro fue? (RPE)<select id="ptRpe"><option value="">No sumarlo a la carga</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option value="${n}"${m.rpe === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <p class="mut ptNota">${co ? 'Si lo eliges, los minutos de cada jugador se suman a su carga de entrenamiento con ese esfuerzo, igual para todos. Quien ya anotó su partido ese día no se suma dos veces.' : 'Si lo eliges, tus minutos se suman a tu carga de entrenamiento.'}</p>`
    + `<div class="ptBtns ptPie"><button class="mark set" data-pt="guarda">${ptI('ok')}<span>Guardar el partido</span></button>${E.vivo ? '<button data-pt="tira" class="ptTira">Descartar este partido</button>' : ''}</div>`;
}
const ptResumen = (sp, p) => `<span>${ptMin(p.min)} min</span>` + ptCols(sp).filter(c => !c.m && c.v(p)).slice(0, 4).map(c => ` · <span translate="no">${c.c} ${c.v(p)}</span>`).join('');
function ptOjo(E) {   // solo avisa: puede haber goles en contra o puntos por error del rival
  const D = ptD(E.mt.sp); if (D.st || !ptEsC()) return ''; const n = Object.values(E.pl).reduce((t, p) => t + ptPtsJ(E.mt.sp, p.s), 0);
  return n === E.mt.gf ? '' : `<span>Tus jugadores suman ${n} y el marcador dice ${E.mt.gf}.</span>`;
}
function ptSetsE(m) { m.gf = (m.per ?? []).filter(x => x[0] > x[1]).length; m.gc = (m.per ?? []).filter(x => x[0] < x[1]).length; }
function ptGuarda() {
  const E = PT.ed, m = E.mt, D = ptD(m.sp), u = Date.now(), co = ptEsC(), ord = db.events.find(e => e.id === E.id);
  if (D.st) { const P = (m.per ?? []).filter(x => x[0] || x[1]); if (!P.length) return aviso('Escribe el resultado de cada set.'); m.per = P; ptSetsE(m); }
  else if (m.per && (m.per.reduce((t, x) => t + x[0], 0) !== m.gf || m.per.reduce((t, x) => t + x[1], 0) !== m.gc)) delete m.per;   // el marcador se corrigió: los parciales ya no valen
  if (!Object.keys(E.pl).length) return aviso('Añade al menos un jugador.');
  // un ayudante no puede cambiar un partido que creó otro entrenador: guarda el suyo y el original deja de salir
  if (ord && !ptMio(ord)) { m.de = E.id; E.id = uid(); }
  m.fin = 1; const e = ptPonEv(E), tot = Math.round(Math.max(E.tot || 0, ...Object.values(E.pl).map(p => p.min)) * 10) / 10;
  const bor = (kind, L, id) => { const i = L.findIndex(x => x.id === id); if (i >= 0) { L.splice(i, 1); db.deleted.push({ id, kind, u }); } };
  const pon = (kind, L, x) => { const i = L.findIndex(y => y.id === x.id); db.deleted = db.deleted.filter(d => d.id !== x.id); i >= 0 ? L[i] = x : L.push(x); };
  ptFilas(e.id).filter(r => !E.pl[r.athlete]).forEach(r => { bor('test', db.tests, r.id); bor('session', db.sessions, ptIdS(e.id, r.athlete)); });
  let ya = 0; Object.entries(E.pl).forEach(([a, p]) => { const by = db.rol ? { by: db.cid } : {}, s = Object.fromEntries(Object.entries(p.s).filter(([, n]) => n > 0));
    pon('test', db.tests, { id: ptIdR(e.id, a), u, athlete: a, date: e.date, test: 'part', ev: e.id, sp: m.sp, riv: m.riv, gf: m.gf, gc: m.gc, loc: m.loc, ...(m.tn ? { tn: m.tn } : {}), min: p.min, tot, tit: p.tit ? 1 : 0, s, pm: p.pm || 0, pj: p.pj || 0, ...(p.ln?.length ? { ln: p.ln } : {}), ...(co ? {} : { yo: 1 }), ...by });
    const sid = ptIdS(e.id, a), otra = db.sessions.some(x => { if (x.athlete !== a || x.id === sid || x.type !== 'Partido' || dayKey(x.date) !== dayKey(e.date)) return false;
        const r = db.tests.find(t => t.test === 'part' && t.athlete === a && ptIdS(t.ev, a) === x.id); return !r || !!r.yo === co; });   // otro partido de los que anoto yo ese día (torneo) sí suma; el mismo anotado por la otra persona, no
    if (m.rpe && p.min > 0 && !otra) { const min = Math.max(1, Math.round(p.min)); pon('session', db.sessions, { id: sid, u, athlete: a, date: e.date, min, rpe: m.rpe, load: min * m.rpe, type: 'Partido', ...by }); }
    else { if (m.rpe && otra) ya++; bor('session', db.sessions, sid); } });
  if (E.vivo) { PT.vivo = null; ptGuardaV(); } PT.ed = PT.f = PT.sq = null; persist(); if (typeof sonido === 'function') sonido('sesion');
  PT.msg = ya ? `Partido guardado. ${ya === 1 ? 'Un jugador ya había anotado' : `${ya} jugadores ya habían anotado`} su partido ese día.` : 'Partido guardado.'; PT.ab = null; refresh(); ptInicio('ver', { id: e.id });
}

// ---------- ver un partido ----------
function ptVerH(o) {
  const e = db.events.find(x => x.id === o.id && x.mt); if (!e) return ptCab('Partido') + '<p class="sinDatos">Este partido ya no está.</p>';
  const m = e.mt, D = ptD(m.sp), co = ptEsC(), R = ptFilas(e.id).filter(r => co ? db.athletes.some(a => a.id === r.athlete) : r.athlete === ptYo().id), mio = ptMio(e), F = R.map(r => ({ a: db.athletes.find(a => a.id === r.athlete) ?? ptYo(), r, T: { ...ptSuma([r]), min: r.min }, tit: r.tit }));
  const lado = [[ptNosH(e), m.gf], [ptRivH(m), m.gc]], [A, B] = m.loc === 'V' ? lado.reverse() : lado, dt = [ptFec(e.date, 1), m.h].filter(Boolean).join(' · ');
  let h = ptCab(m.fin ? 'Resultado' : 'Próximo partido') + `<div class="ptVs"><small>${m.tn ? `<span translate="no">${esc(m.tn)}</span>` : '<span>Amistoso</span>'}${m.ron ? ` · <span>${m.ron}</span>` : ''}</small><div><b>${A[0]}</b>${m.fin ? `<strong>${A[1]}<i>–</i>${B[1]}</strong>` : '<strong>vs.</strong>'}<b>${B[0]}</b></div><small translate="no">${dt}</small>${m.fin && m.per?.length > 1 ? `<small translate="no">${m.per.map(x => (m.loc === 'V' ? [x[1], x[0]] : x).join('–')).join(' · ')}</small>` : ''}</div>` + ptAviso();
  if (!m.fin) { if (ptPuede() && (co || mio)) h += `<div class="ptBtns">${co ? `<button class="mark set" data-pt="jugar" data-id="${esc(e.id)}">${ptI('play')}<span>Llevar el partido en directo</span></button>` : ''}<button data-pt="yaj" data-id="${esc(e.id)}">${ptI('nota')}<span>Ya se jugó: anotar el resultado</span></button>${mio ? `<button data-pt="cambia" data-id="${esc(e.id)}">${ptI('editar')}<span>Cambiar los datos</span></button><button data-pt="borra" data-id="${esc(e.id)}" class="ptTira">Borrar el partido</button>` : ''}</div>`; return h; }
  if (!co) { const f = F[0]; if (!f) return h + `<p class="sinDatos ptVacio">No estabas convocado en este partido.</p>`;
    const C = ptCols(m.sp).filter(c => { const v = c.v(f.T); return isFinite(v) && v !== 0; });
    h += `<h3>Tus cifras</h3><div class="ptTiles"><div><b>${ptMin(f.r.min)}</b><small>Minutos</small></div>${C.map(c => `<div><b>${ptVal(c, f.T)}</b><small>${c.n}</small></div>`).join('')}${D.mm && f.r.pm ? `<div><b>${f.r.pm > 0 ? '+' : ''}${f.r.pm}</b><small>Diferencia contigo en cancha</small></div>` : ''}</div>${ptJugo(f.r) ? '' : '<p class="mut">Estabas convocado, pero no jugaste.</p>'}`; }
  else if (F.length) {
    const ln = F.flatMap(f => (f.r.ln ?? []).map(([k, t]) => ({ n: f.a.name, a: D.A.find(x => x.k === k), t, o: t.split('+').reduce((x, y, i) => x + (i ? y / 100 : +y), 0) }))).filter(x => x.a).sort((x, y) => x.o - y.o);
    const C = ptCols(m.sp), des = [...D.top.map(k => C.find(c => c.k === k)).filter(Boolean).map(c => [c.n, c]), ['Más minutos', { v: T => T.min, t: T => ptMin(T.min) + ' min' }]].map(([n, c]) => { const mx = Math.max(...F.map(f => c.v(f.T))), q = F.filter(f => c.v(f.T) === mx); return mx > 0 ? [n, q.length > 3 ? `${q.length} jugadores` : q.map(f => f.a.name).join(', '), c.t ? c.t(q[0].T) : mx] : null; }).filter(Boolean);
    if (des.length) h += `<h3>Destacados</h3><div class="ptDes">${des.map(([n, q, v]) => `<div><small>${n}</small><b${/^\d+ jugadores$/.test(q) ? '' : ' translate="no"'}>${esc(q)}</b><em>${v}</em></div>`).join('')}</div>`;
    h += `<h3>Jugador a jugador</h3>` + ptTablaJ(m.sp, F, 'uno');
    if (ln.length) h += `<h3>Minuto a minuto</h3><ol class="ptLn">${ln.map(x => `<li><b translate="no">${esc(x.t)}'</b><span class="${x.a.p ? 'g' : x.a.k === 'tr' ? 'r' : x.a.k === 'ta' ? 'y' : ''}">${x.a.n}</span><span translate="no">${esc(x.n)}</span></li>`).join('')}</ol>`;
    h += `<p class="mut ptNota">${ptI('candado')}<span>Cada atleta ve en su app el marcador y solo sus propias cifras.</span></p>`;
  }
  if (mio) h += `<div class="ptBtns"><button data-pt="corrige" data-id="${esc(e.id)}">${ptI('editar')}<span>Corregir las cifras</span></button><button data-pt="cambia" data-id="${esc(e.id)}">${ptI('cal')}<span>Cambiar los datos</span></button><button data-pt="borra" data-id="${esc(e.id)}" class="ptTira">Borrar el partido</button></div>`;
  else if (co && db.rol && ptPuede()) h += '<p class="mut">Solo quien lo anotó o el entrenador principal puede cambiarlo.</p>';
  return h;
}
async function ptBorra(id) {
  const e = db.events.find(x => x.id === id); if (!e || !await pregunta(e.mt?.fin ? '¿Borrar este partido y las cifras de todos sus jugadores?' : '¿Borrar este partido?', { si: 'Borrar', peligro: true, no: 'Cancelar' })) return;
  const u = Date.now(), q = (kind, L, f) => { for (let i = L.length - 1; i >= 0; i--) if (f(L[i])) { db.deleted.push({ id: L[i].id, kind, u }); L.splice(i, 1); } };
  const R = new Set(ptFilas(id).map(r => ptIdS(id, r.athlete))); q('session', db.sessions, x => R.has(x.id)); q('test', db.tests, x => x.test === 'part' && x.ev === id); q('event', db.events, x => x.id === id);
  persist(); refresh(); ptInicio();
}

// ---------- ver o crear un torneo ----------
function ptTorneoH(o) {
  const t = ptTorneos().find(x => x.id === o.id); if (!t) return ptCab('Torneo') + '<p class="sinDatos">Este torneo ya no está.</p>';
  const B = ptTabla(t), co = ptEsC(), M = [...t.M].sort(SORT_DESC), mio = t.ev && ptMio(t.ev), ids = new Set(M.map(m => m.id)), D = B.D;
  let h = ptCab(`<span translate="no">${esc(t.n)}</span>`, t.ev ? `<span translate="no">${ptFec(t.ev.date, 1)}${t.ev.to?.fin && t.ev.to.fin !== dayKey(t.ev.date) ? ' – ' + ptFec(t.ev.to.fin + 'T12:00', 1) : ''}</span>` : '') + ptAviso();
  if (ptPuede() && co) h += `<button class="mark set ptAncho" data-pt="tpar" data-id="${esc(t.id)}">${ptI('mas')}<span>Añadir un partido</span></button>`;
  if (B.L.length) h += `<h3>Tabla de posiciones</h3><div class="ptTw"><table class="ptT ptPos"><thead><tr><th>Equipo</th>${[['Partidos jugados', 'PJ', 'MP', 'J'], ['Ganados', 'G', 'W', 'V'], ...(D.st ? [] : [['Empatados', 'E', 'D', 'E']]), ['Perdidos', 'P', 'L', 'D'], ['A favor', 'AF', 'F', 'GP'], ['En contra', 'EC', 'A', 'GC'], ['Puntos en la tabla', 'PTS', 'PTS', 'PTS']].map(x => `<th title="${x[0]}" translate="no">${x[LANG === 'en' ? 2 : LANG === 'pt' ? 3 : 1]}</th>`).join('')}</tr></thead><tbody>${B.L.map((x, i) => `<tr class="${x.nos ? 'nos' : ''}"><td><i>${i + 1}</i> ${x.n ? `<span translate="no">${esc(x.n)}</span>` : '<span>Nosotros</span>'}</td><td>${x.j}</td><td>${x.g}</td>${D.st ? '' : `<td>${x.e}</td>`}<td>${x.p}</td><td>${x.f}</td><td>${x.c}</td><td class="on">${x.pts}</td></tr>`).join('')}</tbody></table></div>`
    + `<p class="mut ptNota">${D.st ? 'Puntos: 3 por ganar 3–0 o 3–1, 2 por ganar en el set final y 1 por perder en él.' : `Puntos: ${B.P[0]} por ganar, ${B.P[1]} por empatar y ${B.P[2]} por perder.`} <span>Cuentan los partidos sin fase y los de la fase de grupos.</span></p>`;
  if (mio) h += `<details class="ptMas"><summary>Resultados de otros equipos</summary><p class="mut">Anótalos para completar la tabla de posiciones.</p>${(t.ev.to?.o ?? []).map((x, i) => `<div class="ptOt"><span translate="no">${esc(x[0])} <b>${x[2]}–${x[3]}</b> ${esc(x[1])}</span><button data-ptoq="${i}" aria-label="Quitar este resultado">${ptI('no')}</button></div>`).join('')}
    <div class="ptForm ptOtF"><label>Equipo A<input id="ptOa" maxlength="40" list="ptEqs"></label><label>Goles o puntos<input id="ptOx" type="number" inputmode="numeric" min="0"></label><label>Equipo B<input id="ptOb" maxlength="40" list="ptEqs"></label><label>Goles o puntos<input id="ptOy" type="number" inputmode="numeric" min="0"></label></div><datalist id="ptEqs">${B.L.filter(x => !x.nos).map(x => `<option value="${esc(x.n)}">`).join('')}</datalist><button data-pt="otro" data-id="${esc(t.id)}">Añadir el resultado</button></details>`;
  if (M.length) h += `<h3>Partidos</h3><div class="ptLista">${M.map(ptFila).join('')}</div>`;
  const R = db.tests.filter(r => r.test === 'part' && ids.has(r.ev));
  if (co && R.length) { const F = db.athletes.map(a => ({ a, L: R.filter(r => r.athlete === a.id) })).filter(x => x.L.length).map(x => ({ a: x.a, T: ptSuma(x.L) })); h += `<h3>Jugadores en este torneo</h3>` + ptTablaJ(B.sp, F); }
  else if (!co) { const L = R.filter(r => r.athlete === ptYo().id), S = ptSuma(L); if (S.pj) h += `<h3>Tus cifras en este torneo</h3><div class="ptTiles"><div><b>${S.pj}</b><small>Partidos jugados</small></div><div><b>${ptMin(S.min)}</b><small>Minutos</small></div>${ptCols(B.sp).filter(c => { const v = c.v(S); return isFinite(v) && v !== 0; }).slice(0, 6).map(c => `<div><b>${ptVal(c, S)}</b><small>${c.n}</small></div>`).join('')}</div>`; }
  if (mio) h += `<div class="ptBtns"><button data-pt="tcambia" data-id="${esc(t.id)}">${ptI('editar')}<span>Cambiar el torneo</span></button>${t.ev.to ? `<button data-pt="tborra" data-id="${esc(t.id)}" class="ptTira">Borrar el torneo</button>` : ''}</div>`;
  return h;
}
function ptNTorneoH(o) {
  const e = o.id ? db.events.find(x => x.id === o.id) : null, f = PT.f ?? ptFNuevo(), sp = e?.to?.sp ?? (e && db.events.find(x => x.mt?.tor === e.id)?.mt.sp) ?? f.sp, P = e?.to?.pts ?? ptD(sp).pts ?? [3, 1, 0], g = e ? e.grp ?? '' : f.grp;
  return ptCab(e ? 'Cambiar el torneo' : 'Nuevo torneo o liga') + `<div class="ptForm"><label class="ptA2">Nombre<input id="ptTn" maxlength="40" value="${esc(e?.name ?? '')}" placeholder="Copa, liga o torneo" autocomplete="off"></label>
    <label>Empieza<input type="date" id="ptTi" value="${dayKey(e?.date ?? Date.now())}"></label><label>Termina (opcional)<input type="date" id="ptTf" value="${e?.to?.fin ?? (e && dayKey(e.end) !== dayKey(e.date) ? dayKey(e.end) : '')}"></label>
    ${db.groups.length && !e ? `<label>Equipo<select id="ptTg">${db.rol && db.cgrps ? '' : '<option value="">Todos los atletas</option>'}${grpOps(g)}</select></label>` : ''}
    <label>Deporte<select id="ptTs">${Object.keys(PT_DEP).map(k => `<option value="${k}"${k === sp ? ' selected' : ''}>${ptSpN(k)}</option>`).join('')}</select></label></div>
    <div class="ptForm" id="ptTpB"${ptD(sp).st ? ' hidden' : ''}>${['Puntos por ganar', 'Puntos por empatar', 'Puntos por perder'].map((n, i) => `<label>${n}<input type="number" inputmode="numeric" min="0" max="10" id="ptTp${i}" value="${P[i]}"></label>`).join('')}</div>
    <div class="ptBtns"><button class="mark set" data-pt="tguarda" data-id="${esc(e?.id ?? '')}">${ptI('ok')}<span>Guardar el torneo</span></button></div>`;
}
function ptTGuarda(id) {
  const q = i => $('#ptApp ' + i), name = q('#ptTn').value.trim().slice(0, 40), a = q('#ptTi').value, b = q('#ptTf').value, sp = q('#ptTs').value; if (!name) return aviso('Ponle un nombre al torneo.'); if (!a) return aviso('Elige la fecha de inicio.'); if (b && b < a) return aviso('La fecha final es anterior a la inicial.');
  const v = db.events.find(x => x.id === id), g = v ? v.grp : q('#ptTg')?.value, pts = [0, 1, 2].map(i => Math.min(10, Math.max(0, Math.round(+q('#ptTp' + i).value) || 0)));
  // en el calendario, una liga de meses sale solo el día que empieza; un torneo corto, todos sus días
  const corto = b && Date.parse(b) - Date.parse(a) <= 14 * 864e5, e = { ...(v ?? { id: uid(), athlete: 'equipo', type: 'Competición', ...(g ? { grp: g } : {}), ...(db.rol ? { by: db.cid } : {}) }), u: Date.now(), name, date: ptISO(a), end: ptISO(corto ? b : a), to: { sp, pts, o: v?.to?.o ?? [], ...(b ? { fin: b } : {}) } };
  const i = db.events.findIndex(x => x.id === e.id); i >= 0 ? db.events[i] = e : db.events.push(e);
  db.events.forEach(x => { if (x.mt?.tor === e.id && x.mt.tn !== name && ptMio(x)) { x.mt.tn = name; x.u = Date.now(); } });
  persist(); refresh(); const f = PT.f; if (f?.vuelve) { delete f.vuelve; f.tor = e.id; f.tn = name; f.sp = sp; ptAtras(); } else { PT.f = null; PT.tab = 'tor'; ptInicio('torneo', { id: e.id }); }
}

// ---------- toques ----------
const PT_TOCA = {
  atras: ptAtras, mas: () => { PT.n = (PT.n || 12) + 20; ptDibuja(); },
  sigue: () => { const V = PT.vivo; if (!V) return ptDibuja(); if (V.fin) { PT.ed ??= ptEdDeVivo(V); if (PT.ed.id !== V.id) PT.ed = ptEdDeVivo(V); ptIr('edita'); } else ptIr('vivo'); },
  nuevo: () => { PT.f = ptFNuevo(); PT.sq = null; ptIr('nuevo'); }, ver: id => ptIr('ver', { id }), torneo: id => ptIr('torneo', { id }), jug: id => ptIr('jug', { id }),
  ntorneo: () => { PT.f = null; ptIr('ntorneo'); }, tcambia: id => { PT.f = null; ptIr('ntorneo', { id }); }, tguarda: ptTGuarda,
  tpar: id => { PT.f = ptFNuevo(null, ptTorneos().find(t => t.id === id)); PT.sq = null; ptIr('nuevo'); },
  tborra: async id => { if (!await pregunta('¿Borrar este torneo? Sus partidos se quedan guardados.', { si: 'Borrar', peligro: true, no: 'Cancelar' })) return; const u = Date.now(), i = db.events.findIndex(e => e.id === id); if (i < 0) return;
    db.events.forEach(x => { if (x.mt?.tor === id && ptMio(x)) { ['tor', 'tn', 'ron'].forEach(k => delete x.mt[k]); x.u = u; } }); db.events.splice(i, 1); db.deleted.push({ id, kind: 'event', u }); persist(); refresh(); PT.tab = 'tor'; ptInicio(); },
  otro: id => { const q = i => $('#ptApp ' + i).value.trim(), a = q('#ptOa').slice(0, 40), b = q('#ptOb').slice(0, 40), x = q('#ptOx'), y = q('#ptOy'); if (!a || !b || x === '' || y === '' || nrm(a) === nrm(b)) return aviso('Escribe los dos equipos y su resultado.');
    const e = db.events.find(z => z.id === id); if (!e) return; e.to ??= { sp: ptTabla(ptTorneos().find(t => t.id === id)).sp, pts: ptD(PT.sp).pts ?? [3, 1, 0], o: [] }; if (e.to.o.length >= 120) return aviso('Ya hay 120 resultados en este torneo.'); e.to.o.push([a, b, Math.min(999, Math.abs(Math.round(+x))), Math.min(999, Math.abs(Math.round(+y)))]); e.u = Date.now(); persist(); ptDibuja(); $('#ptApp .ptMas').open = true; },
  fvivo: () => { if (PT.vivo) return aviso('Ya hay un partido en juego. Termínalo antes de empezar otro.'); ptLeeF(); ptIr('conv', {}); },
  fya: () => { const f = ptLeeF(); if (f.date > dayKey(Date.now())) return aviso('Ese partido todavía no se ha jugado: revisa la fecha.'); if (ptEsC()) return ptIr('conv', { ya: 1 }); PT.sq = ptSqIni(ptPlantel(f.grp)); PT.ed = ptEdYa(f, PT.sq); ptIr('edita'); },
  fluego: () => { const f = ptLeeF(), v = db.events.find(e => e.id === f.id), mt = { ...ptMt(f) }; if (!f.riv) return aviso('Escribe el nombre del rival.');
    if (v?.mt) { ['gf', 'gc', 'per', 'fin', 'rpe', 'de'].forEach(k => { if (v.mt[k] != null) mt[k] = v.mt[k]; }); }
    const e = ptPonEv({ id: f.id ?? uid(), grp: f.grp, date: f.date, mt }), u = Date.now();
    if (mt.fin) { ptFilas(e.id).forEach(r => { Object.assign(r, { date: e.date, riv: mt.riv, loc: mt.loc, u }); mt.tn ? r.tn = mt.tn : delete r.tn; const s = db.sessions.find(x => x.id === ptIdS(e.id, r.athlete)); if (s) Object.assign(s, { date: e.date, u }); }); }
    PT.f = null; persist(); refresh(); PT.tab = 'par'; PT.msg = 'Partido guardado.'; ptInicio(); },
  jugar: id => { if (PT.vivo) return aviso('Ya hay un partido en juego. Termínalo antes de empezar otro.'); PT.f = ptFNuevo(db.events.find(e => e.id === id)); PT.sq = null; ptIr('conv', {}); },
  yaj: id => { PT.f = ptFNuevo(db.events.find(e => e.id === id)); PT.sq = null; PT_TOCA.fya(); },
  cambia: id => { PT.f = ptFNuevo(db.events.find(e => e.id === id)); ptIr('nuevo'); }, corrige: id => { PT.ed = ptEdDe(db.events.find(e => e.id === id)); ptIr('edita'); }, borra: ptBorra,
  squlti: () => { const R = ptUltSq(PT.f); Object.keys(PT.sq).forEach(k => PT.sq[k] = 0); R?.forEach(r => { if (r.athlete in PT.sq) PT.sq[r.athlete] = r.tit ? 2 : 1; }); ptDibuja(); },
  sqtodos: () => { Object.keys(PT.sq).forEach(k => PT.sq[k] = 1); ptDibuja(); },
  sqvivo: async () => { const n = Object.values(PT.sq).filter(v => v === 2).length; if (!Object.values(PT.sq).some(Boolean)) return aviso('Elige al menos un jugador.');
    if (n !== PT.f.en && !await pregunta(`Marcaste ${n} titulares y en la cancha van ${PT.f.en}. ¿Seguir así?`, { si: 'Continuar', no: 'Revisar' })) return; ptEmpiezaV(PT.f, PT.sq); PT.f = PT.sq = null; PT.dice = ''; ptInicio('vivo'); },
  sqya: () => { if (!Object.values(PT.sq).some(Boolean)) return aviso('Elige al menos un jugador.'); PT.ed = ptEdYa(PT.f, PT.sq); ptIr('edita'); },
  reloj: () => { const V = PT.vivo; if (V.clk.t0) V.clk = { acc: ptClk(V), t0: null }; else V.clk.t0 = Date.now(); PT.dice = ''; ptGuardaV(); ptDibuja(); },
  finp: () => ptFinP(), fin: ptFin, pn: () => ptSuma1(0), pr: () => ptSuma1(1),
  undo: () => { const x = PT.hist.pop(); if (!x) return; Object.assign(PT.vivo, JSON.parse(x)); ptListo('<span>Deshecho lo último.</span>'); },
  tira: async () => { if (!await pregunta('¿Descartar este partido? Se pierde todo lo anotado.', { si: 'Descartar', peligro: true, no: 'Cancelar' })) return; PT.vivo = PT.ed = null; PT.hist = []; ptGuardaV(); ptInicio(); },
  setmas: () => { (PT.ed.mt.per ??= []).push([0, 0]); ptDibuja(); }, setmen: () => { PT.ed.mt.per.pop(); ptSetsE(PT.ed.mt); ptDibuja(); }, guarda: ptGuarda };
function ptToca(ev) {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, V = PT.vivo;
  if (d.pt) return PT_TOCA[d.pt]?.(d.id);
  if (d.ptt) { PT.tab = d.ptt; PT.ord = null; return ptDibuja(); }
  if (d.ptg != null) { PT.g = d.ptg; return ptDibuja(); } if (d.ptsp) { PT.sp = d.ptsp; return ptDibuja(); }
  if (d.pto) { const x = $('#ptApp .ptTw')?.scrollLeft; PT.ord = { k: d.pto, d: PT.ord?.k === d.pto ? -PT.ord.d : 1 }; ptDibuja(); const w = $('#ptApp .ptT:not(.ptPos)')?.parentElement; if (w) w.scrollLeft = x; return; }
  if (d.ptsq) { const [id, v] = d.ptsq.split('|'); PT.sq[id] = +v; return ptDibuja(); }
  if (d.ptj && V) return ptJugador(d.ptj);
  if (d.pta && V) { ptCierraH(); return ptAccion(PT.sel, d.pta); }
  if (d.ptcam && V) { ptCierraH(); return ptCambia(PT.sel, d.ptcam); } if (d.ptpor && V) { ptCierraH(); return ptCambia(d.ptpor, PT.sel); }
  if (d.ptent && V) { ptCierraH(); return ptCambia(null, d.ptent); } if (d.ptsal && V) { ptCierraH(); return ptCambia(d.ptsal, null); }
  if (d.ptva && V) { ptCierraH(); return PT.va(+d.ptva); }
  if (d.ptpase && V) { ptCierraH(); const k = ptD(V.mt.sp).as, p = V.pl[d.ptpase]; p.s[k] = (p.s[k] || 0) + 1; return ptListo(`${PT.dice} <span>Pase de</span> <b translate="no">${esc(ptNomA(d.ptpase))}</b>.`); }   // va en la misma foto que el gol: «Deshacer» quita los dos
  if (d.ptoq != null) { const e = db.events.find(x => x.id === PT.o.id); e?.to?.o.splice(+d.ptoq, 1); if (e) e.u = Date.now(); persist(); ptDibuja(); const m = $('#ptApp .ptMas'); if (m) m.open = true; return; }
  if (d.ptq) { delete PT.ed.pl[d.ptq]; return ptDibuja(); }
  if (d.ptp) { const [id, k, n] = d.ptp.split('|'), p = PT.ed.pl[id], v = Math.max(0, (p.s[k] || 0) + +n); p.s[k] = v; b.parentElement.querySelector('b').textContent = v;
    if (+n < 0) p.ln = (p.ln ?? []).filter((x, i, L) => !(x[0] === k && L.slice(0, i + 1).filter(y => y[0] === k).length > v));   // también sale de la cronología
    b.closest('details').querySelector('summary small').innerHTML = ptResumen(PT.ed.mt.sp, p); $('#ptOjo').innerHTML = ptOjo(PT.ed); }
}
function ptEscribe(ev) {
  const t = ev.target, d = t.dataset, E = PT.ed, n = (x, hi = 999) => Math.min(hi, Math.max(0, Math.round(+x) || 0));
  if (t.id === 'ptPer') { PT.per = +t.value; return ptDibuja(); } if (t.id === 'ptSp') { PT.sp = t.value; return ptDibuja(); }
  if (t.id === 'ptTs') { const P = ptD(t.value).pts; $('#ptTpB').hidden = !P; P?.forEach((v, i) => $('#ptTp' + i).value = v); return; }
  if (t.id === 'ptDep' && ev.type === 'change') { const f = ptLeeF(), D = ptD(t.value); Object.assign(f, { sp: t.value, pn: D.per, pm: D.min, en: D.n }); return ptDibuja(); }
  if (t.id === 'ptEq') { if (ev.type === 'change') { PT.g = t.value; ptDibuja(); } return; }
  if (t.id === 'ptGrp' && ev.type === 'change') { const f = ptLeeF(), s = okSport(ptGrp(f.grp)?.sport); PT.sq = null; if (s && PT_DEP[s] && s !== f.sp) { const D = ptD(s); Object.assign(f, { sp: s, pn: D.per, pm: D.min, en: D.n }); } return ptDibuja(); }
  if (t.id === 'ptTor' && ev.type === 'change') { const f = ptLeeF(); if (t.value === '+') { f.vuelve = 1; return ptIr('ntorneo'); } f.tor = t.value; f.tn = t.selectedOptions[0]?.value ? t.selectedOptions[0].textContent : ''; if (!f.tor) f.ron = ''; return ptDibuja(); }
  if (!E) return;
  if (t.id === 'ptGf' || t.id === 'ptGc') { E.mt[t.id === 'ptGf' ? 'gf' : 'gc'] = n(t.value); $('#ptOjo').innerHTML = ptOjo(E); }
  if (d.ptset) { const [i, l] = d.ptset.split('|'); E.mt.per[i][l] = n(t.value); ptSetsE(E.mt); }
  if (d.ptmin) { E.pl[d.ptmin].min = Math.min(400, Math.max(0, Math.round((+String(t.value).replace(',', '.') || 0) * 10) / 10)); t.closest('details').querySelector('summary small').innerHTML = ptResumen(E.mt.sp, E.pl[d.ptmin]); }
  if (d.pttit) E.pl[d.pttit].tit = t.checked ? 1 : 0;
  if (t.id === 'ptRpe') { if (+t.value) E.mt.rpe = +t.value; else delete E.mt.rpe; }
  if (t.id === 'ptMasJ' && t.value && ev.type === 'change') { E.pl[t.value] = { tit: 0, min: 0, s: {}, pm: 0, pj: 0, ln: [] }; PT.ab = t.value; ptDibuja(); }
}
// partido en juego: una pastilla en las demás pestañas para volver a él
function ptPildora() {
  let b = $('#ptPil'); const V = PT.vivo, si = !!V && mode !== 'partidos'; if (!si) { b?.remove(); clearInterval(PT.tp); PT.tp = null; return; }
  if (!b) { b = document.createElement('button'); b.id = 'ptPil'; b.onclick = () => { const was = mode; PT.pila = [['ini', {}]]; PT.v = V.fin ? 'edita' : 'vivo'; if (V.fin && PT.ed?.id !== V.id) PT.ed = ptEdDeVivo(V); setMode('partidos'); tabPon(was); scrollTo({ top: 0 }); }; document.body.append(b); }
  const pinta = () => { const W = PT.vivo; if (!W) return ptPildora(); const st = ptD(W.mt.sp).st && !W.fin ? W.per[W.p] : [W.mt.gf, W.mt.gc]; b.innerHTML = `${ptI('trofeo')}<b translate="no">${st[0]}–${st[1]}</b><span>${W.fin ? 'Sin guardar' : `<span translate="no">${ptMMSS(ptClk(W))}</span>`}</span>`; };
  pinta(); PT.tp ??= setInterval(pinta, 1000);
}
// última línea para la tarjeta «De tu entrenador» del atleta
function ptUltimo() {
  if (ptEsC()) return ''; const a = ptYo(), e = ptPartidos().filter(x => x.mt.fin && evEnt(x)).sort(SORT_DESC)[0]; if (!e || Date.now() - Date.parse(e.date) > 14 * 864e5) return '';
  const r = ptFilas(e.id).find(x => x.athlete === a.id);
  return `<button class="ptUlt" data-ptult="${esc(e.id)}">${ptI('trofeo')}<span><b>Último partido</b><small>${ptRivH(e.mt)}${r && ptJugo(r) ? ` · <span>Jugaste ${ptMin(r.min)} min</span>` : ''}</small></span>${ptMarca(e.mt)}</button>`;
}
function ptAbre(v, o) { const was = mode; PT.pila = v ? [['ini', {}]] : []; PT.v = v ?? 'ini'; PT.o = o ?? {}; setMode('partidos'); if (was !== mode) tabPon(was); scrollTo({ top: 0 }); }
document.addEventListener('click', e => { const b = e.target.closest?.('[data-ptult], [data-ptabre]'); if (b) b.dataset.ptult ? ptAbre('ver', { id: b.dataset.ptult }) : ptAbre(); });

(() => {
  const st = document.createElement('style'); st.textContent = `
  body.ptOn .athrow, body.ptFoco #fab, body.ptFoco #asisFab, body.ptFoco #masFab { display:none !important; }
  .ptHero { display:flex; gap:14px; align-items:center; padding:16px 14px; border-radius:14px; background:radial-gradient(120% 140% at 0% 0%, color-mix(in srgb, var(--acc) 22%, transparent), transparent 60%), var(--raise); border:1px solid var(--line); }
  .ptHero small { font-size:12px; letter-spacing:.14em; text-transform:uppercase; font-weight:700; color:var(--mut); } #ptApp .ptHero h2 { margin:2px 0; font-size:22px; text-transform:none; letter-spacing:-.01em; color:var(--tx); } .ptHero p { margin:0; color:var(--mut); font-size:13.5px; }
  .ptOrb { flex:none; display:grid; place-items:center; width:52px; height:52px; border-radius:16px; background:color-mix(in srgb, var(--gold) 18%, transparent); color:var(--gold); } .ptOrb .ic { width:28px; height:28px; }
  .ptNav { display:flex; gap:6px; margin:12px 0; } .ptNav button { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; padding:10px 6px; border-radius:12px; font-size:14px; min-width:0; } .ptNav button.on { background:color-mix(in srgb, var(--acc) 16%, transparent); border-color:var(--acc); color:var(--acc); }
  .ptChips { margin:0 0 10px; } .ptEqSel { display:block; margin:0 0 10px; } .ptEqSel select { width:100%; min-height:46px; font-size:16px; } .ptAncho { width:100%; } button.ptAncho { display:flex; align-items:center; justify-content:center; gap:8px; min-height:48px; } #ptApp h3 { margin:18px 0 8px; } #ptApp h3 small { color:var(--mut); font-weight:600; } #ptApp h3 small.aw { color:var(--warn); }
  .ptLista { display:grid; gap:8px; } .ptFila { display:flex; align-items:center; gap:10px; width:100%; text-align:left; padding:12px 14px; border-radius:14px; background:var(--raise); border:1px solid var(--line); min-height:60px; } .ptFila > span { flex:1; min-width:0; } .ptFila b { display:block; font-size:15.5px; overflow-wrap:anywhere; } .ptFila b i { color:var(--mut); font-style:normal; } .ptFila small { display:block; color:var(--mut); font-size:13px; margin-top:2px; font-weight:400; } .ptFila .ptYo { color:var(--acc); }
  #ptApp .ptRes, .ptUlt .ptRes { flex:none; display:inline-block; font-family:var(--num); font-size:18px; padding:5px 10px; border-radius:10px; background:var(--card); white-space:nowrap; } .ptRes.g { color:var(--ok); } .ptRes.p { color:var(--bad); } .ptRes.e { color:var(--gold); } .ptDer { flex:none; transform:rotate(-90deg); color:var(--mut); }
  .ptVacio { padding:18px 4px; text-align:center; } .ptMsg { display:flex; gap:8px; align-items:center; margin:12px 0; padding:10px 12px; border-radius:12px; background:color-mix(in srgb, var(--acc) 12%, var(--raise)); }
  .ptSigue { display:flex; gap:12px; align-items:center; width:100%; margin-top:12px; padding:12px 14px; text-align:left; border-radius:14px; border:1px solid var(--acc); background:color-mix(in srgb, var(--acc) 12%, var(--raise)); } .ptSigue > span { flex:1; min-width:0; } .ptSigue b, .ptSigue small { display:block; } .ptSigue small { color:var(--mut); } .ptSigue em { font-style:normal; font-weight:700; color:var(--acc); }
  .ptCab { display:flex; gap:12px; align-items:center; margin-bottom:12px; } .ptCab > button { flex:none; width:44px; height:44px; padding:0; display:grid; place-items:center; border-radius:12px; } .ptCab > button .ic, .ptX .ic { transform:rotate(90deg); margin:0; } #ptApp .ptCab h2 { margin:0; font-size:20px; text-transform:none; letter-spacing:-.01em; color:var(--tx); } .ptCab p { margin:2px 0 0; font-size:13.5px; }
  .ptForm { display:grid; grid-template-columns:1fr 1fr; gap:10px; } .ptForm label { display:block; min-width:0; } .ptForm input:not([type=checkbox]), .ptForm select, label.ptAncho select { width:100%; box-sizing:border-box; margin-top:4px; } .ptForm .ptA2 { grid-column:1 / -1; } .ptForm .chk { display:flex; align-items:center; gap:8px; align-self:end; min-height:44px; } .ptForm[hidden] { display:none; } #ptTpB { margin-top:10px; grid-template-columns:repeat(3, 1fr); align-items:end; }
  .ptMas, .ptLey { margin-top:12px; border:1px solid var(--line); border-radius:12px; padding:10px 12px; } .ptMas summary, .ptLey summary { cursor:pointer; font-weight:600; } .ptMas .ptForm { margin-top:10px; } .ptLey ul { list-style:none; margin:8px 0 0; padding:0; display:grid; gap:4px; font-size:13.5px; } .ptLey b { display:inline-block; min-width:52px; color:var(--acc); }
  .ptBtns { display:grid; gap:8px; margin-top:16px; } .ptBtns button { display:flex; align-items:center; justify-content:center; gap:8px; min-height:48px; } #ptApp .ptTira { background:transparent; border-color:transparent; color:var(--hot); } .ptNota { font-size:13px; margin:10px 0 0; } .ptNota .ic { margin-right:6px; }
  .ptFil { margin:0 0 10px; } .ptCuenta { font-size:15px; margin-bottom:10px; } .ptCuenta b { font-family:var(--num); font-size:20px; } .ptCuenta b.ok { color:var(--acc); }
  .ptSq { display:grid; gap:6px; } .ptSqR { display:flex; align-items:center; gap:10px; padding:8px 10px; border-radius:12px; background:var(--raise); flex-wrap:wrap; } .ptSqR > span:nth-child(2) { flex:1 1 90px; min-width:0; overflow-wrap:anywhere; } .ptSqR small { display:block; color:var(--mut); font-size:12.5px; } .ptSqR .aw { color:var(--warn); }
  .ptSeg { display:flex; border:1px solid var(--line2); border-radius:10px; overflow:hidden; } .ptSeg button { border:0; border-radius:0; padding:8px 9px; font-size:13px; min-height:44px; background:transparent; color:var(--mut); } .ptSeg button[aria-pressed=true] { background:var(--acc); color:var(--onacc); font-weight:700; } .ptSeg button:nth-child(2)[aria-pressed=true] { background:color-mix(in srgb, var(--gold) 30%, var(--card)); color:var(--tx); } .ptSeg button:last-child[aria-pressed=true] { background:var(--line2); color:var(--tx); }
  .ptMarc { position:sticky; top:var(--ptTop, 0px); z-index:5; margin:-4px -4px 0; padding:10px; border-radius:16px; background:var(--raise); border:1px solid var(--line2); box-shadow:0 10px 24px rgba(0,0,0,.35); }
  .ptMarcA { display:flex; align-items:center; justify-content:space-between; gap:8px; font-weight:600; } .ptMarcA button { min-height:44px; padding:4px 12px; } .ptX { width:44px; padding:0 !important; }
  .ptMarcB { display:grid; grid-template-columns:1fr auto 1fr; gap:8px; align-items:stretch; margin:8px 0; } .ptMarcB > button { position:relative; display:grid; justify-items:center; align-content:center; padding:6px 4px; min-width:0; background:var(--card); border-radius:12px; } .ptMarcB > button small { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:13px; color:var(--mut); } .ptMarcB > button b { font-family:var(--num); font-size:44px; line-height:1.05; } .ptMarcB > button i { position:absolute; right:8px; bottom:4px; font-style:normal; color:var(--acc); font-size:18px; }
  .ptReloj { display:grid; align-content:center; justify-items:center; min-width:84px; } .ptReloj b { font-family:var(--num); font-size:24px; color:var(--mut); font-variant-numeric:tabular-nums; } .ptReloj b.on { color:var(--tx); } .ptReloj b.fin { color:var(--gold); } .ptReloj small { color:var(--mut); font-size:12px; text-align:center; }
  .ptMarcC { display:grid; grid-template-columns:3fr 2fr; gap:8px; } .ptMarcC button { display:flex; align-items:center; justify-content:center; gap:6px; min-height:46px; padding:6px; font-size:14px; }
  .ptDice { margin:10px 2px 0; min-height:2.8em; font-size:14.5px; } #ptApp.ptJuego h3 { margin:6px 0 8px; }
  .ptGrid { display:grid; grid-template-columns:repeat(auto-fill, minmax(104px, 1fr)); gap:8px; margin-bottom:12px; } .ptFic { display:grid; align-content:center; justify-items:center; gap:1px; min-height:66px; padding:6px 4px; border-radius:12px; background:color-mix(in srgb, var(--acc) 10%, var(--raise)); border:1px solid color-mix(in srgb, var(--acc) 35%, transparent); } .ptFic b { font-size:15px; max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .ptFic small { color:var(--mut); font-family:var(--num); font-variant-numeric:tabular-nums; } .ptFic em { font-style:normal; font-size:12px; color:var(--gold); text-align:center; } .ptBan .ptFic { background:var(--raise); border-color:var(--line); }
  #ptDlg { width:min(560px, 100%); max-width:none; margin:auto auto 0; padding:0; border-radius:20px 20px 0 0; max-height:86dvh; overflow:auto; } @media (min-width:700px) { #ptDlg { margin:auto; border-radius:20px; } } .ptHj { padding:14px 14px calc(18px + env(safe-area-inset-bottom)); } .ptHjC { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; } .ptHjC h2 { margin:0; font-size:20px; text-transform:none; letter-spacing:0; color:var(--tx); } .ptHjC button { width:44px; height:44px; padding:0; display:grid; place-items:center; } .ptHj h3 { margin:16px 0 8px; }
  .ptAcc { display:grid; grid-template-columns:1fr 1fr; gap:8px; } .ptAcc button { position:relative; min-height:54px; padding:8px 26px 8px 10px; text-align:left; font-size:14.5px; line-height:1.2; } .ptAcc button.p { border-color:var(--acc); background:color-mix(in srgb, var(--acc) 14%, var(--raise)); font-weight:700; } .ptAcc button.r { border-color:color-mix(in srgb, var(--hot) 50%, transparent); } .ptAcc em { position:absolute; right:8px; top:50%; transform:translateY(-50%); font-style:normal; font-family:var(--num); color:var(--gold); }
  .ptOpc { display:grid; grid-template-columns:repeat(auto-fill, minmax(140px, 1fr)); gap:8px; margin-bottom:10px; } .ptOpc button { display:flex; justify-content:space-between; align-items:center; gap:8px; min-height:50px; text-align:left; } .ptOpc b { overflow-wrap:anywhere; } .ptOpc small { color:var(--mut); font-family:var(--num); }
  .ptMarcE { display:flex; justify-content:center; align-items:end; gap:12px; padding:14px; border-radius:14px; background:var(--raise); } .ptMarcE label { display:grid; justify-items:center; gap:6px; max-width:42%; text-align:center; overflow-wrap:anywhere; } #ptApp .ptMarcE input { width:84px; text-align:center; font:700 32px var(--num); } .ptMarcE i, .ptSets i { font-style:normal; color:var(--mut); padding-bottom:14px; }
  .ptSets { display:grid; gap:8px; padding:12px; border-radius:14px; background:var(--raise); } .ptSets > div:not(.row) { display:flex; align-items:center; gap:10px; } .ptSets span { flex:1; } .ptSets i { padding:0; } #ptApp .ptSets input { width:70px; text-align:center; } .ptOjo { color:var(--gold); font-size:13.5px; margin:8px 0 0; }
  .ptEd { display:grid; gap:8px; } .ptEd details { border:1px solid var(--line); border-radius:12px; background:var(--raise); padding:0 12px; } .ptEd summary { display:flex; align-items:center; gap:8px; min-height:52px; cursor:pointer; list-style:none; } .ptEd summary::-webkit-details-marker { display:none; } .ptEd summary b { flex:1; min-width:0; overflow-wrap:anywhere; } .ptEd summary small { color:var(--mut); text-align:right; } .ptEd details[open] { padding-bottom:12px; } .ptEd details[open] summary .ic { transform:rotate(180deg); }
  .ptPasos { display:grid; margin-top:8px; } .ptPasos > div { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:4px 0; border-top:1px solid var(--line); font-size:14.5px; } .ptPaso { flex:none; display:flex; align-items:center; gap:4px; } .ptPaso button { width:44px; height:44px; padding:0; font-size:20px; } .ptPaso b { min-width:28px; text-align:center; font-family:var(--num); }
  .ptVs { display:grid; gap:6px; justify-items:center; text-align:center; padding:16px 10px; border-radius:16px; border:1px solid var(--line); background:radial-gradient(120% 120% at 50% 0%, color-mix(in srgb, var(--gold) 16%, transparent), transparent 65%), var(--raise); } .ptVs > div { display:grid; grid-template-columns:1fr auto 1fr; gap:12px; align-items:center; width:100%; } .ptVs > div b { font-size:16px; overflow-wrap:anywhere; } .ptVs strong { font:700 40px var(--num); white-space:nowrap; } .ptVs strong i { font-style:normal; color:var(--mut); padding:0 6px; } .ptVs small { color:var(--mut); font-size:13px; }
  .ptTiles { display:grid; grid-template-columns:repeat(auto-fit, minmax(92px, 1fr)); gap:8px; margin-bottom:10px; } .ptTiles > div { padding:10px 8px; border-radius:12px; background:var(--raise); text-align:center; } .ptTiles b { display:block; font:700 22px var(--num); } .ptTiles small { color:var(--mut); font-size:12.5px; }
  .ptDes { display:grid; gap:6px; } .ptDes > div { display:grid; grid-template-columns:1fr auto; padding:10px 12px; border-radius:12px; background:var(--raise); } .ptDes small { grid-column:1; color:var(--mut); font-size:13px; } .ptDes b { grid-column:1; } .ptDes em { grid-column:2; grid-row:1 / 3; align-self:center; font:700 22px var(--num); color:var(--gold); }
  .ptTw { overflow-x:auto; border:1px solid var(--line); border-radius:12px; } .ptT { width:100%; border-collapse:collapse; font-size:14px; } .ptT th, .ptT td { padding:8px; text-align:center; white-space:nowrap; border-bottom:1px solid var(--line); font-variant-numeric:tabular-nums; } .ptT tr:last-child td { border-bottom:0; } .ptT td.cero { color:var(--mut); opacity:.55; } #ptApp .ptAncho + .ptLista { margin-top:12px; } .ptT th:first-child, .ptT td:first-child { position:sticky; left:0; text-align:left; background:var(--card); max-width:150px; overflow:hidden; text-overflow:ellipsis; z-index:1; } .ptT th { color:var(--mut); font-size:12.5px; } .ptT th button, .ptT td button { background:transparent; border:0; padding:4px 2px; min-height:36px; min-width:32px; color:inherit; font:inherit; font-weight:600; } .ptT th[aria-sort$=ending] button, .ptT td.on { color:var(--acc); font-weight:700; } .ptT td:first-child button { text-align:left; max-width:120px; overflow:hidden; text-overflow:ellipsis; color:var(--tx); } .ptTi { font-style:normal; font-size:11px; font-weight:700; color:var(--mut); margin-left:4px; }
  .ptPos tr.nos td { background:color-mix(in srgb, var(--acc) 12%, var(--card)); font-weight:700; } .ptPos td i { font-style:normal; color:var(--mut); margin-right:4px; } .ptOt { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:4px 0; border-bottom:1px solid var(--line); } .ptOt button { width:44px; height:44px; padding:0; display:grid; place-items:center; background:transparent; border:0; } .ptOtF { grid-template-columns:2fr 1fr; margin:10px 0; }
  .ptBar { display:grid; gap:6px; } .ptBar > div { display:grid; grid-template-columns:minmax(80px, 30%) 1fr 48px; gap:8px; align-items:center; font-size:14px; } .ptBar span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .ptBar i { height:10px; border-radius:10px; background:var(--line); overflow:hidden; } .ptBar i b { display:block; height:100%; background:var(--acc); border-radius:10px; } .ptBar em { font-style:normal; font-family:var(--num); text-align:right; }
  .ptCol { display:flex; align-items:end; gap:6px; height:100px; padding:8px; border-radius:12px; background:var(--raise); } .ptCol span { flex:1; display:grid; justify-items:center; align-content:end; gap:3px; height:100%; } .ptCol b { font:600 12px var(--num); color:var(--mut); } .ptCol i { width:100%; max-width:30px; min-height:2px; border-radius:6px 6px 2px 2px; background:var(--acc); }
  .ptCif { display:grid; gap:2px; } .ptCif > div { display:grid; grid-template-columns:1fr auto auto; gap:12px; align-items:baseline; padding:8px 4px; border-bottom:1px solid var(--line); } .ptCif b { font-family:var(--num); font-size:17px; } .ptCif small { color:var(--mut); min-width:88px; text-align:right; }
  .ptLn { list-style:none; margin:0; padding:0; } .ptLn li { display:grid; grid-template-columns:52px 1fr 1fr; gap:8px; padding:8px 2px; border-bottom:1px solid var(--line); font-size:14px; } .ptLn b { font-family:var(--num); color:var(--mut); } .ptLn .g { color:var(--ok); font-weight:700; } .ptLn .y { color:var(--gold); } .ptLn .r { color:var(--bad); }
  #ptPil { position:fixed; left:50%; transform:translateX(-50%); bottom:calc(84px + env(safe-area-inset-bottom)); z-index:40; display:flex; gap:8px; align-items:center; min-height:44px; padding:8px 16px; border-radius:99px; background:var(--card); border:1px solid var(--acc); color:var(--tx); box-shadow:0 8px 24px rgba(0,0,0,.4); font-family:var(--num); }
  .ptUlt { display:flex; gap:10px; align-items:center; width:100%; margin-top:10px; text-align:left; } .ptUlt > span { flex:1; min-width:0; } .ptUlt span b, .ptUlt small { display:block; } .ptUlt small { color:var(--mut); }`;
  document.head.append(st);
  let c = $('#ptApp'); if (!c) { c = document.createElement('section'); c.id = 'ptApp'; c.className = 'card hide'; c.dataset.show = 'partidos'; c.style.gridColumn = '1/-1'; ($('#cuApp') ?? $('main').lastElementChild).after(c); }
  c.addEventListener('click', ptToca); c.addEventListener('input', ptEscribe); c.addEventListener('change', e => { if (e.target.matches('select, [type=checkbox]')) ptEscribe(e); });
  ptPildora(); if (mode === 'home') renderCoachCard();   // este archivo llega después de pintar Hoy
})();
