---
id: trace-mode
title: Modo de traza
description: "Captura artefactos de traza sin interfaz con el modo de traza de DevTools y configura el formato, la granularidad, la retención, las capturas de pantalla, el vídeo y las aserciones."
---

Ruta de captura sin interfaz: no se abre ninguna ventana de la interfaz de DevTools. Al final de la sesión, el adaptador escribe los artefactos de traza en una carpeta `test-results/`. En WebdriverIO, esa carpeta está dentro de `outputDir` (o `rootDir`). En Selenium y Nightwatch, está junto al archivo de prueba; si no es posible, se usa el directorio de configuración y, en último lugar, el directorio actual. Con granularidad `session` / `spec` se genera un `trace-<sessionId>.zip` (o un directorio `trace-<sessionId>/`). Con granularidad `test`, cada prueba obtiene su propia subcarpeta (consulta [Granularidad de la traza](#trace-granularity--tracegranularity)). El artefacto es portátil e incluye todo lo necesario para la reproducción sin conexión, la comparación por agentes de IA o cualquier consumidor que prefiera un archivo a una interfaz en vivo.

El modo de traza es **mutuamente excluyente con el modo en vivo**. Elige uno por sesión: las personas que depuran de forma interactiva quieren el modo en vivo; los agentes que comparan ejecuciones o los bots de CI que recopilan artefactos quieren el modo de traza.

## Habilitar {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // opcional; 'zip' (predeterminado) | 'ndjson-directory'
    }
  ]
]
```

El modo de traza necesita WebDriver BiDi (Chrome 114+, Firefox 130+), que WebdriverIO habilita automáticamente.

Cuando un worker termina, el servicio de WebdriverIO imprime la ruta de cada traza que conservó, sea cual sea el `logLevel`:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

Una traza descartada por una [`tracePolicy`](#retention--tracepolicy) no se escribe ni se imprime.

Para probarlo, ejecuta el ejemplo de mocha en modo de traza con `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`. Para la retención por prueba, añade `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure`. La configuración es [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium y Nightwatch incluyen el mismo pipeline de trazas. Consulta las páginas de sus adaptadores para la sintaxis de habilitación específica de cada framework: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Qué contiene el artefacto {#whats-inside-the-artifact}

| Archivo | Contenido |
|---|---|
| `trace.trace` | `context-options` en NDJSON + eventos de acción `before` / `after`; una línea por registro. También incluye un evento `frame-snapshot` por acción para los visores que renderizan una página por acción. Esa página contiene la captura de pantalla de la acción, que su `resourceOverrides` asigna al archivo en `resources/` en lugar de almacenar la imagen una segunda vez |
| `trace.network` | Entradas de red estilo HAR, una por línea. Una entrada leída del búfer de Resource Timing de la página (sin BiDi, p. ej. Safari o Appium) lleva `_source: "resource-timing"` y `_resourceType` |
| `trace.mutations` | Flujo NDJSON de mutaciones del DOM que sustenta el viaje en el tiempo del DOM; se omite cuando no se capturó nada |
| `transcript.md` | Resumen en Markdown legible por humanos/LLM con tiempos, selectores y anotaciones de valores |
| `resources/page@<id>-<ts>.png` (o `.jpeg`) | Captura de pantalla tomada en cada acción visible para el usuario, nombrada según su formato de imagen real |
| `resources/page@<id>-<ts>-elements.json` | Lista plana de elementos interactuables en esa acción |
| `resources/page@<id>-<ts>-snapshot.txt` | Instantánea del árbol de accesibilidad con sangría por profundidad (apta para IA) |
| `resources/<sha1>.png` (o `.jpeg`) | Fotogramas densos de la tira de película, direccionados por contenido y nombrados según su formato de imagen real |
| `resources/src@<sha1>.txt` | Código fuente de la prueba capturado para la pestaña Source |
| `resources/<sha1>` | Cuerpos de respuestas de red, y las hojas de estilo y fuentes que usaron las páginas (consulta [`traceResources`](#stylesheets-and-fonts-traceresources)), direccionados por contenido |
| `page-resources.ndjson` | Índice de las hojas de estilo y fuentes almacenadas, una línea por URL; se omite cuando no se almacenó nada |

### Qué cuenta como una "acción" {#what-counts-as-an-action}

Los comandos se filtran a través de una lista de permitidos antes de producir entradas de traza. Algunos ejemplos que terminan en la traza:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

Se excluyen deliberadamente la resolución de localizadores (`$`, `$$`, `findElement(s)`), el sondeo de `executeScript` de Selenium y el `clearValue` que `setValue` lanza internamente. No representan una intención visible para el usuario y añadirían ruido a la línea de tiempo.

Sí aparecen las esperas explícitas (`waitFor*`, `waitUntil`, `waitForElement*` de Nightwatch, `driver.wait` de Selenium, `WebDriverWait` de Python; consulta [Esperas](#waits)). También aparecen las lecturas de elementos (`getText`, `isDisplayed`, …), las lecturas de página como `getTitle` y `execute`.

La lista de permitidos es `ACTION_MAP` en [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Qué acciones capturan la página {#which-actions-capture-the-page}

Una fila de acción en modo de traza lleva una captura de la página: una captura de pantalla, el árbol de accesibilidad y la lista de elementos, además del código fuente de la página en una app nativa. Cada captura cuesta lecturas de la página a través del driver, así que cada adaptador solo captura en los comandos que pueden cambiar la página.

Las lecturas, las esperas (`getText`, `isDisplayed`, `waitForDisplayed`, …) y las aserciones no capturan nada. Sus filas siguen apareciendo en la traza y muestran la captura del último comando que tomó una.

El primer comando trazado de cada prueba se captura aunque sea una lectura, para que una prueba que empieza leyendo tenga un fotograma que mostrar. En la interfaz `describe`/`it` de Nightwatch, esto se aplica al primer comando de cada módulo.

Selenium, Nightwatch y Python capturan todos los demás comandos, incluidos los que pueden navegar sin estar en la lista de permitidos (`executeScript`, `actions`, `submitForm` de Nightwatch). Además, toman una captura más al final de una prueba cuando hay lecturas después de su última captura. Así, las lecturas posteriores a un clic que navega muestran la página a la que llevó el clic.

### Esperas {#waits}

Una espera que escribió la prueba es una sola fila, con el nombre de lo que esperaba:

- `Element.waitForExist` con su selector, para una espera sobre un localizador de elemento.
- `Element.waitForDisplayed`, para una espera sobre la visibilidad de un elemento.
- `Browser.waitForFunction`, para una espera sobre cualquier otra condición.

La fila aparece en cuanto empieza la espera y se actualiza cuando termina. Así, el panel en vivo muestra una espera larga como en ejecución en lugar de listarla solo cuando ha terminado. Una espera que agota el tiempo es una fila fallida que lleva el tiempo de espera, en la lista Actions, en la pestaña Errors y en la traza.

Los comandos que emitió la condición de la espera se anidan bajo su fila, con una fila por llamada distinta en lugar de una por sondeo. Esto ocurre tanto en el panel en vivo como en el reproductor de trazas.

- Las filas anidadas están contraídas por defecto y se abren solas cuando la espera falló o contiene la fila seleccionada.
- El chevrón junto a una espera es un botón propio, así que el teclado lo alcanza: `Enter` o `Space` lo expanden o contraen, mientras que `Enter` sobre la fila sigue seleccionando la espera.
- Una espera iniciada dentro de la condición de otra espera se anida bajo esa espera.

Un comando bajo una espera que falló antes de que la espera se cumpliera es un sondeo que la espera reintentó, no un fallo. Por ejemplo, un `getText` sobre un elemento que aparece un momento después. Ese comando:

- Se muestra en estado neutro, con su error en un tooltip.
- No abre la espera.
- Queda fuera de la pestaña Errors, de los fallos copiados y de los errores de la traza.

Bajo una espera que agotó el tiempo, esos mismos comandos conservan sus errores, ya que el último sondeo es lo que explica el tiempo agotado.

Lo que muestra cada adaptador:

| Adaptador | Esperas | Anidado bajo la espera |
|---|---|---|
| WebdriverIO | `waitUntil` y la familia `waitFor*` | Los comandos que emitió una condición `waitUntil`, y los sondeos de una espera de elemento (como `isExisting`). |
| Nightwatch | `waitUntil` y la familia `waitForElement*` | Los comandos que emitió una condición `waitUntil`. Una fila `waitForElement*` no tiene hijos: Nightwatch sondea el elemento a través de su propio transporte, que el plugin no ve. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` es `waitForElementLocated` (`Element.waitForExist`) sobre su localizador, `until.elementIsVisible` es `waitForElementVisible` (`Element.waitForDisplayed`), y cualquier otra condición es `wait` (`Browser.waitForFunction`), etiquetada con la descripción de la condición. | Los comandos que emitió la condición. Los sondeos `findElement(s)` de una espera de elemento se anidan en el panel en vivo, pero quedan fuera de la traza, como cualquier búsqueda de localizador. |
| Selenium (Python) | `WebDriverWait(...).until(...)` y `until_not(...)`. `EC.presence_of_element_located` es `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` es `waitForElementVisible` (`Element.waitForDisplayed`), y cualquier otra condición, incluido todo `until_not`, es `wait` (`Browser.waitForFunction`), etiquetada con la condición (una condición de `expected_conditions` por su nombre y argumentos). | Igual que en JavaScript. |

