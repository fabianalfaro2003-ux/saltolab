// ---------- Suplementación con evidencia: qué tomar, cuánto según el peso y cuándo (días de entreno, descanso y competición) ----------
// Usa utilidades de app.js ($, $$, esc, db, athlete, perf, persist, refresh, fx, dayKey, setMode, TOOLS, toolOpen, nTarget, nSum, nFoods, LOC),
// de salud.js (salUlt, salVigente, salAbre) y, si existen, de gym.js (gymSt, GYM_DIAS) para saber qué días hay gimnasio.
// Fuentes: consenso del COI (Maughan y cols. 2018); AIS Sports Supplement Framework (grupos A, B, C y D);
// ISSN: Kreider 2017 y Antonio 2021 (creatina), Jäger 2017 (proteína), Guest 2021 (cafeína), Trexler 2015 (beta-alanina), Grgic 2021 (bicarbonato);
// Jones y cols. 2018 (nitratos); Thomas, Erdman y Burke 2016 (ACSM, carbohidratos y líquidos); Shaw y cols. 2017 (gelatina y vitamina C);
// Philpott y cols. 2019 (omega-3); Howatson y cols. 2010 y Bowtell y cols. 2011 (cereza ácida); Owens y cols. 2018 (vitamina D); Sim y cols. 2019 (hierro).
// Seguridad: sin dosis para menores de 18 años, sin edad o sin peso en el perfil, sin cuestionario de salud vigente o con «consultar a un médico».
// Es orientación general, no una prescripción. No se guardan datos en el servidor: las preferencias se quedan en este teléfono (saltolab_supl).

const SUP_KEY = 'saltolab_supl';
const SUP = { dia: null, a: null };
const SUP_NIV = { A: ['Evidencia fuerte', 'a'], B: ['En estudio', 'b'], C: ['Sin beneficio claro', 'c'], D: ['Prohibido o de alto riesgo', 'd'], M: ['Solo con análisis', 'm'] };
const SUP_TIPO = { E: 'Entreno', D: 'Descanso', C: 'Competición' };
const SUP_DN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const SUP_DNL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const SUP_ORD = ['pro', 'cre', 'caf', 'bal', 'bic', 'nit', 'cho', 'ele', 'col', 'om3', 'cer'];
const SUP_NOM = { pro: 'Proteína', cre: 'Creatina', caf: 'Cafeína', bal: 'Beta-alanina', bic: 'Bicarbonato', nit: 'Nitratos (remolacha)', cho: 'Bebidas y geles', ele: 'Electrolitos', col: 'Colágeno', om3: 'Omega-3', cer: 'Cereza ácida' };

// fotos reales de Wikimedia Commons (se cargan solo con conexión), con su autor y licencia
const SUP_FOTO = {
  pro: ['c/c2', 'Protein_shake.jpg', 'Sandstein', 'CC BY 3.0', 'Batido de proteína recién preparado'],
  cre: ['5/58', 'Creatine_monohydrate_powder.jpg', 'Awkwafaba', 'CC BY-SA 4.0', 'Creatina monohidrato en polvo'],
  caf: ['4/41', 'Espresso_BW_1.jpg', 'Berthold Werner', 'Dominio público', 'Taza de café espresso'],
  bal: ['2/21', 'Beta-alaniini_kristallid_polariseeritud_valguses.jpg', 'Janeklass', 'CC BY 4.0', 'Cristales de beta-alanina vistos al microscopio con luz polarizada'],
  bic: ['8/81', 'Sodium_bicarbonate.jpg', 'Thavox', 'Dominio público', 'Bicarbonato de sodio en polvo'],
  nit: ['7/79', 'Beetroot_juice_homemade.jpg', 'Dhivya Bharathi Official', 'CC BY-SA 4.0', 'Vaso de jugo de remolacha casero'],
  cho: ['d/d5', 'Energy_-_Starting_Line_-_2011_Eugene_Marathon.jpg', 'ex_magician', 'CC BY 2.0', 'Corredor con geles en el cinturón en la salida de un maratón'],
  ele: ['a/a9', 'Effervescent_tablet_of_vitamin_C_in_glass.jpg', 'Shixart1985', 'CC BY 2.0', 'Tableta efervescente disolviéndose en un vaso de agua'],
  om3: ['2/2c', 'Omega_3_Fish_oil_softgel_capsules.jpg', 'Gpkp', 'CC BY-SA 4.0', 'Cápsulas blandas de aceite de pescado (omega-3)'],
  cer: ['c/c5', 'Rosales_-_Prunus_cerasus_4.jpg', 'DenesFeri', 'CC BY-SA 4.0', 'Cerezas ácidas en el árbol'],
  fe: ['6/63', 'Ferromia.jpg', 'Hanabishi', 'CC0', 'Tabletas de hierro en su blíster'] };
// sin foto real libre: imagen hecha con IA (Gemini) en suplementos/<k>.webp, marcada como generada
const SUP_GEN = { col: 'Gelatina disuelta en agua con una naranja', aa: 'Bote de aminoácidos en polvo con un medidor y cápsulas', vitd: 'Cápsulas blandas de vitamina D y un frasco' };
function supFoto(k) {
  const f = SUP_FOTO[k];
  if (!f && SUP_GEN[k]) return `<figure class="supFoto"><img src="suplementos/${k}.webp" alt="${esc(typeof T === 'function' ? T(SUP_GEN[k]) : SUP_GEN[k])}" width="800" height="600" loading="lazy" decoding="async">`
    + `<figcaption><span>Imagen generada con IA (Gemini), no es una foto real.</span></figcaption></figure>`;
  if (!f) return '';
  const [d, n, au, lic, al] = f, tr = x => typeof T === 'function' ? T(x) : x;
  return `<figure class="supFoto"><img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/${d}/${n}/500px-${n}" alt="${esc(tr(al))}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
    + `<figcaption><span>${esc(al)}</span>. <span>Foto:</span> <a translate="no" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(n)}" target="_blank" rel="noopener">${esc(au)}</a>, <span>${esc(lic)}</span>, <span translate="no">Wikimedia Commons</span>.</figcaption></figure>`;
}

