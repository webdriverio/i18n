---
id: typescript
title: TypeScriptのセットアップ
description: "tsxを使用してTypeScriptでWebdriverIOのテストを記述し、tsconfig.jsonを設定して、フレームワーク、サービス、カスタムコマンドの型定義を追加します。"
---

[TypeScript](http://www.typescriptlang.org)を使用してテストを記述することで、自動補完と型安全性を得ることができます。

次のコマンドで[`tsx`](https://github.com/privatenumber/tsx)を`devDependencies`にインストールする必要があります：

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIOはこれらの依存関係がインストールされているかを自動的に検出し、設定ファイルとテストをコンパイルします。WDIOの設定ファイルと同じディレクトリに`tsconfig.json`があることを確認してください。

#### カスタムTSConfig {#custom-tsconfig}

`tsconfig.json`に別のパスを設定する必要がある場合は、TSCONFIG_PATH環境変数に目的のパスを設定するか、wdio設定の[tsConfigPath設定](/docs/configurationfile)を使用してください。

あるいは、`tsx`の[環境変数](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path)を使用することもできます。

#### カスタムエクスポート条件 {#custom-export-conditions}

パッケージが`package.json`の`exports`または`imports`でカスタム条件を使用している場合（たとえば、ビルド済みのJavaScriptではなくTypeScriptのソースを読み込むために`development`条件を使用するモノレポなど）、WebdriverIOの起動時にNode.jsでその条件を有効にする必要があります。`tsconfig.json`で`compilerOptions.customConditions`を設定するだけでは不十分です。これはTypeScriptの型解決を設定するだけであり、実行時に[`tsx`はこれを読み取りません](https://github.com/privatenumber/tsx/issues/574)。

代わりに、`NODE_OPTIONS`を通じて条件を渡してください：

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Windowsでは、コマンドを実行する前にPowerShellで`$env:NODE_OPTIONS = "--conditions=development"`として変数を設定するか、[`cross-env`](https://www.npmjs.com/package/cross-env)のようなツールを使用してください。複数の条件を有効にするには、`--conditions=development --conditions=custom`のようにフラグを繰り返します。すでに`NODE_OPTIONS`を設定している場合は、既存の値を置き換えるのではなく、フラグを追加してください。

環境変数を設定すると、その条件は`wdio.conf.ts`ファイル、それがインポートするすべてのもの、およびすべてのワーカープロセスに適用されます。テストファイルのみがその条件を必要とし、Mocha、JasmineまたはCucumberを使用している場合は、代わりに設定ファイルの`runnerEnv`を通じて設定できます：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

`runnerEnv`はワーカープロセスにのみ影響することに注意してください。WebdriverIOは`runnerEnv`を読み取る前に設定ファイルを読み込む必要があるため、設定ファイルやそのインポートには効果がありません。また、[Vitestフレームワーク](vitest-framework)でも機能しません。Vitestは独自のワーカーを起動し、それらが実行された後にのみ`runnerEnv`を受け取るため、Node.jsがフラグを適用するには遅すぎます。いずれの場合も、上記のように`wdio`の起動時に`NODE_OPTIONS`を設定してください。

条件がパッケージのエクスポートをどのように選択するかについては、Node.jsドキュメントの[ユーザー条件の解決](https://nodejs.org/api/packages.html#resolving-user-conditions)を参照してください。

#### 型チェック {#type-checking}

`tsx`は型チェックをサポートしていないことに注意してください。型をチェックしたい場合は、`tsc`を使用して別のステップで行う必要があります。

## フレームワークのセットアップ {#framework-setup}

`tsconfig.json`には以下が必要です：

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

`webdriverio`や`@wdio/sync`を明示的にインポートすることは避けてください。
`WebdriverIO`と`WebDriver`の型は、`tsconfig.json`の`types`に追加すると、どこからでもアクセスできるようになります。追加のWebdriverIOサービス、プラグイン、または`devtools`自動化パッケージを使用する場合は、多くのものが追加の型定義を提供しているため、それらも`types`リストに追加してください。

## フレームワークの型 {#framework-types}

使用するフレームワークに応じて、そのフレームワークの型を`tsconfig.json`のtypesプロパティに追加し、その型定義をインストールする必要があります。これは、組み込みのアサーションライブラリ[`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio)の型サポートを利用したい場合に特に重要です。

たとえば、Mochaフレームワークを使用する場合は、`@types/mocha`をインストールし、次のように追加してすべての型をグローバルに利用できるようにする必要があります：

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine`は`@types/jasmine`を読み込み、`jasmine`、`spyOn`、`expectAsync`を提供します。`@wdio/jasmine-framework`を使用すると、グローバルな`expect`はJasmineの同期マッチャーに対しては`void`を返し、WebdriverIOのマッチャーとJasmineの非同期マッチャーに対しては`Promise`を返します。`expectAsync`にもWebdriverIOのマッチャーがあります。`expect-webdriverio`の`expect`エクスポートはJestのマッチャーを保持します。

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## サービス {#services}

ブラウザスコープにコマンドを追加するサービスを使用する場合は、それらも`tsconfig.json`に含める必要があります。たとえば、`@wdio/lighthouse-service`を使用する場合は、次のように`types`にも追加してください：

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

サービスとレポーターをTypeScript設定に追加すると、WebdriverIO設定ファイルの型安全性も強化されます。

## 型定義 {#type-definitions}

WebdriverIOコマンドを実行する際、通常はすべてのプロパティに型が付いているため、追加の型をインポートする必要はありません。しかし、変数を事前に定義したい場合もあります。これらが型安全であることを保証するために、[`@wdio/types`](https://www.npmjs.com/package/@wdio/types)パッケージで定義されているすべての型を使用できます。たとえば、`webdriverio`のリモートオプションを定義したい場合は、次のようにします：

```ts
import type { Options } from '@wdio/types'

// 型を直接インポートしたい場合の例です
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // エラー: 型 'string' を型 'number' に割り当てることはできません。ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// その他の場合は、`WebdriverIO` 名前空間を使用できます
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // その他の設定オプション
}
```

## ヒントとコツ {#tips-and-hints}

### コンパイルとLint {#compile--lint}

完全に安全を期すために、ベストプラクティスに従うことを検討してください：TypeScriptコンパイラでコードをコンパイルし（`tsc`または`npx tsc`を実行）、[pre-commitフック](https://github.com/typicode/husky)で[eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin)を実行するようにします。