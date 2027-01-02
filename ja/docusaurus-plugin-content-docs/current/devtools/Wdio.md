---
id: wdio
title: WebDriverIO DevTools
description: "WebdriverIO DevTools サービスをインストールして設定し、DOM リプレイ、スクリーンショット、ネットワークとコンソールのキャプチャ、スクリーンキャストを使ってテストをデバッグします。"
---

WebdriverIO テストをデバッグするための WebdriverIO サービスです。ライブダッシュボードと、各ステップのスクリーンショットに加え、ブラウザでは DOM、ネットワークリクエスト、コンソールを、ネイティブ Appium アプリでは要素ツリーを含む、再生可能なトレースファイルを提供します。また、各セッションのスクリーンキャストを録画し、ダッシュボードから単一のテストを再実行することもできます。

## インストール {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Node.js 22.23.4+、24.22.1+ または 26.15.1+ と、WebdriverIO v9 が必要です。

## 使い方 {#usage}

### テストランナー {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### スタンドアロン {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

WebDriver BiDi に対応したブラウザセッション（Chrome 114+、Firefox 130+）が必要で、WebdriverIO はこれを自動的に有効にします。Appium セッションでは、これを必要とするページキャプチャはスキップされます。Appium の capability ブロックで `'wdio:enforceWebDriverClassic': true` を設定してください（[モバイルテスト](/docs/devtools/mobile)を参照）。

## サービスオプション {#service-options}

```ts
services: [['devtools', options]]
```

