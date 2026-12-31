// ---------- asistente: preguntas sobre la app ----------
// Primero busca en la guía de abajo (sin internet y gratis). Si no encuentra la respuesta, ofrece preguntar a la IA
// (función «ia» de Supabase, modo 'ayuda'), que gasta 1 de los usos de IA del mes.
// Cada texto va en [español, inglés, portugués]. Las acciones (go) llevan a la pantalla de la respuesta.
const ASIS_L = { es: 0, en: 1, pt: 2 }[LANG] ?? 0, aL = x => Array.isArray(x) ? x[ASIS_L] ?? x[0] : x;
const ASIS_GUIA = [
  { id: 'salto', ic: 'sube', t: ['Cómo medir un salto', 'How to measure a jump', 'Como medir um salto'],
    k: 'medir mido mide salto saltar cmj altura vertical cm medir salto video camara grabar jump measure height vertical saltar pulo medir altura',
    a: [['1. Abre Medir › Salto y elige el tipo de salto (CMJ si no sabes cuál).', '2. Toca «Grabar con guía» o «Subir vídeo».', '3. Graba de lado, con el teléfono fijo a la altura de los tobillos.', '4. Toca «Analizar»: la app encuentra el despegue y el aterrizaje sola.', '5. Revisa el resultado y toca «Guardar salto».'],
      ['1. Open Measure › Jump and choose the jump type (CMJ if unsure).', '2. Tap “Record with guide” or “Upload video”.', '3. Film from the side, with the phone fixed at ankle height.', '4. Tap “Analyze”: the app finds take-off and landing by itself.', '5. Check the result and tap “Save jump”.'],
      ['1. Abra Medir › Salto e escolha o tipo de salto (CMJ se não souber).', '2. Toque em «Gravar com guia» ou «Enviar vídeo».', '3. Grave de lado, com o celular fixo na altura dos tornozelos.', '4. Toque em «Analisar»: o app encontra a decolagem e a aterrissagem sozinho.', '5. Confira o resultado e toque em «Salvar salto».']],
    go: [['cmj', ['Medir un salto', 'Measure a jump', 'Medir um salto']]], rel: ['grabar', 'marcar', 'tipos'] },
  { id: 'grabar', ic: 'camara', t: ['Cómo grabar bien el vídeo', 'How to film the video well', 'Como gravar bem o vídeo'],
    k: 'grabar video camara bien angulo lado frente tripode distancia fps 240 120 consejos film record tips side angle gravar filmar dicas',
    a: [['Graba de lado, no de frente: de frente la app no ve bien cuándo despegas ni cuándo aterrizas.', 'Deja el teléfono fijo, apoyado o en un trípode, a la altura de los tobillos y a 2–3 m del atleta.', 'Que caiga en el mismo sitio donde despegó y que se vea el cuerpo completo.', 'Si tu teléfono graba a 120 o 240 fps, úsalo: el resultado es más preciso.'],
      ['Film from the side, not the front: from the front the app can’t see well when you take off or land.', 'Keep the phone still, propped up or on a tripod, at ankle height and 2–3 m from the athlete.', 'The athlete should land where they took off, with the whole body in view.', 'If your phone films at 120 or 240 fps, use it: the result is more accurate.'],
      ['Grave de lado, não de frente: de frente o app não vê bem quando você decola nem quando aterrissa.', 'Deixe o celular parado, apoiado ou num tripé, na altura dos tornozelos e a 2–3 m do atleta.', 'O atleta deve cair no mesmo lugar de onde saiu, com o corpo inteiro visível.', 'Se o seu celular grava a 120 ou 240 fps, use: o resultado fica mais preciso.']],
    go: [['cmj', ['Ir a Medir', 'Go to Measure', 'Ir para Medir']]], rel: ['lenta', 'rodillas'] },
  { id: 'lenta', ic: 'video', t: ['Cámara lenta y FPS del vídeo', 'Slow motion and video FPS', 'Câmera lenta e FPS do vídeo'],
    k: 'camara lenta slow motion fps cuadros 30 60 120 240 resultado alto raro exagerado 600 cm camera lenta quadros',
    a: [['Los FPS se detectan solos al cargar el vídeo.', 'Si el vídeo es de cámara lenta exportado a velocidad normal, abre «Más ajustes» y elige en «Cámara lenta» ×2, ×4 o ×8. Si no, el salto sale mucho más alto de lo real.', 'Por seguridad, la app no deja guardar saltos de más de 120 cm.'],
      ['FPS are detected automatically when the video loads.', 'If the video is slow motion exported at normal speed, open “More settings” and pick ×2, ×4 or ×8 in “Slow motion”. Otherwise the jump comes out much higher than it was.', 'To be safe, the app doesn’t save jumps over 120 cm.'],
      ['Os FPS são detectados sozinhos ao carregar o vídeo.', 'Se o vídeo é em câmera lenta exportado em velocidade normal, abra «Mais ajustes» e escolha ×2, ×4 ou ×8 em «Câmera lenta». Senão o salto sai muito mais alto do que foi.', 'Por segurança, o app não salva saltos de mais de 120 cm.']],
    go: [['cmj', ['Ir a Medir', 'Go to Measure', 'Ir para Medir']]], rel: ['marcar', 'grabar'] },
  { id: 'tipos', ic: 'sube', t: ['Qué tipos de salto hay', 'Which jump types there are', 'Quais tipos de salto existem'],
    k: 'tipos salto cmj sj squat jump drop jump rsi bosco saltitos tobillo rigidez voleibol remate bloqueo alcance types tipos',
    a: [['CMJ: con contramovimiento, el más usado para ver la fatiga.', 'SJ: desde sentadilla, sin rebote.', 'Drop Jump: cae de un cajón y rebota; da el RSI (fuerza reactiva).', 'Bosco: saltos seguidos durante un tiempo.', 'Saltitos de tobillo: rigidez del tobillo.', 'Voleibol: remate y bloqueo, con el alcance si lo escribes.'],
      ['CMJ: countermovement jump, the most used to track fatigue.', 'SJ: from a squat, no bounce.', 'Drop Jump: drop from a box and rebound; gives RSI (reactive strength).', 'Bosco: repeated jumps for a set time.', 'Ankle hops: ankle stiffness.', 'Volleyball: spike and block, with reach if you enter it.'],
      ['CMJ: com contramovimento, o mais usado para ver a fadiga.', 'SJ: a partir do agachamento, sem rebote.', 'Drop Jump: cai de uma caixa e rebate; dá o RSI (força reativa).', 'Bosco: saltos seguidos durante um tempo.', 'Saltitos de tornozelo: rigidez do tornozelo.', 'Vôlei: ataque e bloqueio, com o alcance se você informar.']],
    go: [['m:jump', ['Ir a Medir › Salto', 'Go to Measure › Jump', 'Ir para Medir › Salto']]], rel: ['salto', 'fv'] },
  { id: 'marcar', ic: 'toque', t: ['El salto no se detecta o sale raro', 'The jump isn’t detected or looks wrong', 'O salto não é detectado ou sai estranho'],
    k: 'no detecta detectar falla error raro mal incorrecto marcar frames manual despegue aterrizaje tocar pies wrong error detect manual frame marcar quadros errado',
    a: [['Toca «Tocar los pies» y marca los pies en el vídeo, o marca los frames a mano.', 'Despegue = último frame con los pies en el suelo. Aterrizaje = primer frame que vuelve a tocar el suelo.', 'Usa ◀ −1 / +1 ▶ para avanzar frame a frame.', 'Revisa también la cámara lenta en «Más ajustes».'],
      ['Tap “Tap the feet” and mark the feet in the video, or mark the frames by hand.', 'Take-off = last frame with the feet on the ground. Landing = first frame touching the ground again.', 'Use ◀ −1 / +1 ▶ to step frame by frame.', 'Also check slow motion in “More settings”.'],
      ['Toque em «Tocar os pés» e marque os pés no vídeo, ou marque os frames à mão.', 'Decolagem = último frame com os pés no chão. Aterrissagem = primeiro frame que volta a tocar o chão.', 'Use ◀ −1 / +1 ▶ para avançar frame a frame.', 'Confira também a câmera lenta em «Mais ajustes».']],
    go: [['cmj', ['Ir a Medir', 'Go to Measure', 'Ir para Medir']]], rel: ['lenta', 'grabar'] },
  { id: 'rodillas', ic: 'alerta', t: ['Revisar si las rodillas se van hacia dentro', 'Check whether the knees cave in', 'Ver se os joelhos vão para dentro'],
    k: 'rodillas dentro valgo caida aterrizaje lesion ligamento frente knees valgus landing joelhos valgo aterrissagem',
    a: [['Graba un salto de frente. Después del salto aparece una tarjeta que dice si las rodillas quedan alineadas o se van un poco o mucho hacia dentro.', '«Cómo corregirlo» te lleva a Lesiones › Prevenir lesiones.'],
      ['Film a jump from the front. After the jump a card says whether the knees stay aligned or cave in a little or a lot.', '“How to fix it” takes you to Injuries › Prevent injuries.'],
      ['Grave um salto de frente. Depois do salto aparece um cartão dizendo se os joelhos ficam alinhados ou vão um pouco ou muito para dentro.', '«Como corrigir» leva você a Lesões › Prevenir lesões.']],
    go: [['cmj', ['Ir a Medir', 'Go to Measure', 'Ir para Medir']], ['s:lesion:3', ['Prevenir lesiones', 'Prevent injuries', 'Prevenir lesões']]], rel: ['grabar', 'aterrizaje'] },
  { id: 'esqueleto', ic: 'angulo', t: ['Esqueleto, ángulos, zoom y comparar vídeos', 'Skeleton, angles, zoom and comparing videos', 'Esqueleto, ângulos, zoom e comparar vídeos'],
    k: 'esqueleto angulos angulo zoom ampliar pellizcar pantalla completa comparar dos videos postura skeleton angles zoom compare video esqueleto angulos comparar',
    a: [['Con un vídeo cargado, «Seguir con esqueleto» dibuja el cuerpo y «Ángulos automáticos» mide rodilla, cadera y tobillo.', 'Pellizca o toca dos veces el vídeo para hacer zoom; también puedes verlo en pantalla completa.', '«Comparar otro vídeo» pone dos intentos uno al lado del otro.'],
      ['With a video loaded, “Track with skeleton” draws the body and “Automatic angles” measures knee, hip and ankle.', 'Pinch or double-tap the video to zoom; you can also view it full screen.', '“Compare another video” puts two attempts side by side.'],
      ['Com um vídeo carregado, «Seguir com esqueleto» desenha o corpo e «Ângulos automáticos» mede joelho, quadril e tornozelo.', 'Faça pinça ou toque duas vezes no vídeo para dar zoom; também dá para ver em tela cheia.', '«Comparar outro vídeo» coloca duas tentativas lado a lado.']],
    go: [['m:jump', ['Ir a Medir', 'Go to Measure', 'Ir para Medir']]], rel: ['salto'] },
  { id: 'sprint', ic: 'reloj', t: ['Cómo medir un sprint', 'How to measure a sprint', 'Como medir um sprint'],
    k: 'sprint velocidad carrera correr tiempo parciales conos 10 20 30 40 metros lanzado 505 5-10-5 test t illinois agilidad zancada f0 v0 pmax run speed corrida velocidade',
    a: [['1. Abre Medir › Sprint y elige el test y las distancias de los conos.', '2. Graba de lado o sube el vídeo.', '3. Marca «Salida» en el primer movimiento y cada distancia cuando la cadera cruza el cono, o usa «Detectar cruces».', '4. Con 4–5 distancias la app calcula F0, V0, potencia máxima y velocidad máxima.', '5. Toca «Guardar sprint».'],
      ['1. Open Measure › Sprint and choose the test and the cone distances.', '2. Film from the side or upload the video.', '3. Mark “Start” at the first movement and each distance when the hip crosses the cone, or use “Detect crossings”.', '4. With 4–5 distances the app works out F0, V0, max power and top speed.', '5. Tap “Save sprint”.'],
      ['1. Abra Medir › Sprint e escolha o teste e as distâncias dos cones.', '2. Grave de lado ou envie o vídeo.', '3. Marque «Saída» no primeiro movimento e cada distância quando o quadril cruza o cone, ou use «Detectar cruzamentos».', '4. Com 4–5 distâncias o app calcula F0, V0, potência máxima e velocidade máxima.', '5. Toque em «Salvar sprint».']],
    go: [['m:sprint', ['Medir un sprint', 'Measure a sprint', 'Medir um sprint']]], rel: ['vbt', 'tests'] },
  { id: 'vbt', ic: 'pesa', t: ['Velocidad de barra (VBT)', 'Bar velocity (VBT)', 'Velocidade da barra (VBT)'],
    k: 'vbt velocidad barra pesas sentadilla press banca peso muerto hip thrust carga disco perdida velocidad serie bar velocity squat bench deadlift barra',
    a: [['En Medir › Sprint, elige el test «Velocidad de barra (VBT)» o «VBT: pérdida de velocidad en la serie».', 'Escribe el ejercicio, la carga, el recorrido de la barra y el diámetro del disco, y graba de lado con el disco a la vista.'],
      ['In Measure › Sprint, choose the “Bar velocity (VBT)” test or “VBT: velocity loss in the set”.', 'Enter the exercise, load, bar path and plate diameter, and film from the side with the plate in view.'],
      ['Em Medir › Sprint, escolha o teste «Velocidade da barra (VBT)» ou «VBT: perda de velocidade na série».', 'Informe o exercício, a carga, o percurso da barra e o diâmetro do disco, e grave de lado com o disco à vista.']],
    go: [['m:sprint', ['Ir a Medir › Sprint', 'Go to Measure › Sprint', 'Ir para Medir › Sprint']]], rel: ['sprint'] },
  { id: 'fv', ic: 'prog', t: ['Perfil fuerza-velocidad', 'Force-velocity profile', 'Perfil força-velocidade'],
    k: 'perfil fuerza velocidad fv samozino carga saltos con carga f0 v0 desbalance force velocity profile forca velocidade',
    a: [['Haz saltos con varias cargas en Medir › Salto (por ejemplo 0, 20, 40 y 60 kg) escribiendo la «Carga extra» en «Más ajustes».', 'Luego abre Medir › Perfil F-V y escribe la distancia de empuje (hpo): verás F0, V0, potencia máxima y si te falta fuerza o velocidad.'],
      ['Do jumps with several loads in Measure › Jump (for example 0, 20, 40 and 60 kg), entering the “Extra load” in “More settings”.', 'Then open Measure › F-V profile and enter the push-off distance (hpo): you’ll see F0, V0, max power and whether you lack force or velocity.'],
      ['Faça saltos com várias cargas em Medir › Salto (por exemplo 0, 20, 40 e 60 kg) informando a «Carga extra» em «Mais ajustes».', 'Depois abra Medir › Perfil F-V e informe a distância de impulso (hpo): você verá F0, V0, potência máxima e se falta força ou velocidade.']],
    go: [['m:fv', ['Ir al Perfil F-V', 'Go to F-V profile', 'Ir ao Perfil F-V']]], rel: ['salto'] },
  { id: 'gps', ic: 'pin', t: ['Grabar una carrera o salida con GPS', 'Record a run or ride with GPS', 'Gravar uma corrida ou pedal com GPS'],
    k: 'gps grabar carrera correr bici ciclismo caminata ruta mapa ritmo distancia km actividad strava garmin polar coros suunto watch gpx reloj segmentos retos compartir imagen video recorrido graficas run ride walk route map pace share image charts corrida pedal compartilhar imagem graficos',
    a: [['Abre Medir › GPS y toca «Grabar actividad». Sirve para carrera, bici o caminata: ruta, ritmo, parciales, desnivel y pulso.', 'Deja la pantalla encendida: en la versión web el teléfono para el GPS si la apagas o cambias de app.', 'Al terminar se abre el detalle: el mapa pintado según tu ritmo, gráficas que recorres con el dedo y los botones «Imagen» y «Video» para compartirla. Se crean en tu teléfono.', 'Ahí mismo tienes metas semanales, retos del equipo, mejores marcas y segmentos. Para traer actividades de Strava o Garmin usa «Importar actividades del reloj» en Más.'],
      ['Open Measure › GPS and tap “Record activity”. It works for running, cycling or walking: route, pace, splits, elevation and heart rate.', 'Keep the screen on: in the web version the phone stops GPS if you turn it off or switch apps.', 'When you finish, the detail opens: the map coloured by your pace, charts you scrub with your finger and the “Image” and “Video” buttons to share it. They are created on your phone.', 'There you also have weekly goals, team challenges, best efforts and segments. To bring activities from Strava or Garmin use “Import watch activities” in More.'],
      ['Abra Medir › GPS e toque em «Gravar atividade». Serve para corrida, bike ou caminhada: rota, ritmo, parciais, desnível e pulso.', 'Deixe a tela ligada: na versão web o celular para o GPS se você desligar a tela ou trocar de app.', 'Ao terminar abre o detalhe: o mapa colorido conforme o seu ritmo, gráficos que você percorre com o dedo e os botões «Imagem» e «Vídeo» para compartilhar. São criados no seu celular.', 'Ali mesmo há metas semanais, desafios da equipe, melhores marcas e segmentos. Para trazer atividades do Strava ou Garmin use «Importar atividades do relógio» em Mais.']],
    go: [['gpsRec', ['Grabar con GPS', 'Record with GPS', 'Gravar com GPS']], ['t:Importar actividades del reloj', ['Importar del reloj', 'Import from watch', 'Importar do relógio']]], rel: ['carga'] },
  { id: 'hoy', ic: 'inicio', t: ['La pantalla Hoy y la figura 3D', 'The Today screen and the 3D figure', 'A tela Hoje e a figura 3D'],
    k: 'hoy inicio figura 3d cuerpo muñeco modelo girar somatotipo datos pantalla principal today home body figure model rotate hoje corpo boneco',
    a: [['Hoy resume al atleta seleccionado: su figura 3D, sus datos de hoy y sus mejores marcas.', 'La figura cambia según el sexo y el somatotipo; deslízala para girarla.', 'Toca un dato para medirlo o actualizarlo, y toca el somatotipo para calcularlo.'],
      ['Today sums up the selected athlete: their 3D figure, today’s data and their best marks.', 'The figure changes with sex and somatotype; swipe it to turn it.', 'Tap a value to measure or update it, and tap the somatotype to work it out.'],
      ['Hoje resume o atleta selecionado: a figura 3D, os dados de hoje e as melhores marcas.', 'A figura muda conforme o sexo e o somatotipo; deslize para girá-la.', 'Toque num dado para medir ou atualizar, e toque no somatotipo para calculá-lo.']],
    go: [['m:home', ['Ir a Hoy', 'Go to Today', 'Ir para Hoje']]], rel: ['disponibilidad', 'atleta'] },
  { id: 'disponibilidad', ic: 'ok', t: ['Qué significa el semáforo verde, amarillo o rojo', 'What the green, yellow or red light means', 'O que significa o semáforo verde, amarelo ou vermelho'],
    k: 'semaforo verde amarillo rojo disponibilidad listo fatiga cansado readiness puede entrenar hoy traffic light green yellow red fatigue semaforo pronto fadiga',
    a: [['Es la disponibilidad de hoy. Compara el CMJ de hoy con el habitual, el bienestar, la relación de carga aguda:crónica, la VFC, las molestias de la semana y si hay una lesión activa.', 'Verde: entrena normal. Amarillo: entrena, pero baja el volumen o la intensidad. Rojo: sesión suave o descanso, y habla con el atleta.', 'Sin datos: registra el CMJ o el bienestar de hoy.'],
      ['It’s today’s readiness. It compares today’s CMJ with the usual one, wellness, the acute:chronic load ratio, HRV, this week’s niggles and any active injury.', 'Green: train as normal. Yellow: train, but lower volume or intensity. Red: easy session or rest, and talk to the athlete.', 'No data: log today’s CMJ or wellness.'],
      ['É a disponibilidade de hoje. Compara o CMJ de hoje com o habitual, o bem-estar, a relação de carga aguda:crônica, a VFC, os incômodos da semana e se há uma lesão ativa.', 'Verde: treine normal. Amarelo: treine, mas reduza o volume ou a intensidade. Vermelho: sessão leve ou descanso, e converse com o atleta.', 'Sem dados: registre o CMJ ou o bem-estar de hoje.']],
    go: [['m:prog', ['Ver en Progreso', 'See in Progress', 'Ver em Progresso']], ['t:Bienestar diario', ['Bienestar de hoy', 'Today’s wellness', 'Bem-estar de hoje']]], rel: ['bienestar', 'carga'] },
  { id: 'bienestar', ic: 'corazon', t: ['Cuestionario de bienestar', 'Wellness questionnaire', 'Questionário de bem-estar'],
    k: 'bienestar cuestionario sueño dormir energia dolor muscular estres animo wellness sleep energy soreness stress mood bem estar sono',
    a: [['Respóndelo al despertar, antes de entrenar: sueño, energía, dolor muscular, estrés y ánimo, de 1 a 5, y las horas dormidas.', 'El total es sobre 25. Si hoy está claramente por debajo del promedio, conviene bajar la intensidad.', 'Está en el botón + › Bienestar de hoy.'],
      ['Answer it when you wake up, before training: sleep, energy, muscle soreness, stress and mood, from 1 to 5, and hours slept.', 'The total is out of 25. If today is clearly below the average, it’s wise to lower the intensity.', 'It’s in the + button › Today’s wellness.'],
      ['Responda ao acordar, antes de treinar: sono, energia, dor muscular, estresse e humor, de 1 a 5, e as horas dormidas.', 'O total é sobre 25. Se hoje estiver bem abaixo da média, convém reduzir a intensidade.', 'Fica no botão + › Bem-estar de hoje.']],
    go: [['t:Bienestar diario', ['Responder ahora', 'Answer now', 'Responder agora']]], rel: ['disponibilidad'] },
  { id: 'carga', ic: 'prog', t: ['Registrar la carga de una sesión', 'Log a session’s training load', 'Registrar a carga de uma sessão'],
    k: 'carga sesion entrenamiento rpe esfuerzo minutos acwr aguda cronica forma fatiga frescura load session effort training load carga sessao esforco',
    a: [['Usa «Carga de entrenamiento» en Más: escribe la fecha, los minutos y el esfuerzo (RPE de 0 a 10) unos 30 minutos después de entrenar.', 'La app calcula la carga (minutos × RPE), la relación aguda:crónica y la forma, fatiga y frescura.'],
      ['Use “Training load” in More: enter the date, minutes and effort (RPE 0 to 10) about 30 minutes after training.', 'The app works out the load (minutes × RPE), the acute:chronic ratio and fitness, fatigue and freshness.'],
      ['Use «Carga de treino» em Mais: informe a data, os minutos e o esforço (RPE de 0 a 10) uns 30 minutos depois de treinar.', 'O app calcula a carga (minutos × RPE), a relação aguda:crônica e a forma, fadiga e frescor.']],
    go: [['t:Carga de entrenamiento', ['Registrar una sesión', 'Log a session', 'Registrar uma sessão']]], rel: ['disponibilidad', 'progreso'] },
  { id: 'series', ic: 'pesa', t: ['Anotar las series y saber el peso de la próxima vez', 'Log your sets and know the weight for next time', 'Anotar as séries e saber a carga da próxima vez'],
    k: 'series serie anotar registrar registro kilos peso cuanto levanto cuánto subir subo repeticiones reserva sobran rir gimnasio pesas fuerza proxima sesion progresion progresar cargar log sets set reps weight progression next strength lift anotar series carga quanto levantar repeticoes',
    a: [['Abre la sesión del día y toca «Empezar y anotar las series». Los kilos y las repeticiones ya salen puestos: si te salió tal cual, un toque en «Serie hecha» basta.', 'Al guardar ves el peso de la próxima vez. Sube si completaste todo con la reserva pedida, y se queda igual si hay una lesión, una enfermedad o es semana de descarga.', 'Si cierras la app a mitad de la sesión, no se pierde nada: sigue desde Hoy.'],
      ['Open today’s session and tap “Start and log the sets”. Kilos and reps are already filled in: if it went as planned, one tap on “Set done” is enough.', 'When you save, you see the weight for next time. It goes up if you completed everything with the reserve asked for, and stays the same with an injury, an illness or in a deload week.', 'If you close the app mid-session, nothing is lost: continue from Today.'],
      ['Abra a sessão do dia e toque em «Começar e anotar as séries». Os quilos e as repetições já vêm preenchidos: se saiu como previsto, um toque em «Série feita» basta.', 'Ao salvar você vê a carga da próxima vez. Ela sobe se você completou tudo com a reserva pedida, e fica igual se há lesão, doença ou semana de descarga.', 'Se você fechar o app no meio da sessão, nada se perde: continue a partir de Hoje.']],
    go: [['t:Registro de series', ['Abrir el registro de series', 'Open the set log', 'Abrir o registro de séries']]], rel: ['carga', 'entrenador'] },
  { id: 'planhecho', ic: 'cal', t: ['Quién entrenó más duro de lo previsto o no registró la sesión', 'Who trained harder than planned or didn’t log the session', 'Quem treinou mais forte do que o previsto ou não registrou a sessão'],
    k: 'planeado hecho previsto cumplir cumplio cumplimiento falta sesion registraron atletas semana resumen mas duro suave esfuerzo planned done compliance missing harder easier week planejado feito cumpriu faltou mais forte leve',
    a: [['En Equipo › Resumen de la semana, debajo de la tabla, está «Planeado frente a hecho»: a quién le falta la sesión y quién entrenó más duro o más suave.', 'Toca un nombre para ver sus días, con lo que pedía el plan y lo que hizo.', 'Marca un día cuando el esfuerzo se separa 2 puntos o la carga un 30 %. Es una pista para conversar, no un juicio.'],
      ['In Team › Week summary, under the table, you’ll find “Planned versus done”: who is missing the session and who trained harder or easier.', 'Tap a name to see their days, with what the plan asked for and what they did.', 'It flags a day when effort differs by 2 points or load by 30%. It’s a cue to talk, not a verdict.'],
      ['Em Equipe › Resumo da semana, abaixo da tabela, está «Planejado e feito»: quem não registrou a sessão e quem treinou mais forte ou mais leve.', 'Toque em um nome para ver os dias, com o que o plano pedia e o que foi feito.', 'Marca um dia quando o esforço se afasta 2 pontos ou a carga 30 %. É uma pista para conversar, não um julgamento.']],
    go: [['s:cmp:0', ['Ir al resumen de la semana', 'Go to the week summary', 'Ir ao resumo da semana']]], rel: ['equipo', 'carga'] },
  { id: 'etapa', ic: 'prog', t: ['Saber si funcionó una etapa del plan', 'Know whether a stage of the plan worked', 'Saber se uma etapa do plano funcionou'],
    k: 'funciono funciona etapa fase bloque macrociclo mesociclo mejoro mejora informe resultado plan temporada antes despues cambiar worked stage block phase report improved before after funcionou etapa bloco melhorou relatorio',
    a: [['En Entrenador › Plan aparece «¿Funcionó la etapa?» cuando se cierra una fase. Compara saltos, velocidad y fuerza del principio con los del final y propone qué probar después.', 'Dice «de verdad» solo si el cambio pasa el margen de error y hay al menos 5 días medidos. Por eso conviene medir en la primera y la última semana de cada etapa.', 'Es un antes y después: no prueba que el plan sea la causa.'],
      ['In Coach › Plan, “Did the stage work?” appears when a phase closes. It compares jumps, speed and strength at the start with those at the end and suggests what to try next.', 'It says “really” only if the change passes the margin of error and there are at least 5 test days. That’s why it helps to test in the first and last week of each stage.', 'It is a before and after: it doesn’t prove the plan was the cause.'],
      ['Em Treinador › Plano aparece «A etapa funcionou?» quando uma fase se fecha. Compara saltos, velocidade e força do começo com os do final e propõe o que testar depois.', 'Diz «de verdade» só se a mudança passa a margem de erro e há pelo menos 5 dias medidos. Por isso convém medir na primeira e na última semana de cada etapa.', 'É um antes e depois: não prova que o plano seja a causa.']],
    go: [['m:entreno', ['Ir al Entrenador', 'Go to Coach', 'Ir ao Treinador']]], rel: ['entrenador', 'progreso'] },
  { id: 'progreso', ic: 'prog', t: ['Ver la evolución y sacar un informe en PDF', 'See progress and get a PDF report', 'Ver a evolução e gerar um relatório em PDF'],
    k: 'progreso evolucion grafica historial mejora objetivo meta informe pdf reporte exportar csv progress chart history report goal progresso evolucao grafico relatorio',
    a: [['Abre Progreso › Evolución por métrica: ves cada marca a lo largo del tiempo, puedes poner un objetivo y sacar un informe en PDF.', 'En Progreso también están las notas del entrenador y la carga frente al rendimiento.'],
      ['Open Progress › Progress by metric: you see each mark over time, can set a goal and get a PDF report.', 'Progress also has the coach’s notes and load versus performance.'],
      ['Abra Progresso › Evolução por métrica: você vê cada marca ao longo do tempo, pode definir uma meta e gerar um relatório em PDF.', 'Em Progresso também ficam as notas do treinador e a carga versus o rendimento.']],
    go: [['s:prog:0', ['Ver la evolución', 'See progress', 'Ver a evolução']]], rel: ['equipo'] },
  { id: 'equipo', ic: 'equipo', t: ['Comparar a los atletas del equipo', 'Compare the team’s athletes', 'Comparar os atletas da equipe'],
    k: 'equipo comparar ranking cuadro panel quien primero mejor atletas media objetivos team compare ranking board equipe comparar',
    a: [['La pestaña Equipo tiene el ranking por métrica, el cuadro del equipo, los objetivos, el panel y el perfil de cada atleta frente a la media.', 'Solo aparece en el perfil de entrenador.'],
      ['The Team tab has the ranking by metric, the team board, goals, the dashboard and each athlete’s profile against the average.', 'It only shows in the coach profile.'],
      ['A aba Equipe tem o ranking por métrica, o quadro da equipe, as metas, o painel e o perfil de cada atleta frente à média.', 'Só aparece no perfil de treinador.']],
    go: [['m:cmp', ['Ir a Equipo', 'Go to Team', 'Ir para Equipe']]], rel: ['tests', 'invitar'] },
  { id: 'novedades', ic: 'campana', t: ['Ver todo lo que registran tus atletas', 'See everything your athletes log', 'Ver tudo o que seus atletas registram'],
    k: 'novedades expediente todo registro registros registra registro llega llego llegan nuevo nuevos aviso historial actividades tests datos atleta updates record everything logged log new entries arrive novidades ficha completa tudo registros registra chega novo',
    a: [['Cuando un atleta se une a tu equipo con su teléfono, te llega todo lo que registra: saltos, sprints, tests, sesiones, bienestar, mediciones, metas y 1RM, y su ficha.', 'En Hoy, «Novedades» muestra lo que llegó desde la última vez que miraste. En Equipo, el botón «Todo» de cada atleta abre su expediente, con filtros por tipo.', 'También te llega un aviso al teléfono cuando alguien registra algo; se apaga en ⚙ › Avisos. Las lesiones y la alimentación solo llegan si el atleta las comparte.'],
      ['When an athlete joins your team with their phone, you receive everything they log: jumps, sprints, tests, sessions, wellness, measurements, goals and 1RM, and their profile.', 'In Today, “Updates” shows what arrived since you last looked. In Team, each athlete’s “All” button opens their full record, with filters by type.', 'You also get a phone notification when someone logs something; turn it off in ⚙ › Notifications. Injuries and the food log only arrive if the athlete shares them.'],
      ['Quando um atleta entra na sua equipe com o celular, você recebe tudo o que ele registra: saltos, sprints, testes, sessões, bem-estar, medidas, metas e 1RM, e a ficha dele.', 'Em Hoje, «Novidades» mostra o que chegou desde a última vez que você olhou. Em Equipe, o botão «Tudo» de cada atleta abre a ficha completa, com filtros por tipo.', 'Você também recebe um aviso no celular quando alguém registra algo; desligue em ⚙ › Avisos. As lesões e a alimentação só chegam se o atleta compartilhar.']],
    go: [['m:cmp', ['Ir a Equipo', 'Go to Team', 'Ir para Equipe']]], rel: ['equipo', 'invitar'] },
  { id: 'partidos', ic: 'trofeo', t: ['Llevar un partido o un torneo', 'Track a match or a tournament', 'Acompanhar um jogo ou um torneio'],
    k: 'partido partidos torneo torneos liga copa marcador resultado minutos goles estadisticas titulares suplentes cambios convocatoria tabla posiciones match game tournament league score minutes goals stats lineup substitutes standings jogo jogos torneio placar gols titulares reservas classificacao',
    a: [['En Más › Partidos y torneos creas el partido, eliges titulares y suplentes y lo llevas en directo: tocas a un jugador y anotas lo que hizo o lo cambias.', 'Si ya se jugó, puedes anotar el resultado, los minutos y las cifras después.', 'Cada atleta unido ve en su app el marcador y solo sus propias cifras.'],
      ['In More › Matches and tournaments you create the match, choose starters and substitutes and track it live: tap a player to record what they did or to substitute them.', 'If it has already been played, you can enter the result, minutes and figures afterwards.', 'Each linked athlete sees the score and only their own figures in their app.'],
      ['Em Mais › Jogos e torneios você cria o jogo, escolhe titulares e reservas e o acompanha ao vivo: toque em um jogador para anotar o que ele fez ou substituí-lo.', 'Se já aconteceu, você pode anotar o resultado, os minutos e os números depois.', 'Cada atleta vinculado vê no app dele o placar e só os próprios números.']],
    go: [['m:partidos', ['Abrir Partidos', 'Open Matches', 'Abrir Jogos']]], rel: ['equipo', 'tests'] },
  { id: 'tests', ic: 'rayo', t: ['Medir a todo el equipo a la vez', 'Measure the whole team at once', 'Medir a equipe toda de uma vez'],
    k: 'todos a la vez equipo sesion rapida tests resultados varios atletas cronometro grupo asistencia lista pasar lista whole team quick test session attendance stopwatch todos equipe chamada',
    a: [['En Equipo › Sesión rápida de tests escribes el resultado de todos los atletas y lo guardas de una vez.', '«Cronómetro de grupo» toma tiempos de llegada o de cada vuelta sin vídeo, y «Asistencia» pasa lista.'],
      ['In Team › Quick test session you enter every athlete’s result and save it in one go.', '“Group stopwatch” takes finish or lap times without video, and “Attendance” takes the roll.'],
      ['Em Equipe › Sessão rápida de testes você digita o resultado de todos os atletas e salva de uma vez.', '«Cronômetro de grupo» marca tempos de chegada ou de cada volta sem vídeo, e «Presença» faz a chamada.']],
    go: [['s:cmp:6', ['Sesión rápida de tests', 'Quick test session', 'Sessão rápida de testes']]], rel: ['equipo'] },
  { id: 'atleta', ic: 'atleta', t: ['Añadir o editar un atleta', 'Add or edit an athlete', 'Adicionar ou editar um atleta'],
    k: 'añadir agregar nuevo atleta jugador crear editar cambiar nombre peso estatura edad foto borrar atleta add new athlete player edit adicionar novo atleta jogador editar',
    a: [['Toca + junto al nombre del atleta, arriba, y escribe su nombre, peso y estatura.', 'El lápiz edita al atleta seleccionado, y tocar su foto la cambia.', 'El peso, la estatura y la edad se usan en todas las calculadoras.'],
      ['Tap + next to the athlete’s name at the top and enter their name, weight and height.', 'The pencil edits the selected athlete, and tapping their photo changes it.', 'Weight, height and age are used in every calculator.'],
      ['Toque em + ao lado do nome do atleta, em cima, e informe nome, peso e altura.', 'O lápis edita o atleta selecionado, e tocar na foto troca a foto.', 'Peso, altura e idade são usados em todas as calculadoras.']],
    go: [['add', ['Añadir un atleta', 'Add an athlete', 'Adicionar um atleta']]], rel: ['invitar', 'deporte'] },
  { id: 'invitar', ic: 'qr', t: ['Invitar a mis atletas al equipo', 'Invite my athletes to the team', 'Convidar meus atletas para a equipe'],
    k: 'invitar invitacion qr codigo enlace link atletas equipo unir crear equipo categoria grupo enviar datos coach entrenador invite code link team group convidar convite codigo',
    a: [['1. Toca «Equipos» arriba y crea un equipo.', '2. Abre su invitación: el atleta escanea el QR, abre el enlace o escribe el código en su app.', '3. Desde ese momento, lo que el atleta mida en su teléfono te llega solo.'],
      ['1. Tap “Teams” at the top and create a team.', '2. Open its invitation: the athlete scans the QR, opens the link or types the code in their app.', '3. From then on, whatever the athlete measures on their phone reaches you automatically.'],
      ['1. Toque em «Equipes» em cima e crie uma equipe.', '2. Abra o convite: o atleta lê o QR, abre o link ou digita o código no app dele.', '3. A partir daí, o que o atleta medir no celular chega para você sozinho.']],
    go: [['team', ['Abrir Equipos', 'Open Teams', 'Abrir Equipes']]], rel: ['unirme', 'sync'] },
  { id: 'clubes', ic: 'equipo', t: ['Crear clubes con varios equipos', 'Create clubs with several teams', 'Criar clubes com várias equipes'],
    k: 'club clubes crear varios equipos categorias sub-15 sub-17 mover equipo cambiar de club borrar club escuela academia sede clubs several teams categories academy move team clube varios times categorias escolinha',
    a: [['1. Toca «Equipos» arriba y después «+ Crear club». Ponle el nombre que quieras.', '2. Dentro del club, toca «+ Añadir equipo» y crea sus equipos: Sub-15, Sub-17 o como los llames.', '3. ¿Ya tenías un equipo? Toca «Club» en ese equipo para meterlo en un club, pasarlo a otro o dejarlo sin club.', 'En Equipo, Partidos y Mensualidades puedes elegir un equipo o el club entero. Cada club tiene su muro y su ranking: sus atletas no ven los de otro club. Si borras un club, sus equipos y sus atletas se quedan.'],
      ['1. Tap “Teams” at the top, then “+ Create club”. Give it any name you like.', '2. Inside the club, tap “+ Add team” and create its teams: U-15, U-17 or whatever you call them.', '3. Already had a team? Tap “Club” on that team to put it in a club, move it to another one or leave it without a club.', 'In Team, Matches and Monthly fees you can choose one team or the whole club. Each club has its own wall and ranking: its athletes don’t see another club’s. If you delete a club, its teams and athletes stay.'],
      ['1. Toque em «Equipes» em cima e depois em «+ Criar clube». Dê o nome que quiser.', '2. Dentro do clube, toque em «+ Adicionar equipe» e crie as equipes: Sub-15, Sub-17 ou como você chamar.', '3. Já tinha uma equipe? Toque em «Clube» nessa equipe para colocá-la em um clube, passar para outro ou deixar sem clube.', 'Em Equipe, Jogos e Mensalidades você pode escolher uma equipe ou o clube inteiro. Cada clube tem o seu mural e o seu ranking: os atletas dele não veem os de outro clube. Se apagar um clube, as equipes e os atletas dele ficam.']],
    go: [['team', ['Abrir Equipos', 'Open Teams', 'Abrir Equipes']]], rel: ['invitar', 'equipo'] },
  { id: 'unirme', ic: 'qr', t: ['Unirme al equipo de mi entrenador', 'Join my coach’s team', 'Entrar na equipe do meu treinador'],
    k: 'unirme unir uno entrar equipo entrenador codigo qr invitacion atleta enviar a mi entrenador join coach team code invite entrar equipe treinador',
    a: [['Toca «Equipos» arriba, escanea el QR o escribe el código que te dio tu entrenador y toca «Unirme».', 'Tus saltos, sprints, tests, bienestar y sesiones le llegarán solos cuando haya internet, y verás lo que él te mida.'],
      ['Tap “Teams” at the top, scan the QR or type the code your coach gave you and tap “Join”.', 'Your jumps, sprints, tests, wellness and sessions reach them automatically when there’s internet, and you’ll see what they measure for you.'],
      ['Toque em «Equipes» em cima, leia o QR ou digite o código que o treinador te deu e toque em «Entrar».', 'Seus saltos, sprints, testes, bem-estar e sessões chegam para ele sozinhos quando houver internet, e você verá o que ele medir de você.']],
    go: [['team', ['Abrir Equipos', 'Open Teams', 'Abrir Equipes']]], rel: ['invitar'] },
  { id: 'sync', ic: 'equipo', t: ['Usar la app en varios teléfonos', 'Use the app on several phones', 'Usar o app em vários celulares'],
    k: 'varios telefonos sincronizar sincronizacion otro telefono celular cambiar de telefono ayudante nube datos compartir sync phones devices cloud varios celulares sincronizar nuvem',
    a: [['Con una cuenta, tus datos quedan en la nube y vuelven al entrar desde otro teléfono.', 'Para que un ayudante use los mismos datos: Equipos › «Sincronizar con otros teléfonos» › «Activar sincronización», y en el otro teléfono escribe ese código.'],
      ['With an account, your data stays in the cloud and comes back when you sign in on another phone.', 'For a helper to use the same data: Teams › “Sync with other phones” › “Turn on sync”, and type that code on the other phone.'],
      ['Com uma conta, seus dados ficam na nuvem e voltam ao entrar em outro celular.', 'Para um ajudante usar os mesmos dados: Equipes › «Sincronizar com outros celulares» › «Ativar sincronização», e no outro celular digite esse código.']],
    go: [['team', ['Abrir Equipos', 'Open Teams', 'Abrir Equipes']]], rel: ['cuenta', 'datos'] },
  { id: 'cuenta', ic: 'candado', t: ['Crear una cuenta o entrar', 'Create an account or sign in', 'Criar uma conta ou entrar'],
    k: 'cuenta crear entrar iniciar sesion login registrarse google correo email codigo contraseña sin cuenta account sign in log in register password conta entrar login senha',
    a: [['Entra con Google o con tu correo: te llega un código, sin contraseña.', 'Si usas la app sin cuenta, tus datos se quedan solo en ese teléfono. Puedes crear la cuenta cuando quieras desde ⚙.'],
      ['Sign in with Google or your email: you get a code, no password.', 'If you use the app without an account, your data stays only on that phone. You can create the account any time from ⚙.'],
      ['Entre com o Google ou com seu e-mail: chega um código, sem senha.', 'Se usar o app sem conta, seus dados ficam só nesse celular. Você pode criar a conta quando quiser em ⚙.']],
    go: [['login', ['Entrar o crear cuenta', 'Sign in or sign up', 'Entrar ou criar conta']]], rel: ['sync', 'borrar'] },
  { id: 'perfil', ic: 'atleta', t: ['Cambiar entre entrenador y atleta', 'Switch between coach and athlete', 'Trocar entre treinador e atleta'],
    k: 'perfil cambiar rol entrenador atleta coach modo sencillo objetivos recorrido inicio profile role coach athlete simple mode perfil papel treinador',
    a: [['Toca ⚙ arriba y elige cambiar de perfil. El perfil decide qué ves primero: el de entrenador tiene la pestaña Equipo; el de atleta, Nutrición.', 'Todo lo demás sigue disponible en Más. En «Mi perfil» también puedes activar el modo sencillo para atletas y cambiar tus objetivos.'],
      ['Tap ⚙ at the top and choose to switch profile. The profile decides what you see first: coach has the Team tab; athlete has Nutrition.', 'Everything else stays in More. In “My profile” you can also turn on simple mode for athletes and change your goals.'],
      ['Toque em ⚙ em cima e escolha trocar de perfil. O perfil decide o que você vê primeiro: o de treinador tem a aba Equipe; o de atleta, Nutrição.', 'Todo o resto continua em Mais. Em «Meu perfil» você também pode ativar o modo simples para atletas e mudar seus objetivos.']],
    go: [['me', ['Abrir ⚙', 'Open ⚙', 'Abrir ⚙']]], rel: ['deporte'] },
  { id: 'deporte', ic: 'bandera', t: ['Cambiar el deporte', 'Change the sport', 'Mudar o esporte'],
    k: 'deporte cambiar futbol baloncesto voleibol atletismo natacion ciclismo rugby tenis sport change football basketball esporte futebol',
    a: [['Toca ⚙ › deporte y elige el tuyo (o el del atleta).', 'La app se adapta: pruebas y distancias por defecto, herramientas recomendadas, carbohidratos del día y el plan del Entrenador.'],
      ['Tap ⚙ › sport and pick yours (or the athlete’s).', 'The app adapts: default tests and distances, recommended tools, daily carbohydrates and the Coach plan.'],
      ['Toque em ⚙ › esporte e escolha o seu (ou o do atleta).', 'O app se adapta: testes e distâncias padrão, ferramentas recomendadas, carboidratos do dia e o plano do Treinador.']],
    go: [['me', ['Abrir ⚙', 'Open ⚙', 'Abrir ⚙']]], rel: ['perfil'] },
  { id: 'entrenador', ic: 'brujula', t: ['Qué entrenar hoy y el plan de la temporada', 'What to train today and the season plan', 'O que treinar hoje e o plano da temporada'],
    k: 'entrenador que entreno hoy que toca plan temporada macrociclo mesociclo periodizacion sesion guiada aprende coach plan season what to train treinador plano temporada',
    a: [['Abre Entrenador (botón + o Más). Tiene seis partes: Hoy (la sesión del día explicada paso a paso, ajustada a cómo llegas), Clase, Gimnasio, Pliometría, Plan (el macrociclo según tu deporte) y Aprende.', 'El plan se guarda en ese teléfono.'],
      ['Open Coach (+ button or More). It has six parts: Today (the day’s session step by step, adjusted to how you feel), Class, Gym, Plyometrics, Plan (the macrocycle for your sport) and Learn.', 'The plan is saved on that phone.'],
      ['Abra Treinador (botão + ou Mais). Tem seis partes: Hoje (a sessão do dia passo a passo, ajustada a como você chega), Aula, Academia, Pliometria, Plano (o macrociclo do seu esporte) e Aprenda.', 'O plano fica salvo nesse celular.']],
    go: [['e:hoy', ['Abrir Entrenador', 'Open Coach', 'Abrir Treinador']], ['e:plan', ['Ver el plan', 'See the plan', 'Ver o plano']]], rel: ['clase', 'calentamiento'] },
  { id: 'entrenadoria', ic: 'rayo', t: ['¿Entreno fuerte hoy? Preguntar al entrenador con IA', 'Should I train hard today? Ask the AI coach', 'Treino forte hoje? Perguntar ao treinador com IA'],
    k: 'entreno fuerte hoy puedo entrenar duro cansado descanso inteligencia artificial entrenador ia consejo salto bajo carga sueno molestias hablar voz audio microfono en vivo dictar foto fotos imagen enviar video videos archivo archivos pdf adjuntar christian train hard today tired rest ai coach advice talk voice audio microphone live photo picture video file attach treinar forte hoje cansado treinador ia conselho falar voz audio microfone ao vivo foto video arquivo anexar',
    a: [['Abre «Pregunta al entrenador (IA)» en Hoy o en Entrenador. Responde con tus saltos, tu carga, tu sueño, tus molestias y tu plan, y te dice por qué.', 'Puedes escribirle, tocar el micrófono para hablarle o usar «En vivo» para conversar sin tocar nada. Con «Adjuntar» le envías una foto, un video (la IA mira 8 imágenes de él) o un archivo: un PDF corto o un texto. Si eres mayor de edad, puedes elegir que te conteste con la voz de Christian.', 'Nunca te manda más fuerte de lo que marca tu semáforo. Necesita cuenta e internet, y gasta 1 de tus 20 usos de IA del mes.'],
      ['Open “Ask the coach (AI)” in Today or in Coach. It answers with your jumps, load, sleep, aches and plan, and tells you why.', 'You can type, tap the microphone to talk, or use “Live” to talk hands-free. With “Attach” you send it a photo, a video (the AI looks at 8 images from it) or a file: a short PDF or a text file. Its answers are read aloud by your phone’s voice.', 'It never pushes you harder than your traffic light allows. It needs an account and internet, and uses 1 of your 20 AI uses a month.'],
      ['Abra «Pergunte ao treinador (IA)» em Hoje ou em Treinador. Ele responde com seus saltos, sua carga, seu sono, suas dores e seu plano, e diz por quê.', 'Você pode escrever, tocar no microfone para falar ou usar «Ao vivo» para conversar sem tocar em nada. Com «Anexar» você envia uma foto, um vídeo (a IA olha 8 imagens dele) ou um arquivo: um PDF curto ou um texto. As respostas são lidas pela voz do seu celular.', 'Nunca manda você treinar mais forte do que o seu semáforo permite. Precisa de conta e internet, e gasta 1 dos seus 20 usos de IA do mês.']],
    go: [['ica', ['Abrir el entrenador con IA', 'Open the AI coach', 'Abrir o treinador com IA']]], rel: ['entrenador', 'disponibilidad', 'ia'] },
  { id: 'pliometria', ic: 'sube', t: ['Ejercicios pliométricos: de la fuerza a los saltos', 'Plyometric exercises: from strength to jumps', 'Exercícios pliométricos: da força aos saltos'],
    k: 'pliometria pliometricos pliometrico ejercicios saltos empezar progresion etapas drop jump multisaltos cajon fuerza primero plyometrics plyometric jump exercises start progression stages bounding box pliometria pliometricos exercicios saltos comecar progressao etapas',
    a: [['Abre Entrenador › Pliometría. Di cuánta fuerza has entrenado y la app te pone en una de 5 etapas: primero fuerza en el gimnasio y aprender a caer, después saltos suaves y al final los más exigentes.', 'Cada sesión trae los ejercicios con su figura, sus series y sus descansos. Para pasar de etapa hay que cumplir unas semanas y unos requisitos de técnica, sin dolor.', 'Con una lesión activa no hay saltos, y los menores tienen topes por edad.'],
      ['Open Coach › Plyometrics. Say how much strength you have trained and the app puts you in one of 5 stages: first gym strength and learning to land, then gentle jumps and last the toughest ones.', 'Each session brings the exercises with their figure, sets and rests. To move up you need some weeks done and some technique checks, without pain.', 'With an active injury there are no jumps, and minors have limits by age.'],
      ['Abra Treinador › Pliometria. Diga quanta força você já treinou e o app coloca você em uma de 5 etapas: primeiro força na academia e aprender a cair, depois saltos suaves e no fim os mais exigentes.', 'Cada sessão traz os exercícios com sua figura, suas séries e suas pausas. Para mudar de etapa é preciso cumprir algumas semanas e requisitos de técnica, sem dor.', 'Com uma lesão ativa não há saltos, e os menores têm limites por idade.']],
    go: [['e:plio', ['Abrir Pliometría', 'Open Plyometrics', 'Abrir Pliometria']], ['sab:fuerzasalto', ['Qué dice la ciencia', 'What the science says', 'O que diz a ciência']]], rel: ['entrenador', 'clase'] },
  { id: 'clase', ic: 'nota', t: ['Armar una clase o sesión completa', 'Build a full class or session', 'Montar uma aula ou sessão completa'],
    k: 'clase sesion completa armar crear rutina ejercicios series repeticiones descanso descansar pausa calentamiento vuelta calma grupo equipo voz guardar mis clases class session workout routine exercises aula treino rotina exercicios',
    a: [['En Entrenador › Clase eliges deporte, nivel, edad, objetivo, material, duración y jugadores, y sale una sesión completa: calentamiento, parte principal, técnica y vuelta a la calma.', 'Arriba está la clase de hoy, elegida según el plan y cómo llega el atleta.', 'Puedes editarla y guardarla en «Mis clases», hacerla para un grupo con los kilos de cada atleta y seguirla con voz.'],
      ['In Coach › Class you choose sport, level, age, goal, equipment, duration and players, and you get a full session: warm-up, main part, technique and cool-down.', 'At the top is today’s class, chosen from the plan and how the athlete feels.', 'You can edit it and save it in “My classes”, make it for a group with each athlete’s loads and follow it by voice.'],
      ['Em Treinador › Aula você escolhe esporte, nível, idade, objetivo, material, duração e jogadores, e sai uma sessão completa: aquecimento, parte principal, técnica e volta à calma.', 'Em cima fica a aula de hoje, escolhida pelo plano e por como o atleta chega.', 'Dá para editar e salvar em «Minhas aulas», fazer para um grupo com a carga de cada atleta e seguir com voz.']],
    go: [['e:clase', ['Abrir Clase', 'Open Class', 'Abrir Aula']]], rel: ['entrenador'] },
  { id: 'calentamiento', ic: 'fuego', t: ['Calentamiento para prevenir lesiones', 'Warm-up to prevent injuries', 'Aquecimento para prevenir lesões'],
    k: 'calentamiento calentar fifa 11 prevenir lesiones ejercicios antes de entrenar warm up warmup prevent injuries aquecimento aquecer',
    a: [['«Calentamiento preventivo» es un programa basado en el FIFA 11+: 18 ejercicios con foto y temporizador.', 'Lo abres desde el botón + › Calentamiento.'],
      ['“Injury-prevention warm-up” is a programme based on FIFA 11+: 18 exercises with photos and a timer.', 'Open it from the + button › Warm-up.'],
      ['«Aquecimento preventivo» é um programa baseado no FIFA 11+: 18 exercícios com foto e cronômetro.', 'Abra pelo botão + › Aquecimento.']],
    go: [['t:Calentamiento preventivo', ['Abrir el calentamiento', 'Open the warm-up', 'Abrir o aquecimento']]], rel: ['lesion'] },
  { id: 'lesion', ic: 'curita', t: ['Tengo un dolor o una lesión', 'I have pain or an injury', 'Estou com dor ou uma lesão'],
    k: 'lesion lesionado dolor duele golpe esguince torcedura tobillo rodilla hinchado moraton herida primeros auxilios urgencia foto injury pain hurt sprain ankle knee swollen first aid lesao dor machucado entorse',
    a: [['Abre Lesiones › Orientación: respondes unas preguntas y, si quieres, añades una foto para que la IA te oriente (gasta 1 uso).', 'También tienes primeros auxilios, tipos de lesiones, prevención, vendajes y el seguimiento para volver.', 'Es una orientación, no un diagnóstico. Si hay deformidad, hueso visible, una herida que sangra mucho o síntomas tras un golpe en la cabeza, ve a urgencias.'],
      ['Open Injuries › Guidance: you answer a few questions and, if you want, add a photo so the AI can guide you (uses 1 AI use).', 'There’s also first aid, types of injuries, prevention, taping and return-to-play tracking.', 'It’s guidance, not a diagnosis. If there’s deformity, visible bone, a wound bleeding a lot or symptoms after a blow to the head, go to the emergency room.'],
      ['Abra Lesões › Orientação: você responde algumas perguntas e, se quiser, adiciona uma foto para a IA orientar (gasta 1 uso).', 'Há também primeiros socorros, tipos de lesões, prevenção, bandagens e o acompanhamento para voltar.', 'É uma orientação, não um diagnóstico. Se houver deformidade, osso visível, um ferimento sangrando muito ou sintomas depois de uma pancada na cabeça, vá ao pronto-socorro.']],
    go: [['s:lesion:0', ['Orientación', 'Guidance', 'Orientação']], ['s:lesion:1', ['Primeros auxilios', 'First aid', 'Primeiros socorros']]], rel: ['vendajes', 'calentamiento'] },
  { id: 'recuperar', ic: 'luna', t: ['Cómo recuperarme', 'How to recover', 'Como me recuperar'],
    k: 'recuperar recuperarme recuperacion metodos despues de entrenar agujetas cansado cansancio hielo agua fria inmersion bañera tina contraste rodillo espuma masaje pistola compresion medias sauna calor crioterapia fisioterapia fisioterapeuta ultrasonido electroestimulacion tens ondas de choque puncion seca recovery recover methods after training soreness ice bath cold water immersion contrast foam roller massage gun compression sauna heat cryotherapy physiotherapy physio ultrasound shockwave dry needling recuperar recuperacao metodos depois de treinar gelo agua fria imersao banho contraste rolo massagem compressao calor fisioterapia ultrassom agulhamento',
    a: [['Más › Recuperación con evidencia te arma un plan según la sesión de hoy y la próxima.', 'Debajo está la guía: después de entrenar, después de una lesión y fisioterapia. Cada método dice cómo se hace, cuánto, cada cuánto, por qué y cuándo no.', 'La parte de lesiones orienta, pero no sustituye a un médico o fisioterapeuta.'],
      ['More › Evidence-based recovery builds you a plan from today’s session and the next one.', 'Below it is the guide: after training, after an injury and physiotherapy. Each method tells you how to do it, how long, how often, why and when not to.', 'The injury part gives guidance, but it does not replace a doctor or physiotherapist.'],
      ['Mais › Recuperação com evidência monta um plano conforme a sessão de hoje e a próxima.', 'Abaixo está o guia: depois de treinar, depois de uma lesão e fisioterapia. Cada método diz como se faz, quanto, com que frequência, por quê e quando não.', 'A parte de lesões orienta, mas não substitui um médico ou fisioterapeuta.']],
    go: [['t:Recuperación con evidencia', ['Abrir la recuperación', 'Open recovery', 'Abrir a recuperação']]], rel: ['lesion'] },
  { id: 'vendajes', ic: 'mano', t: ['Cómo hacer un vendaje', 'How to tape or bandage', 'Como fazer uma bandagem'],
    k: 'vendaje vendar venda esparadrapo kinesiotape kinesio tape cinta tobillo muñeca dedos rodilla tape taping bandage bandagem fita',
    a: [['Lesiones › Vendajes paso a paso explica con fotos el esparadrapo, la venda elástica y el kinesiotape: tobillo, muñeca, dedos, rodilla, gemelo, lumbar y hombro.'],
      ['Injuries › Step-by-step taping explains with photos athletic tape, elastic bandage and kinesiotape: ankle, wrist, fingers, knee, calf, lower back and shoulder.'],
      ['Lesões › Bandagens passo a passo explica com fotos o esparadrapo, a atadura elástica e o kinesiotape: tornozelo, punho, dedos, joelho, panturrilha, lombar e ombro.']],
    go: [['s:lesion:4', ['Ver los vendajes', 'See taping', 'Ver as bandagens']]], rel: ['lesion'] },
  { id: 'nutricion', ic: 'nutri', t: ['Calorías, comidas y agua', 'Calories, meals and water', 'Calorias, refeições e água'],
    k: 'nutricion comida comer competir competicion partido antes despues calorias macros proteina carbohidratos dieta menu plan comidas agua peso codigo barras etiqueta producto nutricionista consulta valoracion semana foto plato diario tipo tipos dietas mediterranea vegetariana vegana vegetariano vegano keto cetogenica personalizada volumen definicion ectomorfo mesomorfo endomorfo nutritionist label product food meals calories protein diet water barcode types mediterranean vegetarian vegan personalised personalized nutricao comida calorias dieta agua mediterranea vegetariana vegana',
    a: [['En Nutrición tienes el objetivo del día (calorías, macros, agua, peso), añadir comida escribiéndola, dictándola, buscándola o escaneando el código de barras, el plan de comidas y el diario.', 'Con cuenta, puedes sacar una foto del plato para que la IA estime qué hay y cuánto (gasta 1 uso).', 'Si un producto no sale al leer su código, añádelo con los datos de la etiqueta (o con una foto de la etiqueta): la próxima vez saldrá.', '«Tu nutricionista» te dice qué comer hoy según lo que entrenas y revisa tu semana con una prioridad.', '«Tu dieta» te deja elegir un tipo de dieta (equilibrada, alta en carbohidratos, alta en proteína, mediterránea, baja en carbohidratos, vegetariana o vegana) o una personalizada según tu objetivo, tu deporte y tu tipo de cuerpo.', 'En el perfil de atleta es una pestaña; en el de entrenador está en Más.'],
      ['Nutrition has the day’s target (calories, macros, water, weight), adding food by typing, dictating, searching or scanning the barcode, the meal plan and the diary.', 'With an account, you can take a photo of the plate so the AI estimates what’s there and how much (uses 1 AI use).', 'If a product doesn’t come up when you scan its code, add it with the values on the label (or a photo of the label): next time it will come up.', '“Your nutritionist” tells you what to eat today for what you train and reviews your week with one priority.', '“Your diet” lets you choose a diet type (balanced, high-carbohydrate, high-protein, Mediterranean, lower-carbohydrate, vegetarian or vegan) or a personalised one from your goal, your sport and your body type.', 'In the athlete profile it’s a tab; in the coach profile it’s in More.'],
      ['Em Nutrição você tem a meta do dia (calorias, macros, água, peso), adicionar comida digitando, ditando, buscando ou lendo o código de barras, o plano de refeições e o diário.', 'Com conta, dá para tirar uma foto do prato para a IA estimar o que há e quanto (gasta 1 uso).', 'Se um produto não aparece ao ler o código, adicione com os dados do rótulo (ou com uma foto do rótulo): da próxima vez aparece.', '“Seu nutricionista” diz o que comer hoje conforme o treino e revisa a sua semana com uma prioridade.', '“A sua dieta” deixa escolher um tipo de dieta (equilibrada, rica em carboidratos, rica em proteína, mediterrânea, baixa em carboidratos, vegetariana ou vegana) ou uma personalizada conforme o seu objetivo, o seu esporte e o seu tipo de corpo.', 'No perfil de atleta é uma aba; no de treinador fica em Mais.']],
    go: [['m:nutri', ['Ir a Nutrición', 'Go to Nutrition', 'Ir para Nutrição']]], rel: ['ia', 'ayuno', 'suplementos'] },
  { id: 'suplementos', ic: 'matraz', t: ['Suplementos: creatina, proteína, BCAA y dosis', 'Supplements: creatine, protein, BCAAs and doses', 'Suplementos: creatina, proteína, BCAA e doses'],
    k: 'suplemento suplementos suplementacion cuanta cuanto creatina colageno gelatina omega pescado electrolitos sales sodio geles gel vitamina hierro cereza proteina polvo whey batido cafeina beta alanina bicarbonato nitratos remolacha aminoacidos bcaa leucina glutamina preentreno carga dosis supplement supplements much creatine collagen omega electrolytes gels vitamin iron cherry whey shake caffeine beetroot amino preworkout suplementacao quanta quanto creatina cafeina',
    a: [['Nutrición › Suplementos calcula la dosis por tu peso: proteína, creatina, cafeína, beta-alanina, bicarbonato y nitratos, con la fórmula a la vista, y te dice cuándo tomarlos en días de entreno, descanso y competición.', 'Los BCAA y otros aminoácidos sueltos no han demostrado beneficio si comes suficiente proteína.', 'Solo muestra dosis a mayores de 18 años con el cuestionario de salud respondido. Es una orientación general, no una prescripción.'],
      ['Nutrition › Supplements works out the dose for your weight: protein, creatine, caffeine, beta-alanine, bicarbonate and nitrates, with the formula shown, and tells you when to take them on training, rest and competition days.', 'BCAAs and other standalone amino acids haven’t shown a benefit if you eat enough protein.', 'It only shows doses to people aged 18 and over who have answered the health questionnaire. It’s general guidance, not a prescription.'],
      ['Nutrição › Suplementos calcula a dose pelo seu peso: proteína, creatina, cafeína, beta-alanina, bicarbonato e nitratos, com a fórmula à vista, e diz quando tomar em dias de treino, descanso e competição.', 'BCAA e outros aminoácidos isolados não mostraram benefício se você come proteína suficiente.', 'Só mostra doses para maiores de 18 anos com o questionário de saúde respondido. É uma orientação geral, não uma prescrição.']],
    go: [['s:nutri:5', ['Abrir Suplementos', 'Open Supplements', 'Abrir Suplementos']]], rel: ['nutricion'] },
  { id: 'ayuno', ic: 'reloj', t: ['Ayuno intermitente', 'Intermittent fasting', 'Jejum intermitente'],
    k: 'ayuno ayunar intermitente ventana horas fasting fast jejum',
    a: [['Nutrición › Ayuno tiene un temporizador con tu meta de horas.', 'El ayuno no mejora el rendimiento; úsalo solo si te resulta cómodo y no en días de entrenamiento intenso. No se recomienda a menores de 18 años.'],
      ['Nutrition › Fasting has a timer with your goal in hours.', 'Fasting doesn’t improve performance; use it only if it suits you and not on hard training days. It isn’t recommended under 18.'],
      ['Nutrição › Jejum tem um cronômetro com sua meta de horas.', 'O jejum não melhora o rendimento; use só se for confortável e não em dias de treino intenso. Não é recomendado para menores de 18 anos.']],
    go: [['s:nutri:4', ['Abrir Ayuno', 'Open Fasting', 'Abrir Jejum']]], rel: ['nutricion'] },
  { id: 'ia', ic: 'rayo', t: ['Cuántos usos de IA tengo', 'How many AI uses I have', 'Quantos usos de IA eu tenho'],
    k: 'ia inteligencia artificial usos limite cuantos quedan mes 20 gratis costo foto plato coach asistente ai uses limit month left ia usos limite',
    a: [['Cada cuenta tiene 20 usos de IA al mes. Los gastan la foto del plato, la pregunta al coach de nutrición, la orientación de lesiones con foto, el entrenador con IA y este asistente cuando no encuentra la respuesta en la guía.', 'Para usar la IA hace falta entrar con tu cuenta y tener internet. Después de cada uso la app te dice cuántos te quedan. Hablar con Brinco de cualquier tema se cuenta aparte.'],
      ['Each account has 20 AI uses a month. They’re used by the plate photo, the nutrition coach question, injury guidance with a photo, the AI coach and this assistant when it can’t find the answer in the guide.', 'To use the AI you need to be signed in and online. After each use the app tells you how many you have left. Talking to Brinco about anything is counted separately.'],
      ['Cada conta tem 20 usos de IA por mês. Eles são gastos pela foto do prato, pela pergunta ao coach de nutrição, pela orientação de lesões com foto, pelo treinador com IA e por este assistente quando não acha a resposta no guia.', 'Para usar a IA é preciso entrar com sua conta e ter internet. Depois de cada uso o app diz quantos restam. Falar com o Brinco de qualquer assunto é contado à parte.']],
    go: [], rel: ['entrenadoria', 'nutricion', 'cuenta'] },
  { id: 'comunidad', ic: 'coment', t: ['Cómo funciona la Comunidad', 'How the Community works', 'Como funciona a Comunidade'],
    k: 'comunidad red social seguir seguidores amigos fotos publicar me gusta comentarios retos ranking avisos perfil publico privado community social follow friends post like comments challenges comunidade seguir amigos',
    a: [['En Comunidad ves las fotos de quien sigues (Inicio), buscas deportistas, entras a retos, miras tus avisos y editas tu perfil.', 'Tu perfil puede ser público o privado (solo quien tú aceptes). Si tienes menos de 18 años empieza siendo privado y no sales en el buscador: solo te encuentra quien escriba tu usuario exacto.', 'Necesita una cuenta e internet.'],
      ['In Community you see photos from people you follow (Home), search for athletes, join challenges, check your notifications and edit your profile.', 'Your profile can be public or private (only people you accept). If you’re under 18 it starts private and you don’t show up in search: only someone who types your exact username can find you.', 'It needs an account and internet.'],
      ['Na Comunidade você vê as fotos de quem segue (Início), busca atletas, entra em desafios, vê seus avisos e edita seu perfil.', 'Seu perfil pode ser público ou privado (só quem você aceitar). Se tiver menos de 18 anos ele começa privado e você não aparece na busca: só encontra você quem digitar seu usuário exato.', 'Precisa de uma conta e internet.']],
    go: [['m:red', ['Abrir Comunidad', 'Open Community', 'Abrir Comunidade']], ['r:retos', ['Ver retos', 'See challenges', 'Ver desafios']]], rel: ['compartir', 'bloquear'] },
  { id: 'chat', ic: 'coment', t: ['Escribir a un amigo por el chat', 'Message a friend in the chat', 'Escrever a um amigo pelo chat'],
    k: 'chat chatear mensaje mensajes escribir escribirle hablar conversar amigo amigos privado directo message messages messaging write talk dm friend mensagem mensagens conversar escrever amigo',
    a: [['En Comunidad › Chat escribes a tus amigos: las personas que sigues y que también te siguen a ti. En el perfil de un amigo también sale el botón «Mensaje».', 'Es solo para personas de 18 años o más y solo de texto. Desde «···» puedes silenciar, vaciar, denunciar o bloquear.', 'No está cifrado de extremo a extremo: no envíes contraseñas, documentos ni datos de bancos.'],
      ['In Community › Chat you message your friends: people you follow who also follow you. A friend’s profile also has a “Message” button.', 'It’s only for people 18 or over, and only text. From “···” you can mute, clear, report or block.', 'It isn’t end-to-end encrypted: don’t send passwords, documents or bank details.'],
      ['Em Comunidade › Chat você escreve para seus amigos: as pessoas que você segue e que também seguem você. No perfil de um amigo também aparece o botão «Mensagem».', 'É só para pessoas de 18 anos ou mais e só de texto. Em «···» você pode silenciar, limpar, denunciar ou bloquear.', 'Não é criptografado de ponta a ponta: não envie senhas, documentos nem dados de bancos.']],
    go: [['r:chat', ['Abrir el chat', 'Open the chat', 'Abrir o chat']], ['m:red', ['Abrir Comunidad', 'Open Community', 'Abrir Comunidade']]], rel: ['comunidad', 'bloquear'] },
  { id: 'compartir', ic: 'subir', t: ['Compartir un salto en la Comunidad', 'Share a jump in the Community', 'Compartilhar um salto na Comunidade'],
    k: 'compartir publicar salto marca comunidad foto share post jump compartilhar publicar',
    a: [['Después de guardar un salto, toca «Compartir en la Comunidad» debajo de «Guardar salto».', 'Solo puedes compartir tus propios saltos.'],
      ['After saving a jump, tap “Share in the Community” under “Save jump”.', 'You can only share your own jumps.'],
      ['Depois de salvar um salto, toque em «Compartilhar na Comunidade» embaixo de «Salvar salto».', 'Você só pode compartilhar os seus próprios saltos.']],
    go: [['cmj', ['Ir a Medir', 'Go to Measure', 'Ir para Medir']]], rel: ['comunidad'] },
  { id: 'bloquear', ic: 'prohibido', t: ['Bloquear o denunciar a alguien', 'Block or report someone', 'Bloquear ou denunciar alguém'],
    k: 'bloquear denunciar reportar acoso molesta spam inapropiado block report harassment bloquear denunciar',
    a: [['En el perfil de esa persona, abre su menú y elige bloquear (no podrá verte ni seguirte) o denunciar.', 'Cada foto de otra persona también tiene «Denunciar», y cada chat, en su menú «···».'],
      ['On that person’s profile, open their menu and choose block (they won’t be able to see or follow you) or report.', 'Every photo from someone else also has “Report”, and so does every chat, in its “···” menu.'],
      ['No perfil dessa pessoa, abra o menu e escolha bloquear (não poderá ver nem seguir você) ou denunciar.', 'Cada foto de outra pessoa também tem «Denunciar», e cada chat, no menu «···».']],
    go: [['m:red', ['Abrir Comunidad', 'Open Community', 'Abrir Comunidade']]], rel: ['comunidad'] },
  { id: 'avisos', ic: 'campana', t: ['Recibir avisos y recordatorios', 'Get notifications and reminders', 'Receber avisos e lembretes'],
    k: 'avisos notificaciones recordatorio recordar alarma hora diaria push sesion bienestar notifications reminders alarm notificacoes lembrete',
    a: [['Toca ⚙ › Avisos diarios: eliges una hora y recibes una notificación al día con la sesión planificada y el recordatorio del bienestar.', 'En «Recordatorios» también eliges qué avisos salen al abrir la app.'],
      ['Tap ⚙ › Daily notifications: choose a time and get one notification a day with the planned session and the wellness reminder.', 'In “Reminders” you also choose which alerts show when you open the app.'],
      ['Toque em ⚙ › Avisos diários: escolha um horário e receba uma notificação por dia com a sessão planejada e o lembrete do bem-estar.', 'Em «Lembretes» você também escolhe quais avisos aparecem ao abrir o app.']],
    go: [['t:Recordatorios', ['Abrir Recordatorios', 'Open Reminders', 'Abrir Lembretes']]], rel: ['tema'] },
  { id: 'mascota', ic: 'campana', t: ['Brinco, la mascota, y sus recordatorios', 'Brinco, the mascot, and its reminders', 'Brinco, o mascote, e seus lembretes'],
    k: 'brinco mascota voz hablar habla voice speak falar personaje muñeco recordatorio recordar recuerdame propio agua dormir entrenar esconder quitar callar silenciar mascot character remind reminder hide mute mascote lembrete lembrar esconder',
    a: [['Toca a Brinco, abajo a la izquierda, y háblale: pregúntale qué te toca hoy o cómo van tus saltos, o pídele un recordatorio. También puedes hablarle de cualquier tema: eso lo contesta con inteligencia artificial, con tu cuenta y tu permiso. Arriba, en «Lo de hoy, trajes y ajustes», está todo lo demás.', 'Para llamarlo sin tocarlo, enciende en sus ajustes «Que responda cuando diga «Brinco»» y enséñale tu voz.', 'En «Mis recordatorios» eliges la hora de entrenar, de anotar la sesión o de dormir, y escribes los tuyos con sus días.', 'Para que te recuerde cosas con la app cerrada, toca «Activar avisos» ahí mismo.', 'Si no lo quieres ver, apágalo en ⚙ › «Brinco, la mascota»: tus recordatorios siguen. En «Ajustes de Brinco» eliges su voz, la apagas o lo dejas a la vista pero callado.'],
      ['Tap Brinco, at the bottom left, and talk to him: ask what’s on today or how your jumps are going, or ask for a reminder. You can also talk about anything: he answers that with artificial intelligence, with your account and your permission. Everything else is at the top, under “Today, outfits and settings”.', 'To call him without tapping, turn on “Answer when I say Brinco” in his settings and teach him your voice.', 'In “My reminders” you choose when to train, log the session or go to bed, and write your own with their days.', 'To be reminded with the app closed, tap “Turn on notifications” right there.', 'If you don’t want to see it, turn him off in ⚙ › “Brinco, the mascot”: your reminders stay on. In “Settings for Brinco” you choose his voice, mute it or keep him visible but quiet.'],
      ['Toque no Brinco, embaixo à esquerda, e fale com ele: pergunte o que há para hoje ou como vão seus saltos, ou peça um lembrete. Também pode falar de qualquer assunto: isso ele responde com inteligência artificial, com sua conta e sua permissão. O resto está em cima, em «Hoje, roupas e ajustes».', 'Para chamá-lo sem tocar, ligue nos ajustes dele «Que responda quando eu disser Brinco» e ensine sua voz.', 'Em «Meus lembretes» você escolhe a hora de treinar, de anotar a sessão ou de dormir, e escreve os seus com os dias.', 'Para receber lembretes com o app fechado, toque em «Ativar notificações» ali mesmo.', 'Se não quiser vê-lo, desligue em ⚙ › «Brinco, o mascote»: seus lembretes continuam. Em «Ajustes do Brinco» você escolhe a voz, desliga ou deixa o Brinco à vista, mas calado.']],
    go: [['mas:rec', ['Mis recordatorios', 'My reminders', 'Meus lembretes']], ['mas:op', ['Ajustes de Brinco', 'Brinco settings', 'Ajustes do Brinco']]], rel: ['avisos'] },
  { id: 'tema', ic: 'luna', t: ['Modo claro u oscuro, idioma y sonidos', 'Light or dark mode, language and sounds', 'Modo claro ou escuro, idioma e sons'],
    k: 'tema cambiar poner claro oscuro modo noche color idioma lengua ingles portugues español sonido sonidos silencio volumen theme dark light language english sound mute tema escuro claro idioma som',
    a: [['Toca ⚙ arriba: ahí eliges el tema (oscuro, claro o como el teléfono), el idioma (español, inglés o portugués) y activas o apagas los sonidos.', 'En iPhone, el botón de silencio también apaga los sonidos de la app.'],
      ['Tap ⚙ at the top: there you choose the theme (dark, light or like the phone), the language (Spanish, English or Portuguese) and turn sounds on or off.', 'On iPhone, the silent switch also mutes the app’s sounds.'],
      ['Toque em ⚙ em cima: ali você escolhe o tema (escuro, claro ou como o celular), o idioma (espanhol, inglês ou português) e liga ou desliga os sons.', 'No iPhone, a chave de silêncio também desliga os sons do app.']],
    go: [['me', ['Abrir ⚙', 'Open ⚙', 'Abrir ⚙']]], rel: ['avisos'] },
  { id: 'copia', ic: 'descargar', t: ['Copia de seguridad e importar datos', 'Backup and importing data', 'Cópia de segurança e importar dados'],
    k: 'copia seguridad backup respaldo guardar descargar restaurar recuperar exportar importar planilla excel csv google sheets datos backup restore export import spreadsheet copia restaurar planilha',
    a: [['«Copia de seguridad» descarga todos los atletas y registros en un archivo; guárdalo fuera del teléfono (correo o Drive). Al restaurar se combina con lo que ya hay.', '«Importar desde planilla» trae atletas y marcas desde Excel o Google Sheets en CSV. Descarga una copia antes de importar.'],
      ['“Backup” downloads all athletes and records to a file; keep it off the phone (email or Drive). Restoring merges it with what’s already there.', '“Import from spreadsheet” brings athletes and marks from Excel or Google Sheets as CSV. Download a backup before importing.'],
      ['«Cópia de segurança» baixa todos os atletas e registros num arquivo; guarde fora do celular (e-mail ou Drive). Ao restaurar, junta com o que já existe.', '«Importar de planilha» traz atletas e marcas do Excel ou Google Sheets em CSV. Baixe uma cópia antes de importar.']],
    go: [['t:Copia de seguridad', ['Abrir la copia', 'Open backup', 'Abrir a cópia']], ['t:Importar desde planilla', ['Importar planilla', 'Import spreadsheet', 'Importar planilha']]], rel: ['datos'] },
  { id: 'instalar', ic: 'descargar', t: ['Instalar la app en el teléfono', 'Install the app on the phone', 'Instalar o app no celular'],
    k: 'instalar app pantalla inicio icono descargar acceso directo iphone android play store install home screen icon instalar tela inicial',
    a: [['En Android, toca ⚙ › Instalar la app.', 'En iPhone, abre la app en Safari, toca Compartir y luego «Agregar a pantalla de inicio».'],
      ['On Android, tap ⚙ › Install the app.', 'On iPhone, open the app in Safari, tap Share and then “Add to Home Screen”.'],
      ['No Android, toque em ⚙ › Instalar o app.', 'No iPhone, abra o app no Safari, toque em Compartilhar e depois em «Adicionar à Tela de Início».']],
    go: [['me', ['Abrir ⚙', 'Open ⚙', 'Abrir ⚙']]], rel: ['offline'] },
  { id: 'offline', ic: 'ok', t: ['¿Funciona sin internet?', 'Does it work offline?', 'Funciona sem internet?'],
    k: 'sin internet offline conexion datos moviles wifi funciona sin señal no internet sem internet conexao',
    a: [['Sí: medir, calcular y guardar funcionan sin internet. Lo que guardes se sube a la nube cuando vuelva la conexión.', 'La primera vez que analizas con el esqueleto se descarga el detector de postura (unos 20 MB).', 'La IA, la Comunidad y entrar a la cuenta sí necesitan internet.'],
      ['Yes: measuring, calculating and saving work offline. What you save is uploaded to the cloud when the connection comes back.', 'The first time you analyse with the skeleton, the pose detector downloads (about 20 MB).', 'The AI, the Community and signing in do need internet.'],
      ['Sim: medir, calcular e salvar funcionam sem internet. O que você salvar sobe para a nuvem quando a conexão voltar.', 'Na primeira vez que você analisa com o esqueleto, o detector de postura é baixado (uns 20 MB).', 'A IA, a Comunidade e entrar na conta precisam de internet.']],
    go: [], rel: ['datos', 'instalar'] },
  { id: 'datos', ic: 'candado', t: ['Dónde se guardan mis datos', 'Where my data is stored', 'Onde meus dados ficam guardados'],
    k: 'datos privacidad donde se guardan seguro nube servidor quien ve mis datos politica privacy data stored cloud who sees privacidade dados nuvem',
    a: [['Con cuenta, tus datos se guardan en la nube y en tu teléfono. Sin cuenta, solo en el teléfono.', 'Tu entrenador ve lo que envías a su equipo. La ruta exacta del GPS se queda en el teléfono donde se grabó.', 'Los detalles están en la política de privacidad, en ⚙.'],
      ['With an account, your data is kept in the cloud and on your phone. Without one, only on the phone.', 'Your coach sees what you send to their team. The exact GPS route stays on the phone where it was recorded.', 'The details are in the privacy policy, in ⚙.'],
      ['Com conta, seus dados ficam na nuvem e no celular. Sem conta, só no celular.', 'Seu treinador vê o que você envia para a equipe dele. A rota exata do GPS fica no celular onde foi gravada.', 'Os detalhes estão na política de privacidade, em ⚙.']],
    go: [['me', ['Abrir ⚙', 'Open ⚙', 'Abrir ⚙']]], rel: ['borrar', 'copia'] },
  { id: 'borrar', ic: 'no', t: ['Salir o borrar mi cuenta', 'Sign out or delete my account', 'Sair ou apagar minha conta'],
    k: 'borrar eliminar cuenta salir cerrar sesion darme de baja datos delete account sign out log out apagar excluir conta sair',
    a: [['Toca ⚙ › «Salir de la cuenta» para cerrar la sesión en ese teléfono.', '«Borrar mi cuenta» borra la cuenta y todos tus datos, también tu perfil y fotos de la Comunidad. No se puede deshacer: descarga antes una copia si la quieres.'],
      ['Tap ⚙ › “Sign out” to end the session on that phone.', '“Delete my account” deletes the account and all your data, including your Community profile and photos. It can’t be undone: download a backup first if you want one.'],
      ['Toque em ⚙ › «Sair da conta» para encerrar a sessão nesse celular.', '«Apagar minha conta» apaga a conta e todos os seus dados, inclusive o perfil e as fotos da Comunidade. Não dá para desfazer: baixe uma cópia antes se quiser.']],
    go: [['me', ['Abrir ⚙', 'Open ⚙', 'Abrir ⚙']]], rel: ['copia', 'datos'] },
  { id: 'herramientas', ic: 'buscar', t: ['Encontrar una calculadora o test', 'Find a calculator or test', 'Encontrar uma calculadora ou teste'],
    k: 'calculadora herramienta test prueba buscar donde esta encontrar 1rm cooper vo2 navette zonas more tools calculator find where ferramenta calculadora onde',
    a: [['Abre Más y escribe en el buscador (por ejemplo 1RM, Cooper o VO₂). Arriba salen las recomendadas para tu deporte.', 'También puedes preguntarme por el nombre del test y te llevo.'],
      ['Open More and type in the search box (for example 1RM, Cooper or VO₂). The ones recommended for your sport show at the top.', 'You can also ask me the test’s name and I’ll take you there.'],
      ['Abra Mais e digite na busca (por exemplo 1RM, Cooper ou VO₂). Em cima aparecem as recomendadas para o seu esporte.', 'Você também pode me perguntar o nome do teste que eu levo você até lá.']],
    go: [['m:tools', ['Ir a Más', 'Go to More', 'Ir para Mais']]], rel: ['ciencia'] },
  { id: 'ciencia', ic: 'matraz', t: ['En qué estudios se basan los cálculos', 'Which studies the calculations are based on', 'Em quais estudos os cálculos se baseiam'],
    k: 'ciencia estudios referencias bibliografia fuente evidencia formula precision preciso validez science studies references source evidence ciencia estudos referencias',
    a: [['Más › Ciencia reúne los estudios en los que se basa cada cálculo, con un buscador.', 'Entrenador › Aprende explica en corto qué dice la ciencia de cada tema y cuánta evidencia hay.', 'Para saber cuánto se equivoca la cámara con tus atletas, usa «Validación de la cámara»: comparas con una plataforma u otra referencia.'],
      ['More › Science gathers the studies behind each calculation, with a search box.', 'Coach › Learn explains in short what the science says on each topic and how strong the evidence is.', 'To know how far off the camera is with your athletes, use “Camera validation”: you compare with a contact mat or another reference.'],
      ['Mais › Ciência reúne os estudos em que cada cálculo se baseia, com uma busca.', 'Treinador › Aprenda explica em poucas palavras o que diz a ciência de cada tema e quanta evidência há.', 'Para saber quanto a câmera erra com seus atletas, use «Validação da câmera»: você compara com uma plataforma ou outra referência.']],
    go: [['m:sci', ['Abrir Ciencia', 'Open Science', 'Abrir Ciência']], ['t:Validación de la cámara', ['Validar la cámara', 'Validate the camera', 'Validar a câmera']]], rel: ['herramientas'] },
  { id: 'mensualidades', ic: 'ok', t: ['Anotar quién pagó la mensualidad', 'Note who paid the monthly fee', 'Anotar quem pagou a mensalidade'],
    k: 'mensualidad mensualidades pago pagos pagar pago cobrar cobro cuota cuotas deuda deben debe plata dinero club atrasado moroso beca valor fee fees payment paid monthly dues owe money mensalidade mensalidades pagamento pagou cobrar divida dinheiro bolsa',
    a: [['Es para el entrenador principal: en Equipo › Mensualidades pones cuánto se paga al mes y tocas «Pagó» en cada atleta.', 'Toca el nombre de un atleta para anotar un abono, ver su año, ponerle otro valor o marcar que no paga.', 'Es solo un registro: Ímpetu no cobra ni mueve dinero. No lo ven los atletas, los ayudantes ni los otros entrenadores.'],
      ['It’s for the head coach: in Team › Monthly fees you set the monthly amount and tap “Paid” on each athlete.', 'Tap an athlete’s name to record a part payment, see their year, set another amount or mark that they don’t pay.', 'It’s only a record: Ímpetu doesn’t charge or move money. Athletes, assistants and other coaches can’t see it.'],
      ['É para o treinador principal: em Equipe › Mensalidades você define o valor por mês e toca em «Pagou» em cada atleta.', 'Toque no nome de um atleta para anotar um pagamento parcial, ver o ano dele, definir outro valor ou marcar que não paga.', 'É só um registro: o Ímpetu não cobra nem movimenta dinheiro. Atletas, auxiliares e outros treinadores não veem.']],
    go: [['cuotas', ['Abrir Mensualidades', 'Open Monthly fees', 'Abrir Mensalidades']]], rel: ['equipo', 'invitar'] },
  { id: 'opinion', ic: 'coment', t: ['Avisar de un fallo o dar una sugerencia', 'Report a problem or make a suggestion', 'Avisar de uma falha ou dar uma sugestão'],
    k: 'opinion opinar sugerencia sugerir idea fallo falla error bug problema no funciona no sirve reportar queja contacto contactar escribir soporte comentario feedback suggestion report problem broken contact support complaint sugestao erro problema nao funciona reclamar contato suporte',
    a: [['Abajo del todo en cada pantalla está «¿Algo falla o te falta algo aquí?». También en ⚙ › «Dar mi opinión».', 'Es anónimo: llega tu mensaje con la pantalla, la versión de la app y el tipo de teléfono, así que no podrán responderte.'],
      ['At the very bottom of every screen you’ll find “Is something wrong or missing here?”. It’s also in ⚙ › “Give feedback”.', 'It’s anonymous: your message arrives with the screen, the app version and the type of phone, so they can’t reply to you.'],
      ['No fim de cada tela está «Algo não funciona ou falta aqui?». Também em ⚙ › «Dar minha opinião».', 'É anônimo: sua mensagem chega com a tela, a versão do app e o tipo de celular, então não poderão responder.']],
    go: [['opi', ['Dar mi opinión', 'Give feedback', 'Dar minha opinião']]], rel: ['datos'] },
  { id: 'rapidas', ic: 'mas', t: ['Qué hace el botón +', 'What the + button does', 'O que faz o botão +'],
    k: 'boton mas + flotante acciones rapidas atajos button quick actions shortcuts botao atalhos',
    a: [['El botón + abre las acciones rápidas: medir un salto o un sprint, grabar con GPS, el bienestar de hoy, añadir atleta, equipos, Entrenador, calentamiento, Comunidad y este asistente.'],
      ['The + button opens quick actions: measure a jump or sprint, record with GPS, today’s wellness, add athlete, teams, Coach, warm-up, Community and this assistant.'],
      ['O botão + abre as ações rápidas: medir um salto ou um sprint, gravar com GPS, o bem-estar de hoje, adicionar atleta, equipes, Treinador, aquecimento, Comunidade e este assistente.']],
    go: [], rel: ['herramientas'] }];

