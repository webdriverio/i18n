---
id: lit
title: Lit
description: "为 Lit Web 组件配置 WebdriverIO 浏览器运行器，并编写可查询嵌套 Shadow Root 内元素的测试。"
---

Lit 是一个用于构建快速、轻量级 Web 组件的简单库。借助 WebdriverIO 的 [shadow DOM 选择器](/docs/selectors#deep-selectors)，只需一条命令即可查询嵌套在 Shadow Root 中的元素，因此使用 WebdriverIO 测试 Lit Web 组件非常简单。

## 设置 {#setup}

要在您的 Lit 项目中设置 WebdriverIO，请按照我们组件测试文档中的[说明](/docs/component-testing#set-up)进行操作。对于 Lit，您不需要预设（preset），因为 Lit Web 组件无需经过编译器处理，它们是纯粹的 Web 组件增强。

设置完成后，您可以通过运行以下命令来启动测试：

```sh
npx wdio run ./wdio.conf.js
```

## 编写测试 {#writing-tests}

假设您有以下 Lit 组件：

```ts title="./components/Component.ts"
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('simple-greeting')
export class SimpleGreeting extends LitElement {
    @property()
    name?: string = 'World'

    // 将 UI 渲染为组件状态的函数
    render() {
        return html`<p>Hello, ${this.name}!</p>`
    }
}
```

为了测试该组件，您必须在测试开始前将其渲染到测试页面中，并确保在测试结束后将其清理：

```ts title="lit.test.js"
import expect from 'expect'
import { waitFor } from '@testing-library/dom'

// 导入 Lit 组件
import './components/Component.ts'

describe('Lit Component testing', () => {
    let elem: HTMLElement

    beforeEach(() => {
        elem = document.createElement('simple-greeting')
    })

    it('should render component', async () => {
        elem.setAttribute('name', 'WebdriverIO')
        document.body.appendChild(elem)

        await waitFor(() => {
            expect(elem.shadowRoot.textContent).toBe('Hello, WebdriverIO!')
        })
    })

    afterEach(() => {
        elem.remove()
    })
})
```

您可以在我们的[示例仓库](https://github.com/webdriverio/component-testing-examples/tree/main/lit-typescript-vite)中找到针对 Lit 的 WebdriverIO 组件测试套件的完整示例。