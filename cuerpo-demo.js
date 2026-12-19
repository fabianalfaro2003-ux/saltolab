// SOLO VISTA PREVIA (rama cuerpo-demo, no se publica): datos sintéticos para ver las pantallas sin cámara ni detector
(function () {
const W = 600, H = 1000;
function mask(rowRuns) { const d = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (const [a, b] of rowRuns(y)) for (let x = Math.max(0, Math.round(a)); x < Math.min(W, Math.round(b)); x++) d[y * W + x] = 1; return { w: W, h: H, d }; }
const lerp = (a, b, t) => a + (b - a) * t;
// --- de frente: hombro izquierdo (derecha de la foto) 8 px más bajo, rodilla izquierda hacia dentro
function frente(back) {
  const L = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, v: 0.99 }));
  const set = (i, x, y) => L[i] = { x: x / W, y: y / H, v: 0.99 };
  const s = back ? -1 : 1, X = x => 300 + (x - 300) * s;   // de espaldas: espejo
  set(0, 300, 100); set(7, X(325), 96); set(8, X(275), 95); set(11, X(370), 208); set(12, X(230), 200);
  set(13, X(392), 360); set(14, X(208), 360); set(15, X(418), 520); set(16, X(182), 520);
  set(23, X(340), 482); set(24, X(260), 480); set(25, X(322), 720); set(26, X(268), 720); set(27, X(330), 900); set(28, X(270), 900);
  set(29, X(332), 930); set(30, X(268), 930); set(31, X(340), 945); set(32, X(260), 945);
  const M = mask(y => {
    if (y >= 50 && y < 150) { const r = Math.sqrt(Math.max(0, 2500 - (y - 100) ** 2)); return [[300 - r, 300 + r]]; }
    if (y >= 150 && y < 195) return [[275, 325]];
    if (y >= 195 && y < 260) return [[200, 400]];
    if (y >= 260 && y < 540) { let w = y < 380 ? lerp(150, 110, (y - 260) / 120) : y < 470 ? lerp(110, 160, (y - 380) / 90) : 160; const R = [[300 - w / 2, 300 + w / 2]];
      if (y < 520) R.unshift([170, 195]), R.push([405, 430]); return R; }
    if (y >= 540 && y < 950) { const t = (y - 540) / 410, w = lerp(70, 30, t); return [[260 - w / 2, 260 + w / 2], [340 - w / 2, 340 + w / 2]]; }
    return [];
  });
  return { L, M };
}
function lado() {
  const L = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, v: 0.3 }));
  const set = (i, x, y, v = 0.99) => L[i] = { x: x / W, y: y / H, v };
  // mira a la derecha de la foto; oreja 6 cm por delante del hombro (32 px)
  set(0, 330, 100); set(8, 298, 98); set(12, 266, 205); set(24, 282, 480); set(26, 296, 720); set(28, 290, 900); set(30, 280, 930); set(32, 320, 945);
  set(7, 298, 98, 0.4); set(11, 266, 205, 0.4); set(23, 282, 480, 0.4); set(25, 296, 720, 0.4); set(27, 290, 900, 0.4);
  const M = mask(y => {
    if (y >= 50 && y < 150) { const r = Math.sqrt(Math.max(0, 2500 - (y - 100) ** 2)); return [[300 - r, 300 + r]]; }
    if (y >= 150 && y < 195) return [[280, 320]];
    if (y >= 195 && y < 540) { const w = y < 380 ? lerp(120, 90, (y - 195) / 185) : y < 470 ? lerp(90, 130, (y - 380) / 90) : 130; return [[290 - w / 2, 290 + w / 2]]; }
    if (y >= 540 && y < 950) { const w = lerp(90, 40, (y - 540) / 410); return [[290 - w / 2, 290 + w / 2]]; }
    return [];
  });
  return { L, M };
}


  function img(M) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), id = g.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { const on = M.d[i]; id.data[i * 4] = on ? 70 : 214; id.data[i * 4 + 1] = on ? 90 : 210; id.data[i * 4 + 2] = on ? 140 : 202; id.data[i * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); return c.toDataURL('image/jpeg', 0.85); }
  addEventListener('load', () => setTimeout(() => {
    const q = location.hash.slice(1); if (!q.startsWith('cu')) return;
    const V = [frente(false), lado(), frente(true)];
    setMode('cuerpo');
    CU.dat = { cm: 175, kg: 70, sexo: 'M', edad: q === 'cumenor' ? 15 : 24 };
    CU.F = V.map((v, i) => ({ img: img(v.M), W, H, L: v.L, r: cuVista(CU_VIS[i].k, v.L, v.M, W, H) }));
    if (q === 'cucmp') { (async () => {
      const w8 = ms => new Promise(r => setTimeout(r, ms));
      localStorage.removeItem('saltolab_cuerpo'); perf = 'atleta'; db.tests = db.tests.filter(x => x.test !== 'postura'); persist();
      const V2 = [frente(false), lado(), frente(true)]; V2[0].L[11] = { ...V2[0].L[11], y: V2[0].L[11].y - 0.005 }; V2[1].L[8] = { ...V2[1].L[8], x: V2[1].L[8].x - 0.03 }; V2[1].L[0] = { ...V2[1].L[0], x: V2[1].L[0].x - 0.03 };
      for (const [k, VV] of [[0, V], [1, V2]]) { CU.dat = { cm: 175, kg: 70, sexo: 'M', edad: 24 }; CU.F = VV.map((v, i) => ({ img: img(v.M), W, H, L: v.L, r: cuVista(CU_VIS[i].k, v.L, v.M, W, H) }));
        cuResultado(); await w8(200); document.querySelector('[data-cusave]').click(); await w8(800);
        if (!k) { const L = cuLocal(); L[0].date = '2026-11-14T15:00:00Z'; cuLocalSet(L); } }
      CU.v = 'inicio'; cuDibuja(); await w8(200); if (location.search.includes('ini')) return; document.querySelector('[data-cucmpgo]').click(); })(); return; }
    if (q === 'curev') { CU.i = 0; CU.v = 'rev'; cuDibuja(); } else cuResultado();
  }, 600));
})();