// sugerencias según la pantalla donde se abre el asistente
const ASIS_SUG = { home: ['hoy', 'disponibilidad', 'salto'], jump: ['grabar', 'marcar', 'lenta'], sprint: ['sprint', 'vbt', 'grabar'], fv: ['fv', 'salto'], gps: ['gps', 'offline'],
  prog: ['progreso', 'disponibilidad', 'carga'], cmp: ['tests', 'invitar', 'clubes'], nutri: ['nutricion', 'suplementos', 'ayuno'], lesion: ['lesion', 'vendajes', 'calentamiento'],
  red: ['comunidad', 'compartir', 'bloquear'], entreno: ['entrenador', 'entrenadoria', 'clase'], tools: ['herramientas', 'copia', 'carga'], sci: ['ciencia'] };
const ASIS_STOP = new Set(('a al estoy quem como con cual cuales cuando de del donde el en es esta este esto hay hacer hace la las le lo los me mi mis mucho muy no o para pero por puedo puede que se si sin sobre su sus te tengo tu un una y ya necesito ayuda ayudame favor algo usar uso app aplicacion yo quiero saber como se hace funciona sirve ' +
  'the a an and are can do does how i in is it my of on or the to what where which with why you your me want know have ' +
  'o os as um uma de do da dos das no na em e eu meu minha para por que como onde qual quero tenho posso fazer faz se').split(' '));
