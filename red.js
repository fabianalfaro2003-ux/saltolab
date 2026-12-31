// ---------- Comunidad: perfiles, fotos, me gusta y seguidores ----------
// Usa las utilidades de app.js ($, $$, esc, T, rpc, auth, authTok, SB_URL, SB_KEY, selfAth, athlete, db, setMode, mode, sportOf, SPORTS, sonido).
// Todo pasa por las funciones red_* del servidor, que comprueban la sesión, los bloqueos y si el perfil es público o te aceptó.
// Las fotos se guardan en una carpeta privada por usuario y solo se descargan con la sesión iniciada.

const RED = { v: 'feed', pila: [], yo: undefined, perfil: null, post: null, lista: null, q: '', feed: null, fin: false, cargando: false, err: '',
  coms: null, avisos: null, avVisto: null, rk: null, rkK: localStorage.getItem('saltolab_redrk') || 'cmj', retos: null, amigos: null };
const redFotos = new Map();   // ruta → blob: URL (o una promesa mientras se descarga)

const redUid = () => { try { const t = auth()?.at; return t ? JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub : null; } catch { return null; } };
async function redRpc(fn, args = {}) { return rpc(fn, args, await authTok()); }
const redNum = (v, d = 1) => v.toFixed(d).replace('.', ',');
const redAzar = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join('');

// --- marcas que se pueden compartir, calculadas con los registros del propio atleta ---
function redMarcas() { return redMarcasDe((typeof selfAth === 'function' && selfAth()) || athlete()); }
function redMarcasDe(a, d0 = -Infinity, d1 = Infinity) {   // con d0/d1 solo cuenta lo medido en esa ventana (retos)
  if (!a) return [];
  const en = r => d0 === -Infinity || (Date.parse(r.date) >= d0 && Date.parse(r.date) <= d1);
  const J = db.jumps.filter(j => j.athlete === a.id && !(j.load > 0) && en(j)), S = db.sprints.filter(s => s.athlete === a.id && en(s));
  const mx = (L, f) => { const v = L.map(f).filter(x => Number.isFinite(x) && x > 0); return v.length ? Math.max(...v) : null; };
  const mn = (L, f) => { const v = L.map(f).filter(x => Number.isFinite(x) && x > 0); return v.length ? Math.min(...v) : null; };
  const out = [], add = (k, l, v, f) => v != null && out.push({ k, l, v: f(v), n: v });
  add('cmj', 'Mejor CMJ', mx(J.filter(j => j.type === 'CMJ'), j => j.h), v => redNum(v) + ' cm');
  add('sj', 'Mejor SJ', mx(J.filter(j => j.type === 'SJ'), j => j.h), v => redNum(v) + ' cm');
  add('rsi', 'Mejor RSI (drop jump)', mx(J.filter(j => j.type === 'DJ'), j => j.rsi), v => redNum(v, 2));
  add('atq', 'Mejor salto de ataque', mx(J.filter(j => j.type === 'ATQ'), j => j.h), v => redNum(v) + ' cm');
  [10, 20, 30].forEach(d => add('s' + d, `Mejor ${d} m`, mn(S, s => (s.splits || []).find(p => p[0] === d)?.[1]), v => redNum(v, 2) + ' s'));
  const n = J.length; if (n) out.push({ k: 'n', l: 'Saltos medidos', v: String(n) });
  return out;
}
const redStSel = () => { try { return JSON.parse(localStorage.getItem('saltolab_redst')) ?? ['cmj', 's30']; } catch { return ['cmj', 's30']; } };
const redStats = sel => redMarcas().filter(m => sel.includes(m.k)).map(({ l, v }) => ({ l, v }));
// marcas del ranking y de los retos
const RED_K = { cmj: 'CMJ', sj: 'Squat jump', atq: 'Salto de ataque', rsi: 'RSI (drop jump)', s10: 'Sprint 10 m', s20: 'Sprint 20 m', s30: 'Sprint 30 m' };
const RED_RANGO = { cmj: [1, 120], sj: [1, 120], atq: [1, 120], rsi: [0.05, 5], s10: [1, 5], s20: [2, 8], s30: [3, 10] };
const red3 = v => Math.round(v * 1000) / 1000;
const redKFmt = (k, v) => k[0] === 's' && k !== 'sj' ? fx(v, 2, 's') : k === 'rsi' ? fx(v, 2) : fx(v, 1, 'cm');
// tus propios registros: el atleta que eres tú, o el del perfil Atleta (nunca el de un atleta que entrenas)
const redYoAth = () => (typeof selfAth === 'function' && selfAth()) || (typeof perf !== 'undefined' && perf === 'atleta' ? athlete() : null);
const redMarcasNum = sel => Object.fromEntries(redMarcasDe(redYoAth()).filter(m => sel.includes(m.k) && m.k in RED_K).map(m => [m.k, red3(m.n)])
  .filter(([k, v]) => v >= RED_RANGO[k][0] && v <= RED_RANGO[k][1]));
const redMismas = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b || {}); return ka.length === kb.length && ka.every(k => +a[k] === +b[k]); };
function redValor(k, d0, d1) {
  const m = redMarcasDe(redYoAth(), d0, d1).find(x => x.k === k); if (!m) return null;
  const v = red3(m.n), [a, b] = RED_RANGO[k]; return v >= a && v <= b ? v : null;
}

// --- fotos: se comprimen en el teléfono (WebP o JPEG) y se suben a la carpeta del usuario ---
async function redComprime(file, lado) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('No se pudo leer la imagen')); i.src = url; });
    const k = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = (t, q) => new Promise(ok => c.toBlob(ok, t, q));
    let b = await blob('image/webp', 0.8); if (!b || b.type !== 'image/webp') b = await blob('image/jpeg', 0.82);
    for (let q = 0.7; b && b.size > 950e3 && q > 0.3; q -= 0.15) b = await blob(b.type, q);
    if (!b || b.size > 1048576) throw new Error('La foto es demasiado grande');
    return b;
  } finally { URL.revokeObjectURL(url); }
}
async function redSube(file, avatar) {
  const me = redUid(), b = await redComprime(file, avatar ? 480 : 1080);
  const ruta = `${me}/${avatar ? 'avatar-' : ''}${redAzar()}.${b.type === 'image/webp' ? 'webp' : 'jpg'}`;
  const r = await fetch(`${SB_URL}/storage/v1/object/red/${ruta}`, { method: 'POST', body: b,
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + await authTok(), 'Content-Type': b.type, 'x-upsert': 'false' } });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.message || `Error ${r.status}`);
  return ruta;
}
async function redBorraFotos(rutas) {
  rutas = (rutas || []).filter(Boolean); if (!rutas.length) return;
  await fetch(`${SB_URL}/storage/v1/object/red`, { method: 'DELETE', body: JSON.stringify({ prefixes: rutas }),
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + await authTok(), 'Content-Type': 'application/json' } }).catch(() => {});
  rutas.forEach(p => { const u = redFotos.get(p); if (typeof u === 'string') URL.revokeObjectURL(u); redFotos.delete(p); });
}
function redFoto(ruta) {
  if (!ruta) return Promise.resolve(null);
  if (!redFotos.has(ruta)) redFotos.set(ruta, (async () => {
    const r = await fetch(`${SB_URL}/storage/v1/object/authenticated/red/${ruta}`, { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + await authTok() } });
    if (!r.ok) { redFotos.delete(ruta); return null; }
    const u = URL.createObjectURL(await r.blob()); redFotos.set(ruta, u); return u;
  })().catch(() => { redFotos.delete(ruta); return null; }));
  const v = redFotos.get(ruta); return typeof v === 'string' ? Promise.resolve(v) : v;
}
// las imágenes se dibujan con data-rf="ruta" y se rellenan cuando llegan
function redPinta(root) {
  root.querySelectorAll('img[data-rf]').forEach(im => { const p = im.dataset.rf; im.removeAttribute('data-rf');
    redFoto(p).then(u => { if (u) { im.src = u; im.classList.add('ok'); } }); });
}

