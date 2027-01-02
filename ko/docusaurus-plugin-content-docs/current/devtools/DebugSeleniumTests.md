---
id: debug-selenium-tests
title: Selenium 테스트 디버깅
description: "JavaScript 또는 pytest를 사용하는 Python에서 Selenium WebDriver 테스트를 디버깅하세요. 로컬 머신과 CI 모두에서 각 명령의 페이지, 스크린샷, 네트워크 요청, 콘솔 출력을 재생할 수 있습니다."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

실패한 Selenium 테스트는 `NoSuchElementException`이나 시간 초과된 대기 같은 스택 트레이스를 제공하지만, 그 순간 페이지가 어떻게 보였는지, 어떤 요청이 실패했는지, 브라우저 콘솔에 무엇이 출력되었는지는 알려주지 않습니다. [WebdriverIO DevTools](/docs/devtools)는 JavaScript(Mocha, Jest, Cucumber 또는 일반 스크립트)와 Python(pytest 또는 일반 스크립트)으로 작성된 Selenium 테스트의 모든 WebDriver 명령에 대해 이 모든 정보를 기록합니다. **라이브 모드**를 사용하면 로컬 머신에서 실패한 테스트를 지켜보고, 각 단계를 검사하고, 다시 실행할 수 있습니다. **트레이스 모드**를 사용하면 CI에서 발생한 모든 실패를 재생 가능한 파일로 보관할 수 있습니다. 테스트를 다시 작성하거나 WebdriverIO로 전환할 필요가 없습니다.

## pytest로 Python에서 실패한 Selenium 테스트 디버깅하기 {#debug-a-failing-selenium-test-in-python-with-pytest}

