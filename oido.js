// ---------- «Brinco»: que responda al oír su nombre, sin tocarlo ----------
// Todo pasa dentro del teléfono: el micrófono se analiza al vuelo, no se graba ni se envía, y no hay que enseñarle la voz a nadie.
// Quien reconoce el nombre es oreja.js, en un Worker. LLAMA decide cuándo escuchar: con la app a la vista, sin cámara, GPS, vídeo ni reloj en marcha.
// ---------- cuándo escucha ----------
// cfg.oye: true, la persona lo encendió; false, dijo que no; sin valor, todavía no se le ha preguntado (se lo pregunta la bienvenida o la conversación)
const LLAMA = { w: null, ac: null, st: null, on: false, yendo: false, falla: false,
  puede: () => !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== 'undefined' && typeof Worker !== 'undefined' && typeof OIDO === 'object' && OIDO.hay(),
  // el Worker con la red puesta; se crea una vez
  red: () => LLAMA.w ??= (async () => { const r = await fetch('./oreja.bin'); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(), w = new Worker('./oreja.js'); await new Promise((ok, no) => { w.onmessage = ok; w.onerror = no; w.postMessage({ red: b }, [b]); }); w.onmessage = e => { if (e.data === 'oido' && LLAMA.on && !BVOZ.habla) LLAMA.oyo(); }; return w; })().catch(e => { LLAMA.w = null; throw e; }),
  // abre el micrófono y lo va dando en trozos de 80 ms a 16 kHz. Devuelve cómo cerrarlo
  async mic(cb) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true }, video: false }); let ac;   // sin cancelar eco: en Android pondría el teléfono en modo llamada y bajaría la música
    const cierra = () => { st.getTracks().forEach(t => t.stop()); ac?.close().catch(() => {}); };
    try { ac = new AudioContext({ sampleRate: 16000 }); await ac.audioWorklet.addModule('./oido-w.js'); const f = ac.createMediaStreamSource(st), w = new AudioWorkletNode(ac, 'oido', { numberOfInputs: 1, numberOfOutputs: 0 }); w.port.onmessage = e => cb(e.data); f.connect(w); if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(ok => setTimeout(ok, 500))]); cierra.ac = ac; } catch (e) { cierra(); throw e; }
    return cierra;
  },
  toca: () => MAS.cfg.on && MAS.cfg.oye === true && LLAMA.puede() && !document.hidden && !LLAMA.falla && !$('dialog[open]') && !masOcupado() && !document.body.classList.contains('vFull') && !(typeof clEnMarcha === 'function' && clEnMarcha()) && !(window.speechSynthesis?.speaking && !BVOZ.habla),
  async mira() {   // enciende o apaga según lo que pasa en la pantalla
    const q = LLAMA.toca(); if (!q) return LLAMA.suelta(); if (LLAMA.on || LLAMA.yendo) return; LLAMA.yendo = true;
    try { const w = await LLAMA.red(); w.postMessage({ nuevo: 1 }); const c = await LLAMA.mic(x => { if (LLAMA.on && !BVOZ.habla) w.postMessage(x); }); if (!LLAMA.toca() || c.ac.state !== 'running') { c(); if (LLAMA.toca()) LLAMA.pide(); } else { LLAMA.st = c; LLAMA.on = true; LLAMA.pinta(); } }
    catch (e) { if (/NotAllowed|NotFound|Security/.test(e?.name)) LLAMA.falla = true; }
    LLAMA.yendo = false;
  },
  pide() { if (LLAMA.esp) return; LLAMA.esp = 1; const f = () => { LLAMA.esp = 0; ['pointerup', 'keydown'].forEach(e => removeEventListener(e, f, true)); setTimeout(LLAMA.mira, 300); }; ['pointerup', 'keydown'].forEach(e => addEventListener(e, f, true)); },   // el navegador pide un toque antes de abrir el audio
  suelta() { if (!LLAMA.on) return; LLAMA.on = false; LLAMA.st?.(); LLAMA.st = null; LLAMA.pinta(); },
  pinta() { const f = $('#masFab'); if (!f) return; let p = f.querySelector('.masOidoP'); if (LLAMA.on && !p) f.insertAdjacentHTML('beforeend', `<i class="masOidoP" aria-hidden="true">${masIco('mic')}</i>`); else if (!LLAMA.on) p?.remove(); f.setAttribute('aria-label', mL(`${MAS_N}, tu guía`, `${MAS_N}, your guide`, `${MAS_N}, seu guia`) + (LLAMA.on ? '. ' + mL('Te escucha si dices su nombre', 'Listening for his name', 'Ouve se você disser o nome dele') : '')); },
  oyo() { LLAMA.suelta(); navigator.vibrate?.(40); masSalta(); setTimeout(() => chaAbre({ llamado: true }), 60); }
};
// encenderlo: pide el permiso del micrófono con el toque de la persona y lo cuenta. Devuelve si quedó encendido
async function llaEnciende() {
  try { (await navigator.mediaDevices.getUserMedia({ audio: true, video: false })).getTracks().forEach(t => t.stop()); }
  catch { masGuarda({ oye: false }); masDi({ t: mL('Para oírte necesito permiso para usar el micrófono.', 'To hear you I need permission to use the microphone.', 'Para ouvir você preciso de permissão para usar o microfone.') + ' ' + mL('Actívalo en los ajustes del teléfono o del navegador y vuelve a intentarlo.', 'Turn it on in your phone or browser settings and try again.', 'Ative nas configurações do celular ou do navegador e tente de novo.'), voz: mL('Para oírte necesito permiso para usar el micrófono.', 'To hear you I need permission to use the microphone.', 'Para ouvir você preciso de permissão para usar o microfone.'), p: 'calma', ya: 1, ops: [['ajuste', mL('Mis ajustes', 'My settings', 'Meus ajustes'), () => masVe('op')]] }); return false; }
  LLAMA.falla = false; masGuarda({ oye: true }); LLAMA.red().catch(() => {}); masDi({ t: mL('Listo. Cuando estés en la app, di «Brinco», espera mi señal y pregúntame.', 'Done. When you’re in the app, say “Brinco”, wait for my signal and ask me.', 'Pronto. Quando estiver no app, diga «Brinco», espere meu sinal e pergunte.'), p: 'feliz', ya: 1, ops: [] }); LLAMA.mira(); return true;
}
// ¿falta preguntarle si quiere que responda a su nombre?
const llaFalta = () => MAS.cfg.on && MAS.cfg.oye === undefined && LLAMA.puede(), LLA_Q = () => mL('¿Quieres que te conteste cuando digas mi nombre?', 'Would you like me to answer when you say my name?', 'Quer que eu responda quando você disser meu nome?');
const llaOps = despues => [['mic', mL('Sí, contéstame', 'Yes, answer me', 'Sim, me responda'), llaEnciende], ['no', mL('Ahora no', 'Not now', 'Agora não'), () => { masGuarda({ oye: false }); despues?.(); }]];
const llaAjuste = chk => !LLAMA.puede() ? '' : `<h3>${mL('Hablar conmigo', 'Talking to me', 'Falar comigo')}</h3>` + chk('masOOye', MAS.cfg.oye === true, mL('Que responda cuando diga «Brinco»', 'Answer when I say “Brinco”', 'Que responda quando eu disser «Brinco»'), mL('Sin tocarlo, con la app abierta. Verás un micrófono a su lado mientras escucha. Gasta algo más de batería.', 'No tap needed, with the app open. You’ll see a microphone next to him while he listens. Uses a bit more battery.', 'Sem tocar, com o app aberto. Você verá um microfone ao lado dele enquanto ouve. Gasta um pouco mais de bateria.'));
function llaUne() {
  if ($('#masOOye')) $('#masOOye').onchange = async e => { const x = e.target; if (!x.checked) { masGuarda({ oye: false }); return LLAMA.mira(); } const ok = await llaEnciende(); if (x.isConnected) x.checked = ok; };
}
if (typeof document !== 'undefined' && typeof MAS === 'object') {
  document.head.append(Object.assign(document.createElement('style'), { textContent: `.masOidoP { position:absolute; right:-2px; top:0; width:22px; height:22px; border-radius:50%; display:grid; place-items:center; background:var(--acc); color:var(--onacc); } .masOidoP .ic { width:13px; height:13px; }` }));
  localStorage.removeItem('saltolab_masoido');   // lo que guardaba la versión anterior al enseñarle la voz
  setInterval(() => LLAMA.mira(), 1500); document.addEventListener('visibilitychange', () => document.hidden ? LLAMA.suelta() : LLAMA.mira());
}
