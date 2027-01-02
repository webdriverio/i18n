---
id: faq
title: よくある質問
description: "ブラウザおよびモバイル自動化のための WebdriverIO MCP サーバーのインストール、使用方法、トラブルシューティングに関するよくある質問への回答をご覧ください。"
---

WebdriverIO MCP に関するよくある質問です。

## 一般 {#general}

### MCP とは何ですか？ {#what-is-mcp}

MCP（Model Context Protocol）は、Claude のような AI アシスタントが外部のツールやサービスと連携できるようにするオープンプロトコルです。WebdriverIO MCP はこのプロトコルを実装し、Claude Desktop と Claude Code にブラウザおよびモバイルの自動化機能を提供します。

### WebdriverIO MCP で何を自動化できますか？ {#what-can-i-automate-with-webdriverio-mcp}

以下を自動化できます：
-   **デスクトップブラウザ**（Chrome、Firefox、Edge、Safari）- ナビゲーション、クリック、入力、スクリーンショット
-   **iOS アプリ** - シミュレーターまたは実機
-   **Android アプリ** - エミュレーターまたは実機
-   **ハイブリッドアプリ** - ネイティブコンテキストと Web コンテキストの切り替え
-   **クラウドデバイス** - BrowserStack、Sauce Labs、TestMu、TestingBot、Digital.ai のデバイスクラウド経由

### コードを書く必要はありますか？ {#do-i-need-to-write-code}

いいえ！それが MCP の主な利点です。やりたいことを自然言語で説明するだけで、Claude が適切なツールを使ってタスクを実行します。

**プロンプトの例：**
-   「Chrome を開いて webdriver.io に移動して」
-   「Get Started ボタンをクリックして」
-   「現在のページのスクリーンショットを撮って」
-   「iOS アプリを起動してテストユーザーでログインして」

## インストールとセットアップ {#installation--setup}

### WebdriverIO MCP はどのようにインストールしますか？ {#how-do-i-install-webdriverio-mcp}

個別にインストールする必要はありません。ハーネスで設定すると、MCP サーバーは npx 経由で自動的に実行されます。設定に以下を追加してください：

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

### Claude Desktop の設定ファイルはどこにありますか？ {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### ブラウザの自動化に Appium は必要ですか？ {#do-i-need-appium-for-browser-automation}

いいえ。ブラウザの自動化には、対象のブラウザがインストールされていれば十分です。WebdriverIO がドライバー管理を自動的に処理します。

### モバイルの自動化に Appium は必要ですか？ {#do-i-need-appium-for-mobile-automation}

はい。モバイルの自動化には以下が必要です：
1. Appium サーバーの実行（`npm install -g appium && appium`）
2. プラットフォームドライバーのインストール（iOS の場合は `appium driver install xcuitest`、Android の場合は `appium driver install uiautomator2`）
3. 適切な開発ツール（iOS の場合は Xcode、Android の場合は Android SDK）

## ブラウザの自動化 {#browser-automation}

### どのブラウザがサポートされていますか？ {#which-browsers-are-supported}

Chrome、Firefox、Edge、Safari のすべてがサポートされています。`start_session` の `browser` パラメータを使用します：

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### ブラウザをヘッドレスモードで実行できますか？ {#can-i-run-the-browser-in-headless-mode}

はい。ヘッドレスがデフォルトです（`headless: true`）。ブラウザを表示したい場合は、ヘッドありモードで実行するよう Claude に依頼してください：

「Chrome をヘッドありモード（ヘッドレスではない）で起動して」

### ブラウザのウィンドウサイズを設定できますか？ {#can-i-set-the-browser-window-size}

はい。ブラウザの起動時にサイズを指定できます：

「ウィンドウサイズ 1920x1080 で Chrome を起動して」

サポートされるサイズ：幅 400〜3840 ピクセル、高さ 400〜2160 ピクセル。デフォルトは 1280×800 です。

