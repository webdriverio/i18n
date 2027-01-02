---
id: arm64-chromedriver
title: ARM64 上的 Chromedriver
description: WebdriverIO 如何在 ARM64 架构的 macOS、Windows 和 Linux 上设置 Chromedriver，以及在没有匹配的 Linux ARM64 驱动时该如何处理。
---

WebdriverIO 会在 ARM64 上自动设置 Chromedriver。在 **macOS**（Apple 芯片）上，Chrome for Testing 为每个版本都发布了原生的 `mac-arm64` Chromedriver，因此无需任何设置。在 **Windows 11 on Arm** 上同样无需任何配置：Chrome for Testing 虽然不发布 `win-arm64` Chromedriver，但其 `win64`（x64）Chromedriver 可以在 Windows 透明的 [x64 仿真](https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation)下运行，既能驱动已安装的 ARM64 Chrome，也能驱动 WebdriverIO 在其他情况下下载的 x64 Chrome for Testing 浏览器。在 **Linux ARM64** 上，早于 `153.0.8001.0` 的 Chrome 版本需要额外注意，详见下文。

## Linux ARM64 {#linux-arm64}

Chrome for Testing 从 Chrome **`153.0.8001.0`** 起开始构建 `linux-arm64` Chromedriver，WebdriverIO 会直接使用它。对于较旧的 Chrome 或 Chromium（例如通过 `goog:chromeOptions.binary` 设置的浏览器），WebdriverIO 会下载与所需 Chromium 主版本号相匹配的 [Electron 发行版](https://github.com/electron/electron/releases)中捆绑的 Chromedriver。即使设置了 `CHROMEDRIVER_CDNURL`，此下载也会从 GitHub 获取，因为 Chrome for Testing 在 `153.0.8001.0` 之前没有 `linux-arm64` Chromedriver 可供镜像提供；在离线环境下，请按照[下文](#no-electron-release-ships-a-matching-chromedriver)所示使用你的发行版提供的 Chromium 及其驱动。

Chrome for Testing 在 `153.0.8001.0` 之前同样没有 `linux-arm64` 浏览器构建，因此只有在同时将 `goog:chromeOptions.binary` 指向一个 ARM64 浏览器时，才应将 `browserVersion` 固定为低于该版本的值。

## Electron 应用 {#electron-apps}

`wdio:electronVersion` 会在所有 ARM64 平台上下载与指定 Electron 发行版捆绑的 Chromedriver。对于 Electron 应用，Electron 服务会根据应用的 Electron 版本自动设置该选项。详情请参阅 [Capabilities](capabilities#wdioelectronversion)。

## 故障排除 {#troubleshooting}

### 没有 Electron 发行版提供匹配的 Chromedriver {#no-electron-release-ships-a-matching-chromedriver}

少数 Chromium 主版本（例如 145）从未在任何 Electron 发行版中发布过。此时 WebdriverIO 会直接报错，而不是安装一个不匹配的驱动：

```
Chrome for Testing has no linux-arm64 Chromedriver before v153.0.8001.0, and no Electron release ships one for Chrome v145.0.7632.117. See https://webdriver.io/docs/arm64-chromedriver
```

解决方法：

- **使用 Chrome/Chromium `153.0.8001.0` 或更高版本**，这样 Chrome for Testing 就会直接提供驱动。
- **在 Debian 上，使用其提供的 Chromium 及驱动**，它们是一对相互匹配的 arm64 组合：
  ```bash
  sudo apt-get install -y chromium chromium-driver
  ```
  ```ts title="wdio.conf.ts"
  export const config: WebdriverIO.Config = {
      // ...
      capabilities: [{
          browserName: 'chrome',
          'goog:chromeOptions': { binary: '/usr/bin/chromium' },
          'wdio:chromedriverOptions': { binary: '/usr/bin/chromedriver' }
      }]
  }
  ```
- **使用你自己的 Chromedriver**，通过 `wdio:chromedriverOptions.binary` 指定，这将完全禁用下载。

## 相关内容 {#related}

- [Driver Binaries](driverbinaries)：WebdriverIO 如何下载和缓存浏览器驱动，包括 Chrome for Testing 失败时的回退机制。
- [Capabilities](capabilities#wdioelectronversion)：`wdio:electronVersion` 选项。