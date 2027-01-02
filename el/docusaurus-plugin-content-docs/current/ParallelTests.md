---
id: parallel-tests
title: Παράλληλα tests σε ένα spec αρχείο
description: "Εκτελέστε τα Mocha tests ή τα Cucumber σενάρια ενός spec αρχείου ταυτόχρονα, το καθένα στο δικό του WebDriver BiDi browsing context, με το mochaOpts.parallelMode ή το cucumberOpts.parallelMode, μια μορφή browser pooling παρόμοια με το fullyParallel του Playwright."
---

Από την έκδοση v10, το WebdriverIO μπορεί να εκτελεί τα tests ενός spec αρχείου ταυτόχρονα. Κάθε Mocha `it()` ή Cucumber σενάριο αποκτά το δικό του παράθυρο browser (ένα WebDriver BiDi [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context)) μέσα σε ένα worker και ένα browser session. Χρησιμοποιήστε το για spec αρχεία με πολλά ανεξάρτητα tests: ολοκληρώνονται γρηγορότερα και δεν χρειάζεστε περισσότερα worker processes ή browser sessions, επειδή κάθε test επιβαρύνεται μόνο με το άνοιγμα ενός παραθύρου.

Πρόκειται για μια μορφή browser pooling: τα tests μοιράζονται ένα pool παραθύρων σε έναν browser, όχι ένα pool από browsers. Αν έρχεστε από το Playwright, το `parallelMode: 'userContexts'` είναι το πλησιέστερο ισοδύναμο του [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): κάθε test αποκτά το δικό του απομονωμένο context. Η διαφορά είναι ότι το Playwright κατανέμει τα tests ενός αρχείου σε worker processes, το καθένα με τον δικό του browser, ενώ το WebdriverIO τα εκτελεί ταυτόχρονα σε ένα worker και έναν browser.

Αυτό είναι ξεχωριστό από το [`maxInstances`](./OrganizingTestSuites.md), το οποίο εκτελεί ολόκληρα spec αρχεία παράλληλα, με ένα worker και ένα session ανά spec. Μπορείτε να συνδυάσετε τα δύο: το `maxInstances` ορίζει πόσα spec αρχεία εκτελούνται ταυτόχρονα και το `maxParallelContexts` ορίζει πόσα tests εκτελούνται ταυτόχρονα μέσα σε καθένα από αυτά τα αρχεία.

