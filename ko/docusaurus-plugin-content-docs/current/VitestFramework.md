---
id: vitest-framework
title: Vitest 프레임워크
description: "WDIO testrunner로 Vitest 스펙을 실행합니다: framework 'vitest'와 vitestOpts를 구성하고, globalSetup과 setupFiles로 설정을 공유하며, fixture, 동시 실행 테스트, mock, snapshot 및 재시도를 사용합니다."
---

WebdriverIO 스펙에서 Vitest의 테스트 API, 특히 `test.extend`를 사용한 [fixture](pageobjects#page-objects-as-fixtures)와 `test.concurrent`를 사용하려면 Vitest 프레임워크(`framework: 'vitest'`)를 사용하세요. 테스트 스케줄링은 Vitest가 담당하므로 testrunner는 WDIO 워커를 시작하지 않습니다. 대부분의 프로젝트에서는 여전히 Mocha가 기본 선택입니다. [프레임워크](frameworks)를 참조하세요.

## 설치 {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest`는 peer dependency이므로 프로젝트와 어댑터가 하나의 사본을 공유합니다. `expect-webdriverio`는 어댑터와 함께 설치됩니다. `npm init wdio`는 새로운 웹 및 모바일 E2E 프로젝트에 Vitest를 선택지로 제공하며, `npx wdio install framework vitest`는 기존 프로젝트에 Vitest를 설정합니다.

## 구성 {#configuration}

아래 구성은 이 가이드에서 언급하는 모든 옵션을 설정합니다.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    maxInstances: 2,
    bail: 1,
    capabilities: [{
        browserName: 'chrome',
        webSocketUrl: true,
        'wdio:experimentalBiDiCommands': true,
        'goog:chromeOptions': { args: ['--headless=new'] }
    }],
    reporters: [['junit', { outputDir: './results' }]],
    vitestOpts: {
        parallelMode: 'contexts',
        maxParallelContexts: 4,
        globalSetup: ['./global-setup.ts'],
        setupFiles: ['./setup.ts'],
        retry: 2,
        testTimeout: 60_000,
        hookTimeout: 120_000,
        sequence: { shuffle: true, seed: 42 },
        reporters: ['default', ['junit', { outputFile: './results/vitest-junit.xml' }]]
    },
    before: async function () {
        await browser.setWindowSize(1280, 800)
    }
}
```

`vitestOpts`는 Vitest의 `test` 옵션을 받지만, 프레임워크가 직접 읽는 두 가지 옵션은 예외입니다:

- `parallelMode`: `test.concurrent` 테스트를 동시에 실행하며, 각 테스트는 자체 브라우징 컨텍스트에서 실행됩니다. WebDriver BiDi 세션이 필요합니다. 테스트가 로그인하거나 쿠키를 변경하는 경우, 각 테스트에 자체 스토리지를 제공하는 `'userContexts'`를 선택하세요.
- `maxParallelContexts`: 한 번에 실행되는 동시 테스트의 수를 제한합니다. Vitest의 `maxConcurrency`에 매핑됩니다. 기본값: `os.cpus().length`.

프레임워크는 항상 `include`(WDIO `specs`에서 가져옴)와 `pool`을 직접 설정하므로, `vitestOpts`에서 이 값들을 지정해도 효과가 없습니다.

최상위 `bail`은 Vitest의 `bail`을 설정하고, `maxInstances`(또는 capability별 `wdio:maxInstances`)는 Vitest의 `maxWorkers`를 설정합니다. `reporters`의 WDIO 리포터는 결과를 받고, `vitestOpts.reporters`는 Vitest 자체 출력을 구성합니다. [리포터](#reporters)를 참조하세요.

다른 WDIO 프로젝트와 동일하게 실행하세요:

```sh
npx wdio run wdio.conf.ts
```

## 전역 변수와 TypeScript {#globals-and-typescript}

Vitest 전역 변수는 런타임에 활성화됩니다. `browser`, `driver`, `$`, `$$` 및 `expect`도 전역 변수이므로 스펙에서 import하지 않아도 됩니다. 구성의 `waitforTimeout`과 `waitforInterval`은 `expect` 대기의 기본값을 설정합니다.

TypeScript가 타입을 인식할 수 있도록 `describe`, `test` 및 훅은 `vitest`에서 import하세요.

전역 `expect`는 WebdriverIO [assertion 라이브러리](assertion)(`expect-webdriverio`)이며, Vitest 자체의 `expect`를 대체합니다. 절대로 `import { expect } from 'vitest'`를 사용하지 마세요: 해당 `expect`에는 `toBeDisplayed`와 같은 WebdriverIO matcher가 없습니다. snapshot과 같은 Vitest matcher를 사용하려면 테스트 컨텍스트의 `expect`를 사용하세요. [Snapshot](#snapshots)을 참조하세요.

각 capability는 `<browserName>-<index>` 형식의 이름(예: `chrome-0`)을 가진 하나의 Vitest 프로젝트가 됩니다. 모든 스펙 파일은 `beforeAll`에서 자체 브라우저 세션을 열고 `afterAll`에서 닫습니다.

TypeScript의 경우, 전역 변수와 `vitestOpts`에 타입이 지정되도록 `types`에 `@wdio/globals/types`와 `@wdio/vitest-framework`를 추가하세요:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## 전역 설정 {#global-setup}

`vitestOpts.globalSetup`은 capability마다가 아니라 `wdio run`당 한 번, Vitest 메인 프로세스에서 실행됩니다. 그곳에는 브라우저 세션이 존재하지 않으므로 `browser`는 undefined입니다. API 또는 데이터 설정에 사용하세요.
설정 파일에서 `project.provide(key, value)`를 사용하고 스펙에서 `vitest`의 `inject(key)`를 사용하여 스펙에 값을 전달하세요:

```ts title="global-setup.ts"
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
    export interface ProvidedContext {
        testUser: { name: string, password: string }
    }
}

export default async function setup (project: TestProject) {
    project.provide('testUser', { name: `user-${Date.now()}`, password: 'SuperSecret!' })
}
```

```ts title="test/specs/login.spec.ts"
import { inject, test } from 'vitest'

test('logs in with the provided user', async ({ expect }) => {
    await browser.url('/login')
    expect(inject('testUser').name).toMatch(/^user-/)
})
```

`ProvidedContext` 확장은 `global-setup.ts`가 `tsconfig.json` 프로그램에 포함된 경우에만 `inject()`에 타입을 지정합니다.

WDIO 구성이나 런처 서비스가 필요한 경우에는 WDIO `onPrepare` 및 `onComplete` 훅을 대안으로 사용할 수 있습니다. 이 훅들은 런처에서 한 번 실행됩니다. 각 Vitest 워커가 구성 파일을 다시 파싱하기 때문에 `onPrepare`에서 최상위 구성에 적용한 변경 사항은 스펙에 전달되지 않습니다. capability에 대한 변경 사항은 전달됩니다.

## 전역 훅과 설정 파일 {#global-hooks-and-setup-files}

`wdio.conf.ts`의 WDIO 훅은 Vitest 워커에서 실행됩니다: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` 및 `afterSession`. `beforeSession`, `before`, `after` 및 `afterSession`은 스펙 파일당 한 번, `beforeTest`와 `afterTest`는 테스트당 한 번 실행됩니다. 런처 훅인 `onPrepare`와 `onComplete`는 실행당 한 번 실행됩니다.

다음 훅은 실행되지 않습니다: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` 및 `onWorkerEnd`.

모든 스펙의 모든 테스트 전후에 실행되어야 하는 코드에는 설정 파일을 사용하세요. `vitestOpts.setupFiles`는 스펙 파일당 한 번, 해당 파일의 테스트 전에 실행됩니다. 그곳에서 루트 `beforeEach` 또는 `afterEach` 훅을 등록하면 모든 스펙에 적용됩니다. 다음 예제는 테스트가 실패할 때 스크린샷을 찍습니다:

```ts title="setup.ts"
import { mkdirSync } from 'node:fs'
import { beforeEach, onTestFailed } from 'vitest'

beforeEach(({ task }) => {
    onTestFailed(async () => {
        mkdirSync('./results', { recursive: true })
        await browser.saveScreenshot(`./results/${task.fullTestName.replace(/\W+/g, '_')}.png`)
    })
})
```

`onTestFailed`는 현재 테스트에 대해서만 핸들러를 등록하므로, 테스트가 동시에 실행될 때도 올바르게 동작합니다. 훅의 컨텍스트 인수는 일반 매개변수가 아니라 구조 분해(`({ task })`)하여 사용하세요: 스펙에서 `test.extend`를 사용하면, Vitest는 첫 번째 인수가 객체 패턴이 아닌 훅을 `FixtureParseError`로 거부합니다.

## Fixture {#fixtures}

`test.extend`로 정의된 Vitest fixture는 각 테스트에 해당 테스트가 시그니처에 선언한 page object를 제공합니다. 파일 범위 fixture(`{ scope: 'file' }`)는 대신 스펙 파일당 한 번 실행됩니다. fixture의 첫 번째 인수는 다른 fixture를 사용하지 않더라도 반드시 구조 분해해야 합니다:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest는 첫 번째 인수가 구조 분해되어야 합니다
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

테스트 범위 page object도 같은 방식으로 작동합니다. fixture는 `test.concurrent` 테스트 내부에서도 실행되므로, fixture의 명령은 해당 테스트의 창을 대상으로 합니다. [fixture로서의 page object](pageobjects#page-objects-as-fixtures) 섹션에 로그인과 로그아웃을 포함한 전체 예제가 있습니다.

## 동시 실행 테스트 {#concurrent-tests}

`describe.concurrent`와 `test.concurrent`는 하나의 스펙 파일의 테스트를 동시에 실행하며, 각 테스트는 자체 브라우저 창에서 실행됩니다. 이를 위해서는 `vitestOpts.parallelMode`와 `'wdio:experimentalBiDiCommands': true` capability를 갖춘 WebDriver BiDi 세션(`webSocketUrl: true`)이 필요합니다. 요소 명령에서 달라지는 점은 [스펙 파일 내 병렬 테스트](ParallelTests.md)를 참조하세요.

```ts title="test/specs/checkout.spec.ts"
import { describe, test } from 'vitest'

describe.concurrent('checkout', () => {
    test('guest', async () => {
        await browser.url('/checkout')
        await expect($('h1')).toHaveText('Checkout')
    })

    test('member', async () => {
        await browser.url('/checkout?member=1')
        await expect($('h1')).toHaveText('Checkout')
    })
})
```

`parallelMode`가 없으면 다음 오류와 함께 실행이 실패합니다:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

capability가 없으면 다음 오류와 함께 실패합니다:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## 테이블 테스트 {#table-tests}

`test.for`는 각 케이스를 첫 번째 인수로, 테스트 컨텍스트를 두 번째 인수로 전달하므로 그곳에서 컨텍스트 `expect`를 사용할 수 있습니다:

```ts title="test/specs/search.spec.ts"
import { describe, test } from 'vitest'

test.for(['webdriver', 'vitest'])('searches for %s', async (term, { expect }) => {
    await browser.url(`/search?q=${term}`)
    expect(await $('h1').getText()).toContain(term)
})

describe.each([
    { term: 'webdriver', expected: 'WebdriverIO' },
    { term: 'vitest', expected: 'Vitest' }
])('search for $term', ({ term, expected }) => {
    test('shows the result', async () => {
        await browser.url(`/search?q=${term}`)
        await expect($('h1')).toHaveText(expected, { containing: true })
    })
})
```

`test.each`는 단일 테스트에 대해 `describe.each`와 같은 방식으로 작동합니다.

## 재시도 {#retries}

`vitestOpts.retry`는 실패한 모든 테스트를 재시도합니다. 테스트는 두 번째 인수로 자체 재시도 횟수를 설정할 수 있으며, `test.fails`는 테스트가 예외를 던질 때 통과합니다:

```ts title="test/specs/report.spec.ts"
import { test } from 'vitest'

test('loads the report', { retry: 2 }, async () => {
    await browser.url('/report')
    await expect($('#report')).toBeDisplayed()
})

test.fails('keeps the legacy banner hidden', async () => {
    await browser.url('/')
    await expect($('#legacy-banner')).toBeDisplayed()
})
```

모든 시도는 WDIO 리포터에 보고됩니다: 실패한 시도는 재시도로, 마지막 시도는 결과로 보고됩니다. `specFileRetries`는 무시되므로 대신 `vitestOpts.retry`를 사용하세요.

## 샤딩과 필터링 {#sharding-and-filtering}

`wdio run --shard=1/2`는 WDIO 런처가 처리합니다. 런처는 스펙 파일을 샤드 간에 분할하며, 스펙 파일이 없는 샤드는 Vitest를 시작하지 않고 종료됩니다:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard`는 Vitest의 샤드 문자열(예: `'1/2'`)을 받아 Vitest에 전달하며, Vitest가 자체적으로 테스트를 샤딩합니다:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

두 가지를 함께 사용하지 마세요. 런처가 먼저 스펙 파일을 분할한 다음, Vitest가 각 샤드 내부에서 다시 분할하므로 두 번 샤딩되어 각 샤드가 자신의 스펙 중 일부만 실행하게 됩니다.

`--spec`과 `exclude`는 다른 프레임워크와 마찬가지로 스펙 파일을 선택합니다. `wdio run`에는 `--grep` 옵션이 없으므로, 이름이 일치하는 테스트만 실행하려면 `vitestOpts.testNamePattern`을 사용하세요:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

[구성](#configuration) 예제에 나온 것처럼, `vitestOpts`에서 `sequence.shuffle`을 `sequence.seed`와 함께 사용하면 재현 가능한 무작위 순서로 테스트를 실행할 수 있습니다.

## 모킹 {#mocking}

Vitest의 모킹 API는 Vitest 워커에서 작동하므로, 헬퍼 모듈과 같은 Node 코드를 모킹하고 브라우저 명령을 스파이할 수 있습니다:

```ts title="test/specs/mocking.spec.ts"
import { afterEach, describe, test, vi } from 'vitest'

import { formatPrice } from '../helpers/price.js'

vi.mock('../helpers/price.js', () => ({
    formatPrice: vi.fn(() => 'mocked price')
}))

describe('mocking', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    test('replaces a helper', async ({ expect }) => {
        expect(formatPrice(10)).toBe('mocked price')
    })

    test('spies on a browser command', async ({ expect }) => {
        const getTitle = vi.spyOn(browser, 'getTitle')
        await browser.url('/')
        await browser.getTitle()
        expect(getTitle).toHaveBeenCalledTimes(1)
    })
})
```

`vi.useFakeTimers()`는 브라우저 시계가 아닌 Node 워커의 타이머만 가짜로 만듭니다. 페이지에서 시간을 제어하려면 `browser.emulate('clock')`을 사용하세요.

## Snapshot {#snapshots}

전역 `expect`는 WebdriverIO assertion 라이브러리이며, snapshot matcher가 없습니다. `toMatchSnapshot`과 `toMatchInlineSnapshot`에는 테스트 컨텍스트의 `expect`를 사용하세요. 컨텍스트 `expect`에는 `toBeDisplayed`와 같은 WebdriverIO matcher가 없으므로 먼저 텍스트를 추출하세요:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## 테스트 건너뛰기 {#skipping-tests}

런타임에 테스트를 건너뛰려면 `ctx.skip(condition, note)`를 사용하세요. 조건이 true이면 테스트가 중지됩니다:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf`는 수집 시점에 결정하므로, `process.env`와 같이 세션이 시작되기 전에 존재하는 값에만 사용하세요. `browser`는 `beforeAll`에서 설정되기 때문에 `test.skipIf(browser...)`는 수집 시점에 `ReferenceError: browser is not defined`로 실패합니다.

## 리포터 {#reporters}

- `reporters`의 `junit`, `allure`, `json`, `html`과 같은 WDIO 파일 리포터는 결과를 받습니다.
- 콘솔 출력은 Vitest가 담당하므로 콘솔 리포터인 `spec`, `dot` 및 `concise`는 무시됩니다. 콘솔 출력을 변경하려면 `vitestOpts.reporters`를 설정하세요.
- `vitestOpts.reporters`는 `'junit'` 또는 `'json'`과 같은 Vitest 자체 리포터를 받습니다. Vitest의 `html` 리포터를 사용하려면 `@vitest/ui`가 설치되어 있어야 합니다.
- `ctx.annotate`와 테스트 태그는 Vitest 리포터에만 전달됩니다.

## 프로그래밍 방식으로 실행하기 {#running-programmatically}

`Launcher.run()`은 종료 코드를 반환합니다. 다른 프레임워크와 마찬가지로 `process.exitCode`를 설정하지 않으므로, 직접 코드를 `process.exit`에 전달하세요:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## 제한 사항 {#limitations}

[패키지 README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md)에 모든 제한 사항이 나열되어 있습니다. 가장 일반적인 제한 사항은 다음과 같습니다:

- Multi-remote capability는 아직 지원되지 않습니다.
- 전역 `expect`가 `expect-webdriverio`에서 제공되므로 `expect.poll`을 사용할 수 없습니다.
- WebDriver 명령이 WDIO 리포터에 보고되지 않으므로, Allure에 WebDriver 단계와 자동 스크린샷이 표시되지 않습니다.
- `--watch`, `--repeat` 및 capability별 `wdio:specs` 또는 `wdio:exclude`는 지원되지 않습니다. testrunner는 이를 무시하지 않고 오류와 함께 중지됩니다.