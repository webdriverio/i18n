---
id: coverage
title: カバレッジ
description: "ブラウザランナーを使用してコンポーネントテストのコードカバレッジを収集します。ブラウザランナーは Vite を通じて istanbul でコードをインストルメント化します。"
---

WebdriverIO のブラウザランナーは、[`istanbul`](https://istanbul.js.org/) を使用したコードカバレッジレポートをサポートしています。テストランナーは Vite を使用してコードを自動的にインストルメント化し、コードカバレッジを取得します。

## 仕組み {#how-it-works}

`@wdio/browser-runner` は Vite を使用してアプリケーションを配信します。カバレッジを有効にすると、Vite サーバーにプラグインが追加され、ブラウザからリクエストされたソースコードをその場でインストルメント化しようとします。

:::warning 重要
**テストランナーから別のページへ移動しないでください！**

コードカバレッジは、WebdriverIO によって起動されたローカルの Vite サーバーがファイルを配信し、インストルメント化することに依存しています。
`browser.url('http://...')` や `browser.url('file://...')` を使用して別のページへ移動すると、インストルメント化された環境から離れることになります。コードは実行されますが、**カバレッジは収集されません**。

**正しいアプローチ（コンポーネントテスト）：**
テストファイル内でコンポーネントを直接レンダリングするか、モジュールを直接インポートしてください。

```js
import { myFunction } from '../src/utils.js'

it('should cover my function', () => {
    myFunction() // これはカバーされます
})
```

**誤ったアプローチ（E2E スタイル）：**
```js
it('will not have coverage', async () => {
    // ❌ 別のページへ移動するとインストルメント化が機能しなくなります
    await browser.url('http://localhost:3000')
})
```
:::

## セットアップ {#setup}

コードカバレッジレポートを有効にするには、WebdriverIO ブラウザランナーの設定で有効にします。例：

```js title=wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: process.env.WDIO_PRESET,
        coverage: {
            enabled: true
        }
    }],
    // ...
}
```

適切な設定方法については、すべての[カバレッジオプション](/docs/runner#coverage-options)を確認してください。

:::tip 設定のヒント
標準的ではないファイル（`.html` 内のインラインスクリプトなど）をテストする場合や、ファイルが検出されない場合は、`include` および `extension` オプションを明示的に確認する必要があるかもしれません：

```js
coverage: {
    enabled: true,
    // デフォルトの解決に失敗する場合は、ソースファイルを明示的に指定します
    include: ['src/**/*.js', 'src/**/*.vue'],
    // インラインスクリプトがある場合は .html を追加します
    extension: ['.js', '.jsx', '.ts', '.tsx', '.vue', '.html']
}
```
:::

## コードの除外 {#ignoring-code}

コードベースの一部を意図的にカバレッジの追跡から除外したい場合は、以下の解析ヒントを使用できます：

- `/* istanbul ignore if */`: 次の if 文を無視します。
- `/* istanbul ignore else */`: if 文の else 部分を無視します。
- `/* istanbul ignore next */`: ソースコード内の次の要素（関数、if 文、クラスなど何でも）を無視します。
- `/* istanbul ignore file */`: ソースファイル全体を無視します（ファイルの先頭に配置する必要があります）。

:::info

テストファイルは、例えば `execute` コマンドを呼び出す際などにエラーを引き起こす可能性があるため、カバレッジレポートから除外することをお勧めします。レポートに含めたい場合は、次のようにしてインストルメント化の対象から除外してください：

```ts
await browser.execute(/* istanbul ignore next */() => {
    // ...
})
```

:::