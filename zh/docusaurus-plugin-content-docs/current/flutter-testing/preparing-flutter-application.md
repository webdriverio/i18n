---
id: preparing-flutter-application
title: 准备 Flutter 应用
description: "在 Flutter 应用中启用 flutter_driver 扩展并生成测试构建，以便 WebdriverIO 和 Appium 能够与其组件（widget）进行交互。"
---

为了让 WebdriverIO 和 Appium 能够检查 Flutter 画布（canvas）内部的元素并与之交互，应用程序必须开放一个通信通道。这可以通过在应用程序源代码中启用 Flutter 的测试扩展来实现。

:::info 与开发团队共享
自动化工程师（QA）通常无法直接访问 Flutter 应用的代码库。如果您自己不维护应用代码，请将此页面分享给您的开发团队，以便他们添加 `flutter_driver` 扩展并提供测试构建（`.apk`、`.app` 或 `.ipa`）。
:::

:::note 旧版扩展
对于较新的应用，Flutter 推荐的测试方式是使用 `integration_test` 包。然而，Appium Flutter Driver 集成的是旧版的 `flutter_driver` 扩展，这就是本指南使用 `enableFlutterDriverExtension()` 的原因。
:::

### 配置 `pubspec.yaml` {#configuring-pubspecyaml}

在 Flutter 项目的 `pubspec.yaml` 文件中，将 `flutter_driver` 添加到 `dev_dependencies` 下：

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

获取依赖项：

```bash
flutter pub get
```

### 在 `main.dart` 中启用扩展 {#enabling-the-extension-in-maindart}

要启动响应 WebdriverIO 命令的插桩服务器，请在 `runApp` 之前调用 `enableFlutterDriverExtension()`：

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // 在启动应用之前启用 Flutter driver 扩展
  enableFlutterDriverExtension();

  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: const Text('E2E Testing Flutter')),
        body: const Center(child: Text('Application ready for automation!')),
      ),
    );
  }
}
```

:::tip 最佳实践：使用独立的测试入口点
为了防止测试插桩代码进入生产构建，请创建一个独立的入口点文件（例如 `lib/main_e2e.dart`），在其中启用扩展并调用主应用。这样可以保持生产构建的简洁和安全：

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### 官方参考文档 {#official-reference-documentation}

要进一步了解组件暴露机制以及 `enableFlutterDriverExtension()`，请参阅官方的 [Flutter API 参考](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html)和 Flutter 的[集成测试指南](https://docs.flutter.dev/testing/integration-tests)。