---
id: mock
title: Mock 객체
---

mock 객체는 네트워크 mock을 나타내는 객체로, 주어진 `url` 및 `filterOptions`와 일치하는 요청에 대한 정보를 담고 있습니다. [`mock`](/docs/api/browser/mock) 명령을 사용하여 얻을 수 있습니다.

:::info

`mock` 명령을 사용하려면 Chrome DevTools 프로토콜 지원이 필요합니다.
Chromium 기반 브라우저에서 로컬로 테스트를 실행하거나
Selenium Grid v4 이상을 사용하는 경우 이 지원이 제공됩니다. 이 명령은 클라우드에서 자동화된 테스트를 실행할 때는 사용할 수 __없습니다__. 자세한 내용은 [자동화 프로토콜](/docs/automationProtocols) 섹션을 참조하세요.

:::

WebdriverIO에서 요청과 응답을 모킹하는 방법에 대한 자세한 내용은 [Mocks and Spies](/docs/mocksandspies) 가이드를 참조하세요.

## Multi-remote {#multi-remote}

[multi-remote](/docs/multiremote) 브라우저에서 [`browser.mock()`](/docs/api/browser/mock)은 이 객체 대신 `MultiRemoteMock`을 반환합니다. `instances`는 브라우저 이름 목록을 제공하며, `getInstance(name)`은 해당 브라우저의 `Mock`을 반환합니다. `respond()`, `restore()` 및 아래의 다른 메서드들은 모든 인스턴스에서 실행됩니다. `calls`는 각 인스턴스의 mock에 남아 있습니다: `mock.getInstance('myChromeBrowser').calls`.

`name`이 `instances` 중 하나가 아닌 경우 `getInstance`는 `Multi-remote object has no instance named "<name>"` 오류를 발생시킵니다.

## 속성 {#properties}

mock 객체는 다음 속성을 포함합니다:

| 이름 | 타입 | 세부 정보 |
| ---- | ---- | ------- |
| `url` | `String` | mock 명령에 전달된 url |
| `filterOptions` | `Object` | mock 명령에 전달된 리소스 필터 옵션 |
| `browser` | `Object` | mock 객체를 얻는 데 사용된 [Browser 객체](/docs/api/browser) |
| `calls` | `Object[]` | 일치하는 브라우저 요청에 대한 정보로, `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders`, `body` 등의 속성을 포함합니다 |

## 메서드 {#methods}

mock 객체는 `mock` 섹션에 나열된 다양한 명령을 제공하며, 이를 통해 사용자는 요청이나 응답의 동작을 수정할 수 있습니다.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## 이벤트 {#events}

mock 객체는 EventEmitter이며, 사용 사례에 활용할 수 있도록 몇 가지 이벤트를 발생시킵니다.

다음은 이벤트 목록입니다.

### `request` {#request}

이 이벤트는 mock 패턴과 일치하는 네트워크 요청이 시작될 때 발생합니다. 요청은 이벤트 콜백에 전달됩니다.

Request 인터페이스:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

이 이벤트는 네트워크 응답이 [`respond`](/docs/api/mock/respond) 또는 [`respondOnce`](/docs/api/mock/respondOnce)로 덮어쓰일 때 발생합니다. 응답은 이벤트 콜백에 전달됩니다.

Response 인터페이스:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

이 이벤트는 네트워크 요청이 [`abort`](/docs/api/mock/abort) 또는 [`abortOnce`](/docs/api/mock/abortOnce)로 중단될 때 발생합니다. Fail은 이벤트 콜백에 전달됩니다.

Fail 인터페이스:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

이 이벤트는 `continue` 또는 `overwrite` 이전에 새로운 일치 항목이 추가될 때 발생합니다. Match는 이벤트 콜백에 전달됩니다.

Match 인터페이스:
```ts
interface MatchEvent {
    url: string // 요청 URL (프래그먼트 제외).
    urlFragment?: string // 해시로 시작하는 요청 URL의 프래그먼트 (있는 경우).
    method: string // HTTP 요청 메서드.
    headers: Record<string, string> // HTTP 요청 헤더.
    postData?: string // HTTP POST 요청 데이터.
    hasPostData?: boolean // 요청에 POST 데이터가 있을 때 true.
    mixedContentType?: MixedContentType // 요청의 혼합 콘텐츠 내보내기 타입.
    initialPriority: ResourcePriority // 요청이 전송될 당시 리소스 요청의 우선순위.
    referrerPolicy: ReferrerPolicy // https://www.w3.org/TR/referrer-policy/ 에 정의된 요청의 리퍼러 정책
    isLinkPreload?: boolean // link preload를 통해 로드되었는지 여부.
    body: string | Buffer | JsonCompatible // 실제 리소스의 응답 본문.
    responseHeaders: Record<string, string> // HTTP 응답 헤더.
    statusCode: number // HTTP 응답 상태 코드.
    mockedResponse?: string | Buffer // 이벤트를 발생시킨 mock이 응답도 수정한 경우.
}
```

### `continue` {#continue}

