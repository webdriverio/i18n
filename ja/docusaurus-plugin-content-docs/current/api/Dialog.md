---
id: dialog
title: Dialogオブジェクト
description: browser.on('dialog')イベントを介してディスパッチされるDialogオブジェクトの概要と使用例です。
---

Dialogオブジェクトは、[`browser`](/docs/api/browser)によって`browser.on('dialog')`イベントを介してディスパッチされます。

Dialogオブジェクトの使用例:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // 出力: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

ダイアログは、`browser.on('dialog')`または`browser.once('dialog')`リスナーが少なくとも1つ存在しない限り、自動的に閉じられます。リスナーが存在する場合は、[`dialog.accept()`](/docs/api/dialog/accept)または[`dialog.dismiss()`](/docs/api/dialog/dismiss)のいずれかでダイアログを処理する必要があります。そうしないと、ページはダイアログの処理待ちでフリーズし、クリックなどのアクションが完了しなくなります。

:::

:::info モバイルのネイティブダイアログ

ブラウザのダイアログイベントは、iOS/Androidのネイティブな権限ダイアログに対しては発行されません。それらのダイアログには、代わりに[`browser.acceptDialog`](/docs/api/mobile/acceptDialog)および[`browser.dismissDialog`](/docs/api/mobile/dismissDialog)を使用してください。

:::