---
id: trace-player
title: 追踪播放器
description: "在 show-trace 播放器或 trace.webdriver.io 上的托管播放器中打开追踪模式产物以进行回放和审阅，链接到其中，或将其加载到其他追踪查看器中。"
---

`show-trace` 播放器可在 WebdriverIO DevTools UI 中直接打开由[追踪模式](/docs/devtools/wdio/trace-mode)生成的任何追踪——这是一种专用的只读**播放器**模式，用于离线回放、审阅以及 AI 代理差异比对。

同一播放器也以网页形式运行在 [trace.webdriver.io](https://trace.webdriver.io) 上，无需安装任何东西；请参阅[托管播放器](#hosted-player)。

## 演示 {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace`——第一方播放器 {#show-trace--the-first-party-player}

在 DevTools UI 中打开追踪：

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

`show-trace` bin 随每个适配器（`@wdio/devtools-service`、`@wdio/nightwatch-devtools`、`@wdio/selenium-devtools`）一同发布，因此在安装了其中任意一个的项目中均可使用，无需额外依赖。它同时也是 `@wdio/devtools-backend` 本身的一个 bin，因此没有 JavaScript 适配器的项目（例如 Python 项目）可以运行 `npx -p @wdio/devtools-backend show-trace <trace.zip>`。它会以专用的**播放器**模式启动同一个 DevTools UI，并在浏览器中打开：

- **操作列表**（左侧）——捕获的命令，旁边附有 **Metadata** 标签页。一次等待显示为一行，其条件所发出的命令嵌套在其下方，除非该等待失败或包含所选行，否则默认折叠；请参阅[等待](/docs/devtools/wdio/trace-mode#waits)。
- **浏览器面板**（中间）——所选操作对应的重建页面（参见下文的 [DOM 时间旅行](#trace-player-features)）。当追踪包含胶片条/视频时，**Snapshot / Screencast** 切换按钮可切换到录制的视频。
- **时间线条**（顶部）——按实际时间位置排列的缩略图胶片条，以及带有可拖动播放头的拖动条。点击缩略图或在任意位置拖动即可跳转。
- **控制栏**——播放/暂停、单步和速度。
- **停靠标签页**（底部）——**Source**、**Log**、**Console**、**Network**、**Errors**（每个都带有计数徽标），以及仅播放器可用的 **A11y** 和 **Transcript** 标签页。点击 **Network** 中的某一行可查看请求详情（请求头、耗时、状态）。
- **键盘快捷键**——`Space` 播放/暂停，`←`/`→` 在操作之间单步切换，`Home`/`End` 跳转到第一个/最后一个，`,`/`.` 更改速度，`/` 聚焦筛选框，`?` 显示所有快捷键。

> 接受 `.zip` 文件，或在其中搜索 zip 文件的文件夹；对于 `ndjson-directory` 追踪，请先将其压缩为 zip，或在其他兼容的查看器中打开。相同的快捷键在实时仪表板中同样有效（`←`/`→` 遍历命令列表，`?` 显示帮助）。

### 打开整次运行 {#opening-a-whole-run}

使用 [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) 时，每个测试都会写入自己的 `trace.zip`，因此一次运行就是由这些文件组成的文件夹。将该文件夹或多个 zip 交给 `show-trace`，播放器会在时间线旁列出所有追踪：每个测试一行，附带其结果，失败的排在最前，其余按运行顺序排列。选择某一行即可播放该追踪而无需重新加载（`↑`/`↓` 在行之间移动，`Enter` 打开一行）。

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- 每个 zip 在列表填充时只读取一次，并保留以便被选中时使用。
- 文件夹中任何非 `.zip` 的内容（截图、视频、产物清单）都会被跳过。无法打开的 zip 会连同原因保留在列表中，其余的正常打开。
- zip 不记录测试状态，因此结果从追踪本身读取：其中有操作或步骤失败时为 **failed**，包含操作且均未失败时为 **passed**，不包含任何操作时为 **unknown**。不记录行的断言（Nightwatch 的 `expect` API，或 spec 从 `@jest/globals` 导入而非使用 jest 全局的 `expect`）可能导致测试失败，而其追踪仍显示为通过。
- 单个 zip 的打开方式与之前完全相同，不显示列表。

### 打开他人录制的追踪 {#opening-a-trace-someone-else-recorded}

回放的追踪不会运行任何脚本。追踪所录制的页面会在沙箱框架中渲染，其脚本、内联事件处理程序、`srcdoc` 和 `javascript:` URL 在每次更新时都会被移除，`show-trace` 和实时仪表板均是如此，因此可以安全地打开他人的追踪。当追踪存储了其样式表和字体时（`traceResources`，默认开启），它们会从追踪中回放；图片以及追踪未存储的样式表仍从被测站点加载。

打开追踪仍然意味着打开该次运行的录制内容：它包含运行期间显示或输入的所有内容（请参阅[追踪模式限制](/docs/devtools/limitations)）。

### 追踪播放器功能 {#trace-player-features}

除了静态的逐帧步进，播放器还会重建并交叉关联整个运行：

- **DOM 时间旅行**——浏览器面板会回放捕获的 DOM 变更流（以及表单字段状态——输入框 `value`、复选框 `checked`，包括被清空的字段），以重建所选操作时刻的*真实* DOM，而不仅仅是截图。没有捕获帧的时间点（断言、静态等待）也能显示真实的页面状态。
- **存储的样式表和字体**：回放的页面使用运行时所用的样式表和字体进行渲染，这些资源从归档中提供而非从被测站点获取，因此在站点变更后或对于无法访问的站点，渲染效果依然相同。图片仍从站点加载。请参阅 [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)。
- **A11y 标签页 + 元素叠加层（"选取定位器"）**——**A11y** 标签页显示为所选命令捕获的无障碍树（角色 + 无障碍名称）。在浏览器外框中切换元素叠加层，可勾勒出测试交互过的每个元素；**悬停**在某个框上会高亮其在 A11y 树中对应的行，**点击**可复制一个健壮的定位器。定位器以录制所用运行器的方言编写：WebdriverIO 下为 `a*=Logout`，Selenium 下为带 `By.xpath()` 说明的 `//a[contains(., "Logout")]`，Nightwatch 下为普通 CSS 并附带 XPath 回退。在原生 Appium 会话中，它们显示为 `android=new UiSelector()…` 或 `-ios predicate string:…`。该关联是双向的——悬停在树中的某一行上会在快照中反向高亮对应元素。
- **Transcript 标签页 + Copy-for-LLM**——**Transcript** 标签页渲染运行的 `transcript.md`（按执行顺序排列、人类和 LLM 均可读的摘要）。一键 **Copy** 会将记录与所有失败命令的错误打包，作为可直接粘贴给 LLM 的上下文。
- **时间线输入标记**——每个操作按类型标记在拖动条上：键盘操作为绿色条，指针操作（带有命中点）为蓝色圆点，其他为普通刻度——让你一眼就能看出交互节奏。
- **Cucumber 嵌套**——Cucumber 运行会在操作树中嵌套于其场景之下。嵌套深度因适配器而异（Selenium 嵌套为 Feature → Scenario → Step，WebdriverIO 为 Scenario → Step，Nightwatch 为 Feature → Scenario）；请参阅[跨框架支持](/docs/devtools/cross-framework)。
- **密集胶片条拖动**——启用 [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) 后，时间线会装入密集帧以实现平滑拖动，而不是每个操作一帧的跳跃。
- **存储的样式表和字体**：回放的页面使用运行时所用的样式表和字体进行渲染，这些资源从归档中提供而非从被测站点获取，因此在站点变更后、对于查看者无法访问的站点，以及从 `https` 页面回放 `http` 站点时，渲染效果依然相同。图片仍从站点加载。`traceResources` 适配器选项决定追踪存储的内容：`'styles'`（默认）存储样式表和字体，`'none'` 不存储任何内容。

## 托管播放器 {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) 是以网页形式提供的同一播放器，无需安装任何东西即可打开追踪。使用其 Open 按钮选择一个或多个 `.zip` 文件，或将 zip 文件或包含它们的文件夹拖放到页面上；多个 zip 会作为一次运行打开，并按测试列出，与 `show-trace` 中一致。浏览器的文件对话框只能选择文件或文件夹之一，不能同时选择，因此请拖放文件夹而不是选择它。

- **不会上传任何内容。** 归档在浏览器标签页中解析，不会发送到任何地方，这一点很重要，因为追踪记录了运行期间显示或输入的所有内容。
- **只读。** 与 `show-trace` 一样，不提供运行控制。
- **可以安全打开不受信任的追踪。** 他人的追踪不会运行任何脚本：其回放页面在渲染时不包含任何脚本，托管播放器与 `show-trace` 和实时仪表板一样。
- **样式来自归档。** 与 `show-trace` 一样，回放页面从追踪中获取样式表和字体，并从被测站点加载图片。在 `https` 页面中，浏览器会阻止 `http` 图片以及追踪未存储的任何样式表，因此使用 `traceResources: 'none'` 写入的 `http` 站点追踪在托管播放器中可能无样式渲染，而在 `show-trace` 中则完整渲染。

### 从 URL 打开追踪 {#opening-a-trace-from-a-url}

添加 `?trace=<url>` 即可下载并打开 zip，这样 CI 任务或缺陷报告就能直接链接到某个追踪：

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- URL 必须是 `https`，或是播放器自身源下的路径。
- 其主机必须发送允许该播放器的 `Access-Control-Allow-Origin` 头（`*` 或 `https://trace.webdriver.io`）。否则浏览器会拒绝下载，播放器也会给出提示。
- 请求不携带 cookie、凭据或 referrer，因此私有产物需要一个本身即为凭据的 URL，例如预签名链接。播放器仅按主机和路径命名下载，从不包含其查询部分。
- 当 `trace` 是最后一个参数时，自带查询部分的 URL（例如签名链接）可以原样粘贴：`trace=` 之后的所有内容（包括 `&` 参数）都会被视为该 URL。在其他位置时，请对其进行百分号编码；编码后的 URL 在第一个原始 `&` 处结束，因此其后可以跟其他参数。
- 空的 `trace=` 会被拒绝，超过 512 MB 的 zip（打开它需要占用其大小数倍的内存）以及开头不是 zip 格式的响应体也会被拒绝。主机在 30 秒内无任何响应则放弃。

下载的 zip 随后会像手动选择的文件一样在标签页中解析，且不会发送到任何地方。

## 链接 {#links}

地址中 `#` 之后的部分用于指定追踪中的某个位置，在托管播放器和 `show-trace` 中均适用：

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` 在该操作上打开追踪，依据的是 zip 中的 `callId`（`call@12`，在 zip 的生命周期内保持稳定）。
- `tab=<tab>` 打开对应的底部标签页：`source`、`log`、`console`、`network`、`errors`、`a11y` 或 `transcript`。

当你选择操作和标签页时，播放器会重写地址，但不会添加历史记录条目，因此地址栏始终链接到你当前查看的内容；复制它即可分享该视图。链接作用于页面打开时的追踪，并在你手动编辑 `#` 之后的部分时再次生效。手动打开另一个追踪会清除该链接和 `?trace=` URL，因为地址已不再对应屏幕上的内容。追踪中不存在的操作或标签页会被忽略。当多个追踪作为一次运行打开时，链接仅携带标签页，因为它不指定运行中的任何条目。

打开追踪时会保留你上次打开的底部标签页，而不是切换到 **Log**；链接中的 `tab=` 优先。随后选择某个操作会在 **Log** 中显示其详情。

## 其他追踪查看器 {#other-trace-viewers}

由于该产物使用可移植的标准追踪查看器磁盘格式，同一个 `.zip`（或目录）也可以在兼容的**独立追踪查看器**中打开，并且——由于共享该格式——也可以在 **Allure 报告的内嵌追踪查看器**（Allure ≥ 2.35）中打开。它们会渲染：
- 带耗时的操作时间线
- 每个操作的截图
- 元素快照
- 网络瀑布图
- 控制台事件

供 LLM / 代理使用时，请直接读取 `transcript.md`——它是操作的精简 Markdown 呈现，包含选择器和值。

追踪管线（操作映射、快照序列化器、NDJSON 写入器、zip / 目录写入器）通过 [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace) 在各适配器之间共享，因此无论由哪个适配器生成，产物结构都完全相同——请参阅[跨框架支持](/docs/devtools/cross-framework)。