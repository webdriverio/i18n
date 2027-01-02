---
id: vitest-framework
title: Framework Vitest
description: "Ejecuta specs de Vitest con el testrunner de WDIO: configura framework 'vitest' y vitestOpts, comparte la configuración inicial con globalSetup y setupFiles, y usa fixtures, tests concurrentes, mocks, snapshots y reintentos."
---

Usa el framework Vitest (`framework: 'vitest'`) cuando quieras la API de tests de Vitest en tus specs de WebdriverIO, especialmente [fixtures](pageobjects#page-objects-as-fixtures) con `test.extend` y `test.concurrent`. Vitest planifica los tests, por lo que el testrunner no inicia workers de WDIO. Mocha sigue siendo la opción predeterminada para la mayoría de los proyectos, consulta [Frameworks](frameworks).

## Instalación {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` es una dependencia peer, por lo que tu proyecto y el adaptador comparten una única copia. `expect-webdriverio` se instala junto con el adaptador. `npm init wdio` ofrece Vitest para nuevos proyectos E2E web y móviles, y `npx wdio install framework vitest` lo configura en un proyecto existente.

## Configuración {#configuration}

La configuración siguiente establece todas las opciones a las que hace referencia esta guía.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    maxInstances: 2,
    bail: 1,
    capabilities: [{
        browserName: 'chrome',
        webSocketUrl: true,
        'wdio:experimentalBiDiCommands': true,
        'goog:chromeOptions': { args: ['--headless=new'] }
    }],
    reporters: [['junit', { outputDir: './results' }]],
    vitestOpts: {
        parallelMode: 'contexts',
        maxParallelContexts: 4,
        globalSetup: ['./global-setup.ts'],
        setupFiles: ['./setup.ts'],
        retry: 2,
        testTimeout: 60_000,
        hookTimeout: 120_000,
        sequence: { shuffle: true, seed: 42 },
        reporters: ['default', ['junit', { outputFile: './results/vitest-junit.xml' }]]
    },
    before: async function () {
        await browser.setWindowSize(1280, 800)
    }
}
```

`vitestOpts` acepta las opciones `test` de Vitest, excepto dos que el propio framework lee:

- `parallelMode`: ejecuta los tests `test.concurrent` al mismo tiempo, cada uno en su propio contexto de navegación. Requiere una sesión WebDriver BiDi. Elige `'userContexts'` cuando los tests inicien sesión o modifiquen cookies, porque proporciona a cada test su propio almacenamiento.
- `maxParallelContexts`: limita cuántos tests concurrentes se ejecutan a la vez. Se corresponde con `maxConcurrency` de Vitest. Valor predeterminado: `os.cpus().length`.

El framework siempre establece `include` (a partir de los `specs` de WDIO) y `pool` por sí mismo, por lo que los valores que les asignes en `vitestOpts` no tienen efecto.

El `bail` de nivel superior establece el `bail` de Vitest, y `maxInstances` (o `wdio:maxInstances` por capability) establece el `maxWorkers` de Vitest. Los reporters de WDIO en `reporters` reciben los resultados, mientras que `vitestOpts.reporters` configura la salida propia de Vitest, consulta [Reporters](#reporters).

Ejecútalo como cualquier otro proyecto de WDIO:

```sh
npx wdio run wdio.conf.ts
```

## Globales y TypeScript {#globals-and-typescript}

Los globales de Vitest están habilitados en tiempo de ejecución. `browser`, `driver`, `$`, `$$` y `expect` también son globales, por lo que los specs no los importan. `waitforTimeout` y `waitforInterval` de la configuración establecen los valores predeterminados de las esperas de `expect`.

Importa `describe`, `test` y los hooks desde `vitest` para que TypeScript conozca sus tipos.

El `expect` global es la [biblioteca de aserciones](assertion) de WebdriverIO (`expect-webdriverio`), que reemplaza al `expect` propio de Vitest. Nunca uses `import { expect } from 'vitest'`: ese `expect` no tiene matchers de WebdriverIO como `toBeDisplayed`. Para matchers de Vitest como los snapshots, usa el `expect` del contexto del test, consulta [Snapshots](#snapshots).

Cada capability se convierte en un proyecto de Vitest, llamado `<browserName>-<index>`, por ejemplo `chrome-0`. Cada archivo de spec abre su propia sesión de navegador en `beforeAll` y la cierra en `afterAll`.

Para TypeScript, añade `@wdio/globals/types` y `@wdio/vitest-framework` a `types` para que los globales y `vitestOpts` tengan tipos:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Configuración global {#global-setup}

`vitestOpts.globalSetup` se ejecuta una vez por cada `wdio run` en el proceso principal de Vitest, no una vez por capability. Allí no existe ninguna sesión de navegador, por lo que `browser` es undefined. Úsalo para preparar APIs o datos.
Pasa valores a los specs con `project.provide(key, value)` en el archivo de configuración y `inject(key)` de `vitest` en el spec:

```ts title="global-setup.ts"
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
    export interface ProvidedContext {
        testUser: { name: string, password: string }
    }
}

