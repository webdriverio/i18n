---
id: wdio
title: WebDriverIO DevTools
description: "Εγκαταστήστε και διαμορφώστε την υπηρεσία WebdriverIO DevTools για αποσφαλμάτωση δοκιμών με αναπαραγωγή DOM, στιγμιότυπα οθόνης, καταγραφή δικτύου και κονσόλας και screencasts."
---

Μια υπηρεσία WebdriverIO για την αποσφαλμάτωση δοκιμών WebdriverIO: ένας ζωντανός πίνακας ελέγχου (dashboard) και αρχεία trace με δυνατότητα αναπαραγωγής, με το στιγμιότυπο οθόνης κάθε βήματος, καθώς και το DOM, τα αιτήματα δικτύου και την κονσόλα στους browsers, ή το δέντρο στοιχείων σε native εφαρμογές Appium. Επίσης καταγράφει ένα screencast κάθε συνεδρίας και επανεκτελεί μεμονωμένη δοκιμή από τον πίνακα ελέγχου.

## Εγκατάσταση {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Απαιτεί Node.js 22.23.4+, 24.22.1+ ή 26.15.1+, καθώς και WebdriverIO v9.

## Χρήση {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Απαιτεί συνεδρία browser με WebDriver BiDi (Chrome 114+, Firefox 130+), το οποίο το WebdriverIO ενεργοποιεί αυτόματα. Οι συνεδρίες Appium παραλείπουν την καταγραφή σελίδας που το χρειάζεται· ορίστε `'wdio:enforceWebDriverClassic': true` σε ένα μπλοκ capability του Appium (δείτε [Mobile Testing](/docs/devtools/mobile)).

## Επιλογές υπηρεσίας {#service-options}

```ts
services: [['devtools', options]]
```

