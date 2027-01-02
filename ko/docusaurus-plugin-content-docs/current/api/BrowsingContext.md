---
id: browsingContext
title: BrowsingContext 객체
description: 탭, 창 또는 프레임을 객체로 보유하고, 세션을 전환하지 않고 그 안에서 직접 명령을 실행합니다.
---

브라우징 컨텍스트는 객체로 보유하는 탭, 창 또는 프레임입니다. 브라우징 컨텍스트에서 호출한 명령은 해당 탭이나 프레임에서 실행되며, 세션과 다른 모든 컨텍스트는 그대로 유지됩니다. v10부터 WebdriverIO는 WebDriver BiDi 세션에서 이 방식으로 탭, 창, 프레임을 다루며, 이 방식이 해당 세션에서 `switchWindow()`와 `switchFrame()`을 대체합니다.

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## 브라우징 컨텍스트 가져오기 {#get-a-browsing-context}

| 호출 | 반환값 |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | 세션의 첫 번째 최상위 컨텍스트를 탐색한 후 반환합니다. `browser.url()`은 항상 이 컨텍스트를 탐색합니다. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | 페이지 로드가 완료된 새 탭(`type: 'tab'`) 또는 창. 세션은 이 컨텍스트로 전환되지 않습니다. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | 열려 있는 모든 최상위 컨텍스트(프레임이 아닌 탭과 창). 예를 들어 페이지가 직접 연 탭도 포함됩니다. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | 컨텍스트의 프레임. 교차 출처(cross-origin) 프레임과 중첩된 프레임도 포함됩니다. |

객체를 보유하고 그 객체에서 명령을 호출하세요. 전환할 "현재" 탭이나 프레임이 없으므로 컨텍스트를 병렬로 사용할 수도 있습니다:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## WebDriver BiDi 세션과 Classic 세션 {#webdriver-bidi-and-classic-sessions}

브라우징 컨텍스트에는 WebDriver BiDi 세션이 필요하며, v10부터 Chrome, Edge, Firefox에서는 이것이 기본값입니다. WebDriver Classic 세션(예: Appium 또는 Safari)에서는 세션의 현재 컨텍스트만 존재합니다. 이 경우:

- `browser.url()`은 브라우저를 대신하는 객체를 반환합니다. `$`, `execute`, `getTitle` 같은 명령은 브라우저에서 실행되고, `url`, `isFrame`, `parent`는 현재 페이지를 나타내며, `contextId`는 `undefined`입니다.
- `frame()`, `navigate()`, `activate()`는 거부(reject)되며 대신 사용할 Classic 명령을 알려줍니다: [`browser.switchFrame()`](/docs/api/browser/switchFrame), [`browser.url()`](/docs/api/browser/url) 또는 [`browser.switchWindow()`](/docs/api/browser/switchWindow).

동일한 코드가 두 종류의 세션 모두에서 실행되는 경우 `browser.isBidi`를 확인하세요.

## 속성 {#properties}

| 이름 | 타입 | 세부 정보 |
| ---- | ---- | ------- |
| `contextId` | `String` | WebDriver BiDi 브라우징 컨텍스트 id. Classic 세션에서는 `undefined`입니다. |
| `url` | `String` | `browser.url()`, `navigate()` 또는 `newWindow()`로 컨텍스트가 마지막으로 탐색한 URL. 페이지가 자체적으로 수행한 탐색(링크, `location`, `history.pushState`)은 [`getUrl()`](/docs/api/browsingContext/getUrl)을 호출한 후에만 반영됩니다. |
| `isFrame` | `Boolean` | 프레임이면 `true`, 탭이나 창이면 `false`입니다. |
| `parent` | `BrowsingContext \| undefined` | 프레임의 경우 `frame()`을 호출한 컨텍스트(더 깊이 중첩된 프레임의 경우 그 사이에 있는 프레임). 탭이나 창에서는 `undefined`입니다. |
| `browser` | `Browser` | 세션의 [browser 객체](/docs/api/browser). |
| `request` | `Request \| undefined` | `browser.url()` 또는 `navigate()`를 통한 마지막 탐색의 로드 정보: URL, 헤더, 응답, 리디렉션 및 페이지가 보낸 요청. |
| `sessionId` | `String` | 세션 id. `browser.sessionId`와 동일합니다. |
| `capabilities` | `Object` | 세션 capabilities. `browser.capabilities`와 동일합니다. |
| `options` | `Object` | WebdriverIO 옵션. `browser.options`와 동일합니다. |
| `isBidi` | `Boolean` | 세션이 WebDriver BiDi를 사용하는지 여부. |
| `isMobile` | `Boolean` | 세션이 모바일 기기를 자동화하는지 여부. |

