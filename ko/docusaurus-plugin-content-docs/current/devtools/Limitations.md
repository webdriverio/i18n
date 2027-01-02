---
id: limitations
title: Trace 모드 제한 사항
description: "DevTools trace 모드가 의도적으로 캡처하지 않는 항목과 WebdriverIO, Selenium, Nightwatch 어댑터 전반의 알려진 제한 사항을 살펴봅니다."
---

[Trace 모드](/docs/devtools/wdio/trace-mode)가 의도적으로 건너뛰는 항목과 어댑터 전반의 알려진 한계를 정리합니다.

## Trace 모드가 건너뛰는 항목 {#what-trace-mode-skips}

- **DevTools UI 창** — 대시보드용 Chrome 인스턴스가 열리지 않습니다.
- **백엔드 포트 바인딩**: JavaScript 어댑터는 localhost 포트를 예약하지 않습니다. Python 어댑터는 백엔드가 아카이브를 빌드하기 때문에 여전히 백엔드를 시작(또는 연결)하지만, 창은 열지 않습니다.
- **`screencast.enabled`** — live 모드의 연속 `.webm` 녹화는 trace 모드에서 무시됩니다(경고가 기록됨). 대신 trace 모드는 **기본적으로** 조밀한 [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip)을 아카이브에 기록하며(액션당 한 프레임만 원하면 `filmstrip: false`로 설정), 활성화된 경우 테스트별 [`video`](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) 조각도 기록합니다. screencast **튜닝** 필드(`quality`, `maxWidth`, `pollIntervalMs`, …)는 실행되는 레코더에 그대로 적용됩니다.
- **`wdio-trace-<sessionId>.json` 덤프** — 완전히 제거되었습니다. WDIO live 모드가 작성하던 기존의 단일 JSON은 더 이상 없습니다. live 모드는 이제 대시보드로 스트리밍하며 디스크에 아무것도 쓰지 않고, `trace.zip`이 유일한 trace 산출물입니다.

## 알려진 제한 사항 {#known-limitations}

- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'`가 **세션 범위의 단일 조각**으로 축소됩니다. Nightwatch는 플러그인이 볼 수 있는 테스트별 훅 없이 개별 `it`을 내부적으로 실행하므로, 조각이 첫 번째 테스트에 매핑됩니다. 메타데이터 캡처(매니페스트의 테스트 케이스별 상태)는 영향을 받지 않지만, 이 인터페이스에서는 `it`별 trace/screenshot/video 매핑과 재시도 인식 보존이 세션 범위로 저하됩니다. Nightwatch의 **exports-object** 및 **Cucumber** 인터페이스는 시나리오/테스트별 훅을 노출하므로 실제 테스트별 분할이 적용됩니다. (WebdriverIO mocha/cucumber 및 Selenium mocha는 영향을 받지 않습니다.)
- **Nightwatch 재시도 인식 보존** — `retain-on-failure`만 동작합니다. Nightwatch는 `--retries` 시 테스트별 훅을 다시 호출하지 않고 테스트 케이스를 내부적으로 재실행하기 때문에 다른 재시도 인식 정책은 저하됩니다. [보존](/docs/devtools/wdio/trace-mode#retention--tracepolicy)을 참조하세요.
- **Nightwatch Allure 첨부** — 테스트별 `screenshot`/`video`는 생성만 되며(파일 + 매니페스트) 인라인으로 첨부되지 않습니다. [Allure 통합](/docs/devtools/allure)을 참조하세요.
- **팝업 흐름에는 Chrome 155 또는 158 이상이 필요합니다.** Chrome 156과 157은 `window.open()`으로 열린 탭에 대한 WebDriver BiDi 명령에 응답하지 않습니다([crbug 571161446](https://issues.chromium.org/issues/571161446), 158.0.8106.0에서 수정됨). 이 두 버전에서는 Appium 외부에서 DevTools가 대기하는 캡처 호출이 상한 시간 후 포기하여 테스트가 계속 진행됩니다. BiDi preload 등록과 console 및 network 구독은 10초(모든 어댑터, 이후 세션은 문서별 주입과 페이지 자체의 console 및 network로 대체됨)이며, WebdriverIO 및 Selenium 어댑터에서는 collector drain 또는 주입에 5초, screenshot, url 또는 performance 읽기에 4초입니다. 세션에서 첫 번째 타임아웃이 발생하면 해당 버그를 명시한 경고가 기록됩니다. 테스트가 멈춘 팝업에 있는 동안에는 해당 팝업을 대상으로 하는 각 캡처 호출이 상한 시간만큼 소요되며, 팝업에 대한 테스트 자체의 명령도 DevTools가 없을 때와 마찬가지로 여전히 멈출 수 있습니다. 다른 모든 브라우저와 모든 Appium 세션은 영향을 받지 않습니다.
- **WebdriverIO는 페이지 캡처에 WebDriver BiDi가 필요합니다**(Chrome 114+, Firefox 130+, 자동으로 활성화됨). Appium 세션은 이를 건너뛰므로, 해당 세션에서는 `'wdio:enforceWebDriverClassic': true`를 설정하세요.
- **live 모드의 Safari는 최前면 창으로 유지되어야 합니다**: Safari는 합성된 클릭과 키 입력을 최前면 창에만 전달하며 어느 경우든 성공을 보고하므로, 대시보드나 다른 창이 앞에 있는 동안 발생한 입력은 아무 곳에도 전달되지 않습니다. Selenium(JavaScript) 어댑터는 대시보드를 Safari 뒤에 열고 각 입력 전에 세션 창을 앞으로 가져옵니다. WebdriverIO 서비스, Nightwatch, Python은 세션 시작 후 한 번 Safari를 앞으로 가져옵니다(macOS, 로컬 Safari 한정). live Safari 실행 중에는 대시보드를 포함한 다른 창을 클릭하지 마세요. Trace 모드는 창을 열지 않으므로 영향을 받지 않습니다.
- **BiDi 없는 네트워크**: Safari 및 Appium 세션에서는 Network 탭이 페이지 자체의 `fetch` / `XMLHttpRequest` 패치와 Resource Timing 버퍼에서 생성되므로, 페이지가 `fetch` / XHR을 통하지 않고 수행한 로드에는 헤더나 본문이 없으며, Safari에서는 상태 코드도 없습니다. 네이티브 앱 세션은 appium-interceptor 플러그인(`appium:intercept: true`, Android)을 통해서만 네트워크를 캡처합니다. [네이티브 앱 네트워크](/docs/devtools/mobile#native-app-network)를 참조하세요. [Network Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi)도 참조하세요.
- **하이브리드 앱**: WebdriverIO만 하이브리드 앱의 webview를 추적하며, 하이브리드 앱의 webview 액션에는 액션별 요소 데이터, A11y 트리 또는 settle 스크린샷이 포함되지 않습니다. [모바일 테스트](/docs/devtools/mobile)를 참조하세요.
- **마스킹은 학습했거나 지정된 항목만 처리하며, 표시되는 모든 것을 처리하지는 않습니다**: `<input type="password">`에 입력된 비밀번호, 자격 증명 헤더 및 쿠키 값, `secrets`에 나열된 모든 값은 명령 행, `transcript.md`, 테스트 소스, 콘솔 줄, 요청 본문, 재생된 페이지에서 `••••`로 대체됩니다. 스크린샷과 screencast, 다른 필드에 입력된 텍스트, 그리고 비밀번호가 입력되기 전에 live 대시보드가 수신한 내용은 실행 중에 표시된 그대로 유지됩니다. trace 아카이브는 이를 생성한 실행만큼 민감한 것으로 취급하세요. [비밀 정보 마스킹](/docs/devtools/dashboard#secret-redaction)을 참조하세요.
- **Chrome 이외 브라우저의 video/filmstrip**: CDP 푸시 경로가 없는 브라우저에서는 레코더가 `takeScreenshot`을 폴링하므로 WebDriver 왕복이 추가되고 (Allure 사용 시) 스텝 로그가 넘쳐납니다. 리포터의 스텝 숨김 옵션과 함께 사용하세요. 레코더는 명령이나 액션별 캡처가 드라이버를 점유하는 동안 해당 틱을 건너뛰므로, 폴링이 테스트 앞에 대기열로 쌓이지 않습니다.