---
id: customcommands
title: Lệnh Tùy Chỉnh
description: "Thêm các lệnh browser và element của riêng bạn bằng addCommand, ghi đè các lệnh hiện có và mở rộng các định nghĩa kiểu TypeScript."
---

Nếu bạn muốn mở rộng instance `browser` với bộ lệnh của riêng mình, phương thức `addCommand` của browser sẽ giúp bạn làm điều đó. Bạn có thể viết lệnh theo cách bất đồng bộ, giống như trong các spec của bạn.

## Tham số {#parameters}

### Tên Lệnh {#command-name}

<Option type="String">

Tên định nghĩa lệnh và sẽ được gắn vào phạm vi browser hoặc element.

</Option>

### Hàm Tùy Chỉnh {#custom-function}

<Option type="Function">

Hàm được thực thi khi lệnh được gọi. Phạm vi `this` là [`WebdriverIO.Browser`](/docs/api/browser), [`WebdriverIO.Element`](/docs/api/element) hoặc `WebdriverIO.BrowsingContext`, tùy thuộc vào việc lệnh được gắn vào browser, vào element hay vào browsing context.

</Option>

### Tùy chọn {#options}

Đối tượng chứa các tùy chọn cấu hình để điều chỉnh hành vi của lệnh tùy chỉnh

#### Phạm vi Đích {#target-scope}

<Option type="Boolean" default="false" name="attachToElement">

Cờ để quyết định có gắn lệnh vào phạm vi browser hay element. Nếu được đặt thành `true`, lệnh sẽ là một lệnh element.

</Option>

<Option type="Boolean" default="false" name="attachToBrowsingContext">

Cờ để gắn lệnh vào mọi browsing context: các tab, cửa sổ và frame mà `browser.url()`, `browser.newWindow()`, `browser.browsingContexts()` và `context.frame()` trả về trong một phiên WebDriver BiDi. Không thể kết hợp với `attachToElement`. Xem [Browsing contexts](#browsing-contexts).

</Option>

#### Vô hiệu hóa implicitWait {#disable-implicitwait}

<Option type="Boolean" default="false" name="disableElementImplicitWait">

Cờ để quyết định có chờ ngầm định cho element tồn tại trước khi gọi lệnh tùy chỉnh hay không.

</Option>

## Ví dụ {#examples}

Ví dụ này cho thấy cách thêm một lệnh mới trả về URL hiện tại và tiêu đề dưới dạng một kết quả. Phạm vi (`this`) là một đối tượng [`WebdriverIO.Browser`](/docs/api/browser).

```js
browser.addCommand('getUrlAndTitle', async function (customVar) {
    // `this` tham chiếu đến phạm vi `browser`
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})
```

Ngoài ra, bạn có thể mở rộng instance element với bộ lệnh của riêng mình bằng cách đặt `attachToElement` thành `true`. Phạm vi (`this`) trong trường hợp này là một đối tượng [`WebdriverIO.Element`](/docs/api/element).

```js
browser.addCommand("waitAndClick", async function () {
    // `this` là giá trị trả về của $(selector)
    await this.waitForDisplayed()
    await this.click()
}, { attachToElement: true })
```

Theo mặc định, các lệnh tùy chỉnh của element sẽ chờ element tồn tại trước khi gọi lệnh tùy chỉnh. Mặc dù hầu hết thời gian điều này là mong muốn, nếu không, bạn có thể vô hiệu hóa nó bằng `disableImplicitWait`:

```js
browser.addCommand("waitAndClick", async function () {
    // `this` là giá trị trả về của $(selector)
    await this.waitForExists()
    await this.click()
}, { attachToElement: true, disableElementImplicitWait: true })
```

Lệnh tùy chỉnh cho bạn cơ hội gói một chuỗi lệnh cụ thể mà bạn thường xuyên sử dụng thành một lệnh gọi duy nhất. Bạn có thể định nghĩa lệnh tùy chỉnh ở bất kỳ điểm nào trong bộ test của mình; chỉ cần đảm bảo rằng lệnh được định nghĩa *trước* lần sử dụng đầu tiên. (Hook `before` trong `wdio.conf.js` của bạn là một nơi tốt để tạo chúng.)

Sau khi được định nghĩa, bạn có thể sử dụng chúng như sau:

```js
it('should use my custom command', async () => {
    await browser.url('http://www.github.com')
    const result = await browser.getUrlAndTitle('foobar')

    assert.strictEqual(result.url, 'https://github.com/')
    assert.strictEqual(result.title, 'GitHub · Where software is built')
    assert.strictEqual(result.customVar, 'foobar')
})
```

__Lưu ý:__ Nếu bạn đăng ký một lệnh tùy chỉnh vào phạm vi `browser`, lệnh đó sẽ không thể truy cập được từ các element. Tương tự, nếu bạn đăng ký một lệnh vào phạm vi element, nó sẽ không thể truy cập được trong phạm vi `browser`:

```js
browser.addCommand("myCustomBrowserCommand", () => { return 1 })
const elem = await $('body')
console.log(typeof browser.myCustomBrowserCommand) // xuất ra "function"
console.log(typeof elem.myCustomBrowserCommand()) // xuất ra "undefined"

browser.addCommand("myCustomElementCommand", () => { return 1 }, { attachToElement: true })
const elem2 = await $('body')
console.log(typeof browser.myCustomElementCommand) // xuất ra "undefined"
console.log(await elem2.myCustomElementCommand('foobar')) // xuất ra "1"

const elem3 = await $('body')
elem3.addCommand("myCustomElementCommand2", () => { return 2 })
console.log(typeof browser.myCustomElementCommand2) // xuất ra "undefined"
console.log(await elem3.myCustomElementCommand2('foobar')) // xuất ra "2"
```

__Lưu ý:__ Nếu bạn cần xâu chuỗi (chain) một lệnh tùy chỉnh, lệnh đó nên kết thúc bằng `$`,

```js
browser.addCommand("user$", (locator) => { return ele })
browser.addCommand("user$", (locator) => { return ele }, { attachToElement: true })
await browser.user$('foo').user$('bar').click()
```

Hãy cẩn thận để không làm quá tải phạm vi `browser` với quá nhiều lệnh tùy chỉnh.

Chúng tôi khuyên bạn nên định nghĩa logic tùy chỉnh trong [page objects](pageobjects), để chúng được gắn với một trang cụ thể.

### Browsing contexts {#browsing-contexts}

Trong một phiên WebDriver BiDi, mỗi tab, cửa sổ và frame đều là một `WebdriverIO.BrowsingContext`. Đặt `attachToBrowsingContext` thành `true` để thêm một lệnh vào tất cả chúng. Phạm vi (`this`) là context mà lệnh được gọi trên đó, và `this.browser` là browser mà context đó thuộc về:

```js
browser.addCommand('heading', async function () {
    // `this` là tab, cửa sổ hoặc frame
    return this.$('h1').getText()
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
console.log(await page.heading())

const frame = await page.frame('iframe')
console.log(await frame.heading())
```

Lệnh có sẵn trên các context đã tồn tại và trên mọi context được tạo sau đó, bao gồm cả các frame từ origin khác. Một lệnh chỉ có ý nghĩa đối với tab hoặc cửa sổ có thể kiểm tra `this.isFrame`.

Gọi `addCommand` và `overwriteCommand` trực tiếp trên một browsing context sẽ ném ra lỗi. Hãy đăng ký lệnh trên browser.

### Multi-remote {#multi-remote}

`addCommand` hoạt động theo cách tương tự cho multi-remote, ngoại trừ việc lệnh mới sẽ được truyền xuống các instance con. Bạn cần chú ý khi sử dụng đối tượng `this` vì `browser` multi-remote và các instance con của nó có `this` khác nhau.

Ví dụ này cho thấy cách thêm một lệnh mới cho multi-remote.

```js
import { multiRemoteBrowser } from '@wdio/globals'

multiRemoteBrowser.addCommand('getUrlAndTitle', async function (this: WebdriverIO.MultiRemoteBrowser, customVar: any) {
    // `this` tham chiếu đến:
    //      - Phạm vi MultiRemoteBrowser đối với browser
    //      - Phạm vi Browser đối với các instance
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})

multiRemoteBrowser.getUrlAndTitle()
/*
{
    url: [ 'https://webdriver.io/', 'https://webdriver.io/' ],
    title: [
        'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO',
        'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO'
    ],
    customVar: undefined
}
*/

multiRemoteBrowser.getInstance('browserA').getUrlAndTitle()
/*
{
    url: 'https://webdriver.io/',
    title: 'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO',
    customVar: undefined
}
*/
```

## Mở rộng Định nghĩa Kiểu {#extend-type-definitions}

Với TypeScript, việc mở rộng các interface của WebdriverIO rất dễ dàng. Thêm kiểu cho các lệnh tùy chỉnh của bạn như sau:

1. Tạo một file định nghĩa kiểu (ví dụ: `./src/types/wdio.d.ts`)
2. a. Nếu sử dụng file định nghĩa kiểu dạng module (sử dụng import/export và `declare global WebdriverIO` trong file định nghĩa kiểu), hãy đảm bảo bao gồm đường dẫn file trong thuộc tính `include` của `tsconfig.json`.

   b. Nếu sử dụng file định nghĩa kiểu dạng ambient (không có import/export trong file định nghĩa kiểu và dùng `declare namespace WebdriverIO` cho các lệnh tùy chỉnh), hãy đảm bảo `tsconfig.json` *không* chứa bất kỳ phần `include` nào, vì điều này sẽ khiến tất cả các file định nghĩa kiểu không được liệt kê trong phần `include` không được TypeScript nhận diện.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Modules (using import/export)', value: 'modules'},
    {label: 'Ambient Type Definitions (no tsconfig include)', value: 'ambient'},
  ]
}>
<TabItem value="modules">

