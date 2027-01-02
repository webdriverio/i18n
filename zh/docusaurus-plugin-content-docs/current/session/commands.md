---
id: session-commands
title: wdio session 命令
description: 所有 wdio session 操作及标志，从 open 到 doctor 和 skill。
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

以下是所有 `wdio session` 操作。全局标志适用于所有操作。`npx wdio session <action> --help` 会打印相同的文本。[WebdriverIO Session](/docs/session) 章节的其余部分介绍了[目标](/docs/session/targets)、[快照](/docs/session/snapshots)、[`exec`](/docs/session/exec)、[导出](/docs/session/export)和[调试](/docs/session/debug)。

```sh
npx wdio session <action> [arguments] [flags]
```

## 全局标志 {#global-flags}

| 标志 | 描述 |
| --- | --- |
| `-s, --session` | 会话名称（环境变量 WDIO_SESSION，默认为 "default"） |
| `--json` | 输出一个 JSON 对象（环境变量 WDIO_SESSION_JSON=1） |
| `--timeout` | 请求超时时间，单位为毫秒（除 wait 外上限为 60000） |
| `-q, --quiet` | 成功时除请求的数据外不输出任何内容 |
| `--color` | 使用 --no-color 禁用颜色 |

退出码：0 表示成功，1 表示操作或你的代码失败，2 表示用法错误，3 表示缺少依赖或凭据，4 表示不存在该名称的会话。

## `open` {#open}

启动会话：browser、android、ios、macos、windows、electron、tauri、dioxus 或 wdio 配置文件。

启动一个后台守护进程，使会话保持存活，直到执行 `close`，或空闲时间达到 --idle-timeout（默认 30m）。除非传入 --headed，否则浏览器以无头模式运行。输出会话名称、目标、存放快照、截图和导出文件的产物目录；如果浏览器打开了某个 URL，还会输出该页面的交互式快照。

每个名称对应一个会话。打开一个已在运行的名称会失败；请直接使用它、关闭它，或传入 --replace。只有在需要同时使用两个会话时才传入 `-s <name>`。

```sh
npx wdio session open <target> [url]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | 否 | 要打开的 URL（浏览器）、应用路径或项目目录（桌面应用）或 capability（配置） |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--replace` | 先关闭同名的运行中会话 |
| `--launch-timeout <n>` | 等待会话就绪的毫秒数 |
| `--idle-timeout <value>` | 无请求达到该时长后关闭（例如 30m，0 表示禁用） |
| `--capabilities <value>` | 额外的 capabilities，可为 JSON 或 JSON 文件路径 |
| `--hostname <value>` | 远程 WebDriver 主机 |
| `--port <n>` | 远程 WebDriver 端口 |
| `--path <value>` | 远程 WebDriver 路径 |
| `--protocol <value>` | 远程 WebDriver 协议 |
| `--log-level <value>` | 写入 daemon.log 的 WebdriverIO 日志级别 |
| `--bidi` | 请求 WebDriver BiDi（使用 --no-bidi 禁用） |
| `--headed` | 显示浏览器窗口 |
| `--headless` | 无窗口运行（浏览器的默认方式；会覆盖 --headed） |
| `--snapshot` | 输出已打开页面的交互式快照（使用 --no-snapshot 跳过） |
| `--selector-provider <value>` | 导出快照选择器提供程序的模块（可重复） |
| `--viewport <value>` | 初始视口，例如 1280x720 |
| `--browser-version <value>` | 浏览器版本 |
| `--binary <value>` | 浏览器可执行文件 |
| `--arg <value>` | 额外的浏览器参数。以 `-` 开头的值需要使用 `=`，例如 `--arg=--disable-gpu`（可重复） |
| `--profile <value>` | 持久化配置文件目录 |
| `--attach <value>` | 附加到正在运行的 Chrome/Edge（调试端口或 URL） |
| `--app <value>` | 应用文件或云端应用 URL |
| `--package <value>` | Android 应用包名 |
| `--activity <value>` | Android 应用 activity |
| `--bundle-id <value>` | iOS/macOS bundle id |
| `--browser <value>` | 移动端 Web 浏览器（chrome、safari） |
| `--device <value>` | 设备名称 |
| `--platform-version <value>` | 平台版本 |
| `--udid <value>` | 设备 UDID |
| `--reset` | 使用 --no-reset 保留应用状态（appium:noReset） |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | 初始方向 |
| `--appium-url <value>` | 使用正在运行的 Appium 服务器 |
| `--app-arg <value>` | 传递给桌面应用的参数。以 `-` 开头的值需要使用 `=`，例如 `--app-arg=--no-sandbox`（可重复） |
| `--chromedriver <value>` | Electron：Chromedriver 可执行文件 |
| `--electron-version <value>` | Electron：覆盖版本检测 |
| `--root-dir <value>` | Electron：@wdio/electron-service 读取 package.json 以及 Forge 或 electron-builder 配置的项目根目录（默认：工作目录） |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | 云服务提供商 |
| `--os <value>` | 云端：桌面操作系统 |
| `--os-version <value>` | 云端：桌面操作系统版本 |
| `--region <value>` | 云端：Sauce Labs 区域 |
| `--tunnel <value>` | 云端：启动提供商隧道（或 "external"） |
| `--tunnel-name <value>` | 云端：隧道标识符 |
| `--project <value>` | 云端：项目标签 |
| `--build <value>` | 云端：构建标签 |
| `--name <value>` | 云端：会话名称标签 |

**示例**

