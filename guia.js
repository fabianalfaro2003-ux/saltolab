// ---------- Cómo se hace cada ejercicio: figura animada, pasos, puntos clave, errores comunes y variantes ----------
// La figura se dibuja con cinemática directa (ángulos de cada articulación) y se anima con SMIL entre posturas clave.
// Ángulos en grados. Tronco: desde la vertical, + hacia delante. Muslo y brazo: desde la vertical hacia abajo, + hacia delante.
// Rodilla: flexión (la pierna se dobla hacia atrás). Codo: flexión (el antebrazo va hacia delante). pf: punta del pie hacia abajo.
const EJ_L = { tr: 30, cu: 9, mu: 22, pi: 22, pie: 8, br: 14, an: 13 };
const EJ_SUELO = 112;
const ejRad = g => g * Math.PI / 180;
// posición de cada articulación para una postura
function ejPose(p) {
  const q = { tr: 0, hd: 0, t1: 0, k1: 0, f1: 0, t2: 0, k2: 0, f2: 0, u1: 8, e1: 12, u2: -6, e2: 12, up: 0, dx: 0, ...p }, L = EJ_L;
  const v = (a, l) => [Math.sin(ejRad(a)) * l, Math.cos(ejRad(a)) * l], sm = (A, d) => [A[0] + d[0], A[1] + d[1]];
  const P = [0, 0];
  const tv = [Math.sin(ejRad(q.tr)) * L.tr, -Math.cos(ejRad(q.tr)) * L.tr], S2 = sm(P, tv);
  const H = sm(S2, [Math.sin(ejRad(q.tr + q.hd)) * (L.cu + 2), -Math.cos(ejRad(q.tr + q.hd)) * (L.cu + 2)]);
  const pierna = (t, k, f) => { const K = sm(P, v(t, L.mu)), A = sm(K, v(t - k, L.pi)), T = sm(A, v(90 - f, L.pie)); return [K, A, T]; };
  const brazo = (u, e) => { const E = sm(S2, v(u, L.br)), W = sm(E, v(u + e, L.an)); return [E, W]; };
  const [K1, A1, T1] = pierna(q.t1, q.k1, q.f1), [E1, W1] = brazo(q.u1, q.e1), [E2, W2] = brazo(q.u2, q.e2);
  // ik2: el tobillo de atrás va a un punto fijo respecto al tobillo de delante (pie sobre un banco)
  if (q.ik2) { const X = A1[0] + q.ik2[0], Y = A1[1] + q.ik2[1], d = Math.min(Math.hypot(X, Y), L.mu + L.pi - .1), a0 = Math.atan2(X, Y) * 180 / Math.PI;
    const al = Math.acos(Math.max(-1, Math.min(1, (L.mu * L.mu + d * d - L.pi * L.pi) / (2 * L.mu * d)))) * 180 / Math.PI;
    const op = [a0 + al, a0 - al].map(t => { const K = v(t, L.mu), s = Math.atan2(X - K[0], Y - K[1]) * 180 / Math.PI; return { t, k: t - s, y: K[1] }; }).sort((a, b) => b.y - a.y)[0];
    q.t2 = op.t; q.k2 = op.k; }
  const [K2, A2, T2] = pierna(q.t2, q.k2, q.f2);
  let J = { P, S: S2, H, K1, A1, T1, K2, A2, T2, E1, W1, E2, W2 };
  // dos apoyos: se gira todo el cuerpo alrededor del primero para que el segundo quede a la altura pedida
  if (q.c) { const [a, b, alto = 0] = q.c, A = J[a], B = J[b], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy);
    const obj = Math.asin(Math.max(-1, Math.min(1, -alto / d))), ang = Math.atan2(dy, dx), rot = (dx >= 0 ? obj : Math.PI - obj) - ang, c = Math.cos(rot), s = Math.sin(rot);
    J = Object.fromEntries(Object.entries(J).map(([k, [x, y]]) => [k, [A[0] + (x - A[0]) * c - (y - A[1]) * s, A[1] + (x - A[0]) * s + (y - A[1]) * c]])); }
  // al suelo: el punto más bajo toca el suelo (o el cajón, g), salvo que esté en el aire (up); o una articulación fija (an)
  let ox, oy;
  if (q.an) { const [j, x, y] = q.an; ox = x - J[j][0]; oy = y - J[j][1]; }
  else { const pts = Object.entries(J).filter(([k]) => k !== 'H').map(([, p]) => p), maxY = Math.max(...pts.map(p => p[1]));
    oy = EJ_SUELO - (q.g || 0) - q.up - maxY; const ref = J[q.ref || 'A1']; ox = 60 + q.dx - ref[0]; }
  return Object.fromEntries(Object.entries(J).map(([k, [x, y]]) => [k, [Math.round((x + ox) * 10) / 10, Math.round((y + oy) * 10) / 10]]));
}
// el pie de referencia se ancla en el primer fotograma para que los pies no resbalen
function ejFrames(A) {
  const P0 = ejPose(A.k[0]), base = P0[A.ref || 'A1'];
  return A.k.map((p, i) => { let F;
    if (i === 0 || p.an || p.libre) F = i ? ejPose(p) : { ...P0 };
    else { const J = ejPose({ ref: A.ref, ...p }), r = J[A.ref || 'A1'], dx = p.dx != null ? 0 : base[0] - r[0];
      F = Object.fromEntries(Object.entries(J).map(([k, [x, y]]) => [k, [Math.round((x + dx) * 10) / 10, y]])); }
    if (p.ra != null) F.ra = p.ra; return F; });
}
const ejD = (...p) => 'M' + p.map(([x, y]) => `${x} ${y}`).join('L');
// elementos de la figura en un fotograma: [atributo, valor] por pieza
function ejPiezas(J, pr) {
  const o = {
    p2: ejD(J.P, J.K2, J.A2, J.T2), b2: ejD(J.S, J.E2, J.W2), tr: ejD(J.P, J.S), p1: ejD(J.P, J.K1, J.A1, J.T1), b1: ejD(J.S, J.E1, J.W1), hx: J.H[0], hy: J.H[1] };
  const w = J.W1, w2 = J.W2;
  if (pr === 'bar') { o.px = (w[0] + w2[0]) / 2; o.py = (w[1] + w2[1]) / 2; }
  else if (pr === 'barE') { o.px = J.S[0] - 2; o.py = J.S[1] + 1; }
  else if (pr === 'mb' || pr === 'kb') { o.px = (w[0] + w2[0]) / 2 + 3; o.py = (w[1] + w2[1]) / 2 - 2; }
  else if (pr === 'db') { o.d1 = ejD([w[0] - 5, w[1]], [w[0] + 5, w[1]]); o.d2 = ejD([w2[0] - 5, w2[1]], [w2[0] + 5, w2[1]]); }
  else if (pr === 'barF') { o.px = J.S[0] + 5; o.py = J.S[1] + 2; }
  else if (pr === 'barP') { o.px = J.P[0] + 1; o.py = J.P[1] - 6; }
  else if (pr === 'pl') { const [ax, ay] = J.A1, [tx, ty] = J.T1, l = Math.hypot(tx - ax, ty - ay) || 1, ux = (tx - ax) / l, uy = (ty - ay) / l;
    o.d1 = ejD([Math.round((ax - ux * 6) * 10) / 10, Math.round((ay - uy * 6) * 10) / 10], [Math.round((tx + ux * 8) * 10) / 10, Math.round((ty + uy * 8) * 10) / 10]); }
  else if (pr === 'ban') o.d1 = ejD(J.A1, w); else if (pr === 'banR') o.d1 = ejD(J.K1, J.K2);   // banda elástica: del pie a la mano, o de rodilla a rodilla
  // raqueta o bate en la mano 1, en la línea del antebrazo girada «ra» grados (+ = hacia delante)
  else if (pr === 'raq' || pr === 'bate') { const [ex, ey] = J.E1, l = Math.hypot(w[0] - ex, w[1] - ey) || 1, g = ejRad(J.ra || 0), ux0 = (w[0] - ex) / l, uy0 = (w[1] - ey) / l;
    const ux = ux0 * Math.cos(g) + uy0 * Math.sin(g), uy = -ux0 * Math.sin(g) + uy0 * Math.cos(g), r = n => Math.round(n * 10) / 10, at = (d, s = 0) => [r(w[0] + ux * d - uy * s), r(w[1] + uy * d + ux * s)];
    o.d1 = pr === 'bate' ? ejD(w, at(24)) : ejD(w, at(7), ...[...Array(11).keys()].map(i => { const t = i / 10 * 2 * Math.PI; return at(13 - 6 * Math.cos(t), 4.5 * Math.sin(t)); })); }
  return o;
}
// escenario fijo: cajón, banco, barra, escalón, pared, valla, cuesta, conos, escalera, rodillo
const EJ_ESC = {
  cajon: '<rect x="76" y="90" width="34" height="22" rx="2" class="eaP"/>', banco: '<rect x="20" y="96" width="34" height="6" rx="2" class="eaP"/><path d="M24 102V112M50 102V112" class="eaL"/>',
  bancoD: '<rect x="70" y="96" width="40" height="6" rx="2" class="eaP"/><path d="M74 102V112M106 102V112" class="eaL"/>',
  bancoE: '<rect x="30" y="86" width="60" height="7" rx="2" class="eaP"/><path d="M36 93V112M84 93V112" class="eaL"/>',
  barra: '<path d="M30 14H110" class="eaL" stroke-width="3"/>', barraB: '<path d="M30 58H110" class="eaL" stroke-width="3"/><path d="M34 58V112M106 58V112" class="eaL"/>',
  escalon: '<rect x="44" y="104" width="34" height="8" rx="1" class="eaP"/>', pared: '<rect x="104" y="30" width="8" height="82" class="eaP"/>',
  cajonI: '<rect x="14" y="88" width="34" height="24" rx="2" class="eaP"/>', valla: '<path d="M64 112V96H80V112" class="eaL"/>',
  rodillo: '<circle cx="62" cy="106" r="6" class="eaP"/>', escalera: '<path d="M20 112H120" class="eaL" stroke-width="3" stroke-dasharray="2 14"/>',
  conos: '<path d="M18 112l4-8 4 8zM114 112l4-8 4 8z" class="eaC"/>', bici: '<circle cx="34" cy="98" r="14" class="eaL" fill="none"/><circle cx="92" cy="98" r="14" class="eaL" fill="none"/><path d="M34 98L56 72L62 98L92 98M56 72H82L92 98M80 66L84 72" class="eaL" fill="none"/>',
  cuesta: '' };
// posturas base
const EJ_DE_PIE = { u1: 6, e1: 14, u2: -4, e2: 14 };
const ejCarrera = (lean = 8, amp = 1) => [
  { tr: lean, t1: 45 * amp, k1: 70 * amp, t2: -25 * amp, k2: 30 * amp, f2: 30, u1: -35 * amp, e1: 80, u2: 35 * amp, e2: 80, up: 2 },
  { tr: lean, t1: 10 * amp, k1: 20, t2: -5 * amp, k2: 100 * amp, f1: 10, u1: 5, e1: 80, u2: -5, e2: 80 },
  { tr: lean, t1: -25 * amp, k1: 30 * amp, f1: 30, t2: 45 * amp, k2: 70 * amp, u1: 35 * amp, e1: 80, u2: -35 * amp, e2: 80, up: 2 },
  { tr: lean, t1: -5 * amp, k1: 100 * amp, t2: 10 * amp, k2: 20, f2: 10, u1: -5, e1: 80, u2: 5, e2: 80 }];