```json title="tsconfig.json"
{
    "compilerOptions": { ... },
    "include": [
        "./test/**/*.ts",
        "./src/types/**/*.ts"
    ]
}
```

</TabItem>
<TabItem value="ambient">

```json title="tsconfig.json"
{
    "compilerOptions": { ... }
}
```

</TabItem>
</Tabs>

3. Thêm định nghĩa cho các lệnh của bạn theo chế độ thực thi của bạn.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Modules (using import/export)', value: 'modules'},
    {label: 'Ambient Type Definitions', value: 'ambient'},
  ]
}>
<TabItem value="modules">

```typescript
declare global {
    namespace WebdriverIO {
        interface Browser {
            browserCustomCommand: (arg: any) => Promise<void>
        }

        interface MultiRemoteBrowser {
            browserCustomCommand: (arg: any) => Promise<void>
        }

        interface Element {
            elementCustomCommand: (arg: any) => Promise<number>
        }

        interface BrowsingContext {
            contextCustomCommand: (arg: any) => Promise<string>
        }
    }
}
```

</TabItem>
<TabItem value="ambient">

```typescript
declare namespace WebdriverIO {
    interface Browser {
        browserCustomCommand: (arg: any) => Promise<void>
    }

    interface MultiRemoteBrowser {
        browserCustomCommand: (arg: any) => Promise<void>
    }

    interface Element {
        elementCustomCommand: (arg: any) => Promise<number>
    }

    interface BrowsingContext {
        contextCustomCommand: (arg: any) => Promise<string>
    }
}
```

</TabItem>
</Tabs>

## Tích hợp Thư viện Bên thứ Ba {#integrate-3rd-party-libraries}

Nếu bạn sử dụng các thư viện bên ngoài (ví dụ: để thực hiện các lệnh gọi cơ sở dữ liệu) có hỗ trợ promise, một cách tiếp cận hay để tích hợp chúng là bọc một số phương thức API nhất định bằng một lệnh tùy chỉnh.

Khi trả về promise, WebdriverIO đảm bảo rằng nó không tiếp tục với lệnh tiếp theo cho đến khi promise được resolve. Nếu promise bị reject, lệnh sẽ ném ra lỗi.

```js
browser.addCommand('makeRequest', async (url) => {
    const response = await fetch(url)
    return await response.json()
})
```

Sau đó, chỉ cần sử dụng nó trong các spec test WDIO của bạn:

```js
it('execute external library in a sync way', async () => {
    await browser.url('...')
    const body = await browser.makeRequest('http://...')
    console.log(body) // trả về body của response
})
```

**Lưu ý:** Kết quả của lệnh tùy chỉnh của bạn là kết quả của promise mà bạn trả về.

## Ghi đè Lệnh {#overwriting-commands}

Bạn cũng có thể ghi đè các lệnh gốc bằng `overwriteCommand`.

Không khuyến khích làm điều này, vì nó có thể dẫn đến hành vi không thể đoán trước của framework!

Cách tiếp cận tổng thể tương tự như `addCommand`, điểm khác biệt duy nhất là đối số đầu tiên trong hàm lệnh là hàm gốc mà bạn sắp ghi đè. Vui lòng xem một số ví dụ dưới đây.

### Ghi đè Lệnh Browser {#overwriting-browser-commands}

```js
/**
 * In ra số mili giây trước khi tạm dừng và trả về giá trị của nó.
 *
 * @param pause - tên của lệnh cần ghi đè
 * @param this of func - instance browser gốc mà hàm được gọi trên đó
 * @param originalPauseFunction of func - hàm pause gốc
 * @param ms of func - các tham số thực tế được truyền vào
  */
browser.overwriteCommand('pause', async function (this, originalPauseFunction, ms) {
    console.log(`sleeping for ${ms}`)
    await originalPauseFunction(ms)
    return ms
})

// sau đó sử dụng như trước
console.log(`was sleeping for ${await browser.pause(1000)}`)
```

### Ghi đè Lệnh Element {#overwriting-element-commands}

