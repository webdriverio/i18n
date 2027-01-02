---
id: integrate-with-percy
title: 适用于 Web 应用程序
description: "将 Web 应用程序的 WebdriverIO 测试与 BrowserStack Percy 集成以进行视觉测试，涵盖从创建项目到运行构建的全过程。"
---

## 将您的 WebdriverIO 测试与 Percy 集成 {#integrate-your-webdriverio-tests-with-percy}

在集成之前，您可以先浏览 [Percy 的 WebdriverIO 示例构建教程](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)。
将您的 WebdriverIO 自动化测试与 BrowserStack Percy 集成，以下是集成步骤的概述：

### 步骤 1：创建 Percy 项目 {#step-1-create-a-percy-project}
[登录](https://percy.io/signup/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) Percy。在 Percy 中，创建一个 Web 类型的项目，然后为项目命名。项目创建后，Percy 会生成一个令牌。请记下该令牌，您需要在下一步中使用它来设置环境变量。

有关创建项目的详细信息，请参阅[创建 Percy 项目](https://www.browserstack.com/docs/percy/get-started/create-project/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)。

### 步骤 2：将项目令牌设置为环境变量 {#step-2-set-the-project-token-as-an-environment-variable}

运行以下命令，将 PERCY_TOKEN 设置为环境变量：

```sh
export PERCY_TOKEN="<your token here>"   // macOS 或 Linux
$Env:PERCY_TOKEN="<your token here>"   // Windows PowerShell
set PERCY_TOKEN="<your token here>"    // Windows CMD
```

### 步骤 3：安装 Percy 依赖项 {#step-3-install-percy-dependencies}

安装为您的测试套件建立集成环境所需的组件。

要安装依赖项，请运行以下命令：

```sh
npm install --save-dev @percy/cli @percy/webdriverio
```

### 步骤 4：更新您的测试脚本 {#step-4-update-your-test-script}

导入 Percy 库，以使用截取屏幕快照所需的方法和属性。
以下示例在异步模式下使用 percySnapshot() 函数：

```sh
import percySnapshot from '@percy/webdriverio';
describe('webdriver.io page', () => {
  it('should have the right title', async () => {
    await browser.url('https://webdriver.io');
    await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js');
    await percySnapshot('webdriver.io page');
  });
});
```

在[独立模式](https://webdriver.io/docs/setuptypes.html/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)下使用 WebdriverIO 时，请将 browser 对象作为第一个参数传递给 `percySnapshot` 函数：

```sh
import { remote } from 'webdriverio'

import percySnapshot from '@percy/webdriverio';

const browser = await remote({
  logLevel: 'trace',
  capabilities: {
    browserName: 'chrome'
  }
});

await browser.url('https://duckduckgo.com');
const inputElem = await browser.$('#search_form_input_homepage');
await inputElem.setValue('WebdriverIO');
const submitBtn = await browser.$('#search_button_homepage');
await submitBtn.click();
// 在独立模式下需要 browser 对象
percySnapshot(browser, 'WebdriverIO at DuckDuckGo');
await browser.deleteSession();
```
快照方法的参数如下：

```sh
percySnapshot(name[, options])
```
### 独立模式 {#standalone-mode}

```sh
percySnapshot(browser, name[, options])
```

- browser（必需）- WebdriverIO 的 browser 对象
- name（必需）- 快照名称；每个快照的名称必须唯一
- options - 请参阅单个快照的配置选项

要了解更多信息，请参阅 [Percy 快照](https://www.browserstack.com/docs/percy/take-percy-snapshots/overview/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)。

### 步骤 5：运行 Percy {#step-5-run-percy}
使用如下所示的 `percy exec` 命令运行您的测试：

如果您无法使用 `percy:exec` 命令，或者更倾向于使用 IDE 的运行选项来运行测试，可以使用 `percy:exec:start` 和 `percy:exec:stop` 命令。要了解更多信息，请访问[运行 Percy](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)。

```sh
percy exec -- wdio wdio.conf.js
```

```sh
[percy] Percy has started!
[percy] Created build #1: https://percy.io/[your-project]
[percy] Running "wdio wdio.conf.js"
...
[...] webdriver.io page
[percy] Snapshot taken "webdriver.io page"
[...]    ✓ should have the right title
...
[percy] Stopping percy...
[percy] Finalized build #1: https://percy.io/[your-project]
[percy] Done!

```

## 访问以下页面以了解更多详细信息： {#visit-the-following-pages-for-more-details}
- [将您的 WebdriverIO 测试与 Percy 集成](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [环境变量页面](https://www.browserstack.com/docs/percy/get-started/set-env-var/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- 如果您使用的是 BrowserStack Automate，请参阅[使用 BrowserStack SDK 进行集成](https://www.browserstack.com/docs/percy/integrate-bstack-sdk/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)。


| 资源                                                                                                                                                                | 描述                              |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|
| [官方文档](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)             | Percy 的 WebdriverIO 文档 |
| [示例构建 - 教程](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) | Percy 的 WebdriverIO 教程      |
| [官方视频](https://youtu.be/1Sr_h9_3MI0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                                              | 使用 Percy 进行视觉测试         |
| [博客](https://www.browserstack.com/blog/introducing-visual-reviews-2-0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                    | Visual Reviews 2.0 介绍    |