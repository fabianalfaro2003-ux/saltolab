// ---------- Explicaciones de primera vez: cada pantalla y herramienta se explica sola la primera vez que se abre ----------
// La primera vez sale UNA frase (campo f) escrita arriba de la pantalla, como una ficha más: no flota, así que no tapa ningún botón ni campo
// (antes era un globo fijo sobre la barra de abajo y caía encima del botón principal de cada pantalla nueva). Se va con «Entendido» o al cambiar de pantalla.
// Lo completo está detrás de «Cómo se usa», de ⚙ › «Explicar esta pantalla» y de Brinco: una ficha con cuatro respuestas (para qué es, para qué
// sirve, cómo usarla en el entrenamiento y qué mejora) y un paseo que ilumina cada parte.
// Lo visto queda en saltolab_rcVisto; «No mostrar más explicaciones» pone saltolab_rcOff.
// Los textos están en español; el diccionario (i18n) los traduce como el resto de la app.
// Va en un <dialog> propio: así queda encima de todo, también de otras ventanas abiertas (Panel del atleta, asistente).
const RCX = { k: null, e: null, i: -1, pasos: [], t: null };
function rcVistos() { try { const v = JSON.parse(localStorage.getItem('saltolab_rcVisto') || '[]'); return new Set(Array.isArray(v) ? v.filter(x => typeof x === 'string') : []); } catch { return new Set(); } }
function rcVisto(k) { const s = rcVistos(); s.add(k); localStorage.setItem('saltolab_rcVisto', JSON.stringify([...s].slice(-400))); }
const rcApagado = () => localStorage.getItem('saltolab_rcOff') === '1';
const rcVisible = el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('.hide, [hidden]'); };
const RC_DLG = { pnDlg: 'panel', asisDlg: 'asistente', teamDlg: 'equipos', gcDlg: 'gesto', gcgDlg: 'gestoGym', icaDlg: 'entrenadorIA', exDlg: 'expediente', gxDlg: 'actividad', mjDlg: 'chat' };   // ventanas con recorrido propio

// qué pantalla se ve ahora (null = ninguna con recorrido, o hay algo encima que no se debe tapar)
function rcClave(manual) {
  const ds = [...document.querySelectorAll('dialog[open]')].filter(d => d.id !== 'rcDlg');
  if (ds.length) return RC_DLG[ds.at(-1).id] ?? null;
  if (!manual && !document.querySelector('#live')?.classList.contains('hide')) return null;   // con la cámara abierta no se tapa nada
  if (!manual && (document.querySelector('#intro') || document.body.classList.contains('vFull') || popAbierto(':not(#rcTip)'))) return null;
  if (typeof mode === 'undefined') return null;
  const m = mode;
  if (m === 'tools' && toolSel?.t === 'Tu deporte' && typeof DEPV !== 'undefined' && ['z', 'e', 'r'].includes(DEPV.tab)) return DEPV.tab === 'z' ? 'pizarra' : DEPV.tab === 'r' ? 'reglas' : 'depEquipo';
  if (m === 'tools') { if (!toolSel) return 'tools'; const p = Object.keys(RCT).find(k => k.startsWith('h:') && toolSel.t.startsWith(k.slice(2))); return p ?? 'h:?' + toolSel.t; }
  if (['prog', 'cmp', 'nutri', 'lesion'].includes(m)) return subSel == null ? m : m + ':' + subSel;
  if (m === 'entreno') return 'entreno:' + (typeof ENT !== 'undefined' && ENT.v || 'hoy');
  return RCT[m] ? m : null;
}
// la ficha de una herramienta sin texto propio se arma con su descripción del índice
function rcDe(k) {
  if (RCT[k]) return RCT[k];
  if (k?.startsWith('h:?')) { const t = k.slice(3), d = typeof toolD === 'function' ? toolD(t) : ['engranaje', '']; return { t, ic: d[0], q: d[1] || 'Una herramienta de Ímpetu.', p: [] }; }
  return null;
}
// mirar si toca explicar la pantalla (se llama al cambiar de pantalla, de herramienta o de pestaña)
function rcVer() {
  clearTimeout(RCX.r); const k = $('#rcDlg')?.open ? null : rcClave(false);
  if (RCX.tip && RCX.tip !== k) rcTipFin();
  if (!k || RCX.tip || rcApagado() || document.visibilityState === 'hidden' || rcVistos().has(k)) return;
  const e = rcDe(k); if (!e) return;
  if (rcEspera(k)) { RCX.r = setTimeout(rcVer, 900); return; }
  if (!document.querySelector('dialog[open]') && !rcArriba()) return;   // con la página bajada la frase quedaría fuera de la vista y movería lo que se está leyendo: sale al volver arriba
  rcTip(k, e);
}
// la frase va al principio de <main>: solo se escribe si ese principio está a la vista
const rcArriba = () => { const m = document.querySelector('main'); return rcVisible(m) && m.getBoundingClientRect().top >= 0; };
// una cosa a la vez: si Brinco está hablando o va a dar la bienvenida, la frase sale después
function rcEspera(k) {
  if ($('#masGlobo') && !document.querySelector('dialog[open]')) return true;
  if (k !== 'home' || typeof MAS === 'undefined' || !MAS.entra || !MAS.cfg.on || !MAS.cfg.bien) return false;
  RCX.h ??= Date.now(); return Date.now() - RCX.h < 8000;   // por si la bienvenida no llega
}
// la frase de la primera vez va escrita dentro de lo que se ve, nunca encima: en una pantalla, al principio de <main>;
// en una ventana abierta, bajo su título. Así no tapa botones, campos ni avisos
const RC_SITIO = '.asisHead, #teamTitle, .pnTop, .mqCab, .gcCab, .exCab';
function rcTip(k, e) {
  rcCss(); const w = [...document.querySelectorAll('dialog[open]')].at(-1), g = document.createElement('div');
  const mas = !w && typeof MAS !== 'undefined' && MAS.cfg.on && rcVisible($('#masFab'));
  g.id = 'rcTip'; g.setAttribute('role', 'status'); g.className = w ? 'enVent' : 'enPag';
  g.innerHTML = `<p>${esc(e.f || e.q)}</p><div class="rcTb"><button type="button" class="rcSi" id="rcOk">Entendido</button><button type="button" id="rcComo">Cómo se usa</button></div>`;
  rcTr(g); RCX.tip = k;
  if (w) { const s = w.querySelector(RC_SITIO); s ? s.after(g) : w.append(g); w.addEventListener('close', rcTipFin, { once: true }); }
  else document.querySelector('main').prepend(g);
  RCX.mas = mas;
  RCX.v = setTimeout(() => rcVisto(k), 2000);   // si se va antes de poder leerla, no cuenta como vista
  g.querySelector('#rcOk').onclick = () => { rcVisto(k); rcTipFin(); };
  g.querySelector('#rcComo').onclick = () => rcAbre(k, e, false);
  if (mas && typeof masPose === 'function') masPose('saluda');
}
function rcTipFin() {
  clearTimeout(RCX.v); clearTimeout(RCX.r); RCX.tip = null; const g = $('#rcTip'); if (!g) return;
  const mas = RCX.mas; RCX.mas = false; g.remove(); if (mas && typeof masPose === 'function') masPose();
}

