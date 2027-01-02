---
id: debug-webdriverio-tests
title: WebdriverIO 테스트 디버깅
description: "DevTools로 각 단계의 페이지, 스크린샷, 네트워크 요청, 콘솔 출력을 재생하여 WebdriverIO 테스트가 로컬 머신에서 또는 CI에서만 실패하는 이유를 찾아보세요."
---

실패한 WebdriverIO 테스트는 어떤 명령이나 어서션이 실패했는지는 알려주지만, 그 순간 페이지가 어떤 모습이었는지, 어떤 요청이 실패했는지, 브라우저 콘솔에 무엇이 출력되었는지는 알려주지 않습니다. [WebdriverIO DevTools](/docs/devtools)는 모든 명령에 대해 이러한 정보를 전부 기록합니다. **라이브 모드**를 사용하면 실패하는 테스트를 관찰하고 각 단계를 검사한 뒤 로컬 머신에서 다시 실행할 수 있으며, **트레이스 모드**를 사용하면 CI에서 발생한 모든 실패를 재생 가능한 파일로 보관할 수 있습니다. Mocha, Jasmine, Cucumber와 함께 작동하며, 데스크톱 및 모바일 브라우저와 Appium 앱에서도 사용할 수 있습니다. 네이티브 앱에는 페이지나 브라우저 콘솔이 없으므로, DevTools는 대신 각 단계의 스크린샷과 요소 트리를 기록합니다. 자세한 내용은 [모바일 테스트](/docs/devtools/mobile)를 참조하세요.

## DevTools 설정 {#set-up-devtools}

서비스를 설치합니다:

```sh
npm install @wdio/devtools-service --save-dev
```

설정에 추가합니다:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

이 서비스에는 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+ 버전과 WebDriver BiDi를 지원하는 브라우저 세션(Chrome 114+, Firefox 130+)이 필요하며, WebDriver BiDi는 WebdriverIO가 자동으로 활성화합니다. 모든 옵션은 [WebdriverIO DevTools](/docs/devtools/wdio) 페이지에서 확인할 수 있습니다.

## 로컬 머신에서 실패하는 테스트 디버깅 {#debug-a-failing-test-on-your-machine}

실패하는 스펙을 실행합니다:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

DevTools 대시보드가 새 브라우저 창에서 열리고 테스트가 실행됨에 따라 내용이 채워집니다. 실행이 끝나면:

1. 사이드바에서 실패한 테스트를 선택합니다. **Actions** 목록에 명령이 실행된 순서대로 표시되며, 실패한 명령이 표시됩니다.
2. 명령을 선택합니다. 브라우저 창에 해당 명령 실행 직후의 페이지가 표시되므로, 예상한 요소가 존재했는지, 숨겨져 있었는지, 또는 다른 요소에 가려져 있었는지 확인할 수 있습니다.
3. 하단 탭을 사용하여 원인을 찾습니다:

| 알고 싶은 내용 | 확인할 곳 |
| --- | --- |
| 오류와 오류를 발생시킨 코드 줄 | **Errors**, 그다음 **Source**에서 테스트 코드 확인 |
| 선택한 명령이 어떤 인자로 호출되었고 무엇을 반환했는지 | **Log** |
| API 호출이 실패했거나 예상치 못한 값을 반환했는지 | **Network**, 그다음 요청을 선택하여 헤더, 상태, 타이밍 확인 |
| 앱이 오류를 기록했거나 예외를 발생시켰는지 | **Console** |

4. 테스트나 앱을 수정한 다음, 테스트 행의 ▶를 클릭하여 해당 테스트만 다시 실행합니다. 재실행은 새로운 테스트 프로세스에서 시작되므로 수정된 코드가 실행되며, 결과는 같은 창으로 스트리밍됩니다.

대신 테스트의 특정 지점에서 멈추고 명령을 직접 시도해 보려면 [`browser.debug()`](/docs/debugging#the-debug-command)를 사용하세요.

## 로컬에서는 통과하지만 CI에서 실패하는 테스트 디버깅 {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI에는 대시보드를 열 화면이 없으므로 대신 트레이스를 기록합니다. CI에서만 트레이스 모드로 전환하고, 실패한 테스트만 보관하도록 설정합니다:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

각 워커가 끝날 때 서비스는 보관한 모든 트레이스의 경로를 출력합니다:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

트레이스는 WebdriverIO 설정 파일 옆의 `test-results/` 폴더에 기록되며, `outputDir`을 설정한 경우에는 그 안에 기록됩니다. 통과한 테스트는 아무것도 기록하지 않으므로, 모두 성공한 실행에서는 업로드할 것이 남지 않습니다. 이 폴더를 빌드 아티팩트로 업로드하세요. GitHub Actions의 경우:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

트레이스를 열려면 아티팩트를 다운로드하고 압축을 푼 다음 다음 명령을 실행합니다:

```sh
npx show-trace test-results/
```

[트레이스 플레이어](/docs/devtools/trace-player)는 모든 테스트를 결과와 함께 나열하며, 실패한 테스트를 먼저 표시합니다. 대시보드와 동일한 탭을 제공하며, 추가로 DOM 타임 트래블, 작동하는 셀렉터를 복사할 수 있는 **A11y** 탭, 그리고 실행 과정을 탐색할 수 있는 필름스트립을 제공합니다. 아무것도 설치하지 않고 트레이스를 열려면 폴더를 [trace.webdriver.io](https://trace.webdriver.io)에 끌어다 놓으세요. 파일은 브라우저 탭 내에서 읽히며 어디에도 업로드되지 않습니다.

트레이스는 기본적으로 비밀번호 필드와 `Authorization`, `Cookie`, `Set-Cookie` 헤더를 마스킹합니다. 트레이스를 공유하기 전에 API 토큰 등 다른 값에 대해서는 [`secrets`](/docs/devtools/dashboard#secret-redaction) 옵션을 추가하세요.

## 불안정한(flaky) 테스트 디버깅 {#debug-a-flaky-test}

불안정한 테스트는 한 번의 실행에서는 실패하고 다음 실행에서는 통과합니다. 두 개의 로그를 나란히 읽는 대신 두 실행을 비교하세요.

로컬 머신에서는 실패한 테스트의 행에 마우스를 올리고 ▶ 옆의 버그-재생 아이콘을 클릭합니다. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun)은 실패한 실행을 보존하고 테스트를 다시 실행한 다음, 두 실행을 명령 단위로 정렬한 **Compare** 탭을 엽니다. 두 실행이 처음으로 달라지는 명령이 어서션의 예상값 및 실제값과 함께 강조 표시됩니다.

CI에서는 실패한 테스트를 한 번 재시도하도록 설정하고, 이전 섹션의 정책을 변경하여 재시도가 필요했던 모든 테스트도 보관하도록 합니다:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

각 시도는 자체 폴더에 기록됩니다. 예를 들어 첫 번째 시도는 `test-results/login_e2e-logs-in-chrome/trace.zip`, 재시도는 `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`에 기록되므로, 실패한 시도와 통과한 시도를 나란히 열어볼 수 있습니다. `specFileRetries`로 설정한 재시도는 새 워커에서 실행되므로 재시도로 추적되지 않습니다. 프레임워크 자체의 재시도(`mochaOpts.retries` 또는 `cucumberOpts.retry`)를 사용하세요. 다른 정책은 [보관 정책](/docs/devtools/wdio/trace-mode#retention--tracepolicy)에 나와 있습니다.

## 코딩 에이전트에게 실패 분석 맡기기 {#hand-a-failure-to-a-coding-agent}

모든 트레이스에는 테스트의 명령과 셀렉터, 값, 오류를 정리한 Markdown 요약인 `transcript.md`가 포함되어 있습니다. 에이전트에게 실패한 테스트의 폴더를 지정하고 `transcript.md`를 먼저 읽도록 요청하거나, 플레이어의 **Transcript** 탭에서 **Copy**를 클릭하여 트랜스크립트와 실패 오류를 채팅에 붙여넣으세요. `traceFormat: 'ndjson-directory'`를 설정하면 에이전트가 압축을 풀지 않고도 읽을 수 있는 일반 파일로 트레이스가 기록됩니다. 나머지 설정은 [AI 에이전트](/docs/ai-agents)에서 다룹니다.

## 문제 해결 {#troubleshooting}

**실패한 실행 후에 `test-results/`가 비어 있습니다.** 위 설정이 트레이스 모드를 선택하도록 작업이 `CI`가 설정된 상태로 실행되는지 확인하고, 출력에서 `DevTools trace saved to` 줄을 찾아보세요. `tracePolicy: 'retain-on-failure'`를 사용하면 실패한 후 재시도에서 통과한 테스트는 통과한 것으로 간주되어 보관되지 않습니다. 이를 보관하려면 `'retain-on-failure-and-retries'`를 사용하세요.

**네이티브 앱에서 Network 탭이 비어 있습니다.** 네이티브 앱에는 요청을 읽어올 페이지가 없으며, Appium은 WebDriver BiDi를 제공하지 않습니다. [네이티브 앱 네트워크](/docs/devtools/mobile#native-app-network)에 설명된 대로, Appium 3의 Android에서 작동하는 appium-interceptor 플러그인으로 앱의 트래픽을 캡처하세요. Appium 세션의 경우 capability 블록에 `'wdio:enforceWebDriverClassic': true`도 설정하세요.

## 다음 단계 {#next-steps}

- [트레이스 모드](/docs/devtools/wdio/trace-mode): 세분화 수준, 보관 정책, 스크린샷, 비디오를 포함한 모든 트레이스 옵션.
- [트레이스 플레이어](/docs/devtools/trace-player): 플레이어의 탭, 키보드 단축키, 공유 가능한 링크.
- [모바일 테스트](/docs/devtools/mobile): Android 및 iOS에서 Appium 테스트 디버깅.
- [Allure 통합](/docs/devtools/allure): Allure 리포트에 트레이스 첨부.
- [디버깅](/docs/debugging): `browser.debug()`, IDE 중단점, 프로파일링.