이 이벤트는 네트워크 응답이 덮어쓰이지도 중단되지도 않았거나, 다른 mock에 의해 응답이 이미 전송된 경우 발생합니다. `requestId`는 이벤트 콜백에 전달됩니다.

## 어떤 mock이 요청에 응답하는가 {#which-mock-answers-a-request}

여러 mock이 하나의 요청과 일치할 수 있습니다. 요청의 각 단계(요청이 전송되기 전, 그리고 응답이 시작될 때)에서 하나의 mock이 다음 순서에 따라 요청을 처리합니다:

1. 동작을 수행하는 mock(`respond`, `abort`, `request`)이 요청을 통과시키기만 하는 mock(예: spy 또는 `once` 호출을 모두 소진한 mock)보다 우선합니다.
2. 탭 또는 병렬 테스트의 mock이 `browser.mock()`으로 생성된 세션 전체 mock보다 우선합니다.
3. 먼저 생성된 mock이 우선합니다.

나머지 mock들은 이 요청에 대해 `continue`를 발생시킵니다. 양보한 후 응답이 시작될 때 요청을 실패시키는 `abort()`는 대신 `fail`을 발생시킵니다.

각 단계마다 별도의 승자가 있으므로, 두 개의 mock이 하나의 요청에 동작할 수 있습니다. 예를 들어, 탭의 `request()` 덮어쓰기가 요청을 변경한 다음, 세션 전체 `respond()`가 응답을 대체할 수 있습니다.

`browser.mock()`은 URL 정의와 범위(세션 전체, 탭 또는 병렬 테스트)가 동일한 경우에만 기존 mock을 대체합니다.

mock이 응답을 기다리는 경우(예: `statusCode` 필터 사용) 응답이 일치하지 않으면, Chrome에서는 이 순서상 다음 mock이 응답합니다. Firefox에서는 응답을 기다리는 mock이 요청이 전송된 후에는 본문을 보낼 수 없습니다. 이 mock은 일찍 응답하는 mock에게 양보하며, WebdriverIO는 이러한 mock마다 경고를 한 번씩 기록합니다.

요청이 전송되기 전에 양보하는 mock은 요청이 서버에 도달하도록 허용합니다. 해당 mock의 `request()` 또는 `redirect()` 덮어쓰기는 이 요청에 적용되지 않습니다. 이는 `abort()`와 `fetchResponse: false`를 사용한 `respond()`에도 해당됩니다. 이러한 `respond()`가 응답 단계에서 응답할 때는 상태 코드 200 또는 `statusCode` 옵션에 지정된 값을 보냅니다. Firefox에서는 응답 단계에서 본문을 보낼 수 없으므로 실제 응답이 그대로 전달됩니다. Chrome에서는 응답을 기다리는 mock에게 양보한 세션 전체 `abort()`가 서버가 응답한 후에만, 그리고 응답이 해당 mock의 필터와 일치하지 않을 때에만 요청을 실패시킵니다. 두 `browser.mock()` mock 사이에서 이전 mock이 응답을 기다리는 경우에도 동일한 인계가 적용됩니다. Firefox에서는 요청이 전송되기 전에 `abort()`가 우선합니다.

일치하는 mock의 필터 함수나 `request` 이벤트 핸들러가 예외를 발생시키면, WebdriverIO는 오류를 기록하고 요청을 실패시킵니다.

이 순서는 하나의 browser 객체에 속한 mock들에 적용됩니다. 하나의 세션에 대한 두 개의 `attach()` 클라이언트는 이 순서를 공유하지 않습니다: 한 클라이언트의 mock은 다른 클라이언트의 mock에게 양보하지 않습니다. 하지만 두 클라이언트가 동일한 세션을 사용하므로, 한 클라이언트에서 동일한 URL 정의로 `browser.mock()`을 호출하면 다른 클라이언트의 mock이 대체됩니다.

## 예제 {#examples}

대기 중인 요청 수 구하기:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // 모든 요청을 일치시키는 것이 중요합니다. 그렇지 않으면 결과 값이 매우 혼란스러울 수 있습니다.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

404 네트워크 실패 시 오류 발생시키기:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // 일부 요청이 아직 대기 중일 수 있으므로 여기서 기다립니다
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

mock의 respond 값이 사용되었는지 확인하기:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // '**/foo/**'에 대한 첫 번째 요청에서 트리거됩니다
}).on('continue', () => {
    // '**/foo/**'에 대한 나머지 요청에서 트리거됩니다
})

secondMock.on('continue', () => {
    // '**/foo/bar/**'에 대한 첫 번째 요청에서 트리거됩니다
}).on('overwrite', () => {
    // '**/foo/bar/**'에 대한 나머지 요청에서 트리거됩니다
})
```

이 예제에서 `firstMock`이 먼저 정의되었고 `respondOnce` 호출이 하나 있으므로, 첫 번째 요청에는 `secondMock`의 응답 값이 사용되지 않습니다. `firstMock`이 응답을 사용한 후에는 요청을 통과시키기만 하므로, 나머지 요청에는 `secondMock`의 응답 값이 사용됩니다.