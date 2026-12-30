// gpsx.js — la actividad con GPS, mejor: detalle nuevo (mapa con la ruta pintada por ritmo, gráficos que se recorren con el dedo,
// repetición del recorrido), lista con tarjetas, e imagen y video para compartir.
// Todo se hace en este teléfono: la imagen y el video no se suben a ningún servidor; solo salen si la persona los comparte.
// La ruta sigue guardada solo en el teléfono donde se grabó (IDB de app.js): sin ella hay resumen e imagen, pero no mapa ni video.
// Textos propios en tres idiomas (gxL); la ventana lleva translate="no" para que el diccionario no los toque.
const gxL = (es, en, pt) => LANG === 'en' ? en : LANG === 'pt' ? pt : es;
const GX = { id: null, x: null, a: null, K: null, v: 'det', tab: 'img', fmt: 'post', est: localStorage.getItem('saltolab_gxEst') === 'mapa' ? 'mapa' : 'trazo', gr: {}, rep: 0, vid: null, url: null, n: 0, tes: new Map() };
const GX_RAMPA = [[106, 92, 255], [62, 198, 255], [115, 226, 167], [255, 209, 102], [255, 122, 89]];   // de lento (violeta) a rápido (naranja)
const gxCol = f => { f = Math.max(0, Math.min(1, f)) * (GX_RAMPA.length - 1); const i = Math.min(GX_RAMPA.length - 2, Math.floor(f)), k = f - i, a = GX_RAMPA[i], b = GX_RAMPA[i + 1]; return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(',')})`; };
const gxTipo = t => ({ Carrera: gxL('Carrera', 'Run', 'Corrida'), Ciclismo: gxL('Ciclismo', 'Ride', 'Ciclismo'), Caminata: gxL('Caminata', 'Walk', 'Caminhada') }[t] ?? String(t ?? ''));
const gxIcT = t => ({ Carrera: 'correr', Ciclismo: 'bici', Caminata: 'caminar' }[t] ?? 'correr');
const gxIc = k => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const gxFecha = (d, o) => new Date(d).toLocaleDateString(LOC, o ?? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const gxHora = d => new Date(d).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
const gxRitmo = (ride, v) => !(v > 0.2) ? '—' : ride ? fx(v * 3.6, 1) : hms(1000 / v);   // v en m/s; sin unidad
const gxRitmoU = ride => ride ? 'km/h' : '/km';
const gxBusca = (A, v) => { let lo = 0, hi = A.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (A[m] < v) lo = m + 1; else hi = m; } return lo; };
const gxMx = lon => (lon + 180) / 360 * 256, gxMy = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 256; };

// ---------- la ruta, preparada una vez: distancia, velocidad suavizada, altura, tiempo en movimiento y color de cada punto ----------
function gxK(P, x, a) {
  const A = actAnalyze(P, x.type, a), n = P.length, d = A.d, V = [], tm = [0]; let j = 0;
  for (let i = 0; i < n; i++) { while (P[i][0] - P[j][0] > 20) j++; const dt = P[i][0] - P[j][0];
    V.push(dt >= 5 && P[i][0] - P[Math.max(0, i - 1)][0] <= 30 ? (d[i] - d[j]) / dt : null);   // velocidad en ventanas de 20 s, como las gráficas de siempre
    if (i) { const s = P[i][0] - P[i - 1][0]; tm.push(tm[i - 1] + (s <= 30 ? s : 0)); } }   // las pausas no cuentan
  let u = V.find(v => v != null) ?? 0; const Vf = V.map(v => v == null ? u : (u = v));
  const E = P.map((q, i) => { const W = P.slice(Math.max(0, i - 5), i + 6).map(z => z[3]).filter(v => v != null); return W.length ? mean(W) : null; });
  const vs = Vf.filter(v => v > 0.3).sort((p, q) => p - q), lo = vs[Math.floor(vs.length * 0.08)] ?? 0, hi = vs[Math.max(0, Math.ceil(vs.length * 0.92) - 1)] ?? 1;
  const F = Vf.map(v => hi - lo < 0.05 ? 0.55 : Math.max(0, Math.min(1, (v - lo) / (hi - lo))));   // 0 = lo más lento de esta actividad, 1 = lo más rápido
  const st = Math.max(1, Math.ceil(n / 700)), I = []; for (let i = 0; i < n; i += st) I.push(i); if (I.at(-1) !== n - 1) I.push(n - 1);
  const la = P.map(q => q[1]), lg = P.map(q => q[2]), mov = tm.at(-1) || A.mov || A.el;
  return { P, A, n, d, V, Vf, F, E, tm, I, mov, tot: d.at(-1), ride: isRide(x.type), hayAlt: E.some(v => v != null), hayFc: P.some(q => q[4] > 0),
    box: [Math.min(...la), Math.max(...la), Math.min(...lg), Math.max(...lg)] };
}
// dónde está el punto a D metros del inicio: [lat, lon, índice]
function gxEn(K, D) { const j = Math.max(1, gxBusca(K.d, D)), k = Math.max(0, Math.min(1, (D - K.d[j - 1]) / (K.d[j] - K.d[j - 1] || 1))), p = K.P[j - 1], q = K.P[Math.min(j, K.n - 1)]; return [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k, j]; }
// encuadre: la ruta llena la caja (márgenes m = [arriba, derecha, abajo, izquierda]); z = nivel de teselas, s = cuánto se amplía cada tesela (1 a 2,2)
function gxVista(K, W, H, m) {
  const [a0, a1, o0, o1] = K.box, x0 = gxMx(o0), x1 = gxMx(o1), y0 = gxMy(a1), y1 = gxMy(a0), w = W - m[1] - m[3], h = H - m[0] - m[2];
  const k = Math.min(w / Math.max(x1 - x0, 1e-7), h / Math.max(y1 - y0, 1e-7)), z = Math.max(2, Math.min(17, Math.floor(Math.log2(k)))), s = Math.min(k / 2 ** z, 2.2), e = s * 2 ** z;
  const ox = (x0 + x1) / 2 * e - (m[3] + w / 2), oy = (y0 + y1) / 2 * e - (m[0] + h / 2), ts = 256 * s, N = 2 ** z, Ts = [];
  for (let tx = Math.floor(ox / ts); tx <= Math.floor((ox + W) / ts); tx++) for (let ty = Math.max(0, Math.floor(oy / ts)); ty <= Math.min(N - 1, Math.floor((oy + H) / ts)); ty++)
    Ts.push([`https://tile.openstreetmap.org/${z}/${(tx % N + N) % N}/${ty}.png`, tx * ts - ox, ty * ts - oy, ts]);
  return { z, s, Ts, xy: (la, lo) => [gxMx(lo) * e - ox, gxMy(la) * e - oy] };
}
// la ruta en tramos del mismo color (como mucho 11 tonos): [[color, [[x, y]…]]…]
function gxTramos(K, X, hasta = K.I.length) {
  const out = []; let cur = -1, pts = [];
  for (let k = 0; k < hasta; k++) { const b = Math.round(K.F[K.I[k]] * 10); if (b !== cur) { if (pts.length > 1) out.push([gxCol(cur / 10), pts]); pts = pts.length ? [pts.at(-1)] : []; cur = b; } pts.push(X[k]); }
  if (pts.length > 1) out.push([gxCol(cur / 10), pts]);
  return out;
}

