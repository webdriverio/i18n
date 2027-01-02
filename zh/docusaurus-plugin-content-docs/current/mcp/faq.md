---
id: faq
title: 常见问题
description: "查找有关安装、使用和排查用于浏览器及移动端自动化的 WebdriverIO MCP 服务器的常见问题解答。"
---

关于 WebdriverIO MCP 的常见问题。

## 常规 {#general}

### 什么是 MCP？ {#what-is-mcp}

MCP（Model Context Protocol，模型上下文协议）是一种开放协议，使 Claude 等 AI 助手能够与外部工具和服务进行交互。WebdriverIO MCP 实现了该协议，为 Claude Desktop 和 Claude Code 提供浏览器和移动端自动化能力。

### 我可以用 WebdriverIO MCP 自动化哪些内容？ {#what-can-i-automate-with-webdriverio-mcp}

你可以自动化：
-   **桌面浏览器**（Chrome、Firefox、Edge、Safari）——导航、点击、输入、截图
-   **iOS 应用**——在模拟器或真机上
-   **Android 应用**——在模拟器或真机上
-   **混合应用**——在原生和 Web 上下文之间切换
-   **云端设备**——通过 BrowserStack、Sauce Labs、TestMu、TestingBot 和 Digital.ai 设备云

### 我需要编写代码吗？ {#do-i-need-to-write-code}

不需要！这正是 MCP 的主要优势。你可以用自然语言描述想要做的事情，Claude 会使用合适的工具来完成任务。

**示例提示词：**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## 安装与设置 {#installation--setup}

### 如何安装 WebdriverIO MCP？ {#how-do-i-install-webdriverio-mcp}

你无需单独安装。当你在 harness 中完成配置后，MCP 服务器会通过 npx 自动运行。将以下内容添加到你的配置中：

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

### Claude Desktop 配置文件在哪里？ {#where-is-the-claude-desktop-config-file}

-   **macOS：** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows：** `%APPDATA%\Claude\claude_desktop_config.json`

### 浏览器自动化需要 Appium 吗？ {#do-i-need-appium-for-browser-automation}

不需要。浏览器自动化只需要安装目标浏览器。WebdriverIO 会自动处理驱动管理。

### 移动端自动化需要 Appium 吗？ {#do-i-need-appium-for-mobile-automation}

需要。移动端自动化需要：
1. 运行 Appium 服务器（`npm install -g appium && appium`）
2. 安装平台驱动（iOS 使用 `appium driver install xcuitest`，Android 使用 `appium driver install uiautomator2`）
3. 相应的开发工具（iOS 需要 Xcode，Android 需要 Android SDK）

## 浏览器自动化 {#browser-automation}

### 支持哪些浏览器？ {#which-browsers-are-supported}

支持 Chrome、Firefox、Edge 和 Safari。在 `start_session` 中使用 `browser` 参数：

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### 可以在无头模式下运行浏览器吗？ {#can-i-run-the-browser-in-headless-mode}

可以。默认即为无头模式（`headless: true`）。如果你想看到浏览器界面，可以让 Claude 以有头模式运行：

"Start Chrome in headed mode (not headless)"

### 可以设置浏览器窗口大小吗？ {#can-i-set-the-browser-window-size}

可以。你可以在启动浏览器时指定尺寸：

"Start Chrome with a window size of 1920x1080"

支持的尺寸：宽度 400–3840 像素，高度 400–2160 像素。默认为 1280×800。

### 可以一步完成启动浏览器和导航吗？ {#can-i-start-the-browser-and-navigate-in-one-step}

可以！使用 `navigationUrl` 参数：

"Start Chrome and navigate to https://webdriver.io"

这比先启动浏览器再单独导航更高效。

### 如何截图？ {#how-do-i-take-screenshots}

只需询问：

"Take a screenshot of the current page"

截图会自动优化：
- 最大尺寸缩放至 2000px
- 文件大小压缩至最大 1MB
- 格式：PNG 或 JPEG（自动选择以获得最佳质量）

