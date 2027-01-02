---
id: configuration
title: 구성
description: "세션, 브라우저, 모바일, 클라우드 제공자, 요소 감지 및 Appium 옵션을 포함하여 WebdriverIO MCP 서버를 구성합니다."
---

이 페이지는 WebdriverIO MCP 서버의 모든 구성 옵션을 설명합니다.

## MCP 서버 구성 {#mcp-server-configuration}

MCP 서버는 구성 파일 또는 명령을 통해 구성됩니다.

### 기본 구성 {#basic-configuration}

MCP 구성 파일(예: `./.mcp.json`)을 편집하고 다음을 추가하세요:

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

## 환경 변수 {#environment-variables}

서버는 자신을 시작하는 환경에서 다음 변수들을 읽습니다.

| 변수                    | 기본값        | 설명                                                                                                                                                                                                                                                                                         |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | 설정 안 됨    | `all`로 설정하면 시작 시부터 모든 도구가 나열됩니다. 기본적으로 현재 세션의 플랫폼에 해당하지 않는 도구와 선택적 그룹에 속한 도구는 일치하는 세션이 시작되거나 클라이언트가 `enable_tools`를 호출할 때까지 숨겨집니다. 도구 목록 변경을 무시하는 클라이언트에는 `all`을 사용하세요.       |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | `start_session`의 기본 `networkLogs` 값: `none`, `failures` 또는 `all`. 호출 시 전달된 `networkLogs` 인수가 이 값을 재정의합니다. 잘못된 값을 지정하면 서버 시작이 실패합니다.                                                                                                              |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | `query_docs` 및 `wdio://docs/*` 리소스에서 사용하는 캐시된 WebdriverIO 문서 코퍼스를 저장하는 디렉토리입니다.                                                                                                                                                                               |
| `APPIUM_URL`            | `127.0.0.1`   | 로컬 Appium 서버의 호스트 이름(스킴 제외)입니다.                                                                                                                                                                                                                                             |
| `APPIUM_URL_PORT`       | `4723`        | 로컬 Appium 서버의 포트입니다.                                                                                                                                                                                                                                                               |
| `APPIUM_PATH`           | `/`           | 로컬 Appium 서버의 기본 경로입니다.                                                                                                                                                                                                                                                          |
| `APPIUM_PROTOCOL`       | `http`        | 로컬 Appium 서버의 프로토콜입니다.                                                                                                                                                                                                                                                           |

`start_session`의 `appiumConfig`는 해당 세션에 대해 `APPIUM_*` 값을 재정의합니다.

## 세션 옵션 {#session-options}

모든 세션 옵션은 `start_session` 도구에 전달됩니다. 브라우저 및 모바일 세션을 위한 단일 통합 도구가 있으며, `platform` 매개변수가 세션 유형을 결정합니다.

### 공통 옵션 {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

