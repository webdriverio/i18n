---
id: customreporter
title: Προσαρμοσμένος Reporter
description: "Δημιουργήστε έναν προσαρμοσμένο reporter για το WDIO testrunner βασισμένο στο @wdio/reporter, χειριστείτε τα events του runner και δημοσιεύστε τον στο NPM."
---

Μπορείτε να γράψετε τον δικό σας προσαρμοσμένο reporter για το WDIO test runner, ειδικά προσαρμοσμένο στις ανάγκες σας. Και είναι εύκολο!

Το μόνο που χρειάζεται να κάνετε είναι να δημιουργήσετε ένα node module που κληρονομεί από το πακέτο `@wdio/reporter`, ώστε να μπορεί να λαμβάνει μηνύματα από το test.

Η βασική διαμόρφωση θα πρέπει να μοιάζει ως εξής:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * ο reporter γράφει στο output stream από προεπιλογή
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Για να χρησιμοποιήσετε αυτόν τον reporter, το μόνο που χρειάζεται είναι να τον αναθέσετε στην ιδιότητα `reporter` της διαμόρφωσής σας.


Το αρχείο σας `wdio.conf.js` θα πρέπει να μοιάζει ως εξής:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * χρήση της εισαγόμενης κλάσης reporter
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * χρήση απόλυτης διαδρομής προς τον reporter
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Μπορείτε επίσης να δημοσιεύσετε τον reporter στο NPM ώστε να μπορούν όλοι να τον χρησιμοποιήσουν. Ονομάστε το πακέτο όπως τους άλλους reporters `wdio-<reportername>-reporter` και προσθέστε keywords όπως `wdio` ή `wdio-reporter`.

## Χειριστής Events {#event-handler}

Μπορείτε να καταχωρήσετε έναν event handler για διάφορα events που ενεργοποιούνται κατά τη διάρκεια των tests. Όλοι οι παρακάτω handlers λαμβάνουν payloads με χρήσιμες πληροφορίες για την τρέχουσα κατάσταση και την πρόοδο.

Η δομή αυτών των payload objects εξαρτάται από το event και είναι ενιαία σε όλα τα frameworks (Mocha, Jasmine, Cucumber και Vitest). Μόλις υλοποιήσετε έναν προσαρμοσμένο reporter, θα πρέπει να λειτουργεί για όλα τα frameworks.

Η παρακάτω λίστα περιέχει όλες τις πιθανές μεθόδους που μπορείτε να προσθέσετε στην κλάση του reporter σας:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // πειραματικό, δείτε "Reporters και παράλληλα tests"
    onSuiteRetry() {}
    onUnitStart() {} // πειραματικό, δείτε το unit API
    onUnitRetry() {} // πειραματικό, δείτε το unit API
    onUnitEnd() {} // πειραματικό, δείτε το unit API
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Τα ονόματα των μεθόδων είναι αρκετά αυτονόητα.

Μετά από `onTestPass`, `onTestFail`, `onTestSkip` ή `onTestPending`, κάθε framework καλεί το `onTestEnd` για το ίδιο test: και το Cucumber, για κάθε step (ή κάθε scenario με `scenarioLevelReporter`). Όταν ένα test επαναλαμβάνεται, η αποτυχημένη προσπάθειά του τελειώνει με `onTestRetry` και δεν λαμβάνει `onTestEnd`. Με το Cucumber σε επίπεδο step, επαναλαμβάνεται το scenario: το step που αποτυγχάνει λαμβάνει `onTestRetry` αντί για `onTestFail`, κάθε step της αποτυχημένης προσπάθειας τελειώνει με `onTestEnd` ως συνήθως, και το `onSuiteRetry` ξεκινά την επόμενη προσπάθεια και αφαιρεί τα steps της αποτυχημένης προσπάθειας από το `this.counts` (το `this.counts.hooks` κρατά τα hooks κάθε προσπάθειας, όπως σε ένα retry του Mocha). Το `onSuiteRetry` βλέπει το νέο `suite.retries` και τα tests και hooks της αποτυχημένης προσπάθειας· η βασική κλάση τα καθαρίζει μετά από αυτό. Ολοκληρώστε την εργασία σας για ένα test στο `onTestEnd`, όχι στις μεθόδους αποτελέσματος. Ένα Cucumber `BeforeAll` ή `AfterAll` εκτελείται μία φορά, εκτός κάθε scenario: έρχεται ως `onHookStart` όταν ξεκινά και `onHookEnd` όταν τελειώνει (με `error` όταν αποτυγχάνει), κάτω από το feature suite, με `hookKind` `beforeAll` / `afterAll` και `hookSuiteUid` ορισμένο στο uid του feature. Έρχεται και όταν περάσει επιτυχώς, ώστε οι εντολές και τα logs του σώματός του να ανήκουν σε αυτό. Τα δικά hooks του WebdriverIO `beforeFeature` / `afterFeature` δεν στέλνουν hook event.