// --- piezas de la pantalla ---
const redIni = n => esc((n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase());
const redAv = (p, cls = '') => `<span class="redAv ${cls}">${p?.foto ? `<img alt="" data-rf="${esc(p.foto)}">` : ''}<i>${p?.oculto ? '?' : redIni(p?.nombre)}</i></span>`;
const redCand = p => p && !p.publico ? ` <svg class="ic redCand" aria-label="${esc(T('Privado'))}"><use href="#i-candado"/></svg>` : '';
const redFila = p => `<button class="redFila" data-rp="${esc(p.uid)}">${redAv(p)}<span translate="no"><b>${esc(p.nombre)}${redCand(p)}</b><small>@${esc(p.usuario)}${p.deporte ? ' · ' + esc(p.deporte) : ''}</small></span><svg class="ic chev"><use href="#i-chev"/></svg></button>`;
const redFecha = d => { const s = (Date.now() - Date.parse(d)) / 1e3;
  return s < 3600 ? `hace ${Math.max(1, Math.round(s / 60))} min` : s < 86400 ? `hace ${Math.round(s / 3600)} h` : new Date(d).toLocaleDateString(); };
const redPost = (x, autor) => `<article class="redPost">${autor ? `<button class="redAutor" data-rp="${esc(autor.uid)}">${redAv(autor, 'p')}<span><b translate="no">${esc(autor.nombre)}</b><small>${redFecha(x.creado)}</small></span></button>` : ''}
  <div class="redImg"><img alt="" data-rf="${esc(x.foto)}"></div>
  <div class="redAcc"><span class="redAccL"><button class="redLike${x.yo ? ' on' : ''}" data-rl="${esc(x.id)}" aria-pressed="${!!x.yo}"><svg class="ic"><use href="#i-corazon"/></svg><span>${x.likes}</span></button><button class="redComB" data-rc="${esc(x.id)}" aria-label="Comentarios"><svg class="ic"><use href="#i-coment"/></svg><span>${+x.comentarios || 0}</span></button></span>
  ${x.uid === redUid() ? `<button class="redMini" data-rdel="${esc(x.id)}">Borrar</button>` : `<button class="redMini" data-rden="post:${esc(x.id)}">Denunciar</button>`}</div>
  ${x.texto ? `<p translate="no">${esc(x.texto)}</p>` : ''}${autor ? '' : `<p class="mut">${redFecha(x.creado)}</p>`}</article>`;
const redVacio = (ic, t, p, btn) => `<div class="vacio"><span class="vIco"><svg class="ic"><use href="#i-${ic}"/></svg></span><b>${t}</b><p class="mut">${p}</p>${btn || ''}</div>`;

function redTabs() {
  const n = { yo: +(RED.yo?.solicitudes || 0), avisos: +(RED.yo?.avisos || 0), chat: +(RED.yo?.mensajes || 0) }, chat = typeof mjHay === 'function' && mjHay();   // mensajes.js: solo mayores de edad
  const on = v => RED.v === v || (v === 'yo' && RED.v === 'perfil' && RED.perfil?.propio) || (v === 'retos' && RED.v === 'nuevoReto') || (v === 'chat' && RED.v === 'chatNuevo');
  const b = (v, ic, t) => `<button data-rv="${v}" class="${on(v) ? 'on' : ''}"><span class="redTi"><svg class="ic"><use href="#i-${ic}"/></svg>${n[v] ? `<span class="redN">${n[v] > 99 ? '99+' : n[v]}</span>` : ''}</span><span>${t}</span></button>`;
  return `<nav class="seg redSeg${chat ? ' seis' : ''}">${b('feed', 'inicio', 'Inicio')}${b('buscar', 'buscar', 'Buscar')}${b('retos', 'trofeo', 'Retos')}${chat ? b('chat', 'coment', 'Chat') : ''}${b('avisos', 'campana', 'Avisos')}${b('yo', 'atleta', 'Mi perfil')}</nav>`;
}

// --- comentarios ---
// «oculto»: el servidor no dice quién es (menores de 18 con los que no tienes trato)
const redComHtml = c => `<div class="redCom1">${redAv(c.autor, 'p')}<div class="redComTx"><p>${c.autor?.oculto ? '<b class="mut">Perfil oculto</b>' : `<button class="redLink" data-rp="${esc(c.autor?.uid ?? '')}" translate="no">${esc(c.autor?.nombre ?? '')}</button>`} <small>${redFecha(c.creado)}</small></p><p translate="no">${esc(c.texto)}</p></div>${c.borrar ? `<button class="redMini" data-rcdel="${esc(c.id)}">Borrar</button>` : `<button class="redMini" data-rden="comentario:${esc(c.id)}">Denunciar</button>`}</div>`;
// mientras carga: siluetas con brillo en vez de «Cargando…» (el texto queda para los lectores de pantalla)
const redEsq = (t, n = 3) => `<div class="esq" aria-busy="true"><span class="sr">Cargando…</span>${t === 'post'
  ? Array(n).fill('<div style="display:grid;gap:10px"><div><i class="c"></i><span class="col"><i class="l co"></i><i class="l"></i></span></div><i class="f"></i></div>').join('')
  : t === 'perfil' ? '<div><i class="c" style="width:72px;height:72px"></i><span class="col"><i class="l co"></i><i class="l"></i></span></div><div><i class="l"></i><i class="l"></i><i class="l"></i></div><i class="f" style="height:110px"></i>'
  : Array(n).fill('<div><i class="c"></i><span class="col"><i class="l co"></i><i class="l"></i></span></div>').join('')}</div>`;
const redComsHtml = () => `<div class="redComs"><h3>Comentarios</h3>${RED.coms == null ? redEsq('fila', 2) : RED.coms.length ? RED.coms.map(redComHtml).join('') : '<p class="mut">Aún no hay comentarios. Escribe el primero.</p>'}
  <div class="redComF"><input id="redComIn" maxlength="300" placeholder="Escribe un comentario…" aria-label="Escribe un comentario…" autocomplete="off"><button class="mark set" id="redComOk">Enviar</button></div></div>`;

// --- avisos ---
const RED_AVT = { like_post: 'le dio me gusta a tu foto', like_perfil: 'le dio me gusta a tu perfil', sigue: 'empezó a seguirte', solicitud: 'quiere seguirte', comentario: 'comentó tu foto:', reto: 'te retó en' };
const redAvisoHtml = (a, i) => `<button class="redAviso${RED.avVisto && Date.parse(a.creado) > Date.parse(RED.avVisto) ? ' nuevo' : ''}" data-ra="${i}">${redAv(a.quien, 'p')}<span class="redAvTx"><span><b translate="no">${esc(a.quien?.nombre ?? '')}</b> <span>${RED_AVT[a.k] ?? ''}</span>${a.k === 'comentario' && a.texto ? ` <q translate="no">${esc(a.texto)}</q>` : a.k === 'reto' && RED_K[a.texto] ? ` <b>${RED_K[a.texto]}</b>` : ''}</span><small>${redFecha(a.creado)}</small></span></button>`;

// --- ranking entre amigos y retos ---
const redRkFila = (p, i, k) => `<button class="redRkF${p.yo ? ' yo' : ''}" ${p.oculto ? 'disabled' : `data-rp="${esc(p.uid)}"`}><span class="redPos">${i + 1}</span>${redAv(p, 'p')}${p.oculto ? '<span class="redRkN"><b>Perfil oculto</b></span>' : `<span class="redRkN" translate="no"><b>${esc(p.nombre)}</b><small>@${esc(p.usuario)}</small></span>`}<span class="redRkV">${p.v == null ? '<small>Sin marca aún</small>' : `<b translate="no">${redKFmt(k, +p.v)}</b>`}</span></button>`;
const redNomB = p => p?.oculto ? '<b>Perfil oculto</b>' : `<b translate="no">${esc(p?.nombre ?? '')}</b>`;
function redRetoHtml(r) {
  const fin = Date.parse(r.fin), dias = Math.ceil((fin - Date.now()) / 864e5), g = r.gente || [], gana = !r.activo && g[0]?.v != null ? g[0] : null;
  const cuando = r.activo ? (dias <= 1 ? '<span>Termina hoy</span>' : `<span>Días restantes: ${dias}</span>`) : `<span>Terminado</span> · ${new Date(fin).toLocaleDateString()}`;
  const de = (r.mio ? '<span>Lo creaste tú</span>' : `<span>Te retó</span> ${redNomB(r.creador)}`) + (+r.pendientes ? ` · <span>Sin responder: ${+r.pendientes}</span>` : '');
  let h = `<div class="redReto${r.activo ? '' : ' fin'}"><div class="redRetoCab"><svg class="ic"><use href="#i-trofeo"/></svg><b>${RED_K[r.k] ?? ''}</b><small>${cuando}</small></div><p class="mut redRetoDe">${de}</p>`;
  if (!r.dentro) return h + `<p>Gana quien tenga la mejor marca al terminar. Cuenta tu mejor marca medida en Ímpetu desde que empezó el reto.</p>
    <div class="row"><button class="mark set" data-rtsi="${esc(r.id)}">Aceptar reto</button><button data-rtno="${esc(r.id)}">No, gracias</button></div></div>`;
  if (gana) h += `<p class="redGana"><svg class="ic"><use href="#i-trofeo"/></svg><span>${gana.yo ? '¡Ganaste!' : 'Ganó'}</span>${gana.yo ? '' : ' ' + redNomB(gana)}</p>`;
  h += `<div class="redRk">${g.map((p, i) => redRkFila(p, i, r.k)).join('')}</div>`;
  if (r.activo) h += '<p class="mut" style="margin:0">Cuenta tu mejor marca medida en Ímpetu desde que empezó el reto. Se actualiza sola cuando mides.</p>';
  return h + `<button class="redMini" data-rtsal="${esc(r.id)}" data-mio="${r.mio ? 1 : ''}">${r.mio ? (r.activo ? 'Cancelar reto' : 'Borrar reto') : (r.activo ? 'Salir del reto' : 'Quitar de la lista')}</button></div>`;
}
function redRetosHtml() {
  const k = RED.rkK, mio = RED.rk?.find(p => p.yo);
  let h = `<h3>Ranking entre amigos</h3><p class="mut" style="margin:0">Tú y la gente que sigues. Solo salen las marcas que cada uno muestra en su perfil.</p>
  <select id="redRkK" aria-label="Marca">${Object.keys(RED_K).map(x => `<option value="${x}"${x === k ? ' selected' : ''}>${RED_K[x]}</option>`).join('')}</select>`;
  h += RED.rk == null ? redEsq('fila', 5) : RED.rk.length ? `<div class="redRk">${RED.rk.map((p, i) => redRkFila(p, i, k)).join('')}</div>` : '<p class="mut">Nadie muestra esta marca todavía.</p>';
  if (RED.rk && !mio) h += '<p class="mut" style="margin:0"><span>Para salir tú, muestra esta marca en tu perfil.</span> <button class="redLink" id="redRkEd">Editar perfil</button></p>';
  h += '<div class="redRetosTop"><h3>Retos</h3><button class="mark set" id="redRtNuevo">Nuevo reto</button></div>';
  if (!redYoAth()) h += '<p class="mut" style="margin:0">Tus marcas cuentan en los retos cuando mides con el perfil Atleta.</p>';
  h += RED.retos == null ? redEsq('fila', 2) : RED.retos.length ? RED.retos.map(redRetoHtml).join('')
    : redVacio('trofeo', 'Aún no tienes retos', 'Reta a la gente que sigues: gana quien tenga la mejor marca al terminar.');
  return h;
}
function redNuevoRetoHtml() {
  const am = RED.amigos, k = RED.rkK;
  return `<button class="redVolver" data-rback>‹ Volver</button><h3>Nuevo reto</h3>
  <label class="redCampo">Marca<select id="redRtK">${Object.keys(RED_K).map(x => `<option value="${x}"${x === k ? ' selected' : ''}>${RED_K[x]}</option>`).join('')}</select></label>
  <label class="redCampo">Duración<select id="redRtD">${[3, 7, 14, 30].map(d => `<option value="${d}"${d === 7 ? ' selected' : ''}>${d} días</option>`).join('')}</select></label>
  <fieldset class="redFs"><legend>¿A quién retas?</legend>${am == null ? '<p class="mut" style="margin:0">Cargando…</p>' : am.length
    ? am.map(p => `<label class="redAmigo"><input type="checkbox" data-ram="${esc(p.uid)}">${redAv(p, 'p')}<span translate="no">${esc(p.nombre)} <small>@${esc(p.usuario)}</small></span></label>`).join('')
    : '<p class="mut" style="margin:0">Solo puedes retar a gente que sigues o que te sigue. Busca a tus compañeros y síguelos.</p>'}</fieldset>
  <p class="mut" style="margin:0">Gana quien tenga la mejor marca al terminar. Cuenta la mejor marca de cada uno medida en Ímpetu desde que empieza el reto.</p>
  <p class="mut" id="redRtMsg" role="status"></p>
  <button class="mark set" id="redRtOk">Crear reto</button>`;
}

function redEditor() {
  const p = RED.yo || {}, nuevo = !RED.yo, sel = redStSel(), ms = redMarcas(), a = (typeof selfAth === 'function' && selfAth()) || athlete();
  const sug = (p.usuario || (auth()?.email || '').split('@')[0] || '').toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 20);
  const dep = p.deporte ?? (a && typeof sportOf === 'function' && SPORTS[sportOf(a)]?.n) ?? '';
  return `<h2>${nuevo ? 'Crea tu perfil' : 'Editar perfil'}</h2>
  ${nuevo ? '<p class="mut" style="margin-top:0">Otros deportistas podrán encontrarte, ver tus marcas y tus fotos, darte me gusta y seguirte. Tú eliges qué se ve y quién lo ve.</p>' : ''}
  <div class="redEdFoto">${redAv(p, 'g')}<label class="redBtn">${p.foto ? 'Cambiar foto' : 'Poner foto'}<input type="file" accept="image/*" id="redAvIn" hidden></label>${p.foto ? '<button class="redMini" id="redAvDel">Quitar</button>' : ''}</div>
  <label>Nombre<input id="redNom" maxlength="40" value="${esc(p.nombre ?? (auth()?.name || a?.name || ''))}"></label>
  <label>Usuario<input id="redUsr" maxlength="20" autocapitalize="off" autocomplete="off" spellcheck="false" value="${esc(sug)}" placeholder="letras, números, punto o _"></label>
  <label>Deporte<input id="redDep" maxlength="40" value="${esc(dep)}"></label>
  <label>Sobre ti<textarea id="redBio" maxlength="160" rows="2" placeholder="Posición, club, objetivo…">${esc(p.bio ?? '')}</textarea></label>
  <fieldset class="redFs"><legend>¿Tienes 18 años o más?</legend>
    <label class="chk"><input type="radio" name="redEdad" value="si" ${p.menor === false ? 'checked' : ''}> Sí</label>
    <label class="chk"><input type="radio" name="redEdad" value="no" ${p.menor === true ? 'checked' : ''}> No</label>
    <p class="mut${p.menor === true ? '' : ' hide'}" id="redMenorBusca" style="margin:4px 0 0">No sales en el buscador: solo te encuentra quien escriba tu usuario exacto. Elige uno que no sea tu nombre completo ni tu correo.</p></fieldset>
  <fieldset class="redFs"><legend>¿Quién puede ver tus marcas y fotos?</legend>
    <label class="chk"><input type="radio" name="redVis" value="pub" ${p.publico ? 'checked' : ''}> Todos: perfil público</label>
    <label class="chk"><input type="radio" name="redVis" value="priv" ${p.publico ? '' : 'checked'}> Solo quien yo acepte: perfil privado</label>
    <p class="mut" id="redMenorNota" style="margin:4px 0 0">${nuevo ? 'Si tienes menos de 18 años, tu perfil empieza siendo privado.' : ''}</p></fieldset>
  <fieldset class="redFs"><legend>Marcas que se ven en tu perfil</legend>
    ${ms.length ? ms.map(m => `<label class="chk"><input type="checkbox" data-rst="${m.k}" ${sel.includes(m.k) ? 'checked' : ''}> ${esc(T(m.l))}: <b>${esc(m.v)}</b></label>`).join('') : '<p class="mut" style="margin:0">Aún no hay marcas tuyas. Cuando midas un salto o un sprint, podrás mostrarlo aquí.</p>'}
    <p class="mut" style="margin:4px 0 0">Se actualizan solas cuando mejoras.</p></fieldset>
  <p class="mut" id="redEdMsg" role="status"></p>
  <div class="row"><button class="mark set" id="redGuarda">${nuevo ? 'Crear perfil' : 'Guardar'}</button>${nuevo ? '' : '<button id="redCancela">Cancelar</button>'}</div>
  ${nuevo ? '<p class="mut">Al crear tu perfil aceptas que lo que publiques lo vean otras personas según lo que elijas arriba. No subas fotos de otras personas sin su permiso.</p>' : '<button class="redMini redPeligro" id="redBorrar">Borrar mi perfil de la comunidad</button>'}`;
}

