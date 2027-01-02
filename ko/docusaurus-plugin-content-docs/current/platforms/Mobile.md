---
id: mobile
title: 모바일 앱
description: Android 및 iOS 에뮬레이터, 시뮬레이터, 실제 기기, 디바이스 클라우드에서 네이티브, 하이브리드 및 모바일 웹 앱을 위한 WebdriverIO 테스트를 설정하고 실행합니다.
---

WebdriverIO는 WebDriver 프로토콜을 사용하는 [Appium](/docs/appium)을 통해 Android와 iOS를 자동화합니다. 테스트에서는 브라우저 테스트와 동일한 `browser` 객체(`driver`라는 별칭으로도 사용 가능), `$`/`$$` 셀렉터 및 `expect` 매처를 사용합니다. Appium은 `appium:automationName`으로 선택된 플랫폼 드라이버로 각 세션을 라우팅합니다. Android의 경우 `UiAutomator2`이며, 추가 셀렉터 전략을 사용할 수 있는 Espresso를 대안으로 사용할 수 있습니다. iOS 및 iPadOS의 경우 `XCUITest`입니다. 이러한 드라이버를 사용하면 네이티브 앱과 Android의 Chrome 또는 iOS의 Safari에서 모바일 웹을 테스트할 수 있습니다. 또한 네이티브 컨텍스트와 임베디드 웹뷰 사이를 전환하면서 하이브리드 앱도 테스트할 수 있습니다. 세션은 Android 에뮬레이터, iOS 시뮬레이터, 실제 기기 또는 Sauce Labs, BrowserStack, TestingBot, TestMu AI와 같은 디바이스 클라우드에서 실행할 수 있습니다. [`@wdio/appium-service`](/docs/appium-service)는 로컬 Appium 서버를 자동으로 시작하고 중지합니다. WebdriverIO는 기본 Appium API 위에 `tap`, `swipe`, `longPress`, `scrollIntoView`, `switchContext`와 같은 크로스 플랫폼 [모바일 명령어](/docs/api/mobile)를 추가로 제공합니다.

## 빠른 시작 {#quick-start}

사전 요구 사항: Android의 경우 Android SDK와 에뮬레이터가 포함된 Android Studio, iOS의 경우 macOS에서 Xcode와 시뮬레이터가 필요합니다. `npx appium-installer`는 환경 설정 과정을 안내하며, `npm init wdio@latest .`는 모바일 프로젝트의 기본 구조를 생성합니다(Android 또는 iOS 선택). 수동으로 설정하려면 다음과 같이 합니다:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter @wdio/appium-service appium tsx
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS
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
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android GoogleAPI Emulator',
        'appium:platformVersion': '12.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': './path/to/app.apk'
    }],
    services: ['appium'],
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