Για να εκτυπώσετε κάτι σε ένα συγκεκριμένο event, χρησιμοποιήστε τη μέθοδο `this.write(...)`, η οποία παρέχεται από τη γονική κλάση `WDIOReporter`. Αυτή είτε στέλνει το περιεχόμενο στο `stdout`, είτε σε ένα αρχείο log (ανάλογα με τις επιλογές του reporter).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Σημειώστε ότι δεν μπορείτε να καθυστερήσετε την εκτέλεση των tests με κανέναν τρόπο.

Όλοι οι event handlers θα πρέπει να εκτελούν σύγχρονες ρουτίνες (αλλιώς θα αντιμετωπίσετε race conditions).

Φροντίστε να δείτε την [ενότητα παραδειγμάτων](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) όπου μπορείτε να βρείτε ένα παράδειγμα προσαρμοσμένου reporter που εκτυπώνει το όνομα κάθε event.

Αν έχετε υλοποιήσει έναν προσαρμοσμένο reporter που θα μπορούσε να είναι χρήσιμος για την κοινότητα, μη διστάσετε να κάνετε ένα Pull Request ώστε να κάνουμε τον reporter διαθέσιμο στο κοινό!

Επίσης, αν εκτελείτε το WDIO testrunner μέσω της διεπαφής `Launcher`, δεν μπορείτε να εφαρμόσετε έναν προσαρμοσμένο reporter ως συνάρτηση ως εξής:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // αυτό ΔΕΝ θα λειτουργήσει, επειδή ο CustomReporter δεν είναι serializable
    reporters: ['dot', CustomReporter]
})
```

## Reporters και παράλληλα tests {#reporters-and-parallel-tests}

Με [παράλληλα tests σε ένα spec file](./ParallelTests.md), τα tests ενός spec file επικαλύπτονται: το `onTestStart` ενός test μπορεί να έρθει πριν από το `onTestEnd` ενός άλλου, και οι εντολές διαφορετικών tests εναλλάσσονται. Ο `WDIOReporter` το χειρίζεται αυτό για εσάς. Σε παράλληλη λειτουργία, τα events του framework φέρουν δύο επιπλέον πεδία:

- `parentUid` στα `suite:start`, `hook:start` και `test:start`: το uid του suite στο οποίο ανήκουν (`null` για ένα suite ανώτατου επιπέδου). Ο reporter προσθέτει το suite, το hook ή το test σε αυτό το suite, όχι στο suite που ξεκίνησε τελευταίο.
- `contextId` στα events test και command: το browsing context του test. Ο reporter προσθέτει την έξοδο των εντολών στο test που εκτελέστηκε σε αυτό το context. Με το Vitest, όλα τα tests ενός spec file που έχει ένα concurrent test (`test.concurrent`, `describe.concurrent`) έχουν ένα `contextId`: το id του Vitest test, όχι ένα browsing context.

Τα stats των test, hook και suite διατηρούν αυτά τα πεδία όταν το event τα έχει: στο `onTestEnd(test)`, το `test.contextId` είναι το browsing context του test και το `test.parentUid` το uid του suite του. Χωρίς παράλληλη λειτουργία, τα stats δεν έχουν τέτοιες ιδιότητες.

Επομένως, τα δέντρα `suites`, `tests` και `hooks` του reporter είναι σωστά. Αν ο reporter σας διατηρεί δική του κατάσταση, χρησιμοποιήστε ως κλειδί το `uid` του test ή του suite αντί να παρακολουθείτε ένα μόνο τρέχον test.

Η έξοδος που έρχεται χωρίς event, όπως η έξοδος της κονσόλας ή ένα προσαρμοσμένο `process.emit` event, δεν έχει `uid`. Καλέστε το `this.getContextTest()` για να πάρετε το test του οποίου το browsing context την έγραψε. Σε παράλληλη λειτουργία επιστρέφει το test που ξεκίνησε τελευταίο σε αυτό το context, ακόμη και μετά το `test:end` του, όταν εκτελούνται τα hooks `afterEach` και `after` του, και `undefined` όταν κανένα test δεν έχει ξεκινήσει σε αυτό το context ή μετά το `context:end` του· χωρίς παράλληλη λειτουργία επιστρέφει το test που ξεκίνησε τελευταίο. Τα hooks `before()` ενός παράλληλου test εκτελούνται πριν από το `test:start` του, οπότε κανένα test δεν κατέχει ακόμη το context· το `this.getContextId()` επιστρέφει το ακατέργαστο context id, το οποίο παραμένει το ίδιο για ολόκληρο το test.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Ορισμένα frameworks μετρούν το σφάλμα ενός αποτυχημένου hook μία φορά, ως αποτυχία ενός test. Το Vitest το κάνει αυτό για τα `beforeEach` και `afterEach`: το test αποτυγχάνει με το σφάλμα του hook. Ένα τέτοιο hook έχει `hook.failedTestUid`, το uid αυτού του test, και το test έχει επίσης το σφάλμα (στο `test.errors`, δίπλα στο δικό του σφάλμα, όταν και το σώμα του test απέτυχε). Εμφανίστε το hook ως αποτυχημένο, αλλά μην το μετρήσετε ως μία επιπλέον αποτυχία. Τα hooks μιας προσπάθειας που το Vitest εκτελεί ξανά (`retry`) έχουν επίσης `hook.retried === true`· το σφάλμα αυτής της προσπάθειας βρίσκεται στο `test:retry` της (`onTestRetry`), και τα stats του test της έχουν `test.retried === true` (με κάθε framework). Για να μετρήσετε τις αποτυχίες, χρησιμοποιήστε τη βοηθητική συνάρτηση `hookCountsAsFailure(hook)` από το `@wdio/reporter` και παραλείψτε τα tests με `test.retried`, ώστε ο reporter σας να ακολουθεί τον ίδιο κανόνα με τους reporters του WebdriverIO:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // μια προσπάθεια που επαναλαμβάνεται δεν μετράει: το test:retry της έρχεται αντί για test:fail
    }
}
```

