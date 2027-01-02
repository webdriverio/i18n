---
id: v10-migration
title: Από την v9 στην v10
description: Αναβαθμίστε ένα έργο WebdriverIO v9 στην v10, με όλες τις αλλαγές που σπάνε τη συμβατότητα και ένα skill για coding agent που εφαρμόζει αυτόν τον οδηγό.
---

Αυτός ο οδηγός συγκεντρώνει τις αλλαγές του WebdriverIO `v10` που σπάνε τη συμβατότητα (breaking changes) και τι πρέπει να κάνετε για καθεμία.

Σε αντίθεση με προηγούμενες κύριες εκδόσεις, οι περισσότερες από αυτές τις αλλαγές δεν μπορούν να εφαρμοστούν από το [codemod](https://github.com/webdriverio/codemod) του WebdriverIO, επειδή εξαρτώνται από το τι πραγματικά σημαίνουν τα τεστ σας. Οι [παλιές υπογραφές εντολών](#legacy-command-signatures) παρακάτω είναι μηχανικές αντικαταστάσεις. Κάθε άλλη ενότητα περιγράφει πώς να βρείτε τα σημεία της σουίτας σας που επηρεάζονται.

## Μετάβαση με coding agent {#migrate-with-a-coding-agent}

Δώστε στον agent σας το skill μετάβασης στην v10 και ζητήστε του να μεταφέρει τη σουίτα στο WebdriverIO v10, ακολουθώντας αυτή τη σελίδα. Το skill είναι η διαδικασία: τι να αναζητήσει, ποιο codemod να εκτελέσει και πότε να σταματήσει. Αυτή η σελίδα είναι η πηγή αλήθειας για κάθε αλλαγή.

Εγκαταστήστε το από το έργο που αναβαθμίζετε. Το [skills CLI](https://skills.sh) διαβάζει το [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) από αυτό το αποθετήριο και το γράφει στον κατάλογο skills των agents που επιλέγετε:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

Το `--skill wdio-v10-migration` εγκαθιστά αυτό το skill. Τα skills για εργασία στο αποθετήριο του WebdriverIO επισημαίνονται ως εσωτερικά και δεν προσφέρονται. Το CLI ρωτά για ποιους agents θα γίνει η εγκατάσταση και γράφει το skill στον κατάλογο έργου κάθε agent. Μπορείτε επίσης να επισυνάψετε αυτό το αρχείο στη συνομιλία.

Οι αυστηροί selectors και οι σκέτες λίστες `specs` / `exclude` στις capabilities φαίνονται μόνο όταν εκτελείται η σουίτα. Το skill δεν μπορεί να τα κρίνει μόνο από τον πηγαίο κώδικα.

## Node.js {#nodejs}

Το WebdriverIO v10 απαιτεί Node.js 22.23.4, 24.22.1 ή 26.12.1, ή μεταγενέστερη έκδοση αυτών των γραμμών. Αυτές είναι οι πρώτες εκδόσεις με το [ενημερωμένο σύνολο πιστοποιητικών CA](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) για την παραβίαση της ενδιάμεσης CA της eMudhra. Τα Node.js 18 και 20 δεν υποστηρίζονται πλέον, και τα Node.js 23 και 25 δεν υποστηρίζονται. Το CI καλύπτει τα Node.js 22, 24 και 26.

## Τεστ components {#component-tests}

Ο browser runner εξακολουθεί να εκτελείται σε Chrome 90, Edge 90, Firefox 90 και Safari 14.1 ή νεότερους. Δείτε [Υποστήριξη browsers](/docs/component-testing#browser-support).

Ο κώδικας που περνά στο `browser.execute` παραμένει σε ES2021, ώστε να μπορεί να εκτελείται σε παλαιότερους browsers υπό δοκιμή. Αυτό το ελάχιστο όριο δεν άλλαξε.

## Mocha {#mocha}

Τα `@wdio/mocha-framework` και `@wdio/browser-runner` εξαρτώνται από το [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). Το Mocha 12 χρειάζεται Node.js `^20.19.0 || >=22.12.0`, που καλύπτεται από το ελάχιστο όριο της v10, το Node.js 22.23.4.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

Το `mochaOpts.compilers` καταργήθηκε. Το Mocha αφαίρεσε τη σημαία `--compilers`, που ήταν από καιρό deprecated, οπότε οι αντιστοιχίσεις compilers που έχουν απομείνει αγνοούνται. Φορτώστε transpilers ή άλλα αρχεία ρύθμισης με το `mochaOpts.require`.

Το WebdriverIO ακολουθεί το timeout του Mocha: `this.timeout()` σε ένα τεστ ή hook, και `mochaOpts.timeout: 0`, που απενεργοποιεί το timeout. Στην v9, το WebdriverIO αγνοούσε το `this.timeout()` σε ένα τεστ, και από την 9.22 το `mochaOpts.timeout: 0` έκανε κάθε τεστ να αποτυγχάνει ("Timeout after -3ms"). Το όρισμα `retry` του WebdriverIO δεν εκτελεί ξανά ένα τεστ μετά από timeout. Δείτε [Timeouts του Mocha και τα hooks του WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), επίσης για το `mochaOpts.parallelMode`. Νέο στην v10: [παράλληλα τεστ σε ένα αρχείο spec](./ParallelTests.md) με `mochaOpts.parallelMode` ή `cucumberOpts.parallelMode`, και το [`@wdio/vitest-framework`](./VitestFramework.md) για την εκτέλεση specs του Vitest με `framework: 'vitest'`.

Το `failHookAffectedTests` έχει προεπιλογή `true`. Ένα hook `before` ή `beforeEach` που αποτυγχάνει κάνει να αποτύχουν τα τεστ που παρέλειψε αυτό το hook. Ορίστε το `mochaOpts.failHookAffectedTests` σε `false` για να αναφέρεται μόνο το hook.

Ο τίτλος ενός hook περιέχει την περιγραφή ή το όνομα της συνάρτησης του hook, όπως στο Mocha: `"before each" hook: login for "my test"` για `beforeEach('login', fn)` ή `beforeEach(function login () {})`, ή κανένα όνομα για ανώνυμο hook: `"before each" hook for "my test"`. Στην v9 περιείχε το `wrappedHook`, το όνομα του wrapper του WebdriverIO. Βλέπετε αυτόν τον τίτλο στο σφάλμα ενός τεστ που παρέλειψε ένα αποτυχημένο hook, και στα ονόματα των hooks ριζικού επιπέδου, για παράδειγμα στο Allure.

Χρησιμοποιήστε το `expect-webdriverio` 8, δείτε [expect-webdriverio 8](#expect-webdriverio-8). Το Mocha μπορεί να φορτώσει αυτό το πακέτο δύο φορές σε μία διεργασία· το πακέτο μοιράζεται την κατάσταση των assertions μεταξύ αυτών των αντιγράφων ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Αλλαγές του Mocha 12 που μπορεί να περάσουν μέσω του `mochaOpts`:

- Το `grep` δέχεται σύγχρονες σημαίες RegExp.
- Το `ui` εξακολουθεί να είναι `bdd`, `tdd`, `qunit` ή `exports`. Οι προσαρμοσμένες διεπαφές θα πρέπει να διατηρούν την κατάληξη `*-bdd`, `*-tdd` ή `*-qunit`.
- Το `parallel` εξακολουθεί να μην υποστηρίζεται. Το WDIO διαχειρίζεται τον παραλληλισμό των specs· το pool workers του Mocha θα προκαλέσει σφάλμα αν το ενεργοποιήσετε.

Το Mocha 12 είναι πρωτίστως ESM (`"type": "module"`). Το προγραμματιστικό `require('mocha')` εξακολουθεί να λειτουργεί σε Node 22 μέσω `require(esm)`. Το Mocha CLI του WDIO (`wdio run … --mochaOpts.*`) δεν έχει αλλάξει· το CLI του ίδιου του Mocha χρησιμοποιεί πλέον το `util.parseArgs` αντί για το yargs.

## Cucumber {#cucumber}

Το `@wdio/cucumber-framework` εξαρτάται από το [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

Το Cucumber 13 απαιτεί Node.js 22, 24 ή 26 ή μεταγενέστερο. Δεν εκτελείται σε Node.js 20, 23 ή 25. Το πακέτο του framework δηλώνει το εύρος της v10, το οποίο επίσης αποκλείει τα Node.js 23 και 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

Το `tagExpression` δεν έχει ψευδώνυμο. Αν το ορίσετε, προκαλείται σφάλμα, ώστε ένα φίλτρο που έχει απομείνει να μην εκτελέσει σιωπηλά κάθε σενάριο.

Το Cucumber 13 δεν εξάγει πλέον το `Cli`. Οι προγραμματιστικές εκτελέσεις περνούν από το `runCucumber` του `@cucumber/cucumber/api`, το οποίο ήδη χρησιμοποιεί ο adapter.

Άλλες αλλαγές του Cucumber 13 (διφορούμενες διαδρομές formatter, παράλληλοι workers, `BeforeAll` / `AfterAll`) περιγράφονται στον [οδηγό αναβάθμισης του Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` και profiles {#strict-and-profiles}

Το `cucumberOpts.strict` έχει προεπιλογή `true`, όπως στο Cucumber: ένα εκκρεμές (pending) βήμα κάνει την εκτέλεση να αποτύχει, και οι reporters εξακολουθούν να δείχνουν το βήμα ως pending. Ορίστε `strict: false` για να διατηρήσετε τη συμπεριφορά της v9.

Χρησιμοποιούνται οι τιμές ενός profile ή αρχείου ρυθμίσεων του Cucumber: το αρχείο στο `cucumberOpts.file`, ή, χωρίς αυτό, το προεπιλεγμένο αρχείο του Cucumber στον φάκελο εργασίας (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` ή `.yml`). Μια τιμή στο `cucumberOpts` υπερισχύει του profile· προηγουμένως υπερίσχυαν και οι προεπιλογές του WebdriverIO (για παράδειγμα `retry: 0`), οπότε ένα profile μπορούσε να ορίσει μόνο λίγες επιλογές. Φορτώνονται επίσης οι λίστες `require` και `import` του profile, μαζί με αυτές του `cucumberOpts`. Τα `paths`, `requireModule` και `loader` του profile δεν χρησιμοποιούνται, και ο worker καταγράφει μια προειδοποίηση: χρησιμοποιήστε `specs` και `cucumberOpts.requireModule` (το WebdriverIO έχει τον δικό του loader για TypeScript). Ούτε ένας φάκελος στο `require` ή στο `import` του profile φορτώνεται, με προειδοποίηση: χρησιμοποιήστε ένα glob όπως `features/support/**/*.js`. Αφαιρέστε ένα αρχείο ρυθμίσεων του Cucumber που δεν χρησιμοποιείτε, ή ορίστε `cucumberOpts.file: false`.

### Hooks `BeforeAll` και `AfterAll` {#beforeall-and-afterall-hooks}

Ένα `BeforeAll` / `AfterAll` του Cucumber αναφέρεται πλέον ως hook του feature, είτε πέτυχε είτε απέτυχε (προηγουμένως, ένα αποτυχημένο δεν εμφανιζόταν σε καμία αναφορά). Οι εντολές browser και τα logs κονσόλας του σώματός του ανήκουν στο hook: αυτά ενός `AfterAll` βρίσκονταν προηγουμένως στο τελευταίο βήμα του τελευταίου σεναρίου. Το Allure δείχνει το καθένα ως fixture του feature (ορίστε `disableMochaHooks: true` για να κρύψετε όσα πέτυχαν), και το `@wdio/json-reporter` το καταγράφει στα `hooks` του feature. Τα δικά hooks του WebdriverIO `beforeFeature` / `afterFeature` δεν αναφέρονται.

### Uid του feature {#feature-uid}

Το uid ενός feature του Cucumber είναι η διαδρομή του αρχείου feature από το `rootDir`, όχι το όνομα του αρχείου: `features/admin/login.feature:1:1` αντί για `login.feature:1:1`. Δύο αρχεία feature με το ίδιο όνομα σε διαφορετικούς φακέλους δεν μοιράζονται πλέον uid. Τα `parent` και `fullTitle` ενός σεναρίου χρησιμοποιούν αυτό το uid. Τα `%`, `:` και `#` στη διαδρομή κωδικοποιούνται ως `%25`, `%3A` και `%23`, οπότε το `uid.split(':')[1]` εξακολουθεί να είναι η γραμμή και ένα `#` ξεκινά μόνο έναν αριθμό τμήματος. Σε ομαδοποιημένα specs με τυχαία σειρά, ένα feature που ξεκινά ξανά έχει το uid σουίτας `<uid>#2`.

Με `scenarioLevelReporter: true`, το `historyId` του Allure προέρχεται από το `fullTitle`, οπότε το ιστορικό Allure κάθε σεναρίου ξεκινά από την αρχή με αυτή την αλλαγή. Ξεκινά επίσης από την αρχή όταν αλλάζει το `rootDir` ή η διαδρομή του αρχείου feature. Για να διατηρήσετε ενιαίο ιστορικό για αρχεία ρυθμίσεων σε διαφορετικούς φακέλους, ορίστε το ίδιο `rootDir` σε καθένα από αυτά.

## Jasmine {#jasmine}

Το `@wdio/jasmine-framework` εξαρτάται από το [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). Το Jasmine 6 δοκιμάζεται σε Node.js 20, 22 και 24. Το ελάχιστο όριο της v10, το Node.js 22.23.4, καλύπτει ήδη αυτό το εύρος.

Το `jasmineNodeOpts` αφαιρέθηκε. Ρυθμίστε το Jasmine με το `jasmineOpts`. Αν ορίσετε το `jasmineNodeOpts`, προκαλείται σφάλμα:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

Το `jasmineOpts.failFast` δεν διαβάζεται πλέον. Χρησιμοποιήστε το `jasmineOpts.stopOnSpecFailure`. Ένα `failFast` που έχει απομείνει δεν σταματά τη σουίτα. Το `failFast` του Cucumber είναι διαφορετική επιλογή και εξακολουθεί να λειτουργεί.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

Το `jasmineOpts.stopSpecOnExpectationFailure` αφαιρέθηκε. Χρησιμοποιήστε το `jasmineOpts.oneFailurePerSpec`. Αν ορίσετε το παλιό κλειδί, προκαλείται σφάλμα:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Οι σύγχρονοι matchers του Jasmine είναι ξανά σύγχρονοι. Στην v9, το καθολικό `expect` ήταν το `expectAsync` του Jasmine, οπότε το `expect(1).toBe(1)` επέστρεφε promise. Στην v10, οι ενσωματωμένοι matchers του Jasmine και οι matchers που προσθέτετε με το `jasmine.addMatchers` επιστρέφουν `undefined`. Οι matchers του WebdriverIO, οι ασύγχρονοι matchers του Jasmine και οι matchers του `jasmine.addAsyncMatchers` εξακολουθούν να επιστρέφουν promise, οπότε συνεχίστε να κάνετε `await` σε αυτούς. Δεν χρειάζεται να αλλάξετε το `await expect($('#logo')).toBeDisplayed()` σε `expectAsync()`: το καθολικό `expect` στέλνει τους matchers του WebdriverIO στο `expectAsync` για εσάς. Το `await expect(1).toBe(1)` συνεχίζει να λειτουργεί.

Ένα αποτυχημένο σύγχρονο assertion χωρίς `await` κάνει πλέον το spec να αποτύχει. Στην v9, ήταν ένα απορριφθέν promise: αν τίποτα δεν έκανε `await` σε αυτό, το spec μπορούσε να περάσει, με μόνο ένα unhandled rejection στο log. Μετά την αναβάθμιση, εξετάστε τα specs που αρχίζουν να αποτυγχάνουν. Είχαν μια κρυφή αποτυχία στην v9, και η διόρθωση βρίσκεται στο τεστ ή στην εφαρμογή, όχι στην κλήση του `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: περνούσε ακόμη κι όταν το `onSave` δεν είχε κληθεί
    // v10: αποτυγχάνει όταν το `onSave` δεν έχει κληθεί
    expect(onSave).toHaveBeenCalled()
})
```

Το αποτέλεσμα ενός σύγχρονου matcher είναι πλέον `undefined`, οπότε ένα `.then()` ή `.catch()` πάνω του προκαλεί `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Άλλες συνέπειες αυτής της αλλαγής:

- Το `oneFailurePerSpec` σταματά πλέον το spec στο πρώτο αποτυχημένο assertion του: αμέσως για έναν σύγχρονο matcher, και όταν ολοκληρωθεί το promise για έναν ασύγχρονο matcher με `await`.
- Οι spy matchers του Jasmine λειτουργούν χωρίς `await`. Στην v9, τα `toHaveBeenCalled`, `toHaveSpyInteractions` και `toHaveNoOtherSpyInteractions` αποτύγχαναν με "Does not take arguments", και ένα spy που δεν είχε κληθεί περνούσε χωρίς `await`.
- Το `jasmine.addMatchers` δεν αντικαθίσταται πλέον, οπότε το Jasmine δεν εμφανίζει πια την προειδοποίηση "Monkey patching detected".

Ένα `afterAll` που αποτυγχάνει κάνει πλέον την εκτέλεση να αποτύχει. Στην v9, ο reporter έδειχνε το αποτυχημένο hook, αλλά η εκτέλεση περνούσε. Ένα αρχείο spec που αρχίζει να αποτυγχάνει με αυτόν τον τρόπο είχε μια κρυφή αποτυχία στην v9: διορθώστε το hook.

Το `toHaveSize` έχει δύο σημασίες. Σε μια τιμή του WebdriverIO, είναι ο matcher του WebdriverIO και ελέγχει το μέγεθος του στοιχείου: ένα στοιχείο, έναν πίνακα στοιχείων (συμπεριλαμβανομένου του αποτελέσματος του `$$().filter()`), ένα `Element[]`, ένα multi-remote στοιχείο, έναν browser, ένα browsing context, ένα mock, τον wrapper `some()`, ή ένα promise όπως ένα chainable `$()`. Σε οποιαδήποτε άλλη τιμή, είναι ο matcher του Jasmine και ελέγχει το μήκος. Στην v9, εκτελούνταν πάντα ο matcher του Jasmine.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, σύγχρονο
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, ασύγχρονο
```

Οι τύποι ακολουθούν τους ίδιους κανόνες. Το `@wdio/jasmine-framework` δίνει πλέον στο καθολικό `expect` τους τύπους των matchers του Jasmine, καθώς και των matchers του WebdriverIO και των ασύγχρονων matchers του Jasmine, που επιστρέφουν promise. Αφαιρέστε το `expect-webdriverio/jasmine-wdio-expect-async` από τα `types` στο `tsconfig.json` σας, επειδή δίνει σε κάθε matcher ασύγχρονο τύπο. Προσθέστε το `jasmine` αν δεν υπάρχει:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

Τα `expect.oneOf()` και `expect.multiRemote()` λειτουργούν πλέον και σε specs του Jasmine. Προηγουμένως, δεν υπήρχαν στο `expect` του Jasmine κατά την εκτέλεση.

## expect-webdriverio 8 {#expect-webdriverio-8}

Τα `@wdio/globals`, `@wdio/runner` και `@wdio/browser-runner` απαιτούν το `expect-webdriverio` 8 ως peer dependency. Στην v9, ήταν το `expect-webdriverio` 5, 6 ή 7. Αν το `package.json` σας περιέχει το `expect-webdriverio`, ενημερώστε το στην έκδοση 8 στην ίδια αλλαγή με τα πακέτα `@wdio/*`.

Το `expect-webdriverio` 8 έχει τις δικές του αλλαγές που σπάνε τη συμβατότητα. Ο [οδηγός μετάβασης από v7 σε v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) καταγράφει κάθε αλλαγή και την αντικατάστασή της. Αν ξεκινάτε από το `expect-webdriverio` 5 ή 6, διαβάστε επίσης τον [οδηγό μετάβασης από v5 σε v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): η έκδοση 8 αφαιρεί τα APIs που είχαν γίνει deprecated από την 5.6.9 έως την 6.0.0. Η έκδοση 7 δεν έχει οδηγό μετάβασης. Προσθέτει υποστήριξη multi-remote, και τα `toMatchSnapshot()` και `toMatchInlineSnapshot()` στο `$$()` αποθηκεύουν πλέον το `outerHTML` κάθε στοιχείου: ενημερώστε αυτά τα snapshots. Αυτές οι αλλαγές είναι οι πιο πιθανό να επηρεάσουν μια σουίτα τεστ:

- Το `toHaveText` στο `$$()` συγκρίνει τα στοιχεία δείκτη προς δείκτη. Ένας αναμενόμενος πίνακας σε διαφορετική σειρά από τη σελίδα αποτυγχάνει. Χρησιμοποιήστε τη σειρά της σελίδας, το `expect.oneOf()` ή το `expect.arrayContaining()`.
- Ένας πίνακας αναμενόμενων τιμών σε ένα μεμονωμένο στοιχείο αποτυγχάνει στα `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` και `toHaveElementClass`. Χρησιμοποιήστε το `expect.oneOf()`. Για το `toHaveElementClass`, ένας πίνακας σήμαινε «έχει οποιαδήποτε από αυτές τις κλάσεις»: χρησιμοποιήστε το `expect.oneOf()`, ή ένα assertion για κάθε κλάση όταν το στοιχείο πρέπει να τις έχει όλες.
- Ένας matcher λίστας (`expect.arrayContaining()`, `expect.arrayOf()`) σε ένα μεμονωμένο στοιχείο, ή με το `some()`, προκαλεί σφάλμα. Στο `$$()`, συγκρίνει τις τιμές όλων των στοιχείων μαζί.
- Ένα attribute ή property που λείπει δεν ταιριάζει ποτέ, ούτε με έναν matcher που δέχεται την απουσία τιμής, όπως το `expect.not.stringContaining()`.
- Τα `URL`, `Set`, `Map` και οι δυαδικές τιμές συγκρίνονται βάσει του περιεχομένου τους. Ένα assertion που περνούσε κατά λάθος μπορεί τώρα να αποτύχει.
- Οι βοηθητικοί τύποι δεν είναι πλέον καθολικοί. Ένα αρχείο που χρησιμοποιεί `Test`, `TestResult`, `Scenario` ή `WdioCustomMatchers` χωρίς import αποτυγχάνει με `Cannot find name`: χρησιμοποιήστε τα `Frameworks.Test`, `Frameworks.TestResult` και `Frameworks.Scenario` από το `@wdio/types`, και το `ExpectWebdriverIO.Matchers`.
- Το `setFeatureFlags()` και η επιλογή `featureFlags` αφαιρέθηκαν.
- Αφαιρέθηκαν τα εξής deprecated APIs: `setOptions` (χρησιμοποιήστε `setDefaultOptions`), `getConfig` (χρησιμοποιήστε `getDefaultOptions`), `matchers` (χρησιμοποιήστε `wdioCustomMatchers`), `toHaveAttr` (χρησιμοποιήστε `toHaveAttribute`), `toHaveClass` (χρησιμοποιήστε `toHaveElementClass`), `toBeRequestedWithResponse()` (χρησιμοποιήστε `toBeRequestedWith({ response })`) και `expect-webdriverio/types` (χρησιμοποιήστε `expect-webdriverio/expect-global`).
- Τα hooks `beforeAssertion` και `afterAssertion` λαμβάνουν το όνομα του ψευδωνύμου που κάλεσε το τεστ, για τα `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` και `toBeRequested`. Στην v9, λάμβαναν το όνομα του matcher πίσω από το ψευδώνυμο, για παράδειγμα `toExist` για το `toBeExisting`.
- Σε έναν multi-remote browser, δώστε στο `expect` το αποτέλεσμα του `$$()`. Ένας απλός πίνακας όπως `[...elements]` ή `Array.from(elements)` δεν αναγνωρίζεται ως στοιχεία, και το assertion αποτυγχάνει.

Σε έναν multi-remote browser, ένα assertion ελέγχει κάθε instance, και το `expect.multiRemote()` δίνει μία αναμενόμενη τιμή ανά instance. Δείτε [Assertions σε multiremote](/docs/multiremote#assertions).

Το `autoAssertOnTestEnd: false` τίθεται πλέον σε ισχύ. Η v9 το αγνοούσε, οπότε οι αποτυχίες soft assertions έκαναν πάντα το τεστ να αποτύχει. Αν το ορίζετε, καλέστε το `expect.assertSoftFailures()` στα τεστ σας, ή αφαιρέστε την επιλογή: διαφορετικά μια αποτυχία soft assertion δεν κάνει πλέον το τεστ να αποτύχει.

## Πακέτα drivers {#driver-packages}

Το WebdriverIO v10 ξεκινά τους Firefox, Edge και Safari με `geckodriver` 8, `edgedriver` 8 και `safaridriver` 3. Στην v9, χρησιμοποιούσε `geckodriver` και `edgedriver` 6 ή 7, και `safaridriver` 1 ή 2. Το WebdriverIO τα εγκαθιστά, οπότε δεν χρειάζεται να τα δηλώσετε εσείς. Αν το `package.json` σας περιέχει κάποιο από αυτά, ενημερώστε το στην ίδια αλλαγή με τα πακέτα `@wdio/*`.

Τα `geckodriver` και `edgedriver` έχουν το `@wdio/logger` ως peer dependency, οπότε καταγράφουν μέσω του logger της εγκατάστασης WebdriverIO σας. Στην v9, τα `geckodriver` και `edgedriver` έφερναν το δικό τους αντίγραφο του `@wdio/logger`, και αυτό το δεύτερο αντίγραφο άδειαζε το αρχείο log στο `outputDir`. Εκτελέστε `npm ls @wdio/logger`: κάθε αντίγραφο πρέπει να είναι έκδοση 10. Ένα plugin ή service που εξαρτάται ακόμη από την έκδοση 9 έχει το ίδιο αποτέλεσμα.

Οι [σημειώσεις αναβάθμισης των drivers](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) καταγράφουν κάθε αλλαγή. Οι εξής αλλαγές μπορεί να επηρεάσουν ένα έργο WebdriverIO:

- Οι λήψεις των drivers χρησιμοποιούν τα `HTTPS_PROXY` και `HTTP_PROXY`. Στην v9, οι λήψεις των `geckodriver` και `edgedriver` τα αγνοούσαν. Αν στο περιβάλλον σας έχει οριστεί proxy αλλά το CDN των drivers πρέπει να προσεγγίζεται απευθείας, προσθέστε τον host του στο `NO_PROXY`.
- Το `geckodriver` δεν διαβάζει πλέον το `GECKODRIVER_FILEPATH`. Χρησιμοποιήστε το `GECKODRIVER_PATH`.
- Τα `wdio:edgedriverOptions` και `wdio:safaridriverOptions` δέχονται `spawnOpts`, όπως και το `wdio:chromedriverOptions`.

## Λήψεις browsers {#browser-downloads}

Στην v9, το WebdriverIO αποσυμπίεζε μόνο του τα αρχεία zip των Chrome, Chromium και Chromedriver. Στην v10 χρησιμοποιεί την εντολή συστήματος `unzip` σε Linux και macOS (`tar.exe` ή PowerShell σε Windows). Τα slim Docker images, όπως το `node:24-slim`, δεν την έχουν: εγκαταστήστε την, δείτε [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

Στην v9, οι λήψεις των Chrome, Chromium, Firefox και Chromedriver χρησιμοποιούσαν τα `HTTPS_PROXY` και `HTTP_PROXY`. Στην v10 τα χρησιμοποιούν μόνο όταν το `proxy-agent` είναι εγκατεστημένο στο έργο σας, ή όταν το Node.js εκτελείται με `NODE_USE_ENV_PROXY=1`. Το WebdriverIO καταγράφει μια προειδοποίηση όταν έχει οριστεί μια μεταβλητή proxy αλλά η λήψη θα την αγνοούσε. Δείτε [Proxy για λήψεις browsers και drivers](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Proxy με `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

Το WebdriverIO v10 χρησιμοποιεί το `undici` 8. Στην v9, χρησιμοποιούσε το `undici` 6. Αν οι ρυθμίσεις σας καλούν το `setGlobalDispatcher` από το δικό σας `undici`, ενημερώστε αυτό το πακέτο στην έκδοση 8. Το WebdriverIO δεν βλέπει έναν dispatcher που ορίζει το `undici` 6, ή το `undici` 7 παλαιότερο από την 7.27: τα αιτήματά του τότε παρακάμπτουν αυτόν τον proxy, χωρίς σφάλμα.

## Profile του Chrome σε Windows {#chrome-profile-on-windows}

Στην v9, ένας worker του testrunner σε Windows έδινε στο Chrome τον φάκελο profile `wdio-chrome-<worker id>-<time>` στο `outputDir` (ή στον προσωρινό φάκελο) όταν οι capabilities σας δεν όριζαν `--user-data-dir`. Ο φάκελος έμενε στον δίσκο μετά την εκτέλεση, και δύο sessions ενός worker, για παράδειγμα τα instances ενός multi-remote worker, μπορούσαν να πάρουν τον ίδιο φάκελο.

Στην v10, το WebdriverIO δεν προσθέτει φάκελο profile. Ο ChromeDriver δίνει σε κάθε session το δικό του προσωρινό profile στον προσωρινό φάκελο του συστήματος, και μετά από `reloadSession()`, όπως σε Linux και macOS. Για να διατηρήσετε ένα profile, για παράδειγμα τα crash dumps του `Crashpad`, ορίστε το δικό σας `--user-data-dir`. Το WebdriverIO δεν το αλλάζει ούτε το διαγράφει ποτέ. Δώστε σε κάθε session τον δικό του φάκελο: οι capabilities στο αρχείο ρυθμίσεων διαβάζονται μία φορά από τον launcher, οπότε ορίστε τον φάκελο στο `beforeSession`, που εκτελείται σε κάθε worker:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

Αυτοί οι φάκελοι μένουν στον δίσκο μετά την εκτέλεση: διαγράψτε τους όταν δεν τους χρειάζεστε πλέον.

Σε ρυθμίσεις multi-remote, το `capabilities` έχει μία καταχώριση για κάθε instance: κάντε το ίδιο για κάθε `capabilities[name].capabilities`. Με W3C capabilities, χρησιμοποιήστε το `capabilities.alwaysMatch`.

## Καθολική μεταβλητή multi-remote {#multi-remote-global}

Η καθολική μεταβλητή `multiremotebrowser` με πεζά αφαιρέθηκε, από το `@wdio/globals` και από τις καθολικές μεταβλητές του `eslint-plugin-wdio`. Χρησιμοποιήστε το `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

Τα `specs` και `exclude` στις capabilities δεν διαβάζονται πλέον. Χρησιμοποιήστε τα `wdio:specs` και `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Τα κλειδιά ανώτατου επιπέδου των ρυθμίσεων παραμένουν `specs` και `exclude`. Μια σκέτη λίστα που έχει απομείνει σε μια capability δεν επιλέγει αρχεία για αυτή την capability. Η capability τότε χρησιμοποιεί τα `specs` και `exclude` ανώτατου επιπέδου.

Τα ψευδώνυμα `tunnelIdentifier` και `parentTunnel` αφαιρέθηκαν από τους τύπους επιλογών του Sauce Labs. Χρησιμοποιήστε τα `tunnelName` και `tunnelOwner`.

## `--shard` {#--shard}

Το `--shard` ξεκινά από το 1. Στην v9, το `--shard 0/4` δεν εκτελούσε κανένα spec και περνούσε, και το `--shard 0/1` εκτελούσε όλα τα specs. Και τα δύο αποτυγχάνουν πλέον με `the "shard.current" value has to be an integer between 1 and "shard.total"`. Ένας πίνακας CI με δείκτη που ξεκινά από το 0 πρέπει να χρησιμοποιεί 1 έως 4.

## TypeScript {#typescript}

Οι τύποι `Element`, `MultiRemoteBrowser` και `MultiRemoteElement` που εξήγαγε το `webdriverio` αφαιρέθηκαν. Χρησιμοποιήστε το καθολικό namespace `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

Το `ChainablePromiseElement` δηλώνει πλέον `then`, και το `ChainablePromiseArray` δηλώνει `then`, `catch` και `finally`. Οι chainable τύποι περιγράφουν την τιμή πριν από το `await`. Δεν ταιριάζουν πλέον στην τιμή μετά το `await`:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Δώστε στην τιμή μετά το `await` τον τύπο `WebdriverIO.Element` ή `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Και οι δύο chainable τύποι ταιριάζουν πλέον με το `T extends PromiseLike<unknown>`. Ένας conditional τύπος που ελέγχει για `PromiseLike` ακολουθεί άλλο κλάδο για τα `$()` και `$$()` απ' ό,τι στην v9. Για παράδειγμα, το `Awaited<ChainablePromiseElement>` είναι πλέον `WebdriverIO.Element`, και το `Awaited<ChainablePromiseArray>` είναι `WebdriverIO.ElementArray`.

Οι ιδιότητες ενός `$$()` χωρίς `await` άλλαξαν τύπο. Είναι διαθέσιμες αμέσως, πριν ολοκληρωθεί το query, οπότε διαβάστε τις χωρίς `await` ή `.then()`:

| Ιδιότητα | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | ο γονέας, όχι promise (δείτε παρακάτω) |
| `foundWith` | καμία | η εντολή που βρήκε τη λίστα, π.χ. `$$` ή `custom$$` |
| `props` | καμία | τα επιπλέον ορίσματα αυτής της εντολής |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

Σε ένα αλυσιδωτό query όπως `$('form').$$('input')`, το `parent` είναι το chainable `$('form')` μέχρι να ολοκληρωθεί η λίστα, και το ολοκληρωμένο στοιχείο μετά από αυτό. Κάντε `await` τη λίστα πριν χρησιμοποιήσετε το `parent` ως στοιχείο.

Κατά την εκτέλεση, τα `filter()`, `filterSeries()` και `slice()` σε μια λίστα `$$()` επιστρέφουν λίστα στοιχείων, όχι απλό πίνακα. Το αποτέλεσμα διατηρεί τα `selector`, `foundWith`, `parent` και `props` της αρχικής λίστας. Στην v9, το `filter()` επέστρεφε απλό πίνακα χωρίς αυτές τις ιδιότητες. Οι τύποι δεν το δείχνουν ακόμη αυτό: τα `filter()` και `filterSeries()` δηλώνεται ότι επιστρέφουν `Promise<WebdriverIO.Element[]>`, και το `slice()` επιστρέφει `WebdriverIO.Element[]`, οπότε το TypeScript αναφέρει σφάλμα όταν διαβάζετε αυτές τις ιδιότητες στο αποτέλεσμα.

Το WebdriverIO δεν εκτελεί ξανά το query για την ίδια την παράγωγη λίστα: ένας δείκτης πέρα από το τέλος της δεν περιμένει περισσότερα αποτελέσματα, και δεν επιστρέφει ποτέ στοιχείο που απέκλεισε το φίλτρο. Τα μέλη της εξακολουθούν να είναι τα στοιχεία του αρχικού query, με τα αρχικά τους `selector` και `index`. Αν ένα μέλος γίνει stale, το WebdriverIO το ανακτά ξανά από το αρχικό query σε αυτόν τον δείκτη, που μπορεί να είναι άλλο στοιχείο αν η σελίδα άλλαξε. Κώδικας που εκτελεί ξανά το query μιας λίστας από τις ιδιότητές της, για παράδειγμα `parent[foundWith](selector, ...props)`, παίρνει ολόκληρη τη λίστα, όχι τη φιλτραρισμένη.

Τα δημοσιευμένα πακέτα ορίζουν το `typeScriptVersion` σε 6.0.3, σύμφωνα με την έκδοση TypeScript με την οποία γίνεται το compile αυτού του αποθετηρίου.

Το `browser.mock()` δέχεται το `URLPattern` του `urlpattern-polyfill` και το εγγενές `URLPattern` (καθολικό στο Node.js 24, και με τύπους από τη βιβλιοθήκη `dom` του TypeScript 6).

Το TypeScript 6 κάνει deprecated τα `"moduleResolution": "node"` και `"baseUrl"`, και κάνει το `strict` προεπιλογή. Το `create-wdio` παράγει πλέον `"moduleResolution": "bundler"` για έργα ESM και `"NodeNext"` για έργα CommonJS. Αν ενημερώσετε το TypeScript σε υπάρχον έργο, αλλάξτε αυτές τις επιλογές στο `tsconfig.json` σας.

Για ένα έργο ESM:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

Για ένα έργο CommonJS, χρησιμοποιήστε `NodeNext` και για τις δύο επιλογές, όπως κάνει το `create-wdio`:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

Το TypeScript 6 αλλάζει επίσης την προεπιλογή του `types` σε `[]`, οπότε δεν φορτώνει πλέον κάθε εγκατεστημένο πακέτο `@types/*`. Αν το `tsconfig.json` σας δεν έχει λίστα `types`, καθολικές μεταβλητές όπως τα `describe` και `it` του Mocha αποτυγχάνουν με `Cannot find name`. Καταγράψτε τα πακέτα τύπων που χρησιμοποιούν τα τεστ σας, όπως κάνει το `create-wdio`. Για παράδειγμα, με Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

Το `npm create wdio@latest` γράφει τα `compilerOptions.target` και `compilerOptions.lib` ως `es2024`. Ο έλεγχος τύπων αυτού του αρχείου χρειάζεται TypeScript 5.7 ή νεότερο. Το `tsx`, που εκτελεί τις ρυθμίσεις και τα τεστ, δεν κάνει έλεγχο τύπων, οπότε ένας παλαιότερος compiler έχει σημασία μόνο όταν εκτελείτε εσείς το `tsc`.

Ένα υπάρχον `tsconfig.json` δεν ξαναγράφεται. Μια παραγόμενη ρύθμιση που επεκτείνει άλλη ρύθμιση διατηρεί τα `target` και `lib` της γονικής.

Στο hook `afterAssertion`, ο τύπος του `params.result` είναι πλέον `{ pass, message }`, όπως τον δίνουν οι matchers. Στην v9, ο τύπος ήταν `{ result, message }`, αλλά το `params.result.result` ήταν πάντα `undefined` κατά την εκτέλεση. Διαβάστε το `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

Το `pass` είναι `true` όταν η τιμή ταιριάζει με την αναμενόμενη, ακόμη και με `.not`. Έτσι, με `.not`, το assertion περνά όταν το `pass` είναι `false`. Το hook δεν λέει αν το τεστ χρησιμοποίησε `.not`.

## Hooks εντολών {#command-hooks}

Μια εντολή στοιχείου εκτελεί τα hooks `beforeCommand` και `afterCommand` μία φορά, με τα ορίσματα της εντολής. Στην v9, τα εκτελούσε 2 ή 3 φορές, και η πρώτη κλήση λάμβανε `[]` ως `args`. Μια εντολή που εκτελείται μέσα σε άλλη (για παράδειγμα το `getElementText` στο `getText`) εξακολουθεί να έχει το δικό της ζεύγος. Τα hooks δεν εκτελούνται για τη συνάρτηση συμβάντων `emit`. Ένα hook που μετρά εντολές ή τον χρόνο τους βλέπει κάθε εντολή μία φορά.

Για μια εντολή στοιχείου, το `beforeCommand` εκτελείται πριν το WebdriverIO περιμένει το στοιχείο, οπότε το στοιχείο μπορεί ακόμη να λείπει εκεί. Το `afterCommand` εκτελείται μετά την αναμονή και κάθε επανάληψη, με το αποτέλεσμα ή το σφάλμα της τελευταίας προσπάθειας. Ένα hook που χρειάζεται το στοιχείο που βρέθηκε χρησιμοποιεί το `afterCommand`.

Μια εντολή που έχει αλλαχθεί με `overwriteCommand()`, και ένα αλυσιδωτό query σε promise (`$('a').$('b')`), μπορούν ακόμη να εκτελέσουν τα hooks περισσότερες από μία φορές.

## Reporters {#reporters}

Το συμβάν `result` του browser προωθείται στους reporters ως `client:afterCommand`. Αυτό το payload και ο τύπος `AfterCommandArgs` δεν έχουν πλέον ιδιότητα `name`. Διαβάστε το `command`. Οι προσαρμοσμένες εντολές έστελναν ήδη `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Προσαρμοσμένοι reporters με Cucumber {#custom-reporters-with-cucumber}

Σε σειριακή εκτέλεση, το Cucumber στέλνει πλέον `test:end` μετά από κάθε βήμα (ή κάθε σενάριο με `scenarioLevelReporter`), οπότε το `onTestEnd` εκτελείται όπως με Mocha και Jasmine. Μια προσπάθεια σεναρίου που το Cucumber εκτελεί ξανά με `scenarioLevelReporter` τελειώνει με `onTestRetry` και δεν λαμβάνει `onTestEnd`. Ολοκληρώστε την εργασία σας για ένα τεστ στο `onTestEnd`, και για μια τέτοια προσπάθεια στο `onTestRetry`. Ένας reporter που κάνει αυτή την εργασία στο `onTestPass` ή `onTestFail` καθώς και στο `onTestEnd`, επειδή το Cucumber δεν έστελνε `onTestEnd`, την κάνει πλέον 2 φορές.

Το βήμα που αποτυγχάνει σε μια προσπάθεια που το Cucumber εκτελεί ξανά καλεί πλέον `onTestRetry`, όχι `onTestFail`. Το WebdriverIO αφαιρεί αυτή την προσπάθεια από το `this.counts` πριν καλέσει το `onSuiteRetry`. Δείτε [Προσαρμοσμένος reporter](/docs/customreporter).

### Allure {#allure}

Το `addEnvironment(name, value)` του `@wdio/allure-reporter` αφαιρέθηκε. Δεν είχε κανένα αποτέλεσμα. Ορίστε γραμμές περιβάλλοντος με το [`reportedEnvironmentVars`](/docs/allure-reporter) στις επιλογές του Allure reporter.

### JSON reporter {#json-reporter}

Το `state.failed` μετρά μόνο την τελευταία προσπάθεια ενός τεστ που επαναλήφθηκε. Στην v9, μετρούσε κάθε αποτυχημένη προσπάθεια. Με το `retries` του Mocha, το `retry` του Cucumber με `scenarioLevelReporter` και το `retry` του Vitest, οι προηγούμενες προσπάθειες παραμένουν στο `suites[].tests` με `state: 'failed'` και `retried: true`: παραλείψτε τες όταν το script σας μετρά τεστ. Με το `retry` του Cucumber σε επίπεδο βήματος, οι προηγούμενες προσπάθειες δεν υπάρχουν στο αρχείο. Με Vitest, ένα hook μιας επαναλαμβανόμενης προσπάθειας, και ένα hook του οποίου το σφάλμα είναι η αποτυχία του τεστ του, δεν μετρούν στο `state.failed`.

### JUnit reporter {#junit-reporter}

Σε εκτέλεση multi-remote, το `classname` μιας περίπτωσης τεστ και η ιδιότητα `capabilities` ονομάζουν κάθε instance και τον browser του, για παράδειγμα `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. Στην v9, αυτό το τμήμα ήταν κενό (`.a_test_case`). Ενημερώστε τα φίλτρα σε αυτές τις τιμές. Το ιστορικό αυτών των τεστ στο εργαλείο CI σας ξεκινά από την αρχή μία φορά.

### Cucumber JSON reporter {#cucumber-json-reporter}

Το `wdio-cucumberjs-json-reporter` μεταφέρθηκε στο αποθετήριο του WebdriverIO ως [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). Το πακέτο της κοινότητας είναι μόνο για την v9: εγκαθιστά τα `@wdio/reporter` 9 και `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

Το `reporters: ['cucumberjs-json']` παραμένει ίδιο: το WebdriverIO φορτώνει το `@wdio/cucumberjs-json-reporter` για αυτό το όνομα. Αντικαταστήστε τα imports στα αρχεία βημάτων σας:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Οι επιλογές είναι ίδιες. Τα αρχεία JSON ακολουθούν πιο πιστά τη μορφή Cucumber JSON. Ελέγξτε τα εργαλεία και τα scripts που τα διαβάζουν:

- Το `id` του σεναρίου είναι `<feature id>;<scenario id>`, και `<feature id>;<rule id>;<scenario id>` για σενάριο μέσα σε `Rule:`, όπως στη μορφή Cucumber JSON. Προηγουμένως, τα τμήματα δεν είχαν διαχωριστικό.
- Το `id` του feature διατηρεί χαρακτήρες όπως `:` και `/` (μόνο τα κενά γίνονται `-`), όπως στη μορφή Cucumber JSON. Τα ονόματα των αρχείων JSON δεν αλλάζουν, αλλά ένα τμήμα feature μεγαλύτερο από 200 bytes (για παράδειγμα με πολλούς μη ASCII χαρακτήρες) περικόπτεται και τελειώνει με ένα hash (το Linux επιτρέπει 255 bytes σε όνομα αρχείου), και ένα όνομα συσκευής των Windows όπως `con` ξεκινά με `_`.
- Τα `keyword` του feature και του σεναρίου είναι οι λέξεις-κλειδιά του αρχείου, για παράδειγμα `Scenario Outline` ή `Fonctionnalité`, όπως στη μορφή Cucumber JSON. Προηγουμένως, ήταν πάντα `Feature` και `Scenario`.
- Τα σενάρια και τα βήματα έχουν `line`.
- Τα tags είναι `{ name, line }`, όπως στη μορφή Cucumber JSON· τα tags ενός σεναρίου παίρνουν τη γραμμή του αρχείου feature. Προηγουμένως, ήταν εσωτερικά αντικείμενα του Cucumber με `location`, `id` ή `astNodeId` (τυχαίο σε κάθε εκτέλεση), και τα tags ενός σεναρίου δεν είχαν γραμμή.
- Τα hooks είναι βήματα με `hidden: true` και χωρίς `name`. Προηγουμένως, ένα hook είχε κενό `name`.
- Ένα όρισμα doc string είναι `{ content, line }`. Προηγουμένως, ήταν το κείμενο του doc string.
- Ένα hook που παραλείπει το Cucumber (μετά από αποτυχημένο hook, ή ένα hook που επιστρέφει `'skipped'`) έχει την κατάσταση `skipped`, και ένα hook που επιστρέφει `'pending'` έχει `pending`, όπως στη μορφή Cucumber JSON. Προηγουμένως, ήταν `passed`.
- Η κατάσταση ενός διφορούμενου βήματος είναι `ambiguous`, όπως στη μορφή Cucumber JSON, και το `error_message` του καταγράφει τους ορισμούς βημάτων που ταιριάζουν. Προηγουμένως, ήταν `skipped` χωρίς αιτία, ή `failed` με `cucumberOpts.failAmbiguousDefinitions`.
- Η κατάσταση ενός μη ορισμένου βήματος είναι `undefined`. Προηγουμένως, ήταν `failed`, ή `pending` με `cucumberOpts.ignoreUndefinedDefinitions`.
- Ένα σενάριο που το Cucumber εκτελεί ξανά (`cucumberOpts.retry`) έχει μόνο τα βήματα της τελευταίας του προσπάθειας. Προηγουμένως, είχε τα βήματα όλων των προσπαθειών.
- Με `cucumberOpts.tagsInTitle`, τα ονόματα feature και σεναρίου, τα ids και τα ονόματα αρχείων δεν έχουν tags.
- Όταν ένας worker εκτελεί πολλά αρχεία feature (ομαδοποιημένα specs), ο reporter γράφει ένα αρχείο για κάθε feature. Προηγουμένως, όλα τα σενάρια πήγαιναν στο αρχείο του πρώτου feature.
- Σε session multi-remote, τα μεταδεδομένα προέρχονται από το πρώτο instance.

Τα εξής έλειπαν ή ήταν λάθος προηγουμένως: βήματα `*`, η λέξη-κλειδί των βημάτων `But`, συνημμένα από το hook `before` του WebdriverIO, ένα αντικείμενο που επισυνάπτεται ως `text/plain` (είναι κείμενο JSON, όχι `[object Object]`), και μια συμβολοσειρά JSON που επισυνάπτεται ως `application/json` (μένει ως έχει, δεν κωδικοποιείται δεύτερη φορά). Οι λέξεις-κλειδιά των βημάτων ακολουθούν την κεφαλίδα `# language:` του αρχείου feature, έπειτα το `cucumberOpts.language` (την επιλογή `language` του reporter μόνο όταν δεν έχει οριστεί το `cucumberOpts.language`). Με `cucumberOpts.scenarioLevelReporter: true`, ο reporter δεν γράφει αρχείο και καταγράφει προειδοποίηση: η μορφή χρειάζεται τα βήματα.

### Video reporter {#video-reporter}

Το `wdio-video-reporter` μεταφέρθηκε στο αποθετήριο του WebdriverIO ως [`@wdio/video-reporter`](/docs/video-reporter). Το πακέτο της κοινότητας είναι μόνο για την v9: εγκαθιστά τα `@wdio/reporter` 9 και `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

Το πακέτο της κοινότητας εγκαθιστούσε το ίδιο το ffmpeg. Το `@wdio/video-reporter` όχι: [εγκαταστήστε το ffmpeg](/docs/video-reporter#install-ffmpeg) σε κάθε μηχάνημα που εκτελεί τα τεστ, και στο CI και στα Docker images, ή ορίστε την επιλογή `ffmpegPath` ή τη μεταβλητή περιβάλλοντος `FFMPEG_PATH`. Χωρίς ffmpeg, ο reporter καταγράφει προειδοποίηση και δεν δημιουργεί βίντεο.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

Το `reporters: ['video']` παραμένει ίδιο: το WebdriverIO φορτώνει το `@wdio/video-reporter` για αυτό το όνομα. Αντικαταστήστε τα imports από το `wdio-video-reporter` με `@wdio/video-reporter`. Οι επιλογές είναι ίδιες, με τις εξής αλλαγές:

- Το `snapshotCommands` χρησιμοποιεί το τελευταίο τμήμα των endpoints του W3C WebDriver. Η παλιά προεπιλογή περιείχε επίσης ονόματα του JSON Wire Protocol όπως `buttonup`, `moveto`, `keys` ή `accept_alert`. Αυτά τα ονόματα δεν ταιριάζουν ποτέ με εντολή της v10. Χρησιμοποιήστε τα ονόματα της [προεπιλεγμένης λίστας](/docs/video-reporter#snapshotcommands), για παράδειγμα `actions`, `value` ή `accept`.
- Σε session WebDriver BiDi, ο reporter λαμβάνει επίσης ένα frame μετά τα `url`, `back`, `forward`, `refresh` και `actions`.
- Σε session WebDriver BiDi, ο reporter λαμβάνει τα frames μέσω WebDriver BiDi, και η επόμενη εντολή περιμένει το frame της προηγούμενης εντολής (περίπου 50 έως 70 ms στο Chrome), ώστε κάθε frame να δείχνει τη σελίδα της εντολής του. Προηγουμένως, στο Chrome, ένα στιγμιότυπο οθόνης στην αρχή μιας πλοήγησης WebDriver BiDi μπορούσε να κάνει το τεστ να περιμένει 10 δευτερόλεπτα.
- Σε session multi-remote, μόνο οι εντολές του πρώτου instance λαμβάνουν frame. Προηγουμένως, οι εντολές κάθε instance λάμβαναν frame του πρώτου instance.
- Μια εντολή `GET` μόνο διαβάζει τη σελίδα, οπότε δεν δίνει frame, εκτός με το `recordAllActions`. Προηγουμένως, τα `getUrl`, `getSize` ή `getValue` έδιναν frame, επειδή το τελευταίο τμήμα του endpoint τους (`url`, `rect`, `value`) υπάρχει στο `snapshotCommands`.
- Η ημερομηνία στα ονόματα των αρχείων βίντεο είναι `YYYY-MM-DD--HH-MM-SS-mmm` σε κάθε μηχάνημα. Προηγουμένως, χρησιμοποιούσε τις τοπικές ρυθμίσεις του μηχανήματος.
- Το `videoFormat` δέχεται `webm` (την προεπιλογή) και `mp4`. Προηγουμένως, το `videoFormat: 'default'` δημιουργούσε βίντεο mp4· τώρα καταγράφει προειδοποίηση και δημιουργεί βίντεο webm. Χρησιμοποιήστε `videoFormat: 'mp4'`.
- Με τον Allure reporter, ένα τεστ χωρίς βίντεο δεν λαμβάνει πλέον κενό συνημμένο βίντεο.

### HTML reporter {#html-reporter}

Το `wdio-html-nice-reporter` μεταφέρθηκε στο αποθετήριο του WebdriverIO ως [`@wdio/html-reporter`](/docs/html-reporter). Το παλιό πακέτο είναι μόνο για την v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

Το όνομα του reporter είναι `html`. Αλλάξτε το όνομα στο `reporters` και τα imports:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Οι επιλογές είναι ίδιες. Αλλάξτε επίσης τα εξής:

- Το `ReportEvents` προέρχεται από το `@wdio/html-reporter`. Τα τεστ που χρησιμοποιούν ακόμη το `@rpii/wdio-report-events` λειτουργούν, επειδή και τα δύο στέλνουν τα ίδια συμβάντα.
- Το script γραμμής εντολών είναι το `node_modules/@wdio/html-reporter/build/makeReport.js`. Ήταν το `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- Με Cucumber, η αναφορά μετρά σενάρια, όχι βήματα, και μετρά μόνο την τελευταία προσπάθεια ενός σεναρίου που επαναλήφθηκε.
- Το script `makeReport.js` τερματίζει με κωδικό εξόδου 1 όταν δεν δημιουργεί πλήρη αναφορά, οπότε ένα βήμα CI μπορεί πλέον να αποτύχει. Προηγουμένως, τερμάτιζε πάντα με 0. Τώρα χρησιμοποιεί το όρισμα φακέλου του, δέχεται τον τίτλο της αναφοράς ως τρίτο όρισμα, και δεν ανοίγει browser όταν έχει οριστεί το `CI`.
- Τα αρχεία JSON δεν περιέχουν διαπιστευτήρια. Το `info` διατηρεί μόνο τα πεδία που χρησιμοποιεί η αναφορά, και το `info.capabilities` διατηρεί μόνο τα ονόματα του browser, της πλατφόρμας και της συσκευής. Οι σουίτες δεν έχουν `hooksAndTests`, και το `info.retry` είναι η προσπάθεια του αρχείου spec. Ελέγξτε τα scripts που διαβάζουν αυτά τα αρχεία.

## Το `$` είναι αυστηρό {#-is-strict}

Το `$` αντιπροσωπεύει πλέον __ακριβώς ένα__ στοιχείο. Αν ο selector αντιστοιχεί σε περισσότερα από ένα στοιχεία, η εντολή προκαλεί `StrictSelectorError` αντί να χρησιμοποιεί σιωπηλά το πρώτο αποτέλεσμα:

```js
// v9 — κάνει κλικ στο πρώτο κουμπί, ακόμη κι αν υπάρχουν 12
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Αυτό αντιστοιχεί στους [locators του Playwright](https://playwright.dev/docs/locators#strictness). Το Cypress διαφέρει: τα queries του μπορούν να αντιστοιχούν σε πολλά στοιχεία, και οι εντολές ενεργειών όπως το [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) είναι αυτές που απορρίπτουν εξ ορισμού ένα αντικείμενο με πολλά στοιχεία. Ένας selector που αντιστοιχεί σιωπηλά σε πολλά στοιχεία είναι σχεδόν πάντα ένα λανθάνον bug: περνά σήμερα και αλληλεπιδρά με λάθος στοιχείο μόλις κάποιος προσθέσει ένα δεύτερο κουμπί στη σελίδα.

Ο κανόνας ισχύει για κάθε βήμα μιας αλυσίδας (`$('form').$('input')`) και για κάθε τύπο selector που δέχεται το `$` — selectors συμβολοσειρών (συμπεριλαμβανομένων αυτών που διαπερνούν το shadow DOM), συναρτήσεις JS, mobile selectors και αναφορές σε προσαρμοσμένες στρατηγικές.

### Τι δεν άλλαξε {#what-did-not-change}

- Το `$$` εξακολουθεί να επιστρέφει κανένα ή πολλά στοιχεία.
- Οι ειδικές βοηθητικές εντολές `custom$`, `shadow$` και `react$` δεν είναι αυστηρές — εξακολουθούν να επιστρέφουν το πρώτο τους αποτέλεσμα, όπως και οι αντίστοιχες `$$`.
- Ένας selector που δεν ταιριάζει με τίποτα εξακολουθεί να επιστρέφει ένα στοιχείο που επιλύεται αργότερα (lazily), οπότε το `waitForExist` και η [αυτόματη αναμονή](/docs/autowait) συμπεριφέρονται όπως πριν.
- Η μεταβίβαση αναφοράς στοιχείου, π.χ. `$(await browser.getActiveElement())`, αναφέρεται πάντα σε έναν μόνο κόμβο και δεν ελέγχεται ποτέ.

### Πώς να ελέγξετε τη σουίτα σας {#how-to-audit-your-suite}

Δεν υπάρχει codemod για αυτό: μόνο εσείς μπορείτε να κρίνετε αν ένα δεύτερο αποτέλεσμα είναι bug ή σκόπιμο. Δύο πρακτικές προσεγγίσεις:

1. __Εκτελέστε τη σουίτα σας.__ Κάθε παραβίαση προκαλεί σφάλμα με τον selector και τον αριθμό των αποτελεσμάτων, που συνήθως αρκεί για να τη διορθώσετε επί τόπου.
2. __Ελέγξτε εκ των προτέρων τους ευρείς selectors.__ Για κάθε γενικό `$(...)` στα page objects σας, εκτυπώστε σε πόσα στοιχεία αντιστοιχεί πραγματικά:

   ```js
   console.log(await $$('button').length) // 12 → το `$('button')` είναι πολύ ευρύ
   ```

Στη συνέχεια είτε περιορίστε τον selector — ιδανικά προς ένα query προσανατολισμένο στον χρήστη όπως `$('button=Submit')` ή `$('aria/Submit')`, δείτε [Selectors](/docs/selectors) — είτε δηλώστε ρητά ότι θέλετε το πρώτο αποτέλεσμα:

```js
await $('button[type="submit"]').click()
// ...ή, αν πράγματι εννοείτε το πρώτο
await $$('button')[0].click()
```

### Απενεργοποίηση {#opting-out}

Για ένα μεμονωμένο query:

```js
await $('button', { strict: false }).click()
```

Για ολόκληρο έργο, επαναφέροντας τη συμπεριφορά της v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Ένα στοιχείο θυμάται πώς αναζητήθηκε, οπότε η εκ νέου ανάκτησή του — μετά από stale αναφορά στοιχείου, ή μέσω `waitForExist` — διατηρεί την αυστηρότητα της αρχικής κλήσης.

:::info

Στο παρασκήνιο, ένα αυστηρό `$` στέλνει αίτημα `findElements` αντί για `findElement`, αφού η καταμέτρηση των αποτελεσμάτων είναι ο μόνος τρόπος να επιβληθεί ο κανόνας. Είναι ένα μόνο round trip σε κάθε περίπτωση, αλλά είναι ορατό σε προσαρμοσμένα services και mocks του WebDriver που βασίζονται στην εντολή `findElement`.

:::

## Selectors κειμένου συνδέσμων {#link-text-selectors}

Σε session WebDriver BiDi, τα `=text` και `*=text` ταιριάζουν πλέον μόνο με συνδέσμους, όπως στο WebDriver Classic. Στην v9, σε session BiDi, ταίριαζαν και με άλλα στοιχεία, για παράδειγμα ένα `<button>` με αυτό το κείμενο. Ένας τέτοιος selector δεν βρίσκει πλέον στοιχείο. Για άλλο στοιχείο, δηλώστε το tag του ή χρησιμοποιήστε το προσβάσιμο όνομά του:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

Λειτουργεί επίσης το `aria/Save`. Δείτε [Selectors](/docs/selectors).

## Λίστες στοιχείων πριν από το `await` {#element-lists-before-await}

Από την v10, το `$$()` επιστρέφει ένα [`ElementArray`](/docs/api/browser/$$): έναν πραγματικό πίνακα στον οποίο μπορείτε να κάνετε `await`. Στην v9, ένα `$$()` χωρίς `await` ήταν promise.

| `$$('li')` πριν από το `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | συναρτήσεις | συναρτήσεις, μέχρι να φορτωθεί η λίστα |

Μέχρι να φορτωθεί η λίστα, το `length` είναι promise, και τα `[...list]`, `Array.from(list)` και `for...of` προκαλούν `Cannot synchronously iterate over an element list that has not resolved yet`.

Το ίδιο ισχύει για τα `custom$$`, `shadow$$` και `react$$`, και για το `$$()` σε multi-remote browser. Ένα `$()` χωρίς `await` εξακολουθεί να είναι promise.

Το `await` δίνει την ίδια λίστα, φορτωμένη και χωρίς `then`. Τότε το `length` είναι αριθμός, και τα `for...of`, `[...list]` και `Array.from()` λειτουργούν. Πριν από το `await`, μπορείτε να χρησιμοποιήσετε `for await`, δείκτη (`$$('li')[0]`), `at()`, `slice()` και τις ασύγχρονες μεθόδους επανάληψης (`map`, `filter`, `forEach`, ...). Αυτές οι μέθοδοι δίνουν promise: κάντε `await` στο αποτέλεσμα του `filter()` πριν διαβάσετε δείκτη.

Ένας δείκτης πέρα από το τέλος μιας λίστας `$$(selector)` δεν είναι `undefined`, ακόμη και μετά το `await`. Είναι ένα στοιχείο που περιμένει τη λίστα να φτάσει σε αυτόν τον δείκτη, όπως κάνει το `$$('li')[5]` πριν από το `await`: το `isExisting()` δίνει `false` και μια εντολή όπως το `getText()` προκαλεί `Index out of bounds`, και τα δύο μετά το `waitforTimeout`. Στην v9, το `(await $$('li'))[5]` ήταν `undefined`. Έτσι το `if (list[5])` είναι πάντα αληθές, και το `list.at(5)` δεν είναι ποτέ `undefined`. Συγκρίνετε τον δείκτη με το `length`, που δεν περιμένει:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

Μετά το `await`, ένας αρνητικός δείκτης, και μια λίστα από `slice()` ή `filter()`, δίνουν `undefined` πέρα από το τέλος. Πριν από το `await`, το `list[i]` με ακέραιο δείκτη 0 ή μεγαλύτερο, και το `at()`, δίνουν promise, που είναι πάντα truthy.

Κώδικας που κάνει `await` σε μια τιμή μόνο όταν είναι `Promise`, ή που διαβάζει το `length` χωρίς `await`, δεν προκαλεί σφάλμα. Διαβάζει ένα promise ως μήκος: το `list.length > 0` και ένας βρόχος όπως `for (let i = 0; i < list.length; i++)` βλέπουν `false`, αλλά τα `if (list.length)` και `list.length !== 0` βλέπουν `true`. Κάνετε πάντα `await` στην τιμή. Το `await` σε τιμή που είναι ήδη φορτωμένη δίνει αυτή την τιμή:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## Παλιές υπογραφές εντολών {#legacy-command-signatures}

Η v9 δεχόταν ακόμη παλαιότερες μορφές με ορίσματα θέσης και εμφάνιζε προειδοποίηση. Η v10 δέχεται μόνο το αντικείμενο επιλογών.

Το [codemod](https://github.com/webdriverio/codemod) της v10 ξαναγράφει τα `addCommand` και `overwriteCommand` όταν το τρίτο όρισμα είναι boolean, τα `getHTML(true)` και `getHTML(false)`, και το `getCookies` όταν το φίλτρο είναι συμβολοσειρά ή πίνακας ενός στοιχείου. Μια κλήση `getCookies` με περισσότερα από ένα ονόματα μένει αμετάβλητη, επειδή ένα φίλτρο ταιριάζει με ένα όνομα.

Εγκαταστήστε πρώτα το codemod. Το WebdriverIO δεν εξαρτάται από αυτό.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Χρησιμοποιήστε `--parser=tsx` για αρχεία TypeScript.

### `addCommand` και `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Ένα boolean τρίτο όρισμα είναι σφάλμα TypeScript. Κατά την εκτέλεση προκαλεί:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

Τα `proto` και `instances` ανήκουν στο ίδιο αντικείμενο επιλογών. Παραλείψτε το τρίτο όρισμα για να προσαρτήσετε μια εντολή στον browser.

### `getCookies` {#getcookies}

Τα φίλτρα συμβολοσειράς και πίνακα συμβολοσειρών απορρίπτονται. Περάστε ένα [αντικείμενο φίλτρου cookie](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Μία κλήση φιλτράρει ένα όνομα· καλέστε την ξανά για άλλο όνομα.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

Το `getCookies()` χωρίς ορίσματα εξακολουθεί να επιστρέφει κάθε cookie ορατό στη σελίδα.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

Το `getHTML()` χωρίς ορίσματα εξακολουθεί να περιλαμβάνει το tag του ίδιου του στοιχείου.

### `newWindow` {#newwindow}

Τα `windowName` και `windowFeatures` καταργήθηκαν. Ίσχυαν μόνο για το WebDriver Classic. Η εντολή εξακολουθεί να δέχεται το `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Χρησιμοποιήστε `type: 'tab'` για να ανοίξετε καρτέλα.

Σε session WebDriver BiDi, το `newWindow()` επιστρέφει το νέο [browsing context](/docs/api/browsingContext) και δεν μεταβαίνει σε αυτό. Στην v9 μετέβαινε. Έτσι το `browser.closeWindow()` μετά το `newWindow()` κλείνει πλέον την πρώτη καρτέλα, όχι τη νέα. Εκτελέστε τις εντολές για τη νέα καρτέλα στο context που επιστρέφει το `newWindow()`, και κλείστε την με `closeWindow()` σε αυτό το context:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

Στο TypeScript, ο τύπος του αποτελέσματος είναι `WebdriverIO.BrowsingContext | { handle, type }`, επειδή ένα session WebDriver Classic επιστρέφει το handle του παραθύρου. Σε session BiDi, περιορίστε τον: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

Ο browser μένει στην πρώτη καρτέλα. Αφαιρέστε μια κλήση `switchWindow()` που επέστρεφε σε αυτήν: το `switchWindow` προκαλεί σφάλμα σε session BiDi. Δείτε το [`switchToFrame`](#switchtoframe) για το μοντέλο των browsing contexts.

### `startActivity` {#startactivity}

Γίνεται δεκτό μόνο το αντικείμενο επιλογών. Τα `appWaitPackage`, `appWaitActivity` και `optionalIntentArguments` καταργήθηκαν. Ίσχυαν μόνο για το endpoint HTTP του Appium που αφαιρέθηκε. Το `mobile: startActivity` δεν τα δέχεται, και η μεταβίβασή τους προκαλεί σφάλμα.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## Εντολές που αφαιρέθηκαν {#removed-commands}

Το `browser.throttle` και οι deprecated εντολές `touchAction` αφαιρέθηκαν.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | Το [Actions API](/docs/api/browser/action) με touch pointer, ή οι mobile εντολές [`tap`](/docs/api/mobile/tap) και [`swipe`](/docs/api/mobile/swipe) |

Μια χειρονομία αφής με το Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` σε inputs ημερομηνίας, ώρας, εύρους και χρώματος {#setvalue-on-date-time-range-and-color-inputs}

Σε input τύπου `range`, `date`, `datetime-local`, `month`, `week`, `time` ή `color`, το `setValue` ορίζει πλέον την τιμή απευθείας και πυροδοτεί μόνο τα συμβάντα `input` και `change`. Στην v9, καθάριζε το input και πληκτρολογούσε τα πλήκτρα, οπότε η μορφή μιας ημερομηνίας ακολουθούσε τις τοπικές ρυθμίσεις του browser.

Περάστε την τιμή στη μορφή του input. Μια τιμή που ο browser δεν μπορεί να αναλύσει προκαλεί `The browser rejected the value "<value>" for this input, which keeps its previous value.`, όπως και μια κενή τιμή σε input εύρους:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Χρησιμοποιήστε `2026-10-04` για ημερομηνία, `14:30` για ώρα, `#rrggbb` για χρώμα και αριθμό για εύρος. Μια εφαρμογή ή ένα τεστ που περιμένει συμβάντα πλήκτρων σε αυτά τα inputs δεν λαμβάνει κανένα.

## `uploadFile` {#uploadfile}

Το `browser.uploadFile()` αφαιρέθηκε. Συμπίεζε ένα τοπικό αρχείο και το έστελνε στο endpoint `file` του Selenium, που δεν αποτελεί μέρος του WebDriver ή του WebDriver BiDi. Ορίστε ένα input αρχείου με το [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

Το `setFiles` χρειάζεται session BiDi. Οι διαδρομές ανοίγονται από τον browser. Μια σχετική διαδρομή επιλύεται ως προς το `process.cwd()`. Η προετοιμασία αρχείων του Selenium Grid δεν αποτελεί μέρος της v10. Μια σουίτα που βασιζόταν στο `uploadFile` για να στείλει bytes σε έναν κόμβο πρέπει να τοποθετήσει το αρχείο εκεί όπου μπορεί να το διαβάσει ο browser, και μετά να καλέσει το `setFiles`.

Σε κλασικό τοπικό session, το `element.setValue('/local/path')` εξακολουθεί να πληκτρολογεί μια διαδρομή που ο τοπικός browser μπορεί ήδη να δει. Το ακατέργαστο endpoint του Selenium παραμένει ως `browser.file()` για χρήστες του Grid που το καλούν απευθείας.

## `executeAsync` {#executeasync}

Τα `browser.executeAsync` και `element.executeAsync` αφαιρέθηκαν. Περάστε μια συνάρτηση `async` στο [`execute`](/docs/api/browser/execute). Η τιμή επιστροφής της συνάρτησης, συμπεριλαμβανομένου ενός promise που επιστρέφεται, είναι το αποτέλεσμα της εντολής. Το timeout `script` εξακολουθεί να ισχύει, και σε session WebDriver BiDi: ένα script που εκτελείται περισσότερο αποτυγχάνει με σφάλμα `script timeout`. Για timeout `script` μεγαλύτερο από το [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (180 δευτερόλεπτα από προεπιλογή), αυξήστε και τα δύο.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Αφαιρέστε το callback `done` του WebDriver. Ένα script σε μορφή συμβολοσειράς που περίμενε αυτό το callback ως τελευταίο όρισμα πρέπει αντί γι' αυτό να επιστρέφει promise. Κατά την εκτέλεση, το `executeAsync` δεν είναι συνάρτηση.

## `switchToFrame` {#switchtoframe}

Το `browser.switchToFrame` δεν είναι πλέον δημόσια εντολή.

Σε session WebDriver BiDi, τα `switchFrame` και `switchWindow` προκαλούν σφάλμα. Μια καρτέλα, ένα παράθυρο και ένα frame είναι ένα `WebdriverIO.BrowsingContext` που κρατάτε. Το `browser.url()` πλοηγεί το αρχικό context ανώτατου επιπέδου του session και το επιστρέφει. Το `browser.newWindow()` επιστρέφει το νέο context και δεν μεταβαίνει σε αυτό. Το `context.frame()` επιστρέφει ένα θυγατρικό frame. Το `context.parent` είναι το frame από το οποίο το ανοίξατε.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

Το `context.url` είναι η συμβολοσειρά URL του εγγράφου. Πλοηγήστε ένα context που κρατάτε με το `context.navigate(url)`. Τα μεταδεδομένα φόρτωσης από το `browser.url()` βρίσκονται στο `context.request`.

Σε session Classic, συνεχίστε να καλείτε το `switchFrame` με ένα στοιχείο, ή `null` για το ανώτατο frame. Μια συμβολοσειρά ή συνάρτηση απορρίπτεται εκεί.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

Το κλειδί `page load` του JSON Wire Protocol απορρίπτεται. Χρησιμοποιήστε το `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

Τα `implicit` και `script` δεν έχουν αλλάξει.

## Πρόσβαση σε instances multi-remote {#multi-remote-instance-access}

Ένας multi-remote browser δεν αποθηκεύει πλέον κάθε session ως δική του ιδιότητα. Το ίδιο ισχύει για ένα multi-remote στοιχείο. Τα `getInstance` και `select` είναι ο τρόπος να απευθυνθείτε σε ένα session.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

Μια επέκταση τύπων TypeScript που προσθέτει `myChromeBrowser: WebdriverIO.Browser` στο `WebdriverIO.MultiRemoteBrowser` δεν αντιστοιχεί πλέον σε ιδιότητα κατά την εκτέλεση. Διαγράψτε αυτή την επέκταση και καλέστε το `getInstance`.

Με τον testrunner και το `injectGlobals` ενεργοποιημένο, το όνομα του instance εξακολουθεί να είναι καθολική μεταβλητή (`myChromeBrowser.url(...)`). Αυτή η καθολική μεταβλητή είναι το μεμονωμένο session. Δεν είναι το `browser.myChromeBrowser`.

Τα αποτελέσματα εντολών παραμένουν στη σειρά των capabilities: η πρώτη καταχώριση ανήκει στο πρώτο κλειδί του αντικειμένου capabilities.

Το `browser.$$()` σε multi-remote browser επιστρέφει ένα `WebdriverIO.MultiRemoteElementArray`, όχι έναν απλό `MultiRemoteElement[]`. Εξακολουθεί να είναι πίνακας, οπότε η ανάγνωση δείκτη όπως `elements[0]` συνεχίζει να λειτουργεί.

Οι μέθοδοί του `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` και `reduce` είναι ασύγχρονες, όπως σε ένα `WebdriverIO.ElementArray`, και επιστρέφουν promise, ακόμη και μετά το `await`. Το ίδιο ισχύει για τις λίστες που επιστρέφουν τα `custom$$()`, `react$$()` και `shadow$$()`. Στην v9 αυτές ήταν οι σύγχρονες μέθοδοι ενός απλού πίνακα:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

Τα `custom$()`, `react$()` και, σε στοιχείο, τα `shadow$()`, `nextElement()`, `previousElement()` και `parentElement()` επιστρέφουν ένα `WebdriverIO.MultiRemoteElement`, όπως κάνει το `$()`. Στην v9 επέστρεφαν ένα στοιχείο ανά instance σε απλό πίνακα. Διαβάστε το στοιχείο ενός browser με το `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

Τα `custom$$()`, `react$$()` και, σε στοιχείο, το `shadow$$()` επιστρέφουν ένα `WebdriverIO.MultiRemoteElementArray`, όπως κάνει το `$$()`. Στην v9 επέστρεφαν μία λίστα ανά instance σε απλό πίνακα. Κάθε καταχώριση απευθύνεται σε κάθε instance. Ένα instance που βρίσκει λιγότερα στοιχεία δεν έχει στοιχείο σε αυτόν τον δείκτη:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

Το `WebdriverIO.MultiRemoteElement['selector']` έχει τον τύπο `Selector`, όπως και το `WebdriverIO.Element['selector']`. Στην v9 είχε τον τύπο `string`, αλλά η τιμή μπορούσε να είναι επίσης συνάρτηση ή αναφορά σε προσαρμοσμένη στρατηγική. Κώδικας TypeScript που το χρησιμοποιεί ως συμβολοσειρά, για παράδειγμα `element.selector.includes('…')`, πρέπει πρώτα να ελέγξει τον τύπο.

Τα `WDIO_ENABLE_MULTI_REMOTE_SELECT` και `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` αφαιρέθηκαν. Το `select()` είναι πάντα διαθέσιμο, και το `$$()` επιστρέφει πάντα τον πίνακα στοιχείων που περιγράφεται παραπάνω. Διαγράψτε και τις δύο μεταβλητές.

## Δυαδικές αποκρίσεις mock {#binary-mock-responses}

Τα `mock.respond()` και `mock.respondOnce()` δέχονται payloads `Uint8Array` και `ArrayBuffer`, συμπεριλαμβανομένου ενός polyfilled `Buffer` σε τεστ components χωρίς καθολικό `Buffer`.

Το `mock.getBinaryResponse()` έχει πλέον τύπο `Uint8Array | null`. Εξακολουθεί να επιστρέφει `Buffer` στο Node.js, αλλά επιστρέφει `Uint8Array` στον browser. Για να χρησιμοποιήσετε μεθόδους ειδικές για το Buffer στο Node.js, μετατρέψτε πρώτα ένα αποτέλεσμα που δεν είναι null:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Network mocks σε multi-remote {#multi-remote-network-mocks}

Το `browser.mock()` σε multi-remote browser επιστρέφει ένα `WebdriverIO.MultiRemoteMock`, όχι πίνακα από mocks. Τα `respond`, `restore` και οι άλλες μέθοδοι mock εκτελούνται σε κάθε instance. Διαβάστε τα αιτήματα που καταγράφηκαν από το mock για έναν browser. Χρησιμοποιήστε τον τύπο `WebdriverIO.MultiRemoteMock` από το καθολικό namespace `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

Το `getInstance` προκαλεί `Multi-remote object has no instance named "<name>"` όταν το όνομα δεν είναι ένα από τα `instances`. Ένα mock από το `browser.select('myFirefoxBrowser', 'myChromeBrowser')` παραθέτει αυτά τα instances με αυτή τη σειρά, που μπορεί να διαφέρει από το `browser.instances`. Μην υποθέτετε ότι το `mocks[0]` είναι συγκεκριμένος browser.

## Αποκρίσεις mock που παρακάμπτουν το backend {#mock-responses-that-skip-the-backend}

Το `mock.respond(..., { fetchResponse: false })` δεν καλεί το backend. Στην v9, ένα mock που φιλτράριζε επίσης σε `statusCode` ή `responseHeaders` αγνοούσε αυτό το φίλτρο και απαντούσε σε κάθε αίτημα που ταίριαζε. Στην v10, τα `respond()` και `respondOnce()` προκαλούν σφάλμα, επειδή αυτά τα φίλτρα μπορούν να κριθούν μόνο από την απόκριση του backend.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Για να διατηρήσετε το φίλτρο, παραλείψτε το `fetchResponse` ώστε το mock να ανακτήσει την απόκριση, να ελέγξει την κατάσταση ή τις κεφαλίδες, και μετά να αντικαταστήσει το σώμα.

## Mocks και `reloadSession` {#mocks-and-reloadsession}

Το `browser.reloadSession()` επαναφέρει (restore) τα mocks του παλιού session. Σταματούν να απαντούν σε αιτήματα, τα `calls` τους καθαρίζονται, και τα `respond()`, `abort()` ή `request()` πάνω τους προκαλούν `This can't be done on restored mock`. Στην v9, τα `calls` παρέμεναν αναγνώσιμα μετά την επαναφόρτωση. Διαβάστε τα `calls` πριν από την επαναφόρτωση, και δημιουργήστε ξανά τα mocks μετά από αυτήν.

## Αναφορές στοιχείων {#element-references}

Τα ids στοιχείων χρησιμοποιούν το κλειδί W3C WebDriver `element-6066-11e4-a52e-4f735466cecf` και την ιδιότητα `elementId`. Το πεδίο `ELEMENT` του JSON Wire Protocol δεν αποτελεί πλέον μέρος της σύμβασης στοιχείων.

Το `WebdriverIO.Element` δεν δηλώνει πλέον `ELEMENT`. Διαβάστε το `element.elementId`, που εκθέτουν ήδη τα instances στοιχείων.

Το `browser.execute`, και τα ενσωματωμένα scripts που στέλνουν ένα στοιχείο στη σελίδα (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` και τα υπόλοιπα), περνούν μόνο την αναφορά W3C:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

Ένα σώμα find-element που περιέχει μόνο `{ ELEMENT: '...' }` δεν είναι στοιχείο. Συμπεριλάβετε το κλειδί W3C. Αν υπάρχουν και τα δύο κλειδιά, το WebdriverIO χρησιμοποιεί το id του W3C.

Το Jasmine εκτυπώνει το αποτέλεσμα ενός αλυσιδωτού `$()` μέσω του `toJSON`. Αυτή η τιμή είναι η ίδια αναφορά W3C, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

Με WebDriver BiDi, ένα script που επιστρέφει `NodeList` (για παράδειγμα από το `querySelectorAll`) ή `HTMLCollection` (για παράδειγμα `element.children`) δίνει πλέον λίστα αναφορών στοιχείων, όπως κάνει το WebDriver Classic. Στην v9 έδινε ακατέργαστες τιμές BiDi, οπότε το `browser.execute` επέστρεφε αντικείμενα που δεν είναι στοιχεία, και μια στρατηγική `custom$` ή `custom$$` που επέστρεφε `querySelectorAll(...)` δεν έβρισκε στοιχείο. Μια λύση παράκαμψης όπως `Array.from(document.querySelectorAll(...))` εξακολουθεί να λειτουργεί, και μπορείτε να την αφαιρέσετε:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## React selectors {#react-selectors}

Τα `react$` και `react$$` λειτουργούν πλέον με React 16 έως 19, για εφαρμογή που ξεκινά με `createRoot` ή με `ReactDOM.render`. Προηγουμένως, τα `browser.react$` και `browser.react$$` αποτύγχαναν με React 18 και μεταγενέστερα (`Could not find the root element of your application`), και σε κάθε έκδοση ένα αποτέλεσμα μπορούσε να προέρχεται από το render πριν από την τελευταία ενημέρωση, οπότε ένα component που προστέθηκε από αλλαγή κατάστασης δεν βρισκόταν.

Σε σελίδα όπου το React δεν έχει κάνει ακόμη render μια ρίζα, οι εντολές περιμένουν πλέον έως 5 δευτερόλεπτα γι' αυτήν πριν αποτύχουν. Προηγουμένως, αποτύγχαναν αμέσως, οπότε μια εφαρμογή που ξεκινούσε αργά δεν βρισκόταν.

Οι εντολές δεν χρησιμοποιούν πλέον τη βιβλιοθήκη [resq](https://github.com/baruchvlz/resq), και το WebdriverIO δεν την εγκαθιστά πλέον. Οι κανόνες των selectors δεν αλλάζουν (δείτε [React Selectors](/docs/selectors#react-selectors)), με τις εξής εξαιρέσεις:

- Το `react$` με `props` και `state` βρίσκει ένα component που ταιριάζει και με τα δύο. Προηγουμένως, αγνοούσε τα `props` όταν δινόταν και `state`.
- Το `react$$` δίνει κάθε κόμβο DOM μία φορά. Προηγουμένως, ένα higher-order component και το παιδί του έδιναν το ίδιο στοιχείο δύο φορές σε ορισμένους browsers.
- Ένα fragment που περιέχει fragment δίνει μία επίπεδη λίστα κόμβων. Προηγουμένως, το `react$` μπορούσε να επιστρέψει λίστα.
- Ένα φίλτρο με τιμή `null` λειτουργεί. Προηγουμένως, αποτύγχανε με `Cannot convert undefined or null to object`.
- Χωρίς εμβέλεια στοιχείου, οι εντολές αναζητούν σε όλες τις ρίζες React της σελίδας, με τη σειρά του εγγράφου, και σε ρίζες μέσα σε άλλες ρίζες και σε ρίζες μέσα σε ανοιχτά shadow roots. Το `react$` δίνει το πρώτο αποτέλεσμα. Προηγουμένως, αναζητούσαν μόνο στην πρώτη ρίζα, ακόμη και σε μία που το React δεν είχε κάνει ακόμη render ή είχε κάνει unmount, και δεν αναζητούσαν σε shadow roots. Σε σελίδα με περισσότερες από μία ρίζες, το `react$$` μπορεί τώρα να δώσει περισσότερα στοιχεία: για να αναζητήσετε σε μία μόνο ρίζα, καλέστε την εντολή στον container της, για παράδειγμα `$('#root').react$$('MyComponent')`.
- Στον container μιας ρίζας μέσα σε άλλη ρίζα, οι εντολές αναζητούν στην εσωτερική ρίζα. Προηγουμένως, αναζητούσαν στην εξωτερική ρίζα.
- Στο browsing context ενός frame, και σε στοιχείο ενός frame, οι εντολές λειτουργούν. Προηγουμένως, η εντολή context αποτύγχανε με `this.executeScript is not a function`, και η εντολή στοιχείου αποτύγχανε με `Could not find instance of React in given element`.

Το εσωτερικό script `webdriverio/scripts/resq` αφαιρέθηκε.

## Component testing {#component-testing}

Το `@wdio/browser-runner` επανεξάγει τα `fn`, `spyOn` και τους τύπους mock από το `@vitest/spy` 5 (προηγουμένως 3). Ένα mock που ο κώδικάς σας καλεί με `new` χρειάζεται υλοποίηση `function` ή `class`. Μια arrow function προκαλεί `is not a constructor`, και το `mockReturnValue` προκαλεί σφάλμα όταν το mock καλείται με `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

Για άλλες αλλαγές στα spies, δείτε τον [οδηγό μετάβασης του Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

Το `webdriverio` δέχεται `puppeteer-core` `>=24 <26`, συμπεριλαμβανομένου του Puppeteer 25. Τα `getPuppeteer()` και `@wdio/lighthouse-service` δοκιμάζονται με αυτή τη γραμμή.

## ESLint {#eslint}

Το `eslint-plugin-wdio` απαιτεί ESLint 10. Το ESLint 9 έφτασε στο [τέλος ζωής](https://eslint.org/version-support/) στις 2026-08-06 και δεν υποστηρίζεται πλέον. Με TypeScript, χρησιμοποιήστε `typescript-eslint` 8.56.0 ή μεταγενέστερο.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

Το `eslint-plugin-wdio` εξάγει μόνο το flat config `flat/recommended`. Το όνομα eslintrc `plugin:wdio/recommended` αφαιρέθηκε.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

Η προτεινόμενη ρύθμιση μεταβαίνει στον κανόνα `wdio/no-floating-promise`, που γνωρίζει τους τύπους, στη θέση του `wdio/await-expect`, όταν είναι εγκατεστημένο το πακέτο `typescript-eslint`. Η εγκατάσταση μόνο του `@typescript-eslint/eslint-plugin` δεν αρκεί.

```sh
npm install --save-dev typescript typescript-eslint
```

Σε αυτή τη λειτουργία, η ρύθμιση αναλύει κάθε αρχείο που ταιριάζει με το project service του TypeScript. Περιορίστε την σε αρχεία TypeScript, και βεβαιωθείτε ότι αποτελούν μέρος ενός `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

Ένα αρχείο JavaScript που ταιριάζει αλλά δεν ανήκει στο έργο TypeScript, όπως το `wdio.conf.js`, αποτυγχάνει με "was not found by the project service". Για να κάνετε lint και σε αρχεία JavaScript, ορίστε `"allowJs": true`, προσθέστε τα στο `include` του `tsconfig.json`, και διευρύνετε το μοτίβο σε `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Προσαρμοσμένα frameworks {#custom-frameworks}

Το `setupExpect` σε adapter προσαρμοσμένου framework δεν δέχεται πλέον `Map` από matchers, και ο runner δεν προσθέτει πλέον μέθοδο `entries` στο αντικείμενο των matchers. Κάντε επανάληψη με `Object.entries(wdioMatchers)`.

## Profile του Firefox {#firefox-profile}

Το `@wdio/firefox-profile-service` δεν αντιμετωπίζει πλέον το `legacy` ως επιλογή του service. Αυτή η σημαία ίσχυε μόνο για Firefox 55 και παλαιότερους. Διαγράψτε την. Ένα `legacy: true` που έχει απομείνει γράφεται στο profile ως προτίμηση με όνομα `legacy`.

## Shared store service {#shared-store-service}

Τα `get`, `getValue` και `getValueFromPool` του `@wdio/shared-store-service` επιστρέφουν ένα αποθηκευμένο `null` ως `null`. Στην v9, επέστρεφαν `undefined`. Τα `get` και `getValue` εξακολουθούν να επιστρέφουν `undefined` για κλειδί που δεν υπάρχει. Αν καθαρίζετε μια τιμή με `set(key, null)`, ελέγξτε επίσης για `null`.

## Πρωτόκολλο WebDriver {#webdriver-protocol}

Κάθε session είναι session [W3C WebDriver](https://w3c.github.io/webdriver/). Το WebdriverIO δεν μιλά το JSON Wire Protocol ούτε το Mobile JSON Wire Protocol. Η v9 αφαίρεσε αυτές τις εντολές. Η v10 καταργεί επίσης το περίβλημα απόκρισης που χρησιμοποιούσαν αυτά τα πρωτόκολλα, οπότε ένας server που το επιστρέφει ακόμη δεν μπορεί να ξεκινήσει session.

Το `browser.isW3C` αφαιρέθηκε, μαζί με την τιμή που προωθούνταν προηγουμένως στο μήνυμα `sessionStarted` του worker. Η μεταβίβαση του `isW3C` στο `attach` αγνοείται. Το σύνολο εντολών BiDi παραμένει στον client. Μια ενεργή σύνδεση BiDi εξακολουθεί να εξαρτάται από το `webSocketUrl`.

### `browser.back()` και `browser.forward()` σε BiDi {#browserback-and-browserforward-on-bidi}

Οι κλήσεις παραμένουν `await browser.back()` και `await browser.forward()`. Καμία από τις δύο εντολές δεν δέχεται όρισμα ούτε επιστρέφει τιμή.

Σε session BiDi αυτές οι εντολές καλούν το `browsingContext.traverseHistory` με `delta` `-1` ή `1` στο browsing context ανώτατου επιπέδου, και μετά περιμένουν την ετοιμότητα εγγράφου στην οποία αντιστοιχεί το `pageLoadStrategy`. Το `none` επιστρέφει όταν γίνει δεκτή η εντολή διάσχισης. Το `eager` περιμένει το `browsingContext.domContentLoaded`. Το `normal`, η προεπιλογή, περιμένει το `browsingContext.load`. Μια επαναφορά από back-forward cache δεν εκπέμπει αυτά τα συμβάντα· η εντολή επιστρέφει όταν το `readyState` του δεσμευμένου εγγράφου ταιριάζει ήδη με τη στρατηγική. Η αναμονή χρησιμοποιεί το timeout φόρτωσης σελίδας του session (`timeouts.pageLoad`, 300000 ms όταν δεν έχει οριστεί). Τα sessions Classic εξακολουθούν να στέλνουν σε `POST /session/:sessionId/back` και `POST /session/:sessionId/forward`.

Μια καταχώριση ιστορικού που λείπει εξακολουθεί να απορρίπτεται. Σε BiDi το μήνυμα προέρχεται από το `browsingContext.traverseHistory` και περιέχει `no such history entry`, αντί για το κείμενο σφάλματος του κλασικού WebDriver. Μια διάσχιση που δεν φτάνει ποτέ στην αναμενόμενη ετοιμότητα απορρίπτεται με `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` ή `browsingContext.load`.

### Απόκριση νέου session {#new-session-response}

Το Create Session πρέπει να επιστρέφει το σώμα W3C. Το WebdriverIO διαβάζει τα `value.sessionId` και `value.capabilities`:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

Ένα σώμα JSON Wire Protocol απορρίπτεται. Αυτό το σώμα τοποθετεί τα `sessionId` και `status` δίπλα στο `value`, και τις capabilities μέσα στο ίδιο το `value`:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

Η δημιουργία του session τότε προκαλεί `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` Το ίδιο σφάλμα εμφανίζεται όταν λείπει το `value.capabilities`, ακόμη κι αν υπάρχει το `value.sessionId`.

Ένα επίπεδο αντικείμενο capabilities στις ρυθμίσεις σας εξακολουθεί να είναι έγκυρο. Το WebdriverIO περικλείει το `{ browserName: 'chrome' }` σε `alwaysMatch` πριν στείλει το αίτημα. Κλειδιά με πρόθεμα vendor αναμεμειγμένα με κλειδιά εκτός του συνόλου capabilities του W3C εξακολουθούν να απορρίπτονται. Τοποθετήστε τις ρυθμίσεις του vendor στα `sauce:options`, `bstack:options`, `appium:options` ή σε άλλο κλειδί με πρόθεμα.

### Αποκρίσεις εντολών {#command-responses}

Το αποτέλεσμα μιας εντολής είναι `{ "value": … }`. Το HTTP 200 χωρίς `error` στο `value` σημαίνει επιτυχία. Ένα στοιχείο που λείπει είναι HTTP 404 με το `value.error` ορισμένο σε `"no such element"`, κάτι που εξακολουθεί να επιτρέπει lazy αναζήτηση στοιχείου. Ένα αριθμητικό `status` στο σώμα αγνοείται, συμπεριλαμβανομένων του `status: 0` και του παλιού κωδικού `status: 7` ("no such element"). Στείλτε αντ' αυτού το αντικείμενο σφάλματος W3C.

Τα περισσότερα σωστά διαμορφωμένα σφάλματα W3C, όπως `session not created`, `timeout`, `script timeout`, `javascript error` ή `unknown command`, δεν επαναλαμβάνονται. Στην v9, το WebdriverIO έστελνε ξανά αυτά τα αιτήματα, έως [`connectionRetryCount`](/docs/configuration#connectionretrycount) φορές. Αυτή η επιλογή εξακολουθεί να ισχύει για αποτυχίες δικτύου, κωδικούς κατάστασης HTTP που επιδέχονται επανάληψη και `unknown error`. Αν ένα Grid ή cloud service μπορεί να αρνηθεί ένα session για λίγο, χρησιμοποιήστε το [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

Ο εξαγόμενος τύπος σφάλματος `JSONWPCommandError` είναι πλέον `SessionRequestError`.

### Servers {#servers}

Οι drivers με τους οποίους εκτελείται το WebdriverIO μιλούν ήδη W3C στη σύνδεση του client:

- Ο ChromeDriver είναι W3C από προεπιλογή από το Chrome 75. Ο Edge που βασίζεται σε Chromium ακολουθεί το ίδιο. Ο τρέχων ChromeDriver εξακολουθεί να δέχεται το `goog:chromeOptions.w3c: false`, που επαναφέρει αυτό το session στο παλιό πρωτόκολλο. Το WebdriverIO δεν υποστηρίζει αυτή την αλλαγή.
- Οι geckodriver και safaridriver της Apple είναι μόνο W3C. Μια απόκριση του Safari που παραλείπει τα `platformName` ή `browserVersion` εξακολουθεί να είναι W3C.
- Τα Selenium 4 και Grid 4 μιλούν W3C. Το Grid σταμάτησε να μεταφράζει το JSON Wire Protocol στην 4.9.
- Το Appium 2 εγκατέλειψε το JSON Wire Protocol και το Mobile JSON Wire Protocol. Το Appium 3 εγκατέλειψε επίσης τις εναπομείνασες μορφές παραμέτρων. Η v10 απαιτεί Appium 3, όπως περιγράφεται παρακάτω. Ένα mobile session που παραλείπει το `setWindowRect` εξακολουθεί να είναι W3C· αυτή η capability σημαίνει ότι η συσκευή δεν μπορεί να αλλάξει μέγεθος παραθύρου.

Οι εξής servers μιλούν ακόμη JSON Wire Protocol και δεν υποστηρίζονται: Selenium 3, PhantomJS, EdgeHTML (`--jwp`) και WinAppDriver με απευθείας σύνδεση. Ο Appium Windows driver παραμένει υποστηριζόμενος ως client W3C. Μεταφράζει εντολές προς το WinAppDriver, συμπεριλαμβανομένου του Get Element Property προς το endpoint attribute. Στρέψτε το WebdriverIO στο Appium, όχι στη θύρα του WinAppDriver.

Το [`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) δεν κάνει αυτούς τους servers να λειτουργούν με την v10. Η εκκίνηση του session εξακολουθεί να απαιτεί το σώμα W3C παραπάνω, και τα αποτελέσματα εντολών εξακολουθούν να αγνοούν ένα αριθμητικό `status`. Μείνετε στο WebdriverIO 9 αν αυτός ο server εξακολουθεί να είναι απαραίτητος.

Το `webdriver.remote.sessionid` δεν χαρακτηρίζει πλέον ένα αυτόνομο session του Selenium. Το Selenium Grid 4 εξακολουθεί να ανιχνεύεται από το `se:cdp`.

Το κλειδί timeout `page load` καλύπτεται στο [`setTimeout`](#settimeout). Τα ids στοιχείων καλύπτονται στις [Αναφορές στοιχείων](#element-references). Σε desktop, το `[name="..."]` είναι CSS selector. Η στρατηγική εντοπισμού `name` παραμένει για mobile sessions.

## Appium {#appium}

Το WebdriverIO 10 απαιτεί **Appium 3** και τρέχοντες επίσημους drivers (UiAutomator2, XCUITest, Espresso, Windows, Mac2 κ.λπ.). Τα Appium 1.x και 2.x δεν υποστηρίζονται. Μείνετε στο WebdriverIO 9 αν δεν μπορείτε να αναβαθμίσετε τον server.

```sh
npm i -D appium@^3
appium driver update installed
```

Το `@wdio/appium-service` δηλώνει προαιρετικό peer `appium` `>=3` και αρνείται να εκκινήσει παλαιότερο server. Το `create-wdio` εγκαθιστά το `appium@^3` όταν το Appium λείπει ή είναι παλαιότερο από το 3.

Οι cloud providers που εκθέτουν ακόμη Appium 2 χρειάζονται image με Appium 3, διαφορετικά πρέπει να μείνετε στο WebdriverIO 9.

### Οι mobile εντολές δεν επιστρέφουν πλέον σε HTTP {#mobile-commands-no-longer-fall-back-to-http}

Στην v9, πολλοί mobile helpers δοκίμαζαν το `browser.execute('mobile: …')` και, σε σφάλμα άγνωστης μεθόδου, επέστρεφαν σε ένα endpoint HTTP του Appium που έχει αφαιρεθεί. Στην v10 αυτή η εναλλακτική διαδρομή καταργήθηκε: το ίδιο σφάλμα σας λέει να αναβαθμίσετε σε Appium 3. Προτιμήστε τις mobile εντολές του WebdriverIO (`browser.lock()`, `browser.shake()`, …) ή απευθείας το `browser.execute('mobile: …')`.

### Εντολές πρωτοκόλλου που αφαιρέθηκαν {#removed-protocol-commands}

Το Appium 3 [αφαίρεσε πολλά deprecated endpoints του base driver](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). Το WebdriverIO δεν εκθέτει πλέον μεθόδους client για τις περισσότερες από αυτές τις διαδρομές (για παράδειγμα `appiumLock`, `touchPerform` και την αντιστοίχιση του Mobile JSON Wire Protocol). Χρησιμοποιήστε αντ' αυτών W3C Actions, την αντίστοιχη mobile εντολή ή μια μέθοδο execute `mobile:` του driver.

### Εμβέλεια του `--allow-insecure` στο Appium {#appium---allow-insecure-scope}

Το Appium 3 απαιτεί πρόθεμα εμβέλειας driver ή `*` στις λειτουργίες `--allow-insecure`, για παράδειγμα `uiautomator2:adb_shell` ή `*:adb_shell`.

### Οι capabilities του Appium χωρίς πρόθεμα δεν επιλέγουν πλέον session Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

Τα `automationName`, `deviceName` και `appiumVersion` χωρίς πρόθεμα `appium:` δεν λένε πλέον στο WebdriverIO να παραλείψει τον driver του browser και να προσαρτήσει το Appium service. Χρησιμοποιήστε την capability με πρόθεμα, ή τοποθετήστε την μέσα στο `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

Το `wdio repl` παράγει πλέον αυτά τα κλειδιά με πρόθεμα, συμπεριλαμβανομένων των `appium:app`, `appium:platformVersion` και `appium:udid`.

### Το `getValue` σε mobile διαβάζει την ιδιότητα του στοιχείου {#getvalue-on-mobile-reads-the-element-property}

Το `element.getValue()` καλεί το Get Element Property σε κάθε session, συμπεριλαμβανομένου του Appium 3. Σε mobile session καλούσε προηγουμένως το Get Element Attribute.

### Η υπογραφή του `stopRecordingScreen` ευθυγραμμίστηκε με το `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

Το `driver.stopRecordingScreen` δέχεται πλέον μόνο ένα όρισμα `options`, αντί για τα προηγούμενα 4 ορίσματα, ευθυγραμμισμένο με το `driver.startRecordingScreen`. Μεταφέρετε τα μεμονωμένα ορίσματα μέσα σε ένα αντικείμενο:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Ονοματοδοσία multi-remote {#multi-remote-naming}

Τα APIs που γράφονταν `multiremote` ή `Multiremote` γράφονται πλέον σε camelCase / PascalCase ως `multiRemote` / `MultiRemote`. Τα παλιά ονόματα δεν έχουν ψευδώνυμα.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` στον browser, στα αποτελέσματα `$` και `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reporters) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` στα `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) και `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Αναζητήστε τα `multiremote` και `Multiremote` (με διάκριση πεζών-κεφαλαίων) και αντικαταστήστε κάθε αποτέλεσμα. Οι αναφορές Allure επισημαίνουν επίσης τα τεστ multi-remote με `isMultiRemote` αντί για `isMultiremote`.

## Εικονικές οθόνες σε Linux {#virtual-displays-on-linux}

Το `@wdio/xvfb` αντικαθίσταται από το `@wdio/display-server`. Αντί να περικλείει κάθε worker σε `xvfb-run`, ο testrunner ξεκινά έναν display server για ολόκληρη την εκτέλεση, πριν από το hook `onPrepare` οποιουδήποτε service. Προτιμά το Weston σε headless λειτουργία και καταφεύγει στο Xvfb. Δείτε [Headless & Display Servers](/docs/headless-and-display-servers) για λεπτομέρειες.

Οι επιλογές μετονομάστηκαν. Τα παλιά ονόματα λειτουργούν ακόμη στην v10 αλλά καταγράφουν προειδοποίηση deprecation, και θα αφαιρεθούν στην v11. Αν ορίσετε και τα δύο ονόματα, υπερισχύει το νέο:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

Τα `xvfbMaxRetries` και `xvfbRetryDelay` δεν έχουν κανένα αποτέλεσμα, και θα αφαιρεθούν επίσης στην v11. Η εκκίνηση δεν επαναλαμβάνεται πλέον: αν το Weston αποτύχει να ξεκινήσει, ο testrunner δοκιμάζει το Xvfb, και αν κανένα δεν ξεκινήσει, η εκτέλεση συνεχίζει χωρίς οθόνη.

Μια ρύθμιση που ορίζει μία από τις τέσσερις μετονομασμένες επιλογές χωρίς την αντικατάστασή της, και δεν ορίζει το `displayServer`, συνεχίζει να χρησιμοποιεί το Xvfb όπως η v9. Εκτός αν απενεργοποιεί τον display server, καταγράφει επίσης `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. Αφού μετονομάσετε τις επιλογές, προσθέστε `displayServer: 'xvfb'` για να διατηρήσετε το Xvfb, ή παραλείψτε το για να προτιμηθεί το Weston. Στην αυτόματη λειτουργία μια προσαρμοσμένη εντολή εγκατάστασης εκτελείται πρώτα για το Weston, και ξανά για το Xvfb μόνο αν το Weston εξακολουθεί να μην είναι διαθέσιμο ή αποτύχει να ξεκινήσει και το Xvfb εξακολουθεί να λείπει, οπότε ορίστε το `displayServer` στον server που εγκαθιστά για να παραλείψετε την προσπάθεια του άλλου server.

Η αυτόματη εγκατάσταση δεν υποστηρίζει πλέον το `yum`, που η v9 χρησιμοποιούσε σε hosts χωρίς `dnf`. Η v10 ανιχνεύει μόνο τα `apt-get`, `dnf`, `zypper`, `pacman`, `apk` και `xbps-install`, οπότε εγκαταστήστε μόνοι σας το Xvfb σε host που έχει μόνο `yum`.

Ένας πίνακας `xvfbAutoInstallCommand` εκτελούνταν μέσω shell στην v9, οπότε στοιχεία όπως `&&` ή `VAR=value` λειτουργούσαν. Οι πίνακες εκτελούνται πλέον χωρίς shell με οποιοδήποτε από τα δύο ονόματα επιλογής, οπότε χρησιμοποιήστε συμβολοσειρά για σύνταξη shell.

Άλλες αλλαγές που μπορεί να παρατηρήσετε:

- Όλοι οι workers μοιράζονται μία οθόνη. Στην v9, κάθε worker είχε τη δική του οθόνη. Οι σελίδες του Chrome και του Edge μπορεί τώρα να μην έχουν focus, δείτε [Focus παραθύρου](/docs/headless-and-display-servers#window-focus).
- Ο αριθμός οθόνης του Xvfb δεν είναι σταθερός. Διαβάστε τον από το `DISPLAY` αντί να υποθέτετε `:99`.
- Ένας host με ορισμένο μόνο το `WAYLAND_DISPLAY` θεωρείται πλέον ότι έχει οθόνη. Η v9 εκτελούσε εκεί τους workers υπό Xvfb, αφού το `DISPLAY` δεν είχε οριστεί. Η v10 δεν ξεκινά τίποτα, ανοίγει τα παράθυρα του browser στον compositor σας, και ορίζει τα `XDG_SESSION_TYPE`, `GDK_BACKEND` και `ELECTRON_OZONE_PLATFORM_HINT` σε `wayland` για την εκτέλεση. Για να τα εκτελέσετε υπό Xvfb όπως πριν, καταργήστε το `WAYLAND_DISPLAY` και ορίστε `displayServer: 'xvfb'`.
- Η προεπιλεγμένη οθόνη είναι 1920x1080. Η v9 χρησιμοποιούσε την προεπιλογή του `xvfb-run`, που είναι 1280x1024 σε Debian και Ubuntu και 640x480 σε Fedora, RHEL και Arch. Για να διατηρήσετε το μέγεθος που χρησιμοποιούν οι baselines σας, ορίστε τα `displayServerWidth` και `displayServerHeight` σε αυτό.
- Οι browsers επιλέγουν Wayland ή X11 από το `XDG_SESSION_TYPE` που ορίζει ο display server. Υπό Weston, το WebdriverIO προσθέτει επίσης `--ozone-platform=wayland` στον Chrome και τον Edge που εκκινεί, αφού οι Chrome και Edge πριν από την 140 (Chrome for Testing πριν από την 135) αγνοούν το `XDG_SESSION_TYPE`. Το Weston δεν παρέχει `DISPLAY`, οπότε αν τα τεστ ή τα εργαλεία σας χρειάζονται X11, ορίστε `displayServer: 'xvfb'`.
- Αν χρησιμοποιούσατε απευθείας το `XvfbManager` ή το instance `xvfb` από το `@wdio/xvfb`, χρησιμοποιήστε αντ' αυτού το `DisplayServerManager` από το `@wdio/display-server`. Όπου εκτελούσατε `xvfb.init()` και περικλείατε εντολές σε `xvfb-run`, ή ξεκινούσατε διεργασίες μέσω του `ProcessFactory`, ξεκινήστε μια οθόνη και περάστε το περιβάλλον της στις διεργασίες που το χρειάζονται. Το παράδειγμα χρησιμοποιεί Xvfb σε 1280x1024, όπως η v9 σε Debian και Ubuntu. Σε host όπου έχει οριστεί μόνο το `WAYLAND_DISPLAY`, καταργήστε το πρώτα, διαφορετικά το `startDaemon()` δεν ξεκινά τίποτα:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // το startDaemon() επιστρέφει επίσης null όταν υπάρχει ήδη οθόνη
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## Emulation {#emulation}

Το `browser.emulate()` χρησιμοποιεί το module emulation του WebDriver BiDi για το τρέχον browsing context ανώτατου επιπέδου. Η v9 εισήγαγε ένα preload script που τροποποιούσε τα `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` και `navigator.onLine`. Αυτά τα scripts καταργήθηκαν. Το `browser.emulate('clock', …)` εξακολουθεί να εγκαθιστά ψεύτικους timers στην τρέχουσα σελίδα και σε σελίδες που ανοίγουν μετά.

Δεν απαιτείται πλέον επαναφόρτωση για τις εμβέλειες BiDi.

```diff
  await browser.emulate('onLine', false)
- // άλλαζε μόνο το `navigator.onLine`· η κίνηση συνέχιζε να ρέει
+ // το browsing context είναι εκτός σύνδεσης, συμπεριλαμβανομένων των fetch, WebSocket και WebTransport
```

- Το `onLine: false` καλεί το `emulation.setNetworkConditions` με `{ type: 'offline' }`. Το `true` και η επαναφορά της εμβέλειας το καθαρίζουν. Η ταχύτητα και η καθυστέρηση παραμένουν στο `browser.throttleNetwork()`.
- Το `colorScheme` ορίζει το media feature `prefers-color-scheme`, οπότε το CSS `@media (prefers-color-scheme)` ακολουθεί το `matchMedia`.
- Το `userAgent` είναι η παράκαμψη του user agent του browser, όχι μια τροποποιημένη ιδιότητα `navigator.userAgent`.
- Το `geolocation` χρησιμοποιεί τη στοίβα γεωεντοπισμού του browser. Μια σελίδα μπορεί ακόμη να χρειάζεται `browser.setPermissions({ name: 'geolocation' }, 'granted')`. Το `{ error: 'positionUnavailable' }` αναφέρει αυτό το σφάλμα αντί για συντεταγμένες.
- Τα `colorScheme` και `media` μοιράζονται έναν χάρτη media features. Η μεταγενέστερη κλήση αντικαθιστά ολόκληρο τον χάρτη, και η επαναφορά οποιασδήποτε από τις δύο εμβέλειες τον καθαρίζει.
- Το `device` ορίζει τον user agent, το viewport, την αφή, τη διάταξη κειμένου mobile και το viewport meta από τον περιγραφέα της συσκευής. Οι Chrome και Edge δεν λαμβάνουν viewport meta, δείτε [Device](/docs/emulation#device). Δεν αλλάζει τα `screen` ή `orientation`.

Νέες εμβέλειες είναι οι `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` και `forcedColors`. Ένας browser που δεν υλοποιεί μια εντολή απορρίπτει την κλήση με το δικό του σφάλμα (`unknown command` ή `unsupported operation`). Το WebdriverIO δεν καταφεύγει σε preload script ή σε CDP. Αν το `device` απορριφθεί στη μέση, επαναφέρονται ο προηγούμενος user agent, το viewport, η αφή, η διάταξη κειμένου και το viewport meta.

Το `wdio session emulate` δέχεται τις ίδιες εμβέλειες. Δεν σας λέει πλέον να επαναφορτώσετε για μια παράκαμψη που ισχύει αμέσως. Τα presets του `emulate network` και το `emulate cpu` δεν έχουν αλλάξει και παραμένουν μόνο για Chromium. Δείτε [Emulation](/docs/emulation).

## Επόμενα βήματα {#next-steps}

- Αντιγράψτε το [skill μετάβασης](#migrate-with-a-coding-agent) στο έργο και ζητήστε από έναν agent να το εφαρμόσει.
- [WebdriverIO για Coding Agents](/docs/ai-agents) για τη συγγραφή νέων τεστ v10.
- [Headless και Display Servers](/docs/headless-and-display-servers) όταν η σουίτα εκτελείται σε Linux.