---
id: dioxus
title: Dioxus
description: "使用 WebdriverIO Dioxus 服务，通过设置向导或手动配置，在 Windows、macOS 和 Linux 上测试 Dioxus 桌面应用。"
---

[Dioxus](https://dioxuslabs.com/) 是一个 Rust 框架，用于通过单一代码库构建跨平台应用。其桌面应用在操作系统的原生 webview（Wry）中渲染，而 WebdriverIO 的 Dioxus 服务可以在 Windows（WebView2）、macOS（WKWebView）和 Linux（WebKitGTK）上自动完成应用的发现、启动和驱动，因此同一套测试可以在所有平台上运行。

使用 WebdriverIO 测试 Dioxus 应用的优势包括：

- 🚗 自动配置 WebDriver 层 —— 推荐使用的嵌入式进程内驱动在任何平台上都不需要外部驱动程序二进制文件
- 📦 跨平台二进制文件检测（在 Windows 上为 `external` 提供程序捆绑了 Edge WebView2 驱动）
- 🧩 `browser.dioxus.execute()`、模拟（mocking）和窗口管理，由服务通过 `wdio-dioxus-bridge` crate 提供
- 🔗 深度链接（deeplink）+ 协议处理程序测试
- 🪵 将 Rust + 前端日志转发到 WebdriverIO 测试报告器中

## 入门 {#getting-started}

要初始化一个新的 WebdriverIO 项目，请运行：

```sh
npm create wdio@latest ./
```

当向导询问你想进行哪种类型的测试时，选择 _"Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications"_，然后在框架提示中选择 _Dioxus_。接着，向导会询问你想使用哪种 WebDriver 提供程序（推荐的嵌入式进程内驱动，或仅限 Windows 的外部驱动），以及你构建好的调试版二进制文件的路径。

向导会自动安装 npm 包，并将所需的 Cargo 配置添加内容输出到 stdout，供你粘贴到 `Cargo.toml` 中。

## 手动设置 {#manual-setup}

如果你已经有一个 WebdriverIO 项目，请安装该服务：

```sh
npm install --save-dev @wdio/dioxus-service
```

测试需要 `wdio-dioxus-bridge` crate —— 它启用了 `browser.dioxus.execute()`、模拟和日志捕获功能。将其添加到你的 `Cargo.toml` 中：

```toml
[dependencies]
wdio-dioxus-bridge = "1"
```

……然后在 `src/main.rs` 中将其安装到你的 Dioxus 桌面配置里。`#[cfg(debug_assertions)]` 守卫可确保 bridge 不会被包含在发布版构建中：

```rust
fn main() {
    let mut config = dioxus::desktop::Config::new();

    #[cfg(debug_assertions)]
    {
        config = wdio_dioxus_bridge::install(config);
    }

    dioxus::LaunchBuilder::desktop()
        .with_cfg(config)
        .launch(App);
}
```

构建用于测试的应用（调试版构建会保持 bridge 处于启用状态）：

```sh
cargo build
```

然后将服务和 capabilities 添加到你的配置中：

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['dioxus', { driverProvider: 'embedded' }]],
    capabilities: [{
        browserName: 'dioxus',
        'dioxus:options': {
            application: './target/debug/my-app'
        }
    }]
}
```

就是这样 🎉

了解更多关于[配置 Dioxus 服务](/docs/desktop-testing/dioxus/configuration)、[bridge 设置](/docs/desktop-testing/dioxus/plugin-setup)、[特定平台说明](/docs/desktop-testing/dioxus/platform-support)以及[常见使用模式](/docs/desktop-testing/dioxus/usage-examples)的信息。