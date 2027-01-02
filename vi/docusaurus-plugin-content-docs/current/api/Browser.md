---
id: browser
title: Đối tượng Browser
---

__Kế thừa:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

Đối tượng browser là phiên bản session mà bạn sử dụng để điều khiển trình duyệt hoặc thiết bị di động. Nếu bạn sử dụng WDIO test runner, bạn có thể truy cập phiên bản WebDriver thông qua đối tượng toàn cục `browser` hoặc `driver`, hoặc import nó bằng [`@wdio/globals`](/docs/api/globals). Nếu bạn sử dụng WebdriverIO ở chế độ standalone, đối tượng browser được trả về bởi phương thức [`remote`](/docs/api/modules#remoteoptions-modifier).

Session được khởi tạo bởi test runner. Việc kết thúc session cũng vậy, cũng được thực hiện bởi tiến trình test runner.

## Thuộc tính {#properties}

Một đối tượng browser có các thuộc tính sau:

| Tên | Kiểu | Chi tiết |
| ---- | ---- | ------- |
| `capabilities` | `Object` | Các capabilities được gán từ máy chủ từ xa.<br /><b>Ví dụ:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | Các capabilities được yêu cầu từ máy chủ từ xa.<br /><b>Ví dụ:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | Session id được gán từ máy chủ từ xa. |
| `options` | `Object` | Các [tùy chọn](/docs/configuration) WebdriverIO tùy thuộc vào cách đối tượng browser được tạo. Xem thêm về [các kiểu thiết lập](/docs/setuptypes). |
| `commandList` | `String[]` | Danh sách các lệnh được đăng ký cho phiên bản browser |
| `isChrome` | `Boolean` | Cho biết đây có phải là phiên bản Chrome hay không |
| `isFirefox` | `Boolean` | Cho biết đây có phải là phiên bản Firefox hay không |
| `isBidi` | `Boolean` | Cho biết session này có sử dụng Bidi hay không |
| `isSauce` | `Boolean` | Cho biết session này có đang chạy trên Sauce Labs hay không |
| `isMacApp` | `Boolean` | Cho biết session này có đang chạy cho một ứng dụng Mac native hay không |
| `isWindowsApp` | `Boolean` | Cho biết session này có đang chạy cho một ứng dụng Windows native hay không |
| `isMobile` | `Boolean` | Cho biết đây là một session di động. Xem thêm tại [Cờ di động](#mobile-flags). |
| `isAppium` | `Boolean` | Cho biết một session được điều khiển bởi Appium, bao gồm mọi session di động và mọi session của một Appium driver không phải di động, ví dụ như Appium driver `safari`, `gecko` hoặc `chromium`. Xem thêm tại [Cờ Appium](#appium-flag). |
| `isIOS` | `Boolean` | Cho biết đây là một session iOS. Xem thêm tại [Cờ di động](#mobile-flags). |
| `isAndroid` | `Boolean` | Cho biết đây là một session Android. Xem thêm tại [Cờ di động](#mobile-flags). |
| `isNativeContext` | `Boolean`  | Cho biết thiết bị di động có đang ở context `NATIVE_APP` hay không. Xem thêm tại [Cờ di động](#mobile-flags). |
| `mobileContext` | `string`  | Cung cấp context **hiện tại** mà driver đang ở, ví dụ `NATIVE_APP`, `WEBVIEW_<packageName>` cho Android hoặc `WEBVIEW_<pid>` cho iOS. Nó sẽ giúp tiết kiệm một lệnh WebDriver bổ sung tới `driver.getContext()`. Xem thêm tại [Cờ di động](#mobile-flags). |


## Phương thức {#methods}

Dựa trên backend tự động hóa được sử dụng cho session của bạn, WebdriverIO xác định những [Lệnh Protocol](/docs/api/protocols) nào sẽ được gắn vào [đối tượng browser](/docs/api/browser). Ví dụ, nếu bạn chạy một session tự động trong Chrome, bạn sẽ có quyền truy cập vào các lệnh dành riêng cho Chromium như [`elementHover`](/docs/api/chromium#elementhover) nhưng không có bất kỳ [lệnh Appium](/docs/api/appium) nào. Các lệnh này được gắn vào mọi session được điều khiển bởi Appium, xem [Cờ Appium](#appium-flag).

Hơn nữa, WebdriverIO cung cấp một tập hợp các phương thức tiện lợi được khuyến nghị sử dụng để tương tác với [browser](/docs/api/browser) hoặc các [phần tử](/docs/api/element) trên trang.

Ngoài ra, các lệnh sau cũng có sẵn:

| Tên | Tham số | Chi tiết |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (Kiểu: `String`)<br />- `fn` (Kiểu: `Function`)<br />- `attachToElement` (Kiểu: `boolean`) | Cho phép định nghĩa các lệnh tùy chỉnh có thể được gọi từ đối tượng browser nhằm mục đích kết hợp. Đọc thêm trong hướng dẫn [Lệnh tùy chỉnh](/docs/customcommands). |
| `overwriteCommand` | - `commandName` (Kiểu: `String`)<br />- `fn` (Kiểu: `Function`)<br />- `attachToElement` (Kiểu: `boolean`) | Cho phép ghi đè bất kỳ lệnh browser nào bằng chức năng tùy chỉnh. Hãy sử dụng cẩn thận vì nó có thể gây nhầm lẫn cho người dùng framework. Đọc thêm trong hướng dẫn [Lệnh tùy chỉnh](/docs/customcommands#overwriting-native-commands). |
| `addLocatorStrategy` | - `strategyName` (Kiểu: `String`)<br />- `fn` (Kiểu: `Function`) | Cho phép định nghĩa một chiến lược selector tùy chỉnh, đọc thêm trong hướng dẫn [Selectors](/docs/selectors#custom-selector-strategies). |

## Ghi chú {#remarks}

### Cờ di động {#mobile-flags}

Nếu bạn cần điều chỉnh bài kiểm thử dựa trên việc session của bạn có chạy trên thiết bị di động hay không, bạn có thể truy cập các cờ di động để kiểm tra.

Ví dụ, với cấu hình sau:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: \\{
        platformName: 'iOS',
        app: 'net.company.SafariLauncher',
        udid: '123123123123abc',
        deviceName: 'iPhone',
        // ...
    }
    // ...
}
```

Bạn có thể truy cập các cờ này trong bài kiểm thử của mình như sau:

```js
// Lưu ý: `driver` tương đương với đối tượng `browser` nhưng đúng hơn về mặt ngữ nghĩa
// bạn có thể chọn biến toàn cục mà bạn muốn sử dụng
console.log(driver.isMobile) // kết quả: true
console.log(driver.isIOS) // kết quả: true
console.log(driver.isAndroid) // kết quả: false
```

Điều này có thể hữu ích nếu, ví dụ, bạn muốn định nghĩa các selector trong [page objects](../pageobjects) dựa trên loại thiết bị, như thế này:

```js
// mypageobject.page.js
import Page from './page'

class LoginPage extends Page {
    // ...
    get username() {
        const selectorAndroid = 'new UiSelector().text("Cancel").className("android.widget.Button")'
        const selectorIOS = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
        const selectorType = driver.isAndroid ? 'android' : 'ios'
        const selector = driver.isAndroid ? selectorAndroid : selectorIOS
        return $(`${selectorType}=${selector}`)
    }
    // ...
}
```

Bạn cũng có thể sử dụng các cờ này để chỉ chạy một số bài kiểm thử nhất định cho những loại thiết bị nhất định:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // chỉ chạy bài kiểm thử với thiết bị Android
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Cờ Appium {#appium-flag}

Cờ `isAppium` có giá trị `true` cho mọi session được điều khiển bởi Appium. Điều này bao gồm tất cả các session di động, cũng như các session của Appium driver không tự động hóa thiết bị di động và có `isMobile` là `false`, ví dụ như Appium driver `safari`, `gecko` hoặc `chromium`:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: {
        platformName: 'mac',
        'appium:automationName': 'safari'
    }
    // ...
}
```

```js
console.log(driver.isMobile) // kết quả: false
console.log(driver.isAppium) // kết quả: true
```

WebdriverIO gắn các [lệnh Appium](/docs/api/appium) vào tất cả các session này. Nó không biết Appium driver nào hỗ trợ lệnh nào: nếu một driver không triển khai một lệnh, lệnh đó sẽ thất bại với lỗi mà driver phản hồi.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### Sự kiện {#events}
Đối tượng browser là một EventEmitter và một số sự kiện được phát ra cho các trường hợp sử dụng của bạn.

Dưới đây là danh sách các sự kiện. Lưu ý rằng đây chưa phải là danh sách đầy đủ các sự kiện có sẵn.
Hãy thoải mái đóng góp để cập nhật tài liệu bằng cách thêm mô tả về các sự kiện khác tại đây.

#### `command` {#command}

Sự kiện này được phát ra bất cứ khi nào WebdriverIO gửi một lệnh WebDriver Classic. Nó chứa các thông tin sau:

- `command`: tên lệnh, ví dụ `navigateTo`
- `method`: phương thức HTTP được sử dụng để gửi yêu cầu lệnh, ví dụ `POST`
- `endpoint`: endpoint của lệnh, ví dụ `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: payload của lệnh, ví dụ `{ url: 'https://webdriver.io' }`

#### `result` {#result}

Sự kiện này được phát ra bất cứ khi nào WebdriverIO nhận được kết quả của một lệnh WebDriver Classic. Nó chứa các thông tin giống như sự kiện `command` cùng với thông tin bổ sung sau:

- `result`: kết quả của lệnh

#### `bidiCommand` {#bidicommand}

Sự kiện này được phát ra bất cứ khi nào WebdriverIO gửi một lệnh WebDriver Bidi tới browser driver. Nó chứa thông tin về:

- `method`: phương thức lệnh WebDriver Bidi
- `params`: tham số lệnh liên quan (xem [API](/docs/api/webdriverBidi))
- `id`: id của lệnh, giống với id trong sự kiện `bidiResult` của lệnh này

#### `bidiResult` {#bidiresult}

Trong trường hợp lệnh được thực thi thành công, payload của sự kiện sẽ là:

- `type`: `success`
- `id`: id của lệnh
- `result`: kết quả của lệnh (xem [API](/docs/api/webdriverBidi))

Trong trường hợp lệnh gặp lỗi, payload của sự kiện sẽ là:

- `type`: `error`
- `id`: id của lệnh
- `error`: mã lỗi, ví dụ `invalid argument`
- `message`: chi tiết về lỗi
- `stacktrace`: một stack trace

#### `request.start` {#requeststart}
Sự kiện này được kích hoạt trước khi một yêu cầu WebDriver được gửi tới driver. Nó chứa thông tin về yêu cầu và payload của nó.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
Sự kiện này được kích hoạt khi yêu cầu tới driver nhận được phản hồi. Đối tượng sự kiện chứa nội dung phản hồi dưới dạng kết quả hoặc một lỗi nếu lệnh WebDriver thất bại.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
Sự kiện retry có thể thông báo cho bạn khi WebdriverIO cố gắng thử lại việc chạy lệnh, ví dụ do sự cố mạng. Nó chứa thông tin về lỗi gây ra việc thử lại và số lần thử lại đã được thực hiện.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
Đây là một sự kiện để đo lường các thao tác ở cấp độ WebDriver. Bất cứ khi nào WebdriverIO gửi một yêu cầu tới backend WebDriver, sự kiện này sẽ được phát ra cùng với một số thông tin hữu ích:

- `durationMillisecond`: Khoảng thời gian của yêu cầu tính bằng mili giây.
- `error`: Đối tượng lỗi nếu yêu cầu thất bại.
- `request`: Đối tượng yêu cầu. Bạn có thể tìm thấy url, method, headers, v.v.
- `retryCount`: Nếu là `0`, yêu cầu là lần thử đầu tiên. Giá trị này sẽ tăng lên khi WebDriverIO thử lại ở tầng bên dưới.
- `success`: Giá trị boolean thể hiện yêu cầu có thành công hay không. Nếu là `false`, thuộc tính `error` cũng sẽ được cung cấp.

Một ví dụ về sự kiện:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### Lệnh tùy chỉnh {#custom-commands}

Bạn có thể thiết lập các lệnh tùy chỉnh trên phạm vi browser để trừu tượng hóa các quy trình làm việc thường được sử dụng. Hãy xem hướng dẫn của chúng tôi về [Lệnh tùy chỉnh](/docs/customcommands#adding-custom-commands) để biết thêm thông tin.