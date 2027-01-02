---
id: preparing-flutter-application
title: Chuẩn bị ứng dụng Flutter
description: "Bật extension flutter_driver trong ứng dụng Flutter và tạo bản build thử nghiệm để WebdriverIO và Appium có thể tương tác với các widget của ứng dụng."
---

Để WebdriverIO và Appium có thể kiểm tra và tương tác với các phần tử bên trong canvas của Flutter, ứng dụng phải cung cấp một kênh giao tiếp. Điều này được thực hiện bằng cách bật extension kiểm thử của Flutter trong mã nguồn của ứng dụng.

:::info Chia sẻ với đội ngũ phát triển
Các kỹ sư tự động hóa (QA) thường không có quyền truy cập trực tiếp vào codebase của ứng dụng Flutter. Nếu bạn không tự duy trì mã nguồn ứng dụng, hãy chia sẻ trang này với đội ngũ phát triển để họ có thể thêm extension `flutter_driver` và cung cấp bản build thử nghiệm (`.apk`, `.app` hoặc `.ipa`).
:::

:::note Extension cũ
Hướng kiểm thử được Flutter khuyến nghị cho các ứng dụng mới là package `integration_test`. Tuy nhiên, Appium Flutter Driver tích hợp với extension cũ `flutter_driver`, đó là lý do hướng dẫn này sử dụng `enableFlutterDriverExtension()`.
:::

### Cấu hình `pubspec.yaml` {#configuring-pubspecyaml}

Thêm `flutter_driver` vào mục `dev_dependencies` trong file `pubspec.yaml` của dự án Flutter:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

Tải các dependency:

```bash
flutter pub get
```

### Bật extension trong `main.dart` {#enabling-the-extension-in-maindart}

Để khởi động máy chủ instrumentation phản hồi các lệnh từ WebdriverIO, hãy gọi `enableFlutterDriverExtension()` trước `runApp`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // Bật extension Flutter driver trước khi khởi động ứng dụng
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

:::tip Thực hành tốt: Tách riêng entry point cho kiểm thử
Để ngăn mã instrumentation kiểm thử lọt vào các bản build production, hãy tạo một file entry point riêng (chẳng hạn như `lib/main_e2e.dart`) để bật extension và gọi ứng dụng chính. Cách này giúp các bản build production luôn gọn gàng và an toàn:

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### Tài liệu tham khảo chính thức {#official-reference-documentation}

Để tìm hiểu thêm về cơ chế hiển thị component và `enableFlutterDriverExtension()`, hãy tham khảo [Flutter API Reference](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html) chính thức và [Hướng dẫn Integration Testing](https://docs.flutter.dev/testing/integration-tests) của Flutter.