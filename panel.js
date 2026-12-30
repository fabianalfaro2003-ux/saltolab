// ---------- Panel del atleta (entrenador): sus estadísticas en un tablero futurista para mostrarlo ----------
// Se abre desde Equipo › Tus atletas (botón de cada fila) y desde la ficha de Hoy (chip «Panel»).
// Modo presentación (por defecto): solo rendimiento; sin bienestar, carga, lesiones ni peso. Menores: nunca peso ni composición.
// Nada nuevo se guarda en el servidor: todo sale de los datos que ya hay en el teléfono.
const PNA = { id: null, pres: localStorage.getItem('saltolab_pnpres') !== '0', evo: null, raf: [] };
// [peor, mejor] orientativos para adultos; cuando 3 o más atletas del equipo tienen el dato se usa su puesto en el equipo
const PN_EJES = [
  { k: 'salto', n: 'Salto', u: 'cm', d: 1, ref: { M: [25, 60], F: [18, 48] } },
  { k: 'vel', n: 'Velocidad', u: 'km/h', d: 1, ref: { M: [22, 36], F: [20, 32] } },
  { k: 'fza', n: 'Fuerza', u: '× peso', d: 2, ref: { M: [0.8, 2.2], F: [0.6, 1.8] } },
  { k: 'res', n: 'Resistencia', u: '', d: 1, ref: { M: [4, 13], F: [3, 11] } },
  { k: 'agi', n: 'Agilidad', u: 's', d: 2, ref: { M: [2.8, 2.15], F: [3, 2.4] } },
  { k: 'pot', n: 'Potencia', u: 'W/kg', d: 1, ref: { M: [35, 70], F: [28, 55] } }];
