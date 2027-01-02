---
id: cloud-providers
title: クラウドプロバイダー
description: "WebdriverIO MCP のブラウザおよびモバイルセッションをクラウドデバイスファームで実行する方法について、認証情報、アプリのアップロード、トンネル、レポートを含めて説明します。"
---

WebdriverIO MCP サーバーは、クラウドデバイスファーム上でブラウザおよびモバイルの自動化セッションを実行する機能をネイティブでサポートしています。ローカルのドライバー、エミュレーター、シミュレーターは不要です。以下の 5 つのクラウドプロバイダーがサポートされています：

- **BrowserStack** — [Automate](https://www.browserstack.com/automate)（ブラウザ）および [App Automate](https://www.browserstack.com/app-automate)（モバイルアプリ）
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) の実機クラウドおよび仮想ブラウザ
- **TestMu AI（旧 LambdaTest）** — [TestMu AI](https://www.testmuai.com) の実機およびブラウザクラウド
- **TestingBot** — [TestingBot](https://testingbot.com) の実機クラウドおよびブラウザグリッド
- **Digital.ai Testing** — 独自の Digital.ai クラウドホスト上でのブラウザおよびモバイルセッション

5 つのプロバイダーはすべて同じワークフローを共有しています：認証情報を設定し、必要に応じてモバイルアプリをアップロードし、プロバイダー名を指定して `start_session` を呼び出します。トンネルのサポートやレポートのラベルなどの違いは、「プロバイダー固有の注意事項」に記載しています。その他の W3C WebDriver エンドポイントについては、[外部プロバイダー](#external-provider)を参照してください。

## 前提条件 {#prerequisites}

MCP サーバーを起動する前に、認証情報を環境変数として設定してください：

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| プロバイダー | ユーザー名の変数             | アクセスキーの変数        | 確認場所                                                           |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [アカウント設定](https://www.browserstack.com/accounts/settings)   |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [ユーザー設定](https://app.saucelabs.com/user-settings)            |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [アカウント設定](https://accounts.lambdatest.com/detail/profile)   |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [アカウント設定](https://testingbot.com/membership)                |
| Digital.ai   | `DIGITALAI_CLOUD_URL`（ホスト） | `DIGITALAI_ACCESS_KEY`    | ご利用の Digital.ai Testing アカウント                             |

## ブラウザ自動化 {#browser-automation}

`start_session` で `provider` を設定することで、任意のクラウドプロバイダー上でブラウザセッションを実行できます：

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

すべてのプロバイダーで `browser` として `"chrome"`、`"firefox"`、`"edge"`、`"safari"` がサポートされています。`os` / `osVersion` を省略した場合、プロバイダーは適切なデフォルト値（ブラウザセッションでは通常、最新の Linux）を使用します。

### オペレーティングシステムの値 {#operating-system-values}

`os` と `osVersion` はそのままプロバイダーに渡されるため、各プロバイダーの API やドキュメントで使用されている名前を使用してください。値はプロバイダー固有のものであり、プロバイダー間で正規化されていません：

| プロバイダー | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | ご利用の Digital.ai クラウドに表示される名前を使用 | `os: "Windows"`, `osVersion: "11"` |

BrowserStack は `os` と `osVersion` を別々の capability として送信します。Sauce Labs、TestMu、TestingBot、Digital.ai はこれらをスペースで結合して 1 つのプラットフォーム名にするため、`macOS` と `15` は `macOS 15` になります。空の `osVersion` は除外されます。

### Sauce Labs のリージョン {#sauce-labs-regions}

Sauce Labs は複数のデータセンターリージョンをサポートしています。`start_session` で `region` パラメータを設定してください：

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

サポートされる値：`"us-west-1"`、`"eu-central-1"`（デフォルト）、`"apac-southeast-1"`。

## モバイルアプリの自動化 {#mobile-app-automation}

モバイルのワークフローは 3 つのステップで構成され、すべてのプロバイダーで共通です：

### ステップ 1：アプリをアップロードする {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

それぞれ、`start_session` で使用するアプリ参照を返します：
- BrowserStack：`bs://abc123...`
- Sauce Labs：`storage:filename=MyApp.ipa`
- TestMu：`lt://abc123...`
- TestingBot：アップロードで返される `tb://…` 形式の `app_url` をそのまま使用
- Digital.ai：`cloud:<name>`

必要に応じて `customId` を設定すると、アップロード間で安定した参照を使用できます：

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Sauce Labs の場合は、ストレージのリージョンに合わせて `region` を追加してください（デフォルトは `"eu-central-1"`）。

### ステップ 2：利用可能なアプリを一覧表示する {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

すべてのプロバイダーで使用できるオプションパラメータ：
- `sortBy`：`"app_name"` または `"uploaded_at"`（デフォルト）
- `limit`：最大結果数（デフォルトは 20）

BrowserStack では、組織全体のアップロードを一覧表示する `organizationWide: true` もサポートしています。Sauce Labs では `region` を指定できます。

### ステップ 3：セッションを開始する {#step-3-start-the-session}

`upload_app` から取得したアプリ参照、または `customId` を使用します：

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## ローカルトンネル {#local-tunnel}

BrowserStack、Sauce Labs、TestMu、TestingBot はローカルトンネルをサポートしており、クラウドセッションからローカルマシン上のサーバー（localhost、ステージング環境、社内サービス）にアクセスできます。Digital.ai はトンネルをサポートしておらず、`provider: "digitalai"` または `provider: "external"` では `tunnel` は効果がありません。

MCP サーバーは、プロバイダー間で同じように動作する**統一された `tunnel` パラメータ**を使用します：

### 自動管理トンネル（推奨） {#auto-managed-tunnel-recommended}

MCP サーバーがトンネルを自動的に起動・停止します：

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

`tunnel: true` で最初のセッションを開始する前に、MCP サーバーがトンネルバイナリのダウンロードと起動を処理します。セットアップを手動で確認したい場合は、プロバイダーの local-binary リソースを参照してください：

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

セッションを閉じると、トンネルは自動的に停止します。

### 外部トンネル {#external-tunnel}

別のプロセスですでにトンネルを実行している場合：

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` は、トンネルがすでに実行中であることを MCP サーバーに伝えます。適切な capability フラグは設定されますが、プロセスの起動や停止は行いません。実行中のトンネルに合わせて `tunnelName` を設定してください。

### 手動でのトンネルのセットアップ {#manual-tunnel-setup}

トンネルを手動で実行したい場合は、ご利用のプロバイダーとプラットフォームに対応する MCP リソースからセットアップ手順を参照してください。例：

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

各リソースは、ダウンロード URL、プラットフォーム固有のコマンド、およびデーモンの手順を返します。

## レポート {#reporting}

プロバイダーのダッシュボード用に、セッションにプロジェクト、ビルド、セッションのラベルを付けることができます。これは BrowserStack、Sauce Labs、TestMu、TestingBot で同じように動作します。Digital.ai ではセッションラベル（未設定の場合はプロジェクトラベル）がテスト名として使用され、`build` は送信されません。

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

セッションは、指定したプロジェクトとビルドの下でプロバイダーのダッシュボードに表示されます：
- BrowserStack：[Automate ダッシュボード](https://automate.browserstack.com)
- Sauce Labs：[テスト結果](https://app.saucelabs.com/dashboard/builds)
- TestMu：[Automation ダッシュボード](https://automation.lambdatest.com)
- TestingBot：[テスト結果](https://testingbot.com/members)

## プロバイダー固有の注意事項 {#provider-specific-notes}

### BrowserStack {#browserstack}

- ブラウザセッション：`os` には `"Windows"` または `"OS X"` を指定できます。Windows のバージョン：`"10"`、`"11"`。macOS のバージョン：`"Ventura"`、`"Sonoma"`、`"Sequoia"`。
- アプリ管理 API：`list_apps` で `organizationWide: true` を指定すると、チーム全体のアップロードが一覧表示されます。

### Sauce Labs {#sauce-labs}

- **リージョンが重要です。** デフォルトのリージョンは `eu-central-1` です。アカウントが別のリージョンにある場合は、`start_session`、`list_apps`、`upload_app` で `region` をそれに合わせて設定してください。
- モバイルセッションは `automationName`（`"XCUITest"` または `"UiAutomator2"`）をサポートしています。デフォルト値はプラットフォームごとに適切に設定されます。
- `SAUCE_REGION` は、`wdio://saucelabs/local-binary` が返す起動コマンド内のリージョンのみを変更します（デフォルトは `eu-central-1`）。`start_session` のリージョンは設定されないため、その場合は `region` を渡してください。
- Sauce Connect トンネルは `saucelabs` npm パッケージによって自動管理されます。`tunnel: true` のために外部バイナリは不要です。

### TestMu {#testmu}

- `start_session`、`list_apps`、`upload_app` でのプロバイダー名は `"testmu"` です。
- ブラウザセッションは `hub.lambdatest.com` に、モバイルセッションは `mobile-hub.lambdatest.com` に接続します。これは自動的に処理されます。
- トンネルは `@lambdatest/node-tunnel` npm パッケージによって自動管理されます。
- モバイルアプリの管理では、Android と iOS のアプリを別々の API 呼び出しで取得し、その結果をマージします。

### TestingBot {#testingbot}

- `start_session`、`list_apps`、`upload_app` でのプロバイダー名は `"testingbot"` です。
- ブラウザセッションとモバイルセッションはどちらも、ポート 443 で `hub.testingbot.com` に接続します（自動的に処理されます）。
- 認証情報には `TESTINGBOT_KEY` と `TESTINGBOT_SECRET` を使用します（他のプロバイダーのようなユーザー名/アクセスキーのペアではありません）。
- トンネルは `testingbot-tunnel-launcher` npm パッケージによって自動管理されます（Java 11 以上が必要）。
- リージョンパラメータはありません。TestingBot のハブはグローバルです。
- モバイルブラウザ/エミュレーターモードがサポートされています：`app` の代わりに、`platform: "android"` または `"ios"` と `browser` 名（例：`"chrome"`）を設定してください。

### Digital.ai {#digitalai}

- **ホスト。** `DIGITALAI_CLOUD_URL` はご利用のクラウドホストです。スキーム、末尾の `/wd/hub`、末尾のスラッシュは取り除かれるため、`https://cloud.example.com` と `cloud.example.com` のどちらでも動作します。セッションはポート 443 で `https://<host>/wd/hub` に接続します。
- **認証情報。** セッションでは `DIGITALAI_ACCESS_KEY` をアクセスキーの capability として送信します。`list_apps` と `upload_app` では Bearer トークンとして送信します。
- **ブラウザセッション。** capability はフラットな構造です：`digitalai:accessKey`、`browserName`、`digitalai:osName`。`edge` は `MicrosoftEdge` として送信されます。`digitalai:osName` は `os` と `osVersion` を結合したもので、`os: "Windows"` と `osVersion: "11"` は `Windows 11` になります。`digitalai:testName` は `reporting.session` から取得され、なければ `reporting.project` が使用されます。
- **モバイルセッション。** Digital.ai の capability は `digitalai:options`（`accessKey`、`testName`、`deviceQuery`）の下にネストされます。プロバイダーは `platformName`、`appium:automationName`（`automationName` を渡さない限り、iOS では `XCUITest`、Android では `UiAutomator2`）、および `appium:newCommandTimeout`（デフォルトは 300）を設定します。Appium のバージョンは `start_session` ではなく、Digital.ai プロジェクト側で設定されます。
- **デバイス。** デバイスを指定するには `deviceQuery` を渡します。指定しない場合、プロバイダーは `platformVersion` と `deviceName` からクエリを作成します（例：`@os='android' and @version='14' and @name='Pixel 7'`）。どちらも指定しない場合、クエリは送信されません。デフォルトでは実機がマッチします。`deviceQuery: "@emulator='true'"` を指定するとエミュレーターが選択されます。
- **アプリ。** `upload_app` または `list_apps` から取得した `app: "cloud:<name>"` を渡します。モバイルプラットフォームで `browser` を設定した場合、セッションはモバイルブラウザモードで実行され、アプリは不要です。
- **アプリと一覧表示。** `list_apps` と `upload_app` は `provider: "digitalai"` をサポートしています。`organizationWide` と `region` は適用されません。
- **トンネルなし。** Digital.ai では `tunnel` は効果がありません。
- **レポート。** セッションを閉じる際、プロバイダーはクラウド上でテストを Passed または Failed としてマークします。Digital.ai がレポート URL を返した場合、`start_session` はそれを `Report: <url>` として表示します。
- **クローズ。** セッションが自動的にデタッチされることはありません。`close_session` でセッションを終了します。

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## 外部プロバイダー {#external-provider}

`provider: "external"` は、Selenium Grid やスタンドアロンドライバーなど、任意の W3C WebDriver エンドポイント上でブラウザセッションを実行します。サーバーはエンドポイントに接続し、指定した `capabilities` を送信します。起動、停止、トンネリングは一切行いません。

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **エンドポイント。** デフォルトは `http://127.0.0.1:4445/` です。`webdriverConfig` の各フィールドは、それぞれのデフォルト値にフォールバックします：`protocol` は `http`、`hostname` は `127.0.0.1`、`port` は `4445`、`path` は `/`。
- **ブラウザ。** `browser` のデフォルトは `chrome` で、`browserName` として送信されます。
- **Capabilities。** `capabilities` はデフォルト値の上にマージされるため、指定した値が優先されます。
- **プラットフォーム。** ブラウザのみ対応しています。モバイルおよび Electron のリクエストはエラーを返します。
- **クローズ。** `close_session` はデフォルトでデタッチするため、リモートセッションは実行され続けます。終了させるには `detach: false` を渡してください。