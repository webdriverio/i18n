---
id: debugging
title: Αποσφαλμάτωση
description: "Αποσφαλματώστε τα τεστ του WebdriverIO με το browser.debug, την αναπαραγωγή αποτυχημένων εκτελέσεων στο DevTools, σημεία διακοπής στο VS Code ή στο WebStorm, στρατηγικές για ασταθή τεστ, καθώς και προφίλ CPU και heap."
---

Η αποσφαλμάτωση είναι σημαντικά πιο δύσκολη όταν πολλές διεργασίες εκκινούν δεκάδες τεστ σε πολλαπλούς browsers.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Αρχικά, είναι εξαιρετικά χρήσιμο να περιορίσετε τον παραλληλισμό ορίζοντας το `maxInstances` σε `1` και στοχεύοντας μόνο εκείνα τα specs και τους browsers που χρειάζονται αποσφαλμάτωση.

Στο `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Η εντολή Debug {#the-debug-command}

Σε πολλές περιπτώσεις, μπορείτε να χρησιμοποιήσετε το [`browser.debug()`](/docs/api/browser/debug) για να παύσετε το τεστ σας και να επιθεωρήσετε τον browser.

Η διεπαφή γραμμής εντολών σας θα μεταβεί επίσης σε λειτουργία REPL. Αυτή η λειτουργία σάς επιτρέπει να πειραματιστείτε με εντολές και στοιχεία της σελίδας. Στη λειτουργία REPL, μπορείτε να έχετε πρόσβαση στο αντικείμενο `browser`&mdash;ή στις συναρτήσεις `$` και `$$`&mdash;όπως ακριβώς και στα τεστ σας.

Όταν χρησιμοποιείτε το `browser.debug()`, πιθανότατα θα χρειαστεί να αυξήσετε το χρονικό όριο του test runner, ώστε να μην αποτύχει το τεστ επειδή διαρκεί πολύ. Για παράδειγμα:

Στο `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Δείτε τα [timeouts](timeouts) για περισσότερες πληροφορίες σχετικά με το πώς να το κάνετε αυτό με άλλα frameworks.

Για να συνεχίσετε τα τεστ μετά την αποσφαλμάτωση, χρησιμοποιήστε στο shell τη συντόμευση `^C` ή την εντολή `.exit`.

### Παύση για έναν coding agent (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

Το `wdio run --debug=agent` αυξάνει το χρονικό όριο του framework στις 24 ώρες και παύει τον worker όταν ένα spec καλεί το `await browser.debug()` ή όταν ένα τεστ αποτυγχάνει. Η εκτέλεση εκτυπώνει μια γραμμή όπως:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Επιθεωρήστε τον browser σε παύση με το [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …) και στη συνέχεια εκτελέστε `wdio session -s debug-0-0 resume` για να συνεχίσετε. Το `wdio session -s debug-0-0 close` κάνει το τεστ σε παύση να αποτύχει με το μήνυμα `Session closed from wdio session`. Το όνομα του session είναι `debug-<cid>` (`debug-0-0` για τον πρώτο worker). Η υπόλοιπη ροή εργασίας περιγράφεται στην ενότητα [WebdriverIO Session](/docs/session).

## Αναπαραγωγή ενός αποτυχημένου τεστ με το DevTools {#replay-a-failed-test-with-devtools}

Το `browser.debug()` παύει ένα τεστ που εκτελείται ακόμη. Για να μάθετε γιατί ένα τεστ έχει ήδη αποτύχει, συμπεριλαμβανομένου ενός που αποτυγχάνει μόνο στο CI, το [WebdriverIO DevTools](/docs/devtools) καταγράφει για κάθε εντολή τη σελίδα, ένα στιγμιότυπο οθόνης, τα αιτήματα δικτύου και την έξοδο της κονσόλας, ώστε να μπορείτε να περιηγηθείτε βήμα προς βήμα στην εκτέλεση αργότερα. Εγκαταστήστε το `@wdio/devtools-service`, προσθέστε το `'devtools'` στα `services` στο `wdio.conf`, εκτελέστε το spec που αποτυγχάνει και επιλέξτε την αποτυχημένη εντολή στο dashboard. Στο CI, η λειτουργία trace διατηρεί ένα αρχείο αναπαραγωγής για κάθε αποτυχημένο τεστ.

