// expediente.js — para el entrenador: todo lo que cada atleta ha registrado, en un solo sitio, y las novedades del equipo.
// «Expediente» (exAbrir): la ficha general del atleta y cada registro suyo por fecha, con filtros por tipo.
// «Novedades» (exNovedades): lo que los atletas registraron en su teléfono y llegó a este desde la última vez que se miró.
// No guarda nada nuevo: lee lo que este teléfono ya tiene del equipo. Lo visto y lo que llegó se anota solo aquí (saltolab_nov, en app.js).
// Los textos van en español y se traducen con i18n/en.json y pt.json, como el resto de la app.
const EX = { v: 'nov', id: null, f: 'todo', n: 40, antes: { v: 0, a: {} }, de: null };
const EX_F = [['todo', 'Todo'], ['test', 'Tests'], ['act', 'Actividades'], ['salto', 'Saltos y sprints'], ['cuerpo', 'Cuerpo'], ['bien', 'Bienestar'], ['les', 'Lesiones'], ['meta', 'Metas y 1RM'], ['video', 'Vídeos'], ['nut', 'Alimentación']];
const EX_DE = { jump: 'salto', sprint: 'salto', test: 'test', session: 'act', body: 'cuerpo', wellness: 'bien', injury: 'les', goal: 'meta', rm: 'meta', video: 'video' };
const EX_IC = { jump: 'sube', sprint: 'rayo', test: 'medir', session: 'pesa', body: 'atleta', wellness: 'corazon', injury: 'curita', goal: 'diana', rm: 'pesa', video: 'video' };
const exIc = k => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const exAtl = id => db.athletes.find(a => a.id === id);
// los atletas del entrenador: sin su propia ficha y sin el atleta de ejemplo vacío
const exLista = () => { const s = selfId(); return db.athletes.filter(a => a.id !== s && !(a.name === 'Atleta 1' && !db.jumps.some(j => j.athlete === a.id))).sort((x, y) => x.name.localeCompare(y.name)); };
const exDia = d => new Date(d).toLocaleDateString(LOC, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const exHora = d => { const t = new Date(d); return /T\d\d:\d\d/.test(String(d)) && (t.getHours() || t.getMinutes()) ? t.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }) : ''; };
function exHace(t) {   // cuándo llegó a este teléfono
  const m = Math.max(0, Math.round((Date.now() - t) / 6e4));
  if (m < 2) return '<span>ahora mismo</span>'; if (m < 60) return `<span>hace ${m} min</span>`; if (m < 60 * 20) return `<span>hace ${Math.round(m / 60)} h</span>`;
  const d = Math.round((Date.parse(dayKey(Date.now())) - Date.parse(dayKey(t))) / 864e5);
  return d <= 1 ? '<span>ayer</span>' : `<span>hace ${d} días</span>`;   // «hace {} días» ya está en los diccionarios
}

