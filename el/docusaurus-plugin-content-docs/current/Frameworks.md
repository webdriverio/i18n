---
id: frameworks
title: Πλαίσια
description: "Διαμορφώστε το Mocha, το Jasmine, το Cucumber.js ή το Vitest ως πλαίσιο δοκιμών για το WDIO testrunner ή ενσωματώστε πλαίσια τρίτων, όπως το Serenity/JS."
---

Το WebdriverIO Runner έχει ενσωματωμένη υποστήριξη για [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/) και [Vitest](vitest-framework). Μπορείτε επίσης να το ενσωματώσετε με πλαίσια ανοιχτού κώδικα τρίτων, όπως το [Serenity/JS](#using-serenityjs).

:::tip Ενσωμάτωση του WebdriverIO με πλαίσια δοκιμών
Για να ενσωματώσετε το WebdriverIO με ένα πλαίσιο δοκιμών, χρειάζεστε ένα πακέτο προσαρμογέα (adapter) διαθέσιμο στο NPM.
Σημειώστε ότι το πακέτο προσαρμογέα πρέπει να εγκατασταθεί στην ίδια τοποθεσία όπου είναι εγκατεστημένο το WebdriverIO.
Επομένως, αν εγκαταστήσατε το WebdriverIO καθολικά (globally), φροντίστε να εγκαταστήσετε και το πακέτο προσαρμογέα καθολικά.
:::

Η ενσωμάτωση του WebdriverIO με ένα πλαίσιο δοκιμών σάς επιτρέπει να έχετε πρόσβαση στο στιγμιότυπο του WebDriver μέσω της καθολικής μεταβλητής `browser`
στα αρχεία spec ή στους ορισμούς βημάτων (step definitions).
Σημειώστε ότι το WebdriverIO αναλαμβάνει επίσης τη δημιουργία και τον τερματισμό της συνεδρίας Selenium, οπότε δεν χρειάζεται να το κάνετε
εσείς.

## Χρήση του Mocha {#using-mocha}

Αρχικά, εγκαταστήστε το πακέτο προσαρμογέα από το NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

Από προεπιλογή, το WebdriverIO παρέχει μια ενσωματωμένη [βιβλιοθήκη assertions](assertion) την οποία μπορείτε να χρησιμοποιήσετε αμέσως:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Το WebdriverIO v10 περιλαμβάνει το [Mocha 12](https://mochajs.org/) και υποστηρίζει τις [διεπαφές](https://mochajs.org/#interfaces) `BDD` (προεπιλογή), `TDD` και `QUnit` του Mocha.

Αν θέλετε να γράφετε τα specs σας σε στυλ TDD, ορίστε την ιδιότητα `ui` στη διαμόρφωση `mochaOpts` σε `tdd`. Τώρα τα αρχεία δοκιμών σας θα πρέπει να γράφονται ως εξής:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Αν θέλετε να ορίσετε άλλες ρυθμίσεις ειδικές για το Mocha, μπορείτε να το κάνετε με το κλειδί `mochaOpts` στο αρχείο διαμόρφωσής σας. Μια λίστα με όλες τις επιλογές υπάρχει στον [ιστότοπο του έργου Mocha](https://mochajs.org/api/mocha).

__Σημείωση:__ Το WebdriverIO δεν υποστηρίζει την παρωχημένη χρήση των callbacks `done` στο Mocha:

```js
it('should test something', (done) => {
    done() // προκαλεί σφάλμα "done is not a function"
})
```

### Επιλογές Mocha {#mocha-options}

Οι παρακάτω επιλογές μπορούν να εφαρμοστούν στο `wdio.conf.js` σας για να διαμορφώσετε το περιβάλλον του Mocha. __Σημείωση:__ δεν υποστηρίζονται όλες οι επιλογές του Mocha. Η επιλογή `parallel` εξακολουθεί να αφορά το δικό του worker pool του Mocha και θα προκαλέσει σφάλμα εδώ — το WDIO testrunner ήδη εκτελεί παράλληλα τα specs σε διαφορετικά capabilities και workers. Για να εκτελέσετε ταυτόχρονα τις δοκιμές ενός αρχείου spec, χρησιμοποιήστε το [`parallelMode`](#parallelmode). Το CLI του Mocha 12 μετακινήθηκε επίσης από το yargs στο `util.parseArgs` του Node· αυτό επηρεάζει μόνο την άμεση κλήση του `mocha`, όχι τα `mochaOpts` που περνούν μέσω του `wdio`. Μπορείτε να περάσετε αυτές τις επιλογές πλαισίου ως ορίσματα, π.χ.:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

Αυτό θα μεταβιβάσει τις ακόλουθες επιλογές του Mocha:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

Υποστηρίζονται οι ακόλουθες επιλογές του Mocha:

#### require {#require}

<Option type="string|string[]" default="[]">

Η επιλογή `require` είναι χρήσιμη όταν θέλετε να προσθέσετε ή να επεκτείνετε κάποια βασική λειτουργικότητα (επιλογή πλαισίου του WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

Διάδοση των μη χειρισμένων σφαλμάτων.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

Διακοπή μετά την πρώτη αποτυχία δοκιμής.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

Έλεγχος για διαρροές καθολικών μεταβλητών.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

Καθυστέρηση της εκτέλεσης της ριζικής σουίτας.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

Αναφορά κάθε δοκιμής που παραλείφθηκε λόγω αποτυχημένου hook `before` ή `beforeEach` ως αποτυχίας. Το WebdriverIO το ενεργοποιεί ώστε ένα χαλασμένο hook προετοιμασίας να είναι ορατό σε κάθε spec που παρέλειψε. Ορίστε το σε `false` για να αναφέρεται μόνο το hook.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

Φίλτρο δοκιμών με βάση δοσμένη συμβολοσειρά.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

Οι δοκιμές που έχουν σημειωθεί με `only` προκαλούν αποτυχία της σουίτας.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

Οι εκκρεμείς δοκιμές προκαλούν αποτυχία της σουίτας.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

Πλήρες stacktrace σε περίπτωση αποτυχίας.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

Μεταβλητές που αναμένονται στο καθολικό εύρος (global scope).

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

Φίλτρο δοκιμών με βάση δοσμένη κανονική έκφραση. Το Mocha 12 δέχεται σύγχρονα flags RegExp σε αυτό το φίλτρο (για παράδειγμα `s` ή `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

Αντιστροφή των αντιστοιχιών του φίλτρου δοκιμών.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

Αριθμός δοκιμών που εκτελούνται ταυτόχρονα όταν έχει οριστεί το [`parallelMode`](#parallelmode). Δείτε [Παράλληλες δοκιμές σε ένα αρχείο Spec](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

Εκτέλεση των δοκιμών ενός αρχείου spec ταυτόχρονα, καθεμία στο δικό της browsing context του WebDriver BiDi. Το `'contexts'` μοιράζεται cookies και αποθηκευτικό χώρο μεταξύ των δοκιμών, ενώ το `'userContexts'` τις απομονώνει. Απαιτεί το capability `'wdio:experimentalBiDiCommands': true`. Τα `bail` και `retries` δεν υποστηρίζονται σε αυτή τη λειτουργία. Δείτε [Παράλληλες δοκιμές σε ένα αρχείο Spec](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

Αριθμός επαναλήψεων για τις αποτυχημένες δοκιμές.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Τιμή ορίου χρόνου (σε ms).

</Option>

## Χρήση του Jasmine {#using-jasmine}

Αρχικά, εγκαταστήστε το πακέτο προσαρμογέα από το NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

Στη συνέχεια, μπορείτε να διαμορφώσετε το περιβάλλον του Jasmine ορίζοντας μια ιδιότητα `jasmineOpts` στη διαμόρφωσή σας. Μια λίστα με όλες τις επιλογές υπάρχει στον [ιστότοπο του έργου Jasmine](https://jasmine.github.io/api/edge/Configuration.html).

### Επιλογές Jasmine {#jasmine-options}

Οι παρακάτω επιλογές μπορούν να εφαρμοστούν στο `wdio.conf.js` σας για να διαμορφώσετε το περιβάλλον του Jasmine μέσω της ιδιότητας `jasmineOpts`. Για περισσότερες πληροφορίες σχετικά με αυτές τις επιλογές διαμόρφωσης, δείτε την [τεκμηρίωση του Jasmine](https://jasmine.github.io/api/edge/Configuration). Μπορείτε να περάσετε αυτές τις επιλογές πλαισίου ως ορίσματα, π.χ.:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

Αυτό θα μεταβιβάσει τις ακόλουθες επιλογές του Jasmine:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

Υποστηρίζονται οι ακόλουθες επιλογές του Jasmine:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Προεπιλεγμένο χρονικό όριο για τις λειτουργίες του Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Πίνακας διαδρομών αρχείων (και globs) σχετικών με το spec_dir, που θα συμπεριληφθούν πριν από τα specs του jasmine.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

Η επιλογή `requires` είναι χρήσιμη όταν θέλετε να προσθέσετε ή να επεκτείνετε κάποια βασική λειτουργικότητα.

</Option>

#### random {#random}

<Option type="boolean" default="false">

Αν θα γίνεται τυχαιοποίηση της σειράς εκτέλεσης των specs. Η προεπιλογή του ίδιου του Jasmine είναι `true`, αλλά το WebdriverIO εκτελεί τα specs με τη σειρά, εκτός αν ορίσετε αυτή την επιλογή.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

Seed που χρησιμοποιείται ως βάση για την τυχαιοποίηση. Η τιμή null προκαλεί τον τυχαίο καθορισμό του seed στην αρχή της εκτέλεσης.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

Αν το spec θα αποτυγχάνει όταν δεν εκτέλεσε κανένα expectation. Από προεπιλογή, ένα spec που δεν εκτέλεσε κανένα expectation αναφέρεται ως επιτυχημένο. Ορίζοντάς το σε true, ένα τέτοιο spec θα αναφέρεται ως αποτυχία.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

Διακοπή ενός spec στο πρώτο αποτυχημένο expectation. Ένας αποτυχημένος σύγχρονος matcher σταματά αμέσως το spec, ενώ ένας ασύγχρονος matcher με await το σταματά όταν ολοκληρωθεί το promise του. Τα υπόλοιπα specs συνεχίζουν να εκτελούνται.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

Συνάρτηση που χρησιμοποιείται για το φιλτράρισμα των specs.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

Εκτέλεση μόνο των δοκιμών που ταιριάζουν με αυτή τη συμβολοσειρά ή κανονική έκφραση. (Ισχύει μόνο αν δεν έχει οριστεί προσαρμοσμένη συνάρτηση `specFilter`)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

Αν είναι true, αντιστρέφει τις δοκιμές που ταιριάζουν και εκτελεί μόνο τις δοκιμές που δεν ταιριάζουν με την έκφραση που χρησιμοποιείται στο `grep`. (Ισχύει μόνο αν δεν έχει οριστεί προσαρμοσμένη συνάρτηση `specFilter`)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

Διακοπή του αρχείου spec στο πρώτο αποτυχημένο spec (`it`): τα υπόλοιπα specs του αρχείου δεν εκτελούνται, ούτε σε άλλα μπλοκ `describe`. Τα άλλα αρχεία spec εκτελούνται στους δικούς τους workers και συνεχίζουν.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

Αφαίρεση των γραμμών των πακέτων `node_modules` από τα stack traces των αποτυχιών.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

Καλείται με `(passed, assertion)` για κάθε expectation, για παράδειγμα για τη λήψη στιγμιότυπου οθόνης όταν ένα expectation αποτυγχάνει. Αν η συνάρτηση προκαλέσει σφάλμα για ένα επιτυχημένο expectation, το expectation αποτυγχάνει με αυτό το σφάλμα.

</Option>

### Assertions {#assertions}

Με το Jasmine, το καθολικό `expect` συνδυάζει τους matchers του Jasmine και τους [matchers του WebdriverIO](/docs/api/expect-webdriverio):

- Οι matchers του Jasmine (`toBe`, `toEqual`, `toHaveBeenCalled`, …) και οι matchers που προσθέτετε με το `jasmine.addMatchers` είναι σύγχρονοι. Επιστρέφουν `undefined`, οπότε δεν χρειάζεστε `await`.
- Οι matchers του WebdriverIO, οι ασύγχρονοι matchers του Jasmine (`toBeResolved`, `toBeRejectedWith`, …) και οι matchers που προσθέτετε με το `jasmine.addAsyncMatchers` επιστρέφουν promise. Χρησιμοποιείτε πάντα `await` σε αυτούς.

Χρησιμοποιήστε το `expect()` και για τα δύο είδη: στέλνει κάθε matcher στο `expect` ή στο `expectAsync` του Jasmine για εσάς. Το `await expectAsync($('#logo')).toBeDisplayed()` λειτουργεί επίσης. Για TypeScript, το `@wdio/jasmine-framework` στα `types` δίνει επίσης στο `expectAsync()` τους matchers του WebdriverIO.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, σύγχρονο
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, ασύγχρονο
    await expect(loadData()).toBeResolved()                        // ασύγχρονος matcher του Jasmine
})
```

Το `toHaveSize` υπάρχει και στις δύο βιβλιοθήκες. Ο matcher του WebdriverIO εκτελείται σε τιμές του WebdriverIO: ένα στοιχείο, έναν πίνακα στοιχείων ή `Element[]` (για παράδειγμα το αποτέλεσμα του `$$().filter()`), ένα στοιχείο multi-remote, έναν browser, ένα browsing context, ένα mock, το wrapper `some()` ή ένα promise όπως ένα chainable `$()`. Ο matcher του Jasmine εκτελείται σε κάθε άλλη τιμή.

Οι ασύμμετροι matchers και των δύο βιβλιοθηκών λειτουργούν, τόσο στους matchers του Jasmine όσο και του WebdriverIO: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … και `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. Για να χρησιμοποιήσετε το `some()`, κάντε το import:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Τα τμήματα του `expect` που προέρχονται από το Jest δεν είναι διαθέσιμα με το Jasmine: matchers αποκλειστικά του Jest, όπως `toStrictEqual` ή `toHaveLength`, και το `expect.soft()`. Για να προσθέσετε έναν προσαρμοσμένο matcher, χρησιμοποιήστε το `expect.extend()` σε ένα αρχείο spec ή στο hook `before` (δείτε [Προσαρμοσμένοι Matchers](/docs/custommatchers)), ή το `jasmine.addMatchers` για σύγχρονο matcher και το `jasmine.addAsyncMatchers` για ασύγχρονο matcher.

Για TypeScript, προσθέστε το `jasmine` στα `types`, δείτε [Ρύθμιση TypeScript](/docs/typescript).

## Χρήση του Cucumber {#using-cucumber}

Αρχικά, εγκαταστήστε το πακέτο προσαρμογέα από το NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Αν θέλετε να χρησιμοποιήσετε το Cucumber, ορίστε την ιδιότητα `framework` σε `cucumber` προσθέτοντας `framework: 'cucumber'` στο [αρχείο διαμόρφωσης](configurationfile).

Οι επιλογές για το Cucumber μπορούν να δοθούν στο αρχείο διαμόρφωσης μέσω του `cucumberOpts`. Δείτε την πλήρη λίστα επιλογών [εδώ](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). Ο προσαρμογέας χρησιμοποιεί το Cucumber 13. Το `tagExpression` έχει αφαιρεθεί· κάντε φιλτράρισμα με το `tags`. Δείτε τον [οδηγό μετάβασης στο v10](v10-migration#cucumber).

Για να ξεκινήσετε γρήγορα με το Cucumber, ρίξτε μια ματιά στο έργο μας [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate), το οποίο περιλαμβάνει όλους τους ορισμούς βημάτων που χρειάζεστε για να ξεκινήσετε, και θα γράφετε αρχεία feature αμέσως.

### Επιλογές Cucumber {#cucumber-options}

Οι παρακάτω επιλογές μπορούν να εφαρμοστούν στο `wdio.conf.js` σας για να διαμορφώσετε το περιβάλλον του Cucumber μέσω της ιδιότητας `cucumberOpts`:

:::tip Προσαρμογή επιλογών μέσω της γραμμής εντολών
Τα `cucumberOpts`, όπως προσαρμοσμένα `tags` για φιλτράρισμα δοκιμών, μπορούν να καθοριστούν μέσω της γραμμής εντολών. Αυτό επιτυγχάνεται με τη μορφή `cucumberOpts.{optionName}="value"`.

Για παράδειγμα, αν θέλετε να εκτελέσετε μόνο τις δοκιμές που φέρουν το tag `@smoke`, μπορείτε να χρησιμοποιήσετε την ακόλουθη εντολή:

```sh
# Όταν θέλετε να εκτελέσετε μόνο δοκιμές που φέρουν το tag "@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

Αυτή η εντολή ορίζει την επιλογή `tags` στο `cucumberOpts` σε `@smoke`, διασφαλίζοντας ότι εκτελούνται μόνο οι δοκιμές με αυτό το tag.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

Εμφάνιση πλήρους backtrace για τα σφάλματα.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

Φόρτωση modules πριν από τη φόρτωση οποιουδήποτε αρχείου υποστήριξης.

</Option>
Παράδειγμα:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // ή
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

Ματαίωση της εκτέλεσης στην πρώτη αποτυχία.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

Εκτέλεση μόνο των σεναρίων των οποίων το όνομα ταιριάζει με την έκφραση (επαναλαμβανόμενο).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

Φόρτωση των αρχείων που περιέχουν τους ορισμούς βημάτων σας πριν από την εκτέλεση των features. Μπορείτε επίσης να καθορίσετε ένα glob για τους ορισμούς βημάτων σας.

</Option>
Παράδειγμα:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

Διαδρομές προς τον κώδικα υποστήριξής σας, για ESM.

</Option>
Παράδειγμα:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

Αποτυχία της εκτέλεσης όταν υπάρχει εκκρεμές βήμα. Η προεπιλογή είναι `true`, όπως στο Cucumber. Οι reporters εξακολουθούν να εμφανίζουν το βήμα ως εκκρεμές (το Cucumber το εμφανίζει ως προειδοποίηση), και ο worker καταγράφει μια προειδοποίηση που κατονομάζει τα σενάρια με εκκρεμές βήμα ή hook. Ένα μη ορισμένο βήμα προκαλεί αποτυχία της εκτέλεσης και χωρίς το `strict`, εκτός αν το [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) είναι `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

Εκτέλεση μόνο των features ή σεναρίων με tags που ταιριάζουν με την έκφραση. Ένα αρχείο feature χωρίς σενάριο που να ταιριάζει αναφέρεται ως παραλειφθέν και δεν ξεκινά συνεδρία browser.
Δείτε την [τεκμηρίωση του Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions) για περισσότερες λεπτομέρειες.

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

Χρονικό όριο σε χιλιοστά του δευτερολέπτου για τους ορισμούς βημάτων.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

Καθορίζει πόσες φορές θα επαναληφθούν οι αποτυχημένες περιπτώσεις δοκιμών.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

Επανάληψη μόνο των σεναρίων με tags που ταιριάζουν με την έκφραση tag. Απαιτεί το [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

Προεπιλεγμένη γλώσσα για τα αρχεία feature σας

</Option>

#### order {#order}

<Option type="String" default="defined">

Εκτέλεση των σεναρίων με τη σειρά των αρχείων feature (`'defined'`) ή με τυχαία σειρά (`'random'`). Με `'random:<seed>'`, για παράδειγμα `'random:42'`, η τυχαία σειρά είναι ίδια σε κάθε εκτέλεση. Με `'random'`, το log εμφανίζει το seed της εκτέλεσης (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

Όνομα και διαδρομή αρχείου εξόδου του formatter που θα χρησιμοποιηθεί.
Το WebdriverIO υποστηρίζει κυρίως μόνο τους [Formatters](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md) που γράφουν την έξοδο σε αρχείο. Οι formatters δεν εκτελούνται με το [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

Επιλογές που θα παρέχονται στους formatters

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

Προσθήκη των tags του cucumber στο όνομα του feature ή του σεναρίου

</Option>
***Σημειώστε ότι αυτή είναι επιλογή ειδική για το @wdio/cucumber-framework και δεν αναγνωρίζεται από το ίδιο το cucumber-js***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

Αναφορά ενός μη ορισμένου βήματος ως εκκρεμούς, με το ` (undefined step)` στο τέλος του τίτλου του, χωρίς να αποτυγχάνει η εκτέλεση εξαιτίας του.

</Option>
***Σημειώστε ότι αυτή είναι επιλογή ειδική για το @wdio/cucumber-framework και δεν αναγνωρίζεται από το ίδιο το cucumber-js***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

Αναφορά ενός αμφίσημου βήματος (ένα βήμα που ταιριάζει με περισσότερους από έναν ορισμούς βημάτων) ως αποτυχημένου, μαζί με τη λίστα των ορισμών βημάτων που ταιριάζουν. Με `false`, το βήμα αναφέρεται ως παραλειφθέν, με τη λίστα ως αιτία. Και στις δύο περιπτώσεις, η εκτέλεση αποτυγχάνει. Εξαίρεση: χωρίς `parallelMode`, η εκτέλεση είναι επιτυχής με `ignoreUndefinedDefinitions: true` και `failAmbiguousDefinitions: false`.

</Option>
***Σημειώστε ότι αυτή είναι επιλογή ειδική για το @wdio/cucumber-framework και δεν αναγνωρίζεται από το ίδιο το cucumber-js***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

Τα profiles του αρχείου διαμόρφωσης του Cucumber που θα χρησιμοποιηθούν.

</Option>
Το Cucumber συγχωνεύει τις τιμές με την εξής σειρά: τις προεπιλογές του Cucumber, έπειτα τα profiles ή το αρχείο διαμόρφωσης (χωρίς το [`file`](#file), το προεπιλεγμένο αρχείο του Cucumber στον φάκελο εργασίας, για παράδειγμα `cucumber.js`), και έπειτα το `cucumberOpts`. Έτσι, μια τιμή στο `cucumberOpts` υπερισχύει του profile, και μια τιμή του profile υπερισχύει της προεπιλογής του Cucumber. Τα `tags` και `retryTagFilter` και των δύο συνδέονται με `and`, και οι λίστες (για παράδειγμα `require`, `import`, `name`) προστίθενται μεταξύ τους. Ένας φάκελος στο `require` ή στο `import` ενός profile δεν φορτώνεται (χρησιμοποιήστε glob). Τα `paths`, `requireModule` και `loader` ενός profile ή αρχείου διαμόρφωσης δεν χρησιμοποιούνται: τα αρχεία feature προέρχονται από τα `specs`, τα modules από το `cucumberOpts.requireModule`, και ο worker καταγράφει μια προειδοποίηση. Ούτε τα `parallel` και `shard` ενός profile χρησιμοποιούνται (το WebdriverIO εκτελεί τους workers), και ένα profile δεν ενεργοποιεί το `publish`: ορίστε το στο `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

Διαδρομή του αρχείου διαμόρφωσης του Cucumber που θα φορτωθεί (απόλυτη ή από τον φάκελο εργασίας), ή `false` για να μη φορτωθεί κανένα. Χωρίς αυτό, το Cucumber αναζητά τα προεπιλεγμένα αρχεία διαμόρφωσής του.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

Δεν εκτελείται κανένα βήμα και κανένα hook: το Cucumber απλώς αντιστοιχίζει κάθε βήμα με τους ορισμούς βημάτων του, οπότε τα μη ορισμένα και τα αμφίσημα βήματα εξακολουθούν να αναφέρονται. Η εκτέλεση δεν αποτυγχάνει.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Παράμετροι για το World σας, ως `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

Αναφορά κάθε σεναρίου ως μίας δοκιμής. Τα βήματα και τα hooks του δεν αναφέρονται. Ένα `BeforeAll` / `AfterAll` εξακολουθεί να αναφέρεται, ως hook του feature.

</Option>
***Σημειώστε ότι αυτή είναι επιλογή ειδική για το @wdio/cucumber-framework και δεν αναγνωρίζεται από το ίδιο το cucumber-js***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

Εκτέλεση των σεναρίων ενός αρχείου feature ταυτόχρονα, καθένα στο δικό του browsing context του WebDriver BiDi. Το `'contexts'` μοιράζεται cookies και αποθηκευτικό χώρο μεταξύ των σεναρίων, ενώ το `'userContexts'` τα απομονώνει. Απαιτεί το capability `'wdio:experimentalBiDiCommands': true`. Δείτε [Παράλληλες δοκιμές σε ένα αρχείο Spec](./ParallelTests.md).

</Option>
***Σημειώστε ότι αυτή είναι επιλογή ειδική για το @wdio/cucumber-framework και δεν αναγνωρίζεται από το ίδιο το cucumber-js***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

Αριθμός σεναρίων που εκτελούνται ταυτόχρονα όταν έχει οριστεί το [`parallelMode`](#parallelmode-1). Δείτε [Παράλληλες δοκιμές σε ένα αρχείο Spec](./ParallelTests.md#options).

</Option>
***Σημειώστε ότι αυτή είναι επιλογή ειδική για το @wdio/cucumber-framework και δεν αναγνωρίζεται από το ίδιο το cucumber-js***<br/>

### Παράλειψη δοκιμών στο cucumber {#skipping-tests-in-cucumber}

Σημειώστε ότι αν θέλετε να παραλείψετε μια δοκιμή χρησιμοποιώντας τις συνήθεις δυνατότητες φιλτραρίσματος δοκιμών του cucumber που είναι διαθέσιμες στο `cucumberOpts`, αυτό θα γίνει για όλους τους browsers και τις συσκευές που έχουν διαμορφωθεί στα capabilities. Για να μπορείτε να παραλείπετε σενάρια μόνο για συγκεκριμένους συνδυασμούς capabilities χωρίς να ξεκινά συνεδρία όταν δεν είναι απαραίτητο, το webdriverio παρέχει την ακόλουθη ειδική σύνταξη tag για το cucumber:

`@skip([condition])`

όπου το condition είναι ένας προαιρετικός συνδυασμός ιδιοτήτων των capabilities με τις τιμές τους, οι οποίες, όταν ταιριάζουν **όλες**, προκαλούν την παράλειψη του σεναρίου ή του feature που φέρει το tag. Φυσικά, μπορείτε να προσθέσετε πολλά tags σε σενάρια και features για να παραλείψετε μια δοκιμή υπό διάφορες συνθήκες.

Μπορείτε επίσης να χρησιμοποιήσετε την επισήμανση '@skip' για να παραλείψετε δοκιμές χωρίς να αλλάξετε τα `tags`. Σε αυτή την περίπτωση, οι δοκιμές που παραλείφθηκαν θα εμφανίζονται στην αναφορά δοκιμών.

Ακολουθούν ορισμένα παραδείγματα αυτής της σύνταξης:
- `@skip` ή `@skip()`: θα παραλείπει πάντα το στοιχείο που φέρει το tag
- `@skip(browserName="chrome")`: η δοκιμή δεν θα εκτελείται σε browsers chrome.
- `@skip(browserName="firefox";platformName="linux")`: θα παραλείπει τη δοκιμή στις εκτελέσεις firefox σε linux.
- `@skip(browserName=["chrome","firefox"])`: τα στοιχεία με το tag θα παραλείπονται τόσο για τον browser chrome όσο και για τον firefox.
- `@skip(browserName=/i.*explorer/)`: τα capabilities με browsers που ταιριάζουν με την κανονική έκφραση θα παραλείπονται (όπως `iexplorer`, `internet explorer`, `internet-explorer`, ...).

### Εισαγωγή βοηθητικών συναρτήσεων ορισμού βημάτων {#import-step-definition-helper}

Για να χρησιμοποιήσετε βοηθητικές συναρτήσεις ορισμού βημάτων όπως `Given`, `When` ή `Then` ή hooks, πρέπει να τις κάνετε import από το `@cucumber/cucumber`, π.χ. ως εξής:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

Αν όμως χρησιμοποιείτε ήδη το Cucumber για άλλους τύπους δοκιμών που δεν σχετίζονται με το WebdriverIO, για τους οποίους χρησιμοποιείτε συγκεκριμένη έκδοση, πρέπει να κάνετε import αυτές τις βοηθητικές συναρτήσεις στις e2e δοκιμές σας από το πακέτο Cucumber του WebdriverIO, π.χ.:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

Αυτό διασφαλίζει ότι χρησιμοποιείτε τις σωστές βοηθητικές συναρτήσεις μέσα στο πλαίσιο του WebdriverIO και σας επιτρέπει να χρησιμοποιείτε μια ανεξάρτητη έκδοση του Cucumber για άλλους τύπους δοκιμών.

### Δημοσίευση αναφοράς {#publishing-report}

Το Cucumber παρέχει μια δυνατότητα δημοσίευσης των αναφορών εκτέλεσης δοκιμών σας στο `https://reports.cucumber.io/`, η οποία μπορεί να ελεγχθεί είτε ορίζοντας το flag `publish` στο `cucumberOpts` είτε διαμορφώνοντας τη μεταβλητή περιβάλλοντος `CUCUMBER_PUBLISH_TOKEN`. Ωστόσο, όταν χρησιμοποιείτε το `WebdriverIO` για την εκτέλεση δοκιμών, υπάρχει ένας περιορισμός με αυτή την προσέγγιση. Ενημερώνει τις αναφορές ξεχωριστά για κάθε αρχείο feature, καθιστώντας δύσκολη την προβολή μιας ενοποιημένης αναφοράς.

Για να ξεπεραστεί αυτός ο περιορισμός, εισαγάγαμε μια μέθοδο βασισμένη σε promise με το όνομα `publishCucumberReport` μέσα στο `@wdio/cucumber-framework`. Αυτή η μέθοδος πρέπει να καλείται στο hook `onComplete`, το οποίο είναι το βέλτιστο σημείο για την κλήση της. Η `publishCucumberReport` απαιτεί ως είσοδο τον κατάλογο αναφορών όπου αποθηκεύονται οι αναφορές cucumber message.

Μπορείτε να δημιουργήσετε αναφορές `cucumber message` διαμορφώνοντας την επιλογή `format` στο `cucumberOpts` σας. Συνιστάται ιδιαίτερα να παρέχετε ένα δυναμικό όνομα αρχείου στην επιλογή μορφής `cucumber message`, ώστε να αποτρέπεται η αντικατάσταση των αναφορών και να διασφαλίζεται ότι κάθε εκτέλεση δοκιμών καταγράφεται με ακρίβεια.

Πριν χρησιμοποιήσετε αυτή τη συνάρτηση, φροντίστε να ορίσετε τις ακόλουθες μεταβλητές περιβάλλοντος:
- CUCUMBER_PUBLISH_REPORT_URL: Το URL όπου θέλετε να δημοσιεύσετε την αναφορά του Cucumber. Αν δεν παρέχεται, θα χρησιμοποιηθεί το προεπιλεγμένο URL 'https://messages.cucumber.io/api/reports'.
- CUCUMBER_PUBLISH_REPORT_TOKEN: Το token εξουσιοδότησης που απαιτείται για τη δημοσίευση της αναφοράς. Αν αυτό το token δεν έχει οριστεί, η συνάρτηση θα τερματιστεί χωρίς να δημοσιεύσει την αναφορά.

Ακολουθεί ένα παράδειγμα των απαραίτητων διαμορφώσεων και δειγμάτων κώδικα για την υλοποίηση:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... Άλλες επιλογές διαμόρφωσης
    cucumberOpts: {
        // ... Διαμόρφωση επιλογών Cucumber
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

Σημειώστε ότι το `./reports/` είναι ο κατάλογος όπου θα αποθηκεύονται οι αναφορές `cucumber message`.

## Χρήση του Vitest {#using-vitest}

Το `@wdio/vitest-framework` εκτελεί specs γραμμένα σε σύνταξη [Vitest](https://vitest.dev/) μέσω του WDIO testrunner. Χρησιμοποιήστε το όταν θέλετε το API του Vitest, ιδιαίτερα τα [fixtures](pageobjects#page-objects-as-fixtures) και το `test.concurrent`. Διαφορετικά, το Mocha είναι η προεπιλεγμένη επιλογή. Ο οδηγός [πλαισίου Vitest](vitest-framework) καλύπτει τις επιλογές, τα globals, τα hooks, το mocking, τα snapshots, τις επαναλήψεις και τους περιορισμούς.

Για ένα νέο έργο E2E για web ή κινητές συσκευές, εκτελέστε `npm init wdio@latest . -- --framework vitest` ή επιλέξτε το Vitest στον οδηγό εγκατάστασης. Για ένα υπάρχον έργο, εκτελέστε `npx wdio install framework vitest`. Εγκαθιστά τον προσαρμογέα και το `vitest` και ορίζει `framework: 'vitest'`. Δεν προσθέτει το `vitestOpts`.

Για να εγκαταστήσετε τα πακέτα μόνοι σας, ακολουθήστε τα παρακάτω βήματα.

Εγκαταστήστε το πακέτο προσαρμογέα, το `@wdio/local-runner` και το `vitest` από το NPM:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

Στη συνέχεια, ορίστε `framework: 'vitest'` στο [αρχείο διαμόρφωσής](configurationfile) σας:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

Εκτελέστε το με `npx wdio run wdio.conf.ts`.

## Χρήση του Serenity/JS {#using-serenityjs}

Το [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) είναι ένα πλαίσιο ανοιχτού κώδικα σχεδιασμένο ώστε οι δοκιμές αποδοχής και παλινδρόμησης πολύπλοκων συστημάτων λογισμικού να γίνονται ταχύτερα, πιο συνεργατικά και να κλιμακώνονται πιο εύκολα.

Για σουίτες δοκιμών WebdriverIO, το Serenity/JS προσφέρει:
- [Βελτιωμένες αναφορές](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - Μπορείτε να χρησιμοποιήσετε το Serenity/JS
  ως άμεση αντικατάσταση οποιουδήποτε ενσωματωμένου πλαισίου του WebdriverIO για να δημιουργείτε λεπτομερείς αναφορές εκτέλεσης δοκιμών και ζωντανή τεκμηρίωση (living documentation) του έργου σας.
- [APIs του Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - Για να κάνετε τον κώδικα δοκιμών σας φορητό και επαναχρησιμοποιήσιμο σε διαφορετικά έργα και ομάδες,
  το Serenity/JS σάς παρέχει ένα προαιρετικό [επίπεδο αφαίρεσης](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) πάνω από τα εγγενή APIs του WebdriverIO.
- [Βιβλιοθήκες ενσωμάτωσης](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - Για σουίτες δοκιμών που ακολουθούν το Screenplay Pattern,
  το Serenity/JS παρέχει επίσης προαιρετικές βιβλιοθήκες ενσωμάτωσης που σας βοηθούν να γράφετε [δοκιμές API](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io),
  να [διαχειρίζεστε τοπικούς servers](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), να [εκτελείτε assertions](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) και πολλά άλλα!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Εγκατάσταση του Serenity/JS {#installing-serenityjs}

Για να προσθέσετε το Serenity/JS σε ένα [υπάρχον έργο WebdriverIO](https://webdriver.io/docs/gettingstarted), εγκαταστήστε τα ακόλουθα modules του Serenity/JS από το NPM:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Μάθετε περισσότερα για τα modules του Serenity/JS:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Διαμόρφωση του Serenity/JS {#configuring-serenityjs}

Για να ενεργοποιήσετε την ενσωμάτωση με το Serenity/JS, διαμορφώστε το WebdriverIO ως εξής:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Ενημερώστε το WebdriverIO να χρησιμοποιεί το πλαίσιο Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Διαμόρφωση Serenity/JS
    serenity: {
        // Διαμορφώστε το Serenity/JS ώστε να χρησιμοποιεί τον κατάλληλο προσαρμογέα για τον test runner σας
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Καταχωρίστε τις υπηρεσίες αναφορών του Serenity/JS, γνωστές και ως "stage crew"
        crew: [
            // Προαιρετικό, εκτύπωση των αποτελεσμάτων εκτέλεσης δοκιμών στην τυπική έξοδο
            '@serenity-js/console-reporter',

            // Προαιρετικό, δημιουργία αναφορών Serenity BDD και ζωντανής τεκμηρίωσης (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // Προαιρετικό, αυτόματη λήψη στιγμιότυπων οθόνης σε αποτυχία αλληλεπίδρασης
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Διαμορφώστε τον Cucumber runner σας
    cucumberOpts: {
        // δείτε τις επιλογές διαμόρφωσης του Cucumber παρακάτω
    },

    // ... ή τον Jasmine runner
    jasmineOpts: {
        // δείτε τις επιλογές διαμόρφωσης του Jasmine παρακάτω
    },

    // ... ή τον Mocha runner
    mochaOpts: {
        // δείτε τις επιλογές διαμόρφωσης του Mocha παρακάτω
    },

    runner: 'local',

    // Οποιαδήποτε άλλη διαμόρφωση του WebdriverIO
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Ενημερώστε το WebdriverIO να χρησιμοποιεί το πλαίσιο Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Διαμόρφωση Serenity/JS
    serenity: {
        // Διαμορφώστε το Serenity/JS ώστε να χρησιμοποιεί τον κατάλληλο προσαρμογέα για τον test runner σας
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Καταχωρίστε τις υπηρεσίες αναφορών του Serenity/JS, γνωστές και ως "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Διαμορφώστε τον Cucumber runner σας
    cucumberOpts: {
        // δείτε τις επιλογές διαμόρφωσης του Cucumber παρακάτω
    },

    // ... ή τον Jasmine runner
    jasmineOpts: {
        // δείτε τις επιλογές διαμόρφωσης του Jasmine παρακάτω
    },

    // ... ή τον Mocha runner
    mochaOpts: {
        // δείτε τις επιλογές διαμόρφωσης του Mocha παρακάτω
    },

    runner: 'local',

    // Οποιαδήποτε άλλη διαμόρφωση του WebdriverIO
};
```

</TabItem>
</Tabs>

Μάθετε περισσότερα για:
- [Επιλογές διαμόρφωσης Cucumber του Serenity/JS](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Επιλογές διαμόρφωσης Jasmine του Serenity/JS](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Επιλογές διαμόρφωσης Mocha του Serenity/JS](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Αρχείο διαμόρφωσης WebdriverIO](configurationfile)

### Δημιουργία αναφορών Serenity BDD και ζωντανής τεκμηρίωσης {#producing-serenity-bdd-reports-and-living-documentation}

Οι [αναφορές Serenity BDD και η ζωντανή τεκμηρίωση](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) δημιουργούνται από το [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli),
ένα πρόγραμμα Java που λαμβάνεται και διαχειρίζεται από το module [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

Για να δημιουργήσει αναφορές Serenity BDD, η σουίτα δοκιμών σας πρέπει:
- να κατεβάσει το Serenity BDD CLI, καλώντας το `serenity-bdd update`, το οποίο αποθηκεύει τοπικά στην cache το `jar` του CLI
- να δημιουργήσει ενδιάμεσες αναφορές Serenity BDD `.json`, καταχωρίζοντας το [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) σύμφωνα με τις [οδηγίες διαμόρφωσης](#configuring-serenityjs)
- να καλέσει το Serenity BDD CLI όταν θέλετε να δημιουργήσετε την αναφορά, καλώντας το `serenity-bdd run`

Το μοτίβο που χρησιμοποιείται από όλα τα [Πρότυπα Έργων Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio) βασίζεται
στη χρήση:
- ενός NPM script [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) για τη λήψη του Serenity BDD CLI
- του [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) για την εκτέλεση της διαδικασίας αναφοράς ακόμη κι αν η ίδια η σουίτα δοκιμών έχει αποτύχει (που είναι ακριβώς η στιγμή που χρειάζεστε περισσότερο τις αναφορές δοκιμών...).
- του [`rimraf`](https://www.npmjs.com/package/rimraf) ως βολικής μεθόδου για την αφαίρεση τυχόν αναφορών δοκιμών που απέμειναν από την προηγούμενη εκτέλεση

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

Για να μάθετε περισσότερα σχετικά με το `SerenityBDDReporter`, συμβουλευτείτε:
- τις οδηγίες εγκατάστασης στην [τεκμηρίωση του `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io),
- τα παραδείγματα διαμόρφωσης στην [τεκμηρίωση API του `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io),
- τα [παραδείγματα Serenity/JS στο GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Χρήση των APIs του Screenplay Pattern του Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

Το [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) είναι μια καινοτόμος, ανθρωποκεντρική προσέγγιση για τη συγγραφή αυτοματοποιημένων δοκιμών αποδοχής υψηλής ποιότητας. Σας κατευθύνει προς την αποτελεσματική χρήση επιπέδων αφαίρεσης,
βοηθά τα σενάρια δοκιμών σας να αποτυπώνουν την επιχειρησιακή ορολογία του τομέα σας και ενθαρρύνει καλές συνήθειες δοκιμών και μηχανικής λογισμικού στην ομάδα σας.

Από προεπιλογή, όταν καταχωρίζετε το `@serenity-js/webdriverio` ως το `framework` του WebdriverIO,
το Serenity/JS διαμορφώνει ένα προεπιλεγμένο [cast](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) από [actors](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io),
όπου κάθε actor μπορεί να:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

Αυτό θα πρέπει να είναι αρκετό για να ξεκινήσετε να εισάγετε σενάρια δοκιμών που ακολουθούν το Screenplay Pattern ακόμη και σε μια υπάρχουσα σουίτα δοκιμών, για παράδειγμα:

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Για να μάθετε περισσότερα σχετικά με το Screenplay Pattern, δείτε:
- [Το Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Δοκιμές web με το Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)