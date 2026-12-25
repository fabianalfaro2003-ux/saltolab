// SOLO VISTA PREVIA, nunca publicar: datos inventados y un servidor de mentira dentro del navegador (nada sale de aquí).
// Imita supabase/planes.sql visto por la cuenta del dueño, con los planes apagados. Los precios y topes llegan en el enlace
// (#pl=ia-atletas-equipos-iaPro-pro-anual-iaClub-club), para no dejarlos escritos en el repositorio.
(() => {
  const P = Storage.prototype, G = P.getItem, S = P.setItem, R = P.removeItem, V = 'pl1_', mio = (o, k) => o === localStorage ? V + k : k;
  P.getItem = function (k) { return G.call(this, mio(this, k)); }; P.setItem = function (k, v) { return S.call(this, mio(this, k), v); }; P.removeItem = function (k) { return R.call(this, mio(this, k)); };
  const L = localStorage, hoy = Date.now(), u = hoy - 9e6, m = /[#&]pl=([\d-]+)/.exec(location.hash); if (m) { L.setItem('cfg', m[1]); history.replaceState(null, '', location.pathname); }
  const n = (L.getItem('cfg') || '').split('-').map(Number), C = { gratis: { ia: n[0] || 5, atletas: n[1] || 10, equipos: n[2] || 1 }, pro: { ia: n[3], precio: n[4], anual: n[5] }, club: { ia: n[6], precio: n[7] } };
  if (!L.getItem('saltolab_perfil')) {
    const N = ['Ana Ruiz', 'Camilo Rojas', 'Daniela Peña', 'Emilio Vargas', 'Isabela Gil', 'Juliana Mora', 'Luis Ortega', 'Mateo Díaz', 'Nicolás Parra', 'Sara León'], jwt = 'a.' + btoa(JSON.stringify({ email: 'demo@impetu' })) + '.b';
    const A = N.map((name, i) => ({ id: 'd' + i, name, grp: 'g1', kg: 58 + i, cm: 165 + i, age: 20 + i % 5, sex: /a /.test(name) ? 'F' : 'M', sport: 'futbol', u }));
    for (const [k, v] of Object.entries({ perfil: 'coach', obj: JSON.stringify({ goals: ['sport'], sport: 'futbol', focus: {} }), noacc: '1', rcOff: '1', lang: 'es', ctaNo: String(hoy), masc: JSON.stringify({ on: false }), auth: JSON.stringify({ email: 'demo@impetu', name: 'Vista previa', at: jwt, rt: 'r', exp: hoy + 9e10 }), acck: String(hoy) })) L.setItem('saltolab_' + k, v);
    L.setItem('saltolab', JSON.stringify({ athletes: A, groups: [{ id: 'g1', name: 'Primera', sport: 'futbol', u }], jumps: A.map((a, i) => ({ id: 'j' + i, u, athlete: a.id, date: new Date(hoy - (2 + i) * 864e5).toISOString(), type: 'CMJ', h: 30 + i })), deleted: [] }));
  }
  const con = () => JSON.parse(L.getItem('con') || '[]'), RPC = {
    sl_plan_yo: () => ({ activo: false, dueno: true, cfg: C }), sl_plan_lista: () => ({ cuentas: 1, con: con() }), sl_opiniones_yo: () => 0, sl_opiniones: () => [],
    sl_plan_dar: ({ correo, plan, meses }) => { const c = con(), y = c.find(x => x.correo === correo), h = new Date(Math.max(Date.now(), Date.parse(y?.hasta) || 0)); h.setMonth(h.getMonth() + meses); L.setItem('con', JSON.stringify([...c.filter(x => x !== y), ...(meses ? [{ correo, plan, hasta: h.toISOString() }] : [])])); return null; } };
  const F = window.fetch.bind(window);
  window.fetch = async (url, o) => { const x = /supabase\.co\/(?:rest\/v1\/rpc\/(\w+))?/.exec(String(url?.url ?? url)); if (!x) return F(url, o); return new Response(JSON.stringify(RPC[x[1]]?.(JSON.parse(o?.body || '{}')) ?? null), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch {}
  addEventListener('load', () => {
    const b = document.createElement('div'); b.style.cssText = 'position:sticky;top:0;z-index:9000;display:flex;gap:10px;align-items:center;padding:8px 12px;background:#123a2e;color:#eafff6;font:500 13px/1.3 system-ui'; b.setAttribute('translate', 'no');
    b.innerHTML = '<span style="flex:1">Vista previa con datos inventados, vista desde tu cuenta de dueño.</span><button style="padding:6px 14px;border-radius:99px;border:1px solid #73e2a7;background:#73e2a7;color:#06231a;font:600 13px system-ui;min-height:0">Ver planes</button>';
    document.body.prepend(b); const ver = async () => { await modsCarga(); await plMira(true); await plLista(); plAbre(); }; b.querySelector('button').onclick = ver; setTimeout(ver, 1500);
  });
})();
