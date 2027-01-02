---
id: selenium
title: Selenium DevTools
description: "在 JavaScript 或 Python 中为 Selenium WebDriver 测试添加 DevTools 调试界面，支持任意测试运行器，并可启用追踪模式。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

[WebdriverIO DevTools](https://github.com/webdriverio/devtools) 的 Selenium WebDriver 适配器，用于在 **JavaScript** 或 **Python** 中配合任意测试运行器调试 Selenium 测试：提供实时仪表板和可回放的追踪文件，包含每个步骤的截图、页面、网络请求和控制台。

JavaScript 支持 **Mocha**、**Jest**、**Cucumber** 或纯脚本——插件会自动检测运行器并相应地接入测试边界。Python 支持 **pytest** 或纯脚本，在 pytest 下完全无需修改测试文件。

要找出测试失败的原因（无论是在本机上失败还是仅在 CI 中失败），请参阅[调试 Selenium 测试](/docs/devtools/debug-selenium-tests)。本页是所有设置和选项的参考文档。

在下方标签页中选择你的语言；该选择会在整个页面中保持一致。

## 安装 {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

需要 Node.js 22.23.4+、24.22.1+ 或 26.15.1+，以及 `selenium-webdriver` 4.8 或更高版本。编码屏幕录制 `.webm` 需要 `PATH` 中有 `ffmpeg`。

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**需要 Python 3.10+ 和 `selenium>=4.44`。** 两者都已在包元数据中声明，因此 pip 会强制执行这些要求，而不是让你在运行时才发现 Network 标签页是空的。网络捕获通过 selenium 在 4.44 中重新生成的公共 BiDi 事件 API 进行订阅；它所取代的私有连接在同一版本中被移除，因此 4.44 决定了 Python 的最低版本要求。

然后安装后端（只需一次）：

```bash
selenium-devtools install-backend
```

pip 无法替你完成这一步：wheel 没有安装钩子，而后端是一个 Node 包。跳过这一步运行仍然可以工作，会在首次使用时回退为通过 `npx` 获取 `@wdio/devtools-backend`。但这种回退方式每次运行都要访问一次包仓库，并且如果代理拒绝该包，会在会话中途失败。`selenium-devtools backend-path` 会告诉你后端是否已安装，`install-backend --force` 会重新安装损坏的后端，`uninstall-backend` 会将其删除。安装位置在 `$XDG_CACHE_HOME` 下（默认为 `~/.cache`）。

如果 `PATH` 中的 `chromedriver` 与你的 Chrome 版本不匹配，所有 Selenium 运行都会失败；如果 `PATH` 中没有 chromedriver，Selenium Manager 会解析出匹配的版本。

</TabItem>
</Tabs>

## 设置 {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

最少只需在测试文件中添加一行导入：`import '@wdio/selenium-devtools'`。在 Mocha、Jest 和 Cucumber 下无需其他操作；`DevTools.configure(...)` 是可选的，仅用于修改默认值。

下面每个代码块都是一个**完整、可直接复制粘贴的示例**，包含 `DevTools.configure(...)` 调用。选择你使用的运行器，将代码片段放入项目中并运行即可。

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

运行：

```bash
mocha --timeout 60000 tests/example.test.js
```

> 另一种方式：跳过每个文件中的导入，使用 `mocha --require @wdio/selenium-devtools` 在整个运行中加载一次插件。如果需要非默认选项，仍需在某处调用一次 `DevTools.configure(...)`。

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`：

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

运行（ESM 需要实验性标志）：

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Cucumber 的分离式布局意味着需要三个小文件——一个用于加载插件，一个用于 World/钩子，一个用于步骤定义。

`features/support/setup.js` - 加载插件并配置一次：

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - 驱动程序生命周期：

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - 将 setup 文件**放在第一位**，以便插件在任何步骤运行之前修补 Selenium：

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

运行：

```bash
cucumber-js --config cucumber.json
```

### 纯 Node 脚本（无测试运行器） {#plain-node-script-no-test-runner}

如果你直接运行 `node tests/google.test.js`，就没有可供插件自动挂钩的运行器。默认情况下，仪表板中会显示一个代表整个脚本的 "Selenium Session" 测试：脚本结束时，它会被标记为通过（或保持其已有的状态），其测试套件也会被收尾，因此仪表板会将该运行显示为已完成。即使脚本退出驱动程序后又构建了另一个，它仍然是同一个测试。要获得具名的测试边界，请在你的操作前后调用 `DevTools.startTest` / `endTest`；通过 `startTest` 打开的测试由你自己的 `endTest` 关闭，而不是在脚本结束时关闭：

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // 可选 - 为测试行命名

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> 仅在纯 Node 脚本中使用 `startTest` / `endTest`。在 Mocha / Jest / Cucumber 下，插件已经知道每个测试何时开始和结束——手动调用这些方法会产生重复的行。

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

测试文件中无需添加任何内容——插件会被自动发现，通过一个标志为本次运行启用它：

```bash
pytest --devtools tests/              # 实时仪表板
pytest --devtools-trace tests/        # 改为写入追踪归档（隐含 --devtools）
```

或者将该选择提交到项目中，这样就没人需要记住这个标志：

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # 使用追踪归档而非仪表板
# devtools_trace_granularity = "test"            # ... 每个测试一个归档
# devtools_trace_policy = "retain-on-failure"    # ... 仅保留失败的部分
```

带有 `[pytest]` 节的 `pytest.ini` 也接受相同的键。两个追踪设置在[生成多少归档，保留哪些](#how-many-archives-and-which-ones-to-keep)中介绍。

捕获始终需要主动选择启用——安装该包绝不能改变现有测试套件的行为。唯一的区别在于你*如何*表示同意：

| 启用方式 | 作用范围 |
|---|---|
| `--devtools` / `--devtools-trace` | 本次运行 |
| `[tool.pytest.ini_options]` 中的 `devtools` / `devtools_trace` | 本项目 |
| `DEVTOOLS_ENABLE=1`（或 `DEVTOOLS_PORT=<n>`，它还会连接到已在运行的仪表板） | 当前 shell——适用于 CI |

优先级从高到低：CLI，然后是 ini，然后是环境变量。`pytest -o devtools=false` 可在单次运行中关闭项目默认值，这也是为什么没有 `--no-devtools`。`DEVTOOLS_TRACE=1` 选择追踪模式，但其本身**不会**开启捕获，因此为你自己的脚本导出该变量时，永远不会意外捕获你没有要求捕获的 pytest 运行。

在实时模式下，仪表板会在一个专用浏览器窗口中打开，并且**在运行结束后保持打开**，以便你检查发生了什么；关闭它（或按 `Ctrl-C`）即可结束。即使你选择了启用，有两类运行仍不会被捕获：`--collect-only`（不执行任何内容），以及没有收集到任何测试的运行——否则一个输错的路径会让你的终端停留在一个空的仪表板上。

### 纯 Python 脚本（无测试运行器） {#plain-python-script-no-test-runner}

在现有 Selenium 代码前后加两行：

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # 打开仪表板，捕获每条命令
# devtools.enable(trace=True)         # 或者：写入 trace.zip，不打开窗口

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # 保持界面打开以便检查（未打开窗口时无操作）
devtools.disable()
```

如果后端无法启动或无法访问，`enable()` 会记录一条警告并返回 `None`。捕获会被跳过，你的测试仍会运行——缺少仪表板永远不会导致测试套件失败。

### 并行运行（`pytest -n`） {#parallel-runs-pytest--n}

**pytest-xdist 无需额外配置即可工作。** 向同一次运行报告的所有进程必须对运行 ID 达成一致，否则后端会把每次连接视为新的运行，并清除上一次捕获的内容。使用 xdist 时它们能够达成一致：插件也会在**控制器**中加载，在那里启用捕获会在 xdist 生成任何 worker 之前解析出 ID——worker 是子进程，因此会继承它。

真正会被视为独立运行的情况：两次独立的 `pytest` 调用，或在没有该环境的情况下启动的 worker。自行导出 `DEVTOOLS_RUN_ID` 可将这些进程合并为一次运行。

### 运行控制（Run、Rerun、Run-all） {#run-controls-run-rerun-run-all}

这三个控制在 pytest 下和纯脚本中都可用。重新运行并不是发送给正在运行的进程的消息：后端会根据适配器在启动时发布的命令生成一个全新的进程，无法服务的控制会保持禁用并显示原因。

- 在 pytest 下，每个控制通过 **nodeid**（`file.py`、`file.py::Class`、`file.py::Class::test`）选择对应的行，并使用运行你测试的解释器。对于纯脚本，三者都会重新启动该脚本。
- 缩小运行范围的选项会在定向重新运行中被丢弃：`-k`、`-m`、`--deselect`、`--lf`/`--ff`/`--sw`，以及 `-n`/`--dist`。保留下来的过滤器只可能把指定的测试过滤为空，而 pytest 会将其报告为正常退出。
- 重新运行会在 pytest 的 **rootdir** 中生成，Run-all 命令中的位置路径会被转换为绝对路径。携带*相对*路径的选项（`-c`、`--junitxml`）在重新运行时会相对于 rootdir 解析。
- 重新运行会报告到**你按下按钮的那个仪表板**中，不会打开第二个窗口。即使在定向重新运行之后，Run-all 仍保留你最初的调用命令。

两个限制：在你连接时已在运行的仪表板会保留其启动时的目录；在 `pytest -n` 下，仪表板的状态属于最后连接的那个 worker。

### Preserve & Rerun {#preserve--rerun}

失败的行在 Rerun 旁边还有第二个按钮。它会为本次尝试创建快照、重新运行测试，并由 **Compare** 标签页对比两次运行：并排显示命令、控制台和网络。快照在重新运行开始前创建；在新运行已连接后再进行保留会被拒绝（HTTP 409）。普通的 Rerun 会丢弃所有基线，因此在普通重新运行后 Compare 标签页会消失。

</TabItem>
</Tabs>

## 配置选项 {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| 选项 | 类型 | 默认值 | 描述 |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools 后端服务器的端口。如果已被占用则自动递增。 |
| `hostname` | `string` | `'localhost'` | 后端服务器绑定的主机名。 |
| `openUi` | `boolean` | `true` | 在新的 Chrome 窗口中自动打开 DevTools UI。在 CI 中设为 `false`。 |
| `captureScreenshots` | `boolean` | `true` | 每个成功的 WebDriver 命令之后捕获一张截图。 |
| `headless` | `boolean` | `false` | 以无头模式运行**测试**浏览器（注入 `--headless=old`）。DevTools UI 窗口不受影响。 |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | 按会话录制 `.webm` 视频。选项与 [WebdriverIO Screencast](/docs/devtools/wdio/screencast) 页面一致。 |
| `rerunCommand` | `string` | 自动 | 按测试重新运行的命令模板，会替换其中的 `{{testName}}`。如果省略，则根据运行器的 argv 自动推导。 |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` 打开 DevTools UI；`trace` 跳过 UI，改为写入可移植的产物；[`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) 仅写入产物清单，不写追踪。参见 [Trace Mode](/docs/devtools/wdio/trace-mode)。会覆盖 `openUi`。 |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | 追踪产物的布局。仅在 `mode: 'trace'` 时适用。 |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | 每个会话 / spec 文件 / 测试生成一个追踪。`'test'` 会将每个追踪写入 `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`。仅在 `mode: 'trace'` 时适用。参见 [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)。 |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | 保留哪些追踪。与 `traceGranularity: 'test'` 搭配使用。仅在 `mode: 'trace'` 时适用。 |
| `filmstrip` | `boolean` | `true` | 将密集、连续的屏幕录制写入追踪，以便在播放器中逐帧拖动查看。仅在 `mode: 'trace'` 时适用。当某个命令或单次操作捕获占用驱动程序时，轮询录制器会跳过一次采样（一旦最新帧已过去三个间隔，它仍会进行轮询，因此最长间隔约为三个间隔加一次截图；但绝不会在点击、输入或捕获期间进行），并将每次操作捕获的截图保留为一帧，因此其轮询不会排在测试之前。 |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | 存储页面使用的样式表和字体，使播放器从归档而非站点回放它们；`'none'` 则不存储任何内容。图片始终从站点回放。仅在 `mode: 'trace'` 时适用。参见 [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)。 |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | 追踪模式 + `traceGranularity: 'test'`。按测试截图，当 Allure 运行器适配器处于活动状态时，通过 `allure-js-commons` 内联附加到 Allure（`image/png`）。 |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | 追踪模式 + `traceGranularity: 'test'`。按测试录制屏幕视频，按照给定策略保留，当 Allure 运行器适配器处于活动状态时，通过 `allure-js-commons` 内联附加到 Allure（`video/webm`）。 |
| `emitArtifactsManifest` | `boolean` | 自动 | 在追踪旁边写入 `devtools-artifacts-<sessionId>.json` 清单——这是报告器/CI 用于发现所生成产物的通用索引。默认关闭；当 `allure-js-commons` 运行时处于活动状态时**自动启用**。仅限追踪模式。 |
| `captureAssertions` | `boolean` | `true` | 将 `node:assert`、jest `expect` 和 chai 断言（通过和失败的）捕获为追踪操作行。参见[断言](#assertions)。设为 `false` 可选择退出。 |
| `recordOrder` | `boolean` | `false` | 记录每个页面接收其 `fetch`/XHR 响应、定时器、动画帧和输入事件的顺序，以及每个命令在其中所处的位置（每个命令额外一次页面调用），并随保留的测试和追踪文件一起保存。之后 Replay network 会按该顺序回放。参见[记录页面事件的顺序](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)。 |
| `maskInputs` | `boolean` | `true` | 在回放页面中将密码字段的值替换为 `••••`，并在命令行、网络、控制台和追踪中（实时模式和追踪模式均如此）隐去在其中输入的内容以及 `Authorization`、`Proxy-Authorization`、`Cookie` 和 `Set-Cookie` 标头的值。`false` 会同时关闭这两项（[参见密码遮蔽](/docs/devtools/dashboard#password-masking)和[机密信息隐去](/docs/devtools/dashboard#secret-redaction)） |
| `maskSelectors` | `string[]` | `[]` | 在回放页面中，同时遮蔽这些 CSS 选择器匹配到的每个元素及其内部所有内容的文本和值。 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | 在仪表板和追踪接收的所有内容中替换为 `••••` 的值，是对 `maskInputs` 隐去的已输入密码的补充：命令行、控制台、网络、DOM、源代码。`{ env: 'NAME' }` 在启动时从该变量读取值；少于 4 个字符的值会被忽略并发出警告（[参见机密信息隐去](/docs/devtools/dashboard#secret-redaction)） |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` 和 `hostname` 仅在后端启动前生效，而后端在构建第一个驱动程序时启动，因此请在此之前调用 `DevTools.configure(...)`；之后的调用会忽略它们并发出警告。无论这两项如何设置，重新运行都会沿用其父进程的后端。

> **对于 CI**，请同时设置 `headless: true`（隐藏测试浏览器）和 `openUi: false`（不尝试打开仪表板窗口——CI 环境没有显示器）。后端会继续在配置的端口上运行，因此如有需要，你之后仍可打开 UI。

### 断言 {#assertions}

通过和失败的断言都会作为行出现在 Actions 列表和追踪中，失败会进入 Errors 标签页：

- **`node:assert`：** `assert.equal(actual, expected)` 是一个携带 **expected** 和 **actual** 的 `assert.equal` 行。
- **jest 的全局 `expect`：** 每次匹配器调用都是一行，以调用命名，例如 `expect.toBe`、`expect.not.toBe` 或 `expect.resolves.toEqual`。失败的行携带 jest 的消息和匹配器比较的值。spec 自行导入的 `expect`（`import { expect } from '@jest/globals'`）是独立的，不会被捕获。
- **chai：** `expect(x).to.equal(y)` 和 `x.should.equal(y)` 是 `expect.equal` 行（取反时为 `expect.not.equal`），`assert.equal(a, b)` 是 `assert.equal` 行。你的 spec 所解析到的那份 chai 会被捕获；在适配器加载之后注册的 chai 插件不会被捕获。

对从页面读取的值所做的断言会指明该值所读取自的元素，因此选中该行时会框出该元素：`expect(await heading.getText()).toBe('Secure Area')` 会携带查找 `heading` 时所用的定位器。jest 和 chai 自身的错误及输出保持不变。

</TabItem>
<TabItem value="python" label="Python">

没有选项对象——测试代码中不需要出现任何 devtools 专属内容。在 pytest 下，你以配置 pytest 的方式配置适配器；脚本则向 `enable()` 传递关键字参数；没有对应标志的内容都是环境变量。

| pytest 标志 | `[tool.pytest.ini_options]` | 效果 |
|---|---|---|
| `--devtools` | `devtools = true` | 捕获本次运行并打开仪表板。 |
| `--devtools-trace` | `devtools_trace = true` | 捕获本次运行并写入追踪归档，而不是打开仪表板。隐含 `--devtools`。 |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | 追踪模式：存储页面使用的样式表和字体（`styles`，默认值）或不存储任何内容（`none`）。参见[样式表和字体](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)。 |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | 整个运行一个归档（`session`，默认值）或每个测试一个归档。隐含 `--devtools-trace`，除非有显式的 `devtools_trace` 值优先于它（参见[优先级表](#how-many-archives-and-which-ones-to-keep)）。 |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | 哪些归档值得保留。同样隐含 `--devtools-trace`。参见[生成多少归档，保留哪些](#how-many-archives-and-which-ones-to-keep)。 |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | 在回放页面中按输入的原样记录密码字段，并停止从适配器发送的内容中隐去已输入的密码和凭据标头。参见[密码遮蔽](/docs/devtools/dashboard#password-masking)。 |
| `--devtools-mask-selector <css>`（可重复） | `devtools_mask_selectors`（每行一个） | 在回放页面中，同时遮蔽该选择器匹配到的每个元素的文本和值。 |
| `--devtools-record-order` | `devtools_record_order = true` | 记录每个页面的响应、定时器、帧和输入事件的顺序，并将每个命令放入其中，使 Replay network 按该顺序回放。也可在 `enable()` 中使用 `record_order=True` 或设置 `DEVTOOLS_RECORD_ORDER=1`。参见[记录页面事件的顺序](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)。 |
| `--devtools-secret <value>`（可重复） | | 从运行开始起，从适配器发送的所有内容中隐去该值。它会从仪表板保存的 Run-all 和重新运行命令中删除，因此仪表板发起的重新运行不会隐去它；建议优先使用 `--devtools-secret-env`。参见[机密信息隐去](/docs/devtools/dashboard#secret-redaction)。 |
| `--devtools-secret-env <NAME>`（可重复） | `devtools_secret_envs`（变量名，每行一个） | 隐去该环境变量的值（在启动时读取）；重新运行会继承它。`DEVTOOLS_SECRET_ENVS=NAME1,NAME2` 效果相同。 |

优先级从高到低：CLI，然后是 ini，然后是下面的环境变量。`pytest -o devtools=false` 可在一次运行中关闭项目默认值，`pytest -o devtools_trace_policy=on` 对其他任何选项也同样适用。

| 变量 | 效果 |
|---|---|
| `DEVTOOLS_ENABLE=1` | 在没有标志或 ini 选项开启捕获时，开启捕获。 |
| `DEVTOOLS_PORT=<n>` | 连接到已在该端口监听的仪表板；同时也表示选择启用。 |
| `DEVTOOLS_HOST=<host>` | 访问仪表板的主机（默认为 `localhost`）。 |
| `DEVTOOLS_TRACE=1` | 写入追踪归档，而不是打开仪表板。对纯脚本而言它选择了模式；在 pytest 下其本身不会启用运行。 |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | 追踪模式：整个运行一个归档，或每个测试一个。属于环境性设置，本身绝不会选择追踪模式——请与 `DEVTOOLS_TRACE=1` 搭配使用。 |
| `DEVTOOLS_TRACE_RESOURCES=none` | 追踪模式：归档中不存储样式表或字体。 |
| `DEVTOOLS_TRACE_POLICY=<policy>` | 追踪模式：哪些归档值得保留。属于环境性设置，本身绝不会选择追踪模式——请与 `DEVTOOLS_TRACE=1` 搭配使用。 |
| `DEVTOOLS_FILMSTRIP=0` | 追踪模式：不在归档中包含密集胶片条。 |
| `DEVTOOLS_A11Y=0` | 追踪模式：跳过每次操作的 A11y 树和元素矩形。 |
| `DEVTOOLS_MASK_INPUTS=0` | 在回放页面中按输入的原样记录密码字段，并停止从适配器发送的内容中隐去已输入的密码和凭据标头。 |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | 从适配器发送的所有内容中隐去这些环境变量的值（在启动时读取）。 |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | 以逗号分隔的 CSS 选择器，其匹配项也会在回放页面中被遮蔽。 |
| `DEVTOOLS_OPEN=0` | 不打开仪表板窗口（CI）。 |
| `DEVTOOLS_BIDI=0` | 禁用 BiDi，同时禁用控制台和网络捕获。 |
| `DEVTOOLS_RUN_ID=<id>` | 将多个进程合并为一次运行。 |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | 使用显式命令启动后端，而不是解析得到的命令。 |

以下变量由系统为你设置而非由你设置（列出它们是为了让你能识别出意外的值）：`DEVTOOLS_RUNNER_CWD`、`DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT`，以及 `DEVTOOLS_RERUN_LAUNCH_COMMAND`。

后端是一个 Node 应用程序，因此**在所有模式下都必须有 Node.js 22.23.4+、24.22.1+ 或 26.15.1+**（这些是首批包含针对 eMudhra 中间 CA 泄露事件的 CA 存储修复的版本，在 26 上也是首个包含 CVE-2026-143945 `JSON.parse` 修复的版本；奇数版本线 23 和 25 会被拒绝）——即使在从不打开仪表板窗口的追踪模式下也是如此。它不仅仅用于 UI：页面收集器由后端提供，整个事件流通过其 WebSocket 传输，在追踪模式下它还负责构建归档。`enable()` 会预先检查 Node，并指出缺少什么，而不是稍后以启动超时的形式失败。适配器会按以下顺序为你查找或启动后端：以重新运行方式生成本次运行的后端，然后是 `DEVTOOLS_PORT`（连接），然后是 `DEVTOOLS_BACKEND_CMD`，然后是通过 `selenium-devtools install-backend` 安装的后端，最后是 `npx @wdio/devtools-backend@<pinned version>`。锁定的版本随每个适配器版本固定，因此后端始终使用与适配器一致的通信协议。后端还提供适配器在每个命令之后运行的页面脚本（收集器的就绪探测、注入和排空，以及导航计时读取），因此这些脚本与 JavaScript 适配器运行的脚本相同。你自行启动的后端，或通过 `DEVTOOLS_PORT` 或 `DEVTOOLS_BACKEND_CMD` 连接的后端，必须至少与适配器锁定的版本一样新：如果版本较旧，运行会记录一条警告并在关闭 DOM 回放和导航计时的情况下继续。如果你更愿意自己管理后端，请参阅[单独运行后端](/docs/devtools/dashboard#running-the-backend-on-its-own)，或将 `DEVTOOLS_PORT` 指向你已经在运行的后端，这种情况下本地不需要 Node。

### 断言 {#assertions-1}

通过和失败的 `assert` 语句都会作为携带 **expected** 和 **actual** 的行出现，失败会进入 Errors 标签页。Python 的 `assert` 是语句而非调用，因此与 Node 适配器修补 `node:assert` 不同，这里没有可以包装的东西——结果来自运行器。

断言行同样会指明其值所读取自的元素，因此选中该行时会框出该元素：`assert heading.text == "Secure Area"` 会携带查找 `heading` 时所用的定位器，从 `get_attribute`、`is_displayed` 或任何其他元素读取得到的值也是如此。只有在同一测试中更早进行的读取才算数。从页面本身读取的值（例如 `driver.title` 或 `driver.current_url`）不会指明任何元素，即使某个元素的文本与之相同。

**在 pytest 下**，值来自断言重写器，因此每一行都携带真实的操作数。捕获*通过的*断言需要 pytest 的 `enable_assertion_pass_hook`，插件会自行开启它。有一点需要注意：pytest 是按模块、*在重写该模块时*决定是否发出该钩子的，因此如果某个模块的重写字节码在安装插件之前就已缓存，它只会报告失败。适配器会在收集时对此提示一次，并指出需要删除的缓存——这**并不**总是测试旁边的 `__pycache__`，因为 `sys.pycache_prefix`（在 macOS 的系统 Python 中默认设置）会把所有重写后的模块放到一个集中的目录树中。

**在纯脚本中**没有重写器，因此结果来自解释器的行事件，值从即将执行 assert 的帧中读取。只有无法执行你的代码的读取才会被解析：字面量或局部变量可以解析，属性或调用则不行，因为再次求值 `driver.current_url` 会发出另一条 WebDriver 命令。如果断言的观测值无法通过这种方式读取，则不会指明任何元素，因为仅根据期望值进行猜测可能会框出一个曾经显示过相同文本的元素。

</TabItem>
</Tabs>

## 追踪模式 {#trace-mode}

无头捕获路径，**两种语言均支持**——不会打开 DevTools UI 窗口，运行会将可移植的追踪归档写入 `test-results/` 文件夹，其结构与 WebdriverIO 追踪产物相同。两者的区别仅在于你可以对产物进行多少调整，以及由谁来构建它。

在任一语言的追踪模式运行中设置 `DEVTOOLS_CAPTURE_TIMING=1`，会为每次操作捕获计时。写入追踪时，运行会将按探测项分类的表格打印到 stderr，并将原始记录追加到追踪旁边的 `capture-timing-<pid>.ndjson` 中。它只做测量；参见[测量捕获开销](/docs/devtools/wdio/trace-mode#measuring-capture-cost)。

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

会话结束时，适配器会自行将 `trace-<sessionId>.zip`（或一个目录）写入位于已解析的测试 / 配置目录旁边的 `test-results/` 中。

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // 可选；默认为 'zip'
})
```

在追踪模式下，后端端口绑定、UI 窗口和 `screencast` 选项都会被跳过。有关完整的功能参考（产物内容、查看器、移动端测试、何时选择 `zip` 或 `ndjson-directory`），请参阅 [Trace Mode 页面](/docs/devtools/wdio/trace-mode)。

### 按测试的产物与保留 {#per-test-artifacts-and-retention}

在 `traceGranularity: 'test'` 下，每个测试都有自己的产物文件夹，由 `tracePolicy` 决定保留哪些（例如 `retain-on-failure`）。在该模式下，你还可以按测试捕获 `screenshot`（PNG）和 `video`（`.webm`），并启用写入追踪的密集 `filmstrip`，以便逐帧拖动查看。当 `allure-js-commons` 运行器适配器处于活动状态时，按测试的追踪 / 截图 / 视频会内联附加到 Allure 报告中（并且 `emitArtifactsManifest` 会自动启用）；否则它们会被写入 `test-results/` 并记录在清单中。

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

无需设置选项对象——在 pytest 下使用标志，在脚本中使用关键字参数：

```bash
pytest --devtools-trace tests/        # 隐含 --devtools
DEVTOOLS_TRACE=1 python3 login.py     # 纯脚本；等同于 devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # 写入 trace.zip，而不是打开仪表板
```

归档会放在第一条被捕获命令所在测试文件旁边的 `test-results/` 中——也就是屏幕录制视频已写入的同一目录——命名为 `trace-<sessionId>.zip`，如果你要求[每个测试一个归档](#how-many-archives-and-which-ones-to-keep)，则以每个测试命名。如果没有任何命令携带你代码中的源位置，则回退到当前目录下的 `test-results/`。

**不会打开仪表板窗口。** 产物就是输出，而实时运行会一直阻塞直到你关闭窗口——打开窗口会把写文件变成一个交互式会话。后端仍会启动，因为它负责*构建*归档：追踪转换是用 TypeScript 编写的，因此 Python 运行会向后端请求它们，而不是再附带一份副本。这是它与 JavaScript 适配器无需后端的追踪模式唯一的不同之处，也是[所有模式下都需要 Node.js 22.23.4+、24.22.1+ 或 26.15.1+](#configuration-options) 的原因。

与 JavaScript 适配器一样，追踪模式只在可能改变页面的命令之后才捕获页面（一张截图，页面上还有 A11y 树）。读取、等待或查找（`find_element`、`.text`、`is_displayed()`、`is_enabled()`、`current_url`、`title`、`get_attribute` 等）不会截图，其行显示的是最后一个截过图的命令的捕获。适配器不确定是否为读取的命令会被捕获，因此会移动页面的脚本或 `actions` 链会被捕获。每个测试中第一个在追踪中有对应行的命令即使是读取也会被捕获，这样以读取开头的测试也有一帧；如果在测试最后一次捕获之后还有读取，测试结束时会再捕获一次，其时间戳为那次捕获并替换它。在原生应用上，捕获内容为截图和页面源代码。

如果没有推送的屏幕录制（原生应用、Safari、Firefox），胶片条由这些截图构建，因此一个不进行捕获的命令仍可能仅为胶片条截一张图，既没有行截图也没有 A11y 树：`WebDriverWait` 发出的每个成功返回的命令（抛出异常的轮询，例如 `NoSuchElementException`，不会截图），以及距上一帧已过去 200 ms（JavaScript 适配器的轮询间隔）后的任何其他读取。测试结束时的捕获也是一帧，因此胶片条在测试结束的地方结束。

除了上面描述的命令行、截图和选择器、控制台和网络之外，归档还包含：

| 归档中的内容 | 默认 | 选择退出 |
|---|---|---|
| DOM 时间旅行——播放器逐步回放的变更流 | 开启 | - |
| 密集胶片条——屏幕录制帧，写入追踪而非 `.webm` | 开启 | `DEVTOOLS_FILMSTRIP=0` |
| A11y 树和元素叠加层——在每个被捕获的命令旁读取，每次额外两次往返 | 开启 | `DEVTOOLS_A11Y=0` |

追踪模式不编码 `.webm`，因此不需要 `ffmpeg`——帧本身*就是*胶片条。

**导出在运行结束时请求，而不是在进程退出时**——pytest 在 `sessionfinish` 时请求，脚本的 `disable()` 会在关闭传输之前导出，因此无论是否涉及窗口，CI 都能拿到产物。

### 生成多少归档，保留哪些 {#how-many-archives-and-which-ones-to-keep}

由两个设置决定，且它们在追踪模式之外都没有意义。

**粒度**——运行写入多少个归档：

| `--devtools-trace-granularity` | 结果 |
|---|---|
| `session`（默认） | 整个运行一个归档。 |
| `test` | 每个测试一个归档，每个归档只包含该测试自身的命令、控制台、网络、DOM 变更、a11y 树和屏幕录制帧。 |

这里有意没有 `spec` 值。该适配器的 spec *就是*其测试文件，因此第三个名称只会悄悄地等同于上述两者之一。

**策略**——保留其中哪些归档：

| `--devtools-trace-policy` | 结果 |
|---|---|
| `on`（默认） | 全部保留。 |
| `retain-on-failure` | 仅保留失败的部分。 |
| `retain-on-first-failure`、`on-first-retry`、`on-all-retries`、`retain-on-failure-and-retries` | 可以接受，但目前它们的行为**与 `retain-on-failure` 完全相同**。 |

后四项目前还不能感知重试，与其让你从某个预期中的归档里发现这一点，不如直说：该适配器发送的任何数据都不携带尝试次数，因此重试的测试会覆盖它自己之前的结果，根本无法判断与重试相关的问题。后端会记录这种降级，而不是假装没有发生。只有当你希望使用一个以后会有更多含义的名称来表示 `retain-on-failure` 时，才选择其中之一。

两者组合：

| 粒度 | 策略 | 你得到的结果 |
|---|---|---|
| `test` | `retain-on-failure` | 仅失败的测试。 |
| `session` | `retain-on-failure` | 如果其中有任何失败，则得到整个运行的归档。 |
| 任一 | `on` | 全部内容。 |

在 `test` 粒度下保留的每个归档都以其测试命名（`trace-<test>-<hash>.zip`，哈希取自测试的 nodeid，因此两个共享标题的参数化用例不会互相覆盖）。一次没有保留任何内容的运行什么也不会写入，这正是其目的所在——你最终留下的归档都是值得打开的，被拒绝的导出是策略在正常工作，而不是失败。

为一次运行设置它们：

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

或者将它们提交到项目中，这样克隆项目的贡献者无需被告知就能以相同方式捕获：

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`pyproject.toml` 中的 `[tool.pytest.ini_options]` 接受相同的键，`pytest -o devtools_trace_policy=on tests/` 可在单次运行中覆盖其中之一而无需编辑文件。仓库中的 [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest) 提供了一个带有完整注释的版本——包含每个设置和每个环境变量，以及各自的用途。

纯脚本以关键字参数的形式传递相同的两项：

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**显式指定其中任意一项都会选择追踪模式。** CLI 标志、ini 选项和 `enable()` 参数都隐含这一点，因为策略或粒度在实时模式下没有意义，如果在没有该模式的情况下接受它，就会默默丢弃你所要求的内容。`DEVTOOLS_TRACE_POLICY` 和 `DEVTOOLS_TRACE_GRANULARITY` 有意**不**这样做：导出的变量属于环境性设置，可能是为同一 shell 中的其他脚本设置的，因此据此把实时运行切换为追踪模式，会拿走没人要求放弃的仪表板——请将它们与 `DEVTOOLS_TRACE=1` 搭配使用。如果一次运行最终忽略了导出的追踪设置，它会记录一条警告，而不是让你自己去发现某个归档从未出现。

在 pytest 下，显式的 `devtools_trace` 值在其自身层级及以下会优先于这种隐含关系，因此 `pytest -o devtools_trace=false` 可以在 ini 文件中已提交策略或粒度的项目中获得实时运行。命令行（`--devtools-trace*` 标志和 `-o`）是一个层级，ini 文件是下一个层级，下表中第一个适用的行起决定作用：

| 追踪模式的决定来源 | 结果 |
|---|---|
| `--devtools-trace` | 开启 |
| `-o devtools_trace=<bool>` | 该值 |
| `--devtools-trace-policy` / `--devtools-trace-granularity`，或针对任一项的 `-o` | 开启 |
| ini 文件中的 `devtools_trace` | 该值 |
| ini 文件中的策略或粒度 | 开启 |
| `DEVTOOLS_TRACE` | 当以上都未决定时，由 `enable()` 读取 |

没有表示"关闭追踪"的标志，因此在命令行中用 `-o devtools_trace=false` 来表达。在没有追踪模式的情况下保留的策略或粒度不起作用，其本身也不会开启捕获，运行会记录一条指出该设置的警告。

</TabItem>
</Tabs>

### 查看追踪 {#viewing-the-trace}

在官方播放器中打开任意追踪 `.zip`——即以专用 **player** 模式运行的同一个 DevTools UI：

```bash
npx show-trace path/to/trace.zip      # 在安装了适配器的项目中
npx show-trace test-results/          # 按测试列出的、每个测试一个 zip 的文件夹
pnpm show-trace path/to/trace.zip     # 在 devtools monorepo 中
```

`show-trace` 可执行文件随 `@wdio/selenium-devtools` 一起发布，因此在任何安装了它的项目中都可用——无需额外依赖。Python 项目不会安装 JavaScript 适配器，但同一个播放器随适配器已为你获取的后端一起发布：`npx -p @wdio/devtools-backend show-trace path/to/trace.zip`。

由于 Selenium 适配器会随每张截图一起捕获页面的 **DOM 变更流**以及每个命令的元素 / 无障碍快照，Selenium 追踪可以驱动播放器的全部功能——DOM 时间旅行、A11y 标签页和定位器拾取叠加层、带有 Copy-for-LLM 的 Transcript 标签页、Cucumber Feature → Scenario → Step 嵌套，以及可拖动的时间线。Python 追踪携带相同的变更流和每次操作的快照（在 Python 中元素 / a11y 读取仅限追踪模式，且默认开启）；Gherkin 嵌套是唯一在 pytest 中没有对应项的功能。

追踪使用可移植的 NDJSON 模式，因此同一个 `.zip`（或目录）也可以在其他兼容的追踪查看器中打开。完整介绍请参阅 **[Trace Player](/docs/devtools/trace-player)** 页面。

要在不安装任何东西的情况下打开追踪，或分享追踪链接，请使用位于 [trace.webdriver.io](https://trace.webdriver.io) 的[托管播放器](/docs/devtools/trace-player#hosted-player)：它在你的浏览器标签页中解析 zip，不会上传任何内容，可通过 `?trace=<url>` 从 URL 打开 zip，并且[链接](/docs/devtools/trace-player#links)可以指定打开时定位到的操作和标签页。

## 公共 API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // 设置运行时选项（见上文）
DevTools.startTest(name, meta?)      // 标记一个具名的测试边界（仅限纯 Node 脚本）
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

在 Mocha / Jest / Cucumber 下，插件会自动挂钩运行器的生命周期，因此你无需手动调用 `startTest` / `endTest`——调用它们会产生重复的行。

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # 连接并插桩；幂等
devtools.disable()                    # 拆除；可安全地调用两次
devtools.wait_for_dashboard_close()   # 阻塞直到窗口关闭
devtools.get_capturer()               # 当前活动的 SessionCapturer，或 None
devtools.dashboard_url()              # 仪表板所在的 URL
devtools.export_trace()               # 立即写入追踪归档（仅限追踪模式）
```

`enable()` 接受可选的 `host` 和 `port`，以及以下关键字参数：

```python
devtools.enable(trace=True)                            # 写入 trace.zip；不打开窗口
devtools.enable(trace=True, filmstrip=False)           # ... 不包含密集胶片条
devtools.enable(trace=True, a11y=False)                # ... 不进行每次操作的元素 / a11y 读取
devtools.enable(trace_granularity='test')              # ... 每个测试一个归档（隐含 trace=True）
devtools.enable(trace_policy='retain-on-failure')      # ... 仅保留失败的部分（隐含 trace=True）
```

`filmstrip` 和 `a11y` 仅适用于追踪模式，且默认均为开启（`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` 可通过环境变量设置相同内容）。`trace` 回退到 `DEVTOOLS_TRACE`。`trace_granularity` 和 `trace_policy` 回退到 `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`，传入其中任意一个都会自行开启追踪模式——参见[生成多少归档，保留哪些](#how-many-archives-and-which-ones-to-keep)。超出可接受范围的值会发出警告并回退到默认值，而不是等到之后才以缺失文件的形式被发现。

在 pytest 下，插件根据 `--devtools` / `--devtools-trace`（或对应的 ini 选项，或 `DEVTOOLS_ENABLE=1`）驱动以上所有内容，测试边界来自 pytest 自身的钩子——没有可调用的 `startTest` / `endTest` 等价物。

</TabItem>
</Tabs>

## 示例 {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

可运行的示例位于仓库顶层的 `examples/` 目录中。先构建一次工作区（`pnpm install && pnpm build`），然后从仓库根目录运行。`pnpm demo:selenium` 运行默认（Cucumber）示例；各运行器的变体如下：

| 目录 | 运行器 | 命令 |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | 基于 Appium 的 Mocha | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Python 示例位于 [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py)。安装适配器并构建一次工作区（`pnpm install && pnpm build`，以便后端存在），然后从仓库根目录运行。演示使用裸 `python3` 运行，因此适配器必须安装到该解释器中：`python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`。

| 示例 | 展示内容 | 命令 |
|---|---|---|
| `scripts/web_form.py` | 三行代码的纯脚本设置 | `pnpm demo:python` |
| `scripts/login.py` | 更长的脚本：导航、填写表单、断言 | `pnpm demo:python:login` |
| `mobile/android/`、`mobile/ios/` | Appium：Android 时钟应用，或使用 `DEVTOOLS_MOBILE_PLATFORM=ios` 的 iOS 设置应用（需先执行 `pip install -r examples/selenium-py/requirements-mobile.txt`） | `pnpm demo:python:mobile` |
| `pytest/` | 包含一个类测试和一个模块级测试的 pytest，外加一个提交了 `devtools = true` 并为每个其他设置注释其作用的 `pytest.ini`。它以实时模式运行；`DEVTOOLS_MODE=trace` 会通过示例自身的 `conftest.py` 将其切换为每个失败测试一个归档（适配器本身不读取 `DEVTOOLS_MODE`） | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## 功能 {#features}

Selenium 适配器在两种语言中都提供与 WebdriverIO 相同的 DevTools UI 体验。下面的每项功能都会自动捕获，无需针对单项功能进行配置——在 JavaScript 中只需基本的 `DevTools.configure({})`，在 Python 中只需 `pytest --devtools`。控制台和网络通过 Selenium 的 BiDi 处理程序进行流式传输，在 JavaScript 中还有注入式收集器作为回退。链接指向各功能的完整参考。

- **[交互式测试重新运行与可视化](/docs/devtools/wdio/interactive-test-rerunning)** - 实时浏览器预览、每个命令的截图，以及一键重新运行测试/套件
- **[Preserve & Rerun（对比）](/docs/devtools/wdio/preserve-and-rerun)** - 为失败的测试创建快照、重新运行，并并排对比两次运行
- **[多框架支持](/docs/devtools/wdio/multi-framework-support)** - 在 JavaScript 中自动检测 Mocha、Jest、Cucumber 或纯脚本；在 Python 中自动检测 pytest 或纯脚本
- **[控制台日志](/docs/devtools/wdio/console-logs)** - 捕获并检查浏览器控制台输出
- **[网络日志](/docs/devtools/wdio/network-logs)** - 监控 API 调用和网络活动
- **[元数据](/docs/devtools/wdio/metadata)** - 每个浏览器会话的会话能力、环境和计时
- **[TestLens](/docs/devtools/wdio/testlens)** - 从任意命令跳转到触发它的源代码行
- **[会话屏幕录制](/docs/devtools/wdio/screencast)** - 自动录制浏览器会话视频
- **导航计时** - 每个导航命令之后，加载 / DOM 就绪 / 响应计时、资源数量、cookie 和文档信息都会附加到该命令行上。行的摘要以毫秒为单位显示加载时间，保留两位小数，例如 `246.40 ms`；完整精度的计时保存在该行的性能数据中
- **[追踪模式](/docs/devtools/wdio/trace-mode)** - 生成可移植 `trace.zip` 的无头捕获（无 UI 窗口），两种语言均支持，并且两者都支持按测试切分和保留（JavaScript 中为 `traceGranularity` / `tracePolicy`；Python 中为 `--devtools-trace-granularity` / `--devtools-trace-policy`）。按测试的 `screenshot` / `video` 以及内联 Allure 附件仍仅限 JavaScript；参见[追踪模式](#trace-mode)

在 JavaScript 中，屏幕录制是唯一拥有自身选项的功能（参见[配置选项](#configuration-options)）：

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

在 Python 中，运行自身的输出也会进入 Console 标签页：Python `logging` 记录（selenium 和适配器的）以及测试的 `print()` 输出，后者会被分流，因此你的终端仍会显示它。

在 Python 中，屏幕录制无需配置：Chrome 通过 CDP 推送帧，其他浏览器回退为使用每个命令的截图，编码 `.webm` 需要 `PATH` 中有 `ffmpeg`。在追踪模式下，相同的帧会成为归档的密集胶片条而非 `.webm`，因此无需编码，也不需要 `ffmpeg`；在没有推送流的情况下，该胶片条由被捕获命令的截图以及等待轮询和最多每 200 ms 一次的读取构建（参见[追踪模式](#trace-mode)）。

## 工作原理 {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

插件在导入时修补 `selenium-webdriver` 的 `Builder`、`WebDriver` 和 `WebElement` 原型：

- **`Builder.build()`** - 构建完成后，驱动程序会注册到会话捕获器，并在一个分离的子进程中启动 DevTools 后端。
- **每个公共 `WebDriver` / `WebElement` 方法** - 被包装以进行命令捕获（参数 + 结果 + 截图 + 调用来源）。
- **`WebDriver.quit()`** - 一个被等待的清理钩子会在原始 quit 运行之前刷新屏幕录制编码、WebSocket 缓冲区和最终元数据。

当 BiDi 可用时（Chrome ≥114），控制台日志、JavaScript 异常和网络事件直接通过 Selenium BiDi 处理程序流式传输。否则，插件会回退为注入一个浏览器端收集器脚本，因此 Safari 或 Appium 会话仍能列出每个请求，数据来自页面自身的两个来源。`fetch` / `XMLHttpRequest` 调用经过收集器的修补，携带其方法、标头、状态和正文。其他所有加载（文档、脚本、样式、图片、字体）来自页面的 Resource Timing 缓冲区，包含计时和大小，但没有标头或正文，在 Safari 上也没有状态；Network 标签页会在每个这样的行上注明这一点。

`driver.wait()` 是一行，以其等待的内容命名，其条件发出的命令嵌套在它之下，而不是每次轮询一行；参见[等待](/docs/devtools/wdio/trace-mode#waits)。

页面端收集器通过 BiDi（`script.addPreloadScript`）在文档开始时注册，因此每个页面都会在其自身任何脚本运行之前完成插桩；在没有 BiDi 的情况下，它回退为在每次导航后注入一个 `<script>`。它记录页面的 **DOM 变更流**以及每个命令的元素 / 无障碍快照，因此追踪携带了足够的信息来重建每个步骤的实时 DOM（按导航映射）——这正是播放器的 DOM 时间旅行和 A11y 标签页得以实现的基础，而不仅仅是基于截图的回放。

</TabItem>
<TabItem value="python" label="Python">

Python 中没有可修补的原型，因此 Python 适配器包装了所有命令都要经过的那个方法，以及 selenium 的等待循环：

- **`WebDriver.execute()`** - 所有命令都要经过的唯一关口。元素方法也委托给它（`self._parent.execute`），因此 `click`、`send_keys` 和 `text` 都由同一个包装器捕获，无需触及元素类。
- **`WebDriverWait.until()` / `until_not()`** - 等待是一个客户端循环，`execute` 只能看到它的轮询，因此它也被修补：它成为一行，以其等待的内容命名，其条件发出的命令嵌套在它之下，超时的等待是一个携带 `TimeoutException` 的失败行。参见[等待](/docs/devtools/wdio/trace-mode#waits)。
- **会话设置** - 在第一条真正的命令时，驱动程序被注册、元数据被发送，BiDi、收集器和屏幕录制也随之就绪。
- **`quit()`** - 在会话被拆除之前被拦截，因此屏幕录制会在驱动程序仍然存在时完成编码并刷新最后的帧。

控制台、JavaScript 异常和网络通过 selenium 的 BiDi 层（4.44+）流式传输，适配器会通过在 `newSession` 请求中注入 `webSocketUrl` 能力为你启用它。当驱动程序完全不提供 BiDi 时（Safari，以及 Appium 服务的所有会话），由注入的页面收集器填充 Network 标签页，数据来自页面自身的两个来源。`fetch` / `XMLHttpRequest` 调用经过其修补，携带方法、标头、状态和正文。其他所有加载来自文档的 Resource Timing 缓冲区，包含计时和大小，但没有标头或正文，在 Safari 上也没有状态。

**DOM 变更流**来自与 JavaScript 相同的浏览器端收集器，通过 BiDi 在文档开始时注册，因此页面会在其自身任何脚本运行之前完成插桩。在禁用 BiDi（`DEVTOOLS_BIDI=0`）时，收集器改为通过 `<script>` 按文档注入。在 Chrome 上，屏幕录制由浏览器通过其自己的 CDP websocket 推送——与会话的命令通道分离，正因如此，在 Selenium 会话非线程安全的情况下，真正的帧流仍然是安全的。

</TabItem>
</Tabs>

## 移动端（Appium） {#mobile-appium}

Appium 会话在实时模式和追踪模式下都会被捕获，两种语言均支持。移动浏览器会话的捕获方式与桌面会话相同；原生应用则从平台的 XML 树获取命令、截图和元素数据，没有 DOM：在追踪模式下，每个操作的元素列表和无障碍树都根据应用的页面源代码构建，页面源代码在其截图旁读取，在 iOS 上这占据了捕获开销的大部分。Python 适配器会将页面源代码发送到仪表板后端，由后端在写入追踪时构建它们。该适配器根据启动时的能力做出判断，因此混合应用的 webview 部分会被当作仍是原生应用来捕获（只有 WebdriverIO 服务会跟随上下文切换）。

可以通过 `pnpm demo:selenium:mobile`（JavaScript）或 `pnpm demo:python:mobile`（Python）进行尝试，需从已构建的 devtools 仓库检出的根目录运行（设置步骤见[运行示例](/docs/devtools/mobile#running-an-example)）。`DEVTOOLS_MOBILE_PLATFORM=ios` 运行 iOS spec，`DEVTOOLS_MOBILE=web` 驱动设备自带的浏览器。前提条件见 [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md)；完整的移动端参考请参阅[移动端测试页面](/docs/devtools/mobile)。当会话设置了 `appium:intercept: true` 且 Appium 运行 appium-interceptor 插件时，原生应用的网络会被捕获；参见[原生应用网络](/docs/devtools/mobile#native-app-network)。

## 限制 {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| 限制 | 详情 |
|-----------|--------|
| Cucumber 叶子步骤重新运行 | Cucumber 的 `--name` 过滤器针对的是场景，而不是单个 Gherkin 步骤。在 Cucumber 下，仪表板的按步骤重新运行被禁用。 |
| 无头模式注意事项 | `headless: true` 注入 `--headless=old`；`--headless=new` 会在屏幕录制中产生全黑的 CDP 帧。 |
| 初始视口 | 在第一次导航完成、浏览器端收集器报告真实视口之前，仪表板的快照 iframe 会回退为 1280×800。 |
| 并行 worker | Jest/Vitest 的每个 worker 进程都会加载插件并作为独立的运行进行报告，因此仪表板只保留最新 worker 的状态。串行运行（`--runInBand`）可得到单一的仪表板运行。 |
| 实时模式下的 Safari | Safari 只会把合成输入传递给其最前面的窗口，并且仍然报告成功，因此在另一个窗口位于前面时发出的输入不会到达任何地方。在 Safari 上，插件会在浏览器后面打开仪表板，并在每次元素点击、按键输入、清除或提交之前将会话自身的窗口置于前面。追踪模式不打开窗口，不受影响。 |

</TabItem>
<TabItem value="python" label="Python">

| 限制 | 详情 |
|-----------|--------|
| 没有按测试的截图、视频或 Allure 附件 | 支持按测试的**追踪归档**（`--devtools-trace-granularity test`），但 JavaScript 适配器的按测试 `screenshot` 和 `video` 选项以及其内联 `allure-js-commons` 附件在 Python 中没有对应项——归档就是产物。 |
| 感知重试的保留策略会降级 | `retain-on-first-failure`、`on-first-retry`、`on-all-retries` 和 `retain-on-failure-and-retries` 可以接受，但其行为与 `retain-on-failure` 完全相同：传输的数据中没有任何内容携带尝试次数，因此重试的测试会覆盖它自己之前的结果。后端会记录这种降级。 |
| 所有模式都需要 Node | 后端是一个 Node 应用程序——它提供页面收集器、承载事件流并构建追踪归档——因此即使在不打开窗口的追踪模式下，也必须具备 Node.js 22.23.4+、24.22.1+ 或 26.15.1+。适配器会为你查找或启动它。 |
| 浏览器选项由你自行配置 | 没有 `headless` 选项；请像平常一样通过 selenium 自己的 `Options` 对象配置 Chrome。 |
| 实时模式视频需要 ffmpeg | 如果 `PATH` 中没有 `ffmpeg`，`.webm` 编码会被跳过并给出警告，而不是报错。追踪模式不进行编码——其帧进入胶片条——因此永远不需要 ffmpeg。 |

</TabItem>
</Tabs>