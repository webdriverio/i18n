---
id: customcommands
title: 自定义命令
description: "使用 addCommand 添加您自己的浏览器命令和元素命令，覆盖现有命令，并扩展 TypeScript 类型定义。"
---

如果您想使用自己的一组命令来扩展 `browser` 实例，可以使用浏览器方法 `addCommand`。您可以像编写测试规范一样，以异步方式编写命令。

## 参数 {#parameters}

### 命令名称 {#command-name}

<Option type="String">

定义命令的名称，该命令将被附加到浏览器或元素作用域。

</Option>

### 自定义函数 {#custom-function}

<Option type="Function">

调用命令时执行的函数。`this` 作用域为 [`WebdriverIO.Browser`](/docs/api/browser)、[`WebdriverIO.Element`](/docs/api/element) 或 `WebdriverIO.BrowsingContext`，具体取决于命令是附加到浏览器、元素还是浏览上下文。

</Option>

### 选项 {#options}

用于修改自定义命令行为的配置选项对象

#### 目标作用域 {#target-scope}

<Option type="Boolean" default="false" name="attachToElement">

用于决定将命令附加到浏览器作用域还是元素作用域的标志。如果设置为 `true`，该命令将成为元素命令。

</Option>

<Option type="Boolean" default="false" name="attachToBrowsingContext">

