---
id: trace-mode
title: 追踪模式
description: "使用 DevTools 追踪模式以无头方式捕获追踪产物，并配置格式、粒度、保留策略、截图、视频和断言。"
---

无头捕获路径——不会打开任何 DevTools UI 窗口。会话结束时，适配器会将追踪产物写入 `test-results/` 文件夹：对于 WebdriverIO，该文件夹位于 `outputDir`（或 `rootDir`）下；对于 Selenium 和 Nightwatch，位于测试文件旁边，若不可用则回退到配置目录，再回退到当前目录。对于 `session` / `spec` 粒度，产物为 `trace-<sessionId>.zip`（或 `trace-<sessionId>/` 目录）；对于 `test` 粒度，每个测试都有自己的子文件夹（参见 [Trace granularity](#trace-granularity--tracegranularity)）。该产物是可移植的，包含离线回放、AI 代理比对或任何更偏好文件而非实时 UI 的使用方所需的全部内容。

追踪模式与**实时模式互斥**。每个会话只能选择其一：交互式调试的人员需要实时模式；比对运行结果的代理或收集产物的 CI 机器人需要追踪模式。

## 启用 {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // optional; 'zip' (default) | 'ndjson-directory'
    }
  ]
]
```

追踪模式需要 WebDriver BiDi（Chrome 114+、Firefox 130+），WebdriverIO 会自动启用它。

当某个 worker 结束时，无论 `logLevel` 如何设置，WebdriverIO 服务都会打印其保留的每个追踪的路径：

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

被 [`tracePolicy`](#retention--tracepolicy) 判定不保留的追踪既不会被写入，也不会被打印。

如需试用，可通过 `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha` 以追踪模式运行 mocha 示例；添加 `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` 可实现按测试保留。配置文件为 [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts)。

Selenium 和 Nightwatch 提供相同的追踪管道——有关框架特定的启用语法，请参阅各自的适配器页面：[Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode)。

## 产物中包含什么 {#whats-inside-the-artifact}

| 文件 | 内容 |
|---|---|
| `trace.trace` | NDJSON 格式的 `context-options` + `before` / `after` 操作事件；每条记录一行。此外，为按操作渲染页面的查看器，每个操作还有一个 `frame-snapshot` 事件：一个包含该操作截图的页面，其 `resourceOverrides` 将其映射到 `resources/` 下的文件，而不是再次存储该图像 |
| `trace.network` | HAR 风格的网络条目，每行一个；从页面 Resource Timing 缓冲区读取的条目（无 BiDi，例如 Safari 或 Appium）带有 `_source: "resource-timing"` 和 `_resourceType` |
| `trace.mutations` | 支撑 DOM 时间回溯的 NDJSON DOM 变更流；若未捕获任何内容则省略 |
| `transcript.md` | 人类/LLM 可读的 Markdown 摘要，包含耗时、选择器和值注释 |
| `resources/page@<id>-<ts>.png`（或 `.jpeg`） | 每个面向用户的操作时拍摄的截图，按其实际图像格式命名 |
| `resources/page@<id>-<ts>-elements.json` | 该操作时可交互元素的扁平列表 |
| `resources/page@<id>-<ts>-snapshot.txt` | 按深度缩进的无障碍树快照（对 AI 友好） |
| `resources/<sha1>.png`（或 `.jpeg`） | 密集胶片帧，按内容寻址，按其实际图像格式命名 |
| `resources/src@<sha1>.txt` | 为 Source 标签页捕获的测试源码 |
| `resources/<sha1>` | 网络响应体，以及页面使用的样式表和字体（参见 [`traceResources`](#stylesheets-and-fonts-traceresources)），按内容寻址 |
| `page-resources.ndjson` | 已存储样式表和字体的索引，每个 URL 一行；若未存储任何内容则省略 |

### 什么算作"操作" {#what-counts-as-an-action}

命令在生成追踪条目之前会经过一个允许列表过滤。会进入追踪的示例：

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`、`clear`、`selectByVisibleText`、……

