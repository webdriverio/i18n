---
id: mocksandspies
title: Mock và Spy cho Request
description: "Mock các network request và response trong bài kiểm thử với browser.mock, hủy request và kiểm tra các lần gọi bằng spy."
---

WebdriverIO có sẵn hỗ trợ sửa đổi network response, cho phép bạn tập trung kiểm thử ứng dụng frontend mà không cần thiết lập backend hay mock server. Bạn có thể định nghĩa response tùy chỉnh cho các tài nguyên web như REST API request trong bài kiểm thử và sửa đổi chúng một cách linh hoạt.

:::info

Lưu ý rằng việc sử dụng lệnh `mock` yêu cầu hỗ trợ WebDriver Bidi. Điều này thường được đáp ứng khi chạy kiểm thử cục bộ trên trình duyệt dựa trên Chromium hoặc trên Firefox, cũng như khi bạn sử dụng Selenium Grid v4 trở lên. Nếu bạn chạy kiểm thử trên cloud, hãy đảm bảo nhà cung cấp cloud của bạn hỗ trợ WebDriver Bidi.

:::

## Tạo một mock {#creating-a-mock}

Trước khi có thể sửa đổi bất kỳ response nào, bạn cần định nghĩa một mock trước. Mock này được mô tả bởi url của tài nguyên và có thể được lọc theo [request method](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) hoặc [headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers). Tài nguyên được so khớp bằng [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern), trong đó `*` khớp với bất kỳ chuỗi ký tự nào. Một url không có protocol chỉ được so khớp với path của request, vì vậy `*/users/list` khớp với path đó trên bất kỳ origin nào:

```js
// mock tất cả tài nguyên kết thúc bằng "/users/list"
const userListMock = await browser.mock('*/users/list')

// hoặc bạn có thể chỉ định mock bằng cách lọc tài nguyên theo headers hoặc
// status code, chỉ mock các request thành công tới tài nguyên json
const strictMock = await browser.mock('*', {
    // mock tất cả response json
    requestHeaders: { 'Content-Type': 'application/json' },
    // đã thành công
    statusCode: 200
})

// thay vì một chuỗi, bạn cũng có thể truyền vào một `URLPattern`; polyfill
// cũng hoạt động trong các runtime không hỗ trợ URLPattern gốc
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

Một dấu `*` đơn khớp với bất kỳ ký tự nào, bao gồm cả `/`. Trong một pattern dạng chuỗi, WebdriverIO đổi `**` thành `*`, vì vậy `'**/api/**'` tương đương với `'*/api/*'`.

Một mock thứ hai có cùng URL pattern và cùng tùy chọn lọc sẽ thay thế mock đầu tiên: WebdriverIO khôi phục mock đầu tiên, nên nó không còn thay đổi request hay ghi lại các lần gọi nữa. Để giữ cả hai mock, hãy cung cấp cho chúng các tùy chọn lọc khác nhau. Ví dụ, các chuỗi `'**/users'` và `'*/users'` là cùng một mock, trong khi `'*/users'` và `'*/users'` với `{ method: 'POST' }` là hai mock khác nhau.

:::

:::warning

WebdriverIO không thay đổi đối tượng `URLPattern`. Trong một đối tượng, hãy dùng một dấu `*` đơn: các wildcard lặp lại đứng trước phần văn bản cố định, chẳng hạn `{ pathname: '**/api/**' }`, có thể khiến việc so khớp rất chậm trên một URL dài không khớp và làm treo bài kiểm thử. Xem [issue #13548](https://github.com/webdriverio/webdriverio/issues/13548).

Trong component test, hãy dùng protocol và hostname cố định để giữ lưu lượng của runner nằm ngoài phạm vi chặn; xem [mock request trong component testing](/docs/component-testing/mocking#requests).

:::

## Chỉ định response tùy chỉnh {#specifying-custom-responses}

Sau khi đã định nghĩa một mock, bạn có thể định nghĩa response tùy chỉnh cho nó. Các response tùy chỉnh này có thể là một đối tượng để trả về JSON, một file cục bộ để trả về một fixture tùy chỉnh, hoặc một tài nguyên web để thay thế response bằng một tài nguyên từ internet.

### Mock API Request {#mocking-api-requests}

Để mock các API request mà bạn mong đợi một JSON response, tất cả những gì bạn cần làm là gọi `respond` trên đối tượng mock với một đối tượng tùy ý mà bạn muốn trả về, ví dụ:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/')

mock.respond([{
    title: 'Injected (non) completed Todo',
    order: null,
    completed: false
}, {
    title: 'Injected completed Todo',
    order: null,
    completed: true
}], {
    headers: {
        'Access-Control-Allow-Origin': '*'
    },
    fetchResponse: false
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li').map(el => el.getText()))
// kết quả: "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

Bạn cũng có thể sửa đổi response headers cũng như status code bằng cách truyền vào một số tham số mock response như sau:

```js
mock.respond({ ... }, {
    // trả về với status code 404
    statusCode: 404,
    // gộp response headers với các headers sau
    headers: { 'x-custom-header': 'foobar' }
})
```

Nếu bạn muốn mock hoàn toàn không gọi backend, bạn có thể truyền `false` cho cờ `fetchResponse`.

```js
mock.respond({ ... }, {
    // không gọi backend thực tế
    fetchResponse: false
})
```

`fetchResponse: false` không bao giờ gọi backend. Một mock được tạo với bộ lọc `statusCode` hoặc `responseHeaders` cần response đó để quyết định xem nó có khớp hay không, vì vậy `respond()` và `respondOnce()` sẽ throw lỗi nếu bạn kết hợp chúng. Hãy bỏ bộ lọc response, hoặc không đặt `fetchResponse` để mock có thể đọc response từ backend rồi thay thế nó.

Bạn nên lưu trữ các response tùy chỉnh trong các file fixture để có thể import chúng trong bài kiểm thử như sau:

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### Mock tài nguyên văn bản {#mocking-text-resources}

Nếu bạn muốn sửa đổi các tài nguyên văn bản như JavaScript, file CSS hoặc các tài nguyên dạng văn bản khác, bạn chỉ cần truyền vào một đường dẫn file và WebdriverIO sẽ thay thế tài nguyên gốc bằng nó, ví dụ:

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// hoặc trả về với JS tùy chỉnh của bạn
scriptMock.respond('alert("I am a mocked resource")')
```

