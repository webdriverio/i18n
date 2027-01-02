---
id: modules
title: Ενότητες
description: Οι ενότητες που δημοσιεύει το WebdriverIO στο NPM και σε άλλα μητρώα για τη δημιουργία του δικού σας πλαισίου αυτοματισμού.
---

Το WebdriverIO δημοσιεύει διάφορες ενότητες στο NPM και σε άλλα μητρώα, τις οποίες μπορείτε να χρησιμοποιήσετε για να δημιουργήσετε το δικό σας πλαίσιο αυτοματισμού. Δείτε περισσότερη τεκμηρίωση για τους τύπους εγκατάστασης του WebdriverIO [εδώ](/docs/setuptypes).

## `webdriver` και `devtools` {#webdriver-and-devtools}

Τα πακέτα πρωτοκόλλου ([`webdriver`](https://www.npmjs.com/package/webdriver) και [`devtools`](https://www.npmjs.com/package/devtools)) εκθέτουν μια κλάση με τις ακόλουθες στατικές συναρτήσεις, οι οποίες σας επιτρέπουν να ξεκινήσετε συνεδρίες:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

Ξεκινά μια νέα συνεδρία με συγκεκριμένες δυνατότητες (capabilities). Με βάση την απόκριση της συνεδρίας, θα παρέχονται εντολές από διαφορετικά πρωτόκολλα.

##### Παράμετροι {#paramaters}

- `options`: [Επιλογές WebDriver](/docs/configuration#webdriver-options)
- `modifier`: συνάρτηση που επιτρέπει την τροποποίηση του στιγμιότυπου του client πριν επιστραφεί
- `userPrototype`: αντικείμενο ιδιοτήτων που επιτρέπει την επέκταση του prototype του στιγμιότυπου
- `customCommandWrapper`: συνάρτηση που επιτρέπει την περιτύλιξη λειτουργικότητας γύρω από κλήσεις συναρτήσεων

##### Επιστρέφει {#returns}

- Αντικείμενο [Browser](/docs/api/browser)

##### Παράδειγμα {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

Συνδέεται σε μια εκτελούμενη συνεδρία WebDriver ή DevTools.

##### Παράμετροι {#paramaters-1}

- `attachInstance`: στιγμιότυπο στο οποίο θα συνδεθεί μια συνεδρία ή τουλάχιστον ένα αντικείμενο με την ιδιότητα `sessionId` (π.χ. `{ sessionId: 'xxx' }`)
- `modifier`: συνάρτηση που επιτρέπει την τροποποίηση του στιγμιότυπου του client πριν επιστραφεί
- `userPrototype`: αντικείμενο ιδιοτήτων που επιτρέπει την επέκταση του prototype του στιγμιότυπου
- `customCommandWrapper`: συνάρτηση που επιτρέπει την περιτύλιξη λειτουργικότητας γύρω από κλήσεις συναρτήσεων

##### Επιστρέφει {#returns-1}

- Αντικείμενο [Browser](/docs/api/browser)

##### Παράδειγμα {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

Επαναφορτώνει μια συνεδρία με βάση το παρεχόμενο στιγμιότυπο.

##### Παράμετροι {#paramaters-2}

- `instance`: στιγμιότυπο πακέτου προς επαναφόρτωση

##### Παράδειγμα {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

Παρόμοια με τα πακέτα πρωτοκόλλου (`webdriver` και `devtools`), μπορείτε επίσης να χρησιμοποιήσετε τα APIs του πακέτου WebdriverIO για τη διαχείριση συνεδριών. Τα APIs μπορούν να εισαχθούν χρησιμοποιώντας `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` και περιέχουν την ακόλουθη λειτουργικότητα:

#### `remote(options, modifier)` {#remoteoptions-modifier}

Ξεκινά μια συνεδρία WebdriverIO. Το στιγμιότυπο περιέχει όλες τις εντολές του πακέτου πρωτοκόλλου, αλλά με επιπλέον συναρτήσεις υψηλότερης τάξης, δείτε την [τεκμηρίωση API](/docs/api).

##### Παράμετροι {#paramaters-3}

- `options`: [Επιλογές WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: συνάρτηση που επιτρέπει την τροποποίηση του στιγμιότυπου του client πριν επιστραφεί

##### Επιστρέφει {#returns-2}

- Αντικείμενο [Browser](/docs/api/browser)

##### Παράδειγμα {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

Συνδέεται σε μια εκτελούμενη συνεδρία WebdriverIO.

##### Παράμετροι {#paramaters-4}

- `attachOptions`: στιγμιότυπο στο οποίο θα συνδεθεί μια συνεδρία ή τουλάχιστον ένα αντικείμενο με την ιδιότητα `sessionId` (π.χ. `{ sessionId: 'xxx' }`)

##### Επιστρέφει {#returns-3}

- Αντικείμενο [Browser](/docs/api/browser)

##### Παράδειγμα {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

Ξεκινά ένα στιγμιότυπο multi-remote, το οποίο σας επιτρέπει να ελέγχετε πολλές συνεδρίες μέσα σε ένα μόνο στιγμιότυπο. Δείτε τα [παραδείγματα multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) για συγκεκριμένες περιπτώσεις χρήσης.

##### Παράμετροι {#paramaters-5}

- `multiRemoteOptions`: ένα αντικείμενο με κλειδιά που αντιπροσωπεύουν το όνομα του browser και τις [Επιλογές WebdriverIO](/docs/configuration#webdriverio) του.

##### Επιστρέφει {#returns-4}

- Αντικείμενο [Browser](/docs/api/browser)

##### Παράδειγμα {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// επιστρέφει ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

Συνδέει ένα στιγμιότυπο multi-remote σε συνεδρίες που εκτελούνται ήδη, π.χ. για την επαναχρησιμοποίηση των συνεδριών μιας προηγούμενης κλήσης `multiRemote`. Εάν ένα στιγμιότυπο αποτύχει να συνδεθεί, η συνάρτηση απορρίπτεται με αυτό το σφάλμα και οι συνεδρίες παραμένουν ανοιχτές: ανήκουν στον καλούντα. Τα στιγμιότυπα που συνδέθηκαν κλείνουν τη σύνδεσή τους WebDriver Bidi.

##### Παράμετροι {#paramaters-6}

- `attachOptions`: ένα αντικείμενο με κλειδιά που αντιπροσωπεύουν το όνομα του browser και τις επιλογές [`attach`](#attachattachoptions) της συνεδρίας τους (τουλάχιστον `sessionId`)
- `automationProtocol` (προαιρετικό): πρωτόκολλο αυτοματισμού του στιγμιότυπου multi-remote, όπως για το `multiRemote`

##### Επιστρέφει {#returns-5}

- Αντικείμενο [Browser](/docs/api/browser) με τα συνδεδεμένα στιγμιότυπα, με τη σειρά του `attachOptions`

##### Παράδειγμα {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

Ένα αντικείμενο που περιέχει σταθερές ειδικών χαρακτήρων για χρήση με την εντολή [`browser.keys`](/docs/api/browser/keys). Αυτές οι σταθερές αντιπροσωπεύουν ειδικά πλήκτρα που μπορούν να σταλούν στον browser, όπως `Enter`, `Tab`, `Escape`, πλήκτρα βέλους, πλήκτρα λειτουργιών και άλλα.

##### Παράδειγμα {#example-7}

```js
import { Key } from 'webdriverio'

// Πάτημα του πλήκτρου Enter
await browser.keys(Key.Enter)

// Χρήση Ctrl+A για επιλογή όλων (λειτουργεί σε όλες τις πλατφόρμες)
await browser.keys([Key.Ctrl, 'a'])

// Πλοήγηση με τα πλήκτρα βέλους
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### Διαθέσιμα Πλήκτρα {#available-keys}

Τα ακόλουθα ειδικά πλήκτρα είναι διαθέσιμα μέσω του αντικειμένου `Key`:

**Πλήκτρα Τροποποίησης:**

| Σταθερά | Περιγραφή |
|----------|-------------|
| `Key.Ctrl` | Πλήκτρο control για όλες τις πλατφόρμες (Command σε Mac, Control σε Windows/Linux) |
| `Key.Control` | Πλήκτρο Control |
| `Key.Shift` | Πλήκτρο Shift |
| `Key.Alt` | Πλήκτρο Alt |
| `Key.Command` | Πλήκτρο Command (Mac) |
| `Key.NULL` | Πλήκτρο Null/απελευθέρωσης — απελευθερώνει όλα τα πλήκτρα τροποποίησης που είναι πατημένα |

**Πλήκτρα Πλοήγησης:**

| Σταθερά | Περιγραφή |
|----------|-------------|
| `Key.Cancel` | Πλήκτρο Cancel |
| `Key.Help` | Πλήκτρο Help |
| `Key.Backspace` | Πλήκτρο Backspace |
| `Key.Tab` | Πλήκτρο Tab |
| `Key.Clear` | Πλήκτρο Clear |
| `Key.Return` | Πλήκτρο Return |
| `Key.Enter` | Πλήκτρο Enter |
| `Key.Pause` | Πλήκτρο Pause |
| `Key.Escape` | Πλήκτρο Escape |
| `Key.Space` | Πλήκτρο Space |
| `Key.PageUp` | Πλήκτρο Page Up |
| `Key.PageDown` | Πλήκτρο Page Down |
| `Key.End` | Πλήκτρο End |
| `Key.Home` | Πλήκτρο Home |
| `Key.ArrowLeft` | Πλήκτρο Αριστερού Βέλους |
| `Key.ArrowUp` | Πλήκτρο Επάνω Βέλους |
| `Key.ArrowRight` | Πλήκτρο Δεξιού Βέλους |
| `Key.ArrowDown` | Πλήκτρο Κάτω Βέλους |
| `Key.Insert` | Πλήκτρο Insert |
| `Key.Delete` | Πλήκτρο Delete |

**Πλήκτρα Χαρακτήρων:**

| Σταθερά | Περιγραφή |
|----------|-------------|
| `Key.Semicolon` | Πλήκτρο ελληνικού ερωτηματικού (;) |
| `Key.Equals` | Πλήκτρο ίσον (=) |

**Πλήκτρα Αριθμητικού Πληκτρολογίου:**

| Σταθερά | Περιγραφή |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Αριθμητικό πληκτρολόγιο 0-9 |
| `Key.Multiply` | Πολλαπλασιασμός αριθμητικού πληκτρολογίου |
| `Key.Add` | Πρόσθεση αριθμητικού πληκτρολογίου |
| `Key.Separator` | Διαχωριστικό αριθμητικού πληκτρολογίου |
| `Key.Subtract` | Αφαίρεση αριθμητικού πληκτρολογίου |
| `Key.Decimal` | Υποδιαστολή αριθμητικού πληκτρολογίου |
| `Key.Divide` | Διαίρεση αριθμητικού πληκτρολογίου |

**Πλήκτρα Λειτουργιών:**

| Σταθερά | Περιγραφή |
|----------|-------------|
| `Key.F1` - `Key.F12` | Πλήκτρα λειτουργιών F1 έως F12 |

**Άλλα Πλήκτρα:**

| Σταθερά | Περιγραφή |
|----------|-------------|
| `Key.ZenkakuHankaku` | Πλήκτρο Zenkaku/Hankaku (Ιαπωνικά) |

:::info Πλήκτρα Τροποποίησης για Όλες τις Πλατφόρμες

Η σταθερά `Key.Ctrl` παρέχει έναν βολικό τρόπο χρήσης του πλήκτρου τροποποίησης "control" σε διαφορετικά λειτουργικά συστήματα. Στο macOS, αντιστοιχεί στο πλήκτρο `Command`, ενώ σε Windows και Linux αντιστοιχεί στο πλήκτρο `Control`. Αυτό είναι χρήσιμο κατά τη συγγραφή δοκιμών που πρέπει να λειτουργούν σε πολλές πλατφόρμες, π.χ. για λειτουργίες επιλογής όλων (`Ctrl+A`), αντιγραφής (`Ctrl+C`) ή επικόλλησης (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

Αντί να καλέσετε την εντολή `wdio`, μπορείτε επίσης να συμπεριλάβετε τον test runner ως ενότητα και να τον εκτελέσετε σε οποιοδήποτε περιβάλλον. Για αυτό, θα χρειαστεί να κάνετε require το πακέτο `@wdio/cli` ως ενότητα, ως εξής:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

Στη συνέχεια, δημιουργήστε ένα στιγμιότυπο του launcher και εκτελέστε τη δοκιμή.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

Ο κατασκευαστής της κλάσης `Launcher` αναμένει το URL του αρχείου ρυθμίσεων και ένα αντικείμενο `opts` με ρυθμίσεις που θα αντικαταστήσουν εκείνες του αρχείου ρυθμίσεων.

##### Παράμετροι {#paramaters-7}

- `configPath`: διαδρομή προς το `wdio.conf.js` που θα εκτελεστεί
- `opts`: ορίσματα ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) για την αντικατάσταση τιμών από το αρχείο ρυθμίσεων

##### Παράδειγμα {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

Η εντολή `run` επιστρέφει ένα [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Αυτό επιλύεται εάν οι δοκιμές εκτελέστηκαν επιτυχώς ή απέτυχαν, και απορρίπτεται εάν ο launcher δεν μπόρεσε να ξεκινήσει την εκτέλεση των δοκιμών.

## `@wdio/browser-runner` {#wdiobrowser-runner}

Κατά την εκτέλεση δοκιμών μονάδας ή δοκιμών components με τον [browser runner](/docs/runner#browser-runner) του WebdriverIO, μπορείτε να εισαγάγετε βοηθητικά εργαλεία mocking για τις δοκιμές σας, π.χ.:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

Οι ακόλουθες ονομασμένες εξαγωγές είναι διαθέσιμες:

#### `fn` {#fn}

Συνάρτηση mock, δείτε περισσότερα στην επίσημη [τεκμηρίωση του Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `spyOn` {#spyon}

Συνάρτηση spy, δείτε περισσότερα στην επίσημη [τεκμηρίωση του Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `mock` {#mock}

Μέθοδος για mocking αρχείου ή ενότητας εξάρτησης.

##### Παράμετροι {#paramaters-8}

- `moduleName`: είτε μια σχετική διαδρομή προς το αρχείο που θα γίνει mock είτε ένα όνομα ενότητας.
- `factory`: συνάρτηση που επιστρέφει την τιμή mock (προαιρετικό)

##### Παράδειγμα {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

Αναιρεί το mock μιας εξάρτησης που ορίζεται στον κατάλογο χειροκίνητων mock (`__mocks__`).

##### Παράμετροι {#paramaters-9}

- `moduleName`: όνομα της ενότητας για την οποία θα αναιρεθεί το mock.

##### Παράδειγμα {#example-10}

```js
unmock('lodash')
```