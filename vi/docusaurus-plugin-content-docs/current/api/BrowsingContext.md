---
id: browsingContext
title: Đối tượng BrowsingContext
description: Giữ một tab, một cửa sổ hoặc một frame dưới dạng đối tượng và chạy lệnh trực tiếp trong đó mà không cần chuyển phiên sang nó.
---

Browsing context là một tab, một cửa sổ hoặc một frame mà bạn giữ dưới dạng đối tượng. Các lệnh bạn gọi trên nó sẽ chạy trong tab hoặc frame đó, trong khi phiên (session) và mọi context khác vẫn giữ nguyên vị trí. Kể từ v10, đây là cách WebdriverIO làm việc với tab, cửa sổ và frame trong một phiên WebDriver BiDi, và nó thay thế `switchWindow()` cùng `switchFrame()` trong phiên đó.

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## Lấy một browsing context {#get-a-browsing-context}

| Lời gọi | Trả về |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | Context cấp cao nhất đầu tiên của phiên, sau khi điều hướng nó. `browser.url()` luôn điều hướng context này. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | Một tab mới (`type: 'tab'`) hoặc cửa sổ mới, sau khi trang của nó đã tải xong. Phiên không chuyển sang nó. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | Mọi context cấp cao nhất đang mở (tab và cửa sổ, không bao gồm frame), ví dụ một tab do chính trang mở ra. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | Một frame của context, kể cả frame khác nguồn gốc (cross-origin) và frame lồng nhau. |

Hãy giữ đối tượng và gọi lệnh trên nó. Không có tab hoặc frame "hiện tại" nào để chuyển qua lại, vì vậy các context cũng có thể được sử dụng song song:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## Phiên WebDriver BiDi và Classic {#webdriver-bidi-and-classic-sessions}

Browsing context cần một phiên WebDriver BiDi, là mặc định kể từ v10 cho Chrome, Edge và Firefox. Trong một phiên WebDriver Classic, ví dụ với Appium hoặc Safari, chỉ có context hiện tại của phiên. Ở đó:

- `browser.url()` trả về một đối tượng thay thế cho trình duyệt. Các lệnh như `$`, `execute` hoặc `getTitle` chạy trên trình duyệt, `url`, `isFrame` và `parent` mô tả trang hiện tại, và `contextId` là `undefined`.
- `frame()`, `navigate()` và `activate()` sẽ bị từ chối (reject) và nêu tên lệnh Classic cần dùng thay thế: [`browser.switchFrame()`](/docs/api/browser/switchFrame), [`browser.url()`](/docs/api/browser/url) hoặc [`browser.switchWindow()`](/docs/api/browser/switchWindow).

Hãy kiểm tra `browser.isBidi` khi cùng một đoạn mã chạy trong cả hai loại phiên.

## Thuộc tính {#properties}

| Tên | Kiểu | Chi tiết |
| ---- | ---- | ------- |
| `contextId` | `String` | Id của browsing context WebDriver BiDi. Là `undefined` trong phiên Classic. |
| `url` | `String` | URL mà context được điều hướng tới lần gần nhất bằng `browser.url()`, `navigate()` hoặc `newWindow()`. Các điều hướng do chính trang thực hiện (liên kết, `location`, `history.pushState`) chỉ hiển thị sau khi gọi [`getUrl()`](/docs/api/browsingContext/getUrl). |
| `isFrame` | `Boolean` | `true` đối với frame, `false` đối với tab hoặc cửa sổ. |
| `parent` | `BrowsingContext \| undefined` | Đối với frame, là context mà `frame()` được gọi trên đó (hoặc frame trung gian, đối với frame lồng sâu hơn). Là `undefined` đối với tab hoặc cửa sổ. |
| `browser` | `Browser` | [Đối tượng browser](/docs/api/browser) của phiên. |
| `request` | `Request \| undefined` | Thông tin tải của lần điều hướng gần nhất qua `browser.url()` hoặc `navigate()`: URL, header, phản hồi, chuyển hướng và các request mà trang đã thực hiện. |
| `sessionId` | `String` | Id của phiên, giống như `browser.sessionId`. |
| `capabilities` | `Object` | Capabilities của phiên, giống như `browser.capabilities`. |
| `options` | `Object` | Các tùy chọn WebdriverIO, giống như `browser.options`. |
| `isBidi` | `Boolean` | Phiên có sử dụng WebDriver BiDi hay không. |
| `isMobile` | `Boolean` | Phiên có tự động hóa thiết bị di động hay không. |

## Phương thức {#methods}

### Các lệnh của browsing context {#commands-of-a-browsing-context}

Các lệnh này tác động lên context mà chúng được gọi. Mỗi lệnh có trang tham chiếu riêng.

| Lệnh | Chi tiết |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | Lấy một frame của context này dưới dạng một browsing context riêng. |
| [`navigate`](/docs/api/browsingContext/navigate) | Điều hướng context này, với các tùy chọn giống như `browser.url()`. |
| [`refresh`](/docs/api/browsingContext/refresh) | Tải lại context này. Một frame chỉ tải lại tài liệu của chính nó. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | Di chuyển trong lịch sử của tab hoặc cửa sổ này. |
| [`activate`](/docs/api/browsingContext/activate) | Đưa tab hoặc cửa sổ này lên phía trước. |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | Đóng tab hoặc cửa sổ này. |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | Đọc tiêu đề hoặc URL của tài liệu được hiển thị trong context này. |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | Trả lời hoặc đọc hộp thoại người dùng đang mở trong context này. |

### Các lệnh browser chạy trong một context {#browser-commands-that-run-in-a-context}

