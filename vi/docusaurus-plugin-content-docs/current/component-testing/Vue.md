---
id: vue
title: Vue.js
description: "Thiết lập browser runner của WebdriverIO cho Vue.js, viết kiểm thử component với Testing Library và kiểm thử các component bất đồng bộ cũng như ứng dụng Nuxt."
---

[Vue.js](https://vuejs.org/) là một framework dễ tiếp cận, hiệu suất cao và linh hoạt để xây dựng giao diện người dùng web. Bạn có thể kiểm thử các component Vue.js trực tiếp trong một trình duyệt thực bằng WebdriverIO và [browser runner](/docs/runner#browser-runner) của nó.

## Thiết lập {#setup}

Để thiết lập WebdriverIO trong dự án Vue.js của bạn, hãy làm theo [hướng dẫn](/docs/component-testing#set-up) trong tài liệu kiểm thử component của chúng tôi. Hãy đảm bảo chọn `vue` làm preset trong các tùy chọn runner của bạn, ví dụ:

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

Nếu bạn đang sử dụng [Vite](https://vitejs.dev/) làm máy chủ phát triển, bạn cũng có thể tái sử dụng cấu hình trong `vite.config.ts` bên trong cấu hình WebdriverIO của mình. Để biết thêm thông tin, xem `viteConfig` trong [tùy chọn runner](/docs/runner#runner-options).

:::

Preset Vue yêu cầu cài đặt `@vitejs/plugin-vue`. Ngoài ra, chúng tôi khuyên bạn nên sử dụng [Testing Library](https://testing-library.com/) để render component vào trang kiểm thử. Do đó, bạn sẽ cần cài đặt các dependency bổ sung sau:

```sh npm2yarn
npm install --save-dev @testing-library/vue @vitejs/plugin-vue
```

Sau đó, bạn có thể bắt đầu chạy kiểm thử bằng lệnh:

```sh
npx wdio run ./wdio.conf.js
```

## Viết kiểm thử {#writing-tests}

Giả sử bạn có component Vue.js sau:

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

Trong kiểm thử của bạn, hãy render component vào DOM và chạy các assertion trên nó. Chúng tôi khuyên bạn nên sử dụng [`@vue/test-utils`](https://test-utils.vuejs.org/) hoặc [`@testing-library/vue`](https://testing-library.com/docs/vue-testing-library/intro/) để gắn component vào trang kiểm thử. Để tương tác với component, hãy sử dụng các lệnh WebdriverIO vì chúng hoạt động gần giống với tương tác thực tế của người dùng hơn, ví dụ:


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
        // Phương thức render trả về một tập hợp các tiện ích để truy vấn component của bạn.
        const wrapper = mount(Component, { attachTo: document.body })
        expect(wrapper.text()).toContain('Times clicked: 0')

        const button = await $('aria/increment')

        // Gửi một sự kiện click gốc tới phần tử button.
        await button.click()
        await button.click()

        expect(wrapper.text()).toContain('Times clicked: 2')
        await expect($('p=Times clicked: 2')).toExist() // cùng assertion với WebdriverIO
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
        // Phương thức render trả về một tập hợp các tiện ích để truy vấn component của bạn.
        const { getByText } = render(Component)

        // getByText trả về node khớp đầu tiên với văn bản được cung cấp, và
        // ném lỗi nếu không có phần tử nào khớp hoặc nếu tìm thấy nhiều hơn một phần tử khớp.
        getByText('Times clicked: 0')

        const button = await $(getByText('increment'))

        // Gửi một sự kiện click gốc tới phần tử button.
        await button.click()
        await button.click()

        getByText('Times clicked: 2') // assert với Testing Library
        await expect($('p=Times clicked: 2')).toExist() // assert với WebdriverIO
    })
})
```

</TabItem>
</Tabs>

Bạn có thể tìm thấy ví dụ đầy đủ về bộ kiểm thử component WebdriverIO cho Vue.js trong [kho ví dụ](https://github.com/webdriverio/component-testing-examples/tree/main/vue-typescript-vite) của chúng tôi.

## Kiểm thử component bất đồng bộ trong Vue3 {#testing-async-components-in-vue3}

Nếu bạn đang sử dụng Vue v3 và kiểm thử các [component bất đồng bộ](https://vuejs.org/guide/built-ins/suspense.html#async-setup) như sau:

```vue
<script setup>
const res = await fetch(...)
const posts = await res.json()
</script>

<template>
  {{ posts }}
</template>
```

Chúng tôi khuyên bạn nên sử dụng [`@vue/test-utils`](https://www.npmjs.com/package/@vue/test-utils) cùng một suspense wrapper nhỏ để render component. Đáng tiếc là [`@testing-library/vue`](https://github.com/testing-library/vue-testing-library/issues/230) hiện chưa hỗ trợ điều này. Hãy tạo một tệp `helper.ts` với nội dung sau:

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

Sau đó import và kiểm thử component như sau:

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

## Kiểm thử component Vue trong Nuxt {#testing-vue-components-in-nuxt}

Nếu bạn đang sử dụng web framework [Nuxt](https://nuxt.com/), WebdriverIO sẽ tự động bật tính năng [auto-import](https://nuxt.com/docs/guide/concepts/auto-imports) và giúp việc kiểm thử các component Vue và các trang Nuxt trở nên dễ dàng. Tuy nhiên, bất kỳ [module Nuxt](https://nuxt.com/modules) nào mà bạn có thể định nghĩa trong cấu hình và yêu cầu ngữ cảnh của ứng dụng Nuxt đều không thể được hỗ trợ.

__Lý do là:__
- WebdriverIO không thể khởi tạo một ứng dụng Nuxt chỉ trong môi trường trình duyệt
- Việc để các kiểm thử component phụ thuộc quá nhiều vào môi trường Nuxt sẽ tạo ra sự phức tạp, và chúng tôi khuyên bạn nên chạy các kiểm thử này dưới dạng kiểm thử e2e

:::info

WebdriverIO cũng cung cấp một service để chạy kiểm thử e2e trên các ứng dụng Nuxt, xem [`webdriverio-community/wdio-nuxt-service`](https://github.com/webdriverio-community/wdio-nuxt-service) để biết thêm thông tin.

:::

### Mock các composable tích hợp sẵn {#mocking-built-in-composables}

Trong trường hợp component của bạn sử dụng một composable gốc của Nuxt, ví dụ [`useNuxtData`](https://nuxt.com/docs/api/composables/use-nuxt-data), WebdriverIO sẽ tự động mock các hàm này và cho phép bạn thay đổi hành vi của chúng hoặc assert với chúng, ví dụ:

```ts
import { mocked } from '@wdio/browser-runner'

// ví dụ: component của bạn gọi `useNuxtData` theo cách sau
// `const { data: posts } = useNuxtData('posts')`
// trong kiểm thử, bạn có thể assert với nó
expect(useNuxtData).toBeCalledWith('posts')
// và thay đổi hành vi của chúng
mocked(useNuxtData).mockReturnValue({
    data: [...]
})
```

### Xử lý composable của bên thứ ba {#handling-3rd-party-composables}

Tất cả các [module bên thứ ba](https://nuxt.com/modules) có thể tăng cường sức mạnh cho dự án Nuxt của bạn đều không thể được mock tự động. Trong những trường hợp đó, bạn cần mock chúng thủ công, ví dụ: giả sử ứng dụng của bạn sử dụng plugin module [Supabase](https://nuxt.com/modules/supabase):

```js title=""
export default defineNuxtConfig({
  modules: [
    "@nuxtjs/supabase",
    // ...
  ],
  // ...
});
```

và bạn tạo một instance của Supabase ở đâu đó trong các composable của mình, ví dụ:

```ts
const superbase = useSupabaseClient()
```

kiểm thử sẽ thất bại do:

```
ReferenceError: useSupabaseClient is not defined
```

Ở đây, chúng tôi khuyên bạn nên mock toàn bộ module sử dụng hàm `useSupabaseClient` hoặc tạo một biến toàn cục để mock hàm này, ví dụ:

```ts
import { fn } from '@wdio/browser-runner'
globalThis.useSupabaseClient = fn().mockReturnValue({})
```