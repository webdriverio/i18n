---
id: dialog
title: Dialog 객체
---

Dialog 객체는 [`browser`](/docs/api/browser)에서 `browser.on('dialog')` 이벤트를 통해 전달됩니다.

Dialog 객체 사용 예시:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // 출력: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

`browser.on('dialog')` 또는 `browser.once('dialog')` 리스너가 하나 이상 존재하지 않는 한, 다이얼로그는 자동으로 닫힙니다. 리스너가 있는 경우에는 반드시 [`dialog.accept()`](/docs/api/dialog/accept) 또는 [`dialog.dismiss()`](/docs/api/dialog/dismiss)로 다이얼로그를 처리해야 합니다. 그렇지 않으면 페이지가 다이얼로그를 기다리며 멈추게 되고, 클릭과 같은 동작이 절대 완료되지 않습니다.

:::

:::info 모바일 네이티브 다이얼로그

네이티브 iOS/Android 권한 다이얼로그에 대해서는 브라우저 다이얼로그 이벤트가 발생하지 않습니다. 이러한 다이얼로그는 대신 [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) 및 [`browser.dismissDialog`](/docs/api/mobile/dismissDialog)로 처리하세요.

:::