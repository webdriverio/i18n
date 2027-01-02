---
id: parallel-tests
title: スペックファイル内の並列テスト
description: "mochaOpts.parallelMode または cucumberOpts.parallelMode を使用して、1 つのスペックファイルの Mocha テストや Cucumber シナリオを、それぞれ独自の WebDriver BiDi ブラウジングコンテキストで同時に実行します。これは Playwright の fullyParallel に似た、ブラウザプーリングの一形態です。"
---

v10 以降、WebdriverIO は 1 つのスペックファイルのテストを同時に実行できます。Mocha の各 `it()` や Cucumber の各シナリオは、1 つのワーカーと 1 つのブラウザセッションの中で、それぞれ独自のブラウザウィンドウ（WebDriver BiDi の [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context)）を取得します。独立したテストが多数あるスペックファイルに使用してください。テストがより速く終わり、ワーカープロセスやブラウザセッションを増やす必要もありません。各テストのコストはウィンドウを開くことだけだからです。

これはブラウザプーリングの一形態です。テストはブラウザのプールではなく、1 つのブラウザ内のウィンドウのプールを共有します。Playwright から来た方にとって、`parallelMode: 'userContexts'` は [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file) に最も近いものです。各テストが独自の分離されたコンテキストを取得します。違いは、Playwright がファイルのテストを、それぞれ独自のブラウザを持つ複数のワーカープロセスに分散するのに対し、WebdriverIO は 1 つのワーカーと 1 つのブラウザでそれらを同時に実行する点です。

これは、スペックごとに 1 つのワーカーと 1 つのセッションでスペックファイル全体を並列に実行する [`maxInstances`](./OrganizingTestSuites.md) とは別のものです。この 2 つは組み合わせることができます。`maxInstances` は同時に実行するスペックファイルの数を設定し、`maxParallelContexts` はそれぞれのファイル内で同時に実行するテストの数を設定します。

