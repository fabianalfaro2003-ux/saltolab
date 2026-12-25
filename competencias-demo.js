// SOLO VISTA PREVIA, nunca publicar: datos inventados y un servidor de mentira dentro del navegador (nada sale de aquí).
// Imita las reglas de supabase/competencias_atleta.sql para poder probar como entrenador y como atleta en el mismo teléfono.
(() => {
  const P = Storage.prototype, G = P.getItem, S = P.setItem, R = P.removeItem, raw = k => G.call(localStorage, k), pon = (k, v) => S.call(localStorage, k, v);
  const V = 'cd3_', rol = raw(V + 'rol') || 'coach', pre = V + rol + '_';
  P.getItem = function (k) { return G.call(this, this === localStorage ? pre + k : k); };
  P.setItem = function (k, v) { return S.call(this, this === localStorage ? pre + k : k, v); };
  P.removeItem = function (k) { return R.call(this, this === localStorage ? pre + k : k); };
  const borra = () => { Object.keys(localStorage).filter(k => k.startsWith('cd')).forEach(k => R.call(localStorage, k)); };
  const hoy = Date.now(), dia = n => new Date(new Date(hoy + n * 864e5).toLocaleDateString('sv') + 'T12:00').toISOString(), u = hoy - 9e6;
  const srv = () => JSON.parse(raw(V + 'srv') || 'null'), guarda = s => pon(V + 'srv', JSON.stringify(s));
  const ATH = { ana: { id: 'ana', name: 'Ana', kg: 58, cm: 166, age: 24, sex: 'F', sport: 'futbol', grp: 'inf', u }, luis: { id: 'luis', name: 'Luis', kg: 72, cm: 178, age: 23, sex: 'M', sport: 'futbol', grp: 'juv', u } };
  const saltos = id => [9, 6, 3].map((d, i) => ({ id: 's' + id + i, u, athlete: id, date: dia(-d), type: 'CMJ', h: 31 + i + (id === 'luis' ? 6 : 0) }));
  if (!srv()) { const it = {}, mete = (kind, d) => it[d.id] = { id: d.id, kind, data: d, u, deleted: false, updated_at: new Date(u).toISOString() };
    mete('group', { id: 'inf', name: 'Femenino', sport: 'futbol', u }); mete('group', { id: 'juv', name: 'Masculino', sport: 'futbol', u }); Object.values(ATH).forEach(a => mete('athlete', a)); Object.keys(ATH).flatMap(saltos).forEach(j => mete('jump', j));
    mete('event', { id: 'ev1', u, athlete: 'equipo', grp: 'inf', type: 'Competición', name: 'Copa Femenina', date: dia(6), end: dia(7) });
    ['ana', 'luis'].forEach(a => mete('plan', { id: 'pl_' + a, u, athlete: a, date: dia(1), type: 'Fuerza', min: 60, rpe: 7 }));
    guarda({ it, av: { ana: [], luis: [] } }); }
  if (!localStorage.getItem('saltolab_perfil')) { const L = localStorage, c = rol === 'coach', parq = a => ({ id: 'pq' + a, u, athlete: a, date: dia(-1), test: 'parq', ok: true });
    L.setItem('saltolab_perfil', c ? 'coach' : 'atleta'); L.setItem('saltolab_obj', JSON.stringify({ goals: ['sport'], sport: 'futbol', focus: {} })); L.setItem('saltolab_noacc', '1'); L.setItem('saltolab_rcOff', '1'); L.setItem('saltolab_lang', 'es'); L.setItem('saltolab_ctaNo', String(hoy)); L.setItem('saltolab_masc', JSON.stringify({ on: false }));
    if (c) L.setItem('saltolab', JSON.stringify({ athletes: Object.values(ATH), jumps: [], deleted: [], groups: [], team: 'DEMO-DEMO-DEMO', pushedAt: hoy, pulledAt: null }));
    else { L.setItem('saltolab', JSON.stringify({ athletes: [{ ...ATH[rol], grp: undefined }], jumps: saltos(rol), tests: [parq(rol)], deleted: [] })); L.setItem('saltolab_self', rol); L.setItem('saltolab_coach', JSON.stringify({ tok: rol, name: 'Mi club', aid: rol, pushedAt: hoy })); } }
  const toca = (s, d, a) => d.athlete === a || d.athlete === 'equipo' && (!d.grp || s.it[a]?.data?.grp === d.grp);
  const RPC = {
    sl_pull: ({ since }) => { const t = Date.parse(since) - 3e5; return Object.values(srv().it).filter(i => Date.parse(i.updated_at) > t); },
    sl_push: ({ rows }) => { const s = srv(); rows.forEach(r => { const o = s.it[r.id]; if (o && o.u >= r.u) return; const nuevo = !o || o.deleted, d = r.data;
      s.it[r.id] = { id: r.id, kind: r.kind, data: r.deleted ? null : d, deleted: !!r.deleted, u: r.u, updated_at: new Date().toISOString() };
      if (nuevo && !r.deleted && r.kind === 'event' && d.type === 'Competición') Object.keys(s.av).filter(a => toca(s, d, a)).forEach(a => s.av[a].push({ titulo: 'Competición nueva', cuerpo: `${d.name || 'Competición'} el ${new Date(d.date).toLocaleDateString('es')}.`, ir: 'compe' })); }); guarda(s); return rows.length; },
    sl_athlete_pull: ({ token: a }) => { const s = srv(); return Object.values(s.it).filter(i => !i.deleted && (i.data.athlete === a && !['athlete', 'group'].includes(i.kind) || i.kind === 'event' && i.data.type === 'Competición' && toca(s, i.data, a) || i.kind === 'group' && i.id === s.it[a].data.grp)); },
    sl_athlete_push_rows: () => 0, sl_athlete_team: () => [] };
  const F = window.fetch.bind(window);
  window.fetch = async (url, o) => { const m = /supabase\.co\/(?:rest\/v1\/rpc\/(\w+))?/.exec(String(url?.url ?? url)); if (!m) return F(url, o);
    const r = RPC[m[1]]; return new Response(JSON.stringify(r ? r(JSON.parse(o.body)) : null), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch {}
  addEventListener('load', () => {
    const b = document.createElement('div'), st = document.createElement('style');
    st.textContent = '#cdBar{position:sticky;top:0;z-index:9000;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 12px;background:#123a2e;color:#eafff6;font:600 13px/1.3 system-ui}#cdBar span{flex:1 0 100%;font-weight:500}#cdBar button{padding:6px 12px;border-radius:99px;border:1px solid #73e2a7;background:transparent;color:#eafff6;font:inherit;min-height:0}#cdBar button[aria-pressed=true]{background:#73e2a7;color:#06231a}#cdBar button:last-child{margin-left:auto;border-color:transparent;text-decoration:underline;padding:6px 4px}';
    document.head.append(st); b.id = 'cdBar'; b.setAttribute('translate', 'no');
    b.innerHTML = '<span>Vista previa con datos inventados. Mira la app como:</span>' + [['coach', 'Entrenador'], ['ana', 'Ana (Femenino)'], ['luis', 'Luis (Masculino)']].map(([k, n]) => `<button data-cd="${k}" aria-pressed="${k === rol}">${n}</button>`).join('') + '<button data-cd="0">Reiniciar</button>';
    document.body.prepend(b);
    b.querySelectorAll('button').forEach(x => x.onclick = async () => { const k = x.dataset.cd; if (k === '0') { borra(); return location.reload(); }
      await sync(); for (let i = 0; i < 40 && (syncing || cSyncing); i++) await new Promise(r => setTimeout(r, 50)); pon(V + 'rol', k); location.reload(); });
    setTimeout(async () => { await modsCarga();
      if (rol === 'coach') { setMode('tools'); toolOpen(TOOLS.find(t => t.t.startsWith('Calendario de temporada'))); scrollTo(0, 0); }
      else { await sync(); const s = srv(), L = s.av[rol]; if (L.length) { s.av[rol] = []; guarda(s); setTimeout(() => avisoLlega(L), 900); } } }, 1200);
  });
})();
