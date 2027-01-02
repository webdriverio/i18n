---
id: mocking
title: Mocking
description: "Mock các hàm, module và network request trong component test của browser runner với fn, spyOn và mock từ @wdio/browser-runner."
---

Khi viết test, sớm muộn gì bạn cũng sẽ cần tạo một phiên bản "giả" của một service nội bộ — hoặc bên ngoài. Việc này thường được gọi là mocking. WebdriverIO cung cấp các hàm tiện ích để hỗ trợ bạn. Bạn có thể `import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'` để sử dụng chúng. Xem thêm thông tin về các tiện ích mocking hiện có trong [tài liệu API](/docs/api/modules#wdiobrowser-runner).

## Hàm {#functions}

Để xác thực xem một số function handler nhất định có được gọi trong component test của bạn hay không, module `@wdio/browser-runner` export các primitive mocking mà bạn có thể dùng để kiểm tra xem các hàm này đã được gọi hay chưa. Bạn có thể import các phương thức này qua:

```js
import { fn, spyOn } from '@wdio/browser-runner'
```

Bằng cách import `fn`, bạn có thể tạo một spy function (mock) để theo dõi việc thực thi của nó, và với `spyOn` bạn có thể theo dõi một phương thức trên một object đã được tạo sẵn.

<Tabs
  defaultValue="mocks"
  values={[
    {label: 'Mocks', value: 'mocks'},
    {label: 'Spies', value: 'spies'}
  ]
}>
<TabItem value="mocks">

Ví dụ đầy đủ có thể được tìm thấy trong repository [Component Testing Example](https://github.com/webdriverio/component-testing-examples/blob/main/react-typescript-vite/src/tests/LoginForm.test.tsx).

```ts
import React from 'react'
import { $, expect } from '@wdio/globals'
import { fn } from '@wdio/browser-runner'
import { Key } from 'webdriverio'
import { render } from '@testing-library/react'

import LoginForm from '../components/LoginForm'

describe('LoginForm', () => {
    it('should call onLogin handler if username and password was provided', async () => {
        const onLogin = fn()
        render(<LoginForm onLogin={onLogin} />)
        await $('input[name="username"]').setValue('testuser123')
        await $('input[name="password"]').setValue('s3cret')
        await browser.keys(Key.Enter)

        /**
         * xác minh handler đã được gọi
         */
        expect(onLogin).toBeCalledTimes(1)
        expect(onLogin).toBeCalledWith(expect.equal({
            username: 'testuser123',
            password: 's3cret'
        }))
    })
})
```

</TabItem>
<TabItem value="spies">

Ví dụ đầy đủ có thể được tìm thấy trong thư mục [examples](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio/browser-runner/lit.test.js).

```js
import { expect, $ } from '@wdio/globals'
import { spyOn } from '@wdio/browser-runner'
import { html, render } from 'lit'
import { SimpleGreeting } from './components/LitComponent.ts'

const getQuestionFn = spyOn(SimpleGreeting.prototype, 'getQuestion')

describe('Lit Component testing', () => {
    it('should render component', async () => {
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! How are you today?')
    })

    it('should render with mocked component function', async () => {
        getQuestionFn.mockReturnValue('Does this work?')
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! Does this work?')
    })
})
```

</TabItem>
</Tabs>

Ở đây WebdriverIO chỉ đơn giản re-export [`@vitest/spy`](https://www.npmjs.com/package/@vitest/spy), một triển khai spy nhẹ, tương thích với Jest, có thể được sử dụng cùng với các matcher [`expect`](/docs/api/expect-webdriverio) của WebdriverIO. Bạn có thể tìm thêm tài liệu về các mock function này trên [trang dự án Vitest](https://vitest.dev/api/mock.html).

Tất nhiên, bạn cũng có thể cài đặt và import bất kỳ framework spy nào khác, ví dụ [SinonJS](https://sinonjs.org/), miễn là nó hỗ trợ môi trường trình duyệt.

## Module {#modules}

Mock các module cục bộ hoặc theo dõi các thư viện bên thứ ba được gọi trong một đoạn code khác, cho phép bạn kiểm tra các đối số, kết quả đầu ra hoặc thậm chí khai báo lại phần triển khai của chúng.

Có hai cách để mock các hàm: hoặc tạo một mock function để sử dụng trong code test, hoặc viết một manual mock để ghi đè một dependency của module.

### Mock các file import {#mocking-file-imports}

Hãy tưởng tượng component của chúng ta đang import một phương thức tiện ích từ một file để xử lý sự kiện click.

```js title=utils.js
export function handleClick () {
    // triển khai handler
}
```

Trong component của chúng ta, click handler được sử dụng như sau:

```ts title=LitComponent.js
import { handleClick } from './utils.js'

@customElement('simple-button')
export class SimpleButton extends LitElement {
    render() {
        return html`<button @click="${handleClick}">Click me!</button>`
    }
}
```

Để mock `handleClick` từ `utils.js`, chúng ta có thể sử dụng phương thức `mock` trong test như sau:

```js title=LitComponent.test.js
import { expect, $ } from '@wdio/globals'
import { mock, fn } from '@wdio/browser-runner'
import { html, render } from 'lit'

import { SimpleButton } from './LitComponent.ts'
import { handleClick } from './utils.js'

/**
 * mock named export "handleClick" của file `utils.ts`
 */
mock('./utils.ts', () => ({
    handleClick: fn()
}))

describe('Simple Button Component Test', () => {
    it('call click handler', async () => {
        render(html`<simple-button />`, document.body)
        await $('simple-button').$('button').click()
        expect(handleClick).toHaveBeenCalledTimes(1)
    })
})
```

### Mock các dependency {#mocking-dependencies}

Giả sử chúng ta có một class lấy danh sách người dùng từ API. Class này sử dụng [`axios`](https://github.com/axios/axios) để gọi API, sau đó trả về thuộc tính data chứa tất cả người dùng:

```js title=users.js
import axios from 'axios';

class Users {
  static all() {
    return axios.get('/users.json').then(resp => resp.data)
  }
}

export default Users
```

Bây giờ, để test phương thức này mà không thực sự gọi đến API (và do đó tạo ra các test chậm và dễ hỏng), chúng ta có thể sử dụng hàm `mock(...)` để tự động mock module axios.

Sau khi mock module, chúng ta có thể cung cấp một [`mockResolvedValue`](https://vitest.dev/api/mock.html#mockresolvedvalue) cho `.get` để trả về dữ liệu mà chúng ta muốn test kiểm tra. Thực chất, chúng ta đang nói rằng chúng ta muốn `axios.get('/users.json')` trả về một response giả.

```js title=users.test.js
import axios from 'axios'; // import mock đã được định nghĩa
import { mock, fn } from '@wdio/browser-runner'

import Users from './users.js'

/**
 * mock default export của dependency `axios`
 */
mock('axios', () => ({
    default: {
        get: fn()
    }
}))

describe('User API', () => {
    it('should fetch users', async () => {
        const users = [{name: 'Bob'}]
        const resp = {data: users}
        axios.get.mockResolvedValue(resp)

        // hoặc bạn có thể sử dụng cách sau tùy vào trường hợp sử dụng:
        // axios.get.mockImplementation(() => Promise.resolve(resp))

        const data = await Users.all()
        expect(data).toEqual(users)
    })
})
```

## Mock một phần {#partials}

Có thể mock một phần của module trong khi phần còn lại của module vẫn giữ nguyên triển khai thực tế:

```js title=foo-bar-baz.js
export const foo = 'foo';
export const bar = () => 'bar';
export default () => 'baz';
```

Module gốc sẽ được truyền vào mock factory, bạn có thể sử dụng nó để, ví dụ, mock một phần của dependency:

```js
import { mock, fn } from '@wdio/browser-runner'
import defaultExport, { bar, foo } from './foo-bar-baz.js';

mock('./foo-bar-baz.js', async (originalModule) => {
    // Mock default export và named export 'foo'
    // và giữ lại named export từ module gốc
    return {
        __esModule: true,
        ...originalModule,
        default: fn(() => 'mocked baz'),
        foo: 'mocked foo',
    }
})

describe('partial mock', () => {
    it('should do a partial mock', () => {
        const defaultExportResult = defaultExport();
        expect(defaultExportResult).toBe('mocked baz');
        expect(defaultExport).toHaveBeenCalled();

        expect(foo).toBe('mocked foo');
        expect(bar()).toBe('bar');
    })
})
```

## Manual Mock {#manual-mocks}

Manual mock được định nghĩa bằng cách viết một module trong thư mục con `__mocks__/` (xem thêm tùy chọn `automockDir`). Nếu module bạn đang mock là một Node module (ví dụ: `lodash`), mock nên được đặt trong thư mục `__mocks__` và sẽ được mock tự động. Không cần phải gọi `mock('module_name')` một cách tường minh.

Các scoped module (còn được gọi là scoped package) có thể được mock bằng cách tạo một file trong cấu trúc thư mục khớp với tên của scoped module. Ví dụ, để mock một scoped module có tên `@scope/project-name`, hãy tạo một file tại `__mocks__/@scope/project-name.js`, đồng thời tạo thư mục `@scope/` tương ứng.

```
.
├── config
├── __mocks__
│   ├── axios.js
│   ├── lodash.js
│   └── @scope
│       └── project-name.js
├── node_modules
└── views
```

Khi tồn tại một manual mock cho một module nhất định, WebdriverIO sẽ sử dụng module đó khi gọi `mock('moduleName')` một cách tường minh. Tuy nhiên, khi automock được đặt là true, phần triển khai manual mock sẽ được sử dụng thay cho mock được tạo tự động, ngay cả khi `mock('moduleName')` không được gọi. Để không sử dụng hành vi này, bạn cần gọi `unmock('moduleName')` một cách tường minh trong các test cần sử dụng phần triển khai thực tế của module, ví dụ:

```js
import { unmock } from '@wdio/browser-runner'

unmock('lodash')
```

## Hoisting {#hoisting}

Để mocking hoạt động được trong trình duyệt, WebdriverIO viết lại các file test và hoist các lời gọi mock lên trên tất cả mọi thứ khác (xem thêm [bài blog này](https://www.coolcomputerclub.com/posts/jest-hoist-await/) về vấn đề hoisting trong Jest). Điều này giới hạn cách bạn có thể truyền biến vào mock resolver, ví dụ:

```js title=component.test.js
import dep from 'dependency'
const variable = 'foobar'

/**
 * ❌ cách này thất bại vì `dep` và `variable` không được định nghĩa bên trong mock resolver
 */
mock('./some/module.ts', () => ({
    exportA: dep,
    exportB: variable
}))
```

Để khắc phục điều này, bạn phải định nghĩa tất cả các biến được sử dụng bên trong resolver, ví dụ:

```js title=component.test.js
/**
 * ✔️ cách này hoạt động vì tất cả các biến đều được định nghĩa bên trong resolver
 */
mock('./some/module.ts', async () => {
    const dep = await import('dependency')
    const variable = 'foobar'

    return {
        exportA: dep,
        exportB: variable
    }
})
```

## Request {#requests}

Nếu bạn đang tìm cách mock các request của trình duyệt, ví dụ như các lời gọi API, hãy xem phần [Request Mock và Spy](/docs/mocksandspies).

Trong component test, hãy sử dụng một URL pattern tuyệt đối với protocol và hostname cố định cho `browser.mock()`, chẳng hạn như `https://api.webdriver.io/api/*`. Một pattern không có host như `*/api/*` sẽ chặn mọi request của trang, bao gồm cả lưu lượng Vite và driver của chính browser runner.

Một dấu `*` đơn cũng khớp với dấu gạch chéo. Trong một string pattern, `**` tương đương với `*`; trong một object `URLPattern`, hãy sử dụng một dấu `*` đơn. Xem [tạo một mock](/docs/mocksandspies#creating-a-mock).