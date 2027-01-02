---
id: debug-webdriverio-tests
title: Αποσφαλμάτωση Tests του WebdriverIO
description: "Μάθετε γιατί αποτυγχάνει ένα test του WebdriverIO, στον υπολογιστή σας ή μόνο στο CI, αναπαράγοντας τη σελίδα, το στιγμιότυπο οθόνης, τα αιτήματα δικτύου και την έξοδο της κονσόλας κάθε βήματος με το DevTools."
---

Ένα test του WebdriverIO που αποτυγχάνει σας λέει ποια εντολή ή ποιο assertion απέτυχε, αλλά όχι πώς έμοιαζε η σελίδα, ποιο αίτημα απέτυχε ή τι έγραφε η κονσόλα του browser εκείνη τη στιγμή. Το [WebdriverIO DevTools](/docs/devtools) καταγράφει όλα αυτά για κάθε εντολή. Χρησιμοποιήστε το **live mode** για να παρακολουθήσετε ένα test που αποτυγχάνει, να εξετάσετε κάθε βήμα και να το εκτελέσετε ξανά στον υπολογιστή σας, και το **trace mode** για να διατηρείτε ένα αρχείο με δυνατότητα αναπαραγωγής για κάθε αποτυχία στο CI. Λειτουργεί με Mocha, Jasmine και Cucumber, σε browsers για desktop και κινητά, καθώς και σε εφαρμογές Appium. Μια native εφαρμογή δεν έχει σελίδα ή κονσόλα browser, οπότε εκεί το DevTools καταγράφει αντί αυτών το στιγμιότυπο οθόνης και το δέντρο στοιχείων κάθε βήματος· δείτε το [Mobile Testing](/docs/devtools/mobile).

## Ρύθμιση του DevTools {#set-up-devtools}

Εγκαταστήστε το service:

```sh
npm install @wdio/devtools-service --save-dev
```

Προσθέστε το στο config σας:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

Το service απαιτεί Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ και ένα browser session με WebDriver BiDi (Chrome 114+, Firefox 130+), το οποίο το WebdriverIO ενεργοποιεί αυτόματα. Όλες οι επιλογές βρίσκονται στη σελίδα [WebdriverIO DevTools](/docs/devtools/wdio).

## Αποσφαλμάτωση ενός test που αποτυγχάνει στον υπολογιστή σας {#debug-a-failing-test-on-your-machine}

Εκτελέστε το spec που αποτυγχάνει:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

Το dashboard του DevTools ανοίγει σε νέο παράθυρο browser και συμπληρώνεται καθώς εκτελείται το test. Όταν ολοκληρωθεί η εκτέλεση:

1. Επιλέξτε το test που απέτυχε στην πλαϊνή μπάρα. Η λίστα **Actions** εμφανίζει τις εντολές του με τη σειρά που εκτελέστηκαν, και αυτή που απέτυχε είναι επισημασμένη.
2. Επιλέξτε μια εντολή. Το παράθυρο του browser εμφανίζει τη σελίδα όπως ήταν μετά από εκείνη την εντολή, ώστε να δείτε αν το στοιχείο που περιμένατε υπήρχε, ήταν κρυφό ή καλυπτόταν.
3. Χρησιμοποιήστε τις καρτέλες στο κάτω μέρος για να βρείτε την αιτία:

| Θέλετε να μάθετε | Κοιτάξτε |
| --- | --- |
| Το σφάλμα και τη γραμμή που το προκάλεσε | **Errors**, και μετά **Source** για να δείτε τον κώδικα του test |
| Με ποιες παραμέτρους κλήθηκε η επιλεγμένη εντολή και τι επέστρεψε | **Log** |
| Αν μια κλήση API απέτυχε ή επέστρεψε κάτι απροσδόκητο | **Network**, και μετά επιλέξτε ένα αίτημα για τα headers, το status και τον χρονισμό του |
| Αν η εφαρμογή κατέγραψε σφάλμα ή προκάλεσε exception | **Console** |

4. Διορθώστε το test ή την εφαρμογή και μετά κάντε κλικ στο ▶ στη γραμμή του test για να εκτελέσετε ξανά μόνο αυτό το test. Η επανεκτέλεση ξεκινά μια νέα διεργασία test, οπότε εκτελεί τον επεξεργασμένο κώδικά σας, και μεταδίδεται στο ίδιο παράθυρο.

