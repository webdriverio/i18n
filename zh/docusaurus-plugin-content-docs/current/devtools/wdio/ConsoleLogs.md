---
id: console-logs
title: 控制台日志
description: "捕获并检查 DevTools 在测试执行期间记录的浏览器控制台消息和 WebdriverIO 框架日志。"
---

在测试执行期间捕获并检查所有浏览器控制台输出。DevTools 会记录来自应用程序的控制台消息（`console.log()`、`console.warn()`、`console.error()`、`console.info()`、`console.debug()`），以及根据 `wdio.conf.ts` 中配置的 `logLevel` 输出的 WebDriverIO 框架日志。

**功能：**
- 在测试执行期间实时捕获控制台消息
- 浏览器控制台日志（log、warn、error、info、debug）
- 按配置的 `logLevel`（trace、debug、info、warn、error、silent）过滤的 WebDriverIO 框架日志
- 时间戳，精确显示每条消息的记录时间
- 控制台日志与测试步骤和浏览器截图一同显示，便于了解上下文

**配置：**
```js
// wdio.conf.ts
export const config = {
    // 日志详细级别：trace | debug | info | warn | error | silent
    logLevel: 'info', // 控制捕获哪些框架日志
    // ...
};
```

这使您能够轻松调试 JavaScript 错误、跟踪应用程序行为，并在测试执行期间查看 WebDriverIO 的内部操作。

## 演示 {#demo}

### >_ 控制台日志 {#_-console-logs}
![Console Logs](/img/devtools/console-logs.gif)