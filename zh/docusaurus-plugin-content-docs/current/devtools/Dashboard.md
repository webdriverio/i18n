---
id: dashboard
title: 仪表板
description: "在 DevTools 仪表板中实时观看测试运行，重新运行单个测试或测试套件，并配置仪表板窗口和后端。"
---

实时模式会在外部浏览器窗口中打开 DevTools UI，并实时流式展示你的测试运行过程。它是 [Trace Mode](/docs/devtools/wdio/trace-mode) 的交互式对应模式——后者跳过 UI，转而写出一个可移植的离线产物。实时模式默认启用（`mode: 'live'`），因此只需运行你的 WebdriverIO 测试即可启动仪表板。

运行测试时，DevTools UI 会自动在外部浏览器窗口中打开，测试随即开始执行，并提供实时可视化。首次运行完成后，可使用播放按钮重新运行单个测试或测试套件，并可随时使用停止按钮终止正在运行的测试。

## 仪表板显示的内容 {#what-the-dashboard-shows}

- **实时浏览器预览** — 在命令执行时观看被测浏览器。
- **测试进度** — 测试套件和测试在运行时实时更新。
- **命令执行** — 每个操作在发生时即流式显示。等待操作一开始就会显示为一行，其条件发出的命令嵌套在其下方；参见 [Waits](/docs/devtools/wdio/trace-mode#waits)。在 WebdriverIO 中，页面加载或点击（`url`、`navigateTo`、`click`、`elementClick`）也会在开始时立即显示，因此较慢的首个页面不会让列表一直为空。仍在运行的行会在持续时间的位置显示 "running"，直到其结束。
- **工作台标签页** — Actions 和 Metadata，以及 Source、Log、Console、Network 和 Errors（每个都带有计数徽标），在执行 [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) 之后还有 Compare。

## 实时模式功能 {#live-mode-features}

- **[交互式测试重新运行与可视化](/docs/devtools/wdio/interactive-test-rerunning)** — 实时浏览器预览与测试重新运行
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — 为失败的测试创建快照、重新运行，并并排比较两次运行的差异
- **[控制台日志](/docs/devtools/wdio/console-logs)** — 捕获并检查浏览器控制台输出
- **[网络日志](/docs/devtools/wdio/network-logs)** — 监控 API 调用和网络活动
- **[Metadata](/docs/devtools/wdio/metadata)** — 每个浏览器会话的会话 capabilities、环境和计时信息
- **[TestLens](/docs/devtools/wdio/testlens)** — 通过智能代码导航跳转到源代码
- **[多框架支持](/docs/devtools/wdio/multi-framework-support)** — 支持 Mocha、Jasmine 和 Cucumber
- **[会话录屏](/docs/devtools/wdio/screencast)** — 自动录制浏览器会话视频

## 密码遮蔽 {#password-masking}

无论是实时模式还是追踪模式，在全部四个适配器上，运行回放的页面都不会显示输入到密码字段中的内容。收集器会在数据离开浏览器之前，将每个 `<input type="password">` 的值替换为 `••••`——一个隐藏其长度的固定占位符：包括 DOM 锚点、字段状态记录以及每一次 `value` 属性变更，逐个按键进行替换。被“显示密码”开关变为文本输入框的字段仍保持遮蔽。空字段保持为空，其他所有字段（文本、电子邮件、搜索、textarea、可编辑区域）均按输入内容记录。

同一开关还会将输入的密码从行、网络、控制台和追踪中脱敏，而无需将其列出：参见 [密钥脱敏](#secret-redaction)。输入该密码的那一行显示为 `setValue("#password", "••••")`。

`maskSelectors` 可遮蔽回放页面中的更多内容：对于 CSS 选择器匹配到的每个元素及其内部的所有内容，无论是否为密码（例如账号、地址），都会遮蔽其文本、值以及 `aria-label`、`title`、`alt` 和 `placeholder` 属性。A11y 标签页会将此类元素命名为 `••••`，其祖先元素的名称中被遮蔽文本所在的位置显示为 `••••`，且 A11y 标签页和元素列表都不会通过其文本定位这两者。`maskInputs: false` 会关闭密码遮蔽和自动脱敏；`maskSelectors` 中给出的选择器以及 `secrets` 中列出的值仍然生效。

| 选项 | 取值 | 默认值 | 描述 |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | 在回放页面中遮蔽密码字段，并将输入其中的内容以及凭据类 header 和 cookie 的值从适配器发送和写入的内容中脱敏。设为 `false` 时按输入内容记录（密码的实时值仍不会出现在 DOM 锚点中）。 |
| `maskSelectors` | `string[]` | `[]` | CSS 选择器，其匹配项的文本和值也会在回放页面中被遮蔽。 |

Python 适配器接受相同的选项，形式为 `enable(mask_inputs=..., mask_selectors=[...])`、`--devtools-no-mask-inputs` / `--devtools-mask-selector`、ini 键 `devtools_mask_inputs` / `devtools_mask_selectors`，或 `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`。

页面遮蔽**不涵盖**：页面自身显示的文本，除非有 `maskSelectors` 条目覆盖它（在选择器下，除 `value`、`aria-label`、`title`、`alt` 和 `placeholder` 之外的属性，例如 `data-*` 或 `href`，会按原样回放）；页面以 `type="password"` 创建、但在收集器读取之前就变为文本字段的字段；在 driver 构建之后通过 Selenium 的 `configure()` 更改的策略，它将从下一个会话开始生效；以及没有 DOM 的原生应用。脱敏所遗留的内容列于下文。

## 密钥脱敏 {#secret-redaction}

**密码和凭据默认会被脱敏。** 在测试向 `<input type="password">` 输入内容之前（WebdriverIO `setValue` / `addValue`、Selenium `sendKeys`、Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`、Python `send_keys`），适配器会读取该字段的类型，如果是密码字段，则将输入的值加入本次运行的脱敏集合，因此输入该值的那一行已经显示为 `••••`——一个隐藏其长度的固定占位符。此后，该值会在适配器发送或写入的所有内容中被替换：每一行、每个结果和错误（Actions 列表、重新发送后的步骤标题、Log 和 Errors 部分）、`transcript.md` 以及追踪的 action 事件、控制台行和捕获的 stdout、网络 URL、header 和 body、DOM 锚点及每一次变更、元素和无障碍捕获、测试源码、套件树以及本次运行的元数据。与是否输入无关，`Authorization`、`Proxy-Authorization`、`Cookie` 和 `Set-Cookie` 的值会在每个网络行的 `headers`、`requestHeaders` 和 `responseHeaders` 中被替换，因而在追踪的 HAR 中也会被替换，但保留 header 名称；导航行 `cookies`（`document.cookie`）中每个 cookie 的值都会被替换，保留其名称，命令返回的每个 cookie 对象（`getCookies`）的 `value` 也会被替换。以上所有行为都遵循 `maskInputs`：`maskInputs: false` 会将其与页面遮蔽一同关闭。

对于值长度为 4 个字符或以上且尚未已知的每个输入命令，字段类型读取需要一次 driver 往返，在按键发送之前进行。WebdriverIO 在 `setValue` / `addValue` 发出的 `elementSendKeys` 的 `beforeCommand` 中启动该读取（读取元素的 `type` 属性），但不会阻塞该 hook，只在记录该行之前等待其完成；Selenium 会在 `sendKeys` 到达 driver 之前等待对元素执行 `getProperty('type')`；Nightwatch 会在输入命令之前排入一个 `perform`，通过原始 WebDriver 传输运行一段脚本，以与 WebDriver 查找相同的方式解析选择器：取第一个匹配项，按调用的 `using` 参数或定义的 `locateStrategy`，否则按客户端的策略（测试最后一次调用的 `useXpath()` / `useCss()`，然后是 `use_xpath` 设置），仅支持 CSS 或 XPath；Python 在 `sendKeysToElement` 运行之前读取 `getElementProperty`。每次读取的上限为 2 秒。JavaScript 适配器在读取进行期间发送的帧会被暂存，直到所有进行中的读取都完成，因此在密码被获知之前，没有任何帧可能携带它。单次读取最多暂存帧 2 秒；重叠的读取会暂存帧直到最后一个读取完成。暂存帧超过 1000 个后，后续帧将被丢弃而不再暂存。该暂存机制位于三个 JavaScript 适配器共享的捕获层中，在读取与输入并行运行的情况下（WebdriverIO）尤为重要。Selenium 会在 `sendKeys` 到达 driver 之前等待读取完成。Python 没有暂存机制：其读取通过未打补丁的 `execute` 在 `sendKeysToElement` 之前同步运行，其捕获器不暂存任何帧。读取失败或超时，或者适配器无法定位并读取的字段（在 Nightwatch 上，指通过 CSS 或 XPath 以外的策略定位的字段，或没有选择器的字段），都会被视为密码字段：输入的值会被脱敏，因为将非密码值脱敏是更安全的错误，并且本次运行会记录一条不包含任何值的警告。Nightwatch 的 `setPassword` 无需读取即被视为密码。在 Python 中，读取超时的会话将不再进行读取，因为被放弃的读取仍在该会话上，此后它输入的内容会以同样方式被脱敏。完全没有返回类型的字段（不是表单控件的元素）不被视为密码字段，但 WebdriverIO Appium 移动 Web 会话例外，其直接读取无法将这种响应与失败的读取区分开，因此会进行脱敏。所有适配器上的原生应用会话都会跳过该读取；在 Appium 移动 Web 会话上，WebdriverIO 直接从 driver 读取，而不是通过 `browser`，与其他 hook 内探测的做法一致。

**`secrets` 涵盖任何其他值**：API 令牌、用户名、会话 id、输入到非密码字段中的文本。

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

字符串即为值本身。`{ env: 'NAME' }` 会在适配器启动时从该环境变量读取值，因此提交的配置中只需写变量名而不必携带值。列出的值从运行开始就会被脱敏，而不仅是在输入之后。Selenium 的 `DevTools.configure()` 会重新读取 `secrets` 并保留已获知的密码，除非它设置了 `maskInputs: false`。

两类值的匹配方式相同：较长字符串中包含的值会被替换，其 JSON 转义、URL 编码、表单编码和 XML 转义形式也会被替换（登录 POST body 中的 `SuperSecretPassword!` 为 `SuperSecretPassword%21`，原生应用页面源码中的 `token&1234` 为 `token&amp;1234`）；逐字符拼写的 W3C Send Keys 负载（按其拼出的文本进行脱敏，因此该数组取占位符的四个元素）；以及在各部分之间按下 Shift 等特殊键输入的值（`sendKeys('Super', Key.SHIFT, 'Secret')`），其所在行会被整体替换。值的前缀永远不会被替换：输入密码的按键位于其自身字段中，而页面收集器已经逐个按键遮蔽了该字段的值，因此诸如 `type="password"` 之类的属性、`id`、用户名或以相同内容开头的 URL 都会被保留。修剪空白后短于 4 个字符的值永远不会被脱敏，因为替换它会改写追踪中不相关的文本；此类列出的值会被跳过，未设置的变量也会被跳过，并会输出一条警告给出被跳过条目的数量，但绝不包含任何值或变量名。脱敏在适配器中对要发送或写入的副本执行，因此测试和 driver 看到的仍是真实值；实时仪表板、追踪 zip 或 `ndjson-directory` 以及 Python 适配器的归档（由后端根据适配器发送的内容构建）均被涵盖。在后续测试输入密码之前写入的按 spec 或按测试的归档，会在本次运行的追踪最终完成时被重写以去除该密码，因为每个切片都携带完整的 spec 源码。没有需要脱敏内容的帧不会被复制：遍历只会为通往被修改值的路径上的容器分配内存。

| 选项 | 取值 | 默认值 | 描述 |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | 在仪表板和追踪接收的所有内容中被替换为 `••••` 的值，在 `maskInputs` 脱敏的内容之外额外生效。 |

Python 适配器接受 `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`、`--devtools-secret VALUE` 和 `--devtools-secret-env NAME`（均可重复）、ini 键 `devtools_secret_envs`（变量名，每行一个）或 `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`。`--devtools-secret` 的值会从仪表板保存的 Run-all 和重新运行命令中移除，因此从仪表板发起的重新运行不会对其进行脱敏：如果重新运行很重要，请使用 `--devtools-secret-env`，重新运行会通过环境继承它。JavaScript 适配器会在本次运行的元数据中发送其 Run-all 和重新运行命令，而元数据会像每个帧一样被脱敏，因此其命令行上的密钥到达 Run-all 和 Rerun 时会变成 `••••`：请改为通过环境变量传递。

**不涵盖：**

- **像素。** 截图、录屏、胶片条和视频显示的是浏览器绘制的内容。
- **实时运行在输入密码之前发送的内容。** 仪表板已经持有这些帧：spec 源码（在测试的第一个命令运行时发送，因此以字面量形式写入的密码会显示在实时 Source 标签页中）、携带测试代码的套件树或在重新发送之前包含该值的步骤标题，以及登录页面自身的文本。追踪在结束时写入，不包含这些内容。
- **没有目标元素的原始键盘输入**：WebdriverIO `browser.keys()`、Selenium `actions().sendKeys()`、Nightwatch `keys()` 和 Python `ActionChains`，它们没有指定可读取的字段。请将该值列入 `secrets`。
- **输入到非密码字段中的值**、页面在测试输入之前变为文本字段的密码字段，以及在 Nightwatch 上其选择器首先匹配到另一个元素的字段。请将该值列入 `secrets`；由于不会按按键前缀替换任何值，输入到页面未遮蔽字段中的部分值仍会保留在其值变更中。
- **在测试源码中分段书写的密码**，例如 `sendKeys('Super', Key.SHIFT, 'Secret')`：输入的那一行会被脱敏，但源码保留了每个字面量，且没有任何单个字面量等于该值。请将该值列入 `secrets` 并通过该变量输入，或从环境中读取它。
- **在原生应用上输入的密码**，因为没有可读取的字段类型。
- **在后续测试输入密码之前创建的 Allure 附件。** 测试的追踪、截图和视频在该测试结束时附加；磁盘上的归档会在运行结束时重写，但 Allure 结果中的副本不会。请将该值列入 `secrets`，使其从一开始就被脱敏。
- **二进制和 base64 数据**：图片、字体、256 个字符或以上的 base64 body，以及任何位于 `screenshot` 键下或与 `mimeType` 并列的 `data` 键下的字符串（存储的样式表），无论多短，除非恰好等于密钥本身，否则都不会被处理，因为短密钥可能偶然出现在 base64 中，改写它会损坏文件。
- **上述之外的其他编码形式**，例如四个凭据 header 之外的其他 header 中的 base64，或 HTML 实体。
- 捕获数据中的**对象键**（JSON body 的键）和文件名，它们会被保留，以保持数据结构不变。
- **终端。** 测试运行器自身打印的内容属于运行器，而非适配器。

## 配置仪表板窗口 {#configuring-the-dashboard-window}

`port`、`hostname` 和 `devtoolsCapabilities` 选项控制 DevTools UI 服务器及其打开的窗口。详情请参阅 [配置参考](/docs/devtools/reference)。在 WebdriverIO 中，launcher 会先启动服务器，并在第一个测试运行的同时打开窗口，因此测试无需等待窗口的浏览器启动；在窗口连接之前发送的内容会在其连接后显示。

## 单独运行后端 {#running-the-backend-on-its-own}

适配器会在进程内启动仪表板服务器，因此通常你无需接触它。它也以独立二进制文件的形式提供，当你希望仪表板的生命周期超过单次运行时——或者当测试不是 JavaScript 编写的，例如使用 Python 适配器时（参见 [Selenium](/docs/devtools/selenium) 页面）——就需要使用它。

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

`--port 8080` 和 `--port=8080` 两种形式均可接受。`--port` 是一种*偏好*，而非保证：如果该端口已被占用，服务器会绑定一个空闲端口，而不会失败。它会打印实际绑定的端口，应以这一行为准，而不是你请求的端口：

```
devtools-backend listening at http://localhost:3000
```

设置了 `DEVTOOLS_PORT` 时，Python 适配器会连接到已在监听的服务器，而不会再启动第二个。JavaScript 适配器在进程内启动其后端；使用它们的 `port` 选项来选择端口。

第二个二进制文件 `show-trace` 会在离线播放器中打开追踪归档；同一播放器也以网页形式运行于 [trace.webdriver.io](https://trace.webdriver.io)。参见 [Trace Player](/docs/devtools/trace-player)。