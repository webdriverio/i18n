---
id: electron
title: Electron
description: "使用 WebdriverIO Electron 服务测试 Electron 应用，该服务会自动配置 Chromedriver、检测应用二进制文件，并支持模拟 Electron API。"
---

Electron 是一个使用 JavaScript、HTML 和 CSS 构建桌面应用程序的框架。通过将 Chromium 和 Node.js 嵌入到其二进制文件中，Electron 让你只需维护一套 JavaScript 代码库，即可创建在 Windows、macOS 和 Linux 上运行的跨平台应用——无需任何原生开发经验。

WebdriverIO 提供了一个集成服务，可简化与 Electron 应用的交互，使测试变得非常简单。使用 WebdriverIO 测试 Electron 应用程序的优势包括：

- 🚗 自动设置所需的 Chromedriver
- 📦 自动检测 Electron 应用程序的路径 - 支持 [Electron Forge](https://www.electronforge.io/) 和 [Electron Builder](https://www.electron.build/)
- 🧩 在测试中访问 Electron API
- 🕵️ 通过类似 Vitest 的 API 模拟 Electron API

只需几个简单的步骤即可开始使用。观看 [WebdriverIO YouTube](https://www.youtube.com/@webdriverio) 频道上这个简单的分步入门视频教程：

<LiteYouTubeEmbed
    id="iQNxTdWedk0"
    title="Getting Started with ElectronJS Testing in WebdriverIO"
/>

或者按照下一节中的指南操作。

## 入门 {#getting-started}

要初始化一个新的 WebdriverIO 项目，请运行：

```sh
npm create wdio@latest ./
```

安装向导将引导你完成整个过程。当询问你想进行哪种类型的测试时，选择 _"Desktop Testing - of Electron, Tauri, or macOS Applications"_，然后在框架提示中选择 _Electron_。之后提供已编译 Electron 应用程序的路径，例如 `./dist`，然后保留默认设置或根据你的偏好进行修改即可。

配置向导将安装所有必需的包，并创建一个包含测试应用程序所需配置的 `wdio.conf.js` 或 `wdio.conf.ts` 文件。如果你同意自动生成一些测试文件，就可以通过 `npm run wdio` 运行你的第一个测试。

## 手动设置 {#manual-setup}

如果你的项目中已经在使用 WebdriverIO，可以跳过安装向导，只需添加以下依赖项：

```sh
npm install --save-dev @wdio/electron-service
```

然后你可以使用以下配置：

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['electron', {
        appEntryPoint: './path/to/bundled/electron/main.bundle.js',
        appArgs: [/** ... */],
    }]]
}
```

就是这样 🎉

了解更多关于[如何配置 Electron 服务](/docs/desktop-testing/electron/configuration)、[如何模拟 Electron API](/docs/desktop-testing/electron/api-reference) 以及[如何访问 Electron API](/docs/desktop-testing/electron/api) 的信息。