// animaciones: k = posturas clave, d = segundos por ciclo, pr = material que se mueve con el cuerpo, esc = escenario, ref = articulación fija
const EJ_ANIM = {
  sentadilla: { d: 2.6, k: [EJ_DE_PIE, { tr: 38, t1: 98, k1: 124, t2: 98, k2: 124, u1: 82, e1: 0, u2: 78, e2: 0 }] },
  goblet: { d: 2.8, pr: 'kb', k: [{ u1: 20, e1: 140, u2: 18, e2: 140 }, { tr: 30, t1: 98, k1: 124, t2: 98, k2: 124, u1: 40, e1: 110, u2: 38, e2: 110 }] },
  trasera: { d: 2.8, pr: 'barE', k: [{ u1: -30, e1: 150, u2: -34, e2: 150 }, { tr: 42, t1: 96, k1: 122, t2: 96, k2: 122, u1: -10, e1: 150, u2: -14, e2: 150 }] },
  zancada: { d: 3, k: [EJ_DE_PIE, { tr: 4, t1: 82, k1: 84, t2: -16, k2: 78, f2: 62, u1: 0, e1: 10, u2: 0, e2: 10 }] },
  bulgara: { d: 3, esc: 'banco', k: [{ t1: 22, k1: 20, ik2: [-24, -18], f2: 180 }, { tr: 8, t1: 84, k1: 84, ik2: [-24, -18], f2: 180, u1: 0, e1: 10, u2: 0, e2: 10 }] },
  bisagra: { d: 3, pr: 'db', k: [{ u1: 0, e1: 0, u2: -2, e2: 0 }, { tr: 72, t1: 8, k1: 22, t2: 8, k2: 22, u1: 0, e1: 0, u2: -2, e2: 0 }] },
  bisagraB: { d: 3, pr: 'bar', k: [{ u1: 2, e1: 0, u2: 0, e2: 0 }, { tr: 72, t1: 8, k1: 22, t2: 8, k2: 22, u1: 2, e1: 0, u2: 0, e2: 0 }] },
  puente: { d: 2.6, ref: 'S', k: [{ tr: -90, t1: 132, k1: 112, f1: 0, t2: 134, k2: 114, u1: -90, e1: 0, u2: -92, e2: 0, c: ['S', 'A1'] },
    { tr: -112, hd: 20, t1: 108, k1: 100, t2: 110, k2: 102, u1: -90, e1: 0, u2: -92, e2: 0, c: ['S', 'A1'] }] },
  puente1: { d: 2.6, ref: 'S', k: [{ tr: -90, t1: 132, k1: 112, t2: 150, k2: 0, u1: -90, e1: 0, u2: -92, e2: 0, c: ['S', 'A1'] },
    { tr: -112, hd: 20, t1: 108, k1: 100, t2: 112, k2: 0, u1: -90, e1: 0, u2: -92, e2: 0, c: ['S', 'A1'] }] },
  flexion: { d: 2.4, ref: 'T1', k: [{ tr: 74, t1: -74, t2: -74, f1: 60, f2: 60, u1: 0, e1: 0, u2: 2, e2: 0, c: ['T1', 'W1'] },
    { tr: 84, t1: -84, t2: -84, f1: 60, f2: 60, u1: -62, e1: 64, u2: -60, e2: 64, c: ['T1', 'W1'] }] },
  plancha: { d: 3, ref: 'T1', k: [{ tr: 88, t1: -88, t2: -88, f1: 64, f2: 64, u1: 0, e1: 90, u2: 2, e2: 90, c: ['T1', 'E1'] },
    { tr: 86, t1: -86, t2: -86, f1: 64, f2: 64, u1: 0, e1: 90, u2: 2, e2: 90, c: ['T1', 'E1'] }] },
  planchaL: { d: 3, ref: 'A1', k: [{ tr: 70, t1: -70, t2: -70, u1: 0, e1: 90, u2: 160, e2: 0, c: ['A1', 'E1'], hd: -10 },
    { tr: 76, t1: -62, t2: -62, u1: 0, e1: 90, u2: 160, e2: 0, c: ['A1', 'E1'], hd: -10 }] },
  copenhagen: { d: 3, esc: 'bancoD', k: [{ tr: -84, t1: 76, t2: 76, u1: 0, e1: 90, u2: 160, e2: 0, f1: 0, f2: 0, c: ['E1', 'A1', 16], an: ['E1', 18, 111] },
    { tr: -79, t1: 79, t2: 79, u1: 0, e1: 90, u2: 160, e2: 0, f1: 0, f2: 0, c: ['E1', 'A1', 16], an: ['E1', 18, 111] }] },
  remo: { d: 2.6, pr: 'db', esc: 'bancoD', k: [{ tr: 80, t1: 6, k1: 20, t2: 10, k2: 20, u1: 0, e1: 0, u2: 30, e2: -30 }, { tr: 80, t1: 6, k1: 20, t2: 10, k2: 20, u1: -55, e1: 55, u2: 30, e2: -30 }] },
  remoI: { d: 2.6, ref: 'A1', esc: 'barraB', k: [{ tr: -62, t1: 62, t2: 62, f1: -30, f2: -30, u1: 152, e1: 0, u2: 150, e2: 0, c: ['A1', 'W1', 54], an: ['A1', 112, 112] },
    { tr: -78, t1: 78, t2: 78, f1: -30, f2: -30, u1: 78, e1: 92, u2: 76, e2: 92, c: ['A1', 'W1', 54], an: ['A1', 112, 112] }] },
  press: { d: 2.6, pr: 'db', k: [{ u1: 28, e1: 148, u2: 26, e2: 148 }, { u1: 176, e1: 4, u2: 174, e2: 4 }] },
  banca: { d: 2.6, pr: 'bar', esc: 'bancoE', ref: 'P', k: [{ tr: -90, t1: 50, k1: 70, t2: 52, k2: 70, u1: -10, e1: 190, u2: -12, e2: 190, an: ['P', 70, 83] },
    { tr: -90, t1: 50, k1: 70, t2: 52, k2: 70, u1: 180, e1: 0, u2: 178, e2: 0, an: ['P', 70, 83] }] },
  dominada: { d: 2.8, esc: 'barra', k: [{ u1: 178, e1: 0, u2: 176, e2: 0, t1: 8, k1: 30, t2: 4, k2: 30, an: ['W1', 70, 15] },
    { u1: 205, e1: 130, u2: 203, e2: 130, t1: 8, k1: 30, t2: 4, k2: 30, an: ['W1', 70, 15] }] },
  nordico: { d: 3.4, ref: 'K1', k: [{ tr: 0, t1: 0, t2: 0, k1: 90, k2: 90, f1: 180, f2: 180, u1: 20, e1: 90, u2: 18, e2: 90, c: ['K1', 'A1'] },
    { tr: 62, t1: -62, t2: -62, k1: 28, k2: 28, f1: 180, f2: 180, u1: 60, e1: 30, u2: 58, e2: 30, c: ['K1', 'A1'] }] },
  talones: { d: 2, esc: 'escalon', k: [{ f1: 0, f2: 0 }, { f1: 42, f2: 42 }] },
  salto: { d: 2.2, k: [EJ_DE_PIE, { tr: 30, t1: 70, k1: 100, t2: 70, k2: 100, u1: -40, e1: 10, u2: -44, e2: 10 }, { tr: 2, f1: 45, f2: 45, u1: 168, e1: 4, u2: 165, e2: 4, up: 34 },
    { tr: 22, t1: 54, k1: 74, t2: 54, k2: 74, u1: 50, e1: 10, u2: 46, e2: 10 }] },
  saltoDb: { d: 2.2, pr: 'db', k: [{ u1: 0, e1: 0, u2: -2, e2: 0 }, { tr: 30, t1: 70, k1: 100, t2: 70, k2: 100, u1: 0, e1: 0, u2: -2, e2: 0 }, { tr: 2, f1: 45, f2: 45, u1: 0, e1: 0, u2: -2, e2: 0, up: 26 },
    { tr: 22, t1: 54, k1: 74, t2: 54, k2: 74, u1: 0, e1: 0, u2: -2, e2: 0 }] },
  saltoBarra: { d: 2.2, pr: 'barE', k: [{ u1: -30, e1: 150, u2: -34, e2: 150 }, { tr: 26, t1: 62, k1: 90, t2: 62, k2: 90, u1: -20, e1: 150, u2: -24, e2: 150 },
    { tr: 4, f1: 45, f2: 45, u1: -30, e1: 150, u2: -34, e2: 150, up: 22 }, { tr: 20, t1: 50, k1: 70, t2: 50, k2: 70, u1: -24, e1: 150, u2: -28, e2: 150 }] },
  cajon: { d: 2.8, esc: 'cajon', k: [{ dx: 0 }, { tr: 30, t1: 70, k1: 100, t2: 70, k2: 100, u1: -40, e1: 10, u2: -44, e2: 10, dx: 0 },
    { tr: 10, t1: 60, k1: 90, t2: 60, k2: 90, u1: 150, e1: 10, u2: 146, e2: 10, up: 30, dx: 22 }, { tr: 24, t1: 60, k1: 80, t2: 60, k2: 80, u1: 50, e1: 10, u2: 46, e2: 10, g: 22, dx: 34 }] },
  horizontal: { d: 2.6, k: [{ dx: -20 }, { tr: 40, t1: 70, k1: 100, t2: 70, k2: 100, u1: -50, e1: 10, u2: -54, e2: 10, dx: -20 },
    { tr: 30, t1: 60, k1: 60, t2: 60, k2: 60, f1: 20, f2: 20, u1: 120, e1: 10, u2: 116, e2: 10, up: 18, dx: 8 }, { tr: 34, t1: 84, k1: 100, t2: 84, k2: 100, u1: 70, e1: 10, u2: 66, e2: 10, dx: 34 }] },
  drop: { d: 2.6, esc: 'cajonI', k: [{ g: 24, dx: -30 }, { g: 24, dx: -10, t1: 30, k1: 30, up: 6 }, { tr: 16, t1: 34, k1: 54, t2: 34, k2: 54, u1: -30, e1: 10, u2: -34, e2: 10, dx: 4 },
    { f1: 45, f2: 45, u1: 168, e1: 4, u2: 165, e2: 4, up: 30, dx: 6 }] },
  aterrizaje: { d: 3, esc: 'cajonI', k: [{ g: 24, dx: -30 }, { g: 24, dx: -10, t1: 30, k1: 30, up: 6 }, { tr: 28, t1: 66, k1: 96, t2: 66, k2: 96, u1: 60, e1: 10, u2: 56, e2: 10, dx: 4 },
    { tr: 28, t1: 66, k1: 96, t2: 66, k2: 96, u1: 60, e1: 10, u2: 56, e2: 10, dx: 4 }] },
  vallas: { d: 1.6, esc: 'valla', k: [{ dx: -24, tr: 14, t1: 30, k1: 50, t2: 30, k2: 50, u1: -30, e1: 60, u2: -34, e2: 60 },
    { dx: 6, tr: 6, t1: 70, k1: 110, t2: 70, k2: 110, f1: 30, f2: 30, u1: 60, e1: 60, u2: 56, e2: 60, up: 22 }, { dx: 40, tr: 14, t1: 30, k1: 50, t2: 30, k2: 50, u1: -30, e1: 60, u2: -34, e2: 60 }] },
  saltitos: { d: .9, k: [{ f1: 10, f2: 10, u1: 10, e1: 70, u2: 6, e2: 70 }, { f1: 45, f2: 45, u1: 10, e1: 70, u2: 6, e2: 70, up: 8 }] },
  comba: { d: .9, k: [{ f1: 10, f2: 10, u1: 18, e1: 50, u2: 14, e2: 50 }, { f1: 45, f2: 45, u1: 18, e1: 50, u2: 14, e2: 50, up: 9 }], cuerda: 1 },
  pierna1: { d: 1.2, k: [{ t2: 60, k2: 90, f1: 10, u1: 10, e1: 70, u2: -10, e2: 70 }, { t2: 40, k2: 80, f1: 45, u1: 30, e1: 70, u2: -30, e2: 70, up: 10, dx: 14 }] },
  lateral: { d: 1.4, k: [{ t2: 60, k2: 90, f1: 10, u1: 50, e1: 0, u2: -40, e2: 0 }, { t2: 60, k2: 90, f1: 45, u1: 70, e1: 0, u2: -50, e2: 0, up: 12 }] },
  skipping: { d: .8, ref: 'P', k: [{ tr: 4, t1: 90, k1: 95, f1: 20, t2: 0, k2: 4, f2: 40, u1: -30, e1: 85, u2: 40, e2: 85 },
    { tr: 4, t2: 90, k2: 95, f2: 20, t1: 0, k1: 4, f1: 40, u2: -30, e2: 85, u1: 40, e1: 85 }] },
  talonesG: { d: .8, ref: 'P', k: [{ tr: 6, t1: -6, k1: 150, f1: 20, t2: 2, k2: 6, f2: 40, u1: -30, e1: 85, u2: 30, e2: 85 },
    { tr: 6, t2: -6, k2: 150, f2: 20, t1: 2, k1: 6, f1: 40, u2: -30, e2: 85, u1: 30, e1: 85 }] },
  trote: { d: 1, ref: 'P', k: ejCarrera(6, .7) },
  carrera: { d: .7, ref: 'P', k: ejCarrera(10, 1) },
  sprint: { d: .55, ref: 'P', k: ejCarrera(16, 1.15) },
  arrancada: { d: 1.8, k: [{ tr: 50, t1: 60, k1: 80, t2: -20, k2: 30, f2: 40, u1: -40, e1: 60, u2: 40, e2: 60, dx: -30 }, { tr: 42, t1: 70, k1: 100, t2: -40, k2: 10, f2: 50, u1: 40, e1: 80, u2: -50, e2: 80, dx: -12, up: 3 },
    { tr: 34, t2: 70, k2: 100, t1: -40, k1: 10, f1: 50, u2: 40, e2: 80, u1: -50, e1: 80, dx: 10, up: 3 }, { tr: 26, t1: 70, k1: 100, t2: -40, k2: 10, f2: 50, u1: 40, e1: 80, u2: -50, e2: 80, dx: 34, up: 3 }] },
  cuesta: { d: .7, ref: 'P', k: ejCarrera(24, 1.05), cuesta: 1 },
  balanceo: { d: 1.8, k: [{ t2: -30, k2: 6, u1: 40, e1: 20, u2: -40, e2: 20, f1: 10 }, { t2: 74, k2: 6, u1: -40, e1: 20, u2: 40, e2: 20, f1: 10 }] },
  zancadaGiro: { d: 2.4, k: [EJ_DE_PIE, { tr: 6, t1: 84, k1: 84, t2: -16, k2: 80, f2: 62, u1: 90, e1: 80, u2: 60, e2: 100, hd: -10 }] },
  rodillaArriba: { d: 1.6, k: [{ f1: 10, u1: 10, e1: 30, u2: -10, e2: 30 }, { t2: 96, k2: 100, f1: 10, u1: 30, e1: 30, u2: -20, e2: 30 }] },
  equilibrio: { d: 3.2, k: [{ t2: 40, k2: 80, u1: 80, e1: 0, u2: 70, e2: 0, f1: 0 }, { tr: 4, t2: 46, k2: 84, u1: 76, e1: 0, u2: 74, e2: 0, f1: 0 }] },
  medicinal: { d: 2.4, pr: 'mb', k: [{ tr: 34, t1: 74, k1: 104, t2: 74, k2: 104, u1: 30, e1: 20, u2: 28, e2: 20 }, { tr: 0, f1: 40, f2: 40, u1: 140, e1: 10, u2: 138, e2: 10, up: 4 },
    { tr: 10, t1: 20, k1: 20, t2: 20, k2: 20, u1: 100, e1: 0, u2: 98, e2: 0 }], bola: [null, null, [118, 30]] },
  cargada: { d: 2.4, pr: 'bar', k: [{ tr: 40, t1: 20, k1: 34, t2: 20, k2: 34, u1: 0, e1: 0, u2: -2, e2: 0 }, { tr: -4, f1: 40, f2: 40, u1: -6, e1: 20, u2: -8, e2: 20, up: 2 },
    { tr: 14, t1: 70, k1: 90, t2: 70, k2: 90, u1: 70, e1: 150, u2: 68, e2: 150 }, { tr: 2, u1: 70, e1: 150, u2: 68, e2: 150 }] },
  granjero: { d: 1.2, pr: 'db', ref: 'P', k: [{ t1: 22, k1: 10, t2: -16, k2: 10, f2: 20, u1: 0, e1: 0, u2: 0, e2: 0 }, { t1: 0, k1: 6, t2: 0, k2: 30, u1: 0, e1: 0, u2: 0, e2: 0 },
    { t2: 22, k2: 10, t1: -16, k1: 10, f1: 20, u1: 0, e1: 0, u2: 0, e2: 0 }, { t2: 0, k2: 6, t1: 0, k1: 30, u1: 0, e1: 0, u2: 0, e2: 0 }] },
  tobillo: { d: 2.6, esc: 'pared', k: [{ t1: 40, k1: 44, t2: -10, k2: 96, f2: 90, tr: 6, u1: 70, e1: 10, u2: 66, e2: 10, dx: 30 }, { t1: 46, k1: 72, t2: -10, k2: 96, f2: 90, tr: 10, u1: 70, e1: 10, u2: 66, e2: 10, dx: 30 }] },
  rodillo: { d: 3, esc: 'rodillo', ref: 'E1', k: [{ tr: -86, t1: 92, k1: 0, t2: 92, k2: 0, u1: -20, e1: -60, u2: -22, e2: -60, an: ['K1', 64, 99] },
    { tr: -86, t1: 92, k1: 0, t2: 92, k2: 0, u1: -20, e1: -60, u2: -22, e2: -60, an: ['K1', 82, 99] }] },
  bici: { d: 1, esc: 'bici', ref: 'P', k: [{ tr: 50, t1: 70, k1: 110, t2: 30, k2: 40, u1: 60, e1: 20, u2: 58, e2: 20, an: ['P', 56, 70] },
    { tr: 50, t1: 50, k1: 50, t2: 50, k2: 100, u1: 60, e1: 20, u2: 58, e2: 20, an: ['P', 56, 70] }, { tr: 50, t1: 30, k1: 40, t2: 70, k2: 110, u1: 60, e1: 20, u2: 58, e2: 20, an: ['P', 56, 70] },
    { tr: 50, t1: 50, k1: 100, t2: 50, k2: 50, u1: 60, e1: 20, u2: 58, e2: 20, an: ['P', 56, 70] }] },
  estira: { d: 4, k: [{ t2: -6, k2: 150, u2: -20, e2: -40, u1: 6, e1: 10, f1: 0 }, { tr: 4, t2: -14, k2: 154, u2: -26, e2: -40, u1: 70, e1: 0, f1: 0 }] },
  cuadrupedia: { d: 3.4, ref: 'K1', k: [{ tr: 90, t1: 0, k1: 90, t2: 0, k2: 90, f1: 180, f2: 180, u1: 0, e1: 0, u2: 0, e2: 0, c: ['K1', 'W1'] },
    { tr: 104, t1: 42, k1: 132, t2: 42, k2: 132, f1: 180, f2: 180, u1: 62, e1: 0, u2: 60, e2: 0, c: ['K1', 'W1'] }] },
  oso: { d: 1.4, ref: 'W1', k: [{ tr: 70, t1: -10, k1: 70, t2: 10, k2: 90, f1: 30, f2: 30, u1: -10, e1: 0, u2: 10, e2: 0, c: ['T1', 'W1'], dx: 0 },
    { tr: 70, t1: 10, k1: 90, t2: -10, k2: 70, f1: 30, f2: 30, u1: 10, e1: 0, u2: -10, e2: 0, c: ['T1', 'W1'], dx: 8 }] },
  sombra: { d: 1.2, k: [{ tr: 8, t1: 20, k1: 20, t2: -16, k2: 20, f2: 20, u1: 60, e1: 120, u2: 70, e2: 130 }, { tr: 14, t1: 24, k1: 30, t2: -16, k2: 20, f2: 20, u1: 88, e1: 4, u2: 70, e2: 130 },
    { tr: 8, t1: 20, k1: 20, t2: -16, k2: 20, f2: 20, u1: 60, e1: 120, u2: 70, e2: 130 }, { tr: 16, t1: 24, k1: 30, t2: -16, k2: 20, f2: 20, u1: 60, e1: 120, u2: 90, e2: 4 }] },
  hombroBanda: { d: 2.2, k: [{ u1: 20, e1: 90, u2: 20, e2: 90 }, { u1: 175, e1: 0, u2: 172, e2: 0 }, { u1: 200, e1: 0, u2: 197, e2: 0 }] }
};
// qué animación tiene cada ejercicio
const EJ_ANIM_DE = {
  'Sentadilla con peso corporal': 'sentadilla', 'Sentadilla goblet': 'goblet', 'Sentadilla trasera': 'trasera', 'Sentadilla': 'trasera', 'Contraste: sentadilla + saltos al cajón': 'trasera',
  'Zancada hacia atrás': 'zancada', 'Zancada búlgara': 'bulgara', 'Sentadilla búlgara con peso corporal': 'bulgara', 'Peso muerto rumano': 'bisagraB', 'Peso muerto rumano con mancuernas': 'bisagra',
  'Puente de glúteos': 'puente', 'Puente de glúteos a una pierna': 'puente1', 'Activación de glúteos y tronco': 'puente', 'Flexiones': 'flexion', 'Plancha': 'plancha', 'Plancha lateral': 'planchaL',
  'Copenhagen': 'copenhagen', 'Remo con mancuerna': 'remo', 'Remo invertido': 'remoI', 'Press militar con mancuernas': 'press', 'Press de banca': 'banca', 'Dominadas': 'dominada',
  'Nórdico': 'nordico', 'Elevación de talones': 'talones', 'Sentadilla con salto': 'salto', 'Saltos de activación': 'salto', 'Salto con mancuernas': 'saltoDb', 'Sentadilla con salto con barra': 'saltoBarra',
  'Saltos al cajón': 'cajon', 'Salto horizontal': 'horizontal', 'Drop jump': 'drop', 'Aterrizaje pegado': 'aterrizaje', 'Saltos de vallas bajas': 'vallas', 'Saltitos de tobillo': 'saltitos',
  'Saltos a la comba': 'comba', 'Salto a una pierna hacia delante': 'pierna1', 'Saltos laterales a una pierna': 'lateral', 'Skipping A': 'skipping', 'Técnica de carrera': 'skipping',
  'Talones al glúteo': 'talonesG', 'Trote suave': 'trote', 'Carrera continua': 'trote', 'Trote y estiramientos suaves': 'estira', 'Progresivos': 'carrera', 'Aceleraciones progresivas': 'carrera',
  'Intervalos 15-15': 'carrera', 'Intervalos 4 × 4': 'carrera', 'Series de tolerancia': 'sprint', 'Series de producción': 'sprint', 'Repetición de sprints': 'sprint', 'Sprint lanzado': 'sprint',
  'Aceleraciones desde parado': 'arrancada', 'Salidas de reacción': 'arrancada', 'Sprint resistido en cuesta': 'cuesta', 'Movilidad dinámica': 'balanceo', 'Equilibrio a una pierna': 'equilibrio',
  'Lanzamiento de balón medicinal': 'medicinal', 'Cargada colgante': 'cargada', 'Paseo del granjero': 'granjero', 'Movilidad de tobillo y cadera': 'tobillo', 'Rodillo de espuma': 'rodillo',
  'Bicicleta o remo suave': 'bici', 'Movilidad y respiración': 'cuadrupedia', 'Zancada con giro de tronco': 'zancadaGiro', 'Movilidad en desplazamiento (FIFA 11+)': 'rodillaArriba',
  'Juego de animales': 'oso', 'Escalera de coordinación': 'skipping', 'Sombra de boxeo': 'sombra', 'Movilidad de hombros con banda': 'hombroBanda', 'Saltos de vallas': 'vallas',
  'Cambios de dirección 5-0-5': 'arrancada', 'Carrera con cambios de dirección': 'carrera' };
