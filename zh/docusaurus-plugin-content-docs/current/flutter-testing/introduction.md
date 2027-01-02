---
id: introduction
title: 简介
description: "概览如何使用 WebdriverIO、Appium 和 Appium Flutter Driver 在 Android 和 iOS 上对 Flutter 应用进行端到端测试。"
---

本指南介绍如何使用 **WebdriverIO** 和 **Appium** 为 **Flutter** 应用配置、组织和运行端到端（E2E）测试。

WebdriverIO 提供了一个基于 Node.js 的测试框架，原生支持 WebDriver 和 Appium 协议，使你能够在 Android 和 iOS 上自动化 Flutter 应用。

---

### 架构挑战：为什么 Flutter 与众不同 {#the-architectural-challenge-why-flutter-is-different}

在自动化标准原生移动应用（Android 上的 Kotlin/Java 或 iOS 上的 Swift/Objective-C）时，Appium 驱动（Android 的 `UiAutomator2`、iOS 的 `XCUITest`）通过查询操作系统的原生无障碍树，充当检查应用并与之交互的入口。这些驱动读取操作系统级别的 UI 组件（按钮、输入框、标签），并通过 ID、Accessibility ID 或 XPath 等标准定位策略将其暴露给检查工具和测试脚本。

Flutter 的工作方式有所不同：

Flutter 不使用操作系统的原生 UI 组件。相反，它通过内部托管的图形引擎将 UI 直接渲染到画布上。该框架逐像素地绘制自己的组件（widget）。

#### 对传统自动化的影响 {#impact-on-traditional-automation}
对于标准的原生驱动和检查工具而言，Flutter 应用通常表现为一个单一的图形表面。默认情况下，内部组件（例如按钮或文本框）并不存在于操作系统的无障碍树中。因此，标准的原生定位策略无法直接与 Flutter 内部组件进行交互。

---

### WebdriverIO 和 Appium 如何处理 Flutter {#how-webdriverio-and-appium-handle-flutter}

WebdriverIO 和 Appium 提供了与 Flutter 内部组件树交互所需的工具，但你需要为项目安装并配置相应的驱动和定位器扩展。

通过使用 [Appium Flutter Driver](https://github.com/appium/appium-flutter-driver)，Appium 可以连接到 Flutter 的测试扩展（`flutter_driver`）。这使你能够使用 Flutter 专用的定位策略（Finders），包括：

* `byValueKey`：通过 Flutter 代码中显式设置的 `Key` 定位组件。
* `byText`：通过可见的文本内容定位组件。
* `byTooltip`：通过组件的提示（tooltip）文本定位组件。

以下章节将逐步介绍前提条件、环境搭建以及编写你的第一个测试套件。