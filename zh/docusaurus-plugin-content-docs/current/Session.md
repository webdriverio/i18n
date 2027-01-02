---
id: session
title: wdio session
description: 通过简短的 wdio session 命令在 shell 中驱动浏览器、移动应用或桌面应用，然后将操作步骤导出为测试。
---

`wdio session` 可在多条简短的 shell 命令之间保持同一个 WebdriverIO 会话处于活动状态。你可以用它来探索 UI、检查改动，并将有效的步骤转换为测试。它是 `@wdio/cli`（WebdriverIO v10）的一部分。

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

会话默认名为 `default`。只有在需要同时运行两个会话时才需要传入 `-s <name>`。[目标](/docs/session/targets)页面演示了如何在有界面的 Chrome 窗口和 Electron 窗口中驱动同一个 Expo 示例应用（guinea pig），两者均使用桌面尺寸。同一应用的 Android 和 iOS 命令也在该页面中。

## 安装 {#install}

`wdio session` 是 WebdriverIO CLI 的一部分。`npx wdio` 会安装无作用域的 [`wdio`](https://www.npmjs.com/package/wdio) 包并运行该 CLI。你无需自行安装 `@wdio/session`。

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` 会输出工作流程、按组分类的操作、全局标志和退出码。`<action> --help` 会输出该操作的参数、标志、支持的平台、示例以及相关操作。相同的内容也可以在[命令](/docs/session-commands)页面中找到。智能体技能（agent skill）只保留核心循环，其余内容则引导智能体查看 `--help`，因此当 CLI 变化时它不会过时。

使用以下命令搭建项目脚手架：

```sh
npm init wdio@latest
```

选择 "Set up coding agent support" 后，将写入 `.agents/skills/wdio-session/SKILL.md`、一个 `AGENTS.md` 章节以及一条 `.wdio/session/` 的 gitignore 条目。之后也可以通过以下命令安装该技能：

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` 会检查 Node.js、浏览器、Appium、SDK 和云服务凭据。`doctor <target>` 只检查该目标所需的内容。任何检查失败时，进程以退出码 1 退出。

## 打开页面并进行操作 {#open-a-page-and-act-on-it}

打开无头 Chrome（添加 `--headed` 可显示窗口）。`open` 会输出页面上的可交互元素：

```sh
npx wdio session open chrome http://localhost:3000
```

元素的形式类似 `button "Add to cart" [ref=e3]`。使用该 ref 即可。每个操作都会报告它在页面上引起的变化，并为新元素提供 ref，因此你很少需要单独运行 `snapshot`：

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`、`open edge` 和 `open safari` 接受相同的 URL。如果未安装 Chrome、Firefox 和 Edge，首次使用时会自动下载。本地 Safari 需要 macOS，云端或远程 Safari 可在任何主机上使用。

### Android {#android}

Android 和 iOS 通过 Appium 3 运行。`doctor android` 会报告缺失的服务器或驱动，并给出安装命令。

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS：`open ios --bundle-id com.example.shop`。原生桌面应用：`open macos --bundle-id com.example.shop` 和 `open windows --app Root`。

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` 和 `open dioxus ./my-app` 需要其驱动位于 `PATH` 中。在没有 `DISPLAY` 或 `WAYLAND_DISPLAY` 的 Linux 上，请安装 Xvfb 或 weston。

## 观察与 ref {#observation-and-refs}

| 命令 | 用途 |
| --- | --- |
| `snapshot --interactive` | 可操作的元素，每个元素都带有 ref |
| `snapshot --compact` | 相同的树，但移除了未命名的空包装元素 |
| `snapshot --urls` | 每个链接的链接地址 |
| `find "Add to cart"` | 新快照中的某一行 |
| `diff`、`snapshot --diff` | 自上次快照以来的变化 |
| `screenshot` | 布局。如果快照就能回答问题，则无需截图 |
| `pdf` | 当前页面的 PDF（`pdf report.pdf`）。BiDi 会话在有界面和无头模式下均可打印 |
| `source` | 页面 HTML 或原生 XML |

ref 来自最新的快照。页面导航后，请重新生成快照。旧的 ref 会以 `REF_STALE` 失败，未知的 ref 会以 `REF_NOT_FOUND` 失败。

## `exec` {#exec}

`exec` 用于运行 WebdriverIO 代码。命令必须始终使用 `await`。`$` 返回单个元素，元素不存在时会抛出异常。不存在同步模式，也没有 `browser.element`。

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

在 `exec` 中使用 `expect-webdriverio` 编写断言。当问题涉及屏幕的外观时，请使用 `visual check <tag>`（需要 `@wdio/visual-service`）。

## 导出 {#export}

`export` 会根据录制的步骤生成一个测试规范文件（spec）。ref 会被替换为稳定的选择器。

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`、`open edge` 和 `open safari` 接受相同的 URL。其他目标、快照、`exec`、导出以及暂停的测试运行，分别在本节的其他页面中介绍。

## 本节内容 {#this-section}

| 页面 | 用途 |
| --- | --- |
| [目标](/docs/session/targets) | 浏览器、Android、iOS、桌面、Electron、Tauri、Dioxus 和云设备，包括在 Chrome、Android 和 Electron 中运行的演示应用 |
| [快照与 ref](/docs/session/snapshots) | 屏幕上有什么，以及你要点击的 ref |
| [运行代码](/docs/session/exec) | `exec`、断言和视觉检查 |
| [导出测试](/docs/session/export) | 测试规范、页面对象和 `.wdio/helpers` |
| [调试测试](/docs/session/debug) | `wdio run --debug=agent` 和 `wdio repl --session` |
| [命令](/docs/session-commands) | 所有操作和标志 |

## 故障排除 {#troubleshooting}

| 消息 | 处理方法 |
| --- | --- |
| `SESSION_EXISTS` | 该名称的会话已在运行。使用 `-s` 指定其他名称，或使用 `open --replace`。 |
| `REF_STALE` / `REF_NOT_FOUND` | 重新运行 `snapshot`，并使用该输出中的 ref。 |
| `NOT_EDITABLE` | `fill` 的目标不是可编辑字段，其内部（或通过 `aria-controls`/`aria-owns`/label 关联的元素中）也没有唯一的可编辑字段。运行 `snapshot --scope <target>` 并填写该字段的 ref。 |
| `MISSING_DEPENDENCY` | 安装错误信息中提到的包，或运行 `wdio session doctor <target>`。 |
| `MISSING_APPIUM_DRIVER` | 运行错误信息中给出的 `npx appium driver install …` 命令。 |
| `MISSING_CREDENTIALS` | 导出所列出的环境变量。doctor 绝不会打印它们的值。 |
| `Session closed from wdio session` | 调试会话已被关闭。如果测试应继续运行，请使用恢复（resume）而不是关闭（close）。 |

退出码：0 表示成功，1 表示操作失败，2 表示用法错误，3 表示缺少依赖或凭据，4 表示不存在该名称的会话。

## 后续步骤 {#next-steps}

- [目标](/docs/session/targets) — 打开浏览器、Android 或 iOS 应用，或 Electron 窗口
- [面向编码智能体的 WebdriverIO](/docs/ai-agents) — 技能、文档和项目规则
- [wdio session 命令](/docs/session-commands) — 所有操作和标志