### 可以与 iframe 交互吗？ {#can-i-interact-with-iframes}

可以。使用 `switch_frame` 工具通过 CSS 或 XPath 选择器切换到 iframe 中。之后的工具会在切换后的框架内执行，直到你切换回去。省略选择器即可切换回顶层框架。iframe 必须与主页面同源。

### 可以执行自定义 JavaScript 吗？ {#can-i-execute-custom-javascript}

可以！使用 `execute_script` 工具：

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### 可以附加到现有的 Chrome 会话吗？ {#can-i-attach-to-an-existing-chrome-session}

可以。先使用 `launch_chrome`（以远程调试模式打开 Chrome），然后使用带有 `attach: true` 的 `start_session`。

"Launch Chrome with remote debugging, then attach to it"

### 可以处理多个标签页吗？ {#can-i-work-with-multiple-tabs}

可以。使用 `get_tabs` 列出已打开的标签页，使用 `switch_tab` 聚焦到特定标签页：

"Get all open tabs"
"Switch to the tab at index 1"

## 移动端自动化 {#mobile-automation}

### 如何启动 iOS 或 Android 会话？ {#how-do-i-start-an-ios-or-android-session}

使用带有相应平台的 `start_session`：

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

或者对于已安装的应用：

"Start the app with noReset enabled on the iPhone 15 simulator"

### 可以在真机上测试吗？ {#can-i-test-on-real-devices}

可以！对于真机，你需要设备的 UDID：

-   **iOS：** 连接设备，打开 Finder，点击设备，点击序列号以显示 UDID
-   **Android：** 在终端中运行 `adb devices`

然后询问：

"Start my iOS app on the real device with UDID abc123..."

### 如何处理权限对话框？ {#how-do-i-handle-permission-dialogs}

默认情况下，权限会被自动授予（`autoGrantPermissions: true`）。如果你需要测试权限流程，可以禁用此功能：

"Start my app without automatically granting permissions"

### 支持哪些手势？ {#what-gestures-are-supported}

-   **点击：** 点击元素或坐标（`tap_element`）
-   **滑动：** 向上、下、左、右滑动（`swipe`）
-   **拖放：** 从一个元素拖动到另一个元素或坐标（`drag_and_drop`）

`long_press` 不是一个工具。请通过 `execute_script` 运行 Appium 的 `mobile:` 长按命令。

### 如何在移动应用中滚动？ {#how-do-i-scroll-in-mobile-apps}

使用滑动手势：

"Swipe up to scroll down"
"Swipe down to scroll up"

### 可以旋转设备吗？ {#can-i-rotate-the-device}

可以：

"Rotate the device to landscape"
"Rotate the device to portrait"

### 如何处理混合应用？ {#how-do-i-handle-hybrid-apps}

对于包含 webview 的应用，你可以切换上下文：

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### 可以执行 Appium 移动端命令吗？ {#can-i-execute-appium-mobile-commands}

可以！使用 `execute_script` 工具：

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // 在 Android 上按下返回键
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## 元素选择 {#element-selection}

### AI 助手如何知道要与哪个元素交互？ {#how-does-the-ai-assistant-know-which-element-to-interact-with}

它使用 `wdio://session/current/elements` 资源，或者在移动端和 Electron 上使用 `get_elements` 工具来识别页面/屏幕上的可交互元素。每个元素都附带可直接使用的选择器。在浏览器中，`snapshot` 以带有 ref 的无障碍树形式提供相同的视图。

### 如果页面上的元素太多怎么办？ {#what-if-there-are-too-many-elements-on-the-page}

使用分页来管理大型元素列表：

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

响应中包含 `total`、`showing` 和 `hasMore`，帮助你浏览元素。

### 如果 Claude 点击了错误的元素怎么办？ {#what-if-claude-clicks-the-wrong-element}

你可以描述得更具体：

-   提供确切文本："Click the button that says 'Submit Order'"
-   提供选择器："Click the element with selector #submit-btn"
-   提供无障碍 ID："Click the element with accessibility ID loginButton"

