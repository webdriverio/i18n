---
id: debug-selenium-tests
title: 调试 Selenium 测试
description: "在本地和 CI 中调试使用 JavaScript 或 Python（pytest）编写的 Selenium WebDriver 测试，回放每条命令对应的页面、截图、网络请求和控制台输出。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

一个失败的 Selenium 测试只会给你一段堆栈跟踪，例如 `NoSuchElementException` 或等待超时，却不会告诉你那一刻页面是什么样子、哪个请求失败了，或者浏览器控制台输出了什么。[WebdriverIO DevTools](/docs/devtools) 会为 Selenium 测试的每一条 WebDriver 命令记录下所有这些信息，支持 JavaScript（Mocha、Jest、Cucumber 或普通脚本）和 Python（pytest 或普通脚本）。使用**实时模式（live mode）**可以观察失败的测试、检查每一个步骤并在本地重新运行；使用**追踪模式（trace mode）**可以在 CI 中为每次失败保留一个可回放的文件。你无需重写测试，也无需切换到 WebdriverIO。

## 使用 pytest 调试失败的 Python Selenium 测试 {#debug-a-failing-selenium-test-in-python-with-pytest}

Python 用户应从 PyPI 安装 `selenium-devtools-py`，而不是 npm 包 `@wdio/selenium-devtools`。整个流程只需三条命令，测试文件保持不变：

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` 会在测试运行时打开仪表板。在 CI 中，请改为添加 `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure`，以便为每个失败的测试保留一份可回放的追踪。在下方的标签页中选择 **Python** 即可查看每个步骤的详细信息。

## 设置 DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

安装适配器：

```sh
npm install @wdio/selenium-devtools --save-dev
```

在测试文件顶部导入它。在 Mocha、Jest 和 Cucumber 下，这一行就是全部的设置；适配器会自行找到测试运行器及其测试。

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

适配器需要 Node.js 22.23.4+、24.22.1+ 或 26.15.1+，以及 `selenium-webdriver` 4.8 或更高版本。Jest、Cucumber 和普通脚本的设置方法请参阅 [Selenium DevTools](/docs/devtools/selenium#setup) 页面。

</TabItem>
<TabItem value="python" label="Python">

安装适配器，然后一次性安装仪表板后端：

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

在 pytest 下，测试文件中无需添加任何内容。下面是一个普通的 Selenium 测试：

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

适配器需要 Python 3.10+、`selenium>=4.44`，并且 `PATH` 中需要有 Node.js 22.23.4+、24.22.1+ 或 26.15.1+，因为仪表板后端是一个 Node 应用。普通脚本的设置方法请参阅 [Selenium DevTools](/docs/devtools/selenium#setup) 页面。

</TabItem>
</Tabs>

## 在本地调试失败的测试 {#debug-a-failing-test-on-your-machine}

运行失败的测试：

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

DevTools 仪表板会在一个新的浏览器窗口中打开，并随着测试的运行逐步填充内容。运行结束后：

1. 在侧边栏中选择失败的测试。**Actions** 列表按执行顺序显示其 WebDriver 命令，失败的那条命令会被标记出来。
2. 选择一条命令。浏览器面板会显示该命令执行后的页面状态，这样你就能看到所等待的元素是存在、被隐藏还是被遮挡。
3. 使用底部的标签页查找原因：

| 你想知道 | 查看 |
| --- | --- |
| 错误信息以及抛出错误的代码行 | **Errors**，然后通过 **Source** 查看测试代码 |
| 所选命令的调用参数及其返回值 | **Log** |
| 某个 API 调用是否失败或返回了意外的结果 | **Network**，然后选择一个请求查看其请求头、状态和耗时 |
| 应用是否记录了错误或抛出了异常 | **Console** |

4. 修复测试或应用，然后点击该测试所在行的 ▶，只重新运行这一个测试。重新运行会启动一个全新的进程，因此会执行你修改后的代码，并将结果报告到同一个窗口中。

断言（JavaScript 中来自 `node:assert`，pytest 下为普通的 `assert`）会作为独立的行显示，并带有期望值和实际值，因此错误的值会出现在列表中读取它的命令旁边。

## 调试在本地通过但在 CI 中失败的测试 {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI 中没有可以打开仪表板的屏幕，因此请改为记录追踪，并且只保留失败的测试。

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

在一个供测试文件导入的模块中一次性配置适配器，并且只在 CI 中切换到追踪模式：

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

在每个测试文件中，导入该模块来代替 `@wdio/selenium-devtools`：

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

无论有多少个测试文件导入它，该模块都只会运行一次，并且会在第一个 driver 构建之前运行，而这正是适配器读取其选项的时机。

</TabItem>
<TabItem value="python" label="Python">

在 CI 命令行中传入追踪选项。只要指定了粒度或策略，就会自动开启追踪模式：

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

追踪会写入测试文件旁边的 `test-results/` 文件夹。通过的测试不会写入任何内容，因此全部通过的运行不会留下需要上传的文件。将这些文件夹作为构建产物上传。在 GitHub Actions 中：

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

要打开追踪，请下载该构建产物，解压后运行：

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[追踪播放器](/docs/devtools/trace-player)会列出每个测试及其结果，失败的测试排在最前面。它拥有与仪表板相同的标签页，另外还提供 DOM 时间回溯、**A11y** 标签页和元素叠加层（可以为测试操作过的任何元素复制一个可用的定位器），以及可拖动浏览的运行过程胶片条。如果想在不安装任何东西的情况下打开追踪，可以将文件夹拖放到 [trace.webdriver.io](https://trace.webdriver.io)；文件只会在你的浏览器标签页中读取，不会上传到任何地方。

追踪默认会遮盖密码字段以及 `Authorization`、`Cookie` 和 `Set-Cookie` 请求头。在分享追踪之前，请为其他值（例如 API 令牌）添加 [secrets](/docs/devtools/dashboard#secret-redaction)：在 JavaScript 中使用 `secrets` 选项，在 pytest 下使用 `--devtools-secret-env <NAME>`。

## 调试不稳定的测试 {#debug-a-flaky-test}

不稳定（flaky）的测试会在一次运行中失败，而在下一次运行中通过。与其并排阅读两份日志，不如直接比较这两次运行。

在本地，将鼠标悬停在失败测试所在的行上，然后点击 ▶ 旁边的虫子加播放图标。[保留并重新运行（Preserve & Rerun）](/docs/devtools/wdio/preserve-and-rerun)会保留失败的那次运行，重新运行该测试，并打开 **Compare** 标签页，将两次运行按命令逐条对齐，包括它们的控制台和网络信息。两者第一次出现差异的命令会被高亮显示。此功能同样适用于 JavaScript 和 Python。

在 CI 中，重试失败的测试，并保留每个需要重试的测试的追踪：

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

修改上一节中 `test/devtools.js` 的策略：

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

然后带重试运行 Mocha：

```sh
npx mocha --retries 1 --timeout 60000 test/
```

每次尝试都会写入各自的文件夹，重试的文件夹带有 `-retry1` 后缀，因此你可以将失败的那次尝试与通过的那次并排打开。感知重试的保留策略已在 Mocha 上验证；其他策略列在[保留策略](/docs/devtools/wdio/trace-mode#retention--tracepolicy)中。

</TabItem>
<TabItem value="python" label="Python">

Python 适配器无法知道它正在记录的是测试的第几次尝试，因此感知重试的策略的行为与 `retain-on-failure` 相同：先失败、后在重试中通过的测试不会被保留。要在 CI 中捕获不稳定的测试，请在排查期间的运行中保留每个测试的追踪：

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## 将失败交给编码智能体 {#hand-a-failure-to-a-coding-agent}

每份追踪都包含 `transcript.md`，这是一份 Markdown 格式的摘要，记录了测试的命令及其选择器、值和错误。将你的智能体指向失败测试的追踪，并让它先阅读 `transcript.md`；或者在播放器的 **Transcript** 标签页中点击 **Copy**，将记录和失败的错误粘贴到聊天中。

## 故障排查 {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`**（JavaScript）。适配器找不到用于打开仪表板窗口的 Chrome。运行会继续进行；请在任意浏览器中打开打印出的 URL。

