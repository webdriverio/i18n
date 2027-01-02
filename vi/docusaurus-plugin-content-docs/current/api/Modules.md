---
id: modules
title: Mô-đun
description: Tài liệu về các mô-đun mà WebdriverIO xuất bản lên NPM, giúp bạn xây dựng framework tự động hóa của riêng mình.
---

WebdriverIO xuất bản nhiều mô-đun lên NPM và các registry khác mà bạn có thể sử dụng để xây dựng framework tự động hóa của riêng mình. Xem thêm tài liệu về các kiểu thiết lập WebdriverIO [tại đây](/docs/setuptypes).

## `webdriver` và `devtools` {#webdriver-and-devtools}

Các gói giao thức ([`webdriver`](https://www.npmjs.com/package/webdriver) và [`devtools`](https://www.npmjs.com/package/devtools)) cung cấp một class với các hàm tĩnh sau đây cho phép bạn khởi tạo phiên:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

Bắt đầu một phiên mới với các capabilities cụ thể. Dựa trên phản hồi của phiên, các lệnh từ các giao thức khác nhau sẽ được cung cấp.

##### Tham số {#paramaters}

- `options`: [Tùy chọn WebDriver](/docs/configuration#webdriver-options)
- `modifier`: hàm cho phép sửa đổi instance của client trước khi nó được trả về
- `userPrototype`: đối tượng thuộc tính cho phép mở rộng prototype của instance
- `customCommandWrapper`: hàm cho phép bao bọc chức năng xung quanh các lệnh gọi hàm

##### Giá trị trả về {#returns}

- Đối tượng [Browser](/docs/api/browser)

##### Ví dụ {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

Gắn vào một phiên WebDriver hoặc DevTools đang chạy.

##### Tham số {#paramaters-1}

- `attachInstance`: instance để gắn phiên vào hoặc ít nhất là một đối tượng có thuộc tính `sessionId` (ví dụ: `{ sessionId: 'xxx' }`)
- `modifier`: hàm cho phép sửa đổi instance của client trước khi nó được trả về
- `userPrototype`: đối tượng thuộc tính cho phép mở rộng prototype của instance
- `customCommandWrapper`: hàm cho phép bao bọc chức năng xung quanh các lệnh gọi hàm

##### Giá trị trả về {#returns-1}

- Đối tượng [Browser](/docs/api/browser)

##### Ví dụ {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

Tải lại một phiên dựa trên instance được cung cấp.

##### Tham số {#paramaters-2}

- `instance`: instance của gói cần tải lại

##### Ví dụ {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

Tương tự như các gói giao thức (`webdriver` và `devtools`), bạn cũng có thể sử dụng các API của gói WebdriverIO để quản lý phiên. Các API có thể được import bằng `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` và bao gồm các chức năng sau:

#### `remote(options, modifier)` {#remoteoptions-modifier}

Bắt đầu một phiên WebdriverIO. Instance chứa tất cả các lệnh giống như gói giao thức nhưng có thêm các hàm bậc cao hơn, xem [tài liệu API](/docs/api).

##### Tham số {#paramaters-3}

- `options`: [Tùy chọn WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: hàm cho phép sửa đổi instance của client trước khi nó được trả về

##### Giá trị trả về {#returns-2}

- Đối tượng [Browser](/docs/api/browser)

##### Ví dụ {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

Gắn vào một phiên WebdriverIO đang chạy.

##### Tham số {#paramaters-4}

- `attachOptions`: instance để gắn phiên vào hoặc ít nhất là một đối tượng có thuộc tính `sessionId` (ví dụ: `{ sessionId: 'xxx' }`)

##### Giá trị trả về {#returns-3}

- Đối tượng [Browser](/docs/api/browser)

##### Ví dụ {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

Khởi tạo một instance multi-remote cho phép bạn điều khiển nhiều phiên trong một instance duy nhất. Hãy xem [các ví dụ multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) của chúng tôi để biết các trường hợp sử dụng cụ thể.

##### Tham số {#paramaters-5}

- `multiRemoteOptions`: một đối tượng với các khóa đại diện cho tên trình duyệt và [Tùy chọn WebdriverIO](/docs/configuration#webdriverio) của chúng.

##### Giá trị trả về {#returns-4}

- Đối tượng [Browser](/docs/api/browser)

##### Ví dụ {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// returns ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

Gắn một instance multi-remote vào các phiên đang chạy, ví dụ để tái sử dụng các phiên của một lệnh gọi `multiRemote` trước đó. Nếu một instance không gắn được, hàm sẽ reject với lỗi đó và các phiên vẫn được giữ mở: chúng thuộc về bên gọi. Các instance đã gắn thành công sẽ đóng kết nối WebDriver Bidi của chúng.

##### Tham số {#paramaters-6}

- `attachOptions`: một đối tượng với các khóa đại diện cho tên trình duyệt và các tùy chọn [`attach`](#attachattachoptions) của phiên tương ứng (ít nhất là `sessionId`)
- `automationProtocol` (tùy chọn): giao thức tự động hóa của instance multi-remote, giống như với `multiRemote`

##### Giá trị trả về {#returns-5}

- Đối tượng [Browser](/docs/api/browser) chứa các instance đã được gắn, theo thứ tự của `attachOptions`

##### Ví dụ {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

Một đối tượng chứa các hằng số ký tự đặc biệt để sử dụng với lệnh [`browser.keys`](/docs/api/browser/keys). Các hằng số này đại diện cho các phím đặc biệt có thể được gửi đến trình duyệt, chẳng hạn như `Enter`, `Tab`, `Escape`, các phím mũi tên, các phím chức năng, và nhiều phím khác.

##### Ví dụ {#example-7}

```js
import { Key } from 'webdriverio'

// Nhấn phím Enter
await browser.keys(Key.Enter)

// Dùng Ctrl+A để chọn tất cả (hoạt động trên nhiều nền tảng)
await browser.keys([Key.Ctrl, 'a'])

// Điều hướng bằng các phím mũi tên
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### Các phím có sẵn {#available-keys}

Các phím đặc biệt sau đây có sẵn thông qua đối tượng `Key`:

**Phím bổ trợ:**

| Hằng số | Mô tả |
|----------|-------------|
| `Key.Ctrl` | Phím control đa nền tảng (Command trên Mac, Control trên Windows/Linux) |
| `Key.Control` | Phím Control |
| `Key.Shift` | Phím Shift |
| `Key.Alt` | Phím Alt |
| `Key.Command` | Phím Command (Mac) |
| `Key.NULL` | Phím Null/nhả — nhả tất cả các phím bổ trợ đang được giữ |

**Phím điều hướng:**

| Hằng số | Mô tả |
|----------|-------------|
| `Key.Cancel` | Phím Cancel |
| `Key.Help` | Phím Help |
| `Key.Backspace` | Phím Backspace |
| `Key.Tab` | Phím Tab |
| `Key.Clear` | Phím Clear |
| `Key.Return` | Phím Return |
| `Key.Enter` | Phím Enter |
| `Key.Pause` | Phím Pause |
| `Key.Escape` | Phím Escape |
| `Key.Space` | Phím Space |
| `Key.PageUp` | Phím Page Up |
| `Key.PageDown` | Phím Page Down |
| `Key.End` | Phím End |
| `Key.Home` | Phím Home |
| `Key.ArrowLeft` | Phím mũi tên trái |
| `Key.ArrowUp` | Phím mũi tên lên |
| `Key.ArrowRight` | Phím mũi tên phải |
| `Key.ArrowDown` | Phím mũi tên xuống |
| `Key.Insert` | Phím Insert |
| `Key.Delete` | Phím Delete |

**Phím ký tự:**

| Hằng số | Mô tả |
|----------|-------------|
| `Key.Semicolon` | Phím dấu chấm phẩy |
| `Key.Equals` | Phím dấu bằng |

**Phím Numpad:**

| Hằng số | Mô tả |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Numpad 0-9 |
| `Key.Multiply` | Phím nhân trên Numpad |
| `Key.Add` | Phím cộng trên Numpad |
| `Key.Separator` | Phím phân cách trên Numpad |
| `Key.Subtract` | Phím trừ trên Numpad |
| `Key.Decimal` | Phím thập phân trên Numpad |
| `Key.Divide` | Phím chia trên Numpad |

**Phím chức năng:**

| Hằng số | Mô tả |
|----------|-------------|
| `Key.F1` - `Key.F12` | Các phím chức năng từ F1 đến F12 |

**Các phím khác:**

| Hằng số | Mô tả |
|----------|-------------|
| `Key.ZenkakuHankaku` | Phím Zenkaku/Hankaku (tiếng Nhật) |

:::info Phím bổ trợ đa nền tảng

Hằng số `Key.Ctrl` cung cấp một cách tiện lợi để sử dụng phím bổ trợ "control" trên các hệ điều hành khác nhau. Trên macOS, nó được ánh xạ tới phím `Command`, trong khi trên Windows và Linux nó được ánh xạ tới phím `Control`. Điều này hữu ích khi viết các bài kiểm thử cần hoạt động trên nhiều nền tảng, ví dụ cho các thao tác chọn tất cả (`Ctrl+A`), sao chép (`Ctrl+C`) hoặc dán (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

Thay vì gọi lệnh `wdio`, bạn cũng có thể đưa test runner vào dưới dạng mô-đun và chạy nó trong một môi trường tùy ý. Để làm điều đó, bạn cần require gói `@wdio/cli` dưới dạng mô-đun, như sau:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

Sau đó, tạo một instance của launcher và chạy bài kiểm thử.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

Constructor của class `Launcher` nhận vào URL tới tệp cấu hình và một đối tượng `opts` chứa các thiết lập sẽ ghi đè các thiết lập trong tệp cấu hình.

##### Tham số {#paramaters-7}

- `configPath`: đường dẫn tới tệp `wdio.conf.js` cần chạy
- `opts`: các đối số ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) để ghi đè các giá trị từ tệp cấu hình

##### Ví dụ {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

Lệnh `run` trả về một [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Promise được resolve nếu các bài kiểm thử đã chạy xong (dù thành công hay thất bại), và bị reject nếu launcher không thể bắt đầu chạy các bài kiểm thử.

## `@wdio/browser-runner` {#wdiobrowser-runner}

Khi chạy unit test hoặc component test bằng [browser runner](/docs/runner#browser-runner) của WebdriverIO, bạn có thể import các tiện ích mocking cho bài kiểm thử của mình, ví dụ:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

Các named export sau đây có sẵn:

#### `fn` {#fn}

Hàm mock, xem thêm trong [tài liệu chính thức của Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `spyOn` {#spyon}

Hàm spy, xem thêm trong [tài liệu chính thức của Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `mock` {#mock}

Phương thức để mock tệp hoặc mô-đun phụ thuộc.

##### Tham số {#paramaters-8}

- `moduleName`: đường dẫn tương đối tới tệp cần mock hoặc tên mô-đun.
- `factory`: hàm trả về giá trị được mock (tùy chọn)

##### Ví dụ {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

Bỏ mock phụ thuộc được định nghĩa trong thư mục mock thủ công (`__mocks__`).

##### Tham số {#paramaters-9}

- `moduleName`: tên của mô-đun cần bỏ mock.

##### Ví dụ {#example-10}

```js
unmock('lodash')
```