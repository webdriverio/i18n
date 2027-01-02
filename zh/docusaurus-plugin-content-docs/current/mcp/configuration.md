---
id: configuration
title: 配置
description: "配置 WebdriverIO MCP 服务器，包括会话、浏览器、移动端、云服务提供商、元素检测和 Appium 选项。"
---

本页面记录了 WebdriverIO MCP 服务器的所有配置选项。

## MCP 服务器配置 {#mcp-server-configuration}

MCP 服务器通过配置文件或命令进行配置。

### 基本配置 {#basic-configuration}

编辑你的 MCP 配置文件（例如 `./.mcp.json`）并添加以下内容：

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## 环境变量 {#environment-variables}

服务器从启动它的环境中读取这些变量。

| 变量                    | 默认值        | 描述                                                                                                                                                                                                                                                                                         |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | 未设置        | 设置为 `all` 可在启动时列出所有工具。默认情况下，不适用于当前会话平台的工具以及可选分组中的工具会保持隐藏，直到启动匹配的会话或客户端调用 `enable_tools`。对于会忽略工具列表变更的客户端，请使用 `all`。                                                                                  |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | `start_session` 的默认 `networkLogs`：`none`、`failures` 或 `all`。调用时传入的 `networkLogs` 参数会覆盖此值。无效值会导致服务器启动失败。                                                                                                                                                   |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | 用于存放缓存的 WebdriverIO 文档语料库的目录，供 `query_docs` 和 `wdio://docs/*` 资源使用。                                                                                                                                                                                                   |
| `APPIUM_URL`            | `127.0.0.1`   | 本地 Appium 服务器的主机名，不含协议前缀。                                                                                                                                                                                                                                                   |
| `APPIUM_URL_PORT`       | `4723`        | 本地 Appium 服务器的端口。                                                                                                                                                                                                                                                                   |
| `APPIUM_PATH`           | `/`           | 本地 Appium 服务器的基础路径。                                                                                                                                                                                                                                                               |
| `APPIUM_PROTOCOL`       | `http`        | 本地 Appium 服务器的协议。                                                                                                                                                                                                                                                                   |

`start_session` 上的 `appiumConfig` 会针对该会话覆盖 `APPIUM_*` 的值。

## 会话选项 {#session-options}

所有会话选项都传递给 `start_session` 工具。浏览器和移动端会话使用同一个统一的工具；`platform` 参数决定会话类型。

### 通用选项 {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

