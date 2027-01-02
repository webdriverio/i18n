---
id: v10-migration
title: v9 から v10 へ
description: WebdriverIO v9 プロジェクトを v10 に更新する方法を、すべての破壊的変更と、このガイドを適用するコーディングエージェント用スキルとあわせて説明します。
---

このガイドでは、WebdriverIO `v10` の破壊的変更と、それぞれに必要な対応をまとめています。

これまでのメジャーバージョンとは異なり、これらの変更の多くは WebdriverIO の [codemod](https://github.com/webdriverio/codemod) では適用できません。テストが実際に何を意図しているかによって対応が変わるためです。後述の[レガシーなコマンドシグネチャ](#legacy-command-signatures)は機械的に置き換えられます。その他の各セクションでは、スイート内の影響を受ける箇所の見つけ方を説明しています。

## コーディングエージェントで移行する {#migrate-with-a-coding-agent}

エージェントに v10 移行スキルを渡し、このページに従ってスイートを WebdriverIO v10 に移行するよう依頼してください。スキルには手順が書かれています。何を検索するか、どの codemod を実行するか、いつ作業を止めるかです。各破壊的変更の正式な情報源はこのページです。

スキルは、アップグレードするプロジェクトからインストールします。[skills CLI](https://skills.sh) はこのリポジトリの [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) を読み込み、選択したエージェントのスキルディレクトリに書き込みます。

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` でこのスキルがインストールされます。WebdriverIO リポジトリでの作業用のスキルは internal としてマークされており、選択肢には表示されません。CLI はどのエージェント向けにインストールするかを尋ね、各エージェントのプロジェクトディレクトリにスキルを書き込みます。このファイルをチャットに添付することもできます。

strict なセレクターや、capability 内の素の `specs` / `exclude` リストは、スイートを実行したときにしか表面化しません。スキルはソースコードだけではこれらを判断できません。

## Node.js {#nodejs}

WebdriverIO v10 には Node.js 22.23.4、24.22.1、26.12.1、またはこれらの系列のより新しいリリースが必要です。これらは、eMudhra 中間 CA の侵害に対応した[更新済みの CA ストア](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)を含む最初のリリースです。Node.js 18 と 20 はサポートされなくなり、Node.js 23 と 25 もサポートされません。CI では Node.js 22、24、26 をカバーしています。

## コンポーネントテスト {#component-tests}

ブラウザーランナーは引き続き Chrome 90、Edge 90、Firefox 90、Safari 14.1 以降で動作します。[ブラウザーサポート](/docs/component-testing#browser-support)を参照してください。

`browser.execute` に渡すコードは ES2021 のままなので、テスト対象の古いブラウザーでも実行できます。この下限は変わっていません。

## Mocha {#mocha}

`@wdio/mocha-framework` と `@wdio/browser-runner` は [Mocha 12](https://mochajs.org/blog/mocha-12-stable/) に依存しています。Mocha 12 には Node.js `^20.19.0 || >=22.12.0` が必要ですが、これは v10 の下限である Node.js 22.23.4 でカバーされます。

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` は廃止されました。Mocha が長らく非推奨だった `--compilers` フラグを削除したため、残ったコンパイラーマッピングは無視されます。トランスパイラーやその他のセットアップファイルは `mochaOpts.require` で読み込んでください。

WebdriverIO は Mocha のタイムアウトに従います。テストやフック内の `this.timeout()`、およびタイムアウトを無効にする `mochaOpts.timeout: 0` です。v9 では WebdriverIO はテスト内の `this.timeout()` を無視し、9.22 以降は `mochaOpts.timeout: 0` ですべてのテストが失敗していました（"Timeout after -3ms"）。WebdriverIO の `retry` 引数は、タイムアウト後にテストを再実行しません。`mochaOpts.parallelMode` についても含め、[Mocha のタイムアウトと WebdriverIO のフック](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)を参照してください。v10 の新機能として、`mochaOpts.parallelMode` または `cucumberOpts.parallelMode` による[スペックファイル内の並列テスト](./ParallelTests.md)と、`framework: 'vitest'` で Vitest のスペックを実行する [`@wdio/vitest-framework`](./VitestFramework.md) があります。

`failHookAffectedTests` のデフォルトは `true` です。`before` または `beforeEach` フックが失敗すると、そのフックによってスキップされたテストも失敗になります。フックのみを報告するには、`mochaOpts.failHookAffectedTests` を `false` に設定してください。

フックのタイトルには、Mocha と同様にフックの説明またはフック関数の名前が入ります。`beforeEach('login', fn)` や `beforeEach(function login () {})` の場合は `"before each" hook: login for "my test"`、無名フックの場合は名前なしで `"before each" hook for "my test"` となります。v9 では WebdriverIO のラッパー名である `wrappedHook` が入っていました。このタイトルは、失敗したフックによってスキップされたテストのエラーや、Allure などでのルートレベルフックの名前に表示されます。

`expect-webdriverio` 8 を使用してください。[expect-webdriverio 8](#expect-webdriverio-8) を参照してください。Mocha は 1 つのプロセス内でこのパッケージを 2 回読み込むことがありますが、アサーションの状態はそれらのコピー間で共有されます（[expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)）。

`mochaOpts` を通じて影響が出る可能性のある Mocha 12 の変更:

- `grep` はモダンな RegExp フラグを受け付けます。
- `ui` は引き続き `bdd`、`tdd`、`qunit`、`exports` のいずれかです。カスタムインターフェースには `*-bdd`、`*-tdd`、`*-qunit` のサフィックスを付けたままにしてください。
- `parallel` は引き続きサポートされません。スペックの並列化は WDIO が担当しており、有効にすると Mocha のワーカープールはエラーになります。

Mocha 12 は ESM ファースト（`"type": "module"`）です。プログラムからの `require('mocha')` は、Node 22 では `require(esm)` によって引き続き動作します。WDIO の Mocha CLI（`wdio run … --mochaOpts.*`）は変わっていません。Mocha 自体の CLI は yargs の代わりに `util.parseArgs` を使うようになりました。

## Cucumber {#cucumber}

`@wdio/cucumber-framework` は [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300) に依存しています。

Cucumber 13 には Node.js 22、24、26 以降が必要です。Node.js 20、23、25 では動作しません。フレームワークパッケージは v10 の範囲を宣言しており、こちらも Node.js 23 と 25 を除外しています。

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` にエイリアスはありません。設定するとエラーがスローされるため、残ったフィルターによってすべてのシナリオが暗黙的に実行されることはありません。

Cucumber 13 は `Cli` をエクスポートしなくなりました。プログラムからの実行は `@cucumber/cucumber/api` の `runCucumber` を通じて行います。アダプターはすでにこれを使っています。

その他の Cucumber 13 の破壊的変更（曖昧なフォーマッターパス、並列ワーカー、`BeforeAll` / `AfterAll`）については、[Cucumber のアップグレードガイド](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300)を参照してください。

### `strict` とプロファイル {#strict-and-profiles}

`cucumberOpts.strict` のデフォルトは Cucumber と同じく `true` です。pending のステップは実行を失敗させますが、レポーターではそのステップは引き続き pending と表示されます。v9 の動作を維持するには `strict: false` を設定してください。

Cucumber のプロファイルや設定ファイルの値が使用されます。対象は `cucumberOpts.file` のファイル、それがない場合は作業フォルダー内の Cucumber のデフォルトファイル（`cucumber.js`、`.cjs`、`.mjs`、`.json`、`.yaml`、`.yml`）です。`cucumberOpts` の値はプロファイルより優先されます。以前は WebdriverIO のデフォルト値（例えば `retry: 0`）も優先されていたため、プロファイルで設定できるオプションはわずかでした。プロファイルの `require` と `import` のリストも、`cucumberOpts` のものとあわせて読み込まれます。プロファイルの `paths`、`requireModule`、`loader` は使用されず、ワーカーが警告をログに出します。`specs` と `cucumberOpts.requireModule` を使ってください（WebdriverIO には独自の TypeScript ローダーがあります）。プロファイルの `require` や `import` 内のフォルダーも警告付きで読み込まれません。`features/support/**/*.js` のような glob を使ってください。使用していない Cucumber の設定ファイルは削除するか、`cucumberOpts.file: false` を設定してください。

### `BeforeAll` と `AfterAll` フック {#beforeall-and-afterall-hooks}

Cucumber の `BeforeAll` / `AfterAll` は、成功・失敗にかかわらず、フィーチャーのフックとして報告されるようになりました（以前は、失敗したものはどのレポートにも含まれていませんでした）。その本体のブラウザーコマンドとコンソールログはフックに属します。以前は `AfterAll` のものは最後のシナリオの最後のステップに含まれていました。Allure ではそれぞれがフィーチャーの fixture として表示され（成功したものを非表示にするには `disableMochaHooks: true` を設定します）、`@wdio/json-reporter` ではフィーチャーの `hooks` に列挙されます。WebdriverIO 独自の `beforeFeature` / `afterFeature` フックは報告されません。

### フィーチャーの uid {#feature-uid}

Cucumber フィーチャーの uid は、ファイル名ではなく `rootDir` からのフィーチャーファイルのパスになりました。`login.feature:1:1` ではなく `features/admin/login.feature:1:1` となります。別のフォルダーにある同名の 2 つのフィーチャーファイルが uid を共有することはなくなりました。シナリオの `parent` と `fullTitle` にはこの uid が使われます。パス内の `%`、`:`、`#` は `%25`、`%3A`、`%23` にエンコードされるため、`uid.split(':')[1]` は引き続き行番号であり、`#` はパート番号の開始のみを表します。ランダム順序のグループ化されたスペックでは、再開されるフィーチャーのスイート uid は `<uid>#2` になります。

`scenarioLevelReporter: true` の場合、Allure の `historyId` は `fullTitle` から生成されるため、この変更により各シナリオの Allure 履歴はリセットされます。`rootDir` やフィーチャーファイルのパスが変わったときもリセットされます。異なるフォルダーにある設定ファイル間で 1 つの履歴を保つには、それぞれに同じ `rootDir` を設定してください。

## Jasmine {#jasmine}

`@wdio/jasmine-framework` は [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0) に依存しています。Jasmine 6 は Node.js 20、22、24 でテストされています。v10 の下限である Node.js 22.23.4 はすでにこの範囲に含まれています。

`jasmineNodeOpts` は削除されました。Jasmine は `jasmineOpts` で設定してください。`jasmineNodeOpts` を設定するとエラーがスローされます。

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` は読み込まれなくなりました。`jasmineOpts.stopOnSpecFailure` を使ってください。残った `failFast` ではスイートは停止しません。Cucumber の `failFast` は別のオプションであり、引き続き動作します。

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` は削除されました。`jasmineOpts.oneFailurePerSpec` を使ってください。古いキーを設定するとエラーがスローされます。

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Jasmine の同期マッチャーが再び同期になりました。v9 ではグローバルの `expect` は Jasmine の `expectAsync` だったため、`expect(1).toBe(1)` は Promise を返していました。v10 では、Jasmine の組み込みマッチャーと `jasmine.addMatchers` で追加したマッチャーは `undefined` を返します。WebdriverIO のマッチャー、Jasmine の非同期マッチャー、`jasmine.addAsyncMatchers` のマッチャーは引き続き Promise を返すため、これまでどおり `await` してください。`await expect($('#logo')).toBeDisplayed()` を `expectAsync()` に変更する必要はありません。グローバルの `expect` が WebdriverIO のマッチャーを自動的に `expectAsync` に振り分けます。`await expect(1).toBe(1)` も引き続き動作します。

`await` なしで失敗した同期アサーションは、スペックを失敗させるようになりました。v9 ではそれは reject された Promise であり、何も await していなければスペックは成功し、ログに未処理の reject が残るだけでした。アップグレード後は、失敗し始めたスペックを確認してください。それらは v9 で隠れた失敗を抱えていたものであり、修正すべきは `expect` の呼び出しではなく、テストまたはアプリケーションです。

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: `onSave` が呼ばれていなくても成功していた
    // v10: `onSave` が呼ばれていないと失敗する
    expect(onSave).toHaveBeenCalled()
})
```

同期マッチャーの結果は `undefined` になったため、それに対する `.then()` や `.catch()` は `TypeError` をスローします。

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

この変更によるその他の影響:

- `oneFailurePerSpec` は、最初に失敗したアサーションでスペックを停止するようになりました。同期マッチャーでは即座に、await された非同期マッチャーでは Promise が確定した時点で停止します。
- Jasmine のスパイマッチャーは `await` なしで動作します。v9 では `toHaveBeenCalled`、`toHaveSpyInteractions`、`toHaveNoOtherSpyInteractions` は "Does not take arguments" で失敗し、呼ばれていないスパイは `await` なしでは成功していました。
- `jasmine.addMatchers` が置き換えられなくなったため、Jasmine は "Monkey patching detected" 警告を表示しなくなりました。

失敗した `afterAll` は実行全体を失敗させるようになりました。v9 ではレポーターに失敗したフックが表示されても、実行自体は成功していました。この理由で失敗し始めたスペックファイルは v9 で隠れた失敗を抱えていたものです。フックを修正してください。

`toHaveSize` には 2 つの意味があります。WebdriverIO の値に対しては WebdriverIO のマッチャーとなり、要素のサイズをチェックします。対象は、要素、要素配列（`$$().filter()` の結果を含む）、`Element[]`、マルチリモート要素、ブラウザー、ブラウジングコンテキスト、モック、`some()` ラッパー、またはチェーン可能な `$()` のような Promise です。それ以外の値に対しては Jasmine のマッチャーとなり、長さをチェックします。v9 では常に Jasmine のマッチャーが実行されていました。

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine、同期
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO、非同期
```

型も同じルールに従います。`@wdio/jasmine-framework` はグローバルの `expect` を、Jasmine のマッチャーに加えて、Promise を返す WebdriverIO のマッチャーと Jasmine の非同期マッチャーで型付けするようになりました。`tsconfig.json` の `types` から `expect-webdriverio/jasmine-wdio-expect-async` を削除してください。これはすべてのマッチャーを非同期として型付けしてしまうためです。`jasmine` がない場合は追加してください。

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` と `expect.multiRemote()` も Jasmine のスペックで動作するようになりました。以前は実行時に Jasmine の `expect` 上に存在しませんでした。

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`、`@wdio/runner`、`@wdio/browser-runner` は peer dependency として `expect-webdriverio` 8 を必要とします。v9 では `expect-webdriverio` 5、6、7 のいずれかでした。`package.json` に `expect-webdriverio` が記載されている場合は、`@wdio/*` パッケージと同じ変更でバージョン 8 に更新してください。

`expect-webdriverio` 8 には独自の破壊的変更があります。その [v7 から v8 への移行ガイド](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8)に、各変更とその代替が記載されています。`expect-webdriverio` 5 または 6 から移行する場合は、[v5 から v6 への移行ガイド](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6)も読んでください。バージョン 8 では 5.6.9 から 6.0.0 で非推奨となった API が削除されています。バージョン 7 には移行ガイドがありません。バージョン 7 ではマルチリモートのサポートが追加され、`$$()` に対する `toMatchSnapshot()` と `toMatchInlineSnapshot()` は各要素の `outerHTML` を保存するようになりました。これらのスナップショットを更新してください。テストスイートに最も影響しやすい変更は次のとおりです。

- `$$()` に対する `toHaveText` は、要素をインデックスごとに比較します。ページと異なる順序の期待値配列は失敗します。ページの順序、`expect.oneOf()`、または `expect.arrayContaining()` を使ってください。
- 単一要素に対する期待値の配列は、`toHaveText`、`toHaveHTML`、`toHaveComputedLabel`、`toHaveComputedRole`、`toHaveElementClass` で失敗します。`expect.oneOf()` を使ってください。`toHaveElementClass` では、配列は「これらのクラスのいずれかを持つ」という意味でした。`expect.oneOf()` を使うか、要素がすべてのクラスを持つ必要がある場合はクラスごとに 1 つのアサーションを使ってください。
- 単一要素に対する、または `some()` と組み合わせたリストマッチャー（`expect.arrayContaining()`、`expect.arrayOf()`）はエラーをスローします。`$$()` に対しては、すべての要素の値を一度に比較します。
- 存在しない属性やプロパティは決して一致しません。`expect.not.stringContaining()` のように値がないことを許容するマッチャーでも同様です。
- `URL`、`Set`、`Map`、バイナリ値は内容で比較されます。誤って成功していたアサーションが失敗するようになる可能性があります。
- ヘルパー型はグローバルではなくなりました。`Test`、`TestResult`、`Scenario`、`WdioCustomMatchers` を import なしで使っているファイルは `Cannot find name` で失敗します。`@wdio/types` の `Frameworks.Test`、`Frameworks.TestResult`、`Frameworks.Scenario`、および `ExpectWebdriverIO.Matchers` を使ってください。
- `setFeatureFlags()` と `featureFlags` オプションは削除されました。
- 次の非推奨 API が削除されました。`setOptions`（`setDefaultOptions` を使用）、`getConfig`（`getDefaultOptions` を使用）、`matchers`（`wdioCustomMatchers` を使用）、`toHaveAttr`（`toHaveAttribute` を使用）、`toHaveClass`（`toHaveElementClass` を使用）、`toBeRequestedWithResponse()`（`toBeRequestedWith({ response })` を使用）、`expect-webdriverio/types`（`expect-webdriverio/expect-global` を使用）。
- `beforeAssertion` と `afterAssertion` フックは、`toBeExisting`、`toBePresent`、`toHaveLink`、`toHaveValue`、`toBeRequested` について、テストが呼び出したエイリアスの名前を受け取ります。v9 ではエイリアスの背後にあるマッチャーの名前（例えば `toBeExisting` に対して `toExist`）を受け取っていました。
- マルチリモートブラウザーでは、`$$()` の結果を `expect` に渡してください。`[...elements]` や `Array.from(elements)` のようなプレーンな配列は要素として認識されず、アサーションは失敗します。

マルチリモートブラウザーでは、1 つのアサーションがすべてのインスタンスをチェックし、`expect.multiRemote()` でインスタンスごとに 1 つの期待値を指定できます。[マルチリモートのアサーション](/docs/multiremote#assertions)を参照してください。

`autoAssertOnTestEnd: false` が有効に機能するようになりました。v9 ではこれが無視されていたため、ソフトアサーションの失敗は常にテストを失敗させていました。これを設定している場合は、テスト内で `expect.assertSoftFailures()` を呼び出すか、オプションを削除してください。そうしないと、ソフトアサーションの失敗がテストを失敗させなくなります。

## ドライバーパッケージ {#driver-packages}

WebdriverIO v10 は Firefox、Edge、Safari を `geckodriver` 8、`edgedriver` 8、`safaridriver` 3 で起動します。v9 では `geckodriver` と `edgedriver` の 6 または 7、`safaridriver` の 1 または 2 を使っていました。これらは WebdriverIO がインストールするため、自分で記載する必要はありません。`package.json` にいずれかが記載されている場合は、`@wdio/*` パッケージと同じ変更で更新してください。

`geckodriver` と `edgedriver` は `@wdio/logger` を peer dependency として受け取るため、インストール済みの WebdriverIO のロガーを通じてログを出力します。v9 では `geckodriver` と `edgedriver` が独自の `@wdio/logger` のコピーを持ち込み、その 2 つ目のコピーが `outputDir` 内のログファイルを空にしていました。`npm ls @wdio/logger` を実行してください。すべてのコピーがバージョン 10 であるべきです。バージョン 9 に依存したままのプラグインやサービスも同じ影響を及ぼします。

[ドライバーのアップグレードノート](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3)にすべての変更が記載されています。WebdriverIO プロジェクトに影響しうる変更は次のとおりです。

- ドライバーのダウンロードは `HTTPS_PROXY` と `HTTP_PROXY` を使用します。v9 では `geckodriver` と `edgedriver` のダウンロードはこれらを無視していました。環境にプロキシが設定されているものの、ドライバーの CDN には直接アクセスする必要がある場合は、そのホストを `NO_PROXY` に追加してください。
- `geckodriver` は `GECKODRIVER_FILEPATH` を読み込まなくなりました。`GECKODRIVER_PATH` を使ってください。
- `wdio:edgedriverOptions` と `wdio:safaridriverOptions` は、`wdio:chromedriverOptions` と同様に `spawnOpts` を受け付けます。

## ブラウザーのダウンロード {#browser-downloads}

v9 では WebdriverIO が Chrome、Chromium、Chromedriver の zip ファイルを自前で展開していました。v10 では Linux と macOS ではシステムの `unzip` コマンド（Windows では `tar.exe` または PowerShell）を使います。`node:24-slim` のようなスリムな Docker イメージにはこれが含まれていないため、インストールしてください。[Docker](/docs/docker#images-where-webdriverio-downloads-the-browser) を参照してください。

v9 では Chrome、Chromium、Firefox、Chromedriver のダウンロードは `HTTPS_PROXY` と `HTTP_PROXY` を使っていました。v10 では、プロジェクトに `proxy-agent` がインストールされている場合、または Node.js が `NODE_USE_ENV_PROXY=1` で実行されている場合にのみ使用します。プロキシ変数が設定されているのにダウンロードがそれを無視する場合、WebdriverIO は警告をログに出します。[ブラウザーとドライバーのダウンロード用プロキシ](/docs/proxy#proxy-for-browser-and-driver-downloads)を参照してください。

## `setGlobalDispatcher` を使ったプロキシ {#proxy-with-setglobaldispatcher}

WebdriverIO v10 は `undici` 8 を使います。v9 では `undici` 6 を使っていました。設定ファイルで自前の `undici` の `setGlobalDispatcher` を呼び出している場合は、そのパッケージをバージョン 8 に更新してください。`undici` 6、または 7.27 より古い `undici` 7 が設定したディスパッチャーは WebdriverIO から見えません。その場合、リクエストはエラーなしでそのプロキシを経由しません。

## Windows での Chrome プロファイル {#chrome-profile-on-windows}

v9 では、Windows 上のテストランナーワーカーは、capabilities で `--user-data-dir` が設定されていない場合、`outputDir`（または一時フォルダー）内のプロファイルフォルダー `wdio-chrome-<worker id>-<time>` を Chrome に渡していました。このフォルダーは実行後もディスクに残り、1 つのワーカーの 2 つのセッション（例えばマルチリモートワーカーのインスタンス）が同じフォルダーを取得することがありました。

v10 では WebdriverIO はプロファイルフォルダーを追加しません。Linux や macOS と同様に、ChromeDriver が `reloadSession()` 後も含め、各セッションにシステムの一時フォルダー内の専用の一時プロファイルを与えます。プロファイル（例えばその `Crashpad` クラッシュダンプ）を残すには、独自の `--user-data-dir` を設定してください。WebdriverIO がそれを変更・削除することはありません。各セッションには個別のフォルダーを与えてください。設定ファイルの capabilities はランチャーによって 1 回だけ読み込まれるため、各ワーカーで実行される `beforeSession` でフォルダーを設定します。

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

これらのフォルダーは実行後もディスクに残ります。不要になったら削除してください。

マルチリモート設定では、`capabilities` にはインスタンスごとに 1 つのエントリがあります。各 `capabilities[name].capabilities` に対して同じことを行ってください。W3C capabilities では `capabilities.alwaysMatch` を使ってください。

## マルチリモートのグローバル {#multi-remote-global}

小文字の `multiremotebrowser` グローバルは、`@wdio/globals` と `eslint-plugin-wdio` のグローバルからも削除されました。`multiRemoteBrowser` を使ってください。

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

capabilities 内の `specs` と `exclude` は読み込まれなくなりました。`wdio:specs` と `wdio:exclude` を使ってください。

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

トップレベルの設定キーは `specs` と `exclude` のままです。capability に残った素のリストは、その capability 向けのファイルを選択しません。その場合、capability はトップレベルの `specs` と `exclude` を使います。

Sauce Labs オプションの型から、エイリアス `tunnelIdentifier` と `parentTunnel` が削除されました。`tunnelName` と `tunnelOwner` を使ってください。

## `--shard` {#--shard}

`--shard` は 1 始まりです。v9 では `--shard 0/4` はスペックを 1 つも実行せずに成功し、`--shard 0/1` はすべてのスペックを実行していました。現在はどちらも `the "shard.current" value has to be an integer between 1 and "shard.total"` で失敗します。0 始まりのインデックスを使う CI マトリックスは 1 から 4 を使う必要があります。

## TypeScript {#typescript}

`webdriverio` がエクスポートしていた `Element`、`MultiRemoteBrowser`、`MultiRemoteElement` 型は削除されました。グローバルの `WebdriverIO` 名前空間を使ってください。

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` は `then` を宣言し、`ChainablePromiseArray` は `then`、`catch`、`finally` を宣言するようになりました。チェーン可能な型は `await` 前の値を表しており、await 後の値には適合しなくなりました。

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

await 後の値は `WebdriverIO.Element` または `WebdriverIO.ElementArray` として型付けしてください。

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

両方のチェーン可能な型は `T extends PromiseLike<unknown>` に一致するようになりました。`PromiseLike` をチェックする条件型は、`$()` と `$$()` に対して v9 とは別の分岐を取ります。例えば、`Awaited<ChainablePromiseElement>` は `WebdriverIO.Element` に、`Awaited<ChainablePromiseArray>` は `WebdriverIO.ElementArray` になりました。

await していない `$$()` のプロパティの型が変わりました。これらはクエリが解決される前からすぐに利用できるため、`await` や `.then()` なしで読み取ってください。

| プロパティ | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | 親（Promise ではない。下記参照） |
| `foundWith` | なし | リストを見つけたコマンド（例: `$$` や `custom$$`） |
| `props` | なし | そのコマンドの追加引数 |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

`$('form').$$('input')` のようなチェーンされたクエリでは、`parent` はリストが解決されるまではチェーン可能な `$('form')` であり、解決後は解決済みの要素になります。`parent` を要素として使う前にリストを await してください。

実行時には、`$$()` リストに対する `filter()`、`filterSeries()`、`slice()` はプレーンな配列ではなく要素リストを返します。結果は元のリストの `selector`、`foundWith`、`parent`、`props` を保持します。v9 では `filter()` はこれらのプロパティを持たないプレーンな配列を返していました。型にはまだこれが反映されていません。`filter()` と `filterSeries()` は `Promise<WebdriverIO.Element[]>` を返し、`slice()` は `WebdriverIO.Element[]` を返すと宣言されているため、結果に対してこれらのプロパティを読み取ると TypeScript がエラーを報告します。

WebdriverIO は派生リスト自体に対してクエリを再実行しません。末尾を超えるインデックスは追加の一致を待たず、フィルターで除外された要素を返すこともありません。そのメンバーは引き続き元のクエリの要素であり、元の `selector` と `index` を持ちます。メンバーが stale になった場合、WebdriverIO は元のクエリからそのインデックスで再取得します。ページが変わっていれば別の要素になる可能性があります。リストのプロパティからリストのクエリを再実行するコード（例えば `parent[foundWith](selector, ...props)`）は、フィルター後のリストではなく完全なリストを取得します。

公開パッケージは `typeScriptVersion` を 6.0.3 に設定しており、これはこのリポジトリがコンパイルに使用している TypeScript のバージョンと一致します。

`browser.mock()` は `urlpattern-polyfill` の `URLPattern` と、ネイティブの `URLPattern`（Node.js 24 ではグローバルで、TypeScript 6 の `dom` ライブラリで型付けされています）を受け付けます。

TypeScript 6 は `"moduleResolution": "node"` と `"baseUrl"` を非推奨とし、`strict` をデフォルトにしました。`create-wdio` は ESM プロジェクトには `"moduleResolution": "bundler"`、CommonJS プロジェクトには `"NodeNext"` を生成するようになりました。既存のプロジェクトで TypeScript を更新する場合は、`tsconfig.json` のこれらのオプションを変更してください。

ESM プロジェクトの場合:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

CommonJS プロジェクトの場合は、`create-wdio` と同様に両方のオプションに `NodeNext` を使います。

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6 は `types` のデフォルトも `[]` に変更したため、インストール済みのすべての `@types/*` パッケージを読み込まなくなりました。`tsconfig.json` に `types` リストがない場合、Mocha の `describe` や `it` のようなグローバルは `Cannot find name` で失敗します。`create-wdio` と同様に、テストで使う型パッケージを列挙してください。例えば Mocha の場合:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` は `compilerOptions.target` と `compilerOptions.lib` を `es2024` として書き込みます。そのファイルの型チェックには TypeScript 5.7 以降が必要です。設定ファイルとテストを実行する `tsx` は型チェックを行わないため、古いコンパイラーが問題になるのは自分で `tsc` を実行する場合だけです。

既存の `tsconfig.json` は書き換えられません。別の設定を extends する生成済みの設定は、親の `target` と `lib` を維持します。

`afterAssertion` フックでは、`params.result` の型はマッチャーが返すとおり `{ pass, message }` になりました。v9 では型は `{ result, message }` でしたが、`params.result.result` は実行時には常に `undefined` でした。`params.result.pass` を読み取ってください。

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` は、値が期待値に一致するときに `true` になります。`.not` を使った場合も同じです。したがって `.not` では、`pass` が `false` のときにアサーションが成功します。フックからは、テストが `.not` を使ったかどうかはわかりません。

## コマンドフック {#command-hooks}

要素コマンドは、`beforeCommand` と `afterCommand` フックをコマンドの引数とともに 1 回だけ実行します。v9 では 2 回または 3 回実行し、最初の呼び出しでは `args` として `[]` を受け取っていました。別のコマンドの内部で実行されるコマンド（例えば `getText` 内の `getElementText`）は、引き続き独自のフックのペアを持ちます。`emit` イベント関数ではフックは実行されません。コマンド数を数えたり時間を計測したりするフックには、各コマンドが 1 回ずつ見えるようになります。

要素コマンドでは、`beforeCommand` は WebdriverIO が要素を待機する前に実行されるため、その時点では要素がまだ存在しない可能性があります。`afterCommand` は待機とリトライの後に、最後の試行の結果またはエラーとともに実行されます。見つかった要素が必要なフックは `afterCommand` を使ってください。

`overwriteCommand()` で変更されたコマンドや、Promise に対するチェーンされたクエリ（`$('a').$('b')`）では、引き続きフックが複数回実行される場合があります。

## レポーター {#reporters}

ブラウザーの `result` イベントは `client:afterCommand` としてレポーターに転送されます。そのペイロードと `AfterCommandArgs` 型には `name` プロパティがなくなりました。代わりに `command` を読み取ってください。カスタムコマンドはすでに `command` を送っていました。

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Cucumber でのカスタムレポーター {#custom-reporters-with-cucumber}

逐次実行では、Cucumber は各ステップ（`scenarioLevelReporter` の場合は各シナリオ）の後に `test:end` を送るようになったため、Mocha や Jasmine と同様に `onTestEnd` が実行されます。`scenarioLevelReporter` で Cucumber が再実行するシナリオの試行は `onTestRetry` で終了し、`onTestEnd` は受け取りません。テストの処理は `onTestEnd` で、そのような試行の処理は `onTestRetry` で完了させてください。Cucumber が `onTestEnd` を送らなかったために `onTestEnd` に加えて `onTestPass` や `onTestFail` でも処理を行っているレポーターは、その処理を 2 回行うことになります。

Cucumber が再実行する試行で失敗したステップは、`onTestFail` ではなく `onTestRetry` を呼び出すようになりました。WebdriverIO は `onSuiteRetry` を呼び出す前に、その試行を `this.counts` から取り除きます。[カスタムレポーター](/docs/customreporter)を参照してください。

### Allure {#allure}

`@wdio/allure-reporter` の `addEnvironment(name, value)` は削除されました。これは何の効果もありませんでした。環境の行は、Allure レポーターのオプションの [`reportedEnvironmentVars`](/docs/allure-reporter) で設定してください。

### JSON レポーター {#json-reporter}

`state.failed` は、リトライされたテストの最後の試行のみをカウントします。v9 では失敗した各試行をカウントしていました。Mocha の `retries`、`scenarioLevelReporter` を使った Cucumber の `retry`、Vitest の `retry` では、それ以前の試行は `state: 'failed'` と `retried: true` 付きで `suites[].tests` に残ります。スクリプトでテストを数える場合はそれらをスキップしてください。ステップレベルの Cucumber `retry` では、それ以前の試行はファイルに含まれません。Vitest では、リトライされた試行のフックと、エラーがそのテストの失敗であるフックは `state.failed` にカウントされません。

### JUnit レポーター {#junit-reporter}

マルチリモート実行では、テストケースの `classname` と `capabilities` プロパティに、各インスタンスとそのブラウザーの名前が入ります。例えば `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case` です。v9 ではこの部分は空でした（`.a_test_case`）。これらの値に対するフィルターを更新してください。CI ツールでのこれらのテストの履歴は一度リセットされます。

### Cucumber JSON レポーター {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` は [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter) として WebdriverIO リポジトリに移動しました。コミュニティパッケージは v9 専用で、`@wdio/reporter` 9 と `@wdio/logger` 9 をインストールします。

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` はそのままです。WebdriverIO はその名前に対して `@wdio/cucumberjs-json-reporter` を読み込みます。ステップファイル内の import を置き換えてください。

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

オプションは同じです。JSON ファイルは Cucumber JSON 形式により忠実になりました。それらを読み込むツールやスクリプトを確認してください。

- シナリオの `id` は、Cucumber JSON 形式と同様に `<feature id>;<scenario id>`、`Rule:` 内のシナリオでは `<feature id>;<rule id>;<scenario id>` です。以前は各部分の間に区切り文字がありませんでした。
- フィーチャーの `id` は、Cucumber JSON 形式と同様に `:` や `/` などの文字を保持します（スペースのみが `-` になります）。JSON ファイルの名前は変わりませんが、200 バイトを超えるフィーチャー部分（例えば多数の非 ASCII 文字）は切り詰められてハッシュで終わり（Linux ではファイル名に 255 バイトまで使えます）、`con` のような Windows のデバイス名は `_` で始まります。
- フィーチャーとシナリオの `keyword` は、Cucumber JSON 形式と同様にファイル内のキーワード（例えば `Scenario Outline` や `Fonctionnalité`）です。以前は常に `Feature` と `Scenario` でした。
- シナリオとステップに `line` があります。
- タグは Cucumber JSON 形式と同様に `{ name, line }` です。シナリオのタグにはフィーチャーファイルの行番号が入ります。以前は `location`、`id`、`astNodeId`（実行ごとにランダム）を持つ Cucumber の内部オブジェクトで、シナリオのタグには行番号がありませんでした。
- フックは `hidden: true` で `name` のないステップです。以前はフックの `name` は空でした。
- doc string 引数は `{ content, line }` です。以前は doc string のテキストでした。
- Cucumber がスキップするフック（失敗したフックの後、または `'skipped'` を返すフック）のステータスは `skipped`、`'pending'` を返すフックのステータスは `pending` で、Cucumber JSON 形式と同じです。以前はこれらは `passed` でした。
- 曖昧なステップのステータスは Cucumber JSON 形式と同様に `ambiguous` で、その `error_message` には一致するステップ定義が列挙されます。以前は理由なしの `skipped`、または `cucumberOpts.failAmbiguousDefinitions` の場合は `failed` でした。
- 未定義のステップのステータスは `undefined` です。以前は `failed`、または `cucumberOpts.ignoreUndefinedDefinitions` の場合は `pending` でした。
- Cucumber が再実行するシナリオ（`cucumberOpts.retry`）には、最後の試行のステップのみが含まれます。以前はすべての試行のステップが含まれていました。
- `cucumberOpts.tagsInTitle` を使う場合、フィーチャー名、シナリオ名、id、ファイル名にタグは含まれません。
- ワーカーが複数のフィーチャーファイルを実行する場合（グループ化されたスペック）、レポーターはフィーチャーごとに 1 つのファイルを書き込みます。以前はすべてのシナリオが最初のフィーチャーのファイルに入っていました。
- マルチリモートセッションでは、メタデータは最初のインスタンスから取得されます。

以前は次のものが欠落していたり誤っていたりしました。`*` ステップ、`But` ステップのキーワード、WebdriverIO の `before` フックからの添付、`text/plain` として添付されたオブジェクト（`[object Object]` ではなく JSON テキストになります）、`application/json` として添付された JSON 文字列（そのまま保持され、二重にエンコードされません）。ステップのキーワードは、フィーチャーファイルの `# language:` ヘッダー、次に `cucumberOpts.language` に従います（レポーターの `language` オプションは `cucumberOpts.language` が設定されていない場合のみ使われます）。`cucumberOpts.scenarioLevelReporter: true` の場合、この形式にはステップが必要なため、レポーターはファイルを書き込まずに警告をログに出します。

### ビデオレポーター {#video-reporter}

`wdio-video-reporter` は [`@wdio/video-reporter`](/docs/video-reporter) として WebdriverIO リポジトリに移動しました。コミュニティパッケージは v9 専用で、`@wdio/reporter` 9 と `@wdio/logger` 9 をインストールします。

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

コミュニティパッケージは ffmpeg 自体をインストールしていました。`@wdio/video-reporter` はインストールしません。テストを実行する各マシン（CI や Docker イメージも含む）に [ffmpeg をインストール](/docs/video-reporter#install-ffmpeg)するか、`ffmpegPath` オプションまたは `FFMPEG_PATH` 環境変数を設定してください。ffmpeg がない場合、レポーターは警告をログに出し、動画を作成しません。

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` はそのままです。WebdriverIO はその名前に対して `@wdio/video-reporter` を読み込みます。`wdio-video-reporter` からの import を `@wdio/video-reporter` に置き換えてください。オプションは同じですが、次の変更があります。

- `snapshotCommands` は W3C WebDriver エンドポイントの最後の部分を使います。古いデフォルトには `buttonup`、`moveto`、`keys`、`accept_alert` のような JSON Wire Protocol の名前も含まれていました。これらの名前は v10 のコマンドには一致しません。[デフォルトリスト](/docs/video-reporter#snapshotcommands)の名前（例えば `actions`、`value`、`accept`）を使ってください。
- WebDriver BiDi セッションでは、レポーターは `url`、`back`、`forward`、`refresh`、`actions` の後にもフレームを取得します。
- WebDriver BiDi セッションでは、レポーターは WebDriver BiDi でフレームを取得し、次のコマンドは直前のコマンドのフレームを待機します（Chrome では約 50〜70 ms）。これにより、各フレームがそのコマンドのページを表示します。以前は Chrome で、WebDriver BiDi のナビゲーション開始時のスクリーンショットによってテストが 10 秒待つことがありました。
- マルチリモートセッションでは、最初のインスタンスのコマンドのみがフレームを取得します。以前は各インスタンスのコマンドが最初のインスタンスのフレームを取得していました。
- `GET` コマンドはページを読み取るだけなので、`recordAllActions` の場合を除きフレームを生成しません。以前は、エンドポイントの最後の部分（`url`、`rect`、`value`）が `snapshotCommands` に含まれているため、`getUrl`、`getSize`、`getValue` がフレームを生成していました。
- 動画ファイル名の日付は、どのマシンでも `YYYY-MM-DD--HH-MM-SS-mmm` です。以前はマシンのロケールを使っていました。
- `videoFormat` は `webm`（デフォルト）と `mp4` を受け付けます。以前は `videoFormat: 'default'` で mp4 動画が作成されていましたが、現在は警告をログに出して webm 動画を作成します。`videoFormat: 'mp4'` を使ってください。
- Allure レポーターでは、動画のないテストに空の動画添付が付かなくなりました。

### HTML レポーター {#html-reporter}

`wdio-html-nice-reporter` は [`@wdio/html-reporter`](/docs/html-reporter) として WebdriverIO リポジトリに移動しました。古いパッケージは v9 専用です。

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

レポーター名は `html` です。`reporters` 内の名前と import を変更してください。

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

オプションは同じです。次の点も変更してください。

- `ReportEvents` は `@wdio/html-reporter` から取得します。`@rpii/wdio-report-events` を使い続けているテストも動作します。どちらも同じイベントを送るためです。
- コマンドラインスクリプトは `node_modules/@wdio/html-reporter/build/makeReport.js` です。以前は `node_modules/wdio-html-nice-reporter/lib/makeReport.js` でした。
- Cucumber では、レポートはステップではなくシナリオをカウントし、リトライされたシナリオは最後の試行のみをカウントします。
- `makeReport.js` スクリプトは、完全なレポートを作成できなかった場合に終了コード 1 で終了するため、CI ステップが失敗するようになる可能性があります。以前は常に 0 で終了していました。現在はフォルダー引数を使い、3 つ目の引数としてレポートタイトルを受け取り、`CI` が設定されている場合はブラウザーを開きません。
- JSON ファイルには認証情報が含まれません。`info` にはレポートで使うフィールドのみが残り、`info.capabilities` にはブラウザー、プラットフォーム、デバイスの名前のみが残ります。スイートには `hooksAndTests` がなく、`info.retry` はスペックファイルの試行回数です。これらのファイルを読み込むスクリプトを確認してください。

## `$` は strict {#-is-strict}

`$` は __ちょうど 1 つ__ の要素を表すようになりました。セレクターが複数の要素に解決される場合、コマンドは最初に一致した要素を黙って使うのではなく、`StrictSelectorError` をスローします。

```js
// v9 — ボタンが 12 個あっても最初のボタンをクリックする
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

これは [Playwright のロケーター](https://playwright.dev/docs/locators#strictness)と同じ動作です。Cypress は異なり、クエリは複数の要素に解決されてもよく、デフォルトで複数要素のサブジェクトを拒否するのは [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) のようなアクションコマンドです。複数の要素に黙って解決されるセレクターは、ほぼ常に潜在的なバグです。今日は成功していても、誰かがページに 2 つ目のボタンを追加した途端に間違った要素を操作してしまいます。

このルールは、チェーンのすべてのステップ（`$('form').$('input')`）と、`$` が受け付けるすべてのセレクタータイプ（Shadow DOM を貫通するものを含む文字列セレクター、JS 関数、モバイルセレクター、カスタムストラテジーの参照）に適用されます。

### 変わらない点 {#what-did-not-change}

- `$$` は引き続き 0 個以上の要素を返します。
- 専用のヘルパーコマンド `custom$`、`shadow$`、`react$` は strict ではありません。これらは `$$` 版と同様に、引き続き最初に一致したものを返します。
- 何にも一致しないセレクターは引き続き遅延解決される要素を返すため、`waitForExist` と[自動待機](/docs/autowait)はこれまでどおり動作します。
- `$(await browser.getActiveElement())` のように要素の参照を渡す場合は、常に単一のノードを指すため、チェックされることはありません。

### スイートの監査方法 {#how-to-audit-your-suite}

これには codemod がありません。2 つ目の一致がバグなのか意図的なものなのかは、あなたにしか判断できないためです。実用的なアプローチは 2 つあります。

1. __スイートを実行する。__ 違反はすべてセレクターと一致数とともにスローされるので、通常はその場で修正するのに十分です。
2. __広すぎるセレクターを事前にチェックする。__ ページオブジェクト内の汎用的な `$(...)` それぞれについて、実際にいくつの要素に一致するかを出力します。

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` は広すぎる
   ```

その後、セレクターを絞り込むか（理想的には `$('button=Submit')` や `$('aria/Submit')` のようなユーザー視点のクエリへ。[セレクター](/docs/selectors)を参照）、最初の一致が欲しいことを明示します。

```js
await $('button[type="submit"]').click()
// ...または、本当に最初の要素を意図している場合
await $$('button')[0].click()
```

### オプトアウト {#opting-out}

単一のクエリの場合:

```js
await $('button', { strict: false }).click()
```

プロジェクト全体で v9 の動作に戻す場合:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

要素は自身がどのようにクエリされたかを記憶しているため、stale な要素参照の後や `waitForExist` を通じて再取得する場合も、元の呼び出しの strict 設定が維持されます。

:::info

内部的には、strict な `$` は `findElement` の代わりに `findElements` リクエストを発行します。ルールを強制するには一致数を数えるしかないためです。どちらの場合も往復は 1 回だけですが、`findElement` コマンドをキーにしているカスタムサービスや WebDriver のモックからは違いが見えます。

:::

## リンクテキストセレクター {#link-text-selectors}

WebDriver BiDi セッションでは、`=text` と `*=text` は WebDriver Classic と同様にリンクのみに一致するようになりました。v9 では BiDi セッションで、そのテキストを持つ `<button>` など他の要素にも一致していました。そのようなセレクターは要素を見つけられなくなります。他の要素の場合は、タグ名を指定するか、アクセシブルネームを使ってください。

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` も使えます。[セレクター](/docs/selectors)を参照してください。

## `await` 前の要素リスト {#element-lists-before-await}

v10 以降、`$$()` は [`ElementArray`](/docs/api/browser/$$) を返します。これは `await` できる本物の配列です。v9 では、await していない `$$()` は Promise でした。

| `await` 前の `$$('li')` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`、`catch`、`finally` | 関数 | リストが読み込まれるまでは関数 |

リストが読み込まれるまでは、`length` は Promise であり、`[...list]`、`Array.from(list)`、`for...of` は `Cannot synchronously iterate over an element list that has not resolved yet` をスローします。

`custom$$`、`shadow$$`、`react$$`、およびマルチリモートブラウザーでの `$$()` についても同様です。await していない `$()` は引き続き Promise です。

`await` すると、読み込み済みで `then` を持たない同じリストが得られます。その後は `length` は数値になり、`for...of`、`[...list]`、`Array.from()` が動作します。`await` 前には、`for await`、インデックス（`$$('li')[0]`）、`at()`、`slice()`、非同期イテレーションメソッド（`map`、`filter`、`forEach` など）を使えます。これらのメソッドは Promise を返すため、インデックスを読み取る前に `filter()` の結果を `await` してください。

`$$(selector)` リストの末尾を超えるインデックスは、`await` 後であっても `undefined` ではありません。それは、`await` 前の `$$('li')[5]` と同様に、リストがそのインデックスに達するのを待つ要素です。`isExisting()` は `false` を返し、`getText()` のようなコマンドは `Index out of bounds` をスローします。どちらも `waitforTimeout` の後です。v9 では `(await $$('li'))[5]` は `undefined` でした。そのため `if (list[5])` は常に true になり、`list.at(5)` は決して `undefined` になりません。待機しない `length` とインデックスを比較してください。

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

`await` 後では、負のインデックスや、`slice()` または `filter()` から得たリストは、末尾を超えると `undefined` になります。`await` 前では、0 以上の整数インデックスでの `list[i]` と `at()` は Promise を返し、常に truthy です。

値が `Promise` の場合にのみ await するコードや、`await` なしで `length` を読み取るコードはエラーをスローしません。それは Promise を長さとして読み取ります。`list.length > 0` や `for (let i = 0; i < list.length; i++)` のようなループは `false` と判定しますが、`if (list.length)` や `list.length !== 0` は `true` と判定します。常に値を `await` してください。すでに読み込み済みの値に対する `await` はその値を返します。

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## レガシーなコマンドシグネチャ {#legacy-command-signatures}

v9 は古い位置引数の形式をまだ受け付け、警告を出していました。v10 はオプションオブジェクトのみを受け付けます。

v10 の [codemod](https://github.com/webdriverio/codemod) は、3 番目の引数が boolean の `addCommand` と `overwriteCommand`、`getHTML(true)` と `getHTML(false)`、およびフィルターが文字列または要素 1 つの配列である `getCookies` を書き換えます。複数の名前を指定した `getCookies` の呼び出しは変更されません。1 つのフィルターは 1 つの名前に一致するためです。

まず codemod をインストールしてください。WebdriverIO はこれに依存していません。

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

TypeScript ファイルには `--parser=tsx` を使ってください。

### `addCommand` と `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

boolean の 3 番目の引数は TypeScript のエラーになります。実行時には次のエラーがスローされます。

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` と `instances` も同じオプションオブジェクトに指定します。コマンドをブラウザーにアタッチするには、3 番目の引数を省略してください。

### `getCookies` {#getcookies}

文字列および文字列配列のフィルターは拒否されます。[クッキーフィルターオブジェクト](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter)を渡してください。1 回の呼び出しでフィルターできる名前は 1 つです。別の名前には再度呼び出してください。

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

引数なしの `getCookies()` は、引き続きページから見えるすべてのクッキーを返します。

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

引数なしの `getHTML()` は、引き続き要素自身のタグを含みます。

### `newWindow` {#newwindow}

`windowName` と `windowFeatures` は廃止されました。これらは WebDriver Classic にのみ適用されていました。コマンドは引き続き `type` を受け付けます。

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

タブを開くには `type: 'tab'` を使ってください。

WebDriver BiDi セッションでは、`newWindow()` は新しい[ブラウジングコンテキスト](/docs/api/browsingContext)を返し、そこには切り替えません。v9 では切り替えていました。そのため、`newWindow()` の後の `browser.closeWindow()` は、新しいタブではなく最初のタブを閉じるようになりました。新しいタブに対するコマンドは `newWindow()` が返すコンテキストで実行し、そのコンテキストの `closeWindow()` で閉じてください。

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

TypeScript では、WebDriver Classic セッションがウィンドウハンドルを返すため、結果の型は `WebdriverIO.BrowsingContext | { handle, type }` です。BiDi セッションでは型を絞り込んでください: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`。

ブラウザーは最初のタブにとどまります。そこに戻るための `switchWindow()` 呼び出しは削除してください。`switchWindow` は BiDi セッションではエラーをスローします。ブラウジングコンテキストモデルについては [`switchToFrame`](#switchtoframe) を参照してください。

### `startActivity` {#startactivity}

オプションオブジェクトのみが受け付けられます。`appWaitPackage`、`appWaitActivity`、`optionalIntentArguments` は廃止されました。これらは削除された Appium の HTTP エンドポイントにのみ適用されていました。`mobile: startActivity` はこれらを受け付けず、渡すとエラーがスローされます。

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## 削除されたコマンド {#removed-commands}

`browser.throttle` と非推奨の `touchAction` コマンドは削除されました。

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | タッチポインターを使った [Actions API](/docs/api/browser/action)、またはモバイルコマンド [`tap`](/docs/api/mobile/tap) と [`swipe`](/docs/api/mobile/swipe) |

Actions API を使ったタッチジェスチャー:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## date、time、range、color 入力での `setValue` {#setvalue-on-date-time-range-and-color-inputs}

type が `range`、`date`、`datetime-local`、`month`、`week`、`time`、`color` の input では、`setValue` は値を直接設定し、`input` と `change` イベントのみを発火するようになりました。v9 では入力をクリアしてキーを入力していたため、日付の形式はブラウザーのロケールに従っていました。

値は input の形式で渡してください。ブラウザーが解析できない値は `The browser rejected the value "<value>" for this input, which keeps its previous value.` をスローします。range 入力への空の値も同様です。

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

日付には `2026-10-04`、時刻には `14:30`、色には `#rrggbb`、range には数値を使ってください。これらの input でキーイベントを待つアプリやテストは、キーイベントを受け取りません。

## `uploadFile` {#uploadfile}

`browser.uploadFile()` は削除されました。これはローカルファイルを zip 圧縮して Selenium の `file` エンドポイントに送信するもので、WebDriver や WebDriver BiDi の一部ではありません。ファイル入力の設定には [`element.setFiles()`](/docs/api/element/setFiles) を使ってください。

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` には BiDi セッションが必要です。パスはブラウザーによって開かれます。相対パスは `process.cwd()` を基準に解決されます。Selenium Grid のファイルステージングは v10 には含まれません。ノードへバイトを送るために `uploadFile` に依存していたスイートは、ブラウザーが読み取れる場所にファイルを置いてから `setFiles` を呼び出す必要があります。

クラシックなローカルセッションでは、`element.setValue('/local/path')` は引き続き、ローカルブラウザーからすでに見えるパスを入力します。Grid ユーザーが直接呼び出す生の Selenium エンドポイントとしては `browser.file()` が残っています。

## `executeAsync` {#executeasync}

`browser.executeAsync` と `element.executeAsync` は削除されました。[`execute`](/docs/api/browser/execute) に `async` 関数を渡してください。関数の戻り値（返された Promise を含む）がコマンドの結果になります。`script` タイムアウトは WebDriver BiDi セッションでも引き続き適用され、それより長く実行されるスクリプトは `script timeout` エラーで失敗します。[`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout)（デフォルトは 180 秒）より長い `script` タイムアウトにする場合は、両方を増やしてください。

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

WebDriver の `done` コールバックは削除してください。最後の引数としてそのコールバックを期待していた文字列スクリプトは、代わりに Promise を返す必要があります。実行時には `executeAsync` は関数ではありません。

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` は公開コマンドではなくなりました。

WebDriver BiDi セッションでは、`switchFrame` と `switchWindow` はエラーをスローします。タブ、ウィンドウ、フレームは、あなたが保持する `WebdriverIO.BrowsingContext` です。`browser.url()` はセッションの初期トップレベルコンテキストをナビゲートし、それを返します。`browser.newWindow()` は新しいコンテキストを返し、そこには切り替えません。`context.frame()` は子フレームを返します。`context.parent` はそのフレームを開いた元のフレームです。

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` はドキュメントの URL 文字列です。保持しているコンテキストは `context.navigate(url)` でナビゲートします。`browser.url()` のロードメタデータは `context.request` です。

Classic セッションでは、引き続き要素、またはトップフレームには `null` を指定して `switchFrame` を呼び出してください。Classic では文字列や関数は拒否されます。

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

JSON Wire Protocol のキー `page load` は拒否されます。`pageLoad` を使ってください。

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` と `script` は変わりません。

## マルチリモートインスタンスへのアクセス {#multi-remote-instance-access}

マルチリモートブラウザーは、各セッションを個別のプロパティとして保持しなくなりました。マルチリモート要素についても同様です。1 つのセッションを指定するには `getInstance` と `select` を使います。

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteBrowser` に `myChromeBrowser: WebdriverIO.Browser` を追加する TypeScript の拡張は、実行時のプロパティと一致しなくなりました。その拡張を削除し、`getInstance` を呼び出してください。

テストランナーで `injectGlobals` を有効のままにしている場合、インスタンス名は引き続きグローバルです（`myChromeBrowser.url(...)`）。そのグローバルは単一のセッションです。`browser.myChromeBrowser` ではありません。

コマンドの結果は capability の順序を維持します。最初のエントリは capabilities オブジェクトの最初のキーに対応します。

マルチリモートブラウザーでの `browser.$$()` は、プレーンな `MultiRemoteElement[]` ではなく `WebdriverIO.MultiRemoteElementArray` を返します。これも配列なので、`elements[0]` のようなインデックスの読み取りは引き続き動作します。

その `map`、`filter`、`forEach`、`find`、`findIndex`、`some`、`every`、`reduce` メソッドは、`WebdriverIO.ElementArray` と同様に非同期であり、`await` 後であっても Promise を返します。`custom$$()`、`react$$()`、`shadow$$()` が返すリストについても同様です。v9 ではこれらはプレーンな配列の同期メソッドでした。

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`、`react$()`、および要素に対する `shadow$()`、`nextElement()`、`previousElement()`、`parentElement()` は、`$()` と同様に 1 つの `WebdriverIO.MultiRemoteElement` を返します。v9 ではプレーンな配列でインスタンスごとに 1 つの要素を返していました。特定のブラウザーの要素は `getInstance` で読み取ってください。

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`、`react$$()`、および要素に対する `shadow$$()` は、`$$()` と同様に 1 つの `WebdriverIO.MultiRemoteElementArray` を返します。v9 ではプレーンな配列でインスタンスごとに 1 つのリストを返していました。各エントリはすべてのインスタンスを対象とします。見つかった要素の数が少ないインスタンスには、そのインデックスの要素はありません。

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` は、`WebdriverIO.Element['selector']` と同様に `Selector` 型です。v9 では `string` 型でしたが、値は関数やカスタムストラテジーの参照である場合もありました。これを文字列として使う TypeScript コード（例えば `element.selector.includes('…')`）は、まず型をチェックする必要があります。

`WDIO_ENABLE_MULTI_REMOTE_SELECT` と `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` は削除されました。`select()` は常に利用可能で、`$$()` は常に上記の要素配列を返します。両方の変数を削除してください。

## バイナリのモックレスポンス {#binary-mock-responses}

`mock.respond()` と `mock.respondOnce()` は `Uint8Array` と `ArrayBuffer` のペイロードを受け付けます。グローバルな `Buffer` のないコンポーネントテストでのポリフィルされた `Buffer` も含みます。

`mock.getBinaryResponse()` は `Uint8Array | null` として型付けされるようになりました。Node.js では引き続き `Buffer` を返しますが、ブラウザーでは `Uint8Array` を返します。Node.js で Buffer 固有のメソッドを使うには、まず null でない結果を変換してください。

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## マルチリモートのネットワークモック {#multi-remote-network-mocks}

マルチリモートブラウザーでの `browser.mock()` は、モックの配列ではなく `WebdriverIO.MultiRemoteMock` を返します。`respond`、`restore` などのモックメソッドはすべてのインスタンスで実行されます。キャプチャしたリクエストは、特定のブラウザーのモックから読み取ってください。グローバルの `WebdriverIO` 名前空間の `WebdriverIO.MultiRemoteMock` 型を使ってください。

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

名前が `instances` のいずれでもない場合、`getInstance` は `Multi-remote object has no instance named "<name>"` をスローします。`browser.select('myFirefoxBrowser', 'myChromeBrowser')` から得たモックはそれらのインスタンスをその順序で列挙するため、`browser.instances` とは異なる場合があります。`mocks[0]` が特定のブラウザーであると仮定しないでください。

## バックエンドを経由しないモックレスポンス {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` はバックエンドを呼び出しません。v9 では、`statusCode` や `responseHeaders` でもフィルターしているモックはそのフィルターを無視し、一致するすべてのリクエストに応答していました。v10 では、それらのフィルターはバックエンドのレスポンスからしか判断できないため、`respond()` と `respondOnce()` はエラーをスローします。

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

フィルターを維持するには、`fetchResponse` を省略してください。そうすればモックはレスポンスを取得し、ステータスやヘッダーをチェックしてから本文を置き換えます。

## モックと `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` は古いセッションのモックを restore します。それらはリクエストへの応答を停止し、`calls` はクリアされ、それらに対する `respond()`、`abort()`、`request()` は `This can't be done on restored mock` をスローします。v9 では、リロード後も `calls` を読み取ることができました。リロード前に `calls` を読み取り、リロード後にモックを再作成してください。

## 要素の参照 {#element-references}

要素 ID は W3C WebDriver のキー `element-6066-11e4-a52e-4f735466cecf` と `elementId` プロパティを使います。JSON Wire Protocol のフィールド `ELEMENT` は、もはや要素の契約の一部ではありません。

`WebdriverIO.Element` は `ELEMENT` を宣言しなくなりました。要素インスタンスがすでに公開している `element.elementId` を読み取ってください。

`browser.execute`、および要素をページに送る組み込みスクリプト（`getHTML`、`isClickable`、`isDisplayed`、`scrollIntoView` など）は、W3C の参照のみを渡します。

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

`{ ELEMENT: '...' }` のみを含む find-element の本文は要素ではありません。W3C のキーを含めてください。両方のキーが存在する場合、WebdriverIO は W3C の ID を使います。

Jasmine はチェーンされた `$()` の結果を `toJSON` を通じて出力します。その値は同じ W3C 参照 `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }` です。

WebDriver BiDi では、`NodeList`（例えば `querySelectorAll` から）や `HTMLCollection`（例えば `element.children`）を返すスクリプトは、WebDriver Classic と同様に要素参照のリストを返すようになりました。v9 では生の BiDi 値を返していたため、`browser.execute` は要素ではないオブジェクトを返し、`querySelectorAll(...)` を返す `custom$` や `custom$$` のストラテジーは要素を見つけられませんでした。`Array.from(document.querySelectorAll(...))` のような回避策も引き続き動作しますが、削除できます。

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## React セレクター {#react-selectors}

`react$` と `react$$` は、`createRoot` または `ReactDOM.render` で起動するアプリについて、React 16 から 19 で動作するようになりました。以前は `browser.react$` と `browser.react$$` は React 18 以降で失敗し（`Could not find the root element of your application`）、どのバージョンでも結果が最後の更新前のレンダリングから得られることがあったため、状態変更によって追加されたコンポーネントが見つかりませんでした。

React がまだルートをレンダリングしていないページでは、コマンドは失敗する前に最大 5 秒間それを待つようになりました。以前は即座に失敗していたため、遅れて起動するアプリは見つかりませんでした。

コマンドは [resq](https://github.com/baruchvlz/resq) ライブラリを使わなくなり、WebdriverIO はそれをインストールしなくなりました。セレクターのルールは変わりませんが（[React セレクター](/docs/selectors#react-selectors)を参照）、次の例外があります。

- `props` と `state` の両方を指定した `react$` は、両方に一致するコンポーネントを見つけます。以前は `state` も指定されていると `props` を無視していました。
- `react$$` は各 DOM ノードを 1 回ずつ返します。以前は、一部のブラウザーで高階コンポーネントとその子が同じ要素を 2 回返していました。
- フラグメントを含むフラグメントは、1 つのフラットなノードリストを返します。以前は `react$` がリストを返すことがありました。
- `null` 値を持つフィルターが動作します。以前は `Cannot convert undefined or null to object` で失敗していました。
- 要素スコープがない場合、コマンドはページのすべての React ルートを、ドキュメントの順序で検索します。他のルート内のルートや、open な shadow root 内のルートも含みます。`react$` は最初の一致を返します。以前は最初のルートのみを検索しており、React がまだレンダリングしていない、またはアンマウントしたルートであっても同様で、shadow root は検索しませんでした。複数のルートを持つページでは、`react$$` がより多くの要素を返す可能性があります。1 つのルートのみを検索するには、そのコンテナーに対してコマンドを呼び出してください（例: `$('#root').react$$('MyComponent')`）。
- 別のルート内にあるルートのコンテナーに対しては、コマンドは内側のルートを検索します。以前は外側のルートを検索していました。
- フレームのブラウジングコンテキスト、およびフレーム内の要素に対してもコマンドが動作します。以前は、コンテキストのコマンドは `this.executeScript is not a function` で、要素のコマンドは `Could not find instance of React in given element` で失敗していました。

内部スクリプト `webdriverio/scripts/resq` は削除されました。

## コンポーネントテスト {#component-testing}

`@wdio/browser-runner` は、`@vitest/spy` 5（以前は 3）から `fn`、`spyOn`、モックの型を再エクスポートしています。コードが `new` で呼び出すモックには、`function` または `class` の実装が必要です。アロー関数は `is not a constructor` をスローし、モックが `new` で呼び出されると `mockReturnValue` はエラーをスローします。

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

その他のスパイの変更については、[Vitest 移行ガイド](https://vitest.dev/guide/migration)を参照してください。

## Puppeteer {#puppeteer}

`webdriverio` は Puppeteer 25 を含む `puppeteer-core` `>=24 <26` を受け付けます。`getPuppeteer()` と `@wdio/lighthouse-service` はこの系列に対してテストされています。

## ESLint {#eslint}

`eslint-plugin-wdio` には ESLint 10 が必要です。ESLint 9 は 2026-08-06 に[サポート終了](https://eslint.org/version-support/)を迎え、サポートされなくなりました。TypeScript では `typescript-eslint` 8.56.0 以降を使ってください。

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` は flat config の `flat/recommended` のみをエクスポートします。eslintrc の名前 `plugin:wdio/recommended` は削除されました。

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

推奨設定は、`typescript-eslint` パッケージがインストールされている場合、`wdio/await-expect` の代わりに型情報を使う `wdio/no-floating-promise` ルールに切り替わります。`@typescript-eslint/eslint-plugin` をインストールするだけでは不十分です。

```sh
npm install --save-dev typescript typescript-eslint
```

このモードでは、設定は一致するすべてのファイルを TypeScript の project service で解析します。対象を TypeScript ファイルに限定し、それらが `tsconfig.json` に含まれていることを確認してください。

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

TypeScript プロジェクトに含まれない一致した JavaScript ファイル（`wdio.conf.js` など）は、"was not found by the project service" で失敗します。JavaScript ファイルも lint するには、`"allowJs": true` を設定し、`tsconfig.json` の `include` にそれらを追加して、パターンを `**/*.{js,mjs,cjs,ts,mts,cts,tsx}` に広げてください。

## カスタムフレームワーク {#custom-frameworks}

カスタムフレームワークアダプターの `setupExpect` はマッチャーの `Map` を受け付けなくなり、ランナーはマッチャーオブジェクトに `entries` メソッドを追加しなくなりました。`Object.entries(wdioMatchers)` でイテレートしてください。

## Firefox プロファイル {#firefox-profile}

`@wdio/firefox-profile-service` は `legacy` をサービスオプションとして扱わなくなりました。このフラグは Firefox 55 以前にのみ適用されていました。削除してください。残った `legacy: true` は、`legacy` という名前の設定項目としてプロファイルに書き込まれます。

## 共有ストアサービス {#shared-store-service}

`@wdio/shared-store-service` の `get`、`getValue`、`getValueFromPool` は、保存された `null` を `null` として返します。v9 では `undefined` を返していました。`get` と `getValue` は、存在しないキーに対しては引き続き `undefined` を返します。`set(key, null)` で値をクリアしている場合は、`null` もチェックしてください。

## WebDriver プロトコル {#webdriver-protocol}

すべてのセッションは [W3C WebDriver](https://w3c.github.io/webdriver/) セッションです。WebdriverIO は JSON Wire Protocol や Mobile JSON Wire Protocol を話しません。v9 ではそれらのコマンドが削除されました。v10 ではそれらのプロトコルが使っていたレスポンスのエンベロープも削除されたため、それをまだ返すサーバーではセッションを開始できません。

`browser.isW3C` は削除されました。以前ワーカーの `sessionStarted` メッセージで転送されていた値も含みます。`attach` に `isW3C` を渡しても無視されます。BiDi コマンドセットはクライアントに残ります。BiDi のライブ接続は引き続き `webSocketUrl` に依存します。

### BiDi での `browser.back()` と `browser.forward()` {#browserback-and-browserforward-on-bidi}

呼び出し側は `await browser.back()` と `await browser.forward()` のままです。どちらのコマンドも引数を取らず、値を返しません。

BiDi セッションでは、これらのコマンドはトップレベルのブラウジングコンテキストに対して `delta` を `-1` または `1` として `browsingContext.traverseHistory` を呼び出し、その後 `pageLoadStrategy` に対応するドキュメントの準備状態を待ちます。`none` はトラバーサルコマンドが受け付けられた時点で返ります。`eager` は `browsingContext.domContentLoaded` を待ちます。デフォルトの `normal` は `browsingContext.load` を待ちます。back-forward キャッシュからの復元ではこれらのイベントは発生しません。その場合、コミットされたドキュメントの `readyState` がすでにストラテジーに一致していれば、コマンドは返ります。待機にはセッションのページロードタイムアウト（`timeouts.pageLoad`、未設定時は 300000 ms）が使われます。Classic セッションでは引き続き `POST /session/:sessionId/back` と `POST /session/:sessionId/forward` に送信します。

履歴エントリが存在しない場合は引き続き reject されます。BiDi ではメッセージは `browsingContext.traverseHistory` から来ており、クラシックな WebDriver のエラーテキストではなく `no such history entry` を含みます。期待される準備状態に到達しないトラバーサルは、`History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` または `browsingContext.load` で reject されます。

### 新規セッションのレスポンス {#new-session-response}

Create Session は W3C の本文を返す必要があります。WebdriverIO は `value.sessionId` と `value.capabilities` を読み取ります。

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

JSON Wire Protocol の本文は拒否されます。その本文は `sessionId` と `status` を `value` と同じ階層に置き、capabilities を `value` 自体に置きます。

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

その場合、セッション作成は `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` をスローします。`value.sessionId` が存在していても、`value.capabilities` がない場合は同じエラーが発生します。

設定ファイル内のフラットな capability オブジェクトは引き続き有効です。WebdriverIO はリクエストを送信する前に `{ browserName: 'chrome' }` を `alwaysMatch` でラップします。ベンダープレフィックス付きのキーと W3C capability セット外のキーの混在は、引き続き拒否されます。ベンダー固有の設定は `sauce:options`、`bstack:options`、`appium:options` などのプレフィックス付きキーに入れてください。

### コマンドのレスポンス {#command-responses}

コマンドの結果は `{ "value": … }` です。`value` に `error` がない HTTP 200 は成功です。要素が見つからない場合は、`value.error` が `"no such element"` の HTTP 404 であり、これにより引き続き要素の遅延検索が可能です。本文の数値の `status` は無視されます。`status: 0` や古い `status: 7`（"no such element"）コードも含みます。代わりに W3C のエラーオブジェクトを送ってください。

`session not created`、`timeout`、`script timeout`、`javascript error`、`unknown command` など、正しい形式の W3C エラーのほとんどはリトライされません。v9 では WebdriverIO はこれらのリクエストを最大 [`connectionRetryCount`](/docs/configuration#connectionretrycount) 回まで再送していました。このオプションは、ネットワーク障害、リトライ可能な HTTP ステータスコード、`unknown error` には引き続き適用されます。Grid やクラウドサービスが短時間セッションを拒否する可能性がある場合は、[`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis) を使ってください。

エクスポートされているエラー型 `JSONWPCommandError` は `SessionRequestError` になりました。

### サーバー {#servers}

WebdriverIO が対象とするドライバーは、クライアント接続ですでに W3C を話します。

- ChromeDriver は Chrome 75 以降、デフォルトで W3C です。Chromium ベースの Edge も同様です。現在の ChromeDriver は引き続き `goog:chromeOptions.w3c: false` を受け付け、そのセッションのみをレガシープロトコルに戻します。WebdriverIO はその切り替えをサポートしません。
- geckodriver と Apple の safaridriver は W3C 専用です。`platformName` や `browserVersion` を省略した Safari のレスポンスも W3C です。
- Selenium 4 と Grid 4 は W3C を話します。Grid は 4.9 で JSON Wire Protocol の変換を停止しました。
- Appium 2 は JSON Wire Protocol と Mobile JSON Wire Protocol を削除しました。Appium 3 では残っていたパラメーター形式も削除されました。後述のとおり、v10 には Appium 3 が必要です。`setWindowRect` を省略したモバイルセッションも W3C です。この capability は、デバイスがウィンドウのサイズを変更できないことを意味します。

次のサーバーはまだ JSON Wire Protocol を話すため、サポートされません: Selenium 3、PhantomJS、EdgeHTML（`--jwp`）、直接接続した WinAppDriver。Appium Windows ドライバーは W3C クライアントとして引き続きサポートされます。これはコマンドを WinAppDriver 向けに変換し、Get Element Property も属性エンドポイントへ変換します。WebdriverIO の接続先は WinAppDriver のポートではなく Appium にしてください。

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) を使っても、それらのサーバーは v10 では動作しません。セッションの開始には引き続き上記の W3C 本文が必要であり、コマンドの結果では引き続き数値の `status` が無視されます。そのサーバーがまだ必要な場合は WebdriverIO 9 にとどまってください。

`webdriver.remote.sessionid` は Selenium スタンドアロンセッションの目印ではなくなりました。Selenium Grid 4 は引き続き `se:cdp` から検出されます。

`page load` タイムアウトキーについては [`setTimeout`](#settimeout) で説明しています。要素 ID については[要素の参照](#element-references)で説明しています。デスクトップでは、`[name="..."]` は CSS セレクターです。`name` ロケーターストラテジーはモバイルセッション用に残っています。

## Appium {#appium}

WebdriverIO 10 には **Appium 3** と最新の公式ドライバー（UiAutomator2、XCUITest、Espresso、Windows、Mac2 など）が必要です。Appium 1.x と 2.x はサポートされません。サーバーをアップグレードできない場合は WebdriverIO 9 にとどまってください。

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` は `>=3` のオプショナルな `appium` peer を宣言しており、古いサーバーの起動を拒否します。`create-wdio` は、Appium が存在しないか 3 より古い場合に `appium@^3` をインストールします。

まだ Appium 2 を提供しているクラウドベンダーでは Appium 3 のイメージが必要です。そうでなければ WebdriverIO 9 にとどまる必要があります。

### モバイルコマンドは HTTP にフォールバックしなくなりました {#mobile-commands-no-longer-fall-back-to-http}

v9 では、多くのモバイルヘルパーが `browser.execute('mobile: …')` を試し、unknown-method エラーの場合は削除された Appium の HTTP エンドポイントにフォールバックしていました。v10 ではそのフォールバックはなくなり、同じエラーで Appium 3 へのアップグレードが案内されます。WebdriverIO のモバイルコマンド（`browser.lock()`、`browser.shake()` など）、または `browser.execute('mobile: …')` を直接使うことを推奨します。

### 削除されたプロトコルコマンド {#removed-protocol-commands}

Appium 3 は[多くの非推奨のベースドライバーエンドポイントを削除しました](https://appium.io/docs/en/latest/guides/migrating-2-to-3/)。WebdriverIO は、それらのルートのほとんど（例えば `appiumLock`、`touchPerform`、Mobile JSON Wire Protocol のマップ）に対するクライアントメソッドを公開しなくなりました。代わりに W3C Actions、対応するモバイルコマンド、またはドライバーの `mobile:` execute メソッドを使ってください。

### Appium の `--allow-insecure` のスコープ {#appium---allow-insecure-scope}

Appium 3 では、`--allow-insecure` の機能にドライバーまたは `*` のスコーププレフィックスが必要です。例えば `uiautomator2:adb_shell` や `*:adb_shell` です。

### プレフィックスなしの Appium capabilities は Appium セッションを選択しなくなりました {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`appium:` プレフィックスのない `automationName`、`deviceName`、`appiumVersion` は、ブラウザードライバーをスキップして Appium サービスをアタッチするよう WebdriverIO に指示しなくなりました。プレフィックス付きの capability を使うか、`appium:options` の下にネストしてください。

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` は、`appium:app`、`appium:platformVersion`、`appium:udid` を含め、これらのプレフィックス付きキーを出力するようになりました。

### モバイルでの `getValue` は要素のプロパティを読み取ります {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` は、Appium 3 を含むすべてのセッションで Get Element Property を呼び出します。以前はモバイルセッションでは Get Element Attribute を呼び出していました。

### `stopRecordingScreen` のシグネチャを `startRecordingScreen` に統一 {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` は、以前の 4 つの引数ではなく、単一の `options` 引数のみを受け付けるようになり、`driver.startRecordingScreen` と揃いました。個々の引数をオブジェクトの中に移してください。

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## マルチリモートの命名 {#multi-remote-naming}

`multiremote` または `Multiremote` と綴られていた API は、キャメルケース / パスカルケースの `multiRemote` / `MultiRemote` になりました。古い名前にエイリアスはありません。

| v9 | v10 |
|----|-----|
| `multiremote()`（`webdriverio`） | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| ブラウザー、`$` および `$$` の結果の `isMultiremote` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote`（レポーター） | `runner.isMultiRemote` |
| `Launcher#isMultiremote`、`Launcher#isParallelMultiremote`（`@wdio/cli`） | `isMultiRemote`、`isParallelMultiRemote` |
| `Workers.WorkerMessage`、`WorkerInstance`（`@wdio/local-runner`）および `SpecReporter#getTestLink()` の `isMultiremote` | `isMultiRemote` |
| `browser.multiremoteFetch()`（`@wdio/webdriver-mock-service`） | `browser.multiRemoteFetch()` |

`multiremote` と `Multiremote` を（大文字と小文字を区別して）検索し、一致したものをすべて置き換えてください。Allure レポートでも、マルチリモートのテストには `isMultiremote` ではなく `isMultiRemote` のラベルが付きます。

## Linux での仮想ディスプレイ {#virtual-displays-on-linux}

`@wdio/xvfb` は `@wdio/display-server` に置き換えられました。各ワーカーを `xvfb-run` でラップする代わりに、テストランナーは、どのサービスの `onPrepare` フックよりも前に、実行全体で 1 つのディスプレイサーバーを起動します。ヘッドレスモードの Weston を優先し、Xvfb にフォールバックします。詳細は[ヘッドレスとディスプレイサーバー](/docs/headless-and-display-servers)を参照してください。

オプション名が変更されました。古い名前は v10 でも動作しますが、非推奨の警告がログに出され、v11 で削除されます。両方の名前を設定した場合は、新しい名前が優先されます。

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` と `xvfbRetryDelay` は効果がなく、これらも v11 で削除されます。起動はリトライされなくなりました。Weston の起動に失敗するとテストランナーは Xvfb を試し、どちらも起動しない場合はディスプレイなしで実行を続けます。

名前が変更された 4 つのオプションのいずれかを、その置き換え先なしで設定し、かつ `displayServer` を設定していない設定は、v9 と同様に Xvfb を使い続けます。ディスプレイサーバーを無効にしていない限り、`Preferring Xvfb, as v9 did, because the config sets v9 display keys` もログに出されます。オプション名を変更したら、Xvfb を維持するには `displayServer: 'xvfb'` を追加し、Weston を優先するなら省略してください。auto モードでは、カスタムのインストールコマンドはまず Weston 向けに実行され、Weston がまだ利用できないか起動に失敗し、かつ Xvfb がまだ存在しない場合にのみ、Xvfb 向けに再度実行されます。そのため、もう一方のサーバーの試行をスキップするには、`displayServer` をそのコマンドがインストールするサーバーに設定してください。

自動インストールは、v9 が `dnf` のないホストで使っていた `yum` をサポートしなくなりました。v10 が検出するのは `apt-get`、`dnf`、`zypper`、`pacman`、`apk`、`xbps-install` のみなので、`yum` しかないホストでは Xvfb を自分でインストールしてください。

v9 では `xvfbAutoInstallCommand` の配列はシェルを通じて実行されていたため、`&&` や `VAR=value` のような要素が動作していました。現在は、どちらのオプション名でも配列はシェルなしで実行されるため、シェル構文には文字列を使ってください。

その他の気付く可能性のある変更:

- すべてのワーカーが 1 つのディスプレイを共有します。v9 では各ワーカーが専用のディスプレイを持っていました。Chrome と Edge のページはフォーカスを失う可能性があります。[ウィンドウフォーカス](/docs/headless-and-display-servers#window-focus)を参照してください。
- Xvfb のディスプレイ番号は固定されていません。`:99` を前提とせず、`DISPLAY` から読み取ってください。
- `WAYLAND_DISPLAY` のみが設定されているホストは、ディスプレイがあるとみなされるようになりました。v9 ではそこでは `DISPLAY` が未設定だったため、ワーカーを Xvfb 上で実行していました。v10 は何も起動せず、ブラウザーウィンドウをコンポジター上で開き、実行中は `XDG_SESSION_TYPE`、`GDK_BACKEND`、`ELECTRON_OZONE_PLATFORM_HINT` を `wayland` に設定します。以前のように Xvfb 上で実行するには、`WAYLAND_DISPLAY` を unset して `displayServer: 'xvfb'` を設定してください。
- デフォルトの画面は 1920x1080 です。v9 は `xvfb-run` のデフォルトを使っていました。これは Debian と Ubuntu では 1280x1024、Fedora、RHEL、Arch では 640x480 です。ベースラインで使っているサイズを維持するには、`displayServerWidth` と `displayServerHeight` をそのサイズに設定してください。
- ブラウザーは、ディスプレイサーバーが設定する `XDG_SESSION_TYPE` から Wayland か X11 かを選択します。Weston 上では、140 より前の Chrome と Edge（135 より前の Chrome for Testing）が `XDG_SESSION_TYPE` を無視するため、WebdriverIO は起動する Chrome と Edge に `--ozone-platform=wayland` も追加します。Weston は `DISPLAY` を提供しないため、テストやツールが X11 を必要とする場合は `displayServer: 'xvfb'` を設定してください。
- `@wdio/xvfb` の `XvfbManager` や `xvfb` インスタンスを直接使っていた場合は、代わりに `@wdio/display-server` の `DisplayServerManager` を使ってください。`xvfb.init()` を実行してコマンドを `xvfb-run` でラップしていた場所や、`ProcessFactory` を通じてプロセスを起動していた場所では、ディスプレイを起動し、その環境変数を必要とするプロセスに渡してください。この例では、v9 が Debian と Ubuntu で使っていたのと同じく 1280x1024 の Xvfb を使います。`WAYLAND_DISPLAY` のみが設定されているホストでは、先にそれを unset してください。そうしないと `startDaemon()` は何も起動しません。

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // ディスプレイがすでに存在する場合も startDaemon() は null を返す
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## エミュレーション {#emulation}

`browser.emulate()` は、現在のトップレベルのブラウジングコンテキストに対して WebDriver BiDi の emulation モジュールを操作します。v9 は、`navigator.geolocation.getCurrentPosition`、`navigator.userAgent`、`window.matchMedia`、`navigator.onLine` にパッチを当てるプリロードスクリプトを注入していました。それらのスクリプトはなくなりました。`browser.emulate('clock', …)` は引き続き、現在のページとその後に開かれるページにフェイクタイマーをインストールします。

BiDi のスコープではリロードが不要になりました。

```diff
  await browser.emulate('onLine', false)
- // `navigator.onLine` だけが変わり、通信は引き続き流れていた
+ // fetch、WebSocket、WebTransport を含め、ブラウジングコンテキストがオフラインになる
```

- `onLine: false` は `{ type: 'offline' }` で `emulation.setNetworkConditions` を呼び出します。`true` およびスコープの復元でこれが解除されます。スループットとレイテンシは引き続き `browser.throttleNetwork()` で設定します。
- `colorScheme` は `prefers-color-scheme` メディア機能を設定するため、CSS の `@media (prefers-color-scheme)` は `matchMedia` に従います。
- `userAgent` はブラウザーのユーザーエージェントのオーバーライドであり、パッチされた `navigator.userAgent` プロパティではありません。
- `geolocation` はブラウザーの位置情報スタックを使います。ページによっては引き続き `browser.setPermissions({ name: 'geolocation' }, 'granted')` が必要です。`{ error: 'positionUnavailable' }` は、座標の代わりにそのエラーを報告します。
- `colorScheme` と `media` は 1 つのメディア機能マップを共有します。後の呼び出しがマップ全体を置き換え、どちらかのスコープを復元するとマップがクリアされます。
- `device` は、デバイス記述子からユーザーエージェント、ビューポート、タッチ、モバイルのテキストレイアウト、viewport meta を設定します。Chrome と Edge には viewport meta は適用されません。[Device](/docs/emulation#device) を参照してください。`screen` や `orientation` は変更しません。

新しいスコープは `media`、`locale`、`timezone`、`touch`、`orientation`、`screen`、`viewportMeta`、`textLayout`、`scripting`、`scrollbar`、`forcedColors` です。コマンドを実装していないブラウザーは、独自のエラー（`unknown command` または `unsupported operation`）で呼び出しを拒否します。WebdriverIO はプリロードスクリプトや CDP にフォールバックしません。`device` が途中で拒否された場合は、以前のユーザーエージェント、ビューポート、タッチ、テキストレイアウト、viewport meta が元に戻されます。

`wdio session emulate` は同じスコープを受け付けます。即座に適用されるオーバーライドに対してリロードを促すことはなくなりました。`emulate network` のプリセットと `emulate cpu` は変わらず、引き続き Chromium 専用です。[エミュレーション](/docs/emulation)を参照してください。

## 次のステップ {#next-steps}

- [移行スキル](#migrate-with-a-coding-agent)をプロジェクトにコピーし、エージェントに適用を依頼してください。
- 新しい v10 のテストを書くには、[コーディングエージェント向け WebdriverIO](/docs/ai-agents) を参照してください。
- スイートを Linux で実行する場合は、[ヘッドレスとディスプレイサーバー](/docs/headless-and-display-servers)を参照してください。