---
id: nightwatch
title: Nightwatch DevTools
description: "Προσθέστε το περιβάλλον αποσφαλμάτωσης DevTools σε μια σουίτα δοκιμών Nightwatch χωρίς αλλαγές στις δοκιμές και ρυθμίστε screencasts, καταγραφή BiDi και λειτουργία trace."
---

Προσαρμογέας Nightwatch για το [WebdriverIO DevTools](https://github.com/webdriverio/devtools), για την αποσφαλμάτωση δοκιμών Nightwatch.js χωρίς να τις αλλάξετε. Προσφέρει ζωντανό πίνακα ελέγχου και αρχεία trace με δυνατότητα αναπαραγωγής, με το στιγμιότυπο οθόνης κάθε βήματος. Στους browsers περιλαμβάνει επίσης το DOM, τα αιτήματα δικτύου και την κονσόλα, ενώ στις native εφαρμογές Appium το δέντρο στοιχείων.

Για να βρείτε γιατί αποτυγχάνει μια δοκιμή, είτε στον υπολογιστή σας είτε μόνο στο CI, ακολουθήστε τον οδηγό [Αποσφαλμάτωση δοκιμών Nightwatch](/docs/devtools/debug-nightwatch-tests). Αυτή η σελίδα είναι η αναφορά για κάθε ρύθμιση και επιλογή.

## Εγκατάσταση {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Απαιτεί Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ και Nightwatch 3 ή νεότερο. Για το Cucumber, το `@cucumber/cucumber` πρέπει να είναι εγκατεστημένο στο έργο σας. Ο προσαρμογέας χρησιμοποιεί το δικό σας αντίγραφο και δεν ενσωματώνει κάποιο.

## Ρύθμιση {#setup}

### Τυπικό Nightwatch (σε στυλ mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Απαιτείται για την καταγραφή αιτημάτων δικτύου
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Εκτελέστε τις δοκιμές σας κανονικά. Το περιβάλλον DevTools ανοίγει αυτόματα σε νέο παράθυρο browser:

```bash
nightwatch
```

> Δεν χρειάζονται αλλαγές στα αρχεία δοκιμών σας.

Στη λειτουργία live η εκτέλεση παραμένει ανοιχτή αφού ολοκληρωθούν οι δοκιμές σας, ώστε να εξετάσετε τα αποτελέσματα. Κλείστε το παράθυρο DevTools για να την τερματίσετε. Εναλλακτικά, πατήστε Ctrl+C για έξοδο, αφήνοντας το παράθυρο ανοιχτό.

### Cucumber / BDD {#cucumber--bdd}

Εισαγάγετε το `cucumberHooksPath` μαζί με την κύρια εξαγωγή και περάστε το στην επιλογή `require` του Cucumber. Έτσι καταχωρούνται τα hooks σεναρίων `Before` / `After` και τα hooks βημάτων `BeforeStep` / `AfterStep`, που αντικατοπτρίζουν τη συμπεριφορά `beforeScenario` / `afterScenario` του WebdriverIO service. Ένα hook `After` που εκτελείται πριν από τον τερματισμό αποθηκεύει το trace κάθε σεναρίου όσο η συνεδρία του browser είναι ακόμη ενεργή.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- καταχώριση των hooks Cucumber του DevTools
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Επιλογές ρύθμισης {#configuration-options}

| Επιλογή | Τύπος | Προεπιλογή | Περιγραφή |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Θύρα για τον backend server του DevTools. Αυξάνεται αυτόματα αν είναι ήδη σε χρήση. |
| `hostname` | `string` | `'localhost'` | Hostname στο οποίο δεσμεύεται ο backend server. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Εγγραφή βίντεο `.webm` ανά συνεδρία, μόνο στη λειτουργία live. Στη λειτουργία trace χρησιμοποιήστε `filmstrip` / `video`. Δείτε το [Screencast](#screencast) παρακάτω. |
| `bidi` | `boolean` | `false` | Ενεργοποίηση καταγραφής WebDriver BiDi για την κονσόλα του browser, τις εξαιρέσεις JS και το δίκτυο. Απαιτεί `webSocketUrl: true` στα capabilities σας και chromedriver με υποστήριξη BiDi. Όταν είναι συνδεδεμένο, η διαδρομή δικτύου μέσω του Chrome perf-log ανά εντολή απενεργοποιείται, ώστε τα αιτήματα να μην εμφανίζονται διπλά. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | Το `live` ανοίγει το περιβάλλον DevTools. Το `trace` το παραλείπει και γράφει ένα φορητό artifact. Το [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) γράφει μόνο το manifest των artifacts, χωρίς trace. Δείτε το [Trace Mode](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Διάταξη του artifact trace. Ισχύει μόνο όταν `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ένα trace ανά συνεδρία / αρχείο spec / δοκιμή. Το `'test'` γράφει το καθένα στο `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Ισχύει μόνο όταν `mode: 'trace'`. Δείτε το [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Επιφύλαξη:** η διεπαφή BDD `describe/it` συμπτύσσεται σε ένα ενιαίο τμήμα σε επίπεδο συνεδρίας (δείτε το [Τμηματοποίηση ανά δοκιμή](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Ποια traces διατηρούνται. Συνδυάζεται με `traceGranularity: 'test'`. Ισχύει μόνο όταν `mode: 'trace'`. Αν οριστεί εκτός λειτουργίας trace, καταγράφεται προειδοποίηση. **Επιφύλαξη:** μόνο το `'retain-on-failure'` είναι αξιόπιστο στο Nightwatch. Οι υπόλοιπες πολιτικές που λαμβάνουν υπόψη τις επαναλήψεις υποβαθμίζονται σε αυτό, επειδή το `--retries` επανεκτελεί ένα testcase εσωτερικά χωρίς να ξαναενεργοποιεί τα hooks ανά δοκιμή του plugin. |
| `filmstrip` | `boolean` | `true` | Εγγραφή ενός πυκνού, συνεχούς filmstrip screencast μέσα στο trace. Έτσι ο trace player προσφέρει αναπαραγωγή με δυνατότητα κύλισης και όχι μόνο ένα καρέ ανά ενέργεια. Εκτελεί τον καταγραφέα screencast (σε λειτουργία polling στο Nightwatch) για τη συνεδρία. Ο καταγραφέας polling παραλείπει έναν κύκλο όσο μια εντολή ή μια καταγραφή ανά ενέργεια κατέχει τον driver. Όταν το νεότερο καρέ είναι παλαιότερο από τρία διαστήματα, κάνει polling ούτως ή άλλως. Έτσι το μεγαλύτερο κενό είναι περίπου τρία διαστήματα συν ένα στιγμιότυπο οθόνης, και ποτέ κατά τη διάρκεια κλικ, πληκτρολόγησης ή καταγραφής. Ο καταγραφέας κρατά επίσης το στιγμιότυπο οθόνης κάθε καταγραφής ανά ενέργεια ως καρέ, ώστε τα polls του να μην μπαίνουν στην ουρά μπροστά από τη δοκιμή. Ισχύει μόνο όταν `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Αποθήκευση των stylesheets και των γραμματοσειρών που χρησιμοποίησαν οι σελίδες, ώστε ο player να τα αναπαράγει από το αρχείο και όχι από τον ιστότοπο. Το `'none'` δεν αποθηκεύει τίποτα. Οι εικόνες αναπαράγονται πάντα από τον ιστότοπο. Ισχύει μόνο όταν `mode: 'trace'`. Δείτε το [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Στιγμιότυπο οθόνης ανά δοκιμή. Μόνο σε λειτουργία trace με `traceGranularity: 'test'`. **Μόνο παραγωγή**: το PNG γράφεται στον κατάλογο εξόδου του trace (και στο manifest όταν `emitArtifactsManifest: true`). Δεν επισυνάπτεται inline στο Allure (δείτε τη σημείωση παρακάτω). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Τμήμα βίντεο ανά δοκιμή, που διατηρείται σύμφωνα με τη δοθείσα πολιτική (π.χ. `'retain-on-failure'`). Μόνο σε λειτουργία trace με `traceGranularity: 'test'`. Μια τιμή διαφορετική από `off` ξεκινά η ίδια τον καταγραφέα screencast, οπότε **δεν** χρειάζεστε επιπλέον `filmstrip` ή `screencast.enabled`. **Μόνο παραγωγή**: το `.webm` γράφεται στον κατάλογο εξόδου του trace (και στο manifest όταν `emitArtifactsManifest: true`). Δεν επισυνάπτεται inline στο Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Εγγραφή του manifest `devtools-artifacts-<sessionId>.json` δίπλα στο trace. Είναι το γενικό ευρετήριο που διαβάζουν οι reporters και το CI για να εντοπίσουν τα παραγόμενα artifacts. **Προαιρετικό για το Nightwatch**: δεν υπάρχει ζωντανό σήμα Allure για αυτόματο εντοπισμό, οπότε, σε αντίθεση με το WDIO/Selenium, δεν ενεργοποιείται ποτέ αυτόματα. Ισχύει μόνο όταν `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Καταγραφή των assertions ως γραμμές ενεργειών στο trace. Περιλαμβάνει το `node:assert` και τα native `browser.assert`/`browser.verify`, μαζί με τους αρνητικούς matchers `.not.*`. Ορίστε `false` για απενεργοποίηση. |
| `recordOrder` | `boolean` | `false` | Καταγράφει τη σειρά με την οποία κάθε σελίδα έλαβε τις απαντήσεις `fetch`/XHR, τους timers, τα animation frames και τα input events, καθώς και τη θέση κάθε εντολής μέσα σε αυτή τη σειρά (μία επιπλέον κλήση στη σελίδα ανά εντολή). Η καταγραφή φυλάσσεται μαζί με μια διατηρημένη δοκιμή και στα αρχεία trace. Έπειτα, το Replay network αναπαράγει με αυτή τη σειρά. Δείτε το [Καταγραφή της σειράς των γεγονότων της σελίδας](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Αντικαθιστά την τιμή των πεδίων κωδικού με `••••` στη σελίδα που αναπαράγεται. Επίσης αποκρύπτει ό,τι πληκτρολογήθηκε σε αυτά, καθώς και τις τιμές των headers `Authorization`, `Proxy-Authorization`, `Cookie` και `Set-Cookie`, από τις γραμμές εντολών, το δίκτυο, την κονσόλα και το trace, τόσο στη λειτουργία live όσο και στη λειτουργία trace. Το `false` απενεργοποιεί και τα δύο ([δείτε Απόκρυψη κωδικών](/docs/devtools/dashboard#password-masking) και [Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Αποκρύπτει επίσης στη σελίδα που αναπαράγεται το κείμενο και την τιμή κάθε στοιχείου που ταιριάζει με αυτούς τους CSS selectors, καθώς και ό,τι περιέχει. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Τιμές που αντικαθίστανται με `••••` σε ό,τι λαμβάνουν ο πίνακας ελέγχου και το trace: γραμμές εντολών, κονσόλα, δίκτυο, DOM, πηγές. Αυτό ισχύει επιπλέον των πληκτρολογημένων κωδικών που αποκρύπτει το `maskInputs`. Το `{ env: 'NAME' }` διαβάζει την τιμή από εκείνη τη μεταβλητή κατά την εκκίνηση. Μια τιμή κάτω των 4 χαρακτήρων αγνοείται με προειδοποίηση ([δείτε Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction)) |

> **Η inline επισύναψη στο Allure δεν υποστηρίζεται για το Nightwatch.** Ο επίσημος reporter `nightwatch-allure` λειτουργεί εκ των υστέρων (δεν υπάρχει API ζωντανής επισύναψης), και το `attachment()` του `allure-js-commons` δεν κάνει τίποτα σε μια εκτέλεση Nightwatch. Επομένως τα artifacts `screenshot` / `video` *παράγονται* στον κατάλογο εξόδου του trace (αρχεία, καθώς και το manifest των artifacts όταν `emitArtifactsManifest: true`), αλλά δεν επισυνάπτονται σε δοκιμή Allure. Η τμηματοποίηση ανά δοκιμή, και συνεπώς αυτά τα artifacts, έχει νόημα για τις διεπαφές Cucumber και exports-object. Η διεπαφή BDD `describe/it` συμπτύσσεται σε επίπεδο συνεδρίας, οπότε εκεί η πύλη ανά δοκιμή δεν κάνει τίποτα.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Εγγράψτε ένα συνεχές βίντεο `.webm` της συνεδρίας του browser. Κάθε συνεδρία WebDriver έχει τη δική της εγγραφή. Ένα `browser.end()` στη μέση της εκτέλεσης, ή ο τερματισμός του browser ανά σενάριο στο Cucumber, ολοκληρώνει το τρέχον βίντεο και ξεκινά ένα νέο για την επόμενη συνεδρία. Η τελευταία εγγραφή ολοκληρώνεται στο hook `after()` του Nightwatch. Κάθε εγγραφή μπορεί να επιλεγεί από το αναπτυσσόμενο μενού της καρτέλας Screencast.

**Μόνο λειτουργία polling.** Το Nightwatch δεν εκθέτει σταθερή διέξοδο CDP, όπως κάνουν το WebdriverIO (`browser.getPuppeteer()`) και το Selenium (`driver.createCDPConnection`). Γι' αυτό το screencast καταγράφει καρέ ζητώντας στιγμιότυπο οθόνης WebDriver σε σταθερό διάστημα. Το αίτημα περνά απευθείας μέσω του HTTP transport του WebDriver, παρακάμπτοντας την ουρά εντολών του Nightwatch, οπότε δεν περιμένει ποτέ πίσω από τις εντολές της δοκιμής σας. Λειτουργεί σε κάθε browser που υποστηρίζει το Nightwatch.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Επιλογή | Τύπος | Προεπιλογή | Σημειώσεις |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Κεντρικός διακόπτης. |
| `pollIntervalMs` | `number` | `200` | Διάστημα στιγμιοτύπων οθόνης (ms). Μικρότερη τιμή σημαίνει πιο ομαλό βίντεο αλλά περισσότερα round-trips WebDriver. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Μορφή pixel ανά καρέ που δίνεται στον κωδικοποιητή ffmpeg πριν από το τελικό mux σε `.webm`. Στη λειτουργία polling τα αρχικά στιγμιότυπα οθόνης καταγράφονται πάντα ως PNG. Άρα αυτή η επιλογή **δεν** αλλάζει την καταγραφή, μόνο τη μορφή που λαμβάνει ο κωδικοποιητής ανά καρέ. |
| `maxBufferFrames` | `number` | `2000` | Όριο καρέ που κρατούνται στη μνήμη. Πέρα από αυτό, ο buffer αραιώνεται επί τόπου, διατηρώντας το πρώτο και το τελευταίο καρέ. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Επιλογές μόνο για CDP, αγνοούνται στη λειτουργία polling. Αναφέρονται για συμβατότητα σχήματος με τους προσαρμογείς WDIO/Selenium. |

**Προαπαιτούμενα:** το `fluent-ffmpeg` (ήδη εξάρτηση χρόνου εκτέλεσης του πακέτου) και το εκτελέσιμο `ffmpeg` στο PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Χωρίς ffmpeg ο καταγραφέας εκτελείται κανονικά, αλλά το βήμα κωδικοποίησης καταγράφει μια προειδοποίηση και δεν γράφει το αρχείο.

**Έξοδος:** το `nightwatch-video-<sessionId>.webm` γράφεται σε φάκελο `test-results/` δίπλα στο αρχείο δοκιμής που μόλις εκτελέστηκε. Αν αυτό δεν είναι δυνατό, χρησιμοποιείται ο κατάλογος του `nightwatch.conf.*` και έπειτα το `process.cwd()`. Οι κατάλογοι κάτω από το `node_modules/` παραλείπονται. Αν ο επιλεγμένος κατάλογος δεν είναι εγγράψιμος, το αρχείο πηγαίνει στον προσωρινό κατάλογο του λειτουργικού συστήματος. Η πλήρης διαδρομή εμφανίζεται στη γραμμή καταγραφής του Nightwatch `📹 Screencast video: <path>`. Το βίντεο μεταδίδεται επίσης στην καρτέλα Screencast του πίνακα ελέγχου.

Για την πλήρη αναφορά της λειτουργίας screencast (υποστήριξη browsers, διαδρομές εξόδου και στους τρεις προσαρμογείς), δείτε τη [σελίδα Screencast](/docs/devtools/wdio/screencast).

## Καταγραφή BiDi (προαιρετική) {#bidi-capture-opt-in}

Ενεργοποιήστε την καταγραφή WebDriver BiDi για μηνύματα κονσόλας του browser, εξαιρέσεις JS και αιτήματα δικτύου. Είναι ισοδύναμη με τη διαδρομή που χρησιμοποιεί το selenium-devtools, αφού και οι δύο προσαρμογείς μοιράζονται την ίδια λογική σύνδεσης στο `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Χρειάζεστε επίσης `webSocketUrl: true` στα capabilities σας, ώστε ο chromedriver να εκθέτει πράγματι το κανάλι BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← ενεργοποιεί το BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Όταν το BiDi είναι συνδεδεμένο, η διαδρομή καταγραφής δικτύου μέσω του performance log του Chrome ανά εντολή απενεργοποιείται, ώστε τα αιτήματα να μην εμφανίζονται δύο φορές στον πίνακα ελέγχου.

Μια κλήση `fetch` / `XMLHttpRequest` της σελίδας εμφανίζεται μία φορά. Η γραμμή BiDi της έχει το timing και τα headers του driver, καθώς και τα σώματα αιτήματος και απόκρισης που διάβασε το patch της ίδιας της σελίδας, τα οποία το BiDi δεν αναφέρει. Σε μια κλήση με ανακατεύθυνση, το σώμα του αιτήματος μπαίνει στη γραμμή με την οποία στάλθηκε και το σώμα της απόκρισης στη γραμμή της σελίδας όπου κατέληξε. Η γραμμή μιας φόρτωσης σελίδας ή υποβολής φόρμας περιέχει επίσης το HTML με το οποίο απαντήθηκε, που διαβάζεται από τον browser μέσω ενός data collector του WebDriver BiDi.

Αν λείπει το `webSocketUrl` ή η έκδοση του chromedriver δεν εκθέτει BiDi, η σύνδεση καταγράφει μια προειδοποίηση και η εναλλακτική μέσω perf-log συνεχίζει να λειτουργεί. Ο εγχεόμενος collector καταγράφει επίσης κάθε αίτημα, από δύο πηγές της ίδιας της σελίδας:

- Μια κλήση `fetch` / `XMLHttpRequest` περνά από το patch του και περιλαμβάνει μέθοδο, headers, κατάσταση και σώμα.
- Κάθε άλλη φόρτωση προέρχεται από τον buffer Resource Timing της σελίδας, με το timing και το μέγεθός της.

Στο Chrome, το performance log αναβαθμίζει έπειτα επί τόπου αυτές τις γραμμές Resource Timing με headers και κατάσταση. Στο Safari, ή σε οποιαδήποτε συνεδρία εξυπηρετεί το Appium, παραμένουν όπως τις είδε η σελίδα, χωρίς headers ή σώματα, και στο Safari χωρίς κατάσταση. Δείτε το [Network Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Ορίστε `webSocketUrl: true` ακόμη και χωρίς `bidi: true`.** Με αυτό, ο προσαρμογέας καταχωρεί τον collector της σελίδας στην αρχή του εγγράφου σε κάθε σελίδα, ώστε το DOM time-travel να παραμένει ακριβές σε όλες τις πλοηγήσεις. Χωρίς αυτό, ο προσαρμογέας εγχέει τον collector μετά από κάθε πλοήγηση, κάτι που μπορεί να χάσει τις πρώτες στιγμές μιας νέας σελίδας.

## Άμεσες αναγνώσεις WebDriver και απομακρυσμένα grids {#direct-webdriver-reads-and-remote-grids}

Ορισμένες αναγνώσεις του plugin πηγαίνουν απευθείας στον driver μέσω του HTTP transport του WebDriver, αντί για την ουρά εντολών του Nightwatch:

- οι έλεγχοι και οι αναγνώσεις του collector της σελίδας
- οι έλεγχοι στιγμιοτύπων και τα στιγμιότυπα οθόνης ανά ενέργεια
- τα στιγμιότυπα οθόνης του screencast
- σε συνεδρία χωρίς BiDi, το performance log του Chrome

Μια εντολή που εκδίδεται μέσω της ουράς ενώ εκτελείται μια εντολή δοκιμής θα γινόταν μέρος εκείνης της εντολής. Έτσι το `await` της θα επέστρεφε πριν αυτή ολοκληρωθεί. Γι' αυτό αυτές οι αναγνώσεις δεν μπαίνουν ποτέ στην ουρά και δεν διακόπτουν ποτέ πρόωρα μια εντολή δοκιμής.

Χρησιμοποιούν τη σύνδεση με την οποία είναι ρυθμισμένο το ίδιο το Nightwatch. Χρησιμοποιείται https όταν έχει οριστεί το `webdriver.ssl`, ή όταν δεν έχει οριστεί και η θύρα είναι 443. Η βασική αυθεντικοποίηση προέρχεται από τα `webdriver.username` και `webdriver.access_key`. Επομένως, ένα απομακρυσμένο grid σε https ή με διαπιστευτήρια δεν χρειάζεται επιπλέον ρύθμιση για το plugin.

## Λειτουργία trace {#trace-mode}

Διαδρομή καταγραφής χωρίς γραφικό περιβάλλον: δεν ανοίγει παράθυρο DevTools. Στο τέλος της συνεδρίας ο προσαρμογέας γράφει ένα φορητό `trace-<sessionId>.zip` (ή κατάλογο) σε φάκελο `test-results/`, δίπλα στον κατάλογο της δοκιμής ή των ρυθμίσεων. Το artifact έχει το ίδιο σχήμα με το artifact trace του WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // προαιρετικό· προεπιλογή 'zip'
})
```

### Κοκκομετρία και Cucumber {#granularity-and-cucumber}

Το `traceGranularity` καθορίζει τι καλύπτει ένα artifact: `'session'` (προεπιλογή), `'spec'` ή `'test'`.

Το Nightwatch τερματίζει τον browser μετά από κάθε σενάριο Cucumber. Ένα trace `'session'` καλύπτει όλη την εκτέλεση σε ένα zip, με κάθε σενάριο ένθετο κάτω από το feature του. Το `'test'` γράφει ένα zip ανά σενάριο στον δικό του φάκελο. Αυτή είναι η συνιστώμενη επιλογή για το Cucumber: παράγει μικρότερα artifacts και είναι η κοκκομετρία στην οποία βασίζεται η διατήρηση μέσω `tracePolicy`.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // ένα trace ανά σενάριο Cucumber
})
```

Στη διεπαφή BDD `describe/it`, το `'test'` συμπτύσσεται σε ένα ενιαίο τμήμα σε επίπεδο συνεδρίας. Αυτό συμβαίνει επειδή το Nightwatch εκτελεί κάθε `it()` εσωτερικά και ενεργοποιεί το hook ανά δοκιμή του plugin μόνο μία φορά ανά module. Το δέντρο ενεργειών εξακολουθεί να εμφανίζει κάθε `it` ως ξεχωριστή ομάδα.

Στη λειτουργία trace παραλείπονται η δέσμευση θύρας του backend και το παράθυρο του περιβάλλοντος. Το `screencast.enabled` αγνοείται, με προειδοποίηση όταν τίποτε άλλο δεν χρειάζεται τον καταγραφέα. Αντί γι' αυτό, η λειτουργία trace καταγράφει από προεπιλογή το πυκνό `filmstrip`. Τα πεδία ρύθμισης του screencast (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) εξακολουθούν να ισχύουν για αυτόν τον καταγραφέα. Για την πλήρη αναφορά της λειτουργίας (περιεχόμενα artifact, viewer, δοκιμές σε κινητά, πότε να επιλέξετε `zip` ή `ndjson-directory`), δείτε τη [σελίδα Trace Mode](/docs/devtools/wdio/trace-mode).

Με `DEVTOOLS_CAPTURE_TIMING=1` σε εκτέλεση λειτουργίας trace, χρονομετρείται κάθε καταγραφή ανά ενέργεια. Όταν γραφτεί το trace, η εκτέλεση τυπώνει έναν πίνακα ανά έλεγχο στο stderr και προσθέτει τις ακατέργαστες εγγραφές στο `capture-timing-<pid>.ndjson` δίπλα στο trace. Η λειτουργία αυτή μόνο μετράει. Δείτε το [Μέτρηση κόστους καταγραφής](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Το Nightwatch μοιράζεται την ίδια διοχέτευση trace με τους προσαρμογείς WebdriverIO και Selenium, οπότε το σχήμα του artifact είναι πανομοιότυπο ανεξάρτητα από τον προσαρμογέα που το παρήγαγε. Ένα trace Nightwatch περιέχει την πλήρη καταγραφή ανά ενέργεια:

- ένα στιγμιότυπο οθόνης
- το στιγμιότυπο του δέντρου προσβασιμότητας με εσοχές βάθους
- τη λίστα αλληλεπιδράσιμων στοιχείων
- τη μεταγραφή σε Markdown

Έτσι ανοίγει στον player `show-trace` με DOM/snapshot time-travel, τις καρτέλες **A11y**, **Transcript** και **Errors** (αποτυχίες με μετάβαση στον πηγαίο κώδικα), την επικάλυψη στοιχείων pick-locator και, για το Cucumber, ένθεση **Feature → Scenario**. Τα βήματα παρακολουθούνται στον ζωντανό πίνακα ελέγχου, αλλά δεν είναι ακόμη ένθετα ως δικές τους ομάδες στο trace. Οι αντιγραμμένοι locators προτιμούν απλό CSS, που το Nightwatch διαβάζει από προεπιλογή. Μόνο όταν δεν υπάρχει μοναδικός CSS selector ο player σας δίνει XPath, με τη σημείωση `useXpath()` / `locateStrategy: 'xpath'`.

Ανοίξτε ένα trace με το εκτελέσιμο `show-trace`, που περιλαμβάνεται στο `@wdio/nightwatch-devtools` (χωρίς επιπλέον εξάρτηση):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # σε έργο που εγκαθιστά τον προσαρμογέα
npx show-trace test-results/                        # ένας φάκελος με zips ανά δοκιμή, ταξινομημένα ανά δοκιμή
pnpm show-trace test-results/trace-<sessionId>.zip  # από το monorepo του devtools
```

Δείτε τη σελίδα [Trace Player](/docs/devtools/trace-player) για τον πλήρη οδηγό και τις συντομεύσεις πληκτρολογίου.

Για να ανοίξετε ένα trace χωρίς να εγκαταστήσετε τίποτα, ή για να μοιραστείτε σύνδεσμο προς αυτό, χρησιμοποιήστε τον [φιλοξενούμενο player](/docs/devtools/trace-player#hosted-player) στο [trace.webdriver.io](https://trace.webdriver.io). Αναλύει το zip στην καρτέλα του browser σας χωρίς να ανεβάζει τίποτα. Μπορεί επίσης να ανοίξει ένα zip από URL με `?trace=<url>`, και ένας [σύνδεσμος](/docs/devtools/trace-player#links) μπορεί να ορίζει την ενέργεια και την καρτέλα που θα ανοίξουν.

### Τμηματοποίηση ανά δοκιμή & η επιφύλαξη για το BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Οι επιλογές ανά δοκιμή χρειάζονται ένα hook ανά δοκιμή για να αποκόψουν το τμήμα κάθε δοκιμής. Πρόκειται για το `traceGranularity: 'test'` και τις επιλογές `tracePolicy`, `screenshot` και `video` που συνδυάζονται με αυτό.

- Η διεπαφή **exports-object (σε στυλ mocha)** και το **Cucumber** (hooks ανά σενάριο) εκθέτουν τέτοιο hook, οπότε έχουν πραγματική τμηματοποίηση ανά δοκιμή.
- Η διεπαφή **BDD `describe/it`** αποτελεί την εξαίρεση. Το Nightwatch εκτελεί κάθε `it()` εσωτερικά και ενεργοποιεί το hook ανά δοκιμή του plugin μόνο μία φορά ανά module. Έτσι το `traceGranularity: 'test'` συμπτύσσεται σε ένα ενιαίο τμήμα **σε επίπεδο συνεδρίας**, συνδεδεμένο με την πρώτη δοκιμή.

Το manifest των artifacts εξακολουθεί να αναφέρει κάθε testcase με τη σωστή κατάστασή του. Μόνο η αντιστοίχιση τμημάτων/artifacts ανά δοκιμή συμπτύσσεται. Τα traces σε επίπεδο συνεδρίας και spec δεν επηρεάζονται.

## Παραδείγματα {#examples}

Λειτουργικά παραδείγματα βρίσκονται στον κατάλογο `examples/` στο ανώτερο επίπεδο του αποθετηρίου. Κάντε build το workspace μία φορά (`pnpm install && pnpm build`) και έπειτα εκτελέστε από τη ρίζα του αποθετηρίου:

| Κατάλογος | Runner | Εντολή |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (λειτουργία trace από προεπιλογή· `DEVTOOLS_MODE=live` για το περιβάλλον) | `pnpm demo:nightwatch` (το `pnpm demo:nightwatch:retry` προσθέτει `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (εφαρμογή Clock σε Android· Settings σε iOS με `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Κινητά (Appium) {#mobile-appium}

Οι συνεδρίες Appium καταγράφονται στις λειτουργίες live και trace. Για τη ρύθμιση:

- Δηλώστε το Appium κάτω από το `selenium` με `use_appium: true`, `start_process: false` και `default_path_prefix: ''`.
- Για native εφαρμογή ορίστε `browserName: null`. Διαφορετικά το Nightwatch συμπληρώνει Firefox και ο προσαρμογέας αντιμετωπίζει τη συνεδρία σαν να έχει ιστοσελίδα.
- Αφήστε το `bidi` απενεργοποιημένο, αφού το Appium δεν εξυπηρετεί BiDi.

Το δίκτυο μιας native εφαρμογής καταγράφεται όταν το `desiredCapabilities` ορίζει `'appium:intercept': true` και το Appium εκτελεί το plugin appium-interceptor. Δείτε το [Δίκτυο native εφαρμογής](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Οι native συνεδρίες καταγράφουν εντολές, στιγμιότυπα οθόνης και δεδομένα στοιχείων από το δέντρο XML της πλατφόρμας, χωρίς DOM. Στη λειτουργία trace, η λίστα στοιχείων και το δέντρο προσβασιμότητας κάθε ενέργειας δημιουργούνται από τον πηγαίο κώδικα σελίδας της εφαρμογής. Αυτός διαβάζεται μαζί με το στιγμιότυπο οθόνης και στο iOS αποτελεί το μεγαλύτερο μέρος του κόστους καταγραφής. Το webview μιας υβριδικής εφαρμογής καταγράφεται σαν να ήταν ακόμη native. Δοκιμάστε το με `pnpm demo:nightwatch:mobile`, εκτελώντας το από τη ρίζα ενός checkout του αποθετηρίου devtools στο οποίο έχει γίνει build (βήματα ρύθμισης στο [Εκτέλεση παραδείγματος](/docs/devtools/mobile#running-an-example)). Δείτε τη [σελίδα Δοκιμών σε κινητά](/docs/devtools/mobile) για την πλήρη αναφορά για κινητά.

## Δυνατότητες {#features}

Ο προσαρμογέας Nightwatch παρέχει την ίδια εμπειρία περιβάλλοντος DevTools με το WebdriverIO. Κάθε δυνατότητα παρακάτω καταγράφεται αυτόματα με τη βασική ρύθμιση `globals: nightwatchDevtools({ port: 3000 })`, χωρίς ρύθμιση ανά δυνατότητα. Η μόνη εξαίρεση είναι τα logs δικτύου, που χρειάζονται επιπλέον `'goog:loggingPrefs': { performance: 'ALL' }`, όπως φαίνεται στη [Ρύθμιση](#setup). Οι σύνδεσμοι οδηγούν στην πλήρη αναφορά κάθε δυνατότητας.

- **[Διαδραστική επανεκτέλεση & οπτικοποίηση δοκιμών](/docs/devtools/wdio/interactive-test-rerunning)** - Ζωντανές προεπισκοπήσεις browser, στιγμιότυπα οθόνης ανά εντολή και επανεκτέλεση δοκιμής/σουίτας με ένα κλικ
- **[Διατήρηση & επανεκτέλεση (σύγκριση)](/docs/devtools/wdio/preserve-and-rerun)** - Αποθηκεύστε στιγμιότυπο μιας δοκιμής που αποτυγχάνει, επανεκτελέστε την και συγκρίνετε τις δύο εκτελέσεις δίπλα-δίπλα. Οι επανεκτελέσεις στο Nightwatch ξανατρέχουν τις ρυθμίσεις σας με ορισμένο το `DEVTOOLS_RERUN_LABEL` και φιλτράρουν μέχρι εκείνη τη δοκιμή. Χρειάζονται ένα `nightwatch.conf.*` που μπορεί να εντοπιστεί. Χωρίς αυτό, το plugin εμφανίζει προειδοποίηση και η επανεκτέλεση δεν είναι διαθέσιμη
- **[Υποστήριξη πολλαπλών frameworks](/docs/devtools/wdio/multi-framework-support)** - Τυπικοί runners (σε στυλ mocha) και Cucumber/BDD
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Καταγραφή και εξέταση της εξόδου κονσόλας του browser (σε πραγματικό χρόνο με `bidi: true`)
- **[Network Logs](/docs/devtools/wdio/network-logs)** - Παρακολούθηση κλήσεων API και δραστηριότητας δικτύου
- **[Μεταδεδομένα](/docs/devtools/wdio/metadata)** - Capabilities συνεδρίας, περιβάλλον και χρονισμοί ανά συνεδρία browser
- **[TestLens](/docs/devtools/wdio/testlens)** - Μετάβαση από οποιαδήποτε εντολή στη γραμμή κώδικα που την προκάλεσε
- **[Screencast συνεδρίας](/docs/devtools/wdio/screencast)** - Συνεχής εγγραφή `.webm` της συνεδρίας του browser
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Καταγραφή χωρίς γραφικό περιβάλλον που παράγει ένα φορητό `trace.zip` (χωρίς παράθυρο περιβάλλοντος)

Το screencast είναι η μόνη δυνατότητα με δικές της επιλογές (πλήρης λίστα στο [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Περιορισμοί {#limitations}

Το Nightwatch δεν παρέχει το ίδιο βάθος hooks framework με το WebdriverIO, οπότε υπάρχουν ορισμένες διαφορές σε σχέση με το WDIO DevTools service:

| Περιορισμός | Λεπτομέρεια |
|-----------|--------|
| Χωρίς native hooks εντολών | Το Nightwatch δεν έχει hook `beforeCommand` / `afterCommand`. Οι εντολές υποκλέπτονται μέσω ενός proxy wrapper του browser. |
| Περιορισμένο πλαίσιο δοκιμής | Το `browser.currentTest` παρέχει λιγότερα μεταδεδομένα από το πλαίσιο του WDIO runner. Τα ονόματα δοκιμών και οι διαδρομές αρχείων απαιτούν πρόσθετες ευρετικές μεθόδους. |
| Επίπεδη ένθεση σουιτών | Το Nightwatch δεν υποστηρίζει εγγενώς πολλαπλά ένθετα μπλοκ `describe`. Το plugin αναφέρει το πολύ δύο επίπεδα. |
| Καθυστερημένη διαθεσιμότητα αποτελεσμάτων | Τα αποτελέσματα δοκιμών οριστικοποιούνται μόνο στο `afterEach` και δεν είναι διαθέσιμα κατά τη διάρκεια της δοκιμής. |
| Screencast μόνο σε λειτουργία polling | Σε αντίθεση με το WDIO (CDP push μέσω `browser.getPuppeteer()`) και το Selenium (CDP push μέσω `driver.createCDPConnection`), το Nightwatch δεν διαθέτει σταθερή διέξοδο CDP. Γι' αυτό τα καρέ καταγράφονται με polling στο endpoint στιγμιοτύπων οθόνης του WebDriver. Λειτουργεί σε κάθε browser που υποστηρίζει το Nightwatch, με μικρό κόστος ανά καρέ ανάλογο του διαστήματος polling. |
| Τμηματοποίηση trace ανά δοκιμή (BDD `describe/it`) | Η διεπαφή BDD ενεργοποιεί το hook ανά δοκιμή του plugin μία φορά ανά module, οπότε το `traceGranularity: 'test'` συμπτύσσεται σε ένα τμήμα σε επίπεδο συνεδρίας. Οι διεπαφές exports-object (σε στυλ mocha) και Cucumber έχουν πραγματική τμηματοποίηση ανά δοκιμή. Δείτε το [Τμηματοποίηση ανά δοκιμή](#per-test-slicing--the-bdd-describeit-caveat). |
| Διατήρηση με βάση τις επαναλήψεις | Μόνο το `tracePolicy: 'retain-on-failure'` είναι αξιόπιστο. Οι υπόλοιπες πολιτικές που λαμβάνουν υπόψη τις επαναλήψεις υποβαθμίζονται σε αυτό. |
| Οι αναμονές στοιχείων δεν δείχνουν polls | Μια αναμονή `waitForElement*` είναι μία γραμμή χωρίς τίποτα ένθετο κάτω από αυτήν. Το Nightwatch κάνει polling για το στοιχείο μέσω του δικού του transport, το οποίο το plugin δεν βλέπει. Μια γραμμή `waitUntil` περιέχει ένθετες τις εντολές που εξέδωσε η συνθήκη της. Δείτε το [Αναμονές](/docs/devtools/wdio/trace-mode#waits). |
| Μια αναμονή που δεν εκτελέστηκε ποτέ εμφανίζεται ως αποτυχημένη γραμμή | Το Nightwatch βάζει όλες τις εντολές στην ουρά από την αρχή, οπότε μια αναμονή πίσω από ένα `assert` που αποτυγχάνει δεν εκτελείται ποτέ. Η γραμμή της κλείνει στο τέλος της δοκιμής ως αποτυχημένη, με την ένδειξη "did not run", αντί να φαίνεται ότι πέτυχε. |
| Artifacts trace μόνο παραγωγής | Τα αρχεία `screenshot` / `video` ανά δοκιμή γράφονται στον κατάλογο εξόδου του trace (και στο manifest όταν `emitArtifactsManifest: true`), αλλά δεν επισυνάπτονται inline στο Allure, αφού το Nightwatch δεν έχει API ζωντανής επισύναψης στο Allure. |

Συνολικά, η ισοτιμία δυνατοτήτων με το WebdriverIO DevTools service είναι περίπου **80-90%**.