---
id: web
title: 웹 브라우저
description: Chrome, Firefox, Microsoft Edge 및 Safari에서 WebdriverIO 엔드투엔드, 컴포넌트, 시각적 및 접근성 테스트를 설정하고 실행하세요.
---

WebdriverIO는 표준 브라우저 드라이버를 통해 데스크톱 브라우저(Chrome, Chromium, Firefox, Microsoft Edge 및 Safari)를 자동화합니다. 기본적으로 클래식 WebDriver 프로토콜의 양방향 후속 프로토콜인 [WebDriver BiDi](/docs/automationProtocols) 세션을 열려고 시도합니다. BiDi는 네트워크 모킹 및 Web API 에뮬레이션과 같은 기능을 지원합니다. 이를 사용하지 않으려면 capabilities에서 `wdio:enforceWebDriverClassic: true`를 설정하세요. 드라이버를 직접 설치할 필요는 없습니다. `browserName`을 설정하면 WebdriverIO가 일치하는 Chromedriver, Geckodriver 또는 Edgedriver를 다운로드하고 시작합니다. 또한 로컬 설치가 발견되지 않으면 Chrome, Chromium 또는 Firefox를 설치합니다. Microsoft Edge는 이미 설치되어 있어야 하며, Safaridriver는 macOS에 기본 포함되어 있습니다. 동일한 테스트러너는 Browser Runner를 사용하여 브라우저 내부에서 테스트를 실행할 수도 있습니다. 이는 React, Vue, Svelte, SolidJS, Preact, Lit 및 Stencil에 대한 단위 테스트와 컴포넌트 테스트를 포함합니다.

## 빠른 시작 {#quick-start}

`npm init wdio@latest .`를 사용하여 대화형으로 프로젝트를 스캐폴딩하세요. `--yes`를 전달하면 기본값인 Mocha, Chrome 및 페이지 객체가 선택됩니다. 프로젝트를 수동으로 설정하려면 테스트러너, 프레임워크 어댑터, 리포터 및 TypeScript용 `tsx`를 설치하세요:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

