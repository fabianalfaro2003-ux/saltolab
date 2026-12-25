// SOLO VISTA PREVIA, nunca publicar: datos inventados y un servidor de mentira dentro del navegador (nada sale de aquí).
// Imita supabase/mensualidades.sql: las cuotas solo se entregan al código del entrenador principal.
(() => {
  const P = Storage.prototype, G = P.getItem, S = P.setItem, R = P.removeItem, raw = k => G.call(localStorage, k), pon = (k, v) => S.call(localStorage, k, v);
  const V = 'md1_', rol = raw(V + 'rol') || 'coach', pre = V + rol + '_', mio = function (k) { return this === localStorage ? pre + k : k; };
  P.getItem = function (k) { return G.call(this, mio.call(this, k)); }; P.setItem = function (k, v) { return S.call(this, mio.call(this, k), v); }; P.removeItem = function (k) { return R.call(this, mio.call(this, k)); };
  const borra = () => Object.keys(localStorage).filter(k => k.startsWith('md1_')).forEach(k => R.call(localStorage, k));
  const hoy = Date.now(), dia = n => new Date(hoy + n * 864e5).toLocaleDateString('sv'), u = hoy - 9e6, CODE = 'DEMO-DEMO-DEMO';
  const mes = n => { const d = new Date(); d.setDate(15); d.setMonth(d.getMonth() + n); return d.toLocaleDateString('sv').slice(0, 7); };
  const srv = () => JSON.parse(raw(V + 'srv') || 'null'), guarda = s => pon(V + 'srv', JSON.stringify(s));
  const GR = [{ id: 'g13', name: 'Sub-13', sport: 'futbol', u }, { id: 'g15', name: 'Sub-15', sport: 'futbol', u }];
  const NOM = [['Ana Ruiz', 'g13'], ['Camilo Rojas', 'g13'], ['Daniela Peña', 'g13'], ['Emilio Vargas', 'g13'], ['Juliana Mora', 'g13'], ['Mateo Díaz', 'g13'], ['Andrés Castro', 'g15'], ['Isabela Gil', 'g15'], ['Luis Ortega', 'g15'], ['Nicolás Parra', 'g15'], ['Sara León', 'g15'], ['Tomás Niño', 'g15']];
  const ATH = NOM.map(([name, grp], i) => ({ id: 'd' + i, name, grp, kg: 45 + i, cm: 150 + i * 2, age: grp === 'g13' ? 12 : 14, sex: /a /.test(name) ? 'F' : 'M', sport: 'futbol', u }));
  if (!srv()) { const it = {}, cu = {}, ya = new Date(u).toISOString(), mete = (k, d) => it[d.id] = { id: d.id, kind: k, data: d, u, deleted: false, updated_at: ya }, c = d => cu[d.id] = { id: d.id, data: { ...d, u }, u, deleted: false, updated_at: ya };
    GR.forEach(g => mete('group', g)); ATH.forEach(a => mete('athlete', a)); ATH.forEach((a, i) => mete('jump', { id: 'j' + i, u, athlete: a.id, date: new Date(hoy - (3 + i) * 864e5).toISOString(), type: 'CMJ', h: 22 + i }));
    const m0 = mes(0), m1 = mes(-1), m2 = mes(-2);
    c({ id: 'cfg', t: 'cfg', dia: 5, desde: m2, vals: [{ m: m2, b: 80000, g: { g15: 100000 } }] });
    ATH.forEach((a, i) => { const v = i === 2 ? 40000 : a.grp === 'g15' ? 100000 : 80000; c({ id: 'a_' + a.id, t: 'atl', athlete: a.id, desde: m2, vals: i === 2 ? [{ m: m2, v }] : i === 8 ? [{ m: m2, v: 0 }] : [] }); if (i === 8) return;
      const pg = (m, x, d, via) => c({ id: `p_${a.id}_${m}`, t: 'pago', athlete: a.id, m, v: x, date: d, ...(via ? { via } : {}) });
      pg(m2, v, m2 + '-04', 'e'); if (i !== 5) pg(m1, v, m1 + '-0' + (1 + i % 5), i % 2 ? 't' : 'e'); if (![1, 5, 7, 10].includes(i)) pg(m0, v, dia(-Math.min(i, new Date().getDate() - 1)), i % 3 ? 't' : 'e'); if (i === 7) pg(m0, 60000, dia(0), 'e'); });
    guarda({ it, cu }); }
  if (!localStorage.getItem('saltolab_perfil')) { const L = localStorage, at = rol === 'ana';
    for (const [k, v] of Object.entries({ perfil: at ? 'atleta' : 'coach', obj: JSON.stringify({ goals: ['sport'], sport: 'futbol', focus: {} }), noacc: '1', rcOff: '1', lang: 'es', ctaNo: String(hoy), masc: JSON.stringify({ on: false }) })) L.setItem('saltolab_' + k, v);
    if (at) { L.setItem('saltolab', JSON.stringify({ athletes: [{ ...ATH[0], grp: undefined }], jumps: [], tests: [{ id: 'pq', u, athlete: 'd0', date: new Date(hoy).toISOString(), test: 'parq', ok: true }], deleted: [] })); L.setItem('saltolab_self', 'd0'); L.setItem('saltolab_coach', JSON.stringify({ tok: 'd0', name: 'Mi club', aid: 'd0', pushedAt: hoy })); }
    else L.setItem('saltolab', JSON.stringify({ athletes: ATH, jumps: [], deleted: [], groups: GR, pushedAt: hoy, pulledAt: null, ...(rol === 'ayu' ? { team: 'clave-del-ayudante-de-demo', rol: 'ayudante', cid: 'ayu', chead: 'Tú' } : { team: CODE }) })); }
  const mal = m => ({ __mal: m }), desde = (L, since) => { const t = Date.parse(since) - 3e5; return Object.values(L).filter(i => Date.parse(i.updated_at) > t); };
  const mete = (L, rows) => rows.forEach(r => { if (!(L[r.id]?.u >= r.u)) L[r.id] = { id: r.id, ...(r.kind ? { kind: r.kind } : {}), data: r.deleted ? null : r.data, deleted: !!r.deleted, u: r.u, updated_at: new Date().toISOString() }; });
  const RPC = {
    sl_pull: ({ since }) => desde(srv().it, since), sl_c_pull: ({ since }) => desde(srv().it, since), sl_c_info: () => ({ id: 'ayu', role: 'ayudante', grps: null, name: 'Ayudante', head: 'Tú' }), sl_c_push: () => ({ n: 0, rej: [] }), sl_c_get: () => [],
    sl_push: ({ rows }) => { const s = srv(); mete(s.it, rows); guarda(s); return rows.length; },
    sl_cuotas_pull: ({ code, since }) => code === CODE ? desde(srv().cu, since) : mal('equipo no encontrado'),
    sl_cuotas_push: ({ code, rows }) => { if (code !== CODE) return mal('equipo no encontrado'); const s = srv(); mete(s.cu, rows); guarda(s); return rows.length; },
    sl_athlete_pull: ({ token: a }) => Object.values(srv().it).filter(i => i.data?.athlete === a && i.kind !== 'athlete' || i.kind === 'group' && i.id === 'g13'), sl_athlete_push_rows: () => 0, sl_athlete_team: () => [] };
  const F = window.fetch.bind(window);
  window.fetch = async (url, o) => { const m = /supabase\.co\/(?:rest\/v1\/rpc\/(\w+))?/.exec(String(url?.url ?? url)); if (!m) return F(url, o);
    const r = RPC[m[1]]?.(JSON.parse(o.body)) ?? null; return new Response(JSON.stringify(r?.__mal ? { message: r.__mal } : r), { status: r?.__mal ? 400 : 200, headers: { 'Content-Type': 'application/json' } }); };
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch {}
  addEventListener('load', () => {
    const b = document.createElement('div'), st = document.createElement('style');
    st.textContent = '#mdBar{position:sticky;top:0;z-index:9000;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 12px;background:#123a2e;color:#eafff6;font:600 13px/1.3 system-ui}#mdBar span{flex:1 0 100%;font-weight:500}#mdBar button{padding:6px 12px;border-radius:99px;border:1px solid #73e2a7;background:transparent;color:#eafff6;font:inherit;min-height:0}#mdBar button[aria-pressed=true]{background:#73e2a7;color:#06231a}#mdBar button:last-child{margin-left:auto;border-color:transparent;text-decoration:underline;padding:6px 4px}';
    document.head.append(st); b.id = 'mdBar'; b.setAttribute('translate', 'no');
    b.innerHTML = '<span>Vista previa con datos inventados. Mira la app como:</span>' + [['coach', 'Entrenador principal'], ['ayu', 'Ayudante'], ['ana', 'Atleta']].map(([k, n]) => `<button data-md="${k}" aria-pressed="${k === rol}">${n}</button>`).join('') + '<button data-md="0">Reiniciar</button>';
    document.body.prepend(b);
    b.querySelectorAll('button').forEach(x => x.onclick = async () => { const k = x.dataset.md; if (k === '0') { borra(); return location.reload(); } await sync(); pon(V + 'rol', k); location.reload(); });
    setTimeout(async () => { await modsCarga(); await sync(); if (rol !== 'ana') { setMode('cmp'); scrollTo(0, 0); } }, 900);
  });
})();
