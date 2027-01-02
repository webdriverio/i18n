---
id: trace-player
title: 트레이스 플레이어
description: "트레이스 모드 아티팩트를 show-trace 플레이어 또는 trace.webdriver.io의 호스팅 플레이어에서 열어 재생하고 검토하거나, 특정 위치로 링크하거나, 다른 트레이스 뷰어에서 불러옵니다."
---

`show-trace` 플레이어는 [트레이스 모드](/docs/devtools/wdio/trace-mode)에서 생성된 모든 트레이스를 WebdriverIO DevTools UI 자체에서 엽니다. 이는 오프라인 재생, 검토, AI 에이전트 비교(diffing)를 위한 전용 읽기 전용 **플레이어** 모드입니다.

동일한 플레이어는 [trace.webdriver.io](https://trace.webdriver.io)에서 웹 페이지로도 실행되며, 아무것도 설치할 필요가 없습니다. [호스팅 플레이어](#hosted-player)를 참고하세요.

## 데모 {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — 공식 플레이어 {#show-trace--the-first-party-player}

DevTools UI에서 트레이스를 엽니다:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

`show-trace` bin은 각 어댑터(`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`)와 함께 제공되므로, 이 중 하나를 설치한 모든 프로젝트에서 추가 의존성 없이 사용할 수 있습니다. 또한 `@wdio/devtools-backend` 자체의 bin이기도 하므로, JavaScript 어댑터가 없는 프로젝트(예: Python 프로젝트)에서는 `npx -p @wdio/devtools-backend show-trace <trace.zip>`를 실행할 수 있습니다. 이 명령은 동일한 DevTools UI를 전용 **플레이어** 모드로 부팅하고 브라우저에서 엽니다:

- **액션 목록**(왼쪽) — 캡처된 명령과 함께 **Metadata** 탭이 나란히 있습니다. 대기(wait)는 하나의 행으로 표시되며 그 조건이 실행한 명령들이 하위에 중첩됩니다. 대기가 실패했거나 선택된 행을 포함하지 않는 한 접혀 있습니다. [대기](/docs/devtools/wdio/trace-mode#waits)를 참고하세요.
- **브라우저 창**(가운데) — 선택한 액션에 대해 재구성된 페이지입니다(아래 [DOM 타임 트래블](#trace-player-features) 참고). 트레이스에 필름스트립/비디오가 포함된 경우, **Snapshot / Screencast** 토글로 녹화된 비디오로 전환할 수 있습니다.
- **타임라인 스트립**(상단) — 실제 시간 위치에 배치된 썸네일 필름스트립과 드래그 가능한 재생 헤드가 있는 스크럽 바입니다. 썸네일을 클릭하거나 아무 곳이나 드래그하여 탐색하세요.
- **컨트롤 바** — 재생/일시정지, 단계 이동, 속도 조절.
- **도크 탭**(하단) — **Source**, **Log**, **Console**, **Network**, **Errors**(각각 개수 배지 표시)와 플레이어 전용 **A11y** 및 **Transcript** 탭. **Network** 행을 클릭하면 요청 세부 정보(헤더, 타이밍, 상태)를 볼 수 있습니다.
- **키보드 단축키** — `Space` 재생/일시정지, `←`/`→` 액션 간 이동, `Home`/`End` 처음/마지막으로 이동, `,`/`.` 속도 변경, `/` 필터에 포커스, `?` 모든 단축키 표시.

> `.zip` 파일 또는 `.zip` 파일을 검색할 폴더를 받습니다. `ndjson-directory` 트레이스는 먼저 zip으로 압축하거나 다른 호환 뷰어에서 여세요. 동일한 단축키는 라이브 대시보드에서도 작동합니다(`←`/`→`로 명령 목록 탐색, `?`로 도움말 표시).

### 전체 실행 열기 {#opening-a-whole-run}

[`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)를 사용하면 모든 테스트가 각자의 `trace.zip`을 작성하므로, 하나의 실행은 이들의 폴더가 됩니다. `show-trace`에 폴더나 여러 zip을 전달하면 플레이어는 타임라인 옆에 모든 트레이스를 나열합니다. 테스트당 하나의 행이 결과와 함께 표시되며, 실패한 테스트가 먼저, 그 다음에는 실행 순서대로 표시됩니다. 행을 선택하면 다시 로드하지 않고 해당 트레이스를 재생합니다(`↑`/`↓`로 행 간 이동, `Enter`로 열기).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- 각 zip은 목록이 채워지는 동안 한 번만 읽히며, 선택될 때를 위해 보관됩니다.
- 폴더 안의 `.zip`이 아닌 파일(스크린샷, 비디오, 아티팩트 매니페스트)은 건너뜁니다. 열 수 없는 zip은 그 이유와 함께 목록에 남고, 나머지는 정상적으로 열립니다.
- zip에는 테스트 상태가 기록되지 않으므로 결과는 트레이스 자체에서 판단합니다. 액션이나 단계가 실패했으면 **failed**, 액션이 있고 실패한 것이 없으면 **passed**, 액션이 없으면 **unknown**입니다. 행을 기록하지 않는 단언(Nightwatch의 `expect` API, 또는 jest의 전역 `expect` 대신 스펙이 `@jest/globals`에서 import한 `expect`)은 트레이스상으로는 통과로 보이는 테스트를 실패시킬 수 있습니다.
- zip 하나는 목록 없이 이전과 똑같이 열립니다.

### 다른 사람이 녹화한 트레이스 열기 {#opening-a-trace-someone-else-recorded}

재생된 트레이스는 어떤 스크립트도 실행하지 않습니다. 트레이스가 녹화한 페이지는 샌드박스 프레임에서 렌더링되며, 해당 페이지의 스크립트, 인라인 이벤트 핸들러, `srcdoc` 및 `javascript:` URL은 `show-trace`와 라이브 대시보드 모두에서 매 업데이트마다 제거됩니다. 따라서 다른 사람의 트레이스도 안전하게 열 수 있습니다. 스타일시트와 폰트는 트레이스에 저장된 경우(`traceResources`, 기본적으로 활성화) 트레이스에서 재생되며, 이미지와 트레이스에 저장되지 않은 스타일시트는 여전히 테스트 대상 사이트에서 로드됩니다.

트레이스를 여는 것은 여전히 해당 실행의 녹화본을 여는 것입니다. 트레이스에는 실행 중에 표시되거나 입력된 모든 내용이 담겨 있습니다([트레이스 모드 제한 사항](/docs/devtools/limitations) 참고).

### 트레이스 플레이어 기능 {#trace-player-features}

정적인 프레임 단계 이동을 넘어, 플레이어는 실행을 재구성하고 상호 참조합니다:

- **DOM 타임 트래블** — 브라우저 창은 캡처된 DOM 변경 스트림(그리고 폼 필드 상태 — 입력 `value`, 체크박스 `checked`, 빈 값으로 다시 지워진 필드 포함)을 재생하여 단순한 스크린샷이 아니라 선택한 액션 시점의 *실제* DOM을 재구성합니다. 캡처된 프레임이 없는 지점(단언, 정적 대기)에서도 실제 페이지 상태를 보여줍니다.
- **저장된 스타일시트와 폰트**: 재생된 페이지는 테스트 대상 사이트가 아닌 아카이브에서 제공되는, 실행 당시 사용된 스타일시트와 폰트로 렌더링됩니다. 따라서 사이트가 변경된 후에도, 접근할 수 없는 사이트에 대해서도 동일하게 렌더링됩니다. 이미지는 여전히 사이트에서 로드됩니다. [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)를 참고하세요.
- **A11y 탭 + 요소 오버레이("pick locator")** — **A11y** 탭은 선택한 명령에 대해 캡처된 접근성 트리(역할 + 접근 가능한 이름)를 보여줍니다. 브라우저 크롬에서 요소 오버레이를 토글하면 테스트가 상호작용한 모든 요소에 윤곽선이 표시됩니다. 상자에 **마우스를 올리면** A11y 트리에서 해당 행이 강조 표시되고, **클릭하면** 견고한 로케이터가 복사됩니다. 로케이터는 녹화한 러너의 방식으로 작성됩니다: WebdriverIO에서는 `a*=Logout`, Selenium에서는 `By.xpath()` 캡션과 함께 `//a[contains(., "Logout")]`, Nightwatch에서는 XPath 대체와 함께 일반 CSS입니다. 네이티브 Appium 세션에서는 `android=new UiSelector()…` 또는 `-ios predicate string:…` 형식으로 표시됩니다. 연결은 양방향이어서, 트리 행에 마우스를 올리면 스냅샷에서 해당 요소가 강조 표시됩니다.
- **Transcript 탭 + Copy-for-LLM** — **Transcript** 탭은 실행의 `transcript.md`(실행 순서대로 정리된, 사람/LLM이 읽을 수 있는 요약)를 렌더링합니다. 원클릭 **Copy**는 트랜스크립트와 실패한 명령의 오류를 묶어 LLM에 바로 붙여 넣을 수 있는 컨텍스트로 만듭니다.
- **타임라인 입력 마커** — 각 액션은 종류에 따라 스크럽 바에 표시됩니다. 키보드 액션은 초록색 막대, 포인터 액션(히트 포인트 포함)은 파란색 점, 그 외는 일반 눈금으로 표시되어 상호작용 리듬을 한눈에 파악할 수 있습니다.
- **Cucumber 중첩** — Cucumber 실행은 액션 트리에서 해당 시나리오 아래에 중첩됩니다. 깊이는 어댑터마다 다릅니다(Selenium은 Feature → Scenario → Step, WebdriverIO는 Scenario → Step, Nightwatch는 Feature → Scenario). [크로스 프레임워크 지원](/docs/devtools/cross-framework)을 참고하세요.
- **고밀도 필름스트립 스크러빙** — [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip)을 활성화하면 타임라인이 액션당 한 프레임씩 건너뛰는 대신 고밀도 프레임을 담아 부드러운 스크러빙을 제공합니다.
- **저장된 스타일시트와 폰트**: 재생된 페이지는 테스트 대상 사이트가 아닌 아카이브에서 제공되는, 실행 당시 사용된 스타일시트와 폰트로 렌더링됩니다. 따라서 사이트가 변경된 후에도, 뷰어가 접근할 수 없는 사이트에 대해서도, 그리고 `https` 페이지에서 `http` 사이트를 재생할 때도 동일하게 렌더링됩니다. 이미지는 여전히 사이트에서 로드됩니다. `traceResources` 어댑터 옵션은 트레이스가 저장할 내용을 결정합니다: `'styles'`(기본값)는 스타일시트와 폰트를 저장하고, `'none'`은 아무것도 저장하지 않습니다.

## 호스팅 플레이어 {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io)는 동일한 플레이어를 웹 페이지로 제공하여, 아무것도 설치하지 않고 트레이스를 열 수 있습니다. Open 버튼으로 하나 또는 여러 `.zip` 파일을 선택하거나, zip 파일 또는 zip이 담긴 폴더를 페이지에 드롭하세요. 여러 zip은 `show-trace`에서와 마찬가지로 테스트별로 나열된 하나의 실행으로 열립니다. 브라우저의 파일 대화상자는 파일 또는 폴더 중 하나만 선택할 수 있고 둘 다는 선택할 수 없으므로, 폴더는 선택하는 대신 드롭하세요.

- **아무것도 업로드되지 않습니다.** 아카이브는 브라우저 탭에서 파싱되며 어디로도 전송되지 않습니다. 트레이스에는 실행 중에 표시되거나 입력된 모든 내용이 기록되므로 이는 중요합니다.
- **읽기 전용.** `show-trace`에서와 마찬가지로 실행 컨트롤이 없습니다.
- **신뢰할 수 없는 트레이스도 안전하게 열 수 있습니다.** 다른 사람의 트레이스는 어떤 스크립트도 실행하지 않습니다. 재생된 페이지는 `show-trace` 및 라이브 대시보드와 마찬가지로 호스팅 플레이어에서도 스크립트 없이 렌더링됩니다.
- **스타일은 아카이브에서 가져옵니다.** `show-trace`에서와 마찬가지로 재생된 페이지는 스타일시트와 폰트를 트레이스에서 가져오고 이미지는 테스트 대상 사이트에서 로드합니다. `https` 페이지에서는 브라우저가 `http` 이미지와 트레이스에 저장되지 않은 스타일시트를 차단하므로, `traceResources: 'none'`으로 작성된 `http` 사이트의 트레이스는 호스팅 플레이어에서는 스타일 없이 렌더링되고 `show-trace`에서는 완전히 렌더링될 수 있습니다.

### URL에서 트레이스 열기 {#opening-a-trace-from-a-url}

`?trace=<url>`을 추가하면 zip을 다운로드하여 열므로, CI 작업이나 버그 리포트에서 트레이스로 바로 링크할 수 있습니다:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- URL은 `https`이거나 플레이어 자체 오리진의 경로여야 합니다.
- 호스트는 플레이어를 허용하는 `Access-Control-Allow-Origin` 헤더(`*` 또는 `https://trace.webdriver.io`)를 보내야 합니다. 이 헤더가 없으면 브라우저가 다운로드를 거부하며 플레이어가 이를 알려줍니다.
- 요청에는 쿠키, 자격 증명, referrer가 포함되지 않으므로, 비공개 아티팩트에는 사전 서명된 링크처럼 URL 자체가 자격 증명인 URL이 필요합니다. 플레이어는 다운로드를 호스트와 경로로만 표시하며 쿼리는 절대 표시하지 않습니다.
- 서명된 링크처럼 자체 쿼리가 있는 URL은 `trace`가 마지막 매개변수일 때 그대로 붙여 넣을 수 있습니다. 이 경우 `trace=` 이후의 모든 내용이 `&` 매개변수를 포함하여 URL로 간주됩니다. 그 외의 위치에서는 퍼센트 인코딩하세요. 인코딩된 URL은 첫 번째 인코딩되지 않은 `&`에서 끝나므로 그 뒤에 다른 매개변수를 이어 붙일 수 있습니다.
- 빈 `trace=`는 거부되며, 512 MB를 초과하는 zip(열려면 그 크기의 몇 배에 달하는 메모리가 필요함)과 zip으로 시작하지 않는 본문도 거부됩니다. 30초 동안 아무것도 보내지 않는 호스트는 포기합니다.

다운로드된 zip은 선택한 파일과 마찬가지로 탭에서 파싱되며 어디로도 전송되지 않습니다.

## 링크 {#links}

주소에서 `#` 뒤의 부분은 호스팅 플레이어와 `show-trace` 모두에서 트레이스 내 위치를 나타냅니다:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>`는 zip 내의 `callId`(`call@12`, zip이 존재하는 동안 안정적)로 해당 액션에서 트레이스를 엽니다.
- `tab=<tab>`은 해당 하단 탭을 엽니다: `source`, `log`, `console`, `network`, `errors`, `a11y` 또는 `transcript`.

플레이어는 액션과 탭을 선택할 때마다 히스토리 항목을 추가하지 않고 주소를 다시 작성하므로, 주소 표시줄은 항상 현재 보고 있는 내용을 가리킵니다. 해당 화면을 공유하려면 주소를 복사하세요. 링크는 페이지가 처음 연 트레이스에 적용되며, `#` 뒤의 부분을 직접 편집할 때마다 다시 적용됩니다. 다른 트레이스를 직접 열면 주소가 더 이상 화면에 표시된 내용을 가리키지 않으므로 링크와 `?trace=` URL이 지워집니다. 트레이스에 없는 액션이나 탭은 무시됩니다. 여러 트레이스가 하나의 실행으로 열려 있을 때는 링크가 실행의 어떤 항목도 가리키지 않으므로 탭만 포함합니다.

트레이스를 열면 **Log**로 전환하는 대신 마지막으로 열었던 하단 탭이 유지됩니다. 링크의 `tab=`이 우선합니다. 이후 액션을 선택하면 **Log**에 해당 세부 정보가 표시됩니다.

## 다른 트레이스 뷰어 {#other-trace-viewers}

아티팩트는 이식 가능한 표준 트레이스 뷰어 디스크 형식을 사용하므로, 동일한 `.zip`(또는 디렉터리)을 호환되는 **독립형 트레이스 뷰어**에서도 열 수 있으며, 같은 형식을 공유하는 **Allure 리포트의 내장 트레이스 뷰어**(Allure ≥ 2.35)에서도 열 수 있습니다. 이들은 다음을 렌더링합니다:
- 타이밍이 포함된 액션 타임라인
- 액션별 스크린샷
- 요소 스냅샷
- 네트워크 워터폴
- 콘솔 이벤트

LLM / 에이전트용으로는 `transcript.md`를 직접 읽으세요. 이는 셀렉터와 값이 포함된 액션을 간결한 Markdown으로 렌더링한 것입니다.

트레이스 파이프라인(액션 매핑, 스냅샷 직렬화기, NDJSON 작성기, zip / 디렉터리 작성기)은 [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace)를 통해 어댑터 간에 공유되므로, 어떤 어댑터가 생성했든 아티팩트 구조는 동일합니다. [크로스 프레임워크 지원](/docs/devtools/cross-framework)을 참고하세요.