---
id: tools
title: Εργαλεία
description: "Αναζητήστε τα εργαλεία που εκθέτει ο διακομιστής WebdriverIO MCP για sessions, πλοήγηση, στιγμιότυπα σελίδας, αλληλεπίδραση με στοιχεία, Electron, mocking, στιγμιότυπα οθόνης, χειρονομίες και κύκλο ζωής εφαρμογών."
---

Ο διακομιστής WebdriverIO MCP εκθέτει 42 εργαλεία οργανωμένα ανά λειτουργία. Ποια από αυτά βλέπει ο client σας εξαρτάται από το ενεργό session και από τις ομάδες που ενεργοποιείτε, γι' αυτό διαβάστε την ενότητα [Ορατότητα εργαλείων](#tool-visibility) πριν βασιστείτε στο ότι ένα εργαλείο εμφανίζεται στη λίστα. Κάθε ενότητα αναφέρει τυχόν περιορισμούς πλατφόρμας ή ομάδας που ισχύουν για τα εργαλεία της.

Κάθε εργαλείο εκτός από τα `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` και `enable_tools` δέχεται επίσης ένα προαιρετικό όρισμα `session`. Αυτό ονομάζει ένα ενεργό session, είτε με το `name` με το οποίο ξεκίνησε είτε με το session ID του, και μπορείτε να το παραλείψετε για να χρησιμοποιήσετε το προεπιλεγμένο session. Όταν περνάτε `session`, ή όταν είναι ενεργά περισσότερα από ένα sessions, το αποτέλεσμα ξεκινά με μια γραμμή όπως `[session: admin (1a2b3c4d)]`, ώστε να μπορείτε να καταλάβετε ποιο session απάντησε. Τα εργαλεία χωρίς session δεν δέχονται `session`, επειδή είτε δημιουργούν ένα session είτε δεν χρησιμοποιούν κανένα.

## Ορατότητα εργαλείων {#tool-visibility}

Κάθε ορισμός εργαλείου αποστέλλεται με κάθε αίτημα προς το μοντέλο, οπότε ο διακομιστής κρύβει τα εργαλεία που δεν μπορούν ακόμη να εφαρμοστούν. Τρία πράγματα καθορίζουν τι εμφανίζεται στη λίστα.

**Πλατφόρμα.** Ορισμένα εργαλεία λειτουργούν μόνο σε συγκεκριμένες πλατφόρμες. Εμφανίζονται στη λίστα μόνο όσο είναι ενεργό ένα session αντίστοιχης πλατφόρμας. Όταν δεν υπάρχει ενεργό session, ισχύει το σύνολο του browser. Τα εργαλεία με περιορισμό πλατφόρμας είναι:

| Πλατφόρμα     | Εργαλεία                                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Όλα τα υπόλοιπα εργαλεία εμφανίζονται σε όλες τις πλατφόρμες. Το `get_elements` δεν εμφανίζεται σε sessions browser, οπότε εκεί διαβάστε αντί αυτού το resource `wdio://session/current/elements`. Η κλήση ενός εργαλείου που δεν ισχύει για το ενεργό session επιστρέφει σφάλμα αντί να εκτελεστεί.

**Ομάδες.** Τα εργαλεία που σπάνια χρειάζονται οι agents είναι κρυμμένα μέχρι να ενεργοποιηθεί η ομάδα τους με το `enable_tools`. Τα εργαλεία μιας ομάδας πρέπει επίσης να ταιριάζουν με την τρέχουσα πλατφόρμα για να εμφανιστούν.

| Ομάδα        | Εργαλεία                                                 | Καλύπτει                                                                                |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Mock αιτημάτων δικτύου ή Electron APIs                                                  |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Ανάγνωση, ορισμός και διαγραφή cookies                                                  |
| `device`     | `emulate_device`, `set_geolocation`                      | Εξομοίωση τηλεφώνου ή tablet, ψεύτικη τοποθεσία                                         |
| `extensions` | `open_web_extension`                                     | Εγκατάσταση και άνοιγμα επέκτασης browser                                               |
| `attach`     | `launch_chrome`, `attach_session`                        | Εκκίνηση Chrome με remote debugging, σύνδεση σε εκτελούμενο session WebDriver ή Appium  |
| `elements`   | `get_elements`                                           | Ακατέργαστη λίστα στοιχείων με όρια                                                     |
| `cloud-apps` | `list_apps`, `upload_app`                                | Ανέβασμα και λίστα εφαρμογών κινητών σε BrowserStack, Sauce Labs, TestMu, TestingBot και Digital.ai |

**Όλα από την αρχή.** Ορισμένοι clients αγνοούν τις ειδοποιήσεις αλλαγής της λίστας εργαλείων. Για αυτούς, ορίστε `WDIO_MCP_TOOLS=all` στο περιβάλλον του διακομιστή. Τότε κάθε εργαλείο εμφανίζεται από την αρχή, και οι παραπάνω κανόνες πλατφόρμας και ομάδων δεν κρύβουν πλέον τίποτα. Σε αυτή τη λειτουργία το `enable_tools` δεν καταχωρείται καθόλου, οπότε ο διακομιστής εκθέτει 41 εργαλεία αντί για 42. Οι κλήσεις σε εργαλείο που δεν ισχύει για το ενεργό session εξακολουθούν να επιστρέφουν σφάλμα.

### `enable_tools` {#enable_tools}

Προσθέτει στη λίστα τα εργαλεία μίας ή περισσότερων ομάδων. Οι ενεργοποιημένες ομάδες παραμένουν ενεργές για την υπόλοιπη διάρκεια της διεργασίας του διακομιστή, και τα εργαλεία εμφανίζονται αμέσως στους clients που υποστηρίζουν αλλαγές της λίστας εργαλείων. Μόνο για ανάγνωση και χωρίς session.