// caja del escenario (x1, y1, x2, y2) para encuadrar la figura
const EJ_ESC_BOX = { cajon: [76, 90, 110, 112], banco: [20, 96, 54, 112], bancoD: [70, 96, 110, 112], bancoE: [30, 86, 90, 112], barra: [30, 12, 110, 16], barraB: [30, 56, 110, 112],
  escalon: [44, 104, 78, 112], pared: [104, 30, 112, 112], cajonI: [14, 88, 48, 112], valla: [64, 96, 80, 112], rodillo: [56, 100, 68, 112], bici: [20, 66, 106, 112] };
// ejercicios de gimnasio añadidos
Object.assign(EJ_ESC, {
  prensa: '<path d="M8 78L42 100" class="eaL" stroke-width="5"/><path d="M36 100L48 112M46 100L38 112" class="eaL"/><path d="M52 100L118 50" class="eaL" stroke-dasharray="3 4"/>',
  bancoI: '<path d="M22 66L46 102" class="eaL" stroke-width="5"/><rect x="44" y="98" width="22" height="6" rx="2" class="eaP"/><path d="M50 104V112M60 104V112" class="eaL"/>',
  paralelas: '<path d="M44 62H96" class="eaL" stroke-width="3"/><path d="M50 62V112M90 62V112" class="eaL"/>',
  asiento: '<rect x="40" y="94" width="30" height="6" rx="2" class="eaP"/><path d="M55 100V112" class="eaL"/>',
  polea: '<rect x="112" y="24" width="6" height="88" class="eaP"/>',
  pared2: '<rect x="18" y="30" width="8" height="82" class="eaP"/>' });
Object.assign(EJ_ESC_BOX, { prensa: [8, 50, 118, 112], bancoI: [22, 66, 66, 112], paralelas: [44, 62, 96, 112], asiento: [40, 94, 70, 112], polea: [112, 24, 118, 112], pared2: [18, 30, 26, 112] });
Object.assign(EJ_ANIM, {
  frontal: { d: 2.8, pr: 'barF', k: [{ u1: 60, e1: 150, u2: 56, e2: 150 }, { tr: 24, t1: 104, k1: 128, t2: 104, k2: 128, u1: 84, e1: 150, u2: 80, e2: 150 }] },
  pesoMuerto: { d: 3, pr: 'bar', k: [{ tr: 64, t1: 84, k1: 108, t2: 84, k2: 108, u1: 0, e1: 0, u2: -2, e2: 0 }, { u1: 0, e1: 0, u2: -2, e2: 0 }] },
  subida: { d: 2.8, esc: 'cajon', k: [{ tr: 14, t1: 86, k1: 106, t2: -8, k2: 4, f2: 20, u1: 10, e1: 10, u2: -10, e2: 10, an: ['A1', 92, 89] },
    { tr: 2, t1: 0, k1: 0, t2: 40, k2: 70, u1: 6, e1: 14, u2: -4, e2: 14, an: ['A1', 92, 89] }] },
  bancaDb: { d: 2.6, pr: 'db', esc: 'bancoE', ref: 'P', k: [{ tr: -90, t1: 50, k1: 70, t2: 52, k2: 70, u1: -20, e1: 200, u2: -22, e2: 200, an: ['P', 70, 83] },
    { tr: -90, t1: 50, k1: 70, t2: 52, k2: 70, u1: 180, e1: 0, u2: 178, e2: 0, an: ['P', 70, 83] }] },
  inclinado: { d: 2.6, pr: 'db', esc: 'bancoI', ref: 'P', k: [{ tr: -40, t1: 92, k1: 92, t2: 94, k2: 92, u1: -30, e1: 200, u2: -32, e2: 200, an: ['P', 50, 96] },
    { tr: -40, t1: 92, k1: 92, t2: 94, k2: 92, u1: 150, e1: 0, u2: 148, e2: 0, an: ['P', 50, 96] }] },
  pressB: { d: 2.6, pr: 'bar', k: [{ u1: 28, e1: 148, u2: 26, e2: 148 }, { u1: 176, e1: 4, u2: 174, e2: 4 }] },
  pushPress: { d: 2.2, pr: 'bar', k: [{ u1: 28, e1: 148, u2: 26, e2: 148 }, { tr: 6, t1: 28, k1: 44, t2: 28, k2: 44, u1: 28, e1: 148, u2: 26, e2: 148 },
    { f1: 30, f2: 30, u1: 176, e1: 4, u2: 174, e2: 4, up: 2 }, { u1: 176, e1: 4, u2: 174, e2: 4 }] },
  fondos: { d: 2.6, esc: 'paralelas', k: [{ tr: 8, t1: -14, k1: 70, t2: -14, k2: 70, u1: 0, e1: 0, u2: -2, e2: 0, an: ['W1', 66, 60] },
    { tr: 22, t1: -6, k1: 76, t2: -6, k2: 76, u1: -76, e1: 96, u2: -78, e2: 96, an: ['W1', 66, 60] }] },
  fondosB: { d: 2.6, esc: 'banco', k: [{ tr: -4, t1: 84, k1: 0, t2: 84, k2: 0, u1: -28, e1: 0, u2: -30, e2: 0, an: ['W1', 40, 95] },
    { tr: -4, t1: 93, k1: 0, t2: 93, k2: 0, u1: -70, e1: 70, u2: -72, e2: 70, an: ['W1', 40, 95] }] },
  flexionPies: { d: 2.4, esc: 'cajonI', k: [{ tr: 66, t1: -66, t2: -66, f1: 60, f2: 60, u1: 0, e1: 0, u2: 2, e2: 0, an: ['T1', 34, 87] },
    { tr: 76, t1: -76, t2: -76, f1: 60, f2: 60, u1: -62, e1: 64, u2: -60, e2: 64, an: ['T1', 34, 87] }] },
  jalon: { d: 2.6, pr: 'bar', esc: 'asiento', k: [{ tr: -8, t1: 92, k1: 92, t2: 94, k2: 92, u1: 172, e1: 0, u2: 170, e2: 0, an: ['P', 52, 92] },
    { tr: -14, t1: 92, k1: 92, t2: 94, k2: 92, u1: 206, e1: 138, u2: 204, e2: 138, an: ['P', 52, 92] }] },
  remoB: { d: 2.6, pr: 'bar', k: [{ tr: 52, t1: 22, k1: 34, t2: 22, k2: 34, u1: 0, e1: 0, u2: -2, e2: 0 }, { tr: 52, t1: 22, k1: 34, t2: 22, k2: 34, u1: -62, e1: 70, u2: -64, e2: 70 }] },
  remoP: { d: 2.6, pr: 'kb', esc: 'polea', k: [{ tr: 6, t1: 100, k1: 22, t2: 102, k2: 22, u1: 84, e1: 0, u2: 82, e2: 0, f1: -20, f2: -20, an: ['P', 52, 106] },
    { tr: -6, t1: 100, k1: 22, t2: 102, k2: 22, u1: -30, e1: 116, u2: -32, e2: 116, f1: -20, f2: -20, an: ['P', 52, 106] }] },
  facePull: { d: 2.4, pr: 'kb', esc: 'polea', k: [{ u1: 92, e1: 0, u2: 90, e2: 0 }, { u1: 70, e1: 120, u2: 68, e2: 120 }] },
  curl: { d: 2.2, pr: 'db', k: [{ u1: 0, e1: 0, u2: -2, e2: 0 }, { u1: 8, e1: 138, u2: 6, e2: 138 }] },
  triceps: { d: 2.4, pr: 'kb', k: [{ u1: 168, e1: 140, u2: 166, e2: 140 }, { u1: 172, e1: 4, u2: 170, e2: 4 }] },
  pallof: { d: 3, pr: 'kb', esc: 'polea', k: [{ t1: 16, k1: 24, t2: 16, k2: 24, u1: 20, e1: 120, u2: 18, e2: 120 }, { t1: 16, k1: 24, t2: 16, k2: 24, u1: 88, e1: 0, u2: 86, e2: 0 }] },
  deadbug: { d: 3, k: [{ tr: -90, t1: 180, k1: 90, t2: 182, k2: 90, u1: 180, e1: 0, u2: 178, e2: 0, an: ['P', 74, 108] },
    { tr: -90, t1: 180, k1: 90, t2: 98, k2: 0, u1: 180, e1: 0, u2: 268, e2: 0, an: ['P', 74, 108] }] },
  birddog: { d: 3.2, ref: 'K1', k: [{ tr: 90, t1: 0, k1: 90, t2: 0, k2: 90, f1: 180, f2: 180, u1: 0, e1: 0, u2: 0, e2: 0, c: ['K1', 'W1'] },
    { tr: 90, t1: 0, k1: 90, t2: -90, k2: 0, f1: 180, f2: 180, u1: 0, e1: 0, u2: 90, e2: 0, c: ['K1', 'W1'] }] },
  rueda: { d: 3.4, pr: 'mb', ref: 'K1', k: [{ tr: 62, t1: 14, k1: 104, t2: 14, k2: 104, f1: 180, f2: 180, u1: 0, e1: 0, u2: -2, e2: 0, c: ['K1', 'W1'] },
    { tr: 84, t1: -60, k1: 30, t2: -60, k2: 30, f1: 180, f2: 180, u1: 70, e1: 0, u2: 68, e2: 0, c: ['K1', 'W1'] }] },
  colgado: { d: 2.8, esc: 'barra', k: [{ u1: 178, e1: 0, u2: 176, e2: 0, an: ['W1', 70, 15] }, { u1: 178, e1: 0, u2: 176, e2: 0, t1: 90, k1: 0, t2: 90, k2: 0, an: ['W1', 70, 15] }] },
  pmUna: { d: 3, pr: 'db', k: [{ u1: 0, e1: 0, u2: -2, e2: 0 }, { tr: 80, t1: 6, k1: 18, t2: -80, k2: 0, f2: 40, u1: 0, e1: 0, u2: -2, e2: 0 }] },
  swing: { d: 1.8, pr: 'kb', k: [{ tr: 58, t1: 18, k1: 36, t2: 18, k2: 36, u1: -24, e1: 0, u2: -26, e2: 0 }, { tr: 0, u1: 92, e1: 0, u2: 90, e2: 0 }] },
  hipThrust: { d: 2.6, pr: 'barP', esc: 'banco', ref: 'S', k: [{ tr: -50, t1: 150, k1: 140, t2: 152, k2: 140, u1: -80, e1: 90, u2: -82, e2: 90, an: ['S', 40, 92] },
    { tr: -92, t1: 92, k1: 92, t2: 94, k2: 92, u1: -100, e1: 90, u2: -102, e2: 90, an: ['S', 40, 92] }] },
  isoPared: { d: 3, esc: 'pared2', k: [{ tr: 0, t1: 90, k1: 90, t2: 92, k2: 90, u1: 6, e1: 10, u2: 4, e2: 10, an: ['S', 30, 56] }, { tr: 0, t1: 90, k1: 90, t2: 92, k2: 90, u1: 6, e1: 10, u2: 4, e2: 10, an: ['S', 30, 56] }] },
  prensa: { d: 2.8, pr: 'pl', esc: 'prensa', k: [{ tr: -62, t1: 176, k1: 110, t2: 178, k2: 110, f1: 0, u1: 20, e1: 20, u2: 18, e2: 20, an: ['P', 40, 96] },
    { tr: -62, t1: 128, k1: 6, t2: 130, k2: 6, f1: 0, u1: 20, e1: 20, u2: 18, e2: 20, an: ['P', 40, 96] }] } });
