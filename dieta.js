// Ímpetu · «Tu dieta»: tipos de dieta para elegir y una dieta personalizada según el objetivo, el deporte y el tipo de cuerpo
// (prefijo dt; textos propios en es/en/pt con nuL, de nutricionista.js, que se carga antes).
// El tipo de dieta cambia SOLO el reparto del objetivo (proteína, grasas y carbohidratos); las calorías las siguen poniendo
// macroTarget, el objetivo (nObj) y el tipo de día (nuAjusta). Quien no elige nada sigue con el reparto de siempre («Equilibrada»).
// Se guarda solo en este teléfono, junto a la valoración (saltolab_nutri → die: { t: tipo, c: tipo de cuerpo elegido a mano, ex: exclusión que puso la dieta }).
// No se afloja ninguna regla: sin déficit para menores o sin edad (nNoBaja, nObj), lo clínico de la valoración deja la dieta en «Equilibrada»
// y con un trastorno de la alimentación marcado aquí no se muestran cifras ni dietas.
const DT = { abre: {} };
const dtL = x => nuL(x[0], x[1], x[2]);
const DT_ORD = ['per', 'equ', 'cho', 'pro', 'med', 'bcho', 'vegt', 'vegan'];
// n: nombre · d: qué es · q: para quién · mas: de qué comer más · men: de qué menos · ojo: cuidado
const DT_T = {
  per: { n: ['Personalizada', 'Personalised', 'Personalizada'], d: ['Hecha para ti: sale de tu objetivo, de tu deporte y de tu tipo de cuerpo.', 'Made for you: it comes from your goal, your sport and your body type.', 'Feita para você: sai do seu objetivo, do seu esporte e do seu tipo de corpo.'] },
  equ: { n: ['Equilibrada', 'Balanced', 'Equilibrada'],
    d: ['La de siempre en Ímpetu: proteína suficiente, una cuarta parte de la energía en grasas y el resto en carbohidratos.', 'The usual one in Ímpetu: enough protein, a quarter of the energy from fat and the rest from carbohydrate.', 'A de sempre no Ímpetu: proteína suficiente, um quarto da energia em gorduras e o resto em carboidratos.'],
    q: ['Para casi todos los deportistas, casi todo el año.', 'For almost every athlete, almost all year round.', 'Para quase todos os atletas, quase o ano todo.'],
    mas: ['De todo: cereales o tubérculos, proteína en cada comida, frutas, verduras y grasas buenas.', 'A bit of everything: grains or tubers, protein at every meal, fruit, vegetables and good fats.', 'De tudo: cereais ou tubérculos, proteína em cada refeição, frutas, verduras e gorduras boas.'],
    men: ['Ultraprocesados, bebidas azucaradas y fritos a diario.', 'Ultra-processed foods, sugary drinks and fried food every day.', 'Ultraprocessados, bebidas açucaradas e frituras todo dia.'] },
  cho: { n: ['Alta en carbohidratos', 'High-carbohydrate', 'Rica em carboidratos'],
    d: ['Menos grasa y más carbohidratos: el combustible de los entrenamientos largos o muy intensos.', 'Less fat and more carbohydrate: the fuel for long or very intense training.', 'Menos gordura e mais carboidratos: o combustível dos treinos longos ou muito intensos.'],
    q: ['Para deportes de resistencia, pretemporadas, torneos y semanas de mucha carga.', 'For endurance sports, pre-season, tournaments and heavy training weeks.', 'Para esportes de resistência, pré-temporadas, torneios e semanas de muita carga.'],
    mas: ['Arroz, pasta, papa, yuca, plátano, arepa, avena, pan, fruta y legumbres.', 'Rice, pasta, potato, cassava, plantain, arepa, oats, bread, fruit and pulses.', 'Arroz, macarrão, batata, mandioca, banana-da-terra, arepa, aveia, pão, fruta e leguminosas.'],
    men: ['Fritos, salsas grasas y embutidos: ocupan el lugar del combustible.', 'Fried food, fatty sauces and processed meats: they take the place of the fuel.', 'Frituras, molhos gordurosos e embutidos: ocupam o lugar do combustível.'],
    ojo: ['En semanas suaves no hace falta tanto: vuelve a la equilibrada o a la personalizada.', 'In easy weeks you don’t need this much: go back to balanced or personalised.', 'Em semanas leves não precisa de tanto: volte à equilibrada ou à personalizada.'] },
  pro: { n: ['Alta en proteína', 'High-protein', 'Rica em proteína'],
    d: ['Más proteína para ganar músculo, o para cuidarlo mientras pierdes grasa.', 'More protein to build muscle, or to protect it while you lose fat.', 'Mais proteína para ganhar músculo, ou para protegê-lo enquanto perde gordura.'],
    q: ['Para etapas de fuerza y de ganar músculo, o cuando el objetivo es perder grasa.', 'For strength and muscle-building phases, or when the goal is to lose fat.', 'Para fases de força e de ganhar músculo, ou quando o objetivo é perder gordura.'],
    mas: ['Huevo, pollo, pescado, carne magra, lácteos, legumbres y tofu, repartidos en 3 o 4 comidas.', 'Eggs, chicken, fish, lean meat, dairy, pulses and tofu, spread over 3 or 4 meals.', 'Ovo, frango, peixe, carne magra, laticínios, leguminosas e tofu, distribuídos em 3 ou 4 refeições.'],
    men: ['Embutidos, fritos y carnes muy grasas: suman grasa, no proteína mejor.', 'Processed meats, fried food and very fatty meats: they add fat, not better protein.', 'Embutidos, frituras e carnes muito gordas: somam gordura, não proteína melhor.'],
    ojo: ['Pasar de unos 2,4 g por kilo no da más músculo. Si tienes una enfermedad del riñón, no la sigas sin tu médico.', 'Going above about 2.4 g per kilo doesn’t build more muscle. If you have a kidney condition, don’t follow it without your doctor.', 'Passar de uns 2,4 g por quilo não dá mais músculo. Se você tem uma doença dos rins, não siga sem o seu médico.'] },
  med: { n: ['Mediterránea', 'Mediterranean', 'Mediterrânea'],
    d: ['Verduras, frutas, legumbres, cereales integrales, pescado y aceite de oliva; poca carne roja y pocos ultraprocesados.', 'Vegetables, fruit, pulses, whole grains, fish and olive oil; little red meat and few ultra-processed foods.', 'Verduras, frutas, leguminosas, cereais integrais, peixe e azeite de oliva; pouca carne vermelha e poucos ultraprocessados.'],
    q: ['Para cuidar la salud a largo plazo sin dejar de rendir. Es la forma de comer con más estudios a favor.', 'To look after long-term health while still performing. It is the eating pattern with the most research behind it.', 'Para cuidar da saúde a longo prazo sem deixar de render. É o padrão alimentar com mais estudos a favor.'],
    mas: ['Aceite de oliva, aguacate, frutos secos, pescado dos veces por semana, legumbres, verduras y fruta a diario.', 'Olive oil, avocado, nuts, fish twice a week, pulses, vegetables and fruit every day.', 'Azeite de oliva, abacate, castanhas, peixe duas vezes por semana, leguminosas, verduras e fruta todo dia.'],
    men: ['Carne roja y embutidos, mantequilla, bollería y bebidas azucaradas.', 'Red and processed meat, butter, pastries and sugary drinks.', 'Carne vermelha e embutidos, manteiga, doces de padaria e bebidas açucaradas.'],
    ojo: ['Lleva más grasa (35 %) y por eso menos carbohidratos: en días fuertes cuida los carbohidratos antes y después de entrenar.', 'It carries more fat (35%) and so less carbohydrate: on hard days look after your carbohydrate before and after training.', 'Leva mais gordura (35 %) e por isso menos carboidratos: em dias fortes cuide dos carboidratos antes e depois do treino.'],
    plan: ['Tu plan de comidas preferirá pescado, pollo, huevo, legumbres, aceite de oliva y aguacate.', 'Your meal plan will prefer fish, chicken, eggs, pulses, olive oil and avocado.', 'O seu plano de refeições vai preferir peixe, frango, ovo, leguminosas, azeite de oliva e abacate.'] },
  bcho: { n: ['Baja en carbohidratos (moderada)', 'Lower-carbohydrate (moderate)', 'Baixa em carboidratos (moderada)'],
    d: ['Menos carbohidratos y más grasas buenas, sin llegar a la dieta cetogénica: en un día normal no baja de 3 g de carbohidratos por kilo.', 'Less carbohydrate and more good fats, without becoming a ketogenic diet: on a normal day it does not go below 3 g of carbohydrate per kilo.', 'Menos carboidratos e mais gorduras boas, sem chegar à dieta cetogênica: num dia normal não fica abaixo de 3 g de carboidratos por quilo.'],
    q: ['Para etapas suaves o de poco volumen, en adultos que la prefieren.', 'For easy or low-volume phases, in adults who prefer it.', 'Para fases leves ou de pouco volume, em adultos que a preferem.'],
    mas: ['Verduras, huevo, pescado, pollo, aguacate, frutos secos y aceite de oliva; los carbohidratos, alrededor del entrenamiento.', 'Vegetables, eggs, fish, chicken, avocado, nuts and olive oil; carbohydrate around training.', 'Verduras, ovo, peixe, frango, abacate, castanhas e azeite de oliva; os carboidratos, perto do treino.'],
    men: ['Azúcar, bebidas azucaradas, bollería y harinas refinadas.', 'Sugar, sugary drinks, pastries and refined flour.', 'Açúcar, bebidas açucaradas, doces de padaria e farinhas refinadas.'],
    ojo: ['Con pocos carbohidratos se rinde peor en esfuerzos intensos y repetidos (sprints, partidos, series). No la uses en competición ni en semanas de mucha carga.', 'With little carbohydrate you perform worse in intense, repeated efforts (sprints, matches, intervals). Don’t use it in competition or in heavy training weeks.', 'Com poucos carboidratos se rende menos em esforços intensos e repetidos (sprints, jogos, séries). Não use em competição nem em semanas de muita carga.'] },
  vegt: { n: ['Vegetariana', 'Vegetarian', 'Vegetariana'],
    d: ['Sin carne ni pescado; con huevo y lácteos. Lleva algo más de proteína, porque la vegetal se aprovecha un poco menos.', 'No meat or fish; with eggs and dairy. It carries a little more protein, because plant protein is used a little less well.', 'Sem carne nem peixe; com ovo e laticínios. Leva um pouco mais de proteína, porque a vegetal é um pouco menos aproveitada.'],
    q: ['Si no comes carne ni pescado.', 'If you don’t eat meat or fish.', 'Se você não come carne nem peixe.'],
    mas: ['Huevo, lácteos, legumbres con cereal (fríjoles con arroz), tofu, frutos secos y semillas.', 'Eggs, dairy, pulses with grains (beans and rice), tofu, nuts and seeds.', 'Ovo, laticínios, leguminosas com cereal (feijão com arroz), tofu, castanhas e sementes.'],
    ojo: ['Vigila el hierro (legumbres con algo de vitamina C: limón, guayaba, naranja) y la vitamina B12 si comes poco huevo y lácteos.', 'Watch your iron (pulses with some vitamin C: lemon, guava, orange) and vitamin B12 if you eat few eggs and little dairy.', 'Fique de olho no ferro (leguminosas com vitamina C: limão, goiaba, laranja) e na vitamina B12 se come pouco ovo e laticínios.'],
    plan: ['Al elegirla se marca «Vegetariano» en «Alergias y dietas»: tu plan de comidas y tus búsquedas dejan fuera la carne y el pescado.', 'Choosing it ticks “Vegetarian” in “Allergies and diets”: your meal plan and your searches leave out meat and fish.', 'Ao escolher, marca-se “Vegetariano” em “Alergias e dietas”: o seu plano de refeições e as suas buscas deixam de fora carne e peixe.'] },
  vegan: { n: ['Vegana', 'Vegan', 'Vegana'],
    d: ['Solo alimentos de origen vegetal. Se puede rendir bien con ella, pero hay que planificarla.', 'Plant foods only. You can perform well on it, but it needs planning.', 'Só alimentos de origem vegetal. Dá para render bem com ela, mas é preciso planejar.'],
    q: ['Si no comes ningún alimento de origen animal.', 'If you eat no animal foods at all.', 'Se você não come nenhum alimento de origem animal.'],
    mas: ['Legumbres, tofu, tempeh, soya, frutos secos, semillas y cereales integrales, en todas las comidas.', 'Pulses, tofu, tempeh, soya, nuts, seeds and whole grains, at every meal.', 'Leguminosas, tofu, tempeh, soja, castanhas, sementes e cereais integrais, em todas as refeições.'],
    ojo: ['La vitamina B12 hay que tomarla en suplemento: no hay otra fuente fiable. Cuida también el hierro, el calcio, el omega-3 y el yodo; lo mejor es revisarla con un nutricionista.', 'Vitamin B12 has to be taken as a supplement: there is no other reliable source. Also look after iron, calcium, omega-3 and iodine; it is best reviewed with a dietitian.', 'A vitamina B12 tem de ser tomada em suplemento: não há outra fonte confiável. Cuide também do ferro, do cálcio, do ômega-3 e do iodo; o melhor é revisar com um nutricionista.'],
    plan: ['Al elegirla se marca «Vegano» en «Alergias y dietas»: tu plan de comidas y tus búsquedas dejan fuera todo lo de origen animal.', 'Choosing it ticks “Vegan” in “Allergies and diets”: your meal plan and your searches leave out everything of animal origin.', 'Ao escolher, marca-se “Vegano” em “Alergias e dietas”: o seu plano de refeições e as suas buscas deixam de fora tudo o que é de origem animal.'] } };