### Chuyển hướng tài nguyên web {#redirect-web-resources}

Bạn cũng có thể thay thế một tài nguyên web bằng một tài nguyên web khác nếu response mong muốn của bạn đã được lưu trữ trên web. Cách này hoạt động với từng tài nguyên riêng lẻ của trang cũng như với chính trang web, ví dụ:

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // trả về "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js"
```

### Response động {#dynamic-responses}

Nếu mock response của bạn phụ thuộc vào response gốc của tài nguyên, bạn cũng có thể sửa đổi tài nguyên một cách động bằng cách truyền vào một hàm nhận response gốc làm tham số và thiết lập mock dựa trên giá trị trả về, ví dụ:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // thay thế nội dung todo bằng số thứ tự trong danh sách
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// trả về
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## Hủy mock {#aborting-mocks}

Thay vì trả về một response tùy chỉnh, bạn cũng có thể hủy request với một trong các lỗi HTTP sau:

- Failed
- Aborted
- TimedOut
- AccessDenied
- ConnectionClosed
- ConnectionReset
- ConnectionRefused
- ConnectionAborted
- ConnectionFailed
- NameNotResolved
- InternetDisconnected
- AddressUnreachable
- BlockedByClient
- BlockedByResponse

Điều này rất hữu ích nếu bạn muốn chặn các script bên thứ 3 trên trang có ảnh hưởng tiêu cực đến bài kiểm thử chức năng của bạn. Bạn có thể hủy một mock bằng cách gọi `abort` hoặc `abortOnce`, ví dụ:

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## Spy {#spies}

Mỗi mock tự động là một spy đếm số lượng request mà trình duyệt đã gửi tới tài nguyên đó. Nếu bạn không áp dụng response tùy chỉnh hoặc lý do hủy cho mock, nó sẽ tiếp tục với response mặc định mà bạn thường nhận được. Điều này cho phép bạn kiểm tra trình duyệt đã gửi request bao nhiêu lần, ví dụ tới một API endpoint nhất định.

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // trả về 0

// đăng ký người dùng
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// kiểm tra xem API request đã được gửi chưa
expect(mock.calls.length).toBe(1)

// kiểm tra response
expect(mock.calls[0].body).toEqual({ success: true })
```

Nếu bạn cần đợi cho đến khi một request khớp nhận được response, hãy dùng `mock.waitForResponse(options)`. Xem tài liệu API: [waitForResponse](/docs/api/mock/waitForResponse).

## Multi-remote {#multi-remote}

Trên một trình duyệt [multi-remote](/docs/multiremote), `mock()` trả về một `MultiRemoteMock` thay vì một `Mock`. Các phương thức như `respond()` và `restore()` chạy trên mọi instance. `waitForResponse()` đợi cho đến khi mọi instance đều có một response khớp. Các request được ghi lại vẫn nằm trên mock của trình duyệt tương ứng:

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// đăng ký người dùng trên mọi trình duyệt để mỗi session đều gửi request
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

`mock.instances` liệt kê các tên đó theo thứ tự các mock được tạo. `getInstance` throw lỗi `Multi-remote object has no instance named "<name>"` khi tên không có trong danh sách đó. Một mock được tạo từ `browser.select('myFirefoxBrowser', 'myChromeBrowser')` liệt kê Firefox trước, điều này có thể khác với `browser.instances`.

Để stub chỉ một trình duyệt, hãy gọi `mock()` trên instance đó:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```