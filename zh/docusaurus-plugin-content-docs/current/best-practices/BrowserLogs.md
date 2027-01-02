---
id: browser-logs
title: 浏览器日志
description: "在测试期间通过 WebDriver Bidi 日志事件捕获浏览器控制台日志，并对收集到的消息进行断言。"
---

在运行测试时，浏览器可能会记录一些你感兴趣或想要进行断言的重要信息。

<Tabs
defaultValue="bidi"
values={[
    {label: 'Bidi', value: 'bidi'},
    {label: 'Classic (Deprecated)', value: 'classic'
}]
}>

<TabItem value='bidi'>

使用 WebDriver Bidi（这是 WebdriverIO 自动化浏览器的默认方式）时，你可以订阅来自浏览器的事件。对于日志事件，你需要监听 `log.entryAdded'`，例如：

```ts
await browser.sessionSubscribe({ events: ['log.entryAdded'] })

/**
 * 返回：{"type":"console","method":"log","realm":null,"args":[{"type":"string","value":"Hello Bidi"}],"level":"info","text":"Hello Bidi","timestamp":1657282076037}
 */
browser.on('log.entryAdded', (entryAdded) => console.log('received %s', entryAdded))
```

在测试中，你只需将日志事件推送到一个数组中，并在操作完成后对该数组进行断言，例如：

```ts
import type { local } from 'webdriver'

describe('should log when doing a certain action', () => {
    const logs: string[] = []

    function logEvents (event: local.LogEntry) {
        logs.push(event.text) // 将日志消息添加到数组中
    }

    before(async () => {
        await browser.sessionSubscribe({ events: ['log.entryAdded'] })
        browser.on('log.entryAdded', logEvents)
    })

    it('should trigger the console event', () => {
        // 触发浏览器向控制台发送消息
        ...

        // 断言日志是否已被捕获
        expect(logs).toContain('Hello Bidi')
    })

    // 之后清理监听器
    after(() => {
        browser.off('log.entryAdded', logEvents)
    })
})
```

</TabItem>

<TabItem value='classic'>

如果通过 `'wdio:enforceWebDriverClassic': true` capability 禁用了 Bidi，Chromium 会话仍然可以使用 `getLogs` 读取浏览器日志缓冲区：

```ts
const logs = await browser.getLogs('browser')
const logMessage = logs.find((log) => log.message.includes('Hello Bidi'))
expect(logMessage).toBeTruthy()
```

注意：`getLogs` 命令只能获取浏览器中最近的日志。如果日志消息过旧，它们最终可能会被清除。
</TabItem>

</Tabs>

请注意，你可以使用此方法检索错误消息，并验证你的应用程序是否遇到了任何错误。