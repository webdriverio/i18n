---
id: configuration
title: 設定
description: "セッション、ブラウザ、モバイル、クラウドプロバイダー、要素検出、Appiumのオプションを含む、WebdriverIO MCPサーバーの設定方法。"
---

このページでは、WebdriverIO MCPサーバーのすべての設定オプションについて説明します。

## MCPサーバーの設定 {#mcp-server-configuration}

MCPサーバーは、設定ファイルまたはコマンドを通じて設定します。

### 基本設定 {#basic-configuration}

MCP設定ファイル（例：`./.mcp.json`）を編集し、以下を追加します：

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## 環境変数 {#environment-variables}

サーバーは、自身を起動した環境からこれらの変数を読み取ります。

| 変数                    | デフォルト    | 説明                                                                                                                                                                                                                                                                                         |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | 未設定        | `all`に設定すると、起動時からすべてのツールを一覧表示します。デフォルトでは、現在のセッションのプラットフォームに該当しないツールや、オプショングループのツールは、一致するセッションが開始されるか、クライアントが`enable_tools`を呼び出すまで非表示のままです。ツールリストの変更を無視するクライアントには`all`を使用してください。 |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | `start_session`のデフォルトの`networkLogs`：`none`、`failures`、または`all`。呼び出し時の`networkLogs`引数がこれを上書きします。無効な値を指定するとサーバーの起動に失敗します。                                                                                                              |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | `query_docs`および`wdio://docs/*`リソースで使用される、キャッシュされたWebdriverIOドキュメントコーパスのディレクトリ。                                                                                                                                                                        |
| `APPIUM_URL`            | `127.0.0.1`   | ローカルAppiumサーバーのホスト名（スキームなし）。                                                                                                                                                                                                                                           |
| `APPIUM_URL_PORT`       | `4723`        | ローカルAppiumサーバーのポート。                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | ローカルAppiumサーバーのベースパス。                                                                                                                                                                                                                                                         |
| `APPIUM_PROTOCOL`       | `http`        | ローカルAppiumサーバーのプロトコル。                                                                                                                                                                                                                                                         |

`start_session`の`appiumConfig`は、そのセッションにおいて`APPIUM_*`の値を上書きします。

## セッションオプション {#session-options}

すべてのセッションオプションは`start_session`ツールに渡されます。ブラウザセッションとモバイルセッションの両方に対応する単一の統合ツールがあり、`platform`パラメータによってセッションの種類が決まります。

### 共通オプション {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

