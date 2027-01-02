---
id: nightwatch
title: Nightwatch DevTools
description: "Añade la interfaz de depuración de DevTools a una suite de pruebas de Nightwatch sin cambiar las pruebas, y configura screencasts, captura BiDi y el modo trace."
---

Adaptador de Nightwatch para [WebdriverIO DevTools](https://github.com/webdriverio/devtools), para depurar pruebas de Nightwatch.js sin modificarlas: un panel en vivo y archivos de traza reproducibles con la captura de pantalla de cada paso, además del DOM, las solicitudes de red y la consola en navegadores, o el árbol de elementos en apps nativas de Appium.

Para averiguar por qué falla una prueba, en tu máquina o solo en CI, sigue [Depurar pruebas de Nightwatch](/docs/devtools/debug-nightwatch-tests). Esta página es la referencia de cada configuración y opción.

## Instalación {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Requiere Node.js 22.23.4+, 24.22.1+ o 26.15.1+ y Nightwatch 3 o posterior. Para Cucumber, `@cucumber/cucumber` debe estar instalado en tu proyecto; el adaptador usa tu copia en lugar de incluir una propia.

## Configuración {#setup}

### Nightwatch estándar (estilo mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Necesario para capturar las solicitudes de red
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Ejecuta tus pruebas como de costumbre: la interfaz de DevTools se abre automáticamente en una nueva ventana del navegador:

```bash
nightwatch
```

> No es necesario modificar tus archivos de prueba.

En el modo live, la ejecución permanece abierta después de que terminen tus pruebas para que puedas revisar los resultados. Cierra la ventana de DevTools para finalizarla, o pulsa Ctrl+C para salir y dejar la ventana abierta.

### Cucumber / BDD {#cucumber--bdd}

Importa `cucumberHooksPath` junto con la exportación principal y pásalo a la opción `require` de Cucumber. Esto registra los hooks de escenario `Before` / `After` y los hooks de paso `BeforeStep` / `AfterStep`, que replican el comportamiento de `beforeScenario` / `afterScenario` del servicio de WebdriverIO. Un hook `After` previo al cierre vuelca la traza de cada escenario mientras su sesión del navegador sigue activa.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- registra los hooks de Cucumber de DevTools
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Opciones de configuración {#configuration-options}

| Opción | Tipo | Predeterminado | Descripción |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Puerto del servidor backend de DevTools. Se incrementa automáticamente si ya está en uso. |
| `hostname` | `string` | `'localhost'` | Nombre de host al que se vincula el servidor backend. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Grabación de vídeo `.webm` por sesión, solo en modo live. En modo trace usa `filmstrip` / `video`. Consulta [Screencast](#screencast) más abajo. |
| `bidi` | `boolean` | `false` | Activa la captura WebDriver BiDi para la consola del navegador + excepciones JS + red. Requiere `webSocketUrl: true` en tus capabilities y un chromedriver compatible con BiDi. Cuando está conectado, la ruta de red basada en el registro de rendimiento de Chrome por comando se desactiva para que las solicitudes no se dupliquen. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` abre la interfaz de DevTools; `trace` la omite y escribe en su lugar un artefacto portable; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) escribe solo el manifiesto de artefactos, sin traza. Consulta [Modo trace](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Estructura del artefacto de traza. Solo se aplica cuando `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Una traza por sesión / archivo spec / prueba. `'test'` escribe cada una en `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Solo se aplica cuando `mode: 'trace'`. Consulta [Modo trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Advertencia:** la interfaz BDD `describe/it` se reduce a un único segmento con alcance de sesión (consulta [Segmentación por prueba](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Qué trazas conservar. Se combina con `traceGranularity: 'test'`. Solo se aplica cuando `mode: 'trace'`; configurarla fuera del modo trace registra una advertencia. **Advertencia:** solo `'retain-on-failure'` es fiable en Nightwatch. Las demás políticas que tienen en cuenta los reintentos se degradan a esta, porque `--retries` vuelve a ejecutar un testcase internamente sin volver a disparar los hooks por prueba del plugin. |
| `filmstrip` | `boolean` | `true` | Graba en la traza una tira de fotogramas de screencast densa y continua para una reproducción navegable en el reproductor de trazas, no solo un fotograma por acción. Ejecuta el grabador de screencast (modo de sondeo en Nightwatch) durante la sesión. El grabador por sondeo omite un ciclo mientras un comando o una captura por acción ocupa el driver (una vez que el fotograma más reciente tiene tres intervalos de antigüedad sondea igualmente, por lo que el mayor hueco es de unos tres intervalos más una captura de pantalla; nunca durante un clic, escritura o captura), y conserva la captura de pantalla de cada captura por acción como fotograma, de modo que sus sondeos no se ponen en cola delante de la prueba. Solo se aplica cuando `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Almacena las hojas de estilo y fuentes que usaron las páginas, para que el reproductor las reproduzca desde el archivo en lugar de desde el sitio; `'none'` no almacena nada. Las imágenes siempre se reproducen desde el sitio. Solo se aplica cuando `mode: 'trace'`. Consulta [Modo trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Captura de pantalla por prueba. Solo modo trace + `traceGranularity: 'test'`. **Solo se genera**: el PNG se escribe en el directorio de salida de la traza (y en el manifiesto cuando `emitArtifactsManifest: true`); no se adjunta en línea a Allure (consulta la nota más abajo). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Segmento de vídeo por prueba, conservado según la política indicada (p. ej. `'retain-on-failure'`). Solo modo trace + `traceGranularity: 'test'`. Un valor distinto de `off` inicia el propio grabador de screencast: **no** necesitas también `filmstrip` ni `screencast.enabled`. **Solo se genera**: el `.webm` se escribe en el directorio de salida de la traza (y en el manifiesto cuando `emitArtifactsManifest: true`); no se adjunta en línea a Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Escribe el manifiesto `devtools-artifacts-<sessionId>.json` (el índice genérico que consumen los reporters/CI para descubrir los artefactos generados) junto a la traza. **Opcional en Nightwatch**: no tiene una señal de Allure en vivo con la que detectarlo automáticamente, así que, a diferencia de WDIO/Selenium, nunca se activa automáticamente. Solo se aplica cuando `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Captura las aserciones como filas de acción de la traza: `node:assert` además de los `browser.assert`/`browser.verify` nativos, incluidos los matchers negados `.not.*`. Establece `false` para desactivarlo. |
| `recordOrder` | `boolean` | `false` | Registra el orden en que cada página vio sus respuestas `fetch`/XHR, temporizadores, fotogramas de animación y eventos de entrada, y dónde cayó cada comando en él (una llamada extra a la página por comando), y lo guarda con una prueba preservada y en los archivos de traza. La reproducción de red reproduce entonces en ese orden. Consulta [Registrar el orden de los eventos de la página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Sustituye el valor de los campos de contraseña por `••••` en la página reproducida, y oculta lo que se escribió en ellos y los valores de las cabeceras `Authorization`, `Proxy-Authorization`, `Cookie` y `Set-Cookie` en las filas de comandos, la red, la consola y la traza, tanto en modo live como en modo trace. `false` desactiva ambos ([consulta Enmascaramiento de contraseñas](/docs/devtools/dashboard#password-masking) y [Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Enmascara también el texto y el valor de cada elemento que coincida con estos selectores CSS, y todo lo que contenga, en la página reproducida. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores sustituidos por `••••` en todo lo que reciben el panel y la traza, además de las contraseñas escritas que oculta `maskInputs`: filas de comandos, consola, red, DOM, fuentes. `{ env: 'NAME' }` lee el valor de esa variable al inicio; un valor de menos de 4 caracteres se ignora con una advertencia ([consulta Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |

> **El adjunto en línea a Allure no es compatible con Nightwatch.** Su reporter oficial `nightwatch-allure` funciona a posteriori (sin API de adjunto en vivo), y `attachment()` de `allure-js-commons` no hace nada en una ejecución de Nightwatch. Por eso los artefactos `screenshot` / `video` se *generan* (archivos, más el manifiesto de artefactos cuando `emitArtifactsManifest: true`) en el directorio de salida de la traza, pero no se adjuntan a una prueba de Allure. La segmentación por prueba —y por tanto estos artefactos— tiene sentido para las interfaces de Cucumber y de objeto de exportaciones; la interfaz BDD `describe/it` se reduce a granularidad de sesión, así que la condición por prueba no tiene efecto allí.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Graba un vídeo `.webm` continuo de la sesión del navegador. Cada sesión de WebDriver obtiene su propia grabación: un `browser.end()` a mitad de la ejecución, o el cierre del navegador por escenario en Cucumber, finaliza el vídeo actual e inicia uno nuevo para la siguiente sesión. La última grabación se finaliza en el hook `after()` de Nightwatch, y cada grabación se puede elegir en el desplegable de la pestaña Screencast.

**Solo modo de sondeo.** Nightwatch no expone una vía de acceso estable a CDP como sí hacen WebdriverIO (`browser.getPuppeteer()`) y Selenium (`driver.createCDPConnection`), así que el screencast captura fotogramas solicitando una captura de pantalla de WebDriver a intervalos fijos. La solicitud va directamente por el transporte HTTP de WebDriver, sin pasar por la cola de comandos de Nightwatch, por lo que nunca espera detrás de los comandos de tu prueba. Funciona en todos los navegadores compatibles con Nightwatch.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Opción | Tipo | Predeterminado | Notas |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Interruptor principal. |
| `pollIntervalMs` | `number` | `200` | Intervalo entre capturas de pantalla (ms). Menor = vídeo más fluido, más viajes de ida y vuelta de WebDriver. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Formato de píxel por fotograma que se entrega al codificador ffmpeg antes del mux final a `.webm`. En modo de sondeo, las capturas de origen siempre se toman como PNG, así que esto **no** cambia la captura, solo el formato que recibe el codificador por fotograma. |
| `maxBufferFrames` | `number` | `2000` | Límite de fotogramas en memoria. Al superarlo, el búfer se reduce in situ, conservando el primer y el último fotograma. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Opciones exclusivas de CDP, ignoradas en modo de sondeo. Se incluyen por compatibilidad de forma con los adaptadores de WDIO/Selenium. |

**Requisitos previos:** `fluent-ffmpeg` (ya es una dependencia de ejecución del paquete) más el binario `ffmpeg` en el PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Sin ffmpeg, el grabador sigue funcionando, pero el paso de codificación registra una advertencia y omite la escritura del archivo.

**Salida:** `nightwatch-video-<sessionId>.webm` se escribe en una carpeta `test-results/` junto al archivo de prueba que se acaba de ejecutar, recurriendo al directorio de `nightwatch.conf.*` y, después, a `process.cwd()`. Los directorios bajo `node_modules/` se omiten, y si el directorio elegido no admite escritura, el archivo va al directorio temporal del sistema operativo. La ruta completa aparece en la línea de registro de Nightwatch `📹 Screencast video: <path>` y el vídeo también se transmite a la pestaña Screencast del panel.

Para la referencia completa de la función de screencast (compatibilidad con navegadores, rutas de salida en los tres adaptadores), consulta la [página de Screencast](/docs/devtools/wdio/screencast).

## Captura BiDi (opcional) {#bidi-capture-opt-in}

Activa la captura WebDriver BiDi para los mensajes de consola del navegador, las excepciones JS y las solicitudes de red. Equivale a la ruta que usa selenium-devtools: ambos adaptadores comparten la misma lógica de conexión en `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

También necesitas `webSocketUrl: true` en tus capabilities para que chromedriver exponga realmente el canal BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← enables BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Cuando BiDi está conectado, la ruta de captura de red basada en el registro de rendimiento de Chrome por comando se desactiva para que las solicitudes no aparezcan dos veces en el panel. Una llamada `fetch` / `XMLHttpRequest` que hace la página se muestra una sola vez: su fila de BiDi, con los tiempos y cabeceras del driver, también incluye los cuerpos de solicitud y respuesta que leyó el parche propio de la página, que BiDi no informa. El cuerpo de la solicitud de una llamada redirigida va en la fila con la que se envió y su cuerpo de respuesta en la fila de la página en la que terminó. La fila de una carga de página o envío de formulario también incluye el HTML con el que se respondió, leído del navegador mediante un recolector de datos de WebDriver BiDi. Si falta `webSocketUrl` o la versión de chromedriver no expone BiDi, la conexión registra una advertencia y el respaldo del registro de rendimiento sigue funcionando. El recolector inyectado también lista cada solicitud, a partir de dos fuentes propias de la página: una llamada `fetch` / `XMLHttpRequest` pasa por su parche e incluye método, cabeceras, estado y cuerpo, y cualquier otra carga proviene del búfer de Resource Timing de la página con sus tiempos y tamaño. En Chrome, el registro de rendimiento mejora después esas filas de Resource Timing in situ con cabeceras y estado; en Safari, o en cualquier sesión servida por Appium, se quedan tal como las vio la página, sin cabeceras ni cuerpos, y en Safari sin estado. Consulta [Registros de red](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Establece `webSocketUrl: true` incluso sin `bidi: true`.** Con ello, el adaptador registra su recolector de página al inicio del documento en cada página, de modo que el viaje en el tiempo del DOM se mantiene preciso entre navegaciones. Sin ello, el adaptador recurre a inyectar el recolector después de cada navegación, lo que puede perder los primeros momentos de una nueva página.

## Lecturas directas de WebDriver y grids remotos {#direct-webdriver-reads-and-remote-grids}

Algunas lecturas que hace el plugin van directamente al driver por el transporte HTTP de WebDriver en lugar de pasar por la cola de comandos de Nightwatch: los sondeos y vaciados del recolector de página, los sondeos de instantáneas y capturas de pantalla por acción, las capturas de pantalla del screencast y, en una sesión sin BiDi, el registro de rendimiento de Chrome. Un comando emitido a través de la cola mientras se ejecuta un comando de prueba pasaría a formar parte de ese comando y haría que su `await` regresara antes de terminar, así que estas lecturas nunca se unen a la cola y nunca interrumpen un comando de prueba.

Usan la conexión con la que está configurado el propio Nightwatch: https cuando `webdriver.ssl` está establecido, o cuando no lo está y el puerto es 443, y autenticación básica a partir de `webdriver.username` y `webdriver.access_key`. Por tanto, un grid remoto con https o detrás de credenciales no necesita configuración adicional para el plugin.

## Modo trace {#trace-mode}

Ruta de captura headless: no se abre ninguna ventana de la interfaz de DevTools. Al final de la sesión, el adaptador escribe un `trace-<sessionId>.zip` portable (o directorio) en una carpeta `test-results/` (junto al directorio de prueba / configuración resuelto), con la misma forma que el artefacto de traza de WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // optional; default 'zip'
})
```

### Granularidad y Cucumber {#granularity-and-cucumber}

`traceGranularity` elige qué abarca un artefacto: `'session'` (predeterminado), `'spec'` o `'test'`.

Nightwatch cierra el navegador después de cada escenario de Cucumber. Una traza `'session'` abarca todo eso: un zip para toda la ejecución, con cada escenario anidado bajo su feature. `'test'` escribe un zip por escenario en su propia carpeta, que es lo recomendado para Cucumber: artefactos más pequeños, y la granularidad en la que se basa la retención de `tracePolicy`.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // una traza por escenario de Cucumber
})
```

En la interfaz BDD `describe/it`, `'test'` se reduce a un único segmento con alcance de sesión: Nightwatch ejecuta cada `it()` internamente y dispara el hook por prueba del plugin solo una vez por módulo. El árbol de acciones sigue mostrando cada `it` como su propio grupo.

En el modo trace se omiten la vinculación del puerto del backend y la ventana de la interfaz, y `screencast.enabled` se ignora (se registra una advertencia cuando nada más necesita el grabador). En su lugar, el modo trace graba por defecto el `filmstrip` denso, y los campos de ajuste del screencast (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) siguen aplicándose a ese grabador. Para la referencia completa de la función (contenido del artefacto, visor, pruebas móviles, cuándo elegir `zip` o `ndjson-directory`), consulta la [página de Modo trace](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` en una ejecución en modo trace mide el tiempo de cada captura por acción. Cuando se escribe la traza, la ejecución imprime una tabla por sondeo en stderr y añade los registros sin procesar a `capture-timing-<pid>.ndjson` junto a la traza. Solo mide; consulta [Medir el coste de captura](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch comparte el mismo pipeline de trazas que los adaptadores de WebdriverIO y Selenium, así que la forma del artefacto es idéntica sea cual sea el adaptador que lo generó. Una traza de Nightwatch incluye la captura completa por acción —una captura de pantalla, la instantánea del árbol de accesibilidad con sangría por profundidad, la lista de elementos interactuables y la transcripción en Markdown—, por lo que se abre en el reproductor `show-trace` con viaje en el tiempo del DOM/instantánea, las pestañas **A11y**, **Transcript** y **Errors** (fallos con salto al código fuente), la superposición de elementos para seleccionar localizadores y (para Cucumber) el anidamiento **Feature → Scenario**. Los pasos se registran en el panel en vivo, pero aún no se anidan como grupos propios en la traza. Los localizadores copiados prefieren CSS simple, que Nightwatch lee por defecto; solo cuando no existe un selector CSS único el reproductor te da XPath, acompañado de `useXpath()` / `locateStrategy: 'xpath'`.

Abre una traza con el binario `show-trace`, incluido en `@wdio/nightwatch-devtools` (sin dependencias adicionales):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # in a project that installs the adapter
npx show-trace test-results/                        # a folder of per-test zips, listed by test
pnpm show-trace test-results/trace-<sessionId>.zip  # from the devtools monorepo
```

Consulta la página [Trace Player](/docs/devtools/trace-player) para ver el recorrido completo y los atajos de teclado.

Para abrir una traza sin instalar nada, o para compartir un enlace a una, usa el [reproductor alojado](/docs/devtools/trace-player#hosted-player) en [trace.webdriver.io](https://trace.webdriver.io): analiza el zip en la pestaña de tu navegador y no sube nada, abre un zip desde una URL con `?trace=<url>`, y un [enlace](/docs/devtools/trace-player#links) puede indicar la acción y la pestaña en las que abrirse.

### Segmentación por prueba y la advertencia de BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Las opciones por prueba —`traceGranularity: 'test'`, y las opciones `tracePolicy`, `screenshot` y `video` que se combinan con ella— necesitan un hook por prueba para cortar el segmento de cada prueba. La interfaz de **objeto de exportaciones (estilo mocha)** y **Cucumber** (hooks por escenario) exponen uno, así que obtienen una segmentación por prueba real. La interfaz **BDD `describe/it`** es la excepción: Nightwatch ejecuta cada `it()` internamente y dispara el hook por prueba del plugin solo una vez por módulo, así que `traceGranularity: 'test'` se reduce a un único segmento **con alcance de sesión** asociado a la primera prueba. El manifiesto de artefactos sigue listando cada testcase con su estado correcto; solo se reduce la asociación de segmentos/artefactos por prueba. Las trazas con granularidad de sesión y de spec no se ven afectadas.

## Ejemplos {#examples}

Los ejemplos funcionales se encuentran en el directorio `examples/` de nivel superior del repositorio. Compila el workspace una vez (`pnpm install && pnpm build`) y luego ejecuta desde la raíz del repositorio:

| Directorio | Runner | Comando |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (modo trace por defecto; `DEVTOOLS_MODE=live` para la interfaz) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` añade `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (app Reloj de Android; Ajustes de iOS con `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Móvil (Appium) {#mobile-appium}

Las sesiones de Appium se capturan en modo live y en modo trace. Declara Appium bajo `selenium` con `use_appium: true`, `start_process: false` y `default_path_prefix: ''`. Para una app nativa establece `browserName: null`; de lo contrario, Nightwatch rellena Firefox y el adaptador trata la sesión como si tuviera una página web. Deja `bidi` desactivado, ya que Appium no ofrece BiDi. La red de una app nativa se captura cuando `desiredCapabilities` establece `'appium:intercept': true` y Appium ejecuta el plugin appium-interceptor; consulta [Red de apps nativas](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Las sesiones nativas registran comandos, capturas de pantalla y datos de elementos a partir del árbol XML de la plataforma, sin DOM: en modo trace, la lista de elementos y el árbol de accesibilidad de cada acción se construyen a partir del código fuente de la página de la app, leído junto a su captura de pantalla, lo que en iOS supone la mayor parte del coste de la captura. El webview de una app híbrida se captura como si siguiera siendo nativo. Pruébalo con `pnpm demo:nightwatch:mobile`, ejecutado desde la raíz de una copia compilada del repositorio de devtools (pasos de configuración en [Ejecutar un ejemplo](/docs/devtools/mobile#running-an-example)). Consulta la [página de Pruebas móviles](/docs/devtools/mobile) para la referencia móvil completa.

## Funcionalidades {#features}

El adaptador de Nightwatch ofrece la misma experiencia de interfaz de DevTools que WebdriverIO. Cada funcionalidad de abajo se captura automáticamente con la configuración base `globals: nightwatchDevtools({ port: 3000 })`, sin configuración por funcionalidad (los registros de red necesitan además `'goog:loggingPrefs': { performance: 'ALL' }`, como se muestra en [Configuración](#setup)). Los enlaces llevan a la referencia completa de cada funcionalidad.

- **[Reejecución interactiva de pruebas y visualización](/docs/devtools/wdio/interactive-test-rerunning)** - Vistas previas del navegador en vivo, capturas de pantalla por comando y reejecución de pruebas/suites con un clic
- **[Preservar y reejecutar (Comparar)](/docs/devtools/wdio/preserve-and-rerun)** - Toma una instantánea de una prueba fallida, vuelve a ejecutarla y compara las dos ejecuciones lado a lado. Las reejecuciones de Nightwatch relanzan tu configuración con `DEVTOOLS_RERUN_LABEL` establecido y filtran hasta esa prueba; necesitan un `nightwatch.conf.*` localizable, sin el cual el plugin emite una advertencia y la reejecución no está disponible
- **[Compatibilidad con múltiples frameworks](/docs/devtools/wdio/multi-framework-support)** - Runners estándar (estilo mocha) y Cucumber/BDD
- **[Registros de consola](/docs/devtools/wdio/console-logs)** - Captura e inspecciona la salida de la consola del navegador (en tiempo real con `bidi: true`)
- **[Registros de red](/docs/devtools/wdio/network-logs)** - Supervisa llamadas a API y actividad de red
- **[Metadatos](/docs/devtools/wdio/metadata)** - Capabilities de la sesión, entorno y tiempos por sesión del navegador
- **[TestLens](/docs/devtools/wdio/testlens)** - Salta desde cualquier comando a la línea de código fuente que lo originó
- **[Screencast de sesión](/docs/devtools/wdio/screencast)** - Grabación `.webm` continua de la sesión del navegador
- **[Modo trace](/docs/devtools/wdio/trace-mode)** - Captura headless que genera un `trace.zip` portable (sin ventana de interfaz)

Screencast es la única funcionalidad con opciones propias (lista completa en [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Limitaciones {#limitations}

Nightwatch no ofrece la misma profundidad de hooks de framework que WebdriverIO, por lo que hay algunas diferencias respecto al servicio DevTools de WDIO:

| Limitación | Detalle |
|-----------|--------|
| Sin hooks de comando nativos | Nightwatch no tiene hooks `beforeCommand` / `afterCommand`. En su lugar, los comandos se interceptan mediante un envoltorio proxy del navegador. |
| Contexto de prueba limitado | `browser.currentTest` proporciona menos metadatos que el contexto del runner de WDIO; los nombres de las pruebas y las rutas de archivo requieren heurísticas adicionales. |
| Anidamiento de suites plano | Nightwatch no admite de forma nativa bloques `describe` con varios niveles de anidamiento; el plugin informa un máximo de dos niveles. |
| Disponibilidad diferida de resultados | Los resultados de las pruebas solo se finalizan en `afterEach`, no están disponibles a mitad de la prueba. |
| Screencast solo en modo de sondeo | A diferencia de WDIO (push de CDP mediante `browser.getPuppeteer()`) y Selenium (push de CDP mediante `driver.createCDPConnection`), Nightwatch carece de una vía de acceso estable a CDP, así que los fotogramas se capturan sondeando el endpoint de capturas de pantalla de WebDriver. Funciona en todos los navegadores compatibles con Nightwatch; pequeño coste por fotograma proporcional al intervalo de sondeo. |
| Segmentación de trazas por prueba (BDD `describe/it`) | La interfaz BDD dispara el hook por prueba del plugin una vez por módulo, así que `traceGranularity: 'test'` se reduce a un único segmento con alcance de sesión. Las interfaces de objeto de exportaciones (estilo mocha) y Cucumber obtienen una segmentación por prueba real. Consulta [Segmentación por prueba](#per-test-slicing--the-bdd-describeit-caveat). |
| Retención según reintentos | Solo `tracePolicy: 'retain-on-failure'` es fiable; las demás políticas que tienen en cuenta los reintentos se degradan a esta. |
| Las esperas de elementos no muestran sondeos | Una espera `waitForElement*` es una sola fila sin nada anidado: Nightwatch sondea el elemento a través de su propio transporte, que el plugin no ve. Una fila `waitUntil` anida los comandos que emitió su condición. Consulta [Esperas](/docs/devtools/wdio/trace-mode#waits). |
| Una espera que nunca se ejecutó es una fila fallida | Nightwatch pone en cola todos los comandos de antemano, así que una espera en cola detrás de un `assert` que falla nunca se ejecuta. Su fila se cierra al final de la prueba como fallida, "did not run", en lugar de dejarla pareciendo que pasó. |
| Artefactos de traza que solo se generan | Los archivos `screenshot` / `video` por prueba se escriben en el directorio de salida de la traza (y en el manifiesto cuando `emitArtifactsManifest: true`), pero no se adjuntan en línea a Allure: Nightwatch no tiene una API de adjunto de Allure en vivo. |

La paridad general de funcionalidades con el servicio DevTools de WebdriverIO es de aproximadamente **80-90%**.