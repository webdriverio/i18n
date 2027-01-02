---
id: getting-started
title: 快速入门
description: "安装 WebdriverIO DevTools，并以实时模式或追踪模式运行你的第一个测试，回放 DOM、截图、网络和控制台输出。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools 为你的端到端浏览器测试提供了一个开发者工具界面，用于运行、调试和检查自动化过程——包括 DOM 回放、逐命令截图、网络和控制台捕获以及会话录屏。它支持两种运行模式。**实时模式（Live mode）** 会在测试执行时于浏览器窗口中打开一个交互式[仪表板](/docs/devtools/dashboard)，让你可以实时观察并重新运行测试。**追踪模式（Trace mode）** 则跳过界面，生成一个可移植的离线[追踪产物](/docs/devtools/wdio/trace-mode)（`trace.zip`），你可以稍后在 `show-trace` 播放器中打开它——非常适合 CI 环境。本页将帮助你快速上手实时模式；追踪模式只需一个选项即可启用。

## 安装与首次运行 {#install--first-run}

选择你的适配器，安装它，并添加下面的最小配置。像往常一样运行测试——DevTools 仪表板会在新的浏览器窗口中自动打开。

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

安装该服务：

```sh
npm install @wdio/devtools-service --save-dev
```

将其添加到测试运行器配置中：

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

像往常一样运行 WebdriverIO 测试——DevTools 界面会自动打开，测试会立即开始可视化展示。

</TabItem>
<TabItem value="selenium">

支持 Mocha、Jest、Cucumber 或普通的 `node` 脚本——插件会自动检测运行器。安装它：

```bash
npm install @wdio/selenium-devtools
```

在测试文件顶部添加一条导入语句和一次 `configure` 调用（以 Mocha 为例）：

```js
// tests/example.test.js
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

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

运行它——DevTools 界面会在新的 Chrome 窗口中打开：

```bash
mocha --timeout 60000 tests/example.test.js
```

有关 Jest、Cucumber 和普通 Node 的配置，请参阅 [Selenium 页面](/docs/devtools/selenium)。

</TabItem>
<TabItem value="nightwatch">

安装适配器：

```bash
npm install @wdio/nightwatch-devtools
```

通过 `globals` 将其接入 Nightwatch 配置——无需修改测试文件：

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // 网络请求捕获所必需
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

像往常一样运行测试——DevTools 界面会自动打开：

```bash
nightwatch
```

有关 Cucumber/BDD 的配置，请参阅 [Nightwatch 页面](/docs/devtools/nightwatch)。

</TabItem>
<TabItem value="python">

需要 Python 3.10+、`selenium>=4.44`，以及 `PATH` 中可用的 Node.js 22.23.4+、24.22.1+ 或 26.15.1+（仪表板后端是一个 Node 应用）。先安装适配器，然后安装一次后端：

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

在 pytest 下，无需在测试文件中添加任何内容。通过一个标志开启捕获：

```bash
pytest --devtools tests/          # 实时仪表板
pytest --devtools-trace tests/    # 改为写入追踪归档
```

有关普通脚本、ini 选项和环境变量，请参阅 [Selenium 页面](/docs/devtools/selenium)中的 Python 选项卡。

</TabItem>
</Tabs>

## 后续步骤 {#next-steps}

- **调试失败的测试**：针对 [WebdriverIO](/docs/devtools/debug-webdriverio-tests)、[Selenium](/docs/devtools/debug-selenium-tests) 和 [Nightwatch](/docs/devtools/debug-nightwatch-tests) 的分步指南，涵盖本地机器和 CI 环境。
- **[追踪模式](/docs/devtools/wdio/trace-mode)**——设置 `mode: 'trace'` 以跳过界面，为 CI 生成可移植的离线追踪产物。
- **[配置参考](/docs/devtools/reference)**：所有适配器的全部选项。
- **[移动端测试](/docs/devtools/mobile)**：捕获 Appium 会话。
- **框架**——各适配器的完整指南：[WebdriverIO](/docs/devtools/wdio)、[Selenium](/docs/devtools/selenium)、[Nightwatch](/docs/devtools/nightwatch)。