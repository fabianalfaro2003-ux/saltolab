// SOLO VISTA PREVIA (rama *-demo): el chat de Comunidad con personas inventadas. Nunca publicar.
// Todo pasa dentro de este navegador: ninguna petición sale hacia el servidor de Ímpetu.
(function () {
  const L0 = Object.keys(localStorage).filter(k => k.startsWith('saltolab') && k !== 'saltolab_lang' && k !== 'saltolab_tema'); L0.forEach(k => localStorage.removeItem(k));
  const YO = '11111111-1111-4111-8111-111111111111', id = n => String(n).repeat(8) + '-1111-4111-8111-111111111111', h = (d, H, M) => { const x = new Date(); x.setDate(x.getDate() - d); if (H != null) x.setHours(H, M, 0, 0); return x; };
  const pon = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  pon('saltolab_auth', { email: 'ejemplo@ejemplo.co', name: 'Tú (ejemplo)', at: 'x.' + btoa(JSON.stringify({ sub: YO })) + '.x', rt: 'r', exp: Date.now() + 9e8 });
  pon('saltolab_self', 'yo'); pon('saltolab_perfil', 'atleta'); pon('saltolab_obj', { rol: 'atleta', goals: ['rend'], focus: {}, done: 1 }); pon('saltolab_pasos', '99');
  pon('saltolab', { athletes: [{ id: 'yo', name: 'Tú (ejemplo)', birth: '1998-04-12', age: 28, sex: 'M', kg: 70, cm: 176, sport: 'atletismo', u: 1 }], jumps: [], sprints: [], tests: [{ id: 'pq', u: 1, athlete: 'yo', date: new Date().toISOString(), test: 'parq', ok: true, n: 0, med: false }], wellness: [], sessions: [], rms: [], injuries: [], groups: [], clubs: [], atts: [], bodies: [], deleted: [], plans: [], goals: [], notes: [], events: [], routines: [], segs: [], kudos: [], cmts: [], chals: [], posts: [], videos: [] });
  pon('saltolab_priv', { v: '2026-12-31a', t: 1 }); pon('saltolab_masc', { on: false, hola: '2000-01-01', bien: false, habla: false, oye: false, voz: 'no' }); pon('saltolab_ctaNo', String(Date.now())); pon('saltolab_rcOff', '1'); pon('saltolab_tourI', 'done');
  const G = { [YO]: ['Tú (ejemplo)', 'ejemplo', 'Atletismo'], [id(2)]: ['Camila Torres', 'cami.salta', 'Voleibol'], [id(3)]: ['Andrés Rincón', 'andres_100m', 'Atletismo'], [id(4)]: ['Valeria Soto', 'vale.soto', 'Fútbol'], [id(5)]: ['Mateo Ibáñez', 'mateo_ib', 'Baloncesto'], [id(6)]: ['Usuario Ejemplo', 'usuario.ejemplo', 'Fútbol'] };
  const tar = u => G[u] && { uid: u, usuario: G[u][1], nombre: G[u][0], foto: null, deporte: G[u][2], publico: true };
  let n = 0, encendido = true; const bloq = new Set(), C = {}, chat = u => C[u] ??= { m: [], leido: 0, visto: 0, sil: false }, mete = (u, yo, texto, d) => { const m = { id: ++n, yo, texto, creado: (d || new Date()).toISOString(), cid: null }; chat(u).m.push(m); return m; };
  mete(id(3), false, '¿Viste los tiempos del domingo?', h(3, 19, 10)); mete(id(3), true, 'Sí, bajaste a 11,20. ¡Qué bueno!', h(3, 19, 25)); mete(id(3), false, 'Gracias 🙌', h(3, 19, 26)); chat(id(3)).leido = chat(id(3)).visto = n;
  mete(id(2), true, 'Hola Cami, ¿cómo va el tobillo?', h(1, 18, 2)); mete(id(2), false, 'Mucho mejor. Ya hago saltos suaves sin dolor', h(1, 18, 20)); mete(id(2), true, '¡Qué bien! ¿Entrenamos mañana?', h(1, 18, 21)); chat(id(2)).leido = chat(id(2)).visto = n;
  mete(id(2), false, '¡Sí! ¿A las 6 en la cancha?', new Date(Date.now() - 6e5)); mete(id(2), false, 'Llevo los conos', new Date(Date.now() - 58e4));
  let D = [{ id: 1, tipo: 'chat', motivo: 'Estafa, venta o spam: me quiere vender algo raro', creado: h(1, 10, 5).toISOString(), hecha: false, nueva: true, cerrado: false, de: tar(id(5)), a: tar(id(6)), texto: null, prueba: [{ d: false, t: 'Hola, te vendo unos guayos originales a mitad de precio', c: h(1, 9, 50).toISOString() }, { d: true, t: 'No, gracias', c: h(1, 9, 55).toISOString() }, { d: false, t: 'Mándame el pago hoy y te los aparto', c: h(1, 9, 56).toISOString() }] }];
  const R = ['¡Dale!', 'Perfecto, nos vemos allá 💪', 'Jajaja, sí', 'Listo, yo les aviso a los demás', '¿Y cómo te fue hoy en el salto?']; let ri = 0;
  const nuevos = u => C[u].m.filter(m => !m.yo && m.texto && m.id > C[u].leido).length, hay = u => C[u] && C[u].m.length && !bloq.has(u);
  const estado = () => ({ e: encendido ? 'si' : 'apagado', hasta: null });
  const F = {
    red_yo: () => ({ ...tar(YO), menor: false, bio: null, stats: [], marcas: {}, avisos: 0, solicitudes: 0, avisos_visto: new Date().toISOString(), chat: encendido, chat_estado: estado(), mensajes: Object.keys(C).filter(u => hay(u) && !C[u].sil).reduce((s, u) => s + nuevos(u), 0) }),
    red_guardar: () => F.red_yo(), red_feed: () => [], red_avisos: () => [], red_retos: () => [], red_ranking: () => [], red_solicitudes: () => [],
    red_buscar: ({ q }) => Object.keys(G).filter(u => u !== YO && u !== id(6) && !bloq.has(u) && (G[u][0] + G[u][1]).toLowerCase().includes((q || '').toLowerCase())).map(tar), red_lista: () => [2, 3, 4, 5].map(id).filter(u => !bloq.has(u)).map(tar),
    red_perfil: ({ o }) => ({ ...tar(o), propio: o === YO, ve: true, chat: o !== YO && encendido && !bloq.has(o), seguidores: 12, seguidos: 9, publicaciones: 0, likes: 3, yo_like: false, sigo: 'si', me_sigue: true, bloqueado: bloq.has(o), bio: null, stats: [{ l: 'Mejor CMJ', v: '41,2 cm' }], posts: [] }),
    red_bloquear: ({ o, si }) => { si ? bloq.add(o) : bloq.delete(o); return null; },
    red_chat_poner: ({ si }) => { encendido = si; return estado(); }, red_chat_amigos: () => F.red_lista(),
    red_chat_lista: () => Object.keys(C).filter(hay).map(u => ({ quien: tar(u), ultimo: C[u].m.at(-1), silencio: C[u].sil, puede: true, nuevos: nuevos(u) })).sort((a, b) => b.ultimo.id - a.ultimo.id),
    red_chat_ver: ({ o, despues, leer }) => { if (bloq.has(o)) return null; const c = chat(o); if (leer !== false && c.m.length) c.leido = c.m.at(-1).id;
      return { mensajes: c.m.filter(m => m.id > (despues || 0)).map(m => ({ ...m })), puede: encendido, amigos: true, silencio: c.sil, visto: c.visto, borrados: c.m.filter(m => m.texto == null).map(m => m.id), ...(despues == null && { quien: tar(o), mas: false }) }; },
    red_chat_enviar: ({ o, texto, cid }) => { const m = mete(o, true, texto); m.cid = cid; const mio = m.id; setTimeout(() => { chat(o).visto = mio; }, 1500); setTimeout(() => { if (!bloq.has(o)) mete(o, false, R[ri++ % R.length]); }, 4500); return { ...m }; },
    red_chat_borrar: ({ id: i }) => { Object.values(C).forEach(c => c.m.forEach(m => { if (m.id === i) m.texto = null; })); return null; }, red_chat_vaciar: ({ o }) => { chat(o).m = []; return null; }, red_chat_silencio: ({ o, si }) => { chat(o).sil = si; return null; },
    red_chat_denunciar: ({ o, motivo, bloquear }) => { D = [{ id: D.length + 2, tipo: 'chat', motivo, creado: new Date().toISOString(), hecha: false, nueva: true, cerrado: false, de: tar(YO), a: tar(o), texto: null, prueba: chat(o).m.slice(-40).map(m => ({ d: m.yo, t: m.texto, c: m.creado })) }, ...D]; if (bloquear) bloq.add(o); return null; },
    sl_opiniones_yo: () => 0, sl_opiniones: () => [], sl_denuncias_yo: () => D.filter(x => x.nueva).length, sl_denuncias: () => { const r = JSON.parse(JSON.stringify(D)); D.forEach(x => { x.nueva = false; }); return r; },
    sl_denuncia_marca: ({ id: i, que }) => { const x = D.find(y => y.id === i); if (que === 'borrar') D = D.filter(y => y !== x); else if (que === 'cerrar' || que === 'reabrir') x.cerrado = que === 'cerrar'; else x.hecha = que === 'hecha'; return null; }
  };
  const real = window.fetch.bind(window);
  window.fetch = async (u, o = {}) => { const s = String(u?.url || u); if (!/supabase\.co/.test(s)) return real(u, o); await new Promise(r => setTimeout(r, 180)); const f = /\/rpc\/(\w+)/.exec(s)?.[1]; let a = {}; try { a = JSON.parse(o.body || '{}'); } catch {} return new Response(JSON.stringify(F[f]?.(a) ?? null), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  addEventListener('load', async () => { for (let i = 0; i < 200 && !(typeof MODS !== 'undefined' && MODS.listo && typeof mjIr === 'function'); i++) await new Promise(r => setTimeout(r, 100)); await redCargaYo(); vIr('red'); mjIr(); redBadge(); });
})();
