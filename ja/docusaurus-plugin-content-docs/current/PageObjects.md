---
id: pageobjects
title: ページオブジェクトパターン
description: "ページオブジェクトパターンでテストを構造化します。セレクターやページ固有のアクションを再利用可能なページクラスに移動し、それらをフィクスチャとしてVitestのテストに渡します。"
---

WebdriverIOのバージョン5は、ページオブジェクトパターンのサポートを念頭に置いて設計されました。「要素をファーストクラスシチズンとして扱う」という原則を導入したことで、このパターンを使用して大規模なテストスイートを構築できるようになりました。

ページオブジェクトを作成するために追加のパッケージは必要ありません。クリーンでモダンなクラスが、必要なすべての機能を提供してくれることがわかっています：

- ページオブジェクト間の継承
- 要素の遅延読み込み
- メソッドとアクションのカプセル化

ページオブジェクトを使用する目的は、ページに関する情報を実際のテストから抽象化することです。理想的には、特定のページに固有のすべてのセレクターや具体的な指示をページオブジェクトに格納しておくべきです。そうすれば、ページを完全に再設計した後でもテストを実行し続けることができます。

## ページオブジェクトの作成 {#making-a-page-object}

まず、`Page.js`と呼ぶメインのページオブジェクトが必要です。これには、すべてのページオブジェクトが継承する一般的なセレクターやメソッドが含まれます。

```js
// Page.js
export default class Page {
    constructor() {
        this.title = 'My Page'
    }

    async open (path) {
        await browser.url(path)
    }
}
```

私たちは常にページオブジェクトのインスタンスを`export`し、テスト内でそのインスタンスを作成することはありません。エンドツーエンドテストを書いているため、ページは常にステートレスな構造として扱います&mdash;各HTTPリクエストがステートレスな構造であるのと同様です。

もちろん、ブラウザはセッション情報を保持できるため、セッションに応じて異なるページを表示することがありますが、これはページオブジェクト内に反映されるべきではありません。このような状態の変化は、実際のテストの中に置くべきです。

