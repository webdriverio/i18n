---
id: customreporter
title: カスタムレポーター
description: "@wdio/reporter をベースに WDIO テストランナー用のカスタムレポーターを作成し、ランナーイベントを処理して NPM に公開する方法。"
---

WDIO テストランナー向けに、ニーズに合わせた独自のカスタムレポーターを作成できます。しかも簡単です！

必要なのは、`@wdio/reporter` パッケージを継承した node モジュールを作成することだけです。これにより、テストからメッセージを受け取れるようになります。

基本的なセットアップは次のようになります:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * デフォルトでレポーターが出力ストリームに書き込むようにする
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

このレポーターを使用するには、設定の `reporter` プロパティに割り当てるだけです。


`wdio.conf.js` ファイルは次のようになります:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * インポートしたレポータークラスを使用する
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * レポーターへの絶対パスを使用する
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

レポーターを NPM に公開して、誰でも使えるようにすることもできます。パッケージ名は他のレポーターと同様に `wdio-<reportername>-reporter` とし、`wdio` や `wdio-reporter` などのキーワードでタグ付けしてください。

## イベントハンドラー {#event-handler}

テスト中に発生するいくつかのイベントに対してイベントハンドラーを登録できます。以下のハンドラーはすべて、現在の状態や進捗に関する有用な情報を含むペイロードを受け取ります。

これらのペイロードオブジェクトの構造はイベントによって異なりますが、フレームワーク（Mocha、Jasmine、Cucumber、Vitest）間で統一されています。カスタムレポーターを一度実装すれば、すべてのフレームワークで動作するはずです。

以下のリストには、レポータークラスに追加できるすべてのメソッドが含まれています:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // 実験的機能、「レポーターと並列テスト」を参照
    onSuiteRetry() {}
    onUnitStart() {} // 実験的機能、ユニット API を参照
    onUnitRetry() {} // 実験的機能、ユニット API を参照
    onUnitEnd() {} // 実験的機能、ユニット API を参照
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

メソッド名を見れば、その内容はほぼ明らかです。

`onTestPass`、`onTestFail`、`onTestSkip`、`onTestPending` の後、すべてのフレームワークは同じテストに対して `onTestEnd` を呼び出します。Cucumber も同様で、各ステップ（`scenarioLevelReporter` の場合は各シナリオ）ごとに呼び出します。テストがリトライされる場合、失敗した試行は `onTestRetry` で終わり、`onTestEnd` は呼ばれません。Cucumber のステップレベルでは、シナリオがリトライされます。失敗したステップには `onTestFail` の代わりに `onTestRetry` が呼ばれ、失敗した試行のすべてのステップは通常どおり `onTestEnd` で終わります。そして `onSuiteRetry` が次の試行を開始し、失敗した試行のステップを `this.counts` から削除します（Mocha のリトライと同様に、`this.counts.hooks` はすべての試行のフックを保持します）。`onSuiteRetry` は新しい `suite.retries` と、失敗した試行のテストおよびフックを参照できます。ベースクラスはその後でそれらをクリアします。テストに関する処理は、結果メソッドではなく `onTestEnd` で完了させてください。Cucumber の `BeforeAll` や `AfterAll` は、どのシナリオにも属さず一度だけ実行されます。開始時に `onHookStart`、終了時に `onHookEnd`（失敗時は `error` 付き）としてフィーチャースイートの下に届き、`hookKind` は `beforeAll` / `afterAll`、`hookSuiteUid` はフィーチャーの uid に設定されます。成功したものも届くため、その本体のコマンドやログはそのフックに属します。WebdriverIO 独自の `beforeFeature` / `afterFeature` フックはフックイベントを送信しません。

特定のイベントで何かを出力するには、親クラス `WDIOReporter` が提供する `this.write(...)` メソッドを使用します。このメソッドは、レポーターのオプションに応じて、内容を `stdout` またはログファイルにストリームします。

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

テストの実行をいかなる方法でも遅延させることはできない点に注意してください。

すべてのイベントハンドラーは同期的な処理を実行する必要があります（そうしないと競合状態が発生します）。

各イベントのイベント名を出力するカスタムレポーターの例が掲載されている [サンプルセクション](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) もぜひ確認してください。

コミュニティにとって有用なカスタムレポーターを実装した場合は、遠慮なくプルリクエストを送ってください。そのレポーターを一般公開できるようにします！