Việc ghi đè lệnh ở cấp độ element gần như giống hệt. Đặt `attachToElement` thành `true`:

```js
/**
 * Thử cuộn đến element nếu nó không thể click được.
 * Truyền { force: true } để click bằng JS ngay cả khi element không hiển thị hoặc không thể click.
 * Cho thấy rằng kiểu đối số của hàm gốc có thể được giữ nguyên với `options?: ClickOptions`
 *
 * @param this of func - element mà hàm gốc được gọi trên đó
 * @param originalClickFunction of func - hàm pause gốc
 * @param options of func - các tham số thực tế được truyền vào
 */
browser.overwriteCommand(
    'click',
    async function (this, originalClickFunction, options?: ClickOptions & { force?: boolean }) {
        const { force, ...restOptions } = options || {}
        if (!force) {
            try {
                // thử click
                await originalClickFunction(options)
                return
            } catch (err) {
                if ((err as Error).message.includes('not clickable at point')) {
                    console.warn('WARN: Element', this.selector, 'is not clickable.', 'Scrolling to it before clicking again.')

                    // cuộn đến element và click lại
                    await this.scrollIntoView()
                    return originalClickFunction(options)
                }
                throw err
            }
        }

        // click bằng js
        console.warn('WARN: Using force click for', this.selector)
        await browser.execute((el) => {
            el.click()
        }, this)
    },
    { attachToElement: true }, // Đừng quên gắn nó vào element
)

// sau đó sử dụng như trước
const elem = await $('body')
await elem.click()

// hoặc truyền tham số
await elem.click({ force: true })
```

### Ghi đè Lệnh Browsing Context {#overwriting-browsing-context-commands}

Đặt `attachToBrowsingContext` thành `true` để ghi đè một lệnh có sẵn hoặc lệnh tùy chỉnh của mọi tab, cửa sổ và frame. Lệnh gốc được gắn với context mà nó được gọi trên đó:

```js
browser.overwriteCommand('getTitle', async function (this, originalGetTitle) {
    const title = await originalGetTitle()
    return this.isFrame ? `frame: ${title}` : title
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
const frame = await page.frame('iframe')
console.log(await frame.getTitle()) // "frame: ..."
```

## Thêm Lệnh WebDriver Khác {#add-more-webdriver-commands}

Nếu bạn đang sử dụng giao thức WebDriver và chạy test trên một nền tảng hỗ trợ các lệnh bổ sung không được định nghĩa bởi bất kỳ định nghĩa giao thức nào trong [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols), bạn có thể thêm chúng thủ công thông qua interface `addCommand`. Package `webdriver` cung cấp một command wrapper cho phép đăng ký các endpoint mới này theo cách giống như các lệnh khác, cung cấp cùng cơ chế kiểm tra tham số và xử lý lỗi. Để đăng ký endpoint mới này, hãy import command wrapper và đăng ký một lệnh mới với nó như sau:

```js
import { command } from 'webdriver'

browser.addCommand('myNewCommand', command('POST', '/session/:sessionId/foobar/:someId', {
    command: 'myNewCommand',
    description: 'a new WebDriver command',
    ref: 'https://vendor.com/commands/#myNewCommand',
    variables: [{
        name: 'someId',
        description: 'some id to something'
    }],
    parameters: [{
        name: 'foo',
        type: 'string',
        description: 'a valid parameter',
        required: true
    }]
}))
```

Gọi lệnh này với các tham số không hợp lệ sẽ dẫn đến cơ chế xử lý lỗi giống như các lệnh giao thức được định nghĩa sẵn, ví dụ:

```js
// gọi lệnh mà không có tham số url bắt buộc và payload
await browser.myNewCommand()

/**
 * dẫn đến lỗi sau:
 * Error: Wrong parameters applied for myNewCommand
 * Usage: myNewCommand(someId, foo)
 *
 * Property Description:
 *   "someId" (string): some id to something
 *   "foo" (string): a valid parameter
 *
 * For more info see https://my-api.com
 *    at Browser.protocolCommand (...)
 *    ...
 */
```

Gọi lệnh đúng cách, ví dụ `browser.myNewCommand('foo', 'bar')`, sẽ thực hiện chính xác một request WebDriver đến ví dụ `http://localhost:4444/session/7bae3c4c55c3bf82f54894ddc83c5f31/foobar/foo` với payload như `{ foo: 'bar' }`.

:::note
Tham số url `:sessionId` sẽ được tự động thay thế bằng session id của phiên WebDriver. Các tham số url khác có thể được áp dụng nhưng cần được định nghĩa trong `variables`.
:::

Xem các ví dụ về cách định nghĩa lệnh giao thức trong package [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols).