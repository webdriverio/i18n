---
id: browsingContext
title: BrowsingContext 对象
description: 将标签页、窗口或框架作为对象持有，并直接在其中运行命令，而无需将会话切换过去。
---

浏览上下文（browsing context）是你作为对象持有的标签页、窗口或框架。你在其上调用的命令会在该标签页或框架中运行，而会话和其他所有上下文则保持原样。从 v10 开始，WebdriverIO 在 WebDriver BiDi 会话中就是通过这种方式处理标签页、窗口和框架的，并在此类会话中取代了 `switchWindow()` 和 `switchFrame()`。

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

## 获取浏览上下文 {#get-a-browsing-context}

| 调用 | 返回值 |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | 会话的第一个顶层上下文（导航完成后）。`browser.url()` 始终导航这个上下文。 |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | 一个新标签页（`type: 'tab'`）或窗口，在其页面加载完成后返回。会话不会切换到它。 |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | 所有打开的顶层上下文（标签页和窗口，不包括框架），例如页面自己打开的标签页。 |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | 某个上下文中的框架，包括跨域框架和嵌套框架。 |

持有该对象并在其上调用命令即可。由于不存在需要来回切换的"当前"标签页或框架，上下文也可以并行使用：

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## WebDriver BiDi 与 Classic 会话 {#webdriver-bidi-and-classic-sessions}

浏览上下文需要 WebDriver BiDi 会话，从 v10 开始，这是 Chrome、Edge 和 Firefox 的默认会话类型。在 WebDriver Classic 会话中（例如使用 Appium 或 Safari 时），只存在会话的当前上下文。在这种情况下：

- `browser.url()` 返回浏览器的一个替代对象。`$`、`execute` 或 `getTitle` 等命令在浏览器上运行，`url`、`isFrame` 和 `parent` 描述当前页面，而 `contextId` 为 `undefined`。
- `frame()`、`navigate()` 和 `activate()` 会被拒绝，并给出应改用的 Classic 命令：[`browser.switchFrame()`](/docs/api/browser/switchFrame)、[`browser.url()`](/docs/api/browser/url) 或 [`browser.switchWindow()`](/docs/api/browser/switchWindow)。

当同一段代码需要在两种会话中运行时，请检查 `browser.isBidi`。

## 属性 {#properties}

| 名称 | 类型 | 详情 |
| ---- | ---- | ------- |
| `contextId` | `String` | WebDriver BiDi 浏览上下文 id。在 Classic 会话中为 `undefined`。 |
| `url` | `String` | 该上下文最近一次通过 `browser.url()`、`navigate()` 或 `newWindow()` 导航到的 URL。页面自身发起的导航（链接、`location`、`history.pushState`）只有在调用 [`getUrl()`](/docs/api/browsingContext/getUrl) 后才会体现。 |
| `isFrame` | `Boolean` | 框架为 `true`，标签页或窗口为 `false`。 |
| `parent` | `BrowsingContext \| undefined` | 对于框架，是调用 `frame()` 的那个上下文（对于嵌套更深的框架，则是中间的那个框架）。对于标签页或窗口为 `undefined`。 |
| `browser` | `Browser` | 会话的[浏览器对象](/docs/api/browser)。 |
| `request` | `Request \| undefined` | 最近一次通过 `browser.url()` 或 `navigate()` 导航的加载信息：URL、请求头、响应、重定向以及页面发出的请求。 |
| `sessionId` | `String` | 会话 id，与 `browser.sessionId` 相同。 |
| `capabilities` | `Object` | 会话能力，与 `browser.capabilities` 相同。 |
| `options` | `Object` | WebdriverIO 选项，与 `browser.options` 相同。 |
| `isBidi` | `Boolean` | 会话是否使用 WebDriver BiDi。 |
| `isMobile` | `Boolean` | 会话是否在自动化移动设备。 |

## 方法 {#methods}

### 浏览上下文的命令 {#commands-of-a-browsing-context}

这些命令作用于调用它们的上下文。每个命令都有自己的参考页面。

| 命令 | 详情 |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | 获取此上下文中的一个框架，作为独立的浏览上下文。 |
| [`navigate`](/docs/api/browsingContext/navigate) | 导航此上下文，选项与 `browser.url()` 相同。 |
| [`refresh`](/docs/api/browsingContext/refresh) | 重新加载此上下文。框架只会重新加载其自身的文档。 |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | 在此标签页或窗口的历史记录中前进或后退。 |
| [`activate`](/docs/api/browsingContext/activate) | 将此标签页或窗口置于前台。 |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | 关闭此标签页或窗口。 |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | 读取此上下文中显示的文档的标题或 URL。 |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | 响应或读取此上下文中打开的用户提示框。 |

### 在上下文中运行的浏览器命令 {#browser-commands-that-run-in-a-context}

这些是同名的[浏览器命令](/docs/api/browser)，作用于此上下文，而不是会话的第一个上下文。它们接受相同的参数。

| 命令 | 在浏览上下文中 |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | 在此上下文的文档中查找元素。 |
| [`execute`](/docs/api/browser/execute) | 在此上下文的文档中运行脚本。 |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | 向此上下文发送输入，即使它是后台标签页也可以。 |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | 捕获此上下文。 |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | 读取和修改此上下文存储分区中的 cookie。 |
| [`setViewport`](/docs/api/browser/setViewport) | 调整此标签页或窗口的视口大小。 |
| [`addInitScript`](/docs/api/browser/addInitScript) | 在页面脚本之前运行脚本，仅限于此标签页或窗口。 |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | 仅模拟此标签页或窗口的请求。mock 会在其标签页关闭时结束。`mockClearAll` 和 `mockRestoreAll` 只影响此标签页的 mock。 |
| [`emulate`](/docs/api/browser/emulate) | 仅在此标签页或窗口中模拟设备属性，例如地理位置或时钟。 |
| [`restore`](/docs/api/browser/restore) | 恢复模拟，与 `browser.restore()` 相同。 |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | 与浏览器上的相同。 |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // `tab` 的请求会得到模拟响应，`page` 的请求会到达服务器
})
```

当通过 `browser.mock()` 创建的会话级 mock 具有相同的 URL 时，标签页的 mock 会在其所属标签页中响应，而会话级 mock 会在所有其他标签页中响应。无论两者的创建顺序如何，都是如此。如果标签页的 mock 只记录请求，或者已用完其 `once` 调用次数（`respondOnce`），则不会阻挡会话级 mock。

标签页的 mock 可以等待响应，例如使用 `statusCode` 过滤器。在 Chrome 中，当响应不匹配该过滤器时，由会话级 mock 响应。在 Firefox 中，等待响应的 mock 在请求发出后无法再发送响应体。它会让位于提前响应的会话级 mock，并且 WebdriverIO 会为该 mock 记录一条警告。请参阅[哪个 mock 响应请求](/docs/api/mock#which-mock-answers-a-request)。

### 仅限顶层上下文 {#top-level-only}

框架与其所属标签页共享历史记录、视口、网络和模拟设置，因此这些命令在框架上调用时会被拒绝，并报错 `` `<command>` is only available on a top-level browsing context ``。请在标签页上调用它们：沿着 `frame.parent` 向上查找，直到 `parent` 为 `undefined`，或者使用你调用 `frame()` 的那个上下文。

`back`、`forward`、`activate`、`closeWindow`、`setViewport`、`addInitScript`、`mock`、`mockClearAll`、`mockRestoreAll`、`emulate`、`restore`

### 浏览上下文上不可用的命令 {#not-available-on-a-browsing-context}

会话命令，例如 `deleteSession`、`newWindow` 或 `browsingContexts`，仅存在于[浏览器对象](/docs/api/browser)上。自定义命令也是如此：[`addCommand`](/docs/customcommands) 和 `overwriteCommand` 在上下文上会被拒绝，请在 `browser` 上注册它们。

### 事件 {#events}

`on`、`once`、`off`、`emit`、`removeListener` 和 `removeAllListeners` 会在浏览器上注册监听器，因此事件是整个会话的事件。例如，任何标签页或框架中出现提示框时都会触发 [`dialog`](/docs/api/dialog) 事件。

## 浏览上下文的元素 {#elements-of-a-browsing-context}

通过某个上下文获取的元素属于该上下文。`click`、`setValue` 或 `getText` 等元素命令会在该上下文的文档中运行，即使它是后台标签页或框架也是如此。它们与驱动程序一样遵循 WebDriver 规范，因此返回的结果和错误（例如 `element click intercepted`）与前台页面中的元素相同。对于不属于会话第一个上下文的元素，`getComputedRole` 和 `getComputedLabel` 会被拒绝。

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // 输出: "BOTTOM"
```

## 故障排除 {#troubleshooting}

| 错误 | 原因及解决方法 |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | 在 `browser.url()` 或 `browser.newWindow()` 返回的上下文上调用 [`frame()`](/docs/api/browsingContext/frame)。 |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | 持有 `browser.url()` 或 `browser.newWindow()` 返回的上下文，或通过 `browser.browsingContexts()` 查找。 |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | 该会话是 Classic 会话（例如 Appium 或 Safari）。请使用错误消息中给出的 Classic 命令。 |
| `` `<command>` is only available on a top-level browsing context `` | 该命令是在框架上调用的。请在框架所属的标签页上调用，参见[仅限顶层上下文](#top-level-only)。 |
| `` `addCommand` is only available on the browser, not on a browsing context `` | 在 `browser` 上注册自定义命令。 |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | 包含该框架的页面已经导航离开。请在新页面上使用 `frame()` 重新获取该框架。 |

## 相关内容 {#related}

- [浏览器对象](/docs/api/browser)
- [迁移到 v10：`switchToFrame`](/docs/v10-migration#switchtoframe)
- [对话框](/docs/api/dialog)