function rcCss() {
  if ($('#rcCss')) return;
  const s = document.createElement('style'); s.id = 'rcCss';
  s.textContent = `
#rcDlg { position:fixed; inset:0; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; background:transparent; color:var(--tx); overflow:hidden; }
#rcDlg#rcDlg { padding:0 !important; border:0 !important; border-radius:0 !important; box-shadow:none !important; animation:none !important; transform:none !important; }
#rcDlg#rcDlg::before { display:none !important; content:none !important; }
#rcDlg::backdrop { background:transparent !important; -webkit-backdrop-filter:none !important; backdrop-filter:none !important; }
#rcDlg .rcVelo { position:absolute; inset:0; background:rgba(4,8,8,.62); }
#rcDlg.paso .rcVelo { background:transparent; }
#rcHueco { position:absolute; border-radius:14px; box-shadow:0 0 0 200vmax rgba(4,8,8,.66); outline:2px solid var(--acc); outline-offset:2px; pointer-events:none; transition:left .28s ease, top .28s ease, width .28s ease, height .28s ease; }
#rcHueco::after { content:""; position:absolute; inset:-8px; border-radius:18px; border:2px solid var(--acc); opacity:0; animation:rcLatido 1.8s ease-out infinite; }
@keyframes rcLatido { 0% { opacity:.7; transform:scale(.97); } 100% { opacity:0; transform:scale(1.06); } }
.rcFicha { position:absolute; left:50%; bottom:max(12px, env(safe-area-inset-bottom)); transform:translateX(-50%); width:min(460px, calc(100vw - 20px)); max-height:calc(100dvh - 24px); overflow:auto; background:var(--card); border:1px solid var(--line); border-radius:18px; padding:18px 16px 14px; box-shadow:0 18px 50px rgba(0,0,0,.5); animation:rcSube .32s cubic-bezier(.2,.9,.3,1.2); }
@keyframes rcSube { from { opacity:0; transform:translate(-50%, 24px); } }
.rcCab { display:flex; gap:12px; align-items:center; margin-bottom:10px; }
.rcOrb { flex:none; width:46px; height:46px; border-radius:14px; display:grid; place-items:center; background:color-mix(in srgb, var(--acc) 18%, transparent); color:var(--acc); }
.rcOrb .ic { width:24px; height:24px; }
.rcCab small { display:block; color:var(--acc); font-size:12px; letter-spacing:.06em; text-transform:uppercase; }
.rcCab h2 { margin:2px 0 0; font-size:20px; line-height:1.2; }
.rcBl { display:grid; grid-template-columns:22px 1fr; gap:2px 10px; margin:10px 0; }
.rcBl .ic { width:18px; height:18px; color:var(--acc); margin-top:2px; grid-row:span 2; }
.rcBl b { font-size:14px; } .rcBl p { margin:0; color:var(--mut); font-size:14px; line-height:1.45; }
.rcBtns { display:flex; gap:8px; margin-top:14px; } .rcBtns button { flex:1; min-height:46px; }
.rcBtns .rcSi { background:var(--acc); color:var(--onacc); border-color:var(--acc); font-weight:700; flex:1.6; }
.rcNo { display:block; margin:10px auto 0; background:none !important; border:0 !important; color:var(--mut); font-size:13px; text-decoration:underline; min-height:32px; }
.rcBur { position:absolute; width:min(360px, calc(100vw - 20px)); background:var(--card); border:1px solid var(--acc); border-radius:16px; padding:14px 14px 12px; box-shadow:0 14px 40px rgba(0,0,0,.5); transition:left .28s ease, top .28s ease; }
.rcBur .rcNum { display:flex; align-items:center; justify-content:space-between; color:var(--mut); font-size:12px; margin-bottom:6px; padding-right:34px; }
.rcPts { display:flex; gap:5px; } .rcPts i { width:7px; height:7px; border-radius:50%; background:var(--line); } .rcPts i.on { background:var(--acc); width:18px; border-radius:4px; }
.rcBur p { margin:0; font-size:15px; line-height:1.45; }
.rcBur .rcFin { margin-top:8px; color:var(--mut); font-size:13px; }
.rcBur .rcBtns { margin-top:12px; } .rcBur .rcBtns button { min-height:42px; }
.rcX { position:absolute; top:6px; right:6px; width:36px; height:36px; min-height:0 !important; padding:0 !important; display:grid; place-items:center; background:none !important; border:0 !important; color:var(--mut); }
#rcTip { position:relative; z-index:2; flex:none; grid-column:1/-1; box-sizing:border-box; width:auto; margin:12px 0; padding:10px 12px; border-radius:14px; background:color-mix(in srgb, var(--acc) 9%, var(--card)); color:var(--tx); border:1px solid color-mix(in srgb, var(--acc) 45%, transparent); }
#rcTip.enVent { max-width:560px; } :is(#asisDlg, #icaDlg, #pnDlg) > #rcTip.enVent { margin:12px 14px 0; }
#rcTip.enPag { order:-1; margin:0; animation:rcBaja .28s ease backwards; }
@keyframes rcBaja { from { opacity:0; transform:translateY(-6px); } }
#rcTip p { margin:0; font-size:15px; line-height:1.4; text-wrap:pretty; }
#rcTip .rcTb { display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; } #rcTip .rcTb button { min-height:44px; padding:6px 14px; font-size:14px; } #rcTip .rcTb .rcSi { background:var(--acc); color:var(--onacc); border-color:var(--acc); font-weight:700; }
@media (prefers-reduced-motion: reduce) { #rcHueco, .rcBur { transition:none; } #rcHueco::after, .rcFicha, #rcTip.enPag { animation:none; } }
html[data-tema="claro"] #rcDlg .rcVelo { background:rgba(10,20,20,.45); } html[data-tema="claro"] #rcHueco { box-shadow:0 0 0 200vmax rgba(10,20,20,.5); }`;
  document.head.append(s);
}
function rcDlg() {
  let d = $('#rcDlg'); if (d) return d;
  rcCss();
  d = document.createElement('dialog'); d.id = 'rcDlg'; d.setAttribute('aria-label', 'Recorrido de la pantalla');
  d.addEventListener('cancel', () => rcCierra());
  document.body.append(d);
  return d;
}
const rcIco = (ic, cl = '') => `<svg class="ic${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
// la mascota acompaña el recorrido (si está a la vista)
const rcMas = p => typeof masSvg === 'function' && MAS.cfg.on ? `<span class="rcMas" aria-hidden="true">${masSvg(p)}</span>` : '';
const rcTr = el => { if (typeof I18N !== 'undefined' && I18N && typeof trNode === 'function') trNode(el); };   // traducir antes de medir

// pasos que se ven de verdad en esta pantalla (los de partes ocultas se saltan)
function rcPasos(k, e) {
  const P = [];
  if (k.startsWith('h:') && rcVisible($('#toolAth'))) P.push([$('#toolAth'), 'Aquí van el peso, la estatura, la edad y el sexo del atleta elegido arriba. Los cálculos de esta herramienta los usan.']);
  for (const [sel, txt] of e.p || []) {
    const el = [...document.querySelectorAll(sel)].find(rcVisible);
    if (el && !P.some(([x]) => x === el)) P.push([el, txt]);
  }
  return P;
}
function rcAbre(k, e, manual) {
  rcTipFin(); const d = rcDlg(); RCX.k = k; RCX.e = e; RCX.i = -1; RCX.manual = manual;
  rcVisto(k);
  const bl = [['ojo', 'Para qué es', e.q], ['diana', 'Para qué sirve', e.s], ['pesa', 'Cómo usarlo en el entrenamiento', e.u], ['sube', 'Qué puedes mejorar', e.m]].filter(x => x[2]);
  RCX.pasos = rcPasos(k, e);
  const n = RCX.pasos.length;
  d.classList.remove('paso');
  d.innerHTML = `<div class="rcVelo"></div><div class="rcFicha" role="document">
    <div class="rcCab">${rcMas('saluda') || `<span class="rcOrb">${rcIco(e.ic || 'brujula')}</span>`}<div><small>Explicación de la pantalla</small><h2>${esc(e.t)}</h2></div></div>
    ${bl.map(([ic, h, p]) => `<div class="rcBl">${rcIco(ic)}<b>${h}</b><p>${esc(p)}</p></div>`).join('')}
    <div class="rcBtns">${n ? `<button class="rcSi" id="rcVa">${n === 1 ? 'Ver el recorrido (1 paso)' : `Ver el recorrido (${n} pasos)`}</button><button id="rcAhora">Ahora no</button>` : `<button class="rcSi" id="rcAhora">Entendido</button>`}</div>
    ${manual ? '' : '<button class="rcNo" id="rcApaga">No mostrar más explicaciones</button>'}</div>`;
  rcTr(d);
  d.querySelector('#rcVa')?.addEventListener('click', () => rcPaso(0));
  d.querySelector('#rcAhora').addEventListener('click', rcCierra);
  d.querySelector('#rcApaga')?.addEventListener('click', () => { localStorage.setItem('saltolab_rcOff', '1'); rcBtnTxt(); rcCierra();
    typeof aviso === 'function' && aviso('Listo, no saldrán más explicaciones. Para volver a verlas: ⚙ arriba a la derecha › «Explicaciones: desactivadas».'); });
  if (!d.open) d.showModal();
  if (typeof sonido === 'function') try { sonido('fabAbre'); } catch { }
  d.querySelector(n ? '#rcVa' : '#rcAhora')?.focus({ preventScroll: true });
}
function rcPaso(i) {
  const d = $('#rcDlg'), P = RCX.pasos; if (!d?.open) return;
  if (i >= P.length) return rcCierra();
  if (i < 0) return rcAbre(RCX.k, RCX.e, RCX.manual);
  RCX.i = i; const [el, txt] = P[i], ult = i === P.length - 1;
  d.classList.add('paso');
  d.innerHTML = `<div class="rcVelo"></div><div id="rcHueco"></div><div class="rcBur" role="document" aria-live="polite">
    <button class="rcX" id="rcX" aria-label="Saltar el recorrido">${rcIco('no')}</button>
    <div class="rcNum"><span>${`Paso ${i + 1} de ${P.length}`}</span><span class="rcPts">${P.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</span></div>
    ${rcMas(ult ? 'feliz' : 'piensa')}<p>${esc(txt)}</p>${ult ? '<p class="rcFin">Para verlo otra vez: ⚙ arriba a la derecha › «Explicar esta pantalla».</p>' : ''}
    <div class="rcBtns"><button id="rcAtras">Atrás</button><button class="rcSi" id="rcSig">${ult ? 'Terminar' : 'Siguiente'}</button></div></div>`;
  rcTr(d);
  d.querySelector('#rcX').onclick = rcCierra;
  d.querySelector('#rcAtras').onclick = () => rcPaso(i - 1);
  d.querySelector('#rcSig').onclick = () => rcPaso(i + 1);
  d.querySelector('.rcVelo').onclick = () => rcPaso(i + 1);
  try { el.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch { el.scrollIntoView(); }
  rcColoca(); requestAnimationFrame(() => requestAnimationFrame(rcColoca)); setTimeout(rcColoca, 350);   // por si la página aún se estaba moviendo
  d.querySelector('#rcSig').focus({ preventScroll: true });
}
// el hueco sobre la parte y el globo debajo o encima, sin salirse de la pantalla
function rcColoca() {
  const d = $('#rcDlg'); if (!d?.open || RCX.i < 0) return;
  const el = RCX.pasos[RCX.i]?.[0], h = d.querySelector('#rcHueco'), b = d.querySelector('.rcBur'); if (!el || !h || !b) return;
  const W = innerWidth, H = innerHeight, r = el.getBoundingClientRect(), pad = 6;
  const top = Math.max(4, r.top - pad), bot = Math.min(H - 4, r.bottom + pad), left = Math.max(4, r.left - pad), right = Math.min(W - 4, r.right + pad);
  const D = d.getBoundingClientRect(), ox = D.left, oy = D.top;   // la ventana puede no empezar justo en 0,0: todo se coloca relativo a ella
  Object.assign(h.style, { left: left - ox + 'px', top: top - oy + 'px', width: Math.max(0, right - left) + 'px', height: Math.max(0, bot - top) + 'px' });
  const bw = b.offsetWidth, bh = b.offsetHeight, gap = 14;
  let y = bot + gap;
  if (y + bh > H - 8) y = top - gap - bh >= 8 ? top - gap - bh : Math.max(8, H - bh - 8);   // sin sitio debajo: encima; si tampoco, abajo del todo
  const x = Math.min(Math.max(8, (left + right) / 2 - bw / 2), W - bw - 8);
  b.style.left = x - ox + 'px'; b.style.top = y - oy + 'px';
}
addEventListener('resize', () => rcColoca());
addEventListener('scroll', () => { clearTimeout(RCX.t); RCX.t = setTimeout(rcColoca, 60); clearTimeout(RCX.s); RCX.s = setTimeout(() => { if (!RCX.tip && !$('#rcDlg')?.open) rcVer(); }, 400); }, true);   // al volver arriba sale la frase que estaba esperando
function rcCierra() { const d = $('#rcDlg'); if (d?.open) d.close(); RCX.i = -1; RCX.pasos = []; }

// ⚙ › «Explicar esta pantalla» y «Explicaciones: activadas / desactivadas»
function rcManual() {
  const k = rcClave(true), e = k && rcDe(k);
  if (!e) return typeof aviso === 'function' && aviso('Esta pantalla no tiene explicación todavía.');
  rcAbre(k, e, true);
}
function rcBtnTxt() { const b = $('#meMRc'); if (b) b.textContent = rcApagado() ? 'Explicaciones: desactivadas' : 'Explicaciones: activadas'; if (b) rcTr(b); }
async function rcAlterna() {
  if (!rcApagado()) { localStorage.setItem('saltolab_rcOff', '1'); rcTipFin(); return rcBtnTxt(); }
  localStorage.removeItem('saltolab_rcOff'); rcBtnTxt();
  if (rcVistos().size && typeof pregunta === 'function' && await pregunta('¿Quieres ver otra vez también las explicaciones de las pantallas que ya abriste?')) localStorage.removeItem('saltolab_rcVisto');
  rcVer();
}
rcBtnTxt();
// cambiar de pestaña dentro de Entrenador, Psicología o Comunidad, o abrir una ventana, también puede ser una pantalla nueva
addEventListener('click', e => { if (e.target.closest?.('#rcDlg, #rcTip')) return; clearTimeout(RCX.c); RCX.c = setTimeout(rcVer, 500); }, true);
setTimeout(rcVer, 1400); setTimeout(rcVer, 3200);   // la pantalla con la que abre la app (después del logo de entrada)

// ---------- textos de cada pantalla ----------
// t título, ic ícono, f la frase de la primera vez (una sola, hasta unas 18 palabras; si hay algo de seguridad, va en ella), q para qué es, s para qué sirve, u cómo usarlo en el entrenamiento, m qué puedes mejorar,
// p pasos del recorrido: [selector, texto] (el primero visible que cumpla el selector; si no se ve, el paso se salta)
const RCT = {};
Object.assign(RCT, {
  home: { t: 'Hoy', ic: 'inicio',
    f: 'Aquí ves cómo llegas hoy, qué te toca entrenar y tus últimas marcas.',
    q: 'Es la pantalla de inicio: resume cómo estás hoy, qué te toca entrenar y tus últimas marcas.',
    s: 'Te ahorra buscar: de un vistazo sabes si estás listo para entrenar fuerte o si conviene bajar la carga.',
    u: 'Ábrela antes de cada sesión. Si el día sale en amarillo o rojo, haz la sesión más suave o más corta.',
    m: 'La constancia: la racha y el reto de la semana te ayudan a no saltarte días.',
    p: [['#hFirst', 'Si eres nuevo, este botón te lleva paso a paso por lo primero que hay que hacer.'],
      ['#hEquipo', 'Tu equipo hoy: bienestar, alertas y la sesión de cada grupo. Toca un equipo para abrirlo.'],
      ['#hToday', 'Lo que toca hoy según tu plan y cómo llegas al entrenamiento.'],
      ['#h3d, .hFig', 'Tu cuerpo en 3D: gira y cambia según el sexo y la forma del cuerpo (somatotipo) del atleta.'],
      ['#hPR', 'Tus mejores marcas. Cada vez que superes una, aparece aquí.'],
      ['#tabbar', 'La barra de abajo te lleva a Progreso, Medir, Equipo o Nutrición y Más herramientas.'],
      ['#fab', 'El botón + tiene las acciones rápidas: medir, anotar una sesión, añadir un atleta y más.'],
      ['#asisFab', 'El asistente responde tus dudas sobre la app y el entrenamiento.']] },
  jump: { t: 'Medir el salto', ic: 'medir',
    f: 'Toca «En vivo con la cámara» y la app te enseña dónde poner el teléfono.',
    q: 'Mide la altura de tus saltos con la cámara del teléfono, sin plataforma de fuerza.',
    s: 'La altura del salto (sobre todo el CMJ) es una de las mejores señales de potencia de las piernas y de fatiga.',
    u: 'Mide 2 o 3 saltos al empezar la semana. Si el CMJ cae más de un 5 a 10 % frente a tu media, estás cansado: baja la carga ese día.',
    m: 'La potencia y la fuerza explosiva, y ver si tu plan de fuerza está funcionando.',
    p: [['#type', 'Elige el tipo de salto: CMJ con contramovimiento, SJ desde sentadilla, Drop Jump y otros.'],
      ['#liveBtn', 'Medir en vivo: la app detecta el salto sola, lo revisa cuadro por cuadro y te da la altura con su margen. Haz tres y verás el promedio.'],
      ['#camOpen', 'O graba un vídeo con la cámara del teléfono…'],
      ['#upBtn', '…o sube uno que ya tengas.'],
      ['#howRec', 'Cómo poner la cámara: de lado, quieta y con todo el cuerpo a la vista.'],
      ['#cfgMore', 'Ajustes extra: fotogramas por segundo, cámara lenta y carga extra si saltas con peso.']] },
  sprint: { t: 'Medir el sprint', ic: 'correr',
    f: 'Mide tu sprint y cada tramo con un video grabado de lado.',
    q: 'Mide tus sprints y sus parciales con un vídeo, sin células fotoeléctricas.',
    s: 'Te da los tiempos por tramo, la velocidad máxima y el perfil de fuerza y velocidad de la carrera.',
    u: 'Haz 2 o 3 sprints con descanso completo (2 a 3 minutos) cuando estés fresco, al inicio de la sesión.',
    m: 'La aceleración de los primeros metros y la velocidad máxima.',
    p: [['#sTest', 'Elige el test: sprint con parciales, lanzado, 5-0-5, Test T y otros.'],
      ['#distsL', 'Escribe a qué metros pusiste los conos.'],
      ['#camOpen', 'Graba de lado con el teléfono quieto, o sube un vídeo.'],
      ['#sHelp', 'Luego marcas la salida y el paso por cada cono, o dejas que la app detecte los cruces.']] },
  fv: { t: 'Perfil fuerza-velocidad', ic: 'rayo',
    f: 'Salta con varias cargas y descubre si te falta fuerza o velocidad.',
    q: 'Calcula tu perfil de fuerza y velocidad con saltos con distintas cargas (método Samozino).',
    s: 'Te dice si te falta más fuerza o más velocidad para saltar más alto.',
    u: 'Haz saltos con 4 o 5 cargas, de sin peso hasta una barra pesada. Entrena lo que te falte durante 6 a 8 semanas y repite el test.',
    m: 'Un entrenamiento más dirigido: fuerza si tu perfil es de velocidad, y al revés.',
    p: [['#fvType', 'Elige el salto con el que haces el test.'],
      ['#fvRows', 'Escribe cada carga y la altura que saltaste con ella.'],
      ['#fvPlot', 'La recta de tu perfil frente a la óptima.'],
      ['#vF0', 'Aquí salen tu fuerza, tu velocidad y la potencia máximas, y qué te falta.']] },
  gps: { t: 'Actividad con GPS', ic: 'correr',
    f: 'Graba tu carrera, tu bici o tu caminata y mira ruta, ritmo y carga.',
    q: 'Graba carreras, salidas en bici o caminatas con el GPS del teléfono.',
    s: 'Te da la ruta, el ritmo, los parciales, el pulso y la carga de cada actividad.',
    u: 'Úsala en rodajes y series al aire libre. Escribe tu pulso en reposo y máximo para que la carga salga bien.',
    m: 'La resistencia: verás si corres más rápido con el mismo esfuerzo.',
    p: [['#recOpen', 'Empieza a grabar la actividad.'], ['#gxLst', 'Toca una actividad para ver su mapa y sus gráficas, y compartirla como imagen o video.'],
      ['#acRhr', 'Tu pulso en reposo y máximo: sirven para calcular las zonas y la carga.'],
      ['#chGo, #gWk', 'Metas semanales y retos con tu equipo.'],
      ['#ffChart', 'Forma, fatiga y frescura: si estás acumulando cansancio o llegas fresco.']] },

  prog: { t: 'Progreso', ic: 'prog',
    f: 'Mira si tus marcas suben, bajan o llevan semanas quietas.',
    q: 'Muestra cómo cambian las marcas con el tiempo.',
    s: 'Ver si el entrenamiento funciona, con datos y no a ojo.',
    u: 'Revísalo cada semana o después de cada bloque de tests. Si una marca se estanca 3 o 4 semanas, cambia algo del plan.',
    m: 'Tus decisiones: qué mantener y qué cambiar del plan.',
    p: [['#rdBox', 'Disponibilidad de hoy: cómo llega el atleta según sueño, molestias, carga y saltos.'],
      ['#subHub', 'Elige qué quieres ver: la evolución de cada marca, notas o carga frente a rendimiento.']] },
  'prog:0': { t: 'Evolución por métrica', ic: 'prog',
    f: 'Elige una marca para ver su gráfica y ponle un objetivo con fecha.',
    q: 'Una gráfica de cada marca a lo largo del tiempo.',
    s: 'Ver tendencias, comparar con tu mejor marca y poner objetivos con fecha.',
    u: 'Pon un objetivo realista (por ejemplo +3 cm de CMJ en 8 semanas) y mira cada semana si vas en camino.',
    m: 'La motivación y la planificación: sabes cuánto te falta y a qué ritmo vas.',
    p: [['#metric', 'Elige la marca: salto, sprint, fuerza, bienestar…'],
      ['#pBest', 'Tu mejor marca, la última y cuánto cambió.'],
      ['#pChart', 'La gráfica con todas las mediciones.'],
      ['#gTarget', 'Escribe un objetivo y la fecha en que quieres lograrlo.']] },
  'prog:1': { t: 'Notas del entrenador', ic: 'coment',
    f: 'Lo que el entrenador escribe aquí le llega a la app del atleta.',
    q: 'Mensajes del entrenador para el atleta. Le llegan a su app.',
    s: 'Dar indicaciones, correcciones técnicas o ánimo sin depender de otra app de mensajes.',
    u: 'Después de cada test o sesión importante, deja una nota corta con lo que salió bien y lo que debe mejorar.',
    m: 'La comunicación con el atleta y que recuerde las correcciones.',
    p: [['#noteTxt', 'Escribe la nota.'], ['#noteMic', 'O díctala con la voz.'], ['#noteList', 'Aquí quedan todas las notas anteriores.']] },
  'prog:2': { t: 'Carga frente a rendimiento', ic: 'pesa',
    f: 'Compara tu carga de cada semana con tu mejor marca de esa semana.',
    q: 'Compara la carga de entrenamiento de cada semana con la mejor marca de esa semana.',
    s: 'Ver si más carga te hace rendir mejor o si te está cansando.',
    u: 'Si la carga sube y la marca baja varias semanas seguidas, programa una semana de descarga.',
    m: 'El equilibrio entre entrenar y recuperar.',
    p: [['#lpMetric', 'Elige qué marca comparar con la carga.'], ['#lpChart', 'Las barras son la carga; la línea, la marca.']] },

  cmp: { t: 'Equipo', ic: 'equipo',
    f: 'Aquí ves quién está bien, quién tiene alertas y quién va primero.',
    q: 'Todos tus atletas juntos y las herramientas para trabajar con el grupo.',
    s: 'Ver de un vistazo quién está bien, quién tiene alertas y quién va primero en cada prueba.',
    u: 'Ábrela antes del entrenamiento para ajustar la sesión de quien llegue cansado o con molestias.',
    m: 'La gestión del grupo y la prevención de lesiones.',
    p: [['#eqAcc', 'Añade atletas, invítalos a la app y organiza tus equipos.'],
      ['#eqRows', 'Tus atletas con su estado. El botón de cada uno abre su Panel.'],
      ['#grpFilter', 'Elige qué equipo o qué club comparar.'],
      ['#subHub', 'Más herramientas del equipo: resumen semanal, ranking, alertas, tests rápidos y asistencia.']] },
  'cmp:0': { t: 'Resumen de la semana', ic: 'cal',
    f: 'Mira en una tabla las sesiones, la carga y el bienestar de cada atleta esta semana.',
    q: 'Sesiones, carga, bienestar y mejor salto de cada atleta, semana a semana.',
    s: 'Saber en un minuto cómo fue la semana de todo el equipo.',
    u: 'Revísalo el domingo o el lunes para planificar la semana siguiente.',
    m: 'La planificación: detectas a quien entrenó de menos o de más.',
    p: [['#wkLbl', 'Cambia de semana con las flechas.'], ['#wkTb', 'Una fila por atleta.'], ['#wkPlan', 'Quién no registró la sesión y quién entrenó más duro o más suave de lo previsto.'], ['#wkShare', 'Compártelo con tu cuerpo técnico.']] },
  'cmp:1': { t: 'Ranking por métrica', ic: 'trofeo',
    f: 'Elige una prueba y mira quién va primero.',
    q: 'Quién va primero en cada prueba.',
    s: 'Comparar atletas, armar grupos de trabajo parecidos y motivar con una competencia sana.',
    u: 'Úsalo después de cada batería de tests. Compara por peso corporal cuando los atletas tengan pesos muy distintos.',
    m: 'La motivación y la forma de agrupar a los atletas.',
    p: [['#cMetric', 'Elige la prueba.'], ['#cChart', 'La gráfica del ranking.'], ['#tRep', 'Saca un informe en PDF o en una planilla.']] },
  'cmp:2': { t: 'Cuadro del equipo', ic: 'compv',
    f: 'Verde es mejor y rojo es peor, siempre frente al resto del equipo.',
    q: 'La mejor marca de cada atleta en cada prueba, en colores.',
    s: 'Ver puntos fuertes y débiles de todo el equipo en una sola tabla.',
    u: 'Busca las columnas en rojo: son las cualidades que el grupo más necesita entrenar.',
    m: 'Las prioridades del plan del equipo.',
    p: [['#hmBox', 'Verde es mejor, rojo es peor, frente al resto del equipo.']] },
  'cmp:3': { t: 'Objetivos del equipo', ic: 'diana',
    f: 'Mira cada meta del equipo y cuánto le falta a cada atleta.',
    q: 'Las metas del equipo y cuánto le falta a cada atleta.',
    s: 'Que todos sepan a dónde van y seguir su avance.',
    u: 'Pon metas al inicio de cada fase y revísalas en cada test.',
    m: 'El compromiso del grupo con objetivos claros.',
    p: [['#tgBox', 'Cada objetivo con el avance de cada atleta.']] },
  'cmp:4': { t: 'Alertas del equipo', ic: 'alerta',
    f: 'Míralo antes de entrenar: con alerta roja, ese atleta va suave o descansa.',
    q: 'Alertas de bienestar, carga y lesiones de todo el equipo.',
    s: 'Detectar a tiempo a quien está en riesgo de lesión o muy cansado.',
    u: 'Míralo antes de cada sesión: un atleta con alerta roja debe entrenar suave o descansar ese día.',
    m: 'La prevención de lesiones y el control de la carga.',
    p: [['#teamTb', 'Un atleta por fila, con sus alertas y su carga.']] },
  'cmp:5': { t: 'Perfil frente al equipo', ic: 'atleta',
    f: 'Mira en qué destaca y qué le falta a cada atleta frente a su equipo.',
    q: 'Cuánto se aleja cada atleta de la media del equipo en cada prueba.',
    s: 'Ver qué destaca y qué le falta a un atleta comparado con sus compañeros.',
    u: 'Úsalo para dar trabajo individual a cada uno dentro de la sesión del grupo.',
    m: 'La individualización del entrenamiento.',
    p: [['#radar', 'El radar del atleta frente a la media del equipo.'], ['#radarTb', 'Los valores de cada prueba.']] },
  'cmp:6': { t: 'Sesión rápida de tests', ic: 'rayo',
    f: 'Elige una prueba, escribe el resultado de cada atleta y guarda todos a la vez.',
    q: 'Escribe el resultado de todos los atletas en una tabla y guárdalo de una vez.',
    s: 'Hacer una batería de tests con el grupo sin tener que abrir cada atleta.',
    u: 'Ideal en el campo: mide a todos en la misma prueba y anota cada resultado al momento.',
    m: 'El tiempo de las sesiones de evaluación.',
    p: [['#qsTest', 'Elige la prueba.'], ['#qsBody', 'Escribe el resultado de cada atleta.'], ['#qsSave', 'Guarda todos a la vez.']] },
  'cmp:7': { t: 'Cronómetro de grupo', ic: 'reloj',
    f: 'Da la salida y toca a cada atleta cuando cruce la meta.',
    q: 'Toma los tiempos de llegada o de cada vuelta de varios atletas a la vez, sin vídeo.',
    s: 'Cronometrar carreras y tests de resistencia en grupo.',
    u: 'Da la salida con Empezar y toca el nombre de cada atleta cuando cruce la meta o complete una vuelta.',
    m: 'La precisión de los tiempos en tests de grupo.',
    p: [['#gcGo', 'Empieza el cronómetro.'], ['#gcBtns', 'Toca cada atleta al llegar.'], ['#gcSave', 'Guarda los tiempos.']] },
  'cmp:8': { t: 'Asistencia', ic: 'ok',
    f: 'Marca quién vino, o muestra el código QR para que se registren solos.',
    q: 'Pasa lista y guarda quién vino a cada sesión.',
    s: 'Llevar el control de asistencia y relacionarlo con el rendimiento.',
    u: 'Pasa lista al empezar cada entrenamiento. El código QR deja que cada atleta se registre solo.',
    m: 'La constancia del grupo: verás quién falta seguido.',
    p: [['#atDate', 'La fecha de la sesión.'], ['#atList', 'Marca a los que vinieron.'], ['#atQR', 'O muestra un código QR para que se registren ellos.'], ['#atSave', 'Guarda la asistencia.']] },

  nutri: { t: 'Nutrición', ic: 'nutri',
    f: 'Empieza por «Objetivo del día» y luego anota lo que comes.',
    q: 'Compara lo que come el atleta con lo que necesita según su entrenamiento.',
    s: 'Comer lo suficiente para rendir, recuperarse y no lesionarse.',
    u: 'Anota las comidas unos días por semana, sobre todo en semanas de mucha carga o de competición.',
    m: 'La energía en los entrenamientos, la recuperación y el peso corporal.',
    p: [['#nTop', 'Lo que llevas de calorías y macronutrientes hoy.'], ['#subHub', 'Elige: objetivo del día, añadir comida, plan, diario, ayuno o suplementos.']] },
  'nutri:0': { t: 'Objetivo del día', ic: 'diana',
    f: 'Elige cómo es tu día y mira cuánta comida y agua necesitas.',
    q: 'Calorías, macronutrientes, agua y peso que necesitas hoy.',
    s: 'Saber cuánto comer según el tipo de día: descanso, entrenamiento suave o fuerte.',
    u: 'Ajusta el nivel de actividad cada día. Los días de carga alta necesitan más carbohidratos.',
    m: 'El rendimiento en la sesión y la recuperación.',
    p: [['#nAct', 'Cómo es el día de hoy.'], ['#nSum', 'Tu objetivo de calorías y macros.'], ['#nWater', 'El agua de hoy.'], ['#nKg', 'Tu peso, para ver la tendencia.']] },
  'nutri:1': { t: 'Añadir alimento', ic: 'buscar',
    f: 'Anota lo que comes: escríbelo, díctalo, toma una foto o escanea el código.',
    q: 'Anota lo que comes: escribiéndolo, dictándolo, con una foto o con el código de barras.',
    s: 'Registrar las comidas en segundos.',
    u: 'Anota justo después de comer: es más fácil y más exacto.',
    m: 'Tu conocimiento de lo que comes realmente.',
    p: [['#nTxt', 'Escribe lo que comiste, como se lo dirías a alguien.'], ['#nMic', 'O díctalo.'], ['#iaPh', 'O toma una foto del plato.'], ['#scanBtn', 'O escanea el código de barras.'], ['#nQ', 'O busca un alimento.']] },
  'nutri:2': { t: 'Plan de comidas', ic: 'nota',
    f: 'Marca tus alergias y lo que no comes, y genera tu menú.',
    q: 'Un menú del día o de la semana según tus objetivos, tus alergias y lo que no te gusta.',
    s: 'Saber qué comer sin pensarlo cada día y hacer la lista de la compra.',
    u: 'Genera el plan de la semana el domingo y ajusta las porciones a tus días de entrenamiento.',
    m: 'La organización y la calidad de tu alimentación.',
    p: [['#nExList', 'Alergias y alimentos que no comes.'], ['#npGen', 'Genera el menú.'], ['#npShop', 'La lista de la compra.']] },
  'nutri:3': { t: 'Diario del día', ic: 'cal',
    f: 'Mira lo que comiste hoy y qué te falta para tu objetivo.',
    q: 'Lo que comiste hoy y en los últimos 7 días.',
    s: 'Revisar si cumples tu objetivo y corregir a tiempo.',
    u: 'Al final del día cierra el diario y mira qué faltó: proteína, carbohidratos o agua.',
    m: 'Los hábitos de alimentación.',
    p: [['#nLog', 'Lo que llevas hoy.'], ['#nEnd', 'Cierra el día para ver el resumen.'], ['#iaQ', 'Hazle una pregunta al asistente de nutrición.'], ['#nWeek', 'Tus últimos 7 días.']] },
  'nutri:4': { t: 'Ayuno', ic: 'reloj',
    f: 'Controla tu ayuno, pero no entrenes fuerte al final de él.',
    q: 'Un temporizador de ventana de ayuno con avisos pensados para deportistas.',
    s: 'Llevar el control si haces ayuno, sin que choque con tus entrenamientos.',
    u: 'Evita entrenar fuerte al final del ayuno. Ten la ventana de comida cerca de la sesión.',
    m: 'La organización de tus comidas alrededor del entrenamiento.',
    p: [['#fGoal', 'Elige cuántas horas.'], ['#fGo', 'Empieza el ayuno.'], ['#fWarn', 'Avisos para deportistas.']] },
  'nutri:5': { t: 'Suplementos', ic: 'matraz',
    f: 'Mira qué suplementos funcionan, y nunca pruebes uno nuevo el día de competir.',
    q: 'Qué suplementos tienen pruebas científicas, cuánto tomar según tu peso y cuáles no sirven.',
    s: 'Gastar solo en lo que funciona y tomarlo de forma segura.',
    u: 'Primero la comida. Si añades un suplemento, pruébalo en entrenamientos, nunca por primera vez en una competencia.',
    m: 'El rendimiento con seguridad, sin riesgo de dopaje.',
    p: [['#supBox', 'Cada suplemento con su nivel de evidencia, la dosis y en qué días.']] },
  'nutri:6': { t: 'Tu nutricionista', ic: 'atleta',
    f: 'Responde tu valoración y mira qué comer hoy según lo que entrenas. Si tienes una enfermedad o la comida te angustia, eso lo lleva un profesional.',
    q: 'Los pasos de una consulta de nutrición deportiva: tu valoración, lo que necesitas hoy según lo que entrenas y la revisión de tu semana.',
    s: 'Saber qué cambiar primero, en vez de mirar solo calorías: comer suficiente, repartir la proteína y cargar carbohidratos los días fuertes.',
    u: 'Mira «Lo de hoy» antes de entrenar para ver qué comer antes, durante y después. Una vez por semana abre la revisión y trabaja una sola prioridad.',
    m: 'La recuperación, la energía en las sesiones fuertes y la constancia con lo que comes.',
    p: [['#nuBox details', 'Tu valoración: cómo comes y si hay algo que deba llevar un profesional.'], ['#nuDiaC', 'El tipo de día sale de tu plan; puedes cambiarlo.'], ['#nuBox .nuT', 'Qué comer antes, durante y después de la sesión de hoy.'], ['#nuBox .nuK:nth-of-type(3)', 'La revisión de tu semana, con tu prioridad.']] },
  'nutri:7': { t: 'Tu dieta', ic: 'nutri',
    f: 'Elige un tipo de dieta o usa la personalizada, que sale de tu objetivo, tu deporte y tu tipo de cuerpo. Cambia el reparto de lo que comes, no las calorías.',
    q: 'Los tipos de dieta que puedes seguir y una dieta hecha para ti según tu objetivo, tu deporte y tu tipo de cuerpo.',
    s: 'Que la proteína, los carbohidratos y las grasas de tu objetivo se ajusten a lo que buscas y a lo que entrenas.',
    u: 'Revisa tu objetivo, tu deporte y tu tipo de cuerpo, y toca «Usar mi dieta personalizada». Si prefieres otra, ábrela, mira para quién sirve y elígela.',
    m: 'La energía para entrenar, el músculo y la constancia con una forma de comer que sí puedes seguir.',
    p: [['#dtBox .dtAhora', 'La dieta que usas ahora y cómo reparte tu objetivo de hoy.'], ['#dtBox .dtPer', 'Tu dieta personalizada: sale de tu objetivo, tu deporte y tu tipo de cuerpo.'], ['#dtBox .dtT', 'Los otros tipos de dieta: toca uno para ver qué es y elegirlo.']] },

  lesion: { t: 'Lesiones', ic: 'curita',
    f: 'Qué hacer si algo te duele y cómo volver a entrenar sin recaer.',
    q: 'Todo sobre lesiones: qué hacer, tipos, prevención, vendajes y seguimiento.',
    s: 'Actuar bien en los primeros minutos y volver al deporte sin recaer.',
    u: 'Haz el calentamiento preventivo en cada sesión y registra cualquier molestia en cuanto aparezca.',
    m: 'Menos lesiones y menos días de baja.',
    p: [['.lesSos', 'Las señales para llamar a emergencias de inmediato.'], ['#subHub', 'Elige: orientación, primeros auxilios, tipos, prevención, vendajes o seguimiento.']] },
  'lesion:0': { t: 'Orientación: ¿qué puede ser?', ic: 'camara',
    f: 'Responde dónde y cómo te duele para orientarte; esto no reemplaza a un médico.',
    q: 'Unas preguntas sobre dónde y cómo te duele que orientan qué lesión puede ser.',
    s: 'Saber qué hacer mientras te ve un profesional. No reemplaza a un médico.',
    u: 'Úsala justo después de un golpe o una molestia nueva, y anota lo que pasó.',
    m: 'La respuesta en los primeros días, que es cuando más cuenta.',
    p: [['#lesZone', 'Dónde duele.'], ['#lesMech', 'Cómo pasó.'], ['#lesPhB', 'Puedes añadir una foto.'], ['#lesGo', 'Mira la orientación.']] },
  'lesion:1': { t: 'Primeros auxilios', ic: 'curita',
    f: 'Elige tu lesión y sigue los pasos de los primeros días.',
    q: 'Qué hacer en los primeros días tras una lesión y cómo volver poco a poco.',
    s: 'Evitar errores que alargan la recuperación.',
    u: 'Ten esta guía a mano en el campo o en el botiquín del equipo.',
    m: 'La rapidez y calidad de la recuperación.',
    p: [['section.subS[data-show="lesion"]:not(.hide)', 'Lee los pasos según el tipo de lesión.']] },
  'lesion:2': { t: 'Tipos de lesiones', ic: 'nota',
    f: 'Toca una lesión para ver qué es y qué esperar.',
    q: 'Esguinces, roturas, tendones, fracturas y más, con fotos y explicación.',
    s: 'Entender lo que te dijo el médico y qué esperar.',
    u: 'Léela con tu atleta para que entienda su lesión y siga el plan de vuelta.',
    m: 'El conocimiento del cuerpo y la confianza al volver.',
    p: [['#lesTipos', 'Toca un tipo de lesión para ver su ficha.']] },
  'lesion:3': { t: 'Prevenir lesiones', ic: 'escudo',
    f: 'Mira qué previene lesiones de verdad y qué no sirve.',
    q: 'Lo que de verdad reduce las lesiones, según los estudios.',
    s: 'Saber qué hacer y qué no sirve para prevenir.',
    u: 'Incluye fuerza excéntrica, equilibrio y un buen calentamiento 2 o 3 veces por semana.',
    m: 'Menos lesiones en la temporada.',
    p: [['#lesPrev', 'Cada medida con lo que dicen los estudios.']] },
  'lesion:4': { t: 'Vendajes paso a paso', ic: 'mano',
    f: 'Elige un vendaje y sigue las fotos, pero no vendes una lesión sin diagnóstico.',
    q: 'Cómo poner esparadrapo, venda elástica y kinesiotape, con fotos.',
    s: 'Proteger una articulación o volver a entrenar con más seguridad.',
    u: 'Practica el vendaje antes de necesitarlo, y no vendes sobre una lesión sin diagnóstico.',
    m: 'La estabilidad y la confianza al volver.',
    p: [['#lesVend', 'Elige el vendaje y sigue las fotos.']] },
  'lesion:5': { t: 'Seguimiento y vuelta al deporte', ic: 'prog',
    f: 'Registra tu lesión y pasa de fase solo cuando cumplas los criterios.',
    q: 'El registro de lesiones, las molestias semanales y la vuelta al deporte por fases.',
    s: 'Volver cuando el cuerpo está listo, no solo cuando ya no duele.',
    u: 'Avanza de fase solo cuando cumplas los criterios de la fase anterior.',
    m: 'Menos recaídas.',
    p: [['section.subS[data-show="lesion"]:not(.hide)', 'Abre el registro, el cuestionario o la vuelta por fases.']] },

  tools: { t: 'Más herramientas', ic: 'menu',
    f: 'Busca una herramienta por su nombre, o empieza por las recomendadas para ti.',
    q: 'Todas las herramientas de Ímpetu, ordenadas por tema.',
    s: 'Encontrar la calculadora, el test o el registro que necesitas.',
    u: 'Arriba salen las que usas y las recomendadas para tu deporte. Empieza por esas.',
    m: 'Tu forma de evaluar y planificar.',
    p: [['#toolQ', 'Busca una herramienta por su nombre o tema.'], ['#toolSecs', 'Secciones grandes: Entrenador, Lesiones, Psicología, Evaluación con fotos y Comunidad.'],
      ['.paraTi', 'Las que usaste hace poco y las recomendadas para ti.'], ['#toolCats h3', 'Luego, todas por tema.']] },
  sci: { t: 'Base científica', ic: 'ciencia',
    f: 'Aquí están los estudios detrás de cada cálculo de la app.',
    q: 'Los estudios en los que se basa cada cálculo de la app.',
    s: 'Saber de dónde sale cada número y que puedas confiar en él.',
    u: 'Consúltala cuando quieras explicar un resultado a un atleta o a otro entrenador.',
    m: 'Tu conocimiento y la confianza en los datos.',
    p: [['#sciList', 'Cada tema con sus referencias.']] },
  red: { t: 'Comunidad', ic: 'equipo',
    f: 'Comparte tus logros, sigue a otros deportistas y elige si tu perfil es público o privado.',
    q: 'La red social de Ímpetu: perfiles de deportistas, marcas, fotos, me gusta y seguidores.',
    s: 'Compartir tus logros, seguir a otros deportistas y competir en retos.',
    u: 'Únete a retos con tu equipo para darle un empujón a la motivación entre semanas.',
    m: 'La motivación y la constancia.',
    p: [['.redSeg', 'Inicio, buscar perfiles, retos, avisos y tu perfil.'], ['[data-rv="chat"]', 'Tus mensajes con tus amigos, solo para mayores de 18 años.'], ['[data-rv="retos"]', 'Retos con amigos o con tu equipo.'], ['[data-rv="yo"]', 'Tu perfil: elige si es público o privado.']] },
  'entreno:hoy': { t: 'Entrenador', ic: 'brujula',
    f: 'Mira qué te toca hoy, cómo hacerlo y por qué.',
    q: 'Tu entrenador en el bolsillo: qué toca hoy, cómo hacerlo y por qué.',
    s: 'Entrenar con un plan y no improvisar.',
    u: 'Ábrelo al llegar al entrenamiento: te dice la sesión del día según tu plan y tu estado.',
    m: 'La organización del entrenamiento y los resultados.',
    p: [['.entSeg', 'Hoy, Clase, Gimnasio, Pliometría, Plan y Aprende.'], ['.entCuerpo', 'La sesión de hoy con su explicación.']] },
  'entreno:clase': { t: 'Clase', ic: 'pesa',
    f: 'Pon en marcha la clase y sigue cada ejercicio con su figura y la voz.',
    q: 'Una sesión completa, ejercicio por ejercicio, con calentamiento, parte principal y vuelta a la calma.',
    s: 'Llevar la sesión con tiempos, explicaciones y la voz guiando cada ejercicio.',
    u: 'Ponla en marcha en el campo: muestra cada ejercicio con su figura, sus puntos clave y sus errores comunes.',
    m: 'La calidad de cada sesión y la técnica.',
    p: [['#clAuto', 'La clase del día armada sola según tu plan.'], ['#clVoz', 'La voz te guía mientras entrenas.'], ['.entCuerpo', 'Los ejercicios de la sesión.']] },
  'entreno:gym': { t: 'Gimnasio', ic: 'rayo',
    f: 'Elige días, objetivo y material, y sigue tu rutina con las cargas ya calculadas.',
    q: 'Tu rutina de gimnasio por días de la semana, con cargas según tu 1RM.',
    s: 'Entrenar fuerza con un plan pensado para tu deporte.',
    u: 'Elige días, objetivo y material. Haz la sesión guiada y anota las cargas.',
    m: 'La fuerza, la potencia y la prevención de lesiones.',
    p: [['#gySem', 'Los días de la semana.'], ['#gyVer', 'La rutina de cada día.'], ['.gymVol', 'Cuántas series hace cada músculo en la semana.'], ['#gyPlan', 'Pásala al planificador del equipo.'], ['#gyCam', 'Graba una serie de lado y la app te dice qué corregir en cada repetición.']] },
  'entreno:plio': { t: 'Pliometría', ic: 'sube',
    f: 'Di cuánta fuerza has entrenado y la app te pone en tu etapa, de la fuerza a los saltos.',
    q: 'Los ejercicios de salto, por etapas: primero fuerza en el gimnasio, después saltos suaves y al final los más exigentes.',
    s: 'Saltar más, arrancar antes y cambiar de dirección sin saltarte la preparación.',
    u: 'Responde de dónde partes. Haz la sesión que toca y marca lo que ya cumples para pasar a la etapa siguiente.',
    m: 'La potencia, el rebote y la forma de caer.',
    p: [['.pmEsc', 'Las cinco etapas y en cuál estás.'], ['.pmF', 'De dónde partes: fuerza, experiencia, días y material.'], ['#pmGo', 'La sesión de hoy, ejercicio por ejercicio.'], ['.pmP', 'Lo que falta para pasar de etapa.'], ['.pmL', 'Cada ejercicio con su técnica y sus errores comunes.']] },
  'entreno:plan': { t: 'Plan de temporada', ic: 'cal',
    f: 'Pon la fecha de inicio y tus competencias, y la app arma la temporada.',
    q: 'El macrociclo: la temporada planificada por fases hasta tus competencias.',
    s: 'Llegar en tu mejor forma al día que importa.',
    u: 'Pon la fecha de inicio y tus competencias. La app arma las fases y la carga de cada semana.',
    m: 'El pico de forma en la competencia y menos sobrecarga.',
    p: [['#entIni', 'Cuándo empieza la temporada.'], ['#entComps', 'Tus competencias, principales o secundarias.'], ['#entVer', 'Mira el plan por fases.'], ['#srEt', 'Al cerrar cada etapa, qué mejoró de verdad y qué probar en la siguiente.']] },
  'entreno:aprende': { t: 'Aprende', ic: 'brujula',
    f: 'Busca tu duda y mira qué dice la ciencia y qué hacer.',
    q: 'Lo que sabe un entrenador profesional, explicado fácil.',
    s: 'Entender por qué se entrena así: cargas, fases, descanso y técnica.',
    u: 'Lee una lección por semana y aplícala en tus sesiones.',
    m: 'Tu criterio como entrenador o atleta.',
    p: [['.sabHoy', 'Un tema elegido según tus datos.'], ['#sabQ', 'Escribe tu duda con una o dos palabras.'], ['#sabL', 'Toca un tema para ver qué hacer y en qué estudios se basa.']] },
  psico: { t: 'Psicología del deporte', ic: 'mente',
    f: 'Haz el test de 8 habilidades mentales y entrena las más flojas; en «Pedir ayuda» hay apoyo.',
    q: 'Un test de 8 habilidades mentales y ejercicios para entrenar la mente.',
    s: 'Saber tus fortalezas mentales y cómo mejorar las demás.',
    u: 'Haz el test cada 2 o 3 meses. Practica un ejercicio mental unos minutos 3 veces por semana.',
    m: 'La confianza, la concentración y el manejo de los nervios.',
    p: [['.psiNav', 'Test, Entrena tu mente, Equipo y Pedir ayuda.'], ['[data-psv="mente"]', 'Ejercicios para cada habilidad.'], ['[data-psv="ayuda"]', 'Si lo estás pasando mal, aquí encuentras ayuda.']] },
  partidos: { t: 'Partidos y torneos', ic: 'trofeo',
    f: 'Crea un partido y toca a cada jugador cuando haga algo.',
    q: 'El marcador, los minutos jugados y las cifras de cada jugador.',
    s: 'Saber quién juega cuánto y qué aporta cada uno, partido a partido.',
    u: 'Crea el partido, elige titulares y suplentes, y toca a cada jugador cuando haga algo. También puedes anotarlo todo después.',
    m: 'El reparto de minutos y las decisiones para el siguiente partido.',
    p: [['.ptNav', 'Partidos, torneos y las cifras de toda la temporada.'], ['[data-pt="nuevo"]', 'Empieza aquí con un partido nuevo.']] },
  cuerpo: { t: 'Evaluación con fotos', ic: 'atleta',
    f: 'Mide tu postura con 3 fotos que se analizan en el teléfono y no salen de él.',
    q: 'Analiza la postura, el lado izquierdo frente al derecho y la forma del cuerpo con 3 fotos.',
    s: 'Detectar desequilibrios que pueden causar lesiones o frenar el rendimiento.',
    u: 'Hazla al inicio de la temporada y cada 2 o 3 meses, con la misma ropa y el mismo lugar.',
    m: 'La postura, la simetría y la composición corporal.',
    p: [['.cuHero', 'Las fotos se analizan en el teléfono y no salen de él.'], ['.cuBtns', 'Empieza la evaluación.']] },
  panel: { t: 'Panel del atleta', ic: 'medalla',
    f: 'Un tablero para mostrar; el modo presentación oculta la salud y el peso.',
    q: 'Un tablero con las estadísticas de un atleta, listo para mostrar.',
    s: 'Enseñarle al atleta o a sus padres su progreso de forma clara.',
    u: 'Úsalo en las reuniones con cada atleta. El modo presentación oculta salud y peso.',
    m: 'La comunicación y la motivación del atleta.',
    p: [['.pnHero', 'El atleta y su Índice Ímpetu.'], ['.pnRd, .pnRing', 'Su perfil en 6 áreas.'], ['.pnSeg', 'Cambia entre modo presentación y completo.']] },
  asistente: { t: 'Asistente', ic: 'asis',
    f: 'Pregunta con tus palabras, también sobre tu entrenamiento.',
    q: 'Responde dudas sobre la app y el entrenamiento.',
    s: 'Encontrar en segundos cómo hacer algo.',
    u: 'Pregúntale cuando no sepas qué herramienta usar.',
    m: 'Tu manejo de la app.',
    p: [['#asisQ', 'Escribe tu pregunta.'], ['#asisLog', 'Aquí aparecen las respuestas y botones para ir directo.']] },
  entrenadorIA: { t: 'Entrenador con IA', ic: 'rayo',
    f: 'Pregúntale cómo entrenar hoy escribiendo, hablando o con una foto, un video o un archivo; cada respuesta gasta 1 de tus 20 usos de IA del mes.',
    q: 'Responde preguntas como «¿entreno fuerte hoy?» con los saltos, la carga, el sueño y las molestias que registras. También mira una foto, un video o un archivo si se lo envías.',
    s: 'Entender tus datos y decidir cómo entrenar hoy, con el motivo de cada consejo.',
    u: 'Registra el bienestar o mide un CMJ y pregúntale antes de la sesión. Gasta 1 de tus 20 usos de IA del mes.',
    m: 'La dosis de entrenamiento: apretar los días buenos y aflojar a tiempo.',
    p: [['#icaLog .icaCard', 'Tu semáforo de hoy y los datos que se envían a la IA.'], ['.icaPie', 'Preguntas listas para tocar.'], ['#icaQ', 'O escribe la tuya.'], ['#icaMic', 'O dila: toca «Hablar» y pregunta en voz alta.'], ['#icaVivB', 'En vivo: te escucha, contesta en voz alta y vuelve a escuchar.'], ['#icaFoto', 'Adjunta una foto, un video o un archivo y pregunta por él.']] },
  actividad: { t: 'Tu actividad, a fondo', ic: 'correr',
    f: 'El mapa pinta la ruta según tu ritmo; pasa el dedo por una gráfica para recorrerla.',
    q: 'El detalle de una actividad con GPS: mapa, cifras, gráficas, parciales y zonas de pulso.',
    s: 'Ver dónde fuiste más rápido o más lento, repetir el recorrido y compartirlo como imagen o video.',
    u: 'Toca «Ver el recorrido» para repetirlo en el mapa. «Imagen» y «Video» crean un archivo para compartir; se hacen en tu teléfono.',
    m: 'Repartir mejor el esfuerzo: verás si empiezas demasiado rápido.',
    p: [['.gxMap', 'La ruta, de violeta (lento) a naranja (rápido).'], ['.gxComp', 'Crea una imagen o un video del recorrido para compartir.'], ['.gxGrafs', 'Pasa el dedo: verás ritmo, pulso y altura en cada punto.']] },
  chat: { t: 'Chat con un amigo', ic: 'coment',
    f: 'Escribe a tus amigos de Comunidad: los que sigues y también te siguen.',
    q: 'Una conversación privada, solo de texto, con una persona que sigues y que también te sigue.',
    s: 'Ponerte de acuerdo para entrenar, felicitar una marca o preguntar cómo va una lesión.',
    u: 'Escribe abajo y toca el botón para enviar. Toca un mensaje para copiarlo o, si es tuyo, borrarlo para los dos.',
    m: 'El contacto con tus compañeros sin salir de Ímpetu.',
    p: [['.mjPie', 'Aquí escribes. Solo texto, sin fotos.'], ['[data-mj="op"]', 'Silencia, vacía, denuncia o bloquea desde aquí.']] },
  expediente: { t: 'Todo lo de tus atletas', ic: 'nota',
    f: 'Aquí está todo lo que cada atleta registró; lo que acaba de llegar sale marcado como nuevo.',
    q: 'El expediente de cada atleta, con todo lo que ha registrado, y las novedades del equipo.',
    s: 'Ver en un solo sitio los datos, los tests y las actividades de un atleta, y enterarte de lo que acaba de registrar.',
    u: 'Abre «Novedades» en Hoy para ver lo que llegó; toca «Todo» en la fila de un atleta para ver su expediente y filtra por tipo.',
    m: 'El seguimiento de cada atleta sin tener que buscar herramienta por herramienta.',
    p: [['.exFil', 'Filtra por tipo: tests, actividades, saltos, cuerpo…'], ['.exFicha, .exGr', 'Arriba, lo general; debajo, cada registro por fecha.']] },
  equipos: { t: 'Mis atletas y equipos', ic: 'equipo',
    f: 'El entrenador comparte el código de su equipo y cada atleta entra con él.',
    q: 'Donde creas clubes y equipos, invitas atletas y conectas tus teléfonos.',
    s: 'Que cada atleta vea su plan y sus datos en su propio teléfono.',
    u: 'Crea un equipo por categoría y comparte el código para que se unan. Si trabajas en varios clubes, crea cada club y pon dentro sus equipos.',
    m: 'La organización y la comunicación con el equipo.',
    p: [['#clubNew', 'Crea un club con el nombre que quieras y después sus equipos.']] },
});
Object.assign(RCT, {
  'h:Composición corporal': { t: 'Composición corporal', ic: 'atleta',
    f: 'Calcula tu porcentaje de grasa con una cinta métrica y fíjate en la tendencia.',
    q: 'Calcula el IMC y el porcentaje de grasa con una cinta métrica (método de la Marina de EE. UU.).',
    s: 'Seguir la composición del cuerpo sin aparatos caros.',
    u: 'Mide cada 4 a 6 semanas, en ayunas y a la misma hora. Fíjate en la tendencia, no en un solo dato.',
    m: 'El peso de competición y la relación entre músculo y grasa.',
    p: [['#tWaist', 'Mide la cintura a la altura del ombligo.'], ['#tNeck', 'El cuello, justo debajo de la nuez.'], ['#tHip', 'La cadera, solo en mujeres.'], ['#saveBody', 'Guarda la medición.']] },
  'h:Somatotipo': { t: 'Somatotipo', ic: 'atleta',
    f: 'Calcula la forma de tu cuerpo con pliegues, huesos y perímetros.',
    q: 'Calcula la forma del cuerpo: endomorfia, mesomorfia y ectomorfia (método Heath-Carter).',
    s: 'Comparar el físico del atleta con el típico de su deporte o posición.',
    u: 'Mídelo con un plicómetro al inicio y al final de cada fase. Cambia también la figura 3D de Hoy.',
    m: 'La orientación del entrenamiento y la nutrición según el físico.',
    p: [['#sTri', 'Escribe los pliegues de piel en milímetros.'], ['#sHum', 'Los diámetros de huesos y los perímetros.'], ['#saveSoma', 'Guarda el somatotipo.']] },
  'h:Bienestar diario': { t: 'Bienestar diario', ic: 'corazon',
    f: 'Responde en 30 segundos cómo dormiste y cómo te sientes hoy.',
    q: 'Un cuestionario de 30 segundos sobre sueño, fatiga, dolor muscular, estrés y ánimo.',
    s: 'Detectar el cansancio antes de que se convierta en lesión o en bajo rendimiento.',
    u: 'Contéstalo cada mañana al despertar. Si sale bajo 2 o 3 días seguidos, baja la carga.',
    m: 'La recuperación y la prevención del sobreentrenamiento.',
    p: [['#wSleep', 'Cómo dormiste, del 1 al 5.'], ['#wHrs', 'Cuántas horas dormiste.'], ['#saveWell', 'Guarda tu bienestar de hoy.']] },
  'h:Molestias semanales': { t: 'Molestias semanales (OSTRC)', ic: 'curita',
    f: 'Responde una vez por semana si algo te molestó al entrenar.',
    q: 'El cuestionario OSTRC sobre molestias y lesiones de la última semana.',
    s: 'Detectar molestias que el atleta no cuenta pero que afectan su entrenamiento.',
    u: 'Contéstalo una vez por semana, siempre el mismo día.',
    m: 'La detección temprana de lesiones por sobrecarga.',
    p: [['#osQ', 'Responde las preguntas sobre la última semana.'], ['#osSave', 'Guarda tus respuestas.']] },
  'h:Salud antes de entrenar': { t: 'Salud antes de entrenar', ic: 'escudo',
    f: 'Responde con sinceridad para saber si debes ver a un médico antes de entrenar fuerte.',
    q: 'Un cuestionario de salud (tipo PAR-Q) que dice si puedes empezar a entrenar con seguridad.',
    s: 'Detectar si necesitas ver a un médico antes de entrenar fuerte.',
    u: 'Contéstalo al empezar y una vez al año, o si cambia tu salud.',
    m: 'La seguridad al entrenar.',
    p: [['#salTool', 'Responde las preguntas con sinceridad.']] },
  'h:Ciclo menstrual': { t: 'Ciclo menstrual', ic: 'luna',
    f: 'Anota el primer día de cada regla; los datos quedan solo en este teléfono.',
    q: 'Registra las fases del ciclo y los síntomas. Los datos quedan solo en este teléfono.',
    s: 'Entender cómo te afecta cada fase y adaptar el entrenamiento.',
    u: 'Anota el primer día de cada regla. Ajusta la intensidad en los días en que te sientas peor.',
    m: 'El rendimiento y el bienestar a lo largo del mes.',
    p: [['#cyDate', 'El primer día de la regla.'], ['#cySave', 'Guárdalo.'], ['#cyTxt', 'Aquí ves en qué fase estás.']] },
  'h:Energía y nutrición diaria': { t: 'Energía y nutrición diaria', ic: 'fuego',
    f: 'Elige tu actividad y tu objetivo, y mira cuántas calorías necesitas.',
    q: 'Calcula las calorías y los macronutrientes que necesitas según tu entrenamiento.',
    s: 'Comer lo justo para tu objetivo: rendir, ganar músculo o bajar grasa.',
    u: 'Cambia el nivel de actividad según el día. Los días fuertes necesitan más carbohidratos.',
    m: 'La energía en los entrenamientos y la composición corporal.',
    p: [['#tAct', 'Tu nivel de actividad.'], ['#tGoal', 'Tu objetivo.']] },
  'h:Energía disponible': { t: 'Energía disponible (REDs)', ic: 'fuego',
    f: 'Mira si comes lo suficiente para lo que entrenas.',
    q: 'Calcula si comes lo suficiente para lo que entrenas.',
    s: 'Detectar la deficiencia de energía (REDs), que causa lesiones, fracturas por estrés y bajo rendimiento.',
    u: 'Anota comidas y sesiones al menos 3 días. Si sale baja, come más los días de entrenamiento.',
    m: 'La salud de los huesos, las hormonas y el rendimiento.',
    p: [['#eaOut', 'Tu energía disponible de los últimos días.'], ['#eaQ', 'Unas preguntas sobre síntomas.']] },
  'h:Maduración': { t: 'Maduración', ic: 'sube',
    f: 'Estima si un joven está cerca de su pico de crecimiento, cuando conviene bajar los saltos.',
    q: 'Estima el pico de crecimiento y la edad biológica de los jóvenes.',
    s: 'Saber si un joven va adelantado o atrasado en su desarrollo y no juzgarlo solo por su edad.',
    u: 'Mide cada 3 a 6 meses. Cerca del pico de crecimiento, baja los saltos y la carrera intensa.',
    m: 'La protección del joven en su etapa de crecimiento.',
    p: [['#mBirth', 'Fecha de nacimiento.'], ['#mCm', 'Estatura de pie.'], ['#mSit', 'Estatura sentado.'], ['#mSave', 'Guarda la medición.']] },
  'h:Carga sana en jóvenes': { t: 'Carga sana en jóvenes', ic: 'escudo',
    f: 'Revisa que un joven no entrene más horas por semana que los años que tiene.',
    q: 'Compara las horas de deporte de un joven con su edad, el juego libre y la especialización.',
    s: 'Evitar el exceso de entrenamiento y la especialización temprana, que causan lesiones y abandono.',
    u: 'Revísalo al inicio de la temporada. No más horas por semana que años de edad.',
    m: 'La salud y las ganas de seguir haciendo deporte.',
    p: [['#jvOut', 'Cómo está su carga frente a las recomendaciones.'], ['#jvLibre', 'Las horas de juego libre.']] },
  'h:Tasa de sudoración': { t: 'Tasa de sudoración', ic: 'matraz',
    f: 'Pésate antes y después de entrenar para saber cuánto debes beber.',
    q: 'Calcula cuánto líquido pierdes al entrenar.',
    s: 'Saber cuánto beber y no deshidratarte.',
    u: 'Pésate sin ropa antes y después de una sesión normal, y anota lo que bebiste.',
    m: 'La hidratación y el rendimiento con calor.',
    p: [['#swPre', 'Peso antes de entrenar.'], ['#swPost', 'Peso después.'], ['#swDrink', 'Lo que bebiste.'], ['#swMin', 'Cuánto duró.']] },
  'h:Variabilidad de la frecuencia': { t: 'Variabilidad de la frecuencia cardíaca', ic: 'corazon',
    f: 'Mide tu VFC al despertar: si baja mucho, ese día entrena suave.',
    q: 'Mide la VFC de la mañana, una señal de cómo se recupera tu cuerpo.',
    s: 'Decidir si entrenar fuerte o suave según tu recuperación.',
    u: 'Mídela cada mañana, acostado y al despertar. Si baja mucho frente a tu media, entrena suave.',
    m: 'La recuperación y el control de la fatiga.',
    p: [['#hrvIn', 'Escribe tu VFC.'], ['#hrvCam', 'O mídela con la cámara y el dedo.'], ['#hrvSave', 'Guárdala.']] },
  'h:Sueño, pulso y VFC del reloj': { t: 'Sueño, pulso y VFC del reloj', ic: 'luna',
    f: 'Trae el sueño y el pulso de tu reloj: si el pulso en reposo sube 5 latidos, descansa más.',
    q: 'Trae de Health Connect el sueño, el pulso en reposo y la VFC de tu reloj.',
    s: 'Usar los datos del reloj sin escribirlos a mano.',
    u: 'Sincroniza cada mañana. Si el pulso en reposo sube 5 latidos o más sobre lo normal, descansa más.',
    m: 'La recuperación y la detección temprana de enfermedades.',
    p: [['#hcdGo', 'Trae los datos del reloj.'], ['#hcdOut', 'Tus últimos 7 días.']] },
  'h:Enfermedades': { t: 'Enfermedades', ic: 'corazon',
    f: 'Anota qué tienes y desde cuándo para saber si hoy debes descansar.',
    q: 'Registra resfriados, fiebre o problemas de estómago, aparte de las lesiones.',
    s: 'Saber cuándo descansar y cómo volver a entrenar sin recaer.',
    u: 'Con fiebre o síntomas del pecho para abajo, descansa. Vuelve poco a poco en unos días.',
    m: 'La salud y menos días perdidos.',
    p: [['#enfTipo', 'Qué tienes.'], ['#enfIni', 'Desde cuándo.'], ['#enfGo', 'Mira qué hacer.']] },
  'h:Registro de lesiones': { t: 'Registro de lesiones', ic: 'curita',
    f: 'Anota cada lesión el mismo día, con su zona y su gravedad.',
    q: 'Anota cada lesión con su zona, gravedad y días de baja.',
    s: 'Llevar el historial de lesiones y ver patrones.',
    u: 'Regístrala el mismo día. Al volver, usa la Vuelta al deporte por fases.',
    m: 'La prevención: verás qué zonas se lesionan más.',
    p: [['#iDate', 'La fecha.'], ['#iZone', 'La zona del cuerpo.'], ['#iSev', 'La gravedad.'], ['#iSave', 'Guarda la lesión.']] },
  'h:Fuerza máxima': { t: 'Fuerza máxima (1RM)', ic: 'pesa',
    f: 'Escribe el peso y las repeticiones de una serie, y la app estima tu máximo.',
    q: 'Estima el peso máximo que puedes levantar una vez (1RM) a partir de tus repeticiones.',
    s: 'Calcular las cargas de tus rutinas sin hacer un test de máximo.',
    u: 'Haz una serie hasta casi el fallo con un peso que puedas mover 3 a 10 veces y escribe el peso y las repeticiones.',
    m: 'La fuerza, con cargas bien ajustadas.',
    p: [['#tLift', 'El peso que levantaste.'], ['#tReps', 'Cuántas repeticiones.']] },
  'h:Test directo de 1RM': { t: 'Test directo de 1RM', ic: 'pesa',
    f: 'Mide tu máximo paso a paso, siempre con alguien que te ayude.',
    q: 'Una guía paso a paso para medir tu 1RM real: calentamiento, intentos y descansos.',
    s: 'Saber tu máximo de verdad para ajustar las rutinas.',
    u: 'Hazlo descansado, con alguien que te ayude, cada 6 a 8 semanas. Los menores de 18 hacen un test de repeticiones.',
    m: 'La fuerza máxima y la exactitud de tus cargas.',
    p: [['#r1Box', 'Elige el ejercicio y sigue la guía.']] },
  'h:Registro de series': { t: 'Registro de series', ic: 'pesa',
    f: 'Anota cada serie con un toque y la app te dice el peso de la próxima vez.',
    q: 'El registro de tus series de fuerza: kilos, repeticiones y cuántas te sobraban.',
    s: 'Subir el peso en el momento justo, sin adivinar.',
    u: 'Empieza la sesión y toca «Serie hecha» al terminar cada una. Corrige los kilos o las repeticiones solo si cambiaron.',
    m: 'La fuerza, con cargas que suben poco a poco.',
    p: [['#srBox', 'Empieza una sesión, elige un ejercicio y mira lo ya hecho.']] },
  'h:Velocidad sin peso': { t: 'Velocidad sin peso', ic: 'rayo',
    f: 'Graba una serie de lado y para cuando pierdas demasiada velocidad.',
    q: 'Mide con la cámara la velocidad de cada repetición con tu propio cuerpo: sentadilla, zancada, flexiones, fondos y dominadas.',
    s: 'Saber cuánta velocidad pierdes en la serie y parar antes de cansarte de más.',
    u: 'Pon el teléfono de lado, haz cada subida lo más rápido posible y para cuando llegues a la pérdida que elegiste.',
    m: 'La potencia y la calidad de cada repetición, con menos fatiga.',
    p: [['#vwEx', 'Elige el ejercicio.'], ['#vwStop', 'Elige cuánta velocidad perder antes de parar.'], ['#vwGo', 'Abre la cámara y empieza la serie.']] },
  'h:Fuerza relativa': { t: 'Fuerza relativa (DOTS)', ic: 'pesa',
    f: 'Compara de forma justa la fuerza de personas de distinto peso.',
    q: 'Calcula el puntaje DOTS para comparar la fuerza de atletas de distinto peso.',
    s: 'Comparar de forma justa a un atleta liviano con uno pesado.',
    u: 'Úsalo después de un test de fuerza máxima.',
    m: 'La fuerza en relación con tu peso.',
    p: [['#dTotal', 'Escribe el total levantado.']] },
  'h:Índices de salto': { t: 'Índices de salto', ic: 'rayo',
    f: 'Compara tu CMJ y tu SJ para saber cuánto aprovechas el rebote.',
    q: 'Compara el CMJ con el SJ para calcular el índice de elasticidad.',
    s: 'Saber si aprovechas bien el rebote de los músculos.',
    u: 'Mide CMJ y SJ el mismo día y mira si con los meses suben los dos.',
    m: 'La capacidad de rebote y la potencia.',
    p: [['#aLeft', 'Escribe tus saltos.']] },
  'h:Saltos en un video de partido': { t: 'Saltos en un vídeo de partido', ic: 'camara',
    f: 'Sube el video de un partido y la app cuenta y mide los saltos.',
    q: 'Cuenta y mide los saltos de un partido grabado.',
    s: 'Saber cuántos saltos hace un jugador y de qué altura, para planificar la carga.',
    u: 'Sube el vídeo de un partido o de un entrenamiento y revisa la carga de saltos.',
    m: 'El control de la carga en deportes con muchos saltos.',
    p: [['#mjFile', 'Elige el vídeo.'], ['#mjGo', 'Busca los saltos.']] },
  'h:Salto horizontal': { t: 'Salto horizontal y triple salto', ic: 'flecha',
    f: 'Anota tu salto a pies juntos y tu triple salto con cada pierna.',
    q: 'Registra el salto a pies juntos y el triple salto con cada pierna.',
    s: 'Medir la potencia horizontal y la diferencia entre piernas.',
    u: 'Mídelo cada 4 a 6 semanas. Una diferencia de más del 10 % entre piernas merece trabajo extra.',
    m: 'La potencia y el equilibrio entre piernas.',
    p: [['#hBroad', 'Salto a pies juntos.'], ['#hTriL', 'Triple salto con cada pierna.']] },
  'h:Carga por RPE': { t: 'Carga por RPE / RIR', ic: 'pesa',
    f: 'Escribe tu 1RM, las repeticiones y el esfuerzo, y sale el peso de la serie.',
    q: 'Calcula el peso de cada serie según el esfuerzo (RPE) y las repeticiones.',
    s: 'Ajustar la carga a cómo te sientes cada día.',
    u: 'Si un día estás cansado, el mismo RPE te dará menos peso, y está bien.',
    m: 'La fuerza sin pasarte de carga.',
    p: [['#tRm', 'Tu 1RM.'], ['#tRpeReps', 'Las repeticiones.'], ['#tRpe', 'El esfuerzo que buscas.']] },
  'h:Ritmo, velocidad': { t: 'Ritmo, velocidad y predicción', ic: 'reloj',
    f: 'Escribe una distancia y tu tiempo para ver tu ritmo y predecir otras marcas.',
    q: 'Pasa de ritmo a velocidad y predice tus tiempos en otras distancias.',
    s: 'Planificar ritmos de carrera y objetivos.',
    u: 'Usa un tiempo reciente para calcular a qué ritmo hacer las series.',
    m: 'La planificación de la carrera.',
    p: [['#tPdist', 'La distancia.'], ['#tPtime', 'Tu tiempo.']] },
  'h:Lanzamiento de disco': { t: 'Lanzamiento de disco', ic: 'diana',
    f: 'Anota la distancia y la puntería de tus lanzamientos de revés y de derecho.',
    q: 'Registra la distancia y la precisión de tus lanzamientos de revés y de derecho en ultimate.',
    s: 'Ver si tu lanzamiento mejora y si un lado está muy por detrás del otro.',
    u: 'Haz 5 lanzamientos de cada tipo, siempre en el mismo lugar, y anota la media. Repite cada mes.',
    m: 'La distancia, la precisión y el lanzamiento con tu lado más débil.',
    p: [['#dcB', 'La distancia de revés y de derecho.'], ['#dcPB', 'Cuántos lanzamientos cayeron en la zona.'], ['#dcSave', 'Guarda el registro.']] },
  'h:Prensión manual': { t: 'Prensión manual', ic: 'mano',
    f: 'Anota la fuerza de agarre de cada mano y compárala con la de tu edad.',
    q: 'Registra la fuerza de agarre con un dinamómetro y la compara con la batería ALPHA.',
    s: 'Medir en un minuto la fuerza general, muy ligada a la salud y al rendimiento en jóvenes y adultos.',
    u: 'Haz 2 o 3 intentos con cada mano, de pie y con el brazo estirado, y guarda el mejor.',
    m: 'La fuerza de agarre, clave en escalada, combate, lanzamientos y deportes de raqueta.',
    p: [['#gpL', 'La fuerza de cada mano en kilos.'], ['#gpSave', 'Guarda la medición.']] },
  'h:Calculadora de discos': { t: 'Calculadora de discos', ic: 'pesa',
    f: 'Escribe el peso total y te dice qué discos poner a cada lado.',
    q: 'Te dice qué discos poner a cada lado de la barra para llegar al peso de la serie.',
    s: 'Cargar la barra rápido, sin hacer cuentas y sin errores.',
    u: 'Escribe el peso que te marca tu rutina y pon los discos que te indica, de mayor a menor.',
    m: 'El tiempo entre series y la exactitud de la carga.',
    p: [['#pTarget', 'El peso total que quieres.'], ['#pBar', 'El peso de la barra.'], ['#oPlates', 'Los discos para cada lado.']] },
  'h:Zonas de frecuencia': { t: 'Zonas de frecuencia cardíaca', ic: 'corazon',
    f: 'Escribe tu pulso en reposo y tu máximo para conocer tus zonas.',
    q: 'Calcula tus zonas de pulso a partir del pulso máximo y del de reposo (método Karvonen).',
    s: 'Entrenar a la intensidad justa: ni tan suave que no sirva ni tan fuerte que te agote.',
    u: 'Haz la mayor parte del trabajo de resistencia en zona 2 y deja las zonas 4 y 5 para pocas series cortas.',
    m: 'La resistencia aeróbica y la recuperación entre esfuerzos.',
    p: [['#tRhr', 'Tu pulso en reposo, medido al despertar.'], ['#tMhr', 'Tu pulso máximo, de un test o estimado.']] },
  'h:Test de Cooper': { t: 'Test de Cooper', ic: 'correr',
    f: 'Corre 12 minutos lo más lejos que puedas y anota los metros.',
    q: 'Corre 12 minutos lo más lejos que puedas y la app calcula tu VO₂máx.',
    s: 'Medir la resistencia aeróbica de forma sencilla.',
    u: 'Hazlo en una pista cada 6 a 8 semanas, descansado. Si no tienes pista, usa el GPS.',
    m: 'La resistencia y el ritmo de carrera.',
    p: [['#tCooper', 'Los metros que corriste en 12 minutos.'], ['#cooGps', 'O mídelo con el GPS del teléfono.']] },
  'h:Course Navette': { t: 'Course Navette', ic: 'correr',
    f: 'Corre 20 m de ida y vuelta con los pitidos y anota el nivel en que paraste.',
    q: 'El test de ida y vuelta de 20 m al ritmo de los pitidos, con tu VO₂máx estimado.',
    s: 'Medir la resistencia de todo un grupo a la vez, en poco espacio.',
    u: 'Usa los pitidos de la herramienta «Pitidos para tests» y anota el último nivel que completaste.',
    m: 'La resistencia aeróbica.',
    p: [['#tNav', 'El nivel en el que paraste.'], ['#navSave', 'Guarda el resultado.']] },
  'h:30-15 IFT': { t: '30-15 IFT', ic: 'correr',
    f: 'Corre 30 s y descansa 15 s, cada vez más rápido, y anota tu velocidad final.',
    q: 'Un test intermitente: 30 s de carrera y 15 s de pausa, cada vez más rápido.',
    s: 'Te da la velocidad final (VIFT) para programar las series de cada jugador a su medida.',
    u: 'Usa tu VIFT en «Intervalos según velocidad» para saber qué distancia correr en cada serie.',
    m: 'La resistencia intermitente que piden los deportes de equipo.',
    p: [['#tIft', 'La velocidad del último tramo completo.'], ['#iftSave', 'Guarda el resultado.']] },
  'h:Intervalos según velocidad': { t: 'Intervalos según velocidad', ic: 'diana',
    f: 'Escribe la velocidad de tu test y mira cuántos metros correr en cada serie.',
    q: 'Calcula la distancia de cada serie según tu velocidad aeróbica.',
    s: 'Que cada atleta corra a su propia intensidad, aunque entrenen juntos.',
    u: 'Escribe la velocidad de tu test (VAM o VIFT) y marca conos a las distancias que salen en la tabla.',
    m: 'La resistencia, con series ni muy fáciles ni imposibles.',
    p: [['#ivV', 'Tu velocidad del test.']] },
  'h:Test RAST': { t: 'Test RAST', ic: 'rayo',
    f: 'Haz 6 sprints de 35 m con 10 s de pausa, después de calentar bien.',
    q: '6 sprints de 35 m con 10 s de pausa. Calcula la potencia y el índice de fatiga.',
    s: 'Medir la capacidad de repetir sprints, típica de los deportes de equipo.',
    u: 'Hazlo fresco, después de calentar. Repite cada 6 a 8 semanas.',
    m: 'La potencia anaeróbica y aguantar la fatiga entre sprints.',
    p: [['#rTimes', 'Los tiempos de los 6 sprints.']] },
  'h:Test Bronco': { t: 'Test Bronco', ic: 'correr',
    f: 'Corre 1200 m entre conos lo más rápido que puedas y anota tu tiempo.',
    q: '1200 m de ida y vuelta entre conos a 20, 40 y 60 m, lo más rápido posible.',
    s: 'Medir la resistencia intermitente del rugby y de otros deportes de equipo.',
    u: 'Hazlo cada 6 a 8 semanas en el mismo terreno.',
    m: 'La resistencia y los cambios de dirección.',
    p: [['#brM', 'Tu tiempo en minutos y segundos.'], ['#brSave', 'Guarda el resultado.']] },
  'h:Tiempo de reacción': { t: 'Tiempo de reacción', ic: 'toque',
    f: 'Un duelo de salidas: toca en cuanto el cielo se ponga verde y tu corredor saldrá de los tacos.',
    q: 'Un minijuego de 5 carreras contra rivales cada vez más rápidos: toca la pantalla en cuanto veas el verde y mide tu tiempo de reacción.',
    s: 'Medir y entrenar la reacción ante un estímulo visual.',
    u: 'Hazlo descansado, uno o dos duelos, y fíjate en el promedio. La fatiga y el mal sueño lo empeoran.',
    m: 'La rapidez de reacción en salidas, porteros y deportes de raqueta y combate.',
    p: [['#rtPad', 'Toca aquí para empezar y otra vez cuando se ponga verde.'], ['#oRtRec', 'Tu mejor promedio, guardado en este teléfono.']] },
  'h:Tu deporte': { t: 'Tu deporte', ic: 'trofeo',
    f: 'Lo que conviene medir, practicar y saber en tu deporte.',
    q: 'Lo que Ímpetu tiene para tu deporte: las pruebas que conviene medir, las herramientas que te ayudan, la técnica de cada gesto y, en deportes de equipo, una pizarra táctica.',
    s: 'Saber qué medir y aprender a hacer bien los gestos básicos de tu deporte.',
    u: 'Mide las pruebas cada 6 a 8 semanas y repasa una lección de técnica antes de practicar ese gesto. Ponte nota en cada gesto para ver si mejoras.',
    m: 'Tu técnica y el control de lo que de verdad importa en tu deporte.',
    p: [['#depSel', 'Tu deporte. Puedes mirar otro sin cambiar el tuyo.'], ['#depPosSel', 'Tu posición o especialidad: primero verás lo que más le sirve a tu puesto.'], ['.depTabs', 'Pruebas, herramientas, técnica, reglas y, en deportes de equipo, la pizarra. El entrenador tiene además la pestaña Equipo.'], ['.depNivelC', 'Tu nivel en tu deporte y tus insignias. Suben con las notas que te pones en cada gesto.'],
      ['#depBox .depLista, #depBox .depLecs', 'Toca una para medirla, abrirla o aprender el gesto. Cada prueba te dice tu última marca y cuándo repetirla.']] },
  pizarra: { t: 'Pizarra táctica', ic: 'diana',
    f: 'Arma la jugada con el dedo y ábrela en pantalla completa para mostrársela a los jugadores.',
    q: 'Un campo a escala de tu deporte para dibujar posiciones y jugadas, paso a paso.',
    s: 'Explicar una jugada o una formación sin papel ni tablero.',
    u: 'Elige una formación, mueve las fichas y dibuja carreras y pases. Con «+ Paso» cada ficha va al final de su flecha. Si te equivocas, toca «Deshacer». Para explicarla, toca «Mostrar a los jugadores» y avanza paso a paso.',
    m: 'La comprensión táctica del equipo.',
    p: [['#pzForm', 'Formaciones, estructuras y jugadas ya hechas de tu deporte. Elige una jugada y pulsa «Ver jugada» para verla paso a paso.'], ['.pzAbre', 'Pantalla completa: el campo grande para editar. «Mostrar a los jugadores» deja solo el campo, el texto de cada paso y botones grandes.'], ['.pzHerr', 'Qué hace tu dedo: mover fichas, dibujar una carrera, un pase o borrar. A la derecha, deshacer y rehacer.'], ['.pzCampo', 'El campo: arrastra las fichas azules, las rojas y el balón.'],
      ['.pzPasos', 'Los pasos de la jugada: añadir uno, quitar el que sobra y verla animada.'], ['#pzGuarda', 'Guárdala con un nombre para volver a ella. Después se guarda sin preguntar. También puedes guardar una copia o descargarla como imagen.']] },
  reglas: { t: 'Reglas y señales', ic: 'trofeo',
    f: 'Las reglas básicas de tu deporte y lo que significa cada señal del árbitro.',
    q: 'Lo esencial del reglamento oficial de tu deporte y las señales del árbitro o de los jueces, con una figura que hace cada gesto.',
    s: 'Jugar sin dudas sobre las reglas y entender qué pita el árbitro.',
    u: 'Lee lo básico, abre la regla que te interese y mira las figuras para reconocer cada señal en el partido.',
    m: 'Saber qué se puede hacer y qué no en tu deporte.',
    p: [['.rgBas', 'Lo básico: objetivo, jugadores, duración y campo.'], ['.rgReglas', 'Las reglas clave. Toca una para leerla.'], ['.rgSen', 'Las señales: cada figura repite el gesto.']] },
  depEquipo: { t: 'Técnica del equipo', ic: 'equipo',
    f: 'Asigna una lección de técnica a tus atletas para el día que quieras.',
    q: 'Asigna lecciones de técnica a tus atletas y mira las notas de 1 a 5 que se ponen en cada gesto.',
    s: 'Saber qué gestos domina cada atleta y cuáles hay que trabajar.',
    u: 'Asigna una lección para el día de la práctica. Llega a su Hoy como sesión de técnica guiada y, al final, se ponen nota.',
    m: 'La técnica de todo el equipo, con seguimiento.',
    p: [['#depAsigL', 'La lección que quieres asignar.'], ['#depAsigP', 'A quién: un atleta, un equipo o todos.'], ['#depAsigB', 'Al tocar aquí, la lección queda en el plan de ese día de cada uno.'],
      ['.depAsL', 'Las lecciones que asignaste y cuántos ya se pusieron nota.'], ['.depTablaW', 'La última nota de cada atleta en cada gesto, con el color de su nivel.']] },
  gesto: { t: 'Compárate con la figura', ic: 'camara',
    f: 'Graba tu gesto de lado y mira cuánto se parece al de la figura.',
    q: 'Grabas el gesto y la app compara los ángulos de tu cuerpo con los de la figura de la lección.',
    s: 'Ver si tu gesto se parece al modelo y qué cambiar primero.',
    u: 'Graba de lado, con todo el cuerpo a la vista. Repite cada semana y mira si sube tu resultado.',
    m: 'Tu técnica, con una referencia objetiva.',
    p: [['#gcDlg .ejAnim', 'La figura con la que te vas a comparar.'], ['#gcDlg .gcTips', 'Cómo grabar para que salga bien.'], ['#gcDlg .vBtns', 'Graba ahora o elige un vídeo que ya tengas. No sale del teléfono.']] },
  gestoGym: { t: 'Revisa la técnica con la cámara', ic: 'camara',
    f: 'Graba una serie de lado, con un peso cómodo, y mira qué corregir.',
    q: 'Grabas una serie de lado y la app cuenta las repeticiones, compara cada una con la figura del ejercicio y te dice qué corregir.',
    s: 'Saber si la técnica aguanta toda la serie y qué cambiar primero.',
    u: 'Graba la primera serie con un peso cómodo. Repite cada pocas semanas o al subir de peso y mira si tu resultado se mantiene.',
    m: 'Tu técnica en los ejercicios de fuerza, la profundidad y el control de la bajada.',
    p: [['#gcgDlg .ejAnim', 'La figura del ejercicio con la que se compara cada repetición.'], ['#gcgDlg .gcTips', 'Cómo grabar para que salga bien.'], ['#gcgDlg .vBtns', 'Graba ahora o elige un vídeo que ya tengas. No sale del teléfono.']] },
  'h:Vídeos para el entrenador': { t: 'Vídeos para el entrenador', ic: 'video',
    f: 'El atleta envía un video corto y el entrenador lo comenta en el segundo exacto.',
    q: 'El atleta envía un vídeo corto y el entrenador lo comenta en el segundo exacto.',
    s: 'Corregir la técnica aunque no estén juntos.',
    u: 'Graba un ejercicio o una jugada y envíalo. El entrenador marca el momento y explica qué cambiar.',
    m: 'La técnica, con correcciones concretas.',
    p: [['#vdNew', 'Envía un vídeo nuevo.'], ['#vdLista', 'Tus vídeos con sus comentarios.']] },
  'h:Valoración del aterrizaje': { t: 'Valoración del aterrizaje', ic: 'alerta',
    f: 'Graba cómo caes de un salto y marca los errores que veas.',
    q: 'Los tests LESS y Tuck Jump para ver cómo caes de un salto.',
    s: 'Detectar caídas con rodillas hacia dentro o rígidas, que aumentan el riesgo de lesión de rodilla.',
    u: 'Graba el salto de frente y de lado y marca los errores. Repite tras 6 semanas de trabajo de caída.',
    m: 'La técnica de caída y la prevención de lesiones de ligamento cruzado.',
    p: [['#lsKind', 'Elige el test.'], ['#lsItems', 'Marca los errores que ves en el vídeo.'], ['#lsSave', 'Guarda la valoración.']] },
  'h:Vuelta al deporte': { t: 'Vuelta al deporte por fases', ic: 'bandera',
    f: 'Pasa de fase solo cuando cumplas todos los criterios, no porque ya no duela.',
    q: 'Las fases para volver a entrenar y competir tras una lesión o una conmoción.',
    s: 'Volver cuando el cuerpo está listo, con criterios claros y no solo porque ya no duele.',
    u: 'Avanza de fase solo cuando cumplas todos los criterios. Con una conmoción, sigue los 6 pasos.',
    m: 'Menos recaídas y una vuelta más segura.',
    p: [['#rtsWhich', 'Elige la lesión.'], ['#rtsPhase', 'La fase en la que estás.'], ['#rtsCk', 'Los criterios para pasar a la siguiente.']] },
  'h:Y-Balance': { t: 'Y-Balance', ic: 'brujula',
    f: 'Mide hasta dónde llega cada pierna en tres direcciones y compara los dos lados.',
    q: 'Mide el equilibrio y el alcance de cada pierna en tres direcciones.',
    s: 'Ver diferencias entre piernas y seguir cómo cambian.',
    u: 'Mídelo al inicio de temporada. Si la diferencia hacia adelante pasa de 4 cm, trabaja equilibrio con la pierna más corta.',
    m: 'El equilibrio, la estabilidad y la simetría.',
    p: [['#yLeg', 'La longitud de la pierna.'], ['#yAL', 'Los alcances de cada pierna.'], ['#ySave', 'Guarda la medición.']] },
  'h:Movilidad': { t: 'Movilidad', ic: 'expandir',
    f: 'Mide el tobillo y la elevación de pierna de cada lado con la cámara.',
    q: 'Mide la movilidad del tobillo y la elevación de pierna recta en cada lado.',
    s: 'Detectar faltas de movilidad que limitan la técnica y cargan otras zonas.',
    u: 'Mídela cada mes y dedica unos minutos diarios al lado con menos movilidad.',
    m: 'La movilidad, la técnica de sentadilla y carrera, y la prevención.',
    p: [['#mobEx', 'Elige la prueba.'], ['#mobCam', 'Mídela con la cámara.'], ['#mobSave', 'Guarda la medición.']] },
  'h:Copenhagen y puente': { t: 'Copenhagen y puente', ic: 'curita',
    f: 'Anota cuánto aguanta cada lado y entrena más el débil.',
    q: 'Mide la fuerza de aductores (Copenhagen) e isquiotibiales (puente a una pierna) de cada lado.',
    s: 'Prevenir las lesiones de ingle y de la parte de atrás del muslo.',
    u: 'Haz la prueba cada mes. Entrena más el lado débil hasta igualarlos.',
    m: 'La fuerza de cadera y muslo y la prevención de lesiones.',
    p: [['#cpL', 'Segundos o repeticiones de Copenhagen por lado.'], ['#sbL', 'Repeticiones de puente por lado.']] },
  'h:Calentamiento preventivo': { t: 'Calentamiento preventivo', ic: 'fuego',
    f: 'Sigue este calentamiento guiado de unos 20 minutos antes de entrenar.',
    q: 'Un calentamiento basado en el FIFA 11+, con fotos y tiempos.',
    s: 'Hecho 2 o 3 veces por semana, reduce las lesiones en cerca de un tercio según los estudios.',
    u: 'Úsalo como calentamiento al empezar la sesión, unos 20 minutos.',
    m: 'Menos lesiones de rodilla, tobillo e ingle.',
    p: [['#wuGo', 'Empieza el calentamiento guiado.'], ['#wuSave', 'Al terminar, regístralo.']] },
  'h:Carga de entrenamiento': { t: 'Carga de entrenamiento', ic: 'prog',
    f: 'Anota cuánto duró cada sesión y qué tan dura fue, de 0 a 10.',
    q: 'Registra cada sesión con su duración y su esfuerzo (RPE de sesión).',
    s: 'Calcular la carga semanal y la relación entre la carga reciente y la habitual, para evitar picos.',
    u: 'Anota el RPE de 0 a 10 unos 30 minutos después de cada sesión. Evita subir la carga más de un 10 % por semana.',
    m: 'El control de la carga y la prevención de lesiones.',
    p: [['#sMin', 'Los minutos de la sesión.'], ['#sRpe', 'Lo duro que fue, de 0 a 10.'], ['#saveSess', 'Guarda la sesión.']] },
  'h:Planificador semanal': { t: 'Planificador semanal', ic: 'cal',
    f: 'Pon qué toca cada día; si eres entrenador, tus atletas lo ven en su app.',
    q: 'Las sesiones de la semana con su tipo y su carga prevista.',
    s: 'Organizar la semana y que tus atletas la vean en su app.',
    u: 'Planifica la semana el domingo. Luego ajusta según el bienestar de cada día.',
    m: 'La organización y el equilibrio entre días duros y suaves.',
    p: [['#plPrev', 'Cambia de semana.'], ['#plCopy', 'Copia la semana anterior.'], ['#plIcs', 'Pásala al calendario del teléfono.']] },
  'h:Calendario de temporada': { t: 'Calendario de temporada', ic: 'cal',
    f: 'Añade tus competencias y las fases de preparación del año.',
    q: 'Las fases, partidos y competiciones del año.',
    s: 'Ver la temporada completa y planificar hacia atrás desde cada competencia.',
    u: 'Añade tus competencias al empezar la temporada y las fases de preparación.',
    m: 'La planificación y el pico de forma.',
    p: [['#evType', 'El tipo de evento.'], ['#evName', 'El nombre.'], ['#evPara', 'Para todos tus atletas o solo para un equipo.'], ['#evSave', 'Guárdalo.']] },
  'h:Plantillas de rutinas': { t: 'Plantillas de rutinas', ic: 'nota',
    f: 'Crea una rutina una vez y vuelve a usarla cada semana.',
    q: 'Rutinas con sus ejercicios, series y cargas según el 1RM de cada atleta.',
    s: 'Crear una rutina una vez y usarla con todos tus atletas.',
    u: 'Usa la misma rutina 3 a 6 semanas, subiendo un poco la carga cada semana.',
    m: 'La fuerza, con una progresión ordenada.',
    p: [['#rtSel', 'Elige una rutina.'], ['#rmEx', 'Anota el 1RM de cada ejercicio.'], ['#rtRows', 'Los ejercicios con sus series.'], ['#rtSave', 'Guarda la rutina.']] },
  'h:Recordatorios': { t: 'Recordatorios', ic: 'reloj',
    f: 'Elige qué avisos quieres en el teléfono y a qué hora.',
    q: 'Avisos al teléfono: plan, vídeos, lesiones, bienestar y el recordatorio diario.',
    s: 'No olvidar el bienestar de la mañana ni lo que te mande tu entrenador.',
    u: 'Activa solo los avisos que te sirvan y elige la hora del recordatorio diario.',
    m: 'La constancia en los registros.',
    p: [['#pushOn', 'Activa los avisos.'], ['#avTipos', 'Elige qué avisos quieres recibir.'], ['#pushHour', 'La hora del recordatorio diario.']] },
  'h:Día de competición': { t: 'Día de competición', ic: 'trofeo',
    f: 'Escribe la hora de tu competencia y sigue el plan de comida, líquidos y maleta.',
    q: 'El plan del día: comida, líquidos, cafeína y la maleta.',
    s: 'Llegar con energía y sin olvidos el día que importa.',
    u: 'Escribe la hora de la competencia. Prueba este plan antes en un entrenamiento, no el mismo día por primera vez.',
    m: 'El rendimiento y la calma antes de competir.',
    p: [['#cdTime', 'La hora de la competencia.'], ['#cdCaf', 'Si tomas cafeína.'], ['#cdBag', 'La lista de la maleta.']] },
  'h:Recuperación con evidencia': { t: 'Recuperación con evidencia', ic: 'luna',
    f: 'Elige la sesión que hiciste o abre un método para ver cómo se hace.',
    q: 'Un plan para después de entrenar y una guía de métodos: cómo se hace cada uno, cuánto dura, cada cuánto y por qué.',
    s: 'Usar tu tiempo en lo que de verdad ayuda a recuperarte.',
    u: 'Elige la sesión que hiciste y las horas hasta la próxima. En la guía cambia entre entrenamiento, lesión y fisioterapia.',
    m: 'La recuperación entre sesiones.',
    p: [['#rcSes', 'La sesión que hiciste.'], ['#rcProx', 'Cuándo es la próxima.'], ['#rcPlan', 'Tu plan de recuperación.'], ['#rqTabs', 'Las tres partes de la guía.']] },
  'h:Calor y altitud': { t: 'Calor y altitud', ic: 'sol',
    f: 'Escribe la temperatura y la humedad para saber si es seguro entrenar.',
    q: 'El riesgo por calor, la aclimatación y los viajes entre la altura y la costa.',
    s: 'Entrenar con calor sin riesgo y saber qué esperar al cambiar de altitud.',
    u: 'Míralo antes de entrenar con calor y adapta la duración, las pausas y la hidratación.',
    m: 'La seguridad y el rendimiento en condiciones difíciles.',
    p: [['#hcT', 'La temperatura y la humedad.'], ['#hcOut', 'El riesgo y qué hacer.'], ['#alDe', 'Viajes entre ciudades de distinta altitud.']] },
  'h:Importar actividades del reloj': { t: 'Importar actividades del reloj', ic: 'descargar',
    f: 'Sube el archivo .gpx de tu reloj y pon qué tan duro fue.',
    q: 'Trae actividades en archivo .gpx de Strava, Garmin u otras apps.',
    s: 'Tener toda tu carga en Ímpetu aunque grabes con otro reloj.',
    u: 'Exporta la actividad como .gpx, súbela y pon el esfuerzo que sentiste.',
    m: 'El control de la carga.',
    p: [['#gpxIn', 'Elige el archivo .gpx.'], ['#gpxRpe', 'Lo duro que fue.']] },
  'h:Temporizador de intervalos': { t: 'Temporizador de intervalos', ic: 'reloj',
    f: 'Pon trabajo, descanso y rondas, y empieza.',
    q: 'Un temporizador de trabajo y descanso con avisos de sonido.',
    s: 'Hacer series sin estar pendiente del reloj.',
    u: 'Pon el tiempo de trabajo, el de descanso y las rondas, y deja el teléfono a la vista.',
    m: 'La calidad y la exactitud de las series.',
    p: [['#tmWork', 'Segundos de trabajo.'], ['#tmRest', 'Segundos de descanso.'], ['#tmRounds', 'Cuántas rondas.'], ['#tmStart', 'Empieza.']] },
  'h:Pitidos para tests': { t: 'Pitidos para tests', ic: 'mic',
    f: 'Elige el test, sube el volumen y empieza.',
    q: 'Los pitidos de Course Navette, Yo-Yo y 30-15 IFT.',
    s: 'Hacer los tests de resistencia sin buscar audios aparte.',
    u: 'Elige el test, sube el volumen o conecta un altavoz y dale a empezar.',
    m: 'La organización de los tests.',
    p: [['#bpTest', 'Elige el test.'], ['#bpStart', 'Empieza.']] },
  'h:Metrónomo': { t: 'Metrónomo', ic: 'reloj',
    f: 'Elige los golpes por minuto y sigue el ritmo.',
    q: 'Marca un ritmo con sonido para tus pasos o repeticiones.',
    s: 'Mantener un ritmo constante.',
    u: 'Úsalo para la cadencia de carrera o para el tempo de cada repetición en el gimnasio.',
    m: 'El control del ritmo y la técnica.',
    p: [['#mtBpm', 'Los golpes por minuto.'], ['#mtStart', 'Empieza.']] },
  'h:Estadísticas de partido': { t: 'Estadísticas de partido', ic: 'nota',
    f: 'Elige al jugador, toca lo que hizo y si salió bien o mal.',
    q: 'Anota saques, recepciones y ataques de cada jugador durante el partido.',
    s: 'Saber qué funciona y qué falla, con datos.',
    u: 'Anota durante el partido y revisa después para elegir qué entrenar en la semana.',
    m: 'La técnica y la táctica del equipo.',
    p: [['#vsName', 'El jugador.'], ['#vsGrid', 'Toca la acción y si salió bien o mal.'], ['#vsSave', 'Guarda el partido.']] },
  'h:Valores de referencia': { t: 'Valores de referencia', ic: 'medalla',
    f: 'Mira si una marca es buena para tu edad, tu sexo y tu deporte.',
    q: 'Niveles orientativos para cada prueba según la edad, el sexo y el deporte.',
    s: 'Saber si una marca es buena y qué objetivo ponerte.',
    u: 'Compara tus marcas con los niveles de tu deporte y ponte el siguiente nivel como meta.',
    m: 'Tus objetivos.',
    p: [['#refWho', 'Para quién son: el atleta elegido arriba, según su edad y sexo.'], ['#refVo2', 'Escribe un VO₂máx para ver en qué nivel queda.'], ['#refSport', 'Las referencias de tu deporte.'], ['#refKids', 'Las de niños y jóvenes.']] },
  'h:Validación de la cámara': { t: 'Validación de la cámara', ic: 'camara',
    f: 'Mide los mismos saltos con la cámara y otro equipo, y mira la diferencia.',
    q: 'Compara lo que mide la cámara con una plataforma de fuerza u otra referencia.',
    s: 'Saber cuánto puedes confiar en las mediciones con tu teléfono.',
    u: 'Mide los mismos saltos con los dos métodos y escribe los resultados.',
    m: 'La exactitud de tus mediciones.',
    p: [['#valM', 'Elige qué comparar.'], ['#valStats', 'El error y la concordancia.']] },
  'h:Copia de seguridad': { t: 'Copia de seguridad', ic: 'descargar',
    f: 'Guarda un archivo con todos tus datos por si cambias o pierdes el teléfono.',
    q: 'Guarda un archivo con todos tus datos o recupera uno.',
    s: 'No perder nada si cambias o pierdes el teléfono.',
    u: 'Haz una copia cada mes, o crea una cuenta para que se guarde sola.',
    m: 'La seguridad de tus datos.',
    p: [['#bkSave', 'Guarda una copia.'], ['#bkLoad', 'Recupera una copia.']] },
  'h:Importar desde planilla': { t: 'Importar desde planilla', ic: 'descargar',
    f: 'Baja la plantilla, llénala con tus atletas y súbela.',
    q: 'Trae atletas y marcas desde Excel o Google Sheets.',
    s: 'Pasar todos tus datos de una vez, sin escribirlos uno a uno.',
    u: 'Baja la plantilla, llénala con tus atletas y súbela.',
    m: 'El tiempo al empezar con la app.',
    p: [['#csvTpl', 'Baja la plantilla.'], ['#csvLoad', 'Sube la planilla llena.']] },
});
