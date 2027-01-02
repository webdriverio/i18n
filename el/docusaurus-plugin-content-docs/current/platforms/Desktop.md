---
id: desktop
title: Εφαρμογές Επιφάνειας Εργασίας
description: Επιλέξτε τη σωστή διαμόρφωση του WebdriverIO για εγγενείς εφαρμογές macOS και για εφαρμογές Electron, Tauri και Dioxus σε macOS, Windows και Linux, και εκτελέστε ένα πρώτο τεστ.
---

Ο τρόπος με τον οποίο το WebdriverIO αυτοματοποιεί μια εφαρμογή επιφάνειας εργασίας εξαρτάται από τον τρόπο με τον οποίο έχει κατασκευαστεί η εφαρμογή. Οι εγγενείς εφαρμογές macOS αυτοματοποιούνται μέσω του [Appium](/docs/appium) με τον driver Mac2 (`'appium:automationName': 'Mac2'`), ο οποίος απαιτεί το Xcode. Οι εφαρμογές που έχουν κατασκευαστεί με ένα framework βασισμένο σε web τεχνολογίες ελέγχονται μέσω της ενσωματωμένης μηχανής περιηγητή τους από μια αποκλειστική υπηρεσία (service) του WebdriverIO. Η [υπηρεσία Electron](/docs/desktop-testing/electron) χρησιμοποιεί το Chromium μέσω ενός αυτόματα εγκατεστημένου Chromedriver και μπορεί επίσης να καλεί APIs του main process του Electron. Η [υπηρεσία Tauri](/docs/desktop-testing/tauri) και η [υπηρεσία Dioxus](/docs/desktop-testing/dioxus) ελέγχουν το webview του λειτουργικού συστήματος: WebView2 στα Windows, WKWebView στο macOS και WebKitGTK στο Linux. Αυτές οι τρεις υπηρεσίες εκτελούν την ίδια σουίτα τεστ σε Windows, macOS και Linux. Για τις εγγενείς εφαρμογές Windows δεν υπάρχει προς το παρόν προτεινόμενος driver: ο Windows Driver του Appium βασίζεται στο WinAppDriver της Microsoft, το οποίο δεν συντηρείται πλέον. Δεν υπάρχει τεκμηριωμένη υποστήριξη για την αυτοματοποίηση οποιωνδήποτε εγγενών εφαρμογών Linux.

| Τύπος εφαρμογής | macOS | Windows | Linux | Τρόπος |
|----------|-------|---------|-------|-----|
| Εγγενής εφαρμογή | Ναι | Δεν προτείνεται | Δεν τεκμηριώνεται | Appium Mac2 driver |
| Electron | Ναι | Ναι | Ναι | `@wdio/electron-service` (Chromedriver) |
| Tauri | Ναι | Ναι | Ναι | `@wdio/tauri-service` (ενσωματωμένο plugin, `tauri-driver` ή CrabNebula) |
| Dioxus | Ναι | Ναι | Ναι | `@wdio/dioxus-service` (ενσωματωμένος driver· εξωτερικός driver μόνο στα Windows) |

## Γρήγορη εκκίνηση {#quick-start}

Η εντολή `npm create wdio@latest ./` δημιουργεί τη βασική δομή για όλα αυτά. Επιλέξτε "Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications" και στη συνέχεια το framework σας. Κάθε διαμόρφωση παρακάτω χρειάζεται επίσης τα `@wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx` και ένα `tsconfig.json` με `"types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]`.

### Electron (macOS, Windows, Linux) {#electron-macos-windows-linux}

```sh
npm install --save-dev @wdio/electron-service
```

