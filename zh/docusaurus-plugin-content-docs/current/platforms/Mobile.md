---
id: mobile
title: 移动应用
description: 在 Android 和 iOS 模拟器、真机及设备云上为原生应用、混合应用和移动 Web 应用设置并运行 WebdriverIO 测试。
---

WebdriverIO 通过 [Appium](/docs/appium) 自动化 Android 和 iOS，Appium 使用 WebDriver 协议进行通信。你的测试使用与浏览器测试相同的 `browser` 对象（别名为 `driver`）、`$`/`$$` 选择器和 `expect` 匹配器。Appium 会根据 `appium:automationName` 将每个会话路由到相应的平台驱动。对于 Android，使用的是 `UiAutomator2`，也可以选择 Espresso 作为替代方案，它能解锁额外的选择器策略。对于 iOS 和 iPadOS，使用的是 `XCUITest`。借助这些驱动，你可以测试原生应用，以及 Android 上 Chrome 或 iOS 上 Safari 中的移动 Web。你还可以测试混合应用，在原生上下文和嵌入式 webview 之间切换。会话可以在 Android 模拟器、iOS 模拟器、真机或 Sauce Labs、BrowserStack、TestingBot 和 TestMu AI 等设备云上运行。[`@wdio/appium-service`](/docs/appium-service) 会为你启动和停止本地 Appium 服务器。在原始 Appium API 之上，WebdriverIO 还添加了跨平台的[移动命令](/docs/api/mobile)，例如 `tap`、`swipe`、`longPress`、`scrollIntoView` 和 `switchContext`。

## 快速开始 {#quick-start}

前提条件：Android 需要安装带有 Android SDK 和模拟器的 Android Studio；iOS 需要在 macOS 上安装 Xcode 和模拟器。`npx appium-installer` 会引导你完成环境设置，`npm init wdio@latest .` 会为你搭建一个移动项目（选择 Android 或 iOS）。如需手动设置：

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter @wdio/appium-service appium tsx
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS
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
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android GoogleAPI Emulator',
        'appium:platformVersion': '12.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': './path/to/app.apk'
    }],
    services: ['appium'],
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

```ts title="test/specs/app.e2e.ts"
import { expect, driver, $ } from '@wdio/globals'

describe('My app', () => {
    it('should open the contacts screen', async () => {
        await $('~Contacts').click()
        await expect($('~Add contact')).toBeDisplayed()
    })

    it('should interact with a webview', async () => {
        await driver.switchContext({ title: 'My Webview Title' })
        await expect($('h1')).toBeDisplayed()
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

`~` 是 accessibility id 选择器：它在 Android 上映射到 `content-description`，在 iOS 上映射到 `accessibilityIdentifier`，是首选的跨平台策略。请将示例中的 id、webview 标题和应用路径替换为你自己的。

其他目标只需更改 capabilities：

```ts title="iOS simulator (native app)"
{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone Simulator',
    'appium:platformVersion': '16.4',
    'appium:automationName': 'XCUITest',
    'appium:app': './path/to/MyApp.app' // 模拟器使用 .app，真机使用已签名的 .ipa
}
```

```ts title="Mobile web (Chrome on an Android emulator)"
{
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:platformVersion': '12.0',
    'appium:automationName': 'UiAutomator2'
}
```

对于 iOS 移动 Web，请使用 `platformName: 'iOS'`、`browserName: 'Safari'` 和 `'appium:automationName': 'XCUITest'`。

## 选择你的路径 {#choose-your-path}

- [Appium 设置](/docs/appium)：Appium 支持哪些平台（iOS、Android、Tizen、TV 应用）以及如何安装工具链。
- [Appium 服务](/docs/appium-service)：服务选项（`args`、`command`、`logPath`）、用于打开 Appium Inspector 的 `npx start-appium-inspector`，以及针对慢速 XPath 选择器的 beta 优化器。
- [移动命令](/docs/api/mobile)：跨平台手势和辅助工具。涵盖使用 [`getContexts`](/docs/api/mobile/getContexts) 和 [`switchContext`](/docs/api/mobile/switchContext) 测试混合应用，以及 iOS 的 webview capabilities。
- [移动选择器](/docs/selectors#mobile-selectors)：accessibility id、Android UiAutomator、Espresso data/view 匹配器，以及 iOS predicate 字符串和 class chain。
- [Appium 协议命令](/docs/api/appium)：`driver` 上可用的原始 Appium 端点。
- [Flutter 应用](/docs/flutter-testing/introduction)：了解 Flutter 为何需要 Appium Flutter Driver，然后[准备应用](/docs/flutter-testing/preparing-flutter-application)、[配置 Appium](/docs/flutter-testing/base-appium-configuration)、[设置 WebdriverIO](/docs/flutter-testing/setting-up-webdriverio) 并[编写测试](/docs/flutter-testing/writing-tests)。
- [云服务](/docs/cloudservices)：连接到 Sauce Labs、BrowserStack、TestingBot、TestMu AI、Perfecto 或 RobotActions，在托管的真机上运行测试。
- [视觉测试](/docs/visual-testing)：针对原生应用、混合应用和移动浏览器的图像比对。关于移动端的 Percy，请参阅 [App Percy](/docs/visual-testing/integrate-with-app-percy)。
- [Multi-remote](/docs/multiremote)：在一个测试中协调多个设备或浏览器。

使用 [`browser.emulate('device', ...)`](/docs/emulation) 在桌面浏览器中模拟设备视口并不是移动测试。桌面浏览器引擎与移动浏览器引擎不同，因此请改用 Appium 搭配真实的移动浏览器。

## 故障排除 {#troubleshooting}

- 会话无法启动：确保已安装与你的 `appium:automationName` 对应的 Appium 驱动，并且模拟器正在运行。除非你更改了 Appium 端口，否则请使用 `port: 4723`。
- iOS 找不到 webview：尝试使用 `appium:webviewConnectRetries`、`appium:webviewConnectTimeout` 或 `appium:includeSafariInWebviews`（参见[混合应用](/docs/api/mobile#hybrid-apps)）。
- Android webview 出现缓慢：在 `getContexts`/`switchContext` 上调整 `androidWebviewConnectionRetryTime` 和 `androidWebviewConnectTimeout`。
- 使用原生选择器找不到 Flutter 组件：这是预期行为。请使用 [Flutter 指南](/docs/flutter-testing/introduction)中介绍的 Flutter 驱动和 finder。

## 后续步骤 {#next-steps}

- [配置](/docs/configuration)和 [Capabilities](/docs/capabilities) 参考文档。
- 使用[页面对象模式](/docs/pageobjects)在 Android 和 iOS 测试规范之间共享页面。
- 使用 [MCP](/docs/mcp) 让 AI 代理通过 Appium 驱动 iOS 和 Android 会话。
- 其他平台：[Web 浏览器](/docs/platforms/web)、[桌面应用](/docs/platforms/desktop)、[扩展与编辑器](/docs/platforms/apps-and-extensions)。