```ts title="test/specs/app.e2e.ts"
import { expect, driver, $ } from '@wdio/globals'

describe('My app', () => {
    it('should open the contacts screen', async () => {
        await $('~Contacts').click()
        await expect($('~Add contact')).toBeDisplayed()
    })

    it('should interact with a webview', async () => {
        await driver.switchContext({ title: 'My Webview Title' })
        await expect($('h1')).toBeDisplayed()
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

`~`는 접근성 id 셀렉터입니다. Android에서는 `content-description`, iOS에서는 `accessibilityIdentifier`에 매핑되며, 권장되는 크로스 플랫폼 전략입니다. 예제의 id, 웹뷰 제목 및 앱 경로를 여러분의 것으로 바꾸세요.

다른 대상의 경우 capabilities만 변경하면 됩니다:

```ts title="iOS simulator (native app)"
{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone Simulator',
    'appium:platformVersion': '16.4',
    'appium:automationName': 'XCUITest',
    'appium:app': './path/to/MyApp.app' // 시뮬레이터에는 .app, 실제 기기에는 서명된 .ipa
}
```

```ts title="Mobile web (Chrome on an Android emulator)"
{
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:platformVersion': '12.0',
    'appium:automationName': 'UiAutomator2'
}
```

iOS 모바일 웹의 경우 `platformName: 'iOS'`, `browserName: 'Safari'`, `'appium:automationName': 'XCUITest'`를 사용하세요.

## 경로 선택하기 {#choose-your-path}

- [Appium 설정](/docs/appium): Appium이 지원하는 플랫폼(iOS, Android, Tizen, TV 앱)과 툴체인 설치 방법.
- [Appium 서비스](/docs/appium-service): 서비스 옵션(`args`, `command`, `logPath`), Appium Inspector를 여는 `npx start-appium-inspector`, 그리고 느린 XPath 셀렉터를 위한 베타 옵티마이저.
- [모바일 명령어](/docs/api/mobile): 크로스 플랫폼 제스처 및 헬퍼. [`getContexts`](/docs/api/mobile/getContexts)와 [`switchContext`](/docs/api/mobile/switchContext)를 사용한 하이브리드 앱과 iOS용 웹뷰 capabilities를 다룹니다.
- [모바일 셀렉터](/docs/selectors#mobile-selectors): 접근성 id, Android UiAutomator, Espresso data/view 매처, iOS predicate string 및 class chain.
- [Appium 프로토콜 명령어](/docs/api/appium): `driver`에서 사용할 수 있는 기본 Appium 엔드포인트.
- [Flutter 앱](/docs/flutter-testing/introduction): Flutter에 Appium Flutter Driver가 필요한 이유를 알아본 다음, [앱 준비](/docs/flutter-testing/preparing-flutter-application), [Appium 구성](/docs/flutter-testing/base-appium-configuration), [WebdriverIO 설정](/docs/flutter-testing/setting-up-webdriverio), [테스트 작성](/docs/flutter-testing/writing-tests)을 진행하세요.
- [클라우드 서비스](/docs/cloudservices): Sauce Labs, BrowserStack, TestingBot, TestMu AI, Perfecto 또는 RobotActions에 연결하여 호스팅된 실제 기기에서 실행합니다.
- [비주얼 테스팅](/docs/visual-testing): 네이티브 앱, 하이브리드 앱 및 모바일 브라우저를 위한 이미지 비교. 모바일에서 Percy를 사용하려면 [App Percy](/docs/visual-testing/integrate-with-app-percy)를 참조하세요.
- [멀티리모트](/docs/multiremote): 하나의 테스트에서 여러 기기 또는 브라우저를 조정합니다.

[`browser.emulate('device', ...)`](/docs/emulation)를 사용하여 데스크톱 브라우저에서 기기 뷰포트를 에뮬레이션하는 것은 모바일 테스트가 아닙니다. 데스크톱 브라우저 엔진은 모바일 엔진과 다르므로, 대신 실제 모바일 브라우저와 함께 Appium을 사용하세요.

## 문제 해결 {#troubleshooting}

- 세션이 시작되지 않는 경우: `appium:automationName`에 해당하는 Appium 드라이버가 설치되어 있고 에뮬레이터 또는 시뮬레이터가 실행 중인지 확인하세요. Appium 포트를 변경하지 않았다면 `port: 4723`을 사용하세요.
- iOS에서 웹뷰를 찾을 수 없는 경우: `appium:webviewConnectRetries`, `appium:webviewConnectTimeout` 또는 `appium:includeSafariInWebviews`를 사용해 보세요([하이브리드 앱](/docs/api/mobile#hybrid-apps) 참조).
- Android 웹뷰가 늦게 나타나는 경우: `getContexts`/`switchContext`에서 `androidWebviewConnectionRetryTime`과 `androidWebviewConnectTimeout`을 조정하세요.
- 네이티브 셀렉터로 Flutter 위젯을 찾을 수 없는 경우: 이는 예상된 동작입니다. [Flutter 가이드](/docs/flutter-testing/introduction)에 설명된 Flutter 드라이버와 finder를 사용하세요.

## 다음 단계 {#next-steps}

- [구성](/docs/configuration) 및 [Capabilities](/docs/capabilities) 레퍼런스.
- Android와 iOS 스펙 간에 화면을 공유하기 위한 [페이지 오브젝트 패턴](/docs/pageobjects).
- AI 에이전트가 Appium을 통해 iOS 및 Android 세션을 제어할 수 있도록 하는 [MCP](/docs/mcp).
- 다른 플랫폼: [웹 브라우저](/docs/platforms/web), [데스크톱 앱](/docs/platforms/desktop), [확장 프로그램 및 에디터](/docs/platforms/apps-and-extensions).