---
id: wdio
title: WebDriverIO DevTools
description: "Instala y configura el servicio WebdriverIO DevTools para depurar pruebas con reproducción del DOM, capturas de pantalla, captura de red y consola, y screencasts."
---

Un servicio de WebdriverIO para depurar pruebas de WebdriverIO: un panel en vivo y archivos de traza reproducibles con la captura de pantalla de cada paso, además del DOM, las solicitudes de red y la consola en navegadores, o el árbol de elementos en aplicaciones nativas de Appium. También graba un screencast de cada sesión y vuelve a ejecutar una sola prueba desde el panel.

## Instalación {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Requiere Node.js 22.23.4+, 24.22.1+ o 26.15.1+, además de WebdriverIO v9.

## Uso {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Requiere una sesión de navegador con WebDriver BiDi (Chrome 114+, Firefox 130+), que WebdriverIO habilita automáticamente. Las sesiones de Appium omiten la captura de página que lo necesita; establece `'wdio:enforceWebDriverClassic': true` en un bloque de capabilities de Appium (consulta [Pruebas móviles](/docs/devtools/mobile)).

## Opciones del servicio {#service-options}

```ts
services: [['devtools', options]]
```

| Opción | Tipo | Valor predeterminado | Descripción |
|---|---|---|---|
| `port` | `number` | `3000` (se usa un puerto libre si está ocupado) | Puerto en el que escucha el servidor de la interfaz de DevTools |
| `hostname` | `string` | `'localhost'` | Hostname al que se vincula el servidor de la interfaz de DevTools |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities usadas para abrir la ventana de la interfaz de DevTools |
| `warmReruns` | `boolean` | `true` | Ejecuta las re-ejecuciones del panel en una sesión de navegador que se mantiene abierta para cada archivo spec ([consulta Re-ejecución interactiva de pruebas](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Grabación de video de la sesión ([consulta Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` abre la interfaz de DevTools; `trace` la omite y en su lugar escribe un artefacto portable; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) escribe solo el manifiesto de artefactos, para el envío a OpenTelemetry ([consulta Modo traza](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Estructura del artefacto de traza: un único archivo comprimido frente a un directorio sin comprimir. Solo se aplica cuando `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Una traza por sesión / archivo spec / prueba. `'test'` escribe cada una en `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Solo se aplica cuando `mode: 'trace'` ([consulta Modo traza](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Qué trazas conservar. Se combina con `traceGranularity: 'test'`. Solo se aplica cuando `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Graba un filmstrip de screencast denso y continuo *dentro* de la traza para una reproducción fluida y desplazable en el reproductor: fotogramas densos junto a los fotogramas por acción, reducidos y direccionados por contenido al exportar. Ejecuta el grabador de screencast (push por CDP en Chrome, sondeo en los demás). El grabador por sondeo omite un ciclo mientras un comando o una captura por acción ocupa el driver (una vez que el fotograma más reciente tiene tres intervalos de antigüedad, sondea de todos modos, por lo que el mayor hueco es de unos tres intervalos más una captura de pantalla; nunca durante un clic, la escritura o una captura), y conserva la captura de pantalla de cada captura por acción como fotograma, de modo que sus sondeos no se encolan delante de la prueba. Solo se aplica cuando `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Almacena las hojas de estilo y fuentes que usaron las páginas, para que el reproductor las reproduzca desde el archivo en lugar de desde el sitio; `'none'` no almacena nada. Las imágenes siempre se reproducen desde el sitio. Solo se aplica cuando `mode: 'trace'` ([consulta Modo traza](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Captura de pantalla por prueba, adjunta en línea a Allure (`image/png`). Requiere `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Video de screencast por prueba, conservado según la política indicada y adjunto en línea a Allure (`video/webm`). Requiere `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Escribe `devtools-artifacts-<sessionId>.json`: un índice genérico de todos los artefactos producidos más el estado de cada prueba, para reporters/CI. Se habilita automáticamente cuando `@wdio/allure-reporter` está en la configuración, y `otel` lo fuerza. Se ignora en modo live; el modo telemetry siempre lo escribe |
| `captureAssertions` | `boolean` | `true` | Captura las aserciones como filas de acción de la traza: `node:assert` más los matchers `expect(...)` que pasan o fallan. Establécelo en `false` para desactivarlo |
| `recordOrder` | `boolean` | `false` | Registra el orden en que cada página recibió sus respuestas de `fetch`/XHR, temporizadores, frames de animación y eventos de entrada, y dónde cayó cada comando en ese orden (una llamada extra a la página por comando), conservado con una prueba preservada y en los archivos de traza; Replay network luego reproduce en ese orden ([consulta Registrar el orden de los eventos de página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Reemplaza el valor de los campos de contraseña por `••••` en la página reproducida, y oculta lo que se escribió en ellos y los valores de las cabeceras `Authorization`, `Proxy-Authorization`, `Cookie` y `Set-Cookie` en las filas de comandos, la red, la consola y la traza, tanto en modo live como en modo trace. `false` desactiva ambos ([consulta Enmascaramiento de contraseñas](/docs/devtools/dashboard#password-masking) y [Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Enmascara además el texto y el valor de cada elemento que coincida con estos selectores CSS, y todo lo que contenga, en la página reproducida |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores reemplazados por `••••` en todo lo que reciben el panel y la traza, además de las contraseñas escritas que oculta `maskInputs`: filas de comandos, consola, red, DOM, fuentes. `{ env: 'NAME' }` lee el valor de esa variable al iniciar; un valor de menos de 4 caracteres se ignora con una advertencia ([consulta Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modos trace y telemetry; se ignora con una advertencia en modo live. Envía los manifiestos de esta ejecución a OpenTelemetry al final de la ejecución, mediante el peer opcional `@wdio/opentelemetry`. `pushTimeoutMs` es el tiempo que la ejecución espera al envío (predeterminado `30000`). Consulta [OpenTelemetry](/docs/devtools/opentelemetry). |

## Árbol de pruebas {#test-tree}

La barra lateral muestra las suites y pruebas de cada spec (los escenarios y pasos de cada feature de Cucumber) a medida que se ejecutan, igual en WebdriverIO 9 y 10.

- **Reintentos.** Una prueba reintentada es una sola fila. Su siguiente intento reemplaza al fallido en el mismo lugar, y la fila muestra el resultado del intento final con su número de reintentos; para un escenario de Cucumber reintentado con `cucumberOpts.retry`, el número aparece en el escenario. El intento fallido se sigue registrando, por lo que los valores de `tracePolicy` que tienen en cuenta los reintentos lo ven.
- **Hooks de Cucumber fallidos.** Un hook no hace fallar ningún paso, así que un `BeforeAll` o `AfterAll` fallido se muestra como una fila fallida de su feature (un `AfterAll` debajo de los escenarios), y un `Before` o `After` fallido como una fila fallida de su escenario, con el error del hook. Cada hook fallido es una fila propia, titulada con su posición entre los hooks de ese tipo en la misma feature o escenario, tanto si estos pasaron como si fallaron: el segundo hook `After` es `After #2` aunque el primero haya pasado. Cuando un escenario reintentado se ejecuta de nuevo, los hooks fallidos del intento anterior salen del árbol junto con el resto de ese intento. Los hooks de Mocha y Jasmine se dejan a los informes propios del framework.

## Snapshot en tiempo de ejecución {#runtime-snapshot}

El servicio añade un comando `browser.getSnapshot()` que devuelve un árbol de accesibilidad legible por IA de la página actual (`text`) más un mapa `elements` de referencias cortas (`e1`, `e2`, …) a selectores:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Lee la página en vivo directamente, sin la sobrecarga del modo trace. Sus localizadores siempre usan CSS / XPath portables, por lo que un localizador de texto puede diferir del del dialecto de WebdriverIO que muestra la pestaña A11y del reproductor de trazas.

## Primeros pasos {#getting-started}

1. Ejecuta tus pruebas de WebdriverIO
2. La interfaz de DevTools se abre automáticamente en una ventana de navegador externa
3. Las pruebas comienzan a ejecutarse de inmediato con visualización en tiempo real
4. Observa la vista previa del navegador en vivo, el progreso de las pruebas y la ejecución de comandos
5. Cuando termine la ejecución inicial, usa los botones de reproducción para volver a ejecutar pruebas o suites individuales
6. Haz clic en el botón de detener en cualquier momento para finalizar las pruebas en ejecución
7. Explora las acciones, los metadatos, los registros de consola y el código fuente en las pestañas del workbench

## Características {#features}

Explora en detalle las características de WebDriverIO DevTools:

- **[Re-ejecución interactiva de pruebas y visualización](/docs/devtools/wdio/interactive-test-rerunning)** - Vistas previas del navegador en tiempo real con re-ejecución de pruebas
- **[Preservar y re-ejecutar (Comparar)](/docs/devtools/wdio/preserve-and-rerun)** - Toma una instantánea de una prueba fallida, vuelve a ejecutarla y compara ambas ejecuciones lado a lado
- **[Compatibilidad con múltiples frameworks](/docs/devtools/wdio/multi-framework-support)** - Funciona con Mocha, Jasmine y Cucumber
- **[Registros de consola](/docs/devtools/wdio/console-logs)** - Captura e inspecciona la salida de la consola del navegador
- **[Registros de red](/docs/devtools/wdio/network-logs)** - Supervisa las llamadas a API y la actividad de red
- **[Metadatos](/docs/devtools/wdio/metadata)** - Capabilities de la sesión, entorno y tiempos por sesión de navegador
- **[TestLens](/docs/devtools/wdio/testlens)** - Navega al código fuente con navegación de código inteligente
- **[Screencast de sesión](/docs/devtools/wdio/screencast)** - Grabación automática de video de las sesiones del navegador
- **[Modo traza](/docs/devtools/wdio/trace-mode)** - Ruta de captura sin interfaz que produce un artefacto portable `trace.zip` (sin ventana de UI); admite los formatos de salida `zip` y `ndjson-directory`, granularidad por sesión/spec/prueba, políticas de retención que tienen en cuenta los reintentos y un `filmstrip` denso opcional, todo visible en el reproductor oficial `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` informa en qué se invierte el tiempo de captura; consulta [Medir el coste de captura](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Reproductor de trazas {#trace-player}

Una traza grabada con `mode: 'trace'` se abre en el reproductor oficial `show-trace` (`npx show-trace path/to/trace.zip`): viaje en el tiempo por el DOM, la pestaña A11y y la superposición de elementos del selector de localizadores, la pestaña Transcript con Copy-for-LLM, las pestañas Errors / Console / Network / Source y una línea de tiempo desplazable (filmstrip denso, anidamiento Scenario → Step de Cucumber).

Consulta la página **[Reproductor de trazas](/docs/devtools/trace-player)** para ver el recorrido completo y otros visores compatibles.

## Informes de Allure {#allure-reporting}

Con `@wdio/allure-reporter` en la configuración, los artefactos del modo trace (el zip de la traza, además de la captura de pantalla y el video por prueba con `traceGranularity: 'test'`) se adjuntan automáticamente al informe de Allure, y `emitArtifactsManifest` se habilita automáticamente.

Consulta **[Integración con Allure](/docs/devtools/allure)** para ver los detalles de los adjuntos y las opciones para silenciar pasos en el reporter.

## OpenTelemetry {#opentelemetry}

Configura `otel` para enviar cada intento de prueba a un backend de OpenTelemetry como un span cuando termine la ejecución. Necesita tener instalado `@wdio/opentelemetry` (un peer opcional) y funciona en los modos trace y telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

La configuración del collector, los enlaces de reproducción y la CLI están en la página de [OpenTelemetry](/docs/devtools/opentelemetry).