const supPrefs = () => { try { return JSON.parse(localStorage.getItem(SUP_KEY) || '{}') || {}; } catch { return {}; } };
const supP = id => { const P = supPrefs(), p = P[id] || {}; return { usa: { pro: 1, cre: 1 }, hora: '17:00', ...p, usa: { pro: 1, cre: 1, ...(p.usa || {}) } }; };
const supGuarda = (id, cambio) => { const P = supPrefs(); P[id] = { ...(P[id] || {}), ...cambio }; try { localStorage.setItem(SUP_KEY, JSON.stringify(P)); } catch {} };
const supIco = (ic, cl = '') => `<svg class="ic t${cl ? ' ' + cl : ''}" aria-hidden="true"><use href="#i-${ic}"/></svg>`;
const supNiv = k => `<span class="supNiv ${SUP_NIV[k][1]}">${SUP_NIV[k][0]}</span>`;
const supT = x => typeof T === 'function' ? T(x) : x;   // para atributos armados con dos partes
const supR = (x, paso) => Math.round(x / paso) * paso;
// edad en años: de la fecha de nacimiento si la hay; si no, la edad escrita en el perfil
function supEdad(a) {
  if (a?.birth && isFinite(Date.parse(a.birth))) return (Date.now() - Date.parse(a.birth + 'T12:00')) / (365.25 * 864e5);
  return a?.age > 0 ? +a.age : null;
}
// días de la semana (lunes = 0): lo que eligió la persona; si no, los días de su rutina de gimnasio; si no, lunes, miércoles y viernes
function supDias(a) {
  const p = supP(a.id);
  if (Array.isArray(p.dias) && p.dias.length === 7) return { d: p.dias.map(t => SUP_TIPO[t] ? t : 'D'), de: 'yo' };
  try { const o = typeof gymSt === 'function' && typeof GYM_DIAS === 'object' ? gymSt().o : null, gd = o && GYM_DIAS[o.dias];
    if (gd) return { d: [...Array(7)].map((_, i) => gd.includes(i) ? 'E' : 'D'), de: 'gym' }; } catch {}
  return { d: ['E', 'D', 'E', 'D', 'E', 'D', 'D'], de: 'base' };
}
const supHoyIdx = () => (new Date().getDay() + 6) % 7;
const supMin = h => { const m = /^(\d{1,2}):(\d{2})$/.exec(h || ''); return m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : 17 * 60; };
const supHora = m => { const d = new Date(2000, 0, 1, 0, 0); d.setMinutes(((Math.round(m / 5) * 5) % 1440 + 1440) % 1440); return d.toLocaleTimeString(typeof LOC === 'string' ? LOC : undefined, { hour: 'numeric', minute: '2-digit' }); };
const supDur = () => { try { const o = typeof gymSt === 'function' ? gymSt().o : null; return o?.min >= 30 ? +o.min : 90; } catch { return 90; } };

// dosis por kilo de peso, con la fórmula a la vista
function supDosis(a) {
  const kg = a.kg, T = typeof nTarget === 'function' ? nTarget(a) : { prot: kg * 1.8 }, prot = T.prot;
  const comida = 0.3 * kg, nCom = Math.min(6, Math.max(3, Math.round(prot / comida)));
  const balD = Math.min(6.4, Math.max(3.2, 0.065 * kg)), balN = Math.ceil(balD / 1.6 - 1e-9);
  return {
    kg, prot, protKg: prot / kg, comida, nCom,
    creCarga: 0.3 * kg, creToma: 0.3 * kg / 4, creMant: Math.min(5, Math.max(3, supR(0.03 * kg, 0.5))),
    cafBaja: Math.min(supR(3 * kg, 10), 200),   // de una vez, hasta 200 mg (EFSA 2015)
    balD, balN, balToma: balD / balN,
    bic: supR(0.3 * kg, 0.5), bicMin: supR(0.2 * kg, 0.5), bicSodio: 0.3 * kg * 0.274, bicDia: supR(0.4 * kg, 0.5), bicDiaToma: supR(0.4 * kg / 3, 0.5),
    choPre1: Math.round(kg), choPre4: Math.round(4 * kg), choCarga1: supR(10 * kg, 10), choCarga2: supR(12 * kg, 10), choRec: Math.round(1.1 * kg) };
}
// cuántos días van de la carga de creatina (1 a 7) o null si no hay carga en curso
function supCarga(p, dd = 0) {   // dd: días desde hoy (el día de la semana que se mira)
  if (!p.carga) return null;
  const n = Math.floor((Date.parse(dayKey(Date.now()) + 'T12:00') - Date.parse(p.carga + 'T12:00')) / 864e5) + 1 + dd;
  return n >= 1 && n <= 7 ? n : null;
}

