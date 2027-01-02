---
id: cloud-providers
title: Πάροχοι Cloud
description: "Εκτελέστε συνεδρίες browser και mobile του WebdriverIO MCP σε cloud device farms, συμπεριλαμβανομένων διαπιστευτηρίων, ανεβάσματος εφαρμογών, tunnels και αναφορών."
---

Ο WebdriverIO MCP server υποστηρίζει εγγενώς την εκτέλεση συνεδριών αυτοματοποίησης browser και κινητών συσκευών σε cloud device farms. Δεν απαιτούνται τοπικοί drivers, emulators ή simulators. Υποστηρίζονται πέντε πάροχοι cloud:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (browsers) και [App Automate](https://www.browserstack.com/app-automate) (εφαρμογές κινητών)
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) cloud πραγματικών συσκευών και εικονικοί browsers
- **TestMu AI (πρώην LambdaTest)** — [TestMu AI](https://www.testmuai.com) cloud πραγματικών συσκευών και browsers
- **TestingBot** — [TestingBot](https://testingbot.com) cloud πραγματικών συσκευών και browser grid
- **Digital.ai Testing** — συνεδρίες browser και κινητών στον δικό σας Digital.ai cloud host

Και οι πέντε πάροχοι ακολουθούν την ίδια ροή εργασίας: ορίζετε διαπιστευτήρια, προαιρετικά ανεβάζετε μια εφαρμογή κινητού και έπειτα καλείτε το `start_session` με το όνομα του παρόχου. Οι διαφορές, όπως η υποστήριξη tunnel και οι ετικέτες αναφορών, παρατίθενται στην ενότητα Σημειώσεις ανά Πάροχο. Για οποιοδήποτε άλλο W3C WebDriver endpoint, δείτε την ενότητα [Εξωτερικός Πάροχος](#external-provider).

## Προαπαιτούμενα {#prerequisites}

Ορίστε τα διαπιστευτήριά σας ως μεταβλητές περιβάλλοντος πριν ξεκινήσετε τον MCP server:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| Πάροχος      | Μεταβλητή Username           | Μεταβλητή Access Key      | Πού θα τα βρείτε                                                   |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [Ρυθμίσεις λογαριασμού](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [Ρυθμίσεις χρήστη](https://app.saucelabs.com/user-settings)        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [Ρυθμίσεις λογαριασμού](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [Ρυθμίσεις λογαριασμού](https://testingbot.com/membership)         |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    | Ο λογαριασμός σας στο Digital.ai Testing                           |

## Αυτοματοποίηση Browser {#browser-automation}

Εκτελέστε μια συνεδρία browser σε οποιονδήποτε πάροχο cloud ορίζοντας το `provider` στο `start_session`:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

Όλοι οι πάροχοι υποστηρίζουν τις τιμές `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Αν παραλείψετε τα `os` / `osVersion`, ο πάροχος χρησιμοποιεί λογικές προεπιλογές (συνήθως την πιο πρόσφατη έκδοση Linux για συνεδρίες browser).

### Τιμές λειτουργικού συστήματος {#operating-system-values}

Τα `os` και `osVersion` μεταβιβάζονται στον πάροχο αμετάβλητα, επομένως χρησιμοποιήστε τα ονόματα που χρησιμοποιούν το API και η τεκμηρίωση του συγκεκριμένου παρόχου. Οι τιμές είναι εγγενείς του κάθε παρόχου και δεν κανονικοποιούνται μεταξύ παρόχων:

| Πάροχος      | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | Χρησιμοποιήστε τα ονόματα που εμφανίζει το Digital.ai cloud σας | `os: "Windows"`, `osVersion: "11"` |

Το BrowserStack στέλνει τα `os` και `osVersion` ως ξεχωριστά capabilities. Τα Sauce Labs, TestMu, TestingBot και Digital.ai τα ενώνουν με ένα κενό σε ένα ενιαίο όνομα πλατφόρμας, έτσι τα `macOS` και `15` γίνονται `macOS 15`. Ένα κενό `osVersion` παραλείπεται.

### Περιοχές Sauce Labs {#sauce-labs-regions}

Το Sauce Labs υποστηρίζει πολλές περιοχές data center. Ορίστε την παράμετρο `region` στο `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Υποστηριζόμενες τιμές: `"us-west-1"`, `"eu-central-1"` (προεπιλογή), `"apac-southeast-1"`.

## Αυτοματοποίηση Εφαρμογών Κινητών {#mobile-app-automation}

Η ροή εργασίας για κινητά έχει τρία βήματα, ίδια για όλους τους παρόχους:

### Βήμα 1: Ανεβάστε την εφαρμογή σας {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Κάθε κλήση επιστρέφει μια αναφορά εφαρμογής που θα χρησιμοποιήσετε στο `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: το `tb://…` `app_url` που επιστρέφεται από το ανέβασμα, χρησιμοποιείται αυτούσιο
- Digital.ai: `cloud:<name>`

Μπορείτε προαιρετικά να ορίσετε ένα `customId` για σταθερές αναφορές μεταξύ διαφορετικών ανεβασμάτων:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Για το Sauce Labs, προσθέστε το `region` ώστε να αντιστοιχεί στην περιοχή αποθήκευσής σας (προεπιλογή `"eu-central-1"`).

### Βήμα 2: Εμφανίστε τις διαθέσιμες εφαρμογές {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Προαιρετικές παράμετροι για όλους τους παρόχους:
- `sortBy`: `"app_name"` ή `"uploaded_at"` (προεπιλογή)
- `limit`: μέγιστος αριθμός αποτελεσμάτων (προεπιλογή 20)

Το BrowserStack υποστηρίζει επίσης το `organizationWide: true` για την εμφάνιση όλων των ανεβασμάτων του οργανισμού. Το Sauce Labs δέχεται το `region`.

### Βήμα 3: Ξεκινήστε τη συνεδρία {#step-3-start-the-session}

Χρησιμοποιήστε την αναφορά εφαρμογής από το `upload_app` ή ένα `customId`:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## Τοπικό Tunnel {#local-tunnel}

Τα BrowserStack, Sauce Labs, TestMu και TestingBot υποστηρίζουν τοπικό tunnel, ώστε οι συνεδρίες cloud να έχουν πρόσβαση σε servers στο μηχάνημά σας (localhost, περιβάλλοντα staging, εσωτερικές υπηρεσίες). Το Digital.ai δεν υποστηρίζει tunnel, και το `tunnel` δεν έχει καμία επίδραση με `provider: "digitalai"` ή `provider: "external"`.

Ο MCP server χρησιμοποιεί μια **ενιαία παράμετρο `tunnel`** που λειτουργεί με τον ίδιο τρόπο σε όλους τους παρόχους:

### Αυτόματα διαχειριζόμενο tunnel (συνιστάται) {#auto-managed-tunnel-recommended}

Ο MCP server ξεκινά και σταματά το tunnel αυτόματα:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Πριν από την πρώτη σας συνεδρία με `tunnel: true`, ο MCP server αναλαμβάνει τη λήψη και την εκκίνηση του tunnel binary. Αν θέλετε να επαληθεύσετε τη ρύθμιση χειροκίνητα, διαβάστε το resource local-binary του παρόχου:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Το tunnel σταματά αυτόματα όταν κλείνετε τη συνεδρία.

### Εξωτερικό tunnel {#external-tunnel}

Αν εκτελείτε ήδη το tunnel σε ξεχωριστή διεργασία:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

Το `"external"` ενημερώνει τον MCP server ότι ένα tunnel εκτελείται ήδη· ορίζει τα κατάλληλα capability flags αλλά δεν ξεκινά ούτε σταματά καμία διεργασία. Ορίστε το `tunnelName` ώστε να αντιστοιχεί στο tunnel που εκτελείται.

### Χειροκίνητη ρύθμιση tunnel {#manual-tunnel-setup}

Αν προτιμάτε να εκτελείτε το tunnel χειροκίνητα, διαβάστε τις οδηγίες ρύθμισης από το MCP resource για τον πάροχο και την πλατφόρμα σας. Για παράδειγμα:

```text
// Διαβάστε τις οδηγίες ρύθμισης (από τον AI client σας)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Κάθε resource επιστρέφει το URL λήψης, εντολές ανά πλατφόρμα και οδηγίες για εκτέλεση ως daemon.

## Αναφορές {#reporting}

Επισημάνετε τις συνεδρίες με ετικέτες project, build και session για το dashboard του παρόχου. Αυτό λειτουργεί με τον ίδιο τρόπο στα BrowserStack, Sauce Labs, TestMu και TestingBot. Το Digital.ai χρησιμοποιεί την ετικέτα session, ή την ετικέτα project όταν δεν έχει οριστεί καμία, ως όνομα του test· το `build` δεν αποστέλλεται.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

Οι συνεδρίες εμφανίζονται στο dashboard του παρόχου κάτω από το καθορισμένο project και build:
- BrowserStack: [Automate dashboard](https://automate.browserstack.com)
- Sauce Labs: [Αποτελέσματα tests](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Automation dashboard](https://automation.lambdatest.com)
- TestingBot: [Αποτελέσματα tests](https://testingbot.com/members)

## Σημειώσεις ανά Πάροχο {#provider-specific-notes}

### BrowserStack {#browserstack}

- Συνεδρίες browser: το `os` δέχεται `"Windows"` ή `"OS X"`. Εκδόσεις Windows: `"10"`, `"11"`. Εκδόσεις macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API διαχείρισης εφαρμογών: το `organizationWide: true` στο `list_apps` εμφανίζει όλα τα ανεβάσματα της ομάδας.

### Sauce Labs {#sauce-labs}

- **Οι περιοχές έχουν σημασία.** Η προεπιλεγμένη περιοχή είναι η `eu-central-1`. Αν ο λογαριασμός σας βρίσκεται σε διαφορετική περιοχή, ορίστε το `region` στα `start_session`, `list_apps` και `upload_app` ώστε να αντιστοιχεί.
- Οι συνεδρίες κινητών υποστηρίζουν το `automationName` (`"XCUITest"` ή `"UiAutomator2"`)· οι προεπιλογές είναι λογικές ανά πλατφόρμα.
- Το `SAUCE_REGION` αλλάζει μόνο την περιοχή στην εντολή εκκίνησης που επιστρέφεται από το `wdio://saucelabs/local-binary` (προεπιλογή `eu-central-1`). Δεν ορίζει την περιοχή για το `start_session`· για αυτό, περάστε το `region`.
- Το Sauce Connect tunnel διαχειρίζεται αυτόματα μέσω του npm πακέτου `saucelabs`. Δεν απαιτείται εξωτερικό binary για το `tunnel: true`.

### TestMu {#testmu}

- Το όνομα παρόχου είναι `"testmu"` στα `start_session`, `list_apps` και `upload_app`.
- Οι συνεδρίες browser συνδέονται στο `hub.lambdatest.com`· οι συνεδρίες κινητών συνδέονται στο `mobile-hub.lambdatest.com`· αυτό γίνεται αυτόματα.
- Το tunnel διαχειρίζεται αυτόματα μέσω του npm πακέτου `@lambdatest/node-tunnel`.
- Η διαχείριση εφαρμογών κινητών ανακτά εφαρμογές Android και iOS μέσω ξεχωριστών κλήσεων API και στη συνέχεια συγχωνεύει τα αποτελέσματα.

### TestingBot {#testingbot}

- Το όνομα παρόχου είναι `"testingbot"` στα `start_session`, `list_apps` και `upload_app`.
- Οι συνεδρίες browser και κινητών συνδέονται και οι δύο στο `hub.testingbot.com` στη θύρα 443 (γίνεται αυτόματα).
- Τα διαπιστευτήρια χρησιμοποιούν τα `TESTINGBOT_KEY` και `TESTINGBOT_SECRET` (όχι ζεύγος username/access-key όπως οι άλλοι πάροχοι).
- Το tunnel διαχειρίζεται αυτόματα μέσω του npm πακέτου `testingbot-tunnel-launcher` (απαιτεί Java 11+).
- Δεν υπάρχει παράμετρος περιοχής — το hub του TestingBot είναι παγκόσμιο.
- Υποστηρίζεται η λειτουργία mobile browser/emulator: ορίστε `platform: "android"` ή `"ios"` με ένα όνομα `browser` (π.χ. `"chrome"`) αντί για `app`.

### Digital.ai {#digitalai}

- **Host.** Το `DIGITALAI_CLOUD_URL` είναι ο cloud host σας. Το scheme, ένα τελικό `/wd/hub` και οι τελικές κάθετοι αφαιρούνται, οπότε λειτουργούν τόσο το `https://cloud.example.com` όσο και το `cloud.example.com`. Οι συνεδρίες συνδέονται στο `https://<host>/wd/hub` στη θύρα 443.
- **Διαπιστευτήρια.** Οι συνεδρίες στέλνουν το `DIGITALAI_ACCESS_KEY` ως access key capability. Τα `list_apps` και `upload_app` το στέλνουν ως Bearer token.
- **Συνεδρίες browser.** Τα capabilities είναι επίπεδα: `digitalai:accessKey`, `browserName` και `digitalai:osName`. Το `edge` αποστέλλεται ως `MicrosoftEdge`. Το `digitalai:osName` ενώνει τα `os` και `osVersion`, έτσι το `os: "Windows"` με `osVersion: "11"` γίνεται `Windows 11`. Το `digitalai:testName` προέρχεται από το `reporting.session`, με εναλλακτική το `reporting.project`.
- **Συνεδρίες κινητών.** Τα capabilities του Digital.ai είναι ένθετα κάτω από το `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Ο πάροχος ορίζει τα `platformName`, `appium:automationName` (`XCUITest` για iOS, `UiAutomator2` για Android, εκτός αν περάσετε `automationName`) και `appium:newCommandTimeout` (300 από προεπιλογή). Η έκδοση του Appium ορίζεται στο project του Digital.ai, όχι στο `start_session`.
- **Συσκευές.** Περάστε το `deviceQuery` για να στοχεύσετε μια συσκευή. Χωρίς αυτό, ο πάροχος δημιουργεί ένα query από τα `platformVersion` και `deviceName`, για παράδειγμα `@os='android' and @version='14' and @name='Pixel 7'`. Αν δεν υπάρχει κανένα από τα δύο, δεν αποστέλλεται query. Από προεπιλογή γίνεται αντιστοίχιση με πραγματικές συσκευές· το `deviceQuery: "@emulator='true'"` επιλέγει emulator.
- **Εφαρμογές.** Περάστε `app: "cloud:<name>"` από το `upload_app` ή το `list_apps`. Με ορισμένο το `browser` σε πλατφόρμα κινητού, η συνεδρία εκτελείται σε λειτουργία mobile browser και δεν απαιτείται εφαρμογή.
- **Εφαρμογές και λίστα.** Τα `list_apps` και `upload_app` υποστηρίζουν `provider: "digitalai"`. Τα `organizationWide` και `region` δεν ισχύουν.
- **Χωρίς tunnel.** Το `tunnel` δεν έχει καμία επίδραση με το Digital.ai.
- **Αναφορές.** Κατά το κλείσιμο, ο πάροχος επισημαίνει το test ως Passed ή Failed στο cloud. Αν το Digital.ai επιστρέψει URL αναφοράς, το `start_session` το εμφανίζει ως `Report: <url>`.
- **Κλείσιμο.** Οι συνεδρίες δεν αποσυνδέονται ποτέ αυτόματα· το `close_session` τις τερματίζει.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## Εξωτερικός Πάροχος {#external-provider}

Το `provider: "external"` εκτελεί μια συνεδρία browser σε οποιοδήποτε W3C WebDriver endpoint, όπως ένα Selenium Grid ή έναν standalone driver. Ο server συνδέεται στο endpoint και στέλνει τα `capabilities` σας. Δεν ξεκινά, δεν σταματά και δεν δημιουργεί tunnel για τίποτα.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** Προεπιλογή είναι το `http://127.0.0.1:4445/`. Κάθε πεδίο του `webdriverConfig` επιστρέφει στη δική του προεπιλογή: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Browser.** Το `browser` έχει προεπιλογή `chrome` και αποστέλλεται ως `browserName`.
- **Capabilities.** Τα `capabilities` συγχωνεύονται πάνω από τις προεπιλογές, οπότε υπερισχύουν οι δικές σας τιμές.
- **Πλατφόρμα.** Μόνο browser. Τα αιτήματα για κινητά και Electron επιστρέφουν σφάλμα.
- **Κλείσιμο.** Το `close_session` αποσυνδέεται από προεπιλογή, οπότε η απομακρυσμένη συνεδρία συνεχίζει να εκτελείται. Περάστε `detach: false` για να την τερματίσετε.