---
id: reference
title: 配置参考
description: "查阅 WebdriverIO、Selenium 和 Nightwatch 适配器在实时模式和追踪模式下的所有 DevTools 选项及其默认值。"
---

一览三个适配器的全部 DevTools 选项。共享选项在每个适配器上具有相同的**名称、类型和默认值**；行为或可用性存在差异之处会另行注明，仅适用于某个适配器的选项则单独列出。Python 适配器不接受选项对象；请参阅 [Selenium](/docs/devtools/selenium#configuration-options) 页面中的 Python 选项卡。有关每个追踪选项的完整说明，请参阅 [Trace Mode](/docs/devtools/wdio/trace-mode) 页面中的相应链接章节。

按照各适配器接受的方式传入选项：

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## 模式与实时模式选项 {#mode--live-mode-options}

| 选项 | 类型 / 取值 | 默认值 | 说明 |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` 会打开 DevTools UI 仪表板；`'trace'` 跳过仪表板并写出可移植的产物；`'telemetry'` 仅写出产物清单，用于 OpenTelemetry 推送。这些模式互斥。 |
| `port` | `number` | `3000`（若被占用则使用空闲端口） | DevTools UI / 后端绑定的端口。仅限实时模式。 |
| `hostname` | `string` | `'localhost'` | 服务器绑定的主机名。仅限实时模式。 |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | 连续的会话视频（`.webm`）。仅限实时模式——追踪模式请使用 `video`。包含 `maxBufferFrames`（默认 `2000`），即内存中保留帧数的上限。参见 [Screencast](/docs/devtools/wdio/screencast)。 |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | 用于打开 DevTools UI 窗口的 capabilities。仅限 WebdriverIO 实时模式。 |
| `warmReruns` | `boolean` | `true` | 在为每个 spec 文件保持打开的浏览器会话中运行仪表板发起的重新运行。仅限 WebdriverIO 实时模式：本地 runner 上使用单个 capability 的 Mocha 和 Jasmine。参见 [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning)。 |
| `recordOrder` | `boolean` | `false` | 记录每个页面接收其 `fetch`/XHR 响应、定时器、动画帧和输入事件的顺序，以及每条测试命令在该顺序中所处的位置（每条命令额外进行一次页面调用），并随保留的测试和追踪文件一起保存。之后重放网络时将按该顺序重放。Python 适配器中对应为 `record_order`。[Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## 遮盖选项 {#masking-options}

同样适用于实时模式和追踪模式。有关覆盖范围和未覆盖的内容，请参阅 [Password masking](/docs/devtools/dashboard#password-masking)。

| 选项 | 类型 / 取值 | 默认值 | 说明 |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | 在重放页面中将密码字段的值替换为 `••••`，并在命令行、网络、控制台和追踪中隐去在其中输入的内容以及 `Authorization`、`Proxy-Authorization`、`Cookie` 和 `Set-Cookie` 请求头的值，实时模式和追踪模式均适用。`false` 会同时关闭这两项（[参见 Password masking](/docs/devtools/dashboard#password-masking) 和 [Secret redaction](/docs/devtools/dashboard#secret-redaction)） |
| `maskSelectors` | `string[]` | `[]` | 在重放页面中，同样遮盖这些 CSS 选择器匹配的每个元素的文本、值和承载文本的属性，以及其内部的所有内容。 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | 在 `maskInputs` 隐去的已输入密码之外，在仪表板和追踪接收的所有内容中替换为 `••••` 的值：命令行、控制台、网络、DOM、源码。`{ env: 'NAME' }` 在启动时从该变量读取值；少于 4 个字符的值会被忽略并给出警告（[参见 Secret redaction](/docs/devtools/dashboard#secret-redaction)） |

## 追踪模式选项 {#trace-mode-options}

仅在 `mode: 'trace'` 时生效。

| 选项 | 类型 / 取值 | 默认值 | 详情 |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | 单个归档文件或解压后的目录。[Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 每个会话 / spec 文件 / 测试生成一个追踪。按测试的截图/视频以及内联附加到 Allure 需要 `'test'`。[Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 要保留哪些追踪。与 `traceGranularity: 'test'` 搭配使用。[Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | 将密集、连续的录屏写入追踪以实现流畅拖动浏览；`false` 则每个操作记录一帧。导出时会精简为间隔至少 100 ms 的帧，最多约 600 帧。没有 CDP 时，录制器会轮询截图，并在驱动繁忙时跳过一次。[Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 存储页面使用的样式表和字体，使重放时无需从站点加载它们；图片则始终从站点加载。每个资源上限 1 MiB，每个归档上限 8 MiB。[Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 按测试截图（需要 `traceGranularity: 'test'`）。在 WebdriverIO 和 Selenium 上内联附加到 Allure；在 Nightwatch 上仅生成文件。[Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | 按测试的视频片段（需要 `traceGranularity: 'test'`；编码需要 `PATH` 中有 `ffmpeg`）。在 WebdriverIO 和 Selenium 上内联附加到 Allure；在 Nightwatch 上仅生成文件。[Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | 写出 `devtools-artifacts-<sessionId>.json`。检测到 Allure reporter 时自动启用（在 Nightwatch 上需手动启用）。遥测模式始终会写出该文件；在 WebdriverIO 上，`otel` 会强制启用。[Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | 将 `node:assert`（以及在支持的情况下框架的 `expect` 匹配器）捕获为追踪操作。[Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## 仅限 WebdriverIO {#webdriverio-only}

| 选项 | 类型 / 取值 | 默认值 | 说明 |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | 适用于追踪模式和遥测模式；在实时模式下会被忽略并给出警告。强制启用产物清单。在运行结束时通过可选的 peer 依赖 `@wdio/opentelemetry` 将本次运行的清单推送到 OpenTelemetry。`pushTimeoutMs`（默认 `30000`）限定等待时长。[OpenTelemetry](/docs/devtools/opentelemetry) |

## 仅限 Selenium（JavaScript） {#selenium-only-javascript}

| 选项 | 类型 / 取值 | 默认值 | 说明 |
|---|---|---|---|
| `openUi` | `boolean` | `true` | 自动打开仪表板窗口。在 CI 中请设为 `false`。 |
| `headless` | `boolean` | `false` | 以无头模式运行测试浏览器（`--headless=old`）。仪表板窗口不受影响。 |
| `rerunCommand` | `string` | 自动 | 按测试重新运行的命令模板；`{{testName}}` 会被替换。省略时根据 runner 的 argv 推导。 |

## 仅限 Nightwatch {#nightwatch-only}

| 选项 | 类型 / 取值 | 默认值 | 说明 |
|---|---|---|---|
| `bidi` | `boolean` | `false` | 启用 WebDriver BiDi 捕获（控制台 + JS 异常 + 网络）。需要在 capabilities 中设置 `webSocketUrl: true`。在 WebdriverIO 和 Selenium 上，BiDi 会自动附加。参见 [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in)。 |

## 各适配器间的差异 {#per-adapter-differences}

部分追踪功能在某些适配器上会降级——完整情况请参阅[跨框架支持矩阵](/docs/devtools/cross-framework)。值得注意的有：

- **Nightwatch 的重试感知保留** — 仅 `retain-on-failure` 可靠；其他 `tracePolicy` 值会降级为该值。
- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'` 会合并为一个会话范围的片段。
- **Nightwatch Allure 附加** — 按测试的 `screenshot`/`video` 仅生成文件（文件 + 清单），不会内联附加。