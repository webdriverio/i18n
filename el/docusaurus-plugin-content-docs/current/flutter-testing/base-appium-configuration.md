---
id: base-appium-configuration
title: Βασική Διαμόρφωση Appium
description: "Εγκαταστήστε την υπηρεσία Appium και το πακέτο Flutter finder και διαμορφώστε τη βασική ρύθμιση του Appium για τον έλεγχο εφαρμογών Flutter με το WebdriverIO."
---

Το WebdriverIO χρησιμοποιεί το Appium για την εκτέλεση tests σε mobile emulators, simulators και πραγματικές συσκευές. Το `@wdio/appium-service` διαχειρίζεται αυτόματα τον κύκλο ζωής του Appium server κατά την εκτέλεση των tests.

Για τη γενική ρύθμιση του Appium και τις επιλογές capabilities, ανατρέξτε στην [Τεκμηρίωση του Appium Service](https://webdriver.io/docs/appium-service/).

## Εγκατάσταση Εξαρτήσεων {#installing-dependencies}

Για να ελέγξετε εφαρμογές Flutter, εγκαταστήστε την υπηρεσία Appium και το πακέτο Flutter finder:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Εγκατάσταση του Appium Flutter Driver {#installing-the-appium-flutter-driver}

Μπορείτε να εγκαταστήσετε τον Appium Flutter Driver (`appium-flutter-driver`) με έναν από τους δύο παρακάτω τρόπους:

#### Επιλογή 1: Ως Dev Dependency (Συνιστάται για CI/CD) {#option-1-as-a-dev-dependency-recommended-for-cicd}

Η προσθήκη του driver απευθείας στα `devDependencies` σας διασφαλίζει ότι όλα τα μέλη της ομάδας και τα CI/CD pipelines έχουν τον driver εγκατεστημένο αυτόματα, χωρίς να απαιτούνται επιπλέον βήματα ρύθμισης:

```bash
npm install --save-dev appium-flutter-driver
```

> Μπορείτε επίσης να εγκαταστήσετε όλα τα απαιτούμενα πακέτα μαζί με μία μόνο εντολή:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### Επιλογή 2: Μέσω του Appium CLI (Τοπική Ρύθμιση) {#option-2-via-appium-cli-local-setup}

Εναλλακτικά, μπορείτε να εγκαταστήσετε τον driver τοπικά στο περιβάλλον Appium σας χρησιμοποιώντας το Appium CLI:

```bash
npx appium driver install flutter
```

### Επισκόπηση Πακέτων {#package-overview}

Αυτά τα πακέτα παρέχουν:
- **`@wdio/appium-service` & `appium`**: Εκκινεί και διαχειρίζεται τον Appium server κατά την εκτέλεση των tests.
- **`appium-flutter-driver`**: Ο Appium driver που είναι υπεύθυνος για την επικοινωνία με το test extension του Flutter.
- **`appium-flutter-finder`**: Βοηθητική βιβλιοθήκη που παρέχει στρατηγικές εντοπισμού (locator strategies) ειδικές για το Flutter (`byValueKey`, `byText`, `byTooltip`).