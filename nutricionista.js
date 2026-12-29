// Ímpetu · «Tu nutricionista» y más productos para el lector de códigos de barras (prefijo nu; textos propios en es/en/pt con nuL).
// 1) Productos: lee mejor Open Food Facts (etiquetas por porción, energía en kJ, nombre en el idioma), guarda en el teléfono los productos
//    que la persona añade con los datos de su etiqueta («Tus productos») y, con cuenta, los comparte en la base de productos de Ímpetu
//    (supabase/productos.sql). Esa base es independiente de Open Food Facts: nunca se copian allí datos de Open Food Facts.
// 2) Nutricionista: el proceso de una consulta de nutrición deportiva para una persona sana: valoración, necesidades según el tipo de día,
//    qué comer alrededor del entrenamiento, reparto de la proteína, frutas y verduras, y revisión de la semana con una prioridad.
//    Lo clínico (enfermedades, embarazo, trastornos de la alimentación, dietas indicadas por un médico) no se ajusta aquí: se manda a un profesional.
//    No se afloja ninguna regla de app.js: sin déficit para menores o sin edad (nNoBaja), y aquí se añade un motivo más (respuestas clínicas).
const nuL = (es, en, pt) => LANG === 'en' ? en : LANG === 'pt' ? pt : es;
const NU = { pie: null, sinSrv: false, abre: {} };

// ---------- lo que se guarda solo en este teléfono ----------
const nuLee = k => { try { const o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } };
const nuGet = () => nuLee('saltolab_nutri');
const nuDe = a => nuGet()[a.id] ?? {};
function nuSet(a, f) { const O = nuGet(), S = O[a.id] ??= {}; f(S); try { localStorage.setItem('saltolab_nutri', JSON.stringify(O)); } catch {} }
const nuProds = () => nuLee('saltolab_prods');
function nuProdGuarda(code, p) {
  const O = nuProds(); O[code] = { ...p, u: Date.now() };
  const K = Object.keys(O); if (K.length > 400) K.sort((x, y) => O[x].u - O[y].u).slice(0, K.length - 400).forEach(k => delete O[k]);
  try { localStorage.setItem('saltolab_prods', JSON.stringify(O)); } catch {}
}

// ======================= productos =======================
const NU_OFF = 'https://world.openfoodfacts.org';
const NU_CAMPOS = 'code,product_name,product_name_es,product_name_en,product_name_pt,generic_name,brands,serving_quantity,serving_size,nutriments,allergens_tags';
const nuNum = v => { if (v == null || v === '') return null; const x = +String(v).replace(',', '.'); return isFinite(x) && x >= 0 ? x : null; };
const nuR1 = x => x == null ? null : Math.round(x * 10) / 10;
// Un producto de Open Food Facts → { n, m, k, p, f, c, s, fi, az, na, tags, ok }. Los valores van por 100 g (o 100 ml).
// Muchas etiquetas de América traen los datos solo por porción: se pasan a 100 g con el tamaño de la porción. Si la energía viene solo en kJ, se convierte;
// si no viene pero están los tres macros, se calcula con 4-4-9 (est = true). ok = false: el producto existe pero sin datos que sirvan.
function nuOff(P) {
  if (!P || typeof P !== 'object') return null;
  const N = P.nutriments && typeof P.nutriments === 'object' ? P.nutriments : {};
  let s = nuNum(P.serving_quantity) || 0;
  if (!s) { const m = /(\d+(?:[.,]\d+)?)\s*(g|gr|ml)\b/i.exec(String(P.serving_size ?? '')); if (m) s = parseFloat(m[1].replace(',', '.')); }
  const per = k => nuNum(N[k + '_100g']) ?? (s > 0 && nuNum(N[k + '_serving']) != null ? nuNum(N[k + '_serving']) * 100 / s : null);
  const p = per('proteins'), f = per('fat'), c = per('carbohydrates');
  let k = per('energy-kcal'), est = false;
  if (k == null) { const kj = per('energy-kj') ?? per('energy'); if (kj != null) k = kj / 4.184; }   // «energy» está siempre en kJ
  if (k == null && p != null && f != null && c != null) { k = 4 * p + 4 * c + 9 * f; est = true; }
  const sod = per('sodium') ?? (per('salt') != null ? per('salt') / 2.5 : null);
  const n = String(P['product_name_' + LANG] || P.product_name || P.product_name_es || P.product_name_en || P.generic_name || '').replace(/\s+/g, ' ').trim();
  const ok = k != null && k <= 905 && [p, f, c].every(x => x == null || x <= 100) && (p ?? 0) + (f ?? 0) + (c ?? 0) <= 105;
  return { code: String(P.code ?? ''), n, m: String(P.brands ?? '').split(',')[0].trim(), k: ok ? Math.round(k) : null, p: nuR1(p) ?? 0, f: nuR1(f) ?? 0, c: nuR1(c) ?? 0, s: s > 0 && s < 2000 ? Math.round(s) : 0,
    fi: nuR1(per('fiber')), az: nuR1(per('sugars')), na: sod == null ? null : Math.round(sod * 1000), tags: Array.isArray(P.allergens_tags) ? P.allergens_tags : [], est, ok };
}
// fila para la lista de resultados de app.js (nOff): [nombre, kcal, p, f, c, porción, alérgenos, de dónde sale]
const nuFila = (o, de) => [`${o.n || nuL('Producto', 'Product', 'Produto')}${o.m ? ' (' + o.m + ')' : ''}`.slice(0, 60), o.k, o.p || 0, o.f || 0, o.c || 0, o.s || 0, o.tags || [], de];
const NU_DE = { off: 'Open Food Facts', mio: () => nuL('Tus productos', 'Your products', 'Seus produtos'), imp: () => nuL('Añadido en Ímpetu: compáralo con la etiqueta', 'Added in Ímpetu: compare it with the label', 'Adicionado no Ímpetu: compare com o rótulo') };
const nuDeTxt = k => typeof NU_DE[k] === 'function' ? NU_DE[k]() : NU_DE[k];
// base de productos de Ímpetu en el servidor; si el servidor todavía no la tiene, se deja de preguntar
async function nuSrv(fn, args, cuenta = false) {
  if (NU.sinSrv) return undefined;
  let tok = null; if (cuenta) { tok = await authTok().catch(() => null); if (!tok) return undefined; }
  try { return await rpc(fn, args, tok); }
  catch (e) { if (e.status === 404 || /PGRST202|could not find the function/i.test(e.message ?? '')) NU.sinSrv = true; if (cuenta) throw e; return undefined; }
}
const nuDeSrv = j => j && typeof j === 'object' && nuNum(j.k) != null ? { code: String(j.code ?? ''), n: String(j.n ?? ''), m: String(j.m ?? ''), k: Math.round(+j.k), p: +j.p || 0, f: +j.f || 0, c: +j.c || 0, s: +j.s || 0, fi: nuNum(j.fi), az: nuNum(j.az), na: nuNum(j.na), tags: [], ok: true } : null;
async function nuOffCodigo(code) {   // objeto, null (no está) o lanza si no hay conexión
  const pide = async c => { const r = await fetch(`${NU_OFF}/api/v2/product/${c}.json?fields=${NU_CAMPOS}`); const j = await r.json(); return j && j.product ? nuOff({ code: c, ...j.product }) : null; };
  let o = await pide(code);
  if (!o) { const otro = code.length === 12 ? '0' + code : code.length === 13 && code[0] === '0' ? code.slice(1) : ''; if (otro) o = await pide(otro).catch(() => null); }   // UPC-A de 12 números y su EAN-13 con cero delante
  return o;
}
// lo que se lee con la cámara o se escribe a mano: primero lo que la persona ya guardó, después Open Food Facts y la base de Ímpetu a la vez
async function nuBarras(code) {
  nOff = []; NU.pie = null; $('#nQ').value = ''; $('#nCode').value = code;
  const mio = nuProds()[code];
  if (mio) { nOff = [nuFila(mio, nuDeTxt('mio'))]; NU.pie = { t: 'ok', code, de: 'mio', o: mio }; return nSearch(); }
  if (!navigator.onLine) { NU.pie = { t: 'no', code, red: true }; return nSearch(); }
  $('#nRes').innerHTML = `<p class="mut">${nuL('Buscando el producto…', 'Looking for the product…', 'Procurando o produto…')}</p>`;
  const [ro, rs] = await Promise.allSettled([nuOffCodigo(code), nuSrv('sl_prod_ver', { p_code: code })]);
  const o = ro.status === 'fulfilled' ? ro.value : undefined, s = rs.status === 'fulfilled' ? nuDeSrv(rs.value) : null;
  if ($('#nCode').value !== code) return;   // mientras tanto se buscó otro código
  if (o && o.ok) { nOff = [nuFila(o, nuDeTxt('off'))]; NU.pie = { t: 'ok', code, de: 'off', o }; }
  else if (s) { nOff = [nuFila(s, nuDeTxt('imp'))]; NU.pie = { t: 'ok', code, de: 'imp', o: s }; }
  else NU.pie = { t: 'no', code, o: o || null, red: o === undefined };
  nSearch();
}
// debajo de los resultados: corregir un producto o añadir el que no está
function nuTrasBuscar() {
  const P = NU.pie, R = $('#nRes'); if (!P || !R) return;
  const fot = `<button data-nufoto>${nuL('Leer la etiqueta con una foto (IA)', 'Read the label from a photo (AI)', 'Ler o rótulo com uma foto (IA)')}</button>`, man = t => `<button data-numan>${t}</button>`;
  let h = '';
  if (P.t === 'ok') h = `<p class="mut" style="margin:8px 0 0">${P.de === 'mio' ? nuL('Lo guardaste tú en este teléfono.', 'You saved it on this phone.', 'Você salvou neste telefone.') : P.o.est ? nuL('La etiqueta no traía las calorías: se calcularon con sus macros.', 'The label had no calories: they were worked out from its macros.', 'O rótulo não trazia as calorias: foram calculadas com os macros.') : nuL('¿No coincide con la etiqueta del envase?', 'Doesn’t it match the label on the pack?', 'Não bate com o rótulo da embalagem?')} </p><div class="row" style="margin-top:6px">${man(nuL('Corregir los datos', 'Correct the values', 'Corrigir os dados'))}${P.de === 'imp' ? `<button data-numal>${nuL('Avisar de que está mal', 'Report it as wrong', 'Avisar que está errado')}</button>` : ''}</div>`;
  else if (P.t === 'no') h = `<div class="nuNo"><p style="margin:0"><b>${P.red ? nuL('No se pudo consultar ahora.', 'It couldn’t be looked up right now.', 'Não foi possível consultar agora.') : P.o?.n ? nuL(`«${esc(P.o.n)}» está en Open Food Facts, pero sin datos nutricionales que sirvan.`, `“${esc(P.o.n)}” is in Open Food Facts, but without usable nutrition data.`, `“${esc(P.o.n)}” está no Open Food Facts, mas sem dados nutricionais que sirvam.`) : nuL(`El código ${esc(P.code)} todavía no está en ninguna base.`, `Code ${esc(P.code)} isn’t in any database yet.`, `O código ${esc(P.code)} ainda não está em nenhuma base.`)}</b> ${nuL('Añádelo con los datos de la etiqueta: tarda un minuto y la próxima vez saldrá al leer el código.', 'Add it with the values on the label: it takes a minute and next time it will come up when you scan the code.', 'Adicione com os dados do rótulo: leva um minuto e da próxima vez aparece ao ler o código.')}</p><div class="row" style="margin-top:8px">${fot}${man(nuL('Escribir los datos', 'Type the values', 'Digitar os dados'))}</div></div>`;
  else if (P.t === 'nuevo') h = `<div class="nuNo"><p style="margin:0">${nuL('¿No aparece el producto? Añádelo con los datos de su etiqueta.', 'Can’t find the product? Add it with the values on its label.', 'Não aparece o produto? Adicione com os dados do rótulo.')}</p><div class="row" style="margin-top:8px">${fot}${man(nuL('Escribir los datos', 'Type the values', 'Digitar os dados'))}</div></div>`;
  R.insertAdjacentHTML('beforeend', `<div class="nuPie" translate="no" style="display:block;border:0">${h}</div>`);
  // Lo que viene de Open Food Facts no se copia a la base de Ímpetu: la corrección de un producto suyo se guarda solo en el teléfono (local),
  // y el que allí no trae datos se añade escribiendo todo desde la etiqueta (sin rellenar nada con lo de Open Food Facts).
  const pre = () => P.t === 'ok' ? { code: P.code || '', local: P.de === 'off', n: P.o.n, m: P.o.m, k: P.o.k, p: P.o.p, f: P.o.f, c: P.o.c, s: P.o.s, fi: P.o.fi, az: P.o.az, na: P.o.na } : { code: P.code || '', n: P.q || '' };
  R.querySelector('[data-numan]')?.addEventListener('click', () => nuProdDlg(pre()));
  R.querySelector('[data-nufoto]')?.addEventListener('click', () => nuProdDlg(pre(), true));
  R.querySelector('[data-numal]')?.addEventListener('click', async e => { const b = e.currentTarget; b.disabled = true;
    try { const r = await nuSrv('sl_prod_mal', { p_code: P.code }, true); b.textContent = r === undefined ? nuL('Entra con tu cuenta para avisar', 'Sign in to report it', 'Entre com a sua conta para avisar') : nuL('Gracias: quedó avisado', 'Thanks: it has been reported', 'Obrigado: ficou avisado'); }
    catch { b.textContent = nuL('No se pudo avisar ahora', 'Couldn’t report it right now', 'Não foi possível avisar agora'); } });
}
// productos guardados en este teléfono que encajan con lo que se escribe en «Buscar alimento»
function nuMios(words) {
  return Object.values(nuProds()).filter(o => words.every(w => normTxt(o.n + ' ' + (o.m || '')).includes(w))).slice(0, 6).map(o => nuFila(o, nuDeTxt('mio')));
}
// país probable por la zona horaria del teléfono: primero se buscan los productos que se venden allí
const NU_PAIS = { Bogota: 'colombia', Mexico_City: 'mexico', Monterrey: 'mexico', Tijuana: 'mexico', Cancun: 'mexico', Lima: 'peru', Santiago: 'chile', 'Argentina/': 'argentina', Buenos_Aires: 'argentina', Sao_Paulo: 'brazil', Bahia: 'brazil', Fortaleza: 'brazil', Manaus: 'brazil', Recife: 'brazil',
  Caracas: 'venezuela', Guayaquil: 'ecuador', La_Paz: 'bolivia', Panama: 'panama', Costa_Rica: 'costa-rica', Guatemala: 'guatemala', El_Salvador: 'el-salvador', Tegucigalpa: 'honduras', Managua: 'nicaragua', Montevideo: 'uruguay', Asuncion: 'paraguay',
  Santo_Domingo: 'dominican-republic', Havana: 'cuba', Puerto_Rico: 'puerto-rico', Madrid: 'spain', Canary: 'spain', Lisbon: 'portugal', New_York: 'united-states', Chicago: 'united-states', Denver: 'united-states', Los_Angeles: 'united-states', Phoenix: 'united-states' };
