---
id: setuptypes
title: 설정 유형
description: "원시 프로토콜 바인딩부터 독립 실행형 모드와 WDIO 테스트러너까지 WebdriverIO를 사용하는 방법들을 비교하고 적합한 방법을 선택하세요."
---

WebdriverIO는 다양한 목적으로 사용할 수 있습니다. WebDriver 프로토콜 API를 구현하며 브라우저를 자동화된 방식으로 실행할 수 있습니다. 이 프레임워크는 어떤 환경에서든, 어떤 종류의 작업에도 사용할 수 있도록 설계되었습니다. 서드파티 프레임워크에 의존하지 않으며 실행에는 Node.js만 필요합니다.

## 프로토콜 바인딩 {#protocol-bindings}

WebDriver 프로토콜과의 기본적인 상호작용을 위해 WebdriverIO는 [`webdriver`](https://www.npmjs.com/package/webdriver) NPM 패키지를 기반으로 한 자체 프로토콜 바인딩을 사용합니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/webdriver.js#L5-L20
```

모든 [프로토콜 명령](api/webdriver)은 자동화 드라이버의 원시 응답을 반환합니다. 이 패키지는 매우 가벼우며, 프로토콜 사용과의 상호작용을 단순화하기 위한 자동 대기(auto-wait)와 같은 스마트 로직이 __없습니다__.

인스턴스에 적용되는 프로토콜 명령은 드라이버의 초기 세션 응답에 따라 달라집니다. 예를 들어 응답이 모바일 세션이 시작되었음을 나타내면, 패키지는 인스턴스 프로토타입에 Appium 명령을 적용합니다.

`webdriver` 패키지 인터페이스에 대한 자세한 내용은 [Modules API](/docs/api/modules)를 참조하세요.

[WebdriverIO DevTools](/docs/devtools)는 자동화 프로토콜이 아닙니다. 실행 과정을 실시간으로 지켜보고 이후에 트레이스를 재생하기 위한 디버깅 UI입니다.

## 독립 실행형 모드 {#standalone-mode}

WebDriver 프로토콜과의 상호작용을 단순화하기 위해 `webdriverio` 패키지는 프로토콜 위에 다양한 명령(예: [`dragAndDrop`](api/element/dragAndDrop) 명령)과 [스마트 선택자](selectors)나 [자동 대기](autowait) 같은 핵심 개념을 구현합니다. 위의 예제는 다음과 같이 단순화할 수 있습니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/standalone.js#L2-L19
```

독립 실행형 모드로 WebdriverIO를 사용해도 모든 프로토콜 명령에 접근할 수 있으며, 브라우저와 더 높은 수준의 상호작용을 제공하는 추가 명령의 상위 집합을 제공합니다. 이를 통해 이 자동화 도구를 자신의 (테스트) 프로젝트에 통합하여 새로운 자동화 라이브러리를 만들 수 있습니다. 대표적인 예로는 [Oxygen](https://github.com/oxygenhq/oxygen)이나 [CodeceptJS](http://codecept.io)가 있습니다. 또한 웹에서 콘텐츠를 스크래핑하는(또는 실행 중인 브라우저가 필요한 다른 모든 작업을 위한) 일반 Node 스크립트를 작성할 수도 있습니다.

특정 옵션이 설정되지 않은 경우 WebdriverIO는 항상 capabilities의 `browserName` 속성과 일치하는 브라우저 드라이버를 다운로드하고 설정하려고 시도합니다. Chrome과 Firefox의 경우, 해당 브라우저를 머신에서 찾을 수 있는지 여부에 따라 브라우저를 설치할 수도 있습니다.

`webdriverio` 패키지 인터페이스에 대한 자세한 내용은 [Modules API](/docs/api/modules)를 참조하세요.

## WDIO 테스트러너 {#the-wdio-testrunner}

하지만 WebdriverIO의 주된 목적은 대규모 엔드 투 엔드 테스트입니다. 그래서 읽기 쉽고 유지보수하기 쉬운 신뢰할 수 있는 테스트 스위트를 구축하는 데 도움이 되는 테스트 러너를 구현했습니다.

테스트 러너는 일반 자동화 라이브러리로 작업할 때 흔히 발생하는 많은 문제를 처리합니다. 우선, 테스트 실행을 체계화하고 테스트 스펙을 분할하여 테스트가 최대한의 동시성으로 실행될 수 있도록 합니다. 또한 세션 관리를 처리하고, 문제를 디버깅하고 테스트의 오류를 찾는 데 도움이 되는 많은 기능을 제공합니다.

다음은 위와 동일한 예제를 테스트 스펙으로 작성하여 WDIO로 실행한 것입니다:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/testrunner.js
```

테스트 러너는 Mocha, Jasmine, Cucumber와 같은 인기 있는 테스트 프레임워크를 추상화한 것입니다. WDIO 테스트 러너를 사용하여 테스트를 실행하는 방법에 대한 자세한 내용은 [시작하기](gettingstarted) 섹션을 확인하세요.

`@wdio/cli` 테스트러너 패키지 인터페이스에 대한 자세한 내용은 [Modules API](/docs/api/modules)를 참조하세요.