```ts title="wdio.conf.ts"
/// <reference types="@wdio/electron-service" />
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'electron',
        'wdio:electronServiceOptions': {
            // απαιτείται μόνο αν αποτύχει η αυτόματη ανίχνευση της εξόδου του Electron Forge / electron-builder
            // appBinaryPath: './dist-electron/linux-unpacked/myApp',
            appArgs: []
        }
    }],
    services: ['electron'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { browser } from '@wdio/globals'

describe('Electron Testing', () => {
    it('should print application title', async () => {
        console.log('Hello', await browser.getTitle(), 'application!')
    })
})
```

Χρησιμοποιήστε το `browser.electron.execute((electron, ...args) => { ... })` για να εκτελέσετε κώδικα στο main process και το `browser.electron.mock()` για να κάνετε mock τα APIs του Electron.

### Εγγενής εφαρμογή macOS (Appium Mac2) {#native-macos-app-appium-mac2}

```sh
npm install --save-dev @wdio/appium-service appium appium-mac2-driver
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Mac',
        'appium:automationName': 'Mac2',
        'appium:bundleId': 'com.apple.calculator'
    }],
    services: ['appium'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/calculator.e2e.ts"
import { expect, $ } from '@wdio/globals'

describe('MacOS Testing', () => {
    it('should calculate the meaning of life', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    })
})
```

Το `appium:bundleId` επιλέγει την εφαρμογή που θα εκκινηθεί κατά την έναρξη της συνεδρίας.

### Tauri και Dioxus {#tauri-and-dioxus}

Και τα δύο απαιτούν μια προσθήκη στην πλευρά Rust της εφαρμογής σας, οπότε ακολουθήστε τους αντίστοιχους οδηγούς γρήγορης εκκίνησης:

- Tauri: προσθέστε το crate `tauri-plugin-wdio-webdriver` (τον ενσωματωμένο provider) και στη συνέχεια χρησιμοποιήστε `services: [['tauri', { appBinaryPath: './src-tauri/target/release/my-tauri-app', driverProvider: 'embedded' }]]`. Δείτε τη [Γρήγορη Εκκίνηση του Tauri](/docs/desktop-testing/tauri/quick-start).
- Dioxus: προσθέστε το crate `wdio-dioxus-bridge` και δημιουργήστε ένα debug build (`cargo build`). Στη συνέχεια χρησιμοποιήστε `services: [['dioxus', { driverProvider: 'embedded' }]]` με `browserName: 'dioxus'` και `'dioxus:options': { application: './target/debug/my-app' }`. Δείτε τη [Γρήγορη Εκκίνηση του Dioxus](/docs/desktop-testing/dioxus/quick-start).

## Επιλέξτε τη διαδρομή σας {#choose-your-path}

- [macOS](/docs/desktop-testing/macos): εγγενείς εφαρμογές macOS με το Appium και τον driver Mac2.
- [Windows](/docs/desktop-testing/windows): τρέχουσα κατάσταση της αυτοματοποίησης εγγενών εφαρμογών Windows.
- [Electron](/docs/desktop-testing/electron): εγκατάσταση, και στη συνέχεια [διαμόρφωση](/docs/desktop-testing/electron/configuration) (συμπεριλαμβανομένων των διαδρομών binary ανά λειτουργικό σύστημα), [πρόσβαση στα APIs του Electron](/docs/desktop-testing/electron/api), [αναφορά API και mocking](/docs/desktop-testing/electron/api-reference), [διαχείριση παραθύρων](/docs/desktop-testing/electron/window-management), [deeplinks](/docs/desktop-testing/electron/deeplink-testing), [αυτόνομη λειτουργία](/docs/desktop-testing/electron/standalone) και [αποσφαλμάτωση](/docs/desktop-testing/electron/debugging).
- [Tauri](/docs/desktop-testing/tauri): [υποστήριξη πλατφορμών](/docs/desktop-testing/tauri/platform-support), [διαμόρφωση](/docs/desktop-testing/tauri/configuration), [εγκατάσταση plugin](/docs/desktop-testing/tauri/plugin-setup), [CrabNebula](/docs/desktop-testing/tauri/crabnebula-setup), [Edge WebDriver στα Windows](/docs/desktop-testing/tauri/edge-webdriver-windows), [παραδείγματα χρήσης](/docs/desktop-testing/tauri/usage-examples) και η [αναφορά API](/docs/desktop-testing/tauri/api).
- [Dioxus](/docs/desktop-testing/dioxus): [υποστήριξη πλατφορμών](/docs/desktop-testing/dioxus/platform-support), [διαμόρφωση](/docs/desktop-testing/dioxus/configuration), [εγκατάσταση bridge](/docs/desktop-testing/dioxus/plugin-setup), [λειτουργία περιηγητή](/docs/desktop-testing/dioxus/browser-mode) (τεστ μόνο για το frontend στο Chrome με mocked εντολές), [παραδείγματα χρήσης](/docs/desktop-testing/dioxus/usage-examples) και η [αναφορά API](/docs/desktop-testing/dioxus/api).
- [Multi-remote](/docs/multiremote): οι υπηρεσίες Electron, Tauri και Dioxus υποστηρίζουν συνεδρίες multi-remote, π.χ. δύο στιγμιότυπα της εφαρμογής σε ένα τεστ.

