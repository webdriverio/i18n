---
id: dashboard
title: 대시보드
description: "DevTools 대시보드에서 테스트 실행을 실시간으로 확인하고, 개별 테스트나 스위트를 다시 실행하며, 대시보드 창과 백엔드를 구성합니다."
---

라이브 모드는 DevTools UI를 외부 브라우저 창에서 열고 테스트 실행을 실시간으로 스트리밍합니다. 라이브 모드는 [Trace Mode](/docs/devtools/wdio/trace-mode)의 대화형 버전입니다. Trace Mode는 UI 없이 이식 가능한 오프라인 아티팩트를 기록합니다. 라이브 모드는 기본적으로 활성화되어 있으므로(`mode: 'live'`), WebdriverIO 테스트를 실행하기만 하면 대시보드가 열립니다.

테스트를 실행하면 DevTools UI가 외부 브라우저 창에서 자동으로 열리고, 테스트가 즉시 실행되며 실시간으로 시각화됩니다. 첫 실행이 끝나면 재생 버튼으로 개별 테스트나 스위트를 다시 실행할 수 있고, 정지 버튼으로 실행 중인 테스트를 언제든지 종료할 수 있습니다.

## 대시보드에 표시되는 내용 {#what-the-dashboard-shows}

- **라이브 브라우저 미리보기** — 명령이 실행되는 동안 테스트 대상 브라우저를 확인합니다.
- **테스트 진행 상황** — 스위트와 테스트가 실행되는 대로 업데이트됩니다.
- **명령 실행** — 각 동작이 발생하는 즉시 스트리밍됩니다. wait는 시작되자마자 하나의 행으로 표시되며, 그 조건이 발행하는 명령이 그 아래에 중첩됩니다. [Waits](/docs/devtools/wdio/trace-mode#waits)를 참조하세요. WebdriverIO에서는 페이지 로드나 클릭(`url`, `navigateTo`, `click`, `elementClick`)도 시작되자마자 표시되므로, 첫 페이지가 느리게 로드되어도 목록이 비어 있지 않습니다. 아직 실행 중인 행에는 종료될 때까지 소요 시간 대신 "running"이 표시됩니다.
- **워크벤치 탭** — Actions와 Metadata, 그리고 Source, Log, Console, Network, Errors(각각 개수 배지 표시)가 있으며, [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) 이후에는 Compare 탭도 표시됩니다.

## 라이브 모드 기능 {#live-mode-features}

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** — 테스트 재실행이 가능한 실시간 브라우저 미리보기
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — 실패한 테스트의 스냅샷을 저장하고, 다시 실행한 뒤, 두 실행 결과를 나란히 비교
- **[Console Logs](/docs/devtools/wdio/console-logs)** — 브라우저 콘솔 출력을 캡처하고 검사
- **[Network Logs](/docs/devtools/wdio/network-logs)** — API 호출과 네트워크 활동을 모니터링
- **[Metadata](/docs/devtools/wdio/metadata)** — 브라우저 세션별 세션 capabilities, 환경, 타이밍 정보
- **[TestLens](/docs/devtools/wdio/testlens)** — 지능형 코드 탐색으로 소스 코드로 이동
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** — Mocha, Jasmine, Cucumber 지원
- **[Session Screencast](/docs/devtools/wdio/screencast)** — 브라우저 세션의 자동 동영상 녹화

## 비밀번호 마스킹 {#password-masking}

실행 결과로 재생되는 페이지에는 라이브 모드와 트레이스 모드 모두에서, 네 가지 어댑터 전부에서 비밀번호 필드에 입력된 내용이 표시되지 않습니다. 수집기는 모든 `<input type="password">`의 값을 브라우저 밖으로 내보내기 전에 길이를 숨기는 고정 플레이스홀더인 `••••`로 대체합니다. 이는 DOM 앵커, 필드 상태 레코드, 그리고 모든 `value` 속성 변경(mutation)에 키 입력 하나하나마다 적용됩니다. 비밀번호 표시 토글로 인해 텍스트 입력으로 바뀐 필드도 계속 마스킹됩니다. 빈 필드는 빈 상태로 유지되며, 다른 모든 필드(text, email, search, textarea, 편집 가능 영역)는 입력된 그대로 기록됩니다.

같은 스위치가 입력된 비밀번호를 따로 나열하지 않아도 행, 네트워크, 콘솔, 트레이스에서 가립니다. [비밀 값 가리기](#secret-redaction)를 참조하세요. 비밀번호를 입력한 행은 `setValue("#password", "••••")`로 표시됩니다.

`maskSelectors`는 재생되는 페이지에서 더 많은 부분을 마스킹합니다. CSS 선택자와 일치하는 모든 요소와 그 내부의 모든 요소에 대해, 비밀번호 여부와 관계없이(계좌 번호, 주소 등) 텍스트, 값, 그리고 `aria-label`, `title`, `alt`, `placeholder` 속성을 마스킹합니다. A11y 탭에서는 이러한 요소의 이름이 `••••`로 표시되고, 상위 요소의 이름에서도 마스킹된 텍스트가 있던 자리는 `••••`로 표시되며, A11y 탭과 요소 목록 모두 해당 텍스트로 이들을 찾지 않습니다. `maskInputs: false`는 비밀번호 마스킹과 자동 가리기를 끕니다. 단, `maskSelectors`에 지정한 선택자와 `secrets`에 나열한 값은 여전히 적용됩니다.

| Option | Values | Default | Description |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | 재생되는 페이지에서 비밀번호 필드를 마스킹하고, 어댑터가 전송하고 기록하는 내용에서 해당 필드에 입력된 값과 자격 증명 헤더 및 쿠키 값을 가립니다. `false`이면 입력된 그대로 기록합니다(비밀번호의 실시간 값은 여전히 DOM 앵커에 포함되지 않습니다). |
| `maskSelectors` | `string[]` | `[]` | 재생되는 페이지에서 일치하는 요소의 텍스트와 값도 마스킹할 CSS 선택자입니다. |

Python 어댑터는 `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, `devtools_mask_inputs` / `devtools_mask_selectors` ini 키, 또는 `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`로 동일한 옵션을 받습니다.

페이지 마스킹에서 **다루지 않는 항목**: `maskSelectors` 항목으로 지정하지 않은 한 페이지가 자체적으로 표시하는 텍스트(선택자 아래에서도 `value`, `aria-label`, `title`, `alt`, `placeholder` 외의 속성, 예를 들어 `data-*`나 `href`는 작성된 그대로 재생됩니다), 페이지가 `type="password"`로 생성한 뒤 수집기가 읽기 전에 텍스트 필드로 바꾼 필드, 드라이버가 생성된 후 Selenium의 `configure()`로 변경된 정책(다음 세션부터 적용됨), 그리고 DOM이 없는 네이티브 앱입니다. 가리기에서 남는 항목은 아래에 나열되어 있습니다.

## 비밀 값 가리기 {#secret-redaction}

**비밀번호와 자격 증명은 기본적으로 가려집니다.** 테스트가 `<input type="password">`에 입력하기 전에(WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), 어댑터는 필드의 타입을 읽고, 비밀번호 필드인 경우 입력된 값을 실행의 가리기 집합에 추가합니다. 따라서 해당 값을 입력하는 행에는 이미 길이를 숨기는 고정 플레이스홀더인 `••••`가 표시됩니다. 이후로는 어댑터가 전송하거나 기록하는 모든 것에서 이 값이 대체됩니다. 여기에는 모든 행, 결과, 오류(Actions 목록, 재전송된 후의 단계 제목, Log 및 Errors 섹션), `transcript.md`와 트레이스의 액션 이벤트, 콘솔 줄과 캡처된 stdout, 네트워크 URL, 헤더, 본문, DOM 앵커와 모든 변경, 요소 및 접근성 캡처, 테스트 소스, 스위트 트리, 실행 메타데이터가 포함됩니다. 입력 여부와 관계없이 `Authorization`, `Proxy-Authorization`, `Cookie`, `Set-Cookie`의 값은 모든 네트워크 행의 `headers`, `requestHeaders`, `responseHeaders`에서, 따라서 트레이스의 HAR에서도 헤더 이름은 유지한 채 대체됩니다. 탐색 행의 `cookies`(`document.cookie`)에 있는 각 쿠키의 값도 이름은 유지한 채 대체되며, 명령이 반환하는 모든 쿠키 객체의 `value`(`getCookies`)도 마찬가지입니다. 이 모든 동작은 `maskInputs`를 따릅니다. `maskInputs: false`로 설정하면 페이지 마스킹과 함께 꺼집니다.

필드 타입 읽기는 값이 4자 이상이고 아직 알려지지 않은 입력 명령마다 키가 전송되기 전에 드라이버 왕복 한 번으로 수행됩니다. WebdriverIO는 `setValue` / `addValue`가 발행하는 `elementSendKeys`의 `beforeCommand`에서 (요소의 `type` 속성을 읽는) 읽기를 시작하되 해당 훅을 붙잡아 두지 않으며, 행이 기록되기 직전에만 그 결과를 기다립니다. Selenium은 `sendKeys`가 드라이버에 도달하기 전에 요소의 `getProperty('type')`을 await합니다. Nightwatch는 입력 명령 앞에 `perform`을 큐에 추가하여 원시 WebDriver 전송을 통해 스크립트 하나를 실행하고, WebDriver의 find와 같은 방식으로 선택자를 해석합니다. 즉, 호출의 `using` 인수 또는 정의의 `locateStrategy`, 그렇지 않으면 클라이언트의 전략(테스트가 마지막으로 호출한 `useXpath()` / `useCss()`, 그다음 `use_xpath` 설정)에 따라 첫 번째 일치 항목을 사용하며, CSS 또는 XPath만 지원합니다. Python은 `sendKeysToElement`가 실행되기 전에 `getElementProperty`를 읽습니다. 각 읽기는 최대 2초로 제한됩니다. JavaScript 어댑터가 읽기가 진행 중일 때 전송하는 프레임은 진행 중인 모든 읽기가 완료될 때까지 보류되므로, 비밀번호가 파악되기 전에 어떤 프레임도 비밀번호를 담을 수 없습니다. 읽기 하나는 프레임을 최대 2초 동안 보류하며, 겹치는 읽기는 마지막 읽기가 완료될 때까지 보류합니다. 보류된 프레임이 1000개를 넘으면 이후 프레임은 보류되지 않고 삭제됩니다. 보류는 세 JavaScript 어댑터가 공유하는 캡처 계층에 있으며, 읽기가 입력과 나란히 실행되는 경우(WebdriverIO)에 중요합니다. Selenium은 `sendKeys`가 드라이버에 도달하기 전에 읽기를 await합니다. Python에는 보류가 없습니다. Python의 읽기는 패치되지 않은 `execute`를 통해 `sendKeysToElement` 이전에 동기적으로 실행되며, 캡처러는 프레임을 보류하지 않습니다. 실패하거나 시간 초과된 읽기, 또는 어댑터가 읽기 위해 찾을 수 없는 필드(Nightwatch에서는 CSS나 XPath 이외의 전략으로 찾은 필드 또는 선택자가 없는 필드)는 비밀번호 필드로 간주됩니다. 비밀번호가 아닌 값을 가리는 편이 더 안전한 오류이므로 입력된 값이 가려지며, 실행은 값을 언급하지 않는 경고를 한 번 기록합니다. Nightwatch의 `setPassword`는 읽기 없이 비밀번호로 간주됩니다. Python에서 읽기가 시간 초과된 세션은 중단된 읽기가 여전히 세션에 남아 있으므로 더 이상 읽지 않으며, 이후에 입력하는 내용도 같은 방식으로 가려집니다. 타입이 전혀 없다고 응답하는 필드(폼 컨트롤이 아닌 요소)는 비밀번호 필드가 아닙니다. 단, WebdriverIO Appium 모바일 웹 세션은 예외로, 직접 읽기로는 그 응답을 실패한 응답과 구분할 수 없으므로 가립니다. 네이티브 앱 세션은 모든 어댑터에서 이 과정을 건너뜁니다. Appium 모바일 웹 세션에서 WebdriverIO는 다른 훅 내 프로브와 마찬가지로 `browser`를 거치지 않고 드라이버에서 직접 읽습니다.

**`secrets`는 그 밖의 모든 값을 다룹니다**: API 토큰, 사용자 이름, 세션 ID, 비밀번호 필드가 아닌 필드에 입력된 텍스트 등입니다.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

문자열은 값 그 자체입니다. `{ env: 'NAME' }`은 어댑터가 시작될 때 해당 환경 변수에서 값을 읽으므로, 커밋된 설정에는 값 대신 변수 이름만 담깁니다. 나열된 값은 입력된 시점부터가 아니라 실행 시작부터 가려집니다. Selenium의 `DevTools.configure()`는 `maskInputs: false`로 설정하지 않는 한 `secrets`를 다시 읽고 이미 파악된 비밀번호를 유지합니다.

두 종류 모두 같은 방식으로 일치 여부를 판단합니다. 더 긴 문자열 안에 있는 값도 대체되며, JSON 이스케이프, URL 인코딩, 폼 인코딩, XML 이스케이프 형태도 대체됩니다(로그인 POST 본문의 `SuperSecretPassword!`는 `SuperSecretPassword%21`이 되고, 네이티브 앱 페이지 소스의 `token&1234`는 `token&amp;1234`가 됩니다). 한 항목에 한 문자씩 나뉜 W3C Send Keys 페이로드(철자된 텍스트로 가려지므로 배열은 플레이스홀더의 네 항목을 갖게 됩니다)와, 부분 사이에 Shift 같은 특수 키를 누르며 입력한 값(`sendKeys('Super', Key.SHIFT, 'Secret')`)도 대체되며, 이 경우 해당 행 전체가 대체됩니다. 값의 접두사는 절대 대체되지 않습니다. 입력된 비밀번호의 키 입력은 해당 필드 안에 있고, 그 필드의 값은 페이지 수집기가 이미 키 입력마다 마스킹하므로, `type="password"` 같은 속성, `id`, 사용자 이름, 또는 같은 문자로 시작하는 URL은 유지됩니다. 앞뒤 공백을 제거한 후 4자 미만인 값은 대체하면 트레이스 전반의 관련 없는 텍스트가 바뀌므로 절대 가려지지 않습니다. 나열된 짧은 값은 건너뛰며, 설정되지 않은 변수도 마찬가지입니다. 이때 건너뛴 항목의 개수를 알려 주는 경고가 한 번 표시되며, 값이나 변수 이름은 절대 표시되지 않습니다. 가리기는 어댑터에서 전송되거나 기록되는 사본에 대해 실행되므로, 테스트와 드라이버는 여전히 실제 값을 보게 됩니다. 라이브 대시보드, 트레이스 zip 또는 `ndjson-directory`, 그리고 Python 어댑터의 아카이브(어댑터가 전송한 내용으로 백엔드가 생성)가 모두 적용 대상입니다. 이후 테스트가 비밀번호를 입력하기 전에 기록된 스펙별 또는 테스트별 아카이브는 모든 조각이 전체 스펙 소스를 담고 있으므로, 실행의 트레이스가 마무리될 때 해당 값 없이 다시 기록됩니다. 가릴 내용이 없는 프레임은 복사되지 않습니다. 순회는 변경하는 값으로 가는 경로에 있는 컨테이너만 할당합니다.

| Option | Values | Default | Description |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs`가 가리는 항목에 더해, 대시보드와 트레이스가 받는 모든 것에서 `••••`로 대체되는 값입니다. |

Python 어댑터는 `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` 및 `--devtools-secret-env NAME`(둘 다 반복 가능), `devtools_secret_envs` ini 키(한 줄에 하나씩 변수 이름), 또는 `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`을 받습니다. `--devtools-secret` 값은 대시보드가 보관하는 Run-all 및 재실행 명령에서 제외되므로, 대시보드에서 생성된 재실행은 해당 값을 가리지 않습니다. 재실행이 중요하다면 재실행이 환경을 통해 상속받는 `--devtools-secret-env`를 사용하세요. JavaScript 어댑터는 Run-all 및 재실행 명령을 실행 메타데이터에 담아 보내며, 이 메타데이터는 모든 프레임과 마찬가지로 가려지므로, 명령줄에 있는 비밀 값은 Run-all과 Rerun에 `••••`로 전달됩니다. 대신 환경 변수를 통해 전달하세요.

**다루지 않는 항목:**

- **픽셀.** 스크린샷, 스크린캐스트, 필름스트립, 동영상은 브라우저가 그린 그대로를 보여 줍니다.
- **비밀번호가 입력되기 전에 라이브 실행이 전송한 내용.** 대시보드는 이미 해당 프레임을 보유하고 있습니다: 스펙 소스(테스트의 첫 명령이 실행될 때 전송되므로 리터럴로 작성된 비밀번호는 라이브 Source 탭에 표시됩니다), 재전송되기 전까지 테스트 코드를 담고 있거나 단계 제목에 해당 값을 포함한 스위트 트리, 그리고 로그인 페이지 자체의 텍스트입니다. 트레이스는 마지막에 기록되므로 이러한 내용을 담지 않습니다.
- **대상 요소 없는 원시 키보드 입력**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()`, Python `ActionChains`는 읽을 필드를 지정하지 않습니다. 해당 값을 `secrets`에 나열하세요.
- **비밀번호 필드가 아닌 필드에 입력된 값**, 테스트가 입력하기 전에 페이지가 텍스트 필드로 바꾼 비밀번호 필드, 그리고 Nightwatch에서 선택자가 다른 요소와 먼저 일치하는 필드. 해당 값을 `secrets`에 나열하세요. 키 입력 접두사로는 어떤 값도 대체되지 않으므로, 페이지가 마스킹하지 않는 필드에 입력된 부분 값은 해당 필드의 값 변경에 남습니다.
- **테스트 소스에 조각으로 나뉘어 작성된 비밀번호**, 예를 들어 `sendKeys('Super', Key.SHIFT, 'Secret')`: 입력된 행은 가려지지만 소스에는 각 리터럴이 그대로 남으며, 어느 하나도 값 자체가 아닙니다. 해당 값을 `secrets`에 나열하고 그 변수에서 입력하거나, 환경에서 읽으세요.
- **네이티브 앱에서 입력된 비밀번호**: 읽을 필드 타입이 없습니다.
- **이후 테스트가 비밀번호를 입력하기 전에 만들어진 Allure 첨부 파일.** 테스트의 트레이스, 스크린샷, 동영상은 해당 테스트가 끝날 때 첨부됩니다. 디스크의 아카이브는 실행이 끝날 때 다시 기록되지만, Allure 결과에 있는 사본은 그렇지 않습니다. 처음부터 가려지도록 하려면 해당 값을 `secrets`에 나열하세요.
- **바이너리 및 base64 데이터**: 이미지, 폰트, 256자 이상의 base64 본문, 그리고 길이와 관계없이 `screenshot` 키 아래의 문자열이나 `mimeType` 옆의 `data` 키 아래 문자열(저장된 스타일시트)은 비밀 값과 정확히 일치하지 않는 한 그대로 둡니다. 짧은 비밀 값은 base64에 우연히 나타날 수 있으며, 이를 다시 쓰면 파일이 손상되기 때문입니다.
- 위에 언급한 것 이외의 **다른 인코딩**, 예를 들어 네 가지 자격 증명 헤더 이외의 헤더 안에 있는 base64나 HTML 엔티티.
- 캡처된 데이터의 **객체 키**(JSON 본문의 키)와 파일 이름은 데이터의 형태를 유지하기 위해 그대로 둡니다.
- **터미널.** 테스트 러너 자체가 출력하는 내용은 어댑터가 아닌 러너의 출력입니다.

## 대시보드 창 구성 {#configuring-the-dashboard-window}

`port`, `hostname`, `devtoolsCapabilities` 옵션은 DevTools UI 서버와 UI가 열리는 창을 제어합니다. 자세한 내용은 [Configuration Reference](/docs/devtools/reference)를 참조하세요. WebdriverIO에서는 런처가 먼저 서버를 시작하고 첫 번째 테스트와 함께 창을 열기 때문에, 테스트가 창의 브라우저가 시작되기를 기다리지 않습니다. 창이 연결되기 전에 테스트가 전송한 내용은 연결된 후에 표시됩니다.

## 백엔드 단독 실행 {#running-the-backend-on-its-own}

어댑터는 대시보드 서버를 프로세스 내에서 시작하므로 보통은 직접 다룰 일이 없습니다. 서버는 독립 실행형 바이너리로도 제공되며, 대시보드가 단일 실행보다 오래 유지되어야 하거나 Python 어댑터처럼 테스트가 JavaScript가 아닌 경우에 사용합니다([Selenium](/docs/devtools/selenium) 페이지 참조).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

`--port 8080`과 `--port=8080` 형식 모두 사용할 수 있습니다. `--port`는 보장이 아닌 *선호 값*입니다. 해당 포트가 사용 중이면 서버는 실패하지 않고 빈 포트를 대신 바인딩합니다. 서버는 실제로 바인딩한 포트를 출력하므로, 요청한 포트가 아니라 이 줄을 확인해야 합니다:

```
devtools-backend listening at http://localhost:3000
```

Python 어댑터는 `DEVTOOLS_PORT`가 설정되어 있으면 두 번째 서버를 시작하지 않고 이미 수신 대기 중인 서버에 연결합니다. JavaScript 어댑터는 백엔드를 프로세스 내에서 시작하므로, 포트를 지정하려면 `port` 옵션을 사용하세요.

두 번째 바이너리인 `show-trace`는 트레이스 아카이브를 오프라인 플레이어에서 엽니다. 같은 플레이어는 [trace.webdriver.io](https://trace.webdriver.io)에서 웹 페이지로도 실행됩니다. [Trace Player](/docs/devtools/trace-player)를 참조하세요.