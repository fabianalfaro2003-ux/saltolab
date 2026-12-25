// ---------- Mudanza de dirección: de GitHub Pages a la dirección nueva (Cloudflare) ----------
// Lo que la app guarda en el teléfono (localStorage e IndexedDB) pertenece a la dirección donde se abrió: al cambiar de
// dirección no pasa solo. Aquí está todo lo del cambio: qué dirección llevan los enlaces, a dónde van los enlaces viejos y
// el archivo que lleva los datos de una dirección a la otra.
// Se enciende poniendo la dirección nueva, con https y barra final, en MUD.nueva. Vacía = apagada: la app sigue igual que siempre.
// Va antes de app.js: solo usa sus funciones al tocar los botones o cuando la página ya cargó.
const MUD = { nueva: location.host === 'raw.githack.com' ? 'https://rawcdn.githack.com/fabianalfaro2003-ux/saltolab/' + (location.pathname.split('/')[3] || '') + '/index.html' : location.origin + location.pathname, github: 'https://fabianalfaro2003-ux.github.io/saltolab/' };
const mudL = (...a) => a[{ es: 0, en: 1, pt: 2 }[typeof LANG === 'string' ? LANG : 'es'] ?? 0];
// dirección vieja: GitHub, o la de prueba *.pages.dev si después se pone un dominio propio
const mudVieja = () => !!MUD.nueva && location.host !== new URL(MUD.nueva).host && /(^|\.)(github\.io|pages\.dev|raw\.githack\.com)$/.test(location.hostname);
// dirección para los enlaces que se comparten (invitaciones y enlace del atleta). La app de Android abre los archivos desde
// https://localhost, que en otro teléfono no lleva a ninguna parte.
const appUrl = () => mudVieja() || location.hostname === 'localhost' ? MUD.nueva || MUD.github : location.origin + location.pathname;
// quien llega a la dirección vieja sin nada guardado pasa directo a la nueva, con su invitación. Las llaves de una sesión nunca se reenvían.
// «Sin nada» es de verdad nada: hay datos (psicología, Mi cuerpo, cuestionario de salud…) que se guardan aparte de los atletas.
const mudUsada = () => Object.keys(localStorage).some(k => /^saltolab/.test(k) && !/^saltolab_(lang|tema|err|logros|dev|rcOff|rcVisto|ctaNo|masSig|tourI)$/.test(k));
if (mudVieja() && !mudUsada() && !/access_token|error_description/.test(location.hash))
  location.replace(MUD.nueva + location.search + location.hash);
if (/[?&]coach/.test(location.search)) { localStorage.setItem('saltolab_perfil', 'coach'); localStorage.setItem('saltolab_rcOff', '1'); }   // SOLO vista previa
const mudPide = /[?&]go=mudanza\b/.test(location.search);