function redPerfilHtml(p) {
  const n = (v, t, l) => `<button class="redCnt" ${l ? `data-rlist="${l}"` : 'disabled'}><b>${v}</b><small>${t}</small></button>`;
  const seguir = p.propio ? '' : p.bloqueado ? '<button id="redDesbloq">Desbloquear</button>'
    : `<button id="redSeguir" class="${p.sigo === 'no' ? 'mark set' : ''}">${p.sigo === 'si' ? 'Siguiendo' : p.sigo === 'pendiente' ? 'Solicitud enviada' : p.me_sigue ? 'Seguir también' : 'Seguir'}</button>`;
  const like = p.propio ? '' : `<button class="redLike${p.yo_like ? ' on' : ''}" id="redLikeP" aria-pressed="${!!p.yo_like}" ${p.ve ? '' : 'disabled'}><svg class="ic"><use href="#i-corazon"/></svg><span>${p.likes}</span></button>`;
  const msj = p.chat && typeof mjAbre === 'function' && mjEstado().e === 'si' ? `<button id="redMjB" class="${p.sigo === 'si' ? 'mark set' : ''}" translate="no">${mjL('Mensaje', 'Message', 'Mensagem')}</button>` : '';
  const yoBtns = p.propio ? `<div class="row"><button id="redEditar">Editar perfil</button><label class="redBtn set">Subir foto<input type="file" accept="image/*" id="redSubeIn" hidden></label>${+RED.yo?.solicitudes ? `<button id="redSol">Solicitudes <span class="redN">${RED.yo.solicitudes}</span></button>` : ''}</div>` : '';
  const st = p.ve && p.stats?.length ? `<div class="redStats">${p.stats.map(s => `<div><b translate="no">${esc(s.v)}</b><small>${esc(T(s.l))}</small></div>`).join('')}</div>` : '';
  const fotos = p.ve ? (p.posts?.length ? `<div class="redGrid">${p.posts.map((x, i) => `<button data-rpost="${i}"><img alt="" data-rf="${esc(x.foto)}"></button>`).join('')}</div>`
    : redVacio('camara', p.propio ? 'Aún no has subido fotos' : 'Aún no ha subido fotos', p.propio ? 'Comparte un salto, un entreno o una competición.' : 'Cuando suba alguna, aparecerá aquí.'))
    : redVacio('candado', 'Esta cuenta es privada', p.sigo === 'pendiente' ? 'Cuando acepte tu solicitud verás sus marcas y fotos.' : 'Síguela para ver sus marcas y fotos.');
  return `<div class="redCab">${redAv(p, 'g')}<div><h2 translate="no">${esc(p.nombre)}${redCand(p)}</h2><p class="mut"><span translate="no">@${esc(p.usuario)}${p.deporte ? ' · ' + esc(p.deporte) : ''}</span>${p.me_sigue && !p.propio ? '<span> · te sigue</span>' : ''}</p></div></div>
  ${p.ve && p.bio ? `<p class="redBio" translate="no">${esc(p.bio)}</p>` : ''}
  <div class="redCnts">${n(p.publicaciones, +p.publicaciones === 1 ? 'foto' : 'fotos')}${n(p.seguidores, +p.seguidores === 1 ? 'seguidor' : 'seguidores', p.ve && 'seguidores')}${n(p.seguidos, 'siguiendo', p.ve && 'seguidos')}${n(p.likes, 'me gusta')}</div>
  ${p.propio && RED.yo?.menor ? '<p class="mut" style="margin:0">No sales en el buscador. Para que tus compañeros te encuentren, diles tu usuario.</p>' : ''}
  ${p.propio ? yoBtns : `<div class="row redAccP">${seguir}${msj}${like}<button class="redMini" id="redMas" aria-label="Más opciones">···</button></div>`}
  ${st}${fotos}`;
}

