---
id: debug-appium-tests
title: Appium 테스트 디버깅
description: "Android와 iOS에서, 로컬 머신과 CI 모두에서 Appium 테스트 실행을 단계별로 기록하고, 화면을 변경하는 각 단계 이후의 스크린샷과 앱의 요소 트리를 저장하여 실패한 후에 재생할 수 있습니다."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

실패한 Appium 테스트는 `NoSuchElementError`나 시간 초과된 대기와 같은 오류를 알려 주지만, 그 순간 화면에 무엇이 표시되었는지 또는 어떤 요소가 있었는지는 알려 주지 않습니다. [WebdriverIO DevTools](/docs/devtools)는 Appium 테스트 실행을 단계별로 기록합니다. 모든 명령을 인수 및 결과와 함께 기록하고, 화면을 변경할 수 있는 각 명령(탭, 입력, 스와이프) 이후에는 스크린샷과, 네이티브 앱의 경우 그 시점의 앱 요소 트리를 기록합니다. 실행이 끝난 후 기록을 재생할 수 있으므로, 테스트를 다시 실행하지 않고도 테스트가 실패한 이유를 확인할 수 있습니다. WebdriverIO, Selenium(JavaScript), Nightwatch 및 Appium 클라이언트를 사용하는 Python에서 동작하며, Android와 iOS에서 네이티브 앱, 하이브리드 앱, 모바일 브라우저를 지원합니다. 로컬 머신과 CI에서 실행되며, 기록은 보관할 수 있는 파일로 남습니다.

## 기록에 포함되는 내용 {#what-a-recording-contains}

| 세션 | 각 단계에 포함되는 내용 |
| --- | --- |
| **네이티브 앱** | 명령, 스크린샷, 그리고 앱의 페이지 소스에서 읽어 온 요소 트리와 접근성 트리 |
| **모바일 브라우저** (Android의 Chrome, iOS의 Safari) | 명령, 스크린샷, 페이지의 DOM, 콘솔 및 네트워크 요청 |
| **하이브리드 앱** | 네이티브 단계는 앱으로 기록됩니다. WebdriverIO에서는 웹뷰 단계가 페이지로 기록되며 단계별 요소 데이터는 없습니다. 다른 어댑터는 웹뷰 단계를 네이티브로 기록합니다 |

