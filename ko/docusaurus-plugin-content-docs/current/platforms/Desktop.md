---
id: desktop
title: 데스크톱 앱
description: macOS 네이티브 앱과 macOS, Windows, Linux의 Electron, Tauri, Dioxus 앱에 맞는 WebdriverIO 설정을 선택하고 첫 번째 테스트를 실행해 보세요.
---

WebdriverIO가 데스크톱 앱을 자동화하는 방식은 앱이 어떻게 만들어졌는지에 따라 달라집니다. macOS 네이티브 앱은 Mac2 드라이버(`'appium:automationName': 'Mac2'`)를 사용하는 [Appium](/docs/appium)을 통해 자동화되며, 이를 위해서는 Xcode가 필요합니다. 웹 기반 프레임워크로 만들어진 앱은 전용 WebdriverIO 서비스가 앱에 내장된 브라우저 엔진을 통해 제어합니다. [Electron 서비스](/docs/desktop-testing/electron)는 자동으로 설치되는 Chromedriver를 통해 Chromium을 사용하며, Electron 메인 프로세스 API도 호출할 수 있습니다. [Tauri 서비스](/docs/desktop-testing/tauri)와 [Dioxus 서비스](/docs/desktop-testing/dioxus)는 운영 체제의 웹뷰를 제어합니다. Windows에서는 WebView2, macOS에서는 WKWebView, Linux에서는 WebKitGTK를 사용합니다. 이 세 가지 서비스는 동일한 테스트 스위트를 Windows, macOS, Linux에서 실행합니다. 현재 Windows 네이티브 앱에는 권장되는 드라이버가 없습니다. Appium의 Windows Driver는 더 이상 유지 관리되지 않는 Microsoft의 WinAppDriver를 기반으로 하기 때문입니다. 임의의 Linux 네이티브 앱 자동화에 대해서는 문서화된 지원이 없습니다.

| 앱 유형 | macOS | Windows | Linux | 방식 |
|----------|-------|---------|-------|-----|
| 네이티브 앱 | 지원 | 권장하지 않음 | 문서화되지 않음 | Appium Mac2 드라이버 |
| Electron | 지원 | 지원 | 지원 | `@wdio/electron-service` (Chromedriver) |
| Tauri | 지원 | 지원 | 지원 | `@wdio/tauri-service` (임베디드 플러그인, `tauri-driver` 또는 CrabNebula) |
| Dioxus | 지원 | 지원 | 지원 | `@wdio/dioxus-service` (임베디드 드라이버, 외부 드라이버는 Windows 전용) |

## 빠른 시작 {#quick-start}

`npm create wdio@latest ./`로 이 모든 설정의 기본 구조를 생성할 수 있습니다. "Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications"를 선택한 다음 사용하는 프레임워크를 선택하세요. 아래의 모든 설정에는 `@wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx`와 `"types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]`가 포함된 `tsconfig.json`도 필요합니다.

### Electron (macOS, Windows, Linux) {#electron-macos-windows-linux}

```sh
npm install --save-dev @wdio/electron-service
```

```ts title="wdio.conf.ts"
/// <reference types="@wdio/electron-service" />
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'electron',
        'wdio:electronServiceOptions': {
            // Electron Forge / electron-builder 출력물 자동 감지에 실패한 경우에만 필요합니다
            // appBinaryPath: './dist-electron/linux-unpacked/myApp',
            appArgs: []
        }
    }],
    services: ['electron'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { browser } from '@wdio/globals'

describe('Electron Testing', () => {
    it('should print application title', async () => {
        console.log('Hello', await browser.getTitle(), 'application!')
    })
})
```

메인 프로세스에서 코드를 실행하려면 `browser.electron.execute((electron, ...args) => { ... })`를 사용하고, Electron API를 모킹하려면 `browser.electron.mock()`을 사용하세요.

### macOS 네이티브 앱 (Appium Mac2) {#native-macos-app-appium-mac2}

```sh
npm install --save-dev @wdio/appium-service appium appium-mac2-driver
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Mac',
        'appium:automationName': 'Mac2',
        'appium:bundleId': 'com.apple.calculator'
    }],
    services: ['appium'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/calculator.e2e.ts"
import { expect, $ } from '@wdio/globals'

describe('MacOS Testing', () => {
    it('should calculate the meaning of life', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    })
})
```

`appium:bundleId`는 세션 시작 시 실행할 앱을 지정합니다.

### Tauri 및 Dioxus {#tauri-and-dioxus}

두 프레임워크 모두 앱에 Rust 측 추가 작업이 필요하므로 각각의 빠른 시작 가이드를 따르세요.

- Tauri: `tauri-plugin-wdio-webdriver` 크레이트(임베디드 프로바이더)를 추가한 다음 `services: [['tauri', { appBinaryPath: './src-tauri/target/release/my-tauri-app', driverProvider: 'embedded' }]]`를 사용하세요. [Tauri 빠른 시작](/docs/desktop-testing/tauri/quick-start)을 참고하세요.
- Dioxus: `wdio-dioxus-bridge` 크레이트를 추가하고 디버그 빌드(`cargo build`)를 생성하세요. 그런 다음 `browserName: 'dioxus'` 및 `'dioxus:options': { application: './target/debug/my-app' }`와 함께 `services: [['dioxus', { driverProvider: 'embedded' }]]`를 사용하세요. [Dioxus 빠른 시작](/docs/desktop-testing/dioxus/quick-start)을 참고하세요.

