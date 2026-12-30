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
#exDlg { --xc:#3ef0ff; --xm:#73e2a7; --xv:#a07bff; --xg:#ffd166; --xh:#ff8a5c; --xt:#e9fdff; --xmu:#86a8b3; --xbg:#040a0f; --xsf:rgba(18,40,52,.55); --xsf2:rgba(62,240,255,.06);
  --xln:rgba(62,240,255,.2); --xln2:rgba(62,240,255,.1); --xon:#03070b; --xgl:rgba(62,240,255,.35); --xnm:linear-gradient(90deg, #fff, #bff8ff); --acc:var(--xm); --f2:var(--xc);
  width:min(760px, 100%); max-height:92dvh; padding:0 !important; display:none; flex-direction:column; overflow:hidden; background:var(--xbg); color:var(--xt); border-color:var(--xln); }
html[data-tema="claro"] #exDlg { --xc:#087f96; --xm:#0f7a50; --xv:#6a48d8; --xg:#8a6100; --xh:#b04716; --xt:#0c1e24; --xmu:#4f676e; --xbg:#f1f7f8; --xsf:rgba(255,255,255,.86); --xsf2:rgba(8,127,150,.07);
  --xln:rgba(8,127,150,.3); --xln2:rgba(8,127,150,.14); --xon:#fff; --xgl:transparent; --xnm:linear-gradient(90deg, #0c1e24, #087f96); }
#exDlg[open] { display:flex; }
#exDlg .exBg { position:absolute; inset:0; z-index:0; pointer-events:none; overflow:hidden;
  background:radial-gradient(70% 34% at 6% 0%, color-mix(in srgb, var(--xc) 15%, transparent), transparent 70%), radial-gradient(60% 40% at 100% 100%, color-mix(in srgb, var(--xv) 15%, transparent), transparent 70%); }
#exDlg .exBg::before { content:''; position:absolute; inset:0; background-image:linear-gradient(var(--xln2) 1px, transparent 1px), linear-gradient(90deg, var(--xln2) 1px, transparent 1px); background-size:40px 40px;
  -webkit-mask-image:linear-gradient(#000, transparent 62%); mask-image:linear-gradient(#000, transparent 62%); }
#exDlg .exBg::after { content:''; position:absolute; left:0; right:0; top:0; height:2px; background:linear-gradient(90deg, transparent, var(--xc) 22%, var(--xm) 55%, var(--xv) 82%, transparent); }
#exDlg button, #exDlg select { color:var(--xt); }
#exDlg .exCab { position:relative; z-index:1; flex:none; padding:16px 16px 12px; border-bottom:1px solid var(--xln); overflow:hidden; }
#exDlg .exCab::after { content:''; position:absolute; inset:0; pointer-events:none; translate:-100% 0; background:linear-gradient(100deg, transparent 38%, color-mix(in srgb, var(--xc) 18%, transparent) 50%, transparent 62%); }
#exDlg .exTop { display:flex; align-items:center; gap:10px; }
#exDlg .exTop h2 { flex:1; min-width:0; margin:0; font:600 19px/1.2 var(--num); letter-spacing:-.01em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#exDlg .exTop h2.exEt { font-size:12px; letter-spacing:.2em; text-transform:uppercase; color:var(--xc); }
#exDlg .exX { flex:none; display:grid; place-items:center; width:38px; height:38px; padding:0; border-radius:12px; background:var(--xsf2); border:1px solid var(--xln); }
#exDlg .exX .ic { width:18px; height:18px; }
#exDlg .exSel { max-width:46%; padding:8px 30px 8px 11px; text-overflow:ellipsis; border-radius:12px; font-size:13px; background-color:var(--xsf2); border:1px solid var(--xln); }
#exDlg .exQuien { display:flex; align-items:center; gap:15px; margin-top:14px; }
#exDlg .exAv { position:relative; flex:none; width:58px; height:58px; margin:4px; }
#exDlg .exAro { position:absolute; inset:-5px; border-radius:50%; background:conic-gradient(from 0deg, var(--xv), var(--xc), var(--xm), transparent 72%, var(--xv));
  -webkit-mask:radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px)); mask:radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px)); }
