---
id: component-testing
title: Έλεγχος Components
description: "Εκτελέστε unit και component tests σε πραγματικούς browsers με τον WebdriverIO browser runner, που βασίζεται στο Vite, συμπεριλαμβανομένης της ρύθμισης, του test harness και του debugging."
---

Με τον [Browser Runner](/docs/runner#browser-runner) του WebdriverIO μπορείτε να εκτελείτε tests μέσα σε έναν πραγματικό desktop ή mobile browser, χρησιμοποιώντας το WebdriverIO και το πρωτόκολλο WebDriver για να αυτοματοποιείτε και να αλληλεπιδράτε με ό,τι αποδίδεται στη σελίδα. Αυτή η προσέγγιση έχει [πολλά πλεονεκτήματα](/docs/runner#browser-runner) σε σύγκριση με άλλα test frameworks που επιτρέπουν έλεγχο μόνο έναντι του [JSDOM](https://www.npmjs.com/package/jsdom).

## Υποστήριξη browsers {#browser-support}

Ο browser runner εκτελεί το test bundle μέσα στον browser. Αυτό το bundle εκτελείται σε Chrome 90, Edge 90, Firefox 90 και Safari 14.1, καθώς και σε νεότερες εκδόσεις αυτών των browsers.

Τα end-to-end tests εκτελούνται σε Node.js. Ο κώδικας που περνάτε στο [`browser.execute`](/docs/api/browser/execute) εκτελείται αντίθετα στον αυτοματοποιημένο browser, ο οποίος μπορεί να είναι παλαιότερος από τις παραπάνω εκδόσεις. Διατηρήστε αυτόν τον κώδικα σε ES2021.

## Πώς λειτουργεί; {#how-does-it-work}

Ο Browser Runner χρησιμοποιεί το [Vite](https://vitejs.dev/) για να αποδώσει μια σελίδα test και να αρχικοποιήσει ένα test framework ώστε να εκτελεστούν τα tests σας στον browser. Προς το παρόν υποστηρίζει μόνο το Mocha, αλλά τα Jasmine και Cucumber βρίσκονται [στο roadmap](https://github.com/orgs/webdriverio/projects/1). Αυτό επιτρέπει τον έλεγχο κάθε είδους components ακόμη και σε projects που δεν χρησιμοποιούν το Vite.

Ο Vite server εκκινείται από τον WebdriverIO testrunner και ρυθμίζεται έτσι ώστε να μπορείτε να χρησιμοποιείτε όλους τους reporters και τα services όπως συνηθίζατε στα κανονικά e2e tests. Επιπλέον, αρχικοποιεί ένα instance [`browser`](/docs/api/browser) που σας επιτρέπει να έχετε πρόσβαση σε ένα υποσύνολο του [WebdriverIO API](/docs/api) για να αλληλεπιδράτε με οποιαδήποτε στοιχεία στη σελίδα. Όπως και στα e2e tests, μπορείτε να έχετε πρόσβαση σε αυτό το instance μέσω της μεταβλητής `browser` που είναι συνδεδεμένη στο global scope ή εισάγοντάς την από το `@wdio/globals`, ανάλογα με το πώς έχει οριστεί το [`injectGlobals`](/docs/api/globals).

Το WebdriverIO διαθέτει ενσωματωμένη υποστήριξη για τα ακόλουθα frameworks:

- [__Nuxt__](https://nuxt.com/): Ο testrunner του WebdriverIO ανιχνεύει μια εφαρμογή Nuxt και ρυθμίζει αυτόματα τα composables του project σας, ενώ βοηθά στο mocking του Nuxt backend. Διαβάστε περισσότερα στα [έγγραφα του Nuxt](/docs/component-testing/vue#testing-vue-components-in-nuxt)
- [__TailwindCSS__](https://tailwindcss.com/): Ο testrunner του WebdriverIO ανιχνεύει αν χρησιμοποιείτε TailwindCSS και φορτώνει σωστά το περιβάλλον στη σελίδα test

## Ρύθμιση {#setup}

Για να ρυθμίσετε το WebdriverIO για unit ή component testing στον browser, δημιουργήστε ένα νέο project WebdriverIO μέσω:

```bash
npm init wdio@latest ./
# or
yarn create wdio ./
```

Με Yarn 2 ή νεότερο, προσθέστε πρώτα το `nodeLinker: node-modules` στο αρχείο `.yarnrc.yml` του project: το Plug'n'Play δεν υποστηρίζεται.

Μόλις ξεκινήσει ο οδηγός ρύθμισης, επιλέξτε `browser` για την εκτέλεση unit και component testing και επιλέξτε ένα από τα presets αν το επιθυμείτε, διαφορετικά επιλέξτε _"Other"_ αν θέλετε να εκτελείτε μόνο βασικά unit tests. Μπορείτε επίσης να ρυθμίσετε μια προσαρμοσμένη διαμόρφωση Vite αν χρησιμοποιείτε ήδη το Vite στο project σας. Για περισσότερες πληροφορίες δείτε όλες τις [επιλογές του runner](/docs/runner#runner-options).

:::info

__Σημείωση:__ Το WebdriverIO από προεπιλογή εκτελεί τα browser tests σε CI σε headless λειτουργία, π.χ. όταν μια μεταβλητή περιβάλλοντος `CI` έχει οριστεί σε `'1'` ή `'true'`. Μπορείτε να ρυθμίσετε χειροκίνητα αυτή τη συμπεριφορά χρησιμοποιώντας την επιλογή [`headless`](/docs/runner#headless) του runner.

:::

Στο τέλος αυτής της διαδικασίας θα πρέπει να βρείτε ένα `wdio.conf.js` που περιέχει διάφορες ρυθμίσεις του WebdriverIO, συμπεριλαμβανομένης μιας ιδιότητας `runner`, π.χ.:

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

Ορίζοντας διαφορετικά [capabilities](/docs/configuration#capabilities) μπορείτε να εκτελείτε τα tests σας σε διαφορετικούς browsers, παράλληλα αν το επιθυμείτε.

Αν εξακολουθείτε να μην είστε σίγουροι πώς λειτουργούν όλα, παρακολουθήστε το ακόλουθο tutorial για το πώς να ξεκινήσετε με το Component Testing στο WebdriverIO:

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## Test Harness {#test-harness}

Εξαρτάται εξ ολοκλήρου από εσάς τι θέλετε να εκτελείτε στα tests σας και πώς θέλετε να αποδίδετε τα components. Ωστόσο, συνιστούμε να χρησιμοποιείτε το [Testing Library](https://testing-library.com/) ως utility framework, καθώς παρέχει plugins για διάφορα component frameworks, όπως τα React, Preact, Svelte και Vue. Είναι πολύ χρήσιμο για την απόδοση components στη σελίδα test και καθαρίζει αυτόματα αυτά τα components μετά από κάθε test.

Μπορείτε να συνδυάζετε τα primitives του Testing Library με εντολές του WebdriverIO όπως επιθυμείτε, π.χ.:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__Σημείωση:__ η χρήση των μεθόδων render του Testing Library βοηθά στην αφαίρεση των components που δημιουργούνται μεταξύ των tests. Αν δεν χρησιμοποιείτε το Testing Library, βεβαιωθείτε ότι προσαρτάτε τα test components σας σε ένα container που καθαρίζεται μεταξύ των tests.

## Scripts ρύθμισης {#setup-scripts}

Μπορείτε να προετοιμάσετε τα tests σας εκτελώντας αυθαίρετα scripts σε Node.js ή στον browser, π.χ. εισάγοντας styles, κάνοντας mocking σε browser APIs ή συνδεόμενοι σε μια υπηρεσία τρίτων. Τα [hooks](/docs/configuration#hooks) του WebdriverIO μπορούν να χρησιμοποιηθούν για την εκτέλεση κώδικα σε Node.js, ενώ το [`mochaOpts.require`](/docs/frameworks#require) σας επιτρέπει να εισάγετε scripts στον browser πριν φορτωθούν τα tests, π.χ.:

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // παρέχετε ένα script ρύθμισης για εκτέλεση στον browser
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // ρύθμιση του περιβάλλοντος test σε Node.js
    }
    // ...
}
```

Για παράδειγμα, αν θέλετε να κάνετε mocking σε όλες τις κλήσεις [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) στο test σας με το ακόλουθο script ρύθμισης:

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// εκτέλεση κώδικα πριν φορτωθούν όλα τα tests
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // εκτέλεση κώδικα αφού φορτωθεί το αρχείο test
}

export const mochaGlobalTeardown = () => {
    // εκτέλεση κώδικα αφού εκτελεστεί το αρχείο spec
}

```

Τώρα στα tests σας μπορείτε να παρέχετε προσαρμοσμένες τιμές απόκρισης για όλα τα αιτήματα του browser. Διαβάστε περισσότερα για τα global fixtures στα [έγγραφα του Mocha](https://mochajs.org/#global-fixtures).

## Παρακολούθηση αρχείων test και εφαρμογής {#watch-test-and-application-files}

Υπάρχουν πολλοί τρόποι με τους οποίους μπορείτε να κάνετε debugging στα browser tests σας. Ο ευκολότερος είναι να εκκινήσετε τον WebdriverIO testrunner με το flag `--watch`, π.χ.:

```sh
$ npx wdio run ./wdio.conf.js --watch
```

Αυτό θα εκτελέσει αρχικά όλα τα tests και θα σταματήσει μόλις εκτελεστούν όλα. Στη συνέχεια μπορείτε να κάνετε αλλαγές σε μεμονωμένα αρχεία, τα οποία θα εκτελεστούν ξανά μεμονωμένα. Αν ορίσετε ένα [`filesToWatch`](/docs/configuration#filestowatch) που δείχνει στα αρχεία της εφαρμογής σας, θα εκτελεστούν ξανά όλα τα tests όταν γίνονται αλλαγές στην εφαρμογή σας.

## Debugging {#debugging}

Παρόλο που δεν είναι (ακόμη) δυνατό να ορίσετε breakpoints στο IDE σας και να αναγνωρίζονται από τον απομακρυσμένο browser, μπορείτε να χρησιμοποιήσετε την εντολή [`debug`](/docs/api/browser/debug) για να σταματήσετε το test σε οποιοδήποτε σημείο. Αυτό σας επιτρέπει να ανοίξετε τα DevTools και στη συνέχεια να κάνετε debugging στο test ορίζοντας breakpoints στην [καρτέλα sources](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools).

Όταν καλείται η εντολή `debug`, θα λάβετε επίσης ένα Node.js repl interface στο τερματικό σας, που θα λέει:

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

Πατήστε `Ctrl` ή `Command` + `c` ή πληκτρολογήστε `.exit` για να συνεχίσετε με το test.

## Εκτέλεση μέσω Selenium Grid {#run-using-a-selenium-grid}

Αν έχετε ρυθμίσει ένα [Selenium Grid](https://www.selenium.dev/documentation/grid/) και εκτελείτε τον browser σας μέσω αυτού του grid, πρέπει να ορίσετε την επιλογή `host` του browser runner ώστε να επιτρέπεται στον browser να έχει πρόσβαση στον σωστό host όπου εξυπηρετούνται τα αρχεία test, π.χ.:

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // διεύθυνση IP δικτύου του μηχανήματος που εκτελεί τη διεργασία WebdriverIO
        host: 'http://172.168.0.2'
    }]
}
```

Αυτό θα διασφαλίσει ότι ο browser ανοίγει σωστά το κατάλληλο server instance που φιλοξενείται στο instance που εκτελεί τα tests του WebdriverIO.

## Παραδείγματα {#examples}

Μπορείτε να βρείτε διάφορα παραδείγματα για τον έλεγχο components με χρήση δημοφιλών component frameworks στο [αποθετήριο παραδειγμάτων](https://github.com/webdriverio/component-testing-examples) μας.