---
id: electron
title: Electron
description: "Δοκιμάστε εφαρμογές Electron με την υπηρεσία Electron του WebdriverIO, η οποία ρυθμίζει τον Chromedriver, εντοπίζει το εκτελέσιμο αρχείο της εφαρμογής σας και σας επιτρέπει να κάνετε mock τα Electron APIs."
---

Το Electron είναι ένα framework για τη δημιουργία εφαρμογών επιφάνειας εργασίας με χρήση JavaScript, HTML και CSS. Ενσωματώνοντας το Chromium και το Node.js στο εκτελέσιμο αρχείο του, το Electron σας επιτρέπει να διατηρείτε μία ενιαία βάση κώδικα JavaScript και να δημιουργείτε cross-platform εφαρμογές που λειτουργούν σε Windows, macOS και Linux — χωρίς να απαιτείται εμπειρία στην ανάπτυξη native εφαρμογών.

Το WebdriverIO παρέχει μια ενσωματωμένη υπηρεσία που απλοποιεί την αλληλεπίδραση με την εφαρμογή Electron σας και κάνει τη δοκιμή της πολύ απλή. Τα πλεονεκτήματα της χρήσης του WebdriverIO για τη δοκιμή εφαρμογών Electron είναι:

- 🚗 αυτόματη ρύθμιση του απαιτούμενου Chromedriver
- 📦 αυτόματος εντοπισμός της διαδρομής της εφαρμογής Electron σας - υποστηρίζει [Electron Forge](https://www.electronforge.io/) και [Electron Builder](https://www.electron.build/)
- 🧩 πρόσβαση στα Electron APIs μέσα από τα τεστ σας
- 🕵️ mocking των Electron APIs μέσω ενός API παρόμοιου με αυτό του Vitest

Χρειάζεστε μόνο μερικά απλά βήματα για να ξεκινήσετε. Παρακολουθήστε αυτό το απλό βίντεο-οδηγό βήμα προς βήμα από το κανάλι [WebdriverIO YouTube](https://www.youtube.com/@webdriverio):

<LiteYouTubeEmbed
    id="iQNxTdWedk0"
    title="Getting Started with ElectronJS Testing in WebdriverIO"
/>

Ή ακολουθήστε τον οδηγό στην επόμενη ενότητα.

## Ξεκινώντας {#getting-started}

Για να δημιουργήσετε ένα νέο έργο WebdriverIO, εκτελέστε:

```sh
npm create wdio@latest ./
```

Ένας οδηγός εγκατάστασης θα σας καθοδηγήσει σε όλη τη διαδικασία. Όταν ερωτηθείτε τι είδους δοκιμές θέλετε να κάνετε, επιλέξτε _"Desktop Testing - of Electron, Tauri, or macOS Applications"_ και στη συνέχεια επιλέξτε _Electron_ όταν σας ζητηθεί το framework. Έπειτα δώστε τη διαδρομή προς τη μεταγλωττισμένη εφαρμογή Electron σας, π.χ. `./dist`, και στη συνέχεια απλώς διατηρήστε τις προεπιλογές ή τροποποιήστε τις σύμφωνα με τις προτιμήσεις σας.

Ο οδηγός διαμόρφωσης θα εγκαταστήσει όλα τα απαιτούμενα πακέτα και θα δημιουργήσει ένα `wdio.conf.js` ή `wdio.conf.ts` με την απαραίτητη διαμόρφωση για τη δοκιμή της εφαρμογής σας. Αν συμφωνήσετε στην αυτόματη δημιουργία ορισμένων αρχείων δοκιμών, μπορείτε να εκτελέσετε το πρώτο σας τεστ μέσω `npm run wdio`.

## Χειροκίνητη Ρύθμιση {#manual-setup}

Αν χρησιμοποιείτε ήδη το WebdriverIO στο έργο σας, μπορείτε να παραλείψετε τον οδηγό εγκατάστασης και απλώς να προσθέσετε τις ακόλουθες εξαρτήσεις:

```sh
npm install --save-dev @wdio/electron-service
```

Στη συνέχεια μπορείτε να χρησιμοποιήσετε την ακόλουθη διαμόρφωση:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['electron', {
        appEntryPoint: './path/to/bundled/electron/main.bundle.js',
        appArgs: [/** ... */],
    }]]
}
```

Αυτό ήταν 🎉

Μάθετε περισσότερα σχετικά με το [πώς να διαμορφώσετε την υπηρεσία Electron](/docs/desktop-testing/electron/configuration), [πώς να κάνετε mock τα Electron APIs](/docs/desktop-testing/electron/api-reference) και [πώς να αποκτήσετε πρόσβαση στα Electron APIs](/docs/desktop-testing/electron/api).