また、`Launcher` インターフェース経由で WDIO テストランナーを実行する場合、次のようにカスタムレポーターを関数として適用することはできません:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // CustomReporter はシリアライズできないため、これは動作しません
    reporters: ['dot', CustomReporter]
})
```

## レポーターと並列テスト {#reporters-and-parallel-tests}

[スペックファイル内の並列テスト](./ParallelTests.md) では、1 つのスペックファイルのテストが重なり合います。あるテストの `onTestStart` が別のテストの `onTestEnd` より前に来ることがあり、異なるテストのコマンドが入り混じります。`WDIOReporter` はこれを自動的に処理します。並列モードでは、フレームワークのイベントに 2 つの追加フィールドが含まれます:

- `suite:start`、`hook:start`、`test:start` の `parentUid`: 所属するスイートの uid（トップレベルのスイートでは `null`）。レポーターはスイート、フック、テストを、最後に開始したスイートではなく、このスイートに追加します。
- テストイベントおよびコマンドイベントの `contextId`: テストのブラウジングコンテキスト。レポーターはコマンドの出力を、そのコンテキストで実行されたテストに追加します。Vitest では、並行テスト（`test.concurrent`、`describe.concurrent`）を含むスペックファイルのすべてのテストが `contextId` を持ちます。これはブラウジングコンテキストではなく、Vitest のテストの id です。

イベントにこれらのフィールドがある場合、テスト、フック、スイートの stats もそれらを保持します。`onTestEnd(test)` では、`test.contextId` がテストのブラウジングコンテキスト、`test.parentUid` がそのスイートの uid です。並列モードでない場合、stats にはこれらのプロパティはありません。

そのため、レポーターの `suites`、`tests`、`hooks` のツリーは正しいものになります。レポーターが独自の状態を保持する場合は、単一の現在のテストを追跡するのではなく、テストやスイートの `uid` をキーにしてください。

コンソール出力やカスタムの `process.emit` イベントなど、イベントを伴わない出力には `uid` がありません。`this.getContextTest()` を呼び出すと、それを書き込んだブラウジングコンテキストのテストを取得できます。並列モードでは、そのコンテキストで最後に開始したテストを返します。これはその `test:end` の後、つまり `afterEach` や `after` フックの実行中も同様です。そのコンテキストでテストが開始されていない場合や `context:end` の後では `undefined` を返します。並列モードでない場合は、最後に開始したテストを返します。並列テストの `before()` フックはその `test:start` より前に実行されるため、その時点ではまだどのテストもコンテキストを所有していません。`this.getContextId()` は生のコンテキスト id を返し、これはテスト全体を通じて同じです。

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

一部のフレームワークは、失敗したフックのエラーを 1 回だけ、テストの失敗としてカウントします。Vitest は `beforeEach` と `afterEach` でこれを行い、テストはフックのエラーで失敗します。そのようなフックは `hook.failedTestUid`（そのテストの uid）を持ち、テストもそのエラーを持ちます（テスト本体も失敗した場合は、`test.errors` 内に自身のエラーと並んで格納されます）。フックは失敗として表示しますが、追加の失敗としてはカウントしないでください。Vitest が再実行する（`retry`）試行のフックも `hook.retried === true` を持ちます。その試行のエラーは `test:retry`（`onTestRetry`）にあり、そのテストの stats は `test.retried === true` を持ちます（すべてのフレームワークで）。失敗をカウントするには、`@wdio/reporter` のヘルパー `hookCountsAsFailure(hook)` を使用し、`test.retried` のテストをスキップしてください。これにより、レポーターが WebdriverIO のレポーターと同じルールに従うようになります:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // リトライされた試行はカウントしない: test:fail の代わりに test:retry が届く
    }
}
```

`failedTestUid`、`retried`、`hookCountsAsFailure` は実験的機能です。

並列テストの `afterEach` および `after` フックは、その `test:end` の後に実行されます。コンテキストが完了したタイミングを知るには、`onContextEnd(payload)` を使用してください。これはテストの最後のフックの後（Cucumber では、シナリオの最後の試行の `After` フックの後）に呼び出され、その後そのコンテキストはイベントを送信しません。ペイロードには `cid`、`specs`、`uid`（コンテキストの最後のテスト。ステップのない Cucumber シナリオの場合はシナリオ）、`contextId` が含まれます。レポーターがそのコンテキストのために保持しているものは、ここでクローズまたは書き出してください。

:::warning Experimental

`context:end` と `onContextEnd` は実験的機能です。現時点では Mocha および Cucumber の `parallelMode` と Vitest の並行テストのみがこれらを送信し、名前やペイロードは変更される可能性があります。

