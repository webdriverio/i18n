---
id: preparing-flutter-application
title: Підготовка Flutter-застосунку
description: "Увімкніть розширення flutter_driver у Flutter-застосунку та створіть тестову збірку, щоб WebdriverIO та Appium могли взаємодіяти з його віджетами."
---

Щоб WebdriverIO та Appium могли інспектувати внутрішні елементи всередині полотна Flutter і взаємодіяти з ними, застосунок повинен надавати канал зв'язку. Це досягається шляхом увімкнення тестового розширення Flutter у вихідному коді застосунку.

:::info Передача командам розробників
Інженери з автоматизації (QA) часто не мають прямого доступу до кодової бази Flutter-застосунку. Якщо ви самі не підтримуєте код застосунку, поділіться цією сторінкою з вашою командою розробників, щоб вони могли додати розширення `flutter_driver` і надати тестову збірку (`.apk`, `.app` або `.ipa`).
:::

:::note Застаріле розширення
Рекомендованим підходом Flutter до тестування новіших застосунків є пакет `integration_test`. Однак Appium Flutter Driver інтегрується із застарілим розширенням `flutter_driver`, тому в цьому посібнику використовується `enableFlutterDriverExtension()`.
:::

### Налаштування `pubspec.yaml` {#configuring-pubspecyaml}

Додайте `flutter_driver` до розділу `dev_dependencies` у файлі `pubspec.yaml` вашого Flutter-проєкту:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

Завантажте залежності:

```bash
flutter pub get
```

### Увімкнення розширення в `main.dart` {#enabling-the-extension-in-maindart}

Щоб запустити сервер інструментування, який відповідає на команди від WebdriverIO, викличте `enableFlutterDriverExtension()` перед `runApp`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // Увімкніть розширення Flutter driver перед запуском застосунку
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

:::tip Найкраща практика: окрема тестова точка входу
Щоб код тестового інструментування не потрапляв у продакшн-збірки, створіть окремий файл точки входу (наприклад, `lib/main_e2e.dart`), який вмикає розширення та викликає основний застосунок. Це дозволяє зберегти продакшн-збірки чистими та безпечними:

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### Офіційна довідкова документація {#official-reference-documentation}

Щоб дізнатися більше про механізми надання доступу до компонентів та `enableFlutterDriverExtension()`, зверніться до офіційного [довідника Flutter API](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html) та [посібника з інтеграційного тестування](https://docs.flutter.dev/testing/integration-tests) Flutter.