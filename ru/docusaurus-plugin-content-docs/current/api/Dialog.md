---
id: dialog
title: Объект Dialog
description: Объекты Dialog отправляются объектом browser через событие browser.on('dialog') и позволяют принимать или отклонять диалоговые окна.
---

Объекты Dialog отправляются объектом [`browser`](/docs/api/browser) через событие `browser.on('dialog')`.

Пример использования объекта Dialog:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // выводит: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

Диалоговые окна закрываются автоматически, если не зарегистрирован хотя бы один обработчик `browser.on('dialog')` или `browser.once('dialog')`. Если обработчик присутствует, он должен либо принять диалог с помощью [`dialog.accept()`](/docs/api/dialog/accept), либо отклонить его с помощью [`dialog.dismiss()`](/docs/api/dialog/dismiss) — в противном случае страница зависнет в ожидании диалога, а такие действия, как клик, никогда не завершатся.

:::

:::info Нативные диалоги на мобильных устройствах

События диалогов браузера не генерируются для нативных диалогов запроса разрешений iOS/Android. Вместо этого используйте для них [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) и [`browser.dismissDialog`](/docs/api/mobile/dismissDialog).

:::