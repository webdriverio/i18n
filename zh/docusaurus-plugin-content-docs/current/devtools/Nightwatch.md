---
id: nightwatch
title: Nightwatch DevTools
description: "无需修改测试即可将 DevTools 调试界面添加到 Nightwatch 测试套件中，并配置屏幕录制、BiDi 捕获和 trace 模式。"
---

[WebdriverIO DevTools](https://github.com/webdriverio/devtools) 的 Nightwatch 适配器，用于在不修改测试的情况下调试 Nightwatch.js 测试：提供实时仪表板和可回放的 trace 文件，其中包含每个步骤的截图，在浏览器中还包含 DOM、网络请求和控制台，在原生 Appium 应用中则包含元素树。

要找出测试失败的原因（无论是在本地机器上失败还是仅在 CI 中失败），请参阅[调试 Nightwatch 测试](/docs/devtools/debug-nightwatch-tests)。本页是所有设置和选项的参考文档。

## 安装 {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

需要 Node.js 22.23.4+、24.22.1+ 或 26.15.1+，以及 Nightwatch 3 或更高版本。如需使用 Cucumber，必须在项目中安装 `@cucumber/cucumber`；适配器使用你项目中的副本，而不是自带打包一份。

## 设置 {#setup}

### 标准 Nightwatch（mocha 风格） {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Required for network request capture
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

像往常一样运行测试——DevTools 界面会自动在新的浏览器窗口中打开：

```bash
nightwatch
```

> 无需对测试文件做任何修改。

在 live 模式下，测试结束后运行仍会保持打开，以便你查看结果。关闭 DevTools 窗口即可结束运行，或按 Ctrl+C 退出并保留窗口打开。

### Cucumber / BDD {#cucumber--bdd}

在导入主导出的同时导入 `cucumberHooksPath`，并将其传给 Cucumber 的 `require` 选项。这会注册 `Before` / `After` 场景钩子以及 `BeforeStep` / `AfterStep` 步骤钩子，其行为与 WebdriverIO 服务的 `beforeScenario` / `afterScenario` 一致。一个在退出前执行的 `After` 钩子会在浏览器会话仍然存活时写出每个场景的 trace。

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- 注册 DevTools Cucumber 钩子
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## 配置选项 {#configuration-options}

| 选项 | 类型 | 默认值 | 描述 |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools 后端服务器的端口。如果端口已被占用则自动递增。 |
| `hostname` | `string` | `'localhost'` | 后端服务器绑定的主机名。 |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | 按会话录制 `.webm` 视频，仅限 live 模式。在 trace 模式下请使用 `filmstrip` / `video`。参见下文的[屏幕录制](#screencast)。 |
| `bidi` | `boolean` | `false` | 启用 WebDriver BiDi 捕获浏览器控制台、JS 异常和网络。需要在 capabilities 中设置 `webSocketUrl: true`，并使用支持 BiDi 的 chromedriver。连接后，按命令获取的 Chrome 性能日志网络路径会被关闭，以避免请求重复。 |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` 打开 DevTools 界面；`trace` 跳过界面，改为写出可移植的产物；[`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) 只写出产物清单，不生成 trace。参见 [Trace 模式](/docs/devtools/wdio/trace-mode)。 |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Trace 产物的布局。仅在 `mode: 'trace'` 时生效。 |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 每个会话 / spec 文件 / 测试生成一个 trace。`'test'` 会将每个 trace 写入 `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`。仅在 `mode: 'trace'` 时生效。参见 [Trace 模式](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)。**注意：** BDD `describe/it` 接口会合并为单个会话范围的切片（参见[按测试切片](#per-test-slicing--the-bdd-describeit-caveat)）。 |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 保留哪些 trace。与 `traceGranularity: 'test'` 搭配使用。仅在 `mode: 'trace'` 时生效；在 trace 模式之外设置会输出警告。**注意：** 在 Nightwatch 上只有 `'retain-on-failure'` 是可靠的。其他与重试相关的策略都会降级为它，因为 `--retries` 会在内部重新运行测试用例，而不会重新触发插件的按测试钩子。 |
| `filmstrip` | `boolean` | `true` | 将密集、连续的屏幕录制胶片条记录到 trace 中，以便在 trace 播放器中拖动回放，而不仅仅是每个操作一帧。会在会话期间运行屏幕录制器（在 Nightwatch 上为轮询模式）。当某个命令或某次按操作捕获占用驱动时，轮询录制器会跳过一次轮询（一旦最新帧已经过去三个间隔，它仍会执行轮询，因此最长间隔约为三个间隔加一次截图；但在点击、输入或捕获期间绝不会轮询），并将每次按操作捕获的截图保留为一帧，因此它的轮询不会排在测试之前。仅在 `mode: 'trace'` 时生效。 |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 存储页面使用的样式表和字体，以便播放器从归档中而不是从网站回放它们；`'none'` 则不存储任何内容。图片始终从网站回放。仅在 `mode: 'trace'` 时生效。参见 [Trace 模式](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)。 |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 按测试截图。仅限 trace 模式 + `traceGranularity: 'test'`。**仅生成** —— PNG 写入 trace 输出目录（当 `emitArtifactsManifest: true` 时也写入清单）；不会内联附加到 Allure（见下方说明）。 |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | 按测试的视频片段，按给定策略保留（例如 `'retain-on-failure'`）。仅限 trace 模式 + `traceGranularity: 'test'`。非 `off` 的值会自行启动屏幕录制器——你**无需**同时设置 `filmstrip` 或 `screencast.enabled`。**仅生成** —— `.webm` 写入 trace 输出目录（当 `emitArtifactsManifest: true` 时也写入清单）；不会内联附加到 Allure。 |
| `emitArtifactsManifest` | `boolean` | `false` | 在 trace 旁写出 `devtools-artifacts-<sessionId>.json` 清单（报告器/CI 用来发现已生成产物的通用索引）。**对 Nightwatch 为可选启用** —— 它没有可供自动检测的实时 Allure 信号，因此与 WDIO/Selenium 不同，它永远不会自动启用。仅在 `mode: 'trace'` 时生效。 |
| `captureAssertions` | `boolean` | `true` | 将断言捕获为 trace 操作行 —— 包括 `node:assert` 以及原生的 `browser.assert`/`browser.verify`，含取反的 `.not.*` 匹配器。设为 `false` 可关闭。 |
| `recordOrder` | `boolean` | `false` | 记录每个页面接收其 `fetch`/XHR 响应、定时器、动画帧和输入事件的顺序，以及每个命令在其中的位置（每个命令额外一次页面调用），随保留的测试和 trace 文件一起保存。随后回放网络时会按该顺序回放。参见[记录页面事件的顺序](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)。 |
| `maskInputs` | `boolean` | `true` | 在回放页面中将密码字段的值替换为 `••••`，并在命令行、网络、控制台和 trace 中隐去输入到这些字段的内容以及 `Authorization`、`Proxy-Authorization`、`Cookie` 和 `Set-Cookie` 请求头的值，live 和 trace 模式均适用。`false` 会同时关闭这两项（[参见密码遮盖](/docs/devtools/dashboard#password-masking)和[机密信息隐去](/docs/devtools/dashboard#secret-redaction)） |
| `maskSelectors` | `string[]` | `[]` | 在回放页面中，额外遮盖这些 CSS 选择器所匹配的每个元素的文本和值，以及其中的所有内容。 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | 在仪表板和 trace 接收的所有内容中被替换为 `••••` 的值，作用于 `maskInputs` 隐去的已输入密码之外：命令行、控制台、网络、DOM、源码。`{ env: 'NAME' }` 会在启动时从该环境变量读取值；少于 4 个字符的值会被忽略并输出警告（[参见机密信息隐去](/docs/devtools/dashboard#secret-redaction)） |

> **Nightwatch 不支持内联附加到 Allure。** 其官方的 `nightwatch-allure` 报告器是事后生成的（没有实时附加 API），并且 `allure-js-commons` 的 `attachment()` 在 Nightwatch 运行中不执行任何操作。因此 `screenshot` / `video` 产物会在 trace 输出目录中*生成*（文件，以及当 `emitArtifactsManifest: true` 时的产物清单），但不会附加到 Allure 测试。按测试切片——以及因此生成的这些产物——对 Cucumber 和 exports-object 接口有意义；BDD `describe/it` 接口会合并为会话粒度，因此按测试的控制在那里不起作用。

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## 屏幕录制 {#screencast}

录制浏览器会话的连续 `.webm` 视频。每个 WebDriver 会话都有各自的录制：运行中途的 `browser.end()`，或 Cucumber 中按场景退出浏览器，都会完成当前视频并为下一个会话开始新的录制。最后一段录制在 Nightwatch 的 `after()` 钩子中完成，每段录制都可以从 Screencast 标签页的下拉菜单中选择。

**仅支持轮询模式。** Nightwatch 不像 WebdriverIO（`browser.getPuppeteer()`）和 Selenium（`driver.createCDPConnection`）那样提供稳定的 CDP 访问途径，因此屏幕录制通过以固定间隔请求 WebDriver 截图来捕获帧。请求直接通过 WebDriver HTTP 传输发送，绕过 Nightwatch 的命令队列，因此永远不会排在测试命令之后等待。适用于 Nightwatch 支持的所有浏览器。

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| 选项 | 类型 | 默认值 | 说明 |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | 总开关。 |
| `pollIntervalMs` | `number` | `200` | 截图间隔（毫秒）。值越小视频越流畅，WebDriver 往返次数越多。200 ms ≈ 5 fps。 |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | 在最终 `.webm` 封装之前交给 ffmpeg 编码器的每帧像素格式。在轮询模式下，源截图始终以 PNG 格式捕获，因此该选项**不会**改变捕获方式——只改变编码器每帧接收的格式。 |
| `maxBufferFrames` | `number` | `2000` | 内存中保留的帧数上限。超过上限后，缓冲区会被原地精简，保留第一帧和最后一帧。 |
| `maxWidth` / `maxHeight` / `quality` | - | - | 仅限 CDP 的选项，在轮询模式下被忽略。列出它们是为了与 WDIO/Selenium 适配器保持结构兼容。 |

**前提条件：** `fluent-ffmpeg`（已是该包的运行时依赖）以及 PATH 中的 `ffmpeg` 可执行文件。macOS：`brew install ffmpeg`。Linux：`apt install ffmpeg`。没有 ffmpeg 时录制器仍会运行，但编码步骤会输出警告并跳过写入文件。

**输出：** `nightwatch-video-<sessionId>.webm` 会写入刚运行的测试文件旁的 `test-results/` 文件夹，否则回退到 `nightwatch.conf.*` 所在目录，再回退到 `process.cwd()`。`node_modules/` 下的目录会被跳过；如果所选目录不可写，文件会写入操作系统的临时目录。完整路径会出现在 Nightwatch 日志行 `📹 Screencast video: <path>` 中，视频也会流式传输到仪表板的 Screencast 标签页。

有关完整的屏幕录制功能参考（浏览器支持、三个适配器的输出路径），请参阅[屏幕录制页面](/docs/devtools/wdio/screencast)。

## BiDi 捕获（可选启用） {#bidi-capture-opt-in}

启用 WebDriver BiDi 来捕获浏览器控制台消息、JS 异常和网络请求。与 selenium-devtools 使用的路径相同——两个适配器在 `@wdio/devtools-core` 中共享相同的连接逻辑。

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

你还需要在 capabilities 中设置 `webSocketUrl: true`，以便 chromedriver 真正暴露 BiDi 通道：

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← 启用 BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

连接 BiDi 后，按命令获取的 Chrome 性能日志网络捕获路径会被关闭，以免请求在仪表板中出现两次。页面发出的 `fetch` / `XMLHttpRequest` 调用只会列出一次：它的 BiDi 行带有驱动提供的时间和请求头，同时也带有页面自身补丁读取到的请求体和响应体，而这些是 BiDi 不会报告的。发生重定向的调用，其请求体位于发送时对应的行上，响应体位于最终落地页面对应的行上。页面加载或表单提交的行还带有其响应的 HTML，这些 HTML 通过 WebDriver BiDi 数据收集器从浏览器读取。如果缺少 `webSocketUrl` 或 chromedriver 版本未暴露 BiDi，连接时会输出警告，性能日志回退方案会继续工作。注入的收集器也会列出每个请求，来源是页面自身的两个渠道：`fetch` / `XMLHttpRequest` 调用经过其补丁，带有方法、请求头、状态和请求体；其他所有加载则来自页面的 Resource Timing 缓冲区，带有时间和大小。在 Chrome 上，性能日志随后会原地为这些 Resource Timing 行补充请求头和状态；在 Safari 或任何由 Appium 提供的会话上，它们保持页面所见的样子，不含请求头或请求体，在 Safari 上还不含状态。参见[网络日志](/docs/devtools/wdio/network-logs#without-webdriver-bidi)。

**即使未设置 `bidi: true`，也请设置 `webSocketUrl: true`。** 设置后，适配器会在每个页面的文档开始时注册其页面收集器，从而使 DOM 时间回溯在导航之间保持准确。未设置时，适配器会回退为在每次导航后注入收集器，这可能会错过新页面最初的片刻。

## 直接 WebDriver 读取与远程 Grid {#direct-webdriver-reads-and-remote-grids}

插件进行的某些读取会直接通过 WebDriver HTTP 传输发送给驱动，而不经过 Nightwatch 的命令队列：页面收集器的探测和数据提取、按操作的快照探测和截图、屏幕录制的截图，以及在未使用 BiDi 的会话中 Chrome 的性能日志。在测试命令运行期间通过队列发出的命令会成为该命令的一部分，并导致其 `await` 在命令完成之前返回，因此这些读取从不加入队列，也绝不会截断测试命令。

它们使用 Nightwatch 自身配置的连接：当设置了 `webdriver.ssl`，或未设置但端口为 443 时使用 https，并使用来自 `webdriver.username` 和 `webdriver.access_key` 的基本认证。因此，使用 https 或需要凭据的远程 Grid 无需为插件做额外配置。

## Trace 模式 {#trace-mode}

无界面的捕获路径——不会打开 DevTools 界面窗口。会话结束时，适配器会将可移植的 `trace-<sessionId>.zip`（或目录）写入 `test-results/` 文件夹（位于解析出的测试 / 配置目录旁），其结构与 WebdriverIO 的 trace 产物相同。

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // 可选；默认为 'zip'
})
```

### 粒度与 Cucumber {#granularity-and-cucumber}

`traceGranularity` 决定一个产物涵盖的范围——`'session'`（默认）、`'spec'` 或 `'test'`。

Nightwatch 会在每个 Cucumber 场景后退出浏览器。`'session'` trace 会跨越这些场景：整个运行生成一个 zip，每个场景嵌套在其所属的 feature 下。`'test'` 为每个场景在其各自的文件夹中写出一个 zip，这是 Cucumber 推荐的方式——产物更小，而且 `tracePolicy` 的保留规则正是基于这一粒度。

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // 每个 Cucumber 场景一个 trace
})
```

在 BDD `describe/it` 接口上，`'test'` 会合并为单个会话范围的切片：Nightwatch 在内部运行每个 `it()`，并且每个模块只触发一次插件的按测试钩子。操作树仍会将每个 `it` 显示为独立的分组。

在 trace 模式下，会跳过后端端口绑定和界面窗口，且 `screencast.enabled` 会被忽略（当没有其他功能需要录制器时会输出警告）。Trace 模式默认改为记录密集的 `filmstrip`，屏幕录制的调优字段（`pollIntervalMs`、`captureFormat`、`maxBufferFrames`）仍适用于该录制器。有关完整的功能参考（产物内容、查看器、移动端测试、何时选择 `zip` 或 `ndjson-directory`），请参阅 [Trace 模式页面](/docs/devtools/wdio/trace-mode)。

在 trace 模式运行时设置 `DEVTOOLS_CAPTURE_TIMING=1` 会对每次按操作捕获计时。写出 trace 时，运行会向 stderr 打印按探测分类的表格，并将原始记录追加到 trace 旁的 `capture-timing-<pid>.ndjson` 中。它仅用于测量；参见[测量捕获开销](/docs/devtools/wdio/trace-mode#measuring-capture-cost)。

Nightwatch 与 WebdriverIO 和 Selenium 适配器共享相同的 trace 管道，因此无论由哪个适配器生成，产物结构都完全相同。Nightwatch trace 包含完整的按操作捕获——截图、按深度缩进的无障碍树快照、可交互元素列表以及 Markdown 记录——因此它可以在 `show-trace` 播放器中打开，支持 DOM/快照时间回溯、**A11y**、**Transcript** 和 **Errors** 标签页（失败可跳转到源码）、拾取定位器的元素覆盖层，以及（对于 Cucumber）**Feature → Scenario** 嵌套。步骤会在实时仪表板中跟踪，但在 trace 中尚未作为独立分组嵌套。复制的定位器优先使用 Nightwatch 默认读取的纯 CSS；只有当不存在唯一的 CSS 选择器时，播放器才会提供 XPath，并附带 `useXpath()` / `locateStrategy: 'xpath'` 说明。

使用随 `@wdio/nightwatch-devtools` 附带的 `show-trace` 命令打开 trace（无需额外依赖）：

```sh
npx show-trace test-results/trace-<sessionId>.zip   # in a project that installs the adapter
npx show-trace test-results/                        # a folder of per-test zips, listed by test
pnpm show-trace test-results/trace-<sessionId>.zip  # from the devtools monorepo
```

有关完整的操作指南和键盘快捷键，请参阅 [Trace 播放器](/docs/devtools/trace-player)页面。

如果不想安装任何东西就打开 trace，或想分享其链接，请使用位于 [trace.webdriver.io](https://trace.webdriver.io) 的[托管播放器](/docs/devtools/trace-player#hosted-player)：它在你的浏览器标签页中解析 zip，不会上传任何内容；可以通过 `?trace=<url>` 从 URL 打开 zip；并且[链接](/docs/devtools/trace-player#links)可以指定要打开的操作和标签页。

### 按测试切片与 BDD `describe/it` 注意事项 {#per-test-slicing--the-bdd-describeit-caveat}

按测试的选项——`traceGranularity: 'test'`，以及与之搭配的 `tracePolicy`、`screenshot` 和 `video` 选项——需要一个按测试的钩子来切分每个测试的切片。**exports-object（mocha 风格）**接口和 **Cucumber**（按场景钩子）都提供了这样的钩子，因此能获得真正的按测试切片。**BDD `describe/it`** 接口是例外：Nightwatch 在内部运行每个 `it()`，并且每个模块只触发一次插件的按测试钩子，因此 `traceGranularity: 'test'` 会合并为以第一个测试为键的单个**会话范围**切片。产物清单仍会以正确的状态列出每个测试用例；只有按测试的切片/产物键控会合并。会话和 spec 粒度的 trace 不受影响。

## 示例 {#examples}

可运行的示例位于仓库顶层的 `examples/` 目录中。先构建一次工作区（`pnpm install && pnpm build`），然后在仓库根目录运行：

| 目录 | 运行器 | 命令 |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it`（默认为 trace 模式；使用 `DEVTOOLS_MODE=live` 打开界面） | `pnpm demo:nightwatch`（`pnpm demo:nightwatch:retry` 会添加 `--retries 1`） |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch)（`nightwatch.mobile.conf.cjs`） | Appium（Android 时钟应用；设置 `DEVTOOLS_MOBILE_PLATFORM=ios` 时为 iOS 设置应用） | `pnpm demo:nightwatch:mobile` |

## 移动端（Appium） {#mobile-appium}

Appium 会话在 live 和 trace 模式下都会被捕获。在 `selenium` 下声明 Appium，并设置 `use_appium: true`、`start_process: false` 和 `default_path_prefix: ''`。对于原生应用，请设置 `browserName: null`；否则 Nightwatch 会填入 Firefox，适配器会将该会话视为包含网页。请保持 `bidi` 关闭，因为 Appium 不提供 BiDi。当 `desiredCapabilities` 设置了 `'appium:intercept': true` 且 Appium 运行 appium-interceptor 插件时，会捕获原生应用的网络；参见[原生应用网络](/docs/devtools/mobile#native-app-network)。

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

原生会话会记录命令、截图以及来自平台 XML 树的元素数据，不包含 DOM：在 trace 模式下，每个操作的元素列表和无障碍树都基于应用的页面源码构建，页面源码与截图一同读取，在 iOS 上这占了捕获开销的大部分。混合应用的 webview 会像原生应用一样被捕获。可以通过 `pnpm demo:nightwatch:mobile` 试用，需在已构建的 devtools 仓库检出的根目录运行（设置步骤见[运行示例](/docs/devtools/mobile#running-an-example)）。完整的移动端参考请参阅[移动端测试页面](/docs/devtools/mobile)。

## 功能 {#features}

Nightwatch 适配器提供与 WebdriverIO 相同的 DevTools 界面体验。下列每项功能都会在基础的 `globals: nightwatchDevtools({ port: 3000 })` 设置下自动捕获——无需按功能配置（网络日志还需要 `'goog:loggingPrefs': { performance: 'ALL' }`，见[设置](#setup)）。链接指向每项功能的完整参考。

- **[交互式测试重跑与可视化](/docs/devtools/wdio/interactive-test-rerunning)** - 实时浏览器预览、按命令截图，以及一键重跑测试/套件
- **[保留与重跑（对比）](/docs/devtools/wdio/preserve-and-rerun)** - 为失败的测试创建快照、重跑，并并排比较两次运行的差异。Nightwatch 重跑会在设置 `DEVTOOLS_RERUN_LABEL` 的情况下重新启动你的配置，并筛选到该测试；这需要一个可被发现的 `nightwatch.conf.*`，否则插件会发出警告且无法重跑
- **[多框架支持](/docs/devtools/wdio/multi-framework-support)** - 标准（mocha 风格）和 Cucumber/BDD 运行器
- **[控制台日志](/docs/devtools/wdio/console-logs)** - 捕获并检查浏览器控制台输出（使用 `bidi: true` 时为实时）
- **[网络日志](/docs/devtools/wdio/network-logs)** - 监控 API 调用和网络活动
- **[元数据](/docs/devtools/wdio/metadata)** - 每个浏览器会话的会话 capabilities、环境和时间信息
- **[TestLens](/docs/devtools/wdio/testlens)** - 从任意命令跳转到触发它的源码行
- **[会话屏幕录制](/docs/devtools/wdio/screencast)** - 连续录制浏览器会话的 `.webm` 视频
- **[Trace 模式](/docs/devtools/wdio/trace-mode)** - 无界面捕获，生成可移植的 `trace.zip`（无界面窗口）

屏幕录制是唯一拥有独立选项的功能（完整列表见[屏幕录制](#screencast)）：

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## 限制 {#limitations}

Nightwatch 提供的框架钩子不如 WebdriverIO 丰富，因此与 WDIO DevTools 服务相比存在一些差异：

| 限制 | 详情 |
|-----------|--------|
| 没有原生命令钩子 | Nightwatch 没有 `beforeCommand` / `afterCommand` 钩子。命令改为通过浏览器代理包装器拦截。 |
| 测试上下文有限 | `browser.currentTest` 提供的元数据少于 WDIO 运行器上下文；测试名称和文件路径需要额外的启发式推断。 |
| 扁平的套件嵌套 | Nightwatch 原生不支持多层嵌套的 `describe` 块；插件最多报告两层。 |
| 结果延迟可用 | 测试结果仅在 `afterEach` 中最终确定，在测试进行中不可用。 |
| 屏幕录制仅支持轮询模式 | 与 WDIO（通过 `browser.getPuppeteer()` 进行 CDP 推送）和 Selenium（通过 `driver.createCDPConnection` 进行 CDP 推送）不同，Nightwatch 缺少稳定的 CDP 访问途径，因此通过轮询 WebDriver 截图端点来捕获帧。适用于 Nightwatch 支持的所有浏览器；每帧开销较小，与轮询间隔成正比。 |
| 按测试的 trace 切片（BDD `describe/it`） | BDD 接口每个模块只触发一次插件的按测试钩子，因此 `traceGranularity: 'test'` 会合并为一个会话范围的切片。exports-object（mocha 风格）和 Cucumber 接口可以获得真正的按测试切片。参见[按测试切片](#per-test-slicing--the-bdd-describeit-caveat)。 |
| 与重试相关的保留策略 | 只有 `tracePolicy: 'retain-on-failure'` 是可靠的；其他与重试相关的策略都会降级为它。 |
| 元素等待不显示轮询 | `waitForElement*` 等待是一行，下面没有嵌套内容：Nightwatch 通过其自身的传输轮询元素，插件无法看到。`waitUntil` 行会嵌套其条件发出的命令。参见[等待](/docs/devtools/wdio/trace-mode#waits)。 |
| 从未运行的等待显示为失败行 | Nightwatch 会预先将所有命令排入队列，因此排在失败的 `assert` 之后的等待永远不会运行。它的行会在测试结束时以失败状态"did not run"关闭，而不是看起来像是通过了。 |
| 仅生成的 trace 产物 | 按测试的 `screenshot` / `video` 文件会写入 trace 输出目录（当 `emitArtifactsManifest: true` 时也写入清单），但不会内联附加到 Allure —— Nightwatch 没有实时的 Allure 附加 API。 |

与 WebdriverIO DevTools 服务相比，整体功能对等程度约为 **80-90%**。