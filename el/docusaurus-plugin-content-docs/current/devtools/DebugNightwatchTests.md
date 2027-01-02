---
id: debug-nightwatch-tests
title: Αποσφαλμάτωση τεστ Nightwatch
description: "Αποσφαλματώστε τεστ Nightwatch.js χωρίς να τα αλλάξετε, αναπαράγοντας τη σελίδα, το στιγμιότυπο οθόνης, τα αιτήματα δικτύου και την έξοδο της κονσόλας κάθε εντολής, στον υπολογιστή σας και στο CI."
---

Ένα τεστ Nightwatch που αποτυγχάνει σας λέει ποια εντολή ή ποιος έλεγχος (assertion) απέτυχε, αλλά όχι πώς έμοιαζε η σελίδα, ποιο αίτημα απέτυχε ή τι έγραφε η κονσόλα του browser εκείνη τη στιγμή. Το [WebdriverIO DevTools](/docs/devtools) καταγράφει όλα αυτά για κάθε εντολή Nightwatch, με μία μόνο καταχώριση στο config του Nightwatch και χωρίς καμία αλλαγή στα αρχεία των τεστ σας. Χρησιμοποιήστε το **live mode** για να παρακολουθήσετε ένα τεστ που αποτυγχάνει, να εξετάσετε κάθε βήμα και να το εκτελέσετε ξανά στον υπολογιστή σας, και το **trace mode** για να διατηρείτε ένα αναπαραγώγιμο αρχείο των αποτυχιών στο CI. Λειτουργεί με τις διεπαφές `describe`/`it` και exports-object του Nightwatch και με το Cucumber, σε desktop και mobile browsers καθώς και σε εφαρμογές Appium. Μια native εφαρμογή δεν έχει σελίδα ούτε κονσόλα browser, οπότε εκεί το DevTools καταγράφει αντ' αυτού το στιγμιότυπο οθόνης και το δέντρο στοιχείων κάθε βήματος· δείτε το [Mobile Testing](/docs/devtools/mobile).

## Ρύθμιση του DevTools {#set-up-devtools}

