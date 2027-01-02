---
id: tools
title: ツール
description: "WebdriverIO MCP サーバーが提供するツールのリファレンスです。セッション、ナビゲーション、ページスナップショット、要素操作、Electron、モック、スクリーンショット、ジェスチャー、アプリのライフサイクルを扱います。"
---

WebdriverIO MCP サーバーは、機能別に整理された 42 個のツールを提供します。クライアントに表示されるツールは、アクティブなセッションと有効化したグループによって変わります。特定のツールが一覧に表示される前提で進める前に、[ツールの表示](#tool-visibility)を確認してください。各セクションには、そのツールに適用されるプラットフォームやグループの制限を記載しています。

`start_session`、`attach_session`、`launch_chrome`、`list_apps`、`upload_app`、`query_docs`、`enable_tools` 以外のすべてのツールは、オプションの `session` 引数も受け取ります。この引数では、起動時に指定した `name` またはセッション ID でライブセッションを指定します。省略するとデフォルトセッションが使われます。`session` を渡した場合や、複数のセッションがライブの場合は、結果の先頭に `[session: admin (1a2b3c4d)]` のような行が付きます。これにより、どのセッションが応答したかを確認できます。セッションを使わないツールは `session` を受け取りません。これらのツールはセッションを作成するか、セッションを使用しないためです。

## ツールの表示 {#tool-visibility}

すべてのツール定義はモデルへのリクエストごとに送信されます。そのため、サーバーはまだ適用できないツールを非表示にします。一覧に表示されるツールは、次の 3 つの要素で決まります。

**プラットフォーム。** 一部のツールは特定のプラットフォームでのみ動作します。これらのツールは、対応するプラットフォームのセッションがアクティブな間だけ一覧に表示されます。アクティブなセッションがない場合は、ブラウザ向けのツールセットが適用されます。プラットフォームで制限されるツールは次のとおりです。

| プラットフォーム | ツール                                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

その他のツールは、すべてのプラットフォームで一覧に表示されます。`get_elements` はブラウザセッションでは表示されません。ブラウザセッションでは、代わりに `wdio://session/current/elements` リソースを読み取ってください。アクティブなセッションに適用されないツールを呼び出すと、ツールは実行されずにエラーが返されます。

**グループ。** エージェントがあまり必要としないツールは、`enable_tools` でグループを有効にするまで非表示になります。グループ内のツールも、一覧に表示されるには現在のプラットフォームに対応している必要があります。

| グループ      | ツール                                                    | 対象                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | ネットワークリクエストまたは Electron API のモック                                                  |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Cookie の読み取り、設定、削除                                                            |
| `device`     | `emulate_device`, `set_geolocation`                      | スマートフォンやタブレットのエミュレート、位置情報の偽装                                          |
| `extensions` | `open_web_extension`                                     | ブラウザ拡張機能のインストールと表示                                                    |
| `attach`     | `launch_chrome`, `attach_session`                        | リモートデバッグを有効にした Chrome の起動、実行中の WebDriver または Appium セッションへのアタッチ    |
| `elements`   | `get_elements`                                           | 境界情報付きの生の要素リスト                                                            |
| `cloud-apps` | `list_apps`, `upload_app`                                | BrowserStack、Sauce Labs、TestMu、TestingBot、Digital.ai 上のモバイルアプリのアップロードと一覧表示 |

**すべてを最初から表示する。** 一部のクライアントは、ツールリストの変更通知を無視します。そのようなクライアントでは、サーバーの環境で `WDIO_MCP_TOOLS=all` を設定してください。この設定では、すべてのツールが最初から一覧に表示されます。上記のプラットフォームとグループのルールによってツールが非表示になることもありません。このモードでは `enable_tools` 自体が登録されないため、サーバーが提供するツールは 42 個ではなく 41 個になります。ただし、アクティブなセッションに適用されないツールを呼び出した場合は、引き続きエラーが返されます。

### `enable_tools` {#enable_tools}

1 つ以上のグループのツールを一覧に追加します。有効にしたグループは、サーバープロセスが終了するまで有効なままです。ツールリストの変更に対応しているクライアントでは、ツールがすぐに表示されます。読み取り専用で、セッションを使用しません。

| パラメーター | 型                                                                                              | 必須 | 説明                                            |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` の配列 | ✓        | 有効にするグループ。少なくとも 1 つ指定します。                   |

結果には、追加されたツールの名前が表示されます。要求したグループのツールが現在のセッションに 1 つも適用されない場合は、その旨が代わりに表示されます。たとえば、ブラウザセッションで `elements` を有効にした場合がこれに該当します。

```js
// ブラウザセッション向けに、モックと Cookie を有効にする
enable_tools({ groups: ["mocks", "cookies"] })
```

## セッション管理 {#session-management}

### `start_session` {#start_session}

ブラウザ、Electron アプリ、またはモバイルアプリのセッションを開始します。デフォルトでは、先にアクティブなセッションを閉じます。`onExisting: "keep"` を指定すると、新しいセッションは既存のライブセッションと並行して実行されます。その場合は、`session` 引数に `name` を指定して新しいセッションを対象にします。ブラウザはデフォルトで 1280×800 のヘッドレスモードで実行されます。すぐにページを開くには `navigationUrl` を指定してください。

| パラメーター              | 型                                                                                                   | 必須     | デフォルト          | 説明                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | このセッションの名前。ライブセッション間で一意である必要があります。他のツールから `session: <name>` で対象にします                                                         |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` はアクティブなセッションを置き換えます。`keep` は新しいセッションを既存のセッションと並行して実行し、デフォルトセッションにはしません                                |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | セッションのプラットフォーム                                                                                                                                             |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | セッションプロバイダー。クラウドプロバイダーは認証情報を環境変数から読み取ります。`external` は `webdriverConfig` で設定した W3C WebDriver エンドポイントに接続します           |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | ブラウザのみ | —                | 起動するブラウザ                                                                                                                                            |
| `browserVersion`       | string                                                                                                 | —            | —                | クラウドプロバイダーではブラウザのバージョン、`electron` セッションでは Electron のバージョン                                                                                                                       |
| `os`                   | string                                                                                                 | —            | —                | オペレーティングシステム(クラウドプロバイダーのみ)。プロバイダー固有の値を使います。[クラウドプロバイダー](./cloud-providers#operating-system-values)を参照してください                                   |
| `osVersion`            | string                                                                                                 | —            | —                | OS のバージョン(クラウドプロバイダーのみ)。プロバイダー固有の値を使います。[クラウドプロバイダー](./cloud-providers#operating-system-values)を参照してください                                         |
| `headless`             | boolean                                                                                                | —            | `true`           | ブラウザをヘッドレスで実行するかどうか                                                                                                                                       |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | ブラウザウィンドウの幅(400–3840)                                                                                                                              |
| `windowHeight`         | number                                                                                                 | —            | `800`            | ブラウザウィンドウの高さ(400–2160)                                                                                                                             |
| `navigationUrl`        | string                                                                                                 | —            | —                | 起動後に開く URL                                                                                                                                   |
| `electronRootDir`      | string                                                                                                 | 条件付き  | —                | Electron アプリのプロジェクトルート。Electron Builder または Forge の設定を探すために使われます。Electron セッションでは、これか `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` のいずれかが必要です                                                                       |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | コロンを除いた URI スキーム(例: `"myapp"`)。`trigger_electron_deeplink` を実行するにはこの設定が必要です。小文字で保存されます                                   |
| `deviceName`           | string                                                                                                 | モバイルのみ  | —                | デバイス、エミュレーター、またはシミュレーターの名前                                                                                                                           |
| `deviceQuery`          | string                                                                                                 | —            | —                | Digital.ai のモバイルデバイスクエリ                                                                                                                               |
| `platformVersion`      | string                                                                                                 | —            | —                | モバイル OS のバージョン(例: `"17.0"`、`"14"`)                                                                                                                    |
| `appPath`              | string                                                                                                 | —            | —                | インストールするローカルの `.app`、`.apk`、または `.ipa`                                                                                                                    |
| `app`                  | string                                                                                                 | —            | —                | `upload_app` で取得したクラウドアプリの URL: `bs://…`(BrowserStack)、`storage:filename=…`(Sauce Labs)、`lt://…`(TestMu)、`tb://…`(TestingBot)、または `cloud:<name>`(Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | 自動化ドライバー(モバイルのみ)                                                                                                                              |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | アプリの権限を自動的に付与するかどうか(モバイルのみ)                                                                                                                     |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | アラートを自動的に承認するかどうか(モバイルのみ)                                                                                                                             |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | アラートを自動的に閉じるかどうか(モバイルのみ)                                                                                                                            |
| `appWaitActivity`      | string                                                                                                 | —            | —                | 起動時に待機する Android アクティビティ                                                                                                                       |
| `udid`                 | string                                                                                                 | —            | —                | iOS 実機の UDID                                                                                                                                         |
| `noReset`              | boolean                                                                                                | —            | —                | セッション間でアプリのデータを保持するかどうか                                                                                                                           |
| `fullReset`            | boolean                                                                                                | —            | —                | セッションの前後でアプリをアンインストールするかどうか                                                                                                                   |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Appium コマンドのタイムアウト(秒)                                                                                                                             |
| `attach`               | boolean                                                                                                | —            | `false`          | `attachConfig` を使って、CDP 経由で実行中の Chrome にアタッチします。先に `launch_chrome` を実行してください                                                                         |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | CDP 接続の設定。指定しなかったキーにはこれらのデフォルト値が使われます                                                                                    |
| `webdriverConfig`      | object                                                                                                 | `external` のみ | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | `provider: "external"` 用の W3C WebDriver エンドポイント。指定しなかったキーにはこれらのデフォルト値が使われます                       |
| `appiumConfig`         | object                                                                                                 | —            | —                | ローカルの Appium サーバー: `{ host, port, path, protocol }`                                                                                                        |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | クラウドプロバイダー用。`true` はトンネルを起動し、`"external"` はすでに実行中のトンネルを使用します                                                                       |
| `tunnelName`           | string                                                                                                 | —            | —                | トンネルの識別名                                                                                                                                       |
| `reporting`            | object                                                                                                 | —            | —                | クラウドプロバイダーのレポート用ラベル: `{ project, build, session }`                                                                                              |
| `trace`                | boolean                                                                                                | —            | `false`          | `close_session` 時に、Playwright 互換のトレース zip を `.trace/` に保存します                                                                                       |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | ローカルの Chromium のパフォーマンスログを取得します。`WDIO_MCP_NETWORK_LOGS` が設定されている場合は、その値がデフォルトになります                                                             |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Sauce Labs のデータセンターリージョン                                                                                                                                |
| `capabilities`         | object                                                                                                 | —            | —                | マージする追加の生の capabilities(例: `"wdio:electronServiceOptions"`)                                                                                   |

```js
// ローカルの Chrome ブラウザ
start_session({ platform: "browser", browser: "chrome" })

// アクティブなセッションと並行して実行する、名前付きのブラウザセッション
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// WebDriver BiDi を有効にしたブラウザセッション(モック、emulate_device、open_web_extension に必要)
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// trigger_electron_deeplink 用のディープリンクスキームを指定した Electron アプリ
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// iOS シミュレーター
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack の Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs の iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// TestMu のブラウザ
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// TestingBot のブラウザ
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai の Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// トンネルを使うクラウドプロバイダー
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// 既存の Chrome にアタッチ(launch_chrome の実行後。attach グループを有効にする必要があります)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

新しいセッションを作成せずに、ID を指定して既存のリモート WebDriver または Appium セッションにアタッチします。`onExisting: "keep"` を指定しない限り、アクティブなセッションは閉じられます。`sessionId` を指定せずに `name` だけを指定した場合は、その名前ですでにライブになっているセッションを検索します。名前のスコープは、このサーバープロセス内に限られます。デフォルトでは、外部で管理されているセッションは、閉じる際に終了されずにデタッチされます。セッションを使用せず、`enable_tools({ groups: ["attach"] })` を実行するまで非表示です。Electron セッションにはアタッチできません。

| パラメーター       | 型                                                                                           | 必須 | デフォルト   | 説明                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | 既存のリモート WebDriver または Appium セッションの ID。`name` でライブセッションを検索するだけの場合を除き、必須です                                   |
| `name`          | string                                                                                         | —        | —         | セッションを登録する名前。`sessionId` を省略した場合は、検索するライブセッションの名前                                    |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` はアクティブなセッションを置き換えます。`keep` はアタッチしたセッションを既存のセッションと並行して実行します                                           |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | 既存のセッションをホストしているプロバイダー。カスタムの W3C WebDriver エンドポイントには `"external"` を使用します                                                 |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | `sessionId` 指定時 | —    | 既存のセッションのプラットフォーム                                                                                                             |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | ローカルでのコマンド登録に使うブラウザ(ブラウザプラットフォームのみ)                                                                              |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | ローカルでのコマンド登録に使う Appium の自動化ドライバー(モバイルのみ)                                                                        |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | W3C WebDriver エンドポイント。`provider: "external"` と組み合わせて使用します                                                    |
| `appiumConfig`  | object                                                                                         | —        | —         | Appium サーバーへの接続設定(ローカルプロバイダーのみ): `{ host, port, path, protocol }`                                                            |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Sauce Labs のリージョン。`provider: "saucelabs"` と組み合わせて使用します                                                                                       |
| `trace`         | boolean                                                                                        | —        | `false`   | 以降のコマンドのトレースを記録し、`close_session` 時に `.trace/` に保存します                                                               |
| `capabilities`  | object                                                                                         | —        | —         | 適切なブラウザまたは Appium のコマンドセットをローカルに登録するために使う capabilities。リモートエンドポイントには送信されません                |

```js
// ローカルの Appium サーバーですでに実行中のセッションにアタッチする
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// 名前を指定して、すでにライブになっているセッションを検索する
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

現在のセッションを閉じるか、セッションからデタッチします。

| パラメーター | 型    | 必須 | デフォルト | 説明                                                    |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | セッションを終了せずに切断します(Appium ではアプリの状態が保持されます) |

`noReset: true` で開始したセッションは、デフォルトで自動的にデタッチされます。

---

### `launch_chrome` {#launch_chrome}

`start_session({ attach: true })` で接続できるように、リモートデバッグを有効にした Chrome インスタンスを準備します。セッションを使用せず、`enable_tools({ groups: ["attach"] })` を実行するまで非表示です。次の 2 つのモードがあります。

- `newInstance`(デフォルト): 別のプロファイルディレクトリを使い、既存の Chrome と並行して Chrome を開きます。現在のセッションには影響しません。
- `freshSession`: 空のプロファイル(Cookie なし、ログイン情報なし)で Chrome を起動します。Cookie やログイン情報を引き継ぐには、`copyProfileFiles: true` を指定します。

| パラメーター          | 型                              | 必須 | デフォルト         | 説明                                                      |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | リモートデバッグのポート                                            |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | 起動モード                                                      |
| `copyProfileFiles` | boolean                           | —        | `false`         | Chrome の Default プロファイル(Cookie、ログイン情報)をデバッグセッションにコピーします |

このツールが成功したら、`start_session({ platform: "browser", browser: "chrome", attach: true })` を呼び出します。

## ナビゲーションとタブ {#navigation--tabs}

### `navigate` {#navigate}

現在のタブで URL を読み込み、ページの load イベントを待機します。ページの状態(DOM、JS ランタイム)はリセットされます。**ブラウザのみ。**

| パラメーター | 型   | 必須 | 説明        |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | 移動先の URL |

---

### `get_tabs` {#get_tabs}

すべてのブラウザタブを、ハンドル、タイトル、URL、アクティブかどうかとともに一覧表示します。`switch_tab` の前に使い、対象のハンドルを確認してください。**ブラウザのみ。**

パラメーターはありません。

---

### `switch_tab` {#switch_tab}

ウィンドウハンドルまたは 0 始まりのインデックスで、ブラウザタブにフォーカスを移します。以降のツール呼び出しは、すべて新しくアクティブになったタブに対して実行されます。**ブラウザのみ。**

| パラメーター | 型   | 必須 | 説明                |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | 切り替え先のウィンドウハンドル |
| `index`   | number | —        | 0 始まりのタブインデックス(≥ 0)    |

`handle` または `index` のいずれかを指定してください。ハンドルは `get_tabs` または `wdio://session/current/tabs` から取得できます。

---

### `switch_frame` {#switch_frame}

CSS/XPath セレクターで指定した iframe に WebDriver のフレームコンテキストを切り替えます。セレクターを省略すると、トップレベルに戻ります。切り替えは維持されます。元に戻すまで、以降の `click_element`、`set_value`、`get_elements` の呼び出しはすべて切り替え先のフレーム内で実行されます。iframe が現れるまで最大 5 秒待機します。**ブラウザのみ。**

| パラメーター  | 型   | 必須 | 説明                                                                            |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | iframe 要素の CSS/XPath セレクター。省略するとトップレベルのフレームに戻ります。 |

```js
// iframe に切り替える
switch_frame({ selector: "#my-iframe" })

// iframe 内の要素を操作する
click_element({ selector: "button.submit" })

// トップレベルに戻る
switch_frame()
```

## 要素の操作 {#element-interaction}

### `click_element` {#click_element}

要素をクリックします。Web ページでは、結果に変更内容(ref 付きの新しい要素、または新しいページ)が表示されます。アプリでは変更内容は表示されないため、スナップショットを取得して新しい画面を確認してください。複数のステップを続けて実行する場合は、1 回の `perform_actions` 呼び出しにまとめてください。

| パラメーター  | 型   | 必須 | デフォルト | 説明                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | `snapshot` で取得した ref(例: `e12`)、または CSS、XPath、`button=Exact text`、`a*=Partial text` セレクター  |

---

### `set_value` {#set_value}

input または textarea のテキストを置き換えます。Web ページでは、結果に変更内容が表示されます。アプリでは変更内容は表示されないため、スナップショットを取得して新しい画面を確認してください。複数のフィールドに入力する場合や、入力してからクリックする場合は、1 回の `perform_actions` 呼び出しを使用してください。

| パラメーター  | 型   | 必須 | デフォルト | 説明                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | `snapshot` で取得した ref(例: `e12`)、または CSS、XPath、`button=Exact text`、`a*=Partial text` セレクター  |
| `value`    | string | ✓        | —       | 要素に入力するテキスト                                                                         |

---

### `select_option` {#select_option}

`<select>` のオプションをテキストで選択します。結果には、ページの変更内容が表示されます。**ブラウザのみ。**

| パラメーター  | 型   | 必須 | 説明                                                       |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | `snapshot` で取得した ref(例: `e12`)、または `<select>` のセレクター |
| `value`    | string | ✓        | 選択するオプションのテキスト                                             |

---

### `press_key` {#press_key}

フォーカスされている要素で、`Enter`、`Tab`、`Escape`、`Control+a` などのキーまたはキーの組み合わせを押します。結果には、ページの変更内容が表示されます。**ブラウザのみ。**

| パラメーター | 型    | 必須 | デフォルト | 説明                                                  |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | キーまたはキーの組み合わせ                                           |
| `times`   | number  | —        | —       | キーを押す回数。スライダーを動かす場合などに使います(1–100)      |

---

### `perform_actions` {#perform_actions}

ページまたはアプリの画面で、フォームへの入力とその送信など、複数のアクションを 1 回の呼び出しで実行します。Web ページでは、各ステップの変更内容が返されます。一連の操作では、ステップごとにツールを呼び出すのではなく、すべてのステップを 1 回の呼び出しにまとめてください。

`actions` の各エントリでは、`action` に `click`、`fill`、`select`、`check`、`uncheck`、`press` のいずれかを指定します。`value` は、`fill` では入力するテキスト、`select` では選択するオプション、`press` では押すキーです。`times` は `press` にのみ適用されます。

実行は次のいずれかの時点で停止します。最初に失敗したとき、ステップによって新しいページが読み込まれたとき、またはページを変更した click、select、check、uncheck の後にキー押下が続く場合はそのキー押下の前です。その後は、新しい結果に含まれる ref を使って操作を続けてください。現在のセッションでサポートされていないステップがある場合は、どのステップも実行される前に拒否されます。

| パラメーター           | 型     | 必須 | デフォルト | 説明                                                                 |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | 順番に実行するステップ。少なくとも 1 つ必要です                                         |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | ref(例: `e12`)またはセレクター。`press` では使用しません                           |
| `actions[].value`   | string   | —        | —       | `fill` のテキスト、`select` のオプション、`press` のキー                      |
| `actions[].times`   | number   | —        | —       | `press` のみ: 繰り返し回数(1–100)                                          |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

指定したピクセル数だけページをスクロールします。**ブラウザのみ。** モバイルでは `swipe` を使用してください。

| パラメーター   | 型             | 必須 | デフォルト | 説明      |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | スクロール方向 |
| `pixels`    | number           | —        | `500`   | スクロールするピクセル数 |

## 要素の分析 {#element-analysis}

### `snapshot` {#snapshot}

ページまたはアプリの画面を、`button "Save" [ref=e3]` のような ref 付きのアクセシビリティツリーとして返します。これがページを読み取る主な方法です。スナップショットを取得し、`e12` などの ref を `click_element`、`set_value`、`select_option`、`perform_actions` に渡します。最新の結果に含まれる ref は、ページが変わるまで有効です。

デフォルトでは、スナップショットにはインタラクティブな要素のみが含まれ、プレーンテキストは除外されます。テキストも含めるには `full: true` を指定します。`find` を指定すると、そのテキストを含むページの部分だけが ref 付きで返されます。`viewport: true` を指定すると、スナップショットは画面に表示されている範囲に限定されます。`find` と `viewport` は併用できません。スナップショットの上限は 12,000 文字です。大きなページでは、`find` または `scope` で範囲を絞り込んでください。

| パラメーター  | 型    | 必須 | デフォルト | 説明                                                                    |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | 検索するテキスト。ページ内の一致した部分だけを ref 付きで返します       |
| `full`     | boolean | —        | `false` | インタラクティブな要素だけでなく、テキストも含めます                                    |
| `scope`    | string  | —        | —       | この ref またはセレクターの配下の部分だけを対象にします                                       |
| `viewport` | boolean | —        | `false` | 画面に表示されている範囲だけを対象にします(`find` とは併用できません)                              |

```js
// ページを読み取り、結果の ref を使って操作する
snapshot()
click_element({ selector: "e12" })

// ある語句に言及しているページの部分を探す
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

現在のページ上の操作可能な要素を、すぐに使えるセレクター付きで返します。周辺の状況を把握するには `wdio://session/current/elements` リソースを優先して使用し、フィルタリングやページネーションが必要な場合にこのツールを使用してください。

**プラットフォーム:** `ios`、`android`、`electron` セッションでのみ表示されます。ブラウザセッションでは表示されません。**グループ:** `elements`。先に `enable_tools({ groups: ["elements"] })` で有効にしてください。

| パラメーター           | 型    | 必須 | デフォルト | 説明                                 |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | ビューポート内に表示されている要素のみを返します       |
| `includeContainers` | boolean | —        | `false` | コンテナ要素(div、section)を含めます |
| `includeBounds`     | boolean | —        | `false` | バウンディングボックスの座標を含めます            |
| `limit`             | number  | —        | `0`     | 返す要素の最大数(0 = 無制限)      |
| `offset`            | number  | —        | `0`     | スキップする要素数(ページネーション)               |

---

### `get_accessibility_tree` {#get_accessibility_tree}

ロール、名前、セレクターを含むアクセシビリティツリーを返します。フィルタリングとページネーションに対応しています。**Electron セッションで表示されます:** [ツールの表示](#tool-visibility)のプラットフォーム制限により、`electron` セッションでのみ一覧に表示されます。このツールはどの Web コンテキストでも動作するため、`WDIO_MCP_TOOLS=all` を設定した場合はブラウザセッションでも実行できます。ネイティブの iOS と Android では拒否されます。

| パラメーター | 型     | 必須 | デフォルト | 説明                                                |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | 返すノードの最大数(0 = 無制限)                        |
| `offset`  | number   | —        | `0`     | スキップするノード数(ページネーション)                                 |
| `roles`   | string[] | —        | —       | ARIA ロールでフィルタリングします(例: `["button", "link", "heading"]`) |

## スクリーンショット {#screenshots}

### `get_screenshot` {#get_screenshot}

現在のページまたは画面のスクリーンショットを撮影します。モデルのコンテキスト制限内に収まるよう自動的にリサイズ・圧縮された(最大 1 MB、最大 2000px)、base64 エンコードの画像を返します。

パラメーターはありません。要素を探す場合は、スクリーンショットよりも `wdio://session/current/elements` を優先して使用してください。より高速で、使用するトークンも大幅に少なくなります。スクリーンショットは、見た目の確認やレイアウトのデバッグに使用してください。

## Cookie の管理 {#cookie-management}

Cookie ツールは、`enable_tools({ groups: ["cookies"] })` を実行するまで非表示です。

### `get_cookies` {#get_cookies}

現在のセッションのすべての Cookie、または名前で指定した 1 つの Cookie を返します。**ブラウザのみ。**

| パラメーター | 型   | 必須 | 説明                              |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | Cookie の名前。省略するとすべての Cookie を返します。 |

---

### `set_cookie` {#set_cookie}

ブラウザの Cookie を設定します。ブラウザはあらかじめ対象のドメインを開いている必要があります。Cookie はドメインをまたいで設定できません。ログインフローを経由せずに、セッショントークンや機能フラグを注入する場合に使用します。**ブラウザのみ。**

| パラメーター  | 型                          | 必須 | 説明                                |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | Cookie の名前                                |
| `value`    | string                        | ✓        | Cookie の値                               |
| `domain`   | string                        | —        | Cookie のドメイン(デフォルトは現在のドメイン) |
| `path`     | string                        | —        | Cookie のパス(デフォルトは `/`)              |
| `expiry`   | number                        | —        | Unix タイムスタンプ(秒)での有効期限         |
| `httpOnly` | boolean                       | —        | HttpOnly フラグ                              |
| `secure`   | boolean                       | —        | Secure フラグ                                |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | SameSite 属性                         |

---

### `delete_cookies` {#delete_cookies}

すべての Cookie、または名前で指定した特定の Cookie を削除します。**ブラウザのみ。**

| パラメーター | 型   | 必須 | 説明                                        |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | 削除する Cookie の名前。省略するとすべての Cookie を削除します。 |

## タッチジェスチャー(モバイル) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

一致した要素に対して `element.tap()` を呼び出すか、画面上の絶対座標をタップします。iOS で `click_element` が無視される場合に使用してください。タップは iOS が反応するネイティブのジェスチャーです。**モバイルのみ。**

| パラメーター  | 型   | 必須 | 説明                                  |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | 要素のセレクター                             |
| `x`        | number | —        | 画面をタップする X 座標(セレクターがない場合) |
| `y`        | number | —        | 画面をタップする Y 座標(セレクターがない場合) |

`selector` または `x`/`y` 座標のいずれかを指定してください。

---

### `swipe` {#swipe}

画面全体のスワイプジェスチャーを実行します。方向はコンテンツが移動する方向です(例: `"up"` はリストを上方向にスクロールします)。表示範囲を超えてスクロールする場合に使用します。特定の要素を移動するには、`drag_and_drop` を使用してください。**モバイルのみ。** ブラウザでは `scroll` を使用してください。

| パラメーター   | 型                                  | 必須 | デフォルト        | 説明                       |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | スワイプの方向                   |
| `duration`  | number                                | —        | `500`          | スワイプの所要時間(ms、100–5000)     |
| `percent`   | number                                | —        | `0.5` / `0.95` | スワイプする画面の割合(0–1) |

---

### `drag_and_drop` {#drag_and_drop}

要素を別の要素または座標までドラッグします。**モバイルのみ。**

| パラメーター        | 型   | 必須 | デフォルト | 説明                            |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | ドラッグする要素                 |
| `targetSelector` | string | —        | —       | ドロップ先の要素            |
| `x`              | number | —        | —       | ドロップ先の X オフセット(targetSelector がない場合) |
| `y`              | number | —        | —       | ドロップ先の Y オフセット(targetSelector がない場合) |
| `duration`       | number | —        | —       | ドラッグの所要時間(ms、100–5000)           |

## コンテキストの切り替え(モバイル) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

利用可能な自動化コンテキストと、現在アクティブなコンテキストを返します。`switch_context` の前に使い、`NATIVE_APP` や `WEBVIEW_*` のターゲットを確認してください。**モバイルのみ。**

パラメーターはありません。

---

### `switch_context` {#switch_context}

ハイブリッドモバイルアプリで、ネイティブと WebView の自動化コンテキストを切り替えます。埋め込み WebView 内で CSS/XPath セレクターを使う前に必要です。**モバイルのみ。**

| パラメーター | 型   | 必須 | 説明                                                    |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | コンテキスト名(例: `"NATIVE_APP"`、`"WEBVIEW_com.example.app"`) |

利用可能なコンテキスト名は、`get_contexts` または `wdio://session/current/contexts` から取得できます。

```js
// 1. 利用可能なコンテキストを確認する
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. CSS/XPath を使うために WebView に切り替える
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. CSS セレクターで WebView の要素を操作する
click_element({ selector: "#login-button" })

// 4. ネイティブ UI を操作するためにネイティブに戻る
switch_context({ context: "NATIVE_APP" })
```

## デバイスの制御(モバイル) {#device-control-mobile}

### `rotate_device` {#rotate_device}

デバイスを縦向きまたは横向きに回転し、OS の回転処理が完了するまで待機します。画面の向きに依存するレイアウトのテストに使用します。**モバイルのみ。**

| パラメーター     | 型                        | 必須 | 説明        |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | 目的の向き |

---

### `hide_keyboard` {#hide_keyboard}

ソフトウェアキーボードを閉じます。テキスト入力後、次に必要な要素がキーボードで隠れている場合に呼び出してください。すでに非表示の場合は何もしません。**モバイルのみ。**

パラメーターはありません。

---

### `set_geolocation` {#set_geolocation}

セッションのデバイスの GPS 座標を上書きします。Web では `navigator.geolocation` に、モバイルでは位置情報サービスに影響します。事前にアプリへ位置情報の権限を付与しておく必要があります。`enable_tools({ groups: ["device"] })` を実行するまで非表示です。

| パラメーター   | 型   | 必須 | 説明             |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | 緯度(−90〜90)    |
| `longitude` | number | ✓        | 経度(−180〜180) |
| `altitude`  | number | —        | 高度(メートル)      |

## アプリのライフサイクル(モバイル) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

モバイルアプリの現在のライフサイクル状態を返します。**モバイルのみ。**

| パラメーター  | 型   | 必須 | 説明                                                     |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | iOS のバンドル ID または Android のパッケージ名(例: `"com.example.app"`) |

`not installed`、`not running`、`background (suspended)`、`background`、`foreground` のいずれかを返します。

## ブラウザユーティリティ {#browser-utilities}

### `emulate_device` {#emulate_device}

現在のブラウザセッションで、モバイルまたはタブレットのデバイスをエミュレートします(ビューポート、DPR、ユーザーエージェント、タッチイベントを設定します)。BiDi を有効にしたセッションが必要です: `start_session({ capabilities: { webSocketUrl: true } })`。**ブラウザのみ。** `enable_tools({ groups: ["device"] })` を実行するまで非表示です。

| パラメーター | 型   | 必須 | 説明                                                                                                             |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | デバイスプリセット名(例: `"iPhone 15"`、`"Pixel 7"`)。省略するとプリセットの一覧を返します。`"reset"` を渡すとデスクトップのデフォルトに戻します。 |

---

### `execute_script` {#execute_script}

ブラウザで JavaScript を実行するか、Appium 経由でモバイルコマンドを実行します。

| パラメーター | 型   | 必須 | 説明                                                   |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | JS コード(ブラウザ)、または `"mobile: pressKey"` のような Appium コマンド |
| `args`    | any[]  | —        | スクリプトまたはコマンドに渡す引数                     |

**ブラウザ:** 値を取得するには `return` を使用します。

```javascript
// ページタイトルを取得する
execute_script({ script: "return document.title" })

// 要素をスクロールして表示する
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**モバイル(Appium):** `mobile: <command>` 構文を使用します。

```javascript
// Android の戻るキーを押す
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// アプリをアクティブにする(iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// ディープリンク(iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

WebDriver BiDi を通じて Web 拡張機能をインストールし、その拡張機能のページの 1 つを開きます。これにより、他のツールで拡張機能の UI を調査・操作できるようになります。**ブラウザのみ。** BiDi を有効にしたセッションが必要です: `start_session({ capabilities: { webSocketUrl: true } })`。`enable_tools({ groups: ["extensions"] })` を実行するまで非表示です。

ブラウザドライバーが MCP サーバーのファイルシステムを読み取れないクラウドセッションやリモートセッションでは、`base64` 形式を使用してください。

| パラメーター               | 型                                                  | 必須 | 説明                                                                                  |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | `{ type: "path", path }`(展開済みディレクトリ)、`{ type: "archivePath", path }`(パッケージ化されたアーカイブ)、`{ type: "base64", value }`(base64 エンコードされたアーカイブ)のいずれか。パスはリモートエンド側のものです |
| `path`                  | string                                                | ✓        | 拡張機能内のページ(例: `options.html`、`popup.html`)。先頭のスラッシュは無視されます |

```js
// 展開済みの拡張機能をインストールし、オプションページを開く
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Electron ツールは、`start_session({ platform: "electron" })` で開始した Electron セッションでのみ実行できます。このようなセッションがアクティブな間だけ一覧に表示されます。

### `execute_electron_script` {#execute_electron_script}

Electron API にアクセスできる Electron のメインプロセスで JavaScript を実行します。これは特権的なコード実行なので、信頼できるスクリプトでのみ使用してください。**Electron のみ。**

| パラメーター | 型   | 必須 | 説明                                                                                                  |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | JavaScript の本体。`electron` で Electron API に、`args` で渡された値にアクセスでき、`return` で結果を返します |
| `args`    | any[]  | —        | スクリプトから `args[0]`、`args[1]` などとして利用できる値                                        |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

実行中の Electron アプリを通じてディープリンクをトリガーします。セッションは `electronDeeplinkScheme` を指定して開始されている必要があり、URL のスキームがそれと一致している必要があります。Windows と Linux でディープリンクを使うには、パッケージ化されたバイナリが必要です。**Electron のみ。**

| パラメーター | 型   | 必須 | 説明                                                                        |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | ディープリンクの URI(例: `myapp://route/settings`)。セッションのスキームを持つ有効な URL である必要があります |

## モック {#mocking}

モックのスコープは、それを作成したセッションに限られます。3 つのモックツールは、`enable_tools({ groups: ["mocks"] })` を実行するまで非表示です。モックの対象はブラウザまたは Electron API で、`mockType` で選択します。`mockType` は WebDriver セッションではデフォルトで `browser` になり、Electron セッションでは必須です。Appium セッションはモックをサポートしていません。

| パラメーター    | 型                    | 必須                  | 説明                                                                       |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Electron セッション         | 作成または読み取るモックの種類。WebDriver セッションではデフォルトで `browser` になります |
| `apiName`    | string                  | `electron` モック          | Electron API のモジュール(例: `dialog`、`app`、`clipboard`)                       |
| `funcName`   | string                  | `electron` モック          | API の関数(例: `showOpenDialog`、`getName`)                               |
| `url`        | string                  | `browser` モック           | インターセプトする URL の glob(例: `**/api/todos`)                                      |
| `method`     | string                  | —                         | ブラウザモックのみ: リクエストメソッドのフィルター(例: `get`)                          |

### `mock` {#mock}

セッションスコープのモックを設定します。ブラウザモックは、`url` に一致するネットワークリクエストをインターセプトします。`capabilities: { webSocketUrl: true }` で開始した、BiDi を有効にしたセッションが必要です。Electron モックはメインプロセスの Electron API 関数を置き換え、Electron セッションが必要です。

観察だけを行うには、`behavior` を省略します。その場合、モックは一致するリクエストを変更せずに記録し、記録内容は `get_mock_calls` で読み取れます。既存のモックに対して `behavior` を指定せずに `mock` を再度呼び出しても、設定済みの動作は維持されます。観察のみの状態に戻すには、`manage_mock` を `action: "reset"` で使用してください。

| パラメーター    | 型                                                                                                              | 必須 | デフォルト                                              | 説明                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"`(Electron)、または `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"`(ブラウザ) | — | Electron: `mockReturnValue`。ブラウザ: なし(観察) | モックの動作。`Once` 系の動作は、次に一致する呼び出しにのみ適用されます          |
| `value`      | 任意の JSON                                                                                                          | —        | —                                                    | Electron: 返す値、resolve する値、または reject する値。ブラウザの `respond`: レスポンスボディ。必須です(空のボディには `""` を指定)。ブラウザの `redirect`: リダイレクト先の URL。必須です。`abort` と観察時は省略します |
| `statusCode` | number                                                                                                            | —        | —                                                    | ブラウザの `respond` 系の動作のみ: レスポンスのステータスコード                                                                                                 |
| `headers`    | 文字列のオブジェクト                                                                                                 | —        | —                                                    | ブラウザの `respond` 系の動作のみ: レスポンスヘッダーの上書き                                                                                            |

呼び出しを繰り返しても、呼び出し履歴は保持されます。キューに入った `Once` の値は、その後の `Once` の呼び出しでも残ります。ただし、その後に持続的な動作(`respond`、`abort`、`redirect`、`mockResolvedValue` など、`Once` ではない動作)を設定すると、キューは置き換えられます。

```js
// API へのすべてのリクエストを変更せずに観察する
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// API への GET リクエストに空のリストで応答する
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Electron セッションで、次の dialog.showOpenDialog の呼び出しをキャンセル扱いで resolve する
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

モックに記録されたすべての呼び出しの引数を読み取ります。対象の指定には `mock` と同じフィールドを使います。`{ "calls": [...], "callCount": n }` を JSON で返します。その対象のモックがまだ存在しない場合は失敗します。**読み取り専用。**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

既存のモックを管理します。対象の指定には `mock` と同じフィールドを使います。`action` によって、クリーンアップの範囲が決まります。

| `action`  | 効果                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | 呼び出し履歴を削除します。設定済みの動作はそのまま残ります                                          |
| `reset`   | 呼び出し履歴、設定済みの動作、キューに入った `Once` の値を削除します。モックは観察を続けます  |
| `restore` | 元の動作に戻し、モックを解放します。その後に `mock` を呼び出すと、モックが再作成されます              |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## クラウドプロバイダー {#cloud-providers}

### `list_apps` {#list_apps}

クラウドプロバイダー(BrowserStack App Automate、Sauce Labs App Storage、TestMu、TestingBot Storage、または Digital.ai Applications)にアップロードされたアプリを一覧表示します。プロバイダー固有の認証情報を環境変数から読み取ります。セッションを使用せず、`enable_tools({ groups: ["cloud-apps"] })` を実行するまで非表示です。

| パラメーター          | 型                                                                                       | 必須 | デフォルト          | 説明                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | クラウドプロバイダー                                                              |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | 並び順                                                                  |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (BrowserStack のみ)組織内の全ユーザーがアップロードしたアプリを一覧表示します      |
| `limit`            | number                                                                                     | —        | `20`             | 結果の最大数。`organizationWide` が `true` の場合に適用されます                      |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs のリージョン                                                           |

```js
// 各プロバイダーのアプリを一覧表示する
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

ローカルの `.apk` または `.ipa` をクラウドプロバイダー(BrowserStack、Sauce Labs、TestMu、TestingBot、または Digital.ai)にアップロードします。`start_session` で使用するアプリの URL を返します。セッションを使用せず、`enable_tools({ groups: ["cloud-apps"] })` を実行するまで非表示です。

| パラメーター  | 型                                                                                       | 必須 | デフォルト          | 説明                                      |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | クラウドプロバイダー                                   |
| `path`     | string                                                                                     | ✓        | —                | `.apk` または `.ipa` ファイルへの絶対パス       |
| `customId` | string                                                                                     | —        | —                | 後でアプリを参照するためのオプションのカスタム ID |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs のリージョン                                |

```js
// 各プロバイダーにアップロードする
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## ドキュメント {#documentation}

### `query_docs` {#query_docs}

WebdriverIO の公式ドキュメントを検索し、関連性の高い抜粋を返します。各抜粋には、ページタイトル、セクションの階層、`path`、スコアが含まれます。コーパスは初回使用時に取得され、ローカルにキャッシュされます。セッションを使用せず、読み取り専用で、すべてのプラットフォームで一覧に表示されます。結果は TOON 形式で返されます。

クエリには、文章ではなく特徴的なキーワードを 2〜3 個指定してください。`appium setup`、`devtools trace.zip`、`allure reporter` は、いずれも目的のページが最初に返されます。一方、完全な質問文を指定すると、ランキングの精度が下がります。また、単語が無関係なページに一致することもあります。たとえば `wire` は Wire Protocol に一致します。クエリで目的のページが見つからない場合は、正確なページタイトルで再試行してください。検索ではなく一覧から探す場合は、`wdio://docs/index` リソースでページタイトルとスラッグの一覧を読み取り、`wdio://docs/page/{slug}` で 1 ページ全体を読み取ってください。

参照したページについては、その `path` を引用してください。

| パラメーター  | 型    | 必須 | デフォルト | 説明                                                                        |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 特徴的なキーワード 2〜3 個: API 名、設定キー、ページタイトル、または機能名           |
| `limit`    | number  | —        | `5`     | 結果の件数(1–20)                                                           |
| `fullPage` | boolean | —        | `false` | 抜粋ではなく、一致したページ全体を返します                                  |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```