Đây là các [lệnh browser](/docs/api/browser) cùng tên, được áp dụng cho context này thay vì context đầu tiên của phiên. Chúng nhận cùng các đối số.

| Lệnh | Trong một browsing context |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | Tìm phần tử trong tài liệu của context này. |
| [`execute`](/docs/api/browser/execute) | Chạy một script trong tài liệu của context này. |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | Gửi input tới context này, kể cả khi nó là một tab chạy nền. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | Chụp lại context này. |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | Đọc và thay đổi cookie của phân vùng lưu trữ (storage partition) của context này. |
| [`setViewport`](/docs/api/browser/setViewport) | Thay đổi kích thước viewport của tab hoặc cửa sổ này. |
| [`addInitScript`](/docs/api/browser/addInitScript) | Chạy một script trước các script của trang, chỉ trong tab hoặc cửa sổ này. |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | Chỉ mock các request của tab hoặc cửa sổ này. Một mock sẽ kết thúc khi tab của nó đóng. `mockClearAll` và `mockRestoreAll` chỉ tác động đến các mock của tab này. |
| [`emulate`](/docs/api/browser/emulate) | Giả lập một thuộc tính thiết bị, ví dụ vị trí địa lý hoặc đồng hồ, chỉ trong tab hoặc cửa sổ này. |
| [`restore`](/docs/api/browser/restore) | Khôi phục các giả lập, giống như `browser.restore()`. |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | Giống như trên browser. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // các request của `tab` nhận phản hồi được mock, các request của `page` đi tới server
})
```

Khi một mock toàn phiên từ `browser.mock()` có cùng URL, mock của tab sẽ trả lời trong tab của nó và mock toàn phiên sẽ trả lời trong tất cả các tab khác. Điều này đúng với cả hai thứ tự tạo. Một mock của tab chỉ ghi lại request, hoặc đã dùng hết các lần gọi `once` (`respondOnce`), sẽ không chặn mock toàn phiên.

Một mock của tab có thể chờ phản hồi, ví dụ với bộ lọc `statusCode`. Trong Chrome, mock toàn phiên sẽ trả lời khi phản hồi không khớp với bộ lọc đó. Trong Firefox, một mock chờ phản hồi không thể gửi body sau khi request đã được gửi đi. Nó nhường chỗ cho mock toàn phiên trả lời sớm, và WebdriverIO ghi một cảnh báo cho mock đó. Xem [Mock nào trả lời một request](/docs/api/mock#which-mock-answers-a-request).

### Chỉ dành cho cấp cao nhất {#top-level-only}

Một frame dùng chung lịch sử, viewport, mạng và giả lập với tab của nó, vì vậy các lệnh sau sẽ bị từ chối trên frame với lỗi `` `<command>` is only available on a top-level browsing context ``. Hãy gọi chúng trên tab: `frame.parent` cho đến khi `parent` là `undefined`, hoặc context mà bạn đã gọi `frame()` trên đó.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### Không khả dụng trên browsing context {#not-available-on-a-browsing-context}

Các lệnh của phiên, như `deleteSession`, `newWindow` hoặc `browsingContexts`, chỉ có trên [đối tượng browser](/docs/api/browser). Các lệnh tùy chỉnh cũng vậy: [`addCommand`](/docs/customcommands) và `overwriteCommand` bị từ chối trên một context, hãy đăng ký chúng trên `browser`.

### Sự kiện {#events}

`on`, `once`, `off`, `emit`, `removeListener` và `removeAllListeners` đăng ký listener trên browser, vì vậy các sự kiện là sự kiện của toàn bộ phiên. Ví dụ, sự kiện [`dialog`](/docs/api/dialog) được kích hoạt cho một hộp thoại trong bất kỳ tab hoặc frame nào.

## Phần tử của browsing context {#elements-of-a-browsing-context}

Một phần tử bạn lấy thông qua một context thuộc về context đó. Các lệnh phần tử như `click`, `setValue` hoặc `getText` chạy trong tài liệu của context đó, kể cả khi nó là một tab chạy nền hoặc một frame. Chúng tuân theo đặc tả WebDriver giống như các driver, vì vậy chúng trả về cùng kết quả và cùng lỗi (ví dụ `element click intercepted`) như đối với một phần tử của trang ở phía trước. `getComputedRole` và `getComputedLabel` bị từ chối đối với phần tử của một context khác với context đầu tiên của phiên.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // kết quả: "BOTTOM"
```

## Khắc phục sự cố {#troubleshooting}

| Lỗi | Nguyên nhân và cách khắc phục |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Gọi [`frame()`](/docs/api/browsingContext/frame) trên context được trả về bởi `browser.url()` hoặc `browser.newWindow()`. |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Giữ context được trả về bởi `browser.url()` hoặc `browser.newWindow()`, hoặc tìm một context bằng `browser.browsingContexts()`. |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | Phiên là phiên Classic (ví dụ Appium hoặc Safari). Hãy dùng lệnh Classic được nêu trong thông báo. |
| `` `<command>` is only available on a top-level browsing context `` | Lệnh đã được gọi trên một frame. Hãy gọi nó trên tab của frame, xem [Chỉ dành cho cấp cao nhất](#top-level-only). |
| `` `addCommand` is only available on the browser, not on a browsing context `` | Đăng ký các lệnh tùy chỉnh trên `browser`. |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | Trang chứa frame đã điều hướng đi. Hãy lấy lại frame bằng `frame()` trên trang mới. |

## Liên quan {#related}

- [Đối tượng Browser](/docs/api/browser)
- [Chuyển đổi sang v10: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [Hộp thoại](/docs/api/dialog)