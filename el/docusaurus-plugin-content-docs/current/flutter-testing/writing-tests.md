---
id: writing-tests
title: Συγγραφή Tests
description: "Γράψτε tests WebdriverIO για εφαρμογές Flutter, μεταβαίνοντας στο context Flutter και αλληλεπιδρώντας με widgets μέσω της επέκτασης flutter_driver."
---

Αυτή η ενότητα καλύπτει την πρακτική δομή για τη δημιουργία αυτοματοποιημένων σεναρίων δοκιμών και τον τρόπο άμεσης αλληλεπίδρασης με το εσωτερικό δέντρο στοιχείων του Flutter χρησιμοποιώντας το WebdriverIO.

### Γιατί είναι Απαραίτητη η Εναλλαγή Context; {#why-is-context-switching-necessary}

Κατά την έναρξη μιας συνεδρίας αυτοματοποίησης με το Appium, ο driver ξεκινά την εκτέλεση αντιστοιχίζοντας το native context του λειτουργικού συστήματος, γνωστό ως `NATIVE_APP`. Αυτό το context μπορεί να δει μόνο το native κέλυφος που περιβάλλει την εφαρμογή (όπως τη γραμμή κατάστασης του συστήματος ή τους native διαλόγους Android/iOS).

Δεδομένου ότι το Flutter αποδίδει τη διεπαφή χρήστη του μέσα σε ένα απομονωμένο Canvas, τα εσωτερικά στοιχεία είναι αόρατα μέσα στο context `NATIVE_APP`. Για να στείλουμε εντολές απευθείας στην επέκταση δοκιμών του Flutter (`flutter_driver`), πρέπει να αλλάξουμε ρητά την εστίαση της αυτοματοποίησης στο context `FLUTTER`. Χωρίς αυτή την εναλλαγή, οποιαδήποτε προσπάθεια εντοπισμού ενός Widget θα οδηγήσει σε σφάλμα μη εύρεσης στοιχείου.

:::tip Βέλτιστη Πρακτική: Πάντα Εναλλαγή Context στο `beforeEach`
Συνιστάται ως βέλτιστη πρακτική να συμπεριλαμβάνετε το `await driver.switchContext('FLUTTER')` σε ένα hook `beforeEach` σε κάθε αρχείο test. Αυτό διασφαλίζει ότι κάθε test ξεκινά την εκτέλεση στο context `FLUTTER`, αποφεύγοντας την αστάθεια (flakiness) ή τη διαρροή κατάστασης, εάν ένα προηγούμενο test άλλαξε σε `NATIVE_APP` (π.χ. για τον χειρισμό διαλόγων αδειών του λειτουργικού συστήματος) ή εάν μια συνεδρία επαναφέρει το ενεργό context.
:::

### Γιατί είναι Απαραίτητο το `appium-flutter-finder`; {#why-is-appium-flutter-finder-necessary}

Οι παραδοσιακοί selectors του WebdriverIO, όπως `$('~selector')` ή `$('#id')`, είναι σχεδιασμένοι για τον εντοπισμό στοιχείων με στρατηγικές που προορίζονται για Web ή native διεπαφές κινητών (όπως resource IDs ή XPath).

Το Flutter διαχειρίζεται τα δικά του εσωτερικά στοιχεία και χρησιμοποιεί ιδιόκτητες μεθόδους αναζήτησης (όπως `byValueKey`, `byText`, `byType`). Η βιβλιοθήκη `appium-flutter-finder` απαιτείται επειδή λειτουργεί ως μεταφραστής: εκθέτει αυτές τις στρατηγικές εντοπισμού που είναι ειδικές για το Flutter σε μια σειριοποιημένη μορφή (Base64/JSON) την οποία ο `appium-flutter-driver` μπορεί να ερμηνεύσει και να εκτελέσει μέσα στην Εικονική Μηχανή (VM) της Dart.

### Πρακτικά Παραδείγματα Tests {#practical-test-examples}

Τεκμηριώνουμε συνηθισμένα σενάρια χρησιμοποιώντας το `appium-flutter-finder` για τον εντοπισμό widgets, σε συνδυασμό με άμεσες εντολές επέκτασης που εκτελούνται μέσω του `driver.execute('flutter:<command>')`.

:::info Εντολές Επέκτασης & Finders του Flutter Driver
Ο `appium-flutter-driver` παρέχει εξειδικευμένες εντολές για την αλληλεπίδραση με εφαρμογές Flutter, όπως:
- `flutter:waitFor`: Αναμένει μέχρι ένα widget να γίνει ορατό.
- `flutter:waitForAbsent`: Αναμένει μέχρι ένα widget να εξαφανιστεί.
- `flutter:scroll` / `flutter:scrollIntoView` / `flutter:scrollUntilVisible`: Χειρίζεται την κύλιση μέσα σε προβολές με δυνατότητα κύλισης.
- `flutter:setTextEntryEmulation`: Ρυθμίζει τη συμπεριφορά εισαγωγής κειμένου.

