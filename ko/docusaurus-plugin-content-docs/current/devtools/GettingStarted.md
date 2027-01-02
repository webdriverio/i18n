---
id: getting-started
title: 시작하기
description: "WebdriverIO DevTools를 설치하고 라이브 모드 또는 트레이스 모드에서 첫 번째 테스트를 실행하여 DOM, 스크린샷, 네트워크 및 콘솔 출력을 재생해 보세요."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools는 엔드투엔드 브라우저 테스트에 자동화를 실행, 디버깅, 검사할 수 있는 개발자 도구 UI를 제공합니다. DOM 재생, 명령별 스크린샷, 네트워크 및 콘솔 캡처, 세션 스크린캐스트 기능을 포함합니다. DevTools는 두 가지 모드로 실행됩니다. **라이브 모드**는 테스트가 실행되는 동안 브라우저 창에 인터랙티브 [대시보드](/docs/devtools/dashboard)를 열어 테스트를 실시간으로 지켜보고 다시 실행할 수 있게 해줍니다. **트레이스 모드**는 UI 없이 이식 가능한 오프라인 [트레이스 아티팩트](/docs/devtools/wdio/trace-mode)(`trace.zip`)를 생성하며, 이를 나중에 `show-trace` 플레이어에서 열어볼 수 있어 CI 환경에 이상적입니다. 이 페이지에서는 라이브 모드를 빠르게 시작하는 방법을 안내하며, 트레이스 모드는 옵션 하나만 바꾸면 사용할 수 있습니다.

## 설치 및 첫 실행 {#install--first-run}

사용할 어댑터를 선택하여 설치하고, 아래의 최소 설정을 추가하세요. 평소처럼 테스트를 실행하면 DevTools 대시보드가 새 브라우저 창에서 자동으로 열립니다.

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

서비스를 설치합니다:

```sh
npm install @wdio/devtools-service --save-dev
```

테스트 러너 설정에 추가합니다:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

평소처럼 WebdriverIO 테스트를 실행하세요. DevTools UI가 자동으로 열리고 테스트가 즉시 시각화되기 시작합니다.

</TabItem>
<TabItem value="selenium">

Mocha, Jest, Cucumber 또는 일반 `node` 스크립트와 함께 동작하며, 플러그인이 러너를 자동으로 감지합니다. 다음과 같이 설치합니다:

```bash
npm install @wdio/selenium-devtools
```

테스트 파일 상단에 import 하나와 `configure` 호출 하나를 추가합니다(Mocha 예시):

```js
// tests/example.test.js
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

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

실행하면 DevTools UI가 새 Chrome 창에서 열립니다:

```bash
mocha --timeout 60000 tests/example.test.js
```

Jest, Cucumber 및 일반 Node 설정 방법은 [Selenium 페이지](/docs/devtools/selenium)를 참고하세요.

</TabItem>
<TabItem value="nightwatch">

어댑터를 설치합니다:

```bash
npm install @wdio/nightwatch-devtools
```

`globals`를 통해 Nightwatch 설정에 연결합니다. 테스트 파일은 수정할 필요가 없습니다:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // 네트워크 요청 캡처에 필요
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

평소처럼 테스트를 실행하면 DevTools UI가 자동으로 열립니다:

```bash
nightwatch
```

Cucumber/BDD 설정 방법은 [Nightwatch 페이지](/docs/devtools/nightwatch)를 참고하세요.

</TabItem>
<TabItem value="python">

Python 3.10+, `selenium>=4.44`, 그리고 `PATH`에 Node.js 22.23.4+, 24.22.1+ 또는 26.15.1+가 필요합니다(대시보드 백엔드는 Node 애플리케이션입니다). 어댑터를 설치한 다음, 백엔드를 한 번 설치합니다:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest에서는 테스트 파일에 아무것도 추가할 필요가 없습니다. 플래그로 캡처를 활성화하세요:

```bash
pytest --devtools tests/          # 라이브 대시보드
pytest --devtools-trace tests/    # 대신 트레이스 아카이브 생성
```

일반 스크립트, ini 옵션 및 환경 변수에 대해서는 [Selenium 페이지](/docs/devtools/selenium)의 Python 탭을 참고하세요.

</TabItem>
</Tabs>

## 다음 단계 {#next-steps}

- **실패한 테스트 디버깅**: 로컬 머신과 CI 환경에서 [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests), [Nightwatch](/docs/devtools/debug-nightwatch-tests) 테스트를 디버깅하는 단계별 가이드입니다.
- **[트레이스 모드](/docs/devtools/wdio/trace-mode)** — `mode: 'trace'`를 설정하면 UI 없이 CI용 이식 가능한 오프라인 트레이스 아티팩트를 생성합니다.
- **[설정 레퍼런스](/docs/devtools/reference)**: 모든 어댑터의 전체 옵션입니다.
- **[모바일 테스트](/docs/devtools/mobile)**: Appium 세션을 캡처합니다.
- **프레임워크** — 어댑터별 전체 가이드: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch).