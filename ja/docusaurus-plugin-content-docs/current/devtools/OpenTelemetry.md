---
id: opentelemetry
title: OpenTelemetry
description: "@wdio/opentelemetry を使用して、DevTools のテスト結果をスパンとして OpenTelemetry バックエンドに送信し、各試行のトレース zip へのリプレイリンクを付与します。"
---

`@wdio/opentelemetry` は、テスト結果を OTLP 経由で OpenTelemetry バックエンドに送信し、他のテレメトリと並べて確認できるようにします。各テスト試行は 1 つのスパンになります。トレース zip を使用すると、最終試行の各アクションが子スパンになります。zip はお使いのバケットに保存されたままで、スパン上のリプレイリンクから [Trace Player](/docs/devtools/trace-player) で開くことができます。

このパッケージは標準の OTLP/HTTP でエクスポートするため、任意の OTLP バックエンドで動作します。サンプルスタックでは Grafana と Tempo を使用しています。

## インストール {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` は `@wdio/devtools-service` のオプショナルな peer 依存関係で、バージョン範囲は `>=1.0.0 <2` です。`otel` オプションには `@wdio/devtools-service` 11.5.0 以降が必要です。`@wdio/opentelemetry` がない状態で `otel` を設定すると、`otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` がログに出力され、実行はそのまま続行されます。

## WebdriverIO {#webdriverio}

サービスオプション `otel` を設定します。`mode: 'trace'` と `mode: 'telemetry'` で動作します。

