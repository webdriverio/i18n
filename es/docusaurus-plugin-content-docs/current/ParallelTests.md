---
id: parallel-tests
title: Tests en paralelo en un archivo spec
description: "Ejecuta al mismo tiempo los tests de Mocha o los escenarios de Cucumber de un archivo spec, cada uno en su propio browsing context de WebDriver BiDi, con mochaOpts.parallelMode o cucumberOpts.parallelMode, una forma de browser pooling similar a fullyParallel de Playwright."
---

Desde la v10, WebdriverIO puede ejecutar al mismo tiempo los tests de un archivo spec. Cada `it()` de Mocha o escenario de Cucumber obtiene su propia ventana del navegador (un [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context) de WebDriver BiDi) dentro de un worker y una sesión del navegador. Úsalo para archivos spec con muchos tests independientes: terminan más rápido y no necesitas más procesos worker ni sesiones del navegador, porque cada test solo paga el coste de abrir una ventana.

Es una forma de browser pooling: los tests comparten un pool de ventanas en un navegador, no un pool de navegadores. Si vienes de Playwright, `parallelMode: 'userContexts'` es el equivalente más cercano a [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): cada test obtiene su propio contexto aislado. La diferencia es que Playwright reparte los tests de un archivo entre procesos worker, cada uno con su propio navegador, mientras que WebdriverIO los ejecuta al mismo tiempo en un worker y un navegador.

Esto es independiente de [`maxInstances`](./OrganizingTestSuites.md), que ejecuta archivos spec completos en paralelo, con un worker y una sesión por spec. Puedes combinar ambos: `maxInstances` define cuántos archivos spec se ejecutan al mismo tiempo, y `maxParallelContexts` define cuántos tests se ejecutan al mismo tiempo dentro de cada uno de esos archivos.

