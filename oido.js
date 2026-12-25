// ---------- «Brinco»: que responda al oír su nombre, sin tocarlo ----------
// Todo pasa dentro del teléfono: el micrófono se analiza al vuelo, no se graba ni se envía, y enseñarle la voz es opcional.
// Quien reconoce el nombre es oreja.js, en un Worker; si la persona le enseñó su voz, oido-voz.js con lo que aprendió de ella. LLAMA decide cuándo escuchar: con la app a la vista, sin cámara, GPS, vídeo ni reloj en marcha.
// ---------- cuándo escucha ----------
// cfg.oye: true, la persona lo encendió; false, dijo que no; sin valor, todavía no se le ha preguntado (se lo pregunta la bienvenida o la conversación)
const LLAMA = { m: null, w: null, ac: null, st: null, on: false, yendo: false, falla: false,
  modelo: () => LLAMA.m ??= (() => { try { return JSON.parse(localStorage.getItem('saltolab_masoido')); } catch { return null; } })(),   // lo que aprendió de su voz, si se la enseñó
  puede: () => !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== 'undefined' && typeof Worker !== 'undefined' && typeof OIDO === 'object' && OIDO.hay(),
  // el Worker con la red puesta; se crea una vez
  red: () => LLAMA.w ??= (async () => { const r = await fetch('./oreja.bin'); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(), w = new Worker('./oreja.js'); await new Promise((ok, no) => { w.onmessage = ok; w.onerror = no; w.postMessage({ red: b }, [b]); }); w.onmessage = e => { if (e.data === 'oido' && LLAMA.on && !BVOZ.habla) LLAMA.oyo(); }; return w; })().catch(e => { LLAMA.w = null; throw e; }),
  async redV() { if (OREJAV.lista()) return; const r = await fetch('./oido.bin'); if (!r.ok) throw new Error(r.status); OREJAV.lee(await r.arrayBuffer()); },
  micV: cb => LLAMA.mic(x => cb(OREJAV.columna(x)), 44100, 1024),
  // abre el micrófono y lo va dando en trozos (80 ms a 16 kHz). Devuelve cómo cerrarlo
  async mic(cb, sampleRate = 16000, n = 1280) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true }, video: false }); let ac;   // sin cancelar eco: en Android pondría el teléfono en modo llamada y bajaría la música
    const cierra = () => { st.getTracks().forEach(t => t.stop()); ac?.close().catch(() => {}); };
    try { ac = new AudioContext({ sampleRate }); await ac.audioWorklet.addModule('./oido-w.js'); const f = ac.createMediaStreamSource(st), w = new AudioWorkletNode(ac, 'oido', { numberOfInputs: 1, numberOfOutputs: 0, processorOptions: { n } }); w.port.onmessage = e => cb(e.data); f.connect(w); if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(ok => setTimeout(ok, 500))]); cierra.ac = ac; } catch (e) { cierra(); throw e; }
    return cierra;
  },
  toca: () => MAS.cfg.on && MAS.cfg.oye === true && LLAMA.puede() && !document.hidden && !LLAMA.falla && !$('dialog[open]') && !masOcupado() && !document.body.classList.contains('vFull') && !(typeof clEnMarcha === 'function' && clEnMarcha()) && !(window.speechSynthesis?.speaking && !BVOZ.habla),
  async mira() {   // enciende o apaga según lo que pasa en la pantalla
    const q = LLAMA.toca(); if (!q) return LLAMA.suelta(); if (LLAMA.on || LLAMA.yendo) return; LLAMA.yendo = true;
    try { const M = LLAMA.modelo(); let c;
      if (M) { await LLAMA.redV(); const oye = OREJAV.atento(M); c = await LLAMA.micV(col => { if (LLAMA.on && !BVOZ.habla && oye(col)) LLAMA.oyo(); }); }
      else { const w = await LLAMA.red(); w.postMessage({ nuevo: 1 }); c = await LLAMA.mic(x => { if (LLAMA.on && !BVOZ.habla) w.postMessage(x); }); }
      if (!LLAMA.toca() || c.ac.state !== 'running') { c(); if (LLAMA.toca()) LLAMA.pide(); } else { LLAMA.st = c; LLAMA.on = true; LLAMA.pinta(); } }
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
  LLAMA.falla = false; masGuarda({ oye: true }); if (!LLAMA.modelo()) LLAMA.red().catch(() => {}); masDi({ t: mL('Listo. Cuando estés en la app, di «Brinco», espera mi señal y pregúntame.', 'Done. When you’re in the app, say “Brinco”, wait for my signal and ask me.', 'Pronto. Quando estiver no app, diga «Brinco», espere meu sinal e pergunte.'), p: 'feliz', ya: 1, ops: [] }); LLAMA.mira(); return true;
}
// ¿falta preguntarle si quiere que responda a su nombre?
const llaFalta = () => MAS.cfg.on && MAS.cfg.oye === undefined && LLAMA.puede(), LLA_Q = () => mL('¿Quieres que te conteste cuando digas mi nombre?', 'Would you like me to answer when you say my name?', 'Quer que eu responda quando você disser meu nome?');
const llaOps = despues => [['mic', mL('Sí, contéstame', 'Yes, answer me', 'Sim, me responda'), llaEnciende], ['no', mL('Ahora no', 'Not now', 'Agora não'), () => { masGuarda({ oye: false }); despues?.(); }]];
const llaAjuste = chk => !LLAMA.puede() ? '' : `<h3>${mL('Hablar conmigo', 'Talking to me', 'Falar comigo')}</h3>` + chk('masOOye', MAS.cfg.oye === true, mL('Que responda cuando diga «Brinco»', 'Answer when I say “Brinco”', 'Que responda quando eu disser «Brinco»'), mL('Sin tocarlo, con la app abierta. Verás un micrófono a su lado mientras escucha. Gasta algo más de batería.', 'No tap needed, with the app open. You’ll see a microphone next to him while he listens. Uses a bit more battery.', 'Sem tocar, com o app aberto. Você verá um microfone ao lado dele enquanto ouve. Gasta um pouco mais de bateria.')) + (MAS.cfg.oye !== true ? '' : `<p style="margin:8px 2px 0"><button type="button" class="asisLnk" id="masOVoz">${LLAMA.modelo() ? mL('Volver a enseñarle mi voz', 'Teach him my voice again', 'Ensinar minha voz de novo') : mL('¿No te oye bien? Enséñale tu voz', 'Doesn’t he hear you well? Teach him your voice', 'Ele não ouve bem você? Ensine sua voz')}</button>${LLAMA.modelo() ? ` · <button type="button" class="asisLnk" id="masOOlv">${mL('Olvidar mi voz', 'Forget my voice', 'Esquecer minha voz')}</button>` : ''}</p>`);
function llaUne() {
  if ($('#masOVoz')) $('#masOVoz').onclick = () => masVe('oido'); if ($('#masOOlv')) $('#masOOlv').onclick = () => { localStorage.removeItem('saltolab_masoido'); LLAMA.m = null; LLAMA.suelta(); masOpV(true); };
  if ($('#masOOye')) $('#masOOye').onchange = async e => { const x = e.target; if (!x.checked) { masGuarda({ oye: false }); LLAMA.mira(); return masOpV(true); } await llaEnciende(); if (x.isConnected) { masOpV(true); $('#masOOye').focus({ preventScroll: true }); } };
}
if (typeof document !== 'undefined' && typeof MAS === 'object') {
  document.head.append(Object.assign(document.createElement('style'), { textContent: `.masOidoP { position:absolute; right:-2px; top:0; width:22px; height:22px; border-radius:50%; display:grid; place-items:center; background:var(--acc); color:var(--onacc); } .masOidoP .ic { width:13px; height:13px; } .llaC { text-align:center; padding:18px 14px; border-radius:18px; background:var(--raise); border:1px solid var(--line); } #llaP { display:flex; gap:8px; justify-content:center; margin:0 0 16px; } #llaP i { width:10px; height:10px; border-radius:50%; background:var(--line2); } #llaP i.ya { background:var(--acc); } #llaP i.va { background:var(--acc); outline:3px solid color-mix(in srgb, var(--acc) 30%, transparent); } #llaT { margin:0 0 4px; font-size:21px; line-height:1.35; font-weight:600; text-wrap:balance; } #llaS { margin:0 0 14px; color:var(--mut); font-size:14px; min-height:1.4em; } #llaN { height:6px; border-radius:3px; background:var(--line); overflow:hidden; margin:0 auto 16px; max-width:220px; } #llaN i { display:block; height:100%; width:3%; border-radius:3px; background:var(--acc); transition:width .08s linear; }` }));
  setInterval(() => LLAMA.mira(), 1500); document.addEventListener('visibilitychange', () => document.hidden ? LLAMA.suelta() : LLAMA.mira());
}
