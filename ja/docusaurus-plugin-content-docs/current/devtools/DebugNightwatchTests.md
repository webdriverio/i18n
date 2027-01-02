---
id: debug-nightwatch-tests
title: Nightwatch テストのデバッグ
description: "Nightwatch.js テストを変更することなく、各コマンドのページ、スクリーンショット、ネットワークリクエスト、コンソール出力をローカルマシンや CI 上で再生してデバッグします。"
---

失敗した Nightwatch テストからは、どのコマンドやアサーションが壊れたかはわかりますが、その時点でページがどのように見えていたか、どのリクエストが失敗したか、ブラウザコンソールに何が出力されていたかはわかりません。[WebdriverIO DevTools](/docs/devtools) は、Nightwatch の設定に 1 つエントリを追加するだけで、テストファイルを変更することなく、すべての Nightwatch コマンドについてそれらの情報を記録します。**ライブモード**を使えば、失敗したテストをローカルマシンで観察し、各ステップを調査して再実行できます。**トレースモード**を使えば、CI での失敗を再生可能なファイルとして保存できます。Nightwatch の `describe`/`it` インターフェースと exports-object インターフェース、そして Cucumber に対応しており、デスクトップブラウザ、モバイルブラウザ、Appium アプリで動作します。ネイティブアプリにはページやブラウザコンソールがないため、DevTools は代わりに各ステップのスクリーンショットと要素ツリーを記録します。詳しくは [モバイルテスト](/docs/devtools/mobile) を参照してください。

## DevTools のセットアップ {#set-up-devtools}

アダプターをインストールします:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

設定に `globals` として追加します:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` により、アダプターは Chrome からネットワークリクエストを読み取れるようになります。`webSocketUrl: true` により、各ページ自身のスクリプトが実行される前にページレコーダーを読み込めるため、ナビゲーション直後でも再生されるページが正確になります。アダプターには Node.js 22.23.4 以上、24.22.1 以上、または 26.15.1 以上と、Nightwatch 3 以降が必要です。Cucumber を使用する場合は、[Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) ページに示されているとおり、そのフックも登録してください。

テストはそのままで構いません。以下は通常の Nightwatch テストです:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## ローカルマシンで失敗したテストをデバッグする {#debug-a-failing-test-on-your-machine}

失敗するテストを実行します:

```sh
npx nightwatch tests/login.js
```

DevTools ダッシュボードが新しいブラウザウィンドウで開き、テストの実行に合わせて内容が表示されていきます。テスト終了後も結果を確認できるよう実行は開いたままになります。終了するにはダッシュボードウィンドウを閉じてください。その後:

1. サイドバーで失敗したテストを選択します。**Actions** リストには実行順にコマンドが表示され、失敗したコマンドにはマークが付いています。
2. コマンドを選択します。ブラウザペインにはそのコマンド実行後のページが表示されるため、期待した要素が存在したのか、非表示だったのか、他の要素に覆われていたのかを確認できます。
3. 下部のタブを使って原因を探します:

| 知りたいこと | 確認する場所 |
| --- | --- |
| エラーと、それを発生させた行 | **Errors**、次に **Source** でテストコードを確認 |
| 選択したコマンドが何を引数に呼ばれ、何を返したか | **Log** |
| API 呼び出しが失敗したか、予期しない値を返したか | **Network**、次にリクエストを選択してヘッダー、ステータス、タイミングを確認 |
| アプリがエラーをログ出力したか、例外をスローしたか | **Console** |

4. テストまたはアプリを修正し、テストの行にある ▶ をクリックしてそのテストだけを再実行します。再実行では設定を使って Nightwatch が再度起動されるため、編集後のコードが実行され、結果は同じウィンドウに報告されます。

`browser.assert` および `browser.verify` のチェック（`.not` を含む）は、それぞれ独立した行として、期待値と実際の値とともに表示されます。

## ローカルでは成功するが CI で失敗するテストをデバッグする {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI にはダッシュボードを開く画面がないため、代わりにトレースを記録します。CI でのみトレースモードに切り替えます:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

これにより、ブラウザセッションごとに 1 つのトレースが、テストと同じ階層の `test-results/` フォルダーに書き出されます。Cucumber シナリオと exports-object インターフェースでは、テストごとに 1 つのトレースを書き出し、失敗したものだけを保持することができます:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

`describe`/`it` インターフェースでは、Nightwatch はテストの開始をファイルごとに 1 回しか通知しないため、テスト単位のトレースはファイル全体をカバーし、最初のテストの名前が付けられます。この場合は、デフォルトのセッションごとに 1 つのトレースのままにしてください。

フォルダーをビルドアーティファクトとしてアップロードします。GitHub Actions の場合:

```yaml title=".github/workflows/test.yml"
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

