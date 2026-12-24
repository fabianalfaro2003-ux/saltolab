// Brinco suelto: el teléfono mueve la ventana (Flota.java); aquí están sus gestos y su voz
const yo = document.getElementById('yo'), B = (() => {
  yo.innerHTML = BRINCO.svg('saluda'); yo.firstChild.setAttribute('viewBox', '-26 -74 252 290');   // con aire arriba, para que quepan los saltos
  const nat = window.Nat, haz = p => BRINCO.de(yo)?.haz(p); let voz = true, i = 0;
  const DI = [['¡Qué gusto verte por aquí!', 'saluda'], ['Un buen salto empieza por saber caer suave.', 'salto'], ['Las tres barras de mi cabeza son el logo de Ímpetu.', 'guino'], ['¿En qué te ayudo hoy?', 'saluda'], ['Calienta antes de medir: la marca sale más limpia.', 'fuerza'], ['Al caer, las rodillas apuntan hacia los pies.', 'toque'], ['Dormir bien también es entrenar.', 'corazon'], ['¡Otra, otra!', 'salto'], ['Si algo te duele, dilo. Eso también es de fuertes.', 'corazon']];
  const dice = (t, p) => { setTimeout(() => console.log('voz ' + B.estado()), 900); haz(p); nat?.globo(t); if (voz) BVOZ.puede('christian', 'es').then(ok => ok && BVOZ.di(t, { modo: 'christian', lang: 'es', boca: f => BRINCO.de(yo)?.dice(f) })); else BRINCO.de(yo)?.habla(.5 + t.length * .038); };
  return { haz, voz: v => { voz = v; if (!v) BVOZ.calla(); }, llega: () => dice('¡Hola! Aquí estoy.', 'saluda'), toca: () => dice(...DI[i++ % DI.length]), agarra: () => haz('toque'), suelta: () => haz('guino'), salta: () => haz('salto'), calla: () => BVOZ.calla(), estado: () => JSON.stringify({ ac: SND.ac?.state, t: SND.ac?.currentTime, habla: BVOZ.habla, corre: BRINCO.corre }) };
})();
window.B = B;