function redHtml() {
  if (!auth()) return redVacio('equipo', 'Comunidad de Ímpetu', 'Mira el perfil y las marcas de otros deportistas, sigue a quien quieras y comparte tus fotos. Para usarla necesitas una cuenta.', '<div class="vBtns"><button class="mark set" id="redEntrar">Entrar o crear cuenta</button></div>');
  if (RED.yo === undefined) return `${RED.err ? `<p class="mut">${esc(RED.err)}</p>` : redEsq('perfil')}${RED.err ? '<button id="redReint">Reintentar</button>' : ''}`;
  if (!RED.yo || RED.v === 'editar') return redEditor();
  let h = redTabs();
  if (RED.v === 'feed') {
    h += `<div class="row redFeedTop"><label class="redBtn set">Subir foto<input type="file" accept="image/*" id="redSubeIn" hidden></label></div>`;
    h += RED.feed == null ? redEsq('post', 2) : RED.feed.length ? RED.feed.map(x => redPost(x, x.autor)).join('') + (RED.fin ? '' : '<button id="redMasFeed">Ver más</button>')
      : redVacio('equipo', 'Aquí verás las fotos de quien sigues', 'Busca a tus compañeros u otros deportistas y síguelos.', '<div class="vBtns"><button class="mark set" data-rv="buscar">Buscar deportistas</button></div>');
  } else if (RED.v === 'buscar') {
    h += `<input type="search" id="redQ" placeholder="Nombre o usuario" aria-label="Buscar deportistas" value="${esc(RED.q)}" style="width:100%">
      <p class="mut" style="margin:6px 0 0">Los menores de 18 años no salen por su nombre. Para encontrar a uno, escribe su usuario exacto.</p>
      <p class="mut" id="redResT" style="margin:6px 0">${RED.q ? 'Resultados' : 'Perfiles públicos recientes'}</p>
      <div class="cmpList" id="redRes">${RED.res == null ? '<p class="mut">Buscando…</p>' : RED.res.length ? RED.res.map(redFila).join('') : '<p class="mut">No hay nadie con ese nombre.</p>'}</div>`;
  } else if (RED.v === 'perfil') h += RED.perfil ? redPerfilHtml(RED.perfil) : redEsq('perfil');
  else if (RED.v === 'post') h += `<button class="redVolver" data-rback>‹ Volver</button>` + (RED.post ? redPost(RED.post, RED.post.autor) + redComsHtml() : '');
  else if (RED.v === 'avisos') h += '<h3>Avisos</h3>' + (RED.avisos == null ? redEsq('fila', 3) : RED.avisos.length ? `<div class="redAvisos">${RED.avisos.map(redAvisoHtml).join('')}</div>`
    : redVacio('campana', 'Aún no tienes avisos', 'Aquí verás quién te sigue, te da me gusta, comenta tus fotos o te reta.'));
  else if (RED.v === 'retos') h += redRetosHtml();
  else if (RED.v === 'nuevoReto') h += redNuevoRetoHtml();
  else if (RED.v === 'chat') h += typeof mjHtml === 'function' && mjHay() ? mjHtml() : '';
  else if (RED.v === 'chatNuevo') h += mjNuevoHtml();
  else if (RED.v === 'lista') h += `<button class="redVolver" data-rback>‹ Volver</button><h3>${RED.lista?.t ?? ''}</h3><div class="cmpList">${RED.lista?.xs == null ? redEsq('fila', 4) : RED.lista.xs.length ? RED.lista.xs.map(redFila).join('') : `<p class="mut">${RED.lista.n ? 'Aquí no hay perfiles que puedas ver.' : 'Nadie todavía.'}</p>`}</div>${RED.lista?.xs?.length && RED.lista.xs.length < Math.min(300, RED.lista.n || 0) ? '<p class="mut">En esta lista no se muestran todos los perfiles.</p>' : ''}`;
  else if (RED.v === 'solic') h += `<button class="redVolver" data-rback>‹ Volver</button><h3>Solicitudes para seguirte</h3>${RED.sol == null ? redEsq('fila', 3) : RED.sol.length ? RED.sol.map(p => `<div class="redSolF">${redFila(p)}<div class="row"><button class="mark set" data-racep="${esc(p.uid)}">Aceptar</button><button data-rrech="${esc(p.uid)}">Rechazar</button></div></div>`).join('') : '<p class="mut">No tienes solicitudes.</p>'}`;
  return h;
}

// --- navegación interna (con el botón «atrás») ---
function redIr(v, datos = {}) {
  RED.pila.push({ v: RED.v, perfil: RED.perfil, post: RED.post, lista: RED.lista, coms: RED.coms }); RED.pila.splice(0, RED.pila.length - 20);
  Object.assign(RED, { v }, datos); history.pushState({ red: 1 }, ''); redDibuja(); scrollTo({ top: 0 });
}
function redAtras() {
  const s = RED.pila.pop(); if (!s) return false;
  Object.assign(RED, s); redDibuja(); if (RED.v === 'perfil' && RED.perfil) redAbrePerfil(RED.perfil.uid, true); return true;
}
addEventListener('popstate', () => { if (mode === 'red' && RED.pila.length) redAtras(); });

async function redCargaYo() {
  RED.err = '';
  try { RED.yo = await redRpc('red_yo'); } catch (e) { RED.err = 'No se pudo conectar: ' + e.message; RED.yo = undefined; }
  if (RED.yo) redActualizaMarcas();
}
async function redActualizaMarcas() {   // las marcas compartidas (texto del perfil y números del ranking) se ponen al día solas
  const y = RED.yo, sel = redStSel(), st = redStats(sel), mk = redMarcasNum(sel);
  if (!y || (JSON.stringify(st) === JSON.stringify(y.stats || []) && redMismas(mk, y.marcas))) return;
  try { const n = await redRpc('red_guardar', { p: { ...y, stats: st, marcas: mk } }); RED.yo = { ...n, avisos: y.avisos, avisos_visto: y.avisos_visto }; } catch {}
}
async function redCargaFeed(mas) {
  if (RED.cargando) return; RED.cargando = true;
  try { const xs = await redRpc('red_feed', { antes: mas ? RED.feed?.at(-1)?.creado ?? null : null });
    RED.feed = mas ? [...(RED.feed || []), ...xs] : xs; RED.fin = xs.length < 20; }
  catch (e) { RED.feed ??= []; RED.err = e.message; }
  finally { RED.cargando = false; }
  if (RED.v === 'feed') redDibuja();
}
let redQt = 0;
async function redBusca() {
  const q = RED.q, t = ++redQt;
  try { const r = await redRpc('red_buscar', { q }); if (t === redQt) { RED.res = r; if (RED.v === 'buscar') { const l = $('#redRes'); if (!l) return; $('#redResT').textContent = q ? 'Resultados' : 'Perfiles públicos recientes';
      l.innerHTML = r.length ? r.map(redFila).join('') : '<p class="mut">No hay nadie con ese nombre.</p>'; redPinta(l); redEnlaza(); } } }
  catch (e) { if (t === redQt) $('#redRes').innerHTML = `<p class="mut">${esc(e.message)}</p>`; }
}
async function redAbrePerfil(uid, quieto) {
  if (!quieto) redIr('perfil', { perfil: null });
  try { const p = await redRpc('red_perfil', { o: uid }); RED.perfil = p || null;
    if (!p) { RED.v === 'perfil' && redAtras(); return alert(T('Este perfil ya no está disponible.')); } }
  catch (e) { return alert(T(e.message)); }
  if (RED.v === 'perfil') redDibuja();
}

