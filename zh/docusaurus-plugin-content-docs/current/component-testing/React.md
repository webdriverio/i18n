---
id: react
title: React
description: "使用 react 预设为 React 项目设置 WebdriverIO 浏览器运行器，并使用 Testing Library 编写组件测试。"
---

[React](https://reactjs.org/) 让创建交互式 UI 变得轻而易举。为应用程序中的每个状态设计简单的视图，当数据发生变化时，React 会高效地更新并渲染恰当的组件。你可以使用 WebdriverIO 及其[浏览器运行器](/docs/runner#browser-runner)直接在真实浏览器中测试 React 组件。

## 设置 {#setup}

要在 React 项目中设置 WebdriverIO，请按照组件测试文档中的[说明](/docs/component-testing#set-up)进行操作。请确保在运行器选项中选择 `react` 作为预设，例如：

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'react'
    }],
    // ...
}
```

:::info

如果你已经在使用 [Vite](https://vitejs.dev/) 作为开发服务器，你也可以直接在 WebdriverIO 配置中复用 `vite.config.ts` 中的配置。更多信息，请参阅[运行器选项](/docs/runner#runner-options)中的 `viteConfig`。

:::

React 预设需要安装 `@vitejs/plugin-react`。此外，我们建议使用 [Testing Library](https://testing-library.com/) 将组件渲染到测试页面中。因此，你需要安装以下额外的依赖项：

```sh npm2yarn
npm install --save-dev @testing-library/react @vitejs/plugin-react
```

然后你可以通过运行以下命令启动测试：

```sh
npx wdio run ./wdio.conf.js
```

## 编写测试 {#writing-tests}

假设你有以下 React 组件：

```tsx title="./components/Component.jsx"
import React, { useState } from 'react'

function App() {
    const [theme, setTheme] = useState('light')

    const toggleTheme = () => {
        const nextTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(nextTheme)
    }

    return <button onClick={toggleTheme}>
        Current theme: {theme}
    </button>
}

export default App
```

在测试中，使用 `@testing-library/react` 中的 `render` 方法将组件挂载到测试页面。要与组件进行交互，我们建议使用 WebdriverIO 命令，因为它们的行为更接近真实的用户交互，例如：

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import * as matchers from '@testing-library/jest-dom/matchers'
expect.extend(matchers)

import App from './components/Component.jsx'

describe('React Component Testing', () => {
    it('Test theme button toggle', async () => {
        render(<App />)
        const buttonEl = screen.getByText(/Current theme/i)

        await $(buttonEl).click()
        expect(buttonEl).toContainHTML('dark')
    })
})
```

你可以在我们的[示例仓库](https://github.com/webdriverio/component-testing-examples/tree/main/react-typescript-vite)中找到 React 的 WebdriverIO 组件测试套件的完整示例。