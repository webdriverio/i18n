---
id: mcp
title: MCP (Model Context Protocol)
description: "WebdriverIO MCP サーバーを通じて AI アシスタントにブラウザやモバイルアプリを自動化させる方法。インストール、Claude での使用方法、利用可能なツールについて説明します。"
---

## 何ができるのか？ {#what-can-it-do}

WebdriverIO MCP は、AI アシスタントが Web ブラウザやモバイルアプリケーションを自動化・操作できるようにする **Model Context Protocol (MCP) サーバー** です。

### なぜ WebdriverIO MCP なのか？ {#why-webdriverio-mcp}

-   **モバイルファースト**: ブラウザ専用の MCP サーバーとは異なり、WebdriverIO MCP は Appium を介して iOS および Android のネイティブアプリの自動化をサポートします
-   **クロスプラットフォームセレクター**: スマートな要素検出により、複数のロケーター戦略（accessibility ID、XPath、UiAutomator、iOS predicates）を自動的に生成します
-   **WebdriverIO エコシステム**: 豊富なサービスやレポーターのエコシステムを持つ、実績ある WebdriverIO フレームワーク上に構築されています

以下に対する統一されたインターフェースを提供します：

-   🖥️ **デスクトップブラウザ**（Chrome、Firefox、Edge、Safari、ヘッド付きまたはヘッドレス）
-   **Electron アプリ**（レンダラーの自動化、メインプロセスのスクリプト、ディープリンク）
-   📱 **ネイティブモバイルアプリ**（Appium を介した iOS シミュレーター / Android エミュレーター / 実機）
-   📳 **ハイブリッドモバイルアプリ**（Appium を介したネイティブ + WebView のコンテキスト切り替え）
-   ☁️ **クラウドデバイス**（BrowserStack、Sauce Labs、TestMu、TestingBot、Digital.ai の実機およびブラウザクラウド）

これらは [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp) パッケージを通じて提供されます。

これにより、AI アシスタントは以下のことが可能になります：

-   **ブラウザの起動と制御**：サイズ、ヘッドレスモード、初期ナビゲーション（オプション）を設定可能
-   **Web サイトのナビゲーション**と要素の操作（クリック、入力、スクロール）
-   **ページコンテンツの分析**：アクセシビリティツリーと可視要素の検出（ページネーション対応）
-   **スクリーンショットの取得**：自動的に最適化（リサイズ、最大 1MB に圧縮）
-   **Cookie の管理**によるセッション処理
-   **モバイルデバイスの制御**：ジェスチャー（タップ、スワイプ、ドラッグ＆ドロップ）を含む
-   ハイブリッドアプリにおけるネイティブと WebView 間の**コンテキスト切り替え**
-   **スクリプトの実行** - ブラウザでは JavaScript、デバイスでは Appium モバイルコマンド
-   回転、キーボード、位置情報などの**デバイス機能の操作**
-   その他多数。[ツール](./mcp/tools)および[設定](./mcp/configuration)オプションを参照してください

:::info

