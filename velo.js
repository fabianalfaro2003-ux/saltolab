// ---------- Velocidad sin peso: cada repetición con el propio cuerpo, con la cámara en vivo ----------
// Sentadilla, zancada, flexiones, fondos y dominadas, vistos de lado. La app sigue el punto medio de los hombros y mide la
// velocidad media de cada subida (fase concéntrica: del punto más bajo al más alto) y la pérdida de velocidad en la serie
// = (repetición más rápida − última) ÷ más rápida (Sánchez-Medina y González-Badillo 2011; en dominadas, Sánchez-Moreno 2017).
// En todos los ejercicios la subida es cuando los hombros suben: en dominadas es la primera mitad (se empieza colgado) y en
// el resto la segunda (se baja primero). Por eso basta con buscar el punto más bajo y medir hasta el más alto que le sigue.
// ponytail: estimación por esqueleto a 30–60 fps, menos precisa que un encoder lineal. Sin carga externa: no da 1RM.
// Usa de app.js: $, esc, db, athlete, persist, fx, uid, mean, vbMid, LIVE, liveMsg, liveRes, liveKeep, liveList, isPR, sonido, BW_EJ.

// r: recorrido mínimo de los hombros para contar la repetición (fracción de la estatura en la imagen); tip: dónde poner el teléfono
const BWX = {
  Sentadilla: { r: 0.12, ic: 'Baja hasta que los muslos queden paralelos al suelo y sube lo más rápido que puedas.',
    tip: 'Pon el teléfono fijo, <b>de lado</b>, a la altura de la cadera y a 3–4 m. Que se vea todo el cuerpo.' },
  Zancadas: { r: 0.08, ic: 'Alterna o repite la misma pierna; baja hasta que la rodilla de atrás casi toque el suelo y sube rápido.',
    tip: 'Pon el teléfono fijo, <b>de lado</b>, a la altura de la cadera y a 3–4 m. Que se vea todo el cuerpo.' },
  Flexiones: { r: 0.07, ic: 'Cuerpo recto de la cabeza a los pies; baja hasta casi tocar el suelo con el pecho y empuja rápido.',
    tip: 'Pon el teléfono fijo, <b>de lado</b>, en el suelo o a poca altura y a 2–3 m. Que se vea todo el cuerpo.' },
  Fondos: { r: 0.07, ic: 'En paralelas o en un banco; baja hasta que los codos formen un ángulo recto y empuja rápido.',
    tip: 'Pon el teléfono fijo, <b>de lado</b>, a la altura del pecho y a 2–3 m. Que se vea todo el cuerpo.' },
  Dominadas: { r: 0.12, ic: 'Empieza colgado con los brazos estirados; sube hasta pasar la barbilla por encima de la barra lo más rápido que puedas.',
    tip: 'Pon el teléfono fijo, <b>de lado</b>, a 3–4 m. Que se vean la barra y todo el cuerpo.' }
};
const VW = { ex: BW_EJ.includes(localStorage.getItem('saltolab_vwEx')) ? localStorage.getItem('saltolab_vwEx') : 'Sentadilla', stop: localStorage.getItem('saltolab_vwStop') || '0' };
// franjas de pérdida de velocidad (estudios con barra: Pareja-Blanco 2017); sin peso son una guía
const bwZona = loss => loss < 20 ? 'Lejos del fallo: buena para la velocidad y la potencia, con poca fatiga.'
  : loss <= 40 ? 'Esfuerzo medio-alto: trabajo de fuerza y de masa muscular.' : 'Cerca del fallo: mucha fatiga. Descansa más antes de la siguiente serie.';