定位器解析（`$`、`$$`、`findElement(s)`）、Selenium 的 `executeScript` 轮询以及 `setValue` 内部触发的 `clearValue` 被刻意排除：它们并不代表面向用户的意图，只会给时间线增加噪音。显式等待（`waitFor*`、`waitUntil`、Nightwatch 的 `waitForElement*`、Selenium 的 `driver.wait`、Python 的 `WebDriverWait`；参见 [Waits](#waits)）、元素读取（`getText`、`isDisplayed`、……）、诸如 `getTitle` 的页面读取以及 `execute` 则会出现。允许列表为 [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts) 中的 `ACTION_MAP`。

### 哪些操作会捕获页面 {#which-actions-capture-the-page}

追踪模式下的操作行会携带一份页面捕获：截图、无障碍树和元素列表，在原生应用上还包括页面源码。每次捕获都需要通过驱动程序读取页面，因此每个适配器只对可能改变页面的命令进行捕获。读取和等待（`getText`、`isDisplayed`、`waitForDisplayed`、……）以及断言不进行捕获：它们的行仍会出现在追踪中，并显示最后一个进行了捕获的命令的捕获内容。每个测试的第一个被追踪命令即使是读取也会被捕获，这样以读取开始的测试也有帧可供显示（在 Nightwatch 的 `describe`/`it` 接口上，是每个模块的第一个命令）。

Selenium、Nightwatch 和 Python 会捕获所有其他命令，包括那些不在允许列表中但可能引起导航的命令（`executeScript`、`actions`、Nightwatch 的 `submitForm`），并且当测试最后一次捕获之后还有读取时，会在测试结束时再进行一次捕获，因此在引起导航的点击之后进行的读取会显示点击所导向的页面。

### 等待 {#waits}

测试中编写的一个等待即为一行，按其等待的内容命名：等待元素定位器时为针对其选择器的 `Element.waitForExist`，等待元素可见性时为 `Element.waitForDisplayed`，等待任何其他条件时为 `Browser.waitForFunction`。该行在等待开始时即出现，并在等待结束时更新，因此实时仪表板会将长时间的等待显示为正在运行，而不是等其结束后才列出。超时的等待是一个携带超时信息的失败行，出现在 Actions 列表、Errors 标签页和追踪中。

等待条件发出的命令嵌套在其行下，每个不同的调用一行，而不是每次轮询一行，实时仪表板和追踪播放器均如此。它们默认折叠，当等待失败或包含所选行时会自动展开。等待旁边的展开箭头是一个独立的按钮，因此可以用键盘访问（`Enter` 或 `Space` 展开或折叠），而在该行上按 `Enter` 仍会选中该等待。在另一个等待的条件内启动的等待会嵌套在该等待之下。

在等待通过之前失败的、位于该等待之下的命令（例如对稍后才出现的元素执行的 `getText`）是等待重试跳过的一次轮询，而不是失败：它显示为中性状态，错误信息位于工具提示中，不会展开该等待，也不会计入 Errors 标签页、复制的失败信息和追踪的错误中。在超时的等待之下，相同的命令会保留其错误，因为最后一次轮询正是超时的原因。

各适配器显示的内容：

| 适配器 | 等待 | 嵌套在等待之下 |
|---|---|---|
| WebdriverIO | `waitUntil` 和 `waitFor*` 系列 | `waitUntil` 条件发出的命令，以及元素等待的轮询（例如 `isExisting`）。 |
| Nightwatch | `waitUntil` 和 `waitForElement*` 系列 | `waitUntil` 条件发出的命令。`waitForElement*` 行没有子项：Nightwatch 通过其自身的传输层轮询元素，插件无法看到。 |
| Selenium（JavaScript） | `driver.wait(...)`。`until.elementLocated` 是针对其定位器的 `waitForElementLocated`（`Element.waitForExist`），`until.elementIsVisible` 是 `waitForElementVisible`（`Element.waitForDisplayed`），其他任何条件都是 `wait`（`Browser.waitForFunction`），并以条件的描述作为标签。 | 条件发出的命令。元素等待的 `findElement(s)` 轮询会在实时仪表板中嵌套显示，但与所有定位器查找一样不会进入追踪。 |
| Selenium（Python） | `WebDriverWait(...).until(...)` 和 `until_not(...)`。`EC.presence_of_element_located` 是 `waitForElementLocated`（`Element.waitForExist`），`EC.visibility_of_element_located` 是 `waitForElementVisible`（`Element.waitForDisplayed`），其他任何条件（包括所有 `until_not`）都是 `wait`（`Browser.waitForFunction`），并以条件作为标签（`expected_conditions` 条件以其名称和参数表示）。 | 与 JavaScript 相同。 |

## 输出格式 — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // default: 'zip'
}
```

- **`zip`**（默认）——位于 `test-results/trace-<sessionId>.zip` 的单个归档文件。
- **`ndjson-directory`**——相同的文件解压到 `test-results/trace-<sessionId>/` 中。对于希望直接 grep / 流式读取 NDJSON 的脚本或代理类使用方，可省去一次解压步骤。

`zip` 可在官方的 [`show-trace` 播放器](/docs/devtools/trace-player) 或位于 trace.webdriver.io 的[托管播放器](/docs/devtools/trace-player#hosted-player)中打开；`ndjson-directory` 追踪可在其他兼容的追踪查看器中打开，或先将其压缩为 zip 后再在 `show-trace` 中打开。

## 追踪粒度 — `traceGranularity` {#trace-granularity--tracegranularity}

一次运行产生多少个追踪产物：

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // default: 'session'
}
```

