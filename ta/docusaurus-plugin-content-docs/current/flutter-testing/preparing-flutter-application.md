---
id: preparing-flutter-application
title: Flutter ஆப்பைத் தயார் செய்தல்
description: "WebdriverIO மற்றும் Appium அதன் widgets உடன் தொடர்பு கொள்ள, Flutter ஆப்பில் flutter_driver extension-ஐ இயக்கி, ஒரு test build-ஐ உருவாக்கவும்."
---

Flutter canvas-க்குள் உள்ள உள் elements-ஐ WebdriverIO மற்றும் Appium ஆய்வு செய்யவும் அவற்றுடன் தொடர்பு கொள்ளவும், அப்ளிகேஷன் ஒரு தகவல் தொடர்பு சேனலை வெளிப்படுத்த வேண்டும். அப்ளிகேஷனின் source code-இல் Flutter-இன் test extension-ஐ இயக்குவதன் மூலம் இது அடையப்படுகிறது.

:::info டெவலப்மென்ட் குழுக்களுடன் பகிர்தல்
ஆட்டோமேஷன் பொறியாளர்களுக்கு (QAs) பெரும்பாலும் Flutter ஆப் codebase-க்கு நேரடி அணுகல் இருப்பதில்லை. ஆப் code-ஐ நீங்களே பராமரிக்கவில்லை என்றால், இந்தப் பக்கத்தை உங்கள் டெவலப்மென்ட் குழுவுடன் பகிருங்கள், அதனால் அவர்கள் `flutter_driver` extension-ஐச் சேர்த்து ஒரு test build-ஐ (`.apk`, `.app`, அல்லது `.ipa`) வழங்க முடியும்.
:::

:::note பழைய Extension
புதிய ஆப்களுக்கு Flutter பரிந்துரைக்கும் testing வழி `integration_test` package ஆகும். இருப்பினும், Appium Flutter Driver பழைய `flutter_driver` extension உடன் ஒருங்கிணைக்கிறது, அதனால்தான் இந்த வழிகாட்டி `enableFlutterDriverExtension()`-ஐப் பயன்படுத்துகிறது.
:::

### `pubspec.yaml`-ஐ கட்டமைத்தல் {#configuring-pubspecyaml}

உங்கள் Flutter project-இன் `pubspec.yaml` கோப்பில் `dev_dependencies`-இன் கீழ் `flutter_driver`-ஐச் சேர்க்கவும்:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

Dependencies-ஐப் பெறவும்:

```bash
flutter pub get
```

### `main.dart`-இல் Extension-ஐ இயக்குதல் {#enabling-the-extension-in-maindart}

WebdriverIO-விலிருந்து வரும் கட்டளைகளுக்குப் பதிலளிக்கும் instrumentation server-ஐத் தொடங்க, `runApp`-க்கு முன் `enableFlutterDriverExtension()`-ஐ அழைக்கவும்:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // ஆப்பைத் தொடங்குவதற்கு முன் Flutter driver extension-ஐ இயக்கவும்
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

:::tip சிறந்த நடைமுறை: தனி Test Entry Point
Test instrumentation code production builds-க்குள் நுழைவதைத் தடுக்க, extension-ஐ இயக்கி முதன்மை ஆப்பை அழைக்கும் ஒரு தனி entry point கோப்பை (எடுத்துக்காட்டாக `lib/main_e2e.dart`) உருவாக்கவும். இது production builds-ஐ சுத்தமாகவும் பாதுகாப்பாகவும் வைத்திருக்கும்:

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### அதிகாரப்பூர்வ குறிப்பு ஆவணங்கள் {#official-reference-documentation}

Component வெளிப்படுத்தல் இயக்கமுறைகள் மற்றும் `enableFlutterDriverExtension()` பற்றி மேலும் அறிய, அதிகாரப்பூர்வ [Flutter API Reference](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html) மற்றும் Flutter-இன் [Integration Testing Guide](https://docs.flutter.dev/testing/integration-tests)-ஐப் பார்க்கவும்.