---
id: trace-mode
title: 트레이스 모드
description: "DevTools 트레이스 모드로 헤드리스 트레이스 아티팩트를 캡처하고 포맷, 단위, 보존, 스크린샷, 비디오 및 어설션을 구성합니다."
---

헤드리스 캡처 경로로, DevTools UI 창이 열리지 않습니다. 세션이 끝나면 어댑터는 트레이스 아티팩트를 `test-results/` 폴더에 기록합니다. WebdriverIO에서는 `outputDir`(또는 `rootDir`) 아래에, Selenium과 Nightwatch에서는 테스트 파일 옆에 기록하며, 이것이 불가능하면 설정 디렉터리, 그다음 현재 디렉터리를 사용합니다. `session` / `spec` 단위에서는 `trace-<sessionId>.zip`(또는 `trace-<sessionId>/` 디렉터리)이 생성되고, `test` 단위에서는 각 테스트마다 별도의 하위 폴더가 생성됩니다([트레이스 단위](#trace-granularity--tracegranularity) 참조). 이 아티팩트는 이식 가능하며, 오프라인 재생, AI 에이전트 비교(diffing), 또는 라이브 UI보다 파일을 선호하는 모든 소비자에게 필요한 모든 것을 담고 있습니다.

트레이스 모드는 **라이브 모드와 상호 배타적**입니다. 세션마다 하나를 선택하세요. 대화형으로 디버깅하는 사람에게는 라이브 모드가, 실행 결과를 비교하는 에이전트나 아티팩트를 수집하는 CI 봇에게는 트레이스 모드가 적합합니다.

## 활성화 {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // 선택 사항; 'zip' (기본값) | 'ndjson-directory'
    }
  ]
]
```

트레이스 모드에는 WebDriver BiDi(Chrome 114+, Firefox 130+)가 필요하며, WebdriverIO가 이를 자동으로 활성화합니다.

워커가 종료되면 WebdriverIO 서비스는 `logLevel`과 관계없이 보존한 모든 트레이스의 경로를 출력합니다:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

[`tracePolicy`](#retention--tracepolicy)에 의해 보존하지 않기로 결정된 트레이스는 기록되지도 출력되지도 않습니다.

직접 시도해 보려면 `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`로 mocha 예제를 트레이스 모드로 실행하세요. 테스트별 보존을 원하면 `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure`를 추가하세요. 설정 파일은 [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts)입니다.

Selenium과 Nightwatch도 동일한 트레이스 파이프라인을 제공합니다. 프레임워크별 활성화 구문은 각 어댑터 페이지를 참조하세요: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## 아티팩트 구성 {#whats-inside-the-artifact}

| 파일 | 내용 |
|---|---|
| `trace.trace` | NDJSON 형식의 `context-options` + `before` / `after` 액션 이벤트로, 레코드당 한 줄입니다. 액션별로 페이지를 렌더링하는 뷰어를 위해 액션마다 하나의 `frame-snapshot` 이벤트도 포함합니다. 이는 해당 액션의 스크린샷을 담은 페이지로, 이미지를 두 번 저장하는 대신 `resourceOverrides`가 `resources/` 아래의 파일로 매핑합니다 |
| `trace.network` | HAR 스타일의 네트워크 항목으로, 줄당 하나입니다. 페이지의 Resource Timing 버퍼에서 읽은 항목(BiDi 없음, 예: Safari 또는 Appium)은 `_source: "resource-timing"`과 `_resourceType`을 포함합니다 |
| `trace.mutations` | DOM 타임 트래블의 기반이 되는 NDJSON DOM 변경(mutation) 스트림으로, 캡처된 내용이 없으면 생략됩니다 |
| `transcript.md` | 타이밍, 셀렉터, 값 주석을 포함한 사람/LLM이 읽을 수 있는 Markdown 요약 |
| `resources/page@<id>-<ts>.png` (또는 `.jpeg`) | 각 사용자 대상 액션마다 촬영된 스크린샷으로, 실제 이미지 포맷에 따라 이름이 지정됩니다 |
| `resources/page@<id>-<ts>-elements.json` | 해당 액션 시점의 상호작용 가능한 요소의 평면 목록 |
| `resources/page@<id>-<ts>-snapshot.txt` | 깊이별로 들여쓰기된 접근성 트리 스냅샷(AI 친화적) |
| `resources/<sha1>.png` (또는 `.jpeg`) | 콘텐츠 주소 지정 방식의 고밀도 필름스트립 프레임으로, 실제 이미지 포맷에 따라 이름이 지정됩니다 |
| `resources/src@<sha1>.txt` | Source 탭용으로 캡처된 테스트 소스 |
| `resources/<sha1>` | 네트워크 응답 본문과 페이지가 사용한 스타일시트 및 폰트([`traceResources`](#stylesheets-and-fonts-traceresources) 참조)로, 콘텐츠 주소 지정 방식입니다 |
| `page-resources.ndjson` | 저장된 스타일시트와 폰트의 인덱스로, URL당 한 줄입니다. 저장된 것이 없으면 생략됩니다 |

### "액션"으로 간주되는 것 {#what-counts-as-an-action}

명령은 트레이스 항목을 생성하기 전에 허용 목록(allow-list)을 통해 필터링됩니다. 트레이스에 기록되는 예시는 다음과 같습니다:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

로케이터 해석(`$`, `$$`, `findElement(s)`), Selenium의 `executeScript` 폴링, 그리고 `setValue`가 내부적으로 실행하는 `clearValue`는 의도적으로 제외됩니다. 이들은 사용자 대상 의도를 나타내지 않으며 타임라인에 노이즈를 더할 뿐입니다. 명시적 대기(`waitFor*`, `waitUntil`, Nightwatch `waitForElement*`, Selenium `driver.wait`, Python `WebDriverWait`; [대기](#waits) 참조), 요소 읽기(`getText`, `isDisplayed`, …), `getTitle` 같은 페이지 읽기, 그리고 `execute`는 표시됩니다. 허용 목록은 [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts)의 `ACTION_MAP`입니다.

### 페이지를 캡처하는 액션 {#which-actions-capture-the-page}

트레이스 모드의 액션 행에는 페이지 캡처가 포함됩니다. 스크린샷, 접근성 트리와 요소 목록, 그리고 네이티브 앱의 경우 페이지 소스입니다. 각 캡처는 드라이버를 통한 페이지 읽기 비용이 들기 때문에, 모든 어댑터는 페이지를 변경할 수 있는 명령에 대해서만 캡처를 수행합니다. 읽기와 대기(`getText`, `isDisplayed`, `waitForDisplayed`, …) 및 어설션은 캡처하지 않습니다. 이들의 행은 여전히 트레이스에 표시되며, 마지막으로 캡처를 수행한 명령의 캡처를 보여줍니다. 각 테스트의 첫 번째 트레이스 명령은 읽기라도 캡처되므로, 읽기로 시작하는 테스트에도 표시할 프레임이 있습니다(Nightwatch의 `describe`/`it` 인터페이스에서는 각 모듈의 첫 번째 명령).

Selenium, Nightwatch, Python은 허용 목록에 없지만 탐색을 일으킬 수 있는 명령(`executeScript`, `actions`, Nightwatch `submitForm`)을 포함해 그 외 모든 명령을 캡처하며, 마지막 캡처 이후에 읽기가 이어지면 테스트 종료 시 한 번 더 캡처합니다. 따라서 탐색을 일으키는 클릭 뒤의 읽기는 클릭으로 이동한 페이지를 보여줍니다.

### 대기 {#waits}

테스트에서 작성한 대기는 대기 대상에 따라 이름이 붙은 하나의 행으로 표시됩니다. 요소 로케이터에 대한 대기는 해당 셀렉터의 `Element.waitForExist`, 요소 가시성에 대한 대기는 `Element.waitForDisplayed`, 그 밖의 조건에 대한 대기는 `Browser.waitForFunction`입니다. 행은 대기가 시작되자마자 나타나고 종료될 때 업데이트되므로, 라이브 대시보드는 긴 대기를 끝난 후에야 나열하는 대신 실행 중으로 표시합니다. 시간 초과된 대기는 Actions 목록, Errors 탭, 트레이스에서 타임아웃 정보를 담은 실패 행으로 표시됩니다.

대기 조건이 실행한 명령들은 라이브 대시보드와 트레이스 플레이어 모두에서 해당 행 아래에 중첩되며, 폴링마다 한 행이 아니라 고유한 호출마다 한 행으로 표시됩니다. 기본적으로 접혀 있으며, 대기가 실패했거나 선택된 행을 포함하면 자동으로 펼쳐집니다. 대기 옆의 셰브론은 별도의 버튼이므로 키보드로 접근할 수 있고(`Enter` 또는 `Space`로 펼치거나 접기), 행에서 `Enter`를 누르면 여전히 대기가 선택됩니다. 다른 대기의 조건 안에서 시작된 대기는 해당 대기 아래에 중첩됩니다.

대기가 통과하기 전에 실패한 대기 아래의 명령(예: 잠시 후에 나타나는 요소에 대한 `getText`)은 실패가 아니라 대기가 재시도하며 넘어간 폴링입니다. 이는 중립 상태로 표시되고 오류는 툴팁에 나타나며, 대기를 펼치지 않고, Errors 탭, 복사된 실패 목록, 트레이스의 오류에서 제외됩니다. 시간 초과된 대기 아래에서는 마지막 폴링이 타임아웃을 설명하므로 같은 명령들이 오류를 유지합니다.

각 어댑터가 표시하는 내용:

| 어댑터 | 대기 | 대기 아래에 중첩되는 항목 |
|---|---|---|
| WebdriverIO | `waitUntil` 및 `waitFor*` 계열 | `waitUntil` 조건이 실행한 명령, 그리고 요소 대기의 폴링(예: `isExisting`). |
| Nightwatch | `waitUntil` 및 `waitForElement*` 계열 | `waitUntil` 조건이 실행한 명령. `waitForElement*` 행에는 하위 항목이 없습니다. Nightwatch는 플러그인이 볼 수 없는 자체 전송 경로로 요소를 폴링하기 때문입니다. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated`는 해당 로케이터에 대한 `waitForElementLocated`(`Element.waitForExist`), `until.elementIsVisible`은 `waitForElementVisible`(`Element.waitForDisplayed`), 그 밖의 조건은 `wait`(`Browser.waitForFunction`)이며 조건의 설명으로 레이블이 지정됩니다. | 조건이 실행한 명령. 요소 대기의 `findElement(s)` 폴링은 라이브 대시보드에서는 중첩되지만, 다른 모든 로케이터 조회와 마찬가지로 트레이스에서는 제외됩니다. |
| Selenium (Python) | `WebDriverWait(...).until(...)` 및 `until_not(...)`. `EC.presence_of_element_located`는 `waitForElementLocated`(`Element.waitForExist`), `EC.visibility_of_element_located`는 `waitForElementVisible`(`Element.waitForDisplayed`), 그 밖의 모든 조건(모든 `until_not` 포함)은 `wait`(`Browser.waitForFunction`)이며 조건으로 레이블이 지정됩니다(`expected_conditions` 조건은 이름과 인수로 표시). | JavaScript와 동일. |

