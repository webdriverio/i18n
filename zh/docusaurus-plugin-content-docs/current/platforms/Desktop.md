---
id: desktop
title: 桌面应用
description: 为原生 macOS 应用以及在 macOS、Windows 和 Linux 上运行的 Electron、Tauri 和 Dioxus 应用选择合适的 WebdriverIO 配置，并运行第一个测试。
---

WebdriverIO 如何自动化桌面应用取决于应用的构建方式。原生 macOS 应用通过 [Appium](/docs/appium) 配合 Mac2 驱动（`'appium:automationName': 'Mac2'`）进行自动化，这需要安装 Xcode。使用基于 Web 的框架构建的应用，则由专门的 WebdriverIO 服务通过其内嵌的浏览器引擎进行驱动。[Electron 服务](/docs/desktop-testing/electron)通过自动安装的 Chromedriver 使用 Chromium，并且还可以调用 Electron 主进程 API。[Tauri 服务](/docs/desktop-testing/tauri)和 [Dioxus 服务](/docs/desktop-testing/dioxus)驱动操作系统的 webview：Windows 上为 WebView2，macOS 上为 WKWebView，Linux 上为 WebKitGTK。这三个服务可以在 Windows、macOS 和 Linux 上运行同一套测试。原生 Windows 应用目前没有推荐的驱动：Appium 的 Windows Driver 基于微软的 WinAppDriver 构建，而后者已不再维护。对于自动化任意原生 Linux 应用，目前没有文档记载的支持。

| 应用类型 | macOS | Windows | Linux | 方式 |
|----------|-------|---------|-------|-----|
| 原生应用 | 是 | 不推荐 | 无文档 | Appium Mac2 驱动 |
| Electron | 是 | 是 | 是 | `@wdio/electron-service`（Chromedriver） |
| Tauri | 是 | 是 | 是 | `@wdio/tauri-service`（内嵌插件、`tauri-driver` 或 CrabNebula） |
| Dioxus | 是 | 是 | 是 | `@wdio/dioxus-service`（内嵌驱动；外部驱动仅限 Windows） |

## 快速开始 {#quick-start}

`npm create wdio@latest ./` 可以为以上所有类型生成项目脚手架。选择 "Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications"，然后选择你的框架。下面的每种配置还需要安装 `@wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx`，以及一个包含 `"types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]` 的 `tsconfig.json`。

### Electron（macOS、Windows、Linux） {#electron-macos-windows-linux}

```sh
npm install --save-dev @wdio/electron-service
```

```ts title="wdio.conf.ts"
/// <reference types="@wdio/electron-service" />
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'electron',
        'wdio:electronServiceOptions': {
            // 仅在自动检测 Electron Forge / electron-builder 输出失败时需要
            // appBinaryPath: './dist-electron/linux-unpacked/myApp',
            appArgs: []
        }
    }],
    services: ['electron'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { browser } from '@wdio/globals'

describe('Electron Testing', () => {
    it('should print application title', async () => {
        console.log('Hello', await browser.getTitle(), 'application!')
    })
})
```

使用 `browser.electron.execute((electron, ...args) => { ... })` 在主进程中运行代码，使用 `browser.electron.mock()` 模拟 Electron API。

### 原生 macOS 应用（Appium Mac2） {#native-macos-app-appium-mac2}

```sh
npm install --save-dev @wdio/appium-service appium appium-mac2-driver
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Mac',
        'appium:automationName': 'Mac2',
        'appium:bundleId': 'com.apple.calculator'
    }],
    services: ['appium'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/calculator.e2e.ts"
import { expect, $ } from '@wdio/globals'

describe('MacOS Testing', () => {
    it('should calculate the meaning of life', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    })
})
```

`appium:bundleId` 用于选择会话启动时要打开的应用。

### Tauri 和 Dioxus {#tauri-and-dioxus}

两者都需要在应用的 Rust 端添加内容，因此请按照各自的快速开始指南操作：

- Tauri：添加 `tauri-plugin-wdio-webdriver` crate（内嵌提供程序），然后使用 `services: [['tauri', { appBinaryPath: './src-tauri/target/release/my-tauri-app', driverProvider: 'embedded' }]]`。参见 [Tauri 快速开始](/docs/desktop-testing/tauri/quick-start)。
- Dioxus：添加 `wdio-dioxus-bridge` crate 并创建调试构建（`cargo build`）。然后使用 `services: [['dioxus', { driverProvider: 'embedded' }]]`，并配合 `browserName: 'dioxus'` 和 `'dioxus:options': { application: './target/debug/my-app' }`。参见 [Dioxus 快速开始](/docs/desktop-testing/dioxus/quick-start)。

