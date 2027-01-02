---
id: customreporter
title: 自定义报告器
description: "基于 @wdio/reporter 为 WDIO 测试运行器构建自定义报告器，处理运行器事件并将其发布到 NPM。"
---

你可以为 WDIO 测试运行器编写符合自身需求的自定义报告器。而且这很简单！

你只需创建一个继承自 `@wdio/reporter` 包的 node 模块，使其能够接收来自测试的消息。

基本设置如下所示：

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * 让报告器默认写入输出流
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

要使用此报告器，你只需将其赋值给配置中的 `reporter` 属性。


你的 `wdio.conf.js` 文件应如下所示：

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * 使用导入的报告器类
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * 使用报告器的绝对路径
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

你也可以将报告器发布到 NPM，让所有人都能使用。请像其他报告器一样将包命名为 `wdio-<reportername>-reporter`，并添加 `wdio` 或 `wdio-reporter` 等关键词。

## 事件处理器 {#event-handler}

你可以为测试期间触发的多个事件注册事件处理器。以下所有处理器都会接收包含当前状态和进度等有用信息的载荷。

这些载荷对象的结构取决于事件，并且在各框架（Mocha、Jasmine、Cucumber 和 Vitest）之间是统一的。一旦你实现了自定义报告器，它应该适用于所有框架。

以下列表包含你可以添加到报告器类中的所有方法：

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // 实验性功能，参见“报告器与并行测试”
    onSuiteRetry() {}
    onUnitStart() {} // 实验性功能，参见单元 API
    onUnitRetry() {} // 实验性功能，参见单元 API
    onUnitEnd() {} // 实验性功能，参见单元 API
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

这些方法名称的含义不言自明。

在 `onTestPass`、`onTestFail`、`onTestSkip` 或 `onTestPending` 之后，每个框架都会为同一个测试调用 `onTestEnd`：Cucumber 也是如此，针对每个步骤（或在使用 `scenarioLevelReporter` 时针对每个场景）。当测试被重试时，其失败的尝试以 `onTestRetry` 结束，并且不会收到 `onTestEnd`。对于步骤级别的 Cucumber，会重试整个场景：失败的步骤收到 `onTestRetry` 而不是 `onTestFail`，失败尝试中的每个步骤照常以 `onTestEnd` 结束，而 `onSuiteRetry` 会开始下一次尝试，并从 `this.counts` 中移除失败尝试的步骤（`this.counts.hooks` 会保留每次尝试的钩子，与 Mocha 重试相同）。`onSuiteRetry` 能看到新的 `suite.retries` 以及失败尝试的测试和钩子；基类会在其之后清除它们。请在 `onTestEnd` 中完成对测试的处理，而不是在结果方法中。Cucumber 的 `BeforeAll` 或 `AfterAll` 只运行一次，且在任何场景之外：它在开始时以 `onHookStart` 的形式出现，在结束时以 `onHookEnd` 的形式出现（失败时带有 `error`），位于 feature 套件之下，`hookKind` 为 `beforeAll` / `afterAll`，且 `hookSuiteUid` 设置为该 feature 的 uid。通过的钩子也会出现，因此其主体中的命令和日志都归属于它。WebdriverIO 自身的 `beforeFeature` / `afterFeature` 钩子不会发送钩子事件。

要在某个事件上打印内容，请使用父类 `WDIOReporter` 提供的 `this.write(...)` 方法。它会将内容流式输出到 `stdout` 或日志文件（取决于报告器的选项）。

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

请注意，你无法以任何方式延迟测试的执行。

所有事件处理器都应执行同步例程（否则会遇到竞态条件）。

请务必查看[示例部分](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio)，其中有一个为每个事件打印事件名称的自定义报告器示例。

如果你实现了一个可能对社区有用的自定义报告器，请不要犹豫，提交一个 Pull Request，以便我们将该报告器公开提供！