const asisTok = s => nrm(String(s)).replace(/[^a-z0-9ñ+ ]+/g, ' ').split(/\s+/).filter(w => w && !ASIS_STOP.has(w)).map(w => w.length > 4 ? w.replace(/(es|s)$/, '') : w);
function asisCerca(a, b) {   // misma palabra, prefijo o una letra de diferencia (erratas)
  if (a === b) return 1;
  if (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a))) return 0.85;
  { let k = 0; while (k < a.length && a[k] === b[k]) k++;   // misma raíz: grabo / grabar, mido / medida
    if (k >= 4 && k >= Math.min(a.length, b.length) - 2) return 0.75; }
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return 0;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return 0; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return e + (a.length - i) + (b.length - j) <= 1 ? 0.7 : 0;
}
let ASIS_IDX = null;
function asisIndice() {   // la guía + cada herramienta de Más + cada apartado de Progreso, Equipo, Nutrición y Lesiones
  const docs = ASIS_GUIA.map(g => ({ g, t: asisTok(g.t.join(' ')), k: asisTok(g.k), b: asisTok(g.a[ASIS_L].join(' ')) }));
  const vistos = new Set(ASIS_GUIA.flatMap(g => g.go.map(x => x[0])));
  TOOLS.forEach(x => { const go = 't:' + x.t; if (vistos.has(go)) return; const d = toolD(x.t)[1];
    docs.push({ tool: x, g: { id: go, ic: toolD(x.t)[0], t: [x.t, x.t, x.t], a: [[d], [d], [d]], go: [[go, ['Abrir', 'Open', 'Abrir']]], cat: x.cat }, t: asisTok(x.t + ' ' + h2txt(x.c.querySelector('h2'))), k: asisTok(x.cat), b: asisTok(x.c.textContent.slice(0, 600)) }); });
  for (const [m, S] of Object.entries(SUB)) subCards(m).forEach((c, i) => { const n = h2txt(c.querySelector('h2')), go = `s:${m}:${n}`; if (vistos.has(go)) return;
    docs.push({ g: { id: go, ic: S.d[i]?.[0] ?? 'prog', t: [n, n, n], a: [[S.d[i]?.[1] ?? ''], [S.d[i]?.[1] ?? ''], [S.d[i]?.[1] ?? '']], go: [[go, ['Abrir', 'Open', 'Abrir']]], cat: S.n }, t: asisTok(n + ' ' + S.n), k: [], b: asisTok(c.textContent.slice(0, 600)) }); });
  return ASIS_IDX = docs;
}
const ASIS_DUELE = /\b(duele|duelen|dolor|dolorid|molesta|hinchad|inflamad|me (lesion|torc|cai|golpe|di un golpe|rompi|parti|fractur)|hurts?|pain|painful|ache|swollen|i (twisted|sprained|broke|injured|hurt|fell)|doi|doem|dor|inchad|me (machuq|torci|lesionei|quebrei)|machuquei|torci|quebrei)/;
function asisBusca(q) {
  const qt = [...new Set(asisTok(q))]; if (!qt.length) return [];
  const L = (ASIS_IDX ?? asisIndice()).map(d => {
    let s = 0, hit = 0;
    for (const w of qt) { let best = 0;
      for (const [arr, peso] of [[d.t, 3], [d.k, 2.2], [d.b, 0.8]]) for (const x of arr) { const c = asisCerca(w, x) * peso; if (c > best) best = c; }
      if (best >= 1.5) hit++; s += best; }
    return { d, s: s / Math.sqrt(qt.length), hit, n: qt.length, prio: d.g.sab ? 0.85 : d.tool || d.g.cat ? 0.9 : 1 };
  }).map(r => ({ ...r, s: r.s * r.prio })).filter(r => r.s > 0).sort((a, b) => b.s - a.s);
  // con un dolor propio, la orientación va antes que un tema de lesiones (salvo golpe en la cabeza y diente, que ya dicen cuándo es urgencia)
  if ((L[0]?.d.g.les || ['calentamiento', 'recuperar'].includes(L[0]?.d.g.id)) && ASIS_DUELE.test(nrm(String(q))) && !/evit|preven|avoid|para no/.test(nrm(String(q)))) { const i = L.findIndex(r => r.d.g.id === 'lesion'), x = i < 0 ? { d: ASIS_IDX.find(d => d.g.id === 'lesion') } : L.splice(i, 1)[0]; L.unshift({ ...x, s: Math.max(x.s || 0, L[0].s + 0.1, 2.4), hit: qt.length, n: qt.length }); }
  return L;
}
const asisBueno = r => r && r.s >= 2.4 && r.hit >= Math.min(r.n, Math.ceil(r.n / 2));