// tipo de cuerpo: nombre y descripción llana (solo en adultos)
const DT_C = { ecto: [['Ectomorfo', 'Ectomorph', 'Ectomorfo'], ['Delgado y de huesos finos; te cuesta subir de peso y de músculo.', 'Slim and fine-boned; you find it hard to gain weight and muscle.', 'Magro e de ossos finos; custa ganhar peso e músculo.']],
  meso: [['Mesomorfo', 'Mesomorph', 'Mesomorfo'], ['Atlético; ganas músculo con facilidad.', 'Athletic; you build muscle easily.', 'Atlético; ganha músculo com facilidade.']],
  endo: [['Endomorfo', 'Endomorph', 'Endomorfo'], ['De complexión ancha; subes de peso con facilidad y te cuesta más bajarlo.', 'Broad build; you gain weight easily and find it harder to lose.', 'De compleição larga; ganha peso com facilidade e custa mais perder.']],
  mix: [['No lo sé o una mezcla', 'I don’t know, or a mix', 'Não sei ou uma mistura'], ['No se cambia nada por el tipo de cuerpo.', 'Nothing is changed for body type.', 'Nada muda pelo tipo de corpo.']] };
const DT_ST = { res: ['de resistencia', 'endurance', 'de resistência'], eq: ['intermitente', 'intermittent', 'intermitente'], pot: ['de fuerza, potencia o técnica', 'strength, power or skill', 'de força, potência ou técnica'] };