```ts title="wdio.conf.ts"
process.env.DEVTOOLS_RUN_ID ??= `local-${Date.now()}`

export const config = {
    // ... your existing config ...
    services: [['devtools', {
        mode: 'trace',
        traceGranularity: 'test',
        otel: {
            artifactBaseUrl: `https://bucket.example/traces/${process.env.DEVTOOLS_RUN_ID}`,
            traceZips: true
        }
    }]]
}
```

| オプション | 型 | デフォルト | 備考 |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | トレース zip の配信元となるベース URL。[リプレイリンク](#replay-links)を参照してください。 |
| `traceZips` | `boolean` | `false` | 各テストのトレース zip を読み込み、そのアクションを子スパンとして送信します。読み込むアクションを持つのはテストごとの zip（`traceGranularity: 'test'`）のみです。 |
| `pushTimeoutMs` | `number` | `30000` | 実行が送信を待機する時間。 |

- 送信は実行の終了時に `wdio` ランチャー内で行われます。`OTEL_*` 変数はワーカーではなく、`wdio` を実行するプロセスに設定してください。
- `otel` を設定すると、アーティファクトマニフェストが強制的に有効になります。`emitArtifactsManifest: false` の場合、サービスは `emitArtifactsManifest: false is ignored because otel is set` と警告し、それでもマニフェストを書き出します。
- 送信が完了すると、実行は次の 1 行を出力します：`[devtools] pushed N test(s) from M manifest(s) across K run(s)`。
- 送信の失敗やタイムアウトは警告としてログに出力されるだけです。実行の終了コードは変わりません。
- `mode: 'live'` ではこのオプションは無視され、`otel is ignored in live mode; use trace or telemetry` という警告が出ます。

### テレメトリモード {#telemetry-mode}

`mode: 'telemetry'` はアーティファクトマニフェストを書き出し、zip は書き出しません。試行ごとにルートスパンが作成されますが、アクションスパンや `devtools.failed_action` はありません。結果だけが必要な場合に使用してください。このモードでは `traceZips` は効果がなく、サービスは `telemetry mode writes no zips, so otel.traceZips has no effect` と警告します。

## コレクターの設定 {#configure-the-collector}

コレクターは標準の OpenTelemetry 変数で設定し、`process.env` から読み込まれます：

| 変数 | 意味 |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | ベース URL。スパンはその配下の `/v1/traces` に送信されます。 |
| `OTEL_EXPORTER_OTLP_HEADERS` | トークンなどの認証ヘッダー。CI のシークレットで管理してください。 |
| `OTEL_SERVICE_NAME` | サービス名。デフォルトは `devtools-tests`。 |
| `OTEL_RESOURCE_ATTRIBUTES` | カンマ区切りの `key=value` ペア。例：`deployment.environment.name=staging`。 |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

GitHub Actions と GitLab CI では、パイプラインとブランチがリソース属性として自動的に追加されます。

`DEVTOOLS_RUN_ID` は実行をグループ化します。1 つの実行のすべてのスパンは同じ `devtools.run.id` を持ちます。安定した値にするには、CI の実行 ID を設定してください。上記のスニペットは、未設定の場合にのみ値を補完します。

実行を開始するプロセスに `TRACEPARENT` 変数がある場合（CI ジョブが設定することがあります）、各試行は CI スパンの子としてそのトレースに参加し、ジョブ全体が 1 つのトレースになります。無効な `TRACEPARENT` はログに出力されて無視されます。

## Nightwatch と Selenium {#nightwatch-and-selenium}

どちらにも `otel` オプションはありません。実行中にマニフェストを記録し、その後 CLI で送信します。

1. モードを設定します。`telemetry` はマニフェストのみを書き出します。`trace` は zip とマニフェストを書き出します。
   - Nightwatch：`globals: nightwatchDevtools({ mode: 'telemetry' })`。トレースモードでは `emitArtifactsManifest: true` を設定してください。このモードではマニフェストはオプトインです。アクションスパンを得るには、Cucumber では `traceGranularity: 'test'` も必要です。`describe`/`it` と exports オブジェクト形式のテストはデフォルトの粒度のままにしてください。これらのテストにはルートスパンのみが作成されます。Nightwatch はこれらのテストごとのフックをモジュールごとに 1 回しか実行しないため、`'test'` では最初のテストをキーとする 1 つのスライスしか書き出されません。
   - Selenium：`@wdio/selenium-devtools` の `DevTools.configure({ mode: 'telemetry' })`。トレースモードでは、Allure ランタイムがマニフェストを有効にしない限り、`traceGranularity: 'test'` と `emitArtifactsManifest: true` を設定してください。
2. 実行後に送信します。シェルが展開できるように、glob はクォートで囲まないでください：

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

この glob は以前の実行で `test-results/` に残されたマニフェストも拾い、`--run-id` はそれらを今回の実行として再ラベル付けします。実行前に `test-results/` をクリアしてください。

| フラグ | 意味 |
|---|---|
| `--artifact-base-url <url>` | zip の配信元となるベース URL。[リプレイリンク](#replay-links)を参照してください。 |
| `--run-id <id>` | すべてのスパンに付与する実行 ID。デフォルト：各マニフェストの `runId`、なければ警告付きで `sessionId`。 |
| `--trace-zips` | 各テストの最終試行の zip を読み込み、そのアクションを子スパンとして送信します。 |
| `--console-messages` | コンソールの警告とエラーをスパンイベントとして送信します。`--trace-zips` が必要です。 |
| `--ignore-parent-sampling` | サンプリングされていない `TRACEPARENT` の下で記録されたマニフェストも送信します。 |
| `--dry-run` | エクスポートせずにスパンを stdout に出力します。コレクターは不要です。 |

読み込めない、または無効なマニフェストがあると、何もエクスポートされる前に送信全体が停止し、CLI は 0 以外の終了コードで終了します。

## リプレイリンク {#replay-links}

`test-results/` をフォルダ構造を保ったままバケットにアップロードしてください。zip の `devtools.artifact.url` は、ベース URL にマニフェストのフォルダからの zip の相対パスを付加したものです。ベースに含まれるクエリ（コンテナ全体の SAS トークンなど）は、すべてのリンクに残ります。`devtools.artifact.url` が付与されるのは最終試行のみです。

送信はディスクから zip を読み込むため、アップロードを待ちません。リプレイはホストされたプレーヤーで zip を開きます：`https://trace.webdriver.io/?trace=<zip URL>`。プレーヤーは `https:` の zip のみを開くことができ、バケットは匿名の `GET` とプレーヤーのオリジンからの CORS を許可している必要があります。ローカルの `http` バケットの場合は、zip をダウンロードして [Trace Player](/docs/devtools/trace-player) にドロップしてください。

