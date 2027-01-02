---
id: customreporter
title: 사용자 정의 리포터
description: "@wdio/reporter를 기반으로 WDIO 테스트러너용 사용자 정의 리포터를 만들고, 러너 이벤트를 처리하며, NPM에 게시하는 방법을 안내합니다."
---

필요에 맞게 WDIO 테스트 러너용 사용자 정의 리포터를 직접 작성할 수 있습니다. 게다가 쉽습니다!

`@wdio/reporter` 패키지를 상속하는 node 모듈을 만들기만 하면 테스트로부터 메시지를 받을 수 있습니다.

기본 설정은 다음과 같습니다:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * 기본적으로 리포터가 출력 스트림에 쓰도록 설정
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

이 리포터를 사용하려면 설정의 `reporter` 속성에 할당하기만 하면 됩니다.


`wdio.conf.js` 파일은 다음과 같아야 합니다:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * 가져온 리포터 클래스 사용
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * 리포터의 절대 경로 사용
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

리포터를 NPM에 게시하여 모두가 사용할 수 있도록 할 수도 있습니다. 다른 리포터처럼 패키지 이름을 `wdio-<reportername>-reporter`로 지정하고, `wdio` 또는 `wdio-reporter` 같은 키워드로 태그를 달아주세요.

## 이벤트 핸들러 {#event-handler}

테스트 중에 발생하는 여러 이벤트에 대해 이벤트 핸들러를 등록할 수 있습니다. 다음의 모든 핸들러는 현재 상태와 진행 상황에 대한 유용한 정보가 담긴 페이로드를 받습니다.

이러한 페이로드 객체의 구조는 이벤트에 따라 다르며, 프레임워크(Mocha, Jasmine, Cucumber, Vitest) 전반에 걸쳐 통일되어 있습니다. 사용자 정의 리포터를 한 번 구현하면 모든 프레임워크에서 동작해야 합니다.

다음 목록은 리포터 클래스에 추가할 수 있는 모든 메서드를 담고 있습니다:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // 실험적 기능, "리포터와 병렬 테스트" 참고
    onSuiteRetry() {}
    onUnitStart() {} // 실험적 기능, unit API 참고
    onUnitRetry() {} // 실험적 기능, unit API 참고
    onUnitEnd() {} // 실험적 기능, unit API 참고
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

메서드 이름만 봐도 의미를 쉽게 알 수 있습니다.

`onTestPass`, `onTestFail`, `onTestSkip` 또는 `onTestPending` 다음에는 모든 프레임워크가 같은 테스트에 대해 `onTestEnd`를 호출합니다. Cucumber도 마찬가지로 각 스텝마다(또는 `scenarioLevelReporter` 사용 시 각 시나리오마다) 호출합니다. 테스트가 재시도될 때, 실패한 시도는 `onTestRetry`로 끝나며 `onTestEnd`를 받지 않습니다. 스텝 수준의 Cucumber에서는 시나리오가 재시도됩니다. 실패한 스텝은 `onTestFail` 대신 `onTestRetry`를 받고, 실패한 시도의 모든 스텝은 평소처럼 `onTestEnd`로 끝나며, `onSuiteRetry`가 다음 시도를 시작하고 실패한 시도의 스텝을 `this.counts`에서 제거합니다(`this.counts.hooks`는 Mocha 재시도와 마찬가지로 모든 시도의 훅을 유지합니다). `onSuiteRetry`는 새로운 `suite.retries`와 실패한 시도의 테스트 및 훅을 보며, 베이스 클래스가 그 이후에 이를 지웁니다. 테스트에 대한 작업은 결과 메서드가 아닌 `onTestEnd`에서 마무리하세요. Cucumber의 `BeforeAll` 또는 `AfterAll`은 어떤 시나리오에도 속하지 않고 한 번만 실행됩니다. 시작할 때 `onHookStart`, 끝날 때 `onHookEnd`(실패 시 `error` 포함)로 전달되며, feature 스위트 아래에 위치하고, `hookKind`는 `beforeAll` / `afterAll`, `hookSuiteUid`는 feature의 uid로 설정됩니다. 통과한 훅도 전달되므로 그 본문의 명령과 로그는 해당 훅에 속합니다. WebdriverIO 자체의 `beforeFeature` / `afterFeature` 훅은 훅 이벤트를 보내지 않습니다.

