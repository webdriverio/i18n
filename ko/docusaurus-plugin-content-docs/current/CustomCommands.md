---
id: customcommands
title: 사용자 정의 명령어
description: "addCommand로 자체 브라우저 및 요소 명령어를 추가하고, 기존 명령어를 덮어쓰며, TypeScript 타입 정의를 확장하는 방법을 알아봅니다."
---

`browser` 인스턴스를 자체 명령어 세트로 확장하고 싶다면 브라우저 메서드 `addCommand`를 사용하면 됩니다. 스펙에서와 마찬가지로 명령어를 비동기 방식으로 작성할 수 있습니다.

## 매개변수 {#parameters}

### 명령어 이름 {#command-name}

<Option type="String">

명령어를 정의하며 브라우저 또는 요소 스코프에 연결될 이름입니다.

</Option>

### 사용자 정의 함수 {#custom-function}

<Option type="Function">

명령어가 호출될 때 실행되는 함수입니다. `this` 스코프는 명령어가 브라우저, 요소 또는 브라우징 컨텍스트 중 어디에 연결되는지에 따라 [`WebdriverIO.Browser`](/docs/api/browser), [`WebdriverIO.Element`](/docs/api/element) 또는 `WebdriverIO.BrowsingContext`가 됩니다.

</Option>

### 옵션 {#options}

사용자 정의 명령어의 동작을 변경하는 구성 옵션 객체

#### 대상 스코프 {#target-scope}

<Option type="Boolean" default="false" name="attachToElement">

명령어를 브라우저 스코프에 연결할지 요소 스코프에 연결할지 결정하는 플래그입니다. `true`로 설정하면 해당 명령어는 요소 명령어가 됩니다.

</Option>

<Option type="Boolean" default="false" name="attachToBrowsingContext">