### ブラウザの起動とナビゲーションを一度に行えますか？ {#can-i-start-the-browser-and-navigate-in-one-step}

はい！`navigationUrl` パラメータを使用します：

「Chrome を起動して https://webdriver.io に移動して」

これは、ブラウザを起動してから別途ナビゲーションするよりも効率的です。

### スクリーンショットはどのように撮りますか？ {#how-do-i-take-screenshots}

次のように依頼するだけです：

「現在のページのスクリーンショットを撮って」

スクリーンショットは自動的に最適化されます：
- 最大 2000px のサイズに縮小
- 最大 1MB のファイルサイズに圧縮
- フォーマット：PNG または JPEG（最適な品質になるよう自動選択）

### iframe を操作できますか？ {#can-i-interact-with-iframes}

はい。`switch_frame` ツールを使用して、CSS または XPath セレクターで iframe に切り替えます。以降のツールは、元に戻すまで切り替えたフレーム内で動作します。トップレベルのフレームに戻るには、セレクターを省略してください。iframe はメインページと同一オリジンである必要があります。

### カスタム JavaScript を実行できますか？ {#can-i-execute-custom-javascript}

はい！`execute_script` ツールを使用します：

「ページタイトルを取得するスクリプトを実行して」
「スクリプトを実行：return document.querySelectorAll('button').length」

### 既存の Chrome セッションにアタッチできますか？ {#can-i-attach-to-an-existing-chrome-session}

はい。まず `launch_chrome` を使用し（リモートデバッグを有効にして Chrome を開きます）、次に `attach: true` を指定して `start_session` を使用します。

「リモートデバッグを有効にして Chrome を起動し、それにアタッチして」

### 複数のタブを操作できますか？ {#can-i-work-with-multiple-tabs}

はい。`get_tabs` で開いているタブを一覧表示し、`switch_tab` で特定のタブにフォーカスします：

「開いているすべてのタブを取得して」
「インデックス 1 のタブに切り替えて」

## モバイルの自動化 {#mobile-automation}

### iOS または Android のセッションはどのように開始しますか？ {#how-do-i-start-an-ios-or-android-session}

適切なプラットフォームを指定して `start_session` を使用します：

「/path/to/MyApp.app にある iOS アプリを iPhone 15 シミュレーターで起動して」

「/path/to/app.apk にある Android アプリを Pixel 7 エミュレーターで起動して」

すでにインストール済みのアプリの場合：

「iPhone 15 シミュレーターで noReset を有効にしてアプリを起動して」

### 実機でテストできますか？ {#can-i-test-on-real-devices}

はい！実機の場合は、デバイスの UDID が必要です：

-   **iOS:** デバイスを接続し、Finder を開いてデバイスをクリックし、シリアル番号をクリックすると UDID が表示されます
-   **Android:** ターミナルで `adb devices` を実行します

その後、次のように依頼します：

「UDID abc123... の実機で iOS アプリを起動して」

### 権限ダイアログはどのように処理しますか？ {#how-do-i-handle-permission-dialogs}

デフォルトでは、権限は自動的に付与されます（`autoGrantPermissions: true`）。権限フローをテストする必要がある場合は、これを無効にできます：

「権限を自動付与せずにアプリを起動して」

### どのようなジェスチャーがサポートされていますか？ {#what-gestures-are-supported}

-   **タップ:** 要素または座標をタップ（`tap_element`）
-   **スワイプ:** 上、下、左、右にスワイプ（`swipe`）
-   **ドラッグ＆ドロップ:** ある要素から別の要素または座標へドラッグ（`drag_and_drop`）

`long_press` はツールではありません。Appium の `mobile:` 長押しコマンドを `execute_script` 経由で実行してください。

### モバイルアプリでスクロールするにはどうすればよいですか？ {#how-do-i-scroll-in-mobile-apps}

スワイプジェスチャーを使用します：