## 출력 포맷 — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // 기본값: 'zip'
}
```

- **`zip`** (기본값) — `test-results/trace-<sessionId>.zip`에 단일 아카이브로 저장됩니다.
- **`ndjson-directory`** — 동일한 파일들을 `test-results/trace-<sessionId>/`에 압축 해제된 상태로 저장합니다. NDJSON을 직접 grep하거나 스트리밍하려는 스크립트 또는 에이전트 소비자에게 압축 해제 단계를 하나 줄여줍니다.

`zip`은 자체 제공 [`show-trace` 플레이어](/docs/devtools/trace-player) 또는 trace.webdriver.io의 [호스팅 플레이어](/docs/devtools/trace-player#hosted-player)에서 열 수 있습니다. `ndjson-directory` 트레이스는 다른 호환 트레이스 뷰어에서 열거나, 먼저 zip으로 압축하여 `show-trace`에서 열 수 있습니다.

## 트레이스 단위 — `traceGranularity` {#trace-granularity--tracegranularity}

실행 한 번에 생성되는 트레이스 아티팩트의 수:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // 기본값: 'session'
}
```

| 값 | 출력 |
|---|---|
| `session` (기본값) | 워커/세션당 하나의 트레이스 — `test-results/trace-<sessionId>.zip`. |
| `spec` | 스펙 파일당 하나의 트레이스로, `test-results/trace-<spec>-<hash>-<sessionId8>.zip`에 저장됩니다. 더 작고 탐색하기 쉽습니다. |
| `test` | **테스트당** 하나의 트레이스로, 각각 별도의 폴더에 저장됩니다: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