// ---------- de qué sale: deporte, objetivo y tipo de cuerpo ----------
const dtSt = a => SPORTS[sportOf(a)]?.t ?? 'eq';
// del somatotipo medido (Heath-Carter: endo, meso, ecto) al tipo que se usa aquí, con la misma regla de dominancia de somaClass
function dtDeSoma(S) {
  const o = [0, 1, 2].sort((x, y) => S[y] - S[x]), [p, s, t] = o.map(i => S[i]); if (p - t <= 1) return 'meso';   // central: sin cambios
  const D = p - s <= 0.5 ? [o[0], o[1]] : [o[0]];
  return D.includes(0) && !D.includes(2) ? 'endo' : D.includes(2) && !D.includes(0) ? 'ecto' : 'meso';
}
// c: ecto | meso | endo | mix | null · de: 'mano' (elegido), 'med' (del somatotipo medido), 'menor' (no se clasifica) o '' (sin dato)
function dtCuerpo(a) {
  if (!esAdulto(a)) return { c: null, de: 'menor', so: null };
  const so = db.bodies.filter(x => x.athlete === a.id && Array.isArray(x.soma) && x.soma.length === 3 && x.soma.every(v => v > 0)).reduce((x, y) => !x || y.date > x.date ? y : x, null);
  const man = nuDe(a).die?.c;
  return DT_C[man] ? { c: man, de: 'mano', so } : so ? { c: dtDeSoma(so.soma), de: 'med', so } : { c: null, de: '', so: null };
}
// proteína (g por kilo) y parte de la energía en grasas de cada tipo. Criterios propios de Ímpetu dentro de las guías
// (Thomas, Erdman y Burke 2016: proteína 1,2–2,0 g/kg y más al perder grasa; grasas 20–35 %; carbohidratos según la carga, Burke 2011).
function dtReparto(a, t) {
  const g = nObj(a), baja = g < 1, sube = g > 1, ad = esAdulto(a), b = baja ? 2.2 : 1.8;   // b: lo de siempre (macroTarget)
  if (t === 'cho') return { pk: baja ? 2.0 : 1.6, fp: 0.20 };
  if (t === 'pro') return { pk: baja ? 2.4 : 2.2, fp: 0.25 };
  if (t === 'med') return { pk: b, fp: 0.35 };
  if (t === 'bcho') return { pk: baja ? 2.2 : 2.0, fp: 0.40, min: 3 };   // min: carbohidratos mínimos de un día normal, en g/kg
  if (t === 'vegt' || t === 'vegan') return { pk: ad ? b + 0.2 : b, fp: 0.28 };
  if (t === 'per') { const st = dtSt(a);
    if (!ad) return { pk: b, fp: st === 'pot' ? 0.28 : 0.25 };   // menor o sin edad: solo cuenta el deporte, sin tocar la proteína ni clasificar el cuerpo
    const c = dtCuerpo(a).c, pk = baja ? 2.2 : sube ? (st === 'pot' ? 2.0 : 1.8) : { res: 1.6, eq: 1.7, pot: 1.8 }[st];
    return { pk: Math.min(2.4, pk + (c === 'endo' ? 0.2 : 0)), fp: Math.max(0.20, Math.min(0.35, { res: 0.22, eq: 0.25, pot: 0.28 }[st] + (c === 'ecto' ? -0.03 : c === 'endo' ? 0.03 : 0))) }; }
  return { pk: b, fp: 0.25 };
}
// ¿se puede elegir? Devuelve por qué no: 'clin' (lo decide su profesional), 'menor' o 'edad' (solo adultos), 'cuida' (ahora no conviene recortar nada)
function dtDisp(a, t) {
  if (t === 'equ') return '';
  if (nuClin(a).length) return 'clin';
  if ((t === 'cho' || t === 'pro' || t === 'bcho') && !esAdulto(a)) return a.age > 0 ? 'menor' : 'edad';
  if (t === 'bcho' && nNoBaja(a)) return 'cuida';
  return '';
}
// el tipo que de verdad se usa: el guardado, si sigue pudiéndose; la vegetariana o la vegana solo mientras su exclusión siga marcada
function dtTipo(a) {
  const t = nuDe(a).die?.t; if (!DT_T[t] || t === 'equ' || dtDisp(a, t)) return 'equ';
  return (t === 'vegt' || t === 'vegan') && !(a.excl || []).includes(t) ? 'equ' : t;
}
// reparte las calorías de T según el tipo t. Las calorías no cambian. Proteína: nunca más del 35 % de la energía (salvo que el reparto de siempre ya lo pase).
function dtCalc(a, t, T) {
  if (t === 'equ' || !DT_T[t] || !isFinite(T.kcal) || !(a.kg > 0)) return T;
  const R = dtReparto(a, t), prot = Math.min(a.kg * R.pk, Math.max(T.prot, T.kcal * 0.35 / 4)); let fatG = T.kcal * R.fp / 9, cho = (T.kcal - prot * 4 - fatG * 9) / 4;
  if (R.min && cho < R.min * a.kg) { fatG = Math.max(T.kcal * 0.20 / 9, (T.kcal - prot * 4 - R.min * a.kg * 4) / 9); cho = (T.kcal - prot * 4 - fatG * 9) / 4; }
  return { ...T, prot, fatG, cho: Math.max(0, cho), die: t };
}
const dtAplica = (a, T) => dtCalc(a, dtTipo(a), T);   // la llama nTarget (app.js) antes del tipo de día

// ---------- el plan de comidas sigue la dieta ----------
const DT_PREF = { med: { p: /pescado|trucha|atun|sardina|salmon|pollo|huevo|yogur|lentejas|frijoles|garbanzos|cuajada|queso campesino|tofu/, c: /integral|avena|quinua|lentejas|frijoles|garbanzos|papa|pasta|mazorca|arepa de maiz|yuca|platano/ },
  bcho: { c: /integral|avena|quinua|lentejas|frijoles|garbanzos|papa|mazorca|platano verde/ } };
