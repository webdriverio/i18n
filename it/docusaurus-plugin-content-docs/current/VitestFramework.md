---
id: vitest-framework
title: Framework Vitest
description: "Esegui le spec Vitest con il testrunner WDIO: configura framework 'vitest' e vitestOpts, condividi il setup con globalSetup e setupFiles, e usa fixture, test concorrenti, mock, snapshot e retry."
---

Usa il framework Vitest (`framework: 'vitest'`) quando vuoi l'API di test di Vitest nelle tue spec WebdriverIO, in particolare le [fixture](pageobjects#page-objects-as-fixtures) con `test.extend` e `test.concurrent`. È Vitest a pianificare i test, quindi il testrunner non avvia alcun worker WDIO. Mocha resta la scelta predefinita per la maggior parte dei progetti, vedi [Framework](frameworks).

## Installazione {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` è una peer dependency, quindi il tuo progetto e l'adapter condividono un'unica copia. `expect-webdriverio` viene installato insieme all'adapter. `npm init wdio` offre Vitest per i nuovi progetti E2E web e mobile, e `npx wdio install framework vitest` lo configura in un progetto esistente.

## Configurazione {#configuration}

La configurazione seguente imposta tutte le opzioni a cui fa riferimento questa guida.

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

`vitestOpts` accetta le opzioni `test` di Vitest, eccetto due che il framework legge direttamente:

- `parallelMode`: esegue i test `test.concurrent` contemporaneamente, ciascuno nel proprio contesto di navigazione. Richiede una sessione WebDriver BiDi. Scegli `'userContexts'` quando i test effettuano il login o modificano i cookie, perché fornisce a ciascun test il proprio storage.
- `maxParallelContexts`: limita il numero di test concorrenti eseguiti contemporaneamente. Corrisponde a `maxConcurrency` di Vitest. Predefinito: `os.cpus().length`.

Il framework imposta sempre autonomamente `include` (dalle `specs` di WDIO) e `pool`, quindi i valori per queste opzioni in `vitestOpts` non hanno alcun effetto.

Il `bail` di primo livello imposta il `bail` di Vitest, e `maxInstances` (o `wdio:maxInstances` per ogni capability) imposta `maxWorkers` di Vitest. I reporter WDIO in `reporters` ricevono i risultati, mentre `vitestOpts.reporters` configura l'output di Vitest stesso, vedi [Reporter](#reporters).

Eseguilo come qualsiasi altro progetto WDIO:

```sh
npx wdio run wdio.conf.ts
```

## Globali e TypeScript {#globals-and-typescript}

I globali di Vitest sono abilitati a runtime. Anche `browser`, `driver`, `$`, `$$` ed `expect` sono globali, quindi le spec non li importano. `waitforTimeout` e `waitforInterval` della configurazione impostano i valori predefiniti delle attese di `expect`.

Importa `describe`, `test` e gli hook da `vitest` affinché TypeScript conosca i loro tipi.

