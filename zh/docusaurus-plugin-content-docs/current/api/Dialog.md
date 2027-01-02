---
id: dialog
title: Dialog 对象
description: Dialog 对象由 browser 通过 browser.on('dialog') 事件分发，用于处理浏览器对话框。
---

Dialog 对象由 [`browser`](/docs/api/browser) 通过 `browser.on('dialog')` 事件分发。

使用 Dialog 对象的示例：

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // 输出: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

对话框会被自动关闭，除非至少存在一个 `browser.on('dialog')` 或 `browser.once('dialog')` 监听器。当存在监听器时，必须通过 [`dialog.accept()`](/docs/api/dialog/accept) 或 [`dialog.dismiss()`](/docs/api/dialog/dismiss) 处理该对话框，否则页面将因等待对话框而冻结，点击等操作将永远无法完成。

:::

:::info 移动端原生对话框

对于 iOS/Android 原生权限对话框，不会触发浏览器对话框事件。请改用 [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) 和 [`browser.dismissDialog`](/docs/api/mobile/dismissDialog) 来处理这些对话框。

:::