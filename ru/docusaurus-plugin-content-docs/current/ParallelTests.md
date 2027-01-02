---
id: parallel-tests
title: Параллельные тесты в одном spec-файле
description: "Запускайте тесты Mocha или сценарии Cucumber одного spec-файла одновременно, каждый в своём browsing context WebDriver BiDi, с помощью mochaOpts.parallelMode или cucumberOpts.parallelMode. Это разновидность пула браузеров, похожая на fullyParallel в Playwright."
---

Начиная с v10, WebdriverIO может запускать тесты одного spec-файла одновременно. Каждый `it()` в Mocha или сценарий Cucumber получает собственное окно браузера ([browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context) WebDriver BiDi) в одном воркере и одной сессии браузера. Используйте этот режим для spec-файлов с большим количеством независимых тестов: они завершаются быстрее, и вам не нужно больше процессов-воркеров или сессий браузера, потому что каждый тест тратит ресурсы только на открытие окна.

Это разновидность пула браузеров: тесты делят пул окон в одном браузере, а не пул браузеров. Если вы переходите с Playwright, то `parallelMode: 'userContexts'` — ближайший аналог [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): каждый тест получает собственный изолированный контекст. Разница в том, что Playwright распределяет тесты файла по процессам-воркерам, у каждого из которых свой браузер, а WebdriverIO запускает их одновременно в одном воркере и одном браузере.

Это не то же самое, что [`maxInstances`](./OrganizingTestSuites.md), который запускает целые spec-файлы параллельно — по одному воркеру и одной сессии на spec. Их можно сочетать: `maxInstances` задаёт, сколько spec-файлов выполняется одновременно, а `maxParallelContexts` — сколько тестов выполняется одновременно внутри каждого из этих файлов.