export default async function setup (project: TestProject) {
    project.provide('testUser', { name: `user-${Date.now()}`, password: 'SuperSecret!' })
}
```

```ts title="test/specs/login.spec.ts"
import { inject, test } from 'vitest'

test('logs in with the provided user', async ({ expect }) => {
    await browser.url('/login')
    expect(inject('testUser').name).toMatch(/^user-/)
})
```

La ampliación de `ProvidedContext` da tipos a `inject()` solo cuando `global-setup.ts` forma parte del programa de tu `tsconfig.json`.

Los hooks `onPrepare` y `onComplete` de WDIO son la alternativa cuando necesitas la configuración de WDIO o los servicios del launcher. Se ejecutan una vez en el launcher. Los cambios en la configuración de nivel superior realizados en `onPrepare` no llegan a los specs, porque cada worker de Vitest vuelve a analizar el archivo de configuración. Los cambios en las capabilities sí llegan.

## Hooks globales y archivos de configuración {#global-hooks-and-setup-files}

Los hooks de WDIO en `wdio.conf.ts` se ejecutan en el worker de Vitest: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` y `afterSession`. `beforeSession`, `before`, `after` y `afterSession` se ejecutan una vez por archivo de spec, y `beforeTest` y `afterTest` una vez por test. Los hooks del launcher `onPrepare` y `onComplete` se ejecutan una vez por ejecución.

Estos hooks no se ejecutan: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` y `onWorkerEnd`.

Para código que debe ejecutarse alrededor de cada test de cada spec, usa un archivo de configuración. `vitestOpts.setupFiles` se ejecuta una vez por archivo de spec antes de sus tests. Registra allí hooks `beforeEach` o `afterEach` de nivel raíz, y se aplicarán a todos los specs. Este ejemplo toma una captura de pantalla cuando un test falla:

```ts title="setup.ts"
import { mkdirSync } from 'node:fs'
import { beforeEach, onTestFailed } from 'vitest'

beforeEach(({ task }) => {
    onTestFailed(async () => {
        mkdirSync('./results', { recursive: true })
        await browser.saveScreenshot(`./results/${task.fullTestName.replace(/\W+/g, '_')}.png`)
    })
})
```

`onTestFailed` registra el manejador solo para el test actual, por lo que sigue siendo correcto cuando los tests se ejecutan de forma concurrente. Desestructura el argumento de contexto del hook (`({ task })`), no uses un parámetro simple: en cuanto un spec usa `test.extend`, Vitest rechaza con `FixtureParseError` los hooks cuyo primer argumento no sea un patrón de objeto.

## Fixtures {#fixtures}

Las fixtures de Vitest, definidas con `test.extend`, proporcionan a cada test un page object que declara en su firma. Una fixture con ámbito de archivo (`{ scope: 'file' }`) se ejecuta en cambio una vez por archivo de spec. El primer argumento de una fixture debe desestructurarse, incluso cuando no usa ninguna otra fixture:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest requiere que el primer argumento esté desestructurado
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Los page objects con ámbito de test funcionan de la misma manera. Las fixtures también se ejecutan dentro de los tests `test.concurrent`, por lo que sus comandos se dirigen a la ventana de ese test. La sección [page objects como fixtures](pageobjects#page-objects-as-fixtures) tiene un ejemplo completo con inicio y cierre de sesión.

## Tests concurrentes {#concurrent-tests}

`describe.concurrent` y `test.concurrent` ejecutan los tests de un archivo de spec al mismo tiempo, cada uno en su propia ventana de navegador. Necesitan `vitestOpts.parallelMode` y una sesión WebDriver BiDi (`webSocketUrl: true`) con la capability `'wdio:experimentalBiDiCommands': true`. Consulta [Tests en paralelo en un archivo de spec](ParallelTests.md) para ver qué cambia en los comandos de elementos.

```ts title="test/specs/checkout.spec.ts"
import { describe, test } from 'vitest'

describe.concurrent('checkout', () => {
    test('guest', async () => {
        await browser.url('/checkout')
        await expect($('h1')).toHaveText('Checkout')
    })

    test('member', async () => {
        await browser.url('/checkout?member=1')
        await expect($('h1')).toHaveText('Checkout')
    })
})
```

Sin `parallelMode`, la ejecución falla con este error:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Sin la capability, falla con:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Tests de tabla {#table-tests}

`test.for` pasa cada caso como primer argumento y el contexto del test como segundo, por lo que puedes usar allí el `expect` del contexto:

```ts title="test/specs/search.spec.ts"
import { describe, test } from 'vitest'

test.for(['webdriver', 'vitest'])('searches for %s', async (term, { expect }) => {
    await browser.url(`/search?q=${term}`)
    expect(await $('h1').getText()).toContain(term)
})

