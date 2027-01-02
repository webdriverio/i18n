---
id: react
title: React
description: "Thiết lập browser runner của WebdriverIO cho dự án React với preset react và viết component test bằng Testing Library."
---

[React](https://reactjs.org/) giúp việc tạo giao diện người dùng tương tác trở nên dễ dàng. Hãy thiết kế các view đơn giản cho từng trạng thái trong ứng dụng của bạn, và React sẽ cập nhật và render hiệu quả đúng những component cần thiết khi dữ liệu của bạn thay đổi. Bạn có thể kiểm thử các component React trực tiếp trong một trình duyệt thực bằng WebdriverIO và [browser runner](/docs/runner#browser-runner) của nó.

## Thiết lập {#setup}

Để thiết lập WebdriverIO trong dự án React của bạn, hãy làm theo [hướng dẫn](/docs/component-testing#set-up) trong tài liệu về component testing của chúng tôi. Hãy đảm bảo chọn `react` làm preset trong các tùy chọn runner của bạn, ví dụ:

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

Nếu bạn đã sử dụng [Vite](https://vitejs.dev/) làm development server, bạn cũng có thể tái sử dụng cấu hình trong `vite.config.ts` bên trong cấu hình WebdriverIO của mình. Để biết thêm thông tin, hãy xem `viteConfig` trong [tùy chọn runner](/docs/runner#runner-options).

:::

Preset React yêu cầu cài đặt `@vitejs/plugin-react`. Ngoài ra, chúng tôi khuyên bạn nên sử dụng [Testing Library](https://testing-library.com/) để render component vào trang kiểm thử. Do đó, bạn sẽ cần cài đặt các dependency bổ sung sau:

```sh npm2yarn
npm install --save-dev @testing-library/react @vitejs/plugin-react
```

Sau đó, bạn có thể bắt đầu chạy kiểm thử bằng lệnh:

```sh
npx wdio run ./wdio.conf.js
```

## Viết kiểm thử {#writing-tests}

Giả sử bạn có component React sau:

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

Trong bài kiểm thử của bạn, hãy sử dụng phương thức `render` từ `@testing-library/react` để gắn component vào trang kiểm thử. Để tương tác với component, chúng tôi khuyên bạn nên sử dụng các lệnh của WebdriverIO vì chúng hoạt động gần giống với tương tác thực tế của người dùng hơn, ví dụ:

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

Bạn có thể tìm thấy ví dụ đầy đủ về một bộ component test của WebdriverIO cho React trong [kho lưu trữ ví dụ](https://github.com/webdriverio/component-testing-examples/tree/main/react-typescript-vite) của chúng tôi.