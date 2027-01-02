---
id: setting-up-webdriverio
title: 在您的环境中设置 WebdriverIO
description: "配置 wdio.conf.ts 和 Appium capabilities，以便在 Android 和 iOS 上使用 Appium Flutter Driver 启动 Flutter 应用。"
---

`wdio.conf.ts` 文件是任何 WebdriverIO 项目的核心配置文件。您可以在此定义测试的运行位置、要使用的测试框架，以及 Appium 正确初始化 Flutter 应用所需的 `capabilities`。

:::warning
`appium-flutter-driver` 的工作方式与传统的原生驱动（例如 `UiAutomator2` 或 `XCUITest`）不同。它通过自定义协议与 Flutter 的测试扩展（`flutter_driver`）进行通信。因此，标准的原生自动化命令可能无法以相同的方式工作，或者可能必须使用 `appium-flutter-finder`。

要全面了解其限制、支持的命令和协议扩展，请参阅该工具的官方仓库：[Appium Flutter Driver on GitHub](https://github.com/appium/appium-flutter-driver)。
:::

### Capabilities 配置（Android 和 iOS） {#capabilities-configuration-android--ios}

```typescript
export const config: WebdriverIO.Config = {
    // ... 其他 wdio.conf.ts 配置（runner、specs 等）
    

    services: [
        ['appium', {
            // WebdriverIO 管理 Appium 服务器的生命周期
            args: {},
            command: 'appium'
        }]
    ],

    capabilities: [
        // ==========================================
        // ANDROID 配置
        // ==========================================
        {
            'platformName': 'Android',
            'appium:automationName': 'Flutter', // 设置必须使用 Flutter 驱动
            'appium:deviceName': 'Android_Emulator', // 您配置的模拟器或真机的名称
            // 路径说明（参见下方关于操作系统的说明）
            'appium:app': './build/app/outputs/flutter-apk/app-debug.apk', 
            'appium:autoGrantPermissions': true
        },
        
        // ==========================================
        // IOS 配置（需要 macOS）
        // ==========================================
        {
            'platformName': 'iOS',
            'appium:automationName': 'Flutter', // 设置必须使用 Flutter 驱动
            'appium:deviceName': 'iPhone Simulator', // iOS 模拟器或真机的名称
            'appium:platformVersion': '17.2', // 更改为您的目标系统版本
            // 路径说明（参见下方关于操作系统的说明）
            // iOS 模拟器使用 .app，iOS 真机使用 .ipa
            'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/Runner.app',
            'appium:noReset': false
        }
    ],

    // ... 其余配置
};
```

### 关于文件路径（appium:app）的重要说明 {#important-observations-on-file-paths-appium}

在 `appium:app` 属性中定义二进制应用路径（Android 为 `.apk`，iOS 为 `.app` 或 `.ipa`）时，需要根据操作系统和目标环境格外注意：

- **在 Windows 上**：操作系统使用反斜杠（`\`）表示目录路径。在 Windows 上映射 `.apk` 文件路径时，请确保在配置文件中对反斜杠进行转义（例如 `.\\build\\app\\outputs\\flutter-apk\\app-debug.apk`），或统一使用正斜杠（`/`），Node.js 可以正确解析它们。
- **在 macOS / Linux 上**：使用带正斜杠（`/`）的标准路径。请记住，iOS 构建（模拟器使用 `.app`，真机使用 `.ipa`）只能在 macOS 环境中编译。
- **iOS 模拟器与真机**：在 iOS 模拟器上执行时使用 `.app` 包，在 iOS 物理设备上运行时使用已签名的 `.ipa` 包。
- **绝对路径与相对路径**：强烈建议使用从项目根目录开始的相对路径（使用 `./`），以确保在不同的开发机器和持续集成（CI）环境之间的可移植性。