---
id: tools
title: 도구
description: "세션, 내비게이션, 페이지 스냅샷, 요소 상호작용, Electron, 모킹, 스크린샷, 제스처, 앱 수명 주기에 관해 WebdriverIO MCP 서버가 제공하는 도구를 살펴봅니다."
---

WebdriverIO MCP 서버는 기능별로 구성된 42개의 도구를 제공합니다. 클라이언트에 어떤 도구가 보이는지는 활성 세션과 활성화한 그룹에 따라 달라지므로, 특정 도구가 목록에 있을 것이라고 가정하기 전에 [도구 표시 여부](#tool-visibility)를 읽어 보세요. 각 섹션에는 해당 도구에 적용되는 플랫폼 또는 그룹 제한이 명시되어 있습니다.

`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`를 제외한 모든 도구는 선택적 `session` 인수도 받습니다. 이 인수는 시작할 때 지정한 `name` 또는 세션 ID로 실행 중인 세션을 지정하며, 생략하면 기본 세션이 사용됩니다. `session`을 전달하거나 둘 이상의 세션이 실행 중이면 결과가 `[session: admin (1a2b3c4d)]`와 같은 줄로 시작하므로 어느 세션이 응답했는지 알 수 있습니다. 세션이 없는 도구는 세션을 생성하거나 세션을 사용하지 않기 때문에 `session`을 받지 않습니다.

## 도구 표시 여부 {#tool-visibility}

모든 도구 정의는 모든 모델 요청과 함께 전송되므로, 서버는 아직 적용할 수 없는 도구를 숨깁니다. 목록에 표시되는 도구는 다음 세 가지에 의해 결정됩니다.

**플랫폼.** 일부 도구는 특정 플랫폼에서만 작동합니다. 이러한 도구는 일치하는 플랫폼의 세션이 활성 상태일 때만 목록에 표시됩니다. 활성 세션이 없으면 브라우저 세트가 적용됩니다. 플랫폼 제한이 있는 도구는 다음과 같습니다.

| 플랫폼        | 도구                                                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

그 외의 모든 도구는 모든 플랫폼에서 표시됩니다. `get_elements`는 브라우저 세션에서는 표시되지 않으므로, 대신 `wdio://session/current/elements` 리소스를 읽으세요. 활성 세션에 적용되지 않는 도구를 호출하면 실행되지 않고 오류가 반환됩니다.

**그룹.** 에이전트가 거의 필요로 하지 않는 도구는 `enable_tools`로 해당 그룹을 활성화할 때까지 숨겨집니다. 그룹의 도구도 현재 플랫폼과 일치해야 표시됩니다.

| 그룹         | 도구                                                     | 용도                                                                                    |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | 네트워크 요청 또는 Electron API 모킹                                                    |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | 쿠키 읽기, 설정, 삭제                                                                   |
| `device`     | `emulate_device`, `set_geolocation`                      | 휴대폰 또는 태블릿 에뮬레이션, 위치 위장                                                |
| `extensions` | `open_web_extension`                                     | 브라우저 확장 프로그램 설치 및 열기                                                     |
| `attach`     | `launch_chrome`, `attach_session`                        | 원격 디버깅으로 Chrome 실행, 실행 중인 WebDriver 또는 Appium 세션에 연결                |
| `elements`   | `get_elements`                                           | 경계 정보가 포함된 원시 요소 목록                                                       |
| `cloud-apps` | `list_apps`, `upload_app`                                | BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai에 모바일 앱 업로드 및 목록 조회 |

**처음부터 모두 표시.** 일부 클라이언트는 도구 목록 변경 알림을 무시합니다. 이러한 클라이언트의 경우 서버 환경에 `WDIO_MCP_TOOLS=all`을 설정하세요. 그러면 모든 도구가 처음부터 표시되며, 위의 플랫폼 및 그룹 규칙으로 인해 숨겨지는 도구가 없습니다. 이 모드에서는 `enable_tools`가 아예 등록되지 않으므로 서버는 42개가 아닌 41개의 도구를 제공합니다. 활성 세션에 적용되지 않는 도구를 호출하면 여전히 오류가 반환됩니다.

### `enable_tools` {#enable_tools}

하나 이상의 그룹에 속한 도구를 목록에 추가합니다. 활성화된 그룹은 서버 프로세스가 종료될 때까지 활성 상태로 유지되며, 도구 목록 변경을 지원하는 클라이언트에서는 도구가 즉시 나타납니다. 읽기 전용이며 세션이 필요 없습니다.

| 매개변수  | 타입                                                                                              | 필수     | 설명                                                   |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | array of `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | 활성화할 그룹. 최소 하나 이상 전달하세요.              |

결과에는 추가된 도구의 이름이 표시됩니다. 요청한 그룹의 도구 중 현재 세션에 적용되는 것이 없으면, 예를 들어 브라우저 세션에서 `elements`를 활성화한 경우처럼, 그 사실이 대신 표시됩니다.

```js
// 브라우저 세션용 모킹 및 쿠키
enable_tools({ groups: ["mocks", "cookies"] })
```

## 세션 관리 {#session-management}

### `start_session` {#start_session}

브라우저, Electron 앱 또는 모바일 앱 세션을 시작합니다. 기본적으로 활성 세션을 먼저 닫습니다. `onExisting: "keep"`을 사용하면 새 세션이 이미 실행 중인 세션과 함께 실행되며, `session` 인수에 `name`을 지정하여 대상으로 삼을 수 있습니다. 브라우저는 기본적으로 1280×800 크기의 헤드리스 모드로 실행되며, 바로 페이지를 열려면 `navigationUrl`을 전달하세요.

| 매개변수               | 타입                                                                                                   | 필수         | 기본값           | 설명                                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | 이 세션의 이름으로, 실행 중인 세션 간에 고유해야 합니다. 다른 도구에서 `session: <name>`으로 대상을 지정합니다                                               |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close`는 활성 세션을 교체합니다. `keep`은 새 세션을 기존 세션과 함께 실행하며 기본 세션으로 지정하지 않습니다                                              |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | 세션 플랫폼                                                                                                                                                  |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | 세션 제공자. 클라우드 제공자는 환경에서 자격 증명을 읽습니다. `external`은 `webdriverConfig`로 설정한 W3C WebDriver 엔드포인트에 연결합니다                 |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | 브라우저 전용 | —               | 실행할 브라우저                                                                                                                                              |
| `browserVersion`       | string                                                                                                 | —            | —                | 클라우드 제공자에서는 브라우저 버전, `electron` 세션에서는 Electron 버전                                                                                     |
| `os`                   | string                                                                                                 | —            | —                | 운영 체제(클라우드 제공자 전용). 제공자 고유 값이며 [클라우드 제공자](./cloud-providers#operating-system-values)를 참고하세요                                |
| `osVersion`            | string                                                                                                 | —            | —                | OS 버전(클라우드 제공자 전용). 제공자 고유 값이며 [클라우드 제공자](./cloud-providers#operating-system-values)를 참고하세요                                  |
| `headless`             | boolean                                                                                                | —            | `true`           | 브라우저를 헤드리스로 실행                                                                                                                                   |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | 브라우저 창 너비(400–3840)                                                                                                                                   |
| `windowHeight`         | number                                                                                                 | —            | `800`            | 브라우저 창 높이(400–2160)                                                                                                                                   |
| `navigationUrl`        | string                                                                                                 | —            | —                | 시작 후 열 URL                                                                                                                                               |
| `electronRootDir`      | string                                                                                                 | 조건부       | —                | Electron 앱의 프로젝트 루트로, Electron Builder 또는 Forge 구성을 찾는 데 사용됩니다. Electron 세션에는 이 값 또는 `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint`가 필요합니다 |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | `"myapp"`과 같이 콜론을 제외한 URI 스킴. `trigger_electron_deeplink`를 실행하려면 필요합니다. 소문자로 저장됩니다                                            |
| `deviceName`           | string                                                                                                 | 모바일 전용  | —                | 기기, 에뮬레이터 또는 시뮬레이터 이름                                                                                                                        |
| `deviceQuery`          | string                                                                                                 | —            | —                | Digital.ai 모바일 기기 쿼리                                                                                                                                  |
| `platformVersion`      | string                                                                                                 | —            | —                | 모바일 OS 버전(예: `"17.0"`, `"14"`)                                                                                                                         |
| `appPath`              | string                                                                                                 | —            | —                | 설치할 로컬 `.app`, `.apk` 또는 `.ipa`                                                                                                                       |
| `app`                  | string                                                                                                 | —            | —                | `upload_app`에서 받은 클라우드 앱 URL: `bs://…`(BrowserStack), `storage:filename=…`(Sauce Labs), `lt://…`(TestMu), `tb://…`(TestingBot), 또는 `cloud:<name>`(Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | 자동화 드라이버(모바일 전용)                                                                                                                                 |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | 앱 권한 자동 허용(모바일 전용)                                                                                                                               |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | 알림 자동 수락(모바일 전용)                                                                                                                                  |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | 알림 자동 닫기(모바일 전용)                                                                                                                                  |
| `appWaitActivity`      | string                                                                                                 | —            | —                | 실행 시 대기할 Android 액티비티                                                                                                                              |
| `udid`                 | string                                                                                                 | —            | —                | iOS 실제 기기 UDID                                                                                                                                           |
| `noReset`              | boolean                                                                                                | —            | —                | 세션 간 앱 데이터 유지                                                                                                                                       |
| `fullReset`            | boolean                                                                                                | —            | —                | 세션 전후에 앱 제거                                                                                                                                          |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Appium 명령 타임아웃(초)                                                                                                                                     |
| `attach`               | boolean                                                                                                | —            | `false`          | `attachConfig`를 사용해 CDP로 실행 중인 Chrome에 연결합니다. 먼저 `launch_chrome`을 실행하세요                                                               |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | CDP 연결. 누락된 키는 이 기본값을 사용합니다                                                                                                 |
| `webdriverConfig`      | object                                                                                                 | `external` 전용 | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | `provider: "external"`용 W3C WebDriver 엔드포인트. 누락된 키는 이 기본값을 사용합니다                              |
| `appiumConfig`         | object                                                                                                 | —            | —                | 로컬 Appium 서버: `{ host, port, path, protocol }`                                                                                                           |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | 클라우드 제공자용. `true`는 터널을 시작하고, `"external"`은 이미 실행 중인 터널을 사용합니다                                                                |
| `tunnelName`           | string                                                                                                 | —            | —                | 터널 식별자 이름                                                                                                                                             |
| `reporting`            | object                                                                                                 | —            | —                | 클라우드 제공자 리포팅 레이블: `{ project, build, session }`                                                                                                |
| `trace`                | boolean                                                                                                | —            | `false`          | `close_session` 시 Playwright 호환 트레이스 zip을 `.trace/`에 저장                                                                                           |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | 로컬 Chromium 성능 로그 수집. `WDIO_MCP_NETWORK_LOGS`가 설정된 경우 기본값은 해당 값을 따릅니다                                                              |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Sauce Labs 데이터 센터 리전                                                                                                                                  |
| `capabilities`         | object                                                                                                 | —            | —                | 병합할 추가 원시 capabilities, 예: `"wdio:electronServiceOptions"`                                                                                           |

```js
// 로컬 Chrome 브라우저
start_session({ platform: "browser", browser: "chrome" })

// 활성 세션과 함께 실행되는 이름 있는 브라우저 세션
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// WebDriver BiDi를 사용하는 브라우저 세션 (mocks, emulate_device, open_web_extension에 필요)
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// trigger_electron_deeplink용 딥링크 스킴을 지정한 Electron 앱
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// iOS 시뮬레이터
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// TestMu 브라우저
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// TestingBot 브라우저
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// 터널을 사용하는 클라우드 제공자
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// 기존 Chrome에 연결 (launch_chrome 실행 후, attach 그룹이 활성화되어 있어야 함)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

새 세션을 생성하지 않고 ID로 기존 원격 WebDriver 또는 Appium 세션에 연결합니다. `onExisting: "keep"`을 전달하지 않으면 활성 세션을 닫습니다. `sessionId` 없이 `name`만 주어지면 해당 이름으로 이미 실행 중인 세션을 찾습니다. 이름은 이 서버 프로세스 범위로 한정됩니다. 외부에서 관리되는 세션은 기본적으로 닫힐 때 종료되지 않고 연결만 해제됩니다. 세션이 필요 없으며 `enable_tools({ groups: ["attach"] })`를 호출할 때까지 숨겨집니다. Electron 세션에는 연결할 수 없습니다.

| 매개변수        | 타입                                                                                           | 필수     | 기본값    | 설명                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | 기존 원격 WebDriver 또는 Appium 세션 ID. `name`으로 실행 중인 세션을 찾는 경우가 아니면 필수입니다                                          |
| `name`          | string                                                                                         | —        | —         | 세션을 등록할 이름, 또는 `sessionId`를 생략한 경우 찾을 실행 중인 세션의 이름                                                               |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close`는 활성 세션을 교체합니다. `keep`은 연결된 세션을 기존 세션과 함께 실행합니다                                                        |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | 기존 세션을 호스팅하는 제공자. 사용자 지정 W3C WebDriver 엔드포인트에는 `"external"`을 사용하세요                                           |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | `sessionId` 사용 시 | —    | 기존 세션의 플랫폼                                                                                                                        |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | 로컬 명령 등록에 사용할 브라우저(브라우저 플랫폼 전용)                                                                                      |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | 로컬 명령 등록에 사용할 Appium 자동화 드라이버(모바일 전용)                                                                                  |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | `provider: "external"`과 함께 사용하는 W3C WebDriver 엔드포인트                                        |
| `appiumConfig`  | object                                                                                         | —        | —         | Appium 서버 연결(로컬 제공자 전용): `{ host, port, path, protocol }`                                                                        |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | `provider: "saucelabs"`와 함께 사용하는 Sauce Labs 리전                                                                               |
| `trace`         | boolean                                                                                        | —        | `false`   | 이후 명령에 대한 트레이스를 기록하여 `close_session` 시 `.trace/`에 저장                                                                    |
| `capabilities`  | object                                                                                         | —        | —         | 올바른 브라우저 또는 Appium 명령 인터페이스를 로컬에 등록하는 데 사용하는 capabilities. 원격 엔드포인트로는 전송되지 않습니다               |

```js
// 로컬 Appium 서버에서 이미 실행 중인 세션에 연결
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// 해당 이름으로 이미 실행 중인 세션 찾기
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

현재 세션을 닫거나 연결을 해제합니다.

| 매개변수  | 타입    | 필수     | 기본값  | 설명                                                           |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | 종료하지 않고 연결만 해제(Appium에서 앱 상태 유지)             |

`noReset: true`로 시작한 세션은 기본적으로 자동으로 연결 해제됩니다.

---

### `launch_chrome` {#launch_chrome}

`start_session({ attach: true })`가 연결할 수 있도록 원격 디버깅이 활성화된 Chrome 인스턴스를 준비합니다. 세션이 필요 없으며 `enable_tools({ groups: ["attach"] })`를 호출할 때까지 숨겨집니다. 두 가지 모드가 있습니다.

- `newInstance`(기본값): 별도의 프로필 디렉터리를 사용해 기존 Chrome과 함께 Chrome을 엽니다. 현재 세션에는 영향을 주지 않습니다.
- `freshSession`: 빈 프로필(쿠키 없음, 로그인 없음)로 Chrome을 실행합니다. 쿠키와 로그인 정보를 가져오려면 `copyProfileFiles: true`를 사용하세요.

| 매개변수           | 타입                              | 필수     | 기본값          | 설명                                                             |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | 원격 디버깅 포트                                                 |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | 실행 모드                                                        |
| `copyProfileFiles` | boolean                           | —        | `false`         | Chrome Default 프로필(쿠키, 로그인)을 디버그 세션으로 복사       |

이 도구가 성공하면 `start_session({ platform: "browser", browser: "chrome", attach: true })`를 호출하세요.

## 내비게이션 및 탭 {#navigation--tabs}

### `navigate` {#navigate}

현재 탭에서 URL을 로드하고 페이지 load 이벤트를 기다립니다. 페이지 상태(DOM, JS 런타임)가 초기화됩니다. **브라우저 전용.**

| 매개변수  | 타입   | 필수     | 설명               |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | 이동할 URL         |

---

### `get_tabs` {#get_tabs}

모든 브라우저 탭의 핸들, 제목, URL 및 활성 탭 여부를 나열합니다. `switch_tab` 전에 대상 핸들을 찾는 데 사용하세요. **브라우저 전용.**

매개변수 없음.

---

### `switch_tab` {#switch_tab}

창 핸들 또는 0부터 시작하는 인덱스로 브라우저 탭에 포커스를 맞춥니다. 이후의 모든 도구 호출은 새로 활성화된 탭에서 동작합니다. **브라우저 전용.**

| 매개변수  | 타입   | 필수     | 설명                       |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | 전환할 창 핸들             |
| `index`   | number | —        | 0부터 시작하는 탭 인덱스(≥ 0) |

`handle` 또는 `index` 중 하나를 제공하세요. 핸들은 `get_tabs` 또는 `wdio://session/current/tabs`에서 얻을 수 있습니다.

---

### `switch_frame` {#switch_frame}

CSS/XPath 선택자로 WebDriver 프레임 컨텍스트를 iframe으로 전환하거나, 선택자를 생략하면 최상위로 되돌립니다. 변경 사항은 유지되며, 다시 전환할 때까지 이후의 모든 `click_element`, `set_value`, `get_elements` 호출은 전환된 프레임 내에서 동작합니다. iframe을 최대 5초간 기다립니다. **브라우저 전용.**

| 매개변수   | 타입   | 필수     | 설명                                                                                   |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | iframe 요소의 CSS/XPath 선택자. 최상위 프레임으로 돌아가려면 생략하세요.               |

```js
// iframe으로 전환
switch_frame({ selector: "#my-iframe" })

// iframe 내부의 요소와 상호작용
click_element({ selector: "button.submit" })

// 최상위로 돌아가기
switch_frame()
```

## 요소 상호작용 {#element-interaction}

### `click_element` {#click_element}

요소를 클릭합니다. 웹 페이지에서는 결과에 변경된 내용(ref가 포함된 새 요소 또는 새 페이지)이 나열됩니다. 앱에서는 나열되지 않으므로 스냅샷을 찍어 새 화면을 확인하세요. 연속된 여러 단계는 하나의 `perform_actions` 호출로 묶어야 합니다.

| 매개변수   | 타입   | 필수     | 기본값  | 설명                                                                                                   |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | `snapshot`의 ref(예: `e12`), 또는 CSS, XPath, `button=Exact text`, `a*=Partial text` 선택자            |

---

### `set_value` {#set_value}

input 또는 textarea의 텍스트를 교체합니다. 웹 페이지에서는 결과에 변경된 내용이 나열됩니다. 앱에서는 나열되지 않으므로 스냅샷을 찍어 새 화면을 확인하세요. 여러 필드를 채우거나, 채운 후 클릭하려면 하나의 `perform_actions` 호출을 사용하세요.

| 매개변수   | 타입   | 필수     | 기본값  | 설명                                                                                                   |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | `snapshot`의 ref(예: `e12`), 또는 CSS, XPath, `button=Exact text`, `a*=Partial text` 선택자            |
| `value`    | string | ✓        | —       | 요소에 입력할 텍스트                                                                                   |

---

### `select_option` {#select_option}

`<select>`의 옵션을 텍스트로 선택합니다. 결과에 페이지에서 변경된 내용이 나열됩니다. **브라우저 전용.**

| 매개변수   | 타입   | 필수     | 설명                                                              |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | `snapshot`의 ref(예: `e12`), 또는 `<select>`의 선택자             |
| `value`    | string | ✓        | 선택할 옵션 텍스트                                                |

---

### `press_key` {#press_key}

포커스된 요소에서 `Enter`, `Tab`, `Escape`, `Control+a`와 같은 키 또는 키 조합을 누릅니다. 결과에 페이지에서 변경된 내용이 나열됩니다. **브라우저 전용.**

| 매개변수  | 타입    | 필수     | 기본값  | 설명                                                         |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | 키 또는 키 조합                                              |
| `times`   | number  | —        | —       | 이 횟수만큼 누름, 예: 슬라이더 이동(1–100)                   |

---

### `perform_actions` {#perform_actions}

양식을 채운 후 제출하는 것과 같이 여러 동작을 페이지나 앱 화면에서 한 번의 호출로 실행합니다. 웹 페이지에서는 각 단계가 변경한 내용을 반환합니다. 단계마다 도구를 한 번씩 호출하지 말고, 시퀀스의 모든 단계를 하나의 호출에 넣으세요.

`actions`의 각 항목은 다음 `action` 값 중 하나를 지정합니다: `click`, `fill`, `select`, `check`, `uncheck`, `press`. `value`는 `fill`의 텍스트, `select`의 옵션, `press`의 키입니다. `times`는 `press`에만 적용됩니다.

실행은 첫 번째 실패 시, 어떤 단계가 새 페이지를 로드할 때, 또는 페이지를 변경한 click, select, check, uncheck 다음에 오는 키 입력 전에 중단됩니다. 새 결과의 ref로 계속 진행하세요. 현재 세션이 지원하지 않는 단계는 어떤 단계도 실행되기 전에 거부됩니다.

| 매개변수            | 타입     | 필수     | 기본값  | 설명                                                                        |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | 순서대로 실행할 단계. 최소 하나 이상                                        |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | ref(예: `e12`) 또는 선택자. `press`에서는 사용되지 않음                     |
| `actions[].value`   | string   | —        | —       | `fill`의 텍스트, `select`의 옵션, `press`의 키                              |
| `actions[].times`   | number   | —        | —       | `press` 전용: 반복 횟수(1–100)                                              |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

페이지를 지정한 픽셀만큼 스크롤합니다. **브라우저 전용.** 모바일에서는 `swipe`를 사용하세요.

| 매개변수    | 타입             | 필수     | 기본값  | 설명             |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | 스크롤 방향      |
| `pixels`    | number           | —        | `500`   | 스크롤할 픽셀 수 |

## 요소 분석 {#element-analysis}

### `snapshot` {#snapshot}

페이지 또는 앱 화면을 `button "Save" [ref=e3]`와 같은 ref가 포함된 접근성 트리로 반환합니다. 페이지를 읽는 기본 방법입니다. 스냅샷을 찍은 다음 `e12`와 같은 ref를 `click_element`, `set_value`, `select_option` 또는 `perform_actions`에 전달하세요. 최신 결과의 ref는 페이지가 변경될 때까지 유효합니다.

기본적으로 스냅샷은 상호작용 가능한 요소만 나열하고 일반 텍스트는 제외합니다. 텍스트를 포함하려면 `full: true`를 전달하세요. 해당 텍스트가 포함된 페이지 부분만 ref와 함께 반환하려면 `find`를 전달하세요. 화면에 보이는 부분으로 스냅샷을 제한하려면 `viewport: true`를 전달하세요. `find`는 `viewport`와 함께 사용할 수 없습니다. 스냅샷은 최대 12,000자로 제한되므로, 큰 페이지는 `find` 또는 `scope`로 범위를 좁히세요.

| 매개변수   | 타입    | 필수     | 기본값  | 설명                                                                           |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | 찾을 텍스트. 페이지에서 일치하는 부분만 ref와 함께 반환합니다                  |
| `full`     | boolean | —        | `false` | 상호작용 가능한 요소뿐 아니라 텍스트도 포함                                    |
| `scope`    | string  | —        | —       | 이 ref 또는 선택자 아래 부분만                                                 |
| `viewport` | boolean | —        | `false` | 화면에 보이는 부분만(`find`와 함께 사용 불가)                                  |

```js
// 페이지를 읽은 다음 결과의 ref로 동작 수행
snapshot()
click_element({ selector: "e12" })

// 특정 용어가 언급된 페이지 부분 찾기
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

현재 페이지에서 상호작용 가능한 요소를 바로 사용할 수 있는 선택자와 함께 반환합니다. 주변 상황 파악에는 `wdio://session/current/elements` 리소스를 우선 사용하고, 필터링이나 페이지네이션이 필요할 때 이 도구를 사용하세요.

**플랫폼:** `ios`, `android`, `electron` 세션에서만 표시됩니다. 브라우저 세션에서는 표시되지 않습니다. **그룹:** `elements`이므로 먼저 `enable_tools({ groups: ["elements"] })`로 활성화하세요.

| 매개변수            | 타입    | 필수     | 기본값  | 설명                                        |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | 뷰포트에 보이는 요소만 반환                 |
| `includeContainers` | boolean | —        | `false` | 컨테이너 요소(div, section) 포함            |
| `includeBounds`     | boolean | —        | `false` | 바운딩 박스 좌표 포함                       |
| `limit`             | number  | —        | `0`     | 반환할 최대 요소 수(0 = 무제한)             |
| `offset`            | number  | —        | `0`     | 건너뛸 요소 수(페이지네이션)                |

---

### `get_accessibility_tree` {#get_accessibility_tree}

역할, 이름, 선택자가 포함된 접근성 트리를 반환합니다. 필터링과 페이지네이션을 지원합니다. **Electron 세션에서 표시:** [도구 표시 여부](#tool-visibility)의 플랫폼 제한에 따라 `electron` 세션에서만 표시됩니다. 모든 웹 컨텍스트에서 작동하므로 `WDIO_MCP_TOOLS=all`을 사용하면 브라우저 세션에서도 실행되며, 네이티브 iOS와 Android에서는 거부됩니다.

| 매개변수  | 타입     | 필수     | 기본값  | 설명                                                       |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | 반환할 최대 노드 수(0 = 무제한)                            |
| `offset`  | number   | —        | `0`     | 건너뛸 노드 수(페이지네이션)                               |
| `roles`   | string[] | —        | —       | ARIA 역할로 필터링, 예: `["button", "link", "heading"]`    |

## 스크린샷 {#screenshots}

### `get_screenshot` {#get_screenshot}

현재 페이지 또는 화면의 스크린샷을 찍습니다. 모델 컨텍스트 한도(최대 1 MB, 최대 2000px) 내에 들도록 자동으로 크기 조정 및 압축된 base64 인코딩 이미지를 반환합니다.

매개변수 없음. 요소 탐색에는 스크린샷보다 `wdio://session/current/elements`를 우선 사용하세요. 더 빠르고 토큰을 훨씬 적게 사용합니다. 스크린샷은 시각적 검증이나 레이아웃 디버깅에 사용하세요.

## 쿠키 관리 {#cookie-management}

쿠키 도구는 `enable_tools({ groups: ["cookies"] })`를 호출할 때까지 숨겨집니다.

### `get_cookies` {#get_cookies}

현재 세션의 모든 쿠키 또는 이름으로 지정한 단일 쿠키를 반환합니다. **브라우저 전용.**

| 매개변수  | 타입   | 필수     | 설명                                     |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | 쿠키 이름. 모든 쿠키를 반환하려면 생략하세요. |

---

### `set_cookie` {#set_cookie}

브라우저 쿠키를 설정합니다. 브라우저가 이미 대상 도메인에 있어야 하며, 다른 도메인의 쿠키는 설정할 수 없습니다. 로그인 과정을 거치지 않고 세션 토큰이나 기능 플래그를 주입하는 데 사용하세요. **브라우저 전용.**

| 매개변수   | 타입                          | 필수     | 설명                                       |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | 쿠키 이름                                  |
| `value`    | string                        | ✓        | 쿠키 값                                    |
| `domain`   | string                        | —        | 쿠키 도메인(기본값은 현재 도메인)          |
| `path`     | string                        | —        | 쿠키 경로(기본값은 `/`)                    |
| `expiry`   | number                        | —        | Unix 타임스탬프(초) 형식의 만료 시간       |
| `httpOnly` | boolean                       | —        | HttpOnly 플래그                            |
| `secure`   | boolean                       | —        | Secure 플래그                              |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | SameSite 속성                              |

---

### `delete_cookies` {#delete_cookies}

모든 쿠키 또는 이름으로 지정한 특정 쿠키를 삭제합니다. **브라우저 전용.**

| 매개변수  | 타입   | 필수     | 설명                                               |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | 삭제할 쿠키 이름. 모든 쿠키를 삭제하려면 생략하세요. |

## 터치 제스처(모바일) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

일치하는 요소에서 `element.tap()`을 호출하거나 절대 화면 좌표를 탭합니다. iOS에서 `click_element`가 무시될 때 사용하세요. 탭은 iOS가 반응하는 네이티브 제스처입니다. **모바일 전용.**

| 매개변수   | 타입   | 필수     | 설명                                         |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | 요소 선택자                                  |
| `x`        | number | —        | 화면 탭의 X 좌표(선택자가 없는 경우)         |
| `y`        | number | —        | 화면 탭의 Y 좌표(선택자가 없는 경우)         |

`selector` 또는 `x`/`y` 좌표 중 하나를 제공하세요.

---

### `swipe` {#swipe}

전체 화면 스와이프 제스처를 수행합니다. 방향은 콘텐츠가 이동하는 방향입니다(예: `"up"`은 목록을 위쪽으로 스크롤). 보이는 범위를 넘어 스크롤할 때 사용하세요. 특정 요소를 이동하려면 `drag_and_drop`을 사용하세요. **모바일 전용.** 브라우저에서는 `scroll`을 사용하세요.

| 매개변수    | 타입                                  | 필수     | 기본값         | 설명                              |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | 스와이프 방향                     |
| `duration`  | number                                | —        | `500`          | 스와이프 지속 시간(ms, 100–5000)  |
| `percent`   | number                                | —        | `0.5` / `0.95` | 스와이프할 화면 비율(0–1)         |

---

### `drag_and_drop` {#drag_and_drop}

요소를 다른 요소나 좌표로 드래그합니다. **모바일 전용.**

| 매개변수         | 타입   | 필수     | 기본값  | 설명                                   |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | 드래그할 소스 요소                     |
| `targetSelector` | string | —        | —       | 드롭할 대상 요소                       |
| `x`              | number | —        | —       | 대상 X 오프셋(targetSelector가 없는 경우) |
| `y`              | number | —        | —       | 대상 Y 오프셋(targetSelector가 없는 경우) |
| `duration`       | number | —        | —       | 드래그 지속 시간(ms, 100–5000)         |

## 컨텍스트 전환(모바일) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

사용 가능한 자동화 컨텍스트와 현재 활성 컨텍스트를 반환합니다. `switch_context` 전에 `NATIVE_APP` 및 `WEBVIEW_*` 대상을 찾는 데 사용하세요. **모바일 전용.**

매개변수 없음.

---

### `switch_context` {#switch_context}

하이브리드 모바일 앱에서 네이티브와 웹뷰 자동화 컨텍스트 간에 전환합니다. 임베디드 웹뷰 안에서 CSS/XPath 선택자를 사용하기 전에 필요합니다. **모바일 전용.**

| 매개변수  | 타입   | 필수     | 설명                                                           |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | 컨텍스트 이름, 예: `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

사용 가능한 컨텍스트 이름은 `get_contexts` 또는 `wdio://session/current/contexts`에서 얻을 수 있습니다.

```js
// 1. 사용 가능한 컨텍스트 확인
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. CSS/XPath를 위해 웹뷰로 전환
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. CSS 선택자로 웹뷰 요소와 상호작용
click_element({ selector: "#login-button" })

// 4. 네이티브 UI를 위해 네이티브로 다시 전환
switch_context({ context: "NATIVE_APP" })
```

## 기기 제어(모바일) {#device-control-mobile}

### `rotate_device` {#rotate_device}

기기를 세로 또는 가로 방향으로 회전하고 OS 회전이 완료될 때까지 기다립니다. 방향에 따라 달라지는 레이아웃을 테스트할 때 사용하세요. **모바일 전용.**

| 매개변수      | 타입                        | 필수     | 설명               |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | 대상 방향          |

---

### `hide_keyboard` {#hide_keyboard}

소프트웨어 키보드를 닫습니다. 텍스트 입력 후 키보드가 다음에 필요한 요소를 가릴 때 호출하세요. 이미 숨겨져 있으면 아무 작업도 하지 않습니다. **모바일 전용.**

매개변수 없음.

---

### `set_geolocation` {#set_geolocation}

세션의 기기 GPS 좌표를 재정의합니다. 웹에서는 `navigator.geolocation`에, 모바일에서는 위치 서비스에 영향을 줍니다. 앱에 위치 권한이 미리 부여되어 있어야 합니다. `enable_tools({ groups: ["device"] })`를 호출할 때까지 숨겨집니다.

| 매개변수    | 타입   | 필수     | 설명                    |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | 위도(−90 ~ 90)          |
| `longitude` | number | ✓        | 경도(−180 ~ 180)        |
| `altitude`  | number | —        | 고도(미터)              |

## 앱 수명 주기(모바일) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

모바일 앱의 현재 수명 주기 상태를 반환합니다. **모바일 전용.**

| 매개변수   | 타입   | 필수     | 설명                                                            |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | iOS 번들 ID 또는 Android 패키지 이름, 예: `"com.example.app"`   |

다음 중 하나를 반환합니다: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## 브라우저 유틸리티 {#browser-utilities}

### `emulate_device` {#emulate_device}

현재 브라우저 세션에서 모바일 또는 태블릿 기기를 에뮬레이션합니다(뷰포트, DPR, user-agent, 터치 이벤트 설정). BiDi가 활성화된 세션이 필요합니다: `start_session({ capabilities: { webSocketUrl: true } })`. **브라우저 전용.** `enable_tools({ groups: ["device"] })`를 호출할 때까지 숨겨집니다.

| 매개변수  | 타입   | 필수     | 설명                                                                                                                    |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | 기기 프리셋 이름(예: `"iPhone 15"`, `"Pixel 7"`). 프리셋 목록을 보려면 생략하세요. 데스크톱 기본값으로 복원하려면 `"reset"`을 전달하세요. |

---

### `execute_script` {#execute_script}

브라우저에서 JavaScript를 실행하거나 Appium을 통해 모바일 명령을 실행합니다.

| 매개변수  | 타입   | 필수     | 설명                                                          |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | JS 코드(브라우저) 또는 `"mobile: pressKey"`와 같은 Appium 명령 |
| `args`    | any[]  | —        | 스크립트 또는 명령에 전달할 인수                              |

**브라우저:** 값을 돌려받으려면 `return`을 사용하세요.

```javascript
// 페이지 제목 가져오기
execute_script({ script: "return document.title" })

// 요소를 화면에 보이도록 스크롤
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**모바일(Appium):** `mobile: <command>` 구문을 사용합니다.

```javascript
// Android 뒤로 가기 키 누르기
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// 앱 활성화 (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// 딥링크 (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

WebDriver BiDi를 통해 웹 확장 프로그램을 설치하고 확장 프로그램 페이지 중 하나를 열어, 다른 도구가 해당 UI를 검사하고 조작할 수 있게 합니다. **브라우저 전용.** BiDi가 활성화된 세션이 필요합니다: `start_session({ capabilities: { webSocketUrl: true } })`. `enable_tools({ groups: ["extensions"] })`를 호출할 때까지 숨겨집니다.

브라우저 드라이버가 MCP 서버의 파일 시스템을 읽을 수 없는 클라우드 또는 원격 세션에서는 `base64` 형식을 사용하세요.

| 매개변수                | 타입                                                  | 필수     | 설명                                                                                         |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | `{ type: "path", path }`(압축 해제된 디렉터리), `{ type: "archivePath", path }`(패키지된 아카이브), `{ type: "base64", value }`(base64 인코딩된 아카이브) 중 하나. 경로는 원격 측 기준입니다 |
| `path`                  | string                                                | ✓        | `options.html` 또는 `popup.html`과 같은 확장 프로그램 내부 페이지. 앞의 슬래시는 무시됩니다  |

```js
// 압축 해제된 확장 프로그램을 설치하고 옵션 페이지 열기
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Electron 도구는 `start_session({ platform: "electron" })`으로 시작한 Electron 세션에서만 실행됩니다. 이러한 세션이 활성 상태일 때만 목록에 표시됩니다.

### `execute_electron_script` {#execute_electron_script}

Electron API에 접근할 수 있는 Electron 메인 프로세스에서 JavaScript를 실행합니다. 권한이 있는 코드 실행이므로 신뢰할 수 있는 스크립트에만 사용하세요. **Electron 전용.**

| 매개변수  | 타입   | 필수     | 설명                                                                                                         |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | JavaScript 본문. `electron`은 Electron API를, `args`는 전달된 값을 제공하며, `return`으로 결과를 돌려보냅니다 |
| `args`    | any[]  | —        | 스크립트에서 `args[0]`, `args[1]` 등으로 사용할 수 있는 값                                                   |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

실행 중인 Electron 앱을 통해 딥링크를 트리거합니다. 세션이 `electronDeeplinkScheme`으로 시작되어 있어야 하며, URL의 스킴이 이와 일치해야 합니다. Windows와 Linux에서 딥링크를 사용하려면 패키지된 바이너리가 필요합니다. **Electron 전용.**

| 매개변수  | 타입   | 필수     | 설명                                                                               |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | `myapp://route/settings`와 같은 딥링크 URI. 세션의 스킴을 사용하는 유효한 URL이어야 합니다 |

## 모킹 {#mocking}

모킹은 이를 생성한 세션 범위로 한정됩니다. 세 가지 모킹 도구는 `enable_tools({ groups: ["mocks"] })`를 호출할 때까지 숨겨집니다. 모킹은 `mockType`으로 선택하여 브라우저 또는 Electron API를 대상으로 합니다. `mockType`은 WebDriver 세션에서는 기본값이 `browser`이며, Electron 세션에서는 필수입니다. Appium 세션은 모킹을 지원하지 않습니다.

| 매개변수     | 타입                    | 필수                      | 설명                                                                              |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Electron 세션            | 생성하거나 읽을 모킹 종류. WebDriver 세션에서는 기본값이 `browser`입니다          |
| `apiName`    | string                  | `electron` 모킹           | `dialog`, `app`, `clipboard`와 같은 Electron API 모듈                             |
| `funcName`   | string                  | `electron` 모킹           | `showOpenDialog` 또는 `getName`과 같은 API 함수                                   |
| `url`        | string                  | `browser` 모킹            | `**/api/todos`와 같이 가로챌 URL glob                                             |
| `method`     | string                  | —                         | 브라우저 모킹 전용: `get`과 같은 요청 메서드 필터                                 |

### `mock` {#mock}

세션 범위의 모킹을 구성합니다. 브라우저 모킹은 `url`과 일치하는 네트워크 요청을 가로챕니다. `capabilities: { webSocketUrl: true }`로 시작한 BiDi 활성화 세션이 필요합니다. Electron 모킹은 메인 프로세스의 Electron API 함수를 대체하며 Electron 세션이 필요합니다.

관찰만 하려면 `behavior`를 생략하세요. 그러면 모킹은 일치하는 요청을 변경하지 않고 기록하며, `get_mock_calls`로 이를 읽을 수 있습니다. 기존 모킹은 `behavior` 없이 `mock`을 다시 호출해도 구성된 동작을 유지하므로, 관찰 전용으로 되돌리려면 `action: "reset"`과 함께 `manage_mock`을 사용하세요.

| 매개변수     | 타입                                                                                                              | 필수     | 기본값                                               | 설명                                                                                                                                                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), or `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (browser) | — | Electron: `mockReturnValue`. 브라우저: 없음(관찰) | 모킹의 동작. `Once` 동작은 다음 일치하는 호출에만 적용됩니다          |
| `value`      | any JSON                                                                                                          | —        | —                                                    | Electron: 반환, resolve 또는 reject할 값. 브라우저 `respond`: 응답 본문으로 필수(빈 본문은 `""`). 브라우저 `redirect`: 대상 URL로 필수. `abort`와 관찰 시에는 생략하세요 |
| `statusCode` | number                                                                                                            | —        | —                                                    | 브라우저 `respond` 동작 전용: 응답 상태 코드                                                                                                           |
| `headers`    | object of strings                                                                                                 | —        | —                                                    | 브라우저 `respond` 동작 전용: 응답 헤더 재정의                                                                                                         |

반복 호출해도 호출 기록은 유지됩니다. 대기 중인 `Once` 값은 이후의 `Once` 호출에도 유지되지만, 이후의 지속 동작(`respond`, `abort`, `redirect`, `mockResolvedValue`와 같은 `Once`가 아닌 동작)은 대기열을 대체합니다.

```js
// API에 대한 모든 요청을 변경 없이 관찰
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// API에 대한 GET 요청에 빈 목록으로 응답
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Electron 세션에서 다음 dialog.showOpenDialog 호출이 취소된 것으로 resolve되도록 설정
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

`mock`과 동일한 대상 필드를 사용하여 모킹에 기록된 모든 호출의 인수를 읽습니다. `{ "calls": [...], "callCount": n }`을 JSON으로 반환합니다. 해당 대상에 대한 모킹이 아직 없으면 실패합니다. **읽기 전용.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

`mock`과 동일한 대상 필드를 사용하여 기존 모킹을 관리합니다. `action`에 따라 정리 범위가 결정됩니다.

| `action`  | 효과                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | 호출 기록을 제거합니다. 구성된 동작은 그대로 유지됩니다                                                   |
| `reset`   | 호출 기록, 구성된 동작, 대기 중인 `Once` 값을 제거합니다. 모킹은 계속 관찰합니다                          |
| `restore` | 원래 동작을 복원하고 모킹을 해제합니다. 이후 `mock`을 호출하면 다시 생성됩니다                            |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## 클라우드 제공자 {#cloud-providers}

### `list_apps` {#list_apps}

클라우드 제공자(BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage 또는 Digital.ai Applications)에 업로드된 앱을 나열합니다. 환경에서 제공자별 자격 증명을 읽습니다. 세션이 필요 없으며 `enable_tools({ groups: ["cloud-apps"] })`를 호출할 때까지 숨겨집니다.

| 매개변수           | 타입                                                                                       | 필수     | 기본값           | 설명                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | 클라우드 제공자                                                             |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | 정렬 순서                                                                   |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (BrowserStack 전용) 조직 내 모든 사용자가 업로드한 앱 나열                   |
| `limit`            | number                                                                                     | —        | `20`             | 최대 결과 수. `organizationWide`가 `true`일 때 적용됩니다                   |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs 리전                                                             |

```js
// 각 제공자의 앱 나열
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

로컬 `.apk` 또는 `.ipa`를 클라우드 제공자(BrowserStack, Sauce Labs, TestMu, TestingBot 또는 Digital.ai)에 업로드합니다. `start_session`에서 사용할 앱 URL을 반환합니다. 세션이 필요 없으며 `enable_tools({ groups: ["cloud-apps"] })`를 호출할 때까지 숨겨집니다.

| 매개변수   | 타입                                                                                       | 필수     | 기본값           | 설명                                             |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | 클라우드 제공자                                  |
| `path`     | string                                                                                     | ✓        | —                | `.apk` 또는 `.ipa` 파일의 절대 경로              |
| `customId` | string                                                                                     | —        | —                | 나중에 앱을 참조하기 위한 선택적 사용자 지정 ID  |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs 리전                                  |

```js
// 각 제공자에 업로드
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## 문서 {#documentation}

### `query_docs` {#query_docs}

공식 WebdriverIO 문서를 검색하여 가장 관련성 높은 발췌문을 페이지 제목, 섹션 경로, `path`, 점수와 함께 반환합니다. 코퍼스는 처음 사용할 때 가져와 로컬에 캐시됩니다. 세션이 필요 없고 읽기 전용이며 모든 플랫폼에서 표시됩니다. 결과는 TOON 형식으로 반환됩니다.

문장이 아닌 2~3개의 특징적인 키워드로 검색하세요. `appium setup`, `devtools trace.zip`, `allure reporter`는 각각 올바른 페이지를 첫 번째로 반환하지만, 완전한 질문은 순위를 흐립니다. 단어가 관련 없는 페이지와 겹칠 수도 있습니다. 예를 들어 `wire`는 Wire Protocol과 일치하므로, 검색이 빗나가면 정확한 페이지 제목으로 다시 시도하세요. 검색 대신 둘러보려면 `wdio://docs/index` 리소스에서 모든 페이지 제목과 slug를 읽은 다음, `wdio://docs/page/{slug}`로 한 페이지 전체를 읽으세요.

참고한 모든 페이지의 `path`를 인용하세요.

| 매개변수   | 타입    | 필수     | 기본값  | 설명                                                                               |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2~3개의 특징적인 키워드: API 이름, 구성 키, 페이지 제목 또는 기능                  |
| `limit`    | number  | —        | `5`     | 결과 수(1–20)                                                                      |
| `fullPage` | boolean | —        | `false` | 발췌문 대신 일치하는 페이지 전체 반환                                              |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```