Object.assign(EJ_ANIM_DE, { 'Sentadilla frontal': 'frontal', 'Peso muerto': 'pesoMuerto', 'Subida al cajón': 'subida', 'Zancada caminando': 'zancada', 'Press de banca con mancuernas': 'bancaDb',
  'Press inclinado con mancuernas': 'inclinado', 'Press militar con barra': 'pressB', 'Push press': 'pushPress', 'Fondos en paralelas': 'fondos', 'Fondos en banco': 'fondosB',
  'Flexiones con pies elevados': 'flexionPies', 'Jalón al pecho': 'jalon', 'Remo con barra': 'remoB', 'Remo en polea baja': 'remoP', 'Face pull': 'facePull', 'Curl de bíceps con mancuernas': 'curl',
  'Extensión de tríceps por encima de la cabeza': 'triceps', 'Press Pallof': 'pallof', 'Dead bug': 'deadbug', 'Bird dog': 'birddog', 'Rueda abdominal': 'rueda', 'Elevación de piernas colgado': 'colgado',
  'Peso muerto a una pierna': 'pmUna', 'Swing con pesa rusa': 'swing', 'Hip thrust con barra': 'hipThrust', 'Sentadilla isométrica en pared': 'isoPared', 'Prensa de piernas': 'prensa' });
// ejercicios añadidos al comparar con la biblioteca de Styrki; los tres primeros se ven de frente
Object.assign(EJ_ANIM, {
  zancadaLat: { d: 3, ref: 'A2', k: [{ t1: 6, t2: -6, f2: 180, u1: 30, e1: 115, u2: -30, e2: -115 }, { t1: 62, k1: 66, t2: -43, k2: 0, f2: 180, u1: 30, e1: 115, u2: -30, e2: -115 }] },
  pasoBanda: { d: 2, pr: 'banR', ref: 'A2', k: [{ t1: 18, k1: 22, t2: -18, k2: -22, f2: 180, u1: 30, e1: 115, u2: -30, e2: -115 }, { t1: 36, k1: 40, t2: -26, k2: -1, f2: 180, u1: 30, e1: 115, u2: -30, e2: -115 }] },
  lateralesDb: { d: 2.6, pr: 'db', k: [{ t1: 8, t2: -8, f2: 180, u1: 10, e1: 4, u2: -10, e2: -4 }, { t1: 8, t2: -8, f2: 180, u1: 84, e1: 8, u2: -84, e2: -8 }] },
  curlDesliza: { d: 3.4, ref: 'S', k: [{ tr: -112, hd: 20, t1: 108, k1: 100, t2: 110, k2: 102, u1: -90, e1: 0, u2: -92, e2: 0, c: ['S', 'A1'] },
    { tr: -98, hd: 6, t1: 92, k1: 14, t2: 94, k2: 16, u1: -90, e1: 0, u2: -92, e2: 0, c: ['S', 'A1'] }] },
  puntas: { d: 2, esc: 'pared2', k: [{ t1: 16, t2: 18, k2: 2, u1: 4, e1: 8, u2: 2, e2: 8, an: ['S', 30, 39.7] }, { t1: 16, t2: 18, k2: 2, f1: -30, f2: -30, u1: 4, e1: 8, u2: 2, e2: 8, an: ['S', 30, 39.7] }] },
  remoBanda: { ...EJ_ANIM.remoP, pr: 'ban', esc: undefined },
  curlBanda: { ...EJ_ANIM.curl, pr: 'ban' },
  tricepsBanda: { ...EJ_ANIM.triceps, pr: 'ban' } });
Object.assign(EJ_ANIM_DE, { 'Zancada lateral': 'zancadaLat', 'Paso lateral con banda': 'pasoBanda', 'Elevaciones laterales': 'lateralesDb', 'Curl femoral deslizante': 'curlDesliza',
  'Elevación de puntas de pie': 'puntas', 'Remo con banda': 'remoBanda', 'Curl de bíceps con banda': 'curlBanda', 'Extensión de tríceps con banda': 'tricepsBanda' });
// ---------- músculos de cada ejercicio: principales | los que ayudan ----------
// Adaptado de la biblioteca de ejercicios de Styrki (https://styrki.com/exercise-library), datos con licencia CC BY 4.0
const MUS = { cua: 'Cuádriceps', glu: 'Glúteos', isq: 'Isquiotibiales', adu: 'Aductores', pan: 'Pantorrillas', tib: 'Tibial anterior', fle: 'Flexores de cadera',
  abd: 'Abdomen', esp: 'Espalda', pec: 'Pecho', hom: 'Hombros', bic: 'Bíceps', tri: 'Tríceps', ant: 'Antebrazos' };
const EJ_MUS = Object.fromEntries(Object.entries({
  'Sentadilla trasera': 'cua glu|isq esp abd pan', 'Sentadilla': 'cua glu|isq esp abd pan', 'Sentadilla frontal': 'cua|glu isq esp', 'Sentadilla goblet': 'cua|glu isq', 'Sentadilla con peso corporal': 'cua|glu isq',
  'Zancada búlgara': 'cua glu|isq abd', 'Sentadilla búlgara con peso corporal': 'cua glu|isq', 'Zancada hacia atrás': 'cua glu|isq', 'Zancada caminando': 'cua glu|isq', 'Zancada lateral': 'cua glu|isq adu',
  'Subida al cajón': 'cua glu|isq', 'Prensa de piernas': 'cua glu|adu', 'Sentadilla isométrica en pared': 'cua glu|isq pan',
  'Peso muerto': 'esp glu|isq cua ant abd', 'Peso muerto rumano': 'isq glu esp|ant', 'Peso muerto rumano con mancuernas': 'isq glu esp|ant', 'Peso muerto a una pierna': 'isq glu esp|ant',
  'Puente de glúteos': 'glu|isq', 'Puente de glúteos a una pierna': 'glu|isq cua', 'Hip thrust con barra': 'glu|cua isq', 'Swing con pesa rusa': 'glu esp|isq', 'Nórdico': 'isq|glu', 'Curl femoral deslizante': 'isq|glu pan abd',
  'Press de banca': 'pec|tri hom', 'Press de banca con mancuernas': 'pec|hom tri', 'Press inclinado con mancuernas': 'pec hom|tri', 'Flexiones': 'pec hom|tri', 'Flexiones con pies elevados': 'pec|hom tri',
  'Fondos en paralelas': 'pec tri|hom', 'Fondos en banco': 'tri|pec hom', 'Press militar con mancuernas': 'hom|tri', 'Press militar con barra': 'hom|tri', 'Push press': 'hom|tri cua',
  'Dominadas': 'esp|bic', 'Jalón al pecho': 'esp|bic ant hom', 'Remo con mancuerna': 'esp|bic ant hom', 'Remo con barra': 'esp|bic hom ant', 'Remo invertido': 'esp|bic hom ant', 'Remo en polea baja': 'esp|bic hom', 'Remo con banda': 'esp|bic hom',
  'Face pull': 'hom|esp', 'Rotación externa con banda': 'hom|', 'Elevaciones laterales': 'hom|', 'Curl de bíceps con mancuernas': 'bic|', 'Curl de bíceps con banda': 'bic|',
  'Extensión de tríceps por encima de la cabeza': 'tri|', 'Extensión de tríceps con banda': 'tri|',
  'Plancha': 'abd|', 'Plancha lateral': 'abd|', 'Press Pallof': 'abd|', 'Dead bug': 'abd|', 'Bird dog': 'glu|esp abd', 'Rueda abdominal': 'abd|hom', 'Elevación de piernas colgado': 'abd|fle', 'Paseo del granjero': 'ant|abd esp glu',
  'Copenhagen': 'adu|abd', 'Elevación de talones': 'pan|', 'Elevación de puntas de pie': 'tib|', 'Paso lateral con banda': 'glu|',
  'Sentadilla con salto': 'cua glu|isq', 'Salto con mancuernas': 'cua glu|isq', 'Sentadilla con salto con barra': 'cua glu|isq', 'Saltos al cajón': 'cua|glu isq fle', 'Salto horizontal': 'cua glu pan|isq abd', 'Drop jump': 'cua|glu pan',
  'Saltos de vallas bajas': 'cua glu pan|abd isq', 'Salto a una pierna hacia delante': 'cua glu pan|isq abd', 'Saltos laterales a una pierna': 'cua glu pan|abd isq',
  'Cargada colgante': 'glu isq esp|cua hom ant abd', 'Lanzamiento de balón medicinal': 'glu cua|abd esp hom'
}).map(([e, m]) => [e, m.split('|').map(x => x.split(' ').filter(Boolean))]));
const musT = L => L.map(m => `<i>${esc(typeof T === 'function' ? T(MUS[m]) : MUS[m])}</i>`).join('');
const ejMusHtml = ex => { const m = EJ_MUS[ex]; return m ? `<p class="ejMus"><b>${esc(typeof T === 'function' ? T('Trabaja') : 'Trabaja')}</b>${musT(m[0])}${m[1].length ? `<small>${esc(typeof T === 'function' ? T('Ayudan') : 'Ayudan')}</small><span>${musT(m[1])}</span>` : ''}</p>` : ''; };
// encuadre común a todos los fotogramas: la figura nunca se sale del dibujo
function ejCaja(V, A) {
  const xs = [], ys = [], mete = (x, y, r = 3) => { xs.push(x - r, x + r); ys.push(y - r, y + r); };
  V.forEach(v => { ['p2', 'b2', 'tr', 'p1', 'b1', 'd1', 'd2'].forEach(k => { const n = (v[k] || '').match(/-?\d+(\.\d+)?/g) || []; for (let i = 0; i + 1 < n.length; i += 2) mete(+n[i], +n[i + 1]); });
    mete(v.hx, v.hy, 8); if (v.px != null) mete(v.px, v.py, 9); });
  const b = EJ_ESC_BOX[A.esc]; if (b) { xs.push(b[0], b[2]); ys.push(b[1], b[3]); }
  ys.push(EJ_SUELO + 4);
  let x1 = Math.min(...xs), x2 = Math.max(...xs), y1 = Math.min(...ys), y2 = Math.max(...ys);
  let w = Math.max(140, x2 - x1 + 12), h = Math.max(120, y2 - y1 + 10);
  if (w / h > 140 / 120) h = w * 120 / 140; else w = h * 140 / 120;
  const cx = (x1 + x2) / 2, y = Math.min(y1 - 5, EJ_SUELO + 8 - h);
  const r = n => Math.round(n * 10) / 10;
  return { x: r(cx - w / 2), y: r(y), w: r(w), h: r(h) };
}
const ejReduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let ejAnimN = 0;
// figura animada (o fija, con reducción de movimiento) y tira de pasos numerados para imprimir
function ejAnim(ex, cl = '') {
  const A = EJ_ANIM[EJ_ANIM_DE[ex]]; if (!A) return '';
  const F = ejFrames(A), V = F.map(J => ejPiezas(J, A.pr)), n = V.length, id = 'ea' + (++ejAnimN), quieto = ejReduce();
  if (A.bola) A.bola.forEach((b, i) => { if (b && V[i]) { V[i].px = b[0]; V[i].py = b[1]; } });
  const kt = [...Array(n + 1)].map((_, i) => (i / n).toFixed(3)).join(';'), ks = Array(n).fill('.45 0 .55 1').join(';');
  const an = (attr, k) => quieto ? '' : `<animate attributeName="${attr}" dur="${A.d}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${ks}" values="${[...V, V[0]].map(v => v[k]).join(';')}"/>`;
  const path = (k, c) => `<path class="${c}" d="${V[0][k]}">${an('d', k)}</path>`;
  let prop = '';
  if (A.pr === 'bar' || A.pr === 'barE' || A.pr === 'barF' || A.pr === 'barP') prop = `<circle class="eaB" r="8" cx="${V[0].px}" cy="${V[0].py}">${an('cx', 'px')}${an('cy', 'py')}</circle>`;
  else if (A.pr === 'mb' || A.pr === 'kb') prop = `<circle class="eaB" r="${A.pr === 'mb' ? 6.5 : 5}" cx="${V[0].px}" cy="${V[0].py}">${an('cx', 'px')}${an('cy', 'py')}</circle>`;
  else if (A.pr === 'db') prop = path('d2', 'eaDb f') + path('d1', 'eaDb');
  else if (A.pr === 'pl') prop = path('d1', 'eaDb');
  else if (A.pr === 'ban' || A.pr === 'banR') prop = path('d1', 'eaCu');
  else if (A.pr === 'raq' || A.pr === 'bate') prop = path('d1', 'eaDb') + (A.bola ? `<circle class="eaB" r="3.5" cx="${V[0].px}" cy="${V[0].py}">${an('cx', 'px')}${an('cy', 'py')}</circle>` : '');
  const cuerda = A.cuerda ? `<path class="eaCu" d="M${V[0].b1.split('L').pop()}Q60 ${EJ_SUELO + 4} 66 ${V[0].hy}">${quieto ? '' : `<animate attributeName="d" dur="${A.d}s" repeatCount="indefinite" values="M50 70Q60 ${EJ_SUELO + 6} 70 70;M50 70Q60 -10 70 70;M50 70Q60 ${EJ_SUELO + 6} 70 70"/>`}</path>` : '';
  const B = ejCaja(V, A), vb = `${B.x} ${B.y} ${B.w} ${B.h}`;
  const suelo = A.cuesta ? `<path d="M${B.x} ${EJ_SUELO + 6}L${B.x + B.w} ${EJ_SUELO - 24}" class="eaS"/>` : `<path d="M${B.x + 4} ${EJ_SUELO}H${B.x + B.w - 4}" class="eaS"/>`;
  const fig = `<g class="eaF"${A.cuesta ? ` transform="rotate(-10 60 ${EJ_SUELO})"` : ''}>${path('p2', 'eaM f')}${path('b2', 'eaM f')}${A.pr === 'db' ? '' : ''}${path('tr', 'eaM')}${path('p1', 'eaM')}${path('b1', 'eaM')}`
    + `<circle class="eaH" r="7" cx="${V[0].hx}" cy="${V[0].hy}">${an('cx', 'hx')}${an('cy', 'hy')}</circle>${prop}${cuerda}</g>`;
  const lbl = esc(typeof T === 'function' ? T('Cómo se mueve') : 'Cómo se mueve');
  return `<figure class="ejAnim${cl ? ' ' + cl : ''}" data-ea="${id}"><svg viewBox="${vb}" role="img" aria-label="${lbl}">${EJ_ESC[A.esc] || ''}${suelo}${fig}</svg>`
    + `<figcaption>${esc(typeof T === 'function' ? T('Cómo se mueve') : 'Cómo se mueve')}</figcaption></figure>`;
}
// los mismos fotogramas, quietos y numerados (para imprimir y para seguir los pasos)
function ejPasosFig(ex) {
  const A = EJ_ANIM[EJ_ANIM_DE[ex]]; if (!A) return '';
  const F = ejFrames(A), V = F.map(J => ejPiezas(J, A.pr));
  if (A.bola) A.bola.forEach((b, i) => { if (b && V[i]) { V[i].px = b[0]; V[i].py = b[1]; } });
  const B = ejCaja(V, A);
  return `<div class="ejPasos">${V.map((v, i) => `<svg viewBox="${B.x} ${B.y} ${B.w} ${B.h}" aria-hidden="true">${EJ_ESC[A.esc] || ''}<path d="M${B.x + 4} ${EJ_SUELO}H${B.x + B.w - 4}" class="eaS"/><g class="eaF"><path class="eaM f" d="${v.p2}"/><path class="eaM f" d="${v.b2}"/><path class="eaM" d="${v.tr}"/><path class="eaM" d="${v.p1}"/><path class="eaM" d="${v.b1}"/><circle class="eaH" r="7" cx="${v.hx}" cy="${v.hy}"/>`
    + `${v.px != null ? `<circle class="eaB" r="${A.pr === 'raq' || A.pr === 'bate' ? 3.5 : 7}" cx="${v.px}" cy="${v.py}"/>` : ''}${v.d1 ? `<path class="eaDb" d="${v.d1}"/>` : ''}</g><text x="${B.x + 8}" y="${B.y + 20}" class="eaN">${i + 1}</text></svg>`).join('')}</div>`;
}

