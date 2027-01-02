---
id: wdio
title: WebDriverIO DevTools
description: "WebdriverIO DevTools 서비스를 설치하고 구성하여 DOM 리플레이, 스크린샷, 네트워크 및 콘솔 캡처, 스크린캐스트로 테스트를 디버깅하세요."
---

WebdriverIO 테스트 디버깅을 위한 WebdriverIO 서비스입니다. 라이브 대시보드와 재생 가능한 트레이스 파일을 제공하며, 각 단계의 스크린샷과 함께 브라우저에서는 DOM, 네트워크 요청, 콘솔을, 네이티브 Appium 앱에서는 요소 트리를 담고 있습니다. 또한 각 세션의 스크린캐스트를 녹화하고 대시보드에서 단일 테스트를 다시 실행할 수 있습니다.

## 설치 {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+가 필요하며, WebdriverIO v9도 필요합니다.

## 사용법 {#usage}

### 테스트 러너 {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### 독립 실행형 {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

WebDriver BiDi를 지원하는 브라우저 세션(Chrome 114+, Firefox 130+)이 필요하며, WebdriverIO가 이를 자동으로 활성화합니다. Appium 세션은 이를 필요로 하는 페이지 캡처를 건너뜁니다. Appium capability 블록에 `'wdio:enforceWebDriverClassic': true`를 설정하세요([모바일 테스트](/docs/devtools/mobile) 참조).

## 서비스 옵션 {#service-options}

```ts
services: [['devtools', options]]
```