function liveBw(t, Spx) {
  const ex = BWX[$('#liveBwEx').value] ? $('#liveBwEx').value : 'Sentadilla', X = BWX[ex], e = LIVE.B.at(-1), sy = x => vbMid(x.P, 11, 12)[1], y = sy(e);
  const S = LIVE.bw ??= { st: 'baja', bot: e, seg: [e], reps: [], tl: t, ex }, m = px => px / Spx * LIVE.Hcm / 100, h = 0.025 * Spx;
  if (S.st === 'baja') {   // buscando el punto más bajo
    if (y >= sy(S.bot)) { S.bot = e; S.seg = [e]; } else S.seg.push(e);
    if (sy(S.bot) - y > h) Object.assign(S, { st: 'sube', top: e });
    if (S.reps.length >= 2 && t - S.tl > 4) return liveBwSave();   // 4 s sin repeticiones tras la serie: se guarda sola
    if (!S.reps.length) liveMsg(`<b>${esc(ex)}</b>: ${esc(X.ic)} Cada repetición se cuenta sola; al parar 4 s se guarda la serie.`);
    return;
  }
  S.seg.push(e);
  if (y < sy(S.top)) { S.top = e; return; }   // sigue subiendo
  const rom = sy(S.bot) - sy(S.top), baja = y - sy(S.top) > h, quieto = t - S.top.t > 0.5;
  if (rom >= X.r * Spx && (baja || quieto)) {   // terminó la subida
    // Arriba y abajo el cuerpo casi se detiene y el temblor del esqueleto movería los extremos: se suaviza la altura
    // (media de 5 cuadros) y la subida va desde el último cuadro a menos de 0,4 % de la estatura del punto más bajo
    // hasta el primero a menos de 0,4 % del más alto.
    const Q = S.seg.slice(0, S.seg.indexOf(S.top) + 1), Y = Q.map((x, i) => { const w = Q.slice(Math.max(0, i - 2), i + 3).map(sy); return w.reduce((a, b) => a + b, 0) / w.length; });
    const tol = 0.004 * Spx, yb = Math.max(...Y), yt = Math.min(...Y), iA = Y.findLastIndex((y, i) => y >= yb - tol && i < Y.indexOf(yt)), iB = Y.findIndex((y, i) => i > iA && y <= yt + tol);
    const v = iA >= 0 && iB > iA ? m(Y[iA] - Y[iB]) / (Q[iB].t - Q[iA].t) : 0;
    if (v > 0.05 && v < 3) {
      S.reps.push(v); S.tl = t; const best = Math.max(...S.reps), loss = (best - v) / best * 100, lim = +$('#liveBwStop').value;
      if (lim > 0 && S.reps.length > 1 && loss >= lim && !S.parar) {
        S.parar = true; navigator.vibrate?.([200, 100, 200]); sonido('listo');
        liveRes(`Para aquí<b>−${fx(loss, 0, '%')}</b>Llegaste a tu límite de pérdida (${lim} %)`);
      } else liveRes(`Repetición ${S.reps.length}<b>${fx(v, 2, 'm/s')}</b>${S.reps.length > 1 ? `Pérdida de velocidad ${fx(loss, 0, '%')}` : 'velocidad media de la subida'}`);
      liveMsg(S.reps.map((x, i) => `${i + 1}: ${fx(x, 2)}`).join(' · '));
    }
    Object.assign(S, { st: 'baja', bot: e, seg: [e] });
  } else if (baja || t - S.bot.t > 8) Object.assign(S, { st: 'baja', bot: e, seg: [e] });   // media repetición o se quedó a medias: no cuenta
}
function liveBwSave() {
  const S = LIVE.bw; if (!S || S.reps.length < 2) return;
  const R = S.reps, n = R.length, best = Math.max(...R), loss = Math.max(0, (best - R.at(-1)) / best * 100), a = athlete();
  const pr = isPR(db.tests.filter(x => x.athlete === a.id && x.test === 'vbw' && x.ex === S.ex).map(x => x.v), best, true);
  const x = { id: uid(), u: Date.now(), athlete: a.id, date: new Date().toISOString(), test: 'vbw', ex: S.ex, n, v: best, vm: mean(R), loss, r: R.map(v => Math.round(v * 100) / 100), fps: LIVE.fr?.length };
  db.tests.push(x); persist(); liveKeep({ k: 'test', id: x.id }); LIVE.bw = null; liveList(); navigator.vibrate?.(120); sonido(pr ? 'record' : 'guardado');
  liveRes(`${pr ? '<svg class="ic t au" aria-hidden="true"><use href="#i-trofeo"/></svg>¡Tu mejor velocidad en este ejercicio!' : 'Serie guardada'}<b>${n} rep.</b>Mejor ${fx(best, 2, 'm/s')} · media ${fx(mean(R), 2, 'm/s')} · pérdida ${fx(loss, 0, '%')}<br>${bwZona(loss)}`);
}