// ---------- acciones: llevar a la pantalla ----------
function asisIr(a) {
  asisCierra();
  const [k, x, y] = a.split(':'), was = mode;
  if (k === 'sab') return sabAbre(x);   // tema de saber.js
  if (k === 'psi') { PSI.v = x; return mode === 'psico' ? (psiDibuja(), scrollTo({ top: 0 })) : vIr('psico'); }   // una pestaña de Psicología
  if (k === 'm') return vIr(x);
  if (k === 'ica') return typeof icaAbre === 'function' && icaAbre();
  if (k === 'mas') return typeof masAbre === 'function' && masAbre(x);
  if (k === 'cmj') return VACIO_ACC.cmj();
  if (k === 'gpsRec') return VACIO_ACC.gps();
  if (k === 'add') return VACIO_ACC.atleta();
  if (k === 'team') return $('#teamBtn').click();
  if (k === 'cuotas') { vIr('cmp'); return typeof mqAbre === 'function' && mqAbre(); }
  if (k === 'opi') return typeof opAbre === 'function' && opAbre();
  if (k === 'me') return setTimeout(() => $('#meMenu').showPopover?.(), 50);
  if (k === 'login') return auth() ? setTimeout(() => $('#meMenu').showPopover?.(), 50) : $('#loginDlg').showModal();
  if (k === 't') { if (was !== 'tools') { setMode('tools'); tabPon(was); } lesTool(a.slice(2)); return scrollTo({ top: 0 }); }
  if (k === 's') { vIr(x); if (/^\d+$/.test(y)) return subOpen(+y);   // la guía usa el número de la tarjeta (los títulos cambian con el idioma)
    const i = subCards(x).findIndex(c => h2txt(c.querySelector('h2')).replace(/^\d+/, '').startsWith(a.split(':').slice(2).join(':'))); if (i >= 0) subOpen(i); return; }
  if (k === 'e') { ENT.v = x; if (mode === 'entreno') entShow(); else vIr('entreno'); return; }
  if (k === 'r') { vIr('red'); setTimeout(() => $(`[data-rv="${x}"]`)?.click(), 60); }
}

