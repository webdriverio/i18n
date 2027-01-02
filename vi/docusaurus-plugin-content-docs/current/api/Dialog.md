---
id: dialog
title: Đối tượng Dialog
description: Tìm hiểu cách xử lý các hộp thoại trình duyệt bằng đối tượng Dialog thông qua sự kiện browser.on('dialog') trong WebdriverIO.
---

Các đối tượng Dialog được phát ra bởi [`browser`](/docs/api/browser) thông qua sự kiện `browser.on('dialog')`.

Một ví dụ về cách sử dụng đối tượng Dialog:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // xuất ra: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

Các hộp thoại sẽ tự động bị đóng, trừ khi có ít nhất một listener `browser.on('dialog')` hoặc `browser.once('dialog')`. Khi có listener, nó phải gọi [`dialog.accept()`](/docs/api/dialog/accept) hoặc [`dialog.dismiss()`](/docs/api/dialog/dismiss) để xử lý hộp thoại - nếu không, trang sẽ bị treo trong khi chờ hộp thoại, và các thao tác như click sẽ không bao giờ hoàn thành.

:::

:::info Hộp thoại native trên thiết bị di động

Các sự kiện dialog của trình duyệt không được phát ra cho các hộp thoại cấp quyền native trên iOS/Android. Thay vào đó, hãy xử lý chúng bằng [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) và [`browser.dismissDialog`](/docs/api/mobile/dismissDialog).

:::