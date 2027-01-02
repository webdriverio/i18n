---
id: export
title: 将会话导出为测试
description: 将你在 wdio session 中执行的步骤转换为 spec、页面对象和自定义命令。
---

`export` 会根据录制的步骤生成一个 spec。其中的 ref 会被替换为稳定的选择器。对于网页，将按以下顺序使用第一个恰好匹配一个元素的选择器：测试 id（`data-testid`、`data-test`、`data-qa`）、[角色选择器](/docs/selectors#role-selector)（例如 `role/button[name="Add to cart"]`）、可访问名称（`aria/Add to cart`）、id、按钮或链接的文本、表单字段名称，最后是 CSS 路径。

当快照计算出的名称可能与驱动程序计算出的名称不一致时，例如名称紧邻图标、包含不间断空格或分布在多个块级元素中，就会跳过角色选择器或可访问名称。这种情况在 WebDriver BiDi 和经典会话中都会出现，此时会改用文本或 CSS 路径。当元素完全没有可用的选择器时（例如 shadow root 中多个无名称按钮中的一个），操作仍会在 ref 上执行。该步骤会被记录为 `ref('e12')` 并附带一条注释：它可以在会话中回放，但 `export` 会以 `Step N still contains ref()` 终止，直到该步骤被删除或改写为使用选择器。

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` 会在导出前打印这些步骤。`history clear` 会清除它们。

## 页面对象 {#page-objects}

`--page-objects` 会在 spec 旁边生成一个页面对象。选择器按其运行时所在的路径分组。录制步骤中的字面量 `$('…')` 会变成一个 getter。`$$`、恰好包含 `$('…')` 的字符串以及动态的 `$(selector)` 则保持原样。

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

如果输出目录中已存在页面对象，该命令会拒绝覆盖。请先更改 `--out` 或删除该文件。spec 文件本身则会被重新写入。

`exec` 步骤顶部的 `import` 会被提升到 spec 的顶部，位于测试函数之外。

## 辅助函数 {#helpers}

当某个步骤对于 `exec` 来说过长时，可以在 `.wdio/helpers/` 下添加一个文件。每个文件默认导出一个函数，该函数接收 browser 并通过 `addCommand` 注册命令。相对导入保持相对于该文件。裸包导入则从项目中解析。

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

辅助函数会在会话打开时加载，也可以通过 `npx wdio session helpers --reload` 重新加载。如果 `.wdio/helpers` 尚不存在，会话会监视它的创建。辅助函数在导出的测试中会成为自定义命令。

## 后续步骤 {#next-steps}

- [运行代码](/docs/session/exec) — `export` 所录制的步骤
- [命令](/docs/session-commands) — `export`、`history` 和 `helpers` 的参数