---
id: multiremote
title: Multi-remote
description: "Điều khiển nhiều phiên trình duyệt hoặc thiết bị từ một bài kiểm thử duy nhất với multi-remote, ở chế độ standalone hoặc với WDIO testrunner."
---

WebdriverIO cho phép bạn chạy nhiều phiên tự động hóa trong một bài kiểm thử duy nhất. Điều này trở nên hữu ích khi bạn kiểm thử các tính năng yêu cầu nhiều người dùng (ví dụ: ứng dụng chat hoặc WebRTC).

Thay vì tạo một vài instance remote mà bạn cần thực thi các lệnh chung như [`newSession`](/docs/api/webdriver#newsession) hoặc [`url`](/docs/api/browser/url) trên từng instance, bạn có thể đơn giản tạo một instance **multi-remote** và điều khiển tất cả các trình duyệt cùng một lúc.

Để làm điều đó, chỉ cần sử dụng hàm `multiRemote()` và truyền vào một đối tượng với các tên làm khóa và `capabilities` làm giá trị. Bằng cách đặt tên cho mỗi capability, bạn có thể dễ dàng chọn và truy cập instance đó khi thực thi lệnh trên một instance duy nhất.

:::info

MultiRemote _không_ nhằm mục đích thực thi tất cả các bài kiểm thử của bạn song song.
Nó được thiết kế để giúp điều phối nhiều trình duyệt và/hoặc thiết bị di động cho các bài kiểm thử tích hợp đặc biệt (ví dụ: ứng dụng chat).

:::

Hầu hết các lệnh multi-remote trả về một mảng kết quả. Kết quả đầu tiên đại diện cho capability được định nghĩa đầu tiên trong đối tượng capability, kết quả thứ hai cho capability thứ hai, và cứ thế tiếp tục. `mock()` trả về một `MultiRemoteMock` thay vì một mảng. Xem [mock() trả về gì](#what-mock-returns).

## Sử dụng Chế độ Standalone {#using-standalone-mode}

Dưới đây là ví dụ về cách tạo một instance multi-remote ở __chế độ standalone__:

```js
import { multiRemote } from 'webdriverio'

(async () => {
    const browser = await multiRemote({
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    })

    // mở url với cả hai trình duyệt cùng một lúc
    await browser.url('http://json.org')

    // gọi các lệnh cùng một lúc
    const title = await browser.getTitle()
    expect(title).toEqual(['JSON', 'JSON'])

    // nhấp vào một phần tử cùng một lúc
    const elem = await browser.$('#someElem')
    await elem.click()

    // chỉ nhấp với một trình duyệt (Firefox)
    await elem.getInstance('myFirefoxBrowser').click()
})()
```

## Sử dụng WDIO Testrunner {#using-wdio-testrunner}

Để sử dụng multi-remote trong WDIO testrunner, chỉ cần định nghĩa đối tượng `capabilities` trong `wdio.conf.js` của bạn dưới dạng một đối tượng với tên trình duyệt làm khóa (thay vì một danh sách các capabilities):

```js
export const config = {
    // ...
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }
    // ...
}
```

Điều này sẽ tạo hai phiên WebDriver với Chrome và Firefox. Thay vì chỉ Chrome và Firefox, bạn cũng có thể khởi động hai thiết bị di động sử dụng [Appium](http://appium.io) hoặc một thiết bị di động và một trình duyệt.

Bạn cũng có thể chạy multi-remote song song bằng cách đặt đối tượng capabilities của trình duyệt vào một mảng. Hãy đảm bảo có trường `capabilities` trong mỗi trình duyệt, vì đây là cách chúng tôi phân biệt từng chế độ.

```js
export const config = {
    // ...
    capabilities: [{
        myChromeBrowser0: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser0: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }, {
        myChromeBrowser1: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser1: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }]
    // ...
}
```

Bạn thậm chí có thể khởi động một trong các [backend dịch vụ đám mây](https://webdriver.io/docs/cloudservices.html) cùng với các instance Webdriver/Appium cục bộ hoặc Selenium Standalone. WebdriverIO tự động phát hiện capabilities của backend đám mây nếu bạn chỉ định một trong các `bstack:options` ([Browserstack](https://webdriver.io/docs/browserstack-service.html)), `sauce:options` ([SauceLabs](https://webdriver.io/docs/sauce-service.html)), hoặc `tb:options` ([TestingBot](https://webdriver.io/docs/testingbot-service.html)) trong capabilities của trình duyệt.

```js
export const config = {
    // ...
    user: process.env.BROWSERSTACK_USERNAME,
    key: process.env.BROWSERSTACK_ACCESS_KEY,
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myBrowserStackFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox',
                'bstack:options': {
                    // ...
                }
            }
        }
    },
    services: [
        ['browserstack', 'selenium-standalone']
    ],
    // ...
}
```

Bất kỳ tổ hợp hệ điều hành/trình duyệt nào cũng khả thi ở đây (bao gồm cả trình duyệt di động và máy tính để bàn). Tất cả các lệnh mà bài kiểm thử của bạn gọi thông qua biến `browser` đều được thực thi song song với từng instance. Điều này giúp đơn giản hóa các bài kiểm thử tích hợp và tăng tốc độ thực thi của chúng.

Ví dụ, nếu bạn mở một URL:

```js
browser.url('https://socketio-chat-h9jt.herokuapp.com/')
```

Kết quả của mỗi lệnh sẽ là một đối tượng với tên trình duyệt làm khóa và kết quả lệnh làm giá trị, như sau:

```js
// ví dụ với wdio testrunner
await browser.url('https://www.whatismybrowser.com')

const elem = await $('.string-major')
const result = await elem.getText()

console.log(result[0]) // trả về: 'Chrome 40 on Mac OS X (Yosemite)'
console.log(result[1]) // trả về: 'Firefox 35 on Mac OS X (Yosemite)'
```

Lưu ý rằng mỗi lệnh được thực thi lần lượt từng cái một. Điều này có nghĩa là lệnh sẽ hoàn thành khi tất cả các trình duyệt đã thực thi nó. Điều này hữu ích vì nó giữ cho các hành động của trình duyệt được đồng bộ, giúp dễ hiểu hơn những gì đang diễn ra.

Đôi khi cần phải thực hiện những việc khác nhau trên mỗi trình duyệt để kiểm thử một điều gì đó. Ví dụ, nếu chúng ta muốn kiểm thử một ứng dụng chat, phải có một trình duyệt gửi tin nhắn văn bản trong khi một trình duyệt khác chờ nhận nó, sau đó chạy một assertion trên tin nhắn đó.

Khi sử dụng WDIO testrunner, nó đăng ký tên trình duyệt cùng với các instance của chúng vào phạm vi toàn cục:

```js
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser.$('#message').setValue('Hi, I am Chrome')
await myChromeBrowser.$('#send').click()

// chờ cho đến khi tin nhắn đến
await $('.messages').waitForExist()
// kiểm tra xem một trong các tin nhắn có chứa tin nhắn từ Chrome không
assert.true(
    (
        await $$('.messages').map((m) => m.getText())
    ).includes('Hi, I am Chrome')
)
```

Trong ví dụ này, instance `myFirefoxBrowser` sẽ bắt đầu chờ tin nhắn khi instance `myChromeBrowser` đã nhấp vào nút `#send`.

MultiRemote giúp việc điều khiển nhiều trình duyệt trở nên dễ dàng và thuận tiện, cho dù bạn muốn chúng làm cùng một việc song song, hay làm những việc khác nhau một cách phối hợp.

### `$` trả về gì {#what--returns}

Trên một trình duyệt multi-remote, `$`, `custom$` và `react$` trả về một `MultiRemoteElement`. Trên một phần tử multi-remote, `shadow$`, `nextElement`, `previousElement` và `parentElement` cũng trả về một `MultiRemoteElement`. Các lệnh của nó chạy trên mọi instance, và `getInstance` cho bạn phần tử của một trình duyệt.

```js
const host = await $('my-component')
const button = await host.shadow$('button')

await button.click()                                  // nhấp trên mọi trình duyệt
await button.getInstance('myChromeBrowser').click()  // chỉ nhấp trên Chrome
```

### `$$` trả về gì {#what--returns-1}

Trên một trình duyệt multi-remote, `$$` trả về một `MultiRemoteElementArray`. Mỗi mục là một `MultiRemoteElement` tác động đến mọi instance cùng lúc, và bản thân mảng mang cùng thông tin như một `ElementArray` thông thường. `custom$$`, `react$$` và, trên một phần tử multi-remote, `shadow$$` trả về cùng loại danh sách.

```js
const messages = await $$('.messages')

messages.length      // số lượng phần tử lớn nhất mà một instance tìm thấy
messages[0]          // một MultiRemoteElement, tác động đến tất cả các instance
messages.selector    // '.messages'
messages.foundWith   // '$$'
messages.parent      // trình duyệt hoặc phần tử multi-remote mà nó được lấy từ đó
messages.isMultiRemote // true, để có thể phân biệt với một ElementArray thông thường

// các hàm hỗ trợ mảng bất đồng bộ đều có sẵn, giống như trên một trình duyệt đơn lẻ
await messages.map((m) => m.getText())
await messages.filter(async (m) => await m.isDisplayed())
```

Khi các instance tìm thấy số lượng phần tử khác nhau, một mục sẽ không có phần tử cho instance tìm thấy ít hơn. Đối với instance đó, `getInstance()` sẽ ném lỗi, và một lệnh trên mục đó sẽ thất bại. Hãy sử dụng `select()` với các instance có phần tử đó. Một matcher `expect` trên toàn bộ danh sách sẽ kiểm tra từng instance với các phần tử của riêng nó:

```js
// myChromeBrowser tìm thấy 3 tin nhắn, myFirefoxBrowser tìm thấy 2
const messages = await $$('.messages')

messages.length                                       // 3
await messages[2].select('myChromeBrowser').click()  // chỉ Chrome có tin nhắn thứ ba
await expect(messages).toBeElementsArrayOfSize(expect.multiRemote({
    myChromeBrowser: 3,
    myFirefoxBrowser: 2
}))
```

:::info

Trước v10, lệnh này trả về một mảng thông thường trừ khi `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY=true` được thiết lập. Giờ đây mảng này là mặc định và biến môi trường đã bị loại bỏ. Việc truy cập theo chỉ số không thay đổi, vì vậy code chỉ đọc `elements[0]` vẫn tiếp tục hoạt động.

:::

### mock() trả về gì {#what-mock-returns}

Trên một trình duyệt multi-remote, `mock()` trả về một `MultiRemoteMock`. Nó không phải là một mảng. `respond()`, `restore()` và các phương thức mock khác chạy trên mọi instance. Các request được ghi lại nằm trên mock của từng trình duyệt, vì vậy hãy đọc chúng bằng `getInstance`:

```ts
const mock = await browser.mock('*/users/list')

mock.instances // ['myChromeBrowser', 'myFirefoxBrowser']
mock.respond([{ id: 1 }])

const chromeCalls = mock.getInstance('myChromeBrowser').calls
const firefoxCalls = mock.getInstance('myFirefoxBrowser').calls
```

`examples/bidi/multiremote-mock.js` chạy ví dụ này với hai phiên Chrome headless.

`instances` tuân theo thứ tự các mock được tạo. Sau `select()`, thứ tự đó có thể khác với `browser.instances`:

```ts
const selected = await browser.select('myFirefoxBrowser', 'myChromeBrowser').mock('*/users/list')

selected.instances // ['myFirefoxBrowser', 'myChromeBrowser']
selected.getInstance('myChromeBrowser') // mock của Chrome, bất kể thứ tự
```

`getInstance` ném lỗi `Multi-remote object has no instance named "<name>"` khi `name` không có trong `instances`.

Để chỉ mock một trình duyệt, hãy gọi `mock()` trên instance đó:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/users/list')
```

## Truy cập các instance trình duyệt bằng chuỗi thông qua đối tượng browser {#accessing-browser-instances-using-strings-via-the-browser-object}
Ngoài việc truy cập instance trình duyệt thông qua các biến toàn cục của chúng (ví dụ: `myChromeBrowser`, `myFirefoxBrowser`), bạn cũng có thể truy cập chúng thông qua đối tượng `browser`, ví dụ: `browser["myChromeBrowser"]` hoặc `browser["myFirefoxBrowser"]`. Bạn có thể lấy danh sách tất cả các instance của mình thông qua `browser.instances`. Điều này đặc biệt hữu ích khi viết các bước kiểm thử có thể tái sử dụng và có thể được thực hiện trên bất kỳ trình duyệt nào, ví dụ:

wdio.conf.js:
```js
    capabilities: {
        userA: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        userB: {
            capabilities: {
                browserName: 'chrome'
            }
        }
    }
```

File Cucumber:
    ```feature
    When User A types a message into the chat
    ```

File định nghĩa bước:
```js
When(/^User (.) types a message into the chat/, async (userId) => {
    await browser.getInstance(`user${userId}`).$('#message').setValue('Hi, I am Chrome')
    await browser.getInstance(`user${userId}`).$('#send').click()
})
```

## Assertions {#assertions}

Các matcher `expect` hỗ trợ trình duyệt, phần tử và mock multi-remote. Theo mặc định, mọi instance phải khớp với giá trị mong đợi:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle('My App')
await expect(multiRemoteBrowser.$('h1')).toHaveText('Welcome')
```

Để mong đợi một giá trị khác nhau cho mỗi instance, hãy sử dụng `expect.multiRemote()` với một giá trị cho mỗi tên instance:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle(expect.multiRemote({
    myChromeBrowser: 'My App',
    myFirefoxBrowser: expect.stringContaining('App')
}))
```

Để biết tất cả các matcher được hỗ trợ và cấu hình cần thiết, hãy xem [hướng dẫn multi-remote của expect-webdriverio](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/MultiRemote.md).

## Truy cập một instance {#accessing-one-instance}

Tên instance không phải là thuộc tính của trình duyệt multi-remote hay của một phần tử multi-remote. `browser.myChromeBrowser` và `elem.myChromeDriver` không được thiết lập. Hãy lấy phiên bằng `getInstance`, hoặc thu hẹp đối tượng multi-remote bằng `select`:

```ts
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser?.$$('button')

const myChromeElement = (await browser.$('button')).getInstance('myChromeBrowser')
await myChromeElement.click()

await browser.select('myChromeBrowser').url('https://webdriver.io')
```

Testrunner vẫn gán mỗi tên instance thành một biến toàn cục riêng khi `injectGlobals` được giữ bật, vì vậy một bài kiểm thử có thể gọi `myChromeBrowser.$('button')` mà không cần thông qua `browser`. Biến toàn cục đó là phiên đơn lẻ từ `getInstance`, không phải là một trường trên đối tượng multi-remote.