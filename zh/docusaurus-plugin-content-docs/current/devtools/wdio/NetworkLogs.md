---
id: network-logs
title: 网络日志
description: "检查 DevTools 在测试期间捕获的每个 HTTP 请求和响应，以调试 API 调用、数据负载和慢请求。"
---

监控并检查测试期间的所有网络活动。DevTools 会捕获每个 HTTP 请求和响应，让您全面了解 API 调用、资源加载和网络时序——就像浏览器 DevTools 一样。

**捕获的内容：**
- **请求详情** - URL、方法、请求头、查询参数、请求体
- **响应数据** - 状态码、响应头、响应体、时序
- **资源类型** - XHR/Fetch 请求、脚本、样式表、图片等
- **性能指标** - 请求时序、持续时间和网络瀑布图

这对于调试 API 问题、识别慢请求、验证数据负载以及了解应用程序在测试期间的网络行为非常有价值。

## 仍在等待的请求 {#requests-still-waiting}

浏览器发送请求时，该请求即被列出；收到响应时，其所在行即被补全。测试结束时仍在等待的请求（例如测试因超时而放弃等待的慢 API）会保留在列表中且不显示状态，无论是在仪表板中还是在重新打开的 trace 中均是如此，因此 trace 能表明该请求已被发送。浏览器放弃的请求会被列为失败并附带其错误信息，而仍在等待的请求永远不会有错误信息。

在未启用 `bidi` 选项的 Nightwatch 上，Chrome 性能日志会在某次读取日志显示请求开始时列出该请求，并在显示请求完成的那次读取时补全其所在行。如果 Network 标签页仅由页面自身的 Resource Timing 填充（见下文），则请求会在完成后才出现。

## 使用 WebDriver BiDi {#with-webdriver-bidi}

Chrome 和 Firefox 会话通过 WebDriver BiDi 报告每个请求，并附带驱动程序提供的时序、状态和请求头。BiDi 不报告请求体和响应体，因此页面发起的 `fetch` / `XMLHttpRequest` 调用也会被注入的收集器补丁记录，其 BiDi 行会携带该补丁读取到的请求体和响应体。在所有适配器上，该请求仍然只列出一次。重定向的调用对页面而言是一个请求，但每一跳都对应一行：其请求体位于发送时所在的行（当重定向重新发送请求时，也会出现在下一行：即 307 或 308，或者非 `POST` 请求的 301 或 302），其响应体则位于最终落地页面所在的行。

页面加载或表单提交所在的行也会携带其响应的 HTML。BiDi 的事件从不包含请求体或响应体，因此每个适配器在附加时都会注册一个 WebDriver BiDi 数据收集器（WebdriverIO 在 `reloadSession` 之后会再次注册），并从浏览器读取每个页面的响应，每个页面最多 10 MiB。只有以 UTF-8 提供的 HTML 页面才会被读取；浏览器跟随的重定向、直接打开的 PDF、脚本、样式表和图片在列出时均不包含其内容。不支持数据收集器的浏览器或客户端（10 之前的 WebdriverIO）会像以前一样列出页面加载。

## 不使用 WebDriver BiDi {#without-webdriver-bidi}

Safari 以及 Appium 提供的所有会话（iOS 上的 Safari、Android 上的 Chrome）都不提供 WebDriver BiDi，因此在这些情况下，Network 标签页由页面自身填充，使用的是与记录 DOM 相同的注入收集器。它使用页面自身的两个数据源：

- **`fetch` / `XMLHttpRequest` 补丁**：页面发起的每个调用都携带其方法、请求头、状态和请求体/响应体。
- **Resource Timing 缓冲区**：浏览器进行的每次加载（文档、脚本、样式、图片、字体）及其时序阶段和大小，在 Chromium 上还包括状态。该缓冲区在收集器安装时被读取，因此收集器存在之前发生的加载也会被包含在内。

Resource Timing 无法获取请求头或请求体/响应体，并且在 Safari 上不报告状态。每个此类行都会在其详情卡片中注明这一点；没有状态的行会以"未知"的颜色显示，而不是显示为失败或仍在进行中；当浏览器未指明方法时，方法列会显示一个短横线。在 trace 中，该行的 `trace.network` 条目携带 `_source: "resource-timing"` 以及捕获到的 `_resourceType`，因此重新打开的 trace 会渲染出相同的行。两个数据源都捕获到的请求只会列出一次。

当 BiDi 正在为会话提供服务时（即它已经传递了网络事件，而不仅仅是接受了订阅），Resource Timing 行会被丢弃，以确保每个请求只列出一次。在 Nightwatch 上，Chrome 性能日志会用其掌握的请求头和状态就地升级这些行。

原生应用会话没有文档，因此两个数据源都不适用。当会话在 Appium 3 服务器上设置了 `appium:intercept: true` 时，可以改为从 appium-interceptor 插件读取其网络数据；请参阅[原生应用网络](/docs/devtools/mobile#native-app-network)。

## 演示 {#demo}

### 🌐 网络日志 {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)