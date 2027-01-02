---
id: getting-started
title: Ξεκινώντας
description: "Εγκαταστήστε το WebdriverIO DevTools και εκτελέστε το πρώτο σας test σε live mode ή trace mode για να αναπαράγετε το DOM, τα screenshots, το δίκτυο και την έξοδο της κονσόλας."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Το WebdriverIO DevTools προσφέρει στα end-to-end browser tests σας ένα περιβάλλον developer tools για την εκτέλεση, την αποσφαλμάτωση και την επιθεώρηση του automation — αναπαραγωγή DOM, screenshots ανά εντολή, καταγραφή δικτύου και κονσόλας, καθώς και screencasts των sessions. Λειτουργεί σε δύο modes. Το **Live mode** ανοίγει ένα διαδραστικό [dashboard](/docs/devtools/dashboard) σε ένα παράθυρο του browser ενώ εκτελούνται τα tests σας, ώστε να μπορείτε να τα παρακολουθείτε και να τα επανεκτελείτε σε πραγματικό χρόνο. Το **Trace mode** παρακάμπτει το UI και δημιουργεί ένα φορητό, offline [trace artifact](/docs/devtools/wdio/trace-mode) (`trace.zip`) που μπορείτε να ανοίξετε αργότερα στον player `show-trace` — ιδανικό για CI. Αυτή η σελίδα σας βάζει γρήγορα σε live mode· το trace mode απέχει μόλις μία επιλογή.

## Εγκατάσταση & πρώτη εκτέλεση {#install--first-run}

Επιλέξτε τον adapter σας, εγκαταστήστε τον και προσθέστε την ελάχιστη διασύνδεση παρακάτω. Εκτελέστε τα tests σας όπως συνήθως — το DevTools dashboard ανοίγει αυτόματα σε ένα νέο παράθυρο του browser.

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

Εγκαταστήστε το service:

```sh
npm install @wdio/devtools-service --save-dev
```

Προσθέστε το στο config του test runner σας:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

Εκτελέστε τα WebdriverIO tests σας κανονικά — το DevTools UI ανοίγει αυτόματα και η οπτικοποίηση των tests ξεκινά αμέσως.

</TabItem>
<TabItem value="selenium">

Λειτουργεί με Mocha, Jest, Cucumber ή ένα απλό script `node` — το plugin εντοπίζει αυτόματα τον runner. Εγκαταστήστε το:

```bash
npm install @wdio/selenium-devtools
```

Προσθέστε ένα μόνο import και μία κλήση `configure` στην αρχή του αρχείου test σας (εμφανίζεται το Mocha):

```js
// tests/example.test.js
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

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

Εκτελέστε το — το DevTools UI ανοίγει σε ένα νέο παράθυρο Chrome:

```bash
mocha --timeout 60000 tests/example.test.js
```

Δείτε τη [σελίδα του Selenium](/docs/devtools/selenium) για τις ρυθμίσεις με Jest, Cucumber και απλό Node.

</TabItem>
<TabItem value="nightwatch">

Εγκαταστήστε τον adapter:

```bash
npm install @wdio/nightwatch-devtools
```

Συνδέστε τον στο config του Nightwatch μέσω των `globals` — δεν απαιτούνται αλλαγές στα αρχεία test:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Απαιτείται για την καταγραφή των network requests
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Εκτελέστε τα tests σας κανονικά — το DevTools UI ανοίγει αυτόματα:

```bash
nightwatch
```

Δείτε τη [σελίδα του Nightwatch](/docs/devtools/nightwatch) για τη ρύθμιση με Cucumber/BDD.

</TabItem>
<TabItem value="python">

Απαιτεί Python 3.10+, `selenium>=4.44` και Node.js 22.23.4+, 24.22.1+ ή 26.15.1+ στο `PATH` (το backend του dashboard είναι εφαρμογή Node). Εγκαταστήστε τον adapter και στη συνέχεια, μία φορά, το backend:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

Με το pytest δεν χρειάζεται να προσθέσετε τίποτα στα αρχεία test σας. Ενεργοποιήστε την καταγραφή με ένα flag:

```bash
pytest --devtools tests/          # live dashboard
pytest --devtools-trace tests/    # δημιουργία trace archive αντί αυτού
```

Δείτε τις καρτέλες Python στη [σελίδα του Selenium](/docs/devtools/selenium) για απλά scripts, επιλογές ini και μεταβλητές περιβάλλοντος.

</TabItem>
</Tabs>

## Επόμενα βήματα {#next-steps}

- **Αποσφαλμάτωση ενός test που αποτυγχάνει**: οδηγοί βήμα προς βήμα για [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) και [Nightwatch](/docs/devtools/debug-nightwatch-tests), στον υπολογιστή σας και στο CI.
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** — ορίστε `mode: 'trace'` για να παρακάμψετε το UI και να δημιουργήσετε ένα φορητό, offline trace artifact για CI.
- **[Αναφορά ρυθμίσεων](/docs/devtools/reference)**: όλες οι επιλογές σε όλους τους adapters.
- **[Mobile Testing](/docs/devtools/mobile)**: καταγραφή Appium sessions.
- **Frameworks** — πλήρεις οδηγοί ανά adapter: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch).