---
id: globals
title: 全局变量
description: 介绍 WebdriverIO 在测试文件中注入到全局环境的方法和对象，以及如何通过显式导入来使用它们。
---

在你的测试文件中，WebdriverIO 会将以下每个方法和对象放入全局环境中。你无需导入任何内容即可使用它们。不过，如果你更喜欢显式导入，可以使用 `import { browser, $, $$, expect } from '@wdio/globals'`，并在 WDIO 配置中设置 `injectGlobals: false`。

如果没有另行配置，将设置以下全局对象：

- `browser`：WebdriverIO [Browser 对象](https://webdriver.io/docs/api/browser)
- `driver`：`browser` 的别名（在运行移动端测试时使用）
- `multiRemoteBrowser`：`browser` 或 `driver` 的别名，但仅在 [multi-remote](/docs/multiremote) 会话中设置
- `$`：用于获取元素的命令（更多信息请参见 [API 文档](/docs/api/browser/$)）
- `$$`：用于获取多个元素的命令（更多信息请参见 [API 文档](/docs/api/browser/$$)）
- `expect`：WebdriverIO 的断言框架（请参见 [API 文档](/docs/api/expect-webdriverio)）

__注意：__ 对于所使用的框架（例如 Mocha 或 Jasmine）在初始化其环境时设置的全局变量，WebdriverIO 无法控制。