`test` 단위에서 폴더 이름은 스펙 파일의 기본 이름, 테스트 제목의 슬러그, 브라우저, 그리고 재시도 시 `-retry<N>` 접미사로 구성됩니다. 예를 들어 `test-results/login_e2e-logs-in-chrome/trace.zip`이고, 첫 번째 재시도는 `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`입니다. 테스트별 트레이스가 가장 탐색하기 쉬우며, 원하는 트레이스만 기록되도록 보존 정책과 함께 사용하는 것이 가장 좋습니다.

`npx show-trace test-results/`로 전체 실행을 한 번에 열 수 있습니다. 플레이어는 모든 테스트를 결과와 함께 나열하며, 실패한 테스트를 먼저 보여줍니다([전체 실행 열기](/docs/devtools/trace-player#opening-a-whole-run) 참조).

## 보존 — `tracePolicy` {#retention--tracepolicy}

기본적으로 모든 트레이스가 보존됩니다(`'on'`). 관심 있는 트레이스만 보존하려면 다음과 같이 설정하세요. `traceGranularity: 'test'`와 함께 사용하기에 이상적입니다:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // 기본값: 'on'
}
```

| 정책 | 트레이스를 보존하는 경우… |
|---|---|
| `'on'` (기본값) | 항상 — 모든 트레이스가 기록됩니다. |
| `'retain-on-failure'` | 테스트의 **최종** 시도가 실패한 경우. 실패 후 통과한 재시도 시퀀스는 `passed`로 끝나므로 보존되지 *않습니다* — 결국 통과한 불안정한(flaky) 테스트를 과도하게 보존하지 않습니다. |
| `'retain-on-first-failure'` | 이후 재시도의 통과 여부와 관계없이 **시도 0**이 실패한 경우. |
| `'on-first-retry'` | 테스트가 한 번 이상 재시도된 경우(시도 1이 존재). |
| `'on-all-retries'` | 재시도된 시도(시도 ≥ 1)가 존재하는 경우. |
| `'retain-on-failure-and-retries'` | 최종 시도가 실패했거나 **또는** 테스트가 재시도된 경우. |

보존되지 않는 슬라이스는 보존하지 않기로 결정되며 디스크에 기록되지 않습니다. 재시도 인식 정책은 어댑터가 재시도 간에 안정적인 테스트 ID별로 유지하는 시도별 **결과 원장(outcome ledger)**을 기준으로 하므로, `retain-on-failure`와 `retain-on-first-failure`가 올바른 시도를 평가합니다. 러너가 시도별 재시도 정보를 제공하지 않는 경우, `retain-on-failure`를 제외한 모든 정책은 `retain-on-failure`로 격하됩니다. 관찰된 결과가 없는 실행(예: 일반 독립 실행형 스크립트)은 **개방(open)** 방식으로 실패 처리되어, 필요한 트레이스를 잃을 위험을 감수하는 대신 트레이스를 보존합니다.

> 재시도 인식 보존은 **WebdriverIO**(mocha / cucumber)와 **Selenium**(mocha)에서 엔드투엔드로 검증되었습니다. **Nightwatch**에서는 `retain-on-failure`가 동작하지만, Nightwatch의 `--retries`가 테스트별 훅을 다시 실행하지 않고 내부적으로 테스트 케이스를 재실행하기 때문에 다른 재시도 인식 정책은 이것으로 격하됩니다. WDIO의 프로세스 간 `specFileRetries` 역시 (워커별) 원장의 범위를 벗어납니다. 자세한 내용은 [Nightwatch 어댑터 페이지](/docs/devtools/nightwatch#trace-mode)를 참조하세요.

## 고밀도 필름스트립 — `filmstrip` {#dense-filmstrip--filmstrip}

**기본적으로** 트레이스는 **고밀도의 연속적인** 스크린캐스트를 기록하므로, 플레이어는 프레임 단위로 건너뛰는 대신 부드러운 재생으로 탐색할 수 있습니다. 고밀도 프레임은 (DOM 스냅샷을 담은) 액션별 프레임과 함께 저장됩니다. 액션당 하나의 프레임만 기록하려면 `filmstrip: false`로 설정하세요. 연속 레코더가 없는 더 작은 트레이스가 생성됩니다:

```ts
{
  mode: 'trace',
  filmstrip: false // 사용 안 함 — 액션당 하나의 프레임 (기본값은 true)
}
```

- 고밀도 프레임은 (DOM 스냅샷을 담은) 액션별 프레임과 **함께** 추가되므로 DOM 데이터 손실이 없습니다. 고밀도 프레임이 있으면 탐색 시 희소한 액션별 필름스트립을 대체합니다.
- 프레임은 내보내기 시 솎아내어지며(≥100 ms 간격) 콘텐츠 주소 지정 방식이므로, 동일한 프레임(정적 대기)은 하나의 리소스로 합쳐집니다. 라이브 세션 버퍼는 `screencast.maxBufferFrames`(기본값 2000)로 제한됩니다.
- 기록에는 스크린캐스트 레코더를 사용합니다 — Chrome/Chromium에서는 CDP 푸시, 그 외에는 스크린샷 폴링입니다. Chrome이 아닌 브라우저에서는 폴링이 많은 `takeScreenshot` 명령을 실행하므로, 리포터의 단계 숨김 옵션과 함께 사용하세요([Allure 통합](/docs/devtools/allure) 참조).
- 폴링 레코더는 명령이나 액션별 캡처가 드라이버를 점유하는 동안에는 틱을 건너뛰므로, 폴링이 테스트 앞에 대기열로 쌓이지 않습니다. 가장 최근 프레임이 세 간격만큼 오래되면 어쨌든 폴링하므로, 가장 긴 간격은 약 세 간격에 스크린샷 하나를 더한 시간이지만, 클릭, 입력 또는 캡처 중에는 절대 폴링하지 않습니다. 각 액션별 캡처의 스크린샷은 프레임으로 보존됩니다.
- Python 어댑터에는 폴링 레코더가 없습니다. 푸시 스크린캐스트가 없으면(네이티브 앱, Safari, Firefox) 필름스트립은 캡처된 명령의 스크린샷, `WebDriverWait`이 실행하여 반환된 모든 명령에 대한 프레임, 그 밖의 읽기에 대해서는 최대 200 ms마다 하나의 프레임, 그리고 마지막 프레임으로 테스트 종료 시 캡처로 구성됩니다.

`filmstrip`은 세 가지 어댑터(WebdriverIO / Selenium / Nightwatch) 모두에서 사용할 수 있습니다.

## 스타일시트 및 폰트: `traceResources` {#stylesheets-and-fonts-traceresources}

기본적으로 트레이스는 페이지가 사용한 스타일시트와 폰트를 저장하며, 플레이어는 테스트 대상 사이트에서 로드하는 대신 아카이브에 있는 리소스로 페이지를 재생합니다. 따라서 재생된 페이지는 사이트가 변경된 후에도, 그리고 사이트에 접근할 수 없는 사용자에게도 동일하게 렌더링됩니다. 이미지는 여전히 사이트에서 로드됩니다.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (기본값) | 'none'
}
```

- **`'styles'`** (기본값)는 각 아카이브의 페이지가 참조하는 스타일시트와 폰트를 콘텐츠 해시별로 한 번씩 저장하며, 리소스당 1 MiB, 아카이브당 8 MiB로 제한됩니다. 제한을 초과한 리소스는 사이트에서 재생됩니다.
- **`'none'`**은 아무것도 저장하지 않으며, 재생된 페이지는 실행 시 사이트에서 스타일시트와 폰트를 로드합니다.

페이지 수집기는 각 리소스를 브라우저의 HTTP 캐시에서 다시 읽으며, 교차 출처(cross-origin) 리소스는 사이트가 CORS를 허용하는 경우에만 읽습니다(다시 읽을 수 없는 동일 출처 스타일시트는 파싱된 규칙으로 대체됩니다). 트레이스는 이러한 읽기를 네트워크 행에서 제외합니다. 라이브 모드는 아무것도 다시 읽지 않습니다.

Python 어댑터도 이를 저장합니다. 끄려면 `--devtools-trace-resources none`, ini 키 `devtools_trace_resources = none`, `DEVTOOLS_TRACE_RESOURCES=none`, 또는 `enable(trace_resources="none")`을 사용하세요. 어댑터에 고정된 버전 이상의 백엔드가 필요하며, 이전 버전은 아무것도 저장하지 않습니다.

다루지 않는 범위:

- 이미지, 미디어, 그리고 트래킹 호스트의 스타일시트나 폰트는 항상 사이트에서 재생되며, 크기 제한을 초과한 리소스나 서버가 CORS 헤더를 보내지 않는 교차 출처 스타일시트도 마찬가지입니다.
- 수집기의 읽기는 테스트 대상 페이지 안에서 일어나므로 페이지가 이를 볼 수 있습니다. 읽기는 페이지 자체의 `PerformanceObserver`와 Resource Timing 버퍼에 나타나므로 실사용자 모니터링(RUM) 스크립트가 이를 보고할 수 있으며, 서비스 워커는 다른 fetch와 마찬가지로 이에 응답합니다.
- 서버가 CORS로 거부한 교차 출처 읽기는 브라우저가 페이지 콘솔에 CORS 오류를 기록하게 하며, 트레이스는 이를 기록합니다.
- 네트워크 행은 확실히 읽기인 경우에만 제외됩니다. 브라우저 자체의 시작 시간이 없는 행이나, 브라우저가 스타일시트 또는 폰트 로드로 표시한 행은 유지되므로, 가끔 읽기가 두 번째 행으로 나타날 수 있습니다.
- 네이티브 앱에는 문서가 없으므로 아무것도 저장되지 않습니다.

## 테스트별 스크린샷 및 비디오 — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

`traceGranularity: 'test'`에서는 각 테스트가 독립 스크린샷 및/또는 테스트별 비디오 슬라이스도 생성할 수 있으며, 익숙한 실패 시 스크린샷/비디오 방식을 그대로 따릅니다:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (기본값) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (기본값) | 모든 tracePolicy 값
}
```

| 옵션 | 값 | 동작 |
|---|---|---|
| `screenshot` | `'off'` (기본값) · `'on'` · `'only-on-failure'` | `'on'`은 모든 테스트 후에 캡처하고, `'only-on-failure'`는 실패한 테스트 후에만 캡처합니다. PNG. |
| `video` | `'off'` (기본값) · 모든 `tracePolicy` 값 | 스크린캐스트를 연속으로 기록하고 `tracePolicy`와 동일한 보존 의미에 따라 각 테스트의 슬라이스를 보존합니다. WebM이며, 인코딩에는 `PATH`에 `ffmpeg`가 필요합니다. `off`가 아닌 값을 설정하면 레코더가 자체적으로 시작되므로 `filmstrip`이나 `screencast.enabled`를 추가로 설정할 필요가 없습니다. |

두 옵션 모두 트레이스 모드 + `traceGranularity: 'test'`(이들이 연결되는 테스트별 범위)에서만 동작합니다. 더 큰 단위에서는 아무 동작도 하지 않습니다.

- **WebdriverIO** — `screenshot` / `video`는 서비스 옵션이며, `@wdio/allure-reporter`가 있으면 Allure에 인라인으로 첨부됩니다.
- **Selenium** — `DevToolsOptions`에 동일한 옵션이 있으며, Allure 러너 어댑터가 활성화되어 있으면 `allure-js-commons`를 통해 Allure에 인라인으로 첨부됩니다.
- **Nightwatch** — **생성 전용**: 파일은 트레이스 출력 디렉터리에 기록되고 (매니페스트에 나열되지만) Allure에 인라인으로 첨부되지는 않습니다. Nightwatch에는 라이브 Allure 첨부 API가 없기 때문입니다. [트레이스 모드 제한 사항](/docs/devtools/limitations)을 참조하세요.

> `screencast.enabled`는 별도의 **라이브 모드** 연속 `.webm` 녹화이며 트레이스 모드에서는 무시됩니다. 트레이스 모드에서는 `filmstrip`(트레이스에 고밀도 프레임 저장) 또는 테스트별 `video`를 사용하세요. 스크린캐스트 조정 필드(`quality`, `maxWidth`, `pollIntervalMs`, …)는 실행되는 레코더에 여전히 적용됩니다.

## 아티팩트 매니페스트 — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

트레이스 옆에 `devtools-artifacts-<sessionId>.json`을 기록합니다. 이는 리포터와 CI가 생성된 아티팩트(모든 트레이스 / 스크린샷 / 비디오와 각 테스트의 상태)를 찾는 데 사용하는 범용 인덱스입니다:

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // 기본값: 꺼짐; Allure가 감지되면 자동으로 켜짐
}
```

