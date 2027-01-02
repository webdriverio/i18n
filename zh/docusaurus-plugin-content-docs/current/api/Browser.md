---
id: browser
title: Browser 对象
description: Browser 对象是用于控制浏览器或移动设备的会话实例，本文介绍其属性、方法、标志和事件。
---

__继承自：__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

Browser 对象是你用来控制浏览器或移动设备的会话实例。如果你使用 WDIO 测试运行器，可以通过全局的 `browser` 或 `driver` 对象访问 WebDriver 实例，也可以通过 [`@wdio/globals`](/docs/api/globals) 导入它。如果你以独立模式使用 WebdriverIO，browser 对象由 [`remote`](/docs/api/modules#remoteoptions-modifier) 方法返回。

会话由测试运行器初始化，会话的结束同样由测试运行器进程完成。

## 属性 {#properties}

browser 对象具有以下属性：

| 名称 | 类型 | 详情 |
| ---- | ---- | ------- |
| `capabilities` | `Object` | 远程服务器分配的 capabilities。<br /><b>示例：</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | 向远程服务器请求的 capabilities。<br /><b>示例：</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | 远程服务器分配的会话 ID。 |
| `options` | `Object` | WebdriverIO [选项](/docs/configuration)，取决于 browser 对象的创建方式。查看更多[设置类型](/docs/setuptypes)。 |
| `commandList` | `String[]` | 注册到浏览器实例的命令列表 |
| `isChrome` | `Boolean` | 指示是否为 Chrome 实例 |
| `isFirefox` | `Boolean` | 指示是否为 Firefox 实例 |
| `isBidi` | `Boolean` | 指示此会话是否使用 Bidi |
| `isSauce` | `Boolean` | 指示此会话是否运行在 Sauce Labs 上 |
| `isMacApp` | `Boolean` | 指示此会话是否针对原生 Mac 应用运行 |
| `isWindowsApp` | `Boolean` | 指示此会话是否针对原生 Windows 应用运行 |
| `isMobile` | `Boolean` | 指示是否为移动端会话。详见[移动端标志](#mobile-flags)。 |
| `isAppium` | `Boolean` | 指示由 Appium 驱动的会话，包括所有移动端会话以及所有非移动端的 Appium 驱动会话，例如 Appium 的 `safari`、`gecko` 或 `chromium` 驱动。详见 [Appium 标志](#appium-flag)。 |
| `isIOS` | `Boolean` | 指示是否为 iOS 会话。详见[移动端标志](#mobile-flags)。 |
| `isAndroid` | `Boolean` | 指示是否为 Android 会话。详见[移动端标志](#mobile-flags)。 |
| `isNativeContext` | `Boolean`  | 指示移动设备是否处于 `NATIVE_APP` 上下文中。详见[移动端标志](#mobile-flags)。 |
| `mobileContext` | `string`  | 提供驱动当前所处的**当前**上下文，例如 `NATIVE_APP`、Android 的 `WEBVIEW_<packageName>` 或 iOS 的 `WEBVIEW_<pid>`。它可以为你节省一次额外的 WebDriver `driver.getContext()` 调用。详见[移动端标志](#mobile-flags)。 |


## 方法 {#methods}

根据会话所使用的自动化后端，WebdriverIO 会识别哪些[协议命令](/docs/api/protocols)将被附加到 [browser 对象](/docs/api/browser)上。例如，如果你在 Chrome 中运行自动化会话，你将可以使用 Chromium 特定的命令，如 [`elementHover`](/docs/api/chromium#elementhover)，但无法使用任何 [Appium 命令](/docs/api/appium)。Appium 命令会附加到每个由 Appium 驱动的会话上，参见 [Appium 标志](#appium-flag)。

此外，WebdriverIO 还提供了一组推荐使用的便捷方法，用于与页面上的[浏览器](/docs/api/browser)或[元素](/docs/api/element)进行交互。

除此之外，还可以使用以下命令：

| 名称 | 参数 | 详情 |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName`（类型：`String`）<br />- `fn`（类型：`Function`）<br />- `attachToElement`（类型：`boolean`） | 允许定义可从 browser 对象调用的自定义命令，以便进行组合。详情请参阅[自定义命令](/docs/customcommands)指南。 |
| `overwriteCommand` | - `commandName`（类型：`String`）<br />- `fn`（类型：`Function`）<br />- `attachToElement`（类型：`boolean`） | 允许使用自定义功能覆盖任何浏览器命令。请谨慎使用，因为这可能会让框架用户感到困惑。详情请参阅[自定义命令](/docs/customcommands#overwriting-native-commands)指南。 |
| `addLocatorStrategy` | - `strategyName`（类型：`String`）<br />- `fn`（类型：`Function`） | 允许定义自定义选择器策略，详情请参阅[选择器](/docs/selectors#custom-selector-strategies)指南。 |

## 备注 {#remarks}

### 移动端标志 {#mobile-flags}

如果你需要根据会话是否运行在移动设备上来调整测试，可以通过移动端标志进行检查。

例如，给定以下配置：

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

你可以在测试中这样访问这些标志：

```js
// 注意：`driver` 等同于 `browser` 对象，但在语义上更准确
// 你可以自行选择使用哪个全局变量
console.log(driver.isMobile) // 输出：true
console.log(driver.isIOS) // 输出：true
console.log(driver.isAndroid) // 输出：false
```

这很有用，例如当你想根据设备类型在[页面对象](../pageobjects)中定义选择器时，可以这样做：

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

你还可以使用这些标志，仅针对特定设备类型运行某些测试：

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // 仅在 Android 设备上运行测试
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Appium 标志 {#appium-flag}

对于每个由 Appium 驱动的会话，`isAppium` 标志均为 `true`。这包括所有移动端会话，也包括那些不自动化移动设备、且 `isMobile` 为 `false` 的 Appium 驱动会话，例如 Appium 的 `safari`、`gecko` 或 `chromium` 驱动：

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
console.log(driver.isMobile) // 输出：false
console.log(driver.isAppium) // 输出：true
```

WebdriverIO 会将 [Appium 命令](/docs/api/appium)附加到所有这些会话上。它并不知道哪个 Appium 驱动支持哪些命令：如果某个驱动未实现某个命令，该命令将以驱动返回的错误而失败。

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### 事件 {#events}
browser 对象是一个 EventEmitter，会针对你的使用场景触发一些事件。

以下是事件列表。请注意，这还不是可用事件的完整列表。
欢迎在此添加更多事件的描述，为更新文档做出贡献。

#### `command` {#command}

每当 WebdriverIO 发送 WebDriver Classic 命令时，都会触发此事件。它包含以下信息：

- `command`：命令名称，例如 `navigateTo`
- `method`：用于发送命令请求的 HTTP 方法，例如 `POST`
- `endpoint`：命令端点，例如 `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`：命令负载，例如 `{ url: 'https://webdriver.io' }`

#### `result` {#result}

每当 WebdriverIO 收到 WebDriver Classic 命令的结果时，都会触发此事件。它包含与 `command` 事件相同的信息，此外还包含以下信息：

- `result`：命令结果

#### `bidiCommand` {#bidicommand}

每当 WebdriverIO 向浏览器驱动发送 WebDriver Bidi 命令时，都会触发此事件。它包含以下信息：

- `method`：WebDriver Bidi 命令方法
- `params`：相关的命令参数（参见 [API](/docs/api/webdriverBidi)）
- `id`：命令 ID，与该命令的 `bidiResult` 事件中的 ID 相同

#### `bidiResult` {#bidiresult}

命令执行成功时，事件负载为：

- `type`：`success`
- `id`：命令 ID
- `result`：命令结果（参见 [API](/docs/api/webdriverBidi)）

命令出错时，事件负载为：

- `type`：`error`
- `id`：命令 ID
- `error`：错误代码，例如 `invalid argument`
- `message`：错误详情
- `stacktrace`：堆栈跟踪

#### `request.start` {#requeststart}
此事件在 WebDriver 请求发送到驱动之前触发。它包含有关请求及其负载的信息。

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
此事件在发往驱动的请求收到响应后触发。事件对象要么包含作为结果的响应体，要么在 WebDriver 命令失败时包含一个错误。

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
当 WebdriverIO 尝试重试运行命令时（例如由于网络问题），retry 事件可以通知你。它包含导致重试的错误信息以及已完成的重试次数。

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
这是一个用于衡量 WebDriver 级别操作的事件。每当 WebdriverIO 向 WebDriver 后端发送请求时，都会触发此事件，并附带一些有用的信息：

- `durationMillisecond`：请求的持续时间，单位为毫秒。
- `error`：请求失败时的错误对象。
- `request`：请求对象。你可以从中找到 url、method、headers 等信息。
- `retryCount`：如果为 `0`，表示该请求是第一次尝试。当 WebDriverIO 在底层进行重试时，该值会递增。
- `success`：表示请求是否成功的布尔值。如果为 `false`，还会提供 `error` 属性。

事件示例：
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### 自定义命令 {#custom-commands}

你可以在浏览器作用域上设置自定义命令，以抽象出常用的工作流程。更多信息请查看我们的[自定义命令](/docs/customcommands#adding-custom-commands)指南。