명령어를 모든 브라우징 컨텍스트에 연결하는 플래그입니다. 브라우징 컨텍스트란 WebDriver BiDi 세션에서 `browser.url()`, `browser.newWindow()`, `browser.browsingContexts()` 및 `context.frame()`이 반환하는 탭, 창, 프레임을 말합니다. `attachToElement`와 함께 사용할 수 없습니다. [브라우징 컨텍스트](#browsing-contexts)를 참조하세요.

</Option>

#### implicitWait 비활성화 {#disable-implicitwait}

<Option type="Boolean" default="false" name="disableElementImplicitWait">

사용자 정의 명령어를 호출하기 전에 요소가 존재할 때까지 암시적으로 대기할지 여부를 결정하는 플래그입니다.

</Option>

## 예제 {#examples}

다음 예제는 현재 URL과 제목을 하나의 결과로 반환하는 새 명령어를 추가하는 방법을 보여줍니다. 스코프(`this`)는 [`WebdriverIO.Browser`](/docs/api/browser) 객체입니다.

```js
browser.addCommand('getUrlAndTitle', async function (customVar) {
    // `this`는 `browser` 스코프를 참조합니다
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})
```

또한 `attachToElement`를 `true`로 설정하여 요소 인스턴스를 자체 명령어 세트로 확장할 수도 있습니다. 이 경우 스코프(`this`)는 [`WebdriverIO.Element`](/docs/api/element) 객체입니다.

```js
browser.addCommand("waitAndClick", async function () {
    // `this`는 $(selector)의 반환 값입니다
    await this.waitForDisplayed()
    await this.click()
}, { attachToElement: true })
```

기본적으로 요소 사용자 정의 명령어는 사용자 정의 명령어를 호출하기 전에 요소가 존재할 때까지 대기합니다. 대부분의 경우 이 동작이 바람직하지만, 그렇지 않은 경우 `disableImplicitWait`로 비활성화할 수 있습니다:

```js
browser.addCommand("waitAndClick", async function () {
    // `this`는 $(selector)의 반환 값입니다
    await this.waitForExists()
    await this.click()
}, { attachToElement: true, disableElementImplicitWait: true })
```

사용자 정의 명령어를 사용하면 자주 사용하는 특정 명령어 시퀀스를 하나의 호출로 묶을 수 있습니다. 테스트 스위트의 어느 시점에서든 사용자 정의 명령어를 정의할 수 있지만, 명령어가 처음 사용되기 *전에* 정의되어 있는지 확인하세요. (`wdio.conf.js`의 `before` 훅은 명령어를 생성하기에 좋은 장소 중 하나입니다.)

정의한 후에는 다음과 같이 사용할 수 있습니다:

```js
it('should use my custom command', async () => {
    await browser.url('http://www.github.com')
    const result = await browser.getUrlAndTitle('foobar')

    assert.strictEqual(result.url, 'https://github.com/')
    assert.strictEqual(result.title, 'GitHub · Where software is built')
    assert.strictEqual(result.customVar, 'foobar')
})
```

__참고:__ 사용자 정의 명령어를 `browser` 스코프에 등록하면 해당 명령어는 요소에서 접근할 수 없습니다. 마찬가지로 명령어를 요소 스코프에 등록하면 `browser` 스코프에서 접근할 수 없습니다:

```js
browser.addCommand("myCustomBrowserCommand", () => { return 1 })
const elem = await $('body')
console.log(typeof browser.myCustomBrowserCommand) // "function" 출력
console.log(typeof elem.myCustomBrowserCommand()) // "undefined" 출력

browser.addCommand("myCustomElementCommand", () => { return 1 }, { attachToElement: true })
const elem2 = await $('body')
console.log(typeof browser.myCustomElementCommand) // "undefined" 출력
console.log(await elem2.myCustomElementCommand('foobar')) // "1" 출력

const elem3 = await $('body')
elem3.addCommand("myCustomElementCommand2", () => { return 2 })
console.log(typeof browser.myCustomElementCommand2) // "undefined" 출력
console.log(await elem3.myCustomElementCommand2('foobar')) // "2" 출력
```

__참고:__ 사용자 정의 명령어를 체이닝해야 하는 경우, 명령어 이름은 `$`로 끝나야 합니다.

```js
browser.addCommand("user$", (locator) => { return ele })
browser.addCommand("user$", (locator) => { return ele }, { attachToElement: true })
await browser.user$('foo').user$('bar').click()
```

너무 많은 사용자 정의 명령어로 `browser` 스코프에 과부하가 걸리지 않도록 주의하세요.

사용자 정의 로직은 특정 페이지에 바인딩되도록 [페이지 객체](pageobjects)에 정의하는 것을 권장합니다.

### 브라우징 컨텍스트 {#browsing-contexts}

WebDriver BiDi 세션에서 탭, 창, 프레임은 각각 `WebdriverIO.BrowsingContext`입니다. `attachToBrowsingContext`를 `true`로 설정하면 이들 모두에 명령어를 추가할 수 있습니다. 스코프(`this`)는 명령어가 호출된 컨텍스트이며, `this.browser`는 해당 컨텍스트가 속한 브라우저입니다:

```js
browser.addCommand('heading', async function () {
    // `this`는 탭, 창 또는 프레임입니다
    return this.$('h1').getText()
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
console.log(await page.heading())

const frame = await page.frame('iframe')
console.log(await frame.heading())
```

이 명령어는 이미 존재하는 컨텍스트뿐만 아니라 이후에 생성되는 모든 컨텍스트(다른 출처의 프레임 포함)에서 사용할 수 있습니다. 탭이나 창에서만 의미가 있는 명령어라면 `this.isFrame`을 확인할 수 있습니다.

브라우징 컨텍스트 자체에서 `addCommand`와 `overwriteCommand`를 호출하면 오류가 발생합니다. 명령어는 브라우저에 등록하세요.

### 멀티리모트 {#multi-remote}

`addCommand`는 멀티리모트에서도 비슷한 방식으로 작동하지만, 새 명령어가 하위 인스턴스로 전파된다는 점이 다릅니다. 멀티리모트 `browser`와 그 하위 인스턴스는 서로 다른 `this`를 가지므로 `this` 객체를 사용할 때 주의해야 합니다.

다음 예제는 멀티리모트용 새 명령어를 추가하는 방법을 보여줍니다.

```js
import { multiRemoteBrowser } from '@wdio/globals'

multiRemoteBrowser.addCommand('getUrlAndTitle', async function (this: WebdriverIO.MultiRemoteBrowser, customVar: any) {
    // `this`가 참조하는 대상:
    //      - 브라우저의 경우 MultiRemoteBrowser 스코프
    //      - 인스턴스의 경우 Browser 스코프
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})

multiRemoteBrowser.getUrlAndTitle()
/*
{
    url: [ 'https://webdriver.io/', 'https://webdriver.io/' ],
    title: [
        'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO',
        'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO'
    ],
    customVar: undefined
}
*/

multiRemoteBrowser.getInstance('browserA').getUrlAndTitle()
/*
{
    url: 'https://webdriver.io/',
    title: 'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO',
    customVar: undefined
}
*/
```

## 타입 정의 확장 {#extend-type-definitions}

TypeScript를 사용하면 WebdriverIO 인터페이스를 쉽게 확장할 수 있습니다. 다음과 같이 사용자 정의 명령어에 타입을 추가하세요:

1. 타입 정의 파일을 생성합니다 (예: `./src/types/wdio.d.ts`)
2. a. 모듈 방식의 타입 정의 파일(타입 정의 파일에서 import/export와 `declare global WebdriverIO` 사용)을 사용하는 경우, `tsconfig.json`의 `include` 속성에 파일 경로를 포함해야 합니다.

   b. 앰비언트 방식의 타입 정의 파일(타입 정의 파일에 import/export가 없고 사용자 정의 명령어에 `declare namespace WebdriverIO` 사용)을 사용하는 경우, `tsconfig.json`에 `include` 섹션이 *없어야* 합니다. `include` 섹션이 있으면 해당 섹션에 나열되지 않은 모든 타입 정의 파일을 TypeScript가 인식하지 못하게 되기 때문입니다.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Modules (using import/export)', value: 'modules'},
    {label: 'Ambient Type Definitions (no tsconfig include)', value: 'ambient'},
  ]
}>
<TabItem value="modules">

