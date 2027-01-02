---
id: debug-webdriverio-tests
title: WebdriverIO テストのデバッグ
description: "DevTools で各ステップのページ、スクリーンショット、ネットワークリクエスト、コンソール出力を再生し、WebdriverIO テストがローカルマシンで、あるいは CI でのみ失敗する原因を突き止めます。"
---

失敗した WebdriverIO テストは、どのコマンドやアサーションが失敗したかは教えてくれますが、その瞬間にページがどのように見えていたか、どのリクエストが失敗したか、ブラウザコンソールに何が出力されていたかまでは教えてくれません。[WebdriverIO DevTools](/docs/devtools) は、すべてのコマンドについてそれらをすべて記録します。**ライブモード**を使うと、失敗するテストを観察し、各ステップを調査して、ローカルマシンで再実行できます。**トレースモード**を使うと、CI でのすべての失敗について再生可能なファイルを保存できます。Mocha、Jasmine、Cucumber に対応しており、デスクトップおよびモバイルブラウザ、さらに Appium アプリでも動作します。ネイティブアプリにはページやブラウザコンソールがないため、DevTools は代わりに各ステップのスクリーンショットと要素ツリーを記録します。詳しくは [Mobile Testing](/docs/devtools/mobile) を参照してください。

## DevTools のセットアップ {#set-up-devtools}

サービスをインストールします：

```sh
npm install @wdio/devtools-service --save-dev
```

設定に追加します：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

このサービスには、Node.js 22.23.4 以上、24.22.1 以上、または 26.15.1 以上と、WebDriver BiDi を使用するブラウザセッション（Chrome 114 以上、Firefox 130 以上）が必要です。WebDriver BiDi は WebdriverIO が自動的に有効にします。すべてのオプションは [WebdriverIO DevTools](/docs/devtools/wdio) ページに記載されています。

## ローカルマシンで失敗するテストをデバッグする {#debug-a-failing-test-on-your-machine}

失敗する spec を実行します：

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

DevTools ダッシュボードが新しいブラウザウィンドウで開き、テストの実行に合わせて内容が表示されていきます。実行が終了したら：

1. サイドバーで失敗したテストを選択します。**Actions** リストには、そのテストのコマンドが実行順に表示され、失敗したコマンドにはマークが付いています。
2. コマンドを選択します。ブラウザペインにはそのコマンド実行後のページが表示されるため、期待していた要素が存在していたのか、非表示だったのか、他の要素に覆われていたのかを確認できます。
3. 下部のタブを使って原因を特定します：

| 知りたいこと | 確認する場所 |
| --- | --- |
| エラーと、それを発生させた行 | **Errors**、次に **Source** でテストコードを確認 |
| 選択したコマンドがどの引数で呼び出され、何を返したか | **Log** |
| API 呼び出しが失敗したか、予期しない値を返したか | **Network**、次にリクエストを選択してヘッダー、ステータス、タイミングを確認 |
| アプリがエラーをログに出力したか、例外をスローしたか | **Console** |

4. テストまたはアプリを修正し、テストの行にある ▶ をクリックして、そのテストだけを再実行します。再実行では新しいテストプロセスが起動するため、編集後のコードが実行され、結果は同じウィンドウにストリーミングされます。

