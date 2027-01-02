---
id: runner
title: 运行器
description: "在本地运行器和浏览器运行器之间进行选择，并配置浏览器运行器选项，例如预设、Vite 配置和覆盖率。"
---

import CodeBlock from '@theme/CodeBlock';

WebdriverIO 中的运行器（runner）负责在使用测试运行器时编排测试的运行方式和运行位置。WebdriverIO 目前支持两种不同类型的运行器：本地运行器和浏览器运行器。

## 本地运行器 {#local-runner}

[本地运行器](https://www.npmjs.com/package/@wdio/local-runner)会在工作进程中启动你的框架（例如 Mocha、Jasmine 或 Cucumber），并在你的 Node.js 环境中运行所有测试文件。每个测试文件针对每个 capability 都在单独的工作进程中运行，从而实现最大程度的并发。每个工作进程使用单个浏览器实例，因此运行自己的浏览器会话，从而实现最大程度的隔离。

由于每个测试都在其自己的隔离进程中运行，因此无法在测试文件之间共享数据。有两种方法可以解决此问题：

- 使用 [`@wdio/shared-store-service`](https://www.npmjs.com/package/@wdio/shared-store-service) 在所有工作进程之间共享数据
- 对 spec 文件进行分组（在[组织测试套件](https://webdriver.io/docs/organizingsuites#grouping-test-specs-to-run-sequentially)中了解更多信息）

如果在 `wdio.conf.js` 中没有定义其他内容，本地运行器就是 WebdriverIO 中的默认运行器。

### 安装 {#install}

要使用本地运行器，可以通过以下方式安装：

```sh
npm install --save-dev @wdio/local-runner
```

### 设置 {#setup}

本地运行器是 WebdriverIO 中的默认运行器，因此无需在 `wdio.conf.js` 中定义它。如果你想显式设置它，可以按如下方式定义：

```js
// wdio.conf.js
export const {
    // ...
    runner: 'local',
    // ...
}
```

## 浏览器运行器 {#browser-runner}

与[本地运行器](https://www.npmjs.com/package/@wdio/local-runner)不同，[浏览器运行器](https://www.npmjs.com/package/@wdio/browser-runner)在浏览器中启动并执行框架。这使你可以在真实的浏览器中运行单元测试或组件测试，而不是像许多其他测试框架那样在 JSDOM 中运行。测试包可在 Chrome 90、Edge 90、Firefox 90 和 Safari 14.1 或更高版本中运行。请参阅[浏览器支持](/docs/component-testing#browser-support)。

虽然 [JSDOM](https://www.npmjs.com/package/jsdom) 被广泛用于测试，但它终究不是真正的浏览器，你也无法用它模拟移动环境。借助此运行器，WebdriverIO 让你能够轻松地在浏览器中运行测试，并使用 WebDriver 命令与页面上渲染的元素进行交互。

以下是在 JSDOM 中运行测试与使用 WebdriverIO 浏览器运行器运行测试的对比概览

| | JSDOM | WebdriverIO 浏览器运行器 |
|-|-------|----------------------------|
|1.| 使用 Web 标准（特别是 WHATWG DOM 和 HTML 标准）的重新实现，在 Node.js 中运行你的测试 | 在真实的浏览器中执行你的测试，并在用户所使用的环境中运行代码 |
|2.| 与组件的交互只能通过 JavaScript 模拟 | 你可以使用 [WebdriverIO API](api) 通过 WebDriver 协议与元素进行交互 |
|3.| Canvas 支持需要[额外的依赖](https://www.npmjs.com/package/canvas)，并且[存在局限性](https://github.com/Automattic/node-canvas/issues) | 你可以访问真实的 [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) |
|4.| JSDOM 有一些[注意事项](https://github.com/jsdom/jsdom#caveats)以及不受支持的 Web API | 由于测试在真实浏览器中运行，因此支持所有 Web API |
|5.| 无法检测跨浏览器的错误 | 支持所有浏览器，包括移动浏览器 |
|6.| __无法__测试元素的伪状态 | 支持诸如 `:hover` 或 `:active` 之类的伪状态 |

此运行器使用 [Vite](https://vitejs.dev/) 编译你的测试代码并将其加载到浏览器中。它为以下组件框架提供了预设：

- React
- Preact
- Vue.js
- Svelte
- SolidJS
- Stencil

每个测试文件 / 测试文件组都在单个页面中运行，这意味着在每个测试之间页面都会重新加载，以保证测试之间的隔离。

### 安装 {#install-1}

要使用浏览器运行器，可以通过以下方式安装：

```sh
npm install --save-dev @wdio/browser-runner
```

### 设置 {#setup-1}

要使用浏览器运行器，你必须在 `wdio.conf.js` 文件中定义 `runner` 属性，例如：

```js
// wdio.conf.js
export const {
    // ...
    runner: 'browser',
    // ...
}
```

### 运行器选项 {#runner-options}

浏览器运行器允许以下配置：

#### `preset` {#preset}

如果你使用上述框架之一测试组件，可以定义一个预设，以确保所有内容开箱即用。此选项不能与 `viteConfig` 一起使用。

__类型：__ `vue` | `svelte` | `solid` | `react` | `preact` | `stencil`<br />
__示例：__

```js title="wdio.conf.js"
export const {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

#### `viteConfig` {#viteconfig}

定义你自己的 [Vite 配置](https://vitejs.dev/config/)。你可以传入自定义对象，或者如果你在开发中使用 Vite.js，也可以导入现有的 `vite.conf.ts` 文件。请注意，WebdriverIO 会保留自定义 Vite 配置来设置测试环境。

__类型：__ `string` 或 [`UserConfig`](https://github.com/vitejs/vite/blob/52e64eb43287d241f3fd547c332e16bd9e301e95/packages/vite/src/node/config.ts#L119-L272) 或 `(env: ConfigEnv) => UserConfig | Promise<UserConfig>`<br />
__示例：__

```js title="wdio.conf.ts"
import viteConfig from '../vite.config.ts'

export const {
    // ...
    runner: ['browser', { viteConfig }],
    // 或者直接：
    runner: ['browser', { viteConfig: '../vites.config.ts' }],
    // 如果你的 vite 配置包含大量插件，
    // 并且你只想在读取值时才解析它们，可以使用函数
    runner: ['browser', {
        viteConfig: () => ({
            // ...
        })
    }],
    // ...
}
```

#### `headless` {#headless}

如果设置为 `true`，运行器将更新 capabilities 以无头模式运行测试。默认情况下，在 `CI` 环境变量设置为 `'1'` 或 `'true'` 的 CI 环境中会启用此选项。

__类型：__ `boolean`<br />
__默认值：__ `false`，如果设置了 `CI` 环境变量则为 `true`

#### `rootDir` {#rootdir}

项目根目录。

__类型：__ `string`<br />
__默认值：__ `process.cwd()`

#### `coverage` {#coverage}

WebdriverIO 支持通过 [`istanbul`](https://istanbul.js.org/) 生成测试覆盖率报告。更多详细信息请参阅[覆盖率选项](#coverage-options)。

__类型：__ `object`<br />
__默认值：__ `undefined`

### 覆盖率选项 {#coverage-options}

以下选项用于配置覆盖率报告。

#### `enabled` {#enabled}

启用覆盖率收集。

__类型：__ `boolean`<br />
__默认值：__ `false`

#### `include` {#include}

以 glob 模式表示的、包含在覆盖率中的文件列表。

__类型：__ `string[]`<br />
__默认值：__ `[**]`

#### `exclude` {#exclude}

以 glob 模式表示的、从覆盖率中排除的文件列表。

__类型：__ `string[]`<br />
__默认值：__

```
[
  'coverage/**',
  'dist/**',
  'packages/*/test{,s}/**',
  '**/*.d.ts',
  'cypress/**',
  'test{,s}/**',
  'test{,-*}.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}',
  '**/__tests__/**',
  '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
  '**/.{eslint,mocha,prettier}rc.{js,cjs,yml}',
]
```

#### `extension` {#extension}

报告应包含的文件扩展名列表。

__类型：__ `string | string[]`<br />
__默认值：__ `['.js', '.cjs', '.mjs', '.ts', '.mts', '.cts', '.tsx', '.jsx', '.vue', '.svelte']`

#### `reportsDirectory` {#reportsdirectory}

写入覆盖率报告的目录。

__类型：__ `string`<br />
__默认值：__ `./coverage`

#### `reporter` {#reporter}

要使用的覆盖率报告器。有关所有报告器的详细列表，请参阅 [istanbul 文档](https://istanbul.js.org/docs/advanced/alternative-reporters/)。

__类型：__ `string[]`<br />
__默认值：__ `['text', 'html', 'clover', 'json-summary']`

#### `perFile` {#perfile}

按文件检查阈值。实际阈值请参阅 `lines`、`functions`、`branches` 和 `statements`。

__类型：__ `boolean`<br />
__默认值：__ `false`

#### `clean` {#clean}

在运行测试之前清除覆盖率结果。仅当 `enabled` 为 `true` 时才会清理报告目录，因此在禁用覆盖率时，该目录中的现有输出将保持不变。

__类型：__ `boolean`<br />
__默认值：__ `true`

#### `lines` {#lines}

行覆盖率阈值。

__类型：__ `number`<br />
__默认值：__ `undefined`

#### `functions` {#functions}

函数覆盖率阈值。

__类型：__ `number`<br />
__默认值：__ `undefined`

#### `branches` {#branches}

分支覆盖率阈值。

__类型：__ `number`<br />
__默认值：__ `undefined`

#### `statements` {#statements}

语句覆盖率阈值。

__类型：__ `number`<br />
__默认值：__ `undefined`

### 局限性 {#limitations}

使用 WebdriverIO 浏览器运行器时，需要注意的是，无法原生使用 `alert` 或 `confirm` 等阻塞线程的对话框。这是因为它们会阻塞网页，这意味着 WebdriverIO 无法继续与页面通信，从而导致执行挂起。

在这种情况下，WebdriverIO 会为这些 API 提供带有默认返回值的默认模拟。这确保了即使用户意外使用了同步弹窗 Web API，执行也不会挂起。不过，仍然建议用户自行模拟这些 Web API 以获得更好的体验。在[模拟](/docs/component-testing/mocking)中了解更多信息。

### 示例 {#examples}

请务必查看有关[组件测试](https://webdriver.io/docs/component-testing)的文档，并查阅[示例仓库](https://github.com/webdriverio/component-testing-examples)，以获取使用这些框架及其他各种框架的示例。