:::

### ユニット {#units}

ユニットとは、すべての試行を含む 1 つのテストまたはシナリオです。並列モードでは、ユニットは最初のイベントから `context:end` までの 1 つのブラウジングコンテキストです。逐次実行では、ユニットはテスト、または Cucumber のシナリオ（ステップレベルではシナリオのスイート）です。どちらのモードでも、レポーターのテストごとの状態にはユニットをキーとして使用します。

`ReporterUnit` には次のフィールドがあります:

| フィールド | 説明 |
|-------|-------------|
| `contextId` | 並列ユニットのブラウジングコンテキスト。逐次実行では `undefined`。 |
| `stats` | シナリオ（Cucumber のステップレベル）またはテスト。開始前は `undefined`。例えば Mocha の `parallelMode` の `before all` フック内など（そのユニットは `hook:start` で開始されます）。 |
| `test` | ユニット内で最後に開始したテストまたはステップ。 |
| `attempt` | 最初の試行では `0`。次の試行の開始時に変わります。つまり次の `test:start`、またはステップレベルの Cucumber シナリオでは `suite:retry` のときです。 |
| `ended` | `onUnitEnd` 以降は `true`。 |

レポーターは次のメソッドを呼び出します。これらの中では、`getContextUnit()`、`unitState()`、`attemptState()` はイベントのユニットを使用します:

- `onUnitStart(unit)`: 並列コンテキストの最初のイベント時（終了したコンテキストにおける `test:start`、`test:pending`、またはシナリオの `suite:start` は新しいユニットを開始します）、または逐次実行のテストやシナリオの開始時。
- `onUnitRetry(unit)`: 試行が失敗し、再実行されるとき（`test:retry`、`suite:retry`）。ベースクラスがその試行の stats をクリアする前に呼ばれます。
- `onUnitEnd(unit)`: `context:end` のとき。逐次実行では、テストの `afterEach` フックの後（次のフック、テスト、スイートのイベント時）、またはシナリオの `suite:end` のとき。`test:end` のないテストは、次のユニットが開始されたとき、またはそのスイートの終了時に終了します。それ以外の場合、ユニットは `runner:end` で終了します。`onUnitEnd` は `onContextEnd` およびシナリオの `onSuiteEnd` の後に呼ばれるため、これらのメソッドではまだ開いているユニットを参照できます。ユニットを終了させるその他のイベント（次のフック、テスト、スイート、`runner:end`）では、そのイベントの `on*` メソッドの前に呼ばれます。

ユニットを見つけ、その状態を保持するには次のメソッドを使用します:

- `this.getContextUnit(contextId?)`: 呼び出し元のユニット。`on*` メソッド内では、イベントのユニットです。それ以外では、呼び出し元の並列コンテキストのユニット、または逐次ユニットです。`contextId` を指定すると、そのコンテキストの最後のユニットになります。ユニットとその状態は、`runner:end` の後もレポーターの存続期間中保持されます。ランナーイベント、スイートイベント（Cucumber のシナリオを除く）、`hookKind` を持ちコンテキストを持たない `beforeAll` / `afterAll` フック、および最初の並列コンテキスト以降のどのコンテキストにも属さないコードに対しては `undefined` を返します。
- `this.unitOf(stats)`: スイート、フック、テストの stats のユニット。
- `this.unitState(key, init, target?)`: ユニットに対するレポーターの状態。`init(unit)` は最初の呼び出し時に実行され、以降は同じ値が返されます。ユニットがない場合は `undefined` を返します。`target` はコンテキスト id またはユニットです。
- `this.attemptState(key, init, target?)`: `unitState` と同様ですが、ユニットの試行ごとに新しくなります。

非同期の `on*` メソッドでは、イベントのユニットは最初の `await` の前でのみ判明します。それを保持し（`const unit = this.unitOf(test)`）、`await` の後で `unitState()` / `attemptState()` に渡してください:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

このレポーターは各テストの行を `unitState` に保持し、テストが同時に実行される場合でも `onUnitEnd` でそれらを出力します:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### ツリーヘルパー {#tree-helpers}

レポーターは各 stats オブジェクトのスイートを保持しています。独自に管理することなくツリーを読み取るには、次のメソッドを使用します:

- `this.parentOf(stats)`: スイート、フック、テストの stats を保持するスイート。ルートスイート直下の stats オブジェクトでは `undefined`。
- `this.pathOf(stats)`: stats の上位にあるスイート。最も外側から順に並び、ルートスイートは含みません。
- `this.depthOf(stats)`: それらのスイートの数。

