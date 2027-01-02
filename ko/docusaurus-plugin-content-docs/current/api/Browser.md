---
id: browser
title: Browser 객체
description: 브라우저 또는 모바일 기기를 제어하는 세션 인스턴스인 browser 객체의 속성, 메서드, 플래그 및 이벤트를 설명합니다.
---

__확장:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

browser 객체는 브라우저나 모바일 기기를 제어할 때 사용하는 세션 인스턴스입니다. WDIO 테스트 러너를 사용하는 경우 전역 `browser` 또는 `driver` 객체로 WebDriver 인스턴스에 접근하거나 [`@wdio/globals`](/docs/api/globals)에서 가져올 수 있습니다. WebdriverIO를 스탠드얼론 모드로 사용하는 경우에는 [`remote`](/docs/api/modules#remoteoptions-modifier) 메서드가 browser 객체를 반환합니다.

세션은 테스트 러너가 초기화합니다. 세션 종료도 마찬가지로 테스트 러너 프로세스가 수행합니다.

## 속성 {#properties}

browser 객체는 다음과 같은 속성을 가집니다:

| 이름 | 타입 | 세부 정보 |
| ---- | ---- | ------- |
| `capabilities` | `Object` | 원격 서버에서 할당된 capabilities입니다.<br /><b>예시:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | 원격 서버에 요청한 capabilities입니다.<br /><b>예시:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | 원격 서버에서 할당된 세션 id입니다. |
| `options` | `Object` | browser 객체가 생성된 방식에 따른 WebdriverIO [옵션](/docs/configuration)입니다. 자세한 내용은 [설정 유형](/docs/setuptypes)을 참조하세요. |
| `commandList` | `String[]` | browser 인스턴스에 등록된 명령어 목록입니다 |
| `isChrome` | `Boolean` | Chrome 인스턴스인지 여부를 나타냅니다 |
| `isFirefox` | `Boolean` | Firefox 인스턴스인지 여부를 나타냅니다 |
| `isBidi` | `Boolean` | 이 세션이 Bidi를 사용하는지 여부를 나타냅니다 |
| `isSauce` | `Boolean` | 이 세션이 Sauce Labs에서 실행 중인지 여부를 나타냅니다 |
| `isMacApp` | `Boolean` | 이 세션이 네이티브 Mac 앱을 대상으로 실행 중인지 여부를 나타냅니다 |
| `isWindowsApp` | `Boolean` | 이 세션이 네이티브 Windows 앱을 대상으로 실행 중인지 여부를 나타냅니다 |
| `isMobile` | `Boolean` | 모바일 세션임을 나타냅니다. 자세한 내용은 [모바일 플래그](#mobile-flags)를 참조하세요. |
| `isAppium` | `Boolean` | Appium으로 구동되는 세션임을 나타냅니다. 여기에는 모든 모바일 세션과 모바일이 아닌 Appium 드라이버의 모든 세션(예: Appium `safari`, `gecko` 또는 `chromium` 드라이버)이 포함됩니다. 자세한 내용은 [Appium 플래그](#appium-flag)를 참조하세요. |
| `isIOS` | `Boolean` | iOS 세션임을 나타냅니다. 자세한 내용은 [모바일 플래그](#mobile-flags)를 참조하세요. |
| `isAndroid` | `Boolean` | Android 세션임을 나타냅니다. 자세한 내용은 [모바일 플래그](#mobile-flags)를 참조하세요. |
| `isNativeContext` | `Boolean`  | 모바일이 `NATIVE_APP` 컨텍스트에 있는지 여부를 나타냅니다. 자세한 내용은 [모바일 플래그](#mobile-flags)를 참조하세요. |
| `mobileContext` | `string`  | 드라이버가 위치한 **현재** 컨텍스트를 제공합니다. 예를 들어 `NATIVE_APP`, Android의 경우 `WEBVIEW_<packageName>`, iOS의 경우 `WEBVIEW_<pid>`입니다. 이를 통해 `driver.getContext()`에 대한 추가 WebDriver 호출을 절약할 수 있습니다. 자세한 내용은 [모바일 플래그](#mobile-flags)를 참조하세요. |


## 메서드 {#methods}

세션에 사용된 자동화 백엔드에 따라 WebdriverIO는 어떤 [프로토콜 명령어](/docs/api/protocols)를 [browser 객체](/docs/api/browser)에 연결할지 결정합니다. 예를 들어 Chrome에서 자동화 세션을 실행하면 [`elementHover`](/docs/api/chromium#elementhover)와 같은 Chromium 전용 명령어는 사용할 수 있지만 [Appium 명령어](/docs/api/appium)는 사용할 수 없습니다. Appium 명령어는 Appium으로 구동되는 모든 세션에 연결됩니다. [Appium 플래그](#appium-flag)를 참조하세요.

또한 WebdriverIO는 페이지의 [browser](/docs/api/browser)나 [요소](/docs/api/element)와 상호작용할 때 사용을 권장하는 편리한 메서드들을 제공합니다.

이 외에도 다음 명령어를 사용할 수 있습니다:

| 이름 | 매개변수 | 세부 정보 |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (타입: `String`)<br />- `fn` (타입: `Function`)<br />- `attachToElement` (타입: `boolean`) | 조합 목적으로 browser 객체에서 호출할 수 있는 사용자 정의 명령어를 정의할 수 있습니다. 자세한 내용은 [사용자 정의 명령어](/docs/customcommands) 가이드를 참조하세요. |
| `overwriteCommand` | - `commandName` (타입: `String`)<br />- `fn` (타입: `Function`)<br />- `attachToElement` (타입: `boolean`) | 모든 browser 명령어를 사용자 정의 기능으로 덮어쓸 수 있습니다. 프레임워크 사용자에게 혼란을 줄 수 있으므로 신중하게 사용하세요. 자세한 내용은 [사용자 정의 명령어](/docs/customcommands#overwriting-native-commands) 가이드를 참조하세요. |
| `addLocatorStrategy` | - `strategyName` (타입: `String`)<br />- `fn` (타입: `Function`) | 사용자 정의 선택자 전략을 정의할 수 있습니다. 자세한 내용은 [선택자](/docs/selectors#custom-selector-strategies) 가이드를 참조하세요. |

## 참고 사항 {#remarks}

### 모바일 플래그 {#mobile-flags}

세션이 모바일 기기에서 실행되는지 여부에 따라 테스트를 수정해야 하는 경우, 모바일 플래그를 통해 확인할 수 있습니다.

예를 들어 다음과 같은 설정이 있다고 가정해 봅시다:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: \\{
        platformName: 'iOS',
        app: 'net.company.SafariLauncher',
        udid: '123123123123abc',
        deviceName: 'iPhone',
        // ...
    }
    // ...
}
```

테스트에서 다음과 같이 이 플래그들에 접근할 수 있습니다:

```js
// 참고: `driver`는 `browser` 객체와 동일하지만 의미적으로 더 정확합니다
// 어떤 전역 변수를 사용할지 선택할 수 있습니다
console.log(driver.isMobile) // 출력: true
console.log(driver.isIOS) // 출력: true
console.log(driver.isAndroid) // 출력: false
```

이는 예를 들어 다음과 같이 기기 유형에 따라 [페이지 객체](../pageobjects)에서 선택자를 정의하려는 경우에 유용할 수 있습니다:

```js
// mypageobject.page.js
import Page from './page'

class LoginPage extends Page {
    // ...
    get username() {
        const selectorAndroid = 'new UiSelector().text("Cancel").className("android.widget.Button")'
        const selectorIOS = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
        const selectorType = driver.isAndroid ? 'android' : 'ios'
        const selector = driver.isAndroid ? selectorAndroid : selectorIOS
        return $(`${selectorType}=${selector}`)
    }
    // ...
}
```

또한 이 플래그들을 사용하여 특정 기기 유형에 대해서만 특정 테스트를 실행할 수도 있습니다:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // Android 기기에서만 테스트 실행
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Appium 플래그 {#appium-flag}

`isAppium` 플래그는 Appium으로 구동되는 모든 세션에서 `true`입니다. 여기에는 모든 모바일 세션뿐만 아니라, 모바일 기기를 자동화하지 않아 `isMobile`이 `false`인 Appium 드라이버의 세션(예: Appium `safari`, `gecko` 또는 `chromium` 드라이버)도 포함됩니다:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: {
        platformName: 'mac',
        'appium:automationName': 'safari'
    }
    // ...
}
```

```js
console.log(driver.isMobile) // 출력: false
console.log(driver.isAppium) // 출력: true
```

WebdriverIO는 이러한 모든 세션에 [Appium 명령어](/docs/api/appium)를 연결합니다. WebdriverIO는 어떤 Appium 드라이버가 어떤 명령어를 지원하는지 알지 못합니다. 드라이버가 특정 명령어를 구현하지 않은 경우, 해당 명령어는 드라이버가 응답한 오류와 함께 실패합니다.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### 이벤트 {#events}
browser 객체는 EventEmitter이며, 사용 사례에 활용할 수 있도록 몇 가지 이벤트가 발생합니다.

다음은 이벤트 목록입니다. 이 목록은 아직 사용 가능한 모든 이벤트를 포함하지 않는다는 점에 유의하세요.
더 많은 이벤트에 대한 설명을 추가하여 문서 업데이트에 자유롭게 기여해 주세요.

#### `command` {#command}

이 이벤트는 WebdriverIO가 WebDriver Classic 명령어를 보낼 때마다 발생합니다. 다음 정보를 포함합니다:

- `command`: 명령어 이름, 예: `navigateTo`
- `method`: 명령어 요청을 보내는 데 사용된 HTTP 메서드, 예: `POST`
- `endpoint`: 명령어 엔드포인트, 예: `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: 명령어 페이로드, 예: `{ url: 'https://webdriver.io' }`

#### `result` {#result}

이 이벤트는 WebdriverIO가 WebDriver Classic 명령어의 결과를 받을 때마다 발생합니다. `command` 이벤트와 동일한 정보에 더해 다음 정보를 포함합니다:

- `result`: 명령어 결과

#### `bidiCommand` {#bidicommand}

이 이벤트는 WebdriverIO가 브라우저 드라이버에 WebDriver Bidi 명령어를 보낼 때마다 발생합니다. 다음에 대한 정보를 포함합니다:

- `method`: WebDriver Bidi 명령어 메서드
- `params`: 관련 명령어 매개변수 ([API](/docs/api/webdriverBidi) 참조)
- `id`: 명령어 id, 해당 명령어의 `bidiResult` 이벤트의 id와 동일합니다

#### `bidiResult` {#bidiresult}

명령어 실행이 성공한 경우 이벤트 페이로드는 다음과 같습니다:

- `type`: `success`
- `id`: 명령어 id
- `result`: 명령어 결과 ([API](/docs/api/webdriverBidi) 참조)

명령어 오류가 발생한 경우 이벤트 페이로드는 다음과 같습니다:

- `type`: `error`
- `id`: 명령어 id
- `error`: 오류 코드, 예: `invalid argument`
- `message`: 오류에 대한 세부 정보
- `stacktrace`: 스택 트레이스

#### `request.start` {#requeststart}
이 이벤트는 WebDriver 요청이 드라이버로 전송되기 전에 발생합니다. 요청과 그 페이로드에 대한 정보를 포함합니다.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
이 이벤트는 드라이버에 보낸 요청이 응답을 받으면 발생합니다. 이벤트 객체에는 결과로 응답 본문이 포함되거나, WebDriver 명령어가 실패한 경우 오류가 포함됩니다.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
retry 이벤트는 네트워크 문제 등으로 인해 WebdriverIO가 명령어 실행을 재시도할 때 알려줍니다. 재시도를 유발한 오류와 이미 수행된 재시도 횟수에 대한 정보를 포함합니다.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
WebDriver 수준의 작업을 측정하기 위한 이벤트입니다. WebdriverIO가 WebDriver 백엔드로 요청을 보낼 때마다 다음과 같은 유용한 정보와 함께 이 이벤트가 발생합니다:

- `durationMillisecond`: 요청 소요 시간(밀리초 단위).
- `error`: 요청이 실패한 경우의 Error 객체.
- `request`: Request 객체. url, method, headers 등을 확인할 수 있습니다.
- `retryCount`: `0`이면 첫 번째 시도였음을 의미합니다. WebDriverIO가 내부적으로 재시도할 때 증가합니다.
- `success`: 요청 성공 여부를 나타내는 Boolean 값. `false`인 경우 `error` 속성도 함께 제공됩니다.

이벤트 예시:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### 사용자 정의 명령어 {#custom-commands}

자주 사용하는 워크플로를 추상화하기 위해 browser 스코프에 사용자 정의 명령어를 설정할 수 있습니다. 자세한 내용은 [사용자 정의 명령어](/docs/customcommands#adding-custom-commands) 가이드를 확인하세요.