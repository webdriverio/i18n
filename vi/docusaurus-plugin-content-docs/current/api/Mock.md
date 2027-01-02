---
id: mock
title: Đối tượng Mock
description: Tìm hiểu về đối tượng mock trong WebdriverIO, bao gồm các thuộc tính, phương thức, sự kiện và thứ tự ưu tiên khi nhiều mock cùng khớp với một yêu cầu mạng.
---

Đối tượng mock là một đối tượng đại diện cho một network mock và chứa thông tin về các yêu cầu khớp với `url` và `filterOptions` đã cho. Có thể nhận được đối tượng này bằng cách sử dụng lệnh [`mock`](/docs/api/browser/mock).

:::info

Lưu ý rằng việc sử dụng lệnh `mock` yêu cầu hỗ trợ giao thức Chrome DevTools.
Hỗ trợ này có sẵn nếu bạn chạy kiểm thử cục bộ trên trình duyệt dựa trên Chromium hoặc nếu
bạn sử dụng Selenium Grid v4 trở lên. Lệnh này __không__ thể được sử dụng khi chạy
kiểm thử tự động trên đám mây. Tìm hiểu thêm trong phần [Automation Protocols](/docs/automationProtocols).

:::

Bạn có thể đọc thêm về việc mock các yêu cầu và phản hồi trong WebdriverIO trong hướng dẫn [Mocks and Spies](/docs/mocksandspies) của chúng tôi.

## Multi-remote {#multi-remote}

Trên một trình duyệt [multi-remote](/docs/multiremote), [`browser.mock()`](/docs/api/browser/mock) trả về một `MultiRemoteMock` thay vì đối tượng này. `instances` liệt kê tên các trình duyệt, và `getInstance(name)` trả về `Mock` cho trình duyệt đó. `respond()`, `restore()` và các phương thức khác bên dưới chạy trên mọi instance. `calls` nằm trên mock của từng instance: `mock.getInstance('myChromeBrowser').calls`.

`getInstance` ném ra lỗi `Multi-remote object has no instance named "<name>"` khi `name` không thuộc `instances`.

## Thuộc tính {#properties}

Một đối tượng mock chứa các thuộc tính sau:

| Tên | Kiểu | Chi tiết |
| ---- | ---- | ------- |
| `url` | `String` | Url được truyền vào lệnh mock |
| `filterOptions` | `Object` | Các tùy chọn lọc tài nguyên được truyền vào lệnh mock |
| `browser` | `Object` | [Đối tượng Browser](/docs/api/browser) được sử dụng để lấy đối tượng mock. |
| `calls` | `Object[]` | Thông tin về các yêu cầu trình duyệt khớp, chứa các thuộc tính như `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` và `body` |

## Phương thức {#methods}

Các đối tượng mock cung cấp nhiều lệnh khác nhau, được liệt kê trong phần `mock`, cho phép người dùng sửa đổi hành vi của yêu cầu hoặc phản hồi.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## Sự kiện {#events}

Đối tượng mock là một EventEmitter và một số sự kiện được phát ra để phục vụ các trường hợp sử dụng của bạn.

Dưới đây là danh sách các sự kiện.

### `request` {#request}

Sự kiện này được phát ra khi khởi chạy một yêu cầu mạng khớp với các mẫu mock. Request được truyền vào callback của sự kiện.

Giao diện Request:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

Sự kiện này được phát ra khi phản hồi mạng bị ghi đè bằng [`respond`](/docs/api/mock/respond) hoặc [`respondOnce`](/docs/api/mock/respondOnce). Response được truyền vào callback của sự kiện.

Giao diện Response:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

Sự kiện này được phát ra khi yêu cầu mạng bị hủy bằng [`abort`](/docs/api/mock/abort) hoặc [`abortOnce`](/docs/api/mock/abortOnce). Fail được truyền vào callback của sự kiện.

Giao diện Fail:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

Sự kiện này được phát ra khi có một match mới được thêm vào, trước `continue` hoặc `overwrite`. Match được truyền vào callback của sự kiện.

Giao diện Match:
```ts
interface MatchEvent {
    url: string // URL của yêu cầu (không có fragment).
    urlFragment?: string // Fragment của URL được yêu cầu, bắt đầu bằng dấu thăng, nếu có.
    method: string // Phương thức yêu cầu HTTP.
    headers: Record<string, string> // Các header của yêu cầu HTTP.
    postData?: string // Dữ liệu yêu cầu HTTP POST.
    hasPostData?: boolean // True khi yêu cầu có dữ liệu POST.
    mixedContentType?: MixedContentType // Kiểu mixed content export của yêu cầu.
    initialPriority: ResourcePriority // Độ ưu tiên của yêu cầu tài nguyên tại thời điểm yêu cầu được gửi.
    referrerPolicy: ReferrerPolicy // Chính sách referrer của yêu cầu, như được định nghĩa tại https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // Có được tải thông qua link preload hay không.
    body: string | Buffer | JsonCompatible // Nội dung phản hồi của tài nguyên thực tế.
    responseHeaders: Record<string, string> // Các header của phản hồi HTTP.
    statusCode: number // Mã trạng thái phản hồi HTTP.
    mockedResponse?: string | Buffer // Nếu mock phát ra sự kiện cũng đã sửa đổi phản hồi của nó.
}
```