// ---------- guía de cada ejercicio: pasos, puntos clave, errores comunes, más fácil y más difícil ----------
// puntos clave y errores compartidos (se traducen una sola vez)
const EJ_K = {
  espalda: 'Espalda neutra: del cuello al coxis en línea.', rodPie: 'Rodillas en la dirección de la punta de los pies.', talon: 'Todo el pie apoyado, con el peso en el medio del pie.',
  pecho: 'Pecho alto y mirada al frente.', core: 'Abdomen firme, como si fueran a darte un golpe suave.', gluteo: 'Aprieta los glúteos al final del movimiento.',
  cadera: 'La cadera va atrás, como si cerraras una puerta con el trasero.', resp: 'Toma aire antes de bajar y suéltalo al subir.', control: 'Baja en 2–3 s y sube con decisión.',
  recto: 'Cuerpo recto como una tabla, de la cabeza a los talones.', codos: 'Codos a unos 45° del cuerpo, no abiertos en cruz.', hombros: 'Hombros lejos de las orejas, escápulas hacia atrás y abajo.',
  aterr: 'Aterriza suave y en silencio, con las rodillas dobladas.', explos: 'Cada repetición con la máxima intención de velocidad.', contacto: 'Contacto con el suelo corto, como si quemara.',
  brazos: 'Los brazos ayudan: balancéalos con fuerza.', antepie: 'Apoya con la parte delantera del pie, debajo de la cadera.', inclina: 'Cuerpo inclinado hacia delante en los primeros pasos.',
  relaj: 'Cara y hombros relajados aunque vayas rápido.', ritmo: 'Ritmo constante: el último tramo igual que el primero.', hablar: 'Debes poder hablar en frases cortas.',
  rango: 'Amplía el recorrido en cada repetición, sin rebotes.', estable: 'Quédate estable 2 s antes de la siguiente.', rodLinea: 'La rodilla de apoyo alineada con la cadera y el pie.',
  mirada: 'Mira al frente, no al suelo.', tempo: 'Movimiento lento y controlado, sin inercia.', calidad: 'Si la técnica se rompe, corta la serie.',
  juego: 'Reglas simples y todos en movimiento a la vez.', todos: 'Que todos participen: nadie espera más de unos segundos.', reaccion: 'Reacciona a la señal, no te anticipes.',
  pausaC: 'Respeta la pausa completa: la calidad importa más que el cansancio.', suave: 'Intensidad suave: es para recuperar, no para cansarse.' };
const EJ_X = {
  rodDentro: 'Las rodillas se van hacia dentro.', espRed: 'Redondear la espalda.', talonUp: 'Levantar los talones del suelo.', poco: 'Bajar poco y quedarse a medio recorrido.',
  rebote: 'Rebotar abajo para subir con inercia.', cadCae: 'Dejar caer la cadera.', cadAlta: 'Subir demasiado la cadera (el cuerpo en V).', cuello: 'Adelantar la cabeza o mirar hacia arriba.',
  arquear: 'Arquear la zona lumbar.', impulso: 'Usar impulso o balancear el cuerpo.', ruido: 'Aterrizar rígido y con ruido.', largo: 'Contactos largos: se pierde el rebote.',
  fatiga: 'Seguir con la técnica rota por el cansancio.', frenar: 'Frenar con el talón por delante del cuerpo.', tension: 'Ir tenso, con hombros y puños apretados.',
  rapido: 'Empezar demasiado rápido y no aguantar el ritmo.', apnea: 'Aguantar la respiración todo el ejercicio.', prisa: 'Hacerlo deprisa, sin control.', codAbre: 'Abrir los codos en cruz.',
  encoge: 'Encoger los hombros hacia las orejas.', espera: 'Muchos esperando turno y pocos moviéndose.', dolor: 'Seguir con dolor: molestia sí, dolor punzante no.',
  tronco: 'Inclinar el tronco hacia un lado.', brazosSolo: 'Hacerlo solo con los brazos, sin usar las piernas.', pasos: 'Dar pasos largos al frenar.', mirar: 'Mirar al suelo todo el tiempo.' };
