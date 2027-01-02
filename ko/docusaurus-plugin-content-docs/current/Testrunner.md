---
id: testrunner
title: 테스트러너
description: "@wdio/cli에서 WDIO 테스트러너를 설치하고 config, run, install, repl, session 명령어로 테스트 스위트를 설정하고 실행합니다."
---

WebdriverIO 테스트러너는 구성 파일을 기반으로 테스트 스위트를 실행합니다. capability마다 워커를 하나씩 시작하고, 프레임워크, 서비스, 리포터를 연결한 뒤 spec을 병렬로 실행합니다. 모든 테스트 프로젝트에서 테스트러너를 사용하세요. [독립 실행형 모드](/docs/setuptypes)는 WebdriverIO를 자체 도구에 내장할 때만 사용합니다.

테스트러너는 `@wdio/cli` 패키지에 포함되어 있습니다:

```sh npm2yarn
npm install --save-dev @wdio/cli
```

`@wdio/cli`가 아직 설치되지 않았더라도 `npx wdio`로 동일한 CLI를 실행할 수 있습니다. 이 경우 npm은 스코프가 없는 [`wdio`](https://www.npmjs.com/package/wdio) 패키지를 설치하고, 이 패키지가 `@wdio/cli`를 시작합니다.

새 프로젝트를 설정하려면 구성 마법사를 실행하세요. 마법사는 몇 가지 질문을 한 뒤 패키지를 설치하고 `wdio.conf.ts`를 생성합니다:

```sh
npx wdio config
```

그런 다음 테스트를 실행합니다:

```sh
npx wdio run wdio.conf.ts
```

`run`은 기본 명령어이므로 `npx wdio wdio.conf.ts`도 같은 동작을 합니다. spec에서는 `@wdio/globals`에서 세션을 import합니다:

```ts title="test/specs/example.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('has a title', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle(expect.stringContaining('WebdriverIO'))
    })
})
```

`wdio.conf.ts`의 모든 옵션은 [구성 파일](/docs/configurationfile)을 참조하세요.

## 명령어 {#commands}

```sh
$ npx wdio --help

wdio [command]

Commands:
  wdio config                           Initialize WebdriverIO and setup
                                        configuration in your current project.
  wdio install <type> <name>            Add a `reporter`, `service`, or
                                        `framework` to your WebdriverIO project.
  wdio repl [option] [capabilities]     Run WebDriver session in command line
  wdio run <configPath>                 Run your WDIO configuration file to
                                        initialize your tests. (default)
  wdio session [action..]               Drive a browser, mobile app or desktop
                                        app from the shell

Options:
  --help     Show help                                                 [boolean]
  --version  Show version number                                       [boolean]
```

각 명령어는 `--help`로 자체 옵션을 출력합니다(예: `npx wdio run --help`).

### `wdio config` {#wdio-config}

`config` 명령어는 구성 마법사를 실행하고, 답변에 따라 `wdio.conf.ts`(또는 `wdio.conf.js`)를 생성합니다.

```sh
npx wdio config
```

`--yes`를 전달하면 질문 없이 기본값(Mocha, Chrome, 페이지 객체)을 사용합니다. 마법사의 모든 질문에는 대응하는 플래그가 있으므로, 일부 또는 전체 질문에 명령줄에서 답할 수 있습니다:

```sh
npx wdio config --yes --framework cucumber --no-typescript --reporters spec,junit
```

옵션:

```
-y, --yes      will fill in all config defaults without prompting
                                                      [boolean] [default: false]
-t, --npmTag   define NPM tag to use for WebdriverIO related packages
                                                    [string] [default: "latest"]
    --help     Show help, including a flag for every wizard question   [boolean]
```

마법사는 자신을 실행한 패키지 매니저로 패키지를 설치합니다. `pnpm wdio config`는 pnpm을, `yarn wdio config`는 Yarn을, `npx`는 npm을 사용합니다.

`npx wdio config --help`는 마법사 플래그와 각 플래그가 허용하는 값을 나열합니다. 현재 설정에서 마법사가 묻지 않는 질문에 대한 플래그를 전달하거나, 마법사가 제공하지 않는 값을 전달하면 오류가 발생합니다. 예제는 [플래그로 마법사에 답하기](/docs/gettingstarted#answer-the-wizard-with-flags)를 참조하세요.

### `wdio run` {#wdio-run}

> 구성을 실행하는 기본 명령어입니다.

`run` 명령어는 구성 파일을 로드하고 테스트를 실행합니다. 명령줄 옵션은 구성 파일의 해당 옵션을 덮어씁니다.

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

옵션:

```
    --watch            Run WebdriverIO in watch mode                   [boolean]
-h, --hostname         automation driver host address                   [string]
-p, --port             automation driver port                           [number]
    --path             path to WebDriver endpoints (default "/")        [string]
-u, --user             username if using a cloud service as automation backend
                                                                        [string]
-k, --key              corresponding access key to the user             [string]
-l, --logLevel         level of logging verbosity
                [choices: "trace", "debug", "info", "warn", "error", "silent"]
    --bail             stop test runner after specific amount of tests have
                       failed                                           [number]
    --globalTimeout    stop test runner after the run took this many
                       milliseconds, still running onComplete hooks     [number]
    --baseUrl          shorten url command calls by setting a base url  [string]
-w, --waitforTimeout   timeout for all waitForXXX commands              [number]
-s, --updateSnapshots  update DOM, image or test snapshots              [string]
-f, --framework        defines the framework (Mocha, Jasmine or Cucumber) to
                       run the specs                                    [string]
-r, --reporters        reporters to print out the results on stdout      [array]
    --suite            overwrites the specs attribute and runs the defined
                       suite                                             [array]
    --spec             run only a certain spec file or wildcard - overrides
                       specs piped from stdin                            [array]
    --exclude          exclude certain spec file or wildcard from the test run
                       - overrides exclude piped from stdin              [array]
    --repeat           Repeat specific specs and/or suites N times      [number]
    --mochaOpts        Mocha options
    --jasmineOpts      Jasmine options
    --cucumberOpts     Cucumber options
    --coverage         Enable coverage for browser runner
    --headless         run all browser instances in headless mode, overrides
                       capability settings in wdio.conf.js             [boolean]
    --shard            Shard tests and execute only the selected shard.
                       Specify in the one-based form like `--shard x/y`, where
                       x is the current and y the total shard.
    --cpuProf          Enable Node.js CPU profiling for worker processes
                       (--cpu-prof)                                    [boolean]
    --heapProf         Enable Node.js heap profiling for worker processes
                       (--heap-prof)                                   [boolean]
    --debug            Pause failing tests and browser.debug() in an agent
                       session. Only `agent` is supported
                                                   [string] [choices: "agent"]
    --tsConfigPath     custom path for `tsconfig.json`                  [string]
```

예제:

```sh
# 스위트 하나 실행
npx wdio run wdio.conf.ts --suite login

# 네 개의 샤드 중 첫 번째 샤드 실행 (예: CI 매트릭스에서)
npx wdio run wdio.conf.ts --shard 1/4

# 모든 브라우저를 헤드리스로 실행하거나, 헤드 모드를 강제
npx wdio run wdio.conf.ts --headless
npx wdio run wdio.conf.ts --headless=false

# 점 표기법으로 프레임워크 옵션 설정
npx wdio run wdio.conf.ts --mochaOpts.timeout 60000

# 줄 번호로 Cucumber 시나리오 실행
npx wdio run wdio.conf.ts --spec ./features/login.feature:5

# 사용자 지정 tsconfig.json 사용
npx wdio run wdio.conf.ts --tsConfigPath=./configs/bdd-tsconfig.json

# 코딩 에이전트가 검사할 수 있도록 실패한 테스트와 browser.debug()에서 일시 정지
npx wdio run wdio.conf.ts --debug=agent
```

`--tsConfigPath`는 구성의 [`tsConfigPath`](/docs/configurationfile) 설정을 덮어씁니다. WebdriverIO가 `tsx`로 spec을 컴파일하는 방법은 [TypeScript](/docs/typescript)를 참조하세요.

### `wdio install` {#wdio-install}

`install` 명령어는 기존 프로젝트에 리포터, 서비스, 프레임워크, 플러그인 또는 러너를 추가합니다. 패키지를 설치하고, `package.json`에 추가하며, 구성 파일을 업데이트합니다.

```sh
npx wdio install service sauce        # @wdio/sauce-service 설치
npx wdio install reporter dot         # @wdio/dot-reporter 설치
npx wdio install framework mocha      # @wdio/mocha-framework 설치
```

패키지는 명령어를 실행한 패키지 매니저로 설치됩니다. 따라서 `pnpm wdio install reporter dot`은 pnpm으로, `yarn wdio install reporter dot`은 Yarn으로 설치합니다. `npx`와 직접 호출은 npm을 사용합니다.

구성 파일이 현재 폴더의 `wdio.conf.(js|ts|cjs|mjs)`가 아니라면 위치를 전달하세요:

```sh
npx wdio install service sauce --config="./path/to/wdio.conf.ts"
```

`npx wdio install --help`는 지원되는 모든 패키지와 해당 npm 이름을 출력합니다.

#### 지원되는 서비스 목록 {#list-of-supported-services}

```
visual, ai, vite, nuxt, firefox-profile, gmail, sauce, testingbot,
browserstack, lighthouse, vscode, electron, tauri, tauri-plugin, dioxus,
appium, camera, eslinter, lambdatest, tvlabs, zafira-listener, reportportal,
docker, ui5, wiremock, ng-apimock, slack, cucumber-viewport-logger, intercept,
novus-visual-regression, rerun, winappdriver, ywinappdriver, performancetotal,
cleanuptotal, aws-device-farm, ms-teams, tesults, azure-devops, google-chat,
qmate-service, robonut, qunit, roku, obsidian, null-driver
```

#### 지원되는 리포터 목록 {#list-of-supported-reporters}

```
spec, dot, junit, allure, sumologic, concise, json, reportportal, video,
cucumberjs-json, mochawesome, timeline, html, slack, teamcity, delta,
testrail, light, jsonhtml
```

#### 지원되는 프레임워크 목록 {#list-of-supported-frameworks}

```
mocha, jasmine, cucumber
```

#### 지원되는 플러그인 및 러너 목록 {#list-of-supported-plugins-and-runners}

```
plugin: wait-for, harness, testing-library
runner: local, browser
```

### `wdio repl` {#wdio-repl}

`repl` 명령어는 WebDriver 세션을 시작하고 WebdriverIO 명령어를 실행할 수 있는 대화형 프롬프트를 엽니다. spec을 작성하지 않고 선택자와 명령어를 시험해 볼 때 사용하세요. 자세한 내용은 [REPL 인터페이스](/docs/repl)를 참조하세요.

로컬 Chrome 시작:

```sh
npx wdio repl chrome
```

Sauce Labs 클라우드에서 실행:

```sh
npx wdio repl chrome --user $SAUCE_USERNAME --key $SAUCE_ACCESS_KEY
```

구성 파일의 capability를 인덱스 또는 multi-remote 이름으로 사용:

```sh
npx wdio repl ./wdio.conf.ts 0 -p 9515
```

새 브라우저를 시작하는 대신 실행 중인 [`wdio session`](/docs/session)에 연결:

```sh
npx wdio repl --session default
```

`repl`은 [run 명령어](#wdio-run)의 연결 옵션(`--hostname`, `--port`, `--path`, `--user`, `--key`, `--logLevel`, ...)과 다음 모바일 옵션을 허용합니다. `-u`는 두 옵션 모두의 짧은 별칭이므로 긴 형식인 `--user`와 `--udid`를 사용하세요.

```
-v, --platformVersion  Version of OS for mobile devices                 [string]
-d, --deviceName       Device name for mobile devices                   [string]
    --udid             UDID of real mobile devices                      [string]
-s, --session          Attach to a running `wdio session` instead of starting a
                       browser                                          [string]
```

### `wdio session` {#wdio-session}

`session` 명령어는 셸에서 호출 한 번에 명령어 하나씩 브라우저, 모바일 앱 또는 데스크톱 앱을 조작합니다. 이 명령어는 코딩 에이전트를 위해 만들어졌습니다. 에이전트는 세션을 열고, 스냅샷을 찍고, 클릭하고 입력한 뒤, 수행한 작업을 테스트로 내보낼 수 있습니다. 워크플로는 [wdio session](/docs/session)을, 모든 액션은 [wdio session 명령어](/docs/session-commands)를 참조하세요.

```sh
npx wdio session --help
```

## 다음 단계 {#next-steps}

- [구성 파일](/docs/configurationfile): `wdio.conf.ts`의 모든 옵션
- [시작하기](/docs/gettingstarted): 마법사로 프로젝트 설정하기
- [REPL 인터페이스](/docs/repl): 명령어를 대화형으로 디버깅하기
- [wdio session](/docs/session): 셸 또는 에이전트에서 브라우저 조작하기