:::warning Πειραματικό
Η παράλληλη λειτουργία απαιτεί το πειραματικό capability `'wdio:experimentalBiDiCommands'`, το οποίο αλλάζει τον τρόπο υλοποίησης των element commands σε κάθε test, όχι μόνο στα παράλληλα. Δείτε [Αλλαγές συμπεριφοράς των BiDi element commands](#behavior-changes-of-the-bidi-element-commands).
:::

## Ενεργοποίηση της παράλληλης λειτουργίας {#enable-parallel-mode}

Χρειάζεστε:

- ένα WebDriver BiDi session (η προεπιλογή, εκτός αν ορίσετε `'wdio:enforceWebDriverClassic': true`),
- το capability `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` ή `@wdio/cucumber-framework`. Το Jasmine δεν υποστηρίζει παράλληλη λειτουργία. Με το Vitest, χρησιμοποιήστε `test.concurrent` και [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Οι Chrome και Edge 137 έως 156 γίνονται πιο αργοί μετά από κάθε μεγάλο BiDi μήνυμα, π.χ. ένα screenshot ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Χρησιμοποιήστε Chrome 157 ή Edge 158 και νεότερες εκδόσεις.

Αν το session δεν χρησιμοποιεί BiDi ή λείπει το capability, το WebdriverIO καταγράφει μια προειδοποίηση και εκτελεί τα tests το ένα μετά το άλλο. Χωρίς `parallelMode`, τίποτα δεν αλλάζει.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Το spec αρχείο δεν χρειάζεται καμία αλλαγή:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

Και τα δύο tests εκτελούνται ταυτόχρονα, το καθένα στο δικό του παράθυρο. Τα `browser.url()`, `$()` και `expect()` ενεργούν στο παράθυρο του test που τα καλεί.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Κάθε σενάριο ενός feature αρχείου εκτελείται στο δικό του παράθυρο. Τα profiles (`cucumberOpts.profiles`, `cucumberOpts.file`), τα specs με αριθμούς γραμμών (`--spec ./features/login.feature:5`) και οι επιλογές `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` και `retryTagFilter` λειτουργούν όπως σε μια σειριακή εκτέλεση. Τα features, τα σενάρια, τα steps και τα hooks αναφέρονται όπως σε μια σειριακή εκτέλεση, επίσης με `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` και `scenarioLevelReporter`.

## Επιλογές {#options}

| Επιλογή | Τιμές | Προεπιλογή | Περιγραφή |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | δεν ορίζεται (σειριακή) | Ενεργοποιεί την παράλληλη λειτουργία και καθορίζει πόσα μοιράζονται τα tests. |
| `maxParallelContexts` | αριθμός | `os.cpus().length` | Πόσα tests εκτελούνται ταυτόχρονα. |

Ορίστε και τα δύο στο `mochaOpts` ή στο `cucumberOpts`.

Το `maxParallelContexts` ορίζει τον αριθμό των slots. Κάθε slot εκτελεί ένα test κάθε φορά, ανοίγει το παράθυρο για το επόμενο test του ενώ εκτελείται το τρέχον και κλείνει το προηγούμενο παράθυρο στο παρασκήνιο. Έτσι, έως 3 × `maxParallelContexts` παράθυρα, συν το πρώτο παράθυρο του session, μπορεί να είναι ανοιχτά για σύντομο χρονικό διάστημα: κάθε slot μπορεί να έχει ένα ενεργό, ένα προετοιμασμένο εκ των προτέρων και ένα παράθυρο που κλείνει. Η παράλληλη λειτουργία κλείνει μόνο τα παράθυρα που άνοιξε η ίδια.

## Επιλογή μεταξύ `contexts` και `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Παράθυρο ανά test | ναι | ναι |
| Cookies, `localStorage`, service workers | κοινά για όλα τα tests | απομονωμένα ανά test ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Σύνδεση (login) | μία φορά, αν τα tests επαναχρησιμοποιούν το session cookie | σε κάθε test |
| Υποστήριξη driver | οποιοσδήποτε BiDi browser | χρειάζεται υποστήριξη του `browser.createUserContext()`, διαφορετικά η εκτέλεση αποτυγχάνει |

Επιλέξτε `'contexts'` ως προεπιλογή. Επιλέξτε `'userContexts'` όταν τα tests δεν πρέπει να βλέπουν τα cookies ή το storage το ένα του άλλου, για παράδειγμα tests που συνδέονται ως διαφορετικοί χρήστες. Όπως το `'contexts'`, έτσι και το `'userContexts'` επιστρέφει σε σειριακή εκτέλεση με μια προειδοποίηση όταν το session δεν είναι WebDriver BiDi ή όταν λείπει το `'wdio:experimentalBiDiCommands'` από τα capabilities. Αν ο driver δεν υποστηρίζει το `browser.createUserContext`, η εκτέλεση αποτυγχάνει αντί να επιστρέψει σε σειριακή.

Μια καρτέλα ή ένα παράθυρο που ανοίγει ένα test με `browser.newWindow(url)` ανοίγει από το παράθυρο του test, οπότε έχει τα cookies και το storage του test. Για να ανοίξετε ένα παράθυρο εκτός της απομόνωσης cookies και storage του test, δημιουργήστε το με `browser.browsingContextCreate()` και λάβετε το browsing context του από το `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Τι ανήκει σε κάθε test {#what-each-test-owns}

Μέσα σε ένα παράλληλο test, τα παρακάτω commands ενεργούν στο δικό του παράθυρο του test:

- πλοήγηση: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- element commands: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, τα `waitFor*` commands και άλλα
- `execute`, `actions`, `addInitScript`
- cookies: τα `getCookies`, `setCookies`, `deleteCookies` χρησιμοποιούν τα cookies του παραθύρου του test (του user context του με `'userContexts'`), όπως περιγράφεται στις [Αλλαγές συμπεριφοράς των BiDi element commands](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: ένα mock που δημιουργείται σε ένα παράλληλο test αναχαιτίζει και καταγράφει μόνο τα requests του παραθύρου αυτού του test και των frames του, οπότε δύο tests μπορούν να κάνουν mock το ίδιο URL. Ένα test μπορεί να παρακάμψει ένα mock του ίδιου URL που δημιούργησε το `beforeSuite` στο `wdio.conf.ts`: το mock του test απαντά στο παράθυρό του και το mock του `beforeSuite` συνεχίζει να απαντά στα άλλα παράθυρα. Δημιουργήστε ένα προεπιλεγμένο mock στο `beforeSuite` και παρακάμψτε το στο test ή σε ένα `before()` ή `beforeEach()` hook του spec αρχείου. Δείτε [Ποιο mock απαντά σε ένα request](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: μόνο τα mocks που δημιούργησε το test, επίσης στο `before()` hook του και σε καρτέλες που άνοιξε. Τα mocks που δημιουργήθηκαν στο `beforeSuite` hook στο `wdio.conf.ts`, εκτός των παραθύρων των tests, παραμένουν
- screenshots: `saveScreenshot`, `takeElementScreenshot`

## Commands που προκαλούν σφάλμα στην παράλληλη λειτουργία {#commands-that-throw-in-parallel-mode}

Ορισμένα commands ενεργούν σε ολόκληρο τον browser ή σε ολόκληρο το session, οπότε δεν μπορούν να στοχεύσουν το παράθυρο ενός μεμονωμένου test. Μέσα σε ένα παράλληλο test προκαλούν σφάλμα αντί να επηρεάσουν ένα άλλο test:

| Commands | Γιατί | Χρησιμοποιήστε αντί αυτού |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | το παράθυρο του λειτουργικού συστήματος είναι κοινό | χρησιμοποιήστε `browser.setViewport()` για να ορίσετε το μέγεθος της σελίδας ενός test. Τα παράλληλα tests μοιράζονται ένα παράθυρο λειτουργικού συστήματος |
| `throttleNetwork`, `throttleCPU` | εφαρμόζονται σε ολόκληρο τον browser | εκτελέστε αυτά τα tests χωρίς παράλληλη λειτουργία |
| `closeWindow`, `switchToParentFrame` | αλλάζουν το εστιασμένο παράθυρο, το οποίο μοιράζονται όλα τα tests | κρατήστε κάθε test στο δικό του παράθυρο |
| `reloadSession`, `setTimeout` | αλλάζουν το session που μοιράζονται όλα τα tests | καλέστε τα στο `before` hook στο `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | τα alerts ανήκουν σε ένα browsing context | καλέστε τα στο context που επιστρέφει το `browser.url()`: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Χρησιμοποιήστε `page.acceptAlert(text)` αντί για `sendAlertText(text)`. Τα `dismissAlert()` και `getAlertText()` λειτουργούν επίσης στο context |
| `getComputedRole`, `getComputedLabel` | το WebDriver BiDi δεν μπορεί να τα διαβάσει | εκτελέστε αυτά τα tests χωρίς παράλληλη λειτουργία |

Το `switchWindow` αφαιρέθηκε για όλα τα WebDriver BiDi sessions στην έκδοση v10, όχι μόνο στην παράλληλη λειτουργία. Προκαλεί το σφάλμα ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Κρατήστε το αντικείμενο του context αντί να μεταβαίνετε σε αυτό.

Το WebdriverIO απορρίπτει αυτόματα τα prompts εκτός αν κάτι ακούει το event `dialog`, οπότε καταχωρίστε έναν listener (`browser.on('dialog', () => {})`) πριν απαντήσετε σε ένα prompt από ένα test.

Κάθε άλλο WebDriver Classic command προκαλεί επίσης σφάλμα. Επιτρέπονται μόνο τα `status`, `getTimeouts` και `getWindowHandles`. Αν ένα WebdriverIO command επιστρέψει σε WebDriver Classic στην παράλληλη λειτουργία χωρίς να έχετε καλέσει ένα Classic command, παρακαλούμε [αναφέρετέ το](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hooks και timeouts {#hooks-and-timeouts}

### Mocha {#mocha-1}

- Τα `before()` και `after()` σε ένα spec αρχείο εκτελούνται **μία φορά ανά test**, όχι μία φορά ανά `describe`, επειδή κάθε test έχει το δικό του παράθυρο. Κάθε test εκτελεί τα `before`, `beforeEach`, το test, τα `afterEach` και `after` στο παράθυρό του. Τοποθετήστε τις ρυθμίσεις που πρέπει να εκτελούνται μία φορά ανά spec αρχείο στα `beforeSuite` / `afterSuite` hooks στο `wdio.conf.ts`. Αυτά εκτελούνται μία φορά, εκτός οποιουδήποτε παραθύρου test.
- Επειδή κάθε test εκτελεί τα δικά του hooks, ένα hook που αποτυγχάνει επηρεάζει μόνο το δικό του test. Ένα `before()` ή `after()` που αποτυγχάνει αναφέρεται μία φορά για κάθε test, όχι μία φορά για το `describe`, επειδή η παράλληλη λειτουργία το εκτελεί μία φορά για κάθε test. Ένα `beforeEach()` ή `afterEach()` που αποτυγχάνει δεν σταματά τα άλλα tests του `describe`. Σε μια σειριακή εκτέλεση, το Mocha τα παραλείπει. Με το `failHookAffectedTests` (η προεπιλογή), το test που παραλείπει ένα αποτυχημένο `before()` ή `beforeEach()` αποτυγχάνει με το ίδιο κείμενο όπως σε μια σειριακή εκτέλεση. Μόνο ο τίτλος του hook μπορεί να διαφέρει: ένα αποτυχημένο `beforeEach()` αναφέρει το test του δικού του παραθύρου (`"before each" hook for "t2"`), ενώ μια σειριακή εκτέλεση αναφέρει το πρώτο test για όλα.
- Ισχύει μόνο το `mochaOpts.timeout`. Το `this.timeout()` σε ένα test ή hook προκαλεί σφάλμα, και τα `it(...).timeout()` ή ένα timeout σε `describe` αγνοούνται με μια προειδοποίηση. Δείτε [Mocha timeouts και τα WebdriverIO hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- Τα `mochaOpts.bail` και τα Mocha retries δεν υποστηρίζονται και προκαλούν αποτυχία της εκτέλεσης: `mochaOpts.retries`, `this.retries(n)` σε ένα `describe` και `it(...).retries(n)`. Το `this.retries()` σε ένα test ή hook προκαλεί σφάλμα. Τα [WebdriverIO retries](./Retry.md) (`it(title, fn, retries)`) λειτουργούν στην παράλληλη λειτουργία.
- Τα `.only()`, `this.skip()`, `grep`, `fgrep` και `invert` λειτουργούν όπως σε μια σειριακή εκτέλεση.
- Ένα σφάλμα που δεν το περιμένει (await) κανένα test (για παράδειγμα ένας timer που προκαλεί σφάλμα) κάνει να αποτύχει το test ή το hook του παραθύρου από το οποίο προέρχεται, και τα άλλα tests συνεχίζουν. Όπως σε μια σειριακή εκτέλεση, ένα unhandled rejection δεν προκαλεί αποτυχία ενός test, και με `mochaOpts.allowUncaught` το σφάλμα τερματίζει τον worker. Ένα σφάλμα που προκύπτει αφού έχει τελειώσει το test του, ενώ άλλα tests εκτελούνται ακόμα, κάνει την εκτέλεση να αποτύχει και καταγράφεται, αλλά κανένα test δεν το εμφανίζει (μια σειριακή εκτέλεση το εμφανίζει στο test που εκτελείται εκείνη τη στιγμή). Αφού κλείσει το τελευταίο παράθυρο, ένα τέτοιο σφάλμα τερματίζει τον worker, όπως σε μια σειριακή εκτέλεση. Το ίδιο ισχύει για ένα σφάλμα από έναν event emitter που δημιούργησε ο κώδικάς σας εκτός ενός test, και στο Node.js 22 για ένα σφάλμα από το `queueMicrotask()`, επειδή το παράθυρο του test δεν είναι γνωστό εκεί.
- Τα `mochaOpts.dryRun`, `forbidPending` και `checkLeaks` δεν ισχύουν ακόμα στην παράλληλη λειτουργία: τα tests εκτελούνται, ένα pending test δεν αποτυγχάνει και μια global διαρροή δεν αναφέρεται.

### Cucumber {#cucumber-1}

- Τα `BeforeAll` / `AfterAll` και τα `beforeFeature` / `afterFeature` hooks στο `wdio.conf.ts` εκτελούνται μία φορά ανά worker, όχι μία φορά ανά feature. Ένα `BeforeAll` / `AfterAll` αναφέρεται μία φορά, όταν ξεκινά και όταν τελειώνει: ένα `BeforeAll` ως hook του πρώτου feature, ένα `AfterAll` ως hook του τελευταίου feature, όπως σε μια σειριακή εκτέλεση. Τα `beforeFeature` / `afterFeature` λαμβάνουν το uri και το feature μόνο του πρώτου feature αρχείου, κάτι που έχει σημασία όταν ένας worker εκτελεί πολλά feature αρχεία, για παράδειγμα ομαδοποιημένα specs. Εκτελούνται εκτός του παραθύρου οποιουδήποτε σεναρίου, οπότε δεν πρέπει να χρησιμοποιούν commands που χρειάζονται παράθυρο.
- Τα `Before` / `After`, `BeforeStep` / `AfterStep` και τα hooks σεναρίων και steps στο `wdio.conf.ts` εκτελούνται για κάθε σενάριο, στο παράθυρο αυτού του σεναρίου.
- Το `cucumberOpts.strict` έχει προεπιλογή `true`, όπως στο Cucumber: ένα pending step κάνει την εκτέλεση να αποτύχει. Ορίστε `strict: false` για να περάσει.
- Με το `failFast`, τα σενάρια που ήδη εκτελούνται σε άλλα παράθυρα ολοκληρώνονται μετά την πρώτη αποτυχία. Τα σενάρια που δεν ξεκίνησαν αναφέρονται ως skipped, όπως σε μια σειριακή εκτέλεση.
- Με `ignoreUndefinedDefinitions: true`, ένα αμφίσημο step (με `failAmbiguousDefinitions: false`) κάνει την εκτέλεση να αποτύχει. Μια σειριακή εκτέλεση σε αυτή την περίπτωση περνά.
- Οι Cucumber formatters (`format`, `formatOptions`, `publish`) δεν εκτελούνται, οπότε δεν γράφουν κανένα αρχείο.
- Ένα σφάλμα που δεν το περιμένει (await) κανένα step (για παράδειγμα ένας timer που προκαλεί σφάλμα ή ένα unhandled rejection) κάνει να αποτύχει το step ή το hook του παραθύρου από το οποίο προέρχεται, όπως σε μια σειριακή εκτέλεση, και τα άλλα σενάρια συνεχίζουν. Ένα σφάλμα που προκύπτει αφού έχει τελειώσει το σενάριό του, ενώ άλλα σενάρια εκτελούνται ακόμα, κάνει την εκτέλεση να αποτύχει και καταγράφεται, αλλά κανένα step δεν το εμφανίζει (μια σειριακή εκτέλεση το εμφανίζει στο step που εκτελείται εκείνη τη στιγμή). Το ίδιο ισχύει για ένα σφάλμα από έναν event emitter που δημιούργησε ο κώδικάς σας εκτός ενός σεναρίου, και στο Node.js 22 για ένα σφάλμα από το `queueMicrotask()`, επειδή το παράθυρο του σεναρίου δεν είναι γνωστό εκεί. Ένα σφάλμα σε `BeforeAll` / `AfterAll` κάνει να αποτύχει αυτό το hook, όπως σε μια σειριακή εκτέλεση.

### Και τα δύο frameworks {#both-frameworks}

Το παράθυρο ενός test κλείνει μόλις ολοκληρωθεί το test. Μην ξεκινάτε timers ή promises που συνεχίζουν να εκτελούνται μετά το τέλος του test.

## Αλλαγές συμπεριφοράς των BiDi element commands {#behavior-changes-of-the-bidi-element-commands}

Το `'wdio:experimentalBiDiCommands': true` αντικαθιστά την υλοποίηση αρκετών element commands σε κάθε test του session, σειριακό ή παράλληλο:

- Τα `addValue` και `clearValue` αποστέλλουν συνθετικά DOM events, όχι trusted key events.
- Το `getAttribute` ακολουθεί τους κανόνες του WebDriver για τιμές property και attribute.
- Το `click` αποστέλλεται μέσω του Actions API.
- Σε μια σελίδα χωρίς host, όπως το `about:blank`, το `setCookies` προκαλεί σφάλμα για ένα cookie χωρίς `domain`.
- Τα `getCookies`, `setCookies` και `deleteCookies` χρησιμοποιούν το cookie jar του παραθύρου (το WebDriver BiDi storage partition του user context του), όπως κάνει το Puppeteer. Τα `getCookies` και `deleteCookies` κρατούν τα cookies που βλέπει η σελίδα με βάση το domain και το path, ή, με ένα `domain` στο φίλτρο, τα cookies αυτού του domain, ανεξάρτητα από το ποια σελίδα είναι ανοιχτή. Τα secure cookies και τα partitioned (CHIPS) cookies παραμένουν στο αποτέλεσμα, όπως και ένα cookie του host της σελίδας που είναι partitioned κάτω από ένα άλλο top-level site. Το `setCookies` στέλνει το `domain` όπως δίνεται: το `example.com` είναι ένα host-only cookie, το `.example.com` πηγαίνει επίσης στα subdomains. Το `getCookies(filter, sourceOrigin)` διαβάζει το WebDriver BiDi storage partition αυτού του origin, και το `getCookies(filter, null)` όλα τα cookies του παραθύρου. Το `sameSite` είναι με πεζά γράμματα στο αποτέλεσμα. Τα BiDi σφάλματα δεν επαναλαμβάνονται με WebDriver Classic.

Εκτελέστε τη σουίτα σας μία φορά με το capability και χωρίς `parallelMode` για να βρείτε tests που εξαρτώνται από τη Classic συμπεριφορά.

## Reporters {#reporters}

Οι reporters που επεκτείνουν τον [`@wdio/reporter`](./CustomReporter.md) αναφέρουν τα παράλληλα tests κάτω από τη σωστή σουίτα και συνδέουν ένα command με το test του οποίου το browsing context το έστειλε.

Ο `@wdio/allure-reporter` υποστηρίζει παράλληλη λειτουργία με Mocha και Cucumber. Με το Mocha, γράφει το αποτέλεσμα ενός test όταν τελειώσουν το test και τα `afterEach()` και `after()` hooks του. Τα `before()` και `after()` hooks εκτελούνται μία φορά ανά test στην παράλληλη λειτουργία, οπότε η αναφορά εμφανίζει τα fixtures τους μία φορά ανά test. Με το Cucumber, κάθε σενάριο διατηρεί το δικό του αποτέλεσμα, steps και attachments.

Ο `@wdio/spec-reporter` υποστηρίζει παράλληλη λειτουργία: κάθε Mocha `describe` block και κάθε Cucumber σενάριο εμφανίζεται κάτω από τον δικό του γονέα, ακόμα και όταν τα tests εκτελούνται ταυτόχρονα.

Ο `@wdio/cucumberjs-json-reporter` υποστηρίζει παράλληλη λειτουργία: κάθε σενάριο διατηρεί τα δικά του steps, hooks, γραμμές steps και attachments. Ένα attachment από κώδικα που εκτελείται εκτός ενός σεναρίου, όπως το WebdriverIO `after` hook, πηγαίνει στο σενάριο που ξεκίνησε τελευταίο. Ένα αποτυχημένο `BeforeAll` ή `AfterAll` hook δεν περιλαμβάνεται στο JSON, επειδή δεν έχει σενάριο στο οποίο να συνδεθεί.

Ο `@wdio/html-reporter` υποστηρίζει παράλληλη λειτουργία με Mocha και Cucumber. Εμφανίζει κάθε log, screenshot και βίντεο κάτω από το test που το έστειλε, ακόμα και όταν προέρχεται από ένα hook ή μετά το τέλος του test. Ένα event από κώδικα που εκτελείται εκτός ενός test, όπως ένα `AfterAll` hook ή ένα `browser.on()` callback (ένας listener αφορά ολόκληρο το session και λαμβάνει τα events όλων των παραθύρων των tests), πηγαίνει στο test που ξεκίνησε τελευταίο, και ο reporter καταγράφει μια προειδοποίηση. Ένα event από πριν το πρώτο test (για παράδειγμα το `before` hook της διαμόρφωσης) πηγαίνει στο πρώτο test που ξεκινά.

Ο `@wdio/video-reporter` καταγράφει κάθε παράλληλο test στο δικό του βίντεο και το συνδέει με αυτό το test στο Allure.

Ένας custom reporter δεν πρέπει να υποθέτει ότι ένα test τελειώνει πριν ξεκινήσει το επόμενο. Δείτε [Reporters και παράλληλα tests](./CustomReporter.md#reporters-and-parallel-tests).

## Cloud vendors {#cloud-vendors}

Οι cloud vendors καταγράφουν ένα βίντεο, ένα σύνολο logs και μία κατάσταση test ανά browser session. Στην παράλληλη λειτουργία, πολλά tests μοιράζονται αυτό το session, οπότε το dashboard του vendor δεν μπορεί να διαχωρίσει το βίντεο, τα logs ή την κατάσταση pass/fail ανά test. Το `userContexts` χρειάζεται επίσης το grid του vendor να υποστηρίζει το `browser.createUserContext` (και το `browser.removeUserContext` με το Mocha). Η παράλληλη λειτουργία δεν έχει δοκιμαστεί ακόμα σε κανέναν cloud vendor.

Συνιστούμε να αφήνετε την παράλληλη λειτουργία απενεργοποιημένη όταν εκτελείτε σε cloud vendor και να χρησιμοποιείτε το [`maxInstances`](./OrganizingTestSuites.md) για να εκτελείτε spec αρχεία παράλληλα. Για να την απενεργοποιήσετε, αφαιρέστε το `parallelMode` από τις επιλογές του framework. Αν αφαιρέσετε μόνο το `'wdio:experimentalBiDiCommands'`, τα tests εκτελούνται το ένα μετά το άλλο και κάθε εκτέλεση καταγράφει μια προειδοποίηση.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Προσθέστε το `'wdio:experimentalBiDiCommands': true` στο capability. Χωρίς αυτό, τα tests εκτελούνται το ένα μετά το άλλο. Με το Cucumber, το μήνυμα είναι `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Το session χρησιμοποιεί WebDriver Classic. Αφαιρέστε το `'wdio:enforceWebDriverClassic': true` από το capability ή χρησιμοποιήστε έναν browser και driver με υποστήριξη WebDriver BiDi. Με το Cucumber, το μήνυμα είναι `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Ο driver δεν μπορεί να δημιουργήσει user contexts. Χρησιμοποιήστε `parallelMode: 'contexts'` ή ενημερώστε τον browser και τον driver. Με το Cucumber, το μήνυμα είναι `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` ή `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

Το test κάλεσε ένα command από τα [Commands που προκαλούν σφάλμα στην παράλληλη λειτουργία](#commands-that-throw-in-parallel-mode). Χρησιμοποιήστε την εναλλακτική από τον πίνακα.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Αφαιρέστε το `mochaOpts.bail` ή το `mochaOpts.retries`, ή το `this.retries(n)` / `.retries(n)` του test που αναφέρει το σφάλμα, ή εκτελέστε το spec αρχείο χωρίς `parallelMode`. Για να επαναλάβετε ένα test στην παράλληλη λειτουργία, χρησιμοποιήστε τα [WebdriverIO retries](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Το spec αρχείο έχει `before()` ή `after()` hooks. Εκτελούνται για κάθε test. Μεταφέρετε τις ρυθμίσεις που πρέπει να εκτελούνται μόνο μία φορά στα `beforeSuite` / `afterSuite` στο `wdio.conf.ts`.

## Σχετικές σελίδες {#related-pages}

- [Οργάνωση σουιτών tests](./OrganizingTestSuites.md): εκτέλεση spec αρχείων παράλληλα με `maxInstances`
- [Sharding](./Sharding.md): διαχωρισμός της σουίτας σε πολλά μηχανήματα
- [Frameworks](./Frameworks.md): όλες οι επιλογές του Mocha και του Cucumber
- [Πρωτόκολλα αυτοματισμού](./AutomationProtocols.md): WebDriver BiDi και WebDriver Classic