| 值 | 输出 |
|---|---|
| `session`（默认） | 每个 worker/会话一个追踪——`test-results/trace-<sessionId>.zip`。 |
| `spec` | 每个 spec 文件一个追踪，位于 `test-results/trace-<spec>-<hash>-<sessionId8>.zip`。更小，更易于浏览。 |
| `test` | **每个测试**一个追踪，各自位于单独的文件夹中：`test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`。 |

对于 `test` 粒度，文件夹名由 spec 文件的基本名称、测试标题的 slug、浏览器以及重试时的 `-retry<N>` 后缀组成——例如 `test-results/login_e2e-logs-in-chrome/trace.zip`，第一次重试则位于 `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`。按测试生成的追踪最易于浏览，最好与保留策略搭配使用，以便只写入你关心的追踪。

使用 `npx show-trace test-results/` 一次性打开整个运行：播放器会列出每个测试及其结果，失败的测试排在前面（参见 [Opening a whole run](/docs/devtools/trace-player#opening-a-whole-run)）。

## 保留策略 — `tracePolicy` {#retention--tracepolicy}

默认情况下会保留所有追踪（`'on'`）。若只想保留有价值的追踪——非常适合与 `traceGranularity: 'test'` 搭配：

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // default: 'on'
}
```

| 策略 | 在以下情况下保留追踪…… |
|---|---|
| `'on'`（默认） | 始终——写入所有追踪。 |
| `'retain-on-failure'` | 测试的**最终**尝试失败。先失败后通过的重试序列最终结果为 `passed`，因此*不会*保留——你不会过度保留最终变绿的不稳定测试。 |
| `'retain-on-first-failure'` | **第 0 次尝试**失败，无论之后的重试是否通过。 |
| `'on-first-retry'` | 测试至少被重试过一次（存在第 1 次尝试）。 |
| `'on-all-retries'` | 存在任何重试尝试（尝试次数 ≥ 1）。 |
| `'retain-on-failure-and-retries'` | 最终尝试失败**或**测试被重试过。 |

未被保留的片段会被判定丢弃，永远不会写入磁盘。感知重试的策略依赖于适配器按重试稳定的测试 id 维护的逐次尝试**结果台账**，因此 `retain-on-failure` 和 `retain-on-first-failure` 会评估正确的尝试。若运行器未提供逐次尝试的重试信息，则除 `retain-on-failure` 外的所有策略都会降级为 `retain-on-failure`；未观察到任何结果的运行（例如普通的独立脚本）会**失败开放**并保留追踪，而不是冒险丢弃你需要的追踪。

> 感知重试的保留策略已在 **WebdriverIO**（mocha / cucumber）和 **Selenium**（mocha）上进行了端到端验证。对于 **Nightwatch**，`retain-on-failure` 可以正常工作，但其他感知重试的策略会降级为它，因为 Nightwatch 的 `--retries` 会在内部重新运行测试用例，而不会重新触发每个测试的钩子。WDIO 的跨进程 `specFileRetries` 也不在（按 worker 维护的）台账范围之内。具体细节请参阅 [Nightwatch 适配器页面](/docs/devtools/nightwatch#trace-mode)。

## 密集胶片 — `filmstrip` {#dense-filmstrip--filmstrip}

**默认情况下**，追踪会录制**密集、连续**的屏幕录像，使播放器能够平滑地拖动播放，而不是逐帧跳跃。密集帧与每个操作的帧（携带 DOM 快照）并存。设置 `filmstrip: false` 可仅为每个操作录制一帧——追踪更小，且没有连续录制器：

```ts
{
  mode: 'trace',
  filmstrip: false // opt out — one frame per action (default is true)
}
```

- 密集帧是与每个操作的帧（携带 DOM 快照）**并存**添加的，因此不会丢失任何 DOM 数据——当存在密集帧时，它们会取代稀疏的逐操作胶片用于拖动浏览。
- 帧在导出时会被精简（间隔 ≥100 ms）并按内容寻址，因此相同的帧（静态等待）会合并为一个资源。实时会话缓冲区受 `screencast.maxBufferFrames` 限制（默认 2000）。
- 录制使用屏幕录像录制器——在 Chrome/Chromium 上使用 CDP 推送，在其他浏览器上使用截图轮询。在非 Chrome 浏览器上，轮询会发出大量 `takeScreenshot` 命令；请搭配报告器的步骤静默选项使用（参见 [Allure Integration](/docs/devtools/allure)）。
- 当某个命令或逐操作捕获占用驱动程序时，轮询录制器会跳过一次计时，因此其轮询不会排在测试之前。一旦最新帧已过去三个间隔，它仍会进行轮询，因此最长间隔约为三个间隔加一次截图，但绝不会在点击、输入或捕获期间进行。每次逐操作捕获的截图都会被保留为一帧。
- Python 适配器没有轮询录制器。在没有推送屏幕录像的情况下（原生应用、Safari、Firefox），其胶片由被捕获命令的截图构成，加上 `WebDriverWait` 发出的每个返回命令的一帧、其他读取最多每 200 ms 一帧，以及测试结束时的捕获作为最后一帧。

`filmstrip` 在所有三个适配器（WebdriverIO / Selenium / Nightwatch）上均可用。

## 样式表和字体：`traceResources` {#stylesheets-and-fonts-traceresources}

默认情况下，追踪会存储其页面所使用的样式表和字体，播放器会使用归档中的这些资源回放页面，而不是从被测站点加载。因此，即使站点发生变化，或查看者无法访问该站点，回放的页面也会呈现相同的效果。图片仍从站点加载。

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (default) | 'none'
}
```

