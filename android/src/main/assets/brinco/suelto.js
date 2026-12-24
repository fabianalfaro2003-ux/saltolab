// Brinco suelto: el teléfono mueve la ventana (Flota.java); aquí están sus gestos, lo que dice y su voz. La app manda la configuración (cfg)
const yo = document.getElementById('yo'), B = (() => {
  yo.innerHTML = BRINCO.svg('saluda'); yo.firstChild.setAttribute('viewBox', '-26 -74 252 290');   // con aire arriba, para que quepan los saltos
  const nat = window.Nat, haz = p => BRINCO.de(yo)?.haz(p); let C = { modo: 'christian', lang: 'es', hola: '', frases: [], rec: [] }, BOL = {}, toques = [], hora = 0, aviso = '', hablo = 0, coge = 0, cayo = 0;
  const boca = f => BRINCO.de(yo)?.dice(f), mueve = t => BRINCO.de(yo)?.habla(.5 + t.length * .038);
  // sin: sin globo, solo la voz (mientras lo arrastran, el globo estorbaría)
  const dice = (t, p, sin) => { setTimeout(() => console.log('voz ' + B.estado()), 900); haz(p); hablo = Date.now() + 500 + t.length * 65; if (!sin) nat?.globo(t); else if (C.modo === 'no') return; if (C.modo === 'no') return mueve(t); if (C.modo === 'tel') { mueve(t); return nat?.di(t); }
    BVOZ.puede(C.modo, C.lang).then(ok => ok && BVOZ.di(t, { modo: C.modo, lang: C.lang, boca }) || mueve(t)); };
  // saca una al azar de una lista sin repetir hasta que hayan salido todas
  const saca = k => { const L = C[k] ?? []; if (!L.length) return null; let b = (BOL[k]?.q ?? []).filter(i => i < L.length); if (!b.length) { b = L.map((_, i) => i).sort(() => Math.random() - .5); if (b.length > 1 && b.at(-1) === BOL[k]?.u) b.reverse(); } const u = b.pop(); BOL[k] = { q: b, u }; return L[u]; };
  // al tocarlo: el recordatorio que viene (una vez), cosquillas si no paran, una de la hora que es cada tanto y, si no, cualquiera
  function frase() {
    const t = Date.now(), f = new Date(), x = C.prox?.[0]; if (x && x[0] !== aviso) { aviso = x[0]; return x; }
    toques = [...toques.filter(q => t - q < 9000), t]; if (toques.length > 3 && C.cosq?.length) { toques = []; return saca('cosq'); }
    if (t - hora > 36e5) { const H = (C.horas ?? []).filter(([, , a, z, d]) => f.getHours() >= a && f.getHours() < z && (d == null || f.getDay() === d)); if (H.length) { hora = t; return H[Math.floor(Math.random() * H.length)]; } }
    return saca('frases');
  }
  // a la hora de un recordatorio lo dice él, si la pantalla está encendida (la notificación es aparte)
  const reloj = () => { const ya = C.rec.filter(r => Date.parse(r.at) <= Date.now()); if (!ya.length) return; C.rec = C.rec.filter(r => !ya.includes(r)); const r = ya.at(-1); if (Date.now() - Date.parse(r.at) < 9e5) dice(r.t, 'toque'); };
  setInterval(reloj, 15000);
  return { config: c => { C = { ...C, ...c, frases: c.frases ?? [], rec: c.rec ?? [] }; C.rec = C.rec.filter(r => Date.parse(r.at) > Date.now()); if (BRINCO.traje !== (C.traje ?? '')) BRINCO.viste(C.traje); }, haz, llega: () => C.hola && dice(C.hola, 'saluda'), toca: () => { const f = frase(); f ? dice(f[0], f[1]) : haz('salto'); },
    // al arrastrarlo se queja o se ríe, y al dejarlo dice qué tal cayó; si lo mueven muchas veces seguidas, solo el gesto
    agarra: () => { const f = Date.now() - coge > 6000 && saca('coge'); coge = Date.now(); f ? dice(f[0], f[1], true) : haz('toque'); }, suelta: () => { const t = Date.now(), f = t > hablo && t - cayo > 8000 && saca('cae'); coge = t; if (f) cayo = t; f ? dice(f[0], f[1]) : haz('guino'); }, salta: () => haz('salto'), calla: () => { hablo = 0; BVOZ.calla(); }, estado: () => JSON.stringify({ ac: SND.ac?.state, t: SND.ac?.currentTime, habla: BVOZ.habla, corre: BRINCO.corre, modo: C.modo, rec: C.rec.length }) };
})();
window.B = B;
