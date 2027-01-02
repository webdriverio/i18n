---
id: mocksandspies
title: 요청 모킹과 스파이
description: "browser.mock으로 테스트에서 네트워크 요청과 응답을 모킹하고, 요청을 중단하며, 스파이로 호출을 검사합니다."
---

WebdriverIO는 네트워크 응답을 수정하는 기능을 기본으로 지원하므로, 백엔드나 모의 서버를 설정하지 않고도 프런트엔드 애플리케이션 테스트에 집중할 수 있습니다. 테스트에서 REST API 요청과 같은 웹 리소스에 대한 사용자 정의 응답을 정의하고 동적으로 수정할 수 있습니다.

:::info

`mock` 명령을 사용하려면 WebDriver Bidi 지원이 필요합니다. 일반적으로 Chromium 기반 브라우저나 Firefox에서 로컬로 테스트를 실행하거나, Selenium Grid v4 이상을 사용하는 경우 지원됩니다. 클라우드에서 테스트를 실행하는 경우, 클라우드 제공업체가 WebDriver Bidi를 지원하는지 확인하세요.

:::

## 모의 객체 생성하기 {#creating-a-mock}

응답을 수정하려면 먼저 모의 객체(mock)를 정의해야 합니다. 이 모의 객체는 리소스 url로 기술되며, [요청 메서드](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)나 [헤더](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers)로 필터링할 수 있습니다. 리소스는 [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern)을 사용하여 매칭되며, `*`는 임의의 문자열과 일치합니다. 프로토콜이 없는 url은 요청의 경로에 대해서만 매칭되므로, `*/users/list`는 모든 출처(origin)에서 해당 경로와 일치합니다:

```js
// "/users/list"로 끝나는 모든 리소스를 모킹
const userListMock = await browser.mock('*/users/list')

// 또는 헤더나 상태 코드로 리소스를 필터링하여 모의 객체를 지정할 수 있습니다.
// json 리소스에 대한 성공한 요청만 모킹
const strictMock = await browser.mock('*', {
    // 모든 json 응답을 모킹
    requestHeaders: { 'Content-Type': 'application/json' },
    // 성공한 응답만
    statusCode: 200
})

// 문자열 대신 `URLPattern`을 전달할 수도 있습니다. 이 폴리필은
// 네이티브 URLPattern을 지원하지 않는 런타임에서도 동작합니다
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

단일 `*`는 `/`를 포함한 모든 문자와 일치합니다. 문자열 패턴에서 WebdriverIO는 `**`를 `*`로 변경하므로, `'**/api/**'`는 `'*/api/*'`와 동일합니다.

동일한 URL 패턴과 동일한 필터 옵션을 가진 두 번째 모의 객체는 첫 번째 모의 객체를 대체합니다. WebdriverIO는 첫 번째 모의 객체를 복원하므로, 해당 모의 객체는 더 이상 요청을 변경하거나 호출을 기록하지 않습니다. 두 모의 객체를 모두 유지하려면 서로 다른 필터 옵션을 지정하세요. 예를 들어, 문자열 `'**/users'`와 `'*/users'`는 같은 모의 객체이지만, `'*/users'`와 `{ method: 'POST' }`가 지정된 `'*/users'`는 서로 다른 두 모의 객체입니다.

:::

:::warning

WebdriverIO는 `URLPattern` 객체를 변경하지 않습니다. 객체에서는 단일 `*`를 사용하세요. `{ pathname: '**/api/**' }`처럼 고정 텍스트 앞에 와일드카드를 반복해서 사용하면, 일치하지 않는 긴 URL에서 매칭이 매우 느려져 테스트가 멈출 수 있습니다. [이슈 #13548](https://github.com/webdriverio/webdriverio/issues/13548)을 참조하세요.

컴포넌트 테스트에서는 러너 트래픽이 가로채기 대상에 포함되지 않도록 고정된 프로토콜과 호스트명을 사용하세요. [컴포넌트 테스트 요청 모킹](/docs/component-testing/mocking#requests)을 참조하세요.

:::

## 사용자 정의 응답 지정하기 {#specifying-custom-responses}

모의 객체를 정의한 후에는 해당 모의 객체에 대한 사용자 정의 응답을 정의할 수 있습니다. 이러한 사용자 정의 응답은 JSON으로 응답하기 위한 객체, 사용자 정의 픽스처로 응답하기 위한 로컬 파일, 또는 인터넷의 리소스로 응답을 대체하기 위한 웹 리소스일 수 있습니다.

### API 요청 모킹하기 {#mocking-api-requests}

JSON 응답을 기대하는 API 요청을 모킹하려면, 반환하려는 임의의 객체와 함께 모의 객체에서 `respond`를 호출하기만 하면 됩니다. 예:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/')

mock.respond([{
    title: 'Injected (non) completed Todo',
    order: null,
    completed: false
}, {
    title: 'Injected completed Todo',
    order: null,
    completed: true
}], {
    headers: {
        'Access-Control-Allow-Origin': '*'
    },
    fetchResponse: false
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li').map(el => el.getText()))
// 출력: "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

다음과 같이 모의 응답 매개변수를 전달하여 응답 헤더와 상태 코드도 수정할 수 있습니다:

```js
mock.respond({ ... }, {
    // 상태 코드 404로 응답
    statusCode: 404,
    // 응답 헤더를 다음 헤더와 병합
    headers: { 'x-custom-header': 'foobar' }
})
```

모의 객체가 백엔드를 전혀 호출하지 않도록 하려면 `fetchResponse` 플래그에 `false`를 전달하면 됩니다.

```js
mock.respond({ ... }, {
    // 실제 백엔드를 호출하지 않음
    fetchResponse: false
})
```

`fetchResponse: false`는 백엔드를 절대 호출하지 않습니다. `statusCode` 또는 `responseHeaders` 필터로 생성된 모의 객체는 일치 여부를 판단하기 위해 해당 응답이 필요하므로, 이 둘을 함께 사용하면 `respond()`와 `respondOnce()`가 예외를 발생시킵니다. 응답 필터를 제거하거나, `fetchResponse`를 설정하지 않은 상태로 두어 모의 객체가 백엔드 응답을 읽은 후 이를 대체하도록 하세요.

사용자 정의 응답은 픽스처 파일에 저장하여 다음과 같이 테스트에서 불러와 사용하는 것을 권장합니다:

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### 텍스트 리소스 모킹하기 {#mocking-text-resources}

JavaScript, CSS 파일 또는 기타 텍스트 기반 리소스와 같은 텍스트 리소스를 수정하려면 파일 경로를 전달하기만 하면 WebdriverIO가 원래 리소스를 해당 파일로 대체합니다. 예:

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// 또는 사용자 정의 JS로 응답
scriptMock.respond('alert("I am a mocked resource")')
```