另外，如果你通过 `Launcher` 接口运行 WDIO 测试运行器，则无法按如下方式以函数形式应用自定义报告器：

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // 这将不起作用，因为 CustomReporter 不可序列化
    reporters: ['dot', CustomReporter]
})
```

## 报告器与并行测试 {#reporters-and-parallel-tests}

使用[spec 文件内的并行测试](./ParallelTests.md)时，同一个 spec 文件中的测试会相互重叠：一个测试的 `onTestStart` 可能出现在另一个测试的 `onTestEnd` 之前，不同测试的命令也会交错。`WDIOReporter` 会为你处理这些情况。在并行模式下，框架事件会携带两个额外字段：

- `suite:start`、`hook:start` 和 `test:start` 上的 `parentUid`：所属套件的 uid（顶层套件为 `null`）。报告器会将套件、钩子或测试添加到该套件中，而不是最后开始的套件中。
- 测试和命令事件上的 `contextId`：测试的浏览上下文。报告器会将命令输出添加到在该上下文中运行的测试。使用 Vitest 时，包含并发测试（`test.concurrent`、`describe.concurrent`）的 spec 文件中的所有测试都有一个 `contextId`：它是 Vitest 测试的 id，而不是浏览上下文。

当事件包含这些字段时，测试、钩子和套件的统计信息也会保留它们：在 `onTestEnd(test)` 中，`test.contextId` 是测试的浏览上下文，`test.parentUid` 是其所属套件的 uid。非并行模式下，统计信息中没有这些属性。

因此，报告器的 `suites`、`tests` 和 `hooks` 树是正确的。如果你的报告器维护自己的状态，请以测试或套件的 `uid` 作为键，而不是跟踪单个当前测试。

没有对应事件的输出（例如控制台输出或自定义的 `process.emit` 事件）没有 `uid`。调用 `this.getContextTest()` 可获取其浏览上下文产生该输出的测试。在并行模式下，它返回该上下文中最后开始的测试，在其 `test:end` 之后、其 `afterEach` 和 `after` 钩子运行时也是如此；当该上下文中没有测试开始过或在其 `context:end` 之后，则返回 `undefined`；在非并行模式下，它返回最后开始的测试。并行测试的 `before()` 钩子在其 `test:start` 之前运行，因此此时尚无测试拥有该上下文；`this.getContextId()` 返回原始的上下文 id，该 id 在整个测试过程中保持不变。

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

有些框架会将失败钩子的错误计为一次测试失败。Vitest 对 `beforeEach` 和 `afterEach` 就是这样处理的：测试会因钩子的错误而失败。这样的钩子带有 `hook.failedTestUid`，即该测试的 uid，并且该测试也带有此错误（在 `test.errors` 中，如果测试主体也失败了，则与其自身的错误并列）。请将该钩子显示为失败，但不要再额外计为一次失败。Vitest 再次运行（`retry`）的某次尝试中的钩子还带有 `hook.retried === true`；该尝试的错误位于其 `test:retry`（`onTestRetry`）上，其测试统计信息带有 `test.retried === true`（所有框架均如此）。要统计失败次数，请使用 `@wdio/reporter` 中的辅助函数 `hookCountsAsFailure(hook)`，并跳过带有 `test.retried` 的测试，这样你的报告器就会遵循与 WebdriverIO 报告器相同的规则：

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // 被重试的尝试不计入：它会收到 test:retry 而不是 test:fail
    }
}
```

`failedTestUid`、`retried` 和 `hookCountsAsFailure` 是实验性功能。

并行测试的 `afterEach` 和 `after` 钩子在其 `test:end` 之后运行。要知道某个上下文何时完成，请使用 `onContextEnd(payload)`。它在测试的最后一个钩子之后调用（对于 Cucumber：在场景最后一次尝试的 `After` 钩子之后），此后该上下文不会再发送任何事件。载荷包含 `cid`、`specs`、`uid`（该上下文的最后一个测试；对于没有步骤的 Cucumber 场景，则为该场景）和 `contextId`。请在此处关闭或写出你的报告器为该上下文保留的内容。

:::warning 实验性功能

`context:end` 和 `onContextEnd` 是实验性功能：目前只有 Mocha 和 Cucumber 的 `parallelMode` 以及 Vitest 并发测试会发送它们，并且名称和载荷可能会发生变化。

:::

### 单元 {#units}