### `continue` {#continue}

Sự kiện này được phát ra khi phản hồi mạng không bị ghi đè cũng không bị gián đoạn, hoặc nếu phản hồi đã được gửi bởi một mock khác. `requestId` được truyền vào callback của sự kiện.

## Mock nào trả lời một yêu cầu {#which-mock-answers-a-request}

Nhiều mock có thể khớp với một yêu cầu. Trong mỗi giai đoạn của yêu cầu (trước khi yêu cầu được gửi, và khi phản hồi bắt đầu), một mock sẽ xử lý yêu cầu đó, theo thứ tự sau:

1. Một mock có hành động (`respond`, `abort`, `request`) được ưu tiên hơn một mock chỉ cho yêu cầu đi qua, chẳng hạn như một spy hoặc một mock đã dùng hết các lệnh gọi `once` của nó.
2. Một mock của một tab hoặc của một kiểm thử song song được ưu tiên hơn một mock toàn phiên từ `browser.mock()`.
3. Mock được tạo trước sẽ thắng.

Các mock khác phát ra `continue` cho yêu cầu này. Một `abort()` nhường quyền và làm yêu cầu thất bại khi phản hồi bắt đầu sẽ phát ra `fail` thay vào đó.

Mỗi giai đoạn có mock thắng riêng, vì vậy hai mock có thể cùng xử lý một yêu cầu. Ví dụ, một ghi đè `request()` của một tab có thể thay đổi yêu cầu, và sau đó một `respond()` toàn phiên có thể thay thế phản hồi.

`browser.mock()` chỉ thay thế một mock hiện có khi định nghĩa URL và phạm vi (toàn phiên, tab hoặc kiểm thử song song) giống nhau.

Nếu một mock chờ phản hồi (ví dụ với bộ lọc `statusCode`) và phản hồi không khớp, mock tiếp theo theo thứ tự này sẽ trả lời trong Chrome. Trong Firefox, một mock chờ phản hồi không thể gửi body sau khi yêu cầu đã rời đi. Nó nhường quyền cho một mock trả lời sớm, và WebdriverIO ghi một cảnh báo cho mỗi mock như vậy.

Một mock nhường quyền trước khi yêu cầu được gửi sẽ cho phép yêu cầu đến được máy chủ. Ghi đè `request()` hoặc `redirect()` của nó không áp dụng cho yêu cầu này. Điều này cũng đúng với `abort()` và với `respond()` có `fetchResponse: false`. Khi một `respond()` như vậy trả lời tại phản hồi, nó gửi mã trạng thái 200, hoặc tùy chọn `statusCode` của nó. Trong Firefox, nó không thể gửi body tại phản hồi, vì vậy phản hồi thực sẽ được đi qua. Trong Chrome, một `abort()` toàn phiên nhường quyền cho một mock chờ phản hồi chỉ làm yêu cầu thất bại sau khi máy chủ đã trả lời, và chỉ khi phản hồi không khớp với bộ lọc của mock đó. Việc chuyển giao tương tự áp dụng giữa hai mock `browser.mock()` khi mock cũ hơn chờ phản hồi. Trong Firefox, `abort()` thắng trước khi yêu cầu được gửi.

Nếu một hàm lọc hoặc một trình xử lý sự kiện `request` của một mock khớp ném ra lỗi, WebdriverIO sẽ ghi lại lỗi và làm yêu cầu thất bại.

Thứ tự này áp dụng cho các mock của một đối tượng browser. Hai client `attach()` của cùng một phiên không chia sẻ thứ tự này: một mock của client này không nhường quyền cho một mock của client kia. Nhưng một `browser.mock()` với cùng định nghĩa URL trên một client sẽ thay thế mock của client kia, vì cả hai client sử dụng cùng một phiên.

## Ví dụ {#examples}

Lấy số lượng yêu cầu đang chờ xử lý:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // điều quan trọng là phải khớp tất cả các yêu cầu, nếu không giá trị kết quả có thể rất khó hiểu.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

Ném ra lỗi khi gặp lỗi mạng 404:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // chờ ở đây, vì một số yêu cầu có thể vẫn đang chờ xử lý
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

Xác định xem giá trị respond của mock có được sử dụng hay không:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // kích hoạt cho yêu cầu đầu tiên đến '**/foo/**'
}).on('continue', () => {
    // kích hoạt cho các yêu cầu còn lại đến '**/foo/**'
})

secondMock.on('continue', () => {
    // kích hoạt cho yêu cầu đầu tiên đến '**/foo/bar/**'
}).on('overwrite', () => {
    // kích hoạt cho các yêu cầu còn lại đến '**/foo/bar/**'
})
```

Trong ví dụ này, `firstMock` được định nghĩa trước và có một lệnh gọi `respondOnce`, vì vậy giá trị phản hồi của `secondMock` sẽ không được sử dụng cho yêu cầu đầu tiên. Sau khi `firstMock` đã sử dụng phản hồi của nó, nó chỉ cho các yêu cầu đi qua, vì vậy giá trị phản hồi của `secondMock` được sử dụng cho các yêu cầu còn lại.