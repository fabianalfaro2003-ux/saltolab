// ---------- «Brinco»: que responda al oír su nombre, sin tocarlo ----------
// Todo pasa dentro del teléfono: el micrófono se analiza al vuelo, no se graba ni se envía. Cada persona le enseña su voz una vez (5 «Brinco» y una frase).
// OREJA es la parte de cálculo: el sonido pasa a un dibujo de frecuencias (43 columnas × 232), cuatro capas de una red pequeña lo resumen en 704 números
// y una recta aprendida con esas 5 muestras dice si es el nombre. Las capas vienen de «speech-commands» (TensorFlow.js, Apache 2.0); en oido.bin van
// también 700 ejemplos de otras palabras, hechos con una voz sintética. LLAMA decide cuándo escuchar: con la app a la vista, sin cámara, GPS, vídeo ni reloj en marcha.
const OREJA = (() => {
  const N = 1024, C = 232, V = 43, D = 704, W = new Float32Array(N), re = new Float32Array(N), im = new Float32Array(N), REV = new Uint16Array(N), COS = new Float32Array(N / 2), SIN = new Float32Array(N / 2);
  for (let i = 0; i < N; i++) { W[i] = .42 - .5 * Math.cos(2 * Math.PI * i / N) + .08 * Math.cos(4 * Math.PI * i / N); let r = 0; for (let j = 0; j < 10; j++) r = r << 1 | i >> j & 1; REV[i] = r; if (i < N / 2) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = -Math.sin(2 * Math.PI * i / N); } }
  let K = null, B = null;
  function lee(buf) { const dv = new DataView(buf), n = dv.getUint32(0, true), m = dv.getUint32(4, true), mx = dv.getFloat32(8, true), F = new Float32Array(buf.slice(12, 12 + n * 4)); let o = 0; const t = k => F.subarray(o, o += k);
    K = [[2, 8, 1, 8], [2, 4, 8, 32], [2, 4, 32, 32], [2, 4, 32, 32]].map(([h, w, a, b]) => ({ h, w, a, b, k: t(h * w * a * b), s: t(b) })); const q = new Uint8Array(buf, 12 + n * 4, m * D); B = []; for (let i = 0; i < m; i++) { const v = new Float32Array(D); for (let j = 0; j < D; j++) v[j] = q[i * D + j] * mx / 255; B.push(uno(v)); } }
  // una columna: 1024 muestras a 44,1 kHz → 232 frecuencias en dB
  function columna(x) { for (let i = 0; i < N; i++) { const j = REV[i]; re[j] = x[i] * W[i]; im[j] = 0; }
    for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, p = N / s; for (let i = 0; i < N; i += s) for (let j = 0; j < h; j++) { const c = COS[j * p], d = SIN[j * p], a = i + j, b = a + h, r = re[b] * c - im[b] * d, m = re[b] * d + im[b] * c; re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m; } }
    const o = new Float32Array(C); for (let i = 0; i < C; i++) o[i] = 20 * Math.log10(Math.hypot(re[i], im[i]) / N + 1e-7); return o; }
  const energia = c => { let s = 0; for (let i = 4; i < 120; i++) s += c[i]; return s / 116; };
  function capa(x, H, L, k, ph, pw) { const h = H - k.h + 1, l = L - k.w + 1, y = new Float32Array(h * l * k.b), { a, b } = k;
    for (let i = 0; i < h; i++) for (let j = 0; j < l; j++) { const o = (i * l + j) * b; for (let u = 0; u < k.h; u++) for (let v = 0; v < k.w; v++) { const p = ((i + u) * L + j + v) * a, q = (u * k.w + v) * a * b; for (let c = 0; c < a; c++) { const z = x[p + c]; if (z) { const r = q + c * b; for (let d = 0; d < b; d++) y[o + d] += z * k.k[r + d]; } } } for (let d = 0; d < b; d++) { const z = y[o + d] + k.s[d]; y[o + d] = z > 0 ? z : 0; } }
    const g = ((h - 2) / ph | 0) + 1, f = ((l - 2) / pw | 0) + 1, r = new Float32Array(g * f * b); for (let i = 0; i < g; i++) for (let j = 0; j < f; j++) for (let d = 0; d < b; d++) { const p = (i * ph * l + j * pw) * b + d; r[(i * f + j) * b + d] = Math.max(y[p], y[p + b], y[p + l * b], y[p + l * b + b]); } return [r, g, f]; }
  const uno = v => { let s = 0; for (const z of v) s += z * z; s = Math.sqrt(s) || 1; for (let i = 0; i < v.length; i++) v[i] /= s; return v; };
  // 43 columnas seguidas → 704 números
  function huella(cols) { const x = new Float32Array(V * C); let m = 0, s = 0; for (let i = 0; i < V; i++) x.set(cols[i], i * C); for (const z of x) m += z; m /= x.length; for (const z of x) s += (z - m) ** 2; s = Math.sqrt(s / x.length) + 1e-6; for (let i = 0; i < x.length; i++) x[i] = (x[i] - m) / s;
    let r = [x, V, C]; K.forEach((k, i) => { r = capa(r[0], r[1], r[2], k, i === 3 ? 1 : 2, 2); }); return uno(r[0]); }
  // dónde empieza y acaba la voz en una toma
  function voz(cols) { const e = cols.map(energia), o = [...e].sort((a, b) => a - b), b = o[o.length * .2 | 0], mx = o.at(-1), t = b + (mx - b) * .45; let i = e.findIndex(z => z > t), j = e.length - 1; while (e[j] <= t) j--; return { i, j, fuerza: mx - b }; }
  // tomas: 5 listas de columnas con «Brinco»; frase: columnas de la persona leyendo otra cosa; fondo: silencio del cuarto
  function aprende(tomas, frase, fondo = []) {
    const P = [], neg = [...B], azar = L => L[Math.random() * L.length | 0], corta = (L, k) => L.slice(k, k + V);
    for (let k = 0; k + V <= frase.length; k += 4) neg.push(huella(corta(frase, k))); for (let k = 0; k + V <= fondo.length; k += 9) neg.push(huella(corta(fondo, k)));
    for (const T of tomas) { const z = voz(T); for (const d of [2, 6, 10, 14, 18, 22]) { const k = Math.min(Math.max(z.i - d, 0), T.length - V), w = corta(T, k), e = Math.min(z.j - k + 3, V); P.push(huella(w));
      if (e < 40) { const f = frase.length > V + 4 ? Math.random() * (frase.length - V) | 0 : 0; P.push(huella(w.map((c, i) => i < e || !frase[f + i - e] ? c : c.map((q, j) => Math.max(q, frase[f + i - e][j]))))); } } }   // detrás del nombre, la persona sigue hablando
    const X = [...P, ...neg], n = X.length, g8 = neg.length / P.length, tot = neg.length * 2, w = new Float32Array(D), g = new Float32Array(D); let b = 0;
    for (let it = 0; it < 200; it++) { g.fill(0); let gb = 0; for (let i = 0; i < n; i++) { const x = X[i]; let s = b; for (let j = 0; j < D; j++) s += x[j] * w[j]; const p = 1 / (1 + Math.exp(-s)), r = (i < P.length ? (p - 1) * g8 : p) / tot; gb += r; for (let j = 0; j < D; j++) g[j] += r * x[j]; } for (let j = 0; j < D; j++) w[j] -= 30 * (g[j] + 2e-4 * w[j]); b -= 9 * gb; }
    return { w: [...w].map(z => Math.round(z * 1e3) / 1e3), b: Math.round(b * 1e3) / 1e3 };
  }
  const puntua = (M, h) => { let s = M.b; for (let j = 0; j < D; j++) s += h[j] * M.w[j]; return 1 / (1 + Math.exp(-s)); };
  // va recibiendo columnas y devuelve true cuando oye el nombre: solo calcula si alguien está hablando
  function atento(M, umbral = .8) { let R = [], piso = null, n = 0, seg = 0, seg2 = 0, calla = 0; return c => { const e = energia(c); piso = piso == null ? e : e < piso ? piso * .7 + e * .3 : piso + Math.min(.03, (e - piso) * .004); R.push(c); c.v = e > piso + 4.5; if (R.length > V) R.shift(); if (calla) { calla--; return false; } if (R.length < V || ++n % 4) return false;
    const h = R.reduce((s, x) => s + (x.v ? 1 : 0), 0); if (h < 6) { seg = seg2 = 0; return false; } const p = puntua(M, huella(R)); atento.p = p; seg = p >= umbral ? seg + 1 : 0; seg2 = p >= .72 ? seg2 + 1 : 0; if (seg >= 2 || seg2 >= 3 || p > .93) { seg = seg2 = 0; calla = 43; return true; } return false; }; }
  return { lee, columna, huella, voz, aprende, puntua, atento, energia, V, lista: () => !!K };
})();

