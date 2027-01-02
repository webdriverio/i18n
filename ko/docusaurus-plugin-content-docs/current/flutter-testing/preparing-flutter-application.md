---
id: preparing-flutter-application
title: Flutter 앱 준비하기
description: "Flutter 앱에서 flutter_driver 확장을 활성화하고 테스트 빌드를 생성하여 WebdriverIO와 Appium이 위젯과 상호작용할 수 있도록 합니다."
---

WebdriverIO와 Appium이 Flutter 캔버스 내부의 요소를 검사하고 상호작용하려면 애플리케이션이 통신 채널을 노출해야 합니다. 이는 애플리케이션 소스 코드에서 Flutter의 테스트 확장을 활성화하여 구현합니다.

:::info 개발팀과 공유하기
자동화 엔지니어(QA)는 Flutter 앱 코드베이스에 직접 접근할 수 없는 경우가 많습니다. 앱 코드를 직접 관리하지 않는다면 이 페이지를 개발팀과 공유하여 `flutter_driver` 확장을 추가하고 테스트 빌드(`.apk`, `.app` 또는 `.ipa`)를 제공해 달라고 요청하세요.
:::

:::note 레거시 확장
최신 앱에 대해 Flutter가 권장하는 테스트 방식은 `integration_test` 패키지입니다. 하지만 Appium Flutter Driver는 레거시 `flutter_driver` 확장과 연동되므로, 이 가이드에서는 `enableFlutterDriverExtension()`을 사용합니다.
:::

### `pubspec.yaml` 구성하기 {#configuring-pubspecyaml}

Flutter 프로젝트의 `pubspec.yaml` 파일에서 `dev_dependencies` 아래에 `flutter_driver`를 추가합니다:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

의존성을 가져옵니다:

```bash
flutter pub get
```

### `main.dart`에서 확장 활성화하기 {#enabling-the-extension-in-maindart}

WebdriverIO의 명령에 응답하는 계측(instrumentation) 서버를 시작하려면 `runApp` 전에 `enableFlutterDriverExtension()`을 호출합니다:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // 앱을 시작하기 전에 Flutter 드라이버 확장을 활성화합니다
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

:::tip 모범 사례: 별도의 테스트 진입점
테스트 계측 코드가 프로덕션 빌드에 포함되지 않도록 하려면, 확장을 활성화하고 메인 앱을 호출하는 별도의 진입점 파일(예: `lib/main_e2e.dart`)을 만드세요. 이렇게 하면 프로덕션 빌드를 깔끔하고 안전하게 유지할 수 있습니다:

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### 공식 참고 문서 {#official-reference-documentation}

컴포넌트 노출 메커니즘과 `enableFlutterDriverExtension()`에 대해 더 알아보려면 공식 [Flutter API Reference](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html)와 Flutter의 [Integration Testing Guide](https://docs.flutter.dev/testing/integration-tests)를 참조하세요.