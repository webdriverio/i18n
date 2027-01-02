---
id: preparing-flutter-application
title: Подготовка Flutter-приложения
description: "Включите расширение flutter_driver во Flutter-приложении и создайте тестовую сборку, чтобы WebdriverIO и Appium могли взаимодействовать с его виджетами."
---

Чтобы WebdriverIO и Appium могли инспектировать внутренние элементы внутри Flutter canvas и взаимодействовать с ними, приложение должно предоставлять канал связи. Для этого в исходном коде приложения необходимо включить тестовое расширение Flutter.

:::info Передача информации командам разработки
Инженеры по автоматизации (QA) часто не имеют прямого доступа к кодовой базе Flutter-приложения. Если вы сами не поддерживаете код приложения, поделитесь этой страницей с вашей командой разработки, чтобы они добавили расширение `flutter_driver` и предоставили тестовую сборку (`.apk`, `.app` или `.ipa`).
:::

:::note Устаревшее расширение
Для новых приложений Flutter рекомендует использовать для тестирования пакет `integration_test`. Однако Appium Flutter Driver интегрируется с устаревшим расширением `flutter_driver`, поэтому в этом руководстве используется `enableFlutterDriverExtension()`.
:::

### Настройка `pubspec.yaml` {#configuring-pubspecyaml}

Добавьте `flutter_driver` в раздел `dev_dependencies` файла `pubspec.yaml` вашего Flutter-проекта:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

Загрузите зависимости:

```bash
flutter pub get
```

### Включение расширения в `main.dart` {#enabling-the-extension-in-maindart}

Чтобы запустить сервер инструментирования, отвечающий на команды WebdriverIO, вызовите `enableFlutterDriverExtension()` перед `runApp`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // Включаем расширение Flutter driver перед запуском приложения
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

:::tip Лучшая практика: отдельная точка входа для тестов
Чтобы код тестового инструментирования не попадал в продакшен-сборки, создайте отдельный файл точки входа (например, `lib/main_e2e.dart`), который включает расширение и вызывает основное приложение. Это сохраняет продакшен-сборки чистыми и безопасными:

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### Официальная справочная документация {#official-reference-documentation}

Чтобы узнать больше о механизмах предоставления доступа к компонентам и о `enableFlutterDriverExtension()`, обратитесь к официальному [справочнику Flutter API](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html) и [руководству по интеграционному тестированию](https://docs.flutter.dev/testing/integration-tests) Flutter.