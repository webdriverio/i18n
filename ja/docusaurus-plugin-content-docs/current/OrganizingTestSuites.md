---
id: organizingsuites
title: テストスイートの整理
description: "設定ファイルの共有、スペックのスイートへのグループ化、スペックの順次実行、テストの選択実行や除外によって、拡大するテストスイートを整理します。"
---

プロジェクトが成長するにつれて、必然的に統合テストがどんどん追加されていきます。これによりビルド時間が長くなり、生産性が低下します。

これを防ぐために、テストを並列で実行するべきです。WebdriverIOはすでに、各スペック（Cucumberでは _feature file_）を単一セッション内で並列にテストしています。一般的に、1つのスペックファイルでは1つの機能のみをテストするようにしてください。1つのファイルにテストが多すぎたり少なすぎたりしないようにしましょう。（ただし、ここに絶対的なルールはありません。）

テストに複数のスペックファイルができたら、テストを同時実行し始めるべきです。そのためには、設定ファイルの `maxInstances` プロパティを調整します。WebdriverIOでは最大の並行性でテストを実行できます。つまり、ファイルやテストがいくつあっても、すべてを並列で実行できるということです。（ただし、コンピュータのCPUや同時実行の制限など、一定の制約は受けます。）

> 3つの異なるケイパビリティ（Chrome、Firefox、Safari）があり、`maxInstances` を `1` に設定したとします。WDIOテストランナーは3つのプロセスを起動します。したがって、10個のスペックファイルがあり、`maxInstances` を `10` に設定した場合、_すべての_ スペックファイルが同時にテストされ、30個のプロセスが起動されます。

`maxInstances` プロパティをグローバルに定義して、すべてのブラウザに対して属性を設定できます。

独自のWebDriverグリッドを運用している場合、（例えば）あるブラウザに対して別のブラウザよりも多くの容量があるかもしれません。その場合、ケイパビリティオブジェクト内で `maxInstances` を _制限_ できます：

```js
// wdio.conf.js
export const config = {
    // ...
    // すべてのブラウザに対してmaxInstanceを設定
    maxInstances: 10,
    // ...
    capabilities: [{
        browserName: 'firefox'
    }, {
        // maxInstancesはケイパビリティごとに上書きできます。そのため、社内のWebDriver
        // グリッドで利用可能なfirefoxインスタンスが5つしかない場合、同時に
        // 5つを超えるインスタンスが起動しないようにすることができます。
        browserName: 'chrome'
    }],
    // ...
}
```

1つのスペックファイル *内* のテストも、それぞれ独自のブラウザウィンドウで同時に実行するには、[Parallel Tests in a Spec File](./ParallelTests.md)を参照してください。

## メイン設定ファイルからの継承 {#inherit-from-main-config-file}

テストスイートを複数の環境（例：開発環境と統合環境）で実行する場合、複数の設定ファイルを使用すると管理しやすくなります。

[ページオブジェクトの概念](pageobjects)と同様に、まず必要なのはメイン設定ファイルです。これには、環境間で共有するすべての設定が含まれます。

次に、各環境用に別の設定ファイルを作成し、メイン設定を環境固有の設定で補完します：

```js
// wdio.dev.config.js
import { deepmerge } from 'deepmerge-ts'
import wdioConf from './wdio.conf.js'

// メイン設定ファイルをデフォルトとして使用し、環境固有の情報を上書きする
export const config = deepmerge(wdioConf.config, {
    capabilities: [
        // ここでさらにケイパビリティを定義
        // ...
    ],

    // ローカルではなくsauceでテストを実行
    user: process.env.SAUCE_USERNAME,
    key: process.env.SAUCE_ACCESS_KEY,
    services: ['sauce']
}, { clone: false })

// 追加のレポーターを加える
config.reporters.push('allure')
```

## テストスペックをスイートにグループ化する {#grouping-test-specs-in-suites}

テストスペックをスイートにグループ化し、すべてではなく特定のスイートのみを実行できます。

