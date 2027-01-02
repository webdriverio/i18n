---
id: mock
title: Mock 对象
description: Mock 对象表示一个网络模拟，包含与给定 url 和 filterOptions 匹配的请求信息，并提供用于修改请求或响应行为的属性、方法和事件。
---

Mock 对象是一个表示网络模拟的对象，包含与给定 `url` 和 `filterOptions` 匹配的请求的相关信息。可以通过 [`mock`](/docs/api/browser/mock) 命令获取该对象。

:::info

请注意，使用 `mock` 命令需要支持 Chrome DevTools 协议。
如果你在本地基于 Chromium 的浏览器中运行测试，或者
使用 Selenium Grid v4 或更高版本，即可获得该支持。在云端运行自动化测试时，__不能__
使用此命令。请在 [自动化协议](/docs/automationProtocols) 部分了解更多信息。

:::

你可以在我们的 [Mocks and Spies](/docs/mocksandspies) 指南中阅读更多关于在 WebdriverIO 中模拟请求和响应的内容。

## Multi-remote {#multi-remote}

在 [multi-remote](/docs/multiremote) 浏览器上，[`browser.mock()`](/docs/api/browser/mock) 返回的是 `MultiRemoteMock`，而不是此对象。`instances` 列出浏览器名称，`getInstance(name)` 返回该浏览器对应的 `Mock`。`respond()`、`restore()` 以及下面的其他方法会在每个实例上运行。`calls` 保留在各个实例的 mock 上：`mock.getInstance('myChromeBrowser').calls`。

当 `name` 不在 `instances` 中时，`getInstance` 会抛出 `Multi-remote object has no instance named "<name>"`。

## 属性 {#properties}

Mock 对象包含以下属性：

| 名称 | 类型 | 详情 |
| ---- | ---- | ------- |
| `url` | `String` | 传入 mock 命令的 url |
| `filterOptions` | `Object` | 传入 mock 命令的资源过滤选项 |
| `browser` | `Object` | 用于获取 mock 对象的 [Browser 对象](/docs/api/browser)。 |
| `calls` | `Object[]` | 匹配的浏览器请求的相关信息，包含诸如 `url`、`method`、`headers`、`initialPriority`、`referrerPolic`、`statusCode`、`responseHeaders` 和 `body` 等属性 |

## 方法 {#methods}

Mock 对象提供了多种命令（列在 `mock` 部分中），允许用户修改请求或响应的行为。

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## 事件 {#events}

Mock 对象是一个 EventEmitter，会触发若干事件供你在各种用例中使用。

以下是事件列表。

### `request` {#request}

当发起与 mock 模式匹配的网络请求时，会触发此事件。请求会被传入事件回调中。

Request 接口：
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

当网络响应被 [`respond`](/docs/api/mock/respond) 或 [`respondOnce`](/docs/api/mock/respondOnce) 覆盖时，会触发此事件。响应会被传入事件回调中。

Response 接口：
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

当网络请求被 [`abort`](/docs/api/mock/abort) 或 [`abortOnce`](/docs/api/mock/abortOnce) 中止时，会触发此事件。失败信息会被传入事件回调中。

Fail 接口：
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

当添加新的匹配项时（在 `continue` 或 `overwrite` 之前），会触发此事件。匹配项会被传入事件回调中。

Match 接口：
```ts
interface MatchEvent {
    url: string // 请求 URL（不含片段）。
    urlFragment?: string // 请求 URL 中以井号开头的片段（如果存在）。
    method: string // HTTP 请求方法。
    headers: Record<string, string> // HTTP 请求头。
    postData?: string // HTTP POST 请求数据。
    hasPostData?: boolean // 当请求包含 POST 数据时为 true。
    mixedContentType?: MixedContentType // 请求的混合内容导出类型。
    initialPriority: ResourcePriority // 发送请求时资源请求的优先级。
    referrerPolicy: ReferrerPolicy // 请求的 referrer 策略，定义见 https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // 是否通过 link preload 加载。
    body: string | Buffer | JsonCompatible // 实际资源的响应体。
    responseHeaders: Record<string, string> // HTTP 响应头。
    statusCode: number // HTTP 响应状态码。
    mockedResponse?: string | Buffer // 如果触发该事件的 mock 也修改了其响应。
}
```