// plan de un día: [minutos o null, icono, título, texto] ordenado por la hora
function supPlanDia(a, t, p, D, dd) {
  const h = supMin(p.hora), dur = supDur(), u = p.usa, I = [], ent = t !== 'D', carga = supCarga(p, dd), post = h + dur + 30;
  if (ent && u.nit && t === 'C') I.push([h - 150, 'matraz', 'Nitratos', `<span>Unos 400 mg de nitrato (5–9 mmol), por ejemplo un «shot» concentrado de remolacha, 2–3 h antes.</span>`]);
  if (ent && u.bic && t === 'C') I.push([h - 150, 'matraz', 'Bicarbonato', `<b>${fx(D.bic, 1, 'g')}</b> <span>(0,3 g/kg) con una comida rica en carbohidratos, entre 1 y 3 h antes. Solo si ya lo probaste en un entrenamiento.</span>`]);
  if (ent && u.caf) I.push([h - 60, 'rayo', 'Cafeína', `<b>${fx(D.cafBaja, 0, 'mg')}</b> <span>unos 60 min antes.</span> ${t === 'E' ? '<span>En entrenamientos, solo en las sesiones más importantes.</span>' : ''}${h >= 14 * 60 ? ' <span>La sesión es tarde para la cafeína: puede quitarte el sueño, mejor poca o nada.</span>' : ''}`]);
  if (ent && u.cho && t === 'C') I.push([h - 180, 'nutri', 'Comida antes de competir', `<b>${fx(D.choPre1, 0)}–${fx(D.choPre4, 0, 'g')}</b> <span>de carbohidratos (1–4 g/kg) entre 1 y 4 h antes: cuanto más cerca de la prueba, menos cantidad. Arroz, pasta, arepa, pan o fruta, con poca grasa y poca fibra.</span>`]);
  if (ent && u.col) I.push([h - 45, 'matraz', 'Colágeno', `<span>15 g de gelatina o colágeno con unos 50 mg de vitamina C (medio vaso de jugo de naranja), 30–60 min antes de la sesión.</span>`]);
  if (ent && dur > 60) { const hs = dur / 60, alto = dur > 150;
    I.push([h + 30, 'reloj', 'Durante la sesión', u.cho ? `<b>${alto ? '60–90' : '30–60'} g</b> <span>de carbohidratos por hora:</span> <b>${fx(supR(hs * (alto ? 60 : 30), 5), 0)}–${fx(supR(hs * (alto ? 90 : 60), 5), 0, 'g')}</b> <span>en toda la sesión (una bebida deportiva de 500 ml trae unos 30 g; un gel, unos 25 g).</span>${alto ? ' <span>Por encima de 60 g por hora, con mezcla de glucosa y fructosa.</span>' : ''}${u.ele ? ' <span>Con 460–690 mg de sodio por litro de bebida si sudas mucho o hace calor.</span>' : ''}`
      : `<span>Agua. Como dura más de 1 h, 30–60 g de carbohidratos por hora (bebida deportiva, banano o bocadillo).</span>${u.ele ? ' <span>Con 460–690 mg de sodio por litro de bebida si sudas mucho o hace calor.</span>' : ''}`]); }
  if (ent && u.ele) I.push([post - 1, 'reloj', 'Rehidratarte', `<span>Pésate antes y después: por cada kilo que pierdas, bebe</span> <b>1,5 L</b> <span>en las horas siguientes, con algo de sal en la comida o una bebida con sales.</span>`]);
  if (ent && u.pro) I.push([post, 'pesa', 'Después de entrenar', `<b>${fx(D.comida, 0, 'g')}</b> <span>de proteína (0,3 g/kg) en las 2 h siguientes, mejor con comida.</span>${post > 21 * 60 ? ' <span>Al ser tarde, esta comida cuenta también como la proteína antes de dormir.</span>' : ''}`]);
  if (u.cre) {
    if (carga) I.push([null, 'matraz', 'Creatina: carga', `<span>Día</span> <b>${carga}</b> <span>de 7:</span> <b>4 × ${fx(D.creToma, 1, 'g')}</b> <span>${ent ? 'repartidos en desayuno, almuerzo, cena y después de entrenar.' : 'repartidos en desayuno, almuerzo, merienda y cena.'}</span>`]);
    else I.push(ent ? [post + 1, 'matraz', 'Creatina', `<b>${fx(D.creMant, 1, 'g')}</b> <span>con la comida de después de entrenar.</span>`]
      : [8 * 60, 'matraz', 'Creatina', `<b>${fx(D.creMant, 1, 'g')}</b> <span>con el desayuno o con cualquier comida. Los días de descanso también se toma.</span>`]);
  }
  if (u.pro) I.push([null, 'nutri', 'Proteína en el día', `<b>${D.nCom} × ${fx(D.comida, 0, 'g')}</b> <span>en comidas cada 3–4 h, hasta unos</span> <b>${fx(D.prot, 0, 'g')}</b> <span>en el día.</span>`]);
  if (u.om3) I.push([null, 'corazon', 'Omega-3', `<span>1 g de EPA + DHA con una comida (mira la etiqueta: no es lo mismo que el total de aceite de pescado).</span>`]);
  if (u.cer && t === 'C') I.push([null, 'matraz', 'Cereza ácida', `<span>30 ml de concentrado (o unos 240 ml de jugo) 2 veces al día, desde 4–5 días antes hasta 2–3 días después de competir.</span>`]);
  if (u.bal) I.push([null, 'matraz', 'Beta-alanina', `<b>${D.balN} × ${fx(D.balToma, 1, 'g')}</b> <span>con las comidas (cada 3–4 h), también los días de descanso.</span>`]);
  if (u.pro && (!ent || post <= 21 * 60)) I.push([22 * 60, 'luna', 'Antes de dormir', `<span>30–40 g de proteína de digestión lenta: yogur griego, leche, kumis, cuajada o queso.</span>`]);
  return I.sort((x, y) => (x[0] ?? 1e9) - (y[0] ?? 1e9));
}