// p: pasos; k: puntos clave; x: errores; f: más fácil; d: más difícil
const EJ_GUIA = {
  'Trote suave': { p: ['Empieza caminando rápido 30 s.', 'Pasa a un trote cómodo con pasos cortos y brazos sueltos.', 'Sube un poco el ritmo en el último minuto.'], k: ['hablar', 'antepie', 'relaj'], x: ['rapido', 'tension'], f: 'Caminar rápido', d: 'Trote con cambios de dirección y de ritmo' },
  'Carrera continua': { p: ['Empieza 5 min más suave de lo que vas a correr.', 'Mantén el ritmo marcado sin parar.', 'Termina los últimos 3 min más suave.'], k: ['ritmo', 'hablar', 'relaj'], x: ['rapido', 'tension'], f: 'Alternar 4 min corriendo y 1 min caminando', d: 'Subir el tiempo un 10 % por semana' },
  'Juego de persecución': { p: ['Marca un espacio con conos acorde al número de jugadores.', 'Uno o dos pillan; a quien tocan, pasa a pillar.', 'Cambia el juego cada 30–60 s: con balón, en parejas de la mano o con zonas salvadoras.'], k: ['juego', 'todos', 'mirada'], x: ['espera', 'rapido'], f: 'Espacio más grande y más zonas salvadoras', d: 'Espacio más pequeño y más perseguidores' },
  'Movilidad dinámica': { p: ['Balanceos de pierna adelante y atrás apoyado en un compañero o una pared: 8–10 por pierna.', 'Balanceos de lado y rotaciones de cadera (abrir y cerrar la puerta): 8 por lado.', 'Zancadas con giro del tronco y círculos de brazos: 6–8 por lado.'], k: ['rango', 'core', 'resp'], x: ['rebote', 'prisa'], f: 'Menos recorrido y apoyado en la pared', d: 'Hacerlo en desplazamiento, sin apoyo' },
  'Activación de glúteos y tronco': { p: ['Puente de glúteos: 10 repeticiones aguantando 2 s arriba.', 'Plancha de antebrazos: 20–30 s.', 'Paso lateral con banda elástica en las rodillas: 10 pasos a cada lado.'], k: ['gluteo', 'core', 'recto'], x: ['arquear', 'cadCae', 'rodDentro'], f: 'Sin banda y planchas más cortas', d: 'Puente a una pierna y plancha con elevación de brazo' },
  'Técnica de carrera': { p: ['Skipping: rodillas a la altura de la cadera, pasos cortos y rápidos, 15 m.', 'Talones al glúteo: 15 m.', 'Zancadas largas y elásticas: 15 m, y termina con 10 m de carrera fluida.'], k: ['antepie', 'brazos', 'relaj'], x: ['tension', 'mirar'], f: 'Caminando en vez de trotando', d: 'Más rápido y enlazando con un sprint corto' },
  'Aceleraciones progresivas': { p: ['Sal trotando suave.', 'Sube la velocidad poco a poco a lo largo de la distancia.', 'Llega al final cerca de tu máximo, relajado, y vuelve caminando.'], k: ['relaj', 'brazos', 'antepie'], x: ['tension', 'rapido'], f: 'Llegar solo al 70–80 %', d: 'Hasta el 95 % y con salida desde parado' },
  'Saltos de activación': { p: ['10 saltitos de tobillo seguidos.', 'Pausa de 20 s.', '3 saltos verticales al máximo, aterrizando estable.'], k: ['aterr', 'explos', 'brazos'], x: ['ruido', 'rodDentro'], f: 'Solo los saltitos', d: 'Saltos a una pierna' },
  'Trote y estiramientos suaves': { p: ['Trota o camina muy suave 3–5 min hasta que el pulso baje.', 'Estira 20–30 s cada zona trabajada (gemelos, cuádriceps, isquios, cadera).', 'Respira lento y comenta la sesión con el grupo.'], k: ['suave', 'resp', 'tempo'], x: ['rebote', 'dolor'], f: 'Solo caminar y respirar', d: 'Añadir movilidad de columna y hombros' },
  'Movilidad y respiración': { p: ['A cuatro patas: arquea y redondea la espalda despacio 8 veces.', 'Lleva la cadera atrás hacia los talones con los brazos estirados y respira.', 'Tumbado, respira 1 min: inspira 4 s y espira 6 s.'], k: ['tempo', 'resp', 'suave'], x: ['apnea', 'prisa'], f: 'Solo la respiración', d: 'Añadir rotaciones de columna tumbado de lado' },
  'Rodillo de espuma': { p: ['Apoya la zona sobre el rodillo y usa las manos para dosificar el peso.', 'Rueda despacio 30–60 s por zona.', 'Si encuentras un punto cargado, quédate encima 10–20 s respirando.'], k: ['tempo', 'resp', 'suave'], x: ['dolor', 'prisa'], f: 'Con menos peso encima', d: 'Una pierna encima de la otra' },
  'Bicicleta o remo suave': { p: ['Ajusta la resistencia baja.', 'Pedalea o rema a ritmo muy cómodo.', 'Termina con 1 min aún más suave.'], k: ['suave', 'hablar', 'resp'], x: ['rapido'], f: 'Caminar', d: 'Alargar el tiempo' },
  'Sentadilla con peso corporal': { p: ['De pie, pies al ancho de los hombros y brazos al frente.', 'Baja llevando la cadera atrás y abajo hasta que el muslo quede paralelo al suelo.', 'Sube empujando el suelo con todo el pie.'], k: ['rodPie', 'talon', 'pecho'], x: ['rodDentro', 'talonUp', 'espRed'], f: 'Sentarse y levantarse de una silla', d: 'Bajar en 4 s o sentadilla goblet' },
  'Sentadilla goblet': { p: ['Sujeta la pesa pegada al pecho, con los codos hacia abajo.', 'Baja entre las piernas hasta el paralelo, con el tronco alto.', 'Sube empujando el suelo y aprieta los glúteos arriba.'], k: ['rodPie', 'pecho', 'resp'], x: ['rodDentro', 'espRed', 'talonUp'], f: 'Sentadilla con peso corporal', d: 'Sentadilla trasera' },
  'Sentadilla trasera': { p: ['Barra en la parte alta de la espalda, sujeta con las manos un poco más abiertas que los hombros.', 'Toma aire, aprieta el abdomen y baja con la cadera atrás y las rodillas hacia fuera.', 'Sube rápido manteniendo el pecho alto y suelta el aire arriba.'], k: ['espalda', 'rodPie', 'resp'], x: ['espRed', 'rodDentro', 'rebote'], f: 'Sentadilla goblet', d: 'Más carga con menos repeticiones' },
  'Sentadilla': { p: ['Barra en la parte alta de la espalda, sujeta con las manos un poco más abiertas que los hombros.', 'Toma aire, aprieta el abdomen y baja con la cadera atrás y las rodillas hacia fuera.', 'Sube rápido manteniendo el pecho alto y suelta el aire arriba.'], k: ['espalda', 'rodPie', 'resp'], x: ['espRed', 'rodDentro', 'rebote'], f: 'Sentadilla goblet', d: 'Más carga con menos repeticiones' },
  'Zancada hacia atrás': { p: ['De pie, con las manos en la cintura.', 'Da un paso largo atrás y baja hasta que la rodilla de atrás casi toque el suelo.', 'Vuelve empujando con el talón de la pierna de delante.'], k: ['rodLinea', 'pecho', 'core'], x: ['rodDentro', 'tronco'], f: 'Con apoyo en una pared', d: 'Con mancuernas' },
  'Zancada búlgara': { p: ['De espaldas a un banco, apoya en él el empeine del pie de atrás.', 'Baja recto hasta que la rodilla de atrás casi toque el suelo.', 'Sube empujando con la pierna de delante.'], k: ['rodLinea', 'pecho', 'control'], x: ['rodDentro', 'tronco'], f: 'Zancada hacia atrás', d: 'Con mancuernas o bajando en 3 s' },
  'Sentadilla búlgara con peso corporal': { p: ['De espaldas a un banco, apoya en él el empeine del pie de atrás.', 'Baja recto hasta que la rodilla de atrás casi toque el suelo.', 'Sube empujando con la pierna de delante.'], k: ['rodLinea', 'pecho', 'control'], x: ['rodDentro', 'tronco'], f: 'Zancada hacia atrás', d: 'Zancada búlgara' },
  'Peso muerto rumano': { p: ['De pie, la barra pegada a los muslos y las rodillas un poco dobladas.', 'Lleva la cadera atrás y baja la barra pegada a las piernas hasta media tibia.', 'Vuelve arriba empujando la cadera hacia delante.'], k: ['cadera', 'espalda', 'gluteo'], x: ['espRed', 'impulso'], f: 'Peso muerto rumano con mancuernas', d: 'A una pierna' },
  'Peso muerto rumano con mancuernas': { p: ['De pie, las mancuernas delante de los muslos y las rodillas un poco dobladas.', 'Lleva la cadera atrás y baja las pesas pegadas a las piernas hasta media tibia.', 'Vuelve arriba empujando la cadera hacia delante.'], k: ['cadera', 'espalda', 'gluteo'], x: ['espRed', 'impulso'], f: 'Con un palo en la espalda para sentir la postura', d: 'Peso muerto rumano' },
  'Puente de glúteos': { p: ['Boca arriba, rodillas dobladas y pies al ancho de la cadera.', 'Sube la cadera hasta formar una línea de rodillas a hombros.', 'Aguanta 1–2 s arriba y baja despacio.'], k: ['gluteo', 'core', 'tempo'], x: ['arquear', 'impulso'], f: 'Menos recorrido', d: 'Puente de glúteos a una pierna' },
  'Puente de glúteos a una pierna': { p: ['Boca arriba, un pie en el suelo y la otra pierna estirada.', 'Sube la cadera sin que se incline hacia un lado.', 'Aguanta 1 s arriba y baja despacio.'], k: ['gluteo', 'core', 'tempo'], x: ['tronco', 'arquear'], f: 'Puente de glúteos', d: 'Con el pie sobre un banco' },
  'Flexiones': { p: ['Manos algo más abiertas que los hombros y cuerpo recto.', 'Baja el pecho hasta casi tocar el suelo.', 'Empuja el suelo hasta estirar los brazos.'], k: ['recto', 'codos', 'core'], x: ['cadCae', 'codAbre', 'cuello'], f: 'Con las manos en un banco o las rodillas en el suelo', d: 'Con los pies elevados' },
  'Plancha': { p: ['Antebrazos en el suelo, codos debajo de los hombros.', 'Estira las piernas y apóyate en las puntas de los pies.', 'Aguanta el tiempo marcado respirando con normalidad.'], k: ['recto', 'core', 'gluteo'], x: ['cadCae', 'cadAlta', 'apnea'], f: 'Con las rodillas apoyadas', d: 'Levantando un brazo o una pierna' },
  'Plancha lateral': { p: ['De lado, con el codo debajo del hombro.', 'Sube la cadera hasta que el cuerpo quede recto.', 'Aguanta sin dejar caer la cadera y cambia de lado.'], k: ['recto', 'core', 'hombros'], x: ['cadCae', 'apnea'], f: 'Con las rodillas dobladas y apoyadas', d: 'Copenhagen' },
  'Copenhagen': { p: ['De lado, con el codo en el suelo y la pierna de arriba apoyada en un banco.', 'Sube la cadera hasta que el cuerpo quede recto.', 'Aguanta o sube y baja despacio; cambia de lado.'], k: ['recto', 'core', 'tempo'], x: ['cadCae', 'dolor'], f: 'Con la rodilla en el banco en vez del pie', d: 'Subir y bajar la pierna de abajo' },
  'Remo con mancuerna': { p: ['Una mano y una rodilla en el banco, espalda recta.', 'Tira de la mancuerna hacia la cadera llevando el codo atrás.', 'Bájala despacio hasta estirar el brazo.'], k: ['espalda', 'hombros', 'tempo'], x: ['impulso', 'tronco'], f: 'Con menos peso', d: 'Aguantando 2 s arriba' },
  'Remo invertido': { p: ['Cuélgate de una barra baja, cuerpo recto y talones en el suelo.', 'Tira del pecho hacia la barra juntando las escápulas.', 'Baja despacio hasta estirar los brazos.'], k: ['recto', 'hombros', 'tempo'], x: ['cadCae', 'encoge'], f: 'Con el cuerpo más vertical (barra más alta)', d: 'Con los pies elevados' },
  'Press militar con mancuernas': { p: ['De pie, mancuernas a la altura de los hombros.', 'Empuja hacia arriba hasta estirar los brazos.', 'Baja controlado hasta los hombros.'], k: ['core', 'gluteo', 'tempo'], x: ['arquear', 'impulso'], f: 'Sentado y con menos peso', d: 'A un brazo' },
  'Press de banca': { p: ['Tumbado en el banco, pies en el suelo y escápulas juntas.', 'Baja la barra al pecho con los codos a unos 45°.', 'Empuja hacia arriba hasta estirar los brazos.'], k: ['codos', 'hombros', 'resp'], x: ['rebote', 'arquear'], f: 'Flexiones', d: 'Más carga, siempre con alguien que ayude' },
  'Dominadas': { p: ['Cuelga de la barra con los brazos estirados.', 'Tira llevando los codos hacia las costillas hasta pasar la barbilla.', 'Baja despacio hasta estirar los brazos.'], k: ['hombros', 'core', 'tempo'], x: ['impulso', 'poco'], f: 'Con banda elástica o remo invertido', d: 'Con lastre' },
  'Nórdico': { p: ['De rodillas sobre algo blando, un compañero sujeta tus tobillos.', 'Déjate caer hacia delante lo más despacio posible con el cuerpo recto.', 'Frena con las manos al final y vuelve ayudándote con ellas.'], k: ['recto', 'tempo', 'gluteo'], x: ['cadCae', 'prisa'], f: 'Bajar solo la mitad del recorrido', d: 'Bajar más despacio' },
  'Elevación de talones': { p: ['Las puntas de los pies en un escalón y los talones fuera.', 'Sube a puntillas lo más alto posible.', 'Baja despacio por debajo del escalón.'], k: ['tempo', 'rango', 'control'], x: ['rebote', 'prisa'], f: 'En el suelo y con los dos pies', d: 'A una pierna y con peso' },
  'Sentadilla con salto': { p: ['Pies al ancho de los hombros.', 'Baja a media sentadilla y salta lo más alto posible ayudándote con los brazos.', 'Aterriza suave y prepara el siguiente salto.'], k: ['aterr', 'explos', 'rodPie'], x: ['rodDentro', 'ruido', 'fatiga'], f: 'Sentadilla con peso corporal rápida, sin saltar', d: 'Salto con mancuernas' },
  'Salto con mancuernas': { p: ['Una mancuerna ligera en cada mano.', 'Baja a media sentadilla y salta lo más alto posible.', 'Aterriza suave y espera a estar estable para repetir.'], k: ['aterr', 'explos', 'espalda'], x: ['rodDentro', 'ruido'], f: 'Sentadilla con salto', d: 'Sentadilla con salto con barra' },
  'Sentadilla con salto con barra': { p: ['Barra ligera en la espalda, bien sujeta.', 'Baja a media sentadilla y salta lo más alto posible.', 'Aterriza suave con las rodillas dobladas y rearma.'], k: ['aterr', 'explos', 'espalda'], x: ['rodDentro', 'ruido'], f: 'Salto con mancuernas', d: 'Un poco más de peso sin perder altura' },
  'Saltos al cajón': { p: ['De pie frente a un cajón estable de altura media.', 'Balancea los brazos y salta con los dos pies.', 'Aterriza suave arriba y baja caminando.'], k: ['aterr', 'brazos', 'explos'], x: ['ruido', 'rodDentro'], f: 'Cajón más bajo', d: 'Cajón más alto o desde media sentadilla quieta' },
  'Contraste: sentadilla + saltos al cajón': { p: ['Haz la serie pesada de sentadilla.', 'Descansa 3–4 min.', 'Haz los saltos al cajón al máximo.'], k: ['explos', 'pausaC', 'aterr'], x: ['fatiga', 'ruido'], f: 'Sin la serie pesada', d: 'Contraste con saltos a una pierna' },
  'Salto horizontal': { p: ['Pies juntos detrás de la línea.', 'Balancea los brazos y salta lo más lejos posible.', 'Aterriza estable y aguanta 2 s.'], k: ['brazos', 'aterr', 'estable'], x: ['ruido', 'rodDentro'], f: 'Saltos más cortos', d: 'Tres saltos seguidos' },
  'Drop jump': { p: ['Súbete a un cajón de unos 30 cm.', 'Déjate caer (no saltes) y, al tocar el suelo, rebota hacia arriba.', 'Busca un contacto corto y un salto alto.'], k: ['contacto', 'aterr', 'explos'], x: ['largo', 'ruido', 'fatiga'], f: 'Aterrizaje pegado', d: 'Cajón más alto' },
  'Aterrizaje pegado': { p: ['Desde un escalón bajo, da un paso al vacío.', 'Aterriza con los dos pies a la vez y las rodillas dobladas.', 'Quédate quieto 2 s.'], k: ['aterr', 'rodPie', 'estable'], x: ['rodDentro', 'ruido'], f: 'Desde el suelo, con un salto pequeño', d: 'A una pierna' },
  'Saltos de vallas bajas': { p: ['Coloca 4–5 vallas o conos bajos separados un paso.', 'Salta seguido por encima con los dos pies.', 'Toca el suelo lo menos posible entre valla y valla.'], k: ['contacto', 'brazos', 'aterr'], x: ['largo', 'fatiga'], f: 'Con pausa entre vallas', d: 'Vallas más altas' },
  'Saltos de vallas': { p: ['Coloca 4–5 vallas o conos bajos separados un paso.', 'Salta seguido por encima con los dos pies.', 'Toca el suelo lo menos posible entre valla y valla.'], k: ['contacto', 'brazos', 'aterr'], x: ['largo', 'fatiga'], f: 'Con pausa entre vallas', d: 'Vallas más altas' },
  'Saltitos de tobillo': { p: ['De pie, rodillas casi rectas.', 'Salta seguido usando casi solo los tobillos.', 'Mantén los saltos pequeños y rápidos.'], k: ['contacto', 'antepie', 'relaj'], x: ['largo', 'ruido'], f: 'Más despacio', d: 'A una pierna' },
  'Saltos a la comba': { p: ['La comba a la altura de las axilas cuando la pisas.', 'Gira con las muñecas, no con los brazos.', 'Saltitos pequeños sobre las puntas.'], k: ['contacto', 'antepie', 'relaj'], x: ['tension', 'ruido'], f: 'Sin comba, imitando el gesto', d: 'Dobles o a una pierna' },
  'Salto a una pierna hacia delante': { p: ['De pie sobre una pierna.', 'Salta hacia delante 3 veces seguidas.', 'Aterriza estable en el último y aguanta 2 s.'], k: ['rodLinea', 'aterr', 'estable'], x: ['rodDentro', 'tronco'], f: 'Un solo salto', d: 'Más distancia' },
  'Saltos laterales a una pierna': { p: ['De pie sobre una pierna junto a una línea.', 'Salta de lado a lado por encima de la línea.', 'Aterriza con la rodilla alineada con el pie.'], k: ['rodLinea', 'aterr', 'estable'], x: ['rodDentro', 'tronco'], f: 'Con los dos pies', d: 'Sin pausa entre saltos' },
  'Skipping A': { p: ['Pasos cortos subiendo la rodilla a la altura de la cadera.', 'Apoya con la parte delantera del pie, debajo del cuerpo.', 'Brazos coordinados con las piernas.'], k: ['antepie', 'brazos', 'pecho'], x: ['mirar', 'tension'], f: 'Caminando', d: 'Más rápido, enlazando con 10 m de sprint' },
  'Talones al glúteo': { p: ['Trote suave en el sitio o avanzando.', 'Lleva el talón hacia el glúteo de forma rápida.', 'Mantén el tronco alto.'], k: ['antepie', 'relaj', 'pecho'], x: ['tension', 'mirar'], f: 'Caminando', d: 'Más rápido' },
  'Aceleraciones desde parado': { p: ['Un pie adelantado, el cuerpo inclinado.', 'Sal empujando fuerte con pasos cortos y potentes.', 'Ve alargando el paso y levantando el cuerpo.'], k: ['inclina', 'brazos', 'explos'], x: ['frenar', 'tension'], f: 'Más corta y al 80 %', d: 'Desde distintas posiciones' },
  'Salidas de reacción': { p: ['Colócate en la posición que se indique: de pie, sentado, tumbado o de espaldas.', 'A la señal, levántate y sal lo más rápido posible.', 'Corre 10 m al máximo y vuelve caminando.'], k: ['reaccion', 'inclina', 'explos'], x: ['tension', 'frenar'], f: 'Siempre de pie', d: 'Con señales de colores que indican la dirección' },
  'Relevos de reacción': { p: ['En parejas o tríos, a la línea de salida.', 'A la señal (palmada, color o número) sale quien corresponda.', 'Corre 10 m al máximo y vuelve caminando.'], k: ['reaccion', 'explos', 'todos'], x: ['espera', 'frenar'], f: 'Señal de voz siempre igual', d: 'Señales que cambian: el color decide quién persigue a quién' },
  'Sprint lanzado': { p: ['Toma 20 m de impulso subiendo la velocidad.', 'Corre los metros marcados al máximo.', 'Frena poco a poco y vuelve caminando.'], k: ['relaj', 'antepie', 'pausaC'], x: ['tension', 'frenar'], f: 'Al 90 %', d: 'Más metros al máximo' },
  'Repetición de sprints': { p: ['Marca la distancia del sprint.', 'Corre al máximo y recupera solo la pausa marcada.', 'Repite intentando no perder velocidad.'], k: ['explos', 'relaj', 'calidad'], x: ['rapido', 'tension'], f: 'Pausas más largas', d: 'Con cambio de dirección' },
  'Sprint resistido en cuesta': { p: ['Busca una cuesta suave.', 'Sprint corto cuesta arriba con el cuerpo inclinado.', 'Vuelve caminando para recuperar.'], k: ['inclina', 'brazos', 'pausaC'], x: ['tension', 'fatiga'], f: 'Cuesta menos inclinada', d: 'Más metros' },
  'Cambios de dirección 5-0-5': { p: ['Corre fuerte 10 m hasta la línea.', 'Frena con pasos cortos y gira 180° tocando la línea.', 'Sal rápido otros 5 m.'], k: ['inclina', 'rodLinea', 'explos'], x: ['pasos', 'rodDentro'], f: 'Al 80 % y girando con los dos pies', d: 'Con reacción a una señal' },
  'Intervalos 15-15': { p: ['Marca con conos la distancia que recorres en 15 s.', '15 s rápido y 15 s caminando, sin parar el bloque.', 'Llega a cada cono a tiempo.'], k: ['ritmo', 'relaj', 'calidad'], x: ['rapido'], f: 'Menos distancia', d: 'Más bloques' },
  'Intervalos 4 × 4': { p: ['Calienta bien antes.', '4 min a ritmo fuerte (solo puedes decir palabras sueltas).', '3 min trotando suave y repite.'], k: ['ritmo', 'resp', 'calidad'], x: ['rapido'], f: '3 series', d: '5 series' },
  'Series de tolerancia': { p: ['Esfuerzos de 30 s muy intensos.', 'Pausa corta, como se indique.', 'Mantén la técnica aunque las piernas pesen.'], k: ['calidad', 'relaj', 'ritmo'], x: ['fatiga', 'tension'], f: 'Pausas más largas', d: 'Más repeticiones' },
  'Series de producción': { p: ['Esfuerzos de 20–30 s al máximo.', 'Pausa larga hasta sentirte recuperado.', 'Cada repetición debe salir a tope.'], k: ['explos', 'pausaC', 'relaj'], x: ['fatiga', 'tension'], f: 'Menos repeticiones', d: 'Más repeticiones' },
  'Progresivos': { p: ['Sal trotando suave.', 'Durante 20 s sube el ritmo hasta ir rápido sin tensión.', 'Camina o trota muy suave hasta recuperar.'], k: ['relaj', 'antepie', 'brazos'], x: ['tension'], f: 'Solo hasta el 70 %', d: 'Hasta el 90 %' },
  'Equilibrio a una pierna': { p: ['De pie sobre una pierna, la rodilla un poco doblada.', 'Aguanta el tiempo marcado sin apoyar el otro pie.', 'Cambia de pierna.'], k: ['rodLinea', 'core', 'mirada'], x: ['rodDentro', 'tronco'], f: 'Tocando una pared con un dedo', d: 'Con los ojos cerrados o pasando un balón' },
  'Lanzamiento de balón medicinal': { p: ['Balón de 3–5 kg en las manos, pies al ancho de los hombros.', 'Baja a media sentadilla y lanza hacia delante y arriba con todo el cuerpo.', 'Recoge el balón y vuelve a la línea.'], k: ['explos', 'brazos', 'espalda'], x: ['brazosSolo', 'espRed'], f: 'Balón más ligero', d: 'Lanzamiento con giro de tronco' },
  'Cargada colgante': { p: ['Barra a la altura de los muslos, espalda recta.', 'Extiende rápido cadera, rodillas y tobillos y encoge los hombros.', 'Recibe la barra sobre los hombros en media sentadilla.'], k: ['espalda', 'explos', 'calidad'], x: ['brazosSolo', 'espRed'], f: 'Salto con mancuernas', d: 'Más carga con la misma velocidad' },
  'Paseo del granjero': { p: ['Una mancuerna pesada en cada mano.', 'Camina erguido con pasos cortos.', 'Deja las pesas despacio al final.'], k: ['pecho', 'core', 'hombros'], x: ['tronco', 'encoge'], f: 'Menos peso', d: 'Con una sola mano' },
  'Movilidad de tobillo y cadera': { p: ['Frente a una pared, lleva la rodilla a tocarla sin levantar el talón: 10 por pierna.', 'Sentado en 90/90, gira las rodillas de un lado al otro despacio: 8 veces.', 'Termina con 5 sentadillas profundas sujetándote.'], k: ['talon', 'tempo', 'rango'], x: ['talonUp', 'rebote'], f: 'Menos recorrido', d: 'Más lejos de la pared' },
  'Rotación externa con banda': { p: ['Codo pegado al cuerpo y doblado a 90°.', 'Gira el antebrazo hacia fuera contra la banda.', 'Vuelve despacio.'], k: ['hombros', 'tempo', 'control'], x: ['impulso', 'encoge'], f: 'Banda más suave', d: 'Banda más dura' },
  'Zancada lateral': { p: ['De pie, con los pies juntos y las manos en el pecho.', 'Da un paso ancho a un lado y baja doblando solo esa pierna; la otra queda estirada.', 'Empuja el suelo con la pierna doblada y vuelve al centro.'], k: ['cadera', 'talon', 'rodPie'], x: ['rodDentro', 'espRed'], f: 'Paso más corto y bajar menos', d: 'Con una mancuerna en el pecho' },
  'Curl femoral deslizante': { p: ['Boca arriba, con los talones sobre una toalla en un suelo liso. Sube la cadera.', 'Aleja los talones despacio, sin que la cadera toque el suelo.', 'Tráelos otra vez hasta debajo de las rodillas.'], k: ['gluteo', 'core', 'tempo'], x: ['cadCae', 'prisa'], f: 'Solo alejar los talones, apoyar la cadera y volver a empezar', d: 'A una pierna' },
  'Elevación de puntas de pie': { p: ['La espalda en una pared y los pies un paso por delante, con las piernas estiradas.', 'Sube las puntas de los pies lo más alto posible con los talones en el suelo.', 'Aguanta 1 s y baja despacio.'], k: ['tempo', 'rango'], x: ['impulso', 'prisa'], f: 'Con los pies más cerca de la pared', d: 'Con los pies más lejos o a una pierna' },
  'Paso lateral con banda': { p: ['Banda por encima de las rodillas, pies al ancho de la cadera y rodillas un poco dobladas.', 'Da un paso a un lado y acerca el otro pie despacio, sin que la banda se afloje.', 'Haz todos los pasos hacia un lado y vuelve hacia el otro.'], k: ['rodPie', 'core', 'mirada'], x: ['rodDentro', 'tronco'], f: 'Banda más suave', d: 'La banda en los tobillos' },
  'Remo con banda': { p: ['Sentado en el suelo, con la banda alrededor de los pies y la espalda recta.', 'Tira de la banda hacia el ombligo llevando los codos atrás.', 'Aguanta 1 s y vuelve despacio hasta estirar los brazos.'], k: ['espalda', 'hombros', 'tempo'], x: ['impulso', 'encoge'], f: 'Banda más suave', d: 'Banda más dura o a un brazo' },
  'Curl de bíceps con banda': { p: ['De pie sobre la banda, con un extremo en cada mano y los codos pegados al cuerpo.', 'Sube las manos hacia los hombros sin mover los codos.', 'Baja despacio hasta estirar los brazos.'], k: ['hombros', 'tempo', 'core'], x: ['impulso', 'arquear'], f: 'Banda más suave', d: 'Banda más dura o pisarla más corta' },
  'Extensión de tríceps con banda': { p: ['Pisa la banda por detrás y sujétala con las dos manos detrás de la cabeza, con los codos hacia arriba.', 'Estira los brazos hacia el techo sin mover los codos.', 'Baja despacio detrás de la cabeza.'], k: ['core', 'tempo', 'hombros'], x: ['arquear', 'prisa'], f: 'Banda más suave', d: 'Banda más dura o a un brazo' },
  'Elevaciones laterales': { p: ['De pie, una mancuerna ligera en cada mano y los codos un poco doblados.', 'Sube los brazos hacia los lados hasta la altura de los hombros.', 'Baja despacio hasta el lado de las piernas.'], k: ['core', 'tempo', 'control'], x: ['impulso', 'encoge'], f: 'Con menos peso o un brazo cada vez', d: 'Aguantando 1 s arriba' },
  // calentamientos nuevos
  'Carrera con cambios de dirección': { p: ['Trote suave por todo el espacio.', 'A cada palmada, cambia de dirección o de ritmo.', 'Añade desplazamientos laterales y hacia atrás.'], k: ['mirada', 'antepie', 'relaj'], x: ['pasos', 'mirar'], f: 'Solo cambios de dirección suaves', d: 'Que cada señal pida un gesto distinto' },
  'Rondo de calentamiento': { p: ['Grupos de 4–6 en círculo con 1–2 en el medio.', 'Pases a dos toques, moviéndose para ofrecer línea de pase.', 'Quien pierde el balón entra al medio.'], k: ['mirada', 'todos', 'juego'], x: ['espera', 'mirar'], f: 'Más espacio y libre de toques', d: 'A un toque y menos espacio' },
  'Conducción libre': { p: ['Cada uno con un balón en un espacio marcado.', 'Conduce con las dos piernas cambiando de dirección.', 'A la señal: para, gira o cambia de ritmo.'], k: ['mirada', 'relaj', 'todos'], x: ['mirar', 'tension'], f: 'Caminando', d: 'Robar el balón a otro sin perder el propio' },
  'Bote libre': { p: ['Cada uno con un balón en un espacio marcado.', 'Bota con las dos manos cambiando de dirección.', 'A la señal: para, pivota o cambia de mano.'], k: ['mirada', 'relaj', 'todos'], x: ['mirar', 'tension'], f: 'En el sitio', d: 'Intentar tocar el balón de otro sin perder el propio' },
  'Pases en movimiento': { p: ['En parejas o tríos, a 5–10 m.', 'Pasa y muévete a un espacio libre para recibir.', 'Cambia el tipo de pase cada minuto.'], k: ['mirada', 'todos', 'relaj'], x: ['espera', 'mirar'], f: 'Parados y a menos distancia', d: 'Con un defensor pasivo' },
  'Juego del pañuelo': { p: ['Dos equipos enfrentados, cada jugador con un número.', 'Se dice un número y salen esos jugadores a por el pañuelo (o el balón).', 'Quien lo coge vuelve a su línea sin que lo toquen.'], k: ['reaccion', 'explos', 'juego'], x: ['espera'], f: 'Sin persecución', d: 'Decir dos números o una operación matemática' },
  'Relevos con balón': { p: ['Equipos de 3–4 en fila.', 'Conduce, bota o lleva el balón hasta el cono y vuelve.', 'Entrega el balón al siguiente.'], k: ['juego', 'relaj', 'explos'], x: ['espera', 'tension'], f: 'Caminando', d: 'Con obstáculos o la mano o pierna menos hábil' },
  'Juego de animales': { p: ['Desplazamientos imitando animales: oso, cangrejo, rana y canguro.', '10–15 m de cada uno.', 'Cambia de animal a la señal.'], k: ['core', 'juego', 'todos'], x: ['prisa', 'cadCae'], f: 'Menos metros', d: 'En forma de carrera de relevos' },
  'Escalera de coordinación': { p: ['Escalera en el suelo (o líneas con tiza).', 'Pisa dentro de cada hueco: un pie, dos pies, lateral, dentro-fuera.', 'Termina cada pasada con 5 m de carrera.'], k: ['antepie', 'mirada', 'relaj'], x: ['mirar', 'tension'], f: 'Más despacio', d: 'Con un pase o una señal al salir' },
  'Movilidad en desplazamiento (FIFA 11+)': { p: ['Trote entre conos a 15 m.', 'En cada ida: rodilla arriba y abrir la cadera, cerrar la cadera, círculos con un compañero.', 'Termina con saltos cortos y frenadas.'], k: ['rango', 'rodPie', 'todos'], x: ['rebote', 'rodDentro'], f: 'Caminando', d: 'Más rápido' },
  'Zancada con giro de tronco': { p: ['Da un paso largo hacia delante.', 'Baja y gira el tronco hacia la pierna de delante.', 'Vuelve al centro y avanza con la otra pierna.'], k: ['rodLinea', 'rango', 'core'], x: ['rodDentro', 'prisa'], f: 'Sin bajar tanto', d: 'Con un balón en las manos' },
  'Sombra de boxeo': { p: ['Guardia alta, pies separados y rodillas sueltas.', 'Golpes rectos suaves con desplazamientos cortos.', 'Sube el ritmo en el último minuto.'], k: ['relaj', 'mirada', 'resp'], x: ['tension', 'apnea'], f: 'Solo desplazamientos', d: 'Combinaciones de tres golpes' },
  'Movilidad de hombros con banda': { p: ['Banda elástica sujeta con los brazos estirados delante.', 'Llévala por encima de la cabeza hasta detrás sin doblar los codos.', 'Vuelve despacio: 10 veces.'], k: ['hombros', 'rango', 'tempo'], x: ['arquear', 'prisa'], f: 'Agarre más abierto', d: 'Agarre más cerrado' },
  'Gestos del deporte a ritmo creciente': { p: ['Haz los gestos principales de tu deporte a ritmo suave.', 'Súbelo cada pasada.', 'Las últimas a ritmo de competición.'], k: ['relaj', 'explos', 'calidad'], x: ['rapido', 'tension'], f: 'Solo a ritmo suave', d: 'Con oposición o con un compañero' },
  'Nado suave con técnica': { p: ['200–300 m a ritmo cómodo.', 'Alterna estilos o ejercicios de técnica cada 50 m.', 'Termina con 4 × 25 m subiendo el ritmo.'], k: ['relaj', 'resp', 'ritmo'], x: ['rapido', 'tension'], f: 'Con tabla o pull-buoy', d: 'Añadir 25 m rápidos' }
};
// guía de una tarea técnica o un juego: se arma con el deporte y el aspecto que trabaja
// claves y errores nuevos
Object.assign(EJ_K, { codosAlt: 'Codos altos, apuntando al frente.', pegada: 'La barra sube pegada a las piernas.', lumbar: 'La zona lumbar pegada al suelo todo el tiempo.',
  sinGiro: 'El tronco no gira: resiste el tirón de la banda.', escap: 'Empieza cada tirón juntando las escápulas.' });