### 웹 리소스 리디렉션하기 {#redirect-web-resources}

원하는 응답이 이미 웹에 호스팅되어 있다면, 웹 리소스를 다른 웹 리소스로 대체할 수도 있습니다. 이는 개별 페이지 리소스뿐만 아니라 웹페이지 자체에도 작동합니다. 예:

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js"를 반환
```

### 동적 응답 {#dynamic-responses}

모의 응답이 원래 리소스 응답에 의존하는 경우, 원래 응답을 매개변수로 받고 반환값을 기반으로 모의 응답을 설정하는 함수를 전달하여 리소스를 동적으로 수정할 수도 있습니다. 예:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // todo 내용을 목록 번호로 대체
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// 반환값
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## 모의 요청 중단하기 {#aborting-mocks}

사용자 정의 응답을 반환하는 대신, 다음 HTTP 오류 중 하나로 요청을 중단할 수도 있습니다:

- Failed
- Aborted
- TimedOut
- AccessDenied
- ConnectionClosed
- ConnectionReset
- ConnectionRefused
- ConnectionAborted
- ConnectionFailed
- NameNotResolved
- InternetDisconnected
- AddressUnreachable
- BlockedByClient
- BlockedByResponse

이는 기능 테스트에 부정적인 영향을 미치는 서드파티 스크립트를 페이지에서 차단하려는 경우에 매우 유용합니다. `abort` 또는 `abortOnce`를 호출하기만 하면 모의 요청을 중단할 수 있습니다. 예:

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## 스파이 {#spies}

모든 모의 객체는 자동으로 브라우저가 해당 리소스에 보낸 요청 수를 세는 스파이가 됩니다. 모의 객체에 사용자 정의 응답이나 중단 사유를 적용하지 않으면 일반적으로 받게 되는 기본 응답으로 계속 진행됩니다. 이를 통해 브라우저가 특정 API 엔드포인트 등에 요청을 몇 번 보냈는지 확인할 수 있습니다.

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // 0을 반환

// 사용자 등록
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// API 요청이 전송되었는지 확인
expect(mock.calls.length).toBe(1)

// 응답 검증
expect(mock.calls[0].body).toEqual({ success: true })
```

일치하는 요청이 응답할 때까지 기다려야 하는 경우 `mock.waitForResponse(options)`를 사용하세요. API 레퍼런스: [waitForResponse](/docs/api/mock/waitForResponse)를 참조하세요.

## 멀티리모트 {#multi-remote}

[멀티리모트](/docs/multiremote) 브라우저에서 `mock()`은 단일 `Mock` 대신 `MultiRemoteMock`을 반환합니다. `respond()`와 `restore()` 같은 메서드는 모든 인스턴스에서 실행됩니다. `waitForResponse()`는 모든 인스턴스가 일치하는 응답을 받을 때까지 기다립니다. 캡처된 요청은 해당 브라우저의 모의 객체에 남아 있습니다:

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// 각 세션이 요청을 보내도록 모든 브라우저에서 사용자 등록
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

`mock.instances`는 모의 객체가 생성된 순서대로 해당 이름들을 나열합니다. 이름이 해당 목록에 없으면 `getInstance`는 `Multi-remote object has no instance named "<name>"` 예외를 발생시킵니다. `browser.select('myFirefoxBrowser', 'myChromeBrowser')`로 생성된 모의 객체는 Firefox를 먼저 나열하므로, `browser.instances`와 순서가 다를 수 있습니다.

하나의 브라우저만 스텁하려면 해당 인스턴스에서 `mock()`을 호출하세요:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```