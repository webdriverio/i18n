---
id: limitations
title: 追踪模式的限制
description: "了解 DevTools 追踪模式有意不捕获的内容，以及 WebdriverIO、Selenium 和 Nightwatch 适配器中的已知限制。"
---

[追踪模式](/docs/devtools/wdio/trace-mode)有意跳过的内容，以及各适配器中的已知不足。

## 追踪模式跳过的内容 {#what-trace-mode-skips}

- **DevTools UI 窗口** — 不会为仪表板打开任何 Chrome 实例。
- **后端端口绑定**：JavaScript 适配器不会占用任何 localhost 端口。Python 适配器仍会启动（或连接到）后端，因为归档文件由后端构建，但不会打开任何窗口。
- **`screencast.enabled`** — 实时模式下的连续 `.webm` 录制在追踪模式中会被忽略（并记录一条警告）。追踪模式改为**默认**将密集的 [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) 录入归档（设置 `filmstrip: false` 则每个操作仅录一帧），启用时还会录制按测试划分的 [`video`](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) 片段。屏幕录制的**调优**字段（`quality`、`maxWidth`、`pollIntervalMs` 等）仍适用于实际运行的录制器。
- **`wdio-trace-<sessionId>.json` 转储** — 已完全移除。WDIO 实时模式过去写入的旧版单体 JSON 已不复存在；实时模式现在将数据流式传输到仪表板，不向磁盘写入任何内容，`trace.zip` 是唯一的追踪产物。

## 已知限制 {#known-limitations}

- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'` 会退化为**单个会话级片段**：Nightwatch 在内部运行各个 `it`，没有插件可见的按测试钩子，因此该片段以第一个测试为键。元数据捕获（清单中每个测试用例的状态）不受影响，但对于该接口，按 `it` 划分的追踪/截图/视频键控以及感知重试的保留策略会降级为会话范围。Nightwatch 的 **exports-object** 和 **Cucumber** 接口提供按场景/按测试的钩子，可获得真正的按测试切片。（WebdriverIO mocha/cucumber 和 Selenium mocha 不受影响。）
- **Nightwatch 感知重试的保留策略** — 仅 `retain-on-failure` 有效；其他感知重试的策略会降级，因为 Nightwatch 在使用 `--retries` 时会在内部重新运行测试用例，而不会重新触发按测试的钩子。参见[保留策略](/docs/devtools/wdio/trace-mode#retention--tracepolicy)。
- **Nightwatch Allure 附件** — 按测试的 `screenshot`/`video` 仅生成（文件 + 清单），不会以内联方式附加；参见 [Allure 集成](/docs/devtools/allure)。
- **弹出窗口流程需要 Chrome 155 或 158+。** Chrome 156 和 157 对于由 `window.open()` 打开的标签页从不响应 WebDriver BiDi 命令（[crbug 571161446](https://issues.chromium.org/issues/571161446)，已在 158.0.8106.0 中修复）。在这两个版本上（Appium 之外），DevTools 所等待的捕获调用会在达到上限后放弃，以便测试继续进行：BiDi 预加载注册以及控制台和网络订阅的上限为 10 秒（所有适配器；此后会话回退为按文档注入，并使用页面自身的控制台和网络），在 WebdriverIO 和 Selenium 适配器中，收集器排空或注入的上限为 5 秒，截图、url 或性能读取的上限为 4 秒。会话中的第一次超时会记录一条指明该缺陷的警告。当测试停留在挂起的弹出窗口上时，针对它的每次捕获调用都要耗尽其上限时间，而测试自身发往该弹出窗口的命令仍可能挂起，这与不使用 DevTools 时相同。其他所有浏览器以及所有 Appium 会话均不受影响。
- **WebdriverIO 需要 WebDriver BiDi** 才能进行页面捕获（Chrome 114+、Firefox 130+；自动启用）。Appium 会话会跳过它；请在其中设置 `'wdio:enforceWebDriverClassic': true`。
- **实时模式下 Safari 必须保持为最前端窗口**：Safari 只将合成的点击和按键传递给其最前端窗口，并且无论如何都报告成功，因此当仪表板或任何其他窗口位于前端时发出的输入不会到达任何地方。Selenium（JavaScript）适配器会将其仪表板打开在 Safari 后面，并在每次输入前将会话窗口置于前端；WebdriverIO 服务、Nightwatch 和 Python 会在会话启动后将 Safari 置于前端一次（仅限 macOS 本地 Safari）。在实时 Safari 运行期间，请勿点击其他窗口，包括仪表板。追踪模式不打开任何窗口，不受影响。
- **无 BiDi 时的网络**：在 Safari 和 Appium 会话中，Network 标签页的数据来自页面自身的 `fetch` / `XMLHttpRequest` 补丁和 Resource Timing 缓冲区，因此页面未通过 `fetch` / XHR 发起的加载不带任何标头或正文，在 Safari 上也没有状态码。原生应用会话仅能通过 appium-interceptor 插件（`appium:intercept: true`，Android）捕获网络；参见[原生应用网络](/docs/devtools/mobile#native-app-network)。另见[网络日志](/docs/devtools/wdio/network-logs#without-webdriver-bidi)。
- **混合应用**：只有 WebdriverIO 会跟随混合应用进入其 webview，并且混合应用的 webview 操作不带有按操作的元素数据、A11y 树或稳定后截图。参见[移动端测试](/docs/devtools/mobile)。
- **脱敏只覆盖它所识别或被告知的内容，而非所有显示内容**：在 `<input type="password">` 中输入的密码、凭据标头和 cookie 值，以及 `secrets` 中列出的任何值，都会在命令行、`transcript.md`、测试源码、控制台输出、请求正文和回放页面中被替换为 `••••`。截图和屏幕录制、在其他字段中输入的文本，以及实时仪表板在输入密码之前接收到的任何内容，都会保留运行时显示的内容。请将追踪归档视为与产生它的运行同等敏感；参见[密钥脱敏](/docs/devtools/dashboard#secret-redaction)。
- **非 Chrome 浏览器的视频/filmstrip**：在没有 CDP 推送通道的浏览器上，录制器会轮询 `takeScreenshot`，这会增加 WebDriver 往返次数，并（在 Allure 下）充斥步骤日志；请搭配报告器的步骤静默选项使用。当某个命令或按操作的捕获占用驱动程序时，录制器会跳过该轮询周期，因此其轮询不会排在测试前面。