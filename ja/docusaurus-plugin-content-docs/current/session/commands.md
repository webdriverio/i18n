---
id: session-commands
title: wdio session コマンド
description: open から doctor、skill まで、wdio session のすべてのアクションとフラグ。
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

`wdio session` のすべてのアクションです。グローバルフラグはすべてのアクションに適用されます。同じ内容は `npx wdio session <action> --help` でも表示されます。[WebdriverIO Session](/docs/session) セクションの他のページでは、[ターゲット](/docs/session/targets)、[スナップショット](/docs/session/snapshots)、[`exec`](/docs/session/exec)、[エクスポート](/docs/session/export)、[デバッグ](/docs/session/debug)について説明しています。

```sh
npx wdio session <action> [arguments] [flags]
```

## グローバルフラグ {#global-flags}

| フラグ | 説明 |
| --- | --- |
| `-s, --session` | セッション名（環境変数 WDIO_SESSION、デフォルトは "default"） |
| `--json` | 1 つの JSON オブジェクトを出力（環境変数 WDIO_SESSION_JSON=1） |
| `--timeout` | リクエストのタイムアウト（ミリ秒）。wait を除き 60000 が上限 |
| `-q, --quiet` | 成功時は要求されたデータ以外何も出力しない |
| `--color` | --no-color で色を無効化 |

終了コード: 0 は成功、1 はアクションまたはコードの失敗、2 は使用方法のエラー、3 は依存関係または認証情報の不足、4 はその名前のセッションが存在しない。

## `open` {#open}

セッションを開始します: browser、android、ios、macos、windows、electron、tauri、dioxus、または wdio 設定ファイル。

`close` されるまで、または --idle-timeout（デフォルト 30m）の間アイドル状態が続くまで、セッションを維持するバックグラウンドデーモンを起動します。--headed を渡さない限り、ブラウザはヘッドレスで実行されます。セッション名、ターゲット、スナップショット・スクリーンショット・エクスポートが保存される成果物ディレクトリ、そして URL を指定して開いたブラウザの場合はそのページのインタラクティブスナップショットを出力します。

1 つの名前につき 1 つのセッションです。既に実行中の名前で開こうとすると失敗します。そのセッションを使用するか、閉じるか、--replace を渡してください。`-s <name>` は 2 つのセッションを同時に必要とする場合にのみ渡してください。

```sh
npx wdio session open <target> [url]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | いいえ | 開く URL（ブラウザ）、アプリのパスまたはプロジェクトディレクトリ（デスクトップアプリ）、またはケイパビリティ（設定ファイル） |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--replace` | 同じ名前で実行中のセッションを先に閉じる |
| `--launch-timeout <n>` | セッションの準備が整うまで待機するミリ秒数 |
| `--idle-timeout <value>` | リクエストがない状態がこの時間続いたらシャットダウン（例: 30m、0 で無効） |
| `--capabilities <value>` | 追加のケイパビリティ（JSON または JSON ファイルへのパス） |
| `--hostname <value>` | リモート WebDriver のホスト |
| `--port <n>` | リモート WebDriver のポート |
| `--path <value>` | リモート WebDriver のパス |
| `--protocol <value>` | リモート WebDriver のプロトコル |
| `--log-level <value>` | daemon.log に書き込まれる WebdriverIO のログレベル |
| `--bidi` | WebDriver BiDi を要求（--no-bidi で無効化） |
| `--headed` | ブラウザウィンドウを表示 |
| `--headless` | ウィンドウなしで実行（ブラウザのデフォルト。--headed より優先） |
| `--snapshot` | 開いたページのインタラクティブスナップショットを出力（--no-snapshot でスキップ） |
| `--selector-provider <value>` | スナップショットのセレクタープロバイダーをエクスポートするモジュール（複数指定可） |
| `--viewport <value>` | 初期ビューポート（例: 1280x720） |
| `--browser-version <value>` | ブラウザのバージョン |
| `--binary <value>` | ブラウザのバイナリ |
| `--arg <value>` | 追加のブラウザ引数。`-` で始まる値には `=` が必要です。例: `--arg=--disable-gpu`（複数指定可） |
| `--profile <value>` | 永続プロファイルのディレクトリ |
| `--attach <value>` | 実行中の Chrome/Edge にアタッチ（デバッグポートまたは URL） |
| `--app <value>` | アプリファイルまたはクラウドアプリの URL |
| `--package <value>` | Android アプリのパッケージ |
| `--activity <value>` | Android アプリのアクティビティ |
| `--bundle-id <value>` | iOS/macOS のバンドル ID |
| `--browser <value>` | モバイル Web ブラウザ（chrome、safari） |
| `--device <value>` | デバイス名 |
| `--platform-version <value>` | プラットフォームのバージョン |
| `--udid <value>` | デバイスの UDID |
| `--reset` | --no-reset でアプリの状態を保持（appium:noReset） |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | 初期の画面の向き |
| `--appium-url <value>` | 実行中の Appium サーバーを使用 |
| `--app-arg <value>` | デスクトップアプリに渡す引数。`-` で始まる値には `=` が必要です。例: `--app-arg=--no-sandbox`（複数指定可） |
| `--chromedriver <value>` | Electron: Chromedriver のバイナリ |
| `--electron-version <value>` | Electron: バージョン検出を上書き |
| `--root-dir <value>` | Electron: @wdio/electron-service が package.json と Forge または electron-builder の設定を読み込むプロジェクトルート（デフォルト: 作業ディレクトリ） |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | クラウドプロバイダー |
| `--os <value>` | クラウド: デスクトップ OS |
| `--os-version <value>` | クラウド: デスクトップ OS のバージョン |
| `--region <value>` | クラウド: Sauce Labs のリージョン |
| `--tunnel <value>` | クラウド: プロバイダーのトンネルを開始（または "external"） |
| `--tunnel-name <value>` | クラウド: トンネル識別子 |
| `--project <value>` | クラウド: プロジェクトラベル |
| `--build <value>` | クラウド: ビルドラベル |
| `--name <value>` | クラウド: セッション名ラベル |

**例**

