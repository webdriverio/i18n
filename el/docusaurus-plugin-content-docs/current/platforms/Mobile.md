---
id: mobile
title: Εφαρμογές για κινητά
description: Ρυθμίστε και εκτελέστε τεστ WebdriverIO για native, hybrid και mobile web εφαρμογές σε emulators και simulators Android και iOS, σε πραγματικές συσκευές και σε device clouds.
---

Το WebdriverIO αυτοματοποιεί Android και iOS μέσω του [Appium](/docs/appium), το οποίο χρησιμοποιεί το πρωτόκολλο WebDriver. Τα τεστ σας χρησιμοποιούν το ίδιο αντικείμενο `browser` (με ψευδώνυμο `driver`), τους ίδιους selectors `$`/`$$` και τους ίδιους matchers `expect` με τα τεστ για browsers. Το Appium δρομολογεί κάθε session σε έναν driver πλατφόρμας που επιλέγεται μέσω του `appium:automationName`. Για Android αυτός είναι ο `UiAutomator2`, με τον Espresso ως εναλλακτική που ξεκλειδώνει επιπλέον στρατηγικές selectors. Για iOS και iPadOS είναι ο `XCUITest`. Με αυτούς τους drivers μπορείτε να τεστάρετε native εφαρμογές και mobile web στον Chrome σε Android ή στο Safari σε iOS. Μπορείτε επίσης να τεστάρετε hybrid εφαρμογές, εναλλάσσοντας μεταξύ του native context και των ενσωματωμένων webviews. Τα sessions μπορούν να εκτελεστούν σε Android emulators, iOS simulators, πραγματικές συσκευές ή device clouds όπως τα Sauce Labs, BrowserStack, TestingBot και TestMu AI. Το [`@wdio/appium-service`](/docs/appium-service) ξεκινά και σταματά έναν τοπικό Appium server για εσάς. Πέρα από το απλό Appium API, το WebdriverIO προσθέτει cross-platform [εντολές για κινητά](/docs/api/mobile) όπως `tap`, `swipe`, `longPress`, `scrollIntoView` και `switchContext`.

## Γρήγορη εκκίνηση {#quick-start}

Προαπαιτούμενα: Android Studio με Android SDK και έναν emulator για Android· Xcode και έναν simulator σε macOS για iOS. Το `npx appium-installer` σας καθοδηγεί στη ρύθμιση του περιβάλλοντος, και το `npm init wdio@latest .` δημιουργεί τη βάση ενός mobile project (επιλέξτε Android ή iOS). Για χειροκίνητη ρύθμιση:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter @wdio/appium-service appium tsx
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android GoogleAPI Emulator',
        'appium:platformVersion': '12.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': './path/to/app.apk'
    }],
    services: ['appium'],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { expect, driver, $ } from '@wdio/globals'

describe('My app', () => {
    it('should open the contacts screen', async () => {
        await $('~Contacts').click()
        await expect($('~Add contact')).toBeDisplayed()
    })

    it('should interact with a webview', async () => {
        await driver.switchContext({ title: 'My Webview Title' })
        await expect($('h1')).toBeDisplayed()
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

Το `~` είναι ο selector accessibility id: αντιστοιχεί στο `content-description` σε Android και στο `accessibilityIdentifier` σε iOS, και είναι η προτιμώμενη cross-platform στρατηγική. Αντικαταστήστε τα ids του παραδείγματος, τον τίτλο του webview και τη διαδρομή της εφαρμογής με τα δικά σας.

Για άλλους στόχους αλλάζουν μόνο τα capabilities:

```ts title="iOS simulator (native app)"
{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone Simulator',
    'appium:platformVersion': '16.4',
    'appium:automationName': 'XCUITest',
    'appium:app': './path/to/MyApp.app' // .app για simulators, υπογεγραμμένο .ipa για πραγματικές συσκευές
}
```

```ts title="Mobile web (Chrome on an Android emulator)"
{
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:platformVersion': '12.0',
    'appium:automationName': 'UiAutomator2'
}
```

Για mobile web σε iOS, χρησιμοποιήστε `platformName: 'iOS'`, `browserName: 'Safari'` και `'appium:automationName': 'XCUITest'`.

## Επιλέξτε τη διαδρομή σας {#choose-your-path}

- [Ρύθμιση Appium](/docs/appium): ποιες πλατφόρμες καλύπτει το Appium (iOS, Android, Tizen, εφαρμογές TV) και πώς να εγκαταστήσετε τα απαραίτητα εργαλεία.
- [Appium Service](/docs/appium-service): επιλογές του service (`args`, `command`, `logPath`), το `npx start-appium-inspector` για το άνοιγμα του Appium Inspector, και ένας beta optimizer για αργούς XPath selectors.
- [Εντολές για κινητά](/docs/api/mobile): cross-platform χειρονομίες και βοηθητικές εντολές. Καλύπτει hybrid εφαρμογές με τα [`getContexts`](/docs/api/mobile/getContexts) και [`switchContext`](/docs/api/mobile/switchContext), καθώς και τα capabilities για webviews σε iOS.
- [Selectors για κινητά](/docs/selectors#mobile-selectors): accessibility id, Android UiAutomator, Espresso data/view matchers και iOS predicate strings και class chains.
- [Εντολές πρωτοκόλλου Appium](/docs/api/appium): τα απλά endpoints του Appium που είναι διαθέσιμα στο `driver`.
- [Εφαρμογές Flutter](/docs/flutter-testing/introduction): γιατί το Flutter χρειάζεται τον Appium Flutter Driver, και στη συνέχεια [προετοιμάστε την εφαρμογή](/docs/flutter-testing/preparing-flutter-application), [ρυθμίστε το Appium](/docs/flutter-testing/base-appium-configuration), [ρυθμίστε το WebdriverIO](/docs/flutter-testing/setting-up-webdriverio) και [γράψτε τεστ](/docs/flutter-testing/writing-tests).
- [Cloud Services](/docs/cloudservices): συνδεθείτε στα Sauce Labs, BrowserStack, TestingBot, TestMu AI, Perfecto ή RobotActions για εκτέλεση σε φιλοξενούμενες πραγματικές συσκευές.
- [Visual Testing](/docs/visual-testing): σύγκριση εικόνων για native εφαρμογές, hybrid εφαρμογές και mobile browsers. Για το Percy σε κινητά, δείτε το [App Percy](/docs/visual-testing/integrate-with-app-percy).
- [Multi-remote](/docs/multiremote): συντονισμός πολλών συσκευών ή browsers σε ένα τεστ.

Η προσομοίωση του viewport μιας συσκευής σε desktop browser με το [`browser.emulate('device', ...)`](/docs/emulation) δεν αποτελεί mobile testing. Οι μηχανές των desktop browsers διαφέρουν από αυτές των κινητών, οπότε χρησιμοποιήστε το Appium με έναν πραγματικό mobile browser.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

- Το session δεν ξεκινά: βεβαιωθείτε ότι ο Appium driver για το `appium:automationName` σας είναι εγκατεστημένος και ότι ο emulator ή ο simulator εκτελείται. Χρησιμοποιήστε `port: 4723`, εκτός αν έχετε αλλάξει τη θύρα του Appium.
- Το iOS δεν βρίσκει webview: δοκιμάστε τα `appium:webviewConnectRetries`, `appium:webviewConnectTimeout` ή `appium:includeSafariInWebviews` (δείτε [Hybrid εφαρμογές](/docs/api/mobile#hybrid-apps)).
- Το webview σε Android αργεί να εμφανιστεί: ρυθμίστε τα `androidWebviewConnectionRetryTime` και `androidWebviewConnectTimeout` στα `getContexts`/`switchContext`.
- Τα widgets του Flutter δεν βρίσκονται με native selectors: αυτό είναι αναμενόμενο. Χρησιμοποιήστε τον Flutter driver και τους finders που περιγράφονται στον [οδηγό για Flutter](/docs/flutter-testing/introduction).

## Επόμενα βήματα {#next-steps}

- Αναφορές για [Configuration](/docs/configuration) και [Capabilities](/docs/capabilities).
- [Page Object Pattern](/docs/pageobjects) για κοινή χρήση οθονών μεταξύ των specs για Android και iOS.
- [MCP](/docs/mcp) για να επιτρέψετε σε έναν AI agent να χειρίζεται sessions iOS και Android μέσω του Appium.
- Άλλες πλατφόρμες: [Web Browsers](/docs/platforms/web), [Desktop εφαρμογές](/docs/platforms/desktop), [Extensions & Editors](/docs/platforms/apps-and-extensions).