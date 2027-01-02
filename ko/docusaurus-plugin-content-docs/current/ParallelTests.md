---
id: parallel-tests
title: 스펙 파일 내 병렬 테스트
description: "mochaOpts.parallelMode 또는 cucumberOpts.parallelMode를 사용해 하나의 스펙 파일에 있는 Mocha 테스트나 Cucumber 시나리오를 각각 별도의 WebDriver BiDi 브라우징 컨텍스트에서 동시에 실행합니다. Playwright의 fullyParallel과 유사한 브라우저 풀링 방식입니다."
---

v10부터 WebdriverIO는 하나의 스펙 파일에 있는 테스트를 동시에 실행할 수 있습니다. 각 Mocha `it()` 또는 Cucumber 시나리오는 하나의 워커와 하나의 브라우저 세션 안에서 자체 브라우저 창(WebDriver BiDi [브라우징 컨텍스트](https://w3c.github.io/webdriver-bidi/#browsing-context))을 갖습니다. 독립적인 테스트가 많은 스펙 파일에 사용하세요. 테스트가 더 빨리 끝나고, 각 테스트는 창을 여는 비용만 들기 때문에 워커 프로세스나 브라우저 세션을 늘릴 필요가 없습니다.

이는 브라우저 풀링의 한 형태입니다. 테스트들은 브라우저 풀이 아니라 하나의 브라우저 안의 창 풀을 공유합니다. Playwright를 사용해 보셨다면, `parallelMode: 'userContexts'`가 [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file)에 가장 가까운 기능입니다. 모든 테스트가 격리된 자체 컨텍스트를 갖습니다. 차이점은 Playwright는 파일의 테스트를 각자 브라우저를 가진 여러 워커 프로세스에 분산하는 반면, WebdriverIO는 하나의 워커와 하나의 브라우저에서 테스트를 동시에 실행한다는 것입니다.

이 기능은 스펙 파일 전체를 병렬로(스펙마다 하나의 워커와 하나의 세션) 실행하는 [`maxInstances`](./OrganizingTestSuites.md)와는 별개입니다. 두 가지를 함께 사용할 수 있습니다. `maxInstances`는 동시에 실행할 스펙 파일 수를, `maxParallelContexts`는 각 파일 안에서 동시에 실행할 테스트 수를 설정합니다.

:::warning 실험적 기능
병렬 모드에는 실험적 기능인 `'wdio:experimentalBiDiCommands'` capability가 필요합니다. 이 capability는 병렬 테스트뿐 아니라 모든 테스트에서 요소 명령의 구현 방식을 변경합니다. [BiDi 요소 명령의 동작 변경](#behavior-changes-of-the-bidi-element-commands)을 참고하세요.
:::

## 병렬 모드 활성화 {#enable-parallel-mode}

필요한 것:

- WebDriver BiDi 세션(`'wdio:enforceWebDriverClassic': true`를 설정하지 않으면 기본값),
- `'wdio:experimentalBiDiCommands': true` capability,
- `@wdio/mocha-framework` 또는 `@wdio/cucumber-framework`. Jasmine은 병렬 모드를 지원하지 않습니다. Vitest에서는 `test.concurrent`와 [`vitestOpts.parallelMode`](./VitestFramework.md#configuration)를 사용하세요.

Chrome 및 Edge 137~156 버전은 스크린샷 같은 큰 BiDi 메시지를 처리할 때마다 느려집니다([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Chrome 157 또는 Edge 158 이상을 사용하세요.

세션이 BiDi를 사용하지 않거나 capability가 없으면, WebdriverIO는 경고를 기록하고 테스트를 하나씩 순차적으로 실행합니다. `parallelMode`를 설정하지 않으면 아무것도 바뀌지 않습니다.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

스펙 파일은 변경할 필요가 없습니다:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

두 테스트는 각자의 창에서 동시에 실행됩니다. `browser.url()`, `$()`, `expect()`는 이를 호출한 테스트의 창에서 동작합니다.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

feature 파일의 모든 시나리오는 각자의 창에서 실행됩니다. 프로필(`cucumberOpts.profiles`, `cucumberOpts.file`), 줄 번호가 지정된 스펙(`--spec ./features/login.feature:5`), 그리고 `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry`, `retryTagFilter` 옵션은 순차 실행과 동일하게 동작합니다. feature, 시나리오, 스텝, 훅은 `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle`, `scenarioLevelReporter`를 사용할 때도 순차 실행과 동일하게 보고됩니다.

## 옵션 {#options}

| 옵션 | 값 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | 설정 안 됨(순차 실행) | 병렬 모드를 켜고 테스트 간에 무엇을 공유할지 선택합니다. |
| `maxParallelContexts` | number | `os.cpus().length` | 동시에 실행할 테스트 수입니다. |

두 옵션 모두 `mochaOpts` 또는 `cucumberOpts`에 설정하세요.

`maxParallelContexts`는 슬롯 수를 설정합니다. 각 슬롯은 한 번에 하나의 테스트를 실행하며, 현재 테스트가 실행되는 동안 다음 테스트를 위한 창을 미리 열고, 이전 창은 백그라운드에서 닫습니다. 따라서 세션의 첫 번째 창에 더해 최대 3 × `maxParallelContexts`개의 창이 잠시 동안 열려 있을 수 있습니다. 각 슬롯은 실행 중인 창, 미리 열린 창, 닫히는 중인 창을 하나씩 가질 수 있기 때문입니다. 병렬 모드는 자신이 연 창만 닫습니다.

## `contexts`와 `userContexts` 중 선택하기 {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| 테스트별 창 | 예 | 예 |
| 쿠키, `localStorage`, 서비스 워커 | 모든 테스트가 공유 | 테스트별로 격리([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| 로그인 | 테스트가 세션 쿠키를 재사용하면 한 번 | 모든 테스트에서 |
| 드라이버 지원 | 모든 BiDi 브라우저 | `browser.createUserContext()` 지원 필요, 그렇지 않으면 실행 실패 |

기본적으로 `'contexts'`를 선택하세요. 예를 들어 서로 다른 사용자로 로그인하는 테스트처럼, 테스트가 서로의 쿠키나 스토리지를 보면 안 되는 경우에는 `'userContexts'`를 선택하세요. `'contexts'`와 마찬가지로 `'userContexts'`도 세션이 WebDriver BiDi가 아니거나 capability에 `'wdio:experimentalBiDiCommands'`가 없으면 경고와 함께 순차 실행으로 대체됩니다. 드라이버가 `browser.createUserContext`를 지원하지 않으면 대체 실행 없이 실행이 실패합니다.

테스트가 `browser.newWindow(url)`로 여는 탭이나 창은 해당 테스트의 창에서 열리므로 테스트의 쿠키와 스토리지를 갖습니다. 테스트의 쿠키 및 스토리지 격리 범위 밖에서 창을 열려면 `browser.browsingContextCreate()`로 창을 만들고, `browser.browsingContexts()`에서 해당 브라우징 컨텍스트를 가져오세요:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## 각 테스트가 소유하는 것 {#what-each-test-owns}

병렬 테스트 안에서 다음 명령은 테스트 자체의 창에서 동작합니다:

- 탐색: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- 요소 명령: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, `waitFor*` 명령 등
- `execute`, `actions`, `addInitScript`
- 쿠키: `getCookies`, `setCookies`, `deleteCookies`는 [BiDi 요소 명령의 동작 변경](#behavior-changes-of-the-bidi-element-commands)에 설명된 대로 테스트 창의 쿠키(`'userContexts'`에서는 해당 user context의 쿠키)를 사용합니다
- `mock()`: 병렬 테스트에서 생성한 mock은 해당 테스트의 창과 그 프레임의 요청만 가로채고 기록하므로, 두 테스트가 같은 URL을 mock할 수 있습니다. 테스트는 `wdio.conf.ts`의 `beforeSuite`에서 생성한 같은 URL의 mock을 재정의할 수 있습니다. 테스트의 mock은 해당 테스트 창에서 응답하고, `beforeSuite` mock은 다른 창에서 계속 응답합니다. `beforeSuite`에서 기본 mock을 만들고, 테스트나 스펙 파일의 `before()` 또는 `beforeEach()` 훅에서 이를 재정의하세요. [어떤 mock이 요청에 응답하는가](/docs/api/mock#which-mock-answers-a-request)를 참고하세요
- `mockClearAll()`, `mockRestoreAll()`: 테스트가 생성한 mock에만 적용되며, 테스트의 `before()` 훅이나 테스트가 연 탭에서 생성한 mock도 포함됩니다. 테스트 창 밖에서 `wdio.conf.ts`의 `beforeSuite` 훅으로 생성한 mock은 유지됩니다
- 스크린샷: `saveScreenshot`, `takeElementScreenshot`

## 병렬 모드에서 예외를 발생시키는 명령 {#commands-that-throw-in-parallel-mode}

일부 명령은 브라우저 전체나 세션 전체에 작용하므로 단일 테스트의 창만 대상으로 할 수 없습니다. 병렬 테스트 안에서 이러한 명령은 다른 테스트에 영향을 주는 대신 예외를 발생시킵니다:

| 명령 | 이유 | 대안 |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | OS 창이 공유됨 | 테스트 페이지의 크기를 조정하려면 `browser.setViewport()`를 사용하세요. 병렬 테스트는 하나의 OS 창을 공유합니다 |
| `throttleNetwork`, `throttleCPU` | 브라우저 전체에 적용됨 | 해당 테스트는 병렬 모드 없이 실행하세요 |
| `closeWindow`, `switchToParentFrame` | 모든 테스트가 공유하는 포커스된 창을 변경함 | 각 테스트를 자체 창 안에서만 유지하세요 |
| `reloadSession`, `setTimeout` | 모든 테스트가 공유하는 세션을 변경함 | `wdio.conf.ts`의 `before` 훅에서 호출하세요 |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | 알림은 브라우징 컨텍스트에 속함 | `browser.url()`이 반환하는 컨텍스트에서 호출하세요: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. `sendAlertText(text)` 대신 `page.acceptAlert(text)`를 사용하세요. `dismissAlert()`와 `getAlertText()`도 컨텍스트에서 동작합니다 |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi로 읽을 수 없음 | 해당 테스트는 병렬 모드 없이 실행하세요 |

`switchWindow`는 병렬 모드뿐 아니라 모든 WebDriver BiDi 세션에서 v10에 제거되었습니다. 이 명령은 ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.``라는 예외를 발생시킵니다. 컨텍스트로 전환하는 대신 컨텍스트 객체를 보관하세요.

WebdriverIO는 `dialog` 이벤트를 수신하는 리스너가 없으면 프롬프트를 자동으로 닫으므로, 테스트에서 프롬프트에 응답하기 전에 리스너(`browser.on('dialog', () => {})`)를 등록하세요.

그 밖의 모든 WebDriver Classic 명령도 예외를 발생시킵니다. `status`, `getTimeouts`, `getWindowHandles`만 허용됩니다. Classic 명령을 호출하지 않았는데도 병렬 모드에서 WebdriverIO 명령이 WebDriver Classic으로 대체된다면 [이슈로 보고](https://github.com/webdriverio/webdriverio/issues/new/choose)해 주세요.

## 훅과 타임아웃 {#hooks-and-timeouts}

### Mocha {#mocha-1}

- 스펙 파일의 `before()`와 `after()`는 모든 테스트가 자체 창을 가지므로 `describe`마다 한 번이 아니라 **테스트마다 한 번** 실행됩니다. 각 테스트는 자신의 창에서 `before`, `beforeEach`, 테스트, `afterEach`, `after`를 실행합니다. 스펙 파일당 한 번만 실행해야 하는 설정은 `wdio.conf.ts`의 `beforeSuite` / `afterSuite` 훅에 두세요. 이 훅들은 테스트 창 밖에서 한 번만 실행됩니다.
- 각 테스트가 자체 훅을 실행하므로, 실패한 훅은 해당 테스트에만 영향을 줍니다. 실패한 `before()` 또는 `after()`는 병렬 모드에서 테스트마다 한 번씩 실행되므로, `describe`에 대해 한 번이 아니라 테스트마다 한 번씩 보고됩니다. 실패한 `beforeEach()` 또는 `afterEach()`는 `describe`의 다른 테스트를 중단시키지 않습니다. 순차 실행에서는 Mocha가 해당 테스트들을 건너뜁니다. `failHookAffectedTests`(기본값)를 사용하면, 실패한 `before()` 또는 `beforeEach()`로 인해 건너뛴 테스트는 순차 실행과 같은 메시지로 실패합니다. 훅 제목만 다를 수 있습니다. 실패한 `beforeEach()`는 자신의 창에 해당하는 테스트 이름(`"before each" hook for "t2"`)을 사용하는 반면, 순차 실행에서는 모두 첫 번째 테스트 이름을 사용합니다.
- `mochaOpts.timeout`만 적용됩니다. 테스트나 훅에서 `this.timeout()`을 호출하면 예외가 발생하고, `it(...).timeout()`이나 `describe` 타임아웃은 경고와 함께 무시됩니다. [Mocha 타임아웃과 WebdriverIO 훅](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)을 참고하세요.
- `mochaOpts.bail`과 Mocha 재시도(`mochaOpts.retries`, `describe` 안의 `this.retries(n)`, `it(...).retries(n)`)는 지원되지 않으며 실행을 실패시킵니다. 테스트나 훅에서 `this.retries()`를 호출하면 예외가 발생합니다. [WebdriverIO 재시도](./Retry.md)(`it(title, fn, retries)`)는 병렬 모드에서 동작합니다.
- `.only()`, `this.skip()`, `grep`, `fgrep`, `invert`는 순차 실행과 동일하게 동작합니다.
- 어떤 테스트도 await하지 않는 오류(예: 예외를 던지는 타이머)는 해당 오류가 발생한 창의 테스트나 훅을 실패시키고, 다른 테스트는 계속 진행됩니다. 순차 실행과 마찬가지로 처리되지 않은 rejection은 테스트를 실패시키지 않으며, `mochaOpts.allowUncaught`를 사용하면 오류가 워커를 종료시킵니다. 테스트가 끝난 후 다른 테스트가 아직 실행 중일 때 발생한 오류는 실행을 실패시키고 로그에 기록되지만, 어떤 테스트에도 표시되지 않습니다(순차 실행에서는 그 시점에 실행 중인 테스트에 표시됩니다). 마지막 창이 닫힌 후에 발생한 이러한 오류는 순차 실행과 마찬가지로 워커를 종료시킵니다. 코드가 테스트 밖에서 만든 이벤트 이미터에서 발생한 오류, 그리고 Node.js 22에서 `queueMicrotask()`에서 발생한 오류도 테스트의 창을 알 수 없으므로 같은 방식으로 처리됩니다.
- `mochaOpts.dryRun`, `forbidPending`, `checkLeaks`는 아직 병렬 모드에 적용되지 않습니다. 테스트가 실행되고, pending 테스트는 실패하지 않으며, 전역 변수 누수는 보고되지 않습니다.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll`과 `wdio.conf.ts`의 `beforeFeature` / `afterFeature` 훅은 feature마다 한 번이 아니라 워커마다 한 번 실행됩니다. `BeforeAll` / `AfterAll`은 시작할 때와 끝날 때 한 번 보고됩니다. 순차 실행과 마찬가지로 `BeforeAll`은 첫 번째 feature의 훅으로, `AfterAll`은 마지막 feature의 훅으로 보고됩니다. `beforeFeature` / `afterFeature`는 첫 번째 feature 파일의 uri와 feature만 받으며, 이는 그룹화된 스펙처럼 하나의 워커가 여러 feature 파일을 실행할 때 중요합니다. 이 훅들은 어떤 시나리오의 창에도 속하지 않은 채 실행되므로 창이 필요한 명령을 사용해서는 안 됩니다.
- `Before` / `After`, `BeforeStep` / `AfterStep` 및 `wdio.conf.ts`의 시나리오 및 스텝 훅은 모든 시나리오마다 해당 시나리오의 창에서 실행됩니다.
- `cucumberOpts.strict`는 Cucumber와 마찬가지로 기본값이 `true`이므로 pending 스텝이 실행을 실패시킵니다. 통과시키려면 `strict: false`로 설정하세요.
- `failFast`를 사용하면 다른 창에서 이미 실행 중인 시나리오는 첫 번째 실패 이후에도 끝까지 실행됩니다. 시작하지 않은 시나리오는 순차 실행과 마찬가지로 건너뛴 것으로 보고됩니다.
- `ignoreUndefinedDefinitions: true`를 사용하면 모호한 스텝(`failAmbiguousDefinitions: false`인 경우)이 실행을 실패시킵니다. 이 경우 순차 실행은 통과합니다.
- Cucumber 포매터(`format`, `formatOptions`, `publish`)는 실행되지 않으므로 파일을 작성하지 않습니다.
- 어떤 스텝도 await하지 않는 오류(예: 예외를 던지는 타이머나 처리되지 않은 rejection)는 순차 실행과 마찬가지로 해당 오류가 발생한 창의 스텝이나 훅을 실패시키고, 다른 시나리오는 계속 진행됩니다. 시나리오가 끝난 후 다른 시나리오가 아직 실행 중일 때 발생한 오류는 실행을 실패시키고 로그에 기록되지만, 어떤 스텝에도 표시되지 않습니다(순차 실행에서는 그 시점에 실행 중인 스텝에 표시됩니다). 코드가 시나리오 밖에서 만든 이벤트 이미터에서 발생한 오류, 그리고 Node.js 22에서 `queueMicrotask()`에서 발생한 오류도 시나리오의 창을 알 수 없으므로 같은 방식으로 처리됩니다. `BeforeAll` / `AfterAll`에서 발생한 오류는 순차 실행과 마찬가지로 해당 훅을 실패시킵니다.

### 두 프레임워크 공통 {#both-frameworks}

테스트의 창은 테스트가 끝나자마자 닫힙니다. 테스트가 끝난 후에도 계속 실행되는 타이머나 프로미스를 시작하지 마세요.

## BiDi 요소 명령의 동작 변경 {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true`는 순차 실행이든 병렬 실행이든 세션의 모든 테스트에서 여러 요소 명령의 구현을 교체합니다:

- `addValue`와 `clearValue`는 신뢰된(trusted) 키 이벤트가 아니라 합성 DOM 이벤트를 전달합니다.
- `getAttribute`는 속성(property) 및 어트리뷰트 값에 대해 WebDriver 규칙을 따릅니다.
- `click`은 Actions API를 통해 전송됩니다.
- `about:blank`처럼 호스트가 없는 페이지에서 `setCookies`는 `domain`이 없는 쿠키에 대해 예외를 발생시킵니다.
- `getCookies`, `setCookies`, `deleteCookies`는 Puppeteer와 마찬가지로 창의 쿠키 저장소(해당 user context의 WebDriver BiDi storage partition)를 사용합니다. `getCookies`와 `deleteCookies`는 어떤 페이지가 열려 있든 페이지가 도메인과 경로 기준으로 볼 수 있는 쿠키를, 또는 필터에 `domain`이 있으면 해당 도메인의 쿠키를 대상으로 합니다. Secure 쿠키와 partitioned(CHIPS) 쿠키는 결과에 포함되며, 다른 최상위 사이트 아래에 partitioned된 페이지 호스트의 쿠키도 포함됩니다. `setCookies`는 `domain`을 주어진 그대로 전송합니다. `example.com`은 host-only 쿠키이고, `.example.com`은 서브도메인에도 전송됩니다. `getCookies(filter, sourceOrigin)`은 해당 origin의 WebDriver BiDi storage partition을 읽고, `getCookies(filter, null)`은 창의 모든 쿠키를 읽습니다. 결과의 `sameSite`는 소문자입니다. BiDi 오류는 WebDriver Classic으로 재시도되지 않습니다.

Classic 동작에 의존하는 테스트를 찾으려면, capability를 설정하고 `parallelMode` 없이 테스트 스위트를 한 번 실행해 보세요.

## 리포터 {#reporters}

[`@wdio/reporter`](./CustomReporter.md)를 확장하는 리포터는 병렬 테스트를 올바른 스위트 아래에 보고하고, 명령을 해당 명령을 보낸 브라우징 컨텍스트의 테스트에 연결합니다.

`@wdio/allure-reporter`는 Mocha와 Cucumber에서 병렬 모드를 지원합니다. Mocha에서는 테스트와 그 `afterEach()` 및 `after()` 훅이 끝나면 테스트 결과를 기록합니다. 병렬 모드에서 `before()`와 `after()` 훅은 테스트마다 한 번 실행되므로, 리포트에는 해당 fixture가 테스트마다 한 번씩 표시됩니다. Cucumber에서는 각 시나리오가 자체 결과, 스텝, 첨부 파일을 유지합니다.

`@wdio/spec-reporter`는 병렬 모드를 지원합니다. 테스트가 동시에 실행될 때도 각 Mocha `describe` 블록과 각 Cucumber 시나리오가 자신의 부모 아래에 표시됩니다.

`@wdio/cucumberjs-json-reporter`는 병렬 모드를 지원합니다. 각 시나리오는 자체 스텝, 훅, 스텝 줄, 첨부 파일을 유지합니다. WebdriverIO `after` 훅처럼 시나리오 밖에서 실행되는 코드의 첨부 파일은 마지막으로 시작된 시나리오에 연결됩니다. 실패한 `BeforeAll` 또는 `AfterAll` 훅은 연결할 시나리오가 없으므로 JSON에 포함되지 않습니다.

`@wdio/html-reporter`는 Mocha와 Cucumber에서 병렬 모드를 지원합니다. 각 로그, 스크린샷, 비디오를 그것을 보낸 테스트 아래에 표시하며, 훅에서 왔거나 테스트가 끝난 후에 온 경우에도 마찬가지입니다. `AfterAll` 훅이나 `browser.on()` 콜백(리스너는 세션 전체에 대한 것이므로 모든 테스트 창의 이벤트를 받습니다)처럼 테스트 밖에서 실행되는 코드의 이벤트는 마지막으로 시작된 테스트에 연결되며, 리포터가 경고를 기록합니다. 첫 번째 테스트 이전의 이벤트(예: 설정의 `before` 훅)는 처음 시작되는 테스트에 연결됩니다.

`@wdio/video-reporter`는 각 병렬 테스트를 별도의 비디오로 녹화하고, Allure에서 해당 테스트에 첨부합니다.

커스텀 리포터는 다음 테스트가 시작되기 전에 이전 테스트가 끝난다고 가정해서는 안 됩니다. [리포터와 병렬 테스트](./CustomReporter.md#reporters-and-parallel-tests)를 참고하세요.

## 클라우드 벤더 {#cloud-vendors}

클라우드 벤더는 브라우저 세션마다 하나의 비디오, 하나의 로그 세트, 하나의 테스트 상태를 기록합니다. 병렬 모드에서는 여러 테스트가 해당 세션을 공유하므로, 벤더 대시보드에서 비디오, 로그, 통과/실패 상태를 테스트별로 나눌 수 없습니다. `userContexts`는 벤더의 그리드가 `browser.createUserContext`(Mocha에서는 `browser.removeUserContext`도)를 지원해야 합니다. 병렬 모드는 아직 어떤 클라우드 벤더에서도 테스트되지 않았습니다.

클라우드 벤더에서 실행할 때는 병렬 모드를 끄고 [`maxInstances`](./OrganizingTestSuites.md)를 사용해 스펙 파일을 병렬로 실행할 것을 권장합니다. 병렬 모드를 끄려면 프레임워크 옵션에서 `parallelMode`를 제거하세요. `'wdio:experimentalBiDiCommands'`만 제거하면 테스트가 하나씩 순차적으로 실행되고, 실행할 때마다 경고가 기록됩니다.

## 문제 해결 {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

capability에 `'wdio:experimentalBiDiCommands': true`를 추가하세요. 이 설정이 없으면 테스트가 하나씩 순차적으로 실행됩니다. Cucumber에서는 메시지가 `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`로 표시됩니다.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

세션이 WebDriver Classic을 사용하고 있습니다. capability에서 `'wdio:enforceWebDriverClassic': true`를 제거하거나, WebDriver BiDi를 지원하는 브라우저와 드라이버를 사용하세요. Cucumber에서는 메시지가 `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`로 표시됩니다.

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

드라이버가 user context를 생성할 수 없습니다. `parallelMode: 'contexts'`를 사용하거나 브라우저와 드라이버를 업데이트하세요. Cucumber에서는 메시지가 `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`로 표시됩니다.

### `... is not supported inside parallel mode tests because ...` 또는 `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

테스트가 [병렬 모드에서 예외를 발생시키는 명령](#commands-that-throw-in-parallel-mode)에 있는 명령을 호출했습니다. 표에 있는 대안을 사용하세요.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

`mochaOpts.bail` 또는 `mochaOpts.retries`를 제거하거나, 오류에 명시된 테스트의 `this.retries(n)` / `.retries(n)`을 제거하거나, 해당 스펙 파일을 `parallelMode` 없이 실행하세요. 병렬 모드에서 테스트를 재시도하려면 [WebdriverIO 재시도](./Retry.md)(`it(title, fn, retries)`)를 사용하세요.

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

스펙 파일에 `before()` 또는 `after()` 훅이 있습니다. 이 훅들은 모든 테스트마다 실행됩니다. 한 번만 실행해야 하는 설정은 `wdio.conf.ts`의 `beforeSuite` / `afterSuite`로 옮기세요.

## 관련 페이지 {#related-pages}

- [테스트 스위트 구성](./OrganizingTestSuites.md): `maxInstances`로 스펙 파일을 병렬 실행
- [샤딩](./Sharding.md): 테스트 스위트를 여러 머신에 분할
- [프레임워크](./Frameworks.md): 모든 Mocha 및 Cucumber 옵션
- [자동화 프로토콜](./AutomationProtocols.md): WebDriver BiDi 및 WebDriver Classic