```sh
# ローカルアプリでヘッドレス Chrome を開く
npx wdio session open chrome http://localhost:3000

# ウィンドウを表示して Firefox を開く
npx wdio session open firefox http://localhost:3000 --headed

# Appium 経由で Android アプリを開く
npx wdio session open android --app ./app.apk

# インストール済みの iOS アプリを開く
npx wdio session open ios --bundle-id com.example.shop

# Electron アプリを開く
npx wdio session open electron ./main.js

# このプロジェクトからビルドされた Forge または electron-builder のアプリを開く
npx wdio session open electron .

# 設定ファイルの最初のケイパビリティを開く
npx wdio session open ./wdio.conf.ts 0

# クラウドグリッドで Chrome を開く
npx wdio session open chrome https://example.com --provider browserstack
```

関連項目: [`snapshot`](#snapshot)、[`close`](#close)、[`doctor`](#doctor)。

## `close` {#close}

セッションを終了し、そのデーモンを停止します。

`wdio run --debug=agent` で開かれたセッションでは、一時停止中のテストを失敗させます。続行させるには `resume` を使用してください。

```sh
npx wdio session close
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--all` | すべてのセッションを閉じる |
| `--clean` | 成果物ディレクトリも削除する |

**例**

```sh
# デフォルトのセッションを閉じる
npx wdio session close

# すべてのセッションを閉じ、その成果物を削除する
npx wdio session close --all --clean
```

関連項目: [`open`](#open)、[`list`](#list)。

## `list` {#list}

実行中のセッションを一覧表示します。

セッションごとに 1 行ずつ、名前、ターゲット、URL、経過時間を出力します。終了したセッションが残した状態は削除されます。

```sh
npx wdio session list
```

**例**

```sh
# 実行中のすべてのセッションを表示
npx wdio session list
```

関連項目: [`info`](#info)、[`status`](#status)。

## `info` {#info}

セッションの詳細を表示します。

ターゲット、ブラウザとそのバージョン、BiDi サポート、成果物ディレクトリ、そして現在の URL、タイトル、ウィンドウサイズ、フレーム（Web）またはコンテキストとアクティビティ（モバイル）を出力します。

```sh
npx wdio session info
```

**例**

```sh
# セッションの現在位置と実行対象を表示
npx wdio session info
```

関連項目: [`list`](#list)、[`get`](#get)。

## `restart` {#restart}

閉じてから、同じターゲットとフラグで再度開きます。

記録された履歴は保持されるため、`export` は再起動前のステップも含みます。

```sh
npx wdio session restart
```

**例**

```sh
# 新しいブラウザでやり直す
npx wdio session restart
```

関連項目: [`open`](#open)、[`close`](#close)。

## `status` {#status}

セッションが実行中であれば 0、そうでなければ 4 で終了します。

```sh
npx wdio session status
```

**例**

```sh
# 実行中のセッションがない場合のみセッションを開く
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

関連項目: [`list`](#list)、[`open`](#open)。

## `exec` {#exec}

stdin、-e、またはファイルから WebdriverIO のコードを実行します。

`browser`、`$`、`$$`、`expect`、`ref('e3')` がスコープ内にある async 関数として実行されます。トップレベルの変数は呼び出し間で保持されます。アクションを指定せずに `wdio session` を実行し、stdin にコードがパイプされている場合は `exec` が実行されます。

コマンドには必ず `await` を付けてください。`$` は要素を 1 つだけ返し、複数の要素がマッチした場合は StrictSelectorError をスローします。単一のアクション（click、fill など）で済む場合はそちらを優先し、ループ、条件分岐、アサーションには `exec` を使用してください。

引数を指定すると、`args` は JSON 値の配列になります。記録されるコードには値がインライン展開されます。

```sh
npx wdio session exec [file]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `file` | いいえ | スクリプトファイル（.js、.ts、.mjs） |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `-e, --eval <value>` | 実行するコード |
| `--history` | コードを履歴に記録（--no-history でスキップ） |
| `--args <value>` | コードが args として読み込む JSON 配列。例: --args '["a@b.c", 3]' |

**例**

```sh
# ワンライナーを実行
npx wdio session exec -e "await browser.getTitle()"

# ページに対してアサーション（シングルクォートでシェルによる $ の解釈を防ぐ）
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# 複数のステップを stdin にパイプ
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# args で値を渡す
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# スクリプトファイルを実行
npx wdio session exec ./scripts/login.ts
```

関連項目: [`helpers`](#helpers)、[`history`](#history)、[`export`](#export)。

## `helpers` {#helpers}

.wdio/helpers にあるプロジェクトのヘルパーを一覧表示します。

.wdio/helpers 配下の各ファイルは、browser を受け取り addCommand でカスタムコマンドを登録する関数を default export します。ヘルパーはセッションを開いたときに読み込まれ、エクスポートされたテストではカスタムコマンドになります。

```sh
npx wdio session helpers
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--reload` | ヘルパーを再インポートする |

**例**

```sh
# ヘルパーと、それらが追加するコマンドを一覧表示
npx wdio session helpers

# ヘルパーへの編集を反映する
npx wdio session helpers --reload
```

関連項目: [`exec`](#exec)、[`export`](#export)。

## `snapshot` {#snapshot}

ref 付きのアクセシビリティスナップショットです。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

アクセシビリティツリーを 1 行に 1 ノードずつ出力します。例: `button "Add to cart" [ref=e3]`。ref は click、fill、get などのアクションに渡します。ref は要素が存在する間は有効で、削除された要素に対するアクションは REF_STALE で失敗します。

すべてのスナップショットは成果物ディレクトリに書き込まれます。--max-chars より長い出力は分割して出力されます: 最初の部分が表示され、次の部分には `--offset <line>` を使用します。`find` はスナップショット全体を検索します。

テキストのレイアウトと --json の形式は実験的なものであり、マイナーリリースで変更される可能性があります。ref の構文と ref を受け取るアクションは安定しています。

`--diff` はツリー全体の代わりに、前回のスナップショット（`diff` が使用するベースライン）との unified diff を出力します。そのスナップショットと同じ --scope、-i、--all、--urls が必要で、そうでない場合はツリー全体が出力されます。1 より大きい --offset と、Web での --viewport は使用方法のエラーになります。--max-chars より長い diff は行単位で切り詰められ、スナップショットファイル名が示されます。前回のスナップショットがない場合はツリー全体が出力されます。ファイルには常にスナップショット全体が書き込まれます。

```sh
npx wdio session snapshot
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--depth <n>` | 最大の深さ |
| `--scope <value>` | この ref またはセレクター配下のみをスナップショット |
| `-i, --interactive` | インタラクティブな要素のみ |
| `--all` | 非表示の要素を含める |
| `--boxes` | バウンディングボックスを付加 |
| `--viewport` | ビューポート内にあるもののみ（Web: diff のベースラインを更新しない） |
| `--selectors` | 各 ref 行の末尾に最適なセレクターを付加 |
| `--diff` | 前回のスナップショットからの変更のみを unified diff として出力 |
| `--compact` | コンテンツを持たない名前のないノードを除外 |
| `-u, --urls` | リンクの href を含める |
| `--file-only` | ファイルへの書き込みのみ行う |
| `--max-chars <n>` | 一度に出力する最大文字数（デフォルト 8000） |
| `--offset <n>` | この行から出力（長いスナップショットの次の部分用） |

**例**

```sh
# インタラクティブな要素のみ。最初に確認する際の定番
npx wdio session snapshot -i

# リンク先を含むページ全体
npx wdio session snapshot --compact --urls

# ページの一部のみ
npx wdio session snapshot --scope "#checkout" --depth 4

# 現在画面に表示されているもの
npx wdio session snapshot --viewport -i

# テストで使うセレクター付きの各 ref
npx wdio session snapshot --selectors -i

# 操作してから再度確認
npx wdio session click e3 && npx wdio session snapshot -i

# 操作してから変更点のみを確認
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

関連項目: [`find`](#find)、[`diff`](#diff)、[`screenshot`](#screenshot)。

## `read` {#read}

ページのテキストを Markdown として読み取ります。Web に適用されます。

見出し、段落、リスト項目、テーブルの行、URL 付きのリンクを、ページがメインコンテンツ（main、article）を示している場合はそこから、そうでなければページ全体から取得します。ナビゲーション、フッター、非表示のテキストは除外されます。--max-chars（デフォルト 6000）で切り詰められ、切り詰められた箇所には次の部分を読むための --offset が示されます。--scope を指定すると、そのセクションがスクロールして表示されます。「ページに何が書かれているか」を知るために使用し、操作対象の ref が必要な場合は snapshot または find を使用してください。

```sh
npx wdio session read
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--scope <value>` | この ref またはセレクター配下のみを読み取る |
| `--max-chars <n>` | 出力する最大文字数（デフォルト 6000） |
| `--offset <n>` | テキストのこの文字位置から開始（長いページの次の部分用） |

**例**

```sh
# メインコンテンツを読み取る
npx wdio session read

# 1 つのセクションを読み取る
npx wdio session read --scope e12
```

関連項目: [`find`](#find)、[`snapshot`](#snapshot)、[`get`](#get)。

## `find` {#find}

新しいスナップショットからテキストを検索します。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

新しいスナップショットを取得し、各マッチをその周囲のノード（例: リスト項目全体。マッチの隣にある値も含まれます）とともに、行番号と ref 付きで出力し、最初のマッチをスクロールして表示します。マッチングは大文字小文字を区別せず、次に空白を無視し（"SO2" で "SO 2" が見つかります）、さらにすべての単語とそれに類似する単語を探します。ページの非表示部分（閉じたメニュー、タブ、「もっと見る」）にのみ存在するテキストは、その旨が示されて一覧表示されます。大きなページのスナップショット全体を読むよりも低コストです。-A/-B/-C を指定すると、grep のように単純な行のコンテキストを出力します。

```sh
npx wdio session find <text>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `text` | はい | 検索するテキスト |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--regex` | テキストを正規表現として扱う |
| `--scope <value>` | この ref またはセレクター配下のみを検索 |
| `-C, --context <n>` | 周囲のノードの代わりに、前後のコンテキスト行数を指定 |
| `-A, --after-context <n>` | 各マッチの後のコンテキスト行数 |
| `-B, --before-context <n>` | 各マッチの前のコンテキスト行数 |
| `--offset <n>` | この数のマッチをスキップ（出力が切り詰められた場合の次のマッチ用） |

**例**

```sh
# ボタンの ref を見つける
npx wdio session find "Add to cart"

# すべてのリンクを一覧表示
npx wdio session find "^\s*link" --regex --context 0
```

関連項目: [`snapshot`](#snapshot)、[`wait`](#wait)。

## `diff` {#diff}

新しいスナップショットを前回のものと比較します。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

前回のスナップショット以降の変更を unified diff として、または "No changes" を出力します。最初の呼び出しでベースラインが保存されます。アクションの後に使用すると、ページ全体を再度読まずにそのアクションによる変化を確認できます。Web では、ベースラインは `--viewport` なしで取得された最後のスナップショットです。

```sh
npx wdio session diff
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--baseline <value>` | 比較対象のスナップショットファイル |
| `--scope <value>` | この ref またはセレクター内のみをスナップショット（`snapshot --scope` と同様） |
| `--interactive` | インタラクティブな要素のみ（`snapshot -i` と同様） |

**例**

```sh
# クリックで何が変わったかを確認
npx wdio session click e7 && npx wdio session diff

# 保存済みのスナップショットと比較
npx wdio session diff --baseline before.yml
```

関連項目: [`snapshot`](#snapshot)、[`find`](#find)。

## `screenshot` {#screenshot}

ビューポート、要素、またはページ全体の PNG を保存します。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

ファイルパスと画像サイズを出力します。レイアウトや見た目に関する確認にはスクリーンショットを使用し、テキストや状態の読み取りには `snapshot` と `get` を使用してください。

```sh
npx wdio session screenshot [target]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | いいえ | キャプチャする要素の ref またはセレクター |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--full` | ページ全体（Web） |
| `--path <value>` | 出力ファイル |

**例**

```sh
# ビューポートをキャプチャ
npx wdio session screenshot

# 1 つの要素をキャプチャ
npx wdio session screenshot e5 --path card.png

# ページ全体をキャプチャ
npx wdio session screenshot --full
```

関連項目: [`visual`](#visual)、[`pdf`](#pdf)、[`snapshot`](#snapshot)。

## `pdf` {#pdf}

現在のページを PDF として保存します。Web に適用されます。

`browser.savePDF` を呼び出します。BiDi セッションでは、Chrome、Edge、Firefox において、ヘッドありでもヘッドレスでも `browsingContext.print` で印刷します。Classic セッションでは `printPage` を使用しますが、古い Chrome ではヘッドレスのみサポートされています。

```sh
npx wdio session pdf [file]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `file` | いいえ | 出力ファイル（.pdf で終わる必要があります） |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--path <value>` | 出力ファイル（.pdf で終わる必要があります） |

**例**

```sh
# カレントディレクトリに report.pdf を書き出す
npx wdio session pdf report.pdf
```

関連項目: [`screenshot`](#screenshot)。

## `source` {#source}

ページの HTML またはアプリの XML を保存します。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

ファイルを書き込み、そのパスとサイズを出力します。セレクター用の属性など、スナップショットでは見えない情報が必要な場合に使用します。

```sh
npx wdio session source
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--path <value>` | 出力ファイル |

**例**

```sh
# HTML を手元に保存
npx wdio session source --path page.html
```

関連項目: [`snapshot`](#snapshot)、[`get`](#get)。

## `get` {#get}

テキスト、html、値、属性、タイトル、URL、件数、またはボックスを読み取ります。Web に適用されます。

値を出力し、続いて実行した WebdriverIO のコード（`→ …`）を出力します。値のみを出力するには -q を渡します（例: シェル変数に取り込む場合）。アサーションを書く前に、その値を読み取ってください。

```sh
npx wdio session get <sub> [target] [name]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | いいえ | ref またはセレクター（title と url では使用しない） |
| `name` | いいえ | 属性名（attr のみ） |

**例**

```sh
# ref のテキスト
npx wdio session get text e1

# 現在の URL
npx wdio session get url

# シェル変数用に値のみを取得
url=$(npx wdio session get url -q)

# リンクの href
npx wdio session get attr e3 href

# マッチする要素の数
npx wdio session get count "aria/Remove"
```

関連項目: [`is`](#is)、[`wait`](#wait)、[`exec`](#exec)。

## `is` {#is}

要素が表示されているか、有効か、チェックされているかを確認します。Web に適用されます。

true または false を出力し、続いて実行した WebdriverIO のコードを出力します。値のみを出力するには -q を渡します。終了コードはどちらの場合も 0 です。

```sh
npx wdio session is <sub> <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | visible \| enabled \| checked |
| `target` | はい | ref またはセレクター |

**例**

```sh
# true または false を出力
npx wdio session is visible e1

# ラベルでボタンを確認
npx wdio session is enabled "aria/Place order"
```

関連項目: [`get`](#get)、[`wait`](#wait)。

## `logs` {#logs}

前回の呼び出し以降のコンソール、ページエラー、ネットワーク、デバイスのログを出力します。Web、ネイティブモバイルに適用されます。

呼び出しごとに読み取りカーソルが進むため、次の呼び出しでは新しいエントリのみが表示されます。アクションの後に実行して、そのアクションが引き起こしたエラーを確認してください。

```sh
npx wdio session logs
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--errors` | エラーのみ |
| `--network` | ネットワークのエントリのみ |
| `--since <value>` | この期間より新しいエントリのみ（例: 30s） |
| `--peek` | 読み取りカーソルを進めない |
| `--source <browser\|driver\|logcat\|syslog\|main>` | ログのソース |

**例**

```sh
# クリックによって発生したエラー
npx wdio session click e4 && npx wdio session logs --errors

# 最近のエントリを、次の呼び出しのために残したまま表示
npx wdio session logs --since 30s --peek
```

関連項目: [`requests`](#requests)。

## `navigate` {#navigate}

URL を開きます。Web に適用されます。

`example.com`、完全な URL、および baseUrl からの相対パスを受け付けます。まずフレームから抜けます。新しい URL とタイトルを出力します。

```sh
npx wdio session navigate <url>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `url` | はい | URL（相対 URL は baseUrl を使用） |

**例**

```sh
# ページに移動して確認
npx wdio session navigate /cart && npx wdio session snapshot -i

# 別のサイトを開く
npx wdio session navigate example.com
```

関連項目: [`back`](#back)、[`reload`](#reload)、[`wait`](#wait)。

## `back` {#back}

戻ります。Web に適用されます。

```sh
npx wdio session back
```

**例**

```sh
# 1 ページ戻る
npx wdio session back
```

関連項目: [`forward`](#forward)、[`navigate`](#navigate)。

## `forward` {#forward}

進みます。Web に適用されます。

```sh
npx wdio session forward
```

**例**

```sh
# 1 ページ進む
npx wdio session forward
```

関連項目: [`back`](#back)、[`navigate`](#navigate)。

## `reload` {#reload}

ページを再読み込みします。Web に適用されます。

```sh
npx wdio session reload
```

**例**

```sh
# 再読み込みし、ネットワークが静かになるまで待機
npx wdio session reload && npx wdio session wait --load networkidle
```

関連項目: [`navigate`](#navigate)、[`wait`](#wait)。

## `wait` {#wait}

要素、テキスト、URL、読み込み状態、条件、または数ミリ秒を待機します。Web に適用されます。

ref またはセレクター、--text、--url、--load、--fn、またはミリ秒のいずれか 1 つだけを渡してください。--limit を過ぎると終了コード 1 で失敗します。

ここでもチェーン内の `sleep` でも、一時停止より条件を優先してください。30 秒より長い一時停止は拒否されます。

```sh
npx wdio session wait [target]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | いいえ | ref、セレクター、またはミリ秒 |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--text <value>` | ページにこのテキストが含まれるまで待機 |
| `--url <value>` | URL がマッチするまで待機（部分文字列、または * と ** の glob） |
| `--load <value>` | domcontentloaded、load、または networkidle |
| `--fn <value>` | この JavaScript 式が true になるまで待機 |
| `--state <value>` | ターゲット指定時: visible（デフォルト）、hidden、enabled、または disabled |
| `--limit <n>` | 待機するミリ秒数（デフォルト 10000） |

**例**

```sh
# ref が表示されるまで待機
npx wdio session wait e1

# スピナーが消えるまで待機
npx wdio session wait "aria/Loading" --state hidden

# 操作し、結果を待ち、再度確認
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# URL を待機
npx wdio session wait --url "**/dashboard"

# 処理中のリクエストがなくなるまで待機
npx wdio session wait --load networkidle

# 500ms 一時停止
npx wdio session wait 500
```

関連項目: [`find`](#find)、[`is`](#is)、[`get`](#get)。

## `click` {#click}

要素をクリックします。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

クリックしたものと、クリックによってページ遷移した場合は新しい URL を出力します。次のページで ref を使用する前に、新しいスナップショットを取得してください。非表示または覆われている要素は、何が邪魔をしているかを示してすぐに失敗します。`x,y` はビューポート上の点（スクリーンショットと同様に左上からのピクセル）をクリックするもので、canvas や地図など ref を持たないものに使用します。

```sh
npx wdio session click <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）、WebdriverIO セレクター、または x,y ビューポート座標 |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--double` | ダブルクリック |
| `--right` | 右クリック |
| `--new-tab` | リンクを新しいタブで開き、そのタブに切り替える |

**例**

```sh
# 最新のスナップショットの ref をクリック
npx wdio session click e3

# アクセシブルネームでクリック
npx wdio session click "aria/Add to cart"

# クリックし、待機し、再度確認
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# リンクを新しいタブで開く
npx wdio session click e8 --new-tab

# ビューポート上の点をクリック（例: 地図上）
npx wdio session click 320,480
```

関連項目: [`tap`](#tap)、[`fill`](#fill)、[`wait`](#wait)、[`snapshot`](#snapshot)。

## `tap` {#tap}

要素をタップします（モバイル）。ネイティブモバイルに適用されます。

```sh
npx wdio session tap <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |

**例**

```sh
# 最新のスナップショットの ref をタップ
npx wdio session tap e2
```

関連項目: [`click`](#click)、[`long-press`](#long-press)、[`swipe`](#swipe)。

## `fill` {#fill}

入力欄の値を置き換えます。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

まずフィールドをクリアします。フォーカスされている要素に入力するには `type` を、Enter などのキーを送信するには `press` を使用してください。

```sh
npx wdio session fill <target> <text..>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |
| `text` | はい | テキスト（ターゲットの後の単語は空白で結合されます） |

**例**

```sh
# フィールドに入力
npx wdio session fill e2 ada@example.com

# フォームに入力して送信
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

関連項目: [`type`](#type)、[`press`](#press)、[`select`](#select)、[`check`](#check)。

## `type` {#type}

要素またはフォーカスされている要素に入力します。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

何もクリアせずにテキストをキー入力として送信します: `type e2 Ada` は e2 に、`type Ada` はフォーカスされている要素に入力します。値を置き換えるには `fill` を使用してください。

```sh
npx wdio session type <text..>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `text` | はい | テキスト（単語は空白で結合されます）。フォーカスされている要素ではなく特定の要素に入力するには、`type e2 Ada` のように ref から始めます |

**例**

```sh
# フィールドに入力
npx wdio session type e5 hello

# フォーカスされている要素に入力
npx wdio session focus e5 && npx wdio session type "hello"
```

関連項目: [`fill`](#fill)、[`press`](#press)、[`focus`](#focus)。

## `press` {#press}

キーを押します（例: Enter、Control+a）。Web、ネイティブデスクトップに適用されます。

キーは + で組み合わせます。名前は大文字小文字を区別せず、ctrl、cmd、esc、up、down、left、right は短縮形として受け付けられます。

```sh
npx wdio session press <keys>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `keys` | はい | キーの組み合わせ |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--times <n>` | この回数だけ押す（最大 100）。例: スライダーを動かす場合 |

**例**

```sh
# フォームを送信
npx wdio session press Enter

# フォーカスされたスライダーを 5 ステップ動かす
npx wdio session press ArrowRight --times 5

# すべて選択
npx wdio session press Control+a

# フォーカスを戻す
npx wdio session press Shift+Tab
```

関連項目: [`type`](#type)、[`fill`](#fill)。

## `select` {#select}

`<select>` のオプションを選択します。Web に適用されます。

```sh
npx wdio session select <target> <value>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |
| `value` | はい | オプションのテキスト、値、またはインデックス |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--by <text\|value\|index>` | オプションのマッチ方法（デフォルト text） |

**例**

```sh
# 表示テキストで選択
npx wdio session select e6 Germany

# 値で選択
npx wdio session select e6 de --by value
```

関連項目: [`fill`](#fill)、[`check`](#check)。

## `upload` {#upload}

ファイル入力を設定します。Web に適用されます。

パスは作業ディレクトリからの相対パスです。ファイル選択ダイアログを開くボタンではなく、`<input type="file">` 自体をターゲットにしてください。

```sh
npx wdio session upload <target> <file>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |
| `file` | はい | アップロードするファイル |

**例**

```sh
# ファイルを添付
npx wdio session upload e9 ./fixtures/avatar.png
```

関連項目: [`fill`](#fill)。

## `hover` {#hover}

ポインターを要素の上に移動します。Web、ネイティブデスクトップに適用されます。

```sh
npx wdio session hover <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |

**例**

```sh
# ホバーメニューを開いて確認
npx wdio session hover e4 && npx wdio session snapshot -i
```

関連項目: [`click`](#click)。

## `focus` {#focus}

要素にフォーカスします。Web に適用されます。

```sh
npx wdio session focus <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |

**例**

```sh
# `type` の前にフィールドにフォーカス
npx wdio session focus e5
```

関連項目: [`type`](#type)、[`press`](#press)。

## `check` {#check}

チェックボックスまたはラジオボタンをチェックします。Web に適用されます。

既にチェックされている場合は何もせず、最終的にチェックされなかった場合は失敗します。

```sh
npx wdio session check <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |

**例**

```sh
# 利用規約に同意
npx wdio session check e7
```

関連項目: [`uncheck`](#uncheck)、[`is`](#is)。

## `uncheck` {#uncheck}

チェックボックスのチェックを外します。Web に適用されます。

既にチェックが外れている場合は何もしません。選択されたラジオボタンのチェックは外せません。

```sh
npx wdio session uncheck <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |

**例**

```sh
# ニュースレターの購読を解除
npx wdio session uncheck e7
```

関連項目: [`check`](#check)、[`is`](#is)。

## `drag` {#drag}

要素を別の要素の上にドラッグします。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

```sh
npx wdio session drag <from> <to>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `from` | はい | ドラッグする要素の ref またはセレクター |
| `to` | はい | ドロップ先の ref またはセレクター |

**例**

```sh
# カードを別の列に移動
npx wdio session drag e3 e9
```

関連項目: [`scroll`](#scroll)。

## `scroll` {#scroll}

要素をスクロールして表示するか、ページをスクロールします。Web に適用されます。

ターゲットを指定しない場合は 600px 下にスクロールします。遅延読み込みされたコンテンツは次のスナップショットに表示されます。

```sh
npx wdio session scroll [target]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | いいえ | ref、セレクター、up、down、top、または bottom |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--px <n>` | up/down のピクセル数（デフォルト 600） |

**例**

```sh
# 要素を表示領域に入れる
npx wdio session scroll e40

# さらに結果を読み込んで確認
npx wdio session scroll bottom && npx wdio session snapshot -i

# 2 画面分スクロール
npx wdio session scroll down --px 1200
```

関連項目: [`swipe`](#swipe)、[`snapshot`](#snapshot)。

## `swipe` {#swipe}

画面をスワイプします（モバイル）。ネイティブモバイルに適用されます。

```sh
npx wdio session swipe <direction>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `direction` | はい | up \| down \| left \| right |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--percent <n>` | スワイプの長さ 0..1 |

**例**

```sh
# リストをスクロールして確認
npx wdio session swipe up && npx wdio session snapshot
```

関連項目: [`scroll`](#scroll)、[`tap`](#tap)。

## `long-press` {#long-press}

要素を長押しします（モバイル）。ネイティブモバイルに適用されます。

```sh
npx wdio session long-press <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref（e12）または WebdriverIO セレクター |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--duration <n>` | ミリ秒 |

**例**

```sh
# コンテキストメニューを開く
npx wdio session long-press e4 --duration 1500
```

関連項目: [`tap`](#tap)。

## `tabs` {#tabs}

タブを一覧表示、開く、切り替え、または閉じます。Web に適用されます。

サブコマンドを指定しない場合は、インデックス付きでタブを一覧表示し、現在のタブにはマークが付きます。`new` はタブを開いてそのタブに切り替えます。`switch` と `close` はインデックスまたはハンドルを受け取ります。

```sh
npx wdio session tabs [sub] [arg]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | いいえ | switch \| new \| close |
| `arg` | いいえ | インデックス、ハンドル、または URL |

**例**

```sh
# タブを一覧表示
npx wdio session tabs

# タブを開く
npx wdio session tabs new http://localhost:3000/help

# 最初のタブに戻る
npx wdio session tabs switch 0

# 2 番目のタブを閉じる
npx wdio session tabs close 1
```

関連項目: [`windows`](#windows)、[`frame`](#frame)。

## `windows` {#windows}

ウィンドウを一覧表示または切り替えます。Web、ネイティブデスクトップに適用されます。

```sh
npx wdio session windows [sub] [arg]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | いいえ | switch |
| `arg` | いいえ | インデックスまたはハンドル |

**例**

```sh
# ウィンドウを一覧表示
npx wdio session windows

# 2 番目のウィンドウに切り替え
npx wdio session windows switch 1
```

関連項目: [`tabs`](#tabs)。

## `frame` {#frame}

iframe の中、親、またはトップに切り替えます。Web に適用されます。

ページのスナップショットには既に iframe のコンテンツが、アクションで直接使用できる ref 付きで表示されるため、`frame` が必要なのは、しばらく 1 つのフレーム内で作業する場合や、スナップショットで省略されたフレームを確認する場合のみです。切り替えて戻るまで、スナップショットとアクションは現在のフレームに適用されます。`navigate` はトップドキュメントに戻ります。

```sh
npx wdio session frame <target>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | はい | ref、セレクター、parent、または top |

**例**

```sh
# iframe に入って中を確認
npx wdio session frame e12 && npx wdio session snapshot -i

# ページに戻る
npx wdio session frame top
```

関連項目: [`tabs`](#tabs)、[`snapshot`](#snapshot)。

## `contexts` {#contexts}

ネイティブ/WebView のコンテキストを一覧表示または切り替えます。ネイティブモバイルに適用されます。

```sh
npx wdio session contexts [sub] [name]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | いいえ | switch |
| `name` | いいえ | コンテキスト名 |

**例**

```sh
# NATIVE_APP と WEBVIEW のコンテキストを一覧表示
npx wdio session contexts

# WebView を操作
npx wdio session contexts switch WEBVIEW_com.example.shop
```

関連項目: [`snapshot`](#snapshot)。

## `dialog` {#dialog}

開いているダイアログを承認、却下、または報告します。Web、ネイティブモバイルに適用されます。

alert、confirm、prompt が開いていると他のアクションはブロックされ、これを実行するよう促すヒント付きで失敗します。

```sh
npx wdio session dialog <sub>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | accept \| dismiss \| status |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--text <value>` | prompt のテキスト（accept のみ） |

**例**

```sh
# 開いているダイアログを表示
npx wdio session dialog status

# 承認
npx wdio session dialog accept

# prompt に回答
npx wdio session dialog accept --text "Ada"
```

関連項目: [`click`](#click)。

## `app` {#app}

アプリを起動、終了、インストール、または状態を照会します。ネイティブモバイル、ネイティブデスクトップに適用されます。

```sh
npx wdio session app <sub> <id>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | launch \| terminate \| install \| state |
| `id` | はい | アプリ ID、バンドル ID、またはファイル |

**例**

```sh
# アプリを再起動
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# 実行中かどうか
npx wdio session app state com.example.shop
```

関連項目: [`deeplink`](#deeplink)、[`background`](#background)。

## `deeplink` {#deeplink}

ディープリンクを開きます。ネイティブモバイルに適用されます。

```sh
npx wdio session deeplink <url>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `url` | はい | URL |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--package <value>` | Android パッケージまたは iOS バンドル ID |

**例**

```sh
# 商品画面を開く
npx wdio session deeplink shop://product/42 --package com.example.shop
```

関連項目: [`app`](#app)。

## `rotate` {#rotate}

デバイスを回転させます。ネイティブモバイルに適用されます。

```sh
npx wdio session rotate <orientation>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `orientation` | はい | portrait \| landscape |

**例**

```sh
# デバイスを横向きにする
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

画面上のキーボードを非表示にします。ネイティブモバイルに適用されます。

```sh
npx wdio session keyboard <sub>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | hide |

**例**

```sh
# キーボードの下にある要素を表示させる
npx wdio session keyboard hide
```

## `background` {#background}

アプリをバックグラウンドに送ります。ネイティブモバイルに適用されます。

```sh
npx wdio session background <seconds>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `seconds` | はい | 秒数（-1 でバックグラウンドのまま維持） |

**例**

```sh
# アプリを 3 秒間バックグラウンドにする
npx wdio session background 3
```

関連項目: [`app`](#app)。

## `lock` {#lock}

デバイスをロックします。ネイティブモバイルに適用されます。

```sh
npx wdio session lock
```

**例**

```sh
# 画面をロック
npx wdio session lock
```

関連項目: [`unlock`](#unlock)。

## `unlock` {#unlock}

デバイスのロックを解除します。ネイティブモバイルに適用されます。

```sh
npx wdio session unlock
```

**例**

```sh
# 画面のロックを解除
npx wdio session unlock
```

関連項目: [`lock`](#lock)。

## `geolocation` {#geolocation}

位置情報を設定します。Web、ネイティブモバイルに適用されます。

```sh
npx wdio session geolocation <lat> <lon>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `lat` | はい | 緯度 |
| `lon` | はい | 経度 |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--accuracy <n>` | 精度（メートル） |

**例**

```sh
# ベルリンにいるように見せかける
npx wdio session geolocation 52.52 13.405
```

関連項目: [`emulate`](#emulate)。

## `emulate` {#emulate}

デバイス、ビューポート、ネットワーク、CPU、時計、または BiDi のエミュレーションスコープをエミュレートします。Web に適用されます。

エミュレーションは `emulate reset` またはセッション終了まで維持され、同じ種類を再度設定すると置き換えられます。値なしの `emulate device` はデバイス名を一覧表示します。ネットワークのプリセットと CPU スロットリングには Chromium ブラウザが必要です。

```sh
npx wdio session emulate <sub> [value]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | いいえ | エミュレーションの値 |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--dpr <n>` | デバイスピクセル比（viewport） |
| `--tick <n>` | エミュレートされた時計をミリ秒単位で進める（clock） |

**例**

```sh
# スマートフォンをエミュレート
npx wdio session emulate device "iPhone 15"

# ビューポートを設定
npx wdio session emulate viewport 375x812 --dpr 3

# オフラインにする
npx wdio session emulate network offline

# ダークモード
npx wdio session emulate color-scheme dark

# 日付を固定
npx wdio session emulate clock 2030-01-01T00:00:00Z

# 動きを減らす
npx wdio session emulate media prefersReducedMotion=reduce

# すべてのエミュレーションを元に戻す
npx wdio session emulate reset
```

関連項目: [`geolocation`](#geolocation)、[`screenshot`](#screenshot)。

## `requests` {#requests}

キャプチャされたネットワークリクエストを一覧表示します（BiDi）。Web に適用されます。

```sh
npx wdio session requests
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--filter <value>` | 部分文字列または glob |
| `--failed` | 失敗したリクエストのみ |
| `--since <value>` | この期間より新しいリクエストのみ |
| `--limit <n>` | 最大行数（デフォルト 50） |

**例**

```sh
# API 呼び出しのみ
npx wdio session requests --filter "**/api/**"

# クリックによって失敗したリクエスト
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

関連項目: [`mock`](#mock)、[`logs`](#logs)。

## `mock` {#mock}

URL パターンに対するレスポンスをモックします（BiDi）。Web に適用されます。

モック ID（m1、m2、…）を出力します。同じパターンを再度モックすると、以前のモックが置き換えられます。

```sh
npx wdio session mock <pattern>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `pattern` | はい | URL パターン |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--status <n>` | ステータスコード |
| `--body <value>` | JSON/テキストまたはファイルパスとしてのボディ |
| `--header <value>` | ヘッダー k:v（複数指定可） |
| `--abort` | マッチするリクエストを中止 |
| `--method <value>` | このメソッドのみ |
| `--once` | 次のリクエストのみ |

**例**

```sh
# 固定の JSON を返す
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# 次のリクエストを失敗させる
npx wdio session mock "**/api/cart" --status 500 --once

# 画像をブロック
npx wdio session mock "**/*.png" --abort
```

関連項目: [`unmock`](#unmock)、[`requests`](#requests)。

## `unmock` {#unmock}

モックを削除します。Web に適用されます。

```sh
npx wdio session unmock [pattern]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `pattern` | いいえ | パターンまたはモック ID |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--all` | すべてのモックを削除 |

**例**

```sh
# モックを 1 つ削除
npx wdio session unmock m1

# すべてのモックを削除
npx wdio session unmock --all
```

関連項目: [`mock`](#mock)。

## `cookies` {#cookies}

Cookie を取得、設定、またはクリアします。Web に適用されます。

サブコマンドを指定しない場合は、すべての Cookie を name=value の形式で出力します。名前なしの `clear` はすべての Cookie を削除します。

```sh
npx wdio session cookies [sub] [name] [value]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | いいえ | get \| set \| clear |
| `name` | いいえ | Cookie 名 |
| `value` | いいえ | Cookie の値 |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--domain <value>` | Cookie のドメイン（set） |
| `--path <value>` | Cookie のパス（set） |
| `--http-only` | HttpOnly Cookie（set） |
| `--secure` | Secure Cookie（set） |
| `--same-site <value>` | lax、strict、none、または default（set） |
| `--expiry <n>` | 有効期限（秒単位の Unix タイムスタンプ）（set） |

**例**

```sh
# Cookie を一覧表示
npx wdio session cookies

# 1 つの Cookie の値
npx wdio session cookies get session

# Cookie を設定して再読み込み
npx wdio session cookies set session abc && npx wdio session reload

# すべての Cookie を削除
npx wdio session cookies clear
```

関連項目: [`storage`](#storage)、[`state`](#state)。

## `storage` {#storage}

localStorage（または sessionStorage）を取得、設定、またはクリアします。Web に適用されます。

サブコマンドを指定しない場合は、すべてのエントリを出力します。キーなしの `clear` はストアを空にします。

```sh
npx wdio session storage [sub] [key] [value]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | いいえ | get \| set \| clear |
| `key` | いいえ | キー |
| `value` | いいえ | 値 |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--session-storage` | sessionStorage を使用 |

**例**

```sh
# localStorage を一覧表示
npx wdio session storage

# キーを設定
npx wdio session storage set token abc

# sessionStorage を空にする
npx wdio session storage clear --session-storage
```

関連項目: [`cookies`](#cookies)、[`state`](#state)。

## `state` {#state}

Cookie とストレージを保存または読み込みます。Web に適用されます。

`save` は現在のオリジンの Cookie、localStorage、sessionStorage を JSON ファイルに書き込みます。`load` はそのオリジンを開いてそれらを復元します。例えばログインを省略するために使用します。

```sh
npx wdio session state <sub> <file>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | save \| load |
| `file` | はい | 状態ファイル |

**例**

```sh
# ログイン済みの状態を保存
npx wdio session state save .wdio/logged-in.json

# ログイン済みの状態で開始
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

関連項目: [`cookies`](#cookies)、[`storage`](#storage)。

## `visual` {#visual}

@wdio/visual-service によるビジュアルスナップショットです。Web、ネイティブモバイル、ネイティブデスクトップに適用されます。

`save` はベースラインを .wdio/visual/baseline に保存し、`check` はそれと比較して差異を出力し、`accept` は最後の実際の画像をベースラインにし、`list` はタグを表示します。プロジェクトに @wdio/visual-service が必要です。

```sh
npx wdio session visual <sub> [tag]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | save \| check \| accept \| list |
| `tag` | いいえ | 画像タグ |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--element <value>` | この要素のみ |
| `--full` | ページ全体 |
| `--tabbable` | タブ移動可能なページ |
| `--threshold <n>` | 許容する差異（パーセント、デフォルト 0） |
| `--all` | accept: すべてのタグ |

**例**

```sh
# ベースラインを保存
npx wdio session visual save cart

# それと比較
npx wdio session visual check cart --threshold 0.5

# 意図した変更を承認
npx wdio session visual accept cart
```

関連項目: [`screenshot`](#screenshot)。

## `trace` {#trace}

すべてのステップをスクリーンショットとスナップショット付きで記録します。

`stop` はトレースディレクトリとステップの記録を出力します。

```sh
npx wdio session trace <sub>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | start \| stop |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--screenshots` | 各ステップ後にスクリーンショットを取得（--no-screenshots でスキップ） |
| `--snapshots` | 各ステップ後にスナップショットを取得（--no-snapshots でスキップ） |

**例**

```sh
# トレースを開始
npx wdio session trace start

# 停止して記録を出力
npx wdio session trace stop
```

関連項目: [`record`](#record)、[`history`](#history)。

## `record` {#record}

動画を録画します。Web、ネイティブモバイルに適用されます。

```sh
npx wdio session record <sub>
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `sub` | はい | start \| stop |

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--fps <n>` | 1 秒あたりのフレーム数（デフォルト 5） |
| `--path <value>` | 出力ファイル |

**例**

```sh
# 録画を開始
npx wdio session record start

# 停止して動画を保存
npx wdio session record stop --path checkout.mp4
```

関連項目: [`trace`](#trace)、[`screenshot`](#screenshot)。

## `history` {#history}

記録されたステップを出力します。

ページを変更するすべてのアクションは、実行した WebdriverIO のコードを記録します。`export` はこの履歴をスペックに変換します。

```sh
npx wdio session history
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--clear` | 履歴をクリア |

**例**

```sh
# これまでのステップを表示
npx wdio session history

# 残したいステップの前に記録をやり直す
npx wdio session history --clear
```

関連項目: [`export`](#export)、[`exec`](#exec)。

## `export` {#export}

履歴からスペックを生成します。

記録されたステップを含む describe/it 形式のスペックを書き出します。ref は安定したセレクターに、ヘルパーはカスタムコマンドになります。--out を指定しない場合、ファイルは成果物ディレクトリに保存されます。`wdio run` で実行して、パスすることを確認してください。

```sh
npx wdio session export
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--out <value>` | 出力ファイル |
| `--title <value>` | スイートのタイトル |
| `--page-objects` | ページオブジェクトを生成 |
| `--framework <mocha\|jasmine>` | フレームワーク（デフォルト mocha） |

**例**

```sh
# スペックを書き出す
npx wdio session export --out test/specs/cart.e2e.ts

# スペックを書き出して実行
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

関連項目: [`history`](#history)、[`helpers`](#helpers)。

## `resume` {#resume}

wdio run --debug=agent によって一時停止されたテストを続行します。

`wdio run --debug=agent` は失敗したテストを一時停止し、セッション debug-`<worker>` として公開します。任意のアクションで調査してから、resume してください。そのセッションで `close` を実行すると、代わりにテストが失敗します。

```sh
npx wdio session resume
```

**例**

```sh
# 一時停止中のテストを確認してから続行させる
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

関連項目: [`close`](#close)、[`list`](#list)。

## `doctor` {#doctor}

環境をチェックします。

チェックごとに 1 行ずつ出力し、失敗した項目にはそれぞれ修正方法を示します。いずれかのチェックが失敗すると 1 で終了します。

```sh
npx wdio session doctor [target]
```

**引数**

| 名前 | 必須 | 説明 |
| --- | --- | --- |
| `target` | いいえ | このターゲットに必要なもののみをチェック |

**例**

```sh
# すべてをチェック
npx wdio session doctor

# Android セッションに必要なものをチェック
npx wdio session doctor android
```

関連項目: [`open`](#open)。

## `skill` {#skill}

エージェントスキルを出力します。

```sh
npx wdio session skill
```

**フラグ**

| フラグ | 説明 |
| --- | --- |
| `--install <value>` | .agents/skills/wdio-session/SKILL.md（またはこのディレクトリ）に書き込む |

**例**

```sh
# スキルを出力
npx wdio session skill

# このプロジェクトに追加
npx wdio session skill --install .
```