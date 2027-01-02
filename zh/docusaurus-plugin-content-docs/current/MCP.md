---
id: mcp
title: MCP（模型上下文协议）
description: "通过 WebdriverIO MCP 服务器让 AI 助手自动化操作浏览器和移动应用，包括安装、与 Claude 配合使用以及可用工具。"
---

## 它能做什么？ {#what-can-it-do}

WebdriverIO MCP 是一个 **Model Context Protocol (MCP) 服务器**，使 AI 助手能够自动化操作并与 Web 浏览器和移动应用程序进行交互。

### 为什么选择 WebdriverIO MCP？ {#why-webdriverio-mcp}

-   **移动优先**：与仅支持浏览器的 MCP 服务器不同，WebdriverIO MCP 通过 Appium 支持 iOS 和 Android 原生应用自动化
-   **跨平台选择器**：智能元素检测可自动生成多种定位策略（accessibility ID、XPath、UiAutomator、iOS predicates）
-   **WebdriverIO 生态系统**：构建于久经考验的 WebdriverIO 框架之上，拥有丰富的服务和报告器生态

它为以下场景提供了统一的接口：

-   🖥️ **桌面浏览器**（Chrome、Firefox、Edge、Safari，有头或无头模式）
-   **Electron 应用**（渲染进程自动化、主进程脚本和深度链接）
-   📱 **原生移动应用**（通过 Appium 支持 iOS 模拟器 / Android 模拟器 / 真机）
-   📳 **混合移动应用**（通过 Appium 在 Native 与 WebView 上下文之间切换）
-   ☁️ **云端设备**（BrowserStack、Sauce Labs、TestMu、TestingBot 和 Digital.ai 的真机与浏览器云）

这些功能均通过 [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp) 包提供。

这使 AI 助手能够：

-   **启动和控制浏览器**，支持配置窗口尺寸、无头模式以及可选的初始导航
-   **浏览网站**并与元素交互（点击、输入、滚动）
-   **分析页面内容**，通过无障碍树和可见元素检测实现，并支持分页
-   **截取屏幕截图**，自动优化（调整尺寸、压缩至最大 1MB）
-   **管理 Cookie** 以处理会话
-   **控制移动设备**，包括手势操作（点击、滑动、拖放）
-   **切换上下文**，在混合应用中于原生和 webview 之间切换
-   **执行脚本** - 在浏览器中执行 JavaScript，在设备上执行 Appium 移动命令
-   **处理设备功能**，如旋转、键盘、地理位置
-   以及更多功能，请参阅 [工具](./mcp/tools) 和 [配置](./mcp/configuration) 选项

:::info