## 메서드 {#methods}

### 브라우징 컨텍스트의 명령 {#commands-of-a-browsing-context}

이 명령들은 호출된 컨텍스트에서 동작합니다. 각 명령에는 별도의 레퍼런스 페이지가 있습니다.

| 명령 | 세부 정보 |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | 이 컨텍스트의 프레임을 독립된 브라우징 컨텍스트로 가져옵니다. |
| [`navigate`](/docs/api/browsingContext/navigate) | `browser.url()`과 동일한 옵션으로 이 컨텍스트를 탐색합니다. |
| [`refresh`](/docs/api/browsingContext/refresh) | 이 컨텍스트를 새로 고칩니다. 프레임은 자신의 문서만 새로 고칩니다. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | 이 탭이나 창의 기록(history)을 이동합니다. |
| [`activate`](/docs/api/browsingContext/activate) | 이 탭이나 창을 앞으로 가져옵니다. |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | 이 탭이나 창을 닫습니다. |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | 이 컨텍스트에 표시된 문서의 제목이나 URL을 읽습니다. |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | 이 컨텍스트에 열려 있는 사용자 프롬프트에 응답하거나 내용을 읽습니다. |

### 컨텍스트에서 실행되는 브라우저 명령 {#browser-commands-that-run-in-a-context}

이 명령들은 같은 이름의 [브라우저 명령](/docs/api/browser)으로, 세션의 첫 번째 컨텍스트 대신 이 컨텍스트에 적용됩니다. 동일한 인수를 받습니다.