单元是一个测试或场景及其所有尝试。在并行模式下，一个单元是一个浏览上下文，从其第一个事件到 `context:end`。在顺序运行中，一个单元是一个测试或一个 Cucumber 场景（在步骤级别下为该场景的套件）。在两种模式下，单元都是报告器存储每个测试状态时应使用的键。

`ReporterUnit` 包含以下字段：

| 字段 | 描述 |
|-------|-------------|
| `contextId` | 并行单元的浏览上下文。在顺序运行中为 `undefined`。 |
| `stats` | 场景（Cucumber 步骤级别）或测试。在其开始之前为 `undefined`，例如在 Mocha `parallelMode` 的 `before all` 钩子中（其单元在 `hook:start` 时打开）。 |
| `test` | 该单元中最后开始的测试或步骤。 |
| `attempt` | 第一次尝试为 `0`。它在下一次尝试开始时改变：在下一个 `test:start`，或对于步骤级别的 Cucumber 场景在 `suite:retry` 时。 |
| `ended` | 从 `onUnitEnd` 开始为 `true`。 |

报告器会调用以下方法。在这些方法中，`getContextUnit()`、`unitState()` 和 `attemptState()` 使用事件所属的单元：

- `onUnitStart(unit)`：在并行上下文的第一个事件时（在已结束的上下文中出现的 `test:start`、`test:pending` 或场景 `suite:start` 会开始一个新单元），或在顺序运行的测试或场景开始时。
- `onUnitRetry(unit)`：某次尝试失败并再次运行（`test:retry`、`suite:retry`）。它在基类清除该尝试的统计信息之前调用。
- `onUnitEnd(unit)`：在 `context:end` 时。在顺序运行中，在测试的 `afterEach` 钩子之后（在下一个钩子、测试或套件事件时），或在场景的 `suite:end` 时。没有 `test:end` 的测试在下一个单元开始时或其套件结束时结束。否则单元在 `runner:end` 时结束。`onUnitEnd` 在 `onContextEnd` 以及场景的 `onSuiteEnd` 之后调用，因此这些方法仍能看到处于打开状态的单元。在任何其他结束单元的事件（下一个钩子、测试或套件、`runner:end`）中，它会在该事件的 `on*` 方法之前调用。

使用以下方法查找单元并为其保存状态：

- `this.getContextUnit(contextId?)`：调用方所属的单元。在 `on*` 方法中，这是事件所属的单元。否则为调用方所在并行上下文的单元，或顺序单元。传入 `contextId` 时，则为该上下文的最后一个单元。单元及其状态在报告器的整个生命周期内保留，在 `runner:end` 之后也是如此。对于运行器事件、套件事件（Cucumber 场景除外）、带有 `hookKind` 且没有上下文的 `beforeAll` / `afterAll` 钩子，以及在第一个并行上下文之后位于所有上下文之外的代码，它返回 `undefined`。
- `this.unitOf(stats)`：套件、钩子或测试统计信息所属的单元。
- `this.unitState(key, init, target?)`：你的报告器为该单元保存的状态。`init(unit)` 在首次调用时运行，之后返回相同的值。没有单元时返回 `undefined`。`target` 为上下文 id 或单元。
- `this.attemptState(key, init, target?)`：与 `unitState` 相同，但对单元的每次尝试都是新的。

在异步 `on*` 方法中，事件所属的单元只有在第一个 `await` 之前才是已知的。请保存它（`const unit = this.unitOf(test)`），并在 `await` 之后将其传给 `unitState()` / `attemptState()`：

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

下面这个报告器在 `unitState` 中保存每个测试的输出行，并在 `onUnitEnd` 时打印它们，即使测试同时运行也是如此：

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### 树辅助方法 {#tree-helpers}

报告器会记录每个统计信息对象所属的套件。使用以下方法即可读取树结构，无需自行记录：

- `this.parentOf(stats)`：包含该套件、钩子或测试统计信息的套件。对于位于根套件下的统计信息对象，返回 `undefined`。
- `this.pathOf(stats)`：该统计信息之上的套件，从最外层开始，不包括根套件。
- `this.depthOf(stats)`：这些套件的数量。

