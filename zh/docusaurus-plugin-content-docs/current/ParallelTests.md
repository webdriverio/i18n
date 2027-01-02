---
id: parallel-tests
title: 规范文件中的并行测试
description: "通过 mochaOpts.parallelMode 或 cucumberOpts.parallelMode，让同一个规范文件中的 Mocha 测试或 Cucumber 场景同时运行，每个测试都在各自的 WebDriver BiDi 浏览上下文中执行。这是一种浏览器池化方式，类似于 Playwright 的 fullyParallel。"
---

从 v10 开始，WebdriverIO 可以同时运行同一个规范文件中的测试。每个 Mocha `it()` 或 Cucumber 场景都会在同一个 worker 和同一个浏览器会话中获得自己的浏览器窗口（一个 WebDriver BiDi [浏览上下文](https://w3c.github.io/webdriver-bidi/#browsing-context)）。它适用于包含大量相互独立测试的规范文件：这些测试会更快完成，而且你不需要更多的 worker 进程或浏览器会话，因为每个测试只需承担打开一个窗口的开销。

这是一种浏览器池化方式：测试共享的是同一浏览器中的窗口池，而不是浏览器池。如果你之前使用 Playwright，`parallelMode: 'userContexts'` 是与 [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file) 最接近的等效配置：每个测试都有自己隔离的上下文。不同之处在于，Playwright 会把一个文件中的测试分散到多个 worker 进程中，每个进程都有自己的浏览器；而 WebdriverIO 则在同一个 worker 和同一个浏览器中同时运行它们。

这与 [`maxInstances`](./OrganizingTestSuites.md) 不同，后者是并行运行整个规范文件，每个规范文件对应一个 worker 和一个会话。两者可以结合使用：`maxInstances` 设置同时运行多少个规范文件，`maxParallelContexts` 设置每个文件内部同时运行多少个测试。

:::warning 实验性功能
并行模式需要实验性的 `'wdio:experimentalBiDiCommands'` capability，它会改变所有测试（而不仅仅是并行测试）中元素命令的实现方式。请参阅 [BiDi 元素命令的行为变化](#behavior-changes-of-the-bidi-element-commands)。
:::

## 启用并行模式 {#enable-parallel-mode}

你需要：

- 一个 WebDriver BiDi 会话（默认即是，除非你设置了 `'wdio:enforceWebDriverClassic': true`），
- `'wdio:experimentalBiDiCommands': true` capability，
- `@wdio/mocha-framework` 或 `@wdio/cucumber-framework`。Jasmine 不支持并行模式。使用 Vitest 时，请使用 `test.concurrent` 和 [`vitestOpts.parallelMode`](./VitestFramework.md#configuration)。

Chrome 和 Edge 137 至 156 版本在每次收到较大的 BiDi 消息（例如截图）后会变慢（[crbug.com/577213792](https://issues.chromium.org/issues/577213792)）。请使用 Chrome 157 或 Edge 158 及更高版本。

如果会话不使用 BiDi，或者缺少该 capability，WebdriverIO 会记录一条警告，并依次运行测试。如果不设置 `parallelMode`，则一切保持不变。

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

规范文件无需任何修改：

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

这两个测试会同时运行，各自在自己的窗口中执行。`browser.url()`、`$()` 和 `expect()` 作用于调用它们的测试所在的窗口。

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

特性文件中的每个场景都在自己的窗口中运行。配置文件（`cucumberOpts.profiles`、`cucumberOpts.file`）、带行号的规范（`--spec ./features/login.feature:5`）以及 `tags`、`name`、`order`、`strict`、`dryRun`、`failFast`、`retry` 和 `retryTagFilter` 选项的工作方式与顺序运行时相同。特性、场景、步骤和钩子的报告方式也与顺序运行时相同，使用 `ignoreUndefinedDefinitions`、`failAmbiguousDefinitions`、`tagsInTitle` 和 `scenarioLevelReporter` 时同样如此。

## 选项 {#options}

| 选项 | 取值 | 默认值 | 描述 |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`、`'userContexts'` | 未设置（顺序执行） | 开启并行模式，并选择测试之间共享的程度。 |
| `maxParallelContexts` | 数字 | `os.cpus().length` | 同时运行的测试数量。 |

两者都在 `mochaOpts` 或 `cucumberOpts` 中设置。

`maxParallelContexts` 设置槽位的数量。每个槽位一次运行一个测试，在当前测试运行时为下一个测试打开窗口，并在后台关闭上一个窗口。因此，短时间内最多可能同时打开 3 × `maxParallelContexts` 个窗口，外加会话的第一个窗口：每个槽位可以持有一个活动窗口、一个预取窗口和一个正在关闭的窗口。并行模式只会关闭它自己打开的窗口。

## 在 `contexts` 和 `userContexts` 之间选择 {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| 每个测试一个窗口 | 是 | 是 |
| Cookie、`localStorage`、service worker | 所有测试共享 | 每个测试隔离（[用户上下文](https://w3c.github.io/webdriver-bidi/#user-context)） |
| 登录 | 一次即可（如果测试复用会话 cookie） | 每个测试都要登录 |
| 驱动支持 | 任何 BiDi 浏览器 | 需要支持 `browser.createUserContext()`，否则运行失败 |

默认选择 `'contexts'`。当测试之间不能看到彼此的 cookie 或存储时（例如以不同用户身份登录的测试），选择 `'userContexts'`。与 `'contexts'` 一样，当会话不是 WebDriver BiDi 或 capabilities 中缺少 `'wdio:experimentalBiDiCommands'` 时，`'userContexts'` 会回退为顺序运行并给出警告。如果驱动不支持 `browser.createUserContext`，运行会直接失败，而不会回退。

测试通过 `browser.newWindow(url)` 打开的标签页或窗口是从该测试的窗口打开的，因此它拥有该测试的 cookie 和存储。要在测试的 cookie 和存储隔离之外打开窗口，请使用 `browser.browsingContextCreate()` 创建它，并通过 `browser.browsingContexts()` 获取其浏览上下文：

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## 每个测试拥有的内容 {#what-each-test-owns}

在并行测试中，以下命令作用于测试自己的窗口：

- 导航：`url`、`back`、`forward`、`refresh`、`getUrl`、`getTitle`
- 元素命令：`$`、`$$`、`shadow$`、`click`、`setValue`、`getText`、`waitFor*` 系列命令等
- `execute`、`actions`、`addInitScript`
- cookie：`getCookies`、`setCookies`、`deleteCookies` 使用测试窗口的 cookie（使用 `'userContexts'` 时为其用户上下文的 cookie），详见 [BiDi 元素命令的行为变化](#behavior-changes-of-the-bidi-element-commands)
- `mock()`：在并行测试中创建的 mock 只会拦截和记录该测试窗口及其框架的请求，因此两个测试可以 mock 同一个 URL。测试可以覆盖 `wdio.conf.ts` 中 `beforeSuite` 创建的同一 URL 的 mock：测试的 mock 在其窗口中响应，而 `beforeSuite` 的 mock 继续在其他窗口中响应。可以在 `beforeSuite` 中创建默认 mock，然后在测试中或规范文件的 `before()` 或 `beforeEach()` 钩子中覆盖它。请参阅 [哪个 mock 响应请求](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`、`mockRestoreAll()`：只作用于该测试创建的 mock，包括在其 `before()` 钩子中以及在其打开的标签页上创建的 mock。在 `wdio.conf.ts` 的 `beforeSuite` 钩子中（测试窗口之外）创建的 mock 会保留
- 截图：`saveScreenshot`、`takeElementScreenshot`

## 在并行模式下会抛出错误的命令 {#commands-that-throw-in-parallel-mode}

有些命令作用于整个浏览器或整个会话，因此无法只针对单个测试的窗口。在并行测试中，它们会抛出错误，而不是影响其他测试：

| 命令 | 原因 | 替代方案 |
| --- | --- | --- |
| `getWindowSize`、`setWindowSize` | 操作系统窗口是共享的 | 使用 `browser.setViewport()` 调整测试页面的尺寸。并行测试共享同一个操作系统窗口 |
| `throttleNetwork`、`throttleCPU` | 它们作用于整个浏览器 | 在非并行模式下运行这些测试 |
| `closeWindow`、`switchToParentFrame` | 它们会改变所有测试共享的焦点窗口 | 让每个测试保持在自己的窗口中 |
| `reloadSession`、`setTimeout` | 它们会改变所有测试共享的会话 | 在 `wdio.conf.ts` 的 `before` 钩子中调用它们 |
| `acceptAlert`、`dismissAlert`、`getAlertText`、`sendAlertText` | 警告框属于某个浏览上下文 | 在 `browser.url()` 返回的上下文上调用：`const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`。使用 `page.acceptAlert(text)` 代替 `sendAlertText(text)`。`dismissAlert()` 和 `getAlertText()` 同样可以在上下文上使用 |
| `getComputedRole`、`getComputedLabel` | WebDriver BiDi 无法读取它们 | 在非并行模式下运行这些测试 |

在 v10 中，`switchWindow` 已针对所有 WebDriver BiDi 会话移除，而不仅仅是在并行模式下。它会抛出 ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` 请保留上下文对象，而不是切换到它。

除非有监听器在监听 `dialog` 事件，否则 WebdriverIO 会自动关闭提示框，因此在测试中响应提示框之前，请先注册一个监听器（`browser.on('dialog', () => {})`）。

其他所有 WebDriver Classic 命令也都会抛出错误。只允许使用 `status`、`getTimeouts` 和 `getWindowHandles`。如果在并行模式下，你并未调用 Classic 命令，但某个 WebdriverIO 命令回退到了 WebDriver Classic，请[报告该问题](https://github.com/webdriverio/webdriverio/issues/new/choose)。

## 钩子和超时 {#hooks-and-timeouts}

### Mocha {#mocha-1}

- 规范文件中的 `before()` 和 `after()` 会**每个测试运行一次**，而不是每个 `describe` 运行一次，因为每个测试都有自己的窗口。每个测试会在其窗口中依次运行 `before`、`beforeEach`、测试本身、`afterEach` 和 `after`。应当每个规范文件只运行一次的初始化代码，请放在 `wdio.conf.ts` 的 `beforeSuite` / `afterSuite` 钩子中。这些钩子只运行一次，且在任何测试窗口之外运行。
- 由于每个测试都运行自己的钩子，失败的钩子只会影响它所属的测试。失败的 `before()` 或 `after()` 会针对每个测试报告一次，而不是针对 `describe` 报告一次，因为并行模式会为每个测试运行一次它。失败的 `beforeEach()` 或 `afterEach()` 不会阻止该 `describe` 中的其他测试运行；而在顺序运行中，Mocha 会跳过它们。启用 `failHookAffectedTests`（默认）时，因 `before()` 或 `beforeEach()` 失败而被跳过的测试会以与顺序运行相同的文本失败。只有钩子标题可能不同：失败的 `beforeEach()` 会指明其所在窗口的测试（`"before each" hook for "t2"`），而顺序运行中所有测试都会指明第一个测试。
- 只有 `mochaOpts.timeout` 生效。在测试或钩子中调用 `this.timeout()` 会抛出错误，`it(...).timeout()` 或 `describe` 的超时设置会被忽略并给出警告。请参阅 [Mocha 超时与 WebdriverIO 钩子](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)。
- 不支持 `mochaOpts.bail` 和 Mocha 重试，使用它们会导致运行失败：包括 `mochaOpts.retries`、`describe` 中的 `this.retries(n)` 以及 `it(...).retries(n)`。在测试或钩子中调用 `this.retries()` 会抛出错误。[WebdriverIO 重试](./Retry.md)（`it(title, fn, retries)`）在并行模式下可以使用。
- `.only()`、`this.skip()`、`grep`、`fgrep` 和 `invert` 的工作方式与顺序运行时相同。
- 没有被任何测试 await 的错误（例如抛出错误的定时器）会使其来源窗口中的测试或钩子失败，其他测试则继续运行。与顺序运行一样，未处理的 rejection 不会使测试失败，而使用 `mochaOpts.allowUncaught` 时，该错误会终止 worker。如果错误发生在其测试结束之后、而其他测试仍在运行时，它会导致运行失败并被记录到日志中，但不会显示在任何测试上（顺序运行会将其显示在当时正在运行的测试上）。在最后一个窗口关闭之后，这样的错误会终止 worker，与顺序运行相同。对于你的代码在测试之外创建的事件发射器所产生的错误，以及在 Node.js 22 上由 `queueMicrotask()` 产生的错误，情况也是如此，因为此时无法得知测试所在的窗口。
- `mochaOpts.dryRun`、`forbidPending` 和 `checkLeaks` 目前在并行模式下尚不生效：测试会照常运行，待定测试不会失败，全局变量泄漏也不会被报告。

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` 以及 `wdio.conf.ts` 中的 `beforeFeature` / `afterFeature` 钩子每个 worker 运行一次，而不是每个特性运行一次。`BeforeAll` / `AfterAll` 在开始和结束时各报告一次：与顺序运行一样，`BeforeAll` 作为第一个特性的钩子报告，`AfterAll` 作为最后一个特性的钩子报告。`beforeFeature` / `afterFeature` 只会接收第一个特性文件的 uri 和特性，这在一个 worker 运行多个特性文件时（例如分组规范）需要注意。它们在任何场景的窗口之外运行，因此不能使用需要窗口的命令。
- `Before` / `After`、`BeforeStep` / `AfterStep` 以及 `wdio.conf.ts` 中的场景和步骤钩子会为每个场景运行，并在该场景的窗口中执行。
- 与 Cucumber 一样，`cucumberOpts.strict` 默认为 `true`：待定步骤会导致运行失败。设置 `strict: false` 可让其通过。
- 使用 `failFast` 时，在第一次失败之后，已经在其他窗口中运行的场景会继续完成。尚未开始的场景会被报告为已跳过，与顺序运行相同。
- 使用 `ignoreUndefinedDefinitions: true` 时，有歧义的步骤（配合 `failAmbiguousDefinitions: false`）会导致运行失败，而顺序运行时则会通过。
- Cucumber 格式化器（`format`、`formatOptions`、`publish`）不会运行，因此不会写入任何文件。
- 没有被任何步骤 await 的错误（例如抛出错误的定时器或未处理的 rejection）会使其来源窗口中的步骤或钩子失败，与顺序运行相同，其他场景则继续运行。如果错误发生在其场景结束之后、而其他场景仍在运行时，它会导致运行失败并被记录到日志中，但不会显示在任何步骤上（顺序运行会将其显示在当时正在运行的步骤上）。对于你的代码在场景之外创建的事件发射器所产生的错误，以及在 Node.js 22 上由 `queueMicrotask()` 产生的错误，情况也是如此，因为此时无法得知场景所在的窗口。`BeforeAll` / `AfterAll` 中的错误会使该钩子失败，与顺序运行相同。

### 两种框架通用 {#both-frameworks}

测试一结束，其窗口就会关闭。不要启动在测试结束后仍继续运行的定时器或 promise。

## BiDi 元素命令的行为变化 {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` 会替换会话中每个测试（无论顺序还是并行）的多个元素命令的实现：

- `addValue` 和 `clearValue` 会派发合成的 DOM 事件，而不是受信任的按键事件。
- `getAttribute` 遵循 WebDriver 关于属性（property）和特性（attribute）值的规则。
- `click` 通过 Actions API 发送。
- 在没有主机的页面（例如 `about:blank`）上，`setCookies` 对于没有 `domain` 的 cookie 会抛出错误。
- `getCookies`、`setCookies` 和 `deleteCookies` 使用窗口的 cookie 存储（其用户上下文的 WebDriver BiDi 存储分区），与 Puppeteer 的做法相同。无论打开的是哪个页面，`getCookies` 和 `deleteCookies` 都会保留页面按域名和路径能看到的 cookie，或者在过滤器中指定了 `domain` 时保留该域名的 cookie。安全 cookie 和分区（CHIPS）cookie 会保留在结果中，包括在另一个顶级站点下分区的页面主机 cookie。`setCookies` 会按原样发送 `domain`：`example.com` 是仅限主机的 cookie，`.example.com` 则同样会发送到子域名。`getCookies(filter, sourceOrigin)` 读取该源的 WebDriver BiDi 存储分区，`getCookies(filter, null)` 读取窗口的所有 cookie。结果中的 `sameSite` 为小写。BiDi 错误不会使用 WebDriver Classic 重试。

请先在启用该 capability 但不设置 `parallelMode` 的情况下运行一次测试套件，以找出依赖 Classic 行为的测试。

## 报告器 {#reporters}

继承自 [`@wdio/reporter`](./CustomReporter.md) 的报告器会将并行测试报告在正确的套件下，并将命令关联到发送该命令的浏览上下文所属的测试。

`@wdio/allure-reporter` 支持 Mocha 和 Cucumber 的并行模式。使用 Mocha 时，它会在测试及其 `afterEach()` 和 `after()` 钩子结束时写入该测试的结果。在并行模式下，`before()` 和 `after()` 钩子每个测试运行一次，因此报告会为每个测试显示一次它们的 fixture。使用 Cucumber 时，每个场景都保留自己的结果、步骤和附件。

`@wdio/spec-reporter` 支持并行模式：每个 Mocha `describe` 块和每个 Cucumber 场景都显示在各自的父级下，即使测试同时运行也是如此。

`@wdio/cucumberjs-json-reporter` 支持并行模式：每个场景都保留自己的步骤、钩子、步骤行和附件。来自场景之外运行的代码（例如 WebdriverIO 的 `after` 钩子）的附件会归入最后启动的场景。失败的 `BeforeAll` 或 `AfterAll` 钩子不会出现在 JSON 中，因为没有可以关联的场景。

`@wdio/html-reporter` 支持 Mocha 和 Cucumber 的并行模式。它会将每条日志、截图和视频显示在发送它的测试下，即使它来自钩子或发生在测试结束之后也是如此。来自测试之外运行的代码（例如 `AfterAll` 钩子或 `browser.on()` 回调，监听器作用于整个会话，并会接收所有测试窗口的事件）的事件会归入最后启动的测试，并且报告器会记录一条警告。来自第一个测试之前的事件（例如配置中的 `before` 钩子）会归入第一个启动的测试。

`@wdio/video-reporter` 会将每个并行测试录制为单独的视频，并在 Allure 中将其附加到对应的测试。

自定义报告器不能假设一个测试会在下一个测试开始之前结束。请参阅 [报告器与并行测试](./CustomReporter.md#reporters-and-parallel-tests)。

## 云服务商 {#cloud-vendors}

云服务商会为每个浏览器会话记录一个视频、一组日志和一个测试状态。在并行模式下，许多测试共享同一个会话，因此服务商的仪表板无法按测试拆分视频、日志或通过/失败状态。`userContexts` 还需要服务商的 grid 支持 `browser.createUserContext`（使用 Mocha 时还需支持 `browser.removeUserContext`）。并行模式目前尚未在任何云服务商上经过测试。

我们建议在云服务商上运行时关闭并行模式，并使用 [`maxInstances`](./OrganizingTestSuites.md) 来并行运行规范文件。要关闭它，请从框架选项中移除 `parallelMode`。如果只移除 `'wdio:experimentalBiDiCommands'`，测试会依次运行，并且每次运行都会记录一条警告。

## 故障排除 {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

在 capability 中添加 `'wdio:experimentalBiDiCommands': true`。没有它，测试会依次运行。使用 Cucumber 时，消息为 `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`。

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

该会话使用的是 WebDriver Classic。请从 capability 中移除 `'wdio:enforceWebDriverClassic': true`，或使用支持 WebDriver BiDi 的浏览器和驱动。使用 Cucumber 时，消息为 `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

该驱动无法创建用户上下文。请使用 `parallelMode: 'contexts'`，或更新浏览器和驱动。使用 Cucumber 时，消息为 `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` 或 `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

测试调用了 [在并行模式下会抛出错误的命令](#commands-that-throw-in-parallel-mode) 中的某个命令。请使用表中列出的替代方案。

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

移除 `mochaOpts.bail` 或 `mochaOpts.retries`，或者移除错误信息中指明的测试的 `this.retries(n)` / `.retries(n)`，或者在不设置 `parallelMode` 的情况下运行该规范文件。要在并行模式下重试测试，请使用 [WebdriverIO 重试](./Retry.md)（`it(title, fn, retries)`）。

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

该规范文件包含 `before()` 或 `after()` 钩子。它们会为每个测试运行。请将只应运行一次的初始化代码移到 `wdio.conf.ts` 中的 `beforeSuite` / `afterSuite`。

## 相关页面 {#related-pages}

- [组织测试套件](./OrganizingTestSuites.md)：使用 `maxInstances` 并行运行规范文件
- [分片](./Sharding.md)：将测试套件拆分到多台机器上
- [框架](./Frameworks.md)：所有 Mocha 和 Cucumber 选项
- [自动化协议](./AutomationProtocols.md)：WebDriver BiDi 与 WebDriver Classic