「上にスワイプして下にスクロールして」
「下にスワイプして上にスクロールして」

### デバイスを回転できますか？ {#can-i-rotate-the-device}

はい：

「デバイスを横向きに回転して」
「デバイスを縦向きに回転して」

### ハイブリッドアプリはどのように扱いますか？ {#how-do-i-handle-hybrid-apps}

WebView を持つアプリでは、コンテキストを切り替えることができます：

「利用可能なコンテキストを取得して」
「WebView コンテキストに切り替えて」
「ネイティブコンテキストに戻して」

### Appium のモバイルコマンドを実行できますか？ {#can-i-execute-appium-mobile-commands}

はい！`execute_script` ツールを使用します：

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Android で戻るボタンを押す
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## 要素の選択 {#element-selection}

### AI アシスタントはどの要素を操作すべきかをどのように判断しますか？ {#how-does-the-ai-assistant-know-which-element-to-interact-with}

`wdio://session/current/elements` リソース、またはモバイルと Electron では `get_elements` ツールを使用して、ページ/画面上のインタラクティブな要素を特定します。各要素にはすぐに使えるセレクターが付属しています。ブラウザでは、`snapshot` が同じビューを ref 付きのアクセシビリティツリーとして提供します。

### ページ上の要素が多すぎる場合はどうなりますか？ {#what-if-there-are-too-many-elements-on-the-page}

ページネーションを使用して大量の要素リストを管理します：

「最初の 20 個の要素を取得して」
「オフセット 20、リミット 20 で要素を取得して」

レスポンスには `total`、`showing`、`hasMore` が含まれており、要素間のナビゲーションに役立ちます。

### Claude が間違った要素をクリックした場合はどうすればよいですか？ {#what-if-claude-clicks-the-wrong-element}

より具体的に指定できます：

-   正確なテキストを指定：「'Submit Order' と書かれたボタンをクリックして」
-   セレクターを指定：「セレクター #submit-btn の要素をクリックして」
-   アクセシビリティ ID を指定：「アクセシビリティ ID loginButton の要素をクリックして」

### モバイルに最適なセレクター戦略は何ですか？ {#whats-the-best-selector-strategy-for-mobile}

1. **アクセシビリティ ID**（最適）- `~loginButton`
2. **リソース ID**（Android）- `id=login_button`
3. **Predicate String**（iOS）- `-ios predicate string:label == "Login"`
4. **XPath**（最終手段）- 遅いがどこでも動作する

### アクセシビリティツリーとは何ですか？いつ使用すべきですか？ {#what-is-the-accessibility-tree-and-when-should-i-use-it}

アクセシビリティツリーは、ページ要素に関するセマンティックな情報（ロール、名前、状態）を提供します。ブラウザでは、`snapshot` が ref 付きでこれを返します。次のような場合に使用します：
- テキストやアクセシビリティロール（button、link、textbox など）で要素を検索する必要がある場合
- 要素に関する詳細なセマンティック情報が必要な場合

`get_accessibility_tree` は Electron セッションでのみ表示されます。そこでロールによるフィルタリングに使用します：

「button と link のロールでフィルタリングしたアクセシビリティツリーを取得して」

## セッション管理 {#session-management}

### 複数のセッションを同時に持つことはできますか？ {#can-i-have-multiple-sessions-at-once}

はい。各セッションに `name` を付け、追加のセッションを `onExisting: "keep"` で開始すると、デフォルトのセッションが実行されたままになります。任意のツールで `session: "<name>"` を指定してセッションを対象にします。名前付きセッションを対象にした場合、または複数のセッションが稼働している場合、そのセッションからの結果は `[session: <name> (<id8>)]` で始まります。

「admin という名前の Firefox セッションを開始し、Chrome セッションは実行したままにして」

### セッションを閉じるとどうなりますか？ {#what-happens-when-i-close-a-session}

セッションの種類と設定によって異なります：

