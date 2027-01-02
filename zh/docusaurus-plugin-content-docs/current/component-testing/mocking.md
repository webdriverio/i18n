---
id: mocking
title: 模拟
description: "在浏览器运行器组件测试中，使用 @wdio/browser-runner 提供的 fn、spyOn 和 mock 来模拟函数、模块和网络请求。"
---

在编写测试时，迟早你会需要为某个内部或外部服务创建一个"假"版本。这通常被称为模拟（mocking）。WebdriverIO 提供了一些实用函数来帮助你。你可以通过 `import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'` 来使用它们。有关可用模拟工具的更多信息，请参阅 [API 文档](/docs/api/modules#wdiobrowser-runner)。

## 函数 {#functions}

为了验证某些函数处理程序是否在组件测试中被调用，`@wdio/browser-runner` 模块导出了一些模拟原语，你可以用它们来测试这些函数是否已被调用。你可以通过以下方式导入这些方法：

```js
import { fn, spyOn } from '@wdio/browser-runner'
```

通过导入 `fn`，你可以创建一个间谍函数（mock）来跟踪其执行情况；而使用 `spyOn` 可以跟踪已创建对象上的某个方法。

<Tabs
  defaultValue="mocks"
  values={[
    {label: 'Mocks', value: 'mocks'},
    {label: 'Spies', value: 'spies'}
  ]
}>
<TabItem value="mocks">

完整示例可以在 [Component Testing Example](https://github.com/webdriverio/component-testing-examples/blob/main/react-typescript-vite/src/tests/LoginForm.test.tsx) 仓库中找到。

```ts
import React from 'react'
import { $, expect } from '@wdio/globals'
import { fn } from '@wdio/browser-runner'
import { Key } from 'webdriverio'
import { render } from '@testing-library/react'

import LoginForm from '../components/LoginForm'

describe('LoginForm', () => {
    it('should call onLogin handler if username and password was provided', async () => {
        const onLogin = fn()
        render(<LoginForm onLogin={onLogin} />)
        await $('input[name="username"]').setValue('testuser123')
        await $('input[name="password"]').setValue('s3cret')
        await browser.keys(Key.Enter)

        /**
         * 验证处理程序已被调用
         */
        expect(onLogin).toBeCalledTimes(1)
        expect(onLogin).toBeCalledWith(expect.equal({
            username: 'testuser123',
            password: 's3cret'
        }))
    })
})
```

</TabItem>
<TabItem value="spies">

完整示例可以在 [examples](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio/browser-runner/lit.test.js) 目录中找到。

```js
import { expect, $ } from '@wdio/globals'
import { spyOn } from '@wdio/browser-runner'
import { html, render } from 'lit'
import { SimpleGreeting } from './components/LitComponent.ts'

const getQuestionFn = spyOn(SimpleGreeting.prototype, 'getQuestion')

describe('Lit Component testing', () => {
    it('should render component', async () => {
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! How are you today?')
    })

    it('should render with mocked component function', async () => {
        getQuestionFn.mockReturnValue('Does this work?')
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! Does this work?')
    })
})
```

</TabItem>
</Tabs>

WebdriverIO 在这里只是重新导出了 [`@vitest/spy`](https://www.npmjs.com/package/@vitest/spy)，这是一个轻量级的、与 Jest 兼容的间谍实现，可以与 WebdriverIO 的 [`expect`](/docs/api/expect-webdriverio) 匹配器一起使用。你可以在 [Vitest 项目页面](https://vitest.dev/api/mock.html)上找到有关这些模拟函数的更多文档。

当然，你也可以安装并导入任何其他间谍框架，例如 [SinonJS](https://sinonjs.org/)，只要它支持浏览器环境即可。

## 模块 {#modules}

模拟本地模块或观察在其他代码中调用的第三方库，使你能够测试参数、输出，甚至重新声明其实现。

模拟函数有两种方式：一种是创建一个在测试代码中使用的模拟函数，另一种是编写手动模拟来覆盖模块依赖。

### 模拟文件导入 {#mocking-file-imports}

假设我们的组件从一个文件中导入了一个实用方法来处理点击事件。

```js title=utils.js
export function handleClick () {
    // 处理程序实现
}
```

在我们的组件中，点击处理程序的使用方式如下：

```ts title=LitComponent.js
import { handleClick } from './utils.js'

@customElement('simple-button')
export class SimpleButton extends LitElement {
    render() {
        return html`<button @click="${handleClick}">Click me!</button>`
    }
}
```

要模拟 `utils.js` 中的 `handleClick`，我们可以在测试中按如下方式使用 `mock` 方法：

```js title=LitComponent.test.js
import { expect, $ } from '@wdio/globals'
import { mock, fn } from '@wdio/browser-runner'
import { html, render } from 'lit'

import { SimpleButton } from './LitComponent.ts'
import { handleClick } from './utils.js'

/**
 * 模拟 `utils.ts` 文件的命名导出 "handleClick"
 */
mock('./utils.ts', () => ({
    handleClick: fn()
}))

describe('Simple Button Component Test', () => {
    it('call click handler', async () => {
        render(html`<simple-button />`, document.body)
        await $('simple-button').$('button').click()
        expect(handleClick).toHaveBeenCalledTimes(1)
    })
})
```

### 模拟依赖 {#mocking-dependencies}

假设我们有一个从 API 获取用户的类。该类使用 [`axios`](https://github.com/axios/axios) 调用 API，然后返回包含所有用户的 data 属性：

```js title=users.js
import axios from 'axios';

class Users {
  static all() {
    return axios.get('/users.json').then(resp => resp.data)
  }
}

export default Users
```

现在，为了在不实际请求 API 的情况下测试此方法（否则会导致测试缓慢且脆弱），我们可以使用 `mock(...)` 函数来自动模拟 axios 模块。

模拟该模块后，我们可以为 `.get` 提供一个 [`mockResolvedValue`](https://vitest.dev/api/mock.html#mockresolvedvalue)，返回我们希望测试断言的数据。实际上，我们是在表明希望 `axios.get('/users.json')` 返回一个假响应。

```js title=users.test.js
import axios from 'axios'; // 导入已定义的模拟
import { mock, fn } from '@wdio/browser-runner'

import Users from './users.js'

/**
 * 模拟 `axios` 依赖的默认导出
 */
mock('axios', () => ({
    default: {
        get: fn()
    }
}))

describe('User API', () => {
    it('should fetch users', async () => {
        const users = [{name: 'Bob'}]
        const resp = {data: users}
        axios.get.mockResolvedValue(resp)

        // 或者根据你的用例，也可以使用以下方式：
        // axios.get.mockImplementation(() => Promise.resolve(resp))

        const data = await Users.all()
        expect(data).toEqual(users)
    })
})
```

## 部分模拟 {#partials}

可以只模拟模块的一部分，而模块的其余部分保留其实际实现：

```js title=foo-bar-baz.js
export const foo = 'foo';
export const bar = () => 'bar';
export default () => 'baz';
```

原始模块会被传入模拟工厂函数，你可以利用它来实现例如部分模拟某个依赖：

```js
import { mock, fn } from '@wdio/browser-runner'
import defaultExport, { bar, foo } from './foo-bar-baz.js';

mock('./foo-bar-baz.js', async (originalModule) => {
    // 模拟默认导出和命名导出 'foo'
    // 并传递原始模块中的命名导出
    return {
        __esModule: true,
        ...originalModule,
        default: fn(() => 'mocked baz'),
        foo: 'mocked foo',
    }
})

describe('partial mock', () => {
    it('should do a partial mock', () => {
        const defaultExportResult = defaultExport();
        expect(defaultExportResult).toBe('mocked baz');
        expect(defaultExport).toHaveBeenCalled();

        expect(foo).toBe('mocked foo');
        expect(bar()).toBe('bar');
    })
})
```

## 手动模拟 {#manual-mocks}

手动模拟是通过在 `__mocks__/` 子目录（另请参阅 `automockDir` 选项）中编写模块来定义的。如果你要模拟的模块是一个 Node 模块（例如 `lodash`），则模拟文件应放在 `__mocks__` 目录中，并会被自动模拟。无需显式调用 `mock('module_name')`。

作用域模块（也称为作用域包）可以通过在与作用域模块名称匹配的目录结构中创建文件来进行模拟。例如，要模拟名为 `@scope/project-name` 的作用域模块，请在 `__mocks__/@scope/project-name.js` 创建文件，并相应地创建 `@scope/` 目录。

```
.
├── config
├── __mocks__
│   ├── axios.js
│   ├── lodash.js
│   └── @scope
│       └── project-name.js
├── node_modules
└── views
```

当某个模块存在手动模拟时，WebdriverIO 会在显式调用 `mock('moduleName')` 时使用该模拟模块。但是，当 automock 设置为 true 时，即使没有调用 `mock('moduleName')`，也会使用手动模拟实现而非自动创建的模拟。要退出此行为，你需要在应使用实际模块实现的测试中显式调用 `unmock('moduleName')`，例如：

```js
import { unmock } from '@wdio/browser-runner'

unmock('lodash')
```

## 提升 {#hoisting}

为了让模拟在浏览器中正常工作，WebdriverIO 会重写测试文件，并将模拟调用提升到所有其他代码之上（另请参阅[这篇博客文章](https://www.coolcomputerclub.com/posts/jest-hoist-await/)，了解 Jest 中的提升问题）。这限制了你向模拟解析器传入变量的方式，例如：

```js title=component.test.js
import dep from 'dependency'
const variable = 'foobar'

/**
 * ❌ 这会失败，因为 `dep` 和 `variable` 未在模拟解析器内部定义
 */
mock('./some/module.ts', () => ({
    exportA: dep,
    exportB: variable
}))
```

要解决此问题，你必须在解析器内部定义所有用到的变量，例如：

```js title=component.test.js
/**
 * ✔️ 这样可以正常工作，因为所有变量都在解析器内部定义
 */
mock('./some/module.ts', async () => {
    const dep = await import('dependency')
    const variable = 'foobar'

    return {
        exportA: dep,
        exportB: variable
    }
})
```

## 请求 {#requests}

如果你想模拟浏览器请求，例如 API 调用，请前往[请求模拟和间谍](/docs/mocksandspies)部分。

在组件测试中，请为 `browser.mock()` 使用带有固定协议和主机名的绝对 URL 模式，例如 `https://api.webdriver.io/api/*`。像 `*/api/*` 这样不含主机的模式会拦截页面的所有请求，包括浏览器运行器自身的 Vite 和驱动程序流量。

单个 `*` 也会匹配斜杠。在字符串模式中，`**` 与 `*` 相同；在 `URLPattern` 对象中，请使用单个 `*`。请参阅[创建模拟](/docs/mocksandspies#creating-a-mock)。