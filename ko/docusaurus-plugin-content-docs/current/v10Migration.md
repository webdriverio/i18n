---
id: v10-migration
title: v9에서 v10으로
description: WebdriverIO v9 프로젝트를 v10으로 업데이트하는 방법을 안내합니다. 모든 호환성이 깨지는 변경 사항과 이 가이드를 적용하는 코딩 에이전트 스킬을 포함합니다.
---

이 가이드는 WebdriverIO `v10`의 호환성이 깨지는 변경 사항(breaking changes)과 각각에 대해 해야 할 작업을 정리합니다.

이전 메이저 버전과 달리, 이 변경 사항 대부분은 WebdriverIO [codemod](https://github.com/webdriverio/codemod)로 적용할 수 없습니다. 테스트가 실제로 무엇을 의도하는지에 따라 달라지기 때문입니다. 아래의 [레거시 명령 시그니처](#legacy-command-signatures)는 기계적으로 바꿀 수 있습니다. 나머지 각 섹션은 테스트 스위트에서 영향을 받는 부분을 찾는 방법을 설명합니다.

## 코딩 에이전트로 마이그레이션하기 {#migrate-with-a-coding-agent}

에이전트에게 v10 마이그레이션 스킬을 제공하고, 이 페이지를 따라 스위트를 WebdriverIO v10으로 마이그레이션하도록 요청하세요. 스킬은 절차입니다. 무엇을 검색할지, 어떤 codemod를 실행할지, 언제 멈출지를 담고 있습니다. 각 변경 사항에 대한 기준 정보는 이 페이지입니다.

업그레이드하는 프로젝트에서 스킬을 설치하세요. [skills CLI](https://skills.sh)는 이 저장소에서 [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md)를 읽어, 선택한 에이전트의 스킬 디렉터리에 씁니다:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration`은 이 스킬을 설치합니다. WebdriverIO 저장소 작업용 스킬은 internal로 표시되어 있어 제공되지 않습니다. CLI는 어떤 에이전트용으로 설치할지 묻고, 각 에이전트의 프로젝트 디렉터리에 스킬을 씁니다. 해당 파일을 채팅에 첨부할 수도 있습니다.

엄격한 선택자(strict selectors)와 capability의 접두사 없는 `specs` / `exclude` 목록은 스위트를 실행해야만 드러납니다. 스킬은 소스 코드만으로 이를 판단할 수 없습니다.

## Node.js {#nodejs}

WebdriverIO v10은 Node.js 22.23.4, 24.22.1 또는 26.12.1, 혹은 이 라인들의 이후 릴리스가 필요합니다. 이 버전들은 eMudhra 중간 CA 유출 사고에 대응해 [업데이트된 CA 저장소](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)를 포함한 첫 릴리스입니다. Node.js 18과 20은 더 이상 지원되지 않으며, Node.js 23과 25도 지원되지 않습니다. CI는 Node.js 22, 24, 26을 대상으로 합니다.

## 컴포넌트 테스트 {#component-tests}

브라우저 러너는 여전히 Chrome 90, Edge 90, Firefox 90, Safari 14.1 이상에서 실행됩니다. [브라우저 지원](/docs/component-testing#browser-support)을 참고하세요.

`browser.execute`에 전달되는 코드는 테스트 대상인 구형 브라우저에서도 실행될 수 있도록 ES2021로 유지됩니다. 이 하한선은 바뀌지 않았습니다.

## Mocha {#mocha}

`@wdio/mocha-framework`와 `@wdio/browser-runner`는 [Mocha 12](https://mochajs.org/blog/mocha-12-stable/)에 의존합니다. Mocha 12는 Node.js `^20.19.0 || >=22.12.0`이 필요하며, 이는 v10의 하한선인 Node.js 22.23.4로 충족됩니다.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers`는 제거되었습니다. Mocha가 오래전부터 deprecated였던 `--compilers` 플래그를 제거했기 때문에, 남아 있는 컴파일러 매핑은 무시됩니다. 트랜스파일러나 기타 설정 파일은 `mochaOpts.require`로 로드하세요.

WebdriverIO는 Mocha 타임아웃을 따릅니다. 테스트나 훅 안의 `this.timeout()`, 그리고 타임아웃을 끄는 `mochaOpts.timeout: 0`이 적용됩니다. v9에서는 WebdriverIO가 테스트 안의 `this.timeout()`을 무시했고, 9.22부터는 `mochaOpts.timeout: 0`이 모든 테스트를 실패시켰습니다("Timeout after -3ms"). WebdriverIO의 `retry` 인수는 타임아웃 후 테스트를 다시 실행하지 않습니다. `mochaOpts.parallelMode`에 대해서도 [Mocha 타임아웃과 WebdriverIO 훅](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)을 참고하세요. v10의 새 기능: `mochaOpts.parallelMode` 또는 `cucumberOpts.parallelMode`를 사용한 [spec 파일 내 병렬 테스트](./ParallelTests.md), 그리고 `framework: 'vitest'`로 Vitest spec을 실행하는 [`@wdio/vitest-framework`](./VitestFramework.md).

`failHookAffectedTests`의 기본값은 `true`입니다. 실패한 `before` 또는 `beforeEach` 훅은 그 훅 때문에 건너뛴 테스트를 실패로 처리합니다. 훅만 보고하려면 `mochaOpts.failHookAffectedTests`를 `false`로 설정하세요.

훅 제목에는 Mocha처럼 훅 함수의 설명 또는 이름이 들어갑니다. `beforeEach('login', fn)` 또는 `beforeEach(function login () {})`의 경우 `"before each" hook: login for "my test"`이고, 익명 훅은 이름 없이 `"before each" hook for "my test"`입니다. v9에서는 WebdriverIO 래퍼의 이름인 `wrappedHook`이 들어갔습니다. 이 제목은 실패한 훅 때문에 건너뛴 테스트의 오류와, 예를 들어 Allure의 루트 레벨 훅 이름에서 볼 수 있습니다.

`expect-webdriverio` 8을 사용하세요. [expect-webdriverio 8](#expect-webdriverio-8)을 참고하세요. Mocha는 한 프로세스에서 이 패키지를 두 번 로드할 수 있으며, 패키지는 그 복사본들 사이에서 assertion 상태를 공유합니다([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

`mochaOpts`를 통해 드러날 수 있는 Mocha 12 변경 사항:

- `grep`은 최신 RegExp 플래그를 받습니다.
- `ui`는 여전히 `bdd`, `tdd`, `qunit`, `exports` 중 하나입니다. 커스텀 인터페이스는 `*-bdd`, `*-tdd`, `*-qunit` 접미사를 유지해야 합니다.
- `parallel`은 여전히 지원되지 않습니다. spec 병렬화는 WDIO가 담당하며, 이를 활성화하면 Mocha의 워커 풀이 오류를 냅니다.

Mocha 12는 ESM 우선(`"type": "module"`)입니다. 프로그래밍 방식의 `require('mocha')`는 Node 22에서 `require(esm)`을 통해 여전히 동작합니다. WDIO Mocha CLI(`wdio run … --mochaOpts.*`)는 바뀌지 않았으며, Mocha 자체 CLI는 이제 yargs 대신 `util.parseArgs`를 사용합니다.

## Cucumber {#cucumber}

`@wdio/cucumber-framework`는 [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300)에 의존합니다.

Cucumber 13은 Node.js 22, 24, 26 이상이 필요합니다. Node.js 20, 23, 25에서는 실행되지 않습니다. 프레임워크 패키지는 v10 범위를 선언하며, 이 범위 역시 Node.js 23과 25를 제외합니다.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression`에는 별칭이 없습니다. 이를 설정하면 오류가 발생하므로, 남아 있는 필터 때문에 모든 시나리오가 조용히 실행되는 일은 없습니다.

Cucumber 13은 더 이상 `Cli`를 export하지 않습니다. 프로그래밍 방식의 실행은 `@cucumber/cucumber/api`의 `runCucumber`를 통하며, 어댑터는 이미 이를 사용합니다.

그 밖의 Cucumber 13 변경 사항(모호한 포매터 경로, 병렬 워커, `BeforeAll` / `AfterAll`)은 [Cucumber 업그레이드 가이드](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300)에 설명되어 있습니다.

### `strict`와 프로필 {#strict-and-profiles}

`cucumberOpts.strict`의 기본값은 Cucumber와 같이 `true`입니다. pending 스텝은 실행을 실패시키며, 리포터는 여전히 그 스텝을 pending으로 표시합니다. v9 동작을 유지하려면 `strict: false`로 설정하세요.

Cucumber 프로필 또는 설정 파일의 값이 사용됩니다. `cucumberOpts.file`에 지정된 파일, 또는 지정되지 않은 경우 작업 폴더에 있는 Cucumber 기본 파일(`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml`, `.yml`)입니다. `cucumberOpts`의 값이 프로필보다 우선합니다. 이전에는 WebdriverIO 기본값(예: `retry: 0`)도 우선했기 때문에, 프로필로는 몇몇 옵션만 설정할 수 있었습니다. 프로필의 `require`와 `import` 목록도 `cucumberOpts`의 목록과 함께 로드됩니다. 프로필의 `paths`, `requireModule`, `loader`는 사용되지 않으며, 워커가 경고를 기록합니다. 대신 `specs`와 `cucumberOpts.requireModule`을 사용하세요(WebdriverIO에는 자체 TypeScript 로더가 있습니다). 프로필의 `require` 또는 `import`에 있는 폴더도 경고와 함께 로드되지 않습니다. `features/support/**/*.js` 같은 glob을 사용하세요. 사용하지 않는 Cucumber 설정 파일은 삭제하거나 `cucumberOpts.file: false`로 설정하세요.

### `BeforeAll` 및 `AfterAll` 훅 {#beforeall-and-afterall-hooks}

Cucumber의 `BeforeAll` / `AfterAll`은 이제 성공이든 실패든 feature의 훅으로 보고됩니다(이전에는 실패한 훅이 어떤 리포트에도 나오지 않았습니다). 훅 본문의 브라우저 명령과 콘솔 로그는 해당 훅에 속합니다. 이전에는 `AfterAll`의 것들이 마지막 시나리오의 마지막 스텝에 붙었습니다. Allure는 각각을 feature의 fixture로 표시하며(성공한 것을 숨기려면 `disableMochaHooks: true`로 설정), `@wdio/json-reporter`는 이를 feature의 `hooks`에 나열합니다. WebdriverIO 자체의 `beforeFeature` / `afterFeature` 훅은 보고되지 않습니다.

### Feature uid {#feature-uid}

Cucumber feature의 uid는 파일 이름이 아니라 `rootDir` 기준의 feature 파일 경로입니다. `login.feature:1:1` 대신 `features/admin/login.feature:1:1`이 됩니다. 다른 폴더에 있는 같은 이름의 두 feature 파일은 더 이상 uid를 공유하지 않습니다. 시나리오의 `parent`와 `fullTitle`은 이 uid를 사용합니다. 경로의 `%`, `:`, `#`는 `%25`, `%3A`, `%23`으로 인코딩되므로, `uid.split(':')[1]`은 여전히 줄 번호이고 `#`는 파트 번호의 시작만을 나타냅니다. 무작위 순서로 그룹화된 spec에서 다시 시작하는 feature는 suite uid가 `<uid>#2`가 됩니다.

`scenarioLevelReporter: true`일 때 Allure `historyId`는 `fullTitle`에서 나오므로, 이 변경으로 각 시나리오의 Allure 히스토리가 새로 시작됩니다. `rootDir`이나 feature 파일 경로가 바뀔 때도 새로 시작됩니다. 서로 다른 폴더에 있는 설정 파일들이 하나의 히스토리를 유지하려면, 각 설정에 같은 `rootDir`을 지정하세요.

## Jasmine {#jasmine}

`@wdio/jasmine-framework`는 [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0)에 의존합니다. Jasmine 6은 Node.js 20, 22, 24에서 테스트됩니다. v10의 하한선인 Node.js 22.23.4는 이미 그 범위에 포함됩니다.

`jasmineNodeOpts`는 제거되었습니다. Jasmine은 `jasmineOpts`로 설정하세요. `jasmineNodeOpts`를 설정하면 오류가 발생합니다:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast`는 더 이상 읽히지 않습니다. `jasmineOpts.stopOnSpecFailure`를 사용하세요. 남아 있는 `failFast`는 스위트를 멈추지 않습니다. Cucumber의 `failFast`는 다른 옵션이며 여전히 동작합니다.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure`는 제거되었습니다. `jasmineOpts.oneFailurePerSpec`을 사용하세요. 이전 키를 설정하면 오류가 발생합니다:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Jasmine의 동기 matcher가 다시 동기식이 되었습니다. v9에서는 전역 `expect`가 Jasmine의 `expectAsync`였기 때문에 `expect(1).toBe(1)`이 promise를 반환했습니다. v10에서는 Jasmine 내장 matcher와 `jasmine.addMatchers`로 추가한 matcher가 `undefined`를 반환합니다. WebdriverIO matcher, Jasmine의 비동기 matcher, `jasmine.addAsyncMatchers` matcher는 여전히 promise를 반환하므로 계속 `await`하세요. `await expect($('#logo')).toBeDisplayed()`를 `expectAsync()`로 바꿀 필요는 없습니다. 전역 `expect`가 WebdriverIO matcher를 알아서 `expectAsync`로 보냅니다. `await expect(1).toBe(1)`도 계속 동작합니다.

`await` 없이 실패한 동기 assertion은 이제 spec을 실패시킵니다. v9에서는 거부된 promise였기 때문에, 아무도 이를 await하지 않으면 로그에 처리되지 않은 거부(unhandled rejection)만 남기고 spec이 통과할 수 있었습니다. 업그레이드 후 실패하기 시작하는 spec을 살펴보세요. 이들은 v9에서 숨겨진 실패가 있었던 것이며, 수정할 곳은 `expect` 호출이 아니라 테스트나 애플리케이션입니다:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: `onSave`가 호출되지 않아도 통과했음
    // v10: `onSave`가 호출되지 않으면 실패함
    expect(onSave).toHaveBeenCalled()
})
```

동기 matcher의 결과는 이제 `undefined`이므로, 그 위에서 `.then()`이나 `.catch()`를 호출하면 `TypeError`가 발생합니다:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

이 변경의 다른 영향:

- `oneFailurePerSpec`은 이제 첫 번째로 실패한 assertion에서 spec을 멈춥니다. 동기 matcher는 즉시, await한 비동기 matcher는 promise가 처리될 때 멈춥니다.
- Jasmine의 spy matcher가 `await` 없이 동작합니다. v9에서는 `toHaveBeenCalled`, `toHaveSpyInteractions`, `toHaveNoOtherSpyInteractions`가 "Does not take arguments"로 실패했고, 호출되지 않은 spy도 `await` 없이는 통과했습니다.
- `jasmine.addMatchers`가 더 이상 교체되지 않으므로, Jasmine이 "Monkey patching detected" 경고를 더 이상 표시하지 않습니다.

실패한 `afterAll`은 이제 실행을 실패시킵니다. v9에서는 리포터가 실패한 훅을 보여주었지만 실행은 통과했습니다. 이 때문에 실패하기 시작하는 spec 파일은 v9에서 숨겨진 실패가 있었던 것입니다. 훅을 수정하세요.

`toHaveSize`에는 두 가지 의미가 있습니다. WebdriverIO 값에 대해서는 WebdriverIO matcher이며 요소의 크기를 확인합니다. 대상은 요소, 요소 배열(`$$().filter()`의 결과 포함), `Element[]`, 멀티리모트 요소, 브라우저, browsing context, mock, `some()` 래퍼, 또는 체이닝 가능한 `$()` 같은 promise입니다. 그 밖의 값에 대해서는 Jasmine matcher이며 길이를 확인합니다. v9에서는 항상 Jasmine matcher가 실행되었습니다.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, 동기
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, 비동기
```

타입도 같은 규칙을 따릅니다. `@wdio/jasmine-framework`는 이제 전역 `expect`를 Jasmine matcher와 함께, promise를 반환하는 WebdriverIO matcher 및 Jasmine 비동기 matcher로 타입 지정합니다. `tsconfig.json`의 `types`에서 `expect-webdriverio/jasmine-wdio-expect-async`를 제거하세요. 이는 모든 matcher를 비동기로 타입 지정하기 때문입니다. `jasmine`이 없다면 추가하세요:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()`와 `expect.multiRemote()`도 이제 Jasmine spec에서 동작합니다. 이전에는 런타임에 Jasmine `expect`에 존재하지 않았습니다.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner`, `@wdio/browser-runner`는 `expect-webdriverio` 8을 peer dependency로 요구합니다. v9에서는 `expect-webdriverio` 5, 6 또는 7이었습니다. `package.json`에 `expect-webdriverio`가 있다면 `@wdio/*` 패키지와 같은 변경에서 버전 8로 업데이트하세요.

`expect-webdriverio` 8에는 자체적인 호환성 변경 사항이 있습니다. [v7에서 v8로의 마이그레이션 가이드](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8)에 각 변경 사항과 대체 방법이 나와 있습니다. `expect-webdriverio` 5 또는 6에서 업그레이드한다면 [v5에서 v6으로의 마이그레이션 가이드](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6)도 읽어보세요. 버전 8은 5.6.9부터 6.0.0까지에서 deprecated된 API를 제거합니다. 버전 7에는 마이그레이션 가이드가 없습니다. 버전 7은 멀티리모트 지원을 추가했으며, `$$()`에 대한 `toMatchSnapshot()`과 `toMatchInlineSnapshot()`은 이제 각 요소의 `outerHTML`을 저장합니다. 해당 스냅샷을 업데이트하세요. 다음 변경 사항이 테스트 스위트에 영향을 줄 가능성이 가장 큽니다:

- `$$()`에 대한 `toHaveText`는 요소를 인덱스별로 비교합니다. 페이지와 다른 순서의 기대 배열은 실패합니다. 페이지 순서, `expect.oneOf()` 또는 `expect.arrayContaining()`을 사용하세요.
- 단일 요소에 대한 기대값 배열은 `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole`, `toHaveElementClass`를 실패시킵니다. `expect.oneOf()`를 사용하세요. `toHaveElementClass`에서 배열은 "이 클래스 중 하나를 가짐"을 의미했습니다. `expect.oneOf()`를 사용하거나, 요소가 모든 클래스를 가져야 한다면 클래스마다 하나의 assertion을 사용하세요.
- 단일 요소에 대해, 또는 `some()`과 함께 리스트 matcher(`expect.arrayContaining()`, `expect.arrayOf()`)를 사용하면 오류가 발생합니다. `$$()`에서는 모든 요소의 값을 한 번에 비교합니다.
- 없는 attribute나 property는 절대 일치하지 않으며, `expect.not.stringContaining()`처럼 값이 없어도 받아들이는 matcher도 마찬가지입니다.
- `URL`, `Set`, `Map`, 바이너리 값은 내용으로 비교됩니다. 실수로 통과하던 assertion이 이제 실패할 수 있습니다.
- 헬퍼 타입이 더 이상 전역이 아닙니다. import 없이 `Test`, `TestResult`, `Scenario` 또는 `WdioCustomMatchers`를 사용하는 파일은 `Cannot find name`으로 실패합니다. `@wdio/types`의 `Frameworks.Test`, `Frameworks.TestResult`, `Frameworks.Scenario`, 그리고 `ExpectWebdriverIO.Matchers`를 사용하세요.
- `setFeatureFlags()`와 `featureFlags` 옵션이 제거되었습니다.
- 다음 deprecated API가 제거되었습니다: `setOptions`(`setDefaultOptions` 사용), `getConfig`(`getDefaultOptions` 사용), `matchers`(`wdioCustomMatchers` 사용), `toHaveAttr`(`toHaveAttribute` 사용), `toHaveClass`(`toHaveElementClass` 사용), `toBeRequestedWithResponse()`(`toBeRequestedWith({ response })` 사용), `expect-webdriverio/types`(`expect-webdriverio/expect-global` 사용).
- `beforeAssertion`과 `afterAssertion` 훅은 `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue`, `toBeRequested`에 대해 테스트가 호출한 별칭의 이름을 받습니다. v9에서는 별칭 뒤에 있는 matcher의 이름을 받았습니다. 예를 들어 `toBeExisting`에 대해 `toExist`를 받았습니다.
- 멀티리모트 브라우저에서는 `$$()`의 결과를 `expect`에 전달하세요. `[...elements]`나 `Array.from(elements)` 같은 일반 배열은 요소로 인식되지 않아 assertion이 실패합니다.

멀티리모트 브라우저에서 하나의 assertion은 모든 인스턴스를 확인하며, `expect.multiRemote()`는 인스턴스마다 하나의 기대값을 지정합니다. [멀티리모트 assertion](/docs/multiremote#assertions)을 참고하세요.

`autoAssertOnTestEnd: false`가 이제 적용됩니다. v9에서는 이를 무시했기 때문에 soft assertion 실패가 항상 테스트를 실패시켰습니다. 이 옵션을 설정했다면 테스트에서 `expect.assertSoftFailures()`를 호출하거나 옵션을 제거하세요. 그렇지 않으면 soft assertion 실패가 더 이상 테스트를 실패시키지 않습니다.

## 드라이버 패키지 {#driver-packages}

WebdriverIO v10은 Firefox, Edge, Safari를 `geckodriver` 8, `edgedriver` 8, `safaridriver` 3으로 시작합니다. v9에서는 `geckodriver`와 `edgedriver` 6 또는 7, `safaridriver` 1 또는 2를 사용했습니다. WebdriverIO가 이를 설치하므로 직접 나열할 필요는 없습니다. `package.json`에 이 중 하나가 있다면 `@wdio/*` 패키지와 같은 변경에서 업데이트하세요.

`geckodriver`와 `edgedriver`는 `@wdio/logger`를 peer dependency로 받으므로, 설치된 WebdriverIO의 로거를 통해 로그를 기록합니다. v9에서는 `geckodriver`와 `edgedriver`가 자체 `@wdio/logger` 복사본을 가져왔고, 그 두 번째 복사본이 `outputDir`의 로그 파일을 비웠습니다. `npm ls @wdio/logger`를 실행하세요. 모든 복사본이 버전 10이어야 합니다. 여전히 버전 9에 의존하는 플러그인이나 서비스도 같은 영향을 줍니다.

[드라이버 업그레이드 노트](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3)에 모든 변경 사항이 나와 있습니다. 다음 변경 사항이 WebdriverIO 프로젝트에 영향을 줄 수 있습니다:

- 드라이버 다운로드는 `HTTPS_PROXY`와 `HTTP_PROXY`를 사용합니다. v9에서는 `geckodriver`와 `edgedriver` 다운로드가 이를 무시했습니다. 환경에 프록시가 설정되어 있지만 드라이버 CDN에 직접 접근해야 한다면, 해당 호스트를 `NO_PROXY`에 추가하세요.
- `geckodriver`는 더 이상 `GECKODRIVER_FILEPATH`를 읽지 않습니다. `GECKODRIVER_PATH`를 사용하세요.
- `wdio:edgedriverOptions`와 `wdio:safaridriverOptions`는 `wdio:chromedriverOptions`처럼 `spawnOpts`를 받습니다.

## 브라우저 다운로드 {#browser-downloads}

v9에서는 WebdriverIO가 Chrome, Chromium, Chromedriver zip 파일을 직접 압축 해제했습니다. v10에서는 Linux와 macOS에서 시스템 `unzip` 명령을 사용합니다(Windows에서는 `tar.exe` 또는 PowerShell). `node:24-slim` 같은 slim Docker 이미지에는 이것이 없으므로 설치하세요. [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser)를 참고하세요.

v9에서는 Chrome, Chromium, Firefox, Chromedriver 다운로드가 `HTTPS_PROXY`와 `HTTP_PROXY`를 사용했습니다. v10에서는 프로젝트에 `proxy-agent`가 설치되어 있거나 Node.js가 `NODE_USE_ENV_PROXY=1`로 실행될 때만 이를 사용합니다. 프록시 변수가 설정되어 있지만 다운로드가 이를 무시하게 될 경우 WebdriverIO가 경고를 기록합니다. [브라우저 및 드라이버 다운로드용 프록시](/docs/proxy#proxy-for-browser-and-driver-downloads)를 참고하세요.

## `setGlobalDispatcher`를 사용한 프록시 {#proxy-with-setglobaldispatcher}

WebdriverIO v10은 `undici` 8을 사용합니다. v9에서는 `undici` 6을 사용했습니다. 설정에서 직접 설치한 `undici`의 `setGlobalDispatcher`를 호출한다면 해당 패키지를 버전 8로 업데이트하세요. WebdriverIO는 `undici` 6 또는 7.27 미만의 `undici` 7이 설정한 dispatcher를 인식하지 못합니다. 그러면 요청이 아무 오류 없이 해당 프록시를 건너뜁니다.

## Windows의 Chrome 프로필 {#chrome-profile-on-windows}

v9에서는 capabilities에 `--user-data-dir`이 설정되지 않은 경우, Windows의 테스트러너 워커가 `outputDir`(또는 임시 폴더)에 있는 `wdio-chrome-<worker id>-<time>` 프로필 폴더를 Chrome에 지정했습니다. 이 폴더는 실행 후에도 디스크에 남았고, 한 워커의 두 세션(예: 멀티리모트 워커의 인스턴스들)이 같은 폴더를 받을 수 있었습니다.

v10에서는 WebdriverIO가 프로필 폴더를 추가하지 않습니다. Linux와 macOS에서처럼, ChromeDriver가 `reloadSession()` 후에도 각 세션에 시스템 임시 폴더의 고유한 임시 프로필을 부여합니다. 프로필을 보존하려면(예: 그 안의 `Crashpad` 크래시 덤프), 직접 `--user-data-dir`을 설정하세요. WebdriverIO는 이를 절대 변경하거나 삭제하지 않습니다. 세션마다 고유한 폴더를 지정하세요. 설정 파일의 capabilities는 런처가 한 번만 읽으므로, 각 워커에서 실행되는 `beforeSession`에서 폴더를 설정하세요:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

이 폴더들은 실행 후에도 디스크에 남습니다. 더 이상 필요하지 않으면 삭제하세요.

멀티리모트 설정에서는 `capabilities`에 인스턴스마다 하나의 항목이 있으므로, 각 `capabilities[name].capabilities`에 대해 같은 작업을 하세요. W3C capabilities에서는 `capabilities.alwaysMatch`를 사용하세요.

## 멀티리모트 전역 변수 {#multi-remote-global}

소문자 `multiremotebrowser` 전역 변수가 `@wdio/globals`와 `eslint-plugin-wdio`의 전역 변수에서 모두 제거되었습니다. `multiRemoteBrowser`를 사용하세요.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

capabilities 안의 `specs`와 `exclude`는 더 이상 읽히지 않습니다. `wdio:specs`와 `wdio:exclude`를 사용하세요.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

최상위 설정 키는 그대로 `specs`와 `exclude`입니다. capability에 남아 있는 접두사 없는 목록은 해당 capability의 파일을 선택하지 않습니다. 그러면 해당 capability는 최상위 `specs`와 `exclude`를 사용합니다.

Sauce Labs 옵션 타입에서 `tunnelIdentifier`와 `parentTunnel` 별칭이 제거되었습니다. `tunnelName`과 `tunnelOwner`를 사용하세요.

## `--shard` {#--shard}

`--shard`는 1부터 시작합니다. v9에서는 `--shard 0/4`가 spec을 하나도 실행하지 않고 통과했고, `--shard 0/1`은 모든 spec을 실행했습니다. 이제 둘 다 `the "shard.current" value has to be an integer between 1 and "shard.total"`로 실패합니다. 0부터 시작하는 인덱스를 쓰는 CI 매트릭스는 1부터 4를 사용해야 합니다.

## TypeScript {#typescript}

`webdriverio`가 export하던 `Element`, `MultiRemoteBrowser`, `MultiRemoteElement` 타입이 제거되었습니다. 전역 `WebdriverIO` 네임스페이스를 사용하세요.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement`는 이제 `then`을 선언하고, `ChainablePromiseArray`는 `then`, `catch`, `finally`를 선언합니다. 체이닝 가능한 타입은 `await` 이전의 값을 나타냅니다. 이들은 더 이상 await된 값과 맞지 않습니다:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

await된 값은 `WebdriverIO.Element` 또는 `WebdriverIO.ElementArray`로 타입 지정하세요:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

두 체이닝 가능한 타입 모두 이제 `T extends PromiseLike<unknown>`에 일치합니다. `PromiseLike`를 검사하는 조건부 타입은 `$()`와 `$$()`에 대해 v9와 다른 분기를 탑니다. 예를 들어 `Awaited<ChainablePromiseElement>`는 이제 `WebdriverIO.Element`이고, `Awaited<ChainablePromiseArray>`는 `WebdriverIO.ElementArray`입니다.

await하지 않은 `$$()`의 속성 타입이 바뀌었습니다. 쿼리가 resolve되기 전에도 즉시 사용할 수 있으므로 `await`나 `.then()` 없이 읽으세요:

| 속성 | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | promise가 아닌 부모 (아래 참고) |
| `foundWith` | 없음 | 리스트를 찾은 명령, 예: `$$` 또는 `custom$$` |
| `props` | 없음 | 해당 명령의 추가 인수 |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

`$('form').$$('input')` 같은 체이닝된 쿼리에서 `parent`는 리스트가 resolve될 때까지는 체이닝 가능한 `$('form')`이고, 그 이후에는 resolve된 요소입니다. `parent`를 요소로 사용하기 전에 리스트를 await하세요.

런타임에서 `$$()` 리스트에 대한 `filter()`, `filterSeries()`, `slice()`는 일반 배열이 아니라 요소 리스트를 반환합니다. 결과는 원본 리스트의 `selector`, `foundWith`, `parent`, `props`를 유지합니다. v9에서는 `filter()`가 이 속성들이 없는 일반 배열을 반환했습니다. 타입에는 아직 이것이 반영되지 않았습니다. `filter()`와 `filterSeries()`는 `Promise<WebdriverIO.Element[]>`를, `slice()`는 `WebdriverIO.Element[]`를 반환하도록 선언되어 있으므로, 결과에서 이 속성들을 읽으면 TypeScript가 오류를 보고합니다.

WebdriverIO는 파생된 리스트 자체에 대해 쿼리를 다시 실행하지 않습니다. 끝을 넘는 인덱스는 추가 일치를 기다리지 않으며, 필터가 제외한 요소를 반환하지도 않습니다. 멤버는 여전히 원본 쿼리의 요소이며, 원래의 `selector`와 `index`를 가집니다. 멤버가 stale 상태가 되면 WebdriverIO는 원본 쿼리에서 해당 인덱스로 다시 가져오는데, 페이지가 바뀌었다면 다른 요소일 수 있습니다. 리스트의 속성으로부터 리스트의 쿼리를 다시 실행하는 코드(예: `parent[foundWith](selector, ...props)`)는 필터링된 리스트가 아니라 전체 리스트를 받습니다.

배포되는 패키지는 `typeScriptVersion`을 이 저장소가 컴파일에 사용하는 TypeScript 버전과 같은 6.0.3으로 설정합니다.

`browser.mock()`은 `urlpattern-polyfill`의 `URLPattern`과 네이티브 `URLPattern`(Node.js 24에서 전역이며 TypeScript 6의 `dom` 라이브러리로 타입 지정됨)을 받습니다.

TypeScript 6은 `"moduleResolution": "node"`와 `"baseUrl"`을 deprecated로 지정하고, `strict`를 기본값으로 만듭니다. `create-wdio`는 이제 ESM 프로젝트에 `"moduleResolution": "bundler"`를, CommonJS 프로젝트에 `"NodeNext"`를 생성합니다. 기존 프로젝트에서 TypeScript를 업데이트한다면 `tsconfig.json`에서 이 옵션들을 변경하세요.

ESM 프로젝트의 경우:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

CommonJS 프로젝트의 경우, `create-wdio`처럼 두 옵션 모두 `NodeNext`를 사용하세요:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6은 또한 `types`의 기본값을 `[]`로 바꾸므로, 설치된 모든 `@types/*` 패키지를 더 이상 로드하지 않습니다. `tsconfig.json`에 `types` 목록이 없으면 Mocha의 `describe`, `it` 같은 전역 변수가 `Cannot find name`으로 실패합니다. `create-wdio`처럼 테스트에서 사용하는 타입 패키지를 나열하세요. 예를 들어 Mocha의 경우:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest`는 `compilerOptions.target`과 `compilerOptions.lib`를 `es2024`로 작성합니다. 해당 파일의 타입 검사에는 TypeScript 5.7 이상이 필요합니다. 설정과 테스트를 실행하는 `tsx`는 타입 검사를 하지 않으므로, 이전 컴파일러는 직접 `tsc`를 실행할 때만 문제가 됩니다.

기존 `tsconfig.json`은 다시 작성되지 않습니다. 다른 설정을 extends하는 생성된 설정은 부모의 `target`과 `lib`를 유지합니다.

`afterAssertion` 훅에서 `params.result`의 타입은 이제 matcher가 제공하는 그대로 `{ pass, message }`입니다. v9에서는 타입이 `{ result, message }`였지만, 런타임에서 `params.result.result`는 항상 `undefined`였습니다. `params.result.pass`를 읽으세요:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass`는 `.not`을 사용한 경우에도 값이 기대값과 일치할 때 `true`입니다. 따라서 `.not`에서는 `pass`가 `false`일 때 assertion이 통과합니다. 훅은 테스트가 `.not`을 사용했는지 알려주지 않습니다.

## 명령 훅 {#command-hooks}

요소 명령은 `beforeCommand`와 `afterCommand` 훅을 명령의 인수와 함께 한 번 실행합니다. v9에서는 2~3번 실행했고, 첫 번째 호출은 `args`로 `[]`를 받았습니다. 다른 명령 안에서 실행되는 명령(예: `getText` 안의 `getElementText`)은 여전히 자체 훅 쌍을 가집니다. `emit` 이벤트 함수에 대해서는 훅이 실행되지 않습니다. 명령을 세거나 시간을 측정하는 훅은 각 명령을 한 번씩만 봅니다.

요소 명령의 경우 `beforeCommand`는 WebdriverIO가 요소를 기다리기 전에 실행되므로, 그 시점에는 요소가 아직 없을 수 있습니다. `afterCommand`는 대기와 재시도 이후에, 마지막 시도의 결과나 오류와 함께 실행됩니다. 찾은 요소가 필요한 훅은 `afterCommand`를 사용합니다.

`overwriteCommand()`로 변경한 명령과 promise에 대한 체이닝된 쿼리(`$('a').$('b')`)는 여전히 훅을 여러 번 실행할 수 있습니다.

## 리포터 {#reporters}

브라우저의 `result` 이벤트는 `client:afterCommand`로 리포터에 전달됩니다. 해당 페이로드와 `AfterCommandArgs` 타입에는 더 이상 `name` 속성이 없습니다. 대신 `command`를 읽으세요. 커스텀 명령은 이미 `command`를 보냈습니다.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Cucumber와 커스텀 리포터 {#custom-reporters-with-cucumber}

순차 실행에서 Cucumber는 이제 각 스텝 이후에(`scenarioLevelReporter`를 사용하면 각 시나리오 이후에) `test:end`를 보내므로, Mocha나 Jasmine처럼 `onTestEnd`가 실행됩니다. `scenarioLevelReporter`에서 Cucumber가 다시 실행하는 시나리오 시도는 `onTestRetry`로 끝나며 `onTestEnd`를 받지 않습니다. 테스트에 대한 작업은 `onTestEnd`에서, 그러한 시도에 대한 작업은 `onTestRetry`에서 마무리하세요. Cucumber가 `onTestEnd`를 보내지 않았기 때문에 이 작업을 `onTestEnd`뿐 아니라 `onTestPass`나 `onTestFail`에서도 하던 리포터는 이제 작업을 2번 하게 됩니다.

Cucumber가 다시 실행하는 시도에서 실패한 스텝은 이제 `onTestFail`이 아니라 `onTestRetry`를 호출합니다. WebdriverIO는 `onSuiteRetry`를 호출하기 전에 해당 시도를 `this.counts`에서 제거합니다. [커스텀 리포터](/docs/customreporter)를 참고하세요.

### Allure {#allure}

`@wdio/allure-reporter`의 `addEnvironment(name, value)`가 제거되었습니다. 아무 효과가 없었기 때문입니다. 환경 행은 Allure 리포터 옵션의 [`reportedEnvironmentVars`](/docs/allure-reporter)로 설정하세요.

### JSON 리포터 {#json-reporter}

`state.failed`는 재시도된 테스트의 마지막 시도만 셉니다. v9에서는 실패한 각 시도를 셌습니다. Mocha `retries`, `scenarioLevelReporter`와 함께 쓰는 Cucumber `retry`, Vitest `retry`에서는 이전 시도들이 `state: 'failed'`와 `retried: true`로 `suites[].tests`에 남아 있습니다. 스크립트에서 테스트를 셀 때는 이를 건너뛰세요. 스텝 레벨의 Cucumber `retry`에서는 이전 시도들이 파일에 없습니다. Vitest에서는 재시도된 시도의 훅과, 오류가 테스트의 실패가 된 훅은 `state.failed`에 포함되지 않습니다.

### JUnit 리포터 {#junit-reporter}

멀티리모트 실행에서 테스트 케이스의 `classname`과 `capabilities` 속성은 각 인스턴스와 그 브라우저의 이름을 포함합니다. 예: `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. v9에서는 이 부분이 비어 있었습니다(`.a_test_case`). 이 값에 대한 필터를 업데이트하세요. CI 도구에서 이 테스트들의 테스트 히스토리가 한 번 새로 시작됩니다.

### Cucumber JSON 리포터 {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter`가 [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter)로 WebdriverIO 저장소에 통합되었습니다. 커뮤니티 패키지는 v9 전용이며, `@wdio/reporter` 9와 `@wdio/logger` 9를 설치합니다.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']`는 그대로입니다. WebdriverIO가 그 이름에 대해 `@wdio/cucumberjs-json-reporter`를 로드합니다. 스텝 파일의 import를 바꾸세요:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

옵션은 동일합니다. JSON 파일은 Cucumber JSON 형식을 더 충실히 따릅니다. 이 파일을 읽는 도구와 스크립트를 확인하세요:

- 시나리오 `id`는 Cucumber JSON 형식처럼 `<feature id>;<scenario id>`이며, `Rule:` 안의 시나리오는 `<feature id>;<rule id>;<scenario id>`입니다. 이전에는 각 부분 사이에 구분자가 없었습니다.
- feature `id`는 Cucumber JSON 형식처럼 `:`와 `/` 같은 문자를 유지합니다(공백만 `-`가 됩니다). JSON 파일 이름은 바뀌지 않지만, 200바이트를 넘는 feature 부분(예: 비ASCII 문자가 많은 경우)은 잘리고 해시로 끝나며(Linux는 파일 이름에 255바이트를 허용), `con` 같은 Windows 장치 이름은 `_`로 시작합니다.
- feature와 시나리오의 `keyword`는 Cucumber JSON 형식처럼 파일의 키워드(예: `Scenario Outline` 또는 `Fonctionnalité`)입니다. 이전에는 항상 `Feature`와 `Scenario`였습니다.
- 시나리오와 스텝에 `line`이 있습니다.
- 태그는 Cucumber JSON 형식처럼 `{ name, line }`이며, 시나리오의 태그는 feature 파일의 줄 번호를 받습니다. 이전에는 `location`, `id` 또는 `astNodeId`(실행할 때마다 무작위)가 있는 Cucumber 내부 객체였고, 시나리오의 태그에는 줄 번호가 없었습니다.
- 훅은 `hidden: true`이고 `name`이 없는 스텝입니다. 이전에는 훅의 `name`이 비어 있었습니다.
- doc string 인수는 `{ content, line }`입니다. 이전에는 doc string의 텍스트였습니다.
- Cucumber가 건너뛴 훅(실패한 훅 이후의 훅, 또는 `'skipped'`를 반환하는 훅)은 `skipped` 상태이고, `'pending'`을 반환하는 훅은 Cucumber JSON 형식처럼 `pending`입니다. 이전에는 `passed`였습니다.
- 모호한 스텝의 상태는 Cucumber JSON 형식처럼 `ambiguous`이며, `error_message`에 일치하는 스텝 정의가 나열됩니다. 이전에는 이유 없이 `skipped`였거나, `cucumberOpts.failAmbiguousDefinitions`에서는 `failed`였습니다.
- 정의되지 않은 스텝의 상태는 `undefined`입니다. 이전에는 `failed`였거나, `cucumberOpts.ignoreUndefinedDefinitions`에서는 `pending`이었습니다.
- Cucumber가 다시 실행하는 시나리오(`cucumberOpts.retry`)는 마지막 시도의 스텝만 가집니다. 이전에는 모든 시도의 스텝을 가졌습니다.
- `cucumberOpts.tagsInTitle`에서는 feature와 시나리오 이름, id, 파일 이름에 태그가 없습니다.
- 워커가 여러 feature 파일을 실행할 때(그룹화된 spec), 리포터는 feature마다 하나의 파일을 씁니다. 이전에는 모든 시나리오가 첫 번째 feature의 파일에 들어갔습니다.
- 멀티리모트 세션에서는 메타데이터가 첫 번째 인스턴스에서 나옵니다.

다음 항목들은 이전에 누락되었거나 잘못되어 있었습니다: `*` 스텝, `But` 스텝의 키워드, WebdriverIO `before` 훅의 첨부 파일, `text/plain`으로 첨부된 객체(`[object Object]`가 아니라 JSON 텍스트), `application/json`으로 첨부된 JSON 문자열(그대로 유지되며 두 번 인코딩되지 않음). 스텝 키워드는 feature 파일의 `# language:` 헤더를 따르고, 그 다음 `cucumberOpts.language`를 따릅니다(리포터의 `language` 옵션은 `cucumberOpts.language`가 설정되지 않은 경우에만). `cucumberOpts.scenarioLevelReporter: true`에서는 리포터가 파일을 쓰지 않고 경고를 기록합니다. 이 형식에는 스텝이 필요하기 때문입니다.

### 비디오 리포터 {#video-reporter}

`wdio-video-reporter`가 [`@wdio/video-reporter`](/docs/video-reporter)로 WebdriverIO 저장소에 통합되었습니다. 커뮤니티 패키지는 v9 전용이며, `@wdio/reporter` 9와 `@wdio/logger` 9를 설치합니다.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

커뮤니티 패키지는 ffmpeg를 직접 설치했습니다. `@wdio/video-reporter`는 그렇지 않습니다. 테스트를 실행하는 각 머신(CI와 Docker 이미지 포함)에 [ffmpeg를 설치](/docs/video-reporter#install-ffmpeg)하거나, `ffmpegPath` 옵션 또는 `FFMPEG_PATH` 환경 변수를 설정하세요. ffmpeg가 없으면 리포터는 경고를 기록하고 비디오를 만들지 않습니다.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']`는 그대로입니다. WebdriverIO가 그 이름에 대해 `@wdio/video-reporter`를 로드합니다. `wdio-video-reporter`에서의 import를 `@wdio/video-reporter`로 바꾸세요. 옵션은 동일하며, 다음이 변경되었습니다:

- `snapshotCommands`는 W3C WebDriver 엔드포인트의 마지막 부분을 사용합니다. 이전 기본값에는 `buttonup`, `moveto`, `keys`, `accept_alert` 같은 JSON Wire Protocol 이름도 있었습니다. 이 이름들은 v10 명령과 절대 일치하지 않습니다. [기본 목록](/docs/video-reporter#snapshotcommands)의 이름(예: `actions`, `value`, `accept`)을 사용하세요.
- WebDriver BiDi 세션에서는 리포터가 `url`, `back`, `forward`, `refresh`, `actions` 이후에도 프레임을 찍습니다.
- WebDriver BiDi 세션에서는 리포터가 WebDriver BiDi로 프레임을 찍고, 다음 명령은 이전 명령의 프레임을 기다리므로(Chrome에서 약 50~70ms), 각 프레임이 해당 명령의 페이지를 보여줍니다. 이전에는 Chrome에서 WebDriver BiDi 탐색 시작 시점의 스크린샷 때문에 테스트가 10초 동안 기다릴 수 있었습니다.
- 멀티리모트 세션에서는 첫 번째 인스턴스의 명령만 프레임을 찍습니다. 이전에는 각 인스턴스의 명령이 첫 번째 인스턴스의 프레임을 찍었습니다.
- `GET` 명령은 페이지를 읽기만 하므로 `recordAllActions`를 제외하면 프레임을 만들지 않습니다. 이전에는 `getUrl`, `getSize`, `getValue`가 프레임을 만들었는데, 해당 엔드포인트의 마지막 부분(`url`, `rect`, `value`)이 `snapshotCommands`에 있었기 때문입니다.
- 비디오 파일 이름의 날짜는 모든 머신에서 `YYYY-MM-DD--HH-MM-SS-mmm`입니다. 이전에는 머신의 로케일을 따랐습니다.
- `videoFormat`은 `webm`(기본값)과 `mp4`를 받습니다. 이전에는 `videoFormat: 'default'`가 mp4 비디오를 만들었지만, 이제는 경고를 기록하고 webm 비디오를 만듭니다. `videoFormat: 'mp4'`를 사용하세요.
- Allure 리포터에서 비디오가 없는 테스트는 더 이상 빈 비디오 첨부 파일을 받지 않습니다.

### HTML 리포터 {#html-reporter}

`wdio-html-nice-reporter`가 [`@wdio/html-reporter`](/docs/html-reporter)로 WebdriverIO 저장소에 통합되었습니다. 이전 패키지는 v9 전용입니다.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

리포터 이름은 `html`입니다. `reporters`의 이름과 import를 바꾸세요:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

옵션은 동일합니다. 다음 사항도 변경하세요:

- `ReportEvents`는 `@wdio/html-reporter`에서 가져옵니다. 여전히 `@rpii/wdio-report-events`를 사용하는 테스트도 동작합니다. 둘 다 같은 이벤트를 보내기 때문입니다.
- 커맨드라인 스크립트는 `node_modules/@wdio/html-reporter/build/makeReport.js`입니다. 이전에는 `node_modules/wdio-html-nice-reporter/lib/makeReport.js`였습니다.
- Cucumber에서 리포트는 스텝이 아니라 시나리오를 세며, 재시도된 시나리오는 마지막 시도만 셉니다.
- `makeReport.js` 스크립트는 완전한 리포트를 만들지 못하면 종료 코드 1로 끝나므로, CI 스텝이 이제 실패할 수 있습니다. 이전에는 항상 0으로 끝났습니다. 이제 폴더 인수를 사용하고, 세 번째 인수로 리포트 제목을 받으며, `CI`가 설정되어 있으면 브라우저를 열지 않습니다.
- JSON 파일에는 자격 증명이 없습니다. `info`는 리포트가 사용하는 필드만 유지하고, `info.capabilities`는 브라우저, 플랫폼, 기기의 이름만 유지합니다. suite에는 `hooksAndTests`가 없으며, `info.retry`는 spec 파일의 시도 번호입니다. 이 파일을 읽는 스크립트를 확인하세요.

## `$`는 엄격합니다 {#-is-strict}

`$`는 이제 __정확히 하나의__ 요소를 나타냅니다. 선택자가 둘 이상의 요소로 resolve되면, 명령은 첫 번째 일치 항목을 조용히 사용하는 대신 `StrictSelectorError`를 발생시킵니다:

```js
// v9 — 버튼이 12개 있어도 첫 번째 버튼을 클릭함
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

이는 [Playwright locator](https://playwright.dev/docs/locators#strictness)와 같습니다. Cypress는 다릅니다. Cypress의 쿼리는 여러 요소로 resolve될 수 있으며, 기본적으로 여러 요소 대상을 거부하는 것은 [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) 같은 액션 명령입니다. 조용히 여러 요소로 resolve되는 선택자는 거의 항상 잠재적인 버그입니다. 오늘은 통과하지만, 누군가 페이지에 두 번째 버튼을 추가하는 순간 잘못된 요소와 상호작용하게 됩니다.

이 규칙은 체인의 모든 단계(`$('form').$('input')`)와 `$`가 받는 모든 선택자 유형에 적용됩니다. 문자열 선택자(shadow DOM을 관통하는 선택자 포함), JS 함수, 모바일 선택자, 커스텀 전략 참조가 모두 해당됩니다.

### 바뀌지 않은 것 {#what-did-not-change}

- `$$`는 여전히 0개 이상의 요소를 반환합니다.
- 전용 헬퍼 명령인 `custom$`, `shadow$`, `react$`는 엄격하지 않습니다. 이들의 `$$` 버전과 마찬가지로 여전히 첫 번째 일치 항목을 반환합니다.
- 아무것도 일치하지 않는 선택자는 여전히 지연 resolve되는 요소를 반환하므로, `waitForExist`와 [자동 대기](/docs/autowait)는 이전과 같이 동작합니다.
- `$(await browser.getActiveElement())`처럼 요소 참조를 전달하면 항상 단일 노드를 가리키므로 검사하지 않습니다.

### 스위트를 점검하는 방법 {#how-to-audit-your-suite}

이를 위한 codemod는 없습니다. 두 번째 일치가 버그인지 의도된 것인지는 여러분만 판단할 수 있습니다. 실용적인 두 가지 접근 방법이 있습니다:

1. __스위트를 실행하세요.__ 모든 위반은 선택자와 일치 개수와 함께 오류를 발생시키며, 보통 그 자리에서 바로 고치기에 충분합니다.
2. __광범위한 선택자를 미리 확인하세요.__ 페이지 객체의 일반적인 `$(...)` 각각에 대해, 실제로 몇 개의 요소와 일치하는지 출력해 보세요:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')`이 너무 광범위함
   ```

그런 다음 선택자를 좁히거나(가급적 `$('button=Submit')` 또는 `$('aria/Submit')` 같은 사용자 관점의 쿼리로, [선택자](/docs/selectors) 참고), 첫 번째 일치 항목을 원한다는 것을 명시적으로 표현하세요:

```js
await $('button[type="submit"]').click()
// ...또는 정말로 첫 번째 것을 의도한 경우
await $$('button')[0].click()
```

### 비활성화하기 {#opting-out}

단일 쿼리의 경우:

```js
await $('button', { strict: false }).click()
```

프로젝트 전체에서 v9 동작으로 되돌리려면:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

요소는 어떻게 쿼리되었는지를 기억하므로, stale 요소 참조 이후나 `waitForExist`를 통해 다시 가져올 때도 원래 호출의 엄격함을 유지합니다.

:::info

내부적으로 엄격한 `$`는 `findElement` 대신 `findElements` 요청을 보냅니다. 일치 개수를 세는 것이 규칙을 강제하는 유일한 방법이기 때문입니다. 어느 쪽이든 왕복은 한 번이지만, `findElement` 명령을 기준으로 동작하는 커스텀 서비스와 WebDriver mock에서는 이 차이가 드러납니다.

:::

## 링크 텍스트 선택자 {#link-text-selectors}

WebDriver BiDi 세션에서 `=text`와 `*=text`는 이제 WebDriver Classic처럼 링크에만 일치합니다. v9의 BiDi 세션에서는 해당 텍스트를 가진 다른 요소(예: `<button>`)에도 일치했습니다. 이런 선택자는 이제 요소를 찾지 못합니다. 다른 요소에 대해서는 태그를 지정하거나 접근 가능한 이름(accessible name)을 사용하세요:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save`도 동작합니다. [선택자](/docs/selectors)를 참고하세요.

## `await` 이전의 요소 리스트 {#element-lists-before-await}

v10부터 `$$()`는 [`ElementArray`](/docs/api/browser/$$)를 반환합니다. 이는 `await`할 수 있는 실제 배열입니다. v9에서는 await하지 않은 `$$()`가 promise였습니다.

| `await` 이전의 `$$('li')` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | 함수 | 리스트가 로드될 때까지 함수 |

리스트가 로드될 때까지 `length`는 promise이며, `[...list]`, `Array.from(list)`, `for...of`는 `Cannot synchronously iterate over an element list that has not resolved yet` 오류를 발생시킵니다.

`custom$$`, `shadow$$`, `react$$`, 그리고 멀티리모트 브라우저의 `$$()`도 마찬가지입니다. await하지 않은 `$()`는 여전히 promise입니다.

`await`는 로드되고 `then`이 없는 같은 리스트를 돌려줍니다. 그러면 `length`는 숫자가 되고, `for...of`, `[...list]`, `Array.from()`이 동작합니다. `await` 이전에는 `for await`, 인덱스(`$$('li')[0]`), `at()`, `slice()`, 비동기 반복 메서드(`map`, `filter`, `forEach`, ...)를 사용할 수 있습니다. 이 메서드들은 promise를 반환합니다. 인덱스를 읽기 전에 `filter()`의 결과를 `await`하세요.

`$$(selector)` 리스트의 끝을 넘는 인덱스는 `await` 이후에도 `undefined`가 아닙니다. `await` 이전의 `$$('li')[5]`처럼, 리스트가 그 인덱스에 도달하기를 기다리는 요소입니다. `isExisting()`은 `false`를 반환하고, `getText()` 같은 명령은 `Index out of bounds` 오류를 발생시키며, 둘 다 `waitforTimeout` 이후에 일어납니다. v9에서는 `(await $$('li'))[5]`가 `undefined`였습니다. 따라서 `if (list[5])`는 항상 참이고, `list.at(5)`는 절대 `undefined`가 아닙니다. 기다리지 않는 `length`와 인덱스를 비교하세요:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

`await` 이후에는 음수 인덱스와, `slice()` 또는 `filter()`에서 나온 리스트가 끝을 넘으면 `undefined`를 반환합니다. `await` 이전에는 0 이상의 정수 인덱스를 쓴 `list[i]`와 `at()`이 promise를 반환하며, 이는 항상 truthy입니다.

값이 `Promise`일 때만 await하거나, `await` 없이 `length`를 읽는 코드는 오류를 발생시키지 않습니다. 길이로 promise를 읽게 됩니다. `list.length > 0`과 `for (let i = 0; i < list.length; i++)` 같은 루프는 `false`로 보지만, `if (list.length)`와 `list.length !== 0`은 `true`로 봅니다. 항상 값을 `await`하세요. 이미 로드된 값에 `await`하면 그 값이 그대로 반환됩니다:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## 레거시 명령 시그니처 {#legacy-command-signatures}

v9에서는 이전의 위치 인수 형식을 여전히 받아들이고 경고를 표시했습니다. v10은 옵션 객체만 받습니다.

v10 [codemod](https://github.com/webdriverio/codemod)는 세 번째 인수가 boolean인 `addCommand`와 `overwriteCommand`, `getHTML(true)`와 `getHTML(false)`, 그리고 필터가 문자열이거나 요소가 하나인 배열인 `getCookies`를 다시 작성합니다. 이름이 둘 이상인 `getCookies` 호출은 변경하지 않고 그대로 둡니다. 하나의 필터는 하나의 이름에만 일치하기 때문입니다.

먼저 codemod를 설치하세요. WebdriverIO는 이에 의존하지 않습니다.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

TypeScript 파일에는 `--parser=tsx`를 사용하세요.

### `addCommand`와 `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

boolean 세 번째 인수는 TypeScript 오류입니다. 런타임에는 다음 오류가 발생합니다:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto`와 `instances`는 같은 옵션 객체에 넣습니다. 명령을 브라우저에 연결하려면 세 번째 인수를 생략하세요.

### `getCookies` {#getcookies}

문자열 및 문자열 배열 필터는 거부됩니다. [쿠키 필터 객체](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter)를 전달하세요. 한 번의 호출은 하나의 이름만 필터링합니다. 다른 이름은 다시 호출하세요.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

인수 없는 `getCookies()`는 여전히 페이지에서 보이는 모든 쿠키를 반환합니다.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

인수 없는 `getHTML()`은 여전히 요소 자체의 태그를 포함합니다.

### `newWindow` {#newwindow}

`windowName`과 `windowFeatures`가 제거되었습니다. 이들은 WebDriver Classic에만 적용되었습니다. 명령은 여전히 `type`을 받습니다:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

탭을 열려면 `type: 'tab'`을 사용하세요.

WebDriver BiDi 세션에서 `newWindow()`는 새 [browsing context](/docs/api/browsingContext)를 반환하며, 그곳으로 전환하지 않습니다. v9에서는 전환했습니다. 따라서 `newWindow()` 이후의 `browser.closeWindow()`는 이제 새 탭이 아니라 첫 번째 탭을 닫습니다. 새 탭에 대한 명령은 `newWindow()`가 반환한 context에서 실행하고, 해당 context의 `closeWindow()`로 닫으세요:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

TypeScript에서 결과 타입은 `WebdriverIO.BrowsingContext | { handle, type }`입니다. WebDriver Classic 세션은 윈도우 핸들을 반환하기 때문입니다. BiDi 세션에서는 타입을 좁히세요: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

브라우저는 첫 번째 탭에 머뭅니다. 첫 번째 탭으로 돌아가던 `switchWindow()` 호출은 제거하세요. BiDi 세션에서는 `switchWindow`가 오류를 발생시킵니다. browsing context 모델은 [`switchToFrame`](#switchtoframe)을 참고하세요.

### `startActivity` {#startactivity}

옵션 객체만 받습니다. `appWaitPackage`, `appWaitActivity`, `optionalIntentArguments`가 제거되었습니다. 이들은 제거된 Appium HTTP 엔드포인트에만 적용되었습니다. `mobile: startActivity`는 이들을 받지 않으며, 전달하면 오류가 발생합니다.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## 제거된 명령 {#removed-commands}

`browser.throttle`과 deprecated된 `touchAction` 명령이 제거되었습니다.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | 터치 포인터를 사용하는 [Actions API](/docs/api/browser/action), 또는 모바일 명령 [`tap`](/docs/api/mobile/tap)과 [`swipe`](/docs/api/mobile/swipe) |

Actions API를 사용한 터치 제스처:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## date, time, range, color 입력의 `setValue` {#setvalue-on-date-time-range-and-color-inputs}

`range`, `date`, `datetime-local`, `month`, `week`, `time`, `color` 타입의 input에서 `setValue`는 이제 값을 직접 설정하고 `input`과 `change` 이벤트만 발생시킵니다. v9에서는 input을 비우고 키를 입력했기 때문에, 날짜 형식이 브라우저의 로케일을 따랐습니다.

input의 형식에 맞는 값을 전달하세요. 브라우저가 파싱할 수 없는 값은 `The browser rejected the value "<value>" for this input, which keeps its previous value.` 오류를 발생시키며, range input에 빈 값을 넣어도 마찬가지입니다:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

날짜는 `2026-10-04`, 시간은 `14:30`, 색상은 `#rrggbb`, range는 숫자를 사용하세요. 이 input들에서 키 이벤트를 기다리는 앱이나 테스트는 아무 이벤트도 받지 못합니다.

## `uploadFile` {#uploadfile}

`browser.uploadFile()`이 제거되었습니다. 이 명령은 로컬 파일을 zip으로 압축해 Selenium `file` 엔드포인트에 전송했는데, 이 엔드포인트는 WebDriver나 WebDriver BiDi의 일부가 아닙니다. 파일 input은 [`element.setFiles()`](/docs/api/element/setFiles)로 설정하세요.

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles`는 BiDi 세션이 필요합니다. 경로는 브라우저가 엽니다. 상대 경로는 `process.cwd()` 기준으로 resolve됩니다. Selenium Grid 파일 스테이징은 v10에 포함되지 않습니다. 노드에 바이트를 전송하기 위해 `uploadFile`에 의존하던 스위트는 브라우저가 읽을 수 있는 위치에 파일을 둔 다음 `setFiles`를 호출해야 합니다.

classic 로컬 세션에서는 `element.setValue('/local/path')`가 여전히 로컬 브라우저가 이미 볼 수 있는 경로를 입력합니다. Grid를 직접 호출하는 사용자를 위한 원시 Selenium 엔드포인트는 `browser.file()`로 남아 있습니다.

## `executeAsync` {#executeasync}

`browser.executeAsync`와 `element.executeAsync`가 제거되었습니다. [`execute`](/docs/api/browser/execute)에 `async` 함수를 전달하세요. 함수의 반환값(반환된 promise 포함)이 명령의 결과입니다. `script` 타임아웃은 WebDriver BiDi 세션에서도 여전히 적용됩니다. 더 오래 실행되는 스크립트는 `script timeout` 오류로 실패합니다. [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout)(기본값 180초)보다 긴 `script` 타임아웃을 쓰려면 둘 다 늘리세요.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

WebDriver `done` 콜백은 제거하세요. 마지막 인수로 그 콜백을 기대하던 문자열 스크립트는 대신 promise를 반환해야 합니다. 런타임에서 `executeAsync`는 함수가 아닙니다.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame`은 더 이상 공개 명령이 아닙니다.

WebDriver BiDi 세션에서는 `switchFrame`과 `switchWindow`가 오류를 발생시킵니다. 탭, 윈도우, 프레임은 여러분이 보유하는 `WebdriverIO.BrowsingContext`입니다. `browser.url()`은 세션의 초기 최상위 context를 탐색하고 그것을 반환합니다. `browser.newWindow()`는 새 context를 반환하며 그곳으로 전환하지 않습니다. `context.frame()`은 자식 프레임을 반환합니다. `context.parent`는 해당 context를 연 프레임입니다.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url`은 문서 URL 문자열입니다. 보유한 context는 `context.navigate(url)`로 탐색하세요. `browser.url()`의 로드 메타데이터는 `context.request`입니다.

Classic 세션에서는 계속 요소를, 또는 최상위 프레임에 대해서는 `null`을 전달해 `switchFrame`을 호출하세요. 그곳에서는 문자열이나 함수가 거부됩니다.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

JSON Wire Protocol 키 `page load`는 거부됩니다. `pageLoad`를 사용하세요.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit`와 `script`는 바뀌지 않았습니다.

## 멀티리모트 인스턴스 접근 {#multi-remote-instance-access}

멀티리모트 브라우저는 더 이상 각 세션을 자체 속성으로 저장하지 않습니다. 멀티리모트 요소도 마찬가지입니다. 하나의 세션에 접근하려면 `getInstance`와 `select`를 사용합니다.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteBrowser`에 `myChromeBrowser: WebdriverIO.Browser`를 추가하는 TypeScript augmentation은 더 이상 런타임 속성과 일치하지 않습니다. 해당 augmentation을 삭제하고 `getInstance`를 호출하세요.

테스트러너에서 `injectGlobals`를 켜 둔 상태라면, 인스턴스 이름은 여전히 전역 변수입니다(`myChromeBrowser.url(...)`). 그 전역 변수는 단일 세션이며, `browser.myChromeBrowser`가 아닙니다.

명령 결과는 capability 순서를 유지합니다. 첫 번째 항목은 capabilities 객체의 첫 번째 키에 속합니다.

멀티리모트 브라우저의 `browser.$$()`는 일반 `MultiRemoteElement[]`가 아니라 `WebdriverIO.MultiRemoteElementArray`를 반환합니다. 여전히 배열이므로 `elements[0]` 같은 인덱스 접근은 계속 동작합니다.

그 `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every`, `reduce` 메서드는 `WebdriverIO.ElementArray`에서처럼 비동기이며, `await` 이후에도 promise를 반환합니다. `custom$$()`, `react$$()`, `shadow$$()`가 반환하는 리스트도 마찬가지입니다. v9에서는 이들이 일반 배열의 동기 메서드였습니다:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()`, 그리고 요소에서의 `shadow$()`, `nextElement()`, `previousElement()`, `parentElement()`는 `$()`처럼 하나의 `WebdriverIO.MultiRemoteElement`를 반환합니다. v9에서는 인스턴스마다 하나의 요소를 일반 배열에 담아 반환했습니다. 한 브라우저의 요소는 `getInstance`로 읽으세요:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()`, 그리고 요소에서의 `shadow$$()`는 `$$()`처럼 하나의 `WebdriverIO.MultiRemoteElementArray`를 반환합니다. v9에서는 인스턴스마다 하나의 리스트를 일반 배열에 담아 반환했습니다. 각 항목은 모든 인스턴스를 대상으로 합니다. 더 적은 요소를 찾은 인스턴스에는 해당 인덱스의 요소가 없습니다:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']`는 `WebdriverIO.Element['selector']`처럼 `Selector` 타입입니다. v9에서는 `string` 타입이었지만, 값이 함수나 커스텀 전략 참조일 수도 있었습니다. 이를 문자열로 사용하는 TypeScript 코드(예: `element.selector.includes('…')`)는 먼저 타입을 확인해야 합니다.

`WDIO_ENABLE_MULTI_REMOTE_SELECT`와 `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY`가 제거되었습니다. `select()`는 항상 사용할 수 있고, `$$()`는 항상 위의 요소 배열을 반환합니다. 두 변수를 모두 삭제하세요.

## 바이너리 mock 응답 {#binary-mock-responses}

`mock.respond()`와 `mock.respondOnce()`는 `Uint8Array`와 `ArrayBuffer` 페이로드를 받으며, 전역 `Buffer`가 없는 컴포넌트 테스트의 polyfill된 `Buffer`도 받습니다.

`mock.getBinaryResponse()`는 이제 `Uint8Array | null`로 타입 지정됩니다. Node.js에서는 여전히 `Buffer`를 반환하지만, 브라우저에서는 `Uint8Array`를 반환합니다. Node.js에서 Buffer 전용 메서드를 사용하려면 null이 아닌 결과를 먼저 변환하세요:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## 멀티리모트 네트워크 mock {#multi-remote-network-mocks}

멀티리모트 브라우저의 `browser.mock()`은 mock 배열이 아니라 `WebdriverIO.MultiRemoteMock`을 반환합니다. `respond`, `restore` 및 기타 mock 메서드는 모든 인스턴스에서 실행됩니다. 캡처된 요청은 한 브라우저의 mock에서 읽으세요. 전역 `WebdriverIO` 네임스페이스의 `WebdriverIO.MultiRemoteMock` 타입을 사용하세요.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance`는 이름이 `instances` 중 하나가 아니면 `Multi-remote object has no instance named "<name>"` 오류를 발생시킵니다. `browser.select('myFirefoxBrowser', 'myChromeBrowser')`에서 나온 mock은 그 순서대로 인스턴스를 나열하며, 이는 `browser.instances`와 다를 수 있습니다. `mocks[0]`이 특정 브라우저라고 가정하지 마세요.

## 백엔드를 건너뛰는 mock 응답 {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })`는 백엔드를 호출하지 않습니다. v9에서는 `statusCode`나 `responseHeaders`로도 필터링하는 mock이 그 필터를 무시하고 일치하는 모든 요청에 응답했습니다. v10에서는 `respond()`와 `respondOnce()`가 오류를 발생시킵니다. 이 필터들은 백엔드 응답으로만 판단할 수 있기 때문입니다.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

필터를 유지하려면 `fetchResponse`를 생략하세요. 그러면 mock이 응답을 가져와 상태나 헤더를 확인한 다음 본문을 교체합니다.

## Mock과 `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()`은 이전 세션의 mock을 복원(restore)합니다. 해당 mock은 요청에 응답하지 않게 되고, `calls`가 비워지며, 그 위에서 `respond()`, `abort()`, `request()`를 호출하면 `This can't be done on restored mock` 오류가 발생합니다. v9에서는 리로드 후에도 `calls`를 읽을 수 있었습니다. 리로드 전에 `calls`를 읽고, 리로드 후에 mock을 다시 생성하세요.

## 요소 참조 {#element-references}

요소 id는 W3C WebDriver 키 `element-6066-11e4-a52e-4f735466cecf`와 `elementId` 속성을 사용합니다. JSON Wire Protocol 필드 `ELEMENT`는 더 이상 요소 계약의 일부가 아닙니다.

`WebdriverIO.Element`는 더 이상 `ELEMENT`를 선언하지 않습니다. 요소 인스턴스가 이미 제공하는 `element.elementId`를 읽으세요.

`browser.execute`와, 요소를 페이지로 보내는 내장 스크립트(`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` 등)는 W3C 참조만 전달합니다:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

`{ ELEMENT: '...' }`만 포함한 find-element 응답 본문은 요소가 아닙니다. W3C 키를 포함하세요. 두 키가 모두 있으면 WebdriverIO는 W3C id를 사용합니다.

Jasmine은 체이닝된 `$()` 결과를 `toJSON`을 통해 출력합니다. 그 값은 같은 W3C 참조인 `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`입니다.

WebDriver BiDi에서 `NodeList`(예: `querySelectorAll`의 결과)나 `HTMLCollection`(예: `element.children`)을 반환하는 스크립트는 이제 WebDriver Classic처럼 요소 참조 리스트를 반환합니다. v9에서는 원시 BiDi 값을 반환했기 때문에, `browser.execute`가 요소가 아닌 객체를 반환했고, `querySelectorAll(...)`을 반환하는 `custom$` 또는 `custom$$` 전략은 요소를 찾지 못했습니다. `Array.from(document.querySelectorAll(...))` 같은 우회 방법은 여전히 동작하며, 제거해도 됩니다:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## React 선택자 {#react-selectors}

`react$`와 `react$$`는 이제 `createRoot` 또는 `ReactDOM.render`로 시작하는 앱에서 React 16부터 19까지 동작합니다. 이전에는 `browser.react$`와 `browser.react$$`가 React 18 이상에서 실패했고(`Could not find the root element of your application`), 모든 버전에서 결과가 마지막 업데이트 이전의 렌더에서 나올 수 있었기 때문에, 상태 변경으로 추가된 컴포넌트를 찾지 못했습니다.

React가 아직 루트를 렌더링하지 않은 페이지에서는 명령이 실패하기 전에 최대 5초 동안 기다립니다. 이전에는 즉시 실패했기 때문에 늦게 시작하는 앱을 찾지 못했습니다.

명령은 더 이상 [resq](https://github.com/baruchvlz/resq) 라이브러리를 사용하지 않으며, WebdriverIO도 이를 더 이상 설치하지 않습니다. 선택자 규칙은 바뀌지 않았지만([React 선택자](/docs/selectors#react-selectors) 참고), 다음 예외가 있습니다:

- `props`와 `state`를 모두 지정한 `react$`는 둘 다 일치하는 컴포넌트를 찾습니다. 이전에는 `state`가 주어지면 `props`를 무시했습니다.
- `react$$`는 각 DOM 노드를 한 번만 반환합니다. 이전에는 일부 브라우저에서 고차 컴포넌트와 그 자식이 같은 요소를 두 번 반환했습니다.
- fragment를 포함한 fragment는 하나의 평탄한 노드 리스트를 반환합니다. 이전에는 `react$`가 리스트를 반환할 수 있었습니다.
- `null` 값이 있는 필터가 동작합니다. 이전에는 `Cannot convert undefined or null to object`로 실패했습니다.
- 요소 범위 없이 실행하면 명령은 페이지의 모든 React 루트를 문서 순서대로 검색하며, 다른 루트 안의 루트와 열린 shadow root 안의 루트도 포함합니다. `react$`는 첫 번째 일치 항목을 반환합니다. 이전에는 첫 번째 루트만 검색했으며, React가 아직 렌더링하지 않았거나 언마운트한 루트도 그 대상이었고, shadow root는 검색하지 않았습니다. 루트가 둘 이상인 페이지에서 `react$$`는 이제 더 많은 요소를 반환할 수 있습니다. 하나의 루트만 검색하려면 그 컨테이너에서 명령을 호출하세요. 예: `$('#root').react$$('MyComponent')`.
- 다른 루트 안에 있는 루트의 컨테이너에서는 명령이 내부 루트를 검색합니다. 이전에는 외부 루트를 검색했습니다.
- 프레임의 browsing context와 프레임의 요소에서 명령이 동작합니다. 이전에는 context 명령이 `this.executeScript is not a function`으로, 요소 명령이 `Could not find instance of React in given element`로 실패했습니다.

내부 스크립트 `webdriverio/scripts/resq`가 제거되었습니다.

## 컴포넌트 테스트 {#component-testing}

`@wdio/browser-runner`는 `@vitest/spy` 5(이전에는 3)의 `fn`, `spyOn` 및 mock 타입을 다시 export합니다. 코드에서 `new`로 호출하는 mock은 `function` 또는 `class` 구현이 필요합니다. 화살표 함수는 `is not a constructor` 오류를 발생시키며, `mockReturnValue`는 mock이 `new`로 호출되면 오류를 발생시킵니다.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

그 밖의 spy 변경 사항은 [Vitest 마이그레이션 가이드](https://vitest.dev/guide/migration)를 참고하세요.

## Puppeteer {#puppeteer}

`webdriverio`는 Puppeteer 25를 포함한 `puppeteer-core` `>=24 <26`을 받습니다. `getPuppeteer()`와 `@wdio/lighthouse-service`는 이 라인에 대해 테스트됩니다.

## ESLint {#eslint}

`eslint-plugin-wdio`는 ESLint 10이 필요합니다. ESLint 9는 2026-08-06에 [지원 종료](https://eslint.org/version-support/)되어 더 이상 지원되지 않습니다. TypeScript와 함께 사용한다면 `typescript-eslint` 8.56.0 이상을 사용하세요.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio`는 flat config인 `flat/recommended`만 export합니다. eslintrc 이름 `plugin:wdio/recommended`는 제거되었습니다.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

권장 설정은 `typescript-eslint` 패키지가 설치되어 있으면 `wdio/await-expect` 대신 타입 인식 규칙인 `wdio/no-floating-promise`로 전환합니다. `@typescript-eslint/eslint-plugin`만 설치하는 것으로는 충분하지 않습니다.

```sh
npm install --save-dev typescript typescript-eslint
```

이 모드에서 설정은 일치하는 모든 파일을 TypeScript 프로젝트 서비스로 파싱합니다. TypeScript 파일로 범위를 제한하고, 해당 파일들이 `tsconfig.json`에 포함되도록 하세요:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

`wdio.conf.js`처럼 TypeScript 프로젝트에 포함되지 않은 JavaScript 파일이 일치하면 "was not found by the project service"로 실패합니다. JavaScript 파일도 린트하려면 `"allowJs": true`를 설정하고, `tsconfig.json`의 `include`에 추가한 다음, 패턴을 `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`로 넓히세요.

## 커스텀 프레임워크 {#custom-frameworks}

커스텀 프레임워크 어댑터의 `setupExpect`는 더 이상 matcher의 `Map`을 받지 않으며, 러너는 더 이상 matcher 객체에 `entries` 메서드를 추가하지 않습니다. `Object.entries(wdioMatchers)`로 순회하세요.

## Firefox 프로필 {#firefox-profile}

`@wdio/firefox-profile-service`는 더 이상 `legacy`를 서비스 옵션으로 취급하지 않습니다. 이 플래그는 Firefox 55 이하에만 적용되었습니다. 삭제하세요. 남아 있는 `legacy: true`는 `legacy`라는 이름의 환경설정 항목으로 프로필에 기록됩니다.

## Shared store 서비스 {#shared-store-service}

`@wdio/shared-store-service`의 `get`, `getValue`, `getValueFromPool`은 저장된 `null`을 `null`로 반환합니다. v9에서는 `undefined`를 반환했습니다. `get`과 `getValue`는 존재하지 않는 키에 대해서는 여전히 `undefined`를 반환합니다. `set(key, null)`로 값을 지운다면 `null`도 확인하세요.

## WebDriver 프로토콜 {#webdriver-protocol}

모든 세션은 [W3C WebDriver](https://w3c.github.io/webdriver/) 세션입니다. WebdriverIO는 JSON Wire Protocol이나 Mobile JSON Wire Protocol을 사용하지 않습니다. v9에서 해당 명령들이 제거되었습니다. v10은 그 프로토콜들이 사용하던 응답 봉투(envelope)도 제거하므로, 여전히 이를 반환하는 서버는 세션을 시작할 수 없습니다.

워커 `sessionStarted` 메시지로 전달되던 값을 포함해 `browser.isW3C`가 제거되었습니다. `attach`에 `isW3C`를 전달하면 무시됩니다. BiDi 명령 세트는 클라이언트에 그대로 남아 있습니다. 실제 BiDi 연결은 여전히 `webSocketUrl`에 의존합니다.

### BiDi에서의 `browser.back()`과 `browser.forward()` {#browserback-and-browserforward-on-bidi}

호출 코드는 그대로 `await browser.back()`과 `await browser.forward()`입니다. 두 명령 모두 인수를 받지 않고 값을 반환하지 않습니다.

BiDi 세션에서 이 명령들은 최상위 browsing context에 대해 `delta`를 `-1` 또는 `1`로 하여 `browsingContext.traverseHistory`를 호출한 다음, `pageLoadStrategy`에 대응하는 문서 준비 상태를 기다립니다. `none`은 탐색 명령이 수락되면 반환합니다. `eager`는 `browsingContext.domContentLoaded`를 기다립니다. 기본값인 `normal`은 `browsingContext.load`를 기다립니다. back-forward 캐시 복원은 이 이벤트들을 발생시키지 않으므로, 커밋된 문서의 `readyState`가 이미 전략과 일치하면 명령이 반환됩니다. 대기에는 세션의 페이지 로드 타임아웃(`timeouts.pageLoad`, 설정되지 않은 경우 300000ms)이 사용됩니다. Classic 세션은 여전히 `POST /session/:sessionId/back`과 `POST /session/:sessionId/forward`로 요청을 보냅니다.

히스토리 항목이 없으면 여전히 거부됩니다. BiDi에서는 메시지가 `browsingContext.traverseHistory`에서 오며, classic WebDriver 오류 텍스트 대신 `no such history entry`를 포함합니다. 기대한 준비 상태에 도달하지 못하는 탐색은 `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` 또는 `browsingContext.load`로 거부됩니다.

### 새 세션 응답 {#new-session-response}

Create Session은 W3C 본문을 반환해야 합니다. WebdriverIO는 `value.sessionId`와 `value.capabilities`를 읽습니다:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

JSON Wire Protocol 본문은 거부됩니다. 그 본문은 `sessionId`와 `status`를 `value` 옆에 두고, capabilities를 `value` 자체에 넣습니다:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

그러면 세션 생성이 `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` 오류를 발생시킵니다. `value.sessionId`가 있더라도 `value.capabilities`가 없으면 같은 오류가 발생합니다.

설정의 평탄한 capability 객체는 여전히 유효합니다. WebdriverIO는 요청을 보내기 전에 `{ browserName: 'chrome' }`을 `alwaysMatch`로 감쌉니다. W3C capability 집합에 없는 키와 벤더 접두사 키를 섞으면 여전히 거부됩니다. 벤더 설정은 `sauce:options`, `bstack:options`, `appium:options` 또는 기타 접두사가 붙은 키에 넣으세요.

### 명령 응답 {#command-responses}

명령 결과는 `{ "value": … }`입니다. `value`에 `error`가 없는 HTTP 200은 성공입니다. 요소가 없으면 HTTP 404에 `value.error`가 `"no such element"`이며, 이는 여전히 지연 요소 조회를 허용합니다. 본문의 숫자 `status`는 `status: 0`과 이전의 `status: 7`("no such element") 코드를 포함해 무시됩니다. 대신 W3C 오류 객체를 보내세요.

`session not created`, `timeout`, `script timeout`, `javascript error`, `unknown command` 같은 올바른 형식의 W3C 오류 대부분은 재시도되지 않습니다. v9에서는 WebdriverIO가 이 요청들을 [`connectionRetryCount`](/docs/configuration#connectionretrycount)번까지 다시 보냈습니다. 이 옵션은 여전히 네트워크 실패, 재시도 가능한 HTTP 상태 코드, `unknown error`에 적용됩니다. Grid나 클라우드 서비스가 잠시 동안 세션을 거부할 수 있다면 [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis)를 사용하세요.

export된 오류 타입 `JSONWPCommandError`는 이제 `SessionRequestError`입니다.

### 서버 {#servers}

WebdriverIO가 대상으로 실행하는 드라이버들은 이미 클라이언트 연결에서 W3C를 사용합니다:

- ChromeDriver는 Chrome 75부터 기본적으로 W3C입니다. Chromium 기반 Edge도 같습니다. 현재 ChromeDriver는 여전히 `goog:chromeOptions.w3c: false`를 받으며, 이는 해당 세션 하나를 레거시 프로토콜로 되돌립니다. WebdriverIO는 이 전환을 지원하지 않습니다.
- geckodriver와 Apple의 safaridriver는 W3C 전용입니다. `platformName`이나 `browserVersion`을 생략한 Safari 응답도 여전히 W3C입니다.
- Selenium 4와 Grid 4는 W3C를 사용합니다. Grid는 4.9에서 JSON Wire Protocol 변환을 중단했습니다.
- Appium 2는 JSON Wire Protocol과 Mobile JSON Wire Protocol을 제거했습니다. Appium 3은 남아 있던 매개변수 형태도 제거했습니다. v10은 아래에서 다루는 Appium 3이 필요합니다. `setWindowRect`를 생략한 모바일 세션도 여전히 W3C입니다. 그 capability는 기기가 창 크기를 조정할 수 없음을 의미합니다.

다음 서버는 여전히 JSON Wire Protocol을 사용하며 지원되지 않습니다: Selenium 3, PhantomJS, EdgeHTML(`--jwp`), 그리고 직접 연결한 WinAppDriver. Appium Windows 드라이버는 W3C 클라이언트로서 계속 지원됩니다. 이 드라이버는 Get Element Property를 attribute 엔드포인트로 바꾸는 것을 포함해 명령을 WinAppDriver용으로 변환합니다. WebdriverIO가 WinAppDriver의 포트가 아니라 Appium을 가리키도록 하세요.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service)로도 이 서버들을 v10에서 동작하게 할 수 없습니다. 세션 시작은 여전히 위의 W3C 본문을 요구하고, 명령 결과는 여전히 숫자 `status`를 무시합니다. 해당 서버가 여전히 필요하다면 WebdriverIO 9에 머무르세요.

`webdriver.remote.sessionid`는 더 이상 Selenium standalone 세션을 표시하지 않습니다. Selenium Grid 4는 여전히 `se:cdp`로 감지됩니다.

`page load` 타임아웃 키는 [`setTimeout`](#settimeout)에서 다룹니다. 요소 id는 [요소 참조](#element-references)에서 다룹니다. 데스크톱에서 `[name="..."]`은 CSS 선택자입니다. `name` locator 전략은 모바일 세션용으로 남아 있습니다.

## Appium {#appium}

WebdriverIO 10은 **Appium 3**과 최신 공식 드라이버(UiAutomator2, XCUITest, Espresso, Windows, Mac2 등)가 필요합니다. Appium 1.x와 2.x는 지원되지 않습니다. 서버를 업그레이드할 수 없다면 WebdriverIO 9에 머무르세요.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service`는 `>=3`의 선택적 `appium` peer를 선언하며, 이전 버전의 서버는 실행을 거부합니다. `create-wdio`는 Appium이 없거나 3보다 오래된 경우 `appium@^3`을 설치합니다.

여전히 Appium 2를 제공하는 클라우드 벤더에는 Appium 3 이미지가 필요하며, 그렇지 않다면 WebdriverIO 9에 머물러야 합니다.

### 모바일 명령은 더 이상 HTTP로 폴백하지 않습니다 {#mobile-commands-no-longer-fall-back-to-http}

v9에서는 많은 모바일 헬퍼가 `browser.execute('mobile: …')`를 시도하고, 알 수 없는 메서드 오류가 나면 제거된 Appium HTTP 엔드포인트로 폴백했습니다. v10에서는 이 폴백이 없어졌으며, 같은 오류가 Appium 3으로 업그레이드하라고 알려줍니다. WebdriverIO 모바일 명령(`browser.lock()`, `browser.shake()`, …)을 사용하거나 `browser.execute('mobile: …')`를 직접 사용하세요.

### 제거된 프로토콜 명령 {#removed-protocol-commands}

Appium 3은 [deprecated된 많은 base-driver 엔드포인트를 제거했습니다](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO는 그 라우트 대부분에 대한 클라이언트 메서드(예: `appiumLock`, `touchPerform`, Mobile JSON Wire Protocol 맵)를 더 이상 제공하지 않습니다. 대신 W3C Actions, 해당 모바일 명령, 또는 드라이버의 `mobile:` execute 메서드를 사용하세요.

### Appium `--allow-insecure` 범위 {#appium---allow-insecure-scope}

Appium 3은 `--allow-insecure` 기능에 드라이버 또는 `*` 범위 접두사를 요구합니다. 예: `uiautomator2:adb_shell` 또는 `*:adb_shell`.

### 접두사 없는 Appium capability는 더 이상 Appium 세션을 선택하지 않습니다 {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`appium:` 접두사가 없는 `automationName`, `deviceName`, `appiumVersion`은 더 이상 WebdriverIO가 브라우저 드라이버를 건너뛰고 Appium 서비스를 연결하도록 하지 않습니다. 접두사가 붙은 capability를 사용하거나 `appium:options` 아래에 중첩하세요:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl`은 이제 `appium:app`, `appium:platformVersion`, `appium:udid`를 포함해 접두사가 붙은 키를 출력합니다.

### 모바일에서 `getValue`는 요소 property를 읽습니다 {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()`는 Appium 3을 포함한 모든 세션에서 Get Element Property를 호출합니다. 이전에는 모바일 세션에서 Get Element Attribute를 호출했습니다.

### `startRecordingScreen`과 맞춘 `stopRecordingScreen` 시그니처 {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen`은 이제 `driver.startRecordingScreen`과 맞춰, 이전의 4개 인수 대신 하나의 `options` 인수만 받습니다. 개별 인수를 객체 안으로 옮기세요:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## 멀티리모트 명명 규칙 {#multi-remote-naming}

`multiremote` 또는 `Multiremote`로 표기되던 API는 이제 camelCase / PascalCase인 `multiRemote` / `MultiRemote`로 표기됩니다. 이전 이름에는 별칭이 없습니다.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| 브라우저, `$` 및 `$$` 결과의 `isMultiremote` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (리포터) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `Workers.WorkerMessage`, `WorkerInstance`(`@wdio/local-runner`) 및 `SpecReporter#getTestLink()`의 `isMultiremote` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

`multiremote`와 `Multiremote`를 (대소문자를 구분하여) 검색하고 일치하는 모든 항목을 바꾸세요. Allure 리포트도 멀티리모트 테스트에 `isMultiremote` 대신 `isMultiRemote` 레이블을 붙입니다.

## Linux의 가상 디스플레이 {#virtual-displays-on-linux}

`@wdio/xvfb`가 `@wdio/display-server`로 대체되었습니다. 각 워커를 `xvfb-run`으로 감싸는 대신, 테스트러너가 모든 서비스의 `onPrepare` 훅보다 먼저 전체 실행을 위한 하나의 디스플레이 서버를 시작합니다. 헤드리스 모드의 Weston을 우선 사용하고, 실패하면 Xvfb로 폴백합니다. 자세한 내용은 [헤드리스 및 디스플레이 서버](/docs/headless-and-display-servers)를 참고하세요.

옵션 이름이 바뀌었습니다. 이전 이름은 v10에서 여전히 동작하지만 deprecation 경고를 기록하며, v11에서 제거됩니다. 두 이름을 모두 설정하면 새 이름이 우선합니다:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries`와 `xvfbRetryDelay`는 효과가 없으며, 역시 v11에서 제거됩니다. 시작은 더 이상 재시도되지 않습니다. Weston이 시작에 실패하면 테스트러너가 Xvfb를 시도하고, 둘 다 시작되지 않으면 디스플레이 없이 실행을 계속합니다.

이름이 바뀐 네 가지 옵션 중 하나를 대체 이름 없이 설정하고 `displayServer`를 설정하지 않은 설정은 v9처럼 계속 Xvfb를 사용합니다. 디스플레이 서버를 끄지 않는 한 `Preferring Xvfb, as v9 did, because the config sets v9 display keys`도 기록합니다. 옵션 이름을 바꾼 후에는 Xvfb를 유지하려면 `displayServer: 'xvfb'`를 추가하고, Weston을 우선하려면 생략하세요. auto 모드에서 커스텀 설치 명령은 먼저 Weston을 위해 실행되고, Weston이 여전히 없거나 시작에 실패하고 Xvfb가 여전히 없을 때만 Xvfb를 위해 다시 실행됩니다. 따라서 다른 서버에 대한 시도를 건너뛰려면 `displayServer`를 해당 명령이 설치하는 서버로 설정하세요.

자동 설치는 더 이상 `yum`을 지원하지 않습니다. v9는 `dnf`가 없는 호스트에서 `yum`을 사용했습니다. v10은 `apt-get`, `dnf`, `zypper`, `pacman`, `apk`, `xbps-install`만 감지하므로, `yum`만 있는 호스트에서는 Xvfb를 직접 설치하세요.

`xvfbAutoInstallCommand` 배열은 v9에서 셸을 통해 실행되었으므로 `&&`나 `VAR=value` 같은 요소가 동작했습니다. 이제 배열은 어느 옵션 이름으로든 셸 없이 실행되므로, 셸 문법이 필요하면 문자열을 사용하세요.

그 밖에 눈에 띌 수 있는 변경 사항:

- 모든 워커가 하나의 디스플레이를 공유합니다. v9에서는 각 워커가 자체 디스플레이를 가졌습니다. 이제 Chrome과 Edge 페이지가 포커스를 갖지 못할 수 있습니다. [창 포커스](/docs/headless-and-display-servers#window-focus)를 참고하세요.
- Xvfb 디스플레이 번호는 고정되어 있지 않습니다. `:99`라고 가정하지 말고 `DISPLAY`에서 읽으세요.
- `WAYLAND_DISPLAY`만 설정된 호스트는 이제 디스플레이가 있는 것으로 간주됩니다. v9는 `DISPLAY`가 설정되지 않았기 때문에 그곳에서 워커를 Xvfb로 실행했습니다. v10은 아무것도 시작하지 않고, 컴포지터에 브라우저 창을 열며, 실행 동안 `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT`를 `wayland`로 설정합니다. 이전처럼 Xvfb에서 실행하려면 `WAYLAND_DISPLAY`를 해제하고 `displayServer: 'xvfb'`를 설정하세요.
- 기본 화면은 1920x1080입니다. v9는 `xvfb-run`의 기본값을 사용했는데, Debian과 Ubuntu에서는 1280x1024, Fedora, RHEL, Arch에서는 640x480입니다. 기준 이미지가 사용하는 크기를 유지하려면 `displayServerWidth`와 `displayServerHeight`를 그 크기로 설정하세요.
- 브라우저는 디스플레이 서버가 설정한 `XDG_SESSION_TYPE`에 따라 Wayland 또는 X11을 선택합니다. Weston에서는 WebdriverIO가 실행하는 Chrome과 Edge에 `--ozone-platform=wayland`도 추가합니다. Chrome과 Edge 140 이전(Chrome for Testing 135 이전)은 `XDG_SESSION_TYPE`을 무시하기 때문입니다. Weston은 `DISPLAY`를 제공하지 않으므로, 테스트나 도구가 X11을 필요로 한다면 `displayServer: 'xvfb'`를 설정하세요.
- `@wdio/xvfb`의 `XvfbManager`나 `xvfb` 인스턴스를 직접 사용했다면, 대신 `@wdio/display-server`의 `DisplayServerManager`를 사용하세요. `xvfb.init()`을 실행하고 명령을 `xvfb-run`으로 감싸던 곳이나 `ProcessFactory`로 프로세스를 생성하던 곳에서는, 디스플레이를 시작하고 그 환경을 필요한 프로세스에 전달하세요. 예제는 v9가 Debian과 Ubuntu에서 사용한 것처럼 1280x1024의 Xvfb를 사용합니다. `WAYLAND_DISPLAY`만 설정된 호스트에서는 먼저 이를 해제하세요. 그렇지 않으면 `startDaemon()`이 아무것도 시작하지 않습니다:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon()은 디스플레이가 이미 있는 경우에도 null을 반환함
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## 에뮬레이션 {#emulation}

`browser.emulate()`는 현재 최상위 browsing context에 대해 WebDriver BiDi emulation 모듈을 구동합니다. v9는 `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia`, `navigator.onLine`을 패치하는 preload 스크립트를 주입했습니다. 이 스크립트들은 제거되었습니다. `browser.emulate('clock', …)`는 여전히 현재 페이지와 이후에 열리는 페이지에 가짜 타이머를 설치합니다.

BiDi 범위에 대해서는 더 이상 리로드가 필요하지 않습니다.

```diff
  await browser.emulate('onLine', false)
- // only `navigator.onLine` changed; traffic still flowed
+ // the browsing context is offline, including fetch, WebSocket and WebTransport
```

- `onLine: false`는 `{ type: 'offline' }`으로 `emulation.setNetworkConditions`를 호출합니다. `true`와 범위 복원은 이를 해제합니다. 처리량과 지연 시간은 계속 `browser.throttleNetwork()`로 설정합니다.
- `colorScheme`은 `prefers-color-scheme` 미디어 기능을 설정하므로, CSS `@media (prefers-color-scheme)`가 `matchMedia`를 따릅니다.
- `userAgent`는 패치된 `navigator.userAgent` 속성이 아니라 브라우저의 user-agent 재정의입니다.
- `geolocation`은 브라우저의 위치 정보 스택을 사용합니다. 페이지에는 여전히 `browser.setPermissions({ name: 'geolocation' }, 'granted')`가 필요할 수 있습니다. `{ error: 'positionUnavailable' }`은 좌표 대신 해당 오류를 보고합니다.
- `colorScheme`과 `media`는 하나의 미디어 기능 맵을 공유합니다. 나중의 호출이 맵 전체를 교체하며, 어느 범위를 복원하든 맵이 비워집니다.
- `device`는 기기 descriptor로부터 user agent, viewport, 터치, 모바일 텍스트 레이아웃, viewport meta를 설정합니다. Chrome과 Edge에는 viewport meta가 적용되지 않습니다. [Device](/docs/emulation#device)를 참고하세요. `screen`이나 `orientation`은 변경하지 않습니다.

새 범위는 `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar`, `forcedColors`입니다. 명령을 구현하지 않은 브라우저는 자체 오류(`unknown command` 또는 `unsupported operation`)로 호출을 거부합니다. WebdriverIO는 preload 스크립트나 CDP로 폴백하지 않습니다. `device`가 도중에 거부되면 이전의 user agent, viewport, 터치, 텍스트 레이아웃, viewport meta가 복원됩니다.

`wdio session emulate`는 같은 범위를 받습니다. 즉시 적용되는 재정의에 대해서는 더 이상 리로드하라고 안내하지 않습니다. `emulate network` 프리셋과 `emulate cpu`는 바뀌지 않았으며 여전히 Chromium 전용입니다. [에뮬레이션](/docs/emulation)을 참고하세요.

## 다음 단계 {#next-steps}

- [마이그레이션 스킬](#migrate-with-a-coding-agent)을 프로젝트에 복사하고 에이전트에게 적용하도록 요청하세요.
- 새 v10 테스트 작성에 대해서는 [코딩 에이전트를 위한 WebdriverIO](/docs/ai-agents)를 참고하세요.
- 스위트가 Linux에서 실행된다면 [헤드리스 및 디스플레이 서버](/docs/headless-and-display-servers)를 참고하세요.