// fichas de cada suplemento: [id, nivel, nombre, dosis, cuándo, para qué, cuidado, fuente]
function supFichas(D, p) {
  const fo = (f, r) => `<span class="supFo" translate="no">${f} = <b>${r}</b></span>`;
  return [
    ['pro', 'A', 'Proteína (comida o en polvo)',
      `<p>${fo(`${fx(D.protKg, 1)} g × ${fx(D.kg, 0)} kg`, fx(D.prot, 0, 'g'))} <span>al día, el mismo objetivo de Nutrición (rango de la ISSN: 1,4–2,0 g/kg; hasta 2,2 g/kg si estás bajando grasa).</span></p>
       <p>${fo(`${fx(0.3, 1)} g × ${fx(D.kg, 0)} kg`, fx(D.comida, 0, 'g'))} <span>por comida (0,25–0,4 g/kg), en</span> <b>${D.nCom}</b> <span>comidas cada 3–4 h. Con 20–40 g de proteína de buena calidad ya llegas a los 2–3 g de leucina que activan el músculo.</span></p>`,
      '<span>Todos los días. Lo que cuenta es el total del día: la hora exacta importa poco. Una toma después de entrenar y otra en la cena son una forma fácil de llegar.</span>',
      '<span>Recuperar y ganar músculo. El polvo no es mejor que la comida: úsalo solo si con la comida no llegas.</span>',
      '<span>Una medida de whey (30 g) aporta unos 23 g de proteína. Si tienes una enfermedad del riñón, consulta antes.</span>',
      'ISSN, Jäger 2017; Morton 2018'],
    ['cre', 'A', 'Creatina monohidrato',
      `<p><b>Sin carga:</b> ${fo(`≈${fx(0.03, 2)} g × ${fx(D.kg, 0)} kg`, fx(D.creMant, 1, 'g'))} <span>al día (3–5 g). El músculo se llena en unas 4 semanas.</span></p>
       <p><b>Con carga:</b> ${fo(`${fx(0.3, 1)} g × ${fx(D.kg, 0)} kg`, fx(D.creCarga, 0, 'g'))} <span>al día durante 5–7 días, en 4 tomas de</span> <b>${fx(D.creToma, 1, 'g')}</b><span>; después, la dosis de mantenimiento.</span></p>`,
      '<span>Todos los días, también los de descanso: lo que cuenta es tomarla seguido. En días de entreno, mejor con la comida de después; en descanso, con cualquier comida.</span>',
      '<span>Esfuerzos cortos e intensos que se repiten (sprints, saltos, pesas): más fuerza con el entrenamiento. En el tamaño del músculo la ayuda es muy pequeña.</span>',
      '<span>Puede subir 1–2 kg de peso por agua dentro del músculo. Tomas grandes de una vez pueden dar molestias de estómago: repártelas. Es segura en adultos sanos; si tienes una enfermedad del riñón o tomas medicamentos, consulta antes. En embarazo no hay estudios que confirmen que es segura: no la tomes sin tu médico.</span>',
      'ISSN, Kreider 2017; Antonio 2025; Burke 2023; COI 2018'],
    ['caf', 'A', 'Cafeína',
      `<p>${3 * D.kg > 200 ? `<b>${fx(D.cafBaja, 0, 'mg')}</b>` : fo(`3 mg × ${fx(D.kg, 0)} kg`, fx(D.cafBaja, 0, 'mg'))} <span>de una vez, y nunca más de 200 mg. A mucha gente le basta con 2 mg/kg. En todo el día, contando el café, no pases de 400 mg.</span></p>
       <p class="mut"><span>Una taza grande de café filtrado (240 ml) tiene unos 95 mg, pero varía mucho de un café a otro.</span></p>`,
      '<span>Unos 60 min antes de competir o de una sesión clave. Los días de descanso no hace falta.</span>',
      '<span>Resistencia, deportes de equipo y esfuerzos intensos: cansa menos y mejora la concentración.</span>',
      '<span>Puede dar nervios, temblor, palpitaciones y dormir peor: un café, al menos 9 h antes de dormir; una dosis de 200 mg, unas 13 h. Si tienes problemas de corazón, tensión alta o ansiedad, consulta antes. En embarazo o lactancia, no la uses para rendir: el máximo del día es 200 mg contando el café. Nada de bebidas energizantes ni preentrenos: a veces traen estimulantes prohibidos.</span>',
      'ISSN, Guest 2021; EFSA 2015; Gardiner 2023'],
    ['bal', 'A', 'Beta-alanina',
      `<p>${fo(`${fx(0.065, 3)} g × ${fx(D.kg, 0)} kg`, fx(D.balD, 1, 'g'))} <span>al día (entre 3,2 y 6,4 g), en</span> <b>${D.balN}</b> <span>tomas de</span> <b>${fx(D.balToma, 1, 'g')}</b> <span>(máximo 1,6 g por toma).</span></p>`,
      '<span>Todos los días durante al menos 4 semanas (mejor 10–12), con las comidas. No sirve tomarla solo antes de entrenar.</span>',
      '<span>Esfuerzos muy intensos de 30 s a 10 min (por ejemplo, 400–1500 m, remo, combates).</span>',
      '<span>Puede dar hormigueo en la piel unos minutos: no es peligroso y baja con tomas más pequeñas.</span>',
      'ISSN, Trexler 2015; COI 2018'],
    ['bic', 'A', 'Bicarbonato de sodio',
      `<p>${fo(`${fx(0.3, 1)} g × ${fx(D.kg, 0)} kg`, fx(D.bic, 1, 'g'))} <span>(mínimo 0,2 g/kg:</span> <b>${fx(D.bicMin, 1, 'g')}</b><span>). Más no ayuda más.</span></p>
       <p><span>O, para no tomarlo el día de la prueba: 0,4 g/kg al día</span> (<b>${fx(D.bicDia, 1, 'g')}</b>) <span>en 3 comidas durante los 3–7 días antes.</span></p>`,
      '<span>Solo en competiciones o pruebas clave: 1–3 h antes, con una comida rica en carbohidratos para molestar menos al estómago.</span>',
      '<span>Esfuerzos muy intensos de 30 s a 12 min: carreras de 400–1500 m, natación, remo, ciclismo en pista y deportes de combate.</span>',
      `<span>Suele dar hinchazón, náuseas o diarrea: pruébalo antes en un entrenamiento, nunca por primera vez en una competición. Esa dosis lleva unos</span> <b>${fx(D.bicSodio, 1, 'g')}</b> <span>de sodio: si tienes la tensión alta o una enfermedad del riñón, no lo tomes.</span>`,
      'ISSN, Grgic 2021; COI 2018'],
    ['nit', 'A', 'Nitratos (jugo de remolacha)',
      '<p><span>310–560 mg de nitrato (5–9 mmol), no depende del peso. Un «shot» concentrado de remolacha suele traer unos 400 mg; el jugo casero varía mucho. También hay nitratos en la espinaca, la acelga, la rúgula y el apio.</span></p>',
      '<span>2–3 h antes de competir. Si se toma a diario durante los 3–7 días antes, el efecto es mayor.</span>',
      '<span>Resistencia y esfuerzos intermitentes. En deportistas muy entrenados el efecto es menor.</span>',
      '<span>La orina y las heces pueden salir rosadas: no es peligroso. No uses enjuague bucal antibacteriano esos días: quita las bacterias de la boca que lo activan.</span>',
      'Jones 2018; COI 2018'],
    ['cho', 'A', 'Bebidas deportivas, geles y barras',
      `<p><b>Durante:</b> <span>30–60 g de carbohidratos por hora en esfuerzos de más de 1 h; hasta 90 g por hora en los de más de 2,5 h (mezcla de glucosa y fructosa). No depende del peso.</span></p>
       <p><b>Antes de competir:</b> ${fo(`1–4 g × ${fx(D.kg, 0)} kg`, `${fx(D.choPre1, 0)}–${fx(D.choPre4, 0, 'g')}`)} <span>de carbohidratos 1–4 h antes.</span></p>
       <p><b>Carga de carbohidratos:</b> ${fo(`10–12 g × ${fx(D.kg, 0)} kg`, `${fx(D.choCarga1, 0)}–${fx(D.choCarga2, 0, 'g')}`)} <span>al día durante las 36–48 h antes, solo para pruebas de más de 90 min (maratón, ciclismo de ruta, triatlón).</span></p>
       <p><b>Recuperar rápido:</b> ${fo(`${fx(1.1, 1)} g × ${fx(D.kg, 0)} kg`, fx(D.choRec, 0, 'g'))} <span>de carbohidratos por hora durante las primeras 4 h, solo si vuelves a entrenar o competir en menos de 8 h.</span></p>`,
      '<span>Durante los entrenamientos y partidos largos. En sesiones de menos de 1 h basta con agua. Un banano, bocadillo o panela también sirven.</span>', '<span>Rendir hasta el final y recuperarse mejor.</span>',
      '<span>Pruébalos en el entrenamiento para que el estómago se acostumbre. Fuera del deporte, las bebidas azucaradas no hacen falta.</span>', 'ACSM, Thomas 2016; COI 2018; AIS (grupo A)'],
    ['ele', 'A', 'Electrolitos (sales con sodio)',
      '<p><span>460–690 mg de sodio por litro de bebida (20–30 mmol/l) durante sesiones de más de 1 h, con calor o si sudas mucho (manchas blancas de sal en la ropa). Después, por cada kilo de peso perdido, 1,5 L de líquido con algo de sal. La herramienta Tasa de sudoración calcula cuánto pierdes por hora.</span></p>',
      '<span>Durante y después de sesiones largas o con calor. Los días de descanso, la sal de la comida es suficiente.</span>',
      '<span>Reponer el sudor, beber mejor y evitar mareos. Los calambres tienen muchas causas: la sal no siempre los quita.</span>',
      '<span>No bebas de más: subir de peso durante el ejercicio es señal de exceso de agua, que puede ser peligroso. Si tienes la tensión alta o una enfermedad del riñón, consulta antes.</span>',
      'ACSM, Thomas 2016; McDermott 2017; AIS (grupo A)'],
    ['col', 'B', 'Colágeno o gelatina con vitamina C',
      '<p><span>15 g de gelatina o de colágeno hidrolizado con unos 50 mg de vitamina C (medio vaso de jugo de naranja o una guayaba). No depende del peso.</span></p>',
      '<span>30–60 min antes de los ejercicios que cargan tendones y ligamentos (saltos, fuerza, ejercicios de rehabilitación). Los días de descanso no hace falta.</span>',
      '<span>Junto con entrenamiento de fuerza durante 8 semanas o más podría ayudar a los tendones y un poco a la fuerza. No quita las agujetas ni mejora el rendimiento por sí solo.</span>',
      '<span>Una revisión de 19 estudios (Bischof 2024) lo ve útil, pero con certeza baja. Elige productos sin azúcar añadido. Una gelatina de caja tiene mucho azúcar: mejor la gelatina sin sabor.</span>',
      'Bischof 2024; Shaw 2017; AIS (grupo B)'],
    ['om3', 'B', 'Omega-3 (aceite de pescado)',
      '<p><span>Hasta 1 g de EPA + DHA al día; más, solo si te lo indica un médico. Primero la comida: pescado azul (sardina, atún, salmón o trucha) 2 veces por semana. Mira la etiqueta: 1 g de aceite de pescado suele traer solo unos 0,3 g de EPA + DHA.</span></p>',
      '<span>Todos los días, con una comida que tenga grasa, durante varias semanas.</span>',
      '<span>Podría ayudar a la recuperación, al dolor muscular y a la salud del cerebro tras golpes, pero los resultados no son claros.</span>',
      '<span>Puede dar sabor a pescado o molestias de estómago. En personas con riesgo del corazón, dosis de más de 1 g al día se asociaron a más arritmias (Gencer 2021): con arritmia, una enfermedad del corazón, anticoagulantes o una operación cerca, consulta antes.</span>',
      'ISSN, Jäger 2025; Philpott 2019; AIS (grupo B)'],
    ['cer', 'B', 'Cereza ácida y polifenoles',
      '<p><span>30 ml de concentrado de cereza ácida (o unos 240 ml de jugo) 2 veces al día. No depende del peso.</span></p>',
      '<span>Desde 4–5 días antes hasta 2–3 días después de una competición o de un bloque muy duro. No a diario todo el año.</span>',
      '<span>Recuperarse antes del dolor muscular cuando hay pruebas seguidas.</span>',
      '<span>No lo tomes siempre en las fases de ganar fuerza o músculo: los antioxidantes en dosis altas pueden frenar la adaptación al entrenamiento. En Colombia es difícil de conseguir: frutas como mora, uva o agraz también traen polifenoles.</span>',
      'Howatson 2010; Bowtell 2011; AIS (grupo B)'],
    ['aa', 'C', 'Aminoácidos (BCAA y leucina)',
      '<p><span>Si llegas a tu proteína del día no añaden nada: la proteína completa ya trae todos los aminoácidos y la leucina que el músculo necesita. Los aminoácidos esenciales (EAA) solo tendrían sentido si no puedes comer proteína completa, y la evidencia es limitada.</span></p>',
      '<span>No hace falta tomarlos.</span>', '<span>Ganar músculo o recuperarse: mejor con proteína completa.</span>', '<span>Gastas dinero en algo que ya está en tu comida.</span>',
      'AIS (grupo C); Wolfe 2017; ISSN 2017'],
    ['vitd', 'M', 'Vitamina D',
      '<p><span>Solo si un análisis de sangre (25-hidroxivitamina D) muestra que está baja. La dosis y el tiempo los decide el médico.</span></p>',
      '<span>Según el médico. Es más probable que te falte si entrenas bajo techo, usas mucha ropa o protector, o tienes la piel oscura.</span>',
      '<span>Huesos, músculos y defensas. Con niveles normales, tomar más no mejora el rendimiento.</span>',
      '<span>En exceso es tóxica: no la tomes en dosis altas sin análisis.</span>',
      'Owens 2018; COI 2018; AIS (grupo A, suplemento médico)'],
    ['fe', 'M', 'Hierro',
      '<p><span>Solo si un análisis de sangre (ferritina y hemoglobina) muestra que te falta. La dosis la decide el médico.</span></p>',
      '<span>Según el médico. Es más común que falte en mujeres, en personas vegetarianas, en quien corre mucho y al entrenar en altura.</span>',
      '<span>Si falta, cansa más y baja el rendimiento. Si no falta, no ayuda.</span>',
      '<span>Tomarlo sin necesitarlo puede acumularse en el cuerpo y hacer daño. Se absorbe mejor con vitamina C y peor con café, té o lácteos en la misma comida.</span>',
      'Sim 2019; COI 2018; AIS (grupo A, suplemento médico)']];
}