// ---------- el archivo con todo lo de este teléfono ----------
// La copia de seguridad normal lleva atletas y registros. Este lleva además rutas GPS, fotos, ajustes y lo que solo vive en el teléfono.
// No se llevan: la sesión de la cuenta (hay que entrar de nuevo), los avisos (son de cada dirección) y el registro de errores.
const MUD_NO = new Set(['auth', 'acck', 'push', 'masSig', 'err'].map(k => 'saltolab_' + k));
const MUD_BD = { 'impetu': 'trk', 'impetu-cuerpo': 'f' };   // rutas GPS y fotos de nutrición; fotos de Mi cuerpo
const MUD_EQ = ['team', 'ro', 'rol', 'cid', 'chead', 'cgrps', 'cname'];
function mudBd(nombre, modo, f) {
  const st = MUD_BD[nombre];
  return new Promise((ok, ko) => { const r = indexedDB.open(nombre, 1); r.onupgradeneeded = () => r.result.createObjectStore(st); r.onerror = () => ko(r.error);
    r.onsuccess = () => { const d = r.result, t = d.transaction(st, modo), q = f(t.objectStore(st)); t.oncomplete = () => { d.close(); ok(q.map(x => x.result)); }; t.onerror = t.onabort = () => { d.close(); ko(t.error); }; }; });
}
async function mudCopia() {
  cfgScan(); persistLocal();
  const tel = {}, bd = {};
  for (const k of Object.keys(localStorage)) if (/^saltolab_\w+$/.test(k) && !MUD_NO.has(k)) tel[k] = localStorage.getItem(k);
  if (window.indexedDB) for (const n of Object.keys(MUD_BD)) { const [K, V] = await mudBd(n, 'readonly', s => [s.getAllKeys(), s.getAll()]); bd[n] = K.map((k, i) => [k, V[i]]); }
  return { app: 'Ímpetu', v: 1, mudanza: 1, date: new Date().toISOString(), cuenta: !!auth(), data: Object.fromEntries(Object.entries(LISTS).map(([k, g]) => [k, g()])), deleted: db.deleted,
    equipo: Object.fromEntries(MUD_EQ.filter(k => db[k] != null).map(k => [k, db[k]])), tel, bd };
}
// ---------- traerlo a la dirección nueva ----------
const mudLimpio = s => s.replace(/<(?=[a-z!/])/gi, '‹');   // ningún texto del archivo puede traer marcas de HTML
const mudRegs = () => Object.values(LISTS).reduce((n, g) => n + g().length, 0);
async function mudTrae(j) {
  if (j?.app !== 'Ímpetu' || j.mudanza !== 1 || !j.data || typeof j.data !== 'object') throw new Error(mudL('ese archivo no es el de la mudanza', 'that isn’t the moving file', 'esse arquivo não é o da mudança'));
  const E = j.equipo && typeof j.equipo === 'object' ? j.equipo : {}, team = /^[\w-]{8,80}$/.test(E.team ?? '') ? E.team : null;
  if (db.team && team && db.team !== team) throw new Error(mudL('este teléfono ya sincroniza los datos de otro equipo. No se cambió nada', 'this phone already syncs another team’s data. Nothing was changed', 'este celular já sincroniza os dados de outra equipe. Nada foi alterado'));
  // 1) fotos y rutas: es lo que más ocupa, así que si no cabe se sabe antes de tocar lo demás
  let fotos = 0;
  if (window.indexedDB) for (const n of Object.keys(MUD_BD)) {
    const L = (Array.isArray(j.bd?.[n]) ? j.bd[n] : []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[1] != null); if (!L.length) continue;
    const [hay] = await mudBd(n, 'readonly', s => [s.getAllKeys()]), falta = L.filter(x => !hay.includes(x[0]));
    await mudBd(n, 'readwrite', s => falta.map(([k, v]) => s.put(JSON.parse(mudLimpio(JSON.stringify(v))), k))); fotos += L.length; }
  // 2) atletas y registros: por el mismo filtro que lo que llega al sincronizar
  dropUntouchedDefault(); const nuevo = !mudRegs() && !db.team;
  const rows = Object.keys(LISTS).flatMap(k => (Array.isArray(j.data[k]) ? j.data[k] : []).map(x => ({ id: x?.id, kind: k, data: x, u: +x?.u || 1 })));
  merge(rows.concat((Array.isArray(j.deleted) ? j.deleted : []).filter(d => LISTS[d?.kind] && okId(d.id)).map(d => ({ id: d.id, kind: d.kind, deleted: true, u: +d.u || 1 }))));
  const faltan = rows.filter(r => !LISTS[r.kind]().some(x => x.id === r.id) && !db.deleted.some(d => d.id === r.id)).length;
  // 3) lo demás del teléfono: si aquí ya hay algo guardado, eso manda
  for (const [k, v] of Object.entries(j.tel && typeof j.tel === 'object' ? j.tel : {})) {
    if (!/^saltolab_\w{1,40}$/.test(k) || MUD_NO.has(k) || typeof v !== 'string') continue;
    if (k === 'saltolab_cuotas' && localStorage.getItem(k) && typeof mqRestaura === 'function') { try { mqRestaura(JSON.parse(v).L); } catch {} continue; }
    if (nuevo ? !Object.values(CFG_KEYS).includes(k) || !localStorage.getItem(k) : localStorage.getItem(k) == null) localStorage.setItem(k, mudLimpio(v)); }
  // 4) el equipo o el enlace con que sincronizaba, y se vuelve a comparar todo con la nube
  if (team && !db.team) { Object.assign(db, { team, ro: E.ro === true });
    if (Object.hasOwn(C_ROL, E.rol ?? '') && okId(E.cid)) Object.assign(db, { rol: E.rol, cid: E.cid, chead: evS(E.chead, 60), cname: evS(E.cname, 60), cgrps: Array.isArray(E.cgrps) ? E.cgrps.filter(okId) : null }); }
  Object.assign(db, { pushedAt: 0, pulledAt: null });
  localStorage.setItem('saltolab', JSON.stringify(db));   // aquí un «no cabe» sí tiene que verse
  return { regs: rows.length - faltan, faltan, fotos, cuenta: j.cuenta === true };
}