### ログとコマンドの所有者 {#owner-of-a-log-and-a-command}

イベントを伴わないログの場合、`getContextTest()` が常にその所有者を返すとは限りません。フック内では、`undefined` や最後に開始したテストを返すことがあります。`this.getContextOwner()` を呼び出すと、呼び出し元の出力を所有する stats を取得できます。それは、その並列コンテキストのテスト、なければそのコンテキストの開いているフック（テストの前、および `suite:retry` の後から次の試行がステップを開始するまで）、なければ `hookKind` を持ちコンテキストを持たない開いている `beforeAll` / `afterAll` フック、なければ逐次実行の Cucumber シナリオにおける最初のステップより前の、そのシナリオの開いているフック（`hookKind` を持つもの）です。並列実行でコンテキストがなく、並列テストも実行されていない場合、所有者は最後に開始したテストではなく、最後に開かれたユニットの最後のテストです。それ以外のすべての場合は、`getContextTest()` と同じです。`getContextTest()` と `getContextId()` の動作は変わりません。

### フック {#hooks}

フレームワークはフックに次のフィールドを送信できます。`hookKind` を送信しないフレームワークでは、フックのタイトルを使用する従来のレポーターの所有者ルールが維持されます。フレームワーク用のアダプターを作成する場合は、新しいルールを適用するために `hookKind` を送信してください。

- `hook.hookKind`: `'beforeAll'`、`'beforeEach'`、`'afterEach'`、`'afterAll'`、`'beforeStep'`、または `'afterStep'`。
- `hook.hookSuiteUid`: `beforeAll` / `afterAll` フックを宣言しているスイートの uid。
- `this.hookOwner(hook)`: フックの所有者（`ReporterUnit | SuiteStats | undefined`）。これはフックのユニットであり、フックにユニットがない場合は `undefined` です。`hookKind` を持ちコンテキストを持たない `beforeAll` / `afterAll` フックの場合は、スイート（`hookSuiteUid`、なければ `parentOf(hook)`）です。そのフックがルートスイートのフック（例えば Mocha のルートの `before`）である場合も `undefined` です。
- `isContextlessAllHook(hook)`（`@wdio/reporter` のエクスポート）: `hookKind` を持ちコンテキストを持たない `beforeAll` / `afterAll` フックの場合に `true`。このようなフックはユニットではなく、そのスイートに属します。
- `this.isFeatureHook(hook)`: Cucumber のフィーチャーのフック（`BeforeAll` / `AfterAll`）の場合に `true`。つまりフックのスイートが `feature` である場合です。
- `hook.output`: `hookKind` を持ちコンテキストを持たない `beforeAll` / `afterAll` フック、テストの前に実行される並列コンテキストのフック、および逐次実行の Cucumber シナリオで最初のステップより前にある `hookKind` を持つフック（`Before`）のコマンド。この配列は最初のコマンドの後に存在するようになります。
- `suite.isRoot`: レポーターのルートスイート（`this.currentSuites[0]`）の場合にのみ `true`。どのスイートにも属さないテストやフック、例えば `describe()` のない Mocha の `it()` や `before()` を持ちます。`suite:start` は受け取りません。これを見つけるには、タイトル `(root)` ではなくこのフィールドを使用してください。
- `test.file`: テストのスペックファイルのパス（Cucumber ではフィーチャーファイル）。フレームワークが送信する場合に設定されます（Mocha、Jasmine、Cucumber、Vitest は送信します）。グループ化されたスペックファイルでは、どの `describe()` にも属さない Mocha の各テストはそれぞれ独自のスペックファイルを持ちます。どの `describe()` にも属さない Jasmine のテストはファイルを持ちません。
- `hookStats.state`: ベースレポーターは、フックが失敗した場合は `'failed'`、フレームワークがフックをスキップした場合（Mocha の `this.skip()`、Cucumber のフック結果 `SKIPPED`）は `'skipped'` を設定します。成功したフックは `undefined` のままです。レポーターは独自の stats に `'passed'` を設定できます（`AllureReporter` はそうしています）。各レポーターは独自の `HookStats` を持ちます。

### ブラウザ名 {#browser-name}

