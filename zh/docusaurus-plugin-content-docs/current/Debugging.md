---
id: debugging
title: 调试
description: "使用 browser.debug、DevTools 回放失败的运行、VS Code 或 WebStorm 断点调试 WebdriverIO 测试，了解处理不稳定测试的策略，以及 CPU 和堆性能分析。"
---

当多个进程在多个浏览器中生成数十个测试时，调试会变得非常困难。

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

首先，通过将 `maxInstances` 设置为 `1` 来限制并行性，并只针对需要调试的测试规范和浏览器，这会非常有帮助。

在 `wdio.conf` 中：

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Debug 命令 {#the-debug-command}

在很多情况下，你可以使用 [`browser.debug()`](/docs/api/browser/debug) 暂停测试并检查浏览器。

你的命令行界面也会切换到 REPL 模式。在此模式下，你可以尝试操作页面上的命令和元素。在 REPL 模式中，你可以像在测试中一样访问 `browser` 对象&mdash;或 `$` 和 `$$` 函数&mdash;。

使用 `browser.debug()` 时，你可能需要增加测试运行器的超时时间，以防止测试运行器因测试耗时过长而判定测试失败。例如：

在 `wdio.conf` 中：

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

有关如何在其他框架中进行此设置的更多信息，请参阅[超时](timeouts)。

调试完成后，要继续执行测试，请在 shell 中使用 `^C` 快捷键或 `.exit` 命令。

### 为编码代理暂停（`--debug=agent`） {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` 会将框架超时时间提高到 24 小时，并在测试规范调用 `await browser.debug()` 或测试失败时暂停 worker。运行时会打印如下一行：

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

使用 [`wdio session`](/docs/session/debug)（`snapshot`、`exec` 等）检查已暂停的浏览器，然后使用 `wdio session -s debug-0-0 resume` 继续。`wdio session -s debug-0-0 close` 会使已暂停的测试以 `Session closed from wdio session` 失败。会话名称为 `debug-<cid>`（第一个 worker 为 `debug-0-0`）。该工作流的其余内容请参阅 [WebdriverIO Session](/docs/session) 部分。

## 使用 DevTools 回放失败的测试 {#replay-a-failed-test-with-devtools}

`browser.debug()` 用于暂停仍在运行的测试。要找出测试为何已经失败（包括仅在 CI 中失败的测试），[WebdriverIO DevTools](/docs/devtools) 会记录每条命令的页面、截图、网络请求和控制台输出，以便你事后逐步查看运行过程。安装 `@wdio/devtools-service`，在 `wdio.conf` 的 `services` 中添加 `'devtools'`，运行失败的测试规范，然后在仪表板中选择失败的命令。在 CI 中，trace 模式会为每个失败的测试保留一个可回放的文件。

[调试 WebdriverIO 测试](/docs/devtools/debug-webdriverio-tests)指南介绍了如何处理在本地机器上失败的测试、仅在 CI 中失败的测试以及不稳定的测试。同样的方法也适用于 [Selenium](/docs/devtools/debug-selenium-tests)（JavaScript 和 Python）和 [Nightwatch](/docs/devtools/debug-nightwatch-tests) 测试。

## 动态配置 {#dynamic-configuration}

请注意，`wdio.conf.js` 可以包含 Javascript。由于你可能不希望将超时值永久更改为 1 天，因此通过环境变量从命令行更改这些设置通常会很有帮助。

使用此技术，你可以动态更改配置：

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

然后你可以在 `wdio` 命令前加上 `debug` 标志：

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

……然后使用 DevTools 调试你的测试规范文件！

## 使用 Visual Studio Code (VSCode) 进行调试 {#debugging-with-visual-studio-code-vscode}

如果你想在最新版 VSCode 中使用断点调试测试，有两种启动调试器的方式，其中方式 1 最简单：
 1. 自动附加调试器
 2. 使用配置文件附加调试器

### VSCode 切换自动附加 {#vscode-toggle-auto-attach}

你可以在 VSCode 中按照以下步骤自动附加调试器：
 - 按 CMD + Shift + P（Linux 和 Macos）或 CTRL + Shift + P（Windows）
 - 在输入框中输入 "attach"
 - 选择 "Debug: Toggle Auto Attach"
 - 选择 "Only With Flag"

 就是这样！现在当你运行测试时（请记住，你需要如前所示在配置中设置 --inspect 标志），它会自动启动调试器并在遇到的第一个断点处停止。

### VSCode 配置文件 {#vscode-configuration-file}

可以运行所有或选定的测试规范文件。调试配置必须添加到 `.vscode/launch.json` 中，要调试选定的测试规范，请添加以下配置：
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

要运行所有测试规范文件，请从 `"args"` 中删除 `"--spec", "${file}"`

示例：[.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

更多信息：https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## 使用 Atom 的动态 Repl {#dynamic-repl-with-atom}

如果你是 [Atom](https://atom.io/) 黑客，可以尝试 [@kurtharriger](https://github.com/kurtharriger) 开发的 [`wdio-repl`](https://github.com/kurtharriger/wdio-repl)，这是一个动态 repl，允许你在 Atom 中执行单行代码。观看[这个](https://www.youtube.com/watch?v=kdM05ChhLQE) YouTube 视频查看演示。

## 使用 WebStorm / Intellij 进行调试 {#debugging-with-webstorm--intellij}
你可以像这样创建一个 node.js 调试配置：
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
观看此 [YouTube 视频](https://www.youtube.com/watch?v=Qcqnmle6Wu8)了解有关如何创建配置的更多信息。

## 调试不稳定的测试 {#debugging-flaky-tests}

不稳定的测试可能非常难以调试，因此这里提供一些技巧，帮助你尝试在本地重现在 CI 中得到的不稳定结果。

### 将失败的运行与通过的运行进行比较 {#compare-a-failed-run-with-a-passing-one}
DevTools [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) 会保留失败的运行，重新运行测试，并将两次运行按命令逐一对齐（包括各自的网络和控制台信息），从而突出显示它们首次出现差异的地方。请参阅[调试不稳定的测试](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test)。

### 网络 {#network}
要调试与网络相关的不稳定性，请使用 [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork) 命令。
```js
await browser.throttleNetwork('Regular3G')
```

### 渲染速度 {#rendering-speed}
要调试与设备速度相关的不稳定性，请使用 [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU) 命令。
这会使你的页面渲染变慢，而这种情况可能由多种原因导致，例如在 CI 中运行多个进程可能会拖慢你的测试。
```js
await browser.throttleCPU(4)
```

### 测试执行速度 {#test-execution-speed}

如果你的测试似乎没有受到影响，那么可能是 WebdriverIO 比前端框架/浏览器的更新速度更快。这种情况发生在使用同步断言时，因为 WebdriverIO 无法再重试这些断言。以下是一些可能因此出错的代码示例：
```js
expect(elementList.length).toEqual(7) // 断言时列表可能尚未填充
expect(await elem.getText()).toEqual('this button was clicked 3 times') // 断言时文本可能尚未更新，从而导致错误（"this button was clicked 2 times" 与预期的 "this button was clicked 3 times" 不匹配）
expect(await elem.isDisplayed()).toBe(true) // 可能尚未显示
```
要解决此问题，应改用异步断言。上面的示例将如下所示：
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
使用这些断言，WebdriverIO 将自动等待直到条件满足。在断言文本时，这意味着元素需要存在，并且文本需要等于预期值。
我们在[最佳实践指南](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions)中对此有更多讨论。

## 性能分析 {#performance-profiling}

WebdriverIO 允许你捕获测试的性能分析文件，以识别测试执行中的瓶颈或内存泄漏。这使用了 Node.js 原生的性能分析功能。

### CPU 性能分析 {#cpu-profiling}

要捕获 CPU 性能分析文件，可以使用 `--cpu-prof` CLI 标志，或在配置中设置 `cpuProf: true`。

```bash
npx wdio run wdio.conf.js --cpu-prof
```

这将为每个 worker 进程在 `./profiles` 目录（默认）中生成一个 `.cpuprofile` 文件。你可以将此文件加载到 **Chrome DevTools > Performance > Load Profile** 中来分析执行情况。

### 堆性能分析 {#heap-profiling}

要捕获堆性能分析文件，请使用 `--heap-prof` CLI 标志，或在配置中设置 `heapProf: true`。

```bash
npx wdio run wdio.conf.js --heap-prof
```

这会在 `./profiles` 目录中生成一个 `.heapprofile` 文件（使用采样堆分析器）。你可以将其加载到 **Chrome DevTools > Memory > Load** 中来分析内存使用情况。

### 计时指标 {#timing-metrics}

启用性能分析后，WebdriverIO 还会自动记录测试的设置、执行和清理阶段的计时指标，帮助你了解时间都花在了哪里。

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```