---
id: vitest-framework
title: Vitest 框架
description: "使用 WDIO 测试运行器运行 Vitest 测试规范：配置 framework 'vitest' 和 vitestOpts，通过 globalSetup 和 setupFiles 共享初始化逻辑，并使用 fixtures、并发测试、模拟、快照和重试。"
---

当你希望在 WebdriverIO 测试规范中使用 Vitest 的测试 API，尤其是使用 `test.extend` 定义的 [fixtures](pageobjects#page-objects-as-fixtures) 和 `test.concurrent` 时，请使用 Vitest 框架（`framework: 'vitest'`）。测试由 Vitest 负责调度，因此测试运行器不会启动 WDIO worker。对于大多数项目而言，Mocha 仍然是默认选择，请参阅[框架](frameworks)。

## 安装 {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` 是一个 peer dependency，因此你的项目和适配器共享同一份副本。`expect-webdriverio` 会随适配器一起安装。`npm init wdio` 可为新的 Web 和移动端 E2E 项目提供 Vitest 选项，而 `npx wdio install framework vitest` 可在现有项目中完成设置。

## 配置 {#configuration}

下面的配置设置了本指南中提到的所有选项。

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

`vitestOpts` 接受 Vitest 的 `test` 选项，但有两个选项由框架自己读取：

- `parallelMode`：同时运行 `test.concurrent` 测试，每个测试在各自的浏览上下文中运行。需要 WebDriver BiDi 会话。当测试需要登录或修改 cookie 时，请选择 `'userContexts'`，因为它会为每个测试提供独立的存储。
- `maxParallelContexts`：限制同时运行的并发测试数量。对应 Vitest 的 `maxConcurrency`。默认值：`os.cpus().length`。

框架始终会自行设置 `include`（来自 WDIO 的 `specs`）和 `pool`，因此在 `vitestOpts` 中为它们设置的值不会生效。

顶层的 `bail` 会设置 Vitest 的 `bail`，而 `maxInstances`（或每个 capability 的 `wdio:maxInstances`）会设置 Vitest 的 `maxWorkers`。`reporters` 中的 WDIO 报告器会接收测试结果，而 `vitestOpts.reporters` 用于配置 Vitest 自身的输出，请参阅[报告器](#reporters)。

像运行其他 WDIO 项目一样运行它：

```sh
npx wdio run wdio.conf.ts
```

## 全局变量与 TypeScript {#globals-and-typescript}

Vitest 全局变量会在运行时启用。`browser`、`driver`、`$`、`$$` 和 `expect` 也是全局变量，因此测试规范无需导入它们。配置中的 `waitforTimeout` 和 `waitforInterval` 会设置 `expect` 等待的默认值。

从 `vitest` 导入 `describe`、`test` 和钩子函数，以便 TypeScript 知道它们的类型。

全局 `expect` 是 WebdriverIO 的[断言库](assertion)（`expect-webdriverio`），它替代了 Vitest 自身的 `expect`。切勿使用 `import { expect } from 'vitest'`：该 `expect` 没有 `toBeDisplayed` 等 WebdriverIO 匹配器。如需使用快照等 Vitest 匹配器，请使用测试上下文中的 `expect`，请参阅[快照](#snapshots)。

每个 capability 都会成为一个 Vitest 项目，命名为 `<browserName>-<index>`，例如 `chrome-0`。每个测试规范文件都会在 `beforeAll` 中打开自己的浏览器会话，并在 `afterAll` 中关闭它。

对于 TypeScript，请将 `@wdio/globals/types` 和 `@wdio/vitest-framework` 添加到 `types` 中，以便为全局变量和 `vitestOpts` 提供类型：

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## 全局初始化 {#global-setup}

`vitestOpts.globalSetup` 在 Vitest 主进程中每次 `wdio run` 运行一次，而不是每个 capability 运行一次。那里不存在浏览器会话，因此 `browser` 为 undefined。可将其用于 API 或数据的初始化。
在初始化文件中使用 `project.provide(key, value)`，并在测试规范中使用来自 `vitest` 的 `inject(key)`，将值传递给测试规范：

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

只有当 `global-setup.ts` 包含在你的 `tsconfig.json` 程序中时，`ProvidedContext` 类型扩展才会为 `inject()` 提供类型。

当你需要 WDIO 配置或启动器服务时，可以改用 WDIO 的 `onPrepare` 和 `onComplete` 钩子。它们在启动器中运行一次。在 `onPrepare` 中对顶层配置所做的更改不会传递到测试规范，因为每个 Vitest worker 都会重新解析配置文件。但对 capabilities 的更改会传递过去。

## 全局钩子与初始化文件 {#global-hooks-and-setup-files}

`wdio.conf.ts` 中的以下 WDIO 钩子在 Vitest worker 中运行：`beforeSession`、`before`、`beforeTest`、`afterTest`、`beforeCommand`、`afterCommand`、`after` 和 `afterSession`。`beforeSession`、`before`、`after` 和 `afterSession` 每个测试规范文件运行一次，`beforeTest` 和 `afterTest` 每个测试运行一次。启动器钩子 `onPrepare` 和 `onComplete` 每次运行执行一次。

以下钩子不会运行：`beforeSuite`、`afterSuite`、`beforeHook`、`afterHook`、`beforeAssertion`、`afterAssertion`、`onWorkerStart` 和 `onWorkerEnd`。

对于需要在每个测试规范的每个测试前后运行的代码，请使用初始化文件。`vitestOpts.setupFiles` 会在每个测试规范文件的测试之前运行一次。在其中注册根级 `beforeEach` 或 `afterEach` 钩子，它们就会应用于所有测试规范。以下示例会在测试失败时截图：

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

`onTestFailed` 仅为当前测试注册处理函数，因此在测试并发运行时依然正确。请对钩子的上下文参数进行解构（`({ task })`），而不是使用普通参数：一旦测试规范使用了 `test.extend`，Vitest 就会以 `FixtureParseError` 拒绝第一个参数不是对象模式的钩子。

## Fixtures {#fixtures}

使用 `test.extend` 定义的 Vitest fixtures 会为每个测试提供其在签名中声明的页面对象。文件作用域的 fixture（`{ scope: 'file' }`）则每个测试规范文件只运行一次。fixture 的第一个参数必须解构，即使它不使用其他任何 fixture：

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

测试作用域的页面对象也以同样的方式工作。fixtures 同样可以在 `test.concurrent` 测试中运行，因此它们的命令会作用于该测试所属的窗口。[页面对象作为 fixtures](pageobjects#page-objects-as-fixtures) 一节中提供了包含登录和登出的完整示例。

## 并发测试 {#concurrent-tests}

`describe.concurrent` 和 `test.concurrent` 会同时运行同一测试规范文件中的测试，每个测试在各自的浏览器窗口中运行。它们需要 `vitestOpts.parallelMode`，以及带有 `'wdio:experimentalBiDiCommands': true` capability 的 WebDriver BiDi 会话（`webSocketUrl: true`）。有关元素命令的变化，请参阅[测试规范文件中的并行测试](ParallelTests.md)。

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

如果没有设置 `parallelMode`，运行会失败并报以下错误：

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

如果没有该 capability，则会失败并报：

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## 表格测试 {#table-tests}

`test.for` 将每个用例作为第一个参数传入，将测试上下文作为第二个参数传入，因此你可以在那里使用上下文中的 `expect`：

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

对于单个测试，`test.each` 的用法与 `describe.each` 相同。

## 重试 {#retries}

`vitestOpts.retry` 会重试所有失败的测试。测试可以在第二个参数中设置自己的重试次数，而 `test.fails` 会在测试抛出异常时通过：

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

每次尝试都会报告给 WDIO 报告器：失败的尝试作为重试，最后一次尝试作为最终结果。`specFileRetries` 会被忽略，请改用 `vitestOpts.retry`。

## 分片与过滤 {#sharding-and-filtering}

`wdio run --shard=1/2` 由 WDIO 启动器处理。它会在各分片之间拆分测试规范文件，没有测试规范文件的分片会直接退出，而不会启动 Vitest：

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` 接受 Vitest 的分片字符串，例如 `'1/2'`，并将其传递给 Vitest，由 Vitest 自行对测试进行分片：

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

不要同时使用两者。启动器会先拆分测试规范文件，然后 Vitest 会在每个分片内再次拆分，因此组合使用会导致两次分片，每个分片只会运行其测试规范的一部分。

与其他框架一样，`--spec` 和 `exclude` 用于选择测试规范文件。`wdio run` 没有 `--grep` 选项，因此如果只想运行名称匹配的测试，请使用 `vitestOpts.testNamePattern`：

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

在 `vitestOpts` 中结合使用 `sequence.shuffle` 和 `sequence.seed`，可以以可复现的随机顺序运行测试，如[配置](#configuration)示例所示。

## 模拟 {#mocking}

Vitest 的模拟 API 在 Vitest worker 中工作，因此它可以模拟你的 Node 代码（例如辅助模块），并监视浏览器命令：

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

`vi.useFakeTimers()` 仅模拟 Node worker 的计时器，而不模拟浏览器时钟。如需控制页面中的时间，请使用 `browser.emulate('clock')`。

## 快照 {#snapshots}

全局 `expect` 是 WebdriverIO 断言库，它没有快照匹配器。请使用测试上下文中的 `expect` 来调用 `toMatchSnapshot` 和 `toMatchInlineSnapshot`。上下文中的 `expect` 没有 `toBeDisplayed` 等 WebdriverIO 匹配器，因此需要先提取文本：

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## 跳过测试 {#skipping-tests}

使用 `ctx.skip(condition, note)` 在运行时跳过测试，当条件为 true 时会停止该测试：

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` 在收集阶段进行判断，因此只能将它用于会话启动之前就存在的值，例如 `process.env`。`test.skipIf(browser...)` 会在收集阶段失败并报 `ReferenceError: browser is not defined`，因为 `browser` 是在 `beforeAll` 中设置的。

## 报告器 {#reporters}

- `reporters` 中的 WDIO 文件报告器（如 `junit`、`allure`、`json` 和 `html`）会接收测试结果。
- 控制台报告器 `spec`、`dot` 和 `concise` 会被忽略，因为控制台输出由 Vitest 负责。设置 `vitestOpts.reporters` 可以更改输出。
- `vitestOpts.reporters` 接受 Vitest 自身的报告器，例如 `'junit'` 或 `'json'`。Vitest 的 `html` 报告器需要安装 `@vitest/ui`。
- `ctx.annotate` 和测试标签只会传递给 Vitest 报告器。

## 以编程方式运行 {#running-programmatically}

`Launcher.run()` 会解析出退出码。与其他框架一样，它不会设置 `process.exitCode`，因此需要你自己将退出码传给 `process.exit`：

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## 限制 {#limitations}

[包 README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) 列出了所有限制。最常见的包括：

- 暂不支持 Multi-remote capabilities。
- `expect.poll` 不可用，因为全局 `expect` 来自 `expect-webdriverio`。
- WebDriver 命令不会报告给 WDIO 报告器，因此 Allure 不会显示 WebDriver 步骤，也没有自动截图。
- 不支持 `--watch`、`--repeat` 以及每个 capability 的 `wdio:specs` 或 `wdio:exclude`。测试运行器会报错停止，而不是忽略它们。