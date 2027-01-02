---
id: vitest-framework
title: Vitest-ramverket
description: "Kör Vitest-specar med WDIO-testrunnern: konfigurera framework 'vitest' och vitestOpts, dela setup med globalSetup och setupFiles, och använd fixtures, samtidiga tester, mocks, snapshots och omförsök."
---

Använd Vitest-ramverket (`framework: 'vitest'`) när du vill ha Vitests test-API i dina WebdriverIO-specar, särskilt [fixtures](pageobjects#page-objects-as-fixtures) med `test.extend` och `test.concurrent`. Vitest schemalägger testerna, så testrunnern startar inga WDIO-workers. Mocha förblir standardvalet för de flesta projekt, se [Ramverk](frameworks).

## Installation {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` är ett peer dependency, så ditt projekt och adaptern delar en och samma kopia. `expect-webdriverio` installeras tillsammans med adaptern. `npm init wdio` erbjuder Vitest för nya E2E-projekt för webb och mobil, och `npx wdio install framework vitest` konfigurerar det i ett befintligt projekt.

## Konfiguration {#configuration}

Konfigurationen nedan sätter alla alternativ som den här guiden hänvisar till.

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

`vitestOpts` tar emot Vitests `test`-alternativ, förutom två som ramverket läser själv:

- `parallelMode`: kör `test.concurrent`-tester samtidigt, vart och ett i sin egen webbläsarkontext. Kräver en WebDriver BiDi-session. Välj `'userContexts'` när tester loggar in eller ändrar cookies, eftersom det ger varje test sin egen lagring.
- `maxParallelContexts`: begränsar hur många samtidiga tester som körs på en gång. Motsvarar Vitests `maxConcurrency`. Standard: `os.cpus().length`.

Ramverket sätter alltid `include` (från WDIO:s `specs`) och `pool` själv, så värden för dessa i `vitestOpts` har ingen effekt.

Toppnivåns `bail` sätter Vitests `bail`, och `maxInstances` (eller `wdio:maxInstances` per capability) sätter Vitests `maxWorkers`. WDIO-reportrarna i `reporters` tar emot resultaten, medan `vitestOpts.reporters` konfigurerar Vitests egen utdata, se [Reportrar](#reporters).

Kör det som vilket annat WDIO-projekt som helst:

```sh
npx wdio run wdio.conf.ts
```

## Globaler och TypeScript {#globals-and-typescript}

Vitests globaler är aktiverade vid körning. `browser`, `driver`, `$`, `$$` och `expect` är också globaler, så specar importerar dem inte. `waitforTimeout` och `waitforInterval` från konfigurationen sätter standardvärdena för `expect`s väntetider.

Importera `describe`, `test` och hookarna från `vitest` så att TypeScript känner till deras typer.

Den globala `expect` är WebdriverIO:s [assertionsbibliotek](assertion) (`expect-webdriverio`), som ersätter Vitests egen `expect`. Använd aldrig `import { expect } from 'vitest'`: den `expect` har inga WebdriverIO-matchers som `toBeDisplayed`. För Vitest-matchers som snapshots, använd `expect` från testkontexten, se [Snapshots](#snapshots).

Varje capability blir ett Vitest-projekt, med namnet `<browserName>-<index>`, till exempel `chrome-0`. Varje specfil öppnar sin egen webbläsarsession i `beforeAll` och stänger den i `afterAll`.

För TypeScript, lägg till `@wdio/globals/types` och `@wdio/vitest-framework` i `types` så att globalerna och `vitestOpts` blir typade:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Global setup {#global-setup}

`vitestOpts.globalSetup` körs en gång per `wdio run` i Vitests huvudprocess, inte en gång per capability. Ingen webbläsarsession finns där, så `browser` är undefined. Använd det för API- eller datasetup.
Skicka värden till specarna med `project.provide(key, value)` i setup-filen och `inject(key)` från `vitest` i specen:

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

`ProvidedContext`-utökningen typar `inject()` endast när `global-setup.ts` ingår i ditt `tsconfig.json`-program.

WDIO-hookarna `onPrepare` och `onComplete` är alternativet när du behöver WDIO-konfigurationen eller launcher-tjänsterna. De körs en gång i launchern. Ändringar av toppnivåkonfigurationen som görs i `onPrepare` når inte specarna, eftersom varje Vitest-worker tolkar konfigurationsfilen på nytt. Ändringar av capabilities når dem däremot.

## Globala hookar och setup-filer {#global-hooks-and-setup-files}

WDIO-hookarna i `wdio.conf.ts` körs i Vitest-workern: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` och `afterSession`. `beforeSession`, `before`, `after` och `afterSession` körs en gång per specfil, `beforeTest` och `afterTest` en gång per test. Launcher-hookarna `onPrepare` och `onComplete` körs en gång per körning.

Dessa hookar körs inte: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` och `onWorkerEnd`.

För kod som måste köras runt varje test i varje spec, använd en setup-fil. `vitestOpts.setupFiles` körs en gång per specfil före dess tester. Registrera `beforeEach`- eller `afterEach`-hookar på rotnivå där, så gäller de för varje spec. Det här exemplet tar en skärmbild när ett test misslyckas:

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

`onTestFailed` registrerar hanteraren endast för det aktuella testet, så den förblir korrekt när tester körs samtidigt. Destrukturera hookens kontextargument (`({ task })`), inte en vanlig parameter: så snart en spec använder `test.extend` avvisar Vitest hookar vars första argument inte är ett objektmönster med `FixtureParseError`.

## Fixtures {#fixtures}

Vitest-fixtures, definierade med `test.extend`, ger varje test ett page object som det deklarerar i sin signatur. En filomfattande fixture (`{ scope: 'file' }`) körs i stället en gång per specfil. Det första argumentet till en fixture måste destruktureras, även när den inte använder någon annan fixture:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest kräver att det första argumentet destruktureras
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Testomfattande page objects fungerar på samma sätt. Fixtures körs också inuti `test.concurrent`-tester, så deras kommandon riktar sig mot det testets fönster. Avsnittet [page objects som fixtures](pageobjects#page-objects-as-fixtures) har ett komplett exempel med inloggning och utloggning.

## Samtidiga tester {#concurrent-tests}

`describe.concurrent` och `test.concurrent` kör tester i en specfil samtidigt, vart och ett i sitt eget webbläsarfönster. De behöver `vitestOpts.parallelMode` och en WebDriver BiDi-session (`webSocketUrl: true`) med capabilityn `'wdio:experimentalBiDiCommands': true`. Se [Parallella tester i en specfil](ParallelTests.md) för vad som ändras i elementkommandona.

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

Utan `parallelMode` misslyckas körningen med detta fel:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Utan capabilityn misslyckas den med:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Tabelltester {#table-tests}

`test.for` skickar varje fall som första argument och testkontexten som andra, så du kan använda kontextens `expect` där:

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

`test.each` fungerar på samma sätt som `describe.each` för enskilda tester.

## Omförsök {#retries}

`vitestOpts.retry` gör omförsök för varje misslyckat test. Ett test kan ange sitt eget antal som andra argument, och `test.fails` godkänns när testet kastar ett fel:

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

Varje försök rapporteras till WDIO-reportrarna: misslyckade försök som omförsök, det sista försöket som resultatet. `specFileRetries` ignoreras, använd `vitestOpts.retry` i stället.

## Sharding och filtrering {#sharding-and-filtering}

`wdio run --shard=1/2` hanteras av WDIO-launchern. Den delar upp specfilerna mellan shards, och en shard utan specfiler avslutas utan att starta Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` tar emot Vitests shard-sträng, till exempel `'1/2'`, och skickas vidare till Vitest, som shardar testerna på egen hand:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Kombinera inte båda. Launchern delar först upp specfilerna, sedan delar Vitest upp dem igen inuti varje shard, så kombinationen shardar två gånger och varje shard kör bara en del av sina specar.

`--spec` och `exclude` väljer specfilerna, som i de andra ramverken. `wdio run` har inget `--grep`-alternativ, så för att bara köra tester vars namn matchar, använd `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Använd `sequence.shuffle` med `sequence.seed` i `vitestOpts` för att köra tester i en slumpmässig ordning som du kan återskapa, som visas i [konfigurationsexemplet](#configuration).

## Mockning {#mocking}

Vitests mock-API fungerar i Vitest-workern, så det mockar din Node-kod, till exempel en hjälpmodul, och spionerar på webbläsarkommandon:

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

`vi.useFakeTimers()` fejkar endast timers i Node-workern, inte webbläsarens klocka. För att styra tiden på sidan, använd `browser.emulate('clock')`.

## Snapshots {#snapshots}

Den globala `expect` är WebdriverIO:s assertionsbibliotek, som saknar snapshot-matchers. Använd `expect` från testkontexten för `toMatchSnapshot` och `toMatchInlineSnapshot`. Kontextens `expect` har inga WebdriverIO-matchers som `toBeDisplayed`, så extrahera texten först:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Hoppa över tester {#skipping-tests}

Hoppa över ett test vid körning med `ctx.skip(condition, note)`, som stoppar testet när villkoret är sant:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` avgör vid insamlingen, så använd det bara för värden som finns innan sessionen startar, till exempel `process.env`. En `test.skipIf(browser...)` misslyckas vid insamlingen med `ReferenceError: browser is not defined`, eftersom `browser` sätts i `beforeAll`.

## Reportrar {#reporters}

- WDIO:s filreportrar i `reporters`, som `junit`, `allure`, `json` och `html`, tar emot resultaten.
- Konsolreportrarna `spec`, `dot` och `concise` ignoreras, eftersom Vitest äger konsolutdatan. Sätt `vitestOpts.reporters` för att ändra den.
- `vitestOpts.reporters` accepterar Vitests egna reportrar, som `'junit'` eller `'json'`. Vitests `html`-reporter kräver att `@vitest/ui` är installerat.
- `ctx.annotate` och testtaggar når endast Vitest-reportrar.

## Köra programmatiskt {#running-programmatically}

`Launcher.run()` resolvar till avslutningskoden. Precis som i de andra ramverken sätter den inte `process.exitCode`, så skicka koden till `process.exit` själv:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Begränsningar {#limitations}

[Paketets README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) listar alla begränsningar. De vanligaste:

- Multi-remote-capabilities stöds inte ännu.
- `expect.poll` är inte tillgängligt, eftersom den globala `expect` kommer från `expect-webdriverio`.
- WebDriver-kommandon rapporteras inte till WDIO-reportrarna, så Allure visar inga WebDriver-steg och inga automatiska skärmbilder.
- `--watch`, `--repeat` och `wdio:specs` eller `wdio:exclude` per capability stöds inte. Testrunnern avbryts med ett fel i stället för att ignorera dem.