-   **ブラウザ:** ブラウザが完全に閉じます
-   **`noReset: false` のモバイル:** アプリが終了します
-   **`noReset: true` または `appPath` なしのモバイル:** アプリは開いたままになります（セッションは自動的にデタッチされます）

### セッション間でアプリの状態を保持できますか？ {#can-i-preserve-app-state-between-sessions}

はい！`noReset` オプションを使用します：

「noReset を有効にしてアプリを起動して」

これにより、ログイン状態、設定、その他のアプリデータが保持されます。

### close と detach の違いは何ですか？ {#whats-the-difference-between-close-and-detach}

-   **Close:** ブラウザ/アプリを完全に終了します
-   **Detach:** 自動化の接続を切断しますが、ブラウザ/アプリは実行したままにします

Detach は、自動化後の状態を手動で確認したい場合に便利です。

### デバッグ中にセッションがタイムアウトし続けます {#my-session-keeps-timing-out-during-debugging}

コマンドタイムアウトを増やしてください：

「newCommandTimeout を 300 秒にしてアプリを起動して」

デフォルトは 300 秒です。非常に長いデバッグセッションの場合は、600 秒を試してください。

## トラブルシューティング {#troubleshooting}

### 「Session not found」エラー {#session-not-found-error}

これはアクティブなセッションが存在しないことを意味します。まずブラウザまたはアプリのセッションを開始してください：

「Chrome を起動して google.com に移動して」

### 「Element not found」エラー {#element-not-found-error}

要素が表示されていないか、異なるセレクターを持っている可能性があります。次を試してください：

1. まず表示されているすべての要素を取得するよう Claude に依頼する
2. より具体的なセレクターを指定する
3. ページ/アプリが完全に読み込まれるまで待つ
4. 画面外の要素を探す：モバイルまたは Electron では、`inViewportOnly: false` を指定して `get_elements` を使用します。ブラウザでは、`viewport: true` を渡さない限り `snapshot` はビューポートに限定されません。

### ブラウザが起動しない {#browser-wont-start}

1. 対象のブラウザがインストールされていることを確認する
2. 別のプロセスがデバッグポート（9222）を使用していないか確認する
3. ヘッドレスモードを試す

### Appium への接続に失敗した {#appium-connection-failed}

これはモバイル自動化を開始する際に最もよくある問題です。

1. **Appium が実行中であることを確認する**：`curl http://localhost:4723/status`
2. 必要に応じて Appium を起動する：`appium`
3. Appium の接続設定がサーバーと一致していることを確認する（`start_session` で `appiumConfig` を使用）
4. ドライバーがインストールされていることを確認する：`appium driver list --installed`

:::tip
MCP サーバーでは、モバイルセッションを開始する前に Appium が実行されている必要があります。必ず最初に Appium を起動してください：
```sh
appium
```
将来のバージョンでは、Appium サービスの自動管理が含まれる可能性があります。
:::

### iOS シミュレーターが起動しない {#ios-simulator-wont-start}

1. Xcode がインストールされていることを確認する：`xcode-select --install`
2. 利用可能なシミュレーターを一覧表示する：`xcrun simctl list devices`
3. Console.app で特定のシミュレーターのエラーを確認する

### Android エミュレーターが起動しない {#android-emulator-wont-start}

1. `ANDROID_HOME` を設定する：`export ANDROID_HOME=$HOME/Library/Android/sdk`
2. エミュレーターを確認する：`emulator -list-avds`
3. エミュレーターを手動で起動する：`emulator -avd <avd-name>`
4. デバイスが接続されていることを確認する：`adb devices`

### スクリーンショットが機能しない {#screenshots-arent-working}

1. モバイルの場合、セッションがアクティブであることを確認する
2. ブラウザの場合、別のページを試す（一部のページはスクリーンショットをブロックします）
3. Claude Desktop のログでエラーを確認する

