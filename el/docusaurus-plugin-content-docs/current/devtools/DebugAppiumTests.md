---
id: debug-appium-tests
title: Αποσφαλμάτωση τεστ Appium
description: "Καταγράψτε την εκτέλεση ενός τεστ Appium βήμα προς βήμα, με στιγμιότυπο οθόνης και το δέντρο στοιχείων της εφαρμογής μετά από κάθε βήμα που αλλάζει την οθόνη, και αναπαράγετέ την αφού αποτύχει, σε Android και iOS, στον υπολογιστή σας και στο CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Ένα τεστ Appium που αποτυγχάνει σας δίνει ένα σφάλμα, όπως ένα `NoSuchElementError` ή μια αναμονή που έληξε, αλλά όχι τι έδειχνε η οθόνη ή ποια στοιχεία υπήρχαν σε αυτήν εκείνη τη στιγμή. Το [WebdriverIO DevTools](/docs/devtools) καταγράφει την εκτέλεση ενός τεστ Appium βήμα προς βήμα: κάθε εντολή με τα ορίσματα και το αποτέλεσμά της και, μετά από κάθε εντολή που μπορεί να αλλάξει την οθόνη (ένα πάτημα, πληκτρολόγηση, ένα σύρσιμο), ένα στιγμιότυπο οθόνης και, σε μια native εφαρμογή, το δέντρο στοιχείων που είχε η εφαρμογή σε εκείνο το σημείο. Αναπαράγετε την καταγραφή μετά την εκτέλεση, ώστε να δείτε γιατί απέτυχε ένα τεστ χωρίς να το εκτελέσετε ξανά. Λειτουργεί με WebdriverIO, Selenium (JavaScript), Nightwatch και Python με τον Appium client, σε Android και iOS, για native εφαρμογές, υβριδικές εφαρμογές και mobile browsers. Εκτελείται στον υπολογιστή σας και στο CI σας, και η καταγραφή είναι ένα αρχείο που κρατάτε.

## Τι περιέχει μια καταγραφή {#what-a-recording-contains}

| Συνεδρία | Κάθε βήμα περιέχει |
| --- | --- |
| **Native εφαρμογή** | την εντολή, το στιγμιότυπο οθόνης της, και το δέντρο στοιχείων και το δέντρο προσβασιμότητας που διαβάζονται από το page source της εφαρμογής |
| **Mobile browser** (Chrome σε Android, Safari σε iOS) | την εντολή, το στιγμιότυπο οθόνης της, το DOM της σελίδας, την κονσόλα και τα αιτήματα δικτύου |
| **Υβριδική εφαρμογή** | τα native βήματα ως εφαρμογή. Στο WebdriverIO, τα βήματα webview ως σελίδα, χωρίς δεδομένα στοιχείων ανά βήμα· οι υπόλοιποι adapters καταγράφουν τα βήματα webview ως native |

