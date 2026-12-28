// Solo vista previa: pruebas en un Android en la nube con datos inventados. No publicar.
// ?d=nuevo|coach|atleta (datos), &tema=claro|oscuro, &l=es|en|pt, &ir=pantalla[:sub], &auto=1 (recorre todo y da un informe)
(() => {
  const Q = new URLSearchParams(location.search), d = Q.get('d'), DIA = 864e5, u = Date.now() - 1e6;
  const pol = '2026-12-26e';
  if (d) {
    localStorage.clear(); const S = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    S('saltolab_lang', Q.get('l') || 'es'); S('saltolab_priv', { v: pol, t: 1 }); if (Q.get('tema')) S('saltolab_tema', Q.get('tema'));
    if (d !== 'nuevo') {
      const N = 'Ana Rojas,Luis Peña,Eva Mora,Beto Díaz,Caro Ruiz,Dani Soto,Gabi León,Hugo Paz,Iris Vega,Juan Cano,Kelly Rey,Leo Marín,Mía Torres,Nico Lara'.split(',');
      const G = [['g1', 'Sub-13', 'c1'], ['g2', 'Sub-15', 'c1'], ['g3', 'Sub-17', 'c1'], ['g4', 'Sub-15', 'c2'], ['g5', 'Femenino', 'c2'], ['g6', 'Velocidad', '']].map(([id, name, club]) => ({ id, name, sport: 'futbol', u, ...(club ? { club } : {}) }));
      const at = N.map((name, i) => ({ id: 'a' + i, name, kg: 50 + i, cm: 160 + i, age: i < 2 ? 24 : 14 + i % 4, sex: i % 2 ? 'M' : 'F', sport: 'futbol', grp: G[i % 6].id, u }));
      const f = n => new Date(Date.now() - n * DIA).toISOString();
      const db = { athletes: at, groups: G, clubs: [{ id: 'c1', name: 'Club Deportivo Norte', u }, { id: 'c2', name: 'Academia Andina', u }], jumps: at.flatMap((a, i) => [1, 9, 17].map(k => ({ id: 'j' + i + k, u, athlete: a.id, date: f(k), type: 'CMJ', h: 30 + i - k / 3, ft: 500, fps: 30 }))),
        wellness: at.slice(0, 9).map((a, i) => ({ id: 'w' + i, u, athlete: a.id, date: f(0), sleep: i == 3 ? 1 : 4, fatigue: i == 3 ? 1 : 4, soreness: i == 3 ? 1 : 4, stress: i == 3 ? 2 : 4, mood: i == 3 ? 2 : 4, score: i == 3 ? 7 : 20 })),
        events: [{ id: 'e1', u, athlete: 'equipo', grp: 'g2', type: 'Competición', name: 'Copa de prueba', date: f(-4), end: f(-4) }], deleted: [], tests: [] };
      const at1 = d === 'atleta'; if (at1) { db.athletes = [at[0]]; db.groups = []; db.clubs = []; db.jumps = db.jumps.filter(x => x.athlete === 'a0'); db.wellness = []; db.events = []; }
      S('saltolab', db); S('saltolab_perfil', at1 ? 'atleta' : 'coach'); if (at1) S('saltolab_self', 'a0');
      S('saltolab_obj', { goals: ['sport'], sport: 'futbol', focus: {}, done: 1 }); S('saltolab_noacc', '1'); S('saltolab_ctaNo', String(Date.now())); S('saltolab_simple2', '1'); db.tests.push({ id: 'q0', u, athlete: 'a0', date: f(0), test: 'parq', ok: true, n: 0, med: false }); S('saltolab', db);
      if (Q.get('auto') || Q.get('ir')) { S('saltolab_rcOff', '1'); S('saltolab_masc', { off: 1 }); }
    }
  }
  const E = []; addEventListener('error', e => E.push('ERR ' + (e.message || e.target?.src || e.type) + ' ' + (e.filename || '').split('/').pop() + ':' + (e.lineno || '')), true);
  addEventListener('unhandledrejection', e => E.push('REJ ' + String(e.reason?.message || e.reason).slice(0, 160)));
  addEventListener('securitypolicyviolation', e => E.push('CSP ' + e.violatedDirective + ' ' + e.blockedURI));
  const L = []; try { new PerformanceObserver(l => l.getEntries().forEach(x => L.push([x.startTime, x.duration]))).observe({ type: 'longtask', buffered: true }); } catch { }
  let lcp = 0; try { new PerformanceObserver(l => l.getEntries().forEach(x => lcp = x.startTime)).observe({ type: 'largest-contentful-paint', buffered: true }); } catch { }
  const zz = ms => new Promise(r => setTimeout(r, ms)), raf = () => new Promise(r => requestAnimationFrame(r));
  const fpsDe = async (ms, paso) => { let n = 0, peor = 0, a = performance.now(); const t0 = a; while (a - t0 < ms) { paso?.(); await raf(); const b = performance.now(); peor = Math.max(peor, b - a); a = b; n++; } return Math.round(n / (a - t0) * 1000) + ' fps, peor ' + Math.round(peor) + ' ms'; };
  const cierra = () => document.querySelectorAll('dialog[open]').forEach(x => x.close());
  const nom = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '') + ' «' + (e.innerText || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 28) + '»';
  const mira = () => { const W = innerWidth, o = []; for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest('svg') && e.tagName !== 'svg') continue; const c = getComputedStyle(e); if (c.visibility === 'hidden' || c.position === 'fixed') continue;
      if (r.right > W + 1.5 || r.left < -1.5) { let p = e.parentElement, k = 0; while (p && p !== document.body) { if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) { k = 1; break; } p = p.parentElement; } if (!k && o.length < 4) o.push('sale ' + Math.round(r.right - W) + 'px ' + nom(e)); }
      else if ((e.tagName === 'BUTTON' || e.tagName === 'SELECT' && 0) && e.scrollWidth > e.clientWidth + 2 && c.overflowX !== 'visible' && o.length < 4) o.push('cortado ' + nom(e));
      if (e.tagName === 'BUTTON' && r.height < 28 && o.length < 4 && !e.disabled) o.push('bajo ' + Math.round(r.height) + 'px ' + nom(e)); } return o; };
  const auto = async () => {
    await new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r)); const ini = performance.now(); await modsCarga(); const listo = performance.now(); await zz(1500); cierra();
    const O = [], nv = performance.getEntriesByType('navigation')[0] || {}, g = document.createElement('canvas').getContext('webgl'), x = g?.getExtension('WEBGL_debug_renderer_info');
    O.push('PANTALLA ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio + ' nucleos ' + navigator.hardwareConcurrency + ' mem ' + navigator.deviceMemory, 'NAV ' + navigator.userAgent.replace(/.*\) /, ''), 'WEBGL ' + (g ? g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) : 'no'),
      'CARGA html ' + Math.round(nv.responseEnd) + ' dom ' + Math.round(nv.domContentLoadedEventEnd) + ' load ' + Math.round(ini) + ' modulos ' + Math.round(listo) + ' lcp ' + Math.round(lcp) + ' ms', 'LARGAS ' + L.length + ' suma ' + Math.round(L.reduce((s, y) => s + y[1], 0)) + ' ms, mayor ' + Math.round(Math.max(0, ...L.map(y => y[1]))) + ' ms');
    vIr('home'); await zz(1200); O.push('HOY quieto ' + await fpsDe(1500)); O.push('HOY bajando ' + await fpsDe(1500, () => scrollBy(0, 14)));
    const P = [['home'], ['jump'], ['sprint'], ['fv'], ['gps'], ['prog'], ...[0, 1, 2].map(i => ['prog', i])];
    if (d !== 'atleta') P.push(['cmp'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ['cmp', i]));
    P.push(['nutri'], ...[0, 1, 2, 3, 4, 5].map(i => ['nutri', i]), ['lesion'], ...[0, 1, 2, 3, 4, 5].map(i => ['lesion', i]), ['psico'], ['partidos'], ['cuerpo'], ['red'], ...Object.keys(entTabs()).map(k => ['entreno', null, k]), ['tools'], ['sci'], ...TOOLS.map(t => ['tools', null, null, t]));
    for (const [m, s, v, t] of P) { const k = m + (s != null ? ':' + s : '') + (v ? ':' + v : '') + (t ? ':' + t.t.slice(0, 26) : ''), e0 = E.length, a = performance.now(); try { cierra(); if (v) ENT.v = v; vIr('home'); if (t) toolSel = t; vIr(m); if (s != null) subOpen(s, false); await raf(); await raf(); } catch (e) { E.push('EXC ' + e.message); }
      const ms = performance.now() - a; await zz(220); const ov = document.documentElement.scrollWidth - innerWidth, o = mira(); if (ov > 0) o.unshift('DESBORDA ' + ov); if (E.length > e0) o.push(...E.slice(e0)); if (ms > 350) o.unshift('lenta ' + Math.round(ms) + ' ms'); toolSel = null;
      if (o.length) O.push(k + ' » ' + o.join(' ¦ ')); }
    O.push('PANTALLAS ' + P.length + ' ERRORES ' + E.length, ...new Set(E.slice(0, 12)), 'FIN');
    document.body.innerHTML = ''; document.body.className = ''; document.documentElement.style.cssText = 'overflow:auto'; const b = document.createElement('div'); b.style.cssText = 'position:static;font:9px/1.25 monospace;padding:4px;color:#dfe;background:#000;word-break:break-all'; O.forEach(l => { const p = document.createElement('div'); p.textContent = l; b.append(p); }); document.body.append(b); scrollTo(0, 0); console.log(O.join('\n'));
  };
  addEventListener('DOMContentLoaded', () => { if (Q.get('auto')) setTimeout(auto, 50); else if (Q.get('ir')) setTimeout(async () => { await modsCarga(); const [m, s] = Q.get('ir').split(':'); if (m === 'entreno' && s) ENT.v = s; if (m === 'psico' && s) PSI.v = s; vIr(m); if (/^\d+$/.test(s)) subOpen(+s); }, 1500); });
})();