function redShow() {
  if (mode !== 'red') return;
  if (auth() && RED.yo === undefined && !RED.err) redCargaYo().then(() => { if (RED.yo && RED.feed == null) redCargaFeed(); redDibuja(); });
  else if (RED.yo && RED.v === 'feed') redCargaFeed();
  redDibuja();
}
function redDibuja() {
  const c = $('#redApp'); if (!c || mode !== 'red') return;
  const ci = $('#redComIn'), keep = ci && { v: ci.value, f: document.activeElement === ci };
  c.innerHTML = redHtml(); redPinta(c); redEnlaza(); redBadge();
  const nc = $('#redComIn'); if (keep && nc) { nc.value = keep.v; if (keep.f) nc.focus(); }
}

function redEnlaza() {
  const c = $('#redApp'), on = (s, f) => c.querySelectorAll(s).forEach(b => b.onclick = f);
  on('#redEntrar', () => $('#loginDlg').showModal());
  on('#redReint', () => { RED.err = ''; redShow(); });
  on('[data-rv]', e => { const v = e.currentTarget.dataset.rv; RED.pila.length = 0;
    if (v === 'yo') { RED.v = 'perfil'; RED.perfil = null; redDibuja(); return redAbrePerfil(redUid(), true); }
    if (v === 'retos') return redAbreRetos();
    if (v === 'avisos') { RED.v = v; return redCargaAvisos(); }
    if (v === 'chat') { RED.v = v; redDibuja(); return mjCarga(); }
    RED.v = v; if (v === 'buscar') { RED.res = null; redBusca(); } if (v === 'feed') redCargaFeed(); redDibuja();
    if (v === 'buscar') $('#redQ')?.focus(); });
  on('[data-rback]', () => history.state?.red ? history.back() : redAtras());
  on('[data-rp]', e => redAbrePerfil(e.currentTarget.dataset.rp));
  on('[data-rpost]', e => { const p = RED.perfil, x = p.posts[+e.currentTarget.dataset.rpost];
    x.autor ??= { uid: p.uid, usuario: p.usuario, nombre: p.nombre, foto: p.foto, publico: p.publico }; redAbrePost(x); });
  on('[data-rc]', e => { const id = e.currentTarget.dataset.rc;
    if (RED.v === 'post' && RED.post?.id === id) return $('#redComIn')?.focus();
    const x = redPostsDe(id)[0]; if (x) redAbrePost(x); });
  on('#redComOk', redEnviaCom);
  on('[data-rcdel]', async e => { const id = e.currentTarget.dataset.rcdel; if (!await pregunta(T('¿Borrar este comentario?'))) return;
    try { await redRpc('red_borrar_comentario', { id }); RED.coms = (RED.coms || []).filter(c => c.id !== id);
      const n = Math.max(0, (+RED.post?.comentarios || 0) - 1); redPostsDe(RED.post?.id).forEach(x => x.comentarios = n); redDibuja(); }
    catch (er) { alert(T(er.message)); } });
  on('[data-ra]', async e => { const a = RED.avisos?.[+e.currentTarget.dataset.ra]; if (!a) return;
    if (a.k === 'like_post' || a.k === 'comentario') {
      try { const x = await redRpc('red_post', { id: a.obj }); if (!x) return alert(T('Esta foto ya no está disponible.')); redAbrePost(x); } catch (er) { alert(T(er.message)); } }
    else if (a.k === 'solicitud') redAbreSolic();
    else if (a.k === 'reto') { RED.pila.length = 0; redAbreRetos(); }
    else if (a.quien) redAbrePerfil(a.quien.uid); });
  on('#redRkEd', () => redIr('editar'));
  on('#redRtNuevo', async () => { redIr('nuevoReto', { amigos: null }); const me = redUid();
    try { const [a, b] = await Promise.all([redRpc('red_lista', { o: me, cual: 'seguidos' }), redRpc('red_lista', { o: me, cual: 'seguidores' })]);
      const m = new Map(); [...a, ...b].forEach(p => m.set(p.uid, p)); RED.amigos = [...m.values()].sort((x, y) => x.nombre.localeCompare(y.nombre)); }
    catch { RED.amigos = []; } if (RED.v === 'nuevoReto') redDibuja(); });
  on('#redRtOk', async e => { const b = e.currentTarget, inv = [...c.querySelectorAll('[data-ram]')].filter(x => x.checked).map(x => x.dataset.ram), msg = c.querySelector('#redRtMsg');
    if (!inv.length) return msg.textContent = T('Elige al menos a una persona.');
    b.disabled = true; msg.textContent = T('Creando el reto…');
    try { await redRpc('red_reto_crear', { k: c.querySelector('#redRtK').value, dias: +c.querySelector('#redRtD').value, invitados: inv });
      if (typeof sonido === 'function') sonido('guardado'); RED.retos = null; history.state?.red ? history.back() : redAtras(); redCargaRetos(); }
    catch (er) { b.disabled = false; msg.textContent = T(er.message); } });
  on('[data-rtsi],[data-rtno]', async e => { const b = e.currentTarget, si = 'rtsi' in b.dataset;
    try { await redRpc('red_reto_responder', { r: b.dataset.rtsi || b.dataset.rtno, si }); if (si && typeof sonido === 'function') sonido('guardado'); redCargaRetos(); } catch (er) { alert(T(er.message)); } });
  on('[data-rtsal]', async e => { const b = e.currentTarget, r = RED.retos?.find(x => x.id === b.dataset.rtsal);
    if (!await pregunta(T(b.dataset.mio ? (r?.activo ? '¿Cancelar el reto para todos?' : '¿Borrar el reto para todos?') : '¿Salir del reto?'))) return;
    try { await redRpc('red_reto_salir', { r: b.dataset.rtsal }); redCargaRetos(); } catch (er) { alert(T(er.message)); } });
  on('[data-rlist]', async e => { const cual = e.currentTarget.dataset.rlist, p = RED.perfil;
    redIr('lista', { lista: { t: `<span>${cual === 'seguidos' ? 'Siguiendo' : 'Seguidores'}</span>${p.propio ? '' : ' · ' + esc(p.nombre)}`, xs: null, n: +p[cual] || 0 } });
    try { RED.lista.xs = await redRpc('red_lista', { o: p.uid, cual }); } catch { RED.lista.xs = []; } redDibuja(); });
  on('[data-rl]', async e => { const b = e.currentTarget, id = b.dataset.rl, si = !b.classList.contains('on');
    b.classList.toggle('on', si); b.setAttribute('aria-pressed', si); const s = b.querySelector('span'); s.textContent = +s.textContent + (si ? 1 : -1);
    if (si && typeof sonido === 'function') sonido('guardado');
    b.classList.remove('pum'); if (si) { void b.offsetWidth; b.classList.add('pum'); if (typeof estalla === 'function') estalla(b, 'cor'); }
    try { const n = await redRpc('red_like', { tipo: 'post', objetivo: id, si }); s.textContent = n;
      [RED.post, ...(RED.feed || []), ...(RED.perfil?.posts || [])].filter(x => x?.id === id).forEach(x => { x.yo = si; x.likes = n; }); }
    catch (er) { b.classList.toggle('on', !si); s.textContent = +s.textContent + (si ? -1 : 1); alert(T(er.message)); } });
  on('[data-rdel]', async e => { if (!await pregunta(T('¿Borrar esta foto?'))) return;
    try { const f = await redRpc('red_borrar_post', { id: e.currentTarget.dataset.rdel }); await redBorraFotos([f]);
      RED.feed = RED.feed?.filter(x => x.foto !== f) ?? null; if (RED.perfil?.posts) { RED.perfil.posts = RED.perfil.posts.filter(x => x.foto !== f); RED.perfil.publicaciones--; }
      if (RED.v === 'post') history.state?.red ? history.back() : redAtras(); else redDibuja(); }
    catch (er) { alert(T(er.message)); } });
  on('[data-rden]', e => redDenuncia(...e.currentTarget.dataset.rden.split(':')));
  on('#redMasFeed', () => redCargaFeed(true));
  on('#redEditar', () => redIr('editar'));
  on('#redCancela', () => history.state?.red ? history.back() : redAtras());
  on('#redSol', redAbreSolic);
  on('[data-racep],[data-rrech]', async e => { const b = e.currentTarget, si = 'racep' in b.dataset, uid = b.dataset.racep || b.dataset.rrech;
    try { await redRpc('red_responder', { o: uid, si }); RED.sol = RED.sol.filter(p => p.uid !== uid); RED.yo.solicitudes = RED.sol.length; redDibuja(); } catch (er) { alert(T(er.message)); } });
  on('#redSeguir', async e => { const p = RED.perfil, bt = e.currentTarget;
    if (p.sigo !== 'no' && !await pregunta(T(p.sigo === 'si' ? '¿Dejar de seguir?' : '¿Cancelar la solicitud?'))) return;
    try { p.sigo = await redRpc('red_seguir', { o: p.uid, si: p.sigo === 'no' }); if (p.sigo !== 'no' && typeof estalla === 'function') estalla(bt, 'seg'); redAbrePerfil(p.uid, true); if (p.sigo === 'si' && typeof sonido === 'function') sonido('guardado'); } catch (er) { alert(T(er.message)); } });
  on('#redLikeP', async e => { const p = RED.perfil, si = !p.yo_like;
    try { p.likes = await redRpc('red_like', { tipo: 'perfil', objetivo: p.uid, si }); p.yo_like = si; redDibuja(); if (si && typeof sonido === 'function') sonido('guardado');
      if (si) { const b = $('#redLikeP'); b?.classList.add('pum'); if (typeof estalla === 'function') estalla(b, 'cor'); } } catch (er) { alert(T(er.message)); } });
  on('#redMas', () => redOpciones());
  on('#redDesbloq', async () => { try { await redRpc('red_bloquear', { o: RED.perfil.uid, si: false }); redAbrePerfil(RED.perfil.uid, true); } catch (er) { alert(T(er.message)); } });
  const sube = c.querySelector('#redSubeIn'); if (sube) sube.onchange = () => redPublica(sube.files[0]);
  const ci = c.querySelector('#redComIn'); if (ci) ci.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); redEnviaCom(); } };
  const rk = c.querySelector('#redRkK'); if (rk) rk.onchange = () => { RED.rkK = rk.value; localStorage.setItem('saltolab_redrk', rk.value); RED.rk = null; redDibuja(); redCargaRk(); };
  const q = c.querySelector('#redQ'); if (q) q.oninput = () => { RED.q = q.value.trim(); clearTimeout(redBusca.t); redBusca.t = setTimeout(redBusca, 300); };
  if (c.querySelector('#redGuarda')) redEnlazaEditor(c);
  if (typeof mjEnlaza === 'function') mjEnlaza(c);
}