L'`expect` globale è la [libreria di asserzioni](assertion) di WebdriverIO (`expect-webdriverio`), che sostituisce l'`expect` di Vitest. Non usare mai `import { expect } from 'vitest'`: quell'`expect` non ha i matcher di WebdriverIO come `toBeDisplayed`. Per i matcher di Vitest come gli snapshot, usa l'`expect` del contesto del test, vedi [Snapshot](#snapshots).

Ogni capability diventa un progetto Vitest, denominato `<browserName>-<index>`, ad esempio `chrome-0`. Ogni file di spec apre la propria sessione del browser in `beforeAll` e la chiude in `afterAll`.

Per TypeScript, aggiungi `@wdio/globals/types` e `@wdio/vitest-framework` a `types` in modo che i globali e `vitestOpts` siano tipizzati:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Setup globale {#global-setup}

`vitestOpts.globalSetup` viene eseguito una volta per ogni `wdio run` nel processo principale di Vitest, non una volta per capability. Lì non esiste alcuna sessione del browser, quindi `browser` è undefined. Usalo per il setup di API o dati.
Passa i valori alle spec con `project.provide(key, value)` nel file di setup e `inject(key)` da `vitest` nella spec:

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

L'augmentation di `ProvidedContext` tipizza `inject()` solo quando `global-setup.ts` fa parte del programma del tuo `tsconfig.json`.

Gli hook WDIO `onPrepare` e `onComplete` sono l'alternativa quando hai bisogno della configurazione WDIO o dei servizi del launcher. Vengono eseguiti una sola volta nel launcher. Le modifiche alla configurazione di primo livello apportate in `onPrepare` non raggiungono le spec, perché ogni worker di Vitest analizza di nuovo il file di configurazione. Le modifiche alle capability invece le raggiungono.

## Hook globali e file di setup {#global-hooks-and-setup-files}

Gli hook WDIO in `wdio.conf.ts` vengono eseguiti nel worker di Vitest: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` e `afterSession`. `beforeSession`, `before`, `after` e `afterSession` vengono eseguiti una volta per file di spec, `beforeTest` e `afterTest` una volta per test. Gli hook del launcher `onPrepare` e `onComplete` vengono eseguiti una volta per esecuzione.

Questi hook non vengono eseguiti: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` e `onWorkerEnd`.

Per il codice che deve essere eseguito attorno a ogni test di ogni spec, usa un file di setup. `vitestOpts.setupFiles` viene eseguito una volta per file di spec prima dei suoi test. Registra lì gli hook radice `beforeEach` o `afterEach`, e si applicheranno a ogni spec. Questo esempio acquisisce uno screenshot quando un test fallisce:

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

`onTestFailed` registra l'handler solo per il test corrente, quindi rimane corretto quando i test vengono eseguiti in modo concorrente. Destruttura l'argomento di contesto dell'hook (`({ task })`), non un semplice parametro: una volta che una spec usa `test.extend`, Vitest rifiuta con `FixtureParseError` gli hook il cui primo argomento non è un object pattern.

## Fixture {#fixtures}

Le fixture di Vitest, definite con `test.extend`, forniscono a ciascun test un page object che dichiara nella propria firma. Una fixture con scope di file (`{ scope: 'file' }`) viene invece eseguita una volta per file di spec. Il primo argomento di una fixture deve essere destrutturato, anche quando non utilizza altre fixture:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest richiede che il primo argomento sia destrutturato
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

I page object con scope di test funzionano allo stesso modo. Le fixture vengono eseguite anche all'interno dei test `test.concurrent`, quindi i loro comandi agiscono sulla finestra di quel test. La sezione [page object come fixture](pageobjects#page-objects-as-fixtures) contiene un esempio completo con login e logout.

## Test concorrenti {#concurrent-tests}

`describe.concurrent` e `test.concurrent` eseguono i test di un file di spec contemporaneamente, ciascuno nella propria finestra del browser. Richiedono `vitestOpts.parallelMode` e una sessione WebDriver BiDi (`webSocketUrl: true`) con la capability `'wdio:experimentalBiDiCommands': true`. Vedi [Test paralleli in un file di spec](ParallelTests.md) per sapere cosa cambia nei comandi degli elementi.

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

Senza `parallelMode`, l'esecuzione fallisce con questo errore:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Senza la capability, fallisce con:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Test tabellari {#table-tests}

`test.for` passa ogni caso come primo argomento e il contesto del test come secondo, quindi lì puoi usare l'`expect` del contesto:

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

`test.each` funziona allo stesso modo di `describe.each` per i singoli test.

## Retry {#retries}

`vitestOpts.retry` ripete ogni test che fallisce. Un test può impostare il proprio conteggio come secondo argomento, e `test.fails` passa quando il test genera un'eccezione:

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

Ogni tentativo viene segnalato ai reporter WDIO: i tentativi falliti come retry, l'ultimo tentativo come risultato. `specFileRetries` viene ignorato, usa invece `vitestOpts.retry`.

## Sharding e filtri {#sharding-and-filtering}

`wdio run --shard=1/2` è gestito dal launcher WDIO. Divide i file di spec tra gli shard, e uno shard senza file di spec termina senza avviare Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` accetta la stringa di shard di Vitest, ad esempio `'1/2'`, e viene passato a Vitest, che suddivide i test autonomamente:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Non combinare le due opzioni. Il launcher divide prima i file di spec, poi Vitest li divide di nuovo all'interno di ciascuno shard, quindi la combinazione effettua lo sharding due volte e ogni shard esegue solo una parte delle sue spec.

`--spec` ed `exclude` selezionano i file di spec, come negli altri framework. `wdio run` non ha un'opzione `--grep`, quindi per eseguire solo i test i cui nomi corrispondono, usa `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Usa `sequence.shuffle` con `sequence.seed` in `vitestOpts` per eseguire i test in un ordine casuale riproducibile, come mostrato nell'esempio di [configurazione](#configuration).

## Mocking {#mocking}

L'API di mocking di Vitest funziona nel worker di Vitest, quindi effettua il mock del tuo codice Node, come un modulo helper, e spia i comandi del browser:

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

`vi.useFakeTimers()` simula solo i timer del worker Node, non l'orologio del browser. Per controllare il tempo nella pagina, usa `browser.emulate('clock')`.

## Snapshot {#snapshots}

L'`expect` globale è la libreria di asserzioni di WebdriverIO, che non ha matcher per gli snapshot. Usa l'`expect` del contesto del test per `toMatchSnapshot` e `toMatchInlineSnapshot`. L'`expect` del contesto non ha i matcher di WebdriverIO come `toBeDisplayed`, quindi estrai prima il testo:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Saltare i test {#skipping-tests}

Salta un test a runtime con `ctx.skip(condition, note)`, che interrompe il test quando la condizione è vera:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` decide in fase di raccolta, quindi usalo solo per valori che esistono prima dell'avvio della sessione, come `process.env`. Un `test.skipIf(browser...)` fallisce in fase di raccolta con `ReferenceError: browser is not defined`, perché `browser` viene impostato in `beforeAll`.

## Reporter {#reporters}

- I reporter WDIO su file in `reporters`, come `junit`, `allure`, `json` e `html`, ricevono i risultati.
- I reporter da console `spec`, `dot` e `concise` vengono ignorati, perché è Vitest a gestire l'output della console. Imposta `vitestOpts.reporters` per modificarlo.
- `vitestOpts.reporters` accetta i reporter di Vitest, come `'junit'` o `'json'`. Il reporter `html` di Vitest richiede l'installazione di `@vitest/ui`.
- `ctx.annotate` e i tag dei test raggiungono solo i reporter di Vitest.

## Esecuzione programmatica {#running-programmatically}

`Launcher.run()` risolve con il codice di uscita. Come gli altri framework, non imposta `process.exitCode`, quindi passa tu stesso il codice a `process.exit`:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Limitazioni {#limitations}

Il [README del pacchetto](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) elenca tutte le limitazioni. Le più comuni:

- Le capability multi-remote non sono ancora supportate.
- `expect.poll` non è disponibile, perché l'`expect` globale proviene da `expect-webdriverio`.
- I comandi WebDriver non vengono segnalati ai reporter WDIO, quindi Allure non mostra step WebDriver né screenshot automatici.
- `--watch`, `--repeat` e `wdio:specs` o `wdio:exclude` per singola capability non sono supportati. Il testrunner si interrompe con un errore invece di ignorarli.