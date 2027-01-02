---
id: faq
title: 자주 묻는 질문
description: "브라우저 및 모바일 자동화를 위한 WebdriverIO MCP 서버의 설치, 사용 및 문제 해결에 관한 일반적인 질문에 대한 답변을 찾아보세요."
---

WebdriverIO MCP에 대해 자주 묻는 질문입니다.

## 일반 {#general}

### MCP란 무엇인가요? {#what-is-mcp}

MCP(Model Context Protocol)는 Claude와 같은 AI 어시스턴트가 외부 도구 및 서비스와 상호작용할 수 있도록 하는 개방형 프로토콜입니다. WebdriverIO MCP는 이 프로토콜을 구현하여 Claude Desktop과 Claude Code에 브라우저 및 모바일 자동화 기능을 제공합니다.

### WebdriverIO MCP로 무엇을 자동화할 수 있나요? {#what-can-i-automate-with-webdriverio-mcp}

다음을 자동화할 수 있습니다:
-   **데스크톱 브라우저** (Chrome, Firefox, Edge, Safari) - 탐색, 클릭, 입력, 스크린샷
-   **iOS 앱** - 시뮬레이터 또는 실제 기기에서
-   **Android 앱** - 에뮬레이터 또는 실제 기기에서
-   **하이브리드 앱** - 네이티브와 웹 컨텍스트 간 전환
-   **클라우드 기기** - BrowserStack, Sauce Labs, TestMu, TestingBot 및 Digital.ai 디바이스 클라우드를 통해

### 코드를 작성해야 하나요? {#do-i-need-to-write-code}

아니요! 그것이 MCP의 주요 장점입니다. 원하는 작업을 자연어로 설명하면 Claude가 적절한 도구를 사용하여 작업을 수행합니다.

**프롬프트 예시:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## 설치 및 설정 {#installation--setup}

### WebdriverIO MCP는 어떻게 설치하나요? {#how-do-i-install-webdriverio-mcp}

별도로 설치할 필요가 없습니다. 하네스에서 구성하면 MCP 서버가 npx를 통해 자동으로 실행됩니다. 설정에 다음을 추가하세요:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

### Claude Desktop 설정 파일은 어디에 있나요? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### 브라우저 자동화에 Appium이 필요한가요? {#do-i-need-appium-for-browser-automation}

아니요. 브라우저 자동화에는 대상 브라우저만 설치되어 있으면 됩니다. WebdriverIO가 드라이버 관리를 자동으로 처리합니다.

### 모바일 자동화에 Appium이 필요한가요? {#do-i-need-appium-for-mobile-automation}

네. 모바일 자동화에는 다음이 필요합니다:
1. 실행 중인 Appium 서버 (`npm install -g appium && appium`)
2. 설치된 플랫폼 드라이버 (iOS용 `appium driver install xcuitest`, Android용 `appium driver install uiautomator2`)
3. 적절한 개발 도구 (iOS용 Xcode, Android용 Android SDK)

## 브라우저 자동화 {#browser-automation}

### 어떤 브라우저가 지원되나요? {#which-browsers-are-supported}

Chrome, Firefox, Edge, Safari가 모두 지원됩니다. `start_session`에서 `browser` 매개변수를 사용하세요:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### 브라우저를 헤드리스 모드로 실행할 수 있나요? {#can-i-run-the-browser-in-headless-mode}

네. 헤드리스가 기본값입니다(`headless: true`). 브라우저를 직접 보고 싶다면 Claude에게 헤드 모드로 실행하도록 요청하세요:

"Start Chrome in headed mode (not headless)"

### 브라우저 창 크기를 설정할 수 있나요? {#can-i-set-the-browser-window-size}

네. 브라우저를 시작할 때 크기를 지정할 수 있습니다:

"Start Chrome with a window size of 1920x1080"

지원되는 크기: 너비 400–3840 픽셀, 높이 400–2160 픽셀. 기본값은 1280×800입니다.

