---
id: tools
title: 工具
description: "查阅 WebdriverIO MCP 服务器提供的工具，涵盖会话、导航、页面快照、元素交互、Electron、模拟、截图、手势和应用生命周期。"
---

WebdriverIO MCP 服务器提供 42 个按功能组织的工具。客户端能看到哪些工具取决于当前活动的会话以及你启用的分组，因此在依赖某个工具出现在列表中之前，请先阅读[工具可见性](#tool-visibility)。每个章节都会说明适用于其工具的平台或分组限制。

除 `start_session`、`attach_session`、`launch_chrome`、`list_apps`、`upload_app`、`query_docs` 和 `enable_tools` 之外，每个工具都接受一个可选的 `session` 参数。它通过会话启动时使用的 `name` 或会话 ID 来指定一个活动会话，省略时则使用默认会话。当你传入 `session`，或当有多个会话处于活动状态时，结果会以类似 `[session: admin (1a2b3c4d)]` 的一行开头，便于你分辨是哪个会话作出的响应。无会话工具不接受 `session`，因为它们要么创建会话，要么根本不使用会话。

## 工具可见性 {#tool-visibility}

每次模型请求都会发送所有工具定义，因此服务器会隐藏暂时无法使用的工具。决定列出哪些工具的因素有三个。

**平台。** 有些工具仅适用于特定平台。只有在匹配平台的会话处于活动状态时，它们才会被列出。没有活动会话时，适用浏览器工具集。受平台限制的工具如下：

| 平台      | 工具                                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

其他所有工具在所有平台上都会列出。`get_elements` 不会在浏览器会话中列出，因此请改为读取 `wdio://session/current/elements` 资源。调用不适用于当前活动会话的工具会返回错误，而不会执行。

**分组。** 代理很少需要的工具会被隐藏，直到通过 `enable_tools` 启用其所在分组。分组中的工具仍需匹配当前平台才会出现。

| 分组        | 工具                                                    | 涵盖内容                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | 模拟网络请求或 Electron API                                                  |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | 读取、设置和删除 cookie                                                            |
| `device`     | `emulate_device`, `set_geolocation`                      | 模拟手机或平板，伪造位置                                            |
| `extensions` | `open_web_extension`                                     | 安装并打开浏览器扩展                                                    |
| `attach`     | `launch_chrome`, `attach_session`                        | 启动启用远程调试的 Chrome，附加到正在运行的 WebDriver 或 Appium 会话    |
| `elements`   | `get_elements`                                           | 带边界信息的原始元素列表                                                            |
| `cloud-apps` | `list_apps`, `upload_app`                                | 在 BrowserStack、Sauce Labs、TestMu、TestingBot 和 Digital.ai 上上传和列出移动应用 |

**一次性全部列出。** 有些客户端会忽略工具列表变更通知。对于这类客户端，请在服务器环境中设置 `WDIO_MCP_TOOLS=all`。这样所有工具从一开始就会被列出，上述平台和分组规则不再隐藏任何工具。在此模式下，`enable_tools` 根本不会被注册，因此服务器提供 41 个工具而不是 42 个。调用不适用于当前活动会话的工具仍会返回错误。

### `enable_tools` {#enable_tools}

将一个或多个分组的工具添加到列表中。已启用的分组在服务器进程的剩余生命周期内保持启用状态，并且在支持工具列表变更的客户端中会立即出现。只读且无会话。

| 参数 | 类型                                                                                              | 必填 | 描述                                            |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | array of `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | 要启用的分组。至少传入一个。                   |

结果会列出新增的工具。如果所请求分组中的工具都不适用于当前会话，则会给出相应说明，例如在浏览器会话中启用 `elements` 时。

```js
// 为浏览器会话启用 mocks 和 cookies
enable_tools({ groups: ["mocks", "cookies"] })
```

## 会话管理 {#session-management}

### `start_session` {#start_session}

启动浏览器、Electron 应用或移动应用会话。默认情况下会先关闭当前活动会话。使用 `onExisting: "keep"` 时，新会话会与已有的活动会话并行运行，你可以通过 `session` 参数按 `name` 指定它。浏览器默认以 1280×800 无头模式运行；传入 `navigationUrl` 可立即打开页面。

| 参数              | 类型                                                                                                   | 必填     | 默认值          | 描述                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | 此会话的名称，在活动会话中必须唯一。在其他工具中通过 `session: <name>` 指定它                                                         |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` 替换当前活动会话。`keep` 让新会话与现有会话并行运行，且不会将其设为默认会话                                |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | 会话平台                                                                                                                                             |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | 会话提供方。云提供方从环境变量中读取凭据。`external` 连接到通过 `webdriverConfig` 设置的 W3C WebDriver 端点           |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | 仅浏览器 | —                | 要启动的浏览器                                                                                                                                            |
| `browserVersion`       | string                                                                                                 | —            | —                | 云提供方上的浏览器版本；`electron` 会话中的 Electron 版本                                                                                                                       |
| `os`                   | string                                                                                                 | —            | —                | 操作系统（仅云提供方）。使用提供方原生值；参见[云提供方](./cloud-providers#operating-system-values)                                   |
| `osVersion`            | string                                                                                                 | —            | —                | 操作系统版本（仅云提供方）。使用提供方原生值；参见[云提供方](./cloud-providers#operating-system-values)                                         |
| `headless`             | boolean                                                                                                | —            | `true`           | 以无头模式运行浏览器                                                                                                                                       |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | 浏览器窗口宽度（400–3840）                                                                                                                              |
| `windowHeight`         | number                                                                                                 | —            | `800`            | 浏览器窗口高度（400–2160）                                                                                                                             |
| `navigationUrl`        | string                                                                                                 | —            | —                | 启动后打开的 URL                                                                                                                                   |
| `electronRootDir`      | string                                                                                                 | 视情况  | —                | Electron 应用的项目根目录，用于查找 Electron Builder 或 Forge 配置。Electron 会话需要此参数或 `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint`                                                                       |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | 不含冒号的 URI scheme，例如 `"myapp"`。运行 `trigger_electron_deeplink` 前必须设置。以小写形式存储                                   |
| `deviceName`           | string                                                                                                 | 仅移动端  | —                | 设备、模拟器或仿真器名称                                                                                                                           |
| `deviceQuery`          | string                                                                                                 | —            | —                | Digital.ai 移动设备查询                                                                                                                                |
| `platformVersion`      | string                                                                                                 | —            | —                | 移动操作系统版本（例如 `"17.0"`、`"14"`）                                                                                                                    |
| `appPath`              | string                                                                                                 | —            | —                | 要安装的本地 `.app`、`.apk` 或 `.ipa`                                                                                                                    |
| `app`                  | string                                                                                                 | —            | —                | 来自 `upload_app` 的云端应用 URL：`bs://…`（BrowserStack）、`storage:filename=…`（Sauce Labs）、`lt://…`（TestMu）、`tb://…`（TestingBot）或 `cloud:<name>`（Digital.ai） |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | 自动化驱动（仅移动端）                                                                                                                              |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | 自动授予应用权限（仅移动端）                                                                                                                     |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | 自动接受弹窗（仅移动端）                                                                                                                             |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | 自动关闭弹窗（仅移动端）                                                                                                                            |
| `appWaitActivity`      | string                                                                                                 | —            | —                | 启动时要等待的 Android activity                                                                                                                       |
| `udid`                 | string                                                                                                 | —            | —                | iOS 真机 UDID                                                                                                                                         |
| `noReset`              | boolean                                                                                                | —            | —                | 在会话之间保留应用数据                                                                                                                           |
| `fullReset`            | boolean                                                                                                | —            | —                | 在会话开始前和结束后卸载应用                                                                                                                   |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Appium 命令超时（秒）                                                                                                                             |
| `attach`               | boolean                                                                                                | —            | `false`          | 使用 `attachConfig` 通过 CDP 附加到正在运行的 Chrome。需先运行 `launch_chrome`                                                                         |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | CDP 连接。缺失的键使用这些默认值                                                                                    |
| `webdriverConfig`      | object                                                                                                 | 仅 `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | 用于 `provider: "external"` 的 W3C WebDriver 端点。缺失的键使用这些默认值                       |
| `appiumConfig`         | object                                                                                                 | —            | —                | 本地 Appium 服务器：`{ host, port, path, protocol }`                                                                                                        |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | 云提供方。`true` 启动隧道，`"external"` 使用已在运行的隧道                                                                       |
| `tunnelName`           | string                                                                                                 | —            | —                | 隧道标识名称                                                                                                                                       |
| `reporting`            | object                                                                                                 | —            | —                | 云提供方报告标签：`{ project, build, session }`                                                                                              |
| `trace`                | boolean                                                                                                | —            | `false`          | 在 `close_session` 时将兼容 Playwright 的 trace zip 保存到 `.trace/`                                                                                       |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | 本地 Chromium 性能日志捕获。若设置了 `WDIO_MCP_NETWORK_LOGS`，则默认值取自该变量                                                             |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Sauce Labs 数据中心区域                                                                                                                                |
| `capabilities`         | object                                                                                                 | —            | —                | 要合并的额外原始 capabilities，例如 `"wdio:electronServiceOptions"`                                                                                   |

```js
// 本地 Chrome 浏览器
start_session({ platform: "browser", browser: "chrome" })

// 与当前活动会话并行运行的命名浏览器会话
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// 启用 WebDriver BiDi 的浏览器会话，mocks、emulate_device 和 open_web_extension 需要它
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// Electron 应用，带有供 trigger_electron_deeplink 使用的 deeplink scheme
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// iOS 模拟器
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// TestMu 浏览器
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// TestingBot 浏览器
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// 使用隧道的云提供方
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// 附加到现有 Chrome（在 launch_chrome 之后；必须启用 attach 分组）
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

通过 ID 附加到现有的远程 WebDriver 或 Appium 会话，而不创建新会话。除非传入 `onExisting: "keep"`，否则它会关闭当前活动会话。如果只提供 `name` 而没有 `sessionId`，它会查找以该名称注册的已有活动会话。名称的作用域仅限于当前服务器进程。默认情况下，外部管理的会话在关闭时会被分离而不是终止。无会话，且在执行 `enable_tools({ groups: ["attach"] })` 之前处于隐藏状态。无法附加 Electron 会话。

| 参数       | 类型                                                                                           | 必填 | 默认值   | 描述                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | 现有远程 WebDriver 或 Appium 会话 ID。除非仅按 `name` 查找活动会话，否则必填                                   |
| `name`          | string                                                                                         | —        | —         | 用于注册会话的名称；省略 `sessionId` 时，则为要查找的活动会话名称                                    |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` 替换当前活动会话。`keep` 让附加的会话与现有会话并行运行                                           |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | 托管现有会话的提供方。自定义 W3C WebDriver 端点请使用 `"external"`                                                 |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | 与 `sessionId` 一起使用时 | —    | 现有会话的平台                                                                                                             |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | 用于本地命令注册的浏览器（仅浏览器平台）                                                                              |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | 用于本地命令注册的 Appium 自动化驱动（仅移动端）                                                                        |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | W3C WebDriver 端点，配合 `provider: "external"` 使用                                                    |
| `appiumConfig`  | object                                                                                         | —        | —         | Appium 服务器连接（仅本地提供方）：`{ host, port, path, protocol }`                                                            |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Sauce Labs 区域，配合 `provider: "saucelabs"` 使用                                                                                       |
| `trace`         | boolean                                                                                        | —        | `false`   | 为后续命令录制 trace，在 `close_session` 时保存到 `.trace/`                                                               |
| `capabilities`  | object                                                                                         | —        | —         | 用于在本地注册正确的浏览器或 Appium 命令集的 capabilities。它们不会发送到远程端点                |

```js
// 附加到已在本地 Appium 服务器上运行的会话
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// 查找以某名称注册的已有活动会话
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

关闭或分离当前会话。

| 参数 | 类型    | 必填 | 默认值 | 描述                                                    |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | 断开连接而不终止会话（在 Appium 上保留应用状态） |

以 `noReset: true` 启动的会话默认会自动分离。

---

### `launch_chrome` {#launch_chrome}

准备一个启用远程调试的 Chrome 实例，以便 `start_session({ attach: true })` 可以连接。无会话，且在执行 `enable_tools({ groups: ["attach"] })` 之前处于隐藏状态。有两种模式：

- `newInstance`（默认）：使用独立的配置文件目录，在现有 Chrome 旁边打开一个新的 Chrome；你当前的会话不受影响。
- `freshSession`：使用空配置文件启动 Chrome（无 cookie、无登录状态）。使用 `copyProfileFiles: true` 可带上 cookie 和登录状态。

| 参数          | 类型                              | 必填 | 默认值         | 描述                                                      |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | 远程调试端口                                            |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | 启动模式                                                      |
| `copyProfileFiles` | boolean                           | —        | `false`         | 将 Chrome Default 配置文件（cookie、登录状态）复制到调试会话中 |

此工具成功后，调用 `start_session({ platform: "browser", browser: "chrome", attach: true })`。

## 导航与标签页 {#navigation--tabs}

### `navigate` {#navigate}

在当前标签页中加载 URL 并等待页面 load 事件。会重置页面状态（DOM、JS 运行时）。**仅限浏览器。**

| 参数 | 类型   | 必填 | 描述        |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | 要导航到的 URL |

---

### `get_tabs` {#get_tabs}

列出所有浏览器标签页，包括句柄、标题、URL 以及哪个是活动标签页。在 `switch_tab` 之前使用以查找目标句柄。**仅限浏览器。**

无参数。

---

### `switch_tab` {#switch_tab}

通过窗口句柄或从 0 开始的索引聚焦某个浏览器标签页。后续所有工具调用都作用于新的活动标签页。**仅限浏览器。**

| 参数 | 类型   | 必填 | 描述                |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | 要切换到的窗口句柄 |
| `index`   | number | —        | 从 0 开始的标签页索引（≥ 0）    |

提供 `handle` 或 `index` 之一。可从 `get_tabs` 或 `wdio://session/current/tabs` 获取句柄。

---

### `switch_frame` {#switch_frame}

通过 CSS/XPath 选择器将 WebDriver frame 上下文切换到 iframe 中；省略选择器则切回顶层。此更改会持续生效；在切换回来之前，所有后续的 `click_element`、`set_value`、`get_elements` 调用都在切换后的 frame 中执行。最多等待 iframe 5 秒。**仅限浏览器。**

| 参数  | 类型   | 必填 | 描述                                                                            |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | iframe 元素的 CSS/XPath 选择器。省略则切回顶层 frame。 |

```js
// 切换到 iframe 中
switch_frame({ selector: "#my-iframe" })

// 与 iframe 内的元素交互
click_element({ selector: "button.submit" })

// 切回顶层
switch_frame()
```

## 元素交互 {#element-interaction}

### `click_element` {#click_element}

点击一个元素。在网页上，结果会列出发生的变化：带有 ref 的新元素，或新页面。在应用中则不会，因此需要获取快照来查看新屏幕。连续的多个步骤应放在一次 `perform_actions` 调用中。

| 参数  | 类型   | 必填 | 默认值 | 描述                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | 来自 `snapshot` 的 ref（例如 `e12`），或 CSS、XPath、`button=Exact text` 或 `a*=Partial text` 选择器  |

---

### `set_value` {#set_value}

替换 input 或 textarea 的文本。在网页上，结果会列出发生的变化。在应用中则不会，因此需要获取快照来查看新屏幕。要填写多个字段，或先填写再点击，请使用一次 `perform_actions` 调用。

| 参数  | 类型   | 必填 | 默认值 | 描述                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | 来自 `snapshot` 的 ref（例如 `e12`），或 CSS、XPath、`button=Exact text` 或 `a*=Partial text` 选择器  |
| `value`    | string | ✓        | —       | 要输入到元素中的文本                                                                         |

---

### `select_option` {#select_option}

按文本选择 `<select>` 的某个选项。结果会列出页面上发生的变化。**仅限浏览器。**

| 参数  | 类型   | 必填 | 描述                                                       |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | 来自 `snapshot` 的 ref（例如 `e12`），或 `<select>` 的选择器 |
| `value`    | string | ✓        | 要选择的选项文本                                             |

---

### `press_key` {#press_key}

在获得焦点的元素中按下某个键或组合键，例如 `Enter`、`Tab`、`Escape` 或 `Control+a`。结果会列出页面上发生的变化。**仅限浏览器。**

| 参数 | 类型    | 必填 | 默认值 | 描述                                                  |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | 键或组合键                                           |
| `times`   | number  | —        | —       | 按下的次数，例如用于移动滑块（1–100）      |

---

### `perform_actions` {#perform_actions}

在一次调用中于页面或应用屏幕上执行多个操作，例如填写表单然后提交。在网页上，它会返回每个步骤造成的变化。请将一个序列的所有步骤放在一次调用中，而不是每个步骤发送一次工具调用。

`actions` 中的每个条目都指定以下 `action` 值之一：`click`、`fill`、`select`、`check`、`uncheck` 或 `press`。`value` 对于 `fill` 是文本，对于 `select` 是选项，对于 `press` 是按键。`times` 仅适用于 `press`。

执行会在以下情况停止：遇到第一个失败时；某个步骤加载了新页面时；或在紧随某个改变了页面的 click、select、check 或 uncheck 之后的按键操作之前。请使用新结果中的 ref 继续。当前会话不支持的步骤会在任何步骤运行之前被拒绝。

| 参数           | 类型     | 必填 | 默认值 | 描述                                                                 |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | 按顺序执行的步骤。至少一个                                         |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | ref（例如 `e12`）或选择器。`press` 不使用                           |
| `actions[].value`   | string   | —        | —       | `fill` 的文本、`select` 的选项、`press` 的按键                      |
| `actions[].times`   | number   | —        | —       | 仅 `press`：重复次数（1–100）                                          |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

按指定像素数滚动页面。**仅限浏览器。** 移动端请使用 `swipe`。

| 参数   | 类型             | 必填 | 默认值 | 描述      |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | 滚动方向 |
| `pixels`    | number           | —        | `500`   | 滚动的像素数 |

## 元素分析 {#element-analysis}

### `snapshot` {#snapshot}

以带 ref 的无障碍树形式返回页面或应用屏幕，例如 `button "Save" [ref=e3]`。这是读取页面的主要方式：获取快照，然后将 `e12` 这样的 ref 传给 `click_element`、`set_value`、`select_option` 或 `perform_actions`。最新结果中的 ref 在页面发生变化之前一直有效。

默认情况下，快照只列出可交互元素并省略纯文本。传入 `full: true` 可包含文本。传入 `find` 只返回页面中包含该文本的部分及其 ref。传入 `viewport: true` 可将快照限制为屏幕上可见的内容。`find` 不能与 `viewport` 组合使用。快照上限为 12,000 个字符，因此对于大型页面，请使用 `find` 或 `scope` 缩小范围。

| 参数  | 类型    | 必填 | 默认值 | 描述                                                                    |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | 要查找的文本。仅返回页面中匹配的部分及其 ref       |
| `full`     | boolean | —        | `false` | 包含文本，而不仅仅是可交互元素                                    |
| `scope`    | string  | —        | —       | 仅返回此 ref 或选择器之下的部分                                       |
| `viewport` | boolean | —        | `false` | 仅返回屏幕上可见的内容（不能与 `find` 同时使用）                              |

```js
// 读取页面，然后对结果中的 ref 执行操作
snapshot()
click_element({ selector: "e12" })

// 查找页面中提到某个词的部分
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

返回当前页面上的可交互元素，并附带可直接使用的选择器。如需持续感知页面，优先使用 `wdio://session/current/elements` 资源；需要筛选或分页时再使用此工具。

**平台：** 仅在 `ios`、`android` 和 `electron` 会话中列出，不会在浏览器会话中列出。**分组：** `elements`，因此需先通过 `enable_tools({ groups: ["elements"] })` 启用。

| 参数           | 类型    | 必填 | 默认值 | 描述                                 |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | 仅返回视口内可见的元素       |
| `includeContainers` | boolean | —        | `false` | 包含容器元素（div、section） |
| `includeBounds`     | boolean | —        | `false` | 包含边界框坐标            |
| `limit`             | number  | —        | `0`     | 返回的最大元素数（0 = 不限）      |
| `offset`            | number  | —        | `0`     | 跳过的元素数（分页）               |

---

### `get_accessibility_tree` {#get_accessibility_tree}

返回包含角色、名称和选择器的无障碍树。支持筛选和分页。**在 Electron 会话中列出：** [工具可见性](#tool-visibility)中的平台限制规定它仅在 `electron` 会话中列出。它适用于任何 Web 上下文，因此在 `WDIO_MCP_TOOLS=all` 下也能在浏览器会话中运行；它不支持原生 iOS 和 Android。

| 参数 | 类型     | 必填 | 默认值 | 描述                                                |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | 返回的最大节点数（0 = 不限）                        |
| `offset`  | number   | —        | `0`     | 跳过的节点数（分页）                                 |
| `roles`   | string[] | —        | —       | 按 ARIA 角色筛选，例如 `["button", "link", "heading"]` |

## 截图 {#screenshots}

### `get_screenshot` {#get_screenshot}

对当前页面或屏幕截图。返回 base64 编码的图像，会自动调整大小并压缩，以保持在模型上下文限制内（最大 1 MB，最大 2000px）。

无参数。在发现元素时，优先使用 `wdio://session/current/elements` 而不是截图；它更快且消耗的 token 少得多。截图用于视觉验证或调试布局。

## Cookie 管理 {#cookie-management}

Cookie 工具在执行 `enable_tools({ groups: ["cookies"] })` 之前处于隐藏状态。

### `get_cookies` {#get_cookies}

返回当前会话的所有 cookie，或按名称返回单个 cookie。**仅限浏览器。**

| 参数 | 类型   | 必填 | 描述                              |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | Cookie 名称。省略则返回所有 cookie。 |

---

### `set_cookie` {#set_cookie}

设置浏览器 cookie。浏览器必须已位于目标域名上——无法跨域设置 cookie。可用于注入会话令牌或功能开关，而无需走登录流程。**仅限浏览器。**

| 参数  | 类型                          | 必填 | 描述                                |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | Cookie 名称                                |
| `value`    | string                        | ✓        | Cookie 值                               |
| `domain`   | string                        | —        | Cookie 域名（默认为当前域名） |
| `path`     | string                        | —        | Cookie 路径（默认为 `/`）              |
| `expiry`   | number                        | —        | 以 Unix 时间戳（秒）表示的过期时间         |
| `httpOnly` | boolean                       | —        | HttpOnly 标志                              |
| `secure`   | boolean                       | —        | Secure 标志                                |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | SameSite 属性                         |

---

### `delete_cookies` {#delete_cookies}

删除所有 cookie 或按名称删除特定 cookie。**仅限浏览器。**

| 参数 | 类型   | 必填 | 描述                                        |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | 要删除的 cookie 名称。省略则删除所有 cookie。 |

## 触摸手势（移动端） {#touch-gestures-mobile}

### `tap_element` {#tap_element}

对匹配的元素调用 `element.tap()`，或在屏幕绝对坐标处点按。当 iOS 上的 `click_element` 被忽略时使用；tap 是 iOS 响应的原生手势。**仅限移动端。**

| 参数  | 类型   | 必填 | 描述                                  |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | 元素选择器                             |
| `x`        | number | —        | 屏幕点按的 X 坐标（无选择器时） |
| `y`        | number | —        | 屏幕点按的 Y 坐标（无选择器时） |

提供 `selector` 或 `x`/`y` 坐标之一。

---

### `swipe` {#swipe}

执行全屏滑动手势。方向指内容移动的方向（例如 `"up"` 会让列表向上滚动）。用于滚动到可见范围之外。要移动特定元素，请使用 `drag_and_drop`。**仅限移动端。** 浏览器请使用 `scroll`。

| 参数   | 类型                                  | 必填 | 默认值        | 描述                       |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | 滑动方向                   |
| `duration`  | number                                | —        | `500`          | 滑动持续时间（毫秒，100–5000）     |
| `percent`   | number                                | —        | `0.5` / `0.95` | 滑动占屏幕的比例（0–1） |

---

### `drag_and_drop` {#drag_and_drop}

将元素拖动到另一个元素或坐标处。**仅限移动端。**

| 参数        | 类型   | 必填 | 默认值 | 描述                            |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | 要拖动的源元素                 |
| `targetSelector` | string | —        | —       | 要放置到的目标元素            |
| `x`              | number | —        | —       | 目标 X 偏移（无 targetSelector 时） |
| `y`              | number | —        | —       | 目标 Y 偏移（无 targetSelector 时） |
| `duration`       | number | —        | —       | 拖动持续时间（毫秒，100–5000）           |

## 上下文切换（移动端） {#context-switching-mobile}

### `get_contexts` {#get_contexts}

返回可用的自动化上下文以及当前活动的上下文。在 `switch_context` 之前使用，以发现 `NATIVE_APP` 和 `WEBVIEW_*` 目标。**仅限移动端。**

无参数。

---

### `switch_context` {#switch_context}

在混合移动应用中于原生和 webview 自动化上下文之间切换。在嵌入的 webview 中使用 CSS/XPath 选择器之前必须执行此操作。**仅限移动端。**

| 参数 | 类型   | 必填 | 描述                                                    |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | 上下文名称，例如 `"NATIVE_APP"`、`"WEBVIEW_com.example.app"` |

可从 `get_contexts` 或 `wdio://session/current/contexts` 获取可用的上下文名称。

```js
// 1. 查看可用的上下文
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. 切换到 webview 以使用 CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. 使用 CSS 选择器与 webview 元素交互
click_element({ selector: "#login-button" })

// 4. 切回原生上下文以操作原生 UI
switch_context({ context: "NATIVE_APP" })
```

## 设备控制（移动端） {#device-control-mobile}

### `rotate_device` {#rotate_device}

将设备旋转为竖屏或横屏，并等待系统完成旋转。用于测试依赖屏幕方向的布局。**仅限移动端。**

| 参数     | 类型                        | 必填 | 描述        |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | 目标方向 |

---

### `hide_keyboard` {#hide_keyboard}

收起软键盘。在输入文本后，如果键盘遮挡了接下来需要操作的元素，请调用此工具。如果键盘已隐藏，则不执行任何操作。**仅限移动端。**

无参数。

---

### `set_geolocation` {#set_geolocation}

为会话覆盖设备 GPS 坐标。影响 Web 上的 `navigator.geolocation` 以及移动端的定位服务。必须事先向应用授予位置权限。在执行 `enable_tools({ groups: ["device"] })` 之前处于隐藏状态。

| 参数   | 类型   | 必填 | 描述             |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | 纬度（−90 到 90）    |
| `longitude` | number | ✓        | 经度（−180 到 180） |
| `altitude`  | number | —        | 海拔（米）      |

## 应用生命周期（移动端） {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

返回移动应用当前的生命周期状态。**仅限移动端。**

| 参数  | 类型   | 必填 | 描述                                                     |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | iOS bundle ID 或 Android 包名，例如 `"com.example.app"` |

返回以下之一：`not installed`、`not running`、`background (suspended)`、`background`、`foreground`。

## 浏览器实用工具 {#browser-utilities}

### `emulate_device` {#emulate_device}

在当前浏览器会话中模拟手机或平板设备（设置视口、DPR、user-agent、触摸事件）。需要启用 BiDi 的会话：`start_session({ capabilities: { webSocketUrl: true } })`。**仅限浏览器。** 在执行 `enable_tools({ groups: ["device"] })` 之前处于隐藏状态。

| 参数 | 类型   | 必填 | 描述                                                                                                             |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | 设备预设名称（例如 `"iPhone 15"`、`"Pixel 7"`）。省略则列出预设。传入 `"reset"` 可恢复桌面默认设置。 |

---

### `execute_script` {#execute_script}

在浏览器中执行 JavaScript，或通过 Appium 执行移动端命令。

| 参数 | 类型   | 必填 | 描述                                                   |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | JS 代码（浏览器）或 Appium 命令，例如 `"mobile: pressKey"` |
| `args`    | any[]  | —        | 传递给脚本或命令的参数                     |

**浏览器：** 使用 `return` 获取返回值。

```javascript
// 获取页面标题
execute_script({ script: "return document.title" })

// 将元素滚动到视图中
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**移动端（Appium）：** 使用 `mobile: <command>` 语法。

```javascript
// 按下 Android 返回键
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// 激活应用（iOS/Android）
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// 深度链接（iOS）
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

通过 WebDriver BiDi 安装 Web 扩展并打开其某个扩展页面，以便其他工具可以检查和操作其 UI。**仅限浏览器。** 需要启用 BiDi 的会话：`start_session({ capabilities: { webSocketUrl: true } })`。在执行 `enable_tools({ groups: ["extensions"] })` 之前处于隐藏状态。

对于浏览器驱动无法读取 MCP 服务器文件系统的云端或远程会话，请使用 `base64` 形式。

| 参数               | 类型                                                  | 必填 | 描述                                                                                  |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | `{ type: "path", path }`（解压后的目录）、`{ type: "archivePath", path }`（打包的归档文件）或 `{ type: "base64", value }`（base64 编码的归档文件）之一。路径位于远程端 |
| `path`                  | string                                                | ✓        | 扩展内的页面，例如 `options.html` 或 `popup.html`。开头的斜杠会被忽略 |

```js
// 安装解压后的扩展并打开其选项页面
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Electron 工具仅在通过 `start_session({ platform: "electron" })` 启动的 Electron 会话中运行。只有在此类会话处于活动状态时才会列出。

### `execute_electron_script` {#execute_electron_script}

在 Electron 主进程中执行 JavaScript，可访问 Electron API。这属于特权代码执行，因此仅用于受信任的脚本。**仅限 Electron。**

| 参数 | 类型   | 必填 | 描述                                                                                                  |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | JavaScript 代码体。`electron` 提供 Electron API，`args` 提供传入的值，`return` 返回结果 |
| `args`    | any[]  | —        | 以 `args[0]`、`args[1]` 等形式提供给脚本的值                                        |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

通过正在运行的 Electron 应用触发 deeplink。会话必须使用 `electronDeeplinkScheme` 启动，且 URL 的 scheme 必须与之匹配。在 Windows 和 Linux 上使用 deeplink 需要打包后的二进制文件。**仅限 Electron。**

| 参数 | 类型   | 必填 | 描述                                                                        |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | Deeplink URI，例如 `myapp://route/settings`。必须是使用该会话 scheme 的有效 URL |

## 模拟 {#mocking}

模拟的作用域限于创建它们的会话。三个模拟工具在执行 `enable_tools({ groups: ["mocks"] })` 之前处于隐藏状态。模拟的目标是浏览器或 Electron API，通过 `mockType` 选择。在 WebDriver 会话中 `mockType` 默认为 `browser`，在 Electron 会话中则为必填。Appium 会话不支持模拟。

| 参数    | 类型                    | 必填                  | 描述                                                                       |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Electron 会话         | 要创建或读取的模拟类型。在 WebDriver 会话中默认为 `browser` |
| `apiName`    | string                  | `electron` 模拟          | Electron API 模块，例如 `dialog`、`app` 或 `clipboard`                       |
| `funcName`   | string                  | `electron` 模拟          | API 函数，例如 `showOpenDialog` 或 `getName`                               |
| `url`        | string                  | `browser` 模拟           | 要拦截的 URL glob，例如 `**/api/todos`                                      |
| `method`     | string                  | —                         | 仅浏览器模拟：请求方法过滤，例如 `get`                          |

### `mock` {#mock}

配置会话作用域的模拟。浏览器模拟会拦截与 `url` 匹配的网络请求，需要通过 `capabilities: { webSocketUrl: true }` 启动的启用 BiDi 的会话。Electron 模拟会替换主进程中的某个 Electron API 函数，需要 Electron 会话。

省略 `behavior` 即为观察模式。此时模拟会记录匹配的请求而不修改它们，你可以通过 `get_mock_calls` 读取。当你不带 `behavior` 再次调用 `mock` 时，已有模拟会保留其配置的行为，因此请使用带 `action: "reset"` 的 `manage_mock` 将其恢复为仅观察。

| 参数    | 类型                                                                                                              | 必填 | 默认值                                              | 描述                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"`（Electron），或 `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"`（浏览器） | — | Electron：`mockReturnValue`。浏览器：无（观察） | 模拟的行为。`Once` 类行为仅作用于下一次匹配的调用          |
| `value`      | any JSON                                                                                                          | —        | —                                                    | Electron：要返回、resolve 或 reject 的值。浏览器 `respond`：响应体，必填（空响应体用 `""`）。浏览器 `redirect`：目标 URL，必填。`abort` 和观察模式下省略 |
| `statusCode` | number                                                                                                            | —        | —                                                    | 仅浏览器 `respond` 类行为：响应状态码                                                                                                 |
| `headers`    | object of strings                                                                                                 | —        | —                                                    | 仅浏览器 `respond` 类行为：覆盖的响应头                                                                                            |

重复调用会保留调用历史。排队的 `Once` 值在后续 `Once` 调用中仍会保留，但之后设置的持久行为（非 `Once` 行为，例如 `respond`、`abort`、`redirect` 或 `mockResolvedValue`）会替换该队列。

```js
// 观察所有发往 API 的请求而不修改它们
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// 用空列表响应发往 API 的 GET 请求
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// 在 Electron 会话中，让下一次 dialog.showOpenDialog 调用以取消状态 resolve
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

读取某个模拟每次被记录调用的参数，目标字段与 `mock` 相同。以 JSON 形式返回 `{ "calls": [...], "callCount": n }`。如果该目标尚不存在模拟，则会失败。**只读。**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

管理已有的模拟，目标字段与 `mock` 相同。`action` 决定清理的程度：

| `action`  | 效果                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | 清除调用历史。已配置的行为保持不变                                          |
| `reset`   | 清除调用历史、已配置的行为以及所有排队的 `Once` 值。模拟继续处于观察状态  |
| `restore` | 恢复原始行为并释放模拟。之后的 `mock` 调用会重新创建它              |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## 云提供方 {#cloud-providers}

### `list_apps` {#list_apps}

列出上传到云提供方的应用（BrowserStack App Automate、Sauce Labs App Storage、TestMu、TestingBot Storage 或 Digital.ai Applications）。从环境变量中读取各提供方的凭据。无会话，且在执行 `enable_tools({ groups: ["cloud-apps"] })` 之前处于隐藏状态。

| 参数          | 类型                                                                                       | 必填 | 默认值          | 描述                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | 云提供方                                                              |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | 排序方式                                                                  |
| `organizationWide` | boolean                                                                                    | —        | `false`          | （仅 BrowserStack）列出组织内所有用户上传的应用      |
| `limit`            | number                                                                                     | —        | `20`             | 最大结果数。在 `organizationWide` 为 `true` 时生效                      |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs 区域                                                           |

```js
// 列出各提供方上的应用
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

将本地 `.apk` 或 `.ipa` 上传到云提供方（BrowserStack、Sauce Labs、TestMu、TestingBot 或 Digital.ai）。返回可在 `start_session` 中使用的应用 URL。无会话，且在执行 `enable_tools({ groups: ["cloud-apps"] })` 之前处于隐藏状态。

| 参数  | 类型                                                                                       | 必填 | 默认值          | 描述                                      |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | 云提供方                                   |
| `path`     | string                                                                                     | ✓        | —                | `.apk` 或 `.ipa` 文件的绝对路径       |
| `customId` | string                                                                                     | —        | —                | 可选的自定义 ID，便于之后引用该应用 |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs 区域                                |

```js
// 上传到各提供方
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## 文档 {#documentation}

### `query_docs` {#query_docs}

搜索 WebdriverIO 官方文档并返回最相关的摘录，每条都附带页面标题、章节路径、`path` 和得分。语料库在首次使用时获取并缓存在本地。无会话、只读，并在所有平台上列出。结果以 TOON 格式返回。

请使用 2 到 3 个有区分度的关键词进行查询，而不是一个句子。`appium setup`、`devtools trace.zip` 和 `allure reporter` 都能将正确的页面排在首位，而完整的问句会削弱排序效果。某个词也可能与无关页面冲突：`wire` 会匹配 Wire Protocol，因此如果查询未命中，请使用准确的页面标题重试。如果想浏览而非搜索，请读取 `wdio://docs/index` 资源获取所有页面标题和 slug，然后通过 `wdio://docs/page/{slug}` 查看单个页面的完整内容。

请引用你所依据的任何页面的 `path`。

| 参数  | 类型    | 必填 | 默认值 | 描述                                                                        |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2–3 个有区分度的关键词：API 名称、配置键、页面标题或功能           |
| `limit`    | number  | —        | `5`     | 结果数量（1–20）                                                           |
| `fullPage` | boolean | —        | `false` | 返回完整的匹配页面，而不是摘录                                  |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```