자동화할 플랫폼입니다. `"electron"`에 대해서는 [Electron 세션 옵션](#electron-session-options)을 참조하세요.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

세션이 실행되는 위치입니다. 원격 장치에는 클라우드 제공자 이름을 사용하세요. 각 제공자는 자체 환경 변수가 필요합니다. 모든 W3C WebDriver 엔드포인트에는 `external`을 사용하세요. 자세한 내용은 [클라우드 제공자](./cloud-providers)를 참조하세요.

</Option>
## 브라우저 세션 옵션 {#browser-session-options}

`platform: "browser"` 세션을 위한 옵션입니다.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

실행할 브라우저입니다.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

브라우저 버전입니다. 클라우드 제공자 전용입니다(기본값: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

클라우드 제공자 브라우저 세션의 운영 체제입니다. 값은 제공자 고유 형식이며 변경 없이 그대로 전달됩니다. [운영 체제 값](./cloud-providers#operating-system-values)을 참조하세요.

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

브라우저를 헤드리스 모드(보이는 창 없음)로 실행합니다. 브라우저를 보려면 `false`로 설정하세요.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **범위:** `400` - `3840`

초기 브라우저 창 너비(픽셀)입니다.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **범위:** `400` - `2160`

초기 브라우저 창 높이(픽셀)입니다.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

브라우저 시작 직후 이동할 URL입니다. `start_session`을 호출한 후 `navigate`를 별도로 호출하는 것보다 효율적입니다.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

새 Chrome 인스턴스를 실행하는 대신 기존 Chrome 인스턴스에 연결합니다. `launch_chrome` 이후에 CDP를 통해 연결할 때 사용하세요.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Chrome 원격 디버깅 연결 구성입니다. `attach: true`일 때만 적용됩니다.

</Option>
## 모바일 세션 옵션 {#mobile-session-options}

`platform: "ios"` 또는 `platform: "android"` 세션을 위한 옵션입니다.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

장치, 시뮬레이터 또는 에뮬레이터의 이름입니다.

**예시:**
-   iOS 시뮬레이터: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Android 에뮬레이터: `"Pixel 7"`, `"Nexus 5X"`
-   실제 장치: 시스템에 표시되는 장치 이름

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

장치/시뮬레이터/에뮬레이터의 OS 버전입니다(예: iOS의 경우 `"18.0"`, Android의 경우 `"14"`).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

자동화 드라이버입니다. 기본값은 iOS의 경우 `XCUITest`, Android의 경우 `UiAutomator2`입니다.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

고유 장치 식별자(Unique Device Identifier)입니다. 실제 iOS 장치에 필요합니다(40자 식별자).

**UDID 찾기:**
-   **iOS:** 장치를 연결하고 Finder를 연 다음 장치 클릭 → 일련 번호(클릭하면 UDID가 표시됨)
-   **Android:** 터미널에서 `adb devices` 실행

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

설치하고 실행할 애플리케이션 파일의 경로입니다.

**지원되는 형식:**
-   iOS 시뮬레이터: `.app` 디렉토리
-   iOS 실제 장치: `.ipa` 파일
-   Android: `.apk` 파일

`appPath`를 제공하거나, 이미 실행 중인 앱에 연결하려면 `noReset: true`를 설정해야 합니다.

</Option>
### `app` {#app}

<Option type="string" required="No">

클라우드 제공자 앱 URL(BrowserStack의 경우 `bs://...`, Sauce Labs의 경우 `storage:filename=`, TestMu의 경우 `lt://...`, TestingBot의 app_url, Digital.ai의 경우 `cloud:<name>`) 또는 `customId`입니다. 클라우드 모바일 세션에서 `appPath` 대신 사용됩니다.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

앱 실행 시 대기할 액티비티입니다. 지정하지 않으면 앱의 메인/런처 액티비티가 사용됩니다.

**예시:** `"com.example.app.MainActivity"`

</Option>
### 세션 상태 옵션 {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

세션 간에 앱 상태를 보존합니다. `true`인 경우:
-   앱 데이터가 보존됩니다(로그인 상태, 환경설정 등)
-   세션이 닫히는 대신 **분리(detach)**됩니다(앱이 계속 실행됨)
-   `appPath` 없이 이미 실행 중인 앱에 연결하는 데 사용할 수 있습니다

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

세션 전에 앱을 완전히 초기화합니다:
-   iOS: 앱을 제거한 후 다시 설치합니다
-   Android: 앱 데이터와 캐시를 지웁니다

앱 상태를 완전히 보존하려면 `noReset: true`와 함께 `fullReset: false`를 설정하세요.

</Option>
### 세션 타임아웃 {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Appium이 세션을 종료하기 전에 새 명령을 기다리는 시간(초)입니다. 더 긴 디버깅 세션을 위해서는 값을 늘리세요.

</Option>
### 자동 처리 {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

설치/실행 시 앱 권한(카메라, 마이크, 위치 등)을 자동으로 부여합니다.

:::note Android 전용
이 옵션은 주로 Android에 영향을 미칩니다. iOS 권한은 시스템 제한으로 인해 다른 방식으로 처리해야 합니다.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

자동화 중 시스템 알림(대화 상자)을 자동으로 수락합니다("알림을 허용하시겠습니까?" 등).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

시스템 알림을 수락하는 대신 닫습니다. `true`인 경우 `autoAcceptAlerts`보다 우선합니다.

</Option>
### Appium 서버 연결 {#appium-server-connection}

`appiumConfig`를 사용하여 세션별로 Appium 서버 연결을 재정의할 수 있습니다:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Appium 서버 연결입니다. 기본값은 `APPIUM_*` 환경 변수이며, 이 변수들이 설정되지 않은 경우 `{ host: "127.0.0.1", port: 4723, path: "/" }`입니다.

</Option>
## Electron 세션 옵션 {#electron-session-options}

`platform: "electron"` 세션을 위한 옵션입니다. Electron은 로컬에서만 실행되며(`provider: "local"`), 서버가 수명 주기를 관리합니다. Electron 세션은 연결(attach)할 수 없으며, `close_session`으로 분리(detach)할 수 없습니다.

`electronRootDir`을 사용하거나, `appBinaryPath` 또는 `appEntryPoint`가 포함된 `wdio:electronServiceOptions`를 담은 `capabilities`를 사용하여 세션이 앱을 가리키도록 지정하세요.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Electron Builder 또는 Forge 구성을 찾는 데 사용되는 프로젝트 루트입니다. `capabilities`에서 `appBinaryPath` 또는 `appEntryPoint`와 함께 `wdio:electronServiceOptions`를 설정하지 않는 한 필수입니다.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

`trigger_electron_deeplink`가 사용하는 콜론 없는 URI 스킴(예: `myapp`)입니다. 소문자로 저장됩니다.

</Option>
## 클라우드 제공자 옵션 {#cloud-provider-options}

### 자격 증명 {#credentials}

각 클라우드 제공자는 자체 환경 변수가 필요합니다:

| 제공자       | 사용자 이름 변수             | 액세스 키 변수            |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (호스트) | `DIGITALAI_ACCESS_KEY`    |

MCP 서버를 시작하기 전에 이 변수들을 설정하세요.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Sauce Labs 데이터 센터 리전입니다. 다른 제공자에서는 무시됩니다.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

클라우드 제공자 세션에 대한 로컬 터널 라우팅을 활성화합니다(localhost, 스테이징 환경, 내부 서비스 접근). BrowserStack, Sauce Labs, TestMu, TestingBot만 터널을 시작하며, Digital.ai는 터널을 지원하지 않으므로 이 플래그는 효과가 없습니다.

-   `true` — 세션 전에 터널을 자동으로 시작하고 종료 시 중지합니다
-   `"external"` — 터널이 이미 외부에서 실행 중입니다. 제공자에 맞는 플래그만 설정합니다

`true`를 사용하기 전에 OS 및 아키텍처별 설정 지침을 확인하려면 제공자의 local-binary 리소스(`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` 또는 `wdio://testingbot/local-binary`)를 읽으세요.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

터널 식별자 이름입니다. `tunnel: "external"`인 경우 실행 중인 터널과 일치시키기 위해 필요합니다. `tunnel: true`인 경우 제공되지 않으면 고유한 이름이 자동으로 생성됩니다.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

제공자의 대시보드에 표시되는 클라우드 제공자 세션 레이블입니다. BrowserStack, Sauce Labs, TestMu, TestingBot에서 동일하게 작동합니다. Digital.ai는 세션 레이블을, 설정되지 않은 경우 프로젝트 레이블을 테스트 이름으로 사용하며, `build`는 전송되지 않습니다.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

트레이스 기록을 활성화합니다. 세션이 종료되거나 이후의 `start_session`이 세션을 대체하면, 서버는 작업 디렉토리의 `.trace/`에 `<timestamp>-<id8>.zip` 이름으로 Playwright 호환 zip 파일을 작성합니다. `<timestamp>`는 `:`와 `.`가 `-`로 대체된 ISO 시간이며, `<id8>`은 세션 ID의 처음 8자입니다. [트레이스 보기](#viewing-traces)를 참조하세요.

</Option>
## 요소 감지 옵션 {#element-detection-options}

`get_elements` 도구를 위한 옵션입니다.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

현재 뷰포트에 보이는 요소만 반환합니다. 긴 페이지에서 결과를 줄이려면 `true`로 설정하세요.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

결과에 컨테이너/레이아웃 요소를 포함합니다:

**Android 컨테이너:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**iOS 컨테이너:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

응답에 요소 경계 상자 좌표(x, y, width, height)를 포함합니다.

</Option>
### 페이지네이션 {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

반환할 최대 요소 수입니다.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

결과를 반환하기 전에 건너뛸 요소 수입니다.

**예시:** 21–40번째 요소 가져오기:
```text
Get elements with limit 20 and offset 20
```

</Option>
## 접근성 트리 옵션 {#accessibility-tree-options}

`get_accessibility_tree` 도구를 위한 옵션이며, 이 도구는 Electron 세션에서만 나열됩니다. 브라우저는 `snapshot`을 사용합니다.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

반환할 최대 노드 수입니다.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

페이지네이션을 위해 건너뛸 노드 수입니다.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

특정 접근성 역할로 필터링합니다.

**일반적인 역할:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**예시:** 버튼과 링크만 가져오기:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## 스크린샷 {#screenshot}

`get_screenshot` 도구는 매개변수를 받지 않습니다. 스크린샷은 자동으로 처리됩니다:

| 최적화        | 값       | 설명                                              |
| ------------- | -------- | ------------------------------------------------- |
| 최대 크기     | 2000px   | 2000px보다 큰 이미지는 축소됩니다                 |
| 최대 파일 크기 | 1MB      | 이미지는 1MB 미만으로 압축됩니다                  |
| 형식          | PNG/JPEG | 최대 압축의 PNG, 크기 때문에 필요한 경우 JPEG     |

## 트레이스 보기 {#viewing-traces}

`wdio-show-trace`는 `@wdio/mcp` 패키지의 bin입니다. 하나의 트레이스 zip을 로컬 포트에서 제공하고 [player.vibium.dev](https://player.vibium.dev)의 트레이스 뷰어에서 엽니다.

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

경로를 지정하지 않으면 수정 시간 기준으로 `./.trace`에서 가장 최신의 `.zip`을 엽니다. 서버를 중지하려면 Ctrl+C를 누르세요.

## 세션 동작 {#session-behavior}

### 세션 유형 {#session-types}

| 유형       | 설명                 | 자동 분리                                 |
| ---------- | -------------------- | ----------------------------------------- |
| `browser`  | 브라우저 세션        | 아니요                                    |
| `electron` | Electron 앱 세션     | 아니요                                    |
| `ios`      | iOS 앱 세션          | 예 (`noReset: true`이거나 `appPath`가 없는 경우) |
| `android`  | Android 앱 세션      | 예 (`noReset: true`이거나 `appPath`가 없는 경우) |

### 이름 지정 세션 {#named-sessions}

서버는 여러 세션을 동시에 실행할 수 있습니다. 모든 세션에는 세션 ID가 있으며, 이름을 가질 수도 있습니다.

-   `start_session` 또는 `attach_session`에서 세션에 `name`을 지정하세요. 이름은 활성 세션들 사이에서 고유해야 합니다.
-   `onExisting: "close"`(기본값)는 활성 세션을 대체합니다. `onExisting: "keep"`은 기존 세션을 계속 실행 상태로 둡니다. 유지된 세션은 기본 세션이 이미 존재하는 경우 기본 세션이 되지 않으므로, 이름으로 대상을 지정하세요.
-   모든 도구에 `session`(이름 또는 세션 ID)을 전달하여 해당 세션을 대상으로 지정할 수 있습니다. 지정하지 않으면 도구는 기본 세션에서 동작합니다.
-   대상을 지정한 호출의 결과, 또는 둘 이상의 세션이 활성 상태일 때의 모든 호출 결과는 `[session: <name> (<id8>)]`로 시작합니다. 이름 없는 세션은 `[session: <id8>]`로 표시됩니다.
-   세션의 플랫폼에 해당하지 않는 도구는 해당 세션에 대해 오류를 반환합니다.
-   이름은 서버 프로세스가 실행되는 동안에만 유지됩니다.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### 분리 vs 종료 {#detach-vs-close}

| 동작       | `detach: false` (종료)       | `detach: true` (분리)                        |
| ---------- | ---------------------------- | -------------------------------------------- |
| 브라우저   | 브라우저를 완전히 닫습니다   | 브라우저를 계속 실행하고 WebDriver 연결을 끊습니다 |
| 모바일 앱  | 앱을 종료합니다              | 현재 상태로 앱을 계속 실행합니다             |
| 사용 사례  | 다음 세션을 위한 깨끗한 상태 | 상태 보존, 수동 검사                         |

## 성능 고려 사항 {#performance-considerations}

### 브라우저 자동화 {#browser-automation}

-   **헤드리스 모드**는 더 빠르지만 시각적 요소를 렌더링하지 않습니다
-   **작은 창 크기**는 스크린샷 캡처 시간을 줄입니다
-   **요소 감지**는 단일 스크립트 실행으로 최적화되어 있습니다
-   **스크린샷 최적화**는 효율적인 처리를 위해 이미지를 1MB 미만으로 유지합니다

### 모바일 자동화 {#mobile-automation}

-   **XML 페이지 소스 파싱**은 HTTP 호출을 2회만 사용합니다(기존 요소 쿼리의 경우 600회 이상)
-   **Accessibility ID 선택자**가 가장 빠르고 안정적입니다
-   **XPath 선택자**는 가장 느리므로 최후의 수단으로만 사용하세요
-   **페이지네이션**(`limit` 및 `offset`)은 요소가 많은 화면에서 토큰 사용량을 줄여줍니다

### 토큰 사용 팁 {#token-usage-tips}

| 설정                       | 효과                                                |
| -------------------------- | --------------------------------------------------- |
| `inViewportOnly: true`     | 화면 밖 요소를 필터링하여 응답 크기를 줄입니다      |
| `includeContainers: false` | 레이아웃 요소(ViewGroup 등)를 제외합니다            |
| `includeBounds: false`     | x/y/width/height 데이터를 생략합니다                |
| 페이지네이션과 함께 `limit` 사용 | 요소를 한 번에 모두 처리하는 대신 배치로 처리합니다 |

## Appium 서버 설정 {#appium-server-setup}

모바일 자동화를 사용하기 전에 Appium이 올바르게 구성되어 있는지 확인하세요.

### 기본 설정 {#basic-setup}

```sh
# Appium을 전역으로 설치
npm install -g appium

# 드라이버 설치
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# 서버 시작
appium
```

### 사용자 지정 서버 구성 {#custom-server-configuration}

```sh
# 사용자 지정 호스트 및 포트로 시작
appium --address 0.0.0.0 --port 4724

# 로깅과 함께 시작
appium --log-level debug

# 특정 기본 경로로 시작
appium --base-path /wd/hub
```

### 설치 확인 {#verify-installation}

```sh
# 설치된 드라이버 확인
appium driver list --installed

# Appium 버전 확인
appium --version

# 연결 테스트
curl http://localhost:4723/status
```

## 구성 문제 해결 {#troubleshooting-configuration}

### MCP 서버가 시작되지 않음 {#mcp-server-not-starting}

1. npm/npx가 설치되어 있는지 확인하세요: `npm --version`
2. 수동으로 실행해 보세요: `npx @wdio/mcp`
3. 하네스의 로그에서 오류를 확인하세요

### Appium 연결 문제 {#appium-connection-issues}

1. Appium이 실행 중인지 확인하세요: `curl http://localhost:4723/status`
2. `start_session`의 `appiumConfig`가 Appium 서버 설정과 일치하는지 확인하세요
3. 방화벽이 Appium 포트에서의 연결을 허용하는지 확인하세요

### 세션이 시작되지 않음 {#session-wont-start}

1. **브라우저:** 대상 브라우저가 설치되어 있는지 확인하세요
2. **iOS:** Xcode와 시뮬레이터를 사용할 수 있는지 확인하세요
3. **Android:** `ANDROID_HOME`을 확인하고 에뮬레이터가 실행 중인지 확인하세요
4. 자세한 오류 메시지는 Appium 서버 로그를 검토하세요

### 세션 타임아웃 {#session-timeouts}

디버깅 중에 세션이 타임아웃되는 경우:
1. 세션을 시작할 때 `newCommandTimeout`을 늘리세요
2. 세션 간 상태를 보존하려면 `noReset: true`를 사용하세요
3. 앱을 계속 실행하려면 종료 시 `detach: true`를 사용하세요