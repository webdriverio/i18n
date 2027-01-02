---
id: mcp
title: MCP (Model Context Protocol)
description: "WebdriverIO MCP 서버를 통해 AI 어시스턴트가 브라우저와 모바일 앱을 자동화할 수 있도록 합니다. 설치 방법, Claude에서의 사용법, 사용 가능한 도구를 다룹니다."
---

## 무엇을 할 수 있나요? {#what-can-it-do}

WebdriverIO MCP는 AI 어시스턴트가 웹 브라우저 및 모바일 애플리케이션을 자동화하고 상호작용할 수 있도록 해주는 **Model Context Protocol (MCP) 서버**입니다.

### 왜 WebdriverIO MCP인가요? {#why-webdriverio-mcp}

-   **모바일 우선**: 브라우저 전용 MCP 서버와 달리, WebdriverIO MCP는 Appium을 통해 iOS 및 Android 네이티브 앱 자동화를 지원합니다
-   **크로스 플랫폼 선택자**: 스마트 요소 감지 기능이 여러 로케이터 전략(accessibility ID, XPath, UiAutomator, iOS predicates)을 자동으로 생성합니다
-   **WebdriverIO 생태계**: 풍부한 서비스 및 리포터 생태계를 갖춘, 검증된 WebdriverIO 프레임워크를 기반으로 구축되었습니다

다음을 위한 통합 인터페이스를 제공합니다:

-   🖥️ **데스크톱 브라우저** (Chrome, Firefox, Edge, Safari, headed 또는 headless)
-   **Electron 앱** (렌더러 자동화, 메인 프로세스 스크립트 및 딥링크)
-   📱 **네이티브 모바일 앱** (Appium을 통한 iOS 시뮬레이터 / Android 에뮬레이터 / 실제 기기)
-   📳 **하이브리드 모바일 앱** (Appium을 통한 Native + WebView 컨텍스트 전환)
-   ☁️ **클라우드 기기** (BrowserStack, Sauce Labs, TestMu, TestingBot 및 Digital.ai 실제 기기 및 브라우저 클라우드)

이는 [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp) 패키지를 통해 제공됩니다.

이를 통해 AI 어시스턴트는 다음을 수행할 수 있습니다:

-   설정 가능한 크기, headless 모드 및 선택적 초기 탐색으로 **브라우저 실행 및 제어**
-   **웹사이트 탐색** 및 요소와의 상호작용(클릭, 입력, 스크롤)
-   페이지네이션을 지원하는 접근성 트리 및 가시 요소 감지를 통한 **페이지 콘텐츠 분석**
-   자동으로 최적화된(크기 조정, 최대 1MB로 압축) **스크린샷 촬영**
-   세션 처리를 위한 **쿠키 관리**
-   제스처(탭, 스와이프, 드래그 앤 드롭)를 포함한 **모바일 기기 제어**
-   하이브리드 앱에서 네이티브와 웹뷰 간 **컨텍스트 전환**
-   **스크립트 실행** - 브라우저에서는 JavaScript, 기기에서는 Appium 모바일 명령
-   회전, 키보드, 위치 정보와 같은 **기기 기능 처리**
-   그 밖에도 훨씬 더 많은 기능이 있습니다. [도구](./mcp/tools) 및 [구성](./mcp/configuration) 옵션을 참조하세요

:::info

