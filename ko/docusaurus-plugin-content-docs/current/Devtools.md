---
id: devtools
title: DevTools
description: "WebdriverIO, Nightwatch.js, Selenium WebDriver와 함께 작동하는 브라우저 기반 디버깅 UI에서 테스트 실행을 시각화하고, 제어하고, 검사하세요."
---

DevTools는 엔드투엔드 테스트가 실패하는 이유를 찾는 데 도움을 줍니다. 테스트가 실행되는 동안 각 단계의 스크린샷, 페이지, 네트워크 요청 및 콘솔 출력을 실시간 대시보드에 보여주며, CI에서 발생한 실패를 위해 동일한 내용을 재생 가능한 트레이스 파일로 보관합니다. **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver**(모든 러너) 및 **Python Selenium**과 함께 브라우저와 Appium 앱에서 작동합니다.

## 제공 기능 {#what-it-provides}

- **테스트 선택적 재실행** - 테스트 케이스나 스위트를 클릭하여 즉시 다시 실행할 수 있습니다 ([자세히](/docs/devtools/wdio/interactive-test-rerunning))
- **보존 및 재실행(비교)** - 실패한 테스트의 스냅샷을 저장하고 다시 실행한 후, 두 실행 결과를 명령 단위로 정렬하여 나란히 비교할 수 있습니다 ([자세히](/docs/devtools/wdio/preserve-and-rerun))
- **시각적 디버깅** - 각 명령 실행 후 자동으로 촬영되는 스크린샷과 함께 실시간 브라우저 미리보기를 확인할 수 있습니다
- **실행 추적** - 타임스탬프와 결과가 포함된 상세한 명령 로그를 볼 수 있습니다
- **네트워크 및 콘솔 모니터링** - API 호출과 JavaScript 로그를 검사할 수 있습니다 ([네트워크](/docs/devtools/wdio/network-logs) · [콘솔](/docs/devtools/wdio/console-logs))
- **코드로 이동** - TestLens를 사용하여 테스트 소스 파일로 바로 이동할 수 있습니다 ([자세히](/docs/devtools/wdio/testlens))
- **세션 녹화** - 세션별로 브라우저를 연속적인 `.webm` 비디오로 녹화합니다 ([자세히](/docs/devtools/wdio/screencast))
- **모바일** - 라이브 모드와 트레이스 모드에서 Appium 세션(모바일 브라우저, 네이티브 및 하이브리드 앱)을 지원합니다 ([자세히](/docs/devtools/mobile))
- **트레이스 모드** - 오프라인 재생이나 에이전트 기반 활용을 위한 이식 가능한 `trace.zip` 아티팩트를 생성하는 헤드리스 캡처 방식입니다 ([자세히](/docs/devtools/wdio/trace-mode))

## 작동 방식 {#how-it-works}

1. 평소처럼 테스트를 시작합니다
2. DevTools가 자동으로 `http://localhost:3000`에서 브라우저 창을 엽니다
3. UI에 테스트 계층 구조, 브라우저 미리보기, 명령 타임라인 및 로그가 실시간으로 표시됩니다
4. 테스트가 완료된 후 아무 테스트나 클릭하여 다시 실행할 수 있습니다. 재실행은 새로운 테스트 프로세스에서 실행되며 같은 대시보드 창으로 스트리밍됩니다

## 프레임워크 선택 {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service`는 Mocha, Jasmine 또는 Cucumber로 실행되는 WebdriverIO 테스트를 브라우저와 Appium 앱에서 디버깅합니다.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools`는 테스트를 변경하지 않고도 Nightwatch.js 테스트를 브라우저와 Appium 앱에서 디버깅합니다.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools`는 Mocha, Jest, Cucumber 또는 일반 스크립트로 실행되는 JavaScript Selenium WebDriver 테스트를 디버깅합니다.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py`는 pytest 또는 일반 스크립트로 실행되는 Python Selenium 테스트를 디버깅합니다 (Python 탭 참조).

트레이스 파일을 열려면 `show-trace`를 실행하세요. 이 명령은 각 어댑터와 대시보드의 서버인 `@wdio/devtools-backend`에 함께 포함되어 있습니다 ([Trace Player](/docs/devtools/trace-player)).

## 실패한 테스트 디버깅 {#debug-a-failing-test}

로컬 머신에서, 불안정한(flaky) 테스트로, 또는 CI에서만 테스트가 실패하는 이유를 찾기 위한 단계별 가이드: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript 및 Python), [Nightwatch](/docs/devtools/debug-nightwatch-tests).