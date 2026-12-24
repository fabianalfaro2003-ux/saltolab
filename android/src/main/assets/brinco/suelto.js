// Brinco suelto: el teléfono mueve la ventana (Flota.java); aquí están sus gestos, lo que dice y su voz. La app manda la configuración (cfg)
const yo = document.getElementById('yo'), B = (() => {
  yo.innerHTML = BRINCO.svg('saluda'); yo.firstChild.setAttribute('viewBox', '-26 -74 252 290');   // con aire arriba, para que quepan los saltos
  const nat = window.Nat, haz = p => BRINCO.de(yo)?.haz(p); let C = { modo: 'christian', lang: 'es', hola: '', frases: [], rec: [] }, i = 0;
  const boca = f => BRINCO.de(yo)?.dice(f), mueve = t => BRINCO.de(yo)?.habla(.5 + t.length * .038);
  const dice = (t, p) => { setTimeout(() => console.log('voz ' + B.estado()), 900); haz(p); nat?.globo(t); if (C.modo === 'no') return mueve(t); if (C.modo === 'tel') { mueve(t); return nat?.di(t); }
    BVOZ.puede(C.modo, C.lang).then(ok => ok && BVOZ.di(t, { modo: C.modo, lang: C.lang, boca }) || mueve(t)); };
  // a la hora de un recordatorio lo dice él, si la pantalla está encendida (la notificación es aparte)
  const reloj = () => { const ya = C.rec.filter(r => Date.parse(r.at) <= Date.now()); if (!ya.length) return; C.rec = C.rec.filter(r => !ya.includes(r)); const r = ya.at(-1); if (Date.now() - Date.parse(r.at) < 9e5) dice(r.t, 'toque'); };
  setInterval(reloj, 15000);
  return { config: c => { C = { ...C, ...c, frases: c.frases ?? [], rec: c.rec ?? [] }; C.rec = C.rec.filter(r => Date.parse(r.at) > Date.now()); }, haz, llega: () => C.hola && dice(C.hola, 'saluda'), toca: () => { const F = C.frases; F.length ? dice(...F[i++ % F.length]) : haz('salto'); },
    agarra: () => haz('toque'), suelta: () => haz('guino'), salta: () => haz('salto'), calla: () => BVOZ.calla(), estado: () => JSON.stringify({ ac: SND.ac?.state, t: SND.ac?.currentTime, habla: BVOZ.habla, corre: BRINCO.corre, modo: C.modo, rec: C.rec.length }) };
})();
window.B = B;