まず、WDIO設定でスイートを定義します：

```js
// wdio.conf.js
export const config = {
    // すべてのテストを定義
    specs: ['./test/specs/**/*.spec.js'],
    // ...
    // 特定のスイートを定義
    suites: {
        login: [
            './test/specs/login.success.spec.js',
            './test/specs/login.failure.spec.js'
        ],
        otherFeature: [
            // ...
        ]
    },
    // ...
}
```

これで、単一のスイートのみを実行したい場合は、スイート名をCLI引数として渡すことができます：

```sh
wdio wdio.conf.js --suite login
```

または、複数のスイートを一度に実行します：

```sh
wdio wdio.conf.js --suite login --suite otherFeature
```

## テストスペックをグループ化して順次実行する {#grouping-test-specs-to-run-sequentially}

前述のとおり、テストを同時実行することには利点があります。しかし、テストをグループ化して単一のインスタンスで順次実行する方が有益な場合もあります。主な例としては、コードのトランスパイルやクラウドインスタンスのプロビジョニングなど、セットアップのコストが大きい場合が挙げられますが、この機能の恩恵を受ける高度な使用モデルもあります。

テストをグループ化して単一のインスタンスで実行するには、specs定義内で配列として定義します。

```json
    "specs": [
        [
            "./test/specs/test_login.js",
            "./test/specs/test_product_order.js",
            "./test/specs/test_checkout.js"
        ],
        "./test/specs/test_b*.js",
    ],
```
上記の例では、'test_login.js'、'test_product_order.js'、'test_checkout.js' のテストは単一のインスタンスで順次実行され、"test_b*" の各テストは個別のインスタンスで同時に実行されます。

スイートで定義されたスペックをグループ化することも可能なので、次のようにスイートを定義することもできます：
```json
    "suites": {
        end2end: [
            [
                "./test/specs/test_login.js",
                "./test/specs/test_product_order.js",
                "./test/specs/test_checkout.js"
            ]
        ],
        allb: ["./test/specs/test_b*.js"]
},
```
この場合、"end2end" スイートのすべてのテストが単一のインスタンスで実行されます。

パターンを使用してテストを順次実行する場合、スペックファイルはアルファベット順に実行されます

```json
  "suites": {
    end2end: ["./test/specs/test_*.js"]
  },
```

これにより、上記のパターンに一致するファイルが次の順序で実行されます：

```
  [
      "./test/specs/test_checkout.js",
      "./test/specs/test_login.js",
      "./test/specs/test_product_order.js"
  ]
```

## 選択したテストを実行する {#run-selected-tests}

場合によっては、スイートのうち単一のテスト（またはテストのサブセット）のみを実行したいことがあります。

`--spec` パラメータを使用すると、実行する _スイート_（Mocha、Jasmine）または _フィーチャー_（Cucumber）を指定できます。パスは現在の作業ディレクトリからの相対パスとして解決されます。

例えば、ログインテストのみを実行するには：

```sh
wdio wdio.conf.js --spec ./test/specs/e2e/login.js
```

または、複数のスペックを一度に実行します：

```sh
wdio wdio.conf.js --spec ./test/specs/signup.js --spec ./test/specs/forgot-password.js
```

`--spec` の値が特定のスペックファイルを指していない場合、代わりに設定で定義されたスペックファイル名をフィルタリングするために使用されます。

スペックファイル名に "dialog" という単語を含むすべてのスペックを実行するには、次のようにします：

```sh
wdio wdio.conf.js --spec dialog
```

各テストファイルは単一のテストランナープロセスで実行されることに注意してください。ファイルを事前にスキャンしないため（`wdio` へのファイル名のパイプについては次のセクションを参照）、（例えば）スペックファイルの先頭で `describe.only` を使用してMochaにそのスイートのみを実行するよう指示することは _できません_。

この機能を使えば、同じ目的を達成できます。

`--spec` オプションが指定されると、設定の `specs` やケイパビリティの `wdio:specs` で定義されたパターンはすべて上書きされます。