### 日志和命令的归属者 {#owner-of-a-log-and-a-command}

对于没有事件的日志，`getContextTest()` 并不总是返回其归属者。在钩子中，它可能返回 `undefined` 或最后开始的测试。调用 `this.getContextOwner()` 可获取拥有调用方输出的统计信息：其并行上下文的测试；否则为该上下文中打开的钩子（在其测试之前，以及在 `suite:retry` 之后直到下一次尝试开始一个步骤为止）；否则为带有 `hookKind` 且没有上下文的打开的 `beforeAll` / `afterAll` 钩子；否则在顺序运行的 Cucumber 场景中，在其第一个步骤之前，为该场景中打开的钩子（带有 `hookKind`）。如果在并行运行中没有上下文且没有并行测试在运行，则归属者是最后打开的单元的最后一个测试，而不是最后开始的测试。在所有其他情况下，它与 `getContextTest()` 相同。`getContextTest()` 和 `getContextId()` 的行为不变。

### 钩子 {#hooks}

框架可以在钩子上发送以下字段。不发送 `hookKind` 的框架会保留报告器旧的归属规则，即根据钩子的标题判断。如果你为某个框架编写适配器，请发送 `hookKind` 以使用新规则。

- `hook.hookKind`：`'beforeAll'`、`'beforeEach'`、`'afterEach'`、`'afterAll'`、`'beforeStep'` 或 `'afterStep'`。
- `hook.hookSuiteUid`：声明 `beforeAll` / `afterAll` 钩子的套件的 uid。
- `this.hookOwner(hook)`：钩子的归属者（`ReporterUnit | SuiteStats | undefined`）。这是它的单元，当钩子没有单元时为 `undefined`。对于带有 `hookKind` 且没有上下文的 `beforeAll` / `afterAll` 钩子，则为套件（`hookSuiteUid`，否则为 `parentOf(hook)`）。当该钩子是根套件的钩子时（例如根级别的 Mocha `before`），也为 `undefined`。
- `isContextlessAllHook(hook)`（`@wdio/reporter` 的导出）：对于带有 `hookKind` 且没有上下文的 `beforeAll` / `afterAll` 钩子返回 `true`。这样的钩子属于其套件，而不属于某个单元。
- `this.isFeatureHook(hook)`：对于 Cucumber feature 的钩子（`BeforeAll` / `AfterAll`）返回 `true`：该钩子的套件是一个 `feature`。
- `hook.output`：以下钩子的命令：带有 `hookKind` 且没有上下文的 `beforeAll` / `afterAll` 钩子、在其测试之前运行的并行上下文钩子，以及在顺序运行的 Cucumber 场景中第一个步骤之前带有 `hookKind` 的钩子（`Before`）。该数组在第一个命令之后才存在。
- `suite.isRoot`：仅对报告器的根套件（`this.currentSuites[0]`）为 `true`。它包含不属于任何套件的测试和钩子，例如没有 `describe()` 的 Mocha `it()` 或 `before()`。它不会收到 `suite:start`。请使用此字段而非标题 `(root)` 来识别它。
- `test.file`：测试所在 spec 文件的路径（对于 Cucumber 为 feature 文件），前提是框架发送了该字段（Mocha、Jasmine、Cucumber 和 Vitest 都会发送）。在分组 spec 文件的情况下，每个位于所有 `describe()` 之外的 Mocha 测试都有自己的 spec 文件。位于所有 `describe()` 之外的 Jasmine 测试没有文件。
- `hookStats.state`：当钩子失败时，基础报告器会设置为 `'failed'`；当框架跳过该钩子时（Mocha `this.skip()`、Cucumber 钩子结果 `SKIPPED`），设置为 `'skipped'`。通过的钩子保持为 `undefined`。报告器可以在其自己的统计信息上设置 `'passed'`（`AllureReporter` 就是这样做的）。每个报告器都有自己的 `HookStats`。

### 浏览器名称 {#browser-name}

