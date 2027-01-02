---
id: mocksandspies
title: 请求模拟和侦听
description: "在测试中使用 browser.mock 模拟网络请求和响应，中止请求并通过侦听器检查调用。"
---

WebdriverIO 内置了修改网络响应的支持，使你可以专注于测试前端应用程序，而无需搭建后端或模拟服务器。你可以在测试中为 REST API 请求等网络资源定义自定义响应，并动态地修改它们。

:::info

请注意，使用 `mock` 命令需要 WebDriver Bidi 的支持。通常在本地基于 Chromium 的浏览器或 Firefox 中运行测试，以及使用 Selenium Grid v4 或更高版本时都满足此条件。如果你在云端运行测试，请确保你的云服务提供商支持 WebDriver Bidi。

:::

## 创建模拟 {#creating-a-mock}

在修改任何响应之前，你必须先定义一个模拟。该模拟由资源 url 描述，并可以通过[请求方法](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)或[请求头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers)进行过滤。资源使用 [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern) 进行匹配，其中 `*` 匹配任意字符序列。不带协议的 url 仅与请求的路径进行匹配，因此 `*/users/list` 会匹配任何源上的该路径：

```js
// 模拟所有以 "/users/list" 结尾的资源
const userListMock = await browser.mock('*/users/list')

// 或者你可以通过请求头或状态码过滤资源来指定模拟，
// 仅模拟对 json 资源的成功请求
const strictMock = await browser.mock('*', {
    // 模拟所有 json 响应
    requestHeaders: { 'Content-Type': 'application/json' },
    // 且请求成功的
    statusCode: 200
})

// 除了字符串，你还可以传入一个 `URLPattern`；该 polyfill
// 在不原生支持 URLPattern 的运行时中同样可用
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

单个 `*` 匹配任意字符，包括 `/`。在字符串模式中，WebdriverIO 会将 `**` 转换为 `*`，因此 `'**/api/**'` 与 `'*/api/*'` 相同。

具有相同 URL 模式和相同过滤选项的第二个模拟会替换第一个：WebdriverIO 会恢复第一个模拟，使其不再修改请求或记录调用。若要保留两个模拟，请为它们设置不同的过滤选项。例如，字符串 `'**/users'` 和 `'*/users'` 是同一个模拟，而 `'*/users'` 和带有 `{ method: 'POST' }` 的 `'*/users'` 是两个模拟。

:::

:::warning

WebdriverIO 不会修改 `URLPattern` 对象。在对象中请使用单个 `*`：在固定文本之前重复使用通配符，例如 `{ pathname: '**/api/**' }`，可能会在不匹配的长 URL 上导致匹配非常缓慢，并使测试卡死。参见 [issue #13548](https://github.com/webdriverio/webdriverio/issues/13548)。

在组件测试中，请使用固定的协议和主机名，使运行器流量不被拦截；参见[组件测试请求模拟](/docs/component-testing/mocking#requests)。

:::

## 指定自定义响应 {#specifying-custom-responses}

定义模拟后，你可以为其定义自定义响应。这些自定义响应可以是用于返回 JSON 的对象、用于返回自定义夹具的本地文件，或是用于将响应替换为互联网资源的网络资源。

### 模拟 API 请求 {#mocking-api-requests}

要模拟期望返回 JSON 响应的 API 请求，你只需在模拟对象上调用 `respond`，并传入你想返回的任意对象，例如：

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/')

mock.respond([{
    title: 'Injected (non) completed Todo',
    order: null,
    completed: false
}, {
    title: 'Injected completed Todo',
    order: null,
    completed: true
}], {
    headers: {
        'Access-Control-Allow-Origin': '*'
    },
    fetchResponse: false
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li').map(el => el.getText()))
// 输出: "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

你还可以通过传入一些模拟响应参数来修改响应头以及状态码，如下所示：

```js
mock.respond({ ... }, {
    // 以状态码 404 响应
    statusCode: 404,
    // 将响应头与以下请求头合并
    headers: { 'x-custom-header': 'foobar' }
})
```

如果你希望模拟完全不调用后端，可以为 `fetchResponse` 标志传入 `false`。

```js
mock.respond({ ... }, {
    // 不调用实际的后端
    fetchResponse: false
})
```

`fetchResponse: false` 永远不会调用后端。使用 `statusCode` 或 `responseHeaders` 过滤器创建的模拟需要该响应来判断是否匹配，因此如果将两者组合使用，`respond()` 和 `respondOnce()` 会抛出错误。请移除响应过滤器，或者不设置 `fetchResponse`，以便模拟可以读取后端响应后再进行替换。

建议将自定义响应存储在夹具文件中，这样你就可以在测试中直接引入它们，如下所示：

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### 模拟文本资源 {#mocking-text-resources}

如果你想修改 JavaScript、CSS 文件或其他基于文本的资源，只需传入一个文件路径，WebdriverIO 就会用它替换原始资源，例如：

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// 或者用你的自定义 JS 响应
scriptMock.respond('alert("I am a mocked resource")')
```