| Παράμετρος | Τύπος                                                                                             | Υποχρεωτική | Περιγραφή                                              |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | πίνακας από `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | Ομάδες προς ενεργοποίηση. Περάστε τουλάχιστον μία.     |

Το αποτέλεσμα ονομάζει τα εργαλεία που προστέθηκαν. Αν κανένα από τα εργαλεία των ζητούμενων ομάδων δεν ισχύει για το τρέχον session, το αναφέρει αντί αυτού, για παράδειγμα όταν ενεργοποιείτε το `elements` σε session browser.

```js
// Mocks και cookies, για session browser
enable_tools({ groups: ["mocks", "cookies"] })
```

## Διαχείριση sessions {#session-management}

### `start_session` {#start_session}

Ξεκινά ένα session browser, εφαρμογής Electron ή εφαρμογής κινητού. Από προεπιλογή κλείνει πρώτα το ενεργό session. Με `onExisting: "keep"` το νέο session εκτελείται παράλληλα με τα ήδη ενεργά sessions, και το στοχεύετε με το `name` μέσω του ορίσματος `session`. Οι browsers εκτελούνται από προεπιλογή headless σε 1280×800· περάστε `navigationUrl` για να ανοίξετε αμέσως μια σελίδα.

| Παράμετρος             | Τύπος                                                                                                  | Υποχρεωτική  | Προεπιλογή       | Περιγραφή                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Όνομα για αυτό το session, μοναδικό μεταξύ των ενεργών sessions. Στοχεύστε το από άλλα εργαλεία με `session: <name>`                                          |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | Το `close` αντικαθιστά το ενεργό session. Το `keep` εκτελεί το νέο session παράλληλα με τα υπάρχοντα και δεν το κάνει προεπιλεγμένο                           |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Πλατφόρμα του session                                                                                                                                        |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Πάροχος του session. Οι cloud πάροχοι διαβάζουν τα διαπιστευτήρια από το περιβάλλον. Το `external` συνδέεται σε ένα W3C WebDriver endpoint που ορίζεται με `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | μόνο browser | —                | Browser προς εκκίνηση                                                                                                                                        |
| `browserVersion`       | string                                                                                                 | —            | —                | Έκδοση browser σε cloud παρόχους· έκδοση Electron σε sessions `electron`                                                                                     |
| `os`                   | string                                                                                                 | —            | —                | Λειτουργικό σύστημα (μόνο cloud πάροχοι). Εγγενές για τον πάροχο· δείτε [Cloud πάροχοι](./cloud-providers#operating-system-values)                          |
| `osVersion`            | string                                                                                                 | —            | —                | Έκδοση λειτουργικού (μόνο cloud πάροχοι). Εγγενές για τον πάροχο· δείτε [Cloud πάροχοι](./cloud-providers#operating-system-values)                          |
| `headless`             | boolean                                                                                                | —            | `true`           | Εκτέλεση του browser σε headless λειτουργία                                                                                                                  |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Πλάτος παραθύρου browser (400–3840)                                                                                                                          |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Ύψος παραθύρου browser (400–2160)                                                                                                                            |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL προς άνοιγμα μετά την εκκίνηση                                                                                                                           |
| `electronRootDir`      | string                                                                                                 | υπό όρους    | —                | Ριζικός φάκελος του project της εφαρμογής Electron, που χρησιμοποιείται για την εύρεση της ρύθμισης Electron Builder ή Forge. Τα sessions Electron χρειάζονται αυτό ή `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | Σχήμα URI χωρίς την άνω και κάτω τελεία, όπως `"myapp"`. Απαιτείται για να μπορεί να εκτελεστεί το `trigger_electron_deeplink`. Αποθηκεύεται με πεζά           |
| `deviceName`           | string                                                                                                 | μόνο κινητά  | —                | Όνομα συσκευής, emulator ή simulator                                                                                                                         |
| `deviceQuery`          | string                                                                                                 | —            | —                | Ερώτημα συσκευής κινητού Digital.ai                                                                                                                          |
| `platformVersion`      | string                                                                                                 | —            | —                | Έκδοση λειτουργικού κινητού (π.χ. `"17.0"`, `"14"`)                                                                                                          |
| `appPath`              | string                                                                                                 | —            | —                | Τοπικό `.app`, `.apk` ή `.ipa` προς εγκατάσταση                                                                                                              |
| `app`                  | string                                                                                                 | —            | —                | URL εφαρμογής cloud από το `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) ή `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Driver αυτοματοποίησης (μόνο κινητά)                                                                                                                         |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Αυτόματη παραχώρηση δικαιωμάτων εφαρμογής (μόνο κινητά)                                                                                                      |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Αυτόματη αποδοχή ειδοποιήσεων (μόνο κινητά)                                                                                                                  |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Αυτόματη απόρριψη ειδοποιήσεων (μόνο κινητά)                                                                                                                 |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Activity του Android προς αναμονή κατά την εκκίνηση                                                                                                          |
| `udid`                 | string                                                                                                 | —            | —                | UDID πραγματικής συσκευής iOS                                                                                                                                |
| `noReset`              | boolean                                                                                                | —            | —                | Διατήρηση των δεδομένων της εφαρμογής μεταξύ sessions                                                                                                        |
| `fullReset`            | boolean                                                                                                | —            | —                | Απεγκατάσταση της εφαρμογής πριν και μετά το session                                                                                                         |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Χρονικό όριο εντολών Appium (δευτερόλεπτα)                                                                                                                   |
| `attach`               | boolean                                                                                                | —            | `false`          | Σύνδεση σε εκτελούμενο Chrome μέσω CDP, χρησιμοποιώντας το `attachConfig`. Εκτελέστε πρώτα το `launch_chrome`                                                |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | Σύνδεση CDP. Τα κλειδιά που λείπουν επιστρέφουν σε αυτές τις προεπιλογές                                                                  |
| `webdriverConfig`      | object                                                                                                 | μόνο `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | W3C WebDriver endpoint για `provider: "external"`. Τα κλειδιά που λείπουν επιστρέφουν σε αυτές τις προεπιλογές    |
| `appiumConfig`         | object                                                                                                 | —            | —                | Τοπικός διακομιστής Appium: `{ host, port, path, protocol }`                                                                                                 |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Cloud πάροχοι. Το `true` ξεκινά ένα tunnel, το `"external"` χρησιμοποιεί ένα που ήδη εκτελείται                                                              |
| `tunnelName`           | string                                                                                                 | —            | —                | Όνομα αναγνωριστικού του tunnel                                                                                                                              |
| `reporting`            | object                                                                                                 | —            | —                | Ετικέτες αναφορών του cloud παρόχου: `{ project, build, session }`                                                                                           |
| `trace`                | boolean                                                                                                | —            | `false`          | Αποθήκευση ενός συμβατού με Playwright trace zip στο `.trace/` κατά το `close_session`                                                                       |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Καταγραφή performance log τοπικού Chromium. Η προεπιλογή προέρχεται από το `WDIO_MCP_NETWORK_LOGS` όταν έχει οριστεί                                        |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Περιοχή data center του Sauce Labs                                                                                                                           |
| `capabilities`         | object                                                                                                 | —            | —                | Επιπλέον ακατέργαστα capabilities προς συγχώνευση, π.χ. `"wdio:electronServiceOptions"`                                                                      |

```js
// Τοπικός browser Chrome
start_session({ platform: "browser", browser: "chrome" })

// Ένα ονομασμένο session browser που εκτελείται παράλληλα με το ενεργό
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Session browser με WebDriver BiDi, απαραίτητο για mocks, emulate_device και open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// Εφαρμογή Electron, με σχήμα deeplink για το trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// Simulator iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// Browser στο TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// Browser στο TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Cloud πάροχος με tunnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// Σύνδεση σε υπάρχον Chrome (μετά το launch_chrome· η ομάδα attach πρέπει να είναι ενεργοποιημένη)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Συνδέεται σε ένα υπάρχον απομακρυσμένο session WebDriver ή Appium μέσω ID, χωρίς να δημιουργεί νέο session. Κλείνει το ενεργό session εκτός αν περάσετε `onExisting: "keep"`. Αν δοθεί μόνο `name`, χωρίς `sessionId`, αναζητά ένα session που είναι ήδη ενεργό με αυτό το όνομα. Τα ονόματα ισχύουν εντός αυτής της διεργασίας του διακομιστή. Ένα session που διαχειρίζεται εξωτερικά αποσυνδέεται αντί να τερματίζεται όταν κλείνει, από προεπιλογή. Χωρίς session και κρυμμένο μέχρι το `enable_tools({ groups: ["attach"] })`. Δεν είναι δυνατή η σύνδεση σε sessions Electron.

| Παράμετρος      | Τύπος                                                                                          | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | ID υπάρχοντος απομακρυσμένου session WebDriver ή Appium. Απαιτείται εκτός αν απλώς αναζητάτε ένα ενεργό session με `name`                  |
| `name`          | string                                                                                         | —        | —         | Όνομα με το οποίο θα καταχωρηθεί το session, ή το όνομα ενός ενεργού session προς αναζήτηση όταν παραλείπεται το `sessionId`                |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | Το `close` αντικαθιστά το ενεργό session. Το `keep` εκτελεί το συνδεδεμένο session παράλληλα με τα υπάρχοντα                               |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | Πάροχος που φιλοξενεί το υπάρχον session. Χρησιμοποιήστε `"external"` για προσαρμοσμένο W3C WebDriver endpoint                              |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | με `sessionId` | —    | Πλατφόρμα του υπάρχοντος session                                                                                                             |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | Browser για την τοπική καταχώρηση εντολών (μόνο πλατφόρμα browser)                                                                         |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | Driver αυτοματοποίησης Appium για την τοπική καταχώρηση εντολών (μόνο κινητά)                                                               |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | W3C WebDriver endpoint, με `provider: "external"`                                                      |
| `appiumConfig`  | object                                                                                         | —        | —         | Σύνδεση διακομιστή Appium (μόνο τοπικός πάροχος): `{ host, port, path, protocol }`                                                          |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Περιοχή Sauce Labs, με `provider: "saucelabs"`                                                                                        |
| `trace`         | boolean                                                                                        | —        | `false`   | Καταγραφή trace για τις επόμενες εντολές, που αποθηκεύεται στο `.trace/` κατά το `close_session`                                           |
| `capabilities`  | object                                                                                         | —        | —         | Capabilities που χρησιμοποιούνται για την τοπική καταχώρηση του σωστού συνόλου εντολών browser ή Appium. Δεν αποστέλλονται στο απομακρυσμένο endpoint |

```js
// Σύνδεση σε session που ήδη εκτελείται σε τοπικό διακομιστή Appium
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Αναζήτηση session που είναι ήδη ενεργό με ένα όνομα
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Κλείνει ή αποσυνδέεται από το τρέχον session.

| Παράμετρος | Τύπος   | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                      |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | Αποσύνδεση χωρίς τερματισμό (διατηρεί την κατάσταση της εφαρμογής στο Appium) |

Τα sessions που ξεκίνησαν με `noReset: true` αποσυνδέονται αυτόματα από προεπιλογή.

---

### `launch_chrome` {#launch_chrome}

Προετοιμάζει ένα instance του Chrome με ενεργοποιημένο remote debugging, ώστε το `start_session({ attach: true })` να μπορεί να συνδεθεί. Χωρίς session και κρυμμένο μέχρι το `enable_tools({ groups: ["attach"] })`. Δύο λειτουργίες:

- `newInstance` (προεπιλογή): ανοίγει το Chrome παράλληλα με το υπάρχον σας, χρησιμοποιώντας ξεχωριστό φάκελο προφίλ· το τρέχον session σας δεν επηρεάζεται.
- `freshSession`: εκκινεί το Chrome με κενό προφίλ (χωρίς cookies, χωρίς συνδέσεις). Χρησιμοποιήστε `copyProfileFiles: true` για να μεταφέρετε cookies και συνδέσεις.

| Παράμετρος         | Τύπος                             | Υποχρεωτική | Προεπιλογή      | Περιγραφή                                                        |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Θύρα remote debugging                                            |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | Λειτουργία εκκίνησης                                             |
| `copyProfileFiles` | boolean                           | —        | `false`         | Αντιγραφή του προφίλ Default του Chrome (cookies, συνδέσεις) στο debug session |

Αφού το εργαλείο αυτό ολοκληρωθεί επιτυχώς, καλέστε `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Πλοήγηση & καρτέλες {#navigation--tabs}

### `navigate` {#navigate}

Φορτώνει ένα URL στην τρέχουσα καρτέλα και περιμένει το συμβάν φόρτωσης της σελίδας. Επαναφέρει την κατάσταση της σελίδας (DOM, JS runtime). **Μόνο για browser.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή          |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | URL προς πλοήγηση  |

---

### `get_tabs` {#get_tabs}

Παραθέτει όλες τις καρτέλες του browser με handle, τίτλο, URL και ποια είναι ενεργή. Χρησιμοποιήστε το πριν από το `switch_tab` για να βρείτε το handle-στόχο. **Μόνο για browser.**

Χωρίς παραμέτρους.

---

### `switch_tab` {#switch_tab}

Εστιάζει σε μια καρτέλα του browser μέσω window handle ή δείκτη με βάση το 0. Όλες οι επόμενες κλήσεις εργαλείων λειτουργούν στη νέα ενεργή καρτέλα. **Μόνο για browser.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                  |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | Window handle προς εναλλαγή |
| `index`   | number | —        | Δείκτης καρτέλας με βάση το 0 (≥ 0) |

Δώστε είτε `handle` είτε `index`. Λάβετε τα handles από το `get_tabs` ή το `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Αλλάζει το frame context του WebDriver σε ένα iframe μέσω επιλογέα CSS/XPath, ή πίσω στο ανώτατο επίπεδο αν ο επιλογέας παραλειφθεί. Οι αλλαγές διατηρούνται· όλες οι επόμενες κλήσεις `click_element`, `set_value`, `get_elements` λειτουργούν εντός του επιλεγμένου frame μέχρι να επιστρέψετε. Περιμένει έως 5s για το iframe. **Μόνο για browser.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                                              |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | Επιλογέας CSS/XPath για το στοιχείο iframe. Παραλείψτε τον για επιστροφή στο frame ανώτατου επιπέδου. |

```js
// Εναλλαγή μέσα σε ένα iframe
switch_frame({ selector: "#my-iframe" })

// Αλληλεπίδραση με στοιχεία μέσα στο iframe
click_element({ selector: "button.submit" })

// Επιστροφή στο ανώτατο επίπεδο
switch_frame()
```

## Αλληλεπίδραση με στοιχεία {#element-interaction}

### `click_element` {#click_element}

Κάνει κλικ σε ένα στοιχείο. Σε ιστοσελίδες το αποτέλεσμα παραθέτει τι άλλαξε: νέα στοιχεία με refs, ή τη νέα σελίδα. Σε εφαρμογές δεν το κάνει, οπότε πάρτε ένα snapshot για να δείτε τη νέα οθόνη. Πολλά διαδοχικά βήματα ανήκουν σε μία κλήση `perform_actions`.

| Παράμετρος | Τύπος  | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                                                              |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref από το `snapshot` (π.χ. `e12`), ή επιλογέας CSS, XPath, `button=Exact text` ή `a*=Partial text`    |

---

### `set_value` {#set_value}

Αντικαθιστά το κείμενο ενός input ή textarea. Σε ιστοσελίδες το αποτέλεσμα παραθέτει τι άλλαξε. Σε εφαρμογές δεν το κάνει, οπότε πάρτε ένα snapshot για να δείτε τη νέα οθόνη. Για να συμπληρώσετε πολλά πεδία, ή να συμπληρώσετε και μετά να κάνετε κλικ, χρησιμοποιήστε μία κλήση `perform_actions`.

| Παράμετρος | Τύπος  | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                                                              |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref από το `snapshot` (π.χ. `e12`), ή επιλογέας CSS, XPath, `button=Exact text` ή `a*=Partial text`    |
| `value`    | string | ✓        | —       | Κείμενο προς εισαγωγή στο στοιχείο                                                                     |

---

### `select_option` {#select_option}

Επιλέγει μια επιλογή ενός `<select>` βάσει του κειμένου της. Το αποτέλεσμα παραθέτει τι άλλαξε στη σελίδα. **Μόνο για browser.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                         |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | Ref από το `snapshot` (π.χ. `e12`), ή επιλογέας του `<select>`    |
| `value`    | string | ✓        | Κείμενο της επιλογής προς επιλογή                                 |

---

### `press_key` {#press_key}

Πατά ένα πλήκτρο ή συνδυασμό στο στοιχείο με εστίαση, όπως `Enter`, `Tab`, `Escape` ή `Control+a`. Το αποτέλεσμα παραθέτει τι άλλαξε στη σελίδα. **Μόνο για browser.**

| Παράμετρος | Τύπος   | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                    |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | Πλήκτρο ή συνδυασμός                                         |
| `times`   | number  | —        | —       | Πατήστε το τόσες φορές, π.χ. για να μετακινήσετε ένα slider (1–100) |

---

### `perform_actions` {#perform_actions}

Εκτελεί πολλές ενέργειες σε μία κλήση, όπως συμπλήρωση μιας φόρμας και στη συνέχεια υποβολή της, στη σελίδα ή στην οθόνη της εφαρμογής. Σε ιστοσελίδες επιστρέφει τι άλλαξε κάθε βήμα. Βάλτε κάθε βήμα μιας ακολουθίας σε μία κλήση αντί να στέλνετε μία κλήση εργαλείου ανά βήμα.

Κάθε καταχώρηση στο `actions` ονομάζει μία από τις εξής τιμές `action`: `click`, `fill`, `select`, `check`, `uncheck` ή `press`. Το `value` είναι το κείμενο για το `fill`, η επιλογή για το `select` και τα πλήκτρα για το `press`. Το `times` ισχύει μόνο για το `press`.

Η εκτέλεση σταματά στην πρώτη αποτυχία, όταν ένα βήμα φορτώνει νέα σελίδα, ή πριν από ένα πάτημα πλήκτρου που ακολουθεί click, select, check ή uncheck που άλλαξε τη σελίδα. Συνεχίστε με τα refs από το νέο αποτέλεσμα. Βήματα που το τρέχον session δεν υποστηρίζει απορρίπτονται πριν εκτελεστεί οποιοδήποτε βήμα.

| Παράμετρος          | Τύπος    | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                                   |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | Βήματα προς εκτέλεση με τη σειρά. Τουλάχιστον ένα                           |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | Ref (π.χ. `e12`) ή επιλογέας. Δεν χρησιμοποιείται από το `press`            |
| `actions[].value`   | string   | —        | —       | Κείμενο για `fill`, επιλογή για `select`, πλήκτρα για `press`               |
| `actions[].times`   | number   | —        | —       | Μόνο `press`: πλήθος επαναλήψεων (1–100)                                    |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Κάνει κύλιση της σελίδας κατά έναν αριθμό pixels. **Μόνο για browser.** Για κινητά, χρησιμοποιήστε το `swipe`.

| Παράμετρος  | Τύπος            | Υποχρεωτική | Προεπιλογή | Περιγραφή        |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | Κατεύθυνση κύλισης |
| `pixels`    | number           | —        | `500`   | Pixels κύλισης   |

## Ανάλυση στοιχείων {#element-analysis}

### `snapshot` {#snapshot}

Επιστρέφει τη σελίδα ή την οθόνη της εφαρμογής ως δέντρο προσβασιμότητας με refs, όπως `button "Save" [ref=e3]`. Αυτός είναι ο κύριος τρόπος ανάγνωσης μιας σελίδας: πάρτε ένα snapshot και μετά περάστε ένα ref όπως `e12` στα `click_element`, `set_value`, `select_option` ή `perform_actions`. Τα refs από το πιο πρόσφατο αποτέλεσμα παραμένουν έγκυρα μέχρι να αλλάξει η σελίδα.

Από προεπιλογή το snapshot παραθέτει μόνο διαδραστικά στοιχεία και παραλείπει το απλό κείμενο. Περάστε `full: true` για να συμπεριλάβετε κείμενο. Περάστε `find` για να επιστρέψει μόνο τα τμήματα της σελίδας που περιέχουν το κείμενο, με τα refs τους. Περάστε `viewport: true` για να περιορίσετε το snapshot σε ό,τι εμφανίζεται στην οθόνη. Το `find` δεν μπορεί να συνδυαστεί με το `viewport`. Τα snapshots περιορίζονται σε 12.000 χαρακτήρες, οπότε χρησιμοποιήστε `find` ή `scope` για να στενέψετε μια μεγάλη σελίδα.

| Παράμετρος | Τύπος   | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                                      |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | Κείμενο προς αναζήτηση. Επιστρέφει μόνο τα αντίστοιχα τμήματα της σελίδας, με refs |
| `full`     | boolean | —        | `false` | Συμπερίληψη κειμένου, όχι μόνο διαδραστικών στοιχείων                          |
| `scope`    | string  | —        | —       | Μόνο το τμήμα κάτω από αυτό το ref ή τον επιλογέα                              |
| `viewport` | boolean | —        | `false` | Μόνο ό,τι εμφανίζεται στην οθόνη (όχι μαζί με το `find`)                       |

```js
// Ανάγνωση της σελίδας και μετά ενέργεια σε ένα ref από το αποτέλεσμα
snapshot()
click_element({ selector: "e12" })

// Εύρεση του τμήματος της σελίδας που αναφέρει έναν όρο
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Επιστρέφει τα διαδραστικά στοιχεία της τρέχουσας σελίδας με έτοιμους προς χρήση επιλογείς. Προτιμήστε το resource `wdio://session/current/elements` για γενική επίγνωση· χρησιμοποιήστε αυτό το εργαλείο όταν χρειάζεστε φιλτράρισμα ή σελιδοποίηση.

**Πλατφόρμα:** εμφανίζεται μόνο σε sessions `ios`, `android` και `electron`. Δεν εμφανίζεται σε sessions browser. **Ομάδα:** `elements`, οπότε ενεργοποιήστε το πρώτα με `enable_tools({ groups: ["elements"] })`.

| Παράμετρος          | Τύπος   | Υποχρεωτική | Προεπιλογή | Περιγραφή                                   |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | Επιστροφή μόνο στοιχείων ορατών στο viewport |
| `includeContainers` | boolean | —        | `false` | Συμπερίληψη στοιχείων-περιεκτών (divs, sections) |
| `includeBounds`     | boolean | —        | `false` | Συμπερίληψη συντεταγμένων bounding box      |
| `limit`             | number  | —        | `0`     | Μέγιστος αριθμός στοιχείων (0 = απεριόριστα) |
| `offset`            | number  | —        | `0`     | Στοιχεία προς παράλειψη (σελιδοποίηση)      |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Επιστρέφει το δέντρο προσβασιμότητας με ρόλους, ονόματα και επιλογείς. Υποστηρίζει φιλτράρισμα και σελιδοποίηση. **Εμφανίζεται σε sessions Electron:** ο περιορισμός πλατφόρμας στην ενότητα [Ορατότητα εργαλείων](#tool-visibility) το εμφανίζει μόνο σε sessions `electron`. Λειτουργεί σε οποιοδήποτε web context, οπότε με `WDIO_MCP_TOOLS=all` εκτελείται και σε sessions browser· απορρίπτει εγγενή iOS και Android.

| Παράμετρος | Τύπος    | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                  |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | Μέγιστος αριθμός κόμβων (0 = απεριόριστα)                  |
| `offset`  | number   | —        | `0`     | Κόμβοι προς παράλειψη (σελιδοποίηση)                       |
| `roles`   | string[] | —        | —       | Φιλτράρισμα βάσει ρόλων ARIA, π.χ. `["button", "link", "heading"]` |

## Στιγμιότυπα οθόνης {#screenshots}

### `get_screenshot` {#get_screenshot}

Λαμβάνει στιγμιότυπο της τρέχουσας σελίδας ή οθόνης. Επιστρέφει εικόνα κωδικοποιημένη σε base64, που αλλάζει αυτόματα μέγεθος και συμπιέζεται ώστε να παραμένει εντός των ορίων context του μοντέλου (μέγιστο 1 MB, μέγιστο 2000px).

Χωρίς παραμέτρους. Προτιμήστε το `wdio://session/current/elements` αντί για στιγμιότυπα οθόνης για την ανακάλυψη στοιχείων· είναι ταχύτερο και χρησιμοποιεί πολύ λιγότερα tokens. Χρησιμοποιήστε στιγμιότυπα οθόνης για οπτική επαλήθευση ή αποσφαλμάτωση διάταξης.

## Διαχείριση cookies {#cookie-management}

Τα εργαλεία cookies είναι κρυμμένα μέχρι το `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Επιστρέφει όλα τα cookies του τρέχοντος session, ή ένα μεμονωμένο cookie βάσει ονόματος. **Μόνο για browser.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | Όνομα cookie. Παραλείψτε το για επιστροφή όλων των cookies. |

---

### `set_cookie` {#set_cookie}

Ορίζει ένα cookie του browser. Ο browser πρέπει να βρίσκεται ήδη στο domain-στόχο — τα cookies δεν μπορούν να οριστούν μεταξύ διαφορετικών domains. Χρησιμοποιήστε το για να εισάγετε session tokens ή feature flags χωρίς να περάσετε από διαδικασίες σύνδεσης. **Μόνο για browser.**

| Παράμετρος | Τύπος                         | Υποχρεωτική | Περιγραφή                                  |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | Όνομα cookie                               |
| `value`    | string                        | ✓        | Τιμή cookie                                |
| `domain`   | string                        | —        | Domain του cookie (προεπιλογή το τρέχον domain) |
| `path`     | string                        | —        | Διαδρομή του cookie (προεπιλογή `/`)       |
| `expiry`   | number                        | —        | Λήξη ως Unix timestamp (δευτερόλεπτα)      |
| `httpOnly` | boolean                       | —        | Σημαία HttpOnly                            |
| `secure`   | boolean                       | —        | Σημαία Secure                              |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | Χαρακτηριστικό SameSite                    |

---

### `delete_cookies` {#delete_cookies}

Διαγράφει όλα τα cookies ή ένα συγκεκριμένο cookie βάσει ονόματος. **Μόνο για browser.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                          |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | Όνομα cookie προς διαγραφή. Παραλείψτε το για διαγραφή όλων των cookies. |

## Χειρονομίες αφής (κινητά) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Καλεί το `element.tap()` σε ένα αντίστοιχο στοιχείο ή κάνει tap σε απόλυτες συντεταγμένες οθόνης. Χρησιμοποιήστε το στο iOS όταν το `click_element` αγνοείται· το tap είναι η εγγενής χειρονομία στην οποία αποκρίνεται το iOS. **Μόνο για κινητά.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                    |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | Επιλογέας στοιχείου                          |
| `x`        | number | —        | Συντεταγμένη X για tap στην οθόνη (αν δεν υπάρχει επιλογέας) |
| `y`        | number | —        | Συντεταγμένη Y για tap στην οθόνη (αν δεν υπάρχει επιλογέας) |

Δώστε είτε `selector` είτε συντεταγμένες `x`/`y`.

---

### `swipe` {#swipe}

Εκτελεί μια χειρονομία swipe σε ολόκληρη την οθόνη. Η κατεύθυνση είναι η κατεύθυνση κίνησης του περιεχομένου (π.χ. το `"up"` κυλά μια λίστα προς τα πάνω). Χρησιμοποιήστε το για κύλιση πέρα από τα ορατά όρια. Για μετακίνηση συγκεκριμένου στοιχείου, χρησιμοποιήστε το `drag_and_drop`. **Μόνο για κινητά.** Για browsers, χρησιμοποιήστε το `scroll`.

| Παράμετρος  | Τύπος                                 | Υποχρεωτική | Προεπιλογή     | Περιγραφή                         |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Κατεύθυνση swipe                  |
| `duration`  | number                                | —        | `500`          | Διάρκεια swipe (ms, 100–5000)     |
| `percent`   | number                                | —        | `0.5` / `0.95` | Ποσοστό της οθόνης για swipe (0–1) |

---

### `drag_and_drop` {#drag_and_drop}

Σύρει ένα στοιχείο σε άλλο στοιχείο ή σε συντεταγμένες. **Μόνο για κινητά.**

| Παράμετρος       | Τύπος  | Υποχρεωτική | Προεπιλογή | Περιγραφή                              |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | Στοιχείο-πηγή προς σύρσιμο             |
| `targetSelector` | string | —        | —       | Στοιχείο-στόχος για απόθεση            |
| `x`              | number | —        | —       | Μετατόπιση X στόχου (αν δεν υπάρχει targetSelector) |
| `y`              | number | —        | —       | Μετατόπιση Y στόχου (αν δεν υπάρχει targetSelector) |
| `duration`       | number | —        | —       | Διάρκεια συρσίματος (ms, 100–5000)     |

## Εναλλαγή context (κινητά) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Επιστρέφει τα διαθέσιμα contexts αυτοματοποίησης και το τρέχον ενεργό. Χρησιμοποιήστε το πριν από το `switch_context` για να ανακαλύψετε στόχους `NATIVE_APP` και `WEBVIEW_*`. **Μόνο για κινητά.**

Χωρίς παραμέτρους.

---

### `switch_context` {#switch_context}

Κάνει εναλλαγή μεταξύ εγγενών contexts και contexts webview σε μια υβριδική εφαρμογή κινητού. Απαιτείται πριν από τη χρήση επιλογέων CSS/XPath μέσα σε ενσωματωμένο webview. **Μόνο για κινητά.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                      |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | Όνομα context, π.χ. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Λάβετε τα διαθέσιμα ονόματα contexts από το `get_contexts` ή το `wdio://session/current/contexts`.

```js
// 1. Ελέγξτε τι είναι διαθέσιμο
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Εναλλαγή στο webview για CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Αλληλεπίδραση με στοιχεία του webview χρησιμοποιώντας επιλογείς CSS
click_element({ selector: "#login-button" })

// 4. Επιστροφή στο εγγενές context για το εγγενές UI
switch_context({ context: "NATIVE_APP" })
```

## Έλεγχος συσκευής (κινητά) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Περιστρέφει τη συσκευή σε κατακόρυφο ή οριζόντιο προσανατολισμό και περιμένει να ολοκληρωθεί η περιστροφή από το λειτουργικό σύστημα. Χρησιμοποιήστε το για να δοκιμάσετε διατάξεις που εξαρτώνται από τον προσανατολισμό. **Μόνο για κινητά.**

| Παράμετρος    | Τύπος                       | Υποχρεωτική | Περιγραφή          |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | Προσανατολισμός-στόχος |

---

### `hide_keyboard` {#hide_keyboard}

Κλείνει το πληκτρολόγιο λογισμικού. Καλέστε το μετά την εισαγωγή κειμένου όταν το πληκτρολόγιο κρύβει στοιχεία που χρειάζεστε στη συνέχεια. Δεν κάνει τίποτα αν είναι ήδη κρυμμένο. **Μόνο για κινητά.**

Χωρίς παραμέτρους.

---

### `set_geolocation` {#set_geolocation}

Παρακάμπτει τις συντεταγμένες GPS της συσκευής για το session. Επηρεάζει το `navigator.geolocation` στο web και τις υπηρεσίες τοποθεσίας στα κινητά. Τα δικαιώματα τοποθεσίας πρέπει να έχουν παραχωρηθεί εκ των προτέρων στην εφαρμογή. Κρυμμένο μέχρι το `enable_tools({ groups: ["device"] })`.

| Παράμετρος  | Τύπος  | Υποχρεωτική | Περιγραφή               |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | Γεωγραφικό πλάτος (−90 έως 90) |
| `longitude` | number | ✓        | Γεωγραφικό μήκος (−180 έως 180) |
| `altitude`  | number | —        | Υψόμετρο σε μέτρα       |

## Κύκλος ζωής εφαρμογής (κινητά) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Επιστρέφει την τρέχουσα κατάσταση κύκλου ζωής μιας εφαρμογής κινητού. **Μόνο για κινητά.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                       |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | Bundle ID iOS ή όνομα πακέτου Android, π.χ. `"com.example.app"` |

Επιστρέφει ένα από τα: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Βοηθητικά εργαλεία browser {#browser-utilities}

### `emulate_device` {#emulate_device}

Εξομοιώνει μια συσκευή κινητού ή tablet στο τρέχον session browser (ορίζει viewport, DPR, user-agent, συμβάντα αφής). Απαιτεί session με ενεργοποιημένο BiDi: `start_session({ capabilities: { webSocketUrl: true } })`. **Μόνο για browser.** Κρυμμένο μέχρι το `enable_tools({ groups: ["device"] })`.

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                                                                               |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | Όνομα προκαθορισμένης συσκευής (π.χ. `"iPhone 15"`, `"Pixel 7"`). Παραλείψτε το για λίστα των προκαθορισμένων. Περάστε `"reset"` για επαναφορά των προεπιλογών desktop. |

---

### `execute_script` {#execute_script}

Εκτελεί JavaScript στον browser ή εντολές κινητού μέσω Appium.

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                     |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | Κώδικας JS (browser) ή εντολή Appium όπως `"mobile: pressKey"` |
| `args`    | any[]  | —        | Ορίσματα που περνούν στο script ή την εντολή                  |

**Browser:** χρησιμοποιήστε `return` για να λάβετε τιμές πίσω.

```javascript
// Λήψη του τίτλου της σελίδας
execute_script({ script: "return document.title" })

// Κύλιση ώστε το στοιχείο να γίνει ορατό
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Κινητά (Appium):** χρησιμοποιεί σύνταξη `mobile: <command>`.

```javascript
// Πάτημα του πλήκτρου back του Android
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Ενεργοποίηση εφαρμογής (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Εγκαθιστά μια επέκταση web μέσω WebDriver BiDi και ανοίγει μία από τις σελίδες της επέκτασης, ώστε τα υπόλοιπα εργαλεία να μπορούν να επιθεωρήσουν και να χειριστούν το UI της. **Μόνο για browser.** Απαιτεί session με ενεργοποιημένο BiDi: `start_session({ capabilities: { webSocketUrl: true } })`. Κρυμμένο μέχρι το `enable_tools({ groups: ["extensions"] })`.

Χρησιμοποιήστε τη μορφή `base64` για cloud ή απομακρυσμένα sessions όπου ο driver του browser δεν μπορεί να διαβάσει το σύστημα αρχείων του διακομιστή MCP.

| Παράμετρος              | Τύπος                                                 | Υποχρεωτική | Περιγραφή                                                                                    |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | Ένα από τα `{ type: "path", path }` (αποσυμπιεσμένος φάκελος), `{ type: "archivePath", path }` (πακεταρισμένο αρχείο) ή `{ type: "base64", value }` (αρχείο κωδικοποιημένο σε base64). Οι διαδρομές αφορούν την απομακρυσμένη πλευρά |
| `path`                  | string                                                | ✓        | Σελίδα μέσα στην επέκταση, όπως `options.html` ή `popup.html`. Οι αρχικές κάθετοι αγνοούνται |

```js
// Εγκατάσταση αποσυμπιεσμένης επέκτασης και άνοιγμα της σελίδας επιλογών της
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Τα εργαλεία Electron εκτελούνται μόνο σε sessions Electron, που ξεκινούν με `start_session({ platform: "electron" })`. Εμφανίζονται στη λίστα μόνο όσο είναι ενεργό τέτοιο session.

### `execute_electron_script` {#execute_electron_script}

Εκτελεί JavaScript στη main process του Electron, με πρόσβαση στα Electron APIs. Πρόκειται για εκτέλεση κώδικα με αυξημένα δικαιώματα, οπότε χρησιμοποιήστε το μόνο με αξιόπιστα scripts. **Μόνο για Electron.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                                                                    |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | Σώμα JavaScript. Το `electron` δίνει τα Electron APIs, το `args` τις παρεχόμενες τιμές, και το `return` επιστρέφει ένα αποτέλεσμα |
| `args`    | any[]  | —        | Τιμές διαθέσιμες στο script ως `args[0]`, `args[1]` κ.ο.κ.                                                   |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Ενεργοποιεί ένα deeplink μέσω της εκτελούμενης εφαρμογής Electron. Το session πρέπει να έχει ξεκινήσει με `electronDeeplinkScheme`, και το σχήμα του URL πρέπει να ταιριάζει με αυτό. Για deeplinks σε Windows και Linux απαιτούνται πακεταρισμένα εκτελέσιμα. **Μόνο για Electron.**

| Παράμετρος | Τύπος  | Υποχρεωτική | Περιγραφή                                                                          |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | URI του deeplink, όπως `myapp://route/settings`. Πρέπει να είναι έγκυρο URL με το σχήμα του session |

## Mocking {#mocking}

Τα mocks περιορίζονται στο session που τα δημιούργησε. Τα τρία εργαλεία mock είναι κρυμμένα μέχρι το `enable_tools({ groups: ["mocks"] })`. Ένα mock στοχεύει είτε τον browser είτε ένα Electron API, που επιλέγεται με το `mockType`. Το `mockType` έχει προεπιλογή `browser` σε sessions WebDriver και είναι υποχρεωτικό σε sessions Electron. Τα sessions Appium δεν υποστηρίζουν mocks.

| Παράμετρος   | Τύπος                   | Υποχρεωτική               | Περιγραφή                                                                         |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Sessions Electron       | Ποιο είδος mock θα δημιουργηθεί ή θα διαβαστεί. Προεπιλογή `browser` σε sessions WebDriver |
| `apiName`    | string                  | Mocks `electron`          | Module του Electron API, όπως `dialog`, `app` ή `clipboard`                       |
| `funcName`   | string                  | Mocks `electron`          | Συνάρτηση του API, όπως `showOpenDialog` ή `getName`                              |
| `url`        | string                  | Mocks `browser`           | Glob URL προς υποκλοπή, όπως `**/api/todos`                                        |
| `method`     | string                  | —                         | Μόνο mocks browser: φίλτρο μεθόδου αιτήματος, όπως `get`                          |

### `mock` {#mock}

Ρυθμίζει ένα mock περιορισμένο στο session. Τα mocks browser υποκλέπτουν τα αιτήματα δικτύου που ταιριάζουν με το `url`. Χρειάζονται session με ενεργοποιημένο BiDi, που ξεκινά με `capabilities: { webSocketUrl: true }`. Τα mocks Electron αντικαθιστούν μια συνάρτηση Electron API στη main process και χρειάζονται session Electron.

Παραλείψτε το `behavior` για παρατήρηση. Τότε το mock καταγράφει τα αντίστοιχα αιτήματα χωρίς να τα αλλοιώνει, και τα διαβάζετε με το `get_mock_calls`. Ένα υπάρχον mock διατηρεί τη ρυθμισμένη συμπεριφορά του όταν καλείτε ξανά το `mock` χωρίς αυτήν, οπότε χρησιμοποιήστε το `manage_mock` με `action: "reset"` για να το επαναφέρετε σε λειτουργία μόνο παρατήρησης.

| Παράμετρος   | Τύπος                                                                                                             | Υποχρεωτική | Προεπιλογή                                           | Περιγραφή                                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), ή `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (browser) | — | Electron: `mockReturnValue`. Browser: καμία (παρατήρηση) | Τι κάνει το mock. Οι συμπεριφορές `Once` ισχύουν μόνο για την επόμενη αντίστοιχη κλήση          |
| `value`      | οποιοδήποτε JSON                                                                                                  | —        | —                                                    | Electron: η τιμή για return, resolve ή reject. Browser `respond`: το σώμα της απόκρισης, υποχρεωτικό (`""` για κενό σώμα). Browser `redirect`: το URL-στόχος, υποχρεωτικό. Παραλείψτε το για `abort` και παρατήρηση |
| `statusCode` | number                                                                                                            | —        | —                                                    | Μόνο συμπεριφορές browser `respond`: κωδικός κατάστασης απόκρισης                                                                                      |
| `headers`    | object από strings                                                                                                | —        | —                                                    | Μόνο συμπεριφορές browser `respond`: παρακάμψεις headers απόκρισης                                                                                     |

Οι επαναλαμβανόμενες κλήσεις διατηρούν το ιστορικό κλήσεων. Οι τιμές `Once` σε αναμονή διατηρούνται σε περαιτέρω κλήσεις `Once`, αλλά μια μεταγενέστερη μόνιμη συμπεριφορά (μια συμπεριφορά που δεν είναι `Once`, όπως `respond`, `abort`, `redirect` ή `mockResolvedValue`) αντικαθιστά την ουρά.

```js
// Παρατήρηση κάθε αιτήματος προς το API χωρίς αλλαγή του
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Απάντηση στα αιτήματα GET προς το API με κενή λίστα
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Η επόμενη κλήση dialog.showOpenDialog να κάνει resolve ως ακυρωμένη, σε session Electron
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Διαβάζει τα ορίσματα κάθε καταγεγραμμένης κλήσης για ένα mock, με τα ίδια πεδία στόχου όπως το `mock`. Επιστρέφει `{ "calls": [...], "callCount": n }` ως JSON. Αποτυγχάνει αν δεν υπάρχει ακόμη mock για αυτόν τον στόχο. **Μόνο για ανάγνωση.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Διαχειρίζεται ένα υπάρχον mock, με τα ίδια πεδία στόχου όπως το `mock`. Το `action` καθορίζει πόσο εκτεταμένος είναι ο καθαρισμός:

| `action`  | Αποτέλεσμα                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | Αφαιρεί το ιστορικό κλήσεων. Η ρυθμισμένη συμπεριφορά παραμένει                                          |
| `reset`   | Αφαιρεί το ιστορικό κλήσεων, τη ρυθμισμένη συμπεριφορά και τυχόν τιμές `Once` σε αναμονή. Το mock συνεχίζει να παρατηρεί |
| `restore` | Επαναφέρει την αρχική συμπεριφορά και απελευθερώνει το mock. Μια μεταγενέστερη κλήση `mock` το δημιουργεί ξανά |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Cloud πάροχοι {#cloud-providers}

### `list_apps` {#list_apps}

Παραθέτει τις εφαρμογές που έχουν ανέβει σε έναν cloud πάροχο (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage ή Digital.ai Applications). Διαβάζει τα διαπιστευτήρια του εκάστοτε παρόχου από το περιβάλλον. Χωρίς session και κρυμμένο μέχρι το `enable_tools({ groups: ["cloud-apps"] })`.

| Παράμετρος         | Τύπος                                                                                      | Υποχρεωτική | Προεπιλογή       | Περιγραφή                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Cloud πάροχος                                                               |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | Σειρά ταξινόμησης                                                           |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (Μόνο BrowserStack) Λίστα εφαρμογών που ανέβηκαν από όλους τους χρήστες του οργανισμού |
| `limit`            | number                                                                                     | —        | `20`             | Μέγιστος αριθμός αποτελεσμάτων. Ισχύει όταν το `organizationWide` είναι `true` |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Περιοχή Sauce Labs                                                          |

```js
// Λίστα εφαρμογών σε κάθε πάροχο
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Ανεβάζει ένα τοπικό `.apk` ή `.ipa` σε έναν cloud πάροχο (BrowserStack, Sauce Labs, TestMu, TestingBot ή Digital.ai). Επιστρέφει το URL της εφαρμογής για χρήση στο `start_session`. Χωρίς session και κρυμμένο μέχρι το `enable_tools({ groups: ["cloud-apps"] })`.

| Παράμετρος | Τύπος                                                                                      | Υποχρεωτική | Προεπιλογή       | Περιγραφή                                        |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Cloud πάροχος                                    |
| `path`     | string                                                                                     | ✓        | —                | Απόλυτη διαδρομή προς το αρχείο `.apk` ή `.ipa`  |
| `customId` | string                                                                                     | —        | —                | Προαιρετικό προσαρμοσμένο ID για μεταγενέστερη αναφορά στην εφαρμογή |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Περιοχή Sauce Labs                               |

```js
// Ανέβασμα σε κάθε πάροχο
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Τεκμηρίωση {#documentation}

### `query_docs` {#query_docs}

Αναζητά στην επίσημη τεκμηρίωση του WebdriverIO και επιστρέφει τα πιο σχετικά αποσπάσματα, το καθένα με τον τίτλο της σελίδας, τη διαδρομή ενοτήτων, το `path` και τη βαθμολογία του. Το σώμα κειμένων ανακτάται κατά την πρώτη χρήση και αποθηκεύεται τοπικά στην cache. Χωρίς session, μόνο για ανάγνωση, και εμφανίζεται σε κάθε πλατφόρμα. Τα αποτελέσματα επιστρέφονται σε μορφή TOON.

Κάντε ερωτήματα με 2 έως 3 χαρακτηριστικές λέξεις-κλειδιά, όχι με πρόταση. Τα `appium setup`, `devtools trace.zip` και `allure reporter` επιστρέφουν το καθένα πρώτη τη σωστή σελίδα, ενώ μια ολόκληρη ερώτηση αραιώνει την κατάταξη. Μια λέξη μπορεί επίσης να συμπέσει με μια άσχετη σελίδα: το `wire` ταιριάζει με το Wire Protocol, οπότε αν ένα ερώτημα αστοχήσει, δοκιμάστε ξανά με τον ακριβή τίτλο της σελίδας. Για περιήγηση αντί για αναζήτηση, διαβάστε το resource `wdio://docs/index` για κάθε τίτλο σελίδας και slug, και μετά το `wdio://docs/page/{slug}` για μία σελίδα ολόκληρη.

Αναφέρετε το `path` κάθε σελίδας στην οποία βασίζεστε.

| Παράμετρος | Τύπος   | Υποχρεωτική | Προεπιλογή | Περιγραφή                                                                          |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2–3 χαρακτηριστικές λέξεις-κλειδιά: όνομα API, κλειδί ρύθμισης, τίτλος σελίδας ή δυνατότητα |
| `limit`    | number  | —        | `5`     | Αριθμός αποτελεσμάτων (1–20)                                                       |
| `fullPage` | boolean | —        | `false` | Επιστροφή ολόκληρων των αντίστοιχων σελίδων αντί για αποσπάσματα                   |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```