## 경로 선택하기 {#choose-your-path}

- [macOS](/docs/desktop-testing/macos): Appium과 Mac2 드라이버를 사용하는 macOS 네이티브 앱.
- [Windows](/docs/desktop-testing/windows): Windows 네이티브 앱 자동화의 현재 상황.
- [Electron](/docs/desktop-testing/electron): 설정, 그리고 [구성](/docs/desktop-testing/electron/configuration)(OS별 바이너리 경로 포함), [Electron API 접근](/docs/desktop-testing/electron/api), [API 레퍼런스 및 모킹](/docs/desktop-testing/electron/api-reference), [창 관리](/docs/desktop-testing/electron/window-management), [딥링크](/docs/desktop-testing/electron/deeplink-testing), [스탠드얼론 모드](/docs/desktop-testing/electron/standalone) 및 [디버깅](/docs/desktop-testing/electron/debugging).
- [Tauri](/docs/desktop-testing/tauri): [플랫폼 지원](/docs/desktop-testing/tauri/platform-support), [구성](/docs/desktop-testing/tauri/configuration), [플러그인 설정](/docs/desktop-testing/tauri/plugin-setup), [CrabNebula](/docs/desktop-testing/tauri/crabnebula-setup), [Windows의 Edge WebDriver](/docs/desktop-testing/tauri/edge-webdriver-windows), [사용 예제](/docs/desktop-testing/tauri/usage-examples) 및 [API 레퍼런스](/docs/desktop-testing/tauri/api).
- [Dioxus](/docs/desktop-testing/dioxus): [플랫폼 지원](/docs/desktop-testing/dioxus/platform-support), [구성](/docs/desktop-testing/dioxus/configuration), [브리지 설정](/docs/desktop-testing/dioxus/plugin-setup), [브라우저 모드](/docs/desktop-testing/dioxus/browser-mode)(모킹된 명령을 사용하여 Chrome에서 실행하는 프런트엔드 전용 테스트), [사용 예제](/docs/desktop-testing/dioxus/usage-examples) 및 [API 레퍼런스](/docs/desktop-testing/dioxus/api).
- [멀티리모트](/docs/multiremote): Electron, Tauri, Dioxus 서비스는 멀티리모트 세션을 지원합니다. 예를 들어 하나의 테스트에서 두 개의 앱 인스턴스를 실행할 수 있습니다.

## Linux {#linux}

Linux에서 WebdriverIO는 Electron, Tauri, Dioxus 앱을 제어합니다. 알아두어야 할 사항은 다음과 같습니다.

- 헤드리스 CI: 이러한 앱에는 디스플레이 서버가 필요합니다. 디스플레이가 없으면 테스트러너가 Weston을 시작하고, 대체 수단으로 Xvfb를 시작합니다. 둘 다 설치되어 있지 않은 경우 `displayServerAutoInstall: true`를 설정하면 디스플레이 서버를 설치합니다. 또는 xvfb-run으로 테스트러너를 감쌀 수도 있습니다. 예: `xvfb-run -a npx wdio run wdio.conf.ts`. [헤드리스 및 디스플레이 서버](/docs/headless-and-display-servers)를 참고하세요.
- `official` 프로바이더를 사용하는 Tauri에는 WebKitWebDriver(`webkit2gtk-driver` 패키지)가 필요합니다. `embedded` 프로바이더는 외부 드라이버가 필요하지 않습니다.
- Dioxus는 Linux에서 `embedded` 프로바이더만 지원하며, Dioxus 앱을 빌드하려면 WebKitGTK 개발 라이브러리가 필요합니다.
- Ubuntu 24.04 이상 및 기타 AppArmor가 활성화된 배포판의 Electron: Electron이 시작되지 않으면 서비스 옵션 `apparmorAutoInstall`을 설정하세요.

## 문제 해결 {#troubleshooting}

- Electron: [일반적인 문제](/docs/desktop-testing/electron/common-issues). 예: CI에서 발생하는 "DevToolsActivePort file doesn't exist" 오류.
- Tauri: Edge WebDriver와 WebView2 버전 불일치를 포함한 [문제 해결](/docs/desktop-testing/tauri/troubleshooting).
- Dioxus: [문제 해결](/docs/desktop-testing/dioxus/troubleshooting).
- macOS: Xcode와 같은 드라이버별 설정은 [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) 프로젝트를 참고하세요.

## 다음 단계 {#next-steps}

- 모든 `wdio.conf.ts` 옵션에 대한 [구성](/docs/configuration) 레퍼런스.
- Mac2 설정을 위한 [Appium 서비스](/docs/appium-service) 옵션.
- 기타 플랫폼: [웹 브라우저](/docs/platforms/web), [모바일 앱](/docs/platforms/mobile), [확장 프로그램 및 에디터](/docs/platforms/apps-and-extensions).