---
id: tauri
title: Tauri
description: "使用 WebdriverIO Tauri 服务，通过设置向导或手动配置，在 Windows、macOS 和 Linux 上测试 Tauri 桌面应用。"
---

[Tauri](https://tauri.app/) 是一个使用 Rust 后端和操作系统原生 webview 构建轻量、安全的跨平台桌面应用的框架。WebdriverIO 的 Tauri 服务可在 Windows（WebView2）、macOS（WKWebView）和 Linux（WebKitGTK）上自动完成 Tauri 应用的发现、启动和驱动，使同一套测试可在所有平台上运行。

使用 WebdriverIO 测试 Tauri 应用的优势包括：

- 🚗 自动配置 WebDriver 层——可选择 `tauri-driver`、CrabNebula 驱动或应用内嵌入式插件
- 📦 跨平台二进制文件检测（在 Windows 上捆绑 Edge WebView2 驱动）
- 🧩 可选的 `@wdio/tauri-plugin`，提供更丰富的 webview 内集成（`browser.tauri.execute`、模拟）
- 🔗 深度链接 + 协议处理程序测试
- 🪵 将 Rust + 前端日志转发到 WebdriverIO 测试报告器

## 入门 {#getting-started}

要创建一个新的 WebdriverIO 项目，请运行：

```sh
npm create wdio@latest ./
```

当向导询问你想进行哪种类型的测试时，选择 _"Desktop Testing - of Electron, Tauri, or macOS Applications"_，然后在框架提示中选择 _Tauri_。接着，向导会询问你想使用哪个 WebDriver 提供程序（官方 `tauri-driver`、CrabNebula 或嵌入式插件），以及是否需要可选的 `@wdio/tauri-plugin` 以获得更丰富的集成。

向导会自动安装 npm 包，并将所需的 Cargo 依赖项输出到 stdout，供你粘贴到 `src-tauri/Cargo.toml` 中。

## 手动设置 {#manual-setup}

如果你已经有一个 WebdriverIO 项目，请安装该服务：

```sh
npm install --save-dev @wdio/tauri-service
# 可选：更丰富的 webview 内集成
npm install --save-dev @wdio/tauri-plugin
```

对于嵌入式 WebDriver 插件（推荐——在你的应用内运行 W3C 服务器，无需外部 `tauri-driver`），请将 Cargo crate 添加到 `src-tauri/Cargo.toml`：

```toml
[dependencies]
tauri-plugin-wdio-webdriver = "1"
```

……并在 `src-tauri/src/lib.rs` 中注册它：

```rust
tauri::Builder::default()
    .plugin(tauri_plugin_wdio_webdriver::init())
    // ...
```

然后将该服务添加到你的配置中：

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['tauri', {
        appBinaryPath: './src-tauri/target/release/my-tauri-app',
        driverProvider: 'embedded'
    }]]
}
```

就是这样 🎉

了解更多关于[配置 Tauri 服务](/docs/desktop-testing/tauri/configuration)、[Tauri 插件设置](/docs/desktop-testing/tauri/plugin-setup)、[平台特定说明](/docs/desktop-testing/tauri/platform-support)以及[常见使用模式](/docs/desktop-testing/tauri/usage-examples)的信息。