Object.assign(EJ_X, { codosCaen: 'Dejar caer los codos.', soloBrazos: 'Tirar solo con los brazos, sin juntar las escápulas.', lumbarSube: 'Despegar la zona lumbar del suelo.',
  hombroAdel: 'Dejar que los hombros se vayan hacia delante.', bloquea: 'Bloquear las rodillas de golpe al final.' });
Object.assign(EJ_GUIA, {
  'Sentadilla frontal': { p: ['Barra apoyada delante de los hombros, con los dedos debajo de ella y los codos altos.', 'Toma aire y baja recto entre las piernas hasta el paralelo o algo más.', 'Sube empujando el suelo sin dejar caer los codos.'], k: ['codosAlt', 'pecho', 'rodPie'], x: ['codosCaen', 'espRed', 'talonUp'], f: 'Sentadilla goblet', d: 'Más carga o una pausa de 2 s abajo' },
  'Prensa de piernas': { p: ['Siéntate con la espalda y la cadera apoyadas y los pies al ancho de la cadera en la plataforma.', 'Suelta los seguros y baja la plataforma hasta que las rodillas lleguen cerca del pecho sin despegar la cadera.', 'Empuja con todo el pie hasta casi estirar las piernas.'], k: ['rodPie', 'talon', 'control'], x: ['bloquea', 'rodDentro', 'arquear'], f: 'Menos peso y menos recorrido', d: 'A una pierna' },
  'Subida al cajón': { p: ['Frente a un cajón o banco a la altura de la rodilla, apoya un pie entero arriba.', 'Sube empujando solo con esa pierna hasta quedar de pie sobre el cajón.', 'Baja despacio con la misma pierna y repite.'], k: ['rodLinea', 'pecho', 'control'], x: ['impulso', 'rodDentro'], f: 'Cajón más bajo', d: 'Con mancuernas o un cajón más alto' },
  'Zancada caminando': { p: ['De pie, con una mancuerna en cada mano si usas peso.', 'Da un paso largo hacia delante y baja hasta que la rodilla de atrás casi toque el suelo.', 'Empuja con la pierna de delante y enlaza el siguiente paso con la otra pierna.'], k: ['rodLinea', 'pecho', 'core'], x: ['rodDentro', 'tronco'], f: 'Zancada hacia atrás', d: 'Con más peso o más pasos' },
  'Sentadilla isométrica en pared': { p: ['Espalda apoyada en la pared y pies un paso por delante.', 'Baja hasta que las rodillas queden dobladas a unos 90°.', 'Aguanta el tiempo marcado respirando con normalidad.'], k: ['rodPie', 'talon', 'resp'], x: ['apnea', 'rodDentro'], f: 'Menos flexión de rodillas', d: 'Más tiempo o a una pierna' },
  'Peso muerto': { p: ['La barra sobre la mitad del pie; agárrala con las manos fuera de las piernas.', 'Baja la cadera, pecho alto y espalda recta; toma aire y aprieta el abdomen.', 'Empuja el suelo con las piernas y sube con la barra pegada al cuerpo hasta quedar de pie.'], k: ['espalda', 'pegada', 'resp'], x: ['espRed', 'impulso', 'arquear'], f: 'Peso muerto rumano con mancuernas', d: 'Más carga con menos repeticiones' },
  'Hip thrust con barra': { p: ['La parte alta de la espalda apoyada en un banco, la barra sobre la cadera con una almohadilla.', 'Pies al ancho de la cadera y rodillas dobladas.', 'Sube la cadera hasta que el tronco quede horizontal, aprieta los glúteos 1 s y baja despacio.'], k: ['gluteo', 'core', 'mirada'], x: ['arquear', 'cuello'], f: 'Puente de glúteos', d: 'A una pierna o con más carga' },
  'Peso muerto a una pierna': { p: ['De pie sobre una pierna, con una mancuerna en cada mano o en la mano contraria.', 'Inclina el tronco hacia delante mientras la otra pierna se va atrás, en línea con la espalda.', 'Vuelve arriba apretando el glúteo de la pierna de apoyo.'], k: ['cadera', 'espalda', 'estable'], x: ['tronco', 'espRed'], f: 'Con la punta del pie de atrás tocando el suelo', d: 'Con más peso' },
  'Swing con pesa rusa': { p: ['Pies algo más abiertos que los hombros, la pesa delante en el suelo.', 'Llévala entre las piernas con la cadera atrás y la espalda recta.', 'Empuja la cadera hacia delante con fuerza para que la pesa suba hasta la altura del pecho.'], k: ['cadera', 'gluteo', 'explos'], x: ['espRed', 'brazosSolo'], f: 'Peso muerto rumano con mancuernas', d: 'Una pesa más pesada o a una mano' },
  'Press de banca con mancuernas': { p: ['Tumbado en el banco, una mancuerna en cada mano a la altura del pecho.', 'Empuja hacia arriba hasta estirar los brazos.', 'Baja despacio con los codos a unos 45° del cuerpo.'], k: ['codos', 'hombros', 'tempo'], x: ['codAbre', 'arquear'], f: 'Flexiones', d: 'Más peso o bajar en 3 s' },
  'Press inclinado con mancuernas': { p: ['Banco inclinado a unos 30°, la espalda apoyada y una mancuerna en cada mano.', 'Empuja hacia arriba por encima del pecho.', 'Baja despacio hasta la altura del pecho.'], k: ['codos', 'hombros', 'tempo'], x: ['codAbre', 'arquear'], f: 'Menos peso', d: 'Con barra' },
  'Press militar con barra': { p: ['De pie, la barra delante de los hombros y las manos algo más abiertas que ellos.', 'Aprieta glúteos y abdomen y empuja la barra recta hacia arriba, apartando la cabeza.', 'Baja controlado hasta los hombros.'], k: ['core', 'gluteo', 'tempo'], x: ['arquear', 'impulso'], f: 'Press militar con mancuernas', d: 'Push press' },
  'Push press': { p: ['De pie, la barra delante de los hombros.', 'Dobla un poco las rodillas, rápido y con el tronco recto.', 'Estira las piernas con fuerza y aprovecha el impulso para llevar la barra arriba.'], k: ['explos', 'core', 'espalda'], x: ['arquear', 'tronco'], f: 'Press militar con barra', d: 'Más carga' },
  'Fondos en paralelas': { p: ['Sujétate en las paralelas con los brazos estirados.', 'Baja doblando los codos hasta que los hombros queden a la altura de los codos.', 'Empuja hasta estirar los brazos.'], k: ['hombros', 'tempo', 'core'], x: ['hombroAdel', 'impulso'], f: 'Fondos en banco', d: 'Con lastre' },
  'Fondos en banco': { p: ['Manos en el borde de un banco detrás de ti y piernas estiradas delante.', 'Baja doblando los codos, con la espalda cerca del banco.', 'Empuja hasta estirar los brazos.'], k: ['hombros', 'tempo', 'codos'], x: ['hombroAdel', 'encoge'], f: 'Con las rodillas dobladas', d: 'Con los pies elevados' },
  'Flexiones con pies elevados': { p: ['Los pies sobre un banco o cajón y las manos en el suelo, algo más abiertas que los hombros.', 'Baja el pecho hasta casi tocar el suelo con el cuerpo recto.', 'Empuja hasta estirar los brazos.'], k: ['recto', 'codos', 'core'], x: ['cadCae', 'codAbre'], f: 'Flexiones', d: 'Con una pausa abajo' },
  'Jalón al pecho': { p: ['Sentado, con las piernas sujetas, agarra la barra un poco más abierta que los hombros.', 'Tira de la barra hacia la parte alta del pecho llevando los codos hacia las costillas.', 'Sube despacio hasta estirar los brazos.'], k: ['escap', 'hombros', 'tempo'], x: ['impulso', 'soloBrazos'], f: 'Menos peso', d: 'Dominadas' },
  'Remo con barra': { p: ['Inclina el tronco a unos 45° con la cadera atrás y la espalda recta.', 'Tira de la barra hacia el ombligo juntando las escápulas.', 'Bájala despacio hasta estirar los brazos.'], k: ['espalda', 'escap', 'tempo'], x: ['espRed', 'impulso'], f: 'Remo con mancuerna', d: 'Con una pausa de 1 s arriba' },
  'Remo en polea baja': { p: ['Sentado, con los pies apoyados y las rodillas un poco dobladas.', 'Tira del agarre hacia el ombligo con el tronco quieto y las escápulas juntas.', 'Vuelve despacio hasta estirar los brazos.'], k: ['escap', 'espalda', 'tempo'], x: ['impulso', 'soloBrazos'], f: 'Con una banda elástica', d: 'A un brazo' },
  'Face pull': { p: ['Polea o banda a la altura de la cara, agarre con las dos manos.', 'Tira hacia la cara separando las manos, con los codos altos.', 'Aguanta 1 s y vuelve despacio.'], k: ['escap', 'hombros', 'tempo'], x: ['encoge', 'impulso'], f: 'Con una banda más suave', d: 'Aguantando 2 s atrás' },
  'Curl de bíceps con mancuernas': { p: ['De pie, una mancuerna en cada mano y los codos pegados al cuerpo.', 'Sube las pesas doblando los codos sin mover los hombros.', 'Baja despacio hasta estirar los brazos.'], k: ['tempo', 'hombros', 'core'], x: ['impulso', 'arquear'], f: 'Menos peso', d: 'Bajar en 3 s' },
  'Extensión de tríceps por encima de la cabeza': { p: ['De pie o sentado, una mancuerna sujeta con las dos manos por encima de la cabeza.', 'Bájala detrás de la cabeza doblando solo los codos.', 'Estira los brazos de nuevo sin abrir los codos.'], k: ['tempo', 'core', 'codos'], x: ['arquear', 'codAbre'], f: 'Menos peso', d: 'Más peso o bajar en 3 s' },
  'Press Pallof': { p: ['De lado a una polea o banda, sujeta el agarre pegado al pecho con las dos manos.', 'Estira los brazos al frente sin dejar que el tronco gire.', 'Aguanta 2 s y vuelve al pecho; cambia de lado.'], k: ['sinGiro', 'core', 'resp'], x: ['tronco', 'apnea'], f: 'Banda más suave', d: 'De rodillas o con más tensión' },
  'Dead bug': { p: ['Boca arriba, brazos hacia el techo y caderas y rodillas dobladas a 90°.', 'Estira a la vez un brazo hacia atrás y la pierna contraria hacia delante, sin tocar el suelo.', 'Vuelve al centro y cambia de lado.'], k: ['lumbar', 'resp', 'tempo'], x: ['lumbarSube', 'prisa'], f: 'Mover solo las piernas', d: 'Con una banda o un peso ligero en las manos' },
  'Bird dog': { p: ['A cuatro patas, manos debajo de los hombros y rodillas debajo de la cadera.', 'Estira un brazo al frente y la pierna contraria atrás, en línea con la espalda.', 'Aguanta 2 s, vuelve y cambia de lado.'], k: ['espalda', 'estable', 'core'], x: ['tronco', 'arquear'], f: 'Mover solo un brazo o solo una pierna', d: 'Tocar codo con rodilla debajo del cuerpo' },
  'Rueda abdominal': { p: ['De rodillas, las manos en la rueda debajo de los hombros.', 'Rueda hacia delante despacio con el abdomen firme hasta donde no se arquee la espalda.', 'Vuelve tirando con el abdomen.'], k: ['core', 'recto', 'control'], x: ['arquear', 'cadCae'], f: 'Menos recorrido', d: 'Desde los pies' },
  'Elevación de piernas colgado': { p: ['Cuélgate de una barra con los brazos estirados.', 'Sube las piernas hasta la altura de la cadera sin balancearte.', 'Bájalas despacio.'], k: ['core', 'tempo', 'hombros'], x: ['impulso', 'prisa'], f: 'Con las rodillas dobladas', d: 'Piernas estiradas hasta la barra' } });