// todo lo de un atleta que hay en este teléfono, lo midiera quien lo midiera: [{ k tipo, x registro, t fecha }]
function exTodo(aid) {
  const L = [];
  // el 1RM que salió de un test hecho ese mismo momento ya se ve como ese test: no se repite
  const rep = x => db.tests.some(t => t.test === 'rm1' && t.athlete === aid && t.ex === x.ex && Math.abs(Date.parse(t.date) - Date.parse(x.date)) < 6e5);
  Object.keys(EX_DE).forEach(k => LISTS[k]().forEach(x => { if (x.athlete === aid && !(k === 'rm' && rep(x))) L.push({ k, x, t: Date.parse(x.date) || 0 }); }));
  return L.sort((p, q) => q.t - p.t);
}
// cómo se dice cada registro: título, cifra y detalle (todo ya escapado). Cada palabra va en su propio <span> y las cifras fuera, para que se traduzca sola
function exTxt(k, x) {
  const sp = s => `<span>${s}</span>`, une = L => L.filter(Boolean).join(' · ');
  if (k === 'jump') return [`${sp('Salto')} <span translate="no">${esc(x.type)}</span>`, isFinite(x.h) ? fx(x.h, 1, 'cm') : '',
    une([x.rsi > 0 ? `RSI ${fx(x.rsi, 2)}` : '', x.load > 0 ? `${sp('carga')} ${fx(x.load, 0, 'kg')}` : '', x.n > 1 ? `${x.n} ${sp('saltos')}` : ''])];
  if (k === 'sprint') { const u = x.splits?.at(-1); return [sp('Sprint'), u ? `${fx(u[0], 0, 'm')} · ${fx(u[1], 2, 's')}` : '', x.vmax > 0 ? `${sp('velocidad máxima')} ${fx(x.vmax, 2, 'm/s')}` : '']; }
  if (k === 'test') { const c = String(testCells(x)).match(/^<td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td>$/);
    return [testName(x), c ? c[1] : String(testCells(x)).replace(/<\/td><td>/g, ' · ').replace(/<\/?td>/g, ''), c ? c[2] : '']; }
  if (k === 'session') return [AC_T.includes(x.type) ? sp(esc(x.type)) : `${sp('Sesión')}: ${sp(esc(x.type || 'Otro'))}`, `${Math.round(x.min)} min`,
    une([x.rpe > 0 ? `${sp('esfuerzo')} ${fx(x.rpe, x.rpe % 1 ? 1 : 0)}/10` : '', x.load > 0 ? `${sp('carga')} ${Math.round(x.load)} ${sp('UA')}` : '', x.km > 0 ? fx(x.km, 2, 'km') : '',
      Array.isArray(x.ej) && x.ej.length ? `${x.ej.length} ${sp(x.ej.length === 1 ? 'ejercicio con series' : 'ejercicios con series')}` : ''])];
  if (k === 'body') return [sp('Medición del cuerpo'), uPesoTxt(x.kg),
    une([x.fat > 0 ? `${sp('grasa')} ${fx(x.fat, 1, '%')}` : '', x.waist > 0 ? `${sp('cintura')} ${fx(x.waist, 1, 'cm')}` : '', Array.isArray(x.soma) ? `${sp('somatotipo')} ${x.soma.map(v => fx(v, 1)).join(' – ')}` : ''])];
  if (k === 'wellness') return [sp('Bienestar del día'), `${x.score}/25`, x.hrs > 0 ? `${fx(x.hrs, 1)} h ${sp('de sueño')}` : ''];
  if (k === 'injury') { const S = ['', 'leve', 'moderada', 'grave'], l = String(x.side ?? ''), lado = /^der/i.test(l) ? 'lado derecho' : /^izq/i.test(l) ? 'lado izquierdo' : /^amb/i.test(l) ? 'ambos lados' : '';
    return [`${sp('Lesión')}: ${sp(esc(x.zone ?? ''))}`, S[x.sev] ? sp(S[x.sev]) : '', une([lado && sp(lado), x.alta ? sp('con alta') : sp('sin alta todavía')])]; }
  if (k === 'goal') return [`${sp('Meta')}: ${sp(esc(x.metric ?? ''))}`, isFinite(x.target) ? fx(x.target, x.target % 1 ? 2 : 0) : '', x.deadline ? `${sp('fecha límite')} ${new Date(x.deadline + (String(x.deadline).length === 10 ? 'T12:00' : '')).toLocaleDateString(LOC)}` : ''];
  if (k === 'rm') return [`1RM <span>${esc(x.ex ?? '')}</span>`, fx(x.kg, x.kg % 1 ? 1 : 0, 'kg'), x.m === 'e' ? sp('estimado con repeticiones') : x.m === 'd' ? sp('test directo') : ''];
  if (k === 'video') return [sp('Vídeo'), x.dur > 0 ? `${Math.round(x.dur)} s` : '', x.txt ? `<span translate="no">${esc(x.txt)}</span>` : ''];
  return [esc(k), '', ''];
}
function exFila({ k, x }, nuevo, conNombre) {
  let t, v, d; try { [t, v, d] = exTxt(k, x); } catch { [t, v, d] = [esc(k), '', '']; }
  const ic = k === 'session' ? ({ Carrera: 'correr', Ciclismo: 'bici', Caminata: 'caminar' }[x.type] ?? 'pesa') : EX_IC[k], h = exHora(x.date);
  return `<li class="exR${nuevo ? ' nv' : ''}"><i class="exI k-${EX_DE[k]}">${exIc(ic)}</i><div><b>${t}</b>${d ? `<small>${d}</small>` : ''}${conNombre ? `<small class="exCu2">${new Date(x.date).toLocaleDateString(LOC, { day: 'numeric', month: 'short' })}${h ? ' · ' + h : ''}</small>` : h ? `<small class="exCu2">${h}</small>` : ''}</div>`
    + `<span class="exV">${v || ''}${nuevo ? '<em>Nuevo</em>' : ''}</span></li>`;
}

