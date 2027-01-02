---
id: globals
title: 전역 객체
description: WebdriverIO가 테스트 파일의 전역 환경에 제공하는 메서드와 객체에 대해 설명합니다.
---

테스트 파일에서 WebdriverIO는 다음의 각 메서드와 객체를 전역 환경에 배치합니다. 이를 사용하기 위해 아무것도 import할 필요가 없습니다. 하지만 명시적인 import를 선호한다면, `import { browser, $, $$, expect } from '@wdio/globals'`를 사용하고 WDIO 설정에서 `injectGlobals: false`를 설정할 수 있습니다.

별도로 설정하지 않는 한 다음과 같은 전역 객체가 설정됩니다:

- `browser`: WebdriverIO [Browser 객체](https://webdriver.io/docs/api/browser)
- `driver`: `browser`의 별칭 (모바일 테스트를 실행할 때 사용)
- `multiRemoteBrowser`: `browser` 또는 `driver`의 별칭이지만 [멀티리모트](/docs/multiremote) 세션에서만 설정됨
- `$`: 요소를 가져오는 명령어 (자세한 내용은 [API 문서](/docs/api/browser/$) 참조)
- `$$`: 여러 요소를 가져오는 명령어 (자세한 내용은 [API 문서](/docs/api/browser/$$) 참조)
- `expect`: WebdriverIO용 assertion 프레임워크 ([API 문서](/docs/api/expect-webdriverio) 참조)

__참고:__ WebdriverIO는 사용되는 프레임워크(예: Mocha 또는 Jasmine)가 환경을 부트스트랩할 때 전역 변수를 설정하는 것을 제어할 수 없습니다.