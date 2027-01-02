---
id: v10-migration
title: 从 v9 到 v10
description: 将 WebdriverIO v9 项目升级到 v10，涵盖所有破坏性变更，并提供一个可按本指南执行迁移的编码代理技能。
---

本指南汇总了 WebdriverIO `v10` 的破坏性变更，以及你需要为此做哪些调整。

与以往的大版本不同，这些变更大多无法通过 WebdriverIO [codemod](https://github.com/webdriverio/codemod) 自动完成，因为它们取决于你的测试实际要表达的含义。下文的[旧版命令签名](#legacy-command-signatures)属于机械式替换，其他各节则说明如何在测试套件中找到受影响的位置。

## 使用编码代理迁移 {#migrate-with-a-coding-agent}

为你的代理安装 v10 迁移技能，并让它按照本页把测试套件迁移到 WebdriverIO v10。技能规定了操作流程：要搜索什么、运行哪个 codemod、何时停止。每项变更的权威说明以本页为准。

在要升级的项目中安装该技能。[skills CLI](https://skills.sh) 会从本仓库读取 [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md)，并将其写入你所选代理的技能目录：

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` 用于安装此技能。用于开发 WebdriverIO 仓库本身的技能被标记为内部技能，不会出现在可选列表中。CLI 会询问要为哪些代理安装，并把技能写入各代理的项目目录。你也可以直接把该文件附加到对话中。

严格选择器以及 capability 中不带前缀的 `specs` / `exclude` 列表，只有在套件运行时才会暴露出来。技能无法仅凭源代码判断这些问题。

## Node.js {#nodejs}

WebdriverIO v10 要求 Node.js 22.23.4、24.22.1 或 26.12.1，或这些版本线的更高版本。这些是最早包含针对 eMudhra 中间 CA 泄露事件[更新 CA 证书库](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)的版本。Node.js 18 和 20 已不再受支持，Node.js 23 和 25 也不受支持。CI 覆盖 Node.js 22、24 和 26。

## 组件测试 {#component-tests}

浏览器运行器仍可在 Chrome 90、Edge 90、Firefox 90 和 Safari 14.1 及更高版本中运行。参见[浏览器支持](/docs/component-testing#browser-support)。

传给 `browser.execute` 的代码仍保持 ES2021，以便在被测的旧版浏览器中运行。这一下限没有变化。

## Mocha {#mocha}

`@wdio/mocha-framework` 和 `@wdio/browser-runner` 依赖 [Mocha 12](https://mochajs.org/blog/mocha-12-stable/)。Mocha 12 需要 Node.js `^20.19.0 || >=22.12.0`，v10 的 Node.js 22.23.4 下限已满足这一要求。

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` 已被移除。Mocha 移除了早已弃用的 `--compilers` 参数，因此残留的编译器映射会被忽略。请使用 `mochaOpts.require` 加载转译器或其他初始化文件。

WebdriverIO 遵循 Mocha 的超时设置：测试或钩子中的 `this.timeout()`，以及用于关闭超时的 `mochaOpts.timeout: 0`。在 v9 中，WebdriverIO 会忽略测试中的 `this.timeout()`，而从 9.22 起，`mochaOpts.timeout: 0` 会让所有测试失败（"Timeout after -3ms"）。WebdriverIO 的 `retry` 参数在超时后不会重新运行测试。参见 [Mocha 超时与 WebdriverIO 钩子](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)，其中也介绍了 `mochaOpts.parallelMode`。v10 新增：通过 `mochaOpts.parallelMode` 或 `cucumberOpts.parallelMode` 实现[单个 spec 文件内的并行测试](./ParallelTests.md)，以及通过 [`@wdio/vitest-framework`](./VitestFramework.md) 以 `framework: 'vitest'` 运行 Vitest spec。

`failHookAffectedTests` 默认为 `true`。失败的 `before` 或 `beforeEach` 钩子会让被该钩子跳过的测试失败。将 `mochaOpts.failHookAffectedTests` 设为 `false` 则只报告钩子本身。

钩子标题包含钩子的描述或钩子函数的名称，与 Mocha 一致：对于 `beforeEach('login', fn)` 或 `beforeEach(function login () {})`，标题为 `"before each" hook: login for "my test"`；对于匿名钩子则不带名称：`"before each" hook for "my test"`。在 v9 中，标题里是 WebdriverIO 包装函数的名称 `wrappedHook`。这个标题会出现在因钩子失败而被跳过的测试的错误信息中，也会出现在根级钩子的名称里，例如 Allure 中。

请使用 `expect-webdriverio` 8，参见 [expect-webdriverio 8](#expect-webdriverio-8)。Mocha 可能在同一进程中加载该包两次；这些副本之间会共享断言状态（[expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)）。

可能通过 `mochaOpts` 影响到你的 Mocha 12 变更：

- `grep` 支持现代 RegExp 标志。
- `ui` 仍为 `bdd`、`tdd`、`qunit` 或 `exports`。自定义接口应保留 `*-bdd`、`*-tdd` 或 `*-qunit` 后缀。
- `parallel` 仍不受支持。spec 级并行由 WDIO 负责；如果启用 Mocha 的 worker 池，会报错。

Mocha 12 以 ESM 为主（`"type": "module"`）。在 Node 22 上，借助 `require(esm)`，以编程方式调用 `require('mocha')` 仍然可用。WDIO 的 Mocha CLI（`wdio run … --mochaOpts.*`）没有变化；Mocha 自身的 CLI 现在使用 `util.parseArgs` 代替 yargs。

## Cucumber {#cucumber}

`@wdio/cucumber-framework` 依赖 [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300)。

Cucumber 13 需要 Node.js 22、24 或 26 及更高版本，无法在 Node.js 20、23 或 25 上运行。该框架包声明的是 v10 的版本范围，同样排除了 Node.js 23 和 25。

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` 没有别名。设置它会抛出错误，以免残留的过滤条件在不知不觉中导致运行所有场景。

Cucumber 13 不再导出 `Cli`。以编程方式运行需通过 `@cucumber/cucumber/api` 中的 `runCucumber`，适配器本来就在使用它。

Cucumber 13 的其他破坏性变更（格式化器路径歧义、并行 worker、`BeforeAll` / `AfterAll`）请参见 [Cucumber 升级指南](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300)。

### `strict` 与配置文件 {#strict-and-profiles}

`cucumberOpts.strict` 默认为 `true`，与 Cucumber 一致：pending 步骤会使运行失败，报告器仍将该步骤显示为 pending。设置 `strict: false` 可保留 v9 的行为。

Cucumber profile 或配置文件中的值会生效：即 `cucumberOpts.file` 中指定的文件；若未指定，则使用工作目录中 Cucumber 的默认文件（`cucumber.js`、`.cjs`、`.mjs`、`.json`、`.yaml` 或 `.yml`）。`cucumberOpts` 中的值优先于 profile；此前 WebdriverIO 的默认值（例如 `retry: 0`）也会优先，因此 profile 只能设置少数几个选项。profile 中的 `require` 和 `import` 列表也会与 `cucumberOpts` 中的一起加载。profile 中的 `paths`、`requireModule` 和 `loader` 不会被使用，worker 会记录警告：请使用 `specs` 和 `cucumberOpts.requireModule`（WebdriverIO 有自己的 TypeScript 加载器）。profile 的 `require` 或 `import` 中的文件夹同样不会被加载，并会记录警告：请使用 glob，例如 `features/support/**/*.js`。请删除不使用的 Cucumber 配置文件，或设置 `cucumberOpts.file: false`。

### `BeforeAll` 与 `AfterAll` 钩子 {#beforeall-and-afterall-hooks}

Cucumber 的 `BeforeAll` / `AfterAll` 现在会作为 feature 的钩子报告，无论通过还是失败（此前失败的钩子不会出现在任何报告中）。其函数体中的浏览器命令和控制台日志归属于该钩子：此前 `AfterAll` 的这些内容会记在最后一个场景的最后一个步骤上。Allure 将它们显示为 feature 的 fixture（设置 `disableMochaHooks: true` 可隐藏已通过的钩子），`@wdio/json-reporter` 则将其列在 feature 的 `hooks` 中。WebdriverIO 自己的 `beforeFeature` / `afterFeature` 钩子不会被报告。

### Feature uid {#feature-uid}

Cucumber feature 的 uid 是 feature 文件相对于 `rootDir` 的路径，而不是文件名：例如 `features/admin/login.feature:1:1`，而不是 `login.feature:1:1`。不同文件夹中同名的两个 feature 文件不再共用同一个 uid。场景的 `parent` 和 `fullTitle` 使用该 uid。路径中的 `%`、`:` 和 `#` 分别编码为 `%25`、`%3A` 和 `%23`，因此 `uid.split(':')[1]` 仍是行号，而 `#` 只用于标记分段编号。在随机顺序的分组 spec 中，重新开始的 feature 的套件 uid 为 `<uid>#2`。

当 `scenarioLevelReporter: true` 时，Allure 的 `historyId` 由 `fullTitle` 生成，因此此次变更后每个场景的 Allure 历史会重新开始。当 `rootDir` 或 feature 文件路径变化时，历史也会重新开始。若要让不同文件夹中的配置文件共享同一份历史，请在每个配置中设置相同的 `rootDir`。

## Jasmine {#jasmine}

`@wdio/jasmine-framework` 依赖 [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0)。Jasmine 6 在 Node.js 20、22 和 24 上经过测试。v10 的 Node.js 22.23.4 下限已在该范围内。

`jasmineNodeOpts` 已被移除。请使用 `jasmineOpts` 配置 Jasmine。设置 `jasmineNodeOpts` 会抛出错误：

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` 不再被读取，请使用 `jasmineOpts.stopOnSpecFailure`。残留的 `failFast` 不会停止套件。Cucumber 的 `failFast` 是另一个选项，仍然有效。

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` 已被移除，请使用 `jasmineOpts.oneFailurePerSpec`。设置旧键会抛出错误：

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Jasmine 的同步匹配器重新变为同步。在 v9 中，全局 `expect` 是 Jasmine 的 `expectAsync`，因此 `expect(1).toBe(1)` 会返回一个 promise。在 v10 中，Jasmine 内置匹配器以及通过 `jasmine.addMatchers` 添加的匹配器返回 `undefined`。WebdriverIO 匹配器、Jasmine 的异步匹配器以及 `jasmine.addAsyncMatchers` 添加的匹配器仍返回 promise，因此请继续 `await` 它们。你无需把 `await expect($('#logo')).toBeDisplayed()` 改成 `expectAsync()`：全局 `expect` 会自动把 WebdriverIO 匹配器交给 `expectAsync`。`await expect(1).toBe(1)` 仍然可以正常工作。

未加 `await` 的同步断言失败现在会让 spec 失败。在 v9 中，它是一个被拒绝的 promise：如果没有任何代码 await 它，spec 可能会通过，日志中只有一条未处理的 rejection。升级后，请检查开始失败的 spec。它们在 v9 中就存在隐藏的失败，需要修复的是测试或应用本身，而不是 `expect` 调用：

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9：即使 `onSave` 未被调用也会通过
    // v10：`onSave` 未被调用时会失败
    expect(onSave).toHaveBeenCalled()
})
```

同步匹配器的结果现在是 `undefined`，因此对其调用 `.then()` 或 `.catch()` 会抛出 `TypeError`：

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

此变更的其他影响：

- `oneFailurePerSpec` 现在会在 spec 的第一个失败断言处停止：同步匹配器会立即停止，被 await 的异步匹配器则在 promise 结束时停止。
- Jasmine 的 spy 匹配器无需 `await` 即可使用。在 v9 中，`toHaveBeenCalled`、`toHaveSpyInteractions` 和 `toHaveNoOtherSpyInteractions` 会报 "Does not take arguments" 错误，而未被调用的 spy 在不加 `await` 时会通过。
- `jasmine.addMatchers` 不再被替换，因此 Jasmine 不会再显示 "Monkey patching detected" 警告。

失败的 `afterAll` 现在会让运行失败。在 v9 中，报告器会显示失败的钩子，但运行仍然通过。因此开始失败的 spec 文件在 v9 中就有隐藏的失败：请修复该钩子。

`toHaveSize` 有两种含义。对于 WebdriverIO 值，它是 WebdriverIO 匹配器，检查元素的尺寸：适用于元素、元素数组（包括 `$$().filter()` 的结果）、`Element[]`、多远程元素、浏览器、浏览上下文、mock、`some()` 包装器，或诸如链式 `$()` 之类的 promise。对于其他任何值，它是 Jasmine 匹配器，检查长度。在 v9 中，总是运行 Jasmine 的匹配器。

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine，同步
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO，异步
```

类型遵循同样的规则。`@wdio/jasmine-framework` 现在使用 Jasmine 的匹配器为全局 `expect` 提供类型，外加返回 promise 的 WebdriverIO 匹配器和 Jasmine 异步匹配器。请从 `tsconfig.json` 的 `types` 中移除 `expect-webdriverio/jasmine-wdio-expect-async`，因为它会把所有匹配器都声明为异步。如果没有 `jasmine`，请添加它：

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` 和 `expect.multiRemote()` 现在也可以在 Jasmine spec 中使用。此前它们在运行时并不存在于 Jasmine 的 `expect` 上。

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`、`@wdio/runner` 和 `@wdio/browser-runner` 要求 `expect-webdriverio` 8 作为 peer 依赖。在 v9 中，要求的是 `expect-webdriverio` 5、6 或 7。如果你的 `package.json` 中列出了 `expect-webdriverio`，请在更新 `@wdio/*` 包的同一次改动中将其升级到 8。

`expect-webdriverio` 8 有自己的破坏性变更。其 [v7 到 v8 迁移指南](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8)列出了每项变更及其替代方案。如果从 `expect-webdriverio` 5 或 6 升级，还请阅读其 [v5 到 v6 迁移指南](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6)：版本 8 移除了 5.6.9 至 6.0.0 中弃用的 API。版本 7 没有迁移指南。它增加了多远程支持，并且 `$$()` 上的 `toMatchSnapshot()` 和 `toMatchInlineSnapshot()` 现在会存储每个元素的 `outerHTML`：请更新这些快照。以下变更最有可能影响测试套件：

- `$$()` 上的 `toHaveText` 会按索引逐个比较元素。期望数组的顺序与页面不一致时会失败。请使用页面顺序、`expect.oneOf()` 或 `expect.arrayContaining()`。
- 对单个元素传入期望值数组时，`toHaveText`、`toHaveHTML`、`toHaveComputedLabel`、`toHaveComputedRole` 和 `toHaveElementClass` 会失败。请使用 `expect.oneOf()`。对于 `toHaveElementClass`，数组原本表示“包含其中任意一个 class”：请使用 `expect.oneOf()`；若元素必须包含所有 class，则为每个 class 单独写一条断言。
- 在单个元素上或与 `some()` 一起使用列表匹配器（`expect.arrayContaining()`、`expect.arrayOf()`）会抛出错误。在 `$$()` 上，它会一次性比较所有元素的值。
- 缺失的属性（attribute 或 property）永远不会匹配，即使是接受“无值”的匹配器也不行，例如 `expect.not.stringContaining()`。
- `URL`、`Set`、`Map` 和二进制值按内容进行比较。之前误通过的断言现在可能会失败。
- 辅助类型不再是全局的。在未导入的情况下使用 `Test`、`TestResult`、`Scenario` 或 `WdioCustomMatchers` 的文件会报 `Cannot find name` 错误：请使用 `@wdio/types` 中的 `Frameworks.Test`、`Frameworks.TestResult` 和 `Frameworks.Scenario`，以及 `ExpectWebdriverIO.Matchers`。
- `setFeatureFlags()` 和 `featureFlags` 选项已被移除。
- 以下已弃用的 API 已被移除：`setOptions`（请使用 `setDefaultOptions`）、`getConfig`（请使用 `getDefaultOptions`）、`matchers`（请使用 `wdioCustomMatchers`）、`toHaveAttr`（请使用 `toHaveAttribute`）、`toHaveClass`（请使用 `toHaveElementClass`）、`toBeRequestedWithResponse()`（请使用 `toBeRequestedWith({ response })`），以及 `expect-webdriverio/types`（请使用 `expect-webdriverio/expect-global`）。
- 对于 `toBeExisting`、`toBePresent`、`toHaveLink`、`toHaveValue` 和 `toBeRequested`，`beforeAssertion` 和 `afterAssertion` 钩子收到的是测试中调用的别名名称。在 v9 中，它们收到的是别名背后的匹配器名称，例如 `toBeExisting` 对应 `toExist`。
- 在多远程浏览器上，请把 `$$()` 的结果传给 `expect`。诸如 `[...elements]` 或 `Array.from(elements)` 的普通数组不会被识别为元素，断言会失败。

在多远程浏览器上，一条断言会检查每个实例，而 `expect.multiRemote()` 可为每个实例分别提供期望值。参见[多远程断言](/docs/multiremote#assertions)。

`autoAssertOnTestEnd: false` 现在会生效。v9 会忽略它，因此软断言失败总会让测试失败。如果你设置了它，请在测试中调用 `expect.assertSoftFailures()`，或者删除该选项：否则软断言失败将不再导致测试失败。

## 驱动包 {#driver-packages}

WebdriverIO v10 使用 `geckodriver` 8、`edgedriver` 8 和 `safaridriver` 3 启动 Firefox、Edge 和 Safari。在 v9 中，使用的是 `geckodriver` 和 `edgedriver` 6 或 7，以及 `safaridriver` 1 或 2。这些包由 WebdriverIO 安装，你无需自行列出。如果你的 `package.json` 中列出了其中某个包，请在更新 `@wdio/*` 包的同一次改动中一起更新它。

`geckodriver` 和 `edgedriver` 将 `@wdio/logger` 作为 peer 依赖，因此它们通过你所安装的 WebdriverIO 的日志器输出日志。在 v9 中，`geckodriver` 和 `edgedriver` 自带一份 `@wdio/logger`，这第二份副本会清空 `outputDir` 中的日志文件。运行 `npm ls @wdio/logger`：每个副本都应为版本 10。仍依赖版本 9 的插件或服务也会造成同样的问题。

[驱动升级说明](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3)列出了所有变更。以下变更可能会影响 WebdriverIO 项目：

- 驱动下载会使用 `HTTPS_PROXY` 和 `HTTP_PROXY`。在 v9 中，`geckodriver` 和 `edgedriver` 的下载会忽略它们。如果你的环境中设置了代理，但必须直接访问驱动 CDN，请将其主机添加到 `NO_PROXY`。
- `geckodriver` 不再读取 `GECKODRIVER_FILEPATH`，请使用 `GECKODRIVER_PATH`。
- `wdio:edgedriverOptions` 和 `wdio:safaridriverOptions` 与 `wdio:chromedriverOptions` 一样支持 `spawnOpts`。

## 浏览器下载 {#browser-downloads}

在 v9 中，WebdriverIO 自行解压 Chrome、Chromium 和 Chromedriver 的 zip 文件。在 v10 中，它在 Linux 和 macOS 上使用系统的 `unzip` 命令（在 Windows 上使用 `tar.exe` 或 PowerShell）。精简版 Docker 镜像（如 `node:24-slim`）中没有该命令：请安装它，参见 [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser)。

在 v9 中，Chrome、Chromium、Firefox 和 Chromedriver 的下载会使用 `HTTPS_PROXY` 和 `HTTP_PROXY`。在 v10 中，只有当项目中安装了 `proxy-agent`，或 Node.js 以 `NODE_USE_ENV_PROXY=1` 运行时才会使用它们。当设置了代理变量但下载会忽略它时，WebdriverIO 会记录一条警告。参见[浏览器和驱动下载的代理](/docs/proxy#proxy-for-browser-and-driver-downloads)。

## 使用 `setGlobalDispatcher` 设置代理 {#proxy-with-setglobaldispatcher}

WebdriverIO v10 使用 `undici` 8。在 v9 中，使用的是 `undici` 6。如果你的配置调用了你自己安装的 `undici` 中的 `setGlobalDispatcher`，请将该包升级到版本 8。WebdriverIO 看不到由 `undici` 6 或早于 7.27 的 `undici` 7 设置的 dispatcher：其请求会绕过该代理，且不会报错。

## Windows 上的 Chrome 配置文件 {#chrome-profile-on-windows}

在 v9 中，当 capabilities 未设置 `--user-data-dir` 时，Windows 上的测试运行器 worker 会在 `outputDir`（或临时文件夹）中为 Chrome 提供名为 `wdio-chrome-<worker id>-<time>` 的配置文件夹。运行结束后该文件夹仍留在磁盘上，而且同一 worker 的两个会话（例如多远程 worker 的各个实例）可能会拿到同一个文件夹。

在 v10 中，WebdriverIO 不再添加配置文件夹。ChromeDriver 会在系统临时文件夹中为每个会话提供独立的临时配置文件，`reloadSession()` 之后也是如此，与 Linux 和 macOS 上的行为一致。如需保留配置文件（例如其中 `Crashpad` 的崩溃转储），请自行设置 `--user-data-dir`。WebdriverIO 绝不会修改或删除它。请为每个会话提供单独的文件夹：配置文件中的 capabilities 只会被启动器读取一次，因此应在每个 worker 中都会运行的 `beforeSession` 中设置该文件夹：

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

这些文件夹在运行结束后会留在磁盘上：不再需要时请将其删除。

在多远程配置中，`capabilities` 为每个实例包含一项：请对每个 `capabilities[name].capabilities` 执行同样的操作。使用 W3C capabilities 时，请使用 `capabilities.alwaysMatch`。

## 多远程全局变量 {#multi-remote-global}

小写的 `multiremotebrowser` 全局变量已从 `@wdio/globals` 以及 `eslint-plugin-wdio` 的全局变量中移除。请使用 `multiRemoteBrowser`。

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

capabilities 中的 `specs` 和 `exclude` 不再被读取。请使用 `wdio:specs` 和 `wdio:exclude`。

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

顶层配置键仍为 `specs` 和 `exclude`。capability 上残留的不带前缀的列表不会为该 capability 选择文件，此时该 capability 会使用顶层的 `specs` 和 `exclude`。

Sauce Labs 选项类型中的 `tunnelIdentifier` 和 `parentTunnel` 别名已被移除。请使用 `tunnelName` 和 `tunnelOwner`。

## `--shard` {#shard}

`--shard` 从 1 开始计数。在 v9 中，`--shard 0/4` 不运行任何 spec 且通过，`--shard 0/1` 会运行所有 spec。现在两者都会失败，并报 `the "shard.current" value has to be an integer between 1 and "shard.total"`。使用从 0 开始的索引的 CI 矩阵必须改为使用 1 到 4。

## TypeScript {#typescript}

`webdriverio` 导出的 `Element`、`MultiRemoteBrowser` 和 `MultiRemoteElement` 类型已被移除。请使用全局的 `WebdriverIO` 命名空间。

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` 现在声明了 `then`，`ChainablePromiseArray` 声明了 `then`、`catch` 和 `finally`。这些链式类型描述的是 `await` 之前的值，不再适用于 await 之后的值：

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

请将 await 之后的值声明为 `WebdriverIO.Element` 或 `WebdriverIO.ElementArray`：

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

两个链式类型现在都满足 `T extends PromiseLike<unknown>`。检查 `PromiseLike` 的条件类型对于 `$()` 和 `$$()` 会走与 v9 不同的分支。例如，`Awaited<ChainablePromiseElement>` 现在是 `WebdriverIO.Element`，`Awaited<ChainablePromiseArray>` 是 `WebdriverIO.ElementArray`。

未 await 的 `$$()` 的属性类型发生了变化。它们在查询完成之前即可立即使用，因此读取时无需 `await` 或 `.then()`：

| 属性 | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | 父级本身，而非 promise（见下文） |
| `foundWith` | 无 | 找到该列表的命令，例如 `$$` 或 `custom$$` |
| `props` | 无 | 该命令的额外参数 |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

对于 `$('form').$$('input')` 这样的链式查询，在列表解析完成之前，`parent` 是链式的 `$('form')`，解析完成后则是已解析的元素。在将 `parent` 作为元素使用之前，请先 await 该列表。

在运行时，`$$()` 列表上的 `filter()`、`filterSeries()` 和 `slice()` 返回的是元素列表，而不是普通数组。结果会保留源列表的 `selector`、`foundWith`、`parent` 和 `props`。在 v9 中，`filter()` 返回的是不带这些属性的普通数组。类型尚未体现这一点：`filter()` 和 `filterSeries()` 声明返回 `Promise<WebdriverIO.Element[]>`，`slice()` 返回 `WebdriverIO.Element[]`，因此在结果上读取这些属性时 TypeScript 会报错。

WebdriverIO 不会为派生列表本身重新运行查询：超出其末尾的索引不会等待更多匹配项，也绝不会返回被过滤掉的元素。其成员仍是源查询的元素，保留原有的 `selector` 和 `index`。如果某个成员变为 stale，WebdriverIO 会从源查询中按该索引重新获取，如果页面已变化，拿到的可能是另一个元素。根据列表属性重新执行列表查询的代码（例如 `parent[foundWith](selector, ...props)`）会得到完整列表，而不是过滤后的列表。

已发布的包将 `typeScriptVersion` 设为 6.0.3，与本仓库编译时使用的 TypeScript 版本一致。

`browser.mock()` 接受 `urlpattern-polyfill` 的 `URLPattern` 以及原生 `URLPattern`（在 Node.js 24 中为全局对象，并由 TypeScript 6 的 `dom` 库提供类型）。

TypeScript 6 弃用了 `"moduleResolution": "node"` 和 `"baseUrl"`，并将 `strict` 设为默认值。`create-wdio` 现在为 ESM 项目生成 `"moduleResolution": "bundler"`，为 CommonJS 项目生成 `"NodeNext"`。如果你在现有项目中升级 TypeScript，请在 `tsconfig.json` 中修改这些选项。

对于 ESM 项目：

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

对于 CommonJS 项目，两个选项都使用 `NodeNext`，与 `create-wdio` 的做法一致：

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6 还将 `types` 的默认值改为 `[]`，因此不再加载所有已安装的 `@types/*` 包。如果你的 `tsconfig.json` 没有 `types` 列表，诸如 Mocha 的 `describe` 和 `it` 之类的全局变量会报 `Cannot find name` 错误。请像 `create-wdio` 那样列出测试所用的类型包。例如使用 Mocha 时：

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` 会将 `compilerOptions.target` 和 `compilerOptions.lib` 写为 `es2024`。对该文件进行类型检查需要 TypeScript 5.7 或更高版本。运行配置和测试的 `tsx` 不做类型检查，因此只有当你自己运行 `tsc` 时，旧版编译器才会有影响。

现有的 `tsconfig.json` 不会被重写。继承其他配置的生成配置会保留父配置的 `target` 和 `lib`。

在 `afterAssertion` 钩子中，`params.result` 的类型现在是 `{ pass, message }`，与匹配器给出的一致。在 v9 中，类型是 `{ result, message }`，但 `params.result.result` 在运行时始终为 `undefined`。请读取 `params.result.pass`：

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

当值与期望值匹配时，`pass` 为 `true`，使用 `.not` 时也是如此。因此使用 `.not` 时，`pass` 为 `false` 表示断言通过。该钩子不会告诉你测试是否使用了 `.not`。

## 命令钩子 {#command-hooks}

元素命令只会运行一次 `beforeCommand` 和 `afterCommand` 钩子，并传入该命令的参数。在 v9 中，它们会运行 2 到 3 次，且第一次调用的 `args` 为 `[]`。在另一个命令内部运行的命令（例如 `getText` 中的 `getElementText`）仍有自己的一对钩子。钩子不会为 `emit` 事件函数运行。统计命令数量或测量命令耗时的钩子对每个命令只会看到一次。

对于元素命令，`beforeCommand` 在 WebdriverIO 等待元素之前运行，因此此时元素可能还不存在。`afterCommand` 在等待和所有重试之后运行，带有最后一次尝试的结果或错误。需要已找到元素的钩子应使用 `afterCommand`。

通过 `overwriteCommand()` 修改的命令，以及在 promise 上的链式查询（`$('a').$('b')`），仍可能多次运行钩子。

## 报告器 {#reporters}

浏览器的 `result` 事件以 `client:afterCommand` 的形式转发给报告器。该负载及 `AfterCommandArgs` 类型不再有 `name` 属性，请改为读取 `command`。自定义命令本来就发送 `command`。

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### 在 Cucumber 中使用自定义报告器 {#custom-reporters-with-cucumber}

在顺序运行中，Cucumber 现在会在每个步骤之后（使用 `scenarioLevelReporter` 时为每个场景之后）发送 `test:end`，因此 `onTestEnd` 的运行方式与 Mocha 和 Jasmine 相同。在 `scenarioLevelReporter` 下，被 Cucumber 重新运行的场景尝试以 `onTestRetry` 结束，不会收到 `onTestEnd`。请在 `onTestEnd` 中完成测试的收尾工作，对于这种尝试则在 `onTestRetry` 中完成。如果报告器因为 Cucumber 之前不发送 `onTestEnd`，而在 `onTestPass` 或 `onTestFail` 以及 `onTestEnd` 中都执行这些工作，现在就会执行 2 次。

在被 Cucumber 重新运行的尝试中，失败的步骤现在调用 `onTestRetry`，而不是 `onTestFail`。WebdriverIO 会在调用 `onSuiteRetry` 之前从 `this.counts` 中移除该尝试。参见[自定义报告器](/docs/customreporter)。

### Allure {#allure}

`@wdio/allure-reporter` 上的 `addEnvironment(name, value)` 已被移除，它本来就没有效果。请在 Allure 报告器选项中通过 [`reportedEnvironmentVars`](/docs/allure-reporter) 设置环境行。

### JSON 报告器 {#json-reporter}

`state.failed` 只统计重试测试的最后一次尝试。在 v9 中，它会统计每次失败的尝试。使用 Mocha `retries`、带 `scenarioLevelReporter` 的 Cucumber `retry` 以及 Vitest `retry` 时，之前的尝试仍保留在 `suites[].tests` 中，带有 `state: 'failed'` 和 `retried: true`：在脚本中统计测试时请跳过它们。使用步骤级别的 Cucumber `retry` 时，之前的尝试不会出现在文件中。使用 Vitest 时，被重试尝试中的钩子，以及其错误即为所属测试失败原因的钩子，不计入 `state.failed`。

### JUnit 报告器 {#junit-reporter}

在多远程运行中，测试用例的 `classname` 和 `capabilities` 属性会标明每个实例及其浏览器，例如 `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`。在 v9 中，这部分为空（`.a_test_case`）。请更新基于这些值的过滤条件。这些测试在 CI 工具中的测试历史会重新开始一次。

### Cucumber JSON 报告器 {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` 已迁入 WebdriverIO 仓库，成为 [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter)。社区包仅适用于 v9：它会安装 `@wdio/reporter` 9 和 `@wdio/logger` 9。

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` 保持不变：WebdriverIO 会为该名称加载 `@wdio/cucumberjs-json-reporter`。请替换步骤文件中的导入：

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

选项保持不变。JSON 文件更严格地遵循 Cucumber JSON 格式。请检查读取这些文件的工具和脚本：

- 场景 `id` 为 `<feature id>;<scenario id>`，位于 `Rule:` 中的场景则为 `<feature id>;<rule id>;<scenario id>`，与 Cucumber JSON 格式一致。此前各部分之间没有分隔符。
- feature `id` 保留 `:` 和 `/` 等字符（只有空格会变为 `-`），与 Cucumber JSON 格式一致。JSON 文件名不变，但超过 200 字节的 feature 部分（例如包含大量非 ASCII 字符）会被截断并以哈希结尾（Linux 允许文件名最长 255 字节），而 `con` 之类的 Windows 设备名会以 `_` 开头。
- feature 和场景的 `keyword` 是文件中的关键字，例如 `Scenario Outline` 或 `Fonctionnalité`，与 Cucumber JSON 格式一致。此前它们总是 `Feature` 和 `Scenario`。
- 场景和步骤带有 `line`。
- 标签为 `{ name, line }`，与 Cucumber JSON 格式一致；场景的标签会获得 feature 文件中的行号。此前它们是带有 `location`、`id` 或 `astNodeId`（每次运行随机生成）的 Cucumber 内部对象，且场景的标签没有行号。
- 钩子是带有 `hidden: true` 且没有 `name` 的步骤。此前钩子的 `name` 为空。
- doc string 参数为 `{ content, line }`。此前它是 doc string 的文本。
- 被 Cucumber 跳过的钩子（在失败的钩子之后，或返回 `'skipped'` 的钩子）状态为 `skipped`，返回 `'pending'` 的钩子状态为 `pending`，与 Cucumber JSON 格式一致。此前它们都是 `passed`。
- 歧义步骤的状态为 `ambiguous`，与 Cucumber JSON 格式一致，其 `error_message` 列出匹配的步骤定义。此前它是没有原因的 `skipped`，或在设置 `cucumberOpts.failAmbiguousDefinitions` 时为 `failed`。
- 未定义步骤的状态为 `undefined`。此前它是 `failed`，或在设置 `cucumberOpts.ignoreUndefinedDefinitions` 时为 `pending`。
- 被 Cucumber 重新运行的场景（`cucumberOpts.retry`）只包含最后一次尝试的步骤。此前它包含所有尝试的步骤。
- 使用 `cucumberOpts.tagsInTitle` 时，feature 和场景名称、id 以及文件名中不带标签。
- 当一个 worker 运行多个 feature 文件（分组 spec）时，报告器会为每个 feature 写一个文件。此前所有场景都写入第一个 feature 的文件。
- 在多远程会话中，元数据来自第一个实例。

以下内容此前缺失或有误：`*` 步骤、`But` 步骤的关键字、来自 WebdriverIO `before` 钩子的附件、以 `text/plain` 附加的对象（现在是 JSON 文本，而不是 `[object Object]`），以及以 `application/json` 附加的 JSON 字符串（保持原样，不会被二次编码）。步骤关键字遵循 feature 文件的 `# language:` 头，其次是 `cucumberOpts.language`（仅当未设置 `cucumberOpts.language` 时才使用报告器的 `language` 选项）。当 `cucumberOpts.scenarioLevelReporter: true` 时，报告器不写入任何文件并记录警告：该格式需要步骤信息。

### 视频报告器 {#video-reporter}

`wdio-video-reporter` 已迁入 WebdriverIO 仓库，成为 [`@wdio/video-reporter`](/docs/video-reporter)。社区包仅适用于 v9：它会安装 `@wdio/reporter` 9 和 `@wdio/logger` 9。

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

社区包会自行安装 ffmpeg，而 `@wdio/video-reporter` 不会：请在每台运行测试的机器上[安装 ffmpeg](/docs/video-reporter#install-ffmpeg)，包括 CI 和 Docker 镜像中，或者设置 `ffmpegPath` 选项或 `FFMPEG_PATH` 环境变量。没有 ffmpeg 时，报告器会记录警告且不生成视频。

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu、Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` 保持不变：WebdriverIO 会为该名称加载 `@wdio/video-reporter`。请将来自 `wdio-video-reporter` 的导入替换为 `@wdio/video-reporter`。选项保持不变，但有以下变化：

- `snapshotCommands` 使用 W3C WebDriver 端点的最后一段。旧的默认值还列出了 JSON Wire Protocol 名称，例如 `buttonup`、`moveto`、`keys` 或 `accept_alert`。这些名称永远不会匹配 v10 的命令。请使用[默认列表](/docs/video-reporter#snapshotcommands)中的名称，例如 `actions`、`value` 或 `accept`。
- 在 WebDriver BiDi 会话中，报告器还会在 `url`、`back`、`forward`、`refresh` 和 `actions` 之后截取一帧。
- 在 WebDriver BiDi 会话中，报告器通过 WebDriver BiDi 截取帧，下一条命令会等待上一条命令的帧完成（在 Chrome 中约 50 到 70 毫秒），以便每一帧都显示其对应命令时的页面。此前在 Chrome 中，在 WebDriver BiDi 导航开始时截图可能会让测试等待 10 秒。
- 在多远程会话中，只有第一个实例的命令会截取帧。此前每个实例的命令都会截取第一个实例的帧。
- `GET` 命令只读取页面，因此不会产生帧，除非使用 `recordAllActions`。此前 `getUrl`、`getSize` 或 `getValue` 会产生帧，因为其端点的最后一段（`url`、`rect`、`value`）在 `snapshotCommands` 中。
- 视频文件名中的日期在所有机器上均为 `YYYY-MM-DD--HH-MM-SS-mmm`。此前它使用机器的区域设置。
- `videoFormat` 接受 `webm`（默认）和 `mp4`。此前 `videoFormat: 'default'` 会生成 mp4 视频；现在它会记录警告并生成 webm 视频。请使用 `videoFormat: 'mp4'`。
- 配合 Allure 报告器时，没有视频的测试不再获得空的视频附件。

### HTML 报告器 {#html-reporter}

`wdio-html-nice-reporter` 已迁入 WebdriverIO 仓库，成为 [`@wdio/html-reporter`](/docs/html-reporter)。旧包仅适用于 v9。

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

报告器名称为 `html`。请修改 `reporters` 中的名称以及导入：

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

选项保持不变。另外还需修改以下内容：

- `ReportEvents` 来自 `@wdio/html-reporter`。仍在使用 `@rpii/wdio-report-events` 的测试可以正常工作，因为两者发送相同的事件。
- 命令行脚本为 `node_modules/@wdio/html-reporter/build/makeReport.js`，原来是 `node_modules/wdio-html-nice-reporter/lib/makeReport.js`。
- 使用 Cucumber 时，报告统计的是场景而不是步骤，并且只统计重试场景的最后一次尝试。
- 当 `makeReport.js` 脚本未生成完整报告时，会以退出码 1 结束，因此 CI 步骤现在可能失败。此前它总是以 0 结束。它现在会使用其文件夹参数，将报告标题作为第三个参数，并且在设置了 `CI` 时不会打开浏览器。
- JSON 文件中不包含凭据。`info` 只保留报告使用的字段，`info.capabilities` 只保留浏览器、平台和设备的名称。套件不再有 `hooksAndTests`，`info.retry` 是 spec 文件的尝试次数。请检查读取这些文件的脚本。

## `$` 是严格的 {#dollar-is-strict}

`$` 现在表示__恰好一个__元素。如果选择器解析到多个元素，命令会抛出 `StrictSelectorError`，而不是静默地使用第一个匹配项：

```js
// v9 — 点击第一个按钮，即使有 12 个
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

这与 [Playwright 定位器](https://playwright.dev/docs/locators#strictness)一致。Cypress 则不同：它的查询可以解析到多个元素，而是 [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) 等操作命令默认拒绝多元素主体。一个悄悄解析到多个元素的选择器几乎总是潜在的 bug：它今天能通过，但一旦有人在页面上加了第二个按钮，它就会与错误的元素交互。

该规则适用于链中的每一步（`$('form').$('input')`），以及 `$` 接受的每一种选择器类型——字符串选择器（包括穿透 shadow DOM 的选择器）、JS 函数、移动端选择器和自定义策略引用。

### 没有变化的部分 {#what-did-not-change}

- `$$` 仍返回零个或多个元素。
- 专用辅助命令 `custom$`、`shadow$` 和 `react$` 不是严格的——它们仍返回第一个匹配项，对应的 `$$` 命令也是如此。
- 没有匹配任何元素的选择器仍返回一个延迟解析的元素，因此 `waitForExist` 和[自动等待](/docs/autowait)的行为与之前相同。
- 传入元素引用，例如 `$(await browser.getActiveElement())`，始终指向单个节点，永远不会被检查。

### 如何审查你的测试套件 {#how-to-audit-your-suite}

这一点没有 codemod：只有你能判断第二个匹配项是 bug 还是有意为之。两种实用的方法：

1. __运行测试套件。__ 每次违规都会抛出错误，附带选择器和匹配数量，通常足以当场修复。
2. __提前检查宽泛的选择器。__ 对于页面对象中每个通用的 `$(...)`，打印它实际匹配了多少个元素：

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` 过于宽泛
   ```

然后要么缩小选择器范围——最好改为面向用户的查询，例如 `$('button=Submit')` 或 `$('aria/Submit')`，参见[选择器](/docs/selectors)——要么明确表示你想要第一个匹配项：

```js
await $('button[type="submit"]').click()
// ……或者，如果你确实想要第一个
await $$('button')[0].click()
```

### 选择退出 {#opting-out}

针对单个查询：

```js
await $('button', { strict: false }).click()
```

针对整个项目，恢复 v9 的行为：

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

元素会记住它是如何被查询的，因此重新获取它时——无论是在 stale 元素引用之后，还是通过 `waitForExist`——都会保持原始调用的严格性。

:::info

在底层，严格的 `$` 发出的是 `findElements` 请求而不是 `findElement`，因为统计匹配数量是执行该规则的唯一方式。两者都只需一次往返，但依赖 `findElement` 命令的自定义服务和 WebDriver mock 能察觉到这一差异。

:::

## 链接文本选择器 {#link-text-selectors}

在 WebDriver BiDi 会话中，`=text` 和 `*=text` 现在只匹配链接，与 WebDriver Classic 一致。在 v9 中，在 BiDi 会话里它们还会匹配其他元素，例如带有该文本的 `<button>`。现在这样的选择器找不到任何元素。对于其他元素，请写明其标签名或使用其可访问名称：

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` 同样可用。参见[选择器](/docs/selectors)。

## `await` 之前的元素列表 {#element-lists-before-await}

从 v10 开始，`$$()` 返回一个 [`ElementArray`](/docs/api/browser/$$)：一个可以 `await` 的真正数组。在 v9 中，未 await 的 `$$()` 是一个 promise。

| `await` 之前的 `$$('li')` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`、`catch`、`finally` | 函数 | 函数，直到列表加载完成 |

在列表加载完成之前，`length` 是一个 promise，而 `[...list]`、`Array.from(list)` 和 `for...of` 会抛出 `Cannot synchronously iterate over an element list that has not resolved yet`。

`custom$$`、`shadow$$` 和 `react$$`，以及多远程浏览器上的 `$$()` 也是如此。未 await 的 `$()` 仍是 promise。

`await` 会得到同一个列表，已加载且不带 `then`。此时 `length` 是数字，`for...of`、`[...list]` 和 `Array.from()` 均可使用。在 `await` 之前，你可以使用 `for await`、索引（`$$('li')[0]`）、`at()`、`slice()` 以及异步迭代方法（`map`、`filter`、`forEach` 等）。这些方法返回 promise：在读取索引之前，请先 `await` `filter()` 的结果。

`$$(selector)` 列表中超出末尾的索引不是 `undefined`，即使在 `await` 之后也是如此。它是一个等待列表达到该索引的元素，就像 `await` 之前的 `$$('li')[5]` 一样：`isExisting()` 返回 `false`，而 `getText()` 之类的命令会抛出 `Index out of bounds`，两者都在 `waitforTimeout` 之后发生。在 v9 中，`(await $$('li'))[5]` 是 `undefined`。因此 `if (list[5])` 总为真，`list.at(5)` 也永远不是 `undefined`。请将索引与不会等待的 `length` 进行比较：

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

在 `await` 之后，负索引以及 `slice()` 或 `filter()` 返回的列表在超出末尾时会得到 `undefined`。在 `await` 之前，使用 0 或更大的整数索引的 `list[i]` 以及 `at()` 会返回 promise，而 promise 总是真值。

只在值为 `Promise` 时才 await，或者不加 `await` 就读取 `length` 的代码不会抛出错误，而是把 promise 当作长度来读取：`list.length > 0` 以及 `for (let i = 0; i < list.length; i++)` 这样的循环会得到 `false`，但 `if (list.length)` 和 `list.length !== 0` 会得到 `true`。请始终 `await` 该值。对已加载的值使用 `await` 会直接得到该值：

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## 旧版命令签名 {#legacy-command-signatures}

v9 仍接受较旧的位置参数形式并给出警告。v10 只接受选项对象。

v10 [codemod](https://github.com/webdriverio/codemod) 会改写以下情况：第三个参数为布尔值的 `addCommand` 和 `overwriteCommand`、`getHTML(true)` 和 `getHTML(false)`，以及过滤条件为字符串或单元素数组的 `getCookies`。包含多个名称的 `getCookies` 调用保持不变，因为一个过滤条件只能匹配一个名称。

请先安装 codemod。WebdriverIO 并不依赖它。

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

对 TypeScript 文件请使用 `--parser=tsx`。

### `addCommand` 和 `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

布尔类型的第三个参数会导致 TypeScript 错误。在运行时会抛出：

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` 和 `instances` 也放在同一个选项对象中。省略第三个参数即可将命令附加到浏览器上。

### `getCookies` {#getcookies}

字符串和字符串数组形式的过滤条件会被拒绝。请传入 [cookie 过滤对象](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter)。一次调用只过滤一个名称；如需其他名称，请再次调用。

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

不带参数的 `getCookies()` 仍返回页面可见的所有 cookie。

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

不带参数的 `getHTML()` 仍包含元素自身的标签。

### `newWindow` {#newwindow}

`windowName` 和 `windowFeatures` 已被移除，它们只适用于 WebDriver Classic。该命令仍接受 `type`：

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

使用 `type: 'tab'` 打开标签页。

在 WebDriver BiDi 会话中，`newWindow()` 返回新的[浏览上下文](/docs/api/browsingContext)，并且不会切换过去。在 v9 中它会切换。因此在 `newWindow()` 之后调用 `browser.closeWindow()` 现在会关闭第一个标签页，而不是新标签页。请在 `newWindow()` 返回的上下文上执行针对新标签页的命令，并在该上下文上调用 `closeWindow()` 来关闭它：

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

在 TypeScript 中，返回类型为 `WebdriverIO.BrowsingContext | { handle, type }`，因为 WebDriver Classic 会话返回的是窗口句柄。在 BiDi 会话中，请收窄类型：`await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`。

浏览器会停留在第一个标签页上。请删除用于切回第一个标签页的 `switchWindow()` 调用：`switchWindow` 在 BiDi 会话中会抛出错误。浏览上下文模型请参见 [`switchToFrame`](#switchtoframe)。

### `startActivity` {#startactivity}

只接受选项对象。`appWaitPackage`、`appWaitActivity` 和 `optionalIntentArguments` 已被移除，它们只适用于已移除的 Appium HTTP 端点。`mobile: startActivity` 不接受这些参数，传入会抛出错误。

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## 已移除的命令 {#removed-commands}

`browser.throttle` 和已弃用的 `touchAction` 命令已被移除。

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | 使用触摸指针的 [Actions API](/docs/api/browser/action)，或移动端命令 [`tap`](/docs/api/mobile/tap) 和 [`swipe`](/docs/api/mobile/swipe) |

使用 Actions API 的触摸手势：

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## 在日期、时间、范围和颜色输入框上使用 `setValue` {#setvalue-on-date-time-range-and-color-inputs}

在类型为 `range`、`date`、`datetime-local`、`month`、`week`、`time` 或 `color` 的输入框上，`setValue` 现在直接设置值，并且只触发 `input` 和 `change` 事件。在 v9 中，它会先清空输入框再键入按键，因此日期格式取决于浏览器的区域设置。

请按输入框的格式传入值。浏览器无法解析的值会抛出 `The browser rejected the value "<value>" for this input, which keeps its previous value.`，在范围输入框上传入空值也会如此：

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

日期使用 `2026-10-04`，时间使用 `14:30`，颜色使用 `#rrggbb`，范围使用数字。在这些输入框上等待按键事件的应用或测试将收不到任何按键事件。

## `uploadFile` {#uploadfile}

`browser.uploadFile()` 已被移除。它会压缩本地文件并将其 POST 到 Selenium 的 `file` 端点，而该端点不属于 WebDriver 或 WebDriver BiDi。请使用 [`element.setFiles()`](/docs/api/element/setFiles) 设置文件输入框。

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` 需要 BiDi 会话。路径由浏览器打开。相对路径会相对于 `process.cwd()` 解析。v10 不包含 Selenium Grid 文件暂存功能。依赖 `uploadFile` 将文件字节推送到节点的套件，需要先把文件放到浏览器可以读取的位置，再调用 `setFiles`。

在 Classic 本地会话中，`element.setValue('/local/path')` 仍会键入本地浏览器已能访问的路径。对于直接调用它的 Grid 用户，原始 Selenium 端点仍以 `browser.file()` 的形式保留。

## `executeAsync` {#executeasync}

`browser.executeAsync` 和 `element.executeAsync` 已被移除。请向 [`execute`](/docs/api/browser/execute) 传入 `async` 函数。函数的返回值（包括返回的 promise）即为命令结果。`script` 超时仍然适用，在 WebDriver BiDi 会话中也是如此：运行时间更长的脚本会以 `script timeout` 错误失败。如果 `script` 超时长于 [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout)（默认 180 秒），请同时增大两者。

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

去掉 WebDriver 的 `done` 回调。原本期望以该回调作为最后一个参数的字符串脚本，必须改为返回 promise。在运行时，`executeAsync` 已不是函数。

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` 不再是公开命令。

在 WebDriver BiDi 会话中，`switchFrame` 和 `switchWindow` 会抛出错误。标签页、窗口和 frame 都是你持有的 `WebdriverIO.BrowsingContext`。`browser.url()` 会导航会话的初始顶层上下文并返回它。`browser.newWindow()` 返回新的上下文，且不会切换过去。`context.frame()` 返回子 frame。`context.parent` 是打开它的 frame。

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` 是文档 URL 字符串。使用 `context.navigate(url)` 导航所持有的上下文。`browser.url()` 的加载元数据为 `context.request`。

在 Classic 会话中，继续使用元素调用 `switchFrame`，或传入 `null` 切换到顶层 frame。在这种会话中，字符串或函数参数会被拒绝。

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

JSON Wire Protocol 的键 `page load` 会被拒绝。请使用 `pageLoad`。

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` 和 `script` 保持不变。

## 多远程实例访问 {#multi-remote-instance-access}

多远程浏览器不再把每个会话存储为单独的属性，多远程元素也是如此。请通过 `getInstance` 和 `select` 访问单个会话。

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

向 `WebdriverIO.MultiRemoteBrowser` 添加 `myChromeBrowser: WebdriverIO.Browser` 的 TypeScript 类型扩充已不再对应任何运行时属性。请删除该扩充并调用 `getInstance`。

在使用测试运行器且保持 `injectGlobals` 开启的情况下，实例名称仍是一个全局变量（`myChromeBrowser.url(...)`）。该全局变量是单个会话，而不是 `browser.myChromeBrowser`。

命令结果仍按 capability 顺序排列：第一项属于 capabilities 对象中的第一个键。

多远程浏览器上的 `browser.$$()` 返回 `WebdriverIO.MultiRemoteElementArray`，而不是普通的 `MultiRemoteElement[]`。它仍是数组，因此 `elements[0]` 这样的索引读取依然可用。

它的 `map`、`filter`、`forEach`、`find`、`findIndex`、`some`、`every` 和 `reduce` 方法是异步的，与 `WebdriverIO.ElementArray` 上一样，即使在 `await` 之后也返回 promise。`custom$$()`、`react$$()` 和 `shadow$$()` 返回的列表也是如此。在 v9 中，这些是普通数组的同步方法：

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`、`react$()`，以及元素上的 `shadow$()`、`nextElement()`、`previousElement()` 和 `parentElement()`，与 `$()` 一样返回单个 `WebdriverIO.MultiRemoteElement`。在 v9 中，它们以普通数组的形式为每个实例返回一个元素。请使用 `getInstance` 读取某个浏览器的元素：

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`、`react$$()`，以及元素上的 `shadow$$()`，与 `$$()` 一样返回单个 `WebdriverIO.MultiRemoteElementArray`。在 v9 中，它们以普通数组的形式为每个实例返回一个列表。现在每一项都对应所有实例。找到元素较少的实例在该索引处没有元素：

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` 的类型为 `Selector`，与 `WebdriverIO.Element['selector']` 一致。在 v9 中它的类型是 `string`，但其值也可能是函数或自定义策略引用。将其作为字符串使用的 TypeScript 代码（例如 `element.selector.includes('…')`）必须先检查类型。

`WDIO_ENABLE_MULTI_REMOTE_SELECT` 和 `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` 已被移除。`select()` 始终可用，`$$()` 始终返回上述元素数组。请删除这两个变量。

## 二进制 mock 响应 {#binary-mock-responses}

`mock.respond()` 和 `mock.respondOnce()` 接受 `Uint8Array` 和 `ArrayBuffer` 负载，在没有全局 `Buffer` 的组件测试中也接受 polyfill 的 `Buffer`。

`mock.getBinaryResponse()` 现在的类型为 `Uint8Array | null`。它在 Node.js 中仍返回 `Buffer`，但在浏览器中返回 `Uint8Array`。如需在 Node.js 中使用 Buffer 特有的方法，请先转换非 null 的结果：

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## 多远程网络 mock {#multi-remote-network-mocks}

多远程浏览器上的 `browser.mock()` 返回 `WebdriverIO.MultiRemoteMock`，而不是 mock 数组。`respond`、`restore` 以及其他 mock 方法会在每个实例上运行。请从单个浏览器的 mock 中读取捕获的请求。请使用全局 `WebdriverIO` 命名空间中的 `WebdriverIO.MultiRemoteMock` 类型。

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

当名称不在 `instances` 中时，`getInstance` 会抛出 `Multi-remote object has no instance named "<name>"`。来自 `browser.select('myFirefoxBrowser', 'myChromeBrowser')` 的 mock 会按该顺序列出这些实例，可能与 `browser.instances` 不同。不要假定 `mocks[0]` 是某个特定的浏览器。

## 跳过后端的 mock 响应 {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` 不会调用后端。在 v9 中，同时按 `statusCode` 或 `responseHeaders` 过滤的 mock 会忽略该过滤条件，仍然响应所有匹配的请求。在 v10 中，`respond()` 和 `respondOnce()` 会抛出错误，因为这些过滤条件只能根据后端响应来判断。

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

如需保留过滤条件，请省略 `fetchResponse`，这样 mock 会获取响应、检查状态码或响应头，然后替换响应体。

## Mock 与 `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` 会还原旧会话的 mock。它们不再响应请求，其 `calls` 会被清空，对它们调用 `respond()`、`abort()` 或 `request()` 会抛出 `This can't be done on restored mock`。在 v9 中，重新加载后 `calls` 仍可读取。请在重新加载之前读取 `calls`，并在重新加载之后重新创建 mock。

## 元素引用 {#element-references}

元素 id 使用 W3C WebDriver 键 `element-6066-11e4-a52e-4f735466cecf` 和 `elementId` 属性。JSON Wire Protocol 字段 `ELEMENT` 不再是元素约定的一部分。

`WebdriverIO.Element` 不再声明 `ELEMENT`。请读取元素实例已提供的 `element.elementId`。

`browser.execute` 以及向页面发送元素的内置脚本（`getHTML`、`isClickable`、`isDisplayed`、`scrollIntoView` 等）只传递 W3C 引用：

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

只包含 `{ ELEMENT: '...' }` 的查找元素响应体不会被视为元素。请包含 W3C 键。如果两个键同时存在，WebdriverIO 使用 W3C id。

Jasmine 通过 `toJSON` 打印链式 `$()` 的结果。该值同样是 W3C 引用：`{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`。

在 WebDriver BiDi 中，返回 `NodeList`（例如来自 `querySelectorAll`）或 `HTMLCollection`（例如 `element.children`）的脚本现在会得到元素引用列表，与 WebDriver Classic 一致。在 v9 中，它得到的是原始 BiDi 值，因此 `browser.execute` 返回的对象不是元素，而返回 `querySelectorAll(...)` 的 `custom$` 或 `custom$$` 策略找不到任何元素。`Array.from(document.querySelectorAll(...))` 之类的变通写法仍然可用，你也可以将其删除：

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## React 选择器 {#react-selectors}

`react$` 和 `react$$` 现在支持 React 16 到 19，适用于以 `createRoot` 或 `ReactDOM.render` 启动的应用。此前，`browser.react$` 和 `browser.react$$` 在 React 18 及更高版本中会失败（`Could not find the root element of your application`），并且在所有版本中，结果都可能来自最近一次更新之前的渲染，因此由状态变化新增的组件会找不到。

在 React 尚未渲染根节点的页面上，这些命令现在会最多等待 5 秒，然后才失败。此前它们会立即失败，因此启动较晚的应用会找不到。

这些命令不再使用 [resq](https://github.com/baruchvlz/resq) 库，WebdriverIO 也不再安装它。选择器规则不变（参见 [React 选择器](/docs/selectors#react-selectors)），但有以下例外：

- 同时传入 `props` 和 `state` 的 `react$` 会查找两者都匹配的组件。此前在同时传入 `state` 时会忽略 `props`。
- `react$$` 对每个 DOM 节点只返回一次。此前在某些浏览器中，高阶组件及其子组件会返回同一个元素两次。
- 包含 fragment 的 fragment 会得到一个扁平的节点列表。此前 `react$` 可能返回一个列表。
- 值为 `null` 的过滤条件可以正常工作。此前会报 `Cannot convert undefined or null to object` 错误。
- 在没有元素作用域的情况下，这些命令会按文档顺序搜索页面上的所有 React 根节点，包括嵌套在其他根节点内的根节点以及 open shadow root 中的根节点。`react$` 返回第一个匹配项。此前它们只搜索第一个根节点（即使 React 尚未渲染或已卸载该根节点），且不搜索 shadow root。在有多个根节点的页面上，`react$$` 现在可能返回更多元素：如果只想搜索一个根节点，请在其容器上调用命令，例如 `$('#root').react$$('MyComponent')`。
- 在嵌套于另一个根节点内的根节点的容器上，这些命令会搜索内层根节点。此前它们搜索的是外层根节点。
- 在 frame 的浏览上下文上以及 frame 中的元素上，这些命令可以正常工作。此前上下文命令会报 `this.executeScript is not a function`，元素命令会报 `Could not find instance of React in given element`。

内部脚本 `webdriverio/scripts/resq` 已被移除。

## 组件测试 {#component-testing}

`@wdio/browser-runner` 从 `@vitest/spy` 5（此前为 3）重新导出 `fn`、`spyOn` 以及 mock 类型。被你的代码以 `new` 调用的 mock 需要 `function` 或 `class` 实现。箭头函数会抛出 `is not a constructor`，而以 `new` 调用 mock 时 `mockReturnValue` 会抛出错误。

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

其他 spy 相关变更请参见 [Vitest 迁移指南](https://vitest.dev/guide/migration)。

## Puppeteer {#puppeteer}

`webdriverio` 接受 `puppeteer-core` `>=24 <26`，包括 Puppeteer 25。`getPuppeteer()` 和 `@wdio/lighthouse-service` 针对该版本线进行了测试。

## ESLint {#eslint}

`eslint-plugin-wdio` 需要 ESLint 10。ESLint 9 已于 2026-08-06 [停止维护](https://eslint.org/version-support/)，不再受支持。使用 TypeScript 时，请使用 `typescript-eslint` 8.56.0 或更高版本。

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` 只导出扁平配置 `flat/recommended`。eslintrc 名称 `plugin:wdio/recommended` 已被移除。

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

安装了 `typescript-eslint` 包时，推荐配置会改用具备类型感知能力的 `wdio/no-floating-promise` 规则，取代 `wdio/await-expect`。仅安装 `@typescript-eslint/eslint-plugin` 是不够的。

```sh
npm install --save-dev typescript typescript-eslint
```

在该模式下，配置会使用 TypeScript project service 解析其匹配的每个文件。请将其限定于 TypeScript 文件，并确保这些文件包含在某个 `tsconfig.json` 中：

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

被匹配但不在 TypeScript 项目中的 JavaScript 文件（例如 `wdio.conf.js`）会报 "was not found by the project service" 错误。如需同时检查 JavaScript 文件，请设置 `"allowJs": true`，将它们添加到 `tsconfig.json` 的 `include` 中，并将匹配模式扩展为 `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`。

## 自定义框架 {#custom-frameworks}

自定义框架适配器上的 `setupExpect` 不再接受匹配器的 `Map`，运行器也不再为匹配器对象添加 `entries` 方法。请使用 `Object.entries(wdioMatchers)` 进行迭代。

## Firefox 配置文件 {#firefox-profile}

`@wdio/firefox-profile-service` 不再将 `legacy` 视为服务选项。该标志只适用于 Firefox 55 及更早版本，请将其删除。残留的 `legacy: true` 会作为名为 `legacy` 的首选项写入配置文件。

## 共享存储服务 {#shared-store-service}

`@wdio/shared-store-service` 的 `get`、`getValue` 和 `getValueFromPool` 会将存储的 `null` 原样返回为 `null`。在 v9 中，它们返回 `undefined`。对于不存在的键，`get` 和 `getValue` 仍返回 `undefined`。如果你用 `set(key, null)` 清除值，请同时检查 `null`。

## WebDriver 协议 {#webdriver-protocol}

每个会话都是 [W3C WebDriver](https://w3c.github.io/webdriver/) 会话。WebdriverIO 不支持 JSON Wire Protocol 或 Mobile JSON Wire Protocol。v9 移除了这些命令。v10 还移除了这些协议使用的响应封装格式，因此仍返回该格式的服务器无法启动会话。

`browser.isW3C` 已被移除，包括此前在 worker 的 `sessionStarted` 消息中转发的该值。向 `attach` 传入 `isW3C` 会被忽略。BiDi 命令集仍保留在客户端上。实际的 BiDi 连接仍取决于 `webSocketUrl`。

### BiDi 上的 `browser.back()` 和 `browser.forward()` {#browserback-and-browserforward-on-bidi}

调用方式仍为 `await browser.back()` 和 `await browser.forward()`。两个命令都不接受参数，也不返回值。

在 BiDi 会话中，这些命令会在顶层浏览上下文上以 `delta` 为 `-1` 或 `1` 调用 `browsingContext.traverseHistory`，然后等待 `pageLoadStrategy` 对应的文档就绪状态。`none` 在遍历命令被接受时即返回。`eager` 等待 `browsingContext.domContentLoaded`。默认的 `normal` 等待 `browsingContext.load`。从往返缓存（back-forward cache）恢复时不会触发这些事件；当已提交文档的 `readyState` 已满足该策略时，命令即返回。等待使用会话的页面加载超时（`timeouts.pageLoad`，未设置时为 300000 毫秒）。Classic 会话仍向 `POST /session/:sessionId/back` 和 `POST /session/:sessionId/forward` 发送请求。

缺少历史记录条目时仍会 reject。在 BiDi 上，错误消息来自 `browsingContext.traverseHistory`，包含 `no such history entry`，而不是 Classic WebDriver 的错误文本。始终未达到预期就绪状态的遍历会以 `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` 或 `browsingContext.load` reject。

### 新会话响应 {#new-session-response}

创建会话（Create Session）必须返回 W3C 响应体。WebdriverIO 读取 `value.sessionId` 和 `value.capabilities`：

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

JSON Wire Protocol 响应体会被拒绝。该响应体将 `sessionId` 和 `status` 与 `value` 并列，并把 capabilities 直接放在 `value` 中：

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

此时会话创建会抛出 `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.`。即使存在 `value.sessionId`，只要缺少 `value.capabilities`，也会抛出同样的错误。

配置中的扁平 capability 对象仍然有效。WebdriverIO 会在发送请求前把 `{ browserName: 'chrome' }` 包装进 `alwaysMatch`。厂商前缀键与 W3C capability 集合之外的键混用时仍会被拒绝。请将厂商设置放在 `sauce:options`、`bstack:options`、`appium:options` 或其他带前缀的键中。

### 命令响应 {#command-responses}

命令结果为 `{ "value": … }`。HTTP 200 且 `value` 中没有 `error` 即为成功。元素缺失为 HTTP 404，且 `value.error` 为 `"no such element"`，这样仍支持延迟元素查找。响应体上的数字 `status` 会被忽略，包括 `status: 0` 和旧的 `status: 7`（"no such element"）代码。请改为发送 W3C 错误对象。

大多数格式正确的 W3C 错误（例如 `session not created`、`timeout`、`script timeout`、`javascript error` 或 `unknown command`）不会被重试。在 v9 中，WebdriverIO 会重新发送这些请求，最多 [`connectionRetryCount`](/docs/configuration#connectionretrycount) 次。该选项仍适用于网络故障、可重试的 HTTP 状态码以及 `unknown error`。如果 Grid 或云服务可能在短时间内拒绝会话，请使用 [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis)。

导出的错误类型 `JSONWPCommandError` 现在更名为 `SessionRequestError`。

### 服务器 {#servers}

WebdriverIO 所对接的驱动在客户端连接上已经使用 W3C 协议：

- 自 Chrome 75 起，ChromeDriver 默认使用 W3C。基于 Chromium 的 Edge 与之一致。当前的 ChromeDriver 仍接受 `goog:chromeOptions.w3c: false`，可将该会话切回旧协议。WebdriverIO 不支持这种切换。
- geckodriver 和 Apple 的 safaridriver 只支持 W3C。省略 `platformName` 或 `browserVersion` 的 Safari 响应仍属于 W3C。
- Selenium 4 和 Grid 4 使用 W3C。Grid 从 4.9 起停止转换 JSON Wire Protocol。
- Appium 2 放弃了 JSON Wire Protocol 和 Mobile JSON Wire Protocol。Appium 3 还移除了残留的参数格式。v10 需要 Appium 3，详见下文。省略 `setWindowRect` 的移动端会话仍属于 W3C；该 capability 表示设备无法调整窗口大小。

以下服务器仍使用 JSON Wire Protocol，不受支持：Selenium 3、PhantomJS、EdgeHTML（`--jwp`），以及直接连接的 WinAppDriver。Appium Windows 驱动作为 W3C 客户端仍受支持。它会将命令转换给 WinAppDriver，包括将 Get Element Property 转换为 attribute 端点。请将 WebdriverIO 指向 Appium，而不是 WinAppDriver 的端口。

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) 无法让这些服务器在 v10 中工作。会话启动仍需要上述 W3C 响应体，命令结果仍会忽略数字 `status`。如果仍需要使用这类服务器，请继续使用 WebdriverIO 9。

`webdriver.remote.sessionid` 不再用于标识 Selenium standalone 会话。Selenium Grid 4 仍通过 `se:cdp` 检测。

`page load` 超时键详见 [`setTimeout`](#settimeout)。元素 id 详见[元素引用](#element-references)。在桌面端，`[name="..."]` 是 CSS 选择器。`name` 定位策略仍保留用于移动端会话。

## Appium {#appium}

WebdriverIO 10 需要 **Appium 3** 以及当前的官方驱动（UiAutomator2、XCUITest、Espresso、Windows、Mac2 等）。Appium 1.x 和 2.x 不受支持。如果无法升级服务器，请继续使用 WebdriverIO 9。

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` 声明了可选的 `appium` peer 依赖 `>=3`，并拒绝启动更旧的服务器。当 Appium 缺失或版本低于 3 时，`create-wdio` 会安装 `appium@^3`。

仍然只提供 Appium 2 的云服务商需要提供 Appium 3 镜像，否则你需要继续使用 WebdriverIO 9。

### 移动端命令不再回退到 HTTP {#mobile-commands-no-longer-fall-back-to-http}

在 v9 中，许多移动端辅助方法会尝试 `browser.execute('mobile: …')`，并在遇到未知方法错误时回退到已移除的 Appium HTTP 端点。在 v10 中，这一回退已被移除：同样的错误会提示你升级到 Appium 3。请优先使用 WebdriverIO 的移动端命令（`browser.lock()`、`browser.shake()` 等），或直接使用 `browser.execute('mobile: …')`。

### 已移除的协议命令 {#removed-protocol-commands}

Appium 3 [移除了许多已弃用的基础驱动端点](https://appium.io/docs/en/latest/guides/migrating-2-to-3/)。WebdriverIO 不再为其中大多数路由提供客户端方法（例如 `appiumLock`、`touchPerform` 以及 Mobile JSON Wire Protocol 映射）。请改用 W3C Actions、对应的移动端命令或驱动的 `mobile:` execute 方法。

### Appium `--allow-insecure` 作用域 {#appium-allow-insecure-scope}

Appium 3 要求 `--allow-insecure` 特性带有驱动或 `*` 作用域前缀，例如 `uiautomator2:adb_shell` 或 `*:adb_shell`。

### 不带前缀的 Appium capabilities 不再选择 Appium 会话 {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

不带 `appium:` 前缀的 `automationName`、`deviceName` 和 `appiumVersion` 不再让 WebdriverIO 跳过浏览器驱动并挂接 Appium 服务。请使用带前缀的 capability，或将其嵌套在 `appium:options` 下：

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` 现在会输出这些带前缀的键，包括 `appium:app`、`appium:platformVersion` 和 `appium:udid`。

### 移动端的 `getValue` 读取元素 property {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` 在所有会话中（包括 Appium 3）都调用 Get Element Property。此前在移动端会话中，它调用的是 Get Element Attribute。

### `stopRecordingScreen` 签名与 `startRecordingScreen` 保持一致 {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` 现在只接受单个 `options` 参数，而不是之前的 4 个参数，与 `driver.startRecordingScreen` 保持一致。请将各个参数移入一个对象中：

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## 多远程命名 {#multi-remote-naming}

拼写为 `multiremote` 或 `Multiremote` 的 API 现在改为驼峰式 `multiRemote` / 帕斯卡式 `MultiRemote`。旧名称没有别名。

| v9 | v10 |
|----|-----|
| `multiremote()`（`webdriverio`） | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| 浏览器以及 `$`、`$$` 结果上的 `isMultiremote` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote`（报告器） | `runner.isMultiRemote` |
| `Launcher#isMultiremote`、`Launcher#isParallelMultiremote`（`@wdio/cli`） | `isMultiRemote`、`isParallelMultiRemote` |
| `Workers.WorkerMessage`、`WorkerInstance`（`@wdio/local-runner`）和 `SpecReporter#getTestLink()` 中的 `isMultiremote` | `isMultiRemote` |
| `browser.multiremoteFetch()`（`@wdio/webdriver-mock-service`） | `browser.multiRemoteFetch()` |

请搜索 `multiremote` 和 `Multiremote`（区分大小写）并替换所有匹配项。Allure 报告现在也使用 `isMultiRemote` 而不是 `isMultiremote` 来标记多远程测试。

## Linux 上的虚拟显示 {#virtual-displays-on-linux}

`@wdio/xvfb` 已被 `@wdio/display-server` 取代。测试运行器不再用 `xvfb-run` 包装每个 worker，而是在任何服务的 `onPrepare` 钩子之前为整个运行启动一个显示服务器。它优先使用 headless 模式的 Weston，并回退到 Xvfb。详情参见[无头模式与显示服务器](/docs/headless-and-display-servers)。

选项已被重命名。旧名称在 v10 中仍可使用，但会记录弃用警告，并将在 v11 中移除。如果同时设置了新旧名称，以新名称为准：

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` 和 `xvfbRetryDelay` 不再生效，也将在 v11 中移除。启动不再重试：如果 Weston 启动失败，测试运行器会尝试 Xvfb；如果两者都无法启动，运行会在没有显示的情况下继续。

如果配置设置了四个被重命名选项中的某一个（旧名称）而未设置其替代项，且未设置 `displayServer`，则会像 v9 一样继续使用 Xvfb。除非关闭了显示服务器，否则还会记录 `Preferring Xvfb, as v9 did, because the config sets v9 display keys`。重命名选项后，添加 `displayServer: 'xvfb'` 可继续使用 Xvfb，不设置则优先使用 Weston。在自动模式下，自定义安装命令会先为 Weston 运行一次；只有当 Weston 仍不可用或启动失败且 Xvfb 仍缺失时，才会再为 Xvfb 运行一次。因此请将 `displayServer` 设为该命令所安装的服务器，以跳过对另一个服务器的尝试。

自动安装不再支持 `yum`（v9 在没有 `dnf` 的主机上会使用它）。v10 只检测 `apt-get`、`dnf`、`zypper`、`pacman`、`apk` 和 `xbps-install`，因此在只有 `yum` 的主机上请自行安装 Xvfb。

在 v9 中，`xvfbAutoInstallCommand` 数组通过 shell 运行，因此 `&&` 或 `VAR=value` 之类的元素可以生效。现在无论使用哪个选项名，数组都不经过 shell 运行，因此如需 shell 语法，请使用字符串。

你可能注意到的其他变化：

- 所有 worker 共享一个显示。在 v9 中，每个 worker 都有自己的显示。Chrome 和 Edge 页面现在可能没有焦点，参见[窗口焦点](/docs/headless-and-display-servers#window-focus)。
- Xvfb 的显示编号不是固定的。请从 `DISPLAY` 读取，而不要假定为 `:99`。
- 只设置了 `WAYLAND_DISPLAY` 的主机现在会被视为已有显示。v9 在这种情况下会在 Xvfb 下运行 worker，因为 `DISPLAY` 未设置。v10 不会启动任何显示服务器，而是在你的合成器上打开浏览器窗口，并在运行期间将 `XDG_SESSION_TYPE`、`GDK_BACKEND` 和 `ELECTRON_OZONE_PLATFORM_HINT` 设为 `wayland`。如需像以前一样在 Xvfb 下运行，请取消设置 `WAYLAND_DISPLAY` 并设置 `displayServer: 'xvfb'`。
- 默认屏幕为 1920x1080。v9 使用 `xvfb-run` 的默认值，在 Debian 和 Ubuntu 上为 1280x1024，在 Fedora、RHEL 和 Arch 上为 640x480。如需保持基线所用的尺寸，请将 `displayServerWidth` 和 `displayServerHeight` 设为该尺寸。
- 浏览器会根据显示服务器设置的 `XDG_SESSION_TYPE` 选择 Wayland 或 X11。在 Weston 下，WebdriverIO 还会为其启动的 Chrome 和 Edge 添加 `--ozone-platform=wayland`，因为 140 之前的 Chrome 和 Edge（135 之前的 Chrome for Testing）会忽略 `XDG_SESSION_TYPE`。Weston 不提供 `DISPLAY`，因此如果你的测试或工具需要 X11，请设置 `displayServer: 'xvfb'`。
- 如果你直接使用了 `@wdio/xvfb` 中的 `XvfbManager` 或 `xvfb` 实例，请改用 `@wdio/display-server` 中的 `DisplayServerManager`。在原来运行 `xvfb.init()` 并用 `xvfb-run` 包装命令，或通过 `ProcessFactory` 启动进程的地方，请启动一个显示，并将其环境变量传给需要它的进程。示例以 1280x1024 使用 Xvfb，与 v9 在 Debian 和 Ubuntu 上的行为一致。在只设置了 `WAYLAND_DISPLAY` 的主机上，请先取消设置它，否则 `startDaemon()` 不会启动任何东西：

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // 当已存在显示时，startDaemon() 也会返回 null
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## 模拟 {#emulation}

`browser.emulate()` 针对当前顶层浏览上下文驱动 WebDriver BiDi 的 emulation 模块。v9 会注入一个预加载脚本，修补 `navigator.geolocation.getCurrentPosition`、`navigator.userAgent`、`window.matchMedia` 和 `navigator.onLine`。这些脚本已被移除。`browser.emulate('clock', …)` 仍会在当前页面以及之后打开的页面中安装假定时器。

对于 BiDi 作用域，不再需要重新加载页面。

```diff
  await browser.emulate('onLine', false)
- // 只有 `navigator.onLine` 改变了；网络流量仍然正常
+ // 浏览上下文处于离线状态，包括 fetch、WebSocket 和 WebTransport
```

- `onLine: false` 会以 `{ type: 'offline' }` 调用 `emulation.setNetworkConditions`。`true` 以及还原该作用域会将其清除。吞吐量和延迟仍由 `browser.throttleNetwork()` 控制。
- `colorScheme` 设置 `prefers-color-scheme` 媒体特性，因此 CSS `@media (prefers-color-scheme)` 会与 `matchMedia` 保持一致。
- `userAgent` 是浏览器级别的 user-agent 覆盖，而不是被修补的 `navigator.userAgent` 属性。
- `geolocation` 使用浏览器的地理定位机制。页面可能仍需要 `browser.setPermissions({ name: 'geolocation' }, 'granted')`。`{ error: 'positionUnavailable' }` 会报告该错误，而不是返回坐标。
- `colorScheme` 和 `media` 共享同一个媒体特性映射。后一次调用会替换整个映射，还原任一作用域都会将其清除。
- `device` 根据设备描述符设置 user agent、视口、触摸、移动端文本布局和 viewport meta。Chrome 和 Edge 不会获得 viewport meta，参见[设备](/docs/emulation#device)。它不会改变 `screen` 或 `orientation`。

新增的作用域有 `media`、`locale`、`timezone`、`touch`、`orientation`、`screen`、`viewportMeta`、`textLayout`、`scripting`、`scrollbar` 和 `forcedColors`。未实现某个命令的浏览器会以自身的错误（`unknown command` 或 `unsupported operation`）拒绝调用。WebdriverIO 不会回退到预加载脚本或 CDP。如果 `device` 在执行中途被拒绝，之前的 user agent、视口、触摸、文本布局和 viewport meta 会被恢复。

`wdio session emulate` 接受相同的作用域。对于立即生效的覆盖，它不再提示你重新加载。`emulate network` 预设和 `emulate cpu` 保持不变，仍仅适用于 Chromium。参见[模拟](/docs/emulation)。

## 后续步骤 {#next-steps}

- 将[迁移技能](#migrate-with-a-coding-agent)复制到项目中，并让代理执行它。
- 编写新的 v10 测试时，请参阅[面向编码代理的 WebdriverIO](/docs/ai-agents)。
- 当测试套件在 Linux 上运行时，请参阅[无头模式与显示服务器](/docs/headless-and-display-servers)。