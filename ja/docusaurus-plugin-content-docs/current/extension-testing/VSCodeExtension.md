---
id: vscode-extensions
title: VS Code拡張機能のテスト
description: "WebdriverIOとVS Codeサービスを使用して、デスクトップIDEまたはWeb拡張機能としてVS Code拡張機能をエンドツーエンドでテストします。"
---

WebdriverIOを使用すると、[VS Code](https://code.visualstudio.com/)拡張機能を、VS Code Desktop IDE内またはWeb拡張機能として、エンドツーエンドでシームレスにテストできます。拡張機能へのパスを指定するだけで、残りはフレームワークが処理します。[`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service)を使えば、以下のようなことがすべて自動で行われます：

- 🏗️ VSCodeのインストール（stable、insiders、または指定したバージョン）
- ⬇️ 指定したVSCodeバージョンに対応するChromedriverのダウンロード
- 🚀 テストからVSCode APIへのアクセスを可能にする
- 🖥️ カスタムユーザー設定でのVSCodeの起動（Ubuntu、MacOS、Windows上のVSCodeをサポート）
- 🌐 または、Web拡張機能のテスト用に、任意のブラウザからアクセスできるようサーバーからVSCodeを提供
- 📔 VSCodeのバージョンに一致するロケーターを持つページオブジェクトのブートストラップ

## はじめに {#getting-started}

新しいWebdriverIOプロジェクトを開始するには、次を実行します：

```sh
npm create wdio@latest ./
```

インストールウィザードがプロセスをガイドします。どのような種類のテストを行いたいかを尋ねられたら、_"VS Code Extension Testing"_ を選択してください。その後は、デフォルトのままにするか、好みに応じて変更してください。

## 設定例 {#example-configuration}

サービスを使用するには、サービスのリストに`vscode`を追加し、必要に応じて設定オブジェクトを続けて指定します。これにより、WebdriverIOは指定されたVSCodeバイナリと適切なバージョンのChromedriverをダウンロードします：

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'vscode',
        browserVersion: '1.71.0', // "insiders" or "stable" for latest VSCode version
        'wdio:vscodeOptions': {
            extensionPath: __dirname,
            userSettings: {
                "editor.fontSize": 14
            }
        }
    }],
    services: ['vscode'],
    /**
     * optionally you can define the path WebdriverIO stores all
     * VSCode and Chromedriver binaries, e.g.:
     * services: [['vscode', { cachePath: __dirname }]]
     */
    // ...
};
```

`wdio:vscodeOptions`を`vscode`以外の`browserName`（例：`chrome`）と組み合わせて定義すると、サービスは拡張機能をWeb拡張機能として提供します。Chromeでテストする場合、追加のドライバーサービスは必要ありません。例：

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

_注意：_ Web拡張機能をテストする場合、`browserVersion`として選択できるのは`stable`または`insiders`のみです。

### TypeScriptのセットアップ {#typescript-setup}

`tsconfig.json`で、typesのリストに`wdio-vscode-service`を必ず追加してください：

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

## 使用方法 {#usage}

その後、`getWorkbench`メソッドを使用して、目的のVSCodeバージョンに一致するロケーターのページオブジェクトにアクセスできます：

```ts
describe('WDIO VSCode Service', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toBe('[Extension Development Host] - README.md - wdio-vscode-service - Visual Studio Code')
    })
})
```

そこから、適切なページオブジェクトメソッドを使用してすべてのページオブジェクトにアクセスできます。利用可能なすべてのページオブジェクトとそのメソッドの詳細については、[ページオブジェクトのドキュメント](https://webdriverio-community.github.io/wdio-vscode-service/)を参照してください。

### VSCode APIへのアクセス {#accessing-vscode-apis}

[VSCode API](https://code.visualstudio.com/api/references/vscode-api)を通じて特定の自動化を実行したい場合は、カスタムの`executeWorkbench`コマンドを使用してリモートコマンドを実行することで実現できます。このコマンドを使用すると、テストからVSCode環境内でコードをリモート実行でき、VSCode APIにアクセスできます。関数には任意のパラメータを渡すことができ、それらは関数内に伝播されます。`vscode`オブジェクトは常に最初の引数として渡され、その後に外側の関数のパラメータが続きます。コールバックはリモートで実行されるため、関数スコープ外の変数にはアクセスできないことに注意してください。以下に例を示します：

```ts
const workbench = await browser.getWorkbench()
await browser.executeWorkbench((vscode, param1, param2) => {
    vscode.window.showInformationMessage(`I am an ${param1} ${param2}!`)
}, 'API', 'call')

const notifs = await workbench.getNotifications()
console.log(await notifs[0].getMessage()) // 出力: "I am an API call!"
```

ページオブジェクトの完全なドキュメントについては、[ドキュメント](https://webdriverio-community.github.io/wdio-vscode-service/modules.html)をご確認ください。さまざまな使用例は、この[プロジェクトのテストスイート](https://github.com/webdriverio-community/wdio-vscode-service/blob/main/test/specs)で確認できます。

## 詳細情報 {#more-information}

[`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service)の設定方法やカスタムページオブジェクトの作成方法については、[サービスのドキュメント](/docs/wdio-vscode-service)で詳しく学ぶことができます。また、[Christian Bromann](https://twitter.com/bromann)による[_Testing Complex VSCode Extensions With the Power of Web Standards_](https://www.youtube.com/watch?v=PhGNTioBUiU)のトークもご覧いただけます：

<LiteYouTubeEmbed
    id="PhGNTioBUiU"
    title="Testing Complex VSCode Extensions With the Power of Web Standards"
/>