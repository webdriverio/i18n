---
id: configuration
title: 設定
description: "WebDriver、スタンドアロンのWebdriverIO、WDIOテストランナーのすべての設定オプションを、テストランナーの全フックを含めて確認できます。"
---

[セットアップの種類](/docs/setuptypes)（生のプロトコルバインディングを使う場合、WebdriverIOをスタンドアロンパッケージとして使う場合、WDIOテストランナーを使う場合など）によって、環境を制御するために使用できるオプションが異なります。

## WebDriverオプション {#webdriver-options}

[`webdriver`](https://www.npmjs.com/package/webdriver)プロトコルパッケージを使用する場合、次のオプションが定義されています：

### protocol {#protocol}

<Option type="String" default="http">

ドライバーサーバーとの通信に使用するプロトコル。

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

ドライバーサーバーのホスト。

</Option>

### port {#port}

<Option type="Number" default="undefined">

ドライバーサーバーのポート。

</Option>

### path {#path}

<Option type="String" default="/">

ドライバーサーバーのエンドポイントへのパス。

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

ドライバーサーバーに渡されるクエリパラメータ。

</Option>

### user {#user}

<Option type="String" default="undefined">

クラウドサービスのユーザー名（[Sauce Labs](https://saucelabs.com)、[Browserstack](https://www.browserstack.com)、[TestingBot](https://testingbot.com)、[TestMu AI](https://www.testmuai.com/)のアカウントでのみ機能します）。設定すると、WebdriverIOが接続オプションを自動的に設定します。クラウドプロバイダーを使用しない場合は、他のWebDriverバックエンドの認証に使用できます。

</Option>

### key {#key}

<Option type="String" default="undefined">

クラウドサービスのアクセスキーまたはシークレットキー（[Sauce Labs](https://saucelabs.com)、[Browserstack](https://www.browserstack.com)、[TestingBot](https://testingbot.com)、[TestMu AI](https://www.testmuai.com/)のアカウントでのみ機能します）。設定すると、WebdriverIOが接続オプションを自動的に設定します。クラウドプロバイダーを使用しない場合は、他のWebDriverバックエンドの認証に使用できます。

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

WebDriverセッションで実行したいケイパビリティを定義します。詳細は[WebDriverプロトコル](https://w3c.github.io/webdriver/#capabilities)を確認してください。

WebDriverベースのケイパビリティに加えて、リモートブラウザやデバイスをより詳細に設定できるブラウザ固有およびベンダー固有のオプションを適用できます。これらは各ベンダーのドキュメントに記載されています。例：

- `goog:chromeOptions`: [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)用
- `moz:firefoxOptions`: [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)用
- `ms:edgeOptions`: [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)用
- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)用
- `bstack:options`: [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)用
- `selenoid:options`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)用

また、Sauce Labsの[Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/)も便利なツールで、必要なケイパビリティをクリックして選ぶだけでこのオブジェクトを作成できます。

</Option>
**例：**

```js
{
    browserName: 'chrome', // オプション: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // ブラウザのバージョン
    platformName: 'Windows 10' // OSプラットフォーム
}
```

モバイルデバイスでWebテストまたはネイティブテストを実行する場合、`capabilities`はWebDriverプロトコルとは異なります。詳細は[Appiumドキュメント](https://appium.io/docs/en/latest/guides/caps/)を参照してください。

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

ログの詳細レベル。

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

すべてのテストランナーのログファイル（レポーターのログと`wdio`ログを含む）を保存するディレクトリ。設定しない場合、すべてのログは`stdout`にストリームされます。ほとんどのレポーターは`stdout`にログを出力するように作られているため、このオプションはレポートをファイルに出力する方が適している特定のレポーター（例えば`junit`レポーターなど）に対してのみ使用することをお勧めします。

スタンドアロンモードで実行する場合、WebdriverIOが生成するログは`wdio`ログのみです。

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

ドライバーまたはグリッドへのWebDriverリクエストのタイムアウト。

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

WebDriverサーバーへのリクエストの最大リトライ回数。ネットワーク障害、リトライ可能なHTTPステータスコード、`unknown error`はリトライされます。`session not created`や`timeout`など、ほとんどの正しい形式のW3Cエラーはリトライされません。

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

WebDriver Bidiコマンドがブラウザからレスポンスを受け取るまでのタイムアウト（ミリ秒）。[`execute`](/docs/api/browser/execute)など、解決までに正当な理由でデフォルトより長い時間がかかるコマンドを実行する場合は、この値を増やしてください。そうしないと、ブラウザの処理が終わる前にWebdriverIOが待機を諦めてしまいます。

`execute`はセッションの`script`タイムアウト（デフォルトは30秒、[`setTimeout`](/docs/api/browser/setTimeout)を参照）でも停止します。`script`タイムアウトを`bidiResponseTimeout`より長くする場合は、両方を増やしてください。

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

ブラウザがWebDriver Bidi接続を受け入れるまでのタイムアウト（ミリ秒）。これを過ぎると、セッションはWebDriver Classicで続行され、[`mock`](/docs/api/browser/mock)などのBidi専用コマンドは失敗します。起動時に負荷の高いブラウザ（例えばCIランナー上で同時に起動する複数のブラウザなど）が接続を遅れて受け入れる場合は、この値を増やしてください。同じタイムアウトは、AppiumのブラウザセッションにおけるWebDriver Bidiサーバーのチェックにも適用されます。サーバーから応答がない場合、セッションはWebDriver Classicで続行され、警告がログに出力されます。

このオプションはNode.jsでのセッションに適用されます。ブラウザ内（例えば[ブラウザランナー](/docs/runner#browser-runner)を使用する場合）では、接続は開くか失敗するまで待機します。

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

リクエストの送信にカスタムの` http`/`https`/`http2` [エージェント](https://www.npmjs.com/package/got#agent)を使用できます。

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

すべてのWebDriverリクエストに渡すカスタム`headers`を指定します。Selenium GridでBasic認証が必要な場合は、このオプションで`Authorization`ヘッダーを渡してWebDriverリクエストを認証することをお勧めします。例：

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// 環境変数からユーザー名とパスワードを読み込む
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// ユーザー名とパスワードをコロン区切りで結合する
const credentials = `${username}:${password}`;
// 認証情報をBase64でエンコードする
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

WebDriverリクエストが送信される前に[HTTPリクエストオプション](https://github.com/sindresorhus/got#options)をインターセプトする関数

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

WebDriverレスポンスが到着した後にHTTPレスポンスオブジェクトをインターセプトする関数。この関数には、第1引数として元のレスポンスオブジェクト、第2引数として対応する`RequestOptions`が渡されます。

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

SSL証明書が有効であることを要求しないかどうか。

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

[Appiumのダイレクト接続機能](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments)を有効にするかどうか。
フラグが有効でも、レスポンスに適切なキーが含まれていない場合は何もしません。

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

キャッシュディレクトリのルートへのパス。このディレクトリは、セッションを開始しようとする際にダウンロードされるすべてのドライバーを保存するために使用されます。

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

より安全なログ出力のために、`maskingPatterns`で設定した正規表現によってログから機密情報を難読化できます。
 - 文字列の形式は、フラグ付きまたはフラグなしの正規表現（例：`/.../i`）で、複数の正規表現はカンマ区切りで指定します。
 - マスキングパターンの詳細については、[WDIO Logger READMEのMasking Patternsセクション](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns)を参照してください。

</Option>
**例：**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

次のオプション（上記のオプションを含む）は、スタンドアロンのWebdriverIOで使用できます：

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

ブラウザ自動化に使用するプロトコルを定義します。現在サポートされているのは[`webdriver`](https://www.npmjs.com/package/webdriver)のみです。これはWebdriverIOが使用する主要なブラウザ自動化技術です。

別の自動化技術を使ってブラウザを自動化したい場合は、このプロパティに、次のインターフェースに準拠したモジュールに解決されるパスを設定してください：

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * 自動化セッションを開始し、対応する自動化コマンドを持つWebdriverIOの
     * [モナド](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)
     * を返します。リファレンス実装として[webdriver](https://www.npmjs.com/package/webdriver)パッケージを
     * 参照してください
     *
     * @param {Capabilities.RemoteConfig} options WebdriverIOのオプション
     * @param {Function} hook 関数から返される前にクライアントを変更できるフック
     * @param {PropertyDescriptorMap} userPrototype ユーザーがカスタムプロトコルコマンドを追加できる
     * @param {Function} customCommandWrapper コマンドの実行を変更できる
     * @returns WebdriverIO互換のクライアントインスタンス
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * ユーザーが既存のセッションにアタッチできるようにする
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * 渡されたbrowserオブジェクトに対して、新しいセッションのインスタンスのセッションIDと
     * ブラウザのケイパビリティを直接変更する
     *
     * @optional
     * @param   {object} instance  新しいブラウザセッションから取得したオブジェクト
     * @returns {string}           ブラウザの新しいセッションID
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

ベースURLを設定して`url`コマンドの呼び出しを短くします。
- `url`パラメータが`/`で始まる場合、`baseUrl`が先頭に付加されます（`baseUrl`にパスがある場合、そのパスは除きます）。
- `url`パラメータがスキームや`/`なしで始まる場合（`some/path`など）、`baseUrl`全体がそのまま先頭に付加されます。

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

すべての`waitFor*`コマンドのデフォルトタイムアウト。（オプション名の`f`が小文字であることに注意してください。）このタイムアウトは`waitFor*`で始まるコマンドとそのデフォルトの待機時間に__のみ__影響します。

_テスト_のタイムアウトを延ばすには、フレームワークのドキュメントを参照してください。

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

すべての`waitFor*`コマンドが、期待する状態（例：可視性）に変わったかどうかをチェックするデフォルトの間隔。

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

指定されたセレクターが複数の要素に解決された場合、最初に一致した要素を黙って使用する代わりに、[`$`](/docs/api/browser/$)コマンドが`StrictSelectorError`をスローするようにします。`$$`は影響を受けません。

第2引数として`{ strict: false }`を渡すと、単一のクエリについてこの動作を無効にできます。例：`$('button', { strict: false })`。

詳細は[セレクター](/docs/selectors#strict-mode)ガイドを参照してください。

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

[`mock`](/docs/api/browser/mock)コマンドを使用する際に返すことができるレスポンスボディの最大サイズ（バイト単位）。`0`を指定すると、スパイしたペイロードのデータ収集を無効にします。

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Sauce Labsで実行する場合、テストを実行するデータセンターを選択できます。
短いリージョン指定の`us`（デフォルト、`us-west-1`にマッピング）または`eu`（`eu-central-1`にマッピング）を使用するか、完全なリージョン名を直接指定します。

__注：__ これは、Sauce Labsアカウントに紐づいた`user`および`key`オプションを指定した場合にのみ効果があります。

</Option>
*（VMおよびエミュレーター/シミュレーターのみ。ただし`us-east-4`と`asia-south-2`は実機のみをホストしています）*

## テストランナーオプション {#testrunner-options}

次のオプション（上記のオプションを含む）は、WDIOテストランナーでWebdriverIOを実行する場合にのみ定義されています：

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

テスト実行のスペックを定義します。globパターンを指定して複数のファイルを一度にマッチさせるか、globまたはパスのセットを配列で囲んで単一のワーカープロセス内で実行できます。すべてのパスは設定ファイルのパスからの相対パスとして扱われます。

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

テスト実行からスペックを除外します。すべてのパスは設定ファイルのパスからの相対パスとして扱われます。

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

さまざまなスイートを記述するオブジェクトで、`wdio` CLIの`--suite`オプションで指定できます。

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

上記の`capabilities`セクションと同じですが、[マルチリモート](/docs/multiremote)オブジェクト、または並列実行のために複数のWebDriverセッションを配列で指定するオプションがあります。

[上記](/docs/configuration#capabilities)で定義したものと同じベンダー固有およびブラウザ固有のケイパビリティを適用できます。

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

並列実行されるワーカーの合計最大数。

__注：__ Sauce Labsのマシンなど外部ベンダーでテストを実行する場合は、`100`のような大きな数値にすることもできます。その場合、テストは単一のマシンではなく複数のVMで実行されます。ローカルの開発マシンでテストを実行する場合は、`3`、`4`、`5`のようなより妥当な数値を使用してください。これは本質的に、同時に起動してテストを実行するブラウザの数であるため、マシンのRAM容量や、マシン上で実行されている他のアプリの数によって決まります。

ケイパビリティオブジェクト内で`wdio:maxInstances`ケイパビリティを使って`maxInstances`を適用することもできます。これにより、その特定のケイパビリティの並列セッション数が制限されます。

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

ケイパビリティごとに並列実行されるワーカーの合計最大数。

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

WebdriverIOのグローバル（例：`browser`、`$`、`$$`）をグローバル環境に挿入します。
`false`に設定した場合は、`@wdio/globals`からインポートする必要があります。例：

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

注：WebdriverIOは、テストフレームワーク固有のグローバルの挿入は扱いません。

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

特定の数のテストが失敗した後にテスト実行を停止したい場合は、`bail`を使用します。
（デフォルトは`0`で、何があってもすべてのテストを実行します。）**注：** ここでのテストとは、単一のスペックファイル内のすべてのテスト（MochaまたはJasmineを使用する場合）、またはフィーチャーファイル内のすべてのステップ（Cucumberを使用する場合）を指します。単一のテストファイル内のテストでbailの動作を制御したい場合は、利用可能な[フレームワーク](frameworks)のオプションを確認してください。

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

テスト実行にかかってよい最大時間（ミリ秒）。時間は最初のスペックファイルが開始した時点から計測されるため、`onPrepare`やドライバーのセットアップは含まれません。

時間切れになると、WebdriverIOはそれ以上スペックファイルを開始せず、実行中のスペックファイルのWebDriverセッションを終了し、それらのワーカーを停止し、`onComplete`フックを実行して、コード`1`で終了します。停止されたスペックファイルは失敗として報告され、リトライされません。CIジョブのタイムアウトより数分短く設定してください。そうすれば、`onComplete`でレポートを生成するレポーター（例えばAllureレポーター）が、CIジョブが強制終了される前にレポートを書き出すことができます。ウォッチモードでは無視されます。

停止されたワーカーには、フックとレポーターを完了させるために5秒が与えられます。ブラウザを待機中のスペックファイルは、次のコマンドで失敗し、その失敗を報告します。ブラウザを待機していないスペックファイル（例えば長い`browser.pause()`の最中）は`Ctrl+C`と同様に中断され、そのレポーターはレポートを書き出していない可能性があります。実行の停止には最大15秒かかることがあるため、その分の余裕も残しておいてください。

`vitest`のようにスペックファイルを自ら実行するフレームワークでは、時間切れになるとWebdriverIOはフレームワークの実行をキャンセルします。完了していないテストは失敗として報告されませんが、実行はコード`1`で終了します。

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CIジョブは60分後に強制終了されるため、レポート用に5分残す
    globalTimeout: 55 * 60 * 1000,
}
```

コマンドラインで渡すこともできます：`npx wdio run wdio.conf.ts --globalTimeout 3300000`。

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

スペックファイル全体が失敗した場合に、そのスペックファイル全体をリトライする回数。

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

スペックファイルのリトライ試行間の遅延（秒）

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

リトライされるスペックファイルを即座にリトライするか、キューの最後に延期するか。

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

ログ出力の表示方法を選択します。

`false`に設定すると、異なるテストファイルのログがリアルタイムで出力されます。並列実行時には、異なるファイルのログ出力が混在する可能性があることに注意してください。

`true`に設定すると、ログ出力はテストスペックごとにグループ化され、テストスペックが完了したときにのみ出力されます。

デフォルトでは`false`に設定されており、ログはリアルタイムで出力されます。

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

WebdriverIOが各テストの終了時にすべてのソフトアサーションを自動的にアサートするかどうかを制御します。`true`に設定すると、蓄積されたソフトアサーションが自動的にチェックされ、失敗したアサーションがあればテストが失敗します。`false`に設定した場合は、ソフトアサーションをチェックするために`expect.assertSoftFailures()`を呼び出す必要があります。

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

サービスは、自分で対処したくない特定の作業を引き受けます。ほとんど手間をかけずにテストセットアップを強化できます。

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

`wdio session`が要素セレクターを構築するために使用するセレクタープロバイダー。テストランナーはこのオプションを読み込みません。プロバイダーの候補は組み込みの候補より上位にランク付けされます。エントリは次のいずれかです：

- 設定ファイルからの相対ファイルパス。例：`'./selectors/e2e.mjs'`
- パッケージ名。`<package>/selector-provider`を読み込みます。そのエクスポートがない場合はパッケージのデフォルトエクスポートを読み込みます。`'e2e-tools'`のような単純な名前の場合、まず`@wdio/e2e-tools-service/selector-provider`と`wdio-e2e-tools-service/selector-provider`を試します
- `[path, options]`タプル。例：`['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`。デフォルトエクスポートが関数の場合、オプションを渡して呼び出され、プロバイダーまたはプロバイダーの配列を返します
- インラインのプロバイダーオブジェクト `{ name, attributes?, candidates?, locator? }`

[`services`](#services)についても`<package>/selector-provider`エクスポートがチェックされ、存在しない場合はスキップされます。

`candidates`と`locator`はページ内で実行されるため、自己完結している必要があります。外部の変数に対するクロージャやインポートは使用できません。ジェネレーターメソッドや計算されたプロパティ名を持つメソッドは、セッションが開く時点で拒否されます。`candidates`関数はPromiseを返すことができますが、2秒以上かかるものは候補を提供しません。

`name:arg`セレクターは`custom$`を介してプロバイダーの`locator`で解決されるため、`locator`を持つプロバイダーのみがこの形式を受け付けます。`candidates`関数が返すその他のセレクターは、ちょうど1つの要素にマッチするCSSでなければなりません。ページは`querySelectorAll`でこれをチェックするため、`aria/Save`やXPathのようなWebdriverIOセレクターは破棄されます。それらは代わりに`name:arg`と`locator`を通じて返してください。プロバイダー名は`snapshots`、`services`、`--selector-provider`全体で一意である必要があります。

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

WDIOテストランナーで使用するテストフレームワークを定義します。

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

フレームワーク固有のオプション。どのオプションが利用可能かについては、フレームワークアダプターのドキュメントを参照してください。詳しくは[フレームワーク](frameworks)をお読みください。Vitestの場合、キーは[`vitestOpts`](./VitestFramework.md#configuration)です。

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

行番号付きのCucumberフィーチャーのリスト（[Cucumberフレームワークを使用する場合](./Frameworks.md#using-cucumber)）。

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

使用するレポーターのリスト。レポーターは文字列か、
`['reporterName', { /* reporter options */}]`の配列のいずれかで指定できます。配列の場合、最初の要素はレポーター名の文字列、2番目の要素はレポーターオプションのオブジェクトです。

</Option>
例：

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

レポーターがログを非同期で報告する場合（例：ログがサードパーティベンダーにストリームされる場合）に、同期されているかどうかをチェックする間隔を決定します。

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

テストランナーがエラーをスローするまでに、レポーターがすべてのログのアップロードを完了するための最大時間を決定します。

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

子プロセスを起動する際に指定するNodeの引数。

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

ワーカープロセスのCPUプロファイリングを有効にします。プロファイルはワーカープロセスの終了時に自動的に生成されます。

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

ワーカープロセスのヒーププロファイリングを有効にします。スナップショットはワーカープロセスの終了時に自動的に生成されます（サンプリングヒーププロファイラーを使用）。

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

CPUプロファイル（`.cpuprofile`）とヒーププロファイル（`.heapprofile`）が保存されるディレクトリ。

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

`--watch`フラグ付きで実行する際に、テストランナーに他のファイル（例：アプリケーションファイル）も追加で監視させるための、globをサポートする文字列パターンのリスト。デフォルトでは、テストランナーはすでにすべてのスペックファイルを監視しています。

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

このオプションは、インラインスナップショットを含め、欠落しているスナップショットや変更されたスナップショットをアサーションがどのように扱うかを制御します。

- `'new'`は欠落しているスナップショットを追加します。既存のスナップショットと一致しない場合はアサーションが失敗します。
- `'all'`は欠落しているスナップショットを追加し、一致しないものを更新します。
- `'none'`はスナップショットを変更しません。欠落または不一致のスナップショットがあるとアサーションが失敗します。

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

意図的にスナップショットを更新するには、`wdio run wdio.conf.ts --updateSnapshots all`（または`-s all`）を実行します。値なしで`-s`を渡すと`'all'`が選択されます。

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

デフォルトのスナップショットパスを上書きします。例えば、スナップショットをテストファイルの隣に保存する場合：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIOはTypeScriptファイルのコンパイルに`tsx`を使用します。TSConfigは現在の作業ディレクトリから自動的に検出されますが、ここでカスタムパスを指定するか、TSX_TSCONFIG_PATH環境変数を設定することもできます。

`tsx`のドキュメントを参照してください：https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Linuxで`DISPLAY`も`WAYLAND_DISPLAY`も設定されていない場合に、実行用の仮想ディスプレイを起動します。ヘッドレスで実行する場合や、クラウドサービスまたはリモートグリッドのみで実行する場合は`false`に設定してください。これはディスプレイサーバーを起動するかどうかのみを制御します。`WAYLAND_DISPLAY`のみが設定されている場合でも、テストランナーは実行のために`XDG_SESSION_TYPE`、`GDK_BACKEND`、`ELECTRON_OZONE_PLATFORM_HINT`を`wayland`に設定します。[ヘッドレスとディスプレイサーバー](/docs/headless-and-display-servers)を参照してください。

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

起動するディスプレイサーバー。`auto`はWestonを試し、Westonが存在しないか起動に失敗した場合はXvfbにフォールバックします。`wayland`と`xvfb`はそのサーバーのみを試します。

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

インストール済みのディスプレイサーバーが起動しない場合に、欠落しているディスプレイサーバーをシステムのパッケージマネージャーでインストールします。

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

組み込みのインストールの実行方法：`root`はrootとして実行している場合にのみインストールし、`sudo`はrootでない場合に非対話型の`sudo -n`を使用します。`sudo`がインストールされていない場合は`sudo`なしでインストールします。

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

組み込みのインストールの代わりに実行するコマンドで、そのまま`sudo`なしで実行されます。`displayServerAutoInstall: true`の場合にのみ実行されます。文字列はシェル内で実行され、配列はシェルなしで実行されます。`auto`の場合、まずWeston用に実行され、Westonがまだ利用できないか起動に失敗し、かつXvfbがまだ欠落している場合にのみ、Xvfb用に再度実行されます。もう一方のサーバーの試行をスキップするには、`displayServer`をこのコマンドがインストールするサーバーに設定してください。

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

仮想ディスプレイの画面幅（ピクセル）。

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

仮想ディスプレイの画面の高さ（ピクセル）。

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

仮想ディスプレイの色深度。Xvfbのみ。

</Option>

## フック {#hooks}

WDIOテストランナーでは、テストライフサイクルの特定のタイミングでトリガーされるフックを設定できます。これにより、カスタムアクション（例：テストが失敗した場合にスクリーンショットを撮る）が可能になります。

すべてのフックは、ライフサイクルに関する特定の情報（例：テストスイートやテストに関する情報）をパラメータとして受け取ります。すべてのフックのプロパティについては、[サンプル設定](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326)を参照してください。

**注：** 一部のフック（`onPrepare`、`onWorkerStart`、`onWorkerEnd`、`onComplete`）は別のプロセスで実行されるため、ワーカープロセス内にある他のフックとグローバルデータを共有することはできません。

**どのテストも報告しないエラー：** JasmineとCucumberでは、テストやステップが実行されていないときに、ワーカーが終了する前にrejectされるPromise（例えば、最後の`afterEach`フック内や`after`フック内で`await`なしのコマンドがある場合）は実行を失敗させ、ワーカーはそれを`Unhandled promise rejection that no test reports`としてログに出力します。ワーカーは処理を続行するため、レポーターはレポートを書き出します。フックがそのPromiseを待機している場合、ワーカーは最後のアクティビティから60秒後に終了し、その場合もレポートは書き出されます。テスト開始後、テストやステップが実行されていないときに（例えばタイマー内で）スローされたエラーは、ワーカーを即座に終了させ、レポートは書き出されます。ワーカーがこのように終了した場合、まだ実行されていないフック（例えば`after`や`afterSession`）は実行されません。テスト開始前（`beforeSession`フックや`before`フック内、またはセッション開始中）にスローされたエラーは、まだテストが実行されていないため、レポートなしでワーカーを即座に終了させます。rejectされるPromiseは上記のルールに従います。Mochaのテスト実行中は、Mochaがこれらのエラーを自ら処理します。未処理のrejectionは無視し、実行後にスローされたエラーはワーカーを終了させます。ブラウザランナー（`runner: 'browser'`）はこれらのルールを使用しません。

### onPrepare {#onprepare}

すべてのワーカーが起動される前に1回実行されます。

パラメータ：

- `config` (`object`): WebdriverIO設定オブジェクト
- `param` (`object[]`): ケイパビリティの詳細のリスト

### onWorkerStart {#onworkerstart}

ワーカープロセスが生成される前に実行され、そのワーカー用の特定のサービスを初期化したり、ランタイム環境を非同期に変更したりするために使用できます。

パラメータ：

- `cid` (`string`): ケイパビリティID（例：0-0）
- `caps` (`object`): ワーカー内で生成されるセッションのケイパビリティを含む
- `specs` (`string[]`): ワーカープロセスで実行されるスペック
- `args` (`object`): ワーカーの初期化時にメイン設定とマージされるオブジェクト
- `execArgv` (`string[]`): ワーカープロセスに渡される文字列引数のリスト

### onWorkerEnd {#onworkerend}

ワーカープロセスが終了した直後に実行されます。

パラメータ：

- `cid` (`string`): ケイパビリティID（例：0-0）
- `exitCode` (`number`): 0 - 成功、1 - 失敗。シグナルによって終了したワーカーは、代わりに`128` + シグナル番号を報告します。例：`SIGSEGV`の場合は`139`
- `specs` (`string[]`): ワーカープロセスで実行されるスペック
- `retries` (`number`): [_「スペックファイル単位でリトライを追加する」_](./Retry.md#add-retries-on-a-per-specfile-basis)で定義されている、使用されたスペックレベルのリトライ回数
- `signal` (`string`): ワーカーを終了させたシグナル（例：`SIGSEGV`）、自ら終了した場合は`null`

### beforeSession {#beforesession}

webdriverセッションとテストフレームワークを初期化する直前に実行されます。ケイパビリティやスペックに応じて設定を操作できます。

パラメータ：

- `config` (`object`): WebdriverIO設定オブジェクト
- `caps` (`object`): ワーカー内で生成されるセッションのケイパビリティを含む
- `specs` (`string[]`): ワーカープロセスで実行されるスペック

### before {#before}

テストの実行が始まる前に実行されます。この時点で`browser`のようなすべてのグローバル変数にアクセスできます。カスタムコマンドを定義するのに最適な場所です。

パラメータ：

- `caps` (`object`): ワーカー内で生成されるセッションのケイパビリティを含む
- `specs` (`string[]`): ワーカープロセスで実行されるスペック
- `browser` (`object`): 作成されたブラウザ/デバイスセッションのインスタンス

### beforeSuite {#beforesuite}

スイートが開始する前に実行されるフック（Mocha/Jasmineのみ）

パラメータ：

- `suite` (`object`): スイートの詳細

### beforeHook {#beforehook}

スイート内のフックが開始する*前*に実行されるフック（例：MochaでbeforeEachを呼び出す前に実行）

パラメータ：

- `test` (`object`): テストの詳細
- `context` (`object`): テストコンテキスト（CucumberではWorldオブジェクトを表す）

### afterHook {#afterhook}

スイート内のフックが終了した*後*に実行されるフック（例：MochaでafterEachを呼び出した後に実行）

パラメータ：

- `test` (`object`): テストの詳細
- `context` (`object`): テストコンテキスト（CucumberではWorldオブジェクトを表す）
- `result` (`object`): フックの結果（`error`、`result`、`duration`、`passed`、`retries`プロパティを含む）

### beforeTest {#beforetest}

テストの前に実行される関数（Mocha、Jasmine、Vitestのみ）。

パラメータ：

- `test` (`object`): テストの詳細
- `context` (`object`): テストが実行されたスコープオブジェクト

MochaとJasmineでは、このフック内で[`SevereServiceError`](./CustomServices.md#service-error-handling)をスローするとテストが失敗します。テスト本体は実行されませんが、`afterTest`はそのエラーとともに呼び出されます。

### beforeCommand {#beforecommand}

WebdriverIOコマンドが実行される前に実行されます。要素コマンドの場合、WebdriverIOが要素を待機する前に実行されます（[自動待機](./AutoWait.md)を参照）。

パラメータ：

- `commandName` (`string`): コマンド名
- `args` (`*`): コマンドが受け取る引数

### afterCommand {#aftercommand}

WebdriverIOコマンドが実行された後に実行されます。要素コマンドの場合、要素の待機の後に実行されます。WebdriverIOが要素コマンドをリトライする場合（例えばstale elementの後）、フックは最後の試行の結果またはエラーを受け取ります。

パラメータ：

- `commandName` (`string`): コマンド名
- `args` (`*`): コマンドが受け取る引数
- `result` (`*`): コマンドの結果
- `error` (`Error`): エラーがある場合はエラーオブジェクト

### afterTest {#aftertest}

テスト（Mocha、Jasmine、Vitest）が終了した後に実行される関数。テストがタイムアウトした後にも実行されます。Mochaでは、このフックが終了した後に次のテストが開始します（Mochaはテストのタイムアウトをもう1回分まで待機します。[タイムアウト](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)を参照）。

パラメータ：

- `test` (`object`): テストの詳細
- `context` (`object`): テストが実行されたスコープオブジェクト
- `result.error` (`Error`): テストが失敗した場合はエラーオブジェクト、それ以外は`undefined`
- `result.result` (`Any`): テスト関数の戻りオブジェクト
- `result.duration` (`Number`): テストの所要時間
- `result.passed` (`Boolean`): テストが成功した場合はtrue、それ以外はfalse
- `result.retries` (`Object`): [MochaとJasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha)および[Cucumber](./Retry.md#rerunning-in-cucumber)で定義されている単一テストのリトライに関する情報。例：`{ attempts: 0, limit: 0 }`
- `result` (`object`): フックの結果（`error`、`result`、`duration`、`passed`、`retries`プロパティを含む）

MochaとJasmineでは、このフック内で[`SevereServiceError`](./CustomServices.md#service-error-handling)をスローすると、成功したテストを失敗させることができます。例えば、テスト中にブラウザがエラーをログに出力した場合などです。すでに失敗したテストは自身のエラーを保持し、スキップされたテストはスキップされたままです。すべての`afterTest`フックはテストが失敗とされる前に呼び出されるため、`result.passed`は`true`として受け取ります。

### afterSuite {#aftersuite}

スイートが終了した後に実行されるフック（Mocha/Jasmineのみ）

パラメータ：

- `suite` (`object`): スイートの詳細

### after {#after}

すべてのテストが完了した後に実行されます。テストのすべてのグローバル変数に引き続きアクセスできます。

パラメータ：

- `result` (`number`): 0 - テスト成功、1 - テスト失敗
- `caps` (`object`): ワーカー内で生成されるセッションのケイパビリティを含む
- `specs` (`string[]`): ワーカープロセスで実行されるスペック

### afterSession {#aftersession}

webdriverセッションを終了した直後に実行されます。

パラメータ：

- `config` (`object`): WebdriverIO設定オブジェクト
- `caps` (`object`): ワーカー内で生成されるセッションのケイパビリティを含む
- `specs` (`string[]`): ワーカープロセスで実行されるスペック

### onComplete {#oncomplete}

すべてのワーカーがシャットダウンし、プロセスが終了する直前に実行されます。onCompleteフック内でスローされたエラーは、テスト実行の失敗につながります。

パラメータ：

- `exitCode` (`number`): 0 - 成功、1 - 失敗
- `config` (`object`): WebdriverIO設定オブジェクト
- `caps` (`object`): ワーカー内で生成されるセッションのケイパビリティを含む
- `result` (`object`): テスト結果を含む結果オブジェクト

### onReload {#onreload}

リフレッシュが発生したときに実行されます。

パラメータ：

- `oldSessionId` (`string`): 古いセッションのセッションID
- `newSessionId` (`string`): 新しいセッションのセッションID

### beforeFeature {#beforefeature}

Cucumberのフィーチャーの前に実行されます。

パラメータ：

- `uri` (`string`): フィーチャーファイルへのパス
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumberのフィーチャーオブジェクト

### afterFeature {#afterfeature}

Cucumberのフィーチャーの後に実行されます。

パラメータ：

- `uri` (`string`): フィーチャーファイルへのパス
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumberのフィーチャーオブジェクト

### beforeScenario {#beforescenario}

Cucumberのシナリオの前に実行されます。

パラメータ：

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickleとテストステップに関する情報を含むworldオブジェクト
- `context` (`object`): CucumberのWorldオブジェクト

### afterScenario {#afterscenario}

Cucumberのシナリオの後に実行されます。

パラメータ：

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickleとテストステップに関する情報を含むworldオブジェクト
- `result` (`object`): シナリオの結果を含む結果オブジェクト
- `result.passed` (`boolean`): シナリオが成功した場合はtrue
- `result.error` (`string`): シナリオが失敗した場合のエラースタック
- `result.duration` (`number`): シナリオの所要時間（ミリ秒）
- `context` (`object`): CucumberのWorldオブジェクト

### beforeStep {#beforestep}

Cucumberのステップの前に実行されます。

パラメータ：

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumberのステップオブジェクト
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumberのシナリオオブジェクト
- `context` (`object`): CucumberのWorldオブジェクト

### afterStep {#afterstep}

Cucumberのステップの後に実行されます。

パラメータ：

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumberのステップオブジェクト
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumberのシナリオオブジェクト
- `result`: (`object`): ステップの結果を含む結果オブジェクト
- `result.passed` (`boolean`): シナリオが成功した場合はtrue
- `result.error` (`string`): シナリオが失敗した場合のエラースタック
- `result.duration` (`number`): シナリオの所要時間（ミリ秒）
- `context` (`object`): CucumberのWorldオブジェクト

### beforeAssertion {#beforeassertion}

WebdriverIOのアサーションが行われる前に実行されるフック。

パラメータ：

- `params`: アサーション情報
- `params.matcherName` (`string`): テストが呼び出したマッチャーの名前（例：`toHaveTitle`）。エイリアスの場合は、エイリアスの名前です（例：`toExist`ではなく`toBeExisting`）。
- `params.expectedValue`: マッチャーに渡される値
- `params.options`: アサーションオプション

### afterAssertion {#afterassertion}

WebdriverIOのアサーションが行われた後に実行されるフック。

パラメータ：

- `params`: アサーション情報
- `params.matcherName` (`string`): テストが呼び出したマッチャーの名前（例：`toHaveTitle`）。エイリアスの場合は、エイリアスの名前です（例：`toExist`ではなく`toBeExisting`）。
- `params.expectedValue`: マッチャーに渡される値
- `params.options`: アサーションオプション
- `params.result` (`object`): マッチャーの結果で、`pass`（`boolean`）と`message()`を持ちます。`pass`は、値が期待値と一致する場合に`true`となり、これは`.not`を使用した場合も同様です。`.not`の場合、`pass`が`false`のときにアサーションが成功します。