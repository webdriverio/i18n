---
id: debug-appium-tests
title: 调试 Appium 测试
description: "逐步录制 Appium 测试运行过程，在每个改变屏幕的步骤之后保存截图和应用的元素树，并在测试失败后进行回放，支持 Android 和 iOS，可在本地机器和 CI 中使用。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

一个失败的 Appium 测试会给出一个错误，例如 `NoSuchElementError` 或等待超时，但不会告诉你那一刻屏幕上显示的是什么，或者屏幕上有哪些元素。[WebdriverIO DevTools](/docs/devtools) 会逐步录制 Appium 测试运行过程：记录每条命令及其参数和结果，并在每条可能改变屏幕的命令（点击、输入、滑动）之后保存一张截图；在原生应用中，还会保存应用在该时刻的元素树。你可以在运行结束后回放录制内容，从而无需重新运行测试就能看出它失败的原因。它适用于 WebdriverIO、Selenium（JavaScript）、Nightwatch 以及使用 Appium 客户端的 Python，支持 Android 和 iOS，适用于原生应用、混合应用和移动浏览器。它可以在你的机器上和 CI 中运行，录制内容是一个你可以保留的文件。

## 录制内容包含什么 {#what-a-recording-contains}

| 会话 | 每个步骤包含 |
| --- | --- |
| **原生应用** | 命令、其截图，以及从应用页面源码中读取的元素树和无障碍树 |
| **移动浏览器**（Android 上的 Chrome、iOS 上的 Safari） | 命令、其截图、页面的 DOM、控制台和网络请求 |
| **混合应用** | 原生步骤按应用录制。在 WebdriverIO 下，webview 步骤按页面录制，但不包含每个步骤的元素数据；其他适配器将 webview 步骤按原生方式录制 |

原生应用没有 DOM 或控制台，Appium 也不提供网络事件。要列出原生 Android 应用的请求，请按照[原生应用网络](/docs/devtools/mobile#native-app-network)中的说明添加 appium-interceptor 插件。[移动端测试](/docs/devtools/mobile)页面列出了每个适配器所捕获内容的完整列表。

## 设置 DevTools {#set-up-devtools}

下面的设置以 **trace 模式**进行录制：它为每个测试写入一个可回放的 trace，并且只保留失败的测试（Nightwatch 为每个会话写入一个 trace，并全部保留）。原生步骤的元素树只在 trace 模式下获取。像往常一样启动 Appium；示例假定它监听在 `127.0.0.1:4723`。

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

需要设置 `'wdio:enforceWebDriverClassic': true`，因为 Appium 的 BiDi 支持并未实现 DevTools 使用的所有命令。所有选项请参见 [WebdriverIO DevTools](/docs/devtools/wdio) 页面。

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

在一个模块中配置适配器，并让测试文件在构建 driver 之前导入该模块：

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha、Jest 和 Cucumber 无需额外设置即可使用。所有选项请参见 [Selenium DevTools](/docs/devtools/selenium) 页面。

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

对于原生应用，请设置 `browserName: null`，否则 Nightwatch 会自动填入 Firefox。此配置为每个会话写入一个 trace；按测试生成 trace 以及保留策略的说明请参见[调试 Nightwatch 测试](/docs/devtools/debug-nightwatch-tests)。所有选项请参见 [Nightwatch DevTools](/docs/devtools/nightwatch) 页面。

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

在 pytest 下，无需在测试文件中添加任何内容。一个普通的 Appium 测试：

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

trace 选项在下一节中通过命令行传入。该适配器需要 Python 3.10+，并且 trace 写入器需要 `PATH` 中有 Node.js。所有选项请参见 [Selenium DevTools](/docs/devtools/selenium) 页面。

</TabItem>
</Tabs>

对于 iOS，请使用 `'appium:automationName': 'XCUITest'` 以及你应用的 `.app` 或 bundle id。设备设置、驱动版本以及 Appium 3 或 4 的内容请参见[前提条件](/docs/devtools/mobile#prerequisites)。

## 逐步回放失败的 Appium 测试 {#replay-a-failed-appium-test-step-by-step}

运行失败的测试：

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

每个失败测试的 trace 会写入一个 `test-results/` 文件夹：对于 WebdriverIO，该文件夹位于你的配置文件旁边（如果设置了 `outputDir`，则位于其中）；对于其他适配器，则位于测试文件旁边。使用上述示例时，在项目根目录下用 trace 播放器打开它：

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

播放器会以运行时所用设备的外框来呈现录制内容：

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

然后：

1. 选择失败的测试。它的 Appium 命令按运行顺序列在其下方，失败的那条命令会被标记出来。
2. 逐条查看命令，或沿屏幕下方的时间轴拖动。屏幕会显示所选命令之后拍摄的截图。读取、等待和元素查找不会单独捕获截图：它们显示的是上一条可能改变屏幕的命令所捕获的截图。因此，一个超时的等待显示的是等待开始时应用的状态，而不是放弃等待时的状态。
3. 使用右侧边缘的面板查找原因：

| 你想知道 | 查看 |
| --- | --- |
| 错误信息以及引发错误的代码行 | **Errors**，然后通过 **Source** 查看测试代码 |
| 你查找的元素是否在屏幕上，以及它使用的是哪个 id 或标签 | **A11y**，即所选命令时刻应用的元素树 |
| 命令调用时的参数以及返回结果 | **Log** |
| 应用发出了哪些请求（移动浏览器，或使用了 appium-interceptor 的原生 Android 应用） | **Network** |

如果一个选择器报错"element not found"，而截图中却显示了该元素，通常意味着该元素的 id、标签或文本与选择器不一致；**A11y** 标签页会显示应用实际暴露的内容。其中的定位器采用 Appium 的格式，例如 `android=new UiSelector()…` 或 `-ios predicate string:…`。

如果不想安装任何东西就打开 trace，可以将文件夹拖放到 [trace.webdriver.io](https://trace.webdriver.io) 上；文件会在你的浏览器标签页中读取，不会上传到任何地方。

## 回放仅在 CI 中失败的测试 {#replay-a-test-that-fails-only-in-ci}

同样的配置也适用于无法打开窗口的 CI 环境。将 `test-results/` 文件夹作为构建产物上传，然后按上述方式打开；使用 `retain-on-failure` 时，成功的运行不会留下任何需要上传的内容。在 GitHub Actions 中：

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

在分享 trace 之前，请为密码、API 令牌和其他敏感值添加[密钥](/docs/devtools/dashboard#secret-redaction)。

## 调试不稳定的 Appium 测试 {#debug-a-flaky-appium-test}

不稳定的测试在一次运行中失败，在下一次运行中又通过，原因通常是元素尚未出现在屏幕上、动画仍在进行，或者键盘遮挡了目标元素。将失败的尝试与通过的尝试一起保留，并比较它们的步骤。

在 Mocha 下使用 WebdriverIO 或 Selenium 时，让失败的测试重试一次，并将策略改为保留每个需要重试的测试：

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

每次尝试都会写入各自的文件夹，重试的文件夹带有 `-retry1` 后缀。打开两者，找出截图或元素树出现差异的第一个步骤。Python 和 Nightwatch 适配器无法知道它们录制的是第几次尝试，因此在排查不稳定问题的运行中请保留所有 trace：在 pytest 下使用 `--devtools-trace-policy on`。上面的 Nightwatch 配置已经会保留所有 trace。

## 实时观看运行过程 {#watch-a-run-live}

省略 `mode: 'trace'`（在 pytest 下则省略 `--devtools-trace-*` 选项，改为传入 `--devtools`），即可在测试运行时打开 DevTools 仪表板。它会实时显示每条命令及其截图。每个步骤的元素树仅在 trace 模式下录制。

## 将失败交给编程智能体 {#hand-a-failure-to-a-coding-agent}

每个 trace 都包含 `transcript.md`，这是一份 Markdown 格式的测试命令摘要，包含选择器、值和错误。让你的智能体查看失败测试的 trace，并要求它先阅读 `transcript.md`，或者在播放器的 **Transcript** 标签页中点击 **Copy**。其余设置请参见 [AI 智能体](/docs/ai-agents)。

## 后续步骤 {#next-steps}

- [移动端测试](/docs/devtools/mobile)：每个适配器在 Android 和 iOS 上捕获的内容、原生应用网络，以及可运行的移动端示例。
- [Trace 模式](/docs/devtools/wdio/trace-mode)：所有 trace 选项，包括粒度和保留策略。
- [Trace 播放器](/docs/devtools/trace-player)：播放器的标签页、键盘快捷键和可分享链接。