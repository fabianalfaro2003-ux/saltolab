// lo que brinco-voz.js usa de app.js, en pequeño
var NATIVE = false, LANG = 'es', SND = { on: true, ac: null, out: null };
function sndCtx() { if (!SND.ac) { SND.ac = new (window.AudioContext || window.webkitAudioContext)(); SND.out = SND.ac.createGain(); SND.out.connect(SND.ac.destination); } if (SND.ac.state === 'suspended') SND.ac.resume().catch(() => {}); return SND.ac; }