// candidatos de un hueco del plan (p proteína, c carbohidrato, f grasa): los que prefiere la dieta, si queda alguno
function dtPrefiere(role, C, okF) {
  const t = dtTipo(athlete());
  if ((t === 'med' || t === 'bcho') && role === 'f') { const X = ['Aceite de oliva', 'Aguacate'].filter(n => FOOD_BY.has(n) && okF(n)); return X.length ? X : C; }
  const P = DT_PREF[t]?.[role]; if (!P) return C;
  const X = C.filter(n => P.test(normTxt(n))); return X.length ? X : C;
}
const dtRecOk = r => dtTipo(athlete()) !== 'med' || !r.i.some(([n]) => /salchicha|chorizo|mortadela|tocineta|jamon|chicharron|perro caliente/.test(normTxt(n)));   // mediterránea: recetas sin embutidos

// ---------- elegir ----------
function dtElige(a, t) {
  if (!DT_T[t] || dtDisp(a, t)) return;
  const puso = nuDe(a).die?.ex, veg = t === 'vegt' || t === 'vegan'; let ex = (a.excl || []).slice(), cambia = false;
  if (puso && puso !== t && ex.includes(puso)) { ex = ex.filter(k => k !== puso); cambia = true; }   // la exclusión que puso la dieta anterior se quita con ella
  let nuevo = null; if (veg && !ex.includes(t)) { ex.push(t); cambia = true; nuevo = t; } else if (veg && puso === t) nuevo = t;
  nuSet(a, S => { S.die = { ...(S.die ?? {}), t }; if (nuevo) S.die.ex = nuevo; else delete S.die.ex; });
  if (cambia) { Object.assign(a, { excl: ex, u: Date.now() }); persist(); }
  renderNutri(); if (typeof hechoTras === 'function') hechoTras();
}

// ---------- pantalla ----------
function dtCss() {
  if ($('#dtCss')) return; const s = document.createElement('style'); s.id = 'dtCss';
  s.textContent = `.dtBar { display:flex; height:14px; border-radius:7px; overflow:hidden; background:var(--raise); margin-top:8px; } .dtBar i { display:block; height:100%; } .dtBar .p, .dtLey .p::before { background:var(--acc); } .dtBar .c, .dtLey .c::before { background:var(--cyan); } .dtBar .g, .dtLey .g::before { background:var(--gold); }
.dtLey { display:flex; flex-wrap:wrap; gap:4px 14px; margin-top:6px; font-size:13px; } .dtLey span::before { content:''; display:inline-block; width:9px; height:9px; border-radius:50%; margin-right:5px; } .dtLey b { font-variant-numeric:tabular-nums; }
.dtIn { border-top:1px solid var(--line); padding:10px 0 2px; margin-top:10px; } .dtIn > b { display:block; font-size:14.5px; } .dtIn .row { margin-top:6px; align-items:flex-end; } .dtIn button { white-space:normal; }
.dtSeg { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; } .dtSeg button { flex:1 1 44%; white-space:normal; text-align:left; padding:8px 10px; line-height:1.25; } .dtSeg button small { display:block; font-weight:400; color:var(--mut); font-size:12.5px; margin-top:2px; }
.dtSeg button[aria-pressed="true"] { border-color:var(--acc); background:color-mix(in srgb, var(--acc) 14%, var(--card)); }
.dtT { border:1px solid var(--line); border-radius:14px; padding:10px 14px; margin-top:8px; } .dtT.on { border-color:var(--acc); } .dtT.no { opacity:.78; } .dtT summary { cursor:pointer; display:flex; align-items:center; gap:8px; font-weight:600; font-size:15.5px; list-style:none; } .dtT summary::-webkit-details-marker { display:none; }
.dtT summary span { flex:1; min-width:0; } .dtT summary em { font-style:normal; font-size:12px; font-weight:600; padding:2px 8px; border-radius:99px; white-space:nowrap; } .dtT summary em.on { background:var(--acc); color:var(--onacc, #06110d); } .dtT summary em.no { background:var(--raise); color:var(--mut); }
.dtT p { margin:6px 0 0; font-size:14.5px; } .dtT p.mut { font-size:13px; } .dtT .row { margin-top:10px; } .dtT .dtOjo { color:var(--hot); } .dtPor { margin:8px 0 0; padding-left:18px; font-size:14.5px; } .dtPor li { margin:5px 0; }
#dtLin { margin:8px 0 0; font-size:14px; display:flex; align-items:center; gap:8px; flex-wrap:wrap; } #dtLin button { padding:4px 10px; min-height:0; }`;
  document.head.append(s);
}
function dtMonta() {
  if ($('#dtCard')) return;
  const tras = $('#nuCard') ?? [...$$('.subS[data-show="nutri"]')].at(-1); if (!tras) return;
  const n = [...$$('.subS[data-show="nutri"]')].length + 1;
  tras.insertAdjacentHTML('afterend', `<section class="card hide subS" data-show="nutri" id="dtCard" style="grid-column:1/-1" translate="no"><h2><i class="n">${n}</i>${nuL('Tu dieta', 'Your diet', 'A sua dieta')}</h2><div id="dtBox"></div></section>`);
  if (SUB.nutri.d.length < n) SUB.nutri.d[n - 1] = ['nutri', nuL('Tipos de dieta para elegir, o una personalizada según tu objetivo, tu deporte y tu tipo de cuerpo.', 'Diet types to choose from, or a personalised one from your goal, your sport and your body type.', 'Tipos de dieta para escolher, ou uma personalizada conforme o seu objetivo, o seu esporte e o seu tipo de corpo.')];
  $('#dtBox').addEventListener('click', dtClic); $('#dtBox').addEventListener('change', dtCambio);
  $('#dtBox').addEventListener('toggle', e => { const k = e.target.dataset?.dtab; if (k) DT.abre[k] = e.target.open; }, true);
}
const dtIdx = () => [...$$('.subS[data-show="nutri"]')].indexOf($('#dtCard'));
// barra del reparto: parte de la energía de cada macronutriente, con sus gramos
function dtBarra(T, kg) {
  const k = T.kcal, p = T.prot * 4 / k * 100, g = T.fatG * 9 / k * 100, c = Math.max(0, 100 - p - g), L = [nuL('Proteína', 'Protein', 'Proteína'), nuL('Carbohidratos', 'Carbohydrate', 'Carboidratos'), nuL('Grasas', 'Fat', 'Gorduras')];
  return `<div class="dtBar" role="img" aria-label="${L[0]} ${fx(p, 0)} %, ${L[1]} ${fx(c, 0)} %, ${L[2]} ${fx(g, 0)} %"><i class="p" style="width:${p.toFixed(1)}%"></i><i class="c" style="width:${c.toFixed(1)}%"></i><i class="g" style="width:${g.toFixed(1)}%"></i></div>
<div class="dtLey"><span class="p">${L[0]} <b>${fx(T.prot, 0)} g</b> · ${fx(p, 0)} % · ${fx(T.prot / kg, 1)} g/kg</span><span class="c">${L[1]} <b>${fx(T.cho, 0)} g</b> · ${fx(c, 0)} % · ${fx(T.cho / kg, 1)} g/kg</span><span class="g">${L[2]} <b>${fx(T.fatG, 0)} g</b> · ${fx(g, 0)} %</span></div>`;
}
const DT_NO = { clin: ['Por lo que marcaste en tu valoración, el tipo de dieta lo decide tu médico o tu nutricionista. Aquí sigues con la equilibrada, sin recortes.', 'Because of what you ticked in your assessment, the type of diet is for your doctor or dietitian to decide. Here you stay on the balanced one, with no cuts.', 'Pelo que você marcou na avaliação, o tipo de dieta quem decide é o seu médico ou nutricionista. Aqui você segue com a equilibrada, sem cortes.'],
  menor: ['Solo para mayores de 18 años: mientras el cuerpo crece no se le quita ni se le carga un nutriente.', 'Only for over-18s: while the body is growing no nutrient is cut back or loaded up.', 'Só para maiores de 18 anos: enquanto o corpo cresce não se tira nem se carrega um nutriente.'],
  edad: ['Hace falta la edad: añade la fecha de nacimiento. Sin ella valen los cuidados de menores de 18.', 'Age is needed: add the date of birth. Without it the under-18 safeguards apply.', 'Falta a idade: informe a data de nascimento. Sem ela valem os cuidados de menores de 18.'],
  cuida: ['Ahora no: Ímpetu ve motivos para no recortar nada de tu comida (señales de falta de energía, peso bajo o tu cuestionario de salud).', 'Not now: Ímpetu sees reasons not to cut anything from your food (signs of low energy, low weight or your health questionnaire).', 'Agora não: o Ímpetu vê motivos para não cortar nada da sua comida (sinais de falta de energia, peso baixo ou o seu questionário de saúde).'] };
