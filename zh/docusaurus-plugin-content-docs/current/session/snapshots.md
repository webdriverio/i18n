---
id: snapshots
title: 快照与引用
description: 使用 wdio session snapshot 读取页面，然后对其输出的引用执行操作。
---

点击之前先获取快照。快照是可供操作的元素列表。每个可交互的行都以一个引用结尾，例如 `[ref=e3]`。

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
```

一行内容形如 `button "Add to cart" [ref=e3]`。下一条命令使用该引用：

```sh
npx wdio session click e3
```

引用来自最新的快照。页面导航后，请重新获取快照。旧的引用会以 `REF_STALE` 失败，未知的引用会以 `REF_NOT_FOUND` 失败。

:::caution 实验性功能

快照的文本布局，以及 `--json` 为其输出的结构，均属于实验性功能：次要版本可能会更改它们，例如与 [DevTools trace](/docs/devtools/wdio/trace-mode) 共用同一个快照引擎。引用语法（`e3`、`@e3`）、接受引用的操作以及它们记录的代码保持稳定。请从快照中获取引用，不要解析其行中的其余内容。

:::

## 运行什么 {#what-to-run}

| 命令 | 用途 |
| --- | --- |
| `snapshot --interactive` | 可供操作的元素，每个都带有引用 |
| `find "Add to cart"` | 每个匹配项及其周围的节点，例如整个列表项，因此匹配项旁边的值也会一并显示。`-A`、`-B` 和 `-C` 会像 grep 一样输出纯文本行上下文 |
| `diff`、`snapshot --diff` | 自上一次快照以来发生的变化。使用 `snapshot --diff` 时，`--offset` 大于 1 以及 Web 的 `--viewport` 属于用法错误；超过 `--max-chars` 的差异会在某一行处截断，并给出快照文件名 |
| `screenshot` | 布局。当快照就能回答问题时可跳过 |
| `source` | 页面 HTML 或原生 XML |

不带 `--interactive` 的 `snapshot` 会包含更多的树内容。当你准备点击或输入时，优先使用 `--interactive`。

## 操作带来了哪些变化 {#what-an-action-changed}

在 Web 会话中，`open` 会输出其打开页面的交互式快照，而每个可能改变页面的操作（`click`、`fill`、`type`、`press`、`select`、`check`、`navigate`、`frame` 等）都会报告发生的变化：

```text
Clicked e6 (button "Start subscription")
Changes:
+ - status "Subscription started. Confirmation code: 4F2A9C"
```

当操作打开了一个标签页时，报告会说明这一点（`Opened a new tab [1]: https://…`）；在你运行 `tabs switch` 之前，会话会停留在当前标签页。当页面是机器人检测页（Cloudflare、DataDome、Akamai 等）而非网站本身时，报告也会指出这一点，每个页面提示一次。会话不会尝试绕过它；在无头浏览器中，它会建议使用 `--headed` 重新打开。

在同一页面上，你会得到新增或变化的行及其引用，其中也包括非交互式的文本，例如上面的 status。导航之后，你会得到新页面的交互式元素；如果页面较大，则会得到一行指向 `find` 的摘要。因此在操作之后，你很少需要再单独运行 `snapshot`。设置 `WDIO_SESSION_CHANGES=0` 可关闭该报告，传入 `open --no-snapshot` 可跳过 `open` 之后的快照。

## 框架 {#frames}

在 WebDriver BiDi 会话中，快照会在页面 iframe 所在位置之下显示其内容，包括跨域 iframe：

```text
- iframe "Payment" [ref=e4]
  - textbox "Card number" [ref=e5]
  - button "Pay" [ref=e6]
```

对这些引用执行的操作会进入框架、执行操作，然后返回页面，输出的代码也会这样做。最多显示五个 iframe，每个在 300 个元素处截断；`frame e4` 和 `snapshot` 会显示被截断框架的全部内容。小于 100 平方像素的 iframe（例如跟踪像素）会被忽略。

## Shadow DOM 与没有角色的可点击元素 {#shadow-dom-and-clickable-elements-without-a-role}

使用 WebDriver BiDi 时，快照还会覆盖封闭的 shadow root，并且仅带有点击监听器的元素（通过 `addEventListener` 绑定的图标）也会获得引用。此类元素没有可访问名称，因此快照会改为对其进行描述：

```text
- generic [ref=e8] (icon 3 of 3 in "Invoice #1002 · Contoso Ltd · $860.00")
```

在 Android、iOS、macOS 和 Windows 上，快照来自 Appium 页面源码。两个共享同一 accessibility id 的控件，如果其余选择器不同，则仍为各自独立的引用。`snapshot --scope e3` 会将树限制在该引用范围内。

## 重复的控件 {#repeated-controls}

当多个控件共享相同的角色和名称时，例如产品表格中每一行的 "Add to cart" 按钮，引用行会以 `∈ "<text>"` 结尾，其中的文本是包含该控件且不包含其他同名控件的行、卡片或列表项的文本：

```text
- button "Add to cart" [ref=e9] ∈ "Desk lamp · Brass · In stock · $49.00"
```

该文本会在 80 个字符处截断。如果控件所在的项是页面地标（例如页眉和页脚中都有的 "Sign in" 链接），则不会附加该文本。可见表单控件的标签不会被单独列出：控件本身带有该名称。

## 原生点按 {#native-taps}

Web 会话使用 `click`。移动端和原生桌面会话对同一引用使用 `tap`：

```sh
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

## 故障排除 {#troubleshooting}

| 消息 | 处理方法 |
| --- | --- |
| `REF_STALE` | 上一次快照中的元素已不存在。运行 `snapshot` 并使用新的引用。 |
| `REF_NOT_FOUND` | 该 id 从未在此会话中出现过。你命令中的引用与最新快照不匹配。 |
| `NO_MATCH` | `find` 没有找到该文本。获取快照并查看实际存在的名称。 |
| `NOT_EDITABLE` | `fill` 的目标不是可编辑字段，且其内部（或通过 `aria-controls`/`aria-owns`/label 关联）没有唯一的可编辑字段。运行 `snapshot --scope <target>` 并对字段的引用执行 fill。 |

## 后续步骤 {#next-steps}

- [运行代码](/docs/session/exec) — 超过一条命令的断言和步骤
- [命令](/docs/session-commands) — `snapshot`、`find`、`diff`、`screenshot` 和 `source` 的参数