:::warning Experimental
El modo paralelo requiere la capability experimental `'wdio:experimentalBiDiCommands'`, que cambia cómo se implementan los comandos de elementos en todos los tests, no solo en los paralelos. Consulta [Cambios de comportamiento de los comandos de elementos BiDi](#behavior-changes-of-the-bidi-element-commands).
:::

## Activar el modo paralelo {#enable-parallel-mode}

Necesitas:

- una sesión de WebDriver BiDi (la predeterminada, a menos que establezcas `'wdio:enforceWebDriverClassic': true`),
- la capability `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` o `@wdio/cucumber-framework`. Jasmine no admite el modo paralelo. Con Vitest, usa `test.concurrent` y [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Chrome y Edge de la 137 a la 156 se vuelven más lentos después de cada mensaje BiDi grande, p. ej. una captura de pantalla ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Usa Chrome 157 o Edge 158 y posteriores.

Si la sesión no usa BiDi, o falta la capability, WebdriverIO registra una advertencia y ejecuta los tests uno tras otro. Sin `parallelMode`, nada cambia.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

El archivo spec no necesita cambios:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

Ambos tests se ejecutan al mismo tiempo, cada uno en su propia ventana. `browser.url()`, `$()` y `expect()` actúan sobre la ventana del test que los llama.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Cada escenario de un archivo feature se ejecuta en su propia ventana. Los perfiles (`cucumberOpts.profiles`, `cucumberOpts.file`), las specs con números de línea (`--spec ./features/login.feature:5`) y las opciones `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` y `retryTagFilter` funcionan como en una ejecución secuencial. Las features, los escenarios, los steps y los hooks se reportan como en una ejecución secuencial, también con `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` y `scenarioLevelReporter`.

## Opciones {#options}

| Opción | Valores | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | sin definir (secuencial) | Activa el modo paralelo y elige cuánto comparten los tests. |
| `maxParallelContexts` | número | `os.cpus().length` | Cuántos tests se ejecutan al mismo tiempo. |

Define ambas en `mochaOpts` o en `cucumberOpts`.

`maxParallelContexts` define el número de slots. Cada slot ejecuta un test a la vez, abre la ventana para su siguiente test mientras se ejecuta el test actual y cierra la ventana anterior en segundo plano. Por tanto, pueden estar abiertas durante un breve tiempo hasta 3 × `maxParallelContexts` ventanas, más la primera ventana de la sesión: cada slot puede contener una ventana activa, una precargada y una que se está cerrando. El modo paralelo solo cierra las ventanas que abrió.

## Elegir entre `contexts` y `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Ventana por test | sí | sí |
| Cookies, `localStorage`, service workers | compartidos por todos los tests | aislados por test ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Inicio de sesión | una vez, si los tests reutilizan la cookie de sesión | en cada test |
| Compatibilidad del driver | cualquier navegador BiDi | necesita compatibilidad con `browser.createUserContext()`; de lo contrario, la ejecución falla |

Elige `'contexts'` de forma predeterminada. Elige `'userContexts'` cuando los tests no deban ver las cookies o el almacenamiento de los demás, por ejemplo tests que inician sesión como usuarios distintos. Al igual que `'contexts'`, `'userContexts'` recurre a una ejecución secuencial con una advertencia cuando la sesión no es WebDriver BiDi o falta `'wdio:experimentalBiDiCommands'` en las capabilities. Si el driver no admite `browser.createUserContext`, la ejecución falla en lugar de recurrir a la ejecución secuencial.

Una pestaña o ventana que un test abre con `browser.newWindow(url)` se abre desde la ventana del test, por lo que tiene las cookies y el almacenamiento del test. Para abrir una ventana fuera del aislamiento de cookies y almacenamiento del test, créala con `browser.browsingContextCreate()` y obtén su browsing context de `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Qué pertenece a cada test {#what-each-test-owns}

Dentro de un test paralelo, estos comandos actúan sobre la propia ventana del test:

- navegación: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- comandos de elementos: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, los comandos `waitFor*` y otros
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies`, `deleteCookies` usan las cookies de la ventana del test (su user context con `'userContexts'`), como se describe en [Cambios de comportamiento de los comandos de elementos BiDi](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: un mock creado en un test paralelo solo intercepta y registra las peticiones de la ventana de ese test y sus frames, por lo que dos tests pueden hacer mock de la misma URL. Un test puede sobrescribir un mock de la misma URL creado por `beforeSuite` en `wdio.conf.ts`: el mock del test responde en su ventana, y el mock de `beforeSuite` sigue respondiendo en las demás ventanas. Crea un mock predeterminado en `beforeSuite` y sobrescríbelo en el test, o en un hook `before()` o `beforeEach()` del archivo spec. Consulta [Which mock answers a request](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: solo los mocks que creó el test, también en su hook `before()` y en las pestañas que abrió. Los mocks creados en el hook `beforeSuite` de `wdio.conf.ts`, fuera de las ventanas de los tests, se mantienen
- capturas de pantalla: `saveScreenshot`, `takeElementScreenshot`

## Comandos que lanzan errores en modo paralelo {#commands-that-throw-in-parallel-mode}

Algunos comandos actúan sobre todo el navegador o toda la sesión, por lo que no pueden dirigirse a la ventana de un solo test. Dentro de un test paralelo lanzan un error en lugar de afectar a otro test:

| Comandos | Por qué | Usa en su lugar |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | la ventana del sistema operativo es compartida | usa `browser.setViewport()` para dimensionar la página de un test. Los tests paralelos comparten una ventana del sistema operativo |
| `throttleNetwork`, `throttleCPU` | se aplican a todo el navegador | ejecuta esos tests sin el modo paralelo |
| `closeWindow`, `switchToParentFrame` | cambian la ventana enfocada, que comparten todos los tests | mantén cada test en su propia ventana |
| `reloadSession`, `setTimeout` | cambian la sesión que comparten todos los tests | llámalos en el hook `before` de `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | las alertas pertenecen a un browsing context | llámalos sobre el contexto que devuelve `browser.url()`: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Usa `page.acceptAlert(text)` en lugar de `sendAlertText(text)`. `dismissAlert()` y `getAlertText()` también funcionan sobre el contexto |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi no puede leerlos | ejecuta esos tests sin el modo paralelo |

`switchWindow` se eliminó para todas las sesiones de WebDriver BiDi en la v10, no solo en modo paralelo. Lanza ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Conserva el objeto de contexto en lugar de cambiar a él.

WebdriverIO descarta los prompts automáticamente a menos que algo escuche el evento `dialog`, así que registra un listener (`browser.on('dialog', () => {})`) antes de responder a un prompt desde un test.

Todos los demás comandos de WebDriver Classic también lanzan un error. Solo se permiten `status`, `getTimeouts` y `getWindowHandles`. Si un comando de WebdriverIO recurre a WebDriver Classic en modo paralelo sin que llames a un comando Classic, por favor [repórtalo](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hooks y timeouts {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` y `after()` en un archivo spec se ejecutan **una vez por test**, no una vez por `describe`, porque cada test tiene su propia ventana. Cada test ejecuta `before`, `beforeEach`, el test, `afterEach` y `after` en su ventana. Coloca la configuración que deba ejecutarse una vez por archivo spec en los hooks `beforeSuite` / `afterSuite` de `wdio.conf.ts`. Estos se ejecutan una vez, fuera de cualquier ventana de test.
- Como cada test ejecuta sus propios hooks, un hook que falla solo afecta a su propio test. Un `before()` o `after()` que falla se reporta una vez por cada test, no una vez por el `describe`, porque el modo paralelo lo ejecuta una vez por cada test. Un `beforeEach()` o `afterEach()` que falla no detiene los demás tests del `describe`. En una ejecución secuencial, Mocha los omite. Con `failHookAffectedTests` (el valor predeterminado), el test que omite un `before()` o `beforeEach()` fallido falla con el mismo texto que en una ejecución secuencial. Solo puede diferir el título del hook: un `beforeEach()` fallido nombra el test de su propia ventana (`"before each" hook for "t2"`), mientras que una ejecución secuencial nombra el primer test para todos ellos.
- Solo se aplica `mochaOpts.timeout`. `this.timeout()` en un test o hook lanza un error, y `it(...).timeout()` o un timeout de `describe` se ignoran con una advertencia. Consulta [Mocha timeouts and the WebdriverIO hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` y los reintentos de Mocha no están soportados y hacen fallar la ejecución: `mochaOpts.retries`, `this.retries(n)` en un `describe` e `it(...).retries(n)`. `this.retries()` en un test o hook lanza un error. Los [reintentos de WebdriverIO](./Retry.md) (`it(title, fn, retries)`) funcionan en modo paralelo.
- `.only()`, `this.skip()`, `grep`, `fgrep` e `invert` funcionan como en una ejecución secuencial.
- Un error que ningún test espera con await (por ejemplo, un temporizador que lanza un error) hace fallar el test o hook de la ventana de la que proviene, y los demás tests continúan. Como en una ejecución secuencial, un rechazo no manejado no hace fallar un test, y con `mochaOpts.allowUncaught` el error termina el worker. Un error que llega después de que su test terminó, mientras otros tests siguen ejecutándose, hace fallar la ejecución y se registra, pero ningún test lo muestra (una ejecución secuencial lo muestra en el test que se está ejecutando en ese momento). Después de que se cierra la última ventana, un error así termina el worker, como en una ejecución secuencial. Lo mismo ocurre con un error de un event emitter que tu código creó fuera de un test, y en Node.js 22 con un error de `queueMicrotask()`, porque ahí no se conoce la ventana del test.
- `mochaOpts.dryRun`, `forbidPending` y `checkLeaks` aún no se aplican en modo paralelo: los tests se ejecutan, un test pendiente no falla y no se reporta una fuga global.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` y los hooks `beforeFeature` / `afterFeature` de `wdio.conf.ts` se ejecutan una vez por worker, no una vez por feature. Un `BeforeAll` / `AfterAll` se reporta una vez, cuando empieza y cuando termina: un `BeforeAll` como hook de la primera feature, un `AfterAll` como hook de la última feature, como en una ejecución secuencial. `beforeFeature` / `afterFeature` reciben el uri y la feature solo del primer archivo feature, lo que importa cuando un worker ejecuta varios archivos feature, por ejemplo specs agrupadas. Se ejecutan fuera de la ventana de cualquier escenario, por lo que no deben usar comandos que la necesiten.
- `Before` / `After`, `BeforeStep` / `AfterStep` y los hooks de escenario y de step de `wdio.conf.ts` se ejecutan para cada escenario, en la ventana de ese escenario.
- `cucumberOpts.strict` es `true` de forma predeterminada, como en Cucumber: un step pendiente hace fallar la ejecución. Establece `strict: false` para que pase.
- Con `failFast`, los escenarios que ya se están ejecutando en otras ventanas terminan después del primer fallo. Los escenarios que no empezaron se reportan como omitidos, como en una ejecución secuencial.
- Con `ignoreUndefinedDefinitions: true`, un step ambiguo (con `failAmbiguousDefinitions: false`) hace fallar la ejecución. En ese caso, una ejecución secuencial pasa.
- Los formatters de Cucumber (`format`, `formatOptions`, `publish`) no se ejecutan, por lo que no escriben ningún archivo.
- Un error que ningún step espera con await (por ejemplo, un temporizador que lanza un error o un rechazo no manejado) hace fallar el step o hook de la ventana de la que proviene, como en una ejecución secuencial, y los demás escenarios continúan. Un error que llega después de que su escenario terminó, mientras otros escenarios siguen ejecutándose, hace fallar la ejecución y se registra, pero ningún step lo muestra (una ejecución secuencial lo muestra en el step que se está ejecutando en ese momento). Lo mismo ocurre con un error de un event emitter que tu código creó fuera de un escenario, y en Node.js 22 con un error de `queueMicrotask()`, porque ahí no se conoce la ventana del escenario. Un error en `BeforeAll` / `AfterAll` hace fallar ese hook, como en una ejecución secuencial.

### Ambos frameworks {#both-frameworks}

La ventana de un test se cierra en cuanto el test termina. No inicies temporizadores ni promesas que sigan ejecutándose después de que termine el test.

## Cambios de comportamiento de los comandos de elementos BiDi {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` sustituye la implementación de varios comandos de elementos en todos los tests de la sesión, secuenciales o paralelos:

- `addValue` y `clearValue` despachan eventos DOM sintéticos, no eventos de teclado de confianza (trusted).
- `getAttribute` sigue las reglas de WebDriver para los valores de propiedades y atributos.
- `click` se envía a través de la Actions API.
- En una página sin host, como `about:blank`, `setCookies` lanza un error para una cookie sin `domain`.
- `getCookies`, `setCookies` y `deleteCookies` usan el almacén de cookies de la ventana (la partición de almacenamiento de WebDriver BiDi de su user context), como hace Puppeteer. `getCookies` y `deleteCookies` conservan las cookies que la página ve por dominio y ruta, o, con un `domain` en el filtro, las cookies de ese dominio, sea cual sea la página abierta. Las cookies seguras y las cookies particionadas (CHIPS) permanecen en el resultado, también una cookie del host de la página que está particionada bajo otro sitio de nivel superior. `setCookies` envía `domain` tal como se indica: `example.com` es una cookie solo para el host, `.example.com` también va a los subdominios. `getCookies(filter, sourceOrigin)` lee la partición de almacenamiento de WebDriver BiDi de ese origen, y `getCookies(filter, null)` todas las cookies de la ventana. `sameSite` aparece en minúsculas en el resultado. Los errores de BiDi no se reintentan con WebDriver Classic.

Ejecuta tu suite una vez con la capability y sin `parallelMode` para encontrar tests que dependan del comportamiento de Classic.

## Reporters {#reporters}

Los reporters que extienden [`@wdio/reporter`](./CustomReporter.md) reportan los tests paralelos bajo la suite correcta y asocian cada comando al test cuyo browsing context lo envió.

`@wdio/allure-reporter` admite el modo paralelo con Mocha y Cucumber. Con Mocha, escribe el resultado de un test cuando terminan el test y sus hooks `afterEach()` y `after()`. Los hooks `before()` y `after()` se ejecutan una vez por test en modo paralelo, por lo que el informe muestra sus fixtures una vez por test. Con Cucumber, cada escenario conserva su propio resultado, steps y adjuntos.

`@wdio/spec-reporter` admite el modo paralelo: cada bloque `describe` de Mocha y cada escenario de Cucumber se muestra bajo su propio padre, también cuando los tests se ejecutan al mismo tiempo.

`@wdio/cucumberjs-json-reporter` admite el modo paralelo: cada escenario conserva sus propios steps, hooks, líneas de step y adjuntos. Un adjunto procedente de código que se ejecuta fuera de un escenario, como el hook `after` de WebdriverIO, va al escenario que empezó el último. Un hook `BeforeAll` o `AfterAll` fallido no aparece en el JSON, porque no tiene un escenario al que asociarse.

`@wdio/html-reporter` admite el modo paralelo con Mocha y Cucumber. Muestra cada log, captura de pantalla y vídeo bajo el test que lo envió, también cuando procede de un hook o llega después de que termine el test. Un evento procedente de código que se ejecuta fuera de un test, como un hook `AfterAll` o un callback de `browser.on()` (un listener es para toda la sesión y recibe los eventos de todas las ventanas de test), va al test que empezó el último, y el reporter registra una advertencia. Un evento anterior al primer test (por ejemplo, el hook `before` de la configuración) va al primer test que empieza.

`@wdio/video-reporter` graba cada test paralelo en su propio vídeo y lo adjunta a ese test en Allure.

Un reporter personalizado no debe asumir que un test termina antes de que empiece el siguiente. Consulta [Reporters and parallel tests](./CustomReporter.md#reporters-and-parallel-tests).

## Proveedores en la nube {#cloud-vendors}

Los proveedores en la nube graban un vídeo, un conjunto de logs y un estado de test por sesión del navegador. En modo paralelo, muchos tests comparten esa sesión, por lo que el panel del proveedor no puede dividir el vídeo, los logs ni el estado de éxito/fallo por test. `userContexts` también necesita que el grid del proveedor admita `browser.createUserContext` (y `browser.removeUserContext` con Mocha). El modo paralelo aún no se ha probado en ningún proveedor en la nube.

Te recomendamos dejar el modo paralelo desactivado cuando ejecutes en un proveedor en la nube y usar [`maxInstances`](./OrganizingTestSuites.md) para ejecutar archivos spec en paralelo. Para desactivarlo, elimina `parallelMode` de las opciones del framework. Si solo eliminas `'wdio:experimentalBiDiCommands'`, los tests se ejecutan uno tras otro y cada ejecución registra una advertencia.

## Solución de problemas {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Añade `'wdio:experimentalBiDiCommands': true` a la capability. Sin ella, los tests se ejecutan uno tras otro. Con Cucumber, el mensaje dice `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

La sesión usa WebDriver Classic. Elimina `'wdio:enforceWebDriverClassic': true` de la capability, o usa un navegador y un driver compatibles con WebDriver BiDi. Con Cucumber, el mensaje dice `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

El driver no puede crear user contexts. Usa `parallelMode: 'contexts'` o actualiza el navegador y el driver. Con Cucumber, el mensaje dice `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` o `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

El test llamó a un comando de [Comandos que lanzan errores en modo paralelo](#commands-that-throw-in-parallel-mode). Usa la alternativa de la tabla.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Elimina `mochaOpts.bail` o `mochaOpts.retries`, o el `this.retries(n)` / `.retries(n)` del test que indica el error, o ejecuta el archivo spec sin `parallelMode`. Para reintentar un test en modo paralelo, usa los [reintentos de WebdriverIO](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

El archivo spec tiene hooks `before()` o `after()`. Se ejecutan para cada test. Mueve la configuración que deba ejecutarse solo una vez a `beforeSuite` / `afterSuite` en `wdio.conf.ts`.

## Páginas relacionadas {#related-pages}

- [Organizar suites de tests](./OrganizingTestSuites.md): ejecuta archivos spec en paralelo con `maxInstances`
- [Sharding](./Sharding.md): divide la suite entre varias máquinas
- [Frameworks](./Frameworks.md): todas las opciones de Mocha y Cucumber
- [Protocolos de automatización](./AutomationProtocols.md): WebDriver BiDi y WebDriver Classic