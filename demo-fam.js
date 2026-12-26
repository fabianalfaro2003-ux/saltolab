// SOLO VISTA PREVIA: servidor simulado en este navegador, con datos inventados. No publicar nunca.
(() => {
  // todo se guarda aparte, con el prefijo «fam:», para no tocar lo que haya de otras vistas previas en este navegador
  const SP = Storage.prototype, g0 = SP.getItem, s0 = SP.setItem, r0 = SP.removeItem, P = 'fam:', LS = localStorage, crudas = () => Object.keys(LS).filter(k => k.startsWith(P + 'saltolab'));
  SP.getItem = function (k) { return g0.call(this, this === LS ? P + k : k); }; SP.setItem = function (k, v) { return s0.call(this, this === LS ? P + k : k, v); }; SP.removeItem = function (k) { return r0.call(this, this === LS ? P + k : k); };
  const srv = () => JSON.parse(localStorage.getItem('demoSrv') || '{"items":{},"codes":[]}'), guarda = s => localStorage.setItem('demoSrv', JSON.stringify(s));
  const quien = localStorage.getItem('demoQuien') || 'coach', PR = JSON.stringify({ v: '2026-12-26b', t: 1 });
  window.demoVe = (q, code) => {   // cambia de teléfono: borra lo de la app y pone el del otro
    const lang = localStorage.getItem('saltolab_lang'); crudas().forEach(k => r0.call(LS, k)); if (lang) localStorage.setItem('saltolab_lang', lang);
    localStorage.setItem('demoQuien', q); localStorage.setItem('saltolab_priv', PR); localStorage.setItem('saltolab_masc', '{"on":false}'); localStorage.setItem('saltolab_rcOff', '1');
    if (q === 'coach') { localStorage.setItem('saltolab_noacc', '1'); localStorage.setItem('saltolab_perfil', 'coach'); localStorage.setItem('saltolab', JSON.stringify(DEMO_DB)); location.hash = ''; }
    else { const s = srv(); if (!s.codes.length) { s.codes.push({ id: 'c1', tok: 'CARL-AFAM-ILIA', aths: ['a3'], creado: new Date().toISOString() }); guarda(s); } location.hash = '#ver=' + (code || s.codes[0].tok); }
    location.reload();
  };
  if (!localStorage.getItem('demoListo2')) { const s = { items: {}, codes: [] }, K = { athletes: 'athlete', jumps: 'jump', sprints: 'sprint', bodies: 'body', sessions: 'session', wellness: 'wellness', tests: 'test', injuries: 'injury', plans: 'plan', rms: 'rm', events: 'event', notes: 'note', groups: 'group', goals: 'goal' };
    for (const [l, k] of Object.entries(K)) for (const x of DEMO_DB[l] || []) s.items[x.id] = { id: x.id, kind: k, data: x, deleted: false, u: x.u, updated_at: new Date(1.6e12).toISOString() };
    guarda(s); localStorage.setItem('demoListo2', '1'); demoVe('coach'); }
  else if (quien === 'coach' && /^#ver=/.test(location.hash)) demoVe('familia', location.hash.slice(5));
  window.demoRpc = async (fn, a) => { const s = srv(), n = fn.split('?')[0], off = +(fn.match(/offset=(\d+)/)?.[1] || 0), I = Object.values(s.items), now = new Date().toISOString();
    if (n === 'sl_push') { a.rows.forEach(r => { if (!(s.items[r.id]?.u >= r.u)) s.items[r.id] = { ...r, updated_at: now }; }); guarda(s); return null; }
    if (n === 'sl_pull') { if (a.code !== 'DEMO-DEMO-DEMO') throw new Error('equipo no encontrado'); return off ? [] : I.filter(x => x.updated_at > a.since); }
    if (n === 'sl_ro_list') return s.codes.map(({ tok, ...c }) => c);
    if (n === 'sl_ro_mk') { s.codes.unshift({ id: 'c' + Date.now(), tok: a.token, aths: a.aths, creado: now }); guarda(s); return 'ok'; }
    if (n === 'sl_ro_del') { s.codes = s.codes.filter(c => c.id !== a.id); guarda(s); return null; }
    if (n === 'sl_ro_pull') { const c = s.codes.find(x => x.tok === a.token); if (!c) throw new Error('equipo no encontrado'); if (off) return []; const g = c.aths.map(i => s.items[i]?.data?.grp);
      return I.filter(x => x.updated_at > a.since && !x.deleted && (x.kind === 'athlete' ? c.aths.includes(x.id) : x.kind === 'group' ? g.includes(x.id) : c.aths.includes(x.data?.athlete) || x.kind === 'event' && x.data.athlete === 'equipo' && x.data.type === 'Competición' && (!x.data.grp || g.includes(x.data.grp)))); }
    return null; };
  if (quien === 'coach') addEventListener('load', () => setTimeout(() => { document.querySelector('#teamBtn').click(); document.querySelector('#teamTelBtn').click(); document.querySelector('#roMk').scrollIntoView({ block: 'center' }); }, 1500));   // abre donde está el código
  addEventListener('DOMContentLoaded', () => { const b = document.createElement('div'); b.style.cssText = 'position:fixed;left:50%;translate:-50% 0;top:6px;z-index:2147483000;display:flex;gap:6px;align-items:center;padding:5px 8px;border-radius:99px;background:#fff;color:#111;font:600 12px system-ui;box-shadow:0 2px 12px #0008';
    b.innerHTML = `<span>Ver como</span>${[['coach', 'Entrenador'], ['familia', 'Familia de Carla']].map(([q, t]) => `<button style="min-height:30px;padding:2px 10px;border-radius:99px;border:0;font:inherit;background:${q === quien ? '#178a56' : '#e6ebe9'};color:${q === quien ? '#fff' : '#111'}" onclick="demoVe('${q}')">${t}</button>`).join('')}`;
    document.documentElement.append(b); });
})();