## Formato de salida — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // predeterminado: 'zip'
}
```

- **`zip`** (predeterminado): un único archivo comprimido en `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`**: los mismos archivos descomprimidos en `test-results/trace-<sessionId>/`. Ahorra un paso de descompresión a los consumidores automatizados o agénticos que quieren hacer grep o procesar el NDJSON en streaming directamente.

El `zip` se abre en el [reproductor `show-trace`](/docs/devtools/trace-player) propio o en el [reproductor alojado](/docs/devtools/trace-player#hosted-player) en trace.webdriver.io. Una traza `ndjson-directory` se abre en otros visores de trazas compatibles; también puedes comprimirla primero para abrirla en `show-trace`.

## Granularidad de la traza — `traceGranularity` {#trace-granularity--tracegranularity}

Cuántos artefactos de traza produce una ejecución:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // predeterminado: 'session'
}
```

| Valor | Salida |
|---|---|
| `session` (predeterminado) | Una traza por worker/sesión: `test-results/trace-<sessionId>.zip`. |
| `spec` | Una traza por archivo spec, en `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Más pequeña y fácil de navegar. |
| `test` | Una traza **por prueba**, cada una en su propia carpeta: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

Con granularidad `test`, el nombre de la carpeta se construye a partir de:

- el nombre base del spec,
- un slug del título de la prueba,
- el navegador,
- y un sufijo `-retry<N>` en los intentos reintentados.

Por ejemplo, `test-results/login_e2e-logs-in-chrome/trace.zip`, con un primer reintento en `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Las trazas por prueba son las más fáciles de navegar y combinan mejor con una política de retención, de modo que solo se escriban las trazas que te interesan.

