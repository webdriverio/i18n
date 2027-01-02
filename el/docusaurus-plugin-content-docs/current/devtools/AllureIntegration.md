---
id: allure
title: Ενσωμάτωση με το Allure
description: "Επισυνάψτε αυτόματα στην αναφορά Allure τα τεχνουργήματα της λειτουργίας trace του DevTools, όπως αρχεία trace zip, στιγμιότυπα οθόνης και βίντεο."
---

Τα τεχνουργήματα της λειτουργίας trace — το trace zip καθώς και το στιγμιότυπο οθόνης και το βίντεο κάθε test — επισυνάπτονται αυτόματα σε μια αναφορά Allure, ώστε να μπορείτε να τα ανοίξετε απευθείας από την αναφορά. Δείτε το [Trace Mode](/docs/devtools/wdio/trace-mode) για το πώς να ενεργοποιήσετε τη λειτουργία trace και να παράγετε αυτά τα τεχνουργήματα.

Όταν υπάρχει ένας Allure reporter, τα τεχνουργήματα της λειτουργίας trace επισυνάπτονται αυτόματα στην αναφορά Allure — χωρίς επιπλέον ρυθμίσεις:

- **`traceGranularity: 'test'`** — το `trace.zip` κάθε test (`application/zip`, ένα αρχείο προς λήψη που ανοίγει στο `show-trace`), το `screenshot` (`image/png`, ενσωματωμένο) και το `video` (`video/webm`, ενσωματωμένο) επισυνάπτονται στην κάρτα του αντίστοιχου test. Αυτή είναι η διακριτότητα που πρέπει να χρησιμοποιήσετε για μια αναφορά Allure ανά test. Η κωδικοποίηση του `video` ανά test απαιτεί το `ffmpeg` στο `PATH`.
- **`traceGranularity: 'session'` / `'spec'`** — ένα trace που καλύπτει ολόκληρο το session/spec γράφεται στον δίσκο και καταγράφεται στο [artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest), αλλά **δεν** επισυνάπτεται σε μεμονωμένες κάρτες test: ένα trace session/spec ολοκληρώνεται μόνο αφού έχουν εκτελεστεί όλα τα tests του, οπότε οι κάρτες Allure τους έχουν ήδη κλείσει και δεν υπάρχει ανοιχτό test στο οποίο να επισυναφθεί. Για να το εμφανίσετε παρ' όλα αυτά, επεξεργαστείτε το manifest στο δικό σας hook `onComplete`.

Υποστήριξη ανά adapter:

| Adapter | Μηχανισμός επισύναψης |
|---|---|
| **WebdriverIO** | Πλήρης υποστήριξη μέσω του `addAttachment` του `@wdio/allure-reporter`. |
| **Selenium** | Μέσω του `attachment()` του `allure-js-commons` — ανεξάρτητο από το runtime, επισυνάπτει κάτω από οποιονδήποτε Allure runner adapter, υπό την προϋπόθεση ενεργού runtime του `allure-js-commons`. |
| **Nightwatch** | **Μόνο παραγωγή** — τα αρχεία και το manifest γράφονται αλλά δεν επισυνάπτονται ενσωματωμένα (δεν υπάρχει live API επισύναψης του Allure). |

**Ενσωματωμένος trace viewer.** Επειδή το αρχείο χρησιμοποιεί μια φορητή, τυπική μορφή αποθήκευσης trace-viewer, ο **ενσωματωμένος trace viewer** μιας αναφοράς Allure (Allure ≥ 2.35) μπορεί να ανοίξει το επισυναπτόμενο `trace.zip` απευθείας μέσα στην αναφορά.

**Θόρυβος στην αναφορά.** Στη λειτουργία trace, η καταγραφή λαμβάνει ένα `takeScreenshot` ανά ενέργεια για τη δημιουργία του χρονολογίου· το Allure καταγράφει κάθε εντολή WebDriver ως βήμα και ένα στιγμιότυπο οθόνης για κάθε `takeScreenshot`. Περιορίστε αυτόν τον κατακλυσμό με τις επιλογές του ίδιου του reporter — οι επισυνάψεις trace / στιγμιότυπων οθόνης / βίντεο δεν επηρεάζονται:

```ts
reporters: [
  ['allure', {
    outputDir: 'allure-results',
    disableWebdriverStepsReporting: true,
    disableWebdriverScreenshotsReporting: true
  }]
]
```