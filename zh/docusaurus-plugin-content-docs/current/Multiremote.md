---
id: multiremote
title: 多远程
description: "使用多远程（multi-remote）功能，在独立模式或 WDIO 测试运行器中，通过单个测试控制多个浏览器或设备会话。"
---

WebdriverIO 允许你在单个测试中运行多个自动化会话。当你测试需要多个用户参与的功能时（例如聊天或 WebRTC 应用），这一点非常方便。

你无需创建多个远程实例并在每个实例上分别执行 [`newSession`](/docs/api/webdriver#newsession) 或 [`url`](/docs/api/browser/url) 等通用命令，只需创建一个 **multi-remote** 实例，即可同时控制所有浏览器。

为此，只需使用 `multiRemote()` 函数，并传入一个以名称为键、以 `capabilities` 为值的对象。通过为每个 capability 命名，你可以在对单个实例执行命令时轻松选择并访问该实例。

:::info

MultiRemote _并不_ 用于并行执行所有测试。
它旨在帮助协调多个浏览器和/或移动设备，以进行特殊的集成测试（例如聊天应用）。

:::

大多数多远程命令会返回一个结果数组。第一个结果对应 capability 对象中第一个定义的 capability，第二个结果对应第二个 capability，依此类推。`mock()` 返回的是 `MultiRemoteMock` 而不是数组。请参阅 [mock() 返回什么](#what-mock-returns)。

## 使用独立模式 {#using-standalone-mode}

以下是在 __独立模式__ 下创建多远程实例的示例：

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

    // 同时在两个浏览器中打开 url
    await browser.url('http://json.org')

    // 同时调用命令
    const title = await browser.getTitle()
    expect(title).toEqual(['JSON', 'JSON'])

    // 同时点击某个元素
    const elem = await browser.$('#someElem')
    await elem.click()

    // 仅在一个浏览器（Firefox）中点击
    await elem.getInstance('myFirefoxBrowser').click()
})()
```

## 使用 WDIO 测试运行器 {#using-wdio-testrunner}

要在 WDIO 测试运行器中使用多远程，只需在 `wdio.conf.js` 中将 `capabilities` 对象定义为以浏览器名称为键的对象（而不是 capability 列表）：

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

这将创建两个分别使用 Chrome 和 Firefox 的 WebDriver 会话。除了 Chrome 和 Firefox 之外，你还可以使用 [Appium](http://appium.io) 启动两个移动设备，或者一个移动设备加一个浏览器。

你还可以将浏览器 capabilities 对象放入数组中，以并行运行多远程。请确保每个浏览器中都包含 `capabilities` 字段，因为我们正是通过它来区分各个模式的。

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

你甚至可以将某个[云服务后端](https://webdriver.io/docs/cloudservices.html)与本地 Webdriver/Appium 或 Selenium Standalone 实例一起启动。如果你在浏览器 capabilities 中指定了 `bstack:options`（[Browserstack](https://webdriver.io/docs/browserstack-service.html)）、`sauce:options`（[SauceLabs](https://webdriver.io/docs/sauce-service.html)）或 `tb:options`（[TestingBot](https://webdriver.io/docs/testingbot-service.html)）中的任意一个，WebdriverIO 会自动检测云后端 capabilities。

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

这里可以使用任何操作系统/浏览器组合（包括移动端和桌面浏览器）。测试中通过 `browser` 变量调用的所有命令都会在每个实例上并行执行。这有助于简化集成测试并加快其执行速度。

例如，如果你打开一个 URL：

```js
browser.url('https://socketio-chat-h9jt.herokuapp.com/')
```

每个命令的结果都将是一个以浏览器名称为键、以命令结果为值的对象，如下所示：

```js
// wdio 测试运行器示例
await browser.url('https://www.whatismybrowser.com')

const elem = await $('.string-major')
const result = await elem.getText()

console.log(result[0]) // 返回：'Chrome 40 on Mac OS X (Yosemite)'
console.log(result[1]) // 返回：'Firefox 35 on Mac OS X (Yosemite)'
```

请注意，每个命令是逐一执行的。这意味着只有当所有浏览器都执行完该命令后，命令才算完成。这很有帮助，因为它能保持浏览器操作同步，从而更容易理解当前正在发生什么。

有时，为了测试某些功能，需要在每个浏览器中执行不同的操作。例如，如果我们要测试一个聊天应用，就需要一个浏览器发送文本消息，而另一个浏览器等待接收该消息，然后对其运行断言。

使用 WDIO 测试运行器时，它会将浏览器名称及其实例注册到全局作用域：

```js
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser.$('#message').setValue('Hi, I am Chrome')
await myChromeBrowser.$('#send').click()

// 等待消息到达
await $('.messages').waitForExist()
// 检查其中一条消息是否包含 Chrome 发送的消息
assert.true(
    (
        await $$('.messages').map((m) => m.getText())
    ).includes('Hi, I am Chrome')
)
```

在此示例中，一旦 `myChromeBrowser` 实例点击了 `#send` 按钮，`myFirefoxBrowser` 实例就会开始等待消息。

MultiRemote 使控制多个浏览器变得简单方便，无论你希望它们并行执行相同的操作，还是协同执行不同的操作。

### `$` 返回什么 {#what--returns}

在多远程浏览器上，`$`、`custom$` 和 `react$` 返回一个 `MultiRemoteElement`。在多远程元素上，`shadow$`、`nextElement`、`previousElement` 和 `parentElement` 同样返回一个 `MultiRemoteElement`。它的命令会在每个实例上运行，而 `getInstance` 则返回某个浏览器中的元素。

```js
const host = await $('my-component')
const button = await host.shadow$('button')

await button.click()                                  // 在每个浏览器中点击
await button.getInstance('myChromeBrowser').click()  // 仅在 Chrome 中点击
```