각 capability는 자체 워커 프로세스를 가지므로, 이 명령은 Chrome과 Firefox 모두에서 스펙을 실행합니다. 그 외 유효한 `browserName` 값은 `chromium`, `msedge` 및 `safari`입니다. 헤드리스로 실행하려면 `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`와 같은 브라우저 인수를 추가하세요. Firefox 및 Edge의 경우 [브라우저 헤드리스 실행](/docs/capabilities#run-browser-headless)을 참조하세요. Safari에는 헤드리스 모드가 없습니다.

## 경로 선택 {#choose-your-path}

브라우저 간 엔드투엔드 테스트:

- [Capabilities](/docs/capabilities): 브라우저 옵션, 헤드리스 모드, 브라우저 채널(Canary, Nightly, Safari Technology Preview) 및 `wdio:*` 드라이버 옵션.
- [드라이버 바이너리](/docs/driverbinaries): 자동 브라우저 및 드라이버 설정이 작동하는 방식과 사용자 지정 바이너리를 지정하는 방법.
- [자동화 프로토콜](/docs/automationProtocols): WebDriver와 WebDriver BiDi 비교.
- [WebDriver BiDi 명령](/docs/api/webdriverBidi): `browser` 객체에서 사용할 수 있는 원시 BiDi 프로토콜 명령.
- [선택자](/docs/selectors): CSS, 텍스트, ARIA, 딥(shadow DOM) 및 React 선택자.
- [자동 대기](/docs/autowait) 및 [타임아웃](/docs/timeouts): WebdriverIO가 요소를 기다리는 방식과 조정할 항목.
- [멀티리모트](/docs/multiremote): 채팅 또는 WebRTC 앱 등을 위해 하나의 테스트에서 여러 브라우저를 제어합니다.

WebDriver BiDi가 필요한 브라우저 기능(Chrome, Edge 및 Firefox; Safari 제외):

- [요청 모킹 및 스파이](/docs/mocksandspies): `browser.mock()`을 사용하여 네트워크 요청을 가로채거나 수정하거나 스텁 처리합니다. [Mock 객체](/docs/api/mock)도 참조하세요.
- [에뮬레이션](/docs/emulation): `browser.emulate()`를 사용하여 위치 정보, 미디어 기능, 사용자 에이전트, 오프라인 상태, 로케일, 시간대, 화면 및 디바이스를 에뮬레이션합니다.

실제 브라우저에서의 컴포넌트 및 단위 테스트:

- [컴포넌트 테스트](/docs/component-testing): Vite 기반 [Browser Runner](/docs/runner#browser-runner)의 작동 방식과 설정 방법.
- 프레임워크 가이드: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- 컴포넌트 테스트를 위한 [모킹](/docs/component-testing/mocking) 및 [커버리지](/docs/component-testing/coverage).

시각적 테스트 및 접근성 테스트:

- [시각적 테스트](/docs/visual-testing): `@wdio/visual-service`를 사용한 화면, 요소 및 전체 페이지 이미지 비교.
- [스냅샷](/docs/snapshot): DOM 및 객체 스냅샷 어설션.
- [Axe Core](/docs/accessibility-testing/axe-core): 테스트에서 Deque axe 접근성 검사를 실행합니다.

확장:

- [Selenium Grid](/docs/seleniumgrid), [클라우드 서비스](/docs/cloudservices) 및 [Docker](/docs/docker): 브라우저를 원격으로 실행합니다.
- [샤딩](/docs/sharding): CI 머신 간에 테스트 스위트를 분할합니다.

컴포넌트 테스트는 동일한 구성 파일을 사용하되 다른 러너를 사용합니다. 예를 들어 React 프리셋을 사용하려면:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Browser Runner에는 `@wdio/browser-runner`가 필요합니다. React 프리셋에는 `@vitejs/plugin-react`도 필요하며, 가이드에서는 렌더링을 위해 `@testing-library/react`를 권장합니다. 프리셋은 `vue`, `svelte`, `solid`, `react`, `preact` 및 `stencil`에 대해 제공됩니다. 그 외의 경우에는 대신 `viteConfig`를 사용하세요.

## 문제 해결 {#troubleshooting}

- CI에서 Chrome이 "user data directory is already in use" 또는 "DevToolsActivePort file doesn't exist" 오류와 함께 시작되지 않는 경우: [헤드리스 및 디스플레이 서버](/docs/headless-and-display-servers#troubleshooting)를 참조하세요.
- Windows 또는 Linux의 Xvfb 환경에서 헤드 모드 브라우저와 병렬 워커를 사용할 때 호버 또는 `moveTo()` 테스트가 간헐적으로 실패하는 경우: 다른 워커의 브라우저 창이 OS 포인터 아래에서 열리거나 닫히면, 그 아래에 있는 페이지가 실제 마우스 이벤트를 받게 됩니다. `wdio run --headless` 또는 [브라우저 헤드리스 실행](/docs/capabilities#run-browser-headless)의 인수를 사용하여 헤드리스로 실행하세요. Linux에서는 [Weston](/docs/headless-and-display-servers#which-display-server-is-used)(`displayServer: 'wayland'`)을 사용해도 이 문제를 피할 수 있습니다.
- `browser.mock()` 또는 `browser.emulate()`가 효과가 없는 경우: 세션이 WebDriver BiDi를 사용하고 있지 않습니다. 브라우저(Safari는 BiDi를 지원하지 않음), 클라우드 벤더 및 `wdio:enforceWebDriverClassic` 설정을 확인하세요.
- 프록시 환경에서 드라이버나 브라우저를 다운로드할 수 없는 경우: [사용자 지정 드라이버 다운로드 호스트](/docs/capabilities#custom-driver-download-host) 및 [프록시 설정](/docs/proxy)을 참조하세요.
- 불안정한 테스트: [불안정한 테스트 재시도](/docs/retry) 및 [디버깅](/docs/debugging)을 참조하세요.

## 다음 단계 {#next-steps}

- 모든 `wdio.conf.ts` 옵션에 대한 [구성](/docs/configuration) 레퍼런스.
- [TypeScript 설정](/docs/typescript) 및 [프레임워크](/docs/frameworks)(Mocha, Jasmine, Cucumber).
- 대규모 테스트 스위트를 구조화하기 위한 [페이지 객체 패턴](/docs/pageobjects).
- AI 에이전트가 WebdriverIO를 통해 브라우저 세션을 제어할 수 있도록 하는 [MCP](/docs/mcp).
- 기타 플랫폼: [모바일 앱](/docs/platforms/mobile), [데스크톱 앱](/docs/platforms/desktop), [확장 프로그램 및 에디터](/docs/platforms/apps-and-extensions).