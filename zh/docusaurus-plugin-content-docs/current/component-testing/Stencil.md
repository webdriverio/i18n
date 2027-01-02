---
id: stencil
title: Stencil
description: "为 Stencil 组件设置 WebdriverIO 浏览器运行器，使用 render 辅助方法渲染组件并等待元素更新。"
---

[Stencil](https://stenciljs.com/) 是一个用于构建可复用、可扩展组件库的库。你可以使用 WebdriverIO 及其[浏览器运行器](/docs/runner#browser-runner)直接在真实浏览器中测试 Stencil 组件。

## 设置 {#setup}

要在你的 Stencil 项目中设置 WebdriverIO，请按照我们组件测试文档中的[说明](/docs/component-testing#set-up)进行操作。请确保在运行器选项中选择 `stencil` 作为预设，例如：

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

如果你将 Stencil 与 React 或 Vue 等框架一起使用，则应保留这些框架的预设。

:::

然后你可以通过运行以下命令来启动测试：

```sh
npx wdio run ./wdio.conf.ts
```

## 编写测试 {#writing-tests}

假设你有以下 Stencil 组件：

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

在测试中，使用 `@wdio/browser-runner/stencil` 中的 `render` 方法将组件挂载到测试页面。为了与组件进行交互，我们建议使用 WebdriverIO 命令，因为它们的行为更接近真实的用户交互，例如：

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

#### 渲染选项 {#render-options}

`render` 方法提供以下选项：

##### `components` {#components}

要测试的组件数组。可以将组件类导入到测试文件中，然后将其引用添加到 `component` 数组中，以便在整个测试中使用。

__类型：__ `CustomElementConstructor[]`<br />
__默认值：__ `[]`

##### `flushQueue` {#flushqueue}

如果为 `false`，则在初始测试设置时不刷新渲染队列。

__类型：__ `boolean`<br />
__默认值：__ `true`

##### `template` {#template}

用于生成测试的初始 JSX。当你希望通过组件的属性（property）而不是 HTML 特性（attribute）来初始化组件时，请使用 `template`。它会将指定的模板（JSX）渲染到 `document.body` 中。

__类型：__ `JSX.Template`

##### `html` {#html}

用于生成测试的初始 HTML。这对于构建一组协同工作的组件并分配 HTML 特性非常有用。

__类型：__ `string`

##### `language` {#language}

设置 `<html>` 上模拟的 `lang` 特性。

__类型：__ `string`

##### `autoApplyChanges` {#autoapplychanges}

默认情况下，对组件属性和特性的任何更改都必须调用 `env.waitForChanges()` 才能测试更新。作为一种选择，`autoApplyChanges` 会在后台持续刷新队列。

__类型：__ `boolean`<br />
__默认值：__ `false`

##### `attachStyles` {#attachstyles}

默认情况下，样式不会附加到 DOM 上，也不会反映在序列化的 HTML 中。将此选项设置为 `true` 会在可序列化输出中包含组件的样式。

__类型：__ `boolean`<br />
__默认值：__ `false`

#### 渲染环境 {#render-environment}

`render` 方法返回一个环境对象，该对象提供了一些用于管理组件环境的实用辅助方法。

##### `flushAll` {#flushall}

在对组件进行更改（例如更新属性或特性）后，测试页面不会自动应用这些更改。要等待并应用更新，请调用 `await flushAll()`

__类型：__ `() => void`

##### `unmount` {#unmount}

从 DOM 中移除容器元素。

__类型：__ `() => void`

##### `styles` {#styles}

组件定义的所有样式。

__类型：__ `Record<string, string>`

##### `container` {#container}

渲染模板所在的容器元素。

__类型：__ `HTMLElement`

##### `$container` {#container-1}

作为 WebdriverIO 元素的容器元素。

__类型：__ `WebdriverIO.Element`

##### `root` {#root}

模板的根组件。

__类型：__ `HTMLElement`

##### `$root` {#root-1}

作为 WebdriverIO 元素的根组件。

__类型：__ `WebdriverIO.Element`

### `waitForChanges` {#waitforchanges}

用于等待组件准备就绪的辅助方法。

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

## 元素更新 {#element-updates}

如果你在 Stencil 组件中定义了属性或状态，则必须管理何时将这些更改应用到组件上以使其重新渲染。


## 示例 {#examples}

你可以在我们的[示例仓库](https://github.com/webdriverio/component-testing-examples/tree/main/stencil-component-starter)中找到一个完整的 Stencil WebdriverIO 组件测试套件示例。