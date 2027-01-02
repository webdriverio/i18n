---
id: nightwatch
title: Nightwatch DevTools
description: "テストを変更せずに Nightwatch のテストスイートへ DevTools デバッグ UI を追加し、スクリーンキャスト、BiDi キャプチャ、トレースモードを設定します。"
---

[WebdriverIO DevTools](https://github.com/webdriverio/devtools) 用の Nightwatch アダプターです。Nightwatch.js のテストを変更せずにデバッグできます。ライブダッシュボードと再生可能なトレースファイルを提供し、各ステップのスクリーンショットに加えて、ブラウザでは DOM、ネットワークリクエスト、コンソールを、ネイティブ Appium アプリでは要素ツリーを記録します。

テストが失敗する原因（ローカルマシン上でも、CI 上でのみ失敗する場合でも）を調べるには、[Nightwatch テストのデバッグ](/docs/devtools/debug-nightwatch-tests)を参照してください。このページは、すべてのセットアップとオプションのリファレンスです。

## インストール {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Node.js 22.23.4 以降、24.22.1 以降、または 26.15.1 以降と、Nightwatch 3 以降が必要です。Cucumber を使う場合は、プロジェクトに `@cucumber/cucumber` がインストールされている必要があります。アダプターは Cucumber を同梱せず、プロジェクト側のものを使用します。

## セットアップ {#setup}

### 標準の Nightwatch（mocha スタイル） {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // ネットワークリクエストのキャプチャに必要
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

通常どおりテストを実行すると、DevTools UI が新しいブラウザウィンドウで自動的に開きます:

```bash
nightwatch
```

> テストファイルを変更する必要はありません。

ライブモードでは、テスト終了後も実行が開いたままになり、結果を確認できます。終了するには DevTools ウィンドウを閉じるか、Ctrl+C を押してウィンドウを開いたまま終了します。

### Cucumber / BDD {#cucumber--bdd}

メインのエクスポートと一緒に `cucumberHooksPath` をインポートし、Cucumber の `require` オプションに渡します。これにより、WebdriverIO サービスの `beforeScenario` / `afterScenario` の動作を再現する、シナリオフック `Before` / `After` とステップフック `BeforeStep` / `AfterStep` が登録されます。終了前に実行される `After` フックが、ブラウザセッションがまだ生きている間に各シナリオのトレースをフラッシュします。

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- DevTools の Cucumber フックを登録
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## 設定オプション {#configuration-options}

| オプション | 型 | デフォルト | 説明 |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools バックエンドサーバーのポート。使用中の場合は自動的にインクリメントされます。 |
| `hostname` | `string` | `'localhost'` | バックエンドサーバーがバインドするホスト名。 |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | セッションごとの `.webm` 動画録画（ライブモードのみ）。トレースモードでは `filmstrip` / `video` を使用します。下記の[スクリーンキャスト](#screencast)を参照してください。 |
| `bidi` | `boolean` | `false` | ブラウザコンソール、JS 例外、ネットワークの WebDriver BiDi キャプチャを有効にします。capabilities に `webSocketUrl: true` と BiDi 対応の chromedriver が必要です。アタッチされると、コマンドごとの Chrome パフォーマンスログによるネットワーク取得経路は無効化され、リクエストが重複しません。 |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` は DevTools UI を開きます。`trace` は UI を開かず、代わりにポータブルなアーティファクトを書き出します。[`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) はアーティファクトマニフェストのみを書き出し、トレースは書き出しません。[トレースモード](/docs/devtools/wdio/trace-mode)を参照してください。 |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | トレースアーティファクトのレイアウト。`mode: 'trace'` の場合のみ適用されます。 |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | セッション / spec ファイル / テストごとに 1 つのトレース。`'test'` は各トレースを `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` に書き出します。`mode: 'trace'` の場合のみ適用されます。[トレースモード](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)を参照してください。**注意:** BDD の `describe/it` インターフェースでは、セッション単位の 1 つのスライスにまとめられます（[テストごとのスライス](#per-test-slicing--the-bdd-describeit-caveat)を参照）。 |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | どのトレースを保持するか。`traceGranularity: 'test'` と組み合わせて使います。`mode: 'trace'` の場合のみ適用され、トレースモード以外で設定すると警告がログに出力されます。**注意:** Nightwatch で確実に動作するのは `'retain-on-failure'` のみです。`--retries` はプラグインのテストごとのフックを再発火させずにテストケースを内部的に再実行するため、その他のリトライ対応ポリシーは `'retain-on-failure'` にフォールバックします。 |
| `filmstrip` | `boolean` | `true` | アクションごとに 1 フレームだけでなく、密で連続したスクリーンキャストのフィルムストリップをトレースに記録し、トレースプレーヤーでスクラブ再生できるようにします。セッション中はスクリーンキャストレコーダー（Nightwatch ではポーリングモード）が動作します。ポーリングレコーダーは、コマンドまたはアクションごとのキャプチャがドライバーを使用している間はティックをスキップし（最新フレームがインターバル 3 回分古くなった場合はそれでもポーリングするため、最長の空白はインターバル約 3 回分とスクリーンショット 1 回分です。クリック、入力、キャプチャの最中にポーリングすることはありません）、アクションごとのキャプチャのスクリーンショットをフレームとして保持するため、ポーリングがテストの前に割り込むことはありません。`mode: 'trace'` の場合のみ適用されます。 |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | ページが使用したスタイルシートとフォントを保存し、プレーヤーがサイトではなくアーカイブから再生できるようにします。`'none'` は何も保存しません。画像は常にサイトから再生されます。`mode: 'trace'` の場合のみ適用されます。[トレースモード](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)を参照してください。 |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | テストごとのスクリーンショット。トレースモードかつ `traceGranularity: 'test'` の場合のみ。**生成のみ** — PNG はトレース出力ディレクトリ（および `emitArtifactsManifest: true` の場合はマニフェスト）に書き出されますが、Allure にインライン添付はされません（下記の注記を参照）。 |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | テストごとの動画スライス。指定したポリシー（例: `'retain-on-failure'`）に従って保持されます。トレースモードかつ `traceGranularity: 'test'` の場合のみ。`off` 以外の値を指定するとスクリーンキャストレコーダー自体が起動するため、`filmstrip` や `screencast.enabled` を別途設定する必要は**ありません**。**生成のみ** — `.webm` はトレース出力ディレクトリ（および `emitArtifactsManifest: true` の場合はマニフェスト）に書き出されますが、Allure にインライン添付はされません。 |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json` マニフェスト（レポーターや CI が生成されたアーティファクトを検出するために利用する汎用インデックス）をトレースの隣に書き出します。**Nightwatch ではオプトイン** — 自動検出に使えるライブの Allure シグナルがないため、WDIO/Selenium とは異なり自動で有効になることはありません。`mode: 'trace'` の場合のみ適用されます。 |
| `captureAssertions` | `boolean` | `true` | アサーションをトレースのアクション行として記録します。`node:assert` に加え、否定の `.not.*` マッチャーを含むネイティブの `browser.assert`/`browser.verify` も対象です。無効にするには `false` を設定します。 |
| `recordOrder` | `boolean` | `false` | 各ページが `fetch`/XHR の応答、タイマー、アニメーションフレーム、入力イベントを受け取った順序と、その中で各コマンドがどこに位置したかを記録し（コマンドごとにページ呼び出しが 1 回増えます）、保存されたテストとトレースファイルに保持します。その後、ネットワークの再生はその順序で行われます。[ページイベントの順序の記録](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)を参照してください。 |
| `maskInputs` | `boolean` | `true` | 再生されるページ内のパスワードフィールドの値を `••••` に置き換え、そこに入力された内容と、`Authorization`、`Proxy-Authorization`、`Cookie`、`Set-Cookie` ヘッダーの値を、コマンド行、ネットワーク、コンソール、トレースから編集します（ライブモードとトレースモードの両方）。`false` で両方を無効にします（[パスワードのマスク](/docs/devtools/dashboard#password-masking)と[シークレットの編集](/docs/devtools/dashboard#secret-redaction)を参照） |
| `maskSelectors` | `string[]` | `[]` | 再生されるページ内で、これらの CSS セレクターにマッチするすべての要素とその内部のテキストおよび値もマスクします。 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs` が編集する入力済みパスワードに加え、ダッシュボードとトレースが受け取るすべてのもの（コマンド行、コンソール、ネットワーク、DOM、ソース）で `••••` に置き換えられる値。`{ env: 'NAME' }` は起動時にその環境変数から値を読み取ります。4 文字未満の値は警告とともに無視されます（[シークレットの編集](/docs/devtools/dashboard#secret-redaction)を参照） |

> **Nightwatch では Allure へのインライン添付はサポートされていません。** 公式の `nightwatch-allure` レポーターは事後処理型（ライブの添付 API がない）であり、`allure-js-commons` の `attachment()` は Nightwatch の実行中は何もしません。そのため、`screenshot` / `video` アーティファクトはトレース出力ディレクトリに*生成*されます（ファイルに加え、`emitArtifactsManifest: true` の場合はアーティファクトマニフェスト）が、Allure のテストには添付されません。テストごとのスライス、ひいてはこれらのアーティファクトが意味を持つのは Cucumber と exports-object インターフェースです。BDD の `describe/it` インターフェースはセッション単位にまとめられるため、テストごとの判定はそこでは何もしません。

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## スクリーンキャスト {#screencast}

ブラウザセッションの連続した `.webm` 動画を録画します。WebDriver セッションごとに独自の録画が作成されます。実行途中の `browser.end()` や、Cucumber でのシナリオごとのブラウザ終了により、現在の動画が確定され、次のセッション用に新しい録画が開始されます。最後の録画は Nightwatch の `after()` フックで確定され、すべての録画は Screencast タブのドロップダウンから選択できます。

**ポーリングモードのみ。** Nightwatch は WebdriverIO（`browser.getPuppeteer()`）や Selenium（`driver.createCDPConnection`）のような安定した CDP への抜け道を提供していないため、スクリーンキャストは一定間隔で WebDriver のスクリーンショットを要求してフレームを取得します。このリクエストは Nightwatch のコマンドキューを経由せず WebDriver の HTTP トランスポートで直接送られるため、テストのコマンドの後ろで待たされることはありません。Nightwatch がサポートするすべてのブラウザで動作します。

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| オプション | 型 | デフォルト | 備考 |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | マスタースイッチ。 |
| `pollIntervalMs` | `number` | `200` | スクリーンショットの間隔（ms）。小さいほど動画は滑らかになりますが、WebDriver のラウンドトリップが増えます。200 ms ≈ 5 fps。 |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | 最終的な `.webm` の mux 前に ffmpeg エンコーダーへ渡されるフレームごとのピクセル形式。ポーリングモードでは元のスクリーンショットは常に PNG で取得されるため、この設定はキャプチャを変更**しません** - エンコーダーがフレームごとに受け取る形式のみを変更します。 |
| `maxBufferFrames` | `number` | `2000` | メモリに保持するフレーム数の上限。超えると、最初と最後のフレームを残したままバッファがその場で間引かれます。 |
| `maxWidth` / `maxHeight` / `quality` | - | - | CDP 専用のオプションで、ポーリングモードでは無視されます。WDIO/Selenium アダプターとの形状互換性のために記載しています。 |

**前提条件:** `fluent-ffmpeg`（パッケージのランタイム依存に含まれています）と、PATH 上の `ffmpeg` バイナリ。macOS: `brew install ffmpeg`。Linux: `apt install ffmpeg`。ffmpeg がない場合もレコーダーは動作しますが、エンコード処理で警告がログに出力され、ファイルの書き出しはスキップされます。

**出力:** `nightwatch-video-<sessionId>.webm` は、直前に実行されたテストファイルの隣の `test-results/` フォルダーに書き出されます。それが使えない場合は `nightwatch.conf.*` のディレクトリ、次に `process.cwd()` にフォールバックします。`node_modules/` 配下のディレクトリはスキップされ、選択されたディレクトリが書き込み不可の場合は OS の一時ディレクトリに書き出されます。フルパスは Nightwatch のログ行 `📹 Screencast video: <path>` に表示され、動画はダッシュボードの Screencast タブにもストリーミングされます。

スクリーンキャスト機能の完全なリファレンス（ブラウザサポート、3 つのアダプターすべての出力パス）については、[スクリーンキャストのページ](/docs/devtools/wdio/screencast)を参照してください。

## BiDi キャプチャ（オプトイン） {#bidi-capture-opt-in}

ブラウザのコンソールメッセージ、JS 例外、ネットワークリクエストの WebDriver BiDi キャプチャを有効にします。selenium-devtools が使用する経路と同等で、両アダプターは `@wdio/devtools-core` の同じアタッチロジックを共有しています。

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

chromedriver が実際に BiDi チャネルを公開するように、capabilities に `webSocketUrl: true` も必要です:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← BiDi を有効化
  'goog:chromeOptions': { /* ... */ }
}
```

BiDi がアタッチされると、コマンドごとの Chrome パフォーマンスログによるネットワーク取得経路は無効化され、リクエストがダッシュボードに二重に表示されることはありません。ページが行う `fetch` / `XMLHttpRequest` 呼び出しは 1 回だけ表示されます。ドライバーのタイミングとヘッダーを持つ BiDi の行に、BiDi が報告しないリクエストボディとレスポンスボディ（ページ自身のパッチが読み取ったもの）も含まれます。リダイレクトされた呼び出しでは、リクエストボディは送信された行に、レスポンスボディは到達したページの行に付与されます。ページ読み込みやフォーム送信の行には、応答された HTML も含まれます。これは WebDriver BiDi のデータコレクターを通じてブラウザから読み取られます。`webSocketUrl` がない場合や chromedriver のバージョンが BiDi を公開していない場合は、アタッチ時に警告がログに出力され、パフォーマンスログによるフォールバックが引き続き動作します。注入されたコレクターも、ページ自身の 2 つのソースからすべてのリクエストを一覧表示します。`fetch` / `XMLHttpRequest` 呼び出しはそのパッチを通り、メソッド、ヘッダー、ステータス、ボディを持ちます。それ以外のすべての読み込みはページの Resource Timing バッファから取得され、タイミングとサイズを持ちます。Chrome では、パフォーマンスログがそれらの Resource Timing の行をその場でヘッダーとステータスで補完します。Safari や Appium が提供するセッションでは、ページが認識したままの状態で残り、ヘッダーやボディはなく、Safari ではステータスもありません。[ネットワークログ](/docs/devtools/wdio/network-logs#without-webdriver-bidi)を参照してください。

**`bidi: true` を使わない場合でも `webSocketUrl: true` を設定してください。** これを設定すると、アダプターはすべてのページでドキュメント開始時にページコレクターを登録するため、ナビゲーションをまたいでも DOM のタイムトラベルが正確に保たれます。設定しない場合、アダプターは各ナビゲーション後にコレクターを注入する方式にフォールバックし、新しいページの最初の瞬間を取りこぼすことがあります。

## WebDriver への直接読み取りとリモートグリッド {#direct-webdriver-reads-and-remote-grids}

プラグインが行う一部の読み取りは、Nightwatch のコマンドキューを経由せず、WebDriver の HTTP トランスポートでドライバーに直接送られます: ページコレクターのプローブとドレイン、アクションごとのスナップショットのプローブとスクリーンショット、スクリーンキャストのスクリーンショット、そして BiDi なしのセッションでは Chrome のパフォーマンスログです。テストコマンドの実行中にキュー経由で発行されたコマンドはそのコマンドの一部となり、完了前に `await` が返ってしまうため、これらの読み取りはキューに加わらず、テストコマンドを途中で打ち切ることはありません。

これらは Nightwatch 自身に設定されている接続を使用します: `webdriver.ssl` が設定されている場合、または未設定でポートが 443 の場合は https を使い、`webdriver.username` と `webdriver.access_key` からベーシック認証を行います。そのため、https 上や認証情報の背後にあるリモートグリッドでも、プラグイン用の追加設定は不要です。

## トレースモード {#trace-mode}

ヘッドレスなキャプチャ経路です — DevTools UI ウィンドウは開きません。セッション終了時に、アダプターはポータブルな `trace-<sessionId>.zip`（またはディレクトリ）を `test-results/` フォルダー（解決されたテスト / 設定ディレクトリの隣）に書き出します。形状は WebdriverIO のトレースアーティファクトと同じです。

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // 任意。デフォルトは 'zip'
})
```

### 粒度と Cucumber {#granularity-and-cucumber}

`traceGranularity` は 1 つのアーティファクトがカバーする範囲を選択します — `'session'`（デフォルト）、`'spec'`、または `'test'`。

Nightwatch は Cucumber のシナリオごとにブラウザを終了します。`'session'` トレースはそれらをまたいで、実行全体で 1 つの zip となり、すべてのシナリオがその feature の下にネストされます。`'test'` はシナリオごとに 1 つの zip を個別のフォルダーに書き出します。Cucumber ではこちらが推奨です — アーティファクトが小さくなり、`tracePolicy` の保持判定もこの粒度に基づきます。

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // Cucumber のシナリオごとに 1 つのトレース
})
```

BDD の `describe/it` インターフェースでは、`'test'` はセッション単位の 1 つのスライスにまとめられます: Nightwatch は各 `it()` を内部的に実行し、プラグインのテストごとのフックをモジュールごとに 1 回しか発火しないためです。アクションツリーでは、引き続き各 `it` が独自のグループとして表示されます。

トレースモードでは、バックエンドのポートバインドと UI ウィンドウはスキップされ、`screencast.enabled` は無視されます（他にレコーダーを必要とするものがない場合は警告がログに出力されます）。代わりにトレースモードはデフォルトで密な `filmstrip` を記録し、スクリーンキャストの調整フィールド（`pollIntervalMs`、`captureFormat`、`maxBufferFrames`）はそのレコーダーに引き続き適用されます。機能の完全なリファレンス（アーティファクトの内容、ビューアー、モバイルテスト、`zip` と `ndjson-directory` の選び方）については、[トレースモードのページ](/docs/devtools/wdio/trace-mode)を参照してください。

トレースモードの実行で `DEVTOOLS_CAPTURE_TIMING=1` を指定すると、アクションごとのすべてのキャプチャの時間を計測します。トレースが書き出されると、実行はプローブごとの表を stderr に出力し、生のレコードをトレースの隣の `capture-timing-<pid>.ndjson` に追記します。計測のみを行います。[キャプチャコストの計測](/docs/devtools/wdio/trace-mode#measuring-capture-cost)を参照してください。

Nightwatch は WebdriverIO および Selenium アダプターと同じトレースパイプラインを共有しているため、どのアダプターが生成したかに関係なくアーティファクトの形状は同一です。Nightwatch のトレースには、アクションごとの完全なキャプチャ — スクリーンショット、インデント付きのアクセシビリティツリーのスナップショット、操作可能な要素の一覧、Markdown のトランスクリプト — が含まれているため、`show-trace` プレーヤーで開くと、DOM/スナップショットのタイムトラベル、**A11y**、**Transcript**、**Errors** タブ（ソースへジャンプできる失敗表示）、ロケーター選択用の要素オーバーレイ、そして（Cucumber の場合）**Feature → Scenario** のネストが利用できます。ステップはライブダッシュボードで追跡されますが、トレース内ではまだ独自のグループとしてネストされません。コピーされるロケーターは、Nightwatch がデフォルトで読み取るプレーンな CSS が優先されます。一意な CSS セレクターが存在しない場合にのみ、プレーヤーは `useXpath()` / `locateStrategy: 'xpath'` という注記付きで XPath を提示します。

トレースは、`@wdio/nightwatch-devtools` に同梱されている `show-trace` bin で開きます（追加の依存関係は不要です）:

```sh
npx show-trace test-results/trace-<sessionId>.zip   # アダプターをインストールしたプロジェクト内で
npx show-trace test-results/                        # テストごとの zip のフォルダー（テスト別に一覧表示）
pnpm show-trace test-results/trace-<sessionId>.zip  # devtools モノレポから
```

詳しい手順とキーボードショートカットについては、[トレースプレーヤー](/docs/devtools/trace-player)のページを参照してください。

何もインストールせずにトレースを開いたり、トレースへのリンクを共有したりするには、[trace.webdriver.io](https://trace.webdriver.io) の[ホスト型プレーヤー](/docs/devtools/trace-player#hosted-player)を使用してください: zip はブラウザのタブ内で解析され、何もアップロードされません。`?trace=<url>` で URL から zip を開くことができ、[リンク](/docs/devtools/trace-player#links)で開くアクションとタブを指定できます。

### テストごとのスライスと BDD `describe/it` の注意点 {#per-test-slicing--the-bdd-describeit-caveat}

テストごとのオプション — `traceGranularity: 'test'` と、それと組み合わせる `tracePolicy`、`screenshot`、`video` オプション — は、各テストのスライスを切り出すためにテストごとのフックを必要とします。**exports-object（mocha スタイル）** インターフェースと **Cucumber**（シナリオごとのフック）はこれを提供するため、本当のテストごとのスライスが得られます。例外は **BDD `describe/it`** インターフェースです: Nightwatch は各 `it()` を内部的に実行し、プラグインのテストごとのフックをモジュールごとに 1 回しか発火しないため、`traceGranularity: 'test'` は最初のテストに紐づく単一の**セッション単位**のスライスにまとめられます。アーティファクトマニフェストには引き続きすべてのテストケースが正しい状態で記載されます。まとめられるのはテストごとのスライス/アーティファクトの紐づけのみです。セッション単位および spec 単位のトレースは影響を受けません。

## 例 {#examples}

動作するサンプルは、リポジトリのトップレベルの `examples/` ディレクトリにあります。ワークスペースを一度ビルド（`pnpm install && pnpm build`）してから、リポジトリのルートで実行します:

| ディレクトリ | ランナー | コマンド |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it`（デフォルトはトレースモード。UI を使うには `DEVTOOLS_MODE=live`） | `pnpm demo:nightwatch`（`pnpm demo:nightwatch:retry` は `--retries 1` を追加） |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch)（`nightwatch.mobile.conf.cjs`） | Appium（Android の時計アプリ。`DEVTOOLS_MOBILE_PLATFORM=ios` で iOS の設定アプリ） | `pnpm demo:nightwatch:mobile` |