Abre toda la ejecución de una vez con `npx show-trace test-results/`. El reproductor lista cada prueba con su resultado, con los fallos primero (consulta [Abrir una ejecución completa](/docs/devtools/trace-player#opening-a-whole-run)).

## Retención — `tracePolicy` {#retention--tracepolicy}

Por defecto se conservan todas las trazas (`'on'`). Para conservar solo las interesantes, lo ideal es combinarla con `traceGranularity: 'test'`:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // predeterminado: 'on'
}
```

| Política | Conserva la traza cuando… |
|---|---|
| `'on'` (predeterminado) | Siempre: se escriben todas las trazas. |
| `'retain-on-failure'` | El intento **final** de la prueba falló. Una secuencia de reintentos que falla y luego pasa termina como `passed`, así que *no* se conserva: no retienes de más una prueba inestable que acabó en verde. |
| `'retain-on-first-failure'` | El **intento 0** falló, independientemente de si un reintento posterior pasó. |
| `'on-first-retry'` | La prueba se reintentó al menos una vez (existe un intento 1). |
| `'on-all-retries'` | Existe algún intento reintentado (intento ≥ 1). |
| `'retain-on-failure-and-retries'` | El intento final falló **o** la prueba se reintentó. |

Un fragmento no retenido se descarta y nunca se escribe en disco.

Las políticas que tienen en cuenta los reintentos se basan en un **registro de resultados** por intento. El adaptador lo mantiene por cada id de prueba estable entre reintentos, de modo que `retain-on-failure` y `retain-on-first-failure` evalúan el intento correcto.

Hay dos casos en los que las políticas se comportan de otra forma:

- Si un runner no expone información de reintentos por intento, todas las políticas excepto `retain-on-failure` se degradan a `retain-on-failure`.
- Si una ejecución no tiene resultados observados (p. ej., un script independiente simple), la política falla en modo **abierto**: conserva la traza en lugar de arriesgarse a descartar una que necesitas.

> La retención con reintentos está verificada de extremo a extremo para **WebdriverIO** (mocha / cucumber) y **Selenium** (mocha). En **Nightwatch**, `retain-on-failure` funciona, pero las demás políticas con reintentos se degradan a ella. El motivo es que `--retries` de Nightwatch vuelve a ejecutar un caso de prueba internamente sin volver a lanzar los hooks por prueba. Los `specFileRetries` entre procesos de WDIO también quedan fuera del registro (que es por worker). Consulta la [página del adaptador de Nightwatch](/docs/devtools/nightwatch#trace-mode) para los detalles.

## Tira de película densa — `filmstrip` {#dense-filmstrip--filmstrip}

**Por defecto**, la traza graba un screencast **denso y continuo**, para que el reproductor ofrezca una reproducción fluida en lugar de saltar de fotograma en fotograma. Los fotogramas densos se guardan junto a los fotogramas por acción (que llevan las instantáneas del DOM). Establece `filmstrip: false` para grabar solo un fotograma por acción, lo que da una traza más pequeña sin grabador continuo:

```ts
{
  mode: 'trace',
  filmstrip: false // desactivar: un fotograma por acción (el valor predeterminado es true)
}
```

- Los fotogramas densos se añaden **junto a** los fotogramas por acción (que llevan las instantáneas del DOM), así que no se pierden datos del DOM. Cuando hay fotogramas densos, sustituyen a la tira de película dispersa por acción a la hora de desplazarse por la línea de tiempo.
- Los fotogramas se reducen al exportar (con ≥100 ms de separación) y se direccionan por contenido, así que los fotogramas idénticos (una espera estática) se colapsan en un solo recurso. El búfer de la sesión en vivo está limitado por `screencast.maxBufferFrames` (2000 por defecto).
- La grabación usa el grabador de screencast: push por CDP en Chrome/Chromium y sondeo de capturas de pantalla en el resto. En navegadores que no son Chrome, el sondeo emite muchos comandos `takeScreenshot`; combínalo con la opción de silenciar pasos de tu reporter (consulta [Integración con Allure](/docs/devtools/allure)).
- El grabador por sondeo se salta un tick mientras un comando o una captura por acción ocupa el driver, para que sus sondeos no se encolen delante de la prueba. Si el fotograma más reciente tiene ya tres intervalos de antigüedad, sondea de todos modos. Así, el hueco más largo es de unos tres intervalos más una captura de pantalla, aunque nunca sondea durante un clic, una escritura o una captura. La captura de pantalla de cada captura por acción se conserva como fotograma.
- El adaptador de Python no tiene grabador por sondeo. Sin un screencast enviado por push (una app nativa, Safari, Firefox), su tira de película se construye a partir de:
  - las capturas de pantalla de los comandos capturados,
  - un fotograma por cada comando que emite un `WebDriverWait` y que retorna,
  - un fotograma para cualquier otra lectura, como máximo cada 200 ms,
  - y la captura de fin de prueba como último fotograma.

`filmstrip` está disponible en los tres adaptadores (WebdriverIO / Selenium / Nightwatch).

## Hojas de estilo y fuentes: `traceResources` {#stylesheets-and-fonts-traceresources}

Por defecto, una traza almacena las hojas de estilo y fuentes que usaron sus páginas. El reproductor vuelve a reproducir la página con ellas desde el archivo en lugar de cargarlas del sitio bajo prueba. Por tanto, una página reproducida se renderiza igual aunque el sitio cambie, y también para un espectador que no pueda acceder al sitio. Las imágenes siguen cargándose desde el sitio.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (predeterminado) | 'none'
}
```

- **`'styles'`** (predeterminado): almacena las hojas de estilo y fuentes que referencian las páginas de cada archivo, cada una una sola vez por hash de contenido. Hay un límite de 1 MiB por recurso y 8 MiB por archivo; un recurso que supera un límite se reproduce desde el sitio.
- **`'none'`**: no almacena nada, y la página reproducida carga sus hojas de estilo y fuentes desde el sitio mientras se ejecuta.

El recolector de la página vuelve a leer cada recurso de la caché HTTP del navegador:

- Los recursos de otro origen solo se leen cuando el sitio permite CORS.
- Una hoja de estilo del mismo origen que no puede volver a leer recurre a sus reglas ya analizadas.
- La traza excluye esas lecturas de sus filas de red.

El modo en vivo no vuelve a leer nada.

El adaptador de Python también los almacena. Puedes desactivarlo de cualquiera de estas formas:

- `--devtools-trace-resources none`
- la clave ini `devtools_trace_resources = none`
- `DEVTOOLS_TRACE_RESOURCES=none`
- `enable(trace_resources="none")`

Necesita un backend al menos tan reciente como la versión fijada del adaptador; uno más antiguo no almacena nada.

Lo que no cubre:

- Las imágenes, los medios y las hojas de estilo o fuentes de hosts de seguimiento siempre se reproducen desde el sitio. Lo mismo ocurre con cualquier recurso que supere los límites de tamaño y con una hoja de estilo de otro origen cuyo servidor no envía cabeceras CORS.
- Las lecturas del recolector ocurren en la página bajo prueba, así que la página puede verlas:
  - Aparecen en su propio `PerformanceObserver` y en su búfer de Resource Timing, así que un script de monitorización de usuarios reales puede reportarlas.
  - Un service worker las responde como cualquier otro fetch.
- Si el servidor rechaza por CORS una lectura de otro origen, el navegador registra un error CORS en la consola de la página, y la traza lo registra.
- Una fila de red solo se descarta cuando es con certeza una lectura. Se conservan las filas sin la hora de inicio propia del navegador y las que el navegador marcó como carga de hoja de estilo o fuente. Por eso, una lectura puede aparecer ocasionalmente como una segunda fila.
- Una app nativa no tiene documento, así que no se almacena nada.

## Captura de pantalla y vídeo por prueba — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Con `traceGranularity: 'test'`, cada prueba también puede producir una captura de pantalla independiente y/o un fragmento de vídeo por prueba. Esto replica la ergonomía habitual de captura de pantalla/vídeo en caso de fallo:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (predeterminado) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (predeterminado) | cualquier valor de tracePolicy
}
```

| Opción | Valores | Comportamiento |
|---|---|---|
| `screenshot` | `'off'` (predeterminado) · `'on'` · `'only-on-failure'` | `'on'` captura después de cada prueba; `'only-on-failure'` solo después de una prueba fallida. PNG. |
| `video` | `'off'` (predeterminado) · cualquier valor de `tracePolicy` | Graba el screencast de forma continua y conserva el fragmento de cada prueba según la misma semántica de retención que `tracePolicy`. WebM; la codificación necesita `ffmpeg` en el `PATH`. Un valor distinto de `off` inicia el grabador por sí solo: no necesitas también `filmstrip` ni `screencast.enabled`. |

Ambas opciones solo funcionan en modo de traza con `traceGranularity: 'test'` (el ámbito por prueba al que se asocian). Con granularidades más gruesas no hacen nada.

- **WebdriverIO**: `screenshot` / `video` son opciones del servicio. Se adjuntan en línea a Allure cuando está presente `@wdio/allure-reporter`.
- **Selenium**: las mismas opciones en su `DevToolsOptions`. Se adjuntan en línea a Allure mediante `allure-js-commons` cuando hay un adaptador de runner de Allure activo.
- **Nightwatch**: **solo produce los archivos**. Se escriben en el directorio de salida de la traza (y se listan en el manifiesto), pero no se adjuntan en línea a Allure, porque Nightwatch no tiene una API de adjuntos de Allure en vivo. Consulta [Limitaciones del modo de traza](/docs/devtools/limitations).

> `screencast.enabled` es la grabación `.webm` continua del **modo en vivo**, que es independiente y se ignora en modo de traza. En modo de traza usa `filmstrip` (fotogramas densos en la traza) o `video` por prueba. Los campos de ajuste del screencast (`quality`, `maxWidth`, `pollIntervalMs`, …) siguen aplicándose al grabador que se ejecute.

## Manifiesto de artefactos — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Escribe un `devtools-artifacts-<sessionId>.json` junto a la traza. Es un índice genérico que los reporters y la CI consumen para descubrir los artefactos producidos (cada traza / captura de pantalla / vídeo, más el estado de cada prueba):

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // predeterminado: desactivado; se activa automáticamente al detectar Allure
}
```