// ---------- la herramienta: elegir ejercicio, abrir la cámara y ver las series guardadas ----------
function vwBarras(x) {   // una barra por repetición, la más rápida llena
  const R = Array.isArray(x.r) && x.r.length ? x.r : [x.v], mx = Math.max(...R);
  return `<div style="display:flex;align-items:flex-end;gap:4px;height:96px;margin:8px 0 2px" role="img" aria-label="Velocidad de cada repetición">${R.map((v, i) => `<div style="flex:1;max-width:44px;text-align:center;font-size:11px"><div style="height:${Math.max(6, Math.round(v / mx * 70))}px;border-radius:6px 6px 2px 2px;background:var(--acc);opacity:${(0.45 + 0.55 * v / mx).toFixed(2)}"></div>${fx(v, 2)}<br><span class="mut">${i + 1}</span></div>`).join('')}</div>`;
}
function vwDibuja() {
  const box = document.getElementById('vwBox'); if (!box) return;
  const a = athlete(), X = BWX[VW.ex], L = db.tests.filter(x => x.athlete === a.id && x.test === 'vbw' && x.ex === VW.ex).sort((p, q) => p.date < q.date ? 1 : -1), u = L[0];
  const best = L.length ? Math.max(...L.map(x => x.v)) : null, d = x => new Date(x.date).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  const html = `<p class="mut" style="margin:0">Mide la velocidad de cada repetición con tu propio cuerpo y cuánto se pierde en la serie. La cámara sigue tus hombros de lado.</p>
    <div class="chips" id="vwEx">${BW_EJ.map(k => `<button data-vwex="${k}" class="${k === VW.ex ? 'on' : ''}" aria-pressed="${k === VW.ex}">${k}</button>`).join('')}</div>
    <p style="margin:10px 0 0">${esc(X.ic)}</p><p class="mut" style="margin:4px 0 0">${X.tip}</p>
    <div class="row"><label>Parar al perder<select id="vwStop">${[['0', 'Sin límite'], ['10', '10 %'], ['20', '20 %'], ['30', '30 %'], ['40', '40 %']].map(([v, t]) => `<option value="${v}"${v === VW.stop ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <button id="vwGo" class="mark set" style="flex:1"><svg class="ic t" aria-hidden="true"><use href="#i-camara"/></svg>Medir con la cámara</button></div>
    ${u ? `<h3 style="margin:14px 0 0">Última serie · ${d(u)}</h3>${vwBarras(u)}
      <div class="stats"><div>Mejor<b>${fx(u.v, 2, 'm/s')}</b></div><div>Media<b>${fx(u.vm, 2, 'm/s')}</b></div><div>Pérdida de velocidad<b>${fx(u.loss, 0, '%')}</b></div></div>
      <p class="mut" style="margin:6px 0 0">${bwZona(u.loss)}${best > u.v ? `<br>Tu mejor velocidad en este ejercicio: ${fx(best, 2, 'm/s')}.` : ''}</p>
      ${L.length > 1 ? `<table style="margin-top:10px"><thead><tr><th>Día</th><th>Reps</th><th>Mejor</th><th>Pérdida de velocidad</th></tr></thead><tbody>${L.slice(0, 8).map(x => `<tr><td>${d(x)}</td><td>${x.n}</td><td><b>${fx(x.v, 2)}</b></td><td>${fx(x.loss, 0, '%')}</td></tr>`).join('')}</tbody></table>` : ''}`
    : `<p class="mut sinDatos" style="margin:14px 0 0">Aún no hay series de este ejercicio. Haz la primera con la cámara.</p>`}
    <p class="mut" style="margin:10px 0 0">Para comparar días, haz la serie igual: mismo recorrido, misma cámara y cada subida lo más rápido posible. La medida sale del esqueleto: es menos precisa que un encoder.</p>`;
  if (box._h !== html) { box.innerHTML = box._h = html; vwEnlaza(box); }
}
function vwEnlaza(box) {
  box.querySelectorAll('[data-vwex]').forEach(b => b.onclick = () => { VW.ex = b.dataset.vwex; localStorage.setItem('saltolab_vwEx', VW.ex); sonido('toque'); vwDibuja(); });
  $('#vwStop').onchange = e => { VW.stop = e.target.value; localStorage.setItem('saltolab_vwStop', VW.stop); };
  $('#vwGo').onclick = () => {
    $('#liveBwEx').value = VW.ex; $('#liveBwStop').value = VW.stop; LIVE.want = 'BW';
    $('#liveBtn').onclick(); LIVE.want = null;   // sin estatura en el perfil, la cámara no se abre y la próxima medición vuelve a lo normal
  };
}