const nuPais = () => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; return Object.entries(NU_PAIS).find(([k]) => z.includes(k))?.[1] ?? ''; } catch { return ''; } };
async function nuEnLinea(btn) {
  if (!navigator.onLine) return aviso(nuL('Sin conexión: la búsqueda en línea necesita internet.', 'No connection: the online search needs the internet.', 'Sem conexão: a busca online precisa de internet.'));
  const q = $('#nQ').value.trim(); if (q.length < 2) return;
  btn.textContent = nuL('Buscando…', 'Searching…', 'Buscando…'); btn.disabled = true;
  const off = async extra => { const r = await fetch(`${NU_OFF}/cgi/search.pl?search_simple=1&action=process&json=1&page_size=24&sort_by=unique_scans_n&fields=${NU_CAMPOS}&search_terms=${encodeURIComponent(q)}${extra}`);
    return ((await r.json()).products ?? []).map(nuOff).filter(o => o && o.ok && o.n); };
  const pais = nuPais();
  const [ro, rs] = await Promise.allSettled([(async () => {
    let R = pais ? await off(`&tagtype_0=countries&tag_contains_0=contains&tag_0=${pais}`).catch(() => []) : [];
    if (R.length < 8) { const W = await off(''), ya = new Set(R.map(o => o.code)); R = R.concat(W.filter(o => !ya.has(o.code))); }   // pocos en su país: se completa con el resto del mundo
    return R; })(), nuSrv('sl_prod_busca', { p_q: q })]);
  if ($('#nQ').value.trim() !== q) return;
  const O = ro.status === 'fulfilled' ? ro.value : [], S = rs.status === 'fulfilled' && Array.isArray(rs.value) ? rs.value.map(nuDeSrv).filter(Boolean) : [];
  nOff = [...S.map(o => nuFila(o, nuDeTxt('imp'))), ...O.slice(0, 24).map(o => nuFila(o, nuDeTxt('off')))];
  NU.pie = { t: 'nuevo', q };
  if (!nOff.length) aviso(ro.status !== 'fulfilled' ? nuL('No se pudo conectar con Open Food Facts. Inténtalo más tarde.', 'Couldn’t connect to Open Food Facts. Try again later.', 'Não foi possível conectar ao Open Food Facts. Tente mais tarde.')
    : nuL('No se encontraron productos con datos nutricionales. Puedes añadirlo tú con los datos de la etiqueta.', 'No products with nutrition data were found. You can add it yourself with the values on the label.', 'Não foram encontrados produtos com dados nutricionais. Você pode adicionar com os dados do rótulo.'));
  nSearch();
}

