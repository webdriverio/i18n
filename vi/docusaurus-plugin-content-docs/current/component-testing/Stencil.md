---
id: stencil
title: Stencil
description: "Thiết lập trình chạy trên trình duyệt của WebdriverIO cho các component Stencil, render chúng bằng helper render và chờ cập nhật phần tử."
---

[Stencil](https://stenciljs.com/) là một thư viện để xây dựng các thư viện component có thể tái sử dụng và mở rộng. Bạn có thể kiểm thử các component Stencil trực tiếp trong một trình duyệt thực bằng WebdriverIO và [browser runner](/docs/runner#browser-runner) của nó.

## Thiết lập {#setup}

Để thiết lập WebdriverIO trong dự án Stencil của bạn, hãy làm theo [hướng dẫn](/docs/component-testing#set-up) trong tài liệu kiểm thử component của chúng tôi. Đảm bảo chọn `stencil` làm preset trong các tùy chọn runner của bạn, ví dụ:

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

Trong trường hợp bạn sử dụng Stencil với một framework như React hoặc Vue, bạn nên giữ preset dành cho các framework đó.

:::

Sau đó, bạn có thể bắt đầu chạy các bài kiểm thử bằng lệnh:

```sh
npx wdio run ./wdio.conf.ts
```

## Viết bài kiểm thử {#writing-tests}

Giả sử bạn có các component Stencil sau:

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

Trong bài kiểm thử của bạn, hãy sử dụng phương thức `render` từ `@wdio/browser-runner/stencil` để gắn component vào trang kiểm thử. Để tương tác với component, chúng tôi khuyên bạn nên sử dụng các lệnh WebdriverIO vì chúng hoạt động gần giống với tương tác thực tế của người dùng hơn, ví dụ:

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

#### Tùy chọn render {#render-options}

Phương thức `render` cung cấp các tùy chọn sau:

##### `components` {#components}

Một mảng các component cần kiểm thử. Các class component có thể được import vào file spec, sau đó tham chiếu của chúng nên được thêm vào mảng `component` để sử dụng trong suốt bài kiểm thử.

__Kiểu:__ `CustomElementConstructor[]`<br />
__Mặc định:__ `[]`

##### `flushQueue` {#flushqueue}

Nếu là `false`, không flush hàng đợi render trong lần thiết lập kiểm thử ban đầu.

__Kiểu:__ `boolean`<br />
__Mặc định:__ `true`

##### `template` {#template}

JSX ban đầu được sử dụng để tạo bài kiểm thử. Sử dụng `template` khi bạn muốn khởi tạo một component bằng các thuộc tính (property) của nó, thay vì các thuộc tính HTML. Nó sẽ render template (JSX) được chỉ định vào `document.body`.

__Kiểu:__ `JSX.Template`

##### `html` {#html}

HTML ban đầu được sử dụng để tạo bài kiểm thử. Điều này có thể hữu ích để xây dựng một tập hợp các component hoạt động cùng nhau và gán các thuộc tính HTML.

__Kiểu:__ `string`

##### `language` {#language}

Đặt thuộc tính `lang` giả lập trên `<html>`.

__Kiểu:__ `string`

##### `autoApplyChanges` {#autoapplychanges}

Theo mặc định, mọi thay đổi đối với property và thuộc tính của component phải gọi `env.waitForChanges()` để kiểm thử các cập nhật. Như một tùy chọn, `autoApplyChanges` liên tục flush hàng đợi ở chế độ nền.

__Kiểu:__ `boolean`<br />
__Mặc định:__ `false`

##### `attachStyles` {#attachstyles}

Theo mặc định, các style không được gắn vào DOM và chúng không được phản ánh trong HTML được tuần tự hóa. Đặt tùy chọn này thành `true` sẽ bao gồm các style của component trong đầu ra có thể tuần tự hóa.

__Kiểu:__ `boolean`<br />
__Mặc định:__ `false`

#### Môi trường render {#render-environment}

Phương thức `render` trả về một đối tượng môi trường cung cấp một số helper tiện ích để quản lý môi trường của component.

##### `flushAll` {#flushall}

Sau khi thực hiện thay đổi đối với một component, chẳng hạn như cập nhật một property hoặc thuộc tính, trang kiểm thử không tự động áp dụng các thay đổi đó. Để chờ và áp dụng cập nhật, hãy gọi `await flushAll()`

__Kiểu:__ `() => void`

##### `unmount` {#unmount}

Xóa phần tử container khỏi DOM.

__Kiểu:__ `() => void`

##### `styles` {#styles}

Tất cả các style được định nghĩa bởi các component.

__Kiểu:__ `Record<string, string>`

##### `container` {#container}

Phần tử container mà template đang được render vào.

__Kiểu:__ `HTMLElement`

##### `$container` {#container-1}

Phần tử container dưới dạng một phần tử WebdriverIO.

__Kiểu:__ `WebdriverIO.Element`

##### `root` {#root}

Component gốc của template.

__Kiểu:__ `HTMLElement`

##### `$root` {#root-1}

Component gốc dưới dạng một phần tử WebdriverIO.

__Kiểu:__ `WebdriverIO.Element`

### `waitForChanges` {#waitforchanges}

Phương thức helper để chờ component sẵn sàng.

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

## Cập nhật phần tử {#element-updates}

Nếu bạn định nghĩa các property hoặc state trong component Stencil, bạn phải quản lý thời điểm các thay đổi này được áp dụng để component được render lại.


## Ví dụ {#examples}

Bạn có thể tìm thấy một ví dụ đầy đủ về bộ kiểm thử component WebdriverIO cho Stencil trong [kho lưu trữ ví dụ](https://github.com/webdriverio/component-testing-examples/tree/main/stencil-component-starter) của chúng tôi.