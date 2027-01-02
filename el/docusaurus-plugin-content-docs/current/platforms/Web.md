---
id: web
title: Προγράμματα περιήγησης Web
description: Ρυθμίστε και εκτελέστε end-to-end, component, οπτικά και προσβασιμότητας τεστ WebdriverIO σε Chrome, Firefox, Microsoft Edge και Safari.
---

Το WebdriverIO αυτοματοποιεί προγράμματα περιήγησης desktop (Chrome, Chromium, Firefox, Microsoft Edge και Safari) μέσω τυπικών browser drivers. Από προεπιλογή προσπαθεί να ανοίξει μια συνεδρία [WebDriver BiDi](/docs/automationProtocols), τον αμφίδρομο διάδοχο του κλασικού πρωτοκόλλου WebDriver. Το BiDi τροφοδοτεί λειτουργίες όπως το network mocking και την εξομοίωση Web API. Ορίστε `wdio:enforceWebDriverClassic: true` στα capabilities σας για να το απενεργοποιήσετε. Δεν χρειάζεται να εγκαταστήσετε drivers μόνοι σας: ορίστε ένα `browserName` και το WebdriverIO κατεβάζει και εκκινεί τον αντίστοιχο Chromedriver, Geckodriver ή Edgedriver. Επίσης εγκαθιστά Chrome, Chromium ή Firefox όταν δεν βρεθεί τοπική εγκατάσταση. Το Microsoft Edge πρέπει να είναι ήδη εγκατεστημένο, και ο Safaridriver περιλαμβάνεται στο macOS. Ο ίδιος testrunner μπορεί επίσης να εκτελεί τεστ μέσα στο πρόγραμμα περιήγησης με τον Browser Runner. Αυτό καλύπτει unit και component τεστ για React, Vue, Svelte, SolidJS, Preact, Lit και Stencil.

## Γρήγορη εκκίνηση {#quick-start}

Δημιουργήστε ένα project διαδραστικά με `npm init wdio@latest .`. Περνώντας το `--yes` επιλέγονται οι προεπιλογές: Mocha, Chrome και page objects. Για να ρυθμίσετε ένα project χειροκίνητα, εγκαταστήστε τον testrunner, έναν framework adapter, έναν reporter και το `tsx` για TypeScript:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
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
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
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

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

