---
tags: [google-play, publicar]
---
# Ficha de Google Play: Ímpetu

Todo lo que pide Play Console para publicar la app de Android, listo para copiar. Revisado contra el código el 8 de diciembre de 2026.

## Datos de la app

| Campo | Valor |
|---|---|
| Nombre (máx. 30) | Ímpetu: salto, sprint y GPS |
| Descripción breve (máx. 80) | Mide saltos y sprints con la cámara, graba carreras con GPS y sigue a tu equipo. |
| Identificador | `co.impetu.app` (no se puede cambiar después de publicar) |
| Tipo | App, gratuita |
| Categoría | Salud y bienestar |
| Etiquetas | Fitness, Running, Entrenamiento |
| Idioma predeterminado | Español (Latinoamérica), es-419 |
| Política de privacidad | https://fabianalfaro2003-ux.github.io/saltolab/privacidad.html |
| Sitio web | https://fabianalfaro2003-ux.github.io/saltolab/ |
| Correo de contacto | El correo de asistencia que quieras mostrar en la tienda (es público) |

## Descripción completa (máx. 4000)

```
Ímpetu convierte tu teléfono en un laboratorio de rendimiento para entrenadores y atletas.

SALTOS CON LA CÁMARA
Graba un salto en cámara lenta y Ímpetu calcula la altura por el tiempo de vuelo, frame a frame. También mide en vivo con la cámara: CMJ, saltos repetidos, Drop Jump (RSI), saltos a una pierna y aterrizajes.

SPRINTS Y PERFIL FUERZA-VELOCIDAD
Marca la salida y cada distancia en el video para obtener parciales, velocidad máxima y el perfil fuerza-velocidad (método de Samozino), con corrección por altitud y temperatura.

ACTIVIDADES CON GPS
Graba carreras, salidas en bici o caminatas con la pantalla apagada: ruta en el mapa, ritmo, parciales por kilómetro, desnivel y mejores marcas (de 400 m a maratón; en bici, de 5 a 40 km y potencia máxima). Crea segmentos y compárate con tu equipo. Conecta una banda de pulso o un potenciómetro por Bluetooth.

CARGA Y FORMA
Carga por RPE, relación aguda:crónica, esfuerzo por pulso (TRIMP), curva de forma, fatiga y frescura, bienestar diario, sueño y molestias semanales (OSTRC).

PARA EQUIPOS
Varios equipos, invitaciones por enlace, código o QR, ranking, comparación por posición y por maduración, asistencia, plan semanal, sesiones guiadas e informes en PDF y CSV.

NUTRICIÓN
Objetivo diario, registro de comidas, escáner de códigos de barras y recetas.

CON BASE CIENTÍFICA
Cada cálculo indica la fuente de la que sale. Las mediciones con la cámara y el GPS son estimaciones: la app te dice su margen de error y cómo mejorar la toma.

Tus videos se analizan en el teléfono y no se suben a ningún servidor. Sin publicidad.
```

## Recursos gráficos

| Recurso | Requisito | Archivo |
|---|---|---|
| Ícono | 512 × 512 PNG | `icono-512.png` |
| Imagen destacada | 1024 × 500 PNG o JPG | `destacada-1024x500.png` |
| Capturas del teléfono | 2 a 8, entre 320 y 3840 px, proporción máxima 2:1 | `captura-1.png` a `captura-6.png` (1080 × 1920) |

## Formularios de «Contenido de la app»

### Acceso a la app
Elige **«Toda la funcionalidad está disponible sin acceso especial»**. Desde la v115 la pantalla de entrada tiene el botón **«Usar sin cuenta»**: el revisor entra sin correo ni código, y los datos quedan solo en el teléfono. Si Google pregunta, explica:

> La cuenta es opcional. En la primera pantalla toque «Usar sin cuenta» para usar todas las funciones. La cuenta solo sirve para guardar una copia en la nube y recuperarla en otro teléfono.

### Anuncios
No contiene anuncios.

