---
id: capabilities
title: 能力（Capabilities）
description: "定义 capabilities 以选择运行测试的浏览器或移动环境，包括自定义厂商 capabilities 和特殊用例。"
---

Capability 是对远程接口的定义。它帮助 WebdriverIO 了解你希望在哪种浏览器或移动环境中运行测试。在本地开发测试时，capabilities 没那么关键，因为大多数情况下你只在一个远程接口上运行测试；但在 CI/CD 中运行大量集成测试时，它就变得更加重要。

:::info

Capability 对象的格式由 [WebDriver 规范](https://w3c.github.io/webdriver/#capabilities)明确定义。如果用户定义的 capabilities 不符合该规范，WebdriverIO 测试运行器会尽早报错失败。

:::

## 自定义 Capabilities {#custom-capabilities}

虽然固定定义的 capabilities 数量很少，但任何人都可以提供和接受特定于自动化驱动程序或远程接口的自定义 capabilities：

### 浏览器特定的 Capability 扩展 {#browser-specific-capability-extensions}

- `goog:chromeOptions`：[Chromedriver](https://chromedriver.chromium.org/capabilities) 扩展，仅适用于在 Chrome 中测试
- `moz:firefoxOptions`：[Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html) 扩展，仅适用于在 Firefox 中测试
- `ms:edgeOptions`：[EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options)，用于在使用 EdgeDriver 测试 Chromium Edge 时指定环境

### 云服务商 Capability 扩展 {#cloud-vendor-capability-extensions}

- `sauce:options`：[Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`：[BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`：[TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`：[TestMu AI（原 LambdaTest）](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- 以及更多……

### 自动化引擎 Capability 扩展 {#automation-engine-capability-extensions}

- `appium:xxx`：[Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`：[Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- 以及更多……

### 用于管理浏览器驱动选项的 WebdriverIO Capabilities {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO 会为你管理浏览器驱动的安装和运行。WebdriverIO 使用一个自定义 capability，允许你向驱动传递参数。

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

启动 Chromedriver 时传入的特定选项。

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

启动 Geckodriver 时传入的特定选项。例如，`profileRoot` 是 Geckodriver 创建临时 Firefox 配置文件的文件夹。在 GitHub Actions 的 Windows 环境中，WebdriverIO 会将其设置为 `RUNNER_TEMP`；参见 [Windows 运行器上的 Firefox](githubactions#firefox-on-windows-runners)。

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

启动 Edgedriver 时传入的特定选项。

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

启动 Safari 时传入的特定选项。

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

特定浏览器/capability 的并行运行 worker 的最大总数。优先级高于 [maxInstances](configuration/#maxinstances) 和 [maxInstancesPerCapability](configuration/#maxinstancespercapability)。

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

为该浏览器/capability 定义要执行的测试 spec。与[常规 `specs` 配置选项](configuration#specs)相同，但仅针对该浏览器/capability。优先级高于 `specs`。

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

为该浏览器/capability 从测试执行中排除 spec。与[常规 `exclude` 配置选项](configuration#exclude)相同，但仅针对该浏览器/capability。在应用全局 `exclude` 配置选项之后再进行排除。

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

默认情况下，WebdriverIO 会尝试建立 WebDriver Bidi 会话。如果你不希望这样，可以设置此标志来禁用该行为。

对于通过 Appium（UiAutomator2 驱动）运行的 Android 上的 Chrome，WebdriverIO 还会设置 `appium:chromedriverForwardBiDi: true`，以便 Appium 将 WebDriver Bidi 转发给 Chromedriver。这需要 Appium 3.9.0 或更高版本以及 UiAutomator2 8.7.3 或更高版本。当 Appium 浏览器会话的 WebDriver Bidi 服务器无法运行浏览器命令时（例如在较旧版本中），WebdriverIO 会使用 WebDriver Classic 继续会话并记录一条警告。

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

在 WebDriver BiDi 会话中，通过 WebDriver BiDi 而不是 WebDriver Classic 来运行元素命令以及 `getTitle`、`getUrl`、`refresh` 和 `takeScreenshot` 等浏览器命令。这是[在 spec 文件中并行测试](./ParallelTests.md)所必需的。实验性功能：它会改变每个测试中某些命令的行为，例如 `addValue` 和 `clearValue` 会派发合成的 DOM 事件，`click` 会通过 Actions API 发送。参见 [BiDi 元素命令的行为变化](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands)。

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome 和 Edge 137 至 156 版本在每次处理较大的 BiDi 消息（例如截图）后都会变慢（[crbug.com/577213792](https://issues.chromium.org/issues/577213792)）。请使用 Chrome 157 或 Edge 158 及更高版本。

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

下载与此 Electron 版本捆绑的 Chromedriver，而不是来自 Chrome for Testing 的 Chromedriver，用于测试设置为 `goog:chromeOptions.binary` 的 Electron 应用。如果同时设置了 `browserVersion`，当无法下载该 Electron 版本或设置了 `CHROMEDRIVER_CDNURL` 时，WebdriverIO 会改用对应该版本的 Chromedriver。Nightly 版本来自 [electron/nightlies](https://github.com/electron/nightlies/releases)。Electron 服务会根据应用的 Electron 版本自动为你设置此项。

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // BiDi 会话会将应用的窗口替换为 `data:,`
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### 使用 Playwright 的 Chromium {#use-playwrights-chromium}

在安装了 `playwright-core` 并下载了其浏览器（`npx playwright-core install chromium`）之后，将 Chrome 二进制文件指向 Playwright 安装的 Chromium：

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

这仅适用于 WebdriverIO 在本地启动浏览器驱动的情况。

在 Windows 上，WebdriverIO 无法读取此二进制文件的版本，因此如果已安装 Chrome，它会选择与已安装 Chrome 对应的 Chromedriver，否则选择最新的稳定版。将 `browserVersion` 设置为 `npx playwright-core install --dry-run chromium` 输出的版本，例如 `browserVersion: '160.0.8195.19'`，即可获得匹配的 Chromedriver。

#### 通用驱动选项 {#common-driver-options}

虽然所有驱动都提供不同的配置参数，但有一些通用参数是 WebdriverIO 能够理解并用于设置驱动或浏览器的：

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

缓存目录根路径。该目录用于存储在尝试启动会话时下载的所有驱动。

</Option>

##### `binary` {#binary}

<Option type="string">

自定义驱动二进制文件的路径。如果设置了此项，WebdriverIO 将不会尝试下载驱动，而是使用此路径提供的驱动。请确保该驱动与你使用的浏览器兼容。

你可以通过 `CHROMEDRIVER_PATH`、`GECKODRIVER_PATH` 或 `EDGEDRIVER_PATH` 环境变量提供此路径。

</Option>
:::caution

如果设置了驱动 `binary`，WebdriverIO 将不会尝试下载驱动，而是使用此路径提供的驱动。请确保该驱动与你使用的浏览器兼容。

:::

#### 自定义驱动下载主机 {#custom-driver-download-host}

如果你的环境无法访问公共驱动 CDN，例如因为你在企业代理后运行测试，或在内部制品仓库中镜像了驱动，你可以使用以下环境变量将下载指向自定义主机：

- Chrome：`CHROMEDRIVER_CDNURL`，默认为 `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge：`EDGEDRIVER_CDNURL`，默认为 `https://msedgedriver.microsoft.com`

镜像应以与原始 CDN 相同的路径提供驱动压缩包，例如对于 Chrome：

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

这会将驱动解析为 `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`，其中 `<platform>` 是 `linux64`、`linux-arm64`、`mac-x64`、`mac-arm64`、`win32` 或 `win64` 之一，例如 `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`。

:::info 完全离线环境

这些变量仅重定向驱动下载。要让 WebdriverIO 完全不访问公共互联网，还必须满足以下四个条件：

- **本地必须有可用的浏览器。** 如果 WebdriverIO 找不到已安装的 Chrome 或 Firefox，它也会下载浏览器，而该下载不受这些变量影响。请在机器上安装浏览器，或通过 `goog:chromeOptions.binary` / `moz:firefoxOptions.binary` 将 WebdriverIO 指向它。
- **使用完整的版本号。** 如果省略 `browserVersion`，WebdriverIO 会从本地浏览器读取确切版本，无需进行版本查询。如果你设置了它，请使用完整的四段式版本号，例如 `140.0.7339.207`。发布渠道（`stable`）、里程碑版本（`140`）或部分版本号（`140.0.7339`）都需要向无法重定向的 Google 公共端点查询版本。
- **Chromedriver 必须来自 Chrome for Testing。** 对于 Linux ARM64 上早于 `153.0.8001.0` 的 Chrome，以及设置了 `wdio:electronVersion` 但未设置 `browserVersion` 的情况，Chromedriver 会从 Electron 的 GitHub releases 下载，而这些变量不会对其进行重定向。
- **确保镜像中确实有你需要的版本。** 如果无法从你的主机获取驱动——无论是因为该版本未被镜像，还是因为 url 错误或凭据被拒绝——WebdriverIO 都会记录一条警告，然后查找最接近的已知可用版本，这同样会查询公共端点。如果某次运行意外访问了互联网或选择了你未指定的版本，请检查警告中尝试访问的主机。

:::

#### 浏览器特定的驱动选项 {#browser-specific-driver-options}

为了将选项传递给驱动，你可以使用以下自定义 capabilities：

- Chrome 或 Chromium：`wdio:chromedriverOptions`
- Firefox：`wdio:geckodriverOptions`
- Microsoft Egde：`wdio:edgedriverOptions`
- Safari：`wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

ADB 驱动运行的端口。

示例：`9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

命令的基础 URL 路径前缀，例如 `wd/url`。

示例：`/`

</Option>

##### logPath {#logpath}

<Option type="string">

将服务器日志写入文件而不是 stderr，并将日志级别提高到 `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

设置日志级别。可选值为 `ALL`、`DEBUG`、`INFO`、`WARNING`、`SEVERE`、`OFF`。

</Option>

##### verbose {#verbose}

<Option type="boolean">

输出详细日志（等同于 `--log-level=ALL`）

</Option>

##### silent {#silent}

<Option type="boolean">

不输出任何日志（等同于 `--log-level=OFF`）

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

追加日志文件而不是重写。

</Option>

##### replayable {#replayable}

<Option type="boolean">

输出详细日志且不截断长字符串，以便日志可以重放（实验性）。

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

在日志中添加可读的时间戳。

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

显示来自浏览器的日志（覆盖其他日志选项）。

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

自定义 bidi mapper 路径。

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

允许连接到 EdgeDriver 的远程 IP 地址白名单，以逗号分隔。

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

允许连接到 EdgeDriver 的请求来源白名单，以逗号分隔。使用 `*` 允许任何主机来源是危险的！

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

传递给驱动进程的选项。

</Option>
</TabItem>
<TabItem value="firefox">

在官方[驱动包](https://github.com/webdriverio-community/node-geckodriver#options)中查看所有 Geckodriver 选项。

</TabItem>
<TabItem value="msedge">

在官方[驱动包](https://github.com/webdriverio-community/node-edgedriver#options)中查看所有 Edgedriver 选项。

</TabItem>
<TabItem value="safari">

在官方[驱动包](https://github.com/webdriverio-community/node-safaridriver#options)中查看所有 Safaridriver 选项。

</TabItem>
</Tabs>

## 特定用例的特殊 Capabilities {#special-capabilities-for-specific-use-cases}

以下示例列出了为实现某种用例需要应用哪些 capabilities。

### 以无头模式运行浏览器 {#run-browser-headless}

以无头模式运行浏览器是指在没有窗口或 UI 的情况下运行浏览器实例。这主要用于没有显示器的 CI/CD 环境中。要以无头模式运行浏览器，请应用以下 capabilities：

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // 或 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Safari 似乎[不支持](https://discussions.apple.com/thread/251837694)以无头模式运行。

</TabItem>
</Tabs>

### 自动化不同的浏览器渠道 {#automate-different-browser-channels}

如果你想测试尚未作为稳定版发布的浏览器版本，例如 Chrome Canary，可以通过设置 capabilities 并指向要启动的浏览器来实现，例如：

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

在 Chrome 上测试时，WebdriverIO 会根据定义的 `browserVersion` 自动为你下载所需的浏览器版本和驱动，例如：

```ts
{
    browserName: 'chrome', // 或 'chromium'
    browserVersion: '116' // 或 '116.0.5845.96'、'stable'、'dev'、'canary'、'beta' 或 'latest'（与 'canary' 相同）
}
```

如果你想测试手动下载的浏览器，可以通过以下方式提供浏览器的二进制路径：

```ts
{
    browserName: 'chrome',  // 或 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

此外，如果你想使用手动下载的驱动，可以通过以下方式提供驱动的二进制路径：

```ts
{
    browserName: 'chrome', // 或 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

在 Firefox 上测试时，WebdriverIO 会根据定义的 `browserVersion` 自动为你下载所需的浏览器版本和驱动，例如：

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // 或 'latest'
}
```

如果你想测试手动下载的版本，可以通过以下方式提供浏览器的二进制路径：

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

此外，如果你想使用手动下载的驱动，可以通过以下方式提供驱动的二进制路径：

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

在 Microsoft Edge 上测试时，请确保你的机器上已安装所需的浏览器版本。你可以通过以下方式将 WebdriverIO 指向要执行的浏览器：

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

WebdriverIO 会根据定义的 `browserVersion` 自动为你下载所需的驱动版本，例如：

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // 或 '109.0.1467.0'、'stable'、'dev'、'canary'、'beta'
}
```

此外，如果你想使用手动下载的驱动，可以通过以下方式提供驱动的二进制路径：

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

在 Safari 上测试时，请确保你的机器上已安装 [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/)。你可以通过以下方式将 WebdriverIO 指向该版本：

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## 扩展自定义 Capabilities {#extend-custom-capabilities}

如果你想定义自己的一组 capabilities，例如用于存储在该特定 capability 的测试中使用的任意数据，可以通过如下设置来实现：

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // 自定义配置
        }
    }]
}
```

在 capability 命名方面，建议遵循 [W3C 协议](https://w3c.github.io/webdriver/#dfn-extension-capability)，该协议要求使用 `:`（冒号）字符来表示特定于实现的命名空间。在测试中，你可以通过如下方式访问自定义 capability：

```ts
browser.capabilities['custom:caps']
```

为了确保类型安全，你可以通过以下方式扩展 WebdriverIO 的 capability 接口：

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```