function supSeguridad() {
  return `<div class="supSeg"><b>${supIco('escudo')}<span>Antes de comprar</span></b><ul>
    <li><span>Elige productos con certificación de terceros (Informed Sport o NSF Certified for Sport) y registro sanitario del INVIMA. La certificación baja el riesgo de contaminación, pero no lo quita.</span></li>
    <li><span>Si compites, eres responsable de todo lo que tomas aunque venga contaminado (Código Mundial Antidopaje; en Colombia, la ONAD). Desconfía de lo que promete «quemar grasa», «subir testosterona» o «energía extrema».</span></li>
    <li><span>Nada nuevo el día de la competición: prueba todo antes en los entrenamientos.</span></li>
    <li><span>Si te sienta mal, deja de tomarlo y consulta a un médico.</span></li></ul>
    <p class="mut">Es una orientación general basada en el consenso del COI, la ISSN y el AIS, no una prescripción. Primero van la comida, el sueño y el entrenamiento. Si tienes una enfermedad, tomas medicamentos o estás embarazada, habla antes con un médico o un nutricionista deportivo.</p></div>`;
}
function supOtros() {
  const L = (k, xs, txt) => `<div class="supOt"><p>${supNiv(k)} <span>${txt}</span></p><p class="supLs">${xs.map(x => `<span>${x}</span>`).join(' · ')}</p></div>`;
  return `<details class="how"><summary>Otros suplementos: qué dice la evidencia</summary>`
    + L('B', ['Colágeno con vitamina C', 'Omega-3 (aceite de pescado)', 'Cereza ácida y otros polifenoles', 'Vitamina C', 'Cúrcuma', 'Mentol', 'Jugo de pepinillo', 'Cetonas', 'Carnitina', 'Probióticos'], 'Prometedores, pero con pocos estudios: úsalos solo guiado por un profesional.')
    + L('C', ['BCAA y leucina', 'Glutamina', 'HMB', 'Arginina y citrulina', 'ZMA', 'CLA', 'Glucosamina', 'Ashwagandha', 'Magnesio', 'Multivitamínicos', 'Tirosina', 'Vitamina E'], 'No han demostrado mejorar el rendimiento.')
    + L('D', ['Estimulantes de preentrenos y quemadores', 'DMAA, DMHA, efedrina e higenamina', 'Prohormonas y «potenciadores de testosterona»', 'Tribulus', 'SARM', 'Péptidos y liberadores de hormona de crecimiento', 'Calostro'], 'Prohibidos o con mucho riesgo de traer sustancias prohibidas: no los tomes.')
    + `<div class="supOt"><p><span class="supNiv m">Solo con análisis</span> <span>Hierro, vitamina D, calcio, zinc, vitamina B12 y folato: solo si un análisis de sangre muestra que te faltan y un médico te indica cuánto tomar.</span></p></div>`
    + `<p class="mut">Clasificación del Australian Institute of Sport (AIS Sports Supplement Framework) y consenso del COI (Maughan 2018).</p></details>`;
}
// menores de 18: primero la comida, sin dosis de suplementos
function supMenores(a) {
  const yo = perf === 'atleta';
  return `<div class="salRes med">${supIco('alerta')}<div><b>Sin suplementos para rendir más antes de los 18 años</b><p>${yo ? 'A tu edad lo que más ayuda es comer bien, dormir 8–10 h y entrenar con constancia. El COI y el AIS no recomiendan suplementos para el rendimiento en menores.' : 'A esta edad lo que más ayuda es comer bien, dormir 8–10 h y entrenar con constancia. El COI y el AIS no recomiendan suplementos para el rendimiento en menores, así que aquí no se dan dosis.'}</p></div></div>
    <h3>Primero la comida</h3><ul class="supComida">
    <li><b>Proteína en cada comida:</b> <span>huevo, leche, kumis, yogur, cuajada o queso, fríjoles o lentejas, pollo, carne, pescado o atún.</span></li>
    <li><b>Después de entrenar:</b> <span>un vaso de leche o de kumis con una fruta, o un sándwich de queso, en la hora siguiente.</span></li>
    <li><b>Energía:</b> <span>arroz, papa, arepa, plátano, pasta o avena en las comidas principales, sobre todo los días de entrenamiento.</span></li>
    <li><b>Hidratación:</b> <span>agua siempre; una bebida con sales solo en sesiones de más de 1 h con calor.</span></li>
    <li><b>Sin bebidas energizantes ni preentrenos:</b> <span>llevan mucha cafeína y a veces sustancias prohibidas.</span></li></ul>
    <p class="supCons">${supIco('corazon')}<span>${yo ? 'Si crees que necesitas un suplemento (por ejemplo, por una dieta vegetariana, poco apetito o un análisis de sangre), háblalo con tu médico o con un nutricionista deportivo junto a tu madre, padre o tutor.' : 'Si crees que necesita un suplemento (por ejemplo, por una dieta vegetariana, poco apetito o un análisis de sangre), que lo hable con su médico o con un nutricionista deportivo junto a su madre, padre o tutor.'}</span></p>
    <div class="row"><button data-supgo="2" class="mark set" style="flex:1">${supIco('nutri')} Ver el plan de comidas</button></div>`;
}

