---
id: trace-mode
title: トレースモード
description: "DevToolsのトレースモードでヘッドレスのトレースアーティファクトを取得し、フォーマット、粒度、保持、スクリーンショット、動画、アサーションを設定します。"
---

ヘッドレスのキャプチャ方式です。DevTools UIのウィンドウは開きません。セッション終了時に、アダプターはトレースアーティファクトを `test-results/` フォルダーに書き出します。WebdriverIOでは `outputDir`(または `rootDir`)の下に、SeleniumとNightwatchではテストファイルの隣に書き出します。テストファイルの隣に書けない場合は設定ディレクトリ、次にカレントディレクトリが使われます。`session` / `spec` 粒度では `trace-<sessionId>.zip`(または `trace-<sessionId>/` ディレクトリ)になります。`test` 粒度では、テストごとに専用のサブフォルダーが作られます([トレースの粒度](#trace-granularity--tracegranularity)を参照)。アーティファクトはポータブルで、オフラインでの再生、AIエージェントによる差分比較など、ライブUIよりファイルを好むあらゆる利用者に必要なものがすべて含まれています。

トレースモードは**ライブモードと併用できません**。セッションごとにどちらかを選んでください。対話的にデバッグする人にはライブモードが向いています。実行結果を比較するエージェントや、アーティファクトを収集するCIボットにはトレースモードが向いています。

## 有効化 {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // 任意。'zip'(デフォルト)| 'ndjson-directory'
    }
  ]
]
```

トレースモードにはWebDriver BiDi(Chrome 114以降、Firefox 130以降)が必要です。WebdriverIOはこれを自動的に有効にします。

ワーカーが終了すると、WebdriverIOサービスは保持したすべてのトレースのパスを出力します。これは `logLevel` の設定に関係なく行われます。

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

[`tracePolicy`](#retention--tracepolicy) によって保持しないと判断されたトレースは、書き出されず、出力もされません。

試すには、`DEVTOOLS_MODE=trace pnpm demo:wdio:mocha` でmochaのサンプルをトレースモードで実行します。テストごとに保持するには `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` を追加してください。設定ファイルは [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts) です。

SeleniumとNightwatchにも同じトレースパイプラインが含まれています。フレームワーク固有の有効化方法は、各アダプターのページを参照してください:[Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode)。

## アーティファクトの内容 {#whats-inside-the-artifact}

| ファイル | 内容 |
|---|---|
| `trace.trace` | NDJSON形式の `context-options` と `before` / `after` アクションイベントです。1レコードにつき1行です。アクションごとにページを描画するビューアー向けに、アクションごとの `frame-snapshot` イベントも1件ずつ含まれます。これはそのアクションのスクリーンショットを保持するページです。画像を二重に保存する代わりに、その `resourceOverrides` が `resources/` 配下のファイルを参照します |
| `trace.network` | HAR形式のネットワークエントリです。1行につき1件です。ページのResource Timingバッファから読み取ったエントリ(BiDiがない場合。例:SafariやAppium)には `_source: "resource-timing"` と `_resourceType` が付きます |
| `trace.mutations` | DOMタイムトラベルの元になるNDJSON形式のDOMミューテーションストリームです。何もキャプチャされなかった場合は省略されます |
| `transcript.md` | 人間やLLMが読みやすいMarkdownのサマリーです。タイミング、セレクター、値の注釈を含みます |
| `resources/page@<id>-<ts>.png`(または `.jpeg`) | ユーザー向けの各アクション時に撮影されたスクリーンショットです。実際の画像フォーマットに応じた名前が付きます |
| `resources/page@<id>-<ts>-elements.json` | そのアクション時点で操作可能な要素のフラットなリストです |
| `resources/page@<id>-<ts>-snapshot.txt` | 深さでインデントされたアクセシビリティツリーのスナップショットです(AI向け) |
| `resources/<sha1>.png`(または `.jpeg`) | 高密度フィルムストリップのフレームです。コンテンツアドレス方式で保存され、実際の画像フォーマットに応じた名前が付きます |
| `resources/src@<sha1>.txt` | Sourceタブ用にキャプチャしたテストソースです |
| `resources/<sha1>` | ネットワークのレスポンスボディと、ページが使用したスタイルシートやフォントです([`traceResources`](#stylesheets-and-fonts-traceresources)を参照)。コンテンツアドレス方式で保存されます |
| `page-resources.ndjson` | 保存したスタイルシートとフォントのインデックスです。URLごとに1行です。何も保存されなかった場合は省略されます |

### 「アクション」として扱われるもの {#what-counts-as-an-action}

コマンドは、トレースエントリを生成する前に許可リストで絞り込まれます。トレースに記録される例は次のとおりです。

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`、`clear`、`selectByVisibleText`、…

