---
id: vue
title: Vue.js
description: "为 Vue.js 设置 WebdriverIO 浏览器运行器，使用 Testing Library 编写组件测试，并测试异步组件和 Nuxt 应用。"
---

[Vue.js](https://vuejs.org/) 是一个易学易用、性能出色且适用场景丰富的 Web 用户界面构建框架。你可以使用 WebdriverIO 及其[浏览器运行器](/docs/runner#browser-runner)直接在真实浏览器中测试 Vue.js 组件。

## 设置 {#setup}

要在你的 Vue.js 项目中设置 WebdriverIO，请按照我们组件测试文档中的[说明](/docs/component-testing#set-up)进行操作。请确保在运行器选项中选择 `vue` 作为预设，例如：

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'vue'
    }],
    // ...
}
```

:::info

如果你已经在使用 [Vite](https://vitejs.dev/) 作为开发服务器，你也可以在 WebdriverIO 配置中直接复用 `vite.config.ts` 中的配置。更多信息，请参阅[运行器选项](/docs/runner#runner-options)中的 `viteConfig`。

:::

Vue 预设需要安装 `@vitejs/plugin-vue`。此外，我们建议使用 [Testing Library](https://testing-library.com/) 将组件渲染到测试页面中。因此，你需要安装以下额外依赖：

```sh npm2yarn
npm install --save-dev @testing-library/vue @vitejs/plugin-vue
```

然后你可以通过运行以下命令来启动测试：

```sh
npx wdio run ./wdio.conf.js
```

## 编写测试 {#writing-tests}

假设你有以下 Vue.js 组件：

```tsx title="./components/Component.vue"
<template>
    <div>
        <p>Times clicked: {{ count }}</p>
        <button @click="increment">increment</button>
    </div>
</template>

<script>
export default {
    data: () => ({
        count: 0,
    }),

    methods: {
        increment() {
            this.count++
        },
    },
}
</script>
```

在测试中，将组件渲染到 DOM 中并对其运行断言。我们建议使用 [`@vue/test-utils`](https://test-utils.vuejs.org/) 或 [`@testing-library/vue`](https://testing-library.com/docs/vue-testing-library/intro/) 将组件挂载到测试页面。要与组件进行交互，请使用 WebdriverIO 命令，因为它们的行为更接近真实的用户交互，例如：


<Tabs
  defaultValue="utils"
  values={[
    {label: '@vue/test-utils', value: 'utils'},
    {label: '@testing-library/vue', value: 'testinglib'}
 ]
}>
<TabItem value="utils">

```ts title="vue.test.js"
import { $, expect } from '@wdio/globals'
import { mount } from '@vue/test-utils'
import Component from './components/Component.vue'

describe('Vue Component Testing', () => {
    it('increments value on click', async () => {
        // render 方法返回一组用于查询组件的工具函数。
        const wrapper = mount(Component, { attachTo: document.body })
        expect(wrapper.text()).toContain('Times clicked: 0')

        const button = await $('aria/increment')

        // 向按钮元素派发一个原生点击事件。
        await button.click()
        await button.click()

        expect(wrapper.text()).toContain('Times clicked: 2')
        await expect($('p=Times clicked: 2')).toExist() // 使用 WebdriverIO 进行相同的断言
    })
})
```

</TabItem>
<TabItem value="testinglib">

```ts title="vue.test.js"
import { $, expect } from '@wdio/globals'
import { render } from '@testing-library/vue'
import Component from './components/Component.vue'

describe('Vue Component Testing', () => {
    it('increments value on click', async () => {
        // render 方法返回一组用于查询组件的工具函数。
        const { getByText } = render(Component)

        // getByText 返回与所提供文本匹配的第一个节点，
        // 如果没有匹配的元素或找到多个匹配项，则抛出错误。
        getByText('Times clicked: 0')

        const button = await $(getByText('increment'))

        // 向按钮元素派发一个原生点击事件。
        await button.click()
        await button.click()

        getByText('Times clicked: 2') // 使用 Testing Library 断言
        await expect($('p=Times clicked: 2')).toExist() // 使用 WebdriverIO 断言
    })
})
```

</TabItem>
</Tabs>

你可以在我们的[示例仓库](https://github.com/webdriverio/component-testing-examples/tree/main/vue-typescript-vite)中找到 Vue.js 的 WebdriverIO 组件测试套件的完整示例。

## 在 Vue3 中测试异步组件 {#testing-async-components-in-vue3}

如果你使用的是 Vue v3，并且要测试如下所示的[异步组件](https://vuejs.org/guide/built-ins/suspense.html#async-setup)：

```vue
<script setup>
const res = await fetch(...)
const posts = await res.json()
</script>