describe.each([
    { term: 'webdriver', expected: 'WebdriverIO' },
    { term: 'vitest', expected: 'Vitest' }
])('search for $term', ({ term, expected }) => {
    test('shows the result', async () => {
        await browser.url(`/search?q=${term}`)
        await expect($('h1')).toHaveText(expected, { containing: true })
    })
})
```

`test.each` funciona igual que `describe.each` para tests individuales.

## Reintentos {#retries}

`vitestOpts.retry` reintenta cada test que falla. Un test puede establecer su propio número como segundo argumento, y `test.fails` pasa cuando el test lanza una excepción:

```ts title="test/specs/report.spec.ts"
import { test } from 'vitest'

test('loads the report', { retry: 2 }, async () => {
    await browser.url('/report')
    await expect($('#report')).toBeDisplayed()
})

test.fails('keeps the legacy banner hidden', async () => {
    await browser.url('/')
    await expect($('#legacy-banner')).toBeDisplayed()
})
```

Cada intento se notifica a los reporters de WDIO: los intentos fallidos como reintentos y el último intento como resultado. `specFileRetries` se ignora; usa `vitestOpts.retry` en su lugar.

## Sharding y filtrado {#sharding-and-filtering}

`wdio run --shard=1/2` lo gestiona el launcher de WDIO. Reparte los archivos de spec entre los shards, y un shard sin archivos de spec termina sin iniciar Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` acepta la cadena de shard de Vitest, por ejemplo `'1/2'`, y se pasa a Vitest, que divide los tests por su cuenta:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

No combines ambos. El launcher divide primero los archivos de spec y luego Vitest los vuelve a dividir dentro de cada shard, por lo que la combinación divide dos veces y cada shard ejecuta solo una parte de sus specs.

`--spec` y `exclude` seleccionan los archivos de spec, como en los demás frameworks. `wdio run` no tiene la opción `--grep`, así que para ejecutar solo los tests cuyos nombres coincidan, usa `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Usa `sequence.shuffle` con `sequence.seed` en `vitestOpts` para ejecutar los tests en un orden aleatorio que puedas reproducir, como se muestra en el ejemplo de [configuración](#configuration).

## Mocking {#mocking}

La API de mocking de Vitest funciona en el worker de Vitest, por lo que simula tu código de Node, como un módulo auxiliar, y espía los comandos del navegador:

```ts title="test/specs/mocking.spec.ts"
import { afterEach, describe, test, vi } from 'vitest'

import { formatPrice } from '../helpers/price.js'

vi.mock('../helpers/price.js', () => ({
    formatPrice: vi.fn(() => 'mocked price')
}))

describe('mocking', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    test('replaces a helper', async ({ expect }) => {
        expect(formatPrice(10)).toBe('mocked price')
    })

    test('spies on a browser command', async ({ expect }) => {
        const getTitle = vi.spyOn(browser, 'getTitle')
        await browser.url('/')
        await browser.getTitle()
        expect(getTitle).toHaveBeenCalledTimes(1)
    })
})
```

`vi.useFakeTimers()` simula solo los temporizadores del worker de Node, no el reloj del navegador. Para controlar el tiempo en la página, usa `browser.emulate('clock')`.

## Snapshots {#snapshots}

El `expect` global es la biblioteca de aserciones de WebdriverIO, que no tiene matchers de snapshot. Usa el `expect` del contexto del test para `toMatchSnapshot` y `toMatchInlineSnapshot`. El `expect` del contexto no tiene matchers de WebdriverIO como `toBeDisplayed`, así que extrae primero el texto:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Omitir tests {#skipping-tests}

Omite un test en tiempo de ejecución con `ctx.skip(condition, note)`, que detiene el test cuando la condición es verdadera:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` decide en el momento de la recolección, así que úsalo solo para valores que existan antes de que se inicie la sesión, como `process.env`. Un `test.skipIf(browser...)` falla en la recolección con `ReferenceError: browser is not defined`, porque `browser` se establece en `beforeAll`.

## Reporters {#reporters}

- Los reporters de archivo de WDIO en `reporters`, como `junit`, `allure`, `json` y `html`, reciben los resultados.
- Los reporters de consola `spec`, `dot` y `concise` se ignoran, porque Vitest controla la salida de la consola. Establece `vitestOpts.reporters` para cambiarla.
- `vitestOpts.reporters` acepta los reporters propios de Vitest, como `'junit'` o `'json'`. El reporter `html` de Vitest necesita tener instalado `@vitest/ui`.
- `ctx.annotate` y las etiquetas de test solo llegan a los reporters de Vitest.

## Ejecución programática {#running-programmatically}

`Launcher.run()` resuelve el código de salida. Al igual que los demás frameworks, no establece `process.exitCode`, así que pasa tú mismo el código a `process.exit`:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Limitaciones {#limitations}

El [README del paquete](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) enumera todas las limitaciones. Las más comunes:

- Las capabilities multi-remote aún no son compatibles.
- `expect.poll` no está disponible, porque el `expect` global proviene de `expect-webdriverio`.
- Los comandos de WebDriver no se notifican a los reporters de WDIO, por lo que Allure no muestra pasos de WebDriver ni capturas de pantalla automáticas.
- `--watch`, `--repeat` y `wdio:specs` o `wdio:exclude` por capability no son compatibles. El testrunner se detiene con un error en lugar de ignorarlos.