`runner.capabilities` 是会话的 capabilities（在多远程运行中，是实例名称到其 capabilities 的映射）。要显示运行的浏览器，请使用 `getBrowserNames(runner.capabilities, runner.isMultiRemote)`（`@wdio/reporter` 的导出）。它为每个会话返回一个名称，顺序与多远程实例的顺序一致：`getBrowserName(caps)` 的结果（浏览器，否则为 Appium 应用），否则为 Appium 设备名称。不具备上述任何一项的会话没有对应条目。如果你的报告器有浏览器名称选项，请在用户设置该选项时显示它，否则显示这些名称。要将 capabilities 放入文件名或包名中，请使用 `sanitizeCaps(caps)`：它返回一个 capability 字符串。要获取每个会话的 capabilities 及其多远程实例名称，请使用 `getSessions(runner.capabilities, runner.isMultiRemote)`：它返回 `{ name?, capabilities }[]`（仅在多远程运行中设置 `name`），会解包 `alwaysMatch`，并保留没有 capabilities 的多远程实例及其名称和空的 capabilities。要显示移动会话及其设备和平台，请使用 `getSessionNames(runner.capabilities, runner.isMultiRemote)`：它会在名称后添加 ` on <device> (<platform> <version>)`，例如 `MyApp.app on iPhone 17 (iOS 18.2)`，而桌面浏览器保持不变。

`runner.specFileAttempt` 是使用 `specFileRetries` 时 spec 文件的尝试次数：第一次为 `0`。监听 `process` 的报告器应使用受保护的 `this.onProcess(event, handler)`：一个进程可以为每个任务创建一个报告器（例如使用 Vitest 时），并且当报告器的运行器结束时，监听器会被移除。`@wdio/reporter` 还导出了 `knownFramework(name)`（运行器配置的框架）、`specFilePath(file)`（spec 文件的路径，不含 `file://`）以及 `relativeSpecFile(file)`（相对于工作目录的路径）。

:::warning 实验性功能

单元 API、`getBrowserNames`、`getSessionNames`、`getSessions`、`sanitizeCaps`、`specFileAttempt`、`onProcess`、`knownFramework`、`specFilePath` 和 `relativeSpecFile` 都是实验性功能：包括 `ReporterUnit`、`onUnitStart`、`onUnitRetry`、`onUnitEnd`、`getContextUnit`、`unitOf`、`unitState`、`attemptState`、`parentOf`、`pathOf`、`depthOf`、`getContextOwner`、`hookOwner`、`isContextlessAllHook`、`isFeatureHook`、`HookKind`、`hookKind`、`hookSuiteUid`、`hook.output`、`suite.isRoot`、`test.file`、`SuiteStats.clearAttempt()` 以及钩子的 `'skipped'` 状态。名称和结果可能会发生变化。

:::

## 等待直到 `isSynchronised` {#wait-until-issynchronised}

如果你的报告器需要执行异步操作来报告数据（例如上传日志文件或其他资源），你可以在自定义报告器中重写 `isSynchronised` 方法，让 WebdriverIO 运行器等待直到你完成所有计算。可以在 [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts) 中看到这样的示例：

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * 重写 isSynchronised 方法
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * 同步日志文件
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * 从日志存储桶中移除已传输的日志
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

这样，运行器将等待直到所有日志信息都上传完毕。

## 在 NPM 上发布报告器 {#publish-reporter-on-npm}

为了让 WebdriverIO 社区更容易使用和发现报告器，请遵循以下建议：

* 服务应使用以下命名约定：`wdio-*-reporter`
* 使用 NPM 关键词：`wdio-plugin`、`wdio-reporter`
* `main` 入口应 `export` 报告器的实例
* 示例报告器：[`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

遵循推荐的命名模式可以让服务通过名称添加：

```js
// 添加 wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### 将已发布的服务添加到 WDIO CLI 和文档 {#add-published-service-to-wdio-cli-and-docs}

我们非常感谢每一个能帮助他人更好地运行测试的新插件！如果你创建了这样的插件，请考虑将其添加到我们的 CLI 和文档中，以便更容易被找到。

请提交包含以下更改的 pull request：

- 将你的服务添加到 CLI 模块中的[支持的报告器](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91))列表
- 扩充[报告器列表](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json)，以将你的文档添加到 Webdriver.io 官方页面