// ---------- la ventana ----------
function exCss() {
  if ($('#exCss')) return; const s = document.createElement('style'); s.id = 'exCss';
  s.textContent = `
#exDlg { width:min(720px, 100%); max-height:92dvh; padding:0 !important; display:none; flex-direction:column; overflow:hidden; }
#exDlg[open] { display:flex; }
#exDlg .exCab { flex:none; padding:16px 16px 10px; border-bottom:1px solid var(--line); }
#exDlg .exTop { display:flex; align-items:center; gap:10px; }
#exDlg .exTop h2 { flex:1; min-width:0; margin:0; font:600 19px/1.2 var(--num); letter-spacing:-.01em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#exDlg .exX { flex:none; display:grid; place-items:center; width:38px; height:38px; padding:0; border-radius:12px; background:var(--raise); border:1px solid var(--line); color:var(--tx); }
#exDlg .exX .ic { width:18px; height:18px; }
#exDlg .exQuien { display:flex; align-items:center; gap:12px; margin-top:12px; }
#exDlg .exQuien .av { flex:none; width:48px; height:48px; font-size:17px; }
#exDlg .exQuien > div { flex:1; min-width:0; } #exDlg .exQuien b { display:block; font-size:17px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#exDlg .exQuien small { display:block; color:var(--mut); font-size:13px; }
#exDlg .exSel { max-width:46%; padding:8px 10px; border-radius:10px; font-size:13px; }
#exDlg .exFil { display:flex; gap:6px; margin:12px -16px 0; padding:0 16px 2px; overflow-x:auto; scrollbar-width:none; } #exDlg .exFil::-webkit-scrollbar { display:none; }
#exDlg .exFil button { flex:none; padding:7px 12px; border-radius:999px; font-size:13px; background:var(--raise); border:1px solid var(--line); color:var(--tx); white-space:nowrap; }
#exDlg .exFil button[aria-pressed="true"] { background:var(--acc); border-color:var(--acc); color:var(--onacc); font-weight:600; }
#exDlg .exFil button i { font-style:normal; opacity:.75; margin-left:4px; font-family:var(--num); }
#exDlg .exCu { flex:1; min-height:0; overflow-y:auto; padding:14px 16px calc(18px + env(safe-area-inset-bottom)); overscroll-behavior:contain; }
#exDlg h3 { margin:16px 0 8px; font-size:12px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--mut); } #exDlg h3:first-child { margin-top:0; }
#exDlg .exFicha { display:grid; grid-template-columns:repeat(auto-fill, minmax(136px, 1fr)); gap:8px; margin:0; }
#exDlg .exFicha div { padding:9px 11px; border-radius:12px; background:var(--raise); border:1px solid var(--line); min-width:0; }
#exDlg .exFicha dt { font-size:11px; color:var(--mut); } #exDlg .exFicha dd { margin:2px 0 0; font:600 15px/1.25 var(--num); overflow-wrap:anywhere; }
#exDlg .exAcc { display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; } #exDlg .exAcc button { flex:1 1 140px; padding:9px 10px; font-size:13px; }
#exDlg ul.exL { list-style:none; margin:0; padding:0; }
#exDlg .exR { display:flex; align-items:center; gap:11px; padding:9px 0; border-bottom:1px solid var(--line); }
#exDlg .exR:last-child { border-bottom:0; }
#exDlg .exR > div { flex:1; min-width:0; } #exDlg .exR b { display:block; font-size:14px; font-weight:600; overflow-wrap:anywhere; }
#exDlg .exR small { display:block; color:var(--mut); font-size:12px; line-height:1.35; overflow-wrap:anywhere; }
#exDlg .exR .ic.t { width:13px; height:13px; vertical-align:-2px; margin-right:3px; }
#exDlg .exI { flex:none; display:grid; place-items:center; width:34px; height:34px; border-radius:10px; background:color-mix(in srgb, var(--acc) 12%, transparent); color:var(--acc); font-style:normal; }
#exDlg .exI .ic { width:17px; height:17px; }
#exDlg .exI.k-act { background:color-mix(in srgb, var(--cyan) 14%, transparent); color:var(--cyan); }
#exDlg .exI.k-bien, #exDlg .exI.k-les { background:color-mix(in srgb, var(--hot) 14%, transparent); color:var(--hot); }
#exDlg .exI.k-cuerpo, #exDlg .exI.k-meta { background:color-mix(in srgb, var(--gold) 14%, transparent); color:var(--gold); }
#exDlg .exV { flex:none; max-width:46%; text-align:right; font:600 14px/1.25 var(--num); } #exDlg .exV b { display:inline; font:inherit; }
#exDlg .exV em { display:block; margin-top:3px; font:700 10px/1 Inter, system-ui, sans-serif; font-style:normal; letter-spacing:.05em; text-transform:uppercase; color:var(--hot); }
#exDlg .exR.nv .exI { box-shadow:0 0 0 2px color-mix(in srgb, var(--hot) 55%, transparent); }
#exDlg .exMas { display:block; width:100%; margin-top:10px; }
#exDlg .exGr { margin:0 0 12px; padding:12px; border-radius:14px; background:var(--raise); border:1px solid var(--line); }
#exDlg .exGr.nv { border-color:color-mix(in srgb, var(--acc) 50%, transparent); }
#exDlg .exGrT { display:flex; align-items:center; gap:10px; width:100%; padding:0; background:none; border:0; color:var(--tx); text-align:left; }
#exDlg .exGrT .av { flex:none; width:38px; height:38px; font-size:14px; } #exDlg .exGrT > span:nth-child(2) { flex:1; min-width:0; }
#exDlg .exGrT b { display:block; font-size:15px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } #exDlg .exGrT small { display:block; color:var(--mut); font-size:12px; }
#exDlg .exGrT .chev { flex:none; width:16px; height:16px; color:var(--mut); rotate:-90deg; }
#exDlg .exGr ul.exL { margin-top:6px; } #exDlg .exGr .exR { padding:7px 0; }
#exDlg .exNota { margin:10px 0 0; font-size:12.5px; color:var(--mut); }
#exDlg .exVacio { padding:26px 8px; text-align:center; color:var(--mut); } #exDlg .exVacio .ic { width:34px; height:34px; margin-bottom:8px; color:var(--line2); }
#exDlg table.exT { width:100%; border-collapse:collapse; font-size:13px; } #exDlg table.exT td { padding:7px 4px; border-bottom:1px solid var(--line); vertical-align:top; }
#exDlg table.exT td:last-child { text-align:right; color:var(--mut); white-space:nowrap; } #exDlg table.exT tr:last-child td { border-bottom:0; }
@media (max-width:520px) { #exDlg .exSel { max-width:40%; } #exDlg .exV { max-width:42%; font-size:13px; } }`;
  document.head.append(s);
}
function exDlg() {
  exCss(); let d = $('#exDlg'); if (d) return d;
  d = document.createElement('dialog'); d.id = 'exDlg'; d.setAttribute('aria-labelledby', 'exTit');
  d.innerHTML = '<div class="exCab"></div><div class="exCu"></div>'; document.body.append(d);
  d.addEventListener('click', e => {
    if (e.target === d) return d.close();
    const b = e.target.closest('[data-ex]'); if (!b) return; const k = b.dataset.ex, v = b.dataset.v;
    if (k === 'cerrar') d.close();
    else if (k === 'volver') { EX.v = 'nov'; EX.de = null; exPinta(true); }
    else if (k === 'f') { EX.f = v; EX.n = 40; exPinta(true); }
    else if (k === 'mas') { EX.n += 60; exPinta(); }
    else if (k === 'atl') exVer(v, 'nov');
    else if (k === 'visto') { EX.antes = { v: Date.now(), a: {} }; const o = novDb(); o.v = Date.now(); novPon(o); exPinta(); }
    else if (k === 'hoy') { d.close(); $('#athlete').value = EX.id; refresh(); setMode('home'); scrollTo({ top: 0 }); }
    else if (k === 'invitar') { d.close(); $('#teamErr').textContent = ''; showTeam(); showCoach(); renderGroups(); $('#teamDlg').showModal(); }
  });
  d.addEventListener('change', e => { if (e.target.matches('.exSel') && e.target.value) exVer(e.target.value, EX.de); });
  d.addEventListener('cancel', e => { if (EX.v === 'atl' && EX.de === 'nov') { e.preventDefault(); EX.v = 'nov'; EX.de = null; exPinta(true); } });   // «atrás» vuelve a las novedades antes de cerrar
  d.addEventListener('close', () => { if (typeof renderEqLista === 'function') renderEqLista(); if (mode === 'home') refresh(); });
  return d;
}
function exAntes() { const o = novDb(); EX.antes = { v: o.v, a: { ...o.a } }; }   // lo que estaba sin ver al abrir sigue marcado «Nuevo» mientras la ventana está abierta
const exEsNuevo = x => x[3] > Math.max(EX.antes.v, +EX.antes.a[x[2]] || 0);
function exVer(id, de) {   // el expediente de un atleta; al abrirlo, lo suyo queda visto
  if (!exAtl(id)) return; EX.v = 'atl'; EX.id = id; EX.f = 'todo'; EX.n = 40; EX.de = de ?? null;
  const o = novDb(); o.a[id] = Date.now(); novPon(o); exPinta(true);
}
function exAbrir(id) { if (!exAtl(id)) return; const d = exDlg(); if (!d.open) exAntes(); exVer(id, d.open ? EX.de : null); if (!d.open) d.showModal(); }
function exNovedades() {   // lo que llegó de los atletas; al abrirlas quedan vistas
  const d = exDlg(); if (!d.open) exAntes(); EX.v = 'nov'; EX.de = null;
  const o = novDb(); o.v = Date.now(); novPon(o); exPinta(true); if (!d.open) d.showModal();
}
function exLlega() { if ($('#exDlg')?.open) exPinta(); }   // llegó algo mientras se mira
document.addEventListener('click', e => { const b = e.target.closest?.('[data-exp]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if ($('#pnDlg')?.open) $('#pnDlg').close(); exAbrir(b.dataset.exp); });

function exPinta(arriba) {
  const d = $('#exDlg'); if (!d) return; const cu = d.querySelector('.exCu'), y = cu.scrollTop;
  if (EX.v === 'atl' && !exAtl(EX.id)) { EX.v = 'nov'; EX.de = null; }
  const [cab, cuerpo] = EX.v === 'atl' ? exAtleta(exAtl(EX.id)) : exNov();
  d.querySelector('.exCab').innerHTML = cab; cu.innerHTML = cuerpo; cu.scrollTop = arriba ? 0 : y;
}
const exCerrar = '<button class="exX" data-ex="cerrar" aria-label="Cerrar">' + exIc('no') + '</button>';

// ---------- expediente de un atleta ----------
function exAtleta(a) {
  const T = exTodo(a.id), g = db.groups.find(x => x.id === a.grp), dep = SPORTS[sportOf(a)]?.n, ed = edadDe(a.birth) ?? (a.age > 0 ? a.age : null);
  const nv = new Set(novDb().L.filter(x => x[2] === a.id && exEsNuevo(x)).map(x => x[0]));
  const foods = db.foods.filter(f => f.athlete === a.id), cuenta = {}; T.forEach(r => cuenta[EX_DE[r.k]] = (cuenta[EX_DE[r.k]] || 0) + 1); cuenta.todo = T.length; cuenta.nut = new Set(foods.map(f => dayKey(f.date))).size;
  const C = exLista(), sel = C.length > 1 ? `<select class="exSel" aria-label="Cambiar de atleta" translate="no">${C.map(x => `<option value="${esc(x.id)}"${x.id === a.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : '';
  const cab = `<div class="exTop">${EX.de === 'nov' ? `<button class="exX" data-ex="volver" aria-label="Volver a las novedades"><svg class="ic" style="rotate:90deg" aria-hidden="true"><use href="#i-chev"/></svg></button>` : ''}<h2 id="exTit">Expediente</h2>${sel}${exCerrar}</div>`
    + `<div class="exQuien"><span class="av">${avHtml(a.foto, a.name)}</span><div><b translate="no">${esc(a.name)}</b><small>${[g ? `<span translate="no">${esc(grpNom(g))}</span>` : '', dep ? `<span>${esc(dep)}</span>` : '', a.pos ? `<span>${esc(a.pos)}</span>` : ''].filter(Boolean).join(' · ') || '<span>Sin equipo</span>'}</small></div></div>`
    + `<div class="exFil" role="group" aria-label="Filtrar por tipo">${EX_F.filter(([k]) => k === 'todo' || cuenta[k]).map(([k, n]) => `<button data-ex="f" data-v="${k}" aria-pressed="${EX.f === k}"><span>${n}</span><i>${cuenta[k] || 0}</i></button>`).join('')}</div>`;
  if (EX.f !== 'todo' && !cuenta[EX.f]) EX.f = 'todo';
  let h = '';
  if (EX.f === 'todo') {
    const fechas = T.filter(r => r.t).map(r => r.t), dd = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`;
    h += '<h3>Datos generales</h3><dl class="exFicha">'
      + dd('Edad', ed != null ? `${ed} <span>años</span>` : '—') + (edadDe(a.birth) != null ? dd('Nacimiento', new Date(a.birth + 'T12:00').toLocaleDateString(LOC)) : '')
      + dd('Sexo', a.sex === 'F' ? '<span>Mujer</span>' : a.sex === 'M' ? '<span>Hombre</span>' : '—') + dd('Peso', a.kg > 0 ? uPesoTxt(a.kg) : '—') + dd('Estatura', a.cm > 0 ? uEstTxt(a.cm) : '—')
      + dd('Deporte', dep ? `<span>${esc(dep)}</span>` : '—') + (a.pos ? dd('Posición', `<span>${esc(a.pos)}</span>`) : '') + dd('Equipo', g ? `<span translate="no">${esc(grpNom(g))}</span>` : '<span>Sin equipo</span>')
      + dd('Registros', String(T.length)) + (fechas.length ? dd('Primer registro', new Date(Math.min(...fechas)).toLocaleDateString(LOC)) + dd('Último registro', new Date(Math.max(...fechas)).toLocaleDateString(LOC)) : '')
      + '</dl><div class="exAcc"><button data-panel="' + esc(a.id) + '">' + exIc('prog') + ' <span>Ver su panel</span></button><button data-ex="hoy">' + exIc('inicio') + ' <span>Abrir su ficha en Hoy</span></button></div>';
  }
  if (EX.f === 'test') {   // de cada test, el último resultado y cuántas veces lo hizo
    const por = new Map(); T.filter(r => r.k === 'test').forEach(r => { const n = testName(r.x), p = por.get(n); if (p) p.n++; else por.set(n, { r, n: 1 }); });
    h += '<h3>Último resultado de cada test</h3><table class="exT"><tbody>' + [...por].map(([n, { r, n: c }]) => { let v = ''; try { v = exTxt('test', r.x)[1]; } catch {}
      return `<tr><td><b>${n}</b></td><td>${v}</td><td>${new Date(r.x.date).toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: '2-digit' })}${c > 1 ? ` · ${c} <span>veces</span>` : ''}</td></tr>`; }).join('') + '</tbody></table>';
  }
  if (EX.f === 'nut') {   // lo que come, solo si el atleta eligió compartirlo: totales por día
    const dias = {}; foods.forEach(f => { const k = dayKey(f.date), o = dias[k] ??= { kcal: 0, p: 0, c: 0, f: 0, n: 0, ml: 0 }; o.kcal += +f.kcal || 0; o.p += +f.p || 0; o.c += +f.c || 0; o.f += +f.f || 0; o.n++; });
    db.waters.filter(w => w.athlete === a.id).forEach(w => { const o = dias[dayKey(w.date)]; if (o) o.ml += +w.ml || 0; });
    h += '<h3>Alimentación que comparte, por día</h3><ul class="exL">' + Object.entries(dias).sort((p, q) => p[0] < q[0] ? 1 : -1).slice(0, EX.n).map(([k, o]) =>
      `<li class="exR"><i class="exI k-cuerpo">${exIc('nutri')}</i><div><b>${exDia(k + 'T12:00')}</b><small>${o.n} <span>${o.n === 1 ? 'alimento' : 'alimentos'}</span> · <span>proteína</span> ${Math.round(o.p)} g · <span>carbohidratos</span> ${Math.round(o.c)} g · <span>grasas</span> ${Math.round(o.f)} g${o.ml ? ` · <span>agua</span> ${fx(o.ml / 1000, 1, 'L')}` : ''}</small></div><span class="exV">${Math.round(o.kcal)} kcal</span></li>`).join('') + '</ul>';
    return [cab, h];
  }
  const L = EX.f === 'todo' ? T : T.filter(r => EX_DE[r.k] === EX.f);
  if (!T.length) h += `<div class="exVacio">${exIc('nota')}<p>Todavía no hay nada registrado de este atleta.</p><p>Cuando se una a tu equipo con su teléfono, todo lo que registre aparecerá aquí. Lo que tú le midas también.</p><button data-ex="invitar" class="mark set">Invitar a mis atletas</button></div>`;
  else {
    h += `<h3>${EX.f === 'todo' ? 'Todo lo registrado, por fecha' : 'Por fecha'}</h3>`;
    let dia = '', abierto = false; L.slice(0, EX.n).forEach(r => { const k = r.t ? dayKey(r.t) : '';
      if (k !== dia) { if (abierto) h += '</ul>'; h += `<p class="exNota" style="margin:12px 0 2px"><b>${r.t ? exDia(r.t) : '—'}</b></p><ul class="exL">`; dia = k; abierto = true; }
      h += exFila(r, nv.has(r.x.id)); });
    if (abierto) h += '</ul>';
    if (L.length > EX.n) h += `<button class="exMas" data-ex="mas"><span>Ver más</span> (${L.length - EX.n})</button>`;
    if (EX.f === 'todo') h += '<p class="exNota">Aquí sale lo que tiene este teléfono de este atleta: lo que registró en su teléfono y lo que le mediste tú. Sus lesiones y su alimentación solo aparecen si el atleta las comparte.</p>';
  }
  return [cab, h];
}

// ---------- novedades del equipo ----------
function exNov() {
  const o = novDb(), vivo = x => exAtl(x[2]) && LISTS[x[1]]?.().some(y => y.id === x[0]), L = o.L.filter(vivo), nuevos = L.filter(exEsNuevo), antes = L.filter(x => !exEsNuevo(x));
  const cab = `<div class="exTop"><h2 id="exTit">Novedades de tus atletas</h2>${exCerrar}</div>`;
  const reg = x => { const r = LISTS[x[1]]().find(y => y.id === x[0]); return { k: x[1], x: r, t: Date.parse(r.date) || 0 }; };
  // un bloque por atleta: quién, cuántos registros, cuándo llegaron y los últimos
  const bloque = (aid, X, nv) => { const a = exAtl(aid), R = X.map(reg).sort((p, q) => q.t - p.t), t = Math.max(...X.map(x => x[3])), cu = {};
    R.forEach(r => { const n = EX_F.find(f => f[0] === EX_DE[r.k])[1]; cu[n] = (cu[n] || 0) + 1; });
    const resumen = Object.entries(cu).map(([n, c]) => `<span>${n}</span>: ${c}`).join(' · ');
    return `<section class="exGr${nv ? ' nv' : ''}"><button class="exGrT" data-ex="atl" data-v="${esc(aid)}"><span class="av">${avHtml(a.foto, a.name)}</span><span><b translate="no">${esc(a.name)}</b><small>${X.length} <span>${X.length === 1 ? 'registro' : 'registros'}</span> · ${exHace(t)}</small></span><svg class="ic chev" aria-hidden="true"><use href="#i-chev"/></svg></button>`
      + (R.length > 6 ? `<p class="exNota" style="margin:8px 0 0">${resumen}</p>` : '') + `<ul class="exL">${R.slice(0, R.length > 6 ? 4 : 6).map(r => exFila(r, nv, true)).join('')}</ul></section>`; };
  const grupos = (X, nv) => { const por = new Map(); X.forEach(x => por.set(x[2], [...(por.get(x[2]) || []), x]));
    return [...por].sort((p, q) => Math.max(...q[1].map(x => x[3])) - Math.max(...p[1].map(x => x[3]))).map(([aid, Y]) => bloque(aid, Y, nv)).join(''); };
  let h = '';
  if (nuevos.length) h += `<h3>Desde la última vez que miraste</h3>${grupos(nuevos, true)}`;
  if (antes.length) h += `<h3>${nuevos.length ? 'Antes' : 'Lo último que llegó'}</h3>${grupos(antes.slice(-120), false)}`;
  if (!L.length) { const hay = exLista().length;
    h += `<div class="exVacio">${exIc('campana')}<p>Todavía no ha llegado nada.</p><p>Cuando un atleta unido a tu equipo con su teléfono registre un salto, un test, una sesión o una medición, aparecerá aquí al momento y te llegará un aviso.</p>`
      + `<button data-ex="invitar" class="mark set">${hay ? 'Invitar a mis atletas' : 'Añadir o invitar atletas'}</button></div>`; }
  else h += '<p class="exNota">Toca a un atleta para ver todo lo suyo. Aquí sale lo que cada atleta registra en su propio teléfono; lo que tú mides no cuenta como novedad. Puedes apagar el aviso en ⚙ › Avisos.</p>';
  const C = exLista();
  if (C.length) h += `<h3>Ver todo de un atleta</h3><ul class="exL">${C.map(a => `<li class="exR"><button class="exGrT" data-ex="atl" data-v="${esc(a.id)}"><span class="av">${avHtml(a.foto, a.name)}</span><span><b translate="no">${esc(a.name)}</b></span><svg class="ic chev" aria-hidden="true"><use href="#i-chev"/></svg></button></li>`).join('')}</ul>`;
  return [cab, h];
}