`runner.capabilities` はセッションのケイパビリティです（マルチリモート実行では、インスタンス名からそのケイパビリティへのマップ）。実行したブラウザを表示するには、`getBrowserNames(runner.capabilities, runner.isMultiRemote)`（`@wdio/reporter` のエクスポート）を使用します。これはマルチリモートインスタンスの順序で、セッションごとに 1 つの名前を返します。その名前は `getBrowserName(caps)` の結果（ブラウザ、なければ Appium アプリ）、なければ Appium のデバイス名です。これらのいずれも持たないセッションにはエントリがありません。レポーターにブラウザ名のオプションがある場合は、ユーザーが設定したときはそのオプションを、そうでなければこれらの名前を表示してください。ケイパビリティをファイル名やパッケージ名に含めるには、`sanitizeCaps(caps)` を使用します。これは 1 つのケイパビリティ文字列を返します。各セッションのケイパビリティをマルチリモートインスタンスの名前と共に取得するには、`getSessions(runner.capabilities, runner.isMultiRemote)` を使用します。これは `{ name?, capabilities }[]` を返し（`name` はマルチリモート実行でのみ設定されます）、`alwaysMatch` を展開し、ケイパビリティを持たないマルチリモートインスタンスをその名前と空のケイパビリティで保持します。モバイルセッションをデバイスとプラットフォームと共に表示するには、`getSessionNames(runner.capabilities, runner.isMultiRemote)` を使用します。これは名前に ` on <device> (<platform> <version>)` を追加し（例: `MyApp.app on iPhone 17 (iOS 18.2)`）、デスクトップブラウザはそのままにします。

`runner.specFileAttempt` は、`specFileRetries` を使用した場合のスペックファイルの試行回数です。最初の試行では `0` です。`process` をリッスンするレポーターは、protected の `this.onProcess(event, handler)` を使用してください。例えば Vitest では 1 つのプロセスがジョブごとにレポーターを作成することがあり、リスナーはレポーターのランナーが終了すると削除されます。`@wdio/reporter` は、`knownFramework(name)`（ランナー設定のフレームワーク）、`specFilePath(file)`（`file://` を除いたスペックファイルのパス）、`relativeSpecFile(file)`（作業フォルダからのパス）もエクスポートしています。

:::warning Experimental

ユニット API、`getBrowserNames`、`getSessionNames`、`getSessions`、`sanitizeCaps`、`specFileAttempt`、`onProcess`、`knownFramework`、`specFilePath`、`relativeSpecFile` は実験的機能です: `ReporterUnit`、`onUnitStart`、`onUnitRetry`、`onUnitEnd`、`getContextUnit`、`unitOf`、`unitState`、`attemptState`、`parentOf`、`pathOf`、`depthOf`、`getContextOwner`、`hookOwner`、`isContextlessAllHook`、`isFeatureHook`、`HookKind`、`hookKind`、`hookSuiteUid`、`hook.output`、`suite.isRoot`、`test.file`、`SuiteStats.clearAttempt()`、およびフックの `'skipped'` 状態。名前や結果は変更される可能性があります。

:::

## `isSynchronised` まで待機する {#wait-until-issynchronised}

レポーターがデータを報告するために非同期処理（例: ログファイルやその他のアセットのアップロード）を実行する必要がある場合、カスタムレポーターで `isSynchronised` メソッドをオーバーライドすることで、すべての処理が完了するまで WebdriverIO ランナーを待機させることができます。この例は [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts) で確認できます:

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * isSynchronised メソッドをオーバーライドする
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * ログファイルを同期する
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * 転送済みのログをログバケットから削除する
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

これにより、ランナーはすべてのログ情報がアップロードされるまで待機します。

## NPM でレポーターを公開する {#publish-reporter-on-npm}

WebdriverIO コミュニティがレポーターをより簡単に利用・発見できるように、以下の推奨事項に従ってください:

* サービスは次の命名規則を使用してください: `wdio-*-reporter`
* NPM キーワードを使用してください: `wdio-plugin`、`wdio-reporter`
* `main` エントリはレポーターのインスタンスを `export` する必要があります
* レポーターの例: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

推奨される命名パターンに従うことで、サービスを名前で追加できるようになります:

```js
// wdio-custom-reporter を追加する
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### 公開したサービスを WDIO CLI とドキュメントに追加する {#add-published-service-to-wdio-cli-and-docs}

他の人がより良いテストを実行するのに役立つ新しいプラグインはすべて、本当にありがたく思っています！そのようなプラグインを作成した場合は、見つけやすくするために CLI とドキュメントへの追加をご検討ください。

以下の変更を含むプルリクエストを作成してください:

- CLI モジュールの [サポートされているレポーター](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) のリストにサービスを追加する
- 公式の Webdriver.io ページにドキュメントを追加するために [レポーターリスト](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) を拡充する