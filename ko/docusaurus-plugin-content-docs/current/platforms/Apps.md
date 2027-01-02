---
id: apps-and-extensions
title: 확장 프로그램 및 에디터
description: 브라우저 확장 프로그램이나 VS Code 확장 프로그램을 WebdriverIO 세션에 로드하고 엔드 투 엔드로 테스트합니다.
---

WebdriverIO는 브라우저 확장 프로그램과 에디터 확장 프로그램을 실제 호스트 애플리케이션에 로드하여 테스트합니다. 브라우저(웹) 확장 프로그램은 Chrome 또는 Firefox 내부에서 실행됩니다. 브라우저 capabilities를 통해 로드하며, Chrome에서는 `--load-extension` 또는 `goog:chromeOptions`를 통한 base64 `.crx`를, Firefox에서는 `.xpi`에 대해 `browser.installAddOn()`을 사용합니다. WebDriver BiDi 세션에서는 `browser.installExtension()`과 `browser.uninstallExtension()`으로 세션 도중에 확장 프로그램을 설치하고 제거할 수도 있습니다. Safari에는 BiDi 세션이 없으므로 이 명령은 Safari를 지원하지 않습니다. 그런 다음 일반적인 WebDriver 명령으로 콘텐츠 스크립트와 팝업 페이지를 테스트합니다. VS Code 확장 프로그램은 커뮤니티 [`wdio-vscode-service`](/docs/wdio-vscode-service)로 테스트합니다. 이 서비스는 VS Code(stable, insiders 또는 특정 버전)와 그에 맞는 Chromedriver를 다운로드한 다음, 여러분의 확장 프로그램과 사용자 지정 설정으로 VS Code를 시작합니다. 워크벤치용 페이지 객체는 `browser.getWorkbench()`를 통해 사용할 수 있으며, `browser.executeWorkbench()`는 VS Code API에 대해 코드를 실행합니다. 같은 서비스로 VS Code를 브라우저에서 제공하여 웹 확장 프로그램을 테스트할 수도 있습니다. Obsidian 플러그인을 위한 커뮤니티 서비스도 있습니다.

## 빠른 시작 {#quick-start}

먼저 테스트러너와 TypeScript 지원을 설치합니다:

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

### Chrome 확장 프로그램 {#chrome-extension}

확장 프로그램을 폴더(여기서는 `./dist`)로 빌드하고 `--load-extension` Chrome 인수로 로드합니다:

```ts title="wdio.conf.ts"
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [`--load-extension=${path.join(__dirname, 'dist')}`]
        }
    }],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/extension.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Web Extension', () => {
    it('should inject its content script', async () => {
        await browser.url('https://webdriver.io')
        // 콘텐츠 스크립트가 페이지에 추가하는 요소로 바꾸세요
        await expect($('#my-extension-root')).toBeExisting()
    })
})
```

툴바의 확장 프로그램 아이콘 클릭은 동작하지 않습니다. `default_popup`을 테스트하려면 `chrome://extensions/`에서 확장 프로그램 id를 찾은 다음 `browser.url()`로 `chrome-extension://<id>/<popup>.html`을 엽니다. [웹 확장 프로그램 가이드](/docs/extension-testing/web-extensions#test-popup-modal-in-chrome)에 이를 위한 `openExtensionPopup` 사용자 지정 명령이 준비되어 있습니다.

### VS Code 확장 프로그램 {#vs-code-extension}

```sh
npm install --save-dev wdio-vscode-service
```

`tsconfig.json`의 `types` 배열에 `"wdio-vscode-service"`를 추가합니다.

```ts title="wdio.conf.ts"
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'vscode',
        browserVersion: 'stable', // "insiders" 또는 특정 버전(예: "1.80.0")도 가능
        'wdio:vscodeOptions': {
            // 확장 프로그램의 package.json이 있는 디렉터리를 가리킵니다
            extensionPath: __dirname,
            userSettings: {
                'editor.fontSize': 14
            }
        }
    }],
    services: ['vscode'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/vscode.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('VS Code Extension Testing', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toContain('[Extension Development Host]')
    })
})
```

확장 프로그램을 VS Code 웹 확장 프로그램으로 테스트하려면 `browserName: 'chrome'`을 설정하고 `wdio:vscodeOptions`는 그대로 유지합니다. 이 모드에서 `browserVersion`은 `stable` 또는 `insiders`만 가능합니다. `npm create wdio@latest ./`에서 "VS Code Extension Testing"을 선택하면 이 설정이 자동으로 생성됩니다.

## 경로 선택 {#choose-your-path}

- [웹 확장 프로그램 테스트](/docs/extension-testing/web-extensions): Chrome(폴더 또는 `.crx`)과 Firefox([`installAddOn`](/docs/api/gecko#installaddon)을 통한 `.xpi`)에서 확장 프로그램을 로드하거나, [`installExtension`](/docs/api/browser/installExtension)으로 세션 도중에 설치 및 제거합니다. Safari 웹 확장 프로그램은 다루지 않습니다.
- [Firefox Profile Service](/docs/firefox-profile-service): 확장 프로그램이 포함된 Firefox 프로필을 만듭니다.
- [VS Code 확장 프로그램 테스트](/docs/extension-testing/vscode-extensions): 구성, TypeScript 설정, 워크벤치 페이지 객체 및 `executeWorkbench`.
- [VS Code Service](/docs/wdio-vscode-service): `cachePath` 등 모든 서비스 옵션과 사용자 지정 페이지 객체 작성 방법.
- [Obsidian Plugin Testing Service](/docs/wdio-obsidian-service): Windows, macOS, Linux 및 Android에서 여러 Obsidian 버전에 걸쳐 Obsidian 플러그인을 테스트하는 커뮤니티 서비스.
- [사용자 지정 명령](/docs/customcommands): `openExtensionPopup` 같은 헬퍼를 재사용할 수 있도록 패키징합니다.

웹 확장 프로그램 테스트는 일반 Chrome 또는 Firefox 세션에서 실행되므로, 선택자, 네트워크 모킹, 시각적 테스트를 포함하여 [웹 브라우저](/docs/platforms/web)의 모든 내용이 적용됩니다.

## 문제 해결 {#troubleshooting}

- Firefox가 서명 문제로 로컬에서 빌드한 확장 프로그램을 거부하는 경우: 프로필을 통하지 말고 `before` 훅에서 `browser.installAddOn(extension.toString('base64'), true)`로 설치하세요. `.xpi`는 `npx web-ext build`로 빌드합니다.
- Chrome 대신 Edge, Brave 또는 Opera를 사용하는 경우: 일반적으로 해당 브라우저의 옵션 capability(예: `ms:edgeOptions`)에서 동일한 인수가 동작합니다.
- VS Code와 Chromedriver 바이너리는 캐시 디렉터리에 다운로드됩니다. 저장 위치를 제어하려면(예: CI에서 캐시하기 위해) `services: [['vscode', { cachePath: __dirname }]]`를 설정하세요.
- TypeScript가 `getWorkbench` 또는 `executeWorkbench`를 찾지 못하는 경우: `compilerOptions.types`에 `wdio-vscode-service`를 추가하세요.

## 다음 단계 {#next-steps}

- 모든 `wdio.conf.ts` 옵션에 대한 [구성](/docs/configuration) 레퍼런스.
- Chromium 기반으로 빌드된 완전한 데스크톱 앱을 테스트하려면 [Electron](/docs/desktop-testing/electron).
- 기타 플랫폼: [웹 브라우저](/docs/platforms/web), [모바일 앱](/docs/platforms/mobile), [데스크톱 앱](/docs/platforms/desktop).