スクリーンショットは自動的に最大 1MB に圧縮されるため、大きなスクリーンショットも機能しますが、品質が低下する場合があります。

## パフォーマンス {#performance}

### モバイルの自動化が遅いのはなぜですか？ {#why-is-mobile-automation-slow}

モバイルの自動化には以下が関係します：
1. Appium サーバーとのネットワーク通信
2. Appium とデバイス/シミュレーター間の通信
3. デバイスのレンダリングと応答

自動化を高速化するためのヒント：
-   開発には実機ではなくエミュレーター/シミュレーターを使用する
-   XPath の代わりにアクセシビリティ ID を使用する
-   要素検出で `inViewportOnly: true` を有効にする
-   ページネーション（`limit`）を使用してトークン使用量を削減する

### 要素検出を高速化するにはどうすればよいですか？ {#how-can-i-speed-up-element-detection}

MCP サーバーは、XML ページソースの解析を使用して要素検出をすでに最適化しています（従来の要素クエリでは 600 回以上の HTTP 呼び出しが必要なのに対し、2 回で済みます）。追加のヒント：

-   `inViewportOnly: true` を設定して画面外の要素を除外する
-   `includeContainers: false` を設定する（デフォルト）
-   大きな画面では `limit` と `offset` を使用してページネーションする
-   すべての要素を検索する代わりに、具体的なセレクターを使用する

### スクリーンショットが遅い、または失敗する {#screenshots-are-slow-or-failing}

スクリーンショットは自動的に最適化されます：
- 2000px より大きい場合はリサイズ
- 1MB 未満に収まるよう圧縮
- PNG が大きすぎる場合は JPEG に変換

この最適化により処理時間が短縮され、Claude が画像を確実に処理できるようになります。

## 制限事項 {#limitations}

### 現在の制限事項は何ですか？ {#what-are-the-current-limitations}

-   **セッション名:** 名前付きセッションはサーバープロセスの実行中にのみ存在します
-   **iframe のサポート:** 同一オリジンの iframe は `switch_frame` でサポートされています。クロスオリジンの iframe は、ブラウザのセキュリティ制限によりアクセスできません
-   **ファイルのアップロード:** ツールでは直接サポートされていません
-   **オーディオ/ビデオ:** メディア再生を操作することはできません
-   **ブラウザ拡張機能:** サポートされていません

### 本番環境のテストに使用できますか？ {#can-i-use-this-for-production-testing}

WebdriverIO MCP は、インタラクティブな AI 支援による自動化を目的として設計されています。本番環境の CI/CD テストには、完全なプログラム制御が可能な WebdriverIO の従来のテストランナーの使用を検討してください。

## セキュリティ {#security}

### データは安全ですか？ {#is-my-data-secure}

MCP サーバーはお使いのマシン上でローカルに実行されます。すべての自動化は、ローカルのブラウザ/Appium 接続を通じて行われます。明示的にナビゲートした先以外の外部サーバーにデータが送信されることはありません。

HTTP トランスポートモード（`--http`）を使用する場合、サーバーはデフォルトで `localhost` からの接続のみを受け付けます。アクセスを制御するには `--allowedHosts` と `--allowedOrigins` を使用してください。詳細は [Transport](./transport) を参照してください。

### Claude はパスワードにアクセスできますか？ {#can-claude-access-my-passwords}

Claude はページのコンテンツを確認し、要素を操作できますが：
-   `<input type="password">` フィールド内のパスワードはマスクされます
-   機密性の高い認証情報の自動化は避けるべきです
-   自動化にはテスト用アカウントを使用してください

## コントリビューション {#contributing}

### どのように貢献できますか？ {#how-can-i-contribute}

[GitHub リポジトリ](https://github.com/webdriverio/mcp)にアクセスして、以下を行ってください：
-   バグの報告
-   機能のリクエスト
-   プルリクエストの送信

### どこでサポートを受けられますか？ {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [WebdriverIO ドキュメント](https://webdriver.io/)