const pnMenor = a => !esAdulto(a);   // sin edad tampoco se muestran peso ni grasa
const pnMax = (L, f) => { const v = L.map(f).filter(Number.isFinite); return v.length ? Math.max(...v) : NaN; };
const pnMin = (L, f) => { const v = L.map(f).filter(Number.isFinite); return v.length ? Math.min(...v) : NaN; };
// valor de cada área para un atleta (la mejor marca guardada)
function pnVals(a) {
  const J = db.jumps.filter(j => j.athlete === a.id && !(j.load > 0)), T = db.tests.filter(x => x.athlete === a.id), S = db.sprints.filter(s => s.athlete === a.id);
  const salto = [ 'CMJ', 'ABK', 'SJ' ].map(t => pnMax(J.filter(j => j.type === t), j => j.h)).find(Number.isFinite) ?? NaN;
  const cmj = pnMax(J.filter(j => j.type === 'CMJ'), j => j.h);
  let vel = pnMax(T.filter(x => x.test === 'flying'), x => 36 / x.t); if (!isFinite(vel)) vel = pnMax(S, s => s.V0 * 3.6);
  const sq = db.rms.filter(r => r.athlete === a.id && /sentadilla|squat|agachamento/i.test(r.ex));
  const fza = a.kg > 0 ? pnMax(sq, r => r.kg / a.kg) : NaN;
  const nav = pnMax(T.filter(x => x.test === 'nav'), x => x.n), ift = pnMax(T.filter(x => x.test === 'ift'), x => x.v);
  const agi = pnMin(T.filter(x => x.test === '505'), x => x.t);
  const pot = a.kg > 0 && isFinite(cmj) ? (60.7 * cmj + 45.3 * a.kg - 2055) / a.kg : NaN;   // Sayers et al. (1999)
  return { salto, vel, fza, res: isFinite(nav) ? nav : NaN, ift, agi, pot: pot > 0 ? pot : NaN };
}
// puntuación 0–100 de cada área: puesto en el equipo (3 o más con el dato) o escala de referencia
function pnEjes(a) {
  const yo = pnVals(a), eq = crew().filter(x => x.id !== a.id).map(pnVals), sx = a.sex === 'F' ? 'F' : a.sex === 'M' ? 'M' : null;
  return PN_EJES.map(e => {
    let v = yo[e.k], ref = e.ref, u = e.u, d = e.d;
    if (e.k === 'res' && !isFinite(v) && isFinite(yo.ift)) { v = yo.ift; ref = { M: [15, 21], F: [13.5, 19] }; u = 'km/h'; }   // 30-15 IFT si no hay Course Navette
    if (!isFinite(v)) return null;
    const otros = eq.map(o => e.k === 'res' && ref !== e.ref ? o.ift : o[e.k]).filter(Number.isFinite), baja = e.k === 'agi';
    let s, base;
    if (otros.length >= 2) { const xs = [...otros, v]; s = (xs.filter(x => baja ? x > v : x < v).length + 0.5 * xs.filter(x => x === v).length) / xs.length * 100; base = 'eq'; }
    else { const [lo, hi] = sx ? ref[sx] : [(ref.M[0] + ref.F[0]) / 2, (ref.M[1] + ref.F[1]) / 2]; s = Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)); base = 'ref'; }
    return { ...e, v, u, d, s: Math.round(s), base };
  }).filter(Boolean);
}
// tarjetas de marcas: las más vistosas que tenga, hasta 6
function pnKpis(a) {
  const ms = metrics(a.id), por = l => ms.find(m => m.label === l), L = [], v = pnVals(a), tope = isFinite(v.pot) ? 5 : 6;
  const sp = ms.filter(m => /^Sprint \d+ m$/.test(m.label)).sort((x, y) => y.items.length - x.items.length)[0];
  ['Altura CMJ', 'Altura SJ', 'Altura Abalakov', 'RSI Drop Jump', sp?.label, 'Sprint lanzado 10 m (velocidad)', TESTS?.['505']?.name, 'Salto horizontal', 'Course Navette (etapa)', '30-15 IFT (VIFT)', 'Prensión manual (media)', 'Altura del remate', 'Bosco potencia']
    .forEach(l => { const m = l && por(l); if (m && L.length < tope && !L.includes(m)) L.push(m); });
  ms.filter(m => !m.last && m.up != null && !L.includes(m)).forEach(m => { if (L.length < tope) L.push(m); });
  if (isFinite(v.pot)) L.splice(1, 0, { label: 'Potencia pico', pot: v.pot, unit: 'W/kg', dec: 1, up: true, items: [] });
  return L.slice(0, 6);
}
const pnBest = m => { const p = dailyBest(m), vs = p.map(x => x.v); if (!vs.length) return null; const b = m.up === false ? Math.min(...vs) : Math.max(...vs); return { v: b, day: p[vs.indexOf(b)].day, pts: p }; };
function pnPuesto(a, m) {   // puesto en el equipo con esa marca
  const C = crew(); if (!C.some(x => x.id === a.id) || C.length < 2) return null;
  const R = C.map(x => { const q = metrics(x.id).find(y => y.label === m.label); const b = q && pnBest(q); return b ? { id: x.id, v: b.v } : null; }).filter(Boolean);
  if (R.length < 2) return null; R.sort((p, q) => m.up === false ? p.v - q.v : q.v - p.v);
  return { i: R.findIndex(r => r.id === a.id) + 1, n: R.length };
}
const pnSpark = (pts, w = 120, h = 34) => {
  if (!pts || pts.length < 2) return ''; const vs = pts.slice(-16).map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), r = hi - lo || 1;
  const P = vs.map((v, i) => `${(i / (vs.length - 1) * w).toFixed(1)},${(h - 3 - (v - lo) / r * (h - 6)).toFixed(1)}`).join(' ');
  return `<svg class="pnSpk" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${P}" fill="none" stroke="url(#pnGl)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
};
const pnNum = (v, d, u = '') => `<b class="pnN" data-v="${v}" data-d="${d}">${fx(v, d)}</b>${u ? `<small>${esc(u)}</small>` : ''}`;
const pnFecha = d => new Date(d + (d.length === 10 ? 'T12:00' : '')).toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: 'numeric' });

function pnRadar(E) {
  if (E.length < 3) return `<p class="pnVac">${E.length ? 'Con 3 áreas medidas se dibuja su perfil.' : 'Todavía no hay marcas para dibujar su perfil.'}</p>${E.map(e => `<div class="pnEj"><span>${esc(e.n)}</span>${pnNum(e.s, 0)}</div>`).join('')}`;
  const C = 160, R = 112, n = E.length, pt = (i, s) => { const t = -Math.PI / 2 + i * 2 * Math.PI / n, r = R * s / 100; return [C + r * Math.cos(t), C + r * Math.sin(t)]; };
  const poly = f => E.map((e, i) => pt(i, f(e)).map(x => x.toFixed(1)).join(',')).join(' ');
  return `<svg class="pnRd" viewBox="-60 -8 440 336" role="img" aria-label="Perfil atlético">
    <defs><radialGradient id="pnRf" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3ef0ff" stop-opacity=".55"/><stop offset="1" stop-color="#a07bff" stop-opacity=".18"/></radialGradient></defs>
    ${[25, 50, 75, 100].map(s => `<polygon points="${poly(() => s)}" class="pnRg${s === 100 ? ' x' : ''}"/>`).join('')}
    ${E.map((e, i) => { const [x, y] = pt(i, 100); return `<line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="pnRg"/>`; }).join('')}
    <g class="pnRp"><polygon points="${poly(e => Math.max(4, e.s))}" fill="url(#pnRf)" stroke="#3ef0ff" stroke-width="2.5" stroke-linejoin="round" filter="url(#pnBl)"/>
    ${E.map((e, i) => { const [x, y] = pt(i, Math.max(4, e.s)); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#e9fdff" stroke="#3ef0ff" stroke-width="2"/>`; }).join('')}</g>
    ${E.map((e, i) => { const [x, y] = pt(i, 128), c = x - C, an = Math.abs(c) < 20 ? 'middle' : c > 0 ? 'start' : 'end';
      return `<text x="${x.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="${an}" class="pnRl">${esc(e.n)}</text><text x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}" text-anchor="${an}" class="pnRv">${e.s}</text>`; }).join('')}
  </svg>
  <div class="pnRdL">${E.map(e => `<span><i class="${e.base}"></i><em>${esc(e.n)}</em> <b>${fx(e.v, e.d)}</b> ${esc(e.u)}</span>`).join('')}</div>`;
}
function pnEvo(m) {
  const p = dailyBest(m).filter(x => Date.now() - Date.parse(x.day) < 400 * 864e5);
  if (p.length < 2) return '<p class="pnVac">Guarda esta marca en 2 días distintos para ver su evolución.</p>';
  const W = 600, H = 210, l = 8, r = 8, t = 26, b = 26, ts = p.map(x => Date.parse(x.day)), t0 = ts[0], t1 = ts.at(-1) === t0 ? t0 + 864e5 : ts.at(-1);
  const vs = p.map(x => x.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo || Math.abs(hi) * 0.1 || 1) * 0.18;
  const X = s => l + (s - t0) / (t1 - t0) * (W - l - r), Y = v => t + (1 - (v - (lo - pad)) / (hi - lo + 2 * pad)) * (H - t - b);
  const P = p.map((x, i) => [X(ts[i]), Y(x.v)]), d = P.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const bi = vs.indexOf(m.up === false ? lo : hi), [bx, by] = P[bi], f = v => fx(v, m.dec);
  return `<svg class="pnEv" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.label)}">
    <defs><linearGradient id="pnAr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ef0ff" stop-opacity=".38"/><stop offset="1" stop-color="#3ef0ff" stop-opacity="0"/></linearGradient></defs>
    ${[0.25, 0.5, 0.75].map(k => `<line x1="0" x2="${W}" y1="${(t + k * (H - t - b)).toFixed(1)}" y2="${(t + k * (H - t - b)).toFixed(1)}" class="pnGr"/>`).join('')}
    <path d="${d}L${P.at(-1)[0].toFixed(1)},${H - b}L${P[0][0].toFixed(1)},${H - b}Z" fill="url(#pnAr)" class="pnEa"/>
    <path d="${d}" fill="none" stroke="url(#pnGl)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#pnBl)" class="pnEl" pathLength="1"/>
    ${P.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" class="pnEd"/>`).join('')}
    <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="11" class="pnPul"/><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5.5" fill="#ffd166" stroke="#fff" stroke-width="2"/>
    <text x="${Math.min(W - 60, Math.max(60, bx)).toFixed(1)}" y="${Math.max(16, by - 16).toFixed(1)}" text-anchor="middle" class="pnEb">★ ${f(vs[bi])}</text>
    <text x="${l}" y="${H - 6}" class="pnEx">${pnFecha(p[0].day)}</text><text x="${W - r}" y="${H - 6}" text-anchor="end" class="pnEx">${pnFecha(p.at(-1).day)}</text>
  </svg>`;
}
function pnSalud(a) {   // solo fuera del modo presentación
  const rd = readiness(a.id), col = ['r', 'y', 'g', 'w'][rd.lv], td = Date.now();
  const W = Array.from({ length: 14 }, (_, k) => { const day = dayKey(td - (13 - k) * 864e5), w = db.wellness.filter(x => x.athlete === a.id && dayKey(x.date) === day).at(-1); return { day, s: w?.score }; });
  const wm = W.filter(x => x.s != null), d28 = dailyLoads(db.sessions.filter(x => x.athlete === a.id), 28).reverse(), mx = Math.max(...d28, 1), r = acwrAt(a.id, td);
  const ang = v => Math.PI * (1 - Math.max(0, Math.min(2, v)) / 2), arc = (v0, v1) => { const p = v => [100 + 78 * Math.cos(ang(v)), 96 - 78 * Math.sin(ang(v))];
    const [x0, y0] = p(v0), [x1, y1] = p(v1); return `M${x0.toFixed(1)},${y0.toFixed(1)}A78,78 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  const nd = isFinite(r) ? [100 + 66 * Math.cos(ang(r)), 96 - 66 * Math.sin(ang(r))] : null;
  const inj = db.injuries.filter(x => x.athlete === a.id && injActive(x)), en = db.tests.find(x => x.athlete === a.id && enfActiva(x));
  const from = td - 90 * 864e5, A = db.atts.filter(x => Date.parse(x.date) >= from && x.all?.includes(a.id)), att = A.length ? A.filter(x => x.ids.includes(a.id)).length / A.length * 100 : NaN;
  const ses = db.sessions.filter(x => x.athlete === a.id && td - Date.parse(x.date) < 28 * 864e5).length, hv = hrvStats(a.id);
  const lb = !pnMenor(a) && lastOf(db.bodies, b => b.athlete === a.id && b.kg), lf = !pnMenor(a) && lastOf(db.bodies, b => b.athlete === a.id && b.fat != null);
  return `<section class="pnCard pnRdy ${col}"><h3>Disponibilidad de hoy</h3>
      <div class="pnOrb"><i></i><b>${RD[rd.lv][1]}</b></div><p>${RD[rd.lv][2]}</p>
      <ul>${rd.why.slice(0, 4).map(([l, t]) => `<li class="${['r', 'y', 'g', 'w'][l]}">${esc(t)}</li>`).join('')}</ul></section>
    <section class="pnCard"><h3>Bienestar · 14 días</h3>
      <div class="pnWs">${W.map(x => `<i style="--s:${x.s == null ? 0 : (x.s - 5) / 20}" class="${x.s == null ? 'nd' : x.s <= 12 ? 'lo' : ''}" title="${x.day}: ${x.s ?? '—'}"></i>`).join('')}</div>
      <div class="pnRow"><span>Media</span><span class="pnBig">${wm.length ? pnNum(mean(wm.map(x => x.s)), 1, '/25') : '—'}</span></div></section>
    <section class="pnCard"><h3>Carga de entrenamiento</h3>
      <svg class="pnGa" viewBox="0 0 200 110" role="img" aria-label="Relación aguda:crónica">
        <path d="${arc(0, 0.8)}" class="z0"/><path d="${arc(0.8, 1.3)}" class="z1"/><path d="${arc(1.3, 1.5)}" class="z2"/><path d="${arc(1.5, 2)}" class="z3"/>
        ${nd ? `<line x1="100" y1="96" x2="${nd[0].toFixed(1)}" y2="${nd[1].toFixed(1)}" class="pnNd"/>` : ''}<circle cx="100" cy="96" r="6" fill="#e9fdff"/>
        <text x="100" y="78" text-anchor="middle" class="pnGv">${fx(r, 2)}</text></svg>
      <p class="pnCap">Relación aguda:crónica · zona habitual 0,8–1,3</p>
      <div class="pnBars">${d28.map((v, i) => `<i style="--h:${(v / mx * 100).toFixed(0)}%" class="${i >= 21 ? 'n' : ''}"></i>`).join('')}</div>
      <p class="pnCap">Últimos 28 días</p></section>
    <section class="pnCard"><h3>Estado</h3><div class="pnChips">
      ${inj.length ? inj.map(x => `<span class="bad">Lesión activa: ${esc(x.zone)}</span>`).join('') : '<span class="ok">Sin lesiones activas</span>'}
      ${en ? `<span class="${enfGrave(en) ? 'bad' : 'warn'}">Enfermo</span>` : ''}
      ${hv && isFinite(hv.bm) ? `<span class="${hv.low ? 'warn' : 'ok'}"><b>VFC</b> · <span>${esc(hv.txt)}</span></span>` : ''}</div>
      <div class="pnMini"><div><small>Asistencia · 90 días</small>${isFinite(att) ? pnNum(att, 0, '%') : '<b>—</b>'}</div><div><small>Sesiones · 28 días</small>${pnNum(ses, 0)}</div>
      ${lb ? `<div><small>Peso</small>${pnNum(lb.kg, 1, 'kg')}</div>` : ''}${lf ? `<div><small>% grasa</small>${pnNum(lf.fat, 1, '%')}</div>` : ''}</div></section>`;
}

function pnRender() {
  const d = $('#pnDlg'), a = db.athletes.find(x => x.id === PNA.id); if (!d || !a) return;
  PNA.raf.forEach(cancelAnimationFrame); PNA.raf = [];
  const C = crew().sort((x, y) => x.name.localeCompare(y.name)), i = C.findIndex(x => x.id === a.id), E = pnEjes(a), K = pnKpis(a);
  const idx = E.length >= 2 ? Math.round(mean(E.map(e => e.s)) * 0.99) : null, sp = sportOf(a), g = db.groups.find(x => x.id === a.grp);
  const evoMs = K.filter(m => m.items?.length && dailyBest(m).length >= 2); if (!evoMs.some(m => m.label === PNA.evo)) PNA.evo = evoMs[0]?.label ?? null;
  const evo = evoMs.find(m => m.label === PNA.evo);
  const recs = metrics(a.id).filter(m => !m.last && m.up != null && !m.est).map(m => ({ m, b: pnBest(m) })).filter(x => x.b).sort((p, q) => p.b.day < q.b.day ? 1 : -1).slice(0, 8);
  const nuevo = day => Date.now() - Date.parse(day + 'T12:00') < 30 * 864e5;
  const kpi = m => {
    if (m.pot) return `<article class="pnK"><h4>${esc(m.label)}</h4><div class="pnKv">${pnNum(m.pot, 1, m.unit)}</div><p class="pnKs">Estimada con su mejor CMJ</p></article>`;
    const b = pnBest(m), tr = trend(m), pu = pnPuesto(a, m), good = tr != null && tr !== 0 && (m.up ? tr > 0 : tr < 0);
    return `<article class="pnK${nuevo(b.day) ? ' nv' : ''}"><h4>${esc(m.label)}</h4><div class="pnKv">${pnNum(b.v, m.dec, m.unit)}</div>
      <p class="pnKs">${tr != null && tr !== 0 ? `<i class="${good ? 'up' : 'dn'}">${tr > 0 ? '▲' : '▼'} ${fx(Math.abs(tr), m.dec)}</i> <span>en 4 semanas</span>` : `<span>${pnFecha(b.day)}</span>`}${pu ? ` · <span>Puesto</span> <b>${pu.i}</b>/${pu.n}` : ''}</p>
      ${pnSpark(b.pts)}</article>`; };
  const nEq = E.filter(e => e.base === 'eq').map(e => e.n), nRef = E.filter(e => e.base === 'ref').map(e => e.n);
  d.innerHTML = `<div class="pnBg" aria-hidden="true"><i></i></div>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="pnGl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a07bff"/><stop offset=".5" stop-color="#3ef0ff"/><stop offset="1" stop-color="#73e2a7"/></linearGradient>
    <filter id="pnBl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>
  <header class="pnTop">
    <button class="pnI" data-pn="cerrar" aria-label="Cerrar"><svg class="ic" aria-hidden="true"><use href="#i-no"/></svg></button>
    <span class="pnBrand"><b translate="no">ÍMPETU</b> <span>Panel del atleta</span></span>
    <button class="pnT${PNA.pres ? ' on' : ''}" data-pn="pres" aria-pressed="${PNA.pres}"><svg class="ic" aria-hidden="true"><use href="#i-${PNA.pres ? 'ojo' : 'corazon'}"/></svg><span>${PNA.pres ? 'Modo presentación' : 'Con salud y carga'}</span></button>
    <button class="pnI" data-pn="full" aria-label="Pantalla completa"><svg class="ic" aria-hidden="true"><use href="#i-expandir"/></svg></button>
    <button class="pnI" data-pn="compartir" aria-label="Compartir como imagen"><svg class="ic" aria-hidden="true"><use href="#i-subir"/></svg></button>
  </header>
  <main class="pnMain">
    <section class="pnHero">
      <div class="pnAv"><span class="pnRing" aria-hidden="true"></span><span class="pnPic">${avHtml(a.foto, a.name)}</span></div>
      <div class="pnId"><p class="pnTag">${g ? `<span translate="no">${esc(grpNom(g))}</span>` : '<span>Atleta</span>'}</p>
        <h2 translate="no">${esc(a.name)}</h2>
        <p class="pnMeta">${sp ? `<span>${esc(SPORTS[sp].n)}</span>` : ''}${a.pos ? `<span translate="no">${esc(a.pos)}</span>` : ''}${a.age ? `<span>${a.age} años</span>` : ''}</p></div>
      <div class="pnIdx" title="Media de sus áreas, de 0 a 99">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="pnIr0"/><circle cx="60" cy="60" r="50" class="pnIr" pathLength="100" style="--p:${idx ?? 0}"/></svg>
        <div><b class="pnN" data-v="${idx ?? ''}" data-d="0">${idx ?? '—'}</b><small>Índice Ímpetu</small></div></div>
    </section>
    ${K.length ? `<section class="pnKs6">${K.map(kpi).join('')}</section>` : '<p class="pnVac pnSolo">Todavía no hay marcas para este atleta. Mide un salto, un sprint o una prueba y aquí aparecen sus estadísticas.</p>'}
    <div class="pnGrid">
      <section class="pnCard pnRad"><h3>Perfil atlético</h3>${pnRadar(E)}</section>
      <section class="pnCard pnEvoC"><h3>Evolución</h3>
        ${evoMs.length > 1 ? `<div class="pnSeg" role="tablist">${evoMs.map(m => `<button role="tab" data-pnevo="${esc(m.label)}" aria-selected="${m === evo}">${esc(m.label)}</button>`).join('')}</div>` : evo ? `<p class="pnCap">${esc(evo.label)}</p>` : ''}
        ${evo ? pnEvo(evo) : '<p class="pnVac">Guarda una marca en 2 días distintos para ver su evolución.</p>'}</section>
      <section class="pnCard pnRecs"><h3>Récords personales</h3>${recs.length ? `<ol>${recs.map(({ m, b }) => `<li${nuevo(b.day) ? ' class="nv"' : ''}><span><em>${esc(m.label)}</em><small>${pnFecha(b.day)}</small></span><b>${fx(b.v, m.dec)}</b><small>${esc(m.unit)}</small>${nuevo(b.day) ? '<i>Nuevo</i>' : ''}</li>`).join('')}</ol>` : '<p class="pnVac">Sin récords todavía.</p>'}</section>
      ${PNA.pres ? '' : pnSalud(a)}
    </div>
    <p class="pnNota">${E.length ? `<span>El índice y el perfil son orientativos.</span> ${nEq.length ? `<span>Frente a su equipo:</span> ${nEq.map(n => `<span>${esc(n)}</span>`).join(', ')}. ` : ''}${nRef.length ? `<span>Frente a valores de referencia de adultos:</span> ${nRef.map(n => `<span>${esc(n)}</span>`).join(', ')}. ` : ''}${pnMenor(a) && nRef.length ? '<span>En menores de 18 años esas referencias dan cifras más bajas: lo importante es su progreso.</span>' : ''}` : ''}</p>
    <p class="pnTodoP"><button class="pnTodo" data-exp="${esc(a.id)}"><svg class="ic" aria-hidden="true"><use href="#i-nota"/></svg><span>Ver todo lo registrado</span></button></p>
  </main>
  ${C.length > 1 && i >= 0 ? `<nav class="pnNav"><button class="pnI" data-pn="ant" aria-label="Atleta anterior"><svg class="ic" style="rotate:90deg" aria-hidden="true"><use href="#i-chev"/></svg></button><span><b>${i + 1}</b>/${C.length}</span><button class="pnI" data-pn="sig" aria-label="Atleta siguiente"><svg class="ic" style="rotate:-90deg" aria-hidden="true"><use href="#i-chev"/></svg></button></nav>` : ''}`;
  d.scrollTop = 0; pnAnima(d);
}
function pnAnima(d) {   // cifras que suben y barras que se llenan; sin animación si el teléfono la pide quieta
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.classList.remove('pnGo'); void d.offsetWidth; d.classList.add('pnGo');
  if (quieto) return;
  d.querySelectorAll('.pnN').forEach(el => {
    const v = parseFloat(el.dataset.v), dd = +el.dataset.d; if (!isFinite(v)) return; const t0 = performance.now(), D = 900 + Math.random() * 400;
    const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / D)), e = 1 - (1 - k) ** 3; el.textContent = fx(v * e, dd); if (k < 1) PNA.raf.push(requestAnimationFrame(step)); };
    el.textContent = fx(0, dd); PNA.raf.push(requestAnimationFrame(step));
  });
}
function pnMover(k) {
  const C = crew().sort((x, y) => x.name.localeCompare(y.name)), i = C.findIndex(x => x.id === PNA.id); if (C.length < 2 || i < 0) return;
  PNA.id = C[(i + k + C.length) % C.length].id; PNA.evo = null; pnRender();
}
function pnDlg() {
  let d = $('#pnDlg'); if (d) return d;
  d = Object.assign(document.createElement('dialog'), { id: 'pnDlg' }); d.setAttribute('aria-label', 'Panel del atleta'); document.body.append(d);
  const st = document.createElement('style'); st.textContent = PN_CSS; document.head.append(st);
  d.addEventListener('click', e => {
    const ev = e.target.closest('[data-pnevo]'); if (ev) { PNA.evo = ev.dataset.pnevo; pnRender(); return; }
    const b = e.target.closest('[data-pn]'); if (!b) return; const k = b.dataset.pn;
    if (k === 'cerrar') d.close();
    else if (k === 'pres') { PNA.pres = !PNA.pres; localStorage.setItem('saltolab_pnpres', PNA.pres ? '1' : '0'); pnRender(); }
    else if (k === 'ant') pnMover(-1); else if (k === 'sig') pnMover(1);
    else if (k === 'full') { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
    else if (k === 'compartir') pnCompartir();
  });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pnMover(-1); else if (e.key === 'ArrowRight') pnMover(1); });
  let x0 = null, y0 = 0;   // deslizar a los lados: otro atleta
  d.addEventListener('pointerdown', e => { if (e.target.closest('.pnSeg, button')) return; x0 = e.clientX; y0 = e.clientY; });
  d.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 80 && Math.abs(dy) < 50) pnMover(dx < 0 ? 1 : -1); });
  d.addEventListener('close', () => { PNA.raf.forEach(cancelAnimationFrame); if (document.fullscreenElement) document.exitFullscreen?.(); });
  return d;
}
function pnAbrir(id) {
  if (!db.athletes.some(x => x.id === id)) return;
  PNA.id = id; PNA.evo = null; const d = pnDlg(); pnRender(); if (!d.open) d.showModal();
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-panel]'); if (!b || b.closest('#pnDlg')) return; e.preventDefault(); e.stopPropagation(); pnAbrir(b.dataset.panel); });