### Clasificación del contenido
Categoría «Utilidades, productividad, comunicación u otros». A todo «No»: sin violencia, sexo, lenguaje ofensivo, drogas, apuestas ni compras. Los usuarios no interactúan con desconocidos (solo con su equipo, por invitación). Resultado esperado: PEGI 3 / Apto para todos.

### Público objetivo
Recomendado: **13 años o más** (13–15, 16–17 y 18+). Si incluyes menores de 13, la app entra en el programa «Diseñado para familias», con reglas mucho más estrictas. Los datos de atletas menores los registra el entrenador, y la política de privacidad le pide autorización de los padres.

### Seguridad de los datos
- ¿Recopila o comparte datos? **Sí recopila, no comparte.** Supabase guarda la copia por encargo de Ímpetu; es un proveedor de servicios, no un tercero.
- ¿Cifrados en tránsito? **Sí** (HTTPS).
- ¿Se pueden borrar? **Sí**: en la app (tu foto arriba a la derecha → Borrar mi cuenta). El enlace para pedir el borrado es la política de privacidad, apartado «Cómo borrarlos».

| Tipo de dato | Se recopila | Para qué | Obligatorio |
|---|---|---|---|
| Información personal → Correo | Sí | Gestión de la cuenta, funcionalidad | Obligatorio |
| Información personal → Nombre | Sí (atletas; tu nombre si entras con Google) | Funcionalidad | Obligatorio |
| Salud y fitness → Información de salud | Sí (peso, composición corporal, lesiones, bienestar) | Funcionalidad | Opcional |
| Salud y fitness → Información de fitness | Sí (saltos, sprints, sesiones, distancia, ritmo, pulso) | Funcionalidad | Opcional |
| Fotos y videos → Fotos | Sí (foto del atleta, si la pones) | Funcionalidad | Opcional |
| Mensajes y diagnóstico de la app (opiniones) | Sí, solo si el usuario envía una opinión: el mensaje, la pantalla, la versión, el tipo de teléfono y el último error; sin cuenta ni nombre | Mejorar la app | Opcional |
| IA (Claude, de Anthropic) | Sí, solo si el usuario la usa y acepta: foto del plato o de la lesión, y datos de entrenamiento y bienestar sin nombre; Anthropic los guarda 30 días como proveedor | Funcionalidad | Opcional |
| Ubicación precisa | **No**: la ruta GPS se queda en el teléfono; solo se guardan la distancia, los tiempos y el ritmo | — | — |
| Videos | **No**: se analizan en el teléfono | — | — |
| Ciclo menstrual | **No**: solo en el teléfono de la atleta | — | — |

### Permisos que hay que declarar
- **Servicio en primer plano de ubicación** (`FOREGROUND_SERVICE_LOCATION`). Texto para la declaración: «Ímpetu graba actividades deportivas (carrera, bici, caminata) que el usuario inicia con el botón Empezar. Mientras graba, un servicio en primer plano con un aviso fijo en la barra de notificaciones recibe la ubicación para calcular la distancia, el ritmo y la ruta, aunque la pantalla esté apagada. El servicio termina cuando el usuario toca Terminar.» Google pide también **un video corto** (YouTube, puede ser no listado) que muestre: tocar Empezar, el aviso en la barra de notificaciones y la pantalla apagada mientras sigue grabando.
- **Ubicación en segundo plano**: no hace falta declararla. La app no pide `ACCESS_BACKGROUND_LOCATION`, porque usa el servicio en primer plano.
- **Apps de salud**: marcar «Actividad física y fitness». La app no es un dispositivo médico.

## Antes de publicar
- **Prueba cerrada obligatoria**: las cuentas de desarrollador personales nuevas deben tener **12 personas** probando la app durante **14 días** seguidos antes de poder publicarla para todos. Tu equipo puede servir.
- Cuenta de desarrollador de Google Play: pago único de 25 USD (lo haces tú).
- Probar en un teléfono real: la grabación con la pantalla apagada, el Bluetooth y entrar con Google (seguramente no vuelve a la app).
