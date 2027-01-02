---
id: modules
title: 모듈
description: WebdriverIO가 NPM 및 기타 레지스트리에 게시하는 모듈과 이를 활용해 자체 자동화 프레임워크를 구축하는 방법을 설명합니다.
---

WebdriverIO는 자체 자동화 프레임워크를 구축하는 데 사용할 수 있는 다양한 모듈을 NPM 및 기타 레지스트리에 게시합니다. WebdriverIO 설정 유형에 대한 자세한 문서는 [여기](/docs/setuptypes)에서 확인하세요.

## `webdriver` 및 `devtools` {#webdriver-and-devtools}

프로토콜 패키지([`webdriver`](https://www.npmjs.com/package/webdriver) 및 [`devtools`](https://www.npmjs.com/package/devtools))는 세션을 시작할 수 있도록 다음과 같은 정적 함수가 포함된 클래스를 제공합니다:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

특정 capabilities로 새 세션을 시작합니다. 세션 응답에 따라 서로 다른 프로토콜의 명령이 제공됩니다.

##### 매개변수 {#paramaters}

- `options`: [WebDriver 옵션](/docs/configuration#webdriver-options)
- `modifier`: 클라이언트 인스턴스가 반환되기 전에 이를 수정할 수 있는 함수
- `userPrototype`: 인스턴스 프로토타입을 확장할 수 있는 속성 객체
- `customCommandWrapper`: 함수 호출을 감싸는 기능을 추가할 수 있는 함수

##### 반환값 {#returns}

- [Browser](/docs/api/browser) 객체

##### 예제 {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

실행 중인 WebDriver 또는 DevTools 세션에 연결합니다.

##### 매개변수 {#paramaters-1}

- `attachInstance`: 세션을 연결할 인스턴스 또는 최소한 `sessionId` 속성을 가진 객체(예: `{ sessionId: 'xxx' }`)
- `modifier`: 클라이언트 인스턴스가 반환되기 전에 이를 수정할 수 있는 함수
- `userPrototype`: 인스턴스 프로토타입을 확장할 수 있는 속성 객체
- `customCommandWrapper`: 함수 호출을 감싸는 기능을 추가할 수 있는 함수

##### 반환값 {#returns-1}

- [Browser](/docs/api/browser) 객체

##### 예제 {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

제공된 인스턴스를 기준으로 세션을 다시 로드합니다.

##### 매개변수 {#paramaters-2}

- `instance`: 다시 로드할 패키지 인스턴스

##### 예제 {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

프로토콜 패키지(`webdriver` 및 `devtools`)와 마찬가지로 WebdriverIO 패키지 API를 사용하여 세션을 관리할 수도 있습니다. API는 `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio`를 사용하여 가져올 수 있으며 다음 기능을 포함합니다:

#### `remote(options, modifier)` {#remoteoptions-modifier}

WebdriverIO 세션을 시작합니다. 인스턴스는 프로토콜 패키지의 모든 명령을 포함하며, 추가적인 고차 함수도 제공합니다. [API 문서](/docs/api)를 참조하세요.

##### 매개변수 {#paramaters-3}

- `options`: [WebdriverIO 옵션](/docs/configuration#webdriverio)
- `modifier`: 클라이언트 인스턴스가 반환되기 전에 이를 수정할 수 있는 함수

##### 반환값 {#returns-2}

- [Browser](/docs/api/browser) 객체

##### 예제 {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

실행 중인 WebdriverIO 세션에 연결합니다.

##### 매개변수 {#paramaters-4}

- `attachOptions`: 세션을 연결할 인스턴스 또는 최소한 `sessionId` 속성을 가진 객체(예: `{ sessionId: 'xxx' }`)

##### 반환값 {#returns-3}

- [Browser](/docs/api/browser) 객체

##### 예제 {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

단일 인스턴스 내에서 여러 세션을 제어할 수 있는 multi-remote 인스턴스를 시작합니다. 구체적인 사용 사례는 [multi-remote 예제](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote)를 확인하세요.

##### 매개변수 {#paramaters-5}

- `multiRemoteOptions`: 브라우저 이름을 키로 하고 해당 [WebdriverIO 옵션](/docs/configuration#webdriverio)을 값으로 가지는 객체

##### 반환값 {#returns-4}

- [Browser](/docs/api/browser) 객체

##### 예제 {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// returns ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

이미 실행 중인 세션에 multi-remote 인스턴스를 연결합니다. 예를 들어 이전 `multiRemote` 호출의 세션을 재사용할 때 사용합니다. 인스턴스 중 하나라도 연결에 실패하면 함수는 해당 오류와 함께 reject되며 세션은 열린 상태로 유지됩니다. 이 세션들은 호출자에게 속합니다. 연결에 성공한 인스턴스들은 WebDriver Bidi 연결을 닫습니다.

##### 매개변수 {#paramaters-6}

- `attachOptions`: 브라우저 이름을 키로 하고 해당 세션의 [`attach`](#attachattachoptions) 옵션(최소한 `sessionId`)을 값으로 가지는 객체
- `automationProtocol` (선택 사항): `multiRemote`와 마찬가지로 multi-remote 인스턴스의 자동화 프로토콜

##### 반환값 {#returns-5}

- 연결된 인스턴스를 `attachOptions`의 순서대로 포함하는 [Browser](/docs/api/browser) 객체

##### 예제 {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

[`browser.keys`](/docs/api/browser/keys) 명령과 함께 사용할 특수 문자 상수를 포함하는 객체입니다. 이 상수들은 `Enter`, `Tab`, `Escape`, 화살표 키, 기능 키 등 브라우저에 보낼 수 있는 특수 키를 나타냅니다.

##### 예제 {#example-7}

```js
import { Key } from 'webdriverio'

// Enter 키 누르기
await browser.keys(Key.Enter)

// Ctrl+A로 전체 선택 (크로스 플랫폼에서 동작)
await browser.keys([Key.Ctrl, 'a'])

// 화살표 키로 탐색
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### 사용 가능한 키 {#available-keys}

`Key` 객체를 통해 다음과 같은 특수 키를 사용할 수 있습니다:

**수정자 키:**

| 상수 | 설명 |
|----------|-------------|
| `Key.Ctrl` | 크로스 플랫폼 컨트롤 키 (Mac에서는 Command, Windows/Linux에서는 Control) |
| `Key.Control` | Control 키 |
| `Key.Shift` | Shift 키 |
| `Key.Alt` | Alt 키 |
| `Key.Command` | Command 키 (Mac) |
| `Key.NULL` | Null/해제 키 — 현재 누르고 있는 모든 수정자 키를 해제합니다 |

**탐색 키:**

| 상수 | 설명 |
|----------|-------------|
| `Key.Cancel` | Cancel 키 |
| `Key.Help` | Help 키 |
| `Key.Backspace` | Backspace 키 |
| `Key.Tab` | Tab 키 |
| `Key.Clear` | Clear 키 |
| `Key.Return` | Return 키 |
| `Key.Enter` | Enter 키 |
| `Key.Pause` | Pause 키 |
| `Key.Escape` | Escape 키 |
| `Key.Space` | Space 키 |
| `Key.PageUp` | Page Up 키 |
| `Key.PageDown` | Page Down 키 |
| `Key.End` | End 키 |
| `Key.Home` | Home 키 |
| `Key.ArrowLeft` | 왼쪽 화살표 키 |
| `Key.ArrowUp` | 위쪽 화살표 키 |
| `Key.ArrowRight` | 오른쪽 화살표 키 |
| `Key.ArrowDown` | 아래쪽 화살표 키 |
| `Key.Insert` | Insert 키 |
| `Key.Delete` | Delete 키 |

**문자 키:**

| 상수 | 설명 |
|----------|-------------|
| `Key.Semicolon` | 세미콜론 키 |
| `Key.Equals` | 등호 키 |

**숫자 키패드 키:**

| 상수 | 설명 |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | 숫자 키패드 0-9 |
| `Key.Multiply` | 숫자 키패드 곱하기 |
| `Key.Add` | 숫자 키패드 더하기 |
| `Key.Separator` | 숫자 키패드 구분자 |
| `Key.Subtract` | 숫자 키패드 빼기 |
| `Key.Decimal` | 숫자 키패드 소수점 |
| `Key.Divide` | 숫자 키패드 나누기 |

**기능 키:**

| 상수 | 설명 |
|----------|-------------|
| `Key.F1` - `Key.F12` | 기능 키 F1부터 F12까지 |

**기타 키:**

| 상수 | 설명 |
|----------|-------------|
| `Key.ZenkakuHankaku` | 전각/반각 키 (일본어) |

:::info 크로스 플랫폼 수정자 키

`Key.Ctrl` 상수는 다양한 운영 체제에서 "control" 수정자를 편리하게 사용할 수 있는 방법을 제공합니다. macOS에서는 `Command` 키에 매핑되고, Windows와 Linux에서는 `Control` 키에 매핑됩니다. 이는 전체 선택(`Ctrl+A`), 복사(`Ctrl+C`), 붙여넣기(`Ctrl+V`) 작업처럼 여러 플랫폼에서 동작해야 하는 테스트를 작성할 때 유용합니다.

:::

## `@wdio/cli` {#wdiocli}

`wdio` 명령을 호출하는 대신, 테스트 러너를 모듈로 포함하여 임의의 환경에서 실행할 수도 있습니다. 이를 위해 다음과 같이 `@wdio/cli` 패키지를 모듈로 불러와야 합니다:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

그런 다음 런처의 인스턴스를 생성하고 테스트를 실행합니다.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

`Launcher` 클래스 생성자는 설정 파일의 URL과, 설정 파일의 값을 덮어쓸 설정이 담긴 `opts` 객체를 받습니다.

##### 매개변수 {#paramaters-7}

- `configPath`: 실행할 `wdio.conf.js`의 경로
- `opts`: 설정 파일의 값을 덮어쓸 인수([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77))

##### 예제 {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

`run` 명령은 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)를 반환합니다. 테스트가 성공적으로 실행되었거나 실패한 경우 resolve되며, 런처가 테스트 실행을 시작하지 못한 경우 reject됩니다.

## `@wdio/browser-runner` {#wdiobrowser-runner}

WebdriverIO의 [브라우저 러너](/docs/runner#browser-runner)를 사용하여 단위 테스트 또는 컴포넌트 테스트를 실행할 때 테스트용 모킹 유틸리티를 가져올 수 있습니다. 예:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

다음과 같은 named export를 사용할 수 있습니다:

#### `fn` {#fn}

모의(mock) 함수입니다. 자세한 내용은 공식 [Vitest 문서](https://vitest.dev/api/mock.html#mock-functions)를 참조하세요.

#### `spyOn` {#spyon}

스파이(spy) 함수입니다. 자세한 내용은 공식 [Vitest 문서](https://vitest.dev/api/mock.html#mock-functions)를 참조하세요.

#### `mock` {#mock}

파일 또는 의존성 모듈을 모킹하는 메서드입니다.

##### 매개변수 {#paramaters-8}

- `moduleName`: 모킹할 파일의 상대 경로 또는 모듈 이름
- `factory`: 모킹된 값을 반환하는 함수 (선택 사항)

##### 예제 {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

수동 모킹(`__mocks__`) 디렉터리 내에 정의된 의존성의 모킹을 해제합니다.

##### 매개변수 {#paramaters-9}

- `moduleName`: 모킹을 해제할 모듈의 이름

##### 예제 {#example-10}

```js
unmock('lodash')
```