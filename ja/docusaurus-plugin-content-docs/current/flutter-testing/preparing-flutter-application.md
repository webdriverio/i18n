---
id: preparing-flutter-application
title: Flutterアプリの準備
description: "Flutterアプリでflutter_driver拡張機能を有効にし、WebdriverIOとAppiumがウィジェットを操作できるようにテストビルドを作成します。"
---

WebdriverIOとAppiumがFlutterキャンバス内部の要素を検査・操作するためには、アプリケーションが通信チャネルを公開している必要があります。これは、アプリケーションのソースコードでFlutterのテスト拡張機能を有効にすることで実現します。

:::info 開発チームとの共有
自動化エンジニア（QA）は、Flutterアプリのコードベースに直接アクセスできないことがよくあります。アプリのコードを自分で管理していない場合は、このページを開発チームと共有し、`flutter_driver`拡張機能を追加してテストビルド（`.apk`、`.app`、または`.ipa`）を提供してもらってください。
:::

:::note レガシー拡張機能
新しいアプリに対してFlutterが推奨するテスト手法は`integration_test`パッケージです。しかし、Appium Flutter Driverはレガシーの`flutter_driver`拡張機能と連携するため、このガイドでは`enableFlutterDriverExtension()`を使用しています。
:::

### `pubspec.yaml`の設定 {#configuring-pubspecyaml}

Flutterプロジェクトの`pubspec.yaml`ファイルの`dev_dependencies`に`flutter_driver`を追加します：

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

依存関係を取得します：

```bash
flutter pub get
```

### `main.dart`での拡張機能の有効化 {#enabling-the-extension-in-maindart}

WebdriverIOからのコマンドに応答するインストルメンテーションサーバーを起動するには、`runApp`の前に`enableFlutterDriverExtension()`を呼び出します：

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // アプリを起動する前にFlutter driver拡張機能を有効にする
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

:::tip ベストプラクティス：テスト用エントリーポイントの分離
テスト用のインストルメンテーションコードが本番ビルドに含まれないように、拡張機能を有効にしてメインアプリを呼び出す別のエントリーポイントファイル（`lib/main_e2e.dart`など）を作成してください。これにより、本番ビルドをクリーンかつ安全に保つことができます：

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### 公式リファレンスドキュメント {#official-reference-documentation}

コンポーネント公開の仕組みや`enableFlutterDriverExtension()`の詳細については、公式の[Flutter API Reference](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html)およびFlutterの[Integration Testing Guide](https://docs.flutter.dev/testing/integration-tests)を参照してください。