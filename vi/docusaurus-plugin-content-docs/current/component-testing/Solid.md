---
id: solid
title: SolidJS
description: "Thiết lập browser runner của WebdriverIO cho dự án SolidJS với preset solid và viết các bài kiểm thử component được render vào trang."
---

[SolidJS](https://www.solidjs.com/) là một framework để xây dựng giao diện người dùng với khả năng phản ứng (reactivity) đơn giản và hiệu quả. Bạn có thể kiểm thử các component SolidJS trực tiếp trong một trình duyệt thực bằng WebdriverIO và [browser runner](/docs/runner#browser-runner) của nó.

## Cài đặt {#setup}

Để thiết lập WebdriverIO trong dự án SolidJS của bạn, hãy làm theo [hướng dẫn](/docs/component-testing#set-up) trong tài liệu kiểm thử component của chúng tôi. Hãy đảm bảo chọn `solid` làm preset trong các tùy chọn runner của bạn, ví dụ:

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

Nếu bạn đang sử dụng [Vite](https://vitejs.dev/) làm máy chủ phát triển, bạn cũng có thể tái sử dụng cấu hình trong `vite.config.ts` bên trong cấu hình WebdriverIO của mình. Để biết thêm thông tin, hãy xem `viteConfig` trong [tùy chọn runner](/docs/runner#runner-options).

:::

Preset SolidJS yêu cầu cài đặt `vite-plugin-solid`:

```sh npm2yarn
npm install --save-dev vite-plugin-solid
```

Sau đó, bạn có thể bắt đầu chạy các bài kiểm thử bằng lệnh:

```sh
npx wdio run ./wdio.conf.js
```

## Viết bài kiểm thử {#writing-tests}

Giả sử bạn có component SolidJS sau:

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

Trong bài kiểm thử của bạn, hãy sử dụng phương thức `render` từ `solid-js/web` để gắn component vào trang kiểm thử. Để tương tác với component, chúng tôi khuyên bạn nên sử dụng các lệnh WebdriverIO vì chúng hoạt động gần giống với tương tác thực tế của người dùng hơn, ví dụ:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from 'solid-js/web'

import App from './components/Component.jsx'

describe('Solid Component Testing', () => {
    /**
     * đảm bảo chúng ta render component cho mỗi bài kiểm thử trong một
     * root container mới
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

Bạn có thể tìm thấy một ví dụ đầy đủ về bộ kiểm thử component WebdriverIO cho SolidJS trong [kho lưu trữ ví dụ](https://github.com/webdriverio/component-testing-examples/tree/main/solidjs-typescript-vite) của chúng tôi.