## 选择你的路径 {#choose-your-path}

- [macOS](/docs/desktop-testing/macos)：使用 Appium 和 Mac2 驱动测试原生 macOS 应用。
- [Windows](/docs/desktop-testing/windows)：原生 Windows 应用自动化的现状。
- [Electron](/docs/desktop-testing/electron)：设置，然后是[配置](/docs/desktop-testing/electron/configuration)（包括各操作系统的二进制路径）、[访问 Electron API](/docs/desktop-testing/electron/api)、[API 参考与模拟](/docs/desktop-testing/electron/api-reference)、[窗口管理](/docs/desktop-testing/electron/window-management)、[深度链接](/docs/desktop-testing/electron/deeplink-testing)、[独立模式](/docs/desktop-testing/electron/standalone)和[调试](/docs/desktop-testing/electron/debugging)。
- [Tauri](/docs/desktop-testing/tauri)：[平台支持](/docs/desktop-testing/tauri/platform-support)、[配置](/docs/desktop-testing/tauri/configuration)、[插件设置](/docs/desktop-testing/tauri/plugin-setup)、[CrabNebula](/docs/desktop-testing/tauri/crabnebula-setup)、[Windows 上的 Edge WebDriver](/docs/desktop-testing/tauri/edge-webdriver-windows)、[使用示例](/docs/desktop-testing/tauri/usage-examples)以及 [API 参考](/docs/desktop-testing/tauri/api)。
- [Dioxus](/docs/desktop-testing/dioxus)：[平台支持](/docs/desktop-testing/dioxus/platform-support)、[配置](/docs/desktop-testing/dioxus/configuration)、[桥接设置](/docs/desktop-testing/dioxus/plugin-setup)、[浏览器模式](/docs/desktop-testing/dioxus/browser-mode)（在 Chrome 中使用模拟命令进行仅前端测试）、[使用示例](/docs/desktop-testing/dioxus/usage-examples)以及 [API 参考](/docs/desktop-testing/dioxus/api)。
- [Multi-remote](/docs/multiremote)：Electron、Tauri 和 Dioxus 服务支持 multi-remote 会话，例如在一个测试中运行两个应用实例。

## Linux {#linux}

在 Linux 上，WebdriverIO 可以驱动 Electron、Tauri 和 Dioxus 应用。需要了解以下事项：

- 无头 CI：这些应用需要显示服务器。当不存在显示环境时，测试运行器会启动 Weston，或以 Xvfb 作为备选。如果两者都未安装，可设置 `displayServerAutoInstall: true` 来自动安装其中一个。或者，使用 xvfb-run 包装测试运行器，例如 `xvfb-run -a npx wdio run wdio.conf.ts`。参见[无头模式与显示服务器](/docs/headless-and-display-servers)。
- 使用 `official` 提供程序的 Tauri 需要 WebKitWebDriver（`webkit2gtk-driver` 软件包）。`embedded` 提供程序不需要外部驱动。
- Dioxus 在 Linux 上仅支持 `embedded` 提供程序，并且构建 Dioxus 应用需要 WebKitGTK 开发库。
- 在 Ubuntu 24.04+ 及其他启用了 AppArmor 的发行版上运行 Electron：如果 Electron 无法启动，请设置服务选项 `apparmorAutoInstall`。

## 故障排除 {#troubleshooting}

- Electron：[常见问题](/docs/desktop-testing/electron/common-issues)，例如 CI 中出现的 "DevToolsActivePort file doesn't exist"。
- Tauri：[故障排除](/docs/desktop-testing/tauri/troubleshooting)，包括 Edge WebDriver 与 WebView2 版本不匹配的问题。
- Dioxus：[故障排除](/docs/desktop-testing/dioxus/troubleshooting)。
- macOS：有关驱动相关的设置（如 Xcode），请参阅 [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) 项目。

## 后续步骤 {#next-steps}

- 所有 `wdio.conf.ts` 选项的[配置](/docs/configuration)参考。
- 用于 Mac2 设置的 [Appium 服务](/docs/appium-service)选项。
- 其他平台：[Web 浏览器](/docs/platforms/web)、[移动应用](/docs/platforms/mobile)、[扩展与编辑器](/docs/platforms/apps-and-extensions)。