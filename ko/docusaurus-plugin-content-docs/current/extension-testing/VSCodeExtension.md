---
id: vscode-extensions
title: VS Code 확장 프로그램 테스트
description: "WebdriverIO와 VS Code 서비스를 사용하여 데스크톱 IDE 또는 웹 확장 프로그램으로 VS Code 확장 프로그램을 엔드 투 엔드로 테스트하세요."
---

WebdriverIO를 사용하면 [VS Code](https://code.visualstudio.com/) 확장 프로그램을 VS Code 데스크톱 IDE 또는 웹 확장 프로그램으로 엔드 투 엔드 방식으로 원활하게 테스트할 수 있습니다. 확장 프로그램의 경로만 제공하면 나머지는 프레임워크가 처리합니다. [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service)를 사용하면 다음을 포함한 모든 것이 자동으로 처리됩니다:

- 🏗️ VSCode 설치 (stable, insiders 또는 지정된 버전)
- ⬇️ 주어진 VSCode 버전에 맞는 Chromedriver 다운로드
- 🚀 테스트에서 VSCode API에 접근 가능
- 🖥️ 사용자 지정 설정으로 VSCode 시작 (Ubuntu, MacOS 및 Windows의 VSCode 지원 포함)
- 🌐 또는 웹 확장 프로그램 테스트를 위해 모든 브라우저에서 접근할 수 있도록 서버에서 VSCode 제공
- 📔 VSCode 버전에 맞는 로케이터로 페이지 객체 부트스트래핑

## 시작하기 {#getting-started}

새 WebdriverIO 프로젝트를 시작하려면 다음을 실행하세요:

```sh
npm create wdio@latest ./
```

설치 마법사가 과정을 안내합니다. 어떤 유형의 테스트를 할 것인지 물어볼 때 _"VS Code Extension Testing"_ 을 선택하고, 이후에는 기본값을 유지하거나 원하는 대로 수정하세요.

## 구성 예시 {#example-configuration}

서비스를 사용하려면 서비스 목록에 `vscode`를 추가하고, 선택적으로 구성 객체를 추가해야 합니다. 이렇게 하면 WebdriverIO가 지정된 VSCode 바이너리와 적절한 Chromedriver 버전을 다운로드합니다:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'vscode',
        browserVersion: '1.71.0', // 최신 VSCode 버전의 경우 "insiders" 또는 "stable"
        'wdio:vscodeOptions': {
            extensionPath: __dirname,
            userSettings: {
                "editor.fontSize": 14
            }
        }
    }],
    services: ['vscode'],
    /**
     * 선택적으로 WebdriverIO가 모든 VSCode 및 Chromedriver
     * 바이너리를 저장하는 경로를 정의할 수 있습니다. 예:
     * services: [['vscode', { cachePath: __dirname }]]
     */
    // ...
};
```

`vscode`가 아닌 다른 `browserName`(예: `chrome`)과 함께 `wdio:vscodeOptions`를 정의하면, 서비스는 확장 프로그램을 웹 확장 프로그램으로 제공합니다. Chrome에서 테스트하는 경우 추가 드라이버 서비스가 필요하지 않습니다. 예:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'chrome',
        'wdio:vscodeOptions': {
            extensionPath: __dirname
        }
    }],
    services: ['vscode'],
    // ...
};
```

_참고:_ 웹 확장 프로그램을 테스트할 때는 `browserVersion`으로 `stable` 또는 `insiders` 중에서만 선택할 수 있습니다.

### TypeScript 설정 {#typescript-setup}

`tsconfig.json`에서 타입 목록에 `wdio-vscode-service`를 추가해야 합니다:

```json
{
    "compilerOptions": {
        "types": [
            "node",
            "webdriverio/async",
            "@wdio/mocha-framework",
            "expect-webdriverio",
            "wdio-vscode-service"
        ],
        "target": "es2020",
        "moduleResolution": "node16"
    }
}
```

## 사용법 {#usage}

그런 다음 `getWorkbench` 메서드를 사용하여 원하는 VSCode 버전에 맞는 로케이터의 페이지 객체에 접근할 수 있습니다:

```ts
describe('WDIO VSCode Service', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toBe('[Extension Development Host] - README.md - wdio-vscode-service - Visual Studio Code')
    })
})
```

여기서부터 적절한 페이지 객체 메서드를 사용하여 모든 페이지 객체에 접근할 수 있습니다. 사용 가능한 모든 페이지 객체와 해당 메서드에 대한 자세한 내용은 [페이지 객체 문서](https://webdriverio-community.github.io/wdio-vscode-service/)에서 확인하세요.

### VSCode API 접근하기 {#accessing-vscode-apis}

[VSCode API](https://code.visualstudio.com/api/references/vscode-api)를 통해 특정 자동화를 실행하고 싶다면, 사용자 정의 `executeWorkbench` 명령을 통해 원격 명령을 실행하여 수행할 수 있습니다. 이 명령을 사용하면 테스트에서 VSCode 환경 내부의 코드를 원격으로 실행하고 VSCode API에 접근할 수 있습니다. 함수에 임의의 매개변수를 전달할 수 있으며, 이 매개변수는 함수 내부로 전달됩니다. `vscode` 객체는 항상 첫 번째 인수로 전달되고, 그 뒤에 외부 함수의 매개변수가 이어집니다. 콜백은 원격으로 실행되므로 함수 범위 밖의 변수에는 접근할 수 없다는 점에 유의하세요. 다음은 예시입니다:

```ts
const workbench = await browser.getWorkbench()
await browser.executeWorkbench((vscode, param1, param2) => {
    vscode.window.showInformationMessage(`I am an ${param1} ${param2}!`)
}, 'API', 'call')

const notifs = await workbench.getNotifications()
console.log(await notifs[0].getMessage()) // 출력: "I am an API call!"
```

전체 페이지 객체 문서는 [문서](https://webdriverio-community.github.io/wdio-vscode-service/modules.html)를 확인하세요. 다양한 사용 예시는 이 [프로젝트의 테스트 스위트](https://github.com/webdriverio-community/wdio-vscode-service/blob/main/test/specs)에서 찾을 수 있습니다.

## 추가 정보 {#more-information}

[`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service)를 구성하는 방법과 사용자 정의 페이지 객체를 만드는 방법에 대한 자세한 내용은 [서비스 문서](/docs/wdio-vscode-service)에서 확인할 수 있습니다. 또한 [Christian Bromann](https://twitter.com/bromann)의 [_Testing Complex VSCode Extensions With the Power of Web Standards_](https://www.youtube.com/watch?v=PhGNTioBUiU) 발표를 시청할 수도 있습니다:

<LiteYouTubeEmbed
    id="PhGNTioBUiU"
    title="Testing Complex VSCode Extensions With the Power of Web Standards"
/>