Τα `failedTestUid`, `retried` και `hookCountsAsFailure` είναι πειραματικά.

Τα hooks `afterEach` και `after` ενός παράλληλου test εκτελούνται μετά το `test:end` του. Για να γνωρίζετε πότε ολοκληρώθηκε ένα context, χρησιμοποιήστε το `onContextEnd(payload)`. Καλείται μετά το τελευταίο hook του test (με το Cucumber: μετά τα hooks `After` της τελευταίας προσπάθειας του scenario), και το context δεν στέλνει άλλα events μετά από αυτό. Το payload έχει `cid`, `specs`, `uid` (το τελευταίο test του context· για ένα Cucumber scenario χωρίς step, το scenario) και `contextId`. Κλείστε ή γράψτε εκεί ό,τι διατηρεί ο reporter σας για αυτό το context.

:::warning Πειραματικό

Τα `context:end` και `onContextEnd` είναι πειραματικά: προς το παρόν μόνο το `parallelMode` των Mocha και Cucumber και τα concurrent tests του Vitest τα στέλνουν, και το όνομα και το payload μπορεί να αλλάξουν.

:::

### Units {#units}

Ένα unit είναι ένα test ή scenario με όλες τις προσπάθειές του. Σε παράλληλη λειτουργία, ένα unit είναι ένα browsing context, από το πρώτο του event έως το `context:end`. Σε μια διαδοχική εκτέλεση, ένα unit είναι ένα test ή ένα Cucumber scenario (σε επίπεδο step, το suite του scenario). Το unit είναι το κλειδί που πρέπει να χρησιμοποιείτε για την κατάσταση ανά test ενός reporter, και στις δύο λειτουργίες.

