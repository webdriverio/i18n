---
id: browser-logs
title: 브라우저 로그
description: "WebDriver Bidi 로그 이벤트로 테스트 중 브라우저 콘솔 로그를 캡처하고 수집된 메시지를 검증합니다."
---

테스트를 실행할 때 브라우저는 관심이 있거나 검증하고 싶은 중요한 정보를 로그로 남길 수 있습니다.

<Tabs
defaultValue="bidi"
values={[
    {label: 'Bidi', value: 'bidi'},
    {label: 'Classic (Deprecated)', value: 'classic'
}]
}>

<TabItem value='bidi'>

WebdriverIO가 브라우저를 자동화하는 기본 방식인 WebDriver Bidi를 사용하는 경우, 브라우저에서 발생하는 이벤트를 구독할 수 있습니다. 로그 이벤트의 경우 `log.entryAdded'`를 수신하면 됩니다. 예시:

```ts
await browser.sessionSubscribe({ events: ['log.entryAdded'] })

/**
 * returns: {"type":"console","method":"log","realm":null,"args":[{"type":"string","value":"Hello Bidi"}],"level":"info","text":"Hello Bidi","timestamp":1657282076037}
 */
browser.on('log.entryAdded', (entryAdded) => console.log('received %s', entryAdded))
```

테스트에서는 로그 이벤트를 배열에 추가한 다음, 작업이 완료되면 해당 배열을 검증하면 됩니다. 예시:

```ts
import type { local } from 'webdriver'

describe('should log when doing a certain action', () => {
    const logs: string[] = []

    function logEvents (event: local.LogEntry) {
        logs.push(event.text) // 로그 메시지를 배열에 추가
    }

    before(async () => {
        await browser.sessionSubscribe({ events: ['log.entryAdded'] })
        browser.on('log.entryAdded', logEvents)
    })

    it('should trigger the console event', () => {
        // 브라우저가 콘솔에 메시지를 보내도록 트리거
        ...

        // 로그가 캡처되었는지 검증
        expect(logs).toContain('Hello Bidi')
    })

    // 이후 리스너 정리
    after(() => {
        browser.off('log.entryAdded', logEvents)
    })
})
```

</TabItem>

<TabItem value='classic'>

`'wdio:enforceWebDriverClassic': true` capability로 Bidi가 비활성화된 경우에도, Chromium 세션에서는 `getLogs`를 사용하여 브라우저 로그 버퍼를 읽을 수 있습니다:

```ts
const logs = await browser.getLogs('browser')
const logMessage = logs.find((log) => log.message.includes('Hello Bidi'))
expect(logMessage).toBeTruthy()
```

참고: `getLogs` 명령은 브라우저에서 가장 최근의 로그만 가져올 수 있습니다. 로그 메시지가 너무 오래되면 결국 정리될 수 있습니다.
</TabItem>

</Tabs>

이 방법을 사용하여 오류 메시지를 가져오고 애플리케이션에서 오류가 발생했는지 확인할 수 있다는 점을 참고하세요.