### `continue` {#continue}

当网络响应既没有被覆盖也没有被中断，或者响应已由另一个 mock 发送时，会触发此事件。`requestId` 会被传入事件回调中。

## 由哪个 mock 响应请求 {#which-mock-answers-a-request}

多个 mock 可以匹配同一个请求。在请求的每个阶段（请求发送之前，以及响应开始时），都由一个 mock 对其进行处理，优先顺序如下：

1. 执行操作的 mock（`respond`、`abort`、`request`）优先于仅放行请求的 mock，例如 spy，或已用完其 `once` 调用的 mock。
2. 标签页或并行测试的 mock 优先于通过 `browser.mock()` 创建的会话级 mock。
3. 最先创建的 mock 胜出。

其他 mock 会针对此请求触发 `continue`。如果某个 `abort()` 让出处理权并在响应开始时使请求失败，则会触发 `fail`。

每个阶段都有各自的胜出者，因此两个 mock 可以作用于同一个请求。例如，标签页的 `request()` 覆盖可以修改请求，然后会话级的 `respond()` 可以替换响应。

只有当 URL 定义和作用域（会话级、标签页或并行测试）都相同时，`browser.mock()` 才会替换已有的 mock。

如果某个 mock 等待响应（例如使用 `statusCode` 过滤器）而响应不匹配，在 Chrome 中会由按上述顺序排列的下一个 mock 来响应。在 Firefox 中，等待响应的 mock 在请求发出后无法发送响应体。它会让位于提前响应的 mock，并且 WebdriverIO 会为每个这样的 mock 记录一条警告。

在请求发送前让出处理权的 mock 会让请求到达服务器。它的 `request()` 或 `redirect()` 覆盖不会应用于此请求。这同样适用于 `abort()` 以及带有 `fetchResponse: false` 的 `respond()`。当这样的 `respond()` 在响应阶段进行响应时，它会发送状态码 200，或其 `statusCode` 选项指定的状态码。在 Firefox 中，它无法在响应阶段发送响应体，因此真实响应会被放行。在 Chrome 中，让位于等待响应的 mock 的会话级 `abort()`，只有在服务器响应之后，并且仅当响应不匹配该 mock 的过滤器时，才会使请求失败。当较早的 `browser.mock()` mock 等待响应时，两个 `browser.mock()` mock 之间也适用相同的交接规则。在 Firefox 中，`abort()` 会在请求发送之前胜出。

如果匹配 mock 的过滤函数或 `request` 事件处理程序抛出异常，WebdriverIO 会记录该错误并使请求失败。

此顺序适用于同一个 browser 对象的 mock。同一会话的两个 `attach()` 客户端不共享该顺序：一个客户端的 mock 不会让位于另一个客户端的 mock。但是，在一个客户端上使用相同 URL 定义调用 `browser.mock()` 会替换另一个客户端的 mock，因为两个客户端使用的是同一个会话。

## 示例 {#examples}

获取待处理请求的数量：

```js
let pendingRequests = 0
const mock = await browser.mock('**') // 匹配所有请求很重要，否则得到的结果可能会非常令人困惑。
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

在 404 网络失败时抛出错误：

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // 在此等待，因为某些请求可能仍处于待处理状态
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

判断 mock 的响应值是否被使用：

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // 对 '**/foo/**' 的第一个请求触发
}).on('continue', () => {
    // 对 '**/foo/**' 的其余请求触发
})

secondMock.on('continue', () => {
    // 对 '**/foo/bar/**' 的第一个请求触发
}).on('overwrite', () => {
    // 对 '**/foo/bar/**' 的其余请求触发
})
```

在此示例中，`firstMock` 最先定义，并且有一次 `respondOnce` 调用，因此第一个请求不会使用 `secondMock` 的响应值。在 `firstMock` 用完其响应之后，它只会放行请求，因此其余请求会使用 `secondMock` 的响应值。