---
id: timeouts
title: Χρονικά όρια
description: "Ρυθμίστε τα χρονικά όρια συνεδρίας του WebDriver, τα χρονικά όρια waitfor του WebdriverIO και τα χρονικά όρια του framework δοκιμών για να διατηρείτε τις δοκιμές αξιόπιστες."
---

Κάθε εντολή στο WebdriverIO είναι μια ασύγχρονη λειτουργία. Ένα αίτημα αποστέλλεται στον διακομιστή Selenium (ή σε μια υπηρεσία cloud όπως το [Sauce Labs](https://saucelabs.com)) και η απόκρισή του περιέχει το αποτέλεσμα μόλις η ενέργεια ολοκληρωθεί ή αποτύχει.

Επομένως, ο χρόνος είναι κρίσιμο στοιχείο σε όλη τη διαδικασία των δοκιμών. Όταν μια ενέργεια εξαρτάται από την κατάσταση μιας άλλης ενέργειας, πρέπει να βεβαιωθείτε ότι εκτελούνται με τη σωστή σειρά. Τα χρονικά όρια παίζουν σημαντικό ρόλο στην αντιμετώπιση αυτών των ζητημάτων.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## Χρονικά όρια WebDriver {#webdriver-timeouts}

### Χρονικό όριο script συνεδρίας {#session-script-timeout}

Μια συνεδρία έχει ένα συσχετισμένο χρονικό όριο script συνεδρίας που καθορίζει τον χρόνο αναμονής για την εκτέλεση ασύγχρονων scripts. Εκτός αν δηλωθεί διαφορετικά, είναι 30 δευτερόλεπτα. Μπορείτε να ορίσετε αυτό το χρονικό όριο ως εξής:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### Χρονικό όριο φόρτωσης σελίδας συνεδρίας {#session-page-load-timeout}

Μια συνεδρία έχει ένα συσχετισμένο χρονικό όριο φόρτωσης σελίδας που καθορίζει τον χρόνο αναμονής για την ολοκλήρωση της φόρτωσης της σελίδας. Εκτός αν δηλωθεί διαφορετικά, είναι 300.000 χιλιοστά του δευτερολέπτου.

Μπορείτε να ορίσετε αυτό το χρονικό όριο ως εξής:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> Το `pageLoad` είναι το όνομα του [χρονικού ορίου](https://www.w3.org/TR/webdriver/#set-timeouts) του WebDriver. Το WebdriverIO v10 δέχεται μόνο αυτό το κλειδί.

### Χρονικό όριο έμμεσης αναμονής συνεδρίας {#session-implicit-wait-timeout}

Μια συνεδρία έχει ένα συσχετισμένο χρονικό όριο έμμεσης αναμονής (implicit wait). Αυτό καθορίζει τον χρόνο αναμονής για τη στρατηγική έμμεσου εντοπισμού στοιχείων κατά τον εντοπισμό στοιχείων με τις εντολές [`findElement`](/docs/api/webdriver#findelement) ή [`findElements`](/docs/api/webdriver#findelements) ([`$`](/docs/api/browser/$) ή [`$$`](/docs/api/browser/$$), αντίστοιχα, όταν εκτελείτε το WebdriverIO με ή χωρίς τον WDIO testrunner). Εκτός αν δηλωθεί διαφορετικά, είναι 0 χιλιοστά του δευτερολέπτου.

Μπορείτε να ορίσετε αυτό το χρονικό όριο μέσω:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## Χρονικά όρια σχετικά με το WebdriverIO {#webdriverio-related-timeouts}

### Χρονικό όριο `WaitFor*` {#waitfor-timeout}

Το WebdriverIO παρέχει πολλές εντολές για αναμονή ώστε τα στοιχεία να φτάσουν σε μια συγκεκριμένη κατάσταση (π.χ. ενεργοποιημένα, ορατά, υπαρκτά). Αυτές οι εντολές δέχονται ένα όρισμα selector και έναν αριθμό χρονικού ορίου, ο οποίος καθορίζει πόσο χρόνο θα πρέπει να περιμένει το instance ώστε το στοιχείο να φτάσει στην κατάσταση αυτή. Η επιλογή `waitforTimeout` σάς επιτρέπει να ορίσετε το καθολικό χρονικό όριο για όλες τις εντολές `waitFor*`, ώστε να μη χρειάζεται να ορίζετε το ίδιο χρονικό όριο ξανά και ξανά. _(Προσέξτε το πεζό `f`!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

Στις δοκιμές σας, μπορείτε τώρα να κάνετε το εξής:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// μπορείτε επίσης να αντικαταστήσετε το προεπιλεγμένο χρονικό όριο αν χρειάζεται
await myElem.waitForDisplayed({ timeout: 10000 })
```

### Ένα στοιχείο που αφαίρεσε η σελίδα {#an-element-that-the-page-removed}

Όταν η σελίδα αφαιρεί ή αποδίδει ξανά ένα στοιχείο, το WebdriverIO το βρίσκει ξανά με τον selector του και περιμένει έως `waitforTimeout`. Αν υπάρχει, η εντολή εκτελείται σε αυτό. Αν όχι, η εντολή αποτυγχάνει με:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (ένα στοιχείο του `$$()`: `… "<selector>" at index <n> …`· ένας γονέας που αφαιρέθηκε: το μήνυμα αφορά τον γονέα)
- `cause`: το σφάλμα stale element reference του driver

Οι `waitUntil` και `waitForEnabled` αποτυγχάνουν με το δικό τους σφάλμα, το οποίο έχει αυτό το σφάλμα ως `cause`. Οι `isDisplayed` και `isExisting` του στοιχείου που αφαιρέθηκε δεν περιμένουν: επιστρέφουν `false`. Για ένα θυγατρικό στοιχείο ενός γονέα που αφαιρέθηκε, περιμένουν και αποτυγχάνουν με αυτό το σφάλμα.

```ts title="test/specs/removed.e2e.ts"
import { $, browser, expect } from '@wdio/globals'

describe('a removed element', () => {
    it('gives the error of an element that was not found again', async () => {
        await browser.url('https://webdriver.io')
        const title = await $('h1')
        await browser.execute(() => document.querySelectorAll('h1').forEach((h1) => h1.remove()))

        const error = await title.getText().then(() => null, (err: Error) => err)
        expect(error?.message).toContain('because element wasn\'t found')
    })
})
```

## Χρονικά όρια σχετικά με το framework {#framework-related-timeouts}

Το framework δοκιμών που χρησιμοποιείτε με το WebdriverIO πρέπει να διαχειρίζεται χρονικά όρια, ειδικά εφόσον όλα είναι ασύγχρονα. Διασφαλίζει ότι η διαδικασία δοκιμών δεν κολλάει αν κάτι πάει στραβά.

Από προεπιλογή, το χρονικό όριο είναι 10 δευτερόλεπτα, που σημαίνει ότι μια μεμονωμένη δοκιμή δεν πρέπει να διαρκεί περισσότερο από αυτό.

Μια μεμονωμένη δοκιμή στο Mocha μοιάζει κάπως έτσι:

```js
it('should login into the application', async () => {
    await browser.url('/login')

    const form = await $('form')
    const username = await $('#username')
    const password = await $('#password')

    await username.setValue('userXY')
    await password.setValue('******')
    await form.submit()

    expect(await browser.getTitle()).to.be.equal('Admin Area')
})
```

Στο Cucumber, το χρονικό όριο εφαρμόζεται σε έναν μεμονωμένο ορισμό βήματος (step definition). Ωστόσο, αν θέλετε να αυξήσετε το χρονικό όριο επειδή η δοκιμή σας διαρκεί περισσότερο από την προεπιλεγμένη τιμή, πρέπει να το ορίσετε στις επιλογές του framework.

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'}
  ]
}>
<TabItem value="mocha">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'mocha',
    mochaOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="jasmine">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'jasmine',
    jasmineOpts: {
        defaultTimeoutInterval: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="cucumber">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'cucumber',
    cucumberOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
</Tabs>

### Χρονικά όρια του Mocha και τα hooks του WebdriverIO {#mocha-timeouts-and-the-webdriverio-hooks}

Μια δοκιμή ή ένα hook του Mocha μπορεί να αλλάξει το δικό του χρονικό όριο με `this.timeout(ms)`. Χρησιμοποιήστε μια `function`, όχι arrow function, για να έχετε πρόσβαση στο `this`. Το WebdriverIO ακολουθεί την αλλαγή, ακόμη και το `this.timeout(0)`, το οποίο απενεργοποιεί το χρονικό όριο. Με το `mochaOpts.parallelMode`, εφαρμόζεται μόνο το `mochaOpts.timeout`: το `this.timeout()` σε μια δοκιμή ή ένα hook προκαλεί σφάλμα, και ένα χρονικό όριο μιας suite ή του `it(...).timeout()` αγνοείται, με μια προειδοποίηση. Δείτε [Παράλληλες δοκιμές σε ένα αρχείο spec](./ParallelTests.md#hooks-and-timeouts).

Το χρονικό όριο μιας δοκιμής περιλαμβάνει τον χρόνο του hook `beforeTest` της, καθώς το Mocha ξεκινά το χρονόμετρο πριν από το hook. Με την [επιλογή επανάληψης](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) του WebdriverIO, όλες οι απόπειρες μιας δοκιμής μοιράζονται ένα χρονικό όριο.

Όταν μια δοκιμή ή ένα hook υπερβεί το χρονικό όριο, το WebdriverIO εκτελεί το `afterTest` (ή το `afterHook`) πριν το Mocha ξεκινήσει την επόμενη δοκιμή, ώστε αυτό το hook να μην μπορεί να εκτελεστεί ταυτόχρονα με την επόμενη δοκιμή. Το Mocha περιμένει για αυτά τα hooks έως ένα ακόμη χρονικό όριο της δοκιμής.