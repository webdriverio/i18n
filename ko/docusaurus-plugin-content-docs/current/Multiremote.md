---
id: multiremote
title: 멀티 리모트
description: "멀티 리모트를 사용하면 독립 실행형 모드 또는 WDIO 테스트러너에서 하나의 테스트로 여러 브라우저 또는 디바이스 세션을 제어할 수 있습니다."
---

WebdriverIO를 사용하면 하나의 테스트에서 여러 개의 자동화 세션을 실행할 수 있습니다. 이는 여러 사용자가 필요한 기능(예: 채팅 또는 WebRTC 애플리케이션)을 테스트할 때 유용합니다.

각 인스턴스마다 [`newSession`](/docs/api/webdriver#newsession)이나 [`url`](/docs/api/browser/url) 같은 공통 명령을 실행해야 하는 리모트 인스턴스를 여러 개 만드는 대신, **멀티 리모트** 인스턴스 하나를 만들어 모든 브라우저를 동시에 제어할 수 있습니다.

이렇게 하려면 `multiRemote()` 함수를 사용하고, 이름을 키로, `capabilities`를 값으로 가지는 객체를 전달하면 됩니다. 각 capability에 이름을 부여하면 단일 인스턴스에서 명령을 실행할 때 해당 인스턴스를 쉽게 선택하고 접근할 수 있습니다.

:::info

MultiRemote는 모든 테스트를 병렬로 실행하기 위한 것이 _아닙니다_.
특수한 통합 테스트(예: 채팅 애플리케이션)를 위해 여러 브라우저 및/또는 모바일 디바이스를 조율하는 데 도움을 주기 위한 것입니다.

:::

대부분의 멀티 리모트 명령은 결과 배열을 반환합니다. 첫 번째 결과는 capability 객체에서 가장 먼저 정의된 capability를, 두 번째 결과는 두 번째 capability를 나타내는 식입니다. `mock()`은 배열 대신 `MultiRemoteMock`을 반환합니다. [mock()이 반환하는 것](#what-mock-returns)을 참고하세요.

## 독립 실행형 모드 사용하기 {#using-standalone-mode}

다음은 __독립 실행형 모드__에서 멀티 리모트 인스턴스를 만드는 예시입니다:

```js
import { multiRemote } from 'webdriverio'

(async () => {
    const browser = await multiRemote({
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    })

    // 두 브라우저에서 동시에 url 열기
    await browser.url('http://json.org')

    // 동시에 명령 호출
    const title = await browser.getTitle()
    expect(title).toEqual(['JSON', 'JSON'])

    // 동시에 요소 클릭
    const elem = await browser.$('#someElem')
    await elem.click()

    // 한 브라우저(Firefox)에서만 클릭
    await elem.getInstance('myFirefoxBrowser').click()
})()
```

## WDIO 테스트러너 사용하기 {#using-wdio-testrunner}

WDIO 테스트러너에서 멀티 리모트를 사용하려면, `wdio.conf.js`에서 `capabilities` 객체를 (capability 목록 대신) 브라우저 이름을 키로 하는 객체로 정의하면 됩니다:

```js
export const config = {
    // ...
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }
    // ...
}
```

이렇게 하면 Chrome과 Firefox로 두 개의 WebDriver 세션이 생성됩니다. Chrome과 Firefox뿐만 아니라 [Appium](http://appium.io)을 사용해 두 개의 모바일 디바이스를 실행하거나, 모바일 디바이스 하나와 브라우저 하나를 실행할 수도 있습니다.

브라우저 capabilities 객체를 배열에 넣어 멀티 리모트를 병렬로 실행할 수도 있습니다. 각 브라우저에 `capabilities` 필드가 포함되어 있는지 반드시 확인하세요. 이 필드로 각 모드를 구분하기 때문입니다.

```js
export const config = {
    // ...
    capabilities: [{
        myChromeBrowser0: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser0: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }, {
        myChromeBrowser1: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser1: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }]
    // ...
}
```

[클라우드 서비스 백엔드](https://webdriver.io/docs/cloudservices.html) 중 하나를 로컬 Webdriver/Appium 또는 Selenium Standalone 인스턴스와 함께 실행할 수도 있습니다. 브라우저 capabilities에 `bstack:options`([Browserstack](https://webdriver.io/docs/browserstack-service.html)), `sauce:options`([SauceLabs](https://webdriver.io/docs/sauce-service.html)), 또는 `tb:options`([TestingBot](https://webdriver.io/docs/testingbot-service.html)) 중 하나를 지정하면 WebdriverIO가 클라우드 백엔드 capabilities를 자동으로 감지합니다.

```js
export const config = {
    // ...
    user: process.env.BROWSERSTACK_USERNAME,
    key: process.env.BROWSERSTACK_ACCESS_KEY,
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myBrowserStackFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox',
                'bstack:options': {
                    // ...
                }
            }
        }
    },
    services: [
        ['browserstack', 'selenium-standalone']
    ],
    // ...
}
```

여기서는 어떤 OS/브라우저 조합이든 가능합니다(모바일 및 데스크톱 브라우저 포함). 테스트에서 `browser` 변수를 통해 호출하는 모든 명령은 각 인스턴스에서 병렬로 실행됩니다. 이를 통해 통합 테스트를 간소화하고 실행 속도를 높일 수 있습니다.

예를 들어, URL을 여는 경우:

```js
browser.url('https://socketio-chat-h9jt.herokuapp.com/')
```

각 명령의 결과는 다음과 같이 브라우저 이름을 키로, 명령 결과를 값으로 가지는 객체가 됩니다:

```js
// wdio 테스트러너 예시
await browser.url('https://www.whatismybrowser.com')

const elem = await $('.string-major')
const result = await elem.getText()

console.log(result[0]) // 반환값: 'Chrome 40 on Mac OS X (Yosemite)'
console.log(result[1]) // 반환값: 'Firefox 35 on Mac OS X (Yosemite)'
```

각 명령은 하나씩 순차적으로 실행된다는 점에 유의하세요. 즉, 모든 브라우저가 명령을 실행해야 해당 명령이 완료됩니다. 이는 브라우저 동작을 동기화된 상태로 유지해 주므로, 현재 어떤 일이 일어나고 있는지 이해하기 쉬워진다는 장점이 있습니다.

때로는 무언가를 테스트하기 위해 각 브라우저에서 서로 다른 작업을 수행해야 할 때가 있습니다. 예를 들어 채팅 애플리케이션을 테스트하려면, 한 브라우저는 텍스트 메시지를 보내고 다른 브라우저는 이를 수신하기를 기다린 다음, 이에 대한 검증을 실행해야 합니다.

WDIO 테스트러너를 사용하면 브라우저 이름과 해당 인스턴스가 전역 스코프에 등록됩니다:

```js
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser.$('#message').setValue('Hi, I am Chrome')
await myChromeBrowser.$('#send').click()

// 메시지가 도착할 때까지 대기
await $('.messages').waitForExist()
// 메시지 중 하나에 Chrome 메시지가 포함되어 있는지 확인
assert.true(
    (
        await $$('.messages').map((m) => m.getText())
    ).includes('Hi, I am Chrome')
)
```

이 예시에서 `myFirefoxBrowser` 인스턴스는 `myChromeBrowser` 인스턴스가 `#send` 버튼을 클릭하면 메시지를 기다리기 시작합니다.

MultiRemote를 사용하면 여러 브라우저가 병렬로 같은 작업을 수행하든, 서로 협력하여 다른 작업을 수행하든 간편하고 편리하게 제어할 수 있습니다.

### `$`가 반환하는 것 {#what--returns}

멀티 리모트 브라우저에서 `$`, `custom$`, `react$`는 하나의 `MultiRemoteElement`를 반환합니다. 멀티 리모트 요소에서는 `shadow$`, `nextElement`, `previousElement`, `parentElement`도 하나의 `MultiRemoteElement`를 반환합니다. 이 요소의 명령은 모든 인스턴스에서 실행되며, `getInstance`를 사용하면 특정 브라우저의 요소를 얻을 수 있습니다.

```js
const host = await $('my-component')
const button = await host.shadow$('button')

await button.click()                                  // 모든 브라우저에서 클릭
await button.getInstance('myChromeBrowser').click()  // Chrome에서만 클릭
```

### `$$`가 반환하는 것 {#what--returns-1}

멀티 리모트 브라우저에서 `$$`는 `MultiRemoteElementArray`를 반환합니다. 각 항목은 모든 인스턴스를 한 번에 다루는 `MultiRemoteElement`이며, 배열 자체는 일반 `ElementArray`와 동일한 정보를 담고 있습니다. `custom$$`, `react$$`, 그리고 멀티 리모트 요소에서의 `shadow$$`도 같은 종류의 목록을 반환합니다.

```js
const messages = await $$('.messages')

messages.length      // 한 인스턴스가 찾은 요소 수 중 가장 큰 값
messages[0]          // 모든 인스턴스를 다루는 MultiRemoteElement
messages.selector    // '.messages'
messages.foundWith   // '$$'
messages.parent      // 이 목록을 가져온 멀티 리모트 브라우저 또는 요소
messages.isMultiRemote // true, 일반 ElementArray와 구분할 수 있음

// 단일 브라우저에서처럼 비동기 배열 헬퍼를 사용할 수 있음
await messages.map((m) => m.getText())
await messages.filter(async (m) => await m.isDisplayed())
```

인스턴스마다 찾은 요소의 수가 다를 경우, 더 적게 찾은 인스턴스에 대해서는 해당 항목에 요소가 없습니다. 그 인스턴스에 대해 `getInstance()`는 예외를 던지며, 해당 항목에 대한 명령은 실패합니다. 요소를 가진 인스턴스를 지정하여 `select()`를 사용하세요. 목록 전체에 대한 `expect` 매처는 각 인스턴스를 해당 인스턴스의 요소로 검사합니다:

```js
// myChromeBrowser는 메시지 3개, myFirefoxBrowser는 메시지 2개를 찾음
const messages = await $$('.messages')

messages.length                                       // 3
await messages[2].select('myChromeBrowser').click()  // Chrome에만 세 번째 메시지가 있음
await expect(messages).toBeElementsArrayOfSize(expect.multiRemote({
    myChromeBrowser: 3,
    myFirefoxBrowser: 2
}))
```

:::info

v10 이전에는 `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY=true`를 설정하지 않으면 일반 배열을 반환했습니다. 이제는 이 배열이 기본값이며 해당 환경 변수는 제거되었습니다. 인덱스 접근 방식은 변경되지 않았으므로 `elements[0]`만 읽는 코드는 계속 동작합니다.

:::

### mock()이 반환하는 것 {#what-mock-returns}

멀티 리모트 브라우저에서 `mock()`은 `MultiRemoteMock`을 반환합니다. 이는 배열이 아닙니다. `respond()`, `restore()` 및 기타 mock 메서드는 모든 인스턴스에서 실행됩니다. 캡처된 요청은 각 브라우저의 mock에 저장되므로 `getInstance`로 읽어야 합니다:

```ts
const mock = await browser.mock('*/users/list')

mock.instances // ['myChromeBrowser', 'myFirefoxBrowser']
mock.respond([{ id: 1 }])

const chromeCalls = mock.getInstance('myChromeBrowser').calls
const firefoxCalls = mock.getInstance('myFirefoxBrowser').calls
```

`examples/bidi/multiremote-mock.js`는 이를 두 개의 헤드리스 Chrome 세션에서 실행합니다.

`instances`는 mock이 생성된 순서를 따릅니다. `select()` 이후에는 이 순서가 `browser.instances`와 다를 수 있습니다:

```ts
const selected = await browser.select('myFirefoxBrowser', 'myChromeBrowser').mock('*/users/list')

selected.instances // ['myFirefoxBrowser', 'myChromeBrowser']
selected.getInstance('myChromeBrowser') // 순서와 관계없이 Chrome mock
```

`name`이 `instances`에 없으면 `getInstance`는 `Multi-remote object has no instance named "<name>"` 예외를 던집니다.

하나의 브라우저만 mock하려면 해당 인스턴스에서 `mock()`을 호출하세요:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/users/list')
```

## browser 객체를 통해 문자열로 브라우저 인스턴스에 접근하기 {#accessing-browser-instances-using-strings-via-the-browser-object}
전역 변수(예: `myChromeBrowser`, `myFirefoxBrowser`)를 통해 브라우저 인스턴스에 접근하는 것 외에도, `browser` 객체를 통해 `browser["myChromeBrowser"]` 또는 `browser["myFirefoxBrowser"]`와 같이 접근할 수도 있습니다. `browser.instances`를 통해 모든 인스턴스 목록을 얻을 수 있습니다. 이는 어느 브라우저에서든 수행할 수 있는 재사용 가능한 테스트 단계를 작성할 때 특히 유용합니다. 예:

wdio.conf.js:
```js
    capabilities: {
        userA: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        userB: {
            capabilities: {
                browserName: 'chrome'
            }
        }
    }
```

Cucumber 파일:
    ```feature
    When User A types a message into the chat
    ```

스텝 정의 파일:
```js
When(/^User (.) types a message into the chat/, async (userId) => {
    await browser.getInstance(`user${userId}`).$('#message').setValue('Hi, I am Chrome')
    await browser.getInstance(`user${userId}`).$('#send').click()
})
```

## 어설션 {#assertions}

`expect` 매처는 멀티 리모트 브라우저, 요소 및 mock을 지원합니다. 기본적으로 모든 인스턴스가 기대값과 일치해야 합니다:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle('My App')
await expect(multiRemoteBrowser.$('h1')).toHaveText('Welcome')
```

인스턴스마다 다른 값을 기대하려면 인스턴스 이름별로 값을 하나씩 지정하여 `expect.multiRemote()`를 사용하세요:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle(expect.multiRemote({
    myChromeBrowser: 'My App',
    myFirefoxBrowser: expect.stringContaining('App')
}))
```

지원되는 모든 매처와 필요한 설정은 [expect-webdriverio 멀티 리모트 가이드](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/MultiRemote.md)를 참고하세요.

## 단일 인스턴스에 접근하기 {#accessing-one-instance}

인스턴스 이름은 멀티 리모트 브라우저나 멀티 리모트 요소의 속성이 아닙니다. `browser.myChromeBrowser`와 `elem.myChromeDriver`는 설정되지 않습니다. `getInstance`로 세션을 요청하거나, `select`로 멀티 리모트 객체의 범위를 좁히세요:

```ts
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser?.$$('button')

const myChromeElement = (await browser.$('button')).getInstance('myChromeBrowser')
await myChromeElement.click()

await browser.select('myChromeBrowser').url('https://webdriver.io')
```

`injectGlobals`가 켜져 있으면 테스트러너는 여전히 각 인스턴스 이름을 별도의 전역 변수로 할당하므로, 테스트에서 `browser`를 거치지 않고 `myChromeBrowser.$('button')`을 호출할 수 있습니다. 이 전역 변수는 `getInstance`로 얻는 단일 세션이며, 멀티 리모트 객체의 필드가 아닙니다.