要自动化的平台。关于 `"electron"`，请参阅 [Electron 会话选项](#electron-session-options)。

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

会话运行的位置。使用云服务提供商名称来使用远程设备；每个提供商都需要各自的环境变量。对于任何 W3C WebDriver 端点，请使用 `external`。详情请参阅[云服务提供商](./cloud-providers)。

</Option>
## 浏览器会话选项 {#browser-session-options}

适用于 `platform: "browser"` 会话的选项。

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

要启动的浏览器。

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

浏览器版本。仅适用于云服务提供商（默认：latest）。

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

云服务提供商浏览器会话的操作系统。取值为提供商原生格式，并原样传递；请参阅[操作系统取值](./cloud-providers#operating-system-values)。

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

以无头模式运行浏览器（无可见窗口）。设置为 `false` 可以看到浏览器。

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **范围：** `400` - `3840`

浏览器窗口的初始宽度（像素）。

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **范围：** `400` - `2160`

浏览器窗口的初始高度（像素）。

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

启动浏览器后立即导航到的 URL。比先调用 `start_session` 再单独调用 `navigate` 更高效。

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

连接到现有的 Chrome 实例，而不是启动新实例。在 `launch_chrome` 之后使用，通过 CDP 进行连接。

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Chrome 远程调试连接配置。仅在 `attach: true` 时生效。

</Option>
## 移动端会话选项 {#mobile-session-options}

适用于 `platform: "ios"` 或 `platform: "android"` 会话的选项。

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

设备、模拟器或仿真器的名称。

**示例：**
-   iOS 模拟器：`"iPhone 16"`、`"iPad Air (5th generation)"`
-   Android 仿真器：`"Pixel 7"`、`"Nexus 5X"`
-   真机：系统中显示的设备名称

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

设备/模拟器/仿真器的操作系统版本（例如 iOS 的 `"18.0"`，Android 的 `"14"`）。

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

自动化驱动。iOS 默认为 `XCUITest`，Android 默认为 `UiAutomator2`。

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

设备唯一标识符。iOS 真机必需（40 个字符的标识符）。

**查找 UDID：**
-   **iOS：** 连接设备，打开 Finder，点击设备 → 序列号（点击以显示 UDID）
-   **Android：** 在终端中运行 `adb devices`

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

要安装并启动的应用程序文件路径。

**支持的格式：**
-   iOS 模拟器：`.app` 目录
-   iOS 真机：`.ipa` 文件
-   Android：`.apk` 文件

必须提供 `appPath`，或设置 `noReset: true` 以连接到已在运行的应用。

</Option>
### `app` {#app}

<Option type="string" required="No">

云服务提供商的应用 URL（BrowserStack 为 `bs://...`，Sauce Labs 为 `storage:filename=`，TestMu 为 `lt://...`，TestingBot 为 app_url，Digital.ai 为 `cloud:<name>`）或 `customId`。在云端移动会话中用于替代 `appPath`。

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

应用启动时要等待的 Activity。如果未指定，则使用应用的主/启动 Activity。

**示例：** `"com.example.app.MainActivity"`

</Option>
### 会话状态选项 {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

在会话之间保留应用状态。当为 `true` 时：
-   保留应用数据（登录状态、偏好设置等）
-   会话将**分离**而不是关闭（保持应用运行）
-   可以在不提供 `appPath` 的情况下使用，以连接到已在运行的应用

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

在会话开始前完全重置应用：
-   iOS：卸载并重新安装应用
-   Android：清除应用数据和缓存

设置 `fullReset: false` 并配合 `noReset: true` 可完全保留应用状态。

</Option>
### 会话超时 {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Appium 在结束会话前等待新命令的时长（秒）。对于较长的调试会话，可以增大此值。

</Option>
### 自动处理 {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

在安装/启动时自动授予应用权限（相机、麦克风、位置等）。

:::note 仅限 Android
此选项主要影响 Android。由于系统限制，iOS 权限需要以其他方式处理。
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

在自动化过程中自动接受系统提示（对话框）（如"允许通知？"等）。

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

拒绝系统提示而不是接受。当为 `true` 时，优先于 `autoAcceptAlerts`。

</Option>
### Appium 服务器连接 {#appium-server-connection}

使用 `appiumConfig` 按会话覆盖 Appium 服务器连接：

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Appium 服务器连接。默认使用 `APPIUM_*` 环境变量，未设置时为 `{ host: "127.0.0.1", port: 4723, path: "/" }`。

</Option>
## Electron 会话选项 {#electron-session-options}

适用于 `platform: "electron"` 会话的选项。Electron 仅在本地运行（`provider: "local"`），其生命周期由服务器管理：Electron 会话无法被连接（attach），`close_session` 也无法分离它们。

通过 `electronRootDir`，或通过包含 `wdio:electronServiceOptions`（带有 `appBinaryPath` 或 `appEntryPoint`）的 `capabilities` 来指定会话的目标应用。

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

用于查找 Electron Builder 或 Forge 配置的项目根目录。除非 `capabilities` 中设置了带有 `appBinaryPath` 或 `appEntryPoint` 的 `wdio:electronServiceOptions`，否则为必需。

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

`trigger_electron_deeplink` 使用的 URI scheme，不含冒号（例如 `myapp`）。以小写形式存储。

</Option>
## 云服务提供商选项 {#cloud-provider-options}

### 凭据 {#credentials}

每个云服务提供商都需要各自的环境变量：

| 提供商       | 用户名变量                   | 访问密钥变量              |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL`（主机） | `DIGITALAI_ACCESS_KEY`    |

请在启动 MCP 服务器之前设置这些变量。

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Sauce Labs 数据中心区域。其他提供商会忽略此选项。

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

为云服务提供商会话启用本地隧道路由（用于访问 localhost、预发布环境、内部服务）。只有 BrowserStack、Sauce Labs、TestMu 和 TestingBot 会启动隧道；Digital.ai 不支持隧道，因此该标志对其无效。

-   `true` — 在会话开始前自动启动隧道，并在关闭时停止
-   `"external"` — 隧道已在外部运行；仅设置提供商对应的标志

在使用 `true` 之前，请阅读提供商的 local-binary 资源（`wdio://browserstack/local-binary`、`wdio://saucelabs/local-binary`、`wdio://testmu/local-binary` 或 `wdio://testingbot/local-binary`），以获取针对你的操作系统和架构的设置说明。

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

隧道标识名称。当 `tunnel: "external"` 时必需，用于匹配正在运行的隧道。当 `tunnel: true` 时，如果未提供，将自动生成唯一名称。

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

在提供商仪表板中可见的云服务提供商会话标签。在 BrowserStack、Sauce Labs、TestMu 和 TestingBot 上的行为完全一致。Digital.ai 使用 session 标签（未设置时使用 project 标签）作为测试名称；不会发送 `build`。

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

启用追踪录制。当会话关闭，或被之后的 `start_session` 替换时，服务器会在工作目录下的 `.trace/` 中写入一个与 Playwright 兼容的 zip 文件，命名为 `<timestamp>-<id8>.zip`。`<timestamp>` 为 ISO 时间，其中 `:` 和 `.` 被替换为 `-`，`<id8>` 为会话 ID 的前八个字符。请参阅[查看追踪](#viewing-traces)。

</Option>
## 元素检测选项 {#element-detection-options}

适用于 `get_elements` 工具的选项。

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

仅返回当前视口中可见的元素。设置为 `true` 可减少长页面上的结果数量。

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

在结果中包含容器/布局元素：

**Android 容器：** `ViewGroup`、`FrameLayout`、`LinearLayout`、`RelativeLayout`、`ConstraintLayout`、`ScrollView`、`RecyclerView`

**iOS 容器：** `View`、`StackView`、`CollectionView`、`ScrollView`、`TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

在响应中包含元素的边界框坐标（x、y、width、height）。

</Option>
### 分页 {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

返回元素的最大数量。

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

返回结果前要跳过的元素数量。

**示例：** 获取第 21–40 个元素：
```text
Get elements with limit 20 and offset 20
```

</Option>
## 无障碍树选项 {#accessibility-tree-options}

适用于 `get_accessibility_tree` 工具的选项，该工具仅在 Electron 会话中列出。浏览器使用 `snapshot`。

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

返回节点的最大数量。

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

分页时要跳过的节点数量。

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

筛选特定的无障碍角色。

**常用角色：** `button`、`link`、`textbox`、`checkbox`、`radio`、`heading`、`img`、`listitem`

**示例：** 仅获取按钮和链接：
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## 截图 {#screenshot}

`get_screenshot` 工具不接受任何参数。截图会被自动处理：

| 优化项       | 值       | 描述                                          |
| ------------ | -------- | --------------------------------------------- |
| 最大尺寸     | 2000px   | 大于 2000px 的图像会被缩小                    |
| 最大文件大小 | 1MB      | 图像会被压缩以保持在 1MB 以下                 |
| 格式         | PNG/JPEG | 使用最大压缩的 PNG；如需控制大小则使用 JPEG   |

## 查看追踪 {#viewing-traces}

`wdio-show-trace` 是 `@wdio/mcp` 包提供的一个可执行命令。它会在本地端口上提供一个追踪 zip 文件，并在 [player.vibium.dev](https://player.vibium.dev) 的追踪查看器中打开。

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

不指定路径时，它会按修改时间打开 `./.trace` 中最新的 `.zip`。按 Ctrl+C 停止服务器。

## 会话行为 {#session-behavior}

### 会话类型 {#session-types}

| 类型       | 描述              | 自动分离                                   |
| ---------- | ----------------- | ------------------------------------------ |
| `browser`  | 浏览器会话        | 否                                         |
| `electron` | Electron 应用会话 | 否                                         |
| `ios`      | iOS 应用会话      | 是（如果 `noReset: true` 或未提供 `appPath`） |
| `android`  | Android 应用会话  | 是（如果 `noReset: true` 或未提供 `appPath`） |

### 命名会话 {#named-sessions}

服务器可以同时运行多个会话。每个会话都有一个会话 ID，也可以拥有一个名称。

-   在 `start_session` 或 `attach_session` 中为会话指定 `name`。名称在所有活动会话中必须唯一。
-   `onExisting: "close"`（默认）会替换当前活动会话。`onExisting: "keep"` 会保留现有会话继续运行。当已存在默认会话时，保留的会话不会成为默认会话，因此需要通过名称来指定它。
-   向任意工具传递 `session`（名称或会话 ID）即可指定目标会话。未传递时，工具作用于默认会话。
-   指定目标的调用结果，或在存在多个活动会话时的任何调用结果，都会以 `[session: <name> (<id8>)]` 开头。未命名的会话显示为 `[session: <id8>]`。
-   不适用于某会话平台的工具会针对该会话返回错误。
-   名称仅在服务器进程运行期间有效。

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### 分离与关闭 {#detach-vs-close}

| 操作     | `detach: false`（关闭）   | `detach: true`（分离）                   |
| -------- | ------------------------- | ---------------------------------------- |
| 浏览器   | 完全关闭浏览器            | 保持浏览器运行，断开 WebDriver 连接      |
| 移动应用 | 终止应用                  | 保持应用以当前状态运行                   |
| 使用场景 | 为下一个会话提供干净环境  | 保留状态，便于手动检查                   |

## 性能考量 {#performance-considerations}

### 浏览器自动化 {#browser-automation}

-   **无头模式**速度更快，但不渲染可视元素
-   **较小的窗口尺寸**可减少截图捕获时间
-   **元素检测**通过单次脚本执行进行了优化
-   **截图优化**将图像保持在 1MB 以下，以便高效处理

### 移动端自动化 {#mobile-automation}

-   **XML 页面源码解析**仅使用 2 次 HTTP 调用（传统元素查询则需要 600 多次）
-   **Accessibility ID 选择器**最快且最可靠
-   **XPath 选择器**最慢；仅作为最后手段使用
-   **分页**（`limit` 和 `offset`）可减少元素较多的屏幕的 token 用量

### Token 用量建议 {#token-usage-tips}

| 设置                       | 影响                                     |
| -------------------------- | ---------------------------------------- |
| `inViewportOnly: true`     | 过滤屏幕外元素，减小响应体积             |
| `includeContainers: false` | 排除布局元素（ViewGroup 等）             |
| `includeBounds: false`     | 省略 x/y/width/height 数据               |
| `limit` 配合分页           | 分批处理元素，而不是一次性全部处理       |

## Appium 服务器设置 {#appium-server-setup}

在使用移动端自动化之前，请确保 Appium 已正确配置。

### 基本设置 {#basic-setup}

```sh
# Install Appium globally
npm install -g appium

# Install drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Start the server
appium
```

### 自定义服务器配置 {#custom-server-configuration}

```sh
# Start with custom host and port
appium --address 0.0.0.0 --port 4724

# Start with logging
appium --log-level debug

# Start with specific base path
appium --base-path /wd/hub
```

### 验证安装 {#verify-installation}

```sh
# Check installed drivers
appium driver list --installed

# Check Appium version
appium --version

# Test connection
curl http://localhost:4723/status
```

## 配置故障排除 {#troubleshooting-configuration}

### MCP 服务器无法启动 {#mcp-server-not-starting}

1. 确认已安装 npm/npx：`npm --version`
2. 尝试手动运行：`npx @wdio/mcp`
3. 检查你所用工具（harness）的日志中是否有错误

### Appium 连接问题 {#appium-connection-issues}

1. 确认 Appium 正在运行：`curl http://localhost:4723/status`
2. 检查 `start_session` 中的 `appiumConfig` 是否与 Appium 服务器设置一致
3. 确保防火墙允许 Appium 端口上的连接

### 会话无法启动 {#session-wont-start}

1. **浏览器：** 确保已安装目标浏览器
2. **iOS：** 确认 Xcode 和模拟器可用
3. **Android：** 检查 `ANDROID_HOME` 以及仿真器是否正在运行
4. 查看 Appium 服务器日志以获取详细的错误信息

### 会话超时 {#session-timeouts}

如果会话在调试期间超时：
1. 启动会话时增大 `newCommandTimeout`
2. 使用 `noReset: true` 在会话之间保留状态
3. 关闭时使用 `detach: true` 以保持应用运行