async function redAbreSolic() { redIr('solic', { sol: null }); try { RED.sol = await redRpc('red_solicitudes'); } catch { RED.sol = []; } redDibuja(); }
// la misma foto puede estar en el inicio, en un perfil y abierta: se actualizan todas
const redPostsDe = id => [...new Set([RED.post, ...(RED.feed || []), ...(RED.perfil?.posts || [])])].filter(x => x && x.id === id);
function redAbrePost(x) { redIr('post', { post: x, coms: null }); redCargaComs(); }
async function redCargaComs() {
  const p = RED.post; if (!p) return;
  try { const cs = await redRpc('red_comentarios', { p: p.id }); if (RED.post !== p) return; RED.coms = cs; redPostsDe(p.id).forEach(x => x.comentarios = cs.length); }
  catch { if (RED.post === p) RED.coms = []; }
  if (RED.v === 'post' && RED.post === p) redDibuja();
}
async function redEnviaCom() {
  const i = $('#redComIn'), b = $('#redComOk'), t = i?.value.trim(), p = RED.post; if (!t || !p || b.disabled) return;
  b.disabled = true;
  try { const c = await redRpc('red_comentar', { p: p.id, texto: t }); RED.coms = [...(RED.coms || []), c];
    const n = (+p.comentarios || 0) + 1; redPostsDe(p.id).forEach(x => x.comentarios = n); i.value = '';
    if (typeof sonido === 'function') sonido('guardado'); redDibuja(); }
  catch (e) { b.disabled = false; alert(T(e.message)); }
}
async function redCargaAvisos() {
  RED.avVisto = RED.yo?.avisos_visto ?? null; RED.avisos = null; redDibuja();
  try { RED.avisos = await redRpc('red_avisos'); } catch { RED.avisos = []; }
  if (RED.yo) { RED.yo.avisos = 0; RED.yo.avisos_visto = new Date().toISOString(); redRpc('red_avisos_visto').catch(() => {}); }
  if (RED.v === 'avisos') redDibuja(); else redBadge();
}
function redAbreRetos() {
  Object.assign(RED, { v: 'retos', rk: null, retos: null }); redDibuja();
  redActualizaMarcas().finally(redCargaRk); redCargaRetos();
}
async function redCargaRk() {
  const k = RED.rkK;
  try { const r = await redRpc('red_ranking', { k }); if (k !== RED.rkK) return; RED.rk = r; } catch { RED.rk = []; }
  if (RED.v === 'retos') redDibuja();
}
async function redCargaRetos() {
  try { RED.retos = await redRpc('red_retos'); if (await redRetosSync()) RED.retos = await redRpc('red_retos'); } catch { RED.retos ??= []; }
  if (RED.v === 'retos') redDibuja();
}
// manda tu mejor marca desde que empezó cada reto activo; devuelve true si cambió algo
async function redRetosSync() {
  if (!RED.retos || !redYoAth()) return false; let cambio = false;
  for (const r of RED.retos) {
    if (!r.dentro || !r.activo) continue;
    const v = redValor(r.k, Date.parse(r.inicio), Date.parse(r.fin)), m = r.gente?.find(g => g.yo)?.v, mio = m == null ? null : +m;
    if (v != null && v !== mio) { try { await redRpc('red_reto_marca', { r: r.id, v }); cambio = true; } catch {} }
  }
  return cambio;
}
// después de guardar un salto o un sprint (lo llama persist en app.js)
function redRetosTras() {
  clearTimeout(redRetosTras.t);
  redRetosTras.t = setTimeout(async () => {
    if (!auth() || !RED.yo || !redYoAth()) return;
    await redActualizaMarcas();
    try { RED.retos ??= await redRpc('red_retos'); if (await redRetosSync()) { RED.retos = await redRpc('red_retos'); if (mode === 'red' && RED.v === 'retos') redDibuja(); } } catch {}
  }, 4000);
}
// número de avisos nuevos: en la pestaña Avisos, en «Comunidad» del menú y un punto en el botón del menú
function redBadge() {
  const ms = +(RED.yo?.mensajes || 0), n = +(RED.yo?.avisos || 0) + ms;
  const pon = (el, n) => { const txt = n > 99 ? '99+' : String(n); if (!el) return; const box = el.querySelector('.redTi') || el; let s = box.querySelector(':scope > .redN');
    if (n) { if (!s) { s = Object.assign(document.createElement('span'), { className: 'redN' }); box.append(s); } s.textContent = txt; } else s?.remove(); };
  pon($('#meMRed'), n); pon($('#redApp [data-rv="avisos"]'), n - ms); pon($('#redApp [data-rv="chat"]'), ms); pon($('#fabRed'), n);
  $('#meBtn')?.classList.toggle('redPunto', n > 0);
}

