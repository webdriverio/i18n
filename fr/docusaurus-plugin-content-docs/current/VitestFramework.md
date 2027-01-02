---
id: vitest-framework
title: Framework Vitest
description: "Exécutez des specs Vitest avec le testrunner WDIO : configurez le framework 'vitest' et vitestOpts, partagez la configuration avec globalSetup et setupFiles, et utilisez les fixtures, les tests concurrents, les mocks, les snapshots et les nouvelles tentatives."
---

Utilisez le framework Vitest (`framework: 'vitest'`) lorsque vous souhaitez utiliser l'API de test de Vitest dans vos specs WebdriverIO, en particulier les [fixtures](pageobjects#page-objects-as-fixtures) avec `test.extend` et `test.concurrent`. Vitest planifie les tests, le testrunner ne démarre donc aucun worker WDIO. Mocha reste le choix par défaut pour la plupart des projets, voir [Frameworks](frameworks).

## Installation {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` est une dépendance pair (peer dependency), de sorte que votre projet et l'adaptateur partagent une seule copie. `expect-webdriverio` est installé avec l'adaptateur. `npm init wdio` propose Vitest pour les nouveaux projets E2E web et mobiles, et `npx wdio install framework vitest` l'installe dans un projet existant.

## Configuration {#configuration}

La configuration ci-dessous définit toutes les options auxquelles ce guide fait référence.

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

`vitestOpts` accepte les options `test` de Vitest, à l'exception de deux que le framework lit lui-même :

- `parallelMode` : exécute les tests `test.concurrent` simultanément, chacun dans son propre contexte de navigation. Nécessite une session WebDriver BiDi. Choisissez `'userContexts'` lorsque les tests se connectent ou modifient des cookies, car cela donne à chaque test son propre stockage.
- `maxParallelContexts` : limite le nombre de tests concurrents exécutés en même temps. Correspond à `maxConcurrency` de Vitest. Par défaut : `os.cpus().length`.

Le framework définit toujours lui-même `include` (à partir des `specs` WDIO) et `pool`, de sorte que les valeurs de ces options dans `vitestOpts` n'ont aucun effet.

L'option `bail` de premier niveau définit le `bail` de Vitest, et `maxInstances` (ou `wdio:maxInstances` par capability) définit le `maxWorkers` de Vitest. Les reporters WDIO dans `reporters` reçoivent les résultats, tandis que `vitestOpts.reporters` configure la sortie propre à Vitest, voir [Reporters](#reporters).

Exécutez-le comme n'importe quel autre projet WDIO :

```sh
npx wdio run wdio.conf.ts
```

## Globales et TypeScript {#globals-and-typescript}

Les globales de Vitest sont activées à l'exécution. `browser`, `driver`, `$`, `$$` et `expect` sont également des globales, les specs n'ont donc pas besoin de les importer. `waitforTimeout` et `waitforInterval` de la configuration définissent les valeurs par défaut des attentes d'`expect`.

Importez `describe`, `test` et les hooks depuis `vitest` pour que TypeScript connaisse leurs types.

