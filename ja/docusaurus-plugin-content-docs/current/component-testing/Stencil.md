---
id: stencil
title: Stencil
description: "Stencil コンポーネント向けに WebdriverIO のブラウザランナーをセットアップし、render ヘルパーでレンダリングして、要素の更新を待機する方法を説明します。"
---

[Stencil](https://stenciljs.com/) は、再利用可能でスケーラブルなコンポーネントライブラリを構築するためのライブラリです。WebdriverIO とその[ブラウザランナー](/docs/runner#browser-runner)を使用すると、Stencil コンポーネントを実際のブラウザで直接テストできます。

## セットアップ {#setup}

Stencil プロジェクト内で WebdriverIO をセットアップするには、コンポーネントテストのドキュメントにある[手順](/docs/component-testing#set-up)に従ってください。ランナーオプションでプリセットとして `stencil` を選択してください。例:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'stencil'
    }],
    // ...
}
```

:::info

React や Vue などのフレームワークと組み合わせて Stencil を使用している場合は、それらのフレームワーク用のプリセットをそのまま使用してください。

:::

その後、次のコマンドを実行してテストを開始できます:

```sh
npx wdio run ./wdio.conf.ts
```

## テストの作成 {#writing-tests}

次のような Stencil コンポーネントがあるとします:

```tsx title="./components/Component.tsx"
import { Component, Prop, h } from '@stencil/core'

@Component({
    tag: 'my-name',
    shadow: true
})
export class MyName {
    @Prop() name: string

    normalize(name: string): string {
        if (name) {
            return name.slice(0, 1).toUpperCase() + name.slice(1).toLowerCase()
        }
        return ''
    }

    render() {
        return (
            <div class="text">
                <p>Hello! My name is {this.normalize(this.name)}.</p>
            </div>
        )
    }
}
```

### `render` {#render}

テストでは、`@wdio/browser-runner/stencil` の `render` メソッドを使用して、コンポーネントをテストページにアタッチします。コンポーネントを操作する際は、実際のユーザー操作により近い動作をする WebdriverIO のコマンドを使用することをお勧めします。例:

```tsx title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from '@wdio/browser-runner/stencil'

import MyNameComponent from './components/Component.tsx'

describe('Stencil Component Testing', () => {
    it('should render component correctly', async () => {
        await render({
            components: [MyNameComponent],
            template: () => (
                <my-name name={'stencil'}></my-name>
            )
        })
        await expect($('.text')).toHaveText('Hello! My name is Stencil.')
    })
})
```

#### レンダーオプション {#render-options}

`render` メソッドには次のオプションがあります:

##### `components` {#components}

テスト対象のコンポーネントの配列です。コンポーネントクラスをスペックファイルにインポートし、その参照を `component` 配列に追加することで、テスト全体で使用できるようになります。

__型:__ `CustomElementConstructor[]`<br />
__デフォルト:__ `[]`

##### `flushQueue` {#flushqueue}

`false` の場合、初期テストセットアップ時にレンダーキューをフラッシュしません。

__型:__ `boolean`<br />
__デフォルト:__ `true`

##### `template` {#template}

テストの生成に使用される初期 JSX です。HTML 属性ではなくプロパティを使用してコンポーネントを初期化したい場合は `template` を使用します。指定したテンプレート (JSX) を `document.body` にレンダリングします。

__型:__ `JSX.Template`

##### `html` {#html}

テストの生成に使用される初期 HTML です。連携して動作するコンポーネントの集合を構築したり、HTML 属性を割り当てたりする場合に便利です。

__型:__ `string`

##### `language` {#language}

`<html>` にモックの `lang` 属性を設定します。

__型:__ `string`

##### `autoApplyChanges` {#autoapplychanges}

デフォルトでは、コンポーネントのプロパティや属性を変更した場合、更新をテストするには `env.waitForChanges()` を呼び出す必要があります。オプションとして、`autoApplyChanges` を使用するとバックグラウンドで継続的にキューをフラッシュします。

__型:__ `boolean`<br />
__デフォルト:__ `false`

##### `attachStyles` {#attachstyles}

デフォルトでは、スタイルは DOM にアタッチされず、シリアライズされた HTML にも反映されません。このオプションを `true` に設定すると、コンポーネントのスタイルがシリアライズ可能な出力に含まれるようになります。

__型:__ `boolean`<br />
__デフォルト:__ `false`

#### レンダー環境 {#render-environment}

`render` メソッドは、コンポーネントの環境を管理するためのユーティリティヘルパーを提供する環境オブジェクトを返します。

##### `flushAll` {#flushall}

プロパティや属性の更新など、コンポーネントに変更を加えた後、テストページはその変更を自動的には適用しません。更新を待機して適用するには、`await flushAll()` を呼び出してください。

__型:__ `() => void`

##### `unmount` {#unmount}

コンテナ要素を DOM から削除します。

__型:__ `() => void`

##### `styles` {#styles}

コンポーネントによって定義されたすべてのスタイルです。

__型:__ `Record<string, string>`

##### `container` {#container}

テンプレートがレンダリングされるコンテナ要素です。

__型:__ `HTMLElement`

##### `$container` {#container-1}

WebdriverIO 要素としてのコンテナ要素です。

__型:__ `WebdriverIO.Element`

##### `root` {#root}

テンプレートのルートコンポーネントです。

__型:__ `HTMLElement`

##### `$root` {#root-1}

WebdriverIO 要素としてのルートコンポーネントです。

__型:__ `WebdriverIO.Element`

### `waitForChanges` {#waitforchanges}

コンポーネントの準備が整うまで待機するためのヘルパーメソッドです。

```ts
import { render, waitForChanges } from '@wdio/browser-runner/stencil'
import { MyComponent } from './component.tsx'

const page = render({
    components: [MyComponent],
    html: '<my-component></my-component>'
})

expect(page.root.querySelector('div')).not.toBeDefined()
await waitForChanges()
expect(page.root.querySelector('div')).toBeDefined()
```

## 要素の更新 {#element-updates}

Stencil コンポーネントでプロパティやステートを定義している場合、それらの変更をいつコンポーネントに適用して再レンダリングするかを管理する必要があります。


## 例 {#examples}

Stencil 向けの WebdriverIO コンポーネントテストスイートの完全な例は、[サンプルリポジトリ](https://github.com/webdriverio/component-testing-examples/tree/main/stencil-component-starter)で確認できます。