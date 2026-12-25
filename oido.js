// ---------- «Brinco»: que responda al oír su nombre, sin tocarlo ----------
// Todo pasa dentro del teléfono: el micrófono se analiza al vuelo, no se graba ni se envía, y enseñarle la voz es opcional.
// Quien reconoce el nombre es oreja.js, en un Worker; si la persona le enseñó su voz, oido-voz.js con lo que aprendió de ella. LLAMA decide cuándo escuchar: con la app a la vista, sin cámara, GPS, vídeo ni reloj en marcha.
// ---------- el micrófono ----------
// cambia de una frecuencia de muestreo a otra (seno cardinal con ventana), para dar a cada oído la suya venga el sonido como venga
function oidoCambia(de, a) {
  if (de === a) return x => x;
  const paso = de / a, c = Math.min(1, a / de) * .96, M = Math.ceil(12 / c), T = 256, K = new Float32Array((M + 1) * T + 2);
  for (let i = 0; i < K.length; i++) { const t = i / T, z = Math.PI * t * c; K[i] = t >= M ? 0 : (z ? Math.sin(z) / z : 1) * c * (.5 + .5 * Math.cos(Math.PI * t / M)); }
  let B = new Float32Array(M), p = M;
  return x => { const y = new Float32Array(B.length + x.length); y.set(B); y.set(x, B.length); const o = []; for (; p + M < y.length; p += paso) { const q = Math.floor(p); let s = 0; for (let i = q - M + 1; i <= q + M; i++) s += y[i] * K[Math.abs(p - i) * T | 0]; o.push(s); } const k = Math.max(0, Math.floor(p) - M); B = y.slice(k); p -= k; return Float32Array.from(o); };
}
// junta lo que llega en trozos de n muestras
function oidoTrozos(n, cb) { let b = new Float32Array(n), k = 0; return x => { for (let i = 0; i < x.length; i++) { b[k++] = x[i]; if (k === n) { k = 0; cb(b); b = new Float32Array(n); } } }; }
// ---------- cuándo escucha ----------
// cfg.oye: true, la persona lo encendió; false, dijo que no; sin valor, todavía no se le ha preguntado (se lo pregunta la bienvenida o la conversación)
// est: por qué no escucha cuando debería: 'toque' (el navegador pide un toque), 'permiso' (falta el del micrófono), 'micro' (no se pudo abrir o no llega sonido)
const LLAMA = { m: null, w: null, st: null, on: false, yendo: false, est: '', luego: 0, ult: 0, son: 0, mal: 0, habla0: 0, dicho: false, ve: null,
  modelo: () => LLAMA.m ??= (() => { try { return JSON.parse(localStorage.getItem('saltolab_masoido')); } catch { return null; } })(),   // lo que aprendió de su voz, si se la enseñó
  puede: () => !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== 'undefined' && typeof Worker !== 'undefined' && typeof OIDO === 'object' && OIDO.hay(),
  // el Worker con la red puesta; se crea una vez
  red: () => LLAMA.w ??= (async () => { const r = await fetch('./oreja.bin'); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(), w = new Worker('./oreja.js'); await new Promise((ok, no) => { w.onmessage = ok; w.onerror = no; w.postMessage({ red: b }, [b]); }); w.onmessage = e => { if (e.data === 'oido') LLAMA.oye?.(); else if (e.data?.p != null) LLAMA.ve?.(e.data.p); }; return w; })().catch(e => { LLAMA.w = null; throw e; }),
  async redV() { if (OREJAV.lista()) return; const r = await fetch('./oido.bin'); if (!r.ok) throw new Error(r.status); OREJAV.lee(await r.arrayBuffer()); },
  micV: cb => { let r, t; return LLAMA.mic((x, sr) => { r ??= oidoCambia(sr, 44100); t ??= oidoTrozos(1024, z => cb(OREJAV.columna(z))); t(r(x)); }); },
  // ¿ya tiene permiso? Dentro de la app de Android la página contesta siempre «prompt», aunque el teléfono lo haya dado: ahí se le pregunta al teléfono
  async permiso() {
    const N = OIDO.nat(), p = N ? (await N.checkPermissions().catch(() => null))?.speechRecognition : null; if (p) return { state: p === 'granted' ? p : 'prompt' };
    return navigator.permissions?.query({ name: 'microphone' }).catch(() => null);
  },
  // abre el micrófono y va dando lo que oye: cb(muestras, frecuencia). Devuelve cómo cerrarlo
  async mic(cb) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true }, video: false }), pista = st.getTracks()[0]; let ac, lee;   // sin cancelar eco: en Android pondría el teléfono en modo llamada y bajaría la música
    const cierra = () => { cierra.fin = true; lee?.cancel().catch(() => {}); st.getTracks().forEach(t => t.stop()); ac?.close().catch(() => {}); };
    try {
      ac = new AudioContext(); if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(ok => setTimeout(ok, 400))]);
      if (ac.state !== 'running' && typeof MediaStreamTrackProcessor !== 'undefined') {   // Chrome no deja arrancar el audio hasta el primer toque, pero sí leer el micrófono directamente
        ac.close().catch(() => {}); ac = null; lee = new MediaStreamTrackProcessor({ track: pista }).readable.getReader(); cierra.vivo = () => pista.readyState === 'live';
        (async () => { try { for (;;) { const { value: d, done } = await lee.read(); if (done || cierra.fin) { d?.close(); break; } const x = new Float32Array(d.numberOfFrames), sr = d.sampleRate; d.copyTo(x, { planeIndex: 0, format: 'f32-planar' }); d.close(); cb(x, sr); } } catch {} })();
      } else { await ac.audioWorklet.addModule('./oido-w.js'); const f = ac.createMediaStreamSource(st), w = new AudioWorkletNode(ac, 'oido', { numberOfInputs: 1, numberOfOutputs: 0 }), sr = ac.sampleRate; w.port.onmessage = e => { if (!cierra.fin) cb(e.data, sr); }; f.connect(w); cierra.vivo = () => ac.state === 'running' && pista?.readyState !== 'ended'; cierra.ac = ac; }
    } catch (e) { cierra(); throw e; }
    return cierra;
  },
  // abre el micrófono con los dos oídos: el que reconoce cualquier voz y, si se la enseñó, el que aprendió la suya. Avisa con oyo() el primero que lo oiga
  async atiende(oyo, sigue = () => true, nivel) {
    const yo = LLAMA.gen = (LLAMA.gen ?? 0) + 1, vale = () => yo === LLAMA.gen;   // manda el último que se puso a escuchar: el oído es uno solo
    const M = LLAMA.modelo(), w = await LLAMA.red().catch(e => { if (!M) throw e; }); if (M) await LLAMA.redV(); if (!vale()) throw Object.assign(new Error('otro'), { name: 'AbortError' }); w?.postMessage({ nuevo: 1, ver: !!nivel }); LLAMA.oye = () => { if (sigue()) oyo(); }; LLAMA.ult = LLAMA.son = performance.now();
    let da = null; return LLAMA.mic((x, sr) => { if (!vale()) return; LLAMA.ult = performance.now(); let mx = 0; for (let i = 0; i < x.length; i += 7) mx = Math.max(mx, Math.abs(x[i])); if (mx > 1e-6) LLAMA.son = LLAMA.ult; nivel?.(mx); if (!sigue()) return;
      if (!da) { const a = oidoCambia(sr, 16000), ta = oidoTrozos(1280, z => w?.postMessage(z)), v = M && OREJAV.atento(M), b = M && oidoCambia(sr, 44100), tb = M && oidoTrozos(1024, z => { if (sigue() && v(OREJAV.columna(z))) oyo(); }); da = y => { ta(a(y)); tb?.(b(y)); }; } da(x); });
  },
  // la voz de la clase va primero; en algunos Android el sistema dice que sigue hablando para siempre, así que se le cree un minuto
  otraVoz() { if (!window.speechSynthesis?.speaking || BVOZ.habla) { LLAMA.habla0 = 0; return false; } LLAMA.habla0 ||= Date.now(); return Date.now() - LLAMA.habla0 < 6e4; },
  toca: () => MAS.cfg.on && MAS.cfg.oye === true && LLAMA.puede() && !document.hidden && !$('dialog[open]') && !masOcupado() && !document.body.classList.contains('vFull') && !(typeof clEnMarcha === 'function' && clEnMarcha()) && !LLAMA.otraVoz(),
  async mira() {   // enciende o apaga según lo que pasa en la pantalla
    if (!LLAMA.toca()) return LLAMA.suelta();
    if (LLAMA.on) { const t = performance.now(); if (LLAMA.st.vivo?.() !== false && t - LLAMA.ult < 4000 && t - LLAMA.son < 12000) { if (t - LLAMA.abrio > 15000) LLAMA.mal = 0; return; } LLAMA.suelta(); LLAMA.nota('micro'); }   // dejó de llegar sonido (otra app tomó el micrófono, el sistema lo pausó): se abre de nuevo
    if (LLAMA.yendo || Date.now() < LLAMA.luego || LLAMA.est === 'permiso') return; LLAMA.yendo = true;
    try { const P = await LLAMA.permiso();
      if (P && P.state !== 'granted') { P.onchange = () => { if (P.state === 'granted') { LLAMA.est = ''; LLAMA.mira(); } }; LLAMA.nota('permiso'); }
      else if (LLAMA.toca()) { const c = await LLAMA.atiende(() => LLAMA.oyo(), () => LLAMA.on && !BVOZ.habla); if (!LLAMA.toca()) c(); else if (!c.vivo()) { c(); LLAMA.nota('toque'); } else { LLAMA.st = c; LLAMA.on = true; LLAMA.est = ''; LLAMA.abrio = performance.now(); LLAMA.pinta(); } } }
    catch (e) { if (e?.name !== 'AbortError') LLAMA.nota(/NotAllowed|Security/.test(e?.name) ? 'permiso' : 'micro'); }
    LLAMA.yendo = false;
  },
  // no se pudo: queda a la vista sobre Brinco y se vuelve a intentar cuando tiene sentido
  nota(q) {
    LLAMA.est = q; LLAMA.pinta(); if (q === 'micro') LLAMA.luego = Date.now() + Math.min(3e4, 1500 * 2 ** LLAMA.mal++);
    if (q === 'toque') LLAMA.luego = Date.now() + 3e5; if (q !== 'permiso' && !navigator.userActivation?.hasBeenActive) { if (!LLAMA.esp) { LLAMA.esp = 1; const f = () => { LLAMA.esp = 0; ['pointerup', 'keydown'].forEach(e => removeEventListener(e, f, true)); LLAMA.luego = 0; setTimeout(LLAMA.mira, 300); }; ['pointerup', 'keydown'].forEach(e => addEventListener(e, f, true)); } }
    if (q === 'permiso' && !LLAMA.dicho) { LLAMA.dicho = true; const t = mL('Para oírte necesito permiso para usar el micrófono.', 'To hear you I need permission to use the microphone.', 'Para ouvir você preciso de permissão para usar o microfone.'); masDi({ t, p: 'calma', b: mL('Dar permiso', 'Allow', 'Permitir'), f: llaEnciende }); }
  },
  suelta() { if (!LLAMA.on) return; LLAMA.on = false; LLAMA.st?.(); LLAMA.st = null; LLAMA.pinta(); },
  pinta() { const f = $('#masFab'); if (!f) return; const q = LLAMA.on ? 'si' : LLAMA.est && MAS.cfg.oye === true ? 'no' : ''; f.querySelector('.masOidoP')?.remove(); if (q) f.insertAdjacentHTML('beforeend', `<i class="masOidoP ${q}" aria-hidden="true">${masIco('mic')}</i>`); f.setAttribute('aria-label', mL(`${MAS_N}, tu guía`, `${MAS_N}, your guide`, `${MAS_N}, seu guia`) + (q === 'si' ? '. ' + mL('Te escucha si dices su nombre', 'Listening for his name', 'Ouve se você disser o nome dele') : q ? '. ' + mL('Ahora no te oye', 'He can’t hear you now', 'Agora não ouve você') : '')); },
  oyo() { if (!LLAMA.on) return; LLAMA.suelta(); LLAMA.luego = Date.now() + 1500; llaVale(); navigator.vibrate?.(40); masSalta(); setTimeout(() => chaAbre({ llamado: true }), 60); }
};
// encenderlo: pide el permiso del micrófono con el toque de la persona y pasa a probarlo. Devuelve si quedó encendido
async function llaEnciende() {
  try { (await navigator.mediaDevices.getUserMedia({ audio: true, video: false })).getTracks().forEach(t => t.stop()); }
  catch { masGuarda({ oye: false }); masDi({ t: mL('Para oírte necesito permiso para usar el micrófono.', 'To hear you I need permission to use the microphone.', 'Para ouvir você preciso de permissão para usar o microfone.') + ' ' + mL('Actívalo en los ajustes del teléfono o del navegador y vuelve a intentarlo.', 'Turn it on in your phone or browser settings and try again.', 'Ative nas configurações do celular ou do navegador e tente de novo.'), voz: mL('Para oírte necesito permiso para usar el micrófono.', 'To hear you I need permission to use the microphone.', 'Para ouvir você preciso de permissão para usar o microfone.'), p: 'calma', ya: 1, ops: [['ajuste', mL('Mis ajustes', 'My settings', 'Meus ajustes'), () => masVe('op')]] }); return false; }
  LLAMA.est = ''; LLAMA.luego = LLAMA.mal = 0; LLAMA.dicho = false; masGuarda({ oye: true }); LLAMA.estrena = true; masVe('oirme'); return true;   // se prueba en el momento: si no lo reconoce, se le enseña la voz ahí mismo
}
// ---------- probar si oye: el nivel del micrófono y cuánto se parece lo que oye a su nombre ----------
// estrena: acaba de encenderlo; en cuanto lo oye una vez, listo
function llaPrueba() {
  const estrena = LLAMA.estrena; LLAMA.estrena = false; LLAMA.suelta();
  const c = $('#masCue'); let cierra = null, viva = true, mx = 0, pico = 0, t0 = 0, voz = 0, oidas = 0, reloj; const sale = () => { viva = false; clearInterval(reloj); LLAMA.ve = null; cierra?.(); cierra = null; }; MAS.dlg.addEventListener('close', sale, { once: true }); MAS.sale = sale;
  masPon(estrena ? mL('Vamos a probarlo: di mi nombre.', 'Let’s try it: say my name.', 'Vamos testar: diga meu nome.') : mL('Di mi nombre y te digo si te oigo.', 'Say my name and I’ll tell you if I hear you.', 'Diga meu nome e eu digo se ouvi.'), 'saluda');
  const pon = (t, s) => { if ($('#llaT')) { $('#llaT').textContent = t; $('#llaS').textContent = s; } }, di = () => pon(mL('Di «Brinco»', 'Say “Brinco”', 'Diga «Brinco»'), mL('Con tu voz de siempre, a un brazo del teléfono', 'In your normal voice, at arm’s length', 'Com sua voz normal, a um braço do celular'));
  c.innerHTML = `<p style="margin:0 0 10px">${masVolver()}</p><div class="llaC"><p id="llaT" role="status"></p><p id="llaS"></p><div id="llaN"><i></i></div><p class="mut" id="llaD" style="font-size:13px;margin:0"></p></div><p style="margin:14px 2px 0" id="llaA" hidden><button type="button" class="mark set" id="llaE">${LLAMA.modelo() ? mL('Volver a enseñarle mi voz', 'Teach him my voice again', 'Ensinar minha voz de novo') : mL('Enseñarle mi voz', 'Teach him my voice', 'Ensinar minha voz')}</button></p><p class="mut" style="font-size:13px;margin:14px 2px 0">${mL('Nada de lo que dices se graba ni sale de este teléfono.', 'Nothing you say is recorded or leaves this phone.', 'Nada do que você diz é gravado nem sai deste celular.')}</p>`;
  $('#masAtras').onclick = () => { sale(); masVe('op'); }; $('#llaE').onclick = () => { sale(); masVe('oido'); }; pon(mL('Abriendo el micrófono…', 'Opening the microphone…', 'Abrindo o microfone…'), ''); masCalla();
  const dato = () => { if ($('#llaD')) $('#llaD').textContent = mL('Parecido con «Brinco»', 'Similarity to “Brinco”', 'Semelhança com «Brinco»') + `: ${Math.round(pico * 100)} %`; }; LLAMA.ve = p => { if (p > pico && performance.now() - t0 > (oidas ? 1700 : 0)) pico = p; };
  LLAMA.atiende(() => { if (!viva || performance.now() - t0 < 300) return; oidas++; llaVale(); t0 = performance.now(); voz = pico = 0; navigator.vibrate?.(40); $('#llaD').textContent = ''; masSalta(MAS.dlg.querySelector('.masYo')); if (typeof sonido === 'function') sonido('listo'); $('#llaA').hidden = true;
    if (estrena) { const t = mL('Listo. Cuando estés en la app, di «Brinco», espera mi señal y pregúntame.', 'Done. When you’re in the app, say “Brinco”, wait for my signal and ask me.', 'Pronto. Quando estiver no app, diga «Brinco», espere meu sinal e pergunte.'); sale(); masPon(t, 'feliz'); masVoz(t, () => MAS.dlg.querySelector('.masYo')); pon(mL('¡Te oí!', 'I heard you!', 'Ouvi você!'), ''); $('#llaN').remove(); $('#llaD').outerHTML = `<button type="button" class="mark set" id="llaYa">${mL('Entendido', 'Got it', 'Entendi')}</button>`; $('#llaYa').onclick = () => MAS.dlg.close(); $('#llaYa').focus({ preventScroll: true }); return; }
    pon(mL('¡Te oí!', 'I heard you!', 'Ouvi você!'), mL(`Van ${oidas}. Dilo otra vez si quieres.`, `That’s ${oidas}. Say it again if you like.`, `Já são ${oidas}. Diga de novo se quiser.`)); }, () => viva, n => { mx = Math.max(n, mx * .9); if ($('#llaN i')) $('#llaN i').style.width = Math.max(3, Math.min(100, Math.sqrt(mx) * 140)) + '%'; if (n > .02) voz++; })
    .then(f => { if (!viva) return f(); if (!f.vivo()) { f(); throw new Error('audio'); } cierra = f; t0 = performance.now(); di();
      reloj = setInterval(() => { const t = performance.now(); if (t - LLAMA.ult > 3000 || t - LLAMA.son > 5000) { $('#llaA').hidden = true; pon(mL('No me llega ningún sonido.', 'No sound is reaching me.', 'Não chega nenhum som.'), mL('Puede que otra app esté usando el micrófono. Ciérrala y vuelve a entrar aquí.', 'Another app may be using the microphone. Close it and come back here.', 'Talvez outro app esteja usando o microfone. Feche-o e volte aqui.')); }
        else if (t - t0 > (estrena ? 6000 : 9000)) { t0 = t; if (voz > 12) { dato(); $('#llaA').hidden = false; pon(mL('Te oigo, pero no reconocí mi nombre.', 'I can hear you, but I didn’t catch my name.', 'Ouço você, mas não reconheci meu nome.'), mL('Dilo solo y despacio. Si sigue igual, enséñame tu voz.', 'Say just my name, slowly. If it stays the same, teach me your voice.', 'Diga só o nome, devagar. Se continuar igual, ensine sua voz.')); } else di(); voz = 0; } }, 500); })
    .catch(e => { sale(); if (!$('#llaT')) return; pon(/NotAllowed|Security/.test(e?.name) ? mL('No tengo permiso para usar el micrófono.', 'I don’t have permission to use the microphone.', 'Não tenho permissão para usar o microfone.') : mL('No pude abrir el micrófono.', 'I couldn’t open the microphone.', 'Não consegui abrir o microfone.'), mL('Actívalo en los ajustes del teléfono o del navegador y vuelve a intentarlo.', 'Turn it on in your phone or browser settings and try again.', 'Ative nas configurações do celular ou do navegador e tente de novo.')); });
}
// ¿falta preguntarle si quiere que responda a su nombre?
const llaFalta = () => MAS.cfg.on && MAS.cfg.oye === undefined && LLAMA.puede(), LLA_Q = () => mL('¿Quieres que te conteste cuando digas mi nombre?', 'Would you like me to answer when you say my name?', 'Quer que eu responda quando você disser meu nome?');
// ya lo reconoció alguna vez. A quien lo encendió y nunca lo ha oído se le ofrece probarlo al entrar (dos veces como mucho)
const llaVale = () => { if (!MAS.cfg.oyeV) masGuarda({ oyeV: 1 }); }, llaDuda = () => MAS.cfg.on && MAS.cfg.oye === true && !MAS.cfg.oyeV && (MAS.cfg.oyeD ?? 0) < 2 && LLAMA.puede() && !LLAMA.modelo();
const llaOps = despues => [['mic', mL('Sí, contéstame', 'Yes, answer me', 'Sim, me responda'), llaEnciende], ['no', mL('Ahora no', 'Not now', 'Agora não'), () => { masGuarda({ oye: false }); despues?.(); }]];
const llaAjuste = chk => !LLAMA.puede() ? '' : `<h3>${mL('Hablar conmigo', 'Talking to me', 'Falar comigo')}</h3>` + chk('masOOye', MAS.cfg.oye === true, mL('Que responda cuando diga «Brinco»', 'Answer when I say “Brinco”', 'Que responda quando eu disser «Brinco»'), mL('Sin tocarlo, con la app abierta. Verás un micrófono a su lado mientras escucha. Gasta algo más de batería.', 'No tap needed, with the app open. You’ll see a microphone next to him while he listens. Uses a bit more battery.', 'Sem tocar, com o app aberto. Você verá um microfone ao lado dele enquanto ouve. Gasta um pouco mais de bateria.')) + (MAS.cfg.oye !== true ? '' : `<p style="margin:8px 2px 0"><button type="button" class="asisLnk" id="masOPru">${mL('Probar si me oye', 'Check if he hears me', 'Testar se ele me ouve')}</button> · <button type="button" class="asisLnk" id="masOVoz">${LLAMA.modelo() ? mL('Volver a enseñarle mi voz', 'Teach him my voice again', 'Ensinar minha voz de novo') : mL('¿No te oye bien? Enséñale tu voz', 'Doesn’t he hear you well? Teach him your voice', 'Ele não ouve bem você? Ensine sua voz')}</button>${LLAMA.modelo() ? ` · <button type="button" class="asisLnk" id="masOOlv">${mL('Olvidar mi voz', 'Forget my voice', 'Esquecer minha voz')}</button>` : ''}</p>`);
function llaUne() {
  if ($('#masOPru')) $('#masOPru').onclick = () => masVe('oirme'); if ($('#masOVoz')) $('#masOVoz').onclick = () => masVe('oido'); if ($('#masOOlv')) $('#masOOlv').onclick = () => { localStorage.removeItem('saltolab_masoido'); LLAMA.m = null; LLAMA.suelta(); masOpV(true); };
  if ($('#masOOye')) $('#masOOye').onchange = async e => { const x = e.target; if (!x.checked) { masGuarda({ oye: false }); LLAMA.mira(); return masOpV(true); } await llaEnciende(); if (x.isConnected) { masOpV(true); $('#masOOye').focus({ preventScroll: true }); } };
}
if (typeof document !== 'undefined' && typeof MAS === 'object') {
  document.head.append(Object.assign(document.createElement('style'), { textContent: `.masOidoP { position:absolute; right:-2px; top:0; width:22px; height:22px; border-radius:50%; display:grid; place-items:center; background:var(--acc); color:var(--onacc); } .masOidoP.no { background:var(--raise); color:var(--mut); border:1px solid var(--line2); } .masOidoP.no::after { content:''; position:absolute; width:2px; height:18px; border-radius:1px; background:var(--mut); transform:rotate(-45deg); } .masOidoP .ic { width:13px; height:13px; } .llaC { text-align:center; padding:18px 14px; border-radius:18px; background:var(--raise); border:1px solid var(--line); } #llaP { display:flex; gap:8px; justify-content:center; margin:0 0 16px; } #llaP i { width:10px; height:10px; border-radius:50%; background:var(--line2); } #llaP i.ya { background:var(--acc); } #llaP i.va { background:var(--acc); outline:3px solid color-mix(in srgb, var(--acc) 30%, transparent); } #llaT { margin:0 0 4px; font-size:21px; line-height:1.35; font-weight:600; text-wrap:balance; } #llaS { margin:0 0 14px; color:var(--mut); font-size:14px; min-height:1.4em; } #llaN { height:6px; border-radius:3px; background:var(--line); overflow:hidden; margin:0 auto 16px; max-width:220px; } #llaN i { display:block; height:100%; width:3%; border-radius:3px; background:var(--acc); transition:width .08s linear; }` }));
  setInterval(() => LLAMA.mira(), 1500); document.addEventListener('visibilitychange', () => { if (document.hidden) return LLAMA.suelta(); if (LLAMA.est) { LLAMA.est = ''; LLAMA.luego = 0; } LLAMA.mira(); });
}