トレースを開くには、アーティファクトをダウンロードして解凍し、次を実行します:

```sh
npx show-trace test-results/
```

[トレースプレイヤー](/docs/devtools/trace-player) は、すべてのトレースを結果とともに一覧表示し、失敗したものを先頭に並べます。ダッシュボードと同じタブに加え、DOM タイムトラベル、**A11y** タブと要素オーバーレイ（Nightwatch コマンドに貼り付けられる CSS ロケーターをコピーできます）、そして実行全体をスクラブできるフィルムストリップを備えています。何もインストールせずにトレースを開くには、フォルダーを [trace.webdriver.io](https://trace.webdriver.io) にドロップしてください。ファイルはブラウザタブ内で読み込まれ、どこにもアップロードされません。

トレースでは、パスワードフィールドと `Authorization`、`Cookie`、`Set-Cookie` ヘッダーがデフォルトでマスクされます。API トークンなどその他の値については、トレースを共有する前に [`secrets`](/docs/devtools/dashboard#secret-redaction) オプションを追加してください。

## 不安定なテストをデバッグする {#debug-a-flaky-test}

不安定な（flaky）テストは、ある実行では失敗し、次の実行では成功します。2 つのログを並べて読むのではなく、2 つの実行を比較しましょう。

ローカルマシンでは、失敗したテストの行にカーソルを合わせ、▶ の隣にあるバグと再生のアイコンをクリックします。[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) は失敗した実行を保持したままテストを再実行し、両方の実行をコマンド単位で並べた **Compare** タブを開きます。両者が最初に異なるコマンドが、アサーションの期待値と受信値とともにハイライトされます。

CI では、Nightwatch の `--retries` はアダプターに通知せずに同じ実行内でテストを再実行するため、テストがリトライを必要としたという理由だけでトレースを保持することはできません。失敗した後に成功したテストは、成功として扱われます。CI で不安定なテストを捕捉するには、調査対象の実行ですべてのトレースを保持してください。つまり、上記の最初の CI 設定のように `tracePolicy` を省略し、トレースモードがすべてを保持するようにします。

## 失敗をコーディングエージェントに渡す {#hand-a-failure-to-a-coding-agent}

すべてのトレースには `transcript.md` が含まれています。これは、テストのコマンドをセレクター、値、エラーとともにまとめた Markdown 形式のサマリーです。エージェントに失敗したテストのトレースを指定し、まず `transcript.md` を読むよう依頼するか、プレイヤーの **Transcript** タブで **Copy** をクリックして、トランスクリプトと失敗したエラーをチャットに貼り付けてください。

## トラブルシューティング {#troubleshooting}

**Network タブが空になる。** セットアップで示したとおり、`desiredCapabilities` に `'goog:loggingPrefs': { performance: 'ALL' }` を追加してください。コンソールメッセージとネットワークリクエストをリアルタイムで取得するには、ケイパビリティに `webSocketUrl: true` を設定したうえで、`nightwatchDevtools()` に `bidi: true` も渡してください。

**ログに `Could not find nightwatch config` と `test rerun will be unavailable` と表示される。** ▶ ボタンと Preserve & Rerun ボタンは設定ファイルを使って Nightwatch を再起動するため、アダプターがそのファイルを見つける必要があります。アダプターは `--config`（または `-c`）で渡されたファイルを使用し、指定がない場合は現在のフォルダーまたはその上位フォルダーにある最初の `nightwatch.conf.*` を使用します。`--config` を渡すか、設定ファイルと同じフォルダーまたはその配下のフォルダーから Nightwatch を実行してください。

**テスト終了後も実行が終わらない。** ライブモードでは、ダッシュボードウィンドウを閉じるまで実行が待機します。Ctrl+C を押すとウィンドウを開いたまま実行を終了できます。CI ではトレースモードを使用してください。

## 次のステップ {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): すべてのオプション、Cucumber のセットアップ、スクリーンキャスト、BiDi キャプチャ。
- [トレースモード](/docs/devtools/wdio/trace-mode): トレースに含まれる内容と、粒度および保持の仕組み。
- [トレースプレイヤー](/docs/devtools/trace-player): プレイヤーのタブ、キーボードショートカット、共有可能なリンク。
- [モバイルテスト](/docs/devtools/mobile): Android および iOS での Appium テストのデバッグ。