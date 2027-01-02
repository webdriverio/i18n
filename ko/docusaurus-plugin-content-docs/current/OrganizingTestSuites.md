---
id: organizingsuites
title: 테스트 스위트 구성하기
description: "설정 파일 공유, 스펙을 스위트로 그룹화, 스펙 순차 실행, 테스트 포함 및 제외를 통해 점점 커지는 테스트 스위트를 체계적으로 구성하세요."
---

프로젝트가 커지면 필연적으로 통합 테스트가 점점 더 많이 추가됩니다. 이로 인해 빌드 시간이 늘어나고 생산성이 떨어집니다.

이를 방지하려면 테스트를 병렬로 실행해야 합니다. WebdriverIO는 이미 단일 세션 내에서 각 스펙(또는 Cucumber의 _feature 파일_)을 병렬로 테스트합니다. 일반적으로 스펙 파일 하나당 하나의 기능만 테스트하도록 하세요. 한 파일에 테스트가 너무 많거나 너무 적지 않도록 하세요. (하지만 여기에 정해진 규칙은 없습니다.)

테스트에 여러 개의 스펙 파일이 생기면 테스트를 동시에 실행하기 시작해야 합니다. 이를 위해 설정 파일에서 `maxInstances` 속성을 조정하세요. WebdriverIO는 최대 동시성으로 테스트를 실행할 수 있게 해줍니다. 즉, 파일과 테스트가 아무리 많더라도 모두 병렬로 실행할 수 있습니다. (물론 컴퓨터의 CPU, 동시성 제한 등 특정 한계의 영향은 받습니다.)

> 3개의 서로 다른 capability(Chrome, Firefox, Safari)가 있고 `maxInstances`를 `1`로 설정했다고 가정해 봅시다. WDIO 테스트 러너는 3개의 프로세스를 생성합니다. 따라서 스펙 파일이 10개이고 `maxInstances`를 `10`으로 설정하면 _모든_ 스펙 파일이 동시에 테스트되며 30개의 프로세스가 생성됩니다.

`maxInstances` 속성을 전역으로 정의하여 모든 브라우저에 대해 이 속성을 설정할 수 있습니다.

자체 WebDriver 그리드를 운영하는 경우 (예를 들어) 특정 브라우저에 대한 수용 능력이 다른 브라우저보다 더 클 수 있습니다. 이 경우 capability 객체에서 `maxInstances`를 _제한_할 수 있습니다:

```js
// wdio.conf.js
export const config = {
    // ...
    // 모든 브라우저에 대한 maxInstance 설정
    maxInstances: 10,
    // ...
    capabilities: [{
        browserName: 'firefox'
    }, {
        // maxInstances는 capability별로 덮어쓸 수 있습니다. 따라서 사내 WebDriver
        // 그리드에서 사용 가능한 firefox 인스턴스가 5개뿐이라면, 한 번에
        // 5개를 초과하는 인스턴스가 시작되지 않도록 할 수 있습니다.
        browserName: 'chrome'
    }],
    // ...
}
```

하나의 스펙 파일 *내부*의 테스트들도 각각 자체 브라우저 창에서 동시에 실행하려면 [스펙 파일 내 병렬 테스트](./ParallelTests.md)를 참조하세요.

## 메인 설정 파일 상속하기 {#inherit-from-main-config-file}

여러 환경(예: dev 및 integration)에서 테스트 스위트를 실행하는 경우, 여러 설정 파일을 사용하면 관리가 수월해질 수 있습니다.

[페이지 객체 개념](pageobjects)과 유사하게, 먼저 메인 설정 파일이 필요합니다. 이 파일에는 여러 환경에서 공유하는 모든 설정이 포함됩니다.

그런 다음 각 환경별로 또 다른 설정 파일을 만들고, 메인 설정을 환경별 설정으로 보완합니다:

```js
// wdio.dev.config.js
import { deepmerge } from 'deepmerge-ts'
import wdioConf from './wdio.conf.js'

// 메인 설정 파일을 기본값으로 사용하되 환경별 정보를 덮어씀
export const config = deepmerge(wdioConf.config, {
    capabilities: [
        // 여기에 추가 caps 정의
        // ...
    ],

    // 로컬 대신 sauce에서 테스트 실행
    user: process.env.SAUCE_USERNAME,
    key: process.env.SAUCE_ACCESS_KEY,
    services: ['sauce']
}, { clone: false })

// 추가 리포터 등록
config.reporters.push('allure')
```

## 테스트 스펙을 스위트로 그룹화하기 {#grouping-test-specs-in-suites}

테스트 스펙을 스위트로 그룹화하여 전체가 아닌 특정 스위트만 실행할 수 있습니다.

먼저 WDIO 설정에서 스위트를 정의합니다:

```js
// wdio.conf.js
export const config = {
    // 모든 테스트 정의
    specs: ['./test/specs/**/*.spec.js'],
    // ...
    // 특정 스위트 정의
    suites: {
        login: [
            './test/specs/login.success.spec.js',
            './test/specs/login.failure.spec.js'
        ],
        otherFeature: [
            // ...
        ]
    },
    // ...
}
```

이제 단일 스위트만 실행하려면 스위트 이름을 CLI 인자로 전달하면 됩니다:

```sh
wdio wdio.conf.js --suite login
```

또는 여러 스위트를 한 번에 실행할 수 있습니다:

```sh
wdio wdio.conf.js --suite login --suite otherFeature
```

## 순차 실행을 위한 테스트 스펙 그룹화 {#grouping-test-specs-to-run-sequentially}

위에서 설명한 것처럼 테스트를 동시에 실행하면 이점이 있습니다. 하지만 테스트를 그룹화하여 단일 인스턴스에서 순차적으로 실행하는 것이 유리한 경우도 있습니다. 주로 코드 트랜스파일이나 클라우드 인스턴스 프로비저닝처럼 설정 비용이 큰 경우가 그 예이며, 이 기능의 이점을 누리는 고급 사용 모델도 있습니다.

테스트를 그룹화하여 단일 인스턴스에서 실행하려면 specs 정의 내에서 배열로 정의하세요.

```json
    "specs": [
        [
            "./test/specs/test_login.js",
            "./test/specs/test_product_order.js",
            "./test/specs/test_checkout.js"
        ],
        "./test/specs/test_b*.js",
    ],
```
위 예시에서 'test_login.js', 'test_product_order.js', 'test_checkout.js' 테스트는 단일 인스턴스에서 순차적으로 실행되며, 각 "test_b*" 테스트는 개별 인스턴스에서 동시에 실행됩니다.

스위트에 정의된 스펙도 그룹화할 수 있으므로, 이제 다음과 같이 스위트를 정의할 수도 있습니다:
```json
    "suites": {
        end2end: [
            [
                "./test/specs/test_login.js",
                "./test/specs/test_product_order.js",
                "./test/specs/test_checkout.js"
            ]
        ],
        allb: ["./test/specs/test_b*.js"]
},
```
이 경우 "end2end" 스위트의 모든 테스트가 단일 인스턴스에서 실행됩니다.

패턴을 사용하여 테스트를 순차적으로 실행하면 스펙 파일이 알파벳 순서로 실행됩니다.

```json
  "suites": {
    end2end: ["./test/specs/test_*.js"]
  },
```

이렇게 하면 위 패턴과 일치하는 파일이 다음 순서로 실행됩니다:

```
  [
      "./test/specs/test_checkout.js",
      "./test/specs/test_login.js",
      "./test/specs/test_product_order.js"
  ]
```

## 선택한 테스트 실행하기 {#run-selected-tests}

경우에 따라 스위트 중 단일 테스트(또는 테스트의 일부)만 실행하고 싶을 수 있습니다.

`--spec` 파라미터를 사용하면 실행할 _suite_(Mocha, Jasmine) 또는 _feature_(Cucumber)를 지정할 수 있습니다. 경로는 현재 작업 디렉터리를 기준으로 해석됩니다.

예를 들어, 로그인 테스트만 실행하려면:

```sh
wdio wdio.conf.js --spec ./test/specs/e2e/login.js
```

또는 여러 스펙을 한 번에 실행할 수 있습니다:

```sh
wdio wdio.conf.js --spec ./test/specs/signup.js --spec ./test/specs/forgot-password.js
```

`--spec` 값이 특정 스펙 파일을 가리키지 않는 경우, 대신 설정에 정의된 스펙 파일 이름을 필터링하는 데 사용됩니다.

스펙 파일 이름에 "dialog"라는 단어가 포함된 모든 스펙을 실행하려면 다음을 사용할 수 있습니다:

```sh
wdio wdio.conf.js --spec dialog
```

각 테스트 파일은 단일 테스트 러너 프로세스에서 실행된다는 점에 유의하세요. 파일을 미리 스캔하지 않기 때문에(`wdio`로 파일 이름을 파이프하는 방법은 다음 섹션을 참조하세요), 스펙 파일 상단에 (예를 들어) `describe.only`를 사용하여 Mocha가 해당 스위트만 실행하도록 지시하는 것은 _불가능합니다_.

이 기능을 사용하면 같은 목표를 달성할 수 있습니다.

`--spec` 옵션이 제공되면 설정의 `specs` 또는 capability의 `wdio:specs`에 정의된 모든 패턴을 덮어씁니다.

## 선택한 테스트 제외하기 {#exclude-selected-tests}

필요한 경우 특정 스펙 파일을 실행에서 제외하려면 `--exclude` 파라미터(Mocha, Jasmine) 또는 feature(Cucumber)를 사용할 수 있습니다.

예를 들어, 테스트 실행에서 로그인 테스트를 제외하려면:

```sh
wdio wdio.conf.js --exclude ./test/specs/e2e/login.js
```

또는 여러 스펙 파일을 제외할 수 있습니다:

 ```sh
wdio wdio.conf.js --exclude ./test/specs/signup.js --exclude ./test/specs/forgot-password.js
```

또는 스위트를 사용하여 필터링할 때 스펙 파일을 제외할 수 있습니다:

```sh
wdio wdio.conf.js --suite login --exclude ./test/specs/e2e/login.js
```

각 `--exclude` 값은 그 자체로 경로 또는 키워드이므로 둘을 섞어서 사용할 수 있습니다. `/`, `\` 또는 `*`가 포함된 값은 경로입니다. 경로는 작업 폴더를 기준으로 해석된 다음, 설정 파일이 있는 폴더를 기준으로 해석됩니다. 어떤 파일과도 일치하지 않는 경로는 오류가 되며, 키워드도 함께 전달한 경우에는 경고가 됩니다.

`dialog`나 `login.js`와 같은 그 외의 값은 키워드로, 설정에 정의된 스펙 파일 이름을 필터링합니다.

스펙 파일 이름에 "dialog"라는 단어가 포함된 모든 스펙을 제외하려면 다음을 사용할 수 있습니다:

```sh
wdio wdio.conf.js --exclude dialog
```

### 전체 스위트 제외하기 {#exclude-an-entire-suite}

이름으로 전체 스위트를 제외할 수도 있습니다. 제외 값이 설정에 정의된 스위트 이름과 일치하고 파일 경로처럼 보이지 않는 경우, 해당 스위트 전체를 건너뜁니다:

```sh
wdio wdio.conf.js --suite login --suite checkout --exclude login
```

이렇게 하면 `login` 스위트를 완전히 건너뛰고 `checkout` 스위트만 실행됩니다.

스위트와 스펙 패턴을 섞어서 제외하는 것도 예상대로 동작합니다:

```sh
wdio wdio.conf.js --suite login --exclude dialog --exclude signup
```

이 예시에서 `signup`이 정의된 스위트 이름이라면 해당 스위트가 제외됩니다. `dialog` 패턴은 파일 이름에 "dialog"가 포함된 모든 스펙 파일을 걸러냅니다.

:::note
`--suite X`와 `--exclude X`를 모두 지정하면 제외가 우선하며 스위트 `X`는 실행되지 않습니다.
:::

`--exclude` 옵션이 제공되면 설정의 `exclude` 패턴을 대체합니다. capability의 `wdio:exclude`는 여전히 적용됩니다.

## 스위트와 테스트 스펙 함께 실행하기 {#run-suites-and-test-specs}

개별 스펙과 함께 전체 스위트를 실행합니다.

```sh
wdio wdio.conf.js --suite login --spec ./test/specs/signup.js
```

## 여러 특정 테스트 스펙 실행하기 {#run-multiple-specific-test-specs}

지속적 통합(CI) 환경 등에서는 실행할 여러 스펙 세트를 지정해야 할 때가 있습니다. WebdriverIO의 `wdio` 커맨드 라인 유틸리티는 (`find`, `grep` 등에서) 파이프로 전달된 파일 이름을 받아들입니다.

파이프로 전달된 파일 이름은 설정의 `spec` 목록에 지정된 glob 또는 파일 이름 목록을 덮어씁니다.

```sh
grep -r -l --include "*.js" "myText" | wdio wdio.conf.js
```

_**참고:** 이 방법은 단일 스펙 실행을 위한 `--spec` 플래그를_ 덮어쓰지 않습니다_._

## MochaOpts로 특정 테스트 실행하기 {#running-specific-tests-with-mochaopts}

wdio CLI에 Mocha 전용 인자인 `--mochaOpts.grep`을 전달하여 실행할 특정 `suite|describe` 및/또는 `it|test`를 필터링할 수도 있습니다.

```sh
wdio wdio.conf.js --mochaOpts.grep myText
wdio wdio.conf.js --mochaOpts.grep "Text with spaces"
```

_**참고:** Mocha는 WDIO 테스트 러너가 인스턴스를 생성한 후에 테스트를 필터링하므로, 여러 인스턴스가 생성되지만 실제로는 실행되지 않는 것을 볼 수 있습니다._

## MochaOpts로 특정 테스트 제외하기 {#exclude-specific-tests-with-mochaopts}

wdio CLI에 Mocha 전용 인자인 `--mochaOpts.invert`를 전달하여 제외할 특정 `suite|describe` 및/또는 `it|test`를 필터링할 수도 있습니다. `--mochaOpts.invert`는 `--mochaOpts.grep`과 반대로 동작합니다.

```sh
wdio wdio.conf.js --mochaOpts.grep "string|regex" --mochaOpts.invert
wdio wdio.conf.js --spec ./test/specs/e2e/login.js --mochaOpts.grep "string|regex" --mochaOpts.invert
```

_**참고:** Mocha는 WDIO 테스트 러너가 인스턴스를 생성한 후에 테스트를 필터링하므로, 여러 인스턴스가 생성되지만 실제로는 실행되지 않는 것을 볼 수 있습니다._

## 실패 후 테스트 중단하기 {#stop-testing-after-failure}

`bail` 옵션을 사용하면 테스트가 실패했을 때 WebdriverIO가 테스트를 중단하도록 할 수 있습니다.

이는 빌드가 실패할 것을 이미 알고 있는 대규모 테스트 스위트에서, 전체 테스트 실행을 오래 기다리는 것을 피하고 싶을 때 유용합니다.

`bail` 옵션은 숫자를 받으며, 이 숫자는 WebDriver가 전체 테스트 실행을 중단하기 전까지 허용되는 테스트 실패 횟수를 지정합니다. 기본값은 `0`으로, 찾을 수 있는 모든 테스트 스펙을 항상 실행한다는 의미입니다.

bail 설정에 대한 추가 정보는 [옵션 페이지](configuration)를 참조하세요.
## 실행 옵션 우선순위 {#run-options-hierarchy}

실행할 스펙을 선언할 때는 어떤 패턴이 우선하는지를 정의하는 특정 우선순위가 있습니다. 현재 우선순위가 높은 것부터 낮은 순으로 다음과 같이 동작합니다:

> CLI `--spec` 인자 > capability `wdio:specs` > 설정 `specs`
> CLI `--exclude` 인자 > 설정 `exclude`. capability의 `wdio:exclude`는 항상 추가됩니다.

설정 파라미터만 주어진 경우 모든 capability에 사용됩니다. 그러나 capability 수준에서 패턴을 정의하면 설정 패턴 대신 해당 패턴이 사용됩니다. 마지막으로, 커맨드 라인에서 정의한 스펙 패턴은 주어진 다른 모든 패턴을 덮어씁니다.

### capability에 정의된 스펙 패턴 사용하기 {#using-capability-defined-spec-patterns}

capability 수준에서 스펙 패턴을 정의하면 설정 수준에서 정의된 모든 패턴을 덮어씁니다. 이는 서로 다른 디바이스 capability에 따라 테스트를 분리해야 할 때 유용합니다. 이러한 경우에는 설정 수준에서 일반적인 스펙 패턴을, capability 수준에서 더 구체적인 패턴을 사용하는 것이 더 유용합니다.

예를 들어, Android 테스트용 디렉터리와 iOS 테스트용 디렉터리, 두 개의 디렉터리가 있다고 가정해 봅시다.

설정 파일에서는 특정 디바이스에 국한되지 않는 테스트를 위해 다음과 같이 패턴을 정의할 수 있습니다:

```js
{
    specs: ['tests/general/**/*.js']
}
```

그런 다음 Android와 iOS 디바이스에 대해 각각 다른 capability를 가지게 되며, 패턴은 다음과 같을 수 있습니다:

```json
{
  "platformName": "Android",
  "wdio:specs": [
    "tests/android/**/*.js"
  ]
}
```

```json
{
  "platformName": "iOS",
  "wdio:specs": [
    "tests/ios/**/*.js"
  ]
}
```

설정 파일에 이 두 capability가 모두 필요한 경우, Android 디바이스는 "android" 네임스페이스 아래의 테스트만 실행하고 iOS 테스트는 "ios" 네임스페이스 아래의 테스트만 실행합니다!

```js
//wdio.conf.js
export const config = {
    "specs": [
        "tests/general/**/*.js"
    ],
    "capabilities": [
        {
            platformName: "Android",
            "wdio:specs": ["tests/android/**/*.js"],
            //...
        },
        {
            platformName: "iOS",
            "wdio:specs": ["tests/ios/**/*.js"],
            //...
        },
        {
            platformName: "Chrome",
            //설정 수준의 specs가 사용됩니다
        }
    ]
}
```