---
id: reference
title: 구성 참조
description: "WebdriverIO, Selenium, Nightwatch 어댑터에서 라이브 모드와 트레이스 모드에 사용할 수 있는 모든 DevTools 옵션과 기본값을 확인하세요."
---

세 가지 어댑터 전반의 모든 DevTools 옵션을 한눈에 살펴볼 수 있습니다. 공통 옵션은 모든 어댑터에서 **이름, 타입, 기본값**이 동일하며, 동작이나 사용 가능 여부가 다른 경우에는 별도로 표기했고, 특정 어댑터 전용 옵션은 따로 나열되어 있습니다. Python 어댑터는 옵션 객체를 받지 않습니다. [Selenium](/docs/devtools/selenium#configuration-options) 페이지의 Python 탭을 참조하세요. 각 트레이스 옵션에 대한 자세한 설명은 [트레이스 모드](/docs/devtools/wdio/trace-mode) 페이지의 링크된 섹션을 참조하세요.

각 어댑터가 받는 방식대로 옵션을 전달하세요:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## 모드 및 라이브 모드 옵션 {#mode--live-mode-options}

| 옵션 | 타입 / 값 | 기본값 | 비고 |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'`는 DevTools UI 대시보드를 엽니다. `'trace'`는 대시보드를 건너뛰고 이식 가능한 아티팩트를 작성합니다. `'telemetry'`는 OpenTelemetry 푸시를 위해 아티팩트 매니페스트만 작성합니다. 각 모드는 상호 배타적입니다. |
| `port` | `number` | `3000` (사용 중이면 빈 포트 사용) | DevTools UI / 백엔드가 바인딩하는 포트입니다. 라이브 모드 전용입니다. |
| `hostname` | `string` | `'localhost'` | 서버가 바인딩하는 호스트 이름입니다. 라이브 모드 전용입니다. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | 연속 세션 비디오(`.webm`)입니다. 라이브 모드 전용이며, 트레이스 모드에서는 `video`를 사용하세요. 메모리에 보관되는 프레임 수의 상한인 `maxBufferFrames`(기본값 `2000`)를 포함합니다. [Screencast](/docs/devtools/wdio/screencast)를 참조하세요. |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | DevTools UI 창을 열 때 사용되는 capabilities입니다. WebdriverIO, 라이브 모드 전용입니다. |
| `warmReruns` | `boolean` | `true` | 대시보드의 재실행을 각 스펙 파일마다 열린 상태로 유지되는 브라우저 세션에서 실행합니다. WebdriverIO, 라이브 모드 전용이며, 로컬 러너에서 단일 capability로 실행하는 Mocha 및 Jasmine에 해당합니다. [대화형 테스트 재실행](/docs/devtools/wdio/interactive-test-rerunning)을 참조하세요. |
| `recordOrder` | `boolean` | `false` | 각 페이지가 `fetch`/XHR 응답, 타이머, 애니메이션 프레임, 입력 이벤트를 받은 순서와 각 테스트 명령이 그 안에서 어느 위치에 있었는지를 기록하며(명령마다 페이지 호출이 한 번 추가됨), 이 정보는 보존된 테스트 및 트레이스 파일에 함께 저장됩니다. 이후 네트워크 재생 시 해당 순서대로 재생됩니다. Python 어댑터에서는 `record_order`로 받습니다. [페이지 이벤트 순서 기록](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## 마스킹 옵션 {#masking-options}

라이브 모드와 트레이스 모드 모두에 적용됩니다. 적용 범위와 예외는 [비밀번호 마스킹](/docs/devtools/dashboard#password-masking)을 참조하세요.

| 옵션 | 타입 / 값 | 기본값 | 비고 |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | 재생된 페이지에서 비밀번호 필드의 값을 `••••`로 바꾸고, 해당 필드에 입력된 내용과 `Authorization`, `Proxy-Authorization`, `Cookie`, `Set-Cookie` 헤더의 값을 명령 행, 네트워크, 콘솔, 트레이스에서 가립니다. 라이브 모드와 트레이스 모드 모두 적용됩니다. `false`로 설정하면 둘 다 비활성화됩니다([비밀번호 마스킹](/docs/devtools/dashboard#password-masking) 및 [시크릿 가림 처리](/docs/devtools/dashboard#secret-redaction) 참조) |
| `maskSelectors` | `string[]` | `[]` | 재생된 페이지에서 이 CSS 선택자와 일치하는 모든 요소 및 그 내부의 모든 항목에 대해 텍스트, 값, 텍스트를 담는 속성도 마스킹합니다. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs`가 가리는 입력된 비밀번호 외에, 대시보드와 트레이스가 받는 모든 데이터(명령 행, 콘솔, 네트워크, DOM, 소스)에서 `••••`로 대체되는 값입니다. `{ env: 'NAME' }`은 시작 시 해당 변수에서 값을 읽습니다. 4자 미만의 값은 경고와 함께 무시됩니다([시크릿 가림 처리](/docs/devtools/dashboard#secret-redaction) 참조) |

## 트레이스 모드 옵션 {#trace-mode-options}

`mode: 'trace'`일 때만 적용됩니다.

| 옵션 | 타입 / 값 | 기본값 | 세부 정보 |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | 단일 아카이브 또는 압축되지 않은 디렉터리입니다. [출력 형식](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 세션 / 스펙 파일 / 테스트마다 하나의 트레이스를 생성합니다. 테스트별 스크린샷/비디오와 인라인 Allure 첨부에는 `'test'`가 필요합니다. [트레이스 단위](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 보관할 트레이스를 지정합니다. `traceGranularity: 'test'`와 함께 사용합니다. [보존 정책](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | 부드러운 탐색을 위해 트레이스에 촘촘하고 연속적인 스크린캐스트를 기록합니다. `false`로 설정하면 액션당 한 프레임을 기록합니다. 내보낼 때 최소 100ms 간격의 프레임으로 줄여 최대 약 600개로 유지합니다. CDP가 없으면 레코더가 스크린샷을 폴링하며, 드라이버가 사용 중일 때는 해당 틱을 건너뜁니다. [고밀도 필름스트립](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 페이지에서 사용한 스타일시트와 폰트를 저장하여 재생 시 사이트에서 불러오지 않도록 합니다. 이미지는 항상 사이트에서 불러옵니다. 리소스당 1 MiB, 아카이브당 8 MiB로 제한됩니다. [스타일시트와 폰트](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 테스트별 스크린샷입니다(`traceGranularity: 'test'` 필요). WebdriverIO와 Selenium에서는 Allure에 인라인으로 첨부되며, Nightwatch에서는 생성만 됩니다. [테스트별 스크린샷 및 비디오](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | 테스트별 비디오 조각입니다(`traceGranularity: 'test'` 필요, 인코딩에는 `PATH`에 `ffmpeg`이 필요). WebdriverIO와 Selenium에서는 Allure에 인라인으로 첨부되며, Nightwatch에서는 생성만 됩니다. [테스트별 스크린샷 및 비디오](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json`을 작성합니다. Allure 리포터가 감지되면 자동으로 활성화됩니다(Nightwatch에서는 옵트인). 텔레메트리 모드에서는 항상 작성되며, WebdriverIO에서는 `otel`이 이를 강제로 활성화합니다. [아티팩트 매니페스트](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | `node:assert`(지원되는 경우 프레임워크의 `expect` 매처 포함)를 트레이스 액션으로 캡처합니다. [어서션](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## WebdriverIO 전용 {#webdriverio-only}

| 옵션 | 타입 / 값 | 기본값 | 비고 |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | 트레이스 및 텔레메트리 모드용이며, 라이브 모드에서는 경고와 함께 무시됩니다. 아티팩트 매니페스트를 강제로 활성화합니다. 실행이 끝나면 선택적 피어 의존성인 `@wdio/opentelemetry`를 통해 실행의 매니페스트를 OpenTelemetry로 푸시합니다. `pushTimeoutMs`(기본값 `30000`)는 대기 시간의 상한을 지정합니다. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Selenium 전용 (JavaScript) {#selenium-only-javascript}

| 옵션 | 타입 / 값 | 기본값 | 비고 |
|---|---|---|---|
| `openUi` | `boolean` | `true` | 대시보드 창을 자동으로 엽니다. CI에서는 `false`로 설정하세요. |
| `headless` | `boolean` | `false` | 테스트 브라우저를 헤드리스(`--headless=old`)로 실행합니다. 대시보드 창에는 영향을 주지 않습니다. |
| `rerunCommand` | `string` | 자동 | 테스트별 재실행을 위한 명령 템플릿으로, `{{testName}}`이 치환됩니다. 생략하면 러너의 argv에서 도출됩니다. |

## Nightwatch 전용 {#nightwatch-only}

| 옵션 | 타입 / 값 | 기본값 | 비고 |
|---|---|---|---|
| `bidi` | `boolean` | `false` | WebDriver BiDi 캡처(콘솔 + JS 예외 + 네트워크)를 옵트인합니다. capabilities에 `webSocketUrl: true`가 필요합니다. WebdriverIO와 Selenium에서는 BiDi가 자동으로 연결됩니다. [Nightwatch → BiDi 캡처](/docs/devtools/nightwatch#bidi-capture-opt-in)를 참조하세요. |

## 어댑터별 차이점 {#per-adapter-differences}

일부 트레이스 기능은 특정 어댑터에서 제한적으로 동작합니다. 전체 내용은 [크로스 프레임워크 지원 매트릭스](/docs/devtools/cross-framework)를 참조하세요. 주요 사항은 다음과 같습니다:

- **Nightwatch 재시도 인식 보존** — `retain-on-failure`만 안정적으로 동작하며, 다른 `tracePolicy` 값은 이 값으로 대체됩니다.
- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'`가 세션 범위의 단일 조각으로 합쳐집니다.
- **Nightwatch Allure 첨부** — 테스트별 `screenshot`/`video`는 생성만 되며(파일 + 매니페스트), 인라인으로 첨부되지 않습니다.