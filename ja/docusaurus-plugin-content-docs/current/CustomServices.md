---
id: customservices
title: カスタムサービス
description: "テストランナーのフックを使用して WDIO テストランナー用のカスタムランチャーサービスまたはワーカーサービスを作成し、サービスのエラーを処理して NPM で公開する方法。"
---

WDIO テストランナー用に独自のカスタムサービスを作成し、ニーズに合わせることができます。

サービスは、テストを簡素化し、テストスイートを管理し、結果を統合するための再利用可能なロジックとして作成されるアドオンです。サービスは、`wdio.conf.js` で利用できるものと同じ [フック](/docs/configurationfile) すべてにアクセスできます。

定義できるサービスには 2 つの種類があります。1 つはランチャーサービスで、テスト実行ごとに一度だけ実行される `onPrepare`、`onWorkerStart`、`onWorkerEnd`、`onComplete` フックにのみアクセスできます。もう 1 つはワーカーサービスで、それ以外のすべてのフックにアクセスでき、各ワーカーごとに実行されます。ワーカーサービスは別の（ワーカー）プロセスで実行されるため、両方の種類のサービス間で（グローバル）変数を共有することはできない点に注意してください。

ランチャーサービスは次のように定義できます:

```js
export default class CustomLauncherService {
    // フックが Promise を返す場合、WebdriverIO はその Promise が解決されるまで待機してから処理を続行します。
    async onPrepare(config, capabilities) {
        // TODO: すべてのワーカーが起動する前に行う処理
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: ワーカーがシャットダウンした後に行う処理
    }

    // カスタムサービスメソッド ...
}
```

一方、ワーカーサービスは次のようになります:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` にはサービス固有のすべてのオプションが含まれます
     * 例: 次のように定義した場合:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * `serviceOptions` パラメータは `{ foo: 'bar' }` になります
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * browser オブジェクトはここで初めて渡されます
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: すべてのテストが実行される前に行う処理。例:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: すべてのテストが実行された後に行う処理
    }

    beforeTest(test, context) {
        // TODO: 各 Mocha/Jasmine テストの実行前に行う処理
    }

    beforeScenario(test, context) {
        // TODO: 各 Cucumber シナリオの実行前に行う処理
    }

    // その他のフックまたはカスタムサービスメソッド ...
}
```

browser オブジェクトは、渡されたパラメータを通じてコンストラクタ内で保存することを推奨します。最後に、両方の種類のワーカーを次のようにエクスポートします:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

TypeScript を使用していて、フックメソッドのパラメータを型安全にしたい場合は、サービスクラスを次のように定義できます:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## 条件付きワーカーサービス {#conditional-worker-services}

サービスは、そのワーカーコードがテスト実行や特定のワーカーに必要かどうかを判断できます。オプションのチェックが 2 つあります:

| チェック | 実行される場所 | 引数 | `false` を返した場合の効果 |
| --- | --- | --- | --- |
| 名前付きモジュールエクスポート `shouldLoad` | ランチャープロセス（サービスモジュールのインポート後） | 設定、設定されたすべてのケイパビリティ | サービスモジュールはどのワーカーでもインポートされません。ランチャーサービスは引き続き実行されます。 |
| ワーカーサービスの静的メソッド `shouldRun` | ワーカープロセス（サービスの構築前） | サービスオプション、そのワーカーのケイパビリティ、設定 | ワーカーサービスは構築されないため、そのワーカーではフックが一切実行されません。 |

名前またはパスで設定されたサービスモジュールには `shouldLoad(config, capabilities)` を使用します。これはパッケージ全体に対する判断です。同じサービスが異なるオプションで複数回指定されている場合、その結果はそれらすべてのエントリに適用されます。たとえば、リモートの認証情報を必要とするカスタムサービスは次のようにエクスポートできます:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

サービスエントリおよびワーカーごとに個別に判断するには `static shouldRun(options, capabilities, config)` を使用します。これは `services` に直接渡されたカスタムサービスクラスでも機能します。たとえば、次のサービスはフックの実行を設定されたブラウザに限定できます:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // shouldRun を通過したワーカーでのみ実行されます。
    }
}
```

`services: [['custom', { browserName: 'chrome' }]]` と指定した場合、パッケージの `shouldLoad` チェックでも許可されていれば、このワーカーサービスは Chrome のケイパビリティに対してのみ構築されます。`shouldRun` を呼び出すには、ワーカーがサービスモジュールをインポートする必要があります。このメソッドから `false` を返しても、そのインポートは妨げられず、ランチャーサービスにも影響しません。

どちらのチェックも、boolean または boolean の Promise を返すことができます。WebdriverIO は各結果を待機し、`false` の場合にのみ読み込みまたは構築を無効にします。これらのチェックを持たないサービスは、従来どおりの動作を維持します。フックを含む、すでに構築済みのサービスオブジェクトは変更されません。

いずれかのチェックが例外をスローするか reject された場合、サービスの初期化は、そのサービスを特定するエラーとともに失敗します。これは、以下で説明するサービスフックでスローされるエラーとは異なります。

## サービスのエラー処理 {#service-error-handling}

サービスフック中にスローされた Error はログに記録され、ランナーは処理を続行します。サービス内のフックがテストランナーのセットアップやティアダウンにとって重要である場合は、`webdriverio` パッケージから公開されている `SevereServiceError` を使用してランナーを停止できます。

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: すべてのワーカーが起動する前に行う、セットアップに不可欠な処理

        throw new SevereServiceError('Something went wrong.')
    }

    // カスタムサービスメソッド ...
}
```

`beforeTest` および `afterTest` フックでは、`SevereServiceError` はランナーではなく現在のテストを失敗させ、ランナーは次のテストに進みます。これは Node.js で実行される Mocha および Jasmine のテストに適用されます。[ブラウザランナー](./Runner.md#browser-runner) の場合、エラーはログに記録されるだけです。

## モジュールからサービスをインポートする {#import-service-from-module}

このサービスを使用するために必要なのは、`services` プロパティに割り当てることだけです。

`wdio.conf.js` ファイルを次のように変更します:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * インポートしたサービスクラスを使用
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * サービスへの絶対パスを使用
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## NPM でサービスを公開する {#publish-service-on-npm}

WebdriverIO コミュニティがサービスを利用・発見しやすくするために、以下の推奨事項に従ってください:

* サービスは次の命名規則を使用してください: `wdio-*-service`
* NPM キーワードを使用してください: `wdio-plugin`、`wdio-service`
* `main` エントリはサービスのインスタンスを `export` する必要があります
* サービスの例: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

推奨される命名パターンに従うと、サービスを名前で追加できるようになります:

```js
// wdio-custom-service を追加
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### 公開したサービスを WDIO CLI とドキュメントに追加する {#add-published-service-to-wdio-cli-and-docs}

他の人がより良いテストを実行するのに役立つ新しいプラグインは、どれも大歓迎です！そのようなプラグインを作成した場合は、見つけやすくするために CLI とドキュメントへの追加をご検討ください。

次の変更を含むプルリクエストを作成してください:

- CLI モジュールの [サポートされているサービス](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) のリストにサービスを追加する
- 公式の Webdriver.io ページにドキュメントを追加するために [サービスリスト](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json) を拡張する