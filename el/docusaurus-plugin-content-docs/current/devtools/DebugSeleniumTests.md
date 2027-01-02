---
id: debug-selenium-tests
title: Αποσφαλμάτωση τεστ Selenium
description: "Αποσφαλματώστε τεστ Selenium WebDriver σε JavaScript ή Python με pytest, αναπαράγοντας τη σελίδα, το στιγμιότυπο οθόνης, τα αιτήματα δικτύου και την έξοδο της κονσόλας κάθε εντολής, στο μηχάνημά σας και στο CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Ένα αποτυχημένο τεστ Selenium σάς δίνει ένα stack trace, όπως ένα `NoSuchElementException` ή μια αναμονή που έληξε, αλλά όχι το πώς έμοιαζε η σελίδα, ποιο αίτημα απέτυχε ή τι έγραφε η κονσόλα του browser εκείνη τη στιγμή. Το [WebdriverIO DevTools](/docs/devtools) καταγράφει όλα αυτά για κάθε εντολή WebDriver ενός τεστ Selenium, σε JavaScript (Mocha, Jest, Cucumber ή απλό script) και Python (pytest ή απλό script). Χρησιμοποιήστε το **live mode** για να παρακολουθήσετε ένα αποτυχημένο τεστ, να επιθεωρήσετε κάθε βήμα και να το εκτελέσετε ξανά στο μηχάνημά σας, και το **trace mode** για να κρατάτε ένα αρχείο με δυνατότητα αναπαραγωγής για κάθε αποτυχία στο CI. Δεν χρειάζεται να ξαναγράψετε τα τεστ σας ή να μεταβείτε στο WebdriverIO.

## Αποσφαλμάτωση αποτυχημένου τεστ Selenium σε Python με pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Οι χρήστες Python εγκαθιστούν το `selenium-devtools-py` από το PyPI, όχι το πακέτο npm `@wdio/selenium-devtools`. Ολόκληρη η διαδικασία είναι τρεις εντολές, και τα αρχεία των τεστ σας μένουν ως έχουν:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

Το `--devtools` ανοίγει το dashboard όσο εκτελούνται τα τεστ. Στο CI, προσθέστε αντί αυτού `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` για να κρατάτε ένα trace με δυνατότητα αναπαραγωγής για κάθε αποτυχημένο τεστ. Επιλέξτε **Python** στις καρτέλες παρακάτω για τις λεπτομέρειες κάθε βήματος.

## Ρύθμιση του DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Εγκαταστήστε τον adapter:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Κάντε τον import στην αρχή του αρχείου του τεστ σας. Σε Mocha, Jest και Cucumber αυτή η μία γραμμή είναι όλη η ρύθμιση· ο adapter εντοπίζει μόνος του τον runner και τα τεστ του.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

Ο adapter απαιτεί Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ και `selenium-webdriver` 4.8 ή νεότερο. Οι ρυθμίσεις για Jest, Cucumber και απλό script βρίσκονται στη σελίδα [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Εγκαταστήστε τον adapter και, μία φορά, το backend του dashboard:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Με το pytest δεν προστίθεται τίποτα στα αρχεία των τεστ σας. Αυτό είναι ένα συνηθισμένο τεστ Selenium:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

Ο adapter απαιτεί Python 3.10+, `selenium>=4.44` και Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ στο `PATH`, επειδή το backend του dashboard είναι εφαρμογή Node. Η ρύθμιση για απλό script βρίσκεται στη σελίδα [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Αποσφαλμάτωση αποτυχημένου τεστ στο μηχάνημά σας {#debug-a-failing-test-on-your-machine}

Εκτελέστε το τεστ που αποτυγχάνει:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

Το dashboard του DevTools ανοίγει σε νέο παράθυρο του browser και συμπληρώνεται καθώς εκτελείται το τεστ. Όταν τελειώσει η εκτέλεση:

1. Επιλέξτε το αποτυχημένο τεστ στην πλαϊνή στήλη. Η λίστα **Actions** δείχνει τις εντολές WebDriver του με τη σειρά που εκτελέστηκαν, και αυτή που απέτυχε είναι επισημασμένη.
2. Επιλέξτε μια εντολή. Το πλαίσιο του browser δείχνει τη σελίδα όπως ήταν μετά από αυτή την εντολή, ώστε να βλέπετε αν το στοιχείο που περιμένατε υπήρχε, ήταν κρυμμένο ή καλυμμένο.
3. Χρησιμοποιήστε τις κάτω καρτέλες για να βρείτε την αιτία:

| Θέλετε να μάθετε | Κοιτάξτε |
| --- | --- |
| Το σφάλμα και τη γραμμή που το προκάλεσε | **Errors**, και μετά **Source** για να δείτε τον κώδικα του τεστ |
| Με ποια ορίσματα κλήθηκε η επιλεγμένη εντολή και τι επέστρεψε | **Log** |
| Αν μια κλήση API απέτυχε ή επέστρεψε κάτι απροσδόκητο | **Network**, και μετά επιλέξτε ένα αίτημα για τα headers, την κατάσταση και τον χρονισμό του |
| Αν η εφαρμογή κατέγραψε σφάλμα ή πέταξε εξαίρεση | **Console** |

4. Διορθώστε το τεστ ή την εφαρμογή και κάντε κλικ στο ▶ στη γραμμή του τεστ για να εκτελέσετε ξανά μόνο αυτό το τεστ. Η επανεκτέλεση ξεκινά νέα διεργασία, οπότε τρέχει τον επεξεργασμένο κώδικά σας, και αναφέρει τα αποτελέσματα στο ίδιο παράθυρο.

Οι assertions, από το `node:assert` σε JavaScript και το απλό `assert` στο pytest, εμφανίζονται ως ξεχωριστές γραμμές με την αναμενόμενη και την πραγματική τιμή, οπότε μια λανθασμένη τιμή φαίνεται στη λίστα δίπλα στις εντολές που τη διάβασαν.

## Αποσφαλμάτωση τεστ που περνά τοπικά αλλά αποτυγχάνει στο CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

Το CI δεν έχει οθόνη για να ανοίξει dashboard, οπότε καταγράψτε αντί αυτού ένα trace και κρατήστε μόνο τα τεστ που απέτυχαν.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Ρυθμίστε τον adapter μία φορά σε ένα module που κάνουν import τα αρχεία των τεστ σας, και ενεργοποιήστε το trace mode μόνο στο CI:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

Σε κάθε αρχείο τεστ, κάντε import αυτό το module στη θέση του `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Το module εκτελείται μία φορά, όσα αρχεία τεστ κι αν το κάνουν import, και πριν δημιουργηθεί ο πρώτος driver, που είναι η στιγμή που ο adapter διαβάζει τις επιλογές του.

</TabItem>
<TabItem value="python" label="Python">

Περάστε τις επιλογές trace στη γραμμή εντολών του CI. Ο ορισμός granularity ή policy ενεργοποιεί από μόνος του το trace mode:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Τα traces γράφονται σε φάκελο `test-results/` δίπλα στα αρχεία των τεστ. Ένα τεστ που περνά δεν γράφει τίποτα, οπότε μια επιτυχημένη εκτέλεση δεν αφήνει τίποτα για ανέβασμα. Ανεβάστε τους φακέλους ως build artifact. Στο GitHub Actions:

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

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

Ο [trace player](/docs/devtools/trace-player) εμφανίζει κάθε τεστ με το αποτέλεσμά του, με τις αποτυχίες πρώτες. Έχει τις ίδιες καρτέλες με το dashboard, καθώς και DOM time-travel, την καρτέλα **A11y** και το element overlay, που αντιγράφουν έναν λειτουργικό locator για οποιοδήποτε στοιχείο άγγιξε το τεστ, και ένα filmstrip της εκτέλεσης στο οποίο μπορείτε να μετακινηθείτε. Για να ανοίξετε ένα trace χωρίς να εγκαταστήσετε τίποτα, σύρετε τον φάκελο στο [trace.webdriver.io](https://trace.webdriver.io)· το αρχείο διαβάζεται στην καρτέλα του browser σας και δεν ανεβαίνει πουθενά.

Τα traces αποκρύπτουν από προεπιλογή τα πεδία κωδικών πρόσβασης και τα headers `Authorization`, `Cookie` και `Set-Cookie`. Προσθέστε [secrets](/docs/devtools/dashboard#secret-redaction) για άλλες τιμές, όπως API tokens, πριν μοιραστείτε ένα trace: την επιλογή `secrets` σε JavaScript, `--devtools-secret-env <NAME>` στο pytest.

## Αποσφαλμάτωση ασταθούς (flaky) τεστ {#debug-a-flaky-test}

Ένα flaky τεστ αποτυγχάνει σε μία εκτέλεση και περνά στην επόμενη. Συγκρίνετε τις δύο εκτελέσεις αντί να διαβάζετε δύο logs δίπλα-δίπλα.

Στο μηχάνημά σας, περάστε τον δείκτη πάνω από τη γραμμή του αποτυχημένου τεστ και κάντε κλικ στο εικονίδιο bug-and-play δίπλα στο ▶. Το [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) κρατά την αποτυχημένη εκτέλεση, εκτελεί ξανά το τεστ και ανοίγει την καρτέλα **Compare** με τις δύο εκτελέσεις ευθυγραμμισμένες εντολή προς εντολή, μαζί με την κονσόλα και το δίκτυό τους. Η πρώτη εντολή στην οποία διαφέρουν επισημαίνεται. Αυτό λειτουργεί εξίσου για JavaScript και Python.

Στο CI, επαναλάβετε τα αποτυχημένα τεστ και κρατήστε το trace κάθε τεστ που χρειάστηκε επανάληψη:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Αλλάξτε το policy στο `test/devtools.js` από την προηγούμενη ενότητα:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Στη συνέχεια εκτελέστε το Mocha με επαναλήψεις:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Κάθε προσπάθεια γράφει τον δικό της φάκελο, με την κατάληξη `-retry1` στην επανάληψη, ώστε να μπορείτε να ανοίξετε την αποτυχημένη προσπάθεια δίπλα σε αυτή που πέρασε. Η διατήρηση με επίγνωση των επαναλήψεων έχει επαληθευτεί με το Mocha· τα υπόλοιπα policies αναφέρονται στην ενότητα [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

Ο adapter της Python δεν γνωρίζει ποια προσπάθεια ενός τεστ καταγράφει, οπότε τα policies με επίγνωση επαναλήψεων συμπεριφέρονται όπως το `retain-on-failure`: ένα τεστ που απέτυχε και μετά πέρασε σε επανάληψη δεν διατηρείται. Για να εντοπίσετε ένα flaky τεστ στο CI, κρατήστε το trace κάθε τεστ στις εκτελέσεις όπου το αναζητάτε:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Παράδοση μιας αποτυχίας σε coding agent {#hand-a-failure-to-a-coding-agent}

Κάθε trace περιέχει το `transcript.md`, μια σύνοψη σε Markdown των εντολών του τεστ με τους selectors, τις τιμές και τα σφάλματά τους. Κατευθύνετε τον agent σας στο trace του αποτυχημένου τεστ και ζητήστε του να διαβάσει πρώτα το `transcript.md`, ή κάντε κλικ στο **Copy** στην καρτέλα **Transcript** του player για να επικολλήσετε το transcript και τα σφάλματα της αποτυχίας σε μια συνομιλία.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). Ο adapter δεν βρήκε το Chrome για να ανοίξει το παράθυρο του dashboard. Η εκτέλεση συνεχίζεται· ανοίξτε το URL που εμφανίζεται σε οποιονδήποτε browser.

**Το παράθυρο του dashboard προσπαθεί να ανοίξει στο CI.** Χρησιμοποιήστε το trace mode στο CI όπως φαίνεται παραπάνω. Για να κρατήσετε το live mode χωρίς παράθυρο, ορίστε `openUi: false` στο `DevTools.configure()` (JavaScript) ή `DEVTOOLS_OPEN=0` (Python).

**Μια εκτέλεση Python δεν καταγράφει τίποτα.** Η καταγραφή ενεργοποιείται ρητά: περάστε `--devtools` ή `--devtools-trace`, ή ορίστε `devtools = true` στη ρύθμιση του pytest. Ελέγξτε ότι το Node.js βρίσκεται στο `PATH`, αφού το backend χρειάζεται και στο trace mode, και εκτελέστε `selenium-devtools backend-path` για να δείτε αν το backend είναι εγκατεστημένο.

**Εμφανίζονται δύο γραμμές για ένα τεστ.** Τα `DevTools.startTest()` και `DevTools.endTest()` προορίζονται μόνο για απλά scripts. Σε Mocha, Jest ή Cucumber ο adapter γνωρίζει ήδη πού ξεκινά και πού τελειώνει κάθε τεστ· αφαιρέστε τις κλήσεις.

## Επόμενα βήματα {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): όλες οι επιλογές για JavaScript και Python, και οι ρυθμίσεις για Jest, Cucumber και απλό script.
- [Trace Mode](/docs/devtools/wdio/trace-mode): τι περιέχει ένα trace και πώς λειτουργούν το granularity και η διατήρηση.
- [Trace Player](/docs/devtools/trace-player): οι καρτέλες του player, οι συντομεύσεις πληκτρολογίου και οι σύνδεσμοι κοινής χρήσης.
- [Mobile Testing](/docs/devtools/mobile): αποσφαλμάτωση τεστ Appium σε Android και iOS.
- [Allure Integration](/docs/devtools/allure): επισύναψη traces σε αναφορά Allure.