// ---------- Mensualidades del club: el entrenador principal anota quién pagó cada mes y ve a quién le falta ----------
// Es solo un registro: aquí no se cobra, no se mueve dinero y no se piden datos de bancos ni tarjetas.
// Son datos del dinero de las familias, así que no van con el resto de la sincronización (que también baja a ayudantes, a quien
// solo ve y a los atletas): tienen su propio sitio en el teléfono (saltolab_cuotas) y su propia tabla en el servidor
// (supabase/mensualidades.sql), que solo se abre con el código de sincronización del entrenador principal.
// Los textos van aquí en los tres idiomas. Valores en pesos, sin decimales.
// Filas: cfg {dia, desde, vals:[{m, b, g:{equipo:valor}}]} · atl {athlete, desde, vals:[{m, v}]} (v: null = la del equipo, 0 = no paga)
//        pago {athlete, m, v, date, via, nota} · no {athlete, m} (ese mes no paga). Los meses son 'AAAA-MM'.
const mqL = (...a) => a[{ es: 0, en: 1, pt: 2 }[LANG] ?? 0] ?? a[0];
const MQ = { L: [], del: [], team: null, push: 0, pull: null, err: null, m: null, g: null, v: 'lista', a: null, act: null };
try { const s = JSON.parse(localStorage.getItem('saltolab_cuotas') || 'null'); if (s) ['L', 'del', 'team', 'push', 'pull'].forEach(k => { if (s[k] != null) MQ[k] = s[k]; }); } catch {}
const MQ_LOC = { es: 'es-CO', en: 'en-US', pt: 'pt-BR' }[LANG] ?? 'es-CO';
const MQ_VIA = { e: mqL('Efectivo', 'Cash', 'Dinheiro'), t: mqL('Transferencia', 'Transfer', 'Transferência'), o: mqL('Otro', 'Other', 'Outro') };
const mqBil = '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/></svg>';
const mqIc = k => k === 'bil' ? mqBil : `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;

// ---------- quién puede verlo: solo el entrenador principal ----------
const mqVe = () => esCoach() && !db.rol && !db.ro;

// ---------- guardar y sincronizar ----------
const mqMesOk = m => typeof m === 'string' && /^20\d\d-(0[1-9]|1[0-2])$/.test(m) ? m : null;
const mqVal = v => v !== null && v !== '' && Number.isFinite(+v) && +v >= 0 && +v <= 1e9 ? Math.round(+v) : null;
function mqLimpia(d, id, u) {   // solo entran campos conocidos y válidos (también al restaurar una copia)
  if (!d || typeof d !== 'object' || !/^[\w-]{1,120}$/.test(id ?? '') || !(u > 0)) return null;
  const o = { id, u, t: d.t };
  if (d.t === 'cfg') { o.dia = Math.min(31, Math.max(1, Math.round(+d.dia) || 5)); o.desde = mqMesOk(d.desde);
    o.vals = (Array.isArray(d.vals) ? d.vals : []).slice(-60).filter(x => mqMesOk(x?.m) && mqVal(x.b) > 0).map(x => ({ m: x.m, b: mqVal(x.b),
      g: Object.fromEntries(Object.entries(x.g && typeof x.g === 'object' ? x.g : {}).slice(0, 60).filter(([k, v]) => okId(k) && mqVal(v) != null).map(([k, v]) => [k, mqVal(v)])) }));
    return id === 'cfg' && o.desde && o.vals.length ? o : null; }
  o.athlete = okId(d.athlete); if (!o.athlete) return null;
  if (d.t === 'atl') { o.desde = mqMesOk(d.desde); o.vals = (Array.isArray(d.vals) ? d.vals : []).slice(-60).filter(x => mqMesOk(x?.m)).map(x => ({ m: x.m, v: mqVal(x.v) }));
    if (Array.isArray(d.eq)) { const E = d.eq.slice(-36).filter(x => mqMesOk(x?.m) && (x.g === '' || okId(x.g))).map(x => ({ m: x.m, g: x.g })); if (E.length) o.eq = E; }
    return o.desde ? o : null; }
  o.m = mqMesOk(d.m); if (!o.m) return null;
  if (d.t === 'no') return o;
  if (d.t === 'pago') { o.v = mqVal(d.v); o.date = /^\d{4}-\d{2}-\d{2}$/.test(d.date ?? '') ? d.date : null; if (MQ_VIA[d.via]) o.via = d.via; const n = String(d.nota ?? '').slice(0, 120).trim(); if (n) o.nota = n; return o.v > 0 && o.date ? o : null; }
  return null;
}
function mqLocal() { try { localStorage.setItem('saltolab_cuotas', JSON.stringify({ L: MQ.L, del: MQ.del, team: MQ.team, push: MQ.push, pull: MQ.pull })); } catch (e) { logErr('sin espacio: ' + e.message); aviso(mqL('No se pudo guardar en este teléfono: la memoria de la app está llena.', 'It couldn’t be saved on this phone: the app’s storage is full.', 'Não deu para salvar neste celular: a memória do app está cheia.')); } }
let mqUlt = 0; const mqU = () => mqUlt = Math.max(Date.now(), mqUlt + 1);
const mqDesp = id => Math.max(mqU(), 1 + (MQ.L.find(x => x.id === id)?.u ?? 0), 1 + (MQ.del.find(x => x.id === id)?.u ?? 0));   // aunque el reloj de este teléfono vaya atrasado
function mqPon(d) { const it = mqLimpia(d, d.id, mqDesp(d.id)); if (!it) return null; const i = MQ.L.findIndex(x => x.id === it.id); if (i >= 0) MQ.L[i] = it; else MQ.L.push(it); MQ.del = MQ.del.filter(x => x.id !== it.id); return it; }
function mqQuita(id) { const u = mqDesp(id); MQ.L = MQ.L.filter(x => x.id !== id); MQ.del = [...MQ.del.filter(x => x.id !== id), { id, u }]; }
function mqGuarda() { mqLocal(); scheduleSync(); mqTarjeta(); if (mode === 'home') { clearTimeout(mqGuarda.t); mqGuarda.t = setTimeout(() => { if (mode === 'home') refresh(); }, 60); } }
function mqJunta(rows) {   // gana la edición más reciente, como en el resto de la app
  let ch = false;
  for (const r of rows) { const u = +r.u, i = MQ.L.findIndex(x => x.id === r.id), d = MQ.del.find(x => x.id === r.id); if (!(u > Math.max(i >= 0 ? MQ.L[i].u : 0, d?.u ?? 0))) continue;
    if (r.deleted) { if (i >= 0) MQ.L.splice(i, 1); if (d) d.u = u; else MQ.del.push({ id: r.id, u }); }
    else { const it = mqLimpia(r.data, r.id, u); if (!it) continue; if (i >= 0) MQ.L[i] = it; else MQ.L.push(it); MQ.del = MQ.del.filter(x => x.id !== r.id); }
    ch = true; }
  return ch;
}
let mqEn = null;
function mqSync() {   // la llama sync() cuando el resto del equipo ya está al día
  if (!db.team || db.rol || db.ro || !navigator.onLine) return mqEn;
  return mqEn ||= (async () => {
    try {
      const code = db.team, t = Date.now(), nuevo = MQ.team !== code;   // equipo nuevo o código nuevo: se baja y se sube todo
      const got = await rpcTodo('sl_cuotas_pull', { code, since: !nuevo && MQ.pull || '1970-01-01T00:00:00Z' }, 'updated_at.asc,id.asc');
      if (db.team !== code || db.rol || db.ro) return;   // cambió de equipo o pasó el mando mientras tanto
      if (nuevo) { Object.assign(MQ, { team: code, push: 0, pull: null });   // los valores que el equipo ya tenía mandan sobre los que se pusieron aquí antes de conectar
        const ya = new Set(got.filter(x => !x.deleted && ['cfg', 'atl'].includes(x.data?.t)).map(x => x.id)); MQ.L = MQ.L.filter(x => !ya.has(x.id)); MQ.del = MQ.del.filter(x => !ya.has(x.id)); }
      const ch = mqJunta(got); MQ.pull = got.reduce((m, x) => x.updated_at > m ? x.updated_at : m, MQ.pull ?? '1970-01-01T00:00:00Z'); mqAltas(); mqLocal();
      const since = MQ.push || 0, rows = MQ.L.filter(x => x.u > since).map(x => ({ id: x.id, data: x, deleted: false, u: x.u })).concat(MQ.del.filter(x => x.u > since).map(x => ({ id: x.id, data: null, deleted: true, u: x.u })));
      for (let i = 0; i < rows.length; i += 500) await rpc('sl_cuotas_push', { code, rows: rows.slice(i, i + 500) });
      if (db.team !== code || db.rol || db.ro) return;
      MQ.push = t - 1; MQ.err = null; mqLocal(); if (ch) mqRepinta();
    } catch (e) { MQ.err = e.message; console.warn('mensualidades sin sincronizar:', e.message); }
    finally { mqEn = null; mqEstado(); }
  })();
}
// quien pasa el mando deja de verlas: se borran de este teléfono (en el servidor pasan al nuevo entrenador principal)
function mqOlvida() { Object.assign(MQ, { L: [], del: [], team: null, push: 0, pull: null }); localStorage.removeItem('saltolab_cuotas'); $('#mqDlg')?.close(); mqTarjeta(); }

// ---------- cuentas ----------
const mqMesDe = d => dayKey(d).slice(0, 7), mqHoyM = () => mqMesDe(Date.now());
const mqSuma = (m, n) => { const [y, k] = m.split('-').map(Number), t = y * 12 + k - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
const mqFecha = m => new Date(+m.slice(0, 4), +m.slice(5) - 1, 15);
const mqNom = (m, conA) => mqFecha(m).toLocaleDateString(MQ_LOC, conA ? { month: 'long', year: 'numeric' } : { month: 'long' });
const mqMay = s => s.charAt(0).toUpperCase() + s.slice(1);
const mqDia = d => new Date(d + 'T12:00').toLocaleDateString(MQ_LOC, { day: 'numeric', month: 'short' });
const mqPlata = v => '$' + Math.round(v).toLocaleString('es-CO').replace(/[^\d.]/g, '.');
const mqCfg = () => MQ.L.find(x => x.t === 'cfg'), mqAtl = id => MQ.L.find(x => x.t === 'atl' && x.athlete === id);
const mqGente = () => { const s = selfId(); return db.athletes.filter(a => a.id !== s && okId(a.id) && !(a.name === 'Atleta 1' && !db.jumps.some(j => j.athlete === a.id))).sort((x, y) => x.name.localeCompare(y.name)); };
// cada atleta empieza a contar el mes en que aparece: quien llega en marzo no debe enero ni febrero
function mqAltas() {
  if (!mqVe() || !mqCfg() || db.team && !(MQ.team === db.team && MQ.pull)) return false;   // con equipo, primero se baja lo que ya hay
  let ch = false; const hoy = mqHoyM(); mqGente().forEach(a => { const g = a.grp && okId(a.grp) ? a.grp : '';
    if (!mqAtl(a.id)) { if (mqPon({ id: 'a_' + a.id, t: 'atl', athlete: a.id, desde: hoy, vals: [], eq: [{ m: hoy, g }] })) ch = true; return; }
    // el equipo de cada mes: la primera vez se anota el de hoy desde que empezó a pagar; un cambio de equipo vale desde este mes
    // (o desde el siguiente si este ya tiene un pago anotado), y los meses anteriores se quedan con la cuota del equipo que tenía
    const at = mqAtl(a.id), E = at.eq ?? [];
    if (!E.length) { if (mqPon({ ...at, eq: [{ m: at.desde, g }] })) ch = true; return; }
    const ult = [...E].sort((x, y) => x.m < y.m ? 1 : -1)[0]; if (ult.g === g) return;
    const m = MQ.L.some(x => x.t === 'pago' && x.athlete === a.id && x.m === hoy) ? mqSuma(hoy, 1) : hoy;
    if (mqPon({ ...at, eq: [...E.filter(x => x.m < m), { m, g }] })) ch = true; });
  if (ch) mqLocal(); return ch;
}
const mqVigente = (vals, m) => vals.filter(x => x.m <= m).sort((x, y) => x.m < y.m ? 1 : -1)[0];
// en qué equipo estaba ese mes (id, o '' sin equipo); sin historial, el de hoy
const mqGrpEn = (a, m, at = mqAtl(a.id)) => { const E = at?.eq; if (!E?.length) return a.grp; return (mqVigente(E, m) ?? [...E].sort((x, y) => x.m < y.m ? -1 : 1)[0]).g; };
function mqDebe(a, m) {   // cuánto le toca ese mes: su valor propio, el de su equipo o el general
  const p = mqVigente(mqAtl(a.id)?.vals ?? [], m); if (p && p.v != null) return p.v;
  const C = mqCfg(), v = mqVigente(C.vals, m) ?? [...C.vals].sort((x, y) => x.m < y.m ? -1 : 1)[0];
  return v.g[mqGrpEn(a, m)] ?? v.b;
}
function mqEst(a, m) {   // k: 'ok' pagó, 'parte' abonó, 'falta', 'no' no paga, 'na' todavía no entraba
  const P = MQ.L.filter(x => x.t === 'pago' && x.athlete === a.id && x.m === m).sort((x, y) => x.date < y.date ? -1 : 1), p = P.reduce((s, x) => s + x.v, 0), v = mqDebe(a, m), at = mqAtl(a.id);
  const k = MQ.L.some(x => x.t === 'no' && x.athlete === a.id && x.m === m) || v === 0 ? 'no' : p >= v ? 'ok' : p > 0 ? 'parte' : m < (at?.desde ?? mqHoyM()) ? 'na' : 'falta';
  return { a, k, v, p, P, r: k === 'falta' || k === 'parte' ? v - p : 0 };
}
const mqTarde = m => { const h = mqHoyM(); return m < h || m === h && +dayKey(Date.now()).slice(8) > mqCfg().dia; };
function mqAtras(a, m) { const L = [], d = mqAtl(a.id)?.desde; if (!d) return L; for (let x = d; x < m && L.length < 60; x = mqSuma(x, 1)) if (mqEst(a, x).r > 0) L.push(x); return L; }
// pagos de ese mes de atletas que ya no están (borrados): con un equipo elegido, solo los de quien estaba en él
function mqFuera(T0, m, S) {
  const ids = new Set(T0.map(a => a.id));
  return MQ.L.filter(x => x.t === 'pago' && x.m === m && !ids.has(x.athlete) && (!MQ.g || (MQ.g === '_' ? !db.groups.some(g => g.id === mqGrpEn({}, m, mqAtl(x.athlete))) : S?.has(mqGrpEn({}, m, mqAtl(x.athlete)))))).reduce((s, x) => s + x.v, 0);
}
function mqRes(A, m) { const E = A.map(a => mqEst(a, m)), pagan = E.filter(e => ['ok', 'parte', 'falta'].includes(e.k)); return { E, n: pagan.length, ok: pagan.filter(e => e.k === 'ok').length, rec: E.reduce((s, e) => s + e.p, 0), falta: E.reduce((s, e) => s + e.r, 0) }; }

// ---------- de un vistazo: tarjeta en Equipo y línea en el día del equipo (Hoy), sin nombres ni valores en Hoy ----------
function mqTarjeta() {
  mqCss(); let c = $('#mqBox'); const el = $('#eqLista'); if (!el) return;
  if (!c) { c = document.createElement('section'); c.id = 'mqBox'; c.className = 'card subK hide'; c.dataset.show = 'cmp'; c.style.gridColumn = '1/-1'; c.setAttribute('translate', 'no'); el.after(c); c.classList.toggle('hide', el.classList.contains('hide')); c.addEventListener('click', e => { if (e.target.closest('button')) mqAbre(); }); }
  const A = mqVe() ? mqGente() : []; c.hidden = !A.length; if (!A.length) { c.innerHTML = ''; return; }
  const tit = `<h2>${mqL('Mensualidades', 'Monthly fees', 'Mensalidades')}</h2>`;
  if (!mqCfg()) { c.innerHTML = tit + `<p class="mut" style="margin:0 0 12px">${mqL('Anota quién pagó cada mes y mira a quién le falta. Solo lo ves tú.', 'Note who paid each month and see who hasn’t. Only you can see it.', 'Anote quem pagou cada mês e veja quem falta. Só você vê.')}</p><button type="button" class="mark set">${mqL('Empezar', 'Start', 'Começar')}</button>`; return; }
  if (el.previousElementSibling !== c) el.before(c);   // ya en uso: arriba del todo, para verlo sin bajar
  mqAltas(); const m = mqHoyM(), R = mqRes(A, m), t = mqTarde(m), q = R.n - R.ok;
  c.innerHTML = tit + `<button type="button" class="mqFi"><span><b>${mqL(`${R.ok} de ${R.n} pagaron ${mqNom(m)}`, `${R.ok} of ${R.n} paid for ${mqNom(m)}`, `${R.ok} de ${R.n} pagaram ${mqNom(m)}`)}</b><small>${!R.n ? mqL('Este mes nadie paga', 'Nobody pays this month', 'Este mês ninguém paga') : !q ? mqL('Están al día', 'Everyone is up to date', 'Todos em dia') : `<span class="${t ? 'mqMal' : 'mqPen'}">${q === 1 ? mqL('Falta 1', '1 left', 'Falta 1') : mqL(`Faltan ${q}`, `${q} left`, `Faltam ${q}`)}</span>`}</small></span>${mqIc('chev')}${mqBarra(R)}</button>`;
}
const mqBarra = R => `<i class="mqBar" aria-hidden="true"><i style="width:${R.n ? Math.round(R.ok / R.n * 100) : 0}%"></i></i>`;
function mqHoy(A) {   // línea del día del equipo; el entrenador enseña esta pantalla a otros, por eso solo la cuenta
  if (!mqVe() || !mqCfg()) return ''; const m = mqHoyM(), R = mqRes(mqGente().filter(a => A.some(x => x.id === a.id)), m); if (!R.n) return '';
  return `<li translate="no">${mqIc('bil')}<span>${mqL('Mensualidad de', 'Fees for', 'Mensalidade de')} ${mqNom(m)}: <b>${R.ok}/${R.n}</b> ${mqL('pagaron', 'paid', 'pagaram')} <button type="button" class="vdLnk" data-mqabre>${mqL('Ver', 'See', 'Ver')}</button></span></li>`;
}
document.addEventListener('click', e => { if (e.target.closest?.('[data-mqabre]')) mqAbre(); });

// ---------- ventana ----------
function mqCss() {
  if ($('#mqCss')) return; const s = document.createElement('style'); s.id = 'mqCss';
  s.textContent = `
