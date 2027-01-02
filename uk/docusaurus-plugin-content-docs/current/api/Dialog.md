---
id: dialog
title: Об'єкт Dialog
description: Об'єкти Dialog надсилаються браузером через подію browser.on('dialog') та дозволяють приймати або відхиляти діалогові вікна.
---

Об'єкти Dialog надсилаються [`browser`](/docs/api/browser) через подію `browser.on('dialog')`.

Приклад використання об'єкта Dialog:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // виводить: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

Діалогові вікна відхиляються автоматично, якщо немає принаймні одного слухача `browser.on('dialog')` або `browser.once('dialog')`. Коли слухач присутній, він повинен або прийняти діалог за допомогою [`dialog.accept()`](/docs/api/dialog/accept), або відхилити його за допомогою [`dialog.dismiss()`](/docs/api/dialog/dismiss) — інакше сторінка зависне в очікуванні діалогу, і такі дії, як клік, ніколи не завершаться.

:::

:::info Нативні діалоги на мобільних пристроях

Події браузерних діалогів не генеруються для нативних діалогів дозволів iOS/Android. Натомість обробляйте їх за допомогою [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) та [`browser.dismissDialog`](/docs/api/mobile/dismissDialog).

:::