## 選択したテストを除外する {#exclude-selected-tests}

必要に応じて、特定のスペックファイルを実行から除外したい場合は、`--exclude` パラメータ（Mocha、Jasmine）またはフィーチャー（Cucumber）を使用できます。

例えば、ログインテストをテスト実行から除外するには：

```sh
wdio wdio.conf.js --exclude ./test/specs/e2e/login.js
```

または、複数のスペックファイルを除外します：

 ```sh
wdio wdio.conf.js --exclude ./test/specs/signup.js --exclude ./test/specs/forgot-password.js
```

または、スイートを使用してフィルタリングする際にスペックファイルを除外します：

```sh
wdio wdio.conf.js --suite login --exclude ./test/specs/e2e/login.js
```

各 `--exclude` の値はそれぞれ独立したパスまたはキーワードであるため、組み合わせて使用できます。`/`、`\`、`*` を含む値はパスとして扱われます。パスはまず作業フォルダから解決され、次に設定ファイルのフォルダから解決されます。どのファイルにも一致しないパスはエラーになります。ただし、キーワードも同時に渡した場合は警告になります。

`dialog` や `login.js` など、それ以外の値はキーワードとして扱われ、設定で定義されたスペックファイル名をフィルタリングします。

スペックファイル名に "dialog" という単語を含むすべてのスペックを除外するには、次のようにします：

```sh
wdio wdio.conf.js --exclude dialog
```

### スイート全体を除外する {#exclude-an-entire-suite}

名前を指定してスイート全体を除外することもできます。除外する値が設定で定義されたスイート名と一致し、ファイルパスのように見えない場合、そのスイート全体がスキップされます：

```sh
wdio wdio.conf.js --suite login --suite checkout --exclude login
```

これにより、`login` スイートは完全にスキップされ、`checkout` スイートのみが実行されます。

除外の組み合わせ（スイートとスペックパターン）も期待どおりに動作します：

```sh
wdio wdio.conf.js --suite login --exclude dialog --exclude signup
```

この例では、`signup` が定義済みのスイート名であれば、そのスイートが除外されます。パターン `dialog` は、ファイル名に "dialog" を含むスペックファイルをすべて除外します。

:::note
`--suite X` と `--exclude X` の両方を指定した場合、除外が優先され、スイート `X` は実行されません。
:::

`--exclude` オプションが指定されると、設定の `exclude` のパターンが置き換えられます。ケイパビリティの `wdio:exclude` は引き続き適用されます。

## スイートとテストスペックを実行する {#run-suites-and-test-specs}

スイート全体と個別のスペックを一緒に実行します。

```sh
wdio wdio.conf.js --suite login --spec ./test/specs/signup.js
```

## 複数の特定のテストスペックを実行する {#run-multiple-specific-test-specs}

継続的インテグレーションなどの状況において、実行するスペックのセットを複数指定する必要がある場合があります。WebdriverIOの `wdio` コマンドラインユーティリティは、（`find`、`grep` などから）パイプで渡されたファイル名を受け付けます。

パイプで渡されたファイル名は、設定の `spec` リストで指定されたglobやファイル名のリストを上書きします。

```sh
grep -r -l --include "*.js" "myText" | wdio wdio.conf.js
```

_**注意：** これは単一のスペックを実行するための `--spec` フラグを_上書きしません_。_

## MochaOptsで特定のテストを実行する {#running-specific-tests-with-mochaopts}

Mocha固有の引数 `--mochaOpts.grep` をwdio CLIに渡すことで、実行したい特定の `suite|describe` や `it|test` をフィルタリングすることもできます。

```sh
wdio wdio.conf.js --mochaOpts.grep myText
wdio wdio.conf.js --mochaOpts.grep "Text with spaces"
```

_**注意：** MochaはWDIOテストランナーがインスタンスを作成した後にテストをフィルタリングするため、複数のインスタンスが起動されても実際には実行されない場合があります。_

## MochaOptsで特定のテストを除外する {#exclude-specific-tests-with-mochaopts}

Mocha固有の引数 `--mochaOpts.invert` をwdio CLIに渡すことで、除外したい特定の `suite|describe` や `it|test` をフィルタリングすることもできます。`--mochaOpts.invert` は `--mochaOpts.grep` の逆の動作をします

```sh
wdio wdio.conf.js --mochaOpts.grep "string|regex" --mochaOpts.invert
wdio wdio.conf.js --spec ./test/specs/e2e/login.js --mochaOpts.grep "string|regex" --mochaOpts.invert
```

_**注意：** MochaはWDIOテストランナーがインスタンスを作成した後にテストをフィルタリングするため、複数のインスタンスが起動されても実際には実行されない場合があります。_

## 失敗後にテストを停止する {#stop-testing-after-failure}

`bail` オプションを使用すると、いずれかのテストが失敗した後にテストを停止するようWebdriverIOに指示できます。

これは、ビルドが失敗することがすでに分かっているものの、テスト全体の実行による長い待ち時間を避けたい場合に、大規模なテストスイートで役立ちます。

`bail` オプションには数値を指定します。これは、WebDriverがテスト実行全体を停止するまでに許容されるテスト失敗の数を指定します。デフォルトは `0` で、見つかったすべてのテストスペックを常に実行することを意味します。

bail設定の詳細については、[オプションページ](configuration)を参照してください。
## 実行オプションの優先順位 {#run-options-hierarchy}

実行するスペックを宣言する際には、どのパターンが優先されるかを定める一定の優先順位があります。現在、優先度の高いものから低いものへ、次のように動作します：

> CLI `--spec` 引数 > ケイパビリティ `wdio:specs` > 設定 `specs`
> CLI `--exclude` 引数 > 設定 `exclude`。ケイパビリティの `wdio:exclude` は常に追加されます。

設定パラメータのみが指定されている場合、それがすべてのケイパビリティに使用されます。ただし、ケイパビリティレベルでパターンを定義した場合は、設定のパターンの代わりにそれが使用されます。最後に、コマンドラインで定義されたスペックパターンは、指定された他のすべてのパターンを上書きします。

### ケイパビリティで定義されたスペックパターンの使用 {#using-capability-defined-spec-patterns}

ケイパビリティレベルでスペックパターンを定義すると、設定レベルで定義されたパターンが上書きされます。これは、デバイスのケイパビリティの違いに基づいてテストを分ける必要がある場合に便利です。このような場合、設定レベルでは汎用的なスペックパターンを使用し、ケイパビリティレベルではより具体的なパターンを使用すると効果的です。

例えば、Androidテスト用とiOSテスト用の2つのディレクトリがあるとします。

設定ファイルでは、特定のデバイスに依存しないテスト用に、次のようにパターンを定義できます：

```js
{
    specs: ['tests/general/**/*.js']
}
```

一方で、AndroidデバイスとiOSデバイスには異なるケイパビリティを持たせ、パターンを次のようにできます：

```json
{
  "platformName": "Android",
  "wdio:specs": [
    "tests/android/**/*.js"
  ]
}
```

```json
{
  "platformName": "iOS",
  "wdio:specs": [
    "tests/ios/**/*.js"
  ]
}
```

設定ファイルでこれら両方のケイパビリティが必要な場合、Androidデバイスは "android" 名前空間のテストのみを実行し、iOSは "ios" 名前空間のテストのみを実行します！

```js
//wdio.conf.js
export const config = {
    "specs": [
        "tests/general/**/*.js"
    ],
    "capabilities": [
        {
            platformName: "Android",
            "wdio:specs": ["tests/android/**/*.js"],
            //...
        },
        {
            platformName: "iOS",
            "wdio:specs": ["tests/ios/**/*.js"],
            //...
        },
        {
            platformName: "Chrome",
            //設定レベルのspecsが使用されます
        }
    ]
}
```