// ---------- el mapa del detalle (SVG): teselas, ruta por ritmo, marcas de cada km, inicio, fin y el punto que se mueve ----------
function gxMapaSvg(K) {
  const W = 600, H = 400, v = gxVista(K, W, H, [36, 36, 36, 36]), X = K.I.map(i => v.xy(K.P[i][1], K.P[i][2])), f1 = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  GX.mx = { X, s: X.map(f1), v };
  const paso = K.ride ? 5000 : 1000, cada = Math.max(1, Math.ceil(K.tot / paso / 14)); let kms = '';
  for (let D = paso * cada, i = cada; D < K.tot - 80; D += paso * cada, i += cada) { const [la, lo] = gxEn(K, D), [x, y] = v.xy(la, lo); kms += `<g class="gxKm"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10"/><text x="${x.toFixed(1)}" y="${(y + 3.8).toFixed(1)}">${i * (K.ride ? 5 : 1)}</text></g>`; }
  const a = X[0], b = X.at(-1);
  // dos capas: las teselas (con su filtro de color) abajo y la ruta encima, para que al repetir el recorrido solo se repinte la ruta
  return `<svg class="gxFon" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g class="gxTes">${v.Ts.map(([u, x, y, t]) => `<image href="${u}" crossorigin="anonymous" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(t + 0.6).toFixed(1)}" height="${(t + 0.6).toFixed(1)}"/>`).join('')}</g></svg>
    <svg class="gxMapa" viewBox="0 0 ${W} ${H}" role="img" aria-label="${gxL('Mapa de la ruta, pintada según el ritmo', 'Route map, coloured by pace', 'Mapa da rota, colorida conforme o ritmo')}">
    <rect class="gxVelo" width="${W}" height="${H}"/>
    <g class="gxRuta"><polyline class="gxCasco" points="${GX.mx.s.join(' ')}"/>${gxTramos(K, X).map(([c, p]) => `<polyline points="${p.map(f1).join(' ')}" stroke="${c}"/>`).join('')}</g>
    <polyline id="gxEstela" class="gxEstela" points=""/>${kms}
    <g class="gxIni"><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="9"/><path d="M${(a[0] - 3).toFixed(1)} ${(a[1] - 4.5).toFixed(1)}l7.5 4.5-7.5 4.5z"/></g>
    <g class="gxFin"><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="9"/><rect x="${(b[0] - 3.5).toFixed(1)}" y="${(b[1] - 3.5).toFixed(1)}" width="7" height="7" rx="1.5"/></g>
    <g id="gxCur" hidden><circle r="17" class="h"/><circle r="7.5"/></g>
    <rect x="${W - 176}" y="${H - 19}" width="176" height="19" class="gxCred"/><text x="${W - 6}" y="${H - 6}" class="gxCredT">© OpenStreetMap contributors</text></svg>`;
}

// ---------- gráficas: ritmo (color de la ruta), pulso y altura; con el dedo se recorre la actividad y el punto se mueve en el mapa ----------
function gxGraf(K, k) {
  const W = 600, H = 132, y0 = 14, y1 = 116, ser = k === 'v' ? K.I.map(i => K.V[i] > 0.3 ? K.Vf[i] : null) : k === 'h' ? K.I.map(i => K.P[i][4] > 0 ? K.P[i][4] : null) : K.I.map(i => K.E[i]);
  const ok = ser.filter(v => v != null && isFinite(v)); if (ok.length < 5) return '';
  const so = [...ok].sort((p, q) => p - q), lo = so[Math.floor(so.length * 0.02)], hi = so[Math.max(0, Math.ceil(so.length * 0.98) - 1)], r = (hi - lo) || 1, med = mean(ok);
  const px = i => K.d[i] / K.tot * W, py = v => y0 + (1 - (Math.min(hi, Math.max(lo, v)) - lo) / r) * (y1 - y0);
  let ult = ok[0]; const pts = K.I.map((i, n) => { const v = ser[n] ?? ult; ult = v; return `${px(i).toFixed(1)},${py(v).toFixed(1)}`; });
  GX.gr[k] = { py, val: i => k === 'v' ? K.Vf[i] : k === 'h' ? (K.P[i][4] > 0 ? K.P[i][4] : null) : K.E[i] };
  const fmt = k === 'v' ? v => `${gxRitmo(K.ride, v)} ${gxRitmoU(K.ride)}` : k === 'h' ? v => fx(v, 0, gxL('lpm', 'bpm', 'bpm')) : v => fx(v, 0, 'm');
  const tit = k === 'v' ? (K.ride ? gxL('Velocidad', 'Speed', 'Velocidade') : gxL('Ritmo', 'Pace', 'Ritmo')) : k === 'h' ? gxL('Pulso', 'Heart rate', 'Pulso') : gxL('Altura', 'Elevation', 'Altitude');
  const col = k === 'v' ? `url(#gxGv)` : k === 'h' ? '#ff6b6b' : 'var(--gxAl)', rel = k === 'v' ? 'url(#gxGvA)' : k === 'h' ? 'url(#gxGhA)' : 'url(#gxGeA)';
  const paso = K.tot > 60000 ? 10000 : K.tot > 24000 ? 5000 : K.tot > 12000 ? 2000 : K.tot > 1500 ? 1000 : 250; let eje = '';
  for (let D = paso; D < K.tot - paso * 0.3; D += paso) { const x = D / K.tot * W; eje += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y0 - 6}" y2="${y1 + 6}" class="gxRej"/><text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="gxEj">${paso < 1000 ? fx(D / 1000, 2) : D / 1000}</text>`; }
  const paradas = k === 'v' ? Array.from({ length: 25 }, (_, n) => { const D = n / 24 * K.tot, i = Math.min(K.n - 1, gxBusca(K.d, D)); return `<stop offset="${(n / 24 * 100).toFixed(1)}%" stop-color="${gxCol(K.F[i])}"/>`; }).join('') : '';
  const defs = k === 'v' ? `<linearGradient id="gxGv" gradientUnits="userSpaceOnUse" x1="0" x2="${W}" y1="0" y2="0">${paradas}</linearGradient><linearGradient id="gxGvF" gradientUnits="userSpaceOnUse" x1="0" x2="${W}" y1="0" y2="0">${paradas}</linearGradient><linearGradient id="gxGvM" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="gxGvA2"><rect width="${W}" height="${H}" fill="url(#gxGvM)"/></mask>`
    : `<linearGradient id="${k === 'h' ? 'gxGhA' : 'gxGeA'}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${k === 'h' ? '#ff6b6b' : 'var(--gxAl)'}" stop-opacity=".42"/><stop offset="1" stop-color="${k === 'h' ? '#ff6b6b' : 'var(--gxAl)'}" stop-opacity="0"/></linearGradient>`;
  const area = `${px(K.I[0]).toFixed(1)},${y1 + 8} ${pts.join(' ')} ${W},${y1 + 8}`;
  const extra = k === 'e' && K.A.up > 0 ? ` · +${fx(K.A.up, 0, 'm')}` : k === 'h' && K.A.hrMax ? ` · ${gxL('máx', 'max', 'máx')} ${K.A.hrMax}` : '';
  return `<figure class="gxFig" data-g="${k}"><figcaption><b>${tit}</b><span>${gxL('media', 'avg', 'média')} ${fmt(med)}${extra}</span></figcaption>
    <svg class="gxG" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${tit}"><defs>${defs}</defs>${eje}
      ${k === 'v' ? `<polygon points="${area}" fill="url(#gxGvF)" mask="url(#gxGvA2)"/>` : `<polygon points="${area}" fill="${rel}"/>`}
      <line x1="0" x2="${W}" y1="${py(med).toFixed(1)}" y2="${py(med).toFixed(1)}" class="gxMed"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <line class="gxVl" x1="0" x2="0" y1="${y0 - 8}" y2="${y1 + 8}" hidden/><circle class="gxPt" r="5" cx="0" cy="0" hidden/></svg>
    <div class="gxEsc"><span>${fmt(hi)}</span><span>${fmt(lo)}</span></div><div class="gxKmEj"><span>0</span><span>${fx(K.tot / 1000, K.tot < 10000 ? 2 : 1)} km</span></div></figure>`;
}
// lleva la marca al punto i: línea en cada gráfica, punto en el mapa y la lectura de arriba
function gxMarca(i) {
  const K = GX.K, d = $('#gxDlg'); if (!K || !d) return; i = Math.max(0, Math.min(K.n - 1, i)); const x = K.d[i] / K.tot * 600;
  d.querySelectorAll('.gxFig').forEach(f => { const g = GX.gr[f.dataset.g], v = g?.val(i), l = f.querySelector('.gxVl'), p = f.querySelector('.gxPt');
    l.removeAttribute('hidden'); l.setAttribute('x1', x); l.setAttribute('x2', x);
    if (v != null && isFinite(v)) { p.removeAttribute('hidden'); p.setAttribute('cx', x); p.setAttribute('cy', g.py(v)); } else p.setAttribute('hidden', ''); });
  const c = d.querySelector('#gxCur'); if (c && GX.mx) { const [px, py] = GX.mx.v.xy(K.P[i][1], K.P[i][2]); c.removeAttribute('hidden'); c.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`); }
  const L = d.querySelector('.gxLee'); if (L) { const h = K.P[i][4], e = K.E[i];
    L.innerHTML = `<b>${fx(K.d[i] / 1000, 2)} km</b><span>${hms(K.tm[i])}</span><span>${gxRitmo(K.ride, K.Vf[i])} ${gxRitmoU(K.ride)}</span>${h > 0 ? `<span>${h} ${gxL('lpm', 'bpm', 'bpm')}</span>` : ''}${e != null ? `<span>${fx(e, 0, 'm')}</span>` : ''}`; L.classList.add('on'); }
}
// repetición del recorrido en el mapa: el punto avanza según el tiempo real (más rápido donde se corrió más rápido)
function gxRepite() {
  const K = GX.K, d = $('#gxDlg'), b = d?.querySelector('[data-gx="rep"]'); if (!K || !b) return;
  if (GX.rep) return gxRepPara();
  const dur = Math.max(5, Math.min(14, 4 + K.tot / 1000 * 0.7)) * 1000, t0 = performance.now(), est = d.querySelector('#gxEstela'), mapa = d.querySelector('.gxMapa'); mapa.classList.add('rep');
  b.innerHTML = `${gxIc('parar')}${gxL('Parar', 'Stop', 'Parar')}`;
  const paso = now => { const f = Math.min(1, (now - t0) / dur), i = Math.min(K.n - 1, gxBusca(K.tm, f * K.mov)), k = Math.max(1, gxBusca(K.I, i) + 1);
    est.setAttribute('points', GX.mx.s.slice(0, k).join(' ')); gxMarca(i);
    if (f < 1 && GX.rep) GX.rep = requestAnimationFrame(paso); else { GX.rep = 0; setTimeout(() => { if (!GX.rep) gxRepPara(); }, 1200); } };
  GX.rep = requestAnimationFrame(paso);
}
function gxRepPara() { if (GX.rep) cancelAnimationFrame(GX.rep); GX.rep = 0; const d = $('#gxDlg'), b = d?.querySelector('[data-gx="rep"]'); d?.querySelector('.gxMapa')?.classList.remove('rep'); d?.querySelector('#gxEstela')?.setAttribute('points', '');
  if (b) b.innerHTML = `${gxIc('play')}${gxL('Ver el recorrido', 'Replay the route', 'Ver o percurso')}`; }

// ---------- parciales, zonas, frases y marcas ----------
function gxParciales(x) {
  const S = (x.splits ?? []).filter(q => q[0] > 0); if (!S.length) return '';
  const ride = isRide(x.type), U = ride ? 5 : 1, v = S.map(q => U * 1000 / q[0]), mx = Math.max(...v), mn = Math.min(...v), hayFc = S.some(q => q[1] > 0);
  return `<h3>${gxL('Parciales', 'Splits', 'Parciais')} <small>${gxL(`cada ${U} km`, `every ${U} km`, `a cada ${U} km`)}</small></h3><div class="gxPar${hayFc ? ' fc' : ''}">${S.map(([t, h], i) => { const f = mx - mn < 1e-6 ? 0.55 : (v[i] - mn) / (mx - mn);
    return `<div class="gxPr${v[i] === mx && S.length > 1 ? ' top' : ''}"><i>${(i + 1) * U}</i><span class="b"><span style="width:${(38 + f * 62).toFixed(1)}%;background:${gxCol(f)}"></span></span><b>${gxRitmo(ride, v[i])}</b>${hayFc ? `<em>${h > 0 ? h : '—'}</em>` : ''}</div>`; }).join('')}</div>
    <p class="gxPie">${gxL('La barra más larga es el parcial más rápido', 'The longest bar is the fastest split', 'A barra mais longa é o parcial mais rápido')}${hayFc ? gxL('; a la derecha, el pulso medio.', '; on the right, average heart rate.', '; à direita, o pulso médio.') : '.'}</p>`;
}
function gxZonas(K, a) {
  const mhr = a?.hrm || CALC.hrMax(a?.age || 25), Z = [0, 0, 0, 0, 0], P = K.P;
  for (let i = 1; i < K.n; i++) { const hr = P[i][4], dt = Math.min(P[i][0] - P[i - 1][0], 10); if (hr > 0) Z[Math.max(0, Math.min(4, Math.floor((hr / mhr * 100 - 50) / 10)))] += dt; }
  const tot = Z.reduce((s, v) => s + v, 0); if (tot <= 60) return '';
  const N = [gxL('Z1 suave', 'Z1 easy', 'Z1 leve'), gxL('Z2 base', 'Z2 base', 'Z2 base'), gxL('Z3 tempo', 'Z3 tempo', 'Z3 tempo'), gxL('Z4 umbral', 'Z4 threshold', 'Z4 limiar'), gxL('Z5 máximo', 'Z5 max', 'Z5 máximo')], C = ['#8fa3a0', '#73e2a7', '#ffd166', '#ffa24a', '#ff6b6b'];
  return `<h3>${gxL('Zonas de pulso', 'Heart rate zones', 'Zonas de pulso')} <small>${gxL('según tu FC máx de', 'from your max HR of', 'conforme sua FC máx de')} ${Math.round(mhr)}</small></h3>
    <div class="gxZb" role="img" aria-label="${gxL('Tiempo en cada zona', 'Time in each zone', 'Tempo em cada zona')}">${Z.map((v, i) => v ? `<span style="flex:${v};background:${C[i]}"></span>` : '').join('')}</div>
    <div class="gxZl">${Z.map((v, i) => `<div><i style="background:${C[i]}"></i><span>${N[i]}</span><b>${hms(v)}</b><em>${fx(v / tot * 100, 0)} %</em></div>`).join('')}</div>`;
}
// récords: mejores esfuerzos de esta actividad que superan los de todas las anteriores del mismo atleta
function gxRecords(x) {
  const prev = db.sessions.filter(y => y.athlete === x.athlete && y.id !== x.id && y.date < x.date && /^(gps|gpx):/.test(y.src ?? '') && isRide(y.type) === isRide(x.type));
  return Object.entries(x.be ?? {}).filter(([D, v]) => prev.some(y => y.be?.[D] > 0) && prev.every(y => !(y.be?.[D] <= v))).map(([D]) => D);
}
const gxDist = D => ({ 400: '400 m', 1609: gxL('1 milla', '1 mile', '1 milha'), 21097: gxL('Media maratón', 'Half marathon', 'Meia maratona'), 42195: gxL('Maratón', 'Marathon', 'Maratona') }[D] ?? fx(D / 1000, 0, 'km'));
function gxFrases(x) {
  const S = (x.splits ?? []).filter(q => q[0] > 0), ride = isRide(x.type), U = ride ? 5 : 1, out = [];
  if (S.length >= 2) { const i = S.reduce((b, q, k) => q[0] < S[b][0] ? k : b, 0);
    out.push(gxL(`Tu parcial más rápido fue el km ${(i + 1) * U}: ${gxRitmo(ride, U * 1000 / S[i][0])} ${gxRitmoU(ride)}.`, `Your fastest split was km ${(i + 1) * U}: ${gxRitmo(ride, U * 1000 / S[i][0])} ${gxRitmoU(ride)}.`, `Seu parcial mais rápido foi o km ${(i + 1) * U}: ${gxRitmo(ride, U * 1000 / S[i][0])} ${gxRitmoU(ride)}.`)); }
  if (S.length >= 4) { const m = Math.floor(S.length / 2), A = mean(S.slice(0, m).map(q => q[0])), B = mean(S.slice(-m).map(q => q[0])), dif = (A - B) / A * 100;
    if (Math.abs(dif) >= 1.5) out.push(dif > 0 ? gxL(`Terminaste más rápido de lo que empezaste: la segunda mitad fue un ${fx(dif, 0)} % más rápida.`, `You finished faster than you started: the second half was ${fx(dif, 0)}% faster.`, `Você terminou mais rápido do que começou: a segunda metade foi ${fx(dif, 0)} % mais rápida.`)
      : gxL(`Empezaste más rápido de lo que terminaste: la segunda mitad fue un ${fx(-dif, 0)} % más lenta.`, `You started faster than you finished: the second half was ${fx(-dif, 0)}% slower.`, `Você começou mais rápido do que terminou: a segunda metade foi ${fx(-dif, 0)} % mais lenta.`));
    else out.push(gxL('Ritmo muy parejo de principio a fin.', 'Very even pace from start to finish.', 'Ritmo muito constante do início ao fim.')); }
  return out;
}

// ---------- la ventana ----------
function gxCss() {
  if ($('#gxCss')) return; const s = document.createElement('style'); s.id = 'gxCss';
  s.textContent = `
#gxDlg { --gxAl:#8fb0c9; --gxOn:var(--onacc, #06231a); width:min(720px, 100%); max-width:100%; height:100dvh; max-height:100dvh; margin:auto; padding:0 !important; border:0; border-radius:0 !important; display:none; flex-direction:column; overflow:hidden; background:var(--bg); color:var(--tx); }
html[data-tema="claro"] #gxDlg { --gxAl:#5c7f99; }
@media (min-width:760px) { #gxDlg { border:1px solid var(--line); border-radius:18px !important; } }
#gxDlg[open] { display:flex; height:96dvh; max-height:96dvh !important; } #gxDlg[open]::before { display:none !important; } #gxDlg [hidden] { display:none !important; }
@media (min-width:760px) { #gxDlg[open] { height:auto; max-height:94dvh !important; } }
#gxDlg h3 { margin:22px 0 8px; font:600 16px/1.2 var(--num); letter-spacing:-.01em; } #gxDlg h3 small { font:400 12px Inter, system-ui, sans-serif; color:var(--mut); margin-left:6px; letter-spacing:0; }
#gxDlg .gxCab { flex:none; display:flex; align-items:center; gap:10px; padding:calc(10px + env(safe-area-inset-top)) 12px 10px; border-bottom:1px solid var(--line); background:color-mix(in srgb, var(--card) 86%, transparent); }
#gxDlg .gxCab > div { flex:1; min-width:0; } #gxDlg .gxCab h2 { margin:0; font:700 18px/1.15 var(--num); display:flex; align-items:center; gap:7px; } #gxDlg .gxCab h2 .ic { width:19px; height:19px; color:var(--acc); flex:none; }
#gxDlg .gxCab small { display:block; color:var(--mut); font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#gxDlg .gxX { flex:none; display:grid; place-items:center; width:40px; height:40px; min-height:0; padding:0; border-radius:12px; background:var(--raise); border:1px solid var(--line); color:var(--tx); font-size:18px; line-height:1; }
#gxDlg .gxCu { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:0 14px calc(22px + env(safe-area-inset-bottom)); }
#gxDlg .gxOk { display:flex; align-items:center; gap:10px; margin:12px 0 0; padding:10px 12px; border-radius:14px; background:color-mix(in srgb, var(--acc) 14%, var(--card)); border:1px solid color-mix(in srgb, var(--acc) 45%, var(--line)); font-weight:600; }
#gxDlg .gxOk .ic { width:22px; height:22px; color:var(--acc); flex:none; } #gxDlg .gxOk small { display:block; font-weight:400; color:var(--mut); font-size:12.5px; }
#gxDlg .gxMap { position:relative; margin:12px -14px 0; background:#10181a; overflow:hidden; } @media (min-width:760px) { #gxDlg .gxMap { margin:12px 0 0; border-radius:16px; } }
#gxDlg .gxFon { display:block; width:100%; height:auto; filter:grayscale(.9) invert(1) brightness(.8) contrast(.92); } #gxDlg .gxMapa { position:absolute; inset:0; display:block; width:100%; height:100%; }
html[data-tema="claro"] #gxDlg .gxFon { filter:saturate(.55); }
#gxDlg .gxVelo { fill:#061012; opacity:.28; } html[data-tema="claro"] #gxDlg .gxVelo { fill:#fff; opacity:.22; }
#gxDlg .gxRuta polyline { fill:none; stroke-width:5.5; stroke-linejoin:round; stroke-linecap:round; } #gxDlg .gxRuta .gxCasco { stroke:#04090a; stroke-width:10; opacity:.8; } html[data-tema="claro"] #gxDlg .gxRuta .gxCasco { stroke:#fff; opacity:.95; }
#gxDlg .gxMapa.rep .gxRuta { opacity:.28; } #gxDlg .gxEstela { fill:none; stroke:#73e2a7; stroke-width:6; stroke-linejoin:round; stroke-linecap:round; filter:drop-shadow(0 0 6px rgba(115,226,167,.8)); } html[data-tema="claro"] #gxDlg .gxEstela { stroke:#0f8a56; filter:none; }
#gxDlg .gxKm circle { fill:#0b1213; stroke:#f3f7f5; stroke-width:1.6; } #gxDlg .gxKm text { fill:#f3f7f5; font:700 10.5px var(--num); text-anchor:middle; }
#gxDlg .gxIni circle { fill:#73e2a7; stroke:#fff; stroke-width:2.2; } #gxDlg .gxIni path { fill:#06231a; } #gxDlg .gxFin circle { fill:#0b1213; stroke:#fff; stroke-width:2.2; } #gxDlg .gxFin rect { fill:#fff; }
#gxDlg #gxCur circle { fill:#fff; stroke:#0b1213; stroke-width:2.5; } #gxDlg #gxCur .h { fill:#73e2a7; stroke:none; opacity:.35; }
#gxDlg .gxCred { fill:#fff; opacity:.75; } #gxDlg .gxCredT { font:11px Inter, system-ui, sans-serif; fill:#333; text-anchor:end; }
#gxDlg .gxSobre { position:absolute; left:10px; right:10px; bottom:26px; display:flex; justify-content:space-between; align-items:flex-end; gap:8px; pointer-events:none; }
#gxDlg .gxSobre button { pointer-events:auto; display:inline-flex; align-items:center; gap:6px; min-height:36px; padding:6px 13px; border-radius:999px; background:rgba(8,14,15,.82); color:#f3f7f5; border:1px solid rgba(255,255,255,.22); font-size:13.5px; font-weight:600; backdrop-filter:blur(6px); }
#gxDlg .gxSobre button .ic { width:15px; height:15px; color:#73e2a7; }
#gxDlg .gxLey { display:inline-flex; align-items:center; gap:6px; padding:5px 10px; border-radius:999px; background:rgba(8,14,15,.82); color:#dfe9e6; font-size:11.5px; border:1px solid rgba(255,255,255,.16); }
#gxDlg .gxLey i { display:block; width:54px; height:6px; border-radius:3px; background:linear-gradient(90deg, rgb(106,92,255), rgb(62,198,255), rgb(115,226,167), rgb(255,209,102), rgb(255,122,89)); }
#gxDlg .gxSin { margin:12px 0 0; padding:14px; border-radius:14px; border:1px dashed var(--line2, var(--line)); color:var(--mut); display:flex; gap:10px; align-items:flex-start; } #gxDlg .gxSin .ic { width:20px; height:20px; flex:none; margin-top:1px; }
#gxDlg .gxHero { display:grid; grid-template-columns:1.25fr 1fr 1fr; gap:8px; margin-top:14px; align-items:end; }
#gxDlg .gxHero div { min-width:0; } #gxDlg .gxHero span { display:block; font-size:11.5px; letter-spacing:.08em; text-transform:uppercase; color:var(--mut); }
#gxDlg .gxHero b { display:block; font:700 clamp(24px, 7.4vw, 34px)/1.05 var(--num); font-variant-numeric:tabular-nums; letter-spacing:-.02em; white-space:nowrap; } #gxDlg .gxHero b small { font-size:.45em; font-weight:600; color:var(--mut); margin-left:3px; letter-spacing:0; }
#gxDlg .gxHero div:first-child b { font-size:clamp(34px, 11vw, 50px); background:linear-gradient(90deg, var(--acc), var(--f2, #3ec6ff)); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; } #gxDlg .gxHero div:first-child b small { -webkit-text-fill-color:var(--mut); } #gxDlg .gxHero.lg { grid-template-columns:1.5fr 1fr 1fr; } #gxDlg .gxHero.lg div:first-child b { font-size:clamp(28px, 8.6vw, 42px); } #gxDlg .gxHero.lg b { font-size:clamp(21px, 6.2vw, 30px); }
#gxDlg .gxCu:focus { outline:0; }
#gxDlg .gxChips { display:grid; grid-template-columns:repeat(auto-fit, minmax(98px, 1fr)); gap:8px; margin-top:14px; }
#gxDlg .gxChips div { padding:9px 11px; border-radius:13px; background:var(--card); border:1px solid var(--line); min-width:0; } #gxDlg .gxChips span { display:flex; align-items:center; gap:5px; font-size:11.5px; color:var(--mut); white-space:nowrap; } #gxDlg .gxChips span .ic { width:13px; height:13px; }
#gxDlg .gxChips b { display:block; font:600 18px/1.2 var(--num); font-variant-numeric:tabular-nums; white-space:nowrap; } #gxDlg .gxChips b small { font-size:11.5px; font-weight:500; color:var(--mut); margin-left:3px; }
#gxDlg .gxComp { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:14px; }
#gxDlg .gxComp button { display:flex; align-items:center; justify-content:center; gap:8px; min-height:50px; padding:10px; border-radius:14px; font-weight:700; font-size:15px; }
#gxDlg .gxComp button svg { width:20px; height:20px; flex:none; } #gxDlg .gxPri { background:linear-gradient(135deg, var(--acc), var(--f2, #3ec6ff)); color:var(--gxOn); border:0; }
#gxDlg .gxSec { background:var(--card); border:1px solid var(--line); color:var(--tx); } #gxDlg button:disabled { opacity:.45; }
#gxDlg .gxMed2 { display:flex; flex-wrap:wrap; gap:6px; margin-top:12px; } #gxDlg .gxMed2 span { display:inline-flex; align-items:center; gap:6px; padding:6px 11px; border-radius:999px; background:color-mix(in srgb, #ffd166 16%, var(--card)); border:1px solid color-mix(in srgb, #ffd166 50%, var(--line)); font-size:13px; font-weight:600; } #gxDlg .gxMed2 .ic { width:15px; height:15px; color:#ffd166; } html[data-tema="claro"] #gxDlg .gxMed2 .ic { color:#8a6100; }
#gxDlg .gxFr { margin:12px 0 0; padding:0; list-style:none; } #gxDlg .gxFr li { position:relative; padding:3px 0 3px 18px; color:var(--tx); font-size:14px; } #gxDlg .gxFr li::before { content:''; position:absolute; left:2px; top:11px; width:7px; height:7px; border-radius:50%; background:var(--acc); }
#gxDlg .gxGrafs { position:relative; margin-top:6px; touch-action:pan-y; -webkit-user-select:none; user-select:none; }
#gxDlg .gxLee { position:sticky; top:0; z-index:2; display:flex; flex-wrap:wrap; gap:4px 12px; align-items:baseline; min-height:34px; margin:0 -14px; padding:7px 14px; background:var(--bg); border-bottom:1px solid transparent; font-size:13px; color:var(--mut); }
#gxDlg .gxLee.on { border-bottom-color:var(--line); } #gxDlg .gxLee b { font:700 15px var(--num); color:var(--tx); } #gxDlg .gxLee.on span { color:var(--tx); font-variant-numeric:tabular-nums; }
#gxDlg .gxFig { position:relative; margin:10px 0 0; padding:10px 0 4px; } #gxDlg .gxFig figcaption { display:flex; justify-content:space-between; align-items:baseline; gap:8px; padding:0 2px 4px; } #gxDlg .gxFig figcaption b { font:600 14.5px var(--num); } #gxDlg .gxFig figcaption span { font-size:12.5px; color:var(--mut); font-variant-numeric:tabular-nums; }
#gxDlg .gxG { display:block; width:100%; height:132px; border-radius:12px; background:var(--card); border:1px solid var(--line); cursor:crosshair; }
#gxDlg .gxRej { stroke:var(--line); stroke-width:1; vector-effect:non-scaling-stroke; } #gxDlg .gxEj { display:none; }
#gxDlg .gxMed { stroke:var(--mut); stroke-width:1; stroke-dasharray:4 4; opacity:.7; vector-effect:non-scaling-stroke; }
#gxDlg .gxVl { stroke:var(--tx); stroke-width:1.2; vector-effect:non-scaling-stroke; } #gxDlg .gxPt { fill:var(--tx); stroke:var(--bg); stroke-width:2; vector-effect:non-scaling-stroke; }
#gxDlg .gxEsc { position:absolute; left:7px; top:42px; height:104px; display:flex; flex-direction:column; justify-content:space-between; pointer-events:none; } #gxDlg .gxEsc span { font:500 10.5px var(--num); color:var(--mut); background:color-mix(in srgb, var(--card) 78%, transparent); padding:0 3px; border-radius:4px; }
#gxDlg .gxKmEj { display:flex; justify-content:space-between; font:500 10.5px var(--num); color:var(--mut); padding:3px 3px 0; }
#gxDlg .gxPar { display:grid; gap:5px; } #gxDlg .gxPr { display:grid; grid-template-columns:26px 1fr 58px; align-items:center; gap:8px; } #gxDlg .gxPar.fc .gxPr { grid-template-columns:26px 1fr 58px 34px; }
#gxDlg .gxPr i { font:600 13px var(--num); font-style:normal; color:var(--mut); text-align:right; } #gxDlg .gxPr .b { display:block; height:16px; border-radius:8px; background:var(--raise); overflow:hidden; } #gxDlg .gxPr .b span { display:block; height:100%; border-radius:8px; }
#gxDlg .gxPr b { font:600 14px var(--num); font-variant-numeric:tabular-nums; text-align:right; } #gxDlg .gxPr em { font:500 12.5px var(--num); font-style:normal; color:#ff8a8a; text-align:right; } html[data-tema="claro"] #gxDlg .gxPr em { color:#b3261e; } #gxDlg .gxPr.top b { color:var(--acc); }
#gxDlg .gxPie { margin:8px 0 0; font-size:12px; color:var(--mut); }
#gxDlg .gxZb { display:flex; height:16px; border-radius:8px; overflow:hidden; gap:2px; } #gxDlg .gxZl { display:grid; gap:4px; margin-top:8px; } #gxDlg .gxZl div { display:grid; grid-template-columns:12px 1fr auto 44px; gap:8px; align-items:center; font-size:13px; }
#gxDlg .gxZl i { width:10px; height:10px; border-radius:3px; } #gxDlg .gxZl b { font:600 13px var(--num); font-variant-numeric:tabular-nums; } #gxDlg .gxZl em { font-style:normal; color:var(--mut); text-align:right; font-variant-numeric:tabular-nums; }
#gxDlg table { width:100%; } #gxDlg .gxNota { margin:12px 0 0; font-size:12.5px; color:var(--mut); display:flex; gap:7px; align-items:flex-start; } #gxDlg .gxNota .ic { width:15px; height:15px; flex:none; margin-top:1px; }
#gxDlg details.gxSeg { margin-top:18px; border-top:1px solid var(--line); padding-top:10px; } #gxDlg details.gxSeg summary { cursor:pointer; color:var(--acc); font-size:14px; padding:4px 0; }
#gxDlg .gxTabs { display:grid; grid-template-columns:1fr 1fr; gap:4px; margin-top:12px; padding:4px; border-radius:14px; background:var(--card); border:1px solid var(--line); }
#gxDlg .gxTabs button { min-height:40px; border:0; border-radius:10px; background:transparent; color:var(--mut); font-weight:600; display:flex; align-items:center; justify-content:center; gap:7px; } #gxDlg .gxTabs button svg { width:17px; height:17px; }
#gxDlg .gxTabs button[aria-selected="true"] { background:var(--raise); color:var(--tx); box-shadow:inset 0 0 0 1px var(--line2, var(--line)); }
#gxDlg .gxOps { display:flex; flex-wrap:wrap; gap:8px 14px; margin-top:12px; align-items:center; } #gxDlg .gxOps > div { display:flex; align-items:center; gap:6px; } #gxDlg .gxOps span { font-size:12.5px; color:var(--mut); }
#gxDlg .gxOps button { min-height:34px; padding:5px 13px; border-radius:999px; font-size:13.5px; background:var(--card); border:1px solid var(--line); color:var(--mut); } #gxDlg .gxOps button[aria-pressed="true"] { color:var(--acc); border-color:var(--acc); background:color-mix(in srgb, var(--acc) 12%, var(--card)); }
#gxDlg .gxPrev { position:relative; margin:12px auto 0; display:grid; place-items:center; } #gxDlg .gxPrev canvas, #gxDlg .gxPrev video { display:block; max-width:100%; max-height:56dvh; width:auto; height:auto; border-radius:14px; background:#070c0c; box-shadow:0 10px 30px rgba(0,0,0,.35); }
#gxDlg .gxPrev [hidden] { display:none; }
#gxDlg .gxProg { margin-top:10px; } #gxDlg .gxProg > span { display:block; font-size:13.5px; color:var(--mut); margin-bottom:6px; } #gxDlg .gxProg i { display:block; height:8px; border-radius:4px; background:var(--raise); overflow:hidden; } #gxDlg .gxProg i b { display:block; height:100%; width:0; background:linear-gradient(90deg, var(--acc), var(--f2, #3ec6ff)); }
#gxDlg .gxAcc { display:grid; grid-template-columns:1.4fr 1fr; gap:8px; margin-top:12px; } #gxDlg .gxAcc button { min-height:50px; border-radius:14px; font-weight:700; font-size:15px; display:flex; align-items:center; justify-content:center; gap:8px; } #gxDlg .gxAcc button svg { width:19px; height:19px; } #gxDlg .gxAcc .solo { grid-column:1/-1; }
#gxDlg .gxAv { margin:10px 0 0; padding:9px 12px; border-radius:12px; background:color-mix(in srgb, #ffd166 12%, var(--card)); border:1px solid color-mix(in srgb, #ffd166 40%, var(--line)); font-size:13px; }
#gxLst { display:grid; gap:8px; } #gxLst .gxRes { display:grid; grid-template-columns:1fr auto; gap:12px; align-items:end; padding:12px; border-radius:14px; background:var(--raise); border:1px solid var(--line); }
#gxLst .gxRes span { display:block; font-size:11.5px; letter-spacing:.08em; text-transform:uppercase; color:var(--mut); } #gxLst .gxRes b { display:block; font:700 26px/1.1 var(--num); font-variant-numeric:tabular-nums; } #gxLst .gxRes b small { font-size:13px; color:var(--mut); font-weight:500; margin-left:4px; } #gxLst .gxRes em { display:block; font-style:normal; font-size:12.5px; color:var(--mut); margin-top:2px; }
#gxLst .gxSem { display:flex; align-items:flex-end; gap:5px; height:56px; } #gxLst .gxSem i { display:block; width:12px; border-radius:4px 4px 2px 2px; background:color-mix(in srgb, var(--acc) 38%, var(--raise)); min-height:3px; } #gxLst .gxSem i.hoy { background:linear-gradient(180deg, var(--acc), var(--f2, #3ec6ff)); }
#gxLst .gxAct { display:grid; grid-template-columns:58px 1fr auto; gap:12px; align-items:center; width:100%; text-align:left; padding:10px 12px; border-radius:14px; background:var(--card); border:1px solid var(--line); color:var(--tx); min-height:76px; }
#gxLst .gxAct:active { background:var(--raise); } #gxLst .gxMini { width:58px; height:58px; border-radius:12px; background:color-mix(in srgb, var(--acc) 9%, var(--raise)); display:grid; place-items:center; color:var(--acc); } #gxLst .gxMini .ic { width:24px; height:24px; opacity:.8; } #gxLst .gxMini svg.r { width:58px; height:58px; }
#gxLst .gxAct div { min-width:0; } #gxLst .gxAct small { display:block; color:var(--mut); font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } #gxLst .gxAct b { display:block; font:700 20px/1.2 var(--num); font-variant-numeric:tabular-nums; } #gxLst .gxAct b span { font-size:12.5px; font-weight:500; color:var(--mut); margin-left:3px; }
#gxLst .gxAct .d { text-align:right; } #gxLst .gxAct .d b { font-size:15px; font-weight:600; } #gxLst .gxAct .chev { color:var(--mut); transform:rotate(-90deg); width:14px; height:14px; }
#gxLst .gxVac { color:var(--mut); margin:0; }
@media (max-width:350px) { #gxDlg .gxHero { grid-template-columns:1fr 1fr; } #gxDlg .gxHero div:first-child { grid-column:1/-1; } #gxLst .gxAct { grid-template-columns:48px 1fr auto; gap:9px; } #gxLst .gxMini, #gxLst .gxMini svg.r { width:48px; height:48px; } }`;
  document.head.append(s);
}
const GX_SVG = { img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5.5-5 3.5 3 3-2.5 4 3.5"/></svg>',
  vid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor"/></svg>',
  comp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3.5M7.5 7.5L12 3l4.5 4.5M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/></svg>',
  baja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11.5M7.5 11L12 15.5 16.5 11M5 20h14"/></svg>' };
function gxDlg() {
  gxCss(); let d = $('#gxDlg'); if (d) return d;
  d = document.createElement('dialog'); d.id = 'gxDlg'; d.setAttribute('translate', 'no'); d.setAttribute('aria-labelledby', 'gxTit');
  d.innerHTML = `<div class="gxCab"><button class="gxX" data-gx="atras" aria-label="${gxL('Volver', 'Back', 'Voltar')}">‹</button><div><h2 id="gxTit"></h2><small id="gxSub"></small></div><button class="gxX" data-gx="cerrar" aria-label="${gxL('Cerrar', 'Close', 'Fechar')}">✕</button></div><div class="gxCu" tabindex="-1"></div>`;
  document.body.append(d);
  d.addEventListener('close', () => { gxRepPara(); gxVidPara(); GX.n++; });
  d.addEventListener('click', e => { if (e.target === d) return d.close(); const b = e.target.closest('[data-gx]'); if (!b || b.disabled) return; const k = b.dataset.gx;
    if (k === 'cerrar') d.close(); else if (k === 'atras') (GX.v === 'comp' ? gxDet() : d.close());
    else if (k === 'rep') gxRepite(); else if (k === 'img' || k === 'vid') gxComp(k);
    else if (k === 'tab') { GX.tab = b.dataset.v; gxCompPinta(); } else if (k === 'est') { GX.est = b.dataset.v; localStorage.setItem('saltolab_gxEst', GX.est); gxCompPinta(); } else if (k === 'fmt') { GX.fmt = b.dataset.v; gxCompPinta(); }
    else if (k === 'crear') gxVidCrea(); else if (k === 'env') gxEnvia(true); else if (k === 'guardar') gxEnvia(false); else if (k === 'seg') gxSegCrea(); });
  // el dedo sobre cualquier gráfica recorre la actividad
  const lee = e => { const g = e.target.closest?.('svg.gxG'); if (!g || !GX.K) return; const r = g.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); gxMarca(Math.min(GX.K.n - 1, gxBusca(GX.K.d, f * GX.K.tot))); };
  d.addEventListener('pointerdown', lee); d.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons && !e.target.closest?.('svg.gxG')) return; lee(e); });
  return d;
}
// abre el detalle de una actividad (app.js: actOpen)
async function gxAbre(id) {
  const x = db.sessions.find(y => y.id === id); if (!x) return; const a = db.athletes.find(y => y.id === x.athlete), tr = await IDB.get(id).catch(() => null), d = gxDlg();
  Object.assign(GX, { id, x, a, K: tr?.P?.length > 4 ? gxK(tr.P, x, a) : null, gr: {}, nueva: /^gps:/.test(x.src ?? '') && Date.now() - (x.u || 0) < 20000 && Date.now() - Date.parse(x.date) < 864e5 });
  gxDet(); if (!d.open) { d.showModal(); d.querySelector('.gxCu').focus({ preventScroll: true }); }
}
function gxDet() {
  const d = gxDlg(), { x, a, K } = GX, ride = isRide(x.type), cu = d.querySelector('.gxCu'); gxRepPara(); gxVidPara(); GX.v = 'det'; GX.n++;
  d.querySelector('#gxTit').innerHTML = `${gxIc(gxIcT(x.type))}${esc(gxTipo(x.type))}`;
  d.querySelector('#gxSub').textContent = `${gxFecha(x.date)} · ${gxHora(x.date)}${a ? ' · ' + a.name : ''}`;
  d.querySelector('[data-gx="atras"]').hidden = true;
  const seg = K ? K.mov : x.min * 60, vel = x.km > 0 && seg > 0 ? x.km * 1000 / seg : 0, rec = gxRecords(x), fr = gxFrases(x), eq = typeof coach === 'function' && coach(), mio = a && typeof selfId === 'function' && a.id === (eq?.aid ?? selfId());
  const chip = (ic, t, v, u) => `<div><span>${gxIc(ic)}${t}</span><b>${v}${u ? `<small>${u}</small>` : ''}</b></div>`;
  cu.innerHTML = `${GX.nueva ? `<div class="gxOk">${gxIc('ok')}<div>${gxL('Actividad guardada', 'Activity saved', 'Atividade salva')}<small>${gxL('Mírala, compártela o repite el recorrido.', 'Look it over, share it or replay the route.', 'Veja, compartilhe ou repita o percurso.')}</small></div></div>` : ''}
    ${K ? `<div class="gxMap">${gxMapaSvg(K)}<div class="gxSobre"><button data-gx="rep">${gxIc('play')}${gxL('Ver el recorrido', 'Replay the route', 'Ver o percurso')}</button><span class="gxLey">${gxL('lento', 'slow', 'lento')}<i></i>${gxL('rápido', 'fast', 'rápido')}</span></div></div>`
      : `<div class="gxSin">${gxIc('pin')}<span>${gxL('El mapa de la ruta está guardado solo en el teléfono donde se grabó. Aquí ves el resumen.', 'The route map is saved only on the phone that recorded it. Here you see the summary.', 'O mapa da rota fica salvo só no celular onde foi gravada. Aqui você vê o resumo.')}</span></div>`}
    <div class="gxHero${fx(x.km, 2).length > 4 || hms(seg).length > 5 ? ' lg' : ''}"><div><span>${gxL('Distancia', 'Distance', 'Distância')}</span><b>${fx(x.km, 2)}<small>km</small></b></div><div><span>${gxL('Tiempo', 'Time', 'Tempo')}</span><b>${hms(seg)}</b></div><div><span>${ride ? gxL('Velocidad', 'Speed', 'Velocidade') : gxL('Ritmo', 'Pace', 'Ritmo')}</span><b>${gxRitmo(ride, vel)}<small>${gxRitmoU(ride)}</small></b></div></div>
    <div class="gxComp"><button class="gxPri" data-gx="img">${GX_SVG.img}${gxL('Imagen', 'Image', 'Imagem')}</button><button class="gxSec" data-gx="vid"${K ? '' : ' disabled'}>${GX_SVG.vid}${gxL('Video', 'Video', 'Vídeo')}</button></div>
    ${rec.length ? `<div class="gxMed2">${rec.map(D => `<span>${gxIc('medalla')}${gxL('Récord', 'Record', 'Recorde')} ${gxDist(+D)}: ${hms(x.be[D])}</span>`).join('')}</div>` : ''}
    <div class="gxChips">${x.up != null && (!K || K.hayAlt) ? chip('sube', gxL('Desnivel +', 'Elev. gain', 'Desnível +'), fx(x.up, 0), 'm') : ''}${x.hr ? chip('corazon', gxL('Pulso medio', 'Avg HR', 'Pulso médio'), x.hr, gxL('lpm', 'bpm', 'bpm')) : ''}${x.hrMax ? chip('corazon', gxL('Pulso máx', 'Max HR', 'Pulso máx'), x.hrMax, gxL('lpm', 'bpm', 'bpm')) : ''}${x.pw ? chip('rayo', gxL('Potencia', 'Power', 'Potência'), x.pw, 'W') : ''}${x.trimp ? chip('fuego', gxL('Esfuerzo', 'Effort', 'Esforço'), x.trimp, 'TRIMP') : ''}${chip('pesa', gxL('Carga', 'Load', 'Carga'), Math.round(x.load), gxL('UA', 'AU', 'UA'))}${x.rpe > 0 ? chip('medir', 'RPE', fx(x.rpe, x.rpe % 1 ? 1 : 0), '/10') : ''}${K && K.A.el - K.mov > 45 ? chip('reloj', gxL('Tiempo total', 'Elapsed', 'Tempo total'), hms(K.A.el), '') : ''}</div>
    ${fr.length ? `<ul class="gxFr">${fr.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${K ? `<h3>${gxL('Gráficas', 'Charts', 'Gráficos')} <small>${gxL('pasa el dedo para recorrer la actividad', 'slide your finger to scrub through', 'passe o dedo para percorrer a atividade')}</small></h3><div class="gxGrafs"><div class="gxLee">${gxL('Toca una gráfica: verás el ritmo, el pulso y la altura en ese punto, y dónde fue en el mapa.', 'Touch a chart: you will see pace, heart rate and elevation at that point, and where it was on the map.', 'Toque um gráfico: você verá ritmo, pulso e altitude naquele ponto, e onde foi no mapa.')}</div>${gxGraf(K, 'v')}${gxGraf(K, 'h')}${gxGraf(K, 'e')}</div>` : ''}
    ${gxParciales(x)}${K && K.hayFc ? gxZonas(K, a) : ''}
    ${x.laps?.length ? `<h3>${gxL('Vueltas marcadas', 'Marked laps', 'Voltas marcadas')}</h3><table><thead><tr><th>#</th><th>${gxL('Tiempo', 'Time', 'Tempo')}</th><th>${gxL('Distancia', 'Distance', 'Distância')}</th><th>${ride ? gxL('Velocidad', 'Speed', 'Velocidade') : gxL('Ritmo', 'Pace', 'Ritmo')}</th></tr></thead><tbody>${x.laps.map((q, i, L) => { const t = q[0] - (L[i - 1]?.[0] ?? 0), m = q[1] - (L[i - 1]?.[1] ?? 0); return `<tr><td>${i + 1}</td><td>${hms(t)}</td><td>${fx(m / 1000, 2, 'km')}</td><td>${m > 20 ? `${gxRitmo(ride, m / t)} ${gxRitmoU(ride)}` : '—'}</td></tr>`; }).join('')}</tbody></table>` : ''}
    ${Object.keys(x.be ?? {}).length ? `<h3>${gxL('Mejores esfuerzos', 'Best efforts', 'Melhores esforços')}</h3><div class="gxChips">${Object.entries(x.be).map(([D, v]) => `<div><span>${rec.includes(D) ? gxIc('medalla') : ''}${gxDist(+D)}</span><b>${hms(v)}</b></div>`).join('')}</div>` : ''}
    ${eq && mio ? `<p class="gxNota">${gxIc('equipo')}<span>${gxL('Tu entrenador recibe el resumen de esta actividad (distancia, tiempo, ritmo, pulso y parciales). El mapa de la ruta se queda en este teléfono.', 'Your coach receives the summary of this activity (distance, time, pace, heart rate and splits). The route map stays on this phone.', 'Seu treinador recebe o resumo desta atividade (distância, tempo, ritmo, pulso e parciais). O mapa da rota fica neste celular.')}</span></p>` : ''}
    ${K ? `<details class="gxSeg"><summary>${gxL('Crear un segmento con un tramo de esta ruta', 'Create a segment from part of this route', 'Criar um segmento com um trecho desta rota')}</summary><div class="row"><label>${gxL('Desde (km)', 'From (km)', 'De (km)')}<input type="number" id="gxSgA" step="0.1" min="0" value="0" style="width:80px"></label><label>${gxL('Hasta (km)', 'To (km)', 'Até (km)')}<input type="number" id="gxSgB" step="0.1" min="0" value="${Math.min(x.km, 1).toFixed(1)}" style="width:80px"></label><label class="wide">${gxL('Nombre', 'Name', 'Nome')}<input id="gxSgN" maxlength="40" placeholder="${gxL('ej. Subida al parque', 'e.g. Park climb', 'ex. Subida do parque')}"></label><button data-gx="seg">${gxL('Crear', 'Create', 'Criar')}</button></div></details>` : ''}`;
  cu.scrollTop = 0;
}
async function gxSegCrea() {   // igual que antes (app.js): un tramo de esta ruta pasa a ser un segmento y se busca en las demás rutas de este teléfono
  const { x, a, K } = GX, d = gxDlg(); if (!K) return; const ka = +d.querySelector('#gxSgA').value * 1000 || 0, kb = +d.querySelector('#gxSgB').value * 1000, ia = K.d.findIndex(v => v >= ka), ib = K.d.findIndex(v => v >= kb);
  if (!(ib > ia && ia >= 0) || K.d[ib] - K.d[ia] < 100) return alert(gxL('Elige un tramo de al menos 100 m dentro de la ruta.', 'Choose a stretch of at least 100 m within the route.', 'Escolha um trecho de pelo menos 100 m dentro da rota.'));
  const g = { id: uid(), u: Date.now(), name: d.querySelector('#gxSgN').value.trim().slice(0, 40) || `${gxL('Segmento', 'Segment', 'Segmento')} ${db.segs.length + 1}`, a: ll(K.P[ia]), b: ll(K.P[ib]), len: Math.round(K.d[ib] - K.d[ia]), type: x.type }; db.segs.push(g);
  for (const y of db.sessions.filter(y => /^(gps|gpx):/.test(y.src ?? ''))) { const Ty = y.id === x.id ? { P: K.P } : await IDB.get(y.id).catch(() => null); if (!Ty) continue;
    const t = segTime(Ty.P, actAnalyze(Ty.P, y.type, a).d, g); if (t) { (y.seg ??= {})[g.id] = t; y.u = Date.now(); } }
  persist(); d.close(); refresh(); alert(gxL(`Segmento «${g.name}» creado (${fx(g.len / 1000, 2, 'km')}).`, `Segment “${g.name}” created (${fx(g.len / 1000, 2, 'km')}).`, `Segmento «${g.name}» criado (${fx(g.len / 1000, 2, 'km')}).`));
}

// ---------- la lista de actividades: resumen de la semana, 8 semanas y una tarjeta por actividad con su ruta en pequeño ----------
function gxLista(a) {
  const tb = $('#acList')?.closest('div'); if (!tb) return; gxCss(); let box = $('#gxLst');
  if (!box) { box = document.createElement('div'); box.id = 'gxLst'; box.setAttribute('translate', 'no'); tb.before(box); box.addEventListener('click', e => { const b = e.target.closest('[data-gxa]'); if (b) gxAbre(b.dataset.gxa); }); }
  tb.hidden = true; const A = actsOf(a.id);
  if (!A.length) { box.innerHTML = `<p class="gxVac">${gxL('Sin actividades. Graba una o importa un .gpx.', 'No activities. Record one or import a .gpx.', 'Sem atividades. Grave uma ou importe um .gpx.')}</p>`; return; }
  const lun = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }, w0 = lun(Date.now()), S = Array.from({ length: 8 }, () => 0);
  let nSem = 0, tSem = 0; A.forEach(x => { const k = Math.round((w0 - lun(Date.parse(x.date))) / 6048e5); if (k >= 0 && k < 8) S[7 - k] += x.km; if (k === 0) { nSem++; tSem += x.min; } });
  const mx = Math.max(...S, 1);
  box.innerHTML = `<div class="gxRes"><div><span>${gxL('Esta semana', 'This week', 'Esta semana')}</span><b>${fx(S[7], 1)}<small>km</small></b><em>${nSem} ${nSem === 1 ? gxL('actividad', 'activity', 'atividade') : gxL('actividades', 'activities', 'atividades')} · ${hms(tSem * 60)}</em></div>
      <div class="gxSem" role="img" aria-label="${gxL('Kilómetros de las últimas 8 semanas', 'Kilometres over the last 8 weeks', 'Quilômetros das últimas 8 semanas')}: ${S.map(v => fx(v, 1)).join(', ')}">${S.map((v, i) => `<i${i === 7 ? ' class="hoy"' : ''} style="height:${(v / mx * 100).toFixed(0)}%"></i>`).join('')}</div></div>`
    + A.slice(0, 15).map(x => { const ride = isRide(x.type), v = x.km > 0 && x.min > 0 ? x.km * 1000 / (x.min * 60) : 0;
      return `<button class="gxAct" data-gxa="${x.id}"><span class="gxMini" data-gxm="${x.id}">${gxIc(gxIcT(x.type))}</span><div><small>${esc(gxTipo(x.type))} · ${gxFecha(x.date, { weekday: 'short', day: 'numeric', month: 'short' })}</small><b>${fx(x.km, 2)}<span>km</span></b></div><div class="d"><b>${hms(x.min * 60)}</b><small>${gxRitmo(ride, v)} ${gxRitmoU(ride)}${x.hr ? ` · ${x.hr} ${gxL('lpm', 'bpm', 'bpm')}` : ''}</small></div></button>`; }).join('');
  const n = ++gxLista.n;   // las rutas en pequeño llegan después (solo las que están en este teléfono)
  (async () => { for (const x of A.slice(0, 15)) { const tr = await IDB.get(x.id).catch(() => null); if (n !== gxLista.n) return; const P = tr?.P; if (!(P?.length > 4)) continue;
    const st = Math.max(1, Math.ceil(P.length / 90)), L = P.filter((_, i) => i % st === 0 || i === P.length - 1), X = L.map(q => gxMx(q[2])), Y = L.map(q => gxMy(q[1])), x0 = Math.min(...X), y0 = Math.min(...Y), k = 44 / Math.max(Math.max(...X) - x0, Math.max(...Y) - y0, 1e-9), ox = (58 - (Math.max(...X) - x0) * k) / 2, oy = (58 - (Math.max(...Y) - y0) * k) / 2;
    const el = box.querySelector(`[data-gxm="${x.id}"]`); if (el) el.innerHTML = `<svg class="r" viewBox="0 0 58 58" aria-hidden="true"><polyline points="${L.map((_, i) => `${(ox + (X[i] - x0) * k).toFixed(1)},${(oy + (Y[i] - y0) * k).toFixed(1)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`; } })();
}
gxLista.n = 0;

// ================= imagen y video para compartir (canvas) =================
const GX_F = (w, px, num = true) => `${w} ${px}px ${num ? "'Space Grotesk', " : ''}Inter, system-ui, -apple-system, 'Segoe UI', sans-serif`;
// el logo de la cabecera de la app (ya está en la página), como imagen para el lienzo
function gxLogo() {
  return GX.logo ??= new Promise(ok => { const s = document.querySelector('header h1 svg.logo'); if (!s) return ok(null);
    const c = s.cloneNode(true); c.removeAttribute('class'); c.setAttribute('width', 880); c.setAttribute('height', 246);
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); });
}
// teselas del mapa para el lienzo (con permiso CORS, o el lienzo no se podría guardar). Si alguna falla, se sigue con las que llegaron
function gxTeselas(v) {
  return Promise.all(v.Ts.map(([u, x, y, t]) => (GX.tes.get(u) ?? (GX.tes.set(u, new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; const fin = setTimeout(() => ok(null), 7000);
    i.onload = () => { clearTimeout(fin); ok(i); }; i.onerror = () => { clearTimeout(fin); GX.tes.delete(u); ok(null); }; i.src = u; })), GX.tes.get(u))).then(i => i && [i, x, y, t]))).then(L => L.filter(Boolean));
}
// medidas del lienzo: u = unidad (1 en 1080 de ancho); la ruta ocupa la caja de arriba y las cifras van abajo
function gxMedidas(W, H) {
  const u = W / 1080, hist = H / W > 1.5, top = (hist ? 250 : 150) * u, corte = Math.round(H * (hist ? 0.5 : 0.555)), pie = H - (hist ? 210 : 44) * u;
  return { u, hist, top, corte, pie, caja: [top + 50 * u, 96 * u, H - corte + 60 * u, 96 * u] };
}
// fondo fijo: color, mapa (si se pidió y llegó), rejilla, logo, fecha, nombre y la ruta entera en tenue. Devuelve un lienzo
async function gxFondo(W, H, o) {
  const { K, x, a } = o, M = gxMedidas(W, H), u = M.u, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
  await Promise.race([Promise.all([document.fonts?.load?.(GX_F(700, 80)), document.fonts?.load?.(GX_F(600, 40, false))].map(p => Promise.resolve(p).catch(() => null))), new Promise(r => setTimeout(r, 1500))]);   // las letras de la app; si tardan, sigue con las del teléfono
  const base = () => { const gr = g.createLinearGradient(0, 0, W * 0.3, H); gr.addColorStop(0, '#0b1516'); gr.addColorStop(0.55, '#070c0d'); gr.addColorStop(1, '#0a1513'); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  base(); let conMapa = false;
  if (K && o.est === 'mapa') {
    const v = gxVista(K, W, M.corte + 120 * u, M.caja.map((m, i) => i === 2 ? m - (H - M.corte) + 120 * u : m)), L = await gxTeselas(v);
    if (L.length >= Math.max(1, v.Ts.length * 0.6)) { const m = Object.assign(document.createElement('canvas'), { width: W, height: Math.round(M.corte + 120 * u) }), h = m.getContext('2d');
      h.fillStyle = '#e8e4dc'; h.fillRect(0, 0, m.width, m.height); L.forEach(([i, tx, ty, t]) => h.drawImage(i, tx, ty, t + 0.6, t + 0.6));
      h.globalCompositeOperation = 'difference'; h.fillStyle = '#fff'; h.fillRect(0, 0, m.width, m.height);   // mapa en negativo…
      h.globalCompositeOperation = 'saturation'; h.fillStyle = 'hsl(0,0%,50%)'; h.fillRect(0, 0, m.width, m.height);   // …sin color…
      h.globalCompositeOperation = 'multiply'; h.fillStyle = '#9fc4c0'; h.fillRect(0, 0, m.width, m.height);   // …y con el tono de la app
      h.globalCompositeOperation = 'source-over';
      try { h.getImageData(0, 0, 1, 1); g.globalAlpha = 0.9; g.drawImage(m, 0, 0); g.globalAlpha = 1; conMapa = true; } catch { base(); } }   // lienzo «manchado» (sin CORS): se sigue sin mapa
  }
  if (conMapa) { const gr = g.createLinearGradient(0, M.corte - 240 * u, 0, M.corte + 110 * u); gr.addColorStop(0, 'rgba(7,12,13,0)'); gr.addColorStop(0.8, 'rgba(7,12,13,.97)'); gr.addColorStop(1, '#070c0d'); g.fillStyle = gr; g.fillRect(0, M.corte - 240 * u, W, 360 * u); g.fillStyle = '#070c0d'; g.fillRect(0, M.corte + 110 * u, W, H);
    const t2 = g.createLinearGradient(0, 0, 0, 300 * u); t2.addColorStop(0, 'rgba(7,12,13,.88)'); t2.addColorStop(1, 'rgba(7,12,13,0)'); g.fillStyle = t2; g.fillRect(0, 0, W, 300 * u); }
  else { g.strokeStyle = 'rgba(115,226,167,.055)'; g.lineWidth = 1; g.beginPath(); for (let p = 0; p <= W; p += 60 * u) { g.moveTo(p, 0); g.lineTo(p, M.corte + 40 * u); } for (let p = 0; p <= M.corte + 40 * u; p += 60 * u) { g.moveTo(0, p); g.lineTo(W, p); } g.stroke();
    const r = g.createRadialGradient(W / 2, M.corte * 0.55, 40 * u, W / 2, M.corte * 0.55, W * 0.75); r.addColorStop(0, 'rgba(62,198,255,.10)'); r.addColorStop(1, 'rgba(7,12,13,0)'); g.fillStyle = r; g.fillRect(0, 0, W, M.corte + 60 * u);
    const f = g.createLinearGradient(0, M.corte - 100 * u, 0, M.corte + 50 * u); f.addColorStop(0, 'rgba(7,12,13,0)'); f.addColorStop(1, '#070c0d'); g.fillStyle = f; g.fillRect(0, M.corte - 100 * u, W, 150 * u); }
  // cabecera: logo a la izquierda, fecha a la derecha
  const logo = await gxLogo(), ly = M.top - 96 * u; if (logo) g.drawImage(logo, 62 * u, ly, 72 * u * 880 / 246, 72 * u);
  g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = '#c9d6d2'; g.font = GX_F(600, 30 * u, false); g.fillText(gxFecha(x.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), W - 70 * u, ly + 34 * u);
  g.fillStyle = '#8fa39a'; g.font = GX_F(500, 26 * u, false); g.fillText(gxHora(x.date), W - 70 * u, ly + 70 * u);
  if (conMapa) { g.fillStyle = 'rgba(243,247,245,.62)'; g.font = GX_F(400, 19 * u, false); g.fillText('© OpenStreetMap contributors', W - 24 * u, M.corte - 132 * u); }
  g.textAlign = 'left';
  // pie: nombre y dirección de la app
  g.fillStyle = '#8fa39a'; g.font = GX_F(500, 28 * u, false); g.fillText('impetuapp.com', 70 * u, M.pie); if (a?.name) { g.textAlign = 'right'; g.fillStyle = '#c9d6d2'; g.font = GX_F(600, 30 * u, false); g.fillText(String(a.name).slice(0, 28), W - 70 * u, M.pie); g.textAlign = 'left'; }
  let X = null, v = null;
  if (K) { v = gxVista(K, W, M.corte, M.caja.map((m, i) => i === 2 ? m - (H - M.corte) : m)); X = K.I.map(i => v.xy(K.P[i][1], K.P[i][2]));
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = conMapa ? 'rgba(4,9,10,.75)' : 'rgba(255,255,255,.07)'; g.lineWidth = (conMapa ? 17 : 13) * u; g.beginPath(); X.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 4 * u; g.stroke(); }
  return { c, M, X, v, conMapa };
}
const gxTexto = (g, t, x, y, esp) => { if (!esp) return g.fillText(t, x, y); if ('letterSpacing' in g) { g.letterSpacing = esp + 'px'; g.fillText(t, x, y); g.letterSpacing = '0px'; return; } for (const ch of t) { g.fillText(ch, x, y); x += g.measureText(ch).width + esp; } };
// un cuadro: f = cuánto de la actividad va (0 a 1, por tiempo en movimiento); fin = 0 a 1, el cierre con los promedios; cal = con brillo (imagen fija)
function gxCuadro(g, F, o, f, fin, cal) {
  const { K, x } = o, { c, M, X } = F, W = c.width, H = c.height, u = M.u, ride = isRide(x.type); g.globalAlpha = 1; g.drawImage(c, 0, 0);
  const seg = K ? K.mov : x.min * 60, i = K ? Math.min(K.n - 1, gxBusca(K.tm, f * K.mov)) : 0, k = K ? Math.max(1, gxBusca(K.I, i) + 1) : 0, full = f >= 1;
  if (K) {
    g.lineJoin = g.lineCap = 'round';
    g.beginPath(); X.slice(0, k).forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));   // el brillo: trazos anchos y suaves bajo la ruta (sin sombras, que en teléfonos lentos tardan)
    for (const [w, al] of cal ? [[64, 0.035], [46, 0.05], [32, 0.07], [22, 0.1]] : [[40, 0.06], [22, 0.14]]) { g.strokeStyle = `rgba(115,226,167,${al})`; g.lineWidth = w * u; g.stroke(); }
    g.lineWidth = 9 * u; for (const [col, pts] of gxTramos(K, X, k)) { g.strokeStyle = col; g.beginPath(); pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
    const ini = X[0], cab = full ? X.at(-1) : (() => { const a = X[k - 1], b = X[Math.min(k, X.length - 1)], ia = K.I[k - 1], ib = K.I[Math.min(k, X.length - 1)], t = ib > ia ? Math.max(0, Math.min(1, (f * K.mov - K.tm[ia]) / ((K.tm[ib] - K.tm[ia]) || 1))) : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; })();
    g.fillStyle = '#73e2a7'; g.strokeStyle = '#fff'; g.lineWidth = 4 * u; g.beginPath(); g.arc(ini[0], ini[1], 13 * u, 0, 7); g.fill(); g.stroke();
    if (full) { g.fillStyle = '#0b1213'; g.beginPath(); g.arc(cab[0], cab[1], 14 * u, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(cab[0] - 5 * u, cab[1] - 5 * u, 10 * u, 10 * u); }
    else { const r = g.createRadialGradient(cab[0], cab[1], 2 * u, cab[0], cab[1], 46 * u); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(0.35, 'rgba(115,226,167,.4)'); r.addColorStop(1, 'rgba(115,226,167,0)'); g.fillStyle = r; g.beginPath(); g.arc(cab[0], cab[1], 46 * u, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.strokeStyle = '#0b1213'; g.lineWidth = 5 * u; g.beginPath(); g.arc(cab[0], cab[1], 13 * u, 0, 7); g.fill(); g.stroke(); }
  } else {   // sin ruta (el teléfono del entrenador): los parciales en grande
    const S = (x.splits ?? []).filter(q => q[0] > 0), bx = 110 * u, bw = W - 220 * u, by = M.top + 80 * u, bh = M.corte - by - 150 * u;
    if (S.length >= 2) { const U = ride ? 5 : 1, v = S.map(q => U * 1000 / q[0]), mx = Math.max(...v), mn = Math.min(...v), w = bw / S.length; g.textAlign = 'center';
      v.forEach((s, n) => { const r = mx - mn < 1e-6 ? 0.55 : (s - mn) / (mx - mn), hh = (0.35 + 0.65 * r) * bh; g.fillStyle = gxCol(r); const rx = bx + n * w + w * 0.12, rw = w * 0.76; g.beginPath(); g.roundRect ? g.roundRect(rx, by + bh - hh, rw, hh, Math.min(14 * u, rw / 2)) : g.rect(rx, by + bh - hh, rw, hh); g.fill();
        if (S.length <= 16) { g.fillStyle = '#8fa39a'; g.font = GX_F(600, 24 * u); g.fillText(String((n + 1) * U), rx + rw / 2, by + bh + 38 * u); } });
      g.textAlign = 'left'; g.fillStyle = '#8fa39a'; g.font = GX_F(500, 24 * u, false); g.fillText(gxL('Parciales: más alta, más rápido', 'Splits: taller is faster', 'Parciais: mais alta, mais rápido'), bx, by - 26 * u); }
  }
  // cifras
  const y0 = M.corte, dist = K ? (full ? x.km : K.d[i] / 1000) : x.km, t = K ? (full ? seg : K.tm[i]) : seg, vAhora = K ? (full || fin > 0 ? x.km * 1000 / seg : K.Vf[i]) : (x.km > 0 && seg > 0 ? x.km * 1000 / seg : 0);
  g.textAlign = 'left'; g.fillStyle = '#73e2a7'; g.font = GX_F(700, 30 * u); gxTexto(g, gxTipo(x.type).toUpperCase(), 72 * u, y0 + 58 * u, 5 * u);
  const gr = g.createLinearGradient(70 * u, 0, 640 * u, 0); gr.addColorStop(0, '#73e2a7'); gr.addColorStop(1, '#3ec6ff'); g.fillStyle = gr; g.font = GX_F(700, 212 * u); const num = fx(dist, 2); g.fillText(num, 62 * u, y0 + 250 * u);
  const wn = g.measureText(num).width; g.fillStyle = '#8fa39a'; g.font = GX_F(600, 64 * u); g.fillText('km', 62 * u + wn + 18 * u, y0 + 250 * u);
  const celdas = [[gxL('Tiempo', 'Time', 'Tempo'), hms(t), ''], [ride ? gxL('Velocidad', 'Speed', 'Velocidade') : (full || fin > 0 ? gxL('Ritmo medio', 'Avg pace', 'Ritmo médio') : gxL('Ritmo', 'Pace', 'Ritmo')), gxRitmo(ride, vAhora), gxRitmoU(ride)]];
  const fc = K && !full ? K.P[i][4] : x.hr;
  if (x.up > 0 && (!K || K.hayAlt)) celdas.push([gxL('Desnivel', 'Elev. gain', 'Desnível'), '+' + fx(x.up, 0), 'm']); if (fc > 0 && (celdas.length < 3 || M.hist)) celdas.push([gxL('Pulso', 'Heart rate', 'Pulso'), String(Math.round(fc)), gxL('lpm', 'bpm', 'bpm')]);
  if (M.hist && x.trimp && full) celdas.push([gxL('Esfuerzo', 'Effort', 'Esforço'), String(x.trimp), 'TRIMP']);
  const cols = 3, cw = (W - 140 * u) / cols; celdas.slice(0, M.hist ? 6 : 3).forEach(([l, v, un], n) => { const cx = 72 * u + (n % cols) * cw, cy = y0 + 330 * u + Math.floor(n / cols) * 150 * u;
    g.fillStyle = '#8fa39a'; g.font = GX_F(600, 25 * u, false); gxTexto(g, l.toUpperCase(), cx, cy, 2.5 * u); g.fillStyle = '#f3f7f5'; g.font = GX_F(700, 66 * u); g.fillText(v, cx, cy + 72 * u);
    if (un) { const w = g.measureText(v).width; g.fillStyle = '#8fa39a'; g.font = GX_F(600, 28 * u); g.fillText(un, cx + w + 9 * u, cy + 72 * u); } });
  // perfil del ritmo abajo, con los mismos colores de la ruta: se va llenando
  if (K) { const filas = Math.ceil(Math.min(celdas.length, M.hist ? 6 : 3) / cols), py0 = y0 + 330 * u + filas * 150 * u - 24 * u, ph = Math.max(40 * u, Math.min(M.hist ? 150 * u : 96 * u, M.pie - 62 * u - py0)), px0 = 72 * u, pw = W - 144 * u;
    if (ph >= 40 * u) { const vs = K.I.map(n => K.Vf[n]), so = [...vs].sort((p, q) => p - q), lo = so[Math.floor(so.length * 0.03)], hi = so[Math.max(0, Math.ceil(so.length * 0.97) - 1)], r = (hi - lo) || 1;
      const yy = v => py0 + ph - (0.12 + 0.88 * Math.max(0, Math.min(1, (v - lo) / r))) * ph, xx = n => px0 + K.d[K.I[n]] / K.tot * pw;
      const traza = hasta => { g.beginPath(); g.moveTo(px0, py0 + ph); for (let n = 0; n < hasta; n++) g.lineTo(xx(n), yy(vs[n])); g.lineTo(xx(Math.max(0, hasta - 1)), py0 + ph); g.closePath(); };
      traza(K.I.length); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill();
      const lg = g.createLinearGradient(px0, 0, px0 + pw, 0); for (let s = 0; s <= 20; s++) lg.addColorStop(s / 20, gxCol(K.F[Math.min(K.n - 1, gxBusca(K.d, s / 20 * K.tot))])); g.save(); traza(k); g.clip(); g.globalAlpha = 0.85; g.fillStyle = lg; g.fillRect(px0, py0, pw, ph);
      const vel = g.createLinearGradient(0, py0, 0, py0 + ph); vel.addColorStop(0, 'rgba(7,12,13,0)'); vel.addColorStop(1, 'rgba(7,12,13,.7)'); g.globalAlpha = 1; g.fillStyle = vel; g.fillRect(px0, py0, pw, ph); g.restore(); } }
  if (fin > 0 && !cal) { g.globalAlpha = Math.max(0, 0.35 * (1 - fin * 3)); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }   // destello al terminar
}
// ---------- la pantalla de compartir ----------
function gxComp(tab) { GX.tab = tab === 'vid' && GX.K ? 'vid' : 'img'; GX.v = 'comp'; gxRepPara(); gxCompPinta(); }
function gxCompPinta() {
  const d = gxDlg(), { K, a } = GX, cu = d.querySelector('.gxCu'), menor = !esAdulto(a), vid = GX.tab === 'vid', est = menor || !K ? 'trazo' : GX.est; gxVidPara(); GX.n++;
  d.querySelector('[data-gx="atras"]').hidden = false; d.querySelector('#gxTit').textContent = gxL('Compartir', 'Share', 'Compartilhar');
  const puedeVid = !!(K && window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
  cu.innerHTML = `<div class="gxTabs" role="tablist"><button role="tab" data-gx="tab" data-v="img" aria-selected="${!vid}">${GX_SVG.img}${gxL('Imagen', 'Image', 'Imagem')}</button><button role="tab" data-gx="tab" data-v="vid" aria-selected="${vid}"${K ? '' : ' disabled'}>${GX_SVG.vid}${gxL('Video', 'Video', 'Vídeo')}</button></div>
    <div class="gxOps">${K && !menor ? `<div><span>${gxL('Estilo', 'Style', 'Estilo')}</span><button data-gx="est" data-v="trazo" aria-pressed="${est === 'trazo'}">${gxL('Solo el trazado', 'Route only', 'Só o traçado')}</button><button data-gx="est" data-v="mapa" aria-pressed="${est === 'mapa'}">${gxL('Con mapa', 'With map', 'Com mapa')}</button></div>` : ''}
      ${vid ? '' : `<div><span>${gxL('Formato', 'Format', 'Formato')}</span><button data-gx="fmt" data-v="post" aria-pressed="${GX.fmt === 'post'}">${gxL('Publicación', 'Post', 'Publicação')}</button><button data-gx="fmt" data-v="hist" aria-pressed="${GX.fmt === 'hist'}">${gxL('Historia', 'Story', 'Story')}</button></div>`}</div>
    <p class="gxAv" id="gxAv" hidden></p>
    <div class="gxPrev"><canvas id="gxCv" width="540" height="${vid || GX.fmt === 'hist' ? 960 : 675}"></canvas><video id="gxVd" hidden controls playsinline loop muted></video></div>
    <div class="gxProg" id="gxPg" hidden><span></span><i><b></b></i></div>
    <div class="gxAcc" id="gxAcc"></div>
    <p class="gxNota">${gxIc('candado')}<span>${vid ? gxL('El video se crea en este teléfono. Ímpetu no lo recibe: solo sale de aquí si tú lo compartes.', 'The video is created on this phone. Ímpetu does not receive it: it only leaves if you share it.', 'O vídeo é criado neste celular. O Ímpetu não o recebe: só sai daqui se você compartilhar.')
      : gxL('La imagen se crea en este teléfono. Ímpetu no la recibe: solo sale de aquí si tú la compartes.', 'The image is created on this phone. Ímpetu does not receive it: it only leaves if you share it.', 'A imagem é criada neste celular. O Ímpetu não a recebe: só sai daqui se você compartilhar.')}
      ${est === 'mapa' ? gxL(' Con mapa se ve por dónde pasaste: piénsalo si empiezas o terminas en tu casa.', ' With the map, people can see where you went: think twice if you start or finish at home.', ' Com mapa dá para ver por onde você passou: pense bem se começa ou termina em casa.') : ''}
      ${menor && K ? gxL(' Con menores de edad, o sin fecha de nacimiento, va sin mapa.', ' For minors, or with no birth date, it comes without a map.', ' Com menores de idade, ou sem data de nascimento, vai sem mapa.') : ''}</span></p>`;
  cu.scrollTop = 0; GX.blob = null;
  if (vid) { gxAcc(puedeVid ? 'crear' : 'nov'); gxPrevia(est, true); } else { gxAcc('espera'); gxPrevia(est, false); }
}
function gxAcc(k) {
  const el = $('#gxAcc'); if (!el) return;
  el.innerHTML = k === 'crear' ? `<button class="gxPri solo" data-gx="crear">${GX_SVG.vid}${gxL('Crear el video', 'Create the video', 'Criar o vídeo')}</button>`
    : k === 'nov' ? `<p class="gxAv" style="grid-column:1/-1;margin:0">${gxL('Este teléfono o navegador no puede crear el video. Puedes compartir la imagen o repetir el recorrido en el mapa.', 'This phone or browser cannot create the video. You can share the image or replay the route on the map.', 'Este celular ou navegador não consegue criar o vídeo. Você pode compartilhar a imagem ou repetir o percurso no mapa.')}</p>`
    : k === 'creando' ? `<button class="gxSec solo" data-gx="tab" data-v="vid">${gxL('Cancelar', 'Cancel', 'Cancelar')}</button>`
    : `<button class="gxPri" data-gx="env"${k === 'espera' ? ' disabled' : ''}>${GX_SVG.comp}${gxL('Compartir', 'Share', 'Compartilhar')}</button><button class="gxSec" data-gx="guardar"${k === 'espera' ? ' disabled' : ''}>${GX_SVG.baja}${gxL('Guardar', 'Save', 'Salvar')}</button>`;
}
const gxAviso = t => { const e = $('#gxAv'); if (e) { e.textContent = t || ''; e.hidden = !t; } };
// dibuja la vista previa: la imagen ya a su tamaño final (1080 de ancho) o el primer cuadro del video (720 × 1280)
async function gxPrevia(est, vid) {
  const n = GX.n, { K, x, a } = GX, cv = $('#gxCv'), W = vid ? 720 : 1080, H = vid ? 1280 : GX.fmt === 'hist' ? 1920 : 1350, o = { K, x, a, est };
  const F = await gxFondo(W, H, o); if (n !== GX.n || !cv.isConnected) return;
  if (est === 'mapa' && !F.conMapa) gxAviso(gxL('No pude cargar el mapa (hace falta internet): va con el trazado.', 'I could not load the map (it needs internet): using the route only.', 'Não consegui carregar o mapa (precisa de internet): vai com o traçado.'));
  cv.width = W; cv.height = H; GX.F = F; GX.o = o; gxCuadro(cv.getContext('2d'), F, o, 1, 0, true);
  if (!vid) { GX.blob = await gxPng(cv); if (n !== GX.n) return; GX.ext = 'png'; gxAcc(GX.blob ? 'listo' : 'espera'); }
}
// el lienzo como archivo PNG; si el navegador tarda en entregarlo, se saca por el otro camino
const gxPng = cv => new Promise(r => { let ya = false; const fin = b => { if (!ya) { ya = true; r(b); } };
  try { cv.toBlob(fin, 'image/png'); } catch { fin(null); }
  setTimeout(() => { if (ya) return; try { const s = atob(cv.toDataURL('image/png').split(',')[1]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); fin(new Blob([u], { type: 'image/png' })); } catch { fin(null); } }, 1200); });
function gxVidPara() { if (GX.vid) { try { GX.vid.cancel(); } catch {} GX.vid = null; } if (GX.url) { URL.revokeObjectURL(GX.url); GX.url = null; } }
// graba el lienzo mientras se dibuja el recorrido: entrada, la ruta que avanza con sus cifras, y el cierre con los promedios
async function gxVidCrea(desde = 0) {
  const n = GX.n, { K, x } = GX, cv = $('#gxCv'), pg = $('#gxPg'); if (!K || !GX.F || !cv || GX.vid) return;
  // MP4 (H.264) primero: es el que aceptan WhatsApp e Instagram; si el teléfono no lo graba, WebM
  const tipos = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].filter(t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } }), tipo = tipos[desde];
  if (!tipo) return gxAcc('nov');
  const g = cv.getContext('2d'), F = GX.F, o = GX.o, dur = Math.max(6, Math.min(12, 5 + K.tot / 1000 * 0.55)) * 1000, T0 = 700, T2 = 2600, total = T0 + dur + T2, partes = [];
  let rec, raf = 0, fin = false, cancelado = false;
  // cuadro a cuadro cuando el navegador lo permite (requestFrame): cada dibujo es un cuadro del video; si no, 30 por segundo
  let flujo, pista; try { flujo = cv.captureStream(0); pista = flujo.getVideoTracks()[0]; if (typeof pista?.requestFrame !== 'function') { pista?.stop(); flujo = cv.captureStream(30); pista = null; }
    rec = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: 6e6 }); } catch { return gxAcc('nov'); }
  const listo = new Promise(ok => { rec.ondataavailable = e => { if (e.data?.size) partes.push(e.data); }; rec.onstop = ok; rec.onerror = ok; });
  GX.vid = { cancel: () => { cancelado = true; cancelAnimationFrame(raf); try { if (rec.state !== 'inactive') rec.stop(); } catch {} } };
  gxAcc('creando'); pg.hidden = false; const txt = pg.querySelector('span'), bar = pg.querySelector('b');
  gxCuadro(g, F, o, 0, 0, false); rec.start(250); pista?.requestFrame(); const t0 = performance.now();
  const sua = v => v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v);
  await new Promise(ok => { const paso = now => { if (cancelado) return ok(); const t = now - t0, f = t < T0 ? 0 : Math.min(1, (t - T0) / dur), e = t > T0 + dur ? Math.min(1, (t - T0 - dur) / 900) : 0;
    gxCuadro(g, F, o, f >= 1 ? 1 : 0.02 * sua(f) + 0.98 * f, e, false); pista?.requestFrame();   // casi lineal: el punto corre más donde se corrió más
    const p = Math.max(0, Math.min(1, t / total)); bar.style.width = (p * 100).toFixed(1) + '%'; txt.textContent = `${gxL('Creando el video', 'Creating the video', 'Criando o vídeo')}… ${Math.round(p * 100)} %`;
    if (t >= total) { fin = true; return ok(); } raf = requestAnimationFrame(paso); }; raf = requestAnimationFrame(paso); });
  try { if (rec.state !== 'inactive') rec.stop(); } catch {} await listo; flujo.getTracks().forEach(t => t.stop());
  if (cancelado || !fin || n !== GX.n) return;
  GX.vid = null; const blob = new Blob(partes, { type: tipo.split(';')[0] }); pg.hidden = true;
  if (blob.size < 2000 && tipos[desde + 1]) return gxVidCrea(/mp4/.test(tipo) ? Math.max(desde + 1, tipos.findIndex(t => /webm/.test(t))) : desde + 1);   // ese formato no grabó nada: se prueba el siguiente
  if (blob.size < 2000) { gxAviso(gxL('El video no se pudo crear en este teléfono. Puedes compartir la imagen.', 'The video could not be created on this phone. You can share the image.', 'Não foi possível criar o vídeo neste celular. Você pode compartilhar a imagem.')); return gxAcc('crear'); }
  GX.blob = blob; GX.ext = /mp4/.test(tipo) ? 'mp4' : 'webm'; GX.url = URL.createObjectURL(blob);
  const vd = $('#gxVd'); vd.src = GX.url; vd.hidden = false; cv.hidden = true; vd.play?.().catch(() => {}); gxAcc('listo');
  $('#gxAcc').insertAdjacentHTML('beforeend', `<button class="gxSec solo" data-gx="tab" data-v="vid" style="min-height:42px;font-weight:600">${gxL('Crear otro', 'Create another', 'Criar outro')}</button>`);
  if (GX.ext === 'webm') gxAviso(gxL('Este teléfono crea el video en formato WebM: algunas apps no lo aceptan. Si no te deja compartirlo, guárdalo o comparte la imagen.', 'This phone creates the video in WebM format: some apps do not accept it. If it will not share, save it or share the image.', 'Este celular cria o vídeo em formato WebM: alguns apps não aceitam. Se não der para compartilhar, salve ou compartilhe a imagem.'));
}
// compartir (hoja del teléfono) o guardar el archivo
async function gxEnvia(comp) {
  const b = GX.blob, x = GX.x; if (!b) return;
  const nom = `impetu-${gxTipo(x.type).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}-${dayKey(x.date)}.${GX.ext}`, f = new File([b], nom, { type: b.type });
  if (comp) { try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f], title: 'Ímpetu', text: `${gxTipo(x.type)} · ${fx(x.km, 2, 'km')}` }); } catch (e) { if (e?.name === 'AbortError') return; } }
  const url = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: url, download: nom }).click(); setTimeout(() => URL.revokeObjectURL(url), 8000);
  if (comp) gxAviso(gxL('Este teléfono no deja compartir el archivo directamente: lo guardé en tus descargas.', 'This phone cannot share the file directly: I saved it to your downloads.', 'Este celular não deixa compartilhar o arquivo diretamente: salvei nos seus downloads.'));
}
