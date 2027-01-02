---
id: dialog
title: O Objeto Dialog
description: Saiba como manipular diálogos do navegador com o objeto Dialog, despachado pelo evento browser.on('dialog').
---

Objetos Dialog são despachados pelo [`browser`](/docs/api/browser) através do evento `browser.on('dialog')`.

Um exemplo de uso do objeto Dialog:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // saída: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

Os diálogos são dispensados automaticamente, a menos que exista pelo menos um listener `browser.on('dialog')` ou `browser.once('dialog')`. Quando um listener está presente, ele deve aceitar ([`dialog.accept()`](/docs/api/dialog/accept)) ou dispensar ([`dialog.dismiss()`](/docs/api/dialog/dismiss)) o diálogo; caso contrário, a página ficará congelada aguardando o diálogo, e ações como clique nunca serão concluídas.

:::

:::info Diálogos nativos em dispositivos móveis

Eventos de diálogo do navegador não são emitidos para diálogos de permissão nativos do iOS/Android. Em vez disso, manipule-os com [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) e [`browser.dismissDialog`](/docs/api/mobile/dismissDialog).

:::