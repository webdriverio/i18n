---
id: resources
title: 资源
description: "通过 WebdriverIO MCP 服务器的只读 wdio:// 资源读取实时会话状态、会话历史以及云服务提供商的设置详情。"
---

MCP 资源提供对实时会话状态的只读访问。与工具不同，资源由 AI 模型按需拉取；它们不执行任何操作。所有资源都使用 `wdio://` URI 方案。

## 何时使用资源与工具 {#when-to-use-resources-vs-tools}

- **资源** — 随交互而变化的环境状态：当前元素、截图、cookies、无障碍树。在执行操作之前读取它们，以了解屏幕上的内容。
- **工具** — 改变状态的操作：点击、导航、设置值。

在发现元素时，优先使用 `wdio://session/current/elements` 而非 `get_screenshot`；它会返回可直接使用的选择器，并且消耗的 token 少得多。

## 会话历史 {#session-history}

### `wdio://sessions` {#wdiosessions}

所有浏览器和应用会话的索引，包含元数据和步骤计数。

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

当前活动会话的 JSON 步骤日志。包含所有已记录的自动化步骤，以及工具名称、参数和时间戳。

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

为当前活动会话生成的 WebdriverIO JavaScript 代码。根据已记录的步骤自动生成。将其粘贴到 WebdriverIO 测试文件中即可重放该会话。

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

按 ID 获取特定会话的步骤日志。URI 模板 — 将 `{sessionId}` 替换为 `wdio://sessions` 中的 ID。

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

按 ID 获取为特定会话生成的 WebdriverIO JavaScript 代码。URI 模板 — 将 `{sessionId}` 替换为 `wdio://sessions` 中的 ID。

## 实时页面状态（当前会话） {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

当前页面上的可交互元素。返回可直接使用的选择器、元素文本和可见性信息。

**这是了解屏幕内容的主要资源。** 在点击或输入之前先读取它。它比截图快得多，成本也低得多。

如需高级过滤（仅视口内、容器、边界框、分页），请改用 `get_elements` 工具。

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

当前页面的无障碍树。默认返回所有节点，包含角色、名称、选择器和状态属性。仅限浏览器。在移动端，请使用 `wdio://session/current/elements`。

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

如需过滤结果（按角色、分页），请使用 `get_accessibility_tree` 工具。该工具仅在 Electron 会话中列出；在浏览器中，请使用 `snapshot`。

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

当前页面或屏幕的截图，以 base64 编码图像形式返回。会自动调整大小（最大 2000px）并压缩（最大 1 MB）。

用于视觉验证或调试布局。如需发现元素，优先使用 `wdio://session/current/elements`。

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

当前浏览器会话的所有 cookies。

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

当前会话中所有打开的浏览器标签页。仅限浏览器。

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

在使用 `switch_tab` 之前使用它来查找目标句柄或索引。

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

可用的自动化上下文（NATIVE_APP、WEBVIEW）。仅限移动端。

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

当前活动的自动化上下文。仅限移动端。

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

给定 bundle ID 的应用生命周期状态。仅限移动端。URI 模板 — 将 `{bundleId}` 替换为 iOS bundle ID 或 Android 包名。

返回以下值之一：
- `0` — 未安装
- `1` — 未运行
- `2` — 在后台运行（已挂起）
- `3` — 在后台运行
- `4` — 在前台运行

如需带名称的输出，请改用 `get_app_state` 工具。

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

由 `set_geolocation` 设置的当前设备地理位置覆盖值。

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

当前会话的会话日志。返回浏览器控制台消息和 JavaScript 异常（Chromium 会话）、logcat 输出（Android）或崩溃日志/系统日志（iOS）。

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

WebDriver 或 Appium 服务器为当前会话返回的原始 capabilities。用于调试；显示驱动程序实际接受的值，包括云服务提供商或 Appium 应用的默认值。

## 云服务提供商 {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

BrowserStack Local 二进制文件的平台特定下载 URL 和守护进程设置说明。在与 `provider: "browserstack"` 一起使用 `tunnel: true` 或 `tunnel: "external"` 之前请先阅读此资源；它包含适用于你的操作系统和架构的确切命令。

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

Sauce Connect Proxy 的平台特定下载 URL 和守护进程设置说明。在与 `provider: "saucelabs"` 一起使用 `tunnel: "external"` 之前请先阅读此资源；对于 `tunnel: true`，SDK 会自动管理 Sauce Connect。

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

TestMu Tunnel 的平台特定下载 URL 和守护进程设置说明。仅在与 `provider: "testmu"` 一起使用 `tunnel: "external"` 时需要 — 对于 `tunnel: true`，SDK 会通过 `@lambdatest/node-tunnel` 自动管理隧道。

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

TestingBot Tunnel 的下载 URL 和守护进程设置说明。该隧道是一个跨平台的 Java JAR（需要 Java 11+）。仅在与 `provider: "testingbot"` 一起使用 `tunnel: "external"` 时需要 — 对于 `tunnel: true`，SDK 会通过 `testingbot-tunnel-launcher` 自动管理隧道。

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## WebdriverIO 文档 {#webdriverio-documentation}

文档资源提供官方 WebdriverIO 文档。文档语料从 `https://webdriver.io/llms-full.txt` 获取并缓存在本地；`WDIO_MCP_CACHE_DIR` 可更改缓存位置。当 `query_docs` 返回的摘录不够用时，请使用这些资源。

### `wdio://docs/index` {#wdiodocsindex}

以制表符分隔的行列出每个文档页面：标题、源路径和 slug。在使用 `query_docs` 搜索之前先在这里找到确切的标题，然后通过 `wdio://docs/page/{slug}` 阅读该页面。没有文档站点路径的页面会被省略，因为它们是第三方包页面的章节，没有 slug。

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

URI 模板：将 `{slug}` 替换为 `wdio://docs/index` 中的 slug。以 markdown 形式返回页面，超过 40,000 个字符时会被截断并附带说明。slug 是去掉开头 `/` 的页面路径，其余每个 `/` 都替换为 `~`。例如，`/docs/appium.md` 会变为 `docs~appium.md`。未知的 slug 会返回一条纯文本消息。