| 옵션 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `port` | `number` | `3000` (사용 중이면 빈 포트를 사용) | DevTools UI 서버가 수신 대기하는 포트 |
| `hostname` | `string` | `'localhost'` | DevTools UI 서버가 바인딩되는 호스트 이름 |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | DevTools UI 창을 여는 데 사용되는 capabilities |
| `warmReruns` | `boolean` | `true` | 대시보드의 재실행을 각 스펙 파일마다 열린 상태로 유지되는 브라우저 세션에서 실행합니다([대화형 테스트 재실행 참조](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | 세션 비디오 녹화([스크린캐스트 참조](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live`는 DevTools UI를 엽니다. `trace`는 UI를 건너뛰고 대신 이식 가능한 아티팩트를 작성합니다. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode)는 OpenTelemetry 푸시를 위해 아티팩트 매니페스트만 작성합니다([트레이스 모드 참조](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | 트레이스 아티팩트 레이아웃 — 단일 아카이브 또는 압축 해제된 디렉터리. `mode: 'trace'`일 때만 적용됩니다 |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 세션 / 스펙 파일 / 테스트당 하나의 트레이스. `'test'`는 각각을 `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`에 작성합니다. `mode: 'trace'`일 때만 적용됩니다([트레이스 모드 참조](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 보존할 트레이스를 지정합니다. `traceGranularity: 'test'`와 함께 사용합니다. `mode: 'trace'`일 때만 적용됩니다 |
| `filmstrip` | `boolean` | `true` | 플레이어에서 부드럽게 탐색 가능한 재생을 위해 조밀하고 연속적인 스크린캐스트 필름스트립을 트레이스 *안에* 기록합니다. 액션별 프레임과 함께 조밀한 프레임을 기록하며, 내보낼 때 솎아내고 콘텐츠 주소 지정 방식으로 저장합니다. 스크린캐스트 레코더를 실행합니다(Chrome에서는 CDP 푸시, 그 외에서는 폴링). 폴링 레코더는 명령이나 액션별 캡처가 드라이버를 점유하는 동안 틱을 건너뛰며(최신 프레임이 세 간격만큼 오래되면 그래도 폴링하므로 최대 간격은 약 세 간격에 스크린샷 하나를 더한 정도입니다. 클릭, 입력 또는 캡처 중에는 절대 폴링하지 않습니다), 각 액션별 캡처의 스크린샷을 프레임으로 유지하므로 폴링이 테스트 앞에 대기열로 쌓이지 않습니다. `mode: 'trace'`일 때만 적용됩니다 |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 페이지에서 사용한 스타일시트와 폰트를 저장하여 플레이어가 사이트가 아닌 아카이브에서 이를 재생하도록 합니다. `'none'`은 아무것도 저장하지 않습니다. 이미지는 항상 사이트에서 재생됩니다. `mode: 'trace'`일 때만 적용됩니다([트레이스 모드 참조](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 테스트별 스크린샷으로, Allure에 인라인으로 첨부됩니다(`image/png`). `mode: 'trace'` + `traceGranularity: 'test'`가 필요합니다 |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | 테스트별 스크린캐스트 비디오로, 지정된 정책에 따라 보존되며 Allure에 인라인으로 첨부됩니다(`video/webm`). `mode: 'trace'` + `traceGranularity: 'test'`가 필요합니다 |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json`을 작성합니다. 리포터/CI를 위한, 생성된 모든 아티팩트와 각 테스트의 상태에 대한 범용 인덱스입니다. 구성에 `@wdio/allure-reporter`가 있으면 자동으로 활성화되고, `otel`에 의해 강제로 활성화됩니다. live 모드에서는 무시되며, telemetry 모드에서는 항상 작성됩니다 |
| `captureAssertions` | `boolean` | `true` | 어설션을 트레이스 액션 행으로 캡처합니다 — `node:assert`와 통과/실패한 `expect(...)` 매처. 비활성화하려면 `false`로 설정하세요 |
| `recordOrder` | `boolean` | `false` | 각 페이지가 `fetch`/XHR 응답, 타이머, 애니메이션 프레임, 입력 이벤트를 받은 순서와 그 안에서 각 명령이 위치한 지점을 기록하며(명령당 한 번의 추가 페이지 호출), 보존된 테스트 및 트레이스 파일에 함께 저장됩니다. 이후 Replay network가 그 순서대로 재생합니다([페이지 이벤트 순서 기록 참조](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | 재생된 페이지에서 비밀번호 필드의 값을 `••••`로 대체하고, live 모드와 trace 모드 모두에서 명령 행, 네트워크, 콘솔, 트레이스로부터 해당 필드에 입력된 내용과 `Authorization`, `Proxy-Authorization`, `Cookie`, `Set-Cookie` 헤더의 값을 가립니다. `false`는 두 기능을 모두 끕니다([비밀번호 마스킹](/docs/devtools/dashboard#password-masking) 및 [시크릿 가리기](/docs/devtools/dashboard#secret-redaction) 참조) |
| `maskSelectors` | `string[]` | `[]` | 재생된 페이지에서 이 CSS 선택자들과 일치하는 모든 요소와 그 내부 전체의 텍스트와 값도 마스킹합니다 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs`가 가리는 입력된 비밀번호에 더해, 대시보드와 트레이스가 받는 모든 것(명령 행, 콘솔, 네트워크, DOM, 소스)에서 `••••`로 대체되는 값입니다. `{ env: 'NAME' }`은 시작 시 해당 변수에서 값을 읽습니다. 4자 미만의 값은 경고와 함께 무시됩니다([시크릿 가리기 참조](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | trace 및 telemetry 모드용이며, live 모드에서는 경고와 함께 무시됩니다. 실행이 끝날 때 선택적 피어 `@wdio/opentelemetry`를 통해 이번 실행의 매니페스트를 OpenTelemetry로 푸시합니다. `pushTimeoutMs`는 실행이 푸시를 기다리는 시간입니다(기본값 `30000`). [OpenTelemetry](/docs/devtools/opentelemetry)를 참조하세요. |

## 테스트 트리 {#test-tree}

사이드바는 실행되는 동안 각 스펙의 스위트와 테스트(각 Cucumber 피처의 시나리오와 스텝)를 나열하며, WebdriverIO 9와 10에서 동일하게 동작합니다.

- **재시도.** 재시도된 테스트는 하나의 행으로 표시됩니다. 다음 시도가 실패한 시도를 그 자리에서 대체하며, 행에는 재시도 횟수와 함께 최종 시도의 결과가 표시됩니다. `cucumberOpts.retry`로 재시도된 Cucumber 시나리오의 경우 횟수는 시나리오에 표시됩니다. 실패한 시도도 여전히 기록되므로 재시도를 인식하는 `tracePolicy` 값이 이를 확인할 수 있습니다.
- **실패한 Cucumber 훅.** 훅은 어떤 스텝도 실패시키지 않으므로, 실패한 `BeforeAll` 또는 `AfterAll`은 해당 피처의 실패한 행으로 표시되고(`AfterAll`은 시나리오 아래에), 실패한 `Before` 또는 `After`는 해당 시나리오의 실패한 행으로 표시되며 훅의 오류를 담고 있습니다. 실패한 각 훅은 별도의 행이 되며, 같은 피처나 시나리오에서 같은 종류의 훅들 사이의 위치(통과 여부와 무관)로 제목이 붙습니다. 첫 번째가 통과했더라도 두 번째 `After` 훅은 `After #2`입니다. 재시도된 시나리오가 다시 실행되면 이전 시도의 실패한 훅은 해당 시도의 나머지 부분과 함께 트리에서 제거됩니다. Mocha와 Jasmine 훅은 프레임워크 자체의 리포팅에 맡깁니다.

## 런타임 스냅샷 {#runtime-snapshot}

이 서비스는 현재 페이지의 AI가 읽을 수 있는 접근성 트리(`text`)와 짧은 참조(`e1`, `e2`, …)를 선택자에 매핑하는 `elements` 맵을 반환하는 `browser.getSnapshot()` 명령을 추가합니다:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

트레이스 모드의 오버헤드 없이 라이브 페이지를 직접 읽습니다. 로케이터는 항상 이식 가능한 CSS / XPath를 사용하므로, 텍스트 로케이터는 트레이스 플레이어의 A11y 탭에 표시되는 WebdriverIO 방식의 로케이터와 다를 수 있습니다.

## 시작하기 {#getting-started}

1. WebdriverIO 테스트를 실행합니다
2. DevTools UI가 외부 브라우저 창에서 자동으로 열립니다
3. 테스트가 실시간 시각화와 함께 즉시 실행되기 시작합니다
4. 라이브 브라우저 미리보기, 테스트 진행 상황, 명령 실행을 확인합니다
5. 초기 실행이 완료된 후 재생 버튼을 사용하여 개별 테스트나 스위트를 다시 실행합니다
6. 언제든지 중지 버튼을 클릭하여 실행 중인 테스트를 종료합니다
7. 워크벤치 탭에서 액션, 메타데이터, 콘솔 로그, 소스 코드를 살펴봅니다

## 기능 {#features}

WebDriverIO DevTools 기능을 자세히 살펴보세요:

- **[대화형 테스트 재실행 및 시각화](/docs/devtools/wdio/interactive-test-rerunning)** - 테스트 재실행이 가능한 실시간 브라우저 미리보기
- **[보존 및 재실행(비교)](/docs/devtools/wdio/preserve-and-rerun)** - 실패한 테스트의 스냅샷을 찍고, 다시 실행한 뒤 두 실행을 나란히 비교
- **[멀티 프레임워크 지원](/docs/devtools/wdio/multi-framework-support)** - Mocha, Jasmine, Cucumber와 함께 작동
- **[콘솔 로그](/docs/devtools/wdio/console-logs)** - 브라우저 콘솔 출력을 캡처하고 검사
- **[네트워크 로그](/docs/devtools/wdio/network-logs)** - API 호출 및 네트워크 활동 모니터링
- **[메타데이터](/docs/devtools/wdio/metadata)** - 브라우저 세션별 세션 capabilities, 환경, 타이밍
- **[TestLens](/docs/devtools/wdio/testlens)** - 지능형 코드 탐색으로 소스 코드로 이동
- **[세션 스크린캐스트](/docs/devtools/wdio/screencast)** - 브라우저 세션의 자동 비디오 녹화
- **[트레이스 모드](/docs/devtools/wdio/trace-mode)** - 이식 가능한 `trace.zip` 아티팩트를 생성하는 헤드리스 캡처 방식(UI 창 없음). `zip` 및 `ndjson-directory` 출력 형식, 세션/스펙/테스트별 세분성, 재시도를 인식하는 보존 정책, 선택적인 조밀한 `filmstrip`을 지원하며, 모두 자체 `show-trace` 플레이어에서 볼 수 있습니다. `DEVTOOLS_CAPTURE_TIMING=1`은 캡처 시간이 어디에 소요되는지 보고합니다. [캡처 비용 측정](/docs/devtools/wdio/trace-mode#measuring-capture-cost)을 참조하세요

## 트레이스 플레이어 {#trace-player}

`mode: 'trace'`로 기록된 트레이스는 자체 `show-trace` 플레이어(`npx show-trace path/to/trace.zip`)에서 열립니다 — DOM 타임 트래블, A11y 탭과 로케이터 선택 요소 오버레이, Copy-for-LLM이 포함된 Transcript 탭, Errors / Console / Network / Source 탭, 탐색 가능한 타임라인(조밀한 필름스트립, Cucumber Scenario → Step 중첩)을 제공합니다.

전체 안내와 기타 호환 뷰어는 **[트레이스 플레이어](/docs/devtools/trace-player)** 페이지를 참조하세요.

## Allure 리포팅 {#allure-reporting}

구성에 `@wdio/allure-reporter`가 있으면 트레이스 모드 아티팩트(트레이스 zip과 `traceGranularity: 'test'`에서의 테스트별 스크린샷 및 비디오)가 Allure 리포트에 자동으로 첨부되며, `emitArtifactsManifest`가 자동으로 활성화됩니다.

첨부 세부 사항과 리포터 스텝 숨김 옵션은 **[Allure 통합](/docs/devtools/allure)**을 참조하세요.

## OpenTelemetry {#opentelemetry}

`otel`을 설정하면 실행이 끝날 때 각 테스트 시도를 스팬으로 OpenTelemetry 백엔드에 푸시합니다. `@wdio/opentelemetry`(선택적 피어)가 설치되어 있어야 하며, trace 및 telemetry 모드에서 작동합니다.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

컬렉터 설정, 리플레이 링크, CLI는 [OpenTelemetry](/docs/devtools/opentelemetry) 페이지에 있습니다.