function supDibuja() {
  const box = $('#supBox'); if (!box) return;
  const a = athlete(); SUP.a = a;
  if (!a) return box.innerHTML = '<p class="mut">Primero añade un atleta.</p>';
  const ed = supEdad(a), yo = perf === 'atleta', x = typeof salUlt === 'function' ? salUlt(a.id) : null, vig = typeof salVigente === 'function' && salVigente(x);
  let h = `<div class="supCab"><span class="supOrb" aria-hidden="true"><svg class="ic"><use href="#i-matraz"/></svg></span><div><small>${yo ? 'Tu plan' : 'Plan de'}</small>${yo ? '' : ` <b translate="no">${esc(a.name)}</b>`}<p>${a.kg ? `<b>${fx(a.kg, 1, 'kg')}</b>` : '<span>Sin peso</span>'} · ${ed != null ? `<b>${Math.floor(ed)} años</b>` : '<span>Sin edad</span>'}</p></div></div>`;
  let lleno = false;
  if (ed == null) h += `<div class="salEst sin">${supIco('alerta')}<div><b>Falta la fecha de nacimiento</b><small>Las dosis solo se muestran a mayores de 18 años.</small></div></div><div class="row"><button id="supEd" class="mark set" style="flex:1">Añadir fecha de nacimiento</button></div>`;
  else if (ed < 18) h += supMenores(a);
  else if (!a.kg) h += `<div class="salEst sin">${supIco('alerta')}<div><b>Falta el peso</b><small>Las dosis se calculan por kilo de peso.</small></div></div><div class="row"><button id="supKg" class="mark set" style="flex:1">Añadir el peso</button></div>`;
  else if (!vig) h += `<div class="salEst sin">${supIco('escudo')}<div><b>Primero, el cuestionario de salud</b><small>${yo ? 'Responde las 8 preguntas de salud para ver tus dosis.' : 'Para ver sus dosis tiene que responder las 8 preguntas de salud.'}</small></div></div><div class="row"><button id="supParq" class="mark set" style="flex:1">${yo ? 'Responder ahora' : 'Abrir el cuestionario'}</button></div>`;
  else if (!x.ok && !x.med) h += `<div class="salRes med">${supIco('alerta')}<div><b>Antes de tomar suplementos, consulta a un médico</b><p>${yo ? 'En el cuestionario de salud respondiste «Sí» a alguna pregunta. Un médico te dirá si algún suplemento es seguro para ti; mientras tanto, aquí no se muestran dosis.' : 'Respondió «Sí» a alguna pregunta del cuestionario de salud. Un médico le dirá si algún suplemento es seguro; mientras tanto, aquí no se muestran dosis.'}</p></div></div>`;
  else { lleno = true; h += supPlan(a, x); }
  if (!lleno && ed != null && ed >= 18) h += `<h3>Qué tiene evidencia</h3><p class="mut">Creatina, cafeína, beta-alanina, bicarbonato, nitratos, la proteína, las bebidas deportivas y los electrolitos tienen evidencia fuerte (grupo A del AIS). Colágeno, omega-3 y cereza ácida están en estudio. Los aminoácidos sueltos (BCAA) no han demostrado beneficio.</p>`;
  if (ed == null || ed >= 18) h += supOtros();
  h += supSeguridad();
  if (box._h === h) return; box._h = h; box.innerHTML = h;
  supEventos(a);
}

