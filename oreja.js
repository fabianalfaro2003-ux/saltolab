// ---------- el oído de Brinco: reconoce su nombre ----------
// Corre aparte (en un Worker) para no frenar la app. Recibe el micrófono en trozos y contesta solo sí o no: el sonido no se graba, no se guarda ni sale del teléfono, y no hay que enseñarle la voz a nadie.
// 16 kHz → 32 bandas cada 10 ms → una red que resume cada 80 ms en 96 números → un clasificador que mira los últimos resúmenes y dice si acaba de sonar «Brinco».
// La red es «speech embedding» de Google (Apache 2.0). El clasificador es propio: aprendió con voces artificiales de licencia abierta diciendo «Brinco» y con grabaciones de personas
// diciendo otras cosas (FLEURS es-419 y Mini Speech Commands, CC BY 4.0). Los números de los dos van en oreja.bin.
const OREJA = (() => {
  const N = 512, REV = new Uint16Array(N), COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2), re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) { let r = 0; for (let j = 0; j < 9; j++) r = r << 1 | i >> j & 1; REV[i] = r; if (i < N / 2) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = -Math.sin(2 * Math.PI * i / N); } }
  let R = null;   // la red: ventana, bandas, capas y clasificador
  function lee(buf) { const dv = new DataView(buf), n = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n + (4 - n % 4) % 4;
    const f = k => { const x = new Float32Array(buf, o, k); o += k * 4; return x; }, q = (k, b) => { const s = f(b), z = new Int16Array(buf, o, k), x = new Float32Array(k), a = k / b; o += k * 2 + k % 2 * 2; for (let i = 0; i < k; i++) x[i] = z[i] * s[i / a | 0]; return x; };
    R = { win: f(N), mel: h.mel.map(([i, k]) => [i, f(k)]), capas: h.capas.map(c => c.p ? c : { ...c, k: q(c.h * c.w * c.a * c.b, c.b), s: c.sb ? new Float32Array(c.b) : f(c.b) }), mu: f(96), sd: f(96), d: h.d.slice(1).map((b, i) => ({ a: h.d[i], b, w: f(h.d[i] * b), s: f(b) })), n: h.d[0] / 96, u: h.u }; }
  // 512 muestras a 16 kHz (en enteros de 16 bits) → 32 bandas
  function banda(x, o) { const W = R.win; for (let i = 0; i < N; i++) { const j = REV[i]; re[j] = x[o + i] * W[i]; im[j] = 0; }
    for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, p = N / s; for (let i = 0; i < N; i += s) for (let j = 0; j < h; j++) { const c = COS[j * p], d = SIN[j * p], a = i + j, b = a + h, r = re[b] * c - im[b] * d, m = re[b] * d + im[b] * c; re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m; } }
    const m = new Float32Array(32); R.mel.forEach(([i, w], j) => { let s = 0; for (let k = 0; k < w.length; k++) s += w[k] * (re[i + k] ** 2 + im[i + k] ** 2); m[j] = Math.log10(Math.max(s, 1e-10)) + 2; }); return m; }
  // la red por filas: cada capa guarda las que le faltan, así cada 80 ms solo se calcula lo nuevo. Una fila son frecuencias × canales
  function hilo() { const cola = R.capas.map(() => []);
    return function pasa(m) { let F = [m]; for (let l = 0; l < R.capas.length && F.length; l++) { const c = R.capas[l], q = cola[l]; q.push(...F); F = [];
        while (q.length >= c.h) { F.push(c.p ? junta(c, q) : conv(c, q)); q.splice(0, c.p ? c.h : 1); } } return F[0] ?? null; }; }
  function junta(c, q) { const { a, f, h } = c, g = f >> 1, o = new Float32Array(g * a), x = q[0], y = q[h - 1]; for (let i = 0; i < g; i++) for (let d = 0; d < a; d++) { const p = i * 2 * a + d; let v = Math.max(x[p], x[p + a]); if (h > 1) v = Math.max(v, y[p], y[p + a]); o[i * a + d] = v; } return o; }
  function conv(c, q) { const { a, b, f, h, w, k, s, lin } = c, o = new Float32Array(f * b), P = w >> 1;
    for (let i = 0; i < f; i++) for (let d = 0; d < b; d++) { let v = s[d], p = d * h * w * a; for (let u = 0; u < h; u++) { const x = q[u]; for (let j = -P; j <= P; j++, p += a) { const t = i + j; if (t < 0 || t >= f) continue; const r = t * a; for (let e = 0; e < a; e++) v += x[r + e] * k[p + e]; } } if (!lin) { if (v < 0) v *= .2; if (v < -.4) v = -.4; } o[i * b + d] = v; }
    return o; }
  // los últimos resúmenes → probabilidad de que acabe de sonar el nombre
  function puntua(L) { let x = new Float32Array(R.n * 96); L.forEach((e, i) => { for (let j = 0; j < 96; j++) x[i * 96 + j] = (e[j] - R.mu[j]) / R.sd[j]; }); R.d.forEach((c, i) => { const y = new Float32Array(c.b); for (let j = 0; j < c.b; j++) { let v = c.s[j]; for (let e = 0; e < c.a; e++) v += x[e] * c.w[j * c.a + e]; y[j] = i < R.d.length - 1 && v < 0 ? 0 : v; } x = y; }); return 1 / (1 + Math.exp(-x[0])); }
  // recibe el micrófono en trozos (16 kHz, de -1 a 1) y devuelve true al oír el nombre. En silencio no calcula la red
  function atento() { let X = new Float32Array(0), Q = [], H = [], paso = hilo(), E = [], piso = null, voz = 0, seg = 0, calla = 0, n = 0; const ATRAS = 76 + 8 * (R.n - 1);
    const oye = x => { const y = new Float32Array(X.length + x.length); y.set(X); for (let i = 0; i < x.length; i++) y[X.length + i] = Math.max(-32768, Math.min(32767, x[i] * 32767)); let o = 0, si = false;
      for (; o + N <= y.length; o += 160) { const m = banda(y, o); let e = 0; for (let j = 4; j < 28; j++) e += m[j]; e /= 24; piso = piso == null ? e : e < piso ? piso * .8 + e * .2 : piso + Math.min(.004, (e - piso) * .004); if (e > piso + .55) voz = 130; else if (voz) voz--; if (calla) calla--; H.push(m); if (H.length > ATRAS) H.shift();
        if (!voz) { n = 0; continue; } if (n) Q.push(m); else { paso = hilo(); E = []; seg = 0; Q = [...H]; }   // al empezar a hablar, arranca con lo que sonó justo antes
        while (Q.length) { const r = paso(Q.shift()); n++; if (!r) continue; E.push(r); if (E.length > R.n) E.shift(); if (E.length < R.n) continue; const p = oye.p = puntua(E); oye.max = Math.max(oye.max ?? 0, p); seg = p >= R.u[0] ? seg + 1 : 0; if (!calla && (p >= R.u[1] || seg >= 2)) { calla = 150; seg = 0; si = true; } } }
      X = y.slice(o); return si; }; return oye; }
  return { lee, banda, hilo, puntua, atento, lista: () => !!R };
})();
if (typeof module !== 'undefined') module.exports = OREJA;
// mensajes: { red: ArrayBuffer } la primera vez, { nuevo: 1, ver } al empezar a escuchar (con ver, contesta también { p }, el parecido) y Float32Array (1280 muestras) después. Contesta 'lista' y 'oido'
else if (typeof importScripts === 'function') { let oye = null, ver = false, ant; onmessage = e => { const d = e.data; if (d instanceof Float32Array) { if (oye?.(d)) postMessage('oido'); else if (ver && oye?.p !== ant) postMessage({ p: ant = oye.p }); } else if (d.red) { OREJA.lee(d.red); postMessage('lista'); } else if (d.nuevo) { oye = OREJA.atento(); ver = d.ver; } }; }
