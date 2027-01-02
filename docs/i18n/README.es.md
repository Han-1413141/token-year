# Token Year · Tu 2026 con IA

<details>
<summary>🌐 Idiomas (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · **Español** · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Abrir Token Year](https://year.modelcost-ai.com/?lang=es) · [ModelCost](https://modelcost-ai.com/?lang=es) · [ModelCost en GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.es.md)

¿Hasta qué hora te quedaste hablando con la IA? ¿Qué día usaste más tokens y a qué modelo volviste una y otra vez? Token Year convierte el historial de sesiones de tu equipo en un informe de 2026 que puedes consultar sin conexión.

![Un tren bajo la luna](../../public/art/cover.webp)

El sitio web y el informe sin conexión eligen el idioma según las preferencias de tu navegador. En la esquina superior derecha puedes elegir entre 39 idiomas y variantes regionales. También puedes añadir `?lang=en`, `?lang=zh` o `?lang=ja` a la URL. Cambiar de idioma no requiere repetir el análisis. Tus notas se conservan en el idioma en que las escribiste.

<details>
<summary>Inicio rápido</summary>

Usa el equipo donde se guardan tus sesiones. Instala Git, Node.js 24 y npm. El análisis opcional de las primeras solicitudes requiere Python 3.11 o posterior.

Necesitas conexión a internet para instalar las dependencias. Después podrás generar el informe sin conexión y sin iniciar sesión.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Abre `my-year/token-year-2026.html` en Chrome o Edge. Selecciona un día en el mapa de calor para explorar la actividad por horas.

El mismo análisis genera un informe de costes independiente en `my-year/cost-year-2026.html`.

Para una segunda ejecución, elige otra carpeta de salida. Este ejemplo omite el análisis de mensajes, pero sigue leyendo los eventos de las sesiones para contar los tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Qué se contabiliza

Los totales incluyen el consumo registrado de entrada, salida y caché, también en segundo plano. Pueden faltar datos de archivos eliminados o de sesiones guardadas solo en la nube.

El coste estimado de la API puede diferir del importe facturado.

### Clasificación

`my-year/token-year-2026.entry.json` · Solo los totales anuales, por modelo y de actividad que se pueden compartir en la clasificación opcional

### Instrucciones para un asistente de IA

```text
Sigue la guía de https://github.com/Han-1413141/token-year para generar en mi equipo el informe de Token Year de 2026.
Comprueba las dependencias, analiza sin conexión las sesiones locales compatibles y abre el archivo token-year-2026.html.
Resume el total de tokens, mi día de mayor actividad, el modelo más usado y las posibles lagunas en los datos.
Genera token-year-2026.html y cost-year-2026.html en un solo análisis. Dame enlaces locales para abrir ambos informes con un clic.
Yo decidiré si participo en la clasificación.
```

</details>

## Genera tu informe

**Copiar invitación** · [Abrir en el ordenador](https://year.modelcost-ai.com/?lang=es#generate)

Puedes ver un ejemplo primero. Envíate este enlace y ábrelo en el ordenador donde guardas el historial.

En el equipo donde guardas el historial de sesiones, descarga o clona [Token Year](https://github.com/Han-1413141/token-year). Abre el directorio del proyecto en una terminal. Usa Node.js 24 y npm. El análisis opcional de las primeras solicitudes utiliza Python 3.11+ con la biblioteca estándar. Para instalar las dependencias necesitas conexión a internet. El informe se genera sin conexión y sin iniciar sesión, leyendo los registros locales en su ubicación original.

```sh
npm ci
npm start
```

Abre `my-year/token-year-2026.html` en Chrome o Edge. Usa las flechas del teclado o las paradas de la parte inferior para cambiar de capítulo. Haz clic en una cifra de tokens para ver el número exacto. Pon el foco en el mapa de calor y usa las flechas para desplazarte entre fechas. Haz clic en un día con actividad o pulsa Intro para ver los detalles. Después, pasa el puntero por el gráfico o usa las flechas izquierda y derecha para explorar cada hora.

| Archivo en `my-year/` | Contenido |
| --- | --- |
| `token-year-2026.html` | Informe de uso · Informe interactivo autónomo · Opcional (`--outcomes`) · Gasto total · Coste por tarea aceptada |
| `cost-year-2026.html` | Estimación del coste anual · AgentRates · Opcional (`--outcomes`) · Gasto total · Coste por tarea aceptada |
| `token-year-2026.json` | Estadísticas completas y notas privadas |
| `token-year-2026.entry.json` | Solo los totales anuales, por modelo y de actividad que se pueden compartir en la clasificación opcional |
| `modelcost-summary.json` | 789 campos en 31 secciones · Resúmenes de tareas sin datos identificativos · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Todos los resúmenes y sus partes · Solo para uso local, no subir |

**Historial de uso de modelos** · Informe anual de Tokens + Informe anual de costes

Modelos　/　Primer uso　/　Último uso　/　Días con registros　/　Tokens utilizados　/　Coste estimado

Se resaltan los días en que se usó el modelo. Las horas corresponden a la zona horaria local en el momento de generar el informe.

Elige un directorio de salida nuevo en cada ejecución. La CLI impide que se sobrescriban los informes existentes.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Por defecto, el analizador usa tu directorio personal y respeta `CODEX_HOME` para Codex. Usa `--home` para elegir un perfil existente. Con `--no-text` puedes omitir el análisis de mensajes, incluidos los recuentos de caracteres, las frases, las categorías de las primeras solicitudes y las métricas asociadas del diario. El recuento de tokens sigue requiriendo el análisis de los eventos de sesión.

### Comparte estadísticas de tareas de IA

[600 campos básicos + 189 campos adicionales.](../../docs/research-fields.csv)

Por defecto, el informe anual genera un resumen de 789 campos en tu equipo. No hace falta ejecutar otro comando. Cada sesión principal válida de los registros locales de Codex y Claude Code cuenta una sola vez. El archivo `modelcost-summary.json` requiere Python 3.11 o posterior y al menos 10 sesiones válidas. Si usas `--no-text` o `--extra-only`, se omite el resumen.

En cualquiera de los dos informes, pulsa «[Previsualizar 789 campos](https://year.modelcost-ai.com/research/?lang=es)». Si la vista previa está vacía, elige `modelcost-summary.json` en la carpeta del informe. Abre «Pedir a un agente que audite el envío» para copiar las instrucciones de auditoría. Revisa el JSON.

- **Qué se envía** · Tipo de entrada, categoría de la tarea, complejidad estimada de antemano y familia del modelo, además de recuentos por intervalos de llamadas a herramientas, reintentos, consumo, coste, aceptación y otras medidas. Las estadísticas también incluyen recuentos por intervalos de los códigos públicos de versión del modelo que se han reconocido. Se incluyen recuentos por intervalos de los subtipos de tareas, las estructuras del código y los nombres de API públicas que se hayan reconocido. No se envían los nombres de funciones ni de variables definidas en el propio proyecto. **También se enviarán los resúmenes de tareas sin datos identificativos que conserves en la vista previa.**
- **Qué se queda en tu equipo** · Conversaciones, código, rutas de archivos, claves de API, cuentas, identificadores de sesión, marcas de tiempo exactas, facturas desglosadas, registros de tareas individuales y el informe anual completo. No pegues conversaciones, código, claves secretas, rutas, enlaces ni datos de cuentas. La comprobación automática puede pasar por alto información sensible.

Cada grupo contiene al menos 10 registros. Los valores se agrupan en intervalos. Los recuentos por grupo y por intervalo se redondean hacia abajo a múltiplos de 5. Los recuentos inferiores a 5 se ocultan. `[]` indica que faltan datos o que no se alcanza el umbral.

En v2, el campo opcional `group.links` mantiene las 789 columnas y añade recuentos para 16 pares de indicadores de coste, proceso y resultado. El equipo solo cuenta los pares con ambos valores registrados para la misma tarea. En cada grupo se conservan las combinaciones con al menos 5 casos y se redondea el recuento hacia abajo al múltiplo de 5. No se envían cargos individuales ni identificadores de tareas, y los recuentos no se vinculan a resúmenes concretos. Los archivos anteriores siguen siendo válidos.

**Resúmenes de tareas sin datos identificativos** · token-year redacta los borradores en tu dispositivo con frases predefinidas en chino, sin copiar el texto original. Cada tarea o sesión principal incluida tiene su propio resumen, aunque coincida con otro. Solo se vinculan a grupos estadísticos, sin asociarlos a cuentas de usuario, identificadores de tareas ni datos individuales de cada tarea. Puedes reescribirlos en tu idioma.

Los borradores describen el objetivo concreto, las peticiones posteriores y los cambios clave. Distinguen el resultado de la última operación de la entrega y de la aceptación independiente. Omiten comandos, rutas, identificadores y extractos de informes o registros.

Los trabajos identificables se resumen por separado y se pueden quitar (`units`, de 1 a 64 entradas de 4 a 300 caracteres). Las llamadas a herramientas no crean tareas. El coste y la aceptación global se cuentan una sola vez en la tarea principal.

Describe el objetivo, las restricciones, los pasos y los resultados de la verificación. Indica en qué orden se usaron las herramientas, qué falló, cómo se corrigió, si se aceptó el resultado y qué ocurrió después. Revisa cada resumen y elimina los nombres de personas, clientes y proyectos internos, así como cualquier detalle que permita identificarlos.

**Añadir resultado** · Verificación de aceptación / Uso del resultado · Tus selecciones se añaden en chino a este resumen como testimonio personal. No cambian las estadísticas de costes ni las verificaciones de aceptación independientes.

Cada resumen debe tener entre 12 y 900 caracteres en una sola línea de texto sin formato. Se ve el número de resúmenes conservados, que puede superar hasta en 4 el número redondeado de tareas por grupo. Las estadísticas agrupadas pueden ocupar hasta 256 KiB. El servidor valida cada nuevo envío y lo guarda comprimido con gzip. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

`modelcost-summary.local.jsonl` conserva todos los resúmenes solo en tu equipo. No subas ese archivo. Con menos de 10 registros no se genera un envío y, si se superan los 8 MiB, solo se incluyen las estadísticas.

Puedes editar, eliminar o añadir resúmenes en la vista previa. Tras revisarlos uno por uno, confirma una sola vez para enviar a ModelCost las estadísticas agrupadas junto con el texto que hayas conservado para una investigación no pública.

☐ He revisado todos los resúmenes que se van a enviar y confirmo que no contienen información sensible. → **Confirmar y enviar**

**Quitar todos los resúmenes** · También puedes enviar solo las estadísticas agrupadas. Si quitas todos los resúmenes, no se enviará ningún texto.

Tú decides si envías tus datos. No se publican y tu posición en la clasificación anual no cambia. Este navegador guarda localmente la huella del JSON enviado y una clave aleatoria. Si reintentas el envío con el mismo contenido, se usa la misma clave. Conserva los datos del sitio en este navegador para consultar el comprobante de tu último envío confirmado.

### Copia estas instrucciones en un asistente de IA

> Privacidad ante todo: genera los informes localmente. Puedes descargar código público y dependencias. Comprueba primero qué envía el programa. No subas ni pegues en el chat conversaciones, registros, claves, uso, costes ni informes. Omite los envíos opcionales y continúa en local. Si el envío es obligatorio o no está claro qué se envía, no ejecutes ese paso y dime por qué. Si ya se enviaron datos, detente de inmediato e indica solo los tipos de datos y los destinos conocidos.
>
> Usa https://github.com/Han-1413141/token-year para generar mis informes anuales de tokens y costes de 2026. Sigue el README para preparar Node.js 24 y, si quieres, Python 3.11+. Ejecuta node cli.mjs, reúne las sesiones y los archivos históricos de todas las herramientas de IA disponibles y elimina los duplicados. Guarda los dos informes en HTML, las estadísticas en JSON y el archivo token-year-2026.entry.json. Resume mi consumo total, cómo ha cambiado mi uso de los modelos y qué planes aparecen en los registros. Cuéntame en qué trabajé y qué modelo usé más el día de mayor actividad, y cuándo se produjo el pico de ayer. Indica en qué fecha y a qué hora envié personalmente mi mensaje más tardío del día y qué estaba haciendo entonces. Detalla por separado los traspasos entre asistentes y las tareas programadas. Usa el contexto, la opción --memories y un directorio nuevo para añadir notas breves sobre las tareas. Analiza también mis expresiones habituales, cómo suelo empezar las conversaciones, la intensidad del razonamiento y mi VBTI. Estima el coste en yuanes chinos según las tarifas públicas de AgentRates. Abre ambos informes y dame los enlaces locales a token-year-2026.html y cost-year-2026.html. Yo decidiré si aparezco en la clasificación.

## Qué puede detectar el analizador

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 funciona sin conexión con clientes como Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae y WorkBuddy. Para cada día se comparan los agregados diarios y horarios y se contabilizan una sola vez. Synthetic es un canal que se infiere de otros clientes y no añade un total independiente. Codex y SClaw usan analizadores locales específicos.

- Para Codex se examinan `sessions`, `archived_sessions`, los archivos comprimidos y los directorios por fecha migrados. El analizador da prioridad a los registros de respuestas, elimina duplicados según el ID de respuesta y omite las instantáneas antiguas en las conversaciones que contienen registros de respuestas. En sesiones que solo tienen el formato antiguo, recurre a `token_count`. La mezcla de formatos, la falta de identificadores o los registros dañados pueden producir omisiones o duplicados.
- Los totales incluyen la actividad registrada de entrada, salida y caché, también la del trabajo en segundo plano y los subagentes. Los tokens de razonamiento y caché ya incluidos en un total solo se cuentan una vez. Estas cifras reflejan el uso registrado. Consulta las facturas del proveedor para conocer los cargos reales.
- Puede haber lagunas si el historial solo está en la nube, si hay registros de Cursor sin guardar en caché, si faltan campos de uso o si se han eliminado archivos. El primer análisis puede tardar si hay muchos datos. Espera a que termine antes de abrir el informe.

### Importar datos de otra herramienta

Proporciona una marca de tiempo con zona horaria, el cliente, el modelo y el total de tokens ya calculado. No hace falta el texto del mensaje. Añade solo los eventos que falten en el análisis. El importador no puede eliminar de forma fiable los duplicados entre fuentes.

Para estimar el coste, añade `tokens` con categorías que no se solapen y sumen `total`. Los campos omitidos valen 0. Un total sin desglose cuenta como uso, pero no se le asigna un coste.

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
  "subscriptionPlan": "Pro",
  "total": 182900,
  "tokens": {
    "input": 10000,
    "cacheRead": 170000,
    "cacheWrite": 0,
    "output": 2500,
    "reasoning": 400
  }
}]
```

Usa el primer comando para combinar fuentes o el segundo para usar solo los datos importados.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Notas privadas

Al ejecutar `npm start` también se generan notas a partir de los mensajes de usuario identificables en Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code y SClaw. Los clientes que solo registran el uso también cuentan para el calendario y los picos. Las reglas de palabras clave cubren principalmente el chino y el inglés. Las notas automáticas usan temas predefinidos, etiquetas de detalle y horas, con una cronología desplegable cuando es posible. Pueden clasificar mal alguna tarea.

- Para interpretar un mensaje breve de seguimiento como «continúa», el analizador puede consultar hasta 12 horas de contexto del mismo cliente y la misma conversación. Si cruza la medianoche, puede remontarse como máximo a las 18:00 de la tarde anterior. Si el tema no está claro, el informe puede mostrar solo la hora.
- En el día de mayor uso, cada mensaje clasificable cuenta para un solo tema. Los dos temas más frecuentes describen de qué hablaste. El número de mensajes no permite saber cuántos tokens consumió cada tarea.
- Los traspasos entre asistentes y el trabajo programado se muestran por separado cuando se conocen sus horas.

### Añadir detalles verificados

Contrasta `activity.latestMessage`, `activity.background`, `peak` y `dates[peak]` del JSON completo con los registros locales. Guarda una o varias notas que coincidan con esos datos en un archivo privado como `.local/story.memories.json`. El siguiente ejemplo es ficticio.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Los últimos píxeles",
    "summary": "El tren rebasó el andén. Al mover la señal de parada, quedó justo bajo la farola.",
    "steps": [["01:12", "Reduje la velocidad para detectar el desvío."], ["01:25", "Probé la nueva señal."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Último lote de fotos",
    "summary": "Un asistente le pasó a otro el índice del álbum. Faltaba revisar algunas fechas.",
    "steps": [["02:47", "El segundo asistente recibió el índice."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Un sábado entre fotos",
    "summary": "Eliminé duplicados y usé los billetes de tren para comprobar la hora de la cámara.",
    "steps": [["10:00", "Unifiqué las fotos duplicadas."], ["15:10", "Elegí una portada."]],
    "groups": [["Ordenar fotos", 1200000], ["Páginas del álbum", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Vuelve a usar las opciones `--home` y `--extra` que hayas empleado al principio. La CLI se detiene si la fecha, el minuto, el cliente, el tipo de actividad en segundo plano o el total del pico no coinciden con el nuevo análisis. No puedes combinar `--memories` con `--no-text`.

- `minute` indica los minutos transcurridos desde la medianoche local. Reserva `latest` para las entradas directas del usuario y `background` para eventos de tipo `relay` o `schedule`. Revisa las notas antiguas que contengan `relayed`, elimina ese campo y vuelve a clasificarlas. Ninguna de las dos cronologías puede ir más allá de su evento. Para los eventos anteriores a las 05:00, usa el prefijo literal que aparece en `前晚 22:40` para indicar horas a partir de las 18:00 del día anterior.
- Los títulos admiten 24 caracteres y los resúmenes, 110. El campo opcional `steps` admite 1–4 entradas en orden cronológico estrictamente creciente, de hasta 124 caracteres cada una. Un pico con pasos puede incluir hasta tres `groups` sin solapamientos y con nombres únicos de hasta 20 caracteres. Primero elimina las respuestas duplicadas y después rastrea las subtareas del mismo día hasta sus hilos de origen. Deja sin asignar el uso dudoso. La validación comprueba el formato y el total. Contrasta los hechos con los registros originales.
- Las notas se conservan en las versiones completas del HTML y del JSON. Las tarjetas, las entradas de la clasificación y los diarios de VBTI de un día excluyen las notas.

## Cómo interpretar las cifras

1 billón equivale a 1,000 B. B, M y K significan mil millones, un millón y mil, respectivamente. Las clasificaciones usan números enteros exactos.

- **Fechas.** Se usa la zona horaria de tu equipo. El informe cubre 2026. Ayer es el día anterior a la generación del informe. La actividad entre las 22:00 y las 04:59 cuenta como una sola noche, asignada a la fecha en que empezó. Los totales de tokens siguen las fechas del calendario, incluso cuando cambia el año.
- **Modelos.** Se ordenan por número de tokens. Los nombres determinan las familias de proveedores. Las versiones inicial y final se identifican por las fechas registradas. Si solo hay registros diarios, no se infiere el orden dentro de un mismo día. Los planes se contabilizan por separado para cada herramienta según las etiquetas de los registros. Un día con varias etiquetas puede figurar en varios planes. Abre los detalles del plan para ver fechas y versiones. La constelación cambia según el modelo y algunos modelos comparten ilustración. La galería de la esquina superior derecha abarca 14 familias, incluido el retrato clásico de DeepSeek con vestido azul y blanco y una cola de ballena a la derecha. Los modelos no reconocidos también cuentan.
- **Texto.** El análisis usa los mensajes de usuario identificables de los siete clientes mencionados. Los filtros intentan excluir herramientas, instrucciones insertadas y agentes. Pueden pasar inadvertidos textos pegados y automatizaciones sin marcar. El informe privado conserva el carácter han más frecuente y la frase recurrente compuesta solo por caracteres han, junto con sus recuentos. Las frases abarcan 2–18 caracteres en mensajes de hasta 1,000 caracteres y se cuentan una vez por mensaje. Usa `--no-text` para omitir este análisis.
- **Tareas.** Se deducen del primer mensaje identificable de cada hilo principal de Codex. Las categorías describen la intención. Para determinar el esfuerzo de razonamiento y los modos de colaboración se necesitan marcas explícitas en los turnos principales. Las llamadas a herramientas y los subagentes identificados se cuentan por separado.
- **Mensajes nocturnos.** Se ordenan desde las 05:00 hasta las 04:59 de la mañana siguiente. En caso de empate, se elige la fecha más reciente. Solo cuentan los mensajes directos con marca de tiempo enviados en 2026. El informe muestra la fecha real y cuenta las fechas distintas del calendario con mensajes entre las 00:00 y las 04:59. El modelo de Codex solo aparece si coinciden los indicios del mismo turno. Si no hay mensajes que cumplan los criterios o se usa `--no-text`, se omite la página. Las marcas de tiempo de uso nunca sustituyen a los mensajes.
- **Trabajo en segundo plano.** Se muestra el último traspaso o inicio programado que se haya podido identificar. El analizador comprueba las marcas de hilo, origen y automatización. Excluye de las entradas directas las ejecuciones no interactivas de Codex exec, las ejecuciones sin interfaz y los subagentes. Algunas herramientas etiquetan las instrucciones entrantes como mensajes de usuario. El analizador empareja en memoria las instrucciones salientes de Codex con los mensajes recibidos. Para ello usa el cliente, los ID de sesión disponibles, el orden, un margen de diez minutos y la coincidencia de los argumentos en mensajes cortos o del texto completo normalizado en los largos. Cada coincidencia se usa una vez. Los ID de RPC por sí solos no bastan. Los traspasos breves, los registros incompletos y otros scripts pueden dificultar la detección. Un inicio registrado indica que el trabajo comenzó, sin garantizar que terminara.
- **Días de mayor uso.** Se suma el uso de un mismo modelo en distintas herramientas. Los promedios solo incluyen días activos. En caso de empate se elige el día o la hora más tempranos. Explora los cinco días de mayor uso o selecciona cualquier fecha activa en el mapa de calor para ver su puesto, los modelos y las herramientas. Los gráficos horarios requieren que la suma de las horas coincida con el total diario. Para indicar qué modelo lideró una hora se necesita cobertura completa de modelos durante esa hora. Los totales diarios exactos y las horas se conservan en el informe privado y el JSON completo. Los mapas de calor opcionales de las tarjetas muestran la actividad relativa.

## Coste estimado de la API en CNY

Ambos informes estiman los costes con la tarifa base estándar de las API, el catálogo sin conexión de [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) y el desglose de uso registrado. Las escrituras en caché usan la tarifa de corta duración. El informe de costes agrupa los importes por mes, día, modelo, herramienta y concepto. Todo el uso registrado cuenta para el total anual. El coste total solo incluye el uso para el que hay datos suficientes para calcular el precio. Los totales no indican las condiciones de cada solicitud, por lo que se excluyen las tarifas de contexto largo, por franja horaria y de procesamiento acelerado. No se suman los importes comunicados por las herramientas ni las suscripciones. Consulta tu factura para conocer el cargo real.

[tipo de cambio medio USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

La cifra principal solo incluye el uso con precio conocido. La calculadora del año completo parte de la tarifa media de ese uso, que puedes editar. En el consumo sin precio conocido, la proporción de modelos o de uso de caché puede ser distinta.

## Coste y hábitos

### Precios de lista para el mismo uso · Solo en este dispositivo

Compara los precios de lista en CNY por millón de tokens según tu distribución de entrada, lecturas y escrituras en caché y salida con precio conocido. Para las escrituras se usa la tarifa de corta duración predeterminada de cada proveedor. El precio no indica la calidad de las respuestas.

**Mis hábitos de uso** · Días de actividad · Modelos utilizados · Porcentaje de uso del modelo principal · Porcentaje de uso del día de mayor actividad

**Para la próxima vez** · Coloca los textos largos que reutilizas al principio y los requisitos que cambian al final. Compara la tasa de aciertos de caché la próxima vez. Prueba dos modelos con las mismas tareas de un mismo tipo. Aplica los mismos criterios de aceptación y anota los reintentos y el coste total.

### [Categorías y complejidad de las tareas](https://year.modelcost-ai.com/?lang=es#tasks)

Cada conversación principal de Codex se clasifica según tu primera solicitud del año en esa conversación. La complejidad se estima de antemano según la categoría de la tarea, la profundidad del análisis, los pasos, las verificaciones necesarias, la extensión y el código. Las reglas cubren mejor el chino y el inglés.

**Categoría de la tarea** · Programación · Redacción · Investigación · Datos · Matemáticas · Traducción · Planificación · Creación · Soporte · Operaciones · Consulta de información · Otras

**Complejidad de la solicitud inicial** · Baja · Media · Alta · Sin clasificar

El uso y los precios de tarifa agrupados por conversación solo incluyen registros vinculables a una conversación principal. El tema puede cambiar y las conversaciones con varios modelos pueden aparecer en más de una fila. Los mensajes de seguimiento y las peticiones de rehacer el trabajo dan pistas sobre tus necesidades.

**[Ejecución de tareas](https://year.modelcost-ai.com/?lang=es#execution)** · Mediana de la duración por turno · Llamadas a herramientas · Errores notificados por las herramientas · Turnos de subagentes · Cambios a este modelo

Los datos proceden de eventos de ejecución registrados por Codex. La duración puede incluir tiempos de espera. El fin de un turno no indica que la tarea haya superado las pruebas de aceptación. Los campos vacíos indican que faltan datos. Solo se cuentan tus mensajes de seguimiento en las conversaciones principales de Codex. Un mensaje puede tener varias intenciones. Pedir una verificación o confirmar algo no demuestra que la tarea haya superado las pruebas de aceptación.

### [Comparar tareas similares](https://year.modelcost-ai.com/?lang=es#business)

Modelo · Harness · Plan de suscripción

Solo se cambia una condición a la vez. Las opciones se ordenan de menor a mayor coste por tarea aceptada. El coste incluye los intentos fallidos, los abandonos y los reintentos. Para contar como éxito al primer intento, la tarea debe superar la revisión de aceptación en ese intento. Solo se comparan resultados registrados en el mismo grupo. Cambiar de opción no garantiza los mismos resultados.

- [Importar registros de aceptación de ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Revisar el uso y los costes por semana y por mes](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Genera informes semanales y mensuales y previsiones de uso a partir de un informe local de uso y costes. El archivo no se sube a ningún servidor.

### [Clasificación basada en tareas reales de la comunidad](https://year.modelcost-ai.com/?lang=es#community)

Cada opción debe reunir al menos 20 tareas de 5 fuentes o más, todas del mismo mes y tipo y con los mismos criterios de aceptación. Ninguna fuente puede aportar más del 35% de las tareas. Solo se muestran datos agregados y verificados de la comunidad. Aquí solo se muestran datos agregados públicos. Para saber en qué posición estás, selecciona «Compararme con otros».

**Compararme con otros** · Cuando se hayan clasificado al menos 20 solicitudes iniciales, puedes optar por enviar solo 3 cifras agregadas, que son el número de categorías, el porcentaje de solicitudes de alta complejidad y el tamaño de la muestra. No se envían los nombres de las categorías, las tareas concretas ni los chats. Solo se comparan las solicitudes iniciales cuya categoría y complejidad se hayan identificado.

### Coste por tarea aceptada · Opcional

[Importar registros de aceptación de ModelCost](../modelcost-outcomes.md) · `--outcomes`

Compara solo dentro del mismo grupo. El gasto total incluye fallos y reintentos y se divide entre las tareas aceptadas. Interpreta con cautela los resultados con menos de 10 tareas.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Cómo planteas las tareas

El resumen local abarca hasta 168 campos, incluidos los 12 básicos. El perfil de las primeras solicitudes muestra hasta 10 dimensiones según los datos disponibles. Se analiza tu primera consulta en cada sesión principal de Codex. Las categorías pueden solaparse. Los porcentajes solo incluyen registros con datos suficientes.

Aportas materiales o ejemplos · Indicas pasos o un orden · Defines criterios de aceptación · Delimitas los cambios · Pides confirmación previa o restringes acciones · Especificas el formato de entrega · Pides verificar las fuentes · Comparas opciones o valoras pros y contras · Pides varias rondas de revisión · Permites tomar decisiones de forma autónoma

[Indicadores calculados localmente](../../src/request-stats.py) · Exportar indicadores locales · `modelcost-local-2026.json`

### [Comparación anual de 2026](../../worker/peers.md) · Comparación anónima

Participar en la comparación anual de ModelCost es voluntario. Solo se suben las cifras agregadas que elijas abajo. La comparación es independiente de la clasificación anual pública. No se envían conversaciones, archivos, cuentas, costes exactos ni fechas.

- Obligatorio · Días de actividad · Modelos utilizados · Porcentaje de uso del modelo principal · Porcentaje de uso del día de mayor actividad
- Opcional · Aciertos de caché en la entrada · Tu precio medio + Porcentaje de tokens de salida + Uso con precio conocido (≥ 90%) · Defines criterios de aceptación (%) + Consultas iniciales analizadas (≥ 10)

**Compararme con otros → Vista previa de los datos → Confirmar la subida y comparar**

Cada indicador requiere al menos 10 registros de otros participantes. El precio medio solo se compara entre registros con precio conocido para al menos el 90 % del uso y un porcentaje de salida en el mismo intervalo. Cada porcentaje indica qué proporción de los demás registros tiene un valor inferior al tuyo. Se redondea al múltiplo de 10 puntos porcentuales más cercano. La muestra voluntaria no representa a todos los usuarios. Un valor más alto o más bajo no implica un resultado mejor ni peor.

Participa para ver tu posición en el grupo. Puedes actualizar o retirar tus datos desde este navegador. Si borras los datos del sitio, perderás las credenciales para gestionarlos.

Guardar archivo de comparación · `modelcost-compare-2026.json` · [Gestionar mi registro de comparación](https://year.modelcost-ai.com/?lang=es#peers)

## ModelCost y VBTI

Explora en la página de inicio una tarea ficticia con los datos sensibles ocultos para ver la diferencia entre compartir una tarea para comparar costes y llevar un diario privado. Abrir los ejemplos, cambiar de categoría y guardar un diario no envía ningún dato.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.es.md) 0.5.0 usa `task-features/1.3`. De sus 600 campos, 207 pueden usar pruebas disponibles en el momento de la solicitud. La herramienta independiente también procesa datos de ejecución, coste y aceptación. En cada conversación principal de Codex, Token Year filtra la primera solicitud identificable de 2026 y pasa a Python hasta 8,192 unidades de código UTF-16 de esa solicitud por una canalización local. Conserva los recuentos de coincidencias y casos evaluables de 12 características booleanas, los recuentos de conversaciones y truncamientos y los datos de versión. Las características pueden solaparse y no demuestran que la tarea haya tenido éxito. El informe sigue funcionando si falta Python o falla el análisis. `--no-text` omite este paso.

El subconjunto de `src/modelcost_stats/` con [licencia MIT](../../public/opencost.LICENSE.txt) se ejecuta localmente. La compilación del sitio excluye Python y las estadísticas personales. Para hacer comparaciones reales, elige tareas de alcance y criterios de aceptación similares y revisa en ModelCost las pruebas, los costes y las opciones para compartir datos.

Las [reglas locales de VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) usan los indicios disponibles sobre agentes, turnos, profundidad y herramientas. Para hacer la evaluación completa, visita [VBTI](https://modelcost-ai.com/vbti/test/?lang=es).

Para enviar comentarios privados, selecciona un día y revisa el diario antes de exportarlo. El diario contiene la fecha, la zona horaria y las métricas agregadas de actividad de Codex. Las categorías de tareas verificadas son opcionales y vienen desactivadas. Se excluyen las conversaciones, las rutas, las cuentas, los ID de sesión, los recuentos de tokens y los importes. Valida el JSON localmente con `journal-prepare` en el [cliente de ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.es.md#contribute). Envíalo por separado solo después de confirmar la vista previa y el alcance del almacenamiento. Este proceso es independiente de la clasificación.

## Comparte una tarjeta o participa en la clasificación

El HTML lleva incorporados los scripts y las imágenes y bloquea las solicitudes de datos por la red. Compartir es opcional.

**Tarjetas.** Abre las opciones para compartir desde la portada o la última parada. Elige el tren bajo la luna o uno de los 14 compañeros de IA. Si está disponible, se selecciona por defecto el compañero de tu modelo más usado. Elegir otro personaje no indica nada sobre tu uso. Las tarjetas muestran el total anual abreviado, los días activos y un código QR generado localmente que solo enlaza a la página de inicio de Token Year. Puedes optar por incluir un modelo o una familia reconocidos, las noches activas y un mapa de calor relativo. Revisa la vista previa y copia la imagen para pegarla en WeChat o guarda un PNG de 1200 × 1600. No se envía nada automáticamente. Los retratos tienen condiciones propias de uso no comercial que se detallan más abajo.

**Clasificación.** Ábrela desde la portada del informe. El informe solo pasa a la nueva ventana los datos agregados propuestos para que los revises. Si el navegador bloquea las ventanas emergentes, selecciona `token-year-2026.entry.json` en el sitio. El navegador lee el archivo localmente. Tu selección solo se envía a la API cuando la confirmas.

La selección predeterminada incluye el número exacto de tokens del año, tu modelo individual más usado y sus tokens, los días activos y los minutos registrados de los turnos principales de Codex. Los minutos incluyen las esperas y cuentan los turnos paralelos por separado. Solo aparecen nombres públicos de modelos o familias reconocibles. Desmarca el modelo y la actividad para compartir únicamente el total. Al actualizar se recuerdan tus preferencias. La clasificación excluye fechas, conversaciones, frases, precios, análisis de tareas y características de ModelCost.

La clasificación ordena las participaciones voluntarias por el total anual de tokens. De forma predeterminada, la clasificación muestra tu alias y el total anual exacto. El proveedor de alojamiento gestiona el tráfico de red y la aplicación no guarda direcciones IP. No se puede verificar si cada persona participa una sola vez ni si las cifras coinciden con la facturación. Usa el mismo navegador para actualizar o retirar tu entrada. Si borras los datos del sitio, puedes perder la credencial de gestión. Consulta la [guía de la clasificación](../../worker/README.md).

### [Mostrar GitHub en la clasificación](../../worker/identity.md) · Opcional

Por defecto, participas de forma anónima. Si confirmas, cualquiera podrá ver tu nombre de usuario de GitHub y tus datos en la clasificación. Puedes ocultarlos en cualquier momento.

Mostrar GitHub en la clasificación → Iniciar sesión en ModelCost → Volver a comprobar tras iniciar sesión → Confirmar la publicación de mi nombre de usuario de GitHub

**Ocultar GitHub** · Ocultar tu nombre de usuario conserva tu participación. Si actualizas los datos, vuelve a confirmar el nombre para que se muestre.

## Desarrollo

```sh
npm test
npm run dev
npm run build
```

Abre `http://127.0.0.1:4326/`. En desarrollo local, el SQL del Worker se ejecuta en memoria con SQLite y los datos se restablecen al reiniciar. `npm run demo` genera un ejemplo ficticio fijo. La compilación valida Cloudflare Build Output y empaqueta el sitio público y el Worker sin desplegarlos.

Para [alojar el sitio en tu propio servidor](../../worker/README.md), asigna a `reportHost` en `public/site.js` únicamente tu nombre de host y configura D1 y el espacio de nombres del límite de solicitudes en `cloudflare.config.ts`. Los valores predeterminados son `modelcost-token-year` para el Worker y `modelcost-year-2026` para D1. Aplica las migraciones desde `migrations/0001.sql` hasta `0009.sql` en orden y omite las ya aplicadas. Compila y después publica con `cf deploy --prebuilt`. Si cambias el nombre de host, también tendrás que volver a generar los informes y las tarjetas para compartir. Los archivos HTML y PNG existentes conservan el destino anterior.

## Créditos y licencias

El código y los paisajes originales generados con IA se distribuyen bajo la [licencia MIT](../../LICENSE). Los recursos de terceros conservan sus propias condiciones.

- Los retratos clásicos proceden de la [serie sobre IA de ZipZipPipe](https://www.pixiv.net/artworks/148186519) y su [continuación](https://www.pixiv.net/artworks/150718881). 上善无形 diseñó el personaje de la ballena y [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) creó el conejo de MiMo. Conserva los créditos y las fuentes. Solo se permite el uso no comercial. Consulta las [condiciones de los retratos](../../public/portraits.LICENSE.txt) para conocer los permisos individuales, los originales con transparencia, la eliminación de fondos y la conversión. La licencia MIT no cubre esta colección.
- Clasificación de VBTI e ilustraciones de personajes creadas por los [colaboradores de OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) bajo licencia [MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) aporta `dist/qrcode.js`, incluido como `public/qrcode.js` bajo licencia [MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) bajo licencia [MIT](../../public/icons.LICENSE.txt). Las marcas comerciales pertenecen a sus respectivos titulares.
