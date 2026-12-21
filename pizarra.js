// ---------- Pizarra táctica: jugadas y posiciones de cada deporte de equipo ----------
// Campo a escala (metros), fichas que se arrastran, flechas de carrera y de pase, jugadas por pasos que se pueden ver animadas.
// Las jugadas se guardan en este teléfono (localStorage 'saltolab_pizarra', por deporte). Depende de app.js (esc, $, pedir, pregunta, aviso, sonido).
const PZ_KEY = 'saltolab_pizarra';
const PZ = { sp: '', j: null, i: 0, modo: 'mover', arr: null, fl: null, anim: 0 };
const pzT = s => s;   // el diccionario de la página traduce al mostrar
const PZ_COL = { a: '#2e8bff', b: '#ff5a4e', o: '#ffffff', linea: 'rgba(255,255,255,.85)', carrera: '#ffffff', pase: '#ffd23f' };
// campos: ancho y alto en metros, color del suelo y líneas
const pzC = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`, pzR = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const pzP = d => `<path d="${d}"/>`;
const PZ_CAMPO = {
  futbol: { w: 105, h: 68, s: '#2f7d4a', l: () => pzR(0, 0, 105, 68) + pzP('M52.5 0V68') + pzC(52.5, 34, 9.15) + pzR(0, 13.84, 16.5, 40.32) + pzR(88.5, 13.84, 16.5, 40.32)
      + pzR(0, 24.84, 5.5, 18.32) + pzR(99.5, 24.84, 5.5, 18.32) + pzP('M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3') + pzP('M88.5 26.7A9.15 9.15 0 0 0 88.5 41.3') + pzR(-1.5, 30.34, 1.5, 7.32) + pzR(105, 30.34, 1.5, 7.32) },
  futsal: { w: 40, h: 20, s: '#3a6fa8', l: () => pzR(0, 0, 40, 20) + pzP('M20 0V20') + pzC(20, 10, 3) + pzP('M0 2.5A6 6 0 0 1 6 8.5V11.5A6 6 0 0 1 0 17.5') + pzP('M40 2.5A6 6 0 0 0 34 8.5V11.5A6 6 0 0 0 40 17.5') + pzR(-.8, 8.5, .8, 3) + pzR(40, 8.5, .8, 3) },
  balonmano: { w: 40, h: 20, s: '#3a6fa8', l: () => pzR(0, 0, 40, 20) + pzP('M20 0V20') + pzP('M0 2.5A6 6 0 0 1 6 8.5V11.5A6 6 0 0 1 0 17.5') + pzP('M40 2.5A6 6 0 0 0 34 8.5V11.5A6 6 0 0 0 40 17.5')
      + `<path stroke-dasharray="1 .8" d="M0 -.5A9 9 0 0 1 9 8.5V11.5A9 9 0 0 1 0 20.5M40 -.5A9 9 0 0 0 31 8.5V11.5A9 9 0 0 0 40 20.5"/>` + pzP('M7 9.5V10.5M33 9.5V10.5') + pzR(-.8, 8.5, .8, 3) + pzR(40, 8.5, .8, 3) },
  baloncesto: { w: 28, h: 15, s: '#c98d4e', l: () => pzR(0, 0, 28, 15) + pzP('M14 0V15') + pzC(14, 7.5, 1.8) + pzR(0, 5.05, 5.8, 4.9) + pzR(22.2, 5.05, 5.8, 4.9) + pzC(5.8, 7.5, 1.8) + pzC(22.2, 7.5, 1.8)
      + pzP('M0 .9H2.99A6.75 6.75 0 0 1 2.99 14.1H0') + pzP('M28 .9H25.01A6.75 6.75 0 0 0 25.01 14.1H28') + pzC(1.575, 7.5, .23) + pzC(26.425, 7.5, .23) },
  voleibol: { w: 18, h: 9, s: '#d58a3c', l: () => pzR(0, 0, 18, 9) + pzP('M6 0V9M12 0V9') + `<path stroke-width="3" d="M9 -.6V9.6"/>` },
  rugby: { w: 120, h: 70, s: '#2f7d4a', l: () => pzR(0, 0, 120, 70) + pzP('M10 0V70M110 0V70M32 0V70M88 0V70M60 0V70') + `<path stroke-dasharray="2 2" d="M50 0V70M70 0V70M10 5H110M10 65H110M10 15H110M10 55H110"/>` },
  ultimate: { w: 100, h: 37, s: '#2f7d4a', l: () => pzR(0, 0, 100, 37) + pzP('M18 0V37M82 0V37') + pzP('M36 18H37M63 18H64') },
  beisbol: { w: 120, h: 110, s: '#2f7d4a', l: () => `<path fill="#b9824b" stroke="none" d="M60 101L33 74A38 38 0 0 1 87 74Z"/>` + pzP('M60 101L1 42M60 101L119 42') + pzP('M1 42A84 84 0 0 1 119 42')
      + pzP('M60 101L79.4 81.6L60 62.2L40.6 81.6Z') + pzC(60, 82, 2.7) + pzR(78.4, 80.6, 2, 2) + pzR(59, 61.2, 2, 2) + pzR(39.6, 80.6, 2, 2) + pzP('M58.8 100.2H61.2L61.2 101.4L60 102.4L58.8 101.4Z') }
};
// posiciones (fracción del campo: x a lo largo, y a lo ancho). B, si falta, es A reflejado.
const PZ_SH = (A, dx = .05, dy = .07) => A.map(([x, y]) => [x + dx, y + dy]);
const PZ_FORM = {
  futbol: [
    { n: '4-4-2', A: [[.04, .5], [.17, .15], [.15, .38], [.15, .62], [.17, .85], [.3, .15], [.28, .38], [.28, .62], [.3, .85], [.44, .4], [.44, .6]] },
    { n: '4-3-3', A: [[.04, .5], [.17, .15], [.15, .38], [.15, .62], [.17, .85], [.3, .3], [.27, .5], [.3, .7], [.43, .18], [.46, .5], [.43, .82]] },
    { n: '3-5-2', A: [[.04, .5], [.15, .28], [.14, .5], [.15, .72], [.3, .1], [.27, .35], [.25, .5], [.27, .65], [.3, .9], [.44, .4], [.44, .6]] }],
  futsal: [
    { n: '3-1', A: [[.04, .5], [.15, .5], [.28, .2], [.28, .8], [.42, .5]] },
    { n: '2-2', A: [[.04, .5], [.16, .3], [.16, .7], [.36, .3], [.36, .7]] },
    { n: '4-0', A: [[.04, .5], [.3, .12], [.24, .38], [.24, .62], [.3, .88]] }],
  baloncesto: [
    { n: 'Ataque 5 abiertos', A: [[.62, .5], [.7, .15], [.7, .85], [.93, .06], [.93, .94]], B: [[.67, .5], [.75, .2], [.75, .8], [.9, .14], [.9, .86]] },
    { n: 'Ataque 4 abiertos y 1 dentro', A: [[.62, .5], [.68, .12], [.68, .88], [.93, .08], [.86, .6]], B: [[.67, .5], [.73, .18], [.73, .82], [.9, .16], [.9, .58]] },
    { n: 'Defensa en zona 2-3', A: [[.62, .5], [.7, .15], [.7, .85], [.93, .06], [.93, .94]], B: [[.8, .35], [.8, .65], [.92, .2], [.94, .5], [.92, .8]] }],
  voleibol: [
    { n: 'Posiciones base', A: [[.17, .83], [.42, .83], [.42, .5], [.42, .17], [.17, .17], [.17, .5]] },
    { n: 'Recepción en W', A: [[.34, .86], [.46, .72], [.32, .5], [.34, .14], [.16, .32], [.16, .68]] },
    { n: 'Recepción de 3', A: [[.22, .8], [.46, .72], [.45, .5], [.45, .28], [.22, .2], [.22, .5]] }],
  balonmano: [
    { n: 'Ataque 3-3 contra defensa 6-0', A: [[.04, .5], [.95, .08], [.72, .22], [.68, .5], [.72, .78], [.95, .92], [.85, .5]], B: [[.97, .5], [.84, .1], [.84, .26], [.84, .42], [.84, .58], [.84, .74], [.84, .9]] },
    { n: 'Ataque 2-4 contra defensa 6-0', A: [[.04, .5], [.95, .08], [.7, .35], [.7, .65], [.95, .92], [.85, .38], [.85, .62]], B: [[.97, .5], [.84, .1], [.84, .26], [.84, .42], [.84, .58], [.84, .74], [.84, .9]] },
    { n: 'Defensa 5-1', A: [[.04, .5], [.95, .08], [.72, .22], [.68, .5], [.72, .78], [.95, .92], [.85, .5]], B: [[.97, .5], [.84, .12], [.84, .31], [.84, .5], [.84, .69], [.84, .88], [.74, .5]] }],
  rugby: [
    { n: 'Melé y línea de tres cuartos', A: [[.47, .46], [.47, .5], [.47, .54], [.44, .42], [.44, .47], [.44, .53], [.44, .58], [.41, .5], [.46, .62], [.4, .7], [.36, .76], [.33, .82], [.3, .9], [.36, .1], [.22, .5]] },
    { n: 'Touch (line-out)', A: [[.48, .03], [.46, .12], [.46, .17], [.46, .22], [.46, .27], [.46, .32], [.46, .37], [.46, .42], [.43, .47], [.4, .55], [.37, .63], [.34, .71], [.31, .82], [.36, .95], [.22, .6]] }],
  ultimate: [
    { n: 'Stack vertical', A: [[.3, .5], [.27, .66], [.4, .5], [.48, .5], [.56, .5], [.64, .5], [.72, .5]], B: PZ_SH([[.3, .5], [.27, .66], [.4, .5], [.48, .5], [.56, .5], [.64, .5], [.72, .5]]) },
    { n: 'Stack horizontal', A: [[.3, .3], [.3, .5], [.3, .7], [.55, .1], [.55, .37], [.55, .63], [.55, .9]], B: PZ_SH([[.3, .3], [.3, .5], [.3, .7], [.55, .1], [.55, .37], [.55, .63], [.55, .9]]) }],
  beisbol: [
    { n: 'Defensa estándar', A: [[.5, .74], [.5, .96], [.68, .62], [.6, .48], [.4, .48], [.32, .62], [.2, .26], [.5, .12], [.8, .26]], B: [[.46, .9]] },
    { n: 'Corredor en primera', A: [[.5, .74], [.5, .96], [.66, .72], [.59, .52], [.42, .52], [.32, .64], [.2, .26], [.5, .12], [.8, .26]], B: [[.46, .9], [.62, .74]] }]
};
// biblioteca: formaciones, estructuras y jugadas ya hechas de cada deporte (los textos se traducen con el diccionario de la página)
const PZ_DATOS = {"na":{"futbol":[["1","3","4","5","2","11","6","8","7","10","9"],["1","3","4","5","2","8","6","10","11","9","7"],["1","4","5","6","3","8","6","10","2","11","9"]],"futsal":[["1","2","3","4","5"],["1","2","3","4","5"],["1","2","3","4","5"]],"balonmano":[["Po","EI","LI","C","LD","ED","Pi"],["Po","EI","LI","LD","ED","Pi","Pi"],["Po","EI","LI","C","LD","ED","Pi"]],"baloncesto":[null,null,null],"voleibol":[null,null,null],"rugby":[["1","2","3","6","4","5","7","8","9","10","12","13","14","11","15"],["2","1","4","5","6","3","7","8","9","10","12","13","14","11","15"]],"ultimate":[null,null],"beisbol":[["1","2","3","4","6","5","7","8","9"],["1","2","3","4","6","5","7","8","9"]]},"forms":{"futbol":[{"n":"4-2-3-1","d":"Dos medios defensivos protegen a la defensa y tres mediapuntas juegan detrás de un solo delantero.","A":[[0.04,0.5],[0.17,0.15],[0.15,0.38],[0.15,0.62],[0.17,0.85],[0.27,0.4],[0.27,0.6],[0.4,0.15],[0.4,0.5],[0.4,0.85],[0.48,0.5]],"na":["1","3","4","5","2","6","8","11","10","7","9"]},{"n":"4-1-4-1","d":"Un solo medio defensivo entre líneas y cuatro medios por delante: muy usado para defender compacto y salir rápido.","A":[[0.04,0.5],[0.17,0.15],[0.15,0.38],[0.15,0.62],[0.17,0.85],[0.25,0.5],[0.36,0.12],[0.34,0.38],[0.34,0.62],[0.36,0.88],[0.47,0.5]],"na":["1","3","4","5","2","6","11","8","10","7","9"]},{"n":"5-3-2","d":"Tres centrales y dos carrileros que defienden en línea de cinco y suben por las bandas al atacar.","A":[[0.04,0.5],[0.22,0.08],[0.14,0.3],[0.13,0.5],[0.14,0.7],[0.22,0.92],[0.3,0.3],[0.28,0.5],[0.3,0.7],[0.44,0.4],[0.44,0.6]],"na":["1","3","4","5","6","2","8","10","7","11","9"]},{"n":"3-4-3","d":"Tres defensas, cuatro en el medio y tres delanteros: mucha gente arriba para presionar y atacar.","A":[[0.04,0.5],[0.15,0.28],[0.14,0.5],[0.15,0.72],[0.3,0.1],[0.27,0.38],[0.27,0.62],[0.3,0.9],[0.44,0.15],[0.47,0.5],[0.44,0.85]],"na":["1","4","5","6","3","8","10","2","11","9","7"]}],"futsal":[],"balonmano":[{"n":"Defensa 6-0","d":"Los seis defensores en línea junto al área: cierra bien los lanzamientos cercanos y obliga al rival a tirar de lejos.","A":[[0.03,0.5],[0.1,0.16],[0.17,0.3],[0.2,0.42],[0.2,0.58],[0.17,0.7],[0.1,0.84]],"na":["Po","1","2","3","4","5","6"],"B":[[0.97,0.5],[0.05,0.08],[0.3,0.22],[0.34,0.5],[0.3,0.78],[0.05,0.92],[0.165,0.5]],"nb":["Po","EI","LI","C","LD","ED","Pi"]},{"n":"Defensa 3-2-1","d":"Tres en la línea del área, dos más adelante y un avanzado que molesta al central rival. Es una defensa abierta y agresiva.","A":[[0.03,0.5],[0.12,0.18],[0.17,0.5],[0.12,0.82],[0.25,0.3],[0.25,0.7],[0.3,0.5]],"na":["Po","1","2","3","4","5","6"],"B":[[0.97,0.5],[0.05,0.08],[0.32,0.2],[0.38,0.5],[0.32,0.8],[0.05,0.92],[0.17,0.37]],"nb":["Po","EI","LI","C","LD","ED","Pi"]}],"baloncesto":[{"n":"Defensa individual","d":"Cada defensor sigue a un atacante y se coloca entre él y el aro.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.68,0.5],[0.75,0.21],[0.75,0.79],[0.92,0.14],[0.92,0.86]]},{"n":"Defensa en zona 3-2","d":"Tres defensores arriba y dos cerca del aro, cada uno cuida un espacio. Frena los tiros desde arriba y las penetraciones por el centro.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.68,0.5],[0.75,0.25],[0.75,0.75],[0.9,0.3],[0.9,0.7]]},{"n":"Defensa en zona 1-3-1","d":"Uno arriba, tres en línea a la altura del tiro libre y uno debajo del aro. Sirve para hacer trampas en las esquinas y cortar pases.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.68,0.5],[0.8,0.15],[0.8,0.5],[0.8,0.85],[0.92,0.5]]}],"voleibol":[{"n":"Sistema 5-1, rotación 1","d":"Un solo colocador (en zona 1), su opuesto en zona 4, dos receptores en diagonal y dos centrales; el líbero entra por el central de atrás.","A":[[0.17,0.83],[0.42,0.83],[0.42,0.5],[0.42,0.17],[0.17,0.17],[0.17,0.5]],"na":["Co","R","C","Op","R","L"]},{"n":"Recepción, rotación 1 (5-1)","d":"Reciben los dos receptores y el líbero. El colocador espera atrás, detrás del receptor de zona 2 para no cometer falta de posición, y sale a colocar.","A":[[0.06,0.9],[0.2,0.8],[0.42,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"na":["Co","R","C","Op","R","L"]}],"rugby":[],"ultimate":[],"beisbol":[{"n":"Cuadro adentro (corredor en tercera)","d":"Los cuatro del cuadro se acercan hasta el borde de la grama para cortar la carrera en el plato con una rola.","A":[[0.5,0.74],[0.5,0.96],[0.62,0.73],[0.56,0.64],[0.44,0.64],[0.38,0.73],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"na":["1","2","3","4","6","5","7","8","9"],"B":[[0.46,0.9],[0.33,0.74]],"nb":["B","C"]},{"n":"Defensa contra el toque","d":"Con corredor en primera, el 3 y el 5 cargan hacia el plato, el 4 cubre primera y el 6 cubre segunda.","A":[[0.5,0.74],[0.5,0.96],[0.6,0.82],[0.65,0.73],[0.5,0.58],[0.4,0.82],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"na":["1","2","3","4","6","5","7","8","9"],"B":[[0.46,0.9],[0.65,0.76]],"nb":["B","C"]}]},"lib":{"futbol":[{"t":"e","n":"Bloque bajo 4-4-2","d":"Las dos líneas de cuatro se juntan cerca de su área, a 10 o 15 m una de otra, para cerrar el centro y llevar al rival a las bandas.","A":[[0.04,0.5],[0.13,0.2],[0.12,0.4],[0.12,0.6],[0.13,0.8],[0.23,0.18],[0.22,0.4],[0.22,0.6],[0.23,0.82],[0.33,0.4],[0.33,0.6]],"B":[[0.96,0.5],[0.62,0.2],[0.6,0.4],[0.6,0.6],[0.62,0.8],[0.44,0.5],[0.36,0.27],[0.36,0.73],[0.2,0.1],[0.16,0.5],[0.2,0.9]],"o":"b5","P":[],"na":["1","3","4","5","2","11","6","8","7","10","9"]},{"t":"e","n":"Presión alta 4-3-3","d":"Los tres de arriba cierran al portero y a los centrales rivales y los interiores saltan sobre sus medios. La idea es robar cerca del arco rival.","A":[[0.12,0.5],[0.42,0.15],[0.36,0.38],[0.36,0.62],[0.42,0.85],[0.62,0.35],[0.52,0.5],[0.62,0.65],[0.82,0.3],[0.86,0.5],[0.82,0.7]],"B":[[0.97,0.5],[0.9,0.3],[0.9,0.7],[0.8,0.08],[0.8,0.92],[0.72,0.5],[0.68,0.22],[0.68,0.78],[0.55,0.5],[0.48,0.15],[0.48,0.85]],"o":"b0","P":[],"na":["1","3","4","5","2","8","6","10","11","9","7"]},{"t":"e","n":"Salida con tres: el 6 entre centrales","d":"El 6 baja entre los centrales y salen tres contra los dos delanteros rivales, así siempre hay uno libre. Los laterales suben y abren el campo.","A":[[0.04,0.5],[0.28,0.08],[0.13,0.3],[0.13,0.7],[0.28,0.92],[0.12,0.5],[0.3,0.35],[0.3,0.65],[0.55,0.1],[0.6,0.5],[0.55,0.9]],"B":[[0.96,0.5],[0.68,0.15],[0.7,0.38],[0.7,0.62],[0.68,0.85],[0.45,0.2],[0.44,0.4],[0.44,0.6],[0.45,0.8],[0.24,0.42],[0.24,0.58]],"o":"a5","P":[],"na":["1","3","4","5","2","6","8","10","11","9","7"]},{"t":"j","n":"Pared por banda y centro atrás","d":"El 7 juega con el 9 y sigue corriendo; el 9 devuelve de primera a la espalda del defensor. Luego el 7 da el pase atrás al 9 que entra al área.","A":[[0.62,0.82],[0.72,0.55],[0.5,0.9],[0.58,0.6]],"B":[[0.97,0.5],[0.78,0.75],[0.8,0.55],[0.82,0.35],[0.66,0.68]],"o":"a0","P":[{"t":"El 9 se acerca y recibe; el 7 sigue corriendo por la banda.","a":[["c","a1",0.71,0.68],["p","a1"],["c","a0",0.8,0.88],["c","b4",0.68,0.72]]},{"t":"El 9 devuelve de primera a la espalda del defensor.","a":[["c","a0",0.88,0.86],["p","a0"],["c","b1",0.84,0.78]]},{"t":"El 7 da el pase atrás y el 9 entra al área.","a":[["c","a1",0.9,0.5],["p","a1"],["c","a3",0.78,0.58],["c","b2",0.9,0.56]]},{"t":"Remate del 9.","a":[["t",1.0,0.47]]}],"na":["7","9","2","10"]},{"t":"j","n":"Saque de esquina al primer palo","d":"El 9 ataca el primer palo y desvía de cabeza; el 4 entra por el segundo palo para rematar. Los demás arrastran a sus marcas.","A":[[0.995,0.985],[0.86,0.56],[0.84,0.45],[0.87,0.38],[0.8,0.66],[0.77,0.5]],"B":[[0.985,0.5],[0.955,0.58],[0.93,0.66],[0.88,0.59],[0.86,0.47],[0.89,0.4],[0.82,0.62]],"o":"a0","P":[{"t":"El 9 corre al primer palo, el 4 al segundo y el 5 al punto de penal.","a":[["c","a1",0.95,0.6],["c","a3",0.94,0.4],["c","a2",0.89,0.5],["p","a1"],["c","b3",0.93,0.6],["c","b5",0.92,0.43]]},{"t":"El 9 peina el balón hacia el segundo palo.","a":[["c","a3",0.96,0.44],["p","a3"]]},{"t":"El 4 remata de cabeza.","a":[["t",1.0,0.49]]}],"na":["7","9","5","4","10","8"]},{"t":"j","n":"Contraataque 3 contra 2","d":"El que lleva el balón ataca por el centro para fijar a un defensor y suelta a la banda; el pase cruzado deja a uno solo ante el portero.","A":[[0.42,0.5],[0.4,0.15],[0.4,0.85]],"B":[[0.97,0.5],[0.7,0.4],[0.7,0.6],[0.36,0.56]],"o":"a0","P":[{"t":"El 8 conduce por el centro y los extremos corren por fuera.","a":[["c","a0",0.6,0.5],["c","a1",0.68,0.2],["c","a2",0.68,0.8],["c","b1",0.77,0.42],["c","b2",0.77,0.58],["c","b3",0.52,0.55]]},{"t":"Un defensor sale al 8, que suelta al 7.","a":[["c","a2",0.82,0.78],["p","a2"],["c","a1",0.86,0.32],["c","a0",0.76,0.5],["c","b2",0.8,0.6],["c","b1",0.84,0.48]]},{"t":"Pase cruzado del 7 al 11.","a":[["c","a1",0.9,0.38],["p","a1"],["c","b2",0.86,0.66]]},{"t":"El 11 define.","a":[["t",1.0,0.46]]}],"na":["8","11","7"]},{"t":"j","n":"Salida corta desde el portero","d":"Los centrales se abren a los lados del área, el portero juega al que está libre y el 6 se ofrece entre los delanteros rivales para jugar hacia delante.","A":[[0.03,0.5],[0.12,0.3],[0.12,0.7],[0.25,0.5],[0.3,0.08]],"B":[[0.22,0.36],[0.22,0.64],[0.34,0.45]],"o":"a0","P":[{"t":"Los centrales se abren y el portero juega al 5.","a":[["c","a1",0.12,0.2],["c","a2",0.12,0.8],["p","a2"]]},{"t":"El delantero rival presiona al 5; el 6 baja a ofrecerse.","a":[["c","b1",0.16,0.72],["c","a3",0.2,0.56],["p","a3"]]},{"t":"El 6 gira y abre al 3, que sube por la banda.","a":[["c","a4",0.4,0.1],["p","a4"],["c","b2",0.3,0.48]]}],"na":["1","4","5","6","3"]}],"futsal":[{"t":"e","n":"Defensa en rombo 1-2-1","d":"El pívot molesta al que lleva el balón, las alas cierran los pases por dentro y el cierre cuida la espalda. El grupo se mueve junto hacia el lado del balón.","A":[[0.04,0.5],[0.14,0.5],[0.28,0.25],[0.28,0.75],[0.46,0.45]],"B":[[0.96,0.5],[0.58,0.18],[0.58,0.5],[0.58,0.82],[0.2,0.58]],"o":"b2","P":[]},{"t":"e","n":"Portero jugador (5 contra 4)","d":"El portero sube como un jugador más para atacar con cinco contra cuatro. Se usa al final del partido cuando hay que marcar; deja el arco vacío.","A":[[0.55,0.5],[0.7,0.12],[0.7,0.88],[0.88,0.3],[0.88,0.7]],"B":[[0.97,0.5],[0.78,0.5],[0.72,0.28],[0.72,0.72],[0.87,0.5]],"o":"a0","P":[]},{"t":"j","n":"Pívot de espaldas y tiro del ala","d":"El pívot recibe de espaldas, aguanta el balón y lo devuelve al ala que entra de frente para tirar.","A":[[0.04,0.5],[0.35,0.5],[0.5,0.15],[0.5,0.85],[0.8,0.5]],"B":[[0.97,0.5],[0.55,0.3],[0.55,0.7],[0.65,0.5],[0.86,0.5]],"o":"a1","P":[{"t":"El cierre pasa al pívot.","a":[["p","a4"]]},{"t":"El ala entra en diagonal y el pívot se la devuelve.","a":[["c","a2",0.72,0.3],["p","a2"],["c","b1",0.66,0.36]]},{"t":"Tiro del ala.","a":[["t",1.0,0.44]]}]},{"t":"j","n":"Saque de esquina con pase atrás","d":"El 5 arrastra a su marca al primer palo y el saque va atrás al 2, que llega de frente para tirar.","A":[[0.04,0.5],[0.62,0.5],[0.995,0.01],[0.86,0.64],[0.9,0.28]],"B":[[0.97,0.5],[0.92,0.36],[0.88,0.7],[0.8,0.48],[0.74,0.64]],"o":"a2","P":[{"t":"El 5 va al primer palo, el 2 llega desde atrás.","a":[["c","a4",0.95,0.38],["c","a1",0.72,0.38],["p","a1"],["c","b1",0.94,0.44]]},{"t":"Tiro del 2.","a":[["t",1.0,0.52]]}]}],"balonmano":[{"t":"j","n":"Cruce entre central y lateral","d":"El central ataca el hueco entre dos defensores y el lateral cruza por detrás; si el defensor sigue al central, el lateral recibe libre para lanzar.","A":[[0.04,0.5],[0.95,0.08],[0.72,0.22],[0.68,0.5],[0.72,0.78],[0.95,0.92],[0.85,0.5]],"B":[[0.97,0.5],[0.84,0.1],[0.84,0.26],[0.84,0.42],[0.84,0.58],[0.84,0.74],[0.84,0.9]],"o":"a3","P":[{"t":"El central bota hacia el hueco y el lateral cruza por detrás.","a":[["c","a3",0.77,0.36],["c","a2",0.71,0.46],["c","b3",0.8,0.4]]},{"t":"Pase al lateral, que llega lanzado.","a":[["c","a2",0.75,0.52],["p","a2"]]},{"t":"Lanzamiento en suspensión.","a":[["t",1.0,0.46]]}],"na":["Po","EI","LI","C","LD","ED","Pi"]},{"t":"j","n":"Bloqueo y continuación del pivote","d":"El pivote bloquea al defensor del central; si dos defensores van al central, el pivote gira hacia el área y recibe solo.","A":[[0.04,0.5],[0.95,0.08],[0.72,0.22],[0.68,0.5],[0.72,0.78],[0.95,0.92],[0.85,0.5]],"B":[[0.97,0.5],[0.84,0.1],[0.84,0.26],[0.84,0.42],[0.84,0.58],[0.84,0.74],[0.84,0.9]],"o":"a3","P":[{"t":"El pivote sale a bloquear y el central ataca por su lado.","a":[["c","a6",0.81,0.44],["c","a3",0.78,0.53],["c","b4",0.81,0.57]]},{"t":"El pivote gira hacia el área y recibe.","a":[["c","a6",0.85,0.5],["p","a6"]]},{"t":"Lanzamiento del pivote.","a":[["t",1.0,0.5]]}],"na":["Po","EI","LI","C","LD","ED","Pi"]},{"t":"j","n":"Circulación y pase al extremo","d":"El balón pasa rápido de lado a lado para mover la defensa; cuando el último defensor sale, el extremo entra y lanza desde el ángulo.","A":[[0.04,0.5],[0.95,0.08],[0.72,0.22],[0.68,0.5],[0.72,0.78],[0.95,0.92],[0.85,0.5]],"B":[[0.97,0.5],[0.84,0.1],[0.84,0.26],[0.84,0.42],[0.84,0.58],[0.84,0.74],[0.84,0.9]],"o":"a2","P":[{"t":"Pase del lateral izquierdo al central.","a":[["p","a3"],["c","b2",0.82,0.3],["c","b3",0.82,0.46]]},{"t":"Del central al lateral derecho, que amenaza el lanzamiento.","a":[["c","a4",0.76,0.74],["p","a4"],["c","b5",0.8,0.72],["c","b6",0.82,0.84]]},{"t":"El extremo entra y recibe.","a":[["c","a5",0.92,0.84],["p","a5"]]},{"t":"Lanzamiento desde el extremo.","a":[["t",1.0,0.56]]}],"na":["Po","EI","LI","C","LD","ED","Pi"]},{"t":"j","n":"Contragolpe con pase largo del portero","d":"Al recuperar el balón, el extremo sale corriendo y el portero le pasa largo antes de que la defensa rival vuelva.","A":[[0.03,0.5],[0.1,0.16],[0.17,0.3],[0.2,0.42],[0.2,0.58],[0.17,0.7],[0.1,0.84]],"B":[[0.97,0.5],[0.05,0.08],[0.3,0.22],[0.34,0.5],[0.3,0.78],[0.05,0.92],[0.165,0.5]],"o":"a0","P":[{"t":"Los extremos salen corriendo y el portero lanza largo.","a":[["c","a6",0.78,0.84],["c","a1",0.6,0.16],["p","a6"],["c","b4",0.5,0.74],["c","b5",0.4,0.88]]},{"t":"El extremo lanza solo ante el portero.","a":[["c","a6",0.85,0.7],["t",1.0,0.52]]}],"na":["Po","EI","LI","C","Pi","LD","ED"]}],"baloncesto":[{"t":"j","n":"Bloqueo directo y continuación","d":"El 5 pone un bloqueo al defensor del base; el base bota por encima del bloqueo y, si el pívot rival sale a ayudar, pasa al 5 que corta hacia el aro.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.86,0.6]],"B":[[0.67,0.5],[0.74,0.2],[0.74,0.8],[0.9,0.12],[0.89,0.58]],"o":"a0","P":[{"t":"El 5 sube a bloquear al defensor del base.","a":[["c","a4",0.67,0.42]]},{"t":"El base bota pegado al bloqueo y el pívot rival sale a frenarlo.","a":[["c","a0",0.75,0.34],["c","b4",0.78,0.4],["c","b0",0.66,0.56]]},{"t":"El 5 se abre hacia el aro y recibe.","a":[["c","a4",0.88,0.46],["p","a4"]]},{"t":"Bandeja del 5.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Dar y cortar","d":"El base pasa al ala y corta enseguida hacia el aro por delante de su defensor; el ala le devuelve el balón para una bandeja.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.67,0.5],[0.75,0.21],[0.75,0.79],[0.92,0.14],[0.92,0.86]],"o":"a0","P":[{"t":"Pase del base al ala.","a":[["p","a1"],["c","b0",0.69,0.4]]},{"t":"El base corta hacia el aro y recibe de vuelta.","a":[["c","a0",0.89,0.42],["p","a0"]]},{"t":"Bandeja.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Corte por la espalda (puerta atrás)","d":"Cuando el defensor niega el pase al ala, el ala amaga salir y corta por su espalda hacia el aro. El pase suele ir picado.","A":[[0.62,0.5],[0.72,0.16],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.67,0.5],[0.7,0.22],[0.75,0.79],[0.92,0.14],[0.92,0.86]],"o":"a0","P":[{"t":"El ala amaga salir hacia el balón y su defensor lo sigue.","a":[["c","a1",0.67,0.2],["c","b1",0.66,0.27]]},{"t":"Corte por la espalda y pase picado.","a":[["c","a1",0.91,0.4],["p","a1"]]},{"t":"Bandeja.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Contraataque 2 contra 1","d":"El que bota ataca el aro para obligar al defensor a decidir: si el defensor se queda con él, pasa al compañero que corre por el otro carril.","A":[[0.5,0.38],[0.5,0.78]],"B":[[0.82,0.5]],"o":"a0","P":[{"t":"Los dos corren por carriles separados.","a":[["c","a0",0.78,0.4],["c","a1",0.8,0.76],["c","b0",0.84,0.44]]},{"t":"El defensor va al que bota, que pasa al compañero.","a":[["c","a1",0.9,0.62],["p","a1"],["c","b0",0.81,0.42]]},{"t":"Bandeja.","a":[["t",0.944,0.5]]}]}],"voleibol":[{"t":"e","n":"Defensa con bloqueo doble","d":"Dos bloquean frente al atacante; el zaguero de zona 1 cuida la línea, el de zona 5 la diagonal, el 6 el fondo y el delantero que no bloquea baja para la finta corta.","A":[[0.12,0.88],[0.48,0.86],[0.48,0.77],[0.33,0.18],[0.13,0.18],[0.05,0.5]],"B":[[0.55,0.86],[0.6,0.5],[0.56,0.15],[0.82,0.2],[0.85,0.5],[0.82,0.8]],"o":"b0","P":[],"na":["1","2","3","4","5","6"]},{"t":"j","n":"Primer tiempo del central","d":"El líbero pasa al colocador; el central salta en el momento de la colocación y remata una bola corta y rápida, antes de que el bloqueo rival se forme.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62]]},{"t":"Pase al colocador; el central arranca.","a":[["p","a0"],["c","a2",0.45,0.55],["c","a4",0.36,0.12]]},{"t":"Colocación corta al central.","a":[["p","a2"],["c","b2",0.53,0.52]]},{"t":"Remate al campo rival.","a":[["t",0.75,0.28]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Ataque por zona 4","d":"Colocación alta al atacante de zona 4, a la izquierda de la red (en esta rotación, el opuesto). Es la jugada más segura cuando la recepción no es buena.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62]]},{"t":"Pase al colocador; el opuesto se separa de la red para tomar impulso.","a":[["p","a0"],["c","a3",0.34,0.06]]},{"t":"Colocación alta a zona 4 y bloqueo doble rival.","a":[["c","a3",0.46,0.12],["p","a3"],["c","b1",0.52,0.11],["c","b2",0.52,0.19]]},{"t":"Remate en diagonal.","a":[["t",0.88,0.78]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Ataque del zaguero por el centro (pipe)","d":"El central amaga el primer tiempo para atraer al bloqueo central rival y el receptor de atrás ataca por el centro saltando antes de la línea de 3 m.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62],["c","a4",0.12,0.4]]},{"t":"Pase al colocador; el central amaga el primer tiempo.","a":[["p","a0"],["c","a2",0.46,0.55],["c","b2",0.52,0.55]]},{"t":"Colocación al zaguero, que salta antes de la línea de 3 m.","a":[["c","a4",0.3,0.46],["p","a4"]]},{"t":"Remate al centro del campo rival.","a":[["t",0.85,0.5]]}],"na":["Co","R","C","Op","R","L"]}],"rugby":[{"t":"e","n":"Ataque con grupos 1-3-3-1","d":"Los delanteros se reparten a lo ancho: uno en cada banda y dos grupos de tres en el centro, con los tres cuartos detrás para jugar por delante o por detrás de ellos.","A":[[0.44,0.4],[0.42,0.08],[0.46,0.28],[0.47,0.32],[0.46,0.36],[0.46,0.55],[0.47,0.59],[0.46,0.63],[0.44,0.92],[0.4,0.48],[0.36,0.66],[0.34,0.78],[0.36,0.86],[0.38,0.16],[0.24,0.5]],"B":[[0.55,0.1],[0.56,0.22],[0.56,0.32],[0.56,0.42],[0.55,0.52],[0.56,0.62],[0.56,0.72],[0.55,0.82],[0.55,0.92],[0.6,0.38],[0.6,0.66],[0.75,0.15],[0.75,0.85],[0.82,0.5],[0.58,0.46]],"o":"a0","P":[],"na":["9","1","2","3","4","5","6","7","8","10","12","13","14","11","15"]},{"t":"e","n":"Defensa en línea","d":"Una línea recta que sube junta para cortar el tiempo del rival, con el zaguero y los alas cubriendo las patadas por detrás.","A":[[0.45,0.1],[0.45,0.18],[0.45,0.26],[0.45,0.34],[0.45,0.42],[0.45,0.5],[0.45,0.58],[0.45,0.66],[0.45,0.74],[0.45,0.82],[0.43,0.9],[0.36,0.94],[0.24,0.5],[0.34,0.06],[0.41,0.38]],"B":[[0.53,0.4],[0.5,0.33],[0.51,0.29],[0.5,0.37],[0.56,0.48],[0.59,0.56],[0.62,0.64],[0.65,0.72],[0.68,0.8],[0.71,0.88],[0.58,0.25],[0.6,0.18],[0.62,0.1],[0.57,0.32],[0.85,0.5]],"o":"b0","P":[],"na":["11","13","12","6","1","2","3","7","10","4","5","14","15","9","8"]},{"t":"j","n":"Primera fase desde la melé con el zaguero","d":"El 9 pasa al 10, el 10 al 12 y el 15 entra en la línea entre el 12 y el 13 para romper. Los pases siempre van hacia atrás o en línea.","A":[[0.47,0.46],[0.47,0.5],[0.47,0.54],[0.44,0.42],[0.44,0.47],[0.44,0.53],[0.44,0.58],[0.41,0.5],[0.46,0.62],[0.4,0.7],[0.36,0.76],[0.33,0.82],[0.3,0.9],[0.36,0.1],[0.22,0.5]],"B":[[0.53,0.46],[0.53,0.5],[0.53,0.54],[0.56,0.42],[0.56,0.47],[0.56,0.53],[0.56,0.58],[0.59,0.5],[0.54,0.62],[0.6,0.7],[0.62,0.76],[0.64,0.82],[0.66,0.9],[0.66,0.1],[0.8,0.5]],"o":"a8","P":[{"t":"El 9 pasa al 10 y el 15 empieza a entrar.","a":[["c","a9",0.42,0.7],["p","a9"],["c","a14",0.32,0.72]]},{"t":"El 10 pasa al 12; el 15 corre entre el 12 y el 13.","a":[["c","a10",0.4,0.77],["p","a10"],["c","a14",0.38,0.8],["c","b10",0.55,0.72],["c","b11",0.58,0.88]]},{"t":"El 12 pasa al 15, que entra a toda velocidad.","a":[["c","a14",0.4,0.81],["p","a14"]]},{"t":"El 15 rompe la línea.","a":[["c","a14",0.72,0.8],["c","a12",0.64,0.9]]}],"na":["1","2","3","6","4","5","7","8","9","10","12","13","14","11","15"]},{"t":"j","n":"Bucle del apertura","d":"El 10 pasa al 12 y corre por detrás de él para volver a recibir por fuera; así ataca con un hombre de más en la banda.","A":[[0.47,0.46],[0.47,0.5],[0.47,0.54],[0.44,0.42],[0.44,0.47],[0.44,0.53],[0.44,0.58],[0.41,0.5],[0.46,0.62],[0.4,0.7],[0.36,0.76],[0.33,0.82],[0.3,0.9],[0.36,0.1],[0.22,0.5]],"B":[[0.53,0.46],[0.53,0.5],[0.53,0.54],[0.56,0.42],[0.56,0.47],[0.56,0.53],[0.56,0.58],[0.59,0.5],[0.54,0.62],[0.6,0.7],[0.62,0.76],[0.64,0.82],[0.66,0.9],[0.66,0.1],[0.8,0.5]],"o":"a8","P":[{"t":"El 9 pasa al 10.","a":[["c","a9",0.42,0.7],["p","a9"]]},{"t":"El 10 pasa al 12 y corre por detrás de él.","a":[["c","a10",0.41,0.76],["p","a10"],["c","a9",0.37,0.8]]},{"t":"El 12 devuelve al 10 por fuera.","a":[["c","a9",0.39,0.84],["p","a9"],["c","b11",0.6,0.83]]},{"t":"El 10 fija al último defensor y pasa al 14.","a":[["c","a9",0.52,0.86],["c","a12",0.5,0.93],["p","a12"],["c","b12",0.56,0.88]]},{"t":"El 14 corre al ensayo.","a":[["c","a12",0.95,0.9]]}],"na":["1","2","3","6","4","5","7","8","9","10","12","13","14","11","15"]},{"t":"j","n":"Touch y maul","d":"El 2 lanza al saltador; los delanteros se agarran a su alrededor formando el maul y empujan juntos hacia la línea de ensayo.","A":[[0.48,0.03],[0.46,0.12],[0.46,0.17],[0.46,0.22],[0.46,0.27],[0.46,0.32],[0.46,0.37],[0.46,0.42],[0.43,0.47],[0.4,0.55],[0.37,0.63],[0.34,0.71],[0.31,0.82],[0.36,0.95],[0.22,0.6]],"B":[[0.52,0.03],[0.54,0.12],[0.54,0.17],[0.54,0.22],[0.54,0.27],[0.54,0.32],[0.54,0.37],[0.54,0.42],[0.57,0.47],[0.6,0.55],[0.63,0.63],[0.66,0.71],[0.69,0.82],[0.64,0.95],[0.78,0.6]],"o":"a0","P":[{"t":"Lanzamiento al 5, que salta.","a":[["p","a3"]]},{"t":"Los delanteros se agarran alrededor del saltador.","a":[["c","a1",0.44,0.2],["c","a2",0.44,0.25],["c","a4",0.45,0.18],["c","a5",0.44,0.15],["c","a6",0.42,0.22],["c","a0",0.43,0.27],["c","a7",0.42,0.18],["c","a3",0.43,0.22]]},{"t":"El maul empuja hacia delante.","a":[["c","a1",0.54,0.2],["c","a2",0.54,0.25],["c","a4",0.55,0.18],["c","a5",0.54,0.15],["c","a6",0.52,0.22],["c","a0",0.53,0.27],["c","a7",0.52,0.18],["c","a3",0.53,0.22],["c","b2",0.57,0.2],["c","b3",0.57,0.24],["c","b4",0.57,0.16]]}],"na":["2","1","4","5","6","3","7","8","9","10","12","13","14","11","15"]}],"ultimate":[{"t":"e","n":"Defensa en zona (copa)","d":"Tres defensores forman una copa alrededor del lanzador para cerrarle los pases cortos; los demás cuidan las alas, el centro y el fondo.","A":[[0.36,0.38],[0.36,0.62],[0.4,0.5],[0.52,0.12],[0.52,0.88],[0.54,0.5],[0.75,0.5]],"B":[[0.3,0.5],[0.26,0.25],[0.26,0.75],[0.45,0.3],[0.45,0.7],[0.6,0.5],[0.68,0.2]],"o":"b0","P":[]},{"t":"j","n":"Corte en el stack vertical","d":"Un jugador del stack amaga ir al fondo y vuelve en corto hacia un lado; después el último del stack corta al fondo hacia la zona de anotación. El que tiene el disco no puede correr.","A":[[0.3,0.5],[0.27,0.66],[0.4,0.5],[0.48,0.5],[0.56,0.5],[0.64,0.5],[0.72,0.5]],"B":[[0.32,0.4],[0.29,0.77],[0.42,0.39],[0.5,0.39],[0.58,0.39],[0.66,0.39],[0.74,0.39]],"o":"a0","P":[{"t":"El 5 amaga ir al fondo.","a":[["c","a4",0.66,0.22],["c","b4",0.67,0.32]]},{"t":"Vuelve en corto hacia la banda y recibe.","a":[["c","a4",0.5,0.12],["p","a4"],["c","b4",0.56,0.2]]},{"t":"El 7 corta al fondo y recibe en la zona de anotación.","a":[["c","a6",0.9,0.3],["p","a6"],["c","b6",0.85,0.4]]}]},{"t":"j","n":"Stack horizontal: corte al fondo","d":"Los cortadores en línea dejan el centro libre; el del medio ataca el espacio del fondo y recibe un pase largo.","A":[[0.3,0.3],[0.3,0.5],[0.3,0.7],[0.55,0.1],[0.55,0.37],[0.55,0.63],[0.55,0.9]],"B":[[0.35,0.24],[0.35,0.44],[0.35,0.76],[0.61,0.12],[0.61,0.42],[0.61,0.68],[0.61,0.92]],"o":"a1","P":[{"t":"El 5 amaga venir en corto.","a":[["c","a4",0.47,0.4],["c","b4",0.53,0.44]]},{"t":"Cambia de dirección al fondo y recibe el pase largo.","a":[["c","a4",0.88,0.45],["p","a4"],["c","b4",0.8,0.45]]}]}],"beisbol":[{"t":"j","n":"Doble play 6-4-3","d":"Rola al campocorto (6), que tira al segunda base (4) en la almohadilla; el 4 pisa y tira a primera (3). Dos outs en una jugada.","A":[[0.5,0.74],[0.5,0.96],[0.68,0.68],[0.6,0.5],[0.4,0.5],[0.32,0.62],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.47,0.91],[0.65,0.75]],"o":[0.5,0.9],"P":[{"t":"Rola al 6; el corredor sale a segunda y el bateador a primera.","a":[["c","a4",0.43,0.54],["p","a4"],["c","b1",0.57,0.64],["c","b0",0.55,0.84],["c","a3",0.53,0.57],["c","a2",0.665,0.735]]},{"t":"El 6 tira al 4, que pisa segunda.","a":[["c","a3",0.51,0.565],["p","a3"],["c","b1",0.53,0.59],["c","b0",0.6,0.79]]},{"t":"El 4 tira a primera antes de que llegue el bateador.","a":[["p","a2"],["c","b0",0.645,0.755]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]},{"t":"j","n":"Relevo desde el jardín","d":"Batazo profundo al jardín izquierdo: el campocorto sale a recibir el tiro como relevo y lanza al receptor para cortar la carrera en el plato.","A":[[0.5,0.74],[0.5,0.96],[0.68,0.62],[0.6,0.48],[0.4,0.48],[0.32,0.62],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.47,0.91],[0.5,0.57]],"o":[0.5,0.9],"P":[{"t":"Batazo al jardín izquierdo; el 6 sale hacia el jardinero.","a":[["c","a6",0.12,0.18],["p",0.12,0.18],["c","a4",0.28,0.36],["c","b1",0.36,0.72],["c","b0",0.62,0.78],["c","a5",0.34,0.74]]},{"t":"El jardinero tira al 6.","a":[["p","a4"],["c","b1",0.43,0.83],["c","a1",0.5,0.92]]},{"t":"El 6 tira al plato y el receptor toca al corredor.","a":[["p","a1"],["c","b1",0.48,0.9]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]},{"t":"j","n":"Robo de segunda","d":"El corredor sale en el lanzamiento; el receptor tira a segunda, donde llega el 4 (o el 6, según quién batee) para tocar al corredor.","A":[[0.5,0.74],[0.5,0.96],[0.66,0.72],[0.59,0.52],[0.42,0.52],[0.32,0.64],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.46,0.9],[0.66,0.75]],"o":"a0","P":[{"t":"Lanzamiento al receptor; el corredor sale a segunda.","a":[["p","a1"],["c","b1",0.57,0.64],["c","a3",0.53,0.57]]},{"t":"El receptor tira a segunda y el 4 toca al corredor.","a":[["c","a3",0.51,0.57],["p","a3"],["c","b1",0.52,0.58]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]}]}};
for (const sp in PZ_DATOS.forms) {
  (PZ_DATOS.na[sp] || []).forEach((na, i) => { if (na && PZ_FORM[sp][i]) PZ_FORM[sp][i].na = na; });
  PZ_FORM[sp].push(...PZ_DATOS.forms[sp]);
}
const PZ_LIB = PZ_DATOS.lib;
const pzTx = s => typeof T === 'function' ? T(s) : s;
// arma una jugada de la biblioteca: posiciones de partida y, paso a paso, carreras, pases y tiros
function pzDeLib(sp, k) {
  const C = PZ_CAMPO[sp], E = PZ_LIB[sp][k], r = Math.max(C.w, C.h) / 38, tok = [], pos = {}, m = ([x, y]) => [Math.round(x * C.w * 100) / 100, Math.round(y * C.h * 100) / 100];
  E.A.forEach((p, i) => { tok.push({ id: 'a' + i, e: 'a', n: E.na?.[i] ?? String(i + 1) }); pos['a' + i] = m(p); });
  E.B.forEach((p, i) => { tok.push({ id: 'b' + i, e: 'b', n: E.nb?.[i] ?? String(i + 1) }); pos['b' + i] = m(p); });
  tok.push({ id: 'o', e: 'o', n: '' });
  const junto = id => [pos[id][0] + r * .8, pos[id][1] + r * .8];
  let lleva = typeof E.o === 'string' ? E.o : null;
  pos.o = lleva ? junto(lleva) : m(E.o);
  const pasos = [];
  let P = { pos: JSON.parse(JSON.stringify(pos)), fl: [] };
  for (const S of E.P) {
    const fin = JSON.parse(JSON.stringify(P.pos)), fl = [], pase = S.a.find(a => a[0] === 'p' || a[0] === 't');
    S.a.forEach(a => { if (a[0] === 'c') { fin[a[1]] = m([a[2], a[3]]); fl.push({ k: 'c', a: [...P.pos[a[1]]], b: [...fin[a[1]]] }); } });
    if (pase) {
      const dest = pase[0] === 'p' && typeof pase[1] === 'string' ? [fin[pase[1]][0] + r * .8, fin[pase[1]][1] + r * .8] : m([pase[1], pase[2]]);
      fl.push({ k: 'p', a: [...P.pos.o], b: dest }); fin.o = dest; lleva = pase[0] === 'p' && typeof pase[1] === 'string' ? pase[1] : null;
    } else if (lleva) fin.o = [fin[lleva][0] + r * .8, fin[lleva][1] + r * .8];
    P.fl = fl; P.t = S.t; pasos.push(P);
    P = { pos: fin, fl: [] };
  }
  P.t = E.P.at(-1)?.t; pasos.push(P);
  return { id: pzId(), sp, n: '', f: -1, lb: 'l:' + k, tok, pasos };
}
const pzHay = sp => !!PZ_CAMPO[sp];
const pzGuardadas = () => { try { return JSON.parse(localStorage.getItem(PZ_KEY)) || {}; } catch { return {}; } };
const pzId = () => Math.random().toString(36).slice(2, 9);
function pzNueva(sp, f = 0) {
  const C = PZ_CAMPO[sp], F = PZ_FORM[sp][f], B = F.B || F.A.map(([x, y]) => [1 - x, y]), tok = [], pos = {};
  F.A.forEach(([x, y], i) => { const id = 'a' + i; tok.push({ id, e: 'a', n: F.na?.[i] ?? String(i + 1) }); pos[id] = [x * C.w, y * C.h]; });
  B.forEach(([x, y], i) => { const id = 'b' + i; tok.push({ id, e: 'b', n: (F.B ? F.nb : F.na)?.[i] ?? String(i + 1) }); pos[id] = [x * C.w, y * C.h]; });
  tok.push({ id: 'o', e: 'o', n: '' });
  const ba = sp === 'beisbol' ? [.5, .72] : sp === 'voleibol' ? [.12, .83] : sp === 'balonmano' || sp === 'baloncesto' ? [F.A[sp === 'balonmano' ? 3 : 0][0] - .02, F.A[sp === 'balonmano' ? 3 : 0][1] + .05] : [.5, .5];
  pos.o = [ba[0] * C.w, ba[1] * C.h];
  return { id: pzId(), sp, n: '', f, lb: 'f:' + f, tok, pasos: [{ pos, fl: [] }] };
}
function pzOpciones(sp, sel) {
  const o = (v, n) => `<option value="${v}"${v === sel ? ' selected' : ''}>${esc(pzT(n))}</option>`, L = PZ_LIB[sp] || [];
  const g = (n, h) => h ? `<optgroup label="${esc(pzT(n))}">${h}</optgroup>` : '';
  return g('Formaciones', PZ_FORM[sp].map((F, i) => o('f:' + i, F.n)).join(''))
    + g('Estructuras', L.map((E, i) => E.t === 'e' ? o('l:' + i, E.n) : '').join(''))
    + g('Jugadas', L.map((E, i) => E.t === 'j' ? o('l:' + i, E.n) : '').join(''));
}
function pzDesc(sp, j) {
  const [k, i] = (j.lb || '').split(':'); if (!k || (pzGuardadas()[sp] || []).some(x => x.id === j.id)) return '';
  return (k === 'f' ? PZ_FORM[sp][+i] : PZ_LIB[sp]?.[+i])?.d || '';
}
const pzCarga = (sp, v) => { const [k, i] = v.split(':'); return k === 'l' ? pzDeLib(sp, +i) : pzNueva(sp, +i); };
function pzDibuja(sp) {
  const box = document.getElementById('pzBox'); if (!box || !pzHay(sp)) return;
  if (PZ.sp !== sp || !PZ.j) Object.assign(PZ, { sp, j: pzNueva(sp), i: 0 });
  const M = pzGuardadas()[sp] || [], j = PZ.j;
  box.innerHTML = `<p class="mut depGrpD">${esc(pzT('Mueve las fichas, dibuja carreras y pases, y añade pasos para contar la jugada. Se guarda en este teléfono.'))}</p>`
    + `<div class="pzTop"><label>${esc(pzT('Ya hechas'))}<select id="pzForm">${pzOpciones(sp, j.lb ?? 'f:' + j.f)}</select></label>`
    + `<label>${esc(pzT('Mis jugadas'))}<select id="pzMis"><option value="">${esc(pzT(M.length ? 'Elige una jugada' : 'Todavía no hay'))}</option>${M.map(x => `<option value="${esc(x.id)}"${x.id === j.id ? ' selected' : ''} translate="no">${esc(x.n)}</option>`).join('')}</select></label></div>`
    + `<div class="pzModos" role="group" aria-label="${esc(pzT('Qué hace tu dedo'))}">${[['mover', 'mano', 'Mover'], ['carrera', 'correr', 'Carrera'], ['pase', 'flecha', 'Pase'], ['borrar', 'no', 'Borrar']].map(([k, ic, n]) =>
      `<button data-pzm="${k}" aria-pressed="${PZ.modo === k}"><svg class="ic" aria-hidden="true"><use href="#i-${ic}"/></svg><span>${esc(pzT(n))}</span></button>`).join('')}</div>`
    + (pzDesc(sp, j) ? `<p class="pzDesc">${esc(pzT(pzDesc(sp, j)))}</p>` : '')
    + `<div class="pzCampo">${pzSvg()}</div>`
    + `<div class="pzPasos"><button id="pzAnt" aria-label="${esc(pzT('Paso anterior'))}"${PZ.i ? '' : ' disabled'}>‹</button><span><span>${esc(pzT('Paso'))}</span> <b>${PZ.i + 1}</b> <span>${esc(pzT('de'))}</span> <b>${j.pasos.length}</b></span>`
    + `<button id="pzSig" aria-label="${esc(pzT('Paso siguiente'))}"${PZ.i < j.pasos.length - 1 ? '' : ' disabled'}>›</button>`
    + `<button id="pzMasP" class="mark"><svg class="ic" aria-hidden="true"><use href="#i-mas"/></svg><span>${esc(pzT('Paso'))}</span></button>`
    + `<button id="pzVer" class="mark set"${j.pasos.length > 1 ? '' : ' disabled'}><svg class="ic" aria-hidden="true"><use href="#i-play"/></svg><span>${esc(pzT('Ver jugada'))}</span></button></div>`
    + `<p class="pzTxt" id="pzTxt" aria-live="polite">${esc(pzT(j.pasos[PZ.i].t || ''))}</p>`
    + `<p class="mut pzAyuda">${esc(pzT('«+ Paso» copia este paso y mueve cada ficha hasta el final de su flecha: así se arma la jugada.'))}</p>`
    + `<div class="vBtns izq pzMas"><button id="pzMasA"><span>${esc(pzT('+ Jugador'))}</span> <i class="pzPt a"></i></button><button id="pzMasB"><span>${esc(pzT('+ Rival'))}</span> <i class="pzPt b"></i></button>`
    + `<button id="pzLimpia">${esc(pzT('Quitar flechas'))}</button><button id="pzGuarda" class="mark set"><svg class="ic" aria-hidden="true"><use href="#i-ok"/></svg>${esc(pzT('Guardar jugada'))}</button>`
    + `<button id="pzImg"><svg class="ic" aria-hidden="true"><use href="#i-descargar"/></svg>${esc(pzT('Descargar imagen'))}</button>`
    + `<button id="pzNueva">${esc(pzT('Nueva jugada'))}</button>${M.some(x => x.id === j.id) ? `<button id="pzBorra" class="peligro">${esc(pzT('Borrar jugada'))}</button>` : ''}</div>`;
  pzEnlaza();
}
function pzSvg(pos) {
  const C = PZ_CAMPO[PZ.sp], j = PZ.j, P = j.pasos[PZ.i], r = Math.max(C.w, C.h) / 38, m = r * 1.6;
  pos ??= P.pos;
  const fl = (pos === P.pos ? P.fl : []).map((f, k) => pzFlecha(f, k, r)).join('');
  const tk = j.tok.filter(t => pos[t.id]).map(t => { const [x, y] = pos[t.id];
    return t.e === 'o' ? `<g class="pzTok" data-t="o" transform="translate(${x} ${y})"><circle r="${r * .55}" fill="#fff" stroke="#222" stroke-width="${r * .12}"/></g>`
      : `<g class="pzTok" data-t="${t.id}" transform="translate(${x} ${y})"><circle r="${r}" fill="${PZ_COL[t.e]}" stroke="#fff" stroke-width="${r * .14}"/><text text-anchor="middle" dy="${r * .38}" font-size="${r * 1.05}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif" style="font:700 ${r * 1.05}px system-ui,sans-serif;fill:#fff;stroke:none">${esc(t.n)}</text></g>`; }).join('');
  return `<svg id="pzSvg" viewBox="${-m} ${-m} ${C.w + 2 * m} ${C.h + 2 * m}" role="img" aria-label="${esc(pzT('Pizarra táctica'))}" xmlns="http://www.w3.org/2000/svg">`
    + `<defs><marker id="pzFc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${PZ_COL.carrera}"/></marker>`
    + `<marker id="pzFp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${PZ_COL.pase}"/></marker></defs>`
    + `<rect x="${-m}" y="${-m}" width="${C.w + 2 * m}" height="${C.h + 2 * m}" fill="${C.s}"/>`
    + `<g fill="none" stroke="${PZ_COL.linea}" stroke-width="${Math.max(C.w, C.h) / 300}">${C.l()}</g><g id="pzFl">${fl}</g><g id="pzTk">${tk}</g></svg>`;
}
function pzFlecha(f, k, r) {
  const [x1, y1] = f.a, [x2, y2] = f.b, w = Math.max(r * .22, .08);
  return f.k === 'p' ? `<line data-f="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${PZ_COL.pase}" stroke-width="${w}" marker-end="url(#pzFp)"/>`
    : `<line data-f="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${PZ_COL.carrera}" stroke-width="${w}" stroke-dasharray="${r * .6} ${r * .4}" marker-end="url(#pzFc)"/>`;
}
const pzRedibuja = () => { const c = document.querySelector('.pzCampo'); if (c) { c.innerHTML = pzSvg(); pzCampoEnlaza(); } };
function pzPunto(e) {
  const s = $('#pzSvg'), pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform(s.getScreenCTM().inverse()), C = PZ_CAMPO[PZ.sp], m = Math.max(C.w, C.h) / 38 * 1.6;
  return [Math.round(Math.max(-m, Math.min(C.w + m, q.x)) * 10) / 10, Math.round(Math.max(-m, Math.min(C.h + m, q.y)) * 10) / 10];
}
function pzCampoEnlaza() {
  const s = $('#pzSvg'); if (!s) return;
  s.onpointerdown = e => {
    if (PZ.anim) return;
    const g = e.target.closest('.pzTok'), fe = e.target.closest('[data-f]'), P = PZ.j.pasos[PZ.i], p = pzPunto(e);
    if (PZ.modo === 'borrar') {
      if (fe) { P.fl.splice(+fe.dataset.f, 1); pzRedibuja(); }
      else if (g && g.dataset.t !== 'o') { const id = g.dataset.t; PZ.j.tok = PZ.j.tok.filter(t => t.id !== id); PZ.j.pasos.forEach(x => delete x.pos[id]); pzRedibuja(); }
      return;
    }
    if (PZ.modo === 'mover') { if (!g) return; PZ.arr = g.dataset.t; }
    else { const a = g ? [...P.pos[g.dataset.t]] : p; PZ.fl = { k: PZ.modo === 'pase' ? 'p' : 'c', a, b: a }; }
    s.setPointerCapture(e.pointerId); e.preventDefault();
  };
  s.onpointermove = e => {
    const P = PZ.j.pasos[PZ.i];
    if (PZ.arr) { P.pos[PZ.arr] = pzPunto(e); const g = s.querySelector(`[data-t="${PZ.arr}"]`); if (g) g.setAttribute('transform', `translate(${P.pos[PZ.arr].join(' ')})`); }
    else if (PZ.fl) { PZ.fl.b = pzPunto(e); const r = Math.max(PZ_CAMPO[PZ.sp].w, PZ_CAMPO[PZ.sp].h) / 38; $('#pzFl').innerHTML = P.fl.map((f, k) => pzFlecha(f, k, r)).join('') + pzFlecha(PZ.fl, -1, r); }
  };
  s.onpointerup = s.onpointercancel = () => {
    const P = PZ.j.pasos[PZ.i], C = PZ_CAMPO[PZ.sp];
    if (PZ.fl && Math.hypot(PZ.fl.b[0] - PZ.fl.a[0], PZ.fl.b[1] - PZ.fl.a[1]) > Math.max(C.w, C.h) / 40) P.fl.push(PZ.fl);
    const habia = PZ.fl; PZ.arr = null; PZ.fl = null; if (habia) pzRedibuja();
  };
}
// el paso siguiente: cada ficha que empieza una flecha va hasta su final (el balón sigue los pases)
function pzSiguiente(P) {
  const pos = JSON.parse(JSON.stringify(P.pos)), C = PZ_CAMPO[PZ.sp], r = Math.max(C.w, C.h) / 38, cerca = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= r * 1.3;
  P.fl.forEach(f => {
    const ids = Object.keys(P.pos).filter(id => (f.k === 'p') === (id === 'o') && cerca(P.pos[id], f.a));
    const id = ids.sort((x, y) => Math.hypot(P.pos[x][0] - f.a[0], P.pos[x][1] - f.a[1]) - Math.hypot(P.pos[y][0] - f.a[0], P.pos[y][1] - f.a[1]))[0];
    if (id) pos[id] = [...f.b];
    else if (f.k === 'p' && pos.o && cerca(P.pos.o, f.a)) pos.o = [...f.b];
  });
  return { pos, fl: [] };
}
function pzVer() {
  const j = PZ.j, n = j.pasos.length; if (n < 2 || PZ.anim) return;
  PZ.anim = 1; $('#pzVer').disabled = true;
  let hecho = 0; const fin = () => { if (hecho++) return; clearTimeout(PZ.guarda); PZ.anim = 0; PZ.i = n - 1; if (document.getElementById('pzBox')) pzDibuja(PZ.sp); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {   // sin movimiento: un paso cada segundo
    let i = 0; const sig = () => { if (!document.getElementById('pzSvg')) return PZ.anim = 0; PZ.i = i; pzRedibuja(); const tx = $('#pzTxt'); if (tx) tx.textContent = pzTx(j.pasos[i].t || ''); if (++i < n) setTimeout(sig, 1000); else setTimeout(fin, 600); };
    return sig();
  }
  const dur = 1100, ini = performance.now();
  PZ.guarda = setTimeout(fin, dur * (n - 1) + 2000);   // por si el navegador pausa la animación
  const paso = t => {
    if (!document.getElementById('pzSvg') || hecho) return;
    const el = t - ini; if (el >= dur * (n - 1)) return setTimeout(fin, 400);
    const i = Math.floor(el / dur), f = (el - i * dur) / dur, e = f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2, A = j.pasos[i].pos, B = j.pasos[i + 1].pos, pos = {};
    Object.keys(B).forEach(id => { const a = A[id] || B[id], b = B[id]; pos[id] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; });
    if (PZ.i !== i) { const tx = $('#pzTxt'); if (tx) tx.textContent = pzTx(j.pasos[i].t || ''); }
    PZ.i = i; const c = document.querySelector('.pzCampo'); c.innerHTML = pzSvg(pos);
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
async function pzImagen() {
  const s = $('#pzSvg'); if (!s) return;
  const x = new XMLSerializer().serializeToString(s), url = URL.createObjectURL(new Blob([x], { type: 'image/svg+xml' })), im = new Image();
  im.onload = () => {
    const vb = s.viewBox.baseVal, es = 1600 / vb.width, c = document.createElement('canvas'); c.width = 1600; c.height = Math.round(vb.height * es);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `jugada-${PZ.sp}${PZ.j.n ? '-' + PZ.j.n.replace(/[^\w-]+/g, '_') : ''}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  };
  im.onerror = () => { URL.revokeObjectURL(url); aviso(pzT('No pude crear la imagen en este teléfono.')); };
  im.src = url;
}
function pzEnlaza() {
  pzCampoEnlaza();
  const j = PZ.j, sp = PZ.sp;
  document.querySelectorAll('[data-pzm]').forEach(b => b.onclick = () => { PZ.modo = b.dataset.pzm; document.querySelectorAll('[data-pzm]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#pzForm').onchange = async e => {
    const v = e.target.value, guardada = (pzGuardadas()[sp] || []).some(x => x.id === j.id), propia = !j.lb?.startsWith('l:') && (j.pasos.length > 1 || j.pasos[0].fl.length);
    if (propia && !guardada && !await pregunta(pzT('¿Abrir otra en la pizarra? Lo que no hayas guardado se pierde.'), { si: pzT('Abrir') })) { e.target.value = j.lb ?? 'f:' + j.f; return; }
    Object.assign(PZ, { j: pzCarga(sp, v), i: 0 }); pzDibuja(sp);
  };
  $('#pzMis').onchange = e => { const x = (pzGuardadas()[sp] || []).find(y => y.id === e.target.value); if (x) { Object.assign(PZ, { j: JSON.parse(JSON.stringify(x)), i: 0 }); pzDibuja(sp); } };
  $('#pzAnt').onclick = () => { if (PZ.i) { PZ.i--; pzDibuja(sp); } };
  $('#pzSig').onclick = () => { if (PZ.i < j.pasos.length - 1) { PZ.i++; pzDibuja(sp); } };
  $('#pzMasP').onclick = () => { if (j.pasos.length >= 12) return aviso(pzT('Una jugada puede tener hasta 12 pasos.')); j.pasos.splice(PZ.i + 1, 0, pzSiguiente(j.pasos[PZ.i])); PZ.i++; pzDibuja(sp); };
  $('#pzVer').onclick = pzVer;
  const anade = e => { const C = PZ_CAMPO[sp], n = j.tok.filter(t => t.e === e).length; if (n >= 20) return;
    const id = e + pzId(); j.tok.push({ id, e, n: String(n + 1) }); j.pasos.forEach(P => { P.pos[id] = [C.w * (e === 'a' ? .4 : .6), C.h * .5]; }); pzRedibuja(); };
  $('#pzMasA').onclick = () => anade('a'); $('#pzMasB').onclick = () => anade('b');
  $('#pzLimpia').onclick = () => { j.pasos[PZ.i].fl = []; pzRedibuja(); };
  $('#pzImg').onclick = pzImagen;
  $('#pzNueva').onclick = async () => { if ((j.pasos.length > 1 || j.pasos[0].fl.length) && !(pzGuardadas()[sp] || []).some(x => x.id === j.id) && !await pregunta(pzT('¿Empezar una jugada nueva? Lo que no hayas guardado se pierde.'), { si: pzT('Empezar') })) return;
    Object.assign(PZ, { j: pzNueva(sp, Math.max(0, j.f)), i: 0 }); pzDibuja(sp); };
  $('#pzGuarda').onclick = async () => {
    const n = (await pedir(pzT('Nombre de la jugada'), j.n || ''))?.trim(); if (!n) return;
    j.n = n.slice(0, 40); const G = pzGuardadas(), L = (G[sp] ??= []), i = L.findIndex(x => x.id === j.id);
    if (i >= 0) L[i] = JSON.parse(JSON.stringify(j)); else L.unshift(JSON.parse(JSON.stringify(j)));
    G[sp] = L.slice(0, 40); localStorage.setItem(PZ_KEY, JSON.stringify(G));
    if (typeof sonido === 'function') sonido('guardado'); pzDibuja(sp);
  };
  if ($('#pzBorra')) $('#pzBorra').onclick = async () => {
    if (!await pregunta(pzT('¿Borrar esta jugada guardada?'))) return;
    const G = pzGuardadas(); G[sp] = (G[sp] || []).filter(x => x.id !== j.id); localStorage.setItem(PZ_KEY, JSON.stringify(G));
    Object.assign(PZ, { j: pzNueva(sp, Math.max(0, j.f)), i: 0 }); pzDibuja(sp);
  };
}
