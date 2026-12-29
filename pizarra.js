// ---------- Pizarra táctica: jugadas y posiciones de cada deporte de equipo ----------
// Campo a escala (metros), fichas que se arrastran, flechas de carrera y de pase, jugadas por pasos que se pueden ver animadas,
// deshacer y rehacer, y pantalla completa: para editar con el campo grande y para mostrar la jugada a los jugadores.
// Las jugadas se guardan en este teléfono (localStorage 'saltolab_pizarra', por deporte). Depende de app.js (esc, $, pedir, pregunta, aviso, sonido).
const PZ_KEY = 'saltolab_pizarra';
const PZ = { sp: '', j: null, i: 0, modo: 'mover', arr: null, fl: null, anim: 0, full: false, ver: false, rot: false, lento: false, masAb: false, sel: null, hist: [], re: [], mod: false };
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
const PZ_DATOS = {"na":{"futbol":[["1","3","4","5","2","11","6","8","7","10","9"],["1","3","4","5","2","8","6","10","11","9","7"],["1","4","5","6","3","8","6","10","2","11","9"]],"futsal":[["1","2","3","4","5"],["1","2","3","4","5"],["1","2","3","4","5"]],"balonmano":[["Po","EI","LI","C","LD","ED","Pi"],["Po","EI","LI","LD","ED","Pi","Pi"],["Po","EI","LI","C","LD","ED","Pi"]],"baloncesto":[null,null,null],"voleibol":[null,null,null],"rugby":[["1","2","3","6","4","5","7","8","9","10","12","13","14","11","15"],["2","1","4","5","6","3","7","8","9","10","12","13","14","11","15"]],"ultimate":[null,null],"beisbol":[["1","2","3","4","6","5","7","8","9"],["1","2","3","4","6","5","7","8","9"]]},"forms":{"futbol":[{"n":"4-2-3-1","d":"Dos medios defensivos protegen a la defensa y tres mediapuntas juegan detrás de un solo delantero.","A":[[0.04,0.5],[0.17,0.15],[0.15,0.38],[0.15,0.62],[0.17,0.85],[0.27,0.4],[0.27,0.6],[0.4,0.15],[0.4,0.5],[0.4,0.85],[0.48,0.5]],"na":["1","3","4","5","2","6","8","11","10","7","9"]},{"n":"4-1-4-1","d":"Un solo medio defensivo entre líneas y cuatro medios por delante: muy usado para defender compacto y salir rápido.","A":[[0.04,0.5],[0.17,0.15],[0.15,0.38],[0.15,0.62],[0.17,0.85],[0.25,0.5],[0.36,0.12],[0.34,0.38],[0.34,0.62],[0.36,0.88],[0.47,0.5]],"na":["1","3","4","5","2","6","11","8","10","7","9"]},{"n":"5-3-2","d":"Tres centrales y dos carrileros que defienden en línea de cinco y suben por las bandas al atacar.","A":[[0.04,0.5],[0.22,0.08],[0.14,0.3],[0.13,0.5],[0.14,0.7],[0.22,0.92],[0.3,0.3],[0.28,0.5],[0.3,0.7],[0.44,0.4],[0.44,0.6]],"na":["1","3","4","5","6","2","8","10","7","11","9"]},{"n":"3-4-3","d":"Tres defensas, cuatro en el medio y tres delanteros: mucha gente arriba para presionar y atacar.","A":[[0.04,0.5],[0.15,0.28],[0.14,0.5],[0.15,0.72],[0.3,0.1],[0.27,0.38],[0.27,0.62],[0.3,0.9],[0.44,0.15],[0.47,0.5],[0.44,0.85]],"na":["1","4","5","6","3","8","10","2","11","9","7"]}],"futsal":[],"balonmano":[{"n":"Defensa 6-0","d":"Los seis defensores en línea junto al área: cierra bien los lanzamientos cercanos y obliga al rival a tirar de lejos.","A":[[0.03,0.5],[0.1,0.16],[0.17,0.3],[0.21,0.4],[0.21,0.6],[0.17,0.7],[0.1,0.84]],"na":["Po","1","2","3","4","5","6"],"B":[[0.97,0.5],[0.05,0.08],[0.3,0.22],[0.34,0.5],[0.3,0.78],[0.05,0.92],[0.155,0.5]],"nb":["Po","EI","LI","C","LD","ED","Pi"]},{"n":"Defensa 3-2-1","d":"Tres en la línea del área, dos más adelante y un avanzado que molesta al central rival. Es una defensa abierta y agresiva.","A":[[0.03,0.5],[0.12,0.18],[0.17,0.5],[0.12,0.82],[0.25,0.3],[0.25,0.7],[0.3,0.5]],"na":["Po","1","2","3","4","5","6"],"B":[[0.97,0.5],[0.05,0.08],[0.32,0.2],[0.38,0.5],[0.32,0.8],[0.05,0.92],[0.17,0.37]],"nb":["Po","EI","LI","C","LD","ED","Pi"]}],"baloncesto":[{"n":"Defensa individual","d":"Cada defensor sigue a un atacante y se coloca entre él y el aro.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.68,0.5],[0.75,0.21],[0.75,0.79],[0.92,0.14],[0.92,0.86]]},{"n":"Defensa en zona 3-2","d":"Tres defensores arriba y dos cerca del aro, cada uno cuida un espacio. Frena los tiros desde arriba y las penetraciones por el centro.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.68,0.5],[0.75,0.25],[0.75,0.75],[0.9,0.3],[0.9,0.7]]},{"n":"Defensa en zona 1-3-1","d":"Uno arriba, tres en línea a la altura del tiro libre y uno debajo del aro. Sirve para hacer trampas en las esquinas y cortar pases.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.68,0.5],[0.8,0.15],[0.8,0.5],[0.8,0.85],[0.92,0.5]]}],"voleibol":[{"n":"Sistema 5-1, rotación 1","d":"Un solo colocador (en zona 1), su opuesto en zona 4, dos receptores en diagonal y dos centrales; el líbero entra por el central de atrás.","A":[[0.17,0.83],[0.42,0.83],[0.42,0.5],[0.42,0.17],[0.17,0.17],[0.17,0.5]],"na":["Co","R","C","Op","R","L"]},{"n":"Recepción, rotación 1 (5-1)","d":"Reciben los dos receptores y el líbero. El colocador espera atrás, detrás del receptor de zona 2 para no cometer falta de posición, y sale a colocar.","A":[[0.06,0.9],[0.2,0.8],[0.42,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"na":["Co","R","C","Op","R","L"]},{"n":"Sistema 6-2","d":"Dos colocadores opuestos: coloca siempre el que está atrás y el de adelante ataca. Así hay tres atacantes en la red en todas las rotaciones.","A":[[0.17,0.83],[0.42,0.83],[0.42,0.5],[0.42,0.17],[0.17,0.17],[0.17,0.5]],"na":["Co","R","C","Co","R","C"]},{"n":"Sistema 4-2","d":"Dos colocadores opuestos que colocan cuando están adelante, así que solo hay dos atacantes en la red. Es el sistema más sencillo para empezar.","A":[[0.17,0.83],[0.42,0.83],[0.42,0.5],[0.42,0.17],[0.17,0.17],[0.17,0.5]],"na":["R","C","Co","R","C","Co"]},{"n":"Recepción de 2 (líbero y receptor)","d":"Solo el líbero y un receptor reciben el saque y se reparten el campo a lo ancho; los demás quedan libres para atacar rápido.","A":[[0.08,0.9],[0.38,0.82],[0.44,0.5],[0.46,0.14],[0.2,0.3],[0.2,0.65]],"na":["Co","R","C","Op","R","L"]}],"rugby":[],"ultimate":[{"n":"Stack dividido (split stack)","d":"Dos stacks verticales, uno a cada lado, con el centro libre: cada stack ataca su propio lado y el centro queda para los cortes largos.","A":[[0.3,0.5],[0.27,0.72],[0.42,0.27],[0.5,0.27],[0.42,0.73],[0.5,0.73],[0.62,0.5]],"B":[[0.35,0.5700000000000001],[0.32,0.79],[0.47,0.34],[0.55,0.34],[0.47,0.8],[0.55,0.8],[0.67,0.5700000000000001]]},{"n":"Stack lateral","d":"Los cortadores se ponen en fila junto a una banda y dejan casi todo el campo libre para cortar hacia el otro lado. Se usa mucho cerca de la zona de anotación.","A":[[0.3,0.55],[0.26,0.8],[0.45,0.12],[0.52,0.12],[0.59,0.12],[0.66,0.12],[0.73,0.12]],"B":[[0.35,0.6200000000000001],[0.31,0.8700000000000001],[0.5,0.19],[0.5700000000000001,0.19],[0.64,0.19],[0.7100000000000001,0.19],[0.78,0.19]]}],"beisbol":[{"n":"Cuadro adentro (corredor en tercera)","d":"Los cuatro del cuadro se acercan hasta el borde de la grama para cortar la carrera en el plato con una rola.","A":[[0.5,0.74],[0.5,0.96],[0.62,0.73],[0.56,0.64],[0.44,0.64],[0.38,0.73],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"na":["1","2","3","4","6","5","7","8","9"],"B":[[0.46,0.9],[0.33,0.74]],"nb":["B","C"]},{"n":"Defensa contra el toque","d":"Con corredor en primera, el 3 y el 5 cargan hacia el plato, el 4 cubre primera y el 6 cubre segunda.","A":[[0.5,0.74],[0.5,0.96],[0.6,0.82],[0.65,0.73],[0.5,0.58],[0.4,0.82],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"na":["1","2","3","4","6","5","7","8","9"],"B":[[0.46,0.9],[0.65,0.76]],"nb":["B","C"]}]},"lib":{"futbol":[{"t":"e","n":"Bloque bajo 4-4-2","d":"Las dos líneas de cuatro se juntan cerca de su área, a 10 o 15 m una de otra, para cerrar el centro y llevar al rival a las bandas.","A":[[0.04,0.5],[0.13,0.2],[0.12,0.4],[0.12,0.6],[0.13,0.8],[0.23,0.18],[0.22,0.4],[0.22,0.6],[0.23,0.82],[0.33,0.4],[0.33,0.6]],"B":[[0.96,0.5],[0.62,0.2],[0.6,0.4],[0.6,0.6],[0.62,0.8],[0.44,0.5],[0.36,0.27],[0.36,0.73],[0.2,0.1],[0.16,0.5],[0.2,0.9]],"o":"b5","P":[{"t":"El rival abre a la banda: todo el bloque se desliza hacia el lado del balón y el volante sale a presionar.","a":[["c","b8",0.24,0.12],["p","b8"],["c","b6",0.38,0.2],["c","b5",0.42,0.42],["c","a1",0.14,0.12],["c","a2",0.12,0.3],["c","a3",0.11,0.45],["c","a4",0.13,0.64],["c","a5",0.29,0.17],["c","a6",0.24,0.3],["c","a7",0.23,0.47],["c","a8",0.24,0.64],["c","a9",0.31,0.36],["c","a10",0.33,0.53]]},{"t":"Si el balón vuelve al centro, el bloque se cierra otra vez por dentro.","a":[["c","b5",0.42,0.5],["p","b5"],["c","b8",0.2,0.08],["c","b6",0.36,0.27],["c","a1",0.13,0.2],["c","a2",0.12,0.4],["c","a3",0.12,0.6],["c","a4",0.13,0.8],["c","a5",0.23,0.18],["c","a6",0.22,0.4],["c","a7",0.22,0.6],["c","a8",0.23,0.82],["c","a9",0.33,0.4],["c","a10",0.33,0.6]]}],"na":["1","3","4","5","2","11","6","8","7","10","9"]},{"t":"e","n":"Presión alta 4-3-3","d":"Los tres de arriba cierran al portero y a los centrales rivales y los interiores saltan sobre sus medios. La idea es robar cerca del arco rival.","A":[[0.12,0.5],[0.42,0.15],[0.36,0.38],[0.36,0.62],[0.42,0.85],[0.62,0.35],[0.52,0.5],[0.62,0.65],[0.82,0.3],[0.86,0.5],[0.82,0.7]],"B":[[0.97,0.5],[0.9,0.3],[0.9,0.7],[0.8,0.08],[0.8,0.92],[0.72,0.5],[0.68,0.22],[0.68,0.78],[0.55,0.5],[0.48,0.15],[0.48,0.85]],"o":"b0","P":[{"t":"El portero juega al central: el 9 salta a presionarlo cerrando el pase atrás y el equipo sube con él.","a":[["c","b1",0.88,0.25],["p","b1"],["c","a9",0.9,0.37],["c","a8",0.83,0.16],["c","a10",0.8,0.6],["c","a5",0.66,0.31],["c","a6",0.6,0.42],["c","a7",0.62,0.6],["c","a2",0.4,0.38],["c","a3",0.4,0.62]]},{"t":"Encerrado, el central pasa a su lateral: extremo, interior y lateral lo encierran contra la línea para robar.","a":[["c","b3",0.78,0.05],["p","b3"],["c","a8",0.79,0.15],["c","a5",0.7,0.12],["c","b9",0.6,0.12],["c","a1",0.54,0.2],["c","a9",0.85,0.33],["c","a6",0.64,0.3]]}],"na":["1","3","4","5","2","8","6","10","11","9","7"]},{"t":"e","n":"Salida con tres: el 6 entre centrales","d":"El 6 baja entre los centrales y salen tres contra los dos delanteros rivales, así siempre hay uno libre. Los laterales suben y abren el campo.","A":[[0.04,0.5],[0.28,0.08],[0.13,0.3],[0.13,0.7],[0.28,0.92],[0.12,0.5],[0.3,0.35],[0.3,0.65],[0.55,0.1],[0.6,0.5],[0.55,0.9]],"B":[[0.96,0.5],[0.68,0.15],[0.7,0.38],[0.7,0.62],[0.68,0.85],[0.45,0.2],[0.44,0.4],[0.44,0.6],[0.45,0.8],[0.24,0.42],[0.24,0.58]],"o":"a5","P":[{"t":"El 6 juega al central libre: los dos delanteros rivales no pueden cerrar a tres.","a":[["c","a2",0.15,0.25],["p","a2"],["c","b9",0.23,0.34],["c","b10",0.22,0.5]]},{"t":"El central conduce hacia delante y abre al lateral, que sube por la banda.","a":[["c","a2",0.22,0.19],["c","a1",0.4,0.06],["p","a1"],["c","b5",0.42,0.17],["c","b9",0.26,0.28],["c","a6",0.34,0.3]]}],"na":["1","3","4","5","2","6","8","10","11","9","7"]},{"t":"j","n":"Pared por banda y centro atrás","d":"El 7 juega con el 9 y sigue corriendo; el 9 devuelve de primera a la espalda del defensor. Luego el 7 da el pase atrás al 9 que entra al área.","A":[[0.62,0.82],[0.72,0.55],[0.5,0.9],[0.58,0.6]],"B":[[0.97,0.5],[0.78,0.75],[0.8,0.55],[0.82,0.35],[0.66,0.68]],"o":"a0","P":[{"t":"El 9 se acerca y recibe; el 7 sigue corriendo por la banda.","a":[["c","a1",0.71,0.68],["p","a1"],["c","a0",0.8,0.88],["c","b4",0.68,0.72]]},{"t":"El 9 devuelve de primera a la espalda del defensor.","a":[["c","a0",0.88,0.86],["p","a0"],["c","b1",0.84,0.78]]},{"t":"El 7 da el pase atrás y el 9 entra al área.","a":[["c","a1",0.9,0.5],["p","a1"],["c","a3",0.78,0.58],["c","b2",0.9,0.56]]},{"t":"Remate del 9.","a":[["t",1.0,0.47]]}],"na":["7","9","2","10"]},{"t":"j","n":"Saque de esquina al primer palo","d":"El 9 ataca el primer palo y desvía de cabeza; el 4 entra por el segundo palo para rematar. Los demás arrastran a sus marcas.","A":[[0.995,0.985],[0.86,0.56],[0.84,0.45],[0.87,0.38],[0.8,0.66],[0.77,0.5]],"B":[[0.985,0.5],[0.955,0.58],[0.93,0.66],[0.88,0.59],[0.86,0.47],[0.89,0.4],[0.82,0.62]],"o":"a0","P":[{"t":"El 9 corre al primer palo, el 4 al segundo y el 5 al punto de penal.","a":[["c","a1",0.95,0.6],["c","a3",0.94,0.4],["c","a2",0.89,0.5],["p","a1"],["c","b3",0.93,0.6],["c","b5",0.92,0.43]]},{"t":"El 9 peina el balón hacia el segundo palo.","a":[["c","a3",0.96,0.44],["p","a3"]]},{"t":"El 4 remata de cabeza.","a":[["t",1.0,0.49]]}],"na":["7","9","5","4","10","8"]},{"t":"j","n":"Contraataque 3 contra 2","d":"El que lleva el balón ataca por el centro para fijar a un defensor y suelta a la banda; el pase cruzado deja a uno solo ante el portero.","A":[[0.42,0.5],[0.4,0.15],[0.4,0.85]],"B":[[0.97,0.5],[0.7,0.4],[0.7,0.6],[0.36,0.56]],"o":"a0","P":[{"t":"El 8 conduce por el centro y los extremos corren por fuera.","a":[["c","a0",0.6,0.5],["c","a1",0.68,0.2],["c","a2",0.68,0.8],["c","b1",0.77,0.42],["c","b2",0.77,0.58],["c","b3",0.52,0.55]]},{"t":"Un defensor sale al 8, que suelta al 7.","a":[["c","a2",0.82,0.78],["p","a2"],["c","a1",0.86,0.32],["c","a0",0.76,0.5],["c","b2",0.8,0.6],["c","b1",0.84,0.48]]},{"t":"Pase cruzado del 7 al 11.","a":[["c","a1",0.9,0.38],["p","a1"],["c","b2",0.86,0.66]]},{"t":"El 11 define.","a":[["t",1.0,0.46]]}],"na":["8","11","7"]},{"t":"j","n":"Salida corta desde el portero","d":"Los centrales se abren a los lados del área, el portero juega al que está libre y el 6 se ofrece entre los delanteros rivales para jugar hacia delante.","A":[[0.03,0.5],[0.12,0.3],[0.12,0.7],[0.25,0.5],[0.3,0.08]],"B":[[0.22,0.36],[0.22,0.64],[0.34,0.45]],"o":"a0","P":[{"t":"Los centrales se abren y el portero juega al 5.","a":[["c","a1",0.12,0.2],["c","a2",0.12,0.8],["p","a2"]]},{"t":"El delantero rival presiona al 5; el 6 baja a ofrecerse.","a":[["c","b1",0.16,0.72],["c","a3",0.2,0.56],["p","a3"]]},{"t":"El 6 gira y abre al 3, que sube por la banda.","a":[["c","a4",0.4,0.1],["p","a4"],["c","b2",0.3,0.48]]}],"na":["1","4","5","6","3"]},{"t":"e","n":"Presión tras pérdida","d":"Justo después de perder el balón, los jugadores más cercanos presionan de inmediato durante unos segundos, antes de que el rival se organice. Si no recuperan, el equipo se repliega.","A":[[0.7,0.4],[0.68,0.6],[0.6,0.5],[0.78,0.3],[0.8,0.65],[0.5,0.3]],"B":[[0.72,0.5],[0.85,0.35],[0.85,0.6],[0.6,0.75],[0.58,0.25]],"o":"b0","P":[{"t":"Perdemos el balón: los tres más cercanos presionan al que lo tiene y le cierran los pases.","a":[["c","a0",0.7,0.42],["c","a1",0.7,0.58],["c","a4",0.775,0.5],["c","a2",0.62,0.5],["c","a3",0.79,0.37],["c","a5",0.55,0.32]]},{"t":"Sin salida, el rival se precipita y el 6 roba el pase.","a":[["c","a2",0.62,0.6],["p","a2"]]}],"na":["8","10","6","11","9","4"]},{"t":"j","n":"Tercer hombre","d":"Dos jugadores combinan para que un tercero, que llega de frente y sin marca, reciba el balón. Sirve para superar la presión sin que el que está de espaldas tenga que girarse.","A":[[0.45,0.6],[0.55,0.45],[0.6,0.8],[0.75,0.5]],"B":[[0.97,0.5],[0.59,0.57],[0.62,0.7],[0.82,0.45],[0.8,0.62]],"o":"a0","P":[{"t":"El 6 juega al 10, que está de espaldas y presionado.","a":[["c","a1",0.55,0.5],["p","a1"]]},{"t":"El 10 devuelve de primera al 8, que llega de frente: el tercer hombre.","a":[["c","a2",0.62,0.68],["p","a2"],["c","b2",0.66,0.75]]},{"t":"El 8 filtra al 9, que ataca la espalda de la defensa.","a":[["c","a3",0.86,0.6],["p","a3"],["c","b4",0.85,0.68]]},{"t":"Remate del 9.","a":[["t",1.0,0.52]]}],"na":["6","10","8","9"]}],"futsal":[{"t":"e","n":"Defensa en rombo 1-2-1","d":"El pívot molesta al que lleva el balón, las alas cierran los pases por dentro y el cierre cuida la espalda. El grupo se mueve junto hacia el lado del balón.","A":[[0.04,0.5],[0.14,0.5],[0.28,0.25],[0.28,0.75],[0.46,0.45]],"B":[[0.96,0.5],[0.58,0.18],[0.58,0.5],[0.58,0.82],[0.2,0.58]],"o":"b2","P":[{"t":"El balón va a la banda: el pívot sale a presionar y el rombo entero se desplaza hacia ese lado.","a":[["c","b1",0.55,0.15],["p","b1"],["c","a4",0.47,0.25],["c","a2",0.33,0.2],["c","a3",0.3,0.53],["c","a1",0.14,0.42],["c","b2",0.6,0.45]]},{"t":"Cambio de orientación: el grupo cruza junto al otro lado.","a":[["c","b3",0.55,0.85],["p","b3"],["c","a4",0.47,0.72],["c","a3",0.33,0.8],["c","a2",0.3,0.47],["c","a1",0.13,0.5],["c","b4",0.2,0.66]]}]},{"t":"e","n":"Portero jugador (5 contra 4)","d":"El portero sube como un jugador más para atacar con cinco contra cuatro. Se usa al final del partido cuando hay que marcar; deja el arco vacío.","A":[[0.55,0.5],[0.7,0.12],[0.7,0.88],[0.88,0.3],[0.88,0.7]],"B":[[0.97,0.5],[0.78,0.5],[0.72,0.28],[0.72,0.72],[0.87,0.5]],"o":"a0","P":[{"t":"El portero jugador abre al ala: cinco contra cuatro, siempre hay uno libre.","a":[["c","a1",0.68,0.14],["p","a1"],["c","b2",0.73,0.27],["c","b1",0.78,0.42],["c","b4",0.87,0.42],["c","b3",0.74,0.62]]},{"t":"El ala juega al pívot del primer palo y la defensa se cierra hacia ese lado.","a":[["c","a3",0.86,0.22],["p","a3"],["c","b4",0.86,0.36],["c","b1",0.8,0.33]]},{"t":"Pase al segundo palo: el compañero libre empuja.","a":[["c","a4",0.9,0.66],["p","a4"]]},{"t":"Gol al arco que quedó desprotegido.","a":[["t",1.0,0.56]]}]},{"t":"j","n":"Pívot de espaldas y tiro del ala","d":"El pívot recibe de espaldas, aguanta el balón y lo devuelve al ala que entra de frente para tirar.","A":[[0.04,0.5],[0.35,0.5],[0.5,0.15],[0.5,0.85],[0.8,0.5]],"B":[[0.97,0.5],[0.55,0.3],[0.55,0.7],[0.65,0.5],[0.86,0.5]],"o":"a1","P":[{"t":"El cierre pasa al pívot.","a":[["p","a4"]]},{"t":"El ala entra en diagonal y el pívot se la devuelve.","a":[["c","a2",0.72,0.3],["p","a2"],["c","b1",0.66,0.36]]},{"t":"Tiro del ala.","a":[["t",1.0,0.44]]}]},{"t":"j","n":"Saque de esquina con pase atrás","d":"El 5 arrastra a su marca al primer palo y el saque va atrás al 2, que llega de frente para tirar.","A":[[0.04,0.5],[0.62,0.5],[0.995,0.01],[0.86,0.64],[0.9,0.28]],"B":[[0.97,0.5],[0.92,0.36],[0.88,0.7],[0.8,0.48],[0.74,0.64]],"o":"a2","P":[{"t":"El 5 va al primer palo, el 2 llega desde atrás.","a":[["c","a4",0.95,0.38],["c","a1",0.72,0.38],["p","a1"],["c","b1",0.94,0.44]]},{"t":"Tiro del 2.","a":[["t",1.0,0.52]]}]},{"t":"e","n":"Presión en todo el campo","d":"Todo el equipo presiona arriba desde el saque del portero rival: el pívot cierra el pase de vuelta al portero y las alas presionan a quien recibe, contra la banda.","A":[[0.04,0.5],[0.4,0.5],[0.6,0.25],[0.6,0.75],[0.75,0.5]],"B":[[0.96,0.5],[0.85,0.15],[0.85,0.85],[0.68,0.5],[0.5,0.5]],"o":"b0","P":[{"t":"El portero rival saca a un lado: el pívot cierra la vuelta al portero y el ala salta sobre el que recibe.","a":[["c","b1",0.86,0.12],["p","b1"],["c","a4",0.92,0.3],["c","a2",0.8,0.15],["c","a3",0.66,0.62],["c","a1",0.55,0.45]]},{"t":"Encerrado contra la banda, pierde el balón.","a":[["p","a2"]]}]},{"t":"j","n":"Rotación en paralelo (3-1)","d":"En el 3-1 el cierre pasa al ala y corre por la banda por delante de él, mientras el ala ocupa el sitio del cierre. Así el equipo rota sin perder el orden.","A":[[0.04,0.5],[0.15,0.5],[0.3,0.15],[0.3,0.85],[0.6,0.5]],"B":[[0.96,0.5],[0.55,0.3],[0.55,0.7],[0.68,0.5],[0.4,0.55]],"o":"a1","P":[{"t":"El cierre pasa al ala.","a":[["p","a2"]]},{"t":"El cierre corre por la banda y el ala baja a su sitio.","a":[["c","a1",0.48,0.1],["c","a2",0.2,0.45]]},{"t":"El ala le devuelve el balón por la banda.","a":[["p","a1"]]},{"t":"Remate o pase al pívot.","a":[["t",1.0,0.4]]}]}],"balonmano":[{"t":"j","n":"Cruce entre central y lateral","d":"El central ataca el hueco entre dos defensores y el lateral cruza por detrás; si el defensor sigue al central, el lateral recibe libre para lanzar.","A":[[0.04,0.5],[0.95,0.08],[0.72,0.22],[0.68,0.5],[0.72,0.78],[0.95,0.92],[0.85,0.5]],"B":[[0.97,0.5],[0.84,0.1],[0.84,0.26],[0.84,0.42],[0.84,0.58],[0.84,0.74],[0.84,0.9]],"o":"a3","P":[{"t":"El central bota hacia el hueco y el lateral cruza por detrás.","a":[["c","a3",0.77,0.36],["c","a2",0.71,0.46],["c","b3",0.8,0.4]]},{"t":"Pase al lateral, que llega lanzado.","a":[["c","a2",0.75,0.52],["p","a2"]]},{"t":"Lanzamiento en suspensión.","a":[["t",1.0,0.46]]}],"na":["Po","EI","LI","C","LD","ED","Pi"]},{"t":"j","n":"Bloqueo y continuación del pivote","d":"El pivote bloquea al defensor del central; si dos defensores van al central, el pivote gira hacia el área y recibe solo.","A":[[0.04,0.5],[0.95,0.08],[0.72,0.22],[0.68,0.5],[0.72,0.78],[0.95,0.92],[0.85,0.5]],"B":[[0.97,0.5],[0.84,0.1],[0.84,0.26],[0.84,0.42],[0.84,0.58],[0.84,0.74],[0.84,0.9]],"o":"a3","P":[{"t":"El pivote sale a bloquear y el central ataca por su lado.","a":[["c","a6",0.81,0.44],["c","a3",0.76,0.57],["c","b4",0.8,0.6]]},{"t":"El pivote gira hacia el área y recibe.","a":[["c","a6",0.85,0.5],["p","a6"]]},{"t":"Lanzamiento del pivote.","a":[["t",1.0,0.5]]}],"na":["Po","EI","LI","C","LD","ED","Pi"]},{"t":"j","n":"Circulación y pase al extremo","d":"El balón pasa rápido de lado a lado para mover la defensa; cuando el último defensor sale, el extremo entra y lanza desde el ángulo.","A":[[0.04,0.5],[0.95,0.08],[0.72,0.22],[0.68,0.5],[0.72,0.78],[0.95,0.92],[0.85,0.5]],"B":[[0.97,0.5],[0.84,0.1],[0.84,0.26],[0.84,0.42],[0.84,0.58],[0.84,0.74],[0.84,0.9]],"o":"a2","P":[{"t":"Pase del lateral izquierdo al central.","a":[["p","a3"],["c","b2",0.82,0.3],["c","b3",0.82,0.46]]},{"t":"Del central al lateral derecho, que amenaza el lanzamiento.","a":[["c","a4",0.76,0.74],["p","a4"],["c","b5",0.8,0.72],["c","b6",0.82,0.84]]},{"t":"El extremo entra y recibe.","a":[["c","a5",0.92,0.84],["p","a5"]]},{"t":"Lanzamiento desde el extremo.","a":[["t",1.0,0.56]]}],"na":["Po","EI","LI","C","LD","ED","Pi"]},{"t":"j","n":"Contragolpe con pase largo del portero","d":"Al recuperar el balón, el extremo sale corriendo y el portero le pasa largo antes de que la defensa rival vuelva.","A":[[0.03,0.5],[0.1,0.16],[0.17,0.3],[0.21,0.4],[0.21,0.6],[0.17,0.7],[0.1,0.84]],"B":[[0.97,0.5],[0.05,0.08],[0.3,0.22],[0.34,0.5],[0.3,0.78],[0.05,0.92],[0.155,0.5]],"o":"a0","P":[{"t":"Los extremos salen corriendo y el portero lanza largo.","a":[["c","a6",0.78,0.84],["c","a1",0.6,0.16],["p","a6"],["c","b4",0.5,0.74],["c","b5",0.4,0.88]]},{"t":"El extremo lanza solo ante el portero.","a":[["c","a6",0.85,0.7],["t",1.0,0.52]]}],"na":["Po","EI","LI","C","Pi","LD","ED"]},{"t":"e","n":"Basculación de la defensa 6-0","d":"La defensa en línea se mueve junta hacia el lado del balón: sale el defensor más cercano al que lo tiene y los demás ayudan por dentro, sin dejar huecos entre ellos.","A":[[0.03,0.5],[0.1,0.16],[0.17,0.3],[0.21,0.4],[0.21,0.6],[0.17,0.7],[0.1,0.84]],"B":[[0.97,0.5],[0.05,0.08],[0.3,0.22],[0.34,0.5],[0.3,0.78],[0.05,0.92],[0.155,0.5]],"o":"b3","P":[{"t":"El balón va al lateral derecho rival: el defensor de ese lado sale y los demás se desplazan hacia el balón.","a":[["p","b4"],["c","a5",0.24,0.72],["c","a4",0.21,0.57],["c","a3",0.19,0.42],["c","a2",0.15,0.3]]},{"t":"Pasa al extremo: el último defensor cierra el ángulo y el de al lado vuelve a la línea.","a":[["p","b5"],["c","a6",0.11,0.83],["c","a5",0.18,0.7]]}],"na":["Po","1","2","3","4","5","6"],"nb":["Po","EI","LI","C","LD","ED","Pi"]},{"t":"j","n":"El extremo entra de segundo pivote","d":"El extremo deja su banda y entra entre los defensores como segundo pivote. Con dos pivotes a la defensa en línea le cuesta más y se abren huecos para pasar al área.","A":[[0.04,0.5],[0.95,0.08],[0.72,0.22],[0.68,0.5],[0.72,0.78],[0.95,0.92],[0.85,0.5]],"B":[[0.97,0.5],[0.84,0.1],[0.84,0.26],[0.84,0.42],[0.84,0.58],[0.84,0.74],[0.84,0.9]],"o":"a3","P":[{"t":"El extremo izquierdo corre por detrás de la defensa y se convierte en segundo pivote.","a":[["c","a1",0.89,0.32]]},{"t":"Pase al lateral izquierdo; su defensor sale a frenarlo.","a":[["p","a2"],["c","b2",0.8,0.22]]},{"t":"El lateral fija a su defensor y pasa al pivote que entró.","a":[["c","a2",0.76,0.3],["p","a1"]]},{"t":"Lanzamiento del pivote.","a":[["t",1.0,0.45]]}],"na":["Po","EI","LI","C","LD","ED","Pi"]}],"baloncesto":[{"t":"j","n":"Bloqueo directo y continuación","d":"El 5 pone un bloqueo al defensor del base; el base bota por encima del bloqueo y, si el pívot rival sale a ayudar, pasa al 5 que corta hacia el aro.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.86,0.6]],"B":[[0.67,0.5],[0.74,0.2],[0.74,0.8],[0.9,0.12],[0.89,0.58]],"o":"a0","P":[{"t":"El 5 sube a bloquear al defensor del base.","a":[["c","a4",0.685,0.42]]},{"t":"El base bota pegado al bloqueo y el pívot rival sale a frenarlo.","a":[["c","a0",0.68,0.29],["c","b4",0.75,0.36],["c","b0",0.66,0.56]]},{"t":"El 5 se abre hacia el aro y recibe.","a":[["c","a4",0.88,0.46],["p","a4"]]},{"t":"Bandeja del 5.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Dar y cortar","d":"El base pasa al ala y corta enseguida hacia el aro por delante de su defensor; el ala le devuelve el balón para una bandeja.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.67,0.5],[0.75,0.21],[0.75,0.79],[0.92,0.14],[0.92,0.86]],"o":"a0","P":[{"t":"Pase del base al ala.","a":[["p","a1"],["c","b0",0.69,0.4]]},{"t":"El base corta hacia el aro y recibe de vuelta.","a":[["c","a0",0.89,0.42],["p","a0"]]},{"t":"Bandeja.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Corte por la espalda (puerta atrás)","d":"Cuando el defensor niega el pase al ala, el ala amaga salir y corta por su espalda hacia el aro. El pase suele ir picado.","A":[[0.62,0.5],[0.72,0.16],[0.7,0.85],[0.93,0.06],[0.93,0.94]],"B":[[0.67,0.5],[0.7,0.22],[0.75,0.79],[0.92,0.14],[0.92,0.86]],"o":"a0","P":[{"t":"El ala amaga salir hacia el balón y su defensor lo sigue.","a":[["c","a1",0.67,0.2],["c","b1",0.66,0.27]]},{"t":"Corte por la espalda y pase picado.","a":[["c","a1",0.91,0.4],["p","a1"]]},{"t":"Bandeja.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Contraataque 2 contra 1","d":"El que bota ataca el aro para obligar al defensor a decidir: si el defensor se queda con él, pasa al compañero que corre por el otro carril.","A":[[0.5,0.38],[0.5,0.78]],"B":[[0.82,0.5]],"o":"a0","P":[{"t":"Los dos corren por carriles separados.","a":[["c","a0",0.78,0.4],["c","a1",0.8,0.76],["c","b0",0.84,0.44]]},{"t":"El defensor va al que bota, que pasa al compañero.","a":[["c","a1",0.9,0.62],["p","a1"],["c","b0",0.81,0.42]]},{"t":"Bandeja.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Bloqueo y apertura (pick and pop)","d":"Como el bloqueo directo, pero el que bloquea se abre hacia fuera para tirar de tres en vez de ir al aro. Funciona contra pívots que se quedan cerca de la canasta.","A":[[0.62,0.5],[0.7,0.15],[0.7,0.85],[0.93,0.06],[0.86,0.6]],"B":[[0.67,0.5],[0.74,0.2],[0.74,0.8],[0.9,0.12],[0.89,0.58]],"o":"a0","P":[{"t":"El 4 sube a bloquear al defensor del base.","a":[["c","a4",0.685,0.42]]},{"t":"El base usa el bloqueo y el defensor del 4 se queda cerca del aro.","a":[["c","a0",0.68,0.29],["c","b0",0.66,0.52],["c","b4",0.86,0.46]]},{"t":"El 4 se abre detrás de la línea de tres y recibe solo.","a":[["c","a4",0.65,0.64],["p","a4"]]},{"t":"Tiro de tres.","a":[["t",0.944,0.5]]}]},{"t":"j","n":"Saque de fondo en caja","d":"Saque desde la línea de fondo con cuatro jugadores en un cuadrado junto a la zona. Se mueven a la vez, con bloqueos y cortes, para que el que saca tenga varios pases posibles en solo cinco segundos.","A":[[1.02,0.62],[0.93,0.3],[0.93,0.7],[0.8,0.3],[0.8,0.7]],"B":[[0.96,0.55],[0.89,0.38],[0.89,0.62],[0.76,0.38],[0.76,0.62]],"o":"a0","P":[{"t":"El de abajo de un lado sale hacia la esquina y arrastra a su defensor.","a":[["c","a1",0.97,0.06],["c","b1",0.93,0.14]]},{"t":"El de arriba de ese lado bloquea al defensor del otro alto.","a":[["c","a3",0.79,0.54]]},{"t":"El otro alto corta por detrás del bloqueo hacia el aro y recibe.","a":[["c","a4",0.92,0.48],["p","a4"]]},{"t":"Bandeja.","a":[["t",0.944,0.5]]}]}],"voleibol":[{"t":"e","n":"Defensa con bloqueo doble","d":"Dos bloquean frente al atacante; el zaguero de zona 1 cuida la línea, el de zona 5 la diagonal, el 6 el fondo y el delantero que no bloquea baja para la finta corta.","A":[[0.13,0.85],[0.46,0.82],[0.46,0.5],[0.46,0.18],[0.13,0.15],[0.14,0.5]],"B":[[0.68,0.86],[0.57,0.6],[0.56,0.15],[0.82,0.2],[0.85,0.5],[0.82,0.8]],"o":"b1","P":[{"t":"El colocador rival levanta a su zona 4: el central corre a bloquear junto al de zona 2 y los demás van a su sitio.","a":[["c","b0",0.56,0.86],["p","b0"],["c","a1",0.48,0.86],["c","a2",0.48,0.77],["c","a3",0.33,0.18],["c","a4",0.13,0.18],["c","a0",0.12,0.88],["c","a5",0.05,0.5]]},{"t":"El rival remata a la diagonal y el zaguero de zona 5 defiende.","a":[["t",0.15,0.25]]}],"na":["1","2","3","4","5","6"]},{"t":"j","n":"Primer tiempo del central","d":"El líbero pasa al colocador; el central salta en el momento de la colocación y remata una bola corta y rápida, antes de que el bloqueo rival se forme.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62]]},{"t":"Pase al colocador; el central arranca.","a":[["p","a0"],["c","a2",0.45,0.55],["c","a4",0.36,0.12]]},{"t":"Colocación corta al central.","a":[["p","a2"],["c","b2",0.53,0.52]]},{"t":"Remate al campo rival.","a":[["t",0.75,0.28]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Ataque por zona 4","d":"Colocación alta al atacante de zona 4, a la izquierda de la red (en esta rotación, el opuesto). Es la jugada más segura cuando la recepción no es buena.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62]]},{"t":"Pase al colocador; el opuesto se separa de la red para tomar impulso.","a":[["p","a0"],["c","a3",0.34,0.06]]},{"t":"Colocación alta a zona 4 y bloqueo doble rival.","a":[["c","a3",0.46,0.12],["p","a3"],["c","b1",0.52,0.11],["c","b2",0.52,0.19]]},{"t":"Remate en diagonal.","a":[["t",0.88,0.78]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Ataque del zaguero por el centro (pipe)","d":"El central amaga el primer tiempo para atraer al bloqueo central rival y el receptor de atrás ataca por el centro saltando antes de la línea de 3 m.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62],["c","a4",0.12,0.4]]},{"t":"Pase al colocador; el central amaga el primer tiempo.","a":[["p","a0"],["c","a2",0.46,0.55],["c","b2",0.52,0.55]]},{"t":"Colocación al zaguero, que salta antes de la línea de 3 m.","a":[["c","a4",0.3,0.46],["p","a4"]]},{"t":"Remate al centro del campo rival.","a":[["t",0.85,0.5]]}],"na":["Co","R","C","Op","R","L"]},{"t":"e","n":"Defensa con el 6 adelantado","d":"El zaguero de zona 6 se adelanta detrás del bloqueo para las fintas y los balones que rebotan en el bloqueo; los de zona 1 y 5 cubren el fondo. Sirve contra equipos que fintan mucho.","A":[[0.13,0.85],[0.46,0.82],[0.46,0.5],[0.46,0.18],[0.13,0.15],[0.14,0.5]],"B":[[0.68,0.86],[0.57,0.6],[0.56,0.15],[0.82,0.2],[0.85,0.5],[0.82,0.8]],"o":"b1","P":[{"t":"El rival levanta a su zona 4: bloquean dos y el 6 sube detrás del bloqueo.","a":[["c","b0",0.56,0.86],["p","b0"],["c","a1",0.48,0.86],["c","a2",0.48,0.77],["c","a5",0.32,0.72],["c","a0",0.1,0.92],["c","a4",0.1,0.3],["c","a3",0.3,0.18]]},{"t":"El atacante finta por encima del bloqueo y el 6, que ya está ahí, la defiende.","a":[["t",0.35,0.66]]}],"na":["1","2","3","4","5","6"]},{"t":"e","n":"Cobertura del atacante","d":"Cuando un compañero ataca, los demás se acercan formando un semicírculo bajo y cerca de él, listos para levantar el balón si el bloqueo rival lo devuelve.","A":[[0.44,0.62],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"a0","P":[{"t":"Colocación a zona 4 y el equipo se acerca al atacante.","a":[["c","a3",0.46,0.12],["p","a3"],["c","a2",0.36,0.24],["c","a4",0.3,0.08],["c","a5",0.3,0.32],["c","a1",0.24,0.48],["c","a0",0.4,0.4],["c","b1",0.53,0.12],["c","b2",0.53,0.2]]},{"t":"El bloqueo rival devuelve el balón y lo levanta el líbero, que estaba cubriendo.","a":[["p","a5"]]},{"t":"El balón vuelve al colocador para atacar otra vez.","a":[["c","a0",0.44,0.6],["p","a0"]]}],"na":["Co","R","C","Op","R","L"]},{"t":"e","n":"Bloqueo triple","d":"Contra un atacante muy fuerte y una colocación alta, los tres delanteros bloquean juntos. Cierra mucho la red, pero deja más espacio libre atrás para las fintas.","A":[[0.13,0.85],[0.46,0.82],[0.46,0.5],[0.46,0.18],[0.13,0.15],[0.14,0.5]],"B":[[0.68,0.86],[0.57,0.6],[0.56,0.15],[0.82,0.2],[0.85,0.5],[0.82,0.8]],"o":"b1","P":[{"t":"Colocación alta a la zona 4 rival: los tres delanteros corren a bloquear juntos.","a":[["c","b0",0.56,0.86],["p","b0"],["c","a1",0.48,0.87],["c","a2",0.48,0.77],["c","a3",0.48,0.67],["c","a0",0.1,0.9],["c","a5",0.12,0.5],["c","a4",0.18,0.22]]},{"t":"Remata contra el bloqueo; detrás quedan tres defensores.","a":[["t",0.2,0.55]]}],"na":["1","2","3","4","5","6"]},{"t":"j","n":"Ataque del opuesto por zona 2","d":"En la rotación 1 el opuesto recibe libre y se cambia a la derecha de la red; el colocador le da un pase hacia atrás y ataca por zona 2, lejos del bloqueador central rival.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto y los delanteros cambian de lado.","a":[["p","a5"],["c","a0",0.44,0.62],["c","a3",0.36,0.86],["c","a1",0.36,0.14]]},{"t":"Pase al colocador; el central amaga un primer tiempo.","a":[["p","a0"],["c","a2",0.45,0.48]]},{"t":"Pase hacia atrás al opuesto, que ataca por zona 2.","a":[["c","a3",0.46,0.86],["p","a3"],["c","b3",0.53,0.86],["c","b2",0.53,0.76]]},{"t":"Remate en paralela.","a":[["t",0.9,0.92]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Desplazamiento del central (slide)","d":"El central corre por detrás del colocador y salta con una sola pierna, como en una bandeja, hacia zona 2. Al bloqueador central rival le cuesta mucho seguirlo.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62]]},{"t":"Pase al colocador; el central corre por detrás de él.","a":[["p","a0"],["c","a2",0.4,0.76]]},{"t":"Colocación rápida hacia atrás: el central salta con una pierna en zona 2.","a":[["c","a2",0.46,0.86],["p","a2"],["c","b2",0.53,0.75]]},{"t":"Remate antes de que llegue el bloqueo.","a":[["t",0.82,0.7]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Cruce entre central y opuesto","d":"El central amaga un primer tiempo delante del colocador y el opuesto cruza por detrás para atacar en el mismo sitio un instante después, cuando el bloqueador rival ya saltó.","A":[[0.06,0.9],[0.2,0.8],[0.38,0.5],[0.46,0.15],[0.2,0.2],[0.2,0.5]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival al líbero; el colocador corre a su puesto.","a":[["p","a5"],["c","a0",0.44,0.62]]},{"t":"Pase al colocador; el central arranca al primer tiempo y el opuesto corre por detrás de él.","a":[["p","a0"],["c","a2",0.45,0.5],["c","a3",0.38,0.36],["c","b2",0.53,0.5]]},{"t":"El central salta sin balón y el bloqueador salta con él; el balón va al opuesto.","a":[["c","a3",0.46,0.38],["p","a3"]]},{"t":"Remate por el hueco que dejó el bloqueo.","a":[["t",0.8,0.35]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Contraataque tras defensa","d":"Después de bloquear y defender, el equipo pasa del ataque rival al propio: el defensor levanta el balón alto al centro, el colocador llega desde atrás y coloca a un atacante que ya se abrió.","A":[[0.13,0.85],[0.46,0.82],[0.46,0.5],[0.46,0.18],[0.13,0.15],[0.14,0.5]],"B":[[0.68,0.86],[0.57,0.6],[0.56,0.15],[0.82,0.2],[0.85,0.5],[0.82,0.8]],"o":"b1","P":[{"t":"El rival levanta a su zona 4 y bloquean el receptor y el central.","a":[["c","b0",0.56,0.86],["p","b0"],["c","a1",0.48,0.86],["c","a2",0.48,0.77],["c","a3",0.32,0.16],["c","a0",0.1,0.9],["c","a5",0.06,0.5],["c","a4",0.14,0.22]]},{"t":"Remate a la diagonal: el receptor de zona 5 lo defiende y el colocador sale hacia la red.","a":[["p","a4"],["c","a0",0.44,0.62]]},{"t":"La defensa llega alta al colocador y el opuesto se abre para atacar.","a":[["p","a0"],["c","a3",0.3,0.08]]},{"t":"Colocación alta al opuesto en zona 4.","a":[["c","a3",0.46,0.12],["p","a3"]]},{"t":"Remate.","a":[["t",0.85,0.6]]}],"na":["Co","R","C","Op","R","L"]},{"t":"j","n":"Segundo toque del colocador","d":"Si el colocador juega adelante y el pase llega cerca de la red, puede pasar el balón al campo rival en el segundo toque en vez de colocar. Solo puede hacerlo el colocador de adelante: uno de atrás no puede atacar desde la zona de ataque un balón que está por encima de la red.","A":[[0.44,0.78],[0.2,0.25],[0.4,0.5],[0.15,0.85],[0.38,0.15],[0.2,0.55]],"B":[[1.02,0.8],[0.55,0.18],[0.55,0.5],[0.55,0.82],[0.8,0.3],[0.8,0.7]],"o":"b0","P":[{"t":"Saque rival: el líbero recibe con un pase alto pegado a la red.","a":[["p","a5"]]},{"t":"El balón llega pegado a la red y el central amaga atacar.","a":[["c","a0",0.46,0.62],["p","a0"],["c","a2",0.45,0.5]]},{"t":"El colocador salta como para colocar y la deja suave en el campo rival.","a":[["t",0.66,0.66]]}],"na":["Co","R","C","Op","R","L"]}],"rugby":[{"t":"e","n":"Ataque con grupos 1-3-3-1","d":"Los delanteros se reparten a lo ancho: uno en cada banda y dos grupos de tres en el centro, con los tres cuartos detrás para jugar por delante o por detrás de ellos.","A":[[0.44,0.4],[0.42,0.08],[0.46,0.28],[0.47,0.32],[0.46,0.36],[0.46,0.55],[0.47,0.59],[0.46,0.63],[0.44,0.92],[0.4,0.48],[0.36,0.66],[0.34,0.78],[0.36,0.86],[0.38,0.16],[0.24,0.5]],"B":[[0.55,0.1],[0.56,0.22],[0.56,0.32],[0.56,0.42],[0.55,0.52],[0.56,0.62],[0.56,0.72],[0.55,0.82],[0.55,0.92],[0.6,0.38],[0.6,0.66],[0.75,0.15],[0.75,0.85],[0.82,0.5],[0.58,0.46]],"o":"a0","P":[{"t":"El 9 pasa al 10 y el grupo de tres de la derecha se prepara para atacar la línea.","a":[["p","a9"],["c","a5",0.48,0.54],["c","a6",0.47,0.6],["c","a7",0.48,0.66]]},{"t":"El 10 da al del medio del grupo, que carga contra la defensa con sus dos compañeros al lado.","a":[["c","a6",0.5,0.6],["p","a6"],["c","a5",0.5,0.53],["c","a7",0.5,0.67]]}],"na":["9","1","2","3","4","5","6","7","8","10","12","13","14","11","15"]},{"t":"e","n":"Defensa en línea","d":"Una línea recta que sube junta para cortar el tiempo del rival, con el zaguero y los alas cubriendo las patadas por detrás.","A":[[0.45,0.1],[0.45,0.18],[0.45,0.26],[0.45,0.34],[0.45,0.42],[0.45,0.5],[0.45,0.58],[0.45,0.66],[0.45,0.74],[0.45,0.82],[0.43,0.9],[0.36,0.94],[0.24,0.5],[0.34,0.06],[0.41,0.38]],"B":[[0.53,0.4],[0.5,0.33],[0.51,0.29],[0.5,0.37],[0.56,0.48],[0.59,0.56],[0.62,0.64],[0.65,0.72],[0.68,0.8],[0.71,0.88],[0.58,0.25],[0.6,0.18],[0.62,0.1],[0.57,0.32],[0.85,0.5]],"o":"b0","P":[{"t":"El rival abre el balón y la línea sube junta, sin dejar huecos.","a":[["c","b10",0.56,0.24],["p","b10"],["c","a0",0.5,0.1],["c","a1",0.5,0.18],["c","a5",0.49,0.5],["c","a6",0.49,0.58],["c","a7",0.49,0.66],["c","a8",0.49,0.74],["c","a9",0.49,0.82]]},{"t":"Otro pase hacia fuera: los de fuera siguen subiendo y el primero que llega placa.","a":[["c","b11",0.58,0.17],["p","b11"],["c","a1",0.52,0.19],["c","a0",0.55,0.09]]}],"na":["11","13","12","6","1","2","3","7","10","4","5","14","15","9","8"]},{"t":"j","n":"Primera fase desde la melé con el zaguero","d":"El 9 pasa al 10, el 10 al 12 y el 15 entra en la línea entre el 12 y el 13 para romper. Los pases siempre van hacia atrás o en línea.","A":[[0.47,0.46],[0.47,0.5],[0.47,0.54],[0.44,0.42],[0.44,0.47],[0.44,0.53],[0.44,0.58],[0.41,0.5],[0.46,0.62],[0.4,0.7],[0.36,0.76],[0.33,0.82],[0.3,0.9],[0.36,0.1],[0.22,0.5]],"B":[[0.53,0.46],[0.53,0.5],[0.53,0.54],[0.56,0.42],[0.56,0.47],[0.56,0.53],[0.56,0.58],[0.59,0.5],[0.54,0.62],[0.6,0.7],[0.62,0.76],[0.64,0.82],[0.66,0.9],[0.66,0.1],[0.8,0.5]],"o":"a8","P":[{"t":"El 9 pasa al 10 y el 15 empieza a entrar.","a":[["c","a9",0.42,0.7],["p","a9"],["c","a14",0.32,0.72]]},{"t":"El 10 pasa al 12; el 15 corre entre el 12 y el 13.","a":[["c","a10",0.4,0.77],["p","a10"],["c","a14",0.38,0.8],["c","b10",0.55,0.72],["c","b11",0.58,0.88]]},{"t":"El 12 pasa al 15, que entra a toda velocidad.","a":[["c","a14",0.4,0.81],["p","a14"]]},{"t":"El 15 rompe la línea.","a":[["c","a14",0.72,0.8],["c","a12",0.64,0.9]]}],"na":["1","2","3","6","4","5","7","8","9","10","12","13","14","11","15"]},{"t":"j","n":"Bucle del apertura","d":"El 10 pasa al 12 y corre por detrás de él para volver a recibir por fuera; así ataca con un hombre de más en la banda.","A":[[0.47,0.46],[0.47,0.5],[0.47,0.54],[0.44,0.42],[0.44,0.47],[0.44,0.53],[0.44,0.58],[0.41,0.5],[0.46,0.62],[0.4,0.7],[0.36,0.76],[0.33,0.82],[0.3,0.9],[0.36,0.1],[0.22,0.5]],"B":[[0.53,0.46],[0.53,0.5],[0.53,0.54],[0.56,0.42],[0.56,0.47],[0.56,0.53],[0.56,0.58],[0.59,0.5],[0.54,0.62],[0.6,0.7],[0.62,0.76],[0.64,0.82],[0.66,0.9],[0.66,0.1],[0.8,0.5]],"o":"a8","P":[{"t":"El 9 pasa al 10.","a":[["c","a9",0.42,0.7],["p","a9"]]},{"t":"El 10 pasa al 12 y corre por detrás de él.","a":[["c","a10",0.41,0.76],["p","a10"],["c","a9",0.37,0.8]]},{"t":"El 12 devuelve al 10 por fuera.","a":[["c","a9",0.39,0.84],["p","a9"],["c","b11",0.6,0.83]]},{"t":"El 10 fija al último defensor y pasa al 14.","a":[["c","a9",0.52,0.86],["c","a12",0.5,0.93],["p","a12"],["c","b12",0.56,0.88]]},{"t":"El 14 corre al ensayo.","a":[["c","a12",0.95,0.9]]}],"na":["1","2","3","6","4","5","7","8","9","10","12","13","14","11","15"]},{"t":"j","n":"Touch y maul","d":"El 2 lanza al saltador; los delanteros se agarran a su alrededor formando el maul y empujan juntos hacia la línea de ensayo.","A":[[0.48,0.03],[0.46,0.12],[0.46,0.17],[0.46,0.22],[0.46,0.27],[0.46,0.32],[0.46,0.37],[0.46,0.42],[0.43,0.47],[0.4,0.55],[0.37,0.63],[0.34,0.71],[0.31,0.82],[0.36,0.95],[0.22,0.6]],"B":[[0.52,0.03],[0.54,0.12],[0.54,0.17],[0.54,0.22],[0.54,0.27],[0.54,0.32],[0.54,0.37],[0.54,0.42],[0.57,0.47],[0.6,0.55],[0.63,0.63],[0.66,0.71],[0.69,0.82],[0.64,0.95],[0.78,0.6]],"o":"a0","P":[{"t":"Lanzamiento al 5, que salta.","a":[["p","a3"]]},{"t":"Los delanteros se agarran alrededor del saltador.","a":[["c","a1",0.44,0.2],["c","a2",0.44,0.25],["c","a4",0.45,0.18],["c","a5",0.44,0.15],["c","a6",0.42,0.22],["c","a0",0.43,0.27],["c","a7",0.42,0.18],["c","a3",0.43,0.22]]},{"t":"El maul empuja hacia delante.","a":[["c","a1",0.54,0.2],["c","a2",0.54,0.25],["c","a4",0.55,0.18],["c","a5",0.54,0.15],["c","a6",0.52,0.22],["c","a0",0.53,0.27],["c","a7",0.52,0.18],["c","a3",0.53,0.22],["c","b2",0.57,0.2],["c","b3",0.57,0.24],["c","b4",0.57,0.16]]}],"na":["2","1","4","5","6","3","7","8","9","10","12","13","14","11","15"]},{"t":"j","n":"Pick and go junto a la línea","d":"Muy cerca de la línea de ensayo el balón no sale del grupo: un delantero lo toma de la base del ruck y carga de inmediato, con un compañero empujando. Se repite hasta cruzar la línea.","A":[[0.8,0.42],[0.86,0.46],[0.86,0.54],[0.82,0.66],[0.82,0.34],[0.78,0.58]],"B":[[0.91,0.42],[0.91,0.58],[0.9,0.28],[0.9,0.72],[0.93,0.5]],"o":[0.83,0.5],"P":[{"t":"El 8 toma el balón de la base del ruck.","a":[["c","a5",0.82,0.5],["p","a5"]]},{"t":"Carga contra la línea con el 6 pegado para empujar.","a":[["c","a5",0.89,0.5],["c","a3",0.86,0.62]]},{"t":"Cae más allá de la línea y apoya el balón: ensayo.","a":[["c","b4",0.96,0.58],["c","a5",0.935,0.48]]}],"na":["9","4","5","6","7","8"]},{"t":"j","n":"Patada alta desde el ruck (box kick)","d":"El medio scrum patea alto desde la base del ruck para que el balón caiga cerca, junto a la banda, y su ala llegue a disputarlo. Gana metros sin arriesgar un pase.","A":[[0.4,0.28],[0.44,0.24],[0.44,0.32],[0.42,0.08],[0.35,0.45],[0.3,0.6]],"B":[[0.495,0.22],[0.49,0.32],[0.52,0.5],[0.7,0.1],[0.85,0.4]],"o":"a0","P":[{"t":"El 9 patea alto y cerca, hacia la banda, y su ala sale corriendo.","a":[["p",0.62,0.12],["c","a3",0.55,0.1]]},{"t":"El ala salta a disputar el balón en el aire con el ala rival.","a":[["c","a3",0.61,0.12],["c","b3",0.66,0.14]]},{"t":"Si lo atrapa, su equipo sigue atacando lejos de su campo.","a":[["p","a3"]]}],"na":["9","4","5","11","10","12"]}],"ultimate":[{"t":"e","n":"Defensa en zona (copa)","d":"Tres defensores forman una copa alrededor del lanzador para cerrarle los pases cortos; los demás cuidan las alas, el centro y el fondo.","A":[[0.36,0.38],[0.36,0.62],[0.4,0.5],[0.52,0.12],[0.52,0.88],[0.54,0.5],[0.75,0.5]],"B":[[0.3,0.5],[0.26,0.25],[0.26,0.75],[0.45,0.3],[0.45,0.7],[0.6,0.5],[0.68,0.2]],"o":"b0","P":[{"t":"El disco va al lado y la copa se desplaza con él: siempre tres alrededor del lanzador.","a":[["c","b1",0.27,0.22],["p","b1"],["c","a0",0.33,0.15],["c","a1",0.33,0.36],["c","a2",0.37,0.25],["c","a3",0.48,0.1],["c","a4",0.52,0.78],["c","a5",0.52,0.4],["c","a6",0.72,0.4]]},{"t":"Si el disco vuelve al centro, la copa vuelve a rodearlo.","a":[["p","b0"],["c","a0",0.36,0.38],["c","a1",0.36,0.62],["c","a2",0.4,0.5],["c","a3",0.52,0.12],["c","a4",0.52,0.88],["c","a5",0.54,0.5],["c","a6",0.75,0.5]]}]},{"t":"j","n":"Corte en el stack vertical","d":"Un jugador del stack amaga ir al fondo y vuelve en corto hacia un lado; después el último del stack corta al fondo hacia la zona de anotación. El que tiene el disco no puede correr.","A":[[0.3,0.5],[0.27,0.66],[0.4,0.5],[0.48,0.5],[0.56,0.5],[0.64,0.5],[0.72,0.5]],"B":[[0.32,0.4],[0.29,0.77],[0.42,0.39],[0.5,0.39],[0.58,0.39],[0.66,0.39],[0.74,0.39]],"o":"a0","P":[{"t":"El 5 amaga ir al fondo.","a":[["c","a4",0.66,0.22],["c","b4",0.67,0.32]]},{"t":"Vuelve en corto hacia la banda y recibe.","a":[["c","a4",0.5,0.12],["p","a4"],["c","b4",0.56,0.2]]},{"t":"El 7 corta al fondo y recibe en la zona de anotación.","a":[["c","a6",0.9,0.3],["p","a6"],["c","b6",0.85,0.4]]}]},{"t":"j","n":"Stack horizontal: corte al fondo","d":"Los cortadores en línea dejan el centro libre; el del medio ataca el espacio del fondo y recibe un pase largo.","A":[[0.3,0.3],[0.3,0.5],[0.3,0.7],[0.55,0.1],[0.55,0.37],[0.55,0.63],[0.55,0.9]],"B":[[0.35,0.24],[0.35,0.44],[0.35,0.76],[0.61,0.12],[0.61,0.42],[0.61,0.68],[0.61,0.92]],"o":"a1","P":[{"t":"El 5 amaga venir en corto.","a":[["c","a4",0.47,0.4],["c","b4",0.53,0.44]]},{"t":"Cambia de dirección al fondo y recibe el pase largo.","a":[["c","a4",0.88,0.45],["p","a4"],["c","b4",0.8,0.45]]}]},{"t":"e","n":"Defensa individual forzando un lado","d":"El marcador se coloca para tapar los lanzamientos hacia un lado (el lado cerrado) y obliga a lanzar hacia el otro (el lado abierto). Los demás defensores se colocan en el lado abierto, donde va a ir el disco.","A":[[0.3,0.5],[0.27,0.66],[0.4,0.5],[0.48,0.5],[0.56,0.5],[0.64,0.5],[0.72,0.5]],"B":[[0.32,0.42],[0.31,0.77],[0.43,0.62],[0.51,0.62],[0.59,0.62],[0.67,0.62],[0.75,0.62]],"o":"a0","P":[{"t":"Un cortador va hacia el lado cerrado: su defensor lo deja, porque el marcador tapa ese pase.","a":[["c","a3",0.55,0.22],["c","b3",0.57,0.36]]},{"t":"Otro corta al lado abierto: su defensor lo sigue de cerca y el pase llega con la defensa encima.","a":[["c","a4",0.55,0.82],["p","a4"],["c","b4",0.6,0.74]]}]},{"t":"e","n":"Pull y llegada de la defensa","d":"Cada punto empieza con el pull: el equipo que defiende lanza el disco al rival desde la línea de su zona de anotación y corre junto, en línea, para llegar a marcar antes de que el rival se organice.","A":[[0.18,0.5],[0.18,0.08],[0.18,0.22],[0.18,0.36],[0.18,0.64],[0.18,0.78],[0.18,0.92]],"B":[[0.82,0.5],[0.82,0.08],[0.82,0.22],[0.82,0.36],[0.82,0.64],[0.82,0.78],[0.82,0.92]],"o":"b0","P":[{"t":"El disco va largo y alto, y todo el equipo corre en línea.","a":[["c","a0",0.12,0.45],["p","a0"],["c","b0",0.45,0.5],["c","b1",0.45,0.08],["c","b2",0.45,0.22],["c","b3",0.45,0.36],["c","b4",0.45,0.64],["c","b5",0.45,0.78],["c","b6",0.45,0.92]]},{"t":"El rival se coloca en stack y cada defensor marca a su jugador; el marcador empieza a contar.","a":[["c","a0",0.18,0.45],["c","a1",0.2,0.68],["c","a2",0.3,0.5],["c","a3",0.38,0.5],["c","a4",0.46,0.5],["c","a5",0.54,0.5],["c","a6",0.62,0.5],["c","b0",0.21,0.37],["c","b1",0.24,0.78],["c","b2",0.33,0.62],["c","b3",0.41,0.62],["c","b4",0.49,0.62],["c","b5",0.57,0.62],["c","b6",0.65,0.62]]}]},{"t":"j","n":"Dump y swing","d":"Cuando el disco se atasca, el lanzador lo pasa hacia atrás o al lado (dump) y de ahí se cambia rápido al otro lado del campo (swing). La defensa tiene que moverse y se abren carriles nuevos.","A":[[0.3,0.5],[0.27,0.66],[0.4,0.5],[0.48,0.5],[0.56,0.5],[0.64,0.5],[0.72,0.5]],"B":[[0.32,0.42],[0.31,0.77],[0.43,0.62],[0.51,0.62],[0.59,0.62],[0.67,0.62],[0.75,0.62]],"o":"a0","P":[{"t":"Con la cuenta alta, el otro handler se ofrece en corto hacia atrás (dump).","a":[["c","a1",0.22,0.62],["p","a1"],["c","b1",0.25,0.72]]},{"t":"Recibe y lanza enseguida al otro lado (swing) al handler que se movió.","a":[["c","a0",0.24,0.25],["p","a0"],["c","b0",0.27,0.37]]},{"t":"Con el disco en el otro lado, un cortador ataca el espacio libre.","a":[["c","a3",0.55,0.2],["p","a3"]]}]},{"t":"j","n":"Dar e ir","d":"El lanzador pasa y sale corriendo enseguida hacia delante para recibir de vuelta. Funciona porque su marcador se queda parado al terminar la marca.","A":[[0.3,0.5],[0.27,0.66],[0.4,0.5],[0.48,0.5],[0.56,0.5],[0.64,0.5],[0.72,0.5]],"B":[[0.32,0.42],[0.31,0.77],[0.43,0.62],[0.51,0.62],[0.59,0.62],[0.67,0.62],[0.75,0.62]],"o":"a0","P":[{"t":"El handler pasa a un cortador que viene en corto.","a":[["c","a2",0.38,0.72],["p","a2"],["c","b2",0.43,0.82]]},{"t":"Sin parar, el handler corre hacia delante, deja atrás a su marcador y recibe de vuelta.","a":[["c","a0",0.53,0.76],["p","a0"],["c","b0",0.46,0.66]]},{"t":"Pase a un cortador que entra en la zona de anotación.","a":[["c","a6",0.86,0.62],["p","a6"]]}]},{"t":"j","n":"Aislamiento (iso)","d":"Todos se apartan y dejan el campo libre para que un solo cortador, el más rápido, gane a su defensor uno contra uno: primero amaga en corto y luego va al fondo.","A":[[0.3,0.5],[0.27,0.68],[0.45,0.12],[0.52,0.12],[0.59,0.12],[0.66,0.12],[0.48,0.6]],"B":[[0.32,0.42],[0.31,0.8],[0.48,0.24],[0.55,0.24],[0.62,0.24],[0.69,0.24],[0.53,0.69]],"o":"a0","P":[{"t":"El cortador amaga venir en corto y su defensor se adelanta.","a":[["c","a6",0.4,0.72],["c","b6",0.46,0.82]]},{"t":"Cambia de dirección hacia el fondo y el handler lanza largo.","a":[["c","a6",0.86,0.74],["p","a6"],["c","b6",0.8,0.82]]}]},{"t":"j","n":"Huck (pase largo)","d":"Un pase largo al cortador que sale desde el fondo del stack hacia la zona de anotación. Gana mucho terreno de una vez, pero si no llega es un cambio de posesión lejos de la meta rival.","A":[[0.3,0.5],[0.27,0.66],[0.4,0.5],[0.48,0.5],[0.56,0.5],[0.64,0.5],[0.72,0.5]],"B":[[0.32,0.42],[0.31,0.77],[0.43,0.62],[0.51,0.62],[0.59,0.62],[0.67,0.62],[0.75,0.62]],"o":"a0","P":[{"t":"El primero del stack corta en corto y arrastra a su defensor.","a":[["c","a2",0.42,0.75],["c","b2",0.47,0.83]]},{"t":"El último del stack sale hacia la zona de anotación y el handler lanza largo y alto.","a":[["c","a6",0.9,0.3],["p","a6"],["c","b6",0.84,0.38]]}]},{"t":"j","n":"Ataque contra la copa","d":"Contra la copa, los handlers mueven el disco de lado a lado rápido para que los tres de la copa corran; cuando se abre un hueco, el disco entra al jugador del centro (popper), que espera detrás de la copa.","A":[[0.3,0.5],[0.27,0.25],[0.27,0.75],[0.45,0.5],[0.5,0.12],[0.5,0.88],[0.65,0.5]],"B":[[0.36,0.4],[0.36,0.6],[0.39,0.5],[0.55,0.2],[0.55,0.8],[0.58,0.5],[0.75,0.5]],"o":"a0","P":[{"t":"Pase al handler del lado: la copa tiene que moverse.","a":[["p","a1"],["c","b0",0.33,0.18],["c","b1",0.33,0.36],["c","b2",0.37,0.27]]},{"t":"Swing rápido al otro handler antes de que llegue la copa.","a":[["p","a2"],["c","b0",0.36,0.38],["c","b1",0.33,0.66],["c","b2",0.37,0.58]]},{"t":"Con la copa en movimiento se abre el centro: pase al popper.","a":[["c","a3",0.42,0.45],["p","a3"]]},{"t":"El popper lanza hacia delante, a un cortador libre.","a":[["c","a6",0.75,0.3],["p","a6"]]}]},{"t":"j","n":"Ataque en la zona de anotación","d":"Cerca de la zona de anotación los cortadores se colocan en línea dentro de ella. Uno sale hacia el disco para vaciar su espacio y el de al lado corta justo ahí, hacia dentro de la zona.","A":[[0.74,0.5],[0.7,0.22],[0.7,0.78],[0.86,0.14],[0.86,0.38],[0.86,0.62],[0.86,0.86]],"B":[[0.78,0.39],[0.74,0.31],[0.74,0.69],[0.92,0.18],[0.92,0.42],[0.92,0.66],[0.92,0.9]],"o":"a0","P":[{"t":"Un cortador sale de la zona hacia el disco y arrastra a su defensor.","a":[["c","a4",0.79,0.56],["c","b4",0.84,0.46]]},{"t":"El de al lado corta hacia dentro de la zona, al espacio que quedó libre, y recibe.","a":[["c","a5",0.95,0.45],["p","a5"],["c","b5",0.92,0.58]]}]}],"beisbol":[{"t":"j","n":"Doble play 6-4-3","d":"Rola al campocorto (6), que tira al segunda base (4) en la almohadilla; el 4 pisa y tira a primera (3). Dos outs en una jugada.","A":[[0.5,0.74],[0.5,0.96],[0.68,0.68],[0.6,0.5],[0.4,0.5],[0.32,0.62],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.47,0.91],[0.65,0.75]],"o":[0.5,0.9],"P":[{"t":"Rola al 6; el corredor sale a segunda y el bateador a primera.","a":[["c","a4",0.43,0.54],["p","a4"],["c","b1",0.57,0.64],["c","b0",0.55,0.84],["c","a3",0.53,0.57],["c","a2",0.665,0.735]]},{"t":"El 6 tira al 4, que pisa segunda.","a":[["c","a3",0.51,0.565],["p","a3"],["c","b1",0.53,0.59],["c","b0",0.6,0.79]]},{"t":"El 4 tira a primera antes de que llegue el bateador.","a":[["p","a2"],["c","b0",0.645,0.755]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]},{"t":"j","n":"Relevo desde el jardín","d":"Batazo profundo al jardín izquierdo: el campocorto sale a recibir el tiro como relevo y lanza al receptor para cortar la carrera en el plato.","A":[[0.5,0.74],[0.5,0.96],[0.68,0.62],[0.6,0.48],[0.4,0.48],[0.32,0.62],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.47,0.91],[0.5,0.57]],"o":[0.5,0.9],"P":[{"t":"Batazo al jardín izquierdo; el 6 sale hacia el jardinero.","a":[["c","a6",0.12,0.18],["p",0.12,0.18],["c","a4",0.28,0.36],["c","b1",0.36,0.72],["c","b0",0.62,0.78],["c","a5",0.34,0.74]]},{"t":"El jardinero tira al 6.","a":[["p","a4"],["c","b1",0.43,0.83],["c","a1",0.5,0.92]]},{"t":"El 6 tira al plato y el receptor toca al corredor.","a":[["p","a1"],["c","b1",0.48,0.9]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]},{"t":"j","n":"Robo de segunda","d":"El corredor sale en el lanzamiento; el receptor tira a segunda, donde llega el 4 (o el 6, según quién batee) para tocar al corredor.","A":[[0.5,0.74],[0.5,0.96],[0.66,0.72],[0.59,0.52],[0.42,0.52],[0.32,0.64],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.46,0.9],[0.66,0.75]],"o":"a0","P":[{"t":"Lanzamiento al receptor; el corredor sale a segunda.","a":[["p","a1"],["c","b1",0.57,0.64],["c","a3",0.53,0.57]]},{"t":"El receptor tira a segunda y el 4 toca al corredor.","a":[["c","a3",0.51,0.57],["p","a3"],["c","b1",0.52,0.58]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]},{"t":"j","n":"Toque de sacrificio","d":"Con un corredor en base, el bateador toca la bola suave, sin batear fuerte. Lo normal es que lo saquen out en primera, pero su compañero avanza una base y queda más cerca de anotar.","A":[[0.5,0.74],[0.5,0.96],[0.66,0.72],[0.59,0.52],[0.42,0.52],[0.32,0.64],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.46,0.9],[0.63,0.77]],"o":"a0","P":[{"t":"El bateador toca la bola suave hacia tercera; el 3 y el 5 cargan y el 4 cubre primera.","a":[["p",0.44,0.82],["c","a5",0.43,0.79],["c","a2",0.58,0.82],["c","a3",0.66,0.74],["c","b0",0.55,0.87],["c","b1",0.56,0.64]]},{"t":"El 5 toma la bola y la tira a primera, donde llegó el 4.","a":[["p","a3"],["c","b0",0.62,0.79],["c","b1",0.52,0.58]]},{"t":"Out en primera, pero el corredor llega a segunda.","a":[["c","b1",0.5,0.57]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]},{"t":"j","n":"Pisa y corre (elevado de sacrificio)","d":"Con un corredor en tercera y menos de dos outs, un elevado largo es out, pero el corredor puede salir hacia el plato en cuanto el jardinero toca la bola, si antes vuelve a pisar su base.","A":[[0.5,0.74],[0.5,0.96],[0.66,0.72],[0.59,0.52],[0.42,0.52],[0.32,0.64],[0.2,0.26],[0.5,0.12],[0.8,0.26]],"B":[[0.46,0.9],[0.34,0.76]],"o":"a0","P":[{"t":"Elevado largo al jardín central; el corredor vuelve a pisar tercera.","a":[["c","a7",0.5,0.16],["p","a7"],["c","b1",0.338,0.742],["c","b0",0.6,0.96]]},{"t":"En cuanto el jardinero toca la bola, el corredor sale hacia el plato.","a":[["c","b1",0.43,0.84]]},{"t":"El jardinero tira al plato, pero el corredor llega antes: carrera anotada.","a":[["p","a1"],["c","b1",0.49,0.9]]}],"na":["1","2","3","4","6","5","7","8","9"],"nb":["B","C"]}]}};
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
  const g = (n, h) => h ? `<optgroup label="${esc(pzT(n))}" data-tr>${h}</optgroup>` : '';
  return g('Formaciones', PZ_FORM[sp].map((F, i) => o('f:' + i, F.n)).join(''))
    + g('Estructuras', L.map((E, i) => E.t === 'e' ? o('l:' + i, E.n) : '').join(''))
    + g('Jugadas', L.map((E, i) => E.t === 'j' ? o('l:' + i, E.n) : '').join(''));
}
function pzDesc(sp, j) {
  const [k, i] = (j.lb || '').split(':'); if (!k || (pzGuardadas()[sp] || []).some(x => x.id === j.id)) return '';
  return (k === 'f' ? PZ_FORM[sp][+i] : PZ_LIB[sp]?.[+i])?.d || '';
}
const pzCarga = (sp, v) => { const [k, i] = v.split(':'); return k === 'l' ? pzDeLib(sp, +i) : pzNueva(sp, +i); };
// ---------- estado: deshacer, rehacer y cambios sin guardar ----------
const pzL = (es, en, pt) => typeof LANG !== 'string' || LANG === 'es' ? es : LANG === 'en' ? en : pt;   // textos nuevos: ya salen en su idioma
const PZ_IC = {
  mover: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  pase: '<circle cx="5.5" cy="18.5" r="2.5"/><path d="M9 15 20 4M13 4h7v7"/>',
  goma: '<path d="M8 20 3.5 15.5a1.5 1.5 0 0 1 0-2.1L13 4a1.5 1.5 0 0 1 2.1 0l5 5a1.5 1.5 0 0 1 0 2.1L11.5 20H8ZM9 8l7 7M8 20h12"/>',
  deshacer: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  rehacer: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  basura: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  texto: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4"/>',
  puntos: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  pantalla: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  principio: '<path d="M6 5v14M19 5 9 12l10 7V5Z"/>',
  ant: '<path d="m15 5-7 7 7 7"/>', sig: '<path d="m9 5 7 7-7 7"/>'
};
const pzIc = k => PZ_IC[k] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${PZ_IC[k]}</svg>` : `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const pzPaso = () => PZ.j.pasos[PZ.i];
const pzRad = () => { const C = PZ_CAMPO[PZ.sp]; return Math.max(C.w, C.h) / 38; };
const pzDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pzEsMia = () => (pzGuardadas()[PZ.sp] || []).some(x => x.id === PZ.j.id);
const pzSinGuardar = () => PZ.mod && (PZ.j.pasos.length > 1 || PZ.j.pasos.some(P => P.fl.length) || pzEsMia());
const pzFoto = () => JSON.stringify({ tok: PZ.j.tok, pasos: PZ.j.pasos, i: PZ.i });
// antes de cada cambio se guarda cómo estaba la jugada: «Deshacer» vuelve a esa foto
function pzAntes(foto) { PZ.hist.push(foto || pzFoto()); if (PZ.hist.length > 60) PZ.hist.shift(); PZ.re = []; PZ.mod = true; }
function pzDeshace(re) {
  const de = re ? PZ.re : PZ.hist, a = re ? PZ.hist : PZ.re; if (!de.length || PZ.anim) return;
  a.push(pzFoto()); const s = JSON.parse(de.pop());
  PZ.j.tok = s.tok; PZ.j.pasos = s.pasos; PZ.i = Math.min(s.i, s.pasos.length - 1); PZ.sel = null; PZ.mod = true; pzPinta();
}
function pzPon(j) { if (PZ.anim) pzPara(); Object.assign(PZ, { j, i: 0, sel: null, hist: [], re: [], mod: false, arr: null, fl: null }); }
const pzQuitaTok = id => { PZ.j.tok = PZ.j.tok.filter(t => t.id !== id); PZ.j.pasos.forEach(x => delete x.pos[id]); if (PZ.sel === id) PZ.sel = null; };

// ---------- lo que se ve: normal (dentro de «Tu deporte»), pantalla completa para editar y pantalla completa para mostrar ----------
function pzTit() {
  const j = PZ.j; if (j.n) return `<b translate="no">${esc(j.n)}</b>`;
  const [k, i] = (j.lb || '').split(':'), n = (k === 'l' ? PZ_LIB[PZ.sp]?.[+i] : PZ_FORM[PZ.sp][+i || 0])?.n;
  return `<b>${esc(pzT(n || 'Pizarra táctica'))}</b>`;
}
function pzHtmlElige() {
  const sp = PZ.sp, j = PZ.j, M = pzGuardadas()[sp] || [], mia = M.some(x => x.id === j.id);
  return `<div class="pzTop"><label>${esc(pzT('Ya hechas'))}<select id="pzForm">${mia ? '<option value="" selected hidden>—</option>' : ''}${pzOpciones(sp, mia ? '' : j.lb ?? 'f:' + j.f)}</select></label>`
    + `<label>${esc(pzT('Mis jugadas'))}<select id="pzMis"><option value="">${esc(pzT(M.length ? 'Elige una jugada' : 'Todavía no hay'))}</option>${M.map(x => `<option value="m:${esc(x.id)}"${x.id === j.id ? ' selected' : ''} translate="no">${esc(x.n)}</option>`).join('')}</select></label></div>`;
}
function pzHtmlHerr() {
  const M = [['mover', 'mover', pzT('Mover')], ['carrera', 'correr', pzT('Carrera')], ['pase', 'pase', pzL('Pase', 'Pass', 'Passe')], ['borrar', 'goma', pzT('Borrar')]];
  return `<div class="pzHerr"><div class="pzModos" role="group" aria-label="${esc(pzT('Qué hace tu dedo'))}">${M.map(([k, ic, n]) =>
    `<button data-pzm="${k}" aria-pressed="${PZ.modo === k}">${pzIc(ic)}<span>${esc(n)}</span></button>`).join('')}</div>`
    + `<div class="pzHist"><button id="pzDes" aria-label="${esc(pzT('Deshacer'))}" title="${esc(pzT('Deshacer'))}"${PZ.hist.length ? '' : ' disabled'}>${pzIc('deshacer')}</button>`
    + `<button id="pzRe" aria-label="${esc(pzL('Rehacer', 'Redo', 'Refazer'))}" title="${esc(pzL('Rehacer', 'Redo', 'Refazer'))}"${PZ.re.length ? '' : ' disabled'}>${pzIc('rehacer')}</button></div></div>`;
}
const pzHtmlVerBt = () => `<button id="pzVer" class="mark set"${PZ.j.pasos.length > 1 ? '' : ' disabled'}><svg class="ic" aria-hidden="true"><use href="#i-play"/></svg><span>${esc(pzT('Ver jugada'))}</span></button>`;
function pzHtmlPasos(corto) {
  const n = PZ.j.pasos.length, q = pzL('Quitar este paso', 'Remove this step', 'Remover este passo');
  return `<div class="pzPasos"><button id="pzAnt" aria-label="${esc(pzT('Paso anterior'))}"${PZ.i ? '' : ' disabled'}>‹</button>`
    + (corto ? `<span class="pzCnt"><b id="pzNum">${PZ.i + 1}</b> / <b>${n}</b></span>` : `<span><span>${esc(pzT('Paso'))}</span> <b id="pzNum">${PZ.i + 1}</b> <span>${esc(pzT('de'))}</span> <b>${n}</b></span>`)
    + `<button id="pzSig" aria-label="${esc(pzT('Paso siguiente'))}"${PZ.i < n - 1 ? '' : ' disabled'}>›</button>`
    + `<button id="pzMasP" class="mark"><svg class="ic" aria-hidden="true"><use href="#i-mas"/></svg><span>${esc(pzT('Paso'))}</span></button>`
    + `<button id="pzQuitaP" aria-label="${esc(q)}" title="${esc(q)}"${n > 1 ? '' : ' disabled'}>${pzIc('basura')}</button>`
    + (corto ? '' : pzHtmlVerBt()) + `</div>`;
}
function pzHtmlSel() {
  const t = PZ.j.tok.find(x => x.id === PZ.sel); if (!t) return '';
  return `<div class="pzSel"><span class="pzSelN"><i class="pzPt ${t.e === 'b' ? 'b' : 'a'}"></i><b translate="no">${esc(t.n)}</b></span><button id="pzSelN">${esc(pzL('Cambiar número', 'Change number', 'Mudar número'))}</button>`
    + `<button id="pzSelQ">${esc(pzL('Quitar ficha', 'Remove piece', 'Remover peça'))}</button><button id="pzSelX" aria-label="${esc(pzT('Cerrar'))}">×</button></div>`;
}
function pzHtmlTxt(conBoton) {
  const P = pzPaso(), j = PZ.j, t = P.t || (j.pasos.length < 2 && j.lb?.startsWith('f:') && !PZ.full ? 'Una formación muestra dónde se coloca cada uno. Para verla en movimiento, elige una estructura o una jugada.' : '');
  return `<p class="pzTxt" id="pzTxt" aria-live="polite"${P.tp ? ' translate="no"' : ''}>${esc(pzT(t))}</p>`
    + (conBoton ? `<button id="pzTxtB" class="pzTxtB">${pzIc('texto')}<span>${esc(P.t ? pzL('Cambiar el texto del paso', 'Change the step text', 'Mudar o texto do passo') : pzL('Escribir qué pasa en este paso', 'Write what happens in this step', 'Escrever o que acontece neste passo'))}</span></button>` : '');
}
function pzHtmlAcc() {   // lo que se usa menos: fichas nuevas, copia, imagen, empezar de cero
  const mia = pzEsMia(), b = (id, h, c = '') => `<button id="${id}"${c && ` class="${c}"`}>${h}</button>`;
  return b('pzMasA', `<span>${esc(pzT('+ Jugador'))}</span> <i class="pzPt a"></i>`) + b('pzMasB', `<span>${esc(pzT('+ Rival'))}</span> <i class="pzPt b"></i>`)
    + b('pzLimpia', esc(pzT('Quitar flechas')))
    + (mia ? b('pzCopia', esc(pzL('Guardar una copia', 'Save a copy', 'Salvar uma cópia'))) + b('pzNom', esc(pzL('Cambiar el nombre', 'Rename', 'Mudar o nome'))) : '')
    + b('pzImg', `<svg class="ic" aria-hidden="true"><use href="#i-descargar"/></svg>${esc(pzT('Descargar imagen'))}`)
    + b('pzNueva', esc(pzT('Nueva jugada'))) + (mia ? b('pzBorra', esc(pzT('Borrar jugada')), 'peligro') : '');
}
const pzHtmlGuarda = () => `<button id="pzGuarda" class="mark${PZ.full ? '' : ' set'}"><svg class="ic" aria-hidden="true"><use href="#i-ok"/></svg><span>${esc(PZ.full ? pzL('Guardar', 'Save', 'Salvar') : pzT('Guardar jugada'))}</span></button>`;
function pzHtmlInl() {
  const sp = PZ.sp, j = PZ.j;
  return `<p class="mut depGrpD">${esc(pzT('Mueve las fichas, dibuja carreras y pases, y añade pasos para contar la jugada. Se guarda en este teléfono.'))}</p>`
    + pzHtmlElige()
    + `<div class="pzAbre"><button id="pzFullB">${pzIc('expandir')}<span>${esc(pzT('Pantalla completa'))}</span></button>`
    + `<button id="pzPres" class="mark set">${pzIc('pantalla')}<span>${esc(pzL('Mostrar a los jugadores', 'Show the players', 'Mostrar aos jogadores'))}</span></button></div>`
    + (pzDesc(sp, j) ? `<p class="pzDesc">${esc(pzT(pzDesc(sp, j)))}</p>` : '')
    + pzHtmlHerr() + `<div class="pzCampo"></div>` + pzHtmlSel() + pzHtmlPasos(false)
    + `<div class="pzTxtL">${pzHtmlTxt(true)}</div>`
    + `<p class="mut pzAyuda"><span>${esc(pzT('«+ Paso» copia este paso y mueve cada ficha hasta el final de su flecha: así se arma la jugada.'))}</span> <span>${esc(pzL('Toca una ficha para cambiarle el número o quitarla. En «Pase», la flecha sale del balón.', 'Tap a piece to change its number or remove it. With “Pass”, the arrow starts at the ball.', 'Toque numa peça para mudar o número ou removê-la. Em «Passe», a seta sai da bola.'))}</span></p>`
    + `<div class="vBtns izq pzMas">${pzHtmlGuarda()}${pzHtmlAcc()}</div>`;
}
function pzHtmlFull() {
  const mas = pzL('Más opciones', 'More options', 'Mais opções');
  return `<div class="pzF pzFE"><div class="pzCampo"></div><div class="pzFLado">`
    + `<div class="pzFTop">${pzTit()}<button id="pzPres" class="mark set">${pzIc('pantalla')}<span>${esc(pzL('Mostrar', 'Show', 'Mostrar'))}</span></button>`
    + `<button id="pzMasBt" aria-label="${esc(mas)}" title="${esc(mas)}" aria-expanded="${!!PZ.masAb}">${pzIc('puntos')}</button></div>`
    + `<div class="pzFTxt">${PZ.sel ? pzHtmlSel() : pzHtmlTxt(true)}</div>`
    + `<div class="pzFBar">${pzHtmlHerr()}${pzHtmlPasos(true)}<div class="pzFAcc">${pzHtmlVerBt()}${pzHtmlGuarda()}</div></div></div>`
    + (PZ.masAb ? `<button class="pzFVelo" id="pzVelo" aria-label="${esc(pzT('Cerrar'))}"></button><div class="pzFMas" role="group" aria-label="${esc(mas)}">${pzHtmlElige()}<div class="pzFOps">${pzHtmlAcc()}</div></div>` : '') + `</div>`;
}
function pzHtmlVer() {   // para mostrar a los jugadores: solo el campo, el texto del paso y botones grandes
  const sp = PZ.sp, j = PZ.j, n = j.pasos.length, M = pzGuardadas()[sp] || [], mia = M.some(x => x.id === j.id), ini = pzL('Volver al principio', 'Back to the start', 'Voltar ao início'), el = pzL('Elegir jugada', 'Choose a play', 'Escolher jogada');
  return `<div class="pzF pzFV"><div class="pzCampo"></div><div class="pzFLado">`
    + `<div class="pzFTop"><select id="pzElige" aria-label="${esc(el)}">${M.length ? `<optgroup label="${esc(pzT('Mis jugadas'))}" data-tr>${M.map(x => `<option value="m:${esc(x.id)}"${x.id === j.id ? ' selected' : ''} translate="no">${esc(x.n)}</option>`).join('')}</optgroup>` : ''}${pzOpciones(sp, mia ? '' : j.lb ?? 'f:' + j.f)}</select>`
    + `<button id="pzEdit">${pzIc('editar')}<span>${esc(pzL('Editar', 'Edit', 'Editar'))}</span></button></div>`
    + `<div class="pzFTxt">${n > 1 ? `<small class="pzCnt2"><span>${esc(pzT('Paso'))}</span> <b id="pzNum">${PZ.i + 1}</b> <span>${esc(pzT('de'))}</span> <b>${n}</b></small>` : ''}${pzHtmlTxt(false)}</div>`
    + `<div class="pzFCtl"><button id="pzIni" aria-label="${esc(ini)}" title="${esc(ini)}"${PZ.i ? '' : ' disabled'}>${pzIc('principio')}</button>`
    + `<button id="pzAnt" aria-label="${esc(pzT('Paso anterior'))}"${PZ.i ? '' : ' disabled'}>${pzIc('ant')}</button>${pzHtmlVerBt()}`
    + `<button id="pzSig" aria-label="${esc(pzT('Paso siguiente'))}"${PZ.i < n - 1 ? '' : ' disabled'}>${pzIc('sig')}</button>`
    + `<button id="pzLento" aria-pressed="${!!PZ.lento}"${n > 1 ? '' : ' disabled'}>${esc(pzL('Lento', 'Slow', 'Lento'))}</button></div></div></div>`;
}
const pzTapada = () => `<p class="mut pzTapada">${esc(pzL('La pizarra está abierta en pantalla completa.', 'The board is open in full screen.', 'A prancheta está aberta em tela cheia.'))}</p>`;
// en pantalla completa el campo se gira si así se ve más grande (un campo alargado en un teléfono de pie)
function pzMide() {
  const c = document.querySelector('.pzCampo'), C = PZ_CAMPO[PZ.sp]; if (!PZ.full || !c) { PZ.rot = false; return; }
  const m = pzRad() * 1.6, W = C.w + 2 * m, H = C.h + 2 * m, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
  PZ.rot = Math.min(w / H, h / W) > Math.min(w / W, h / H) * 1.05;
}
function pzPinta() {
  if (PZ.anim) pzPara();
  const inl = document.getElementById('pzBox'), f = document.getElementById('pzFullIn');
  if (PZ.full && f) { if (inl) inl.innerHTML = pzTapada(); f.innerHTML = PZ.ver ? pzHtmlVer() : pzHtmlFull(); }
  else { if (!inl) return; inl.innerHTML = pzHtmlInl(); }
  pzMide(); const c = document.querySelector('.pzCampo'); if (c) c.innerHTML = pzSvg(); pzEnlaza();
}
function pzDibuja(sp) {
  if (!pzHay(sp)) return; const box = document.getElementById('pzBox'); if (!box && !PZ.full) return;
  if (PZ.sp !== sp || !PZ.j) { if (PZ.full) pzCierraFull(); PZ.sp = sp; pzPon(pzNueva(sp)); }
  if (PZ.full) { if (box && !box.firstChild) box.innerHTML = pzTapada(); return; }   // la app redibuja «Tu deporte» por debajo: la pantalla completa no se toca
  pzPinta();
}
function pzSvg(pos, tenue, o = {}) {
  const C = PZ_CAMPO[PZ.sp], j = PZ.j, P = j.pasos[PZ.i], r = Math.max(C.w, C.h) / 38, m = r * 1.6, rot = o.rot ?? (PZ.full && PZ.rot), sel = 'sel' in o ? o.sel : PZ.ver ? null : PZ.sel;
  pos ??= P.pos;
  const fl = (pos === P.pos ? P.fl : tenue ? P.fl : []).map((f, k) => pzFlecha(f, k, r)).join(''), giro = rot ? ' transform="rotate(90)"' : '';
  const tk = [...j.tok.filter(t => t.e !== 'o'), ...j.tok.filter(t => t.e === 'o')].filter(t => pos[t.id]).map(t => { const [x, y] = pos[t.id];   // el balón, encima de todos
    return t.e === 'o' ? `<g class="pzTok" data-t="o" transform="translate(${x} ${y})"><circle r="${r * .55}" fill="#fff" stroke="#222" stroke-width="${r * .12}"/></g>`
      : `<g class="pzTok" data-t="${esc(t.id)}" transform="translate(${x} ${y})">${t.id === sel ? `<circle r="${r * 1.5}" fill="none" stroke="#ffd23f" stroke-width="${r * .22}"/>` : ''}<circle r="${r}" fill="${PZ_COL[t.e]}" stroke="#fff" stroke-width="${r * .14}"/><text${giro} text-anchor="middle" dy="${r * .38}" font-size="${r * 1.05}" font-weight="700" fill="#fff" font-family="system-ui,sans-serif" style="font:700 ${r * (String(t.n).length > 2 ? .8 : 1.05)}px system-ui,sans-serif;fill:#fff;stroke:none">${esc(t.n)}</text></g>`; }).join('');
  const vb = rot ? `${-m} ${-m} ${C.h + 2 * m} ${C.w + 2 * m}` : `${-m} ${-m} ${C.w + 2 * m} ${C.h + 2 * m}`;
  return `<svg id="pzSvg" viewBox="${vb}" role="img" aria-label="${esc(pzT('Pizarra táctica'))}" xmlns="http://www.w3.org/2000/svg">`
    + `<defs><marker id="pzFc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${PZ_COL.carrera}"/></marker>`
    + `<marker id="pzFp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${PZ_COL.pase}"/></marker></defs>`
    + `<g id="pzG"${rot ? ` transform="matrix(0 -1 1 0 0 ${C.w})"` : ''}><rect x="${-m}" y="${-m}" width="${C.w + 2 * m}" height="${C.h + 2 * m}" fill="${C.s}"/>`
    + `<g fill="none" stroke="${PZ_COL.linea}" stroke-width="${Math.max(C.w, C.h) / 300}">${C.l()}</g><g id="pzFl"${tenue ? ' opacity=".35"' : ''}>${fl}</g><g id="pzTk">${tk}</g></g></svg>`;
}
function pzFlecha(f, k, r) {
  const [x1, y1] = f.a, [x2, y2] = f.b, w = Math.max(r * .22, .08);
  return f.k === 'p' ? `<line data-f="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${PZ_COL.pase}" stroke-width="${w}" marker-end="url(#pzFp)"/>`
    : `<line data-f="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${PZ_COL.carrera}" stroke-width="${w}" stroke-dasharray="${r * .6} ${r * .4}" marker-end="url(#pzFc)"/>`;
}
function pzBotones() { const d = $('#pzDes'), re = $('#pzRe'); if (d) d.disabled = !PZ.hist.length; if (re) re.disabled = !PZ.re.length; }
const pzRedibuja = () => { const c = document.querySelector('.pzCampo'); if (c) { c.innerHTML = pzSvg(); pzCampoEnlaza(); } pzBotones(); };

// ---------- el dedo sobre el campo ----------
const pzDentro = ([x, y]) => { const C = PZ_CAMPO[PZ.sp], m = pzRad() * 1.6; return [Math.round(Math.max(-m, Math.min(C.w + m, x)) * 10) / 10, Math.round(Math.max(-m, Math.min(C.h + m, y)) * 10) / 10]; };
function pzPunto(e) {
  const s = $('#pzSvg'), pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform($('#pzG').getScreenCTM().inverse());
  return pzDentro([q.x, q.y]);
}
const pzEscala = () => { const M = $('#pzG')?.getScreenCTM(); return M ? Math.hypot(M.a, M.b) || 1 : 1; };   // píxeles de pantalla por metro de campo
// la ficha más cercana al dedo, aunque no se toque justo encima (los dedos son más anchos que las fichas)
function pzCercaTok(p, soloJug) {
  const P = pzPaso(), tol = Math.max(pzRad() * 1.5, 26 / pzEscala()); let m = null, md = tol;
  for (const t of PZ.j.tok) { const q = P.pos[t.id]; if (!q || (soloJug && t.e === 'o')) continue; const d = pzDist(q, p); if (d < md) { md = d; m = t.id; } }
  return m;
}
function pzCercaFl(p) {
  const P = pzPaso(), tol = Math.max(pzRad() * .9, 18 / pzEscala()); let m = -1, md = tol;
  P.fl.forEach((f, k) => { const [x1, y1] = f.a, dx = f.b[0] - x1, dy = f.b[1] - y1, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p[0] - x1) * dx + (p[1] - y1) * dy) / L)) : 0,
    d = Math.hypot(p[0] - x1 - t * dx, p[1] - y1 - t * dy); if (d < md) { md = d; m = k; } });
  return m;
}
function pzCampoEnlaza() {
  const s = $('#pzSvg'); if (!s) return;
  s.onpointerdown = e => {
    if (PZ.anim || PZ.ver || PZ.arr || PZ.fl) return;
    const P = pzPaso(), p = pzPunto(e), r = pzRad(), id = pzCercaTok(p);
    if (PZ.modo === 'borrar') {
      const k = pzCercaFl(p), encima = id && id !== 'o' && pzDist(P.pos[id], p) <= r * 1.1;
      if (k >= 0 && !encima) { pzAntes(); P.fl.splice(k, 1); pzRedibuja(); }
      else if (id && id !== 'o') { pzAntes(); pzQuitaTok(id); pzRedibuja(); }
      e.preventDefault(); return;
    }
    if (PZ.modo === 'mover') {
      if (!id) { if (PZ.sel) { PZ.sel = null; pzPinta(); } return; }
      const q = P.pos[id], o = P.pos.o, lleva = id !== 'o' && o && pzDist(q, o) <= r * 1.3, pega = (k, c) => P.fl.filter(f => f.k === k && pzDist(f.a, c) <= r * .5);
      // quien lleva el balón se mueve con él, y las flechas que salen de la ficha la siguen
      PZ.arr = { id, foto: pzFoto(), p0: p, d: [q[0] - p[0], q[1] - p[1]], mov: false, o: lleva ? [o[0] - q[0], o[1] - q[1]] : null, fl: pega(id === 'o' ? 'p' : 'c', q), flo: lleva ? pega('p', o) : [] };
    } else {
      const jug = pzCercaTok(p, true), o = P.pos.o;
      let a = jug ? [...P.pos[jug]] : p;
      if (PZ.modo === 'pase') {   // el pase sale del balón (o de donde acaba el pase anterior de este paso), salvo que el dedo empiece sobre otro jugador
        const ult = P.fl.filter(f => f.k === 'p').at(-1)?.b, de = ult || o;
        if (de && (!jug || pzDist(P.pos[jug], de) <= r * 1.3)) a = [...de];
      }
      PZ.fl = { k: PZ.modo === 'pase' ? 'p' : 'c', a, b: a };
    }
    s.setPointerCapture(e.pointerId); e.preventDefault();
  };
  s.onpointermove = e => {
    const P = pzPaso(), r = pzRad();
    if (PZ.arr) {
      const A = PZ.arr, q = pzPunto(e); if (!A.mov && pzDist(q, A.p0) < Math.max(r * .25, 6 / pzEscala())) return;
      A.mov = true; const n = pzDentro([q[0] + A.d[0], q[1] + A.d[1]]); P.pos[A.id] = n; A.fl.forEach(f => { f.a = [...n]; });
      const pon = (id, c) => s.querySelector(`[data-t="${id}"]`)?.setAttribute('transform', `translate(${c.join(' ')})`); pon(A.id, n);
      if (A.o) { P.pos.o = pzDentro([n[0] + A.o[0], n[1] + A.o[1]]); A.flo.forEach(f => { f.a = [...P.pos.o]; }); pon('o', P.pos.o); }
      if (A.fl.length || A.flo.length) $('#pzFl').innerHTML = P.fl.map((f, k) => pzFlecha(f, k, r)).join('');
    } else if (PZ.fl) { PZ.fl.b = pzPunto(e); $('#pzFl').innerHTML = P.fl.map((f, k) => pzFlecha(f, k, r)).join('') + pzFlecha(PZ.fl, -1, r); }
  };
  s.onpointerup = s.onpointercancel = () => {
    const P = pzPaso(), C = PZ_CAMPO[PZ.sp], r = pzRad();
    if (PZ.arr) { const A = PZ.arr; PZ.arr = null;
      if (A.mov) { pzAntes(A.foto); pzBotones(); }
      else if (A.id !== 'o') { PZ.sel = PZ.sel === A.id ? null : A.id; pzPinta(); }   // un toque sin arrastrar: elegir la ficha
      return; }
    if (!PZ.fl) return;
    const f = PZ.fl; PZ.fl = null;
    if (pzDist(f.a, f.b) > Math.max(C.w, C.h) / 40) {
      if (f.k === 'p') {   // el pase termina junto a quien lo recibe, o donde acaba su carrera
        const tol = Math.max(r * 1.3, 22 / pzEscala()), c = P.fl.find(x => x.k === 'c' && pzDist(x.b, f.b) <= tol), jug = pzCercaTok(f.b, true);
        if (c) f.b = [c.b[0] + r * .8, c.b[1] + r * .8];
        else if (jug && pzDist(P.pos[jug], f.a) > r * 1.3) f.b = [P.pos[jug][0] + r * .8, P.pos[jug][1] + r * .8];
      }
      pzAntes(); P.fl.push(f);
    }
    pzRedibuja();
  };
}
// el paso siguiente: cada ficha va hasta el final de su flecha (o de sus flechas, si una empieza donde acaba la otra);
// el balón sigue los pases y, si nadie lo pasa, se va con quien lo lleva
function pzSiguiente(P) {
  const pos = JSON.parse(JSON.stringify(P.pos)), tol = pzRad() * 1.3, usada = new Set(), suya = {};
  const cadena = (c, k) => { for (let n = 0; n < 12; n++) { const x = P.fl.findIndex((f, y) => f.k === k && !usada.has(y) && pzDist(c, f.a) <= tol); if (x < 0) break; usada.add(x); c = P.fl[x].b; } return c; };
  P.fl.forEach((f, x) => { if (f.k !== 'c') return; let m = null, md = tol;
    for (const id in P.pos) if (id !== 'o') { const d = pzDist(P.pos[id], f.a); if (d <= md) { md = d; m = id; } }
    if (m && !(m in suya)) { suya[m] = x; usada.add(x); } });
  for (const id in suya) pos[id] = [...cadena(P.fl[suya[id]].b, 'c')];
  const o = P.pos.o;
  if (o) {
    const fin = cadena(o, 'p');
    if (fin !== o) pos.o = [...fin];
    else { let m = null, md = tol; for (const id in P.pos) if (id !== 'o') { const d = pzDist(P.pos[id], o); if (d <= md) { md = d; m = id; } }
      if (m) pos.o = [pos[m][0] + o[0] - P.pos[m][0], pos[m][1] + o[1] - P.pos[m][1]]; }
  }
  return { pos, fl: [] };
}
const pzQuieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function pzPara() { PZ.anim = 0; PZ.tok = (PZ.tok || 0) + 1; clearTimeout(PZ.guarda); }
// «Ver jugada»: mueve las fichas de un paso al siguiente. La pulsa la persona y el movimiento es la jugada misma,
// así que se anima también con «reducir movimiento»; con esa opción solo se evita que empiece sola.
// hasta: paso en el que para (sin él, llega al final); corto: sin la pausa inicial (al avanzar un solo paso mientras se explica)
function pzVer(hasta, corto) {
  const j = PZ.j, n = j.pasos.length, sp = PZ.sp;
  if (PZ.anim) { pzPara(); pzPinta(); return; }   // segunda pulsación: parar donde va
  if (n < 2) return;
  if (hasta == null) { if (PZ.i >= n - 1) PZ.i = 0; hasta = n - 1; }
  if (hasta <= PZ.i || hasta > n - 1) return;
  const lento = PZ.lento ? 2 : 1, desde = PZ.i, mov = 1300 * lento, quieto = corto ? 120 : 700 * lento, seg = mov + quieto, total = seg * (hasta - desde);
  const tok = PZ.tok = (PZ.tok || 0) + 1; PZ.anim = 1; PZ.sel = null;
  const bt = $('#pzVer'); if (bt) { bt.classList.remove('set'); bt.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#i-parar"/></svg><span>${esc(pzT('Parar'))}</span>`; }
  ['#pzAnt', '#pzSig', '#pzMasP', '#pzQuitaP', '#pzIni', '#pzDes', '#pzRe', '#pzLento', '#pzTxtB'].forEach(q => { const x = $(q); if (x) x.disabled = true; });
  const c0 = document.querySelector('.pzCampo'), rc = c0?.getBoundingClientRect();
  if (!PZ.full && rc && (rc.top < 0 || rc.bottom > innerHeight)) c0.scrollIntoView({ block: 'center', behavior: pzQuieto() ? 'auto' : 'smooth' });
  const fin = () => { if (PZ.tok !== tok) return; pzPara(); PZ.i = hasta; if (document.getElementById('pzBox') || PZ.full) pzPinta(); };
  const pon = i => { const tx = $('#pzTxt'), nu = $('#pzNum'), P = j.pasos[i]; if (nu) nu.textContent = i + 1;
    if (tx) { if (P.tp) tx.setAttribute('translate', 'no'); else tx.removeAttribute('translate'); tx.textContent = P.tp ? P.t : pzTx(P.t || ''); } };
  PZ.guarda = setTimeout(fin, total + 3000);   // por si el navegador pausa la animación
  let ini = null, va = -1;
  const paso = t => {
    if (PZ.tok !== tok || PZ.j !== j) return;
    const c = document.querySelector('.pzCampo'); if (!c) return pzPara();
    try {
      if (ini === null) ini = t;   // el primer cuadro marca el comienzo: su hora puede ser anterior a la pulsación
      const el = Math.max(0, t - ini); if (el >= total) return fin();
      // cada paso: una pausa corta con sus flechas y su texto, y luego el movimiento hasta el paso siguiente
      const k = Math.min(hasta - 1, desde + Math.floor(el / seg)), s = el - (k - desde) * seg;
      if (va !== k) { va = k; PZ.i = k; pon(k); }
      if (s < quieto) { if (c.dataset.k !== String(k)) { c.dataset.k = k; c.innerHTML = pzSvg(); } }
      else {
        const f = Math.min(1, (s - quieto) / mov), e = f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
        const A = j.pasos[k].pos, B = j.pasos[k + 1].pos, pos = {};
        Object.keys(B).forEach(id => { const a = A[id] || B[id], b = B[id]; pos[id] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; });
        c.dataset.k = ''; c.innerHTML = pzSvg(pos, true);
      }
    } catch (err) { console.error(err); return fin(); }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
async function pzImagen() {
  const C = PZ_CAMPO[PZ.sp], m = pzRad() * 1.6, W = C.w + 2 * m, H = C.h + 2 * m;
  const x = pzSvg(undefined, false, { rot: false, sel: null }), url = URL.createObjectURL(new Blob([x], { type: 'image/svg+xml' })), im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = 1600; c.height = Math.round(H * 1600 / W);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `jugada-${PZ.sp}${PZ.j.n ? '-' + PZ.j.n.replace(/[^\w-]+/g, '_') : ''}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  };
  im.onerror = () => { URL.revokeObjectURL(url); aviso(pzT('No pude crear la imagen en este teléfono.')); };
  im.src = url;
}
// guardar: la primera vez pide el nombre; después guarda sin preguntar. copia: la guarda aparte, con otro nombre
async function pzGuarda(copia, nombre) {
  const j = PZ.j, sp = PZ.sp; let ya = pzEsMia();
  if (copia || nombre || !ya || !j.n) {
    const n = (await pedir(pzT('Nombre de la jugada'), copia && j.n ? j.n + ' 2' : j.n || ''))?.trim(); if (!n || PZ.j !== j) return;
    if (copia) { j.id = pzId(); ya = false; }
    j.n = n.slice(0, 40);
  }
  const G = pzGuardadas(), L = (G[sp] ??= []), i = L.findIndex(x => x.id === j.id), c = JSON.parse(JSON.stringify(j));
  if (i >= 0) L[i] = c; else L.unshift(c);
  G[sp] = L.slice(0, 40);
  try { localStorage.setItem(PZ_KEY, JSON.stringify(G)); } catch { return aviso(pzL('No se pudo guardar: este teléfono no tiene espacio libre para la app.', 'It could not be saved: this phone has no free space for the app.', 'Não foi possível salvar: este celular não tem espaço livre para o app.')); }
  PZ.mod = false; PZ.masAb = false; if (typeof sonido === 'function') sonido('guardado'); pzPinta();
  const b = $('#pzGuarda span'); if (b) { const era = b.textContent; b.textContent = pzL('Guardada', 'Saved', 'Salva'); setTimeout(() => { if (b.isConnected) b.textContent = era; }, 1800); }
}

// ---------- pantalla completa ----------
// Es una capa de la propia página (#pzFull, en index.html): así funciona también en iPhone, que no deja poner en pantalla completa
// una parte de la página. En un navegador de Android o de computador se pide además la pantalla completa de verdad, que esconde la barra de direcciones.
function pzPantalla(on) {
  try {
    const app = window.Capacitor?.isNativePlatform?.() || matchMedia('(display-mode: standalone)').matches;   // instalada ya no tiene barras
    if (on && !app && !document.fullscreenElement) { PZ.fs = 1; document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => { PZ.fs = 0; }); }
    else if (!on) { if (PZ.fs && document.fullscreenElement) document.exitFullscreen?.()?.catch(() => {}); PZ.fs = 0; }
  } catch { PZ.fs = 0; }
}
async function pzDespierta(on) {   // la pantalla no se apaga mientras se explica la jugada
  try { if (on) { if (!PZ.wl || PZ.wl.released) PZ.wl = await navigator.wakeLock?.request('screen'); } else { const w = PZ.wl; PZ.wl = null; await w?.release(); } } catch { PZ.wl = null; }
}
function pzAbreFull(ver) {
  const d = document.getElementById('pzFull'); if (!d || !PZ.j) return;
  if (PZ.anim) pzPara();
  Object.assign(PZ, { full: true, ver: !!ver, sel: null, masAb: false }); if (ver) PZ.i = 0;
  d.classList.remove('hide'); document.documentElement.classList.add('pzLleno');
  pzPantalla(true); pzDespierta(true); pzPinta();
}
function pzCierraFull() {
  const d = document.getElementById('pzFull'); if (!PZ.full) return;
  if (PZ.anim) pzPara();
  Object.assign(PZ, { full: false, ver: false, masAb: false, rot: false });
  if (d) { d.classList.add('hide'); document.getElementById('pzFullIn').innerHTML = ''; }
  document.documentElement.classList.remove('pzLleno'); pzPantalla(false); pzDespierta(false);
  if (document.getElementById('pzBox')) pzPinta();
}
document.getElementById('pzFullX')?.addEventListener('click', pzCierraFull);
addEventListener('resize', () => { if (!PZ.full) return; clearTimeout(PZ.tr);
  PZ.tr = setTimeout(() => { if (!PZ.full) return; pzMide(); if (!PZ.anim && !PZ.arr && !PZ.fl) pzRedibuja(); }, 120); });
document.addEventListener('visibilitychange', () => { if (PZ.full && document.visibilityState === 'visible') pzDespierta(true); });
addEventListener('keydown', e => {   // con teclado (un computador conectado a un proyector): Escape sale; al mostrar, las flechas cambian de paso y el espacio la reproduce
  if (!PZ.full || document.querySelector('dialog[open]') || e.target.closest?.('input, select, textarea')) return;
  if (e.key === 'Escape') { if (PZ.masAb) { PZ.masAb = false; pzPinta(); } else pzCierraFull(); }
  else if (PZ.ver && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === ' ')) { e.preventDefault(); $(e.key === ' ' ? '#pzVer' : e.key === 'ArrowRight' ? '#pzSig' : '#pzAnt')?.click(); }
});

function pzEnlaza() {
  pzCampoEnlaza();
  const j = PZ.j, sp = PZ.sp, n = j.pasos.length, on = (q, f) => { const x = $(q); if (x) x.onclick = f; }, cierraMas = () => { PZ.masAb = false; };
  document.querySelectorAll('[data-pzm]').forEach(b => b.onclick = () => { PZ.modo = b.dataset.pzm; if (PZ.sel) { PZ.sel = null; return pzPinta(); }
    document.querySelectorAll('[data-pzm]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  // abrir otra jugada: una ya hecha (f: formación, l: estructura o jugada) o una mía (m:)
  const abre = async v => {
    if (!v) return;
    if (pzSinGuardar() && !await pregunta(pzT('¿Abrir otra en la pizarra? Lo que no hayas guardado se pierde.'), { si: pzT('Abrir') })) return pzPinta();
    if (v.startsWith('m:')) { const x = (pzGuardadas()[sp] || []).find(y => y.id === v.slice(2)); if (!x) return pzPinta(); pzPon(JSON.parse(JSON.stringify(x))); }
    else pzPon(pzCarga(sp, v));
    cierraMas(); pzPinta();
    if (!PZ.ver && !v.startsWith('m:') && PZ.j.pasos.length > 1 && !pzQuieto()) setTimeout(() => { if (PZ.j?.lb === v && !PZ.anim && !PZ.mod) pzVer(); }, 500);
  };
  ['#pzForm', '#pzMis', '#pzElige'].forEach(q => { const x = $(q); if (x) x.onchange = e => abre(e.target.value); });
  on('#pzAnt', () => { if (PZ.i && !PZ.anim) { PZ.i--; PZ.sel = null; pzPinta(); } });
  on('#pzSig', () => { if (PZ.anim || PZ.i >= n - 1) return; if (PZ.ver) pzVer(PZ.i + 1, true); else { PZ.i++; PZ.sel = null; pzPinta(); } });
  on('#pzIni', () => { PZ.i = 0; pzPinta(); });
  on('#pzMasP', () => { if (n >= 12) return aviso(pzT('Una jugada puede tener hasta 12 pasos.')); pzAntes(); j.pasos.splice(PZ.i + 1, 0, pzSiguiente(j.pasos[PZ.i])); PZ.i++; PZ.sel = null; pzPinta(); });
  on('#pzQuitaP', () => { if (n < 2) return; pzAntes(); j.pasos.splice(PZ.i, 1); PZ.i = Math.min(PZ.i, j.pasos.length - 1); PZ.sel = null; pzPinta(); });
  on('#pzVer', () => pzVer());
  on('#pzLento', () => { PZ.lento = !PZ.lento; pzPinta(); });
  on('#pzDes', () => pzDeshace()); on('#pzRe', () => pzDeshace(true));
  const anade = e => { const C = PZ_CAMPO[sp], k = j.tok.filter(t => t.e === e).length; if (k >= 20) return;
    pzAntes(); const id = e + pzId(); j.tok.push({ id, e, n: String(k + 1) }); j.pasos.forEach(P => { P.pos[id] = [C.w * (e === 'a' ? .4 : .6), C.h * (.5 + (k % 5 - 2) * .07)]; }); cierraMas(); pzPinta(); };
  on('#pzMasA', () => anade('a')); on('#pzMasB', () => anade('b'));
  on('#pzLimpia', () => { if (j.pasos[PZ.i].fl.length) { pzAntes(); j.pasos[PZ.i].fl = []; } cierraMas(); pzPinta(); });
  on('#pzImg', pzImagen);
  on('#pzNueva', async () => { if (pzSinGuardar() && !await pregunta(pzT('¿Empezar una jugada nueva? Lo que no hayas guardado se pierde.'), { si: pzT('Empezar') })) return;
    pzPon(pzNueva(sp, Math.max(0, j.f))); cierraMas(); pzPinta(); });
  on('#pzGuarda', () => pzGuarda()); on('#pzCopia', () => pzGuarda(true)); on('#pzNom', () => pzGuarda(false, true));
  on('#pzBorra', async () => {
    if (!await pregunta(pzT('¿Borrar esta jugada guardada?'))) return;
    const G = pzGuardadas(); G[sp] = (G[sp] || []).filter(x => x.id !== j.id); localStorage.setItem(PZ_KEY, JSON.stringify(G));
    pzPon(pzNueva(sp, Math.max(0, j.f))); cierraMas(); pzPinta();
  });
  // la ficha elegida con un toque: cambiarle el número o quitarla
  on('#pzSelN', async () => { const t = j.tok.find(x => x.id === PZ.sel); if (!t) return;
    const v = await pedir(pzL('Número o iniciales de la ficha (hasta 3 letras)', 'Number or initials for the piece (up to 3 characters)', 'Número ou iniciais da peça (até 3 letras)'), t.n); if (v == null || PZ.j !== j) return;
    pzAntes(); t.n = v.trim().slice(0, 3); pzPinta(); });
  on('#pzSelQ', () => { if (!PZ.sel) return; pzAntes(); pzQuitaTok(PZ.sel); pzPinta(); });
  on('#pzSelX', () => { PZ.sel = null; pzPinta(); });
  on('#pzTxtB', async () => { const P = pzPaso();
    const v = await pedir(pzL('Qué pasa en este paso. Se lee al mostrar la jugada.', 'What happens in this step. It shows while the play runs.', 'O que acontece neste passo. Aparece ao mostrar a jogada.'), P.tp ? P.t : pzTx(P.t || '')); if (v == null || PZ.j !== j) return;
    pzAntes(); const s = v.trim().replace(/\s+/g, ' ').slice(0, 140); if (s) { P.t = s; P.tp = 1; } else { delete P.t; delete P.tp; } pzPinta(); });
  on('#pzFullB', () => pzAbreFull(false));
  on('#pzPres', () => { if (!PZ.full) return pzAbreFull(true); Object.assign(PZ, { ver: true, sel: null, masAb: false, i: 0 }); pzPinta(); });
  on('#pzEdit', () => { PZ.ver = false; pzPinta(); });
  on('#pzMasBt', () => { PZ.masAb = !PZ.masAb; pzPinta(); }); on('#pzVelo', () => { cierraMas(); pzPinta(); });
}
