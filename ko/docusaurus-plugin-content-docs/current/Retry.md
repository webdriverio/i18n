---
id: retry
title: 불안정한 테스트 재시도
description: "Mocha, Jasmine 또는 Cucumber에서 불안정한 테스트를 재시도하고, 전체 스펙 파일을 재실행하며, 특정 테스트를 여러 번 실행하여 불안정성을 감지합니다."
---

WebdriverIO 테스트러너를 사용하면 불안정한 네트워크나 경쟁 상태(race condition) 등으로 인해 불안정한 것으로 판명된 특정 테스트를 재실행할 수 있습니다. (하지만 테스트가 불안정해질 때 단순히 재실행 횟수를 늘리는 것은 권장하지 않습니다!)

## Mocha에서 스위트 재실행 {#rerun-suites-in-mocha}

Mocha 버전 3부터는 전체 테스트 스위트(`describe` 블록 내부의 모든 것)를 재실행할 수 있습니다. Mocha를 사용한다면 특정 테스트 블록(`it` 블록 내부의 모든 것)만 재실행할 수 있는 WebdriverIO 구현 대신 이 재시도 메커니즘을 사용하는 것이 좋습니다. `this.retries()` 메서드를 사용하려면 [Mocha 문서](https://mochajs.org/#arrow-functions)에 설명된 대로 스위트 블록 `describe`에서 화살표 함수 `() => {}` 대신 바인딩되지 않은 함수 `function(){}`를 사용해야 합니다. Mocha를 사용하면 `wdio.conf.js`의 `mochaOpts.retries`를 사용하여 모든 스펙에 대한 재시도 횟수를 설정할 수도 있습니다.

다음은 예시입니다:

```js
describe('retries', function () {
    // 이 스위트의 모든 테스트를 최대 4번까지 재시도
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // 이 테스트는 최대 2번까지만 재시도하도록 지정
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## Jasmine 또는 Mocha에서 단일 테스트 재실행 {#rerun-single-tests-in-jasmine-or-mocha}

특정 테스트 블록을 재실행하려면 테스트 블록 함수 뒤에 마지막 매개변수로 재실행 횟수를 지정하면 됩니다:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * 최대 4번 실행되는 스펙 (실제 실행 1번 + 재실행 3번)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // 재시도 횟수를 반환
        // ...
    }, 3)
})
```

훅에도 동일하게 적용됩니다:

```js
describe('my flaky app', () => {
    /**
     * 최대 2번 실행되는 훅 (실제 실행 1번 + 재실행 1번)
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * 최대 4번 실행되는 스펙 (실제 실행 1번 + 재실행 3번)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // 재시도 횟수를 반환
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

훅에도 동일하게 적용됩니다:

```js
describe('my flaky app', () => {
    /**
     * 최대 2번 실행되는 훅 (실제 실행 1번 + 재실행 1번)
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

Jasmine을 사용하는 경우 두 번째 매개변수는 타임아웃용으로 예약되어 있습니다. 재시도 매개변수를 적용하려면 타임아웃을 기본값인 `jasmine.DEFAULT_TIMEOUT_INTERVAL`로 설정한 다음 재시도 횟수를 지정해야 합니다.

</TabItem>
</Tabs>

이 재시도 메커니즘은 단일 훅이나 테스트 블록만 재시도할 수 있습니다. 테스트에 애플리케이션을 설정하는 훅이 함께 있는 경우, 해당 훅은 실행되지 않습니다. [Mocha는](https://mochajs.org/#retry-tests) 이러한 동작을 제공하는 네이티브 테스트 재시도를 지원하지만 Jasmine은 지원하지 않습니다. 실행된 재시도 횟수는 `afterTest` 훅에서 확인할 수 있습니다.

Mocha에서는 테스트나 훅의 모든 시도가 해당 타임아웃을 공유합니다. Mocha는 타이머를 한 번만 시작하며, 모든 시도의 합계 시간이 타임아웃을 초과하면 테스트를 실패 처리합니다. 따라서 이 메커니즘은 실패한 테스트나 훅(예: 실패한 어설션이나 명령)은 재시도하지만, 타임아웃에 도달한 경우에는 이후 시도가 제시간에 완료될 수 없으므로 재시도하지 않습니다. WebdriverIO 재시도를 사용하는 테스트나 훅의 타임아웃 오류에는 타임아웃이 발생한 시도가 표시됩니다(예: `(WDIO attempt 2/3)`). 타임아웃이 발생할 수 있는 테스트에는 [Mocha의 재시도](https://mochajs.org/#retry-tests)(`this.retries()`)를 사용하세요. Mocha는 각 시도를 전체 타임아웃으로 다시 실행합니다.

## Cucumber에서 재실행 {#rerunning-in-cucumber}

### Cucumber에서 전체 스위트 재실행 {#rerun-full-suites-in-cucumber}

cucumber >=6의 경우 [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) 구성 옵션과 선택적 매개변수인 `retryTagFilter`를 함께 제공하여 실패한 시나리오 전체 또는 일부가 성공할 때까지 추가로 재시도되도록 할 수 있습니다.

### Cucumber에서 스텝 정의 재실행 {#rerun-step-definitions-in-cucumber}

특정 스텝 정의에 대한 재실행 횟수를 정의하려면 다음과 같이 재시도 옵션을 적용하면 됩니다:

```js
export default function () {
    /**
     * 최대 3번 실행되는 스텝 정의 (실제 실행 1번 + 재실행 2번)
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

재실행은 스텝 정의 파일에서만 정의할 수 있으며, 피처 파일에서는 정의할 수 없습니다.

## 스펙 파일 단위로 재시도 추가 {#add-retries-on-a-per-specfile-basis}

이전에는 테스트 수준과 스위트 수준의 재시도만 사용할 수 있었으며, 대부분의 경우 이것으로 충분합니다.

하지만 상태(예: 서버나 데이터베이스)를 포함하는 테스트에서는 첫 번째 테스트 실패 후 상태가 유효하지 않게 남을 수 있습니다. 이후의 재시도는 유효하지 않은 상태에서 시작하므로 통과할 가능성이 전혀 없을 수 있습니다.

각 스펙 파일마다 새로운 `browser` 인스턴스가 생성되므로, 이곳은 다른 상태(서버, 데이터베이스)를 훅으로 연결하고 설정하기에 이상적인 위치입니다. 이 수준에서의 재시도는 마치 새로운 스펙 파일인 것처럼 전체 설정 과정이 단순히 반복된다는 것을 의미합니다.

Vitest 프레임워크는 `specFileRetries`를 무시합니다. 대신 `vitestOpts.retry`를 사용하세요.

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * 스펙 파일 전체가 실패했을 때 전체 스펙 파일을 재시도하는 횟수
     */
    specFileRetries: 1,
    /**
     * 스펙 파일 재시도 사이의 지연 시간(초)
     */
    specFileRetriesDelay: 0,
    /**
     * 재시도되는 스펙 파일을 대기열의 맨 앞에 삽입하여 즉시 재시도
     */
    specFileRetriesDeferred: false
}
```

## 특정 테스트를 여러 번 실행 {#run-a-specific-test-multiple-times}

이는 코드베이스에 불안정한 테스트가 유입되는 것을 방지하는 데 도움이 됩니다. `--repeat` cli 옵션을 추가하면 지정된 스펙 또는 스위트를 N번 실행합니다. 이 cli 플래그를 사용할 때는 `--spec` 또는 `--suite` 플래그도 반드시 지정해야 합니다.

코드베이스에 새로운 테스트를 추가할 때, 특히 CI/CD 프로세스를 통해 추가하는 경우 테스트가 통과하여 병합되었다가 나중에 불안정해질 수 있습니다. 이러한 불안정성은 네트워크 문제, 서버 부하, 데이터베이스 크기 등 여러 요인에서 비롯될 수 있습니다. CD/CD 프로세스에서 `--repeat` 플래그를 사용하면 이러한 불안정한 테스트가 메인 코드베이스에 병합되기 전에 발견하는 데 도움이 됩니다.

한 가지 전략은 CI/CD 프로세스에서 평소처럼 테스트를 실행하되, 새로운 테스트를 도입하는 경우 `--spec`에 새 스펙을 지정하고 `--repeat`과 함께 또 다른 테스트 세트를 실행하여 새 테스트를 x번 실행하는 것입니다. 그중 한 번이라도 테스트가 실패하면 해당 테스트는 병합되지 않으며, 실패한 원인을 조사해야 합니다.

```sh
# example.e2e.js 스펙을 5번 실행합니다
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```