<template>
  {{ posts }}
</template>
```

我们建议使用 [`@vue/test-utils`](https://www.npmjs.com/package/@vue/test-utils) 和一个小型 suspense 包装器来渲染组件。遗憾的是，[`@testing-library/vue`](https://github.com/testing-library/vue-testing-library/issues/230) 目前尚不支持此功能。创建一个包含以下内容的 `helper.ts` 文件：

```ts
import { mount, type VueWrapper as VueWrapperImport } from '@vue/test-utils'
import { Suspense } from 'vue'

export type VueWrapper = VueWrapperImport<any>
const scheduler = typeof setImmediate === 'function' ? setImmediate : setTimeout

export function flushPromises(): Promise<void> {
  return new Promise((resolve) => {
    scheduler(resolve, 0)
  })
}

export function wrapInSuspense(
  component: ReturnType<typeof defineComponent>,
  { props }: { props: object },
): ReturnType<typeof defineComponent> {
  return defineComponent({
    render() {
      return h(
        'div',
        { id: 'root' },
        h(Suspense, null, {
          default() {
            return h(component, props)
          },
          fallback: h('div', 'fallback'),
        }),
      )
    },
  })
}

export function renderAsyncComponent(vueComponent: ReturnType<typeof defineComponent>, props: object): VueWrapper{
    const component = wrapInSuspense(vueComponent, { props })
    return mount(component, { attachTo: document.body })
}
```

然后按如下方式导入并测试组件：

```ts
import { $, expect } from '@wdio/globals'

import { renderAsyncComponent, flushPromises, type VueWrapper } from './helpers.js'
import AsyncComponent from '/components/SomeAsyncComponent.vue'

describe('Testing Async Components', () => {
    let wrapper: VueWrapper

    it('should display component correctly', async () => {
        const props = {}
        wrapper = renderAsyncComponent(AsyncComponent, { props })
        await flushPromises()
        await expect($('...')).toBePresent()
    })

    afterEach(() => {
        wrapper.unmount()
    })
})
```

## 在 Nuxt 中测试 Vue 组件 {#testing-vue-components-in-nuxt}

如果你使用的是 Web 框架 [Nuxt](https://nuxt.com/)，WebdriverIO 将自动启用[自动导入](https://nuxt.com/docs/guide/concepts/auto-imports)功能，让测试 Vue 组件和 Nuxt 页面变得简单。但是，你在配置中定义的、需要 Nuxt 应用上下文的 [Nuxt 模块](https://nuxt.com/modules)均无法得到支持。

__原因如下：__
- WebdriverIO 无法仅在浏览器环境中启动 Nuxt 应用
- 让组件测试过度依赖 Nuxt 环境会增加复杂性，我们建议将这些测试作为 e2e 测试运行

:::info

WebdriverIO 还提供了一个用于在 Nuxt 应用上运行 e2e 测试的服务，详情请参阅 [`webdriverio-community/wdio-nuxt-service`](https://github.com/webdriverio-community/wdio-nuxt-service)。

:::

### 模拟内置组合式函数 {#mocking-built-in-composables}

如果你的组件使用了原生 Nuxt 组合式函数，例如 [`useNuxtData`](https://nuxt.com/docs/api/composables/use-nuxt-data)，WebdriverIO 会自动模拟这些函数，并允许你修改它们的行为或对其进行断言，例如：

```ts
import { mocked } from '@wdio/browser-runner'

// 例如，你的组件以如下方式调用 `useNuxtData`
// `const { data: posts } = useNuxtData('posts')`
// 在测试中你可以对其进行断言
expect(useNuxtData).toBeCalledWith('posts')
// 并修改它们的行为
mocked(useNuxtData).mockReturnValue({
    data: [...]
})
```

### 处理第三方组合式函数 {#handling-3rd-party-composables}

所有能够增强 Nuxt 项目功能的[第三方模块](https://nuxt.com/modules)都无法被自动模拟。在这些情况下，你需要手动模拟它们，例如，假设你的应用使用了 [Supabase](https://nuxt.com/modules/supabase) 模块插件：

```js title=""
export default defineNuxtConfig({
  modules: [
    "@nuxtjs/supabase",
    // ...
  ],
  // ...
});
```

并且你在某个组合式函数中创建了 Supabase 实例，例如：

```ts
const superbase = useSupabaseClient()
```

测试将因以下错误而失败：

```
ReferenceError: useSupabaseClient is not defined
```

这里，我们建议要么模拟使用 `useSupabaseClient` 函数的整个模块，要么创建一个模拟该函数的全局变量，例如：

```ts
import { fn } from '@wdio/browser-runner'
globalThis.useSupabaseClient = fn().mockReturnValue({})
```