#mqBox[hidden] { display:none !important; } #mqBox .mqFi { display:grid; grid-template-columns:1fr auto; gap:10px; align-items:center; width:100%; text-align:left; padding:12px 14px; min-height:64px; }
#mqBox .mqFi b { display:block; font-size:16px; } #mqBox .mqFi small { display:block; margin-top:2px; font-size:13.5px; color:var(--mut); } #mqBox .mqFi > .ic { width:20px; height:20px; transform:rotate(-90deg); color:var(--mut); } #mqBox .mqBar { grid-column:1/-1; }
.mqMal { color:var(--bad); font-weight:600; } .mqPen { color:var(--warn); font-weight:600; } .mqBien { color:var(--ok); font-weight:600; }
.mqBar { display:block; height:8px; border-radius:99px; background:var(--line); overflow:hidden; } .mqBar i { display:block; height:100%; border-radius:99px; background:var(--acc); transition:width .35s var(--ease, ease); }
#mqDlg { width:min(600px, 100vw); max-width:none; height:min(880px, calc(100dvh - 24px)); max-height:none; padding:0; overflow:hidden; } #mqDlg[open] { display:flex; flex-direction:column; }
@media (max-width:640px) { #mqDlg#mqDlg { width:100vw; height:100dvh; margin:0; border:0; border-radius:0; inset:0; } }
.mqCab { flex:none; display:flex; align-items:center; gap:6px; padding:max(10px, env(safe-area-inset-top)) 10px 10px 16px; border-bottom:1px solid var(--line); } .mqCab h2 { flex:1; min-width:0; margin:0; font-size:19px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.mqCab button { flex:none; width:44px; height:44px; min-height:0; padding:0; display:grid; place-items:center; background:none; border:0; color:var(--mut); } .mqCab .mqVol { margin-left:-10px; } .mqCab .mqVol .ic { transform:rotate(90deg); }
.mqCu { flex:1; overflow:auto; overscroll-behavior:contain; padding:14px 16px max(28px, env(safe-area-inset-bottom)); }
.mqMes { display:flex; align-items:center; gap:8px; margin:0 0 14px; } .mqMes b { flex:1; text-align:center; font-size:17px; } .mqMes button { width:48px; height:44px; padding:0; min-height:0; display:grid; place-items:center; } .mqMes button:first-child .ic { transform:rotate(90deg); } .mqMes button:last-child .ic { transform:rotate(-90deg); }
.mqRes { padding:14px 16px; border:1px solid var(--line); border-radius:16px; background:var(--raise); margin:0 0 14px; } .mqRes > b { display:block; font:700 26px/1.15 var(--num, inherit); margin:0 0 10px; } .mqRes p { display:flex; flex-wrap:wrap; gap:4px 18px; margin:10px 0 0; font-size:14.5px; color:var(--mut); } .mqRes p b { color:var(--tx); }
.mqEq { width:100%; min-height:46px; margin:0 0 6px; font-size:16px; } .mqGr { display:flex; align-items:baseline; gap:8px; margin:18px 0 6px; font-size:15px; } .mqGr span { color:var(--mut); font-weight:500; }
.mqFila { display:flex; align-items:center; gap:8px; border-bottom:1px solid var(--line); } .mqFila > button:first-child { flex:1; min-width:0; display:flex; align-items:center; gap:12px; text-align:left; background:none; border:0; border-radius:10px; padding:10px 0; min-height:62px; color:var(--tx); }
.mqFila .av { width:38px; height:38px; font-size:13px; } .mqFila b { display:block; font-size:16px; overflow:hidden; text-overflow:ellipsis; } .mqFila small { display:block; margin-top:1px; font-size:13.5px; line-height:1.35; color:var(--mut); } .mqFila > button > span:last-child { min-width:0; }
.mqFila .mqSi { flex:none; min-width:84px; min-height:46px; font-weight:600; } .mqFila > .ic { flex:none; width:24px; height:24px; margin-right:10px; color:var(--acc); }
.mqF { display:grid; gap:12px; margin:0; } .mqF label, .mqLab { display:block; margin:0; font-size:14px; color:var(--mut); } .mqF input:not([type=radio]), .mqF select { display:block; width:100%; box-sizing:border-box; min-height:48px; margin-top:6px; font-size:16px; color:var(--tx); }
.mqDin { position:relative; display:block; } .mqDin::before { content:"$"; position:absolute; left:14px; bottom:13px; font-size:16px; color:var(--mut); } .mqF .mqDin input { padding-left:28px; font-variant-numeric:tabular-nums; }
.mq2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; } .mqOp { display:flex; gap:8px; border:0; padding:0; margin:0; min-width:0; flex-wrap:wrap; } .mqOp legend { padding:0; margin:0 0 6px; font-size:14px; color:var(--mut); }
.mqOp label { position:relative; flex:1 1 auto; display:grid; place-items:center; min-height:46px; padding:6px 12px; border:1px solid var(--line); border-radius:12px; color:var(--tx); font-size:14.5px; text-align:center; cursor:pointer; } .mqOp input { position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
.mqOp label:has(:checked) { border-color:var(--acc); background:color-mix(in srgb, var(--acc) 14%, transparent); font-weight:600; } .mqOp label:has(:focus-visible) { outline:2px solid var(--acc); outline-offset:2px; }
.mqF .mark.set, .mqGrande { width:100%; min-height:50px; font-size:16px; } .mqErr { min-height:1.2em; margin:0; font-size:14px; color:var(--warn); } .mqNota { margin:0; font-size:13.5px; line-height:1.45; color:var(--mut); }
.mqCaja { border:1px solid var(--line); border-radius:16px; padding:14px; margin:0 0 14px; } .mqCaja h3 { margin:0 0 10px; font-size:16px; } .mqCaja > summary { cursor:pointer; font-weight:600; min-height:32px; display:flex; align-items:center; } .mqCaja[open] > summary { margin-bottom:12px; } .mqCaja > summary::-webkit-details-marker { display:none; } .mqCaja > summary::after { content:""; flex:none; width:8px; height:8px; margin:-4px 6px 0 auto; border:solid var(--mut); border-width:0 2px 2px 0; transform:rotate(45deg); } .mqCaja[open] > summary::after { margin-top:4px; transform:rotate(225deg); }
.mqPg { display:flex; align-items:center; gap:10px; padding:8px 0; border-top:1px solid var(--line); font-size:15px; } .mqPg span { flex:1; min-width:0; overflow-wrap:anywhere; } .mqPg small { display:block; color:var(--mut); font-size:13px; } .mqPg button { width:44px; height:44px; min-height:0; padding:0; display:grid; place-items:center; background:none; border:0; color:var(--mut); }
.mqAno { display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; } .mqAno button { min-height:54px; padding:4px 0; display:grid; gap:2px; place-items:center; place-content:center; font-size:13px; border-radius:12px; } .mqAno button .ic { width:16px; height:16px; } .mqAno button[aria-current] { border-color:var(--acc); box-shadow:inset 0 0 0 1px var(--acc); } .mqAno .vac { opacity:.45; }
.mqAv { flex:none; display:flex; align-items:center; gap:10px; margin:0 12px max(12px, env(safe-area-inset-bottom)); padding:8px 8px 8px 16px; border-radius:14px; background:var(--tx); color:var(--bg); font-size:14.5px; } .mqAv span { flex:1; } .mqAv button { min-height:44px; background:none; border:0; color:inherit; font-weight:700; text-decoration:underline; } .mqAv[hidden] { display:none; }
.mqPie { margin:22px 0 0; font-size:13px; line-height:1.45; color:var(--mut); }
@media (prefers-reduced-motion:reduce) { .mqBar i { transition:none; } }`;
  document.head.append(s);
}
function mqDlg() {
  mqCss(); let d = $('#mqDlg'); if (d) return d;
  d = document.createElement('dialog'); d.id = 'mqDlg'; d.setAttribute('translate', 'no'); d.setAttribute('aria-label', mqL('Mensualidades', 'Monthly fees', 'Mensalidades'));
  d.innerHTML = '<div class="mqCab"></div><div class="mqCu"></div><div class="mqAv" role="status" hidden></div>'; document.body.append(d);
  d.addEventListener('cancel', e => { if (MQ.v !== 'lista' && mqCfg()) { e.preventDefault(); mqA('lista'); } });   // «atrás» vuelve a la lista antes de cerrar
  d.addEventListener('close', () => { mqTarjeta(); if (mode === 'home') refresh(); });
  d.addEventListener('click', mqToque); d.addEventListener('change', mqCambio); d.addEventListener('submit', mqEnvia);
  d.addEventListener('input', e => { const i = e.target; if (!i.matches('.mqDin input')) return; const n = i.value.replace(/\D/g, '').slice(0, 9), fin = i.selectionStart === i.value.length; i.value = n ? mqPlata(+n).slice(1) : ''; if (fin) i.setSelectionRange(i.value.length, i.value.length); });
  return d;
}
async function mqAbre() {
  if (!mqVe()) return;
  if (!mqCfg() && db.team && !MQ.pull && navigator.onLine) await Promise.race([mqSync(), new Promise(r => setTimeout(r, 4000))]);   // teléfono recién conectado: quizá ya las lleva en otro
  const d = mqDlg(); if (d.open) return; mqAltas(); MQ.m = mqHoyM(); const g = localStorage.getItem(GRP_KEY); MQ.g = grpSet(g) ? g : ''; MQ.v = mqCfg() ? 'lista' : 'cfg'; MQ.a = null; mqAviso(null);
  mqPinta(); d.showModal(); if (MQ.v === 'lista') mqTour(); if (db.team) mqSync();
}
function mqA(v, a = null) { const c = $('#mqDlg .mqCu'); if (MQ.v === 'lista') MQ.y = c.scrollTop; MQ.v = v; MQ.a = a; mqPinta(); c.scrollTop = v === 'lista' ? MQ.y ?? 0 : 0; }
function mqRepinta() { mqTarjeta(); if (mode === 'home') refresh(); if ($('#mqDlg')?.open && MQ.v === 'lista') mqPinta(); }   // llegó algo de otro teléfono: no se pisa un formulario a medio llenar
function mqEstado() { const p = $('#mqDlg .mqSin'); if (p) p.textContent = mqSinTxt(); }
const mqSinTxt = () => !db.team ? mqL('Se guarda solo en este teléfono. Para tenerlo también en otro, activa la sincronización en Equipos.', 'It’s saved only on this phone. To have it on another one too, turn on syncing in Teams.', 'Fica salvo só neste celular. Para ter também em outro, ative a sincronização em Equipes.')
  : MQ.err || !navigator.onLine ? mqL('Guardado en este teléfono. Se sube solo cuando haya conexión.', 'Saved on this phone. It uploads by itself when you’re back online.', 'Salvo neste celular. É enviado sozinho quando houver conexão.') : '';
function mqAviso(txt, des) {
  const b = $('#mqDlg .mqAv'); clearTimeout(mqAviso.t); if (!b) return; b.hidden = !txt; if (!txt) { MQ.des = null; return; }
  MQ.des = des; b.innerHTML = `<span>${esc(txt)}</span>${des ? `<button type="button" data-mq="des">${mqL('Deshacer', 'Undo', 'Desfazer')}</button>` : ''}`; mqAviso.t = setTimeout(() => mqAviso(null), 8000);
}
const mqCaja = (id, v, ph = '') => `<span class="mqDin"><input id="${id}" inputmode="numeric" autocomplete="off" maxlength="12" value="${v == null ? '' : mqPlata(v).slice(1)}" placeholder="${ph}"></span>`;
const mqNum = s => { const n = String(s ?? '').replace(/\D/g, ''); return n === '' ? null : +n; };
const mqMesNav = (p, q) => `<div class="mqMes"><button type="button" data-mq="mes" data-n="-1" aria-label="${mqL('Mes anterior', 'Previous month', 'Mês anterior')}"${p ? '' : ' disabled'}>${mqIc('chev')}</button><b aria-live="polite">${mqMay(mqNom(MQ.m, true))}</b><button type="button" data-mq="mes" data-n="1" aria-label="${mqL('Mes siguiente', 'Next month', 'Mês seguinte')}"${q ? '' : ' disabled'}>${mqIc('chev')}</button></div>`;
const mqMin = () => [mqCfg()?.desde ?? mqHoyM(), ...MQ.L.filter(x => x.t === 'atl').map(x => x.desde)].sort()[0], mqMax = () => mqSuma(mqHoyM(), 12);   // se puede anotar por adelantado
const mqNavM = () => mqMesNav(MQ.m > mqMin(), MQ.m < mqMax());

function mqPinta() {
  const d = $('#mqDlg'); if (!d) return; if (!mqVe()) return d.close();
  const H = d.querySelector('.mqCab'), C = d.querySelector('.mqCu'), x = `<button type="button" data-mq="x" aria-label="${mqL('Cerrar', 'Close', 'Fechar')}">${mqIc('no')}</button>`, vol = `<button type="button" class="mqVol" data-mq="lista" aria-label="${mqL('Volver a la lista', 'Back to the list', 'Voltar à lista')}">${mqIc('chev')}</button>`;
  const a = MQ.v === 'atleta' && db.athletes.find(y => y.id === MQ.a); if (MQ.v === 'atleta' && !a) MQ.v = 'lista';
  if (MQ.v === 'cfg') { H.innerHTML = (mqCfg() ? vol : '') + `<h2>${mqCfg() ? mqL('Valor de la mensualidad', 'Monthly fee amount', 'Valor da mensalidade') : mqL('Mensualidades', 'Monthly fees', 'Mensalidades')}</h2>` + x; C.innerHTML = mqVCfg(); }
  else if (a) { H.innerHTML = vol + `<h2>${esc(a.name)}</h2>` + x; C.innerHTML = mqVAtl(a); }
  else { H.innerHTML = `<h2>${mqL('Mensualidades', 'Monthly fees', 'Mensalidades')}</h2><button type="button" data-mq="cfg" aria-label="${mqL('Cambiar el valor', 'Change the amount', 'Mudar o valor')}" title="${mqL('Cambiar el valor', 'Change the amount', 'Mudar o valor')}">${mqIc('engranaje')}</button>` + x; C.innerHTML = mqVLista(); }
}
// lo que debe de otros meses, en pocas palabras
function mqAtrasTxt(L) { return !L.length ? '' : L.length <= 2 ? mqL('Debe también ', 'Also owes ', 'Deve também ') + L.map(m => mqNom(m, m.slice(0, 4) !== MQ.m.slice(0, 4))).join(mqL(' y ', ' and ', ' e ')) : mqL(`Debe también ${L.length} meses anteriores`, `Also owes ${L.length} earlier months`, `Deve também ${L.length} meses anteriores`); }
function mqVLista() {
  const G = db.groups, T0 = mqGente(), sinG = G.length && T0.some(a => !G.some(g => g.id === a.grp)); const S = grpSet(MQ.g); if (MQ.g && MQ.g !== '_' && !S) MQ.g = '';
  const A = T0.filter(a => !MQ.g ? true : MQ.g === '_' ? !G.some(g => g.id === a.grp) : S.has(a.grp)), m = MQ.m, R = mqRes(A, m), t = mqTarde(m);
  const F = R.E.filter(e => e.k === 'falta' || e.k === 'parte'), O = R.E.filter(e => e.k === 'ok'), N = R.E.filter(e => e.k === 'no');
  const fuera = mqFuera(T0, m, S);
  const fila = (e, sub, der) => `<div class="mqFila"><button type="button" data-mq="atleta" data-a="${esc(e.a.id)}"><span class="av">${avHtml(e.a.foto, e.a.name)}</span><span><b>${esc(e.a.name)}</b><small>${sub}</small></span></button>${der}</div>`;
  const otros = e => { const s = mqAtrasTxt(mqAtras(e.a, m)); return s ? `<br><span class="mqMal">${s}</span>` : ''; };
  const falta = F.map(e => fila(e, (e.k === 'parte' ? mqL(`Abonó ${mqPlata(e.p)}, faltan ${mqPlata(e.r)}`, `Paid ${mqPlata(e.p)}, ${mqPlata(e.r)} left`, `Pagou ${mqPlata(e.p)}, faltam ${mqPlata(e.r)}`) : mqPlata(e.v)) + otros(e),
    `<button type="button" class="mqSi mark" data-mq="pago" data-a="${esc(e.a.id)}" aria-label="${esc(mqL(`Anotar que ${e.a.name} pagó ${mqPlata(e.r)}`, `Note that ${e.a.name} paid ${mqPlata(e.r)}`, `Anotar que ${e.a.name} pagou ${mqPlata(e.r)}`))}">${mqL('Pagó', 'Paid', 'Pagou')}</button>`)).join('');
  const pago = O.map(e => { const u = e.P.at(-1); return fila(e, `${mqPlata(e.p)} · ${mqDia(u.date)}${u.via ? ' · ' + MQ_VIA[u.via] : ''}${otros(e)}`, mqIc('ok')); }).join('');
  const gr = (tx, n, c = '') => `<h3 class="mqGr"><b class="${c}">${tx}</b><span>${n}</span></h3>`;
  return mqNavM() + (G.length ? `<select class="mqEq" id="mqEq" aria-label="${mqL('Equipo', 'Team', 'Equipe')}"><option value="">${mqL('Todos los equipos', 'All teams', 'Todas as equipes')}</option>${grpOps(MQ.g, { club: c => c.name })}${sinG ? `<option value="_"${MQ.g === '_' ? ' selected' : ''}>${mqL('Sin equipo', 'No team', 'Sem equipe')}</option>` : ''}</select>` : '')
    + `<div class="mqRes" style="margin-top:8px"><b>${R.n ? mqL(`${R.ok} de ${R.n} pagaron`, `${R.ok} of ${R.n} paid`, `${R.ok} de ${R.n} pagaram`) : mqL('Nadie paga este mes', 'Nobody pays this month', 'Ninguém paga este mês')}</b>${mqBarra(R)}<p><span>${mqL('Recibido', 'Received', 'Recebido')} <b>${mqPlata(R.rec + fuera)}</b></span><span>${mqL('Falta', 'Still due', 'Falta')} <b>${mqPlata(R.falta)}</b></span></p>${fuera ? `<p class="mqNota" style="margin:4px 0 0">${mqL(`Incluye ${mqPlata(fuera)} de atletas que ya no están en tu lista.`, `Includes ${mqPlata(fuera)} from athletes who are no longer on your list.`, `Inclui ${mqPlata(fuera)} de atletas que já não estão na sua lista.`)}</p>` : ''}</div>`
    + (F.length ? gr(t ? mqL('Atrasados', 'Overdue', 'Atrasados') : mqL('Faltan por pagar', 'Haven’t paid yet', 'Falta pagar'), F.length, t ? 'mqMal' : 'mqPen') + (!t && m === mqHoyM() ? `<p class="mqNota">${mqL(`Tienen hasta el día ${mqCfg().dia}.`, `They have until day ${mqCfg().dia}.`, `Têm até o dia ${mqCfg().dia}.`)}</p>` : '') + falta : '')
    + (O.length ? gr(mqL('Pagaron', 'Paid', 'Pagaram'), O.length, 'mqBien') + pago : '')
    + (N.length ? gr(mqL('No pagan este mes', 'Not paying this month', 'Não pagam este mês'), N.length) + N.map(e => fila(e, otros(e).replace('<br>', '') || mqL('Sin mensualidad', 'No fee', 'Sem mensalidade'), '')).join('') : '')
    + (!R.E.some(e => e.k !== 'na') ? `<p class="mqNota" style="text-align:center;padding:18px">${mqL('Ningún atleta pagaba todavía en este mes.', 'No athlete was paying yet in this month.', 'Nenhum atleta pagava ainda neste mês.')}</p>` : '')
    + `<p class="mqPie">${mqL('Es solo un registro tuyo: Ímpetu no cobra ni mueve dinero. No lo ven los atletas, los ayudantes ni los otros entrenadores.', 'This is only your own record: Ímpetu doesn’t charge or move money. Athletes, assistants and other coaches can’t see it.', 'É só um registro seu: o Ímpetu não cobra nem movimenta dinheiro. Atletas, auxiliares e outros treinadores não veem.')} <span class="mqSin">${mqSinTxt()}</span></p>`;
}
function mqVAtl(a) {
  const m = MQ.m, e = mqEst(a, m), t = mqTarde(m), at = mqAtl(a.id), prop = mqVigente(at?.vals ?? [], m), tp = !prop || prop.v == null ? 'eq' : prop.v === 0 ? 'cero' : 'otro', no = MQ.L.some(x => x.t === 'no' && x.athlete === a.id && x.m === m);
  const est = { ok: [mqL('Pagó', 'Paid', 'Pagou'), 'mqBien'], parte: [mqL(`Faltan ${mqPlata(e.r)}`, `${mqPlata(e.r)} left`, `Faltam ${mqPlata(e.r)}`), t ? 'mqMal' : 'mqPen'], falta: [mqL(`Falta ${mqPlata(e.r)}`, `${mqPlata(e.r)} due`, `Falta ${mqPlata(e.r)}`), t ? 'mqMal' : 'mqPen'], no: [mqL('No paga este mes', 'Not paying this month', 'Não paga este mês'), ''], na: [mqL('Todavía no pagaba', 'Wasn’t paying yet', 'Ainda não pagava'), ''] }[e.k];
  const via = MQ.via ?? '', form = `<form class="mqF" data-f="pago"><div class="mq2"><label>${mqL('Valor que pagó', 'Amount paid', 'Valor pago')}${mqCaja('mqV', e.r || null)}</label><label>${mqL('Fecha', 'Date', 'Data')}<input type="date" id="mqD" value="${dayKey(Date.now())}" max="${dayKey(Date.now())}" required></label></div>
    <fieldset class="mqOp"><legend>${mqL('Cómo pagó', 'How they paid', 'Como pagou')}</legend>${Object.entries(MQ_VIA).map(([k, n]) => `<label><input type="radio" name="mqVia" value="${k}"${via === k ? ' checked' : ''}>${n}</label>`).join('')}</fieldset>
    <label>${mqL('Nota (opcional)', 'Note (optional)', 'Nota (opcional)')}<input id="mqN" maxlength="120" autocomplete="off"></label><p class="mqErr" role="alert"></p><button class="mark set">${mqL('Guardar pago', 'Save payment', 'Salvar pagamento')}</button></form>`;
  const Y = m.slice(0, 4), MS = Array.from({ length: 12 }, (_, i) => `${Y}-${String(i + 1).padStart(2, '0')}`), ic = { ok: ['ok', 'mqBien', mqL('pagó', 'paid', 'pagou')], parte: ['igual', 'mqPen', mqL('abonó una parte', 'paid part', 'pagou uma parte')], falta: ['no', 'mqMal', mqL('falta', 'due', 'falta')], no: ['prohibido', '', mqL('no paga', 'no fee', 'não paga')], na: ['', 'vac', mqL('todavía no pagaba', 'wasn’t paying yet', 'ainda não pagava')] };
  const h = mqHoyM(), des = []; for (let x = mqSuma(h, -18); x <= mqSuma(h, 3); x = mqSuma(x, 1)) des.push(x); if (at && !des.includes(at.desde)) des.unshift(at.desde);
  return mqNavM() + `<div class="mqRes"><b class="${est[1]}" style="margin:0">${est[0]}</b>${e.k === 'ok' || e.k === 'parte' ? `<p><span>${mqL('Recibido', 'Received', 'Recebido')} <b>${mqPlata(e.p)}</b> ${mqL('de', 'of', 'de')} ${mqPlata(e.v)}</span></p>` : ''}${e.k !== 'na' && mqAtras(a, m).length ? `<p class="mqMal">${mqAtrasTxt(mqAtras(a, m))}</p>` : ''}</div>`
    + (e.P.length ? `<div class="mqCaja"><h3>${e.P.length === 1 ? mqL('Pago anotado', 'Recorded payment', 'Pagamento anotado') : mqL('Pagos anotados', 'Recorded payments', 'Pagamentos anotados')}</h3>${e.P.map(p => `<div class="mqPg"><span><b>${mqPlata(p.v)}</b><small>${[mqDia(p.date), p.via && MQ_VIA[p.via], p.nota && esc(p.nota)].filter(Boolean).join(' · ')}</small></span><button type="button" data-mq="borra" data-id="${esc(p.id)}" aria-label="${esc(mqL(`Borrar el pago de ${mqPlata(p.v)}`, `Delete the ${mqPlata(p.v)} payment`, `Apagar o pagamento de ${mqPlata(p.v)}`))}">${mqIc('no')}</button></div>`).join('')}</div>` : '')
    + (e.r > 0 ? `<div class="mqCaja"><h3>${mqL('Anotar un pago', 'Record a payment', 'Anotar um pagamento')}</h3>${form}</div>` : `<details class="mqCaja"><summary>${mqL('Anotar otro pago', 'Record another payment', 'Anotar outro pagamento')}</summary>${form}</details>`)
    + `<div class="mqCaja"><h3>${Y}</h3><div class="mqAno">${MS.map(x => { const s = x <= h || mqEst(a, x).P.length ? mqEst(a, x).k : 'na', q = ic[s === 'falta' && !mqTarde(x) ? 'falta' : s]; return `<button type="button" data-mq="irmes" data-m="${x}"${x === m ? ' aria-current="true"' : ''} class="${s === 'na' ? 'vac' : ''}" aria-label="${mqNom(x)}: ${x > h && s === 'na' ? mqL('todavía no llega', 'not here yet', 'ainda não chegou') : q[2]}">${mqFecha(x).toLocaleDateString(MQ_LOC, { month: 'short' }).replace('.', '')}${q[0] ? `<span class="${s === 'falta' && !mqTarde(x) ? 'mqPen' : q[1]}">${s === 'falta' && !mqTarde(x) ? mqIc('reloj') : mqIc(q[0])}</span>` : '<span>–</span>'}</button>`; }).join('')}</div></div>`
    + `<details class="mqCaja"><summary>${mqL('Cuánto paga', 'How much they pay', 'Quanto paga')}</summary><form class="mqF" data-f="atl"><fieldset class="mqOp">${[['eq', mqL(`La del equipo (${mqPlata(mqDebeEq(a, m))})`, `The team’s fee (${mqPlata(mqDebeEq(a, m))})`, `A da equipe (${mqPlata(mqDebeEq(a, m))})`)], ['otro', mqL('Otro valor', 'Another amount', 'Outro valor')], ['cero', mqL('No paga', 'Doesn’t pay', 'Não paga')]].map(([k, n]) => `<label><input type="radio" name="mqTp" value="${k}"${tp === k ? ' checked' : ''}>${n}</label>`).join('')}</fieldset>
      <label id="mqOtroL"${tp === 'otro' ? '' : ' hidden'}>${mqL('Su valor al mes', 'Their monthly amount', 'Valor dele por mês')}${mqCaja('mqOtro', tp === 'otro' ? prop.v : null)}</label>
      <p class="mqNota">${mqL(`El cambio vale desde ${mqNom(m, true)}. Los meses anteriores se quedan como estaban.`, `The change applies from ${mqNom(m, true)}. Earlier months stay as they were.`, `A mudança vale a partir de ${mqNom(m, true)}. Os meses anteriores ficam como estavam.`)}</p>
      <label>${mqL('Paga desde', 'Pays since', 'Paga desde')}<select id="mqDes">${des.map(x => `<option value="${x}"${x === (at?.desde ?? h) ? ' selected' : ''}>${mqMay(mqNom(x, true))}</option>`).join('')}</select></label>
      <p class="mqErr" role="alert"></p><button class="mark set">${mqL('Guardar', 'Save', 'Salvar')}</button></form></details>`
    + (e.P.length || e.k === 'na' || e.k === 'no' && !no ? '' : `<button type="button" class="mqGrande" data-mq="${no ? 'sipaga' : 'nopaga'}">${no ? mqL('Este mes sí paga', 'They do pay this month', 'Este mês paga, sim') : mqL('Este mes no paga', 'Not paying this month', 'Este mês não paga')}</button>`);
}
function mqDebeEq(a, m) { const C = mqCfg(), v = mqVigente(C.vals, m) ?? [...C.vals].sort((x, y) => x.m < y.m ? -1 : 1)[0]; return v.g[mqGrpEn(a, m)] ?? v.b; }
function mqVCfg() {
  const C = mqCfg(), v = C && [...C.vals].sort((x, y) => x.m < y.m ? 1 : -1)[0], h = mqHoyM(), G = grpOrden(), fut = v && v.m > h;
  return (C ? '' : `<p style="margin:0 0 16px;line-height:1.5">${mqL('Pon cuánto se paga al mes y anota quién va pagando. Es solo un registro: Ímpetu no cobra ni mueve dinero.', 'Set how much is paid each month and note who pays. It’s only a record: Ímpetu doesn’t charge or move money.', 'Defina quanto se paga por mês e anote quem vai pagando. É só um registro: o Ímpetu não cobra nem movimenta dinheiro.')}</p>`)
    + `<form class="mqF" data-f="cfg"><label>${mqL('Mensualidad de cada atleta', 'Monthly fee per athlete', 'Mensalidade de cada atleta')}${mqCaja('mqB', v?.b, '80.000')}</label>
    ${G.length ? `<details class="mqCaja" style="margin:0"${v && Object.keys(v.g).length ? ' open' : ''}><summary>${mqL('Un valor distinto por equipo', 'A different amount per team', 'Um valor diferente por equipe')}</summary><div class="mqF">${G.map((g, i) => `<label>${esc(grpNom(g))}${mqCaja('mqG' + i, v?.g[g.id], mqL('El mismo', 'The same', 'O mesmo'))}</label>`).join('')}</div></details>` : ''}
    <label>${mqL('Se paga hasta el día', 'Due by day of the month', 'Paga-se até o dia')}<select id="mqDi">${Array.from({ length: 31 }, (_, i) => `<option${(C?.dia ?? 5) === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label>
    ${C ? `<fieldset class="mqOp"><legend>${mqL('El valor nuevo vale desde', 'The new amount applies from', 'O novo valor vale a partir de')}</legend>${[h, mqSuma(h, 1)].map((x, i) => `<label><input type="radio" name="mqDe" value="${x}"${(fut ? 1 : 0) === i ? ' checked' : ''}>${mqMay(mqNom(x))}</label>`).join('')}</fieldset><p class="mqNota">${mqL('Los meses anteriores conservan el valor que tenían.', 'Earlier months keep the amount they had.', 'Os meses anteriores mantêm o valor que tinham.')}</p>`
      : `<label>${mqL('Empezar a contar desde', 'Start counting from', 'Começar a contar a partir de')}<select id="mqDe0">${Array.from({ length: 14 }, (_, i) => mqSuma(h, 1 - i)).map(x => `<option value="${x}"${x === h ? ' selected' : ''}>${mqMay(mqNom(x, true))}</option>`).join('')}</select></label><p class="mqNota">${mqL('Solo lo ves tú, con tu código de sincronización. No lo ven los atletas, los ayudantes ni los otros entrenadores.', 'Only you can see it, with your sync code. Athletes, assistants and other coaches can’t.', 'Só você vê, com seu código de sincronização. Atletas, auxiliares e outros treinadores não veem.')}</p>`}
    <p class="mqErr" role="alert"></p><button class="mark set">${mqL('Guardar', 'Save', 'Salvar')}</button></form>`;
}

// ---------- toques ----------
function mqToque(ev) {
  const b = ev.target.closest('[data-mq]'); if (!b) return; const k = b.dataset.mq, a = b.dataset.a && db.athletes.find(x => x.id === b.dataset.a);
  if (k === 'x') return $('#mqDlg').close();
  if (k === 'lista') return mqA('lista');
  if (k === 'cfg') return mqA('cfg');
  if (k === 'mes') { MQ.m = mqSuma(MQ.m, +b.dataset.n); mqPinta(); return $(`#mqDlg [data-mq="mes"][data-n="${b.dataset.n}"]`)?.focus({ preventScroll: true }); }
  if (k === 'irmes') { const m = b.dataset.m; if (m > mqMax()) return; MQ.m = m; mqPinta(); $('#mqDlg .mqCu').scrollTop = 0; return; }
  if (k === 'atleta') return mqA('atleta', b.dataset.a);
  if (k === 'pago' && a) {   // un toque: pagó lo que le faltaba, hoy
    const r = mqEst(a, MQ.m).r; if (!(r > 0) || Date.now() - (MQ.tq || 0) < 600) return; MQ.tq = Date.now();   // al anotarlo la lista sube: un doble toque no puede caer en el siguiente
    let id = `p_${a.id}_${MQ.m}`; if (MQ.L.some(x => x.id === id)) id = 'p_' + uid();   // el mismo id en dos teléfonos: no se anota dos veces
    mqPon({ id, t: 'pago', athlete: a.id, m: MQ.m, v: r, date: dayKey(Date.now()) }); const i = [...$$('#mqDlg .mqSi')].indexOf(b); mqGuarda(); mqPinta(); const S = $$('#mqDlg .mqSi'); (S[i] ?? S[S.length - 1])?.focus({ preventScroll: true }); return mqAviso(mqL(`${a.name}: ${mqPlata(r)} anotados`, `${a.name}: ${mqPlata(r)} recorded`, `${a.name}: ${mqPlata(r)} anotados`), () => mqQuita(id));
  }
  if (k === 'des') { const f = MQ.des; mqAviso(null); if (f) { f(); mqGuarda(); mqPinta(); } return; }
  if (k === 'borra') { const p = MQ.L.find(x => x.id === b.dataset.id); if (!p) return; mqQuita(p.id); mqGuarda(); mqPinta(); return mqAviso(mqL('Pago borrado', 'Payment deleted', 'Pagamento apagado'), () => mqPon(p)); }
  if (k === 'nopaga') { mqPon({ id: `n_${MQ.a}_${MQ.m}`, t: 'no', athlete: MQ.a, m: MQ.m }); mqGuarda(); return mqPinta(); }
  if (k === 'sipaga') { mqQuita(`n_${MQ.a}_${MQ.m}`); mqGuarda(); return mqPinta(); }
}
function mqCambio(e) {
  if (e.target.id === 'mqEq') { MQ.g = e.target.value; mqPinta(); $('#mqEq')?.focus({ preventScroll: true }); }
  if (e.target.name === 'mqTp') { const o = e.target.value === 'otro'; $('#mqOtroL').hidden = !o; if (o) $('#mqOtro').focus(); }
}
function mqEnvia(ev) {
  ev.preventDefault(); const f = ev.target, q = s => f.querySelector(s), mal = (t, el) => { [...f.querySelectorAll('.mqErr')].at(-1).textContent = t; el?.focus(); };
  if (f.dataset.f === 'pago') {
    const v = mqNum(q('#mqV').value), date = q('#mqD').value; if (!(v > 0)) return mal(mqL('Escribe cuánto pagó.', 'Write how much they paid.', 'Escreva quanto pagou.'), q('#mqV')); if (!date) return mal(mqL('Elige la fecha.', 'Choose the date.', 'Escolha a data.'), q('#mqD'));
    const via = q('[name="mqVia"]:checked')?.value; if (via) MQ.via = via; const id = 'p_' + uid(), an = db.athletes.find(x => x.id === MQ.a)?.name ?? '';
    mqPon({ id, t: 'pago', athlete: MQ.a, m: MQ.m, v, date, via, nota: q('#mqN').value }); mqGuarda(); mqPinta(); $('#mqDlg .mqCu').scrollTop = 0; return mqAviso(`${an}: ${mqPlata(v)} ${mqL('anotados', 'recorded', 'anotados')}`, () => mqQuita(id));
  }
  if (f.dataset.f === 'atl') {
    const tp = q('[name="mqTp"]:checked').value, v = tp === 'eq' ? null : tp === 'cero' ? 0 : mqNum(q('#mqOtro').value); if (tp === 'otro' && !(v > 0)) return mal(mqL('Escribe su valor al mes.', 'Write their monthly amount.', 'Escreva o valor dele por mês.'), q('#mqOtro'));
    const at = mqAtl(MQ.a), ant = mqVigente(at?.vals ?? [], MQ.m), vals = (ant?.v ?? null) === v ? at?.vals ?? [] : [...(at?.vals ?? []).filter(x => x.m < MQ.m), { m: MQ.m, v }];   // sin cambios en el valor no se toca su historial
    mqPon({ id: 'a_' + MQ.a, t: 'atl', athlete: MQ.a, desde: q('#mqDes').value, vals, eq: mqAtl(MQ.a)?.eq }); mqGuarda(); mqPinta(); $('#mqDlg .mqCu').scrollTop = 0; return mqAviso(mqL('Guardado', 'Saved', 'Salvo'));
  }
  const b = mqNum(q('#mqB').value); if (!(b > 0)) return mal(mqL('Escribe cuánto se paga al mes.', 'Write how much is paid each month.', 'Escreva quanto se paga por mês.'), q('#mqB'));
  const C = mqCfg(), g = {}; grpOrden().forEach((x, i) => { const n = mqNum(q('#mqG' + i)?.value); if (n != null && n !== b) g[x.id] = n; });
  const m = C ? q('[name="mqDe"]:checked').value : q('#mqDe0').value;
  mqPon({ id: 'cfg', t: 'cfg', dia: +q('#mqDi').value, desde: C?.desde ?? m, vals: [...(C?.vals ?? []).filter(x => x.m < m), { m, b, g }] });
  if (!C) mqGente().forEach(a => { if (!mqAtl(a.id)) mqPon({ id: 'a_' + a.id, t: 'atl', athlete: a.id, desde: m, vals: [] }); });
  mqGuarda(); if (!C) MQ.m = mqHoyM(); mqA('lista'); mqTour(); mqAviso(mqL('Guardado', 'Saved', 'Salvo'));
}

// copia de seguridad (Más › Copia de seguridad): va dentro del mismo archivo, solo si este teléfono es del entrenador principal
const mqCopia = () => mqVe() && MQ.L.length ? MQ.L : undefined;
function mqRestaura(L) { if (!mqVe() || !Array.isArray(L)) return; mqJunta(L.map(x => ({ id: x?.id, data: x, u: +x?.u || 1 }))); MQ.push = 0; mqLocal(); scheduleSync(); mqRepinta(); }

// recorrido de primera vez, cuando ya hay lista que enseñar
function mqTour() { if (typeof RCT !== 'object' || typeof RC_DLG !== 'object') return;
  RC_DLG.mqDlg = 'mensual'; RCT.mensual ??= { t: mqL('Mensualidades', 'Monthly fees', 'Mensalidades'), ic: 'ok',
    f: mqL('Toca a cada atleta que ya pagó y mira a quién le falta.', 'Tap each athlete who has paid and see who is still due.', 'Toque em cada atleta que já pagou e veja quem falta.'),
    q: mqL('La lista de quién pagó el mes y a quién le falta.', 'The list of who paid this month and who hasn’t.', 'A lista de quem pagou o mês e de quem falta.'),
    s: mqL('Llevar las cuentas del club sin cuaderno ni planillas.', 'Keep the club’s accounts without a notebook or spreadsheets.', 'Cuidar das contas do clube sem caderno nem planilhas.'),
    p: [['.mqRes', mqL('Cuántos pagaron, cuánto recibiste y cuánto falta.', 'How many paid, how much you received and how much is due.', 'Quantos pagaram, quanto você recebeu e quanto falta.')], ['.mqSi', mqL('Un toque anota el pago completo con la fecha de hoy. Se puede deshacer.', 'One tap records the full payment with today’s date. You can undo it.', 'Um toque anota o pagamento completo com a data de hoje. Dá para desfazer.')],
      ['.mqFila > button:first-child', mqL('Toca el nombre para anotar un abono, ver todo su año o cambiar cuánto paga.', 'Tap the name to record a part payment, see their whole year or change how much they pay.', 'Toque no nome para anotar um pagamento parcial, ver o ano todo ou mudar quanto paga.')], ['[data-mq="cfg"]', mqL('Aquí cambias el valor de la mensualidad y el día límite.', 'Change the monthly amount and the due day here.', 'Aqui você muda o valor da mensalidade e o dia limite.')]] };
  rcMira(); }
MODS.p.then(() => { if (mqVe()) { mqTarjeta(); if (mode === 'home' && mqCfg()) refresh(); if (db.team) mqSync(); } });