| オプション | 型 | デフォルト | 説明 |
|---|---|---|---|
| `port` | `number` | `3000`（使用中の場合は空いているポートを使用） | DevTools UI サーバーが待ち受けるポート |
| `hostname` | `string` | `'localhost'` | DevTools UI サーバーがバインドするホスト名 |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | DevTools UI ウィンドウを開くために使用される capabilities |
| `warmReruns` | `boolean` | `true` | ダッシュボードからの再実行を、スペックファイルごとに開いたままにしたブラウザセッションで実行します（[インタラクティブなテストの再実行を参照](/docs/devtools/wdio/interactive-test-rerunning)） |
| `screencast` | `ScreencastOptions` | - | セッションのビデオ録画（[スクリーンキャストを参照](/docs/devtools/wdio/screencast)） |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` は DevTools UI を開きます。`trace` は UI を開かず、代わりにポータブルなアーティファクトを書き出します。[`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) は OpenTelemetry へのプッシュ用に、アーティファクトマニフェストのみを書き出します（[トレースモードを参照](/docs/devtools/wdio/trace-mode)） |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | トレースアーティファクトのレイアウト — 単一のアーカイブか、展開されたディレクトリか。`mode: 'trace'` の場合のみ適用されます |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | セッション / スペックファイル / テストごとに 1 つのトレース。`'test'` はそれぞれを `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` に書き出します。`mode: 'trace'` の場合のみ適用されます（[トレースモードを参照](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)） |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | どのトレースを保持するか。`traceGranularity: 'test'` と組み合わせて使用します。`mode: 'trace'` の場合のみ適用されます |
| `filmstrip` | `boolean` | `true` | プレーヤーでスムーズにスクラブ再生できるよう、密で連続的なスクリーンキャストのフィルムストリップをトレース*内に*記録します。密なフレームはアクションごとのフレームと並んで記録され、エクスポート時に間引かれてコンテンツアドレス化されます。スクリーンキャストレコーダー（Chrome では CDP プッシュ、それ以外ではポーリング）を実行します。ポーリングレコーダーは、コマンドまたはアクションごとのキャプチャがドライバーを占有している間はティックをスキップし（最新のフレームが 3 インターバル分古くなった時点でいずれにせよポーリングするため、最長の間隔はおよそ 3 インターバルとスクリーンショット 1 枚分です。クリック、タイピング、キャプチャ中にポーリングすることはありません）、アクションごとのキャプチャのスクリーンショットをフレームとして保持するため、ポーリングがテストの前にキューイングされることはありません。`mode: 'trace'` の場合のみ適用されます |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | ページで使用されたスタイルシートとフォントを保存し、プレーヤーがサイトからではなくアーカイブから再生できるようにします。`'none'` は何も保存しません。画像は常にサイトから再生されます。`mode: 'trace'` の場合のみ適用されます（[トレースモードを参照](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)） |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | テストごとのスクリーンショット。Allure にインラインで添付されます（`image/png`）。`mode: 'trace'` + `traceGranularity: 'test'` が必要です |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | テストごとのスクリーンキャストビデオ。指定されたポリシーに従って保持され、Allure にインラインで添付されます（`video/webm`）。`mode: 'trace'` + `traceGranularity: 'test'` が必要です |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json` を書き出します — 生成されたすべてのアーティファクトと各テストの状態を含む、レポーター/CI 向けの汎用インデックスです。設定に `@wdio/allure-reporter` が含まれている場合は自動的に有効になり、`otel` によって強制的に有効になります。ライブモードでは無視されます。テレメトリーモードでは常に書き出されます |
| `captureAssertions` | `boolean` | `true` | アサーションをトレースのアクション行としてキャプチャします — `node:assert` と、成功/失敗した `expect(...)` マッチャー。無効にするには `false` を設定します |
| `recordOrder` | `boolean` | `false` | 各ページが `fetch`/XHR の応答、タイマー、アニメーションフレーム、入力イベントを受け取った順序と、その中で各コマンドがどこに位置したかを記録します（コマンドごとに追加のページ呼び出しが 1 回発生します）。これは保存されたテストとトレースファイルに保持され、Replay network はその順序で再生します（[ページイベントの順序の記録を参照](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)） |
| `maskInputs` | `boolean` | `true` | 再生されたページ内のパスワードフィールドの値を `••••` に置き換え、パスワードフィールドに入力された内容と、`Authorization`、`Proxy-Authorization`、`Cookie`、`Set-Cookie` ヘッダーの値を、コマンド行、ネットワーク、コンソール、トレースから、ライブモードとトレースモードの両方で秘匿化します。`false` にすると両方が無効になります（[パスワードのマスキング](/docs/devtools/dashboard#password-masking)と[シークレットの秘匿化](/docs/devtools/dashboard#secret-redaction)を参照） |
| `maskSelectors` | `string[]` | `[]` | 再生されたページ内で、これらの CSS セレクターに一致するすべての要素のテキストと値、およびその内部のすべてもマスクします |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs` が秘匿化する入力済みパスワードに加えて、ダッシュボードとトレースが受け取るすべてのもの（コマンド行、コンソール、ネットワーク、DOM、ソース）で `••••` に置き換えられる値。`{ env: 'NAME' }` は起動時にその変数から値を読み取ります。4 文字未満の値は警告とともに無視されます（[シークレットの秘匿化を参照](/docs/devtools/dashboard#secret-redaction)） |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | トレースモードとテレメトリーモード用。ライブモードでは警告とともに無視されます。実行の終了時に、オプションのピア依存関係 `@wdio/opentelemetry` を介して、この実行のマニフェストを OpenTelemetry にプッシュします。`pushTimeoutMs` は実行がプッシュを待機する時間です（デフォルトは `30000`）。[OpenTelemetry](/docs/devtools/opentelemetry) を参照してください。 |

## テストツリー {#test-tree}

サイドバーには、各スペックのスイートとテスト（各 Cucumber フィーチャーのシナリオとステップ）が実行に合わせて一覧表示されます。これは WebdriverIO 9 と 10 で同じです。

- **リトライ。** リトライされたテストは 1 行で表示されます。次の試行が失敗した試行をその場で置き換え、行には最終試行の結果とリトライ回数が表示されます。`cucumberOpts.retry` でリトライされた Cucumber シナリオの場合、回数はシナリオに表示されます。失敗した試行も引き続き記録されるため、リトライを考慮する `tracePolicy` の値はそれを参照できます。
- **失敗した Cucumber フック。** フックはステップを失敗させないため、失敗した `BeforeAll` または `AfterAll` はそのフィーチャーの失敗した行として（`AfterAll` はシナリオの下に）表示され、失敗した `Before` または `After` はそのシナリオの失敗した行として、フックのエラーとともに表示されます。失敗した各フックはそれぞれ独立した行となり、同じフィーチャーまたはシナリオ上の同種のフックの中での位置（成功・失敗にかかわらず）がタイトルとして付けられます。最初のフックが成功した場合でも、2 番目の `After` フックは `After #2` となります。リトライされたシナリオが再実行されると、前回の試行で失敗したフックは、その試行の残りの部分とともにツリーから削除されます。Mocha と Jasmine のフックは、フレームワーク自体のレポートに任されます。

## ランタイムスナップショット {#runtime-snapshot}

このサービスは `browser.getSnapshot()` コマンドを追加します。このコマンドは、現在のページの AI が読み取り可能なアクセシビリティツリー（`text`）と、短い参照（`e1`、`e2`、…）からセレクターへの `elements` マップを返します:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

トレースモードのオーバーヘッドなしで、ライブページを直接読み取ります。ロケーターには常にポータブルな CSS / XPath が使用されるため、テキストロケーターはトレースプレーヤーの A11y タブに表示される WebdriverIO 方言のものと異なる場合があります。

## はじめに {#getting-started}

1. WebdriverIO テストを実行します
2. DevTools UI が外部ブラウザウィンドウで自動的に開きます
3. テストはリアルタイムの可視化とともにすぐに実行を開始します
4. ライブブラウザプレビュー、テストの進行状況、コマンドの実行を確認します
5. 最初の実行が完了したら、再生ボタンを使用して個々のテストやスイートを再実行します
6. 停止ボタンをクリックすると、いつでも実行中のテストを終了できます
7. ワークベンチのタブで、アクション、メタデータ、コンソールログ、ソースコードを確認します

## 機能 {#features}

WebDriverIO DevTools の機能を詳しく見てみましょう:

- **[インタラクティブなテストの再実行と可視化](/docs/devtools/wdio/interactive-test-rerunning)** - テストの再実行が可能なリアルタイムのブラウザプレビュー
- **[保存と再実行（比較）](/docs/devtools/wdio/preserve-and-rerun)** - 失敗したテストのスナップショットを取得して再実行し、2 つの実行の差分を並べて表示
- **[マルチフレームワークサポート](/docs/devtools/wdio/multi-framework-support)** - Mocha、Jasmine、Cucumber に対応
- **[コンソールログ](/docs/devtools/wdio/console-logs)** - ブラウザのコンソール出力をキャプチャして確認
- **[ネットワークログ](/docs/devtools/wdio/network-logs)** - API 呼び出しとネットワークアクティビティを監視
- **[メタデータ](/docs/devtools/wdio/metadata)** - ブラウザセッションごとのセッション capabilities、環境、タイミング
- **[TestLens](/docs/devtools/wdio/testlens)** - インテリジェントなコードナビゲーションでソースコードに移動
- **[セッションスクリーンキャスト](/docs/devtools/wdio/screencast)** - ブラウザセッションの自動ビデオ録画
- **[トレースモード](/docs/devtools/wdio/trace-mode)** - ポータブルな `trace.zip` アーティファクトを生成するヘッドレスのキャプチャ方式（UI ウィンドウなし）。`zip` と `ndjson-directory` の出力形式、セッション/スペック/テストごとの粒度、リトライを考慮した保持ポリシー、オプションの密な `filmstrip` をサポートし、すべてファーストパーティの `show-trace` プレーヤーで表示できます。`DEVTOOLS_CAPTURE_TIMING=1` はキャプチャ時間の内訳を報告します。[キャプチャコストの測定](/docs/devtools/wdio/trace-mode#measuring-capture-cost)を参照してください

## トレースプレーヤー {#trace-player}

`mode: 'trace'` で記録されたトレースは、ファーストパーティの `show-trace` プレーヤー（`npx show-trace path/to/trace.zip`）で開けます — DOM のタイムトラベル、A11y タブとピックロケーターの要素オーバーレイ、Copy-for-LLM 付きの Transcript タブ、Errors / Console / Network / Source タブ、そしてスクラブ可能なタイムライン（密なフィルムストリップ、Cucumber の Scenario → Step のネスト）を備えています。

詳しい手順とその他の互換ビューアーについては、**[トレースプレーヤー](/docs/devtools/trace-player)**ページを参照してください。

## Allure レポート {#allure-reporting}

設定に `@wdio/allure-reporter` が含まれている場合、トレースモードのアーティファクト（トレース zip に加え、`traceGranularity: 'test'` の場合はテストごとのスクリーンショットとビデオ）が Allure レポートに自動的に添付され、`emitArtifactsManifest` が自動的に有効になります。

添付の詳細とレポーターのステップ抑制オプションについては、**[Allure 連携](/docs/devtools/allure)**を参照してください。

## OpenTelemetry {#opentelemetry}

`otel` を設定すると、実行終了時に各テストの試行がスパンとして OpenTelemetry バックエンドにプッシュされます。`@wdio/opentelemetry`（オプションのピア依存関係）のインストールが必要で、トレースモードとテレメトリーモードで動作します。

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

コレクターの設定、リプレイリンク、CLI については [OpenTelemetry](/docs/devtools/opentelemetry) ページを参照してください。