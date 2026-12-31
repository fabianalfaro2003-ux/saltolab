// ---------- cómo se ve y qué dice cada aviso ----------
// Lo usan la app (app.js, la franja de arriba) y sw.js (la notificación con la app cerrada), para que digan y se vean igual.
// Lo importante (la sesión de hoy, una competencia, un objetivo cumplido) es un cartel con el dato en grande; lo demás es pequeño, con Brinco o, sin mascota, con una ficha de color.
// El servidor manda { tipo, titulo, cuerpo, ir, tag } con el texto en español: aquí se lee y se dice en el idioma de la persona. Lo que no se reconoce sale tal como llegó.
// Lesiones, bienestar y enfermedad salen con las mismas palabras que manda el servidor, sin dibujo que lo delate en la pantalla bloqueada.
const AVI = (() => {
  // k: [icono de la app, color, gesto de Brinco]. En avisos/ están b-<k>.webp (Brinco) y f-<k>.webp (ficha)
  const K = { ses: ['pesa', 'men', 'fuerza'], des: ['luna', 'azu', 'descansa'], plan: ['cal', 'men', 'saluda'], comp: ['trofeo', 'oro', 'trofeo'], meta: ['medalla', 'cie', 'trofeo'], rec: ['campana', 'men', 'recuerda'], nota: ['coment', 'cie', 'piensa'], video: ['video', 'cie', 'saluda'],
    com: ['coment', 'nar', 'saluda'], like: ['corazon', 'nar', 'corazon'], reto: ['rayo', 'nar', 'boxea'], equipo: ['equipo', 'men', 'aplaude'], salud: ['campana', 'gri', 'calma'], app: ['campana', 'men', 'saluda'] };
  const COL = { ses: ['#11664a', '#06201a', '#7fecb4', '#f3f7f5'], des: ['#264a80', '#0b1526', '#a9ceff', '#f3f7fb'], comp: ['#ffda6e', '#f09232', '#5a3500', '#2a1a00'], meta: ['#15506a', '#071a22', '#7fdcf4', '#ffffff'] };
  const SES = { Fuerza: ['Strength', 'Força', 'fuerza'], Velocidad: ['Speed', 'Velocidade', 'corre'], Resistencia: ['Endurance', 'Resistência', 'corre'], 'Pliometría': ['Plyometrics', 'Pliometria', 'salta'], 'Técnica': ['Technique', 'Técnica', 'balon'], Partido: ['Match', 'Jogo', 'balon'], Descanso: ['Rest', 'Descanso', 'descansa'], Otro: ['Training', 'Treino', 'estira'] };
  const GES = ['fuerza', 'corre', 'salta', 'balon', 'estira', 'descansa', 'trofeo'];   // los que tienen dibujo para el cartel del teléfono: avisos/g-<gesto>.webp
  const dias = (d, hoy) => { const h = new Date(hoy); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); };
  const may = s => s ? s[0].toUpperCase() + s.slice(1) : s, limpio = s => String(s ?? '').replace(/\s+/g, ' ').trim(), cita = s => { s = limpio(s).replace(/^«|»$/g, ''); return s ? `«${s}»` : ''; };

  // la vista de un aviso: k clase · g gesto · car si es cartel · t título · c texto · b botón · y en los carteles: sup, dato, uni, det, niv (esfuerzo, de 10) y p (la línea de abajo, dentro de la app)
  function ve(a, lang = 'es', hoy = Date.now()) {
    const L = (es, en, pt) => lang === 'en' ? en : lang === 'pt' ? pt : es, loc = { en: 'en', pt: 'pt-BR' }[lang] ?? 'es', tx = limpio(a.cuerpo), ti = limpio(a.titulo);
    const v = (k, t, c, o) => ({ k, g: K[k][2], ico: K[k][0], car: false, t, c, b: L('Ver', 'View', 'Ver'), ir: a.ir, ...o }); let m;
    if (a.tipo === 'plan') {
      if ((m = /^Tu entrenador cambió la sesión de hoy: (.+?)(?: · (\d+) min)?(?: · esfuerzo (\d+) de 10)?\.$/.exec(tx))) {
        const S = SES[m[1]], n = S ? L(m[1] === 'Otro' ? 'Entrenamiento' : m[1], S[0], S[1]) : m[1], min = +m[2] || 0, e = Math.min(10, +m[3] || 0), p = L('Tu entrenador cambió la sesión.', 'Your coach changed the session.', 'Seu treinador mudou a sessão.'), t = L('Cambió tu sesión de hoy', 'Today’s session changed', 'Sua sessão de hoje mudou');
        if (m[1] === 'Descanso') return v('des', t, L('Hoy toca descanso.', 'Today is a rest day.', 'Hoje é dia de descanso.'), { car: true, sup: L('Hoy toca', 'Today', 'Hoje é dia de'), dato: n, det: L('Recupera para la próxima.', 'Recover for the next one.', 'Recupere para a próxima.'), p, b: L('Ver mi plan', 'View my plan', 'Ver meu plano') });
        const det = [min && `${min} min`, e && L(`Esfuerzo ${e} de 10`, `Effort ${e} of 10`, `Esforço ${e} de 10`)].filter(Boolean);
        return v('ses', t, L('Ahora toca ', 'It’s now ', 'Agora é ') + n + (det.length ? ': ' + det.join(', ').replace(/ (Esfuerzo|Effort|Esforço)/, s => s.toLowerCase()) : '') + '.', { g: S?.[2] ?? 'estira', car: true, sup: L('Hoy toca', 'Today', 'Hoje é dia de'), dato: n, det: det.join(' · '), niv: e, p, b: L('Ver sesión', 'View session', 'Ver sessão') });
      }
      if ((m = /^Tu entrenador te asignó una rutina(?:: (.+?))?\.?$/.exec(tx))) return v('plan', L('Rutina nueva', 'New routine', 'Rotina nova'), m[1] ? L('Tu entrenador te asignó: ', 'Your coach assigned: ', 'Seu treinador passou: ') + m[1] : L('Tu entrenador te asignó una rutina.', 'Your coach assigned you a routine.', 'Seu treinador passou uma rotina.'), { b: L('Ver rutina', 'View routine', 'Ver rotina') });
      return v('plan', L('Tu plan cambió', 'Your plan changed', 'Seu plano mudou'), L('Tu entrenador lo actualizó.', 'Your coach updated it.', 'Seu treinador atualizou.'), { b: L('Ver mi plan', 'View my plan', 'Ver meu plano') });
    }
    if (a.tipo === 'evento' && (m = /^(.+) el (\d\d)\/(\d\d)\/(\d{4})\.$/.exec(tx))) {
      const d = new Date(+m[4], m[3] - 1, +m[2]), n = dias(d, hoy), f = o => new Intl.DateTimeFormat(loc, o).format(d), nom = m[1] === 'Competición' ? L('Competencia', 'Competition', 'Competição') : m[1];
      const fal = n === 0 ? L('Es hoy', 'It’s today', 'É hoje') : n === 1 ? L('Es mañana', 'It’s tomorrow', 'É amanhã') : n > 1 ? L(`Faltan ${n} días`, `${n} days to go`, `Faltam ${n} dias`) : '';
      const cuando = lang === 'en' ? f({ weekday: 'long', month: 'long', day: 'numeric' }) : f({ weekday: 'long' }) + ` ${d.getDate()} de ` + f({ month: 'long' });
      return v('comp', nom, may(cuando) + '.' + (fal ? ` ${fal}.` : ''), { car: true, sup: [f({ weekday: 'long' }), fal].filter(Boolean).join(' · '), dato: String(d.getDate()), uni: f({ month: 'short' }).replace('.', '').toUpperCase(), det: nom, p: L('Tu entrenador la puso en tu calendario.', 'Your coach added it to your calendar.', 'Seu treinador colocou no seu calendário.'), b: L('Ver competencia', 'View competition', 'Ver competição') });
    }
    if (a.tipo === 'nota') return (m = /^Tu entrenador comentó tu vídeo: (.*)$/.exec(tx)) ? v('video', L('Tu entrenador comentó tu vídeo', 'Your coach commented on your video', 'Seu treinador comentou seu vídeo'), cita(m[1]), { g: 'piensa', b: L('Ver comentario', 'View comment', 'Ver comentário') }) : v('nota', L('Nota de tu entrenador', 'Note from your coach', 'Nota do seu treinador'), tx);
    if (a.tipo === 'video' && (m = /^(.+?) te envió un vídeo(?:: (.*)|\.)$/.exec(tx))) return v('video', L(`${m[1]} te envió un vídeo`, `${m[1]} sent you a video`, `${m[1]} enviou um vídeo`), cita(m[2]) || L('Toca para verlo.', 'Tap to watch it.', 'Toque para ver.'), { b: L('Ver vídeo', 'Watch video', 'Ver vídeo') });
    if (['lesion', 'bienestar', 'enfermo'].includes(a.tipo)) return v('salud', ti, tx);
    if (a.tipo === 'registro') {   // un atleta registró algo en su teléfono (todo_al_entrenador.sql): sin cifras ni nombres de tests, por la pantalla bloqueada
      const Q = { 'un salto': ['a jump', 'um salto'], 'un sprint': ['a sprint', 'um sprint'], 'una sesión': ['a session', 'uma sessão'], 'una actividad': ['an activity', 'uma atividade'], 'una medición': ['a measurement', 'uma medição'], 'un test': ['a test', 'um teste'] };
      const b = L('Ver novedades', 'View updates', 'Ver novidades'), c = L('Toca para verlo.', 'Tap to see it.', 'Toque para ver.');
      if ((m = /^(.+) registró (un salto|un sprint|una sesión|una actividad|una medición|un test)\.$/.exec(tx))) return v('equipo', L(`${m[1]} registró ${m[2]}`, `${m[1]} logged ${Q[m[2]][0]}`, `${m[1]} registrou ${Q[m[2]][1]}`), c, { b });
      if ((m = /^(.+) tiene varios registros nuevos\.$/.exec(tx))) return v('equipo', L(`${m[1]} tiene varios registros nuevos`, `${m[1]} has several new entries`, `${m[1]} tem vários registros novos`), c, { b });
      return v('equipo', ti || L('Registro nuevo', 'New entry', 'Registro novo'), tx, { b });
    }
    if (a.tipo === 'equipo' && (m = /^(.+) se unió a tu equipo\.$/.exec(tx))) return v('equipo', L(`${m[1]} se unió a tu equipo`, `${m[1]} joined your team`, `${m[1]} entrou na sua equipe`), L('Ya puedes ver su ficha en Equipo.', 'You can now see their card in Team.', 'Você já pode ver a ficha em Equipe.'), { b: L('Ver equipo', 'View team', 'Ver equipe') });
    if (a.tipo === 'red' || a.tipo === 'like') {
      const com = L('Míralo en Comunidad.', 'See it in Community.', 'Veja em Comunidade.');
      if ((m = /^(.+?) comentó tu foto: (.*)$/.exec(tx))) return v('com', L(`${m[1]} comentó tu foto`, `${m[1]} commented on your photo`, `${m[1]} comentou sua foto`), cita(m[2]) || com, { b: L('Ver comentario', 'View comment', 'Ver comentário') });
      if ((m = /^(.+) empezó a seguirte\.$/.exec(tx))) return v('com', L(`${m[1]} empezó a seguirte`, `${m[1]} started following you`, `${m[1]} começou a seguir você`), com);
      if ((m = /^(.+) quiere seguirte\.$/.exec(tx))) return v('com', L(`${m[1]} quiere seguirte`, `${m[1]} wants to follow you`, `${m[1]} quer seguir você`), L('Acepta o rechaza en Comunidad.', 'Accept or decline in Community.', 'Aceite ou recuse em Comunidade.'));
      if ((m = /^(.+) aceptó tu solicitud\.$/.exec(tx))) return v('com', L(`${m[1]} aceptó tu solicitud`, `${m[1]} accepted your request`, `${m[1]} aceitou seu pedido`), com);
      if ((m = /^(.+) te invitó a un reto\.$/.exec(tx))) return v('reto', L(`${m[1]} te invitó a un reto`, `${m[1]} invited you to a challenge`, `${m[1]} convidou você para um desafio`), L('Míralo en Retos y decide si entras.', 'See it in Challenges and decide.', 'Veja em Desafios e decida.'), { b: L('Ver reto', 'View challenge', 'Ver desafio') });
      if ((m = /^A (.+) le gustó tu (foto|perfil)\.$/.exec(tx))) return v('like', m[2] === 'foto' ? L(`A ${m[1]} le gustó tu foto`, `${m[1]} liked your photo`, `${m[1]} curtiu sua foto`) : L(`A ${m[1]} le gustó tu perfil`, `${m[1]} liked your profile`, `${m[1]} curtiu seu perfil`), com);
    }
    if (a.tipo === 'chat' && (m = /^(.+) te escribió un mensaje\.$/.exec(tx))) return v('com', L(`${m[1]} te escribió`, `${m[1]} messaged you`, `${m[1]} escreveu para você`), L('Toca para leer el mensaje.', 'Tap to read the message.', 'Toque para ler a mensagem.'), { b: L('Leer', 'Read', 'Ler') });   // nunca trae el texto: se ve con la pantalla bloqueada
    if (a.tipo === 'denuncia') return v('app', L('Te llegó una denuncia de Comunidad', 'You got a Community report', 'Chegou uma denúncia da Comunidade'), L('Toca para revisarla.', 'Tap to review it.', 'Toque para revisar.'), { b: L('Ver', 'View', 'Ver') });
    if (a.tipo === 'opinion') return v('com', L('Te llegó una opinión', 'You got new feedback', 'Chegou uma opinião'), L('Toca para leerla.', 'Tap to read it.', 'Toque para ler.'), { b: L('Leer', 'Read', 'Ler') });
    if (a.tipo === 'diario') return v('rec', L('Para hoy', 'For today', 'Para hoje'), tx, { b: L('Abrir', 'Open', 'Abrir') });
    if (a.tipo === 'mascota') return v('rec', titRec(a, lang), tx, { b: L('Abrir', 'Open', 'Abrir') });
    return v('app', ti || 'Ímpetu', tx);
  }
  // el título de un recordatorio sale de su etiqueta (mascota.js, masRecs): «rec:ses:2027-01-04»
  function titRec(a, lang = 'es') {
    const L = (es, en, pt) => lang === 'en' ? en : lang === 'pt' ? pt : es, q = /^(?:rec:)?([a-z]+)/.exec(a.tag ?? '')?.[1];
    if (q === 'ses') return a.ir === 'clase' ? L('Hoy hay clase', 'Class today', 'Hoje tem aula') : L('¿Entrenamos?', 'Shall we train?', 'Vamos treinar?');
    return { reg: L('¿Cómo te fue hoy?', 'How did it go today?', 'Como foi hoje?'), dormir: L('A descansar', 'Time to rest', 'Hora de descansar'), dia: L('Para hoy', 'For today', 'Para hoje'), comp: L('Mañana compites', 'You compete tomorrow', 'Amanhã você compete'), test: L('¿Medimos tu salto?', 'Shall we measure your jump?', 'Vamos medir seu salto?') }[q] ?? L('Recordatorio', 'Reminder', 'Lembrete');
  }
  // un objetivo o reto cumplido: solo sale dentro de la app
  const meta = (tit, d) => ({ k: 'meta', g: 'trofeo', ico: 'medalla', car: true, t: tit, c: '', sup: tit, dato: d.dato, uni: d.uni, det: d.det, p: d.p, b: d.b, ir: 'prog' });
  // varios juntos: uno solo con los títulos
  const junta = (V, lang = 'es') => ({ t: lang === 'en' ? `${V.length} new notices` : lang === 'pt' ? `${V.length} avisos novos` : `${V.length} avisos nuevos`, c: V.slice().reverse().sort((p, q) => q.car - p.car).slice(0, 4).map(x => x.t).join('\n') + (V.length > 4 ? `\n+${V.length - 4}` : '') });

  // el cartel del teléfono, 1024 × 512. x es el contexto de un canvas; fig, el dibujo de Brinco ya cargado o null (sin mascota o sin internet: sigue diciendo lo mismo)
  function pinta(x, v, fig) {
    const W = 1024, H = 512, C = COL[v.k] ?? COL.ses, F = '"Space Grotesk", system-ui, sans-serif', g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const an = fig ? 590 : 900, barra = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill(); };
    x.save(); x.globalAlpha = v.k === 'comp' ? .12 : .1; x.fillStyle = C[2]; [[610, 250], [698, 110], [786, 64], [874, 110], [962, 250]].forEach(([X, Y]) => barra(X, Y, 52, 200, 26)); x.restore();   // el logo, de fondo
    if (fig) { const e = Math.min(470 / fig.height, 392 / fig.width), h = e * fig.height, w = e * fig.width; x.drawImage(fig, Math.min(815 - w / 2, 1006 - w), H - h + 4, w, h); }
    const cabe = (t, w, px, min, peso) => { do { x.font = `${peso} ${px}px ${F}`; if (x.measureText(t).width <= w) return px; px -= 2; } while (px > min); return min; };
    const corta = (t, w) => { if (x.measureText(t).width <= w) return t; while (t.length > 1 && x.measureText(t + '…').width > w) t = t.slice(0, -1); return t.trimEnd() + '…'; };
    const parte = (t, w, px) => { x.font = `700 ${px}px ${F}`; const R = ['']; for (const p of t.split(' ')) { const s = (R.at(-1) + ' ' + p).trim(); if (x.measureText(s).width <= w || !R.at(-1)) R[R.length - 1] = s; else R.push(p); } return R; };
    x.textBaseline = 'alphabetic'; x.fillStyle = C[2]; const s = v.sup.toUpperCase(); cabe(s, an, 38, 24, 600); x.fillText(corta(s, an), 56, 92);
    x.fillStyle = C[3];
    if (v.uni) {   // un número grande y, debajo, de qué es
      const px = cabe(v.dato, 330, 232, 90, 700); x.fillText(v.dato, 48, 290); const w = x.measureText(v.dato).width; x.font = `700 84px ${F}`; x.fillText(v.uni, 48 + w + 26, 290);
      let q = 58, R = parte(v.det, an, q); while (R.length > 2 && q > 40) R = parte(v.det, an, q -= 3); if (R.length > 2) R = [R[0], corta(R.slice(1).join(' '), an)];
      R.forEach((r, i) => x.fillText(corta(r, an), 56, (R.length > 1 ? 372 : 392) + i * (q + 10)));
    } else {
      const px = cabe(v.dato, an, 168, 56, 700); x.fillText(corta(v.dato, an), 52, 262); x.font = `600 44px ${F}`; cabe(v.det || ' ', an, 44, 28, 600); if (v.det) x.fillText(corta(v.det, an), 56, 350);
      if (v.niv) for (let i = 0; i < 10; i++) { x.fillStyle = C[2]; x.globalAlpha = i < v.niv ? 1 : .22; barra(56 + i * 54, 400, 42, 22, 11); } x.globalAlpha = 1;
    }
  }
  return { ve, meta, junta, titRec, pinta, K, COL, GES };
})();
if (typeof module !== 'undefined') module.exports = AVI;