- **`'styles'`**（默认）存储每个归档中页面引用的样式表和字体，每个资源按内容哈希只存储一次，每个资源上限为 1 MiB，每个归档上限为 8 MiB。超出上限的资源从站点回放。
- **`'none'`** 不存储任何内容，回放的页面在运行时从站点加载其样式表和字体。

页面收集器从浏览器的 HTTP 缓存中读回每个资源，跨域资源仅在站点允许 CORS 时读取（无法再次读取的同源样式表会回退到其解析后的规则），并且追踪会在网络行中排除这些读取。实时模式不会读回任何内容。

Python 适配器同样会存储它们：可通过 `--devtools-trace-resources none`、ini 键 `devtools_trace_resources = none`、`DEVTOOLS_TRACE_RESOURCES=none` 或 `enable(trace_resources="none")` 关闭。它需要的后端版本至少与适配器固定的版本一样新；较旧的后端不会存储任何内容。

不涵盖的内容：

- 图片、媒体以及来自跟踪主机的样式表或字体始终从站点回放，超出大小上限的内容或服务器未发送 CORS 头的跨域样式表也是如此。
- 收集器的读取发生在被测页面中，因此页面可以看到它们：它们会出现在页面自身的 `PerformanceObserver` 和 Resource Timing 缓冲区中，因此真实用户监控脚本可能会上报它们，且 Service Worker 会像处理其他任何 fetch 一样响应它们。
- 服务器因 CORS 拒绝的跨域读取会使浏览器在页面控制台中记录一条 CORS 错误，追踪会记录该错误。
- 只有在确定是读取时才会丢弃网络行。没有浏览器自身开始时间的行，或浏览器标记为样式表或字体加载的行会被保留，因此读取偶尔可能会以第二行的形式出现。
- 原生应用没有文档，因此不会存储任何内容。

