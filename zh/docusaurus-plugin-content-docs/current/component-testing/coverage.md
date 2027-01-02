---
id: coverage
title: 代码覆盖率
description: "使用浏览器运行器为组件测试收集代码覆盖率，该运行器会通过 Vite 使用 istanbul 对您的代码进行插桩。"
---

WebdriverIO 的浏览器运行器支持使用 [`istanbul`](https://istanbul.js.org/) 生成代码覆盖率报告。测试运行器会自动使用 Vite 对您的代码进行插桩，并为您采集代码覆盖率。

## 工作原理 {#how-it-works}

`@wdio/browser-runner` 使用 Vite 来提供您的应用程序。启用覆盖率后，它会向 Vite 服务器添加一个插件，在浏览器请求源代码时对其进行即时插桩。

:::warning 重要
**不要离开测试运行器页面！**

代码覆盖率依赖于由 WebdriverIO 启动的本地 Vite 服务器来提供和插桩文件。
如果您使用 `browser.url('http://...')` 或 `browser.url('file://...')` 导航到其他页面，就会离开已插桩的环境。您的代码仍会运行，但**不会收集任何覆盖率数据**。

**正确做法（组件测试）：**
直接在测试文件中渲染您的组件或导入您的模块。

```js
import { myFunction } from '../src/utils.js'

it('should cover my function', () => {
    myFunction() // 这部分会被覆盖
})
```

**错误做法（E2E 风格）：**
```js
it('will not have coverage', async () => {
    // ❌ 导航离开会破坏插桩
    await browser.url('http://localhost:3000')
})
```
:::

## 设置 {#setup}

要启用代码覆盖率报告，请通过 WebdriverIO 浏览器运行器配置启用它，例如：

```js title=wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: process.env.WDIO_PRESET,
        coverage: {
            enabled: true
        }
    }],
    // ...
}
```

请查看所有[覆盖率选项](/docs/runner#coverage-options)，以了解如何正确配置。

:::tip 配置提示
如果您测试的是非标准文件（例如 `.html` 中的内联脚本），或者您的文件没有被识别，您可能需要显式检查您的 `include` 和 `extension` 选项：

```js
coverage: {
    enabled: true,
    // 如果默认解析失败，请显式指定您的源文件
    include: ['src/**/*.js', 'src/**/*.vue'],
    // 如果您有内联脚本，请添加 .html
    extension: ['.js', '.jsx', '.ts', '.tsx', '.vue', '.html']
}
```
:::

## 忽略代码 {#ignoring-code}

您的代码库中可能有某些部分需要有意地从覆盖率跟踪中排除，为此您可以使用以下解析提示：

- `/* istanbul ignore if */`：忽略下一个 if 语句。
- `/* istanbul ignore else */`：忽略 if 语句的 else 部分。
- `/* istanbul ignore next */`：忽略源代码中的下一项内容（函数、if 语句、类等任何内容）。
- `/* istanbul ignore file */`：忽略整个源文件（应放置在文件顶部）。

:::info

建议将测试文件从覆盖率报告中排除，因为它们可能会导致错误，例如在调用 `execute` 命令时。如果您希望将它们保留在报告中，请确保通过以下方式排除对它们的插桩：

```ts
await browser.execute(/* istanbul ignore next */() => {
    // ...
})
```

:::