用于将命令附加到每个浏览上下文的标志：即在 WebDriver BiDi 会话中由 `browser.url()`、`browser.newWindow()`、`browser.browsingContexts()` 和 `context.frame()` 返回的标签页、窗口和框架。它不能与 `attachToElement` 组合使用。请参阅[浏览上下文](#browsing-contexts)。

</Option>

#### 禁用 implicitWait {#disable-implicitwait}

<Option type="Boolean" default="false" name="disableElementImplicitWait">

用于决定在调用自定义命令之前是否隐式等待元素存在的标志。

</Option>

## 示例 {#examples}

此示例展示了如何添加一个新命令，该命令将当前 URL 和标题作为一个结果返回。作用域（`this`）是一个 [`WebdriverIO.Browser`](/docs/api/browser) 对象。

```js
browser.addCommand('getUrlAndTitle', async function (customVar) {
    // `this` 指向 `browser` 作用域
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})
```

此外，您可以通过将 `attachToElement` 设置为 `true`，使用自己的一组命令来扩展元素实例。在这种情况下，作用域（`this`）是一个 [`WebdriverIO.Element`](/docs/api/element) 对象。

```js
browser.addCommand("waitAndClick", async function () {
    // `this` 是 $(selector) 的返回值
    await this.waitForDisplayed()
    await this.click()
}, { attachToElement: true })
```

默认情况下，元素自定义命令会在调用自定义命令之前等待元素存在。尽管大多数情况下这是期望的行为，但如果不需要，可以使用 `disableImplicitWait` 禁用它：

```js
browser.addCommand("waitAndClick", async function () {
    // `this` 是 $(selector) 的返回值
    await this.waitForExists()
    await this.click()
}, { attachToElement: true, disableElementImplicitWait: true })
```

自定义命令使您能够将经常使用的特定命令序列捆绑为单个调用。您可以在测试套件的任何位置定义自定义命令；只需确保命令在首次使用*之前*已定义即可。（`wdio.conf.js` 中的 `before` 钩子是创建它们的好地方。）

定义后，您可以按如下方式使用它们：

```js
it('should use my custom command', async () => {
    await browser.url('http://www.github.com')
    const result = await browser.getUrlAndTitle('foobar')

    assert.strictEqual(result.url, 'https://github.com/')
    assert.strictEqual(result.title, 'GitHub · Where software is built')
    assert.strictEqual(result.customVar, 'foobar')
})
```

__注意：__ 如果您将自定义命令注册到 `browser` 作用域，则该命令无法被元素访问。同样，如果您将命令注册到元素作用域，则无法在 `browser` 作用域中访问它：

```js
browser.addCommand("myCustomBrowserCommand", () => { return 1 })
const elem = await $('body')
console.log(typeof browser.myCustomBrowserCommand) // 输出 "function"
console.log(typeof elem.myCustomBrowserCommand()) // 输出 "undefined"

browser.addCommand("myCustomElementCommand", () => { return 1 }, { attachToElement: true })
const elem2 = await $('body')
console.log(typeof browser.myCustomElementCommand) // 输出 "undefined"
console.log(await elem2.myCustomElementCommand('foobar')) // 输出 "1"

const elem3 = await $('body')
elem3.addCommand("myCustomElementCommand2", () => { return 2 })
console.log(typeof browser.myCustomElementCommand2) // 输出 "undefined"
console.log(await elem3.myCustomElementCommand2('foobar')) // 输出 "2"
```

__注意：__ 如果您需要链式调用自定义命令，该命令应以 `$` 结尾，

```js
browser.addCommand("user$", (locator) => { return ele })
browser.addCommand("user$", (locator) => { return ele }, { attachToElement: true })
await browser.user$('foo').user$('bar').click()
```

注意不要在 `browser` 作用域中添加过多的自定义命令。

我们建议在[页面对象](pageobjects)中定义自定义逻辑，使其绑定到特定页面。

### 浏览上下文 {#browsing-contexts}

在 WebDriver BiDi 会话中，标签页、窗口和框架都是一个 `WebdriverIO.BrowsingContext`。将 `attachToBrowsingContext` 设置为 `true` 即可将命令添加到所有这些上下文中。作用域（`this`）是调用该命令的上下文，而 `this.browser` 是其所属的浏览器：

```js
browser.addCommand('heading', async function () {
    // `this` 是标签页、窗口或框架
    return this.$('h1').getText()
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
console.log(await page.heading())

const frame = await page.frame('iframe')
console.log(await frame.heading())
```

该命令在已存在的上下文以及之后创建的每个上下文（包括来自其他源的框架）上均可用。仅对标签页或窗口有意义的命令可以检查 `this.isFrame`。

在浏览上下文本身上调用 `addCommand` 和 `overwriteCommand` 会抛出错误。请在浏览器上注册命令。

### 多远程（Multi-remote） {#multi-remote}

`addCommand` 在多远程模式下的工作方式类似，只是新命令会向下传播到子实例。使用 `this` 对象时需要注意，因为多远程 `browser` 及其子实例具有不同的 `this`。

此示例展示了如何为多远程添加新命令。

```js
import { multiRemoteBrowser } from '@wdio/globals'

multiRemoteBrowser.addCommand('getUrlAndTitle', async function (this: WebdriverIO.MultiRemoteBrowser, customVar: any) {
    // `this` 指向：
    //      - 对于 browser，为 MultiRemoteBrowser 作用域
    //      - 对于实例，为 Browser 作用域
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

## 扩展类型定义 {#extend-type-definitions}

使用 TypeScript，可以轻松扩展 WebdriverIO 接口。按如下方式为您的自定义命令添加类型：

1. 创建一个类型定义文件（例如 `./src/types/wdio.d.ts`）
2. a. 如果使用模块风格的类型定义文件（在类型定义文件中使用 import/export 和 `declare global WebdriverIO`），请确保将文件路径包含在 `tsconfig.json` 的 `include` 属性中。

   b. 如果使用环境（ambient）风格的类型定义文件（类型定义文件中没有 import/export，并使用 `declare namespace WebdriverIO` 定义自定义命令），请确保 `tsconfig.json` *不*包含任何 `include` 部分，因为这会导致所有未在 `include` 部分中列出的类型定义文件无法被 TypeScript 识别。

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

3. 根据您的执行模式为命令添加定义。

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

## 集成第三方库 {#integrate-3rd-party-libraries}

如果您使用支持 Promise 的外部库（例如用于数据库调用），一种很好的集成方法是用自定义命令封装某些 API 方法。

返回 Promise 时，WebdriverIO 会确保在 Promise 被解决之前不会继续执行下一个命令。如果 Promise 被拒绝，该命令将抛出错误。

```js
browser.addCommand('makeRequest', async (url) => {
    const response = await fetch(url)
    return await response.json()
})
```

然后，只需在您的 WDIO 测试规范中使用它：

```js
it('execute external library in a sync way', async () => {
    await browser.url('...')
    const body = await browser.makeRequest('http://...')
    console.log(body) // 返回响应体
})
```

**注意：** 自定义命令的结果就是您返回的 Promise 的结果。

## 覆盖命令 {#overwriting-commands}

您还可以使用 `overwriteCommand` 覆盖原生命令。

不建议这样做，因为这可能会导致框架出现不可预测的行为！

总体方法与 `addCommand` 类似，唯一的区别是命令函数中的第一个参数是您要覆盖的原始函数。请参阅下面的一些示例。

### 覆盖浏览器命令 {#overwriting-browser-commands}

```js
/**
 * 在暂停前打印毫秒数并返回其值。
 *
 * @param pause - 要覆盖的命令名称
 * @param this of func - 调用该函数的原始浏览器实例
 * @param originalPauseFunction of func - 原始的 pause 函数
 * @param ms of func - 实际传入的参数
  */
browser.overwriteCommand('pause', async function (this, originalPauseFunction, ms) {
    console.log(`sleeping for ${ms}`)
    await originalPauseFunction(ms)
    return ms
})

// 然后像以前一样使用它
console.log(`was sleeping for ${await browser.pause(1000)}`)
```

### 覆盖元素命令 {#overwriting-element-commands}

在元素级别覆盖命令几乎相同。将 `attachToElement` 设置为 `true`：

```js
/**
 * 如果元素不可点击，则尝试滚动到该元素。
 * 传入 { force: true } 可使用 JS 点击，即使元素不可见或不可点击。
 * 展示可以通过 `options?: ClickOptions` 保留原始函数的参数类型
 *
 * @param this of func - 调用原始函数的元素
 * @param originalClickFunction of func - 原始的 pause 函数
 * @param options of func - 实际传入的参数
 */
browser.overwriteCommand(
    'click',
    async function (this, originalClickFunction, options?: ClickOptions & { force?: boolean }) {
        const { force, ...restOptions } = options || {}
        if (!force) {
            try {
                // 尝试点击
                await originalClickFunction(options)
                return
            } catch (err) {
                if ((err as Error).message.includes('not clickable at point')) {
                    console.warn('WARN: Element', this.selector, 'is not clickable.', 'Scrolling to it before clicking again.')

                    // 滚动到元素并再次点击
                    await this.scrollIntoView()
                    return originalClickFunction(options)
                }
                throw err
            }
        }

        // 使用 js 点击
        console.warn('WARN: Using force click for', this.selector)
        await browser.execute((el) => {
            el.click()
        }, this)
    },
    { attachToElement: true }, // 不要忘记将其附加到元素
)

// 然后像以前一样使用它
const elem = await $('body')
await elem.click()

// 或者传入参数
await elem.click({ force: true })
```

### 覆盖浏览上下文命令 {#overwriting-browsing-context-commands}

将 `attachToBrowsingContext` 设置为 `true`，即可覆盖每个标签页、窗口和框架的内置命令或自定义命令。原始命令绑定到调用它的上下文：

```js
browser.overwriteCommand('getTitle', async function (this, originalGetTitle) {
    const title = await originalGetTitle()
    return this.isFrame ? `frame: ${title}` : title
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
const frame = await page.frame('iframe')
console.log(await frame.getTitle()) // "frame: ..."
```

## 添加更多 WebDriver 命令 {#add-more-webdriver-commands}

如果您正在使用 WebDriver 协议，并在支持额外命令（这些命令未在 [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols) 中的任何协议定义中定义）的平台上运行测试，则可以通过 `addCommand` 接口手动添加它们。`webdriver` 包提供了一个命令包装器，允许以与其他命令相同的方式注册这些新端点，并提供相同的参数检查和错误处理。要注册此新端点，请导入命令包装器并使用它注册新命令，如下所示：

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

使用无效参数调用此命令会产生与预定义协议命令相同的错误处理，例如：

```js
// 调用命令时未提供必需的 url 参数和负载
await browser.myNewCommand()

/**
 * 导致以下错误：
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

正确调用该命令，例如 `browser.myNewCommand('foo', 'bar')`，会正确地向例如 `http://localhost:4444/session/7bae3c4c55c3bf82f54894ddc83c5f31/foobar/foo` 发送 WebDriver 请求，负载类似于 `{ foo: 'bar' }`。

:::note
`:sessionId` url 参数将自动替换为 WebDriver 会话的会话 ID。也可以使用其他 url 参数，但需要在 `variables` 中定义。
:::

请参阅 [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols) 包中关于如何定义协议命令的示例。