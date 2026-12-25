// recoge el micrófono en trozos de 1280 muestras (80 ms) para oido.js (reconocer «Brinco»). El audio no sale de aquí ni se guarda
registerProcessor('oido', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(1280); this.n = 0; }
  process([e]) { const x = e[0]; if (x) for (let i = 0; i < x.length; i++) { this.b[this.n++] = x[i]; if (this.n === 1280) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; }
});