// ---------- compartir: una imagen vertical (1080 × 1350) con su perfil ----------
async function pnCompartir() {
  const a = db.athletes.find(x => x.id === PNA.id); if (!a) return;
  const E = pnEjes(a), K = pnKpis(a).slice(0, 4), idx = E.length >= 2 ? Math.round(mean(E.map(e => e.s)) * 0.99) : null;
  const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 }), x = c.getContext('2d'), F = 'Space Grotesk, Inter, system-ui, sans-serif';
  try { await document.fonts?.load(`700 40px "Space Grotesk"`); } catch {}
  let g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#071420'); g.addColorStop(1, '#03060a'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = 'rgba(62,240,255,.07)'; x.lineWidth = 1; for (let i = 0; i <= 1080; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1350); x.stroke(); } for (let j = 0; j <= 1350; j += 54) { x.beginPath(); x.moveTo(0, j); x.lineTo(1080, j); x.stroke(); }
  const glow = (cx, cy, r, col) => { const q = x.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
  glow(180, 140, 420, 'rgba(62,240,255,.22)'); glow(940, 1180, 460, 'rgba(160,123,255,.22)');
  x.fillStyle = '#73e2a7'; x.font = `700 34px ${F}`; x.fillText('ÍMPETU', 72, 96); x.fillStyle = '#7fa3b0'; x.font = `500 28px ${F}`; x.fillText('Panel del atleta', 230, 96);
  // foto
  const av = 92, ax = 72 + av, ay = 250; x.save(); x.beginPath(); x.arc(ax, ay, av, 0, 7); x.closePath(); x.clip();
  if (a.foto) { try { const im = new Image(); im.src = a.foto; await im.decode(); x.drawImage(im, ax - av, ay - av, 2 * av, 2 * av); } catch {} }
  else { x.fillStyle = '#10303a'; x.fillRect(ax - av, ay - av, 2 * av, 2 * av); x.fillStyle = '#e9fdff'; x.font = `700 72px ${F}`; x.textAlign = 'center'; x.fillText(initials(a.name), ax, ay + 26); x.textAlign = 'left'; }
  x.restore(); g = x.createLinearGradient(ax - av, 0, ax + av, 0); g.addColorStop(0, '#a07bff'); g.addColorStop(.5, '#3ef0ff'); g.addColorStop(1, '#73e2a7');
  x.strokeStyle = g; x.lineWidth = 8; x.beginPath(); x.arc(ax, ay, av + 10, 0, 7); x.stroke();
  x.fillStyle = '#e9fdff'; x.font = `700 64px ${F}`; let nm = a.name; while (x.measureText(nm).width > 520 && nm.length > 3) nm = nm.slice(0, -2) + '…';
  x.fillText(nm, 300, 240);
  const sp = sportOf(a); x.fillStyle = '#7fa3b0'; x.font = `500 30px ${F}`; x.fillText([sp ? SPORTS[sp].n : '', a.pos ?? ''].filter(Boolean).join(' · ') || ' ', 300, 292);
  // índice
  if (idx != null) { const cx = 930, cy = 246; x.strokeStyle = 'rgba(62,240,255,.15)'; x.lineWidth = 14; x.beginPath(); x.arc(cx, cy, 82, 0, 7); x.stroke();
    x.strokeStyle = g; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, 82, -Math.PI / 2, -Math.PI / 2 + idx / 100 * 2 * Math.PI); x.stroke(); x.lineCap = 'butt';
    x.fillStyle = '#e9fdff'; x.textAlign = 'center'; x.font = `700 70px ${F}`; x.fillText(String(idx), cx, cy + 24); x.fillStyle = '#7fa3b0'; x.font = `500 22px ${F}`; x.fillText('Índice Ímpetu', cx, cy + 128); x.textAlign = 'left'; }
  // radar
  if (E.length >= 3) { const cx = 540, cy = 640, R = 210, n = E.length, P = (i, s) => { const t = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + R * s / 100 * Math.cos(t), cy + R * s / 100 * Math.sin(t)]; };
    x.strokeStyle = 'rgba(62,240,255,.2)'; x.lineWidth = 2; [25, 50, 75, 100].forEach(s => { x.beginPath(); E.forEach((e, i) => { const [px, py] = P(i, s); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.stroke(); });
    x.beginPath(); E.forEach((e, i) => { const [px, py] = P(i, Math.max(4, e.s)); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath();
    const rf = x.createRadialGradient(cx, cy, 0, cx, cy, R); rf.addColorStop(0, 'rgba(62,240,255,.55)'); rf.addColorStop(1, 'rgba(160,123,255,.25)'); x.fillStyle = rf; x.fill();
    x.shadowColor = '#3ef0ff'; x.shadowBlur = 24; x.strokeStyle = '#3ef0ff'; x.lineWidth = 5; x.stroke(); x.shadowBlur = 0;
    x.textAlign = 'center'; E.forEach((e, i) => { const [px, py] = P(i, 130); x.fillStyle = '#9fc3cf'; x.font = `500 28px ${F}`; x.fillText(e.n, px, py - 4); x.fillStyle = '#e9fdff'; x.font = `700 34px ${F}`; x.fillText(String(e.s), px, py + 34); }); x.textAlign = 'left'; }
  // marcas
  K.forEach((m, i) => { const bx = 72 + (i % 2) * 480, by = 960 + Math.floor(i / 2) * 170, b = m.pot ? { v: m.pot } : pnBest(m);
    x.fillStyle = 'rgba(16,40,52,.6)'; x.strokeStyle = 'rgba(62,240,255,.25)'; x.lineWidth = 2; x.beginPath(); if (x.roundRect) x.roundRect(bx, by, 456, 146, 22); else x.rect(bx, by, 456, 146); x.fill(); x.stroke();
    x.fillStyle = '#7fa3b0'; x.font = `500 26px ${F}`; x.fillText(m.label, bx + 28, by + 46);
    x.fillStyle = '#e9fdff'; x.font = `700 62px ${F}`; const tv = fx(b.v, m.dec); x.fillText(tv, bx + 28, by + 116); const w = x.measureText(tv).width;
    x.fillStyle = '#3ef0ff'; x.font = `500 28px ${F}`; x.fillText(m.unit || '', bx + 40 + w, by + 116); });
  x.fillStyle = '#56737e'; x.font = `500 22px ${F}`; x.fillText(new Date().toLocaleDateString(LOC), 72, 1310);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png')), nombre = `impetu-${a.name.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.png`, f = new File([blob], nombre, { type: 'image/png' });
  try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f], title: a.name }); } catch (e) { if (e?.name === 'AbortError') return; }
  const u = URL.createObjectURL(blob), l = Object.assign(document.createElement('a'), { href: u, download: nombre }); document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}