| 명령 | 브라우징 컨텍스트에서의 동작 |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | 이 컨텍스트의 문서에서 요소를 찾습니다. |
| [`execute`](/docs/api/browser/execute) | 이 컨텍스트의 문서에서 스크립트를 실행합니다. |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | 이 컨텍스트가 백그라운드 탭인 경우에도 입력을 보냅니다. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | 이 컨텍스트를 캡처합니다. |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | 이 컨텍스트의 스토리지 파티션에 있는 쿠키를 읽고 변경합니다. |
| [`setViewport`](/docs/api/browser/setViewport) | 이 탭이나 창의 뷰포트 크기를 조정합니다. |
| [`addInitScript`](/docs/api/browser/addInitScript) | 이 탭이나 창에서만 페이지 스크립트보다 먼저 스크립트를 실행합니다. |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | 이 탭이나 창의 요청만 모킹합니다. 모의 객체는 해당 탭이 닫히면 종료됩니다. `mockClearAll`과 `mockRestoreAll`은 이 탭의 모의 객체에만 영향을 줍니다. |
| [`emulate`](/docs/api/browser/emulate) | 이 탭이나 창에서만 지리적 위치나 시계 같은 기기 속성을 에뮬레이션합니다. |
| [`restore`](/docs/api/browser/restore) | 에뮬레이션을 복원합니다. `browser.restore()`와 동일합니다. |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | 브라우저에서와 동일합니다. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // `tab`의 요청은 모킹된 응답을 받고, `page`의 요청은 서버에 도달합니다
})
```

`browser.mock()`으로 만든 세션 전체 모의 객체가 같은 URL을 가지는 경우, 해당 탭에서는 탭의 모의 객체가 응답하고 다른 모든 탭에서는 세션 전체 모의 객체가 응답합니다. 이는 생성 순서와 관계없이 동일합니다. 요청을 기록만 하거나 `once` 호출(`respondOnce`)을 모두 소진한 탭의 모의 객체는 세션 전체 모의 객체를 막지 않습니다.

탭의 모의 객체는 예를 들어 `statusCode` 필터를 사용해 응답을 기다릴 수 있습니다. Chrome에서는 응답이 해당 필터와 일치하지 않으면 세션 전체 모의 객체가 응답합니다. Firefox에서는 응답을 기다리는 모의 객체가 요청이 전송된 후에는 본문을 보낼 수 없습니다. 이 경우 먼저 응답하는 세션 전체 모의 객체에 양보하며, WebdriverIO는 해당 모의 객체에 대해 경고를 한 번 기록합니다. [어떤 모의 객체가 요청에 응답하는지](/docs/api/mock#which-mock-answers-a-request)를 참조하세요.

### 최상위 전용 {#top-level-only}

프레임은 탭의 기록, 뷰포트, 네트워크, 에뮬레이션을 공유하므로 다음 명령들은 프레임에서 `` `<command>` is only available on a top-level browsing context `` 오류와 함께 거부됩니다. 탭에서 호출하세요: `parent`가 `undefined`가 될 때까지 `frame.parent`를 따라가거나, `frame()`을 호출했던 컨텍스트를 사용하세요.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### 브라우징 컨텍스트에서 사용할 수 없는 명령 {#not-available-on-a-browsing-context}

`deleteSession`, `newWindow`, `browsingContexts` 같은 세션 명령은 [browser 객체](/docs/api/browser)에만 있습니다. 사용자 정의 명령도 마찬가지입니다: [`addCommand`](/docs/customcommands)와 `overwriteCommand`는 컨텍스트에서 거부되므로 `browser`에 등록하세요.

### 이벤트 {#events}

`on`, `once`, `off`, `emit`, `removeListener`, `removeAllListeners`는 브라우저에 리스너를 등록하므로, 이벤트는 세션 전체의 이벤트입니다. 예를 들어 [`dialog`](/docs/api/dialog) 이벤트는 모든 탭이나 프레임의 프롬프트에 대해 발생합니다.

## 브라우징 컨텍스트의 요소 {#elements-of-a-browsing-context}

컨텍스트를 통해 가져온 요소는 해당 컨텍스트에 속합니다. `click`, `setValue`, `getText` 같은 요소 명령은 해당 컨텍스트가 백그라운드 탭이나 프레임인 경우에도 그 컨텍스트의 문서에서 실행됩니다. 이 명령들은 드라이버와 마찬가지로 WebDriver 사양을 따르므로, 앞에 표시된 페이지의 요소와 동일한 결과와 동일한 오류(예: `element click intercepted`)를 반환합니다. `getComputedRole`과 `getComputedLabel`은 세션의 첫 번째 컨텍스트가 아닌 다른 컨텍스트의 요소에 대해서는 거부됩니다.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // 출력: "BOTTOM"
```

## 문제 해결 {#troubleshooting}

| 오류 | 원인 및 해결 방법 |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` 또는 `browser.newWindow()`가 반환한 컨텍스트에서 [`frame()`](/docs/api/browsingContext/frame)을 호출하세요. |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` 또는 `browser.newWindow()`가 반환한 컨텍스트를 보유하거나, `browser.browsingContexts()`로 컨텍스트를 찾으세요. |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | 세션이 Classic 세션입니다(예: Appium 또는 Safari). 메시지에 안내된 Classic 명령을 사용하세요. |
| `` `<command>` is only available on a top-level browsing context `` | 명령이 프레임에서 호출되었습니다. 프레임의 탭에서 호출하세요. [최상위 전용](#top-level-only)을 참조하세요. |
| `` `addCommand` is only available on the browser, not on a browsing context `` | 사용자 정의 명령은 `browser`에 등록하세요. |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | 프레임을 포함하던 페이지가 다른 곳으로 탐색했습니다. 새 페이지에서 `frame()`으로 프레임을 다시 가져오세요. |

## 관련 문서 {#related}

- [Browser 객체](/docs/api/browser)
- [v10으로 마이그레이션: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [대화 상자](/docs/api/dialog)