Ο οδηγός [Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) σας καθοδηγεί σε ένα τεστ που αποτυγχάνει στον υπολογιστή σας, σε ένα τεστ που αποτυγχάνει μόνο στο CI και σε ένα ασταθές τεστ. Το ίδιο ισχύει και για τεστ [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript και Python) και [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Δυναμική διαμόρφωση {#dynamic-configuration}

Σημειώστε ότι το `wdio.conf.js` μπορεί να περιέχει Javascript. Καθώς πιθανότατα δεν θέλετε να αλλάξετε μόνιμα την τιμή του χρονικού ορίου σε 1 ημέρα, είναι συχνά χρήσιμο να αλλάζετε αυτές τις ρυθμίσεις από τη γραμμή εντολών χρησιμοποιώντας μια μεταβλητή περιβάλλοντος.

Με αυτήν την τεχνική, μπορείτε να αλλάξετε δυναμικά τη διαμόρφωση:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

Στη συνέχεια, μπορείτε να προσθέσετε το flag `debug` πριν από την εντολή `wdio`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...και να αποσφαλματώσετε το αρχείο spec σας με το DevTools!

## Αποσφαλμάτωση με το Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Αν θέλετε να αποσφαλματώσετε τα τεστ σας με σημεία διακοπής στην τελευταία έκδοση του VSCode, έχετε δύο επιλογές για την εκκίνηση του debugger, από τις οποίες η επιλογή 1 είναι η ευκολότερη μέθοδος:
 1. αυτόματη σύνδεση του debugger
 2. σύνδεση του debugger μέσω αρχείου διαμόρφωσης

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Μπορείτε να συνδέσετε αυτόματα τον debugger ακολουθώντας τα παρακάτω βήματα στο VSCode:
 - Πατήστε CMD + Shift + P (Linux και Macos) ή CTRL + Shift + P (Windows)
 - Πληκτρολογήστε "attach" στο πεδίο εισαγωγής
 - Επιλέξτε "Debug: Toggle Auto Attach"
 - Επιλέξτε "Only With Flag"

 Αυτό ήταν! Τώρα, όταν εκτελείτε τα τεστ σας (θυμηθείτε ότι θα χρειαστεί να έχετε ορίσει το flag --inspect στη διαμόρφωσή σας, όπως φαίνεται παραπάνω), ο debugger θα ξεκινήσει αυτόματα και θα σταματήσει στο πρώτο σημείο διακοπής που θα συναντήσει.

### Αρχείο διαμόρφωσης VSCode {#vscode-configuration-file}

Είναι δυνατό να εκτελέσετε όλα ή επιλεγμένα αρχεία spec. Οι διαμορφώσεις αποσφαλμάτωσης πρέπει να προστεθούν στο `.vscode/launch.json`. Για να αποσφαλματώσετε ένα επιλεγμένο spec, προσθέστε την ακόλουθη διαμόρφωση:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

Για να εκτελέσετε όλα τα αρχεία spec, αφαιρέστε το `"--spec", "${file}"` από τα `"args"`

Παράδειγμα: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Επιπλέον πληροφορίες: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Δυναμικό Repl με το Atom {#dynamic-repl-with-atom}

Αν είστε [Atom](https://atom.io/) hacker, μπορείτε να δοκιμάσετε το [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) του [@kurtharriger](https://github.com/kurtharriger), το οποίο είναι ένα δυναμικό repl που σας επιτρέπει να εκτελείτε μεμονωμένες γραμμές κώδικα στο Atom. Δείτε [αυτό](https://www.youtube.com/watch?v=kdM05ChhLQE) το βίντεο στο YouTube για μια επίδειξη.

## Αποσφαλμάτωση με το WebStorm / Intellij {#debugging-with-webstorm--intellij}
Μπορείτε να δημιουργήσετε μια διαμόρφωση αποσφαλμάτωσης node.js όπως αυτή:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Δείτε αυτό το [βίντεο στο YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8) για περισσότερες πληροφορίες σχετικά με τη δημιουργία μιας διαμόρφωσης.

## Αποσφαλμάτωση ασταθών τεστ {#debugging-flaky-tests}

Τα ασταθή (flaky) τεστ μπορεί να είναι πραγματικά δύσκολο να αποσφαλματωθούν, οπότε ακολουθούν μερικές συμβουλές για το πώς μπορείτε να προσπαθήσετε να αναπαράγετε τοπικά το ασταθές αποτέλεσμα που λάβατε στο CI σας.

### Σύγκριση μιας αποτυχημένης εκτέλεσης με μια επιτυχημένη {#compare-a-failed-run-with-a-passing-one}
Η λειτουργία [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) του DevTools διατηρεί την αποτυχημένη εκτέλεση, εκτελεί ξανά το τεστ και παραθέτει τις δύο εκτελέσεις εντολή προς εντολή, μαζί με το δίκτυο και την κονσόλα τους, ώστε να επισημαίνεται το πρώτο σημείο όπου διαφέρουν. Δείτε το [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Δίκτυο {#network}
Για να αποσφαλματώσετε αστάθεια που σχετίζεται με το δίκτυο, χρησιμοποιήστε την εντολή [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Ταχύτητα απόδοσης {#rendering-speed}
Για να αποσφαλματώσετε αστάθεια που σχετίζεται με την ταχύτητα της συσκευής, χρησιμοποιήστε την εντολή [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Αυτό θα κάνει τις σελίδες σας να αποδίδονται πιο αργά, κάτι που μπορεί να προκληθεί από πολλούς παράγοντες, όπως η εκτέλεση πολλαπλών διεργασιών στο CI σας, που ενδέχεται να επιβραδύνει τα τεστ σας.
```js
await browser.throttleCPU(4)
```

### Ταχύτητα εκτέλεσης τεστ {#test-execution-speed}

Αν τα τεστ σας δεν φαίνεται να επηρεάζονται, είναι πιθανό το WebdriverIO να είναι ταχύτερο από την ενημέρωση του frontend framework / browser. Αυτό συμβαίνει όταν χρησιμοποιούνται σύγχρονοι έλεγχοι (assertions), καθώς το WebdriverIO δεν έχει πλέον την ευκαιρία να επαναλάβει αυτούς τους ελέγχους. Μερικά παραδείγματα κώδικα που μπορεί να αποτύχει εξαιτίας αυτού:
```js
expect(elementList.length).toEqual(7) // η λίστα μπορεί να μην έχει συμπληρωθεί τη στιγμή του ελέγχου
expect(await elem.getText()).toEqual('this button was clicked 3 times') // το κείμενο μπορεί να μην έχει ενημερωθεί ακόμη τη στιγμή του ελέγχου, με αποτέλεσμα σφάλμα ("this button was clicked 2 times" δεν ταιριάζει με το αναμενόμενο "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // μπορεί να μην εμφανίζεται ακόμη
```
Για να επιλύσετε αυτό το πρόβλημα, θα πρέπει να χρησιμοποιούνται ασύγχρονοι έλεγχοι. Τα παραπάνω παραδείγματα θα έμοιαζαν ως εξής:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
Χρησιμοποιώντας αυτούς τους ελέγχους, το WebdriverIO θα περιμένει αυτόματα μέχρι να ικανοποιηθεί η συνθήκη. Κατά τον έλεγχο κειμένου, αυτό σημαίνει ότι το στοιχείο πρέπει να υπάρχει και το κείμενο να είναι ίσο με την αναμενόμενη τιμή.
Αναλύουμε περισσότερα για αυτό στον [Οδηγό Βέλτιστων Πρακτικών](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Προφίλ απόδοσης {#performance-profiling}

Το WebdriverIO σάς επιτρέπει να καταγράφετε προφίλ απόδοσης των τεστ σας για να εντοπίζετε σημεία συμφόρησης στην εκτέλεση των τεστ ή διαρροές μνήμης. Αυτό χρησιμοποιεί τις εγγενείς δυνατότητες δημιουργίας προφίλ του Node.js.

### Προφίλ CPU {#cpu-profiling}

Για να καταγράψετε ένα προφίλ CPU, μπορείτε να χρησιμοποιήσετε το flag CLI `--cpu-prof` ή να ορίσετε `cpuProf: true` στη διαμόρφωσή σας.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Αυτό θα δημιουργήσει ένα αρχείο `.cpuprofile` στον κατάλογο `./profiles` (προεπιλογή) για κάθε διεργασία worker. Μπορείτε να φορτώσετε αυτό το αρχείο στο **Chrome DevTools > Performance > Load Profile** για να αναλύσετε την εκτέλεση.

### Προφίλ Heap {#heap-profiling}

Για να καταγράψετε ένα προφίλ Heap, χρησιμοποιήστε το flag CLI `--heap-prof` ή ορίστε `heapProf: true` στη διαμόρφωσή σας.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Αυτό δημιουργεί ένα αρχείο `.heapprofile` στον κατάλογο `./profiles` (χρησιμοποιεί sampling heap profiler). Μπορείτε να το φορτώσετε στο **Chrome DevTools > Memory > Load** για να αναλύσετε τη χρήση μνήμης.

### Μετρικές χρονισμού {#timing-metrics}

Όταν είναι ενεργοποιημένη η δημιουργία προφίλ, το WebdriverIO καταγράφει επίσης αυτόματα μετρικές χρονισμού για τις φάσεις προετοιμασίας, εκτέλεσης και τερματισμού του τεστ σας, βοηθώντας σας να κατανοήσετε πού δαπανάται ο χρόνος.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```