---
id: debug-nightwatch-tests
title: Nightwatch 테스트 디버깅
description: "Nightwatch.js 테스트를 수정하지 않고, 각 명령의 페이지, 스크린샷, 네트워크 요청, 콘솔 출력을 로컬 머신과 CI에서 재생하여 디버깅합니다."
---

실패한 Nightwatch 테스트는 어떤 명령이나 어설션이 실패했는지는 알려 주지만, 그 순간 페이지가 어떻게 보였는지, 어떤 요청이 실패했는지, 브라우저 콘솔에 무엇이 출력되었는지는 알려 주지 않습니다. [WebdriverIO DevTools](/docs/devtools)는 Nightwatch 설정에 항목 하나만 추가하면 테스트 파일을 변경하지 않고도 모든 Nightwatch 명령에 대해 이 모든 정보를 기록합니다. **라이브 모드**를 사용하면 실패하는 테스트를 지켜보고, 각 단계를 검사하고, 로컬 머신에서 다시 실행할 수 있습니다. **트레이스 모드**를 사용하면 CI에서 발생한 실패를 재생 가능한 파일로 보관할 수 있습니다. Nightwatch의 `describe`/`it` 인터페이스, exports-object 인터페이스, Cucumber에서 동작하며, 데스크톱 및 모바일 브라우저와 Appium 앱을 지원합니다. 네이티브 앱에는 페이지나 브라우저 콘솔이 없으므로, DevTools는 대신 각 단계의 스크린샷과 요소 트리를 기록합니다. 자세한 내용은 [모바일 테스트](/docs/devtools/mobile)를 참고하세요.

## DevTools 설정하기 {#set-up-devtools}

어댑터를 설치합니다:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

설정 파일에 `globals`로 추가합니다:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'`는 어댑터가 Chrome에서 네트워크 요청을 읽을 수 있게 해 줍니다. `webSocketUrl: true`는 각 페이지 자체의 스크립트가 실행되기 전에 어댑터가 페이지 레코더를 로드할 수 있게 해 주므로, 페이지 이동 직후에도 재생되는 페이지가 정확합니다. 어댑터를 사용하려면 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+와 Nightwatch 3 이상이 필요합니다. Cucumber를 사용하는 경우 [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) 페이지에 나온 대로 해당 훅도 등록하세요.

테스트는 그대로 유지됩니다. 다음은 일반적인 Nightwatch 테스트입니다:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## 로컬 머신에서 실패하는 테스트 디버깅하기 {#debug-a-failing-test-on-your-machine}

실패하는 테스트를 실행합니다:

```sh
npx nightwatch tests/login.js
```

DevTools 대시보드가 새 브라우저 창에서 열리고, 테스트가 실행되는 동안 내용이 채워집니다. 테스트가 끝난 후에도 결과를 살펴볼 수 있도록 실행은 열린 상태로 유지되며, 대시보드 창을 닫으면 종료됩니다. 그런 다음:

1. 사이드바에서 실패한 테스트를 선택합니다. **Actions** 목록에 명령이 실행된 순서대로 표시되며, 실패한 명령에는 표시가 되어 있습니다.
2. 명령을 선택합니다. 브라우저 창에 해당 명령 실행 직후의 페이지가 표시되므로, 기대한 요소가 있었는지, 숨겨져 있었는지, 가려져 있었는지 확인할 수 있습니다.
3. 하단 탭을 사용해 원인을 찾습니다:

| 알고 싶은 내용 | 확인할 곳 |
| --- | --- |
| 오류와 오류를 발생시킨 코드 줄 | **Errors**, 그다음 테스트 코드를 보려면 **Source** |
| 선택한 명령이 어떤 인수로 호출되었고 무엇을 반환했는지 | **Log** |
| API 호출이 실패했거나 예상치 못한 값을 반환했는지 | **Network**, 그다음 요청을 선택해 헤더, 상태, 타이밍 확인 |
| 앱이 오류를 기록했거나 예외를 던졌는지 | **Console** |

4. 테스트나 앱을 수정한 후, 테스트 행의 ▶를 클릭해 해당 테스트만 다시 실행합니다. 재실행은 설정 파일을 사용해 Nightwatch를 새로 시작하므로 수정된 코드가 실행되며, 결과는 같은 창에 보고됩니다.

`.not`을 포함한 `browser.assert` 및 `browser.verify` 검사는 각각 별도의 행으로 표시되며, 기대값과 실제값을 함께 보여 줍니다.

## 로컬에서는 통과하지만 CI에서 실패하는 테스트 디버깅하기 {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI에는 대시보드를 열 화면이 없으므로 대신 트레이스를 기록합니다. CI에서만 트레이스 모드로 전환하세요:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

이렇게 하면 브라우저 세션마다 하나의 트레이스가 테스트 옆의 `test-results/` 폴더에 기록됩니다. Cucumber 시나리오와 exports-object 인터페이스의 경우 테스트마다 하나의 트레이스를 기록하고 실패한 트레이스만 보관할 수 있습니다:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

`describe`/`it` 인터페이스에서는 Nightwatch가 파일당 한 번만 테스트 시작을 알리므로, 테스트별 트레이스가 파일 전체를 포함하게 되고 파일의 첫 번째 테스트 이름이 붙습니다. 이 경우에는 기본값인 세션당 하나의 트레이스를 유지하세요.

폴더를 빌드 아티팩트로 업로드합니다. GitHub Actions에서는 다음과 같습니다:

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

```sh
npx show-trace test-results/
```

[트레이스 플레이어](/docs/devtools/trace-player)는 모든 트레이스를 결과와 함께 나열하며, 실패한 트레이스를 먼저 보여 줍니다. 대시보드와 같은 탭을 제공하며, 여기에 더해 DOM 타임 트래블, Nightwatch 명령에 붙여 넣을 수 있는 CSS 로케이터를 복사해 주는 **A11y** 탭과 요소 오버레이, 그리고 실행 과정을 탐색할 수 있는 필름스트립을 제공합니다. 아무것도 설치하지 않고 트레이스를 열려면 폴더를 [trace.webdriver.io](https://trace.webdriver.io)에 끌어다 놓으세요. 파일은 브라우저 탭에서 읽히며 어디에도 업로드되지 않습니다.

트레이스는 기본적으로 비밀번호 필드와 `Authorization`, `Cookie`, `Set-Cookie` 헤더를 마스킹합니다. 트레이스를 공유하기 전에 API 토큰 같은 다른 값을 가리려면 [`secrets`](/docs/devtools/dashboard#secret-redaction) 옵션을 추가하세요.

## 불안정한(flaky) 테스트 디버깅하기 {#debug-a-flaky-test}

불안정한 테스트는 한 번은 실패하고 다음 실행에서는 통과합니다. 두 개의 로그를 나란히 읽는 대신 두 실행을 비교하세요.

로컬 머신에서 실패한 테스트의 행에 마우스를 올리고 ▶ 옆의 버그 및 재생 아이콘을 클릭합니다. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun)은 실패한 실행을 보존한 채 테스트를 다시 실행하고, 두 실행을 명령 단위로 정렬한 **Compare** 탭을 엽니다. 두 실행이 처음으로 달라지는 명령이 어설션의 기대값 및 실제값과 함께 강조 표시됩니다.

CI에서는 Nightwatch의 `--retries`가 어댑터에 알리지 않고 같은 실행 안에서 테스트를 다시 실행하므로, 테스트가 재시도되었다는 이유만으로 트레이스를 보관할 수는 없습니다. 실패한 후 통과한 테스트는 통과한 것으로 간주됩니다. CI에서 불안정한 테스트를 잡으려면, 이를 추적하는 실행에서는 모든 트레이스를 보관하세요. 위의 첫 번째 CI 설정처럼 `tracePolicy`를 생략하면 트레이스 모드가 모든 것을 보관합니다.

## 코딩 에이전트에게 실패 넘기기 {#hand-a-failure-to-a-coding-agent}

모든 트레이스에는 테스트의 명령과 해당 셀렉터, 값, 오류를 정리한 Markdown 요약인 `transcript.md`가 포함되어 있습니다. 에이전트에게 실패한 테스트의 트레이스를 알려 주고 먼저 `transcript.md`를 읽도록 요청하거나, 플레이어의 **Transcript** 탭에서 **Copy**를 클릭해 트랜스크립트와 실패한 오류를 채팅에 붙여 넣으세요.

## 문제 해결 {#troubleshooting}

**Network 탭이 비어 있습니다.** 설정 단계에 나온 대로 `desiredCapabilities`에 `'goog:loggingPrefs': { performance: 'ALL' }`를 추가하세요. 콘솔 메시지와 네트워크 요청을 실시간으로 받으려면 capabilities에 `webSocketUrl: true`를 설정하고 `nightwatchDevtools()`에 `bidi: true`도 전달하세요.

**로그에 `Could not find nightwatch config`와 `test rerun will be unavailable`이 표시됩니다.** ▶ 버튼과 Preserve & Rerun 버튼은 설정 파일을 사용해 Nightwatch를 다시 시작하므로, 어댑터가 설정 파일을 찾을 수 있어야 합니다. 어댑터는 `--config`(또는 `-c`)로 전달된 파일을 사용하고, 그렇지 않으면 현재 폴더나 그 상위 폴더에서 처음 발견되는 `nightwatch.conf.*`를 사용합니다. `--config`를 전달하거나, 설정 파일이 있는 폴더 또는 그 하위 폴더에서 Nightwatch를 실행하세요.

**테스트가 끝난 후에도 실행이 종료되지 않습니다.** 라이브 모드에서는 대시보드 창을 닫을 때까지 실행이 대기합니다. Ctrl+C를 눌러 실행을 종료하고 창은 열어 두거나, CI에서는 트레이스 모드를 사용하세요.

## 다음 단계 {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): 모든 옵션, Cucumber 설정, 스크린캐스트, BiDi 캡처.
- [트레이스 모드](/docs/devtools/wdio/trace-mode): 트레이스에 포함되는 내용과 세분화 수준 및 보존 방식.
- [트레이스 플레이어](/docs/devtools/trace-player): 플레이어의 탭, 키보드 단축키, 공유 가능한 링크.
- [모바일 테스트](/docs/devtools/mobile): Android와 iOS에서 Appium 테스트 디버깅.