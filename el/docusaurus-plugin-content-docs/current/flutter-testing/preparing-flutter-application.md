---
id: preparing-flutter-application
title: Προετοιμασία της Εφαρμογής Flutter
description: "Ενεργοποιήστε την επέκταση flutter_driver σε μια εφαρμογή Flutter και δημιουργήστε ένα test build, ώστε το WebdriverIO και το Appium να μπορούν να αλληλεπιδρούν με τα widgets της."
---

Για να μπορούν το WebdriverIO και το Appium να επιθεωρούν και να αλληλεπιδρούν με τα εσωτερικά στοιχεία μέσα στο canvas του Flutter, η εφαρμογή πρέπει να εκθέτει ένα κανάλι επικοινωνίας. Αυτό επιτυγχάνεται με την ενεργοποίηση της επέκτασης δοκιμών του Flutter στον πηγαίο κώδικα της εφαρμογής.

:::info Κοινοποίηση στις Ομάδες Ανάπτυξης
Οι μηχανικοί αυτοματοποίησης (QAs) συχνά δεν έχουν άμεση πρόσβαση στο codebase της εφαρμογής Flutter. Αν δεν συντηρείτε εσείς οι ίδιοι τον κώδικα της εφαρμογής, κοινοποιήστε αυτή τη σελίδα στην ομάδα ανάπτυξης, ώστε να προσθέσει την επέκταση `flutter_driver` και να παρέχει ένα test build (`.apk`, `.app` ή `.ipa`).
:::

:::note Legacy Επέκταση
Η προτεινόμενη προσέγγιση δοκιμών του Flutter για νεότερες εφαρμογές είναι το πακέτο `integration_test`. Ωστόσο, ο Appium Flutter Driver ενσωματώνεται με τη legacy επέκταση `flutter_driver`, γι' αυτό ο παρών οδηγός χρησιμοποιεί το `enableFlutterDriverExtension()`.
:::

### Ρύθμιση του `pubspec.yaml` {#configuring-pubspecyaml}

Προσθέστε το `flutter_driver` κάτω από τα `dev_dependencies` στο αρχείο `pubspec.yaml` του project Flutter σας:

```yaml
dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_driver:
    sdk: flutter
```

Λάβετε τις εξαρτήσεις:

```bash
flutter pub get
```

### Ενεργοποίηση της Επέκτασης στο `main.dart` {#enabling-the-extension-in-maindart}

Για να ξεκινήσει ο instrumentation server που ανταποκρίνεται στις εντολές του WebdriverIO, καλέστε το `enableFlutterDriverExtension()` πριν από το `runApp`:

```dart
import 'package:flutter/material.dart';
import 'package:flutter_driver/driver_extension.dart';

void main() {
  // Ενεργοποίηση της επέκτασης Flutter driver πριν την εκκίνηση της εφαρμογής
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

:::tip Βέλτιστη Πρακτική: Ξεχωριστό Σημείο Εισόδου για Δοκιμές
Για να αποτρέψετε την είσοδο κώδικα test instrumentation σε production builds, δημιουργήστε ένα ξεχωριστό αρχείο σημείου εισόδου (όπως το `lib/main_e2e.dart`) που ενεργοποιεί την επέκταση και καλεί την κύρια εφαρμογή. Έτσι τα production builds παραμένουν καθαρά και ασφαλή:

```dart
import 'package:flutter_driver/driver_extension.dart';
import 'main.dart' as app;

void main() {
  enableFlutterDriverExtension();
  app.main();
}
```
:::

### Επίσημη Τεκμηρίωση Αναφοράς {#official-reference-documentation}

Για να μάθετε περισσότερα σχετικά με τους μηχανισμούς έκθεσης των components και το `enableFlutterDriverExtension()`, ανατρέξτε στο επίσημο [Flutter API Reference](https://api.flutter.dev/flutter/flutter_driver_extension/enableFlutterDriverExtension.html) και στον [Οδηγό Integration Testing](https://docs.flutter.dev/testing/integration-tests) του Flutter.