---
id: reference
title: Referencia de configuración
description: "Consulta todas las opciones de DevTools para el modo en vivo y el modo de traza en los adaptadores de WebdriverIO, Selenium y Nightwatch, con sus valores predeterminados."
---

Todas las opciones de DevTools de un vistazo, en los tres adaptadores. Las opciones compartidas tienen los mismos **nombres, tipos y valores predeterminados** en todos los adaptadores; cuando el comportamiento o la disponibilidad difieren, se indica, y las opciones exclusivas de un adaptador se enumeran por separado. El adaptador de Python no acepta un objeto de opciones; consulta las pestañas de Python en la página de [Selenium](/docs/devtools/selenium#configuration-options). Para la explicación completa de cada opción de traza, consulta la sección enlazada en la página de [Modo de traza](/docs/devtools/wdio/trace-mode).

Pasa las opciones de la forma en que cada adaptador las recibe:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Opciones de modo y del modo en vivo {#mode--live-mode-options}

| Opción | Tipo / valores | Predeterminado | Notas |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` abre el panel de la interfaz de DevTools; `'trace'` lo omite y escribe un artefacto portable; `'telemetry'` escribe solo el manifiesto de artefactos, para el envío a OpenTelemetry. Los modos son mutuamente excluyentes. |
| `port` | `number` | `3000` (se usa un puerto libre si está ocupado) | Puerto al que se vincula la interfaz / el backend de DevTools. Solo en modo en vivo. |
| `hostname` | `string` | `'localhost'` | Nombre de host al que se vincula el servidor. Solo en modo en vivo. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Vídeo continuo de la sesión (`.webm`). Solo en modo en vivo; para el modo de traza usa `video`. Incluye `maxBufferFrames` (predeterminado `2000`), el límite de fotogramas retenidos en memoria. Consulta [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities usadas para abrir la ventana de la interfaz de DevTools. WebdriverIO, solo en modo en vivo. |
| `warmReruns` | `boolean` | `true` | Ejecuta las reejecuciones del panel en una sesión de navegador que se mantiene abierta para cada archivo de spec. WebdriverIO, solo en modo en vivo: Mocha y Jasmine con una sola capability en el runner local. Consulta [Reejecución interactiva de pruebas](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Registra el orden en que cada página recibió sus respuestas `fetch`/XHR, temporizadores, fotogramas de animación y eventos de entrada, y dónde cayó cada comando de prueba dentro de ese orden (una llamada adicional a la página por comando), guardado con una prueba preservada y en los archivos de traza. La reproducción de red reproduce entonces en ese orden. El adaptador de Python la recibe como `record_order`. [Registrar el orden de los eventos de la página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Opciones de enmascaramiento {#masking-options}

Se aplican tanto en modo en vivo como en modo de traza. Consulta [Enmascaramiento de contraseñas](/docs/devtools/dashboard#password-masking) para saber qué está cubierto y qué no.

| Opción | Tipo / valores | Predeterminado | Notas |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Reemplaza el valor de los campos de contraseña por `••••` en la página reproducida, y oculta lo que se escribió en ellos y los valores de las cabeceras `Authorization`, `Proxy-Authorization`, `Cookie` y `Set-Cookie` en las filas de comandos, la red, la consola y la traza, tanto en modo en vivo como en modo de traza. `false` desactiva ambas cosas ([consulta Enmascaramiento de contraseñas](/docs/devtools/dashboard#password-masking) y [Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Enmascara también el texto, el valor y los atributos con texto de cada elemento que coincida con estos selectores CSS, y todo lo que contenga, en la página reproducida. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores reemplazados por `••••` en todo lo que reciben el panel y la traza, además de las contraseñas escritas que oculta `maskInputs`: filas de comandos, consola, red, DOM, fuentes. `{ env: 'NAME' }` lee el valor de esa variable al inicio; un valor de menos de 4 caracteres se ignora con una advertencia ([consulta Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |

## Opciones del modo de traza {#trace-mode-options}

Solo se aplican cuando `mode: 'trace'`.

| Opción | Tipo / valores | Predeterminado | Detalles |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Un único archivo comprimido frente a un directorio sin comprimir. [Formato de salida](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Una traza por sesión / archivo de spec / prueba. `'test'` es necesario para la captura de pantalla/vídeo por prueba y el adjunto en línea en Allure. [Granularidad de la traza](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Qué trazas conservar. Se combina con `traceGranularity: 'test'`. [Retención](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Screencast denso y continuo en la traza para un desplazamiento fluido; `false` registra un fotograma por acción. Se reduce al exportar a fotogramas separados al menos 100 ms, unos 600 como máximo. Sin CDP, el grabador sondea una captura de pantalla y omite un ciclo mientras el driver está ocupado. [Filmstrip denso](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Almacena las hojas de estilo y fuentes que usaron las páginas, para que la reproducción no las cargue desde el sitio; las imágenes siempre se cargan desde él. Limitado a 1 MiB por recurso y 8 MiB por archivo. [Hojas de estilo y fuentes](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Captura de pantalla por prueba (requiere `traceGranularity: 'test'`). Se adjunta en línea a Allure en WebdriverIO y Selenium; en Nightwatch solo se genera. [Captura de pantalla y vídeo por prueba](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Fragmento de vídeo por prueba (requiere `traceGranularity: 'test'`; la codificación requiere `ffmpeg` en el `PATH`). Se adjunta en línea a Allure en WebdriverIO y Selenium; en Nightwatch solo se genera. [Captura de pantalla y vídeo por prueba](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Escribe `devtools-artifacts-<sessionId>.json`. Se activa automáticamente cuando se detecta un reporter de Allure (opcional en Nightwatch). El modo de telemetría siempre lo escribe; en WebdriverIO, `otel` lo fuerza. [Manifiesto de artefactos](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Captura `node:assert` (y los matchers `expect` del framework cuando se admiten) como acciones de la traza. [Aserciones](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Exclusivas de WebdriverIO {#webdriverio-only}

| Opción | Tipo / valores | Predeterminado | Notas |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modos de traza y telemetría; se ignora con una advertencia en modo en vivo. Fuerza el manifiesto de artefactos. Envía los manifiestos de la ejecución a OpenTelemetry al final de la ejecución, mediante la dependencia peer opcional `@wdio/opentelemetry`. `pushTimeoutMs` (predeterminado `30000`) limita la espera. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Exclusivas de Selenium (JavaScript) {#selenium-only-javascript}

| Opción | Tipo / valores | Predeterminado | Notas |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Abre la ventana del panel automáticamente. Establécelo en `false` para CI. |
| `headless` | `boolean` | `false` | Ejecuta el navegador de pruebas en modo headless (`--headless=old`). La ventana del panel no se ve afectada. |
| `rerunCommand` | `string` | auto | Plantilla de comando para la reejecución de una prueba; se sustituye `{{testName}}`. Si se omite, se deriva del argv del runner. |

## Exclusivas de Nightwatch {#nightwatch-only}

| Opción | Tipo / valores | Predeterminado | Notas |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Activa la captura mediante WebDriver BiDi (consola + excepciones de JS + red). Requiere `webSocketUrl: true` en las capabilities. En WebdriverIO y Selenium, BiDi se conecta automáticamente. Consulta [Nightwatch → Captura BiDi](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Diferencias entre adaptadores {#per-adapter-differences}

Algunas capacidades de traza se degradan en ciertos adaptadores; consulta la [matriz de compatibilidad entre frameworks](/docs/devtools/cross-framework) para ver el panorama completo. Las más destacadas:

- **Retención según reintentos en Nightwatch**: solo `retain-on-failure` es fiable; los demás valores de `tracePolicy` se degradan a este.
- **`describe/it` de BDD en Nightwatch**: `traceGranularity: 'test'` se reduce a un único fragmento con ámbito de sesión.
- **Adjunto en Allure en Nightwatch**: `screenshot`/`video` por prueba solo se generan (archivos + manifiesto), no se adjuntan en línea.