## 按测试截图和视频 — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

在 `traceGranularity: 'test'` 下，每个测试还可以生成独立的截图和/或按测试的视频片段，沿用熟悉的失败时截图/录像的使用方式：

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (default) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (default) | any tracePolicy value
}
```

| 选项 | 值 | 行为 |
|---|---|---|
| `screenshot` | `'off'`（默认）· `'on'` · `'only-on-failure'` | `'on'` 在每个测试后捕获；`'only-on-failure'` 仅在测试失败后捕获。PNG 格式。 |
| `video` | `'off'`（默认）· 任意 `tracePolicy` 值 | 持续录制屏幕录像，并按照与 `tracePolicy` 相同的保留语义保留每个测试的片段。WebM 格式；编码需要 `PATH` 上有 `ffmpeg`。设置非 `off` 值会自动启动录制器——无需同时设置 `filmstrip` 或 `screencast.enabled`。 |

两者都仅在追踪模式 + `traceGranularity: 'test'`（它们所附加的按测试范围）下生效。在更粗的粒度下它们不执行任何操作。

- **WebdriverIO**——`screenshot` / `video` 是服务选项；当存在 `@wdio/allure-reporter` 时会内联附加到 Allure。
- **Selenium**——其 `DevToolsOptions` 上的相同选项；当 Allure 运行器适配器处于活动状态时，通过 `allure-js-commons` 内联附加到 Allure。
- **Nightwatch**——**仅生成**：文件会写入追踪输出目录（并在清单中列出），但不会内联附加到 Allure——Nightwatch 没有实时的 Allure 附加 API。参见 [Trace Mode Limitations](/docs/devtools/limitations)。

> `screencast.enabled` 是单独的**实时模式**连续 `.webm` 录制，在追踪模式下会被忽略。在追踪模式下请使用 `filmstrip`（将密集帧写入追踪）或按测试的 `video`；屏幕录像调优字段（`quality`、`maxWidth`、`pollIntervalMs`、……）仍适用于实际运行的录制器。

## 产物清单 — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

在追踪旁边写入 `devtools-artifacts-<sessionId>.json`——这是一个通用索引，供报告器和 CI 用来发现生成的产物（每个追踪 / 截图 / 视频，以及每个测试的状态）：

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // default: off; auto-on when Allure is detected
}
```

- **默认关闭。** 当检测到 Allure 报告器时会**自动启用**——即配置中存在 WebdriverIO 的 `@wdio/allure-reporter`，或存在活动的 Selenium `allure-js-commons` 运行时。
- **Nightwatch 需手动启用**：它没有可用于自动检测的实时 Allure 信号（`nightwatch-allure` 是事后处理的），因此永远不会自动启用——如需清单，请显式设置。

