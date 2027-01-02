---
id: timeouts
title: 타임아웃
description: "테스트의 안정성을 유지하기 위해 WebDriver 세션 타임아웃, WebdriverIO waitfor 타임아웃 및 테스트 프레임워크 타임아웃을 구성합니다."
---

WebdriverIO의 각 명령은 비동기 작업입니다. 요청이 Selenium 서버(또는 [Sauce Labs](https://saucelabs.com)와 같은 클라우드 서비스)로 전송되며, 작업이 완료되거나 실패하면 그 응답에 결과가 포함됩니다.

따라서 시간은 전체 테스트 과정에서 매우 중요한 요소입니다. 특정 작업이 다른 작업의 상태에 의존하는 경우, 올바른 순서로 실행되도록 해야 합니다. 타임아웃은 이러한 문제를 다룰 때 중요한 역할을 합니다.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## WebDriver 타임아웃 {#webdriver-timeouts}

### 세션 스크립트 타임아웃 {#session-script-timeout}

세션에는 비동기 스크립트가 실행될 때까지 대기하는 시간을 지정하는 세션 스크립트 타임아웃이 연결되어 있습니다. 별도로 지정하지 않으면 30초입니다. 이 타임아웃은 다음과 같이 설정할 수 있습니다:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### 세션 페이지 로드 타임아웃 {#session-page-load-timeout}

세션에는 페이지 로딩이 완료될 때까지 대기하는 시간을 지정하는 세션 페이지 로드 타임아웃이 연결되어 있습니다. 별도로 지정하지 않으면 300,000밀리초입니다.

이 타임아웃은 다음과 같이 설정할 수 있습니다:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad`는 WebDriver [타임아웃](https://www.w3.org/TR/webdriver/#set-timeouts) 이름입니다. WebdriverIO v10에서는 이 키만 허용합니다.

### 세션 암시적 대기 타임아웃 {#session-implicit-wait-timeout}

세션에는 세션 암시적 대기 타임아웃이 연결되어 있습니다. 이는 [`findElement`](/docs/api/webdriver#findelement) 또는 [`findElements`](/docs/api/webdriver#findelements) 명령(WDIO 테스트러너 사용 여부와 관계없이 WebdriverIO를 실행할 때는 각각 [`$`](/docs/api/browser/$) 또는 [`$$`](/docs/api/browser/$$))을 사용하여 요소를 찾을 때 암시적 요소 탐색 전략을 위해 대기하는 시간을 지정합니다. 별도로 지정하지 않으면 0밀리초입니다.

이 타임아웃은 다음과 같이 설정할 수 있습니다:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## WebdriverIO 관련 타임아웃 {#webdriverio-related-timeouts}

### `WaitFor*` 타임아웃 {#waitfor-timeout}

WebdriverIO는 요소가 특정 상태(예: 활성화됨, 표시됨, 존재함)에 도달할 때까지 대기하는 여러 명령을 제공합니다. 이러한 명령은 선택자 인수와 타임아웃 숫자를 받으며, 이 숫자는 인스턴스가 해당 요소가 그 상태에 도달할 때까지 얼마나 오래 대기해야 하는지를 결정합니다. `waitforTimeout` 옵션을 사용하면 모든 `waitFor*` 명령에 대한 전역 타임아웃을 설정할 수 있으므로 같은 타임아웃을 반복해서 설정할 필요가 없습니다. _(소문자 `f`에 주의하세요!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

이제 테스트에서 다음과 같이 할 수 있습니다:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// 필요한 경우 기본 타임아웃을 덮어쓸 수도 있습니다
await myElem.waitForDisplayed({ timeout: 10000 })
```

### 페이지에서 제거된 요소 {#an-element-that-the-page-removed}

페이지가 요소를 제거하거나 다시 렌더링하면, WebdriverIO는 선택자로 해당 요소를 다시 찾으며 최대 `waitforTimeout`까지 대기합니다. 요소가 있으면 명령이 해당 요소에서 실행됩니다. 없으면 명령은 다음과 같이 실패합니다:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (`$$()` 항목의 경우: `… "<selector>" at index <n> …`, 부모가 제거된 경우: 메시지는 부모에 관한 내용입니다)
- `cause`: 드라이버의 stale element reference 오류

`waitUntil`과 `waitForEnabled`는 자체 오류로 실패하며, 이 오류를 `cause`로 가집니다. 제거된 요소의 `isDisplayed`와 `isExisting`은 대기하지 않고 `false`를 반환합니다. 제거된 부모의 자식 요소에 대해서는 대기한 후 이 오류로 실패합니다.

```ts title="test/specs/removed.e2e.ts"
import { $, browser, expect } from '@wdio/globals'

describe('a removed element', () => {
    it('gives the error of an element that was not found again', async () => {
        await browser.url('https://webdriver.io')
        const title = await $('h1')
        await browser.execute(() => document.querySelectorAll('h1').forEach((h1) => h1.remove()))

        const error = await title.getText().then(() => null, (err: Error) => err)
        expect(error?.message).toContain('because element wasn\'t found')
    })
})
```

## 프레임워크 관련 타임아웃 {#framework-related-timeouts}

WebdriverIO와 함께 사용하는 테스트 프레임워크는 특히 모든 것이 비동기이기 때문에 타임아웃을 처리해야 합니다. 이를 통해 문제가 발생하더라도 테스트 프로세스가 멈추지 않도록 보장합니다.

기본적으로 타임아웃은 10초이며, 이는 단일 테스트가 그보다 오래 걸려서는 안 된다는 것을 의미합니다.

Mocha의 단일 테스트는 다음과 같습니다:

```js
it('should login into the application', async () => {
    await browser.url('/login')

    const form = await $('form')
    const username = await $('#username')
    const password = await $('#password')

    await username.setValue('userXY')
    await password.setValue('******')
    await form.submit()

    expect(await browser.getTitle()).to.be.equal('Admin Area')
})
```

Cucumber에서는 타임아웃이 단일 스텝 정의에 적용됩니다. 그러나 테스트가 기본값보다 오래 걸려서 타임아웃을 늘리고 싶다면 프레임워크 옵션에서 설정해야 합니다.

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'}
  ]
}>
<TabItem value="mocha">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'mocha',
    mochaOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="jasmine">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'jasmine',
    jasmineOpts: {
        defaultTimeoutInterval: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="cucumber">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'cucumber',
    cucumberOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
</Tabs>

### Mocha 타임아웃과 WebdriverIO 훅 {#mocha-timeouts-and-the-webdriverio-hooks}

Mocha 테스트나 훅은 `this.timeout(ms)`로 자체 타임아웃을 변경할 수 있습니다. `this`를 사용하려면 화살표 함수가 아닌 `function`을 사용하세요. WebdriverIO는 이 변경 사항을 따르며, 타임아웃을 끄는 `this.timeout(0)`도 마찬가지입니다. `mochaOpts.parallelMode`를 사용하면 `mochaOpts.timeout`만 적용됩니다. 테스트나 훅에서 `this.timeout()`을 호출하면 예외가 발생하며, 스위트의 타임아웃이나 `it(...).timeout()`의 타임아웃은 경고와 함께 무시됩니다. [스펙 파일 내 병렬 테스트](./ParallelTests.md#hooks-and-timeouts)를 참조하세요.

Mocha는 훅보다 먼저 타이머를 시작하므로, 테스트의 타임아웃에는 해당 `beforeTest` 훅의 시간이 포함됩니다. WebdriverIO의 [재시도 옵션](./Retry.md#rerun-single-tests-in-jasmine-or-mocha)을 사용하면 테스트의 모든 시도가 하나의 타임아웃을 공유합니다.

테스트나 훅이 타임아웃되면, WebdriverIO는 Mocha가 다음 테스트를 시작하기 전에 `afterTest`(또는 `afterHook`)를 실행하므로, 해당 훅이 다음 테스트와 동시에 실행될 수 없습니다. Mocha는 이러한 훅을 테스트의 타임아웃 한 번만큼 추가로 기다립니다.