모바일 앱 관련 참고 사항
모바일 자동화를 위해서는 적절한 드라이버가 설치된 Appium 서버가 실행 중이어야 합니다. 설정 방법은 [사전 요구 사항](#prerequisites)을 참조하세요.

:::

## 설치 {#installation}

`@wdio/mcp`를 사용하는 가장 쉬운 방법은 로컬 설치 없이 npx를 통해 실행하는 것입니다:

```sh
npx @wdio/mcp
```

또는 전역으로 설치할 수 있습니다:

```sh
npm install -g @wdio/mcp
```

## Claude에서 사용하기 {#usage-with-claude}

Claude에서 WebdriverIO MCP를 사용하려면 구성 파일을 수정하세요:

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

구성을 추가한 후 하네스를 재시작하세요. 그러면 브라우저 및 모바일 자동화 작업에 WebdriverIO MCP 도구를 사용할 수 있습니다.

### Claude Code에서 사용하기 {#usage-with-claude-code}

Claude Code는 MCP 서버를 자동으로 감지합니다. 프로젝트의 `.claude/settings.json` 또는 `.mcp.json`에서 구성할 수 있습니다.

또는 다음 명령을 실행하여 .claude.json에 전역으로 추가할 수 있습니다:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Claude Code 내에서 `/mcp` 명령을 실행하여 확인하세요.

## 빠른 시작 예제 {#quick-start-examples}

### 브라우저 자동화 {#browser-automation}

Claude에게 브라우저 작업 자동화를 요청하세요:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### 모바일 앱 자동화 {#mobile-app-automation}

Claude에게 모바일 앱 자동화를 요청하세요:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## 기능 {#capabilities}

### 브라우저 자동화 {#browser-automation-1}

| 기능 | 설명 |
|---------|-------------|
| **세션 관리** | 사용자 지정 크기로 headed/headless 모드에서 Chrome, Firefox, Edge 또는 Safari 실행; CDP를 통해 기존 Chrome 인스턴스에 연결 |
| **탐색** | URL로 이동; 여러 탭 관리 |
| **요소 상호작용** | 요소 클릭, 텍스트 입력, 다양한 선택자로 요소 찾기 |
| **페이지 분석** | 상호작용 가능한 요소(페이지네이션 포함), 접근성 트리(역할 필터링 포함) 가져오기 |
| **스크린샷** | 스크린샷 캡처(최대 1MB로 자동 최적화) |
| **스크롤** | 설정 가능한 픽셀 양만큼 위/아래로 스크롤 |
| **쿠키 관리** | 쿠키 가져오기, 설정 및 삭제 |
| **기기 에뮬레이션** | 브라우저에서 모바일/태블릿 뷰포트 에뮬레이션(BiDi 필요) |
| **스크립트 실행** | 브라우저 컨텍스트에서 사용자 지정 JavaScript 실행 |

### Electron 자동화 {#electron-automation}

| 기능 | 설명 |
|---------|-------------|
| **세션 관리** | `platform: "electron"`으로 Electron 앱 시작; 딥링크 스킴과 프로젝트 루트는 시작 시 설정됨 |
| **렌더러 자동화** | 앱의 렌더러 UI 자동화 |
| **메인 프로세스 스크립트** | 메인 프로세스에서 Electron API에 접근할 수 있는 JavaScript 실행 |
| **딥링크** | 실행 중인 앱을 통해 딥링크 트리거 |
| **모킹** | Electron API 함수 모킹(`mocks` 그룹에 대해 `enable_tools` 필요) |

### 모바일 앱 자동화 (iOS/Android) {#mobile-app-automation-iosandroid}

| 기능 | 설명 |
|---------|-------------|
| **세션 관리** | 시뮬레이터, 에뮬레이터 또는 실제 기기에서 앱 실행 |
| **터치 제스처** | 탭(요소 또는 좌표), 스와이프, 드래그 앤 드롭 |
| **요소 감지** | 여러 로케이터 전략과 페이지네이션을 지원하는 스마트 요소 감지 |
| **앱 수명 주기** | 앱 상태 가져오기(포그라운드, 백그라운드, 실행 중 아님, 설치되지 않음) |
| **컨텍스트 전환** | 하이브리드 앱에서 네이티브와 웹뷰 컨텍스트 간 전환 |
| **기기 제어** | 기기 회전, 키보드 제어, GPS 재정의 |
| **권한** | 권한 및 알림 자동 처리 |
| **스크립트 실행** | Appium 모바일 명령 실행(pressKey, deepLink, shell 등) |

### 클라우드 제공업체 {#cloud-providers}

| 기능 | 설명 |
|---------|-------------|
| **브라우저 세션** | BrowserStack, Sauce Labs, TestMu, TestingBot 또는 Digital.ai에서 브라우저 세션 실행(Windows, macOS, Linux) |
| **모바일 세션** | BrowserStack, Sauce Labs, TestMu, TestingBot 또는 Digital.ai를 통해 실제 기기에서 앱 세션 실행 |
| **앱 관리** | `.apk`/`.ipa` 파일 업로드; 다섯 개 제공업체 전체에서 이전에 업로드된 앱 목록 조회 |
| **로컬 터널** | localhost 접근을 위한 제공업체별 터널 바이너리 자동 관리 |
| **리포팅** | 프로젝트/빌드/세션 레이블로 세션 태그 지정(모든 제공업체에서 동일하게 작동) |

## 사전 요구 사항 {#prerequisites}

### 브라우저 자동화 {#browser-automation-2}

-   **Chrome, Firefox, Edge 또는 Safari**가 설치되어 있어야 합니다
-   WebdriverIO가 드라이버 관리를 자동으로 처리합니다

### 모바일 자동화 {#mobile-automation}

#### iOS {#ios}

1. Mac App Store에서 **Xcode 설치**
2. **Xcode Command Line Tools 설치**:
   ```sh
   xcode-select --install
   ```
3. **Appium 설치**:
   ```sh
   npm install -g appium
   ```
4. **XCUITest 드라이버 설치**:
   ```sh
   appium driver install xcuitest
   ```
5. **Appium 서버 시작**:
   ```sh
   appium
   ```
6. **시뮬레이터의 경우**: Xcode → Window → Devices and Simulators를 열어 시뮬레이터를 생성/관리하세요
7. **실제 기기의 경우**: 기기 UDID(40자 고유 식별자)가 필요합니다

#### Android {#android}

1. **Android Studio를 설치**하고 Android SDK를 설정하세요
2. **환경 변수 설정**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Appium 설치**:
   ```sh
   npm install -g appium
   ```
4. **UiAutomator2 드라이버 설치**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Appium 서버 시작**:
   ```sh
   appium
   ```
6. Android Studio → Virtual Device Manager를 통해 **에뮬레이터 생성**
7. 테스트를 실행하기 전에 **에뮬레이터 시작**

## 아키텍처 {#architecture}

### 작동 방식 {#how-it-works}

WebdriverIO MCP는 AI 어시스턴트와 브라우저/모바일 자동화 사이의 브리지 역할을 합니다:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### 세션 관리 {#session-management}

-   **이름 지정 다중 세션**: `start_session` 또는 `attach_session`에서 세션에 `name`을 지정하면, `onExisting: "keep"`으로 시작했을 때 다른 세션과 함께 실행됩니다. `keep` 없이 시작하면 새 세션이 활성 세션을 대체합니다
-   **대상 지정**: 세션이 필요 없는 도구(`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`)를 제외한 모든 도구는 세션 이름 또는 ID를 지정하는 `session` 인수를 받습니다. 이 인수가 없으면 도구는 기본 세션을 사용합니다. 대상이 전달되었거나 둘 이상의 세션이 활성 상태일 때 결과 앞에 `[session: name (id8)]` 접두사가 붙습니다
-   **세션 상태**는 도구 호출 간에 전역적으로 유지됩니다
-   **자동 분리**: 상태가 보존된 세션(`noReset: true`)은 종료 시 자동으로 분리됩니다

### 요소 감지 {#element-detection}

#### 브라우저 (웹) {#browser-web}

-   최적화된 브라우저 스크립트를 사용하여 표시되고 상호작용 가능한 모든 요소를 찾습니다
-   CSS 선택자, ID, 클래스 및 ARIA 정보와 함께 요소를 반환합니다
-   뷰포트 필터링 및 페이지네이션을 지원합니다

#### 모바일 (네이티브 앱) {#mobile-native-apps}

-   효율적인 XML 페이지 소스 파싱을 사용합니다(기존 쿼리의 600회 이상 대비 2회의 HTTP 호출)
-   Android 및 iOS에 대한 플랫폼별 요소 분류
-   요소마다 여러 로케이터 전략을 생성합니다:
    -   Accessibility ID(크로스 플랫폼, 가장 안정적)
    -   Resource ID / Name 속성
    -   Text / Label 매칭
    -   XPath(전체 및 간소화)
    -   UiAutomator(Android) / Predicates(iOS)

## 선택자 구문 {#selector-syntax}

MCP 서버는 여러 선택자 전략을 지원합니다. 자세한 문서는 [선택자](./mcp/selectors)를 참조하세요.

### 웹 (CSS/XPath) {#web-cssxpath}

```
# CSS 선택자
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# 텍스트 선택자 (WebdriverIO 전용)
button=Exact Button Text
a*=Partial Link Text
```

### 모바일 (크로스 플랫폼) {#mobile-cross-platform}

```
# Accessibility ID (권장 - iOS 및 Android에서 작동)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (두 플랫폼 모두에서 작동)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## 사용 가능한 도구 {#available-tools}

MCP 서버는 브라우저, Electron 및 모바일 자동화를 위한 42개의 도구를 제공합니다. `enable_tools`로 그룹을 활성화하기 전까지 숨겨져 있는 도구를 포함한 전체 레퍼런스는 [도구](./mcp/tools)를 참조하세요([도구 표시 여부](./mcp/tools#tool-visibility) 참조).

### 권장 워크플로 {#recommended-workflow}

1. `snapshot`을 사용하여 페이지를 읽습니다. `e12`와 같은 ref는 다른 도구에서 선택자로 사용할 수 있습니다.
2. `click_element`, `set_value` 또는 `select_option`으로 해당 ref에 대해 작업을 수행합니다.
3. 양식을 채운 다음 제출하는 것처럼 여러 단계를 연속으로 수행할 때는 단계마다 한 번씩 호출하는 대신 `perform_actions`를 한 번 호출하세요.

최신 결과의 ref는 페이지가 변경될 때까지 유효합니다. 변경된 후에는 새 스냅샷을 찍으세요.

| 도구 | 플랫폼 | 설명 |
|------|----------|-------------|
| `start_session` | all | 브라우저, Electron 또는 모바일 세션 시작(로컬 또는 클라우드 제공업체) |
| `attach_session` | all | ID 또는 이름으로 기존 WebDriver 또는 Appium 세션에 연결(`attach` 그룹) |
| `close_session` | all | 세션 종료 또는 분리 |
| `launch_chrome` | browser | CDP 연결을 위해 원격 디버깅이 활성화된 Chrome 열기(`attach` 그룹) |
| `navigate` | browser | 현재 탭에서 URL 로드 |
| `get_tabs` | browser | 열려 있는 모든 탭 나열 |
| `switch_tab` | browser | 핸들 또는 인덱스로 탭에 포커스 |
| `switch_frame` | browser | 선택자로 iframe에 진입하거나 최상위로 복귀 |
| `scroll` | browser | 페이지를 위 또는 아래로 스크롤 |
| `click_element` | all | 요소 클릭(ref 또는 선택자) |
| `set_value` | all | 입력 필드의 텍스트 교체(ref 또는 선택자) |
| `select_option` | browser | 텍스트로 `<select>` 옵션 선택 |
| `press_key` | browser | 포커스된 요소에서 키 또는 키 조합 누르기 |
| `perform_actions` | all | click, fill, select, check, uncheck 또는 press 단계를 한 번의 호출로 여러 개 실행 |
| `snapshot` | all | 페이지 또는 앱 화면에 대한 ref가 포함된 접근성 트리 |
| `get_elements` | ios, android, electron | 상호작용 가능한 요소 가져오기(필터링 + 페이지네이션)(`elements` 그룹) |
| `get_accessibility_tree` | electron | 접근성 트리 가져오기(역할 필터링 포함) |
| `get_screenshot` | all | 스크린샷 캡처(자동 최적화) |
| `get_cookies` | browser | 모든 쿠키 또는 특정 쿠키 가져오기(`cookies` 그룹) |
| `set_cookie` | browser | 브라우저 쿠키 설정(`cookies` 그룹) |
| `delete_cookies` | browser | 모든 쿠키 또는 하나의 쿠키 삭제(`cookies` 그룹) |
| `emulate_device` | browser | 모바일/태블릿 기기 뷰포트 에뮬레이션(`device` 그룹) |
| `set_geolocation` | all | 기기 GPS 좌표 재정의(`device` 그룹) |
| `execute_script` | all | JavaScript(브라우저) 또는 Appium 명령(모바일) 실행 |
| `execute_electron_script` | electron | Electron 메인 프로세스에서 JavaScript 실행 |
| `trigger_electron_deeplink` | electron | 실행 중인 Electron 앱을 통해 딥링크 트리거 |
| `mock` | all | 브라우저 요청 또는 Electron API 모킹(`mocks` 그룹) |
| `get_mock_calls` | all | 모의 객체의 기록된 호출 읽기(`mocks` 그룹) |
| `manage_mock` | all | 모의 객체 clear, reset 또는 restore(`mocks` 그룹) |
| `open_web_extension` | browser | 웹 확장 프로그램을 설치하고 해당 페이지 중 하나 열기(`extensions` 그룹) |
| `query_docs` | all | 키워드로 WebdriverIO 문서 검색 |
| `tap_element` | mobile | 요소 또는 화면 좌표 탭 |
| `swipe` | mobile | 지정된 방향으로 스와이프 제스처 |
| `drag_and_drop` | mobile | 요소 또는 좌표 간 드래그 |
| `get_contexts` | mobile | 사용 가능한 네이티브/웹뷰 컨텍스트 나열 |
| `switch_context` | mobile | 네이티브와 웹뷰 컨텍스트 간 전환 |
| `rotate_device` | mobile | 세로 또는 가로 방향으로 회전 |
| `hide_keyboard` | mobile | 소프트웨어 키보드 닫기 |
| `get_app_state` | mobile | 앱 수명 주기 상태 가져오기 |
| `list_apps` | cloud | 업로드된 앱 나열(BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai)(`cloud-apps` 그룹) |
| `upload_app` | cloud | 클라우드 제공업체에 `.apk`/`.ipa` 업로드(`cloud-apps` 그룹) |
| `enable_tools` | all | 하나 이상의 그룹에 속한 숨겨진 도구 표시 |

## MCP 리소스 {#mcp-resources}

도구 외에도 서버는 실시간 세션 상태를 MCP 리소스로 노출합니다. 전체 레퍼런스는 [리소스](./mcp/resources)를 참조하세요.

| 리소스 URI | 설명 |
|-------------|-------------|
| `wdio://sessions` | 모든 세션의 인덱스 |
| `wdio://session/current/elements` | 상호작용 가능한 요소(스크린샷보다 권장) |
| `wdio://session/current/screenshot` | base64 형식의 스크린샷 |
| `wdio://session/current/accessibility` | 접근성 트리 |
| `wdio://session/current/cookies` | 브라우저 쿠키 |
| `wdio://session/current/tabs` | 열린 브라우저 탭 |
| `wdio://session/current/contexts` | 사용 가능한 모바일 컨텍스트 |
| `wdio://session/current/context` | 활성 모바일 컨텍스트 |
| `wdio://session/current/app-state/{bundleId}` | 모바일 앱 수명 주기 상태 |
| `wdio://session/current/geolocation` | 현재 GPS 재정의 |
| `wdio://session/current/logs` | 세션 로그(브라우저 콘솔, logcat, crashlog) |
| `wdio://session/current/capabilities` | 원시 WebDriver capabilities |
| `wdio://session/current/code` | 생성된 WebdriverIO JS |
| `wdio://session/current/steps` | 세션 단계 로그 |
| `wdio://session/{sessionId}/code` | 이전 세션에 대해 생성된 JS |
| `wdio://session/{sessionId}/steps` | 이전 세션의 단계 |
| `wdio://browserstack/local-binary` | BrowserStack Local 설정 안내 |
| `wdio://saucelabs/local-binary` | Sauce Connect Proxy 설정 안내 |
| `wdio://testmu/local-binary` | TestMu Tunnel 설정 안내 |
| `wdio://testingbot/local-binary` | TestingBot Tunnel 설정 안내 |

## 자동 처리 {#automatic-handling}

### 권한 {#permissions}

기본적으로 MCP 서버는 앱 권한을 자동으로 부여하므로(`autoGrantPermissions: true`), 자동화 중에 권한 대화 상자를 수동으로 처리할 필요가 없습니다.

### 시스템 알림 {#system-alerts}

시스템 알림("알림을 허용하시겠습니까?" 등)은 기본적으로 자동 수락됩니다(`autoAcceptAlerts: true`). `autoDismissAlerts: true`를 사용하여 대신 닫도록 구성할 수 있습니다.

## 전송 방식 {#transport}

기본적으로 서버는 **stdio**를 통해 실행됩니다(AI 클라이언트가 하위 프로세스로 실행). 하위 프로세스 기반 MCP를 지원하지 않는 클라이언트(llama.cpp, Codex 보안 모드)의 경우 **HTTP 전송 방식**을 사용하세요:

```bash
npx @wdio/mcp --http --port 3000
```

`--allowedHosts` 및 `--allowedOrigins`를 포함한 전체 옵션은 [전송 방식](./mcp/transport)을 참조하세요.

## 성능 최적화 {#performance-optimization}

MCP 서버는 효율적인 AI 어시스턴트 통신을 위해 최적화되어 있습니다:

-   **TOON 형식**: 토큰 사용량을 최소화하기 위해 Token-Oriented Object Notation을 사용합니다
-   **XML 파싱**: 모바일 요소 감지에 2회의 HTTP 호출을 사용합니다(기존 방식은 600회 이상)
-   **스크린샷 압축**: 이미지가 최대 1MB로 자동 압축됩니다
-   **뷰포트 필터링**: 기본적으로 보이는 요소만 반환됩니다
-   **페이지네이션**: 큰 요소 목록을 페이지로 나누어 응답 크기를 줄일 수 있습니다

## 오류 처리 {#error-handling}

모든 도구는 견고한 오류 처리를 염두에 두고 설계되었습니다:

-   오류는 텍스트 콘텐츠로 반환되며(절대 throw되지 않음), MCP 프로토콜 안정성을 유지합니다
-   설명적인 오류 메시지가 문제 진단에 도움을 줍니다
-   개별 작업이 실패하더라도 세션 상태는 유지됩니다

## 사용 사례 {#use-cases}

### 품질 보증 {#quality-assurance}

-   AI 기반 테스트 케이스 실행
-   스크린샷을 활용한 시각적 회귀 테스트
-   접근성 트리 분석을 통한 접근성 감사

### 웹 스크래핑 및 데이터 추출 {#web-scraping--data-extraction}

-   복잡한 다중 페이지 흐름 탐색
-   동적 콘텐츠에서 구조화된 데이터 추출
-   인증 및 세션 관리 처리

### 모바일 앱 테스트 {#mobile-app-testing}

-   크로스 플랫폼 테스트 자동화(iOS + Android)
-   온보딩 흐름 검증
-   딥링크 및 탐색 테스트

### 통합 테스트 {#integration-testing}

-   엔드투엔드 워크플로 테스트
-   API + UI 통합 검증
-   다중 플랫폼 일관성 검사

## 문제 해결 {#troubleshooting}

### 브라우저가 시작되지 않는 경우 {#browser-wont-start}

-   대상 브라우저가 설치되어 있는지 확인하세요
-   다른 프로세스가 기본 디버깅 포트(9222)를 사용하고 있지 않은지 확인하세요
-   디스플레이 문제가 발생하면 headless 모드를 사용해 보세요

### Appium 연결 실패 {#appium-connection-failed}

-   Appium 서버가 실행 중인지 확인하세요(`appium`)
-   `appiumConfig`에서 Appium 호스트와 포트를 확인하세요
-   적절한 드라이버가 설치되어 있는지 확인하세요(`appium driver list`)

### iOS 시뮬레이터 문제 {#ios-simulator-issues}

-   Xcode가 설치되어 있고 최신 상태인지 확인하세요
-   시뮬레이터를 사용할 수 있는지 확인하세요(`xcrun simctl list devices`)
-   실제 기기의 경우 UDID가 올바른지 확인하세요

### Android 에뮬레이터 문제 {#android-emulator-issues}

-   Android SDK가 올바르게 구성되어 있는지 확인하세요
-   에뮬레이터가 실행 중인지 확인하세요(`adb devices`)
-   `ANDROID_HOME` 환경 변수가 설정되어 있는지 확인하세요

## 리소스 {#resources}

-   [도구 레퍼런스](./mcp/tools) - 사용 가능한 도구의 전체 목록
-   [리소스 레퍼런스](./mcp/resources) - 실시간 세션 상태를 위한 MCP 리소스
-   [선택자 가이드](./mcp/selectors) - 선택자 구문 문서
-   [구성](./mcp/configuration) - 구성 옵션
-   [전송 방식](./mcp/transport) - HTTP 전송 방식 설정
-   [클라우드 제공업체](./mcp/cloud-providers) - BrowserStack, Sauce Labs, TestMu 및 TestingBot 클라우드 통합
-   [FAQ](./mcp/faq) - 자주 묻는 질문
-   [GitHub 저장소](https://github.com/webdriverio/mcp) - 소스 코드 및 이슈
-   [NPM 패키지](https://www.npmjs.com/package/@wdio/mcp) - npm의 패키지
-   [Model Context Protocol](https://modelcontextprotocol.io/) - MCP 사양