Ένα `ReporterUnit` έχει αυτά τα πεδία:

| Πεδίο | Περιγραφή |
|-------|-------------|
| `contextId` | Το browsing context ενός παράλληλου unit. `undefined` σε διαδοχική εκτέλεση. |
| `stats` | Το scenario (Cucumber σε επίπεδο step) ή το test. `undefined` πριν ξεκινήσει, για παράδειγμα σε ένα hook `before all` του Mocha σε `parallelMode` (το unit του ανοίγει στο `hook:start`). |
| `test` | Το test ή step που ξεκίνησε τελευταίο στο unit. |
| `attempt` | `0` για την πρώτη προσπάθεια. Αλλάζει στην αρχή της επόμενης προσπάθειας: στο επόμενο `test:start`, ή στο `suite:retry` για ένα Cucumber scenario σε επίπεδο step. |
| `ended` | `true` από το `onUnitEnd` και μετά. |

Ο reporter καλεί αυτές τις μεθόδους. Μέσα σε αυτές, τα `getContextUnit()`, `unitState()` και `attemptState()` χρησιμοποιούν το unit του event:

- `onUnitStart(unit)`: στο πρώτο event ενός παράλληλου context (ένα `test:start`, ένα `test:pending` ή ένα `suite:start` scenario σε ένα context που έχει τελειώσει ξεκινά νέο unit), ή σε ένα διαδοχικό test ή scenario.
- `onUnitRetry(unit)`: μια προσπάθεια απέτυχε και εκτελείται ξανά (`test:retry`, `suite:retry`). Έρχεται πριν η βασική κλάση καθαρίσει τα stats της προσπάθειας.
- `onUnitEnd(unit)`: στο `context:end`. Σε διαδοχική εκτέλεση, μετά τα hooks `afterEach` του test (στο επόμενο event hook, test ή suite), ή στο `suite:end` του scenario. Ένα test χωρίς `test:end` τελειώνει όταν ξεκινά το επόμενο unit ή στο τέλος του suite του. Διαφορετικά το unit τελειώνει στο `runner:end`. Το `onUnitEnd` έρχεται μετά το `onContextEnd` και μετά το `onSuiteEnd` του scenario, οπότε αυτές οι μέθοδοι εξακολουθούν να βλέπουν το ανοιχτό unit. Σε οποιοδήποτε άλλο event που τερματίζει το unit (το επόμενο hook, test ή suite, `runner:end`), έρχεται πριν από τη μέθοδο `on*` αυτού του event.

Χρησιμοποιήστε αυτές τις μεθόδους για να βρείτε το unit και να διατηρήσετε κατάσταση για αυτό:

- `this.getContextUnit(contextId?)`: το unit του καλούντος. Σε μια μέθοδο `on*`, αυτό είναι το unit του event. Διαφορετικά είναι το unit του παράλληλου context του καλούντος, ή το διαδοχικό unit. Με `contextId`, είναι το τελευταίο unit αυτού του context. Τα units και η κατάστασή τους παραμένουν για όλη τη διάρκεια ζωής του reporter, ακόμη και μετά το `runner:end`. Επιστρέφει `undefined` για events του runner, events suite (εκτός από ένα Cucumber scenario), ένα hook `beforeAll` / `afterAll` που έχει `hookKind` και κανένα context, και για κώδικα εκτός κάθε context μετά το πρώτο παράλληλο context.
- `this.unitOf(stats)`: το unit ενός suite, hook ή test stats.
- `this.unitState(key, init, target?)`: κατάσταση του reporter σας για το unit. Το `init(unit)` εκτελείται στην πρώτη κλήση, και η ίδια τιμή επιστρέφεται μετά από αυτό. Επιστρέφει `undefined` όταν δεν υπάρχει unit. Το `target` είναι ένα context id ή ένα unit.
- `this.attemptState(key, init, target?)`: όπως το `unitState`, αλλά νέα για κάθε προσπάθεια του unit.