// ---------- pantallas ----------
function mudDlg(html) {
  let d = $('#mudDlg'); if (!d) { d = document.createElement('dialog'); d.id = 'mudDlg'; d.className = 'msgDlg'; d.setAttribute('translate', 'no');
    d.style.cssText = 'background:var(--card);color:var(--tx);border:1px solid var(--line)'; document.body.append(d); }
  d.innerHTML = html + `<div class="row"><button type="button" id="mudNo" style="flex:1">${mudL('Cerrar', 'Close', 'Fechar')}</button></div>`;
  d.querySelector('#mudNo').onclick = () => d.close(); if (!d.open) d.showModal(); return d;
}
// en la dirección vieja: guardar el archivo y pasar a la nueva
function mudSale() {
  const p = (n, t, x) => `<h3 style="margin:16px 0 4px;font-size:15px">${n}. ${t}</h3>${x}`, m = t => `<p class="mut" style="margin:4px 0 0">${t}</p>`;
  const d = mudDlg(`<h2 style="margin-top:0">${mudL('Ímpetu cambió de dirección', 'Ímpetu has a new address', 'O Ímpetu mudou de endereço')}</h2>`
    + m(mudL('Pasa tus datos una vez y sigue en la nueva. Aquí no se borra nada.', 'Bring your data over once and carry on at the new one. Nothing is deleted here.', 'Leve seus dados uma vez e continue no novo. Nada é apagado aqui.'))
    + p(1, mudL('Guarda tus datos', 'Save your data', 'Salve seus dados'), `<div class="row"><button type="button" id="mudGuarda" class="mark set" style="flex:1">${mudL('Guardar mis datos', 'Save my data', 'Salvar meus dados')}</button></div><p id="mudMsg" role="status" style="font-weight:600;margin:6px 0 0"></p>`
      + m(mudL('Es un archivo con todo, también tus fotos y la llave de tu equipo. No se lo pases a nadie.', 'It’s a file with everything, including your photos and your team’s key. Don’t share it with anyone.', 'É um arquivo com tudo, inclusive suas fotos e a chave da sua equipe. Não envie a ninguém.')))
    + p(2, mudL('Abre la dirección nueva', 'Open the new address', 'Abra o novo endereço'), `<div class="row"><a class="btn mark set" id="mudAbre" target="_blank" rel="noopener" style="flex:1;text-align:center;text-decoration:none;padding:12px;border-radius:12px;background:var(--acc);color:#0c1010;font-weight:700">${mudL('Abrir la nueva', 'Open the new one', 'Abrir o novo')}</a></div>`
      + m(mudL('Allí toca «Traer mis datos» y elige el archivo. En iPhone, instálala primero y hazlo desde el icono nuevo.', 'There, tap “Bring my data” and choose the file. On iPhone, install it first and do this from the new icon.', 'Lá, toque em «Trazer meus dados» e escolha o arquivo. No iPhone, instale primeiro e faça isso pelo ícone novo.')))
    + p(3, mudL('Quita la vieja', 'Remove the old one', 'Remova o antigo'), (pushCfg() ? `<div class="row"><button type="button" id="mudAv" style="flex:1">${mudL('Apagar los avisos de esta', 'Turn off this one’s notifications', 'Desligar os avisos deste')}</button></div>` : '')
      + m(mudL('Cuando veas tus datos en la nueva, activa allí los avisos y borra este icono.', 'Once you see your data in the new one, turn notifications on there and delete this icon.', 'Quando vir seus dados no novo, ative lá os avisos e apague este ícone.'))));
  d.querySelector('#mudAbre').href = MUD.nueva + '?go=mudanza';
  d.querySelector('#mudGuarda').onclick = async e => { const b = e.currentTarget, M = d.querySelector('#mudMsg'); b.disabled = true; M.textContent = '…';
    try { const j = await mudCopia(), url = URL.createObjectURL(new Blob([JSON.stringify(j)], { type: 'application/json' })), f = `impetu-mudanza-${dayKey(Date.now())}.json`;
      Object.assign(document.createElement('a'), { href: url, download: f }).click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      M.textContent = mudL(`Archivo guardado: ${f}`, `File saved: ${f}`, `Arquivo salvo: ${f}`); }
    catch (x) { logErr('mudanza: ' + x?.message, x?.stack); M.textContent = mudL('No se pudo guardar: ', 'It couldn’t be saved: ', 'Não deu para salvar: ') + (x?.message ?? x); }
    b.disabled = false; };
  const av = d.querySelector('#mudAv'); if (av) av.onclick = () => { $('#pushOff').click(); av.disabled = true; av.textContent = mudL('Avisos apagados aquí', 'Notifications off here', 'Avisos desligados aqui'); };
}
// en la nueva: elegir el archivo
function mudEntra() {
  const d = mudDlg(`<h2 style="margin-top:0">${mudL('Traer mis datos', 'Bring my data', 'Trazer meus dados')}</h2>`
    + `<p class="mut" style="margin:0">${mudL('Elige el archivo «impetu-mudanza» que guardaste en la dirección anterior. Suele estar en Descargas.', 'Choose the “impetu-mudanza” file you saved at the previous address. It’s usually in Downloads.', 'Escolha o arquivo «impetu-mudanza» que você salvou no endereço anterior. Costuma estar em Downloads.')}</p>`
    + `<div class="row"><button type="button" id="mudElige" class="mark set" style="flex:1">${mudL('Elegir el archivo', 'Choose the file', 'Escolher o arquivo')}</button><input type="file" id="mudF" accept=".json,application/json" class="hide"></div><p id="mudMsg" role="status" style="font-weight:600;margin:6px 0 0"></p>`);
  d.querySelector('#mudElige').onclick = () => d.querySelector('#mudF').click();
  d.querySelector('#mudF').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const b = d.querySelector('#mudElige'), M = d.querySelector('#mudMsg'); b.disabled = true; M.textContent = '…';
    try { await modsCarga(); const r = await mudTrae(JSON.parse(await f.text())); sessionStorage.setItem('mudListo', JSON.stringify(r)); location.reload(); }
    catch (x) { logErr('mudanza: ' + x?.message, x?.stack); b.disabled = false; M.textContent = mudL('No se pudieron traer: ', 'They couldn’t be brought over: ', 'Não deu para trazer: ') + (x instanceof SyntaxError ? mudL('el archivo está incompleto o no es el de la mudanza', 'the file is incomplete or isn’t the moving file', 'o arquivo está incompleto ou não é o da mudança') : x?.name === 'QuotaExceededError' ? mudL('no hay espacio en este teléfono', 'there’s no space on this phone', 'não há espaço neste celular') : x?.message ?? x); } };
}
addEventListener('load', () => {
  if (!MUD.nueva) return;
  if (mudVieja()) { const b = document.createElement('div'); b.id = 'mudV';
    // arriba y sin flotar: abajo la tapan Brinco y el botón +
    b.style.cssText = 'display:flex;align-items:center;gap:10px;justify-content:space-between;margin:10px;padding:10px 12px 10px 16px;border-radius:14px;background:var(--card);border:1px solid var(--acc);font-size:15px'; b.setAttribute('translate', 'no'); b.setAttribute('role', 'status');
    b.innerHTML = `<span>${mudL('Ímpetu cambió de dirección', 'Ímpetu has a new address', 'O Ímpetu mudou de endereço')}</span><button type="button" class="mark set" style="flex:none">${mudL('Pasar mis datos', 'Bring my data', 'Levar meus dados')}</button>`;
    b.querySelector('button').onclick = mudSale; $('header').insertAdjacentElement('afterend', b); return; }
  // en la nueva: la opción queda en la pantalla de entrada y en Copia de seguridad
  const bt = () => Object.assign(document.createElement('button'), { type: 'button', textContent: mudL('Traer mis datos de la dirección anterior', 'Bring my data from the previous address', 'Trazer meus dados do endereço anterior'), onclick: mudEntra });
  for (const s of ['#accSkip', '#bkMsg']) { const b = bt(); b.style.cssText = 'width:100%;margin-top:8px'; b.setAttribute('translate', 'no'); $(s)?.insertAdjacentElement('afterend', b); }
  let r = null; try { r = JSON.parse(sessionStorage.getItem('mudListo')); sessionStorage.removeItem('mudListo'); } catch {}
  if (r) aviso(mudL(`Listo: llegaron ${r.regs} registros${r.fotos ? ` y ${r.fotos} rutas o grupos de fotos` : ''}.`, `Done: ${r.regs} records${r.fotos ? ` and ${r.fotos} routes or photo sets` : ''} arrived.`, `Pronto: chegaram ${r.regs} registros${r.fotos ? ` e ${r.fotos} rotas ou grupos de fotos` : ''}.`)
    + (r.faltan ? ' ' + mudL(`${r.faltan} no se pudieron leer: no borres la app anterior y escríbenos.`, `${r.faltan} couldn’t be read: keep the previous app and write to us.`, `${r.faltan} não puderam ser lidos: não apague o app anterior e escreva para nós.`) : '')
    + (r.cuenta && !auth() ? ' ' + mudL('Ahora entra con tu cuenta.', 'Now sign in to your account.', 'Agora entre com a sua conta.') : ''));
  else if (mudPide) setTimeout(mudEntra, 600);
});
