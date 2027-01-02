---
id: wdio
title: WebDriverIO DevTools
description: "安装并配置 WebdriverIO DevTools 服务，借助 DOM 回放、截图、网络与控制台捕获以及录屏来调试测试。"
---

一个用于调试 WebdriverIO 测试的 WebdriverIO 服务：提供实时仪表板和可回放的 trace 文件，其中包含每个步骤的截图，在浏览器中还包含 DOM、网络请求和控制台，在原生 Appium 应用中则包含元素树。它还会为每个会话录制录屏，并可从仪表板重新运行单个测试。

## 安装 {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

需要 Node.js 22.23.4+、24.22.1+ 或 26.15.1+，以及 WebdriverIO v9。

## 使用 {#usage}

### 测试运行器 {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### 独立模式 {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

需要支持 WebDriver BiDi 的浏览器会话（Chrome 114+、Firefox 130+），WebdriverIO 会自动启用它。Appium 会话会跳过需要 BiDi 的页面捕获；请在 Appium capability 块中设置 `'wdio:enforceWebDriverClassic': true`（参见[移动端测试](/docs/devtools/mobile)）。

## 服务选项 {#service-options}

```ts
services: [['devtools', options]]
```

| 选项 | 类型 | 默认值 | 描述 |
|---|---|---|---|
| `port` | `number` | `3000`（如被占用则使用空闲端口） | DevTools UI 服务器监听的端口 |
| `hostname` | `string` | `'localhost'` | DevTools UI 服务器绑定的主机名 |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | 用于打开 DevTools UI 窗口的 capabilities |
| `warmReruns` | `boolean` | `true` | 在为每个 spec 文件保持打开的浏览器会话中运行仪表板发起的重新运行（[参见交互式测试重新运行](/docs/devtools/wdio/interactive-test-rerunning)） |
| `screencast` | `ScreencastOptions` | - | 会话视频录制（[参见录屏](/docs/devtools/wdio/screencast)） |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` 会打开 DevTools UI；`trace` 跳过 UI，改为写入可移植的产物；[`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) 仅写入产物清单，用于 OpenTelemetry 推送（[参见 Trace 模式](/docs/devtools/wdio/trace-mode)） |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Trace 产物的布局——单个归档文件或解压后的目录。仅在 `mode: 'trace'` 时生效 |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 每个会话 / spec 文件 / 测试生成一个 trace。`'test'` 会将每个 trace 写入 `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`。仅在 `mode: 'trace'` 时生效（[参见 Trace 模式](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)） |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 保留哪些 trace。与 `traceGranularity: 'test'` 配合使用。仅在 `mode: 'trace'` 时生效 |
| `filmstrip` | `boolean` | `true` | 将密集、连续的录屏胶片条录制*到* trace 中，以便在播放器中平滑地拖动回放：密集帧与每个操作的帧并存，并在导出时进行精简和按内容寻址。会运行录屏录制器（Chrome 上使用 CDP 推送，其他浏览器使用轮询）。当某个命令或某次操作捕获占用驱动时，轮询录制器会跳过该次轮询（一旦最新帧已过去三个间隔，它仍会轮询，因此最长间隔约为三个间隔加一次截图的时间；但在点击、输入或捕获期间从不轮询），并将每次操作捕获的截图保留为一帧，因此其轮询不会排在测试之前。仅在 `mode: 'trace'` 时生效 |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 存储页面使用的样式表和字体，使播放器从归档而非站点回放它们；`'none'` 则不存储任何内容。图片始终从站点回放。仅在 `mode: 'trace'` 时生效（[参见 Trace 模式](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)） |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 每个测试的截图，以内联方式附加到 Allure（`image/png`）。需要 `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | 每个测试的录屏视频，按给定策略保留，并以内联方式附加到 Allure（`video/webm`）。需要 `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | 写入 `devtools-artifacts-<sessionId>.json`——一个通用索引，包含所有生成的产物以及每个测试的状态，供报告器/CI 使用。当配置中包含 `@wdio/allure-reporter` 时自动启用，设置 `otel` 时强制启用。在 live 模式下忽略；telemetry 模式始终写入 |
| `captureAssertions` | `boolean` | `true` | 将断言捕获为 trace 操作行——包括 `node:assert` 以及通过/失败的 `expect(...)` 匹配器。设为 `false` 可关闭 |
| `recordOrder` | `boolean` | `false` | 记录每个页面接收 `fetch`/XHR 响应、定时器、动画帧和输入事件的顺序，以及每个命令在其中的位置（每个命令额外调用一次页面），并随保留的测试及 trace 文件一起保存；随后 Replay network 会按该顺序回放（[参见记录页面事件的顺序](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)） |
| `maskInputs` | `boolean` | `true` | 在回放页面中将密码字段的值替换为 `••••`，并在命令行、网络、控制台和 trace 中隐去输入到密码字段中的内容，以及 `Authorization`、`Proxy-Authorization`、`Cookie` 和 `Set-Cookie` 标头的值，live 模式和 trace 模式均适用。`false` 会同时关闭这两项（[参见密码遮蔽](/docs/devtools/dashboard#password-masking)和[机密信息隐去](/docs/devtools/dashboard#secret-redaction)） |
| `maskSelectors` | `string[]` | `[]` | 在回放页面中，额外遮蔽这些 CSS 选择器匹配到的每个元素的文本和值，以及其内部的所有内容 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | 在仪表板和 trace 接收的所有内容中被替换为 `••••` 的值，是对 `maskInputs` 所隐去的已输入密码的补充：包括命令行、控制台、网络、DOM、源码。`{ env: 'NAME' }` 会在启动时从该环境变量读取值；少于 4 个字符的值会被忽略并给出警告（[参见机密信息隐去](/docs/devtools/dashboard#secret-redaction)） |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | 适用于 trace 和 telemetry 模式；在 live 模式下会被忽略并给出警告。在运行结束时通过可选的对等依赖 `@wdio/opentelemetry` 将本次运行的清单推送到 OpenTelemetry。`pushTimeoutMs` 是运行等待推送完成的时长（默认 `30000`）。参见 [OpenTelemetry](/docs/devtools/opentelemetry)。 |

## 测试树 {#test-tree}

侧边栏会在运行时列出每个 spec 的 suite 和测试（以及每个 Cucumber feature 的 scenario 和 step），在 WebdriverIO 9 和 10 上表现相同。

- **重试。** 被重试的测试只占一行。其下一次尝试会原地替换失败的那次，该行显示最终尝试的结果及其重试次数；对于使用 `cucumberOpts.retry` 重试的 Cucumber scenario，次数显示在 scenario 上。失败的尝试仍会被记录，因此支持重试的 `tracePolicy` 取值能够识别它。
- **失败的 Cucumber hook。** Hook 失败不会导致任何 step 失败，因此失败的 `BeforeAll` 或 `AfterAll` 会显示为其 feature 下的一个失败行（`AfterAll` 位于 scenario 下方），失败的 `Before` 或 `After` 会显示为其 scenario 下的一个失败行，并带有该 hook 的错误。每个失败的 hook 各占一行，其标题为它在同一 feature 或 scenario 中同类 hook 里的位置，无论这些 hook 是通过还是失败：即使第一个 `After` hook 通过了，第二个 `After` hook 仍为 `After #2`。当被重试的 scenario 再次运行时，上一次尝试中失败的 hook 会随该次尝试的其余部分一起从树中移除。Mocha 和 Jasmine 的 hook 则交由框架自身的报告处理。

## 运行时快照 {#runtime-snapshot}

该服务新增了一个 `browser.getSnapshot()` 命令，它返回当前页面的 AI 可读无障碍树（`text`），以及一个从短引用（`e1`、`e2`、…）到选择器的 `elements` 映射：

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

它直接读取实时页面，没有 trace 模式的开销。其定位器始终使用可移植的 CSS / XPath，因此文本定位器可能与 trace 播放器 A11y 标签页中显示的 WebdriverIO 风格定位器有所不同。

## 快速开始 {#getting-started}

1. 运行你的 WebdriverIO 测试
2. DevTools UI 会自动在外部浏览器窗口中打开
3. 测试立即开始执行，并实时可视化展示
4. 查看实时浏览器预览、测试进度和命令执行情况
5. 首次运行完成后，使用播放按钮重新运行单个测试或测试套件
6. 随时点击停止按钮以终止正在运行的测试
7. 在工作台标签页中浏览操作、元数据、控制台日志和源代码

## 功能 {#features}

详细了解 WebDriverIO DevTools 的各项功能：

- **[交互式测试重新运行与可视化](/docs/devtools/wdio/interactive-test-rerunning)** - 实时浏览器预览与测试重新运行
- **[保留与重新运行（对比）](/docs/devtools/wdio/preserve-and-rerun)** - 为失败的测试创建快照，重新运行它，并并排比较两次运行的差异
- **[多框架支持](/docs/devtools/wdio/multi-framework-support)** - 支持 Mocha、Jasmine 和 Cucumber
- **[控制台日志](/docs/devtools/wdio/console-logs)** - 捕获并检查浏览器控制台输出
- **[网络日志](/docs/devtools/wdio/network-logs)** - 监控 API 调用和网络活动
- **[元数据](/docs/devtools/wdio/metadata)** - 每个浏览器会话的 capabilities、环境和计时信息
- **[TestLens](/docs/devtools/wdio/testlens)** - 通过智能代码导航跳转到源代码
- **[会话录屏](/docs/devtools/wdio/screencast)** - 自动录制浏览器会话视频
- **[Trace 模式](/docs/devtools/wdio/trace-mode)** - 无界面的捕获方式，生成可移植的 `trace.zip` 产物（不打开 UI 窗口）；支持 `zip` 和 `ndjson-directory` 输出格式、按会话/spec/测试的粒度、支持重试的保留策略，以及可选的密集 `filmstrip`，均可在官方的 `show-trace` 播放器中查看。`DEVTOOLS_CAPTURE_TIMING=1` 会报告捕获时间的消耗分布；参见[测量捕获开销](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Trace 播放器 {#trace-player}

使用 `mode: 'trace'` 录制的 trace 可在官方的 `show-trace` 播放器中打开（`npx show-trace path/to/trace.zip`）——支持 DOM 时间回溯、A11y 标签页与拾取定位器的元素覆盖层、带有 Copy-for-LLM 的 Transcript 标签页、Errors / Console / Network / Source 标签页，以及可拖动的时间线（密集胶片条、Cucumber Scenario → Step 嵌套）。

完整的使用说明及其他兼容的查看器，请参见 **[Trace 播放器](/docs/devtools/trace-player)** 页面。

## Allure 报告 {#allure-reporting}

当配置中包含 `@wdio/allure-reporter` 时，trace 模式的产物（trace zip，以及在 `traceGranularity: 'test'` 下每个测试的截图和视频）会自动附加到 Allure 报告中，并且 `emitArtifactsManifest` 会自动启用。

有关附件的详细信息以及报告器的 step 静默选项，请参见 **[Allure 集成](/docs/devtools/allure)**。

## OpenTelemetry {#opentelemetry}

设置 `otel` 后，运行结束时会将每次测试尝试作为 span 推送到 OpenTelemetry 后端。它需要安装 `@wdio/opentelemetry`（可选的对等依赖），并可在 trace 和 telemetry 模式下使用。

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Collector 设置、回放链接和 CLI 的说明请参见 [OpenTelemetry](/docs/devtools/opentelemetry) 页面。