특정 이벤트에서 무언가를 출력하려면 부모 클래스 `WDIOReporter`가 제공하는 `this.write(...)` 메서드를 사용하세요. 이 메서드는 리포터 옵션에 따라 내용을 `stdout` 또는 로그 파일로 스트리밍합니다.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

어떤 방식으로도 테스트 실행을 지연시킬 수 없다는 점에 유의하세요.

모든 이벤트 핸들러는 동기 루틴을 실행해야 합니다(그렇지 않으면 경쟁 상태가 발생합니다).

각 이벤트마다 이벤트 이름을 출력하는 사용자 정의 리포터 예제가 있는 [예제 섹션](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio)을 꼭 확인해 보세요.

커뮤니티에 유용할 만한 사용자 정의 리포터를 구현했다면, 주저하지 말고 Pull Request를 보내주세요. 그러면 해당 리포터를 공개적으로 사용할 수 있도록 하겠습니다!

또한 `Launcher` 인터페이스를 통해 WDIO 테스트러너를 실행하는 경우, 다음과 같이 사용자 정의 리포터를 함수로 적용할 수 없습니다:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // CustomReporter는 직렬화할 수 없으므로 이 방법은 동작하지 않습니다
    reporters: ['dot', CustomReporter]
})
```

## 리포터와 병렬 테스트 {#reporters-and-parallel-tests}

[스펙 파일 내 병렬 테스트](./ParallelTests.md)를 사용하면 하나의 스펙 파일에 있는 테스트들이 겹쳐서 실행됩니다. 한 테스트의 `onTestStart`가 다른 테스트의 `onTestEnd`보다 먼저 올 수 있고, 서로 다른 테스트의 명령이 뒤섞입니다. `WDIOReporter`가 이를 대신 처리합니다. 병렬 모드에서 프레임워크 이벤트는 두 개의 추가 필드를 가집니다:

- `suite:start`, `hook:start`, `test:start`의 `parentUid`: 소유 스위트의 uid(최상위 스위트의 경우 `null`). 리포터는 스위트, 훅 또는 테스트를 마지막에 시작된 스위트가 아니라 이 스위트에 추가합니다.
- 테스트 및 명령 이벤트의 `contextId`: 테스트의 브라우징 컨텍스트. 리포터는 명령 출력을 해당 컨텍스트에서 실행된 테스트에 추가합니다. Vitest에서는 동시 실행 테스트(`test.concurrent`, `describe.concurrent`)가 있는 스펙 파일의 모든 테스트가 `contextId`를 가지며, 이는 브라우징 컨텍스트가 아니라 Vitest 테스트의 id입니다.

테스트, 훅, 스위트 stats는 이벤트에 이 필드가 있을 때 이를 유지합니다. `onTestEnd(test)`에서 `test.contextId`는 테스트의 브라우징 컨텍스트이고 `test.parentUid`는 해당 스위트의 uid입니다. 병렬 모드가 아니면 stats에는 이러한 속성이 없습니다.

따라서 리포터의 `suites`, `tests`, `hooks` 트리는 정확합니다. 리포터가 자체 상태를 유지한다면, 단일 현재 테스트를 추적하는 대신 테스트나 스위트의 `uid`를 키로 사용하세요.

콘솔 출력이나 사용자 정의 `process.emit` 이벤트처럼 이벤트 없이 들어오는 출력에는 `uid`가 없습니다. `this.getContextTest()`를 호출하면 해당 출력을 작성한 브라우징 컨텍스트의 테스트를 얻을 수 있습니다. 병렬 모드에서는 그 컨텍스트에서 마지막에 시작된 테스트를 반환하며, 이는 `test:end` 이후 `afterEach`와 `after` 훅이 실행될 때도 마찬가지입니다. 해당 컨텍스트에서 시작된 테스트가 없거나 `context:end` 이후에는 `undefined`를 반환합니다. 병렬 모드가 아니면 마지막에 시작된 테스트를 반환합니다. 병렬 테스트의 `before()` 훅은 `test:start` 이전에 실행되므로 아직 어떤 테스트도 그 컨텍스트를 소유하지 않습니다. `this.getContextId()`는 원시 컨텍스트 id를 반환하며, 이 값은 테스트 전체에 걸쳐 동일하게 유지됩니다.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

일부 프레임워크는 실패한 훅의 오류를 테스트 실패로 한 번만 계산합니다. Vitest는 `beforeEach`와 `afterEach`에 대해 이렇게 동작하며, 테스트가 훅의 오류로 실패합니다. 이러한 훅은 해당 테스트의 uid인 `hook.failedTestUid`를 가지며, 테스트도 그 오류를 가집니다(테스트 본문도 실패한 경우 자체 오류와 함께 `test.errors`에 포함됨). 훅을 실패로 표시하되, 실패를 하나 더 세지는 마세요. Vitest가 다시 실행하는(`retry`) 시도의 훅은 `hook.retried === true`도 가집니다. 그 시도의 오류는 `test:retry`(`onTestRetry`)에 있으며, 해당 테스트 stats는 `test.retried === true`를 가집니다(모든 프레임워크 공통). 실패를 세려면 `@wdio/reporter`의 헬퍼 `hookCountsAsFailure(hook)`를 사용하고 `test.retried`인 테스트는 건너뛰세요. 그러면 리포터가 WebdriverIO 리포터와 동일한 규칙을 따르게 됩니다:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // 재시도된 시도는 세지 않음: test:fail 대신 test:retry가 전달됨
    }
}
```

