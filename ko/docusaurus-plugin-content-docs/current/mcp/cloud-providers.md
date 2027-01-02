---
id: cloud-providers
title: 클라우드 제공업체
description: "자격 증명, 앱 업로드, 터널 및 리포팅을 포함하여 클라우드 디바이스 팜에서 WebdriverIO MCP 브라우저 및 모바일 세션을 실행합니다."
---

WebdriverIO MCP 서버는 클라우드 디바이스 팜에서 브라우저 및 모바일 자동화 세션을 실행하는 기능을 기본적으로 지원합니다. 로컬 드라이버, 에뮬레이터 또는 시뮬레이터가 필요하지 않습니다. 다섯 가지 클라우드 제공업체가 지원됩니다:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate)(브라우저) 및 [App Automate](https://www.browserstack.com/app-automate)(모바일 앱)
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) 실제 디바이스 클라우드 및 가상 브라우저
- **TestMu AI (이전 명칭 LambdaTest)** — [TestMu AI](https://www.testmuai.com) 실제 디바이스 및 브라우저 클라우드
- **TestingBot** — [TestingBot](https://testingbot.com) 실제 디바이스 클라우드 및 브라우저 그리드
- **Digital.ai Testing** — 자체 Digital.ai 클라우드 호스트에서의 브라우저 및 모바일 세션

다섯 제공업체 모두 동일한 워크플로를 공유합니다: 자격 증명을 설정하고, 필요한 경우 모바일 앱을 업로드한 다음, 제공업체 이름과 함께 `start_session`을 호출합니다. 터널 지원 및 리포팅 레이블과 같은 차이점은 제공업체별 참고 사항에 나열되어 있습니다. 그 외 W3C WebDriver 엔드포인트의 경우 [외부 제공업체](#external-provider)를 참조하세요.

## 사전 요구 사항 {#prerequisites}

MCP 서버를 시작하기 전에 자격 증명을 환경 변수로 설정하세요:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| 제공업체     | 사용자 이름 변수             | 액세스 키 변수            | 확인 위치                                                          |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [계정 설정](https://www.browserstack.com/accounts/settings)        |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [사용자 설정](https://app.saucelabs.com/user-settings)             |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [계정 설정](https://accounts.lambdatest.com/detail/profile)        |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [계정 설정](https://testingbot.com/membership)                     |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (호스트) | `DIGITALAI_ACCESS_KEY`  | Digital.ai Testing 계정                                            |

## 브라우저 자동화 {#browser-automation}

`start_session`에서 `provider`를 설정하여 모든 클라우드 제공업체에서 브라우저 세션을 실행할 수 있습니다:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

모든 제공업체는 `browser`로 `"chrome"`, `"firefox"`, `"edge"`, `"safari"`를 지원합니다. `os` / `osVersion`을 생략하면 제공업체가 적절한 기본값(일반적으로 브라우저 세션의 경우 최신 Linux)을 사용합니다.

### 운영 체제 값 {#operating-system-values}

`os`와 `osVersion`은 변경 없이 그대로 제공업체에 전달되므로, 해당 제공업체의 API와 문서에서 사용하는 이름을 사용하세요. 이 값들은 제공업체 고유의 값이며 제공업체 간에 정규화되지 않습니다:

| 제공업체     | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | Digital.ai 클라우드에 나열된 이름 사용    | `os: "Windows"`, `osVersion: "11"` |

BrowserStack은 `os`와 `osVersion`을 별도의 capability로 전송합니다. Sauce Labs, TestMu, TestingBot 및 Digital.ai는 이 둘을 공백으로 연결하여 하나의 플랫폼 이름으로 만들므로, `macOS`와 `15`는 `macOS 15`가 됩니다. 빈 `osVersion`은 제외됩니다.

### Sauce Labs 리전 {#sauce-labs-regions}

Sauce Labs는 여러 데이터 센터 리전을 지원합니다. `start_session`에서 `region` 매개변수를 설정하세요:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

지원되는 값: `"us-west-1"`, `"eu-central-1"`(기본값), `"apac-southeast-1"`.

## 모바일 앱 자동화 {#mobile-app-automation}

모바일 워크플로는 세 단계로 구성되며, 모든 제공업체에서 동일합니다:

### 1단계: 앱 업로드 {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

각각은 `start_session`에서 사용할 앱 참조를 반환합니다:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: 업로드 시 반환된 `tb://…` `app_url`을 그대로 사용
- Digital.ai: `cloud:<name>`

업로드 간에 안정적인 참조를 위해 선택적으로 `customId`를 설정할 수 있습니다:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Sauce Labs의 경우, 스토리지 리전에 맞게 `region`을 추가하세요(기본값 `"eu-central-1"`).

### 2단계: 사용 가능한 앱 목록 조회 {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

모든 제공업체에 공통인 선택적 매개변수:
- `sortBy`: `"app_name"` 또는 `"uploaded_at"`(기본값)
- `limit`: 최대 결과 수(기본값 20)

BrowserStack은 조직의 모든 업로드를 나열하는 `organizationWide: true`도 지원합니다. Sauce Labs는 `region`을 허용합니다.

### 3단계: 세션 시작 {#step-3-start-the-session}

`upload_app`에서 받은 앱 참조 또는 `customId`를 사용하세요:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## 로컬 터널 {#local-tunnel}

BrowserStack, Sauce Labs, TestMu 및 TestingBot은 클라우드 세션이 로컬 머신의 서버(localhost, 스테이징 환경, 내부 서비스)에 접근할 수 있도록 로컬 터널을 지원합니다. Digital.ai는 터널을 지원하지 않으며, `provider: "digitalai"` 또는 `provider: "external"`에서는 `tunnel`이 아무런 효과가 없습니다.

MCP 서버는 모든 제공업체에서 동일하게 작동하는 **통합 `tunnel` 매개변수**를 사용합니다:

### 자동 관리 터널 (권장) {#auto-managed-tunnel-recommended}

MCP 서버가 터널을 자동으로 시작하고 중지합니다:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

`tunnel: true`로 첫 세션을 시작하기 전에 MCP 서버가 터널 바이너리의 다운로드와 실행을 처리합니다. 설정을 수동으로 확인하려면 제공업체의 local-binary 리소스를 읽으세요:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

세션을 닫으면 터널이 자동으로 중지됩니다.

### 외부 터널 {#external-tunnel}

이미 별도의 프로세스에서 터널을 실행 중인 경우:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"`은 터널이 이미 실행 중임을 MCP 서버에 알립니다. 적절한 capability 플래그를 설정하지만 어떤 프로세스도 시작하거나 중지하지 않습니다. 실행 중인 터널과 일치하도록 `tunnelName`을 설정하세요.

### 수동 터널 설정 {#manual-tunnel-setup}

터널을 수동으로 실행하려면 제공업체 및 플랫폼에 해당하는 MCP 리소스에서 설정 지침을 읽으세요. 예시:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

각 리소스는 다운로드 URL, 플랫폼별 명령어 및 데몬 실행 지침을 반환합니다.

## 리포팅 {#reporting}

제공업체 대시보드를 위해 세션에 프로젝트, 빌드 및 세션 레이블을 지정할 수 있습니다. 이는 BrowserStack, Sauce Labs, TestMu 및 TestingBot에서 동일하게 작동합니다. Digital.ai는 세션 레이블을, 설정되지 않은 경우 프로젝트 레이블을 테스트 이름으로 사용하며, `build`는 전송되지 않습니다.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

세션은 제공업체 대시보드에서 지정된 프로젝트와 빌드 아래에 표시됩니다:
- BrowserStack: [Automate 대시보드](https://automate.browserstack.com)
- Sauce Labs: [테스트 결과](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Automation 대시보드](https://automation.lambdatest.com)
- TestingBot: [테스트 결과](https://testingbot.com/members)

## 제공업체별 참고 사항 {#provider-specific-notes}

### BrowserStack {#browserstack}

- 브라우저 세션: `os`는 `"Windows"` 또는 `"OS X"`를 허용합니다. Windows 버전: `"10"`, `"11"`. macOS 버전: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- 앱 관리 API: `list_apps`에서 `organizationWide: true`를 사용하면 팀의 모든 업로드를 나열합니다.

### Sauce Labs {#sauce-labs}

- **리전이 중요합니다.** 기본 리전은 `eu-central-1`입니다. 계정이 다른 리전에 있다면 `start_session`, `list_apps`, `upload_app`에서 `region`을 일치하도록 설정하세요.
- 모바일 세션은 `automationName`(`"XCUITest"` 또는 `"UiAutomator2"`)을 지원하며, 플랫폼별로 적절한 기본값이 적용됩니다.
- `SAUCE_REGION`은 `wdio://saucelabs/local-binary`가 반환하는 시작 명령의 리전만 변경합니다(기본값 `eu-central-1`). `start_session`의 리전은 설정하지 않으므로, 이를 위해서는 `region`을 전달하세요.
- Sauce Connect 터널은 `saucelabs` npm 패키지를 통해 자동으로 관리됩니다. `tunnel: true`에는 외부 바이너리가 필요하지 않습니다.

### TestMu {#testmu}

- `start_session`, `list_apps`, `upload_app`에서 제공업체 이름은 `"testmu"`입니다.
- 브라우저 세션은 `hub.lambdatest.com`에, 모바일 세션은 `mobile-hub.lambdatest.com`에 연결되며, 이는 자동으로 처리됩니다.
- 터널은 `@lambdatest/node-tunnel` npm 패키지를 통해 자동으로 관리됩니다.
- 모바일 앱 관리는 Android와 iOS 앱을 별도의 API 호출로 가져온 다음 결과를 병합합니다.

### TestingBot {#testingbot}

- `start_session`, `list_apps`, `upload_app`에서 제공업체 이름은 `"testingbot"`입니다.
- 브라우저 및 모바일 세션 모두 포트 443의 `hub.testingbot.com`에 연결됩니다(자동으로 처리됨).
- 자격 증명은 `TESTINGBOT_KEY`와 `TESTINGBOT_SECRET`을 사용합니다(다른 제공업체처럼 사용자 이름/액세스 키 쌍이 아님).
- 터널은 `testingbot-tunnel-launcher` npm 패키지를 통해 자동으로 관리됩니다(Java 11+ 필요).
- 리전 매개변수가 없습니다 — TestingBot의 허브는 글로벌입니다.
- 모바일 브라우저/에뮬레이터 모드가 지원됩니다: `app` 대신 `browser` 이름(예: `"chrome"`)과 함께 `platform: "android"` 또는 `"ios"`를 설정하세요.

### Digital.ai {#digitalai}

- **호스트.** `DIGITALAI_CLOUD_URL`은 클라우드 호스트입니다. 스킴, 끝의 `/wd/hub`, 끝의 슬래시는 제거되므로 `https://cloud.example.com`과 `cloud.example.com` 모두 사용할 수 있습니다. 세션은 포트 443의 `https://<host>/wd/hub`에 연결됩니다.
- **자격 증명.** 세션은 `DIGITALAI_ACCESS_KEY`를 액세스 키 capability로 전송합니다. `list_apps`와 `upload_app`은 이를 Bearer 토큰으로 전송합니다.
- **브라우저 세션.** capability는 평면 구조입니다: `digitalai:accessKey`, `browserName`, `digitalai:osName`. `edge`는 `MicrosoftEdge`로 전송됩니다. `digitalai:osName`은 `os`와 `osVersion`을 연결하므로, `os: "Windows"`와 `osVersion: "11"`은 `Windows 11`이 됩니다. `digitalai:testName`은 `reporting.session`에서 가져오며, 없으면 `reporting.project`를 사용합니다.
- **모바일 세션.** Digital.ai capability는 `digitalai:options`(`accessKey`, `testName`, `deviceQuery`) 아래에 중첩됩니다. 제공업체는 `platformName`, `appium:automationName`(`automationName`을 전달하지 않는 한 iOS는 `XCUITest`, Android는 `UiAutomator2`), `appium:newCommandTimeout`(기본값 300)을 설정합니다. Appium 버전은 `start_session`이 아닌 Digital.ai 프로젝트에서 설정됩니다.
- **디바이스.** 디바이스를 지정하려면 `deviceQuery`를 전달하세요. 전달하지 않으면 제공업체가 `platformVersion`과 `deviceName`으로 쿼리를 생성합니다(예: `@os='android' and @version='14' and @name='Pixel 7'`). 둘 다 없으면 쿼리가 전송되지 않습니다. 기본적으로 실제 디바이스가 매칭되며, `deviceQuery: "@emulator='true'"`는 에뮬레이터를 선택합니다.
- **앱.** `upload_app` 또는 `list_apps`에서 받은 `app: "cloud:<name>"`을 전달하세요. 모바일 플랫폼에서 `browser`를 설정하면 세션이 모바일 브라우저 모드로 실행되며 앱이 필요하지 않습니다.
- **앱 및 목록 조회.** `list_apps`와 `upload_app`은 `provider: "digitalai"`를 지원합니다. `organizationWide`와 `region`은 적용되지 않습니다.
- **터널 없음.** Digital.ai에서는 `tunnel`이 아무런 효과가 없습니다.
- **리포팅.** 세션을 닫을 때 제공업체가 클라우드에서 테스트를 Passed 또는 Failed로 표시합니다. Digital.ai가 리포트 URL을 반환하면 `start_session`이 이를 `Report: <url>`로 표시합니다.
- **종료.** 세션은 자동으로 분리(detach)되지 않으며, `close_session`으로 종료됩니다.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## 외부 제공업체 {#external-provider}

`provider: "external"`은 Selenium Grid나 독립 실행형 드라이버와 같은 모든 W3C WebDriver 엔드포인트에서 브라우저 세션을 실행합니다. 서버는 엔드포인트에 연결하고 `capabilities`를 전송합니다. 아무것도 시작, 중지하거나 터널링하지 않습니다.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **엔드포인트.** 기본값은 `http://127.0.0.1:4445/`입니다. 각 `webdriverConfig` 필드는 각자의 기본값으로 대체됩니다: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **브라우저.** `browser`의 기본값은 `chrome`이며, `browserName`으로 전송됩니다.
- **Capabilities.** `capabilities`는 기본값 위에 병합되므로 사용자가 지정한 값이 우선합니다.
- **플랫폼.** 브라우저만 지원합니다. 모바일 및 Electron 요청은 오류를 반환합니다.
- **종료.** `close_session`은 기본적으로 분리(detach)하므로 원격 세션은 계속 실행됩니다. 종료하려면 `detach: false`를 전달하세요.