```sh
# 在本地应用上打开无头 Chrome
npx wdio session open chrome http://localhost:3000

# 以可见窗口打开 Firefox
npx wdio session open firefox http://localhost:3000 --headed

# 通过 Appium 打开 Android 应用
npx wdio session open android --app ./app.apk

# 打开已安装的 iOS 应用
npx wdio session open ios --bundle-id com.example.shop

# 打开 Electron 应用
npx wdio session open electron ./main.js

# 打开从本项目构建的 Forge 或 electron-builder 应用
npx wdio session open electron .

# 打开配置中的第一个 capability
npx wdio session open ./wdio.conf.ts 0

# 在云端网格中打开 Chrome
npx wdio session open chrome https://example.com --provider browserstack
```

另请参阅：[`snapshot`](#snapshot)、[`close`](#close)、[`doctor`](#doctor)。

## `close` {#close}

结束会话并停止其守护进程。

对于由 `wdio run --debug=agent` 打开的会话，这会使暂停的测试失败；使用 `resume` 让它继续运行。

```sh
npx wdio session close
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--all` | 关闭所有会话 |
| `--clean` | 同时删除产物目录 |

**示例**

```sh
# 关闭默认会话
npx wdio session close

# 关闭所有会话并删除其产物
npx wdio session close --all --clean
```

另请参阅：[`open`](#open)、[`list`](#list)。

## `list` {#list}

列出正在运行的会话。

每个会话输出一行：名称、目标、URL 和存活时长。会清除已终止会话遗留的状态。

```sh
npx wdio session list
```

**示例**

```sh
# 显示所有正在运行的会话
npx wdio session list
```

另请参阅：[`info`](#info)、[`status`](#status)。

## `info` {#info}

显示会话详情。

输出目标、浏览器及版本、BiDi 支持情况、产物目录，以及当前 URL、标题、窗口大小和 frame（Web）或 context 和 activity（移动端）。

```sh
npx wdio session info
```

**示例**

```sh
# 显示会话所在位置及其运行内容
npx wdio session info
```

另请参阅：[`list`](#list)、[`get`](#get)。

## `restart` {#restart}

以相同的目标和标志关闭并重新打开。

保留已记录的历史，因此 `export` 仍会包含重启前的步骤。

```sh
npx wdio session restart
```

**示例**

```sh
# 使用全新的浏览器重新开始
npx wdio session restart
```

另请参阅：[`open`](#open)、[`close`](#close)。

## `status` {#status}

如果会话正在运行则以 0 退出，否则以 4 退出。

```sh
npx wdio session status
```

**示例**

```sh
# 仅在没有会话运行时才打开会话
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

另请参阅：[`list`](#list)、[`open`](#open)。

## `exec` {#exec}

运行来自 stdin、-e 或文件的 WebdriverIO 代码。

以异步函数的形式运行，作用域中包含 `browser`、`$`、`$$`、`expect` 和 `ref('e3')`。顶层变量会在多次调用之间保留。当通过 stdin 管道传入代码时，不带操作的 `wdio session` 会运行 `exec`。

始终对命令使用 `await`。`$` 只返回一个元素，当匹配到多个元素时会抛出 StrictSelectorError。如果单个操作（click、fill 等）就能完成任务，请优先使用它；对循环、条件和断言使用 `exec`。

使用 args 时，`args` 是一个 JSON 值数组；记录的代码中会内联这些值。

```sh
npx wdio session exec [file]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `file` | 否 | 脚本文件（.js、.ts、.mjs） |

**标志**

| 标志 | 描述 |
| --- | --- |
| `-e, --eval <value>` | 要运行的代码 |
| `--history` | 在历史中记录代码（使用 --no-history 跳过） |
| `--args <value>` | 代码以 args 读取的 JSON 数组，例如 --args '["a@b.c", 3]' |

**示例**

```sh
# 运行单行代码
npx wdio session exec -e "await browser.getTitle()"

# 对页面进行断言（单引号可避免 shell 处理 $）
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# 通过 stdin 管道传入多个步骤
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# 通过 args 传值
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# 运行脚本文件
npx wdio session exec ./scripts/login.ts
```

另请参阅：[`helpers`](#helpers)、[`history`](#history)、[`export`](#export)。

## `helpers` {#helpers}

列出 .wdio/helpers 中的项目辅助函数。

.wdio/helpers 下的每个文件都默认导出一个函数，该函数接收 browser 并通过 addCommand 注册自定义命令。辅助函数在会话打开时加载，并在导出的测试中成为自定义命令。

```sh
npx wdio session helpers
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--reload` | 重新导入辅助函数 |

**示例**

```sh
# 列出辅助函数及其添加的命令
npx wdio session helpers

# 载入对辅助函数的修改
npx wdio session helpers --reload
```

另请参阅：[`exec`](#exec)、[`export`](#export)。

## `snapshot` {#snapshot}

带有 ref 的无障碍快照。适用于 Web、原生移动端、原生桌面端。

输出无障碍树，每行一个节点，例如 `button "Add to cart" [ref=e3]`。将 ref 传给 click、fill、get 及其他操作。只要元素存在，ref 就保持有效；对已移除元素的操作会以 REF_STALE 失败。

每个快照都会写入产物目录。超过 --max-chars 的输出会分段输出：先输出第一段，然后通过 `--offset <line>` 获取下一段。`find` 会搜索全部内容。

文本布局和 --json 的结构属于实验性功能，可能在次版本中发生变化。ref 语法以及接受 ref 的操作保持稳定。

`--diff` 输出与上一个快照（即 `diff` 使用的基线）对比的统一格式差异，而不是整棵树。它需要与该快照相同的 --scope、-i、--all 和 --urls，否则会输出整棵树。--offset 大于 1 以及 Web 下的 --viewport 属于用法错误。超过 --max-chars 的差异会在某一行处截断，并给出快照文件名。如果没有上一个快照，则输出整棵树。文件中仍会写入完整快照。

```sh
npx wdio session snapshot
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--depth <n>` | 最大深度 |
| `--scope <value>` | 仅对该 ref 或选择器以下的内容进行快照 |
| `-i, --interactive` | 仅交互式元素 |
| `--all` | 包含隐藏元素 |
| `--boxes` | 附加边界框 |
| `--viewport` | 仅视口内的内容（Web：不更新 diff 基线） |
| `--selectors` | 在每个 ref 行末尾附上其最佳选择器 |
| `--diff` | 仅以统一格式差异输出自上一个快照以来的变化 |
| `--compact` | 丢弃没有内容的未命名节点 |
| `-u, --urls` | 包含链接的 href |
| `--file-only` | 仅写入文件 |
| `--max-chars <n>` | 每次最多输出的字符数（默认 8000） |
| `--offset <n>` | 从该行开始输出，用于获取长快照的下一段 |

**示例**

```sh
# 仅交互式元素，通常的第一眼查看方式
npx wdio session snapshot -i

# 包含链接目标的整个页面
npx wdio session snapshot --compact --urls

# 仅页面的一部分
npx wdio session snapshot --scope "#checkout" --depth 4

# 当前屏幕上的内容
npx wdio session snapshot --viewport -i

# 每个 ref 附带可用于测试的选择器
npx wdio session snapshot --selectors -i

# 执行操作，然后再次查看
npx wdio session click e3 && npx wdio session snapshot -i

# 执行操作，然后只查看变化的内容
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

另请参阅：[`find`](#find)、[`diff`](#diff)、[`screenshot`](#screenshot)。

## `read` {#read}

以 Markdown 形式读取页面文本。适用于 Web。

如果页面标记了主要内容（main、article），则从中读取标题、段落、列表项、表格行以及带 URL 的链接，否则读取整个页面；导航、页脚和隐藏文本会被排除。在 --max-chars（默认 6000）处截断；截断处会说明用哪个 --offset 读取下一段。使用 --scope 时，该区域会被滚动到可见位置。用它来回答"页面上写了什么"；要获取可操作的 ref，请使用 snapshot 或 find。

```sh
npx wdio session read
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--scope <value>` | 仅读取该 ref 或选择器以下的内容 |
| `--max-chars <n>` | 最多输出的字符数（默认 6000） |
| `--offset <n>` | 从文本的该字符处开始，用于读取长页面的下一段 |

**示例**

```sh
# 读取主要内容
npx wdio session read

# 读取一个区域
npx wdio session read --scope e12
```

另请参阅：[`find`](#find)、[`snapshot`](#snapshot)、[`get`](#get)。

## `find` {#find}

在新快照中搜索文本。适用于 Web、原生移动端、原生桌面端。

获取一个新快照，输出每个匹配项及其周围的节点（例如整个列表项，从而包含匹配项旁边的值），附带行号和 ref，并将第一个匹配项滚动到可见位置。匹配时忽略大小写，然后忽略空格（"SO2" 能找到 "SO 2"），再查找包含所有单词及相似单词的内容。仅存在于页面隐藏部分（关闭的菜单、标签页、"Show more"）的文本会被标注出来。比读取大页面的完整快照成本更低。-A/-B/-C 则像 grep 一样输出纯文本行上下文。

```sh
npx wdio session find <text>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `text` | 是 | 要搜索的文本 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--regex` | 将文本视为正则表达式 |
| `--scope <value>` | 仅在该 ref 或选择器以下搜索 |
| `-C, --context <n>` | 用前后若干行上下文代替周围节点 |
| `-A, --after-context <n>` | 每个匹配项之后的上下文行数 |
| `-B, --before-context <n>` | 每个匹配项之前的上下文行数 |
| `--offset <n>` | 跳过若干匹配项，用于在输出被截断时查看后续匹配 |

**示例**

```sh
# 查找按钮的 ref
npx wdio session find "Add to cart"

# 列出所有链接
npx wdio session find "^\s*link" --regex --context 0
```

另请参阅：[`snapshot`](#snapshot)、[`wait`](#wait)。

## `diff` {#diff}

将新快照与上一个快照进行对比。适用于 Web、原生移动端、原生桌面端。

以统一格式差异输出自上一个快照以来的变化，或输出 "No changes"。第一次调用会存储基线。在执行操作后使用它，可以查看该操作产生的效果，而无需重新读取整个页面。在 Web 上，基线是最后一个未使用 `--viewport` 获取的快照。

```sh
npx wdio session diff
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--baseline <value>` | 用于比较的快照文件 |
| `--scope <value>` | 仅对该 ref 或选择器范围内进行快照，同 `snapshot --scope` |
| `--interactive` | 仅交互式元素，同 `snapshot -i` |

**示例**

```sh
# 查看一次点击改变了什么
npx wdio session click e7 && npx wdio session diff

# 与已保存的快照比较
npx wdio session diff --baseline before.yml
```

另请参阅：[`snapshot`](#snapshot)、[`find`](#find)。

## `screenshot` {#screenshot}

将视口、元素或整个页面保存为 PNG。适用于 Web、原生移动端、原生桌面端。

输出文件路径和图像尺寸。当问题涉及布局或外观时截图；读取文本和状态请使用 `snapshot` 和 `get`。

```sh
npx wdio session screenshot [target]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 否 | 要截取元素的 ref 或选择器 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--full` | 整个页面（Web） |
| `--path <value>` | 输出文件 |

**示例**

```sh
# 截取视口
npx wdio session screenshot

# 截取一个元素
npx wdio session screenshot e5 --path card.png

# 截取整个页面
npx wdio session screenshot --full
```

另请参阅：[`visual`](#visual)、[`pdf`](#pdf)、[`snapshot`](#snapshot)。

## `pdf` {#pdf}

将当前页面保存为 PDF。适用于 Web。

调用 `browser.savePDF`。BiDi 会话在 Chrome、Edge 和 Firefox 中无论有头还是无头均通过 `browsingContext.print` 打印。Classic 会话使用 `printPage`，旧版 Chrome 仅在无头模式下支持。

```sh
npx wdio session pdf [file]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `file` | 否 | 输出文件（必须以 .pdf 结尾） |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--path <value>` | 输出文件（必须以 .pdf 结尾） |

**示例**

```sh
# 在当前目录中写入 report.pdf
npx wdio session pdf report.pdf
```

另请参阅：[`screenshot`](#screenshot)。

## `source` {#source}

保存页面 HTML 或应用 XML。适用于 Web、原生移动端、原生桌面端。

写入文件并输出其路径和大小。当快照隐藏了你需要的内容（例如用于选择器的属性）时使用。

```sh
npx wdio session source
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--path <value>` | 输出文件 |

**示例**

```sh
# 将 HTML 保存到当前位置
npx wdio session source --path page.html
```

另请参阅：[`snapshot`](#snapshot)、[`get`](#get)。

## `get` {#get}

读取文本、html、值、属性、标题、URL、数量或边界框。适用于 Web。

输出值，然后输出它运行的 WebdriverIO 代码（`→ …`）。传入 -q 仅输出值，例如用于存入 shell 变量。在为某个值编写断言之前，先读取它。

```sh
npx wdio session get <sub> [target] [name]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | 否 | Ref 或选择器（title 和 url 不使用） |
| `name` | 否 | 属性名（仅 attr） |

**示例**

```sh
# 某个 ref 的文本
npx wdio session get text e1

# 当前 URL
npx wdio session get url

# 仅获取值，用于 shell 变量
url=$(npx wdio session get url -q)

# 链接的 href
npx wdio session get attr e3 href

# 匹配的元素数量
npx wdio session get count "aria/Remove"
```

另请参阅：[`is`](#is)、[`wait`](#wait)、[`exec`](#exec)。

## `is` {#is}

检查元素是否可见、已启用或已勾选。适用于 Web。

输出 true 或 false，然后输出它运行的 WebdriverIO 代码；传入 -q 仅输出值。无论结果如何，退出码均为 0。

```sh
npx wdio session is <sub> <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | visible \| enabled \| checked |
| `target` | 是 | Ref 或选择器 |

**示例**

```sh
# 输出 true 或 false
npx wdio session is visible e1

# 通过标签检查按钮
npx wdio session is enabled "aria/Place order"
```

另请参阅：[`get`](#get)、[`wait`](#wait)。

## `logs` {#logs}

输出自上次调用以来的控制台、页面错误、网络和设备日志。适用于 Web、原生移动端。

每次调用都会推进读取游标，因此下次调用只显示新条目。在执行操作后运行它，可以查看该操作引发的错误。

```sh
npx wdio session logs
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--errors` | 仅错误 |
| `--network` | 仅网络条目 |
| `--since <value>` | 仅比该时长更新的条目（例如 30s） |
| `--peek` | 不推进读取游标 |
| `--source <browser\|driver\|logcat\|syslog\|main>` | 日志来源 |

**示例**

```sh
# 一次点击引发的错误
npx wdio session click e4 && npx wdio session logs --errors

# 最近的条目，并保留供下次调用
npx wdio session logs --since 30s --peek
```

另请参阅：[`requests`](#requests)。

## `navigate` {#navigate}

打开 URL。适用于 Web。

接受 `example.com`、完整 URL 以及相对于 baseUrl 的路径。会先离开所有 frame。输出新的 URL 和标题。

```sh
npx wdio session navigate <url>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `url` | 是 | URL（相对 URL 使用 baseUrl） |

**示例**

```sh
# 前往某个页面并查看
npx wdio session navigate /cart && npx wdio session snapshot -i

# 打开另一个网站
npx wdio session navigate example.com
```

另请参阅：[`back`](#back)、[`reload`](#reload)、[`wait`](#wait)。

## `back` {#back}

后退。适用于 Web。

```sh
npx wdio session back
```

**示例**

```sh
# 后退一页
npx wdio session back
```

另请参阅：[`forward`](#forward)、[`navigate`](#navigate)。

## `forward` {#forward}

前进。适用于 Web。

```sh
npx wdio session forward
```

**示例**

```sh
# 前进一页
npx wdio session forward
```

另请参阅：[`back`](#back)、[`navigate`](#navigate)。

## `reload` {#reload}

重新加载页面。适用于 Web。

```sh
npx wdio session reload
```

**示例**

```sh
# 重新加载并等待网络空闲
npx wdio session reload && npx wdio session wait --load networkidle
```

另请参阅：[`navigate`](#navigate)、[`wait`](#wait)。

## `wait` {#wait}

等待元素、文本、URL、加载状态、条件或若干毫秒。适用于 Web。

只能传入以下其中一项：ref 或选择器、--text、--url、--load、--fn 或毫秒数。超过 --limit 后以退出码 1 失败。

无论在此处还是在命令链中使用 `sleep`，都应优先使用条件而非暂停。超过 30 秒的暂停会被拒绝。

```sh
npx wdio session wait [target]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 否 | Ref、选择器或毫秒数 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--text <value>` | 等待直到页面包含该文本 |
| `--url <value>` | 等待直到 URL 匹配（子字符串，或 * 和 ** 通配符） |
| `--load <value>` | domcontentloaded、load 或 networkidle |
| `--fn <value>` | 等待直到该 JavaScript 表达式为 true |
| `--state <value>` | 配合目标使用：visible（默认）、hidden、enabled 或 disabled |
| `--limit <n>` | 等待的毫秒数（默认 10000） |

**示例**

```sh
# 等待直到某个 ref 可见
npx wdio session wait e1

# 等待直到加载动画消失
npx wdio session wait "aria/Loading" --state hidden

# 执行操作，等待结果，再次查看
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# 等待 URL
npx wdio session wait --url "**/dashboard"

# 等待直到没有进行中的请求
npx wdio session wait --load networkidle

# 暂停 500ms
npx wdio session wait 500
```

另请参阅：[`find`](#find)、[`is`](#is)、[`get`](#get)。

## `click` {#click}

点击元素。适用于 Web、原生移动端、原生桌面端。

输出被点击的内容；如果点击触发了导航，还会输出新的 URL。在下一个页面上使用 ref 之前，请先获取新快照。隐藏或被遮挡的元素会立即失败，并说明遮挡物是什么。`x,y` 点击视口中的某个点（从左上角起的像素，与截图一致），用于没有 ref 的内容，例如 canvas 或地图。

```sh
npx wdio session click <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）、WebdriverIO 选择器或 x,y 视口坐标 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--double` | 双击 |
| `--right` | 右键点击 |
| `--new-tab` | 在新标签页中打开链接并切换到该标签页 |

**示例**

```sh
# 点击最新快照中的某个 ref
npx wdio session click e3

# 通过无障碍名称点击
npx wdio session click "aria/Add to cart"

# 点击、等待、再次查看
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# 在新标签页中打开链接
npx wdio session click e8 --new-tab

# 点击视口中的某个点，例如地图上
npx wdio session click 320,480
```

另请参阅：[`tap`](#tap)、[`fill`](#fill)、[`wait`](#wait)、[`snapshot`](#snapshot)。

## `tap` {#tap}

轻触元素（移动端）。适用于原生移动端。

```sh
npx wdio session tap <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |

**示例**

```sh
# 轻触最新快照中的某个 ref
npx wdio session tap e2
```

另请参阅：[`click`](#click)、[`long-press`](#long-press)、[`swipe`](#swipe)。

## `fill` {#fill}

替换输入框的值。适用于 Web、原生移动端、原生桌面端。

会先清空字段。要向当前获得焦点的元素输入，请使用 `type`；要发送 Enter 等按键，请使用 `press`。

```sh
npx wdio session fill <target> <text..>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |
| `text` | 是 | 文本（目标之后的单词以空格连接） |

**示例**

```sh
# 填写字段
npx wdio session fill e2 ada@example.com

# 填写表单并提交
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

另请参阅：[`type`](#type)、[`press`](#press)、[`select`](#select)、[`check`](#check)。

## `type` {#type}

向元素或获得焦点的元素输入。适用于 Web、原生移动端、原生桌面端。

以按键形式发送文本，不清空任何内容：`type e2 Ada` 向 e2 输入，`type Ada` 向当前获得焦点的元素输入。要替换值，请使用 `fill`。

```sh
npx wdio session type <text..>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `text` | 是 | 文本（单词以空格连接）。以 ref 开头，例如 `type e2 Ada`，即可向该元素而非获得焦点的元素输入 |

**示例**

```sh
# 向字段输入
npx wdio session type e5 hello

# 向当前获得焦点的元素输入
npx wdio session focus e5 && npx wdio session type "hello"
```

另请参阅：[`fill`](#fill)、[`press`](#press)、[`focus`](#focus)。

## `press` {#press}

按键，例如 Enter、Control+a。适用于 Web、原生桌面端。

使用 + 组合按键。名称不区分大小写；接受 ctrl、cmd、esc、up、down、left 和 right 等简写。

```sh
npx wdio session press <keys>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `keys` | 是 | 按键组合 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--times <n>` | 按下的次数（最多 100），例如用于移动滑块 |

**示例**

```sh
# 提交表单
npx wdio session press Enter

# 将获得焦点的滑块移动五步
npx wdio session press ArrowRight --times 5

# 全选
npx wdio session press Control+a

# 将焦点移回上一个
npx wdio session press Shift+Tab
```

另请参阅：[`type`](#type)、[`fill`](#fill)。

## `select` {#select}

选择 `<select>` 的选项。适用于 Web。

```sh
npx wdio session select <target> <value>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |
| `value` | 是 | 选项文本、值或索引 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--by <text\|value\|index>` | 匹配选项的方式（默认 text） |

**示例**

```sh
# 按可见文本选择
npx wdio session select e6 Germany

# 按值选择
npx wdio session select e6 de --by value
```

另请参阅：[`fill`](#fill)、[`check`](#check)。

## `upload` {#upload}

设置文件输入框。适用于 Web。

路径相对于你的工作目录。目标应是 `<input type="file">` 本身，而不是打开文件选择器的按钮。

```sh
npx wdio session upload <target> <file>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |
| `file` | 是 | 要上传的文件 |

**示例**

```sh
# 附加文件
npx wdio session upload e9 ./fixtures/avatar.png
```

另请参阅：[`fill`](#fill)。

## `hover` {#hover}

将指针移到元素上方。适用于 Web、原生桌面端。

```sh
npx wdio session hover <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |

**示例**

```sh
# 打开悬停菜单并查看
npx wdio session hover e4 && npx wdio session snapshot -i
```

另请参阅：[`click`](#click)。

## `focus` {#focus}

使元素获得焦点。适用于 Web。

```sh
npx wdio session focus <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |

**示例**

```sh
# 在 `type` 之前让字段获得焦点
npx wdio session focus e5
```

另请参阅：[`type`](#type)、[`press`](#press)。

## `check` {#check}

勾选复选框或单选按钮。适用于 Web。

如果已勾选则不执行任何操作；如果最终未被勾选则失败。

```sh
npx wdio session check <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |

**示例**

```sh
# 接受条款
npx wdio session check e7
```

另请参阅：[`uncheck`](#uncheck)、[`is`](#is)。

## `uncheck` {#uncheck}

取消勾选复选框。适用于 Web。

如果已取消勾选则不执行任何操作。已选中的单选按钮无法取消勾选。

```sh
npx wdio session uncheck <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |

**示例**

```sh
# 退订新闻邮件
npx wdio session uncheck e7
```

另请参阅：[`check`](#check)、[`is`](#is)。

## `drag` {#drag}

将一个元素拖放到另一个元素上。适用于 Web、原生移动端、原生桌面端。

```sh
npx wdio session drag <from> <to>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `from` | 是 | 要拖动的 ref 或选择器 |
| `to` | 是 | 要放置到的 ref 或选择器 |

**示例**

```sh
# 将卡片移动到另一列
npx wdio session drag e3 e9
```

另请参阅：[`scroll`](#scroll)。

## `scroll` {#scroll}

将元素滚动到可见位置或滚动页面。适用于 Web。

不带目标时向下滚动 600px。懒加载的内容会出现在下一个快照中。

```sh
npx wdio session scroll [target]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 否 | Ref、选择器、up、down、top 或 bottom |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--px <n>` | up/down 的像素数（默认 600） |

**示例**

```sh
# 将元素滚动到可见位置
npx wdio session scroll e40

# 加载更多结果并查看
npx wdio session scroll bottom && npx wdio session snapshot -i

# 滚动两屏
npx wdio session scroll down --px 1200
```

另请参阅：[`swipe`](#swipe)、[`snapshot`](#snapshot)。

## `swipe` {#swipe}

滑动屏幕（移动端）。适用于原生移动端。

```sh
npx wdio session swipe <direction>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `direction` | 是 | up \| down \| left \| right |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--percent <n>` | 滑动长度 0..1 |

**示例**

```sh
# 滚动列表并查看
npx wdio session swipe up && npx wdio session snapshot
```

另请参阅：[`scroll`](#scroll)、[`tap`](#tap)。

## `long-press` {#long-press}

长按元素（移动端）。适用于原生移动端。

```sh
npx wdio session long-press <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref（e12）或 WebdriverIO 选择器 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--duration <n>` | 毫秒数 |

**示例**

```sh
# 打开上下文菜单
npx wdio session long-press e4 --duration 1500
```

另请参阅：[`tap`](#tap)。

## `tabs` {#tabs}

列出、打开、切换或关闭标签页。适用于 Web。

不带子命令时，列出带索引的标签页；当前标签页会被标记。`new` 打开并切换到新标签页。`switch` 和 `close` 接受索引或句柄。

```sh
npx wdio session tabs [sub] [arg]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 否 | switch \| new \| close |
| `arg` | 否 | 索引、句柄或 URL |

**示例**

```sh
# 列出标签页
npx wdio session tabs

# 打开一个标签页
npx wdio session tabs new http://localhost:3000/help

# 回到第一个标签页
npx wdio session tabs switch 0

# 关闭第二个标签页
npx wdio session tabs close 1
```

另请参阅：[`windows`](#windows)、[`frame`](#frame)。

## `windows` {#windows}

列出或切换窗口。适用于 Web、原生桌面端。

```sh
npx wdio session windows [sub] [arg]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 否 | switch |
| `arg` | 否 | 索引或句柄 |

**示例**

```sh
# 列出窗口
npx wdio session windows

# 切换到第二个窗口
npx wdio session windows switch 1
```

另请参阅：[`tabs`](#tabs)。

## `frame` {#frame}

切换到 iframe、父级或顶层。适用于 Web。

页面快照已经显示了其中 iframe 的内容，并带有可供操作直接使用的 ref，因此只有在需要一段时间内在某个 frame 中工作，或查看快照中被截断的 frame 时，才需要使用 `frame`。在切换回去之前，快照和操作都作用于当前 frame。`navigate` 会返回顶层文档。

```sh
npx wdio session frame <target>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 是 | Ref、选择器、parent 或 top |

**示例**

```sh
# 进入 iframe 并查看其内部
npx wdio session frame e12 && npx wdio session snapshot -i

# 返回页面
npx wdio session frame top
```

另请参阅：[`tabs`](#tabs)、[`snapshot`](#snapshot)。

## `contexts` {#contexts}

列出或切换原生/webview 上下文。适用于原生移动端。

```sh
npx wdio session contexts [sub] [name]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 否 | switch |
| `name` | 否 | 上下文名称 |

**示例**

```sh
# 列出 NATIVE_APP 和 WEBVIEW 上下文
npx wdio session contexts

# 操控 webview
npx wdio session contexts switch WEBVIEW_com.example.shop
```

另请参阅：[`snapshot`](#snapshot)。

## `dialog` {#dialog}

接受、关闭或报告打开的对话框。适用于 Web、原生移动端。

打开的 alert、confirm 或 prompt 会阻塞其他操作，这些操作会失败并提示运行此命令。

```sh
npx wdio session dialog <sub>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | accept \| dismiss \| status |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--text <value>` | Prompt 文本（仅 accept） |

**示例**

```sh
# 显示打开的对话框
npx wdio session dialog status

# 确认
npx wdio session dialog accept

# 回答 prompt
npx wdio session dialog accept --text "Ada"
```

另请参阅：[`click`](#click)。

## `app` {#app}

启动、终止、安装或查询应用。适用于原生移动端、原生桌面端。

```sh
npx wdio session app <sub> <id>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | launch \| terminate \| install \| state |
| `id` | 是 | 应用 id、bundle id 或文件 |

**示例**

```sh
# 重启应用
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# 它在运行吗？
npx wdio session app state com.example.shop
```

另请参阅：[`deeplink`](#deeplink)、[`background`](#background)。

## `deeplink` {#deeplink}

打开深层链接。适用于原生移动端。

```sh
npx wdio session deeplink <url>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `url` | 是 | URL |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--package <value>` | Android 包名或 iOS bundle id |

**示例**

```sh
# 打开商品页面
npx wdio session deeplink shop://product/42 --package com.example.shop
```

另请参阅：[`app`](#app)。

## `rotate` {#rotate}

旋转设备。适用于原生移动端。

```sh
npx wdio session rotate <orientation>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `orientation` | 是 | portrait \| landscape |

**示例**

```sh
# 将设备横置
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

隐藏屏幕键盘。适用于原生移动端。

```sh
npx wdio session keyboard <sub>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | hide |

**示例**

```sh
# 露出被键盘遮挡的元素
npx wdio session keyboard hide
```

## `background` {#background}

将应用切换到后台。适用于原生移动端。

```sh
npx wdio session background <seconds>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `seconds` | 是 | 秒数（-1 表示一直保持在后台） |

**示例**

```sh
# 将应用置于后台 3 秒
npx wdio session background 3
```

另请参阅：[`app`](#app)。

## `lock` {#lock}

锁定设备。适用于原生移动端。

```sh
npx wdio session lock
```

**示例**

```sh
# 锁定屏幕
npx wdio session lock
```

另请参阅：[`unlock`](#unlock)。

## `unlock` {#unlock}

解锁设备。适用于原生移动端。

```sh
npx wdio session unlock
```

**示例**

```sh
# 解锁屏幕
npx wdio session unlock
```

另请参阅：[`lock`](#lock)。

## `geolocation` {#geolocation}

设置地理位置。适用于 Web、原生移动端。

```sh
npx wdio session geolocation <lat> <lon>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `lat` | 是 | 纬度 |
| `lon` | 是 | 经度 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--accuracy <n>` | 精度，单位为米 |

**示例**

```sh
# 假装位于柏林
npx wdio session geolocation 52.52 13.405
```

另请参阅：[`emulate`](#emulate)。

## `emulate` {#emulate}

模拟设备、视口、网络、CPU、时钟或 BiDi 模拟范围。适用于 Web。

模拟会一直保持，直到执行 `emulate reset` 或会话结束；再次设置同类模拟会替换之前的设置。不带值的 `emulate device` 会列出设备名称。网络预设和 CPU 节流需要 Chromium 浏览器。

```sh
npx wdio session emulate <sub> [value]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | 否 | 模拟的值 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--dpr <n>` | 设备像素比（viewport） |
| `--tick <n>` | 将模拟时钟推进若干毫秒（clock） |

**示例**

```sh
# 模拟手机
npx wdio session emulate device "iPhone 15"

# 设置视口
npx wdio session emulate viewport 375x812 --dpr 3

# 切换到离线
npx wdio session emulate network offline

# 深色模式
npx wdio session emulate color-scheme dark

# 冻结日期
npx wdio session emulate clock 2030-01-01T00:00:00Z

# 减少动态效果
npx wdio session emulate media prefersReducedMotion=reduce

# 撤销所有模拟
npx wdio session emulate reset
```

另请参阅：[`geolocation`](#geolocation)、[`screenshot`](#screenshot)。

## `requests` {#requests}

列出捕获的网络请求（BiDi）。适用于 Web。

```sh
npx wdio session requests
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--filter <value>` | 子字符串或通配符 |
| `--failed` | 仅失败的请求 |
| `--since <value>` | 仅比该时长更新的请求 |
| `--limit <n>` | 最大行数（默认 50） |

**示例**

```sh
# 仅 API 调用
npx wdio session requests --filter "**/api/**"

# 一次点击导致失败的请求
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

另请参阅：[`mock`](#mock)、[`logs`](#logs)。

## `mock` {#mock}

为 URL 模式模拟响应（BiDi）。适用于 Web。

输出 mock id（m1、m2……）。再次模拟相同的模式会替换之前的 mock。

```sh
npx wdio session mock <pattern>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `pattern` | 是 | URL 模式 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--status <n>` | 状态码 |
| `--body <value>` | 以 JSON/文本或文件路径表示的响应体 |
| `--header <value>` | 响应头 k:v（可重复） |
| `--abort` | 中止匹配的请求 |
| `--method <value>` | 仅该方法 |
| `--once` | 仅下一个请求 |

**示例**

```sh
# 返回固定的 JSON
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# 使下一个请求失败
npx wdio session mock "**/api/cart" --status 500 --once

# 阻止图片
npx wdio session mock "**/*.png" --abort
```

另请参阅：[`unmock`](#unmock)、[`requests`](#requests)。

## `unmock` {#unmock}

移除 mock。适用于 Web。

```sh
npx wdio session unmock [pattern]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `pattern` | 否 | 模式或 mock id |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--all` | 移除所有 mock |

**示例**

```sh
# 移除一个 mock
npx wdio session unmock m1

# 移除所有 mock
npx wdio session unmock --all
```

另请参阅：[`mock`](#mock)。

## `cookies` {#cookies}

获取、设置或清除 cookie。适用于 Web。

不带子命令时，以 name=value 形式输出所有 cookie。不带名称的 `clear` 会删除所有 cookie。

```sh
npx wdio session cookies [sub] [name] [value]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 否 | get \| set \| clear |
| `name` | 否 | Cookie 名称 |
| `value` | 否 | Cookie 值 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--domain <value>` | Cookie 域（set） |
| `--path <value>` | Cookie 路径（set） |
| `--http-only` | HttpOnly cookie（set） |
| `--secure` | Secure cookie（set） |
| `--same-site <value>` | lax、strict、none 或 default（set） |
| `--expiry <n>` | 以秒为单位的 Unix 时间戳表示的过期时间（set） |

**示例**

```sh
# 列出 cookie
npx wdio session cookies

# 某个 cookie 的值
npx wdio session cookies get session

# 设置 cookie 并重新加载
npx wdio session cookies set session abc && npx wdio session reload

# 删除所有 cookie
npx wdio session cookies clear
```

另请参阅：[`storage`](#storage)、[`state`](#state)。

## `storage` {#storage}

获取、设置或清除 localStorage（或 sessionStorage）。适用于 Web。

不带子命令时，输出所有条目。不带键的 `clear` 会清空存储。

```sh
npx wdio session storage [sub] [key] [value]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 否 | get \| set \| clear |
| `key` | 否 | 键 |
| `value` | 否 | 值 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--session-storage` | 使用 sessionStorage |

**示例**

```sh
# 列出 localStorage
npx wdio session storage

# 设置一个键
npx wdio session storage set token abc

# 清空 sessionStorage
npx wdio session storage clear --session-storage
```

另请参阅：[`cookies`](#cookies)、[`state`](#state)。

## `state` {#state}

保存或加载 cookie 和存储。适用于 Web。

`save` 将当前源的 cookie、localStorage 和 sessionStorage 写入 JSON 文件。`load` 打开该源并恢复它们，例如用于跳过登录。

```sh
npx wdio session state <sub> <file>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | save \| load |
| `file` | 是 | 状态文件 |

**示例**

```sh
# 保存已登录状态
npx wdio session state save .wdio/logged-in.json

# 以已登录状态开始
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

另请参阅：[`cookies`](#cookies)、[`storage`](#storage)。

## `visual` {#visual}

通过 @wdio/visual-service 进行视觉快照。适用于 Web、原生移动端、原生桌面端。

`save` 在 .wdio/visual/baseline 下存储基线，`check` 与基线比较并输出差异，`accept` 将最后一次的实际图像设为基线，`list` 显示标签。项目中需要安装 @wdio/visual-service。

```sh
npx wdio session visual <sub> [tag]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | save \| check \| accept \| list |
| `tag` | 否 | 图像标签 |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--element <value>` | 仅该元素 |
| `--full` | 整个页面 |
| `--tabbable` | 可 Tab 导航的页面 |
| `--threshold <n>` | 允许的差异百分比（默认 0） |
| `--all` | accept：所有标签 |

**示例**

```sh
# 存储基线
npx wdio session visual save cart

# 与基线比较
npx wdio session visual check cart --threshold 0.5

# 接受预期的变更
npx wdio session visual accept cart
```

另请参阅：[`screenshot`](#screenshot)。

## `trace` {#trace}

记录每一步，并附带截图和快照。

`stop` 输出跟踪目录和步骤记录。

```sh
npx wdio session trace <sub>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | start \| stop |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--screenshots` | 每一步后截图（使用 --no-screenshots 跳过） |
| `--snapshots` | 每一步后快照（使用 --no-snapshots 跳过） |

**示例**

```sh
# 开始跟踪
npx wdio session trace start

# 停止并输出步骤记录
npx wdio session trace stop
```

另请参阅：[`record`](#record)、[`history`](#history)。

## `record` {#record}

录制视频。适用于 Web、原生移动端。

```sh
npx wdio session record <sub>
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `sub` | 是 | start \| stop |

**标志**

| 标志 | 描述 |
| --- | --- |
| `--fps <n>` | 每秒帧数（默认 5） |
| `--path <value>` | 输出文件 |

**示例**

```sh
# 开始录制
npx wdio session record start

# 停止并保存视频
npx wdio session record stop --path checkout.mp4
```

另请参阅：[`trace`](#trace)、[`screenshot`](#screenshot)。

## `history` {#history}

输出已记录的步骤。

每个改变页面的操作都会记录其运行的 WebdriverIO 代码。`export` 会将此历史转换为测试规范文件。

```sh
npx wdio session history
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--clear` | 清除历史 |

**示例**

```sh
# 显示目前为止的步骤
npx wdio session history

# 在要保留的步骤之前重新开始记录
npx wdio session history --clear
```

另请参阅：[`export`](#export)、[`exec`](#exec)。

## `export` {#export}

从历史生成测试规范文件。

写入一个包含已记录步骤的 describe/it 测试规范。ref 会变为稳定的选择器，辅助函数会变为自定义命令。不带 --out 时，文件会写入产物目录。使用 `wdio run` 运行它以确认其能通过。

```sh
npx wdio session export
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--out <value>` | 输出文件 |
| `--title <value>` | 测试套件标题 |
| `--page-objects` | 生成页面对象 |
| `--framework <mocha\|jasmine>` | 框架（默认 mocha） |

**示例**

```sh
# 写入测试规范
npx wdio session export --out test/specs/cart.e2e.ts

# 写入测试规范并运行
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

另请参阅：[`history`](#history)、[`helpers`](#helpers)。

## `resume` {#resume}

继续运行被 wdio run --debug=agent 暂停的测试。

`wdio run --debug=agent` 会暂停失败的测试，并将其公开为会话 debug-`<worker>`。使用任意操作检查它，然后恢复运行。对该会话执行 `close` 则会使测试失败。

```sh
npx wdio session resume
```

**示例**

```sh
# 查看暂停的测试，然后让它继续运行
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

另请参阅：[`close`](#close)、[`list`](#list)。

## `doctor` {#doctor}

检查你的环境。

每项检查输出一行，并为每个失败项给出修复方法。任一检查失败时以 1 退出。

```sh
npx wdio session doctor [target]
```

**参数**

| 名称 | 必需 | 描述 |
| --- | --- | --- |
| `target` | 否 | 仅检查该目标所需的内容 |

**示例**

```sh
# 检查所有内容
npx wdio session doctor

# 检查 Android 会话所需的内容
npx wdio session doctor android
```

另请参阅：[`open`](#open)。

## `skill` {#skill}

输出 agent skill。

```sh
npx wdio session skill
```

**标志**

| 标志 | 描述 |
| --- | --- |
| `--install <value>` | 将其写入 .agents/skills/wdio-session/SKILL.md（或该目录） |

**示例**

```sh
# 输出 skill
npx wdio session skill

# 将其添加到本项目
npx wdio session skill --install .
```