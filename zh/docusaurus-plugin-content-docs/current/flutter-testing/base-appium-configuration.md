---
id: base-appium-configuration
title: 基础 Appium 配置
description: "安装 Appium 服务和 Flutter finder 包，并配置使用 WebdriverIO 测试 Flutter 应用的基础 Appium 设置。"
---

WebdriverIO 使用 Appium 在移动模拟器（emulator 和 simulator）以及真实设备上运行测试。`@wdio/appium-service` 会在测试执行期间自动管理 Appium 服务器的生命周期。

有关通用的 Appium 设置和 capability 选项，请参阅 [Appium Service 文档](https://webdriver.io/docs/appium-service/)。

## 安装依赖 {#installing-dependencies}

要测试 Flutter 应用，请安装 Appium 服务和 Flutter finder 包：

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### 安装 Appium Flutter Driver {#installing-the-appium-flutter-driver}

你可以通过以下两种方式之一安装 Appium Flutter Driver（`appium-flutter-driver`）：

#### 方式 1：作为开发依赖（推荐用于 CI/CD） {#option-1-as-a-dev-dependency-recommended-for-cicd}

将驱动直接添加到 `devDependencies` 中，可以确保所有团队成员和 CI/CD 流水线都会自动安装该驱动，而无需额外的设置步骤：

```bash
npm install --save-dev appium-flutter-driver
```

> 你也可以通过一条命令同时安装所有必需的包：
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### 方式 2：通过 Appium CLI（本地设置） {#option-2-via-appium-cli-local-setup}

或者，你也可以使用 Appium CLI 将驱动安装到本地 Appium 环境中：

```bash
npx appium driver install flutter
```

### 包概览 {#package-overview}

这些包提供以下功能：
- **`@wdio/appium-service` & `appium`**：在测试运行期间启动并管理 Appium 服务器。
- **`appium-flutter-driver`**：负责与 Flutter 测试扩展进行通信的 Appium 驱动。
- **`appium-flutter-finder`**：提供 Flutter 专用定位策略（`byValueKey`、`byText`、`byTooltip`）的辅助库。