- **기본적으로 꺼져 있습니다.** Allure 리포터가 감지되면 **자동으로 활성화**됩니다 — 설정에 WebdriverIO의 `@wdio/allure-reporter`가 있거나, 활성화된 Selenium `allure-js-commons` 런타임이 있는 경우입니다.
- **Nightwatch는 옵트인 방식입니다**: 자동 감지할 라이브 Allure 신호가 없으므로(`nightwatch-allure`는 사후 처리 방식) 자동으로 활성화되지 않습니다. 매니페스트가 필요하면 명시적으로 설정하세요.

매니페스트는 포맷 버전 2(`manifestVersion: 2`)입니다. 아티팩트 경로는 매니페스트 디렉터리 기준의 상대 경로이므로 디렉터리를 옮길 수 있습니다. 다른 Windows 드라이브의 경로는 절대 경로로 유지됩니다. 테스트의 결과를 결정한 시도에는 `final: true`가 붙습니다. 실행의 작업 디렉터리 아래에 있는 `specFile`은 이를 기준으로 한 상대 경로로 저장되며, 그 밖에 있는 것은 어댑터가 보고한 그대로 유지되므로 절대 경로일 수 있습니다. `TRACEPARENT`가 없으면 한 테스트의 모든 시도는 `DEVTOOLS_RUN_ID`와 테스트의 uid에서 파생된 트레이스 ID를 공유합니다. 필드 수준 레퍼런스: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## 어설션 — `captureAssertions` {#assertions--captureassertions}

