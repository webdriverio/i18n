---
id: pageobjects
title: 页面对象模式
description: "使用页面对象模式组织测试：将选择器和页面特定的操作移入可复用的页面类中，并将其作为 fixtures 传递给 Vitest 测试。"
---

WebdriverIO 第 5 版在设计时就考虑到了对页面对象模式（Page Object Pattern）的支持。通过引入"元素作为一等公民"的原则，现在可以使用这种模式构建大型测试套件。

创建页面对象不需要任何额外的包。事实证明，简洁、现代的类已经提供了我们所需的全部功能：

- 页面对象之间的继承
- 元素的延迟加载
- 方法和操作的封装

使用页面对象的目的是将所有页面信息从实际测试中抽象出来。理想情况下，你应该将某个页面特有的所有选择器或特定指令都存储在页面对象中，这样即使你完全重新设计了页面，仍然可以运行测试。

## 创建页面对象 {#making-a-page-object}

首先，我们需要一个名为 `Page.js` 的主页面对象。它将包含所有页面对象都会继承的通用选择器或方法。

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

我们始终会 `export` 页面对象的一个实例，而不会在测试中创建该实例。由于我们编写的是端到端测试，我们始终将页面视为一个无状态的结构&mdash;&mdash;就像每个 HTTP 请求都是无状态的结构一样。

当然，浏览器可以携带会话信息，因此可以根据不同的会话显示不同的页面，但这不应该体现在页面对象中。这类状态变化应该放在你的实际测试中。

让我们开始测试第一个页面。出于演示目的，我们使用 [Elemental Selenium](http://elementalselenium.com) 提供的 [The Internet](http://the-internet.herokuapp.com) 网站作为试验对象。让我们尝试为[登录页面](http://the-internet.herokuapp.com/login)构建一个页面对象示例。

## 使用 `Get` 获取选择器 {#get--ing-your-selectors}

第一步是将 `login.page` 对象中所需的所有重要选择器编写为 getter 函数：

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

在 getter 函数中定义选择器可能看起来有点奇怪，但它确实非常有用。这些函数是在_你访问属性时_才被求值的，而不是在生成对象时。这样，你总是会在对元素执行操作之前请求该元素。

## 链式命令 {#chaining-commands}

WebdriverIO 会在内部记住命令的最后一个结果。如果你将元素命令与操作命令链接起来，它会从上一个命令中查找元素，并使用该结果执行操作。这样你就可以省略选择器（第一个参数），命令看起来就像这样简单：

```js
await LoginPage.username.setValue('Max Mustermann')
```

这基本上等同于：

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

或者

```js
await $('#username').setValue('Max Mustermann')
```

## 在测试中使用页面对象 {#using-page-objects-in-your-tests}

为页面定义好必要的元素和方法之后，就可以开始为其编写测试了。要使用页面对象，你只需 `import`（或 `require`）它即可。就这么简单！

由于你导出的是页面对象的一个已创建好的实例，导入后即可立即开始使用。

如果你使用断言框架，你的测试可以更具表现力：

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

从结构上看，将 spec 文件和页面对象分别放在不同的目录中是合理的。此外，你可以为每个页面对象使用 `.page.js` 后缀。这样可以更清楚地表明你导入的是页面对象。

## 将页面对象作为 Fixtures {#page-objects-as-fixtures}

使用 [Vitest 框架](vitest-framework)时，你可以将页面对象作为 [Vitest fixtures](https://vitest.dev/guide/test-context.html#test-extend) 传递给测试，而不是导入一个共享实例。这样每个测试都会获得一个全新的页面对象，在其签名中声明所需的页面，并且可以依赖 fixture 在其前后执行的设置和清理操作（打开页面、登录、登出）。Mocha、Jasmine 和 Cucumber 没有 fixtures，因此在这些框架中请继续使用导出的实例。

在导出实例的同时导出类，以便 fixture 可以创建自己的对象：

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

使用 `test.extend` 一次性定义 fixtures。`use()` 之前的代码是设置，之后的代码是清理，并且一个 fixture 可以通过解构来依赖另一个 fixture：

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest 要求第一个参数必须被解构，即使没有使用任何 fixture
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

在 spec 中导入该 `test`，并按名称请求页面对象。fixture 只会为使用它的测试运行，因此在第一个测试中会跳过 `securePage`（以及它所需的登录操作）：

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

`expect` 是全局的 WebdriverIO 断言库。请不要从 `vitest` 中导入它（参见 [Globals and TypeScript](vitest-framework#globals-and-typescript)）。

Fixtures 也可以与 `test.concurrent` 一起使用。Fixture 的设置和清理在测试内部运行，因此它们的命令作用于该测试自己的窗口。对于需要登录的 fixtures，请使用 `parallelMode: 'userContexts'`，因为在 `'contexts'` 模式下，所有并发测试共享 cookies，一个测试的登出会终止其他测试的会话：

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

## 更进一步 {#going-further}

这就是使用 WebdriverIO 编写页面对象的基本原理。但你可以构建比这复杂得多的页面对象结构！例如，你可以为模态框创建特定的页面对象，或者将一个庞大的页面对象拆分为多个类（每个类代表整个网页的不同部分），并让它们继承自主页面对象。这种模式确实提供了很多将页面信息与测试分离的机会，这对于在项目和测试数量不断增长时保持测试套件结构清晰非常重要。

你可以在 GitHub 上的 [`example` 文件夹](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject)中找到这个示例（以及更多页面对象示例）。