Για να σταματήσετε σε ένα σημείο του test και να δοκιμάσετε εντολές χειροκίνητα, χρησιμοποιήστε το [`browser.debug()`](/docs/debugging#the-debug-command).

## Αποσφαλμάτωση ενός test που περνά τοπικά αλλά αποτυγχάνει στο CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

Το CI δεν έχει οθόνη για να ανοίξει ένα dashboard, οπότε καταγράψτε ένα trace. Ενεργοποιήστε το trace mode μόνο στο CI και κρατήστε μόνο τα tests που απέτυχαν:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

Στο τέλος κάθε worker, το service εκτυπώνει τη διαδρομή κάθε trace που διατήρησε:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Τα traces γράφονται σε έναν φάκελο `test-results/` δίπλα στο config του WebdriverIO, ή μέσα στο `outputDir` σας αν έχετε ορίσει ένα. Ένα test που περνά δεν γράφει τίποτα, οπότε μια επιτυχημένη εκτέλεση δεν αφήνει τίποτα προς ανέβασμα. Ανεβάστε τον φάκελο ως build artifact. Στο GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

Ο [trace player](/docs/devtools/trace-player) εμφανίζει κάθε test με το αποτέλεσμά του, με τις αποτυχίες πρώτες. Διαθέτει τις ίδιες καρτέλες με το dashboard, καθώς και DOM time-travel, την καρτέλα **A11y** για την αντιγραφή ενός selector που λειτουργεί και ένα filmstrip της εκτέλεσης στο οποίο μπορείτε να μετακινηθείτε. Για να ανοίξετε ένα trace χωρίς να εγκαταστήσετε τίποτα, σύρετε τον φάκελο στο [trace.webdriver.io](https://trace.webdriver.io)· το αρχείο διαβάζεται στην καρτέλα του browser σας και δεν ανεβαίνει πουθενά.

Τα traces αποκρύπτουν από προεπιλογή τα πεδία κωδικών πρόσβασης και τα headers `Authorization`, `Cookie` και `Set-Cookie`. Προσθέστε την επιλογή [`secrets`](/docs/devtools/dashboard#secret-redaction) για άλλες τιμές, όπως API tokens, πριν μοιραστείτε ένα trace.

## Αποσφαλμάτωση ενός ασταθούς (flaky) test {#debug-a-flaky-test}

Ένα flaky test αποτυγχάνει σε μία εκτέλεση και περνά στην επόμενη. Συγκρίνετε τις δύο εκτελέσεις αντί να διαβάζετε δύο logs δίπλα-δίπλα.

Στον υπολογιστή σας, τοποθετήστε τον δείκτη πάνω στη γραμμή του test που απέτυχε και κάντε κλικ στο εικονίδιο bug-and-play δίπλα στο ▶. Το [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) διατηρεί την αποτυχημένη εκτέλεση, εκτελεί ξανά το test και ανοίγει την καρτέλα **Compare** με τις δύο εκτελέσεις ευθυγραμμισμένες εντολή προς εντολή. Η πρώτη εντολή στην οποία διαφέρουν επισημαίνεται, μαζί με την αναμενόμενη και τη ληφθείσα τιμή του assertion.

Στο CI, επαναλάβετε τα tests που απέτυχαν μία φορά και αλλάξτε την πολιτική από την προηγούμενη ενότητα ώστε να διατηρεί επίσης κάθε test που χρειάστηκε επανάληψη:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Κάθε προσπάθεια γράφει τον δικό της φάκελο, για παράδειγμα `test-results/login_e2e-logs-in-chrome/trace.zip` για την πρώτη προσπάθεια και `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` για την επανάληψη, ώστε να μπορείτε να ανοίξετε την αποτυχημένη προσπάθεια δίπλα σε αυτήν που πέρασε. Οι επαναλήψεις που ορίζονται με `specFileRetries` εκτελούνται σε νέο worker και δεν καταγράφονται ως επαναλήψεις· χρησιμοποιήστε τις επαναλήψεις του ίδιου του framework (`mochaOpts.retries` ή `cucumberOpts.retry`). Οι υπόλοιπες πολιτικές παρατίθενται στην ενότητα [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Παράδοση μιας αποτυχίας σε έναν coding agent {#hand-a-failure-to-a-coding-agent}

Κάθε trace περιέχει το `transcript.md`, μια σύνοψη σε Markdown των εντολών του test με τους selectors, τις τιμές και τα σφάλματά τους. Κατευθύνετε τον agent σας στον φάκελο του test που απέτυχε και ζητήστε του να διαβάσει πρώτα το `transcript.md`, ή κάντε κλικ στο **Copy** στην καρτέλα **Transcript** του player για να επικολλήσετε το transcript και τα σφάλματα της αποτυχίας σε μια συνομιλία. Ορίστε `traceFormat: 'ndjson-directory'` για να γράφεται το trace ως απλά αρχεία που ο agent μπορεί να διαβάσει χωρίς αποσυμπίεση. Η σελίδα [AI Agents](/docs/ai-agents) καλύπτει την υπόλοιπη ρύθμιση.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

**Ο φάκελος `test-results/` είναι κενός μετά από μια εκτέλεση που απέτυχε.** Ελέγξτε ότι το job εκτελείται με ορισμένη τη μεταβλητή `CI`, ώστε το παραπάνω config να επιλέξει το trace mode, και αναζητήστε τη γραμμή `DevTools trace saved to` στην έξοδο. Με `tracePolicy: 'retain-on-failure'`, ένα test που απέτυχε και μετά πέρασε σε επανάληψη θεωρείται επιτυχημένο και δεν διατηρείται· χρησιμοποιήστε `'retain-on-failure-and-retries'` για να το διατηρήσετε.

**Η καρτέλα Network είναι κενή για μια native εφαρμογή.** Μια native εφαρμογή δεν έχει σελίδα από την οποία να διαβαστούν αιτήματα, και το Appium δεν παρέχει WebDriver BiDi. Καταγράψτε την κίνηση της εφαρμογής με το plugin appium-interceptor, το οποίο λειτουργεί σε Android με Appium 3, όπως περιγράφεται στο [Native app network](/docs/devtools/mobile#native-app-network). Για sessions του Appium, ορίστε επίσης `'wdio:enforceWebDriverClassic': true` στο μπλοκ capabilities.

## Επόμενα βήματα {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): κάθε επιλογή trace, συμπεριλαμβανομένων granularity, retention, στιγμιοτύπων οθόνης και βίντεο.
- [Trace Player](/docs/devtools/trace-player): οι καρτέλες του player, οι συντομεύσεις πληκτρολογίου και οι σύνδεσμοι κοινής χρήσης.
- [Mobile Testing](/docs/devtools/mobile): αποσφαλμάτωση tests του Appium σε Android και iOS.
- [Allure Integration](/docs/devtools/allure): επισύναψη traces σε μια αναφορά Allure.
- [Debugging](/docs/debugging): `browser.debug()`, breakpoints στο IDE και profiling.