## Linux {#linux}

Στο Linux, το WebdriverIO ελέγχει εφαρμογές Electron, Tauri και Dioxus. Τι πρέπει να γνωρίζετε:

- Headless CI: αυτές οι εφαρμογές χρειάζονται έναν display server. Όταν δεν υπάρχει οθόνη, ο testrunner εκκινεί τον Weston ή, εναλλακτικά, τον Xvfb. Ορίστε `displayServerAutoInstall: true` για να εγκατασταθεί ένας από αυτούς αν δεν είναι εγκατεστημένος κανένας. Εναλλακτικά, τυλίξτε τον testrunner με το xvfb-run, π.χ. `xvfb-run -a npx wdio run wdio.conf.ts`. Δείτε το [Headless & Display Servers](/docs/headless-and-display-servers).
- Το Tauri με τον provider `official` χρειάζεται το WebKitWebDriver (πακέτο `webkit2gtk-driver`). Ο provider `embedded` δεν χρειάζεται εξωτερικό driver.
- Το Dioxus υποστηρίζει μόνο τον provider `embedded` στο Linux, και η κατασκευή εφαρμογών Dioxus απαιτεί τις βιβλιοθήκες ανάπτυξης του WebKitGTK.
- Electron σε Ubuntu 24.04+ και άλλες διανομές με ενεργοποιημένο το AppArmor: ορίστε την επιλογή υπηρεσίας `apparmorAutoInstall` αν το Electron αποτυγχάνει να εκκινήσει.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

- Electron: [Συνήθη Προβλήματα](/docs/desktop-testing/electron/common-issues), π.χ. "DevToolsActivePort file doesn't exist" στο CI.
- Tauri: [Αντιμετώπιση προβλημάτων](/docs/desktop-testing/tauri/troubleshooting), συμπεριλαμβανομένων των ασυμφωνιών εκδόσεων μεταξύ Edge WebDriver και WebView2.
- Dioxus: [Αντιμετώπιση προβλημάτων](/docs/desktop-testing/dioxus/troubleshooting).
- macOS: δείτε το έργο [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) για ρυθμίσεις που αφορούν ειδικά τον driver, όπως το Xcode.

## Επόμενα βήματα {#next-steps}

- Αναφορά [Διαμόρφωσης](/docs/configuration) για κάθε επιλογή του `wdio.conf.ts`.
- Επιλογές της [Υπηρεσίας Appium](/docs/appium-service) για τη διαμόρφωση Mac2.
- Άλλες πλατφόρμες: [Περιηγητές Web](/docs/platforms/web), [Εφαρμογές Κινητών](/docs/platforms/mobile), [Επεκτάσεις & Επεξεργαστές](/docs/platforms/apps-and-extensions).