### 移动端最佳的选择器策略是什么？ {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID**（最佳）- `~loginButton`
2. **Resource ID**（Android）- `id=login_button`
3. **Predicate String**（iOS）- `-ios predicate string:label == "Login"`
4. **XPath**（最后手段）- 较慢但在任何地方都适用

### 什么是无障碍树？何时应该使用它？ {#what-is-the-accessibility-tree-and-when-should-i-use-it}

无障碍树提供页面元素的语义信息（角色、名称、状态）。在浏览器中，`snapshot` 会返回带有 ref 的无障碍树。在以下情况下使用它：
- 你需要通过文本或无障碍角色（button、link、textbox 等）查找元素
- 你需要元素的详细语义信息

`get_accessibility_tree` 仅在 Electron 会话中列出。在那里可以使用它按角色进行过滤：

"Get accessibility tree filtered to button and link roles"

## 会话管理 {#session-management}

### 可以同时拥有多个会话吗？ {#can-i-have-multiple-sessions-at-once}

可以。为每个会话指定一个 `name`，并使用 `onExisting: "keep"` 启动额外的会话，以便默认会话保持运行。在任何工具上使用 `session: "<name>"` 指定目标会话。当你指定某个命名会话或有多个会话处于活动状态时，来自该命名会话的结果会以 `[session: <name> (<id8>)]` 开头。

"Start a Firefox session named admin and keep the Chrome session running"

### 关闭会话时会发生什么？ {#what-happens-when-i-close-a-session}

这取决于会话类型和设置：

-   **浏览器：** 浏览器完全关闭
-   **`noReset: false` 的移动端：** 应用终止
-   **`noReset: true` 或无 `appPath` 的移动端：** 应用保持打开（会话自动分离）

### 可以在会话之间保留应用状态吗？ {#can-i-preserve-app-state-between-sessions}

可以！使用 `noReset` 选项：

"Start my app with noReset enabled"

这会保留登录状态、偏好设置和其他应用数据。

### 关闭（close）和分离（detach）有什么区别？ {#whats-the-difference-between-close-and-detach}

-   **关闭：** 完全终止浏览器/应用
-   **分离：** 断开自动化连接，但保持浏览器/应用运行

当你希望在自动化后手动检查状态时，分离非常有用。

### 调试期间我的会话总是超时 {#my-session-keeps-timing-out-during-debugging}

增加命令超时时间：

"Start my app with newCommandTimeout of 300 seconds"

默认值为 300 秒。对于非常长的调试会话，可以尝试 600 秒。

## 故障排除 {#troubleshooting}

### "Session not found" 错误 {#session-not-found-error}

这表示当前没有活动会话。请先启动浏览器或应用会话：

"Start Chrome and navigate to google.com"

### "Element not found" 错误 {#element-not-found-error}

该元素可能不可见，或者可能具有不同的选择器。尝试：

1. 先让 Claude 获取所有可见元素
2. 提供更具体的选择器
3. 等待页面/应用完全加载
4. 查找屏幕外的元素：在移动端或 Electron 上，使用带有 `inViewportOnly: false` 的 `get_elements`。在浏览器中，除非你传入 `viewport: true`，否则 `snapshot` 不会局限于视口。

### 浏览器无法启动 {#browser-wont-start}

1. 确保已安装目标浏览器
2. 检查是否有其他进程正在使用调试端口（9222）
3. 尝试无头模式

### Appium 连接失败 {#appium-connection-failed}

这是启动移动端自动化时最常见的问题。

1. **确认 Appium 正在运行**：`curl http://localhost:4723/status`
2. 如有需要，启动 Appium：`appium`
3. 检查你的 Appium 连接是否与服务器匹配（在 `start_session` 中使用 `appiumConfig`）
4. 确保已安装驱动：`appium driver list --installed`

:::tip
MCP 服务器要求在启动移动端会话之前 Appium 已在运行。请确保先启动 Appium：
```sh
appium
```
未来的版本可能会包含自动的 Appium 服务管理。
:::

### iOS 模拟器无法启动 {#ios-simulator-wont-start}