- **Desactivado por defecto.** Se **activa automáticamente** cuando se detecta un reporter de Allure: `@wdio/allure-reporter` de WebdriverIO en la configuración, o un runtime `allure-js-commons` de Selenium activo.
- **En Nightwatch es opcional**: no tiene una señal de Allure en vivo que detectar (`nightwatch-allure` actúa a posteriori), así que nunca se activa automáticamente. Establécelo explícitamente si quieres el manifiesto.

Detalles del manifiesto:

- Es la versión de formato 2 (`manifestVersion: 2`).
- Las rutas de los artefactos son relativas al directorio del manifiesto, así que el directorio puede moverse. Una ruta en otra unidad de Windows sigue siendo absoluta.
- El intento que decidió una prueba lleva `final: true`.
- Un `specFile` dentro del directorio de trabajo de la ejecución se almacena de forma relativa a él. Uno fuera de él queda tal como lo reportó el adaptador, así que puede seguir siendo absoluto.
- Sin un `TRACEPARENT`, todos los intentos de una misma prueba comparten un id de traza derivado de `DEVTOOLS_RUN_ID` y del uid de la prueba.

Referencia a nivel de campo: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Aserciones — `captureAssertions` {#assertions--captureassertions}

Las aserciones aparecen como filas de acción de primera clase en la traza. Están activadas por defecto; establece `captureAssertions: false` para desactivarlas.

- **`node:assert`**: se captura en los tres adaptadores de JavaScript como filas `assert.<method>`. El adaptador de Python captura de la misma forma la propia sentencia `assert` de Python; consulta la pestaña de Python de [Selenium → Aserciones](/docs/devtools/selenium#assertions).
- **`expect` de WebdriverIO**: los matchers `expect(...)` que pasan *y* los que fallan (`expect($el).toHaveText(...)`, `toBeExisting()`, …) aparecen como filas `expect.<matcher>`.
  - Cada fila lleva el valor esperado, la ubicación en el código fuente del elemento y una instantánea.
  - Los comandos de sondeo internos del matcher se suprimen, así que solo se muestra la aserción.
  - Un `expect` sobre un valor simple (`expect(text).toContain('x')`) ejecuta el matcher incluido de Jest, que no lanza ninguno de los hooks de aserción de WebdriverIO. Aun así, es una fila `expect.<matcher>`, pase o falle, situada en la llamada a `expect`, y una que falla lleva el mensaje del matcher.
  - Esto cubre el `expect` global e `import { expect } from '@wdio/globals'`.
  - Un `expect` en una condición `waitUntil` se anida bajo la fila de la espera, como una única fila que cada sondeo reemplaza.
  - Un matcher de elemento o navegador con sus propias opciones, como `toHaveText('x', { wait: 0 })`, tampoco lanza ningún hook en expect-webdriverio hasta la 8.1.0. Aun así, se integra en la lectura que hizo como una única fila `expect.<matcher>`.
- **`browser.assert.*` / `browser.verify.*` de Nightwatch**: las aserciones nativas aparecen como filas `assert.<m>` / `verify.<m>`.

Las aserciones que pasan se muestran en verde; las que fallan se muestran en rojo con el mensaje de error.

Una fila de aserción nombra el elemento al que se refiere, así que al seleccionarla se resalta ese elemento en la instantánea.

Una llamada `node:assert` (o un `assert` de Python) recibe valores en lugar de elementos, así que su elemento se obtiene de dónde se leyó el valor comprobado. Por ejemplo, `assert.equal(await heading.getText(), 'Secure Area')` nombra el selector de `heading`. Lo mismo ocurre con un valor de cualquier otra lectura de elemento, incluidos `getHTML` y `getComputedRole`.

Se aplican dos reglas:

- Solo cuenta una lectura hecha antes en la misma prueba (o escenario de Cucumber).
- Un valor leído de la propia página y no de un elemento, como el título o la URL, no nombra ningún elemento, aunque el texto de algún elemento coincida. `assert.notEqual(await browser.getTitle(), 'Secure Area')` no resalta nada.

En WebdriverIO, `browser.getTitle()` es una fila `Page.getTitle` propia, y `expect(browser).toHaveTitle(...)` se integra en esa lectura como una única fila `expect.toHaveTitle`.

## Medir el coste de captura {#measuring-capture-cost}

Una ejecución en modo de traza es más lenta que una en vivo. Por cada acción capturada, el adaptador lee la página a través del driver: url, título, árbol de accesibilidad, lista de elementos y una captura de pantalla.

Una app nativa no hace ninguna de esas lecturas de página. Su captura es una captura de pantalla más el código fuente de la página, a partir del cual se construyen la lista de elementos y el árbol de accesibilidad. El código fuente de la página es la mitad costosa: aproximadamente la mitad de una captura en Android y la mayor parte de una en iOS.

Establece `DEVTOOLS_CAPTURE_TIMING=1` en una ejecución en modo de traza para ver a dónde va ese tiempo:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

Cuando se escribe la traza, la ejecución:

- Imprime en stderr una tabla con el número, el total, la mediana, el p95 y el máximo de cada lectura, además de cuánto del tiempo real de la ejecución se dedicó a capturar.
- Añade los registros en bruto, una línea por captura, a `capture-timing-<pid>.ndjson` junto a la traza (un archivo por proceso worker).

Cada registro nombra el comando y qué disparó la captura:

- `action`: un comando del usuario.
- `wait-poll`: un comando que emitió una espera.
- `matcher-poll`: una captura tomada mientras un matcher `expect` de WebdriverIO estaba sondeando.
- `final`: la captura de WebdriverIO del resultado de la última acción.

Notas por adaptador:

- Los adaptadores de JavaScript emiten todas las lecturas de una captura a la vez, y el driver las atiende en orden. Por eso, el tiempo de una lectura desde su emisión hasta que se resuelve incluye la espera detrás de las lecturas anteriores. Las columnas `svc` restan esa espera y dan el coste propio de la lectura; `process` es el paso en proceso que convierte las lecturas en una instantánea, y `capture` es la captura completa.
- Sin screencast por CDP (Safari, Appium), el grabador de [`filmstrip`](#dense-filmstrip--filmstrip) sondea una captura de pantalla cada 200 ms y comparte el driver con las capturas. Una última línea `filmstrip recorder:` cuenta:
  - las capturas de pantalla que tomó y su tiempo desde la emisión hasta que se resolvieron,
  - los ticks que dejó pasar y por qué (`driver busy`: un comando o una captura ocupaba el driver; `fresh frame`: la captura de pantalla de una captura tomada menos de un intervalo antes ya es el fotograma; `shot in flight`: su captura de pantalla anterior aún no había respondido),
  - y cuántas capturas de pantalla de capturas por acción conservó como fotogramas.

  El modo push por CDP no toma capturas de pantalla y no imprime esta línea.
- El adaptador de Python lee una cosa a la vez y mide la captura de pantalla y las dos lecturas de página, con el mismo formato de registro. Solo mide los comandos que toman una captura. En una app nativa lee la captura de pantalla y el código fuente de la página, y los fotogramas que solo pertenecen a la tira de película no se miden.

La variable solo mide: no cambia cómo se captura nada, y si no está establecida no se mide ni se escribe nada. Funciona igual en todos los adaptadores.

## Pruebas en móviles {#mobile-testing}

Las sesiones de Appium se capturan en modo en vivo y en modo de traza. Lo que las distingue es el **nombre del navegador** en las capabilities, no el dispositivo:

- **Web móvil** (Chrome en Android, Safari en iOS): el mismo pipeline de instantáneas basado en el DOM que en escritorio.
- **App nativa** (sin `browserName`): los scripts de DOM inyectados en la página se desactivan; el árbol XML de Appium alimenta en su lugar al serializador de instantáneas.
- **App híbrida**: solo WebdriverIO sigue a la sesión dentro de su webview; los demás adaptadores deciden a partir de las capabilities de inicio.

El `context-options` de la traza registra la plataforma, el modelo y la versión del sistema operativo, para que el visor etiquete los fotogramas correctamente. Ejecuta los ejemplos con `pnpm demo:wdio:mobile` (también `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Consulta **[Pruebas en móviles](/docs/devtools/mobile)** para la referencia completa.

## Ver el artefacto {#viewing-the-artifact}

Abre una traza en el **[Reproductor de trazas](/docs/devtools/trace-player)** propio: la interfaz de WebdriverIO DevTools en un modo de reproductor dedicado de solo lectura.

```sh
show-trace trace-<sessionId>.zip          # binario en el PATH tras la instalación
npx show-trace trace-<sessionId>.zip      # o mediante npx
npx show-trace test-results/              # todos los zip de una carpeta, listados por prueba
```

El reproductor te ofrece:

- viaje en el tiempo del DOM,
- la pestaña A11y y la superposición para elegir localizadores,
- la pestaña Transcript con Copy-for-LLM,
- las pestañas del panel Errors / Console / Network / Source,
- y una línea de tiempo por la que puedes desplazarte.

El mismo `.zip` portátil también se abre en otros visores de trazas independientes y dentro del visor integrado de un informe de Allure. Consulta la página del **[Reproductor de trazas](/docs/devtools/trace-player)** para el recorrido completo, las funciones y los atajos de teclado.

Para abrir una traza sin instalar nada, o para compartir un enlace a una, usa el [reproductor alojado](/docs/devtools/trace-player#hosted-player) en [trace.webdriver.io](https://trace.webdriver.io):

- Analiza el zip en tu pestaña del navegador y no sube nada.
- Abre un zip desde una URL con `?trace=<url>`.
- Un [enlace](/docs/devtools/trace-player#links) puede indicar la acción y la pestaña con las que abrir.

## Localizadores en la pestaña A11y {#locators-in-the-a11y-tab}

El binario `show-trace` que incluye cada adaptador abre el mismo archivo en el reproductor de DevTools. Además, el reproductor expone una **pestaña A11y**: el árbol de accesibilidad capturado por acción, donde al hacer clic en una fila se copia el localizador de ese elemento.

Esos localizadores se escriben en el dialecto propio del runner que grabó la traza, así que se pegan directamente en el framework que la produjo:

- **WebdriverIO**: un elemento identificado solo por su texto es `a*=Logout`.
- **Selenium**: el mismo elemento es `//a[contains(., "Logout")]`, con la llamada que lo resuelve como leyenda, `By.xpath()`.
- **Nightwatch**: prefiere un localizador CSS nativo como `button[type="submit"]`, porque es el único runner que interpreta una cadena de selector simple con una estrategia CSS predeterminada. Solo recurre a XPath (con la leyenda `useXpath()` / `locateStrategy: 'xpath'`) cuando no existe un localizador CSS único.

Todos los demás localizadores son CSS portátil.

Para el consumo por LLM / agentes, lee `transcript.md` directamente: es una representación compacta en Markdown de las acciones con sus selectores y valores.

## Más información {#learn-more}

- **[Reproductor de trazas](/docs/devtools/trace-player)**: el recorrido completo del reproductor `show-trace`, sus funciones y atajos de teclado.
- **[Integración con Allure](/docs/devtools/allure)**: cómo se adjuntan los artefactos de traza / captura de pantalla / vídeo a un informe de Allure.
- **[Compatibilidad entre frameworks](/docs/devtools/cross-framework)**: la matriz de capacidades por adaptador (WebdriverIO / Selenium / Nightwatch).
- **[Limitaciones del modo de traza](/docs/devtools/limitations)**: lo que el modo de traza omite y las carencias conocidas por adaptador.
- **[Referencia de configuración](/docs/devtools/reference)**: todas las opciones de un vistazo.