Σε μια async μέθοδο `on*`, το unit του event είναι γνωστό μόνο πριν από το πρώτο `await`. Κρατήστε το (`const unit = this.unitOf(test)`) και περάστε το στα `unitState()` / `attemptState()` μετά το `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Αυτός ο reporter κρατά τις γραμμές κάθε test στο `unitState` και τις εκτυπώνει στο `onUnitEnd`, ακόμη και όταν τα tests εκτελούνται ταυτόχρονα:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Βοηθητικές μέθοδοι δέντρου {#tree-helpers}

Ο reporter διατηρεί το suite κάθε stats object. Χρησιμοποιήστε αυτές τις μεθόδους για να διαβάσετε το δέντρο χωρίς δική σας καταγραφή:

- `this.parentOf(stats)`: το suite που περιέχει το suite, hook ή test stats. `undefined` για ένα stats object κάτω από το root suite.
- `this.pathOf(stats)`: τα suites πάνω από τα stats, με το εξωτερικότερο πρώτο, χωρίς το root suite.
- `this.depthOf(stats)`: ο αριθμός αυτών των suites.

### Κάτοχος ενός log και μιας εντολής {#owner-of-a-log-and-a-command}

Για ένα log που δεν έχει event, το `getContextTest()` δεν επιστρέφει πάντα τον κάτοχό του. Σε ένα hook, μπορεί να επιστρέψει `undefined` ή το test που ξεκίνησε τελευταίο. Καλέστε το `this.getContextOwner()` για να πάρετε τα stats που κατέχουν την έξοδο του καλούντος: το test του παράλληλου context του, αλλιώς το ανοιχτό hook αυτού του context (πριν από το test του, και μετά από ένα `suite:retry` μέχρι η επόμενη προσπάθεια να ξεκινήσει ένα step), αλλιώς το ανοιχτό hook `beforeAll` / `afterAll` που έχει `hookKind` και κανένα context, αλλιώς, σε ένα διαδοχικό Cucumber scenario πριν από το πρώτο του step, το ανοιχτό hook (με `hookKind`) αυτού του scenario. Αν δεν υπάρχει context σε μια παράλληλη εκτέλεση και δεν εκτελείται κανένα παράλληλο test, ο κάτοχος είναι το τελευταίο test του unit που άνοιξε τελευταίο, όχι το test που ξεκίνησε τελευταίο. Σε όλες τις άλλες περιπτώσεις, είναι το ίδιο με το `getContextTest()`. Η συμπεριφορά των `getContextTest()` και `getContextId()` δεν αλλάζει.

### Hooks {#hooks}

Τα frameworks μπορούν να στείλουν αυτά τα πεδία σε ένα hook. Ένα framework που δεν στέλνει `hookKind` διατηρεί τους παλιούς κανόνες κατόχου του reporter, οι οποίοι χρησιμοποιούν τον τίτλο του hook. Αν γράφετε έναν adapter για ένα framework, στείλτε `hookKind` για να λάβετε τους νέους κανόνες.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` ή `'afterStep'`.
- `hook.hookSuiteUid`: το uid του suite που δηλώνει ένα hook `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: ο κάτοχος ενός hook (`ReporterUnit | SuiteStats | undefined`). Αυτός είναι το unit του, ή `undefined` όταν το hook δεν έχει unit. Για ένα hook `beforeAll` / `afterAll` που έχει `hookKind` και κανένα context, είναι το suite (`hookSuiteUid`, αλλιώς `parentOf(hook)`). Όταν αυτό το hook είναι hook του root suite (για παράδειγμα ένα root `before` του Mocha), είναι επίσης `undefined`.
- `isContextlessAllHook(hook)` (ένα export του `@wdio/reporter`): `true` για ένα hook `beforeAll` / `afterAll` που έχει `hookKind` και κανένα context. Ένα τέτοιο hook ανήκει στο suite του, όχι σε ένα unit.
- `this.isFeatureHook(hook)`: `true` για ένα hook ενός Cucumber feature (`BeforeAll` / `AfterAll`): το suite του hook είναι ένα `feature`.
- `hook.output`: οι εντολές ενός hook `beforeAll` / `afterAll` που έχει `hookKind` και κανένα context, ενός hook ενός παράλληλου context που εκτελείται πριν από το test του, και ενός hook με `hookKind` ενός διαδοχικού Cucumber scenario πριν από το πρώτο του step (ένα `Before`). Ο πίνακας υπάρχει μετά την πρώτη εντολή.
- `suite.isRoot`: `true` μόνο για το root suite του reporter (`this.currentSuites[0]`). Περιέχει τα tests και hooks που δεν βρίσκονται σε κανένα suite, για παράδειγμα ένα `it()` ή `before()` του Mocha χωρίς `describe()`. Δεν λαμβάνει `suite:start`. Χρησιμοποιήστε αυτό το πεδίο, όχι τον τίτλο `(root)`, για να το βρείτε.
- `test.file`: η διαδρομή του spec file του test (το feature file για το Cucumber), όταν το framework τη στέλνει (τα Mocha, Jasmine, Cucumber και Vitest το κάνουν). Με ομαδοποιημένα spec files, κάθε Mocha test εκτός κάθε `describe()` έχει το δικό του spec file. Ένα Jasmine test εκτός κάθε `describe()` δεν έχει αρχείο.
- `hookStats.state`: ο βασικός reporter ορίζει `'failed'` όταν το hook απέτυχε, ή `'skipped'` όταν το framework παρέλειψε το hook (Mocha `this.skip()`, αποτέλεσμα hook του Cucumber `SKIPPED`). Ένα hook που πέρασε διατηρεί `undefined`. Ένας reporter μπορεί να ορίσει `'passed'` στα δικά του stats (ο `AllureReporter` το κάνει). Κάθε reporter έχει το δικό του `HookStats`.

### Όνομα browser {#browser-name}

Τα `runner.capabilities` είναι τα capabilities του session (σε μια multi-remote εκτέλεση, ένας χάρτης από τα ονόματα των instances στα capabilities τους). Για να εμφανίσετε τον browser που εκτελέστηκε, χρησιμοποιήστε το `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (ένα export του `@wdio/reporter`). Επιστρέφει ένα όνομα για κάθε session, με τη σειρά των multi-remote instances: το αποτέλεσμα του `getBrowserName(caps)` (ο browser, αλλιώς η εφαρμογή Appium), αλλιώς το όνομα της συσκευής Appium. Ένα session χωρίς κανένα από αυτά δεν έχει καταχώρηση. Αν ο reporter σας έχει μια επιλογή για το όνομα του browser, εμφανίστε αυτή την επιλογή όταν ο χρήστης την ορίζει, αλλιώς αυτά τα ονόματα. Για να βάλετε τα capabilities σε ένα όνομα αρχείου ή όνομα πακέτου, χρησιμοποιήστε το `sanitizeCaps(caps)`: επιστρέφει ένα string capabilities. Για να πάρετε τα capabilities κάθε session με το όνομα του multi-remote instance του, χρησιμοποιήστε το `getSessions(runner.capabilities, runner.isMultiRemote)`: επιστρέφει `{ name?, capabilities }[]` (το `name` ορίζεται μόνο σε multi-remote εκτέλεση), ξεδιπλώνει το `alwaysMatch`, και διατηρεί ένα multi-remote instance χωρίς capabilities με το όνομά του και κενά capabilities. Για να εμφανίσετε ένα mobile session με τη συσκευή και την πλατφόρμα του, χρησιμοποιήστε το `getSessionNames(runner.capabilities, runner.isMultiRemote)`: προσθέτει ` on <device> (<platform> <version>)` στο όνομα, για παράδειγμα `MyApp.app on iPhone 17 (iOS 18.2)`, και αφήνει έναν desktop browser ως έχει.