Εγκαταστήστε τον adapter:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Προσθέστε τον στο config σας ως `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

Το `'goog:loggingPrefs'` επιτρέπει στον adapter να διαβάζει τα αιτήματα δικτύου από το Chrome. Το `webSocketUrl: true` του επιτρέπει να φορτώνει τον καταγραφέα σελίδας πριν εκτελεστούν τα scripts της ίδιας της σελίδας, ώστε η αναπαραγόμενη σελίδα να είναι ακριβής αμέσως μετά από μια πλοήγηση. Ο adapter απαιτεί Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ και Nightwatch 3 ή νεότερο. Για το Cucumber, καταχωρίστε επίσης τα hooks του όπως φαίνεται στη σελίδα [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

Τα τεστ σας μένουν ως έχουν. Αυτό είναι ένα συνηθισμένο τεστ Nightwatch:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Αποσφαλμάτωση ενός τεστ που αποτυγχάνει στον υπολογιστή σας {#debug-a-failing-test-on-your-machine}

Εκτελέστε το τεστ που αποτυγχάνει:

```sh
npx nightwatch tests/login.js
```

Το dashboard του DevTools ανοίγει σε νέο παράθυρο browser και συμπληρώνεται καθώς εκτελείται το τεστ. Η εκτέλεση παραμένει ανοιχτή αφού ολοκληρωθούν τα τεστ, ώστε να μπορείτε να δείτε τα αποτελέσματα· κλείστε το παράθυρο του dashboard για να την τερματίσετε. Στη συνέχεια:

1. Επιλέξτε το αποτυχημένο τεστ στην πλαϊνή στήλη. Η λίστα **Actions** δείχνει τις εντολές του με τη σειρά που εκτελέστηκαν, και αυτή που απέτυχε είναι επισημασμένη.
2. Επιλέξτε μια εντολή. Το παράθυρο του browser δείχνει τη σελίδα όπως ήταν μετά από εκείνη την εντολή, ώστε να δείτε αν το στοιχείο που περιμένατε ήταν εκεί, κρυμμένο ή καλυμμένο.
3. Χρησιμοποιήστε τις καρτέλες στο κάτω μέρος για να βρείτε την αιτία:

| Θέλετε να μάθετε | Κοιτάξτε |
| --- | --- |
| Το σφάλμα και τη γραμμή που το προκάλεσε | **Errors**, έπειτα **Source** για να δείτε τον κώδικα του τεστ |
| Με ποια ορίσματα κλήθηκε η επιλεγμένη εντολή και τι επέστρεψε | **Log** |
| Αν μια κλήση API απέτυχε ή επέστρεψε κάτι απροσδόκητο | **Network**, έπειτα επιλέξτε ένα αίτημα για τα headers, το status και τον χρονισμό του |
| Αν η εφαρμογή κατέγραψε σφάλμα ή προκάλεσε exception | **Console** |

4. Διορθώστε το τεστ ή την εφαρμογή και μετά κάντε κλικ στο ▶ στη γραμμή του τεστ για να εκτελέσετε ξανά μόνο αυτό το τεστ. Η επανεκτέλεση ξεκινά ξανά το Nightwatch με το config σας, οπότε εκτελεί τον επεξεργασμένο κώδικά σας, και αναφέρει τα αποτελέσματα στο ίδιο παράθυρο.

Οι έλεγχοι `browser.assert` και `browser.verify`, συμπεριλαμβανομένων εκείνων με `.not`, εμφανίζονται ως ξεχωριστές γραμμές που περιέχουν την αναμενόμενη και την πραγματική τιμή.

## Αποσφαλμάτωση ενός τεστ που περνά τοπικά αλλά αποτυγχάνει στο CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

Το CI δεν έχει οθόνη για να ανοίξει dashboard, οπότε καταγράψτε αντ' αυτού ένα trace. Ενεργοποιήστε το trace mode μόνο στο CI:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Αυτό γράφει ένα trace ανά session του browser σε έναν φάκελο `test-results/` δίπλα στα τεστ σας. Για σενάρια Cucumber και για τη διεπαφή exports-object μπορείτε να γράφετε ένα trace ανά τεστ και να κρατάτε μόνο τα αποτυχημένα:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Με τη διεπαφή `describe`/`it`, το Nightwatch σηματοδοτεί την έναρξη ενός τεστ μόνο μία φορά ανά αρχείο, οπότε ένα trace ανά τεστ καλύπτει ολόκληρο το αρχείο και παίρνει το όνομα του πρώτου του τεστ. Σε αυτή την περίπτωση κρατήστε την προεπιλογή του ενός trace ανά session.

Ανεβάστε τους φακέλους ως build artifact. Στο GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Για να ανοίξετε τα traces, κατεβάστε το artifact, αποσυμπιέστε το και εκτελέστε:

```sh
npx show-trace test-results/
```

Ο [trace player](/docs/devtools/trace-player) εμφανίζει κάθε trace με το αποτέλεσμά του, με τις αποτυχίες πρώτες. Έχει τις ίδιες καρτέλες με το dashboard, καθώς και DOM time-travel, την καρτέλα **A11y** και το element overlay, που αντιγράφουν έναν CSS locator τον οποίο μπορείτε να επικολλήσετε σε μια εντολή Nightwatch, και ένα filmstrip της εκτέλεσης στο οποίο μπορείτε να μετακινηθείτε. Για να ανοίξετε ένα trace χωρίς να εγκαταστήσετε τίποτα, σύρετε τον φάκελο στο [trace.webdriver.io](https://trace.webdriver.io)· το αρχείο διαβάζεται στην καρτέλα του browser σας και δεν ανεβαίνει πουθενά.

Τα traces αποκρύπτουν από προεπιλογή τα πεδία κωδικών πρόσβασης και τα headers `Authorization`, `Cookie` και `Set-Cookie`. Προσθέστε την επιλογή [`secrets`](/docs/devtools/dashboard#secret-redaction) για άλλες τιμές, όπως API tokens, πριν μοιραστείτε ένα trace.

## Αποσφαλμάτωση ενός ασταθούς (flaky) τεστ {#debug-a-flaky-test}

Ένα flaky τεστ αποτυγχάνει σε μία εκτέλεση και περνά στην επόμενη. Συγκρίνετε τις δύο εκτελέσεις αντί να διαβάζετε δύο logs δίπλα-δίπλα.

Στον υπολογιστή σας, περάστε τον δείκτη πάνω από τη γραμμή του αποτυχημένου τεστ και κάντε κλικ στο εικονίδιο με το έντομο και το play δίπλα στο ▶. Το [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) διατηρεί την αποτυχημένη εκτέλεση, εκτελεί ξανά το τεστ και ανοίγει την καρτέλα **Compare** με τις δύο εκτελέσεις ευθυγραμμισμένες εντολή προς εντολή. Η πρώτη εντολή στην οποία διαφέρουν επισημαίνεται, μαζί με την αναμενόμενη και την ληφθείσα τιμή του ελέγχου.

Στο CI, το `--retries` του Nightwatch εκτελεί ξανά ένα τεστ μέσα στην ίδια εκτέλεση χωρίς να ενημερώσει τον adapter, οπότε ένα trace δεν μπορεί να διατηρηθεί απλώς επειδή ένα τεστ χρειάστηκε επανάληψη: ένα τεστ που απέτυχε και έπειτα πέρασε μετράει ως επιτυχημένο. Για να εντοπίσετε ένα flaky τεστ στο CI, κρατήστε κάθε trace στις εκτελέσεις όπου το αναζητάτε: παραλείψτε το `tracePolicy`, ώστε το trace mode να τα κρατά όλα, όπως στο πρώτο config για CI παραπάνω.

## Παράδοση μιας αποτυχίας σε έναν coding agent {#hand-a-failure-to-a-coding-agent}

Κάθε trace περιέχει το `transcript.md`, μια σύνοψη σε Markdown των εντολών του τεστ με τους selectors, τις τιμές και τα σφάλματά τους. Κατευθύνετε τον agent σας στο trace του αποτυχημένου τεστ και ζητήστε του να διαβάσει πρώτα το `transcript.md`, ή κάντε κλικ στο **Copy** στην καρτέλα **Transcript** του player για να επικολλήσετε το transcript και τα σφάλματα της αποτυχίας σε μια συνομιλία.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

**Η καρτέλα Network είναι κενή.** Προσθέστε το `'goog:loggingPrefs': { performance: 'ALL' }` στα `desiredCapabilities` όπως φαίνεται στη ρύθμιση. Για μηνύματα κονσόλας και αιτήματα δικτύου σε πραγματικό χρόνο, περάστε επίσης `bidi: true` στο `nightwatchDevtools()` με `webSocketUrl: true` στα capabilities.

**Το log γράφει `Could not find nightwatch config` και `test rerun will be unavailable`.** Τα κουμπιά ▶ και Preserve & Rerun ξεκινούν ξανά το Nightwatch με το αρχείο config σας, οπότε ο adapter πρέπει να το βρει. Χρησιμοποιεί το αρχείο που δίνεται με `--config` (ή `-c`), διαφορετικά το πρώτο `nightwatch.conf.*` στον τρέχοντα φάκελο ή σε κάποιον γονικό φάκελο. Περάστε το `--config` ή εκτελέστε το Nightwatch από τον φάκελο του αρχείου config ή από κάποιον υποφάκελό του.

**Η εκτέλεση δεν τερματίζεται αφού ολοκληρωθούν τα τεστ.** Στο live mode η εκτέλεση περιμένει να κλείσετε το παράθυρο του dashboard. Πατήστε Ctrl+C για να την τερματίσετε αφήνοντας το παράθυρο ανοιχτό, ή χρησιμοποιήστε trace mode στο CI.

## Επόμενα βήματα {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): όλες οι επιλογές, ρύθμιση Cucumber, screencasts και καταγραφή BiDi.
- [Trace Mode](/docs/devtools/wdio/trace-mode): τι περιέχει ένα trace και πώς λειτουργούν η λεπτομέρεια (granularity) και η διατήρηση.
- [Trace Player](/docs/devtools/trace-player): οι καρτέλες του player, οι συντομεύσεις πληκτρολογίου και οι σύνδεσμοι κοινής χρήσης.
- [Mobile Testing](/docs/devtools/mobile): αποσφαλμάτωση τεστ Appium σε Android και iOS.