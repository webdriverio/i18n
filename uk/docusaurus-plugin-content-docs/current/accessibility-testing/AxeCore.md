---
id: axe-core
title: Axe Core
description: "Запускайте автоматизовані перевірки доступності у своїх тестах за допомогою адаптера Axe з відкритим кодом від Deque в автономному режимі або в режимі testrunner."
---

Ви можете включити тести доступності до свого набору тестів WebdriverIO, використовуючи інструменти доступності з відкритим кодом [від Deque під назвою Axe](https://www.deque.com/axe/). Налаштування дуже просте: все, що вам потрібно зробити, це встановити адаптер WebdriverIO Axe за допомогою:

```bash npm2yarn
npm install -g @axe-core/webdriverio
```

Адаптер Axe можна використовувати як в [автономному режимі, так і в режимі testrunner](/docs/setuptypes), просто імпортувавши та ініціалізувавши його з [об'єктом browser](/docs/api/browser), наприклад:

```ts
import { browser } from '@wdio/globals'
import AxeBuilder from '@axe-core/webdriverio'

describe('Accessibility Test', () => {
    it('should get the accessibility results from a page', async () => {
        const builder = new AxeBuilder({ client: browser })

        await browser.url('https://testingbot.com')
        const result = await builder.analyze()
        console.log('Acessibility Results:', result)
    })
})
```

Більше документації щодо адаптера Axe для WebdriverIO можна знайти [на GitHub](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/webdriverio#usage).