const EJ_CLASE_J = { inv: ['futbol', 'futsal', 'baloncesto', 'balonmano', 'rugby', 'ultimate', 'hockey'], red: ['voleibol', 'raqueta'], bate: ['beisbol'], lucha: ['combate'] };
const ejClaseJ = k => Object.keys(EJ_CLASE_J).find(c => EJ_CLASE_J[c].includes(k)) || '';
// claves de cada tipo de aspecto técnico
const EJ_ASPK = [
  [/pase|recep|control/, ['Orienta el cuerpo antes de recibir.', 'Pasa al compañero que está libre, al pie o al espacio.', 'Después de pasar, muévete para volver a recibir.']],
  [/condu|bote|regat|1c1|uno/, ['Balón cerca, con toques suaves.', 'Mira arriba entre toque y toque.', 'Cambia de ritmo para superar al rival.']],
  [/final|tiro|lanz|remate|ataque/, ['Mira el objetivo antes de tirar.', 'Apoya el pie o el cuerpo hacia donde quieres que vaya.', 'Precisión primero, potencia después.']],
  [/defen|marca|bloq|presi/, ['Ponte entre el rival y la meta.', 'Pasos cortos y el peso en la parte delantera del pie.', 'Mira el balón y al rival a la vez.']],
  [/trans|contra/, ['Al perder el balón, presiona los primeros 5 s.', 'Al recuperar, busca el pase hacia delante rápido.', 'Ocupa los carriles para dar opciones.']],
  [/aereo|cabez|salto|rebote/, ['Calcula la trayectoria antes de saltar.', 'Salta con los brazos y en el punto más alto.', 'Aterriza estable y listo para seguir.']],
  [/saque|servi/, ['La misma rutina antes de cada saque.', 'Lanza o suelta el balón siempre igual.', 'Elige zona antes de sacar.']],
  [/tact|posic|espac|organ/, ['Ocupa el espacio libre, no te amontones.', 'Comunícate: habla y pide el balón.', 'Ajusta tu posición a la del balón.']],
  [/salida|viraj|nado|brazada|patada/, ['Cuerpo alineado y largo en el agua.', 'Respira sin levantar la cabeza.', 'Cuenta brazadas para medir la eficiencia.']],
  [/pedal|cadencia|ciclo/, ['Cadencia estable y pedalada redonda.', 'Tronco quieto y hombros relajados.', 'Cambia de marcha antes de necesitarla.']],
  [/carrera|zancada|ritmo|salida|veloc/, ['Apoya debajo de la cadera.', 'Brazos activos y relajados.', 'Mantén la postura alta aunque te canses.']],
  [/golpe|guard|combin|esquiv|proyec/, ['Guardia arriba al terminar cada golpe.', 'El golpe nace de las piernas y la cadera.', 'Respira al golpear.']]];
const EJ_ASPK0 = ['Haz el gesto despacio y bien antes de acelerarlo.', 'Repite muchas veces con poca espera.', 'Corrige un solo detalle cada vez.'];
// preguntas para guiar el descubrimiento (enseñanza comprensiva, TGfU): por tipo de juego y por tema
const EJ_PREG = {
  inv: { atq: ['¿Dónde está el espacio libre para recibir?', '¿Cuándo es mejor pasar y cuándo avanzar con el balón?', '¿Qué haces justo después de pasar?'],
    def: ['¿Dónde te colocas para que no te superen?', '¿Cuándo vas a por el balón y cuándo esperas?', '¿Cómo os ayudáis entre defensores?'],
    tra: ['¿Qué haces en los 5 s después de perder el balón?', '¿Hacia dónde pasas nada más recuperarlo?'] },
  red: { atq: ['¿A qué zona del campo rival es más difícil llegar?', '¿Cómo engañas al rival sobre dónde vas a enviar el balón?', '¿Cuándo atacas y cuándo solo mantienes el punto?'],
    def: ['¿Dónde te colocas después de cada golpe?', '¿Cómo cubrís el campo entre compañeros?'] },
  bate: { atq: ['¿Hacia dónde golpeas para que no te eliminen?', '¿Cuándo corres a la siguiente base?'], def: ['¿A qué base lanzas para eliminar?', '¿Quién cubre cada zona?'] },
  lucha: { atq: ['¿Cuándo está el rival desequilibrado para atacar?', '¿Cómo preparas el ataque con un amago?'], def: ['¿Cómo mantienes la distancia segura?', '¿Qué haces justo después de defender?'] },
  ind: { atq: ['¿Qué parte del gesto te sale mejor y cuál falla?', '¿Qué sentiste en la repetición que salió mejor?', '¿Cómo mantienes la técnica cuando te cansas?'] } };
const ejTema = a => /defen|marca|bloq|presi|recep/.test(a || '') ? 'def' : /trans|contra/.test(a || '') ? 'tra' : 'atq';
// guía completa de un ejercicio o tarea: { p, k (textos), x (textos), f, d, q (preguntas), org }
// preguntas de la periodización táctica según el momento del juego del mesociclo
const EJ_PREG_PR = {
  'Organización ofensiva': ['¿Cómo podemos abrir espacios para que un compañero reciba solo?', '¿Cuándo conviene avanzar con el pase y cuándo conservar el balón?'],
  'Organización defensiva': ['¿Cómo nos colocamos para cerrar el camino hacia nuestra meta?', '¿Quién presiona al que tiene el balón y quién cubre detrás?'],
  'Transición defensa-ataque': ['Cuando recuperamos el balón, ¿qué es lo primero que buscamos?', '¿Cómo salimos rápido antes de que el rival se ordene?'],
  'Transición ataque-defensa': ['Cuando perdemos el balón, ¿qué hacemos en los primeros segundos?', '¿Quién presiona enseguida y quién vuelve a cerrar?'] };
function ejGuia(f, o = {}) {
  const g = EJ_GUIA[f.ex];
  if (g) return { p: g.p, k: (g.k || []).map(x => EJ_K[x]).filter(Boolean), x: (g.x || []).map(x => EJ_X[x]).filter(Boolean), f: g.f, d: g.d };
  if (f.b !== 'tec' && !f.tar) return null;
  if (f.preg) { const pq = EJ_PREG[ejClaseJ(o.sport) || 'ind'];
    return { p: ['Para el juego y reúne al grupo cerca, de pie.', 'Haz una o dos preguntas y deja que respondan ellos.', 'Resume en una frase lo que van a practicar ahora.'], k: ['Pregunta, no expliques: que encuentren ellos la solución.', 'Una o dos preguntas bastan: el tiempo es para jugar.'],
      q: o.pr && EJ_PREG_PR[o.pr] || pq[ejTema((o.asp || '') + ' ')] || pq.atq }; }
  // tarea técnica o juego: organización, puntos clave del aspecto, variantes y preguntas
  const a = (f.asp || o.asp || '') + ' ' + (f.ex || '').toLowerCase(), jc = ejClaseJ(o.sport), jug = f.jug != null ? !!f.jug : /\b(juego|partido|rondo|contra|\d+ ?c ?\d+|\d+ ?v ?\d+)/i.test(f.ex);
  const kk = (EJ_ASPK.find(([re]) => re.test(a)) || [0, EJ_ASPK0])[1];
  const org = [];
  if (f.esp) org.push(typeof clPon === 'function' ? clPon('Espacio: {}', f.esp) : f.esp);
  if (f.grp) org.push(typeof clPon === 'function' ? clPon('Grupos: {}', f.grp) : f.grp);
  const pq = EJ_PREG[jc || 'ind'], tm = ejTema(a), q = jug || !jc ? (pq[tm] || pq.atq) : [];
  return { org, k: kk, x: jug ? [EJ_X.espera, EJ_X.mirar] : [EJ_X.prisa, EJ_X.fatiga],
    f: jug ? 'Más espacio, más compañeros que rivales (superioridad) o menos reglas' : 'Más despacio, sin oposición y a menos distancia',
    d: jug ? 'Menos espacio, menos toques o igualdad numérica' : 'Más rápido, con oposición o con toma de decisión', q };
}
// html de la guía dentro de la ficha del ejercicio
function ejGuiaHtml(f, o) {
  const g = ejGuia(f, o); if (!g) return '';
  const t = s => esc(typeof T === 'function' ? T(s) : s), li = A => A.map(s => `<li>${t(s)}</li>`).join('');
  return `<div class="ejGuia">${ejMusHtml(f.ex)}`
    + (g.org?.length ? `<p class="ejG"><b>${t('Organización')}</b> ${g.org.map(t).join(' · ')}</p>` : '')
    + (g.p?.length ? `<p class="ejGt">${t('Cómo se hace')}</p><ol class="ejPasosL">${li(g.p)}</ol>` : '')
    + (g.k?.length ? `<p class="ejGt">${t('Puntos clave')}</p><ul class="ejOk">${li(g.k)}</ul>` : '')
    + (g.x?.length ? `<p class="ejGt">${t('Errores comunes')}</p><ul class="ejMal">${li(g.x)}</ul>` : '')
    + (g.f || g.d ? `<div class="ejVar">${g.f ? `<span><small>${t('Más fácil')}</small>${t(g.f)}</span>` : ''}${g.d ? `<span><small>${t('Más difícil')}</small>${t(g.d)}</span>` : ''}</div>` : '')
    + (g.q?.length ? `<p class="ejGt">${t('Preguntas para guiar al grupo')}</p><ul class="ejPreg">${li(g.q)}</ul>` : '')
    + `</div>`;
}