네이티브 앱에는 DOM이나 콘솔이 없으며, Appium은 네트워크 이벤트를 제공하지 않습니다. 네이티브 Android 앱의 요청 목록을 보려면 [네이티브 앱 네트워크](/docs/devtools/mobile#native-app-network)에 설명된 대로 appium-interceptor 플러그인을 추가하세요. 각 어댑터가 캡처하는 항목의 전체 목록은 [모바일 테스트](/docs/devtools/mobile) 페이지에 있습니다.

## DevTools 설정 {#set-up-devtools}

아래 설정은 **trace 모드**로 기록합니다. 테스트마다 재생 가능한 trace를 하나씩 작성하고, 실패한 테스트의 trace만 보관합니다(Nightwatch는 세션마다 하나씩 작성하고 모두 보관합니다). 네이티브 단계의 요소 트리는 trace 모드에서만 기록됩니다. 평소처럼 Appium을 시작하세요. 예제는 Appium이 `127.0.0.1:4723`에서 수신 대기한다고 가정합니다.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

Appium의 BiDi 지원이 DevTools가 사용하는 모든 명령을 구현하지는 않기 때문에 `'wdio:enforceWebDriverClassic': true`가 필요합니다. 모든 옵션은 [WebdriverIO DevTools](/docs/devtools/wdio) 페이지에 있습니다.

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

테스트 파일이 드라이버를 생성하기 전에 import하는 모듈에서 어댑터를 구성하세요:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest, Cucumber는 추가 설정 없이 동작합니다. 모든 옵션은 [Selenium DevTools](/docs/devtools/selenium) 페이지에 있습니다.

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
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
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

네이티브 앱의 경우 `browserName: null`로 설정하세요. 그렇지 않으면 Nightwatch가 Firefox를 채워 넣습니다. 이 설정은 세션마다 trace를 하나씩 작성합니다. 테스트별 trace와 보관 정책은 [Nightwatch 테스트 디버깅](/docs/devtools/debug-nightwatch-tests)에 설명되어 있습니다. 모든 옵션은 [Nightwatch DevTools](/docs/devtools/nightwatch) 페이지에 있습니다.

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

pytest에서는 테스트 파일에 아무것도 추가할 필요가 없습니다. 일반적인 Appium 테스트:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

trace 옵션은 다음 섹션에서 명령줄로 전달합니다. 어댑터에는 Python 3.10 이상이 필요하며, trace 작성기를 위해 `PATH`에 Node.js가 있어야 합니다. 모든 옵션은 [Selenium DevTools](/docs/devtools/selenium) 페이지에 있습니다.

</TabItem>
</Tabs>

iOS의 경우 `'appium:automationName': 'XCUITest'`와 앱의 `.app` 또는 번들 id를 사용하세요. 기기 설정, 드라이버 버전, Appium 3 또는 4에 대한 내용은 [사전 요구 사항](/docs/devtools/mobile#prerequisites)에서 다룹니다.

## 실패한 Appium 테스트를 단계별로 재생하기 {#replay-a-failed-appium-test-step-by-step}

실패하는 테스트를 실행합니다:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

실패한 각 테스트의 trace는 `test-results/` 폴더에 작성됩니다. WebdriverIO의 경우 설정 파일 옆(또는 `outputDir`을 설정했다면 그 안)에, 다른 어댑터의 경우 테스트 파일 옆에 작성됩니다. 위 예제에서는 프로젝트 루트에서 trace 플레이어로 엽니다:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

플레이어는 테스트가 실행된 기기의 프레임으로 기록을 표시합니다:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

그다음:

1. 실패한 테스트를 선택합니다. 그 아래에 Appium 명령이 실행된 순서대로 나열되며, 실패한 명령이 표시됩니다.
2. 명령을 하나씩 살펴보거나, 화면 아래의 타임라인을 드래그합니다. 화면에는 선택한 명령 이후에 찍힌 스크린샷이 표시됩니다. 읽기, 대기, 요소 조회는 자체 캡처를 하지 않으며, 화면을 변경할 수 있었던 마지막 명령의 캡처를 보여 줍니다. 따라서 시간 초과된 대기는 대기를 포기한 시점이 아니라 대기가 시작된 시점의 앱 상태를 보여 줍니다.
3. 오른쪽 가장자리의 패널을 사용해 원인을 찾습니다:

| 알고 싶은 내용 | 확인할 곳 |
| --- | --- |
| 오류와 그 오류를 발생시킨 줄 | **Errors**, 그다음 테스트 코드를 보려면 **Source** |
| 찾으려던 요소가 화면에 있었는지, 어떤 id 또는 label로 있었는지 | **A11y**, 선택한 명령 시점의 앱 요소 트리 |
| 명령이 어떤 인수로 호출되었고 무엇을 반환했는지 | **Log** |
| 앱이 어떤 요청을 보냈는지 (모바일 브라우저, 또는 appium-interceptor를 사용하는 네이티브 Android 앱) | **Network** |

스크린샷에는 요소가 보이는데 선택자가 "element not found"로 실패한다면, 대개 요소의 id, label 또는 텍스트가 선택자와 다르다는 뜻입니다. **A11y** 탭에서 앱이 실제로 노출하는 내용을 확인할 수 있습니다. 이곳의 로케이터는 `android=new UiSelector()…` 또는 `-ios predicate string:…`과 같은 Appium 형식으로 표시됩니다.

아무것도 설치하지 않고 trace를 열려면 폴더를 [trace.webdriver.io](https://trace.webdriver.io)에 끌어다 놓으세요. 파일은 브라우저 탭에서 읽히며 어디에도 업로드되지 않습니다.

## CI에서만 실패하는 테스트 재생하기 {#replay-a-test-that-fails-only-in-ci}

동일한 구성이 창을 열 수 없는 CI에서도 동작합니다. `test-results/` 폴더를 빌드 아티팩트로 업로드하고 위와 같이 여세요. `retain-on-failure`를 사용하면 성공한 실행에서는 업로드할 것이 남지 않습니다. GitHub Actions의 경우:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

trace를 공유하기 전에 비밀번호, API 토큰 및 기타 값에 대한 [secrets](/docs/devtools/dashboard#secret-redaction)를 추가하세요.

## 불안정한(flaky) Appium 테스트 디버깅 {#debug-a-flaky-appium-test}

불안정한 테스트는 한 번은 실패하고 다음 번에는 통과하는데, 대개 요소가 아직 화면에 나타나지 않았거나, 애니메이션이 아직 진행 중이었거나, 키보드가 대상을 가렸기 때문입니다. 실패한 시도와 통과한 시도를 함께 보관하고 단계를 비교하세요.

Mocha에서 WebdriverIO 또는 Selenium을 사용하는 경우, 실패한 테스트를 한 번 재시도하도록 하고 재시도가 필요했던 모든 테스트를 보관하도록 정책을 변경하세요:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

각 시도는 자체 폴더를 작성하며, 재시도에는 `-retry1` 접미사가 붙습니다. 두 폴더를 모두 열고 스크린샷이나 요소 트리가 달라지는 첫 번째 단계를 찾으세요. Python과 Nightwatch 어댑터는 자신이 기록하는 시도가 몇 번째인지 알지 못하므로, 불안정성을 추적하는 실행에서는 모든 trace를 보관하세요. pytest에서는 `--devtools-trace-policy on`을 사용합니다. 위의 Nightwatch 구성은 이미 모든 trace를 보관합니다.

## 실행을 실시간으로 보기 {#watch-a-run-live}

`mode: 'trace'`를 빼면(pytest에서는 `--devtools-trace-*` 옵션을 빼고 대신 `--devtools`를 전달) 테스트가 실행되는 동안 DevTools 대시보드가 열립니다. 대시보드는 각 명령과 스크린샷을 실시간으로 보여 줍니다. 단계별 요소 트리는 trace 모드에서만 기록됩니다.

## 코딩 에이전트에게 실패 넘기기 {#hand-a-failure-to-a-coding-agent}

모든 trace에는 테스트의 명령과 그 선택자, 값, 오류를 Markdown으로 요약한 `transcript.md`가 포함되어 있습니다. 에이전트에게 실패한 테스트의 trace를 알려 주고 먼저 `transcript.md`를 읽도록 요청하거나, 플레이어의 **Transcript** 탭에서 **Copy**를 클릭하세요. 나머지 설정은 [AI 에이전트](/docs/ai-agents)에서 다룹니다.

## 다음 단계 {#next-steps}

- [모바일 테스트](/docs/devtools/mobile): Android와 iOS에서 각 어댑터가 캡처하는 항목, 네이티브 앱 네트워크, 실행 가능한 모바일 예제.
- [Trace 모드](/docs/devtools/wdio/trace-mode): 세분성과 보관 정책을 포함한 모든 trace 옵션.
- [Trace 플레이어](/docs/devtools/trace-player): 플레이어의 탭, 키보드 단축키, 공유 가능한 링크.