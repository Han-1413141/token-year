# Token Year · Español

<details>
<summary>🌐 Idiomas (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · **Español** · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Sitio web](https://year.modelcost-ai.com/?lang=es) · [Código fuente](https://github.com/Han-1413141/token-year) · [Guía completa · en](../../README.md) · [Licencia · MIT](../../LICENSE)

Token Year convierte el historial local de tus sesiones de IA en un informe interactivo de 2026.

Descubre tu día de mayor actividad, explora el consumo por hora y consulta qué modelos usaste más.

## Inicio rápido

Usa el equipo donde se guardan tus sesiones. Instala Git, Node.js 24 y npm. El análisis opcional de las primeras solicitudes requiere Python 3.11 o posterior.

Necesitas conexión a internet para instalar las dependencias. Después podrás generar el informe sin conexión y sin iniciar sesión.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Abre `my-year/token-year-2026.html` en Chrome o Edge. Selecciona un día en el mapa de calor para explorar la actividad por horas.

Para una segunda ejecución, elige otra carpeta de salida. Este ejemplo omite el análisis de mensajes, pero sigue leyendo los eventos de las sesiones para contar los tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Qué se contabiliza

Los totales incluyen el consumo registrado de entrada, salida y caché, también en segundo plano. Pueden faltar datos de archivos eliminados o de sesiones guardadas solo en la nube.

El coste estimado de la API puede diferir del importe facturado.

## Privacidad

Mantén privados el HTML y el JSON completo. Si decides participar en la clasificación, revisa y envía únicamente `my-year/token-year-2026.entry.json`.

## Instrucciones para un asistente de IA local

Usa un asistente que mantenga el contenido de los archivos y la salida de la terminal en tu equipo. Si no, ejecuta los comandos por tu cuenta.

```text
Sigue la guía de https://github.com/Han-1413141/token-year para generar en mi equipo el informe de Token Year de 2026.
Comprueba las dependencias, analiza sin conexión las sesiones locales compatibles y abre el HTML.
Resume el total de tokens, mi día de mayor actividad, el modelo más usado y las posibles lagunas en los datos.
No envíes mis datos a ningún sitio ni me inscribas en la clasificación.
```

## Proyecto relacionado

[ModelCost](https://modelcost-ai.com/?lang=es) · [Código fuente](https://github.com/Han-1413141/ModelCost)