清单格式版本为 2（`manifestVersion: 2`）。产物路径相对于清单所在目录，因此该目录可以移动；位于另一个 Windows 驱动器上的路径保持为绝对路径。决定测试结果的那次尝试带有 `final: true`。位于运行工作目录下的 `specFile` 以相对于该目录的形式存储，位于其外部的则保持适配器报告的原样，因此仍可能是绝对路径。在没有 `TRACEPARENT` 的情况下，同一测试的每次尝试共享一个由 `DEVTOOLS_RUN_ID` 和测试 uid 派生的追踪 id。字段级参考：[`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts)。

## 断言 — `captureAssertions` {#assertions--captureassertions}

断言会作为一等操作行出现在追踪中（默认开启；设置 `captureAssertions: false` 可关闭）：

- **`node:assert`**——在所有三个 JavaScript 适配器中被捕获为 `assert.<method>` 行。Python 适配器以相同方式捕获 Python 自身的 `assert` 语句；参见 [Selenium → Assertions](/docs/devtools/selenium#assertions) 的 Python 标签页。
- **WebdriverIO `expect`**——通过*和*失败的 `expect(...)` 匹配器（`expect($el).toHaveText(...)`、`toBeExisting()`、……）都会显示为 `expect.<matcher>` 行，携带期望值、元素的源码位置和快照；匹配器内部的轮询命令会被抑制，只显示断言本身。对普通值的 `expect`（`expect(text).toContain('x')`）会运行从 Jest 打包的匹配器，它不会触发 WebdriverIO 的任何断言钩子；无论通过还是失败，它仍然是一个 `expect.<matcher>` 行，位于 `expect` 调用处，失败时会携带匹配器的消息。这涵盖全局 `expect` 和 `import { expect } from '@wdio/globals'`；`waitUntil` 条件中的 `expect` 会嵌套在该等待的行下，作为每次轮询都会替换的一行。在 expect-webdriverio 8.1.0 及以下版本中，传入自身选项的元素或浏览器匹配器（例如 `toHaveText('x', { wait: 0 })`）同样不会触发钩子；它仍会合并到其所执行的读取中，作为一个 `expect.<matcher>` 行。
- **Nightwatch `browser.assert.*` / `browser.verify.*`**——原生断言显示为 `assert.<m>` / `verify.<m>` 行。

通过的断言显示为绿色；失败的断言显示为红色并附带错误消息。

断言行会指明其所涉及的元素，因此选中它会在快照中框出该元素。`node:assert` 调用（或 Python 的 `assert`）接收的是值而不是元素，因此其元素来自断言值被读取的位置：`assert.equal(await heading.getText(), 'Secure Area')` 指明 `heading` 的选择器，来自任何其他元素读取（包括 `getHTML` 和 `getComputedRole`）的值也是如此。只有在同一测试（或 Cucumber 场景）中较早进行的读取才算数，而从页面本身而非元素读取的值（例如标题或 URL）不会指明任何元素，即使某个元素的文本与之相同：`assert.notEqual(await browser.getTitle(), 'Secure Area')` 不会框出任何内容。WebdriverIO 的 `browser.getTitle()` 是一个独立的 `Page.getTitle` 行，而 `expect(browser).toHaveTitle(...)` 会合并到该读取中，作为一个 `expect.toHaveTitle` 行。

## 测量捕获开销 {#measuring-capture-cost}

追踪模式的运行比实时模式慢，因为对于每个被捕获的操作，适配器都会通过驱动程序读取页面：url、标题、无障碍树、元素列表和截图。原生应用没有这些页面读取：其捕获是一张截图加上页面源码，元素列表和无障碍树由页面源码构建，而页面源码是开销较大的那一半（约占 Android 捕获的一半，以及 iOS 捕获的大部分）。在追踪模式运行时设置 `DEVTOOLS_CAPTURE_TIMING=1` 即可查看时间花在了哪里：

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

写入追踪时，运行会向 stderr 打印一个表格，列出每种读取的次数、总计、中位数、p95 和最大值，以及运行的挂钟时间中有多少用于捕获，并将原始记录（每次捕获一行）追加到追踪旁的 `capture-timing-<pid>.ndjson` 中（每个 worker 进程一个文件）。每条记录会指明命令以及触发捕获的原因：`action` 表示用户命令，`wait-poll` 表示等待发出的命令，`matcher-poll` 表示在 WebdriverIO `expect` 匹配器轮询期间进行的捕获，`final` 表示 WebdriverIO 对最后一个操作结果的捕获。

- JavaScript 适配器会同时发出一次捕获的所有读取，驱动程序按顺序处理它们，因此一次读取从发出到完成的时间包含了排在其前面的读取的等待时间。`svc` 列减去了该等待时间，给出读取自身的开销；`process` 是将读取结果转换为快照的进程内步骤，`capture` 是整个捕获过程。
- 在没有 CDP 屏幕录像的情况下（Safari、Appium），[`filmstrip`](#dense-filmstrip--filmstrip) 录制器每 200 ms 轮询一次截图，与捕获共享驱动程序。最后一行 `filmstrip recorder:` 会统计其拍摄的截图数量及其从发出到完成的时间、其跳过的计时次数及原因（`driver busy`：某个命令或捕获占用了驱动程序；`fresh frame`：不到一个间隔前拍摄的捕获截图已作为帧；`shot in flight`：其上一次截图尚未响应），以及它将多少逐操作捕获截图保留为帧。CDP 推送模式不拍摄截图，也不打印该行。
- Python 适配器一次只读取一项内容，并以相同的记录格式为截图和两次页面读取计时。它只为进行捕获的命令计时；在原生应用上它读取截图和页面源码，仅用于胶片的帧不计时。

该变量仅用于测量：捕获方式不会有任何不同，未设置时不会计时或写入任何内容。它在每个适配器上的工作方式都相同。

## 移动端测试 {#mobile-testing}

Appium 会话在实时模式和追踪模式下都会被捕获。区分依据是 capabilities 中的**浏览器名称**，而不是设备：

- **移动 Web**（Android 上的 Chrome、iOS 上的 Safari）：与桌面端相同的基于 DOM 的快照管道。
- **原生应用**（无 `browserName`）：注入页面的 DOM 脚本会被屏蔽；改为由 Appium XML 树为快照序列化器提供数据。
- **混合应用**：只有 WebdriverIO 会跟随会话进入其 webview；其他适配器根据启动时的 capabilities 做出判断。

追踪的 `context-options` 会记录平台、型号和操作系统版本，以便查看器正确标注帧。使用 `pnpm demo:wdio:mobile`（以及 `:selenium:mobile`、`:nightwatch:mobile`、`:python:mobile`）运行示例。完整参考请参阅 **[Mobile Testing](/docs/devtools/mobile)**。

## 查看产物 {#viewing-the-artifact}

在官方的 **[Trace Player](/docs/devtools/trace-player)** 中打开追踪——即以专用只读播放器模式运行的 WebdriverIO DevTools UI：

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
npx show-trace test-results/              # every zip under a folder, listed by test
```

播放器为你提供 DOM 时间回溯、A11y 标签页和定位器拾取覆盖层、带有 Copy-for-LLM 功能的 Transcript 标签页、Errors / Console / Network / Source 停靠标签页，以及可拖动的时间线。同一个可移植的 `.zip` 也可以在其他独立追踪查看器以及 Allure 报告的内嵌查看器中打开。完整的演练、功能和键盘快捷键请参阅 **[Trace Player](/docs/devtools/trace-player)** 页面。

若想无需安装任何东西即可打开追踪，或分享追踪链接，请使用位于 [trace.webdriver.io](https://trace.webdriver.io) 的[托管播放器](/docs/devtools/trace-player#hosted-player)：它在你的浏览器标签页中解析 zip，不会上传任何内容；可通过 `?trace=<url>` 从 URL 打开 zip；并且[链接](/docs/devtools/trace-player#links)可以指定要打开的操作和标签页。

## A11y 标签页中的定位器 {#locators-in-the-a11y-tab}

每个适配器附带的 `show-trace` bin 会在 DevTools 播放器中打开同一个归档，该播放器额外提供一个 **A11y 标签页**：即每个操作捕获的无障碍树，点击某一行即可复制该元素的定位器。

这些定位器采用录制所用运行器自身的语法编写，因此可以直接粘贴到生成该追踪的框架中。仅通过文本识别的元素在 WebdriverIO 下是 `a*=Logout`，在 Selenium 下是 `//a[contains(., "Logout")]`——并标注解析它的调用 `By.xpath()`。Nightwatch 优先使用原生 CSS 定位器，例如 `button[type="submit"]`，因为它是唯一在默认 CSS 策略下读取裸选择器字符串的运行器，只有在不存在唯一 CSS 定位器时才回退到 XPath（标注为 `useXpath()` / `locateStrategy: 'xpath'`）。其他所有定位器都是可移植的 CSS。

供 LLM / 代理使用时，请直接读取 `transcript.md`——它是包含选择器和值的操作的精简 Markdown 呈现。

## 了解更多 {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)**——完整的 `show-trace` 播放器演练、功能和键盘快捷键。
- **[Allure Integration](/docs/devtools/allure)**——追踪 / 截图 / 视频产物如何附加到 Allure 报告。
- **[Cross-Framework Support](/docs/devtools/cross-framework)**——各适配器的功能矩阵（WebdriverIO / Selenium / Nightwatch）。
- **[Trace Mode Limitations](/docs/devtools/limitations)**——追踪模式跳过的内容以及各适配器的已知差距。
- **[Configuration Reference](/docs/devtools/reference)**——所有选项一览。