```json title="tsconfig.json"
{
    "compilerOptions": { ... },
    "include": [
        "./test/**/*.ts",
        "./src/types/**/*.ts"
    ]
}
```

</TabItem>
<TabItem value="ambient">

```json title="tsconfig.json"
{
    "compilerOptions": { ... }
}
```

</TabItem>
</Tabs>

3. 실행 모드에 따라 명령어에 대한 정의를 추가합니다.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Modules (using import/export)', value: 'modules'},
    {label: 'Ambient Type Definitions', value: 'ambient'},
  ]
}>
<TabItem value="modules">

```typescript
declare global {
    namespace WebdriverIO {
        interface Browser {
            browserCustomCommand: (arg: any) => Promise<void>
        }

        interface MultiRemoteBrowser {
            browserCustomCommand: (arg: any) => Promise<void>
        }

        interface Element {
            elementCustomCommand: (arg: any) => Promise<number>
        }

        interface BrowsingContext {
            contextCustomCommand: (arg: any) => Promise<string>
        }
    }
}
```

</TabItem>
<TabItem value="ambient">

```typescript
declare namespace WebdriverIO {
    interface Browser {
        browserCustomCommand: (arg: any) => Promise<void>
    }

    interface MultiRemoteBrowser {
        browserCustomCommand: (arg: any) => Promise<void>
    }

    interface Element {
        elementCustomCommand: (arg: any) => Promise<number>
    }

    interface BrowsingContext {
        contextCustomCommand: (arg: any) => Promise<string>
    }
}
```

</TabItem>
</Tabs>

## 서드파티 라이브러리 통합 {#integrate-3rd-party-libraries}

프로미스를 지원하는 외부 라이브러리(예: 데이터베이스 호출용)를 사용하는 경우, 특정 API 메서드를 사용자 정의 명령어로 감싸는 것이 이를 통합하는 좋은 방법입니다.

프로미스를 반환하면 WebdriverIO는 프로미스가 resolve될 때까지 다음 명령어로 진행하지 않습니다. 프로미스가 reject되면 명령어는 오류를 발생시킵니다.

```js
browser.addCommand('makeRequest', async (url) => {
    const response = await fetch(url)
    return await response.json()
})
```

그런 다음 WDIO 테스트 스펙에서 사용하기만 하면 됩니다:

```js
it('execute external library in a sync way', async () => {
    await browser.url('...')
    const body = await browser.makeRequest('http://...')
    console.log(body) // 응답 본문을 반환합니다
})
```

**참고:** 사용자 정의 명령어의 결과는 반환한 프로미스의 결과입니다.

## 명령어 덮어쓰기 {#overwriting-commands}

`overwriteCommand`를 사용하여 기본 명령어를 덮어쓸 수도 있습니다.

이 방법은 프레임워크의 예측할 수 없는 동작을 초래할 수 있으므로 권장하지 않습니다!

전반적인 접근 방식은 `addCommand`와 비슷하며, 유일한 차이점은 명령어 함수의 첫 번째 인수가 덮어쓰려는 원래 함수라는 것입니다. 아래 예제를 참조하세요.

### 브라우저 명령어 덮어쓰기 {#overwriting-browser-commands}

```js
/**
 * pause 전에 밀리초를 출력하고 그 값을 반환합니다.
 *
 * @param pause - 덮어쓸 명령어의 이름
 * @param this of func - 함수가 호출된 원래 브라우저 인스턴스
 * @param originalPauseFunction of func - 원래 pause 함수
 * @param ms of func - 실제로 전달된 매개변수
  */
browser.overwriteCommand('pause', async function (this, originalPauseFunction, ms) {
    console.log(`sleeping for ${ms}`)
    await originalPauseFunction(ms)
    return ms
})

// 그런 다음 이전처럼 사용합니다
console.log(`was sleeping for ${await browser.pause(1000)}`)
```

### 요소 명령어 덮어쓰기 {#overwriting-element-commands}

요소 수준에서 명령어를 덮어쓰는 것도 거의 동일합니다. `attachToElement`를 `true`로 설정하세요:

```js
/**
 * 요소를 클릭할 수 없는 경우 요소로 스크롤을 시도합니다.
 * 요소가 보이지 않거나 클릭할 수 없더라도 JS로 클릭하려면 { force: true }를 전달합니다.
 * `options?: ClickOptions`로 원래 함수의 인수 타입을 유지할 수 있음을 보여줍니다
 *
 * @param this of func - 원래 함수가 호출된 요소
 * @param originalClickFunction of func - 원래 pause 함수
 * @param options of func - 실제로 전달된 매개변수
 */
browser.overwriteCommand(
    'click',
    async function (this, originalClickFunction, options?: ClickOptions & { force?: boolean }) {
        const { force, ...restOptions } = options || {}
        if (!force) {
            try {
                // 클릭 시도
                await originalClickFunction(options)
                return
            } catch (err) {
                if ((err as Error).message.includes('not clickable at point')) {
                    console.warn('WARN: Element', this.selector, 'is not clickable.', 'Scrolling to it before clicking again.')

                    // 요소로 스크롤한 후 다시 클릭
                    await this.scrollIntoView()
                    return originalClickFunction(options)
                }
                throw err
            }
        }

        // js로 클릭
        console.warn('WARN: Using force click for', this.selector)
        await browser.execute((el) => {
            el.click()
        }, this)
    },
    { attachToElement: true }, // 요소에 연결하는 것을 잊지 마세요
)

// 그런 다음 이전처럼 사용합니다
const elem = await $('body')
await elem.click()

// 또는 매개변수를 전달합니다
await elem.click({ force: true })
```

### 브라우징 컨텍스트 명령어 덮어쓰기 {#overwriting-browsing-context-commands}

`attachToBrowsingContext`를 `true`로 설정하면 모든 탭, 창, 프레임의 내장 명령어 또는 사용자 정의 명령어를 덮어쓸 수 있습니다. 원래 명령어는 호출된 컨텍스트에 바인딩됩니다:

```js
browser.overwriteCommand('getTitle', async function (this, originalGetTitle) {
    const title = await originalGetTitle()
    return this.isFrame ? `frame: ${title}` : title
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
const frame = await page.frame('iframe')
console.log(await frame.getTitle()) // "frame: ..."
```

## WebDriver 명령어 추가 {#add-more-webdriver-commands}

WebDriver 프로토콜을 사용하고 [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols)의 어떤 프로토콜 정의에도 정의되지 않은 추가 명령어를 지원하는 플랫폼에서 테스트를 실행하는 경우, `addCommand` 인터페이스를 통해 해당 명령어를 수동으로 추가할 수 있습니다. `webdriver` 패키지는 이러한 새 엔드포인트를 다른 명령어와 같은 방식으로 등록할 수 있는 명령어 래퍼를 제공하며, 동일한 매개변수 검사와 오류 처리를 제공합니다. 이 새 엔드포인트를 등록하려면 명령어 래퍼를 가져와서 다음과 같이 새 명령어를 등록하세요:

```js
import { command } from 'webdriver'

browser.addCommand('myNewCommand', command('POST', '/session/:sessionId/foobar/:someId', {
    command: 'myNewCommand',
    description: 'a new WebDriver command',
    ref: 'https://vendor.com/commands/#myNewCommand',
    variables: [{
        name: 'someId',
        description: 'some id to something'
    }],
    parameters: [{
        name: 'foo',
        type: 'string',
        description: 'a valid parameter',
        required: true
    }]
}))
```

잘못된 매개변수로 이 명령어를 호출하면 미리 정의된 프로토콜 명령어와 동일한 오류 처리가 이루어집니다. 예:

```js
// 필수 url 매개변수와 페이로드 없이 명령어 호출
await browser.myNewCommand()

/**
 * 다음과 같은 오류가 발생합니다:
 * Error: Wrong parameters applied for myNewCommand
 * Usage: myNewCommand(someId, foo)
 *
 * Property Description:
 *   "someId" (string): some id to something
 *   "foo" (string): a valid parameter
 *
 * For more info see https://my-api.com
 *    at Browser.protocolCommand (...)
 *    ...
 */
```

명령어를 올바르게 호출하면(예: `browser.myNewCommand('foo', 'bar')`) `{ foo: 'bar' }`와 같은 페이로드와 함께 `http://localhost:4444/session/7bae3c4c55c3bf82f54894ddc83c5f31/foobar/foo` 등으로 WebDriver 요청이 올바르게 전송됩니다.

:::note
`:sessionId` url 매개변수는 WebDriver 세션의 세션 ID로 자동 대체됩니다. 다른 url 매개변수도 적용할 수 있지만 `variables` 내에 정의되어 있어야 합니다.
:::

프로토콜 명령어를 정의하는 방법에 대한 예제는 [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols) 패키지를 참조하세요.