// ---------- ventana del asistente ----------
const ASIS_TX = {
  tit: ['Asistente de Ímpetu', 'Ímpetu assistant', 'Assistente do Ímpetu'],
  hola: ['Hola, pregúntame cómo hacer algo en la app o dónde está algo.', 'Hi, ask me how to do something in the app or where something is.', 'Oi, pergunte como fazer algo no app ou onde está alguma coisa.'],
  ph: ['Escribe tu pregunta…', 'Type your question…', 'Escreva sua pergunta…'],
  env: ['Enviar', 'Send', 'Enviar'], cerrar: ['Cerrar', 'Close', 'Fechar'],
  sug: ['Puedes preguntar, por ejemplo:', 'You could ask, for example:', 'Você pode perguntar, por exemplo:'],
  rel: ['También te puede servir:', 'This may help too:', 'Também pode ajudar:'],
  no: ['No encontré eso en la guía de la app.', 'I didn’t find that in the app guide.', 'Não encontrei isso no guia do app.'],
  quizas: ['¿Quizás buscas esto?', 'Maybe you’re looking for this?', 'Talvez você procure isto?'],
  iaB: ['Preguntar a la IA', 'Ask the AI', 'Perguntar à IA'],
  iaN: ['Gasta 1 de tus usos de IA del mes.', 'Uses 1 of your AI uses this month.', 'Gasta 1 dos seus usos de IA do mês.'],
  iaCta: ['Para preguntarle a la IA, entra con tu cuenta.', 'To ask the AI, sign in to your account.', 'Para perguntar à IA, entre com sua conta.'],
  iaOff: ['Para preguntarle a la IA necesitas internet.', 'You need internet to ask the AI.', 'Você precisa de internet para perguntar à IA.'],
  piensa: ['Pensando…', 'Thinking…', 'Pensando…'],
  iaDe: ['Respuesta de la IA: revísala, puede equivocarse.', 'AI answer: check it, it can be wrong.', 'Resposta da IA: confira, ela pode errar.'],
  quedan: ['Te quedan {} usos este mes.', 'You have {} uses left this month.', 'Restam {} usos este mês.'],
  noEra: ['¿No era esto? Preguntar a la IA', 'Not what you meant? Ask the AI', 'Não era isso? Perguntar à IA'],
  opi: ['Contarle a quien hace Ímpetu que me falta esto', 'Tell the maker of Ímpetu I’m missing this', 'Contar a quem faz o Ímpetu que falta isto'],
  entrar: ['Entrar', 'Sign in', 'Entrar'], preg: ['Preguntar al asistente', 'Ask the assistant', 'Perguntar ao assistente'] };
