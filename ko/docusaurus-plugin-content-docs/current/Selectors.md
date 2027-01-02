---
id: selectors
title: 선택자
description: "CSS, 텍스트, XPath, 접근성 이름, ARIA 역할 및 기타 선택자 전략으로 요소를 찾고, 어떤 선택자가 가장 견고한지 알아보세요."
---

[WebDriver 프로토콜](https://w3c.github.io/webdriver/)은 요소를 쿼리하기 위한 여러 선택자 전략을 제공합니다. WebdriverIO는 요소 선택을 간단하게 유지하기 위해 이를 단순화합니다. 요소를 쿼리하는 명령이 `$`와 `$$`라고 불리지만, jQuery나 [Sizzle Selector Engine](https://github.com/jquery/sizzle)과는 아무런 관련이 없다는 점에 유의하세요.

사용할 수 있는 선택자는 매우 다양하지만, 올바른 요소를 견고하게 찾을 수 있는 방법을 제공하는 것은 그중 일부에 불과합니다. 예를 들어, 다음과 같은 버튼이 있다고 가정해 봅시다:

```html
<button
  id="main"
  class="btn btn-large"
  name="submission"
  role="button"
  data-testid="submit"
>
  Submit
</button>
```

다음 선택자들을 권장하는 경우와 권장하지 __않는__ 경우는 아래와 같습니다:

| 선택자 | 권장 여부 | 참고 |
| -------- | ----------- | ----- |
| `$('button')` | 🚨 절대 사용 금지 | 최악 - 너무 일반적이고 맥락이 없습니다. |
| `$('.btn.btn-large')` | 🚨 절대 사용 금지 | 나쁨. 스타일링에 결합되어 있습니다. 변경될 가능성이 매우 높습니다. |
| `$('#main')` | ⚠️ 제한적으로 사용 | 더 나음. 하지만 여전히 스타일링이나 JS 이벤트 리스너에 결합되어 있습니다. |
| `$(() => document.queryElement('button'))` | ⚠️ 제한적으로 사용 | 효과적인 쿼리지만 작성하기 복잡합니다. |
| `$('button[name="submission"]')` | ⚠️ 제한적으로 사용 | HTML 의미를 가진 `name` 속성에 결합되어 있습니다. |
| `$('button[data-testid="submit"]')` | ✅ 좋음 | 추가 속성이 필요하며, a11y와 연결되어 있지 않습니다. |
| `$('aria/Submit')` | ✅ 좋음 | 좋음. 사용자가 페이지와 상호작용하는 방식과 유사합니다. 번역이 업데이트될 때 테스트가 깨지지 않도록 번역 파일을 사용하는 것이 좋습니다. WebDriver BiDi 세션에서는 브라우저 접근성 트리를 사용합니다. Classic 세션에서는 XPath로 대체되며 큰 페이지에서는 느려질 수 있습니다. |
| `$('button=Submit')` | ✅ 항상 사용 | 최고. 사용자가 페이지와 상호작용하는 방식과 유사하며 빠릅니다. 번역이 업데이트될 때 테스트가 깨지지 않도록 번역 파일을 사용하는 것이 좋습니다. |

## 엄격 모드 {#strict-mode}

v10부터 [`$`](/docs/api/browser/$) 명령은 __엄격(strict)__ 합니다. 즉, 정확히 하나의 요소를 나타냅니다. 선택자가 둘 이상의 요소와 일치하면, 명령은 첫 번째 일치 항목을 조용히 선택하는 대신 `StrictSelectorError`를 발생시킵니다:

```js
// 페이지에 12개의 버튼이 있습니다
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
```

이는 [Playwright 로케이터](https://playwright.dev/docs/locators#strictness)와 동일한 동작입니다. Cypress는 다릅니다. Cypress의 쿼리는 여러 요소로 확인될 수 있으며, 기본적으로 여러 요소로 이루어진 대상을 거부하는 것은 [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn)과 같은 액션 명령입니다. 엄격 모드는 너무 광범위한 선택자를 드러내 줍니다. 그렇지 않으면 페이지가 커지는 순간 잘못된 요소와 조용히 상호작용하게 됩니다.

이 규칙은 [체인](#chain-selectors)의 모든 단계와 `$`가 허용하는 모든 선택자 유형에 적용됩니다 — 문자열 선택자(섀도우 DOM을 관통하는 선택자 포함), [JS 함수](#js-function), [모바일 선택자](#mobile-selectors) 및 [사용자 정의 전략](#custom-selector-strategies) 참조.

### 영향을 받지 않는 것 {#what-is-not-affected}

- `$$`는 계속해서 0개 또는 여러 개의 요소를 [`ElementArray`](/docs/api/browser/$$)로 반환합니다. 개수를 읽거나 `for...of`를 사용하기 전에 목록(또는 `.length`)을 await 하세요. `for await`는 목록에서 직접 동작합니다.
- 전용 헬퍼 명령인 `custom$`, `shadow$`, `react$`는 엄격하지 않습니다 — 이들의 `$$` 대응 명령과 마찬가지로 여전히 첫 번째 일치 항목을 반환합니다.
- 아무것도 일치하지 않는 선택자는 여전히 지연 확인되는(lazily-resolved) 요소를 반환하므로, [`waitForExist`](/docs/api/element/waitForExist)와 [자동 대기](/docs/autowait) 동작은 변경되지 않습니다.
- `$(await browser.getActiveElement())`처럼 요소 참조를 전달하는 경우 항상 단일 노드를 가리키므로 검사되지 않습니다.

:::info v10으로 마이그레이션

테스트 스위트에서 엄격 모드 위반을 점검하는 방법, 개별 쿼리를 좁히거나 제외하는 방법, 프로젝트 전체에서 엄격 모드를 비활성화하는 방법은 [v10 마이그레이션 가이드](/docs/v10-migration)를 참조하세요.

:::

## CSS 쿼리 선택자 {#css-query-selector}

별도로 지정하지 않으면 WebdriverIO는 [CSS 선택자](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors) 패턴을 사용하여 요소를 쿼리합니다. 예:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L7-L8
```

## 링크 텍스트 {#link-text}

특정 텍스트가 포함된 앵커 요소를 가져오려면, 등호(`=`)로 시작하는 텍스트로 쿼리하세요.

예를 들어:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L3
```

다음과 같이 호출하여 이 요소를 쿼리할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L16-L18
```

## 부분 링크 텍스트 {#partial-link-text}

표시되는 텍스트가 검색 값과 부분적으로 일치하는 앵커 요소를 찾으려면,
쿼리 문자열 앞에 `*=`를 사용하여 쿼리하세요(예: `*=driver`).

위 예제의 요소는 다음과 같이 호출하여 쿼리할 수도 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L24-L26
```

__참고:__ 하나의 선택자에 여러 선택자 전략을 섞어 사용할 수 없습니다. 같은 목표를 달성하려면 여러 요소 쿼리를 체인으로 연결하세요. 예:

```js
const elem = await $('header h1*=Welcome') // 동작하지 않습니다!!!
// 대신 이렇게 사용하세요
const elem = await $('header').$('*=driver')
```

## 특정 텍스트를 가진 요소 {#element-with-certain-text}

같은 기법을 요소에도 적용할 수 있습니다. 또한 쿼리 내에서 `.=` 또는 `.*=`를 사용하여 대소문자를 구분하지 않는 일치도 가능합니다.

예를 들어, 다음은 "Welcome to my Page"라는 텍스트를 가진 레벨 1 제목에 대한 쿼리입니다:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L2
```

다음과 같이 호출하여 이 요소를 쿼리할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L35C1-L38
```

또는 부분 텍스트 쿼리를 사용할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L44C9-L47
```

`id`와 `class` 이름에도 동일하게 동작합니다:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L4
```

다음과 같이 호출하여 이 요소를 쿼리할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L49-L67
```

__참고:__ 하나의 선택자에 여러 선택자 전략을 섞어 사용할 수 없습니다. 같은 목표를 달성하려면 여러 요소 쿼리를 체인으로 연결하세요. 예:

```js
const elem = await $('header h1*=Welcome') // 동작하지 않습니다!!!
// 대신 이렇게 사용하세요
const elem = await $('header').$('h1*=Welcome')
```

## 태그 이름 {#tag-name}

특정 태그 이름을 가진 요소를 쿼리하려면 `<tag>` 또는 `<tag />`를 사용하세요.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L5
```

다음과 같이 호출하여 이 요소를 쿼리할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L61-L62
```

## Name 속성 {#name-attribute}

특정 name 속성을 가진 요소를 쿼리하려면 `[name="some-name"]`과 같은 CSS 선택자를 사용하세요. 모바일 세션에서는 동일한 약식 표현이 Appium의 `name` 로케이터 전략으로 전송됩니다:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L68-L69
```

__참고:__ `name` 로케이터 전략은 Appium 로케이터입니다. 데스크톱 세션에서는 `[name="some-name"]`이 CSS 전략으로 유지됩니다.

## xPath {#xpath}

특정 [xPath](https://developer.mozilla.org/en-US/docs/Web/XPath)를 통해 요소를 쿼리하는 것도 가능합니다.

xPath 선택자는 `//body/div[6]/div[1]/span[1]`과 같은 형식을 가집니다.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/xpath.html
```

다음과 같이 호출하여 두 번째 단락을 쿼리할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L75-L76
```

xPath를 사용하여 DOM 트리를 위아래로 탐색할 수도 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L78-L79
```

## 접근성 이름 선택자 {#accessibility-name-selector}

접근 가능한 이름(accessible name)으로 요소를 쿼리합니다. 접근 가능한 이름은 해당 요소가 포커스를 받을 때 스크린 리더가 읽어주는 내용입니다. 접근 가능한 이름의 값은 시각적 콘텐츠일 수도 있고 숨겨진 대체 텍스트일 수도 있습니다.

[WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) 세션(Chrome, Edge, Firefox 및 기타 BiDi를 지원하는 브라우저)에서 WebdriverIO는 먼저 접근성 로케이터와 함께 [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes)를 사용합니다. 이는 브라우저 접근성 트리를 직접 쿼리하며 일반적으로 XPath 근사 방식보다 훨씬 빠릅니다. 접근성 로케이터가 아무것도 찾지 못하면, WebdriverIO는 기존 `aria/` 쿼리가 계속 일치하도록 Classic XPath 휴리스틱으로 대체합니다.

:::info

이 선택자에 대한 자세한 내용은 [릴리스 블로그 포스트](/blog/2022/09/05/accessibility-selector)에서 확인할 수 있습니다.

:::

### `aria-label`로 가져오기 {#fetch-by-aria-label}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L1
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L86-L87
```

### `aria-labelledby`로 가져오기 {#fetch-by-aria-labelledby}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L2-L3
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L93-L94
```

### 콘텐츠로 가져오기 {#fetch-by-content}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L4
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L100-L101
```

### title로 가져오기 {#fetch-by-title}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L5
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L107-L108
```

### `alt` 속성으로 가져오기 {#fetch-by-alt-property}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L114-L115
```

## 역할 선택자 {#role-selector}

스크린 리더가 설명하는 방식("*Add to cart* 버튼")처럼 ARIA 역할과 접근 가능한 이름으로 요소를 쿼리합니다. 역할과 이름의 조합은 클래스 이름, 테스트 id 또는 DOM 구조가 변경되어도 계속 일치합니다.

```js
await $('role/button[name="Add to cart"]').click()
await expect($('role/heading[name="Order summary"]')).toBeDisplayed()

// 역할만 지정
const rows = await $$('role/row')

// 부모 요소 범위로 제한
const dialog = $('role/dialog[name="Checkout"]')
await dialog.$('role/button[name="Pay now"]').click()
```

구문은 `role/<role>` 또는 `role/<role>[name="<accessible name>"]`입니다. 작은따옴표도 사용할 수 있으며, 이름 안의 따옴표는 백슬래시로 이스케이프합니다: `role/button[name="Say \"hi\""]`.

- 이름은 전체 접근 가능한 이름과 일치해야 합니다.
- 역할은 ARIA 역할이어야 합니다. 오타가 있으면 가장 가까운 유효한 역할과 함께 실패합니다. 예: `"buton" is not an ARIA role. Did you mean "button"?`.
- `img`와 ARIA 1.3 이름인 `image`는 같은 역할입니다.
- 이 선택자는 다른 모든 선택자와 마찬가지로 `$`의 [엄격 모드](#strict-mode)를 따릅니다.

[WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) 세션에서 WebdriverIO는 역할과 이름을 [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes)에 전달합니다. 브라우저는 보조 기술이 페이지를 보는 것과 같은 방식으로 둘 다 직접 계산합니다. 열린 섀도우 루트 내부와 프레임 내부(다른 출처의 프레임 포함)의 요소도 찾을 수 있습니다. 브라우저가 요소를 찾지 못하면 휴리스틱으로의 대체는 없습니다. 역할은 브라우저가 결정한다는 점에 유의하세요. 예를 들어, 헤더나 캡션이 없는 `<table>`은 레이아웃 테이블일 수 있으며, 이 경우 그 행에는 `row` 역할이 없습니다.

WebDriver Classic 세션에서, 그리고 브라우저가 역할 로케이터를 지원하지 않는 경우, WebdriverIO는 Testing Library가 사용하는 구현인 [`dom-accessibility-api`](https://github.com/eps1lon/dom-accessibility-api)를 사용해 페이지에서 역할과 접근 가능한 이름을 계산합니다. 레이블이 없는 텍스트 필드는 브라우저와 마찬가지로 `placeholder`로 이름이 지정됩니다. 역할 선택자는 네이티브 모바일 앱 컨텍스트에서는 사용할 수 없습니다. 그곳에서는 [accessibility id](#accessibility-id)를 사용하세요.

## ARIA - Role 속성 {#aria---role-attribute}

[ARIA 역할](https://www.w3.org/TR/html-aria/#docconformance)을 기반으로 요소를 쿼리하려면, 선택자 매개변수로 `[role=button]`처럼 요소의 역할을 직접 지정할 수 있습니다. 이 선택자는 요소 이름과 속성으로부터 역할을 근사합니다. 브라우저가 계산한 역할을 사용하고 접근 가능한 이름도 일치시킬 수 있는 [역할 선택자](#role-selector)를 사용하는 것이 좋습니다:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L13
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L131-L132
```

## ID 속성 {#id-attribute}

로케이터 전략 "id"는 WebDriver 프로토콜에서 지원되지 않으므로, ID를 사용해 요소를 찾으려면 CSS 또는 xPath 선택자 전략을 대신 사용해야 합니다.

그러나 일부 드라이버(예: [Appium You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies))는 여전히 이 선택자를 [지원](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)할 수 있습니다.

현재 지원되는 ID 선택자 구문은 다음과 같습니다:

```js
//css 로케이터
const button = await $('#someid')
//xpath 로케이터
const button = await $('//*[@id="someid"]')
//id 전략
// 참고: 로케이터 전략 "ID"를 지원하는 Appium 또는 유사한 프레임워크에서만 동작합니다
const button = await $('id=resource-id/iosname')
```

## JS 함수 {#js-function}

웹 네이티브 API를 사용하여 요소를 가져오기 위해 JavaScript 함수를 사용할 수도 있습니다. 물론 이는 웹 컨텍스트(예: `browser` 또는 모바일의 웹 컨텍스트) 내에서만 가능합니다.

다음과 같은 HTML 구조가 있다고 가정합니다:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/js.html
```

다음과 같이 `#elem`의 형제 요소를 쿼리할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L139-L143
```

## 딥 선택자 {#deep-selectors}

:::warning

WebdriverIO `v9`부터는 WebdriverIO가 자동으로 섀도우 DOM을 관통하므로 이 특수 선택자가 필요하지 않습니다. 앞에 붙은 `>>>`를 제거하여 이 선택자에서 마이그레이션하는 것을 권장합니다.

:::

WebDriver BiDi 세션에서 `$`와 `$$`는 모든 열린 섀도우 루트를 탐색합니다. 여기에는 `attachShadow()`로 생성된 루트와, 페이지나 `setHTMLUnsafe()`가 문서에 추가한 선언적 섀도우 루트(`<template shadowrootmode="open">`)가 포함됩니다. 닫힌 선언적 섀도우 루트나, 아직 문서에 없는 요소에 `setHTMLUnsafe()`가 생성한 선언적 섀도우 루트는 탐색하지 않습니다. 이러한 경우에는 호스트 요소에서 [`shadow$`](https://webdriver.io/docs/api/element/shadow$)를 사용하세요.

많은 프런트엔드 애플리케이션은 [섀도우 DOM](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_shadow_DOM)을 가진 요소에 크게 의존합니다. 우회 방법 없이는 섀도우 DOM 내의 요소를 쿼리하는 것이 기술적으로 불가능합니다. [`shadow$`](https://webdriver.io/docs/api/element/shadow$)와 [`shadow$$`](https://webdriver.io/docs/api/element/shadow$$)가 그러한 우회 방법이었지만 [한계](https://github.com/Georgegriff/query-selector-shadow-dom#how-is-this-different-to-shadow)가 있었습니다. 딥 선택자를 사용하면 이제 일반적인 쿼리 명령으로 모든 섀도우 DOM 내의 요소를 쿼리할 수 있습니다.

다음과 같은 구조를 가진 애플리케이션이 있다고 가정합니다:

![Chrome Example](https://github.com/Georgegriff/query-selector-shadow-dom/raw/main/Chrome-example.png "Chrome Example")

이 선택자를 사용하면 다른 섀도우 DOM 안에 중첩된 `<button />` 요소를 쿼리할 수 있습니다. 예:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L147-L149
```

## 모바일 선택자 {#mobile-selectors}

하이브리드 모바일 테스트의 경우, 명령을 실행하기 전에 자동화 서버가 올바른 *컨텍스트*에 있는 것이 중요합니다. 제스처를 자동화하려면 드라이버가 이상적으로 네이티브 컨텍스트로 설정되어야 합니다. 하지만 DOM에서 요소를 선택하려면 드라이버가 플랫폼의 웹뷰 컨텍스트로 설정되어야 합니다. *그런 다음에야* 위에서 언급한 메서드를 사용할 수 있습니다.

네이티브 모바일 테스트의 경우, 모바일 전략을 사용하고 기본 장치 자동화 기술을 직접 사용해야 하므로 컨텍스트 간 전환이 없습니다. 이는 테스트에서 요소를 찾는 데 세밀한 제어가 필요할 때 특히 유용합니다.

### Android UiAutomator {#android-uiautomator}

Android의 UI Automator 프레임워크는 요소를 찾는 여러 방법을 제공합니다. [UI Automator API](https://developer.android.com/tools/testing-support-library/index.html#uia-apis), 특히 [UiSelector 클래스](https://developer.android.com/reference/androidx/test/uiautomator/UiSelector)를 사용하여 요소를 찾을 수 있습니다. Appium에서는 Java 코드를 문자열로 서버에 전송하고, 서버는 이를 애플리케이션 환경에서 실행하여 요소(들)를 반환합니다.

```js
const selector = 'new UiSelector().text("Cancel").className("android.widget.Button")'
const button = await $(`android=${selector}`)
await button.click()
```

### Android DataMatcher 및 ViewMatcher (Espresso 전용) {#android-datamatcher-and-viewmatcher-espresso-only}

Android의 DataMatcher 전략은 [Data Matcher](https://developer.android.com/reference/android/support/test/espresso/DataInteraction)로 요소를 찾는 방법을 제공합니다.

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"]
})
await menuItem.click()
```

[View Matcher](https://developer.android.com/reference/android/support/test/espresso/ViewInteraction)도 비슷합니다.

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"],
  "class": "androidx.test.espresso.matcher.ViewMatchers"
})
await menuItem.click()
```

### Android View Tag (Espresso 전용) {#android-view-tag-espresso-only}

view tag 전략은 [태그](https://developer.android.com/reference/android/support/test/espresso/matcher/ViewMatchers.html#withTagValue%28org.hamcrest.Matcher%3Cjava.lang.Object%3E%29)로 요소를 찾는 편리한 방법을 제공합니다.

```js
const elem = await $('-android viewtag:tag_identifier')
await elem.click()
```

### iOS UIAutomation {#ios-uiautomation}

iOS 애플리케이션을 자동화할 때, Apple의 [UI Automation 프레임워크](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html)를 사용하여 요소를 찾을 수 있습니다.

이 JavaScript [API](https://developer.apple.com/library/ios/documentation/DeveloperTools/Reference/UIAutomationRef/index.html#//apple_ref/doc/uid/TP40009771)에는 뷰와 그 위의 모든 것에 접근하는 메서드가 있습니다.

```js
const selector = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
const button = await $(`ios=${selector}`)
await button.click()
```

Appium의 iOS UI Automation 내에서 predicate 검색을 사용하여 요소 선택을 더욱 세밀하게 할 수도 있습니다. 자세한 내용은 [여기](https://github.com/appium/appium/blob/master/docs/en/writing-running-appium/ios/ios-predicate.md)를 참조하세요.

### iOS XCUITest predicate 문자열 및 class chain {#ios-xcuitest-predicate-strings-and-class-chains}

iOS 10 이상(`XCUITest` 드라이버 사용)에서는 [predicate 문자열](https://github.com/facebook/WebDriverAgent/wiki/Predicate-Queries-Construction-Rules)을 사용할 수 있습니다:

```js
const selector = `type == 'XCUIElementTypeSwitch' && name CONTAINS 'Allow'`
const switch = await $(`-ios predicate string:${selector}`)
await switch.click()
```

그리고 [class chain](https://github.com/facebook/WebDriverAgent/wiki/Class-Chain-Queries-Construction-Rules)도 사용할 수 있습니다:

```js
const selector = '**/XCUIElementTypeCell[`name BEGINSWITH "D"`]/**/XCUIElementTypeButton'
const button = await $(`-ios class chain:${selector}`)
await button.click()
```

### Android UiAutomator2 predicate 문자열 및 class chain {#android-uiautomator2-predicate-strings-and-class-chains}

`appium-uiautomator2-driver` 10.2.0 이상에서는 `-android predicate string` 로케이터 전략을 사용할 수 있습니다:

```js
const selector = "enabled == true AND text CONTAINS 'OK'"
const button = await $(`-android predicate string:${selector}`)
await button.click()
```

그리고 `appium-uiautomator2-driver` 10.1.0 이상에서는 `-android class chain` 로케이터 전략을 사용할 수 있습니다:

```js
const selector = "**/android.widget.Button[`text == 'OK'`]"
const button = await $(`-android class chain:${selector}`)
await button.click()
```

### Accessibility ID {#accessibility-id}

`accessibility id` 로케이터 전략은 UI 요소의 고유 식별자를 읽도록 설계되었습니다. 이는 현지화나 텍스트를 변경할 수 있는 다른 과정에서도 변경되지 않는다는 장점이 있습니다. 또한 기능적으로 동일한 요소들이 같은 accessibility id를 가진다면 크로스 플랫폼 테스트를 만드는 데 도움이 될 수 있습니다.

- iOS의 경우 이는 Apple이 [여기](https://developer.apple.com/library/prerelease/ios/documentation/UIKit/Reference/UIAccessibilityIdentification_Protocol/index.html)에 설명한 `accessibility identifier`입니다.
- Android의 경우 `accessibility id`는 [여기](https://developer.android.com/training/accessibility/accessible-app.html)에 설명된 대로 요소의 `content-description`에 매핑됩니다.

두 플랫폼 모두에서 `accessibility id`로 요소(또는 여러 요소)를 가져오는 것이 일반적으로 가장 좋은 방법입니다. 또한 더 이상 사용되지 않는 `name` 전략보다 선호되는 방법입니다.

```js
const elem = await $('~my_accessibility_identifier')
await elem.click()
```

### Class Name {#class-name}

`class name` 전략은 현재 뷰의 UI 요소를 나타내는 `string`입니다.

- iOS의 경우 [UIAutomation 클래스](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html)의 전체 이름이며, 텍스트 필드의 경우 `UIATextField`처럼 `UIA-`로 시작합니다. 전체 참조는 [여기](https://developer.apple.com/library/ios/navigation/#section=Frameworks&topic=UIAutomation)에서 확인할 수 있습니다.
- Android의 경우 [UI Automator](https://developer.android.com/tools/testing-support-library/index.html#UIAutomator) [클래스](https://developer.android.com/reference/android/widget/package-summary.html)의 정규화된 전체 이름이며, 텍스트 필드의 경우 `android.widget.EditText`와 같습니다. 전체 참조는 [여기](https://developer.android.com/reference/android/widget/package-summary.html)에서 확인할 수 있습니다.
- Youi.tv의 경우 Youi.tv 클래스의 전체 이름이며, 푸시 버튼 요소의 경우 `CYIPushButtonView`처럼 `CYI-`로 시작합니다. 전체 참조는 [You.i Engine Driver의 GitHub 페이지](https://github.com/YOU-i-Labs/appium-youiengine-driver)에서 확인할 수 있습니다.

```js
// iOS 예제
await $('UIATextField').click()
// Android 예제
await $('android.widget.DatePicker').click()
// Youi.tv 예제
await $('CYIPushButtonView').click()
```

## 체인 선택자 {#chain-selectors}

쿼리를 더 구체적으로 하고 싶다면, 올바른 요소를 찾을 때까지 선택자를 체인으로 연결할 수 있습니다.
실제 명령 전에 `element`를 호출하면, WebdriverIO는 해당 요소에서부터 쿼리를 시작합니다.

예를 들어, 다음과 같은 DOM 구조가 있다고 가정합니다:

```html
<div class="row">
  <div class="entry">
    <label>Product A</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product B</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product C</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
</div>
```

그리고 제품 B를 장바구니에 추가하고 싶다면, CSS 선택자만으로는 그렇게 하기 어려울 것입니다.

선택자 체이닝을 사용하면 훨씬 쉬워집니다. 원하는 요소를 단계별로 좁혀 나가기만 하면 됩니다:

```js
await $('.row .entry:nth-child(2)').$('button*=Add').click()
```

### Appium 이미지 선택자 {#appium-image-selector}

`-image` 로케이터 전략을 사용하면, 접근하려는 요소를 나타내는 이미지 파일을 Appium에 전송할 수 있습니다.

지원되는 파일 형식 `jpg,png,gif,bmp,svg`

전체 참조는 [여기](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md)에서 확인할 수 있습니다.

```js
const elem = await $('./file/path/of/image/test.jpg')
await elem.click()
```

**참고**: Appium이 이 선택자로 동작하는 방식은 내부적으로 (앱) 스크린샷을 찍고 제공된 이미지 선택자를 사용하여
해당 (앱) 스크린샷에서 요소를 찾을 수 있는지 확인하는 것입니다.

Appium이 촬영한 (앱) 스크린샷을 (앱) 화면의 CSS 크기에 맞추기 위해 크기를 조정할 수 있다는 점에 유의하세요(이는 iPhone뿐만 아니라
DPR이 1보다 큰 Retina 디스플레이를 가진 Mac에서도 발생합니다). 이로 인해 제공된 이미지 선택자가 원본 스크린샷에서 촬영되었을 수 있기 때문에
일치 항목을 찾지 못하게 됩니다.
이 문제는 Appium Server 설정을 업데이트하여 해결할 수 있습니다. 설정에 대해서는 [Appium 문서](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md#related-settings)를,
자세한 설명은 [이 댓글](https://github.com/webdriverio/webdriverio/issues/6097#issuecomment-726675579)을 참조하세요.

## React 선택자 {#react-selectors}

WebdriverIO는 컴포넌트 이름을 기반으로 React 컴포넌트를 선택하는 방법을 제공합니다. 이를 위해 `react$`와 `react$$` 두 가지 명령 중에서 선택할 수 있습니다.

이 명령들을 사용하면 [React VirtualDOM](https://reactjs.org/docs/faq-internals.html)에서 컴포넌트를 선택하고, (사용하는 함수에 따라) 단일 WebdriverIO Element 또는 요소 배열을 반환받을 수 있습니다.

**참고**: `react$`와 `react$$` 명령은 기능적으로 유사하지만, `react$$`는 일치하는 *모든* 인스턴스를 WebdriverIO 요소 배열로 반환하고, `react$`는 처음 찾은 인스턴스를 반환합니다.

이 명령들은 `createRoot` 또는 `ReactDOM.render`로 시작하는 앱에서 React 16부터 19까지 동작합니다. 현재 렌더의 컴포넌트를 읽으므로, 상태 변경으로 추가된 컴포넌트도 찾습니다. React가 아직 페이지의 루트를 렌더링하지 않았다면, 최대 5초 동안 기다립니다.

#### 기본 예제 {#basic-example}

```jsx
// index.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'

function MyComponent() {
    return (
        <div>
            MyComponent
        </div>
    )
}

function App() {
    return (<MyComponent />)
}

createRoot(document.querySelector('#root')).render(<App />)
```

위 코드에는 애플리케이션 내부에 간단한 `MyComponent` 인스턴스가 있으며, React는 이를 `id="root"`를 가진 HTML 요소 안에 렌더링하고 있습니다.

`browser.react$` 명령을 사용하면 `MyComponent`의 인스턴스를 선택할 수 있습니다:

```js
const myCmp = await browser.react$('MyComponent')
```

이제 WebdriverIO 요소가 `myCmp` 변수에 저장되었으므로, 이에 대해 요소 명령을 실행할 수 있습니다.

#### 컴포넌트 필터링 {#filtering-components}

컴포넌트의 props 및/또는 state로 선택을 필터링할 수 있습니다. 이를 위해 명령의 두 번째 인수에 `props` 및/또는 `state`를 전달하세요.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent(props) {
    return (
        <div>
            Hello { props.name || 'World' }!
        </div>
    )
}

function App() {
    return (
        <div>
            <MyComponent name="WebdriverIO" />
            <MyComponent />
        </div>
    )
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

prop `name`이 `WebdriverIO`인 `MyComponent` 인스턴스를 선택하려면, 다음과 같이 명령을 실행할 수 있습니다:

```js
const myCmp = await browser.react$('MyComponent', {
    props: { name: 'WebdriverIO' }
})
```

state로 선택을 필터링하려면, `browser` 명령은 다음과 같습니다:

```js
const myCmp = await browser.react$('MyComponent', {
    state: { myState: 'some value' }
})
```

필터는 컴포넌트도 가지고 있는 각 키가 일치할 때 일치합니다. 컴포넌트에 없는 키는 무시됩니다. 중첩된 객체도 같은 방식으로 일치하며, 배열은 컴포넌트의 배열과 공통된 값이 하나라도 있으면 일치합니다. `null`, `false`, `0`은 같은 값과 일치합니다. hooks를 사용하는 함수 컴포넌트의 경우, state는 첫 번째 hook(`useState` 또는 `useReducer`)의 state입니다. 첫 번째 hook이 다른 hook(예: `useRef`)이라면 state 필터는 일치하지 않습니다. `props`와 `state`를 모두 지정하면, 컴포넌트는 둘 다 일치해야 합니다.

#### 선택자 규칙 {#selector-rules}

- `*`는 하나 이상의 문자와 일치합니다: `browser.react$$('My*')`는 `MyComponent`와 `MyOtherComponent`를 찾습니다.
- 공백으로 구분된 이름은 다른 컴포넌트 안의 컴포넌트를 찾습니다: `browser.react$$('List Item')`은 `List` 안의 각 `Item`을 찾습니다.
- 컴포넌트의 이름은 `displayName`이며, 없으면 함수 또는 클래스의 이름입니다. `React.memo`의 컴포넌트는 함수의 이름을 가집니다(React 17의 개발 빌드는 memo 객체의 `displayName`도 부여합니다). `React.forwardRef`의 컴포넌트는 `displayName`이 없으면 이름이 없습니다.
- `withRouter(MyComponent)`와 같은 이름을 가진 고차 컴포넌트의 경우, 괄호 안의 이름인 `MyComponent`가 사용됩니다.
- 요소 범위가 없으면, 명령은 페이지의 모든 React 루트를 문서 순서대로 검색하며, 다른 루트 안의 루트와 열린 섀도우 루트 안의 루트도 포함합니다. `react$`는 첫 번째 일치 항목을 반환합니다. 하나의 루트만 검색하려면, 해당 루트의 컨테이너나 그 루트의 요소에서 명령을 호출하세요: `$('#other-root').react$$('MyComponent')`.
- 결과는 루트별로 차례로 나옵니다. 하나의 루트 안에서는 문서 순서가 아니라 컴포넌트 트리의 순서대로, 레벨별로 나옵니다. `react$$`는 각 DOM 노드를 한 번씩만 반환합니다.
- 프레임 안의 앱의 경우, 프레임의 브라우징 컨텍스트나 프레임의 요소에서 명령을 호출하세요: `(await page.frame({ selector: 'iframe' })).react$$('MyComponent')`.

알려진 제한 사항:

- 텍스트만 렌더링하는 컴포넌트는 텍스트 노드를 반환합니다. WebDriver Classic에서는 텍스트 노드를 반환할 수 없으며, 명령은 `javascript error: circular reference`와 함께 실패합니다.
- React가 서버 렌더링된 페이지의 `Suspense` 경계를 하이드레이션하는 동안에는, 그 안의 컴포넌트가 아직 존재하지 않습니다. 페이지의 하이드레이션이 완료될 때까지 기다리세요.

#### `React.Fragment` 다루기 {#dealing-with-reactfragment}

`react$` 명령을 사용하여 React [프래그먼트](https://reactjs.org/docs/fragments.html)를 선택할 때, WebdriverIO는 해당 컴포넌트의 첫 번째 자식을 컴포넌트의 노드로 반환합니다. `react$$`를 사용하면, 선택자와 일치하는 프래그먼트 내부의 모든 HTML 노드를 포함하는 배열을 받게 됩니다.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent() {
    return (
        <React.Fragment>
            <div>
                MyComponent
            </div>
            <div>
                MyComponent
            </div>
        </React.Fragment>
    )
}

function App() {
    return (<MyComponent />)
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

위 예제에서 명령은 다음과 같이 동작합니다:

```js
await browser.react$('MyComponent') // 첫 번째 <div />에 대한 WebdriverIO Element를 반환합니다
await browser.react$$('MyComponent') // 배열 [<div />, <div />]에 대한 WebdriverIO Elements를 반환합니다
```

**참고:** `MyComponent`의 인스턴스가 여러 개 있고 `react$$`를 사용하여 이러한 프래그먼트 컴포넌트를 선택하면, 모든 노드로 이루어진 1차원 배열을 반환받게 됩니다. 즉, `<MyComponent />` 인스턴스가 3개 있다면, 6개의 WebdriverIO 요소가 담긴 배열을 반환받게 됩니다.

## 사용자 정의 선택자 전략 {#custom-selector-strategies}


앱에서 요소를 가져오는 특정한 방법이 필요하다면, `custom$`와 `custom$$`에서 사용할 수 있는 사용자 정의 선택자 전략을 직접 정의할 수 있습니다. 이를 위해 테스트 시작 시, 예를 들어 `before` 훅에서 전략을 한 번 등록하세요:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L3-L10
```

다음과 같은 HTML 스니펫이 있다고 가정합니다:

```html reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/example.html#L8-L12
```

그런 다음 다음과 같이 호출하여 사용하세요:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L16-L19
```

**참고:** 이는 [`execute`](/docs/api/browser/execute) 명령을 실행할 수 있는 웹 환경에서만 동작합니다.