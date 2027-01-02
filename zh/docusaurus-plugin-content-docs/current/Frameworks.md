---
id: frameworks
title: 框架
description: "为 WDIO 测试运行器配置 Mocha、Jasmine、Cucumber.js 或 Vitest 作为测试框架，或集成 Serenity/JS 等第三方框架。"
---

WebdriverIO Runner 内置支持 [Mocha](http://mochajs.org/)、[Jasmine](http://jasmine.github.io/)、[Cucumber.js](https://cucumber.io/) 和 [Vitest](vitest-framework)。你还可以将其与第三方开源框架集成，例如 [Serenity/JS](#using-serenityjs)。

:::tip 将 WebdriverIO 与测试框架集成
要将 WebdriverIO 与测试框架集成，你需要一个 NPM 上提供的适配器包。
请注意，适配器包必须安装在与 WebdriverIO 相同的位置。
因此，如果你全局安装了 WebdriverIO，请确保也全局安装适配器包。
:::

将 WebdriverIO 与测试框架集成后，你可以在 spec 文件或步骤定义中通过全局 `browser` 变量访问 WebDriver 实例。
请注意，WebdriverIO 还会负责实例化和结束 Selenium 会话，因此你无需自己处理。

## 使用 Mocha {#using-mocha}

首先，从 NPM 安装适配器包：

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

默认情况下，WebdriverIO 提供了一个内置的[断言库](assertion)，你可以立即开始使用：

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 内置 [Mocha 12](https://mochajs.org/)，并支持 Mocha 的 `BDD`（默认）、`TDD` 和 `QUnit` [接口](https://mochajs.org/#interfaces)。

如果你希望以 TDD 风格编写 spec，请在 `mochaOpts` 配置中将 `ui` 属性设置为 `tdd`。此时你的测试文件应按如下方式编写：

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

如果你想定义其他 Mocha 特定的设置，可以在配置文件中使用 `mochaOpts` 键。所有选项的列表可以在 [Mocha 项目网站](https://mochajs.org/api/mocha)上找到。

__注意：__ WebdriverIO 不支持 Mocha 中已弃用的 `done` 回调用法：

```js
it('should test something', (done) => {
    done() // 抛出 "done is not a function"
})
```

### Mocha 选项 {#mocha-options}

以下选项可以在你的 `wdio.conf.js` 中使用，以配置 Mocha 环境。__注意：__ 并非所有 Mocha 选项都受支持。`parallel` 仍属于 Mocha 自身的 worker 池，在此处使用会报错——WDIO 测试运行器已经在 capabilities 和 worker 之间并行运行 spec。要同时运行一个 spec 文件中的测试，请使用 [`parallelMode`](#parallelmode)。Mocha 12 的 CLI 也从 yargs 迁移到了 Node 的 `util.parseArgs`；这只影响直接调用 `mocha`，不影响通过 `wdio` 传递的 `mochaOpts`。你可以将这些框架选项作为参数传递，例如：

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

这将传递以下 Mocha 选项：

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

支持以下 Mocha 选项：

#### require {#require}

<Option type="string|string[]" default="[]">

当你想添加或扩展一些基本功能时，`require` 选项非常有用（WebdriverIO 框架选项）。

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

传播未捕获的错误。

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

在第一个测试失败后中止。

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

检查全局变量泄漏。

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

延迟根 suite 的执行。

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

将因 `before` 或 `beforeEach` 钩子失败而被跳过的每个测试报告为失败。WebdriverIO 默认启用此选项，以便损坏的 setup 钩子在其跳过的每个 spec 上都可见。将其设置为 `false` 则只报告该钩子。

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

按给定字符串过滤测试。

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

标记为 `only` 的测试会导致 suite 失败。

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

待定（pending）的测试会导致 suite 失败。

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

失败时显示完整的堆栈跟踪。

</Option>

#### global {#global}

<Option type="string[]" default="[]">

预期存在于全局作用域中的变量。

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

按给定正则表达式过滤测试。Mocha 12 在此过滤器中接受现代 RegExp 标志（例如 `s` 或 `d`）。

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

反转测试过滤器的匹配结果。

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

设置 [`parallelMode`](#parallelmode) 时同时运行的测试数量。请参阅[在一个 Spec 文件中并行测试](./ParallelTests.md#options)。

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

同时运行一个 spec 文件中的测试，每个测试在各自的 WebDriver BiDi 浏览上下文中运行。`'contexts'` 在测试之间共享 cookie 和存储，`'userContexts'` 则将它们隔离。需要 `'wdio:experimentalBiDiCommands': true` capability。此模式下不支持 `bail` 和 `retries`。请参阅[在一个 Spec 文件中并行测试](./ParallelTests.md)。

</Option>

#### retries {#retries}

<Option type="number" default="0">

失败测试的重试次数。

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

超时阈值（以毫秒为单位）。

</Option>

## 使用 Jasmine {#using-jasmine}

首先，从 NPM 安装适配器包：

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

然后，你可以通过在配置中设置 `jasmineOpts` 属性来配置 Jasmine 环境。所有选项的列表可以在 [Jasmine 项目网站](https://jasmine.github.io/api/edge/Configuration.html)上找到。

### Jasmine 选项 {#jasmine-options}

以下选项可以在你的 `wdio.conf.js` 中通过 `jasmineOpts` 属性使用，以配置 Jasmine 环境。有关这些配置选项的更多信息，请查看 [Jasmine 文档](https://jasmine.github.io/api/edge/Configuration)。你可以将这些框架选项作为参数传递，例如：

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

这将传递以下 Jasmine 选项：

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

支持以下 Jasmine 选项：

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Jasmine 操作的默认超时间隔。

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

相对于 spec_dir 的文件路径（和 glob）数组，在 jasmine spec 之前引入。

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

当你想添加或扩展一些基本功能时，`requires` 选项非常有用。

</Option>

#### random {#random}

<Option type="boolean" default="false">

是否随机化 spec 的执行顺序。Jasmine 自身的默认值为 `true`，但除非你设置此选项，否则 WebdriverIO 会按顺序运行 spec。

</Option>

#### seed {#seed}

<Option type="Function" default="null">

用作随机化基础的种子。设为 null 时，种子会在执行开始时随机确定。

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

如果 spec 未运行任何期望（expectation），是否将其判定为失败。默认情况下，未运行任何期望的 spec 会被报告为通过。将此项设置为 true 会将此类 spec 报告为失败。

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

在第一个失败的期望处停止 spec。失败的同步 matcher 会立即停止 spec，而被 await 的异步 matcher 会在其 promise 完成时停止 spec。其他 spec 会继续运行。

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

用于过滤 spec 的函数。

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

仅运行与此字符串或正则表达式匹配的测试。（仅在未设置自定义 `specFilter` 函数时适用）

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

如果为 true，则反转匹配的测试，只运行与 `grep` 中所用表达式不匹配的测试。（仅在未设置自定义 `specFilter` 函数时适用）

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

在 spec 文件中第一个失败的 spec（`it`）处停止该文件：该文件的其他 spec 都不会运行，其他 `describe` 块中的也一样。其他 spec 文件在各自的 worker 中运行，并会继续执行。

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

从失败的堆栈跟踪中移除 `node_modules` 包的相关行。

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

对每个期望以 `(passed, assertion)` 调用，例如用于在期望失败时截图。如果该函数在期望通过时抛出错误，则该期望会以该错误失败。

</Option>

### 断言 {#assertions}

在 Jasmine 中，全局 `expect` 结合了 Jasmine 的 matcher 和 [WebdriverIO matcher](/docs/api/expect-webdriverio)：

- Jasmine 的 matcher（`toBe`、`toEqual`、`toHaveBeenCalled`……）以及你通过 `jasmine.addMatchers` 添加的 matcher 是同步的。它们返回 `undefined`，因此你不需要 `await`。
- WebdriverIO matcher、Jasmine 的异步 matcher（`toBeResolved`、`toBeRejectedWith`……）以及你通过 `jasmine.addAsyncMatchers` 添加的 matcher 会返回 promise。请始终对它们使用 `await`。

两种 matcher 都使用 `expect()`：它会自动将每个 matcher 发送到 Jasmine 的 `expect` 或 `expectAsync`。`await expectAsync($('#logo')).toBeDisplayed()` 同样可用。对于 TypeScript，在 `types` 中加入 `@wdio/jasmine-framework` 也会为 `expectAsync()` 提供 WebdriverIO matcher。

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine，同步
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO，异步
    await expect(loadData()).toBeResolved()                        // Jasmine 异步 matcher
})
```

`toHaveSize` 在两个库中都存在。WebdriverIO matcher 作用于 WebdriverIO 值：元素、元素数组或 `Element[]`（例如 `$$().filter()` 的结果）、multi-remote 元素、浏览器、浏览上下文、mock、`some()` 包装器，或者 promise（例如可链式调用的 `$()`）。Jasmine 的 matcher 作用于其他所有值。

两个库的非对称 matcher 在 Jasmine 和 WebdriverIO matcher 中都可以使用：`jasmine.any()`、`jasmine.objectContaining()`、`jasmine.stringMatching()`……以及 `expect.any()`、`expect.stringContaining()`、`expect.oneOf()`、`expect.multiRemote()`、`expect.not.stringContaining()`……。要使用 `some()`，请导入它：

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

在 Jasmine 中无法使用 `expect` 的 Jest 部分：仅限 Jest 的 matcher（例如 `toStrictEqual` 或 `toHaveLength`）以及 `expect.soft()`。要添加自定义 matcher，请在 spec 文件或 `before` 钩子中使用 `expect.extend()`（参见[自定义 Matcher](/docs/custommatchers)），或者对同步 matcher 使用 `jasmine.addMatchers`，对异步 matcher 使用 `jasmine.addAsyncMatchers`。

对于 TypeScript，请将 `jasmine` 添加到 `types` 中，参见 [TypeScript 设置](/docs/typescript)。

## 使用 Cucumber {#using-cucumber}

首先，从 NPM 安装适配器包：

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

如果你想使用 Cucumber，请在[配置文件](configurationfile)中添加 `framework: 'cucumber'`，将 `framework` 属性设置为 `cucumber`。

Cucumber 的选项可以在配置文件中通过 `cucumberOpts` 提供。完整的选项列表请查看[这里](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options)。该适配器使用 Cucumber 13。`tagExpression` 已被移除；请使用 `tags` 进行过滤。请参阅 [v10 迁移指南](v10-migration#cucumber)。

要快速上手 Cucumber，请查看我们的 [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate) 项目，它附带了入门所需的所有步骤定义，你可以立即开始编写 feature 文件。

### Cucumber 选项 {#cucumber-options}

以下选项可以在你的 `wdio.conf.js` 中通过 `cucumberOpts` 属性使用，以配置 Cucumber 环境：

:::tip 通过命令行调整选项
`cucumberOpts`（例如用于过滤测试的自定义 `tags`）可以通过命令行指定。这通过使用 `cucumberOpts.{optionName}="value"` 格式来实现。

例如，如果你只想运行带有 `@smoke` 标签的测试，可以使用以下命令：

```sh
# 当你只想运行带有标签 "@smoke" 的测试时
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

此命令将 `cucumberOpts` 中的 `tags` 选项设置为 `@smoke`，确保只执行带有此标签的测试。

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

显示错误的完整回溯。

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

在引入任何支持文件之前引入模块。

</Option>
示例：

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // 或者
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

在第一次失败时中止运行。

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

仅执行名称与表达式匹配的 scenario（可重复指定）。

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

在执行 feature 之前引入包含步骤定义的文件。你也可以为步骤定义指定 glob。

</Option>
示例：

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

支持代码所在的路径，用于 ESM。

</Option>
示例：

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

当存在待定（pending）步骤时使运行失败。默认值为 `true`，与 Cucumber 相同。报告器仍会将该步骤显示为待定（Cucumber 将其显示为警告），并且 worker 会记录一条警告，列出包含待定步骤或钩子的 scenario。即使没有 `strict`，未定义的步骤也会使运行失败，除非 [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) 为 `true`。

</Option>

#### tags {#tags}

<Option type="String" default="">

仅执行标签与表达式匹配的 feature 或 scenario。没有匹配 scenario 的 feature 文件会被报告为已跳过，且不会启动浏览器会话。
更多详情请参阅 [Cucumber 文档](https://docs.cucumber.io/cucumber/api/#tag-expressions)。

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

步骤定义的超时时间（以毫秒为单位）。

</Option>

#### retry {#retry}

<Option type="Number" default="0">

指定失败测试用例的重试次数。

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

仅重试标签与标签表达式匹配的 scenario。需要配合 [`retry`](#retry) 使用。

</Option>

#### language {#language}

<Option type="String" default="en">

feature 文件的默认语言

</Option>

#### order {#order}

<Option type="String" default="defined">

按 feature 文件中的顺序（`'defined'`）或随机顺序（`'random'`）运行 scenario。使用 `'random:<seed>'`（例如 `'random:42'`）时，每次运行的随机顺序都相同。使用 `'random'` 时，日志会显示本次运行的种子（`Random order using seed: 42`）。

</Option>

#### format {#format}

<Option type="string[]">

要使用的格式化器的名称和输出文件路径。
WebdriverIO 主要只支持将输出写入文件的[格式化器](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md)。格式化器不会在 [`parallelMode`](#parallelmode-1) 下运行。

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

提供给格式化器的选项

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

将 cucumber 标签添加到 feature 或 scenario 名称中

</Option>
***请注意，这是 @wdio/cucumber-framework 特有的选项，cucumber-js 本身无法识别***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

将未定义的步骤报告为待定，并在其标题末尾加上 ` (undefined step)`，且不会因此使运行失败。

</Option>
***请注意，这是 @wdio/cucumber-framework 特有的选项，cucumber-js 本身无法识别***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

将歧义步骤（匹配多个步骤定义的步骤）报告为失败，并附上匹配的步骤定义列表。设为 `false` 时，该步骤被报告为已跳过，并以该列表作为原因。两种情况下运行都会失败。例外：不使用 `parallelMode` 时，若 `ignoreUndefinedDefinitions: true` 且 `failAmbiguousDefinitions: false`，则运行通过。

</Option>
***请注意，这是 @wdio/cucumber-framework 特有的选项，cucumber-js 本身无法识别***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

要使用的 Cucumber 配置文件中的 profile。

</Option>
Cucumber 按以下顺序合并值：Cucumber 的默认值，然后是 profile 或配置文件（未设置 [`file`](#file) 时，为工作目录中 Cucumber 的默认文件，例如 `cucumber.js`），最后是 `cucumberOpts`。因此 `cucumberOpts` 中的值优先于 profile，而 profile 中的值优先于 Cucumber 的默认值。两者的 `tags` 和 `retryTagFilter` 会用 `and` 连接，列表（例如 `require`、`import`、`name`）会合并在一起。profile 的 `require` 或 `import` 中的文件夹不会被加载（请使用 glob）。profile 或配置文件中的 `paths`、`requireModule` 和 `loader` 不会被使用：feature 文件来自 `specs`，模块来自 `cucumberOpts.requireModule`，并且 worker 会记录一条警告。profile 中的 `parallel` 和 `shard` 同样不会被使用（由 WebdriverIO 运行 worker），并且 profile 不会开启 `publish`：请在 `cucumberOpts` 中设置。

#### file {#file}

<Option type="string | false" default="undefined">

要加载的 Cucumber 配置文件路径（绝对路径，或相对于工作目录的路径），或设为 `false` 以不加载任何配置文件。未设置时，Cucumber 会查找其默认配置文件。

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

不运行任何步骤和钩子：Cucumber 只将每个步骤与其步骤定义进行匹配，因此仍会报告未定义和歧义的步骤。运行不会失败。

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

World 的参数，可通过 `this.parameters` 访问。

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

将每个 scenario 报告为一个测试。其步骤和钩子不会被报告。`BeforeAll` / `AfterAll` 仍会作为 feature 的钩子被报告。

</Option>
***请注意，这是 @wdio/cucumber-framework 特有的选项，cucumber-js 本身无法识别***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

同时运行一个 feature 文件中的 scenario，每个 scenario 在各自的 WebDriver BiDi 浏览上下文中运行。`'contexts'` 在 scenario 之间共享 cookie 和存储，`'userContexts'` 则将它们隔离。需要 `'wdio:experimentalBiDiCommands': true` capability。请参阅[在一个 Spec 文件中并行测试](./ParallelTests.md)。

</Option>
***请注意，这是 @wdio/cucumber-framework 特有的选项，cucumber-js 本身无法识别***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

设置 [`parallelMode`](#parallelmode-1) 时同时运行的 scenario 数量。请参阅[在一个 Spec 文件中并行测试](./ParallelTests.md#options)。

</Option>
***请注意，这是 @wdio/cucumber-framework 特有的选项，cucumber-js 本身无法识别***<br/>

### 在 Cucumber 中跳过测试 {#skipping-tests-in-cucumber}

请注意，如果你使用 `cucumberOpts` 中常规的 cucumber 测试过滤功能来跳过测试，那么该测试会在 capabilities 中配置的所有浏览器和设备上被跳过。为了能够仅针对特定的 capabilities 组合跳过 scenario，并在不必要时不启动会话，webdriverio 为 cucumber 提供了以下特定的标签语法：

`@skip([condition])`

其中 condition 是 capabilities 属性及其值的可选组合，当**全部**匹配时，被标记的 scenario 或 feature 将被跳过。当然，你可以为 scenario 和 feature 添加多个标签，以便在多种不同条件下跳过测试。

你也可以使用 '@skip' 注解来跳过测试，而无需更改 `tags`。在这种情况下，被跳过的测试会显示在测试报告中。

以下是该语法的一些示例：
- `@skip` 或 `@skip()`：始终跳过被标记的项
- `@skip(browserName="chrome")`：该测试不会在 chrome 浏览器上执行。
- `@skip(browserName="firefox";platformName="linux")`：在 linux 上的 firefox 执行中跳过该测试。
- `@skip(browserName=["chrome","firefox"])`：被标记的项在 chrome 和 firefox 浏览器上都会被跳过。
- `@skip(browserName=/i.*explorer/)`：浏览器与正则表达式匹配的 capabilities 将被跳过（例如 `iexplorer`、`internet explorer`、`internet-explorer` 等）。

### 导入步骤定义辅助函数 {#import-step-definition-helper}

要使用 `Given`、`When` 或 `Then` 等步骤定义辅助函数或钩子，你需要从 `@cucumber/cucumber` 导入它们，例如：

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

如果你已经在与 WebdriverIO 无关的其他类型测试中使用了特定版本的 Cucumber，那么你需要在 e2e 测试中从 WebdriverIO Cucumber 包中导入这些辅助函数，例如：

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

这可以确保你在 WebdriverIO 框架中使用正确的辅助函数，并允许你在其他类型的测试中使用独立的 Cucumber 版本。

### 发布报告 {#publishing-report}

Cucumber 提供了将测试运行报告发布到 `https://reports.cucumber.io/` 的功能，可以通过在 `cucumberOpts` 中设置 `publish` 标志或配置 `CUCUMBER_PUBLISH_TOKEN` 环境变量来控制。然而，当你使用 `WebdriverIO` 执行测试时，这种方式存在一个限制：它会为每个 feature 文件单独更新报告，导致难以查看汇总报告。

为了克服这一限制，我们在 `@wdio/cucumber-framework` 中引入了一个基于 promise 的方法 `publishCucumberReport`。此方法应在 `onComplete` 钩子中调用，这是调用它的最佳位置。`publishCucumberReport` 需要传入存储 cucumber message 报告的报告目录。

你可以通过在 `cucumberOpts` 中配置 `format` 选项来生成 `cucumber message` 报告。强烈建议在 `cucumber message` 格式选项中提供动态文件名，以防止报告被覆盖，并确保每次测试运行都被准确记录。

在使用此函数之前，请确保设置以下环境变量：
- CUCUMBER_PUBLISH_REPORT_URL：你想要发布 Cucumber 报告的 URL。如果未提供，将使用默认 URL 'https://messages.cucumber.io/api/reports'。
- CUCUMBER_PUBLISH_REPORT_TOKEN：发布报告所需的授权令牌。如果未设置此令牌，函数将直接退出而不发布报告。

以下是实现所需的配置和代码示例：

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... 其他配置选项
    cucumberOpts: {
        // ... Cucumber 选项配置
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

请注意，`./reports/` 是存储 `cucumber message` 报告的目录。

## 使用 Vitest {#using-vitest}

`@wdio/vitest-framework` 通过 WDIO 测试运行器运行以 [Vitest](https://vitest.dev/) 语法编写的 spec。当你想使用 Vitest 的 API，尤其是 [fixture](pageobjects#page-objects-as-fixtures) 和 `test.concurrent` 时，可以使用它。否则，Mocha 是默认选择。[Vitest 框架](vitest-framework)指南介绍了选项、全局变量、钩子、mock、快照、重试和限制。

对于新的 Web 或移动端 E2E 项目，运行 `npm init wdio@latest . -- --framework vitest`，或在向导中选择 Vitest。对于现有项目，运行 `npx wdio install framework vitest`。它会安装适配器和 `vitest`，并设置 `framework: 'vitest'`。它不会添加 `vitestOpts`。

如需自行安装这些包，请按照以下步骤操作。

从 NPM 安装适配器包、`@wdio/local-runner` 和 `vitest`：

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

然后在[配置文件](configurationfile)中设置 `framework: 'vitest'`：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

使用 `npx wdio run wdio.conf.ts` 运行。

## 使用 Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) 是一个开源框架，旨在使复杂软件系统的验收测试和回归测试更快、更具协作性且更易于扩展。

对于 WebdriverIO 测试套件，Serenity/JS 提供：
- [增强的报告](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - 你可以将 Serenity/JS
  作为任何内置 WebdriverIO 框架的直接替代品，以生成深入的测试执行报告和项目的活文档。
- [Screenplay Pattern API](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - 为了使你的测试代码能够在项目和团队之间移植和复用，
  Serenity/JS 在原生 WebdriverIO API 之上为你提供了一个可选的[抽象层](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io)。
- [集成库](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - 对于遵循 Screenplay Pattern 的测试套件，
  Serenity/JS 还提供了可选的集成库，帮助你编写 [API 测试](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io)、
  [管理本地服务器](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io)、[执行断言](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)等等！

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### 安装 Serenity/JS {#installing-serenityjs}

要将 Serenity/JS 添加到[现有的 WebdriverIO 项目](https://webdriver.io/docs/gettingstarted)中，请从 NPM 安装以下 Serenity/JS 模块：

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

了解更多关于 Serenity/JS 模块的信息：
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### 配置 Serenity/JS {#configuring-serenityjs}

要启用与 Serenity/JS 的集成，请按如下方式配置 WebdriverIO：

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // 告诉 WebdriverIO 使用 Serenity/JS 框架
    framework: '@serenity-js/webdriverio',

    // Serenity/JS 配置
    serenity: {
        // 配置 Serenity/JS 为你的测试运行器使用相应的适配器
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // 注册 Serenity/JS 报告服务，即所谓的 "stage crew"
        crew: [
            // 可选，将测试执行结果打印到标准输出
            '@serenity-js/console-reporter',

            // 可选，生成 Serenity BDD 报告和活文档（HTML）
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // 可选，在交互失败时自动截图
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // 配置你的 Cucumber 运行器
    cucumberOpts: {
        // 请参阅下方的 Cucumber 配置选项
    },

    // ……或 Jasmine 运行器
    jasmineOpts: {
        // 请参阅下方的 Jasmine 配置选项
    },

    // ……或 Mocha 运行器
    mochaOpts: {
        // 请参阅下方的 Mocha 配置选项
    },

    runner: 'local',

    // 任何其他 WebdriverIO 配置
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // 告诉 WebdriverIO 使用 Serenity/JS 框架
    framework: '@serenity-js/webdriverio',

    // Serenity/JS 配置
    serenity: {
        // 配置 Serenity/JS 为你的测试运行器使用相应的适配器
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // 注册 Serenity/JS 报告服务，即所谓的 "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // 配置你的 Cucumber 运行器
    cucumberOpts: {
        // 请参阅下方的 Cucumber 配置选项
    },

    // ……或 Jasmine 运行器
    jasmineOpts: {
        // 请参阅下方的 Jasmine 配置选项
    },

    // ……或 Mocha 运行器
    mochaOpts: {
        // 请参阅下方的 Mocha 配置选项
    },

    runner: 'local',

    // 任何其他 WebdriverIO 配置
};
```

</TabItem>
</Tabs>

了解更多：
- [Serenity/JS Cucumber 配置选项](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS Jasmine 配置选项](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS Mocha 配置选项](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [WebdriverIO 配置文件](configurationfile)

### 生成 Serenity BDD 报告和活文档 {#producing-serenity-bdd-reports-and-living-documentation}

[Serenity BDD 报告和活文档](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports)由 [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli) 生成，
这是一个由 [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io) 模块下载和管理的 Java 程序。

要生成 Serenity BDD 报告，你的测试套件必须：
- 通过调用 `serenity-bdd update` 下载 Serenity BDD CLI，该命令会将 CLI `jar` 缓存到本地
- 按照[配置说明](#configuring-serenityjs)注册 [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io)，以生成中间的 Serenity BDD `.json` 报告
- 在你想要生成报告时，通过调用 `serenity-bdd run` 调用 Serenity BDD CLI

所有 [Serenity/JS 项目模板](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio)所采用的模式
依赖于使用：
- 一个 [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) NPM 脚本来下载 Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe)，即使测试套件本身失败也能运行报告流程（而这恰恰是你最需要测试报告的时候……）。
- [`rimraf`](https://www.npmjs.com/package/rimraf)，作为一种便捷方法来删除上一次运行遗留的测试报告

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

要了解更多关于 `SerenityBDDReporter` 的信息，请参阅：
- [`@serenity-js/serenity-bdd` 文档](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)中的安装说明，
- [`SerenityBDDReporter` API 文档](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io)中的配置示例，
- [GitHub 上的 Serenity/JS 示例](https://github.com/serenity-js/serenity-js/tree/main/examples)。

### 使用 Serenity/JS Screenplay Pattern API {#using-serenityjs-screenplay-pattern-apis}

[Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) 是一种创新的、以用户为中心的方法，用于编写高质量的自动化验收测试。它引导你有效地使用抽象层，
帮助你的测试场景体现业务领域的术语，并在团队中培养良好的测试和软件工程习惯。

默认情况下，当你将 `@serenity-js/webdriverio` 注册为 WebdriverIO 的 `framework` 时，
Serenity/JS 会配置一个默认的 [actor](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io) [阵容（cast）](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io)，
其中每个 actor 都可以：
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

这足以帮助你开始引入遵循 Screenplay Pattern 的测试场景，即使是在现有的测试套件中，例如：

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

要了解更多关于 Screenplay Pattern 的信息，请查看：
- [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [使用 Serenity/JS 进行 Web 测试](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)