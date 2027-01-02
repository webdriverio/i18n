---
id: timeouts
title: Thời gian chờ
description: "Cấu hình thời gian chờ của phiên WebDriver, thời gian chờ waitfor của WebdriverIO và thời gian chờ của framework kiểm thử để giữ cho các bài kiểm thử ổn định."
---

Mỗi lệnh trong WebdriverIO là một thao tác bất đồng bộ. Một yêu cầu được gửi đến máy chủ Selenium (hoặc một dịch vụ đám mây như [Sauce Labs](https://saucelabs.com)), và phản hồi của nó chứa kết quả khi hành động đã hoàn tất hoặc thất bại.

Do đó, thời gian là một thành phần quan trọng trong toàn bộ quá trình kiểm thử. Khi một hành động nhất định phụ thuộc vào trạng thái của một hành động khác, bạn cần đảm bảo rằng chúng được thực thi theo đúng thứ tự. Thời gian chờ (timeout) đóng vai trò quan trọng khi xử lý những vấn đề này.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## Thời gian chờ của WebDriver {#webdriver-timeouts}

### Thời gian chờ script của phiên {#session-script-timeout}

Một phiên có một thời gian chờ script của phiên (session script timeout) đi kèm, chỉ định thời gian chờ để các script bất đồng bộ chạy. Trừ khi có quy định khác, giá trị này là 30 giây. Bạn có thể đặt thời gian chờ này như sau:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### Thời gian chờ tải trang của phiên {#session-page-load-timeout}

Một phiên có một thời gian chờ tải trang của phiên (session page load timeout) đi kèm, chỉ định thời gian chờ để việc tải trang hoàn tất. Trừ khi có quy định khác, giá trị này là 300.000 mili giây.

Bạn có thể đặt thời gian chờ này như sau:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` là tên trong [timeouts](https://www.w3.org/TR/webdriver/#set-timeouts) của WebDriver. WebdriverIO v10 chỉ chấp nhận khóa đó.

### Thời gian chờ ngầm định của phiên {#session-implicit-wait-timeout}

Một phiên có một thời gian chờ ngầm định của phiên (session implicit wait timeout) đi kèm. Giá trị này chỉ định thời gian chờ cho chiến lược định vị phần tử ngầm định khi định vị phần tử bằng các lệnh [`findElement`](/docs/api/webdriver#findelement) hoặc [`findElements`](/docs/api/webdriver#findelements) (lần lượt là [`$`](/docs/api/browser/$) hoặc [`$$`](/docs/api/browser/$$), khi chạy WebdriverIO có hoặc không có WDIO testrunner). Trừ khi có quy định khác, giá trị này là 0 mili giây.

Bạn có thể đặt thời gian chờ này bằng cách:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## Thời gian chờ liên quan đến WebdriverIO {#webdriverio-related-timeouts}

### Thời gian chờ `WaitFor*` {#waitfor-timeout}

WebdriverIO cung cấp nhiều lệnh để chờ các phần tử đạt đến một trạng thái nhất định (ví dụ: được bật, hiển thị, tồn tại). Các lệnh này nhận một đối số selector và một số thời gian chờ, xác định thời gian mà phiên bản cần chờ để phần tử đó đạt đến trạng thái. Tùy chọn `waitforTimeout` cho phép bạn đặt thời gian chờ chung cho tất cả các lệnh `waitFor*`, nhờ đó bạn không cần phải đặt cùng một thời gian chờ lặp đi lặp lại. _(Lưu ý chữ `f` viết thường!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

Trong các bài kiểm thử của bạn, giờ đây bạn có thể làm như sau:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// you can also overwrite the default timeout if needed
await myElem.waitForDisplayed({ timeout: 10000 })
```

### Một phần tử đã bị trang xóa {#an-element-that-the-page-removed}

Khi trang xóa hoặc hiển thị lại một phần tử, WebdriverIO tìm lại phần tử đó bằng selector của nó và chờ tối đa `waitforTimeout`. Nếu phần tử có ở đó, lệnh sẽ chạy trên phần tử đó. Nếu không, lệnh sẽ thất bại với:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (một mục của `$$()`: `… "<selector>" at index <n> …`; một phần tử cha đã bị xóa: thông báo sẽ nói về phần tử cha)
- `cause`: lỗi stale element reference của driver

`waitUntil` và `waitForEnabled` thất bại với lỗi riêng của chúng, có lỗi này làm `cause`. `isDisplayed` và `isExisting` của phần tử đã bị xóa không chờ: chúng trả về `false`. Đối với phần tử con của một phần tử cha đã bị xóa, chúng sẽ chờ và thất bại với lỗi này.

```ts title="test/specs/removed.e2e.ts"
import { $, browser, expect } from '@wdio/globals'

describe('a removed element', () => {
    it('gives the error of an element that was not found again', async () => {
        await browser.url('https://webdriver.io')
        const title = await $('h1')
        await browser.execute(() => document.querySelectorAll('h1').forEach((h1) => h1.remove()))

        const error = await title.getText().then(() => null, (err: Error) => err)
        expect(error?.message).toContain('because element wasn\'t found')
    })
})
```

## Thời gian chờ liên quan đến framework {#framework-related-timeouts}

Framework kiểm thử mà bạn đang sử dụng cùng WebdriverIO phải xử lý thời gian chờ, đặc biệt là vì mọi thứ đều bất đồng bộ. Nó đảm bảo rằng quá trình kiểm thử không bị treo nếu có sự cố xảy ra.

Theo mặc định, thời gian chờ là 10 giây, nghĩa là một bài kiểm thử đơn lẻ không được kéo dài hơn khoảng thời gian đó.

Một bài kiểm thử đơn lẻ trong Mocha trông như sau:

```js
it('should login into the application', async () => {
    await browser.url('/login')

    const form = await $('form')
    const username = await $('#username')
    const password = await $('#password')

    await username.setValue('userXY')
    await password.setValue('******')
    await form.submit()

    expect(await browser.getTitle()).to.be.equal('Admin Area')
})
```

Trong Cucumber, thời gian chờ áp dụng cho một step definition đơn lẻ. Tuy nhiên, nếu bạn muốn tăng thời gian chờ vì bài kiểm thử của bạn mất nhiều thời gian hơn giá trị mặc định, bạn cần đặt nó trong các tùy chọn của framework.

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'}
  ]
}>
<TabItem value="mocha">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'mocha',
    mochaOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="jasmine">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'jasmine',
    jasmineOpts: {
        defaultTimeoutInterval: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="cucumber">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'cucumber',
    cucumberOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
</Tabs>

### Thời gian chờ của Mocha và các hook của WebdriverIO {#mocha-timeouts-and-the-webdriverio-hooks}

Một bài kiểm thử hoặc hook của Mocha có thể thay đổi thời gian chờ của chính nó bằng `this.timeout(ms)`. Hãy dùng `function`, không dùng arrow function, để có được `this`. WebdriverIO theo dõi thay đổi này, kể cả `this.timeout(0)`, lệnh này sẽ tắt thời gian chờ. Với `mochaOpts.parallelMode`, chỉ `mochaOpts.timeout` được áp dụng: `this.timeout()` trong một bài kiểm thử hoặc hook sẽ ném lỗi, và thời gian chờ của một suite hoặc của `it(...).timeout()` sẽ bị bỏ qua, kèm theo một cảnh báo. Xem [Kiểm thử song song trong một tệp Spec](./ParallelTests.md#hooks-and-timeouts).

Thời gian chờ của một bài kiểm thử bao gồm thời gian của hook `beforeTest` của nó, vì Mocha bắt đầu bộ đếm thời gian trước hook. Với [tùy chọn retry](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) của WebdriverIO, tất cả các lần thử của một bài kiểm thử dùng chung một thời gian chờ.

Khi một bài kiểm thử hoặc hook hết thời gian chờ, WebdriverIO chạy `afterTest` (hoặc `afterHook`) trước khi Mocha bắt đầu bài kiểm thử tiếp theo, để hook đó không thể chạy cùng lúc với bài kiểm thử tiếp theo. Mocha chờ các hook này tối đa thêm một khoảng thời gian chờ nữa của bài kiểm thử.