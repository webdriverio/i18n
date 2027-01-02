---
id: nightwatch
title: Nightwatch DevTools
description: "테스트를 변경하지 않고 Nightwatch 테스트 스위트에 DevTools 디버깅 UI를 추가하고, 스크린캐스트, BiDi 캡처 및 트레이스 모드를 구성합니다."
---

[WebdriverIO DevTools](https://github.com/webdriverio/devtools)용 Nightwatch 어댑터로, Nightwatch.js 테스트를 변경하지 않고 디버깅할 수 있습니다. 라이브 대시보드와 재생 가능한 트레이스 파일을 제공하며, 각 단계의 스크린샷과 함께 브라우저에서는 DOM, 네트워크 요청, 콘솔을, 네이티브 Appium 앱에서는 요소 트리를 확인할 수 있습니다.

로컬 머신에서든 CI에서만이든 테스트가 실패하는 이유를 찾으려면 [Nightwatch 테스트 디버깅](/docs/devtools/debug-nightwatch-tests)을 참고하세요. 이 페이지는 모든 설정과 옵션에 대한 레퍼런스입니다.

## 설치 {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+와 Nightwatch 3 이상이 필요합니다. Cucumber를 사용하는 경우 프로젝트에 `@cucumber/cucumber`가 설치되어 있어야 합니다. 어댑터는 자체적으로 번들링하지 않고 프로젝트에 설치된 버전을 사용합니다.

## 설정 {#setup}

### 표준 Nightwatch (mocha 스타일) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // 네트워크 요청 캡처에 필요
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

평소처럼 테스트를 실행하면 DevTools UI가 새 브라우저 창에서 자동으로 열립니다:

```bash
nightwatch
```

> 테스트 파일을 변경할 필요가 없습니다.

라이브 모드에서는 테스트가 끝난 후에도 실행이 열린 상태로 유지되어 결과를 검토할 수 있습니다. DevTools 창을 닫으면 종료되며, Ctrl+C를 누르면 창을 열어 둔 채로 종료할 수 있습니다.

### Cucumber / BDD {#cucumber--bdd}

메인 export와 함께 `cucumberHooksPath`를 import하여 Cucumber `require` 옵션에 전달하세요. 이렇게 하면 WebdriverIO 서비스의 `beforeScenario` / `afterScenario` 동작을 반영하는 `Before` / `After` 시나리오 훅과 `BeforeStep` / `AfterStep` 스텝 훅이 등록됩니다. 브라우저 종료 전에 실행되는 `After` 훅이 브라우저 세션이 아직 살아 있는 동안 각 시나리오의 트레이스를 플러시합니다.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- DevTools Cucumber 훅 등록
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## 구성 옵션 {#configuration-options}

| 옵션 | 타입 | 기본값 | 설명 |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools 백엔드 서버 포트. 이미 사용 중이면 자동으로 증가합니다. |
| `hostname` | `string` | `'localhost'` | 백엔드 서버가 바인딩할 호스트 이름. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | 세션별 `.webm` 비디오 녹화, 라이브 모드 전용. 트레이스 모드에서는 `filmstrip` / `video`를 사용하세요. 아래 [스크린캐스트](#screencast)를 참고하세요. |
| `bidi` | `boolean` | `false` | 브라우저 콘솔 + JS 예외 + 네트워크에 대한 WebDriver BiDi 캡처를 활성화합니다. capabilities에 `webSocketUrl: true`와 BiDi를 지원하는 chromedriver가 필요합니다. 연결되면 요청이 중복되지 않도록 명령별 Chrome perf-log 네트워크 경로가 비활성화됩니다. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live`는 DevTools UI를 엽니다. `trace`는 UI를 건너뛰고 대신 이식 가능한 아티팩트를 작성합니다. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode)는 트레이스 없이 아티팩트 매니페스트만 작성합니다. [트레이스 모드](/docs/devtools/wdio/trace-mode)를 참고하세요. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | 트레이스 아티팩트 레이아웃. `mode: 'trace'`일 때만 적용됩니다. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 세션 / 스펙 파일 / 테스트당 하나의 트레이스. `'test'`는 각각을 `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`에 작성합니다. `mode: 'trace'`일 때만 적용됩니다. [트레이스 모드](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)를 참고하세요. **주의:** BDD `describe/it` 인터페이스는 단일 세션 범위 슬라이스로 축소됩니다([테스트별 슬라이싱](#per-test-slicing--the-bdd-describeit-caveat) 참고). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 보관할 트레이스. `traceGranularity: 'test'`와 함께 사용합니다. `mode: 'trace'`일 때만 적용되며, 트레이스 모드 외에서 설정하면 경고가 로깅됩니다. **주의:** Nightwatch에서는 `'retain-on-failure'`만 안정적으로 동작합니다. `--retries`가 플러그인의 테스트별 훅을 다시 실행하지 않고 테스트 케이스를 내부적으로 재실행하기 때문에, 다른 재시도 인식 정책은 이 정책으로 대체됩니다. |
| `filmstrip` | `boolean` | `true` | 액션당 한 프레임이 아닌, 트레이스 플레이어에서 스크러빙 가능한 재생을 위해 조밀하고 연속적인 스크린캐스트 필름스트립을 트레이스에 기록합니다. 세션 동안 스크린캐스트 레코더(Nightwatch에서는 폴링 모드)를 실행합니다. 폴링 레코더는 명령이나 액션별 캡처가 드라이버를 점유하는 동안 틱을 건너뛰며(최신 프레임이 세 간격만큼 오래되면 어쨌든 폴링하므로 최대 간격은 약 세 간격 + 스크린샷 한 번이며, 클릭, 타이핑, 캡처 중에는 절대 폴링하지 않음), 각 액션별 캡처의 스크린샷을 프레임으로 유지하므로 폴링이 테스트 앞에 대기열로 쌓이지 않습니다. `mode: 'trace'`일 때만 적용됩니다. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 페이지에서 사용한 스타일시트와 폰트를 저장하여 플레이어가 사이트 대신 아카이브에서 재생하도록 합니다. `'none'`은 아무것도 저장하지 않습니다. 이미지는 항상 사이트에서 재생됩니다. `mode: 'trace'`일 때만 적용됩니다. [트레이스 모드](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)를 참고하세요. |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 테스트별 스크린샷. 트레이스 모드 + `traceGranularity: 'test'` 전용. **생성 전용** — PNG는 트레이스 출력 디렉터리(및 `emitArtifactsManifest: true`일 때 매니페스트)에 작성되며, Allure에 인라인으로 첨부되지 않습니다(아래 참고 사항 참조). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | 지정된 정책(예: `'retain-on-failure'`)에 따라 보관되는 테스트별 비디오 슬라이스. 트레이스 모드 + `traceGranularity: 'test'` 전용. `off`가 아닌 값은 스크린캐스트 레코더를 자체적으로 시작하므로 `filmstrip`이나 `screencast.enabled`를 추가로 설정할 필요가 **없습니다**. **생성 전용** — `.webm`은 트레이스 출력 디렉터리(및 `emitArtifactsManifest: true`일 때 매니페스트)에 작성되며, Allure에 인라인으로 첨부되지 않습니다. |
| `emitArtifactsManifest` | `boolean` | `false` | 트레이스 옆에 `devtools-artifacts-<sessionId>.json` 매니페스트(리포터/CI가 생성된 아티팩트를 찾기 위해 사용하는 범용 인덱스)를 작성합니다. **Nightwatch에서는 옵트인** — 자동 감지할 라이브 Allure 신호가 없으므로 WDIO/Selenium과 달리 자동으로 활성화되지 않습니다. `mode: 'trace'`일 때만 적용됩니다. |
| `captureAssertions` | `boolean` | `true` | 어서션을 트레이스 액션 행으로 캡처합니다 — `node:assert`와 네이티브 `browser.assert`/`browser.verify`(부정형 `.not.*` 매처 포함). 비활성화하려면 `false`로 설정하세요. |
| `recordOrder` | `boolean` | `false` | 각 페이지가 `fetch`/XHR 응답, 타이머, 애니메이션 프레임, 입력 이벤트를 받은 순서와 각 명령이 그 순서에서 어디에 위치했는지(명령당 추가 페이지 호출 1회)를 기록하여, 보존된 테스트와 트레이스 파일에 함께 저장합니다. 이후 네트워크 재생이 그 순서대로 재생됩니다. [페이지 이벤트 순서 기록](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)을 참고하세요. |
| `maskInputs` | `boolean` | `true` | 재생된 페이지에서 비밀번호 필드의 값을 `••••`로 대체하고, 해당 필드에 입력된 내용과 `Authorization`, `Proxy-Authorization`, `Cookie`, `Set-Cookie` 헤더 값을 명령 행, 네트워크, 콘솔, 트레이스에서 라이브 모드와 트레이스 모드 모두 마스킹합니다. `false`는 둘 다 비활성화합니다([비밀번호 마스킹](/docs/devtools/dashboard#password-masking) 및 [시크릿 마스킹](/docs/devtools/dashboard#secret-redaction) 참고) |
| `maskSelectors` | `string[]` | `[]` | 재생된 페이지에서 이 CSS 선택자와 일치하는 모든 요소의 텍스트와 값, 그리고 그 내부의 모든 것을 추가로 마스킹합니다. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs`가 마스킹하는 입력된 비밀번호 외에, 대시보드와 트레이스가 받는 모든 것(명령 행, 콘솔, 네트워크, DOM, 소스)에서 `••••`로 대체되는 값. `{ env: 'NAME' }`은 시작 시 해당 변수에서 값을 읽습니다. 4자 미만의 값은 경고와 함께 무시됩니다([시크릿 마스킹](/docs/devtools/dashboard#secret-redaction) 참고) |

> **Nightwatch에서는 Allure 인라인 첨부가 지원되지 않습니다.** 공식 `nightwatch-allure` 리포터는 사후 처리 방식이며(라이브 첨부 API 없음), Nightwatch 실행에서는 `allure-js-commons`의 `attachment()`가 아무 동작도 하지 않습니다. 따라서 `screenshot` / `video` 아티팩트는 트레이스 출력 디렉터리에 *생성*(파일, 그리고 `emitArtifactsManifest: true`일 때 아티팩트 매니페스트)되지만 Allure 테스트에 첨부되지는 않습니다. 테스트별 슬라이싱 — 따라서 이러한 아티팩트 — 은 Cucumber 및 exports-object 인터페이스에서 의미가 있습니다. BDD `describe/it` 인터페이스는 세션 단위로 축소되므로 테스트별 게이트가 동작하지 않습니다.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## 스크린캐스트 {#screencast}

브라우저 세션의 연속적인 `.webm` 비디오를 녹화합니다. 각 WebDriver 세션은 자체 녹화를 가집니다. 실행 중간의 `browser.end()` 또는 Cucumber의 시나리오별 브라우저 종료는 현재 비디오를 마무리하고 다음 세션을 위한 새 녹화를 시작합니다. 마지막 녹화는 Nightwatch의 `after()` 훅에서 마무리되며, 모든 녹화는 Screencast 탭의 드롭다운에서 선택할 수 있습니다.

**폴링 모드 전용.** Nightwatch는 WebdriverIO(`browser.getPuppeteer()`)나 Selenium(`driver.createCDPConnection`)처럼 안정적인 CDP 우회 수단을 제공하지 않으므로, 스크린캐스트는 고정된 간격으로 WebDriver 스크린샷을 요청하여 프레임을 캡처합니다. 요청은 Nightwatch의 명령 큐를 우회하여 WebDriver HTTP 전송을 통해 직접 전달되므로 테스트 명령 뒤에서 대기하지 않습니다. Nightwatch가 지원하는 모든 브라우저에서 동작합니다.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| 옵션 | 타입 | 기본값 | 참고 |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | 마스터 스위치. |
| `pollIntervalMs` | `number` | `200` | 스크린샷 간격(ms). 낮을수록 비디오가 부드러워지지만 WebDriver 왕복이 늘어납니다. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | 최종 `.webm` 먹싱 전에 ffmpeg 인코더에 전달되는 프레임별 픽셀 형식. 폴링 모드에서는 원본 스크린샷이 항상 PNG로 캡처되므로, 이 옵션은 캡처를 변경하지 **않으며** 인코더가 프레임별로 받는 형식만 변경합니다. |
| `maxBufferFrames` | `number` | `2000` | 메모리에 보관되는 프레임 수의 상한. 이를 초과하면 버퍼가 제자리에서 솎아지며, 첫 프레임과 마지막 프레임은 유지됩니다. |
| `maxWidth` / `maxHeight` / `quality` | - | - | CDP 전용 옵션으로, 폴링 모드에서는 무시됩니다. WDIO/Selenium 어댑터와의 형태 호환성을 위해 나열되어 있습니다. |

**사전 요구 사항:** `fluent-ffmpeg`(이미 패키지의 런타임 의존성)와 PATH에 있는 `ffmpeg` 바이너리. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. ffmpeg가 없으면 레코더는 여전히 실행되지만 인코딩 단계에서 경고를 로깅하고 파일 작성을 건너뜁니다.

**출력:** `nightwatch-video-<sessionId>.webm`은 방금 실행된 테스트 파일 옆의 `test-results/` 폴더에 작성되며, 실패하면 `nightwatch.conf.*` 디렉터리, 그다음 `process.cwd()`로 대체됩니다. `node_modules/` 아래의 디렉터리는 건너뛰며, 선택된 디렉터리에 쓸 수 없으면 파일은 OS 임시 디렉터리에 저장됩니다. 전체 경로는 Nightwatch 로그 줄 `📹 Screencast video: <path>`에 표시되며, 비디오는 대시보드의 Screencast 탭으로도 스트리밍됩니다.

전체 스크린캐스트 기능 레퍼런스(브라우저 지원, 세 어댑터 전반의 출력 경로)는 [스크린캐스트 페이지](/docs/devtools/wdio/screencast)를 참고하세요.

## BiDi 캡처 (옵트인) {#bidi-capture-opt-in}

브라우저 콘솔 메시지, JS 예외, 네트워크 요청에 대한 WebDriver BiDi 캡처를 활성화합니다. selenium-devtools가 사용하는 경로와 동일하며, 두 어댑터 모두 `@wdio/devtools-core`의 동일한 연결 로직을 공유합니다.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

chromedriver가 실제로 BiDi 채널을 노출하도록 capabilities에 `webSocketUrl: true`도 설정해야 합니다:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← BiDi 활성화
  'goog:chromeOptions': { /* ... */ }
}
```

BiDi가 연결되면 요청이 대시보드에 두 번 표시되지 않도록 명령별 Chrome performance-log 네트워크 캡처 경로가 비활성화됩니다. 페이지가 수행하는 `fetch` / `XMLHttpRequest` 호출은 한 번만 표시됩니다. 드라이버의 타이밍과 헤더를 가진 BiDi 행에는 BiDi가 보고하지 않는, 페이지 자체 패치가 읽은 요청 및 응답 본문도 포함됩니다. 리다이렉트된 호출의 요청 본문은 전송된 행에, 응답 본문은 최종 도착한 페이지의 행에 표시됩니다. 페이지 로드나 폼 제출 행에는 WebDriver BiDi 데이터 컬렉터를 통해 브라우저에서 읽은, 응답으로 받은 HTML도 포함됩니다. `webSocketUrl`이 없거나 chromedriver 버전이 BiDi를 노출하지 않으면 연결 시 경고가 로깅되고 perf-log 폴백이 계속 동작합니다. 주입된 컬렉터도 페이지 자체의 두 가지 소스로부터 모든 요청을 나열합니다. `fetch` / `XMLHttpRequest` 호출은 패치를 거치며 메서드, 헤더, 상태, 본문을 포함하고, 그 외의 모든 로드는 페이지의 Resource Timing 버퍼에서 타이밍과 크기와 함께 가져옵니다. Chrome에서는 performance log가 이러한 Resource Timing 행을 헤더와 상태로 제자리에서 보강합니다. Safari 또는 Appium이 제공하는 세션에서는 페이지가 본 그대로 헤더나 본문 없이 유지되며, Safari에서는 상태도 없습니다. [네트워크 로그](/docs/devtools/wdio/network-logs#without-webdriver-bidi)를 참고하세요.

**`bidi: true` 없이도 `webSocketUrl: true`를 설정하세요.** 이를 설정하면 어댑터가 모든 페이지의 문서 시작 시점에 페이지 컬렉터를 등록하므로, 탐색 전반에 걸쳐 DOM 타임 트래블이 정확하게 유지됩니다. 설정하지 않으면 어댑터는 각 탐색 후 컬렉터를 주입하는 방식으로 대체되며, 새 페이지의 처음 순간을 놓칠 수 있습니다.

## 직접 WebDriver 읽기와 원격 그리드 {#direct-webdriver-reads-and-remote-grids}

플러그인이 수행하는 일부 읽기는 Nightwatch의 명령 큐를 거치지 않고 WebDriver HTTP 전송을 통해 드라이버로 직접 전달됩니다: 페이지 컬렉터의 프로브와 드레인, 액션별 스냅샷 프로브와 스크린샷, 스크린캐스트의 스크린샷, 그리고 BiDi가 없는 세션에서는 Chrome의 performance log. 테스트 명령이 실행되는 동안 큐를 통해 발행된 명령은 해당 명령의 일부가 되어 명령이 완료되기 전에 `await`가 반환되게 만들 수 있으므로, 이러한 읽기는 절대 큐에 합류하지 않으며 테스트 명령을 중단시키지 않습니다.

이들은 Nightwatch 자체에 구성된 연결을 사용합니다: `webdriver.ssl`이 설정되어 있거나, 설정되지 않았고 포트가 443인 경우 https를 사용하며, `webdriver.username`과 `webdriver.access_key`로 기본 인증을 사용합니다. 따라서 https 또는 자격 증명 뒤에 있는 원격 그리드도 플러그인을 위한 추가 구성이 필요하지 않습니다.

## 트레이스 모드 {#trace-mode}

헤드리스 캡처 경로 — DevTools UI 창이 열리지 않습니다. 세션 종료 시 어댑터는 이식 가능한 `trace-<sessionId>.zip`(또는 디렉터리)을 `test-results/` 폴더(확인된 테스트 / 설정 디렉터리 옆)에 작성하며, WebdriverIO 트레이스 아티팩트와 동일한 형태를 가집니다.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // 선택 사항; 기본값 'zip'
})
```

### 세분성과 Cucumber {#granularity-and-cucumber}

`traceGranularity`는 하나의 아티팩트가 다루는 범위를 선택합니다 — `'session'`(기본값), `'spec'`, 또는 `'test'`.

Nightwatch는 모든 Cucumber 시나리오 후에 브라우저를 종료합니다. `'session'` 트레이스는 이를 포괄합니다: 전체 실행에 대해 하나의 zip이 생성되며, 모든 시나리오가 해당 기능 아래에 중첩됩니다. `'test'`는 시나리오당 하나의 zip을 각자의 폴더에 작성하며, 이는 Cucumber에 권장되는 방식입니다 — 아티팩트가 더 작고, `tracePolicy` 보관 기준이 되는 세분성입니다.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // Cucumber 시나리오당 하나의 트레이스
})
```

BDD `describe/it` 인터페이스에서 `'test'`는 단일 세션 범위 슬라이스로 축소됩니다: Nightwatch는 각 `it()`을 내부적으로 실행하며 플러그인의 테스트별 훅을 모듈당 한 번만 호출합니다. 액션 트리는 여전히 각 `it`을 별도의 그룹으로 표시합니다.

트레이스 모드에서는 백엔드 포트 바인딩과 UI 창을 건너뛰며, `screencast.enabled`는 무시됩니다(레코더를 필요로 하는 다른 것이 없으면 경고가 로깅됨). 대신 트레이스 모드는 기본적으로 조밀한 `filmstrip`을 기록하며, 스크린캐스트 튜닝 필드(`pollIntervalMs`, `captureFormat`, `maxBufferFrames`)는 해당 레코더에 여전히 적용됩니다. 전체 기능 레퍼런스(아티팩트 내용, 뷰어, 모바일 테스트, `zip`과 `ndjson-directory` 선택 기준)는 [트레이스 모드 페이지](/docs/devtools/wdio/trace-mode)를 참고하세요.

트레이스 모드 실행에서 `DEVTOOLS_CAPTURE_TIMING=1`을 설정하면 모든 액션별 캡처의 시간을 측정합니다. 트레이스가 작성될 때 실행은 프로브별 표를 stderr에 출력하고 원시 레코드를 트레이스 옆의 `capture-timing-<pid>.ndjson`에 추가합니다. 측정만 수행합니다. [캡처 비용 측정](/docs/devtools/wdio/trace-mode#measuring-capture-cost)을 참고하세요.

Nightwatch는 WebdriverIO 및 Selenium 어댑터와 동일한 트레이스 파이프라인을 공유하므로, 어떤 어댑터가 생성했든 아티팩트 형태는 동일합니다. Nightwatch 트레이스는 전체 액션별 캡처 — 스크린샷, 깊이별로 들여쓰기된 접근성 트리 스냅샷, 상호작용 가능한 요소 목록, Markdown 트랜스크립트 — 를 포함하므로, `show-trace` 플레이어에서 DOM/스냅샷 타임 트래블, **A11y**, **Transcript**, **Errors** 탭(소스로 이동 가능한 실패 항목), 로케이터 선택 요소 오버레이, (Cucumber의 경우) **Feature → Scenario** 중첩과 함께 열립니다. 스텝은 라이브 대시보드에서 추적되지만 트레이스에서는 아직 별도의 그룹으로 중첩되지 않습니다. 복사된 로케이터는 Nightwatch가 기본적으로 읽는 일반 CSS를 우선합니다. 고유한 CSS 선택자가 없는 경우에만 플레이어가 `useXpath()` / `locateStrategy: 'xpath'` 캡션과 함께 XPath를 제공합니다.

`@wdio/nightwatch-devtools`와 함께 제공되는 `show-trace` 실행 파일로 트레이스를 여세요(추가 의존성 없음):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # 어댑터를 설치한 프로젝트에서
npx show-trace test-results/                        # 테스트별로 나열되는 테스트별 zip 폴더
pnpm show-trace test-results/trace-<sessionId>.zip  # devtools 모노레포에서
```

전체 안내와 키보드 단축키는 [트레이스 플레이어](/docs/devtools/trace-player) 페이지를 참고하세요.

아무것도 설치하지 않고 트레이스를 열거나 트레이스 링크를 공유하려면 [trace.webdriver.io](https://trace.webdriver.io)의 [호스팅 플레이어](/docs/devtools/trace-player#hosted-player)를 사용하세요: 브라우저 탭에서 zip을 파싱하며 아무것도 업로드하지 않고, `?trace=<url>`로 URL에서 zip을 열 수 있으며, [링크](/docs/devtools/trace-player#links)로 열릴 액션과 탭을 지정할 수 있습니다.

### 테스트별 슬라이싱 & BDD `describe/it` 주의 사항 {#per-test-slicing--the-bdd-describeit-caveat}

테스트별 옵션 — `traceGranularity: 'test'`, 그리고 이와 함께 사용하는 `tracePolicy`, `screenshot`, `video` 옵션 — 은 각 테스트의 슬라이스를 자르기 위한 테스트별 훅이 필요합니다. **exports-object (mocha 스타일)** 인터페이스와 **Cucumber**(시나리오별 훅)는 이를 제공하므로 실제 테스트별 슬라이싱이 가능합니다. **BDD `describe/it`** 인터페이스는 예외입니다: Nightwatch는 각 `it()`을 내부적으로 실행하며 플러그인의 테스트별 훅을 모듈당 한 번만 호출하므로, `traceGranularity: 'test'`는 첫 번째 테스트를 기준으로 하는 단일 **세션 범위** 슬라이스로 축소됩니다. 아티팩트 매니페스트는 여전히 모든 테스트 케이스를 올바른 상태와 함께 나열하며, 테스트별 슬라이스/아티팩트 키만 축소됩니다. 세션 및 스펙 단위 트레이스는 영향을 받지 않습니다.

## 예제 {#examples}

동작하는 예제는 저장소의 최상위 `examples/` 디렉터리에 있습니다. 워크스페이스를 한 번 빌드한 후(`pnpm install && pnpm build`), 저장소 루트에서 실행하세요:

| 디렉터리 | 러너 | 명령 |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (기본적으로 트레이스 모드; UI를 보려면 `DEVTOOLS_MODE=live`) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry`는 `--retries 1`을 추가) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (Android 시계 앱; `DEVTOOLS_MOBILE_PLATFORM=ios`로 iOS 설정 앱) | `pnpm demo:nightwatch:mobile` |

## 모바일 (Appium) {#mobile-appium}

Appium 세션은 라이브 모드와 트레이스 모드에서 캡처됩니다. `selenium` 아래에 `use_appium: true`, `start_process: false`, `default_path_prefix: ''`로 Appium을 선언하세요. 네이티브 앱의 경우 `browserName: null`을 설정하세요. 그렇지 않으면 Nightwatch가 Firefox를 채워 넣고 어댑터가 세션을 웹 페이지가 있는 것으로 취급합니다. Appium은 BiDi를 제공하지 않으므로 `bidi`는 꺼 두세요. 네이티브 앱의 네트워크는 `desiredCapabilities`에 `'appium:intercept': true`를 설정하고 Appium이 appium-interceptor 플러그인을 실행할 때 캡처됩니다. [네이티브 앱 네트워크](/docs/devtools/mobile#native-app-network)를 참고하세요.

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

네이티브 세션은 DOM 없이 플랫폼의 XML 트리에서 명령, 스크린샷, 요소 데이터를 기록합니다: 트레이스 모드에서 각 액션의 요소 목록과 접근성 트리는 스크린샷과 함께 읽은 앱의 페이지 소스로부터 구성되며, iOS에서는 이것이 캡처 비용의 대부분을 차지합니다. 하이브리드 앱의 웹뷰는 여전히 네이티브인 것처럼 캡처됩니다. devtools 저장소의 빌드된 체크아웃 루트에서 `pnpm demo:nightwatch:mobile`로 시도해 보세요([예제 실행](/docs/devtools/mobile#running-an-example)의 설정 단계 참고). 전체 모바일 레퍼런스는 [모바일 테스트 페이지](/docs/devtools/mobile)를 참고하세요.

## 기능 {#features}

Nightwatch 어댑터는 WebdriverIO와 동일한 DevTools UI 경험을 제공합니다. 아래의 모든 기능은 기본 `globals: nightwatchDevtools({ port: 3000 })` 설정만으로 자동 캡처되며, 기능별 구성이 필요 없습니다(네트워크 로그는 추가로 [설정](#setup)에 표시된 `'goog:loggingPrefs': { performance: 'ALL' }`이 필요함). 링크는 각 기능의 전체 레퍼런스로 연결됩니다.

- **[대화형 테스트 재실행 및 시각화](/docs/devtools/wdio/interactive-test-rerunning)** - 라이브 브라우저 미리보기, 명령별 스크린샷, 원클릭 테스트/스위트 재실행
- **[보존 및 재실행 (비교)](/docs/devtools/wdio/preserve-and-rerun)** - 실패한 테스트를 스냅샷으로 저장하고 재실행한 후 두 실행을 나란히 비교합니다. Nightwatch 재실행은 `DEVTOOLS_RERUN_LABEL`을 설정하여 설정을 다시 실행하고 해당 테스트로 필터링합니다. 검색 가능한 `nightwatch.conf.*`가 필요하며, 없으면 플러그인이 경고하고 재실행을 사용할 수 없습니다
- **[다중 프레임워크 지원](/docs/devtools/wdio/multi-framework-support)** - 표준(mocha 스타일) 및 Cucumber/BDD 러너
- **[콘솔 로그](/docs/devtools/wdio/console-logs)** - 브라우저 콘솔 출력 캡처 및 검사(`bidi: true`로 실시간)
- **[네트워크 로그](/docs/devtools/wdio/network-logs)** - API 호출 및 네트워크 활동 모니터링
- **[메타데이터](/docs/devtools/wdio/metadata)** - 브라우저 세션별 세션 capabilities, 환경, 타이밍
- **[TestLens](/docs/devtools/wdio/testlens)** - 모든 명령에서 이를 발생시킨 소스 줄로 이동
- **[세션 스크린캐스트](/docs/devtools/wdio/screencast)** - 브라우저 세션의 연속적인 `.webm` 녹화
- **[트레이스 모드](/docs/devtools/wdio/trace-mode)** - 이식 가능한 `trace.zip`을 생성하는 헤드리스 캡처(UI 창 없음)

스크린캐스트는 자체 옵션을 가진 유일한 기능입니다([스크린캐스트](#screencast)에서 전체 목록 확인):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## 제한 사항 {#limitations}

Nightwatch는 WebdriverIO만큼 깊은 프레임워크 훅을 제공하지 않으므로 WDIO DevTools 서비스와 몇 가지 차이점이 있습니다:

| 제한 사항 | 세부 내용 |
|-----------|--------|
| 네이티브 명령 훅 없음 | Nightwatch에는 `beforeCommand` / `afterCommand` 훅이 없습니다. 대신 브라우저 프록시 래퍼를 통해 명령을 가로챕니다. |
| 제한된 테스트 컨텍스트 | `browser.currentTest`는 WDIO 러너 컨텍스트보다 적은 메타데이터를 제공합니다. 테스트 이름과 파일 경로에는 추가 휴리스틱이 필요합니다. |
| 평면적인 스위트 중첩 | Nightwatch는 다중 중첩 `describe` 블록을 기본적으로 지원하지 않으며, 플러그인은 최대 두 단계까지만 보고합니다. |
| 지연된 결과 제공 | 테스트 결과는 `afterEach`에서만 확정되며, 테스트 도중에는 사용할 수 없습니다. |
| 폴링 모드 전용 스크린캐스트 | WDIO(`browser.getPuppeteer()`를 통한 CDP 푸시) 및 Selenium(`driver.createCDPConnection`을 통한 CDP 푸시)과 달리 Nightwatch에는 안정적인 CDP 우회 수단이 없으므로, WebDriver 스크린샷 엔드포인트를 폴링하여 프레임을 캡처합니다. Nightwatch가 지원하는 모든 브라우저에서 동작하며, 폴링 간격에 비례하는 약간의 프레임당 비용이 발생합니다. |
| 테스트별 트레이스 슬라이싱 (BDD `describe/it`) | BDD 인터페이스는 플러그인의 테스트별 훅을 모듈당 한 번만 호출하므로, `traceGranularity: 'test'`가 하나의 세션 범위 슬라이스로 축소됩니다. exports-object(mocha 스타일) 및 Cucumber 인터페이스는 실제 테스트별 슬라이싱이 가능합니다. [테스트별 슬라이싱](#per-test-slicing--the-bdd-describeit-caveat)을 참고하세요. |
| 재시도 인식 보관 | `tracePolicy: 'retain-on-failure'`만 안정적으로 동작하며, 다른 재시도 인식 정책은 이 정책으로 대체됩니다. |
| 요소 대기에 폴링이 표시되지 않음 | `waitForElement*` 대기는 아래에 아무것도 중첩되지 않은 하나의 행입니다: Nightwatch는 플러그인이 볼 수 없는 자체 전송을 통해 요소를 폴링합니다. `waitUntil` 행은 그 조건이 발행한 명령을 중첩합니다. [대기](/docs/devtools/wdio/trace-mode#waits)를 참고하세요. |
| 실행되지 않은 대기는 실패 행으로 표시 | Nightwatch는 모든 명령을 미리 큐에 넣으므로, 실패한 `assert` 뒤에 대기 중인 대기는 실행되지 않습니다. 해당 행은 통과한 것처럼 보이도록 남겨지는 대신, 테스트 종료 시 "did not run" 상태의 실패로 닫힙니다. |
| 생성 전용 트레이스 아티팩트 | 테스트별 `screenshot` / `video` 파일은 트레이스 출력 디렉터리(및 `emitArtifactsManifest: true`일 때 매니페스트)에 작성되지만 Allure에 인라인으로 첨부되지 않습니다 — Nightwatch에는 라이브 Allure 첨부 API가 없습니다. |

WebdriverIO DevTools 서비스와의 전반적인 기능 동등성은 약 **80-90%**입니다.