async function redOpciones() {
  const p = RED.perfil, o = await elegir('¿Qué quieres hacer?', [['1', 'Bloquear a esta persona (no podrá verte ni seguirte)'], ['2', 'Denunciar este perfil'],
    ...(p.me_sigue ? [['3', 'Quitarla de tus seguidores']] : [])]);
  if (o === '1') { if (!await pregunta(T('¿Bloquear? Dejaréis de seguiros y no podrá ver tu perfil.'))) return;
    redRpc('red_bloquear', { o: p.uid, si: true }).then(() => redAbrePerfil(p.uid, true)).catch(e => alert(T(e.message))); }
  else if (o === '2') redDenuncia('perfil', p.uid);
  else if (o === '3' && p.me_sigue) redRpc('red_responder', { o: p.uid, si: false }).then(() => redAbrePerfil(p.uid, true)).catch(e => alert(T(e.message)));
}
async function redDenuncia(tipo, id) {
  const m = await pedir('¿Qué pasa? Por ejemplo: foto inapropiada, acoso, suplantación, spam.'); if (m == null) return;
  try { await redRpc('red_denunciar', { tipo, objetivo: id, motivo: m }); alert(T('Gracias. Revisaremos la denuncia.')); } catch (e) { alert(T(e.message)); }
}
async function redPublica(file) {
  if (!file) return;
  const texto = await pedir('Escribe un texto para la foto (opcional):', ''); if (texto === null) return;
  const st = $('#redApp .redFeedTop, #redApp .row'); st?.insertAdjacentHTML('afterend', `<p class="mut" id="redSubiendo">${T('Subiendo la foto…')}</p>`);
  let ruta;
  try { ruta = await redSube(file); const x = await redRpc('red_publicar', { foto: ruta, texto });
    RED.feed = [{ ...x, autor: { uid: RED.yo.uid, usuario: RED.yo.usuario, nombre: RED.yo.nombre, foto: RED.yo.foto, publico: RED.yo.publico } }, ...(RED.feed || [])];
    if (RED.perfil?.propio) { RED.perfil.posts = [x, ...(RED.perfil.posts || [])]; RED.perfil.publicaciones++; }
    if (typeof sonido === 'function') sonido('guardado'); redDibuja(); }
  catch (e) { if (ruta) redBorraFotos([ruta]); $('#redSubiendo')?.remove(); alert(T('No se pudo subir la foto: ') + e.message); }
}

function redEnlazaEditor(c) {
  let foto = RED.yo?.foto ?? null, nueva = null;
  const msg = t => c.querySelector('#redEdMsg').textContent = T(t);
  const edad = () => c.querySelector('[name="redEdad"]:checked')?.value;
  const usr = c.querySelector('#redUsr'), sug = usr.value;
  c.querySelectorAll('[name="redEdad"]').forEach(r => r.onchange = () => {
    c.querySelector('#redMenorBusca').classList.toggle('hide', edad() !== 'no');
    if (edad() === 'no' && !RED.yo && usr.value === sug) usr.value = '';   // el usuario sugerido sale del correo: un menor elige otro
    if (edad() === 'no' && !RED.yo) { c.querySelector('[name="redVis"][value="priv"]').checked = true; c.querySelector('#redMenorNota').textContent = T('Como tienes menos de 18 años, tu perfil empieza siendo privado. Puedes cambiarlo más adelante.'); } });
  c.querySelector('#redAvIn').onchange = async e => { const f = e.target.files[0]; if (!f) return; msg('Preparando la foto…');
    try { nueva = await redSube(f, true); if (foto !== RED.yo?.foto) redBorraFotos([foto]); foto = nueva; const av = c.querySelector('.redEdFoto .redAv');
      av.innerHTML = `<img alt="" data-rf="${esc(foto)}"><i></i>`; redPinta(av); msg(''); } catch (er) { msg('No se pudo subir la foto: ' + er.message); } };
  const q = c.querySelector('#redAvDel'); if (q) q.onclick = () => { foto = null; c.querySelector('.redEdFoto .redAv').innerHTML = `<i>${redIni(c.querySelector('#redNom').value)}</i>`; };
  c.querySelector('#redGuarda').onclick = async () => {
    const usuario = c.querySelector('#redUsr').value.trim().toLowerCase(), nombre = c.querySelector('#redNom').value.trim();
    if (!/^[a-z0-9_.]{3,20}$/.test(usuario)) return msg('El usuario debe tener de 3 a 20 letras, números, punto o guion bajo.');
    if (!nombre) return msg('Escribe tu nombre.');
    if (!edad()) return msg('Responde si tienes 18 años o más.');
    const sel = [...c.querySelectorAll('[data-rst]')].filter(x => x.checked).map(x => x.dataset.rst);
    if (c.querySelector('[data-rst]')) localStorage.setItem('saltolab_redst', JSON.stringify(sel));
    const viejo = RED.yo?.foto, b = c.querySelector('#redGuarda'); b.disabled = true; msg('Guardando…');
    try {
      RED.yo = await redRpc('red_guardar', { p: { usuario, nombre, deporte: c.querySelector('#redDep').value, bio: c.querySelector('#redBio').value,
        foto, menor: edad() === 'no', publico: c.querySelector('[name="redVis"]:checked').value === 'pub', stats: redStats(sel), marcas: redMarcasNum(sel) } });
      if (viejo && viejo !== foto) redBorraFotos([viejo]);
      RED.pila.length = 0; RED.v = 'perfil'; RED.perfil = null; redDibuja(); redAbrePerfil(RED.yo.uid, true);
    } catch (er) { b.disabled = false; msg(er.message); }
  };
  const del = c.querySelector('#redBorrar'); if (del) del.onclick = async () => {
    if (!await pregunta(T('¿Borrar tu perfil de la comunidad? Se borran tus fotos, me gusta y seguidores. Tus datos de entrenamiento no se tocan.'))) return;
    try { await redBorraTodo(); RED.pila.length = 0; RED.v = 'feed'; RED.feed = null; redDibuja(); } catch (er) { msg(er.message); } };
}
async function redBorraTodo() {   // también se usa al borrar la cuenta
  if (!auth()) return;
  const fotos = await redRpc('red_borrar_perfil'); await redBorraFotos(fotos); RED.yo = null; RED.perfil = null;
}

// al entrar o salir de la cuenta se vuelve a empezar
const RED_CERO = () => ({ yo: undefined, err: '', feed: null, perfil: null, pila: [], v: 'feed', coms: null, avisos: null, rk: null, retos: null, amigos: null });
const redMjCero = () => { if (typeof CHM === 'object') { Object.assign(CHM, { L: null, A: null, borrador: {} }); if ($('#mjDlg[open]')) $('#mjDlg').close(); CHD.n = null; CHD.L = []; } };   // al cambiar de cuenta no queda nada de la anterior
addEventListener('storage', e => { if (e.key === 'saltolab_auth') { Object.assign(RED, RED_CERO()); redMjCero(); redBadge(); } });
let redUltAuth = auth()?.email;
setInterval(() => { const a = auth()?.email; if (a !== redUltAuth) { redUltAuth = a; Object.assign(RED, RED_CERO()); redMjCero(); redBadge(); if (mode === 'red') redShow(); else setTimeout(redMiraAvisos, 2000); } }, 1500);
// al abrir la app se mira en silencio si hay avisos nuevos, y luego cada 3 minutos mientras está a la vista
async function redMiraAvisos() {
  if (!auth() || document.visibilityState === 'hidden') return;
  try { const y = await redRpc('red_yo'); if (!auth()) return;
    if (RED.yo === undefined) { RED.yo = y; if (y) redActualizaMarcas(); }
    else if (y && RED.yo) { RED.yo.avisos = y.avisos; RED.yo.solicitudes = y.solicitudes; RED.yo.mensajes = y.mensajes; RED.yo.chat_estado = y.chat_estado; }
    redBadge(); } catch {}
}
setTimeout(redMiraAvisos, 3000); setInterval(() => RED.yo && redMiraAvisos(), 180000);

