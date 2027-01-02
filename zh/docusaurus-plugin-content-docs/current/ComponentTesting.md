---
id: component-testing
title: 组件测试
description: "使用基于 Vite 的 WebdriverIO 浏览器运行器在真实浏览器中运行单元测试和组件测试，内容涵盖设置、测试工具和调试。"
---

借助 WebdriverIO 的 [Browser Runner](/docs/runner#browser-runner)，你可以在真实的桌面或移动浏览器中运行测试，同时使用 WebdriverIO 和 WebDriver 协议来自动化操作页面上渲染的内容并与之交互。与其他仅允许针对 [JSDOM](https://www.npmjs.com/package/jsdom) 进行测试的测试框架相比，这种方法具有[诸多优势](/docs/runner#browser-runner)。

## 浏览器支持 {#browser-support}

浏览器运行器会在浏览器中执行测试包。该测试包可在 Chrome 90、Edge 90、Firefox 90 和 Safari 14.1 及这些浏览器的更高版本中运行。

端到端测试在 Node.js 中运行。而传递给 [`browser.execute`](/docs/api/browser/execute) 的代码则在被自动化的浏览器中运行，该浏览器的版本可能低于上述版本。请将此类代码保持在 ES2021 标准。

## 它是如何工作的？ {#how-does-it-work}

Browser Runner 使用 [Vite](https://vitejs.dev/) 渲染测试页面，并初始化一个测试框架以在浏览器中运行你的测试。目前它仅支持 Mocha，但 Jasmine 和 Cucumber 已在[路线图](https://github.com/orgs/webdriverio/projects/1)中。这使得即使是不使用 Vite 的项目也能测试任何类型的组件。

Vite 服务器由 WebdriverIO 测试运行器启动，并经过配置，使你可以像在普通 e2e 测试中一样使用所有报告器和服务。此外，它还会初始化一个 [`browser`](/docs/api/browser) 实例，使你能够访问 [WebdriverIO API](/docs/api) 的一个子集，以便与页面上的任何元素进行交互。与 e2e 测试类似，你可以通过挂载在全局作用域上的 `browser` 变量访问该实例，或者从 `@wdio/globals` 导入它，具体取决于 [`injectGlobals`](/docs/api/globals) 的设置方式。

WebdriverIO 内置支持以下框架：

- [__Nuxt__](https://nuxt.com/)：WebdriverIO 的测试运行器会检测 Nuxt 应用，自动设置项目的组合式函数（composables），并帮助模拟 Nuxt 后端，更多信息请阅读 [Nuxt 文档](/docs/component-testing/vue#testing-vue-components-in-nuxt)
- [__TailwindCSS__](https://tailwindcss.com/)：WebdriverIO 的测试运行器会检测你是否在使用 TailwindCSS，并将相应环境正确加载到测试页面中

## 设置 {#setup}

要设置 WebdriverIO 以在浏览器中进行单元测试或组件测试，请通过以下命令初始化一个新的 WebdriverIO 项目：

```bash
npm init wdio@latest ./
# or
yarn create wdio ./
```

如果使用 Yarn 2 或更高版本，请先在项目的 `.yarnrc.yml` 文件中添加 `nodeLinker: node-modules`：不支持 Plug'n'Play。

配置向导启动后，选择 `browser` 以运行单元测试和组件测试，如有需要可选择其中一个预设；如果你只想运行基本的单元测试，则选择 _"Other"_。如果你的项目中已经在使用 Vite，也可以配置自定义的 Vite 配置。更多信息请查看所有[运行器选项](/docs/runner#runner-options)。

:::info

__注意：__ 默认情况下，WebdriverIO 会在 CI 中以无头模式运行浏览器测试，例如当 `CI` 环境变量设置为 `'1'` 或 `'true'` 时。你可以使用运行器的 [`headless`](/docs/runner#headless) 选项手动配置此行为。

:::

在此过程结束时，你应该会得到一个 `wdio.conf.js` 文件，其中包含各种 WebdriverIO 配置，包括一个 `runner` 属性，例如：

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

通过定义不同的 [capabilities](/docs/configuration#capabilities)，你可以在不同的浏览器中运行测试，如有需要还可以并行运行。

如果你仍不确定这一切是如何运作的，可以观看以下关于如何开始在 WebdriverIO 中进行组件测试的教程：

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## 测试工具 {#test-harness}

在测试中运行什么内容以及如何渲染组件完全由你决定。不过，我们推荐使用 [Testing Library](https://testing-library.com/) 作为工具框架，因为它为多种组件框架（如 React、Preact、Svelte 和 Vue）提供了插件。它在将组件渲染到测试页面时非常有用，并且会在每个测试之后自动清理这些组件。

你可以随意将 Testing Library 的基础方法与 WebdriverIO 命令混合使用，例如：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__注意：__ 使用 Testing Library 的渲染方法有助于在测试之间移除已创建的组件。如果你不使用 Testing Library，请确保将测试组件挂载到一个会在测试之间被清理的容器中。

## 设置脚本 {#setup-scripts}

你可以通过在 Node.js 或浏览器中运行任意脚本来设置测试，例如注入样式、模拟浏览器 API 或连接第三方服务。WebdriverIO 的[钩子](/docs/configuration#hooks)可用于在 Node.js 中运行代码，而 [`mochaOpts.require`](/docs/frameworks#require) 则允许你在测试加载之前将脚本导入浏览器，例如：

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // 提供一个在浏览器中运行的设置脚本
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // 在 Node.js 中设置测试环境
    }
    // ...
}
```

例如，如果你想使用以下设置脚本模拟测试中所有的 [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) 调用：

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// 在所有测试加载之前运行代码
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // 在测试文件加载之后运行代码
}

export const mochaGlobalTeardown = () => {
    // 在 spec 文件执行之后运行代码
}

```

现在，你就可以在测试中为所有浏览器请求提供自定义的响应值了。有关全局 fixture 的更多信息，请阅读 [Mocha 文档](https://mochajs.org/#global-fixtures)。

## 监听测试文件和应用文件 {#watch-test-and-application-files}

调试浏览器测试的方式有多种。最简单的方法是使用 `--watch` 标志启动 WebdriverIO 测试运行器，例如：

```sh
$ npx wdio run ./wdio.conf.js --watch
```

这会先运行所有测试，并在全部运行完毕后暂停。之后你可以修改单个文件，这些文件随后会被单独重新运行。如果你设置了指向应用文件的 [`filesToWatch`](/docs/configuration#filestowatch)，那么当应用发生更改时，它将重新运行所有测试。

## 调试 {#debugging}

虽然（目前）还无法在 IDE 中设置断点并让远程浏览器识别它们，但你可以使用 [`debug`](/docs/api/browser/debug) 命令在任意位置暂停测试。这样你就可以打开 DevTools，然后在 [sources 标签页](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools)中设置断点来调试测试。

当调用 `debug` 命令时，你的终端中还会出现一个 Node.js repl 界面，提示如下：

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

按下 `Ctrl` 或 `Command` + `c`，或输入 `.exit` 以继续测试。

## 使用 Selenium Grid 运行 {#run-using-a-selenium-grid}

如果你已搭建 [Selenium Grid](https://www.selenium.dev/documentation/grid/) 并通过该 grid 运行浏览器，则必须设置浏览器运行器的 `host` 选项，以便浏览器能够访问提供测试文件服务的正确主机，例如：

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // 运行 WebdriverIO 进程的机器的网络 IP
        host: 'http://172.168.0.2'
    }]
}
```

这将确保浏览器正确打开运行 WebdriverIO 测试的实例上所托管的服务器实例。

## 示例 {#examples}

你可以在我们的[示例仓库](https://github.com/webdriverio/component-testing-examples)中找到使用流行组件框架测试组件的各种示例。