次のものは意図的に除外されています。

- ロケーターの解決(`$`、`$$`、`findElement(s)`)
- Seleniumの `executeScript` によるポーリング
- `setValue` が内部で発行する `clearValue`

これらはユーザー向けの意図を表しておらず、タイムラインのノイズになるためです。

一方、次のものは記録されます。

- 明示的な待機(`waitFor*`、`waitUntil`、Nightwatchの `waitForElement*`、Seleniumの `driver.wait`、Pythonの `WebDriverWait`。[待機](#waits)を参照)
- 要素の読み取り(`getText`、`isDisplayed`、…)
- `getTitle` などのページの読み取り
- `execute`

許可リストは [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts) の `ACTION_MAP` です。

### ページをキャプチャするアクション {#which-actions-capture-the-page}

トレースモードのアクション行には、ページのキャプチャが含まれます。キャプチャの内容は、スクリーンショット、アクセシビリティツリー、要素リストです。ネイティブアプリの場合はページソースも含まれます。キャプチャのたびにドライバー経由でページを読み取るコストがかかるため、どのアダプターもページを変更し得るコマンドでのみキャプチャします。

読み取りや待機(`getText`、`isDisplayed`、`waitForDisplayed`、…)とアサーションではキャプチャしません。これらの行もトレースには表示され、直前にキャプチャしたコマンドのキャプチャが表示されます。ただし、各テストで最初にトレースされたコマンドは、読み取りであってもキャプチャされます。そのため、読み取りから始まるテストにも表示するフレームがあります(Nightwatchの `describe`/`it` インターフェースでは、各モジュールの最初のコマンドが対象です)。

Selenium、Nightwatch、Pythonはそれ以外のすべてのコマンドをキャプチャします。これには、許可リストにないもののナビゲーションを起こし得るコマンド(`executeScript`、`actions`、Nightwatchの `submitForm`)も含まれます。さらに、最後のキャプチャの後に読み取りが続いた場合は、テスト終了時にもう一度キャプチャします。そのため、ナビゲーションを起こすクリックの後の読み取りには、クリックによって遷移した先のページが表示されます。

### 待機 {#waits}

テストに記述された待機は1行になり、待機の対象に応じた名前が付きます。

- 要素ロケーターに対する待機:そのセレクターに対する `Element.waitForExist`
- 要素の表示状態に対する待機:`Element.waitForDisplayed`
- その他の条件に対する待機:`Browser.waitForFunction`

この行は待機の開始と同時に表示され、待機の終了時に更新されます。そのため、ライブダッシュボードでは、長い待機が終わってから一覧に載るのではなく、実行中として表示されます。タイムアウトした待機は、タイムアウト値を含む失敗行になり、Actionsリスト、Errorsタブ、トレースに表示されます。

待機の条件が発行したコマンドは、その待機の行の下にネストされます。ポーリングごとに1行ではなく、異なる呼び出しごとに1行です。これはライブダッシュボードとトレースプレイヤーのどちらでも同じです。ネストされた行はデフォルトで折りたたまれています。待機が失敗した場合や、選択中の行を含む場合は自動的に展開されます。待機の横にあるシェブロンは独立したボタンなので、キーボードでも操作できます(`Enter` または `Space` で展開・折りたたみ)。行上で `Enter` を押すと、これまでどおり待機が選択されます。別の待機の条件内で開始された待機は、その待機の下にネストされます。

待機が成功する前に失敗した、待機配下のコマンドは失敗として扱われません。たとえば、少し後に表示される要素に対する `getText` がこれに当たります。これは待機がリトライして通過したポーリングです。このような行は中立の状態で表示され、エラーはツールチップに表示されます。待機が展開されることはなく、Errorsタブ、コピーされる失敗情報、トレースのエラーにも含まれません。タイムアウトした待機の配下では、同じコマンドでもエラーが保持されます。最後のポーリングがタイムアウトの理由を説明するためです。

各アダプターで表示される内容は次のとおりです。

| アダプター | 待機 | 待機の下にネストされるもの |
|---|---|---|
| WebdriverIO | `waitUntil` と `waitFor*` 系 | `waitUntil` の条件が発行したコマンドと、要素待機のポーリング(`isExisting` など)。 |
| Nightwatch | `waitUntil` と `waitForElement*` 系 | `waitUntil` の条件が発行したコマンド。`waitForElement*` の行には子がありません。Nightwatchは独自のトランスポートで要素をポーリングし、プラグインからはそれが見えないためです。 |
| Selenium(JavaScript) | `driver.wait(...)`。`until.elementLocated` はそのロケーターに対する `waitForElementLocated`(`Element.waitForExist`)、`until.elementIsVisible` は `waitForElementVisible`(`Element.waitForDisplayed`)になります。その他の条件は `wait`(`Browser.waitForFunction`)になり、条件の説明がラベルとして付きます。 | 条件が発行したコマンド。要素待機の `findElement(s)` のポーリングは、ライブダッシュボードではネストされますが、他のロケーター検索と同様にトレースからは除外されます。 |
| Selenium(Python) | `WebDriverWait(...).until(...)` と `until_not(...)`。`EC.presence_of_element_located` は `waitForElementLocated`(`Element.waitForExist`)、`EC.visibility_of_element_located` は `waitForElementVisible`(`Element.waitForDisplayed`)になります。その他の条件は、すべての `until_not` を含めて `wait`(`Browser.waitForFunction`)になり、条件がラベルとして付きます(`expected_conditions` の条件は、その名前と引数で表示されます)。 | JavaScriptと同様。 |

## 出力フォーマット — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // デフォルト: 'zip'
}
```

- **`zip`**(デフォルト)— `test-results/trace-<sessionId>.zip` に単一のアーカイブを出力します。
- **`ndjson-directory`** — 同じファイルを `test-results/trace-<sessionId>/` に展開した状態で出力します。NDJSONを直接grepやストリーム処理したいスクリプトやエージェントにとっては、解凍の手間が1つ省けます。

`zip` は、公式の [`show-trace` プレイヤー](/docs/devtools/trace-player)、またはtrace.webdriver.ioの[ホスト型プレイヤー](/docs/devtools/trace-player#hosted-player)で開けます。`ndjson-directory` 形式のトレースは、他の互換トレースビューアーで開けます。`show-trace` で開きたい場合は、先にzip化してください。

## トレースの粒度 — `traceGranularity` {#trace-granularity--tracegranularity}

1回の実行で生成するトレースアーティファクトの数を指定します。

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // デフォルト: 'session'
}
```

| 値 | 出力 |
|---|---|
| `session`(デフォルト) | ワーカー/セッションごとに1つのトレース — `test-results/trace-<sessionId>.zip`。 |
| `spec` | specファイルごとに1つのトレース。出力先は `test-results/trace-<spec>-<hash>-<sessionId8>.zip` です。サイズが小さく、閲覧しやすくなります。 |
| `test` | **テストごとに**1つのトレース。それぞれ専用のフォルダーに出力されます:`test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`。 |

`test` 粒度のフォルダー名は、次の要素から作られます。

- specファイルのベース名
- テストタイトルのスラッグ
- ブラウザー名
- リトライ時の `-retry<N>` サフィックス

たとえば `test-results/login_e2e-logs-in-chrome/trace.zip` のようになり、1回目のリトライは `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` になります。テストごとのトレースは最も閲覧しやすい形式です。保持ポリシーと組み合わせると、必要なトレースだけを書き出せます。

`npx show-trace test-results/` を実行すると、実行全体をまとめて開けます。プレイヤーはすべてのテストを結果とともに一覧表示し、失敗したテストを先頭に並べます([実行全体を開く](/docs/devtools/trace-player#opening-a-whole-run)を参照)。

## 保持 — `tracePolicy` {#retention--tracepolicy}

デフォルトでは、すべてのトレースが保持されます(`'on'`)。必要なものだけを保持するには、次のように設定します。`traceGranularity: 'test'` と組み合わせるのが理想的です。

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // デフォルト: 'on'
}
```

| ポリシー | トレースを保持する条件 |
|---|---|
| `'on'`(デフォルト) | 常に保持します。すべてのトレースが書き出されます。 |
| `'retain-on-failure'` | テストの**最終**試行が失敗した場合。失敗後にリトライで成功した場合は最終結果が `passed` になるため、保持*されません*。最終的に成功した不安定なテストのトレースを過剰に残さずに済みます。 |
| `'retain-on-first-failure'` | 後のリトライが成功したかどうかに関係なく、**試行0**が失敗した場合。 |
| `'on-first-retry'` | テストが少なくとも1回リトライされた場合(試行1が存在する場合)。 |
| `'on-all-retries'` | リトライされた試行(試行 ≥ 1)が存在する場合。 |
| `'retain-on-failure-and-retries'` | 最終試行が失敗した場合、**または**テストがリトライされた場合。 |

保持対象外と判断された部分は、ディスクに書き出されません。リトライを考慮するポリシーは、試行ごとの**結果台帳**に基づいて判断します。アダプターはこの台帳を、リトライ間で変わらないテストIDごとに管理します。そのため、`retain-on-failure` と `retain-on-first-failure` は正しい試行を評価できます。

ランナーが試行ごとのリトライ情報を公開していない場合、`retain-on-failure` 以外のすべてのポリシーは `retain-on-failure` として動作します。結果が1つも観測されない実行(例:単純なスタンドアロンスクリプト)では、**安全側に倒して**トレースを保持します。必要なトレースを失うリスクを避けるためです。

> リトライを考慮した保持は、**WebdriverIO**(mocha / cucumber)と **Selenium**(mocha)でエンドツーエンドに検証済みです。**Nightwatch** では `retain-on-failure` は動作しますが、それ以外のリトライを考慮するポリシーは `retain-on-failure` として動作します。Nightwatchの `--retries` は、テストごとのフックを再発火せずに内部でテストケースを再実行するためです。WDIOのプロセスをまたぐ `specFileRetries` も、(ワーカー単位の)台帳の対象外です。詳細は [Nightwatchアダプターのページ](/docs/devtools/nightwatch#trace-mode)を参照してください。

## 高密度フィルムストリップ — `filmstrip` {#dense-filmstrip--filmstrip}

**デフォルトでは**、トレースは**高密度で連続的な**スクリーンキャストを記録します。そのため、プレイヤーはフレーム単位で飛ぶのではなく、滑らかにシーク再生できます。高密度フレームは、アクションごとのフレーム(DOMスナップショットを持つもの)と並んで保存されます。`filmstrip: false` を設定すると、アクションごとに1フレームのみを記録します。連続レコーダーを使わないため、トレースのサイズが小さくなります。

```ts
{
  mode: 'trace',
  filmstrip: false // オプトアウト — アクションごとに1フレーム(デフォルトは true)
}
```

- 高密度フレームは、アクションごとのフレーム(DOMスナップショットを持つもの)に**加えて**保存されるため、DOMデータが失われることはありません。高密度フレームがある場合、シーク操作にはアクションごとの疎なフィルムストリップの代わりに高密度フレームが使われます。
- フレームはエクスポート時に間引かれ(100ms以上の間隔)、コンテンツアドレス方式で保存されます。そのため、同一のフレーム(静止した待機中など)は1つのリソースにまとめられます。ライブセッションのバッファは `screencast.maxBufferFrames`(デフォルト2000)で上限が決まります。
- 記録にはスクリーンキャストレコーダーを使います。Chrome/ChromiumではCDPプッシュ、それ以外ではスクリーンショットのポーリングです。Chrome以外のブラウザーでは、ポーリングによって多数の `takeScreenshot` コマンドが発行されます。レポーターのステップ非表示オプションと組み合わせて使ってください([Allure連携](/docs/devtools/allure)を参照)。
- ポーリングレコーダーは、コマンドやアクションごとのキャプチャがドライバーを使用している間はティックをスキップします。そのため、ポーリングがテストの前に割り込んでキューに溜まることはありません。最新のフレームが3インターバル分古くなった場合は、それでもポーリングします。そのため最長の間隔は約3インターバル+スクリーンショット1回分になりますが、クリック、入力、キャプチャの最中にポーリングすることはありません。アクションごとのキャプチャで撮影したスクリーンショットは、それぞれフレームとして保持されます。
- Pythonアダプターにはポーリングレコーダーがありません。プッシュ型のスクリーンキャストがない場合(ネイティブアプリ、Safari、Firefox)、フィルムストリップは次のフレームで構成されます。
  - キャプチャしたコマンドのスクリーンショット
  - `WebDriverWait` が発行したコマンドのうち、値を返したものごとの1フレーム
  - その他の読み取りについて、最大200msごとに1フレーム
  - 最後のフレームとして、テスト終了時のキャプチャ

`filmstrip` は3つのアダプターすべて(WebdriverIO / Selenium / Nightwatch)で利用できます。

## スタイルシートとフォント:`traceResources` {#stylesheets-and-fonts-traceresources}

デフォルトでは、トレースはページが使用したスタイルシートとフォントを保存します。プレイヤーはテスト対象のサイトから読み込むのではなく、アーカイブ内のそれらを使ってページを再生します。そのため、サイトが変更された後でも、サイトにアクセスできない閲覧者でも、再生されたページは同じように描画されます。画像は引き続きサイトから読み込まれます。

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles'(デフォルト)| 'none'
}
```

- **`'styles'`**(デフォルト)は、各アーカイブのページが参照するスタイルシートとフォントを保存します。それぞれコンテンツハッシュ単位で1回だけ保存され、1リソースあたり1 MiB、1アーカイブあたり8 MiBが上限です。上限を超えたリソースはサイトから再生されます。
- **`'none'`** は何も保存しません。再生されたページは、実行時にサイトからスタイルシートとフォントを読み込みます。

ページコレクターは、ブラウザーのHTTPキャッシュから各リソースを読み戻します。クロスオリジンのリソースは、サイトがCORSを許可している場合のみ読み戻します(再読み込みできない同一オリジンのスタイルシートは、パース済みのルールにフォールバックします)。これらの読み取りはトレースのネットワーク行から除外されます。ライブモードでは何も読み戻しません。

Pythonアダプターでもこれらを保存します。無効にするには、次のいずれかを使います。

- `--devtools-trace-resources none`
- iniキー `devtools_trace_resources = none`
- `DEVTOOLS_TRACE_RESOURCES=none`
- `enable(trace_resources="none")`

この機能には、アダプターが固定しているバージョン以上のバックエンドが必要です。それより古いバックエンドでは何も保存されません。

対象外となるもの:

- 画像、メディア、トラッキング用ホストのスタイルシートやフォントは、常にサイトから再生されます。サイズ上限を超えたものや、サーバーがCORSヘッダーを返さないクロスオリジンのスタイルシートも同様です。
- コレクターの読み取りはテスト対象のページ内で行われるため、ページからはその読み取りが見えます。読み取りはページ自身の `PerformanceObserver` やResource Timingバッファに現れます。そのため、リアルユーザーモニタリングのスクリプトがこれらを報告する可能性があります。また、Service Workerは他のfetchと同様にこれらに応答します。
- サーバーがCORSを理由にクロスオリジンの読み取りを拒否すると、ブラウザーはページのコンソールにCORSエラーを記録し、トレースにもそれが記録されます。
- ネットワーク行が除外されるのは、確実に読み取りと判断できる場合のみです。ブラウザー自身の開始時刻を持たない行や、ブラウザーがスタイルシートまたはフォントの読み込みとしてマークした行は残ります。そのため、読み取りがまれに2つ目の行として表示されることがあります。
- ネイティブアプリにはドキュメントがないため、何も保存されません。

## テストごとのスクリーンショットと動画 — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

`traceGranularity: 'test'` では、各テストで単独のスクリーンショットやテストごとの動画クリップも生成できます。おなじみの「失敗時にスクリーンショット/動画を保存する」使い勝手を踏襲しています。

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off'(デフォルト)| 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off'(デフォルト)| 任意の tracePolicy の値
}
```

| オプション | 値 | 動作 |
|---|---|---|
| `screenshot` | `'off'`(デフォルト)· `'on'` · `'only-on-failure'` | `'on'` はすべてのテストの後にキャプチャします。`'only-on-failure'` は失敗したテストの後にのみキャプチャします。形式はPNGです。 |
| `video` | `'off'`(デフォルト)· 任意の `tracePolicy` の値 | スクリーンキャストを連続的に記録し、`tracePolicy` と同じ保持ルールに従って各テストのクリップを保持します。形式はWebMで、エンコードには `PATH` 上の `ffmpeg` が必要です。`off` 以外の値を設定するとレコーダーが自動的に起動するため、`filmstrip` や `screencast.enabled` を別途設定する必要はありません。 |

どちらも、トレースモードかつ `traceGranularity: 'test'`(これらが紐づくテスト単位のスコープ)でのみ有効です。それより粗い粒度では何もしません。

- **WebdriverIO** — `screenshot` / `video` はサービスオプションです。`@wdio/allure-reporter` がある場合は、Allureにインラインで添付されます。
- **Selenium** — `DevToolsOptions` で同じオプションを指定します。Allureのランナーアダプターが有効な場合は、`allure-js-commons` 経由でAllureにインラインで添付されます。
- **Nightwatch** — **生成のみ**です。ファイルはトレースの出力ディレクトリに書き出され(マニフェストにも記載されます)、Allureへのインライン添付は行われません。NightwatchにはAllureへのライブ添付APIがないためです。[トレースモードの制限事項](/docs/devtools/limitations)を参照してください。

> `screencast.enabled` は、これとは別の**ライブモード**用の連続 `.webm` 記録であり、トレースモードでは無視されます。トレースモードでは `filmstrip`(トレースに高密度フレームを記録)またはテストごとの `video` を使ってください。スクリーンキャストの調整フィールド(`quality`、`maxWidth`、`pollIntervalMs`、…)は、どちらのレコーダーが動作する場合にも適用されます。

## アーティファクトマニフェスト — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

トレースの隣に `devtools-artifacts-<sessionId>.json` を書き出します。これは汎用のインデックスです。レポーターやCIはこれを読み取って、生成されたアーティファクト(すべてのトレース、スクリーンショット、動画と、各テストの状態)を把握できます。

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // デフォルト: オフ。Allure が検出されると自動的にオン
}
```

- **デフォルトではオフ**です。Allureレポーターが検出されると**自動的に有効**になります。検出対象は、設定内のWebdriverIOの `@wdio/allure-reporter`、または有効なSeleniumの `allure-js-commons` ランタイムです。
- **Nightwatchはオプトイン**です。自動検出に使えるライブのAllureシグナルがないため(`nightwatch-allure` は事後処理型です)、自動的に有効になることはありません。マニフェストが必要な場合は明示的に設定してください。

マニフェストのフォーマットはバージョン2(`manifestVersion: 2`)です。

- アーティファクトのパスはマニフェストのディレクトリからの相対パスなので、ディレクトリを移動できます。ただし、別のWindowsドライブ上のパスは絶対パスのままです。
- テストの結果を決定した試行には `final: true` が付きます。
- 実行時の作業ディレクトリ配下にある `specFile` は、そこからの相対パスで保存されます。作業ディレクトリ外にあるものはアダプターが報告したとおりに保存されるため、絶対パスになる場合があります。
- `TRACEPARENT` がない場合、同じテストのすべての試行は、`DEVTOOLS_RUN_ID` とテストのuidから導出された同じトレースIDを共有します。

フィールド単位のリファレンスは [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts) を参照してください。

## アサーション — `captureAssertions` {#assertions--captureassertions}

アサーションは、トレース内で独立したアクション行として表示されます(デフォルトで有効。無効にするには `captureAssertions: false` を設定します)。

- **`node:assert`** — 3つのJavaScriptアダプターすべてで、`assert.<method>` 行としてキャプチャされます。PythonアダプターはPython自身の `assert` 文を同じようにキャプチャします。[Selenium → Assertions](/docs/devtools/selenium#assertions) のPythonタブを参照してください。
- **WebdriverIOの `expect`** — 成功*および*失敗した `expect(...)` マッチャー(`expect($el).toHaveText(...)`、`toBeExisting()`、…)は、`expect.<matcher>` 行として表示されます。この行には、期待値、要素のソース上の位置、スナップショットが含まれます。マッチャー内部のポーリングコマンドは表示されず、アサーションだけが表示されます。
  - プレーンな値に対する `expect`(`expect(text).toContain('x')`)は、Jestからバンドルされたマッチャーを実行します。このマッチャーはWebdriverIOのアサーションフックを発火しませんが、成功・失敗にかかわらず `expect.<matcher>` 行として `expect` の呼び出し位置に表示されます。失敗した場合は、マッチャーのメッセージが含まれます。
  - これはグローバルの `expect` と `import { expect } from '@wdio/globals'` の両方が対象です。`waitUntil` の条件内の `expect` は待機の行の下にネストされ、ポーリングのたびに置き換わる1行になります。
  - `toHaveText('x', { wait: 0 })` のように独自のオプションを渡した要素マッチャーやブラウザーマッチャーも、expect-webdriverio 8.1.0以前ではフックを発火しません。それでも、実行した読み取りにまとめられ、1つの `expect.<matcher>` 行になります。
- **Nightwatchの `browser.assert.*` / `browser.verify.*`** — ネイティブのアサーションは `assert.<m>` / `verify.<m>` 行として表示されます。

成功したアサーションは緑で、失敗したものはエラーメッセージとともに赤で表示されます。

アサーション行は対象の要素を示すため、選択するとスナップショット内でその要素が枠で囲まれます。

`node:assert` の呼び出し(またはPythonの `assert`)は要素ではなく値を受け取るため、要素はアサートされた値が読み取られた場所から決まります。`assert.equal(await heading.getText(), 'Secure Area')` は `heading` のセレクターを示します。`getHTML` や `getComputedRole` を含め、他の要素の読み取りから得た値でも同様です。

対象になるのは、同じテスト(またはCucumberシナリオ)内で先に行われた読み取りだけです。タイトルやURLのように、要素ではなくページ自体から読み取った値は、どの要素も示しません。ある要素のテキストが同じ値だったとしても同様です。たとえば `assert.notEqual(await browser.getTitle(), 'Secure Area')` では何も枠で囲まれません。WebdriverIOの `browser.getTitle()` はそれ自体が `Page.getTitle` 行になり、`expect(browser).toHaveTitle(...)` はその読み取りにまとめられて1つの `expect.toHaveTitle` 行になります。

## キャプチャコストの計測 {#measuring-capture-cost}

トレースモードの実行はライブモードより遅くなります。キャプチャするアクションごとに、アダプターがドライバー経由でページを読み取るためです。読み取る内容は、URL、タイトル、アクセシビリティツリー、要素リスト、スクリーンショットです。

ネイティブアプリではこれらのページ読み取りは行いません。キャプチャはスクリーンショットとページソースで構成され、要素リストとアクセシビリティツリーはページソースから構築されます。コストの大半はページソースです(Androidのキャプチャの約半分、iOSではその大部分)。

その時間の内訳を確認するには、トレースモードの実行で `DEVTOOLS_CAPTURE_TIMING=1` を設定します。

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

トレースが書き出される時点で、次の情報が出力されます。

- stderrへの表:各読み取りの回数、合計、中央値、p95、最大値と、実行の経過時間のうちキャプチャに費やされた割合
- 生のレコード:キャプチャごとに1行で、トレースの隣の `capture-timing-<pid>.ndjson` に追記されます(ワーカープロセスごとに1ファイル)

各レコードには、コマンド名と、キャプチャのきっかけが記録されます。

- `action`:ユーザーコマンド
- `wait-poll`:待機が発行したコマンド
- `matcher-poll`:WebdriverIOの `expect` マッチャーのポーリング中に行われたキャプチャ
- `final`:最後のアクションの結果に対するWebdriverIOのキャプチャ

アダプターごとの違いは次のとおりです。

- JavaScriptアダプターは、キャプチャのすべての読み取りを一度に発行し、ドライバーはそれらを順番に処理します。そのため、読み取りの発行から完了までの時間には、先行する読み取りを待つ時間が含まれます。`svc` 列はその待ち時間を差し引いた、読み取り自体のコストを示します。`process` は読み取り結果をスナップショットに変換するプロセス内の処理、`capture` はキャプチャ全体です。
- CDPスクリーンキャストがない場合(Safari、Appium)、[`filmstrip`](#dense-filmstrip--filmstrip) レコーダーは200msごとにスクリーンショットをポーリングし、ドライバーをキャプチャと共有します。最後の `filmstrip recorder:` 行には次の情報が表示されます。CDPプッシュモードではスクリーンショットを撮らないため、この行は出力されません。
  - 撮影したスクリーンショットの数と、発行から完了までの時間
  - スキップしたティックの数とその理由
    - `driver busy`:コマンドまたはキャプチャがドライバーを使用していた
    - `fresh frame`:1インターバル未満前に撮影されたキャプチャのスクリーンショットが、すでにフレームになっていた
    - `shot in flight`:前回のスクリーンショットがまだ応答していなかった
  - フレームとして保持した、アクションごとのキャプチャのスクリーンショットの数
- Pythonアダプターは一度に1つずつ読み取り、スクリーンショットと2つのページ読み取りの時間を同じレコード形式で計測します。計測するのはキャプチャを行うコマンドのみです。ネイティブアプリではスクリーンショットとページソースを読み取ります。フィルムストリップ専用のフレームは計測されません。

この変数は計測のみを行います。キャプチャの内容は何も変わりません。設定しない場合は、何も計測・書き出しされません。どのアダプターでも同じように動作します。

## モバイルテスト {#mobile-testing}

Appiumセッションは、ライブモードとトレースモードの両方でキャプチャされます。判別に使うのはデバイスではなく、ケイパビリティ内の**ブラウザー名**です。

- **モバイルWeb**(AndroidのChrome、iOSのSafari):デスクトップと同じDOMベースのスナップショットパイプラインを使います。
- **ネイティブアプリ**(`browserName` なし):ページに注入するDOMスクリプトは無効化され、代わりにAppiumのXMLツリーがスナップショットのシリアライザーに渡されます。
- **ハイブリッドアプリ**:セッションを追ってWebViewに入るのはWebdriverIOだけです。他のアダプターは起動時のケイパビリティで判断します。

トレースの `context-options` にはプラットフォーム、機種、OSバージョンが記録され、ビューアーはそれを使ってフレームに正しいラベルを付けます。サンプルは `pnpm demo:wdio:mobile` で実行できます(`:selenium:mobile`、`:nightwatch:mobile`、`:python:mobile` もあります)。詳しいリファレンスは **[モバイルテスト](/docs/devtools/mobile)** を参照してください。

## アーティファクトの閲覧 {#viewing-the-artifact}

トレースは、公式の **[トレースプレイヤー](/docs/devtools/trace-player)** で開けます。これは、WebdriverIO DevTools UIを読み取り専用の専用プレイヤーモードで動かすものです。

```sh
show-trace trace-<sessionId>.zip          # インストール後は PATH 上の bin を使用
npx show-trace trace-<sessionId>.zip      # または npx 経由
npx show-trace test-results/              # フォルダー配下のすべての zip をテストごとに一覧表示
```

プレイヤーには次の機能があります。

- DOMタイムトラベル
- A11yタブとロケーター選択オーバーレイ
- Copy-for-LLM機能付きのTranscriptタブ
- Errors / Console / Network / Sourceのドックタブ
- シーク可能なタイムライン

同じポータブルな `.zip` は、他のスタンドアロンのトレースビューアーや、Allureレポートの埋め込みビューアーでも開けます。詳しい使い方、機能、キーボードショートカットは **[トレースプレイヤー](/docs/devtools/trace-player)** のページを参照してください。

何もインストールせずにトレースを開きたい場合や、トレースへのリンクを共有したい場合は、[trace.webdriver.io](https://trace.webdriver.io) の[ホスト型プレイヤー](/docs/devtools/trace-player#hosted-player)を使ってください。

- zipはブラウザーのタブ内で解析され、何もアップロードされません。
- `?trace=<url>` でURLからzipを開けます。
- [リンク](/docs/devtools/trace-player#links)で、開いたときに表示するアクションとタブを指定できます。

## A11yタブのロケーター {#locators-in-the-a11y-tab}

各アダプターに含まれる `show-trace` binは、同じアーカイブをDevToolsプレイヤーで開きます。プレイヤーには**A11yタブ**もあります。これはアクションごとにキャプチャされたアクセシビリティツリーで、行をクリックするとその要素のロケーターがコピーされます。

これらのロケーターは、記録したランナー自身の書き方で出力されるため、トレースを生成したフレームワークにそのまま貼り付けられます。

- テキストだけで識別される要素は、WebdriverIOでは `a*=Logout`、Seleniumでは `//a[contains(., "Logout")]` になります。Seleniumでは、それを解決する呼び出しである `By.xpath()` がキャプションとして付きます。
- Nightwatchは `button[type="submit"]` のようなネイティブのCSSロケーターを優先します。Nightwatchは、デフォルトのCSS戦略でセレクター文字列をそのまま読み取る唯一のランナーだからです。一意なCSSロケーターが存在しない場合にのみ、XPath(キャプションは `useXpath()` / `locateStrategy: 'xpath'`)にフォールバックします。
- それ以外のロケーターはすべて、どこでも使えるCSSです。

LLMやエージェントで利用する場合は、`transcript.md` を直接読んでください。アクションをセレクターや値とともに簡潔にMarkdown化したものです。

## さらに詳しく {#learn-more}

- **[トレースプレイヤー](/docs/devtools/trace-player)** — `show-trace` プレイヤーの詳しい使い方、機能、キーボードショートカット。
- **[Allure連携](/docs/devtools/allure)** — トレース、スクリーンショット、動画のアーティファクトをAllureレポートに添付する方法。
- **[クロスフレームワークサポート](/docs/devtools/cross-framework)** — アダプターごとの機能対応表(WebdriverIO / Selenium / Nightwatch)。
- **[トレースモードの制限事項](/docs/devtools/limitations)** — トレースモードで省略されるものと、アダプターごとの既知の制約。
- **[設定リファレンス](/docs/devtools/reference)** — すべてのオプションの一覧。