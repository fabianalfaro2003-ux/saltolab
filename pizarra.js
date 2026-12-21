// ---------- Pizarra táctica: jugadas y posiciones de cada deporte de equipo ----------
// Campo a escala (metros), fichas que se arrastran, flechas de carrera y de pase, jugadas por pasos que se pueden ver animadas.
// Las jugadas se guardan en este teléfono (localStorage 'saltolab_pizarra', por deporte). Depende de app.js (esc, $, pedir, pregunta, aviso, sonido).
const PZ_KEY = 'saltolab_pizarra';
const PZ = { sp: '', j: null, i: 0, modo: 'mover', arr: null, fl: null, anim: 0 };
const pzT = s => s;   // el diccionario de la página traduce al mostrar
const PZ_COL = { a: '#2e8bff', b: '#ff5a4e', o: '#ffffff', linea: 'rgba(255,255,255,.85)', carrera: '#ffffff', pase: '#ffd23f' };
// campos: ancho y alto en metros, color del suelo y líneas
const pzC = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`, pzR = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const pzP = d => `<path d="${d}"/>`;
const PZ_CAMPO = {
  futbol: { w: 105, h: 68, s: '#2f7d4a', l: () => pzR(0, 0, 105, 68) + pzP('M52.5 0V68') + pzC(52.5, 34, 9.15) + pzR(0, 13.84, 16.5, 40.32) + pzR(88.5, 13.84, 16.5, 40.32)
      + pzR(0, 24.84, 5.5, 18.32) + pzR(99.5, 24.84, 5.5, 18.32) + pzP('M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3') + pzP('M88.5 26.7A9.15 9.15 0 0 0 88.5 41.3') + pzR(-1.5, 30.34, 1.5, 7.32) + pzR(105, 30.34, 1.5, 7.32) },
  futsal: { w: 40, h: 20, s: '#3a6fa8', l: () => pzR(0, 0, 40, 20) + pzP('M20 0V20') + pzC(20, 10, 3) + pzP('M0 2.5A6 6 0 0 1 6 8.5V11.5A6 6 0 0 1 0 17.5') + pzP('M40 2.5A6 6 0 0 0 34 8.5V11.5A6 6 0 0 0 40 17.5') + pzR(-.8, 8.5, .8, 3) + pzR(40, 8.5, .8, 3) },
  balonmano: { w: 40, h: 20, s: '#3a6fa8', l: () => pzR(0, 0, 40, 20) + pzP('M20 0V20') + pzP('M0 2.5A6 6 0 0 1 6 8.5V11.5A6 6 0 0 1 0 17.5') + pzP('M40 2.5A6 6 0 0 0 34 8.5V11.5A6 6 0 0 0 40 17.5')
      + `<path stroke-dasharray="1 .8" d="M0 -.5A9 9 0 0 1 9 8.5V11.5A9 9 0 0 1 0 20.5M40 -.5A9 9 0 0 0 31 8.5V11.5A9 9 0 0 0 40 20.5"/>` + pzP('M7 9.5V10.5M33 9.5V10.5') + pzR(-.8, 8.5, .8, 3) + pzR(40, 8.5, .8, 3) },
  baloncesto: { w: 28, h: 15, s: '#c98d4e', l: () => pzR(0, 0, 28, 15) + pzP('M14 0V15') + pzC(14, 7.5, 1.8) + pzR(0, 5.05, 5.8, 4.9) + pzR(22.2, 5.05, 5.8, 4.9) + pzC(5.8, 7.5, 1.8) + pzC(22.2, 7.5, 1.8)
      + pzP('M0 .9H2.99A6.75 6.75 0 0 1 2.99 14.1H0') + pzP('M28 .9H25.01A6.75 6.75 0 0 0 25.01 14.1H28') + pzC(1.575, 7.5, .23) + pzC(26.425, 7.5, .23) },
  voleibol: { w: 18, h: 9, s: '#d58a3c', l: () => pzR(0, 0, 18, 9) + pzP('M6 0V9M12 0V9') + `<path stroke-width="3" d="M9 -.6V9.6"/>` },
  rugby: { w: 120, h: 70, s: '#2f7d4a', l: () => pzR(0, 0, 120, 70) + pzP('M10 0V70M110 0V70M32 0V70M88 0V70M60 0V70') + `<path stroke-dasharray="2 2" d="M50 0V70M70 0V70M10 5H110M10 65H110M10 15H110M10 55H110"/>` },
  ultimate: { w: 100, h: 37, s: '#2f7d4a', l: () => pzR(0, 0, 100, 37) + pzP('M18 0V37M82 0V37') + pzP('M36 18H37M63 18H64') },
  beisbol: { w: 120, h: 110, s: '#2f7d4a', l: () => `<path fill="#b9824b" stroke="none" d="M60 101L33 74A38 38 0 0 1 87 74Z"/>` + pzP('M60 101L1 42M60 101L119 42') + pzP('M1 42A84 84 0 0 1 119 42')
      + pzP('M60 101L79.4 81.6L60 62.2L40.6 81.6Z') + pzC(60, 82, 2.7) + pzR(78.4, 80.6, 2, 2) + pzR(59, 61.2, 2, 2) + pzR(39.6, 80.6, 2, 2) + pzP('M58.8 100.2H61.2L61.2 101.4L60 102.4L58.8 101.4Z') }
};
// posiciones (fracción del campo: x a lo largo, y a lo ancho). B, si falta, es A reflejado.
const PZ_SH = (A, dx = .025, dy = .04) => A.map(([x, y]) => [x + dx, y + dy]);
const PZ_FORM = {
  futbol: [
    { n: '4-4-2', A: [[.04, .5], [.17, .15], [.15, .38], [.15, .62], [.17, .85], [.3, .15], [.28, .38], [.28, .62], [.3, .85], [.44, .4], [.44, .6]] },
    { n: '4-3-3', A: [[.04, .5], [.17, .15], [.15, .38], [.15, .62], [.17, .85], [.3, .3], [.27, .5], [.3, .7], [.43, .18], [.46, .5], [.43, .82]] },
    { n: '3-5-2', A: [[.04, .5], [.15, .28], [.14, .5], [.15, .72], [.3, .1], [.27, .35], [.25, .5], [.27, .65], [.3, .9], [.44, .4], [.44, .6]] }],
  futsal: [
    { n: '3-1', A: [[.04, .5], [.15, .5], [.28, .2], [.28, .8], [.42, .5]] },
    { n: '2-2', A: [[.04, .5], [.16, .3], [.16, .7], [.36, .3], [.36, .7]] },
    { n: '4-0', A: [[.04, .5], [.3, .12], [.24, .38], [.24, .62], [.3, .88]] }],
  baloncesto: [
    { n: 'Ataque 5 abiertos', A: [[.62, .5], [.7, .15], [.7, .85], [.93, .06], [.93, .94]], B: [[.67, .5], [.75, .2], [.75, .8], [.9, .14], [.9, .86]] },
    { n: 'Ataque 4 abiertos y 1 dentro', A: [[.62, .5], [.68, .12], [.68, .88], [.93, .08], [.86, .6]], B: [[.67, .5], [.73, .18], [.73, .82], [.9, .16], [.9, .58]] },
    { n: 'Defensa en zona 2-3', A: [[.62, .5], [.7, .15], [.7, .85], [.93, .06], [.93, .94]], B: [[.8, .35], [.8, .65], [.92, .2], [.94, .5], [.92, .8]] }],
  voleibol: [
    { n: 'Posiciones base', A: [[.17, .83], [.42, .83], [.42, .5], [.42, .17], [.17, .17], [.17, .5]] },
    { n: 'Recepción en W', A: [[.34, .86], [.46, .72], [.32, .5], [.34, .14], [.16, .32], [.16, .68]] },
    { n: 'Recepción de 3', A: [[.22, .8], [.46, .72], [.45, .5], [.45, .28], [.22, .2], [.22, .5]] }],
  balonmano: [
    { n: 'Ataque 3-3 contra defensa 6-0', A: [[.04, .5], [.95, .08], [.72, .22], [.68, .5], [.72, .78], [.95, .92], [.85, .5]], B: [[.97, .5], [.84, .1], [.84, .26], [.84, .42], [.84, .58], [.84, .74], [.84, .9]] },
    { n: 'Ataque 2-4 contra defensa 6-0', A: [[.04, .5], [.95, .08], [.7, .35], [.7, .65], [.95, .92], [.85, .38], [.85, .62]], B: [[.97, .5], [.84, .1], [.84, .26], [.84, .42], [.84, .58], [.84, .74], [.84, .9]] },
    { n: 'Defensa 5-1', A: [[.04, .5], [.95, .08], [.72, .22], [.68, .5], [.72, .78], [.95, .92], [.85, .5]], B: [[.97, .5], [.84, .12], [.84, .31], [.84, .5], [.84, .69], [.84, .88], [.74, .5]] }],
  rugby: [
    { n: 'Melé y línea de tres cuartos', A: [[.47, .46], [.47, .5], [.47, .54], [.44, .42], [.44, .47], [.44, .53], [.44, .58], [.41, .5], [.46, .62], [.4, .7], [.36, .76], [.33, .82], [.3, .9], [.36, .1], [.22, .5]] },
    { n: 'Touch (line-out)', A: [[.48, .03], [.46, .12], [.46, .17], [.46, .22], [.46, .27], [.46, .32], [.46, .37], [.46, .42], [.43, .47], [.4, .55], [.37, .63], [.34, .71], [.31, .82], [.36, .95], [.22, .6]] }],
  ultimate: [
    { n: 'Stack vertical', A: [[.3, .5], [.27, .66], [.4, .5], [.48, .5], [.56, .5], [.64, .5], [.72, .5]], B: PZ_SH([[.3, .5], [.27, .66], [.4, .5], [.48, .5], [.56, .5], [.64, .5], [.72, .5]]) },
    { n: 'Stack horizontal', A: [[.3, .3], [.3, .5], [.3, .7], [.55, .1], [.55, .37], [.55, .63], [.55, .9]], B: PZ_SH([[.3, .3], [.3, .5], [.3, .7], [.55, .1], [.55, .37], [.55, .63], [.55, .9]]) }],
  beisbol: [
    { n: 'Defensa estándar', A: [[.5, .74], [.5, .96], [.68, .62], [.6, .48], [.4, .48], [.32, .62], [.2, .26], [.5, .12], [.8, .26]], B: [[.46, .9]] },
    { n: 'Corredor en primera', A: [[.5, .74], [.5, .96], [.66, .72], [.59, .52], [.42, .52], [.32, .64], [.2, .26], [.5, .12], [.8, .26]], B: [[.46, .9], [.62, .74]] }]
};
const pzHay = sp => !!PZ_CAMPO[sp];
const pzGuardadas = () => { try { return JSON.parse(localStorage.getItem(PZ_KEY)) || {}; } catch { return {}; } };
const pzId = () => Math.random().toString(36).slice(2, 9);
function pzNueva(sp, f = 0) {
  const C = PZ_CAMPO[sp], F = PZ_FORM[sp][f], B = F.B || F.A.map(([x, y]) => [1 - x, y]), tok = [], pos = {};
  F.A.forEach(([x, y], i) => { const id = 'a' + i; tok.push({ id, e: 'a', n: String(i + 1) }); pos[id] = [x * C.w, y * C.h]; });
  B.forEach(([x, y], i) => { const id = 'b' + i; tok.push({ id, e: 'b', n: String(i + 1) }); pos[id] = [x * C.w, y * C.h]; });
  tok.push({ id: 'o', e: 'o', n: '' });
  const ba = sp === 'beisbol' ? [.5, .72] : sp === 'voleibol' ? [.12, .83] : sp === 'balonmano' || sp === 'baloncesto' ? [F.A[sp === 'balonmano' ? 3 : 0][0] - .02, F.A[sp === 'balonmano' ? 3 : 0][1] + .05] : [.5, .5];
  pos.o = [ba[0] * C.w, ba[1] * C.h];
  return { id: pzId(), sp, n: '', f, tok, pasos: [{ pos, fl: [] }] };
}
function pzDibuja(sp) {
  const box = document.getElementById('pzBox'); if (!box || !pzHay(sp)) return;
  if (PZ.sp !== sp || !PZ.j) Object.assign(PZ, { sp, j: pzNueva(sp), i: 0 });
  const M = pzGuardadas()[sp] || [], j = PZ.j;
  box.innerHTML = `<p class="mut depGrpD">${esc(pzT('Mueve las fichas, dibuja carreras y pases, y añade pasos para contar la jugada. Se guarda en este teléfono.'))}</p>`
    + `<div class="pzTop"><label>${esc(pzT('Formación'))}<select id="pzForm">${PZ_FORM[sp].map((F, i) => `<option value="${i}"${i === j.f ? ' selected' : ''}>${esc(pzT(F.n))}</option>`).join('')}</select></label>`
    + `<label>${esc(pzT('Mis jugadas'))}<select id="pzMis"><option value="">${esc(pzT(M.length ? 'Elige una jugada' : 'Todavía no hay'))}</option>${M.map(x => `<option value="${esc(x.id)}"${x.id === j.id ? ' selected' : ''} translate="no">${esc(x.n)}</option>`).join('')}</select></label></div>`
    + `<div class="pzModos" role="group" aria-label="${esc(pzT('Qué hace tu dedo'))}">${[['mover', 'mano', 'Mover'], ['carrera', 'correr', 'Carrera'], ['pase', 'flecha', 'Pase'], ['borrar', 'no', 'Borrar']].map(([k, ic, n]) =>
      `<button data-pzm="${k}" aria-pressed="${PZ.modo === k}"><svg class="ic" aria-hidden="true"><use href="#i-${ic}"/></svg><span>${esc(pzT(n))}</span></button>`).join('')}</div>`
    + `<div class="pzCampo">${pzSvg()}</div>`
    + `<div class="pzPasos"><button id="pzAnt" aria-label="${esc(pzT('Paso anterior'))}"${PZ.i ? '' : ' disabled'}>‹</button><span><span>${esc(pzT('Paso'))}</span> <b>${PZ.i + 1}</b> <span>${esc(pzT('de'))}</span> <b>${j.pasos.length}</b></span>`
    + `<button id="pzSig" aria-label="${esc(pzT('Paso siguiente'))}"${PZ.i < j.pasos.length - 1 ? '' : ' disabled'}>›</button>`
    + `<button id="pzMasP" class="mark"><svg class="ic" aria-hidden="true"><use href="#i-mas"/></svg><span>${esc(pzT('Paso'))}</span></button>`
    + `<button id="pzVer" class="mark set"${j.pasos.length > 1 ? '' : ' disabled'}><svg class="ic" aria-hidden="true"><use href="#i-play"/></svg><span>${esc(pzT('Ver jugada'))}</span></button></div>`
    + `<p class="mut pzAyuda">${esc(pzT('«+ Paso» copia este paso y mueve cada ficha hasta el final de su flecha: así se arma la jugada.'))}</p>`
    + `<div class="vBtns izq pzMas"><button id="pzMasA"><span>${esc(pzT('+ Jugador'))}</span> <i class="pzPt a"></i></button><button id="pzMasB"><span>${esc(pzT('+ Rival'))}</span> <i class="pzPt b"></i></button>`
    + `<button id="pzLimpia">${esc(pzT('Quitar flechas'))}</button><button id="pzGuarda" class="mark set"><svg class="ic" aria-hidden="true"><use href="#i-ok"/></svg>${esc(pzT('Guardar jugada'))}</button>`
    + `<button id="pzImg"><svg class="ic" aria-hidden="true"><use href="#i-descargar"/></svg>${esc(pzT('Descargar imagen'))}</button>`
    + `<button id="pzNueva">${esc(pzT('Nueva jugada'))}</button>${M.some(x => x.id === j.id) ? `<button id="pzBorra" class="peligro">${esc(pzT('Borrar jugada'))}</button>` : ''}</div>`;
  pzEnlaza();
}
function pzSvg(pos) {
  const C = PZ_CAMPO[PZ.sp], j = PZ.j, P = j.pasos[PZ.i], r = Math.max(C.w, C.h) / 38, m = r * 1.6;
  pos ??= P.pos;
  const fl = (pos === P.pos ? P.fl : []).map((f, k) => pzFlecha(f, k, r)).join('');
  const tk = j.tok.filter(t => pos[t.id]).map(t => { const [x, y] = pos[t.id];
    return t.e === 'o' ? `<g class="pzTok" data-t="o" transform="translate(${x} ${y})"><circle r="${r * .55}" fill="#fff" stroke="#222" stroke-width="${r * .12}"/></g>`
      : `<g class="pzTok" data-t="${t.id}" transform="translate(${x} ${y})"><circle r="${r}" fill="${PZ_COL[t.e]}" stroke="#fff" stroke-width="${r * .14}"/><text text-anchor="middle" dy="${r * .38}" font-size="${r * 1.05}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif" style="font:700 ${r * 1.05}px system-ui,sans-serif;fill:#fff;stroke:none">${esc(t.n)}</text></g>`; }).join('');
  return `<svg id="pzSvg" viewBox="${-m} ${-m} ${C.w + 2 * m} ${C.h + 2 * m}" role="img" aria-label="${esc(pzT('Pizarra táctica'))}" xmlns="http://www.w3.org/2000/svg">`
    + `<defs><marker id="pzFc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${PZ_COL.carrera}"/></marker>`
    + `<marker id="pzFp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${PZ_COL.pase}"/></marker></defs>`
    + `<rect x="${-m}" y="${-m}" width="${C.w + 2 * m}" height="${C.h + 2 * m}" fill="${C.s}"/>`
    + `<g fill="none" stroke="${PZ_COL.linea}" stroke-width="${Math.max(C.w, C.h) / 300}">${C.l()}</g><g id="pzFl">${fl}</g><g id="pzTk">${tk}</g></svg>`;
}
function pzFlecha(f, k, r) {
  const [x1, y1] = f.a, [x2, y2] = f.b, w = Math.max(r * .22, .08);
  return f.k === 'p' ? `<line data-f="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${PZ_COL.pase}" stroke-width="${w}" marker-end="url(#pzFp)"/>`
    : `<line data-f="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${PZ_COL.carrera}" stroke-width="${w}" stroke-dasharray="${r * .6} ${r * .4}" marker-end="url(#pzFc)"/>`;
}
const pzRedibuja = () => { const c = document.querySelector('.pzCampo'); if (c) { c.innerHTML = pzSvg(); pzCampoEnlaza(); } };
function pzPunto(e) {
  const s = $('#pzSvg'), pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform(s.getScreenCTM().inverse()), C = PZ_CAMPO[PZ.sp], m = Math.max(C.w, C.h) / 38 * 1.6;
  return [Math.round(Math.max(-m, Math.min(C.w + m, q.x)) * 10) / 10, Math.round(Math.max(-m, Math.min(C.h + m, q.y)) * 10) / 10];
}
function pzCampoEnlaza() {
  const s = $('#pzSvg'); if (!s) return;
  s.onpointerdown = e => {
    if (PZ.anim) return;
    const g = e.target.closest('.pzTok'), fe = e.target.closest('[data-f]'), P = PZ.j.pasos[PZ.i], p = pzPunto(e);
    if (PZ.modo === 'borrar') {
      if (fe) { P.fl.splice(+fe.dataset.f, 1); pzRedibuja(); }
      else if (g && g.dataset.t !== 'o') { const id = g.dataset.t; PZ.j.tok = PZ.j.tok.filter(t => t.id !== id); PZ.j.pasos.forEach(x => delete x.pos[id]); pzRedibuja(); }
      return;
    }
    if (PZ.modo === 'mover') { if (!g) return; PZ.arr = g.dataset.t; }
    else { const a = g ? [...P.pos[g.dataset.t]] : p; PZ.fl = { k: PZ.modo === 'pase' ? 'p' : 'c', a, b: a }; }
    s.setPointerCapture(e.pointerId); e.preventDefault();
  };
  s.onpointermove = e => {
    const P = PZ.j.pasos[PZ.i];
    if (PZ.arr) { P.pos[PZ.arr] = pzPunto(e); const g = s.querySelector(`[data-t="${PZ.arr}"]`); if (g) g.setAttribute('transform', `translate(${P.pos[PZ.arr].join(' ')})`); }
    else if (PZ.fl) { PZ.fl.b = pzPunto(e); const r = Math.max(PZ_CAMPO[PZ.sp].w, PZ_CAMPO[PZ.sp].h) / 38; $('#pzFl').innerHTML = P.fl.map((f, k) => pzFlecha(f, k, r)).join('') + pzFlecha(PZ.fl, -1, r); }
  };
  s.onpointerup = s.onpointercancel = () => {
    const P = PZ.j.pasos[PZ.i], C = PZ_CAMPO[PZ.sp];
    if (PZ.fl && Math.hypot(PZ.fl.b[0] - PZ.fl.a[0], PZ.fl.b[1] - PZ.fl.a[1]) > Math.max(C.w, C.h) / 40) P.fl.push(PZ.fl);
    const habia = PZ.fl; PZ.arr = null; PZ.fl = null; if (habia) pzRedibuja();
  };
}
// el paso siguiente: cada ficha que empieza una flecha va hasta su final (el balón sigue los pases)
function pzSiguiente(P) {
  const pos = JSON.parse(JSON.stringify(P.pos)), C = PZ_CAMPO[PZ.sp], r = Math.max(C.w, C.h) / 38, cerca = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= r * 1.3;
  P.fl.forEach(f => {
    const ids = Object.keys(P.pos).filter(id => (f.k === 'p') === (id === 'o') && cerca(P.pos[id], f.a));
    const id = ids.sort((x, y) => Math.hypot(P.pos[x][0] - f.a[0], P.pos[x][1] - f.a[1]) - Math.hypot(P.pos[y][0] - f.a[0], P.pos[y][1] - f.a[1]))[0];
    if (id) pos[id] = [...f.b];
    else if (f.k === 'p' && pos.o && cerca(P.pos.o, f.a)) pos.o = [...f.b];
  });
  return { pos, fl: [] };
}
function pzVer() {
  const j = PZ.j, n = j.pasos.length; if (n < 2 || PZ.anim) return;
  PZ.anim = 1; $('#pzVer').disabled = true;
  let hecho = 0; const fin = () => { if (hecho++) return; clearTimeout(PZ.guarda); PZ.anim = 0; PZ.i = n - 1; if (document.getElementById('pzBox')) pzDibuja(PZ.sp); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {   // sin movimiento: un paso cada segundo
    let i = 0; const sig = () => { if (!document.getElementById('pzSvg')) return PZ.anim = 0; PZ.i = i; pzRedibuja(); if (++i < n) setTimeout(sig, 1000); else setTimeout(fin, 600); };
    return sig();
  }
  const dur = 1100, ini = performance.now();
  PZ.guarda = setTimeout(fin, dur * (n - 1) + 2000);   // por si el navegador pausa la animación
  const paso = t => {
    if (!document.getElementById('pzSvg') || hecho) return;
    const el = t - ini; if (el >= dur * (n - 1)) return setTimeout(fin, 400);
    const i = Math.floor(el / dur), f = (el - i * dur) / dur, e = f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2, A = j.pasos[i].pos, B = j.pasos[i + 1].pos, pos = {};
    Object.keys(B).forEach(id => { const a = A[id] || B[id], b = B[id]; pos[id] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; });
    PZ.i = i; const c = document.querySelector('.pzCampo'); c.innerHTML = pzSvg(pos);
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
async function pzImagen() {
  const s = $('#pzSvg'); if (!s) return;
  const x = new XMLSerializer().serializeToString(s), url = URL.createObjectURL(new Blob([x], { type: 'image/svg+xml' })), im = new Image();
  im.onload = () => {
    const vb = s.viewBox.baseVal, es = 1600 / vb.width, c = document.createElement('canvas'); c.width = 1600; c.height = Math.round(vb.height * es);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `jugada-${PZ.sp}${PZ.j.n ? '-' + PZ.j.n.replace(/[^\w-]+/g, '_') : ''}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  };
  im.onerror = () => { URL.revokeObjectURL(url); aviso(pzT('No pude crear la imagen en este teléfono.')); };
  im.src = url;
}
function pzEnlaza() {
  pzCampoEnlaza();
  const j = PZ.j, sp = PZ.sp;
  document.querySelectorAll('[data-pzm]').forEach(b => b.onclick = () => { PZ.modo = b.dataset.pzm; document.querySelectorAll('[data-pzm]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#pzForm').onchange = async e => {
    const f = +e.target.value;
    if ((j.pasos.length > 1 || j.pasos[0].fl.length) && !await pregunta(pzT('¿Empezar una jugada nueva con esta formación? Lo que no hayas guardado se pierde.'), { si: pzT('Empezar') })) { e.target.value = j.f; return; }
    Object.assign(PZ, { j: pzNueva(sp, f), i: 0 }); pzDibuja(sp);
  };
  $('#pzMis').onchange = e => { const x = (pzGuardadas()[sp] || []).find(y => y.id === e.target.value); if (x) { Object.assign(PZ, { j: JSON.parse(JSON.stringify(x)), i: 0 }); pzDibuja(sp); } };
  $('#pzAnt').onclick = () => { if (PZ.i) { PZ.i--; pzDibuja(sp); } };
  $('#pzSig').onclick = () => { if (PZ.i < j.pasos.length - 1) { PZ.i++; pzDibuja(sp); } };
  $('#pzMasP').onclick = () => { if (j.pasos.length >= 12) return aviso(pzT('Una jugada puede tener hasta 12 pasos.')); j.pasos.splice(PZ.i + 1, 0, pzSiguiente(j.pasos[PZ.i])); PZ.i++; pzDibuja(sp); };
  $('#pzVer').onclick = pzVer;
  const anade = e => { const C = PZ_CAMPO[sp], n = j.tok.filter(t => t.e === e).length; if (n >= 20) return;
    const id = e + pzId(); j.tok.push({ id, e, n: String(n + 1) }); j.pasos.forEach(P => { P.pos[id] = [C.w * (e === 'a' ? .4 : .6), C.h * .5]; }); pzRedibuja(); };
  $('#pzMasA').onclick = () => anade('a'); $('#pzMasB').onclick = () => anade('b');
  $('#pzLimpia').onclick = () => { j.pasos[PZ.i].fl = []; pzRedibuja(); };
  $('#pzImg').onclick = pzImagen;
  $('#pzNueva').onclick = async () => { if ((j.pasos.length > 1 || j.pasos[0].fl.length) && !(pzGuardadas()[sp] || []).some(x => x.id === j.id) && !await pregunta(pzT('¿Empezar una jugada nueva? Lo que no hayas guardado se pierde.'), { si: pzT('Empezar') })) return;
    Object.assign(PZ, { j: pzNueva(sp, j.f), i: 0 }); pzDibuja(sp); };
  $('#pzGuarda').onclick = async () => {
    const n = (await pedir(pzT('Nombre de la jugada'), j.n || ''))?.trim(); if (!n) return;
    j.n = n.slice(0, 40); const G = pzGuardadas(), L = (G[sp] ??= []), i = L.findIndex(x => x.id === j.id);
    if (i >= 0) L[i] = JSON.parse(JSON.stringify(j)); else L.unshift(JSON.parse(JSON.stringify(j)));
    G[sp] = L.slice(0, 40); localStorage.setItem(PZ_KEY, JSON.stringify(G));
    if (typeof sonido === 'function') sonido('guardado'); pzDibuja(sp);
  };
  if ($('#pzBorra')) $('#pzBorra').onclick = async () => {
    if (!await pregunta(pzT('¿Borrar esta jugada guardada?'))) return;
    const G = pzGuardadas(); G[sp] = (G[sp] || []).filter(x => x.id !== j.id); localStorage.setItem(PZ_KEY, JSON.stringify(G));
    Object.assign(PZ, { j: pzNueva(sp, j.f), i: 0 }); pzDibuja(sp);
  };
}
