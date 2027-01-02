---
id: vitest-framework
title: Framework Vitest
description: "Uruchamiaj specyfikacje Vitest za pomocą testrunnera WDIO: skonfiguruj framework 'vitest' i vitestOpts, współdziel konfigurację za pomocą globalSetup i setupFiles oraz korzystaj z fixtures, testów współbieżnych, mocków, snapshotów i ponowień."
---

Używaj frameworka Vitest (`framework: 'vitest'`), gdy chcesz korzystać z API testowego Vitest w swoich specyfikacjach WebdriverIO, zwłaszcza z [fixtures](pageobjects#page-objects-as-fixtures) za pomocą `test.extend` oraz z `test.concurrent`. To Vitest planuje wykonanie testów, więc testrunner nie uruchamia żadnych workerów WDIO. Mocha pozostaje domyślnym wyborem dla większości projektów, zobacz [Frameworki](frameworks).

## Instalacja {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` jest zależnością typu peer, więc Twój projekt i adapter współdzielą jedną kopię. `expect-webdriverio` jest instalowany razem z adapterem. `npm init wdio` oferuje Vitest dla nowych projektów E2E webowych i mobilnych, a `npx wdio install framework vitest` konfiguruje go w istniejącym projekcie.

## Konfiguracja {#configuration}

Poniższa konfiguracja ustawia każdą opcję, do której odnosi się ten przewodnik.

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

`vitestOpts` przyjmuje opcje `test` Vitest, z wyjątkiem dwóch, które framework odczytuje samodzielnie:

- `parallelMode`: uruchamia testy `test.concurrent` jednocześnie, każdy we własnym kontekście przeglądania. Wymaga sesji WebDriver BiDi. Wybierz `'userContexts'`, gdy testy logują się lub zmieniają ciasteczka, ponieważ zapewnia to każdemu testowi własny magazyn danych.
- `maxParallelContexts`: ogranicza liczbę testów współbieżnych uruchamianych jednocześnie. Mapuje się na `maxConcurrency` w Vitest. Domyślnie: `os.cpus().length`.

Framework zawsze sam ustawia `include` (na podstawie `specs` z WDIO) oraz `pool`, więc wartości dla nich w `vitestOpts` nie mają żadnego efektu.

`bail` najwyższego poziomu ustawia `bail` w Vitest, a `maxInstances` (lub `wdio:maxInstances` dla poszczególnych capability) ustawia `maxWorkers` w Vitest. Reportery WDIO w `reporters` otrzymują wyniki, natomiast `vitestOpts.reporters` konfiguruje własne wyjście Vitest, zobacz [Reportery](#reporters).

Uruchamiaj go jak każdy inny projekt WDIO:

```sh
npx wdio run wdio.conf.ts
```

## Zmienne globalne i TypeScript {#globals-and-typescript}

Zmienne globalne Vitest są włączone w czasie wykonywania. `browser`, `driver`, `$`, `$$` i `expect` również są zmiennymi globalnymi, więc specyfikacje ich nie importują. `waitforTimeout` i `waitforInterval` z konfiguracji ustawiają domyślne wartości oczekiwań `expect`.

Importuj `describe`, `test` i hooki z `vitest`, aby TypeScript znał ich typy.

Globalny `expect` to [biblioteka asercji](assertion) WebdriverIO (`expect-webdriverio`), która zastępuje własny `expect` Vitest. Nigdy nie używaj `import { expect } from 'vitest'`: ten `expect` nie ma matcherów WebdriverIO, takich jak `toBeDisplayed`. Dla matcherów Vitest, takich jak snapshoty, używaj `expect` z kontekstu testu, zobacz [Snapshoty](#snapshots).

Każda capability staje się jednym projektem Vitest o nazwie `<browserName>-<index>`, na przykład `chrome-0`. Każdy plik specyfikacji otwiera własną sesję przeglądarki w `beforeAll` i zamyka ją w `afterAll`.

W przypadku TypeScript dodaj `@wdio/globals/types` i `@wdio/vitest-framework` do `types`, aby zmienne globalne i `vitestOpts` były otypowane:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Globalna konfiguracja {#global-setup}

`vitestOpts.globalSetup` uruchamia się raz na każde `wdio run` w głównym procesie Vitest, a nie raz na capability. Nie istnieje tam żadna sesja przeglądarki, więc `browser` jest niezdefiniowany. Używaj go do przygotowania API lub danych.
Przekazuj wartości do specyfikacji za pomocą `project.provide(key, value)` w pliku konfiguracyjnym oraz `inject(key)` z `vitest` w specyfikacji:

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

Rozszerzenie `ProvidedContext` typuje `inject()` tylko wtedy, gdy `global-setup.ts` jest częścią programu z Twojego `tsconfig.json`.

Hooki WDIO `onPrepare` i `onComplete` są alternatywą, gdy potrzebujesz konfiguracji WDIO lub usług launchera. Uruchamiają się raz w launcherze. Zmiany w konfiguracji najwyższego poziomu wprowadzone w `onPrepare` nie docierają do specyfikacji, ponieważ każdy worker Vitest ponownie parsuje plik konfiguracyjny. Zmiany w capabilities do nich docierają.

## Globalne hooki i pliki konfiguracyjne {#global-hooks-and-setup-files}

Hooki WDIO w `wdio.conf.ts` uruchamiają się w workerze Vitest: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` i `afterSession`. `beforeSession`, `before`, `after` i `afterSession` uruchamiają się raz na plik specyfikacji, a `beforeTest` i `afterTest` raz na test. Hooki launchera `onPrepare` i `onComplete` uruchamiają się raz na przebieg.

Te hooki nie są uruchamiane: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` i `onWorkerEnd`.

Dla kodu, który musi działać wokół każdego testu każdej specyfikacji, użyj pliku konfiguracyjnego. `vitestOpts.setupFiles` uruchamia się raz na plik specyfikacji przed jego testami. Zarejestruj tam główne hooki `beforeEach` lub `afterEach`, a będą one obowiązywać we wszystkich specyfikacjach. Ten przykład wykonuje zrzut ekranu, gdy test się nie powiedzie:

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

`onTestFailed` rejestruje handler tylko dla bieżącego testu, więc działa poprawnie także wtedy, gdy testy są uruchamiane współbieżnie. Destrukturyzuj argument kontekstu hooka (`({ task })`), a nie używaj zwykłego parametru: gdy specyfikacja używa `test.extend`, Vitest odrzuca hooki, których pierwszy argument nie jest wzorcem obiektu, zgłaszając `FixtureParseError`.

## Fixtures {#fixtures}

Fixtures Vitest, definiowane za pomocą `test.extend`, dają każdemu testowi obiekt strony, który deklaruje on w swojej sygnaturze. Fixture o zasięgu pliku (`{ scope: 'file' }`) uruchamia się zamiast tego raz na plik specyfikacji. Pierwszy argument fixture musi być zdestrukturyzowany, nawet jeśli nie używa ona żadnej innej fixture:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest wymaga, aby pierwszy argument był zdestrukturyzowany
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Obiekty stron o zasięgu testu działają w ten sam sposób. Fixtures działają również wewnątrz testów `test.concurrent`, więc ich polecenia trafiają do okna danego testu. Sekcja [obiekty stron jako fixtures](pageobjects#page-objects-as-fixtures) zawiera kompletny przykład z logowaniem i wylogowaniem.

## Testy współbieżne {#concurrent-tests}

`describe.concurrent` i `test.concurrent` uruchamiają testy jednego pliku specyfikacji jednocześnie, każdy we własnym oknie przeglądarki. Wymagają `vitestOpts.parallelMode` oraz sesji WebDriver BiDi (`webSocketUrl: true`) z capability `'wdio:experimentalBiDiCommands': true`. Zobacz [Testy równoległe w pliku specyfikacji](ParallelTests.md), aby dowiedzieć się, co zmienia się w poleceniach elementów.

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

Bez `parallelMode` przebieg kończy się niepowodzeniem z tym błędem:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Bez tej capability kończy się niepowodzeniem z:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Testy tabelaryczne {#table-tests}

`test.for` przekazuje każdy przypadek jako pierwszy argument, a kontekst testu jako drugi, dzięki czemu możesz tam użyć `expect` z kontekstu:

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

`test.each` działa dla pojedynczych testów tak samo jak `describe.each`.

## Ponowienia {#retries}

`vitestOpts.retry` ponawia każdy nieudany test. Test może ustawić własną liczbę ponowień jako drugi argument, a `test.fails` kończy się sukcesem, gdy test rzuci wyjątek:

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

Każda próba jest raportowana do reporterów WDIO: nieudane próby jako ponowienia, a ostatnia próba jako wynik. `specFileRetries` jest ignorowane, zamiast tego używaj `vitestOpts.retry`.

## Sharding i filtrowanie {#sharding-and-filtering}

`wdio run --shard=1/2` jest obsługiwane przez launcher WDIO. Dzieli on pliki specyfikacji między shardy, a shard bez plików specyfikacji kończy działanie bez uruchamiania Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` przyjmuje ciąg shardu Vitest, na przykład `'1/2'`, i jest przekazywane do Vitest, który samodzielnie dzieli testy na shardy:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Nie łącz obu sposobów. Launcher najpierw dzieli pliki specyfikacji, a następnie Vitest dzieli je ponownie wewnątrz każdego shardu, więc takie połączenie dzieli na shardy dwukrotnie i każdy shard uruchamia tylko część swoich specyfikacji.

`--spec` i `exclude` wybierają pliki specyfikacji, tak jak w innych frameworkach. `wdio run` nie ma opcji `--grep`, więc aby uruchomić tylko testy, których nazwy pasują do wzorca, użyj `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Użyj `sequence.shuffle` razem z `sequence.seed` w `vitestOpts`, aby uruchamiać testy w losowej kolejności, którą można odtworzyć, jak pokazano w przykładzie [konfiguracji](#configuration).

## Mockowanie {#mocking}

API mockowania Vitest działa w workerze Vitest, więc mockuje Twój kod Node, taki jak moduł pomocniczy, i śledzi polecenia przeglądarki:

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

`vi.useFakeTimers()` podmienia tylko timery workera Node, a nie zegar przeglądarki. Aby kontrolować czas na stronie, użyj `browser.emulate('clock')`.

## Snapshoty {#snapshots}

Globalny `expect` to biblioteka asercji WebdriverIO, która nie ma matcherów snapshotów. Dla `toMatchSnapshot` i `toMatchInlineSnapshot` używaj `expect` z kontekstu testu. `expect` z kontekstu nie ma matcherów WebdriverIO, takich jak `toBeDisplayed`, więc najpierw wyodrębnij tekst:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Pomijanie testów {#skipping-tests}

Pomiń test w czasie wykonywania za pomocą `ctx.skip(condition, note)`, które zatrzymuje test, gdy warunek jest spełniony:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` podejmuje decyzję w czasie zbierania testów, więc używaj go tylko dla wartości, które istnieją przed rozpoczęciem sesji, takich jak `process.env`. `test.skipIf(browser...)` kończy się niepowodzeniem podczas zbierania testów z błędem `ReferenceError: browser is not defined`, ponieważ `browser` jest ustawiany w `beforeAll`.

## Reportery {#reporters}

- Plikowe reportery WDIO w `reporters`, takie jak `junit`, `allure`, `json` i `html`, otrzymują wyniki.
- Reportery konsolowe `spec`, `dot` i `concise` są ignorowane, ponieważ to Vitest zarządza wyjściem konsoli. Ustaw `vitestOpts.reporters`, aby je zmienić.
- `vitestOpts.reporters` akceptuje własne reportery Vitest, takie jak `'junit'` lub `'json'`. Reporter `html` Vitest wymaga zainstalowania `@vitest/ui`.
- `ctx.annotate` i tagi testów docierają tylko do reporterów Vitest.

## Uruchamianie programowe {#running-programmatically}

`Launcher.run()` zwraca kod wyjścia. Podobnie jak w innych frameworkach, nie ustawia `process.exitCode`, więc samodzielnie przekaż kod do `process.exit`:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Ograniczenia {#limitations}

[README pakietu](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) wymienia wszystkie ograniczenia. Najczęstsze z nich:

- Capabilities multi-remote nie są jeszcze obsługiwane.
- `expect.poll` nie jest dostępne, ponieważ globalny `expect` pochodzi z `expect-webdriverio`.
- Polecenia WebDriver nie są raportowane do reporterów WDIO, więc Allure nie pokazuje kroków WebDriver ani automatycznych zrzutów ekranu.
- `--watch`, `--repeat` oraz `wdio:specs` lub `wdio:exclude` dla poszczególnych capability nie są obsługiwane. Testrunner zatrzymuje się z błędem zamiast je ignorować.