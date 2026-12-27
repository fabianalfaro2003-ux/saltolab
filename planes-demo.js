// SOLO VISTA PREVIA, nunca publicar: datos inventados y un servidor de mentira dentro del navegador (nada sale de aquí).
// Imita supabase/planes.sql visto por la cuenta del dueño, con los planes apagados. Los precios y topes llegan en el enlace
// (#pl=ia-atletas-equipos-iaPro-pro-anual-iaClub-club-iaAtleta-atleta-anualAtleta), para no dejarlos escritos en el repositorio.
(() => {
  const P = Storage.prototype, G = P.getItem, S = P.setItem, R = P.removeItem, V = 'pl2_', mio = (o, k) => o === localStorage ? V + k : k;
  P.getItem = function (k) { return G.call(this, mio(this, k)); }; P.setItem = function (k, v) { return S.call(this, mio(this, k), v); }; P.removeItem = function (k) { return R.call(this, mio(this, k)); };
  const L = localStorage, hoy = Date.now(), u = hoy - 9e6, m = /[#&]pl=([\d-]+)/.exec(location.hash); if (m) { L.setItem('cfg', m[1]); history.replaceState(null, '', location.pathname); }
  const n = (L.getItem('cfg') || '').split('-').map(Number), C = { gratis: { ia: n[0] || 5, atletas: n[1] || 10, equipos: n[2] || 1 }, pro: { ia: n[3], precio: n[4], anual: n[5] }, club: { ia: n[6], precio: n[7] }, atleta: { ia: n[8], precio: n[9], anual: n[10] } };
  const VER = { ag: ['Atleta con plan gratis', 'atleta', 'gratis'], ap: ['Atleta Pro', 'atleta', 'atleta'], ac: ['Atleta de un club que paga', 'atleta', 'gratis'], eg: ['Entrenador con plan gratis', 'coach', 'gratis'], ep: ['Entrenador Pro', 'coach', 'pro'], ec: ['Club', 'coach', 'club'], du: ['Tú, con los planes apagados', 'coach', null] }, como = VER[L.getItem('como')] ? L.getItem('como') : 'ag';
  L.setItem('saltolab_perfil', VER[como][1]);
  if (VER[como][1] === 'atleta') L.setItem('saltolab_self', 'd0'); else L.removeItem('saltolab_self');
  if (como === 'ac') L.setItem('saltolab_coach', JSON.stringify({ tok: 'demo', name: 'Entrenador', aid: 'd0', pushedAt: Date.now() })); else L.removeItem('saltolab_coach');
  if (!L.getItem('saltolab')) {
    const N = ['Ana Ruiz', 'Camilo Rojas', 'Daniela Peña', 'Emilio Vargas', 'Isabela Gil', 'Juliana Mora', 'Luis Ortega', 'Mateo Díaz', 'Nicolás Parra', 'Sara León'], jwt = 'a.' + btoa(JSON.stringify({ email: 'demo@impetu' })) + '.b';
    const A = N.map((name, i) => ({ id: 'd' + i, name, grp: 'g1', kg: 58 + i, cm: 165 + i, age: 20 + i % 5, sex: /a /.test(name) ? 'F' : 'M', sport: 'futbol', u }));
    for (const [k, v] of Object.entries({ simple2: '1', priv: JSON.stringify({ v: '2026-12-26e', t: hoy }), obj: JSON.stringify({ goals: ['sport'], sport: 'futbol', focus: {} }), noacc: '1', rcOff: '1', lang: 'es', ctaNo: String(hoy), planT: '', masc: JSON.stringify({ on: false }), auth: JSON.stringify({ email: 'demo@impetu', name: 'Vista previa', at: jwt, rt: 'r', exp: hoy + 9e10 }), acck: String(hoy) })) L.setItem('saltolab_' + k, v);
    L.setItem('saltolab', JSON.stringify({ athletes: A, groups: [{ id: 'g1', name: 'Primera', sport: 'futbol', u }], jumps: A.map((a, i) => ({ id: 'j' + i, u, athlete: a.id, date: new Date(hoy - (2 + i) * 864e5).toISOString(), type: 'CMJ', h: 30 + i })), tests: A.map((a, i) => ({ id: 'q' + i, u, athlete: a.id, test: 'parq', ok: true, n: 0, date: new Date(hoy - 864e5).toISOString() })), deleted: [] }));
  }
  const con = () => JSON.parse(L.getItem('con') || '[]'), RPC = {
    sl_plan_yo: () => VER[como][2] ? { activo: true, dueno: false, cfg: C, plan: VER[como][2] } : { activo: false, dueno: true, cfg: C }, sl_plan_atleta: () => como === 'ac' ? 'club' : 'libre', sl_plan_lista: () => ({ cuentas: 1, con: con() }), sl_opiniones_yo: () => 0, sl_opiniones: () => [],
    sl_plan_dar: ({ correo, plan, meses }) => { const c = con(), y = c.find(x => x.correo === correo), h = new Date(Math.max(Date.now(), Date.parse(y?.hasta) || 0)); h.setMonth(h.getMonth() + meses); L.setItem('con', JSON.stringify([...c.filter(x => x !== y), ...(meses ? [{ correo, plan, hasta: h.toISOString() }] : [])])); return null; } };
  const F = window.fetch.bind(window);
  window.fetch = async (url, o) => { const x = /supabase\.co\/(?:rest\/v1\/rpc\/(\w+))?/.exec(String(url?.url ?? url)); if (!x) return F(url, o); return new Response(JSON.stringify(RPC[x[1]]?.(JSON.parse(o?.body || '{}')) ?? null), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  try { navigator.serviceWorker.register = () => new Promise(() => {}); } catch {}
  addEventListener('load', () => {
    const b = document.createElement('div'); b.style.cssText = 'position:sticky;top:0;z-index:9000;display:flex;gap:10px;align-items:center;padding:8px 12px;background:#123a2e;color:#eafff6;font:500 13px/1.3 system-ui'; b.setAttribute('translate', 'no');
    b.innerHTML = '<label style="flex:1;min-width:0;display:block;margin:0;color:inherit;font:inherit">Vista previa, datos inventados. Ver como:<select style="display:block;width:100%;margin-top:4px;min-height:38px;font:600 15px system-ui">' + Object.entries(VER).map(([k, x]) => `<option value="${k}"${k === como ? ' selected' : ''}>${x[0]}</option>`).join('') + '</select></label><button style="flex:none;padding:8px 14px;border-radius:99px;border:1px solid #73e2a7;background:#73e2a7;color:#06231a;font:600 14px system-ui;min-height:44px">Planes</button>';
    document.body.prepend(b); b.querySelector('select').onchange = e => { L.setItem('como', e.target.value); location.reload(); };
    const ver = async () => { await plMira(true); if (como === 'du') await plLista(); plAbre(); }; b.querySelector('button').onclick = ver;
    modsCarga().then(async () => { await plMira(true); if (!L.getItem('visto')) { L.setItem('visto', '1'); plAbre(); } });
  });
})();
