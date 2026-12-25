// recoge el micrófono en trozos de 1024 muestras para oido.js (reconocer «Brinco»). El audio no sale de aquí ni se guarda
registerProcessor('oido', class extends AudioWorkletProcessor {
  constructor(o) { super(); this.N = o.processorOptions?.n ?? 1024; this.b = new Float32Array(this.N); this.n = 0; }
  process([e]) { const x = e[0]; if (x) for (let i = 0; i < x.length; i++) { this.b[this.n++] = x[i]; if (this.n === this.N) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; }
});
