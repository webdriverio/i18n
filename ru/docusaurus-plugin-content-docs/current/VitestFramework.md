---
id: vitest-framework
title: Фреймворк Vitest
description: "Запуск спецификаций Vitest с помощью тест-раннера WDIO: настройка framework 'vitest' и vitestOpts, общая подготовка через globalSetup и setupFiles, использование фикстур, параллельных тестов, моков, снапшотов и повторных попыток."
---

Используйте фреймворк Vitest (`framework: 'vitest'`), если хотите применять API тестов Vitest в своих спецификациях WebdriverIO, особенно [фикстуры](pageobjects#page-objects-as-fixtures) с `test.extend` и `test.concurrent`. Тесты планирует Vitest, поэтому тест-раннер не запускает воркеры WDIO. Для большинства проектов выбором по умолчанию остаётся Mocha, см. [Фреймворки](frameworks).

## Установка {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` является peer-зависимостью, поэтому ваш проект и адаптер используют одну и ту же копию. `expect-webdriverio` устанавливается вместе с адаптером. `npm init wdio` предлагает Vitest для новых проектов веб- и мобильного E2E-тестирования, а `npx wdio install framework vitest` настраивает его в существующем проекте.

## Конфигурация {#configuration}

Приведённая ниже конфигурация задаёт все опции, упоминаемые в этом руководстве.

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

`vitestOpts` принимает опции `test` из Vitest, за исключением двух, которые фреймворк считывает сам:

- `parallelMode`: запускает тесты `test.concurrent` одновременно, каждый в собственном контексте браузера. Требует сессии WebDriver BiDi. Выбирайте `'userContexts'`, когда тесты выполняют вход в систему или изменяют cookie, поскольку этот режим предоставляет каждому тесту собственное хранилище.
- `maxParallelContexts`: ограничивает количество одновременно выполняемых параллельных тестов. Соответствует `maxConcurrency` в Vitest. По умолчанию: `os.cpus().length`.

Фреймворк всегда сам задаёт `include` (на основе `specs` из WDIO) и `pool`, поэтому значения для них в `vitestOpts` ни на что не влияют.

`bail` верхнего уровня задаёт `bail` в Vitest, а `maxInstances` (или `wdio:maxInstances` для отдельной capability) задаёт `maxWorkers` в Vitest. Репортеры WDIO в `reporters` получают результаты, а `vitestOpts.reporters` настраивает собственный вывод Vitest, см. [Репортеры](#reporters).

Запускайте его как любой другой проект WDIO:

```sh
npx wdio run wdio.conf.ts
```

## Глобальные переменные и TypeScript {#globals-and-typescript}

Глобальные переменные Vitest включены во время выполнения. `browser`, `driver`, `$`, `$$` и `expect` также являются глобальными, поэтому спецификациям не нужно их импортировать. `waitforTimeout` и `waitforInterval` из конфигурации задают значения по умолчанию для ожиданий `expect`.

Импортируйте `describe`, `test` и хуки из `vitest`, чтобы TypeScript знал их типы.

Глобальный `expect` — это [библиотека утверждений](assertion) WebdriverIO (`expect-webdriverio`), которая заменяет собственный `expect` из Vitest. Никогда не используйте `import { expect } from 'vitest'`: в этом `expect` нет матчеров WebdriverIO, таких как `toBeDisplayed`. Для матчеров Vitest, например снапшотов, используйте `expect` из контекста теста, см. [Снапшоты](#snapshots).

Каждая capability становится отдельным проектом Vitest с именем `<browserName>-<index>`, например `chrome-0`. Каждый файл спецификации открывает собственную сессию браузера в `beforeAll` и закрывает её в `afterAll`.

Для TypeScript добавьте `@wdio/globals/types` и `@wdio/vitest-framework` в `types`, чтобы глобальные переменные и `vitestOpts` были типизированы:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Глобальная подготовка {#global-setup}

`vitestOpts.globalSetup` выполняется один раз за каждый `wdio run` в основном процессе Vitest, а не один раз для каждой capability. Сессии браузера там нет, поэтому `browser` не определён. Используйте его для подготовки API или данных.
Передавайте значения в спецификации с помощью `project.provide(key, value)` в файле подготовки и `inject(key)` из `vitest` в спецификации:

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

Расширение `ProvidedContext` типизирует `inject()` только в том случае, если `global-setup.ts` входит в программу вашего `tsconfig.json`.

Хуки WDIO `onPrepare` и `onComplete` — альтернатива, если вам нужна конфигурация WDIO или сервисы лаунчера. Они выполняются один раз в лаунчере. Изменения конфигурации верхнего уровня, сделанные в `onPrepare`, не доходят до спецификаций, поскольку каждый воркер Vitest заново разбирает файл конфигурации. Изменения capabilities до них доходят.

## Глобальные хуки и файлы подготовки {#global-hooks-and-setup-files}

Хуки WDIO в `wdio.conf.ts` выполняются в воркере Vitest: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` и `afterSession`. `beforeSession`, `before`, `after` и `afterSession` выполняются один раз на файл спецификации, `beforeTest` и `afterTest` — один раз на тест. Хуки лаунчера `onPrepare` и `onComplete` выполняются один раз за запуск.

Следующие хуки не выполняются: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` и `onWorkerEnd`.

Для кода, который должен выполняться вокруг каждого теста каждой спецификации, используйте файл подготовки. `vitestOpts.setupFiles` выполняется один раз на файл спецификации перед его тестами. Регистрируйте там корневые хуки `beforeEach` или `afterEach`, и они будут применяться ко всем спецификациям. В этом примере делается снимок экрана при падении теста:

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

`onTestFailed` регистрирует обработчик только для текущего теста, поэтому он работает корректно и при параллельном выполнении тестов. Деструктурируйте аргумент контекста хука (`({ task })`), а не используйте обычный параметр: как только спецификация использует `test.extend`, Vitest отклоняет хуки, первый аргумент которых не является шаблоном деструктуризации объекта, с ошибкой `FixtureParseError`.

## Фикстуры {#fixtures}

Фикстуры Vitest, определяемые с помощью `test.extend`, предоставляют каждому тесту объект страницы, который он объявляет в своей сигнатуре. Фикстура с областью видимости файла (`{ scope: 'file' }`) вместо этого выполняется один раз на файл спецификации. Первый аргумент фикстуры должен быть деструктурирован, даже если она не использует другие фикстуры:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest требует, чтобы первый аргумент был деструктурирован
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Объекты страниц с областью видимости теста работают так же. Фикстуры также выполняются внутри тестов `test.concurrent`, поэтому их команды направлены в окно соответствующего теста. В разделе [объекты страниц как фикстуры](pageobjects#page-objects-as-fixtures) приведён полный пример со входом и выходом из системы.

## Параллельные тесты {#concurrent-tests}

`describe.concurrent` и `test.concurrent` запускают тесты одного файла спецификации одновременно, каждый в собственном окне браузера. Для них требуются `vitestOpts.parallelMode` и сессия WebDriver BiDi (`webSocketUrl: true`) с capability `'wdio:experimentalBiDiCommands': true`. О том, что меняется в командах элементов, см. [Параллельные тесты в файле спецификации](ParallelTests.md).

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

Без `parallelMode` запуск завершается со следующей ошибкой:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Без capability он завершается с ошибкой:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Табличные тесты {#table-tests}

`test.for` передаёт каждый случай первым аргументом, а контекст теста — вторым, поэтому там можно использовать `expect` из контекста:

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

`test.each` работает так же, как `describe.each`, но для отдельных тестов.

## Повторные попытки {#retries}

`vitestOpts.retry` повторяет каждый упавший тест. Тест может задать собственное количество попыток вторым аргументом, а `test.fails` проходит, когда тест выбрасывает исключение:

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

Каждая попытка передаётся репортерам WDIO: неудачные попытки — как повторы, последняя попытка — как результат. `specFileRetries` игнорируется, используйте вместо него `vitestOpts.retry`.

## Шардирование и фильтрация {#sharding-and-filtering}

`wdio run --shard=1/2` обрабатывается лаунчером WDIO. Он распределяет файлы спецификаций между шардами, а шард без файлов спецификаций завершается, не запуская Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` принимает строку шарда Vitest, например `'1/2'`, и передаётся в Vitest, который сам шардирует тесты:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Не комбинируйте оба способа. Сначала лаунчер разделяет файлы спецификаций, а затем Vitest снова разделяет их внутри каждого шарда, поэтому такое сочетание шардирует дважды, и каждый шард запускает лишь часть своих спецификаций.

`--spec` и `exclude` выбирают файлы спецификаций, как и в других фреймворках. У `wdio run` нет опции `--grep`, поэтому, чтобы запустить только тесты с подходящими именами, используйте `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Используйте `sequence.shuffle` вместе с `sequence.seed` в `vitestOpts`, чтобы запускать тесты в случайном, но воспроизводимом порядке, как показано в примере [конфигурации](#configuration).

## Мокирование {#mocking}

API мокирования Vitest работает в воркере Vitest, поэтому он мокирует ваш Node-код, например вспомогательный модуль, и позволяет шпионить за командами браузера:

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

`vi.useFakeTimers()` подменяет таймеры только в воркере Node, но не часы браузера. Чтобы управлять временем на странице, используйте `browser.emulate('clock')`.

## Снапшоты {#snapshots}

Глобальный `expect` — это библиотека утверждений WebdriverIO, в которой нет матчеров снапшотов. Для `toMatchSnapshot` и `toMatchInlineSnapshot` используйте `expect` из контекста теста. В `expect` из контекста нет матчеров WebdriverIO, таких как `toBeDisplayed`, поэтому сначала извлеките текст:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Пропуск тестов {#skipping-tests}

Пропускайте тест во время выполнения с помощью `ctx.skip(condition, note)`, который останавливает тест, если условие истинно:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` принимает решение на этапе сбора тестов, поэтому используйте его только для значений, которые существуют до начала сессии, например `process.env`. `test.skipIf(browser...)` падает на этапе сбора с ошибкой `ReferenceError: browser is not defined`, поскольку `browser` задаётся в `beforeAll`.

## Репортеры {#reporters}

- Файловые репортеры WDIO в `reporters`, такие как `junit`, `allure`, `json` и `html`, получают результаты.
- Консольные репортеры `spec`, `dot` и `concise` игнорируются, поскольку консольным выводом управляет Vitest. Чтобы изменить его, задайте `vitestOpts.reporters`.
- `vitestOpts.reporters` принимает собственные репортеры Vitest, такие как `'junit'` или `'json'`. Для репортера `html` в Vitest требуется установленный `@vitest/ui`.
- `ctx.annotate` и теги тестов доходят только до репортеров Vitest.

## Программный запуск {#running-programmatically}

`Launcher.run()` возвращает код завершения. Как и в других фреймворках, он не устанавливает `process.exitCode`, поэтому передайте код в `process.exit` самостоятельно:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Ограничения {#limitations}

В [README пакета](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) перечислены все ограничения. Наиболее распространённые из них:

- Capabilities для multi-remote пока не поддерживаются.
- `expect.poll` недоступен, поскольку глобальный `expect` берётся из `expect-webdriverio`.
- Команды WebDriver не передаются репортерам WDIO, поэтому Allure не показывает шаги WebDriver и автоматические снимки экрана.
- `--watch`, `--repeat`, а также `wdio:specs` или `wdio:exclude` для отдельных capabilities не поддерживаются. Вместо того чтобы игнорировать их, тест-раннер останавливается с ошибкой.