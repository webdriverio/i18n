---
id: screencast
title: 会话录屏
description: "使用 DevTools 录屏功能将浏览器会话录制为 .webm 视频，配置捕获选项并查找输出文件。"
---

将浏览器会话录制为 `.webm` 视频。视频会显示在 DevTools UI 中，与快照和 DOM 变更视图并列展示。

适用于全部三种适配器：**WebdriverIO**、**[Selenium WebDriver](/docs/devtools/selenium)** 和 **[Nightwatch.js](/docs/devtools/nightwatch#screencast)**。不同框架的捕获模式有所不同（尽可能使用 CDP 推送，否则使用轮询，详见下文的[浏览器支持](#browser-support)）。

## 演示 {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## 设置 {#setup}

录屏编码需要 `PATH` 中存在 **ffmpeg** 可执行文件。`fluent-ffmpeg` 封装库会随适配器一起安装，因此无需额外添加其他依赖：

```sh
# Install ffmpeg - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

如果没有 ffmpeg，录制器仍会运行，但编码步骤会记录一条警告，并且不会写入任何文件。

## 配置 {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## 选项 {#options}

| 选项 | 类型 | 默认值 | 描述 |
|---|---|---|---|
| `enabled` | `boolean` | `false` | 启用会话录制 |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | 帧图像格式。**仅限 Chrome/Chromium**：控制 Chrome 通过 CDP 发送的格式。在轮询模式（Firefox、Safari）下会被忽略，此时截图始终为 PNG。不影响输出视频容器，输出始终为 `.webm` |
| `quality` | `number` | `70` | JPEG 压缩质量，取值 0-100。仅适用于 Chrome/Chromium CDP 模式且 `captureFormat: 'jpeg'` 时 |
| `maxWidth` | `number` | `1280` | 最大帧宽度（像素）。**仅限 Chrome/Chromium**：Chrome 会在通过 CDP 发送前缩放帧。在轮询模式下会被忽略 |
| `maxHeight` | `number` | `720` | 最大帧高度（像素）。**仅限 Chrome/Chromium**：同上 |
| `pollIntervalMs` | `number` | `200` | 非 Chrome 浏览器（轮询模式）的截图间隔，单位为毫秒。值越小视频越流畅，但测试执行期间的 WebDriver 往返请求也越多 |
| `maxBufferFrames` | `number` | `2000` | 内存中保留的帧数上限。超过上限后会就地精简缓冲区，同时保留首帧和末帧 |

## 浏览器支持 {#browser-support}

通过自动模式选择，录制功能可在所有主流浏览器上运行：

| 浏览器 | 模式 | 说明 |
|---|---|---|
| Chrome / Chromium / Edge | **CDP 推送** | Chrome 通过 DevTools 协议推送帧。高效，不影响测试命令的执行时间 |
| Firefox / Safari / 其他 | **BiDi 轮询** | 回退为按 `pollIntervalMs` 间隔调用 `browser.takeScreenshot()`。在任何支持 WebDriver 截图的环境中均可工作；会带来与间隔成正比的少量开销 |

切换模式无需更改任何配置：服务会自动检测浏览器能力，并记录当前启用的模式。

## 行为 {#behaviour}

- 录制在浏览器会话打开时开始，在会话关闭时停止。
- 开头的空白帧（在首次 URL 导航之前捕获的帧）会被自动裁剪，使视频从第一个有意义的页面操作开始。
- 如果在运行过程中调用了 `browser.reloadSession()`，服务会结束当前录制，并为新会话开始新的录制。每个会话都会生成各自的 `.webm` 文件。
- 当存在多个录制时，DevTools UI 会显示一个 **Recording N** 下拉菜单，用于在它们之间切换。

### 输出文件的存放位置 {#where-output-files-land}

每个适配器都会写入 `test-results/` 文件夹；但该文件夹所在的基础目录有所不同，因为各适配器共用同一个解析器，但传入的参数不同：

| 适配器 | 输出位置 |
|---|---|
| **WebdriverIO** | 如果在 `wdio.conf.ts` 中显式设置了 `outputDir`，则为 `<outputDir>/test-results/`，否则为 `<rootDir>/test-results/`（`rootDir` 是包含配置文件的目录）。请避免仅为了控制视频路径而设置 `outputDir`，因为 WDIO 也会将 worker 日志重定向到该目录。 |
| **Selenium** | 刚运行的测试文件所在目录下的 `test-results/`，回退为 `process.cwd()`。 |
| **Nightwatch** | 测试文件所在目录下的 `test-results/`，回退为包含 `nightwatch.conf.*` 的目录，再回退为 `process.cwd()`。 |

在 Selenium/Nightwatch 路径中会跳过 `node_modules/` 下的目录，以免符号链接的工作区将视频写入依赖文件夹；不可写的目录则会顺延至下一个候选目录。

## 输出文件 {#output-files}

实时模式通过 WebSocket 将捕获的数据流式传输到仪表板，**不会向磁盘写入任何 trace 文件**。如需可移植的产物，请使用 [trace 模式](/docs/devtools/wdio/trace-mode)（`trace.zip`）。实时模式唯一会写入的文件是录屏视频，且仅在 `screencast.enabled: true` 时写入。文件名因适配器而异（前缀中包含框架名称）：

| 适配器 | 录屏视频 |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |