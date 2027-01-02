---
id: customservices
title: 커스텀 서비스
description: "테스트러너 훅을 사용하여 WDIO 테스트러너용 커스텀 런처 또는 워커 서비스를 작성하고, 서비스 오류를 처리하며 NPM에 게시하는 방법을 알아봅니다."
---

필요에 맞게 WDIO 테스트 러너용 커스텀 서비스를 직접 작성할 수 있습니다.

서비스는 테스트를 단순화하고, 테스트 스위트를 관리하며, 결과를 통합하기 위한 재사용 가능한 로직으로 만들어진 애드온입니다. 서비스는 `wdio.conf.js`에서 사용할 수 있는 모든 [훅](/docs/configurationfile)에 동일하게 접근할 수 있습니다.

정의할 수 있는 서비스에는 두 가지 유형이 있습니다. 하나는 테스트 실행당 한 번만 실행되는 `onPrepare`, `onWorkerStart`, `onWorkerEnd`, `onComplete` 훅에만 접근할 수 있는 런처 서비스이고, 다른 하나는 나머지 모든 훅에 접근할 수 있으며 각 워커마다 실행되는 워커 서비스입니다. 워커 서비스는 별도의 (워커) 프로세스에서 실행되므로 두 유형의 서비스 간에 (전역) 변수를 공유할 수 없다는 점에 유의하세요.

런처 서비스는 다음과 같이 정의할 수 있습니다:

```js
export default class CustomLauncherService {
    // 훅이 프로미스를 반환하면, WebdriverIO는 해당 프로미스가 resolve될 때까지 기다린 후 계속 진행합니다.
    async onPrepare(config, capabilities) {
        // TODO: 모든 워커가 시작되기 전에 수행할 작업
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: 워커가 종료된 후에 수행할 작업
    }

    // 커스텀 서비스 메서드 ...
}
```

반면 워커 서비스는 다음과 같은 형태여야 합니다:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions`는 서비스에 특화된 모든 옵션을 포함합니다
     * 예를 들어 다음과 같이 정의된 경우:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * `serviceOptions` 파라미터는 `{ foo: 'bar' }`가 됩니다
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * 이 browser 객체는 여기에서 처음으로 전달됩니다
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: 모든 테스트가 실행되기 전에 수행할 작업, 예:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: 모든 테스트가 실행된 후에 수행할 작업
    }

    beforeTest(test, context) {
        // TODO: 각 Mocha/Jasmine 테스트 실행 전에 수행할 작업
    }

    beforeScenario(test, context) {
        // TODO: 각 Cucumber 시나리오 실행 전에 수행할 작업
    }

    // 기타 훅 또는 커스텀 서비스 메서드 ...
}
```

생성자에 전달된 파라미터를 통해 browser 객체를 저장하는 것을 권장합니다. 마지막으로 두 유형의 워커를 다음과 같이 노출합니다:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

TypeScript를 사용하고 있으며 훅 메서드 파라미터의 타입 안전성을 보장하고 싶다면, 서비스 클래스를 다음과 같이 정의할 수 있습니다:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## 조건부 워커 서비스 {#conditional-worker-services}

서비스는 테스트 실행 또는 특정 워커에 자신의 워커 코드가 필요한지 여부를 결정할 수 있습니다. 두 가지 선택적 검사가 있습니다:

| 검사 | 실행 위치 | 인수 | `false` 반환 시 효과 |
| --- | --- | --- | --- |
| 명명된 모듈 export `shouldLoad` | 런처 프로세스, 서비스 모듈을 import한 후 | 설정, 구성된 모든 capabilities | 서비스 모듈이 어떤 워커에서도 import되지 않습니다. 런처 서비스는 여전히 실행됩니다. |
| 정적 워커 서비스 메서드 `shouldRun` | 워커 프로세스, 서비스를 생성하기 전 | 서비스 옵션, 해당 워커의 capabilities, 설정 | 워커 서비스가 생성되지 않으므로, 해당 워커에서 어떤 훅도 실행되지 않습니다. |

이름이나 경로로 구성된 서비스 모듈에는 `shouldLoad(config, capabilities)`를 사용하세요. 이는 패키지 전체에 적용되는 결정입니다. 동일한 서비스가 서로 다른 옵션으로 여러 번 나타나는 경우, 그 결과는 해당 항목 모두에 적용됩니다. 예를 들어, 원격 자격 증명이 필요한 커스텀 서비스는 다음과 같이 export할 수 있습니다:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

각 서비스 항목과 워커별로 개별적으로 결정하려면 `static shouldRun(options, capabilities, config)`를 사용하세요. 이는 `services`에 직접 전달된 커스텀 서비스 클래스에서도 동작합니다. 예를 들어, 다음 서비스는 자신의 훅을 구성된 브라우저로 제한할 수 있습니다:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // shouldRun을 통과한 워커에서만 실행됩니다.
    }
}
```

`services: [['custom', { browserName: 'chrome' }]]`를 사용하면, 패키지의 `shouldLoad` 검사도 이를 허용하는 경우에 한해 이 워커 서비스는 Chrome capabilities에 대해서만 생성됩니다. 워커는 `shouldRun`을 호출하기 위해 서비스 모듈을 import해야 합니다. 이 메서드에서 `false`를 반환해도 해당 import를 막거나 런처 서비스에 영향을 주지는 않습니다.

두 검사 모두 boolean 또는 boolean의 프로미스를 반환할 수 있습니다. WebdriverIO는 각 결과를 await하며, `false`인 경우에만 로딩 또는 생성이 비활성화됩니다. 이러한 검사가 없는 서비스는 기존 동작을 유지합니다. 훅을 포함하는 이미 생성된 서비스 객체는 변경되지 않습니다.

두 검사 중 하나라도 예외를 던지거나 reject되면, 해당 서비스를 식별하는 오류와 함께 서비스 초기화가 실패합니다. 이는 아래에서 설명하는 서비스 훅에서 발생하는 오류와는 다릅니다.

## 서비스 오류 처리 {#service-error-handling}

서비스 훅 실행 중에 발생한 Error는 로그에 기록되며 러너는 계속 실행됩니다. 서비스의 훅이 테스트 러너의 설정 또는 정리에 필수적인 경우, `webdriverio` 패키지에서 노출하는 `SevereServiceError`를 사용하여 러너를 중지할 수 있습니다.

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: 모든 워커가 시작되기 전에 설정에 필수적인 작업

        throw new SevereServiceError('Something went wrong.')
    }

    // 커스텀 서비스 메서드 ...
}
```

`beforeTest` 및 `afterTest` 훅에서 `SevereServiceError`는 러너가 아닌 현재 테스트를 실패시키며, 러너는 다음 테스트로 계속 진행합니다. 이는 Node.js에서 실행되는 Mocha 및 Jasmine 테스트에 적용됩니다. [브라우저 러너](./Runner.md#browser-runner)에서는 오류가 로그에만 기록됩니다.

## 모듈에서 서비스 가져오기 {#import-service-from-module}

이제 이 서비스를 사용하기 위해 해야 할 일은 `services` 속성에 할당하는 것뿐입니다.

`wdio.conf.js` 파일을 다음과 같이 수정하세요:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * import한 서비스 클래스 사용
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * 서비스의 절대 경로 사용
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## NPM에 서비스 게시하기 {#publish-service-on-npm}

WebdriverIO 커뮤니티가 서비스를 더 쉽게 사용하고 찾을 수 있도록, 다음 권장 사항을 따라주세요:

* 서비스는 다음 명명 규칙을 사용해야 합니다: `wdio-*-service`
* NPM 키워드 사용: `wdio-plugin`, `wdio-service`
* `main` 엔트리는 서비스의 인스턴스를 `export`해야 합니다
* 서비스 예시: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

권장 명명 패턴을 따르면 이름으로 서비스를 추가할 수 있습니다:

```js
// wdio-custom-service 추가
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### 게시된 서비스를 WDIO CLI 및 문서에 추가하기 {#add-published-service-to-wdio-cli-and-docs}

다른 사람들이 더 나은 테스트를 실행하는 데 도움이 될 수 있는 모든 새로운 플러그인에 진심으로 감사드립니다! 그러한 플러그인을 만드셨다면, 더 쉽게 찾을 수 있도록 CLI와 문서에 추가하는 것을 고려해 주세요.

다음 변경 사항을 포함하여 풀 리퀘스트를 생성해 주세요:

- CLI 모듈의 [지원되는 서비스](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) 목록에 서비스를 추가합니다
- 공식 Webdriver.io 페이지에 문서를 추가하기 위해 [서비스 목록](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json)을 보강합니다