---
id: solid
title: SolidJS
description: "为 SolidJS 项目设置使用 solid 预设的 WebdriverIO 浏览器运行器，并编写将组件渲染到页面中的组件测试。"
---

[SolidJS](https://www.solidjs.com/) 是一个用于构建用户界面的框架，具有简单且高性能的响应式特性。你可以使用 WebdriverIO 及其[浏览器运行器](/docs/runner#browser-runner)直接在真实浏览器中测试 SolidJS 组件。

## 设置 {#setup}

要在 SolidJS 项目中设置 WebdriverIO，请按照我们组件测试文档中的[说明](/docs/component-testing#set-up)进行操作。请确保在运行器选项中选择 `solid` 作为预设，例如：

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'solid'
    }],
    // ...
}
```

:::info

如果你已经在使用 [Vite](https://vitejs.dev/) 作为开发服务器，也可以直接在 WebdriverIO 配置中复用 `vite.config.ts` 中的配置。更多信息请参阅[运行器选项](/docs/runner#runner-options)中的 `viteConfig`。

:::

SolidJS 预设需要安装 `vite-plugin-solid`：

```sh npm2yarn
npm install --save-dev vite-plugin-solid
```

然后你可以通过运行以下命令启动测试：

```sh
npx wdio run ./wdio.conf.js
```

## 编写测试 {#writing-tests}

假设你有以下 SolidJS 组件：

```html title="./components/Component.tsx"
import { createSignal } from 'solid-js'

function App() {
    const [theme, setTheme] = createSignal('light')

    const toggleTheme = () => {
        const nextTheme = theme() === 'light' ? 'dark' : 'light'
        setTheme(nextTheme)
    }

    return <button onClick={toggleTheme}>
        Current theme: {theme()}
    </button>
}

export default App
```

在测试中，使用 `solid-js/web` 中的 `render` 方法将组件挂载到测试页面上。要与组件进行交互，我们建议使用 WebdriverIO 命令，因为它们的行为更接近真实的用户交互，例如：

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from 'solid-js/web'

import App from './components/Component.jsx'

describe('Solid Component Testing', () => {
    /**
     * 确保每个测试都在一个新的根容器中渲染组件
     */
    let root: Element
    beforeEach(() => {
        if (root) {
            root.remove()
        }

        root = document.createElement('div')
        document.body.appendChild(root)
    })

    it('Test theme button toggle', async () => {
        render(<App />, root)
        const buttonEl = await $('button')

        await buttonEl.click()
        expect(buttonEl).toContainHTML('dark')
    })
})
```

你可以在我们的[示例仓库](https://github.com/webdriverio/component-testing-examples/tree/main/solidjs-typescript-vite)中找到适用于 SolidJS 的 WebdriverIO 组件测试套件的完整示例。