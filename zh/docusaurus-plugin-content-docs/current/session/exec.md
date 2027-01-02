---
id: exec
title: 在会话中运行代码
description: 使用 exec 在实时 wdio 会话中运行 WebdriverIO 代码和断言。
---

`exec` 在已打开的会话中运行 WebdriverIO 代码。当某个步骤不只是单个 `click` 或 `fill` 时使用它，所有断言也都应使用它。

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

命令始终要加 `await`。`$` 返回单个元素，元素不存在时会抛出错误。`$$` 返回一个列表。不存在同步模式，也没有 `browser.element`。

你声明的名称在下一次 `exec` 中仍然可用。顶层的 `import` 会从项目目录加载。

## 参数 {#arguments}

`--args` 传入一个 JSON 数组，代码可以通过 `args` 读取它。录制和导出的代码中会直接写入这些值，因此每个步骤无需参数即可运行：

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

传入参数时，声明或赋值 `args` 的代码会被拒绝。每次使用 `args` 都会内联为一个新的值，因此身份比较以及通过方法进行的修改（例如 `args.push(1)`）不会在录制和导出的代码中保留。

## 断言 {#assertions}

使用 `expect-webdriverio` 将断言放在 `exec` 中。请在项目中安装它。如果未安装，`expect(...)` 会失败并给出安装提示。

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

当需要确认屏幕的外观时，请使用 `visual check <tag>`。该命令需要 `@wdio/visual-service`：

```sh
npx wdio session visual check cart
```

`visual accept cart` 会将该标签最新的实际图像复制并覆盖基线图像。它不会复制共享该标签前缀的旧图像。

## 何时改用快捷命令 {#when-to-use-a-shortcut-instead}

对于单次交互，`click`、`fill`、`type`、`press` 和 `tap` 比 `exec` 更简短，并且会打印它们所运行的 WebdriverIO 代码行。建议结合最新 [快照](/docs/session/snapshots) 中的 ref 使用这些命令。对于等待、断言以及任何需要多个命令的操作，请使用 `exec`。

## 后续步骤 {#next-steps}

- [导出测试](/docs/session/export) — 保存步骤，包括 `exec`
- [命令](/docs/session-commands) — `exec` 和 `visual` 的参数选项