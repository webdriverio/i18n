---
id: web
title: Web 浏览器
description: 在 Chrome、Firefox、Microsoft Edge 和 Safari 中设置并运行 WebdriverIO 端到端测试、组件测试、视觉测试和无障碍测试。
---

WebdriverIO 通过标准浏览器驱动程序自动化桌面浏览器（Chrome、Chromium、Firefox、Microsoft Edge 和 Safari）。默认情况下，它会尝试打开一个 [WebDriver BiDi](/docs/automationProtocols) 会话，这是经典 WebDriver 协议的双向继任者。BiDi 为网络模拟和 Web API 仿真等功能提供支持。在你的 capabilities 中设置 `wdio:enforceWebDriverClassic: true` 即可选择退出。你无需自行安装驱动程序：只需设置 `browserName`，WebdriverIO 就会下载并启动相应的 Chromedriver、Geckodriver 或 Edgedriver。如果未找到本地安装，它还会安装 Chrome、Chromium 或 Firefox。Microsoft Edge 必须事先安装，而 Safaridriver 随 macOS 一起提供。同一个测试运行器还可以通过 Browser Runner 在浏览器内部运行测试，涵盖 React、Vue、Svelte、SolidJS、Preact、Lit 和 Stencil 的单元测试和组件测试。

## 快速开始 {#quick-start}

使用 `npm init wdio@latest .` 以交互方式搭建项目。传入 `--yes` 将选择默认设置：Mocha、Chrome 和页面对象。要手动设置项目，请安装测试运行器、框架适配器、报告器以及用于 TypeScript 的 `tsx`：

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

每个 capability 都有自己的工作进程，因此这会在 Chrome 和 Firefox 中同时运行该测试。其他有效的 `browserName` 值包括 `chromium`、`msedge` 和 `safari`。要以无头模式运行，请添加浏览器参数，例如 `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`。有关 Firefox 和 Edge，请参阅[以无头模式运行浏览器](/docs/capabilities#run-browser-headless)；Safari 没有无头模式。

## 选择你的路径 {#choose-your-path}

跨浏览器的端到端测试：

- [Capabilities](/docs/capabilities)：浏览器选项、无头模式、浏览器渠道（Canary、Nightly、Safari Technology Preview）以及 `wdio:*` 驱动程序选项。
- [驱动程序二进制文件](/docs/driverbinaries)：自动设置浏览器和驱动程序的工作原理，以及如何指向自定义二进制文件。
- [自动化协议](/docs/automationProtocols)：WebDriver 与 WebDriver BiDi 的对比。
- [WebDriver BiDi 命令](/docs/api/webdriverBidi)：`browser` 对象上可用的原始 BiDi 协议命令。
- [选择器](/docs/selectors)：CSS、文本、ARIA、深度（shadow DOM）和 React 选择器。
- [自动等待](/docs/autowait)和[超时](/docs/timeouts)：WebdriverIO 如何等待元素以及可调整的内容。
- [Multi-remote](/docs/multiremote)：在一个测试中控制多个浏览器，例如用于聊天或 WebRTC 应用。

需要 WebDriver BiDi 的浏览器功能（Chrome、Edge 和 Firefox；不包括 Safari）：

- [请求模拟与监听](/docs/mocksandspies)：使用 `browser.mock()` 拦截、修改或替换网络请求。另请参阅 [Mock 对象](/docs/api/mock)。
- [仿真](/docs/emulation)：使用 `browser.emulate()` 仿真地理位置、媒体特性、用户代理、离线状态、语言区域、时区、屏幕和设备。

在真实浏览器中进行组件测试和单元测试：

- [组件测试](/docs/component-testing)：基于 Vite 的 [Browser Runner](/docs/runner#browser-runner) 的工作原理及其设置方法。
- 框架指南：[React](/docs/component-testing/react)、[Vue.js](/docs/component-testing/vue)、[Svelte](/docs/component-testing/svelte)、[SolidJS](/docs/component-testing/solid)、[Preact](/docs/component-testing/preact)、[Lit](/docs/component-testing/lit)、[Stencil](/docs/component-testing/stencil)。
- 用于组件测试的[模拟](/docs/component-testing/mocking)和[覆盖率](/docs/component-testing/coverage)。

视觉测试和无障碍测试：

- [视觉测试](/docs/visual-testing)：使用 `@wdio/visual-service` 进行屏幕、元素和整页图像比较。
- [快照](/docs/snapshot)：DOM 和对象快照断言。
- [Axe Core](/docs/accessibility-testing/axe-core)：在测试中运行 Deque axe 无障碍扫描。

扩展规模：

- [Selenium Grid](/docs/seleniumgrid)、[云服务](/docs/cloudservices)和 [Docker](/docs/docker)：远程运行浏览器。
- [分片](/docs/sharding)：将测试套件拆分到多台 CI 机器上。

组件测试使用相同的配置文件，但使用不同的运行器。例如，要使用 React 预设：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Browser Runner 需要 `@wdio/browser-runner`。React 预设还需要 `@vitejs/plugin-react`，并且指南推荐使用 `@testing-library/react` 进行渲染。可用的预设有 `vue`、`svelte`、`solid`、`react`、`preact` 和 `stencil`。对于其他情况，请改用 `viteConfig`。

## 故障排除 {#troubleshooting}

- Chrome 在 CI 中启动失败，并提示 "user data directory is already in use" 或 "DevToolsActivePort file doesn't exist"：请参阅[无头模式与显示服务器](/docs/headless-and-display-servers#troubleshooting)。
- 在 Windows 上或 Linux 的 Xvfb 下，使用有头浏览器和并行工作进程时，悬停或 `moveTo()` 测试间歇性失败：当另一个工作进程的浏览器窗口在操作系统指针下方打开或关闭时，其下方的页面会收到真实的鼠标事件。请以无头模式运行，使用 `wdio run --headless` 或[以无头模式运行浏览器](/docs/capabilities#run-browser-headless)中的参数。在 Linux 上，[Weston](/docs/headless-and-display-servers#which-display-server-is-used)（`displayServer: 'wayland'`）也可以避免此问题。
- `browser.mock()` 或 `browser.emulate()` 不起作用：该会话未使用 WebDriver BiDi。请检查你的浏览器（Safari 不支持 BiDi）、你的云服务供应商以及 `wdio:enforceWebDriverClassic`。
- 在代理后无法下载驱动程序或浏览器：请参阅[自定义驱动程序下载主机](/docs/capabilities#custom-driver-download-host)和[代理设置](/docs/proxy)。
- 不稳定的测试：请参阅[重试不稳定的测试](/docs/retry)和[调试](/docs/debugging)。

## 后续步骤 {#next-steps}

- [配置](/docs/configuration)参考，涵盖每个 `wdio.conf.ts` 选项。
- [TypeScript 设置](/docs/typescript)和[框架](/docs/frameworks)（Mocha、Jasmine、Cucumber）。
- 使用[页面对象模式](/docs/pageobjects)组织较大的测试套件。
- 使用 [MCP](/docs/mcp) 让 AI 代理通过 WebdriverIO 驱动浏览器会话。
- 其他平台：[移动应用](/docs/platforms/mobile)、[桌面应用](/docs/platforms/desktop)、[扩展与编辑器](/docs/platforms/apps-and-extensions)。