## モバイル（Appium） {#mobile-appium}

Appium セッションはライブモードとトレースモードでキャプチャされます。`selenium` の下で `use_appium: true`、`start_process: false`、`default_path_prefix: ''` を指定して Appium を宣言します。ネイティブアプリの場合は `browserName: null` を設定してください。そうしないと Nightwatch が Firefox を補完し、アダプターはセッションに Web ページがあるものとして扱います。Appium は BiDi を提供しないため、`bidi` はオフのままにしてください。ネイティブアプリのネットワークは、`desiredCapabilities` で `'appium:intercept': true` を設定し、Appium が appium-interceptor プラグインを実行している場合にキャプチャされます。[ネイティブアプリのネットワーク](/docs/devtools/mobile#native-app-network)を参照してください。

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

ネイティブセッションでは、コマンド、スクリーンショット、およびプラットフォームの XML ツリーからの要素データが記録され、DOM はありません: トレースモードでは、各アクションの要素一覧とアクセシビリティツリーは、スクリーンショットと一緒に読み取られるアプリのページソースから構築されます。iOS ではこれがキャプチャコストの大部分を占めます。ハイブリッドアプリの WebView は、ネイティブのままであるかのようにキャプチャされます。devtools リポジトリのビルド済みチェックアウトのルートから `pnpm demo:nightwatch:mobile` を実行して試してみてください（セットアップ手順は[サンプルの実行](/docs/devtools/mobile#running-an-example)を参照）。モバイルの完全なリファレンスについては、[モバイルテストのページ](/docs/devtools/mobile)を参照してください。

## 機能 {#features}

Nightwatch アダプターは、WebdriverIO と同じ DevTools UI の体験を提供します。以下のすべての機能は、基本の `globals: nightwatchDevtools({ port: 3000 })` セットアップで自動的にキャプチャされます — 機能ごとの設定は不要です（ネットワークログには追加で `'goog:loggingPrefs': { performance: 'ALL' }` が必要です。[セットアップ](#setup)を参照）。リンク先は各機能の完全なリファレンスです。

- **[インタラクティブなテスト再実行と可視化](/docs/devtools/wdio/interactive-test-rerunning)** - ライブのブラウザプレビュー、コマンドごとのスクリーンショット、ワンクリックでのテスト/スイートの再実行
- **[保存と再実行（比較）](/docs/devtools/wdio/preserve-and-rerun)** - 失敗したテストのスナップショットを取り、再実行して、2 つの実行を並べて差分表示します。Nightwatch の再実行は `DEVTOOLS_RERUN_LABEL` を設定して設定ファイルを再起動し、そのテストに絞り込みます。検出可能な `nightwatch.conf.*` が必要で、ない場合はプラグインが警告を出し、再実行は利用できません
- **[マルチフレームワークサポート](/docs/devtools/wdio/multi-framework-support)** - 標準（mocha スタイル）および Cucumber/BDD ランナー
- **[コンソールログ](/docs/devtools/wdio/console-logs)** - ブラウザのコンソール出力をキャプチャして確認（`bidi: true` でリアルタイム）
- **[ネットワークログ](/docs/devtools/wdio/network-logs)** - API 呼び出しとネットワークアクティビティを監視
- **[メタデータ](/docs/devtools/wdio/metadata)** - ブラウザセッションごとのセッション capabilities、環境、タイミング
- **[TestLens](/docs/devtools/wdio/testlens)** - 任意のコマンドから、それを発生させたソース行へジャンプ
- **[セッションスクリーンキャスト](/docs/devtools/wdio/screencast)** - ブラウザセッションの連続した `.webm` 録画
- **[トレースモード](/docs/devtools/wdio/trace-mode)** - ポータブルな `trace.zip` を生成するヘッドレスキャプチャ（UI ウィンドウなし）

独自のオプションを持つ機能はスクリーンキャストのみです（完全な一覧は[スクリーンキャスト](#screencast)を参照）:

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## 制限事項 {#limitations}

Nightwatch は WebdriverIO ほど深いフレームワークフックを提供していないため、WDIO DevTools サービスとはいくつかの違いがあります:

| 制限事項 | 詳細 |
|-----------|--------|
| ネイティブのコマンドフックがない | Nightwatch には `beforeCommand` / `afterCommand` フックがありません。代わりにブラウザのプロキシラッパーを介してコマンドをインターセプトします。 |
| テストコンテキストが限定的 | `browser.currentTest` が提供するメタデータは WDIO ランナーのコンテキストより少なく、テスト名やファイルパスには追加のヒューリスティクスが必要です。 |
| フラットなスイートのネスト | Nightwatch は多重にネストされた `describe` ブロックをネイティブにサポートしていないため、プラグインは最大 2 階層までしか報告しません。 |
| 結果の取得が遅れる | テスト結果は `afterEach` で初めて確定され、テストの途中では取得できません。 |
| スクリーンキャストはポーリングモードのみ | WDIO（`browser.getPuppeteer()` による CDP プッシュ）や Selenium（`driver.createCDPConnection` による CDP プッシュ）と異なり、Nightwatch には安定した CDP への抜け道がないため、WebDriver のスクリーンショットエンドポイントをポーリングしてフレームを取得します。Nightwatch がサポートするすべてのブラウザで動作します。ポーリング間隔に比例した、フレームごとの小さなコストがかかります。 |
| テストごとのトレーススライス（BDD `describe/it`） | BDD インターフェースはプラグインのテストごとのフックをモジュールごとに 1 回しか発火しないため、`traceGranularity: 'test'` はセッション単位の 1 つのスライスにまとめられます。exports-object（mocha スタイル）と Cucumber インターフェースでは本当のテストごとのスライスが得られます。[テストごとのスライス](#per-test-slicing--the-bdd-describeit-caveat)を参照してください。 |
| リトライ対応の保持 | 確実に動作するのは `tracePolicy: 'retain-on-failure'` のみで、その他のリトライ対応ポリシーはこれにフォールバックします。 |
| 要素の待機ではポーリングが表示されない | `waitForElement*` の待機は、その下に何もネストされない 1 行として表示されます: Nightwatch は独自のトランスポートを通じて要素をポーリングするため、プラグインからは見えません。`waitUntil` の行には、その条件が発行したコマンドがネストされます。[待機](/docs/devtools/wdio/trace-mode#waits)を参照してください。 |
| 実行されなかった待機は失敗行になる | Nightwatch はすべてのコマンドを事前にキューに入れるため、失敗する `assert` の後ろにキューされた待機は実行されません。その行は、成功したように見えたまま残されるのではなく、テストの終了時に失敗（「did not run」）として閉じられます。 |
| 生成のみのトレースアーティファクト | テストごとの `screenshot` / `video` ファイルはトレース出力ディレクトリ（および `emitArtifactsManifest: true` の場合はマニフェスト）に書き出されますが、Allure にインライン添付はされません — Nightwatch にはライブの Allure 添付 API がないためです。 |

WebdriverIO DevTools サービスとの全体的な機能の同等性は、おおよそ **80〜90%** です。