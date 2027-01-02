---
id: configuration
title: 配置
description: "查阅 WebDriver、独立模式 WebdriverIO 和 WDIO 测试运行器的所有配置选项，包括所有测试运行器钩子。"
---

根据[设置类型](/docs/setuptypes)（例如使用原始协议绑定、将 WebdriverIO 作为独立包使用或使用 WDIO 测试运行器）的不同，可用于控制环境的选项集也不同。

## WebDriver 选项 {#webdriver-options}

使用 [`webdriver`](https://www.npmjs.com/package/webdriver) 协议包时，定义了以下选项：

### protocol {#protocol}

<Option type="String" default="http">

与驱动服务器通信时使用的协议。

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

驱动服务器的主机。

</Option>

### port {#port}

<Option type="Number" default="undefined">

驱动服务器所在的端口。

</Option>

### path {#path}

<Option type="String" default="/">

驱动服务器端点的路径。

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

传递给驱动服务器的查询参数。

</Option>

### user {#user}

<Option type="String" default="undefined">

你的云服务用户名（仅适用于 [Sauce Labs](https://saucelabs.com)、[Browserstack](https://www.browserstack.com)、[TestingBot](https://testingbot.com) 或 [TestMu AI](https://www.testmuai.com/) 账户）。如果设置了该选项，WebdriverIO 会自动为你设置连接选项。如果你不使用云服务提供商，它也可用于对任何其他 WebDriver 后端进行身份验证。

</Option>

### key {#key}

<Option type="String" default="undefined">

你的云服务访问密钥或秘密密钥（仅适用于 [Sauce Labs](https://saucelabs.com)、[Browserstack](https://www.browserstack.com)、[TestingBot](https://testingbot.com) 或 [TestMu AI](https://www.testmuai.com/) 账户）。如果设置了该选项，WebdriverIO 会自动为你设置连接选项。如果你不使用云服务提供商，它也可用于对任何其他 WebDriver 后端进行身份验证。

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

定义你希望在 WebDriver 会话中运行的能力（capabilities）。更多详情请查看 [WebDriver 协议](https://w3c.github.io/webdriver/#capabilities)。

除了基于 WebDriver 的能力之外，你还可以应用浏览器和供应商特定的选项，以便对远程浏览器或设备进行更深入的配置。这些选项记录在相应供应商的文档中，例如：

- `goog:chromeOptions`：适用于 [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`：适用于 [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`：适用于 [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`：适用于 [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`：适用于 [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`：适用于 [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

此外，Sauce Labs 的[自动化测试配置器](https://docs.saucelabs.com/basics/platform-configurator/)是一个很有用的工具，它可以通过点选你所需的能力来帮助你创建此对象。

</Option>
**示例：**

```js
{
    browserName: 'chrome', // 选项：`chrome`、`edge`、`firefox`、`safari`
    browserVersion: '27.0', // 浏览器版本
    platformName: 'Windows 10' // 操作系统平台
}
```

如果你在移动设备上运行 Web 或原生测试，`capabilities` 与 WebDriver 协议有所不同。更多详情请参阅 [Appium 文档](https://appium.io/docs/en/latest/guides/caps/)。

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

日志详细程度级别。

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

用于存储所有测试运行器日志文件（包括报告器日志和 `wdio` 日志）的目录。如果未设置，所有日志都会输出到 `stdout`。由于大多数报告器都设计为将日志输出到 `stdout`，因此建议仅在将报告写入文件更合理的特定报告器（例如 `junit` 报告器）中使用此选项。

在独立模式下运行时，WebdriverIO 生成的唯一日志是 `wdio` 日志。

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

向驱动或 grid 发出的任何 WebDriver 请求的超时时间。

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

向 WebDriver 服务器发出请求的最大重试次数。网络故障、可重试的 HTTP 状态码以及 `unknown error` 会被重试。大多数格式规范的 W3C 错误（例如 `session not created` 或 `timeout`）不会被重试。

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

WebDriver Bidi 命令从浏览器接收响应的超时时间（毫秒）。如果你运行的命令（例如 [`execute`](/docs/api/browser/execute)）确实需要比默认值更长的时间才能完成，请增大此值，否则 WebdriverIO 会在浏览器完成之前放弃等待。

`execute` 还会在会话的 `script` 超时时停止（默认为 30 秒，参见 [`setTimeout`](/docs/api/browser/setTimeout)）。如果 `script` 超时长于 `bidiResponseTimeout`，请同时增大两者。

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

浏览器接受 WebDriver Bidi 连接的超时时间（毫秒）。超时后，会话将继续使用 WebDriver Classic，而仅限 Bidi 的命令（例如 [`mock`](/docs/api/browser/mock)）将会失败。如果浏览器在启动时繁忙（例如在 CI 运行器上同时启动多个浏览器）导致较晚接受连接，请增大此值。同一超时时间也限制了在 Appium 浏览器会话中对 WebDriver Bidi 服务器的检查：当服务器没有响应时，会话将继续使用 WebDriver Classic 并记录一条警告。

此选项适用于 Node.js 中的会话。在浏览器中（例如使用[浏览器运行器](/docs/runner#browser-runner)时），连接会一直等待直到打开或失败。

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

允许你使用自定义的 ` http`/`https`/`http2` [agent](https://www.npmjs.com/package/got#agent) 来发出请求。

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

指定要传入每个 WebDriver 请求的自定义 `headers`。如果你的 Selenium Grid 需要基本身份验证（Basic Authentification），我们建议通过此选项传入 `Authorization` 头来对 WebDriver 请求进行身份验证，例如：

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// 从环境变量中读取用户名和密码
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// 使用冒号分隔符组合用户名和密码
const credentials = `${username}:${password}`;
// 使用 Base64 对凭据进行编码
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

在发出 WebDriver 请求之前拦截 [HTTP 请求选项](https://github.com/sindresorhus/got#options)的函数

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

在 WebDriver 响应到达后拦截 HTTP 响应对象的函数。该函数接收原始响应对象作为第一个参数，相应的 `RequestOptions` 作为第二个参数。

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

是否不要求 SSL 证书有效。

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

是否启用 [Appium 直连功能](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments)。
如果在启用该标志时响应中没有相应的键，则不会执行任何操作。

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

缓存目录根目录的路径。此目录用于存储尝试启动会话时下载的所有驱动。

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

为了更安全地记录日志，使用 `maskingPatterns` 设置的正则表达式可以对日志中的敏感信息进行混淆。
 - 字符串格式为带或不带标志的正则表达式（例如 `/.../i`），多个正则表达式之间用逗号分隔。
 - 有关掩码模式的更多详情，请参阅 [WDIO Logger README 中的 Masking Patterns 部分](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns)。

</Option>
**示例：**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

以下选项（包括上面列出的选项）可以在独立模式下与 WebdriverIO 一起使用：

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

定义你希望用于浏览器自动化的协议。目前仅支持 [`webdriver`](https://www.npmjs.com/package/webdriver)，因为它是 WebdriverIO 使用的主要浏览器自动化技术。

如果你想使用其他自动化技术来自动化浏览器，请将此属性设置为一个路径，该路径解析到一个遵循以下接口的模块：

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * 启动一个自动化会话并返回一个带有相应自动化命令的 WebdriverIO [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)。
     * 请参阅 [webdriver](https://www.npmjs.com/package/webdriver) 包
     * 作为参考实现
     *
     * @param {Capabilities.RemoteConfig} options WebdriverIO 选项
     * @param {Function} hook 允许在客户端从函数中释放之前对其进行修改
     * @param {PropertyDescriptorMap} userPrototype 允许用户添加自定义协议命令
     * @param {Function} customCommandWrapper 允许修改命令的执行
     * @returns 一个与 WebdriverIO 兼容的客户端实例
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * 允许用户附加到现有会话
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * 直接在传入的浏览器对象中更改实例的会话 id
     * 和新会话的浏览器能力
     *
     * @optional
     * @param   {object} instance  从新浏览器会话中获得的对象。
     * @returns {string}           浏览器的新会话 id
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

通过设置基础 URL 来简化 `url` 命令调用。
- 如果你的 `url` 参数以 `/` 开头，则会在前面加上 `baseUrl`（`baseUrl` 中的路径部分除外，如果有的话）。
- 如果你的 `url` 参数不以协议或 `/` 开头（例如 `some/path`），则会直接在前面加上完整的 `baseUrl`。

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

所有 `waitFor*` 命令的默认超时时间。（注意选项名称中的 `f` 是小写的。）此超时时间__仅__影响以 `waitFor*` 开头的命令及其默认等待时间。

要增加_测试_的超时时间，请参阅相应框架的文档。

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

所有 `waitFor*` 命令检查预期状态（例如可见性）是否已改变的默认间隔时间。

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

当给定的选择器解析到多个元素时，使 [`$`](/docs/api/browser/$) 命令抛出 `StrictSelectorError`，而不是静默地使用第一个匹配项。`$$` 不受影响。

你可以通过将 `{ strict: false }` 作为第二个参数传入来对单个查询禁用此行为，例如 `$('button', { strict: false })`。

详情请参阅[选择器](/docs/selectors#strict-mode)指南。

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

使用 [`mock`](/docs/api/browser/mock) 命令时可返回的响应体的最大大小（字节）。使用 `0` 可禁用对被监视负载的数据收集。

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

如果在 Sauce Labs 上运行，你可以选择在不同的数据中心之间运行测试。
可以使用简短的区域标识 `us`（默认，映射到 `us-west-1`）或 `eu`（映射到 `eu-central-1`），也可以直接使用完整的区域名称。

__注意：__ 仅当你提供了与 Sauce Labs 账户关联的 `user` 和 `key` 选项时，此选项才会生效。

</Option>
*（仅适用于虚拟机和/或模拟器，`us-east-4` 和 `asia-south-2` 除外，它们仅托管真实设备）*

## 测试运行器选项 {#testrunner-options}

以下选项（包括上面列出的选项）仅在使用 WDIO 测试运行器运行 WebdriverIO 时定义：

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

定义用于测试执行的 spec。你可以指定一个 glob 模式来一次匹配多个文件，也可以将 glob 或一组路径包装到数组中，使它们在单个工作进程中运行。所有路径都被视为相对于配置文件路径。

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

从测试执行中排除 spec。所有路径都被视为相对于配置文件路径。

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

描述各种测试套件的对象，之后你可以通过 `wdio` CLI 的 `--suite` 选项来指定它们。

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

与上面描述的 `capabilities` 部分相同，不同之处在于可以选择指定一个 [multi-remote](/docs/multiremote) 对象，或者在数组中指定多个 WebDriver 会话以进行并行执行。

你可以应用与[上文](/docs/configuration#capabilities)中定义的相同的供应商和浏览器特定能力。

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

并行运行的工作进程的最大总数。

__注意：__ 当测试在某些外部供应商（例如 Sauce Labs 的机器）上执行时，该值可以高达 `100`。在那里，测试不是在单台机器上运行，而是在多个虚拟机上运行。如果测试要在本地开发机器上运行，请使用更合理的数字，例如 `3`、`4` 或 `5`。本质上，这是同时启动并运行测试的浏览器数量，因此它取决于你机器的内存大小以及机器上运行的其他应用程序数量。

你也可以在能力对象中使用 `wdio:maxInstances` 能力来应用 `maxInstances`。这将限制该特定能力的并行会话数量。

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

每个能力并行运行的工作进程的最大总数。

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

将 WebdriverIO 的全局变量（例如 `browser`、`$` 和 `$$`）注入到全局环境中。
如果设置为 `false`，你应该从 `@wdio/globals` 中导入，例如：

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

注意：WebdriverIO 不处理测试框架特定全局变量的注入。

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

如果你希望测试运行在出现特定数量的测试失败后停止，请使用 `bail`。
（默认值为 `0`，即无论如何都运行所有测试。）**注意：** 在此上下文中，一个测试指的是单个 spec 文件中的所有测试（使用 Mocha 或 Jasmine 时）或一个 feature 文件中的所有步骤（使用 Cucumber 时）。如果你想控制单个测试文件内各测试的 bail 行为，请查看可用的[框架](frameworks)选项。

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

测试运行可花费的最长时间（毫秒）。计时从第一个 spec 文件开始运行的那一刻算起，因此 `onPrepare` 和驱动设置不计入其中。

时间一到，WebdriverIO 将不再启动后续的 spec 文件，结束正在运行的 spec 文件的 WebDriver 会话，停止它们的工作进程，运行 `onComplete` 钩子，并以退出码 `1` 退出。被停止的 spec 文件会被报告为失败，且不会重试。请将其设置为比 CI 任务超时时间少几分钟，这样在 `onComplete` 中生成报告的报告器（例如 Allure 报告器）仍能在 CI 任务被终止之前写入报告。在监视模式下此选项会被忽略。

被停止的工作进程有 5 秒时间完成其钩子和报告器。正在等待浏览器的 spec 文件会在执行下一条命令时失败并报告该失败。未在等待浏览器的 spec 文件（例如在长时间的 `browser.pause()` 期间）会像按下 `Ctrl+C` 一样被中断，其报告器可能尚未为其写入报告。停止运行最多可能需要 15 秒，因此也请为此预留时间。

对于自行运行 spec 文件的框架（例如 `vitest`），WebdriverIO 会在时间到时取消该框架的运行。尚未完成的测试不会被报告为失败，但运行仍会以退出码 `1` 退出。

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI 任务会在 60 分钟后被终止，留出 5 分钟用于生成报告
    globalTimeout: 55 * 60 * 1000,
}
```

你也可以在命令行中传入：`npx wdio run wdio.conf.ts --globalTimeout 3300000`。

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

当整个 spec 文件失败时重试该文件的次数。

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

spec 文件重试之间的延迟（秒）

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

重试的 spec 文件是应立即重试还是推迟到队列末尾。

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

选择日志输出视图。

如果设置为 `false`，来自不同测试文件的日志将实时打印。请注意，并行运行时这可能导致来自不同文件的日志输出混在一起。

如果设置为 `true`，日志输出将按测试 spec 分组，并且仅在该测试 spec 完成后才打印。

默认设置为 `false`，因此日志会实时打印。

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

控制 WebdriverIO 是否在每个测试结束时自动断言所有软断言。设置为 `true` 时，任何累积的软断言都将被自动检查，如果有任何断言失败，测试将失败。设置为 `false` 时，你必须调用 `expect.assertSoftFailures()` 来检查软断言。

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

服务负责接管你不想处理的特定工作。它们几乎不需要任何工作量就能增强你的测试设置。

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

`wdio session` 用于构建元素选择器的选择器提供者。测试运行器不会读取此选项。提供者的候选项排在内置候选项之前。每个条目可以是以下之一：

- 相对于配置文件的文件路径，例如 `'./selectors/e2e.mjs'`；
- 包名，会加载 `<package>/selector-provider`，如果包没有该导出，则加载包的默认导出。像 `'e2e-tools'` 这样的简单名称会首先尝试 `@wdio/e2e-tools-service/selector-provider` 和 `wdio-e2e-tools-service/selector-provider`；
- `[path, options]` 元组，例如 `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`。如果默认导出是函数，则会以这些选项调用它，并返回一个提供者或提供者数组；
- 内联提供者对象，`{ name, attributes?, candidates?, locator? }`。

[`services`](#services) 也会被检查是否有 `<package>/selector-provider` 导出，没有则跳过。

`candidates` 和 `locator` 在页面中运行，因此它们必须是自包含的：不能有对外部变量的闭包，也不能有导入。生成器方法和带有计算名称的方法会在会话打开时被拒绝。`candidates` 函数可以返回一个 promise；耗时超过 2 秒的不会提供任何候选项。

`name:arg` 选择器通过 `custom$` 经由提供者的 `locator` 解析，因此只有带有 `locator` 的提供者才接受这种形式。`candidates` 函数返回的所有其他选择器都必须是恰好匹配一个元素的 CSS；页面会使用 `querySelectorAll` 对其进行检查，因此诸如 `aria/Save` 或 XPath 之类的 WebdriverIO 选择器会被丢弃。请改为通过 `name:arg` 和 `locator` 返回它们。提供者名称在 `snapshots`、`services` 和 `--selector-provider` 之间必须唯一。

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

定义 WDIO 测试运行器使用的测试框架。

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

特定于框架的选项。有关可用选项，请参阅框架适配器文档。更多信息请阅读[框架](frameworks)。使用 Vitest 时，键为 [`vitestOpts`](./VitestFramework.md#configuration)。

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

带有行号的 cucumber feature 列表（当[使用 cucumber 框架](./Frameworks.md#using-cucumber)时）。

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

要使用的报告器列表。报告器可以是一个字符串，也可以是一个形如
`['reporterName', { /* reporter options */}]` 的数组，其中第一个元素是报告器名称的字符串，第二个元素是报告器选项的对象。

</Option>
示例：

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

确定当报告器以异步方式报告日志时（例如日志被流式传输到第三方供应商），报告器检查其是否已同步的间隔时间。

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

确定报告器完成上传所有日志的最长时间，超过此时间测试运行器将抛出错误。

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

启动子进程时指定的 Node 参数。

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

为工作进程启用 CPU 性能分析。性能分析文件将在工作进程退出时自动生成。

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

为工作进程启用堆性能分析。快照将在工作进程退出时自动生成（使用采样堆分析器）。

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

保存 CPU 性能分析文件（`.cpuprofile`）和堆性能分析文件（`.heapprofile`）的目录。

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

支持 glob 的字符串模式列表，用于在使用 `--watch` 标志运行时告诉测试运行器额外监视其他文件，例如应用程序文件。默认情况下，测试运行器已经会监视所有 spec 文件。

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

此选项控制断言如何处理缺失或已更改的快照，包括内联快照。

- `'new'` 添加缺失的快照。与现有快照不匹配时断言失败。
- `'all'` 添加缺失的快照并更新不匹配的快照。
- `'none'` 保持快照不变。快照缺失或不匹配时断言失败。

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

如需有意更新快照，请运行 `wdio run wdio.conf.ts --updateSnapshots all`（或 `-s all`）。传入不带值的 `-s` 会选择 `'all'`。

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

覆盖默认的快照路径。例如，将快照存储在测试文件旁边。

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO 使用 `tsx` 编译 TypeScript 文件。你的 TSConfig 会从当前工作目录自动检测，但你也可以在此处指定自定义路径，或通过设置 TSX_TSCONFIG_PATH 环境变量来指定。

参阅 `tsx` 文档：https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

在 Linux 上，当 `DISPLAY` 和 `WAYLAND_DISPLAY` 均未设置时，为本次运行启动一个虚拟显示。当你以无头模式运行或仅在云服务或远程 grid 上运行时，请设置为 `false`。它只控制是否启动显示服务器：当仅设置了 `WAYLAND_DISPLAY` 时，测试运行器仍会为本次运行将 `XDG_SESSION_TYPE`、`GDK_BACKEND` 和 `ELECTRON_OZONE_PLATFORM_HINT` 设置为 `wayland`。参见[无头模式与显示服务器](/docs/headless-and-display-servers)。

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

要启动哪种显示服务器。`auto` 会尝试 Weston，当 Weston 缺失或启动失败时回退到 Xvfb。`wayland` 和 `xvfb` 只尝试对应的服务器。

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

当没有已安装的显示服务器能够启动时，使用系统包管理器安装缺失的显示服务器。

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

内置安装的运行方式：`root` 仅在以 root 身份运行时安装；`sudo` 在非 root 时使用非交互式的 `sudo -n`，如果未安装 `sudo` 则直接安装。

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

用于替代内置安装的命令，按原样运行且不使用 `sudo`。它仅在 `displayServerAutoInstall: true` 时运行。字符串会在 shell 中运行，数组则不经过 shell 运行。使用 `auto` 时，它首先为 Weston 运行，只有当 Weston 仍不可用或启动失败且 Xvfb 仍然缺失时，才会再次为 Xvfb 运行。将 `displayServer` 设置为该命令所安装的服务器，即可跳过对另一个服务器的尝试。

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

虚拟显示的屏幕宽度（像素）。

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

虚拟显示的屏幕高度（像素）。

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

虚拟显示的色深。仅适用于 Xvfb。

</Option>

## 钩子 {#hooks}

WDIO 测试运行器允许你设置在测试生命周期的特定时间触发的钩子。这允许执行自定义操作（例如在测试失败时截图）。

每个钩子都以生命周期的特定信息作为参数（例如有关测试套件或测试的信息）。有关所有钩子属性的更多信息，请阅读[我们的示例配置](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326)。

**注意：** 某些钩子（`onPrepare`、`onWorkerStart`、`onWorkerEnd` 和 `onComplete`）在不同的进程中执行，因此无法与位于工作进程中的其他钩子共享任何全局数据。

**没有测试报告的错误：** 在 Jasmine 和 Cucumber 中，如果在没有测试或步骤运行时、工作进程结束之前有 promise 被拒绝（例如在最后一个 `afterEach` 钩子或 `after` 钩子中有未 `await` 的命令），运行将会失败，工作进程会将其记录为 `Unhandled promise rejection that no test reports`。工作进程会继续运行，因此报告器仍会写入其报告。如果某个钩子等待该 promise，工作进程会在其最后一次活动的 60 秒后结束，同样会生成报告。在测试开始后、没有测试或步骤运行时抛出的错误（例如在定时器中）会立即结束工作进程，并生成报告。当工作进程以这种方式结束时，尚未运行的钩子（例如 `after` 或 `afterSession`）将不会运行。在测试开始之前（在 `beforeSession` 和 `before` 钩子中，或在会话启动期间），抛出的错误会立即结束工作进程且不生成报告，因为尚未运行任何测试；而被拒绝的 promise 则遵循上述规则。在 Mocha 测试运行期间，Mocha 会自行处理这些错误：它会忽略未处理的拒绝，而在运行之后抛出的错误会结束工作进程。浏览器运行器（`runner: 'browser'`）不使用这些规则。

### onPrepare {#onprepare}

在所有工作进程启动之前执行一次。

参数：

- `config` (`object`)：WebdriverIO 配置对象
- `param` (`object[]`)：能力详情列表

### onWorkerStart {#onworkerstart}

在工作进程生成之前执行，可用于为该工作进程初始化特定服务，以及以异步方式修改运行时环境。

参数：

- `cid` (`string`)：能力 id（例如 0-0）
- `caps` (`object`)：包含将在工作进程中生成的会话的能力
- `specs` (`string[]`)：将在工作进程中运行的 spec
- `args` (`object`)：工作进程初始化后将与主配置合并的对象
- `execArgv` (`string[]`)：传递给工作进程的字符串参数列表

### onWorkerEnd {#onworkerend}

在工作进程退出后立即执行。

参数：

- `cid` (`string`)：能力 id（例如 0-0）
- `exitCode` (`number`)：0 - 成功，1 - 失败。被信号终止的工作进程会改为报告 `128` + 信号编号，例如 `SIGSEGV` 对应 `139`
- `specs` (`string[]`)：将在工作进程中运行的 spec
- `retries` (`number`)：按照[_"按 spec 文件添加重试"_](./Retry.md#add-retries-on-a-per-specfile-basis)中定义所使用的 spec 级重试次数
- `signal` (`string`)：终止工作进程的信号，例如 `SIGSEGV`；如果工作进程自行退出，则为 `null`

### beforeSession {#beforesession}

在初始化 webdriver 会话和测试框架之前执行。它允许你根据能力或 spec 来操作配置。

参数：

- `config` (`object`)：WebdriverIO 配置对象
- `caps` (`object`)：包含将在工作进程中生成的会话的能力
- `specs` (`string[]`)：将在工作进程中运行的 spec

### before {#before}

在测试执行开始之前执行。此时你可以访问所有全局变量，例如 `browser`。这是定义自定义命令的理想位置。

参数：

- `caps` (`object`)：包含将在工作进程中生成的会话的能力
- `specs` (`string[]`)：将在工作进程中运行的 spec
- `browser` (`object`)：已创建的浏览器/设备会话实例

### beforeSuite {#beforesuite}

在测试套件开始之前执行的钩子（仅适用于 Mocha/Jasmine）

参数：

- `suite` (`object`)：套件详情

### beforeHook {#beforehook}

在套件中的某个钩子开始*之前*执行的钩子（例如在 Mocha 中调用 beforeEach 之前运行）

参数：

- `test` (`object`)：测试详情
- `context` (`object`)：测试上下文（在 Cucumber 中表示 World 对象）

### afterHook {#afterhook}

在套件中的某个钩子结束*之后*执行的钩子（例如在 Mocha 中调用 afterEach 之后运行）

参数：

- `test` (`object`)：测试详情
- `context` (`object`)：测试上下文（在 Cucumber 中表示 World 对象）
- `result` (`object`)：钩子结果（包含 `error`、`result`、`duration`、`passed`、`retries` 属性）

### beforeTest {#beforetest}

在测试之前执行的函数（仅适用于 Mocha、Jasmine 和 Vitest）。

参数：

- `test` (`object`)：测试详情
- `context` (`object`)：执行测试时使用的作用域对象

在 Mocha 和 Jasmine 中，在此钩子中抛出 [`SevereServiceError`](./CustomServices.md#service-error-handling) 会使测试失败：测试主体不会运行，但 `afterTest` 仍会带着该错误被调用。

### beforeCommand {#beforecommand}

在 WebdriverIO 命令执行之前运行。对于元素命令，它在 WebdriverIO 等待元素之前运行（参见[自动等待](./AutoWait.md)）。

参数：

- `commandName` (`string`)：命令名称
- `args` (`*`)：命令将接收的参数

### afterCommand {#aftercommand}

在 WebdriverIO 命令执行之后运行。对于元素命令，它在等待元素之后运行。当 WebdriverIO 重试元素命令时（例如遇到过期元素后），该钩子会获得最后一次尝试的结果或错误。

参数：

- `commandName` (`string`)：命令名称
- `args` (`*`)：命令将接收的参数
- `result` (`*`)：命令的结果
- `error` (`Error`)：错误对象（如果有）

### afterTest {#aftertest}

在测试（在 Mocha、Jasmine 和 Vitest 中）结束之后执行的函数。它也会在测试超时之后运行。在 Mocha 中，下一个测试会在此钩子结束后开始（Mocha 最多会再等待一个测试超时时长，参见[超时](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)）。

参数：

- `test` (`object`)：测试详情
- `context` (`object`)：执行测试时使用的作用域对象
- `result.error` (`Error`)：测试失败时的错误对象，否则为 `undefined`
- `result.result` (`Any`)：测试函数的返回对象
- `result.duration` (`Number`)：测试持续时间
- `result.passed` (`Boolean`)：测试通过则为 true，否则为 false
- `result.retries` (`Object`)：有关单个测试重试的信息，按照 [Mocha 和 Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) 以及 [Cucumber](./Retry.md#rerunning-in-cucumber) 中的定义，例如 `{ attempts: 0, limit: 0 }`，参见
- `result` (`object`)：钩子结果（包含 `error`、`result`、`duration`、`passed`、`retries` 属性）

在 Mocha 和 Jasmine 中，在此钩子中抛出 [`SevereServiceError`](./CustomServices.md#service-error-handling) 会使已通过的测试失败，例如当浏览器在测试期间记录了错误时。已经失败的测试会保留其自身的错误，被跳过的测试仍保持跳过状态。所有 `afterTest` 钩子都会在测试被标记为失败之前调用，因此它们收到的 `result.passed` 仍为 `true`。

### afterSuite {#aftersuite}

在测试套件结束之后执行的钩子（仅适用于 Mocha/Jasmine）

参数：

- `suite` (`object`)：套件详情

### after {#after}

在所有测试完成后执行。你仍然可以访问测试中的所有全局变量。

参数：

- `result` (`number`)：0 - 测试通过，1 - 测试失败
- `caps` (`object`)：包含将在工作进程中生成的会话的能力
- `specs` (`string[]`)：将在工作进程中运行的 spec

### afterSession {#aftersession}

在终止 webdriver 会话之后立即执行。

参数：

- `config` (`object`)：WebdriverIO 配置对象
- `caps` (`object`)：包含将在工作进程中生成的会话的能力
- `specs` (`string[]`)：将在工作进程中运行的 spec

### onComplete {#oncomplete}

在所有工作进程关闭且进程即将退出之后执行。在 onComplete 钩子中抛出的错误将导致测试运行失败。

参数：

- `exitCode` (`number`)：0 - 成功，1 - 失败
- `config` (`object`)：WebdriverIO 配置对象
- `caps` (`object`)：包含将在工作进程中生成的会话的能力
- `result` (`object`)：包含测试结果的结果对象

### onReload {#onreload}

在发生刷新时执行。

参数：

- `oldSessionId` (`string`)：旧会话的会话 ID
- `newSessionId` (`string`)：新会话的会话 ID

### beforeFeature {#beforefeature}

在 Cucumber Feature 之前运行。

参数：

- `uri` (`string`)：feature 文件的路径
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17))：Cucumber feature 对象

### afterFeature {#afterfeature}

在 Cucumber Feature 之后运行。

参数：

- `uri` (`string`)：feature 文件的路径
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17))：Cucumber feature 对象

### beforeScenario {#beforescenario}

在 Cucumber Scenario 之前运行。

参数：

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15))：包含 pickle 和测试步骤信息的 world 对象
- `context` (`object`)：Cucumber World 对象

### afterScenario {#afterscenario}

在 Cucumber Scenario 之后运行。

参数：

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15))：包含 pickle 和测试步骤信息的 world 对象
- `result` (`object`)：包含场景结果的结果对象
- `result.passed` (`boolean`)：场景通过则为 true
- `result.error` (`string`)：场景失败时的错误堆栈
- `result.duration` (`number`)：场景持续时间（毫秒）
- `context` (`object`)：Cucumber World 对象

### beforeStep {#beforestep}

在 Cucumber Step 之前运行。

参数：

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49))：Cucumber 步骤对象
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175))：Cucumber 场景对象
- `context` (`object`)：Cucumber World 对象

### afterStep {#afterstep}

在 Cucumber Step 之后运行。

参数：

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49))：Cucumber 步骤对象
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175))：Cucumber 场景对象
- `result`: (`object`)：包含步骤结果的结果对象
- `result.passed` (`boolean`)：场景通过则为 true
- `result.error` (`string`)：场景失败时的错误堆栈
- `result.duration` (`number`)：场景持续时间（毫秒）
- `context` (`object`)：Cucumber World 对象

### beforeAssertion {#beforeassertion}

在 WebdriverIO 断言发生之前执行的钩子。

参数：

- `params`：断言信息
- `params.matcherName` (`string`)：测试调用的匹配器名称（例如 `toHaveTitle`）。对于别名，它是别名的名称（例如 `toBeExisting`，而不是 `toExist`）。
- `params.expectedValue`：传入匹配器的值
- `params.options`：断言选项

### afterAssertion {#afterassertion}

在 WebdriverIO 断言发生之后执行的钩子。

参数：

- `params`：断言信息
- `params.matcherName` (`string`)：测试调用的匹配器名称（例如 `toHaveTitle`）。对于别名，它是别名的名称（例如 `toBeExisting`，而不是 `toExist`）。
- `params.expectedValue`：传入匹配器的值
- `params.options`：断言选项
- `params.result` (`object`)：匹配器的结果，包含 `pass` (`boolean`) 和 `message()`。当值与预期值匹配时，`pass` 为 `true`，使用 `.not` 时也是如此：使用 `.not` 时，当 `pass` 为 `false` 时断言通过。