`failedTestUid`, `retried`, `hookCountsAsFailure`는 실험적 기능입니다.

병렬 테스트의 `afterEach`와 `after` 훅은 `test:end` 이후에 실행됩니다. 컨텍스트가 완료된 시점을 알려면 `onContextEnd(payload)`를 사용하세요. 이 메서드는 테스트의 마지막 훅 이후(Cucumber의 경우 시나리오 마지막 시도의 `After` 훅 이후)에 호출되며, 그 이후 해당 컨텍스트는 더 이상 이벤트를 보내지 않습니다. 페이로드에는 `cid`, `specs`, `uid`(컨텍스트의 마지막 테스트, 스텝이 없는 Cucumber 시나리오의 경우 시나리오), `contextId`가 있습니다. 리포터가 해당 컨텍스트에 대해 유지하는 것을 여기에서 닫거나 기록하세요.

:::warning 실험적 기능

`context:end`와 `onContextEnd`는 실험적 기능입니다. 현재는 Mocha와 Cucumber의 `parallelMode` 및 Vitest 동시 실행 테스트만 이를 보내며, 이름과 페이로드는 변경될 수 있습니다.

:::

### Units {#units}

unit은 모든 시도를 포함한 하나의 테스트 또는 시나리오입니다. 병렬 모드에서 unit은 첫 이벤트부터 `context:end`까지의 하나의 브라우징 컨텍스트입니다. 순차 실행에서 unit은 테스트 또는 Cucumber 시나리오(스텝 수준에서는 시나리오의 스위트)입니다. unit은 두 모드 모두에서 리포터의 테스트별 상태에 사용할 키입니다.

`ReporterUnit`에는 다음 필드가 있습니다:

| 필드 | 설명 |
|-------|-------------|
| `contextId` | 병렬 unit의 브라우징 컨텍스트. 순차 실행에서는 `undefined`. |
| `stats` | 시나리오(Cucumber 스텝 수준) 또는 테스트. 시작 전에는 `undefined`이며, 예를 들어 Mocha `parallelMode`의 `before all` 훅에서 그렇습니다(해당 unit은 `hook:start`에서 열림). |
| `test` | unit에서 마지막으로 시작된 테스트 또는 스텝. |
| `attempt` | 첫 번째 시도는 `0`. 다음 시도가 시작될 때 변경됩니다: 다음 `test:start`에서, 또는 스텝 수준 Cucumber 시나리오의 경우 `suite:retry`에서. |
| `ended` | `onUnitEnd`부터 `true`. |

리포터는 다음 메서드를 호출합니다. 이 메서드들 안에서 `getContextUnit()`, `unitState()`, `attemptState()`는 이벤트의 unit을 사용합니다:

- `onUnitStart(unit)`: 병렬 컨텍스트의 첫 이벤트에서(종료된 컨텍스트에서의 `test:start`, `test:pending` 또는 시나리오 `suite:start`는 새 unit을 시작함), 또는 순차 테스트나 시나리오에서.
- `onUnitRetry(unit)`: 시도가 실패하여 다시 실행됨(`test:retry`, `suite:retry`). 베이스 클래스가 해당 시도의 stats를 지우기 전에 호출됩니다.
- `onUnitEnd(unit)`: `context:end`에서. 순차 실행에서는 테스트의 `afterEach` 훅 이후(다음 훅, 테스트 또는 스위트 이벤트에서), 또는 시나리오의 `suite:end`에서. `test:end`가 없는 테스트는 다음 unit이 시작될 때 또는 해당 스위트가 끝날 때 종료됩니다. 그 외에는 unit이 `runner:end`에서 종료됩니다. `onUnitEnd`는 `onContextEnd`와 시나리오의 `onSuiteEnd` 이후에 호출되므로, 이 메서드들은 여전히 열린 unit을 볼 수 있습니다. unit을 종료시키는 다른 이벤트(다음 훅, 테스트 또는 스위트, `runner:end`)에서는 해당 이벤트의 `on*` 메서드보다 먼저 호출됩니다.

unit을 찾고 그 상태를 유지하려면 다음 메서드를 사용하세요:

- `this.getContextUnit(contextId?)`: 호출자의 unit. `on*` 메서드 안에서는 이벤트의 unit입니다. 그 외에는 호출자의 병렬 컨텍스트의 unit 또는 순차 unit입니다. `contextId`를 지정하면 해당 컨텍스트의 마지막 unit입니다. unit과 그 상태는 리포터가 존재하는 동안, `runner:end` 이후에도 유지됩니다. 러너 이벤트, 스위트 이벤트(Cucumber 시나리오 제외), `hookKind`가 있고 컨텍스트가 없는 `beforeAll` / `afterAll` 훅, 그리고 첫 번째 병렬 컨텍스트 이후 모든 컨텍스트 밖의 코드에 대해서는 `undefined`를 반환합니다.
- `this.unitOf(stats)`: 스위트, 훅 또는 테스트 stats의 unit.
- `this.unitState(key, init, target?)`: unit에 대한 리포터의 상태. `init(unit)`은 첫 호출 시 실행되며, 그 이후에는 같은 값이 반환됩니다. unit이 없으면 `undefined`를 반환합니다. `target`은 컨텍스트 id 또는 unit입니다.
- `this.attemptState(key, init, target?)`: `unitState`와 같지만, unit의 각 시도마다 새로 생성됩니다.

비동기 `on*` 메서드에서 이벤트의 unit은 첫 번째 `await` 이전에만 알 수 있습니다. unit을 저장해 두고(`const unit = this.unitOf(test)`) `await` 이후에 `unitState()` / `attemptState()`에 전달하세요:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

이 리포터는 각 테스트의 줄을 `unitState`에 보관하고 `onUnitEnd`에서 출력하며, 테스트가 동시에 실행될 때도 동작합니다:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### 트리 헬퍼 {#tree-helpers}

리포터는 각 stats 객체의 스위트를 보관합니다. 별도의 관리 작업 없이 트리를 읽으려면 다음 메서드를 사용하세요:

- `this.parentOf(stats)`: 스위트, 훅 또는 테스트 stats를 포함하는 스위트. 루트 스위트 아래의 stats 객체에 대해서는 `undefined`.
- `this.pathOf(stats)`: stats 위에 있는 스위트들로, 가장 바깥쪽이 먼저 오며 루트 스위트는 제외됩니다.
- `this.depthOf(stats)`: 이 스위트들의 개수.

### 로그와 명령의 소유자 {#owner-of-a-log-and-a-command}

이벤트가 없는 로그의 경우 `getContextTest()`가 항상 그 소유자를 반환하지는 않습니다. 훅 안에서는 `undefined` 또는 마지막에 시작된 테스트를 반환할 수 있습니다. `this.getContextOwner()`를 호출하면 호출자의 출력을 소유하는 stats를 얻을 수 있습니다. 즉, 병렬 컨텍스트의 테스트, 그렇지 않으면 해당 컨텍스트의 열린 훅(테스트 이전, 그리고 `suite:retry` 이후 다음 시도가 스텝을 시작할 때까지), 그렇지 않으면 `hookKind`가 있고 컨텍스트가 없는 열린 `beforeAll` / `afterAll` 훅, 그렇지 않으면 순차 Cucumber 시나리오에서 첫 스텝 이전이라면 해당 시나리오의 열린 훅(`hookKind` 포함)입니다. 병렬 실행에서 컨텍스트가 없고 실행 중인 병렬 테스트가 없다면, 소유자는 마지막에 시작된 테스트가 아니라 마지막으로 열린 unit의 마지막 테스트입니다. 그 외의 모든 경우에는 `getContextTest()`와 같습니다. `getContextTest()`와 `getContextId()`의 동작은 변경되지 않습니다.

