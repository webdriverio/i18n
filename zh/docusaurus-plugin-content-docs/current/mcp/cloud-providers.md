---
id: cloud-providers
title: 云服务提供商
description: "在云端设备农场上运行 WebdriverIO MCP 浏览器和移动端会话，包括凭据配置、应用上传、隧道和报告。"
---

WebdriverIO MCP 服务器原生支持在云端设备农场上运行浏览器和移动端自动化会话。无需本地驱动程序、模拟器或仿真器。目前支持五家云服务提供商：

- **BrowserStack** — [Automate](https://www.browserstack.com/automate)（浏览器）和 [App Automate](https://www.browserstack.com/app-automate)（移动应用）
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) 真机云和虚拟浏览器
- **TestMu AI（前身为 LambdaTest）** — [TestMu AI](https://www.testmuai.com) 真机和浏览器云
- **TestingBot** — [TestingBot](https://testingbot.com) 真机云和浏览器网格
- **Digital.ai Testing** — 在您自己的 Digital.ai 云主机上运行浏览器和移动端会话

这五家提供商共享相同的工作流程：设置凭据，可选地上传移动应用，然后使用提供商名称调用 `start_session`。各家的差异（例如隧道支持和报告标签）列在"提供商特定说明"中。对于其他任何 W3C WebDriver 端点，请参阅[外部提供商](#external-provider)。

## 前提条件 {#prerequisites}

在启动 MCP 服务器之前，将您的凭据设置为环境变量：

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| 提供商       | 用户名变量                   | 访问密钥变量              | 获取位置                                                   |
| ------------ | ---------------------------- | ------------------------- | ---------------------------------------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [账户设置](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [用户设置](https://app.saucelabs.com/user-settings)        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [账户设置](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [账户设置](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL`（主机）| `DIGITALAI_ACCESS_KEY`    | 您的 Digital.ai Testing 账户                               |

## 浏览器自动化 {#browser-automation}

通过在 `start_session` 中设置 `provider`，即可在任意云服务提供商上运行浏览器会话：

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

所有提供商都支持以下 `browser` 值：`"chrome"`、`"firefox"`、`"edge"`、`"safari"`。如果省略 `os` / `osVersion`，提供商将使用合理的默认值（浏览器会话通常为最新的 Linux）。

### 操作系统取值 {#operating-system-values}

`os` 和 `osVersion` 会原样传递给提供商，因此请使用该提供商 API 和文档中使用的名称。这些值是提供商原生的，不会在不同提供商之间进行统一：

| 提供商       | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | 使用您的 Digital.ai 云中列出的名称        | `os: "Windows"`, `osVersion: "11"` |

BrowserStack 将 `os` 和 `osVersion` 作为单独的 capability 发送。Sauce Labs、TestMu、TestingBot 和 Digital.ai 则用空格将两者连接为一个平台名称，因此 `macOS` 和 `15` 会变成 `macOS 15`。空的 `osVersion` 会被忽略。

### Sauce Labs 区域 {#sauce-labs-regions}

Sauce Labs 支持多个数据中心区域。在 `start_session` 中设置 `region` 参数：

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

支持的值：`"us-west-1"`、`"eu-central-1"`（默认）、`"apac-southeast-1"`。

## 移动应用自动化 {#mobile-app-automation}

移动端工作流程分为三个步骤，在所有提供商之间完全相同：

### 步骤 1：上传您的应用 {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

每次上传都会返回一个应用引用，供您在 `start_session` 中使用：
- BrowserStack：`bs://abc123...`
- Sauce Labs：`storage:filename=MyApp.ipa`
- TestMu：`lt://abc123...`
- TestingBot：上传返回的 `tb://…` `app_url`，原样使用
- Digital.ai：`cloud:<name>`

您可以选择设置 `customId`，以便在多次上传之间获得稳定的引用：

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

对于 Sauce Labs，请添加 `region` 以匹配您的存储区域（默认为 `"eu-central-1"`）。

### 步骤 2：列出可用应用 {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

所有提供商均支持的可选参数：
- `sortBy`：`"app_name"` 或 `"uploaded_at"`（默认）
- `limit`：最大结果数（默认 20）

BrowserStack 还支持 `organizationWide: true` 以列出组织内的所有上传。Sauce Labs 接受 `region` 参数。

### 步骤 3：启动会话 {#step-3-start-the-session}

使用 `upload_app` 返回的应用引用或 `customId`：

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## 本地隧道 {#local-tunnel}

BrowserStack、Sauce Labs、TestMu 和 TestingBot 支持本地隧道，使云端会话能够访问您机器上的服务器（localhost、预发布环境、内部服务）。Digital.ai 不支持隧道，并且在 `provider: "digitalai"` 或 `provider: "external"` 下 `tunnel` 不起作用。

MCP 服务器使用一个**统一的 `tunnel` 参数**，在各提供商之间的工作方式完全相同：

### 自动管理的隧道（推荐） {#auto-managed-tunnel-recommended}

MCP 服务器会自动启动和停止隧道：

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

在您首次使用 `tunnel: true` 启动会话之前，MCP 服务器会负责下载并启动隧道二进制文件。如果您想手动验证设置，请读取对应提供商的 local-binary 资源：

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

关闭会话时，隧道会自动停止。

### 外部隧道 {#external-tunnel}

如果您已经在单独的进程中运行隧道：

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` 告诉 MCP 服务器隧道已在运行；它会设置相应的 capability 标志，但不会启动或停止任何进程。请将 `tunnelName` 设置为与正在运行的隧道一致。

### 手动设置隧道 {#manual-tunnel-setup}

如果您更喜欢手动运行隧道，请从对应提供商和平台的 MCP 资源中读取设置说明。例如：

```text
// 读取设置说明（从您的 AI 客户端）
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

每个资源都会返回下载 URL、特定平台的命令以及守护进程说明。

## 报告 {#reporting}

为会话添加项目、构建和会话标签，以便在提供商的仪表板中显示。这在 BrowserStack、Sauce Labs、TestMu 和 TestingBot 之间的工作方式完全相同。Digital.ai 使用会话标签（未设置时使用项目标签）作为其测试名称；`build` 不会被发送。

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

会话将显示在提供商仪表板中指定的项目和构建下：
- BrowserStack：[Automate 仪表板](https://automate.browserstack.com)
- Sauce Labs：[测试结果](https://app.saucelabs.com/dashboard/builds)
- TestMu：[Automation 仪表板](https://automation.lambdatest.com)
- TestingBot：[测试结果](https://testingbot.com/members)

## 提供商特定说明 {#provider-specific-notes}

### BrowserStack {#browserstack}

- 浏览器会话：`os` 接受 `"Windows"` 或 `"OS X"`。Windows 版本：`"10"`、`"11"`。macOS 版本：`"Ventura"`、`"Sonoma"`、`"Sequoia"`。
- 应用管理 API：在 `list_apps` 上使用 `organizationWide: true` 可列出团队的所有上传。

### Sauce Labs {#sauce-labs}

- **区域很重要。** 默认区域是 `eu-central-1`。如果您的账户位于其他区域，请在 `start_session`、`list_apps` 和 `upload_app` 上设置相应的 `region`。
- 移动会话支持 `automationName`（`"XCUITest"` 或 `"UiAutomator2"`）；每个平台都有合理的默认值。
- `SAUCE_REGION` 仅会更改 `wdio://saucelabs/local-binary` 返回的启动命令中的区域（默认 `eu-central-1`）。它不会为 `start_session` 设置区域；如需设置，请传入 `region`。
- Sauce Connect 隧道通过 `saucelabs` npm 包自动管理。使用 `tunnel: true` 时无需外部二进制文件。

### TestMu {#testmu}

- 在 `start_session`、`list_apps` 和 `upload_app` 中，提供商名称为 `"testmu"`。
- 浏览器会话连接到 `hub.lambdatest.com`；移动会话连接到 `mobile-hub.lambdatest.com`；这是自动处理的。
- 隧道通过 `@lambdatest/node-tunnel` npm 包自动管理。
- 移动应用管理会通过单独的 API 调用分别获取 Android 和 iOS 应用，然后合并结果。

### TestingBot {#testingbot}

- 在 `start_session`、`list_apps` 和 `upload_app` 中，提供商名称为 `"testingbot"`。
- 浏览器和移动会话都通过 443 端口连接到 `hub.testingbot.com`（自动处理）。
- 凭据使用 `TESTINGBOT_KEY` 和 `TESTINGBOT_SECRET`（而不是像其他提供商那样的用户名/访问密钥组合）。
- 隧道通过 `testingbot-tunnel-launcher` npm 包自动管理（需要 Java 11+）。
- 没有区域参数 — TestingBot 的 hub 是全球性的。
- 支持移动浏览器/模拟器模式：设置 `platform: "android"` 或 `"ios"`，并使用 `browser` 名称（例如 `"chrome"`）代替 `app`。

### Digital.ai {#digitalai}

- **主机。** `DIGITALAI_CLOUD_URL` 是您的云主机。协议前缀、末尾的 `/wd/hub` 以及末尾的斜杠都会被去除，因此 `https://cloud.example.com` 和 `cloud.example.com` 都可以使用。会话通过 443 端口连接到 `https://<host>/wd/hub`。
- **凭据。** 会话将 `DIGITALAI_ACCESS_KEY` 作为访问密钥 capability 发送。`list_apps` 和 `upload_app` 将其作为 Bearer 令牌发送。
- **浏览器会话。** Capability 是扁平结构：`digitalai:accessKey`、`browserName` 和 `digitalai:osName`。`edge` 会作为 `MicrosoftEdge` 发送。`digitalai:osName` 将 `os` 和 `osVersion` 连接起来，因此 `os: "Windows"` 加上 `osVersion: "11"` 会变成 `Windows 11`。`digitalai:testName` 取自 `reporting.session`，若未设置则回退到 `reporting.project`。
- **移动会话。** Digital.ai capability 嵌套在 `digitalai:options` 下（`accessKey`、`testName`、`deviceQuery`）。提供商会设置 `platformName`、`appium:automationName`（iOS 为 `XCUITest`，Android 为 `UiAutomator2`，除非您传入 `automationName`）以及 `appium:newCommandTimeout`（默认 300）。Appium 版本在 Digital.ai 项目中设置，而不是在 `start_session` 中。
- **设备。** 传入 `deviceQuery` 以指定目标设备。如未传入，提供商会根据 `platformVersion` 和 `deviceName` 构建查询，例如 `@os='android' and @version='14' and @name='Pixel 7'`。如果两者都未提供，则不发送查询。默认匹配真机；`deviceQuery: "@emulator='true'"` 会选择模拟器。
- **应用。** 传入来自 `upload_app` 或 `list_apps` 的 `app: "cloud:<name>"`。在移动平台上设置了 `browser` 时，会话以移动浏览器模式运行，无需应用。
- **应用与列表。** `list_apps` 和 `upload_app` 支持 `provider: "digitalai"`。`organizationWide` 和 `region` 不适用。
- **无隧道。** `tunnel` 对 Digital.ai 不起作用。
- **报告。** 关闭时，提供商会在云端将测试标记为 Passed 或 Failed。如果 Digital.ai 返回报告 URL，`start_session` 会将其显示为 `Report: <url>`。
- **关闭。** 会话永远不会自动分离；由 `close_session` 结束会话。

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## External Provider {#external-provider}

`provider: "external"` 可在任意 W3C WebDriver 端点（例如 Selenium Grid 或独立驱动程序）上运行浏览器会话。服务器会连接到该端点并发送您的 `capabilities`。它不会启动、停止任何内容，也不会建立隧道。

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **端点。** 默认为 `http://127.0.0.1:4445/`。每个 `webdriverConfig` 字段都会回退到其各自的默认值：`protocol` 为 `http`，`hostname` 为 `127.0.0.1`，`port` 为 `4445`，`path` 为 `/`。
- **浏览器。** `browser` 默认为 `chrome`，作为 `browserName` 发送。
- **Capabilities。** `capabilities` 会合并覆盖默认值，因此以您的值为准。
- **平台。** 仅支持浏览器。移动端和 Electron 请求会返回错误。
- **关闭。** `close_session` 默认会分离，因此远程会话会继续运行。传入 `detach: false` 可结束该会话。