---
id: svelte
title: Svelte
description: "Thiết lập WebdriverIO browser runner cho dự án Svelte với preset svelte và viết kiểm thử component bằng Testing Library."
---

[Svelte](https://svelte.dev/) là một cách tiếp cận hoàn toàn mới trong việc xây dựng giao diện người dùng. Trong khi các framework truyền thống như React và Vue thực hiện phần lớn công việc của chúng trong trình duyệt, Svelte chuyển công việc đó sang bước biên dịch diễn ra khi bạn build ứng dụng. Bạn có thể kiểm thử các component Svelte trực tiếp trong một trình duyệt thực bằng WebdriverIO và [browser runner](/docs/runner#browser-runner) của nó.

## Thiết lập {#setup}

Để thiết lập WebdriverIO trong dự án Svelte của bạn, hãy làm theo [hướng dẫn](/docs/component-testing#set-up) trong tài liệu kiểm thử component của chúng tôi. Hãy đảm bảo chọn `svelte` làm preset trong các tùy chọn runner của bạn, ví dụ:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

:::info

Nếu bạn đã sử dụng [Vite](https://vitejs.dev/) làm máy chủ phát triển, bạn cũng có thể tái sử dụng cấu hình trong `vite.config.ts` bên trong cấu hình WebdriverIO của mình. Để biết thêm thông tin, xem `viteConfig` trong [tùy chọn runner](/docs/runner#runner-options).

:::

Preset Svelte yêu cầu phải cài đặt `@sveltejs/vite-plugin-svelte`. Ngoài ra, chúng tôi khuyên bạn nên sử dụng [Testing Library](https://testing-library.com/) để render component vào trang kiểm thử. Do đó, bạn sẽ cần cài đặt các dependency bổ sung sau:

```sh npm2yarn
npm install --save-dev @testing-library/svelte @sveltejs/vite-plugin-svelte
```

Sau đó, bạn có thể bắt đầu chạy các bài kiểm thử bằng lệnh:

```sh
npx wdio run ./wdio.conf.js
```

## Viết bài kiểm thử {#writing-tests}

Giả sử bạn có component Svelte sau:

```html title="./components/Component.svelte"
<script>
    export let name

    let buttonText = 'Button'

    function handleClick() {
      buttonText = 'Button Clicked'
    }
</script>

<h1>Hello {name}!</h1>
<button on:click="{handleClick}">{buttonText}</button>
```

Trong bài kiểm thử của bạn, hãy sử dụng phương thức `render` từ `@testing-library/svelte` để gắn component vào trang kiểm thử. Để tương tác với component, chúng tôi khuyên bạn nên sử dụng các lệnh WebdriverIO vì chúng hoạt động gần giống với tương tác thực tế của người dùng hơn, ví dụ:

```ts title="svelte.test.js"
import expect from 'expect'

import { render, fireEvent, screen } from '@testing-library/svelte'
import '@testing-library/jest-dom'

import Component from './components/Component.svelte'

describe('Svelte Component Testing', () => {
    it('changes button text on click', async () => {
        render(Component, { name: 'World' })
        const button = await $('button')
        await expect(button).toHaveText('Button')
        await button.click()
        await expect(button).toHaveText('Button Clicked')
    })
})
```

Bạn có thể tìm thấy một ví dụ đầy đủ về bộ kiểm thử component WebdriverIO cho Svelte trong [kho ví dụ](https://github.com/webdriverio/component-testing-examples/tree/main/svelte-typescript-vite) của chúng tôi.