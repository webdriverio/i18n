---
id: capabilities
title: Capabilities
description: "테스트를 실행할 브라우저 또는 모바일 환경을 선택하기 위해 capabilities를 정의하는 방법을 알아봅니다. 커스텀 벤더 capabilities와 특수한 사용 사례도 포함합니다."
---

capability는 원격 인터페이스에 대한 정의입니다. 이를 통해 WebdriverIO는 어떤 브라우저 또는 모바일 환경에서 테스트를 실행하려는지 파악할 수 있습니다. 로컬에서 테스트를 개발할 때는 대부분 하나의 원격 인터페이스에서 실행하므로 capabilities가 그다지 중요하지 않지만, CI/CD에서 대규모 통합 테스트를 실행할 때는 더욱 중요해집니다.

:::info

capability 객체의 형식은 [WebDriver 명세](https://w3c.github.io/webdriver/#capabilities)에 잘 정의되어 있습니다. 사용자가 정의한 capabilities가 해당 명세를 따르지 않으면 WebdriverIO 테스트러너는 조기에 실패합니다.

:::

## 커스텀 Capabilities {#custom-capabilities}

고정적으로 정의된 capabilities의 수는 매우 적지만, 누구나 자동화 드라이버나 원격 인터페이스에 특화된 커스텀 capabilities를 제공하고 수용할 수 있습니다:

### 브라우저별 Capability 확장 {#browser-specific-capability-extensions}

- `goog:chromeOptions`: [Chromedriver](https://chromedriver.chromium.org/capabilities) 확장, Chrome에서 테스트할 때만 적용 가능
- `moz:firefoxOptions`: [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html) 확장, Firefox에서 테스트할 때만 적용 가능
- `ms:edgeOptions`: Chromium Edge 테스트를 위해 EdgeDriver를 사용할 때 환경을 지정하기 위한 [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options)

### 클라우드 벤더 Capability 확장 {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (이전 LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- 그 외 다수...

### 자동화 엔진 Capability 확장 {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- 그 외 다수...

### 브라우저 드라이버 옵션을 관리하기 위한 WebdriverIO Capabilities {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO는 브라우저 드라이버의 설치와 실행을 대신 관리해 줍니다. WebdriverIO는 드라이버에 매개변수를 전달할 수 있는 커스텀 capability를 사용합니다.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Chromedriver를 시작할 때 전달되는 특정 옵션입니다.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Geckodriver를 시작할 때 전달되는 특정 옵션입니다. 예를 들어 `profileRoot`는 Geckodriver가 임시 Firefox 프로필을 생성하는 폴더입니다. GitHub Actions의 Windows 환경에서는 WebdriverIO가 이 값을 `RUNNER_TEMP`로 설정합니다. [Windows 러너에서의 Firefox](githubactions#firefox-on-windows-runners)를 참조하세요.

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Edgedriver를 시작할 때 전달되는 특정 옵션입니다.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Safari를 시작할 때 전달되는 특정 옵션입니다.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

특정 브라우저/capability에 대해 병렬로 실행되는 워커의 최대 총 개수입니다. [maxInstances](configuration/#maxinstances) 및 [maxInstancesPerCapability](configuration/#maxinstancespercapability)보다 우선합니다.

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

해당 브라우저/capability에 대한 테스트 실행용 spec을 정의합니다. [일반 `specs` 구성 옵션](configuration#specs)과 동일하지만 브라우저/capability에 특화되어 있습니다. `specs`보다 우선합니다.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

해당 브라우저/capability에 대한 테스트 실행에서 spec을 제외합니다. [일반 `exclude` 구성 옵션](configuration#exclude)과 동일하지만 브라우저/capability에 특화되어 있습니다. 전역 `exclude` 구성 옵션이 적용된 후에 제외됩니다.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

기본적으로 WebdriverIO는 WebDriver Bidi 세션을 설정하려고 시도합니다. 이를 원하지 않는 경우 이 플래그를 설정하여 해당 동작을 비활성화할 수 있습니다.

Appium(UiAutomator2 드라이버)을 통한 Android의 Chrome의 경우, WebdriverIO는 `appium:chromedriverForwardBiDi: true`도 설정하여 Appium이 WebDriver Bidi를 Chromedriver로 전달하도록 합니다. 이를 위해서는 Appium 3.9.0 이상 및 UiAutomator2 8.7.3 이상이 필요합니다. Appium 브라우저 세션의 WebDriver Bidi 서버가 브라우저 명령을 실행할 수 없는 경우(예: 이전 버전), WebdriverIO는 WebDriver Classic으로 세션을 계속 진행하고 경고를 기록합니다.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

WebDriver BiDi 세션에서 요소 명령과 `getTitle`, `getUrl`, `refresh`, `takeScreenshot` 같은 브라우저 명령을 WebDriver Classic 대신 WebDriver BiDi를 통해 실행합니다. [spec 파일 내 병렬 테스트](./ParallelTests.md)에 필요합니다. 실험적 기능: 모든 테스트에서 일부 명령의 동작이 변경됩니다. 예를 들어 `addValue`와 `clearValue`는 합성 DOM 이벤트를 발생시키고, `click`은 Actions API를 통해 전송됩니다. [BiDi 요소 명령의 동작 변경 사항](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands)을 참조하세요.

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome 및 Edge 137~156 버전은 스크린샷과 같은 대용량 BiDi 메시지가 전송될 때마다 느려집니다([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Chrome 157 또는 Edge 158 이상을 사용하세요.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

`goog:chromeOptions.binary`로 설정된 Electron 앱을 테스트하기 위해, Chrome for Testing의 Chromedriver 대신 이 Electron 릴리스에 번들된 Chromedriver를 다운로드합니다. `browserVersion`도 설정된 경우, Electron 릴리스를 다운로드할 수 없거나 `CHROMEDRIVER_CDNURL`이 설정되어 있으면 WebdriverIO는 대신 해당 버전의 Chromedriver를 사용합니다. Nightly 버전은 [electron/nightlies](https://github.com/electron/nightlies/releases)에서 가져옵니다. Electron 서비스는 앱의 Electron 버전을 기반으로 이 값을 자동으로 설정해 줍니다.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // BiDi 세션은 앱의 창을 `data:,`로 대체합니다
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### Playwright의 Chromium 사용하기 {#use-playwrights-chromium}

`playwright-core`가 설치되어 있고 해당 브라우저가 다운로드되어 있다면(`npx playwright-core install chromium`), Chrome 바이너리가 Playwright가 설치한 Chromium을 가리키도록 설정하세요:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

이는 WebdriverIO가 브라우저 드라이버를 로컬에서 시작하는 경우에만 적용됩니다.

Windows에서는 WebdriverIO가 이 바이너리의 버전을 읽을 수 없으므로, 설치된 Chrome이 있으면 그에 맞는 Chromedriver를, 없으면 최신 안정 버전을 선택합니다. 일치하는 Chromedriver를 사용하려면 `browserVersion`을 `npx playwright-core install --dry-run chromium`이 출력하는 버전으로 설정하세요(예: `browserVersion: '160.0.8195.19'`).

#### 공통 드라이버 옵션 {#common-driver-options}

모든 드라이버는 서로 다른 구성 매개변수를 제공하지만, WebdriverIO가 이해하고 드라이버나 브라우저를 설정하는 데 사용하는 몇 가지 공통 매개변수가 있습니다:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

캐시 디렉터리 루트의 경로입니다. 이 디렉터리는 세션을 시작하려고 할 때 다운로드되는 모든 드라이버를 저장하는 데 사용됩니다.

</Option>

##### `binary` {#binary}

<Option type="string">

커스텀 드라이버 바이너리의 경로입니다. 설정된 경우 WebdriverIO는 드라이버를 다운로드하지 않고 이 경로에 제공된 드라이버를 사용합니다. 드라이버가 사용 중인 브라우저와 호환되는지 확인하세요.

`CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` 또는 `EDGEDRIVER_PATH` 환경 변수를 통해 이 경로를 제공할 수 있습니다.

</Option>
:::caution

드라이버 `binary`가 설정된 경우 WebdriverIO는 드라이버를 다운로드하지 않고 이 경로에 제공된 드라이버를 사용합니다. 드라이버가 사용 중인 브라우저와 호환되는지 확인하세요.

:::

#### 커스텀 드라이버 다운로드 호스트 {#custom-driver-download-host}

사내 프록시 뒤에서 테스트를 실행하거나 내부 아티팩트 레지스트리에 드라이버를 미러링하는 등의 이유로 환경에서 공개 드라이버 CDN에 접근할 수 없는 경우, 다음 환경 변수를 사용하여 다운로드를 커스텀 호스트로 지정할 수 있습니다:

- Chrome: `CHROMEDRIVER_CDNURL`, 기본값은 `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, 기본값은 `https://msedgedriver.microsoft.com`

미러는 원본 CDN과 동일한 경로로 드라이버 아카이브를 제공해야 합니다. 예를 들어 Chrome의 경우:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

이는 드라이버를 `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`으로 해석합니다. 여기서 `<platform>`은 `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` 또는 `win64` 중 하나입니다(예: `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`).

:::info 완전한 오프라인 환경

이 변수들은 드라이버 다운로드만 리디렉션합니다. WebdriverIO가 공개 인터넷에 전혀 접근하지 않도록 하려면 다음 네 가지 조건을 추가로 충족해야 합니다:

- **브라우저가 로컬에 있어야 합니다.** WebdriverIO가 설치된 Chrome이나 Firefox를 찾지 못하면 브라우저도 다운로드하는데, 이 다운로드는 위 변수를 따르지 않습니다. 머신에 브라우저를 설치하거나 `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`를 통해 WebdriverIO가 해당 브라우저를 가리키도록 하세요.
- **전체 버전 번호를 사용하세요.** `browserVersion`을 생략하면 WebdriverIO가 로컬 브라우저에서 정확한 버전을 읽으므로 버전 조회가 필요하지 않습니다. 이를 설정하는 경우에는 `140.0.7339.207`과 같은 완전한 네 부분 버전을 사용하세요. 릴리스 채널(`stable`), 마일스톤(`140`) 또는 부분 버전(`140.0.7339`)은 리디렉션할 수 없는 공개 Google 엔드포인트에 대한 버전 조회가 필요합니다.
- **Chromedriver는 Chrome for Testing에서 가져와야 합니다.** Linux ARM64에서 `153.0.8001.0`보다 오래된 Chrome의 경우, 그리고 `browserVersion` 없이 `wdio:electronVersion`을 사용하는 경우, Chromedriver는 Electron의 GitHub 릴리스에서 다운로드되며 이는 위 변수로 리디렉션되지 않습니다.
- **미러에 필요한 버전이 실제로 있는지 확인하세요.** 버전이 미러링되지 않았거나, URL이 잘못되었거나, 자격 증명이 거부되어 호스트에서 드라이버를 가져올 수 없는 경우, WebdriverIO는 경고를 기록한 다음 가장 가까운 정상 버전을 조회하며, 이때 다시 공개 엔드포인트에 쿼리합니다. 실행이 예기치 않게 인터넷에 접근하거나 요청하지 않은 버전을 선택하는 경우, 경고에서 시도한 호스트를 확인하세요.

:::

#### 브라우저별 드라이버 옵션 {#browser-specific-driver-options}

드라이버에 옵션을 전달하려면 다음 커스텀 capabilities를 사용할 수 있습니다:

- Chrome 또는 Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

ADB 드라이버가 실행될 포트입니다.

예시: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

명령에 대한 기본 URL 경로 접두사입니다(예: `wd/url`).

예시: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

stderr 대신 파일에 서버 로그를 기록하며, 로그 레벨을 `INFO`로 높입니다.

</Option>

##### logLevel {#loglevel}

<Option type="string">

로그 레벨을 설정합니다. 가능한 옵션은 `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`입니다.

</Option>

##### verbose {#verbose}

<Option type="boolean">

상세하게 로그를 기록합니다(`--log-level=ALL`과 동일).

</Option>

##### silent {#silent}

<Option type="boolean">

아무것도 기록하지 않습니다(`--log-level=OFF`와 동일).

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

로그 파일을 덮어쓰는 대신 추가합니다.

</Option>

##### replayable {#replayable}

<Option type="boolean">

로그를 재생할 수 있도록 상세하게 기록하고 긴 문자열을 자르지 않습니다(실험적).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

로그에 읽기 쉬운 타임스탬프를 추가합니다.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

브라우저의 로그를 표시합니다(다른 로깅 옵션을 재정의함).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

커스텀 bidi mapper 경로입니다.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

EdgeDriver에 연결할 수 있는 원격 IP 주소의 쉼표로 구분된 허용 목록입니다.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

EdgeDriver에 연결할 수 있는 요청 출처의 쉼표로 구분된 허용 목록입니다. 모든 호스트 출처를 허용하기 위해 `*`를 사용하는 것은 위험합니다!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

드라이버 프로세스에 전달될 옵션입니다.

</Option>
</TabItem>
<TabItem value="firefox">

모든 Geckodriver 옵션은 공식 [드라이버 패키지](https://github.com/webdriverio-community/node-geckodriver#options)에서 확인하세요.

</TabItem>
<TabItem value="msedge">

모든 Edgedriver 옵션은 공식 [드라이버 패키지](https://github.com/webdriverio-community/node-edgedriver#options)에서 확인하세요.

</TabItem>
<TabItem value="safari">

모든 Safaridriver 옵션은 공식 [드라이버 패키지](https://github.com/webdriverio-community/node-safaridriver#options)에서 확인하세요.

</TabItem>
</Tabs>

## 특정 사용 사례를 위한 특수 Capabilities {#special-capabilities-for-specific-use-cases}

다음은 특정 사용 사례를 달성하기 위해 어떤 capabilities를 적용해야 하는지 보여주는 예시 목록입니다.

### 헤드리스 브라우저 실행 {#run-browser-headless}

헤드리스 브라우저를 실행한다는 것은 창이나 UI 없이 브라우저 인스턴스를 실행하는 것을 의미합니다. 이는 주로 디스플레이가 사용되지 않는 CI/CD 환경에서 사용됩니다. 브라우저를 헤드리스 모드로 실행하려면 다음 capabilities를 적용하세요:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // 또는 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Safari는 헤드리스 모드 실행을 [지원하지 않는 것으로](https://discussions.apple.com/thread/251837694) 보입니다.

</TabItem>
</Tabs>

### 다양한 브라우저 채널 자동화 {#automate-different-browser-channels}

Chrome Canary처럼 아직 안정 버전으로 출시되지 않은 브라우저 버전을 테스트하려면, capabilities를 설정하고 시작하려는 브라우저를 지정하면 됩니다. 예:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

Chrome에서 테스트할 때 WebdriverIO는 정의된 `browserVersion`을 기반으로 원하는 브라우저 버전과 드라이버를 자동으로 다운로드합니다. 예:

```ts
{
    browserName: 'chrome', // 또는 'chromium'
    browserVersion: '116' // 또는 '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' 또는 'latest' ('canary'와 동일)
}
```

수동으로 다운로드한 브라우저를 테스트하려면 다음과 같이 브라우저의 바이너리 경로를 제공할 수 있습니다:

```ts
{
    browserName: 'chrome',  // 또는 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

또한 수동으로 다운로드한 드라이버를 사용하려면 다음과 같이 드라이버의 바이너리 경로를 제공할 수 있습니다:

```ts
{
    browserName: 'chrome', // 또는 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

Firefox에서 테스트할 때 WebdriverIO는 정의된 `browserVersion`을 기반으로 원하는 브라우저 버전과 드라이버를 자동으로 다운로드합니다. 예:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // 또는 'latest'
}
```

수동으로 다운로드한 버전을 테스트하려면 다음과 같이 브라우저의 바이너리 경로를 제공할 수 있습니다:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

또한 수동으로 다운로드한 드라이버를 사용하려면 다음과 같이 드라이버의 바이너리 경로를 제공할 수 있습니다:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

Microsoft Edge에서 테스트할 때는 원하는 브라우저 버전이 머신에 설치되어 있는지 확인하세요. 다음과 같이 WebdriverIO가 실행할 브라우저를 지정할 수 있습니다:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

WebdriverIO는 정의된 `browserVersion`을 기반으로 원하는 드라이버 버전을 자동으로 다운로드합니다. 예:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // 또는 '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

또한 수동으로 다운로드한 드라이버를 사용하려면 다음과 같이 드라이버의 바이너리 경로를 제공할 수 있습니다:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

Safari에서 테스트할 때는 [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/)가 머신에 설치되어 있는지 확인하세요. 다음과 같이 WebdriverIO가 해당 버전을 가리키도록 할 수 있습니다:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## 커스텀 Capabilities 확장 {#extend-custom-capabilities}

특정 capability에 대해 테스트 내에서 사용할 임의의 데이터를 저장하는 등의 목적으로 자체 capabilities 세트를 정의하려면, 예를 들어 다음과 같이 설정할 수 있습니다:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // 커스텀 구성
        }
    }]
}
```

capability 이름을 지정할 때는 구현별 네임스페이스를 나타내는 `:`(콜론) 문자를 요구하는 [W3C 프로토콜](https://w3c.github.io/webdriver/#dfn-extension-capability)을 따르는 것이 좋습니다. 테스트 내에서는 다음과 같이 커스텀 capability에 접근할 수 있습니다:

```ts
browser.capabilities['custom:caps']
```

타입 안전성을 보장하려면 다음과 같이 WebdriverIO의 capability 인터페이스를 확장할 수 있습니다:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```