Μια native εφαρμογή δεν έχει DOM ή κονσόλα, και το Appium δεν παρέχει συμβάντα δικτύου. Για να εμφανίσετε τα αιτήματα μιας native εφαρμογής Android, προσθέστε το plugin appium-interceptor όπως περιγράφεται στο [Native app network](/docs/devtools/mobile#native-app-network). Η σελίδα [Mobile Testing](/docs/devtools/mobile) περιέχει την πλήρη λίστα με ό,τι καταγράφει κάθε adapter.

## Ρύθμιση του DevTools {#set-up-devtools}

Η παρακάτω ρύθμιση καταγράφει σε **trace mode**: γράφει ένα αναπαραγώγιμο trace ανά τεστ και κρατά μόνο τα τεστ που απέτυχαν (το Nightwatch γράφει ένα ανά συνεδρία και τα κρατά όλα). Στο trace mode τα native βήματα αποκτούν το δέντρο στοιχείων τους. Ξεκινήστε το Appium όπως συνήθως· τα παραδείγματα υποθέτουν ότι ακούει στο `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

Το `'wdio:enforceWebDriverClassic': true` χρειάζεται επειδή η υποστήριξη BiDi του Appium δεν υλοποιεί κάθε εντολή που χρησιμοποιεί το DevTools. Όλες οι επιλογές βρίσκονται στη σελίδα [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Ρυθμίστε τον adapter σε ένα module που εισάγουν τα αρχεία των τεστ σας πριν δημιουργήσουν έναν driver:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Τα Mocha, Jest και Cucumber λειτουργούν χωρίς επιπλέον ρύθμιση. Όλες οι επιλογές βρίσκονται στη σελίδα [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Ορίστε `browserName: null` για μια native εφαρμογή, διαφορετικά το Nightwatch συμπληρώνει Firefox. Αυτό γράφει ένα trace ανά συνεδρία· τα traces ανά τεστ και η διατήρηση περιγράφονται στο [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests). Όλες οι επιλογές βρίσκονται στη σελίδα [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Με το pytest δεν χρειάζεται να προσθέσετε τίποτα στα αρχεία των τεστ σας. Ένα συνηθισμένο τεστ Appium:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Οι επιλογές του trace δίνονται στη γραμμή εντολών στην επόμενη ενότητα. Ο adapter χρειάζεται Python 3.10+ και Node.js στο `PATH` για τον trace writer. Όλες οι επιλογές βρίσκονται στη σελίδα [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Για iOS, χρησιμοποιήστε `'appium:automationName': 'XCUITest'` και το `.app` ή το bundle id της εφαρμογής σας. Η ρύθμιση συσκευής, οι εκδόσεις των drivers και το Appium 3 ή 4 καλύπτονται στις [Προαπαιτούμενες ενέργειες](/docs/devtools/mobile#prerequisites).

## Αναπαραγωγή ενός αποτυχημένου τεστ Appium βήμα προς βήμα {#replay-a-failed-appium-test-step-by-step}

Εκτελέστε το τεστ που αποτυγχάνει:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

Το trace κάθε αποτυχημένου τεστ γράφεται σε έναν φάκελο `test-results/`: δίπλα στο config του WebdriverIO (ή μέσα στο `outputDir` αν έχετε ορίσει ένα), και δίπλα στα αρχεία των τεστ για τους υπόλοιπους adapters. Με τα παραπάνω παραδείγματα, ανοίξτε το στον trace player από τον ριζικό φάκελο του project:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Ο player εμφανίζει την καταγραφή μέσα σε πλαίσιο της συσκευής στην οποία εκτελέστηκε:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Στη συνέχεια:

1. Επιλέξτε το αποτυχημένο τεστ. Οι εντολές Appium του εμφανίζονται από κάτω με τη σειρά που εκτελέστηκαν, και αυτή που απέτυχε είναι επισημασμένη.
2. Περιηγηθείτε στις εντολές βήμα προς βήμα, ή σύρετε κατά μήκος του χρονολογίου κάτω από την οθόνη. Η οθόνη δείχνει το στιγμιότυπο που λήφθηκε μετά την επιλεγμένη εντολή. Οι αναγνώσεις, οι αναμονές και οι αναζητήσεις στοιχείων δεν κάνουν δική τους λήψη: δείχνουν αυτή της τελευταίας εντολής που μπορούσε να αλλάξει την οθόνη. Επομένως, μια αναμονή που έληξε δείχνει την εφαρμογή όπως ήταν όταν ξεκίνησε η αναμονή, όχι όταν εγκατέλειψε.
3. Χρησιμοποιήστε τα πάνελ στη δεξιά άκρη για να βρείτε την αιτία:

| Θέλετε να μάθετε | Κοιτάξτε |
| --- | --- |
| Το σφάλμα και τη γραμμή που το προκάλεσε | **Errors**, και μετά **Source** για να δείτε τον κώδικα του τεστ |
| Αν το στοιχείο που αναζητούσατε ήταν στην οθόνη, και με ποιο id ή label | **A11y**, το δέντρο στοιχείων της εφαρμογής στην επιλεγμένη εντολή |
| Με ποια ορίσματα κλήθηκε η εντολή και τι επέστρεψε | **Log** |
| Ποια αιτήματα έκανε η εφαρμογή (mobile browser, ή native εφαρμογή Android με appium-interceptor) | **Network** |

Ένας selector που αποτυγχάνει με "element not found" ενώ το στιγμιότυπο δείχνει το στοιχείο συνήθως σημαίνει ότι το id, το label ή το κείμενο του στοιχείου διαφέρει από τον selector· η καρτέλα **A11y** δείχνει τι πραγματικά εκθέτει η εφαρμογή. Οι locators εκεί εμφανίζονται στη μορφή του Appium, όπως `android=new UiSelector()…` ή `-ios predicate string:…`.

Για να ανοίξετε ένα trace χωρίς να εγκαταστήσετε τίποτα, σύρετε τον φάκελο στο [trace.webdriver.io](https://trace.webdriver.io)· το αρχείο διαβάζεται στην καρτέλα του browser σας και δεν ανεβαίνει πουθενά.

## Αναπαραγωγή ενός τεστ που αποτυγχάνει μόνο στο CI {#replay-a-test-that-fails-only-in-ci}

Η ίδια ρύθμιση λειτουργεί στο CI, όπου δεν μπορεί να ανοίξει κανένα παράθυρο. Ανεβάστε τους φακέλους `test-results/` ως build artifact και ανοίξτε τους όπως παραπάνω· με το `retain-on-failure`, μια επιτυχημένη εκτέλεση δεν αφήνει τίποτα για ανέβασμα. Στο GitHub Actions:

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

Προσθέστε [secrets](/docs/devtools/dashboard#secret-redaction) για κωδικούς πρόσβασης, API tokens και άλλες τιμές πριν μοιραστείτε ένα trace.

## Αποσφαλμάτωση ενός ασταθούς (flaky) τεστ Appium {#debug-a-flaky-appium-test}

Ένα flaky τεστ αποτυγχάνει σε μία εκτέλεση και περνά στην επόμενη, συχνά επειδή ένα στοιχείο δεν ήταν ακόμη στην οθόνη, ένα animation εκτελούνταν ακόμη ή το πληκτρολόγιο κάλυπτε τον στόχο. Κρατήστε την αποτυχημένη προσπάθεια δίπλα σε μία που πέτυχε και συγκρίνετε τα βήματά τους.

Με WebdriverIO ή Selenium υπό Mocha, επαναλάβετε τα αποτυχημένα τεστ μία φορά και αλλάξτε την πολιτική ώστε να κρατά κάθε τεστ που χρειάστηκε επανάληψη:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Κάθε προσπάθεια γράφει τον δικό της φάκελο, με την κατάληξη `-retry1` στην επανάληψη. Ανοίξτε και τους δύο και βρείτε το πρώτο βήμα όπου τα στιγμιότυπα ή το δέντρο στοιχείων διαφέρουν. Οι adapters της Python και του Nightwatch δεν γνωρίζουν ποια προσπάθεια καταγράφουν, οπότε κρατήστε κάθε trace στις εκτελέσεις όπου κυνηγάτε την αστάθεια: `--devtools-trace-policy on` με το pytest. Η παραπάνω ρύθμιση του Nightwatch ήδη κρατά κάθε trace.

## Παρακολούθηση μιας εκτέλεσης σε πραγματικό χρόνο {#watch-a-run-live}

Παραλείψτε το `mode: 'trace'` (ή τις επιλογές `--devtools-trace-*` με το pytest, και δώστε `--devtools` αντί αυτών) για να ανοίξει το dashboard του DevTools ενώ εκτελείται το τεστ. Δείχνει κάθε εντολή και το στιγμιότυπό της τη στιγμή που συμβαίνει. Το δέντρο στοιχείων ανά βήμα καταγράφεται μόνο σε trace mode.

## Παράδοση μιας αποτυχίας σε έναν coding agent {#hand-a-failure-to-a-coding-agent}

Κάθε trace περιέχει το `transcript.md`, μια σύνοψη σε Markdown των εντολών του τεστ με τους selectors, τις τιμές και τα σφάλματά τους. Κατευθύνετε τον agent σας στο trace του αποτυχημένου τεστ και ζητήστε του να διαβάσει πρώτα το `transcript.md`, ή κάντε κλικ στο **Copy** στην καρτέλα **Transcript** του player. Η σελίδα [AI Agents](/docs/ai-agents) καλύπτει την υπόλοιπη ρύθμιση.

## Επόμενα βήματα {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): τι καταγράφει κάθε adapter σε Android και iOS, το δίκτυο των native εφαρμογών και τα εκτελέσιμα mobile παραδείγματα.
- [Trace Mode](/docs/devtools/wdio/trace-mode): κάθε επιλογή του trace, συμπεριλαμβανομένων της λεπτομέρειας (granularity) και της διατήρησης.
- [Trace Player](/docs/devtools/trace-player): οι καρτέλες του player, οι συντομεύσεις πληκτρολογίου και οι κοινοποιήσιμοι σύνδεσμοι.