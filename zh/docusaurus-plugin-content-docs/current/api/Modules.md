---
id: modules
title: 模块
---

WebdriverIO 向 NPM 及其他注册表发布了多个模块，你可以使用它们来构建自己的自动化框架。有关 WebdriverIO 设置类型的更多文档，请参见[此处](/docs/setuptypes)。

## `webdriver` 和 `devtools` {#webdriver-and-devtools}

协议包（[`webdriver`](https://www.npmjs.com/package/webdriver) 和 [`devtools`](https://www.npmjs.com/package/devtools)）暴露了一个类，该类附带以下静态函数，可用于启动会话：

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

使用特定的 capabilities 启动一个新会话。根据会话响应，将提供来自不同协议的命令。

##### 参数 {#paramaters}

- `options`：[WebDriver 选项](/docs/configuration#webdriver-options)
- `modifier`：允许在返回客户端实例之前对其进行修改的函数
- `userPrototype`：允许扩展实例原型的属性对象
- `customCommandWrapper`：允许在函数调用外围包装功能的函数

##### 返回值 {#returns}

- [Browser](/docs/api/browser) 对象

##### 示例 {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

附加到正在运行的 WebDriver 或 DevTools 会话。

##### 参数 {#paramaters-1}

- `attachInstance`：要附加会话的实例，或者至少是一个带有 `sessionId` 属性的对象（例如 `{ sessionId: 'xxx' }`）
- `modifier`：允许在返回客户端实例之前对其进行修改的函数
- `userPrototype`：允许扩展实例原型的属性对象
- `customCommandWrapper`：允许在函数调用外围包装功能的函数

##### 返回值 {#returns-1}

- [Browser](/docs/api/browser) 对象

##### 示例 {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

根据提供的实例重新加载会话。

##### 参数 {#paramaters-2}

- `instance`：要重新加载的包实例

##### 示例 {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

与协议包（`webdriver` 和 `devtools`）类似，你也可以使用 WebdriverIO 包的 API 来管理会话。这些 API 可以通过 `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` 导入，并包含以下功能：

#### `remote(options, modifier)` {#remoteoptions-modifier}

启动一个 WebdriverIO 会话。该实例包含协议包中的所有命令，同时还提供额外的高阶函数，请参阅 [API 文档](/docs/api)。

##### 参数 {#paramaters-3}

- `options`：[WebdriverIO 选项](/docs/configuration#webdriverio)
- `modifier`：允许在返回客户端实例之前对其进行修改的函数

##### 返回值 {#returns-2}

- [Browser](/docs/api/browser) 对象

##### 示例 {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

附加到正在运行的 WebdriverIO 会话。

##### 参数 {#paramaters-4}

- `attachOptions`：要附加会话的实例，或者至少是一个带有 `sessionId` 属性的对象（例如 `{ sessionId: 'xxx' }`）

##### 返回值 {#returns-3}

- [Browser](/docs/api/browser) 对象

##### 示例 {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

初始化一个 multi-remote 实例，使你可以在单个实例中控制多个会话。具体用例请查看我们的 [multi-remote 示例](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote)。

##### 参数 {#paramaters-5}

- `multiRemoteOptions`：一个对象，其键表示浏览器名称，值为对应的 [WebdriverIO 选项](/docs/configuration#webdriverio)。

##### 返回值 {#returns-4}

- [Browser](/docs/api/browser) 对象

##### 示例 {#example-5}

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
// 返回 ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

将一个 multi-remote 实例附加到已在运行的会话上，例如用于复用先前 `multiRemote` 调用所创建的会话。如果某个实例附加失败，该函数会以该错误 reject，且会话保持打开状态：它们归调用方所有。已成功附加的实例会关闭其 WebDriver Bidi 连接。

##### 参数 {#paramaters-6}

- `attachOptions`：一个对象，其键表示浏览器名称，值为对应会话的 [`attach`](#attachattachoptions) 选项（至少包含 `sessionId`）
- `automationProtocol`（可选）：multi-remote 实例的自动化协议，与 `multiRemote` 相同

##### 返回值 {#returns-5}

- 包含已附加实例的 [Browser](/docs/api/browser) 对象，实例顺序与 `attachOptions` 一致

##### 示例 {#example-6}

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

一个包含特殊字符常量的对象，用于配合 [`browser.keys`](/docs/api/browser/keys) 命令使用。这些常量表示可以发送到浏览器的特殊按键，例如 `Enter`、`Tab`、`Escape`、方向键、功能键等。

##### 示例 {#example-7}

```js
import { Key } from 'webdriverio'

// 按下 Enter 键
await browser.keys(Key.Enter)

// 使用 Ctrl+A 全选（跨平台可用）
await browser.keys([Key.Ctrl, 'a'])

// 使用方向键导航
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### 可用按键 {#available-keys}

以下特殊按键可通过 `Key` 对象使用：

**修饰键：**

| 常量 | 描述 |
|----------|-------------|
| `Key.Ctrl` | 跨平台控制键（Mac 上为 Command，Windows/Linux 上为 Control） |
| `Key.Control` | Control 键 |
| `Key.Shift` | Shift 键 |
| `Key.Alt` | Alt 键 |
| `Key.Command` | Command 键（Mac） |
| `Key.NULL` | Null/释放键 —— 释放当前按住的所有修饰键 |

**导航键：**

| 常量 | 描述 |
|----------|-------------|
| `Key.Cancel` | Cancel 键 |
| `Key.Help` | Help 键 |
| `Key.Backspace` | Backspace 键 |
| `Key.Tab` | Tab 键 |
| `Key.Clear` | Clear 键 |
| `Key.Return` | Return 键 |
| `Key.Enter` | Enter 键 |
| `Key.Pause` | Pause 键 |
| `Key.Escape` | Escape 键 |
| `Key.Space` | 空格键 |
| `Key.PageUp` | Page Up 键 |
| `Key.PageDown` | Page Down 键 |
| `Key.End` | End 键 |
| `Key.Home` | Home 键 |
| `Key.ArrowLeft` | 左方向键 |
| `Key.ArrowUp` | 上方向键 |
| `Key.ArrowRight` | 右方向键 |
| `Key.ArrowDown` | 下方向键 |
| `Key.Insert` | Insert 键 |
| `Key.Delete` | Delete 键 |

**字符键：**

| 常量 | 描述 |
|----------|-------------|
| `Key.Semicolon` | 分号键 |
| `Key.Equals` | 等号键 |

**数字小键盘按键：**

| 常量 | 描述 |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | 小键盘 0-9 |
| `Key.Multiply` | 小键盘乘号 |
| `Key.Add` | 小键盘加号 |
| `Key.Separator` | 小键盘分隔符 |
| `Key.Subtract` | 小键盘减号 |
| `Key.Decimal` | 小键盘小数点 |
| `Key.Divide` | 小键盘除号 |

**功能键：**

| 常量 | 描述 |
|----------|-------------|
| `Key.F1` - `Key.F12` | 功能键 F1 至 F12 |

**其他按键：**

| 常量 | 描述 |
|----------|-------------|
| `Key.ZenkakuHankaku` | 全角/半角键（日语） |

:::info 跨平台修饰键

`Key.Ctrl` 常量提供了一种在不同操作系统上使用"控制"修饰键的便捷方式。在 macOS 上，它映射为 `Command` 键；而在 Windows 和 Linux 上，它映射为 `Control` 键。当编写需要在多个平台上运行的测试时，这非常有用，例如全选（`Ctrl+A`）、复制（`Ctrl+C`）或粘贴（`Ctrl+V`）操作。

:::

## `@wdio/cli` {#wdiocli}

除了调用 `wdio` 命令之外，你还可以将测试运行器作为模块引入，并在任意环境中运行它。为此，你需要像下面这样将 `@wdio/cli` 包作为模块引入：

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

之后，创建一个 launcher 实例并运行测试。

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

`Launcher` 类的构造函数需要配置文件的 URL，以及一个 `opts` 对象，其中的设置会覆盖配置文件中的设置。

##### 参数 {#paramaters-7}

- `configPath`：要运行的 `wdio.conf.js` 的路径
- `opts`：用于覆盖配置文件中值的参数（[`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)）

##### 示例 {#example-8}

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

`run` 命令返回一个 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)。无论测试运行成功还是失败，它都会被 resolve；如果 launcher 无法启动运行测试，它会被 reject。

## `@wdio/browser-runner` {#wdiobrowser-runner}

使用 WebdriverIO 的 [browser runner](/docs/runner#browser-runner) 运行单元测试或组件测试时，你可以为测试导入模拟工具，例如：

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

以下命名导出可供使用：

#### `fn` {#fn}

模拟函数，更多信息请参阅官方 [Vitest 文档](https://vitest.dev/api/mock.html#mock-functions)。

#### `spyOn` {#spyon}

间谍（spy）函数，更多信息请参阅官方 [Vitest 文档](https://vitest.dev/api/mock.html#mock-functions)。

#### `mock` {#mock}

用于模拟文件或依赖模块的方法。

##### 参数 {#paramaters-8}

- `moduleName`：要模拟的文件的相对路径或模块名称。
- `factory`：返回模拟值的函数（可选）

##### 示例 {#example-9}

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

取消对在手动模拟（`__mocks__`）目录中定义的依赖的模拟。

##### 参数 {#paramaters-9}

- `moduleName`：要取消模拟的模块名称。

##### 示例 {#example-10}

```js
unmock('lodash')
```