---
id: devtools
title: DevTools
description: "在基于浏览器的调试界面中可视化、控制和检查测试运行，支持 WebdriverIO、Nightwatch.js 和 Selenium WebDriver。"
---

DevTools 帮助你找出端到端测试失败的原因。在测试运行期间，它会在实时仪表板中显示每个步骤的截图、页面、网络请求和控制台输出，并将这些内容保存在可回放的 trace 文件中，以便排查 CI 中的失败。它支持 **WebdriverIO**、**Nightwatch.js**、**Selenium WebDriver**（任意运行器）和 **Python Selenium**，适用于浏览器和 Appium 应用。

## 功能概览 {#what-it-provides}

- **选择性重新运行测试** - 点击任意测试用例或测试套件即可立即重新执行（[详情](/docs/devtools/wdio/interactive-test-rerunning)）
- **保留并重新运行（对比）** - 为失败的测试创建快照，重新运行后按命令对齐，并排比较两次运行的差异（[详情](/docs/devtools/wdio/preserve-and-rerun)）
- **可视化调试** - 查看实时浏览器预览，并在每条命令执行后自动截图
- **跟踪执行过程** - 查看包含时间戳和结果的详细命令日志
- **监控网络和控制台** - 检查 API 调用和 JavaScript 日志（[网络](/docs/devtools/wdio/network-logs) · [控制台](/docs/devtools/wdio/console-logs)）
- **跳转到代码** - 通过 TestLens 直接跳转到测试源文件（[详情](/docs/devtools/wdio/testlens)）
- **录制会话** - 按会话持续录制浏览器的 `.webm` 视频（[详情](/docs/devtools/wdio/screencast)）
- **移动端** - 在实时模式和 trace 模式下支持 Appium 会话（移动浏览器、原生应用和混合应用）（[详情](/docs/devtools/mobile)）
- **Trace 模式** - 无界面的捕获方式，生成可移植的 `trace.zip` 产物，用于离线回放或供智能体使用（[详情](/docs/devtools/wdio/trace-mode)）

## 工作原理 {#how-it-works}

1. 照常启动测试
2. DevTools 会自动在 `http://localhost:3000` 打开一个浏览器窗口
3. 界面实时显示测试层级、浏览器预览、命令时间线和日志
4. 测试完成后，点击任意测试即可重新运行；重新运行会在全新的测试进程中执行，并将结果实时推送到同一个仪表板窗口

## 选择你的框架 {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**：`@wdio/devtools-service` 用于调试使用 Mocha、Jasmine 或 Cucumber 运行的 WebdriverIO 测试，支持浏览器和 Appium 应用。
- **[Nightwatch](/docs/devtools/nightwatch)**：`@wdio/nightwatch-devtools` 用于调试 Nightwatch.js 测试，支持浏览器和 Appium 应用，且无需修改你的测试。
- **[Selenium](/docs/devtools/selenium)**：`@wdio/selenium-devtools` 用于调试使用 Mocha、Jest、Cucumber 或普通脚本运行的 JavaScript Selenium WebDriver 测试。
- **[Python Selenium](/docs/devtools/selenium)**：`selenium-devtools-py` 用于调试使用 pytest 或普通脚本运行的 Python Selenium 测试（请查看 Python 选项卡）。

要打开 trace 文件，请运行 `show-trace`。该命令随每个适配器以及 `@wdio/devtools-backend`（仪表板背后的服务器）一起提供（[Trace Player](/docs/devtools/trace-player)）。

## 调试失败的测试 {#debug-a-failing-test}

以下分步指南帮助你找出测试失败的原因，无论是在本地机器上失败、作为不稳定测试（flaky test）失败，还是仅在 CI 中失败：[WebdriverIO](/docs/devtools/debug-webdriverio-tests)、[Selenium](/docs/devtools/debug-selenium-tests)（JavaScript 和 Python）以及 [Nightwatch](/docs/devtools/debug-nightwatch-tests)。