代わりにテストの特定の時点で停止し、コマンドを手動で試したい場合は、[`browser.debug()`](/docs/debugging#the-debug-command) を使用してください。

## ローカルでは成功するが CI で失敗するテストをデバッグする {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI にはダッシュボードを開く画面がないため、代わりにトレースを記録します。CI でのみトレースモードに切り替え、失敗したテストのみを保持するようにします：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

各ワーカーの終了時に、サービスは保持したすべてのトレースのパスを出力します：

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

トレースは WebdriverIO 設定ファイルと同じ場所にある `test-results/` フォルダ、または `outputDir` を設定している場合はその中に書き込まれます。成功したテストは何も書き込まないため、すべて成功した実行ではアップロードするものは残りません。このフォルダをビルドアーティファクトとしてアップロードしてください。GitHub Actions の場合：

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

トレースを開くには、アーティファクトをダウンロードして解凍し、次を実行します：

```sh
npx show-trace test-results/
```

[トレースプレーヤー](/docs/devtools/trace-player)は、すべてのテストを結果とともに一覧表示し、失敗したテストを先頭に表示します。ダッシュボードと同じタブに加えて、DOM タイムトラベル、動作するセレクターをコピーするための **A11y** タブ、そして実行全体をスクラブできるフィルムストリップを備えています。何もインストールせずにトレースを開くには、フォルダを [trace.webdriver.io](https://trace.webdriver.io) にドロップしてください。ファイルはブラウザタブ内で読み込まれ、どこにもアップロードされません。

トレースでは、パスワードフィールドと `Authorization`、`Cookie`、`Set-Cookie` ヘッダーがデフォルトでマスクされます。API トークンなどその他の値については、トレースを共有する前に [`secrets`](/docs/devtools/dashboard#secret-redaction) オプションを追加してください。

## 不安定なテストをデバッグする {#debug-a-flaky-test}

不安定な（flaky）テストは、ある実行では失敗し、次の実行では成功します。2 つのログを並べて読むのではなく、2 つの実行を比較しましょう。

ローカルマシンでは、失敗したテストの行にカーソルを合わせ、▶ の隣にあるバグと再生のアイコンをクリックします。[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) は失敗した実行を保持したままテストを再実行し、両方の実行をコマンドごとに揃えた **Compare** タブを開きます。両者が最初に異なるコマンドが、アサーションの期待値と実際の値とともにハイライトされます。

CI では、失敗したテストを 1 回リトライし、前のセクションのポリシーを変更して、リトライが必要だったすべてのテストも保持するようにします：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

各試行はそれぞれ独自のフォルダに書き込まれます。たとえば、最初の試行は `test-results/login_e2e-logs-in-chrome/trace.zip`、リトライは `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` となるため、失敗した試行と成功した試行を並べて開くことができます。`specFileRetries` で設定したリトライは新しいワーカーで実行されるため、リトライとして追跡されません。フレームワーク自体のリトライ（`mochaOpts.retries` または `cucumberOpts.retry`）を使用してください。その他のポリシーは [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) に記載されています。

## 失敗をコーディングエージェントに渡す {#hand-a-failure-to-a-coding-agent}

すべてのトレースには `transcript.md` が含まれています。これは、テストのコマンドをセレクター、値、エラーとともにまとめた Markdown のサマリーです。エージェントに失敗したテストのフォルダを指定し、まず `transcript.md` を読むよう依頼するか、プレーヤーの **Transcript** タブで **Copy** をクリックして、トランスクリプトと失敗時のエラーをチャットに貼り付けてください。`traceFormat: 'ndjson-directory'` を設定すると、エージェントが解凍せずに読めるプレーンなファイルとしてトレースが書き込まれます。その他のセットアップについては [AI Agents](/docs/ai-agents) を参照してください。

## トラブルシューティング {#troubleshooting}

**失敗した実行の後に `test-results/` が空になっている。** 上記の設定がトレースモードを選択するよう、ジョブが `CI` を設定した状態で実行されていることを確認し、出力に `DevTools trace saved to` という行があるか探してください。`tracePolicy: 'retain-on-failure'` の場合、一度失敗した後にリトライで成功したテストは成功としてカウントされ、保持されません。保持するには `'retain-on-failure-and-retries'` を使用してください。

**ネイティブアプリで Network タブが空になっている。** ネイティブアプリにはリクエストを読み取るページがなく、Appium は WebDriver BiDi を提供しません。[Native app network](/docs/devtools/mobile#native-app-network) で説明されているように、appium-interceptor プラグインを使ってアプリの通信をキャプチャしてください。このプラグインは Appium 3 を使用する Android で動作します。Appium セッションでは、capability ブロックに `'wdio:enforceWebDriverClassic': true` も設定してください。

## 次のステップ {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode)：粒度、保持、スクリーンショット、動画を含む、すべてのトレースオプション。
- [Trace Player](/docs/devtools/trace-player)：プレーヤーのタブ、キーボードショートカット、共有可能なリンク。
- [Mobile Testing](/docs/devtools/mobile)：Android および iOS での Appium テストのデバッグ。
- [Allure Integration](/docs/devtools/allure)：Allure レポートへのトレースの添付。
- [Debugging](/docs/debugging)：`browser.debug()`、IDE のブレークポイント、プロファイリング。