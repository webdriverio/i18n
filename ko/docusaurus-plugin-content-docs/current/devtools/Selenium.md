---
id: selenium
title: Selenium DevTools
description: "JavaScript 또는 Python으로 작성한 Selenium WebDriver 테스트에 어떤 테스트 러너를 쓰든 DevTools 디버깅 UI를 추가하고, 트레이스 모드를 활성화합니다."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

[WebdriverIO DevTools](https://github.com/webdriverio/devtools)용 Selenium WebDriver 어댑터입니다. 어떤 테스트 러너를 사용하든 **JavaScript** 또는 **Python**으로 작성한 Selenium 테스트를 디버깅할 수 있습니다. 실시간 대시보드를 제공하며, 각 단계의 스크린샷, 페이지, 네트워크 요청, 콘솔을 담은 트레이스 파일을 만들어 나중에 다시 재생할 수 있습니다.

JavaScript에서는 **Mocha**, **Jest**, **Cucumber** 또는 일반 스크립트에서 동작합니다. 플러그인이 러너를 자동으로 감지하고 그에 맞게 테스트 경계를 연결합니다. Python에서는 **pytest** 또는 일반 스크립트에서 동작하며, pytest를 사용할 때는 테스트 파일을 전혀 수정할 필요가 없습니다.

테스트가 로컬 머신에서 실패하는 이유, 또는 CI에서만 실패하는 이유를 찾으려면 [Selenium 테스트 디버깅](/docs/devtools/debug-selenium-tests)을 참고하세요. 이 페이지는 모든 설정과 옵션에 대한 레퍼런스입니다.

아래 탭에서 언어를 선택하세요. 선택한 언어는 페이지 전체에 적용됩니다.

## 설치 {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+와 `selenium-webdriver` 4.8 이상이 필요합니다. 스크린캐스트 `.webm`을 인코딩하려면 `PATH`에 `ffmpeg`가 있어야 합니다.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Python 3.10+ 및 `selenium>=4.44`가 필요합니다.** 두 요구 사항 모두 패키지 메타데이터에 선언되어 있어 pip가 설치 시점에 이를 강제합니다. 따라서 런타임에 Network 탭이 비어 있는 것을 보고서야 문제를 알게 되는 일이 없습니다. 네트워크 캡처는 selenium이 4.44에서 새로 생성한 공개 BiDi 이벤트 API를 통해 이벤트를 구독합니다. 이 API가 대체한 비공개 연결은 같은 릴리스에서 제거되었기 때문에, selenium 4.44가 Python 쪽의 최소 요구 버전이 됩니다.

그런 다음 백엔드를 한 번 설치합니다:

```bash
selenium-devtools install-backend
```

이 작업은 pip가 대신해 줄 수 없습니다. wheel에는 설치 훅이 없고, 백엔드는 Node 패키지이기 때문입니다. 이 단계를 건너뛰어도 실행은 가능하며, 이 경우 처음 사용할 때 `npx`로 `@wdio/devtools-backend`를 가져오는 방식으로 대체됩니다. 다만 이 방식은 실행할 때마다 레지스트리 왕복 비용이 들고, 프록시가 패키지를 차단하면 세션 도중에 실패합니다. `selenium-devtools backend-path`는 백엔드가 설치되어 있는지 알려 주고, `install-backend --force`는 손상된 백엔드를 재설치하며, `uninstall-backend`는 백엔드를 제거합니다. 백엔드는 `$XDG_CACHE_HOME`(기본값 `~/.cache`) 아래에 설치됩니다.

`PATH`에 있는 `chromedriver`가 설치된 Chrome 버전과 맞지 않으면 모든 Selenium 실행이 실패합니다. `PATH`에 `chromedriver`가 없으면 Selenium Manager가 버전에 맞는 것을 찾아 줍니다.

</TabItem>
</Tabs>

## 설정 {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

최소한으로 필요한 것은 테스트 파일에 넣는 import 한 줄, `import '@wdio/selenium-devtools'`뿐입니다. Mocha, Jest, Cucumber에서는 이것만으로 충분합니다. `DevTools.configure(...)`는 선택 사항이며 기본값을 바꿀 때만 사용합니다.

아래의 각 블록은 `DevTools.configure(...)` 호출까지 포함한 **완전한 예제로, 그대로 복사해 붙여 넣어 사용할 수 있습니다**. 사용하는 러너에 해당하는 스니펫을 프로젝트에 넣고 실행하세요.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

실행:

```bash
mocha --timeout 60000 tests/example.test.js
```

> 대안: 파일마다 import하는 대신 `mocha --require @wdio/selenium-devtools`를 사용하면 전체 실행에서 플러그인을 한 번만 로드할 수 있습니다. 기본값이 아닌 옵션을 쓰려면 이 경우에도 어딘가에서 `DevTools.configure(...)`를 한 번 호출해야 합니다.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

실행(ESM을 사용하려면 실험적 플래그가 필요합니다):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Cucumber는 파일을 나누어 구성하므로 작은 파일 세 개가 필요합니다. 플러그인을 로드하는 파일, World/훅을 정의하는 파일, 스텝 정의 파일입니다.

`features/support/setup.js` - 플러그인을 로드하고 한 번 설정합니다:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - 드라이버 라이프사이클:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - 스텝이 실행되기 전에 플러그인이 Selenium을 패치할 수 있도록 setup 파일을 **가장 먼저** 연결합니다:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

실행:

```bash
cucumber-js --config cucumber.json
```

### 일반 Node 스크립트(테스트 러너 없음) {#plain-node-script-no-test-runner}

`node tests/google.test.js`처럼 스크립트를 직접 실행하면 플러그인이 자동으로 연결할 러너가 없습니다. 이 경우 기본적으로 대시보드에는 스크립트 전체를 나타내는 "Selenium Session" 테스트 하나가 표시됩니다. 스크립트가 끝나면 이 테스트는 통과 상태로 닫히고(이미 다른 상태가 지정되어 있었다면 그 상태를 유지), 해당 스위트가 마무리되어 대시보드에 실행 완료로 표시됩니다. 스크립트 안에서 드라이버를 종료하고 새 드라이버를 만들더라도 모두 같은 테스트 하나로 취급됩니다. 테스트 경계에 이름을 붙이려면 작업 앞뒤로 `DevTools.startTest` / `endTest`를 호출하세요. `startTest`로 연 테스트는 스크립트 종료 시점이 아니라 직접 호출한 `endTest`에서 닫힙니다:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // 선택 사항 - 테스트 행의 이름을 지정

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> `startTest` / `endTest`는 일반 Node 스크립트에서만 사용하세요. Mocha / Jest / Cucumber에서는 플러그인이 이미 각 테스트의 시작과 끝을 알고 있으므로, 직접 호출하면 행이 중복으로 생성됩니다.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

테스트 파일에는 아무것도 추가할 필요가 없습니다. 플러그인은 자동으로 발견되며, 플래그를 지정하면 해당 실행에서 활성화됩니다:

```bash
pytest --devtools tests/              # 실시간 대시보드
pytest --devtools-trace tests/        # 대신 트레이스 아카이브 작성 (--devtools 포함)
```

또는 설정을 커밋해 두면 아무도 플래그를 기억할 필요가 없습니다:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # 대시보드 대신 트레이스 아카이브
# devtools_trace_granularity = "test"            # ... 테스트당 아카이브 하나
# devtools_trace_policy = "retain-on-failure"    # ... 실패한 것만 보관
```

`[pytest]` 섹션이 있는 `pytest.ini`에서도 같은 키를 사용할 수 있습니다. 두 가지 트레이스 설정은 [아카이브 개수와 보관 대상](#how-many-archives-and-which-ones-to-keep)에서 설명합니다.

캡처는 항상 옵트인 방식입니다. 패키지를 설치하는 것만으로 기존 스위트의 동작이 바뀌어서는 안 되기 때문입니다. 차이는 *어떤 방법으로* 활성화하느냐뿐입니다:

| 활성화 방법 | 범위 |
|---|---|
| `--devtools` / `--devtools-trace` | 이번 실행 |
| `[tool.pytest.ini_options]`의 `devtools` / `devtools_trace` | 이 프로젝트 |
| `DEVTOOLS_ENABLE=1` (또는 이미 실행 중인 대시보드에도 연결하는 `DEVTOOLS_PORT=<n>`) | 이 셸 - CI용 |

우선순위는 CLI, ini, 환경 변수 순으로 높습니다. `pytest -o devtools=false`로 한 번의 실행에서 프로젝트 기본값을 끌 수 있기 때문에 `--no-devtools`는 따로 없습니다. `DEVTOOLS_TRACE=1`은 트레이스 모드를 선택하지만 그것만으로 캡처를 켜지는 **않습니다**. 따라서 자신의 스크립트용으로 이 변수를 export해 두어도 원하지 않는 pytest 실행이 캡처되는 일은 없습니다.

라이브 모드에서는 대시보드가 전용 브라우저 창에서 열리며, 실행 결과를 살펴볼 수 있도록 **실행이 끝난 후에도 열린 상태로 유지됩니다**. 창을 닫거나 `Ctrl-C`를 누르면 종료됩니다. 활성화하더라도 두 가지 경우에는 캡처하지 않습니다. 아무것도 실행하지 않는 `--collect-only`, 그리고 테스트를 하나도 수집하지 못한 실행입니다. 후자까지 캡처하면 경로를 잘못 입력했을 때 터미널이 빈 대시보드에 묶여 버리기 때문입니다.

### 일반 Python 스크립트(테스트 러너 없음) {#plain-python-script-no-test-runner}

기존 Selenium 코드 앞뒤에 두 줄을 추가합니다:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # 대시보드를 열고 모든 명령을 캡처
# devtools.enable(trace=True)         # 또는: 창을 열지 않고 trace.zip 작성

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # 결과를 살펴볼 수 있도록 UI 유지 (열린 창이 없으면 아무 동작 안 함)
devtools.disable()
```

백엔드를 실행하거나 연결할 수 없으면 `enable()`은 경고를 기록하고 `None`을 반환합니다. 캡처는 건너뛰지만 테스트는 그대로 실행됩니다. 대시보드가 없다는 이유로 스위트가 실패하는 일은 없습니다.

### 병렬 실행(`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist는 추가 설정 없이 동작합니다.** 하나의 실행으로 결과를 보고하는 모든 프로세스는 같은 실행 id를 사용해야 합니다. 그렇지 않으면 백엔드가 각 연결을 새 실행으로 취급하여 이전 실행이 캡처한 내용을 지워 버립니다. xdist에서는 이 조건이 자동으로 충족됩니다. 플러그인이 **컨트롤러**에서도 로드되고, 컨트롤러에서 캡처를 활성화하면 xdist가 워커를 생성하기 전에 id가 정해집니다. 워커는 자식 프로세스이므로 이 id를 그대로 상속합니다.

실제로 별개의 실행으로 인식되는 경우는 독립적인 `pytest` 호출 두 개, 또는 해당 환경 변수 없이 시작된 워커입니다. 이런 프로세스들을 하나의 실행으로 묶으려면 `DEVTOOLS_RUN_ID`를 직접 export하세요.

### 실행 컨트롤(Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

세 가지 모두 pytest와 일반 스크립트에서 동작합니다. 재실행은 실행 중인 프로세스에 메시지를 보내는 방식이 아닙니다. 어댑터가 시작할 때 게시한 명령으로 백엔드가 새 프로세스를 생성합니다. 백엔드가 처리할 수 없는 컨트롤은 비활성화되며 그 이유가 함께 표시됩니다.

- pytest에서는 각 컨트롤이 **nodeid**(`file.py`, `file.py::Class`, `file.py::Class::test`)로 대상 행을 선택하며, 테스트를 실행했던 인터프리터를 그대로 사용합니다. 일반 스크립트에서는 세 가지 모두 스크립트를 다시 실행합니다.
- 실행 범위를 좁히는 옵션은 특정 대상 재실행에서 제외됩니다: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw`, `-n`/`--dist`. 이런 필터가 남아 있으면 지정한 테스트까지 걸러져 아무것도 실행되지 않을 수 있고, pytest는 이를 정상 종료로 보고하기 때문입니다.
- 재실행은 pytest의 **rootdir**에서 생성되며, Run-all 명령의 위치 인자 경로는 절대 경로로 변환됩니다. *상대* 경로를 받는 옵션(`-c`, `--junitxml`)은 재실행 시 rootdir를 기준으로 해석됩니다.
- 재실행 결과는 **버튼을 누른 대시보드**로 보고되며 두 번째 창은 열리지 않습니다. Run-all은 특정 대상 재실행 이후에도 원래 호출 명령을 유지합니다.

두 가지 제한이 있습니다. 연결 시점에 이미 실행 중이던 대시보드는 자신이 시작된 디렉터리를 계속 사용합니다. 또한 `pytest -n`에서는 마지막으로 연결한 워커의 상태가 대시보드에 반영됩니다.

### Preserve & Rerun {#preserve--rerun}

실패한 행에는 Rerun 옆에 버튼이 하나 더 있습니다. 이 버튼은 현재 시도를 스냅샷으로 저장한 뒤 테스트를 재실행하며, **Compare** 탭에서 두 실행의 명령, 콘솔, 네트워크를 나란히 비교해 보여 줍니다. 스냅샷은 재실행이 시작되기 전에 생성되며, 새 실행이 이미 연결된 뒤에는 보존 요청이 거부됩니다(HTTP 409). 일반 Rerun은 모든 기준선을 삭제하므로, 일반 재실행 후에는 Compare 탭이 사라집니다.

</TabItem>
</Tabs>

## 설정 옵션 {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| 옵션 | 타입 | 기본값 | 설명 |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools 백엔드 서버 포트입니다. 이미 사용 중이면 자동으로 다음 번호를 사용합니다. |
| `hostname` | `string` | `'localhost'` | 백엔드 서버가 바인딩할 호스트 이름입니다. |
| `openUi` | `boolean` | `true` | 새 Chrome 창에서 DevTools UI를 자동으로 엽니다. CI에서는 `false`로 설정하세요. |
| `captureScreenshots` | `boolean` | `true` | 성공한 모든 WebDriver 명령 뒤에 스크린샷을 캡처합니다. |
| `headless` | `boolean` | `false` | **테스트** 브라우저를 헤드리스로 실행합니다(`--headless=old` 주입). DevTools UI 창에는 영향을 주지 않습니다. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | 세션별 `.webm` 동영상 녹화입니다. 옵션은 [WebdriverIO Screencast](/docs/devtools/wdio/screencast) 페이지와 동일합니다. |
| `rerunCommand` | `string` | 자동 | 테스트별 재실행에 사용할 명령 템플릿입니다. `{{testName}}`이 테스트 이름으로 치환됩니다. 생략하면 러너의 argv에서 자동으로 만들어집니다. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live`는 DevTools UI를 엽니다. `trace`는 UI 대신 이식 가능한 아티팩트를 작성합니다. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode)는 트레이스 없이 아티팩트 매니페스트만 작성합니다. [트레이스 모드](/docs/devtools/wdio/trace-mode)를 참고하세요. `openUi`보다 우선합니다. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | 트레이스 아티팩트의 형식입니다. `mode: 'trace'`일 때만 적용됩니다. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 세션 / 스펙 파일 / 테스트당 트레이스 하나를 작성합니다. `'test'`는 각 트레이스를 `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`에 작성합니다. `mode: 'trace'`일 때만 적용됩니다. [트레이스 모드](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)를 참고하세요. |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 보관할 트레이스를 결정합니다. `traceGranularity: 'test'`와 함께 사용합니다. `mode: 'trace'`일 때만 적용됩니다. |
| `filmstrip` | `boolean` | `true` | 플레이어에서 프레임 단위로 탐색할 수 있도록 촘촘하고 연속적인 스크린캐스트를 트레이스에 녹화합니다. `mode: 'trace'`일 때만 적용됩니다. 폴링 레코더는 명령이나 액션별 캡처가 드라이버를 사용하는 동안에는 해당 틱을 건너뜁니다. 다만 최신 프레임이 세 간격만큼 오래되면 그래도 폴링하므로, 최대 공백은 대략 세 간격에 스크린샷 한 장을 더한 정도입니다. 클릭, 입력, 캡처 도중에는 절대 폴링하지 않습니다. 또한 각 액션별 캡처의 스크린샷을 프레임으로 재사용하므로, 폴링이 테스트보다 앞서 대기열에 쌓이지 않습니다. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 페이지가 사용한 스타일시트와 폰트를 저장하여, 플레이어가 사이트 대신 아카이브에서 이를 불러와 재생하도록 합니다. `'none'`은 아무것도 저장하지 않습니다. 이미지는 항상 사이트에서 불러옵니다. `mode: 'trace'`일 때만 적용됩니다. [트레이스 모드](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)를 참고하세요. |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 트레이스 모드 + `traceGranularity: 'test'`에서 사용합니다. 테스트별 스크린샷이며, Allure 러너 어댑터가 활성화되어 있으면 `allure-js-commons`를 통해 Allure에 인라인(`image/png`)으로 첨부됩니다. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | 트레이스 모드 + `traceGranularity: 'test'`에서 사용합니다. 테스트별 스크린캐스트 동영상이며, 지정한 정책에 따라 보관됩니다. Allure 러너 어댑터가 활성화되어 있으면 `allure-js-commons`를 통해 Allure에 인라인(`video/webm`)으로 첨부됩니다. |
| `emitArtifactsManifest` | `boolean` | 자동 | 트레이스 옆에 `devtools-artifacts-<sessionId>.json` 매니페스트를 작성합니다. 이 매니페스트는 리포터나 CI가 생성된 아티팩트를 찾는 데 사용하는 범용 인덱스입니다. 기본적으로 꺼져 있으며, `allure-js-commons` 런타임이 활성화되어 있으면 **자동으로 켜집니다**. 트레이스 모드 전용입니다. |
| `captureAssertions` | `boolean` | `true` | `node:assert`, jest `expect`, chai 단언(통과 및 실패)을 트레이스 액션 행으로 캡처합니다. [단언](#assertions)을 참고하세요. 사용하지 않으려면 `false`로 설정하세요. |
| `recordOrder` | `boolean` | `false` | 각 페이지가 `fetch`/XHR 응답, 타이머, 애니메이션 프레임, 입력 이벤트를 받은 순서와, 그 흐름 속에서 각 명령이 실행된 위치를 기록합니다(명령마다 페이지 호출이 한 번 추가됨). 이 기록은 보존된 테스트 및 트레이스 파일에 함께 저장되며, Replay network는 이 순서대로 재생합니다. [페이지 이벤트 순서 기록](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)을 참고하세요. |
| `maskInputs` | `boolean` | `true` | 재생된 페이지에서 비밀번호 필드 값을 `••••`로 바꾸고, 해당 필드에 입력한 내용과 `Authorization`, `Proxy-Authorization`, `Cookie`, `Set-Cookie` 헤더 값을 명령 행, 네트워크, 콘솔, 트레이스에서 가립니다. 라이브 모드와 트레이스 모드 모두에 적용됩니다. `false`로 설정하면 둘 다 꺼집니다([비밀번호 마스킹](/docs/devtools/dashboard#password-masking) 및 [비밀 정보 가리기](/docs/devtools/dashboard#secret-redaction) 참고) |
| `maskSelectors` | `string[]` | `[]` | 재생된 페이지에서 이 CSS 선택자와 일치하는 모든 요소와 그 내부의 텍스트 및 값을 추가로 마스킹합니다. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs`가 가리는 입력된 비밀번호 외에, 대시보드와 트레이스로 전달되는 모든 데이터(명령 행, 콘솔, 네트워크, DOM, 소스)에서 `••••`로 바꿀 값입니다. `{ env: 'NAME' }`은 시작 시점에 해당 환경 변수에서 값을 읽습니다. 4자 미만인 값은 경고와 함께 무시됩니다([비밀 정보 가리기](/docs/devtools/dashboard#secret-redaction) 참고) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port`와 `hostname`은 백엔드가 시작되기 전에만 적용됩니다. 백엔드는 첫 번째 드라이버가 생성될 때 시작되므로, 그 전에 `DevTools.configure(...)`를 호출하세요. 그 이후에 호출하면 이 두 값은 경고와 함께 무시됩니다. 재실행은 이 값과 관계없이 부모 프로세스의 백엔드를 그대로 사용합니다.

> **CI에서는** `headless: true`(테스트 브라우저 숨김)와 `openUi: false`(대시보드 창을 열지 않음 - CI 환경에는 디스플레이가 없음)를 모두 설정하세요. 백엔드는 설정된 포트에서 계속 실행되므로 필요하면 나중에 UI를 열 수 있습니다.

### 단언 {#assertions}

통과하거나 실패한 단언은 Actions 목록과 트레이스에 행으로 표시되며, 실패한 단언은 Errors 탭에도 표시됩니다:

- **`node:assert`:** `assert.equal(actual, expected)`는 **expected**와 **actual** 값을 담은 `assert.equal` 행이 됩니다.
- **jest의 전역 `expect`:** 각 매처 호출은 `expect.toBe`, `expect.not.toBe`, `expect.resolves.toEqual`처럼 호출 형태를 이름으로 한 행이 됩니다. 실패한 행에는 jest의 메시지와 매처가 비교한 값이 담깁니다. 스펙에서 직접 import한 `expect`(`import { expect } from '@jest/globals'`)는 별도의 인스턴스이므로 캡처되지 않습니다.
- **chai:** `expect(x).to.equal(y)`와 `x.should.equal(y)`는 `expect.equal` 행(부정형이면 `expect.not.equal`)이 되고, `assert.equal(a, b)`는 `assert.equal` 행이 됩니다. 스펙이 실제로 불러오는 chai 인스턴스가 캡처되며, 어댑터가 로드된 뒤에 등록된 chai 플러그인은 캡처되지 않습니다.

페이지에서 읽어 온 값에 대한 단언은 그 값을 읽은 요소를 함께 기록하므로, 행을 선택하면 해당 요소가 박스로 강조됩니다. 예를 들어 `expect(await heading.getText()).toBe('Secure Area')`에는 `heading`을 찾을 때 사용한 로케이터가 담깁니다. jest와 chai 자체의 오류와 출력은 그대로 유지됩니다.

</TabItem>
<TabItem value="python" label="Python">

옵션 객체는 없습니다. 테스트 코드에 devtools 전용 코드를 넣을 필요가 없습니다. pytest에서는 pytest를 설정하는 방식 그대로 어댑터를 설정하고, 스크립트에서는 `enable()`에 키워드 인자를 전달하며, 플래그가 없는 항목은 환경 변수로 설정합니다.

| pytest 플래그 | `[tool.pytest.ini_options]` | 효과 |
|---|---|---|
| `--devtools` | `devtools = true` | 이번 실행을 캡처하고 대시보드를 엽니다. |
| `--devtools-trace` | `devtools_trace = true` | 이번 실행을 캡처하되, 대시보드를 여는 대신 트레이스 아카이브를 작성합니다. `--devtools`를 포함합니다. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | 트레이스 모드: 페이지가 사용한 스타일시트와 폰트를 저장하거나(`styles`, 기본값) 아무것도 저장하지 않습니다(`none`). [스타일시트와 폰트](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)를 참고하세요. |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | 실행 전체에 아카이브 하나(`session`, 기본값) 또는 테스트당 하나를 작성합니다. 명시적인 `devtools_trace` 값이 우선하지 않는 한 `--devtools-trace`를 포함합니다([우선순위 표](#how-many-archives-and-which-ones-to-keep) 참고). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | 보관할 아카이브를 결정합니다. 같은 방식으로 `--devtools-trace`를 포함합니다. [아카이브 개수와 보관 대상](#how-many-archives-and-which-ones-to-keep)을 참고하세요. |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | 재생된 페이지에 비밀번호 필드를 입력된 그대로 기록하고, 어댑터가 전송하는 데이터에서 입력된 비밀번호와 자격 증명 헤더를 가리지 않습니다. [비밀번호 마스킹](/docs/devtools/dashboard#password-masking)을 참고하세요. |
| `--devtools-mask-selector <css>` (반복 가능) | `devtools_mask_selectors` (한 줄에 하나) | 재생된 페이지에서 선택자와 일치하는 모든 요소의 텍스트와 값을 추가로 마스킹합니다. |
| `--devtools-record-order` | `devtools_record_order = true` | 각 페이지가 응답, 타이머, 프레임, 입력 이벤트를 받은 순서를 기록하고 그 흐름 속에 각 명령의 위치를 표시하여, Replay network가 이 순서대로 재생하도록 합니다. `enable()`의 `record_order=True` 또는 `DEVTOOLS_RECORD_ORDER=1`로도 설정할 수 있습니다. [페이지 이벤트 순서 기록](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)을 참고하세요. |
| `--devtools-secret <value>` (반복 가능) | | 실행 시작부터 어댑터가 전송하는 모든 데이터에서 이 값을 가립니다. 이 값은 대시보드가 보관하는 Run-all 및 재실행 명령에서 제외되므로, 대시보드에서 재실행하면 가려지지 않습니다. `--devtools-secret-env` 사용을 권장합니다. [비밀 정보 가리기](/docs/devtools/dashboard#secret-redaction)를 참고하세요. |
| `--devtools-secret-env <NAME>` (반복 가능) | `devtools_secret_envs` (변수 이름, 한 줄에 하나) | 시작 시점에 읽은 이 환경 변수의 값을 가립니다. 재실행에도 그대로 적용됩니다. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2`도 같은 역할을 합니다. |

우선순위는 CLI, ini, 그리고 아래 환경 변수 순으로 높습니다. `pytest -o devtools=false`로 한 번의 실행에서 프로젝트 기본값을 끌 수 있으며, `pytest -o devtools_trace_policy=on`처럼 다른 항목도 같은 방식으로 재정의할 수 있습니다.

| 변수 | 효과 |
|---|---|
| `DEVTOOLS_ENABLE=1` | 플래그나 ini 옵션으로 이미 켜지지 않았을 때 캡처를 켭니다. |
| `DEVTOOLS_PORT=<n>` | 이 포트에서 이미 대기 중인 대시보드에 연결합니다. 캡처도 함께 활성화합니다. |
| `DEVTOOLS_HOST=<host>` | 대시보드에 접속할 호스트입니다(기본값 `localhost`). |
| `DEVTOOLS_TRACE=1` | 대시보드를 여는 대신 트레이스 아카이브를 작성합니다. 일반 스크립트에서는 모드를 선택하지만, pytest에서는 이것만으로 캡처가 활성화되지 않습니다. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | 트레이스 모드: 실행 전체에 아카이브 하나, 또는 테스트당 하나를 작성합니다. 주변 환경에서 상속되는 값이므로 이것만으로는 트레이스 모드가 선택되지 않습니다 - `DEVTOOLS_TRACE=1`과 함께 사용하세요. |
| `DEVTOOLS_TRACE_RESOURCES=none` | 트레이스 모드: 아카이브에 스타일시트나 폰트를 저장하지 않습니다. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | 트레이스 모드: 보관할 아카이브를 결정합니다. 주변 환경에서 상속되는 값이므로 이것만으로는 트레이스 모드가 선택되지 않습니다 - `DEVTOOLS_TRACE=1`과 함께 사용하세요. |
| `DEVTOOLS_FILMSTRIP=0` | 트레이스 모드: 촘촘한 필름스트립을 아카이브에서 제외합니다. |
| `DEVTOOLS_A11Y=0` | 트레이스 모드: 액션별 A11y 트리와 요소 영역 정보를 건너뜁니다. |
| `DEVTOOLS_MASK_INPUTS=0` | 재생된 페이지에 비밀번호 필드를 입력된 그대로 기록하고, 어댑터가 전송하는 데이터에서 입력된 비밀번호와 자격 증명 헤더를 가리지 않습니다. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | 시작 시점에 읽은 이 환경 변수들의 값을 어댑터가 전송하는 모든 데이터에서 가립니다. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | 재생된 페이지에서 일치하는 요소를 추가로 마스킹할 CSS 선택자 목록(쉼표로 구분)입니다. |
| `DEVTOOLS_OPEN=0` | 대시보드 창을 열지 않습니다(CI). |
| `DEVTOOLS_BIDI=0` | BiDi를 비활성화하며, 그에 따라 콘솔 및 네트워크 캡처도 비활성화됩니다. |
| `DEVTOOLS_RUN_ID=<id>` | 여러 프로세스를 하나의 실행으로 묶습니다. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | 자동으로 결정되는 명령 대신 지정한 명령으로 백엔드를 시작합니다. |

다음 변수는 사용자가 아니라 어댑터가 자동으로 설정합니다(예상치 못한 값이 보였을 때 알아볼 수 있도록 나열합니다): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT`, `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

백엔드는 Node 애플리케이션이므로 **모든 모드에서 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+가 필요합니다**. 이 버전들은 eMudhra 중간 CA 침해에 대응한 CA 저장소 수정이 처음 포함된 릴리스이며, 26 라인에서는 CVE-2026-143945에 대한 `JSON.parse` 수정도 처음 포함되었습니다. 홀수 라인인 23과 25는 지원하지 않습니다. 대시보드 창이 전혀 열리지 않는 트레이스 모드에서도 마찬가지입니다. 백엔드는 UI만 담당하는 것이 아니기 때문입니다. 페이지 수집기를 제공하는 것도, 전체 이벤트 스트림을 WebSocket으로 전달하는 것도 백엔드이며, 트레이스 모드에서는 아카이브를 생성하는 것도 백엔드입니다. `enable()`은 Node가 있는지 미리 확인하므로, 나중에 프로세스 생성 시간 초과로 실패하는 대신 무엇이 없는지 바로 알려 줍니다. 어댑터는 다음 순서로 백엔드를 찾거나 실행합니다: 이번 실행을 재실행으로 생성한 백엔드, `DEVTOOLS_PORT`(연결), `DEVTOOLS_BACKEND_CMD`, `selenium-devtools install-backend`로 설치한 백엔드, 마지막으로 `npx @wdio/devtools-backend@<pinned version>`. 고정 버전은 어댑터 릴리스마다 정해져 있으므로, 백엔드는 항상 어댑터와 같은 통신 규약을 사용합니다. 백엔드는 어댑터가 각 명령 후에 실행하는 페이지 스크립트(수집기의 준비 상태 확인, 주입 및 데이터 수거, 내비게이션 타이밍 읽기)도 제공하므로, JavaScript 어댑터와 동일한 스크립트가 실행됩니다. 직접 시작했거나 `DEVTOOLS_PORT` 또는 `DEVTOOLS_BACKEND_CMD`로 연결한 백엔드는 어댑터의 고정 버전 이상이어야 합니다. 그보다 오래된 백엔드에 연결하면 경고를 기록하고 DOM 재생과 내비게이션 타이밍을 끈 상태로 계속 실행합니다. 백엔드를 직접 관리하려면 [백엔드 단독 실행](/docs/devtools/dashboard#running-the-backend-on-its-own)을 참고하세요. 이미 실행 중인 백엔드를 `DEVTOOLS_PORT`로 지정하면 로컬에 Node가 없어도 됩니다.

### 단언 {#assertions-1}

통과하거나 실패한 `assert` 문은 **expected**와 **actual** 값을 담은 행으로 표시되며, 실패한 단언은 Errors 탭에도 표시됩니다. Python의 `assert`는 함수 호출이 아니라 문(statement)이므로, Node 어댑터가 `node:assert`를 패치하는 것처럼 감쌀 대상이 없습니다. 결과는 러너에서 가져옵니다.

단언 행에는 값을 읽어 온 요소도 함께 기록되므로, 행을 선택하면 해당 요소가 박스로 강조됩니다. `assert heading.text == "Secure Area"`에는 `heading`을 찾을 때 사용한 로케이터가 담기며, `get_attribute`, `is_displayed` 등 다른 요소 읽기로 얻은 값도 마찬가지입니다. 같은 테스트 안에서 그보다 앞서 수행한 읽기만 해당됩니다. `driver.title`이나 `driver.current_url`처럼 페이지 자체에서 읽은 값은, 어떤 요소의 텍스트와 같더라도 요소를 기록하지 않습니다.

**pytest에서는** 단언 재작성기(assertion rewriter)에서 값을 가져오므로, 모든 행에 실제 피연산자가 담깁니다. *통과한* 단언까지 캡처하려면 pytest의 `enable_assertion_pass_hook`이 필요한데, 플러그인이 이를 자동으로 켭니다. 한 가지 주의할 점이 있습니다. pytest는 모듈을 *재작성하는 시점에* 모듈별로 해당 훅을 넣을지 결정합니다. 따라서 플러그인을 설치하기 전에 재작성된 바이트코드가 캐시되어 있는 모듈은 계속 실패한 단언만 보고합니다. 어댑터는 수집 단계에서 이를 한 번 알리고 삭제해야 할 캐시 위치를 알려 줍니다. 이 캐시가 항상 테스트 옆의 `__pycache__`인 것은 **아닙니다**. `sys.pycache_prefix`(macOS 시스템 Python에서는 기본으로 설정됨)가 설정되어 있으면 재작성된 모든 모듈이 하나의 중앙 디렉터리 트리에 저장되기 때문입니다.

**일반 스크립트에서는** 재작성기가 없으므로, 인터프리터의 라인 이벤트에서 결과를 얻고, assert를 실행하려는 프레임에서 값을 읽습니다. 이때 사용자 코드를 실행하지 않고 읽을 수 있는 값만 해석합니다. 리터럴이나 지역 변수는 해석하지만 속성 접근이나 함수 호출은 해석하지 않습니다. 예를 들어 `driver.current_url`을 한 번 더 평가하면 WebDriver 명령이 한 번 더 전송되기 때문입니다. 이 방식으로 실제 값을 읽지 못한 단언은 요소를 기록하지 않습니다. 기대값만으로 추측하면, 예전에 같은 텍스트를 가졌던 엉뚱한 요소를 강조할 수 있기 때문입니다.

</TabItem>
</Tabs>

## 트레이스 모드 {#trace-mode}

**두 언어 모두**에서 사용할 수 있는 헤드리스 캡처 방식입니다. DevTools UI 창이 열리지 않으며, 실행 결과로 이식 가능한 트레이스 아카이브가 `test-results/` 폴더에 작성됩니다. 아카이브 형식은 WebdriverIO 트레이스 아티팩트와 동일합니다. 두 언어의 차이는 아티팩트를 얼마나 세부적으로 조정할 수 있는지, 그리고 누가 아티팩트를 생성하는지뿐입니다.

어느 언어든 트레이스 모드로 실행할 때 `DEVTOOLS_CAPTURE_TIMING=1`을 설정하면 모든 액션별 캡처에 걸린 시간을 측정합니다. 트레이스가 작성될 때 프로브별 표를 stderr에 출력하고, 원시 기록을 트레이스 옆의 `capture-timing-<pid>.ndjson`에 추가합니다. 측정만 할 뿐 동작은 바꾸지 않습니다. [캡처 비용 측정](/docs/devtools/wdio/trace-mode#measuring-capture-cost)을 참고하세요.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

세션이 끝나면 어댑터가 직접 `trace-<sessionId>.zip`(또는 디렉터리)을 작성합니다. 저장 위치는 테스트 / 설정 디렉터리 옆의 `test-results/`입니다.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // 선택 사항; 기본값 'zip'
})
```

트레이스 모드에서는 백엔드 포트 바인딩, UI 창, `screencast` 옵션이 모두 생략됩니다. 전체 기능 레퍼런스(아티팩트 내용, 뷰어, 모바일 테스트, `zip`과 `ndjson-directory` 중 무엇을 고를지)는 [트레이스 모드 페이지](/docs/devtools/wdio/trace-mode)를 참고하세요.

### 테스트별 아티팩트와 보관 {#per-test-artifacts-and-retention}

`traceGranularity: 'test'`에서는 테스트마다 별도의 아티팩트 폴더가 생성되며, `tracePolicy`가 어떤 폴더를 보관할지 결정합니다(예: `retain-on-failure`). 이 모드에서는 테스트별 `screenshot`(PNG)과 `video`(`.webm`)도 캡처할 수 있고, 프레임 단위 탐색을 위해 트레이스에 녹화되는 촘촘한 `filmstrip`도 활성화할 수 있습니다. `allure-js-commons` 러너 어댑터가 활성화되어 있으면 테스트별 트레이스 / 스크린샷 / 동영상이 Allure 리포트에 인라인으로 첨부되며 `emitArtifactsManifest`도 자동으로 켜집니다. 그렇지 않으면 `test-results/`에 작성되고 매니페스트에 기록됩니다.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

설정할 옵션 객체는 없습니다. pytest에서는 플래그를, 스크립트에서는 키워드 인자를 사용합니다:

```bash
pytest --devtools-trace tests/        # --devtools 포함
DEVTOOLS_TRACE=1 python3 login.py     # 일반 스크립트; devtools.enable(trace=True)와 동일
```

```python title="login.py"
devtools.enable(trace=True)           # 대시보드를 여는 대신 trace.zip 작성
```

아카이브는 처음 캡처된 명령이 속한 테스트 파일 옆의 `test-results/`에 저장됩니다. 스크린캐스트 동영상이 저장되는 디렉터리와 같은 곳입니다. 파일 이름은 `trace-<sessionId>.zip`이며, [테스트당 아카이브 하나](#how-many-archives-and-which-ones-to-keep)를 지정한 경우에는 각 테스트 이름을 따릅니다. 사용자 코드의 소스 위치를 가진 명령이 하나도 없으면 현재 디렉터리 아래의 `test-results/`에 저장됩니다.

**대시보드 창은 열리지 않습니다.** 이 모드에서는 아티팩트 자체가 결과물입니다. 라이브 실행은 창을 닫을 때까지 기다리므로, 창이 열리면 파일을 작성하는 작업이 대화형 세션으로 바뀌어 버립니다. 그래도 백엔드는 시작됩니다. 아카이브를 *생성*하는 것이 백엔드이기 때문입니다. 트레이스 변환 코드는 TypeScript로 작성되어 있으므로, Python 실행은 변환 코드를 따로 복사해 배포하는 대신 백엔드에 변환을 요청합니다. 이 점이 백엔드 없이 동작하는 JavaScript 어댑터의 트레이스 모드와 유일하게 다른 부분이며, [모든 모드에서 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+가 필요한](#configuration-options) 이유이기도 합니다.

트레이스 모드는 JavaScript 어댑터와 마찬가지로 페이지를 변경할 수 있는 명령 뒤에만 페이지를 캡처합니다(스크린샷, 그리고 웹 페이지라면 A11y 트리도 함께). 읽기, 대기, 조회(`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...)는 스크린샷을 찍지 않으며, 해당 행에는 마지막으로 캡처한 명령의 결과가 표시됩니다. 어댑터가 읽기로 분류하지 않은 명령은 캡처되므로, 페이지를 바꾸는 스크립트나 `actions` 체인은 캡처됩니다. 각 테스트에서 트레이스에 행이 생기는 첫 번째 명령은 읽기라도 캡처되므로, 읽기로 시작하는 테스트에도 프레임이 있습니다. 또한 테스트의 마지막 캡처 뒤에 읽기가 이어지면, 테스트가 끝날 때 한 번 더 캡처하여 마지막 캡처 시점으로 기록하고 그 캡처를 대체합니다. 네이티브 앱에서는 스크린샷과 페이지 소스를 캡처합니다.

푸시되는 스크린캐스트가 없는 경우(네이티브 앱, Safari, Firefox)에는 이 스크린샷들로 필름스트립을 만듭니다. 그래서 평소에는 캡처하지 않는 명령도 필름스트립용으로만 캡처할 수 있으며, 이때는 행 스크린샷과 A11y 트리가 생기지 않습니다. 이에 해당하는 것은 `WebDriverWait`가 보낸 명령 중 정상적으로 반환된 모든 명령(`NoSuchElementException`처럼 예외가 발생한 폴링은 제외), 그리고 마지막 프레임 이후 200ms(JavaScript 어댑터의 폴링 간격)가 지난 뒤의 기타 읽기입니다. 테스트 종료 시 캡처도 프레임에 포함되므로, 필름스트립은 테스트가 끝난 시점에서 끝납니다.

위에서 설명한 명령 행, 스크린샷과 선택자, 콘솔, 네트워크 외에도 아카이브에는 다음이 포함됩니다:

| 아카이브 항목 | 기본값 | 비활성화 |
|---|---|---|
| DOM 타임 트래블 - 플레이어가 단계별로 재생하는 DOM 변경(mutation) 스트림 | 켜짐 | - |
| 촘촘한 필름스트립 - `.webm` 대신 트레이스에 담기는 스크린캐스트 프레임 | 켜짐 | `DEVTOOLS_FILMSTRIP=0` |
| A11y 트리와 요소 오버레이 - 캡처된 명령마다 함께 읽으며, 명령당 왕복이 두 번 추가됨 | 켜짐 | `DEVTOOLS_A11Y=0` |

트레이스 모드는 `.webm`을 인코딩하지 않으므로 `ffmpeg`가 필요하지 않습니다. 프레임이 *곧* 필름스트립입니다.

**내보내기는 프로세스가 종료될 때가 아니라 실행이 끝날 때 요청됩니다.** pytest는 `sessionfinish`에서 요청하고, 스크립트의 `disable()`은 전송 채널을 닫기 전에 내보내기를 수행합니다. 따라서 창의 사용 여부와 관계없이 CI에서 아티팩트를 얻을 수 있습니다.

### 아카이브 개수와 보관 대상 {#how-many-archives-and-which-ones-to-keep}

두 가지 설정이 이를 결정하며, 두 설정 모두 트레이스 모드에서만 의미가 있습니다.

**세분성(Granularity)** - 실행에서 작성할 아카이브 수:

| `--devtools-trace-granularity` | 결과 |
|---|---|
| `session` (기본값) | 실행 전체에 아카이브 하나. |
| `test` | 테스트당 아카이브 하나. 각 아카이브에는 해당 테스트의 명령, 콘솔, 네트워크, DOM 변경, a11y 트리, 스크린캐스트 프레임만 담깁니다. |

여기에는 의도적으로 `spec` 값이 없습니다. 이 어댑터에서 스펙은 곧 테스트 파일이므로, 세 번째 값을 두더라도 결국 위 두 가지 중 하나와 같은 의미가 될 뿐입니다.

**정책(Policy)** - 작성된 아카이브 중 보관할 것:

| `--devtools-trace-policy` | 결과 |
|---|---|
| `on` (기본값) | 모두 보관합니다. |
| `retain-on-failure` | 실패한 것만 보관합니다. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | 값으로 허용되지만, 현재는 **`retain-on-failure`와 완전히 동일하게** 동작합니다. |

마지막 네 가지는 아직 재시도를 인식하지 못합니다. 기대했던 아카이브가 없는 것을 보고서야 알게 되지 않도록 분명히 밝혀 둡니다. 이 어댑터가 전송하는 데이터에는 시도 번호가 없으므로, 재시도된 테스트는 이전 결과를 덮어쓰며 재시도 여부를 판단할 방법이 아예 없습니다. 백엔드는 이 제한을 숨기지 않고 로그로 남깁니다. 나중에 더 정확한 의미를 갖게 될 이름으로 `retain-on-failure`를 쓰고 싶을 때만 이 값들을 선택하세요.

두 설정은 다음과 같이 조합됩니다:

| 세분성 | 정책 | 결과 |
|---|---|---|
| `test` | `retain-on-failure` | 실패한 테스트의 아카이브만. |
| `session` | `retain-on-failure` | 하나라도 실패하면 실행 전체의 아카이브. |
| 둘 중 어느 것이든 | `on` | 모두. |

`test` 세분성에서 보관되는 아카이브는 각각 해당 테스트의 이름을 따릅니다(`trace-<test>-<hash>.zip`). 해시는 테스트의 nodeid에서 만들어지므로, 제목이 같은 매개변수화된 케이스 두 개가 서로를 덮어쓰지 않습니다. 보관할 것이 없는 실행은 아무것도 작성하지 않는데, 바로 그것이 목적입니다. 남은 아카이브는 모두 열어 볼 가치가 있는 것들이며, 내보내기가 거부된 것은 실패가 아니라 정책이 정상적으로 동작한 결과입니다.

한 번의 실행에만 설정하려면:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

또는 커밋해 두면, 프로젝트를 클론한 기여자도 따로 안내받지 않고 같은 방식으로 캡처합니다:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`pyproject.toml`의 `[tool.pytest.ini_options]`에서도 같은 키를 사용할 수 있으며, `pytest -o devtools_trace_policy=on tests/`처럼 파일을 수정하지 않고 한 번의 실행에서만 값을 재정의할 수 있습니다. 모든 설정과 환경 변수의 용도를 주석으로 설명한 전체 예시는 저장소의 [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest)에 있습니다.

일반 스크립트에서는 같은 두 값을 키워드 인자로 전달합니다:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**둘 중 하나를 명시적으로 지정하면 트레이스 모드가 선택됩니다.** CLI 플래그, ini 옵션, `enable()` 인자 모두 마찬가지입니다. 정책이나 세분성은 라이브 모드에서 의미가 없으므로, 트레이스 모드 없이 적용하면 요청한 설정이 조용히 무시되기 때문입니다. 반면 `DEVTOOLS_TRACE_POLICY`와 `DEVTOOLS_TRACE_GRANULARITY`는 의도적으로 트레이스 모드를 선택하지 **않습니다**. export된 변수는 주변 환경에서 상속되는 값이라 같은 셸의 다른 스크립트를 위해 설정했을 수도 있습니다. 이를 근거로 라이브 실행을 트레이스 모드로 바꾸면 원하지도 않았는데 대시보드가 사라지게 됩니다. 이 변수들은 `DEVTOOLS_TRACE=1`과 함께 사용하세요. export된 트레이스 설정이 무시된 실행은 경고를 기록하므로, 아카이브가 생기지 않은 이유를 따로 찾지 않아도 됩니다.

pytest에서는 명시적인 `devtools_trace` 값이 같은 수준과 그 아래 수준에서 이 암묵적 선택보다 우선합니다. 따라서 ini 파일에 정책이나 세분성을 커밋한 프로젝트에서도 `pytest -o devtools_trace=false`로 라이브 실행을 할 수 있습니다. 명령줄(`--devtools-trace*` 플래그와 `-o`)이 한 수준이고 ini 파일이 그다음 수준이며, 아래 표에서 처음으로 해당하는 행이 결과를 결정합니다:

| 트레이스 모드를 결정하는 항목 | 결과 |
|---|---|
| `--devtools-trace` | 켜짐 |
| `-o devtools_trace=<bool>` | 지정한 값 |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, 또는 둘 중 하나에 대한 `-o` | 켜짐 |
| ini 파일의 `devtools_trace` | 지정한 값 |
| ini 파일의 정책 또는 세분성 | 켜짐 |
| `DEVTOOLS_TRACE` | 위의 항목이 모두 해당하지 않을 때 `enable()`이 읽음 |

"트레이스 끄기" 플래그는 따로 없으므로, 명령줄에서는 `-o devtools_trace=false`로 지정합니다. 트레이스 모드 없이 지정된 정책이나 세분성은 효과가 없고 그것만으로 캡처를 켜지도 않으며, 실행 시 해당 설정을 지목하는 경고가 한 번 기록됩니다.

</TabItem>
</Tabs>

### 트레이스 보기 {#viewing-the-trace}

트레이스 `.zip`은 공식 플레이어에서 열 수 있습니다. 동일한 DevTools UI를 전용 **player** 모드로 실행하는 것입니다:

```bash
npx show-trace path/to/trace.zip      # 어댑터를 설치한 프로젝트에서
npx show-trace test-results/          # 테스트별 zip이 담긴 폴더, 테스트별로 나열됨
pnpm show-trace path/to/trace.zip     # devtools 모노레포에서
```

`show-trace` 실행 파일은 `@wdio/selenium-devtools`에 포함되어 있으므로, 이 패키지를 설치한 프로젝트라면 추가 의존성 없이 사용할 수 있습니다. Python 프로젝트에는 JavaScript 어댑터가 설치되지 않지만, 어댑터가 이미 가져오는 백엔드에 같은 플레이어가 포함되어 있습니다: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Selenium 어댑터는 각 스크린샷과 함께 페이지의 **DOM 변경 스트림**과 명령별 요소 / 접근성 스냅샷을 캡처하므로, Selenium 트레이스로 플레이어의 모든 기능을 사용할 수 있습니다. DOM 타임 트래블, A11y 탭과 로케이터 선택 오버레이, Copy-for-LLM이 있는 Transcript 탭, Cucumber Feature → Scenario → Step 중첩 표시, 탐색 가능한 타임라인이 여기에 포함됩니다. Python 트레이스에도 같은 변경 스트림과 액션별 스냅샷이 담깁니다(Python에서는 요소 / a11y 읽기가 트레이스 모드 전용이며 기본적으로 켜져 있습니다). pytest에 대응하는 기능이 없는 것은 Gherkin 중첩 표시뿐입니다.

트레이스는 이식 가능한 NDJSON 스키마를 사용하므로, 같은 `.zip`(또는 디렉터리)을 호환되는 다른 트레이스 뷰어에서도 열 수 있습니다. 전체 안내는 **[Trace Player](/docs/devtools/trace-player)** 페이지를 참고하세요.

아무것도 설치하지 않고 트레이스를 열거나 트레이스 링크를 공유하려면 [trace.webdriver.io](https://trace.webdriver.io)의 [호스팅 플레이어](/docs/devtools/trace-player#hosted-player)를 사용하세요. zip 파일은 브라우저 탭 안에서 파싱되며 어디에도 업로드되지 않습니다. `?trace=<url>`로 URL에 있는 zip을 열 수 있고, [링크](/docs/devtools/trace-player#links)에 처음 열 액션과 탭을 지정할 수도 있습니다.

## 공개 API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // 런타임 옵션 설정 (위 참고)
DevTools.startTest(name, meta?)      // 이름이 있는 테스트 경계 표시 (일반 Node 스크립트 전용)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Mocha / Jest / Cucumber에서는 플러그인이 러너의 라이프사이클에 자동으로 연결되므로 `startTest` / `endTest`를 직접 호출할 필요가 없습니다. 호출하면 행이 중복으로 생성됩니다.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # 연결 및 계측; 여러 번 호출해도 결과 동일
devtools.disable()                    # 정리; 두 번 호출해도 안전
devtools.wait_for_dashboard_close()   # 창이 닫힐 때까지 대기
devtools.get_capturer()               # 활성 SessionCapturer 또는 None
devtools.dashboard_url()              # 대시보드가 제공되는 URL
devtools.export_trace()               # 지금 트레이스 아카이브 작성 (트레이스 모드 전용)
```

`enable()`은 선택적으로 `host`와 `port`를 받으며, 다음 키워드 인자도 받습니다:

```python
devtools.enable(trace=True)                            # trace.zip 작성; 창을 열지 않음
devtools.enable(trace=True, filmstrip=False)           # ... 촘촘한 필름스트립 제외
devtools.enable(trace=True, a11y=False)                # ... 액션별 요소 / a11y 읽기 제외
devtools.enable(trace_granularity='test')              # ... 테스트당 아카이브 하나 (trace=True 포함)
devtools.enable(trace_policy='retain-on-failure')      # ... 실패한 것만 보관 (trace=True 포함)
```

`filmstrip`과 `a11y`는 트레이스 모드에만 적용되며 둘 다 기본값은 켜짐입니다(`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y`로 환경 변수에서도 같은 설정을 할 수 있습니다). `trace`를 지정하지 않으면 `DEVTOOLS_TRACE` 값을 사용합니다. `trace_granularity`와 `trace_policy`를 지정하지 않으면 각각 `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY` 값을 사용하며, 둘 중 하나라도 인자로 전달하면 그것만으로 트레이스 모드가 켜집니다. [아카이브 개수와 보관 대상](#how-many-archives-and-which-ones-to-keep)을 참고하세요. 허용되지 않는 값을 지정하면, 나중에 파일이 없는 것을 보고서야 알게 되는 대신 경고와 함께 기본값을 사용합니다.

pytest에서는 플러그인이 `--devtools` / `--devtools-trace`(또는 해당 ini 옵션, 또는 `DEVTOOLS_ENABLE=1`)에 따라 이 모든 것을 처리하며, 테스트 경계는 pytest 자체 훅에서 가져옵니다. 따라서 `startTest` / `endTest`에 해당하는 호출은 없습니다.

</TabItem>
</Tabs>

## 예제 {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

실행 가능한 예제는 저장소 최상위의 `examples/` 디렉터리에 있습니다. 워크스페이스를 한 번 빌드한 뒤(`pnpm install && pnpm build`) 저장소 루트에서 실행하세요. `pnpm demo:selenium`은 기본(Cucumber) 예제를 실행하며, 러너별 예제는 다음과 같습니다:

| 디렉터리 | 러너 | 명령 |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Appium 기반 Mocha | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Python 예제는 [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py)에 있습니다. 어댑터를 설치하고 워크스페이스를 한 번 빌드한 뒤(백엔드가 준비되도록 `pnpm install && pnpm build` 실행) 저장소 루트에서 실행하세요. 데모는 `python3`를 직접 호출하므로, 해당 인터프리터에 어댑터가 설치되어 있어야 합니다: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| 예제 | 보여 주는 내용 | 명령 |
|---|---|---|
| `scripts/web_form.py` | 세 줄로 끝나는 일반 스크립트 설정 | `pnpm demo:python` |
| `scripts/login.py` | 좀 더 긴 스크립트: 내비게이션, 폼 입력, 단언 | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: Android 시계 앱, 또는 `DEVTOOLS_MOBILE_PLATFORM=ios` 설정 시 iOS 설정 앱(먼저 `pip install -r examples/selenium-py/requirements-mobile.txt` 실행) | `pnpm demo:python:mobile` |
| `pytest/` | 클래스 기반 테스트와 모듈 수준 테스트가 있는 pytest 예제로, `devtools = true`를 커밋하고 나머지 모든 설정의 역할을 주석으로 설명한 `pytest.ini`가 포함되어 있습니다. 라이브 모드로 실행되며, `DEVTOOLS_MODE=trace`를 설정하면 예제 자체의 `conftest.py`를 통해 실패한 테스트당 아카이브 하나를 작성하는 방식으로 전환됩니다(어댑터 자체는 `DEVTOOLS_MODE`를 읽지 않습니다) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## 기능 {#features}

Selenium 어댑터는 두 언어 모두에서 WebdriverIO와 동일한 DevTools UI 경험을 제공합니다. 아래 기능은 기능별 설정 없이 모두 자동으로 캡처됩니다. JavaScript에서는 기본 `DevTools.configure({})`, Python에서는 `pytest --devtools`만으로 충분합니다. 콘솔과 네트워크는 Selenium의 BiDi 핸들러를 통해 스트리밍되며, JavaScript에서는 주입된 수집기를 대체 수단으로 사용합니다. 각 링크는 해당 기능의 전체 레퍼런스로 연결됩니다.

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - 실시간 브라우저 미리보기, 명령별 스크린샷, 클릭 한 번으로 테스트/스위트 재실행
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - 실패한 테스트를 스냅샷으로 저장하고 재실행한 뒤 두 실행을 나란히 비교
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - JavaScript에서는 Mocha, Jest, Cucumber 또는 일반 스크립트를, Python에서는 pytest 또는 일반 스크립트를 자동 감지
- **[Console Logs](/docs/devtools/wdio/console-logs)** - 브라우저 콘솔 출력 캡처 및 확인
- **[Network Logs](/docs/devtools/wdio/network-logs)** - API 호출 및 네트워크 활동 모니터링
- **[Metadata](/docs/devtools/wdio/metadata)** - 브라우저 세션별 capabilities, 환경, 타이밍
- **[TestLens](/docs/devtools/wdio/testlens)** - 명령에서 해당 명령을 호출한 소스 라인으로 바로 이동
- **[Session Screencast](/docs/devtools/wdio/screencast)** - 브라우저 세션 자동 동영상 녹화
- **Navigation timings** - 내비게이션 명령이 실행될 때마다 로드 / DOM-ready / 응답 타이밍, 리소스 수, 쿠키, 문서 정보가 해당 명령 행에 첨부됩니다. 행 요약에는 `246.40 ms`처럼 로드 시간이 밀리초 단위로 소수점 둘째 자리까지 표시되며, 전체 정밀도의 타이밍 값은 행의 성능 데이터에 보관됩니다
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - UI 창 없이 이식 가능한 `trace.zip`을 생성하는 헤드리스 캡처로, 두 언어 모두 테스트별 분할과 보관을 지원합니다(JavaScript는 `traceGranularity` / `tracePolicy`, Python은 `--devtools-trace-granularity` / `--devtools-trace-policy`). 테스트별 `screenshot` / `video`와 Allure 인라인 첨부는 JavaScript에서만 지원됩니다. [트레이스 모드](#trace-mode)를 참고하세요

JavaScript에서 별도 옵션이 있는 기능은 스크린캐스트뿐입니다([설정 옵션](#configuration-options) 참고):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

Python에서는 실행 자체의 출력도 Console 탭에 표시됩니다. Python `logging` 레코드(selenium과 어댑터의 로그)와 테스트의 `print()` 출력이 해당되며, 출력은 복제(tee)되므로 터미널에도 그대로 표시됩니다.

Python에서는 스크린캐스트에 별도 설정이 필요 없습니다. Chrome은 CDP로 프레임을 스트리밍하고, 다른 브라우저는 각 명령의 스크린샷을 대신 사용합니다. `.webm`을 인코딩하려면 `PATH`에 `ffmpeg`가 있어야 합니다. 트레이스 모드에서는 같은 프레임이 `.webm` 대신 아카이브의 촘촘한 필름스트립이 되므로 인코딩이 일어나지 않고 `ffmpeg`도 필요 없습니다. 푸시되는 스트림이 없으면 필름스트립은 캡처된 명령의 스크린샷에, 최대 200ms 간격의 대기 폴링과 읽기 캡처를 더해 구성됩니다([트레이스 모드](#trace-mode) 참고).

## 동작 방식 {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

플러그인은 import 시점에 `selenium-webdriver`의 `Builder`, `WebDriver`, `WebElement` 프로토타입을 패치합니다:

- **`Builder.build()`** - 드라이버가 생성되면 세션 캡처러에 등록되고, DevTools 백엔드가 분리된 자식 프로세스로 시작됩니다.
- **모든 공개 `WebDriver` / `WebElement` 메서드** - 명령 캡처(인자 + 결과 + 스크린샷 + 호출 위치)로 감싸집니다.
- **`WebDriver.quit()`** - 원래의 quit이 실행되기 전에, await되는 정리 훅이 스크린캐스트 인코딩, WebSocket 버퍼, 최종 메타데이터를 플러시합니다.

BiDi를 사용할 수 있으면(Chrome ≥114) 콘솔 로그, JavaScript 예외, 네트워크 이벤트가 Selenium BiDi 핸들러를 통해 직접 스트리밍됩니다. 그렇지 않으면 플러그인은 브라우저 측에 주입한 수집기 스크립트를 대신 사용하므로, Safari나 Appium 세션에서도 페이지 자체의 두 가지 정보원을 통해 모든 요청이 표시됩니다. `fetch` / `XMLHttpRequest` 호출은 수집기가 패치한 경로를 거치므로 메서드, 헤더, 상태, 본문이 모두 담깁니다. 그 밖의 모든 로드(문서, 스크립트, 스타일, 이미지, 폰트)는 페이지의 Resource Timing 버퍼에서 타이밍과 크기를 가져오지만 헤더와 본문은 없으며, Safari에서는 상태도 없습니다. Network 탭은 이런 행마다 이 사실을 표시합니다.

`driver.wait()`는 무엇을 기다렸는지를 이름으로 한 하나의 행으로 표시되며, 폴링마다 행을 만드는 대신 조건이 보낸 명령들이 그 아래에 중첩됩니다. [Waits](/docs/devtools/wdio/trace-mode#waits)를 참고하세요.

페이지 측 수집기는 BiDi(`script.addPreloadScript`)를 통해 문서 시작 시점에 등록되므로, 모든 페이지는 자체 스크립트가 실행되기 전에 계측됩니다. BiDi가 없으면 각 내비게이션 후에 `<script>`를 주입하는 방식을 사용합니다. 수집기는 페이지의 **DOM 변경 스트림**과 명령별 요소 / 접근성 스냅샷을 기록하므로, 트레이스에는 각 단계의 실제 DOM을 재구성하기에 충분한 정보가 담깁니다(내비게이션별 매핑). 덕분에 플레이어는 스크린샷만으로 재생하는 데 그치지 않고 DOM 타임 트래블과 A11y 탭을 제공할 수 있습니다.

</TabItem>
<TabItem value="python" label="Python">

Python에는 패치할 프로토타입이 없으므로, Python 어댑터는 모든 명령이 거쳐 가는 메서드 하나와 selenium의 대기 루프를 감쌉니다:

- **`WebDriver.execute()`** - 모든 명령이 거쳐 가는 단일 지점입니다. 요소 메서드도 이 메서드를 호출하므로(`self._parent.execute`), 요소 클래스를 건드리지 않아도 `click`, `send_keys`, `text`가 같은 래퍼로 캡처됩니다.
- **`WebDriverWait.until()` / `until_not()`** - 대기는 클라이언트 측 루프이므로 `execute`에서는 개별 폴링으로만 보입니다. 그래서 이 메서드도 패치합니다. 대기는 무엇을 기다렸는지를 이름으로 한 하나의 행이 되고, 조건이 보낸 명령들은 그 아래에 중첩되며, 시간 초과된 대기는 `TimeoutException`을 담은 실패 행이 됩니다. [Waits](/docs/devtools/wdio/trace-mode#waits)를 참고하세요.
- **세션 설정** - 첫 번째 실제 명령이 실행될 때 드라이버가 등록되고, 메타데이터가 전송되며, BiDi, 수집기, 스크린캐스트가 준비됩니다.
- **`quit()`** - 세션이 종료되기 전에 가로채므로, 드라이버가 아직 살아 있는 동안 스크린캐스트를 인코딩하고 마지막 프레임을 플러시할 수 있습니다.

콘솔, JavaScript 예외, 네트워크는 selenium의 BiDi 계층(4.44+)을 통해 스트리밍되며, 어댑터가 `newSession` 요청에 `webSocketUrl` capability를 주입하여 BiDi를 자동으로 활성화합니다. 드라이버가 BiDi를 전혀 지원하지 않는 경우(Safari, 그리고 Appium이 제공하는 모든 세션)에는 주입된 페이지 수집기가 페이지 자체의 두 가지 정보원을 통해 Network 탭을 채웁니다. `fetch` / `XMLHttpRequest` 호출은 수집기가 패치한 경로를 거치므로 메서드, 헤더, 상태, 본문이 담깁니다. 그 밖의 모든 로드는 문서의 Resource Timing 버퍼에서 타이밍과 크기를 가져오지만 헤더와 본문은 없으며, Safari에서는 상태도 없습니다.

**DOM 변경 스트림**은 JavaScript와 같은 브라우저 측 수집기에서 수집됩니다. 수집기는 BiDi를 통해 문서 시작 시점에 등록되므로, 페이지는 자체 스크립트가 실행되기 전에 계측됩니다. BiDi를 비활성화하면(`DEVTOOLS_BIDI=0`) 수집기는 문서마다 `<script>`로 주입됩니다. Chrome에서는 브라우저가 별도의 CDP 웹소켓으로 스크린캐스트를 푸시합니다. 이 연결은 세션의 명령 채널과 분리되어 있기 때문에, Selenium 세션이 스레드 안전하지 않더라도 실제 프레임 스트림을 안전하게 받을 수 있습니다.

</TabItem>
</Tabs>

## 모바일(Appium) {#mobile-appium}

Appium 세션은 두 언어 모두에서 라이브 모드와 트레이스 모드로 캡처됩니다. 모바일 브라우저 세션은 데스크톱 세션과 같은 방식으로 캡처됩니다. 네이티브 앱은 DOM이 없으므로 명령, 스크린샷, 그리고 플랫폼의 XML 트리에서 얻은 요소 데이터를 캡처합니다. 트레이스 모드에서는 각 액션의 요소 목록과 접근성 트리를 스크린샷과 함께 읽은 앱의 페이지 소스로 구성하며, iOS에서는 이 작업이 캡처 비용의 대부분을 차지합니다. Python 어댑터는 페이지 소스를 대시보드 백엔드로 보내고, 백엔드가 트레이스를 작성할 때 이를 구성합니다. 이 어댑터는 시작 시점의 capabilities로 세션 유형을 판단하므로, 하이브리드 앱의 웹뷰 부분도 네이티브인 것처럼 캡처됩니다(컨텍스트 전환을 추적하는 것은 WebdriverIO 서비스뿐입니다).

빌드된 devtools 저장소 체크아웃의 루트에서 `pnpm demo:selenium:mobile`(JavaScript) 또는 `pnpm demo:python:mobile`(Python)로 직접 실행해 보세요(설정 단계는 [예제 실행](/docs/devtools/mobile#running-an-example) 참고). `DEVTOOLS_MOBILE_PLATFORM=ios`를 설정하면 iOS 스펙을 실행하고, `DEVTOOLS_MOBILE=web`을 설정하면 기기 자체 브라우저를 사용합니다. 사전 요구 사항은 [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md)에 있으며, 모바일에 대한 전체 레퍼런스는 [모바일 테스트 페이지](/docs/devtools/mobile)를 참고하세요. 네이티브 앱의 네트워크는 세션에서 `appium:intercept: true`를 설정하고 Appium이 appium-interceptor 플러그인을 실행하는 경우에 캡처됩니다. [네이티브 앱 네트워크](/docs/devtools/mobile#native-app-network)를 참고하세요.

## 제한 사항 {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| 제한 사항 | 세부 내용 |
|-----------|--------|
| Cucumber 개별 스텝 재실행 | Cucumber의 `--name` 필터는 개별 Gherkin 스텝이 아니라 시나리오를 대상으로 합니다. 따라서 Cucumber에서는 대시보드의 스텝별 재실행이 비활성화됩니다. |
| 헤드리스 모드 주의 사항 | `headless: true`는 `--headless=old`를 주입합니다. `--headless=new`를 사용하면 스크린캐스트의 CDP 프레임이 모두 검은색으로 나옵니다. |
| 초기 뷰포트 | 첫 번째 내비게이션이 완료되고 브라우저 측 수집기가 실제 뷰포트를 보고하기 전까지, 대시보드의 스냅샷 iframe은 1280×800을 사용합니다. |
| 병렬 워커 | Jest/Vitest 워커 프로세스는 각각 플러그인을 로드하여 별도의 실행으로 보고하므로, 대시보드에는 가장 최근 워커의 상태만 남습니다. 대시보드에서 하나의 실행으로 보려면 직렬로 실행하세요(`--runInBand`). |
| 라이브 모드의 Safari | Safari는 합성 입력을 가장 앞에 있는 창에만 전달하면서도 성공으로 보고합니다. 따라서 다른 창이 앞에 있는 동안 보낸 입력은 어디에도 전달되지 않습니다. Safari에서는 플러그인이 대시보드를 브라우저 뒤에 열고, 요소 클릭, 키 입력, clear, submit 전마다 세션의 창을 앞으로 가져옵니다. 트레이스 모드는 창을 열지 않으므로 영향을 받지 않습니다. |

</TabItem>
<TabItem value="python" label="Python">

| 제한 사항 | 세부 내용 |
|-----------|--------|
| 테스트별 스크린샷, 동영상, Allure 첨부 미지원 | 테스트별 **트레이스 아카이브**는 지원되지만(`--devtools-trace-granularity test`), JavaScript 어댑터의 테스트별 `screenshot` 및 `video` 옵션과 `allure-js-commons` 인라인 첨부에 해당하는 기능은 Python에 없습니다 - 아카이브 자체가 아티팩트입니다. |
| 재시도 인식 보관 정책 미지원 | `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries`는 값으로 허용되지만 `retain-on-failure`와 완전히 동일하게 동작합니다. 전송되는 데이터에 시도 번호가 없으므로, 재시도된 테스트는 이전 결과를 덮어씁니다. 백엔드는 이 제한을 로그로 남깁니다. |
| 모든 모드에서 Node 필요 | 백엔드는 Node 애플리케이션입니다. 페이지 수집기를 제공하고, 이벤트 스트림을 전달하며, 트레이스 아카이브를 생성합니다. 따라서 창이 열리지 않는 트레이스 모드에서도 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+가 있어야 합니다. 백엔드는 어댑터가 찾거나 실행합니다. |
| 브라우저 옵션은 직접 설정 | `headless` 옵션은 없습니다. 평소처럼 selenium 자체의 `Options` 객체로 Chrome을 설정하세요. |
| 라이브 모드 동영상에는 ffmpeg 필요 | `PATH`에 `ffmpeg`가 없으면 `.webm` 인코딩은 오류 없이 경고와 함께 건너뜁니다. 트레이스 모드는 인코딩을 하지 않으므로(프레임이 필름스트립에 저장됨) ffmpeg가 전혀 필요하지 않습니다. |

</TabItem>
</Tabs>