自動化するプラットフォーム。`"electron"`については[Electronセッションオプション](#electron-session-options)を参照してください。

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

セッションを実行する場所。リモートデバイスにはクラウドプロバイダー名を使用します。各プロバイダーにはそれぞれ独自の環境変数が必要です。任意のW3C WebDriverエンドポイントには`external`を使用します。詳細は[クラウドプロバイダー](./cloud-providers)を参照してください。

</Option>
## ブラウザセッションオプション {#browser-session-options}

`platform: "browser"`セッション用のオプションです。

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

起動するブラウザ。

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

ブラウザのバージョン。クラウドプロバイダーのみ（デフォルト：latest）。

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

クラウドプロバイダーのブラウザセッション用のオペレーティングシステム。値はプロバイダー固有のもので、変更されずにそのまま渡されます。[オペレーティングシステムの値](./cloud-providers#operating-system-values)を参照してください。

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

ブラウザをヘッドレスモード（ウィンドウ非表示）で実行します。ブラウザを表示するには`false`に設定します。

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **範囲：** `400` - `3840`

ブラウザウィンドウの初期幅（ピクセル単位）。

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **範囲：** `400` - `2160`

ブラウザウィンドウの初期高さ（ピクセル単位）。

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

ブラウザ起動直後に移動するURL。`start_session`を呼び出した後に別途`navigate`を呼び出すよりも効率的です。

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

新しいChromeインスタンスを起動する代わりに、既存のChromeインスタンスにアタッチします。`launch_chrome`の後にCDP経由で接続する際に使用します。

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Chromeリモートデバッグの接続設定。`attach: true`の場合にのみ適用されます。

</Option>
## モバイルセッションオプション {#mobile-session-options}

`platform: "ios"`または`platform: "android"`セッション用のオプションです。

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

デバイス、シミュレーター、またはエミュレーターの名前。

**例：**
-   iOSシミュレーター：`"iPhone 16"`、`"iPad Air (5th generation)"`
-   Androidエミュレーター：`"Pixel 7"`、`"Nexus 5X"`
-   実機：システムに表示されるデバイス名

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

デバイス/シミュレーター/エミュレーターのOSバージョン（例：iOSでは`"18.0"`、Androidでは`"14"`）。

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

自動化ドライバー。デフォルトはiOSでは`XCUITest`、Androidでは`UiAutomator2`です。

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

一意のデバイス識別子（Unique Device Identifier）。iOS実機では必須です（40文字の識別子）。

**UDIDの確認方法：**
-   **iOS：** デバイスを接続し、Finderを開いてデバイスをクリック → シリアル番号（クリックするとUDIDが表示されます）
-   **Android：** ターミナルで`adb devices`を実行

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

インストールして起動するアプリケーションファイルのパス。

**サポートされる形式：**
-   iOSシミュレーター：`.app`ディレクトリ
-   iOS実機：`.ipa`ファイル
-   Android：`.apk`ファイル

`appPath`を指定するか、すでに実行中のアプリに接続するために`noReset: true`を指定する必要があります。

</Option>
### `app` {#app}

<Option type="string" required="No">

クラウドプロバイダーのアプリURL（BrowserStackでは`bs://...`、Sauce Labsでは`storage:filename=`、TestMuでは`lt://...`、TestingBotではapp_url、Digital.aiでは`cloud:<name>`）または`customId`。クラウドのモバイルセッションでは`appPath`の代わりに使用されます。

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

アプリ起動時に待機するアクティビティ。指定しない場合は、アプリのメイン/ランチャーアクティビティが使用されます。

**例：** `"com.example.app.MainActivity"`

</Option>
### セッション状態オプション {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

セッション間でアプリの状態を保持します。`true`の場合：
-   アプリデータが保持されます（ログイン状態、設定など）
-   セッションはクローズではなく**デタッチ**されます（アプリは実行されたまま）
-   `appPath`なしで使用して、すでに実行中のアプリに接続できます

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

セッション前にアプリを完全にリセットします：
-   iOS：アプリをアンインストールして再インストールします
-   Android：アプリのデータとキャッシュをクリアします

アプリの状態を完全に保持するには、`fullReset: false`と`noReset: true`を設定します。

</Option>
### セッションタイムアウト {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Appiumがセッションを終了するまでに新しいコマンドを待機する時間（秒単位）。より長いデバッグセッションの場合は値を増やしてください。

</Option>
### 自動処理 {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

インストール/起動時にアプリの権限（カメラ、マイク、位置情報など）を自動的に付与します。

:::note Androidのみ
このオプションは主にAndroidに影響します。iOSの権限は、システムの制約により別の方法で処理する必要があります。
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

自動化中にシステムアラート（ダイアログ）を自動的に承認します（「通知を許可しますか？」など）。

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

システムアラートを承認する代わりに閉じます。`true`の場合、`autoAcceptAlerts`より優先されます。

</Option>
### Appiumサーバー接続 {#appium-server-connection}

`appiumConfig`を使用して、セッションごとにAppiumサーバー接続を上書きします：

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Appiumサーバー接続。デフォルトは`APPIUM_*`環境変数の値で、それらが未設定の場合は`{ host: "127.0.0.1", port: 4723, path: "/" }`です。

</Option>
## Electronセッションオプション {#electron-session-options}

`platform: "electron"`セッション用のオプションです。Electronはローカルでのみ実行され（`provider: "local"`）、サーバーがそのライフサイクルを管理します。Electronセッションはアタッチできず、`close_session`でデタッチすることもできません。

`electronRootDir`、または`appBinaryPath`か`appEntryPoint`を含む`wdio:electronServiceOptions`を持つ`capabilities`で、セッションの対象アプリを指定します。

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Electron BuilderまたはForgeの設定を検出するために使用されるプロジェクトルート。`capabilities`で`appBinaryPath`または`appEntryPoint`を含む`wdio:electronServiceOptions`が設定されていない限り必須です。

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

`trigger_electron_deeplink`が使用するURIスキーム（コロンなし、例：`myapp`）。小文字で保存されます。

</Option>
## クラウドプロバイダーオプション {#cloud-provider-options}

### 認証情報 {#credentials}

各クラウドプロバイダーには、それぞれ独自の環境変数が必要です：

| プロバイダー | ユーザー名の変数             | アクセスキーの変数        |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    |

MCPサーバーを起動する前にこれらを設定してください。

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Sauce Labsのデータセンターリージョン。他のプロバイダーでは無視されます。

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

クラウドプロバイダーセッションでローカルトンネルルーティングを有効にします（localhost、ステージング環境、内部サービスへのアクセス）。トンネルを起動するのはBrowserStack、Sauce Labs、TestMu、TestingBotのみです。Digital.aiはトンネルをサポートしていないため、このフラグは効果がありません。

-   `true` — セッション前にトンネルを自動起動し、クローズ時に停止します
-   `"external"` — トンネルがすでに外部で実行中です。プロバイダーに適したフラグのみを設定します

`true`を使用する前に、プロバイダーのlocal-binaryリソース（`wdio://browserstack/local-binary`、`wdio://saucelabs/local-binary`、`wdio://testmu/local-binary`、または`wdio://testingbot/local-binary`）を読んで、お使いのOSとアーキテクチャに固有のセットアップ手順を確認してください。

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

トンネル識別名。`tunnel: "external"`の場合、実行中のトンネルと一致させるために必須です。`tunnel: true`の場合、指定されなければ一意の名前が自動生成されます。

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

プロバイダーのダッシュボードに表示されるクラウドプロバイダーのセッションラベル。BrowserStack、Sauce Labs、TestMu、TestingBotで同様に機能します。Digital.aiはセッションラベル（設定されていない場合はプロジェクトラベル）をテスト名として使用し、`build`は送信されません。

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

トレース記録を有効にします。セッションがクローズされるか、後続の`start_session`によって置き換えられると、サーバーはPlaywright互換のzipを作業ディレクトリ内の`.trace/`に`<timestamp>-<id8>.zip`という名前で書き出します。`<timestamp>`は`:`と`.`を`-`に置き換えたISO時刻で、`<id8>`はセッションIDの先頭8文字です。[トレースの表示](#viewing-traces)を参照してください。

</Option>
## 要素検出オプション {#element-detection-options}

`get_elements`ツール用のオプションです。

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

現在のビューポートに表示されている要素のみを返します。長いページで結果を減らすには`true`に設定します。

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

コンテナ/レイアウト要素を結果に含めます：

**Androidのコンテナ：** `ViewGroup`、`FrameLayout`、`LinearLayout`、`RelativeLayout`、`ConstraintLayout`、`ScrollView`、`RecyclerView`

**iOSのコンテナ：** `View`、`StackView`、`CollectionView`、`ScrollView`、`TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

要素のバウンディングボックス座標（x、y、width、height）をレスポンスに含めます。

</Option>
### ページネーション {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

返す要素の最大数。

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

結果を返す前にスキップする要素の数。

**例：** 21～40番目の要素を取得する：
```text
Get elements with limit 20 and offset 20
```

</Option>
## アクセシビリティツリーオプション {#accessibility-tree-options}

`get_accessibility_tree`ツール用のオプションです。このツールはElectronセッションでのみ一覧表示されます。ブラウザでは`snapshot`を使用します。

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

返すノードの最大数。

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

ページネーションのためにスキップするノードの数。

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

特定のアクセシビリティロールに絞り込みます。

**一般的なロール：** `button`、`link`、`textbox`、`checkbox`、`radio`、`heading`、`img`、`listitem`

**例：** ボタンとリンクのみを取得する：
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## スクリーンショット {#screenshot}

`get_screenshot`ツールはパラメータを取りません。スクリーンショットは自動的に処理されます：

| 最適化           | 値       | 説明                                                   |
| ---------------- | -------- | ------------------------------------------------------ |
| 最大寸法         | 2000px   | 2000pxより大きい画像は縮小されます                     |
| 最大ファイルサイズ | 1MB      | 画像は1MB未満に収まるよう圧縮されます                  |
| 形式             | PNG/JPEG | 最大圧縮のPNG。サイズ上必要な場合はJPEG                |

## トレースの表示 {#viewing-traces}

`wdio-show-trace`は`@wdio/mcp`パッケージのbinです。1つのトレースzipをローカルポートで配信し、[player.vibium.dev](https://player.vibium.dev)のトレースビューアーで開きます。

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

パスを指定しない場合は、`./.trace`内で更新日時が最も新しい`.zip`を開きます。サーバーを停止するにはCtrl+Cを押します。

## セッションの動作 {#session-behavior}

### セッションの種類 {#session-types}

| 種類       | 説明                   | 自動デタッチ                                   |
| ---------- | ---------------------- | ---------------------------------------------- |
| `browser`  | ブラウザセッション     | いいえ                                         |
| `electron` | Electronアプリセッション | いいえ                                       |
| `ios`      | iOSアプリセッション    | はい（`noReset: true`または`appPath`なしの場合） |
| `android`  | Androidアプリセッション | はい（`noReset: true`または`appPath`なしの場合） |

### 名前付きセッション {#named-sessions}

サーバーは複数のセッションを同時に実行できます。すべてのセッションにはセッションIDがあり、名前を付けることもできます。

-   `start_session`または`attach_session`でセッションに`name`を付けます。名前は稼働中のセッション間で一意である必要があります。
-   `onExisting: "close"`（デフォルト）はアクティブなセッションを置き換えます。`onExisting: "keep"`は既存のセッションを実行したままにします。すでにデフォルトのセッションが存在する場合、保持されたセッションはデフォルトにならないため、名前で指定してください。
-   任意のツールに`session`（名前またはセッションID）を渡すと、そのセッションを対象にできます。指定しない場合、ツールはデフォルトのセッションに対して動作します。
-   対象を指定した呼び出し、または複数のセッションが稼働中の状態での呼び出しの結果は、`[session: <name> (<id8>)]`で始まります。名前のないセッションは`[session: <id8>]`と表示されます。
-   セッションのプラットフォームに該当しないツールは、そのセッションに対してエラーを返します。
-   名前はサーバープロセスの実行中のみ有効です。

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### デタッチとクローズ {#detach-vs-close}

| アクション   | `detach: false`（クローズ）      | `detach: true`（デタッチ）                         |
| ------------ | -------------------------------- | -------------------------------------------------- |
| ブラウザ     | ブラウザを完全に閉じる           | ブラウザを実行したまま、WebDriverを切断する        |
| モバイルアプリ | アプリを終了する               | アプリを現在の状態のまま実行し続ける               |
| ユースケース | 次のセッションのためのクリーンな状態 | 状態の保持、手動での検査                       |

## パフォーマンスに関する考慮事項 {#performance-considerations}

### ブラウザ自動化 {#browser-automation}

-   **ヘッドレスモード**は高速ですが、視覚要素はレンダリングされません
-   **ウィンドウサイズを小さくする**とスクリーンショットの取得時間が短縮されます
-   **要素検出**は単一のスクリプト実行で最適化されています
-   **スクリーンショットの最適化**により、効率的な処理のため画像は1MB未満に保たれます

### モバイル自動化 {#mobile-automation}

-   **XMLページソースの解析**は、わずか2回のHTTP呼び出ししか使用しません（従来の要素クエリでは600回以上）
-   **Accessibility IDセレクター**が最も高速で信頼性があります
-   **XPathセレクター**は最も低速です。最後の手段としてのみ使用してください
-   **ページネーション**（`limit`と`offset`）により、多数の要素を持つ画面でのトークン使用量を削減できます

### トークン使用量のヒント {#token-usage-tips}

| 設定                       | 効果                                                  |
| -------------------------- | ----------------------------------------------------- |
| `inViewportOnly: true`     | 画面外の要素を除外し、レスポンスサイズを削減します    |
| `includeContainers: false` | レイアウト要素（ViewGroupなど）を除外します           |
| `includeBounds: false`     | x/y/width/heightのデータを省略します                  |
| `limit`とページネーション  | すべてを一度に処理する代わりに、要素をバッチで処理します |

## Appiumサーバーのセットアップ {#appium-server-setup}

モバイル自動化を使用する前に、Appiumが正しく設定されていることを確認してください。

### 基本セットアップ {#basic-setup}

```sh
# Appiumをグローバルにインストール
npm install -g appium

# ドライバーをインストール
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# サーバーを起動
appium
```

### カスタムサーバー設定 {#custom-server-configuration}

```sh
# カスタムホストとポートで起動
appium --address 0.0.0.0 --port 4724

# ログ出力ありで起動
appium --log-level debug

# 特定のベースパスで起動
appium --base-path /wd/hub
```

### インストールの確認 {#verify-installation}

```sh
# インストール済みのドライバーを確認
appium driver list --installed

# Appiumのバージョンを確認
appium --version

# 接続をテスト
curl http://localhost:4723/status
```

## 設定のトラブルシューティング {#troubleshooting-configuration}

### MCPサーバーが起動しない {#mcp-server-not-starting}

1. npm/npxがインストールされていることを確認します：`npm --version`
2. 手動で実行してみます：`npx @wdio/mcp`
3. ハーネスのログでエラーを確認します

### Appium接続の問題 {#appium-connection-issues}

1. Appiumが実行中であることを確認します：`curl http://localhost:4723/status`
2. `start_session`の`appiumConfig`がAppiumサーバーの設定と一致していることを確認します
3. ファイアウォールがAppiumポートでの接続を許可していることを確認します

### セッションが開始しない {#session-wont-start}

1. **ブラウザ：** 対象のブラウザがインストールされていることを確認します
2. **iOS：** Xcodeとシミュレーターが利用可能であることを確認します
3. **Android：** `ANDROID_HOME`を確認し、エミュレーターが実行中であることを確認します
4. 詳細なエラーメッセージについてはAppiumサーバーのログを確認します

### セッションのタイムアウト {#session-timeouts}

デバッグ中にセッションがタイムアウトする場合：
1. セッション開始時に`newCommandTimeout`を増やします
2. `noReset: true`を使用してセッション間で状態を保持します
3. クローズ時に`detach: true`を使用してアプリを実行したままにします