:::warning 実験的機能
並列モードには実験的な `'wdio:experimentalBiDiCommands'` capability が必要です。これは並列テストだけでなく、すべてのテストで要素コマンドの実装方法を変更します。[BiDi 要素コマンドの動作の変更](#behavior-changes-of-the-bidi-element-commands)を参照してください。
:::

## 並列モードを有効にする {#enable-parallel-mode}

以下が必要です：

- WebDriver BiDi セッション（`'wdio:enforceWebDriverClassic': true` を設定しない限りデフォルト）
- `'wdio:experimentalBiDiCommands': true` capability
- `@wdio/mocha-framework` または `@wdio/cucumber-framework`。Jasmine は並列モードをサポートしていません。Vitest では、`test.concurrent` と [`vitestOpts.parallelMode`](./VitestFramework.md#configuration) を使用してください。

Chrome および Edge の 137 から 156 は、スクリーンショットなどの大きな BiDi メッセージのたびに遅くなります（[crbug.com/577213792](https://issues.chromium.org/issues/577213792)）。Chrome 157 または Edge 158 以降を使用してください。

セッションが BiDi を使用していない場合、または capability がない場合、WebdriverIO は警告をログに出力し、テストを 1 つずつ順番に実行します。`parallelMode` がなければ、何も変わりません。

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

スペックファイルに変更は必要ありません：

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

両方のテストがそれぞれ独自のウィンドウで同時に実行されます。`browser.url()`、`$()`、`expect()` は、それらを呼び出したテストのウィンドウに対して動作します。

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

フィーチャーファイルの各シナリオは、それぞれ独自のウィンドウで実行されます。プロファイル（`cucumberOpts.profiles`、`cucumberOpts.file`）、行番号付きのスペック（`--spec ./features/login.feature:5`）、および `tags`、`name`、`order`、`strict`、`dryRun`、`failFast`、`retry`、`retryTagFilter` オプションは、順次実行と同様に動作します。フィーチャー、シナリオ、ステップ、フックは、`ignoreUndefinedDefinitions`、`failAmbiguousDefinitions`、`tagsInTitle`、`scenarioLevelReporter` を使用した場合も含め、順次実行と同様にレポートされます。

## オプション {#options}

| オプション | 値 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | 未設定（順次実行） | 並列モードを有効にし、テスト間でどこまで共有するかを選択します。 |
| `maxParallelContexts` | number | `os.cpus().length` | 同時に実行するテストの数。 |

両方とも `mochaOpts` または `cucumberOpts` に設定します。

`maxParallelContexts` はスロットの数を設定します。各スロットは一度に 1 つのテストを実行し、現在のテストの実行中に次のテストのウィンドウを開き、前のウィンドウをバックグラウンドで閉じます。そのため、最大で 3 × `maxParallelContexts` 個のウィンドウと、セッションの最初のウィンドウが短時間開いている可能性があります。各スロットは、実行中のウィンドウ、事前に開かれたウィンドウ、閉じている最中のウィンドウをそれぞれ 1 つずつ保持できます。並列モードは、自身が開いたウィンドウのみを閉じます。

## `contexts` と `userContexts` の選択 {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| テストごとのウィンドウ | あり | あり |
| Cookie、`localStorage`、service worker | すべてのテストで共有 | テストごとに分離（[user context](https://w3c.github.io/webdriver-bidi/#user-context)） |
| ログイン | テストがセッション Cookie を再利用する場合は 1 回 | すべてのテストで |
| ドライバーのサポート | 任意の BiDi ブラウザ | `browser.createUserContext()` のサポートが必要。ない場合は実行が失敗する |

デフォルトでは `'contexts'` を選択してください。テストが互いの Cookie やストレージを参照してはならない場合、たとえば異なるユーザーとしてログインするテストの場合は、`'userContexts'` を選択してください。`'contexts'` と同様に、`'userContexts'` も、セッションが WebDriver BiDi でない場合や capabilities に `'wdio:experimentalBiDiCommands'` がない場合は、警告を出して順次実行にフォールバックします。ドライバーが `browser.createUserContext` をサポートしていない場合は、フォールバックせずに実行が失敗します。

テストが `browser.newWindow(url)` で開いたタブやウィンドウは、そのテストのウィンドウから開かれるため、テストの Cookie とストレージを持ちます。テストの Cookie とストレージの分離の外側でウィンドウを開くには、`browser.browsingContextCreate()` で作成し、`browser.browsingContexts()` からそのブラウジングコンテキストを取得します：

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## 各テストが所有するもの {#what-each-test-owns}

並列テスト内では、以下のコマンドはテスト自身のウィンドウに対して動作します：

- ナビゲーション：`url`、`back`、`forward`、`refresh`、`getUrl`、`getTitle`
- 要素コマンド：`$`、`$$`、`shadow$`、`click`、`setValue`、`getText`、`waitFor*` コマンドなど
- `execute`、`actions`、`addInitScript`
- Cookie：`getCookies`、`setCookies`、`deleteCookies` は、[BiDi 要素コマンドの動作の変更](#behavior-changes-of-the-bidi-element-commands)で説明されているとおり、テストのウィンドウの Cookie（`'userContexts'` の場合はその user context の Cookie）を使用します
- `mock()`：並列テストで作成されたモックは、そのテストのウィンドウとそのフレームのリクエストのみをインターセプトして記録するため、2 つのテストが同じ URL をモックできます。テストは、`wdio.conf.ts` の `beforeSuite` で作成された同じ URL のモックを上書きできます。テストのモックはそのウィンドウで応答し、`beforeSuite` のモックは他のウィンドウで引き続き応答します。デフォルトのモックを `beforeSuite` で作成し、テスト内、またはスペックファイルの `before()` や `beforeEach()` フック内でそれを上書きしてください。[どのモックがリクエストに応答するか](/docs/api/mock#which-mock-answers-a-request)を参照してください
- `mockClearAll()`、`mockRestoreAll()`：テストが作成したモックのみ（その `before()` フック内や、テストが開いたタブで作成されたものも含む）。`wdio.conf.ts` の `beforeSuite` フックでテストウィンドウの外側で作成されたモックは残ります
- スクリーンショット：`saveScreenshot`、`takeElementScreenshot`

## 並列モードで例外をスローするコマンド {#commands-that-throw-in-parallel-mode}

一部のコマンドはブラウザ全体またはセッション全体に作用するため、単一のテストのウィンドウを対象にできません。並列テスト内では、他のテストに影響を与える代わりに例外をスローします：

| コマンド | 理由 | 代替手段 |
| --- | --- | --- |
| `getWindowSize`、`setWindowSize` | OS のウィンドウが共有されている | テストのページのサイズ設定には `browser.setViewport()` を使用してください。並列テストは 1 つの OS ウィンドウを共有します |
| `throttleNetwork`、`throttleCPU` | ブラウザ全体に適用される | それらのテストは並列モードなしで実行してください |
| `closeWindow`、`switchToParentFrame` | すべてのテストが共有するフォーカス中のウィンドウを変更する | 各テストを独自のウィンドウ内に留めてください |
| `reloadSession`、`setTimeout` | すべてのテストが共有するセッションを変更する | `wdio.conf.ts` の `before` フックで呼び出してください |
| `acceptAlert`、`dismissAlert`、`getAlertText`、`sendAlertText` | アラートはブラウジングコンテキストに属する | `browser.url()` が返すコンテキストで呼び出してください：`const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`。`sendAlertText(text)` の代わりに `page.acceptAlert(text)` を使用してください。`dismissAlert()` と `getAlertText()` もコンテキスト上で動作します |
| `getComputedRole`、`getComputedLabel` | WebDriver BiDi では読み取れない | それらのテストは並列モードなしで実行してください |

`switchWindow` は、並列モードだけでなく、v10 ですべての WebDriver BiDi セッションから削除されました。``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` という例外をスローします。コンテキストに切り替える代わりに、コンテキストオブジェクトを保持してください。

WebdriverIO は、`dialog` イベントをリッスンしているものがない限り、プロンプトを自動的に閉じます。そのため、テストからプロンプトに応答する前にリスナー（`browser.on('dialog', () => {})`）を登録してください。

その他の WebDriver Classic コマンドもすべて例外をスローします。許可されているのは `status`、`getTimeouts`、`getWindowHandles` のみです。Classic コマンドを呼び出していないのに、並列モードで WebdriverIO のコマンドが WebDriver Classic にフォールバックする場合は、[報告してください](https://github.com/webdriverio/webdriverio/issues/new/choose)。

## フックとタイムアウト {#hooks-and-timeouts}

### Mocha {#mocha-1}

- スペックファイル内の `before()` と `after()` は、各テストが独自のウィンドウを持つため、`describe` ごとに 1 回ではなく**テストごとに 1 回**実行されます。各テストは、そのウィンドウ内で `before`、`beforeEach`、テスト、`afterEach`、`after` を実行します。スペックファイルごとに 1 回だけ実行すべきセットアップは、`wdio.conf.ts` の `beforeSuite` / `afterSuite` フックに記述してください。これらはどのテストウィンドウの外側でも 1 回だけ実行されます。
- 各テストが独自のフックを実行するため、失敗したフックは自身のテストにのみ影響します。失敗した `before()` や `after()` は、並列モードではテストごとに 1 回実行されるため、`describe` につき 1 回ではなく、テストごとに 1 回レポートされます。失敗した `beforeEach()` や `afterEach()` は、`describe` 内の他のテストを停止しません。順次実行では、Mocha はそれらをスキップします。`failHookAffectedTests`（デフォルト）では、失敗した `before()` や `beforeEach()` によってスキップされたテストは、順次実行と同じテキストで失敗します。異なる可能性があるのはフックのタイトルのみです。失敗した `beforeEach()` は自身のウィンドウのテスト名を示します（`"before each" hook for "t2"`）が、順次実行ではすべてについて最初のテスト名を示します。
- `mochaOpts.timeout` のみが適用されます。テストやフック内の `this.timeout()` は例外をスローし、`it(...).timeout()` や `describe` のタイムアウトは警告とともに無視されます。[Mocha のタイムアウトと WebdriverIO のフック](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)を参照してください。
- `mochaOpts.bail` と Mocha のリトライ（`mochaOpts.retries`、`describe` 内の `this.retries(n)`、`it(...).retries(n)`）はサポートされておらず、実行が失敗します。テストやフック内の `this.retries()` は例外をスローします。[WebdriverIO のリトライ](./Retry.md)（`it(title, fn, retries)`）は並列モードで動作します。
- `.only()`、`this.skip()`、`grep`、`fgrep`、`invert` は順次実行と同様に動作します。
- どのテストも await していないエラー（たとえば例外をスローするタイマー）は、そのエラーが発生したウィンドウのテストまたはフックを失敗させ、他のテストは続行されます。順次実行と同様に、未処理のリジェクションはテストを失敗させず、`mochaOpts.allowUncaught` ではエラーがワーカーを終了させます。テストの終了後、他のテストがまだ実行中に発生したエラーは、実行を失敗させてログに出力されますが、どのテストにも表示されません（順次実行では、その時点で実行中のテストに表示されます）。最後のウィンドウが閉じた後は、順次実行と同様に、そのようなエラーはワーカーを終了させます。テストの外側でコードが作成したイベントエミッターからのエラー、および Node.js 22 での `queueMicrotask()` からのエラーについても同様です。そこではテストのウィンドウがわからないためです。
- `mochaOpts.dryRun`、`forbidPending`、`checkLeaks` は、まだ並列モードでは適用されません。テストは実行され、ペンディングのテストは失敗せず、グローバルリークはレポートされません。

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` および `wdio.conf.ts` の `beforeFeature` / `afterFeature` フックは、フィーチャーごとに 1 回ではなく、ワーカーごとに 1 回実行されます。`BeforeAll` / `AfterAll` は、開始時と終了時に 1 回ずつレポートされます。順次実行と同様に、`BeforeAll` は最初のフィーチャーのフックとして、`AfterAll` は最後のフィーチャーのフックとしてレポートされます。`beforeFeature` / `afterFeature` は最初のフィーチャーファイルの uri とフィーチャーのみを受け取ります。これは、グループ化されたスペックなど、1 つのワーカーが複数のフィーチャーファイルを実行する場合に重要です。これらはどのシナリオのウィンドウの外側でも実行されるため、ウィンドウを必要とするコマンドを使用してはなりません。
- `Before` / `After`、`BeforeStep` / `AfterStep`、および `wdio.conf.ts` のシナリオフックとステップフックは、すべてのシナリオについて、そのシナリオのウィンドウ内で実行されます。
- `cucumberOpts.strict` は、Cucumber と同様にデフォルトで `true` です。ペンディングのステップは実行を失敗させます。成功させるには `strict: false` を設定してください。
- `failFast` では、他のウィンドウですでに実行中のシナリオは、最初の失敗の後も完了まで実行されます。開始していないシナリオは、順次実行と同様にスキップとしてレポートされます。
- `ignoreUndefinedDefinitions: true` では、曖昧なステップ（`failAmbiguousDefinitions: false` の場合）は実行を失敗させます。順次実行ではこの場合成功します。
- Cucumber のフォーマッター（`format`、`formatOptions`、`publish`）は実行されないため、ファイルを書き込みません。
- どのステップも await していないエラー（たとえば例外をスローするタイマーや未処理のリジェクション）は、順次実行と同様に、そのエラーが発生したウィンドウのステップまたはフックを失敗させ、他のシナリオは続行されます。シナリオの終了後、他のシナリオがまだ実行中に発生したエラーは、実行を失敗させてログに出力されますが、どのステップにも表示されません（順次実行では、その時点で実行中のステップに表示されます）。シナリオの外側でコードが作成したイベントエミッターからのエラー、および Node.js 22 での `queueMicrotask()` からのエラーについても同様です。そこではシナリオのウィンドウがわからないためです。`BeforeAll` / `AfterAll` 内のエラーは、順次実行と同様にそのフックを失敗させます。

### 両方のフレームワーク {#both-frameworks}

テストのウィンドウは、テストが終了するとすぐに閉じられます。テスト終了後も実行し続けるタイマーや Promise を開始しないでください。

## BiDi 要素コマンドの動作の変更 {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` は、順次実行か並列実行かにかかわらず、セッションのすべてのテストで、いくつかの要素コマンドの実装を置き換えます：

- `addValue` と `clearValue` は、信頼されたキーイベントではなく、合成 DOM イベントをディスパッチします。
- `getAttribute` は、プロパティ値と属性値について WebDriver のルールに従います。
- `click` は Actions API を通じて送信されます。
- `about:blank` のようなホストのないページでは、`setCookies` は `domain` のない Cookie に対して例外をスローします。
- `getCookies`、`setCookies`、`deleteCookies` は、Puppeteer と同様に、ウィンドウの Cookie jar（その user context の WebDriver BiDi ストレージパーティション）を使用します。`getCookies` と `deleteCookies` は、どのページが開いているかにかかわらず、ページがドメインとパスによって参照する Cookie、またはフィルターに `domain` がある場合はそのドメインの Cookie を対象にします。Secure Cookie とパーティション化（CHIPS）Cookie も結果に残り、別のトップレベルサイトの下でパーティション化されたページホストの Cookie も含まれます。`setCookies` は `domain` を指定されたとおりに送信します。`example.com` はホストのみの Cookie となり、`.example.com` はサブドメインにも送信されます。`getCookies(filter, sourceOrigin)` はそのオリジンの WebDriver BiDi ストレージパーティションを読み取り、`getCookies(filter, null)` はウィンドウのすべての Cookie を読み取ります。結果の `sameSite` は小文字になります。BiDi のエラーは WebDriver Classic でリトライされません。

Classic の動作に依存するテストを見つけるために、この capability を設定し、`parallelMode` なしで一度スイートを実行してください。

## レポーター {#reporters}

[`@wdio/reporter`](./CustomReporter.md) を拡張するレポーターは、並列テストを正しいスイートの下にレポートし、コマンドをそれを送信したブラウジングコンテキストのテストに紐付けます。

`@wdio/allure-reporter` は Mocha と Cucumber で並列モードをサポートしています。Mocha では、テストとその `afterEach()` および `after()` フックが終了したときにテストの結果を書き込みます。並列モードでは `before()` と `after()` フックがテストごとに 1 回実行されるため、レポートにはそれらのフィクスチャがテストごとに 1 回表示されます。Cucumber では、各シナリオが独自の結果、ステップ、添付ファイルを保持します。

`@wdio/spec-reporter` は並列モードをサポートしています。テストが同時に実行される場合でも、Mocha の各 `describe` ブロックと Cucumber の各シナリオは、それぞれの親の下に表示されます。

`@wdio/cucumberjs-json-reporter` は並列モードをサポートしています。各シナリオは独自のステップ、フック、ステップ行、添付ファイルを保持します。WebdriverIO の `after` フックなど、シナリオの外側で実行されるコードからの添付ファイルは、最後に開始したシナリオに紐付けられます。失敗した `BeforeAll` または `AfterAll` フックは、紐付けるシナリオがないため JSON に含まれません。

`@wdio/html-reporter` は Mocha と Cucumber で並列モードをサポートしています。フックからのものやテスト終了後のものも含め、各ログ、スクリーンショット、動画を、それを送信したテストの下に表示します。`AfterAll` フックや `browser.on()` コールバック（リスナーはセッション全体を対象とし、すべてのテストウィンドウのイベントを受け取ります）など、テストの外側で実行されるコードからのイベントは、最後に開始したテストに紐付けられ、レポーターは警告をログに出力します。最初のテストより前のイベント（たとえば設定の `before` フック）は、最初に開始したテストに紐付けられます。

`@wdio/video-reporter` は、各並列テストを個別の動画に記録し、Allure でそのテストに添付します。

カスタムレポーターは、次のテストが開始する前にテストが終了すると想定してはなりません。[レポーターと並列テスト](./CustomReporter.md#reporters-and-parallel-tests)を参照してください。

## クラウドベンダー {#cloud-vendors}

クラウドベンダーは、ブラウザセッションごとに 1 つの動画、1 セットのログ、1 つのテストステータスを記録します。並列モードでは多数のテストがそのセッションを共有するため、ベンダーのダッシュボードは動画、ログ、成功/失敗ステータスをテストごとに分割できません。`userContexts` では、ベンダーのグリッドが `browser.createUserContext`（Mocha では `browser.removeUserContext` も）をサポートしている必要もあります。並列モードは、まだどのクラウドベンダーでもテストされていません。

クラウドベンダーで実行する場合は、並列モードをオフのままにし、[`maxInstances`](./OrganizingTestSuites.md) を使用してスペックファイルを並列に実行することをお勧めします。オフにするには、フレームワークのオプションから `parallelMode` を削除してください。`'wdio:experimentalBiDiCommands'` のみを削除した場合、テストは 1 つずつ順番に実行され、毎回の実行で警告がログに出力されます。

## トラブルシューティング {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

capability に `'wdio:experimentalBiDiCommands': true` を追加してください。これがない場合、テストは 1 つずつ順番に実行されます。Cucumber では、メッセージは `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities` となります。

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

セッションが WebDriver Classic を使用しています。capability から `'wdio:enforceWebDriverClassic': true` を削除するか、WebDriver BiDi をサポートするブラウザとドライバーを使用してください。Cucumber では、メッセージは `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.` となります。

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

ドライバーが user context を作成できません。`parallelMode: 'contexts'` を使用するか、ブラウザとドライバーを更新してください。Cucumber では、メッセージは `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).` となります。

### `... is not supported inside parallel mode tests because ...` または `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

テストが[並列モードで例外をスローするコマンド](#commands-that-throw-in-parallel-mode)のコマンドを呼び出しました。表に記載されている代替手段を使用してください。

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

`mochaOpts.bail` または `mochaOpts.retries`、あるいはエラーで示されたテストの `this.retries(n)` / `.retries(n)` を削除するか、`parallelMode` なしでスペックファイルを実行してください。並列モードでテストをリトライするには、[WebdriverIO のリトライ](./Retry.md)（`it(title, fn, retries)`）を使用してください。

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

スペックファイルに `before()` または `after()` フックがあります。これらはすべてのテストで実行されます。1 回だけ実行すべきセットアップは、`wdio.conf.ts` の `beforeSuite` / `afterSuite` に移動してください。

## 関連ページ {#related-pages}

- [テストスイートの整理](./OrganizingTestSuites.md)：`maxInstances` でスペックファイルを並列に実行する
- [シャーディング](./Sharding.md)：スイートを複数のマシンに分割する
- [フレームワーク](./Frameworks.md)：Mocha と Cucumber のすべてのオプション
- [自動化プロトコル](./AutomationProtocols.md)：WebDriver BiDi と WebDriver Classic