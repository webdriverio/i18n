---
id: modules
title: モジュール
description: WebdriverIOがNPMなどのレジストリに公開している、独自の自動化フレームワークを構築するためのモジュールとそのAPIについて説明します。
---

WebdriverIOは、独自の自動化フレームワークを構築するために使用できるさまざまなモジュールをNPMやその他のレジストリに公開しています。WebdriverIOのセットアップタイプに関する詳細なドキュメントは[こちら](/docs/setuptypes)をご覧ください。

## `webdriver` と `devtools` {#webdriver-and-devtools}

プロトコルパッケージ（[`webdriver`](https://www.npmjs.com/package/webdriver) と [`devtools`](https://www.npmjs.com/package/devtools)）は、セッションを開始するための以下の静的関数が付属したクラスを公開しています：

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

特定のケイパビリティで新しいセッションを開始します。セッションのレスポンスに基づいて、異なるプロトコルのコマンドが提供されます。

##### パラメータ {#paramaters}

- `options`: [WebDriverオプション](/docs/configuration#webdriver-options)
- `modifier`: クライアントインスタンスが返される前に変更できるようにする関数
- `userPrototype`: インスタンスのプロトタイプを拡張できるようにするプロパティオブジェクト
- `customCommandWrapper`: 関数呼び出しの周りに機能をラップできるようにする関数

##### 戻り値 {#returns}

- [Browser](/docs/api/browser) オブジェクト

##### 例 {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

実行中のWebDriverまたはDevToolsセッションにアタッチします。

##### パラメータ {#paramaters-1}

- `attachInstance`: セッションをアタッチするインスタンス、または少なくとも `sessionId` プロパティを持つオブジェクト（例：`{ sessionId: 'xxx' }`）
- `modifier`: クライアントインスタンスが返される前に変更できるようにする関数
- `userPrototype`: インスタンスのプロトタイプを拡張できるようにするプロパティオブジェクト
- `customCommandWrapper`: 関数呼び出しの周りに機能をラップできるようにする関数

##### 戻り値 {#returns-1}

- [Browser](/docs/api/browser) オブジェクト

##### 例 {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

指定されたインスタンスのセッションをリロードします。

##### パラメータ {#paramaters-2}

- `instance`: リロードするパッケージインスタンス

##### 例 {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

プロトコルパッケージ（`webdriver` と `devtools`）と同様に、WebdriverIOパッケージのAPIを使用してセッションを管理することもできます。APIは `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` を使用してインポートでき、以下の機能が含まれています：

#### `remote(options, modifier)` {#remoteoptions-modifier}

WebdriverIOセッションを開始します。このインスタンスにはプロトコルパッケージと同じすべてのコマンドに加え、追加の高階関数が含まれています。[APIドキュメント](/docs/api)を参照してください。

##### パラメータ {#paramaters-3}

- `options`: [WebdriverIOオプション](/docs/configuration#webdriverio)
- `modifier`: クライアントインスタンスが返される前に変更できるようにする関数

##### 戻り値 {#returns-2}

- [Browser](/docs/api/browser) オブジェクト

##### 例 {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

実行中のWebdriverIOセッションにアタッチします。

##### パラメータ {#paramaters-4}

- `attachOptions`: セッションをアタッチするインスタンス、または少なくとも `sessionId` プロパティを持つオブジェクト（例：`{ sessionId: 'xxx' }`）

##### 戻り値 {#returns-3}

- [Browser](/docs/api/browser) オブジェクト

##### 例 {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

単一のインスタンス内で複数のセッションを制御できるマルチリモートインスタンスを開始します。具体的なユースケースについては、[マルチリモートの例](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote)をご確認ください。

##### パラメータ {#paramaters-5}

- `multiRemoteOptions`: ブラウザ名を表すキーと、その[WebdriverIOオプション](/docs/configuration#webdriverio)を持つオブジェクト。

##### 戻り値 {#returns-4}

- [Browser](/docs/api/browser) オブジェクト

##### 例 {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// ['Google', 'JSON'] を返します
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

すでに実行中のセッションにマルチリモートインスタンスをアタッチします。例えば、以前の `multiRemote` 呼び出しのセッションを再利用する場合に使用します。いずれかのインスタンスのアタッチに失敗した場合、関数はそのエラーでリジェクトされ、セッションは開いたままになります。これらのセッションは呼び出し元に属します。アタッチに成功したインスタンスは、WebDriver Bidi接続を閉じます。

##### パラメータ {#paramaters-6}

- `attachOptions`: ブラウザ名を表すキーと、そのセッションの[`attach`](#attachattachoptions)オプション（少なくとも `sessionId`）を持つオブジェクト
- `automationProtocol`（オプション）: `multiRemote` と同様の、マルチリモートインスタンスの自動化プロトコル

##### 戻り値 {#returns-5}

- アタッチされたインスタンスを `attachOptions` の順序で含む [Browser](/docs/api/browser) オブジェクト

##### 例 {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

[`browser.keys`](/docs/api/browser/keys) コマンドで使用するための特殊文字定数を含むオブジェクトです。これらの定数は、`Enter`、`Tab`、`Escape`、矢印キー、ファンクションキーなど、ブラウザに送信できる特殊キーを表します。

##### 例 {#example-7}

```js
import { Key } from 'webdriverio'

// Enterキーを押す
await browser.keys(Key.Enter)

// Ctrl+Aで全選択する（クロスプラットフォームで動作）
await browser.keys([Key.Ctrl, 'a'])

// 矢印キーでナビゲートする
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### 利用可能なキー {#available-keys}

`Key` オブジェクトでは以下の特殊キーが利用可能です：

**修飾キー：**

| 定数 | 説明 |
|----------|-------------|
| `Key.Ctrl` | クロスプラットフォームのコントロールキー（MacではCommand、Windows/LinuxではControl） |
| `Key.Control` | Controlキー |
| `Key.Shift` | Shiftキー |
| `Key.Alt` | Altキー |
| `Key.Command` | Commandキー（Mac） |
| `Key.NULL` | Null/リリースキー — 現在押されているすべての修飾キーを解放します |

**ナビゲーションキー：**

| 定数 | 説明 |
|----------|-------------|
| `Key.Cancel` | Cancelキー |
| `Key.Help` | Helpキー |
| `Key.Backspace` | Backspaceキー |
| `Key.Tab` | Tabキー |
| `Key.Clear` | Clearキー |
| `Key.Return` | Returnキー |
| `Key.Enter` | Enterキー |
| `Key.Pause` | Pauseキー |
| `Key.Escape` | Escapeキー |
| `Key.Space` | Spaceキー |
| `Key.PageUp` | Page Upキー |
| `Key.PageDown` | Page Downキー |
| `Key.End` | Endキー |
| `Key.Home` | Homeキー |
| `Key.ArrowLeft` | 左矢印キー |
| `Key.ArrowUp` | 上矢印キー |
| `Key.ArrowRight` | 右矢印キー |
| `Key.ArrowDown` | 下矢印キー |
| `Key.Insert` | Insertキー |
| `Key.Delete` | Deleteキー |

**文字キー：**

| 定数 | 説明 |
|----------|-------------|
| `Key.Semicolon` | セミコロンキー |
| `Key.Equals` | イコールキー |

**テンキー：**

| 定数 | 説明 |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | テンキーの0〜9 |
| `Key.Multiply` | テンキーの乗算 |
| `Key.Add` | テンキーの加算 |
| `Key.Separator` | テンキーの区切り |
| `Key.Subtract` | テンキーの減算 |
| `Key.Decimal` | テンキーの小数点 |
| `Key.Divide` | テンキーの除算 |

**ファンクションキー：**

| 定数 | 説明 |
|----------|-------------|
| `Key.F1` - `Key.F12` | ファンクションキーF1〜F12 |

**その他のキー：**

| 定数 | 説明 |
|----------|-------------|
| `Key.ZenkakuHankaku` | 全角/半角キー（日本語） |

:::info クロスプラットフォームの修飾キー

`Key.Ctrl` 定数は、異なるオペレーティングシステム間で「コントロール」修飾キーを便利に使用する方法を提供します。macOSでは `Command` キーに、WindowsとLinuxでは `Control` キーにマッピングされます。これは、全選択（`Ctrl+A`）、コピー（`Ctrl+C`）、貼り付け（`Ctrl+V`）などの操作で、複数のプラットフォームで動作する必要があるテストを書く際に便利です。

:::

## `@wdio/cli` {#wdiocli}

`wdio` コマンドを呼び出す代わりに、テストランナーをモジュールとして組み込み、任意の環境で実行することもできます。そのためには、次のように `@wdio/cli` パッケージをモジュールとして読み込む必要があります：

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

その後、ランチャーのインスタンスを作成し、テストを実行します。

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

`Launcher` クラスのコンストラクタは、設定ファイルへのURLと、設定ファイルの値を上書きする設定を含む `opts` オブジェクトを受け取ります。

##### パラメータ {#paramaters-7}

- `configPath`: 実行する `wdio.conf.js` へのパス
- `opts`: 設定ファイルの値を上書きするための引数（[`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)）

##### 例 {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

`run` コマンドは[Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)を返します。テストが正常に実行された場合または失敗した場合は解決（resolve）され、ランチャーがテストの実行を開始できなかった場合は拒否（reject）されます。

## `@wdio/browser-runner` {#wdiobrowser-runner}

WebdriverIOの[ブラウザランナー](/docs/runner#browser-runner)を使用してユニットテストやコンポーネントテストを実行する場合、テスト用のモックユーティリティをインポートできます。例：

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

以下の名前付きエクスポートが利用可能です：

#### `fn` {#fn}

モック関数です。詳しくは公式の[Vitestドキュメント](https://vitest.dev/api/mock.html#mock-functions)をご覧ください。

#### `spyOn` {#spyon}

スパイ関数です。詳しくは公式の[Vitestドキュメント](https://vitest.dev/api/mock.html#mock-functions)をご覧ください。

#### `mock` {#mock}

ファイルまたは依存モジュールをモックするメソッドです。

##### パラメータ {#paramaters-8}

- `moduleName`: モックするファイルへの相対パス、またはモジュール名。
- `factory`: モックされた値を返す関数（オプション）

##### 例 {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

手動モック（`__mocks__`）ディレクトリ内で定義されている依存関係のモックを解除します。

##### パラメータ {#paramaters-9}

- `moduleName`: モックを解除するモジュールの名前。

##### 例 {#example-10}

```js
unmock('lodash')
```