어설션은 트레이스에서 일급(first-class) 액션 행으로 표시됩니다(기본적으로 켜져 있으며, 끄려면 `captureAssertions: false`로 설정):

- **`node:assert`** — 세 가지 JavaScript 어댑터 모두에서 `assert.<method>` 행으로 캡처됩니다. Python 어댑터는 Python 자체의 `assert` 문을 같은 방식으로 캡처합니다. [Selenium → 어설션](/docs/devtools/selenium#assertions)의 Python 탭을 참조하세요.
- **WebdriverIO `expect`** — 통과 *및* 실패한 `expect(...)` 매처(`expect($el).toHaveText(...)`, `toBeExisting()`, …)가 기대값, 요소의 소스 위치, 스냅샷을 담은 `expect.<matcher>` 행으로 표시됩니다. 매처의 내부 폴링 명령은 숨겨지므로 어설션만 표시됩니다. 일반 값에 대한 `expect`(`expect(text).toContain('x')`)는 Jest에서 번들된 매처를 실행하며, 이는 WebdriverIO의 어설션 훅을 전혀 실행하지 않습니다. 그래도 통과 여부와 관계없이 `expect` 호출 위치에 `expect.<matcher>` 행으로 표시되며, 실패한 경우 매처의 메시지를 담습니다. 이는 전역 `expect`와 `import { expect } from '@wdio/globals'`를 모두 포함합니다. `waitUntil` 조건 안의 `expect`는 대기 행 아래에 중첩되며, 각 폴링이 대체하는 하나의 행으로 표시됩니다. 자체 옵션이 주어진 요소 또는 브라우저 매처(예: `toHaveText('x', { wait: 0 })`)는 expect-webdriverio 8.1.0까지에서는 역시 훅을 실행하지 않습니다. 그래도 수행한 읽기에 하나의 `expect.<matcher>` 행으로 합쳐집니다.
- **Nightwatch `browser.assert.*` / `browser.verify.*`** — 네이티브 어설션이 `assert.<m>` / `verify.<m>` 행으로 표시됩니다.

통과한 어설션은 녹색으로, 실패한 어설션은 오류 메시지와 함께 빨간색으로 렌더링됩니다.

어설션 행은 대상 요소를 지정하므로, 선택하면 스냅샷에서 해당 요소에 상자가 표시됩니다. `node:assert` 호출(또는 Python `assert`)은 요소가 아닌 값을 받으므로, 요소는 어설션 대상 값을 읽은 위치에서 가져옵니다. `assert.equal(await heading.getText(), 'Secure Area')`는 `heading`의 셀렉터를 지정하며, `getHTML`과 `getComputedRole`을 포함해 다른 요소 읽기에서 얻은 값도 마찬가지입니다. 같은 테스트(또는 Cucumber 시나리오)에서 앞서 수행된 읽기만 해당되며, 제목이나 URL처럼 요소가 아닌 페이지 자체에서 읽은 값은 어떤 요소의 텍스트가 같더라도 요소를 지정하지 않습니다. `assert.notEqual(await browser.getTitle(), 'Secure Area')`는 아무것도 표시하지 않습니다. WebdriverIO의 `browser.getTitle()`은 자체 `Page.getTitle` 행이며, `expect(browser).toHaveTitle(...)`은 그 읽기에 하나의 `expect.toHaveTitle` 행으로 합쳐집니다.

## 캡처 비용 측정 {#measuring-capture-cost}

트레이스 모드 실행은 라이브 모드보다 느립니다. 캡처되는 모든 액션마다 어댑터가 드라이버를 통해 url, 제목, 접근성 트리, 요소 목록, 스크린샷 등 페이지를 읽기 때문입니다. 네이티브 앱에는 이러한 페이지 읽기가 없습니다. 캡처는 스크린샷과 페이지 소스로 구성되고, 요소 목록과 접근성 트리는 페이지 소스로부터 만들어지며, 비용이 큰 쪽은 페이지 소스입니다(Android 캡처의 약 절반, iOS 캡처의 대부분). 그 시간이 어디에 쓰이는지 확인하려면 트레이스 모드 실행에 `DEVTOOLS_CAPTURE_TIMING=1`을 설정하세요:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

트레이스가 기록되면 실행은 각 읽기의 횟수, 합계, 중앙값, p95, 최대값과 함께 실행 전체 시간 중 캡처에 소요된 비율을 담은 표를 stderr에 출력하고, 원시 레코드를 캡처당 한 줄씩 트레이스 옆의 `capture-timing-<pid>.ndjson`(워커 프로세스당 하나의 파일)에 추가합니다. 각 레코드는 명령과 캡처를 트리거한 원인을 지정합니다: 사용자 명령은 `action`, 대기가 실행한 명령은 `wait-poll`, WebdriverIO `expect` 매처가 폴링하는 동안 수행된 캡처는 `matcher-poll`, 마지막 액션 결과에 대한 WebdriverIO 캡처는 `final`입니다.

- JavaScript 어댑터는 캡처의 모든 읽기를 한꺼번에 실행하고 드라이버는 이를 순서대로 처리하므로, 읽기의 실행부터 완료까지의 시간에는 앞선 읽기들을 기다리는 시간이 포함됩니다. `svc` 열은 그 대기 시간을 빼고 읽기 자체의 비용을 보여줍니다. `process`는 읽기 결과를 스냅샷으로 변환하는 프로세스 내 단계이며, `capture`는 캡처 전체입니다.
- CDP 스크린캐스트가 없으면(Safari, Appium) [`filmstrip`](#dense-filmstrip--filmstrip) 레코더가 200 ms마다 스크린샷을 폴링하며 캡처와 드라이버를 공유합니다. 마지막 `filmstrip recorder:` 줄은 촬영한 스크린샷 수와 실행부터 완료까지의 시간, 건너뛴 틱과 그 이유(`driver busy`: 명령이나 캡처가 드라이버를 점유함; `fresh frame`: 한 간격 이내에 촬영된 캡처의 스크린샷이 이미 프레임으로 있음; `shot in flight`: 이전 스크린샷이 아직 응답하지 않음), 그리고 프레임으로 보존한 액션별 캡처 스크린샷 수를 집계합니다. CDP 푸시 모드는 스크린샷을 촬영하지 않으며 이 줄을 출력하지 않습니다.
- Python 어댑터는 한 번에 하나씩 읽으며, 스크린샷과 두 가지 페이지 읽기의 시간을 같은 레코드 형식으로 측정합니다. 캡처를 수행하는 명령만 측정하며, 네이티브 앱에서는 스크린샷과 페이지 소스를 읽고, 필름스트립 전용 프레임은 측정하지 않습니다.

이 변수는 측정만 합니다. 캡처 방식은 달라지지 않으며, 설정하지 않으면 아무것도 측정하거나 기록하지 않습니다. 모든 어댑터에서 동일하게 동작합니다.

## 모바일 테스트 {#mobile-testing}

Appium 세션은 라이브 및 트레이스 모드에서 캡처됩니다. 구분 기준은 기기가 아니라 capabilities의 **브라우저 이름**입니다:

- **모바일 웹**(Android의 Chrome, iOS의 Safari): 데스크톱과 동일한 DOM 기반 스냅샷 파이프라인.
- **네이티브 앱**(`browserName` 없음): 페이지에 주입되는 DOM 스크립트는 비활성화되고, 대신 Appium XML 트리가 스냅샷 직렬화기에 제공됩니다.
- **하이브리드 앱**: WebdriverIO만 세션을 따라 웹뷰로 들어가며, 다른 어댑터는 시작 시 capabilities로 판단합니다.

트레이스의 `context-options`는 플랫폼, 모델, OS 버전을 기록하므로 뷰어가 프레임에 올바른 레이블을 지정합니다. 예제는 `pnpm demo:wdio:mobile`(또한 `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`)로 실행하세요. 전체 레퍼런스는 **[모바일 테스트](/docs/devtools/mobile)**를 참조하세요.

## 아티팩트 보기 {#viewing-the-artifact}

트레이스는 자체 제공 **[트레이스 플레이어](/docs/devtools/trace-player)**에서 여세요. 이는 전용 읽기 전용 플레이어 모드로 동작하는 WebdriverIO DevTools UI입니다:

```sh
show-trace trace-<sessionId>.zip          # 설치 후 PATH에 등록되는 bin
npx show-trace trace-<sessionId>.zip      # 또는 npx를 통해 실행
npx show-trace test-results/              # 폴더 아래의 모든 zip을 테스트별로 나열
```

플레이어는 DOM 타임 트래블, A11y 탭과 로케이터 선택 오버레이, Copy-for-LLM 기능이 있는 Transcript 탭, Errors / Console / Network / Source 도크 탭, 그리고 탐색 가능한 타임라인을 제공합니다. 동일한 이식 가능한 `.zip`은 다른 독립 실행형 트레이스 뷰어와 Allure 리포트의 내장 뷰어에서도 열 수 있습니다. 전체 안내, 기능, 키보드 단축키는 **[트레이스 플레이어](/docs/devtools/trace-player)** 페이지를 참조하세요.

아무것도 설치하지 않고 트레이스를 열거나 링크를 공유하려면 [trace.webdriver.io](https://trace.webdriver.io)의 [호스팅 플레이어](/docs/devtools/trace-player#hosted-player)를 사용하세요. 브라우저 탭에서 zip을 파싱하며 아무것도 업로드하지 않고, `?trace=<url>`로 URL의 zip을 열 수 있으며, [링크](/docs/devtools/trace-player#links)로 열 액션과 탭을 지정할 수 있습니다.

## A11y 탭의 로케이터 {#locators-in-the-a11y-tab}

각 어댑터가 제공하는 `show-trace` bin은 동일한 아카이브를 DevTools 플레이어에서 열며, 플레이어는 추가로 **A11y 탭**을 제공합니다. 이는 액션별로 캡처된 접근성 트리로, 행을 클릭하면 해당 요소의 로케이터가 복사됩니다.

이 로케이터는 기록한 러너 자체의 방식으로 작성되므로, 트레이스를 생성한 프레임워크에 그대로 붙여넣을 수 있습니다. 텍스트로만 식별되는 요소는 WebdriverIO에서는 `a*=Logout`, Selenium에서는 `//a[contains(., "Logout")]`이며, 이를 해석하는 호출인 `By.xpath()`가 설명으로 표시됩니다. Nightwatch는 기본 CSS 전략으로 순수 셀렉터 문자열을 읽는 유일한 러너이므로 `button[type="submit"]` 같은 네이티브 CSS 로케이터를 선호하며, 고유한 CSS 로케이터가 없을 때만 XPath(`useXpath()` / `locateStrategy: 'xpath'` 설명 표시)로 대체합니다. 그 밖의 모든 로케이터는 이식 가능한 CSS입니다.

LLM / 에이전트가 소비하는 경우에는 `transcript.md`를 직접 읽으세요. 셀렉터와 값을 포함한 액션을 간결하게 렌더링한 Markdown입니다.

## 더 알아보기 {#learn-more}

- **[트레이스 플레이어](/docs/devtools/trace-player)** — `show-trace` 플레이어 전체 안내, 기능, 키보드 단축키.
- **[Allure 통합](/docs/devtools/allure)** — 트레이스 / 스크린샷 / 비디오 아티팩트가 Allure 리포트에 첨부되는 방식.
- **[크로스 프레임워크 지원](/docs/devtools/cross-framework)** — 어댑터별 기능 매트릭스(WebdriverIO / Selenium / Nightwatch).
- **[트레이스 모드 제한 사항](/docs/devtools/limitations)** — 트레이스 모드가 생략하는 항목과 알려진 어댑터별 차이.
- **[설정 레퍼런스](/docs/devtools/reference)** — 모든 옵션 한눈에 보기.