// quien escribe que quiere hacerse daño, o que alguien le hace daño, recibe ayuda y no un consejo de entrenamiento
const ASIS_CRI = /suicid(ar|arme|arse|io|al|a)?\b(?! (run|drill|sprint))|suicide\b(?! (run|drill|sprint))|(quitar(me|se)|acabar con) (la|mi|su) vida|\b(matarme|matarse|autolesion\w*)\b|(no quiero|dejar de|sin ganas de) (seguir )?vivi(r|endo)\b|quiero morir|\bme (quiero|voy a) matar|\bme (quiero|voy a) (hacer dano|lastimar)\b|(quiero|ganas de|voy a) lastimarme\b|(quiero|ganas de|pienso en|pensando en|voy a) hacer(me|se) dano|abusan? de mi\b|abuso sexual|(papa|mama|padre|madre|padrastro|entrenador\w*|profe\w*|novi[oa]|herman[oa]|companer[oa]) me (pega|golpea|maltrata|toca)\b|me (pega|golpea|maltrata) mi\b|me maltratan?\b|(kill|killing) (myself|himself|herself|themselves)|(want|wants) to die|(want to|wanting to|going to|thinking (of|about)) (hurt|harm)(ing)? myself|self.?harm|sexual(ly)? abuse|(dad|mom|father|mother|coach) (hits|beats|touches) me|(quero|quer) morrer|me matar|(quero|vou|penso em) me machucar|abusa de mim|(pai|mae|treinador\w*) me (bate|toca)\b/;
Object.assign(ASIS_TX, {
  cri: ['Siento que estés pasando por esto. No tienes que llevarlo a solas: habla hoy con alguien de confianza. Si hay peligro ahora, llama a emergencias.', 'I’m sorry you’re going through this. You don’t have to carry it alone: talk today to someone you trust. If there’s danger now, call emergency services.', 'Sinto que você esteja passando por isso. Não precisa carregar a sós: fale hoje com alguém de confiança. Se há perigo agora, ligue para a emergência.'],
  criB: ['Ver a quién llamar', 'See who to call', 'Ver para quem ligar'] });