### `$$` 返回什么 {#what--returns-1}

在多远程浏览器上，`$$` 返回一个 `MultiRemoteElementArray`。其中每一项都是一个同时指向所有实例的 `MultiRemoteElement`，而数组本身携带的信息与普通 `ElementArray` 相同。`custom$$`、`react$$` 以及多远程元素上的 `shadow$$` 也返回同类列表。

```js
const messages = await $$('.messages')

messages.length      // 单个实例找到的元素数量中的最大值
messages[0]          // 一个 MultiRemoteElement，指向所有实例
messages.selector    // '.messages'
messages.foundWith   // '$$'
messages.parent      // 获取该列表的多远程浏览器或元素
messages.isMultiRemote // true，因此可以与普通 ElementArray 区分开

// 与单个浏览器一样，可以使用异步数组辅助方法
await messages.map((m) => m.getText())
await messages.filter(async (m) => await m.isDisplayed())
```

当各实例找到的元素数量不同时，对于找到元素较少的实例，某些项中没有对应的元素。对于该实例，`getInstance()` 会抛出异常，在该项上执行的命令也会失败。请使用 `select()` 选择拥有该元素的实例。对整个列表使用 `expect` 匹配器时，会用每个实例自己的元素分别进行检查：

```js
// myChromeBrowser 找到 3 条消息，myFirefoxBrowser 找到 2 条
const messages = await $$('.messages')

messages.length                                       // 3
await messages[2].select('myChromeBrowser').click()  // 只有 Chrome 有第三条消息
await expect(messages).toBeElementsArrayOfSize(expect.multiRemote({
    myChromeBrowser: 3,
    myFirefoxBrowser: 2
}))
```

:::info

在 v10 之前，除非设置了 `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY=true`，否则此处返回的是普通数组。现在该数组已成为默认行为，且该环境变量已被移除。索引访问方式保持不变，因此仅读取 `elements[0]` 的代码仍可正常工作。

:::

### mock() 返回什么 {#what-mock-returns}

在多远程浏览器上，`mock()` 返回一个 `MultiRemoteMock`，它不是数组。`respond()`、`restore()` 以及其他 mock 方法会在每个实例上运行。捕获的请求保存在各个浏览器自己的 mock 上，因此需要通过 `getInstance` 读取：

```ts
const mock = await browser.mock('*/users/list')

mock.instances // ['myChromeBrowser', 'myFirefoxBrowser']
mock.respond([{ id: 1 }])

const chromeCalls = mock.getInstance('myChromeBrowser').calls
const firefoxCalls = mock.getInstance('myFirefoxBrowser').calls
```

`examples/bidi/multiremote-mock.js` 在两个无头 Chrome 会话上运行了此示例。

`instances` 遵循 mock 的创建顺序。在使用 `select()` 之后，该顺序可能与 `browser.instances` 不同：

```ts
const selected = await browser.select('myFirefoxBrowser', 'myChromeBrowser').mock('*/users/list')

selected.instances // ['myFirefoxBrowser', 'myChromeBrowser']
selected.getInstance('myChromeBrowser') // 无论顺序如何，都返回 Chrome 的 mock
```

当 `name` 不在 `instances` 中时，`getInstance` 会抛出 `Multi-remote object has no instance named "<name>"`。

若只想 mock 一个浏览器，请在该实例上调用 `mock()`：

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/users/list')
```

## 通过 browser 对象使用字符串访问浏览器实例 {#accessing-browser-instances-using-strings-via-the-browser-object}
除了通过全局变量（例如 `myChromeBrowser`、`myFirefoxBrowser`）访问浏览器实例外，你还可以通过 `browser` 对象访问它们，例如 `browser["myChromeBrowser"]` 或 `browser["myFirefoxBrowser"]`。你可以通过 `browser.instances` 获取所有实例的列表。这在编写可在任一浏览器中执行的可复用测试步骤时尤其有用，例如：

wdio.conf.js：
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

Cucumber 文件：
    ```feature
    When User A types a message into the chat
    ```

步骤定义文件：
```js
When(/^User (.) types a message into the chat/, async (userId) => {
    await browser.getInstance(`user${userId}`).$('#message').setValue('Hi, I am Chrome')
    await browser.getInstance(`user${userId}`).$('#send').click()
})
```

## 断言 {#assertions}

`expect` 匹配器支持多远程浏览器、元素和 mock。默认情况下，每个实例都必须匹配预期值：

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle('My App')
await expect(multiRemoteBrowser.$('h1')).toHaveText('Welcome')
```

若要为每个实例指定不同的预期值，请使用 `expect.multiRemote()`，并为每个实例名称提供一个值：

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle(expect.multiRemote({
    myChromeBrowser: 'My App',
    myFirefoxBrowser: expect.stringContaining('App')
}))
```

有关所有支持的匹配器及所需配置，请参阅 [expect-webdriverio 多远程指南](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/MultiRemote.md)。

## 访问单个实例 {#accessing-one-instance}

实例名称不是多远程浏览器或多远程元素的属性。`browser.myChromeBrowser` 和 `elem.myChromeDriver` 并未被设置。请使用 `getInstance` 获取会话，或使用 `select` 缩小多远程对象的范围：

```ts
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser?.$$('button')

const myChromeElement = (await browser.$('button')).getInstance('myChromeBrowser')
await myChromeElement.click()

await browser.select('myChromeBrowser').url('https://webdriver.io')
```

当 `injectGlobals` 保持开启时，测试运行器仍会将每个实例名称注册为独立的全局变量，因此测试可以直接调用 `myChromeBrowser.$('button')`，而无需通过 `browser`。该全局变量是通过 `getInstance` 获得的单个会话，而不是多远程对象上的字段。