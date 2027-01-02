---
id: debugging
title: 디버깅
description: "browser.debug, 실패한 실행의 DevTools 재생, VS Code 또는 WebStorm 중단점, 불안정한(flaky) 테스트 대응 전략, CPU 및 힙 프로파일링을 활용해 WebdriverIO 테스트를 디버깅합니다."
---

여러 프로세스가 여러 브라우저에서 수십 개의 테스트를 생성하면 디버깅이 훨씬 더 어려워집니다.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

우선 `maxInstances`를 `1`로 설정하여 병렬 처리를 제한하고, 디버깅이 필요한 스펙과 브라우저만 대상으로 지정하는 것이 매우 유용합니다.

`wdio.conf`에서:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Debug 명령어 {#the-debug-command}

많은 경우 [`browser.debug()`](/docs/api/browser/debug)를 사용하여 테스트를 일시 중지하고 브라우저를 검사할 수 있습니다.

커맨드 라인 인터페이스도 REPL 모드로 전환됩니다. 이 모드에서는 페이지의 명령어와 요소를 자유롭게 다뤄볼 수 있습니다. REPL 모드에서는 테스트에서와 마찬가지로 `browser` 객체&mdash;또는 `$` 및 `$$` 함수&mdash;에 접근할 수 있습니다.

`browser.debug()`를 사용할 때는 테스트 러너가 테스트 시간이 너무 오래 걸린다는 이유로 테스트를 실패 처리하지 않도록 테스트 러너의 타임아웃을 늘려야 할 가능성이 높습니다. 예를 들어:

`wdio.conf`에서:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

다른 프레임워크에서 이를 설정하는 방법에 대한 자세한 내용은 [타임아웃](timeouts)을 참조하세요.

디버깅 후 테스트를 계속 진행하려면 셸에서 `^C` 단축키나 `.exit` 명령어를 사용하세요.

### 코딩 에이전트를 위한 일시 중지 (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent`는 프레임워크 타임아웃을 24시간으로 늘리고, 스펙이 `await browser.debug()`를 호출하거나 테스트가 실패하면 워커를 일시 중지합니다. 실행 시 다음과 같은 줄이 출력됩니다:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

[`wdio session`](/docs/session/debug)(`snapshot`, `exec`, …)으로 일시 중지된 브라우저를 검사한 다음, `wdio session -s debug-0-0 resume`으로 계속 진행합니다. `wdio session -s debug-0-0 close`는 일시 중지된 테스트를 `Session closed from wdio session`과 함께 실패 처리합니다. 세션 이름은 `debug-<cid>`입니다(첫 번째 워커의 경우 `debug-0-0`). 나머지 워크플로우는 [WebdriverIO Session](/docs/session) 섹션에 있습니다.

## DevTools로 실패한 테스트 재생하기 {#replay-a-failed-test-with-devtools}

`browser.debug()`는 아직 실행 중인 테스트를 일시 중지합니다. CI에서만 실패하는 테스트를 포함하여 이미 실패한 테스트의 원인을 알아내려면, [WebdriverIO DevTools](/docs/devtools)가 각 명령어의 페이지, 스크린샷, 네트워크 요청 및 콘솔 출력을 기록하므로 나중에 실행 과정을 단계별로 살펴볼 수 있습니다. `@wdio/devtools-service`를 설치하고, `wdio.conf`의 `services`에 `'devtools'`를 추가한 다음, 실패하는 스펙을 실행하고 대시보드에서 실패한 명령어를 선택하세요. CI에서는 트레이스 모드가 실패한 각 테스트의 재생 가능한 파일을 보관합니다.

[WebdriverIO 테스트 디버깅](/docs/devtools/debug-webdriverio-tests) 가이드에서는 로컬 머신에서 실패하는 테스트, CI에서만 실패하는 테스트, 그리고 불안정한(flaky) 테스트를 다루는 방법을 안내합니다. [Selenium](/docs/devtools/debug-selenium-tests)(JavaScript 및 Python) 및 [Nightwatch](/docs/devtools/debug-nightwatch-tests) 테스트에서도 동일하게 작동합니다.

## 동적 구성 {#dynamic-configuration}

`wdio.conf.js`에는 Javascript를 포함할 수 있다는 점에 유의하세요. 타임아웃 값을 영구적으로 1일로 변경하고 싶지는 않을 것이므로, 환경 변수를 사용하여 커맨드 라인에서 이러한 설정을 변경하는 것이 유용한 경우가 많습니다.

이 기법을 사용하면 구성을 동적으로 변경할 수 있습니다:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

그런 다음 `wdio` 명령어 앞에 `debug` 플래그를 붙일 수 있습니다:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...그리고 DevTools로 스펙 파일을 디버깅하세요!

## Visual Studio Code(VSCode)로 디버깅하기 {#debugging-with-visual-studio-code-vscode}

최신 VSCode에서 중단점을 사용하여 테스트를 디버깅하려면 디버거를 시작하는 두 가지 옵션이 있으며, 그중 옵션 1이 가장 쉬운 방법입니다:
 1. 디버거 자동 연결
 2. 구성 파일을 사용한 디버거 연결

### VSCode 자동 연결 토글 {#vscode-toggle-auto-attach}

VSCode에서 다음 단계를 따라 디버거를 자동으로 연결할 수 있습니다:
 - CMD + Shift + P(Linux 및 Macos) 또는 CTRL + Shift + P(Windows)를 누릅니다
 - 입력 필드에 "attach"를 입력합니다
 - "Debug: Toggle Auto Attach"를 선택합니다
 - "Only With Flag"를 선택합니다

 이제 끝입니다! 이제 테스트를 실행하면(앞서 보여준 것처럼 구성에 --inspect 플래그를 설정해야 한다는 점을 기억하세요) 자동으로 디버거가 시작되고 처음 도달하는 중단점에서 멈춥니다.

### VSCode 구성 파일 {#vscode-configuration-file}

모든 스펙 파일 또는 선택한 스펙 파일을 실행할 수 있습니다. 디버그 구성은 `.vscode/launch.json`에 추가해야 하며, 선택한 스펙을 디버깅하려면 다음 구성을 추가하세요:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

모든 스펙 파일을 실행하려면 `"args"`에서 `"--spec", "${file}"`을 제거하세요.

예시: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

추가 정보: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Atom을 사용한 동적 Repl {#dynamic-repl-with-atom}

[Atom](https://atom.io/) 해커라면 [@kurtharriger](https://github.com/kurtharriger)가 만든 [`wdio-repl`](https://github.com/kurtharriger/wdio-repl)을 사용해 볼 수 있습니다. 이는 Atom에서 단일 코드 줄을 실행할 수 있게 해주는 동적 repl입니다. 데모를 보려면 [이](https://www.youtube.com/watch?v=kdM05ChhLQE) YouTube 동영상을 시청하세요.

## WebStorm / Intellij로 디버깅하기 {#debugging-with-webstorm--intellij}
다음과 같이 node.js 디버그 구성을 생성할 수 있습니다:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
구성을 만드는 방법에 대한 자세한 내용은 이 [YouTube 동영상](https://www.youtube.com/watch?v=Qcqnmle6Wu8)을 시청하세요.

## 불안정한(flaky) 테스트 디버깅하기 {#debugging-flaky-tests}

불안정한 테스트는 디버깅하기가 정말 어려울 수 있으므로, CI에서 발생한 불안정한 결과를 로컬에서 재현해 볼 수 있는 몇 가지 팁을 소개합니다.

### 실패한 실행과 통과한 실행 비교하기 {#compare-a-failed-run-with-a-passing-one}
DevTools [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun)은 실패한 실행을 보관하고, 테스트를 다시 실행한 다음, 두 실행을 네트워크 및 콘솔과 함께 명령어 단위로 나란히 정렬하여 처음으로 차이가 나는 지점을 강조 표시합니다. [불안정한 테스트 디버깅하기](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test)를 참조하세요.

### 네트워크 {#network}
네트워크 관련 불안정성을 디버깅하려면 [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork) 명령어를 사용하세요.
```js
await browser.throttleNetwork('Regular3G')
```

### 렌더링 속도 {#rendering-speed}
기기 속도 관련 불안정성을 디버깅하려면 [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU) 명령어를 사용하세요.
이렇게 하면 페이지 렌더링이 느려지는데, 이는 CI에서 여러 프로세스를 실행하여 테스트 속도가 느려지는 등 다양한 원인으로 발생할 수 있는 상황입니다.
```js
await browser.throttleCPU(4)
```

### 테스트 실행 속도 {#test-execution-speed}

테스트가 영향을 받지 않는 것처럼 보인다면, WebdriverIO가 프론트엔드 프레임워크 / 브라우저의 업데이트보다 빠를 가능성이 있습니다. 이는 동기식 어설션을 사용할 때 발생하는데, WebdriverIO가 더 이상 이러한 어설션을 재시도할 기회가 없기 때문입니다. 이로 인해 깨질 수 있는 코드의 몇 가지 예시는 다음과 같습니다:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
이 문제를 해결하려면 대신 비동기식 어설션을 사용해야 합니다. 위의 예시는 다음과 같이 바뀝니다:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
이러한 어설션을 사용하면 WebdriverIO는 조건이 일치할 때까지 자동으로 대기합니다. 텍스트를 검증할 때는 요소가 존재해야 하고 텍스트가 기대값과 같아야 한다는 의미입니다.
이에 대해서는 [모범 사례 가이드](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions)에서 더 자세히 다룹니다.

## 성능 프로파일링 {#performance-profiling}

WebdriverIO를 사용하면 테스트의 성능 프로파일을 캡처하여 테스트 실행의 병목 현상이나 메모리 누수를 식별할 수 있습니다. 이 기능은 Node.js의 네이티브 프로파일링 기능을 사용합니다.

### CPU 프로파일링 {#cpu-profiling}

CPU 프로파일을 캡처하려면 `--cpu-prof` CLI 플래그를 사용하거나 구성에서 `cpuProf: true`를 설정하세요.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

이렇게 하면 각 워커 프로세스에 대해 `./profiles` 디렉토리(기본값)에 `.cpuprofile` 파일이 생성됩니다. 이 파일을 **Chrome DevTools > Performance > Load Profile**에서 불러와 실행을 분석할 수 있습니다.

### 힙 프로파일링 {#heap-profiling}

힙 프로파일을 캡처하려면 `--heap-prof` CLI 플래그를 사용하거나 구성에서 `heapProf: true`를 설정하세요.

```bash
npx wdio run wdio.conf.js --heap-prof
```

이렇게 하면 `./profiles` 디렉토리에 `.heapprofile` 파일이 생성됩니다(샘플링 힙 프로파일러 사용). 이 파일을 **Chrome DevTools > Memory > Load**에서 불러와 메모리 사용량을 분석할 수 있습니다.

### 타이밍 메트릭 {#timing-metrics}

프로파일링이 활성화되면 WebdriverIO는 테스트의 설정, 실행 및 정리 단계에 대한 타이밍 메트릭도 자동으로 기록하여 시간이 어디에 소요되는지 파악할 수 있도록 도와줍니다.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```