// ---------- cuándo escucha ----------
// cfg.oye: la persona lo encendió. Lo aprendido de su voz (unos números, no el audio) queda en este teléfono: saltolab_masoido
const LLAMA = { m: null, ac: null, st: null, on: false, yendo: false, falla: false,
  modelo: () => LLAMA.m ??= (() => { try { return JSON.parse(localStorage.getItem('saltolab_masoido')); } catch { return null; } })(),
  puede: () => !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== 'undefined' && typeof OIDO === 'object' && OIDO.hay(),
  async red() { if (OREJA.lista()) return; const r = await fetch('./oido.bin'); if (!r.ok) throw new Error(r.status); OREJA.lee(await r.arrayBuffer()); },
  // abre el micrófono y va dando columnas. Devuelve cómo cerrarlo
  async mic(cb) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true }, video: false }); let ac;   // sin cancelar eco: en Android pondría el teléfono en modo llamada y bajaría la música
    const cierra = () => { st.getTracks().forEach(t => t.stop()); ac?.close().catch(() => {}); };
    try { ac = new AudioContext({ sampleRate: 44100 }); await ac.audioWorklet.addModule('./oido-w.js'); const f = ac.createMediaStreamSource(st), w = new AudioWorkletNode(ac, 'oido', { numberOfInputs: 1, numberOfOutputs: 0 }); w.port.onmessage = e => cb(OREJA.columna(e.data)); f.connect(w); if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(ok => setTimeout(ok, 500))]); cierra.ac = ac; } catch (e) { cierra(); throw e; }
    return cierra;
  },
  toca: () => MAS.cfg.on && MAS.cfg.oye && !!LLAMA.modelo() && !document.hidden && !LLAMA.falla && !$('dialog[open]') && !masOcupado() && !document.body.classList.contains('vFull') && !(typeof clEnMarcha === 'function' && clEnMarcha()) && !(window.speechSynthesis?.speaking && !BVOZ.habla),
  async mira() {   // enciende o apaga según lo que pasa en la pantalla
    const q = LLAMA.toca(); if (!q) return LLAMA.suelta(); if (LLAMA.on || LLAMA.yendo) return; LLAMA.yendo = true;
    try { await LLAMA.red(); const oye = OREJA.atento(LLAMA.modelo()); const c = await LLAMA.mic(col => { if (!LLAMA.on || BVOZ.habla) return; if (oye(col)) LLAMA.oyo(); }); if (!LLAMA.toca() || c.ac.state !== 'running') { c(); if (LLAMA.toca()) LLAMA.pide(); } else { LLAMA.st = c; LLAMA.on = true; LLAMA.pinta(); } }
    catch (e) { if (/NotAllowed|NotFound|Security/.test(e?.name)) LLAMA.falla = true; }
    LLAMA.yendo = false;
  },
  pide() { if (LLAMA.esp) return; LLAMA.esp = 1; const f = () => { LLAMA.esp = 0; ['pointerup', 'keydown'].forEach(e => removeEventListener(e, f, true)); setTimeout(LLAMA.mira, 300); }; ['pointerup', 'keydown'].forEach(e => addEventListener(e, f, true)); },   // el navegador pide un toque antes de abrir el audio
  suelta() { if (!LLAMA.on) return; LLAMA.on = false; LLAMA.st?.(); LLAMA.st = null; LLAMA.pinta(); },
  pinta() { const f = $('#masFab'); if (!f) return; let p = f.querySelector('.masOidoP'); if (LLAMA.on && !p) f.insertAdjacentHTML('beforeend', `<i class="masOidoP" aria-hidden="true">${masIco('mic')}</i>`); else if (!LLAMA.on) p?.remove(); f.setAttribute('aria-label', mL(`${MAS_N}, tu guía`, `${MAS_N}, your guide`, `${MAS_N}, seu guia`) + (LLAMA.on ? '. ' + mL('Te escucha si dices su nombre', 'Listening for his name', 'Ouve se você disser o nome dele') : '')); },
  oyo() { LLAMA.suelta(); navigator.vibrate?.(40); masSalta(); setTimeout(() => chaAbre({ llamado: true }), 60); }
};
// ---------- enseñarle la voz: 5 veces «Brinco» y una frase ----------
const LLA_FR = () => mL('Mañana tengo partido, así que hoy entreno suave, tomo mucha agua y me acuesto temprano.', 'I have a game tomorrow, so today I’ll train easy, drink plenty of water and go to bed early.', 'Amanhã tenho jogo, então hoje treino leve, bebo muita água e vou dormir cedo.');
function llaVista() {
  const c = $('#masCue'); let cierra = null, viva = true; const sale = () => { viva = false; cierra?.(); cierra = null; }; MAS.dlg.addEventListener('close', sale, { once: true }); MAS.sale = sale;
  masPon(mL('Enséñame tu voz y te contesto cuando digas mi nombre.', 'Teach me your voice and I’ll answer when you say my name.', 'Ensine sua voz e eu respondo quando você disser meu nome.'), 'saluda');
  const T = [], pasos = 6, pon = (t, s, n) => { $('#llaT').textContent = t; $('#llaS').textContent = s; $('#llaP').innerHTML = [...Array(pasos)].map((_, i) => `<i class="${i < n ? 'ya' : i === n ? 'va' : ''}"></i>`).join(''); };
  c.innerHTML = `<p style="margin:0 0 10px">${masVolver()}</p><div class="llaC"><div id="llaP" aria-hidden="true"></div><p id="llaT" role="status"></p><p id="llaS"></p><div id="llaN"><i></i></div><button type="button" class="mark set" id="llaB">${mL('Empezar', 'Start', 'Começar')}</button></div><p class="mut" style="font-size:13px;margin:14px 2px 0">${mL('Tu voz no se graba ni sale de este teléfono. Solo guardo unos números para reconocer mi nombre.', 'Your voice isn’t recorded and never leaves this phone. I only keep a few numbers to recognize my name.', 'Sua voz não é gravada nem sai deste celular. Só guardo alguns números para reconhecer meu nome.')}</p>`;
  pon(mL('Son 5 veces mi nombre y una frase.', 'It’s my name 5 times and one sentence.', 'São 5 vezes meu nome e uma frase.'), mL('Busca un sitio tranquilo. Tarda medio minuto.', 'Find a quiet place. It takes half a minute.', 'Procure um lugar tranquilo. Leva meio minuto.'), -1);
  $('#masAtras').onclick = () => { sale(); masVe('op'); };
  $('#llaB').onclick = async () => {
    const b = $('#llaB'); b.disabled = true; masCalla(); let R = [], frase = [], fondo = [], fase = 'fondo', piso = 0, ini = -1, quieto = 0, n = 0;
    const pideN = () => pon(T.length ? mL('Otra vez: «Brinco»', 'Again: “Brinco”', 'De novo: «Brinco»') : mL('Di «Brinco»', 'Say “Brinco”', 'Diga «Brinco»'), mL(`${T.length + 1} de 5`, `${T.length + 1} of 5`, `${T.length + 1} de 5`), T.length);
    const fin = async () => { cierra?.(); cierra = null; pon(mL('Aprendiendo…', 'Learning…', 'Aprendendo…'), '', pasos); await new Promise(r => setTimeout(r, 60)); if (!viva) return;
      const M = OREJA.aprende(T, frase, fondo); localStorage.setItem('saltolab_masoido', JSON.stringify(M)); LLAMA.m = M; LLAMA.falla = false; masGuarda({ oye: true }); masVe('op'); masPon(mL('Listo, ya conozco tu voz. Cierra esto, di «Brinco», espera mi señal y pregúntame.', 'Done, I know your voice now. Close this, say “Brinco”, wait for my signal and ask me.', 'Pronto, já conheço sua voz. Feche isto, diga «Brinco», espere meu sinal e pergunte.'), 'feliz'); };
    pon(mL('Un momento de silencio…', 'A moment of silence…', 'Um momento de silêncio…'), '', 0);
    try { await LLAMA.red(); if (!viva) return;
      cierra = await LLAMA.mic(c => { if (!viva || fase === 'fin') return; const e = OREJA.energia(c); $('#llaN i').style.width = Math.max(3, Math.min(100, (e - piso) * 4)) + '%';
        if (fase === 'fondo') { if (++n > 6) fondo.push(c); if (fondo.length >= 50) { piso = fondo.map(OREJA.energia).sort((a, b) => a - b)[25]; fase = 'nombre'; pideN(); } return; }
        if (fase === 'nombre') { R.push(c); const v = e > piso + 9; if (ini < 0) { if (v && OREJA.energia(R.at(-2) ?? c) > piso + 9) { ini = R.length; quieto = 0; } else if (R.length > 60) R.shift(); return; }
          quieto = v ? 0 : quieto + 1; const largo = R.length - ini; if (quieto < 18 && largo < 90) return; const dura = largo - quieto; ini = -1; while (R.length < OREJA.V + 25) R.unshift(fondo[R.length % fondo.length]);
          if (dura < 7 || dura > 55) { R = []; return pon(mL('No te oí bien. Di solo «Brinco»', 'I didn’t catch that. Just say “Brinco”', 'Não ouvi bem. Diga só «Brinco»'), mL('Un poco más cerca del teléfono', 'A little closer to the phone', 'Um pouco mais perto do celular'), T.length); }
          T.push(R.slice(-110)); R = []; navigator.vibrate?.(30); masGesto(masYoEl(), 'toque'); if (T.length < 5) return pideN(); fase = 'frase'; n = 0; pon('«' + LLA_FR() + '»', mL('Ahora lee esto en voz alta', 'Now read this out loud', 'Agora leia isto em voz alta'), 5); return; }
        frase.push(c); if (e > piso + 6) { n++; quieto = 0; } else quieto++; if (n > 90 && quieto > 35 || frase.length > 430) { if (n < 45) { frase = []; n = 0; return; } fase = 'fin'; fin(); } });
      if (cierra.ac.state !== 'running') throw new Error('audio'); if (!viva) sale();
    } catch (e) { sale(); if (!$('#llaT')) return; pon(/NotAllowed|Security/.test(e?.name) ? mL('No tengo permiso para usar el micrófono.', 'I don’t have permission to use the microphone.', 'Não tenho permissão para usar o microfone.') : mL('No pude abrir el micrófono.', 'I couldn’t open the microphone.', 'Não consegui abrir o microfone.'), mL('Actívalo en los ajustes del teléfono o del navegador y vuelve a intentarlo.', 'Turn it on in your phone or browser settings and try again.', 'Ative nas configurações do celular ou do navegador e tente de novo.'), -1); const b2 = $('#llaB'); b2.disabled = false; b2.onclick = () => masVe('oido'); }
  };
}
const llaAjuste = chk => !LLAMA.puede() ? '' : `<h3>${mL('Hablar conmigo', 'Talking to me', 'Falar comigo')}</h3>` + chk('masOOye', MAS.cfg.oye && LLAMA.modelo(), mL('Que responda cuando diga «Brinco»', 'Answer when I say “Brinco”', 'Que responda quando eu disser «Brinco»'), mL('Sin tocarlo, con la app abierta. Verás un micrófono a su lado mientras escucha. Gasta algo más de batería.', 'No tap needed, with the app open. You’ll see a microphone next to him while he listens. Uses a bit more battery.', 'Sem tocar, com o app aberto. Você verá um microfone ao lado dele enquanto ouve. Gasta um pouco mais de bateria.')) + (LLAMA.modelo() ? `<p style="margin:8px 2px 0"><button type="button" class="asisLnk" id="masOVoz">${mL('Volver a enseñarle mi voz', 'Teach him my voice again', 'Ensinar minha voz de novo')}</button> · <button type="button" class="asisLnk" id="masOOlv">${mL('Olvidar mi voz', 'Forget my voice', 'Esquecer minha voz')}</button></p>` : '');
function llaUne() {
  if ($('#masOOye')) $('#masOOye').onchange = e => { if (e.target.checked && !LLAMA.modelo()) return masVe('oido'); LLAMA.falla = false; masGuarda({ oye: e.target.checked }); LLAMA.mira(); };
  if ($('#masOVoz')) $('#masOVoz').onclick = () => masVe('oido'); if ($('#masOOlv')) $('#masOOlv').onclick = () => { localStorage.removeItem('saltolab_masoido'); LLAMA.m = null; masGuarda({ oye: false }); masOpV(true); };
}
if (typeof document !== 'undefined' && typeof MAS === 'object') {
  document.head.append(Object.assign(document.createElement('style'), { textContent: `.masOidoP { position:absolute; right:-2px; top:0; width:22px; height:22px; border-radius:50%; display:grid; place-items:center; background:var(--acc); color:var(--onacc); } .masOidoP .ic { width:13px; height:13px; } .llaC { text-align:center; padding:18px 14px; border-radius:18px; background:var(--raise); border:1px solid var(--line); } #llaP { display:flex; gap:8px; justify-content:center; margin:0 0 16px; } #llaP i { width:10px; height:10px; border-radius:50%; background:var(--line2); } #llaP i.ya { background:var(--acc); } #llaP i.va { background:var(--acc); outline:3px solid color-mix(in srgb, var(--acc) 30%, transparent); } #llaT { margin:0 0 4px; font-size:21px; line-height:1.35; font-weight:600; text-wrap:balance; } #llaS { margin:0 0 14px; color:var(--mut); font-size:14px; min-height:1.4em; } #llaN { height:6px; border-radius:3px; background:var(--line); overflow:hidden; margin:0 auto 16px; max-width:220px; } #llaN i { display:block; height:100%; width:3%; border-radius:3px; background:var(--acc); transition:width .08s linear; }` }));
  setInterval(() => LLAMA.mira(), 1500); document.addEventListener('visibilitychange', () => document.hidden ? LLAMA.suelta() : LLAMA.mira());
}
if (typeof module !== 'undefined') module.exports = OREJA;