### 브라우저 시작과 탐색을 한 번에 할 수 있나요? {#can-i-start-the-browser-and-navigate-in-one-step}

네! `navigationUrl` 매개변수를 사용하세요:

"Start Chrome and navigate to https://webdriver.io"

이 방법은 브라우저를 시작한 후 별도로 탐색하는 것보다 효율적입니다.

### 스크린샷은 어떻게 찍나요? {#how-do-i-take-screenshots}

간단히 요청하세요:

"Take a screenshot of the current page"

스크린샷은 자동으로 최적화됩니다:
- 최대 2000px 크기로 조정
- 최대 1MB 파일 크기로 압축
- 형식: PNG 또는 JPEG (최적의 품질을 위해 자동 선택)

### iframe과 상호작용할 수 있나요? {#can-i-interact-with-iframes}

네. `switch_frame` 도구를 사용하여 CSS 또는 XPath 선택자로 iframe에 전환할 수 있습니다. 이후의 도구들은 다시 전환하기 전까지 전환된 프레임 안에서 동작합니다. 최상위 프레임으로 돌아가려면 선택자를 생략하세요. iframe은 메인 페이지와 동일한 출처(origin)여야 합니다.

### 사용자 정의 JavaScript를 실행할 수 있나요? {#can-i-execute-custom-javascript}

네! `execute_script` 도구를 사용하세요:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### 기존 Chrome 세션에 연결할 수 있나요? {#can-i-attach-to-an-existing-chrome-session}

네. 먼저 `launch_chrome`을 사용하고(원격 디버깅이 활성화된 Chrome 실행), 그런 다음 `attach: true`와 함께 `start_session`을 사용하세요.

"Launch Chrome with remote debugging, then attach to it"

### 여러 탭으로 작업할 수 있나요? {#can-i-work-with-multiple-tabs}

네. `get_tabs`로 열린 탭 목록을 가져오고 `switch_tab`으로 특정 탭에 포커스를 맞추세요:

"Get all open tabs"
"Switch to the tab at index 1"

## 모바일 자동화 {#mobile-automation}

### iOS 또는 Android 세션은 어떻게 시작하나요? {#how-do-i-start-an-ios-or-android-session}

적절한 플랫폼과 함께 `start_session`을 사용하세요:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

이미 설치된 앱의 경우:

"Start the app with noReset enabled on the iPhone 15 simulator"

### 실제 기기에서 테스트할 수 있나요? {#can-i-test-on-real-devices}

네! 실제 기기의 경우 기기 UDID가 필요합니다:

-   **iOS:** 기기를 연결하고 Finder를 열어 기기를 클릭한 후, 일련번호를 클릭하면 UDID가 표시됩니다
-   **Android:** 터미널에서 `adb devices`를 실행하세요

그런 다음 요청하세요:

"Start my iOS app on the real device with UDID abc123..."

### 권한 대화상자는 어떻게 처리하나요? {#how-do-i-handle-permission-dialogs}

기본적으로 권한은 자동으로 허용됩니다(`autoGrantPermissions: true`). 권한 흐름을 테스트해야 하는 경우 이를 비활성화할 수 있습니다:

"Start my app without automatically granting permissions"

### 어떤 제스처가 지원되나요? {#what-gestures-are-supported}

-   **탭:** 요소 또는 좌표를 탭 (`tap_element`)
-   **스와이프:** 위, 아래, 왼쪽 또는 오른쪽으로 스와이프 (`swipe`)
-   **드래그 앤 드롭:** 한 요소에서 다른 요소 또는 좌표로 드래그 (`drag_and_drop`)

`long_press`는 도구가 아닙니다. `execute_script`를 통해 Appium `mobile:` 길게 누르기 명령을 실행하세요.

### 모바일 앱에서 스크롤은 어떻게 하나요? {#how-do-i-scroll-in-mobile-apps}

스와이프 제스처를 사용하세요:

"Swipe up to scroll down"
"Swipe down to scroll up"

### 기기를 회전할 수 있나요? {#can-i-rotate-the-device}

네:

"Rotate the device to landscape"
"Rotate the device to portrait"

### 하이브리드 앱은 어떻게 처리하나요? {#how-do-i-handle-hybrid-apps}

웹뷰가 있는 앱의 경우 컨텍스트를 전환할 수 있습니다:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Appium 모바일 명령을 실행할 수 있나요? {#can-i-execute-appium-mobile-commands}

네! `execute_script` 도구를 사용하세요:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Android에서 BACK 누르기
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## 요소 선택 {#element-selection}

### AI 어시스턴트는 어떤 요소와 상호작용할지 어떻게 아나요? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

`wdio://session/current/elements` 리소스를 사용하거나, 모바일 및 Electron에서는 `get_elements` 도구를 사용하여 페이지/화면의 상호작용 가능한 요소를 식별합니다. 각 요소에는 바로 사용할 수 있는 선택자가 함께 제공됩니다. 브라우저에서는 `snapshot`이 ref가 포함된 접근성 트리로 동일한 뷰를 제공합니다.

### 페이지에 요소가 너무 많으면 어떻게 하나요? {#what-if-there-are-too-many-elements-on-the-page}

페이지네이션을 사용하여 큰 요소 목록을 관리하세요:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

응답에는 요소 탐색에 도움이 되는 `total`, `showing`, `hasMore`가 포함됩니다.

### Claude가 잘못된 요소를 클릭하면 어떻게 하나요? {#what-if-claude-clicks-the-wrong-element}

더 구체적으로 지정할 수 있습니다:

-   정확한 텍스트 제공: "Click the button that says 'Submit Order'"
-   선택자 제공: "Click the element with selector #submit-btn"
-   접근성 ID 제공: "Click the element with accessibility ID loginButton"

### 모바일에 가장 좋은 선택자 전략은 무엇인가요? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (최선) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (최후의 수단) - 느리지만 어디서나 작동

### 접근성 트리란 무엇이며 언제 사용해야 하나요? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

접근성 트리는 페이지 요소에 대한 의미론적 정보(역할, 이름, 상태)를 제공합니다. 브라우저에서는 `snapshot`이 ref와 함께 이를 반환합니다. 다음과 같은 경우에 사용하세요:
- 텍스트 또는 접근성 역할(button, link, textbox 등)로 요소를 찾아야 할 때
- 요소에 대한 상세한 의미론적 정보가 필요할 때

`get_accessibility_tree`는 Electron 세션에서만 제공됩니다. 해당 환경에서 역할별로 필터링하는 데 사용하세요:

"Get accessibility tree filtered to button and link roles"

## 세션 관리 {#session-management}

### 여러 세션을 동시에 사용할 수 있나요? {#can-i-have-multiple-sessions-at-once}

네. 각 세션에 `name`을 지정하고, 기본 세션이 계속 실행되도록 추가 세션은 `onExisting: "keep"`으로 시작하세요. 모든 도구에서 `session: "<name>"`으로 세션을 지정할 수 있습니다. 이름이 지정된 세션을 대상으로 하거나 둘 이상의 세션이 활성 상태일 때, 해당 세션의 결과는 `[session: <name> (<id8>)]`로 시작합니다.

"Start a Firefox session named admin and keep the Chrome session running"

### 세션을 닫으면 어떻게 되나요? {#what-happens-when-i-close-a-session}

세션 유형과 설정에 따라 다릅니다:

-   **브라우저:** 브라우저가 완전히 닫힙니다
-   **`noReset: false`인 모바일:** 앱이 종료됩니다
-   **`noReset: true`이거나 `appPath`가 없는 모바일:** 앱이 열린 상태로 유지됩니다(세션이 자동으로 분리됨)

### 세션 간에 앱 상태를 유지할 수 있나요? {#can-i-preserve-app-state-between-sessions}

네! `noReset` 옵션을 사용하세요:

"Start my app with noReset enabled"

이렇게 하면 로그인 상태, 환경설정 및 기타 앱 데이터가 유지됩니다.

### close와 detach의 차이점은 무엇인가요? {#whats-the-difference-between-close-and-detach}

-   **Close:** 브라우저/앱을 완전히 종료합니다
-   **Detach:** 자동화 연결을 끊지만 브라우저/앱은 계속 실행됩니다

Detach는 자동화 후 상태를 수동으로 검사하고 싶을 때 유용합니다.

### 디버깅 중에 세션이 계속 타임아웃됩니다 {#my-session-keeps-timing-out-during-debugging}

명령 타임아웃을 늘리세요:

"Start my app with newCommandTimeout of 300 seconds"

기본값은 300초입니다. 매우 긴 디버깅 세션의 경우 600초를 시도해 보세요.

## 문제 해결 {#troubleshooting}

### "Session not found" 오류 {#session-not-found-error}

활성 세션이 없다는 의미입니다. 먼저 브라우저 또는 앱 세션을 시작하세요:

"Start Chrome and navigate to google.com"

### "Element not found" 오류 {#element-not-found-error}

요소가 보이지 않거나 다른 선택자를 가지고 있을 수 있습니다. 다음을 시도해 보세요:

1. 먼저 Claude에게 보이는 모든 요소를 가져오도록 요청
2. 더 구체적인 선택자 제공
3. 페이지/앱이 완전히 로드될 때까지 대기
4. 화면 밖 요소 찾기: 모바일 또는 Electron에서는 `inViewportOnly: false`와 함께 `get_elements`를 사용하세요. 브라우저에서는 `viewport: true`를 전달하지 않는 한 `snapshot`이 뷰포트로 제한되지 않습니다.

### 브라우저가 시작되지 않습니다 {#browser-wont-start}

1. 대상 브라우저가 설치되어 있는지 확인하세요
2. 다른 프로세스가 디버깅 포트(9222)를 사용하고 있는지 확인하세요
3. 헤드리스 모드를 시도해 보세요

### Appium 연결 실패 {#appium-connection-failed}

모바일 자동화를 시작할 때 가장 흔한 문제입니다.

1. **Appium이 실행 중인지 확인**: `curl http://localhost:4723/status`
2. 필요한 경우 Appium 시작: `appium`
3. Appium 연결 설정이 서버와 일치하는지 확인 (`start_session`에서 `appiumConfig` 사용)
4. 드라이버가 설치되어 있는지 확인: `appium driver list --installed`

:::tip
MCP 서버는 모바일 세션을 시작하기 전에 Appium이 실행 중이어야 합니다. 먼저 Appium을 시작하세요:
```sh
appium
```
향후 버전에는 자동 Appium 서비스 관리 기능이 포함될 수 있습니다.
:::

### iOS 시뮬레이터가 시작되지 않습니다 {#ios-simulator-wont-start}

1. Xcode가 설치되어 있는지 확인: `xcode-select --install`
2. 사용 가능한 시뮬레이터 목록 확인: `xcrun simctl list devices`
3. Console.app에서 특정 시뮬레이터 오류 확인

### Android 에뮬레이터가 시작되지 않습니다 {#android-emulator-wont-start}

1. `ANDROID_HOME` 설정: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. 에뮬레이터 확인: `emulator -list-avds`
3. 에뮬레이터 수동 시작: `emulator -avd <avd-name>`
4. 기기 연결 확인: `adb devices`

### 스크린샷이 작동하지 않습니다 {#screenshots-arent-working}

1. 모바일의 경우 세션이 활성 상태인지 확인하세요
2. 브라우저의 경우 다른 페이지를 시도해 보세요(일부 페이지는 스크린샷을 차단함)
3. Claude Desktop 로그에서 오류를 확인하세요

스크린샷은 자동으로 최대 1MB로 압축되므로 큰 스크린샷도 작동하지만 품질이 낮아질 수 있습니다.

## 성능 {#performance}

### 모바일 자동화가 왜 느린가요? {#why-is-mobile-automation-slow}

모바일 자동화에는 다음이 포함됩니다:
1. Appium 서버와의 네트워크 통신
2. Appium과 기기/시뮬레이터 간의 통신
3. 기기 렌더링 및 응답

더 빠른 자동화를 위한 팁:
-   개발 시에는 실제 기기 대신 에뮬레이터/시뮬레이터 사용
-   XPath 대신 accessibility ID 사용
-   요소 감지에 `inViewportOnly: true` 활성화
-   토큰 사용량을 줄이기 위해 페이지네이션(`limit`) 사용

### 요소 감지 속도를 높이려면 어떻게 해야 하나요? {#how-can-i-speed-up-element-detection}

MCP 서버는 이미 XML 페이지 소스 파싱을 사용하여 요소 감지를 최적화합니다(기존 요소 쿼리의 600회 이상 대비 2회의 HTTP 호출). 추가 팁:

-   화면 밖 요소를 필터링하려면 `inViewportOnly: true` 설정
-   `includeContainers: false` 설정 (기본값)
-   큰 화면에서는 페이지네이션을 위해 `limit`과 `offset` 사용
-   모든 요소를 찾는 대신 구체적인 선택자 사용

### 스크린샷이 느리거나 실패합니다 {#screenshots-are-slow-or-failing}

스크린샷은 자동으로 최적화됩니다:
- 2000px보다 크면 크기 조정
- 1MB 미만으로 압축
- PNG가 너무 크면 JPEG로 변환

이 최적화는 처리 시간을 줄이고 Claude가 이미지를 처리할 수 있도록 보장합니다.

## 제한 사항 {#limitations}

### 현재 제한 사항은 무엇인가요? {#what-are-the-current-limitations}

-   **세션 이름:** 이름이 지정된 세션은 서버 프로세스가 실행되는 동안에만 존재합니다
-   **iframe 지원:** 동일 출처 iframe은 `switch_frame`을 통해 지원되지만, 교차 출처 iframe은 브라우저 보안 제한으로 인해 접근할 수 없습니다
-   **파일 업로드:** 도구를 통해 직접 지원되지 않습니다
-   **오디오/비디오:** 미디어 재생과 상호작용할 수 없습니다
-   **브라우저 확장 프로그램:** 지원되지 않습니다

### 프로덕션 테스트에 사용할 수 있나요? {#can-i-use-this-for-production-testing}

WebdriverIO MCP는 대화형 AI 지원 자동화를 위해 설계되었습니다. 프로덕션 CI/CD 테스트에는 완전한 프로그래밍 방식 제어가 가능한 WebdriverIO의 기존 테스트 러너 사용을 고려하세요.

## 보안 {#security}

### 내 데이터는 안전한가요? {#is-my-data-secure}

MCP 서버는 사용자의 컴퓨터에서 로컬로 실행됩니다. 모든 자동화는 로컬 브라우저/Appium 연결을 통해 이루어집니다. 사용자가 명시적으로 탐색하는 곳 외에는 외부 서버로 데이터가 전송되지 않습니다.

HTTP 전송 모드(`--http`)를 사용할 때 서버는 기본적으로 `localhost`로부터의 연결만 허용합니다. 접근을 제어하려면 `--allowedHosts`와 `--allowedOrigins`를 사용하세요. 자세한 내용은 [Transport](./transport)를 참조하세요.

### Claude가 내 비밀번호에 접근할 수 있나요? {#can-claude-access-my-passwords}

Claude는 페이지 콘텐츠를 보고 요소와 상호작용할 수 있지만:
-   `<input type="password">` 필드의 비밀번호는 마스킹됩니다
-   민감한 자격 증명의 자동화는 피해야 합니다
-   자동화에는 테스트 계정을 사용하세요

## 기여하기 {#contributing}

### 어떻게 기여할 수 있나요? {#how-can-i-contribute}

[GitHub 저장소](https://github.com/webdriverio/mcp)를 방문하여:
-   버그 신고
-   기능 요청
-   풀 리퀘스트 제출

### 어디에서 도움을 받을 수 있나요? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [WebdriverIO 문서](https://webdriver.io/)