// ---------- compartir un salto: una tarjeta de 1080×1080 dibujada en el teléfono y publicada como foto ----------
const RED_TIPOS = { CMJ: 'CMJ', SJ: 'Squat jump', DJ: 'Drop jump', ATQ: 'Salto de ataque', BLQ: 'Salto de bloqueo' };
const redCompartidos = new Set();   // saltos ya publicados en esta sesión
function redPuedeCompartir(j) {   // solo tus propios saltos, nunca los de un atleta que entrenas
  if (!j || !RED_TIPOS[j.type] || !(j.h > 0)) return false;
  const s = typeof selfAth === 'function' && selfAth();
  return s ? j.athlete === s.id : perf === 'atleta';
}
function redSaltoPrevios(j) {   // los saltos anteriores del mismo tipo y carga, del más viejo al más nuevo
  return db.jumps.filter(x => x.id !== j.id && x.athlete === j.athlete && x.type === j.type && Math.abs((x.load || 0) - (j.load || 0)) < 0.01 && x.date < j.date && x.h > 0)
    .sort((a, b) => a.date < b.date ? -1 : 1).map(x => x.h);
}
async function redTarjetaSalto(j) {
  const W = 1080, c = document.createElement('canvas'); c.width = c.height = W;
  const g = c.getContext('2d'), F = '"Space Grotesk", Inter, system-ui, sans-serif', I = 'Inter, system-ui, sans-serif';
  await Promise.all([`700 280px ${F}`, `600 40px ${F}`, `500 40px ${I}`].map(f => document.fonts?.load(f).catch(() => {})));
  const P = redSaltoPrevios(j), best = P.length ? Math.max(...P) : NaN, last = P.at(-1), pr = P.length > 0 && j.h > best;
  // fondo oscuro con brillo verde y una rejilla fina
  g.fillStyle = '#070b0b'; g.fillRect(0, 0, W, W);
  const glow = (x, y, r, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); };
  glow(900, 140, 720, 'rgba(115,226,167,.30)'); glow(80, 1040, 620, 'rgba(103,212,240,.13)');
  g.strokeStyle = 'rgba(115,226,167,.06)'; g.lineWidth = 2;
  for (let x = 60; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, W); g.moveTo(0, x); g.lineTo(W, x); g.stroke(); }
  const txt = (s, x, y, font, col, al = 'left', ls = '0px') => { g.font = font; g.fillStyle = col; g.textAlign = al; if ('letterSpacing' in g) g.letterSpacing = ls; g.fillText(s, x, y); if ('letterSpacing' in g) g.letterSpacing = '0px'; return g.measureText(s).width; };
  // cabecera: marca y fecha
  txt('ÍMPETU', 72, 118, `700 40px ${F}`, '#73e2a7', 'left', '10px');
  const loc = { en: 'en-US', pt: 'pt-BR' }[typeof LANG === 'string' ? LANG : ''] || 'es-CO';
  txt(new Date(j.date).toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' }), W - 72, 118, `500 32px ${I}`, '#8fa39a', 'right');
  // tipo de salto y número grande
  txt(T(RED_TIPOS[j.type]) + (j.load > 0 ? ` · +${fx(j.load, 0, 'kg')}` : ''), 72, 300, `600 48px ${I}`, 'rgba(243,247,245,.85)');
  const num = fx(j.h, 1), gr = g.createLinearGradient(0, 330, 0, 590); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#73e2a7');
  g.save(); g.shadowColor = 'rgba(115,226,167,.45)'; g.shadowBlur = 40;
  const w = txt(num, 60, 580, `700 280px ${F}`, gr); g.restore();
  txt('cm', 60 + w + 24, 580, `600 88px ${F}`, '#8fa39a');
  // etiqueta: marca personal, frente a la anterior o primera medición
  const pill = (s, fg, bg) => { g.font = `600 36px ${I}`; const pw = g.measureText(s).width + 56, x = 72, y = 630, h = 68;
    g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(x, y, pw, h, 34) : g.rect(x, y, pw, h); g.fill();
    g.strokeStyle = fg; g.globalAlpha = .45; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; txt(s, x + 28, y + 46, `600 36px ${I}`, fg); };
  // en una tarjeta para compartir no se muestra una bajada: si no mejora, se muestra la mejor marca
  const sube = P.length > 0 && !pr && j.h - last >= 0.05;
  if (pr) pill(T('¡Nueva marca personal!'), '#ffd166', 'rgba(255,209,102,.13)');
  else if (sube) pill(`+${fx(j.h - last, 1, 'cm')} ${T('frente a la anterior')}`, '#73e2a7', 'rgba(115,226,167,.12)');
  else if (P.length) pill(`${T('Tu mejor marca')}: ${fx(best, 1, 'cm')}`, '#67d4f0', 'rgba(103,212,240,.12)');
  else pill(T('Primera medición'), '#67d4f0', 'rgba(103,212,240,.12)');
  // datos del salto
  const cells = [[T('Tiempo de vuelo'), j.ft > 0 ? fx(j.ft, 0, 'ms') : null], j.type === 'DJ' ? [T('Tiempo de contacto'), j.ct > 0 ? fx(j.ct, 0, 'ms') : null] : [T('Potencia'), j.pw > 0 ? fx(j.pw, 0, 'W') : null],
    j.type === 'DJ' ? ['RSI', j.rsi > 0 ? fx(j.rsi, 2) : null] : pr ? [T('Mejor anterior'), fx(best, 1, 'cm')] : [T('Tu mejor marca'), sube ? fx(best, 1, 'cm') : null]].filter(x => x[1]);
  cells.forEach(([l, v], i) => { const x = 72 + i * 320; txt(l, x, 780, `500 28px ${I}`, '#8fa39a'); txt(v, x, 838, `600 50px ${F}`, '#f3f7f5'); });
  // línea de las últimas mediciones
  const S = [...P.slice(-9), j.h];
  if (S.length >= 3) {
    txt(T('Últimas mediciones'), 72, 900, `500 26px ${I}`, '#8fa39a');
    const lo = Math.min(...S), r = Math.max(...S) - lo || 1, X = i => 80 + i * (W - 160) / (S.length - 1), Y = v => 1000 - (v - lo) / r * 70;
    g.save(); g.strokeStyle = '#73e2a7'; g.lineWidth = 6; g.lineJoin = g.lineCap = 'round'; g.shadowColor = 'rgba(115,226,167,.7)'; g.shadowBlur = 18;
    g.beginPath(); S.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))); g.stroke(); g.restore();
    g.fillStyle = '#73e2a7'; g.beginPath(); g.arc(X(S.length - 1), Y(j.h), 13, 0, 7); g.fill();
    g.strokeStyle = '#070b0b'; g.lineWidth = 5; g.stroke();
  }
  // pie: usuario y firma
  if (RED.yo?.usuario) txt('@' + RED.yo.usuario, 72, 1050, `500 28px ${I}`, '#8fa39a');
  txt(T('Medido con Ímpetu'), W - 72, 1050, `500 28px ${I}`, 'rgba(143,163,154,.75)', 'right');
  const blob = (t, q) => new Promise(ok => c.toBlob(ok, t, q));
  let b = await blob('image/webp', 0.9); if (!b || b.type !== 'image/webp') b = await blob('image/jpeg', 0.9);
  return { b, pr };
}
async function redCompartirSalto(j) {
  if (!auth()) return alert(T('Inicia sesión para compartir en la Comunidad.'));
  if (redCompartidos.has(j.id)) return alert(T('Ya compartiste este salto.'));
  if (RED.yo === undefined) await redCargaYo();
  if (RED.err) return alert(T(RED.err));
  if (!RED.yo) { if (await pregunta(T('Primero crea tu perfil en la Comunidad. ¿Lo creas ahora?'))) vIr('red'); return; }
  let d = $('#redShDlg');
  if (!d) { document.body.insertAdjacentHTML('beforeend', `<dialog id="redShDlg"><h3>Compartir en la Comunidad</h3><img id="redShImg" alt="Tarjeta del salto">
    <label>Texto (opcional)<textarea id="redShTx" maxlength="500" rows="2"></textarea></label><p class="mut" id="redShMsg"></p>
    <div class="row" id="redShBtns"><button id="redShNo">Cancelar</button><button id="redShOk" class="mark set" style="flex:1">Publicar</button></div></dialog>`); d = $('#redShDlg'); }
  const img = $('#redShImg'), msg = $('#redShMsg'), ok = $('#redShOk'), no = $('#redShNo');
  img.removeAttribute('src'); msg.textContent = T('Preparando la tarjeta…'); ok.disabled = true; ok.textContent = T('Publicar'); no.textContent = T('Cancelar');
  d.showModal();
  let card;
  try { card = await redTarjetaSalto(j); } catch (e) { msg.textContent = T('No se pudo preparar la tarjeta: ') + e.message; return; }
  const url = URL.createObjectURL(card.b); img.src = url; d.onclose = () => URL.revokeObjectURL(url);
  $('#redShTx').value = `${T(card.pr ? '¡Nueva marca personal!' : 'Mi salto de hoy')} · ${T(RED_TIPOS[j.type])} ${fx(j.h, 1, 'cm')}`;
  msg.textContent = T(RED.yo.publico ? 'Tu perfil es público: lo puede ver cualquiera con cuenta en Ímpetu.' : 'Lo verán las personas que te siguen.');
  ok.disabled = false;
  no.onclick = () => d.close();
  ok.onclick = async () => {
    ok.disabled = true; msg.textContent = T('Publicando…'); let ruta;
    try { ruta = await redSube(card.b); const x = await redRpc('red_publicar', { foto: ruta, texto: $('#redShTx').value });
      redCompartidos.add(j.id);
      if (RED.feed) RED.feed = [{ ...x, autor: { uid: RED.yo.uid, usuario: RED.yo.usuario, nombre: RED.yo.nombre, foto: RED.yo.foto, publico: RED.yo.publico } }, ...RED.feed];
      if (RED.perfil?.propio) { RED.perfil.posts = [x, ...(RED.perfil.posts || [])]; RED.perfil.publicaciones++; }
      if (typeof sonido === 'function') sonido('guardado');
      msg.textContent = T('Publicado en la Comunidad.'); no.textContent = T('Cerrar'); ok.textContent = T('Ver en la Comunidad'); ok.disabled = false;
      ok.onclick = () => { d.close(); Object.assign(RED, { v: 'feed', pila: [] }); vIr('red'); };
      const b = $('#jShare'); if (b) { b.disabled = true; b.lastChild.textContent = ' ' + T('Compartido'); }
    } catch (e) { if (ruta) redBorraFotos([ruta]); ok.disabled = false; msg.textContent = T('No se pudo publicar: ') + e.message; }
  };
}
