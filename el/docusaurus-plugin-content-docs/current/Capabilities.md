---
id: capabilities
title: Δυνατότητες (Capabilities)
description: "Ορίστε capabilities για να επιλέξετε το περιβάλλον προγράμματος περιήγησης ή κινητής συσκευής στο οποίο εκτελούνται οι δοκιμές σας, συμπεριλαμβανομένων προσαρμοσμένων capabilities παρόχων και ειδικών περιπτώσεων χρήσης."
---

Ένα capability είναι ένας ορισμός για μια απομακρυσμένη διεπαφή. Βοηθά το WebdriverIO να κατανοήσει σε ποιο περιβάλλον προγράμματος περιήγησης ή κινητής συσκευής θέλετε να εκτελέσετε τις δοκιμές σας. Τα capabilities είναι λιγότερο κρίσιμα κατά την ανάπτυξη δοκιμών τοπικά, καθώς τις περισσότερες φορές τις εκτελείτε σε μία απομακρυσμένη διεπαφή, αλλά γίνονται πιο σημαντικά όταν εκτελείτε ένα μεγάλο σύνολο δοκιμών ενοποίησης σε CI/CD.

:::info

Η μορφή ενός αντικειμένου capability ορίζεται με σαφήνεια από την [προδιαγραφή WebDriver](https://w3c.github.io/webdriver/#capabilities). Το testrunner του WebdriverIO θα αποτύχει νωρίς εάν τα capabilities που ορίζει ο χρήστης δεν συμμορφώνονται με αυτή την προδιαγραφή.

:::

## Προσαρμοσμένα Capabilities {#custom-capabilities}

Ενώ ο αριθμός των σταθερά ορισμένων capabilities είναι πολύ μικρός, οποιοσδήποτε μπορεί να παρέχει και να αποδέχεται προσαρμοσμένα capabilities που είναι συγκεκριμένα για τον driver αυτοματοποίησης ή την απομακρυσμένη διεπαφή:

### Επεκτάσεις Capabilities για Συγκεκριμένους Περιηγητές {#browser-specific-capability-extensions}

- `goog:chromeOptions`: Επεκτάσεις του [Chromedriver](https://chromedriver.chromium.org/capabilities), εφαρμόζονται μόνο για δοκιμές στον Chrome
- `moz:firefoxOptions`: Επεκτάσεις του [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html), εφαρμόζονται μόνο για δοκιμές στον Firefox
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) για τον καθορισμό του περιβάλλοντος κατά τη χρήση του EdgeDriver για δοκιμές στον Chromium Edge

### Επεκτάσεις Capabilities Παρόχων Cloud {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (Πρώην LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- και πολλά άλλα...

### Επεκτάσεις Capabilities Μηχανών Αυτοματοποίησης {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- και πολλά άλλα...

### Capabilities του WebdriverIO για τη διαχείριση επιλογών του browser driver {#webdriverio-capabilities-to-manage-browser-driver-options}

Το WebdriverIO διαχειρίζεται την εγκατάσταση και την εκτέλεση του browser driver για εσάς. Το WebdriverIO χρησιμοποιεί ένα προσαρμοσμένο capability που σας επιτρέπει να περάσετε παραμέτρους στον driver.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Συγκεκριμένες επιλογές που περνούν στον Chromedriver κατά την εκκίνησή του.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Συγκεκριμένες επιλογές που περνούν στον Geckodriver κατά την εκκίνησή του. Για παράδειγμα, το `profileRoot` είναι ο φάκελος στον οποίο ο Geckodriver δημιουργεί το προσωρινό προφίλ του Firefox. Σε Windows στο GitHub Actions, το WebdriverIO το ορίζει σε `RUNNER_TEMP`· δείτε [Firefox σε Windows runners](githubactions#firefox-on-windows-runners).

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Συγκεκριμένες επιλογές που περνούν στον Edgedriver κατά την εκκίνησή του.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Συγκεκριμένες επιλογές που περνούν στον Safari κατά την εκκίνησή του.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

Μέγιστος αριθμός συνολικών workers που εκτελούνται παράλληλα για τον συγκεκριμένο περιηγητή/capability. Έχει προτεραιότητα έναντι των [maxInstances](configuration/#maxinstances) και [maxInstancesPerCapability](configuration/#maxinstancespercapability).

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

Ορίστε specs για την εκτέλεση δοκιμών για αυτόν τον περιηγητή/capability. Ίδιο με την [κανονική επιλογή διαμόρφωσης `specs`](configuration#specs), αλλά συγκεκριμένο για τον περιηγητή/capability. Έχει προτεραιότητα έναντι του `specs`.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

Εξαιρέστε specs από την εκτέλεση δοκιμών για αυτόν τον περιηγητή/capability. Ίδιο με την [κανονική επιλογή διαμόρφωσης `exclude`](configuration#exclude), αλλά συγκεκριμένο για τον περιηγητή/capability. Η εξαίρεση εφαρμόζεται αφού εφαρμοστεί η καθολική επιλογή διαμόρφωσης `exclude`.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

Από προεπιλογή, το WebdriverIO επιχειρεί να δημιουργήσει μια συνεδρία WebDriver Bidi. Εάν δεν το προτιμάτε, μπορείτε να ορίσετε αυτή τη σημαία για να απενεργοποιήσετε αυτή τη συμπεριφορά.

Για τον Chrome σε Android μέσω Appium (driver UiAutomator2), το WebdriverIO ορίζει επίσης `appium:chromedriverForwardBiDi: true`, ώστε το Appium να προωθεί το WebDriver Bidi στον Chromedriver. Αυτό απαιτεί Appium 3.9.0 ή νεότερο και UiAutomator2 8.7.3 ή νεότερο. Όταν ο διακομιστής WebDriver Bidi μιας συνεδρίας περιηγητή του Appium δεν μπορεί να εκτελέσει εντολές περιηγητή (για παράδειγμα με παλαιότερες εκδόσεις), το WebdriverIO συνεχίζει τη συνεδρία με WebDriver Classic και καταγράφει μια προειδοποίηση.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

Σε μια συνεδρία WebDriver BiDi, εκτελεί εντολές στοιχείων και εντολές περιηγητή όπως `getTitle`, `getUrl`, `refresh` και `takeScreenshot` μέσω WebDriver BiDi αντί για WebDriver Classic. Απαιτείται για [παράλληλες δοκιμές σε ένα αρχείο spec](./ParallelTests.md). Πειραματικό: αλλάζει τη συμπεριφορά ορισμένων εντολών σε κάθε δοκιμή, π.χ. τα `addValue` και `clearValue` αποστέλλουν συνθετικά συμβάντα DOM και το `click` αποστέλλεται μέσω του Actions API. Δείτε [Αλλαγές συμπεριφοράς των εντολών στοιχείων BiDi](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands).

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Οι Chrome και Edge 137 έως 156 γίνονται πιο αργοί μετά από κάθε μεγάλο μήνυμα BiDi, π.χ. ένα στιγμιότυπο οθόνης ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Χρησιμοποιήστε Chrome 157 ή Edge 158 και νεότερους.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

Κατεβάζει τον Chromedriver που συνοδεύει αυτή την έκδοση του Electron αντί για αυτόν από το Chrome for Testing, για τη δοκιμή μιας εφαρμογής Electron που έχει οριστεί ως `goog:chromeOptions.binary`. Εάν έχει οριστεί επίσης το `browserVersion`, το WebdriverIO χρησιμοποιεί αντ' αυτού τον Chromedriver για εκείνη την έκδοση όταν η έκδοση του Electron δεν μπορεί να ληφθεί ή όταν έχει οριστεί το `CHROMEDRIVER_CDNURL`. Οι nightly εκδόσεις προέρχονται από το [electron/nightlies](https://github.com/electron/nightlies/releases). Η υπηρεσία Electron το ορίζει για εσάς με βάση την έκδοση Electron της εφαρμογής.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // μια συνεδρία BiDi αντικαθιστά το παράθυρο της εφαρμογής με `data:,`
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### Χρήση του Chromium του Playwright {#use-playwrights-chromium}

Με εγκατεστημένο το `playwright-core` και ληφθέντα τον περιηγητή του (`npx playwright-core install chromium`), κατευθύνετε το binary του Chrome στο Chromium που εγκατέστησε το Playwright:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

Αυτό ισχύει μόνο όταν το WebdriverIO εκκινεί τον browser driver τοπικά.

Σε Windows, το WebdriverIO δεν μπορεί να διαβάσει την έκδοση αυτού του binary, οπότε επιλέγει τον Chromedriver για τον εγκατεστημένο Chrome σας εάν υπάρχει, διαφορετικά την πιο πρόσφατη σταθερή έκδοση. Ορίστε το `browserVersion` στην έκδοση που εμφανίζει η εντολή `npx playwright-core install --dry-run chromium`, π.χ. `browserVersion: '160.0.8195.19'`, για να λάβετε τον αντίστοιχο Chromedriver.

#### Κοινές Επιλογές Driver {#common-driver-options}

Ενώ όλοι οι drivers προσφέρουν διαφορετικές παραμέτρους διαμόρφωσης, υπάρχουν ορισμένες κοινές που το WebdriverIO κατανοεί και χρησιμοποιεί για τη ρύθμιση του driver ή του περιηγητή σας:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Η διαδρομή προς τη ρίζα του καταλόγου cache. Αυτός ο κατάλογος χρησιμοποιείται για την αποθήκευση όλων των drivers που λαμβάνονται κατά την προσπάθεια έναρξης μιας συνεδρίας.

</Option>

##### `binary` {#binary}

<Option type="string">

Διαδρομή προς ένα προσαρμοσμένο binary του driver. Εάν οριστεί, το WebdriverIO δεν θα επιχειρήσει να κατεβάσει driver αλλά θα χρησιμοποιήσει αυτόν που παρέχεται από αυτή τη διαδρομή. Βεβαιωθείτε ότι ο driver είναι συμβατός με τον περιηγητή που χρησιμοποιείτε.

Μπορείτε να παρέχετε αυτή τη διαδρομή μέσω των μεταβλητών περιβάλλοντος `CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` ή `EDGEDRIVER_PATH`.

</Option>
:::caution

Εάν έχει οριστεί το `binary` του driver, το WebdriverIO δεν θα επιχειρήσει να κατεβάσει driver αλλά θα χρησιμοποιήσει αυτόν που παρέχεται από αυτή τη διαδρομή. Βεβαιωθείτε ότι ο driver είναι συμβατός με τον περιηγητή που χρησιμοποιείτε.

:::

#### Προσαρμοσμένος Host Λήψης Driver {#custom-driver-download-host}

Εάν τα δημόσια CDN των drivers δεν είναι προσβάσιμα από το περιβάλλον σας, π.χ. επειδή εκτελείτε τις δοκιμές σας πίσω από έναν εταιρικό proxy ή διατηρείτε αντίγραφα (mirror) των drivers σε ένα εσωτερικό αποθετήριο artifacts, μπορείτε να κατευθύνετε τη λήψη σε έναν προσαρμοσμένο host χρησιμοποιώντας τις ακόλουθες μεταβλητές περιβάλλοντος:

- Chrome: `CHROMEDRIVER_CDNURL`, προεπιλογή `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, προεπιλογή `https://msedgedriver.microsoft.com`

Το mirror αναμένεται να διαθέτει τα αρχεία των drivers στις ίδιες διαδρομές με το αρχικό CDN, π.χ. για τον Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

το οποίο αντιστοιχίζει τον driver στο `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`, όπου το `<platform>` είναι ένα από τα `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` ή `win64`, π.χ. `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info Πλήρως offline περιβάλλοντα

Αυτές οι μεταβλητές ανακατευθύνουν μόνο τη λήψη του driver. Για να μην έχει καθόλου πρόσβαση το WebdriverIO στο δημόσιο διαδίκτυο, πρέπει να πληρούνται τέσσερις επιπλέον προϋποθέσεις:

- **Ένας περιηγητής πρέπει να είναι διαθέσιμος τοπικά.** Εάν το WebdriverIO δεν μπορεί να βρει εγκατεστημένο Chrome ή Firefox, κατεβάζει και τον περιηγητή, και αυτή η λήψη δεν λαμβάνει υπόψη αυτές τις μεταβλητές. Είτε εγκαταστήστε τον περιηγητή στο μηχάνημα είτε κατευθύνετε το WebdriverIO σε αυτόν μέσω `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`.
- **Χρησιμοποιήστε πλήρη αριθμό έκδοσης.** Εάν παραλειφθεί το `browserVersion`, το WebdriverIO διαβάζει την ακριβή έκδοση από τον τοπικό περιηγητή και δεν χρειάζεται αναζήτηση έκδοσης. Εάν το ορίσετε, χρησιμοποιήστε την πλήρη έκδοση τεσσάρων μερών, π.χ. `140.0.7339.207`. Ένα κανάλι έκδοσης (`stable`), ένα milestone (`140`) ή μια μερική έκδοση (`140.0.7339`) απαιτεί αναζήτηση έκδοσης σε ένα δημόσιο endpoint της Google που δεν μπορεί να ανακατευθυνθεί.
- **Ο Chromedriver πρέπει να προέρχεται από το Chrome for Testing.** Για Chrome παλαιότερο από `153.0.8001.0` σε Linux ARM64, καθώς και με `wdio:electronVersion` χωρίς `browserVersion`, ο Chromedriver λαμβάνεται από τα GitHub releases του Electron, τα οποία αυτές οι μεταβλητές δεν ανακατευθύνουν.
- **Βεβαιωθείτε ότι το mirror διαθέτει πράγματι την έκδοση που χρειάζεστε.** Εάν ο driver δεν μπορεί να ληφθεί από τον host σας — επειδή η έκδοση δεν υπάρχει στο mirror, αλλά εξίσου επειδή το url είναι λάθος ή τα διαπιστευτήρια απορρίφθηκαν — το WebdriverIO καταγράφει μια προειδοποίηση και στη συνέχεια αναζητά την πλησιέστερη γνωστή λειτουργική έκδοση, κάτι που και πάλι απαιτεί ερώτημα στο δημόσιο endpoint. Ελέγξτε την προειδοποίηση για τον host που δοκιμάστηκε εάν μια εκτέλεση αποκτά απροσδόκητα πρόσβαση στο διαδίκτυο ή επιλέγει μια έκδοση που δεν ζητήσατε.

:::

#### Επιλογές Driver για Συγκεκριμένους Περιηγητές {#browser-specific-driver-options}

Για να μεταβιβάσετε επιλογές στον driver, μπορείτε να χρησιμοποιήσετε τα ακόλουθα προσαρμοσμένα capabilities:

- Chrome ή Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

Η θύρα στην οποία θα πρέπει να εκτελείται ο ADB driver.

Παράδειγμα: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

Πρόθεμα βασικής διαδρομής URL για εντολές, π.χ. `wd/url`.

Παράδειγμα: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

Εγγραφή του log του διακομιστή σε αρχείο αντί για stderr, αυξάνει το επίπεδο καταγραφής σε `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

Ορισμός επιπέδου καταγραφής. Πιθανές επιλογές `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

Αναλυτική καταγραφή (ισοδύναμο με `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

Καμία καταγραφή (ισοδύναμο με `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

Προσάρτηση στο αρχείο log αντί για επανεγγραφή.

</Option>

##### replayable {#replayable}

<Option type="boolean">

Αναλυτική καταγραφή χωρίς περικοπή μεγάλων συμβολοσειρών, ώστε το log να μπορεί να αναπαραχθεί (πειραματικό).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

Προσθήκη ευανάγνωστων χρονοσφραγίδων στο log.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

Εμφάνιση logs από τον περιηγητή (παρακάμπτει άλλες επιλογές καταγραφής).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

Προσαρμοσμένη διαδρομή bidi mapper.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

Λίστα επιτρεπόμενων απομακρυσμένων διευθύνσεων IP, διαχωρισμένων με κόμμα, οι οποίες επιτρέπεται να συνδεθούν στον EdgeDriver.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

Λίστα επιτρεπόμενων προελεύσεων αιτημάτων, διαχωρισμένων με κόμμα, οι οποίες επιτρέπεται να συνδεθούν στον EdgeDriver. Η χρήση του `*` για να επιτραπεί οποιαδήποτε προέλευση host είναι επικίνδυνη!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

Επιλογές που περνούν στη διεργασία του driver.

</Option>
</TabItem>
<TabItem value="firefox">

Δείτε όλες τις επιλογές του Geckodriver στο επίσημο [πακέτο του driver](https://github.com/webdriverio-community/node-geckodriver#options).

</TabItem>
<TabItem value="msedge">

Δείτε όλες τις επιλογές του Edgedriver στο επίσημο [πακέτο του driver](https://github.com/webdriverio-community/node-edgedriver#options).

</TabItem>
<TabItem value="safari">

Δείτε όλες τις επιλογές του Safaridriver στο επίσημο [πακέτο του driver](https://github.com/webdriverio-community/node-safaridriver#options).

</TabItem>
</Tabs>

## Ειδικά Capabilities για Συγκεκριμένες Περιπτώσεις Χρήσης {#special-capabilities-for-specific-use-cases}

Αυτή είναι μια λίστα με παραδείγματα που δείχνουν ποια capabilities πρέπει να εφαρμοστούν για την επίτευξη μιας συγκεκριμένης περίπτωσης χρήσης.

### Εκτέλεση Περιηγητή σε Headless Λειτουργία {#run-browser-headless}

Η εκτέλεση ενός headless περιηγητή σημαίνει την εκτέλεση ενός στιγμιοτύπου περιηγητή χωρίς παράθυρο ή UI. Αυτό χρησιμοποιείται κυρίως σε περιβάλλοντα CI/CD όπου δεν χρησιμοποιείται οθόνη. Για να εκτελέσετε έναν περιηγητή σε headless λειτουργία, εφαρμόστε τα ακόλουθα capabilities:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // ή 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Φαίνεται ότι ο Safari [δεν υποστηρίζει](https://discussions.apple.com/thread/251837694) την εκτέλεση σε headless λειτουργία.

</TabItem>
</Tabs>

### Αυτοματοποίηση Διαφορετικών Καναλιών Περιηγητή {#automate-different-browser-channels}

Εάν θέλετε να δοκιμάσετε μια έκδοση περιηγητή που δεν έχει κυκλοφορήσει ακόμη ως σταθερή, π.χ. τον Chrome Canary, μπορείτε να το κάνετε ορίζοντας capabilities και υποδεικνύοντας τον περιηγητή που θέλετε να εκκινήσετε, π.χ.:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

Κατά τη δοκιμή στον Chrome, το WebdriverIO θα κατεβάσει αυτόματα για εσάς την επιθυμητή έκδοση του περιηγητή και τον driver με βάση το ορισμένο `browserVersion`, π.χ.:

```ts
{
    browserName: 'chrome', // ή 'chromium'
    browserVersion: '116' // ή '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' ή 'latest' (ίδιο με 'canary')
}
```

Εάν θέλετε να δοκιμάσετε έναν περιηγητή που κατεβάσατε χειροκίνητα, μπορείτε να παρέχετε μια διαδρομή binary προς τον περιηγητή μέσω:

```ts
{
    browserName: 'chrome',  // ή 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

Επιπλέον, εάν θέλετε να χρησιμοποιήσετε έναν driver που κατεβάσατε χειροκίνητα, μπορείτε να παρέχετε μια διαδρομή binary προς τον driver μέσω:

```ts
{
    browserName: 'chrome', // ή 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

Κατά τη δοκιμή στον Firefox, το WebdriverIO θα κατεβάσει αυτόματα για εσάς την επιθυμητή έκδοση του περιηγητή και τον driver με βάση το ορισμένο `browserVersion`, π.χ.:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // ή 'latest'
}
```

Εάν θέλετε να δοκιμάσετε μια έκδοση που κατεβάσατε χειροκίνητα, μπορείτε να παρέχετε μια διαδρομή binary προς τον περιηγητή μέσω:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

Επιπλέον, εάν θέλετε να χρησιμοποιήσετε έναν driver που κατεβάσατε χειροκίνητα, μπορείτε να παρέχετε μια διαδρομή binary προς τον driver μέσω:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

Κατά τη δοκιμή στον Microsoft Edge, βεβαιωθείτε ότι έχετε εγκατεστημένη την επιθυμητή έκδοση του περιηγητή στο μηχάνημά σας. Μπορείτε να κατευθύνετε το WebdriverIO στον περιηγητή που θα εκτελεστεί μέσω:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

Το WebdriverIO θα κατεβάσει αυτόματα για εσάς την επιθυμητή έκδοση του driver με βάση το ορισμένο `browserVersion`, π.χ.:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // ή '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

Επιπλέον, εάν θέλετε να χρησιμοποιήσετε έναν driver που κατεβάσατε χειροκίνητα, μπορείτε να παρέχετε μια διαδρομή binary προς τον driver μέσω:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

Κατά τη δοκιμή στον Safari, βεβαιωθείτε ότι έχετε εγκατεστημένο το [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/) στο μηχάνημά σας. Μπορείτε να κατευθύνετε το WebdriverIO σε αυτή την έκδοση μέσω:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## Επέκταση Προσαρμοσμένων Capabilities {#extend-custom-capabilities}

Εάν θέλετε να ορίσετε το δικό σας σύνολο capabilities, ώστε π.χ. να αποθηκεύσετε αυθαίρετα δεδομένα που θα χρησιμοποιηθούν μέσα στις δοκιμές για το συγκεκριμένο capability, μπορείτε να το κάνετε π.χ. ορίζοντας:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // προσαρμοσμένες διαμορφώσεις
        }
    }]
}
```

Συνιστάται να ακολουθείτε το [πρωτόκολλο W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) όσον αφορά την ονομασία των capabilities, το οποίο απαιτεί έναν χαρακτήρα `:` (άνω και κάτω τελεία) που υποδηλώνει ένα namespace συγκεκριμένο για την υλοποίηση. Μέσα στις δοκιμές σας μπορείτε να αποκτήσετε πρόσβαση στο προσαρμοσμένο σας capability μέσω, π.χ.:

```ts
browser.capabilities['custom:caps']
```

Για να διασφαλίσετε την ασφάλεια τύπων (type safety), μπορείτε να επεκτείνετε τη διεπαφή capabilities του WebdriverIO μέσω:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```