Για την πλήρη λίστα των διαθέσιμων εντολών, παραμέτρων και τύπων επιστροφής, ανατρέξτε στην [Τεκμηρίωση Εντολών του Appium Flutter Driver](https://github.com/appium/appium-flutter-driver#commands), στον [πηγαίο κώδικα του Node.js Finder](https://github.com/appium/appium-flutter-driver/tree/main/finder/nodejs) και στο [appium-flutter-finder στο npm](https://www.npmjs.com/package/appium-flutter-finder).
:::

### Παράδειγμα A — Απλή αλληλεπίδραση (Ροή Μετρητή) {#example-a--simple-interaction-counter-flow}

```typescript
// counter.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Counter Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The counter should be successfully incremented by clicking the button.', async () => {
        const incrementButton = find.byTooltip('Increment');
        const counterText = find.byValueKey('counter_text');

        const initialValue = await driver.getElementText(counterText);
        expect(initialValue).toBe('0');

        await driver.elementClick(incrementButton);

        const finalValue = await driver.getElementText(counterText);
        expect(finalValue).toBe('1');
    });
});
```

### Παράδειγμα B — Σταθερή Πλοήγηση (Αποφυγή Timeouts) {#example-b--stable-navigation-avoiding-timeouts}

```typescript
// redirects.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Redirects Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should be able to navigate between the Redirect Example views and back to the first view.', async () => {
        const buttonGoToRedirectExampleTwoView = find.byValueKey('redirect_example_two_button');
        await driver.elementClick(buttonGoToRedirectExampleTwoView);

        const redirectExampleTwoBody = find.byValueKey('redirect_example_two_body');
        await driver.execute('flutter:waitFor', redirectExampleTwoBody);
        const textRedirectExampleTwoBody = await driver.getElementText(redirectExampleTwoBody);
        expect(textRedirectExampleTwoBody).toBe('This is the Redirect Example Two View');

        const buttonGoBackToRedirectExampleView = find.byValueKey('redirect_example_two_back_button');
        await driver.elementClick(buttonGoBackToRedirectExampleView);

        const redirectExampleBody = find.byValueKey('redirect_example_body');
        await driver.execute('flutter:waitFor', redirectExampleBody);
        const textRedirectExampleBody = await driver.getElementText(redirectExampleBody);
        expect(textRedirectExampleBody).toBe('This is the Redirect Example View');
    });
});
```

### Παράδειγμα C — Εναλλαγή Contexts (Native Διάλογοι & Άδειες Λειτουργικού Συστήματος) {#example-c--switching-contexts-native-os-dialogs--permissions}

```typescript
// native_dialog_context.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter & Native Context Switching Flow', () => {
    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should trigger a native dialog, interact with OS controls, and return to Flutter context.', async () => {
        // 1. Στο context FLUTTER: κάντε κλικ στο widget που ενεργοποιεί έναν διάλογο αδειών ή ειδοποίησης σε επίπεδο λειτουργικού συστήματος
        const buttonRequestPermission = find.byValueKey('request_permission_button');
        await driver.elementClick(buttonRequestPermission);

        // 2. Εναλλαγή στο context NATIVE_APP για αλληλεπίδραση με τον διάλογο του λειτουργικού συστήματος
        await driver.switchContext('NATIVE_APP');

        // Εντοπισμός και κλικ στο native κουμπί χρησιμοποιώντας τους τυπικούς selectors του WebdriverIO
        const nativeAllowButton = await $('//*[@text="Allow" or @text="While using the app" or @label="Allow"]');
        await nativeAllowButton.waitForDisplayed();
        await nativeAllowButton.click();

        // 3. Επιστροφή στο context FLUTTER για συνέχιση της επαλήθευσης των Flutter widgets
        await driver.switchContext('FLUTTER');

        const permissionStatusText = find.byValueKey('permission_status_text');
        await driver.execute('flutter:waitFor', permissionStatusText);
        const status = await driver.getElementText(permissionStatusText);
        expect(status).toBe('Permission Granted');
    });
});
```

## Ροή Build και Εκτέλεσης {#build-and-execution-flow}

Για να διασφαλίσετε ότι οι πρόσφατες αλλαγές στον κώδικα Dart και στα Keys είναι ορατές στα tests, ακολουθείτε πάντα αυτά τα βήματα:

```bash
flutter build apk -t lib/main_e2e.dart --debug
npx wdio run wdio.conf.ts
```

Μπορείτε να δείτε τα παραδείγματα κώδικα στο αποθετήριο: https://github.com/webdriverio/appium-boilerplate