:::warning
ベース URL のクエリは、すべての `devtools.artifact.url` 属性にエクスポートされます。コンテナスコープのトークンを使用し、ベースにはなり得ないオブジェクト単位の事前署名 URL は決して使用しないでください。送信処理は独自のマスキングを行いません。スパンのテキストがマスクされるのは、マニフェストと zip で `maskInputs` と `secrets` がすでに対象としていた箇所のみです。エクスポートされるのは、失敗したテストと失敗したアクションのメッセージ、すべてのアクションのタイトルとセレクター（`traceZips` / `--trace-zips` 使用時）、失敗したリクエストのパス、コンソールのテキスト（`--console-messages` 使用時）です。バケットにアクセスできる人は誰でも、認証情報なしでその zip をダウンロードできます。zip には実行中に入力・表示された内容が含まれており、`maskInputs` と `secrets` は対象とする範囲のみをマスクします（[シークレットのマスキング](/docs/devtools/dashboard#secret-redaction)）。
:::

## ローカルで試す {#try-it-locally}

devtools リポジトリの [o11y サンプル](https://github.com/webdriverio/devtools/tree/main/examples/o11y)でスタック全体を実行できます。そのフォルダで次を実行します：

```sh
docker compose up -d
```

`localhost` ではなく `127.0.0.1` を使用してください。ポートは次のとおりです：

- Grafana：`127.0.0.1:3001`
- OTLP：`127.0.0.1:4317`（gRPC）、`127.0.0.1:4318`（HTTP）
- バケット S3 API：`127.0.0.1:9000`（`devtools` / `devtools-secret`、ローカル使用のみ）

「WebdriverIO DevTools - Test Results」ダッシュボードを開きます。パネルは、Results by status、Test executions、Failures、Flaky（プロセス内リトライのみ）、Executions by status、p95 test duration、Top failing actions、Failing test traces（Tempo）、Test results です。Replay 列は `player_base` 変数で zip を開きます。この変数のデフォルトは `https://trace.webdriver.io` です。Flaky パネルは、タイトルと説明ではプロセス内のみとなっていますが、実際には `specFileRetries` による再実行も含め、リトライ後に成功したすべてのテストをカウントします。ダッシュボードの時間範囲はテストを実行した時間帯に設定してください。デフォルトは直近 6 時間です。

## トラブルシューティング {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`：パッケージをインストールしてください。[インストール](#install)を参照してください。
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`：`pushTimeoutMs` を増やすか、コレクターを確認してください。送信を再実行すると、全件が再送されます。
- `[devtools] OpenTelemetry push failed: ...`：`otel` オプションによる送信が例外を投げました。原因を修正して、テスト実行をやり直してください。
- `wdio-otel: export failed: ...`：CLI がスパンをエクスポートできず、コレクターがバッチを受け付けませんでした。コレクターを修正して、送信を再実行してください。
- `Could not open the trace URL: Only https URLs can be opened`：zip が `http` バケット上にあります。`https` バケットを使用するか、zip をローカルにダウンロードしてください。

## リファレンス {#reference}

属性の一覧は[パッケージの README](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes)にあります。実行をクエリする際に特に役立つキーは次のとおりです：

- `devtools.run.id`：実行。1 つの実行につき 1 つの値。
- `test.case.result.status`：`pass`、`fail`、`skipped`、または試行の状態。
- `devtools.failed_action`：最終試行で最初に失敗したアクションのキー。`--trace-zips` が必要です。
- `devtools.artifact.url`：リプレイ用 zip のリンク。最終試行のみ。

リトライされたテストには、試行ごとに 1 つのルートスパンがあります。1 回としてカウントするには、`devtools.test.final_attempt=true` でフィルタリングしてください。

トレースの内容については [Trace Mode](/docs/devtools/wdio/trace-mode) を参照してください。すべてのオプションについては [Reference](/docs/devtools/reference) を参照してください。