Python 사용자는 npm 패키지 `@wdio/selenium-devtools`가 아닌 PyPI의 `selenium-devtools-py`를 설치합니다. 전체 과정은 세 개의 명령으로 이루어지며, 테스트 파일은 그대로 유지됩니다:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools`는 테스트가 실행되는 동안 대시보드를 엽니다. CI에서는 대신 `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure`를 추가하여 실패한 각 테스트의 재생 가능한 트레이스를 보관하세요. 각 단계의 자세한 내용은 아래 탭에서 **Python**을 선택하세요.

## DevTools 설정하기 {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

어댑터를 설치합니다:

```sh
npm install @wdio/selenium-devtools --save-dev
```

테스트 파일 맨 위에서 어댑터를 import합니다. Mocha, Jest, Cucumber에서는 이 한 줄이 설정의 전부이며, 어댑터가 러너와 테스트를 스스로 찾아냅니다.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

어댑터에는 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+와 `selenium-webdriver` 4.8 이상이 필요합니다. Jest, Cucumber 및 일반 스크립트 설정은 [Selenium DevTools](/docs/devtools/selenium#setup) 페이지에 있습니다.

</TabItem>
<TabItem value="python" label="Python">

어댑터를 설치한 다음, 대시보드 백엔드를 한 번 설치합니다:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest에서는 테스트 파일에 아무것도 추가하지 않습니다. 다음은 일반적인 Selenium 테스트입니다:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

대시보드 백엔드가 Node 애플리케이션이므로, 어댑터에는 Python 3.10+, `selenium>=4.44`, 그리고 `PATH`에 있는 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+가 필요합니다. 일반 스크립트 설정은 [Selenium DevTools](/docs/devtools/selenium#setup) 페이지에 있습니다.

</TabItem>
</Tabs>

## 로컬 머신에서 실패한 테스트 디버깅하기 {#debug-a-failing-test-on-your-machine}

실패하는 테스트를 실행합니다:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

DevTools 대시보드가 새 브라우저 창에서 열리고 테스트가 실행됨에 따라 내용이 채워집니다. 실행이 끝나면:

1. 사이드바에서 실패한 테스트를 선택합니다. **Actions** 목록에 WebDriver 명령이 실행된 순서대로 표시되며, 실패한 명령은 표시되어 있습니다.
2. 명령을 선택합니다. 브라우저 창에 해당 명령 실행 직후의 페이지가 표시되므로, 기다리던 요소가 존재했는지, 숨겨져 있었는지, 가려져 있었는지 확인할 수 있습니다.
3. 하단 탭을 사용하여 원인을 찾습니다:

| 알고 싶은 것 | 확인할 곳 |
| --- | --- |
| 오류와 오류를 발생시킨 줄 | **Errors**, 그다음 **Source**에서 테스트 코드 확인 |
| 선택한 명령이 어떤 인자로 호출되었고 무엇을 반환했는지 | **Log** |
| API 호출이 실패했거나 예상치 못한 값을 반환했는지 | **Network**, 그다음 요청을 선택하여 헤더, 상태, 타이밍 확인 |
| 앱이 오류를 기록했거나 예외를 던졌는지 | **Console** |

4. 테스트나 앱을 수정한 다음, 테스트 행의 ▶를 클릭하여 해당 테스트만 다시 실행합니다. 재실행은 새 프로세스에서 시작되므로 수정된 코드가 실행되며, 결과는 같은 창에 보고됩니다.

JavaScript의 `node:assert`와 pytest의 일반 `assert`에서 나온 어설션은 예상값과 실제값을 담은 별도의 행으로 표시되므로, 잘못된 값이 해당 값을 읽은 명령 옆에 목록으로 나타납니다.

## 로컬에서는 통과하지만 CI에서 실패하는 테스트 디버깅하기 {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI에는 대시보드를 열 화면이 없으므로, 대신 트레이스를 기록하고 실패한 테스트만 보관합니다.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

테스트 파일이 import하는 모듈에서 어댑터를 한 번 설정하고, CI에서만 트레이스 모드로 전환합니다:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

각 테스트 파일에서 `@wdio/selenium-devtools` 대신 해당 모듈을 import합니다:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

이 모듈은 얼마나 많은 테스트 파일이 import하든 한 번만 실행되며, 첫 번째 드라이버가 생성되기 전, 즉 어댑터가 옵션을 읽는 시점 이전에 실행됩니다.

</TabItem>
<TabItem value="python" label="Python">

CI 명령줄에 트레이스 옵션을 전달합니다. granularity나 policy를 지정하면 그것만으로 트레이스 모드가 켜집니다:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

트레이스는 테스트 파일 옆의 `test-results/` 폴더에 기록됩니다. 통과한 테스트는 아무것도 기록하지 않으므로, 성공한 실행에서는 업로드할 것이 남지 않습니다. 폴더를 빌드 아티팩트로 업로드하세요. GitHub Actions에서는 다음과 같습니다:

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

트레이스를 열려면 아티팩트를 다운로드하고 압축을 푼 다음 실행합니다:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[트레이스 플레이어](/docs/devtools/trace-player)는 모든 테스트를 결과와 함께 나열하며, 실패한 테스트가 먼저 표시됩니다. 대시보드와 동일한 탭에 더해 DOM 타임 트래블, 테스트가 다룬 모든 요소에 대해 동작하는 로케이터를 복사해 주는 **A11y** 탭과 요소 오버레이, 그리고 실행 과정을 탐색할 수 있는 필름스트립을 제공합니다. 아무것도 설치하지 않고 트레이스를 열려면 폴더를 [trace.webdriver.io](https://trace.webdriver.io)에 끌어다 놓으세요. 파일은 브라우저 탭 안에서 읽히며 어디에도 업로드되지 않습니다.

트레이스는 기본적으로 비밀번호 필드와 `Authorization`, `Cookie`, `Set-Cookie` 헤더를 마스킹합니다. 트레이스를 공유하기 전에 API 토큰 같은 다른 값에 대해서는 [시크릿](/docs/devtools/dashboard#secret-redaction)을 추가하세요. JavaScript에서는 `secrets` 옵션을, pytest에서는 `--devtools-secret-env <NAME>`을 사용합니다.

## 불안정한(flaky) 테스트 디버깅하기 {#debug-a-flaky-test}

불안정한 테스트는 한 번 실행에서는 실패하고 다음 실행에서는 통과합니다. 두 로그를 나란히 읽기보다는 두 실행을 비교하세요.

로컬 머신에서는 실패한 테스트의 행에 마우스를 올리고 ▶ 옆의 버그-재생 아이콘을 클릭합니다. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun)은 실패한 실행을 보존하고, 테스트를 다시 실행한 다음, 콘솔과 네트워크를 포함하여 두 실행을 명령 단위로 정렬한 **Compare** 탭을 엽니다. 두 실행이 처음으로 달라지는 명령이 강조 표시됩니다. 이 기능은 JavaScript와 Python 모두에서 동작합니다.

CI에서는 실패한 테스트를 재시도하고, 재시도가 필요했던 모든 테스트의 트레이스를 보관합니다:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

이전 섹션의 `test/devtools.js`에서 policy를 변경합니다:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

그런 다음 재시도 옵션과 함께 Mocha를 실행합니다:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

각 시도는 자체 폴더에 기록되며, 재시도에는 `-retry1` 접미사가 붙으므로 실패한 시도와 통과한 시도를 나란히 열어볼 수 있습니다. 재시도 인식 보관 기능은 Mocha에서 검증되었습니다. 다른 정책은 [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy)에 나열되어 있습니다.

</TabItem>
<TabItem value="python" label="Python">

Python 어댑터는 자신이 기록 중인 테스트가 몇 번째 시도인지 알지 못하므로, 재시도 인식 정책은 `retain-on-failure`처럼 동작합니다. 즉, 실패한 후 재시도에서 통과한 테스트는 보관되지 않습니다. CI에서 불안정한 테스트를 잡으려면, 이를 추적하는 실행에서 모든 테스트의 트레이스를 보관하세요:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## 코딩 에이전트에게 실패 전달하기 {#hand-a-failure-to-a-coding-agent}

모든 트레이스에는 테스트 명령을 셀렉터, 값, 오류와 함께 요약한 Markdown 파일인 `transcript.md`가 포함되어 있습니다. 에이전트에게 실패한 테스트의 트레이스를 알려주고 먼저 `transcript.md`를 읽도록 요청하거나, 플레이어의 **Transcript** 탭에서 **Copy**를 클릭하여 트랜스크립트와 실패 오류를 채팅에 붙여 넣으세요.

## 문제 해결 {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). 어댑터가 대시보드 창을 열 Chrome을 찾지 못했습니다. 실행은 계속되므로, 출력된 URL을 아무 브라우저에서나 여세요.

**CI에서 대시보드 창을 열려고 합니다.** 위에 나온 대로 CI에서는 트레이스 모드를 사용하세요. 창 없이 라이브 모드를 유지하려면 `DevTools.configure()`에서 `openUi: false`(JavaScript)를 설정하거나 `DEVTOOLS_OPEN=0`(Python)을 설정하세요.

**Python 실행에서 아무것도 캡처되지 않습니다.** 캡처는 옵트인 방식입니다. `--devtools` 또는 `--devtools-trace`를 전달하거나, pytest 설정에서 `devtools = true`를 설정하세요. 트레이스 모드에서도 백엔드가 필요하므로 Node.js가 `PATH`에 있는지 확인하고, `selenium-devtools backend-path`를 실행하여 백엔드가 설치되어 있는지 확인하세요.

**하나의 테스트에 두 개의 행이 나타납니다.** `DevTools.startTest()`와 `DevTools.endTest()`는 일반 스크립트 전용입니다. Mocha, Jest 또는 Cucumber에서는 어댑터가 각 테스트의 시작과 끝을 이미 알고 있으므로, 해당 호출을 제거하세요.

## 다음 단계 {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): JavaScript와 Python의 모든 옵션, 그리고 Jest, Cucumber 및 일반 스크립트 설정.
- [Trace Mode](/docs/devtools/wdio/trace-mode): 트레이스에 포함되는 내용과 granularity 및 retention의 동작 방식.
- [Trace Player](/docs/devtools/trace-player): 플레이어의 탭, 키보드 단축키 및 공유 가능한 링크.
- [Mobile Testing](/docs/devtools/mobile): Android와 iOS에서 Appium 테스트 디버깅.
- [Allure Integration](/docs/devtools/allure): Allure 리포트에 트레이스 첨부.