// las razones de la personalizada, una por dato
function dtPorque(a) {
  const R = dtReparto(a, 'per'), pk = fx(R.pk, 1), g = nObj(a), ad = esAdulto(a), k = sportOf(a), st = dtSt(a), cu = dtCuerpo(a), no = nNoBaja(a);
  const o = !ad ? nuL('Objetivo: con menos de 18 años, o sin fecha de nacimiento, no hay dieta para bajar de peso. Se trata de comer suficiente para crecer, entrenar y recuperarse.', 'Goal: under 18, or with no date of birth, there is no weight-loss diet. It is about eating enough to grow, train and recover.', 'Objetivo: com menos de 18 anos, ou sem data de nascimento, não há dieta para emagrecer. Trata-se de comer o suficiente para crescer, treinar e se recuperar.')
    : g < 1 ? nuL(`Objetivo, perder grasa: proteína alta (${pk} g por kilo) para cuidar el músculo. El recorte de calorías ya está en tu objetivo y nunca pasa de 500 kcal al día.`, `Goal, lose fat: high protein (${pk} g per kilo) to protect muscle. The calorie cut is already in your target and never exceeds 500 kcal a day.`, `Objetivo, perder gordura: proteína alta (${pk} g por quilo) para proteger o músculo. O corte de calorias já está na sua meta e nunca passa de 500 kcal por dia.`)
    : g > 1 ? nuL(`Objetivo, ganar músculo: un 10 % más de calorías (ya está en tu objetivo) y ${pk} g de proteína por kilo.`, `Goal, build muscle: 10% more calories (already in your target) and ${pk} g of protein per kilo.`, `Objetivo, ganhar músculo: 10 % mais calorias (já está na sua meta) e ${pk} g de proteína por quilo.`)
    : nuL(`Objetivo, mantener el peso: ${pk} g de proteína por kilo${no && no !== 'clin' ? '. Ahora Ímpetu no recorta tu comida' : ''}.`, `Goal, maintain weight: ${pk} g of protein per kilo${no && no !== 'clin' ? '. Right now Ímpetu does not cut your food' : ''}.`, `Objetivo, manter o peso: ${pk} g de proteína por quilo${no && no !== 'clin' ? '. Agora o Ímpetu não corta a sua comida' : ''}.`);
  const d = !k ? nuL('Deporte: no has elegido ninguno, así que se usa el reparto de un deporte de equipo.', 'Sport: you haven’t chosen one, so the split for a team sport is used.', 'Esporte: você não escolheu nenhum, então se usa a divisão de um esporte coletivo.')
    : st === 'res' ? nuL(`Deporte, ${esc(T(SPORTS[k].n))} (de resistencia): menos grasa para dejar sitio a los carbohidratos, el combustible de los esfuerzos largos.`, `Sport, ${esc(T(SPORTS[k].n))} (endurance): less fat to make room for carbohydrate, the fuel for long efforts.`, `Esporte, ${esc(T(SPORTS[k].n))} (de resistência): menos gordura para dar lugar aos carboidratos, o combustível dos esforços longos.`)
    : st === 'eq' ? nuL(`Deporte, ${esc(T(SPORTS[k].n))} (intermitente): un reparto intermedio, con carbohidratos suficientes para repetir esfuerzos intensos.`, `Sport, ${esc(T(SPORTS[k].n))} (intermittent): a middle split, with enough carbohydrate to repeat intense efforts.`, `Esporte, ${esc(T(SPORTS[k].n))} (intermitente): uma divisão intermediária, com carboidratos suficientes para repetir esforços intensos.`)
    : nuL(`Deporte, ${esc(T(SPORTS[k].n))} (de fuerza, potencia o técnica): algo más de grasa y de proteína; los carbohidratos, moderados.`, `Sport, ${esc(T(SPORTS[k].n))} (strength, power or skill): a little more fat and protein; moderate carbohydrate.`, `Esporte, ${esc(T(SPORTS[k].n))} (de força, potência ou técnica): um pouco mais de gordura e de proteína; carboidratos moderados.`);
  const c = cu.de === 'menor' ? nuL('Tipo de cuerpo: con menos de 18 años, o sin fecha de nacimiento, el cuerpo no se clasifica ni cambia la comida.', 'Body type: under 18, or with no date of birth, the body is not classified and does not change the food.', 'Tipo de corpo: com menos de 18 anos, ou sem data de nascimento, o corpo não é classificado nem muda a comida.')
    : cu.c === 'ecto' ? nuL('Tipo de cuerpo, ectomorfo: 3 puntos menos de grasa, que pasan a carbohidratos.', 'Body type, ectomorph: 3 points less fat, moved to carbohydrate.', 'Tipo de corpo, ectomorfo: 3 pontos a menos de gordura, que passam para carboidratos.')
    : cu.c === 'endo' ? nuL('Tipo de cuerpo, endomorfo: un poco más de proteína (0,2 g por kilo, hasta 2,4) y 3 puntos más de grasa, que salen de los carbohidratos.', 'Body type, endomorph: a little more protein (0.2 g per kilo, up to 2.4) and 3 points more fat, taken from carbohydrate.', 'Tipo de corpo, endomorfo: um pouco mais de proteína (0,2 g por quilo, até 2,4) e 3 pontos a mais de gordura, que saem dos carboidratos.')
    : cu.c === 'meso' ? nuL('Tipo de cuerpo, mesomorfo o intermedio: no cambia nada.', 'Body type, mesomorph or in between: nothing changes.', 'Tipo de corpo, mesomorfo ou intermediário: nada muda.')
    : nuL('Tipo de cuerpo: sin elegir, así que no cambia nada.', 'Body type: not chosen, so nothing changes.', 'Tipo de corpo: sem escolher, então nada muda.');
  return [o, d, c];
}
function dtTarjeta(a, day) {
  const B = $('#dtBox'); if (!B || $('#dtCard').classList.contains('hide')) return;
  const T0 = nBase(a), kg = a.kg, ad = esAdulto(a), clin = nuClin(a), t = dtTipo(a), ab = (k, def) => (DT.abre[k] ?? def) ? ' open' : '';
  if (!isFinite(T0.kcal)) { B.innerHTML = `<p>${nuL('Faltan el peso o la estatura. Escríbelos en la ficha del atleta y vuelve.', 'Weight or height is missing. Add them to the athlete’s details and come back.', 'Falta o peso ou a altura. Informe na ficha do atleta e volte.')}</p>`; return; }
  if (nuTca(a)) { B.innerHTML = `<p><b>${nuL('Aquí no te propongo dietas.', 'I won’t suggest diets here.', 'Aqui eu não proponho dietas.')}</b> ${nuL('Cuando la comida o el peso causan angustia, seguir una dieta o contar cifras puede empeorar las cosas. Lo que respondiste en tu valoración lo lleva mejor un profesional.', 'When food or weight cause distress, following a diet or counting figures can make things worse. What you answered in your assessment is better handled by a professional.', 'Quando a comida ou o peso causam angústia, seguir uma dieta ou contar números pode piorar as coisas. O que você respondeu na avaliação é melhor acompanhado por um profissional.')}</p>
<p>${nuL('Habla con un médico o un psicólogo, y con alguien de confianza. En Psicología › Pedir ayuda están las líneas de atención.', 'Talk to a doctor or a psychologist, and to someone you trust. Psychology › Get help has the helplines.', 'Fale com um médico ou psicólogo, e com alguém de confiança. Em Psicologia › Pedir ajuda estão as linhas de atendimento.')}</p>
<div class="row"><button data-nuayuda class="mark set" style="flex:1">${nuL('Pedir ayuda', 'Get help', 'Pedir ajuda')}</button></div>`; return; }
  const Th = nTarget(a, day), tp = typeof nuTipo === 'function' ? nuTipo(a, day).t : 'nor', c = CHO[dtSt(a)], rango = (X, s = ' ') => kg > 0 && X.cho / kg < c[0] - 0.3 ? s + nuL(`Da ${fx(X.cho / kg, 1)} g de carbohidratos por kilo en un día normal, por debajo de lo que pide un deporte ${c[4]} (${c[0]}–${c[1]} g por kilo): si entrenas casi a diario, sube «Actividad» en tu objetivo o elige una dieta con más carbohidratos.`, `It gives ${fx(X.cho / kg, 1)} g of carbohydrate per kilo on a normal day, below what a ${dtL(DT_ST[dtSt(a)])} sport asks for (${c[0]}–${c[1]} g per kilo): if you train almost daily, raise “Activity” in your target or choose a diet with more carbohydrate.`, `Dá ${fx(X.cho / kg, 1)} g de carboidratos por quilo num dia normal, abaixo do que pede um esporte ${dtL(DT_ST[dtSt(a)])} (${c[0]}–${c[1]} g por quilo): se treina quase todo dia, aumente “Atividade” na sua meta ou escolha uma dieta com mais carboidratos.`) : '';
  // 1 · la dieta de ahora
  const hAhora = `<div class="nuK dtAhora"><h3><i>1</i>${nuL('Tu dieta ahora', 'Your diet now', 'A sua dieta agora')}</h3>
<p><b style="font-size:17px">${dtL(DT_T[t].n)}</b></p><p>${dtL(DT_T[t].d)}</p>
${dtBarra(Th, kg)}
<p class="mut">${nuL(`Objetivo de hoy: ${fx(Th.kcal, 0)} kcal (${typeof nuTipoN === 'function' ? nuTipoN(tp).toLowerCase() : ''}). La dieta reparte esas calorías; no las cambia. Los días fuertes y los de descanso mueven los carbohidratos.`, `Today’s target: ${fx(Th.kcal, 0)} kcal (${typeof nuTipoN === 'function' ? nuTipoN(tp).toLowerCase() : ''}). The diet splits those calories; it doesn’t change them. Hard days and rest days move the carbohydrate.`, `Meta de hoje: ${fx(Th.kcal, 0)} kcal (${typeof nuTipoN === 'function' ? nuTipoN(tp).toLowerCase() : ''}). A dieta divide essas calorias; não as muda. Os dias fortes e os de descanso mexem nos carboidratos.`)}</p>
${t !== 'equ' && DT_T[t].ojo ? `<p class="dtOjo" style="font-size:13.5px">${dtL(DT_T[t].ojo)}</p>` : ''}
<div class="row"><button data-dtir="plan" class="mark set" style="flex:1">${nuL('Ver mi plan de comidas', 'See my meal plan', 'Ver o meu plano de refeições')}</button>${t !== 'equ' ? `<button data-dtt="equ" style="flex:1">${nuL('Volver a la equilibrada', 'Back to balanced', 'Voltar à equilibrada')}</button>` : ''}</div>
<p class="mut">${nuL('Los planes de comidas que ya guardaste no cambian solos: toca «Rehacer el plan de este día» para que sigan tu dieta.', 'Meal plans you already saved don’t change by themselves: tap “Redo this day’s plan” so they follow your diet.', 'Os planos de refeições já salvos não mudam sozinhos: toque em “Refazer o plano deste dia” para que sigam a sua dieta.')}</p></div>`;
  // 2 · la personalizada
  const no = nNoBaja(a), g = nObj(a), k = sportOf(a), cu = dtCuerpo(a), Tp = dtCalc(a, 'per', T0), noPer = dtDisp(a, 'per'), P = dtPorque(a);
  const inObj = `<div class="dtIn"><b>${nuL('Tu objetivo', 'Your goal', 'O seu objetivo')}</b><div class="row"><label style="flex:1"><select data-dtobj>${[[0.85, nuL('Perder grasa', 'Lose fat', 'Perder gordura')], [1, nuL('Mantener el peso', 'Maintain weight', 'Manter o peso')], [1.1, nuL('Ganar músculo', 'Build muscle', 'Ganhar músculo')]].map(([v, n]) => `<option value="${v}"${v === g ? ' selected' : ''}${v < 1 && no ? ' disabled hidden' : ''}>${n}</option>`).join('')}</select></label></div>
${no ? `<p class="mut">${esc(T(N_NOBAJA[no]))}</p>` : ''}</div>`;
  const inDep = `<div class="dtIn"><b>${nuL('Tu deporte', 'Your sport', 'O seu esporte')}</b><div class="row"><span style="flex:1;font-size:14.5px">${k ? `${esc(T(SPORTS[k].n))} <span class="mut">· ${dtL(DT_ST[dtSt(a)])}</span>` : `<span class="mut">${nuL('Sin elegir', 'Not chosen', 'Sem escolher')}</span>`}</span><button data-dtir="sport" style="flex:none">${k ? nuL('Cambiar', 'Change', 'Trocar') : nuL('Elegir deporte', 'Choose sport', 'Escolher esporte')}</button></div></div>`;
  const inCu = cu.de === 'menor' ? '' : `<div class="dtIn"><b>${nuL('Tu tipo de cuerpo', 'Your body type', 'O seu tipo de corpo')}</b>
${cu.so ? `<p class="mut">${nuL('Tu somatotipo medido', 'Your measured somatotype', 'O seu somatotipo medido')}: <b style="color:var(--tx)">${esc(T(somaClass(cu.so.soma)))}</b> (${cu.so.soma.map(x => fx(x, 1)).join(' – ')}) → ${dtL(DT_C[dtDeSoma(cu.so.soma)][0]).toLowerCase()}.${cu.de === 'mano' ? ` <button data-dtmed style="padding:4px 10px;min-height:0">${nuL('Usar el medido', 'Use the measured one', 'Usar o medido')}</button>` : ''}</p>` : `<p class="mut">${nuL('Elige el que más se parece a ti, o mídelo con 8 medidas en la herramienta Somatotipo.', 'Pick the one most like you, or measure it with 8 measurements in the Somatotype tool.', 'Escolha o que mais parece com você, ou meça com 8 medidas na ferramenta Somatotipo.')}</p>`}
<div class="dtSeg">${Object.entries(DT_C).map(([key, [n, d]]) => `<button data-dtc="${key}" aria-pressed="${cu.c === key}">${dtL(n)}<small>${dtL(d)}</small></button>`).join('')}</div>
${cu.so ? '' : `<div class="row"><button data-dtir="soma" style="flex:1">${nuL('Medir mi somatotipo', 'Measure my somatotype', 'Medir o meu somatotipo')}</button></div>`}</div>`;
  const hPer = `<div class="nuK dtPer${t === 'per' ? ' dtOn' : ''}"${t === 'per' ? ' style="border-color:var(--acc)"' : ''}><h3><i>2</i>${nuL('Tu dieta personalizada', 'Your personalised diet', 'A sua dieta personalizada')}</h3>
<p class="mut">${nuL('Sale de tres cosas tuyas. Cámbialas aquí y el reparto se recalcula.', 'It comes from three things about you. Change them here and the split is recalculated.', 'Sai de três coisas suas. Mude aqui e a divisão é recalculada.')}</p>
${inObj}${inDep}${inCu}
<div class="dtIn"><b>${nuL('Tu reparto, en un día normal', 'Your split, on a normal day', 'A sua divisão, num dia normal')}</b>${dtBarra(Tp, kg)}
<ul class="dtPor">${P.map(x => `<li>${x}</li>`).join('')}</ul>
${rango(Tp, '') ? `<p class="mut">${rango(Tp, '')}</p>` : ''}
${ad ? `<p class="mut">${nuL('El tipo de cuerpo solo mueve un poco el punto de partida. No está demostrado que cada tipo de cuerpo necesite una dieta distinta: lo que manda es cómo responden tu peso y tu rendimiento, y eso lo ve la revisión de tu semana en «Tu nutricionista».', 'Body type only nudges the starting point. It has not been shown that each body type needs a different diet: what counts is how your weight and performance respond, and the weekly review in “Your nutritionist” watches that.', 'O tipo de corpo só mexe um pouco no ponto de partida. Não está demonstrado que cada tipo de corpo precise de uma dieta diferente: o que manda é como respondem o seu peso e o seu rendimento, e isso a revisão da sua semana em “Seu nutricionista” acompanha.')}</p>` : ''}</div>
${noPer ? `<p class="mut">${dtL(DT_NO[noPer])}</p>` : `<div class="row"><button data-dtt="per" class="mark${t === 'per' ? '' : ' set'}" style="flex:1"${t === 'per' ? ' disabled' : ''}>${t === 'per' ? nuL('En uso ✓', 'In use ✓', 'Em uso ✓') : nuL('Usar mi dieta personalizada', 'Use my personalised diet', 'Usar a minha dieta personalizada')}</button></div>`}</div>`;
  // 3 · los otros tipos
  const hTipos = `<div class="nuK"><h3><i>3</i>${nuL('Otros tipos de dieta', 'Other diet types', 'Outros tipos de dieta')}</h3>
<p class="mut">${nuL('Toca uno para ver qué es, para quién sirve y cómo quedaría tu reparto en un día normal.', 'Tap one to see what it is, who it suits and what your split would look like on a normal day.', 'Toque em um para ver o que é, para quem serve e como ficaria a sua divisão num dia normal.')}</p>
${DT_ORD.filter(x => x !== 'per').map(x => { const D = DT_T[x], nd = dtDisp(a, x), on = t === x, X = dtCalc(a, x, T0);
    return `<details class="dtT${on ? ' on' : ''}${nd ? ' no' : ''}" data-dtab="${x}"${ab(x, false)}><summary><span>${dtL(D.n)}</span>${on ? `<em class="on">${nuL('En uso', 'In use', 'Em uso')}</em>` : nd ? `<em class="no">${nuL('No disponible', 'Not available', 'Indisponível')}</em>` : ''}</summary>
<p>${dtL(D.d)}</p><p class="mut">${dtL(D.q)}</p>
${nd ? `<p><b>${dtL(DT_NO[nd])}</b></p>` : `${dtBarra(X, kg)}
<p><b>${nuL('Más de', 'More of', 'Mais de')}:</b> ${dtL(D.mas)}</p>${D.men ? `<p><b>${nuL('Menos de', 'Less of', 'Menos de')}:</b> ${dtL(D.men)}</p>` : ''}
${D.ojo ? `<p class="dtOjo"><b>${nuL('Cuidado', 'Careful', 'Cuidado')}:</b> ${dtL(D.ojo)}${x === 'vegan' && !ad ? ' ' + nuL('Con menos de 18 años, que la acompañe un pediatra o un nutricionista.', 'Under 18, have a paediatrician or a dietitian follow it.', 'Com menos de 18 anos, que um pediatra ou nutricionista acompanhe.') : ''}</p>` : ''}
${rango(X, '') ? `<p class="mut">${rango(X, '')}</p>` : ''}${D.plan ? `<p class="mut">${dtL(D.plan)}</p>` : ''}
<div class="row"><button data-dtt="${x}" class="mark${on ? '' : ' set'}" style="flex:1"${on ? ' disabled' : ''}>${on ? nuL('En uso ✓', 'In use ✓', 'Em uso ✓') : nuL('Elegir esta dieta', 'Choose this diet', 'Escolher esta dieta')}</button></div>`}</details>`; }).join('')}
${clin.length ? '' : `<p class="mut">${nuL('¿No comes algún alimento por alergia o por gusto? Eso va aparte, en «Alergias y dietas».', 'Is there a food you don’t eat because of an allergy or taste? That is separate, in “Allergies and diets”.', 'Não come algum alimento por alergia ou por gosto? Isso fica à parte, em “Alergias e dietas”.')} <button data-dtir="plan" style="padding:4px 10px;min-height:0">${nuL('Abrir', 'Open', 'Abrir')}</button></p>`}</div>`;
  // 4 · lo que no se ofrece
  const hNo = `<details class="nuK" data-dtab="noof"${ab('noof', false)}><summary><h3 style="display:inline-flex"><i>4</i>${nuL('Dietas que Ímpetu no ofrece, y por qué', 'Diets Ímpetu does not offer, and why', 'Dietas que o Ímpetu não oferece, e por quê')}</h3></summary>
<ul><li><b>${nuL('Cetogénica (keto)', 'Ketogenic (keto)', 'Cetogênica (keto)')}:</b> ${nuL('casi sin carbohidratos. En deportistas baja el rendimiento en los esfuerzos intensos, que son los que deciden casi todas las competiciones (Burke 2017 y 2020).', 'almost no carbohydrate. In athletes it lowers performance in intense efforts, the ones that decide almost every competition (Burke 2017 and 2020).', 'quase sem carboidratos. Em atletas reduz o rendimento nos esforços intensos, que são os que decidem quase todas as competições (Burke 2017 e 2020).')}</li>
<li><b>${nuL('Detox, de jugos o de un solo alimento', 'Detox, juice or single-food diets', 'Detox, de sucos ou de um só alimento')}:</b> ${nuL('no hay pruebas de que limpien nada, y dejan al cuerpo sin proteína ni energía para entrenar.', 'there is no evidence they cleanse anything, and they leave the body without protein or energy to train.', 'não há provas de que limpem nada, e deixam o corpo sem proteína nem energia para treinar.')}</li>
<li><b>${nuL('Muy bajas en calorías o para bajar rápido', 'Very low-calorie or rapid weight-loss diets', 'Muito baixas em calorias ou para emagrecer rápido')}:</b> ${nuL('Ímpetu nunca recorta más de 500 kcal al día: recortar más cuesta músculo, salud y rendimiento (Mountjoy 2023).', 'Ímpetu never cuts more than 500 kcal a day: cutting more costs muscle, health and performance (Mountjoy 2023).', 'O Ímpetu nunca corta mais de 500 kcal por dia: cortar mais custa músculo, saúde e rendimento (Mountjoy 2023).')}</li>
<li><b>${nuL('Ayuno intermitente', 'Intermittent fasting', 'Jejum intermitente')}:</b> ${nuL('no es un tipo de dieta sino un horario; tiene su propia ficha en Nutrición, con sus avisos.', 'it is not a type of diet but a schedule; it has its own card in Nutrition, with its warnings.', 'não é um tipo de dieta e sim um horário; tem a sua própria ficha em Nutrição, com os seus avisos.')}</li></ul>
<p class="mut">${nuL('Ímpetu no diagnostica ni trata: esta guía es la de un deportista sano. Fuentes: nutrición y rendimiento (Thomas, Erdman y Burke 2016), carbohidratos (Burke 2011), proteína (Morton 2018; Jäger 2017; Hector y Phillips 2018), dieta mediterránea (Estruch 2018), dietas vegetarianas (Melina 2016; Rogerson 2017), dietas bajas en carbohidratos y cetogénicas (Burke 2017 y 2020) y somatotipo (Carter y Heath 1990). Los gramos por kilo y los porcentajes de cada tipo, y el pequeño ajuste por tipo de cuerpo, son criterios propios de Ímpetu dentro de esas guías.', 'Ímpetu does not diagnose or treat: this guidance is for a healthy athlete. Sources: nutrition and performance (Thomas, Erdman and Burke 2016), carbohydrate (Burke 2011), protein (Morton 2018; Jäger 2017; Hector and Phillips 2018), Mediterranean diet (Estruch 2018), vegetarian diets (Melina 2016; Rogerson 2017), low-carbohydrate and ketogenic diets (Burke 2017 and 2020) and somatotype (Carter and Heath 1990). The grams per kilo and percentages of each type, and the small body-type adjustment, are Ímpetu’s own criteria within those guidelines.', 'O Ímpetu não diagnostica nem trata: este guia é o de um atleta saudável. Fontes: nutrição e rendimento (Thomas, Erdman e Burke 2016), carboidratos (Burke 2011), proteína (Morton 2018; Jäger 2017; Hector e Phillips 2018), dieta mediterrânea (Estruch 2018), dietas vegetarianas (Melina 2016; Rogerson 2017), dietas baixas em carboidratos e cetogênicas (Burke 2017 e 2020) e somatotipo (Carter e Heath 1990). Os gramas por quilo e as porcentagens de cada tipo, e o pequeno ajuste por tipo de corpo, são critérios próprios do Ímpetu dentro dessas diretrizes.')}</p></details>`;
  B.innerHTML = `<p class="mut" style="margin-top:0">${nuL('Elige cómo se reparte lo que comes: una dieta hecha para ti o uno de los tipos de dieta. Se guarda solo en este teléfono.', 'Choose how what you eat is split: a diet made for you or one of the diet types. It is kept only on this phone.', 'Escolha como se divide o que você come: uma dieta feita para você ou um dos tipos de dieta. Fica só neste telefone.')}${ad ? '' : ' ' + nuL('Con menos de 18 años, o sin fecha de nacimiento, aquí no hay dietas para bajar de peso ni dietas que quiten un nutriente.', 'Under 18, or with no date of birth, there are no weight-loss diets here and no diets that cut out a nutrient.', 'Com menos de 18 anos, ou sem data de nascimento, aqui não há dietas para emagrecer nem dietas que tirem um nutriente.')}</p>
${clin.length ? `<p><b>${dtL(DT_NO.clin)}</b></p>` : ''}` + hAhora + (clin.length ? '' : hPer) + hTipos + hNo;
}
// la línea bajo los anillos del objetivo: qué dieta se usa, con un botón para cambiarla
function dtLinea(a) {
  $('#dtLin')?.remove(); const D = $('#nuDia') ?? $('#nSum'); if (!D || !isFinite(nBase(a).kcal) || nuTca(a)) return;
  D.insertAdjacentHTML('beforeend', `<p id="dtLin" translate="no"><span>${nuL('Tu dieta', 'Your diet', 'A sua dieta')}: <b>${dtL(DT_T[dtTipo(a)].n)}</b></span><button data-dtabre>${nuL('Cambiar', 'Change', 'Trocar')}</button></p>`);
  $('#dtLin [data-dtabre]').onclick = () => subOpen(dtIdx());
}
// se llama al final de renderNutri (app.js), después de nuPinta
function dtPinta(a, day) { dtCss(); dtMonta(); dtLinea(a); dtTarjeta(a, day); }
function dtClic(e) {
  const a = athlete(), b = e.target.closest('button'); if (!b) return;
  if (b.dataset.dtt) return dtElige(a, b.dataset.dtt);
  if (b.dataset.dtc) { nuSet(a, S => { S.die = { ...(S.die ?? {}), c: b.dataset.dtc }; }); return renderNutri(); }
  if (b.dataset.dtmed != null) { nuSet(a, S => { if (S.die) delete S.die.c; }); return renderNutri(); }
  if (b.dataset.nuayuda != null) { if (typeof asisIr === 'function') return asisIr('psi:ayuda'); return setMode('psico'); }
  const k = b.dataset.dtir; if (!k) return;
  if (k === 'plan') return subOpen(2);
  if (k === 'sport') return typeof editSport === 'function' ? editSport(a, false) : null;
  if (k === 'soma') { const x = TOOLS.find(y => y.t.startsWith('Somatotipo')); if (x) { const was = mode; setMode('tools'); if (mode !== was && typeof tabPon === 'function') tabPon(was); toolOpen(x); } }
}
function dtCambio(e) {
  const x = e.target; if (x.dataset.dtobj == null) return;
  const s = $('#nGoal'); if (!s) return; s.value = x.value; s.dispatchEvent(new Event('change'));   // el mismo camino que el selector «Objetivo» de arriba, con sus cuidados
}
dtCss(); dtMonta();
