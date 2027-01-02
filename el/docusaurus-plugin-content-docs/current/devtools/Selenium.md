---
id: selenium
title: Selenium DevTools
description: "Προσθέστε το περιβάλλον αποσφαλμάτωσης DevTools σε τεστ Selenium WebDriver σε JavaScript ή Python με οποιονδήποτε test runner και ενεργοποιήστε τη λειτουργία trace."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Προσαρμογέας (adapter) Selenium WebDriver για το [WebdriverIO DevTools](https://github.com/webdriverio/devtools), για την αποσφαλμάτωση τεστ Selenium σε **JavaScript** ή **Python** με οποιονδήποτε test runner: ένας ζωντανός πίνακας ελέγχου (dashboard) και αρχεία trace με δυνατότητα αναπαραγωγής, που περιέχουν για κάθε βήμα το στιγμιότυπο οθόνης, τη σελίδα, τα αιτήματα δικτύου και την κονσόλα.

Η JavaScript λειτουργεί με **Mocha**, **Jest**, **Cucumber** ή ένα απλό script - το plugin εντοπίζει αυτόματα τον runner και συνδέει ανάλογα τα όρια των τεστ. Η Python λειτουργεί με **pytest** ή ένα απλό script, και με το pytest δεν απαιτεί καμία αλλαγή στα αρχεία των τεστ σας.

Για να μάθετε γιατί αποτυγχάνει ένα τεστ, στο μηχάνημά σας ή μόνο στο CI, ακολουθήστε τον οδηγό [Αποσφαλμάτωση τεστ Selenium](/docs/devtools/debug-selenium-tests). Αυτή η σελίδα είναι η αναφορά για κάθε ρύθμιση και επιλογή.

Επιλέξτε τη γλώσσα σας στις καρτέλες παρακάτω· η επιλογή σας ακολουθεί σε όλη τη σελίδα.

## Εγκατάσταση {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Απαιτεί Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ και `selenium-webdriver` 4.8 ή νεότερο. Η κωδικοποίηση ενός screencast `.webm` απαιτεί το `ffmpeg` στο `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Απαιτεί Python 3.10+ και `selenium>=4.44`.** Και τα δύο δηλώνονται στα μεταδεδομένα του πακέτου, οπότε το pip τα επιβάλλει αντί να σας αφήσει να ανακαλύψετε μια κενή καρτέλα Network κατά την εκτέλεση. Η καταγραφή δικτύου εγγράφεται μέσω του δημόσιου BiDi event API που το selenium αναδημιούργησε στην 4.44· η ιδιωτική σύνδεση που αντικατέστησε αφαιρέθηκε στην ίδια έκδοση, και η 4.44 είναι αυτή που ορίζει το κατώτατο όριο για την Python.

Στη συνέχεια εγκαταστήστε το backend, μία φορά:

```bash
selenium-devtools install-backend
```

Το pip δεν μπορεί να το κάνει αυτό για εσάς: ένα wheel δεν έχει hook εγκατάστασης, και το backend είναι πακέτο Node. Αν το παραλείψετε, οι εκτελέσεις εξακολουθούν να λειτουργούν, καταφεύγοντας στη λήψη του `@wdio/devtools-backend` με `npx` κατά την πρώτη χρήση. Αυτή η εναλλακτική κοστίζει ένα round trip στο registry σε κάθε εκτέλεση και αποτυγχάνει στη μέση της συνεδρίας αν ένας proxy απορρίψει το πακέτο. Το `selenium-devtools backend-path` δείχνει αν το backend είναι εγκατεστημένο, το `install-backend --force` επανεγκαθιστά ένα χαλασμένο, και το `uninstall-backend` το αφαιρεί. Η εγκατάσταση γίνεται κάτω από το `$XDG_CACHE_HOME` (προεπιλογή `~/.cache`).

Ένας `chromedriver` στο `PATH` που δεν ταιριάζει με το Chrome σας χαλάει κάθε εκτέλεση Selenium· αν δεν υπάρχει κανένας στο `PATH`, το Selenium Manager εντοπίζει έναν κατάλληλο.

</TabItem>
</Tabs>

## Ρύθμιση {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Το ελάχιστο είναι ένα import, `import '@wdio/selenium-devtools'`, στο αρχείο του τεστ σας. Με Mocha, Jest και Cucumber δεν χρειάζεται τίποτε άλλο· το `DevTools.configure(...)` είναι προαιρετικό και αλλάζει μόνο τις προεπιλογές.

Κάθε μπλοκ παρακάτω είναι ένα **πλήρες παράδειγμα, έτοιμο για αντιγραφή-επικόλληση**, συμπεριλαμβανομένης της κλήσης `DevTools.configure(...)`. Επιλέξτε τον runner που χρησιμοποιείτε, προσθέστε το απόσπασμα στο project σας και εκτελέστε το.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Εκτελέστε το:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Εναλλακτικά: παραλείψτε το import ανά αρχείο και χρησιμοποιήστε `mocha --require @wdio/selenium-devtools` για να φορτώσετε το plugin μία φορά για όλη την εκτέλεση. Χρειάζεστε ακόμα μια εφάπαξ κλήση `DevTools.configure(...)` κάπου, αν θέλετε μη προεπιλεγμένες επιλογές.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Εκτελέστε το (το ESM χρειάζεται το πειραματικό flag):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Η διαχωρισμένη δομή του Cucumber σημαίνει τρία μικρά αρχεία - ένα για τη φόρτωση του plugin, ένα για το World/hooks και ένα για τους ορισμούς των βημάτων.

`features/support/setup.js` - φόρτωση του plugin και ρύθμιση μία φορά:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - κύκλος ζωής του driver:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - συνδέστε το αρχείο ρύθμισης **πρώτο**, ώστε το plugin να τροποποιήσει το Selenium πριν εκτελεστεί οποιοδήποτε βήμα:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Εκτελέστε το:

```bash
cucumber-js --config cucumber.json
```

### Απλό script Node (χωρίς test runner) {#plain-node-script-no-test-runner}

Αν εκτελείτε απευθείας `node tests/google.test.js`, δεν υπάρχει runner στον οποίο να συνδεθεί αυτόματα το plugin. Από προεπιλογή παίρνετε ένα μόνο τεστ "Selenium Session" στον πίνακα ελέγχου, που αντιπροσωπεύει ολόκληρο το script: όταν τελειώσει το script, κλείνει ως επιτυχές (ή διατηρεί την κατάσταση που ήδη είχε) και η suite του ολοκληρώνεται, ώστε ο πίνακας ελέγχου να δείχνει την εκτέλεση ως τελειωμένη. Ένα script που τερματίζει τον driver του και δημιουργεί άλλον παραμένει αυτό το ένα τεστ. Για να αποκτήσετε ένα ονομασμένο όριο τεστ, καλέστε `DevTools.startTest` / `endTest` γύρω από τη δουλειά σας· ένα τεστ που ανοίγει με `startTest` κλείνει από το δικό σας `endTest`, όχι στο τέλος του script:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // προαιρετικό - δίνει όνομα στη γραμμή του τεστ

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Χρησιμοποιήστε `startTest` / `endTest` μόνο για απλά scripts Node. Με Mocha / Jest / Cucumber το plugin ήδη γνωρίζει πότε ξεκινά και τελειώνει κάθε τεστ - η χειροκίνητη κλήση τους θα δημιουργούσε διπλές γραμμές.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

Δεν μπαίνει τίποτα στα αρχεία των τεστ σας - το plugin ανακαλύπτεται αυτόματα, και ένα flag το ενεργοποιεί για την εκτέλεση:

```bash
pytest --devtools tests/              # ζωντανός πίνακας ελέγχου
pytest --devtools-trace tests/        # εγγραφή αρχείου trace αντί αυτού (συνεπάγεται --devtools)
```

Ή δεσμευτείτε στην επιλογή μέσω commit, ώστε να μη χρειάζεται κανείς να θυμάται το flag:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # αρχείο trace αντί για πίνακα ελέγχου
# devtools_trace_granularity = "test"            # ... ένα αρχείο ανά τεστ
# devtools_trace_policy = "retain-on-failure"    # ... διατηρώντας μόνο ό,τι απέτυχε
```

Ένα `pytest.ini` με ενότητα `[pytest]` δέχεται τα ίδια κλειδιά. Οι δύο ρυθμίσεις trace καλύπτονται στην ενότητα [Πόσα αρχεία και ποια να διατηρηθούν](#how-many-archives-and-which-ones-to-keep).

Η καταγραφή είναι πάντα προαιρετική (opt-in) - η εγκατάσταση του πακέτου δεν πρέπει ποτέ να αλλάζει τη συμπεριφορά μιας υπάρχουσας suite. Το μόνο που διαφέρει είναι *πώς* λέτε ναι:

| Πώς την ενεργοποιείτε | Εμβέλεια |
|---|---|
| `--devtools` / `--devtools-trace` | αυτή η εκτέλεση |
| `devtools` / `devtools_trace` στο `[tool.pytest.ini_options]` | αυτό το project |
| `DEVTOOLS_ENABLE=1` (ή `DEVTOOLS_PORT=<n>`, που επίσης συνδέεται σε έναν πίνακα ελέγχου που ήδη εκτελείται) | αυτό το shell - για CI |

Υπερισχύει το υψηλότερο: CLI, μετά ini, μετά περιβάλλον. Το `pytest -o devtools=false` απενεργοποιεί μια προεπιλογή του project για μία μόνο εκτέλεση, γι' αυτό δεν υπάρχει `--no-devtools`. Το `DEVTOOLS_TRACE=1` επιλέγει τη λειτουργία trace αλλά **δεν** ενεργοποιεί από μόνο του την καταγραφή, οπότε η εξαγωγή του για τα δικά σας scripts δεν καταγράφει ποτέ μια εκτέλεση pytest που δεν ζητήσατε.

Στη ζωντανή λειτουργία ο πίνακας ελέγχου ανοίγει σε ξεχωριστό παράθυρο προγράμματος περιήγησης και **παραμένει ανοιχτός μετά την εκτέλεση**, ώστε να εξετάσετε τι συνέβη· κλείστε τον (ή `Ctrl-C`) για να τελειώσετε. Δύο είδη εκτελέσεων μένουν χωρίς καταγραφή ακόμη κι όταν την ενεργοποιήσετε: το `--collect-only`, όπου δεν εκτελείται τίποτα, και μια εκτέλεση που δεν συνέλεξε κανένα τεστ - διαφορετικά μια λάθος πληκτρολογημένη διαδρομή θα άφηνε το τερματικό σας κολλημένο σε έναν κενό πίνακα ελέγχου.

### Απλό script Python (χωρίς test runner) {#plain-python-script-no-test-runner}

Δύο γραμμές γύρω από τον υπάρχοντα κώδικα Selenium σας:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # άνοιγμα του πίνακα ελέγχου, καταγραφή κάθε εντολής
# devtools.enable(trace=True)         # ή: εγγραφή trace.zip χωρίς άνοιγμα παραθύρου

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # διατήρηση του UI για επιθεώρηση (no-op όταν δεν είναι ανοιχτό παράθυρο)
devtools.disable()
```

Αν το backend δεν μπορεί να εκκινηθεί ή να προσεγγιστεί, το `enable()` καταγράφει μια προειδοποίηση και επιστρέφει `None`. Η καταγραφή παραλείπεται και τα τεστ σας εκτελούνται κανονικά - ένας πίνακας ελέγχου που λείπει δεν προκαλεί ποτέ αποτυχία σε μια suite.

### Παράλληλες εκτελέσεις (`pytest -n`) {#parallel-runs-pytest--n}

**Το pytest-xdist λειτουργεί χωρίς επιπλέον ρύθμιση.** Κάθε διεργασία που αναφέρει σε μία εκτέλεση πρέπει να συμφωνεί σε ένα run id, αλλιώς το backend αντιμετωπίζει κάθε σύνδεση ως νέα εκτέλεση και σβήνει ό,τι κατέγραψε η προηγούμενη. Με το xdist συμφωνούν: το plugin φορτώνεται και στον **controller**, και η ενεργοποίηση της καταγραφής εκεί επιλύει το id πριν το xdist δημιουργήσει οποιονδήποτε worker - οι workers είναι θυγατρικές διεργασίες, οπότε το κληρονομούν.

Αυτό που πραγματικά εμφανίζεται ως ξεχωριστές εκτελέσεις: δύο ανεξάρτητες κλήσεις `pytest`, ή ένας worker που ξεκίνησε χωρίς το περιβάλλον. Εξάγετε μόνοι σας το `DEVTOOLS_RUN_ID` για να ενώσετε τέτοιες διεργασίες σε μία εκτέλεση.

### Έλεγχοι εκτέλεσης (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Και οι τρεις λειτουργούν με pytest και για απλό script. Μια επανεκτέλεση δεν είναι μήνυμα προς τη διεργασία που εκτελείται: το backend δημιουργεί μια νέα από μια εντολή που δημοσιεύει ο adapter κατά την εκκίνηση, και ένας έλεγχος που δεν μπορεί να εξυπηρετήσει παραμένει απενεργοποιημένος με αιτιολογία.

- Με pytest κάθε έλεγχος επιλέγει τη γραμμή του μέσω **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`), χρησιμοποιώντας τον interpreter που εκτέλεσε τα τεστ σας. Για απλό script και οι τρεις επανεκκινούν το script.
- Επιλογές που περιορίζουν μια εκτέλεση αφαιρούνται από μια στοχευμένη επανεκτέλεση: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` και `-n`/`--dist`. Ένα φίλτρο που θα παρέμενε θα μπορούσε μόνο να περιορίσει το ονομασμένο τεστ στο τίποτα, κάτι που το pytest αναφέρει ως επιτυχή έξοδο.
- Η επανεκτέλεση ξεκινά στο **rootdir** του pytest, και οι θεσιακές διαδρομές στην εντολή Run-all γίνονται απόλυτες. Μια επιλογή που φέρει *σχετική* διαδρομή (`-c`, `--junitxml`) επιλύεται σε σχέση με το rootdir σε μια επανεκτέλεση.
- Μια επανεκτέλεση αναφέρει **στον πίνακα ελέγχου όπου πατήσατε το κουμπί** και δεν ανοίγει δεύτερο παράθυρο. Το Run-all διατηρεί την αρχική σας κλήση ακόμη και μετά από στοχευμένη επανεκτέλεση.

Δύο περιορισμοί: ένας πίνακας ελέγχου που ήδη εκτελούνταν όταν συνδεθήκατε διατηρεί τον κατάλογο στον οποίο ξεκίνησε, και με `pytest -n` η κατάσταση του πίνακα ελέγχου ανήκει σε όποιον worker συνδέθηκε τελευταίος.

### Preserve & Rerun {#preserve--rerun}

Μια αποτυχημένη γραμμή έχει ένα δεύτερο κουμπί δίπλα στο Rerun. Αποθηκεύει ένα στιγμιότυπο της προσπάθειας, επανεκτελεί το τεστ, και η καρτέλα **Compare** συγκρίνει τις δύο: εντολές, κονσόλα και δίκτυο δίπλα-δίπλα. Το στιγμιότυπο λαμβάνεται πριν ξεκινήσει η επανεκτέλεση· η διατήρηση αφού έχει συνδεθεί μια νέα εκτέλεση απορρίπτεται (HTTP 409). Ένα απλό Rerun απορρίπτει κάθε baseline, οπότε η καρτέλα Compare εξαφανίζεται μετά από μια συνηθισμένη επανεκτέλεση.

</TabItem>
</Tabs>

## Επιλογές ρύθμισης {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Επιλογή | Τύπος | Προεπιλογή | Περιγραφή |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Θύρα για τον διακομιστή backend του DevTools. Αυξάνεται αυτόματα αν χρησιμοποιείται ήδη. |
| `hostname` | `string` | `'localhost'` | Το hostname στο οποίο δεσμεύεται ο διακομιστής backend. |
| `openUi` | `boolean` | `true` | Αυτόματο άνοιγμα του UI του DevTools σε νέο παράθυρο Chrome. Ορίστε `false` για CI. |
| `captureScreenshots` | `boolean` | `true` | Λήψη στιγμιότυπου οθόνης μετά από κάθε επιτυχή εντολή WebDriver. |
| `headless` | `boolean` | `false` | Εκτέλεση του προγράμματος περιήγησης του **τεστ** σε headless (εισάγει `--headless=old`). Το παράθυρο του UI του DevTools δεν επηρεάζεται. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Εγγραφή βίντεο `.webm` ανά συνεδρία. Οι επιλογές αντιστοιχούν στη σελίδα [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | αυτόματο | Πρότυπο εντολής για επανεκτέλεση ανά τεστ. Το `{{testName}}` αντικαθίσταται. Εξάγεται αυτόματα από το argv του runner αν παραλειφθεί. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | Το `live` ανοίγει το UI του DevTools· το `trace` το παραλείπει και γράφει αντ' αυτού ένα φορητό αρχείο· το [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) γράφει μόνο το manifest των αρχείων, χωρίς trace. Δείτε [Λειτουργία Trace](/docs/devtools/wdio/trace-mode). Υπερισχύει του `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Δομή του αρχείου trace. Ισχύει μόνο όταν `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ένα trace ανά συνεδρία / αρχείο spec / τεστ. Το `'test'` γράφει το καθένα στο `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Ισχύει μόνο όταν `mode: 'trace'`. Δείτε [Λειτουργία Trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Ποια traces διατηρούνται. Συνδυάζεται με `traceGranularity: 'test'`. Ισχύει μόνο όταν `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Εγγραφή ενός πυκνού, συνεχούς screencast μέσα στο trace για μετακίνηση καρέ-καρέ στον player. Ισχύει μόνο όταν `mode: 'trace'`. Ο καταγραφέας με polling παραλείπει έναν κύκλο ενώ μια εντολή ή μια καταγραφή ανά ενέργεια κρατά τον driver (μόλις το νεότερο καρέ απέχει τρία διαστήματα, κάνει polling ούτως ή άλλως, οπότε το μεγαλύτερο κενό είναι περίπου τρία διαστήματα συν ένα στιγμιότυπο οθόνης· ποτέ κατά τη διάρκεια κλικ, πληκτρολόγησης ή καταγραφής), και κρατά το στιγμιότυπο οθόνης κάθε καταγραφής ανά ενέργεια ως καρέ, ώστε τα polls του να μη μπαίνουν σε ουρά μπροστά από το τεστ. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Αποθήκευση των stylesheets και γραμματοσειρών που χρησιμοποίησαν οι σελίδες, ώστε ο player να τα αναπαράγει από το αρχείο και όχι από τον ιστότοπο· το `'none'` δεν αποθηκεύει τίποτα. Οι εικόνες αναπαράγονται πάντα από τον ιστότοπο. Ισχύει μόνο όταν `mode: 'trace'`. Δείτε [Λειτουργία Trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Λειτουργία trace + `traceGranularity: 'test'`. Στιγμιότυπο οθόνης ανά τεστ, επισυναπτόμενο ενσωματωμένα στο Allure (`image/png`) μέσω του `allure-js-commons` όταν είναι ενεργός ένας Allure runner adapter. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Λειτουργία trace + `traceGranularity: 'test'`. Βίντεο screencast ανά τεστ, που διατηρείται σύμφωνα με την πολιτική που δίνεται, επισυναπτόμενο ενσωματωμένα στο Allure (`video/webm`) μέσω του `allure-js-commons` όταν είναι ενεργός ένας Allure runner adapter. |
| `emitArtifactsManifest` | `boolean` | αυτόματο | Εγγραφή του manifest `devtools-artifacts-<sessionId>.json` — του γενικού ευρετηρίου που χρησιμοποιούν reporters/CI για να ανακαλύψουν τα παραγόμενα αρχεία — δίπλα στο trace. Απενεργοποιημένο από προεπιλογή· **ενεργοποιείται αυτόματα** όταν είναι ενεργό ένα runtime `allure-js-commons`. Μόνο σε λειτουργία trace. |
| `captureAssertions` | `boolean` | `true` | Καταγραφή assertions των `node:assert`, jest `expect` και chai (επιτυχών και αποτυχημένων) ως γραμμές ενεργειών στο trace. Δείτε [Assertions](#assertions). Ορίστε `false` για απενεργοποίηση. |
| `recordOrder` | `boolean` | `false` | Καταγραφή της σειράς με την οποία κάθε σελίδα είδε τις απαντήσεις `fetch`/XHR, τους timers, τα animation frames και τα input events, και πού έπεσε κάθε εντολή μέσα σε αυτή (μία επιπλέον κλήση σελίδας ανά εντολή), που διατηρείται μαζί με ένα διατηρημένο τεστ και στα αρχεία trace. Το Replay network τότε αναπαράγει με αυτή τη σειρά. Δείτε [Καταγραφή της σειράς των γεγονότων σελίδας](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Αντικατάσταση της τιμής των πεδίων κωδικού με `••••` στην αναπαραγόμενη σελίδα, και απόκρυψη όσων πληκτρολογήθηκαν σε αυτά και των τιμών των headers `Authorization`, `Proxy-Authorization`, `Cookie` και `Set-Cookie` από γραμμές εντολών, δίκτυο, κονσόλα και trace, τόσο σε ζωντανή όσο και σε λειτουργία trace. Το `false` απενεργοποιεί και τα δύο ([δείτε Απόκρυψη κωδικών](/docs/devtools/dashboard#password-masking) και [Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Επιπλέον απόκρυψη του κειμένου και της τιμής κάθε στοιχείου που ταιριάζει με αυτούς τους CSS selectors, και όλων όσων περιέχει, στην αναπαραγόμενη σελίδα. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Τιμές που αντικαθίστανται με `••••` σε ό,τι λαμβάνουν ο πίνακας ελέγχου και το trace, επιπλέον των πληκτρολογημένων κωδικών που αποκρύπτει το `maskInputs`: γραμμές εντολών, κονσόλα, δίκτυο, DOM, πηγές. Το `{ env: 'NAME' }` διαβάζει την τιμή από αυτή τη μεταβλητή κατά την εκκίνηση· μια τιμή κάτω των 4 χαρακτήρων αγνοείται με προειδοποίηση ([δείτε Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> Τα `port` και `hostname` ισχύουν μόνο πριν ξεκινήσει το backend, κάτι που συμβαίνει όταν δημιουργείται ο πρώτος driver, οπότε καλέστε το `DevTools.configure(...)` πριν από αυτό· μια μεταγενέστερη κλήση τα αγνοεί με προειδοποίηση. Μια επανεκτέλεση διατηρεί το backend της γονικής, ό,τι κι αν λένε.

> **Για CI**, ορίστε και `headless: true` (απόκρυψη του προγράμματος περιήγησης του τεστ) και `openUi: false` (να μην επιχειρηθεί το άνοιγμα του παραθύρου του πίνακα ελέγχου - τα περιβάλλοντα CI δεν έχουν οθόνη). Το backend συνεχίζει να εκτελείται στη ρυθμισμένη θύρα, ώστε να μπορείτε να ανοίξετε το UI αργότερα αν χρειαστεί.

### Assertions {#assertions}

Τα επιτυχή και αποτυχημένα assertions εμφανίζονται ως γραμμές στη λίστα Actions και στο trace, και οι αποτυχίες φτάνουν στην καρτέλα Errors:

- **`node:assert`:** το `assert.equal(actual, expected)` είναι μια γραμμή `assert.equal` που φέρει **expected** και **actual**.
- **Το global `expect` του jest:** κάθε κλήση matcher είναι μια γραμμή με όνομα από την κλήση, όπως `expect.toBe`, `expect.not.toBe` ή `expect.resolves.toEqual`. Μια αποτυχημένη γραμμή φέρει το μήνυμα του jest και τις τιμές που σύγκρινε ο matcher. Ένα `expect` που εισάγει ένα spec (`import { expect } from '@jest/globals'`) είναι δικό του και δεν καταγράφεται.
- **chai:** τα `expect(x).to.equal(y)` και `x.should.equal(y)` είναι γραμμές `expect.equal` (`expect.not.equal` όταν είναι αρνητικά), και το `assert.equal(a, b)` είναι γραμμή `assert.equal`. Καταγράφεται το αντίγραφο του chai που επιλύουν τα specs σας· ένα plugin του chai που καταχωρείται αφού φορτωθεί ο adapter δεν καταγράφεται.

Ένα assertion σε τιμή που διαβάστηκε από τη σελίδα ονομάζει το στοιχείο από το οποίο διαβάστηκε, οπότε η επιλογή της γραμμής πλαισιώνει αυτό το στοιχείο: το `expect(await heading.getText()).toBe('Secure Area')` φέρει τον locator με τον οποίο βρέθηκε το `heading`. Τα σφάλματα και η έξοδος του jest και του chai παραμένουν αμετάβλητα.

</TabItem>
<TabItem value="python" label="Python">

Δεν υπάρχει αντικείμενο επιλογών - τίποτα ειδικό για το devtools δεν χρειάζεται να εμφανίζεται στον κώδικα των τεστ σας. Με pytest ρυθμίζετε τον adapter με τον τρόπο που ρυθμίζετε το pytest· ένα script περνά keyword arguments στο `enable()`· ό,τι δεν έχει flag είναι μεταβλητή περιβάλλοντος.

| Flag του pytest | `[tool.pytest.ini_options]` | Αποτέλεσμα |
|---|---|---|
| `--devtools` | `devtools = true` | Καταγραφή αυτής της εκτέλεσης και άνοιγμα του πίνακα ελέγχου. |
| `--devtools-trace` | `devtools_trace = true` | Καταγραφή αυτής της εκτέλεσης και εγγραφή αρχείου trace αντί για άνοιγμα πίνακα ελέγχου. Συνεπάγεται `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Λειτουργία trace: αποθήκευση των stylesheets και γραμματοσειρών που χρησιμοποίησαν οι σελίδες (`styles`, η προεπιλογή) ή τίποτα (`none`). Δείτε [Stylesheets και γραμματοσειρές](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Ένα αρχείο για όλη την εκτέλεση (`session`, η προεπιλογή) ή ένα ανά τεστ. Συνεπάγεται `--devtools-trace`, εκτός αν μια ρητή τιμή `devtools_trace` το υπερισχύει (δείτε [τον πίνακα προτεραιότητας](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Ποια αρχεία αξίζει να διατηρηθούν. Συνεπάγεται `--devtools-trace` με τον ίδιο τρόπο. Δείτε [Πόσα αρχεία και ποια να διατηρηθούν](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Καταγραφή των πεδίων κωδικού όπως πληκτρολογήθηκαν στην αναπαραγόμενη σελίδα, και διακοπή απόκρυψης πληκτρολογημένων κωδικών και headers διαπιστευτηρίων από ό,τι στέλνει ο adapter. Δείτε [Απόκρυψη κωδικών](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (επαναλαμβανόμενο) | `devtools_mask_selectors` (ένα ανά γραμμή) | Επιπλέον απόκρυψη του κειμένου και της τιμής κάθε στοιχείου που ταιριάζει με τον selector στην αναπαραγόμενη σελίδα. |
| `--devtools-record-order` | `devtools_record_order = true` | Καταγραφή της σειράς των απαντήσεων, timers, frames και input events κάθε σελίδας και τοποθέτηση κάθε εντολής σε αυτή, ώστε το Replay network να αναπαράγει με αυτή τη σειρά. Επίσης `record_order=True` στο `enable()` και `DEVTOOLS_RECORD_ORDER=1`. Δείτε [Καταγραφή της σειράς των γεγονότων σελίδας](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (επαναλαμβανόμενο) | | Απόκρυψη αυτής της τιμής από ό,τι στέλνει ο adapter, από την αρχή της εκτέλεσης. Αφαιρείται από τις εντολές Run-all και επανεκτέλεσης που κρατά ο πίνακας ελέγχου, οπότε μια επανεκτέλεση από τον πίνακα ελέγχου δεν την αποκρύπτει· προτιμήστε το `--devtools-secret-env`. Δείτε [Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (επαναλαμβανόμενο) | `devtools_secret_envs` (ονόματα μεταβλητών, ένα ανά γραμμή) | Απόκρυψη της τιμής αυτής της μεταβλητής περιβάλλοντος, που διαβάζεται κατά την εκκίνηση· μια επανεκτέλεση την κληρονομεί. Το `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` κάνει το ίδιο. |

Υπερισχύει το υψηλότερο: CLI, μετά ini, μετά το περιβάλλον παρακάτω. Το `pytest -o devtools=false` απενεργοποιεί μια προεπιλογή του project για μία εκτέλεση, και το `pytest -o devtools_trace_policy=on` κάνει το ίδιο για οποιαδήποτε από τις άλλες.

| Μεταβλητή | Αποτέλεσμα |
|---|---|
| `DEVTOOLS_ENABLE=1` | Ενεργοποίηση της καταγραφής, όταν δεν το έχει κάνει ήδη κάποιο flag ή επιλογή ini. |
| `DEVTOOLS_PORT=<n>` | Σύνδεση σε έναν πίνακα ελέγχου που ήδη ακούει σε αυτή τη θύρα· επίσης ενεργοποιεί την καταγραφή. |
| `DEVTOOLS_HOST=<host>` | Host στον οποίο προσεγγίζεται ο πίνακας ελέγχου (προεπιλογή `localhost`). |
| `DEVTOOLS_TRACE=1` | Εγγραφή αρχείου trace αντί για άνοιγμα πίνακα ελέγχου. Επιλέγει τη λειτουργία για απλό script· με pytest δεν ενεργοποιεί από μόνο του την εκτέλεση. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Λειτουργία trace: ένα αρχείο για όλη την εκτέλεση ή ένα ανά τεστ. Είναι περιβαλλοντική, οπότε δεν επιλέγει ποτέ από μόνη της τη λειτουργία trace - συνδυάστε την με `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Λειτουργία trace: να μην αποθηκεύονται stylesheets ή γραμματοσειρές στο αρχείο. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Λειτουργία trace: ποια αρχεία αξίζει να διατηρηθούν. Είναι περιβαλλοντική, οπότε δεν επιλέγει ποτέ από μόνη της τη λειτουργία trace - συνδυάστε την με `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Λειτουργία trace: παράλειψη του πυκνού filmstrip από το αρχείο. |
| `DEVTOOLS_A11Y=0` | Λειτουργία trace: παράλειψη του δέντρου A11y ανά ενέργεια και των rects στοιχείων. |
| `DEVTOOLS_MASK_INPUTS=0` | Καταγραφή των πεδίων κωδικού όπως πληκτρολογήθηκαν στην αναπαραγόμενη σελίδα, και διακοπή απόκρυψης πληκτρολογημένων κωδικών και headers διαπιστευτηρίων από ό,τι στέλνει ο adapter. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Απόκρυψη των τιμών αυτών των μεταβλητών περιβάλλοντος, που διαβάζονται κατά την εκκίνηση, από ό,τι στέλνει ο adapter. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | CSS selectors χωρισμένοι με κόμμα, τα στοιχεία των οποίων αποκρύπτονται επίσης στην αναπαραγόμενη σελίδα. |
| `DEVTOOLS_OPEN=0` | Να μην ανοίγει το παράθυρο του πίνακα ελέγχου (CI). |
| `DEVTOOLS_BIDI=0` | Απενεργοποίηση του BiDi, και μαζί του της καταγραφής κονσόλας και δικτύου. |
| `DEVTOOLS_RUN_ID=<id>` | Ένωση πολλών διεργασιών σε μία εκτέλεση. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Εκκίνηση του backend με ρητή εντολή αντί της επιλυμένης. |

Ορίζονται για εσάς και όχι από εσάς (αναφέρονται ώστε μια απροσδόκητη τιμή να είναι αναγνωρίσιμη): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` και `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Το backend είναι εφαρμογή Node, οπότε **το Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ πρέπει να είναι διαθέσιμο σε κάθε λειτουργία** (οι πρώτες εκδόσεις με τη διόρθωση του CA store για την παραβίαση του ενδιάμεσου CA της eMudhra, και στην 26 η πρώτη με τη διόρθωση του `JSON.parse` για το CVE-2026-143945· οι μονές σειρές 23 και 25 απορρίπτονται) - ακόμη και σε λειτουργία trace, όπου δεν ανοίγει ποτέ παράθυρο πίνακα ελέγχου. Δεν είναι μόνο το UI: ο συλλέκτης σελίδας εξυπηρετείται από το backend, ολόκληρη η ροή γεγονότων περνά από το WebSocket του, και σε λειτουργία trace είναι επίσης αυτό που κατασκευάζει το αρχείο. Το `enable()` ελέγχει για Node εξαρχής και ονομάζει τι λείπει, αντί να αποτύχει αργότερα ως timeout εκκίνησης. Ο adapter βρίσκει ή εκκινεί το backend για εσάς, με αυτή τη σειρά: ένα backend που ξεκίνησε αυτή την εκτέλεση ως επανεκτέλεση, μετά `DEVTOOLS_PORT` (σύνδεση), μετά `DEVTOOLS_BACKEND_CMD`, μετά το backend που εγκαταστάθηκε με `selenium-devtools install-backend`, μετά `npx @wdio/devtools-backend@<pinned version>`. Η καρφωμένη έκδοση είναι σταθερή ανά έκδοση του adapter, ώστε το backend να μιλά πάντα το wire contract του adapter. Το backend εξυπηρετεί επίσης τα scripts σελίδας που εκτελεί ο adapter μετά από κάθε εντολή (τον έλεγχο ετοιμότητας του συλλέκτη, την εισαγωγή και εκκένωσή του, και την ανάγνωση των χρονισμών πλοήγησης), οπότε τα scripts είναι τα ίδια με αυτά που εκτελούν οι JavaScript adapters. Ένα backend που ξεκινάτε μόνοι σας ή στο οποίο συνδέεστε με `DEVTOOLS_PORT` ή `DEVTOOLS_BACKEND_CMD` πρέπει να είναι τουλάχιστον τόσο νέο όσο η καρφωμένη έκδοση του adapter: με παλαιότερο, η εκτέλεση καταγράφει προειδοποίηση και συνεχίζει με απενεργοποιημένα το DOM replay και τους χρονισμούς πλοήγησης. Δείτε [εκτέλεση του backend ανεξάρτητα](/docs/devtools/dashboard#running-the-backend-on-its-own) αν προτιμάτε να το διαχειρίζεστε μόνοι σας, ή κατευθύνετε το `DEVTOOLS_PORT` σε ένα που ήδη εκτελείτε, οπότε δεν χρειάζεται τοπικό Node.

### Assertions {#assertions-1}

Τα επιτυχή και αποτυχημένα statements `assert` εμφανίζονται ως γραμμές που φέρουν **expected** και **actual**, και οι αποτυχίες φτάνουν στην καρτέλα Errors. Το `assert` της Python είναι statement και όχι κλήση, οπότε σε αντίθεση με την τροποποίηση του `node:assert` στον Node adapter δεν υπάρχει τίποτα να τυλιχτεί - το αποτέλεσμα προέρχεται από τον runner.

Μια γραμμή assertion ονομάζει επίσης το στοιχείο από το οποίο διαβάστηκε η τιμή της, οπότε η επιλογή της γραμμής πλαισιώνει αυτό το στοιχείο: το `assert heading.text == "Secure Area"` φέρει τον locator με τον οποίο βρέθηκε το `heading`, όπως και μια τιμή από `get_attribute`, `is_displayed` ή οποιαδήποτε άλλη ανάγνωση στοιχείου. Μετρά μόνο μια ανάγνωση που έγινε νωρίτερα στο ίδιο τεστ. Μια τιμή που διαβάστηκε από την ίδια τη σελίδα, όπως `driver.title` ή `driver.current_url`, δεν ονομάζει κανένα στοιχείο, ακόμη κι όταν το κείμενο κάποιου στοιχείου είναι το ίδιο.

**Με pytest**, οι τιμές προέρχονται από τον assertion rewriter, οπότε κάθε γραμμή φέρει πραγματικούς τελεστέους. Η καταγραφή *επιτυχών* assertions χρειάζεται το `enable_assertion_pass_hook` του pytest, το οποίο το plugin ενεργοποιεί μόνο του. Μια επιφύλαξη: το pytest αποφασίζει ανά module, *κατά την επανεγγραφή του*, αν θα εκπέμψει αυτό το hook, οπότε ένα module του οποίου το επανεγγραμμένο bytecode αποθηκεύτηκε στην cache πριν εγκατασταθεί το plugin συνεχίζει να αναφέρει μόνο αποτυχίες. Ο adapter το αναφέρει μία φορά κατά τη συλλογή και ονομάζει την cache που πρέπει να διαγραφεί - η οποία **δεν** είναι πάντα το `__pycache__` δίπλα στα τεστ σας, αφού το `sys.pycache_prefix` (ορισμένο από προεπιλογή στην Python συστήματος του macOS) στέλνει κάθε επανεγγραμμένο module σε ένα κεντρικό δέντρο.

**Σε απλό script** δεν υπάρχει rewriter, οπότε τα αποτελέσματα προέρχονται από τα line events του interpreter και οι τιμές διαβάζονται από το frame που πρόκειται να εκτελέσει το assert. Επιλύονται μόνο αναγνώσεις που δεν μπορούν να εκτελέσουν τον κώδικά σας: ένα literal ή μια τοπική μεταβλητή επιλύεται, ένα attribute ή μια κλήση όχι, επειδή η αποτίμηση του `driver.current_url` δεύτερη φορά θα εξέδιδε άλλη εντολή WebDriver. Ένα assertion του οποίου η παρατηρούμενη τιμή δεν μπόρεσε να διαβαστεί με αυτόν τον τρόπο δεν ονομάζει κανένα στοιχείο, αφού μια εικασία μόνο από την αναμενόμενη τιμή θα μπορούσε να πλαισιώσει ένα στοιχείο που κάποτε είχε το ίδιο κείμενο.

</TabItem>
</Tabs>

## Λειτουργία trace {#trace-mode}

Διαδρομή καταγραφής χωρίς UI, και στις **δύο γλώσσες** - δεν ανοίγει παράθυρο UI του DevTools, και η εκτέλεση γράφει ένα φορητό αρχείο trace σε έναν φάκελο `test-results/`, με την ίδια μορφή με το αρχείο trace του WebdriverIO. Οι δύο διαφέρουν μόνο στο πόσο από το αρχείο μπορείτε να ρυθμίσετε και στο ποιος το κατασκευάζει.

Το `DEVTOOLS_CAPTURE_TIMING=1` σε μια εκτέλεση λειτουργίας trace, σε οποιαδήποτε γλώσσα, χρονομετρά κάθε καταγραφή ανά ενέργεια. Όταν γράφεται το trace, η εκτέλεση εκτυπώνει έναν πίνακα ανά probe στο stderr και προσαρτά τις ακατέργαστες εγγραφές στο `capture-timing-<pid>.ndjson` δίπλα στο trace. Μόνο μετρά· δείτε [Μέτρηση κόστους καταγραφής](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Στο τέλος της συνεδρίας ο adapter γράφει μόνος του το `trace-<sessionId>.zip` (ή έναν κατάλογο), στο `test-results/` δίπλα στον επιλυμένο κατάλογο τεστ / ρυθμίσεων.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // προαιρετικό· προεπιλογή 'zip'
})
```

Η δέσμευση θύρας του backend, το παράθυρο UI και η επιλογή `screencast` παραλείπονται όλα σε λειτουργία trace. Για την πλήρη αναφορά λειτουργιών (περιεχόμενα αρχείου, viewer, τεστ σε κινητά, πότε να επιλέξετε `zip` έναντι `ndjson-directory`), δείτε τη [σελίδα Λειτουργίας Trace](/docs/devtools/wdio/trace-mode).

### Αρχεία ανά τεστ και διατήρηση {#per-test-artifacts-and-retention}

Με `traceGranularity: 'test'` κάθε τεστ αποκτά τον δικό του φάκελο αρχείων, και το `tracePolicy` αποφασίζει ποια διατηρούνται (π.χ. `retain-on-failure`). Σε αυτή τη λειτουργία μπορείτε επίσης να καταγράψετε `screenshot` (PNG) και `video` (`.webm`) ανά τεστ, και να ενεργοποιήσετε ένα πυκνό `filmstrip` εγγεγραμμένο στο trace για μετακίνηση καρέ-καρέ. Όταν είναι ενεργός ένας runner adapter `allure-js-commons`, τα traces / στιγμιότυπα οθόνης / βίντεο ανά τεστ επισυνάπτονται ενσωματωμένα στην αναφορά Allure (και το `emitArtifactsManifest` ενεργοποιείται αυτόματα)· διαφορετικά γράφονται στο `test-results/` και καταγράφονται στο manifest.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Δεν υπάρχει αντικείμενο επιλογών να ορίσετε - ένα flag με pytest, ένα keyword argument σε script:

```bash
pytest --devtools-trace tests/        # συνεπάγεται --devtools
DEVTOOLS_TRACE=1 python3 login.py     # απλό script· ίδιο με devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # εγγραφή trace.zip αντί για άνοιγμα πίνακα ελέγχου
```

Το αρχείο καταλήγει στο `test-results/` δίπλα στο αρχείο τεστ από το οποίο προήλθε η πρώτη καταγεγραμμένη εντολή - τον ίδιο κατάλογο όπου ήδη γράφονται τα βίντεο screencast - με όνομα `trace-<sessionId>.zip`, ή με το όνομα κάθε τεστ όταν ζητάτε [ένα αρχείο ανά τεστ](#how-many-archives-and-which-ones-to-keep). Όταν καμία εντολή δεν έφερε δική σας θέση πηγαίου κώδικα, καταφεύγει στο `test-results/` κάτω από τον τρέχοντα κατάλογο.

**Δεν ανοίγει παράθυρο πίνακα ελέγχου.** Το αρχείο είναι η έξοδος, και μια ζωντανή εκτέλεση μπλοκάρει στο παράθυρο μέχρι να το κλείσετε - ένα παράθυρο θα μετέτρεπε την εγγραφή ενός αρχείου σε διαδραστική συνεδρία. Το backend εξακολουθεί να ξεκινά, επειδή είναι αυτό που *κατασκευάζει* το αρχείο: οι μετασχηματισμοί του trace είναι σε TypeScript, οπότε μια εκτέλεση Python τους ζητά από το backend αντί να διαθέτει δεύτερο αντίγραφό τους. Αυτός είναι ο μόνος τρόπος με τον οποίο διαφέρει από τη λειτουργία trace χωρίς backend του JavaScript adapter, και ο λόγος που [το Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ απαιτείται σε κάθε λειτουργία](#configuration-options).

Η λειτουργία trace καταγράφει τη σελίδα (ένα στιγμιότυπο οθόνης, συν το δέντρο A11y σε σελίδα) μόνο μετά από μια εντολή που μπορεί να την αλλάξει, όπως κάνει ο JavaScript adapter. Μια ανάγνωση, αναμονή ή αναζήτηση (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) δεν λαμβάνει στιγμιότυπο οθόνης, και η γραμμή της δείχνει την καταγραφή της τελευταίας εντολής που έλαβε. Μια εντολή που ο adapter δεν γνωρίζει ότι είναι ανάγνωση καταγράφεται, οπότε ένα script ή μια αλυσίδα `actions` που μετακινεί τη σελίδα καταγράφεται. Η πρώτη εντολή κάθε τεστ με γραμμή στο trace καταγράφεται ακόμη κι όταν είναι ανάγνωση, ώστε ένα τεστ που ξεκινά με αναγνώσεις να έχει καρέ, και όταν αναγνώσεις ακολουθούν την τελευταία καταγραφή ενός τεστ, το τέλος του τεστ λαμβάνει μία ακόμη, με χρονοσήμανση σε εκείνη την καταγραφή και αντικαθιστώντας την. Σε native εφαρμογή η καταγραφή είναι το στιγμιότυπο οθόνης και ο πηγαίος κώδικας της σελίδας.

Χωρίς προωθούμενο screencast (native εφαρμογή, Safari, Firefox) το filmstrip κατασκευάζεται από αυτά τα στιγμιότυπα οθόνης, οπότε μια εντολή που δεν λαμβάνει καταγραφή μπορεί και πάλι να λάβει μία μόνο για το filmstrip, χωρίς στιγμιότυπο γραμμής και χωρίς δέντρο A11y: κάθε εντολή που εκδίδει ένα `WebDriverWait` και επιστρέφει (ένα poll που προκαλεί εξαίρεση, όπως `NoSuchElementException`, δεν λαμβάνει), και κάθε άλλη ανάγνωση μόλις περάσουν 200 ms (το διάστημα polling του JavaScript adapter) από το τελευταίο καρέ. Η καταγραφή στο τέλος του τεστ είναι επίσης καρέ, οπότε το filmstrip τελειώνει εκεί που τελείωσε το τεστ.

Πέρα από τις γραμμές εντολών, τα στιγμιότυπα οθόνης και τους selectors, την κονσόλα και το δίκτυο που περιγράφονται παραπάνω, το αρχείο περιέχει:

| Στο αρχείο | Προεπιλογή | Απενεργοποίηση |
|---|---|---|
| DOM time-travel - η ροή μεταλλάξεων που αναπαράγει ο player βήμα-βήμα | ενεργό | - |
| Πυκνό filmstrip - τα καρέ του screencast, που μεταφέρονται στο trace αντί για `.webm` | ενεργό | `DEVTOOLS_FILMSTRIP=0` |
| Δέντρο A11y και επικάλυψη στοιχείων - διαβάζονται δίπλα σε κάθε καταγεγραμμένη εντολή, με δύο επιπλέον round trips η καθεμία | ενεργό | `DEVTOOLS_A11Y=0` |

Η λειτουργία trace δεν κωδικοποιεί `.webm`, οπότε δεν χρειάζεται `ffmpeg` - τα καρέ *είναι* το filmstrip.

**Η εξαγωγή ζητείται όταν τελειώνει η εκτέλεση, όχι όταν τερματίζει η διεργασία** - το pytest τη ζητά στο `sessionfinish` και το `disable()` ενός script εξάγει πριν κλείσει τη μεταφορά, οπότε το CI παίρνει το αρχείο είτε εμπλέχθηκε ποτέ παράθυρο είτε όχι.

### Πόσα αρχεία και ποια να διατηρηθούν {#how-many-archives-and-which-ones-to-keep}

Δύο ρυθμίσεις το αποφασίζουν, και καμία δεν σημαίνει τίποτα εκτός λειτουργίας trace.

**Granularity** - πόσα αρχεία γράφει η εκτέλεση:

| `--devtools-trace-granularity` | Αποτέλεσμα |
|---|---|
| `session` (προεπιλογή) | Ένα αρχείο για όλη την εκτέλεση. |
| `test` | Ένα αρχείο ανά τεστ, το καθένα με μόνο τις δικές του εντολές, κονσόλα, δίκτυο, μεταλλάξεις DOM, δέντρα a11y και καρέ screencast. |

Σκόπιμα δεν υπάρχει τιμή `spec` εδώ. Το spec αυτού του adapter *είναι* το αρχείο τεστ του, οπότε ένα τρίτο όνομα θα μπορούσε απλώς να σημαίνει σιωπηρά ένα από τα δύο παραπάνω.

**Policy** - ποια από αυτά τα αρχεία διατηρούνται:

| `--devtools-trace-policy` | Αποτέλεσμα |
|---|---|
| `on` (προεπιλογή) | Διατήρηση όλων. |
| `retain-on-failure` | Διατήρηση μόνο όσων απέτυχαν. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Γίνονται δεκτές, αλλά σήμερα συμπεριφέρονται **ακριβώς όπως το `retain-on-failure`**. |

Αυτές οι τελευταίες τέσσερις δεν λαμβάνουν ακόμη υπόψη τις επαναλήψεις, και αξίζει να ειπωθεί ξεκάθαρα αντί να το ανακαλύψετε από ένα αρχείο που περιμένατε: τίποτα από ό,τι στέλνει αυτός ο adapter δεν φέρει αριθμό προσπάθειας, οπότε ένα τεστ που επαναλαμβάνεται αντικαθιστά το δικό του προηγούμενο αποτέλεσμα και το ερώτημα που αφορά τις επαναλήψεις δεν μπορεί καν να τεθεί. Το backend καταγράφει την υποβάθμιση αντί να προσποιείται το αντίθετο. Επιλέξτε μία μόνο αν θέλετε το `retain-on-failure` με ένα όνομα που θα σημαίνει περισσότερα αργότερα.

Οι δύο συνδυάζονται:

| Granularity | Policy | Τι παίρνετε |
|---|---|---|
| `test` | `retain-on-failure` | Μόνο τα τεστ που απέτυχαν. |
| `session` | `retain-on-failure` | Το αρχείο ολόκληρης της εκτέλεσης, αν απέτυχε οτιδήποτε σε αυτό. |
| οποιοδήποτε | `on` | Τα πάντα. |

Κάθε αρχείο που διατηρείται με granularity `test` ονομάζεται από το τεστ του (`trace-<test>-<hash>.zip`, με το hash να προέρχεται από το nodeid του τεστ, ώστε δύο παραμετροποιημένες περιπτώσεις με τον ίδιο τίτλο να μην αντικαθιστούν η μία την άλλη). Μια εκτέλεση που δεν διατηρεί τίποτα δεν γράφει τίποτα απολύτως, και αυτός είναι ο σκοπός - τα αρχεία που σας μένουν είναι αυτά που αξίζει να ανοίξετε, και μια εξαγωγή που απορρίφθηκε είναι η πολιτική σε λειτουργία και όχι αποτυχία.

Ορίστε τα για μία εκτέλεση:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Ή κάντε τα commit, ώστε ένας συνεισφέρων που κλωνοποιεί το project να καταγράφει με τον ίδιο τρόπο χωρίς να του το πει κανείς:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

Το `[tool.pytest.ini_options]` στο `pyproject.toml` δέχεται τα ίδια κλειδιά, και το `pytest -o devtools_trace_policy=on tests/` παρακάμπτει ένα από αυτά για μία εκτέλεση χωρίς επεξεργασία του αρχείου. Μια πλήρως σχολιασμένη έκδοση - κάθε ρύθμιση και κάθε μεταβλητή περιβάλλοντος, με το τι κάνει η καθεμία - βρίσκεται στο repo στο [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Ένα απλό script περνά τα ίδια δύο ως keyword arguments:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Η ρητή αναφορά οποιουδήποτε από τα δύο επιλέγει τη λειτουργία trace.** Το flag CLI, η επιλογή ini και το όρισμα του `enable()` τη συνεπάγονται όλα, αφού μια πολιτική ή granularity δεν σημαίνει τίποτα σε ζωντανή λειτουργία και η τήρησή της χωρίς τη λειτουργία θα απέρριπτε σιωπηρά ό,τι ζητήσατε. Τα `DEVTOOLS_TRACE_POLICY` και `DEVTOOLS_TRACE_GRANULARITY` σκόπιμα **δεν** το κάνουν: μια εξαγόμενη μεταβλητή είναι περιβαλλοντική και μπορεί να έχει οριστεί για διαφορετικό script στο ίδιο shell, οπότε η μετατροπή μιας ζωντανής εκτέλεσης σε λειτουργία trace με αυτή τη βάση θα αφαιρούσε τον πίνακα ελέγχου που κανείς δεν ζήτησε να χάσει - συνδυάστε τα με `DEVTOOLS_TRACE=1`. Μια εκτέλεση που καταλήγει να αγνοεί μια εξαγόμενη ρύθμιση trace καταγράφει προειδοποίηση, αντί να σας αφήσει να παρατηρήσετε ένα αρχείο που δεν εμφανίστηκε ποτέ.

Με pytest, μια ρητή τιμή `devtools_trace` υπερισχύει αυτής της συνεπαγωγής στο δικό της επίπεδο και κάτω, οπότε το `pytest -o devtools_trace=false` δίνει ζωντανή εκτέλεση σε ένα project του οποίου το αρχείο ini δεσμεύει μια πολιτική ή granularity. Η γραμμή εντολών (τα flags `--devtools-trace*` και το `-o`) είναι ένα επίπεδο, το αρχείο ini το επόμενο, και αποφασίζει η πρώτη γραμμή παρακάτω που ισχύει:

| Η λειτουργία trace αποφασίζεται από | Αποτέλεσμα |
|---|---|
| `--devtools-trace` | ενεργή |
| `-o devtools_trace=<bool>` | αυτή η τιμή |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, ή `-o` για οποιοδήποτε | ενεργή |
| `devtools_trace` στο αρχείο ini | αυτή η τιμή |
| μια πολιτική ή granularity στο αρχείο ini | ενεργή |
| `DEVTOOLS_TRACE` | διαβάζεται από το `enable()` όταν δεν αποφάσισε κανένα από τα παραπάνω |

Δεν υπάρχει flag για "trace off", οπότε το `-o devtools_trace=false` είναι ο τρόπος που το λέει η γραμμή εντολών. Μια πολιτική ή granularity χωρίς λειτουργία trace δεν έχει κανένα αποτέλεσμα, δεν ενεργοποιεί από μόνη της την καταγραφή, και η εκτέλεση καταγράφει μία προειδοποίηση που την ονομάζει.

</TabItem>
</Tabs>

### Προβολή του trace {#viewing-the-trace}

Ανοίξτε οποιοδήποτε trace `.zip` στον επίσημο player — το ίδιο UI του DevTools σε ειδική λειτουργία **player**:

```bash
npx show-trace path/to/trace.zip      # σε project που εγκαθιστά τον adapter
npx show-trace test-results/          # φάκελος με zips ανά τεστ, ταξινομημένα ανά τεστ
pnpm show-trace path/to/trace.zip     # από το monorepo του devtools
```

Το bin `show-trace` διατίθεται με το `@wdio/selenium-devtools`, οπότε είναι διαθέσιμο σε κάθε project που το εγκαθιστά — χωρίς επιπλέον εξάρτηση. Ένα project Python δεν εγκαθιστά JavaScript adapter, αλλά ο ίδιος player διατίθεται με το backend που ο adapter ήδη κατεβάζει για εσάς: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Επειδή ο Selenium adapter καταγράφει τη **ροή μεταλλάξεων DOM** της σελίδας και ένα στιγμιότυπο στοιχείων / προσβασιμότητας ανά εντολή μαζί με κάθε στιγμιότυπο οθόνης, ένα trace Selenium αξιοποιεί το πλήρες σύνολο λειτουργιών του player — DOM time-travel, την καρτέλα A11y και την επικάλυψη pick-locator, την καρτέλα Transcript με Copy-for-LLM, την ένθεση Cucumber Feature → Scenario → Step και τη χρονογραμμή με δυνατότητα μετακίνησης. Ένα trace Python φέρει την ίδια ροή μεταλλάξεων και στιγμιότυπο ανά ενέργεια (η ανάγνωση στοιχείων / a11y γίνεται εκεί μόνο σε λειτουργία trace, και είναι ενεργή από προεπιλογή)· η ένθεση Gherkin είναι το μόνο στοιχείο που δεν έχει αντίστοιχο στο pytest.

Το trace χρησιμοποιεί ένα φορητό σχήμα NDJSON, οπότε το ίδιο `.zip` (ή κατάλογος) ανοίγει και σε άλλους συμβατούς trace viewers. Δείτε τη σελίδα **[Trace Player](/docs/devtools/trace-player)** για τον πλήρη οδηγό.

Για να ανοίξετε ένα trace χωρίς να εγκαταστήσετε τίποτα, ή για να μοιραστείτε σύνδεσμο προς ένα, χρησιμοποιήστε τον [φιλοξενούμενο player](/docs/devtools/trace-player#hosted-player) στο [trace.webdriver.io](https://trace.webdriver.io): αναλύει το zip στην καρτέλα του προγράμματος περιήγησής σας και δεν ανεβάζει τίποτα, ανοίγει ένα zip από URL με `?trace=<url>`, και ένας [σύνδεσμος](/docs/devtools/trace-player#links) μπορεί να ορίσει την ενέργεια και την καρτέλα στην οποία θα ανοίξει.

## Δημόσιο API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // ορισμός επιλογών runtime (δείτε παραπάνω)
DevTools.startTest(name, meta?)      // σήμανση ονομασμένου ορίου τεστ (μόνο απλά scripts Node)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Με Mocha / Jest / Cucumber το plugin συνδέεται αυτόματα στον κύκλο ζωής του runner, οπότε δεν χρειάζεστε χειροκίνητα `startTest` / `endTest` - η κλήση τους θα δημιουργούσε διπλές γραμμές.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # σύνδεση και instrumentation· idempotent
devtools.disable()                    # τερματισμός· ασφαλές να κληθεί δύο φορές
devtools.wait_for_dashboard_close()   # μπλοκάρισμα μέχρι να κλείσει το παράθυρο
devtools.get_capturer()               # ο ζωντανός SessionCapturer, ή None
devtools.dashboard_url()              # το URL στο οποίο εξυπηρετείται ο πίνακας ελέγχου
devtools.export_trace()               # εγγραφή του αρχείου trace τώρα (μόνο σε λειτουργία trace)
```

Το `enable()` δέχεται προαιρετικά `host` και `port`, καθώς και keyword arguments:

```python
devtools.enable(trace=True)                            # εγγραφή trace.zip· χωρίς άνοιγμα παραθύρου
devtools.enable(trace=True, filmstrip=False)           # ... χωρίς το πυκνό filmstrip
devtools.enable(trace=True, a11y=False)                # ... χωρίς την ανάγνωση στοιχείων / a11y ανά ενέργεια
devtools.enable(trace_granularity='test')              # ... ένα αρχείο ανά τεστ (συνεπάγεται trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... διατήρηση μόνο όσων απέτυχαν (συνεπάγεται trace=True)
```

Τα `filmstrip` και `a11y` ισχύουν μόνο σε λειτουργία trace, και το καθένα είναι ενεργό από προεπιλογή (τα `DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` ορίζουν το ίδιο από το περιβάλλον). Το `trace` καταφεύγει στο `DEVTOOLS_TRACE`. Τα `trace_granularity` και `trace_policy` καταφεύγουν στα `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`, και το πέρασμα οποιουδήποτε από τα δύο ενεργοποιεί από μόνο του τη λειτουργία trace - δείτε [Πόσα αρχεία και ποια να διατηρηθούν](#how-many-archives-and-which-ones-to-keep). Μια τιμή εκτός του αποδεκτού συνόλου προκαλεί προειδοποίηση και επιστρέφει στην προεπιλογή, αντί να ανακαλυφθεί αργότερα ως αρχείο που λείπει.

Με pytest το plugin τα οδηγεί όλα αυτά από το `--devtools` / `--devtools-trace` (ή την αντίστοιχη επιλογή ini, ή το `DEVTOOLS_ENABLE=1`), και τα όρια των τεστ προέρχονται από τα δικά του hooks του pytest - δεν υπάρχει αντίστοιχο `startTest` / `endTest` προς κλήση.

</TabItem>
</Tabs>

## Παραδείγματα {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Λειτουργικά παραδείγματα βρίσκονται στον κατάλογο `examples/` στο ανώτατο επίπεδο του repo. Κάντε build το workspace μία φορά (`pnpm install && pnpm build`) και μετά εκτελέστε από τη ρίζα του repo. Το `pnpm demo:selenium` εκτελεί το προεπιλεγμένο παράδειγμα (Cucumber)· οι παραλλαγές ανά runner είναι:

| Κατάλογος | Runner | Εντολή |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha σε Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Τα παραδείγματα Python βρίσκονται στο [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Εγκαταστήστε τον adapter και κάντε build το workspace μία φορά (`pnpm install && pnpm build`, ώστε να υπάρχει το backend), και μετά εκτελέστε από τη ρίζα του repo. Τα demos εκτελούν σκέτο `python3`, οπότε ο adapter πρέπει να είναι εγκατεστημένος σε αυτόν τον interpreter: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Παράδειγμα | Τι δείχνει | Εντολή |
|---|---|---|
| `scripts/web_form.py` | Η ρύθμιση απλού script τριών γραμμών | `pnpm demo:python` |
| `scripts/login.py` | Ένα μεγαλύτερο script: πλοήγηση, συμπλήρωση φόρμας, assertions | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: η εφαρμογή Clock του Android, ή οι Ρυθμίσεις του iOS με `DEVTOOLS_MOBILE_PLATFORM=ios` (πρώτα `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | pytest με μια κλάση και ένα τεστ σε επίπεδο module, καθώς και ένα `pytest.ini` που δεσμεύει `devtools = true` και σχολιάζει κάθε άλλη ρύθμιση με το τι κάνει. Εκτελείται ζωντανά· το `DEVTOOLS_MODE=trace` το αλλάζει σε ένα αρχείο ανά αποτυχημένο τεστ μέσω του δικού του `conftest.py` του παραδείγματος (ο ίδιος ο adapter δεν διαβάζει το `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Δυνατότητες {#features}

Ο Selenium adapter παρέχει την ίδια εμπειρία UI του DevTools με το WebdriverIO, και στις δύο γλώσσες. Κάθε δυνατότητα παρακάτω καταγράφεται αυτόματα χωρίς ρύθμιση ανά δυνατότητα — το βασικό `DevTools.configure({})` σε JavaScript, ή `pytest --devtools` σε Python. Η κονσόλα και το δίκτυο μεταδίδονται μέσω των BiDi handlers του Selenium, με εναλλακτικό injected collector σε JavaScript. Οι σύνδεσμοι οδηγούν στην πλήρη αναφορά κάθε δυνατότητας.

- **[Διαδραστική επανεκτέλεση & οπτικοποίηση τεστ](/docs/devtools/wdio/interactive-test-rerunning)** - Ζωντανές προεπισκοπήσεις του προγράμματος περιήγησης, στιγμιότυπα οθόνης ανά εντολή και επανεκτέλεση τεστ/suite με ένα κλικ
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Στιγμιότυπο ενός αποτυχημένου τεστ, επανεκτέλεσή του και σύγκριση των δύο εκτελέσεων δίπλα-δίπλα
- **[Υποστήριξη πολλαπλών frameworks](/docs/devtools/wdio/multi-framework-support)** - Αυτόματος εντοπισμός Mocha, Jest, Cucumber ή απλού script σε JavaScript· pytest ή απλού script σε Python
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Καταγραφή και επιθεώρηση της εξόδου της κονσόλας του προγράμματος περιήγησης
- **[Network Logs](/docs/devtools/wdio/network-logs)** - Παρακολούθηση κλήσεων API και δραστηριότητας δικτύου
- **[Metadata](/docs/devtools/wdio/metadata)** - Capabilities συνεδρίας, περιβάλλον και χρονισμοί ανά συνεδρία προγράμματος περιήγησης
- **[TestLens](/docs/devtools/wdio/testlens)** - Μετάβαση από οποιαδήποτε εντολή στη γραμμή πηγαίου κώδικα που την προκάλεσε
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Αυτόματη εγγραφή βίντεο των συνεδριών του προγράμματος περιήγησης
- **Χρονισμοί πλοήγησης** - Μετά από κάθε εντολή πλοήγησης, οι χρονισμοί load / DOM-ready / response, οι μετρήσεις πόρων, τα cookies και οι πληροφορίες εγγράφου επισυνάπτονται στη γραμμή αυτής της εντολής. Η σύνοψη της γραμμής δείχνει τον χρόνο φόρτωσης σε χιλιοστά του δευτερολέπτου με δύο δεκαδικά, όπως `246.40 ms`· οι χρονισμοί πλήρους ακρίβειας παραμένουν στα δεδομένα απόδοσης της γραμμής
- **[Λειτουργία Trace](/docs/devtools/wdio/trace-mode)** - Καταγραφή χωρίς UI που παράγει ένα φορητό `trace.zip` (χωρίς παράθυρο UI), και στις δύο γλώσσες, με διαχωρισμό και διατήρηση ανά τεστ και στις δύο (`traceGranularity` / `tracePolicy` σε JavaScript· `--devtools-trace-granularity` / `--devtools-trace-policy` σε Python). Τα `screenshot` / `video` ανά τεστ και η ενσωματωμένη επισύναψη στο Allure παραμένουν μόνο για JavaScript· δείτε [Λειτουργία trace](#trace-mode)

Σε JavaScript, το screencast είναι η μόνη δυνατότητα με δικές της επιλογές (δείτε [Επιλογές ρύθμισης](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

Σε Python η ίδια η έξοδος της εκτέλεσης φτάνει επίσης στην καρτέλα Console: οι εγγραφές `logging` της Python (του selenium και του adapter) και η έξοδος `print()` του τεστ, η οποία διακλαδίζεται (tee) ώστε το τερματικό σας να την εμφανίζει κανονικά.

Σε Python το screencast δεν χρειάζεται ρύθμιση: το Chrome μεταδίδει καρέ μέσω CDP, τα άλλα προγράμματα περιήγησης καταφεύγουν στο στιγμιότυπο οθόνης κάθε εντολής, και η κωδικοποίηση του `.webm` χρειάζεται το `ffmpeg` στο `PATH`. Σε λειτουργία trace τα ίδια καρέ γίνονται το πυκνό filmstrip του αρχείου αντί για `.webm`, οπότε δεν κωδικοποιείται τίποτα και δεν χρειάζεται `ffmpeg`· χωρίς προωθούμενη ροή, το filmstrip κατασκευάζεται από τα στιγμιότυπα οθόνης των καταγεγραμμένων εντολών συν τα polls αναμονής και τις αναγνώσεις το πολύ κάθε 200 ms (δείτε [Λειτουργία trace](#trace-mode)).

## Πώς λειτουργεί {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Το plugin τροποποιεί τα prototypes `Builder`, `WebDriver` και `WebElement` του `selenium-webdriver` κατά το import:

- **`Builder.build()`** - μετά την κατασκευή, ο driver καταχωρείται στον session capturer και το backend του DevTools ξεκινά σε μια αποσπασμένη θυγατρική διεργασία.
- **Κάθε δημόσια μέθοδος `WebDriver` / `WebElement`** - τυλίγεται με καταγραφή εντολής (ορίσματα + αποτέλεσμα + στιγμιότυπο οθόνης + πηγή κλήσης).
- **`WebDriver.quit()`** - ένα awaited hook καθαρισμού ολοκληρώνει την κωδικοποίηση του screencast, τον buffer του WebSocket και τα τελικά μεταδεδομένα πριν εκτελεστεί το αρχικό quit.

Όταν είναι διαθέσιμο το BiDi (Chrome ≥114), τα logs κονσόλας, οι εξαιρέσεις JavaScript και τα γεγονότα δικτύου μεταδίδονται απευθείας μέσω των BiDi handlers του Selenium. Διαφορετικά το plugin καταφεύγει σε ένα injected script συλλέκτη στην πλευρά του προγράμματος περιήγησης, ώστε μια συνεδρία Safari ή Appium να εξακολουθεί να εμφανίζει κάθε αίτημα, από δύο πηγές της ίδιας της σελίδας. Μια κλήση `fetch` / `XMLHttpRequest` περνά από την τροποποίηση του συλλέκτη και φέρει τη μέθοδο, τα headers, την κατάσταση και το σώμα της. Κάθε άλλη φόρτωση (το έγγραφο, scripts, styles, εικόνες, γραμματοσειρές) προέρχεται από τον buffer Resource Timing της σελίδας με τον χρονισμό και το μέγεθός της, αλλά χωρίς headers ή σώμα, και στο Safari χωρίς κατάσταση· η καρτέλα Network το αναφέρει σε κάθε τέτοια γραμμή.

Ένα `driver.wait()` είναι μία γραμμή με όνομα από αυτό που περίμενε, με τις εντολές που εξέδωσε η συνθήκη του ενθεμένες κάτω από αυτήν αντί για μία γραμμή ανά poll· δείτε [Αναμονές](/docs/devtools/wdio/trace-mode#waits).

Ο συλλέκτης στην πλευρά της σελίδας καταχωρείται στην αρχή του εγγράφου μέσω BiDi (`script.addPreloadScript`), ώστε κάθε σελίδα να κάνει instrumentation στον εαυτό της πριν εκτελεστεί οποιοδήποτε δικό της script· χωρίς BiDi καταφεύγει στην εισαγωγή ενός `<script>` μετά από κάθε πλοήγηση. Καταγράφει τη **ροή μεταλλάξεων DOM** της σελίδας και ένα στιγμιότυπο στοιχείων / προσβασιμότητας ανά εντολή, ώστε ένα trace να περιέχει αρκετά για την ανακατασκευή του ζωντανού DOM σε κάθε βήμα (αντιστοίχιση ανά πλοήγηση) — αυτό είναι που τροφοδοτεί το DOM time-travel και την καρτέλα A11y του player αντί για αναπαραγωγή μόνο με στιγμιότυπα οθόνης.

</TabItem>
<TabItem value="python" label="Python">

Δεν υπάρχουν prototypes προς τροποποίηση, οπότε ο Python adapter τυλίγει τη μία μέθοδο από την οποία περνά κάθε εντολή, καθώς και τον βρόχο αναμονής του selenium:

- **`WebDriver.execute()`** - το μοναδικό σημείο από το οποίο περνά κάθε εντολή. Οι μέθοδοι στοιχείων επίσης το καλούν (`self._parent.execute`), οπότε τα `click`, `send_keys` και `text` καταγράφονται από τον ίδιο wrapper χωρίς να αγγιχτούν οι κλάσεις στοιχείων.
- **`WebDriverWait.until()` / `until_not()`** - μια αναμονή είναι βρόχος στην πλευρά του client που το `execute` βλέπει μόνο ως τα polls του, οπότε τροποποιείται κι αυτή: γίνεται μία γραμμή με όνομα από αυτό που περίμενε, με τις εντολές που εξέδωσε η συνθήκη της ενθεμένες κάτω από αυτήν, και μια αναμονή που έληξε είναι αποτυχημένη γραμμή που φέρει το `TimeoutException`. Δείτε [Αναμονές](/docs/devtools/wdio/trace-mode#waits).
- **Ρύθμιση συνεδρίας** - στην πρώτη πραγματική εντολή ο driver καταχωρείται, αποστέλλονται τα μεταδεδομένα, και ενεργοποιούνται το BiDi, ο συλλέκτης και το screencast.
- **`quit()`** - παρεμβάλλεται πριν τερματιστεί η συνεδρία, ώστε το screencast να κωδικοποιηθεί και τα τελικά καρέ να σταλούν όσο ο driver υπάρχει ακόμη.

Η κονσόλα, οι εξαιρέσεις JavaScript και το δίκτυο μεταδίδονται μέσω του επιπέδου BiDi του selenium (4.44+), το οποίο ο adapter ενεργοποιεί για εσάς εισάγοντας το capability `webSocketUrl` στο αίτημα `newSession`. Όπου ο driver δεν εκθέτει καθόλου BiDi (Safari, και κάθε συνεδρία που εξυπηρετεί το Appium), ο injected συλλέκτης σελίδας γεμίζει αντ' αυτού την καρτέλα Network, από δύο πηγές της ίδιας της σελίδας. Μια κλήση `fetch` / `XMLHttpRequest` περνά από την τροποποίησή του και φέρει μέθοδο, headers, κατάσταση και σώμα. Κάθε άλλη φόρτωση προέρχεται από τον buffer Resource Timing του εγγράφου με τον χρονισμό και το μέγεθός της, αλλά χωρίς headers ή σώμα, και στο Safari χωρίς κατάσταση.

Η **ροή μεταλλάξεων DOM** προέρχεται από τον ίδιο συλλέκτη στην πλευρά του προγράμματος περιήγησης με τη JavaScript, καταχωρημένο στην αρχή του εγγράφου μέσω BiDi, ώστε μια σελίδα να κάνει instrumentation στον εαυτό της πριν εκτελεστεί οποιοδήποτε δικό της script. Με απενεργοποιημένο το BiDi (`DEVTOOLS_BIDI=0`) ο συλλέκτης εισάγεται ανά έγγραφο με ένα `<script>`. Στο Chrome το screencast προωθείται από το πρόγραμμα περιήγησης μέσω ενός δικού του CDP websocket — ξεχωριστού από το κανάλι εντολών της συνεδρίας, κάτι που κάνει ασφαλή μια πραγματική ροή καρέ όταν μια συνεδρία Selenium δεν είναι thread-safe.

</TabItem>
</Tabs>

## Κινητά (Appium) {#mobile-appium}

Οι συνεδρίες Appium καταγράφονται σε ζωντανή λειτουργία και λειτουργία trace, και στις δύο γλώσσες. Μια συνεδρία προγράμματος περιήγησης σε κινητό καταγράφεται όπως μια συνεδρία σε υπολογιστή· μια native εφαρμογή παίρνει εντολές, στιγμιότυπα οθόνης και δεδομένα στοιχείων από το XML δέντρο της πλατφόρμας, χωρίς DOM: σε λειτουργία trace η λίστα στοιχείων και το δέντρο προσβασιμότητας κάθε ενέργειας κατασκευάζονται από τον πηγαίο κώδικα σελίδας της εφαρμογής, που διαβάζεται δίπλα στο στιγμιότυπο οθόνης της, κάτι που στο iOS αποτελεί το μεγαλύτερο μέρος του κόστους καταγραφής. Ο Python adapter στέλνει τον πηγαίο κώδικα σελίδας στο backend του πίνακα ελέγχου, το οποίο τα κατασκευάζει όταν γράφει το trace. Αυτός ο adapter αποφασίζει από τα capabilities εκκίνησης, οπότε το webview μέρος μιας υβριδικής εφαρμογής καταγράφεται σαν να ήταν ακόμη native (μόνο η υπηρεσία WebdriverIO ακολουθεί τις αλλαγές context).

Δοκιμάστε το με `pnpm demo:selenium:mobile` (JavaScript) ή `pnpm demo:python:mobile` (Python), εκτελώντας από τη ρίζα ενός checkout του repo devtools που έχει γίνει build (βήματα ρύθμισης στο [Εκτέλεση παραδείγματος](/docs/devtools/mobile#running-an-example)). Το `DEVTOOLS_MOBILE_PLATFORM=ios` εκτελεί το spec του iOS, και το `DEVTOOLS_MOBILE=web` οδηγεί το ίδιο το πρόγραμμα περιήγησης της συσκευής. Οι προαπαιτήσεις βρίσκονται στο [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md)· δείτε τη [σελίδα Τεστ σε κινητά](/docs/devtools/mobile) για την πλήρη αναφορά για κινητά. Το δίκτυο μιας native εφαρμογής καταγράφεται όταν η συνεδρία ορίζει `appium:intercept: true` και το Appium εκτελεί το plugin appium-interceptor· δείτε [Δίκτυο native εφαρμογής](/docs/devtools/mobile#native-app-network).

## Περιορισμοί {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Περιορισμός | Λεπτομέρεια |
|-----------|--------|
| Επανεκτέλεση μεμονωμένου βήματος Cucumber | Το φίλτρο `--name` του Cucumber στοχεύει σενάρια, όχι μεμονωμένα βήματα Gherkin. Η επανεκτέλεση ανά βήμα του πίνακα ελέγχου είναι απενεργοποιημένη με Cucumber. |
| Επιφύλαξη λειτουργίας headless | Το `headless: true` εισάγει `--headless=old`· το `--headless=new` παράγει εντελώς μαύρα καρέ CDP στο screencast. |
| Αρχικό viewport | Το iframe στιγμιότυπου του πίνακα ελέγχου καταφεύγει σε 1280×800 μέχρι να ολοκληρωθεί η πρώτη πλοήγηση και ο συλλέκτης στην πλευρά του προγράμματος περιήγησης να αναφέρει το πραγματικό viewport. |
| Παράλληλοι workers | Οι διεργασίες workers του Jest/Vitest φορτώνουν η καθεμία το plugin και αναφέρουν ως ξεχωριστή εκτέλεση, οπότε ο πίνακας ελέγχου κρατά μόνο την κατάσταση του τελευταίου worker. Εκτελέστε σειριακά (`--runInBand`) για μία εκτέλεση στον πίνακα ελέγχου. |
| Safari σε ζωντανή λειτουργία | Το Safari παραδίδει συνθετική είσοδο μόνο στο μπροστινό του παράθυρο και παρ' όλα αυτά αναφέρει επιτυχία, οπότε η είσοδος που εκδίδεται ενώ ένα άλλο παράθυρο είναι μπροστά δεν φτάνει πουθενά. Στο Safari το plugin ανοίγει τον πίνακα ελέγχου πίσω από το πρόγραμμα περιήγησης και φέρνει μπροστά το παράθυρο της συνεδρίας πριν από κάθε κλικ σε στοιχείο, πληκτρολόγηση, εκκαθάριση ή υποβολή. Η λειτουργία trace δεν ανοίγει παράθυρο και δεν επηρεάζεται. |

</TabItem>
<TabItem value="python" label="Python">

| Περιορισμός | Λεπτομέρεια |
|-----------|--------|
| Χωρίς στιγμιότυπο οθόνης, βίντεο ή επισύναψη Allure ανά τεστ | Τα **αρχεία trace** ανά τεστ υποστηρίζονται (`--devtools-trace-granularity test`), αλλά οι επιλογές `screenshot` και `video` ανά τεστ του JavaScript adapter και η ενσωματωμένη επισύναψη `allure-js-commons` δεν έχουν αντίστοιχο σε Python - τα αρχεία trace είναι τα παραγόμενα αρχεία. |
| Η διατήρηση με βάση τις επαναλήψεις υποβαθμίζεται | Τα `retain-on-first-failure`, `on-first-retry`, `on-all-retries` και `retain-on-failure-and-retries` γίνονται δεκτά αλλά συμπεριφέρονται ακριβώς όπως το `retain-on-failure`: τίποτα από ό,τι αποστέλλεται δεν φέρει αριθμό προσπάθειας, οπότε ένα τεστ που επαναλαμβάνεται αντικαθιστά το δικό του προηγούμενο αποτέλεσμα. Το backend καταγράφει την υποβάθμιση. |
| Το Node απαιτείται σε κάθε λειτουργία | Το backend είναι εφαρμογή Node - εξυπηρετεί τον συλλέκτη σελίδας, μεταφέρει τη ροή γεγονότων και κατασκευάζει το αρχείο trace - οπότε το Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ πρέπει να υπάρχει ακόμη και σε λειτουργία trace, όπου δεν ανοίγει παράθυρο. Ο adapter το βρίσκει ή το εκκινεί για εσάς. |
| Οι επιλογές του προγράμματος περιήγησης είναι δικές σας | Δεν υπάρχει επιλογή `headless`· ρυθμίστε το Chrome μέσω του δικού αντικειμένου `Options` του selenium όπως θα κάνατε κανονικά. |
| Το βίντεο σε ζωντανή λειτουργία χρειάζεται ffmpeg | Χωρίς `ffmpeg` στο `PATH` η κωδικοποίηση `.webm` παραλείπεται με προειδοποίηση και όχι με σφάλμα. Η λειτουργία trace δεν κωδικοποιεί τίποτα - τα καρέ της πηγαίνουν στο filmstrip - οπότε δεν χρειάζεται ποτέ ffmpeg. |

</TabItem>
</Tabs>