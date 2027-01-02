---
id: vitest-framework
title: Vitest-Framework
description: "Vitest-Specs mit dem WDIO-Testrunner ausführen: framework 'vitest' und vitestOpts konfigurieren, Setup mit globalSetup und setupFiles teilen sowie Fixtures, parallele Tests, Mocks, Snapshots und Wiederholungen nutzen."
---

Verwenden Sie das Vitest-Framework (`framework: 'vitest'`), wenn Sie die Test-API von Vitest in Ihren WebdriverIO-Specs nutzen möchten, insbesondere [Fixtures](pageobjects#page-objects-as-fixtures) mit `test.extend` und `test.concurrent`. Vitest plant die Tests, daher startet der Testrunner keine WDIO-Worker. Mocha bleibt für die meisten Projekte die Standardwahl, siehe [Frameworks](frameworks).

## Installation {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` ist eine Peer-Dependency, sodass Ihr Projekt und der Adapter eine gemeinsame Kopie verwenden. `expect-webdriverio` wird mit dem Adapter installiert. `npm init wdio` bietet Vitest für neue Web- und Mobile-E2E-Projekte an, und `npx wdio install framework vitest` richtet es in einem bestehenden Projekt ein.

## Konfiguration {#configuration}

Die folgende Konfiguration setzt jede Option, auf die sich dieser Leitfaden bezieht.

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

`vitestOpts` akzeptiert die `test`-Optionen von Vitest, mit Ausnahme von zwei Optionen, die das Framework selbst ausliest:

- `parallelMode`: führt `test.concurrent`-Tests gleichzeitig aus, jeden in seinem eigenen Browsing-Kontext. Erfordert eine WebDriver-BiDi-Session. Wählen Sie `'userContexts'`, wenn Tests sich einloggen oder Cookies ändern, da jeder Test dadurch seinen eigenen Speicher erhält.
- `maxParallelContexts`: begrenzt, wie viele parallele Tests gleichzeitig laufen. Entspricht Vitests `maxConcurrency`. Standard: `os.cpus().length`.

Das Framework setzt `include` (aus den WDIO-`specs`) und `pool` immer selbst, daher haben Werte dafür in `vitestOpts` keine Wirkung.

Das Top-Level-`bail` setzt Vitests `bail`, und `maxInstances` (oder `wdio:maxInstances` pro Capability) setzt Vitests `maxWorkers`. Die WDIO-Reporter in `reporters` erhalten die Ergebnisse, während `vitestOpts.reporters` die eigene Ausgabe von Vitest konfiguriert, siehe [Reporter](#reporters).

Führen Sie es wie jedes andere WDIO-Projekt aus:

```sh
npx wdio run wdio.conf.ts
```

## Globals und TypeScript {#globals-and-typescript}

Vitest-Globals sind zur Laufzeit aktiviert. `browser`, `driver`, `$`, `$$` und `expect` sind ebenfalls global, daher müssen Specs sie nicht importieren. `waitforTimeout` und `waitforInterval` aus der Konfiguration legen die Standardwerte für die Wartezeiten von `expect` fest.

Importieren Sie `describe`, `test` und die Hooks aus `vitest`, damit TypeScript ihre Typen kennt.

Das globale `expect` ist die WebdriverIO-[Assertion-Bibliothek](assertion) (`expect-webdriverio`), die Vitests eigenes `expect` ersetzt. Verwenden Sie niemals `import { expect } from 'vitest'`: Dieses `expect` hat keine WebdriverIO-Matcher wie `toBeDisplayed`. Für Vitest-Matcher wie Snapshots verwenden Sie das `expect` aus dem Testkontext, siehe [Snapshots](#snapshots).

Jede Capability wird zu einem Vitest-Projekt mit dem Namen `<browserName>-<index>`, zum Beispiel `chrome-0`. Jede Spec-Datei öffnet ihre eigene Browser-Session in `beforeAll` und schließt sie in `afterAll`.

Fügen Sie für TypeScript `@wdio/globals/types` und `@wdio/vitest-framework` zu `types` hinzu, damit die Globals und `vitestOpts` typisiert sind:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Globales Setup {#global-setup}

`vitestOpts.globalSetup` läuft einmal pro `wdio run` im Vitest-Hauptprozess, nicht einmal pro Capability. Dort existiert keine Browser-Session, daher ist `browser` undefiniert. Verwenden Sie es für API- oder Daten-Setup.
Übergeben Sie Werte an die Specs mit `project.provide(key, value)` in der Setup-Datei und `inject(key)` aus `vitest` in der Spec:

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

Die `ProvidedContext`-Erweiterung typisiert `inject()` nur, wenn `global-setup.ts` Teil Ihres `tsconfig.json`-Programms ist.

Die WDIO-Hooks `onPrepare` und `onComplete` sind die Alternative, wenn Sie die WDIO-Konfiguration oder die Launcher-Services benötigen. Sie laufen einmal im Launcher. Änderungen an der Top-Level-Konfiguration in `onPrepare` erreichen die Specs nicht, da jeder Vitest-Worker die Konfigurationsdatei erneut einliest. Änderungen an Capabilities erreichen sie hingegen.

## Globale Hooks und Setup-Dateien {#global-hooks-and-setup-files}

Die WDIO-Hooks in `wdio.conf.ts` laufen im Vitest-Worker: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` und `afterSession`. `beforeSession`, `before`, `after` und `afterSession` laufen einmal pro Spec-Datei, `beforeTest` und `afterTest` einmal pro Test. Die Launcher-Hooks `onPrepare` und `onComplete` laufen einmal pro Durchlauf.

Diese Hooks werden nicht ausgeführt: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` und `onWorkerEnd`.

Für Code, der um jeden Test jeder Spec herum laufen muss, verwenden Sie eine Setup-Datei. `vitestOpts.setupFiles` läuft einmal pro Spec-Datei vor deren Tests. Registrieren Sie dort Root-`beforeEach`- oder `afterEach`-Hooks, und sie gelten für jede Spec. Dieses Beispiel erstellt einen Screenshot, wenn ein Test fehlschlägt:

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

`onTestFailed` registriert den Handler nur für den aktuellen Test, sodass er auch bei parallel laufenden Tests korrekt bleibt. Destrukturieren Sie das Kontextargument des Hooks (`({ task })`) statt eines einfachen Parameters: Sobald eine Spec `test.extend` verwendet, lehnt Vitest Hooks, deren erstes Argument kein Objektmuster ist, mit `FixtureParseError` ab.

## Fixtures {#fixtures}

Vitest-Fixtures, definiert mit `test.extend`, geben jedem Test ein Page Object, das er in seiner Signatur deklariert. Eine dateibezogene Fixture (`{ scope: 'file' }`) läuft stattdessen einmal pro Spec-Datei. Das erste Argument einer Fixture muss destrukturiert werden, auch wenn sie keine andere Fixture verwendet:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest requires the first argument to be destructured
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Testbezogene Page Objects funktionieren genauso. Fixtures laufen auch innerhalb von `test.concurrent`-Tests, sodass ihre Befehle das Fenster des jeweiligen Tests ansprechen. Der Abschnitt [Page Objects als Fixtures](pageobjects#page-objects-as-fixtures) enthält ein vollständiges Beispiel mit Login und Logout.

## Parallele Tests {#concurrent-tests}

`describe.concurrent` und `test.concurrent` führen Tests einer Spec-Datei gleichzeitig aus, jeden in seinem eigenen Browserfenster. Sie benötigen `vitestOpts.parallelMode` und eine WebDriver-BiDi-Session (`webSocketUrl: true`) mit der Capability `'wdio:experimentalBiDiCommands': true`. Unter [Parallele Tests in einer Spec-Datei](ParallelTests.md) erfahren Sie, was sich bei den Element-Befehlen ändert.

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

Ohne `parallelMode` schlägt der Durchlauf mit diesem Fehler fehl:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Ohne die Capability schlägt er fehl mit:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Tabellentests {#table-tests}

`test.for` übergibt jeden Fall als erstes Argument und den Testkontext als zweites, sodass Sie dort das Kontext-`expect` verwenden können:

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

`test.each` funktioniert für einzelne Tests genauso wie `describe.each`.

## Wiederholungen {#retries}

`vitestOpts.retry` wiederholt jeden fehlschlagenden Test. Ein Test kann seine eigene Anzahl als zweites Argument festlegen, und `test.fails` ist erfolgreich, wenn der Test einen Fehler wirft:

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

Jeder Versuch wird an die WDIO-Reporter gemeldet: fehlgeschlagene Versuche als Wiederholungen, der letzte Versuch als Ergebnis. `specFileRetries` wird ignoriert, verwenden Sie stattdessen `vitestOpts.retry`.

## Sharding und Filtern {#sharding-and-filtering}

`wdio run --shard=1/2` wird vom WDIO-Launcher verarbeitet. Er verteilt die Spec-Dateien auf die Shards, und ein Shard ohne Spec-Dateien beendet sich, ohne Vitest zu starten:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` akzeptiert Vitests Shard-String, zum Beispiel `'1/2'`, und wird an Vitest übergeben, das die Tests selbst aufteilt:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Kombinieren Sie nicht beides. Der Launcher teilt zuerst die Spec-Dateien auf, dann teilt Vitest sie innerhalb jedes Shards erneut auf, sodass die Kombination doppelt aufteilt und jeder Shard nur einen Teil seiner Specs ausführt.

`--spec` und `exclude` wählen die Spec-Dateien aus, wie in den anderen Frameworks. `wdio run` hat keine `--grep`-Option. Um nur Tests auszuführen, deren Namen übereinstimmen, verwenden Sie `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Verwenden Sie `sequence.shuffle` mit `sequence.seed` in `vitestOpts`, um Tests in einer zufälligen, aber reproduzierbaren Reihenfolge auszuführen, wie im Beispiel unter [Konfiguration](#configuration) gezeigt.

## Mocking {#mocking}

Die Mocking-API von Vitest funktioniert im Vitest-Worker, sie mockt also Ihren Node-Code, etwa ein Hilfsmodul, und kann Browser-Befehle ausspionieren:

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

`vi.useFakeTimers()` simuliert nur die Timer des Node-Workers, nicht die Uhr des Browsers. Um die Zeit auf der Seite zu steuern, verwenden Sie `browser.emulate('clock')`.

## Snapshots {#snapshots}

Das globale `expect` ist die WebdriverIO-Assertion-Bibliothek, die keine Snapshot-Matcher hat. Verwenden Sie das `expect` aus dem Testkontext für `toMatchSnapshot` und `toMatchInlineSnapshot`. Das Kontext-`expect` hat keine WebdriverIO-Matcher wie `toBeDisplayed`, extrahieren Sie daher zuerst den Text:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Tests überspringen {#skipping-tests}

Überspringen Sie einen Test zur Laufzeit mit `ctx.skip(condition, note)`, was den Test stoppt, wenn die Bedingung wahr ist:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` entscheidet zum Zeitpunkt der Sammlung der Tests, verwenden Sie es daher nur für Werte, die vor dem Start der Session existieren, wie `process.env`. Ein `test.skipIf(browser...)` schlägt beim Sammeln mit `ReferenceError: browser is not defined` fehl, da `browser` erst in `beforeAll` gesetzt wird.

## Reporter {#reporters}

- Die WDIO-Datei-Reporter in `reporters`, wie `junit`, `allure`, `json` und `html`, erhalten die Ergebnisse.
- Die Konsolen-Reporter `spec`, `dot` und `concise` werden ignoriert, da Vitest die Konsolenausgabe übernimmt. Setzen Sie `vitestOpts.reporters`, um sie zu ändern.
- `vitestOpts.reporters` akzeptiert Vitests eigene Reporter, wie `'junit'` oder `'json'`. Vitests `html`-Reporter erfordert die Installation von `@vitest/ui`.
- `ctx.annotate` und Test-Tags erreichen nur Vitest-Reporter.

## Programmatische Ausführung {#running-programmatically}

`Launcher.run()` liefert den Exit-Code zurück. Wie bei den anderen Frameworks setzt es `process.exitCode` nicht, übergeben Sie den Code daher selbst an `process.exit`:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Einschränkungen {#limitations}

Die [Paket-README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) listet alle Einschränkungen auf. Die häufigsten:

- Multi-Remote-Capabilities werden noch nicht unterstützt.
- `expect.poll` ist nicht verfügbar, da das globale `expect` aus `expect-webdriverio` stammt.
- WebDriver-Befehle werden nicht an die WDIO-Reporter gemeldet, daher zeigt Allure keine WebDriver-Schritte und keine automatischen Screenshots.
- `--watch`, `--repeat` sowie `wdio:specs` oder `wdio:exclude` pro Capability werden nicht unterstützt. Der Testrunner bricht mit einem Fehler ab, anstatt sie zu ignorieren.