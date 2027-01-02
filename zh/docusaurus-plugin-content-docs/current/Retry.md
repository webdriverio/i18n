---
id: retry
title: 重试不稳定的测试
description: "在 Mocha、Jasmine 或 Cucumber 中重试不稳定的测试，重新运行整个 spec 文件，以及多次运行特定测试以检测不稳定性。"
---

你可以使用 WebdriverIO 测试运行器重新运行某些由于网络不稳定或竞态条件等原因而变得不稳定的测试。（但是，如果测试变得不稳定，不建议简单地增加重试次数！）

## 在 Mocha 中重新运行测试套件 {#rerun-suites-in-mocha}

从 Mocha 第 3 版开始，你可以重新运行整个测试套件（`describe` 块内的所有内容）。如果你使用 Mocha，应该优先使用这种重试机制，而不是 WebdriverIO 的实现，后者只允许你重新运行某些测试块（`it` 块内的所有内容）。为了使用 `this.retries()` 方法，套件块 `describe` 必须使用未绑定的函数 `function(){}` 而不是箭头函数 `() => {}`，如 [Mocha 文档](https://mochajs.org/#arrow-functions)中所述。使用 Mocha 时，你还可以在 `wdio.conf.js` 中通过 `mochaOpts.retries` 为所有 spec 设置重试次数。

以下是一个示例：

```js
describe('retries', function () {
    // 此套件中的所有测试最多重试 4 次
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // 指定此测试最多只重试 2 次
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## 在 Jasmine 或 Mocha 中重新运行单个测试 {#rerun-single-tests-in-jasmine-or-mocha}

要重新运行某个测试块，只需在测试块函数之后将重试次数作为最后一个参数传入：

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * 最多运行 4 次的 spec（1 次实际运行 + 3 次重试）
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // 返回重试次数
        // ...
    }, 3)
})
```

同样适用于钩子：

```js
describe('my flaky app', () => {
    /**
     * 最多运行 2 次的钩子（1 次实际运行 + 1 次重试）
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * 最多运行 4 次的 spec（1 次实际运行 + 3 次重试）
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // 返回重试次数
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

同样适用于钩子：

```js
describe('my flaky app', () => {
    /**
     * 最多运行 2 次的钩子（1 次实际运行 + 1 次重试）
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

如果你使用 Jasmine，第二个参数是为超时保留的。要应用重试参数，你需要将超时设置为其默认值 `jasmine.DEFAULT_TIMEOUT_INTERVAL`，然后再传入重试次数。

</TabItem>
</Tabs>

此重试机制只允许重试单个钩子或测试块。如果你的测试附带了用于设置应用程序的钩子，则该钩子不会被运行。[Mocha 提供了](https://mochajs.org/#retry-tests)具有此行为的原生测试重试，而 Jasmine 则没有。你可以在 `afterTest` 钩子中访问已执行的重试次数。

在 Mocha 中，一个测试或钩子的所有尝试共享同一个超时：Mocha 只启动一次计时器，当所有尝试的总耗时超过超时时间时，测试就会失败。因此，此机制会重试失败的测试或钩子（例如断言或命令失败），但不会重试达到超时的测试或钩子，因为后续的尝试也无法及时完成。使用 WebdriverIO 重试的测试或钩子的超时错误会指明超时的那次尝试，例如 `(WDIO attempt 2/3)`。对于可能超时的测试，请使用 [Mocha 的重试](https://mochajs.org/#retry-tests)（`this.retries()`）：Mocha 会以完整的超时时间重新运行每次尝试。

## 在 Cucumber 中重新运行 {#rerunning-in-cucumber}

### 在 Cucumber 中重新运行完整套件 {#rerun-full-suites-in-cucumber}

对于 cucumber >=6，你可以提供 [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) 配置选项以及可选参数 `retryTagFilter`，使全部或部分失败的场景获得额外的重试，直到成功为止。

### 在 Cucumber 中重新运行步骤定义 {#rerun-step-definitions-in-cucumber}

要为某些步骤定义设置重试次数，只需为其应用重试选项，例如：

```js
export default function () {
    /**
     * 最多运行 3 次的步骤定义（1 次实际运行 + 2 次重试）
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

重试只能在步骤定义文件中定义，不能在 feature 文件中定义。

## 按 spec 文件添加重试 {#add-retries-on-a-per-specfile-basis}

以前只有测试级别和套件级别的重试可用，这在大多数情况下都没问题。

但在任何涉及状态（例如服务器或数据库中的状态）的测试中，第一次测试失败后状态可能会变得无效。由于后续重试将从无效状态开始，它们可能根本没有机会通过。

每个 spec 文件都会创建一个新的 `browser` 实例，这使其成为挂钩和设置任何其他状态（服务器、数据库）的理想位置。在此级别上的重试意味着整个设置过程将简单地重复进行，就像针对一个新的 spec 文件一样。

Vitest 框架会忽略 `specFileRetries`：请使用 `vitestOpts.retry`。

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * 当整个 spec 文件失败时重试该文件的次数
     */
    specFileRetries: 1,
    /**
     * spec 文件重试尝试之间的延迟（秒）
     */
    specFileRetriesDelay: 0,
    /**
     * 重试的 spec 文件会被插入到队列的开头并立即重试
     */
    specFileRetriesDeferred: false
}
```

## 多次运行特定测试 {#run-a-specific-test-multiple-times}

这有助于防止将不稳定的测试引入代码库。通过添加 `--repeat` cli 选项，它会将指定的 spec 或套件运行 N 次。使用此 cli 标志时，还必须指定 `--spec` 或 `--suite` 标志。

向代码库添加新测试时，尤其是通过 CI/CD 流程添加时，测试可能会通过并被合并，但之后却变得不稳定。这种不稳定性可能来自多种原因，例如网络问题、服务器负载、数据库大小等。在 CD/CD 流程中使用 `--repeat` 标志可以帮助在这些不稳定的测试被合并到主代码库之前发现它们。

一种可用的策略是在 CI/CD 流程中照常运行测试，但如果你引入了新测试，则可以再运行一组测试，在 `--spec` 中指定新的 spec 并配合 `--repeat`，从而使新测试运行 x 次。如果测试在其中任何一次失败，则该测试将不会被合并，并且需要排查其失败的原因。

```sh
# 这将运行 example.e2e.js spec 5 次
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```