Κάθε capability αποκτά τις δικές του worker διεργασίες, οπότε αυτό εκτελεί το spec τόσο σε Chrome όσο και σε Firefox. Άλλες έγκυρες τιμές για το `browserName` είναι `chromium`, `msedge` και `safari`. Για εκτέλεση σε headless λειτουργία, προσθέστε ορίσματα προγράμματος περιήγησης όπως `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`. Δείτε το [Run Browser Headless](/docs/capabilities#run-browser-headless) για Firefox και Edge· το Safari δεν διαθέτει headless λειτουργία.

## Επιλέξτε τη διαδρομή σας {#choose-your-path}

End-to-end testing σε διάφορα προγράμματα περιήγησης:

- [Capabilities](/docs/capabilities): επιλογές προγράμματος περιήγησης, headless λειτουργία, κανάλια προγραμμάτων περιήγησης (Canary, Nightly, Safari Technology Preview) και επιλογές driver `wdio:*`.
- [Driver Binaries](/docs/driverbinaries): πώς λειτουργεί η αυτόματη ρύθμιση προγράμματος περιήγησης και driver, και πώς να χρησιμοποιήσετε προσαρμοσμένα binaries.
- [Automation Protocols](/docs/automationProtocols): WebDriver έναντι WebDriver BiDi.
- [WebDriver BiDi commands](/docs/api/webdriverBidi): ακατέργαστες εντολές πρωτοκόλλου BiDi διαθέσιμες στο αντικείμενο `browser`.
- [Selectors](/docs/selectors): CSS, text, ARIA, deep (shadow DOM) και React selectors.
- [Auto-waiting](/docs/autowait) και [Timeouts](/docs/timeouts): πώς το WebdriverIO περιμένει τα στοιχεία και τι μπορείτε να ρυθμίσετε.
- [Multi-remote](/docs/multiremote): έλεγχος πολλών προγραμμάτων περιήγησης σε ένα τεστ, π.χ. για εφαρμογές chat ή WebRTC.

Δυνατότητες προγράμματος περιήγησης που απαιτούν WebDriver BiDi (Chrome, Edge και Firefox· όχι Safari):

- [Request Mocks and Spies](/docs/mocksandspies): υποκλοπή, τροποποίηση ή stub αιτημάτων δικτύου με `browser.mock()`. Δείτε επίσης το [Mock object](/docs/api/mock).
- [Emulation](/docs/emulation): εξομοίωση γεωγραφικής θέσης, media features, user agent, κατάστασης εκτός σύνδεσης, locale, ζώνης ώρας, οθόνης και συσκευών με `browser.emulate()`.

Component και unit testing σε πραγματικό πρόγραμμα περιήγησης:

- [Component Testing](/docs/component-testing): πώς λειτουργεί ο βασισμένος σε Vite [Browser Runner](/docs/runner#browser-runner) και πώς να τον ρυθμίσετε.
- Οδηγοί framework: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- [Mocking](/docs/component-testing/mocking) και [Coverage](/docs/component-testing/coverage) για component τεστ.

Οπτικό testing και testing προσβασιμότητας:

- [Visual Testing](/docs/visual-testing): σύγκριση εικόνων οθόνης, στοιχείων και ολόκληρης σελίδας με το `@wdio/visual-service`.
- [Snapshot](/docs/snapshot): assertions με snapshots DOM και αντικειμένων.
- [Axe Core](/docs/accessibility-testing/axe-core): εκτέλεση σαρώσεων προσβασιμότητας Deque axe από τα τεστ σας.

Κλιμάκωση:

- [Selenium Grid](/docs/seleniumgrid), [Cloud Services](/docs/cloudservices) και [Docker](/docs/docker): απομακρυσμένη εκτέλεση προγραμμάτων περιήγησης.
- [Sharding](/docs/sharding): διαχωρισμός μιας σουίτας σε πολλά μηχανήματα CI.

Ένα component τεστ χρησιμοποιεί το ίδιο αρχείο ρυθμίσεων με διαφορετικό runner. Για παράδειγμα, για να χρησιμοποιήσετε το React preset:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Ο Browser Runner απαιτεί το `@wdio/browser-runner`. Το React preset χρειάζεται επίσης το `@vitejs/plugin-react`, και οι οδηγοί προτείνουν το `@testing-library/react` για rendering. Υπάρχουν presets για `vue`, `svelte`, `solid`, `react`, `preact` και `stencil`. Για οτιδήποτε άλλο, χρησιμοποιήστε το `viteConfig`.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

- Το Chrome αποτυγχάνει να ξεκινήσει στο CI με "user data directory is already in use" ή "DevToolsActivePort file doesn't exist": δείτε το [Headless & Display Servers](/docs/headless-and-display-servers#troubleshooting).
- Τα τεστ hover ή `moveTo()` αποτυγχάνουν περιστασιακά με headed πρόγραμμα περιήγησης και παράλληλους workers, σε Windows ή υπό Xvfb σε Linux: όταν το παράθυρο προγράμματος περιήγησης ενός άλλου worker ανοίγει ή κλείνει κάτω από τον δείκτη του λειτουργικού συστήματος, η σελίδα από κάτω λαμβάνει πραγματικά συμβάντα ποντικιού. Εκτελέστε σε headless λειτουργία, με `wdio run --headless` ή με τα ορίσματα στο [Run Browser Headless](/docs/capabilities#run-browser-headless). Σε Linux, ο [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) επίσης το αποτρέπει.
- Το `browser.mock()` ή το `browser.emulate()` δεν έχει αποτέλεσμα: η συνεδρία δεν χρησιμοποιεί WebDriver BiDi. Ελέγξτε το πρόγραμμα περιήγησής σας (το Safari δεν υποστηρίζει BiDi), τον cloud πάροχό σας και το `wdio:enforceWebDriverClassic`.
- Οι drivers ή τα προγράμματα περιήγησης δεν μπορούν να ληφθούν πίσω από proxy: δείτε τα [Custom Driver Download Host](/docs/capabilities#custom-driver-download-host) και [Proxy Setup](/docs/proxy).
- Ασταθή τεστ: δείτε τα [Retry Flaky Tests](/docs/retry) και [Debugging](/docs/debugging).

## Επόμενα βήματα {#next-steps}

- Αναφορά [Configuration](/docs/configuration) για κάθε επιλογή του `wdio.conf.ts`.
- [TypeScript Setup](/docs/typescript) και [Frameworks](/docs/frameworks) (Mocha, Jasmine, Cucumber).
- [Page Object Pattern](/docs/pageobjects) για τη δόμηση μεγαλύτερων σουιτών.
- [MCP](/docs/mcp) για να επιτρέψετε σε έναν AI agent να ελέγχει μια συνεδρία προγράμματος περιήγησης μέσω του WebdriverIO.
- Άλλες πλατφόρμες: [Mobile Apps](/docs/platforms/mobile), [Desktop Apps](/docs/platforms/desktop), [Extensions & Editors](/docs/platforms/apps-and-extensions).