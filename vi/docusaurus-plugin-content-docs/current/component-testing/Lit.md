---
id: lit
title: Lit
description: "Thiết lập trình chạy trình duyệt WebdriverIO cho các web component Lit và viết các bài kiểm thử truy vấn phần tử bên trong các shadow root lồng nhau."
---

Lit là một thư viện đơn giản để xây dựng các web component nhanh và nhẹ. Việc kiểm thử các web component Lit với WebdriverIO rất dễ dàng nhờ vào [bộ chọn shadow DOM](/docs/selectors#deep-selectors) của WebdriverIO, bạn có thể truy vấn các phần tử lồng nhau trong shadow root chỉ với một lệnh duy nhất.

## Thiết lập {#setup}

Để thiết lập WebdriverIO trong dự án Lit của bạn, hãy làm theo [hướng dẫn](/docs/component-testing#set-up) trong tài liệu kiểm thử component của chúng tôi. Đối với Lit, bạn không cần preset vì các web component Lit không cần chạy qua trình biên dịch, chúng là các phần mở rộng web component thuần túy.

Sau khi thiết lập xong, bạn có thể bắt đầu chạy các bài kiểm thử bằng lệnh:

```sh
npx wdio run ./wdio.conf.js
```

## Viết bài kiểm thử {#writing-tests}

Giả sử bạn có component Lit sau:

```ts title="./components/Component.ts"
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('simple-greeting')
export class SimpleGreeting extends LitElement {
    @property()
    name?: string = 'World'

    // Hiển thị giao diện người dùng như một hàm của trạng thái component
    render() {
        return html`<p>Hello, ${this.name}!</p>`
    }
}
```

Để kiểm thử component, bạn phải render nó vào trang kiểm thử trước khi bài kiểm thử bắt đầu và đảm bảo nó được dọn dẹp sau đó:

```ts title="lit.test.js"
import expect from 'expect'
import { waitFor } from '@testing-library/dom'

// import component Lit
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

Bạn có thể tìm thấy ví dụ đầy đủ về bộ kiểm thử component WebdriverIO cho Lit trong [kho lưu trữ ví dụ](https://github.com/webdriverio/component-testing-examples/tree/main/lit-typescript-vite) của chúng tôi.