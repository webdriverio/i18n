---
id: setuptypes
title: 设置类型
description: "比较使用 WebdriverIO 的各种方式，从原始协议绑定到独立模式以及 WDIO 测试运行器，并选择最适合的一种。"
---

WebdriverIO 可用于多种用途。它实现了 WebDriver 协议 API，并能以自动化方式运行浏览器。该框架被设计为可在任意环境中工作，并适用于任何类型的任务。它不依赖任何第三方框架，只需要 Node.js 即可运行。

## 协议绑定 {#protocol-bindings}

对于与 WebDriver 协议的基本交互，WebdriverIO 使用其基于 [`webdriver`](https://www.npmjs.com/package/webdriver) NPM 包的自有协议绑定：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/webdriver.js#L5-L20
```

所有[协议命令](api/webdriver)都会返回来自自动化驱动程序的原始响应。该包非常轻量，__没有__任何诸如自动等待之类的智能逻辑来简化协议的使用。

应用到实例上的协议命令取决于驱动程序的初始会话响应。例如，如果响应表明启动的是移动端会话，该包就会将 Appium 命令应用到实例原型上。

有关 `webdriver` 包接口的更多信息，请参阅 [Modules API](/docs/api/modules)。

[WebdriverIO DevTools](/docs/devtools) 并不是一种自动化协议。它是一个调试界面，用于实时观看运行过程并在事后回放追踪记录。

## 独立模式 {#standalone-mode}

为了简化与 WebDriver 协议的交互，`webdriverio` 包在协议之上实现了各种命令（例如 [`dragAndDrop`](api/element/dragAndDrop) 命令）以及诸如[智能选择器](selectors)或[自动等待](autowait)等核心概念。上面的示例可以简化为如下形式：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/standalone.js#L2-L19
```

在独立模式下使用 WebdriverIO 仍然可以访问所有协议命令，同时还提供了一个额外命令的超集，以便与浏览器进行更高层次的交互。它允许你将这个自动化工具集成到你自己的（测试）项目中，从而创建新的自动化库。常见的例子包括 [Oxygen](https://github.com/oxygenhq/oxygen) 或 [CodeceptJS](http://codecept.io)。你也可以编写普通的 Node 脚本来抓取网页内容（或完成任何其他需要运行浏览器的任务）。

如果没有设置特定选项，WebdriverIO 将始终尝试下载并设置与你的 capabilities 中 `browserName` 属性相匹配的浏览器驱动程序。对于 Chrome 和 Firefox，根据它是否能在机器上找到相应的浏览器，它还可能会安装这些浏览器。

有关 `webdriverio` 包接口的更多信息，请参阅 [Modules API](/docs/api/modules)。

## WDIO 测试运行器 {#the-wdio-testrunner}

不过，WebdriverIO 的主要用途是大规模的端到端测试。因此，我们实现了一个测试运行器，帮助你构建一个可靠、易于阅读和维护的测试套件。

测试运行器解决了使用普通自动化库时常见的许多问题。一方面，它会组织你的测试运行并拆分测试规范，使你的测试能够以最大并发度执行。它还负责会话管理，并提供大量功能来帮助你调试问题和查找测试中的错误。

以下是上面同一个示例，以测试规范的形式编写并由 WDIO 执行：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/testrunner.js
```

测试运行器是对 Mocha、Jasmine 或 Cucumber 等流行测试框架的抽象。要使用 WDIO 测试运行器运行测试，请查看[入门指南](gettingstarted)部分以获取更多信息。

有关 `@wdio/cli` 测试运行器包接口的更多信息，请参阅 [Modules API](/docs/api/modules)。