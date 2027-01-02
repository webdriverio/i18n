---
id: reference
title: 設定リファレンス
description: "WebdriverIO、Selenium、Nightwatch の各アダプターにおける、ライブモードとトレースモードのすべての DevTools オプションとそのデフォルト値を確認できます。"
---

3 つのアダプターにわたるすべての DevTools オプションを一覧で示します。共通オプションは、どのアダプターでも**名前、型、デフォルト値**が同じです。動作や利用可否が異なる場合はその旨を記載しており、アダプター固有のオプションは別途掲載しています。Python アダプターはオプションオブジェクトを受け取りません。[Selenium](/docs/devtools/selenium#configuration-options) ページの Python タブを参照してください。各トレースオプションの詳しい説明については、[Trace Mode](/docs/devtools/wdio/trace-mode) ページのリンク先セクションを参照してください。

オプションは各アダプターが受け付ける方法で渡します:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## モードおよびライブモードのオプション {#mode--live-mode-options}

| オプション | 型 / 値 | デフォルト | 備考 |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` は DevTools UI ダッシュボードを開きます。`'trace'` はダッシュボードを開かずにポータブルなアーティファクトを書き出します。`'telemetry'` は OpenTelemetry へのプッシュ用に、アーティファクトマニフェストのみを書き出します。これらのモードは相互に排他的です。 |
| `port` | `number` | `3000`(使用中の場合は空いているポートを使用) | DevTools UI / バックエンドがバインドするポート。ライブモードのみ。 |
| `hostname` | `string` | `'localhost'` | サーバーがバインドするホスト名。ライブモードのみ。 |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | セッション全体の連続動画(`.webm`)。ライブモードのみ — トレースモードでは `video` を使用してください。メモリに保持するフレーム数の上限である `maxBufferFrames`(デフォルト `2000`)を含みます。[Screencast](/docs/devtools/wdio/screencast) を参照してください。 |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | DevTools UI ウィンドウを開く際に使用される capabilities。WebdriverIO、ライブモードのみ。 |
| `warmReruns` | `boolean` | `true` | ダッシュボードからの再実行を、スペックファイルごとに開いたままにしておくブラウザセッションで実行します。WebdriverIO、ライブモードのみ: ローカルランナーで単一の capability を使用する Mocha および Jasmine が対象です。[Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning) を参照してください。 |
| `recordOrder` | `boolean` | `false` | 各ページが `fetch`/XHR の応答、タイマー、アニメーションフレーム、入力イベントを受け取った順序と、各テストコマンドがその中のどこに位置したか(コマンドごとにページ呼び出しが 1 回追加されます)を記録し、保存されたテストおよびトレースファイルに保持します。ネットワークのリプレイはその順序で再生されます。Python アダプターでは `record_order` として指定します。[Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## マスキングのオプション {#masking-options}

ライブモードとトレースモードの両方に適用されます。対象となる範囲とならない範囲については [Password masking](/docs/devtools/dashboard#password-masking) を参照してください。

| オプション | 型 / 値 | デフォルト | 備考 |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | リプレイされるページ内のパスワードフィールドの値を `••••` に置き換え、さらにそこに入力された内容と、`Authorization`、`Proxy-Authorization`、`Cookie`、`Set-Cookie` ヘッダーの値を、コマンド行、ネットワーク、コンソール、トレースから秘匿化します。ライブモードとトレースモードの両方が対象です。`false` にすると両方が無効になります([Password masking](/docs/devtools/dashboard#password-masking) および [Secret redaction](/docs/devtools/dashboard#secret-redaction) を参照) |
| `maskSelectors` | `string[]` | `[]` | リプレイされるページ内で、これらの CSS セレクターに一致するすべての要素のテキスト、値、テキストを含む属性、およびその要素内のすべてもマスクします。 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs` が秘匿化する入力済みパスワードに加えて、ダッシュボードとトレースが受け取るすべての内容(コマンド行、コンソール、ネットワーク、DOM、ソース)で `••••` に置き換えられる値。`{ env: 'NAME' }` は開始時にその変数から値を読み取ります。4 文字未満の値は警告とともに無視されます([Secret redaction](/docs/devtools/dashboard#secret-redaction) を参照) |

## トレースモードのオプション {#trace-mode-options}

`mode: 'trace'` の場合にのみ適用されます。

| オプション | 型 / 値 | デフォルト | 詳細 |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | 単一のアーカイブか、展開されたディレクトリか。[Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | セッション / スペックファイル / テストごとに 1 つのトレース。テストごとのスクリーンショット/動画および Allure へのインライン添付には `'test'` が必要です。[Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | どのトレースを保持するか。`traceGranularity: 'test'` と組み合わせて使用します。[Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | スムーズなスクラブのために、高密度で連続したスクリーンキャストをトレースに記録します。`false` の場合はアクションごとに 1 フレームを記録します。エクスポート時に、少なくとも 100 ms 間隔、最大約 600 フレームに間引かれます。CDP がない場合、レコーダーはスクリーンショットをポーリングし、ドライバーがビジーな間はそのティックをスキップします。[Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | ページで使用されたスタイルシートとフォントを保存し、リプレイ時にサイトから読み込まないようにします。画像は常にサイトから読み込まれます。リソースあたり 1 MiB、アーカイブあたり 8 MiB が上限です。[Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | テストごとのスクリーンショット(`traceGranularity: 'test'` が必要)。WebdriverIO と Selenium では Allure にインラインで添付されます。Nightwatch では生成のみです。[Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | テストごとの動画スライス(`traceGranularity: 'test'` が必要。エンコードには `PATH` 上の `ffmpeg` が必要)。WebdriverIO と Selenium では Allure にインラインで添付されます。Nightwatch では生成のみです。[Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json` を書き出します。Allure レポーターが検出されると自動的に有効になります(Nightwatch ではオプトイン)。テレメトリーモードでは常に書き出されます。WebdriverIO では `otel` により強制的に有効になります。[Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | `node:assert`(およびサポートされている場合はフレームワークの `expect` マッチャー)をトレースアクションとしてキャプチャします。[Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## WebdriverIO 専用 {#webdriverio-only}

| オプション | 型 / 値 | デフォルト | 備考 |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | トレースモードとテレメトリーモード。ライブモードでは警告とともに無視されます。アーティファクトマニフェストを強制的に有効にします。オプションのピア依存関係 `@wdio/opentelemetry` を介して、実行終了時に実行のマニフェストを OpenTelemetry にプッシュします。`pushTimeoutMs`(デフォルト `30000`)は待機時間の上限を設定します。[OpenTelemetry](/docs/devtools/opentelemetry) |

## Selenium 専用(JavaScript) {#selenium-only-javascript}

| オプション | 型 / 値 | デフォルト | 備考 |
|---|---|---|---|
| `openUi` | `boolean` | `true` | ダッシュボードウィンドウを自動的に開きます。CI では `false` に設定してください。 |
| `headless` | `boolean` | `false` | テストブラウザをヘッドレス(`--headless=old`)で実行します。ダッシュボードウィンドウには影響しません。 |
| `rerunCommand` | `string` | 自動 | テストごとの再実行に使うコマンドテンプレート。`{{testName}}` が置換されます。省略した場合はランナーの argv から導出されます。 |

## Nightwatch 専用 {#nightwatch-only}

| オプション | 型 / 値 | デフォルト | 備考 |
|---|---|---|---|
| `bidi` | `boolean` | `false` | WebDriver BiDi によるキャプチャ(コンソール + JS 例外 + ネットワーク)をオプトインで有効にします。capabilities で `webSocketUrl: true` が必要です。WebdriverIO と Selenium では BiDi は自動的にアタッチされます。[Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in) を参照してください。 |

## アダプターごとの違い {#per-adapter-differences}

一部のトレース機能は特定のアダプターで制限されます — 全体像については [cross-framework support matrix](/docs/devtools/cross-framework) を参照してください。主なものは次のとおりです:

- **Nightwatch のリトライを考慮した保持** — 確実に動作するのは `retain-on-failure` のみです。その他の `tracePolicy` の値はこれにフォールバックします。
- **Nightwatch の BDD `describe/it`** — `traceGranularity: 'test'` はセッション単位の 1 つのスライスにまとめられます。
- **Nightwatch の Allure 添付** — テストごとの `screenshot`/`video` は生成のみ(ファイル + マニフェスト)で、インラインでは添付されません。