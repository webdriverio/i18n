---
id: custommatchers
title: 커스텀 매처
description: "expect.extend로 커스텀 브라우저 및 요소 매처를 등록하고 이에 대한 TypeScript 타입을 추가합니다."
---

WebdriverIO는 웹 및 모바일 테스트 실행에 특화된 특별한 기능과 커스텀 매처를 제공하는 Jest 스타일의 [`expect`](https://webdriver.io/docs/api/expect-webdriverio) 어설션 라이브러리를 사용합니다. 매처 라이브러리의 규모가 크지만, 모든 가능한 상황에 맞을 수는 없습니다. 따라서 직접 정의한 커스텀 매처로 기존 매처를 확장할 수 있습니다.

:::warning

현재는 [`browser`](/docs/api/browser) 객체에 특화된 매처와 [element](/docs/api/element) 인스턴스에 특화된 매처를 정의하는 방식에 차이가 없지만, 이는 향후 변경될 수 있습니다. 이 개발에 대한 자세한 정보는 [`webdriverio/expect-webdriverio#1408`](https://github.com/webdriverio/expect-webdriverio/issues/1408)을 계속 확인하세요.

:::

:::info Jasmine

Jasmine 프레임워크에서는 테스트가 실행되기 전에 스펙 파일이나 `before` 훅에서 `expect.extend`를 호출하세요. 매처는 Jasmine 비동기 매처가 되므로 `await`를 사용해야 합니다. Jasmine 동기 매처와 같은 이름을 가진 매처는 WebdriverIO 매처와 마찬가지로 WebdriverIO 값에 대해서만 실행됩니다. 커스텀 비대칭 매처(`expect.myMatcher()`)는 사용할 수 없습니다. 동기 매처에는 `jasmine.addMatchers`를, 비동기 매처에는 `jasmine.addAsyncMatchers`를 사용할 수도 있습니다. [Jasmine 커스텀 매처 튜토리얼](https://jasmine.github.io/tutorials/custom_matchers)을 참조하세요.

:::

## 커스텀 브라우저 매처 {#custom-browser-matchers}

커스텀 브라우저 매처를 등록하려면 스펙 파일에서 직접 또는 `wdio.conf.js`의 `before` 훅 등에서 `expect` 객체의 `extend`를 호출하세요:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L3-L18
```

예제에서 보듯이 매처 함수는 첫 번째 매개변수로 기대 객체(예: browser 또는 element 객체)를, 두 번째 매개변수로 기대값을 받습니다. 그런 다음 매처를 다음과 같이 사용할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L50-L52
```

## 커스텀 요소 매처 {#custom-element-matchers}

요소 매처는 커스텀 브라우저 매처와 다르지 않습니다. 다음은 요소의 aria-label을 검증하는 커스텀 매처를 만드는 예제입니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L20-L38
```

이를 통해 다음과 같이 어설션을 호출할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L54-L57
```

## TypeScript 지원 {#typescript-support}

TypeScript를 사용하는 경우, 커스텀 매처의 타입 안전성을 보장하기 위해 한 단계가 더 필요합니다. 커스텀 매처로 `Matcher` 인터페이스를 확장하면 모든 타입 문제가 사라집니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L40-L47
```

커스텀 [비대칭 매처](https://jestjs.io/docs/expect#expectextendmatchers)를 만든 경우, 다음과 같이 `expect` 타입을 유사하게 확장할 수 있습니다:

```ts
declare global {
  namespace ExpectWebdriverIO {
    interface AsymmetricMatchers {
      myCustomMatcher(value: string): ExpectWebdriverIO.PartialMatcher<string>;
    }
  }
}
```