#exDlg .exAv .av { width:100%; height:100%; border:0; background:color-mix(in srgb, var(--xc) 12%, var(--xbg)); color:var(--xt); font:700 21px var(--num); }
#exDlg .exQuien > div { flex:1; min-width:0; }
#exDlg .exQuien b { display:block; font:700 clamp(21px, 6.2vw, 28px)/1.1 var(--num); letter-spacing:-.01em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
@supports ((-webkit-background-clip:text) or (background-clip:text)) { #exDlg .exQuien b { background:var(--xnm); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; } }
#exDlg .exChips { display:flex; flex-wrap:wrap; gap:6px; margin-top:7px; }
#exDlg .exChips span { font-size:12px; line-height:1.3; padding:3px 9px; border-radius:20px; border:1px solid var(--xln); background:var(--xsf2); color:var(--xt); max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#exDlg .exFil { display:flex; gap:6px; margin:14px -16px 0; padding:0 16px 2px; overflow-x:auto; scrollbar-width:none; } #exDlg .exFil::-webkit-scrollbar { display:none; }
#exDlg .exFil button { flex:none; display:inline-flex; align-items:center; gap:7px; padding:7px 8px 7px 12px; border-radius:11px; font-size:13px; background:var(--xsf2); border:1px solid var(--xln); color:var(--xmu); white-space:nowrap; }
#exDlg .exFil button i { font:600 11px/1 var(--num); font-style:normal; font-variant-numeric:tabular-nums; padding:3px 6px; border-radius:7px; background:var(--xsf2); color:var(--xt); }
#exDlg .exFil button[aria-pressed="true"] { background:linear-gradient(90deg, var(--xc), var(--xm)); border-color:transparent; color:var(--xon); font-weight:600; box-shadow:0 0 16px color-mix(in srgb, var(--xgl) 60%, transparent); }
#exDlg .exFil button[aria-pressed="true"] i { background:color-mix(in srgb, var(--xon) 16%, transparent); color:var(--xon); }
#exDlg .exCu { position:relative; z-index:1; flex:1; min-height:0; overflow-y:auto; padding:16px 16px calc(20px + env(safe-area-inset-bottom)); overscroll-behavior:contain; }
#exDlg h3 { display:flex; align-items:center; gap:9px; margin:22px 0 10px; font:600 11.5px/1.3 var(--num); letter-spacing:.14em; text-transform:uppercase; color:var(--xc); } #exDlg h3:first-child { margin-top:0; }
#exDlg h3::before { content:''; flex:none; width:3px; height:13px; border-radius:2px; background:linear-gradient(var(--xc), var(--xm)); box-shadow:0 0 8px var(--xgl); }
#exDlg h3::after { content:''; flex:1 0 12px; height:1px; background:linear-gradient(90deg, var(--xln), transparent); }
#exDlg .exFicha { position:relative; display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:1px; margin:0; border-radius:16px; overflow:hidden; border:1px solid var(--xln); background:var(--xsf); }
#exDlg .exFicha div { padding:10px 13px 11px; min-width:0; outline:1px solid var(--xln2); }
#exDlg .exFicha dt { font-size:11px; letter-spacing:.03em; color:var(--xmu); } #exDlg .exFicha dd { margin:3px 0 0; font:600 16px/1.25 var(--num); font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
#exDlg .exFicha::before, #exDlg .exGr::before { content:''; position:absolute; top:0; left:0; width:20px; height:20px; border-top:2px solid var(--xc); border-left:2px solid var(--xc); border-top-left-radius:15px; pointer-events:none; }
#exDlg .exFicha::after, #exDlg .exGr::after { content:''; position:absolute; bottom:0; right:0; width:20px; height:20px; border-bottom:2px solid var(--xv); border-right:2px solid var(--xv); border-bottom-right-radius:15px; pointer-events:none; }
@media (max-width:559.98px) { #exDlg .exFicha div:last-child:nth-child(odd) { grid-column:1/-1; } }
@media (min-width:560px) { #exDlg .exFicha { grid-template-columns:repeat(3, minmax(0, 1fr)); } } @media (min-width:720px) { #exDlg .exFicha { grid-template-columns:repeat(4, minmax(0, 1fr)); } }
#exDlg .exAcc { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
#exDlg .exAcc button { flex:1 1 140px; padding:10px; font-size:13px; border-radius:12px; background:var(--xsf2); border:1px solid var(--xln); }
#exDlg .exAcc button:first-child { color:var(--xc); border-color:color-mix(in srgb, var(--xc) 50%, transparent); font-weight:600; }
#exDlg ul.exL { list-style:none; margin:0; padding:0; }
#exDlg .exR { display:flex; align-items:center; gap:12px; padding:9px 0; border-bottom:1px solid var(--xln2); }
#exDlg .exR:last-child { border-bottom:0; }
#exDlg .exR > div { flex:1; min-width:0; } #exDlg .exR b { display:block; font-size:14px; font-weight:600; overflow-wrap:anywhere; }
#exDlg .exR small { display:block; color:var(--xmu); font-size:12px; line-height:1.35; overflow-wrap:anywhere; }
#exDlg .exR small.exCu2 { font-family:var(--num); font-variant-numeric:tabular-nums; letter-spacing:.02em; }
#exDlg .exR .ic.t { width:13px; height:13px; vertical-align:-2px; margin-right:3px; }
#exDlg .exI { --k:var(--xm); position:relative; flex:none; display:grid; place-items:center; width:36px; height:36px; border-radius:50%; font-style:normal; color:var(--k);
  background:color-mix(in srgb, var(--k) 13%, var(--xbg)); border:1px solid color-mix(in srgb, var(--k) 48%, transparent); box-shadow:0 0 12px color-mix(in srgb, var(--k) 20%, transparent); }
html[data-tema="claro"] #exDlg .exI { box-shadow:none; }
#exDlg .exI .ic { width:17px; height:17px; }
#exDlg .exI.k-act { --k:var(--xc); } #exDlg .exI.k-bien, #exDlg .exI.k-les { --k:var(--xh); } #exDlg .exI.k-cuerpo, #exDlg .exI.k-meta { --k:var(--xg); }
#exDlg .exV { flex:none; max-width:46%; text-align:right; font:600 16px/1.2 var(--num); font-variant-numeric:tabular-nums; text-shadow:0 0 14px var(--xgl); } #exDlg .exV b { display:inline; font:inherit; }
#exDlg .exV em { display:block; width:max-content; margin:5px 0 0 auto; padding:3px 7px; border-radius:20px; font:700 9.5px/1 var(--num); font-style:normal; letter-spacing:.1em; text-transform:uppercase; text-shadow:none; color:var(--xon); background:var(--xh); }
#exDlg .exR.nv .exI { border-color:var(--xh); box-shadow:0 0 0 3px color-mix(in srgb, var(--xh) 20%, transparent), 0 0 14px color-mix(in srgb, var(--xh) 35%, transparent); }
#exDlg .exR.nv .exI::after { content:''; position:absolute; inset:-1px; border-radius:50%; border:1.5px solid var(--xh); opacity:0; pointer-events:none; }
/* la línea de tiempo: un riel con cada día y cada registro como un nodo */
#exDlg .exRiel { position:relative; }
#exDlg .exRiel::before { content:''; position:absolute; left:17px; top:8px; bottom:14px; width:2px; border-radius:1px; transform-origin:top; background:linear-gradient(var(--xc), color-mix(in srgb, var(--xv) 70%, transparent) 70%, transparent); opacity:.55; }
#exDlg .exRiel .exR { border-bottom:0; padding:8px 0; }
#exDlg .exDiaH { position:relative; margin:18px 0 4px; padding-left:48px; font:600 12.5px/1.3 var(--num); letter-spacing:.03em; color:var(--xmu); } #exDlg .exDiaH:first-child { margin-top:2px; } #exDlg .exDiaH b { font-weight:600; color:var(--xt); }
#exDlg .exDiaH::before { content:''; position:absolute; left:18px; top:50%; width:9px; height:9px; margin:-5px 0 0 -5px; rotate:45deg; background:var(--xbg); border:1.5px solid var(--xc); box-shadow:0 0 8px var(--xgl); }
#exDlg .exDiaH::after { content:''; position:absolute; left:27px; top:50%; width:14px; height:1px; background:var(--xln); }
#exDlg .exMas { display:block; width:100%; margin-top:12px; padding:10px; border-radius:12px; font-size:13px; background:var(--xsf2); border:1px solid var(--xln); }
#exDlg .exGr { position:relative; margin:0 0 12px; padding:13px 13px 6px; border-radius:16px; overflow:hidden; background:var(--xsf); border:1px solid var(--xln); }
#exDlg .exGr.nv { border-color:color-mix(in srgb, var(--xg) 55%, transparent); box-shadow:0 0 22px color-mix(in srgb, var(--xg) 10%, transparent); } #exDlg .exGr.nv::before { border-color:var(--xg); }
#exDlg .exGrT { display:flex; align-items:center; gap:11px; width:100%; padding:0; background:none; border:0; text-align:left; }
#exDlg .exGrT .av { flex:none; width:40px; height:40px; font:700 14px var(--num); background:color-mix(in srgb, var(--xc) 10%, var(--xbg)); border-color:var(--xln); color:var(--xc); } #exDlg .exGrT > span:nth-child(2) { flex:1; min-width:0; }
#exDlg .exGrT b { display:block; font:600 16px/1.2 var(--num); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } #exDlg .exGrT small { display:block; color:var(--xmu); font-size:12px; }
#exDlg .exGrT .chev { flex:none; width:16px; height:16px; color:var(--xc); rotate:-90deg; }
#exDlg .exGr ul.exL { margin-top:6px; } #exDlg .exGr .exR { padding:8px 0; }
#exDlg .exNota { margin:12px 0 0; font-size:12.5px; line-height:1.45; color:var(--xmu); }
#exDlg .exVacio { margin-top:14px; padding:26px 12px; text-align:center; color:var(--xmu); border:1px dashed var(--xln); border-radius:16px; } #exDlg .exVacio .ic { width:34px; height:34px; margin-bottom:8px; color:var(--xc); opacity:.7; }
#exDlg table.exT { width:100%; border-collapse:separate; border-spacing:0; font-size:13px; border:1px solid var(--xln); border-radius:16px; overflow:hidden; background:var(--xsf); }
#exDlg table.exT td { padding:10px 6px; border-bottom:1px solid var(--xln2); vertical-align:top; } #exDlg table.exT td:first-child { padding-left:13px; }
#exDlg table.exT td:nth-child(2) { font:600 14.5px/1.3 var(--num); font-variant-numeric:tabular-nums; color:var(--xc); }
#exDlg table.exT td:last-child { padding-right:13px; text-align:right; color:var(--xmu); white-space:nowrap; font-size:12px; } #exDlg table.exT tr:last-child td { border-bottom:0; }
#exDlg :is(button, select, a):focus-visible { outline:2px solid var(--xc); outline-offset:2px; }
@media (max-width:520px) { #exDlg .exSel { max-width:40%; } #exDlg .exV { max-width:42%; font-size:15px; } }
@media (max-width:350px) { #exDlg .exAv { width:50px; height:50px; } #exDlg .exQuien { gap:12px; } #exDlg .exV { font-size:14px; } }
@media (prefers-reduced-motion:no-preference) {
  #exDlg .exAro { animation:exGira 7s linear infinite; }
  #exDlg.exGo .exCab::after { animation:exBarre 1.3s .2s var(--ease) both; }
  #exDlg.exGo .exRiel::before { animation:exRiel 1.1s .25s var(--ease) both; }
  #exDlg .exR.nv .exI::after { animation:exPulso 2.2s ease-out 4; }
}
@keyframes exGira { to { rotate:360deg; } }
@keyframes exBarre { from { translate:-100% 0; } to { translate:100% 0; } }
@keyframes exRiel { from { scale:1 0; } }
@keyframes exPulso { from { scale:1; opacity:.9; } to { scale:1.7; opacity:0; } }`;
  document.head.append(s);
}
function exDlg() {
  exCss(); let d = $('#exDlg'); if (d) return d;
  d = document.createElement('dialog'); d.id = 'exDlg'; d.setAttribute('aria-labelledby', 'exTit');
  d.innerHTML = '<i class="exBg" aria-hidden="true"></i><div class="exCab"></div><div class="exCu"></div>'; document.body.append(d);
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
function exGo(d) { d.classList.add('exGo'); clearTimeout(EX.go); EX.go = setTimeout(() => d.classList.remove('exGo'), 1800); }   // al abrir: un barrido de luz y el riel que se dibuja, una sola vez
function exVer(id, de) {   // el expediente de un atleta; al abrirlo, lo suyo queda visto
  if (!exAtl(id)) return; EX.v = 'atl'; EX.id = id; EX.f = 'todo'; EX.n = 40; EX.de = de ?? null;
  const o = novDb(); o.a[id] = Date.now(); novPon(o); exPinta(true);
}
function exAbrir(id) { if (!exAtl(id)) return; const d = exDlg(); if (!d.open) exAntes(); exVer(id, d.open ? EX.de : null); if (!d.open) { exGo(d); d.showModal(); } }
function exNovedades() {   // lo que llegó de los atletas; al abrirlas quedan vistas
  const d = exDlg(); if (!d.open) exAntes(); EX.v = 'nov'; EX.de = null;
  const o = novDb(); o.v = Date.now(); novPon(o); exPinta(true); if (!d.open) { exGo(d); d.showModal(); }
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
  const cab = `<div class="exTop">${EX.de === 'nov' ? `<button class="exX" data-ex="volver" aria-label="Volver a las novedades"><svg class="ic" style="rotate:90deg" aria-hidden="true"><use href="#i-chev"/></svg></button>` : ''}<h2 id="exTit" class="exEt">Expediente</h2>${sel}${exCerrar}</div>`
    + `<div class="exQuien"><span class="exAv"><i class="exAro" aria-hidden="true"></i><span class="av">${avHtml(a.foto, a.name)}</span></span><div><b translate="no">${esc(a.name)}</b><div class="exChips">${[g ? `<span translate="no">${esc(grpNom(g))}</span>` : '', dep ? `<span>${esc(dep)}</span>` : '', a.pos ? `<span>${esc(a.pos)}</span>` : ''].filter(Boolean).join('') || '<span>Sin equipo</span>'}</div></div></div>`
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
    h += '<div class="exRiel">'; let dia = '', abierto = false; L.slice(0, EX.n).forEach(r => { const k = r.t ? dayKey(r.t) : '';
      if (k !== dia) { if (abierto) h += '</ul>'; h += `<p class="exDiaH"><b>${r.t ? exDia(r.t) : '—'}</b></p><ul class="exL">`; dia = k; abierto = true; }
      h += exFila(r, nv.has(r.x.id)); });
    if (abierto) h += '</ul>'; h += '</div>';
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