Το `runner.specFileAttempt` είναι η προσπάθεια του spec file με `specFileRetries`: `0` για την πρώτη. Ένας reporter που ακούει στο `process` θα πρέπει να χρησιμοποιεί το protected `this.onProcess(event, handler)`: μία διεργασία μπορεί να δημιουργήσει έναν reporter ανά job, για παράδειγμα με το Vitest, και ο listener αφαιρείται όταν τελειώσει ο runner του reporter. Το `@wdio/reporter` εξάγει επίσης τα `knownFramework(name)` (το framework μιας διαμόρφωσης runner), `specFilePath(file)` (η διαδρομή ενός spec file, χωρίς `file://`) και `relativeSpecFile(file)` (η διαδρομή του από τον φάκελο εργασίας).

:::warning Πειραματικό

Το unit API, τα `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` και `relativeSpecFile` είναι πειραματικά: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` και η κατάσταση `'skipped'` ενός hook. Τα ονόματα και τα αποτελέσματα μπορεί να αλλάξουν.

:::

## Αναμονή μέχρι `isSynchronised` {#wait-until-issynchronised}

Αν ο reporter σας πρέπει να εκτελέσει async λειτουργίες για την αναφορά των δεδομένων (π.χ. ανέβασμα αρχείων log ή άλλων assets), μπορείτε να κάνετε overwrite τη μέθοδο `isSynchronised` στον προσαρμοσμένο reporter σας ώστε ο WebdriverIO runner να περιμένει μέχρι να ολοκληρώσετε τους υπολογισμούς σας. Ένα παράδειγμα αυτού φαίνεται στο [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * overwrite της μεθόδου isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * συγχρονισμός αρχείων log
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * αφαίρεση των μεταφερμένων logs από το log bucket
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

Με αυτόν τον τρόπο ο runner θα περιμένει μέχρι να ανέβουν όλες οι πληροφορίες log.

## Δημοσίευση του Reporter στο NPM {#publish-reporter-on-npm}

Για να γίνει ο reporter πιο εύκολος στη χρήση και στην ανακάλυψη από την κοινότητα του WebdriverIO, ακολουθήστε αυτές τις συστάσεις:

* Τα services θα πρέπει να χρησιμοποιούν αυτή τη σύμβαση ονομασίας: `wdio-*-reporter`
* Χρησιμοποιήστε NPM keywords: `wdio-plugin`, `wdio-reporter`
* Το `main` entry θα πρέπει να κάνει `export` ένα instance του reporter
* Παράδειγμα reporter: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Η τήρηση του προτεινόμενου μοτίβου ονομασίας επιτρέπει την προσθήκη των services με το όνομά τους:

```js
// Προσθήκη του wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Προσθήκη του δημοσιευμένου Service στο WDIO CLI και στα Docs {#add-published-service-to-wdio-cli-and-docs}

Εκτιμούμε πραγματικά κάθε νέο plugin που θα μπορούσε να βοηθήσει άλλους ανθρώπους να εκτελούν καλύτερα tests! Αν έχετε δημιουργήσει ένα τέτοιο plugin, σκεφτείτε να το προσθέσετε στο CLI και στα docs μας ώστε να βρίσκεται πιο εύκολα.

Ανοίξτε ένα pull request με τις ακόλουθες αλλαγές:

- προσθέστε το service σας στη λίστα των [υποστηριζόμενων reporters](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) στο CLI module
- εμπλουτίστε τη [λίστα reporters](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) για να προσθέσετε τα docs σας στην επίσημη σελίδα του Webdriver.io