// SOLO VISTA PREVIA: sustituye la llamada a la IA por respuestas de ejemplo escritas a mano para cada caso.
addEventListener('DOMContentLoaded', () => {
  const c = DEMO.caso, dec = x => String(x).replace('.', ',');
  window.auth = () => ({ email: 'demo' });
  let left = 20;
  const R = {
    1: ['Sí, hoy puedes entrenar fuerte. Haz la sesión de fuerza como está en tu plan.', D => ['fuerte', [`Tu salto de hoy (${dec(D.salto_cmj_cm.at(-1).mejor)} cm) está en tu nivel normal: tus piernas están recuperadas.`, 'Dormiste 8 horas y tu bienestar es de 20 de 25, igual que toda la semana.', 'Tu carga de los últimos 7 días es parecida a la de la semana anterior.'], ['Calienta 10–15 minutos y sube el peso poco a poco.', 'Haz los 60 minutos previstos con esfuerzo 7 de 10.', 'Para la serie cuando las repeticiones empiecen a salir más lentas.']]],
    2: ['Hoy no te conviene ir fuerte. Entrena moderado y deja lo intenso para cuando duermas mejor.', D => ['moderado', [`Tu salto de hoy (${dec(D.salto_cmj_cm.at(-1).mejor)} cm) está por debajo de los 44 cm que sueles hacer.`, 'Dormiste 5,5 horas, unas 2 menos que los otros días.', 'Ayer hiciste 90 minutos con esfuerzo 8 de 10, la sesión más dura de estas dos semanas.'], ['Haz la sesión de fuerza en 45 minutos y con esfuerzo 5 de 10.', 'Quita los saltos y los sprints al máximo.', 'Acuéstate antes esta noche: compites en 5 días.', 'Mide el salto mañana al levantarte y vuelve a preguntar.']]],
    3: ['Hoy solo suave. Tiene una lesión activa de tobillo, así que la sesión de fuerza prevista no va completa.', () => ['suave', ['Registraste una lesión leve en el tobillo derecho hace 3 días y sigue activa.', 'Su bienestar bajó a 14 de 25, cuando lo normal en la semana era 19.', 'Su salto está en su nivel, pero eso no significa que el tobillo esté listo.'], ['Cambia los 60 minutos por 20–30 de tren superior y tronco, con esfuerzo 3 de 10.', 'Nada de saltos, carrera ni ejercicios para el tobillo hasta que lo diga quien trata la lesión.', 'Tiene 16 años: si el dolor sigue o aumenta, avisa a su madre, su padre o su tutor.']]] }[c];
  const salto = { 1: ['Tu salto se mantiene estable, en torno a 41 cm durante el último mes.', ['Tus marcas van de 40,5 a 41,6 cm: esa diferencia es variación normal.', 'La de hoy es la más alta del mes, por muy poco.'], ['Repite la medición una vez por semana, a la misma hora.', 'Si buscas subirlo, la sesión de velocidad del plan es la que más ayuda.']],
    2: ['Tu salto estaba estable en 44 cm y hoy bajó unos 2 cm. Un solo día no es una tendencia.', ['Hoy: 41,9 cm. En las últimas semanas: entre 43,5 y 44,6 cm.', 'Coincide con poco sueño y una sesión muy dura ayer, así que lo más probable es cansancio.'], ['Mídelo otra vez mañana, después de dormir bien.', 'Si sigue bajo 3 días seguidos, baja la carga de la semana.']],
    3: ['Su salto se mantiene en torno a 33 cm. Con el tobillo lesionado, no conviene medirlo otra vez por ahora.', ['Todas las marcas del mes están entre 32,5 y 33,6 cm.', 'La de hoy se hizo con la lesión activa y puede no reflejar su nivel.'], ['Espera al alta para volver a medir.', 'Entonces compara con los 33 cm de antes de la lesión.']] }[c];
  const desc = { 1: ['Sí. Duermes unas 8 horas y tu bienestar es alto y estable.', ['Toda la semana entre 7,5 y 8 horas.', 'Energía y ánimo en 4 de 5 cada día.'], ['Mantén el mismo horario, también el fin de semana.']],
    2: ['Anoche no: 5,5 horas es poco para ti. El resto de la semana dormiste bien.', ['Los otros días dormiste más de 7 horas.', 'Hoy tu energía bajó a 3 de 5 y tienes más dolor muscular.'], ['Acuéstate esta noche 1 hora antes de lo normal.', 'Si puedes, una siesta corta de 20–30 minutos hoy.']],
    3: ['Duerme lo suficiente, pero hoy llega con más cansancio y dolor muscular.', ['Duerme cerca de 8 horas; a su edad se recomiendan de 8 a 10.', 'Su dolor muscular está en 2 de 5, donde 5 es sin dolor.'], ['Pregúntale si el tobillo le quita el sueño.', 'Mantén la sesión suave de hoy y revisa el bienestar mañana.']] }[c];
  window.ia = async b => {
    await new Promise(r => setTimeout(r, 1100));
    if (b.mode !== 'entreno') throw new Error('En la vista previa solo responde el entrenador con IA.');
    const q = b.q.toLowerCase(), [n, p, h] = R[1](b.ctx);
    const res = /fuerte|hago|pongo|train|treino|treinar/.test(q) ? { nivel: n, respuesta: R[0], porque: p, hacer: h, falta: '' }
      : /salto|jump/.test(q) ? { nivel: 'no_aplica', respuesta: salto[0], porque: salto[1], hacer: salto[2], falta: '' }
      : /descans|rest/.test(q) ? { nivel: 'no_aplica', respuesta: desc[0], porque: desc[1], hacer: desc[2], falta: '' } : null;
    if (!res) throw new Error('En la vista previa solo responden las preguntas de los botones. La IA de verdad contestará cualquier pregunta cuando se publique.');
    return { res, left: --left };
  };
  const t = { 1: 'Descansada', 2: 'Cansado', 3: 'Entrenador, atleta con lesión' };
  const s = document.createElement('div'); s.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9999;background:#ffd166;color:#1a1400;font:600 13px/1.35 system-ui;padding:7px 10px;text-align:center'; s.setAttribute('translate', 'no');
  s.innerHTML = 'Vista previa con datos inventados y respuestas de ejemplo<br>' + [1, 2, 3].map(i => i === +c ? `<b>● ${t[i]}</b>` : `<a href="?caso=${i}" style="color:#1a1400">${t[i]}</a>`).join(' · ');
  document.body.append(s); document.body.style.paddingTop = '46px';
});