最初のページのテストを始めましょう。デモ目的として、[Elemental Selenium](http://elementalselenium.com)による[The Internet](http://the-internet.herokuapp.com)ウェブサイトを実験台として使用します。[ログインページ](http://the-internet.herokuapp.com/login)のページオブジェクトの例を作成してみましょう。

## セレクターを`Get`する {#get--ing-your-selectors}

最初のステップは、`login.page`オブジェクトに必要なすべての重要なセレクターをゲッター関数として記述することです：

```js
// login.page.js
import Page from './page'

class LoginPage extends Page {

    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }
    get headerLinks () { return $$('#header a') }

    async open () {
        await super.open('login')
    }

    async submit () {
        await this.submitBtn.click()
    }

}

export default new LoginPage()
```

ゲッター関数でセレクターを定義するのは少し奇妙に見えるかもしれませんが、非常に便利です。これらの関数はオブジェクトを生成したときではなく、_プロパティにアクセスしたときに_評価されます。これにより、要素に対してアクションを実行する前に、常にその要素をリクエストすることになります。

## コマンドのチェーン {#chaining-commands}

WebdriverIOは内部的にコマンドの最後の結果を記憶しています。要素コマンドとアクションコマンドをチェーンすると、前のコマンドから要素を見つけ、その結果を使用してアクションを実行します。これにより、セレクター（第1パラメーター）を省略でき、コマンドは次のようにシンプルになります：

```js
await LoginPage.username.setValue('Max Mustermann')
```

これは基本的に次のものと同じです：

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

または

```js
await $('#username').setValue('Max Mustermann')
```

## テストでページオブジェクトを使用する {#using-page-objects-in-your-tests}

ページに必要な要素とメソッドを定義したら、そのテストを書き始めることができます。ページオブジェクトを使用するために必要なのは、それを`import`（または`require`）することだけです。それだけです！

作成済みのページオブジェクトのインスタンスをエクスポートしているため、インポートすればすぐに使い始めることができます。

アサーションフレームワークを使用すれば、テストをさらに表現力豊かにできます：

```js
// login.spec.js
import LoginPage from '../pageobjects/login.page'

describe('login form', () => {
    it('should deny access with wrong creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('foo')
        await LoginPage.password.setValue('bar')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('Your username is invalid!')
    })

    it('should allow access with correct creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('tomsmith')
        await LoginPage.password.setValue('SuperSecretPassword!')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('You logged into a secure area!')
    })
})
```

構造的な観点からは、specファイルとページオブジェクトを別々のディレクトリに分けるのが理にかなっています。さらに、各ページオブジェクトに`.page.js`という末尾を付けることができます。これにより、ページオブジェクトをインポートしていることがより明確になります。

## フィクスチャとしてのページオブジェクト {#page-objects-as-fixtures}

[Vitestフレームワーク](vitest-framework)では、共有インスタンスをインポートする代わりに、ページオブジェクトを[Vitestフィクスチャ](https://vitest.dev/guide/test-context.html#test-extend)としてテストに渡すことができます。これにより、各テストは新しいページオブジェクトを受け取り、必要なページをシグネチャで宣言し、フィクスチャがテストの前後で実行するセットアップとティアダウン（ページを開く、ログインする、ログアウトする）に依存できます。Mocha、Jasmine、Cucumberにはフィクスチャがないため、それらでは引き続きエクスポートしたインスタンスを使用してください。

フィクスチャが独自のオブジェクトを作成できるように、インスタンスと並べてクラスもエクスポートします：

```ts title="test/pageobjects/page.ts"
export default class Page {
    async open (path: string) {
        await browser.url(path)
    }
}
```

```ts title="test/pageobjects/login.page.ts"
import Page from './page.js'

export class LoginPage extends Page {
    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }

    async open () {
        await super.open('/login')
    }

    async login (username: string, password: string) {
        await this.username.setValue(username)
        await this.password.setValue(password)
        await this.submitBtn.click()
    }
}

export default new LoginPage()
```

```ts title="test/pageobjects/secure.page.ts"
import Page from './page.js'

export class SecurePage extends Page {
    get flash () { return $('#flash') }
    get logoutBtn () { return $('a[href="/logout"]') }

    async logout () {
        await this.logoutBtn.click()
    }
}

export default new SecurePage()
```

`test.extend`でフィクスチャを一度定義します。`use()`の前のコードはセットアップ、後のコードはティアダウンとなり、フィクスチャは分割代入によって別のフィクスチャに依存できます：

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitestでは、フィクスチャを使用しない場合でも第1引数を分割代入する必要があります
    // eslint-disable-next-line no-empty-pattern
    loginPage: async ({}, use) => {
        const loginPage = new LoginPage()
        await loginPage.open()
        await use(loginPage)
    },
    securePage: async ({ loginPage }, use) => {
        await loginPage.login('tomsmith', 'SuperSecretPassword!')
        const securePage = new SecurePage()
        await use(securePage)
        await securePage.logout()
    }
})
```

specでその`test`をインポートし、名前でページオブジェクトを要求します。フィクスチャはそれを使用するテストでのみ実行されるため、最初のテストでは`securePage`（およびそれに必要なログイン）はスキップされます：

```ts title="test/specs/login.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('login form', () => {
    test('should deny access with wrong creds', async ({ loginPage }) => {
        await loginPage.login('foo', 'bar')
        await expect(loginPage.flash).toHaveText('Your username is invalid!', { containing: true })
    })

    test('should allow access with correct creds', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })
})
```

`expect`はグローバルなWebdriverIOアサーションライブラリです。`vitest`からインポートしないでください（[GlobalsとTypeScript](vitest-framework#globals-and-typescript)を参照）。

フィクスチャは`test.concurrent`でも動作します。フィクスチャのセットアップとティアダウンはテスト内で実行されるため、それらのコマンドはテスト自身のウィンドウを対象とします。ログインを行うフィクスチャには`parallelMode: 'userContexts'`を使用してください。`'contexts'`ではすべての並行テストがCookieを共有するため、あるテストのログアウトによって他のテストのセッションが終了してしまいます：

```ts title="test/specs/secure.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('secure area', () => {
    test.concurrent('shows the welcome message', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })

    test.concurrent('shows the logout button', async ({ securePage }) => {
        await expect(securePage.logoutBtn).toBeDisplayed()
    })
})
```

## さらに進んで {#going-further}

これが、WebdriverIOでページオブジェクトを書く基本的な原則です。しかし、これよりもはるかに複雑なページオブジェクト構造を構築することもできます！例えば、モーダル専用のページオブジェクトを用意したり、巨大なページオブジェクトを、メインのページオブジェクトを継承する異なるクラス（それぞれがウェブページ全体の異なる部分を表す）に分割したりできます。このパターンは、ページ情報をテストから分離するための多くの機会を提供します。これは、プロジェクトやテストの数が増えていく中で、テストスイートを構造化され明確な状態に保つために重要です。

この例（およびさらに多くのページオブジェクトの例）は、GitHubの[`example`フォルダ](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject)で見つけることができます。