**仪表板窗口试图在 CI 中打开。** 按上文所示在 CI 中使用追踪模式。如果想保留实时模式但不打开窗口，请在 `DevTools.configure()` 中设置 `openUi: false`（JavaScript），或设置 `DEVTOOLS_OPEN=0`（Python）。

**Python 运行没有捕获任何内容。** 捕获需要主动开启：传入 `--devtools` 或 `--devtools-trace`，或在 pytest 配置中设置 `devtools = true`。请检查 Node.js 是否在 `PATH` 中，因为追踪模式同样需要后端；并运行 `selenium-devtools backend-path` 查看后端是否已安装。

**一个测试出现了两行。** `DevTools.startTest()` 和 `DevTools.endTest()` 仅用于普通脚本。在 Mocha、Jest 或 Cucumber 下，适配器已经知道每个测试的开始和结束位置；请删除这些调用。

## 后续步骤 {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium)：JavaScript 和 Python 的所有选项，以及 Jest、Cucumber 和普通脚本的设置方法。
- [追踪模式](/docs/devtools/wdio/trace-mode)：追踪包含哪些内容，以及粒度和保留策略如何工作。
- [追踪播放器](/docs/devtools/trace-player)：播放器的标签页、键盘快捷键和可分享链接。
- [移动端测试](/docs/devtools/mobile)：在 Android 和 iOS 上调试 Appium 测试。
- [Allure 集成](/docs/devtools/allure)：将追踪附加到 Allure 报告中。