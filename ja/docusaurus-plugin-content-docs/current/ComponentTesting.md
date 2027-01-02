---
id: component-testing
title: コンポーネントテスト
description: "Viteを基盤とするWebdriverIOブラウザランナーを使用して、実際のブラウザでユニットテストとコンポーネントテストを実行します。セットアップ、テストハーネス、デバッグについて説明します。"
---

WebdriverIOの[ブラウザランナー](/docs/runner#browser-runner)を使用すると、実際のデスクトップまたはモバイルブラウザ内でテストを実行しながら、WebdriverIOとWebDriverプロトコルを使ってページ上にレンダリングされた内容を自動化し、操作することができます。このアプローチには、[JSDOM](https://www.npmjs.com/package/jsdom)に対するテストしかできない他のテストフレームワークと比べて[多くの利点](/docs/runner#browser-runner)があります。

## ブラウザサポート {#browser-support}

ブラウザランナーはテストバンドルをブラウザ内で実行します。このバンドルは、Chrome 90、Edge 90、Firefox 90、Safari 14.1、およびそれ以降のバージョンのブラウザで動作します。

エンドツーエンドテストはNode.jsで実行されます。一方、[`browser.execute`](/docs/api/browser/execute)に渡されたコードは自動化されたブラウザ内で実行されるため、上記のバージョンよりも古いブラウザで実行される可能性があります。そのコードはES2021の範囲内に収めてください。

## どのように動作するのか？ {#how-does-it-work}

ブラウザランナーは[Vite](https://vitejs.dev/)を使用してテストページをレンダリングし、テストフレームワークを初期化してブラウザ内でテストを実行します。現在はMochaのみをサポートしていますが、JasmineとCucumberも[ロードマップに含まれています](https://github.com/orgs/webdriverio/projects/1)。これにより、Viteを使用していないプロジェクトであっても、あらゆる種類のコンポーネントをテストできます。

ViteサーバーはWebdriverIOテストランナーによって起動され、通常のe2eテストと同様にすべてのレポーターとサービスを使用できるように設定されます。さらに、[`browser`](/docs/api/browser)インスタンスを初期化し、[WebdriverIO API](/docs/api)のサブセットにアクセスしてページ上の任意の要素を操作できるようにします。e2eテストと同様に、[`injectGlobals`](/docs/api/globals)の設定に応じて、グローバルスコープにアタッチされた`browser`変数を通じて、または`@wdio/globals`からインポートすることで、このインスタンスにアクセスできます。

WebdriverIOは以下のフレームワークを標準でサポートしています：

- [__Nuxt__](https://nuxt.com/)：WebdriverIOのテストランナーはNuxtアプリケーションを検出し、プロジェクトのコンポーザブルを自動的にセットアップし、Nuxtバックエンドのモック化を支援します。詳しくは[Nuxtのドキュメント](/docs/component-testing/vue#testing-vue-components-in-nuxt)をご覧ください
- [__TailwindCSS__](https://tailwindcss.com/)：WebdriverIOのテストランナーはTailwindCSSを使用しているかどうかを検出し、テストページに環境を適切に読み込みます

## セットアップ {#setup}

ブラウザでのユニットテストまたはコンポーネントテスト用にWebdriverIOをセットアップするには、以下のコマンドで新しいWebdriverIOプロジェクトを開始します：

```bash
npm init wdio@latest ./
# or
yarn create wdio ./
```

Yarn 2以降を使用する場合は、まずプロジェクトの`.yarnrc.yml`ファイルに`nodeLinker: node-modules`を追加してください。Plug'n'Playはサポートされていません。

設定ウィザードが起動したら、ユニットテストとコンポーネントテストを実行するために`browser`を選択し、必要に応じてプリセットのいずれかを選択してください。基本的なユニットテストのみを実行したい場合は _"Other"_ を選択します。プロジェクトですでにViteを使用している場合は、カスタムのVite設定を構成することもできます。詳細については、すべての[ランナーオプション](/docs/runner#runner-options)をご確認ください。

:::info

__注意：__ WebdriverIOは、デフォルトでCI環境（例えば`CI`環境変数が`'1'`または`'true'`に設定されている場合）ではブラウザテストをヘッドレスで実行します。この動作は、ランナーの[`headless`](/docs/runner#headless)オプションを使用して手動で設定できます。

:::

このプロセスが完了すると、`runner`プロパティを含むさまざまなWebdriverIO設定が記述された`wdio.conf.js`が作成されているはずです。例：

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

異なる[capabilities](/docs/configuration#capabilities)を定義することで、異なるブラウザでテストを実行でき、必要に応じて並列実行も可能です。

まだすべての仕組みがよくわからない場合は、WebdriverIOでコンポーネントテストを始める方法についての以下のチュートリアルをご覧ください：

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## テストハーネス {#test-harness}

テストで何を実行し、コンポーネントをどのようにレンダリングするかは完全にあなた次第です。ただし、React、Preact、Svelte、Vueなどのさまざまなコンポーネントフレームワーク向けのプラグインを提供している[Testing Library](https://testing-library.com/)をユーティリティフレームワークとして使用することをお勧めします。Testing Libraryはコンポーネントをテストページにレンダリングするのに非常に便利で、各テストの後にこれらのコンポーネントを自動的にクリーンアップします。

Testing LibraryのプリミティブとWebdriverIOのコマンドは自由に組み合わせることができます。例：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__注意：__ Testing Libraryのrenderメソッドを使用すると、テスト間で作成されたコンポーネントを削除するのに役立ちます。Testing Libraryを使用しない場合は、テストコンポーネントをテスト間でクリーンアップされるコンテナにアタッチするようにしてください。

## セットアップスクリプト {#setup-scripts}

Node.jsまたはブラウザで任意のスクリプトを実行することで、テストをセットアップできます。例えば、スタイルの注入、ブラウザAPIのモック化、サードパーティサービスへの接続などです。WebdriverIOの[フック](/docs/configuration#hooks)を使用するとNode.jsでコードを実行でき、[`mochaOpts.require`](/docs/frameworks#require)を使用するとテストが読み込まれる前にブラウザにスクリプトをインポートできます。例：

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // ブラウザで実行するセットアップスクリプトを指定
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // Node.jsでテスト環境をセットアップ
    }
    // ...
}
```

例えば、以下のセットアップスクリプトを使用して、テスト内のすべての[`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch)呼び出しをモック化したい場合：

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// すべてのテストが読み込まれる前にコードを実行
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // テストファイルが読み込まれた後にコードを実行
}

export const mochaGlobalTeardown = () => {
    // specファイルが実行された後にコードを実行
}

```

これで、テスト内ですべてのブラウザリクエストに対してカスタムのレスポンス値を提供できます。グローバルフィクスチャの詳細については、[Mochaのドキュメント](https://mochajs.org/#global-fixtures)をご覧ください。

## テストファイルとアプリケーションファイルの監視 {#watch-test-and-application-files}

ブラウザテストをデバッグする方法は複数あります。最も簡単なのは、`--watch`フラグを付けてWebdriverIOテストランナーを起動することです。例：

```sh
$ npx wdio run ./wdio.conf.js --watch
```

これにより、最初にすべてのテストが実行され、すべてのテストが完了すると停止します。その後、個々のファイルに変更を加えると、それらが個別に再実行されます。アプリケーションファイルを指す[`filesToWatch`](/docs/configuration#filestowatch)を設定すると、アプリに変更が加えられたときにすべてのテストが再実行されます。

## デバッグ {#debugging}

IDEでブレークポイントを設定し、それをリモートブラウザに認識させることは（まだ）できませんが、[`debug`](/docs/api/browser/debug)コマンドを使用して任意の時点でテストを停止できます。これにより、DevToolsを開いて[Sourcesタブ](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools)でブレークポイントを設定し、テストをデバッグできます。

`debug`コマンドが呼び出されると、ターミナルにNode.jsのREPLインターフェースも表示され、次のように表示されます：

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

`Ctrl`または`Command` + `c`を押すか、`.exit`と入力するとテストが続行されます。

## Selenium Gridを使用した実行 {#run-using-a-selenium-grid}

[Selenium Grid](https://www.selenium.dev/documentation/grid/)をセットアップしており、そのグリッドを通じてブラウザを実行する場合は、ブラウザがテストファイルを提供している正しいホストにアクセスできるように、ブラウザランナーの`host`オプションを設定する必要があります。例：

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // WebdriverIOプロセスを実行しているマシンのネットワークIP
        host: 'http://172.168.0.2'
    }]
}
```

これにより、ブラウザはWebdriverIOテストを実行しているインスタンス上でホストされている正しいサーバーインスタンスを確実に開くことができます。

## 例 {#examples}

人気のあるコンポーネントフレームワークを使用したコンポーネントテストのさまざまな例は、[サンプルリポジトリ](https://github.com/webdriverio/component-testing-examples)で確認できます。