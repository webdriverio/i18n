---
id: v10-migration
title: De v9 a v10
description: Actualiza un proyecto de WebdriverIO v9 a v10, con todos los cambios incompatibles y una skill para agentes de programación que aplica esta guía.
---

Esta guía recoge los cambios incompatibles de WebdriverIO `v10` y lo que tienes que hacer al respecto.

A diferencia de versiones mayores anteriores, el [codemod](https://github.com/webdriverio/codemod) de WebdriverIO no puede aplicar la mayoría de estos cambios, porque dependen de lo que tus tests realmente significan. Las [firmas de comandos heredadas](#legacy-command-signatures) de más abajo son reemplazos mecánicos. Cada una de las demás secciones describe cómo encontrar los lugares afectados en tu suite.

## Migrar con un agente de programación {#migrate-with-a-coding-agent}

Dale a tu agente la skill de migración a v10 y pídele que migre la suite a WebdriverIO v10 siguiendo esta página. La skill es el procedimiento: qué buscar, qué codemod ejecutar y cuándo detenerse. Esta página es la fuente de verdad para cada cambio incompatible.

Instálala desde el proyecto que estás actualizando. La [CLI de skills](https://skills.sh) lee [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) de este repositorio y la escribe en el directorio de skills de los agentes que elijas:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` instala esta skill. Las skills para trabajar en el repositorio de WebdriverIO están marcadas como internas y no se ofrecen. La CLI pregunta para qué agentes instalar y escribe la skill en el directorio del proyecto de cada agente. También puedes adjuntar ese archivo al chat.

Los selectores estrictos y las listas `specs` / `exclude` sin prefijo en las capabilities solo aparecen cuando se ejecuta la suite. La skill no puede decidirlos solo a partir del código fuente.

## Node.js {#nodejs}

WebdriverIO v10 requiere Node.js 22.23.4, 24.22.1 o 26.12.1, o una versión posterior de estas líneas. Son las primeras versiones con el [almacén de CA actualizado](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) por el compromiso de la CA intermedia de eMudhra. Node.js 18 y 20 ya no son compatibles, y Node.js 23 y 25 no son compatibles. La CI cubre Node.js 22, 24 y 26.

## Tests de componentes {#component-tests}

El browser runner sigue funcionando en Chrome 90, Edge 90, Firefox 90 y Safari 14.1 o posteriores. Consulta [Compatibilidad de navegadores](/docs/component-testing#browser-support).

El código que se pasa a `browser.execute` se mantiene en ES2021, para que pueda ejecutarse en navegadores más antiguos bajo prueba. Ese mínimo no ha cambiado.

## Mocha {#mocha}

`@wdio/mocha-framework` y `@wdio/browser-runner` dependen de [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). Mocha 12 necesita Node.js `^20.19.0 || >=22.12.0`, lo cual queda cubierto por el mínimo de v10 de Node.js 22.23.4.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` ya no existe. Mocha eliminó el flag `--compilers`, obsoleto desde hace tiempo, por lo que los mapeos de compiladores que queden se ignoran. Carga transpiladores u otros archivos de configuración con `mochaOpts.require`.

WebdriverIO sigue el timeout de Mocha: `this.timeout()` en un test o hook, y `mochaOpts.timeout: 0`, que desactiva el timeout. En v9, WebdriverIO ignoraba `this.timeout()` en un test, y desde la 9.22 `mochaOpts.timeout: 0` hacía fallar todos los tests ("Timeout after -3ms"). El argumento `retry` de WebdriverIO no vuelve a ejecutar un test tras un timeout. Consulta [Timeouts de Mocha y los hooks de WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), también para `mochaOpts.parallelMode`. Nuevo en v10: [tests en paralelo dentro de un archivo spec](./ParallelTests.md) con `mochaOpts.parallelMode` o `cucumberOpts.parallelMode`, y [`@wdio/vitest-framework`](./VitestFramework.md) para ejecutar specs de Vitest con `framework: 'vitest'`.

`failHookAffectedTests` tiene `true` como valor predeterminado. Un hook `before` o `beforeEach` que falla hace fallar los tests que ese hook omitió. Establece `mochaOpts.failHookAffectedTests` en `false` para informar solo del hook.

El título de un hook lleva la descripción o el nombre de la función del hook, como en Mocha: `"before each" hook: login for "my test"` para `beforeEach('login', fn)` o `beforeEach(function login () {})`, o ningún nombre para un hook anónimo: `"before each" hook for "my test"`. En v9 llevaba `wrappedHook`, el nombre del wrapper de WebdriverIO. Ves este título en el error de un test que un hook fallido omitió, y en los nombres de los hooks de nivel raíz, por ejemplo en Allure.

Usa `expect-webdriverio` 8, consulta [expect-webdriverio 8](#expect-webdriverio-8). Mocha puede cargar ese paquete dos veces en un mismo proceso; este comparte el estado de las aserciones entre esas copias ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Cambios de Mocha 12 que pueden filtrarse a través de `mochaOpts`:

- `grep` acepta flags modernos de RegExp.
- `ui` sigue siendo `bdd`, `tdd`, `qunit` o `exports`. Las interfaces personalizadas deben mantener el sufijo `*-bdd`, `*-tdd` o `*-qunit`.
- `parallel` sigue sin ser compatible. WDIO se encarga del paralelismo de specs; el pool de workers de Mocha dará un error si lo activas.

Mocha 12 es ESM-first (`"type": "module"`). El `require('mocha')` programático sigue funcionando en Node 22 mediante `require(esm)`. La CLI de Mocha de WDIO (`wdio run … --mochaOpts.*`) no cambia; la propia CLI de Mocha ahora usa `util.parseArgs` en lugar de yargs.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` depende de [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

Cucumber 13 requiere Node.js 22, 24 o 26 o posterior. No funciona en Node.js 20, 23 ni 25. El paquete del framework declara el rango de v10, que también excluye Node.js 23 y 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` no tiene alias. Establecerlo lanza un error, para que un filtro olvidado no pueda ejecutar silenciosamente todos los escenarios.

Cucumber 13 ya no exporta `Cli`. Las ejecuciones programáticas pasan por `runCucumber` de `@cucumber/cucumber/api`, que es lo que el adaptador ya usa.

Otros cambios incompatibles de Cucumber 13 (rutas de formateadores ambiguas, workers paralelos, `BeforeAll` / `AfterAll`) se describen en la [guía de actualización de Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` y perfiles {#strict-and-profiles}

`cucumberOpts.strict` tiene `true` como valor predeterminado, como en Cucumber: un paso pendiente hace fallar la ejecución, y los reporters siguen mostrando el paso como pendiente. Establece `strict: false` para mantener el comportamiento de v9.

Se usan los valores de un perfil o archivo de configuración de Cucumber: el archivo de `cucumberOpts.file` o, sin él, el archivo predeterminado de Cucumber en la carpeta de trabajo (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` o `.yml`). Un valor en `cucumberOpts` tiene prioridad sobre el perfil; antes, los valores predeterminados de WebdriverIO (por ejemplo `retry: 0`) también tenían prioridad, así que un perfil solo podía establecer unas pocas opciones. También se cargan las listas `require` e `import` del perfil, junto con las de `cucumberOpts`. No se usan `paths`, `requireModule` ni `loader` del perfil, y el worker registra una advertencia: usa `specs` y `cucumberOpts.requireModule` (WebdriverIO tiene su propio loader de TypeScript). Tampoco se carga una carpeta en el `require` o `import` del perfil, con una advertencia: usa un glob como `features/support/**/*.js`. Elimina un archivo de configuración de Cucumber que no uses, o establece `cucumberOpts.file: false`.

### Hooks `BeforeAll` y `AfterAll` {#beforeall-and-afterall-hooks}

Un `BeforeAll` / `AfterAll` de Cucumber ahora se informa como un hook de la feature, haya pasado o fallado (antes, uno fallido no aparecía en ningún informe). Los comandos del navegador y los logs de consola de su cuerpo pertenecen al hook: los de un `AfterAll` estaban antes en el último paso del último escenario. Allure muestra cada uno como un fixture de la feature (establece `disableMochaHooks: true` para ocultar los que pasan), y `@wdio/json-reporter` lo lista en los `hooks` de la feature. Los hooks propios de WebdriverIO `beforeFeature` / `afterFeature` no se informan.

### Uid de la feature {#feature-uid}

El uid de una feature de Cucumber es la ruta del archivo de feature desde `rootDir`, no el nombre del archivo: `features/admin/login.feature:1:1` en lugar de `login.feature:1:1`. Dos archivos de feature con el mismo nombre en carpetas distintas ya no comparten uid. El `parent` y el `fullTitle` de un escenario usan este uid. `%`, `:` y `#` en la ruta se codifican como `%25`, `%3A` y `%23`, así que `uid.split(':')[1]` sigue siendo la línea y un `#` solo inicia un número de parte. En specs agrupadas con orden aleatorio, una feature que vuelve a comenzar tiene el uid de suite `<uid>#2`.

Con `scenarioLevelReporter: true`, el `historyId` de Allure proviene de `fullTitle`, por lo que el historial de Allure de cada escenario vuelve a empezar con este cambio. También vuelve a empezar cuando cambia `rootDir` o la ruta del archivo de feature. Para mantener un único historial para archivos de configuración en carpetas distintas, establece el mismo `rootDir` en cada uno de ellos.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` depende de [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). Jasmine 6 se prueba en Node.js 20, 22 y 24. El mínimo de v10 de Node.js 22.23.4 ya cubre ese rango.

Se eliminó `jasmineNodeOpts`. Configura Jasmine con `jasmineOpts`. Establecer `jasmineNodeOpts` lanza un error:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` ya no se lee. Usa `jasmineOpts.stopOnSpecFailure`. Un `failFast` olvidado no detiene la suite. El `failFast` de Cucumber es una opción distinta y sigue funcionando.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

Se eliminó `jasmineOpts.stopSpecOnExpectationFailure`. Usa `jasmineOpts.oneFailurePerSpec`. Establecer la clave antigua lanza un error:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Los matchers síncronos de Jasmine vuelven a ser síncronos. En v9, el `expect` global era el `expectAsync` de Jasmine, así que `expect(1).toBe(1)` devolvía una promesa. En v10, los matchers integrados de Jasmine y los matchers que añades con `jasmine.addMatchers` devuelven `undefined`. Los matchers de WebdriverIO, los matchers asíncronos de Jasmine y los matchers de `jasmine.addAsyncMatchers` siguen devolviendo una promesa, así que sigue usando `await` con ellos. No necesitas cambiar `await expect($('#logo')).toBeDisplayed()` por `expectAsync()`: el `expect` global envía los matchers de WebdriverIO a `expectAsync` por ti. `await expect(1).toBe(1)` sigue funcionando.

Una aserción síncrona fallida sin `await` ahora hace fallar la spec. En v9, era una promesa rechazada: si nada la esperaba, la spec podía pasar, con solo un rechazo no gestionado en el log. Tras la actualización, revisa las specs que empiecen a fallar. Tenían un fallo oculto en v9, y la corrección está en el test o en la aplicación, no en la llamada a `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: pasaba incluso cuando no se llamaba a `onSave`
    // v10: falla cuando no se llama a `onSave`
    expect(onSave).toHaveBeenCalled()
})
```

El resultado de un matcher síncrono ahora es `undefined`, así que `.then()` o `.catch()` sobre él lanza un `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Otros efectos de este cambio:

- `oneFailurePerSpec` ahora detiene la spec en su primera aserción fallida: de inmediato para un matcher síncrono, y cuando la promesa se resuelve para un matcher asíncrono con `await`.
- Los matchers de spies de Jasmine funcionan sin `await`. En v9, `toHaveBeenCalled`, `toHaveSpyInteractions` y `toHaveNoOtherSpyInteractions` fallaban con "Does not take arguments", y un spy no llamado pasaba sin `await`.
- `jasmine.addMatchers` ya no se reemplaza, así que Jasmine ya no muestra su advertencia "Monkey patching detected".

Un `afterAll` que falla ahora hace fallar la ejecución. En v9, el reporter mostraba el hook fallido, pero la ejecución seguía pasando. Un archivo spec que empiece a fallar de este modo tenía un fallo oculto en v9: corrige el hook.

`toHaveSize` tiene dos significados. Sobre un valor de WebdriverIO, es el matcher de WebdriverIO y comprueba el tamaño del elemento: un elemento, un array de elementos (incluido el resultado de `$$().filter()`), un `Element[]`, un elemento multi-remote, un browser, un browsing context, un mock, el wrapper `some()` o una promesa como un `$()` encadenable. Sobre cualquier otro valor, es el matcher de Jasmine y comprueba la longitud. En v9, siempre se ejecutaba el matcher de Jasmine.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, síncrono
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, asíncrono
```

Los tipos siguen las mismas reglas. `@wdio/jasmine-framework` ahora tipa el `expect` global con los matchers de Jasmine, más los matchers de WebdriverIO y los matchers asíncronos de Jasmine, que devuelven una promesa. Elimina `expect-webdriverio/jasmine-wdio-expect-async` de `types` en tu `tsconfig.json`, porque tipa todos los matchers como asíncronos. Añade `jasmine` si no está:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` y `expect.multiRemote()` ahora también funcionan en specs de Jasmine. Antes, no estaban en el `expect` de Jasmine en tiempo de ejecución.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` y `@wdio/browser-runner` requieren `expect-webdriverio` 8 como dependencia peer. En v9, era `expect-webdriverio` 5, 6 o 7. Si tu `package.json` lista `expect-webdriverio`, actualízalo a la versión 8 en el mismo cambio que los paquetes `@wdio/*`.

`expect-webdriverio` 8 tiene sus propios cambios incompatibles. Su [guía de migración de v7 a v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) lista cada cambio y su reemplazo. Desde `expect-webdriverio` 5 o 6, lee también su [guía de migración de v5 a v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): la versión 8 elimina las APIs que se marcaron como obsoletas entre la 5.6.9 y la 6.0.0. La versión 7 no tiene guía de migración. Añade compatibilidad con multi-remote, y `toMatchSnapshot()` y `toMatchInlineSnapshot()` sobre `$$()` ahora almacenan el `outerHTML` de cada elemento: actualiza esos snapshots. Estos son los cambios con más probabilidad de afectar a una suite de tests:

- `toHaveText` sobre `$$()` compara los elementos índice por índice. Un array esperado en un orden distinto al de la página falla. Usa el orden de la página, `expect.oneOf()` o `expect.arrayContaining()`.
- Un array de valores esperados sobre un único elemento hace fallar `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` y `toHaveElementClass`. Usa `expect.oneOf()`. Para `toHaveElementClass`, un array significaba "tiene alguna de estas clases": usa `expect.oneOf()`, o una aserción por cada clase cuando el elemento debe tenerlas todas.
- Un matcher de lista (`expect.arrayContaining()`, `expect.arrayOf()`) sobre un único elemento, o con `some()`, lanza un error. Sobre `$$()`, compara los valores de todos los elementos a la vez.
- Un atributo o propiedad ausente nunca coincide, tampoco con un matcher que acepta la ausencia de valor, como `expect.not.stringContaining()`.
- `URL`, `Set`, `Map` y los valores binarios se comparan por su contenido. Una aserción que pasaba por error ahora puede fallar.
- Los tipos auxiliares ya no son globales. Un archivo que usa `Test`, `TestResult`, `Scenario` o `WdioCustomMatchers` sin un import falla con `Cannot find name`: usa `Frameworks.Test`, `Frameworks.TestResult` y `Frameworks.Scenario` de `@wdio/types`, y `ExpectWebdriverIO.Matchers`.
- Se eliminaron `setFeatureFlags()` y la opción `featureFlags`.
- Se eliminaron estas APIs obsoletas: `setOptions` (usa `setDefaultOptions`), `getConfig` (usa `getDefaultOptions`), `matchers` (usa `wdioCustomMatchers`), `toHaveAttr` (usa `toHaveAttribute`), `toHaveClass` (usa `toHaveElementClass`), `toBeRequestedWithResponse()` (usa `toBeRequestedWith({ response })`) y `expect-webdriverio/types` (usa `expect-webdriverio/expect-global`).
- Los hooks `beforeAssertion` y `afterAssertion` reciben el nombre del alias que llamó el test, para `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` y `toBeRequested`. En v9, recibían el nombre del matcher detrás del alias, por ejemplo `toExist` para `toBeExisting`.
- En un browser multi-remote, pasa el resultado de `$$()` a `expect`. Un array normal como `[...elements]` o `Array.from(elements)` no se reconoce como elementos, y la aserción falla.

En un browser multi-remote, una aserción comprueba cada instancia, y `expect.multiRemote()` da un valor esperado por instancia. Consulta [Aserciones multiremote](/docs/multiremote#assertions).

`autoAssertOnTestEnd: false` ahora tiene efecto. v9 lo ignoraba, así que los fallos de aserciones suaves siempre hacían fallar el test. Si lo estableces, llama a `expect.assertSoftFailures()` en tus tests, o elimina la opción: de lo contrario, un fallo de aserción suave ya no hace fallar el test.

## Paquetes de drivers {#driver-packages}

WebdriverIO v10 inicia Firefox, Edge y Safari con `geckodriver` 8, `edgedriver` 8 y `safaridriver` 3. En v9, usaba `geckodriver` y `edgedriver` 6 o 7, y `safaridriver` 1 o 2. WebdriverIO los instala, así que no los listas tú. Si tu `package.json` lista alguno de ellos, actualízalo en el mismo cambio que los paquetes `@wdio/*`.

`geckodriver` y `edgedriver` toman `@wdio/logger` como dependencia peer, así que registran a través del logger de tu instalación de WebdriverIO. En v9, `geckodriver` y `edgedriver` traían su propia copia de `@wdio/logger`, y esa segunda copia vaciaba el archivo de log en `outputDir`. Ejecuta `npm ls @wdio/logger`: todas las copias deberían ser de la versión 10. Un plugin o servicio que todavía dependa de la versión 9 tiene el mismo efecto.

Las [notas de actualización de drivers](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) listan todos los cambios. Estos cambios pueden afectar a un proyecto de WebdriverIO:

- Las descargas de drivers usan `HTTPS_PROXY` y `HTTP_PROXY`. En v9, las descargas de `geckodriver` y `edgedriver` las ignoraban. Si hay un proxy configurado en tu entorno pero se debe acceder directamente a la CDN del driver, añade su host a `NO_PROXY`.
- `geckodriver` ya no lee `GECKODRIVER_FILEPATH`. Usa `GECKODRIVER_PATH`.
- `wdio:edgedriverOptions` y `wdio:safaridriverOptions` aceptan `spawnOpts`, como hace `wdio:chromedriverOptions`.

## Descargas de navegadores {#browser-downloads}

En v9, WebdriverIO extraía por sí mismo los archivos zip de Chrome, Chromium y Chromedriver. En v10 usa el comando del sistema `unzip` en Linux y macOS (`tar.exe` o PowerShell en Windows). Las imágenes de Docker ligeras, como `node:24-slim`, no lo tienen: instálalo, consulta [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

En v9, las descargas de Chrome, Chromium, Firefox y Chromedriver usaban `HTTPS_PROXY` y `HTTP_PROXY`. En v10 solo los usan cuando `proxy-agent` está instalado en tu proyecto, o cuando Node.js se ejecuta con `NODE_USE_ENV_PROXY=1`. WebdriverIO registra una advertencia cuando hay una variable de proxy establecida pero la descarga la ignoraría. Consulta [Proxy para descargas de navegadores y drivers](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Proxy con `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

WebdriverIO v10 usa `undici` 8. En v9, usaba `undici` 6. Si tu configuración llama a `setGlobalDispatcher` desde tu propio `undici`, actualiza ese paquete a la versión 8. WebdriverIO no ve un dispatcher que establezca `undici` 6, o `undici` 7 anterior a la 7.27: sus peticiones entonces omiten ese proxy, sin ningún error.

## Perfil de Chrome en Windows {#chrome-profile-on-windows}

En v9, un worker del testrunner en Windows daba a Chrome la carpeta de perfil `wdio-chrome-<worker id>-<time>` en `outputDir` (o en la carpeta temporal) cuando tus capabilities no establecían `--user-data-dir`. La carpeta permanecía en disco tras la ejecución, y dos sesiones de un mismo worker, por ejemplo las instancias de un worker multi-remote, podían obtener la misma carpeta.

En v10, WebdriverIO no añade ninguna carpeta de perfil. ChromeDriver da a cada sesión su propio perfil temporal en la carpeta temporal del sistema, también después de `reloadSession()`, como en Linux y macOS. Para conservar un perfil, por ejemplo sus volcados de fallos de `Crashpad`, establece tu propio `--user-data-dir`. WebdriverIO nunca lo cambia ni lo elimina. Da a cada sesión su propia carpeta: el launcher lee las capabilities del archivo de configuración una sola vez, así que establece la carpeta en `beforeSession`, que se ejecuta en cada worker:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

Estas carpetas permanecen en disco tras la ejecución: elimínalas cuando ya no las necesites.

En una configuración multi-remote, `capabilities` tiene una entrada por cada instancia: haz lo mismo para cada `capabilities[name].capabilities`. Con capabilities W3C, usa `capabilities.alwaysMatch`.

## Global multi-remote {#multi-remote-global}

Se eliminó el global en minúsculas `multiremotebrowser`, de `@wdio/globals` y también de los globales de `eslint-plugin-wdio`. Usa `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

`specs` y `exclude` en las capabilities ya no se leen. Usa `wdio:specs` y `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Las claves de configuración de nivel superior siguen siendo `specs` y `exclude`. Una lista sin prefijo olvidada en una capability no selecciona archivos para esa capability. La capability usa entonces los `specs` y `exclude` de nivel superior.

Se eliminaron los alias `tunnelIdentifier` y `parentTunnel` de los tipos de opciones de Sauce Labs. Usa `tunnelName` y `tunnelOwner`.

## `--shard` {#--shard}

`--shard` empieza en uno. En v9, `--shard 0/4` no ejecutaba ninguna spec y pasaba, y `--shard 0/1` ejecutaba todas las specs. Ahora ambos fallan con `the "shard.current" value has to be an integer between 1 and "shard.total"`. Una matriz de CI con un índice basado en 0 debe usar del 1 al 4.

## TypeScript {#typescript}

Se eliminaron los tipos `Element`, `MultiRemoteBrowser` y `MultiRemoteElement` exportados por `webdriverio`. Usa el namespace global `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` ahora declara `then`, y `ChainablePromiseArray` declara `then`, `catch` y `finally`. Los tipos encadenables describen el valor antes de `await`. Ya no encajan con el valor esperado:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Tipa el valor esperado como `WebdriverIO.Element` o `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Ambos tipos encadenables ahora cumplen `T extends PromiseLike<unknown>`. Un tipo condicional que comprueba `PromiseLike` toma otra rama para `$()` y `$$()` que en v9. Por ejemplo, `Awaited<ChainablePromiseElement>` ahora es `WebdriverIO.Element`, y `Awaited<ChainablePromiseArray>` es `WebdriverIO.ElementArray`.

Las propiedades de un `$$()` sin `await` cambiaron de tipo. Están disponibles de inmediato, antes de que la consulta se resuelva, así que léelas sin `await` ni `.then()`:

| Propiedad | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | el padre, no una promesa (ver abajo) |
| `foundWith` | ninguno | el comando que encontró la lista, p. ej. `$$` o `custom$$` |
| `props` | ninguno | los argumentos adicionales de ese comando |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

En una consulta encadenada como `$('form').$$('input')`, `parent` es el encadenable `$('form')` hasta que la lista se resuelve, y el elemento resuelto después de eso. Espera la lista con `await` antes de usar `parent` como elemento.

En tiempo de ejecución, `filter()`, `filterSeries()` y `slice()` sobre una lista `$$()` devuelven una lista de elementos, no un array normal. El resultado conserva `selector`, `foundWith`, `parent` y `props` de la lista de origen. En v9, `filter()` devolvía un array normal sin estas propiedades. Los tipos todavía no lo reflejan: `filter()` y `filterSeries()` están declarados para devolver `Promise<WebdriverIO.Element[]>`, y `slice()` devuelve `WebdriverIO.Element[]`, así que TypeScript informa un error cuando lees estas propiedades en el resultado.

WebdriverIO no vuelve a ejecutar la consulta para la propia lista derivada: un índice más allá de su final no espera a más coincidencias, y nunca devuelve un elemento que el filtro excluyó. Sus miembros siguen siendo los elementos de la consulta de origen, con su `selector` e `index` originales. Si un miembro queda obsoleto, WebdriverIO lo vuelve a obtener de la consulta de origen en ese índice, lo que puede ser otro elemento si la página cambió. El código que vuelve a ejecutar la consulta de una lista a partir de sus propiedades, por ejemplo `parent[foundWith](selector, ...props)`, obtiene la lista completa, no la filtrada.

Los paquetes publicados establecen `typeScriptVersion` en 6.0.3, coincidiendo con la versión de TypeScript con la que compila este repositorio.

`browser.mock()` acepta el `URLPattern` de `urlpattern-polyfill` y el `URLPattern` nativo (global en Node.js 24, y tipado por la biblioteca `dom` de TypeScript 6).

TypeScript 6 marca como obsoletos `"moduleResolution": "node"` y `"baseUrl"`, y hace que `strict` sea el valor predeterminado. `create-wdio` ahora genera `"moduleResolution": "bundler"` para proyectos ESM y `"NodeNext"` para proyectos CommonJS. Si actualizas TypeScript en un proyecto existente, cambia estas opciones en tu `tsconfig.json`.

Para un proyecto ESM:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

Para un proyecto CommonJS, usa `NodeNext` para ambas opciones, como hace `create-wdio`:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6 también cambia el valor predeterminado de `types` a `[]`, así que ya no carga todos los paquetes `@types/*` instalados. Si tu `tsconfig.json` no tiene una lista `types`, globales como `describe` e `it` de Mocha fallan con `Cannot find name`. Lista los paquetes de tipos que usan tus tests, como hace `create-wdio`. Por ejemplo, con Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` escribe `compilerOptions.target` y `compilerOptions.lib` como `es2024`. Comprobar los tipos de ese archivo requiere TypeScript 5.7 o posterior. `tsx`, que ejecuta la configuración y los tests, no comprueba tipos, así que un compilador más antiguo solo importa cuando ejecutas `tsc` tú mismo.

Un `tsconfig.json` existente no se reescribe. Una configuración generada que extiende otra configuración conserva el `target` y el `lib` de la configuración padre.

En el hook `afterAssertion`, el tipo de `params.result` ahora es `{ pass, message }`, tal como lo proporcionan los matchers. En v9, el tipo era `{ result, message }`, pero `params.result.result` siempre era `undefined` en tiempo de ejecución. Lee `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` es `true` cuando el valor coincide con el valor esperado, también con `.not`. Por tanto, con `.not`, la aserción pasa cuando `pass` es `false`. El hook no indica si el test usó `.not`.

## Hooks de comandos {#command-hooks}

Un comando de elemento ejecuta los hooks `beforeCommand` y `afterCommand` una vez, con los argumentos del comando. En v9, los ejecutaba 2 o 3 veces, y la primera llamada recibía `[]` como `args`. Un comando que se ejecuta dentro de otro (por ejemplo `getElementText` en `getText`) sigue teniendo su propio par. Los hooks no se ejecutan para la función de evento `emit`. Un hook que cuenta comandos o mide su tiempo ve cada comando una vez.

Para un comando de elemento, `beforeCommand` se ejecuta antes de que WebdriverIO espere al elemento, así que el elemento todavía puede no existir ahí. `afterCommand` se ejecuta después de la espera y de cualquier reintento, con el resultado o el error del último intento. Un hook que necesite el elemento encontrado usa `afterCommand`.

Un comando modificado con `overwriteCommand()`, y una consulta encadenada sobre una promesa (`$('a').$('b')`), todavía pueden ejecutar los hooks más de una vez.

## Reporters {#reporters}

El evento `result` del navegador se reenvía a los reporters como `client:afterCommand`. Ese payload y el tipo `AfterCommandArgs` ya no tienen una propiedad `name`. Lee `command` en su lugar. Los comandos personalizados ya enviaban `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Reporters personalizados con Cucumber {#custom-reporters-with-cucumber}

En una ejecución secuencial, Cucumber ahora envía `test:end` después de cada paso (o de cada escenario con `scenarioLevelReporter`), así que `onTestEnd` se ejecuta como con Mocha y Jasmine. Un intento de escenario que Cucumber vuelve a ejecutar con `scenarioLevelReporter` termina con `onTestRetry` y no recibe `onTestEnd`. Termina tu trabajo para un test en `onTestEnd`, y para un intento de ese tipo en `onTestRetry`. Un reporter que hace este trabajo en `onTestPass` u `onTestFail` además de en `onTestEnd`, porque Cucumber no enviaba `onTestEnd`, ahora lo hace 2 veces.

El paso que falla en un intento que Cucumber vuelve a ejecutar ahora llama a `onTestRetry`, no a `onTestFail`. WebdriverIO elimina ese intento de `this.counts` antes de llamar a `onSuiteRetry`. Consulta [Reporter personalizado](/docs/customreporter).

### Allure {#allure}

Se eliminó `addEnvironment(name, value)` de `@wdio/allure-reporter`. No tenía ningún efecto. Establece las filas de entorno con [`reportedEnvironmentVars`](/docs/allure-reporter) en las opciones del reporter de Allure.

### JSON reporter {#json-reporter}

`state.failed` cuenta solo el último intento de un test reintentado. En v9, contaba cada intento fallido. Con `retries` de Mocha, `retry` de Cucumber con `scenarioLevelReporter` y `retry` de Vitest, los intentos anteriores permanecen en `suites[].tests` con `state: 'failed'` y `retried: true`: omítelos cuando tu script cuente tests. Con `retry` de Cucumber a nivel de paso, los intentos anteriores no están en el archivo. Con Vitest, un hook de un intento reintentado, y un hook cuyo error es el fallo de su test, no cuentan en `state.failed`.

### JUnit reporter {#junit-reporter}

En una ejecución multi-remote, el `classname` de un caso de test y la propiedad `capabilities` nombran cada instancia y su navegador, por ejemplo `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. En v9, esta parte estaba vacía (`.a_test_case`). Actualiza los filtros sobre estos valores. El historial de estos tests en tu herramienta de CI vuelve a empezar una vez.

### Cucumber JSON reporter {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` se trasladó al repositorio de WebdriverIO como [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). El paquete de la comunidad es solo para v9: instala `@wdio/reporter` 9 y `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` sigue igual: WebdriverIO carga `@wdio/cucumberjs-json-reporter` para ese nombre. Reemplaza los imports en tus archivos de pasos:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Las opciones son las mismas. Los archivos JSON siguen más fielmente el formato JSON de Cucumber. Revisa las herramientas y scripts que los leen:

- El `id` del escenario es `<feature id>;<scenario id>`, y `<feature id>;<rule id>;<scenario id>` para un escenario dentro de un `Rule:`, como en el formato JSON de Cucumber. Antes, las partes no tenían separador.
- El `id` de la feature conserva caracteres como `:` y `/` (solo los espacios se convierten en `-`), como en el formato JSON de Cucumber. Los nombres de los archivos JSON no cambian, pero una parte de feature de más de 200 bytes (por ejemplo, muchos caracteres no ASCII) se recorta y termina con un hash (Linux permite 255 bytes en un nombre de archivo), y un nombre de dispositivo de Windows como `con` empieza con `_`.
- El `keyword` de la feature y del escenario son las palabras clave del archivo, por ejemplo `Scenario Outline` o `Fonctionnalité`, como en el formato JSON de Cucumber. Antes, siempre eran `Feature` y `Scenario`.
- Los escenarios y los pasos tienen una `line`.
- Las etiquetas son `{ name, line }`, como en el formato JSON de Cucumber; las etiquetas de un escenario reciben la línea del archivo de feature. Antes, eran objetos internos de Cucumber con `location`, `id` o `astNodeId` (aleatorio en cada ejecución), y las etiquetas de un escenario no tenían línea.
- Los hooks son pasos con `hidden: true` y sin `name`. Antes, un hook tenía un `name` vacío.
- Un argumento doc string es `{ content, line }`. Antes, era el texto del doc string.
- Un hook que Cucumber omite (tras un hook fallido, o un hook que devuelve `'skipped'`) tiene el estado `skipped`, y un hook que devuelve `'pending'` tiene `pending`, como en el formato JSON de Cucumber. Antes, eran `passed`.
- El estado de un paso ambiguo es `ambiguous`, como en el formato JSON de Cucumber, y su `error_message` lista las definiciones de pasos que coinciden. Antes, era `skipped` sin motivo, o `failed` con `cucumberOpts.failAmbiguousDefinitions`.
- El estado de un paso no definido es `undefined`. Antes, era `failed`, o `pending` con `cucumberOpts.ignoreUndefinedDefinitions`.
- Un escenario que Cucumber vuelve a ejecutar (`cucumberOpts.retry`) tiene solo los pasos de su último intento. Antes, tenía los pasos de todos los intentos.
- Con `cucumberOpts.tagsInTitle`, los nombres de la feature y del escenario, los ids y los nombres de archivo no llevan etiquetas.
- Cuando un worker ejecuta varios archivos de feature (specs agrupadas), el reporter escribe un archivo por cada feature. Antes, todos los escenarios iban al archivo de la primera feature.
- En una sesión multi-remote, los metadatos provienen de la primera instancia.

Esto faltaba o estaba mal antes: los pasos `*`, la palabra clave de los pasos `But`, los adjuntos del hook `before` de WebdriverIO, un objeto adjuntado como `text/plain` (es texto JSON, no `[object Object]`) y una cadena JSON adjuntada como `application/json` (se queda tal cual, no se codifica una segunda vez). Las palabras clave de los pasos siguen la cabecera `# language:` del archivo de feature, y luego `cucumberOpts.language` (la opción `language` del reporter solo cuando `cucumberOpts.language` no está establecido). Con `cucumberOpts.scenarioLevelReporter: true`, el reporter no escribe ningún archivo y registra una advertencia: el formato necesita los pasos.

### Video reporter {#video-reporter}

`wdio-video-reporter` se trasladó al repositorio de WebdriverIO como [`@wdio/video-reporter`](/docs/video-reporter). El paquete de la comunidad es solo para v9: instala `@wdio/reporter` 9 y `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

El paquete de la comunidad instalaba ffmpeg por sí mismo. `@wdio/video-reporter` no lo hace: [instala ffmpeg](/docs/video-reporter#install-ffmpeg) en cada máquina que ejecute los tests, también en la CI y en las imágenes de Docker, o establece la opción `ffmpegPath` o la variable de entorno `FFMPEG_PATH`. Sin ffmpeg, el reporter registra una advertencia y no genera vídeo.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` sigue igual: WebdriverIO carga `@wdio/video-reporter` para ese nombre. Reemplaza los imports de `wdio-video-reporter` por `@wdio/video-reporter`. Las opciones son las mismas, con estos cambios:

- `snapshotCommands` usa la última parte de los endpoints de W3C WebDriver. El valor predeterminado antiguo también listaba nombres del JSON Wire Protocol como `buttonup`, `moveto`, `keys` o `accept_alert`. Estos nombres nunca coinciden con un comando de v10. Usa los nombres de la [lista predeterminada](/docs/video-reporter#snapshotcommands), por ejemplo `actions`, `value` o `accept`.
- En una sesión WebDriver BiDi, el reporter también captura un fotograma después de `url`, `back`, `forward`, `refresh` y `actions`.
- En una sesión WebDriver BiDi, el reporter captura los fotogramas con WebDriver BiDi, y el siguiente comando espera al fotograma del comando anterior (unos 50 a 70 ms en Chrome), para que cada fotograma muestre la página de su comando. Antes, en Chrome, una captura de pantalla al inicio de una navegación de WebDriver BiDi podía hacer que el test esperara 10 segundos.
- En una sesión multi-remote, solo los comandos de la primera instancia capturan un fotograma. Antes, los comandos de cada instancia capturaban un fotograma de la primera instancia.
- Un comando `GET` solo lee la página, así que no genera fotograma, excepto con `recordAllActions`. Antes, `getUrl`, `getSize` o `getValue` generaban un fotograma, porque la última parte de su endpoint (`url`, `rect`, `value`) está en `snapshotCommands`.
- La fecha en los nombres de archivo de vídeo es `YYYY-MM-DD--HH-MM-SS-mmm` en todas las máquinas. Antes, usaba la configuración regional de la máquina.
- `videoFormat` acepta `webm` (el predeterminado) y `mp4`. Antes, `videoFormat: 'default'` generaba vídeos mp4; ahora registra una advertencia y genera vídeos webm. Usa `videoFormat: 'mp4'`.
- Con el reporter de Allure, un test sin vídeo ya no recibe un adjunto de vídeo vacío.

### HTML reporter {#html-reporter}

`wdio-html-nice-reporter` se trasladó al repositorio de WebdriverIO como [`@wdio/html-reporter`](/docs/html-reporter). El paquete antiguo es solo para v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

El nombre del reporter es `html`. Cambia el nombre en `reporters` y en los imports:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Las opciones son las mismas. Cambia también esto:

- `ReportEvents` proviene de `@wdio/html-reporter`. Los tests que todavía usan `@rpii/wdio-report-events` funcionan, porque ambos envían los mismos eventos.
- El script de línea de comandos es `node_modules/@wdio/html-reporter/build/makeReport.js`. Antes era `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- Con Cucumber, el informe cuenta escenarios, no pasos, y cuenta solo el último intento de un escenario reintentado.
- El script `makeReport.js` termina con el código de salida 1 cuando no genera un informe completo, así que un paso de CI ahora puede fallar. Antes, siempre terminaba con 0. Ahora usa su argumento de carpeta, toma el título del informe como tercer argumento y no abre ningún navegador cuando `CI` está establecido.
- Los archivos JSON no contienen credenciales. `info` conserva solo los campos que usa el informe, e `info.capabilities` conserva solo los nombres del navegador, la plataforma y el dispositivo. Las suites no tienen `hooksAndTests`, e `info.retry` es el intento del archivo spec. Revisa los scripts que leen estos archivos.

## `$` es estricto {#-is-strict}

`$` ahora representa __exactamente un__ elemento. Si el selector se resuelve en más de un elemento, el comando lanza un `StrictSelectorError` en lugar de usar silenciosamente la primera coincidencia:

```js
// v9 — hace clic en el primer botón, aunque haya 12
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Esto coincide con los [locators de Playwright](https://playwright.dev/docs/locators#strictness). Cypress es distinto: sus consultas pueden resolverse en varios elementos, y son los comandos de acción como [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) los que rechazan por defecto un sujeto con varios elementos. Un selector que se resuelve silenciosamente en varios elementos es casi siempre un bug latente: pasa hoy e interactúa con el elemento equivocado en cuanto alguien añade un segundo botón a la página.

La regla se aplica a cada paso de una cadena (`$('form').$('input')`) y a cada tipo de selector que acepta `$`: selectores de cadena (incluidos los que atraviesan el shadow DOM), funciones JS, selectores móviles y referencias a estrategias personalizadas.

### Lo que no cambió {#what-did-not-change}

- `$$` sigue devolviendo cero o varios elementos.
- Los comandos auxiliares dedicados `custom$`, `shadow$` y `react$` no son estrictos: siguen devolviendo su primera coincidencia, al igual que sus equivalentes `$$`.
- Un selector que no coincide con nada sigue devolviendo un elemento resuelto de forma diferida, así que `waitForExist` y la [espera automática](/docs/autowait) se comportan como antes.
- Pasar una referencia de elemento, p. ej. `$(await browser.getActiveElement())`, siempre hace referencia a un único nodo y nunca se comprueba.

### Cómo auditar tu suite {#how-to-audit-your-suite}

No hay codemod para esto: solo tú puedes saber si una segunda coincidencia es un bug o es intencionada. Dos enfoques prácticos:

1. __Ejecuta tu suite.__ Cada infracción lanza un error con el selector y el número de coincidencias, lo que normalmente basta para corregirlo en el momento.
2. __Comprueba de antemano los selectores amplios.__ Para cada `$(...)` genérico de tus page objects, imprime con cuántos elementos coincide realmente:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` es demasiado amplio
   ```

Luego, o bien acota el selector (idealmente hacia una consulta orientada al usuario como `$('button=Submit')` o `$('aria/Submit')`, consulta [Selectores](/docs/selectors)), o bien indica explícitamente que quieres la primera coincidencia:

```js
await $('button[type="submit"]').click()
// ...o, si realmente te refieres al primero
await $$('button')[0].click()
```

### Desactivarlo {#opting-out}

Para una sola consulta:

```js
await $('button', { strict: false }).click()
```

Para todo un proyecto, restaurando el comportamiento de v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Un elemento recuerda cómo se consultó, así que volver a obtenerlo (tras una referencia de elemento obsoleta, o mediante `waitForExist`) mantiene el carácter estricto de la llamada original.

:::info

Internamente, un `$` estricto emite una petición `findElements` en lugar de `findElement`, ya que contar las coincidencias es la única forma de aplicar la regla. En ambos casos es un único viaje de ida y vuelta, pero es visible para servicios personalizados y mocks de WebDriver que dependen del comando `findElement`.

:::

## Selectores de texto de enlace {#link-text-selectors}

En una sesión WebDriver BiDi, `=text` y `*=text` ahora coinciden solo con enlaces, como en WebDriver Classic. En v9, en una sesión BiDi, también coincidían con otros elementos, por ejemplo un `<button>` con ese texto. Un selector así ahora no encuentra ningún elemento. Para otro elemento, indica su etiqueta o usa su nombre accesible:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` también funciona. Consulta [Selectores](/docs/selectors).

## Listas de elementos antes de `await` {#element-lists-before-await}

Desde v10, `$$()` devuelve un [`ElementArray`](/docs/api/browser/$$): un array real sobre el que puedes usar `await`. En v9, un `$$()` sin `await` era una promesa.

| `$$('li')` antes de `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | funciones | funciones, hasta que la lista se carga |

Hasta que la lista se carga, `length` es una promesa, y `[...list]`, `Array.from(list)` y `for...of` lanzan `Cannot synchronously iterate over an element list that has not resolved yet`.

Lo mismo ocurre con `custom$$`, `shadow$$` y `react$$`, y con `$$()` en un browser multi-remote. Un `$()` sin `await` sigue siendo una promesa.

`await` da la misma lista, cargada y sin `then`. Entonces `length` es un número, y `for...of`, `[...list]` y `Array.from()` funcionan. Antes de `await`, puedes usar `for await`, un índice (`$$('li')[0]`), `at()`, `slice()` y los métodos de iteración asíncronos (`map`, `filter`, `forEach`, ...). Estos métodos devuelven una promesa: usa `await` con el resultado de `filter()` antes de leer un índice.

Un índice más allá del final de una lista `$$(selector)` no es `undefined`, tampoco después de `await`. Es un elemento que espera a que la lista alcance ese índice, como hace `$$('li')[5]` antes de `await`: `isExisting()` devuelve `false` y un comando como `getText()` lanza `Index out of bounds`, ambos después de `waitforTimeout`. En v9, `(await $$('li'))[5]` era `undefined`. Así que `if (list[5])` siempre es verdadero, y `list.at(5)` nunca es `undefined`. Compara el índice con `length`, que no espera:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

Después de `await`, un índice negativo, y una lista de `slice()` o `filter()`, dan `undefined` más allá del final. Antes de `await`, `list[i]` con un índice entero de 0 o más, y `at()`, dan una promesa, que siempre es truthy.

El código que espera un valor solo cuando es una `Promise`, o que lee `length` sin `await`, no lanza errores. Lee una promesa como longitud: `list.length > 0` y un bucle como `for (let i = 0; i < list.length; i++)` ven `false`, pero `if (list.length)` y `list.length !== 0` ven `true`. Usa siempre `await` con el valor. `await` sobre un valor ya cargado devuelve ese valor:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## Firmas de comandos heredadas {#legacy-command-signatures}

v9 todavía aceptaba formas posicionales antiguas y mostraba una advertencia. v10 solo acepta el objeto de opciones.

El [codemod](https://github.com/webdriverio/codemod) de v10 reescribe `addCommand` y `overwriteCommand` cuando el tercer argumento es un booleano, `getHTML(true)` y `getHTML(false)`, y `getCookies` cuando el filtro es una cadena o un array de un solo elemento. Una llamada a `getCookies` con más de un nombre se deja sin cambios, porque un filtro coincide con un solo nombre.

Instala primero el codemod. WebdriverIO no depende de él.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Usa `--parser=tsx` para archivos TypeScript.

### `addCommand` y `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Un tercer argumento booleano es un error de TypeScript. En tiempo de ejecución lanza:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` e `instances` van en ese mismo objeto de opciones. Omite el tercer argumento para adjuntar un comando al browser.

### `getCookies` {#getcookies}

Se rechazan los filtros de cadena y de array de cadenas. Pasa un [objeto de filtro de cookies](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Una llamada filtra un nombre; vuelve a llamarlo para otro nombre.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` sin argumentos sigue devolviendo todas las cookies visibles para la página.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` sin argumentos sigue incluyendo la etiqueta propia del elemento.

### `newWindow` {#newwindow}

`windowName` y `windowFeatures` ya no existen. Solo se aplicaban a WebDriver Classic. El comando sigue aceptando `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Usa `type: 'tab'` para abrir una pestaña.

En una sesión WebDriver BiDi, `newWindow()` devuelve el nuevo [browsing context](/docs/api/browsingContext) y no cambia a él. En v9 sí cambiaba. Por tanto, `browser.closeWindow()` después de `newWindow()` ahora cierra la primera pestaña, no la nueva. Ejecuta los comandos para la nueva pestaña sobre el contexto que devuelve `newWindow()`, y ciérrala con `closeWindow()` sobre ese contexto:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

En TypeScript, el tipo del resultado es `WebdriverIO.BrowsingContext | { handle, type }`, porque una sesión WebDriver Classic devuelve el handle de la ventana. En una sesión BiDi, acótalo: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

El navegador se queda en la primera pestaña. Elimina una llamada a `switchWindow()` que volvía a ella: `switchWindow` lanza un error en una sesión BiDi. Consulta [`switchToFrame`](#switchtoframe) para el modelo de browsing contexts.

### `startActivity` {#startactivity}

Solo se acepta el objeto de opciones. `appWaitPackage`, `appWaitActivity` y `optionalIntentArguments` ya no existen. Solo se aplicaban al endpoint HTTP de Appium eliminado. `mobile: startActivity` no los acepta, y pasarlos lanza un error.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## Comandos eliminados {#removed-commands}

Se han eliminado `browser.throttle` y los comandos obsoletos `touchAction`.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | La [Actions API](/docs/api/browser/action) con un puntero táctil, o los comandos móviles [`tap`](/docs/api/mobile/tap) y [`swipe`](/docs/api/mobile/swipe) |

Un gesto táctil con la Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` en inputs de fecha, hora, rango y color {#setvalue-on-date-time-range-and-color-inputs}

En un input de tipo `range`, `date`, `datetime-local`, `month`, `week`, `time` o `color`, `setValue` ahora establece el valor directamente y dispara solo los eventos `input` y `change`. En v9, vaciaba el input y escribía las teclas, así que el formato de una fecha seguía la configuración regional del navegador.

Pasa el valor en el formato del input. Un valor que el navegador no puede interpretar lanza `The browser rejected the value "<value>" for this input, which keeps its previous value.`, y lo mismo ocurre con un valor vacío en un input de rango:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Usa `2026-10-04` para una fecha, `14:30` para una hora, `#rrggbb` para un color y un número para un rango. Una app o un test que espere eventos de teclado en estos inputs no recibe ninguno.

## `uploadFile` {#uploadfile}

Se eliminó `browser.uploadFile()`. Comprimía un archivo local y lo enviaba al endpoint `file` de Selenium, que no forma parte de WebDriver ni de WebDriver BiDi. Establece un input de archivo con [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` necesita una sesión BiDi. Las rutas las abre el navegador. Una ruta relativa se resuelve respecto a `process.cwd()`. La preparación de archivos de Selenium Grid no forma parte de v10. Una suite que dependía de `uploadFile` para enviar bytes a un nodo tiene que poner el archivo donde el navegador pueda leerlo y luego llamar a `setFiles`.

En una sesión local clásica, `element.setValue('/local/path')` sigue escribiendo una ruta que el navegador local ya puede ver. El endpoint de Selenium en bruto sigue siendo `browser.file()` para los usuarios de Grid que lo llaman directamente.

## `executeAsync` {#executeasync}

Se eliminaron `browser.executeAsync` y `element.executeAsync`. Pasa una función `async` a [`execute`](/docs/api/browser/execute). El valor de retorno de la función, incluida una promesa devuelta, es el resultado del comando. El timeout `script` sigue aplicándose, también en una sesión WebDriver BiDi: un script que tarda más falla con un error `script timeout`. Para un timeout `script` mayor que [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (180 segundos por defecto), aumenta ambos.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Elimina el callback `done` de WebDriver. Un script en forma de cadena que esperaba ese callback como último argumento tiene que devolver una promesa en su lugar. En tiempo de ejecución, `executeAsync` no es una función.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` ya no es un comando público.

En una sesión WebDriver BiDi, `switchFrame` y `switchWindow` lanzan un error. Una pestaña, una ventana y un frame son un `WebdriverIO.BrowsingContext` que tú conservas. `browser.url()` navega el contexto de nivel superior inicial de la sesión y lo devuelve. `browser.newWindow()` devuelve el nuevo contexto y no cambia a él. `context.frame()` devuelve un frame hijo. `context.parent` es el frame desde el que lo abriste.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` es la cadena con la URL del documento. Navega un contexto conservado con `context.navigate(url)`. Los metadatos de carga de `browser.url()` están en `context.request`.

En una sesión Classic, sigue llamando a `switchFrame` con un elemento, o con `null` para el frame superior. Ahí se rechaza una cadena o una función.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

Se rechaza la clave del JSON Wire Protocol `page load`. Usa `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` y `script` no cambian.

## Acceso a instancias multi-remote {#multi-remote-instance-access}

Un browser multi-remote ya no almacena cada sesión como su propia propiedad. Lo mismo ocurre con un elemento multi-remote. `getInstance` y `select` son la forma de dirigirse a una sesión.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

Una ampliación de TypeScript que añade `myChromeBrowser: WebdriverIO.Browser` a `WebdriverIO.MultiRemoteBrowser` ya no se corresponde con una propiedad en tiempo de ejecución. Elimina esa ampliación y llama a `getInstance`.

Con el testrunner y `injectGlobals` activado, el nombre de la instancia sigue siendo un global (`myChromeBrowser.url(...)`). Ese global es la sesión individual. No es `browser.myChromeBrowser`.

Los resultados de los comandos se mantienen en el orden de las capabilities: la primera entrada pertenece a la primera clave del objeto de capabilities.

`browser.$$()` en un browser multi-remote devuelve un `WebdriverIO.MultiRemoteElementArray`, no un `MultiRemoteElement[]` normal. Sigue siendo un array, así que una lectura por índice como `elements[0]` sigue funcionando.

Sus métodos `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` y `reduce` son asíncronos, como en un `WebdriverIO.ElementArray`, y devuelven una promesa, también después de `await`. Lo mismo ocurre con las listas que devuelven `custom$$()`, `react$$()` y `shadow$$()`. En v9 eran los métodos síncronos de un array normal:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()` y, sobre un elemento, `shadow$()`, `nextElement()`, `previousElement()` y `parentElement()` devuelven un único `WebdriverIO.MultiRemoteElement`, como hace `$()`. En v9 devolvían un elemento por instancia en un array normal. Lee el elemento de un navegador con `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()` y, sobre un elemento, `shadow$$()` devuelven un único `WebdriverIO.MultiRemoteElementArray`, como hace `$$()`. En v9 devolvían una lista por instancia en un array normal. Cada entrada se dirige a todas las instancias. Una instancia que encuentra menos elementos no tiene elemento en ese índice:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` tiene el tipo `Selector`, como `WebdriverIO.Element['selector']`. En v9 tenía el tipo `string`, pero el valor también podía ser una función o una referencia a una estrategia personalizada. El código TypeScript que lo usa como cadena, por ejemplo `element.selector.includes('…')`, debe comprobar el tipo primero.

Se han eliminado `WDIO_ENABLE_MULTI_REMOTE_SELECT` y `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY`. `select()` está siempre disponible, y `$$()` siempre devuelve el array de elementos descrito arriba. Elimina ambas variables.

## Respuestas binarias de mocks {#binary-mock-responses}

`mock.respond()` y `mock.respondOnce()` aceptan payloads `Uint8Array` y `ArrayBuffer`, incluido un `Buffer` con polyfill en tests de componentes sin un `Buffer` global.

`mock.getBinaryResponse()` ahora está tipado como `Uint8Array | null`. Sigue devolviendo un `Buffer` en Node.js, pero devuelve un `Uint8Array` en el navegador. Para usar métodos específicos de Buffer en Node.js, convierte primero un resultado no nulo:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Mocks de red multi-remote {#multi-remote-network-mocks}

`browser.mock()` en un browser multi-remote devuelve un `WebdriverIO.MultiRemoteMock`, no un array de mocks. `respond`, `restore` y los demás métodos del mock se ejecutan en todas las instancias. Lee las peticiones capturadas del mock para un navegador. Usa el tipo `WebdriverIO.MultiRemoteMock` del namespace global `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` lanza `Multi-remote object has no instance named "<name>"` cuando el nombre no es uno de `instances`. Un mock de `browser.select('myFirefoxBrowser', 'myChromeBrowser')` lista esas instancias en ese orden, que puede diferir de `browser.instances`. No asumas que `mocks[0]` es un navegador concreto.

## Respuestas de mocks que omiten el backend {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` no llama al backend. En v9, un mock que también filtraba por `statusCode` o `responseHeaders` ignoraba ese filtro y seguía respondiendo a todas las peticiones coincidentes. En v10, `respond()` y `respondOnce()` lanzan un error, porque esos filtros solo pueden decidirse a partir de la respuesta del backend.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Para mantener el filtro, omite `fetchResponse` para que el mock obtenga la respuesta, compruebe el estado o las cabeceras y luego reemplace el cuerpo.

## Mocks y `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` restaura los mocks de la sesión antigua. Dejan de responder peticiones, sus `calls` se vacían, y `respond()`, `abort()` o `request()` sobre ellos lanzan `This can't be done on restored mock`. En v9, `calls` seguía siendo legible tras la recarga. Lee `calls` antes de la recarga y vuelve a crear los mocks después.

## Referencias de elementos {#element-references}

Los ids de elementos usan la clave de W3C WebDriver `element-6066-11e4-a52e-4f735466cecf` y la propiedad `elementId`. El campo del JSON Wire Protocol `ELEMENT` ya no forma parte del contrato de elementos.

`WebdriverIO.Element` ya no declara `ELEMENT`. Lee `element.elementId`, que las instancias de elementos ya exponen.

`browser.execute`, y los scripts integrados que envían un elemento a la página (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` y el resto), pasan solo la referencia W3C:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

Un cuerpo de find-element que contiene solo `{ ELEMENT: '...' }` no es un elemento. Incluye la clave W3C. Si ambas claves están presentes, WebdriverIO usa el id W3C.

Jasmine imprime un resultado encadenado de `$()` mediante `toJSON`. Ese valor es la misma referencia W3C, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

Con WebDriver BiDi, un script que devuelve una `NodeList` (por ejemplo, de `querySelectorAll`) o una `HTMLCollection` (por ejemplo, `element.children`) ahora da una lista de referencias de elementos, como hace WebDriver Classic. En v9 daba valores BiDi en bruto, así que `browser.execute` devolvía objetos que no son elementos, y una estrategia `custom$` o `custom$$` que devolvía `querySelectorAll(...)` no encontraba ningún elemento. Una solución alternativa como `Array.from(document.querySelectorAll(...))` sigue funcionando, y puedes eliminarla:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## Selectores de React {#react-selectors}

`react$` y `react$$` ahora funcionan con React 16 a 19, para una app que se inicia con `createRoot` o con `ReactDOM.render`. Antes, `browser.react$` y `browser.react$$` fallaban con React 18 y posteriores (`Could not find the root element of your application`), y en todas las versiones un resultado podía provenir del render anterior a la última actualización, así que no se encontraba un componente que un cambio de estado había añadido.

En una página donde React todavía no ha renderizado una raíz, los comandos ahora esperan hasta 5 segundos antes de fallar. Antes, fallaban de inmediato, así que no se encontraba una app que arrancaba tarde.

Los comandos ya no usan la biblioteca [resq](https://github.com/baruchvlz/resq), y WebdriverIO ya no la instala. Las reglas de los selectores no cambian (consulta [Selectores de React](/docs/selectors#react-selectors)), con estas excepciones:

- `react$` con `props` y `state` a la vez encuentra un componente que coincide con ambos. Antes, ignoraba `props` cuando también se daba `state`.
- `react$$` da cada nodo del DOM una vez. Antes, un componente de orden superior y su hijo daban el mismo elemento dos veces en algunos navegadores.
- Un fragment que contiene un fragment da una lista plana de nodos. Antes, `react$` podía devolver una lista.
- Un filtro con un valor `null` funciona. Antes, fallaba con `Cannot convert undefined or null to object`.
- Sin un ámbito de elemento, los comandos buscan en todas las raíces de React de la página, en el orden del documento, también en raíces dentro de otras raíces y en raíces dentro de shadow roots abiertos. `react$` da la primera coincidencia. Antes, buscaban solo en la primera raíz, también en una que React todavía no había renderizado o había desmontado, y no buscaban en shadow roots. En una página con más de una raíz, `react$$` ahora puede dar más elementos: para buscar en una sola raíz, llama al comando sobre su contenedor, por ejemplo `$('#root').react$$('MyComponent')`.
- Sobre el contenedor de una raíz dentro de otra raíz, los comandos buscan en la raíz interna. Antes, buscaban en la raíz externa.
- Sobre el browsing context de un frame, y sobre un elemento de un frame, los comandos funcionan. Antes, el comando del contexto fallaba con `this.executeScript is not a function`, y el comando del elemento fallaba con `Could not find instance of React in given element`.

Se eliminó el script interno `webdriverio/scripts/resq`.

## Tests de componentes {#component-testing}

`@wdio/browser-runner` reexporta `fn`, `spyOn` y los tipos de mocks de `@vitest/spy` 5 (antes 3). Un mock que tu código llama con `new` necesita una implementación `function` o `class`. Una arrow function lanza `is not a constructor`, y `mockReturnValue` lanza un error cuando el mock se llama con `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

Para otros cambios de los spies, consulta la [guía de migración de Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

`webdriverio` acepta `puppeteer-core` `>=24 <26`, incluido Puppeteer 25. `getPuppeteer()` y `@wdio/lighthouse-service` se prueban con esa línea.

## ESLint {#eslint}

`eslint-plugin-wdio` requiere ESLint 10. ESLint 9 llegó al [fin de su vida útil](https://eslint.org/version-support/) el 2026-08-06 y ya no es compatible. Con TypeScript, usa `typescript-eslint` 8.56.0 o posterior.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` exporta solo la flat config `flat/recommended`. Se eliminó el nombre de eslintrc `plugin:wdio/recommended`.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

La configuración recomendada cambia a la regla con información de tipos `wdio/no-floating-promise`, en lugar de `wdio/await-expect`, cuando el paquete `typescript-eslint` está instalado. Instalar solo `@typescript-eslint/eslint-plugin` no es suficiente.

```sh
npm install --save-dev typescript typescript-eslint
```

En ese modo, la configuración analiza cada archivo con el que coincide usando el project service de TypeScript. Limítala a archivos TypeScript y asegúrate de que formen parte de un `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

Un archivo JavaScript coincidente que no está en el proyecto de TypeScript, como `wdio.conf.js`, falla con "was not found by the project service". Para analizar también archivos JavaScript, establece `"allowJs": true`, añádelos a `include` en `tsconfig.json` y amplía el patrón a `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Frameworks personalizados {#custom-frameworks}

`setupExpect` en un adaptador de framework personalizado ya no acepta un `Map` de matchers, y el runner ya no añade un método `entries` al objeto de matchers. Itera con `Object.entries(wdioMatchers)`.

## Perfil de Firefox {#firefox-profile}

`@wdio/firefox-profile-service` ya no trata `legacy` como una opción del servicio. Ese flag solo se aplicaba a Firefox 55 y anteriores. Elimínalo. Un `legacy: true` olvidado se escribe en el perfil como una preferencia llamada `legacy`.

## Shared store service {#shared-store-service}

`get`, `getValue` y `getValueFromPool` de `@wdio/shared-store-service` devuelven un `null` almacenado como `null`. En v9, devolvían `undefined`. `get` y `getValue` siguen devolviendo `undefined` para una clave que no existe. Si vacías un valor con `set(key, null)`, comprueba también `null`.

## Protocolo WebDriver {#webdriver-protocol}

Toda sesión es una sesión [W3C WebDriver](https://w3c.github.io/webdriver/). WebdriverIO no habla el JSON Wire Protocol ni el Mobile JSON Wire Protocol. v9 eliminó esos comandos. v10 también elimina el envoltorio de respuesta que usaban esos protocolos, así que un servidor que todavía lo devuelva no puede iniciar una sesión.

Se eliminó `browser.isW3C`, incluido el valor que antes se reenviaba en el mensaje `sessionStarted` del worker. Pasar `isW3C` a `attach` se ignora. El conjunto de comandos BiDi permanece en el cliente. Una conexión BiDi activa sigue dependiendo de `webSocketUrl`.

### `browser.back()` y `browser.forward()` en BiDi {#browserback-and-browserforward-on-bidi}

Las llamadas siguen siendo `await browser.back()` y `await browser.forward()`. Ninguno de los dos comandos recibe argumentos ni devuelve un valor.

En una sesión BiDi estos comandos llaman a `browsingContext.traverseHistory` con `delta` `-1` o `1` sobre el browsing context de nivel superior, y luego esperan al estado de preparación del documento al que corresponde `pageLoadStrategy`. `none` retorna cuando se acepta el comando de recorrido. `eager` espera a `browsingContext.domContentLoaded`. `normal`, el predeterminado, espera a `browsingContext.load`. Una restauración desde la caché de retroceso/avance no emite esos eventos; el comando retorna cuando el `readyState` del documento confirmado ya coincide con la estrategia. La espera usa el timeout de carga de página de la sesión (`timeouts.pageLoad`, 300000 ms si no está establecido). Las sesiones Classic siguen enviando a `POST /session/:sessionId/back` y `POST /session/:sessionId/forward`.

Una entrada de historial inexistente sigue provocando un rechazo. En BiDi el mensaje proviene de `browsingContext.traverseHistory` y contiene `no such history entry`, en lugar del texto de error de WebDriver clásico. Un recorrido que nunca alcanza el estado de preparación esperado se rechaza con `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` o `browsingContext.load`.

### Respuesta de nueva sesión {#new-session-response}

Create Session debe devolver el cuerpo W3C. WebdriverIO lee `value.sessionId` y `value.capabilities`:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

Se rechaza un cuerpo del JSON Wire Protocol. Ese cuerpo pone `sessionId` y `status` junto a `value`, y pone las capabilities en el propio `value`:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

La creación de la sesión lanza entonces `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` Se produce el mismo error cuando falta `value.capabilities`, aunque `value.sessionId` esté presente.

Un objeto de capabilities plano en tu configuración sigue siendo válido. WebdriverIO envuelve `{ browserName: 'chrome' }` en `alwaysMatch` antes de enviar la petición. Las claves con prefijo de proveedor mezcladas con claves fuera del conjunto de capabilities W3C siguen rechazándose. Pon la configuración del proveedor en `sauce:options`, `bstack:options`, `appium:options` u otra clave con prefijo.

### Respuestas de comandos {#command-responses}

El resultado de un comando es `{ "value": … }`. HTTP 200 sin `error` en `value` es un éxito. Un elemento inexistente es HTTP 404 con `value.error` establecido en `"no such element"`, lo que sigue permitiendo una búsqueda de elementos diferida. Un `status` numérico en el cuerpo se ignora, incluidos `status: 0` y el antiguo código `status: 7` ("no such element"). Envía en su lugar el objeto de error W3C.

La mayoría de errores W3C bien formados, como `session not created`, `timeout`, `script timeout`, `javascript error` o `unknown command`, no se reintentan. En v9, WebdriverIO volvía a enviar estas peticiones, hasta [`connectionRetryCount`](/docs/configuration#connectionretrycount) veces. Esa opción sigue aplicándose a fallos de red, códigos de estado HTTP reintentables y `unknown error`. Si un Grid o un servicio en la nube puede rechazar una sesión durante un breve periodo, usa [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

El tipo de error exportado `JSONWPCommandError` ahora es `SessionRequestError`.

### Servidores {#servers}

Los drivers con los que funciona WebdriverIO ya hablan W3C en la conexión del cliente:

- ChromeDriver es W3C por defecto desde Chrome 75. Edge basado en Chromium coincide con él. El ChromeDriver actual todavía acepta `goog:chromeOptions.w3c: false`, que devuelve esa sesión al protocolo heredado. WebdriverIO no admite ese cambio.
- geckodriver y safaridriver de Apple son solo W3C. Una respuesta de Safari que omite `platformName` o `browserVersion` sigue siendo W3C.
- Selenium 4 y Grid 4 hablan W3C. Grid dejó de traducir el JSON Wire Protocol en la 4.9.
- Appium 2 abandonó el JSON Wire Protocol y el Mobile JSON Wire Protocol. Appium 3 también abandonó las formas de parámetros restantes. v10 requiere Appium 3, tratado más abajo. Una sesión móvil que omite `setWindowRect` sigue siendo W3C; esa capability significa que el dispositivo no puede redimensionar una ventana.

Estos servidores todavía hablan el JSON Wire Protocol y no son compatibles: Selenium 3, PhantomJS, EdgeHTML (`--jwp`) y WinAppDriver conectado directamente. El driver de Windows de Appium sigue siendo compatible como cliente W3C. Traduce los comandos a WinAppDriver, incluido Get Element Property al endpoint de atributos. Apunta WebdriverIO a Appium, no al puerto de WinAppDriver.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) no hace que esos servidores funcionen con v10. El inicio de sesión sigue requiriendo el cuerpo W3C de arriba, y los resultados de los comandos siguen ignorando un `status` numérico. Quédate en WebdriverIO 9 si ese servidor sigue siendo necesario.

`webdriver.remote.sessionid` ya no identifica una sesión de Selenium standalone. Selenium Grid 4 se sigue detectando a partir de `se:cdp`.

La clave de timeout `page load` se trata en [`setTimeout`](#settimeout). Los ids de elementos se tratan en [Referencias de elementos](#element-references). En escritorio, `[name="..."]` es un selector CSS. La estrategia de localización `name` se mantiene para sesiones móviles.

## Appium {#appium}

WebdriverIO 10 requiere **Appium 3** y los drivers oficiales actuales (UiAutomator2, XCUITest, Espresso, Windows, Mac2, etc.). Appium 1.x y 2.x no son compatibles. Quédate en WebdriverIO 9 si no puedes actualizar el servidor.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` declara una dependencia peer opcional `appium` de `>=3` y se niega a lanzar un servidor más antiguo. `create-wdio` instala `appium@^3` cuando Appium no está o es anterior a la 3.

Los proveedores en la nube que todavía exponen Appium 2 necesitan una imagen de Appium 3, o tienes que quedarte en WebdriverIO 9.

### Los comandos móviles ya no recurren a HTTP {#mobile-commands-no-longer-fall-back-to-http}

En v9, muchos helpers móviles intentaban `browser.execute('mobile: …')` y, ante un error de método desconocido, recurrían a un endpoint HTTP de Appium eliminado. En v10 esa alternativa ya no existe: el mismo error te indica que actualices a Appium 3. Prefiere los comandos móviles de WebdriverIO (`browser.lock()`, `browser.shake()`, …) o `browser.execute('mobile: …')` directamente.

### Comandos de protocolo eliminados {#removed-protocol-commands}

Appium 3 [eliminó muchos endpoints obsoletos del driver base](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO ya no expone métodos de cliente para la mayoría de esas rutas (por ejemplo `appiumLock`, `touchPerform` y el mapa del Mobile JSON Wire Protocol). Usa W3C Actions, el comando móvil correspondiente o un método execute `mobile:` del driver en su lugar.

### Ámbito de `--allow-insecure` en Appium {#appium---allow-insecure-scope}

Appium 3 requiere un prefijo de ámbito de driver o `*` en las funcionalidades de `--allow-insecure`, por ejemplo `uiautomator2:adb_shell` o `*:adb_shell`.

### Las capabilities de Appium sin prefijo ya no seleccionan una sesión de Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`, `deviceName` y `appiumVersion` sin un prefijo `appium:` ya no indican a WebdriverIO que omita el driver del navegador y adjunte el servicio de Appium. Usa la capability con prefijo, o anídala bajo `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` ahora emite esas claves con prefijo, incluidas `appium:app`, `appium:platformVersion` y `appium:udid`.

### `getValue` en móvil lee la propiedad del elemento {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` llama a Get Element Property en todas las sesiones, incluido Appium 3. En una sesión móvil antes llamaba a Get Element Attribute.

### Firma de `stopRecordingScreen` alineada con `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` ahora solo acepta un único argumento `options`, en lugar de los 4 argumentos anteriores, alineándose con `driver.startRecordingScreen`. Mueve los argumentos individuales dentro de un objeto:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Nomenclatura multi-remote {#multi-remote-naming}

Las APIs escritas como `multiremote` o `Multiremote` ahora usan camelCase / PascalCase como `multiRemote` / `MultiRemote`. Los nombres antiguos no tienen alias.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` en el browser y en los resultados de `$` y `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reporters) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` en `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) y `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Busca `multiremote` y `Multiremote` (distinguiendo mayúsculas y minúsculas) y reemplaza cada coincidencia. Los informes de Allure también etiquetan los tests multi-remote con `isMultiRemote` en lugar de `isMultiremote`.

## Pantallas virtuales en Linux {#virtual-displays-on-linux}

`@wdio/xvfb` se reemplaza por `@wdio/display-server`. En lugar de envolver cada worker en `xvfb-run`, el testrunner inicia un único servidor de pantalla para toda la ejecución, antes del hook `onPrepare` de cualquier servicio. Prefiere Weston en modo headless y recurre a Xvfb como alternativa. Consulta [Headless y servidores de pantalla](/docs/headless-and-display-servers) para más detalles.

Las opciones cambian de nombre. Los nombres antiguos siguen funcionando en v10 pero registran una advertencia de obsolescencia, y se eliminarán en v11. Si estableces ambos nombres, prevalece el nuevo:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` y `xvfbRetryDelay` no tienen efecto, y también se eliminarán en v11. El arranque ya no se reintenta: si Weston no arranca, el testrunner prueba Xvfb, y si ninguno arranca, la ejecución continúa sin pantalla.

Una configuración que establece una de las cuatro opciones renombradas sin su reemplazo, y no establece `displayServer`, sigue usando Xvfb como en v9. A menos que desactive el servidor de pantalla, también registra `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. Una vez que renombres las opciones, añade `displayServer: 'xvfb'` para mantener Xvfb, u omítelo para preferir Weston. En modo automático, un comando de instalación personalizado se ejecuta primero para Weston, y de nuevo para Xvfb solo si Weston sigue sin estar disponible o no arranca y Xvfb sigue faltando, así que establece `displayServer` al servidor que instala para omitir el intento del otro servidor.

La instalación automática ya no admite `yum`, que v9 usaba en hosts sin `dnf`. v10 detecta solo `apt-get`, `dnf`, `zypper`, `pacman`, `apk` y `xbps-install`, así que instala Xvfb tú mismo en un host que solo tenga `yum`.

Un array `xvfbAutoInstallCommand` se ejecutaba a través de un shell en v9, así que elementos como `&&` o `VAR=value` funcionaban. Los arrays ahora se ejecutan sin shell con cualquiera de los dos nombres de opción, así que usa una cadena para la sintaxis de shell.

Otros cambios que puedes notar:

- Todos los workers comparten una pantalla. En v9, cada worker tenía su propia pantalla. Las páginas de Chrome y Edge ahora pueden no tener el foco, consulta [Foco de ventana](/docs/headless-and-display-servers#window-focus).
- El número de pantalla de Xvfb no es fijo. Léelo de `DISPLAY` en lugar de suponer `:99`.
- Un host con solo `WAYLAND_DISPLAY` establecido ahora cuenta como que tiene pantalla. v9 ejecutaba allí los workers bajo Xvfb, ya que `DISPLAY` no estaba establecido. v10 no inicia nada, abre las ventanas del navegador en tu compositor y establece `XDG_SESSION_TYPE`, `GDK_BACKEND` y `ELECTRON_OZONE_PLATFORM_HINT` en `wayland` durante la ejecución. Para ejecutarlos bajo Xvfb como antes, elimina `WAYLAND_DISPLAY` y establece `displayServer: 'xvfb'`.
- La pantalla predeterminada es de 1920x1080. v9 usaba el valor predeterminado de `xvfb-run`, que es 1280x1024 en Debian y Ubuntu y 640x480 en Fedora, RHEL y Arch. Para mantener el tamaño que usan tus capturas de referencia, establece `displayServerWidth` y `displayServerHeight` a ese tamaño.
- Los navegadores eligen Wayland o X11 según el `XDG_SESSION_TYPE` que establece el servidor de pantalla. Con Weston, WebdriverIO también añade `--ozone-platform=wayland` a los Chrome y Edge que lanza, ya que Chrome y Edge anteriores a la 140 (Chrome for Testing anterior a la 135) ignoran `XDG_SESSION_TYPE`. Weston no proporciona `DISPLAY`, así que si tus tests o herramientas necesitan X11, establece `displayServer: 'xvfb'`.
- Si usabas `XvfbManager` o la instancia `xvfb` de `@wdio/xvfb` directamente, usa `DisplayServerManager` de `@wdio/display-server` en su lugar. Donde ejecutabas `xvfb.init()` y envolvías comandos en `xvfb-run`, o lanzabas procesos mediante `ProcessFactory`, inicia una pantalla y pasa su entorno a los procesos que la necesiten. El ejemplo usa Xvfb a 1280x1024, como hacía v9 en Debian y Ubuntu. En un host donde solo `WAYLAND_DISPLAY` está establecido, elimínalo primero, o `startDaemon()` no iniciará nada:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() también devuelve null cuando ya existe una pantalla
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## Emulación {#emulation}

`browser.emulate()` controla el módulo de emulación de WebDriver BiDi para el browsing context de nivel superior actual. v9 inyectaba un script de precarga que parcheaba `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` y `navigator.onLine`. Esos scripts ya no existen. `browser.emulate('clock', …)` sigue instalando temporizadores falsos en la página actual y en las páginas que se abran después.

Ya no es necesario recargar para los ámbitos BiDi.

```diff
  await browser.emulate('onLine', false)
- // solo cambiaba `navigator.onLine`; el tráfico seguía fluyendo
+ // el browsing context está sin conexión, incluidos fetch, WebSocket y WebTransport
```

- `onLine: false` llama a `emulation.setNetworkConditions` con `{ type: 'offline' }`. `true` y restaurar el ámbito lo eliminan. El rendimiento y la latencia siguen en `browser.throttleNetwork()`.
- `colorScheme` establece la media feature `prefers-color-scheme`, así que el CSS `@media (prefers-color-scheme)` sigue a `matchMedia`.
- `userAgent` es la sobrescritura del user agent del navegador, no una propiedad `navigator.userAgent` parcheada.
- `geolocation` usa la pila de geolocalización del navegador. Una página todavía puede necesitar `browser.setPermissions({ name: 'geolocation' }, 'granted')`. `{ error: 'positionUnavailable' }` informa de ese error en lugar de coordenadas.
- `colorScheme` y `media` comparten un mapa de media features. La llamada posterior reemplaza el mapa completo, y restaurar cualquiera de los dos ámbitos lo elimina.
- `device` establece el user agent, el viewport, el táctil, la disposición de texto móvil y el viewport meta a partir del descriptor del dispositivo. Chrome y Edge no reciben el viewport meta, consulta [Dispositivo](/docs/emulation#device). No cambia `screen` ni `orientation`.

Los nuevos ámbitos son `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` y `forcedColors`. Un navegador que no implementa un comando rechaza la llamada con su propio error (`unknown command` o `unsupported operation`). WebdriverIO no recurre a un script de precarga ni a CDP. Si `device` se rechaza a mitad de camino, se restauran el user agent, el viewport, el táctil, la disposición de texto y el viewport meta anteriores.

`wdio session emulate` acepta los mismos ámbitos. Ya no te indica que recargues para una sobrescritura que se aplica de inmediato. Los presets de `emulate network` y `emulate cpu` no cambian y siguen siendo exclusivos de Chromium. Consulta [Emulación](/docs/emulation).

## Próximos pasos {#next-steps}

- Copia la [skill de migración](#migrate-with-a-coding-agent) en el proyecto y pide a un agente que la aplique.
- [WebdriverIO para agentes de programación](/docs/ai-agents) para escribir nuevos tests de v10.
- [Headless y servidores de pantalla](/docs/headless-and-display-servers) cuando la suite se ejecuta en Linux.