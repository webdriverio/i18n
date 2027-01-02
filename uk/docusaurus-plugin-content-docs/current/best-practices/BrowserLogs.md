---
id: browser-logs
title: Журнали браузера
description: "Збирайте журнали консолі браузера під час тесту за допомогою подій журналу WebDriver Bidi та перевіряйте зібрані повідомлення."
---

Під час виконання тестів браузер може записувати в журнал важливу інформацію, яка вас цікавить або яку ви хочете перевірити.

<Tabs
defaultValue="bidi"
values={[
    {label: 'Bidi', value: 'bidi'},
    {label: 'Classic (Deprecated)', value: 'classic'
}]
}>

<TabItem value='bidi'>

Під час використання WebDriver Bidi, що є стандартним способом автоматизації браузера в WebdriverIO, ви можете підписатися на події, які надходять від браузера. Для подій журналу потрібно слухати `log.entryAdded'`, наприклад:

```ts
await browser.sessionSubscribe({ events: ['log.entryAdded'] })

/**
 * returns: {"type":"console","method":"log","realm":null,"args":[{"type":"string","value":"Hello Bidi"}],"level":"info","text":"Hello Bidi","timestamp":1657282076037}
 */
browser.on('log.entryAdded', (entryAdded) => console.log('received %s', entryAdded))
```

У тесті ви можете просто додавати події журналу до масиву та перевіряти цей масив після завершення вашої дії, наприклад:

```ts
import type { local } from 'webdriver'

describe('should log when doing a certain action', () => {
    const logs: string[] = []

    function logEvents (event: local.LogEntry) {
        logs.push(event.text) // додати повідомлення журналу до масиву
    }

    before(async () => {
        await browser.sessionSubscribe({ events: ['log.entryAdded'] })
        browser.on('log.entryAdded', logEvents)
    })

    it('should trigger the console event', () => {
        // змусити браузер надіслати повідомлення в консоль
        ...

        // перевірити, чи було зафіксовано журнал
        expect(logs).toContain('Hello Bidi')
    })

    // прибрати слухача після завершення
    after(() => {
        browser.off('log.entryAdded', logEvents)
    })
})
```

</TabItem>

<TabItem value='classic'>

Якщо Bidi вимкнено за допомогою можливості `'wdio:enforceWebDriverClassic': true`, сесії Chromium все одно можуть зчитувати буфер журналу браузера за допомогою `getLogs`:

```ts
const logs = await browser.getLogs('browser')
const logMessage = logs.find((log) => log.message.includes('Hello Bidi'))
expect(logMessage).toBeTruthy()
```

Примітка: команда `getLogs` може отримувати лише найновіші журнали з браузера. З часом вона може видаляти повідомлення журналу, якщо вони стають надто старими.
</TabItem>

</Tabs>

Зверніть увагу, що ви можете використовувати цей метод для отримання повідомлень про помилки та перевірки того, чи виникали у вашому застосунку будь-які помилки.