1. 确保已安装 Xcode：`xcode-select --install`
2. 列出可用的模拟器：`xcrun simctl list devices`
3. 在 Console.app 中检查特定的模拟器错误

### Android 模拟器无法启动 {#android-emulator-wont-start}

1. 设置 `ANDROID_HOME`：`export ANDROID_HOME=$HOME/Library/Android/sdk`
2. 检查模拟器：`emulator -list-avds`
3. 手动启动模拟器：`emulator -avd <avd-name>`
4. 确认设备已连接：`adb devices`

### 截图无法正常工作 {#screenshots-arent-working}

1. 对于移动端，确保会话处于活动状态
2. 对于浏览器，尝试其他页面（某些页面会阻止截图）
3. 检查 Claude Desktop 日志中的错误

截图会自动压缩至最大 1MB，因此大尺寸截图也能正常工作，但质量可能会降低。

## 性能 {#performance}

### 为什么移动端自动化很慢？ {#why-is-mobile-automation-slow}

移动端自动化涉及：
1. 与 Appium 服务器的网络通信
2. Appium 与设备/模拟器的通信
3. 设备渲染和响应

加快自动化的技巧：
-   开发时使用模拟器而不是真机
-   使用无障碍 ID 而不是 XPath
-   在元素检测时启用 `inViewportOnly: true`
-   使用分页（`limit`）减少 token 使用量

### 如何加快元素检测速度？ {#how-can-i-speed-up-element-detection}

MCP 服务器已经通过解析 XML 页面源码来优化元素检测（只需 2 次 HTTP 调用，而传统元素查询需要 600 多次）。其他技巧：

-   设置 `inViewportOnly: true` 以过滤屏幕外的元素
-   设置 `includeContainers: false`（默认）
-   在大屏幕上使用 `limit` 和 `offset` 进行分页
-   使用特定的选择器，而不是查找所有元素

### 截图很慢或失败 {#screenshots-are-slow-or-failing}

截图会自动优化：
- 大于 2000px 时会调整尺寸
- 压缩至 1MB 以下
- 如果 PNG 过大，会转换为 JPEG

这种优化可以减少处理时间，并确保 Claude 能够处理该图像。

## 限制 {#limitations}

### 目前有哪些限制？ {#what-are-the-current-limitations}

-   **会话名称：** 命名会话仅在服务器进程运行期间存在
-   **iframe 支持：** 通过 `switch_frame` 支持同源 iframe；由于浏览器安全限制，无法访问跨源 iframe
-   **文件上传：** 工具不直接支持
-   **音频/视频：** 无法与媒体播放交互
-   **浏览器扩展：** 不支持

### 可以将其用于生产环境测试吗？ {#can-i-use-this-for-production-testing}

WebdriverIO MCP 专为交互式 AI 辅助自动化而设计。对于生产环境的 CI/CD 测试，建议使用 WebdriverIO 传统的测试运行器，以获得完整的编程控制。

## 安全 {#security}

### 我的数据安全吗？ {#is-my-data-secure}

MCP 服务器在你的本地机器上运行。所有自动化操作都通过本地浏览器/Appium 连接进行。除了你明确导航到的内容外，不会向外部服务器发送任何数据。

使用 HTTP 传输模式（`--http`）时，服务器默认只接受来自 `localhost` 的连接；使用 `--allowedHosts` 和 `--allowedOrigins` 来控制访问。详情请参阅 [Transport](./transport)。

### Claude 能访问我的密码吗？ {#can-claude-access-my-passwords}

Claude 可以看到页面内容并与元素交互，但是：
-   `<input type="password">` 字段中的密码会被遮盖
-   你应避免自动化敏感凭据
-   使用测试账户进行自动化

## 贡献 {#contributing}

### 如何参与贡献？ {#how-can-i-contribute}

访问 [GitHub 仓库](https://github.com/webdriverio/mcp)以：
-   报告 bug
-   请求新功能
-   提交 pull request

### 在哪里可以获得帮助？ {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [WebdriverIO 文档](https://webdriver.io/)