:::warning Экспериментальная функция
Параллельный режим требует экспериментальной capability `'wdio:experimentalBiDiCommands'`, которая меняет реализацию команд для элементов во всех тестах, а не только в параллельных. См. [Изменения поведения BiDi-команд для элементов](#behavior-changes-of-the-bidi-element-commands).
:::

## Включение параллельного режима {#enable-parallel-mode}

Вам понадобятся:

- сессия WebDriver BiDi (используется по умолчанию, если вы не задали `'wdio:enforceWebDriverClassic': true`),
- capability `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` или `@wdio/cucumber-framework`. Jasmine не поддерживает параллельный режим. С Vitest используйте `test.concurrent` и [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Chrome и Edge версий с 137 по 156 замедляются после каждого большого BiDi-сообщения, например скриншота ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Используйте Chrome 157 или Edge 158 и новее.

Если сессия не использует BiDi или capability отсутствует, WebdriverIO выводит предупреждение и запускает тесты один за другим. Без `parallelMode` ничего не меняется.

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

Spec-файл менять не нужно:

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

Оба теста выполняются одновременно, каждый в своём окне. `browser.url()`, `$()` и `expect()` действуют в окне того теста, который их вызывает.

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

Каждый сценарий feature-файла выполняется в своём окне. Профили (`cucumberOpts.profiles`, `cucumberOpts.file`), spec-файлы с номерами строк (`--spec ./features/login.feature:5`) и опции `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` и `retryTagFilter` работают так же, как при последовательном запуске. Features, сценарии, шаги и хуки попадают в отчёты так же, как при последовательном запуске, в том числе с `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` и `scenarioLevelReporter`.

## Опции {#options}

| Опция | Значения | По умолчанию | Описание |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | не задано (последовательно) | Включает параллельный режим и определяет, что тесты разделяют между собой. |
| `maxParallelContexts` | число | `os.cpus().length` | Сколько тестов выполняется одновременно. |

Задайте обе опции в `mochaOpts` или в `cucumberOpts`.

`maxParallelContexts` задаёт количество слотов. Каждый слот выполняет один тест за раз, открывает окно для следующего теста, пока выполняется текущий, и закрывает предыдущее окно в фоне. Поэтому на короткое время может быть открыто до 3 × `maxParallelContexts` окон плюс первое окно сессии: каждый слот может держать одно активное, одно заранее открытое и одно закрывающееся окно. Параллельный режим закрывает только те окна, которые открыл сам.

## Выбор между `contexts` и `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Окно на тест | да | да |
| Cookies, `localStorage`, service workers | общие для всех тестов | изолированы для каждого теста ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Вход в систему | один раз, если тесты переиспользуют cookie сессии | в каждом тесте |
| Поддержка драйверов | любой BiDi-браузер | нужна поддержка `browser.createUserContext()`, иначе запуск завершается ошибкой |

По умолчанию выбирайте `'contexts'`. Выбирайте `'userContexts'`, когда тесты не должны видеть cookies или хранилище друг друга, например тесты, которые входят в систему под разными пользователями. Как и `'contexts'`, режим `'userContexts'` переходит на последовательный запуск с предупреждением, если сессия не WebDriver BiDi или в capabilities отсутствует `'wdio:experimentalBiDiCommands'`. Если драйвер не поддерживает `browser.createUserContext`, запуск завершается ошибкой, а не переходит на последовательный режим.

Вкладка или окно, которое тест открывает с помощью `browser.newWindow(url)`, открывается из окна теста, поэтому у него те же cookies и хранилище, что и у теста. Чтобы открыть окно вне изоляции cookies и хранилища теста, создайте его через `browser.browsingContextCreate()`, а его browsing context получите из `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Что принадлежит каждому тесту {#what-each-test-owns}

Внутри параллельного теста следующие команды действуют в собственном окне теста:

- навигация: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- команды для элементов: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, команды `waitFor*` и другие
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies`, `deleteCookies` используют cookies окна теста (его user context в режиме `'userContexts'`), как описано в разделе [Изменения поведения BiDi-команд для элементов](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: мок, созданный в параллельном тесте, перехватывает и записывает только запросы окна этого теста и его фреймов, поэтому два теста могут мокать один и тот же URL. Тест может переопределить мок того же URL, созданный в `beforeSuite` в `wdio.conf.ts`: мок теста отвечает в его окне, а мок из `beforeSuite` продолжает отвечать в остальных окнах. Создайте мок по умолчанию в `beforeSuite` и переопределите его в тесте или в хуке `before()` или `beforeEach()` spec-файла. См. [Which mock answers a request](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: затрагивают только моки, созданные тестом, в том числе в его хуке `before()` и на открытых им вкладках. Моки, созданные в хуке `beforeSuite` в `wdio.conf.ts` вне окон тестов, сохраняются
- скриншоты: `saveScreenshot`, `takeElementScreenshot`

## Команды, выбрасывающие ошибку в параллельном режиме {#commands-that-throw-in-parallel-mode}

Некоторые команды действуют на весь браузер или всю сессию, поэтому не могут быть направлены на окно отдельного теста. Внутри параллельного теста они выбрасывают ошибку, чтобы не затронуть другой тест:

| Команды | Почему | Что использовать вместо них |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | окно ОС общее | используйте `browser.setViewport()`, чтобы задать размер страницы теста. Параллельные тесты делят одно окно ОС |
| `throttleNetwork`, `throttleCPU` | они применяются ко всему браузеру | запускайте такие тесты без параллельного режима |
| `closeWindow`, `switchToParentFrame` | они меняют окно в фокусе, общее для всех тестов | держите каждый тест в его собственном окне |
| `reloadSession`, `setTimeout` | они меняют сессию, общую для всех тестов | вызывайте их в хуке `before` в `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | alert-окна принадлежат browsing context | вызывайте их на контексте, который возвращает `browser.url()`: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Используйте `page.acceptAlert(text)` вместо `sendAlertText(text)`. `dismissAlert()` и `getAlertText()` тоже работают на контексте |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi не может их прочитать | запускайте такие тесты без параллельного режима |

`switchWindow` удалена для всех сессий WebDriver BiDi в v10, а не только в параллельном режиме. Она выбрасывает ошибку ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Сохраняйте объект контекста вместо переключения на него.

WebdriverIO автоматически закрывает диалоги (prompts), если никто не слушает событие `dialog`, поэтому зарегистрируйте слушатель (`browser.on('dialog', () => {})`), прежде чем отвечать на диалог из теста.

Все остальные команды WebDriver Classic тоже выбрасывают ошибку. Разрешены только `status`, `getTimeouts` и `getWindowHandles`. Если команда WebdriverIO в параллельном режиме переходит на WebDriver Classic, хотя вы не вызывали Classic-команду, пожалуйста, [сообщите об этом](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Хуки и таймауты {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` и `after()` в spec-файле выполняются **один раз для каждого теста**, а не один раз для `describe`, потому что у каждого теста своё окно. Каждый тест выполняет в своём окне `before`, `beforeEach`, сам тест, `afterEach` и `after`. Подготовку, которая должна выполняться один раз на spec-файл, размещайте в хуках `beforeSuite` / `afterSuite` в `wdio.conf.ts`. Они выполняются один раз, вне окон тестов.
- Поскольку каждый тест выполняет собственные хуки, упавший хук затрагивает только свой тест. Упавший `before()` или `after()` попадает в отчёт по одному разу для каждого теста, а не один раз для `describe`, потому что параллельный режим выполняет его для каждого теста. Упавший `beforeEach()` или `afterEach()` не останавливает остальные тесты `describe`. При последовательном запуске Mocha их пропускает. С `failHookAffectedTests` (по умолчанию) тест, пропущенный из-за упавшего `before()` или `beforeEach()`, падает с тем же текстом, что и при последовательном запуске. Отличаться может только заголовок хука: упавший `beforeEach()` называет тест своего окна (`"before each" hook for "t2"`), а при последовательном запуске для всех называется первый тест.
- Применяется только `mochaOpts.timeout`. `this.timeout()` в тесте или хуке выбрасывает ошибку, а `it(...).timeout()` или таймаут `describe` игнорируется с предупреждением. См. [Таймауты Mocha и хуки WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` и повторы Mocha не поддерживаются и приводят к ошибке запуска: `mochaOpts.retries`, `this.retries(n)` в `describe` и `it(...).retries(n)`. `this.retries()` в тесте или хуке выбрасывает ошибку. [Повторы WebdriverIO](./Retry.md) (`it(title, fn, retries)`) работают в параллельном режиме.
- `.only()`, `this.skip()`, `grep`, `fgrep` и `invert` работают так же, как при последовательном запуске.
- Ошибка, которую не ожидает ни один тест (например, выброшенная из таймера), приводит к падению теста или хука того окна, из которого она пришла, а остальные тесты продолжаются. Как и при последовательном запуске, необработанный rejection не приводит к падению теста, а с `mochaOpts.allowUncaught` ошибка завершает воркер. Ошибка, возникшая после завершения своего теста, пока другие тесты ещё выполняются, приводит к падению запуска и записывается в лог, но ни один тест её не показывает (при последовательном запуске она показывается на тесте, выполняющемся в этот момент). После закрытия последнего окна такая ошибка завершает воркер, как и при последовательном запуске. То же относится к ошибке от event emitter, созданного вашим кодом вне теста, и в Node.js 22 — к ошибке из `queueMicrotask()`, потому что окно теста там неизвестно.
- `mochaOpts.dryRun`, `forbidPending` и `checkLeaks` пока не применяются в параллельном режиме: тесты выполняются, pending-тест не падает, а утечка глобальных переменных не сообщается.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` и хуки `beforeFeature` / `afterFeature` в `wdio.conf.ts` выполняются один раз на воркер, а не один раз на feature. `BeforeAll` / `AfterAll` попадает в отчёт один раз, при начале и при завершении: `BeforeAll` — как хук первой feature, `AfterAll` — как хук последней feature, как при последовательном запуске. `beforeFeature` / `afterFeature` получают uri и feature только первого feature-файла, что важно, когда один воркер выполняет несколько feature-файлов, например сгруппированные spec-файлы. Они выполняются вне окна какого-либо сценария, поэтому не должны использовать команды, которым нужно окно.
- `Before` / `After`, `BeforeStep` / `AfterStep` и хуки сценариев и шагов в `wdio.conf.ts` выполняются для каждого сценария в окне этого сценария.
- `cucumberOpts.strict` по умолчанию равно `true`, как в Cucumber: pending-шаг приводит к падению запуска. Задайте `strict: false`, чтобы он проходил.
- С `failFast` сценарии, уже выполняющиеся в других окнах, завершаются после первого падения. Не начавшиеся сценарии попадают в отчёт как пропущенные, как при последовательном запуске.
- С `ignoreUndefinedDefinitions: true` неоднозначный шаг (при `failAmbiguousDefinitions: false`) приводит к падению запуска. Последовательный запуск в этом случае проходит.
- Форматтеры Cucumber (`format`, `formatOptions`, `publish`) не запускаются, поэтому не записывают файлы.
- Ошибка, которую не ожидает ни один шаг (например, выброшенная из таймера или необработанный rejection), приводит к падению шага или хука того окна, из которого она пришла, как при последовательном запуске, а остальные сценарии продолжаются. Ошибка, возникшая после завершения своего сценария, пока другие сценарии ещё выполняются, приводит к падению запуска и записывается в лог, но ни один шаг её не показывает (при последовательном запуске она показывается на шаге, выполняющемся в этот момент). То же относится к ошибке от event emitter, созданного вашим кодом вне сценария, и в Node.js 22 — к ошибке из `queueMicrotask()`, потому что окно сценария там неизвестно. Ошибка в `BeforeAll` / `AfterAll` приводит к падению этого хука, как при последовательном запуске.

### Оба фреймворка {#both-frameworks}

Окно теста закрывается сразу после завершения теста. Не запускайте таймеры или промисы, которые продолжают работать после окончания теста.

## Изменения поведения BiDi-команд для элементов {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` заменяет реализацию нескольких команд для элементов во всех тестах сессии, последовательных или параллельных:

- `addValue` и `clearValue` отправляют синтетические DOM-события, а не доверенные (trusted) события клавиш.
- `getAttribute` следует правилам WebDriver для значений свойств и атрибутов.
- `click` отправляется через Actions API.
- На странице без хоста, например `about:blank`, `setCookies` выбрасывает ошибку для cookie без `domain`.
- `getCookies`, `setCookies` и `deleteCookies` используют хранилище cookies окна (storage partition WebDriver BiDi его user context), как это делает Puppeteer. `getCookies` и `deleteCookies` оставляют cookies, которые страница видит по домену и пути, или, если в фильтре указан `domain`, cookies этого домена — независимо от того, какая страница открыта. Secure-cookies и partitioned (CHIPS) cookies остаются в результате, в том числе cookie хоста страницы, партиционированная под другим top-level сайтом. `setCookies` отправляет `domain` как есть: `example.com` — host-only cookie, `.example.com` также передаётся поддоменам. `getCookies(filter, sourceOrigin)` читает storage partition WebDriver BiDi этого origin, а `getCookies(filter, null)` — все cookies окна. `sameSite` в результате в нижнем регистре. Ошибки BiDi не повторяются через WebDriver Classic.

Запустите свой набор тестов один раз с этой capability и без `parallelMode`, чтобы найти тесты, зависящие от поведения Classic.

## Репортеры {#reporters}

Репортеры, расширяющие [`@wdio/reporter`](./CustomReporter.md), отображают параллельные тесты под правильным suite и привязывают команду к тесту, чей browsing context её отправил.

`@wdio/allure-reporter` поддерживает параллельный режим с Mocha и Cucumber. С Mocha он записывает результат теста, когда завершаются тест и его хуки `afterEach()` и `after()`. В параллельном режиме хуки `before()` и `after()` выполняются один раз для каждого теста, поэтому отчёт показывает их fixtures для каждого теста. С Cucumber у каждого сценария сохраняются собственный результат, шаги и вложения.

`@wdio/spec-reporter` поддерживает параллельный режим: каждый блок `describe` в Mocha и каждый сценарий Cucumber отображается под своим родителем, даже когда тесты выполняются одновременно.

`@wdio/cucumberjs-json-reporter` поддерживает параллельный режим: у каждого сценария сохраняются собственные шаги, хуки, строки шагов и вложения. Вложение из кода, выполняющегося вне сценария, например из хука `after` WebdriverIO, попадает в сценарий, начавшийся последним. Упавший хук `BeforeAll` или `AfterAll` не попадает в JSON, потому что его не к какому сценарию привязать.

`@wdio/html-reporter` поддерживает параллельный режим с Mocha и Cucumber. Он показывает каждый лог, скриншот и видео под тестом, который их отправил, даже если они приходят из хука или после завершения теста. Событие из кода, выполняющегося вне теста, например из хука `AfterAll` или callback `browser.on()` (слушатель действует на всю сессию и получает события всех окон тестов), попадает в тест, начавшийся последним, и репортер выводит предупреждение. Событие до первого теста (например, из хука `before` конфигурации) попадает в первый начавшийся тест.

`@wdio/video-reporter` записывает каждый параллельный тест в отдельное видео и прикрепляет его к этому тесту в Allure.

Пользовательский репортер не должен предполагать, что тест завершается до начала следующего. См. [Репортеры и параллельные тесты](./CustomReporter.md#reporters-and-parallel-tests).

## Облачные провайдеры {#cloud-vendors}

Облачные провайдеры записывают одно видео, один набор логов и один статус теста на сессию браузера. В параллельном режиме эту сессию делят многие тесты, поэтому панель провайдера не может разделить видео, логи или статус прохождения по тестам. Режиму `userContexts` также нужна поддержка `browser.createUserContext` (и `browser.removeUserContext` с Mocha) в гриде провайдера. Параллельный режим пока не тестировался ни у одного облачного провайдера.

Мы рекомендуем отключать параллельный режим при запуске у облачного провайдера и использовать [`maxInstances`](./OrganizingTestSuites.md) для параллельного запуска spec-файлов. Чтобы отключить его, удалите `parallelMode` из опций фреймворка. Если удалить только `'wdio:experimentalBiDiCommands'`, тесты будут выполняться один за другим, а каждый запуск будет выводить предупреждение.

## Устранение неполадок {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Добавьте `'wdio:experimentalBiDiCommands': true` в capability. Без неё тесты выполняются один за другим. В Cucumber сообщение выглядит так: `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Сессия использует WebDriver Classic. Удалите `'wdio:enforceWebDriverClassic': true` из capability или используйте браузер и драйвер с поддержкой WebDriver BiDi. В Cucumber сообщение выглядит так: `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Драйвер не может создавать user contexts. Используйте `parallelMode: 'contexts'` или обновите браузер и драйвер. В Cucumber сообщение выглядит так: `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` или `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

Тест вызвал команду из раздела [Команды, выбрасывающие ошибку в параллельном режиме](#commands-that-throw-in-parallel-mode). Используйте альтернативу из таблицы.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Удалите `mochaOpts.bail` или `mochaOpts.retries`, либо `this.retries(n)` / `.retries(n)` у теста, указанного в ошибке, либо запустите spec-файл без `parallelMode`. Чтобы повторять тест в параллельном режиме, используйте [повторы WebdriverIO](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

В spec-файле есть хуки `before()` или `after()`. Они выполняются для каждого теста. Перенесите подготовку, которая должна выполняться только один раз, в `beforeSuite` / `afterSuite` в `wdio.conf.ts`.

## Связанные страницы {#related-pages}

- [Организация наборов тестов](./OrganizingTestSuites.md): параллельный запуск spec-файлов с помощью `maxInstances`
- [Шардинг](./Sharding.md): разделение набора тестов между машинами
- [Фреймворки](./Frameworks.md): все опции Mocha и Cucumber
- [Протоколы автоматизации](./AutomationProtocols.md): WebDriver BiDi и WebDriver Classic