function supPlan(a, x) {
  const p = supP(a.id), D = supDosis(a), {d: dias, de} = supDias(a), hoy = supHoyIdx(), di = SUP.dia ?? hoy, t = dias[di], yo = perf === 'atleta';
  let h = x.med ? `<p class="supCons">${supIco('corazon')}<span>${yo ? 'Tu médico te dio el visto bueno para hacer ejercicio. Enséñale también este plan antes de tomar suplementos.' : 'Su médico le dio el visto bueno para hacer ejercicio. Que le enseñe también este plan antes de tomar suplementos.'}</span></p>` : '';
  h += `<h3>Qué usas</h3><div class="chips supUsa" role="group" aria-label="Qué usas">${SUP_ORD.map(k => `<button data-supu="${k}" aria-pressed="${!!p.usa[k]}" class="${p.usa[k] ? 'on' : ''}">${p.usa[k] ? '✓ ' : ''}${SUP_NOM[k]}</button>`).join('')}</div>`;
  h += `<h3>Tu semana</h3><div class="supSem" role="group" aria-label="Días de la semana">${dias.map((k, i) => `<button data-supd="${i}" class="${i === di ? 'on' : ''}${i === hoy ? ' hoy' : ''}" aria-pressed="${i === di}" aria-label="${supT(SUP_DNL[i])}: ${supT(SUP_TIPO[k])}"><small>${SUP_DN[i]}</small><b class="t${k}">${SUP_TIPO[k][0]}</b></button>`).join('')}</div>`
    + `<p class="mut supLey"><span>E = entreno · D = descanso · C = competición.</span> <span>${de === 'gym' ? 'Días de entreno tomados de tu rutina de gimnasio.' : de === 'yo' ? 'Toca un día para ver su plan y cambiar qué toca.' : 'Toca un día para ver su plan y cambiar qué toca.'}</span></p>`
    + `<div class="row supDiaT"><label>El ${SUP_DNL[di]} es día de<select id="supTipo">${Object.entries(SUP_TIPO).map(([k, n]) => `<option value="${k}"${k === t ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`
    + (t !== 'D' ? `<label>Hora de ${t === 'C' ? 'competir' : 'entrenar'}<input type="time" id="supHora" value="${esc(p.hora || '17:00')}"></label>` : '') + `</div>`;
  const I = supPlanDia(a, t, p, D, di - hoy);
  h += `<h3>${di === hoy ? 'Plan de hoy' : `Plan del ${SUP_DNL[di]}`}</h3>`
    + (I.length ? `<ol class="supLin">${I.map(([m, ic, ti, tx]) => `<li><span class="supH">${m == null ? 'En el día' : supHora(m)}</span><span class="supPt">${supIco(ic)}</span><div><b>${ti}</b><p>${tx}</p></div></li>`).join('')}</ol>` : '<p class="mut">Marca arriba lo que usas para ver tu plan.</p>');
  if (t === 'C') h += `<p class="mut"><span>Día de competición: nada nuevo, solo lo que ya probaste en los entrenamientos.</span></p>`;
  // proteína de hoy desde Nutrición
  try { const S = nSum(nFoods(a.id, dayKey(Date.now())));
    if (p.usa.pro) h += `<div class="supProt"><p><span>Proteína registrada hoy en Nutrición:</span> <b>${fx(S.p, 0)} / ${fx(D.prot, 0, 'g')}</b></p>`
      + `<div class="nbar"><i style="width:${Math.min(100, S.p / D.prot * 100)}%"></i></div>`
      + `<p class="mut">${S.p >= D.prot * 0.9 ? '<span>Ya cubriste tu proteína con la comida: no necesitas un batido hoy.</span>' : S.p > 0 ? `<span>Te faltan</span> <b>${fx(D.prot - S.p, 0, 'g')}</b><span>. Mejor con comida: una pechuga de pollo (unos 37 g), una lata de atún (unos 31 g), un yogur griego (unos 15 g) o un vaso de leche (unos 8 g).</span>` : '<span>Registra tus comidas en Nutrición para saber si te falta proteína antes de pensar en un batido.</span>'}</p>`
      + `<div class="row"><button data-supgo="0">${supIco('nutri')} Ver el objetivo del día</button></div></div>`; } catch {}
  const carga = supCarga(p);
  h += `<h3>Cada suplemento</h3>` + supFichas(D, p).map(([k, n, nom, dosis, cuando, para, cuid, src]) => `<details class="supF${p.usa[k] ? ' usa' : ''}"${k === 'cre' && carga ? ' open' : ''}><summary><b>${nom}</b> ${supNiv(n)}</summary>
    <div class="supFd">${supFoto(k)}<h4>Cuánto</h4>${dosis}${k === 'cre' ? `<div class="row">${carga ? `<span class="mut"><span>Carga en curso: día</span> <b>${carga}</b> <span>de 7.</span></span><button data-supc="0">Quitar la carga</button>` : '<button data-supc="1">Empezar la carga hoy</button>'}</div>` : ''}
    <h4>Cuándo</h4><p>${cuando}</p><h4>Para qué</h4><p>${para}</p><h4>Cuidado</h4><p>${cuid}</p><p class="supSrc">${src}</p></div></details>`).join('');
  return h;
}

function supEventos(a) {
  const box = $('#supBox'), re = () => { box._h = null; supDibuja(); };
  box.querySelectorAll('.supFoto img').forEach(i => i.onerror = () => { if (i.dataset.r) return i.closest('figure')?.remove();   // sin conexión: sin foto
    i.dataset.r = 1; const s = i.src; setTimeout(() => { i.src = ''; i.src = s; }, 1500); });   // Wikimedia a veces falla la primera vez que crea la miniatura
  box.querySelectorAll('[data-supu]').forEach(b => b.onclick = () => { const p = supP(a.id); p.usa[b.dataset.supu] = p.usa[b.dataset.supu] ? 0 : 1; supGuarda(a.id, { usa: p.usa }); re(); });
  box.querySelectorAll('[data-supd]').forEach(b => b.onclick = () => { SUP.dia = +b.dataset.supd; re(); });
  $('#supTipo')?.addEventListener('change', e => { const d = [...supDias(a).d]; d[SUP.dia ?? supHoyIdx()] = e.target.value; supGuarda(a.id, { dias: d }); re(); });
  $('#supHora')?.addEventListener('change', e => { if (/^\d{1,2}:\d{2}$/.test(e.target.value)) { supGuarda(a.id, { hora: e.target.value }); re(); } });
  box.querySelectorAll('[data-supc]').forEach(b => b.onclick = () => { supGuarda(a.id, { carga: b.dataset.supc === '1' ? dayKey(Date.now()) : '' }); re(); });
  box.querySelectorAll('[data-supgo]').forEach(b => b.onclick = () => { if (mode !== 'nutri') vIr('nutri'); subOpen(+b.dataset.supgo); });
  $('#supParq')?.addEventListener('click', () => typeof salAbre === 'function' && salAbre(a));
  $('#supEd')?.addEventListener('click', async () => { const v = await pedir('Fecha de nacimiento', a.birth ?? '', { tipo: 'fecha' }); if (v == null) return;
    const t = v.trim(); if (!(/^\d{4}-\d{2}-\d{2}$/.test(t) && isFinite(Date.parse(t)) && t < dayKey(Date.now()))) return alert('Escribe la fecha como AAAA-MM-DD.');
    a.birth = t; a.u = Date.now(); persist(); refresh(); re(); });
  $('#supKg')?.addEventListener('click', async () => { const v = parseFloat(String((await pedir('Peso (kg)', '', { tipo: 'num' })) ?? '').replace(',', '.')); if (!(v >= 25 && v <= 250)) return;
    a.kg = Math.round(v * 10) / 10; a.u = Date.now(); persist(); refresh(); re(); });
}
// abrir la herramienta desde otras pantallas (Nutrición)
function supAbre() { const i = subCards('nutri').findIndex(c => c.querySelector('#supBox')); if (mode !== 'nutri') vIr('nutri'); if (i >= 0) subOpen(i); }
document.addEventListener('change', e => { if (e.target?.id === 'athlete') { SUP.dia = null; supDibuja(); } });
$('#nSupBtn')?.addEventListener('click', supAbre);
// si cambia el cuestionario de salud o el perfil mientras está abierta, se vuelve a pintar (solo si algo cambió)
setInterval(() => { if (typeof mode !== 'undefined' && mode === 'nutri' && $('#supBox')?.offsetParent) supDibuja(); }, 2000);
setTimeout(supDibuja, 0);