モバイルアプリに関する注意
モバイル自動化には、適切なドライバーがインストールされた Appium サーバーが実行されている必要があります。セットアップ手順については[前提条件](#prerequisites)を参照してください。

:::

## インストール {#installation}

`@wdio/mcp` を使用する最も簡単な方法は、ローカルにインストールせずに npx を使用することです：

```sh
npx @wdio/mcp
```

または、グローバルにインストールします：

```sh
npm install -g @wdio/mcp
```

## Claude での使用 {#usage-with-claude}

Claude で WebdriverIO MCP を使用するには、設定ファイルを変更します：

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

設定を追加した後、ハーネスを再起動してください。WebdriverIO MCP ツールがブラウザおよびモバイルの自動化タスクで利用可能になります。

### Claude Code での使用 {#usage-with-claude-code}

Claude Code は MCP サーバーを自動的に検出します。プロジェクトの `.claude/settings.json` または `.mcp.json` で設定できます。

または、以下を実行してグローバルに .claude.json に追加します：
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Claude Code 内で `/mcp` コマンドを実行して確認してください。

## クイックスタートの例 {#quick-start-examples}

### ブラウザの自動化 {#browser-automation}

Claude にブラウザタスクの自動化を依頼します：

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### モバイルアプリの自動化 {#mobile-app-automation}

Claude にモバイルアプリの自動化を依頼します：

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## 機能 {#capabilities}

### ブラウザの自動化 {#browser-automation-1}

| 機能 | 説明 |
|---------|-------------|
| **セッション管理** | Chrome、Firefox、Edge、Safari をカスタムサイズでヘッド付き/ヘッドレスモードで起動。CDP を介して既存の Chrome インスタンスにアタッチ |
| **ナビゲーション** | URL へのナビゲーション、複数タブの管理 |
| **要素の操作** | 要素のクリック、テキスト入力、さまざまなセレクターによる要素の検索 |
| **ページ分析** | 操作可能な要素の取得（ページネーション付き）、アクセシビリティツリー（ロールフィルタリング付き） |
| **スクリーンショット** | スクリーンショットのキャプチャ（最大 1MB に自動最適化） |
| **スクロール** | 設定可能なピクセル量で上下にスクロール |
| **Cookie 管理** | Cookie の取得、設定、削除 |
| **デバイスエミュレーション** | ブラウザでモバイル/タブレットのビューポートをエミュレート（BiDi が必要） |
| **スクリプト実行** | ブラウザコンテキストでカスタム JavaScript を実行 |

### Electron の自動化 {#electron-automation}

| 機能 | 説明 |
|---------|-------------|
| **セッション管理** | `platform: "electron"` で Electron アプリを起動。ディープリンクスキームとプロジェクトルートは起動時に設定 |
| **レンダラーの自動化** | アプリのレンダラー UI を自動化 |
| **メインプロセスのスクリプト** | メインプロセスで Electron API にアクセスできる JavaScript を実行 |
| **ディープリンク** | 実行中のアプリを通じてディープリンクをトリガー |
| **モック** | Electron API 関数をモック（`mocks` グループに対して `enable_tools` が必要） |

### モバイルアプリの自動化（iOS/Android） {#mobile-app-automation-iosandroid}

| 機能 | 説明 |
|---------|-------------|
| **セッション管理** | シミュレーター、エミュレーター、または実機でアプリを起動 |
| **タッチジェスチャー** | タップ（要素または座標）、スワイプ、ドラッグ＆ドロップ |
| **要素検出** | 複数のロケーター戦略とページネーションによるスマートな要素検出 |
| **アプリのライフサイクル** | アプリの状態を取得（フォアグラウンド、バックグラウンド、未実行、未インストール） |
| **コンテキスト切り替え** | ハイブリッドアプリでネイティブと WebView のコンテキストを切り替え |
| **デバイス制御** | デバイスの回転、キーボード制御、GPS の上書き |
| **権限** | 権限とアラートの自動処理 |
| **スクリプト実行** | Appium モバイルコマンド（pressKey、deepLink、shell など）を実行 |

### クラウドプロバイダー {#cloud-providers}

| 機能 | 説明 |
|---------|-------------|
| **ブラウザセッション** | BrowserStack、Sauce Labs、TestMu、TestingBot、または Digital.ai（Windows、macOS、Linux）でブラウザセッションを実行 |
| **モバイルセッション** | BrowserStack、Sauce Labs、TestMu、TestingBot、または Digital.ai の実機でアプリセッションを実行 |
| **アプリ管理** | `.apk`/`.ipa` ファイルをアップロード。5 つすべてのプロバイダーで以前にアップロードしたアプリを一覧表示 |
| **ローカルトンネル** | localhost にアクセスするためのプロバイダー固有のトンネルバイナリを自動管理 |
| **レポート** | プロジェクト/ビルド/セッションのラベルでセッションにタグ付け（すべてのプロバイダーで同様に動作） |

## 前提条件 {#prerequisites}

### ブラウザの自動化 {#browser-automation-2}

-   **Chrome、Firefox、Edge、または Safari** がインストールされている必要があります
-   WebdriverIO がドライバーの管理を自動的に行います

### モバイルの自動化 {#mobile-automation}

#### iOS {#ios}

1. Mac App Store から **Xcode をインストール**します
2. **Xcode Command Line Tools をインストール**します：
   ```sh
   xcode-select --install
   ```
3. **Appium をインストール**します：
   ```sh
   npm install -g appium
   ```
4. **XCUITest ドライバーをインストール**します：
   ```sh
   appium driver install xcuitest
   ```
5. **Appium サーバーを起動**します：
   ```sh
   appium
   ```
6. **シミュレーターの場合**：Xcode → Window → Devices and Simulators を開いて、シミュレーターを作成/管理します
7. **実機の場合**：デバイスの UDID（40 文字の一意識別子）が必要です

#### Android {#android}

1. **Android Studio をインストール**し、Android SDK をセットアップします
2. **環境変数を設定**します：
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Appium をインストール**します：
   ```sh
   npm install -g appium
   ```
4. **UiAutomator2 ドライバーをインストール**します：
   ```sh
   appium driver install uiautomator2
   ```
5. **Appium サーバーを起動**します：
   ```sh
   appium
   ```
6. Android Studio → Virtual Device Manager で**エミュレーターを作成**します
7. テストを実行する前に**エミュレーターを起動**します

## アーキテクチャ {#architecture}

### 仕組み {#how-it-works}

WebdriverIO MCP は、AI アシスタントとブラウザ/モバイル自動化の間のブリッジとして機能します：

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### セッション管理 {#session-management}

-   **名前付きマルチセッション**：`start_session` または `attach_session` でセッションに `name` を付けると、`onExisting: "keep"` で開始した場合に他のセッションと並行して実行されます。`keep` を指定しない場合、新しいセッションがアクティブなセッションを置き換えます
-   **ターゲット指定**：セッションを必要としないツール（`start_session`、`attach_session`、`launch_chrome`、`list_apps`、`upload_app`、`query_docs`、`enable_tools`）を除くすべてのツールは、セッション名または ID を指定する `session` 引数を受け取ります。指定しない場合、ツールはデフォルトのセッションを使用します。ターゲットが渡された場合、または複数のセッションが稼働している場合、結果には `[session: name (id8)]` というプレフィックスが付きます
-   **セッションの状態**はツール呼び出し間でグローバルに維持されます
-   **自動デタッチ**：状態が保持されたセッション（`noReset: true`）は、クローズ時に自動的にデタッチされます

### 要素検出 {#element-detection}

#### ブラウザ（Web） {#browser-web}

-   最適化されたブラウザスクリプトを使用して、可視かつ操作可能なすべての要素を検出します
-   CSS セレクター、ID、クラス、ARIA 情報を含む要素を返します
-   ビューポートによるフィルタリングとページネーションをサポートします

#### モバイル（ネイティブアプリ） {#mobile-native-apps}

-   効率的な XML ページソース解析を使用します（従来のクエリでは 600 回以上の HTTP 呼び出しが必要なところ、2 回で済みます）
-   Android と iOS それぞれに固有の要素分類
-   要素ごとに複数のロケーター戦略を生成します：
    -   Accessibility ID（クロスプラットフォーム、最も安定）
    -   Resource ID / Name 属性
    -   Text / Label のマッチング
    -   XPath（完全版および簡略版）
    -   UiAutomator（Android）/ Predicates（iOS）

## セレクター構文 {#selector-syntax}

MCP サーバーは複数のセレクター戦略をサポートしています。詳細なドキュメントは[セレクター](./mcp/selectors)を参照してください。

### Web（CSS/XPath） {#web-cssxpath}

```
# CSS セレクター
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# テキストセレクター（WebdriverIO 固有）
button=Exact Button Text
a*=Partial Link Text
```

### モバイル（クロスプラットフォーム） {#mobile-cross-platform}

```
# Accessibility ID（推奨 - iOS と Android の両方で動作）
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath（両プラットフォームで動作）
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## 利用可能なツール {#available-tools}

MCP サーバーは、ブラウザ、Electron、モバイルの自動化のための 42 個のツールを提供しています。`enable_tools` でグループを有効にするまで非表示になっているツールを含む完全なリファレンスについては、[ツール](./mcp/tools)を参照してください（[ツールの表示](./mcp/tools#tool-visibility)を参照）。

### 推奨ワークフロー {#recommended-workflow}

1. `snapshot` を取得してページを読み取ります。`e12` のような ref が、他のツールでセレクターとして受け付けられるものです。
2. `click_element`、`set_value`、または `select_option` でそれらの ref に対して操作を行います。
3. フォームへの入力とその送信のように連続する複数のステップでは、ステップごとに 1 回ずつ呼び出すのではなく、1 回の `perform_actions` 呼び出しを送信します。

最新の結果の ref は、ページが変更されるまで有効です。変更後は、新しいスナップショットを取得してください。

| ツール | プラットフォーム | 説明 |
|------|----------|-------------|
| `start_session` | all | ブラウザ、Electron、またはモバイルのセッションを開始（ローカルまたはクラウドプロバイダー） |
| `attach_session` | all | ID または名前で既存の WebDriver または Appium セッションにアタッチ（`attach` グループ） |
| `close_session` | all | セッションをクローズまたはデタッチ |
| `launch_chrome` | browser | CDP アタッチ用にリモートデバッグを有効にして Chrome を開く（`attach` グループ） |
| `navigate` | browser | 現在のタブで URL を読み込む |
| `get_tabs` | browser | 開いているすべてのタブを一覧表示 |
| `switch_tab` | browser | ハンドルまたはインデックスでタブにフォーカス |
| `switch_frame` | browser | セレクターで iframe に切り替え、またはトップレベルに戻る |
| `scroll` | browser | ページを上下にスクロール |
| `click_element` | all | 要素をクリック（ref またはセレクター） |
| `set_value` | all | 入力欄のテキストを置き換え（ref またはセレクター） |
| `select_option` | browser | テキストで `<select>` のオプションを選択 |
| `press_key` | browser | フォーカスされた要素でキーまたはキーの組み合わせを押す |
| `perform_actions` | all | click、fill、select、check、uncheck、press の複数のステップを 1 回の呼び出しで実行 |
| `snapshot` | all | ページまたはアプリ画面の ref 付きアクセシビリティツリー |
| `get_elements` | ios, android, electron | 操作可能な要素を取得（フィルタリング + ページネーション）（`elements` グループ） |
| `get_accessibility_tree` | electron | アクセシビリティツリーを取得（ロールフィルタリング付き） |
| `get_screenshot` | all | スクリーンショットをキャプチャ（自動最適化） |
| `get_cookies` | browser | すべての Cookie または特定の Cookie を取得（`cookies` グループ） |
| `set_cookie` | browser | ブラウザの Cookie を設定（`cookies` グループ） |
| `delete_cookies` | browser | すべてまたは 1 つの Cookie を削除（`cookies` グループ） |
| `emulate_device` | browser | モバイル/タブレットデバイスのビューポートをエミュレート（`device` グループ） |
| `set_geolocation` | all | デバイスの GPS 座標を上書き（`device` グループ） |
| `execute_script` | all | JavaScript（ブラウザ）または Appium コマンド（モバイル）を実行 |
| `execute_electron_script` | electron | Electron のメインプロセスで JavaScript を実行 |
| `trigger_electron_deeplink` | electron | 実行中の Electron アプリを通じてディープリンクをトリガー |
| `mock` | all | ブラウザのリクエストまたは Electron API をモック（`mocks` グループ） |
| `get_mock_calls` | all | モックの記録された呼び出しを読み取る（`mocks` グループ） |
| `manage_mock` | all | モックをクリア、リセット、または復元（`mocks` グループ） |
| `open_web_extension` | browser | Web 拡張機能をインストールし、そのページの 1 つを開く（`extensions` グループ） |
| `query_docs` | all | キーワードで WebdriverIO のドキュメントを検索 |
| `tap_element` | mobile | 要素または画面座標をタップ |
| `swipe` | mobile | 指定方向へのスワイプジェスチャー |
| `drag_and_drop` | mobile | 要素間または座標間でドラッグ |
| `get_contexts` | mobile | 利用可能なネイティブ/WebView コンテキストを一覧表示 |
| `switch_context` | mobile | ネイティブと WebView のコンテキストを切り替え |
| `rotate_device` | mobile | 縦向きまたは横向きに回転 |
| `hide_keyboard` | mobile | ソフトウェアキーボードを閉じる |
| `get_app_state` | mobile | アプリのライフサイクル状態を取得 |
| `list_apps` | cloud | アップロード済みのアプリを一覧表示（BrowserStack、Sauce Labs、TestMu、TestingBot、Digital.ai）（`cloud-apps` グループ） |
| `upload_app` | cloud | `.apk`/`.ipa` をクラウドプロバイダーにアップロード（`cloud-apps` グループ） |
| `enable_tools` | all | 1 つ以上のグループの非表示ツールを表示 |

## MCP リソース {#mcp-resources}

ツールに加えて、サーバーはライブセッションの状態を MCP リソースとして公開しています。完全なリファレンスについては[リソース](./mcp/resources)を参照してください。

| リソース URI | 説明 |
|-------------|-------------|
| `wdio://sessions` | すべてのセッションのインデックス |
| `wdio://session/current/elements` | 操作可能な要素（スクリーンショットより推奨） |
| `wdio://session/current/screenshot` | base64 形式のスクリーンショット |
| `wdio://session/current/accessibility` | アクセシビリティツリー |
| `wdio://session/current/cookies` | ブラウザの Cookie |
| `wdio://session/current/tabs` | 開いているブラウザタブ |
| `wdio://session/current/contexts` | 利用可能なモバイルコンテキスト |
| `wdio://session/current/context` | アクティブなモバイルコンテキスト |
| `wdio://session/current/app-state/{bundleId}` | モバイルアプリのライフサイクル状態 |
| `wdio://session/current/geolocation` | 現在の GPS の上書き設定 |
| `wdio://session/current/logs` | セッションログ（ブラウザコンソール、logcat、crashlog） |
| `wdio://session/current/capabilities` | 生の WebDriver capabilities |
| `wdio://session/current/code` | 生成された WebdriverIO JS |
| `wdio://session/current/steps` | セッションのステップログ |
| `wdio://session/{sessionId}/code` | 過去のセッションの生成された JS |
| `wdio://session/{sessionId}/steps` | 過去のセッションのステップ |
| `wdio://browserstack/local-binary` | BrowserStack Local のセットアップ手順 |
| `wdio://saucelabs/local-binary` | Sauce Connect Proxy のセットアップ手順 |
| `wdio://testmu/local-binary` | TestMu Tunnel のセットアップ手順 |
| `wdio://testingbot/local-binary` | TestingBot Tunnel のセットアップ手順 |

## 自動処理 {#automatic-handling}

### 権限 {#permissions}

デフォルトでは、MCP サーバーはアプリの権限を自動的に付与するため（`autoGrantPermissions: true`）、自動化中に権限ダイアログを手動で処理する必要がありません。

### システムアラート {#system-alerts}

システムアラート（「通知を許可しますか？」など）は、デフォルトで自動的に承認されます（`autoAcceptAlerts: true`）。`autoDismissAlerts: true` を使用して、代わりに拒否するように設定することもできます。

## トランスポート {#transport}

デフォルトでは、サーバーは **stdio** 上で動作します（AI クライアントによってサブプロセスとして起動されます）。サブプロセスベースの MCP をサポートしていないクライアント（llama.cpp、Codex のセキュアモード）では、**HTTP トランスポート**を使用してください：

```bash
npx @wdio/mcp --http --port 3000
```

`--allowedHosts` や `--allowedOrigins` を含む全オプションについては、[トランスポート](./mcp/transport)を参照してください。

## パフォーマンスの最適化 {#performance-optimization}

MCP サーバーは、AI アシスタントとの効率的な通信のために最適化されています：

-   **TOON フォーマット**：トークン使用量を最小化するために Token-Oriented Object Notation を使用
-   **XML 解析**：モバイルの要素検出は 2 回の HTTP 呼び出しで完了（従来は 600 回以上）
-   **スクリーンショットの圧縮**：画像は最大 1MB に自動圧縮
-   **ビューポートによるフィルタリング**：デフォルトでは可視要素のみを返す
-   **ページネーション**：大きな要素リストをページ分割してレスポンスサイズを削減

## エラー処理 {#error-handling}

すべてのツールは堅牢なエラー処理を備えて設計されています：

-   エラーはテキストコンテンツとして返され（スローされることはありません）、MCP プロトコルの安定性が維持されます
-   説明的なエラーメッセージが問題の診断に役立ちます
-   個々の操作が失敗してもセッションの状態は保持されます

## ユースケース {#use-cases}

### 品質保証 {#quality-assurance}

-   AI によるテストケースの実行
-   スクリーンショットを用いたビジュアルリグレッションテスト
-   アクセシビリティツリー分析によるアクセシビリティ監査

### Web スクレイピングとデータ抽出 {#web-scraping--data-extraction}

-   複雑な複数ページのフローをナビゲート
-   動的コンテンツから構造化データを抽出
-   認証とセッション管理の処理

### モバイルアプリのテスト {#mobile-app-testing}

-   クロスプラットフォームのテスト自動化（iOS + Android）
-   オンボーディングフローの検証
-   ディープリンクとナビゲーションのテスト

### 統合テスト {#integration-testing}

-   エンドツーエンドのワークフローテスト
-   API + UI の統合検証
-   マルチプラットフォームの一貫性チェック

## トラブルシューティング {#troubleshooting}

### ブラウザが起動しない {#browser-wont-start}

-   対象のブラウザがインストールされていることを確認してください
-   他のプロセスがデフォルトのデバッグポート（9222）を使用していないか確認してください
-   表示に問題がある場合は、ヘッドレスモードを試してください

### Appium への接続に失敗する {#appium-connection-failed}

-   Appium サーバーが実行されていることを確認してください（`appium`）
-   `appiumConfig` の Appium のホストとポートを確認してください
-   適切なドライバーがインストールされていることを確認してください（`appium driver list`）

### iOS シミュレーターの問題 {#ios-simulator-issues}

-   Xcode がインストールされ、最新であることを確認してください
-   シミュレーターが利用可能であることを確認してください（`xcrun simctl list devices`）
-   実機の場合は、UDID が正しいことを確認してください

### Android エミュレーターの問題 {#android-emulator-issues}

-   Android SDK が正しく設定されていることを確認してください
-   エミュレーターが実行されていることを確認してください（`adb devices`）
-   `ANDROID_HOME` 環境変数が設定されていることを確認してください

## リソース {#resources}

-   [ツールリファレンス](./mcp/tools) - 利用可能なツールの完全なリスト
-   [リソースリファレンス](./mcp/resources) - ライブセッション状態のための MCP リソース
-   [セレクターガイド](./mcp/selectors) - セレクター構文のドキュメント
-   [設定](./mcp/configuration) - 設定オプション
-   [トランスポート](./mcp/transport) - HTTP トランスポートのセットアップ
-   [クラウドプロバイダー](./mcp/cloud-providers) - BrowserStack、Sauce Labs、TestMu、TestingBot のクラウド統合
-   [FAQ](./mcp/faq) - よくある質問
-   [GitHub リポジトリ](https://github.com/webdriverio/mcp) - ソースコードと Issue
-   [NPM パッケージ](https://www.npmjs.com/package/@wdio/mcp) - npm 上のパッケージ
-   [Model Context Protocol](https://modelcontextprotocol.io/) - MCP 仕様