const aT = k => aL(ASIS_TX[k]);
let asisUlt = '';   // última pregunta sin respuesta en la guía (para la IA)
function asisAbre(q) {
  const d = $('#asisDlg'); if (!d) return;
  if (!d.open) { d.showModal(); sonido?.('fabAbre'); }
  if (!$('#asisLog').childElementCount) asisSaludo();
  if (q) { $('#asisQ').value = q; asisPregunta(); } else setTimeout(() => $('#asisQ').focus({ preventScroll: true }), 80);
}
function asisCierra() { const d = $('#asisDlg'); if (d?.open) d.close(); }
function asisBurbuja(quien, html) {
  const b = document.createElement('div'); b.className = 'asisB ' + quien; b.innerHTML = html;
  $('#asisLog').append(b); requestAnimationFrame(() => b.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); return b;
}
const asisChips = ids => `<div class="asisChips">${ids.map(id => { const g = ASIS_GUIA.find(x => x.id === id) ?? ASIS_IDX?.find(x => x.g.id === id)?.g; return g ? `<button data-aq="${esc(g.id)}">${esc(aL(g.t))}</button>` : ''; }).join('')}</div>`;
function asisSaludo() {
  const s = ASIS_SUG[mode] ?? ['salto', 'invitar', 'disponibilidad'];
  asisBurbuja('yo', `<p>${aT('hola')}</p><p class="mut">${aT('sug')}</p>${asisChips([...new Set([...s, 'salto', 'invitar', 'ia'])].slice(0, 4))}`);
}
function asisRespuesta(g, otros = [], q = '') {
  const lin = g.a[ASIS_L] ?? g.a[0], pasos = lin.filter(l => /^\d+\. /.test(l)), resto = lin.filter(l => !/^\d+\. /.test(l));
  const cuerpo = (pasos.length ? `<ol>${pasos.map(l => `<li>${esc(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>` : '') + resto.map(l => `<p>${esc(l)}</p>`).join('');
  const bot = g.go.length ? `<div class="asisGo">${g.go.map(([a, l], i) => `<button data-ago="${esc(a)}"${i ? '' : ' class="mark set"'}>${esc(aL(l))}</button>`).join('')}</div>` : '';
  const sigue = [...new Set([...(g.rel ?? []), ...otros])].filter(x => x !== g.id).slice(0, 3);
  asisBurbuja('yo', `<b class="asisTit"><svg class="ic"><use href="#i-${esc(g.ic || 'ok')}"/></svg>${esc(aL(g.t))}</b>${g.cat ? `<small class="mut">${esc(g.cat)}</small>` : ''}${cuerpo}${bot}`
    + (sigue.length ? `<p class="mut asisRelT">${aT('rel')}</p>${asisChips(sigue)}` : '')
    // si la guía acertó a medias, la pregunta escrita puede ir a la IA (solo con cuenta e internet)
    + (q && navigator.onLine && auth() ? `<p class="asisOtra"><button class="asisLnk" data-aia="1" data-q="${esc(q)}">${aT('noEra')}</button></p>` : ''));
}
function asisPregunta(id) {
  const inp = $('#asisQ'), q = id ? null : inp.value.trim(); if (!id && !q) return;
  if (!id) { inp.value = ''; asisBurbuja('tu', `<p translate="no">${esc(q)}</p>`); }
  const g = id && (ASIS_GUIA.find(x => x.id === id) ?? (ASIS_IDX ?? asisIndice()).find(x => x.g.id === id)?.g);
  if (g) { asisBurbuja('tu', `<p>${esc(aL(g.t))}</p>`); return asisRespuesta(g); }
  if (ASIS_CRI.test(nrm(q))) return asisBurbuja('yo', `<p>${esc(aT('cri'))}</p><div class="asisGo"><button class="mark set" data-ago="psi:ayuda">${aT('criB')}</button></div>`);   // antes que cualquier otra respuesta, y sin mandarlo a la IA
  const r = asisBusca(q);
  if (asisBueno(r[0])) return asisRespuesta(r[0].d.g, r.slice(1, 4).filter(asisBueno).map(x => x.d.g.id), q);
  asisUlt = q;
  const cerca = r.slice(0, 3).filter(x => x.s >= 1.2).map(x => x.d.g.id);
  const ia = !navigator.onLine ? `<p class="mut">${aT('iaOff')}</p>` : !auth() ? `<p class="mut">${aT('iaCta')}</p><div class="asisGo"><button data-ago="login">${aT('entrar')}</button></div>`
    : `<div class="asisGo"><button class="mark set" data-aia="1">${aT('iaB')}</button></div><p class="mut asisNota">${aT('iaN')}</p>`;
  asisBurbuja('yo', `<p>${aT('no')}</p>${ia}${cerca.length ? `<p class="mut asisRelT">${aT('quizas')}</p>${asisChips(cerca)}` : ''}<p class="asisOtra"><button class="asisLnk" data-aopi="${esc(q)}">${aT('opi')}</button></p>`);
}
async function asisIA(btn) {
  const q = btn.dataset.q || asisUlt; if (!q) return; btn.disabled = true;
  const b = asisBurbuja('yo', `<p class="asisPiensa">${aT('piensa')}</p>`);
  // la IA recibe las partes de la guía más cercanas a la pregunta, para responder con lo que la app tiene de verdad
  const guia = asisBusca(q).slice(0, 6).map(x => ({ id: x.d.g.id, t: x.d.g.t[0], a: x.d.g.a[0].join(' ') }));
  try {
    const j = await ia({ mode: 'ayuda', q, ctx: { pantalla: mode, perfil: localStorage.getItem('saltolab_perfil') || '', guia } });
    const ir = (j.ir ?? []).map(id => (ASIS_IDX ?? asisIndice()).find(x => x.g.id === id)?.g).filter(Boolean).slice(0, 2);
    b.innerHTML = `${String(j.txt ?? '').split(/\n+/).filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('')}`
      + (ir.length ? `<div class="asisGo">${ir.map((g, i) => `<button data-ago="${esc(g.go[0]?.[0] ?? '')}"${i ? '' : ' class="mark set"'}>${esc(aL(g.t))}</button>`).join('')}</div>` : '')
      + `<p class="mut asisNota">${aT('iaDe')}${j.left != null ? ' ' + aT('quedan').replace('{}', j.left) : ''}</p>`;
    (btn.closest('.asisGo') ?? btn.closest('.asisOtra'))?.remove(); if (!btn.dataset.q) asisUlt = '';
  } catch (e) { b.innerHTML = `<p>${esc(e.message)}</p>`; btn.disabled = false; }
}
(() => {
  const d = $('#asisDlg'); if (!d) return;
  $('#asisTit').textContent = aT('tit'); $('#asisQ').placeholder = aT('ph'); $('#asisEnv').setAttribute('aria-label', aT('env')); $('#asisX').setAttribute('aria-label', aT('cerrar'));
  $('#asisForm').onsubmit = e => { e.preventDefault(); asisPregunta(); };
  $('#asisX').onclick = asisCierra;
  d.addEventListener('click', e => {
    if (e.target === d) return asisCierra();   // tocar fuera cierra
    const c = e.target.closest('[data-aq],[data-ago],[data-aia],[data-aopi]'); if (!c) return;
    if (c.dataset.aopi != null) { asisCierra(); return typeof opAbre === 'function' && opAbre({ tipo: 'falta', texto: c.dataset.aopi }); }
    if (c.dataset.aq) asisPregunta(c.dataset.aq); else if (c.dataset.ago) asisIr(c.dataset.ago); else asisIA(c);
  });
  const bf = $('#asisFab'); if (bf) { bf.setAttribute('aria-label', aT('tit')); bf.title = aT('tit'); bf.onclick = () => asisAbre(); }
  $('#meMAsis')?.addEventListener('click', () => { meClose(); asisAbre(); });
  // Más pudo pintarse antes de cargar este archivo: añadir el acceso si falta
  setTimeout(() => { if ($('#toolCats')?.children.length && !$('#toolAsis')) asisHub($('#toolQ')?.value.trim() ?? ''); });
})();
// en Más: acceso arriba y, si el buscador no encuentra nada, se le pasa la pregunta al asistente
function asisHub(q) {
  const cats = $('#toolCats'); if (!cats) return;
  cats.insertAdjacentHTML(q ? 'beforeend' : 'afterbegin', `<button class="asisBar" id="toolAsis"><span class="asisOrb"><svg class="ic"><use href="#i-asis"/></svg></span><span><b>${q ? aT('preg') : aT('tit')}</b><small>${q ? esc(`«${q}»`) : aT('hola')}</small></span><svg class="ic chev"><use href="#i-chev"/></svg></button>`);
  $('#toolAsis').onclick = () => asisAbre(q || undefined);
}