Le `expect` global est la [bibliothèque d'assertions](assertion) de WebdriverIO (`expect-webdriverio`), qui remplace le `expect` propre à Vitest. N'utilisez jamais `import { expect } from 'vitest'` : ce `expect` ne possède pas les matchers WebdriverIO tels que `toBeDisplayed`. Pour les matchers Vitest comme les snapshots, utilisez le `expect` du contexte de test, voir [Snapshots](#snapshots).

Chaque capability devient un projet Vitest, nommé `<browserName>-<index>`, par exemple `chrome-0`. Chaque fichier de spec ouvre sa propre session de navigateur dans `beforeAll` et la ferme dans `afterAll`.

Pour TypeScript, ajoutez `@wdio/globals/types` et `@wdio/vitest-framework` à `types` afin que les globales et `vitestOpts` soient typés :

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Configuration globale {#global-setup}

`vitestOpts.globalSetup` s'exécute une fois par `wdio run` dans le processus principal de Vitest, et non une fois par capability. Aucune session de navigateur n'existe à cet endroit, `browser` est donc indéfini. Utilisez-le pour la préparation d'API ou de données.
Transmettez des valeurs aux specs avec `project.provide(key, value)` dans le fichier de configuration et `inject(key)` depuis `vitest` dans la spec :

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

L'augmentation `ProvidedContext` ne type `inject()` que lorsque `global-setup.ts` fait partie du programme de votre `tsconfig.json`.

Les hooks WDIO `onPrepare` et `onComplete` constituent l'alternative lorsque vous avez besoin de la configuration WDIO ou des services du launcher. Ils s'exécutent une seule fois dans le launcher. Les modifications apportées à la configuration de premier niveau dans `onPrepare` n'atteignent pas les specs, car chaque worker Vitest analyse à nouveau le fichier de configuration. Les modifications des capabilities, en revanche, les atteignent.

## Hooks globaux et fichiers de configuration {#global-hooks-and-setup-files}

Les hooks WDIO de `wdio.conf.ts` s'exécutent dans le worker Vitest : `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` et `afterSession`. `beforeSession`, `before`, `after` et `afterSession` s'exécutent une fois par fichier de spec, `beforeTest` et `afterTest` une fois par test. Les hooks du launcher `onPrepare` et `onComplete` s'exécutent une fois par exécution.

Ces hooks ne s'exécutent pas : `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` et `onWorkerEnd`.

Pour du code qui doit s'exécuter autour de chaque test de chaque spec, utilisez un fichier de configuration. `vitestOpts.setupFiles` s'exécute une fois par fichier de spec avant ses tests. Enregistrez-y des hooks racine `beforeEach` ou `afterEach`, et ils s'appliqueront à chaque spec. Cet exemple prend une capture d'écran lorsqu'un test échoue :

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

`onTestFailed` enregistre le gestionnaire uniquement pour le test en cours, il reste donc correct lorsque les tests s'exécutent de manière concurrente. Déstructurez l'argument de contexte du hook (`({ task })`), et non un simple paramètre : dès qu'une spec utilise `test.extend`, Vitest rejette avec `FixtureParseError` les hooks dont le premier argument n'est pas un motif d'objet.

## Fixtures {#fixtures}

Les fixtures Vitest, définies avec `test.extend`, fournissent à chaque test un page object qu'il déclare dans sa signature. Une fixture de portée fichier (`{ scope: 'file' }`) s'exécute plutôt une fois par fichier de spec. Le premier argument d'une fixture doit être déstructuré, même lorsqu'elle n'utilise aucune autre fixture :

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest exige que le premier argument soit déstructuré
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Les page objects de portée test fonctionnent de la même manière. Les fixtures s'exécutent également dans les tests `test.concurrent`, de sorte que leurs commandes ciblent la fenêtre de ce test. La section [page objects en tant que fixtures](pageobjects#page-objects-as-fixtures) contient un exemple complet avec connexion et déconnexion.

## Tests concurrents {#concurrent-tests}

`describe.concurrent` et `test.concurrent` exécutent les tests d'un fichier de spec simultanément, chacun dans sa propre fenêtre de navigateur. Ils nécessitent `vitestOpts.parallelMode` et une session WebDriver BiDi (`webSocketUrl: true`) avec la capability `'wdio:experimentalBiDiCommands': true`. Consultez [Tests parallèles dans un fichier de spec](ParallelTests.md) pour savoir ce qui change dans les commandes d'éléments.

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

Sans `parallelMode`, l'exécution échoue avec cette erreur :

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Sans la capability, elle échoue avec :

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Tests paramétrés {#table-tests}

`test.for` passe chaque cas en premier argument et le contexte de test en second, vous pouvez donc y utiliser le `expect` du contexte :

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

`test.each` fonctionne de la même manière que `describe.each` pour des tests individuels.

## Nouvelles tentatives {#retries}

`vitestOpts.retry` relance chaque test en échec. Un test peut définir son propre nombre en second argument, et `test.fails` réussit lorsque le test lève une exception :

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

Chaque tentative est signalée aux reporters WDIO : les tentatives échouées comme des nouvelles tentatives, la dernière tentative comme résultat. `specFileRetries` est ignoré, utilisez `vitestOpts.retry` à la place.

## Sharding et filtrage {#sharding-and-filtering}

`wdio run --shard=1/2` est géré par le launcher WDIO. Il répartit les fichiers de spec entre les shards, et un shard sans fichier de spec se termine sans démarrer Vitest :

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` accepte la chaîne de shard de Vitest, par exemple `'1/2'`, et est transmis à Vitest, qui répartit lui-même les tests :

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Ne combinez pas les deux. Le launcher répartit d'abord les fichiers de spec, puis Vitest les répartit à nouveau au sein de chaque shard ; la combinaison effectue donc un double sharding et chaque shard n'exécute qu'une partie de ses specs.

`--spec` et `exclude` sélectionnent les fichiers de spec, comme dans les autres frameworks. `wdio run` n'a pas d'option `--grep` ; pour n'exécuter que les tests dont le nom correspond, utilisez `vitestOpts.testNamePattern` :

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Utilisez `sequence.shuffle` avec `sequence.seed` dans `vitestOpts` pour exécuter les tests dans un ordre aléatoire reproductible, comme le montre l'exemple de [configuration](#configuration).

## Mocking {#mocking}

L'API de mocking de Vitest fonctionne dans le worker Vitest : elle permet donc de simuler votre code Node, comme un module utilitaire, et d'espionner les commandes du navigateur :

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

`vi.useFakeTimers()` simule uniquement les timers du worker Node, et non l'horloge du navigateur. Pour contrôler le temps dans la page, utilisez `browser.emulate('clock')`.

## Snapshots {#snapshots}

Le `expect` global est la bibliothèque d'assertions WebdriverIO, qui ne possède pas de matchers de snapshot. Utilisez le `expect` du contexte de test pour `toMatchSnapshot` et `toMatchInlineSnapshot`. Le `expect` du contexte ne possède pas les matchers WebdriverIO tels que `toBeDisplayed`, extrayez donc d'abord le texte :

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Ignorer des tests {#skipping-tests}

Ignorez un test à l'exécution avec `ctx.skip(condition, note)`, qui arrête le test lorsque la condition est vraie :

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` décide au moment de la collecte ; utilisez-le donc uniquement pour des valeurs qui existent avant le démarrage de la session, comme `process.env`. Un `test.skipIf(browser...)` échoue lors de la collecte avec `ReferenceError: browser is not defined`, car `browser` est défini dans `beforeAll`.

## Reporters {#reporters}

- Les reporters de fichiers WDIO dans `reporters`, tels que `junit`, `allure`, `json` et `html`, reçoivent les résultats.
- Les reporters de console `spec`, `dot` et `concise` sont ignorés, car Vitest gère la sortie console. Définissez `vitestOpts.reporters` pour la modifier.
- `vitestOpts.reporters` accepte les reporters propres à Vitest, tels que `'junit'` ou `'json'`. Le reporter `html` de Vitest nécessite l'installation de `@vitest/ui`.
- `ctx.annotate` et les tags de test n'atteignent que les reporters Vitest.

## Exécution programmatique {#running-programmatically}

`Launcher.run()` résout le code de sortie. Comme pour les autres frameworks, il ne définit pas `process.exitCode`, passez donc vous-même le code à `process.exit` :

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Limitations {#limitations}

Le [README du package](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) liste toutes les limitations. Les plus courantes :

- Les capabilities multi-remote ne sont pas encore prises en charge.
- `expect.poll` n'est pas disponible, car le `expect` global provient de `expect-webdriverio`.
- Les commandes WebDriver ne sont pas signalées aux reporters WDIO, Allure n'affiche donc ni étapes WebDriver ni captures d'écran automatiques.
- `--watch`, `--repeat` et `wdio:specs` ou `wdio:exclude` par capability ne sont pas pris en charge. Le testrunner s'arrête avec une erreur au lieu de les ignorer.