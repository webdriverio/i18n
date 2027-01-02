---
id: vitest-framework
title: Фреймворк Vitest
description: "Запускайте специфікації Vitest за допомогою тестраннера WDIO: налаштуйте framework 'vitest' і vitestOpts, спільно використовуйте підготовку через globalSetup і setupFiles, а також застосовуйте фікстури, паралельні тести, моки, знімки та повторні спроби."
---

Використовуйте фреймворк Vitest (`framework: 'vitest'`), якщо хочете застосовувати тестовий API Vitest у своїх специфікаціях WebdriverIO, особливо [фікстури](pageobjects#page-objects-as-fixtures) з `test.extend` і `test.concurrent`. Тести планує Vitest, тому тестраннер не запускає воркери WDIO. Mocha залишається стандартним вибором для більшості проєктів, див. [Фреймворки](frameworks).

## Встановлення {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` є peer-залежністю, тому ваш проєкт і адаптер використовують одну копію. `expect-webdriverio` встановлюється разом з адаптером. `npm init wdio` пропонує Vitest для нових проєктів веб- та мобільного E2E-тестування, а `npx wdio install framework vitest` налаштовує його в наявному проєкті.

## Конфігурація {#configuration}

Наведена нижче конфігурація задає всі опції, про які йдеться в цьому посібнику.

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

`vitestOpts` приймає опції `test` з Vitest, за винятком двох, які фреймворк зчитує сам:

- `parallelMode`: запускає тести `test.concurrent` одночасно, кожен у власному контексті перегляду. Потребує сесії WebDriver BiDi. Обирайте `'userContexts'`, коли тести виконують вхід або змінюють cookies, оскільки цей режим надає кожному тесту власне сховище.
- `maxParallelContexts`: обмежує кількість паралельних тестів, що виконуються одночасно. Відповідає `maxConcurrency` у Vitest. За замовчуванням: `os.cpus().length`.

Фреймворк завжди сам встановлює `include` (з `specs` у WDIO) і `pool`, тому значення для них у `vitestOpts` не діють.

Параметр верхнього рівня `bail` встановлює `bail` у Vitest, а `maxInstances` (або `wdio:maxInstances` для кожної capability) встановлює `maxWorkers` у Vitest. Репортери WDIO у `reporters` отримують результати, тоді як `vitestOpts.reporters` налаштовує власний вивід Vitest, див. [Репортери](#reporters).

Запускайте його як будь-який інший проєкт WDIO:

```sh
npx wdio run wdio.conf.ts
```

## Глобальні змінні та TypeScript {#globals-and-typescript}

Глобальні змінні Vitest увімкнені під час виконання. `browser`, `driver`, `$`, `$$` і `expect` також є глобальними, тому специфікації їх не імпортують. `waitforTimeout` і `waitforInterval` з конфігурації задають значення за замовчуванням для очікувань `expect`.

Імпортуйте `describe`, `test` і хуки з `vitest`, щоб TypeScript знав їхні типи.

Глобальний `expect` — це [бібліотека тверджень](assertion) WebdriverIO (`expect-webdriverio`), яка замінює власний `expect` з Vitest. Ніколи не використовуйте `import { expect } from 'vitest'`: цей `expect` не має матчерів WebdriverIO, таких як `toBeDisplayed`. Для матчерів Vitest, наприклад знімків, використовуйте `expect` з контексту тесту, див. [Знімки](#snapshots).

Кожна capability стає одним проєктом Vitest з назвою `<browserName>-<index>`, наприклад `chrome-0`. Кожен файл специфікації відкриває власну сесію браузера в `beforeAll` і закриває її в `afterAll`.

Для TypeScript додайте `@wdio/globals/types` і `@wdio/vitest-framework` до `types`, щоб глобальні змінні та `vitestOpts` були типізовані:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Глобальна підготовка {#global-setup}

`vitestOpts.globalSetup` виконується один раз за `wdio run` в основному процесі Vitest, а не один раз для кожної capability. Там немає сесії браузера, тому `browser` не визначено. Використовуйте це для підготовки API або даних.
Передавайте значення специфікаціям за допомогою `project.provide(key, value)` у файлі підготовки та `inject(key)` з `vitest` у специфікації:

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

Розширення `ProvidedContext` типізує `inject()` лише тоді, коли `global-setup.ts` входить до програми вашого `tsconfig.json`.

Хуки WDIO `onPrepare` і `onComplete` є альтернативою, коли вам потрібна конфігурація WDIO або сервіси лаунчера. Вони виконуються один раз у лаунчері. Зміни конфігурації верхнього рівня, зроблені в `onPrepare`, не доходять до специфікацій, оскільки кожен воркер Vitest заново розбирає файл конфігурації. Зміни capabilities доходять.

## Глобальні хуки та файли підготовки {#global-hooks-and-setup-files}

Хуки WDIO у `wdio.conf.ts` виконуються у воркері Vitest: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` і `afterSession`. `beforeSession`, `before`, `after` і `afterSession` виконуються один раз для кожного файлу специфікації, `beforeTest` і `afterTest` — один раз для кожного тесту. Хуки лаунчера `onPrepare` і `onComplete` виконуються один раз за запуск.

Ці хуки не виконуються: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` і `onWorkerEnd`.

Для коду, який має виконуватися навколо кожного тесту кожної специфікації, використовуйте файл підготовки. `vitestOpts.setupFiles` виконується один раз для кожного файлу специфікації перед його тестами. Реєструйте там кореневі хуки `beforeEach` або `afterEach`, і вони застосовуватимуться до кожної специфікації. Цей приклад робить знімок екрана, коли тест не проходить:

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

`onTestFailed` реєструє обробник лише для поточного тесту, тому він працює коректно, коли тести виконуються паралельно. Деструктуруйте аргумент контексту хука (`({ task })`), а не використовуйте звичайний параметр: щойно специфікація використовує `test.extend`, Vitest відхиляє хуки, перший аргумент яких не є об'єктним шаблоном, з помилкою `FixtureParseError`.

## Фікстури {#fixtures}

Фікстури Vitest, визначені за допомогою `test.extend`, надають кожному тесту об'єкт сторінки, який він оголошує у своїй сигнатурі. Фікстура з областю файлу (`{ scope: 'file' }`) натомість виконується один раз для кожного файлу специфікації. Перший аргумент фікстури має бути деструктурований, навіть якщо вона не використовує інших фікстур:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest вимагає, щоб перший аргумент був деструктурований
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Об'єкти сторінок з областю тесту працюють так само. Фікстури також виконуються всередині тестів `test.concurrent`, тому їхні команди спрямовані на вікно відповідного тесту. Розділ [об'єкти сторінок як фікстури](pageobjects#page-objects-as-fixtures) містить повний приклад із входом і виходом.

## Паралельні тести {#concurrent-tests}

`describe.concurrent` і `test.concurrent` запускають тести одного файлу специфікації одночасно, кожен у власному вікні браузера. Вони потребують `vitestOpts.parallelMode` і сесії WebDriver BiDi (`webSocketUrl: true`) з capability `'wdio:experimentalBiDiCommands': true`. Див. [Паралельні тести у файлі специфікації](ParallelTests.md), щоб дізнатися, що змінюється в командах елементів.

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

Без `parallelMode` запуск завершується з такою помилкою:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Без capability він завершується з помилкою:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Табличні тести {#table-tests}

`test.for` передає кожен випадок як перший аргумент, а контекст тесту — як другий, тому там можна використовувати `expect` з контексту:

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

`test.each` працює для окремих тестів так само, як `describe.each`.

## Повторні спроби {#retries}

`vitestOpts.retry` повторює кожен тест, що не пройшов. Тест може задати власну кількість другим аргументом, а `test.fails` проходить, коли тест викидає помилку:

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

Кожна спроба передається репортерам WDIO: невдалі спроби — як повторні, остання спроба — як результат. `specFileRetries` ігнорується, натомість використовуйте `vitestOpts.retry`.

## Шардинг і фільтрація {#sharding-and-filtering}

`wdio run --shard=1/2` обробляється лаунчером WDIO. Він розподіляє файли специфікацій між шардами, а шард без файлів специфікацій завершується, не запускаючи Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` приймає рядок шарда Vitest, наприклад `'1/2'`, і передається до Vitest, який самостійно розподіляє тести на шарди:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Не поєднуйте обидва способи. Лаунчер спочатку розподіляє файли специфікацій, а потім Vitest знову розподіляє їх усередині кожного шарда, тож таке поєднання шардує двічі, і кожен шард виконує лише частину своїх специфікацій.

`--spec` і `exclude` обирають файли специфікацій, як і в інших фреймворках. `wdio run` не має опції `--grep`, тому, щоб запускати лише тести з відповідними назвами, використовуйте `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Використовуйте `sequence.shuffle` разом із `sequence.seed` у `vitestOpts`, щоб запускати тести у випадковому порядку, який можна відтворити, як показано в прикладі [конфігурації](#configuration).

## Мокування {#mocking}

API мокування Vitest працює у воркері Vitest, тому він мокує ваш Node-код, наприклад допоміжний модуль, і відстежує команди браузера:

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

`vi.useFakeTimers()` підробляє лише таймери воркера Node, а не годинник браузера. Щоб керувати часом на сторінці, використовуйте `browser.emulate('clock')`.

## Знімки {#snapshots}

Глобальний `expect` — це бібліотека тверджень WebdriverIO, яка не має матчерів знімків. Використовуйте `expect` з контексту тесту для `toMatchSnapshot` і `toMatchInlineSnapshot`. `expect` з контексту не має матчерів WebdriverIO, таких як `toBeDisplayed`, тому спочатку отримайте текст:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Пропуск тестів {#skipping-tests}

Пропускайте тест під час виконання за допомогою `ctx.skip(condition, note)`, що зупиняє тест, коли умова істинна:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` приймає рішення під час збирання тестів, тому використовуйте його лише для значень, які існують до початку сесії, наприклад `process.env`. `test.skipIf(browser...)` завершується помилкою під час збирання з `ReferenceError: browser is not defined`, оскільки `browser` встановлюється в `beforeAll`.

## Репортери {#reporters}

- Файлові репортери WDIO у `reporters`, такі як `junit`, `allure`, `json` і `html`, отримують результати.
- Консольні репортери `spec`, `dot` і `concise` ігноруються, оскільки консольним виводом керує Vitest. Налаштуйте `vitestOpts.reporters`, щоб його змінити.
- `vitestOpts.reporters` приймає власні репортери Vitest, такі як `'junit'` або `'json'`. Репортер `html` у Vitest потребує встановленого `@vitest/ui`.
- `ctx.annotate` і теги тестів доходять лише до репортерів Vitest.

## Програмний запуск {#running-programmatically}

`Launcher.run()` повертає код виходу. Як і в інших фреймворках, він не встановлює `process.exitCode`, тому передайте код у `process.exit` самостійно:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Обмеження {#limitations}

[README пакета](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) перелічує всі обмеження. Найпоширеніші з них:

- Capabilities для multi-remote поки що не підтримуються.
- `expect.poll` недоступний, оскільки глобальний `expect` походить з `expect-webdriverio`.
- Команди WebDriver не передаються репортерам WDIO, тому Allure не показує кроків WebDriver та автоматичних знімків екрана.
- `--watch`, `--repeat` і `wdio:specs` або `wdio:exclude` для окремих capabilities не підтримуються. Тестраннер зупиняється з помилкою, а не ігнорує їх.