### 훅 {#hooks}

프레임워크는 훅에 다음 필드를 보낼 수 있습니다. `hookKind`를 보내지 않는 프레임워크는 훅의 제목을 사용하는 리포터의 기존 소유자 규칙을 유지합니다. 프레임워크용 어댑터를 작성한다면, 새 규칙을 적용받기 위해 `hookKind`를 보내세요.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` 또는 `'afterStep'`.
- `hook.hookSuiteUid`: `beforeAll` / `afterAll` 훅을 선언한 스위트의 uid.
- `this.hookOwner(hook)`: 훅의 소유자(`ReporterUnit | SuiteStats | undefined`). 훅의 unit이며, 훅에 unit이 없으면 `undefined`입니다. `hookKind`가 있고 컨텍스트가 없는 `beforeAll` / `afterAll` 훅의 경우 스위트(`hookSuiteUid`, 그렇지 않으면 `parentOf(hook)`)입니다. 그 훅이 루트 스위트의 훅인 경우(예: 루트 Mocha `before`)에도 `undefined`입니다.
- `isContextlessAllHook(hook)` (`@wdio/reporter`의 export): `hookKind`가 있고 컨텍스트가 없는 `beforeAll` / `afterAll` 훅에 대해 `true`. 이러한 훅은 unit이 아니라 해당 스위트에 속합니다.
- `this.isFeatureHook(hook)`: Cucumber feature의 훅(`BeforeAll` / `AfterAll`)에 대해 `true`. 즉, 훅의 스위트가 `feature`인 경우입니다.
- `hook.output`: `hookKind`가 있고 컨텍스트가 없는 `beforeAll` / `afterAll` 훅, 테스트 이전에 실행되는 병렬 컨텍스트의 훅, 그리고 순차 Cucumber 시나리오에서 첫 스텝 이전에 실행되는 `hookKind`가 있는 훅(`Before`)의 명령들. 이 배열은 첫 명령 이후에 존재합니다.
- `suite.isRoot`: 리포터의 루트 스위트(`this.currentSuites[0]`)에 대해서만 `true`. 루트 스위트는 어떤 스위트에도 속하지 않는 테스트와 훅을 가지며, 예를 들어 `describe()` 없이 작성된 Mocha `it()` 또는 `before()`가 있습니다. 루트 스위트는 `suite:start`를 받지 않습니다. 루트 스위트를 찾을 때는 제목 `(root)`가 아니라 이 필드를 사용하세요.
- `test.file`: 프레임워크가 보내는 경우(Mocha, Jasmine, Cucumber, Vitest가 보냄) 테스트의 스펙 파일 경로(Cucumber의 경우 feature 파일). 그룹화된 스펙 파일의 경우, 모든 `describe()` 밖에 있는 각 Mocha 테스트는 자체 스펙 파일을 가집니다. 모든 `describe()` 밖에 있는 Jasmine 테스트는 파일을 가지지 않습니다.
- `hookStats.state`: 베이스 리포터는 훅이 실패하면 `'failed'`로, 프레임워크가 훅을 건너뛰면(Mocha `this.skip()`, Cucumber 훅 결과 `SKIPPED`) `'skipped'`로 설정합니다. 통과한 훅은 `undefined`를 유지합니다. 리포터는 자체 stats에 `'passed'`를 설정할 수 있습니다(`AllureReporter`가 그렇게 함). 각 리포터는 자체 `HookStats`를 가집니다.

### 브라우저 이름 {#browser-name}

`runner.capabilities`는 세션의 capabilities입니다(멀티리모트 실행에서는 인스턴스 이름과 해당 capabilities의 맵). 실행된 브라우저를 표시하려면 `getBrowserNames(runner.capabilities, runner.isMultiRemote)`(`@wdio/reporter`의 export)를 사용하세요. 이 함수는 멀티리모트 인스턴스 순서대로 각 세션마다 하나의 이름을 반환합니다. 즉, `getBrowserName(caps)`의 결과(브라우저, 그렇지 않으면 Appium 앱), 그렇지 않으면 Appium 기기 이름입니다. 이 중 아무것도 없는 세션은 항목이 없습니다. 리포터에 브라우저 이름 옵션이 있다면, 사용자가 설정한 경우 그 옵션을 표시하고, 그렇지 않으면 이 이름들을 표시하세요. capabilities를 파일 이름이나 패키지 이름에 넣으려면 `sanitizeCaps(caps)`를 사용하세요. 이 함수는 하나의 capability 문자열을 반환합니다. 각 세션의 capabilities를 멀티리모트 인스턴스 이름과 함께 얻으려면 `getSessions(runner.capabilities, runner.isMultiRemote)`를 사용하세요. 이 함수는 `{ name?, capabilities }[]`를 반환하며(`name`은 멀티리모트 실행에서만 설정됨), `alwaysMatch`를 풀어내고, capabilities가 없는 멀티리모트 인스턴스는 이름과 빈 capabilities로 유지합니다. 모바일 세션을 기기 및 플랫폼과 함께 표시하려면 `getSessionNames(runner.capabilities, runner.isMultiRemote)`를 사용하세요. 이 함수는 이름에 ` on <device> (<platform> <version>)`를 추가하며(예: `MyApp.app on iPhone 17 (iOS 18.2)`), 데스크톱 브라우저는 그대로 둡니다.

`runner.specFileAttempt`는 `specFileRetries`를 사용할 때 스펙 파일의 시도 번호이며, 첫 번째는 `0`입니다. `process`를 수신하는 리포터는 protected 메서드인 `this.onProcess(event, handler)`를 사용해야 합니다. 하나의 프로세스가 작업마다 리포터를 생성할 수 있으며(예: Vitest), 리스너는 리포터의 러너가 종료될 때 제거됩니다. `@wdio/reporter`는 또한 `knownFramework(name)`(러너 설정의 프레임워크), `specFilePath(file)`(`file://`이 없는 스펙 파일 경로), `relativeSpecFile(file)`(작업 폴더 기준 경로)을 export합니다.

