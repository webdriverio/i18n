---
id: frameworks
title: フレームワーク
description: "WDIOテストランナーのテストフレームワークとしてMocha、Jasmine、Cucumber.js、Vitestを設定する方法や、Serenity/JSなどのサードパーティフレームワークとの統合方法を説明します。"
---

WebdriverIO Runnerは、[Mocha](http://mochajs.org/)、[Jasmine](http://jasmine.github.io/)、[Cucumber.js](https://cucumber.io/)、[Vitest](vitest-framework)を標準でサポートしています。また、[Serenity/JS](#using-serenityjs)などのサードパーティ製オープンソースフレームワークと統合することもできます。

:::tip WebdriverIOとテストフレームワークの統合
WebdriverIOをテストフレームワークと統合するには、NPMで公開されているアダプターパッケージが必要です。
アダプターパッケージは、WebdriverIOがインストールされているのと同じ場所にインストールする必要があります。
そのため、WebdriverIOをグローバルにインストールした場合は、アダプターパッケージも必ずグローバルにインストールしてください。
:::

WebdriverIOをテストフレームワークと統合すると、スペックファイルやステップ定義の中でグローバル変数`browser`
を使ってWebDriverインスタンスにアクセスできます。
また、WebdriverIOはSeleniumセッションの生成と終了も処理するため、
自分で行う必要はありません。

## Mochaの使用 {#using-mocha}

まず、NPMからアダプターパッケージをインストールします：

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

デフォルトでWebdriverIOには組み込みの[アサーションライブラリ](assertion)が用意されており、すぐに使い始めることができます：

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10には[Mocha 12](https://mochajs.org/)が同梱されており、Mochaの`BDD`（デフォルト）、`TDD`、`QUnit`の[インターフェース](https://mochajs.org/#interfaces)をサポートしています。

TDDスタイルでスペックを書きたい場合は、`mochaOpts`設定の`ui`プロパティを`tdd`に設定してください。これで、テストファイルは次のように記述できます：

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

その他のMocha固有の設定を定義したい場合は、設定ファイルの`mochaOpts`キーで行えます。すべてのオプションの一覧は[Mochaプロジェクトのウェブサイト](https://mochajs.org/api/mocha)で確認できます。

__注意:__ WebdriverIOは、Mochaで非推奨となっている`done`コールバックの使用をサポートしていません：

```js
it('should test something', (done) => {
    done() // "done is not a function" がスローされます
})
```

### Mochaオプション {#mocha-options}

以下のオプションを`wdio.conf.js`に適用して、Mocha環境を設定できます。__注意:__ すべてのMochaオプションがサポートされているわけではありません。`parallel`は引き続きMocha独自のワーカープールに属するため、ここではエラーになります。WDIOテストランナーはすでにケイパビリティとワーカーをまたいでスペックを並列実行しています。1つのスペックファイル内のテストを同時に実行するには、[`parallelMode`](#parallelmode)を使用してください。また、Mocha 12のCLIはyargsからNodeの`util.parseArgs`に移行しましたが、これは`mocha`を直接呼び出す場合にのみ影響し、`wdio`経由で渡される`mochaOpts`には影響しません。これらのフレームワークオプションは、次のように引数として渡すことができます：

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

これにより、以下のMochaオプションが渡されます：

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

以下のMochaオプションがサポートされています：

#### require {#require}

<Option type="string|string[]" default="[]">

`require`オプションは、基本的な機能を追加または拡張したい場合に便利です（WebdriverIOフレームワークのオプション）。

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

キャッチされなかったエラーを伝播させます。

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

最初のテスト失敗後に中断します。

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

グローバル変数のリークをチェックします。

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

ルートスイートの実行を遅延させます。

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

失敗した`before`または`beforeEach`フックによってスキップされた各テストを失敗として報告します。WebdriverIOはこれを有効にしているため、壊れたセットアップフックがスキップしたすべてのスペックで確認できます。フックのみを報告するには`false`に設定してください。

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

指定した文字列でテストをフィルタリングします。

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

`only`が指定されたテストがあるとスイートを失敗させます。

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

保留中のテストがあるとスイートを失敗させます。

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

失敗時に完全なスタックトレースを表示します。

</Option>

#### global {#global}

<Option type="string[]" default="[]">

グローバルスコープに存在することが想定される変数です。

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

指定した正規表現でテストをフィルタリングします。Mocha 12では、このフィルターでモダンなRegExpフラグ（例：`s`や`d`）を使用できます。

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

テストフィルターの一致を反転します。

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

[`parallelMode`](#parallelmode)が設定されている場合に同時に実行されるテストの数です。[スペックファイル内の並列テスト](./ParallelTests.md#options)を参照してください。

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

スペックファイル内のテストを同時に実行し、それぞれを独自のWebDriver BiDiブラウジングコンテキストで実行します。`'contexts'`はテスト間でCookieとストレージを共有し、`'userContexts'`はそれらを分離します。`'wdio:experimentalBiDiCommands': true`ケイパビリティが必要です。このモードでは`bail`と`retries`はサポートされていません。[スペックファイル内の並列テスト](./ParallelTests.md)を参照してください。

</Option>

#### retries {#retries}

<Option type="number" default="0">

失敗したテストを再試行する回数です。

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

タイムアウトのしきい値（ミリ秒）です。

</Option>

## Jasmineの使用 {#using-jasmine}

まず、NPMからアダプターパッケージをインストールします：

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

次に、設定ファイルで`jasmineOpts`プロパティを設定することで、Jasmine環境を構成できます。すべてのオプションの一覧は[Jasmineプロジェクトのウェブサイト](https://jasmine.github.io/api/edge/Configuration.html)で確認できます。

### Jasmineオプション {#jasmine-options}

以下のオプションを`wdio.conf.js`の`jasmineOpts`プロパティに適用して、Jasmine環境を設定できます。これらの設定オプションの詳細については、[Jasmineのドキュメント](https://jasmine.github.io/api/edge/Configuration)を参照してください。これらのフレームワークオプションは、次のように引数として渡すことができます：

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

これにより、以下のJasmineオプションが渡されます：

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

以下のJasmineオプションがサポートされています：

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Jasmineの操作に対するデフォルトのタイムアウト間隔です。

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Jasmineのスペックより前に読み込む、spec_dirからの相対ファイルパス（およびglob）の配列です。

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

`requires`オプションは、基本的な機能を追加または拡張したい場合に便利です。

</Option>

#### random {#random}

<Option type="boolean" default="false">

スペックの実行順序をランダム化するかどうかです。Jasmine自体のデフォルトは`true`ですが、WebdriverIOはこのオプションを設定しない限りスペックを順番に実行します。

</Option>

#### seed {#seed}

<Option type="Function" default="null">

ランダム化の基準として使用するシードです。nullの場合、実行開始時にシードがランダムに決定されます。

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

期待値（expectation）を1つも実行しなかったスペックを失敗させるかどうかです。デフォルトでは、期待値を実行しなかったスペックは成功として報告されます。これをtrueに設定すると、そのようなスペックは失敗として報告されます。

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

最初に失敗した期待値でスペックを停止します。同期マッチャーが失敗するとスペックは即座に停止し、awaitされた非同期マッチャーの場合はそのPromiseが解決した時点で停止します。他のスペックは引き続き実行されます。

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

スペックをフィルタリングするために使用する関数です。

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

この文字列または正規表現に一致するテストのみを実行します。（カスタムの`specFilter`関数が設定されていない場合のみ適用されます）

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

trueの場合、一致するテストを反転し、`grep`で使用された式に一致しないテストのみを実行します。（カスタムの`specFilter`関数が設定されていない場合のみ適用されます）

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

最初に失敗したスペック（`it`）でスペックファイルを停止します。他の`describe`ブロック内のものも含め、そのファイルの他のスペックは実行されません。他のスペックファイルはそれぞれのワーカーで実行され、継続します。

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

失敗時のスタックトレースから`node_modules`パッケージの行を削除します。

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

各期待値に対して`(passed, assertion)`を引数に呼び出されます。例えば、期待値が失敗したときにスクリーンショットを撮るために使用できます。成功した期待値に対してこの関数がエラーをスローした場合、その期待値はそのエラーで失敗します。

</Option>

### アサーション {#assertions}

Jasmineでは、グローバルな`expect`がJasmineのマッチャーと[WebdriverIOのマッチャー](/docs/api/expect-webdriverio)を組み合わせたものになります：

- Jasmineのマッチャー（`toBe`、`toEqual`、`toHaveBeenCalled`、…）および`jasmine.addMatchers`で追加したマッチャーは同期的です。これらは`undefined`を返すため、`await`は不要です。
- WebdriverIOのマッチャー、Jasmineの非同期マッチャー（`toBeResolved`、`toBeRejectedWith`、…）および`jasmine.addAsyncMatchers`で追加したマッチャーはPromiseを返します。必ず`await`してください。

どちらの種類にも`expect()`を使用してください。各マッチャーを自動的にJasmineの`expect`または`expectAsync`に振り分けます。`await expectAsync($('#logo')).toBeDisplayed()`も動作します。TypeScriptの場合、`types`に`@wdio/jasmine-framework`を追加すると、`expectAsync()`でもWebdriverIOのマッチャーが使えるようになります。

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine、同期
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO、非同期
    await expect(loadData()).toBeResolved()                        // Jasmineの非同期マッチャー
})
```

`toHaveSize`は両方のライブラリに存在します。WebdriverIOのマッチャーはWebdriverIOの値に対して実行されます：要素、要素配列または`Element[]`（例：`$$().filter()`の結果）、マルチリモート要素、ブラウザ、ブラウジングコンテキスト、モック、`some()`ラッパー、またはチェーン可能な`$()`などのPromiseです。それ以外のすべての値にはJasmineのマッチャーが実行されます。

両方のライブラリの非対称マッチャーが、JasmineのマッチャーとWebdriverIOのマッチャーの両方で動作します：`jasmine.any()`、`jasmine.objectContaining()`、`jasmine.stringMatching()`、…および`expect.any()`、`expect.stringContaining()`、`expect.oneOf()`、`expect.multiRemote()`、`expect.not.stringContaining()`、…。`some()`を使用するには、インポートしてください：

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Jasmineでは、`expect`のJest部分は利用できません：`toStrictEqual`や`toHaveLength`などのJest専用マッチャー、および`expect.soft()`です。カスタムマッチャーを追加するには、スペックファイルまたは`before`フック内で`expect.extend()`を使用するか（[カスタムマッチャー](/docs/custommatchers)を参照）、同期マッチャーには`jasmine.addMatchers`、非同期マッチャーには`jasmine.addAsyncMatchers`を使用してください。

TypeScriptの場合は、`types`に`jasmine`を追加してください。[TypeScriptのセットアップ](/docs/typescript)を参照してください。

## Cucumberの使用 {#using-cucumber}

まず、NPMからアダプターパッケージをインストールします：

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Cucumberを使用したい場合は、[設定ファイル](configurationfile)に`framework: 'cucumber'`を追加して、`framework`プロパティを`cucumber`に設定してください。

Cucumberのオプションは、設定ファイルの`cucumberOpts`で指定できます。オプションの全一覧は[こちら](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options)を確認してください。アダプターはCucumber 13を使用しています。`tagExpression`は削除されました。`tags`でフィルタリングしてください。[v10移行ガイド](v10-migration#cucumber)を参照してください。

Cucumberをすぐに使い始めるには、[`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate)プロジェクトをご覧ください。始めるのに必要なすべてのステップ定義が含まれており、すぐにフィーチャーファイルを書き始めることができます。

### Cucumberオプション {#cucumber-options}

以下のオプションを`wdio.conf.js`の`cucumberOpts`プロパティに適用して、Cucumber環境を設定できます：

:::tip コマンドラインからのオプション調整
テストをフィルタリングするためのカスタム`tags`などの`cucumberOpts`は、コマンドラインから指定できます。これは`cucumberOpts.{optionName}="value"`の形式を使用して行います。

例えば、`@smoke`タグが付いたテストのみを実行したい場合は、次のコマンドを使用できます：

```sh
# "@smoke" タグを持つテストのみを実行したい場合
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

このコマンドは`cucumberOpts`の`tags`オプションを`@smoke`に設定し、このタグを持つテストのみが実行されるようにします。

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

エラーの完全なバックトレースを表示します。

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

サポートファイルを読み込む前にモジュールを読み込みます。

</Option>
例：

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // または
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

最初の失敗で実行を中止します。

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

名前が式に一致するシナリオのみを実行します（繰り返し指定可能）。

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

フィーチャーを実行する前に、ステップ定義を含むファイルを読み込みます。ステップ定義へのglobを指定することもできます。

</Option>
例：

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

ESM用の、サポートコードが配置されている場所へのパスです。

</Option>
例：

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

保留中のステップがある場合に実行を失敗させます。Cucumberと同様に、デフォルトは`true`です。レポーターは引き続きそのステップを保留中として表示し（Cucumberは警告として表示します）、ワーカーは保留中のステップやフックを含むシナリオ名を示す警告をログに出力します。未定義のステップは、[`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions)が`true`でない限り、`strict`がなくても実行を失敗させます。

</Option>

#### tags {#tags}

<Option type="String" default="">

タグが式に一致するフィーチャーまたはシナリオのみを実行します。一致するシナリオがないフィーチャーファイルはスキップとして報告され、ブラウザセッションは開始されません。
詳細については[Cucumberのドキュメント](https://docs.cucumber.io/cucumber/api/#tag-expressions)を参照してください。

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

ステップ定義のタイムアウト（ミリ秒）です。

</Option>

#### retry {#retry}

<Option type="Number" default="0">

失敗したテストケースを再試行する回数を指定します。

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

タグがタグ式に一致するシナリオのみを再試行します。[`retry`](#retry)が必要です。

</Option>

#### language {#language}

<Option type="String" default="en">

フィーチャーファイルのデフォルト言語です。

</Option>

#### order {#order}

<Option type="String" default="defined">

シナリオをフィーチャーファイルの順序（`'defined'`）またはランダムな順序（`'random'`）で実行します。`'random:<seed>'`（例：`'random:42'`）を指定すると、ランダムな順序が毎回同じになります。`'random'`の場合、ログにその実行のシード（`Random order using seed: 42`）が表示されます。

</Option>

#### format {#format}

<Option type="string[]">

使用するフォーマッターの名前と出力ファイルパスです。
WebdriverIOは主に、ファイルに出力を書き込む[フォーマッター](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md)のみをサポートしています。フォーマッターは[`parallelMode`](#parallelmode-1)では実行されません。

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

フォーマッターに渡すオプションです。

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

フィーチャー名またはシナリオ名にCucumberのタグを追加します。

</Option>
***これは@wdio/cucumber-framework固有のオプションであり、cucumber-js自体では認識されないことに注意してください***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

未定義のステップをタイトルの末尾に` (undefined step)`を付けて保留中として報告し、そのステップによって実行を失敗させません。

</Option>
***これは@wdio/cucumber-framework固有のオプションであり、cucumber-js自体では認識されないことに注意してください***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

曖昧なステップ（複数のステップ定義に一致するステップ）を、一致するステップ定義の一覧とともに失敗として報告します。`false`の場合、そのステップはスキップとして報告され、一覧がその理由として示されます。どちらの場合も実行は失敗します。例外：`parallelMode`を使用しない場合、`ignoreUndefinedDefinitions: true`かつ`failAmbiguousDefinitions: false`であれば実行は成功します。

</Option>
***これは@wdio/cucumber-framework固有のオプションであり、cucumber-js自体では認識されないことに注意してください***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

使用するCucumber設定ファイルのプロファイルです。

</Option>
Cucumberは次の順序で値をマージします：Cucumberのデフォルト、次にプロファイルまたは設定ファイル（[`file`](#file)がない場合は、作業フォルダ内のCucumberのデフォルトファイル、例：`cucumber.js`）、そして`cucumberOpts`です。つまり、`cucumberOpts`の値はプロファイルより優先され、プロファイルの値はCucumberのデフォルトより優先されます。両方の`tags`と`retryTagFilter`は`and`で結合され、リスト（例：`require`、`import`、`name`）は合算されます。プロファイルの`require`または`import`に指定されたフォルダは読み込まれません（globを使用してください）。プロファイルまたは設定ファイルの`paths`、`requireModule`、`loader`は使用されません：フィーチャーファイルは`specs`から、モジュールは`cucumberOpts.requireModule`から取得され、ワーカーは警告をログに出力します。プロファイルの`parallel`と`shard`も使用されません（ワーカーはWebdriverIOが実行します）。また、プロファイルで`publish`を有効にすることはできません：`cucumberOpts`で設定してください。

#### file {#file}

<Option type="string | false" default="undefined">

読み込むCucumber設定ファイルのパス（絶対パス、または作業フォルダからの相対パス）、または何も読み込まない場合は`false`です。指定しない場合、Cucumberはデフォルトの設定ファイルを探します。

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

ステップもフックも実行しません：Cucumberは各ステップとステップ定義の照合のみを行うため、未定義のステップや曖昧なステップは引き続き報告されます。実行は失敗しません。

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Worldのパラメーターで、`this.parameters`として利用できます。

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

各シナリオを1つのテストとして報告します。そのステップとフックは報告されません。`BeforeAll` / `AfterAll`は、フィーチャーのフックとして引き続き報告されます。

</Option>
***これは@wdio/cucumber-framework固有のオプションであり、cucumber-js自体では認識されないことに注意してください***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

フィーチャーファイル内のシナリオを同時に実行し、それぞれを独自のWebDriver BiDiブラウジングコンテキストで実行します。`'contexts'`はシナリオ間でCookieとストレージを共有し、`'userContexts'`はそれらを分離します。`'wdio:experimentalBiDiCommands': true`ケイパビリティが必要です。[スペックファイル内の並列テスト](./ParallelTests.md)を参照してください。

</Option>
***これは@wdio/cucumber-framework固有のオプションであり、cucumber-js自体では認識されないことに注意してください***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

[`parallelMode`](#parallelmode-1)が設定されている場合に同時に実行されるシナリオの数です。[スペックファイル内の並列テスト](./ParallelTests.md#options)を参照してください。

</Option>
***これは@wdio/cucumber-framework固有のオプションであり、cucumber-js自体では認識されないことに注意してください***<br/>

### Cucumberでのテストのスキップ {#skipping-tests-in-cucumber}

`cucumberOpts`で利用できる通常のCucumberのテストフィルタリング機能を使ってテストをスキップする場合、ケイパビリティで設定されたすべてのブラウザとデバイスに対してスキップされることに注意してください。不要な場合にセッションを開始せずに、特定のケイパビリティの組み合わせに対してのみシナリオをスキップできるように、WebdriverIOはCucumber向けに次の特別なタグ構文を提供しています：

`@skip([condition])`

ここでconditionは、ケイパビリティのプロパティとその値の組み合わせ（省略可能）であり、それらが**すべて**一致した場合に、タグ付けされたシナリオまたはフィーチャーがスキップされます。もちろん、シナリオやフィーチャーに複数のタグを追加して、複数の異なる条件でテストをスキップすることもできます。

また、`tags`を変更せずにテストをスキップするために'@skip'アノテーションを使用することもできます。この場合、スキップされたテストはテストレポートに表示されます。

この構文の例をいくつか示します：
- `@skip`または`@skip()`：タグ付けされた項目を常にスキップします
- `@skip(browserName="chrome")`：Chromeブラウザではテストが実行されません。
- `@skip(browserName="firefox";platformName="linux")`：Linux上のFirefoxでの実行ではテストをスキップします。
- `@skip(browserName=["chrome","firefox"])`：タグ付けされた項目は、ChromeとFirefoxの両方のブラウザでスキップされます。
- `@skip(browserName=/i.*explorer/)`：正規表現に一致するブラウザのケイパビリティ（`iexplorer`、`internet explorer`、`internet-explorer`など）はスキップされます。

### ステップ定義ヘルパーのインポート {#import-step-definition-helper}

`Given`、`When`、`Then`などのステップ定義ヘルパーやフックを使用するには、次のように`@cucumber/cucumber`からインポートする必要があります：

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

ここで、WebdriverIOとは関係のない他の種類のテストですでに特定のバージョンのCucumberを使用している場合は、E2Eテストではこれらのヘルパーを次のようにWebdriverIO Cucumberパッケージからインポートする必要があります：

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

これにより、WebdriverIOフレームワーク内で正しいヘルパーを使用でき、他の種類のテストでは独立したバージョンのCucumberを使用できます。

### レポートの公開 {#publishing-report}

Cucumberには、テスト実行レポートを`https://reports.cucumber.io/`に公開する機能があり、`cucumberOpts`の`publish`フラグを設定するか、`CUCUMBER_PUBLISH_TOKEN`環境変数を設定することで制御できます。しかし、テスト実行に`WebdriverIO`を使用する場合、この方法には制限があります。フィーチャーファイルごとに個別にレポートが更新されるため、統合されたレポートを確認するのが困難です。

この制限を克服するために、`@wdio/cucumber-framework`内に`publishCucumberReport`というPromiseベースのメソッドを導入しました。このメソッドは`onComplete`フックで呼び出す必要があり、これが呼び出すのに最適な場所です。`publishCucumberReport`には、Cucumberメッセージレポートが保存されているレポートディレクトリを入力として渡す必要があります。

`cucumberOpts`の`format`オプションを設定することで、`cucumber message`レポートを生成できます。レポートの上書きを防ぎ、各テスト実行が正確に記録されるように、`cucumber message`のformatオプションには動的なファイル名を指定することを強く推奨します。

この関数を使用する前に、以下の環境変数を設定してください：
- CUCUMBER_PUBLISH_REPORT_URL：Cucumberレポートを公開するURLです。指定しない場合、デフォルトのURL 'https://messages.cucumber.io/api/reports' が使用されます。
- CUCUMBER_PUBLISH_REPORT_TOKEN：レポートの公開に必要な認証トークンです。このトークンが設定されていない場合、関数はレポートを公開せずに終了します。

実装に必要な設定とコードサンプルの例を以下に示します：

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... その他の設定オプション
    cucumberOpts: {
        // ... Cucumberオプションの設定
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

`./reports/`は`cucumber message`レポートが保存されるディレクトリであることに注意してください。

## Vitestの使用 {#using-vitest}

`@wdio/vitest-framework`は、[Vitest](https://vitest.dev/)の構文で書かれたスペックをWDIOテストランナーで実行します。VitestのAPI、特に[フィクスチャ](pageobjects#page-objects-as-fixtures)や`test.concurrent`を使いたい場合に使用してください。それ以外の場合は、Mochaがデフォルトの選択肢です。オプション、グローバル、フック、モック、スナップショット、リトライ、制限事項については[Vitestフレームワーク](vitest-framework)ガイドで説明しています。

Webまたはモバイル向けの新しいE2Eプロジェクトの場合は、`npm init wdio@latest . -- --framework vitest`を実行するか、ウィザードでVitestを選択してください。既存のプロジェクトの場合は、`npx wdio install framework vitest`を実行してください。これによりアダプターと`vitest`がインストールされ、`framework: 'vitest'`が設定されます。`vitestOpts`は追加されません。

パッケージを自分でインストールする場合は、以下の手順に従ってください。

NPMからアダプターパッケージ、`@wdio/local-runner`、`vitest`をインストールします：

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

次に、[設定ファイル](configurationfile)で`framework: 'vitest'`を設定します：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

`npx wdio run wdio.conf.ts`で実行します。

## Serenity/JSの使用 {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io)は、複雑なソフトウェアシステムの受け入れテストと回帰テストを、より速く、よりコラボレーティブに、よりスケールしやすくするために設計されたオープンソースフレームワークです。

WebdriverIOのテストスイート向けに、Serenity/JSは以下を提供します：
- [強化されたレポート機能](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - Serenity/JSを
  WebdriverIOの組み込みフレームワークのドロップイン代替として使用し、詳細なテスト実行レポートやプロジェクトのリビングドキュメントを生成できます。
- [Screenplay Pattern API](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - テストコードをプロジェクトやチーム間で移植・再利用可能にするために、
  Serenity/JSはネイティブのWebdriverIO APIの上にオプションの[抽象化レイヤー](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io)を提供します。
- [統合ライブラリ](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - Screenplay Patternに従うテストスイート向けに、
  Serenity/JSは[APIテスト](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io)の作成、
  [ローカルサーバーの管理](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io)、[アサーションの実行](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)などに役立つオプションの統合ライブラリも提供しています！

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Serenity/JSのインストール {#installing-serenityjs}

[既存のWebdriverIOプロジェクト](https://webdriver.io/docs/gettingstarted)にSerenity/JSを追加するには、NPMから以下のSerenity/JSモジュールをインストールします：

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Serenity/JSモジュールの詳細：
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Serenity/JSの設定 {#configuring-serenityjs}

Serenity/JSとの統合を有効にするには、WebdriverIOを次のように設定します：

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // WebdriverIOにSerenity/JSフレームワークを使用するよう指示します
    framework: '@serenity-js/webdriverio',

    // Serenity/JSの設定
    serenity: {
        // テストランナーに適したアダプターを使用するようSerenity/JSを設定します
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Serenity/JSのレポートサービス、いわゆる「ステージクルー」を登録します
        crew: [
            // オプション：テスト実行結果を標準出力に出力します
            '@serenity-js/console-reporter',

            // オプション：Serenity BDDレポートとリビングドキュメント（HTML）を生成します
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // オプション：操作が失敗した際に自動的にスクリーンショットを撮影します
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Cucumberランナーを設定します
    cucumberOpts: {
        // 以下のCucumber設定オプションを参照してください
    },

    // ... またはJasmineランナー
    jasmineOpts: {
        // 以下のJasmine設定オプションを参照してください
    },

    // ... またはMochaランナー
    mochaOpts: {
        // 以下のMocha設定オプションを参照してください
    },

    runner: 'local',

    // その他のWebdriverIO設定
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // WebdriverIOにSerenity/JSフレームワークを使用するよう指示します
    framework: '@serenity-js/webdriverio',

    // Serenity/JSの設定
    serenity: {
        // テストランナーに適したアダプターを使用するようSerenity/JSを設定します
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Serenity/JSのレポートサービス、いわゆる「ステージクルー」を登録します
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Cucumberランナーを設定します
    cucumberOpts: {
        // 以下のCucumber設定オプションを参照してください
    },

    // ... またはJasmineランナー
    jasmineOpts: {
        // 以下のJasmine設定オプションを参照してください
    },

    // ... またはMochaランナー
    mochaOpts: {
        // 以下のMocha設定オプションを参照してください
    },

    runner: 'local',

    // その他のWebdriverIO設定
};
```

</TabItem>
</Tabs>

詳細：
- [Serenity/JS Cucumber設定オプション](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS Jasmine設定オプション](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS Mocha設定オプション](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [WebdriverIO設定ファイル](configurationfile)

### Serenity BDDレポートとリビングドキュメントの生成 {#producing-serenity-bdd-reports-and-living-documentation}

[Serenity BDDレポートとリビングドキュメント](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports)は、[Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli)によって生成されます。
これは[`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)モジュールによってダウンロード・管理されるJavaプログラムです。

Serenity BDDレポートを生成するには、テストスイートで以下を行う必要があります：
- `serenity-bdd update`を呼び出してSerenity BDD CLIをダウンロードし、CLIの`jar`をローカルにキャッシュする
- [設定手順](#configuring-serenityjs)に従って[`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io)を登録し、中間のSerenity BDD `.json`レポートを生成する
- レポートを生成したいときに`serenity-bdd run`を呼び出してSerenity BDD CLIを実行する

すべての[Serenity/JSプロジェクトテンプレート](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio)で使用されているパターンは、
以下を使用することに基づいています：
- Serenity BDD CLIをダウンロードするための[`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) NPMスクリプト
- テストスイート自体が失敗した場合でもレポート処理を実行するための[`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe)（テストレポートが最も必要なのはまさにそのときです…）
- 前回の実行で残ったテストレポートを削除するための便利な手段としての[`rimraf`](https://www.npmjs.com/package/rimraf)

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

`SerenityBDDReporter`の詳細については、以下を参照してください：
- [`@serenity-js/serenity-bdd`のドキュメント](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)のインストール手順
- [`SerenityBDDReporter` APIドキュメント](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io)の設定例
- [GitHub上のSerenity/JSのサンプル](https://github.com/serenity-js/serenity-js/tree/main/examples)

### Serenity/JS Screenplay Pattern APIの使用 {#using-serenityjs-screenplay-pattern-apis}

[Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)は、高品質な自動受け入れテストを書くための革新的でユーザー中心のアプローチです。抽象化レイヤーを効果的に使用できるように導き、
テストシナリオがドメインのビジネス用語を表現できるよう支援し、チームに良いテストとソフトウェアエンジニアリングの習慣を促します。

デフォルトでは、`@serenity-js/webdriverio`をWebdriverIOの`framework`として登録すると、
Serenity/JSは[アクター](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io)のデフォルトの[キャスト](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io)を設定し、
すべてのアクターが以下を行えるようになります：
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

これで、既存のテストスイートであっても、Screenplay Patternに従うテストシナリオを導入し始めるのに十分なはずです。例えば：

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Screenplay Patternの詳細については、以下をご覧ください：
- [The Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JSによるWebテスト](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)