| Επιλογή | Τύπος | Προεπιλογή | Περιγραφή |
|---|---|---|---|
| `port` | `number` | `3000` (χρησιμοποιείται ελεύθερη θύρα αν είναι κατειλημμένη) | Θύρα στην οποία ακούει ο διακομιστής του DevTools UI |
| `hostname` | `string` | `'localhost'` | Hostname στο οποίο δεσμεύεται ο διακομιστής του DevTools UI |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities που χρησιμοποιούνται για το άνοιγμα του παραθύρου του DevTools UI |
| `warmReruns` | `boolean` | `true` | Εκτελεί τις επανεκτελέσεις του πίνακα ελέγχου σε συνεδρία browser που παραμένει ανοιχτή για κάθε αρχείο spec ([δείτε Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Βιντεοσκόπηση συνεδρίας ([δείτε Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | Το `live` ανοίγει το DevTools UI· το `trace` το παραλείπει και γράφει αντ' αυτού ένα φορητό artifact· το [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) γράφει μόνο το manifest των artifacts, για την αποστολή στο OpenTelemetry ([δείτε Trace Mode](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Διάταξη του trace artifact — ενιαίο αρχείο συμπίεσης έναντι αποσυμπιεσμένου καταλόγου. Ισχύει μόνο όταν `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ένα trace ανά συνεδρία / αρχείο spec / δοκιμή. Το `'test'` γράφει το καθένα στο `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Ισχύει μόνο όταν `mode: 'trace'` ([δείτε Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Ποια traces διατηρούνται. Συνδυάζεται με `traceGranularity: 'test'`. Ισχύει μόνο όταν `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Καταγράφει ένα πυκνό, συνεχές filmstrip screencast *μέσα* στο trace για ομαλή αναπαραγωγή με δυνατότητα κύλισης στον player: πυκνά καρέ δίπλα στα καρέ ανά ενέργεια, αραιωμένα και με διευθυνσιοδότηση βάσει περιεχομένου κατά την εξαγωγή. Εκτελεί τον καταγραφέα screencast (CDP push στο Chrome, polling αλλού). Ο καταγραφέας polling παραλείπει ένα tick όσο μια εντολή ή μια καταγραφή ανά ενέργεια κρατά τον driver (μόλις το νεότερο καρέ είναι τριών διαστημάτων παλιό κάνει polling ούτως ή άλλως, οπότε το μεγαλύτερο κενό είναι περίπου τρία διαστήματα συν ένα στιγμιότυπο οθόνης· ποτέ κατά τη διάρκεια κλικ, πληκτρολόγησης ή καταγραφής), και διατηρεί το στιγμιότυπο οθόνης κάθε καταγραφής ανά ενέργεια ως καρέ, ώστε τα polls του να μην μπαίνουν σε ουρά μπροστά από τη δοκιμή. Ισχύει μόνο όταν `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Αποθηκεύει τα stylesheets και τις γραμματοσειρές που χρησιμοποίησαν οι σελίδες, ώστε ο player να τα αναπαράγει από το αρχείο και όχι από τον ιστότοπο· το `'none'` δεν αποθηκεύει τίποτα. Οι εικόνες αναπαράγονται πάντα από τον ιστότοπο. Ισχύει μόνο όταν `mode: 'trace'` ([δείτε Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Στιγμιότυπο οθόνης ανά δοκιμή, επισυναπτόμενο inline στο Allure (`image/png`). Απαιτεί `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Βίντεο screencast ανά δοκιμή, που διατηρείται σύμφωνα με τη δοθείσα πολιτική και επισυνάπτεται inline στο Allure (`video/webm`). Απαιτεί `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Γράφει το `devtools-artifacts-<sessionId>.json` — ένα γενικό ευρετήριο κάθε παραγόμενου artifact μαζί με την κατάσταση κάθε δοκιμής, για reporters/CI. Ενεργοποιείται αυτόματα όταν το `@wdio/allure-reporter` υπάρχει στη διαμόρφωση, και ενεργοποιείται υποχρεωτικά από το `otel`. Αγνοείται σε live mode· το telemetry mode το γράφει πάντα |
| `captureAssertions` | `boolean` | `true` | Καταγράφει τους ελέγχους (assertions) ως γραμμές ενεργειών του trace — `node:assert` καθώς και matchers `expect(...)` που περνούν/αποτυγχάνουν. Ορίστε `false` για απενεργοποίηση |
| `recordOrder` | `boolean` | `false` | Καταγράφει τη σειρά με την οποία κάθε σελίδα είδε τις απαντήσεις `fetch`/XHR, τους timers, τα animation frames και τα input events, καθώς και πού έπεσε κάθε εντολή μέσα σε αυτή (μία επιπλέον κλήση σελίδας ανά εντολή), που διατηρείται με μια διατηρημένη δοκιμή και στα αρχεία trace· το Replay network στη συνέχεια αναπαράγει με αυτή τη σειρά ([δείτε Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Αντικαθιστά την τιμή των πεδίων κωδικού πρόσβασης με `••••` στην αναπαραγόμενη σελίδα, και αποκρύπτει ό,τι πληκτρολογήθηκε σε αυτά καθώς και τις τιμές των headers `Authorization`, `Proxy-Authorization`, `Cookie` και `Set-Cookie` από τις γραμμές εντολών, το δίκτυο, την κονσόλα και το trace, τόσο σε live όσο και σε trace mode. Το `false` απενεργοποιεί και τα δύο ([δείτε Password masking](/docs/devtools/dashboard#password-masking) και [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Αποκρύπτει επίσης το κείμενο και την τιμή κάθε στοιχείου που ταιριάζει με αυτούς τους CSS selectors, και οτιδήποτε περιέχεται σε αυτό, στην αναπαραγόμενη σελίδα |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Τιμές που αντικαθίστανται με `••••` σε οτιδήποτε λαμβάνουν ο πίνακας ελέγχου και το trace, επιπλέον των πληκτρολογημένων κωδικών που αποκρύπτει το `maskInputs`: γραμμές εντολών, κονσόλα, δίκτυο, DOM, πηγαίος κώδικας. Το `{ env: 'NAME' }` διαβάζει την τιμή από τη μεταβλητή αυτή κατά την εκκίνηση· τιμή με λιγότερους από 4 χαρακτήρες αγνοείται με προειδοποίηση ([δείτε Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Trace και telemetry modes· αγνοείται με προειδοποίηση σε live mode. Αποστέλλει τα manifests αυτής της εκτέλεσης στο OpenTelemetry στο τέλος της εκτέλεσης, μέσω του προαιρετικού peer `@wdio/opentelemetry`. Το `pushTimeoutMs` είναι ο χρόνος που η εκτέλεση περιμένει για την αποστολή (προεπιλογή `30000`). Δείτε [OpenTelemetry](/docs/devtools/opentelemetry). |

## Δέντρο δοκιμών {#test-tree}

Η πλευρική στήλη εμφανίζει τις suites και τις δοκιμές κάθε spec (τα σενάρια και τα βήματα κάθε Cucumber feature) καθώς εκτελούνται, με τον ίδιο τρόπο στο WebdriverIO 9 και 10.

- **Επαναλήψεις (Retries).** Μια δοκιμή που επαναλαμβάνεται είναι μία γραμμή. Η επόμενη προσπάθειά της αντικαθιστά την αποτυχημένη στην ίδια θέση, και η γραμμή δείχνει το αποτέλεσμα της τελικής προσπάθειας μαζί με τον αριθμό επαναλήψεων· για ένα σενάριο Cucumber που επαναλαμβάνεται με `cucumberOpts.retry`, ο αριθμός εμφανίζεται στο σενάριο. Η αποτυχημένη προσπάθεια εξακολουθεί να καταγράφεται, ώστε οι τιμές `tracePolicy` που λαμβάνουν υπόψη τις επαναλήψεις να τη βλέπουν.
- **Αποτυχημένα Cucumber hooks.** Ένα hook δεν προκαλεί αποτυχία σε κανένα βήμα, οπότε ένα αποτυχημένο `BeforeAll` ή `AfterAll` εμφανίζεται ως αποτυχημένη γραμμή του feature του (ένα `AfterAll` κάτω από τα σενάρια), και ένα αποτυχημένο `Before` ή `After` ως αποτυχημένη γραμμή του σεναρίου του, φέροντας το σφάλμα του hook. Κάθε αποτυχημένο hook είναι ξεχωριστή γραμμή, με τίτλο τη θέση του ανάμεσα στα hooks του ίδιου είδους στο ίδιο feature ή σενάριο, είτε αυτά πέρασαν είτε απέτυχαν: το δεύτερο hook `After` είναι `After #2` ακόμη κι αν το πρώτο πέρασε. Όταν ένα σενάριο επαναλαμβάνεται, τα αποτυχημένα hooks της προηγούμενης προσπάθειας φεύγουν από το δέντρο μαζί με την υπόλοιπη προσπάθεια. Τα hooks των Mocha και Jasmine αφήνονται στην αναφορά του ίδιου του framework.

## Στιγμιότυπο χρόνου εκτέλεσης {#runtime-snapshot}

Η υπηρεσία προσθέτει μια εντολή `browser.getSnapshot()` που επιστρέφει ένα αναγνώσιμο από AI δέντρο προσβασιμότητας της τρέχουσας σελίδας (`text`) καθώς και έναν χάρτη `elements` από σύντομες αναφορές (`e1`, `e2`, …) σε selectors:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Διαβάζει απευθείας τη ζωντανή σελίδα, χωρίς την επιβάρυνση του trace mode. Οι locators του χρησιμοποιούν πάντα φορητά CSS / XPath, οπότε ένας locator κειμένου μπορεί να διαφέρει από αυτόν της διαλέκτου WebdriverIO που εμφανίζει η καρτέλα A11y του trace player.

## Ξεκινώντας {#getting-started}

1. Εκτελέστε τις δοκιμές WebdriverIO σας
2. Το DevTools UI ανοίγει αυτόματα σε ένα εξωτερικό παράθυρο browser
3. Οι δοκιμές αρχίζουν να εκτελούνται αμέσως με οπτικοποίηση σε πραγματικό χρόνο
4. Δείτε ζωντανή προεπισκόπηση του browser, την πρόοδο των δοκιμών και την εκτέλεση εντολών
5. Αφού ολοκληρωθεί η αρχική εκτέλεση, χρησιμοποιήστε τα κουμπιά αναπαραγωγής για να επανεκτελέσετε μεμονωμένες δοκιμές ή suites
6. Κάντε κλικ στο κουμπί διακοπής οποιαδήποτε στιγμή για να τερματίσετε τις δοκιμές που εκτελούνται
7. Εξερευνήστε ενέργειες, μεταδεδομένα, αρχεία καταγραφής κονσόλας και πηγαίο κώδικα στις καρτέλες του workbench

## Χαρακτηριστικά {#features}

Εξερευνήστε αναλυτικά τα χαρακτηριστικά του WebDriverIO DevTools:

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - Προεπισκοπήσεις browser σε πραγματικό χρόνο με επανεκτέλεση δοκιμών
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Αποθηκεύστε στιγμιότυπο μιας αποτυχημένης δοκιμής, επανεκτελέστε την και συγκρίνετε τις δύο εκτελέσεις δίπλα-δίπλα
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - Λειτουργεί με Mocha, Jasmine και Cucumber
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Καταγραφή και επιθεώρηση της εξόδου της κονσόλας του browser
- **[Network Logs](/docs/devtools/wdio/network-logs)** - Παρακολούθηση κλήσεων API και δραστηριότητας δικτύου
- **[Metadata](/docs/devtools/wdio/metadata)** - Capabilities συνεδρίας, περιβάλλον και χρονισμοί ανά συνεδρία browser
- **[TestLens](/docs/devtools/wdio/testlens)** - Μετάβαση στον πηγαίο κώδικα με έξυπνη πλοήγηση κώδικα
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Αυτόματη βιντεοσκόπηση των συνεδριών browser
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Headless διαδρομή καταγραφής που παράγει ένα φορητό artifact `trace.zip` (χωρίς παράθυρο UI)· υποστηρίζει τις μορφές εξόδου `zip` και `ndjson-directory`, λεπτομέρεια ανά συνεδρία/spec/δοκιμή, πολιτικές διατήρησης που λαμβάνουν υπόψη τις επαναλήψεις και προαιρετικό πυκνό `filmstrip`, όλα προβάσιμα στον επίσημο player `show-trace`. Το `DEVTOOLS_CAPTURE_TIMING=1` αναφέρει πού καταναλώνεται ο χρόνος καταγραφής· δείτε [Measuring capture cost](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Trace Player {#trace-player}

Ένα trace που καταγράφηκε με `mode: 'trace'` ανοίγει στον επίσημο player `show-trace` (`npx show-trace path/to/trace.zip`) — χρονοταξίδι στο DOM, η καρτέλα A11y και η επικάλυψη στοιχείων pick-locator, η καρτέλα Transcript με Copy-for-LLM, οι καρτέλες Errors / Console / Network / Source, και ένα χρονολόγιο με δυνατότητα κύλισης (πυκνό filmstrip, ένθεση Cucumber Scenario → Step).

Δείτε τη σελίδα **[Trace Player](/docs/devtools/trace-player)** για πλήρη περιήγηση και άλλους συμβατούς viewers.

## Αναφορές Allure {#allure-reporting}

Με το `@wdio/allure-reporter` στη διαμόρφωση, τα artifacts του trace mode (το trace zip, καθώς και το στιγμιότυπο οθόνης και το βίντεο ανά δοκιμή με `traceGranularity: 'test'`) επισυνάπτονται αυτόματα στην αναφορά Allure, και το `emitArtifactsManifest` ενεργοποιείται αυτόματα.

Δείτε το **[Allure Integration](/docs/devtools/allure)** για τις λεπτομέρειες των συνημμένων και τις επιλογές απόκρυψης βημάτων του reporter.

## OpenTelemetry {#opentelemetry}

Ορίστε το `otel` για να αποστέλλεται κάθε προσπάθεια δοκιμής σε ένα backend OpenTelemetry ως span όταν ολοκληρώνεται η εκτέλεση. Απαιτεί την εγκατάσταση του `@wdio/opentelemetry` (ένα προαιρετικό peer) και λειτουργεί σε trace και telemetry modes.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Οι ρυθμίσεις του collector, οι σύνδεσμοι αναπαραγωγής και το CLI βρίσκονται στη σελίδα [OpenTelemetry](/docs/devtools/opentelemetry).