移动应用注意事项
移动自动化需要运行 Appium 服务器并安装相应的驱动程序。有关设置说明，请参阅[前提条件](#prerequisites)。

:::

## 安装 {#installation}

使用 `@wdio/mcp` 最简单的方式是通过 npx，无需任何本地安装：

```sh
npx @wdio/mcp
```

或者全局安装：

```sh
npm install -g @wdio/mcp
```

## 与 Claude 配合使用 {#usage-with-claude}

要在 Claude 中使用 WebdriverIO MCP，请修改配置文件：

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

添加配置后，重启你的客户端。WebdriverIO MCP 工具即可用于浏览器和移动自动化任务。

### 与 Claude Code 配合使用 {#usage-with-claude-code}

Claude Code 会自动检测 MCP 服务器。你可以在项目的 `.claude/settings.json` 或 `.mcp.json` 中进行配置。

或者执行以下命令将其全局添加到 .claude.json 中：
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
在 Claude Code 中运行 `/mcp` 命令进行验证。

## 快速入门示例 {#quick-start-examples}

### 浏览器自动化 {#browser-automation}

让 Claude 自动执行浏览器任务：

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### 移动应用自动化 {#mobile-app-automation}

让 Claude 自动操作移动应用：

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## 功能 {#capabilities}

### 浏览器自动化 {#browser-automation-1}

| 功能 | 描述 |
|---------|-------------|
| **会话管理** | 以有头/无头模式启动 Chrome、Firefox、Edge 或 Safari，并可自定义尺寸；通过 CDP 附加到现有的 Chrome 实例 |
| **导航** | 导航到 URL；管理多个标签页 |
| **元素交互** | 点击元素、输入文本、通过多种选择器查找元素 |
| **页面分析** | 获取可交互元素（支持分页）、无障碍树（支持角色过滤） |
| **屏幕截图** | 截取屏幕截图（自动优化至最大 1MB） |
| **滚动** | 按可配置的像素值向上/向下滚动 |
| **Cookie 管理** | 获取、设置和删除 Cookie |
| **设备模拟** | 在浏览器中模拟移动设备/平板视口（需要 BiDi） |
| **脚本执行** | 在浏览器上下文中执行自定义 JavaScript |

### Electron 自动化 {#electron-automation}

| 功能 | 描述 |
|---------|-------------|
| **会话管理** | 使用 `platform: "electron"` 启动 Electron 应用；深度链接 scheme 和项目根目录在启动时设置 |
| **渲染进程自动化** | 自动化操作应用的渲染进程 UI |
| **主进程脚本** | 在主进程中运行可访问 Electron API 的 JavaScript |
| **深度链接** | 通过正在运行的应用触发深度链接 |
| **模拟** | 模拟 Electron API 函数（需要通过 `enable_tools` 启用 `mocks` 组） |

### 移动应用自动化（iOS/Android） {#mobile-app-automation-iosandroid}

| 功能 | 描述 |
|---------|-------------|
| **会话管理** | 在模拟器或真机上启动应用 |
| **触摸手势** | 点击（元素或坐标）、滑动、拖放 |
| **元素检测** | 支持多种定位策略和分页的智能元素检测 |
| **应用生命周期** | 获取应用状态（前台、后台、未运行、未安装） |
| **上下文切换** | 在混合应用中于原生和 webview 上下文之间切换 |
| **设备控制** | 旋转设备、键盘控制、GPS 覆盖 |
| **权限** | 自动处理权限和弹窗 |
| **脚本执行** | 执行 Appium 移动命令（pressKey、deepLink、shell 等） |

### 云服务提供商 {#cloud-providers}

| 功能 | 描述 |
|---------|-------------|
| **浏览器会话** | 在 BrowserStack、Sauce Labs、TestMu、TestingBot 或 Digital.ai 上运行浏览器会话（Windows、macOS、Linux） |
| **移动会话** | 通过 BrowserStack、Sauce Labs、TestMu、TestingBot 或 Digital.ai 在真机上运行应用会话 |
| **应用管理** | 上传 `.apk`/`.ipa` 文件；列出在全部五个提供商上已上传的应用 |
| **本地隧道** | 自动管理各提供商特定的隧道程序以访问 localhost |
| **报告** | 使用项目/构建/会话标签标记会话（在所有提供商上的使用方式完全相同） |

## 前提条件 {#prerequisites}

### 浏览器自动化 {#browser-automation-2}

-   必须安装 **Chrome、Firefox、Edge 或 Safari**
-   WebdriverIO 会自动管理驱动程序

### 移动自动化 {#mobile-automation}

#### iOS {#ios}

1. 从 Mac App Store **安装 Xcode**
2. **安装 Xcode 命令行工具**：
   ```sh
   xcode-select --install
   ```
3. **安装 Appium**：
   ```sh
   npm install -g appium
   ```
4. **安装 XCUITest 驱动**：
   ```sh
   appium driver install xcuitest
   ```
5. **启动 Appium 服务器**：
   ```sh
   appium
   ```
6. **对于模拟器**：打开 Xcode → Window → Devices and Simulators 来创建/管理模拟器
7. **对于真机**：你需要设备的 UDID（40 个字符的唯一标识符）

#### Android {#android}

1. **安装 Android Studio** 并设置 Android SDK
2. **设置环境变量**：
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **安装 Appium**：
   ```sh
   npm install -g appium
   ```
4. **安装 UiAutomator2 驱动**：
   ```sh
   appium driver install uiautomator2
   ```
5. **启动 Appium 服务器**：
   ```sh
   appium
   ```
6. 通过 Android Studio → Virtual Device Manager **创建模拟器**
7. 在运行测试之前**启动模拟器**

## 架构 {#architecture}

### 工作原理 {#how-it-works}

WebdriverIO MCP 充当 AI 助手与浏览器/移动自动化之间的桥梁：

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### 会话管理 {#session-management}

-   **命名多会话**：在 `start_session` 或 `attach_session` 中为会话指定 `name`，当使用 `onExisting: "keep"` 启动时，它会与其他会话并行运行。如果不使用 `keep`，新会话将替换当前活动会话
-   **目标指定**：除无会话工具（`start_session`、`attach_session`、`launch_chrome`、`list_apps`、`upload_app`、`query_docs`、`enable_tools`）外，每个工具都接受一个 `session` 参数，其值为会话名称或 ID。如果不提供，该工具将使用默认会话。当传入目标或存在多个活动会话时，结果会带有 `[session: name (id8)]` 前缀
-   **会话状态**在各次工具调用之间全局保持
-   **自动分离**：保留状态的会话（`noReset: true`）在关闭时会自动分离

### 元素检测 {#element-detection}

#### 浏览器（Web） {#browser-web}

-   使用经过优化的浏览器脚本查找所有可见、可交互的元素
-   返回包含 CSS 选择器、ID、类名和 ARIA 信息的元素
-   支持视口过滤和分页

#### 移动端（原生应用） {#mobile-native-apps}

-   使用高效的 XML 页面源码解析（仅需 2 次 HTTP 调用，而传统查询需要 600 次以上）
-   针对 Android 和 iOS 的平台特定元素分类
-   为每个元素生成多种定位策略：
    -   Accessibility ID（跨平台，最稳定）
    -   Resource ID / Name 属性
    -   Text / Label 匹配
    -   XPath（完整版和简化版）
    -   UiAutomator（Android）/ Predicates（iOS）

## 选择器语法 {#selector-syntax}

MCP 服务器支持多种选择器策略。详细文档请参阅 [选择器](./mcp/selectors)。

### Web（CSS/XPath） {#web-cssxpath}

```
# CSS 选择器
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# 文本选择器（WebdriverIO 特有）
button=Exact Button Text
a*=Partial Link Text
```

### 移动端（跨平台） {#mobile-cross-platform}

```
# Accessibility ID（推荐 - 适用于 iOS 和 Android）
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath（适用于两个平台）
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## 可用工具 {#available-tools}

MCP 服务器提供 42 个用于浏览器、Electron 和移动自动化的工具。完整参考请参阅 [工具](./mcp/tools)，其中包括哪些工具在通过 `enable_tools` 启用对应组之前是隐藏的（参见 [工具可见性](./mcp/tools#tool-visibility)）。

### 推荐工作流程 {#recommended-workflow}

1. 使用 `snapshot` 读取页面。其中的引用（例如 `e12`）可作为其他工具的选择器使用。
2. 使用 `click_element`、`set_value` 或 `select_option` 对这些引用执行操作。
3. 对于连续的多个步骤，例如填写表单然后提交，请发送一次 `perform_actions` 调用，而不是每个步骤调用一次。

最新结果中的引用在页面发生变化之前一直有效。页面变化后，请重新获取快照。

| 工具 | 平台 | 描述 |
|------|----------|-------------|
| `start_session` | all | 启动浏览器、Electron 或移动会话（本地或云服务提供商） |
| `attach_session` | all | 通过 ID 或名称附加到现有的 WebDriver 或 Appium 会话（`attach` 组） |
| `close_session` | all | 关闭会话或从会话中分离 |
| `launch_chrome` | browser | 以远程调试模式打开 Chrome 以便通过 CDP 附加（`attach` 组） |
| `navigate` | browser | 在当前标签页中加载 URL |
| `get_tabs` | browser | 列出所有打开的标签页 |
| `switch_tab` | browser | 通过句柄或索引聚焦某个标签页 |
| `switch_frame` | browser | 通过选择器切换到 iframe，或切回顶层 |
| `scroll` | browser | 向上或向下滚动页面 |
| `click_element` | all | 点击元素（引用或选择器） |
| `set_value` | all | 替换输入框的文本（引用或选择器） |
| `select_option` | browser | 按文本选择 `<select>` 选项 |
| `press_key` | browser | 在当前聚焦的元素中按下某个键或组合键 |
| `perform_actions` | all | 在一次调用中执行多个点击、填写、选择、勾选、取消勾选或按键步骤 |
| `snapshot` | all | 获取页面或应用屏幕带引用的无障碍树 |
| `get_elements` | ios, android, electron | 获取可交互元素（支持过滤和分页）（`elements` 组） |
| `get_accessibility_tree` | electron | 获取无障碍树（支持角色过滤） |
| `get_screenshot` | all | 截取屏幕截图（自动优化） |
| `get_cookies` | browser | 获取所有 Cookie 或指定的 Cookie（`cookies` 组） |
| `set_cookie` | browser | 设置浏览器 Cookie（`cookies` 组） |
| `delete_cookies` | browser | 删除全部或某个 Cookie（`cookies` 组） |
| `emulate_device` | browser | 模拟移动设备/平板的视口（`device` 组） |
| `set_geolocation` | all | 覆盖设备的 GPS 坐标（`device` 组） |
| `execute_script` | all | 运行 JavaScript（浏览器）或 Appium 命令（移动端） |
| `execute_electron_script` | electron | 在 Electron 主进程中运行 JavaScript |
| `trigger_electron_deeplink` | electron | 通过正在运行的 Electron 应用触发深度链接 |
| `mock` | all | 模拟浏览器请求或 Electron API（`mocks` 组） |
| `get_mock_calls` | all | 读取模拟记录的调用（`mocks` 组） |
| `manage_mock` | all | 清除、重置或恢复模拟（`mocks` 组） |
| `open_web_extension` | browser | 安装 Web 扩展并打开其中一个页面（`extensions` 组） |
| `query_docs` | all | 按关键字搜索 WebdriverIO 文档 |
| `tap_element` | mobile | 点击元素或屏幕坐标 |
| `swipe` | mobile | 朝某个方向执行滑动手势 |
| `drag_and_drop` | mobile | 在元素或坐标之间拖动 |
| `get_contexts` | mobile | 列出可用的 native/webview 上下文 |
| `switch_context` | mobile | 在 native 和 webview 上下文之间切换 |
| `rotate_device` | mobile | 旋转为竖屏或横屏 |
| `hide_keyboard` | mobile | 收起软键盘 |
| `get_app_state` | mobile | 获取应用生命周期状态 |
| `list_apps` | cloud | 列出已上传的应用（BrowserStack、Sauce Labs、TestMu、TestingBot、Digital.ai）（`cloud-apps` 组） |
| `upload_app` | cloud | 将 `.apk`/`.ipa` 上传到云服务提供商（`cloud-apps` 组） |
| `enable_tools` | all | 显示一个或多个组中的隐藏工具 |

## MCP 资源 {#mcp-resources}

除工具外，服务器还以 MCP 资源的形式公开实时会话状态。完整参考请参阅 [资源](./mcp/resources)。

| 资源 URI | 描述 |
|-------------|-------------|
| `wdio://sessions` | 所有会话的索引 |
| `wdio://session/current/elements` | 可交互元素（优先于截图使用） |
| `wdio://session/current/screenshot` | base64 格式的屏幕截图 |
| `wdio://session/current/accessibility` | 无障碍树 |
| `wdio://session/current/cookies` | 浏览器 Cookie |
| `wdio://session/current/tabs` | 打开的浏览器标签页 |
| `wdio://session/current/contexts` | 可用的移动上下文 |
| `wdio://session/current/context` | 当前活动的移动上下文 |
| `wdio://session/current/app-state/{bundleId}` | 移动应用生命周期状态 |
| `wdio://session/current/geolocation` | 当前的 GPS 覆盖设置 |
| `wdio://session/current/logs` | 会话日志（浏览器控制台、logcat、crashlog） |
| `wdio://session/current/capabilities` | 原始 WebDriver capabilities |
| `wdio://session/current/code` | 生成的 WebdriverIO JS 代码 |
| `wdio://session/current/steps` | 会话步骤日志 |
| `wdio://session/{sessionId}/code` | 历史会话生成的 JS 代码 |
| `wdio://session/{sessionId}/steps` | 历史会话的步骤 |
| `wdio://browserstack/local-binary` | BrowserStack Local 设置说明 |
| `wdio://saucelabs/local-binary` | Sauce Connect Proxy 设置说明 |
| `wdio://testmu/local-binary` | TestMu Tunnel 设置说明 |
| `wdio://testingbot/local-binary` | TestingBot Tunnel 设置说明 |

## 自动处理 {#automatic-handling}

### 权限 {#permissions}

默认情况下，MCP 服务器会自动授予应用权限（`autoGrantPermissions: true`），无需在自动化过程中手动处理权限对话框。

### 系统弹窗 {#system-alerts}

默认情况下，系统弹窗（如"是否允许通知？"）会被自动接受（`autoAcceptAlerts: true`）。也可以通过 `autoDismissAlerts: true` 配置为自动拒绝。

## 传输方式 {#transport}

默认情况下，服务器通过 **stdio** 运行（由 AI 客户端作为子进程启动）。对于不支持基于子进程的 MCP 的客户端（llama.cpp、Codex 安全模式），请使用 **HTTP 传输**：

```bash
npx @wdio/mcp --http --port 3000
```

包括 `--allowedHosts` 和 `--allowedOrigins` 在内的完整选项请参阅 [传输方式](./mcp/transport)。

## 性能优化 {#performance-optimization}

MCP 服务器针对与 AI 助手的高效通信进行了优化：

-   **TOON 格式**：使用面向 Token 的对象表示法（Token-Oriented Object Notation）以最小化 token 用量
-   **XML 解析**：移动端元素检测仅需 2 次 HTTP 调用（传统方式需要 600 次以上）
-   **截图压缩**：图片自动压缩至最大 1MB
-   **视口过滤**：默认仅返回可见元素
-   **分页**：可对大型元素列表进行分页以减小响应大小

## 错误处理 {#error-handling}

所有工具都设计了健壮的错误处理机制：

-   错误以文本内容形式返回（从不抛出），以保持 MCP 协议的稳定性
-   描述性的错误信息有助于诊断问题
-   即使单个操作失败，会话状态也会被保留

## 使用场景 {#use-cases}

### 质量保证 {#quality-assurance}

-   AI 驱动的测试用例执行
-   基于截图的视觉回归测试
-   通过无障碍树分析进行无障碍审计

### 网页抓取与数据提取 {#web-scraping--data-extraction}

-   浏览复杂的多页面流程
-   从动态内容中提取结构化数据
-   处理身份验证和会话管理

### 移动应用测试 {#mobile-app-testing}

-   跨平台测试自动化（iOS + Android）
-   新用户引导流程验证
-   深度链接和导航测试

### 集成测试 {#integration-testing}

-   端到端工作流测试
-   API + UI 集成验证
-   多平台一致性检查

## 故障排除 {#troubleshooting}

### 浏览器无法启动 {#browser-wont-start}

-   确保已安装目标浏览器
-   检查是否有其他进程占用了默认调试端口（9222）
-   如果出现显示问题，请尝试无头模式

### Appium 连接失败 {#appium-connection-failed}

-   确认 Appium 服务器正在运行（`appium`）
-   检查 `appiumConfig` 中的 Appium 主机和端口
-   确保已安装相应的驱动（`appium driver list`）

### iOS 模拟器问题 {#ios-simulator-issues}

-   确保 Xcode 已安装并为最新版本
-   检查模拟器是否可用（`xcrun simctl list devices`）
-   对于真机，请确认 UDID 正确

### Android 模拟器问题 {#android-emulator-issues}

-   确保 Android SDK 配置正确
-   确认模拟器正在运行（`adb devices`）
-   检查是否已设置 `ANDROID_HOME` 环境变量

## 资源 {#resources}

-   [工具参考](./mcp/tools) - 可用工具的完整列表
-   [资源参考](./mcp/resources) - 用于实时会话状态的 MCP 资源
-   [选择器指南](./mcp/selectors) - 选择器语法文档
-   [配置](./mcp/configuration) - 配置选项
-   [传输方式](./mcp/transport) - HTTP 传输设置
-   [云服务提供商](./mcp/cloud-providers) - BrowserStack、Sauce Labs、TestMu 和 TestingBot 云集成
-   [常见问题](./mcp/faq) - 常见问题解答
-   [GitHub 仓库](https://github.com/webdriverio/mcp) - 源代码和问题反馈
-   [NPM 包](https://www.npmjs.com/package/@wdio/mcp) - npm 上的软件包
-   [Model Context Protocol](https://modelcontextprotocol.io/) - MCP 规范