---
id: apps-and-extensions
title: 扩展与编辑器
description: 将浏览器扩展或 VS Code 扩展加载到 WebdriverIO 会话中，并进行端到端测试。
---

WebdriverIO 通过将浏览器扩展和编辑器扩展加载到真实的宿主应用程序中来对其进行测试。浏览器（Web）扩展运行在 Chrome 或 Firefox 中。你可以通过浏览器 capabilities 加载它们：在 Chrome 中使用 `--load-extension` 或通过 `goog:chromeOptions` 传入 base64 编码的 `.crx`，在 Firefox 中则使用 `browser.installAddOn()` 安装 `.xpi`。在 WebDriver BiDi 会话中，你还可以使用 `browser.installExtension()` 和 `browser.uninstallExtension()` 在会话期间安装和移除扩展。Safari 不支持 BiDi 会话，因此该命令不适用于 Safari。之后，你就可以使用常规的 WebDriver 命令来测试内容脚本和弹出页面。VS Code 扩展使用社区提供的 [`wdio-vscode-service`](/docs/wdio-vscode-service) 进行测试。它会下载 VS Code（stable、insiders 或特定版本）以及匹配的 Chromedriver，然后使用你的扩展和自定义用户设置启动 VS Code。工作台的页面对象可以通过 `browser.getWorkbench()` 获取，而 `browser.executeWorkbench()` 可以针对 VS Code API 运行代码。同一服务还可以在浏览器中提供 VS Code，以测试 Web 扩展。Obsidian 插件同样有对应的社区服务。

## 快速开始 {#quick-start}

首先安装测试运行器和 TypeScript 支持：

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

### Chrome 扩展 {#chrome-extension}

将你的扩展构建到一个文件夹中（此处为 `./dist`），并使用 Chrome 参数 `--load-extension` 加载它：

```ts title="wdio.conf.ts"
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [`--load-extension=${path.join(__dirname, 'dist')}`]
        }
    }],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/extension.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Web Extension', () => {
    it('should inject its content script', async () => {
        await browser.url('https://webdriver.io')
        // 替换为你的内容脚本添加到页面中的元素
        await expect($('#my-extension-root')).toBeExisting()
    })
})
```

点击工具栏中的扩展图标是无效的。要测试 `default_popup`，请在 `chrome://extensions/` 上找到扩展 id，然后使用 `browser.url()` 打开 `chrome-extension://<id>/<popup>.html`。[Web 扩展指南](/docs/extension-testing/web-extensions#test-popup-modal-in-chrome)中提供了一个现成的 `openExtensionPopup` 自定义命令来实现这一点。

### VS Code 扩展 {#vs-code-extension}

```sh
npm install --save-dev wdio-vscode-service
```

将 `"wdio-vscode-service"` 添加到 `tsconfig.json` 的 `types` 数组中。

```ts title="wdio.conf.ts"
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'vscode',
        browserVersion: 'stable', // 也可以是："insiders" 或特定版本，例如 "1.80.0"
        'wdio:vscodeOptions': {
            // 指向扩展 package.json 所在的目录
            extensionPath: __dirname,
            userSettings: {
                'editor.fontSize': 14
            }
        }
    }],
    services: ['vscode'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/vscode.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('VS Code Extension Testing', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toContain('[Extension Development Host]')
    })
})
```

要将扩展作为 VS Code Web 扩展进行测试，请设置 `browserName: 'chrome'` 并保留 `wdio:vscodeOptions`。在该模式下，`browserVersion` 只能是 `stable` 或 `insiders`。运行 `npm create wdio@latest ./` 并选择 "VS Code Extension Testing" 即可为你生成此配置。

## 选择你的路径 {#choose-your-path}

- [Web 扩展测试](/docs/extension-testing/web-extensions)：在 Chrome（文件夹或 `.crx`）和 Firefox（通过 [`installAddOn`](/docs/api/gecko#installaddon) 安装 `.xpi`）中加载扩展，或使用 [`installExtension`](/docs/api/browser/installExtension) 在会话期间安装和移除扩展。不涵盖 Safari Web 扩展。
- [Firefox Profile Service](/docs/firefox-profile-service)：构建包含扩展的 Firefox 配置文件。
- [VS Code 扩展测试](/docs/extension-testing/vscode-extensions)：配置、TypeScript 设置、工作台页面对象以及 `executeWorkbench`。
- [VS Code Service](/docs/wdio-vscode-service)：所有服务选项（例如 `cachePath`），以及如何编写自定义页面对象。
- [Obsidian 插件测试服务](/docs/wdio-obsidian-service)：一个社区服务，可在 Windows、macOS、Linux 和 Android 上跨 Obsidian 版本测试 Obsidian 插件。
- [自定义命令](/docs/customcommands)：将 `openExtensionPopup` 等辅助函数打包以便复用。

Web 扩展测试运行在常规的 Chrome 或 Firefox 会话中，因此 [Web 浏览器](/docs/platforms/web)中的所有内容同样适用，包括选择器、网络模拟和视觉测试。

## 故障排除 {#troubleshooting}

- Firefox 因签名问题拒绝本地构建的扩展：请在 `before` 钩子中使用 `browser.installAddOn(extension.toString('base64'), true)` 安装，而不是通过配置文件安装。使用 `npx web-ext build` 构建 `.xpi`。
- 使用 Edge、Brave 或 Opera 代替 Chrome：相同的参数通常可以配合该浏览器的选项 capability 使用，例如 `ms:edgeOptions`。
- VS Code 和 Chromedriver 二进制文件会下载到缓存目录中。要控制它们的存储位置（例如在 CI 中进行缓存），请设置 `services: [['vscode', { cachePath: __dirname }]]`。
- TypeScript 找不到 `getWorkbench` 或 `executeWorkbench`：将 `wdio-vscode-service` 添加到 `compilerOptions.types` 中。

## 后续步骤 {#next-steps}

- [配置](/docs/configuration)：所有 `wdio.conf.ts` 选项的参考。
- [Electron](/docs/desktop-testing/electron)：用于测试基于 Chromium 构建的完整桌面应用。
- 其他平台：[Web 浏览器](/docs/platforms/web)、[移动应用](/docs/platforms/mobile)、[桌面应用](/docs/platforms/desktop)。