const PN_CSS = `
#pnDlg { position:fixed; inset:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:0 !important; border:0; border-radius:0 !important;
  background:#03070b; color:#e9fdff; overflow:auto; overscroll-behavior:contain; box-shadow:none; font-family:Inter, system-ui, sans-serif;
  --c:#3ef0ff; --m:#73e2a7; --v:#a07bff; --g:#ffd166; --t:#e9fdff; --mu:#7fa3b0; --ln:rgba(62,240,255,.18); }
#pnDlg::backdrop { background:#000; }
#pnDlg .pnBg { position:fixed; inset:0; pointer-events:none; overflow:hidden;
  background:radial-gradient(60% 40% at 12% 0%, rgba(62,240,255,.16), transparent 70%), radial-gradient(55% 45% at 100% 100%, rgba(160,123,255,.18), transparent 70%), radial-gradient(40% 30% at 85% 10%, rgba(115,226,167,.10), transparent 70%); }
#pnDlg .pnBg i { position:absolute; inset:-60px; background-image:linear-gradient(rgba(62,240,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(62,240,255,.06) 1px, transparent 1px); background-size:44px 44px;
  mask-image:radial-gradient(80% 70% at 50% 30%, #000 30%, transparent 85%); -webkit-mask-image:radial-gradient(80% 70% at 50% 30%, #000 30%, transparent 85%); }
#pnDlg .pnTop { position:sticky; top:0; z-index:3; display:flex; align-items:center; gap:8px; padding:calc(10px + env(safe-area-inset-top)) 14px 10px;
  background:linear-gradient(#03070bf0, #03070bb0); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); border-bottom:1px solid var(--ln); }
#pnDlg .pnBrand { flex:1; min-width:0; font:600 12px/1.1 var(--num); letter-spacing:.18em; text-transform:uppercase; color:var(--mu); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#pnDlg .pnBrand b { color:var(--m); }
#pnDlg button { font:inherit; color:var(--t); cursor:pointer; }
#pnDlg .pnI { display:grid; place-items:center; width:40px; height:40px; padding:0; border-radius:12px; border:1px solid var(--ln); background:rgba(62,240,255,.06); flex:none; }
#pnDlg .pnI .ic { width:18px; height:18px; }
#pnDlg .pnT { display:flex; align-items:center; gap:6px; height:40px; padding:0 12px; border-radius:12px; border:1px solid var(--ln); background:rgba(62,240,255,.06); font-size:13px; white-space:nowrap; }
#pnDlg .pnT.on { border-color:rgba(115,226,167,.5); background:rgba(115,226,167,.12); color:var(--m); } #pnDlg .pnT .ic { width:16px; height:16px; }
@media (max-width:520px) { #pnDlg .pnT span { display:none; } #pnDlg .pnT { width:40px; padding:0; justify-content:center; } }
#pnDlg .pnMain { position:relative; z-index:1; max-width:1180px; margin:0 auto; padding:18px 16px calc(96px + env(safe-area-inset-bottom)); }
#pnDlg .pnHero { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:18px; padding:18px; border-radius:22px; border:1px solid var(--ln);
  background:linear-gradient(135deg, rgba(62,240,255,.10), rgba(160,123,255,.08) 60%, rgba(3,7,11,.4)); position:relative; overflow:hidden; }
#pnDlg .pnHero::after { content:''; position:absolute; inset:0; background:linear-gradient(100deg, transparent 40%, rgba(62,240,255,.14) 50%, transparent 60%); translate:-100% 0; pointer-events:none; }
#pnDlg .pnAv { position:relative; width:96px; height:96px; flex:none; }
#pnDlg .pnRing { position:absolute; inset:-6px; border-radius:50%; background:conic-gradient(from 0deg, var(--v), var(--c), var(--m), transparent 70%, var(--v));
  mask:radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px)); -webkit-mask:radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px)); filter:drop-shadow(0 0 8px rgba(62,240,255,.7)); }
#pnDlg .pnPic { position:absolute; inset:2px; border-radius:50%; overflow:hidden; display:grid; place-items:center; background:#0d2a33; font:700 32px var(--num); }
#pnDlg .pnPic img { width:100%; height:100%; object-fit:cover; }
#pnDlg .pnId { min-width:0; } #pnDlg .pnTag { margin:0; font:600 11px var(--num); letter-spacing:.2em; text-transform:uppercase; color:var(--c); }
#pnDlg .pnId h2 { margin:4px 0 6px; font:700 clamp(26px, 6vw, 44px)/1.02 var(--num); letter-spacing:-.01em; background:linear-gradient(90deg, #fff, #bff8ff); -webkit-background-clip:text; background-clip:text; color:transparent; overflow-wrap:anywhere; }
#pnDlg .pnMeta { margin:0; display:flex; flex-wrap:wrap; gap:6px; } #pnDlg .pnMeta span { font-size:12px; padding:3px 9px; border-radius:20px; border:1px solid var(--ln); color:#bfe6ee; background:rgba(3,7,11,.4); }
#pnDlg .pnIdx { position:relative; width:118px; height:118px; flex:none; } #pnDlg .pnIdx svg { width:100%; height:100%; rotate:-90deg; }
#pnDlg .pnIr0 { fill:none; stroke:rgba(62,240,255,.12); stroke-width:9; } #pnDlg .pnIr { fill:none; stroke:url(#pnGl); stroke-width:9; stroke-linecap:round; stroke-dasharray:var(--p) 100; filter:drop-shadow(0 0 6px rgba(62,240,255,.8)); }
#pnDlg .pnIdx > div { position:absolute; inset:0; display:grid; place-content:center; text-align:center; }
#pnDlg .pnIdx b { font:700 40px/1 var(--num); } #pnDlg .pnIdx small { font:600 9px var(--num); letter-spacing:.12em; text-transform:uppercase; color:var(--mu); margin-top:3px; max-width:80px; }
@media (max-width:620px) { #pnDlg .pnHero { grid-template-columns:auto 1fr; } #pnDlg .pnIdx { grid-column:1/-1; justify-self:center; width:132px; height:132px; } #pnDlg .pnAv { width:76px; height:76px; } }
#pnDlg .pnKs6 { display:grid; grid-template-columns:repeat(auto-fill, minmax(165px, 1fr)); gap:10px; margin-top:14px; }
#pnDlg .pnK { position:relative; padding:14px 14px 10px; border-radius:18px; border:1px solid var(--ln); background:linear-gradient(160deg, rgba(20,44,58,.6), rgba(6,12,18,.75)); overflow:hidden; min-height:128px; }
#pnDlg .pnK::before, #pnDlg .pnCard::before { content:''; position:absolute; top:7px; left:7px; width:12px; height:12px; border-top:2px solid var(--c); border-left:2px solid var(--c); border-top-left-radius:4px; opacity:.8; }
#pnDlg .pnK::after, #pnDlg .pnCard::after { content:''; position:absolute; bottom:7px; right:7px; width:12px; height:12px; border-bottom:2px solid var(--v); border-right:2px solid var(--v); border-bottom-right-radius:4px; opacity:.8; }
#pnDlg .pnK.nv { border-color:rgba(255,209,102,.45); box-shadow:0 0 22px rgba(255,209,102,.12); }
#pnDlg .pnK h4 { margin:0 0 6px 10px; font:600 11px/1.25 var(--num); letter-spacing:.08em; text-transform:uppercase; color:var(--mu); }
#pnDlg .pnKv { display:flex; align-items:baseline; gap:5px; }
#pnDlg .pnKv b { font:700 38px/1 var(--num); font-variant-numeric:tabular-nums; background:linear-gradient(90deg, #fff, var(--c)); -webkit-background-clip:text; background-clip:text; color:transparent; filter:drop-shadow(0 0 10px rgba(62,240,255,.35)); }
#pnDlg .pnKv small { color:var(--c); font-size:13px; }
#pnDlg .pnKs { margin:6px 0 0; font-size:12px; color:var(--mu); } #pnDlg .pnKs b { color:var(--t); }
#pnDlg .pnKs i { font-style:normal; font-weight:600; } #pnDlg .up { color:var(--m); } #pnDlg .dn { color:#ff8a8a; }
#pnDlg .pnSpk { display:block; width:100%; height:30px; margin-top:6px; opacity:.9; }
#pnDlg .pnGrid { display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:12px; margin-top:12px; }
#pnDlg .pnCard { position:relative; padding:16px; border-radius:20px; border:1px solid var(--ln); background:linear-gradient(160deg, rgba(16,36,48,.55), rgba(5,10,15,.8)); min-width:0; }
#pnDlg .pnCard h3 { margin:0 0 10px 12px; font:600 12px var(--num); letter-spacing:.16em; text-transform:uppercase; color:var(--c); }
#pnDlg .pnEvoC { grid-column:span 2; } @media (max-width:700px) { #pnDlg .pnEvoC { grid-column:auto; } }
#pnDlg .pnRd { display:block; width:100%; max-width:440px; margin:0 auto; }
#pnDlg .pnRg { fill:none; stroke:rgba(62,240,255,.16); stroke-width:1; } #pnDlg .pnRg.x { stroke:rgba(62,240,255,.32); }
#pnDlg .pnRl { fill:#9fc3cf; font:500 13px Inter, system-ui, sans-serif; } #pnDlg .pnRv { fill:#fff; font:700 15px var(--num); }
#pnDlg .pnRp { transform-origin:160px 160px; }
#pnDlg .pnRdL { display:flex; flex-wrap:wrap; gap:6px 14px; justify-content:center; font-size:12px; color:var(--mu); margin-top:4px; }
#pnDlg .pnRdL i { display:inline-block; width:8px; height:8px; border-radius:50%; margin-right:4px; background:var(--c); vertical-align:1px; } #pnDlg .pnRdL i.ref { background:var(--v); }
#pnDlg .pnRdL em { font-style:normal; } #pnDlg .pnRdL b { color:var(--t); font-family:var(--num); }
#pnDlg .pnSeg { display:flex; gap:6px; overflow-x:auto; padding-bottom:6px; margin-bottom:4px; scrollbar-width:none; }
#pnDlg .pnSeg button { flex:none; padding:6px 11px; border-radius:20px; border:1px solid var(--ln); background:transparent; font-size:12px; color:var(--mu); }
#pnDlg .pnSeg button[aria-selected="true"] { color:#03070b; background:linear-gradient(90deg, var(--c), var(--m)); border-color:transparent; font-weight:600; }
#pnDlg .pnEv { display:block; width:100%; height:auto; overflow:visible; }
#pnDlg .pnGr { stroke:rgba(62,240,255,.08); } #pnDlg .pnEd { fill:#03070b; stroke:#3ef0ff; stroke-width:1.5; }
#pnDlg .pnEb { fill:var(--g); font:700 14px var(--num); } #pnDlg .pnEx { fill:var(--mu); font:500 11px Inter, system-ui, sans-serif; }
#pnDlg .pnPul { fill:rgba(255,209,102,.25); transform-box:fill-box; transform-origin:center; }
#pnDlg .pnRecs ol { list-style:none; margin:0; padding:0; counter-reset:r; }
#pnDlg .pnRecs li { display:flex; align-items:center; gap:8px; padding:9px 2px; border-top:1px solid rgba(62,240,255,.09); counter-increment:r; }
#pnDlg .pnRecs li::before { content:counter(r, decimal-leading-zero); font:600 11px var(--num); color:var(--v); width:20px; }
#pnDlg .pnRecs li > span { flex:1; min-width:0; } #pnDlg .pnRecs em { display:block; font-style:normal; font-size:13px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#pnDlg .pnRecs small { color:var(--mu); font-size:11px; } #pnDlg .pnRecs li > b { font:700 18px var(--num); }
#pnDlg .pnRecs li i { font-style:normal; font:600 10px var(--num); letter-spacing:.08em; text-transform:uppercase; color:#03070b; background:var(--g); padding:2px 6px; border-radius:6px; }
#pnDlg .pnVac { color:var(--mu); font-size:13px; margin:6px 12px; } #pnDlg .pnSolo { margin:16px 4px; padding:16px; border:1px dashed var(--ln); border-radius:16px; }
#pnDlg .pnEj { display:flex; justify-content:space-between; padding:6px 12px; } #pnDlg .pnEj b { font-family:var(--num); }
#pnDlg .pnCap { margin:4px 12px; font-size:12px; color:var(--mu); text-align:center; }
#pnDlg .pnRdy .pnOrb { display:flex; align-items:center; gap:12px; margin:4px 12px; } #pnDlg .pnRdy .pnOrb b { font:700 26px var(--num); }
#pnDlg .pnRdy .pnOrb i { width:26px; height:26px; border-radius:50%; background:var(--o); box-shadow:0 0 18px var(--o), 0 0 40px var(--o); }
#pnDlg .pnRdy.g { --o:#73e2a7; } #pnDlg .pnRdy.y { --o:#ffd166; } #pnDlg .pnRdy.r { --o:#ff6b6b; } #pnDlg .pnRdy.w { --o:#7fa3b0; }
#pnDlg .pnRdy p { margin:8px 12px; font-size:13px; color:#bfe6ee; } #pnDlg .pnRdy ul { margin:6px 12px 0; padding-left:16px; font-size:12px; color:var(--mu); }
#pnDlg .pnRdy li.r::marker { color:#ff6b6b; } #pnDlg .pnRdy li.y::marker { color:#ffd166; } #pnDlg .pnRdy li.g::marker { color:#73e2a7; }
#pnDlg .pnWs { display:grid; grid-template-columns:repeat(14, 1fr); gap:4px; margin:4px 8px 10px; }
#pnDlg .pnWs i { aspect-ratio:1/2.2; border-radius:5px; background:linear-gradient(to top, var(--m) calc(var(--s) * 100%), rgba(62,240,255,.08) 0); }
#pnDlg .pnWs i.lo { background:linear-gradient(to top, #ff6b6b calc(var(--s) * 100%), rgba(62,240,255,.08) 0); } #pnDlg .pnWs i.nd { background:rgba(62,240,255,.05); outline:1px dashed rgba(62,240,255,.12); }
#pnDlg .pnRow { display:flex; justify-content:space-between; align-items:baseline; margin:0 12px; color:var(--mu); font-size:13px; }
#pnDlg .pnBig b, #pnDlg .pnMini b { font:700 24px var(--num); color:var(--t); } #pnDlg .pnBig small, #pnDlg .pnMini small { color:var(--mu); font-size:12px; }
#pnDlg .pnGa { display:block; width:100%; max-width:260px; margin:0 auto; } #pnDlg .pnGa path { fill:none; stroke-width:12; stroke-linecap:butt; }
#pnDlg .pnGa .z0 { stroke:#4b6fff; } #pnDlg .pnGa .z1 { stroke:#73e2a7; } #pnDlg .pnGa .z2 { stroke:#ffd166; } #pnDlg .pnGa .z3 { stroke:#ff6b6b; }
#pnDlg .pnNd { stroke:#e9fdff; stroke-width:3; stroke-linecap:round; filter:drop-shadow(0 0 4px #3ef0ff); transform-origin:100px 96px; }
#pnDlg .pnGv { fill:#fff; font:700 22px var(--num); }
#pnDlg .pnBars { display:flex; align-items:flex-end; gap:2px; height:64px; margin:10px 8px 0; }
#pnDlg .pnBars i { flex:1; height:max(2px, var(--h)); border-radius:3px 3px 0 0; background:linear-gradient(to top, rgba(160,123,255,.5), rgba(62,240,255,.7)); transform-origin:bottom; }
#pnDlg .pnBars i.n { background:linear-gradient(to top, var(--v), var(--c)); box-shadow:0 0 8px rgba(62,240,255,.4); }
#pnDlg .pnChips { display:flex; flex-wrap:wrap; gap:6px; margin:0 8px 12px; } #pnDlg .pnChips span { font-size:12px; padding:4px 10px; border-radius:20px; border:1px solid var(--ln); }
#pnDlg .pnChips .ok { color:var(--m); border-color:rgba(115,226,167,.4); } #pnDlg .pnChips .warn { color:var(--g); border-color:rgba(255,209,102,.4); } #pnDlg .pnChips .bad { color:#ff8a8a; border-color:rgba(255,107,107,.45); }
#pnDlg .pnMini { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin:0 8px; } #pnDlg .pnMini > div { padding:10px; border-radius:12px; background:rgba(62,240,255,.05); }
#pnDlg .pnMini > div small:first-child { display:block; font-size:11px; letter-spacing:.04em; margin-bottom:2px; }
#pnDlg .pnTodoP { margin:16px 0 0; text-align:center; } #pnDlg .pnTodo { display:inline-flex; align-items:center; gap:8px; padding:10px 16px; border-radius:12px; font-size:13px; font-weight:600; color:#3ef0ff; background:rgba(62,240,255,.08); border:1px solid rgba(62,240,255,.35); } #pnDlg .pnTodo .ic { width:16px; height:16px; }
#pnDlg .pnNota { margin:14px 4px 0; font-size:11px; line-height:1.45; color:#56737e; }
#pnDlg .pnNav { position:fixed; z-index:3; left:50%; bottom:calc(14px + env(safe-area-inset-bottom)); translate:-50% 0; display:flex; align-items:center; gap:12px; padding:6px;
  border-radius:16px; border:1px solid var(--ln); background:#03070bd8; -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); font:600 13px var(--num); color:var(--mu); }
#pnDlg .pnNav b { color:var(--t); }
@media (prefers-reduced-motion:no-preference) {
  #pnDlg .pnBg i { animation:pnGrid 18s linear infinite; }
  #pnDlg .pnRing { animation:pnGira 6s linear infinite; }
  #pnDlg.pnGo .pnHero::after { animation:pnBarre 1.6s .2s var(--ease) both; }
  #pnDlg.pnGo .pnHero, #pnDlg.pnGo .pnK, #pnDlg.pnGo .pnCard { animation:pnSube .55s var(--ease) both; }
  #pnDlg.pnGo .pnK:nth-child(2) { animation-delay:.05s; } #pnDlg.pnGo .pnK:nth-child(3) { animation-delay:.1s; } #pnDlg.pnGo .pnK:nth-child(4) { animation-delay:.15s; } #pnDlg.pnGo .pnK:nth-child(5) { animation-delay:.2s; } #pnDlg.pnGo .pnK:nth-child(6) { animation-delay:.25s; }
  #pnDlg.pnGo .pnCard:nth-child(2) { animation-delay:.1s; } #pnDlg.pnGo .pnCard:nth-child(3) { animation-delay:.18s; } #pnDlg.pnGo .pnCard:nth-child(n+4) { animation-delay:.26s; }
  #pnDlg.pnGo .pnIr { animation:pnArco 1.3s .2s var(--ease) both; }
  #pnDlg.pnGo .pnRp { animation:pnCrece 1s .25s var(--ease) both; }
  #pnDlg.pnGo .pnEl { stroke-dasharray:1; animation:pnTraza 1.4s .2s var(--ease) both; } #pnDlg.pnGo .pnEa { animation:pnAparece 1s .8s both; }
  #pnDlg .pnPul { animation:pnLatido 1.8s ease-out infinite; }
  #pnDlg.pnGo .pnBars i { animation:pnBarra .7s var(--ease) both; } #pnDlg.pnGo .pnNd { animation:pnAguja 1.1s .2s var(--ease) both; }
  #pnDlg .pnRdy .pnOrb i { animation:pnBrillo 2.4s ease-in-out infinite; }
}
@keyframes pnGrid { to { translate:44px 44px; } } @keyframes pnGira { to { rotate:360deg; } }
@keyframes pnBarre { from { translate:-100% 0; } to { translate:100% 0; } }
@keyframes pnSube { from { opacity:0; translate:0 14px; } }
@keyframes pnArco { from { stroke-dasharray:0 100; } }
@keyframes pnCrece { from { opacity:0; scale:.2; } }
@keyframes pnTraza { from { stroke-dashoffset:1; } to { stroke-dashoffset:0; } } @keyframes pnAparece { from { opacity:0; } }
@keyframes pnLatido { from { scale:.6; opacity:1; } to { scale:2.2; opacity:0; } }
@keyframes pnBarra { from { scale:1 0; } } @keyframes pnAguja { from { rotate:-90deg; } }
@keyframes pnBrillo { 50% { opacity:.6; } }
@media print { #pnDlg { display:none; } }
`;