:::warning 실험적 기능

unit API, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath`, `relativeSpecFile`은 실험적 기능입니다: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` 및 훅의 `'skipped'` 상태. 이름과 결과는 변경될 수 있습니다.

:::

## `isSynchronised`까지 대기하기 {#wait-until-issynchronised}

리포터가 데이터를 보고하기 위해 비동기 작업(예: 로그 파일이나 기타 자산 업로드)을 실행해야 하는 경우, 사용자 정의 리포터에서 `isSynchronised` 메서드를 재정의하여 WebdriverIO 러너가 모든 계산이 끝날 때까지 기다리도록 할 수 있습니다. 이에 대한 예는 [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts)에서 확인할 수 있습니다:

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * isSynchronised 메서드 재정의
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * 로그 파일 동기화
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * 전송된 로그를 로그 버킷에서 제거
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

이렇게 하면 러너는 모든 로그 정보가 업로드될 때까지 기다립니다.

## NPM에 리포터 게시하기 {#publish-reporter-on-npm}

WebdriverIO 커뮤니티가 리포터를 더 쉽게 사용하고 찾을 수 있도록 다음 권장 사항을 따라주세요:

* 서비스는 다음 명명 규칙을 사용해야 합니다: `wdio-*-reporter`
* NPM 키워드 사용: `wdio-plugin`, `wdio-reporter`
* `main` 엔트리는 리포터의 인스턴스를 `export`해야 합니다
* 예제 리포터: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

권장 명명 패턴을 따르면 이름으로 서비스를 추가할 수 있습니다:

```js
// wdio-custom-reporter 추가
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### 게시된 서비스를 WDIO CLI 및 문서에 추가하기 {#add-published-service-to-wdio-cli-and-docs}

다른 사람들이 더 나은 테스트를 실행하는 데 도움이 될 수 있는 모든 새로운 플러그인에 진심으로 감사드립니다! 그런 플러그인을 만들었다면, 더 쉽게 찾을 수 있도록 CLI와 문서에 추가하는 것을 고려해 주세요.

다음 변경 사항을 포함하여 pull request를 올려주세요:

- CLI 모듈의 [지원되는 리포터](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) 목록에 서비스를 추가하세요
- 공식 Webdriver.io 페이지에 문서를 추가하기 위해 [리포터 목록](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json)을 보강하세요