// ---------- ventana para añadir o corregir un producto con los datos de su etiqueta ----------
function nuCss() {
  if ($('#nuCss')) return; const s = document.createElement('style'); s.id = 'nuCss';
  s.textContent = `#nuDlg { width:min(520px, calc(100% - 24px)); max-width:none; max-height:calc(100dvh - 24px); overflow:auto; } #nuDlg h2 { margin:0 0 6px; font-size:19px; } #nuDlg .row { margin-top:10px; }
#nuDlg .nuSeg { display:flex; gap:6px; margin-top:6px; } #nuDlg .nuSeg button { flex:1; } #nuDlg .nuSeg button[aria-pressed="true"] { background:var(--acc); color:var(--bg, #06110d); border-color:transparent; font-weight:600; }
#nuDlg .nuAv { color:var(--hot); font-size:13.5px; margin:8px 0 0; } #nuDlg .nuAv span { display:block; } #nuDlg [aria-invalid="true"] { border-color:var(--hot); }
.nuNo { background:var(--raise); border-radius:12px; padding:12px; margin-top:8px; font-size:14px; } .nuPie .row button, .nuNo .row button { white-space:normal; flex:1 1 140px; }
.nuK { border:1px solid var(--line); border-radius:14px; padding:12px 14px; margin-top:12px; } .nuK h3 { margin:0 0 6px; font-size:16px; display:flex; align-items:center; gap:8px; } .nuK h3 i { flex:none; width:24px; height:24px; border-radius:50%; background:var(--acc); color:var(--bg, #06110d); font:600 13px/24px var(--num, inherit); text-align:center; font-style:normal; }
.nuK p { margin:6px 0 0; font-size:14.5px; } .nuK ul { margin:6px 0 0; padding-left:18px; font-size:14.5px; } .nuK li { margin:5px 0; } .nuK .mut { font-size:13px; }
.nuOk { color:var(--ok); font-weight:600; } .nuFa { color:var(--hot); font-weight:600; } .nuAl { border-color:var(--hot); } .nuAl h3 i { background:var(--hot); }
.nuT { list-style:none; padding:0 !important; } .nuT li { display:grid; grid-template-columns:86px 1fr; gap:10px; padding:8px 0; border-bottom:1px solid var(--line); margin:0; } .nuT li:last-child { border:0; } .nuT b.h { font-family:var(--num, inherit); font-weight:600; color:var(--acc); font-size:13.5px; }
.nuPri { background:var(--raise); border-radius:12px; padding:10px 12px; margin-top:8px; } .nuPri b { display:block; } .nuPri small { color:var(--mut); display:block; margin-top:2px; font-size:13px; }
.nuPm { font-style:normal; font-size:11.5px; font-weight:600; margin-left:6px; white-space:nowrap; } .nuPm.ok { color:var(--ok); } .nuPm.no { color:var(--mut); }
#nuDia { margin-top:10px; } #nuDia .row { margin-top:6px; align-items:flex-end; } #nuGl .row { margin-top:8px; } #nuGl p { margin:4px 0 0; font-size:14.5px; }
.nuChk label { display:flex; gap:10px; align-items:flex-start; margin:10px 0; font-size:14.5px; line-height:1.35; } .nuChk input[type=checkbox], #nuSh { width:20px; height:20px; min-height:0; margin:1px 0 0; flex:none; display:inline-block; } .nuChk span { flex:1; min-width:0; }`;
  document.head.append(s);
}
function nuProdDlg(pre = {}, foto = false) {
  nuCss(); let d = $('#nuDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'nuDlg'; d.setAttribute('translate', 'no'); d.setAttribute('aria-labelledby', 'nuDlgT'); document.body.append(d); }
  const v = x => x == null ? '' : esc(String(x)), conCuenta = typeof auth === 'function' && !!auth();
  d.innerHTML = `<h2 id="nuDlgT">${pre.k != null ? nuL('Corregir el producto', 'Correct the product', 'Corrigir o produto') : nuL('Añadir un producto', 'Add a product', 'Adicionar um produto')}</h2>
<p class="mut" style="margin:0">${nuL('Copia los datos de la tabla nutricional del envase.', 'Copy the values from the nutrition table on the pack.', 'Copie os dados da tabela nutricional da embalagem.')}${pre.code ? ` ${nuL('Código', 'Code', 'Código')}: <b>${esc(pre.code)}</b>` : ''}</p>
<div class="row"><button type="button" id="nuFot" style="flex:1"><svg class="ic t" aria-hidden="true"><use href="#i-camara"/></svg>${nuL('Leer la etiqueta con una foto (IA)', 'Read the label from a photo (AI)', 'Ler o rótulo com uma foto (IA)')}</button><input type="file" id="nuFotF" accept="image/*" capture="environment" hidden></div>
<p id="nuFotM" class="mut" style="margin:4px 0 0">${nuL('La foto se envía a Anthropic (Claude), que la guarda 30 días. Necesita cuenta y gasta 1 de tus usos de IA del mes. Revisa siempre lo que lea.', 'The photo is sent to Anthropic (Claude), which keeps it for 30 days. It needs an account and uses 1 of your monthly AI uses. Always check what it reads.', 'A foto é enviada à Anthropic (Claude), que a guarda por 30 dias. Precisa de conta e gasta 1 dos seus usos de IA do mês. Confira sempre o que ela ler.')}</p>
<div class="row"><label class="wide" style="flex:1 1 100%">${nuL('Nombre del producto', 'Product name', 'Nome do produto')}<input id="nuN" maxlength="60" value="${v(pre.n)}" autocomplete="off"></label>
<label class="wide" style="flex:1 1 100%">${nuL('Marca (opcional)', 'Brand (optional)', 'Marca (opcional)')}<input id="nuM" maxlength="40" value="${v(pre.m)}" autocomplete="off"></label></div>
<p style="margin:12px 0 0;font-size:14.5px">${nuL('Los números que vas a copiar son:', 'The numbers you are copying are:', 'Os números que você vai copiar são:')}</p>
<div class="nuSeg"><button type="button" data-nupor="100" aria-pressed="true">${nuL('Por 100 g o 100 ml', 'Per 100 g or 100 ml', 'Por 100 g ou 100 ml')}</button><button type="button" data-nupor="p" aria-pressed="false">${nuL('Por porción', 'Per serving', 'Por porção')}</button></div>
<div class="row"><label>${nuL('Tamaño de la porción (g o ml)', 'Serving size (g or ml)', 'Tamanho da porção (g ou ml)')}<input type="number" id="nuS" min="1" max="2000" step="1" inputmode="decimal" value="${v(pre.s || '')}"></label>
<label>${nuL('Calorías (kcal)', 'Calories (kcal)', 'Calorias (kcal)')}<input type="number" id="nuKc" min="0" step="1" inputmode="decimal" value="${v(pre.k)}"></label></div>
<div class="row"><label>${nuL('Proteína (g)', 'Protein (g)', 'Proteína (g)')}<input type="number" id="nuP" min="0" step="0.1" inputmode="decimal" value="${v(pre.k != null ? pre.p : '')}"></label>
<label>${nuL('Carbohidratos (g)', 'Carbohydrate (g)', 'Carboidratos (g)')}<input type="number" id="nuC" min="0" step="0.1" inputmode="decimal" value="${v(pre.k != null ? pre.c : '')}"></label>
<label>${nuL('Grasas (g)', 'Fat (g)', 'Gorduras (g)')}<input type="number" id="nuF" min="0" step="0.1" inputmode="decimal" value="${v(pre.k != null ? pre.f : '')}"></label></div>
<details style="margin-top:10px"${pre.fi != null || pre.az != null || pre.na != null ? ' open' : ''}><summary>${nuL('Fibra, azúcares y sodio (opcional)', 'Fibre, sugars and sodium (optional)', 'Fibra, açúcares e sódio (opcional)')}</summary><div class="row"><label>${nuL('Fibra (g)', 'Fibre (g)', 'Fibra (g)')}<input type="number" id="nuFi" min="0" step="0.1" inputmode="decimal" value="${v(pre.fi)}"></label>
<label>${nuL('Azúcares (g)', 'Sugars (g)', 'Açúcares (g)')}<input type="number" id="nuAz" min="0" step="0.1" inputmode="decimal" value="${v(pre.az)}"></label><label>${nuL('Sodio (mg)', 'Sodium (mg)', 'Sódio (mg)')}<input type="number" id="nuNa" min="0" step="1" inputmode="decimal" value="${v(pre.na)}"></label></div></details>
${pre.local ? `<p class="mut" style="margin:12px 0 0">${nuL('Tu corrección se guarda solo en este teléfono.', 'Your correction is saved only on this phone.', 'A sua correção fica salva só neste telefone.')}</p>` : pre.code && conCuenta && !NU.sinSrv ? `<label class="chk" style="margin-top:12px;display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="nuSh" checked style="margin-top:3px"> <span>${nuL('Compartirlo con las demás personas que usan Ímpetu. Se envían solo el código y los datos del producto; tu cuenta queda anotada para poder corregir errores, y nadie más la ve.', 'Share it with everyone else who uses Ímpetu. Only the code and the product’s values are sent; your account is noted so that mistakes can be fixed, and nobody else sees it.', 'Compartilhar com as outras pessoas que usam o Ímpetu. São enviados só o código e os dados do produto; a sua conta fica anotada para poder corrigir erros, e ninguém mais a vê.')}</span></label>` : ''}
<div id="nuAv" class="nuAv" role="alert"></div>
<div class="row"><button type="button" id="nuNo" style="flex:1">${nuL('Cancelar', 'Cancel', 'Cancelar')}</button><button type="button" id="nuOk" class="mark set" style="flex:1">${nuL('Guardar el producto', 'Save the product', 'Salvar o produto')}</button></div>`;
  let por = '100';
  const g = id => nuNum(d.querySelector(id).value), pon = (id, x) => { if (x != null && isFinite(x)) d.querySelector(id).value = x; };
  const seg = p => { por = p; d.querySelectorAll('[data-nupor]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.nupor === p))); };
  d.querySelectorAll('[data-nupor]').forEach(b => b.onclick = () => seg(b.dataset.nupor));
  d.querySelector('#nuNo').onclick = () => d.close();
  // foto de la etiqueta: la IA solo copia los números que se ven; quien guarda los revisa
  d.querySelector('#nuFot').onclick = () => d.querySelector('#nuFotF').click();
  d.querySelector('#nuFotF').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; const msg = d.querySelector('#nuFotM'), b = d.querySelector('#nuFot');
    msg.textContent = nuL('Leyendo la etiqueta…', 'Reading the label…', 'Lendo o rótulo…'); b.disabled = true;
    try {
      const bm = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
      c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      const j = await ia({ mode: 'etiqueta', img: c.toDataURL('image/jpeg', 0.85).split(',')[1] }), x = j.etiqueta;
      if (!x || x.kcal == null) { msg.textContent = nuL('No se pudo leer la tabla nutricional en esa foto. Acércate, con buena luz y sin reflejos, o escribe los datos.', 'The nutrition table couldn’t be read in that photo. Get closer, with good light and no glare, or type the values.', 'Não foi possível ler a tabela nutricional nessa foto. Chegue mais perto, com boa luz e sem reflexos, ou digite os dados.') + iaLeft(j); return; }
      if (x.nombre && !d.querySelector('#nuN').value.trim()) d.querySelector('#nuN').value = String(x.nombre).slice(0, 60);
      if (x.marca && !d.querySelector('#nuM').value.trim()) d.querySelector('#nuM').value = String(x.marca).slice(0, 40);
      seg(x.por === 'porcion' ? 'p' : '100'); pon('#nuS', x.porcion_g); pon('#nuKc', x.kcal); pon('#nuP', x.proteina_g); pon('#nuC', x.carbohidratos_g); pon('#nuF', x.grasa_g);
      if (x.fibra_g != null || x.azucares_g != null || x.sodio_mg != null) { d.querySelector('details').open = true; pon('#nuFi', x.fibra_g); pon('#nuAz', x.azucares_g); pon('#nuNa', x.sodio_mg); }
      msg.textContent = nuL('Listo. Compara cada número con la etiqueta antes de guardar: la IA puede equivocarse.', 'Done. Compare each number with the label before saving: the AI can get it wrong.', 'Pronto. Compare cada número com o rótulo antes de salvar: a IA pode errar.') + iaLeft(j);
    } catch (err) { msg.textContent = /modo no válido/i.test(err.message) ? nuL('La lectura con foto todavía no está disponible. Escribe los datos.', 'Reading from a photo isn’t available yet. Type the values.', 'A leitura com foto ainda não está disponível. Digite os dados.') : err.message; }
    finally { b.disabled = false; }
  };
  const vals = () => { const s = g('#nuS'), k = por === 'p' && s > 0 ? 100 / s : 1; return { s, kc: g('#nuKc') == null ? null : g('#nuKc') * k, p: (g('#nuP') ?? 0) * k, c: (g('#nuC') ?? 0) * k, f: (g('#nuF') ?? 0) * k, fi: g('#nuFi') == null ? null : g('#nuFi') * k, az: g('#nuAz') == null ? null : g('#nuAz') * k, na: g('#nuNa') == null ? null : g('#nuNa') * k }; };
  let avisado = '';
  d.querySelector('#nuOk').onclick = async () => {
    const A = d.querySelector('#nuAv'), n = d.querySelector('#nuN').value.replace(/\s+/g, ' ').trim(), V = vals(), mal = [], marca = (id, m) => { d.querySelector(id).setAttribute('aria-invalid', 'true'); mal.push(m); };
    d.querySelectorAll('[aria-invalid]').forEach(e => e.removeAttribute('aria-invalid'));
    if (n.length < 2) marca('#nuN', nuL('Escribe el nombre del producto.', 'Enter the product’s name.', 'Escreva o nome do produto.'));
    if (por === 'p' && !(V.s > 0)) marca('#nuS', nuL('Escribe cuántos gramos o mililitros tiene la porción: sin eso no se puede calcular.', 'Enter how many grams or millilitres the serving has: it can’t be worked out without it.', 'Escreva quantos gramas ou mililitros tem a porção: sem isso não dá para calcular.'));
    if (V.kc == null) marca('#nuKc', nuL('Escribe las calorías.', 'Enter the calories.', 'Escreva as calorias.'));
    else if (V.kc > 905) marca('#nuKc', nuL('Ningún alimento pasa de 900 kcal por 100 g: revisa si los números son por porción.', 'No food has more than 900 kcal per 100 g: check whether the numbers are per serving.', 'Nenhum alimento passa de 900 kcal por 100 g: confira se os números são por porção.'));
    if (V.p > 100 || V.c > 100 || V.f > 100 || V.p + V.c + V.f > 105) marca('#nuP', nuL('Proteína, carbohidratos y grasas no pueden sumar más de 100 g por cada 100 g: revisa si los números son por porción.', 'Protein, carbohydrate and fat can’t add up to more than 100 g per 100 g: check whether the numbers are per serving.', 'Proteína, carboidratos e gorduras não podem somar mais de 100 g a cada 100 g: confira se os números são por porção.'));
    if (mal.length) { A.replaceChildren(...mal.map(m => Object.assign(document.createElement('span'), { textContent: m }))); return; }
    const calc = 4 * V.p + 4 * V.c + 9 * V.f, clave = [V.kc, V.p, V.c, V.f].join();
    if (calc > 0 && Math.abs(V.kc - calc) > Math.max(30, 0.25 * calc) && avisado !== clave) { avisado = clave;   // se avisa una vez; si lo deja igual, se guarda (alcohol, fibra y polioles hacen que no cuadre)
      A.replaceChildren(Object.assign(document.createElement('span'), { textContent: nuL(`Las calorías no cuadran con los macros (con esos gramos saldrían unas ${Math.round(calc)} kcal). Compáralo con la etiqueta; si está bien así, toca Guardar otra vez.`, `The calories don’t match the macros (those grams would give about ${Math.round(calc)} kcal). Compare it with the label; if it is right, tap Save again.`, `As calorias não batem com os macros (com esses gramas dariam cerca de ${Math.round(calc)} kcal). Compare com o rótulo; se estiver certo, toque em Salvar de novo.`) })); return; }
    const o = { code: pre.code || '', n: n.slice(0, 60), m: d.querySelector('#nuM').value.replace(/\s+/g, ' ').trim().slice(0, 40), k: Math.round(V.kc), p: nuR1(V.p), f: nuR1(V.f), c: nuR1(V.c), s: V.s > 0 ? Math.round(V.s) : 0, fi: nuR1(V.fi), az: nuR1(V.az), na: V.na == null ? null : Math.round(V.na) };
    const clv = o.code || 'x' + normTxt(o.n + ' ' + o.m).replace(/[^a-z0-9]+/g, '-').slice(0, 50);
    nuProdGuarda(clv, o);
    const sh = d.querySelector('#nuSh')?.checked && o.code; d.close();
    nOff = [nuFila(o, nuDeTxt('mio'))]; NU.pie = { t: 'ok', code: o.code, de: 'mio', o }; if (o.code) $('#nCode').value = o.code; nSearch(); $('#nRes').scrollIntoView({ block: 'center' });
    if (sh) try { await nuSrv('sl_prod_pon', { p_code: o.code, p: { n: o.n, m: o.m, k: o.k, p: o.p, f: o.f, c: o.c, s: o.s, fi: o.fi, az: o.az, na: o.na } }, true); } catch { }   // queda guardado en el teléfono aunque el servidor no lo acepte
  };
  if (!d.open) d.showModal();
  if (foto) d.querySelector('#nuFot').click(); else d.querySelector(pre.n ? '#nuKc' : '#nuN').focus();
}

// ======================= nutricionista =======================
// ---------- valoración: lo clínico no se ajusta en la app ----------
const NU_CLIN = [['dia', 'Tengo diabetes o tomo medicinas para el azúcar', 'I have diabetes or take medicines for blood sugar', 'Tenho diabetes ou tomo remédios para o açúcar'],
  ['org', 'Tengo una enfermedad del riñón, del hígado o del corazón', 'I have a kidney, liver or heart condition', 'Tenho uma doença dos rins, do fígado ou do coração'],
  ['dig', 'Tengo celiaquía u otra enfermedad del intestino', 'I have coeliac disease or another bowel condition', 'Tenho doença celíaca ou outra doença do intestino'],
  ['emb', 'Estoy embarazada o dando pecho', 'I am pregnant or breastfeeding', 'Estou grávida ou amamentando'],
  ['tca', 'Tengo o he tenido un trastorno de la alimentación, o la comida o mi peso me angustian mucho', 'I have or have had an eating disorder, or food or my weight cause me a lot of distress', 'Tenho ou tive um transtorno alimentar, ou a comida ou o meu peso me angustiam muito'],
  ['die', 'Sigo una dieta que me indicó un médico', 'I follow a diet prescribed by a doctor', 'Sigo uma dieta indicada por um médico'],
  ['med', 'Tomo medicinas todos los días que cambian el apetito o el peso', 'I take daily medicines that change appetite or weight', 'Tomo todos os dias remédios que mudam o apetite ou o peso']];
const nuClin = a => { const c = nuDe(a).val?.c ?? {}; return NU_CLIN.map(x => x[0]).filter(k => c[k]); };
const nuTca = a => nuClin(a).includes('tca');
const nuComidas = a => { const n = +nuDe(a).val?.com; return n >= 3 && n <= 6 ? n : 4; };

// ---------- tipo de día: del plan, de la sesión anotada o elegido a mano ----------
const NU_TIPOS = { des: ['Descanso', 'Rest day', 'Descanso'], sua: ['Entreno suave', 'Easy training', 'Treino leve'], nor: ['Entreno normal', 'Normal training', 'Treino normal'], fue: ['Entreno fuerte o doble', 'Hard or double session', 'Treino forte ou duplo'], comp: ['Competición', 'Competition', 'Competição'] };
const nuTipoN = t => nuL(...NU_TIPOS[t]);
const nuPorCarga = c => c <= 0 ? 'nor' : c < 200 ? 'sua' : c <= 450 ? 'nor' : 'fue';   // minutos × RPE; cortes propios de Ímpetu (60 min a RPE 7 = normal; 90 min a RPE 7 = fuerte)
function nuTipo(a, day) {
  const man = nuDe(a).dia?.[day]; if (NU_TIPOS[man]) return { t: man, de: 'mano' };
  if (db.events.some(e => e.type === 'Competición' && evToca(e, a) && dayKey(e.date) <= day && dayKey(e.end ?? e.date) >= day)) return { t: 'comp', de: 'cal' };
  const S = db.sessions.filter(x => x.athlete === a.id && dayKey(x.date) === day && x.min > 0), cs = S.reduce((t, x) => t + x.min * (x.rpe || 5), 0), ms = S.reduce((t, x) => t + x.min, 0);
  const p = db.plans.find(x => x.id === planId(day, a.id));
  const cp = p && p.type !== 'Descanso' ? (p.min || 0) * (p.rpe || 0) : 0;
  if (S.length && cs >= cp) return { t: nuPorCarga(cs), de: 'ses', min: ms };
  if (p) return p.type === 'Descanso' ? { t: 'des', de: 'plan', p } : { t: nuPorCarga(cp), de: 'plan', p, min: p.min || 0 };
  return { t: 'nor', de: '' };
}
// rango de carbohidratos del día, en g/kg (Burke 2011; los del deporte del atleta están en CHO de app.js)
function nuRangoCho(a, t) { const c = CHO[SPORTS[sportOf(a)]?.t] ?? CHO.eq; return t === 'des' || t === 'sua' ? [3, 5] : t === 'nor' ? [c[0], c[1]] : [c[2], c[3]]; }
const nuAdj = a => { const x = +nuDe(a).adj || 0, v = Math.max(-10, Math.min(15, x)); return v < 0 && nNoBaja(a) ? 0 : v; };   // ajuste del seguimiento, en %; nunca hacia abajo cuando no conviene recortar
// Objetivo de un día concreto: el de siempre (macroTarget) movido por el tipo de día y por el ajuste del seguimiento. Todo el cambio va a los carbohidratos.
// Día fuerte o de competición: +10 %. Descanso: −10 %, solo en adultos a quienes sí se les puede recortar (nNoBaja) y sin pasar del tope de 500 kcal de app.js.
function nuAjusta(a, day, T) {
  if (!isFinite(T.kcal)) return T;
  const t = nuTipo(a, day).t, adj = nuAdj(a), d = t === 'fue' || t === 'comp' ? 0.10 : t === 'des' && !nNoBaja(a) ? -0.10 : 0;
  if (!d && !adj) return { ...T, dia: t };
  const kcal = Math.max(T.kcal * (1 + d) * (1 + adj / 100), Math.min(T.kcal, T.tdee - 500));
  return { ...T, kcal, cho: Math.max(0, (kcal - T.prot * 4 - T.fatG * 9) / 4), dia: t, base: T.kcal, dd: d, adj };
}

// ---------- frutas y verduras: gramos anotados en el día (OMS: al menos 400 g) ----------
const NU_FV = new Set([...FRUTA, ...VERDURA, 'Fresas', 'Uvas', 'Kiwi', 'Arándanos', 'Mora', 'Lulo', 'Maracuyá (pulpa)', 'Tomate de árbol', 'Guanábana', 'Champiñones', 'Cebolla', 'Aguacate',
  'Piña', 'Papaya', 'Kiwi', 'Uvas', 'Durazno', 'Ciruela', 'Melón', 'Coliflor cocida', 'Calabacín', 'Berenjena cocida', 'Apio', 'Acelga cocida'].map(normTxt));
const nuFV = F => F.reduce((t, x) => t + (NU_FV.has(normTxt(x.name)) ? x.g || 0 : 0), 0);

// ---------- ejemplos con comida de la lista, en raciones ----------
const nuPor = (n, k) => { const f = FOODS.find(x => x[0] === n); return f ? { n, u: f[6], g: f[5], v: f[k] * f[5] / 100 } : null; };
function nuCombo(meta, nombres, k) {   // junta hasta 3 alimentos para llegar a «meta» gramos de carbohidratos (k = 4) o de proteína (k = 2)
  const R = []; let falta = meta;
  for (const n of nombres) { const p = nuPor(n, k); if (!p || p.v < 3 || nBad(n)) continue; const c = Math.min(3, Math.round(falta / p.v)); if (c < 1) continue; R.push([c, p]); falta -= c * p.v; if (R.length === 3 || falta < meta * 0.12) break; }
  return R.length ? R.map(([c, p]) => `${c} × ${T(p.n).toLowerCase()}${p.n.includes('(') ? '' : ` (${T(p.u)})`}`).join(' + ') : '';
}
const NU_EJ = { rap: ['Banano', 'Bocadillo de guayaba', 'Pan blanco', 'Galletas de soda', 'Jugo natural en agua', 'Miel'], com: ['Arroz blanco cocido', 'Pasta cocida', 'Papa cocida', 'Plátano maduro', 'Arepa de maíz', 'Banano'],
  pro: ['Pechuga de pollo cocida', 'Atún en agua (lata)', 'Huevo entero', 'Yogur griego natural', 'Lentejas cocidas', 'Tofu', 'Leche entera'], rec: ['Leche chocolatada', 'Banano', 'Arepa de maíz', 'Pan blanco'] };

// ---------- lo de hoy ----------
const nuHora = (h, d) => { const m = ((h * 60 + d) % 1440 + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
function nuGuia(a, day) {   // qué comer antes, durante y después de la sesión de ese día
  const tp = nuTipo(a, day), S = nuDe(a), hh = S.hora?.[day] ?? S.horaU ?? '17:00', [H, M] = hh.split(':').map(Number), h0 = H + M / 60, min = tp.min || tp.p?.min || 60, kg = a.kg, adulto = esAdulto(a);
  const g = (x, y) => y ? `${fx(x * kg, 0)}–${fx(y * kg, 0)} g` : `${fx(x * kg, 0)} g`, L = [];
  const comida = nuL('Por ejemplo', 'For example', 'Por exemplo');
  const e1 = nuCombo(1.5 * kg, NU_EJ.com, 4), e2 = nuCombo(0.8 * kg, NU_EJ.rap, 4), ep = nuCombo(0.3 * kg, NU_EJ.pro, 2), er = nuCombo(1 * kg, NU_EJ.rec, 4);
  if (h0 >= 9.5) L.push([nuHora(h0, -210) + '–' + nuHora(h0, -150), nuL(`Comida completa: ${g(1, 2)} de carbohidratos (1–2 g por kilo), una porción de proteína (${g(0.3)}) y poca grasa y fibra, para que no caiga pesada.`, `Full meal: ${g(1, 2)} of carbohydrate (1–2 g per kilo), a portion of protein (${g(0.3)}) and little fat and fibre, so it sits lightly.`, `Refeição completa: ${g(1, 2)} de carboidratos (1–2 g por quilo), uma porção de proteína (${g(0.3)}) e pouca gordura e fibra, para não pesar.`) + (e1 ? ` ${comida}: ${e1}${ep ? ' + ' + ep : ''}.` : '')]);
  L.push([nuHora(h0, -60), h0 < 9.5 ? nuL(`Entrenas temprano: algo fácil de digerir con ${g(0.5, 1)} de carbohidratos al levantarte. Si no te entra nada, cena bien la noche anterior y lleva algo para después.`, `You train early: something easy to digest with ${g(0.5, 1)} of carbohydrate when you get up. If you can’t eat, have a good dinner the night before and bring something for afterwards.`, `Você treina cedo: algo fácil de digerir com ${g(0.5, 1)} de carboidratos ao levantar. Se não descer nada, jante bem na noite anterior e leve algo para depois.`)
    : nuL(`Si pasaron más de 3 horas desde la comida: ${g(0.5, 1)} de carbohidratos fáciles de digerir.`, `If more than 3 hours have passed since the meal: ${g(0.5, 1)} of easy-to-digest carbohydrate.`, `Se passaram mais de 3 horas desde a refeição: ${g(0.5, 1)} de carboidratos fáceis de digerir.`) + (e2 ? ` ${comida}: ${e2}.` : '')]);
  L.push([nuL('Durante', 'During', 'Durante'), min < 75 ? nuL(`Sesión de ${min} min: basta con agua, a sorbos. Si es muy intensa, un sorbo de bebida con azúcar o media fruta ayudan.`, `A ${min}-min session: water in sips is enough. If it is very hard, a sip of a sugary drink or half a piece of fruit helps.`, `Sessão de ${min} min: basta água, aos goles. Se for muito intensa, um gole de bebida com açúcar ou meia fruta ajudam.`)
    : adulto ? (min <= 150 ? nuL(`Dura ${min} min: agua y de 30 a 60 g de carbohidratos por hora (un banano tiene unos 25 g; medio litro de bebida deportiva, unos 30 g).`, `It lasts ${min} min: water and 30 to 60 g of carbohydrate per hour (a banana has about 25 g; half a litre of sports drink, about 30 g).`, `Dura ${min} min: água e de 30 a 60 g de carboidratos por hora (uma banana tem uns 25 g; meio litro de bebida esportiva, uns 30 g).`)
      : nuL(`Dura más de dos horas y media: agua y de 60 a 90 g de carbohidratos por hora, probados antes en entrenamientos.`, `It lasts more than two and a half hours: water and 60 to 90 g of carbohydrate per hour, tried beforehand in training.`, `Dura mais de duas horas e meia: água e de 60 a 90 g de carboidratos por hora, testados antes nos treinos.`))
    : nuL(`Dura ${min} min: agua y, a mitad de sesión, fruta o un bocadillo. No hacen falta geles ni suplementos.`, `It lasts ${min} min: water and, halfway through, fruit or a small snack. No gels or supplements are needed.`, `Dura ${min} min: água e, no meio da sessão, fruta ou um lanche pequeno. Não precisa de géis nem suplementos.`)]);
  L.push([nuHora(h0, min) + '–' + nuHora(h0, min + 120), nuL(`En las dos horas siguientes: ${g(0.3)} de proteína (0,3 g por kilo) y ${g(1)} de carbohidratos. Si vuelves a entrenar en menos de 8 horas, empieza en la primera hora.`, `In the next two hours: ${g(0.3)} of protein (0.3 g per kilo) and ${g(1)} of carbohydrate. If you train again within 8 hours, start in the first hour.`, `Nas duas horas seguintes: ${g(0.3)} de proteína (0,3 g por quilo) e ${g(1)} de carboidratos. Se voltar a treinar em menos de 8 horas, comece na primeira hora.`) + (er ? ` ${comida}: ${er}${ep ? ', ' + nuL('o', 'or', 'ou') + ' ' + ep : ''}.` : '')]);
  return { hh, min, L };
}
const nuProtComida = a => a.kg > 0 ? [0.25 * a.kg, 0.4 * a.kg] : null;   // por comida: 0,25–0,4 g/kg (Morton 2018; Jäger 2017)

// ---------- revisión de la semana: los 7 días anteriores, solo los que tienen 3 alimentos anotados o más ----------
function nuSemana(a, hoy = Date.now()) {
  const D = [], pc = nuProtComida(a)?.[0] ?? 20;
  for (let k = 1; k <= 7; k++) { const day = dayKey(hoy - k * 864e5), F = nFoods(a.id, day); if (F.length < 3) continue;
    const pm = MEALS.map(m => nSum(F.filter(x => x.meal === m)).p);
    D.push({ day, S: nSum(F), T: nTarget(a, day), t: nuTipo(a, day).t, pm, np: pm.filter(p => p >= pc).length, fv: nuFV(F), ml: nWaterRec(a.id, day)?.ml ?? null }); }
  const n = D.length, med = f => n ? D.reduce((t, d) => t + f(d), 0) / n : NaN;
  const E = D.filter(d => d.t !== 'des' && d.t !== 'sua'), W = D.filter(d => d.ml != null);
  // peso: tendencia de las últimas 4 semanas
  const B = db.bodies.filter(b => b.athlete === a.id && b.kg > 0 && Date.parse(b.date) > hoy - 28 * 864e5).sort((x, y) => x.date < y.date ? -1 : 1), span = B.length > 1 ? (Date.parse(B.at(-1).date) - Date.parse(B[0].date)) / 6048e5 : 0;
  const ritmo = span >= 1 ? (B.at(-1).kg - B[0].kg) / span / B.at(-1).kg : NaN;   // parte del peso por semana
  return { n, D, kcal: med(d => d.S.kcal), meta: med(d => d.T.kcal), bajos: D.filter(d => d.S.kcal < d.T.kcal * 0.9).length, altos: D.filter(d => d.S.kcal > d.T.kcal * 1.1).length,
    p: med(d => d.S.p), pMeta: med(d => d.T.prot), np: med(d => d.np), pm: MEALS.map((_, i) => med(d => d.pm[i])), choE: E.length ? E.reduce((t, d) => t + d.S.c, 0) / E.length / a.kg : NaN, nE: E.length,
    fv: med(d => d.fv), ml: W.length ? W.reduce((t, d) => t + d.ml, 0) / W.length : NaN, nW: W.length, ritmo, span };
}
// prioridades, de la más importante a la menos: primero comer suficiente, después proteína, carbohidratos, frutas y verduras, agua y constancia
function nuPrioridades(a, R) {
  const P = [], adulto = esAdulto(a), kg = a.kg, clin = nuClin(a).length > 0, ea = typeof eaCalc === 'function' ? eaCalc(a).lv : null, ag = nAgua(a);
  if (!clin && (R.bajos >= Math.max(2, Math.ceil(R.n / 2)) || ea === 0)) { const f = Math.max(150, Math.round((R.meta - R.kcal) / 50) * 50);
    P.push(['poco', nuL('Come más: estás por debajo de lo que necesitas', 'Eat more: you are below what you need', 'Coma mais: você está abaixo do que precisa'),
      nuL(`En ${R.bajos} de ${R.n} días anotados quedaste por debajo de tu rango. Comer poco varios días seguidos se nota en la recuperación, el ánimo y el rendimiento. Suma una comida pequeña al día de unas ${f} kcal: por ejemplo avena con leche y un banano, o arepa con huevo y queso.`, `On ${R.bajos} of ${R.n} logged days you were below your range. Eating too little several days in a row shows in recovery, mood and performance. Add a small meal a day of about ${f} kcal: for example oats with milk and a banana, or an arepa with egg and cheese.`, `Em ${R.bajos} de ${R.n} dias anotados você ficou abaixo da sua faixa. Comer pouco vários dias seguidos aparece na recuperação, no ânimo e no rendimento. Some uma refeição pequena por dia de umas ${f} kcal: por exemplo aveia com leite e uma banana, ou arepa com ovo e queijo.`)
      + (ea === 0 ? ' ' + nuL('Además, tu energía disponible sale baja: conviene hablarlo con un médico o un nutricionista.', 'Also, your energy availability comes out low: it is worth talking to a doctor or a dietitian.', 'Além disso, a sua energia disponível está baixa: vale conversar com um médico ou nutricionista.') : '')]); }
  if (R.p < R.pMeta * 0.9) { const f = R.pMeta - R.p, ej = nuCombo(f, NU_EJ.pro, 2);
    P.push(['prot', nuL('Sube la proteína', 'Raise your protein', 'Aumente a proteína'), nuL(`Promedias ${fx(R.p, 0)} g al día y tu objetivo son ${fx(R.pMeta, 0)} g (${fx(R.pMeta / kg, 1)} g por kilo). Te faltan unos ${fx(f, 0)} g al día.`, `You average ${fx(R.p, 0)} g a day and your target is ${fx(R.pMeta, 0)} g (${fx(R.pMeta / kg, 1)} g per kilo). You are about ${fx(f, 0)} g a day short.`, `Você tem média de ${fx(R.p, 0)} g por dia e a sua meta são ${fx(R.pMeta, 0)} g (${fx(R.pMeta / kg, 1)} g por quilo). Faltam uns ${fx(f, 0)} g por dia.`) + (ej ? ' ' + nuL('Por ejemplo', 'For example', 'Por exemplo') + `: ${ej}.` : '')]); }
  if (R.np < Math.min(3, nuComidas(a) - 1)) { const i = R.pm.indexOf(Math.min(...R.pm)), m = T(MEALS[i]).toLowerCase(), pc = nuProtComida(a);
    P.push(['rep', nuL('Reparte mejor la proteína', 'Spread your protein better', 'Distribua melhor a proteína'), nuL(`El músculo aprovecha mejor la proteína repartida: entre ${fx(pc[0], 0)} y ${fx(pc[1], 0)} g en cada comida. Donde menos pones es en ${m} (${fx(R.pm[i], 0)} g de media): añade ahí huevo, yogur griego, queso, atún, pollo o lentejas.`, `Muscle uses protein better when it is spread out: between ${fx(pc[0], 0)} and ${fx(pc[1], 0)} g at each meal. Your lowest is ${m} (${fx(R.pm[i], 0)} g on average): add egg, Greek yoghurt, cheese, tuna, chicken or lentils there.`, `O músculo aproveita melhor a proteína distribuída: entre ${fx(pc[0], 0)} e ${fx(pc[1], 0)} g em cada refeição. Onde você põe menos é em ${m} (${fx(R.pm[i], 0)} g em média): acrescente ovo, iogurte grego, queijo, atum, frango ou lentilha.`)]); }
  const rc = nuRangoCho(a, 'nor');
  if (!clin && R.nE >= 2 && R.choE < rc[0] * 0.9) P.push(['cho', nuL('Más carbohidratos los días que entrenas', 'More carbohydrate on training days', 'Mais carboidratos nos dias de treino'),
    nuL(`En tus días de entrenamiento promedias ${fx(R.choE, 1)} g por kilo y lo recomendado para tu deporte empieza en ${rc[0]} g por kilo. Son el combustible del entrenamiento intenso: suma arroz, papa, pasta, arepa, plátano o fruta en la comida de antes y en la de después.`, `On your training days you average ${fx(R.choE, 1)} g per kilo and the recommendation for your sport starts at ${rc[0]} g per kilo. They are the fuel for hard training: add rice, potato, pasta, arepa, plantain or fruit to the meal before and the one after.`, `Nos seus dias de treino a média é ${fx(R.choE, 1)} g por quilo e o recomendado para o seu esporte começa em ${rc[0]} g por quilo. São o combustível do treino intenso: some arroz, batata, massa, arepa, banana-da-terra ou fruta na refeição de antes e na de depois.`)]);
  if (R.fv < 400) P.push(['fv', nuL('Más frutas y verduras', 'More fruit and vegetables', 'Mais frutas e verduras'), nuL(`Anotaste unos ${fx(R.fv, 0)} g al día; lo recomendado son 400 g o más (unas 5 porciones). Una fruta en el desayuno, otra en la merienda y verdura en el almuerzo y la cena lo cubren.`, `You logged about ${fx(R.fv, 0)} g a day; the recommendation is 400 g or more (about 5 portions). A piece of fruit at breakfast, another as a snack and vegetables at lunch and dinner cover it.`, `Você anotou uns ${fx(R.fv, 0)} g por dia; o recomendado são 400 g ou mais (umas 5 porções). Uma fruta no café da manhã, outra no lanche e verdura no almoço e no jantar resolvem.`)]);
  if (R.nW >= 2 && R.ml < ag * 0.8) P.push(['agua', nuL('Bebe más agua', 'Drink more water', 'Beba mais água'), nuL(`Promedias ${fx(R.ml, 0)} ml y tu referencia sin entrenar son ${fx(ag, 0)} ml. Lleva una botella contigo y suma lo que sudas al entrenar.`, `You average ${fx(R.ml, 0)} ml and your reference without training is ${fx(ag, 0)} ml. Carry a bottle with you and add what you sweat in training.`, `A sua média é ${fx(R.ml, 0)} ml e a sua referência sem treinar são ${fx(ag, 0)} ml. Leve uma garrafa com você e some o que sua no treino.`)]);
  if (adulto && !clin && R.altos >= Math.max(3, Math.ceil(R.n / 2)) && nObj(a) <= 1) P.push(isFinite(R.ritmo) && R.ritmo < -0.001
    ? ['gasto', nuL('Tu objetivo se quedó corto', 'Your target is too low', 'A sua meta ficou curta'), nuL(`En ${R.altos} de ${R.n} días comiste por encima de tu rango y aun así tu peso viene bajando: gastas más de lo que calcula la app. Sube «Actividad» en Objetivo del día.`, `On ${R.altos} of ${R.n} days you ate above your range and your weight has still been dropping: you burn more than the app works out. Raise “Activity” in Daily target.`, `Em ${R.altos} de ${R.n} dias você comeu acima da sua faixa e mesmo assim o seu peso vem caindo: você gasta mais do que o app calcula. Aumente “Atividade” em Meta do dia.`)]
    : ['mucho', nuL('Estás por encima de tu rango', 'You are above your range', 'Você está acima da sua faixa'),
    nuL(`En ${R.altos} de ${R.n} días pasaste de tu rango. Si entrenas más de lo que dice «Actividad», súbela: quizá el objetivo se quedó corto. Si no, y tu peso sube sin buscarlo, baja un poco las porciones de fritos, dulces y bebidas con azúcar, sin quitar comidas.`, `On ${R.altos} of ${R.n} days you went over your range. If you train more than “Activity” says, raise it: the target may be too low. If not, and your weight is rising without you wanting it, cut back a little on fried food, sweets and sugary drinks, without skipping meals.`, `Em ${R.altos} de ${R.n} dias você passou da sua faixa. Se treina mais do que diz “Atividade”, aumente: talvez a meta tenha ficado curta. Se não, e o seu peso sobe sem querer, reduza um pouco as porções de frituras, doces e bebidas com açúcar, sem pular refeições.`)]);
  if (R.n < 5) P.push(['reg', nuL('Anota más días', 'Log more days', 'Anote mais dias'), nuL(`Esta revisión sale de ${R.n} días. Con 5 o más, incluido un día de fin de semana, se parece mucho más a lo que comes de verdad.`, `This review comes from ${R.n} days. With 5 or more, including a weekend day, it gets much closer to what you really eat.`, `Esta revisão sai de ${R.n} dias. Com 5 ou mais, incluindo um dia de fim de semana, fica muito mais parecida com o que você come de verdade.`)]);
  return P;
}
// ajuste del objetivo según el peso real (solo adultos, sin motivos para no recortar): pasos de 5 %, uno cada 14 días, entre −10 % y +15 %
function nuAjuste(a, R) {
  if (!esAdulto(a) || nuClin(a).length || !(R.span >= 2) || R.n < 5) return null;
  const S = nuDe(a), adj = nuAdj(a), o = nObj(a), r = R.ritmo * 100, hace = S.adjD ? (Date.now() - Date.parse(S.adjD)) / 864e5 : 99;
  let d = 0, por = '';
  if (o < 1) { if (r > -0.25 && !R.altos) { d = -5; por = nuL(`Buscas perder grasa y tu peso casi no se ha movido en ${fx(R.span, 0)} semanas, comiendo dentro de tu rango.`, `You want to lose fat and your weight has barely moved in ${fx(R.span, 0)} weeks while eating within your range.`, `Você quer perder gordura e o seu peso quase não mudou em ${fx(R.span, 0)} semanas, comendo dentro da sua faixa.`); }
    else if (r < -1) { d = 5; por = nuL(`Bajas más de un 1 % de tu peso por semana: a ese ritmo se pierde músculo y rendimiento.`, `You are losing more than 1% of your weight a week: at that pace you lose muscle and performance.`, `Você perde mais de 1 % do seu peso por semana: nesse ritmo se perde músculo e rendimento.`); } }
  else if (o > 1) { if (r < 0.1 && !R.bajos) { d = 5; por = nuL(`Buscas ganar músculo y tu peso no sube, comiendo dentro de tu rango.`, `You want to gain muscle and your weight isn’t rising while eating within your range.`, `Você quer ganhar músculo e o seu peso não sobe, comendo dentro da sua faixa.`); }
    else if (r > 0.5 && adj > 0) { d = -5; por = nuL(`Subes más de medio punto por ciento por semana: parte de lo que ganas será grasa.`, `You are gaining more than half a percent a week: part of what you gain will be fat.`, `Você sobe mais de meio por cento por semana: parte do que ganha será gordura.`); } }
  else if (r < -0.5) { d = 5; por = nuL(`Quieres mantener tu peso y viene bajando.`, `You want to maintain your weight and it has been dropping.`, `Você quer manter o peso e ele vem caindo.`); }
  if (!d || adj + d < -10 || adj + d > 15 || d < 0 && nNoBaja(a)) return null;
  return { d, por, espera: hace < 14 ? Math.ceil(14 - hace) : 0 };
}

// ---------- pintar ----------
const nuFecha = d => new Date(d + 'T12:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'short' });
function nuDiaHtml(a, day, corto) {   // el tipo de día, con de dónde salió y cómo cambia el objetivo
  const tp = nuTipo(a, day), T0 = nTarget(a, day), kg = a.kg, rc = nuRangoCho(a, tp.t), gk = T0.cho / kg;
  const de = tp.de === 'plan' ? nuL('según tu plan', 'from your plan', 'pelo seu plano') + (tp.p && tp.p.type !== 'Descanso' ? ` (${esc(T(tp.p.type))}${tp.p.min ? ` · ${tp.p.min} min` : ''}${tp.p.rpe ? ` · RPE ${tp.p.rpe}` : ''})` : '')
    : tp.de === 'ses' ? nuL('por la sesión que anotaste', 'from the session you logged', 'pela sessão que você anotou') : tp.de === 'cal' ? nuL('hay competición en tu calendario', 'there is a competition in your calendar', 'há competição no seu calendário') : tp.de === 'mano' ? nuL('lo elegiste tú', 'you chose it', 'você escolheu') : nuL('no hay plan para este día; puedes elegirlo tú', 'no plan for this day; you can choose it yourself', 'não há plano para este dia; você pode escolher');
  const cam = T0.dd > 0 ? nuL('El objetivo sube un 10 %, todo en carbohidratos.', 'The target goes up 10%, all of it carbohydrate.', 'A meta sobe 10 %, tudo em carboidratos.') : T0.dd < 0 ? nuL('El objetivo baja un 10 %, quitando carbohidratos.', 'The target goes down 10%, taking out carbohydrate.', 'A meta desce 10 %, tirando carboidratos.') : '';
  const adj = T0.adj ? ' ' + nuL(`Ajuste de tu seguimiento: ${T0.adj > 0 ? '+' : ''}${T0.adj} %.`, `Adjustment from your follow-up: ${T0.adj > 0 ? '+' : ''}${T0.adj}%.`, `Ajuste do seu acompanhamento: ${T0.adj > 0 ? '+' : ''}${T0.adj} %.`) : '';
  const fuera = isFinite(gk) && gk < rc[0] - 0.3 ? ' ' + nuL(`Para un día así se recomiendan ${rc[0]}–${rc[1]} g de carbohidratos por kilo y tu objetivo da ${fx(gk, 1)}: si entrenas casi a diario, sube «Actividad».`, `For a day like this ${rc[0]}–${rc[1]} g of carbohydrate per kilo are recommended and your target gives ${fx(gk, 1)}: if you train almost daily, raise “Activity”.`, `Para um dia assim se recomendam ${rc[0]}–${rc[1]} g de carboidratos por quilo e a sua meta dá ${fx(gk, 1)}: se treina quase todo dia, aumente “Atividade”.`) : '';
  return `<div class="row"><label style="flex:1">${nuL('Tipo de día', 'Type of day', 'Tipo de dia')}<select data-nutipo>${Object.keys(NU_TIPOS).map(k => `<option value="${k}"${k === tp.t ? ' selected' : ''}>${nuTipoN(k)}</option>`).join('')}</select></label>${tp.de === 'mano' ? `<button data-nutipo0 style="flex:none">${nuL('Volver al automático', 'Back to automatic', 'Voltar ao automático')}</button>` : ''}</div>
<p class="mut" style="margin:4px 0 0">${nuTipoN(tp.t)} (${de}). ${cam}${adj}${corto ? '' : fuera}</p>`;
}
function nuDiaEv(caja, a, day) {
  const s = caja.querySelector('[data-nutipo]'); if (s) s.onchange = () => { nuSet(a, S => { (S.dia ??= {})[day] = s.value; const K = Object.keys(S.dia).sort(); K.slice(0, Math.max(0, K.length - 60)).forEach(k => delete S.dia[k]); }); renderNutri(); };
  const b = caja.querySelector('[data-nutipo0]'); if (b) b.onclick = () => { nuSet(a, S => { if (S.dia) delete S.dia[day]; }); renderNutri(); };
}
// se llama al final de renderNutri (app.js): tipo de día y frutas y verduras bajo los anillos, proteína por comida en el diario, y las tarjetas
function nuPinta(a, day) {
  nuCss(); nuMonta();
  const F = nFoods(a.id, day), fv = nuFV(F), D = $('#nuDia');
  if (D && isFinite(nTarget(a).kcal)) { D.innerHTML = nuDiaHtml(a, day, true)
    + `<div class="nm"><span>${nuL('Frutas y verduras', 'Fruit and vegetables', 'Frutas e verduras')}</span><b>${fx(fv, 0)} / 400 g</b></div><div class="nbar"><i style="width:${Math.min(100, fv / 4)}%"></i></div>
<p class="mut" style="margin:2px 0 0">${nuL('Al menos 400 g al día, unas 5 porciones (OMS). Cuenta lo que anotas de la lista de alimentos; papa, yuca y plátano no cuentan.', 'At least 400 g a day, about 5 portions (WHO). It counts what you log from the food list; potato, cassava and plantain don’t count.', 'Pelo menos 400 g por dia, umas 5 porções (OMS). Conta o que você anota da lista de alimentos; batata, mandioca e banana-da-terra não contam.')}</p>`;
    nuDiaEv(D, a, day); }
  else if (D) D.innerHTML = '';
  const pc = nuProtComida(a);   // marca en cada comida del diario si llegó a la proteína de una comida
  if (pc) $$('#nLog h3').forEach((h, i) => { const p = nSum(F.filter(x => x.meal === MEALS[i])).p, sm = h.querySelector('small'); if (!sm || !p) return;
    sm.insertAdjacentHTML('beforeend', `<i class="nuPm ${p >= pc[0] ? 'ok' : 'no'}" translate="no" title="${nuL('Proteína de esta comida', 'Protein at this meal', 'Proteína desta refeição')}">${p >= pc[0] ? nuL('proteína ✓', 'protein ✓', 'proteína ✓') : nuL(`proteína: faltan ${fx(pc[0] - p, 0)} g`, `protein: ${fx(pc[0] - p, 0)} g short`, `proteína: faltam ${fx(pc[0] - p, 0)} g`)}</i>`); });
  nuVistazo(a, day); nuTarjeta(a, day);
}
// líneas extra para «Terminar el día» (app.js nEndDay): reparto de la proteína y frutas y verduras
function nuFinDia(a, day) {
  const F = nFoods(a.id, day), pc = nuProtComida(a), L = []; if (!pc) return L;
  const con = MEALS.filter(m => nSum(F.filter(x => x.meal === m)).p >= pc[0]).length, fv = nuFV(F);
  L.push(con >= 3 ? [1, nuL(`Proteína bien repartida: ${con} comidas con ${fx(pc[0], 0)} g o más.`, `Protein well spread: ${con} meals with ${fx(pc[0], 0)} g or more.`, `Proteína bem distribuída: ${con} refeições com ${fx(pc[0], 0)} g ou mais.`)]
    : [0, nuL(`Proteína poco repartida: solo ${con} ${con === 1 ? 'comida llegó' : 'comidas llegaron'} a ${fx(pc[0], 0)} g. El músculo la aprovecha mejor en 3 o 4 tomas.`, `Protein poorly spread: only ${con} ${con === 1 ? 'meal' : 'meals'} reached ${fx(pc[0], 0)} g. Muscle uses it better across 3 or 4 meals.`, `Proteína pouco distribuída: só ${con} ${con === 1 ? 'refeição chegou' : 'refeições chegaram'} a ${fx(pc[0], 0)} g. O músculo aproveita melhor em 3 ou 4 vezes.`)]);
  L.push(fv >= 400 ? [1, nuL(`Frutas y verduras: ${fx(fv, 0)} g.`, `Fruit and vegetables: ${fx(fv, 0)} g.`, `Frutas e verduras: ${fx(fv, 0)} g.`)] : [0, nuL(`Frutas y verduras: ${fx(fv, 0)} g de 400. Suma una fruta y una porción de verdura.`, `Fruit and vegetables: ${fx(fv, 0)} g of 400. Add a piece of fruit and a portion of vegetables.`, `Frutas e verduras: ${fx(fv, 0)} g de 400. Some uma fruta e uma porção de verdura.`)]);
  return L;
}
// lo que el coach de IA recibe además de lo de hoy: tipo de día, semana y lo que no come. Nunca las respuestas de la valoración.
function nuCtx(a) {
  const day = nDay(), tp = nuTipo(a, day), R = nuSemana(a), T0 = nTarget(a, day), o = { tipo_de_dia: NU_TIPOS[tp.t][0], objetivo_hoy: { kcal: Math.round(T0.kcal), proteina_g: Math.round(T0.prot), carbohidratos_g: Math.round(T0.cho), grasa_g: Math.round(T0.fatG) }, comidas_al_dia: nuComidas(a) };
  if (a.excl?.length) o.no_come = a.excl.map(k => EXCL[k]?.[0]).filter(Boolean);
  if (R.n >= 3) o.ultimos_7_dias = { dias_anotados: R.n, kcal_media: Math.round(R.kcal), kcal_objetivo: Math.round(R.meta), proteina_g_media: Math.round(R.p), comidas_con_proteina_suficiente_al_dia: +R.np.toFixed(1), frutas_y_verduras_g: Math.round(R.fv), ...(esAdulto(a) && isFinite(R.ritmo) ? { cambio_de_peso_pct_por_semana: +(R.ritmo * 100).toFixed(2) } : {}) };
  return o;
}

// las dos tarjetas se crean aquí para no tocar index.html: el vistazo (encima del menú de Nutrición) y la consulta (última ficha del menú)
function nuMonta() {
  if ($('#nuCard')) return;
  const ult = [...$$('.subS[data-show="nutri"]')].at(-1); if (!ult) return;
  ult.insertAdjacentHTML('afterend', `<section class="card hide subS" data-show="nutri" id="nuCard" style="grid-column:1/-1" translate="no"><h2><i class="n">7</i>${nuL('Tu nutricionista', 'Your nutritionist', 'Seu nutricionista')}</h2><div id="nuBox"></div></section>`);
  ult.insertAdjacentHTML('afterend', `<section class="card hide subK" data-show="nutri" id="nuGl" style="grid-column:1/-1" translate="no"></section>`);
  if (SUB.nutri.d.length < 7) SUB.nutri.d.push(['atleta', nuL('Tu valoración, qué comer hoy según lo que entrenas y la revisión de tu semana.', 'Your assessment, what to eat today for what you train, and your weekly review.', 'A sua avaliação, o que comer hoje conforme o treino e a revisão da sua semana.')]);
  if (!$('#nuDia')) $('#nSum')?.insertAdjacentHTML('afterend', '<div id="nuDia" translate="no"></div>');
  $('#nuBox').addEventListener('click', nuClic); $('#nuBox').addEventListener('change', nuCambio);
  $('#nuBox').addEventListener('toggle', e => { const k = e.target.dataset?.nuab; if (k) NU.abre[k] = e.target.open; }, true);
}
const nuIdx = () => [...$$('.subS[data-show="nutri"]')].indexOf($('#nuCard'));
function nuVistazo(a, day) {
  const G = $('#nuGl'); if (!G) return;
  if (!isFinite(nTarget(a).kcal)) { G.innerHTML = ''; G.style.display = 'none'; return; } G.style.display = '';
  const tp = nuTipo(a, day), R = nuSemana(a), pc = nuProtComida(a), tca = nuTca(a), P = R.n >= 3 && !tca ? nuPrioridades(a, R) : [];
  G.innerHTML = `<h2 style="margin-bottom:4px">${nuL('Tu nutricionista', 'Your nutritionist', 'Seu nutricionista')}</h2>
<p><b>${nuTipoN(tp.t)}.</b> ${nuL(`Proteína: unos ${fx(pc[0], 0)}–${fx(pc[1], 0)} g en cada comida.`, `Protein: about ${fx(pc[0], 0)}–${fx(pc[1], 0)} g at each meal.`, `Proteína: uns ${fx(pc[0], 0)}–${fx(pc[1], 0)} g em cada refeição.`)}</p>
<p class="mut">${tca ? nuL('Lo que respondiste en tu valoración lo lleva mejor un profesional. Abre la consulta para ver cómo seguir.', 'What you answered in your assessment is better handled by a professional. Open the consultation to see how to go on.', 'O que você respondeu na avaliação é melhor acompanhado por um profissional. Abra a consulta para ver como seguir.')
    : P.length ? nuL('Tu prioridad de la semana', 'Your priority this week', 'A sua prioridade da semana') + `: <b style="color:var(--tx)">${P[0][1]}</b>.`
    : R.n >= 3 ? nuL('Tu semana va bien: no hay nada urgente que cambiar.', 'Your week is going well: nothing urgent to change.', 'A sua semana vai bem: nada urgente para mudar.')
    : nuL(`Anota todo lo que comes al menos 3 días (llevas ${R.n}) y te digo cuál es tu prioridad de la semana.`, `Log everything you eat for at least 3 days (you have ${R.n}) and I’ll tell you your priority for the week.`, `Anote tudo o que come por pelo menos 3 dias (você tem ${R.n}) e eu digo qual é a sua prioridade da semana.`)}</p>
<div class="row"><button class="mark set" data-nuabre style="flex:1">${nuL('Abrir la consulta', 'Open the consultation', 'Abrir a consulta')}</button></div>`;
  G.querySelector('[data-nuabre]').onclick = () => subOpen(nuIdx());
}
function nuTarjeta(a, day) {
  const B = $('#nuBox'); if (!B || $('#nuCard').classList.contains('hide')) return;
  const T0 = nTarget(a, day), kg = a.kg, adulto = esAdulto(a), S = nuDe(a), V = S.val ?? {}, clin = nuClin(a), tca = clin.includes('tca'), pc = nuProtComida(a);
  if (!isFinite(T0.kcal)) { B.innerHTML = `<p>${nuL('Faltan el peso o la estatura. Escríbelos en la ficha del atleta y vuelve.', 'Weight or height is missing. Add them to the athlete’s details and come back.', 'Falta o peso ou a altura. Informe na ficha do atleta e volte.')}</p>`; return; }
  const ab = (k, def) => (NU.abre[k] ?? def) ? ' open' : '';
  // 1 · valoración
  const sal = typeof salUlt === 'function' ? salUlt(a.id) : null, salOk = sal && typeof salVigente === 'function' && salVigente(sal);
  const chk = [[a.age > 0, nuL('Edad', 'Age', 'Idade'), nuL('falta la fecha de nacimiento: sin ella valen los cuidados de menores de 18', 'date of birth missing: without it the under-18 safeguards apply', 'falta a data de nascimento: sem ela valem os cuidados de menores de 18')],
    [!!a.sex, nuL('Sexo', 'Sex', 'Sexo'), nuL('falta: se usa la fórmula de hombre', 'missing: the formula for men is used', 'falta: usa-se a fórmula de homem')],
    [!!sportOf(a), nuL('Deporte', 'Sport', 'Esporte'), nuL('falta: se usan rangos de un deporte de equipo', 'missing: team-sport ranges are used', 'falta: usam-se faixas de esporte coletivo')],
    [!!salOk, nuL('Cuestionario de salud', 'Health questionnaire', 'Questionário de saúde'), nuL('sin responder o vencido (Más › Salud antes de entrenar)', 'not answered or expired (More › Health before training)', 'sem responder ou vencido (Mais › Saúde antes de treinar)')],
    [!!V.d, nuL('Preguntas de tu alimentación', 'Questions about your eating', 'Perguntas sobre a sua alimentação'), nuL('respóndelas aquí abajo', 'answer them below', 'responda aqui embaixo')]];
  const falta = chk.filter(c => !c[0]).length;
  const hVal = `<details class="nuK${clin.length ? ' nuAl' : ''}" data-nuab="val"${ab('val', falta > 0 || clin.length > 0)}><summary><h3 style="display:inline-flex"><i>1</i>${nuL('Tu valoración', 'Your assessment', 'A sua avaliação')} <small class="${falta ? 'nuFa' : 'nuOk'}" style="font-size:13px">${falta ? nuL(`faltan ${falta}`, `${falta} missing`, `faltam ${falta}`) : nuL('completa', 'complete', 'completa')}</small></h3></summary>
<p class="mut">${nuL('Lo primero que hace un nutricionista es conocerte. Con esto se calcula todo lo demás.', 'The first thing a nutritionist does is get to know you. Everything else is worked out from this.', 'A primeira coisa que um nutricionista faz é conhecer você. Com isto se calcula todo o resto.')}</p>
<ul>${[[true, nuL('Peso y estatura', 'Weight and height', 'Peso e altura'), '']].concat(chk).map(([ok, t, f]) => `<li><span class="${ok ? 'nuOk' : 'nuFa'}">${ok ? '✓' : '○'}</span> ${t}${ok ? '' : `: <span class="mut">${f}</span>`}</li>`).join('')}</ul>
<div class="row"><label>${nuL('¿Cuántas veces comes al día?', 'How many times a day do you eat?', 'Quantas vezes você come por dia?')}<select data-nucom>${[3, 4, 5, 6].map(n => `<option${n === nuComidas(a) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
<label>${nuL('¿A qué hora sueles entrenar?', 'What time do you usually train?', 'A que horas você costuma treinar?')}<input type="time" data-nuhorau value="${esc(S.horaU ?? '17:00')}"></label></div>
<p style="margin-top:12px"><b>${nuL('Marca lo que te pase. Se guarda solo en este teléfono: no se sube ni lo ve tu entrenador.', 'Tick what applies to you. It is kept only on this phone: it is not uploaded and your coach doesn’t see it.', 'Marque o que acontece com você. Fica só neste telefone: não é enviado e o seu treinador não vê.')}</b></p>
<div class="nuChk">${NU_CLIN.filter(([k]) => k !== 'emb' || a.sex !== 'M').map(([k, es, en, pt]) => `<label><input type="checkbox" data-nuclin="${k}"${V.c?.[k] ? ' checked' : ''}> <span>${nuL(es, en, pt)}</span></label>`).join('')}</div>
<div class="row"><button data-nuval class="mark set" style="flex:1">${V.d ? nuL('Guardar los cambios', 'Save changes', 'Salvar as mudanças') : nuL('Nada más: guardar mi valoración', 'Nothing else: save my assessment', 'Nada mais: salvar a minha avaliação')}</button></div>
${clin.length ? `<p><b>${tca ? nuL('Gracias por contarlo. Con la comida o el peso causando angustia, contar calorías puede empeorar las cosas: aquí no te doy cifras de calorías ni de peso.', 'Thank you for telling me. When food or weight cause distress, counting calories can make things worse: I won’t give you calorie or weight figures here.', 'Obrigado por contar. Quando a comida ou o peso causam angústia, contar calorias pode piorar as coisas: aqui não dou números de calorias nem de peso.') : nuL('Con esto, tu alimentación la debe ajustar un profesional que conozca tu caso.', 'With this, your eating should be adjusted by a professional who knows your case.', 'Com isto, a sua alimentação deve ser ajustada por um profissional que conheça o seu caso.')}</b> ${tca ? nuL('Habla con un médico o un psicólogo, y con alguien de confianza. En Psicología › Pedir ayuda están las líneas de atención.', 'Talk to a doctor or a psychologist, and to someone you trust. Psychology › Get help has the helplines.', 'Fale com um médico ou psicólogo, e com alguém de confiança. Em Psicologia › Pedir ajuda estão as linhas de atendimento.') : nuL('Ímpetu no recorta tu comida ni cambia tu objetivo por su cuenta: mantiene el de un deportista sano. Lleva este registro a tu médico o nutricionista, que decide las cantidades.', 'Ímpetu does not cut your food or change your target by itself: it keeps the one for a healthy athlete. Take this log to your doctor or dietitian, who decides the amounts.', 'O Ímpetu não corta a sua comida nem muda a sua meta por conta própria: mantém a de um atleta saudável. Leve este registro ao seu médico ou nutricionista, que decide as quantidades.')}</p>${tca ? `<div class="row"><button data-nuayuda style="flex:1">${nuL('Ver cómo pedir ayuda', 'See how to get help', 'Ver como pedir ajuda')}</button></div>` : ''}` : ''}
</details>`;
  // 2 · hoy
  const G = nuGuia(a, day), tp = nuTipo(a, day), rc = nuRangoCho(a, tp.t), ag = nAgua(a);
  const hHoy = `<div class="nuK"><h3><i>2</i>${nuL('Lo de hoy', 'Today', 'O de hoje')} <small class="mut" style="font-weight:400">${nuFecha(day)}</small></h3>
<div id="nuDiaC">${nuDiaHtml(a, day, false)}</div>
${tca ? '' : `<div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div>${nuL('Calorías', 'Calories', 'Calorias')}<b>${fx(T0.kcal, 0)}</b></div><div>${nuL('Carbohidratos', 'Carbohydrate', 'Carboidratos')}<b>${fx(T0.cho, 0)} g</b><small>${fx(T0.cho / kg, 1)} g/kg · ${nuL('rango', 'range', 'faixa')} ${rc[0]}–${rc[1]}</small></div><div>${nuL('Proteína', 'Protein', 'Proteína')}<b>${fx(T0.prot, 0)} g</b><small>${fx(pc[0], 0)}–${fx(pc[1], 0)} g ${nuL('por comida', 'per meal', 'por refeição')}</small></div><div>${nuL('Grasas', 'Fat', 'Gorduras')}<b>${fx(T0.fatG, 0)} g</b></div></div>`}
${tp.t === 'des' ? `<p>${nuL('Hoy descansas: reparte la proteína igual que siempre, come verduras y fruta, y no te saltes comidas: el cuerpo se repara en el descanso.', 'You rest today: spread your protein as always, eat vegetables and fruit, and don’t skip meals: the body repairs itself at rest.', 'Hoje você descansa: distribua a proteína como sempre, coma verduras e fruta, e não pule refeições: o corpo se recupera no descanso.')}</p>`
    : `<div class="row"><label>${nuL('¿A qué hora entrenas hoy?', 'What time do you train today?', 'A que horas você treina hoje?')}<input type="time" data-nuhora value="${esc(G.hh)}"></label></div>
<ul class="nuT">${G.L.map(([h, t]) => `<li><b class="h">${h}</b><span>${t}</span></li>`).join('')}</ul>
<p class="mut">${nuL(`Bebida: llega bien hidratado (orina clara) y, al entrenar, entre 0,4 y 0,8 litros por hora según el calor y lo que sudes. Tu referencia de un día sin entrenar son ${fx(ag, 0)} ml.`, `Fluids: arrive well hydrated (pale urine) and, while training, between 0.4 and 0.8 litres an hour depending on the heat and how much you sweat. Your reference for a day without training is ${fx(ag, 0)} ml.`, `Bebida: chegue bem hidratado (urina clara) e, no treino, entre 0,4 e 0,8 litro por hora conforme o calor e o quanto você sua. A sua referência de um dia sem treinar são ${fx(ag, 0)} ml.`)}</p>`}
<div class="row">${tp.t === 'comp' ? `<button data-nuir="comp" class="mark set" style="flex:1">${nuL('Preparar el día de competición', 'Prepare competition day', 'Preparar o dia de competição')}</button>` : ''}<button data-nuir="plan" style="flex:1">${nuL('Ver mi plan de comidas', 'See my meal plan', 'Ver o meu plano de refeições')}</button><button data-nuir="sudor" style="flex:1">${nuL('Medir cuánto sudo', 'Measure how much I sweat', 'Medir o quanto eu suo')}</button></div></div>`;
  // 3 · revisión de la semana
  const R = nuSemana(a); let hRev;
  if (tca) hRev = `<p>${nuL('Aquí no hay revisión con cifras. Si te ayuda, sigue anotando lo que comes para enseñárselo a quien te acompaña.', 'There is no review with figures here. If it helps, keep logging what you eat to show it to whoever supports you.', 'Aqui não há revisão com números. Se ajudar, continue anotando o que come para mostrar a quem acompanha você.')}</p>`;
  else if (R.n < 3) hRev = `<p>${nuL(`Para revisar tu semana hacen falta al menos 3 días con todo lo que comiste (3 alimentos o más por día). Llevas ${R.n} de los últimos 7.`, `To review your week at least 3 days with everything you ate are needed (3 foods or more a day). You have ${R.n} of the last 7.`, `Para revisar a sua semana são necessários pelo menos 3 dias com tudo o que você comeu (3 alimentos ou mais por dia). Você tem ${R.n} dos últimos 7.`)}</p><div class="row"><button data-nuir="anota" class="mark set" style="flex:1">${nuL('Anotar lo que comí', 'Log what I ate', 'Anotar o que comi')}</button></div>`;
  else { const P = nuPrioridades(a, R), aj = nuAjuste(a, R), est = (ok, t) => `<span class="${ok ? 'nuOk' : 'nuFa'}">${t}</span>`, enR = R.kcal >= R.meta * 0.9 && R.kcal <= R.meta * 1.1;
    hRev = `<div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div>${nuL('Días anotados', 'Days logged', 'Dias anotados')}<b>${R.n}/7</b></div>
<div>${nuL('Calorías, media', 'Calories, average', 'Calorias, média')}<b>${fx(R.kcal, 0)}</b><small>${nuL('objetivo', 'target', 'meta')} ${fx(R.meta, 0)} · ${enR ? est(1, nuL('en rango', 'in range', 'na faixa')) : R.kcal < R.meta ? est(0, nuL('por debajo', 'below', 'abaixo')) : adulto ? est(0, nuL('por encima', 'above', 'acima')) : nuL('por encima', 'above', 'acima')}</small></div>
<div>${nuL('Proteína, media', 'Protein, average', 'Proteína, média')}<b>${fx(R.p, 0)} g</b><small>${fx(R.p / kg, 1)} g/kg · ${nuL('objetivo', 'target', 'meta')} ${fx(R.pMeta, 0)} g</small></div>
<div>${nuL('Comidas con proteína suficiente', 'Meals with enough protein', 'Refeições com proteína suficiente')}<b>${fx(R.np, 1)}</b><small>${nuL('al día, de', 'a day, of', 'por dia, de')} ${MEALS.length}</small></div>
<div>${nuL('Frutas y verduras', 'Fruit and vegetables', 'Frutas e verduras')}<b>${fx(R.fv, 0)} g</b><small>${nuL('al día · meta 400 g', 'a day · goal 400 g', 'por dia · meta 400 g')}</small></div>
${isFinite(R.ml) ? `<div>${nuL('Agua, media', 'Water, average', 'Água, média')}<b>${fx(R.ml, 0)} ml</b><small>${nuL('referencia', 'reference', 'referência')} ${fx(ag, 0)} ml</small></div>` : ''}
${adulto && isFinite(R.ritmo) && !clin.length ? `<div>${nuL('Peso', 'Weight', 'Peso')}<b>${R.ritmo >= 0 ? '+' : ''}${fx(R.ritmo * 100, 2)} %</b><small>${nuL('por semana', 'a week', 'por semana')}</small></div>` : ''}</div>
${!adulto && isFinite(R.ritmo) && R.ritmo < -0.005 ? `<div class="nuPri"><b>${nuL('Su peso viene bajando', 'Their weight has been dropping', 'O peso vem caindo')}</b><small>${nuL('En alguien que está creciendo conviene que lo vea un médico, junto a la familia.', 'In someone who is still growing it is worth having a doctor look at it, together with the family.', 'Em quem está crescendo convém que um médico veja, junto com a família.')}</small></div>` : ''}
<p style="margin-top:12px"><b>${P.length ? (P.length === 1 ? nuL('Tu prioridad de esta semana', 'Your priority this week', 'A sua prioridade desta semana') : nuL('Tus prioridades de esta semana, en orden', 'Your priorities this week, in order', 'As suas prioridades desta semana, em ordem')) : nuL('Vas bien: sigue como estás', 'You are doing well: carry on', 'Você vai bem: continue assim')}</b></p>
${P.length ? P.slice(0, 3).map(([, t, d], i) => `<div class="nuPri"><b>${i + 1}. ${t}</b><small>${d}</small></div>`).join('') : `<p class="mut">${nuL('Calorías, proteína, frutas y verduras y agua están donde deben. Mantén el registro para ver que siga así.', 'Calories, protein, fruit and vegetables and water are where they should be. Keep logging to see it stays that way.', 'Calorias, proteína, frutas e verduras e água estão onde devem. Mantenha o registro para ver que continue assim.')}</p>`}
${aj ? `<div class="nuPri"><b>${nuL('Ajuste del objetivo', 'Target adjustment', 'Ajuste da meta')}</b><small>${aj.por} ${aj.espera ? nuL(`Ya lo ajustaste hace poco: espera ${aj.espera} días para ver el efecto antes de volver a cambiarlo.`, `You adjusted it recently: wait ${aj.espera} days to see the effect before changing it again.`, `Você ajustou há pouco: espere ${aj.espera} dias para ver o efeito antes de mudar de novo.`) : nuL(`Un nutricionista movería el objetivo un 5 % y volvería a mirar en dos semanas.`, `A nutritionist would move the target by 5% and look again in two weeks.`, `Um nutricionista mexeria a meta em 5 % e olharia de novo em duas semanas.`)}</small>${aj.espera ? '' : `<div class="row"><button data-nuadj="${aj.d}" class="mark set" style="flex:1">${aj.d > 0 ? nuL('Subir mi objetivo un 5 %', 'Raise my target by 5%', 'Subir a minha meta em 5 %') : nuL('Bajar mi objetivo un 5 %', 'Lower my target by 5%', 'Baixar a minha meta em 5 %')}</button></div>`}</div>` : ''}
${nuAdj(a) ? `<p class="mut">${nuL(`Tu objetivo lleva un ajuste de ${nuAdj(a) > 0 ? '+' : ''}${nuAdj(a)} %.`, `Your target carries an adjustment of ${nuAdj(a) > 0 ? '+' : ''}${nuAdj(a)}%.`, `A sua meta leva um ajuste de ${nuAdj(a) > 0 ? '+' : ''}${nuAdj(a)} %.`)} <button data-nuadj="0" style="padding:4px 10px">${nuL('Quitarlo', 'Remove it', 'Tirar')}</button></p>` : ''}
<p class="mut">${nuL('Sale de los días con 3 alimentos anotados o más, entre los 7 anteriores a hoy. Lo que no se anota no se ve.', 'It comes from the days with 3 or more foods logged, among the 7 before today. What isn’t logged can’t be seen.', 'Sai dos dias com 3 alimentos anotados ou mais, entre os 7 anteriores a hoje. O que não é anotado não aparece.')}</p>`; }
  // 4 · cuándo ir a un profesional
  const hPro = `<details class="nuK" data-nuab="pro"${ab('pro', false)}><summary><h3 style="display:inline-flex"><i>4</i>${nuL('Cuándo ir a un profesional', 'When to see a professional', 'Quando procurar um profissional')}</h3></summary>
<p>${nuL('Esta guía es la de un deportista sano. Pide cita con un nutricionista o un médico si:', 'This guidance is for a healthy athlete. Book a dietitian or a doctor if:', 'Este guia é o de um atleta saudável. Marque com um nutricionista ou um médico se:')}</p>
<ul><li>${nuL('Tienes una enfermedad, tomas medicinas a diario, estás embarazada o dando pecho.', 'You have a medical condition, take daily medicines, are pregnant or breastfeeding.', 'Você tem uma doença, toma remédios todos os dias, está grávida ou amamentando.')}</li>
<li>${nuL('La comida o tu peso te causan angustia, te saltas comidas a propósito o comes a escondidas.', 'Food or your weight cause you distress, you skip meals on purpose or eat in secret.', 'A comida ou o seu peso causam angústia, você pula refeições de propósito ou come escondido.')}</li>
<li>${nuL('Bajas de peso sin buscarlo, estás cansado casi siempre, te lesionas o te enfermas más, o se te va la regla.', 'You lose weight without meaning to, are tired most of the time, get injured or ill more often, or your period stops.', 'Você perde peso sem querer, está cansado quase sempre, se lesiona ou adoece mais, ou a menstruação para.')}</li>
<li>${nuL('Tienes menos de 18 años y te preocupa el peso: eso lo ve un médico junto a tu familia, sin dietas por tu cuenta.', 'You are under 18 and worried about weight: a doctor looks at that together with your family, with no diets on your own.', 'Você tem menos de 18 anos e se preocupa com o peso: isso um médico vê junto com a sua família, sem dietas por conta própria.')}</li>
<li>${nuL('Compites por categoría de peso o preparas una prueba muy larga: ahí el plan a medida marca la diferencia.', 'You compete in a weight class or are preparing a very long event: that is where a made-to-measure plan makes the difference.', 'Você compete por categoria de peso ou prepara uma prova muito longa: aí o plano sob medida faz a diferença.')}</li></ul>
<p class="mut">${nuL('Ímpetu no diagnostica ni trata. Fuentes: posición conjunta de nutrición y rendimiento (Thomas, Erdman y Burke 2016), carbohidratos para entrenar y competir (Burke 2011), proteína (Jäger 2017; Morton 2018), energía disponible (Mountjoy 2023) y frutas y verduras (OMS). Los cortes del tipo de día, el ±10 % y el ajuste de 5 % son criterios propios de Ímpetu dentro de esas guías.', 'Ímpetu does not diagnose or treat. Sources: joint position on nutrition and performance (Thomas, Erdman and Burke 2016), carbohydrates for training and competition (Burke 2011), protein (Jäger 2017; Morton 2018), energy availability (Mountjoy 2023) and fruit and vegetables (WHO). The day-type cut-offs, the ±10% and the 5% adjustment are Ímpetu’s own criteria within those guidelines.', 'O Ímpetu não diagnostica nem trata. Fontes: posição conjunta de nutrição e rendimento (Thomas, Erdman e Burke 2016), carboidratos para treinar e competir (Burke 2011), proteína (Jäger 2017; Morton 2018), energia disponível (Mountjoy 2023) e frutas e verduras (OMS). Os cortes do tipo de dia, o ±10 % e o ajuste de 5 % são critérios próprios do Ímpetu dentro dessas diretrizes.')}</p></details>`;
  B.innerHTML = `<p class="mut" style="margin-top:0">${nuL('El orden de una consulta de nutrición deportiva: conocerte, calcular lo que necesitas hoy, y revisar cómo va la semana para cambiar una sola cosa cada vez.', 'The order of a sports nutrition consultation: getting to know you, working out what you need today, and reviewing how the week is going so as to change one thing at a time.', 'A ordem de uma consulta de nutrição esportiva: conhecer você, calcular o que precisa hoje e revisar como vai a semana para mudar uma coisa de cada vez.')}${adulto ? '' : ' ' + nuL('Con menos de 18 años, o sin fecha de nacimiento, aquí no hay dietas para bajar de peso: se trata de comer suficiente para crecer, entrenar y recuperarse.', 'Under 18, or with no date of birth, there are no weight-loss diets here: it is about eating enough to grow, train and recover.', 'Com menos de 18 anos, ou sem data de nascimento, aqui não há dietas para emagrecer: trata-se de comer o suficiente para crescer, treinar e se recuperar.')}</p>`
    + hVal + hHoy + `<div class="nuK"><h3><i>3</i>${nuL('Revisión de tu semana', 'Your weekly review', 'Revisão da sua semana')}</h3>${hRev}</div>` + hPro;
  nuDiaEv($('#nuDiaC'), a, day);
}
function nuClic(e) {
  const a = athlete(), b = e.target.closest('button'); if (!b) return;
  if (b.dataset.nuval != null) { const c = {}; $$('#nuBox [data-nuclin]').forEach(x => { if (x.checked) c[x.dataset.nuclin] = 1; });
    nuSet(a, S => { S.val = { ...(S.val ?? {}), c, com: +$('#nuBox [data-nucom]').value, d: dayKey(Date.now()) }; S.horaU = $('#nuBox [data-nuhorau]').value || '17:00'; });
    NU.abre.val = Object.keys(c).length > 0; renderNutri(); if (typeof hechoTras === 'function') hechoTras(); return; }
  if (b.dataset.nuadj != null) { const d = +b.dataset.nuadj; nuSet(a, S => { if (!d) { delete S.adj; delete S.adjD; } else { S.adj = Math.max(-10, Math.min(15, (+S.adj || 0) + d)); S.adjD = new Date().toISOString(); } }); return renderNutri(); }
  if (b.dataset.nuayuda != null) { if (typeof asisIr === 'function') return asisIr('psi:ayuda'); return setMode('psico'); }
  const k = b.dataset.nuir; if (!k) return;
  if (k === 'plan') return subOpen(2); if (k === 'anota') return subOpen(1);
  const t = TOOLS.find(x => x.t.startsWith(k === 'comp' ? 'Día de competición' : 'Tasa de sudoración')); if (t) { const was = mode; setMode('tools'); if (mode !== was && typeof tabPon === 'function') tabPon(was); toolOpen(t); }
}
function nuCambio(e) {
  const a = athlete(), x = e.target;
  if (x.dataset.nuhora != null && x.value) { const day = nDay(); nuSet(a, S => { (S.hora ??= {})[day] = x.value; const K = Object.keys(S.hora).sort(); K.slice(0, Math.max(0, K.length - 30)).forEach(k => delete S.hora[k]); }); nuTarjeta(a, day); }
}
nuCss(); nuMonta();
$('#nQ')?.addEventListener('input', () => { NU.pie = null; });