### 重定向网络资源 {#redirect-web-resources}

如果你想要的响应已经托管在网络上，你也可以直接用另一个网络资源替换某个网络资源。这既适用于单个页面资源，也适用于网页本身，例如：

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // 返回 "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js"
```

### 动态响应 {#dynamic-responses}

如果你的模拟响应依赖于原始资源响应，你还可以通过传入一个函数来动态修改资源，该函数接收原始响应作为参数，并根据返回值设置模拟，例如：

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // 将 todo 内容替换为其列表序号
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// 返回
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## 中止模拟 {#aborting-mocks}

除了返回自定义响应，你还可以使用以下 HTTP 错误之一直接中止请求：

- Failed
- Aborted
- TimedOut
- AccessDenied
- ConnectionClosed
- ConnectionReset
- ConnectionRefused
- ConnectionAborted
- ConnectionFailed
- NameNotResolved
- InternetDisconnected
- AddressUnreachable
- BlockedByClient
- BlockedByResponse

如果你想屏蔽页面中对功能测试有负面影响的第三方脚本，这非常有用。你只需调用 `abort` 或 `abortOnce` 即可中止模拟，例如：

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## 侦听器 {#spies}

每个模拟都自动是一个侦听器，它会统计浏览器对该资源发出的请求数量。如果你没有为模拟设置自定义响应或中止原因，它会继续使用你通常会收到的默认响应。这使你可以检查浏览器发出请求的次数，例如对某个 API 端点的请求。

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // 返回 0

// 注册用户
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// 检查是否发出了 API 请求
expect(mock.calls.length).toBe(1)

// 断言响应
expect(mock.calls[0].body).toEqual({ success: true })
```

如果你需要等待某个匹配的请求完成响应，请使用 `mock.waitForResponse(options)`。参见 API 参考：[waitForResponse](/docs/api/mock/waitForResponse)。

## 多远程 {#multi-remote}

在[多远程](/docs/multiremote)浏览器上，`mock()` 返回的是一个 `MultiRemoteMock`，而不是单个 `Mock`。`respond()` 和 `restore()` 等方法会在每个实例上运行。`waitForResponse()` 会等待直到每个实例都收到匹配的响应。捕获的请求保存在对应浏览器的模拟上：

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// 在每个浏览器中注册用户，以便每个会话都发送该请求
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

`mock.instances` 按模拟创建的顺序列出这些名称。当名称不在该列表中时，`getInstance` 会抛出 `Multi-remote object has no instance named "<name>"`。通过 `browser.select('myFirefoxBrowser', 'myChromeBrowser')` 创建的模拟会将 Firefox 列在首位，这可能与 `browser.instances` 的顺序不同。

若只想为某一个浏览器设置桩，请在该实例上调用 `mock()`：

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```