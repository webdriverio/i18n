---
id: multi-framework-support
title: 多框架支持
description: "在 Mocha、Jasmine 或 Cucumber 中使用 DevTools 服务，无需任何特定于框架的配置。"
---

DevTools 可自动与 Mocha、Jasmine 和 Cucumber 配合使用，无需任何特定于框架的配置。只需将该服务添加到您的 WebDriverIO 配置中，无论您使用哪种测试框架，所有功能都能无缝运行。

**支持的框架：**
- **Mocha** - 支持测试级和套件级执行，并支持 grep 过滤
- **Jasmine** - 完整集成，支持基于 grep 的过滤
- **Cucumber** - 支持场景级和示例级执行，并支持 feature:line 定位

相同的调试界面、测试重新运行和可视化功能在所有框架中表现一致。

## 配置 {#configuration}

```js
// wdio.conf.js
export const config = {
    framework: 'mocha', // 或 'jasmine' 或 'cucumber'
    services: ['devtools'],
    // ...
};
```