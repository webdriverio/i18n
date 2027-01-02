---
id: configuration
title: Διαμόρφωση
description: "Διαμορφώστε τον διακομιστή WebdriverIO MCP, συμπεριλαμβανομένων των επιλογών συνεδρίας, προγράμματος περιήγησης, κινητών συσκευών, παρόχου cloud, ανίχνευσης στοιχείων και Appium."
---

Αυτή η σελίδα τεκμηριώνει όλες τις επιλογές διαμόρφωσης για τον διακομιστή WebdriverIO MCP.

## Διαμόρφωση διακομιστή MCP {#mcp-server-configuration}

Ο διακομιστής MCP διαμορφώνεται μέσω των αρχείων διαμόρφωσης ή εντολών.

### Βασική διαμόρφωση {#basic-configuration}

Επεξεργαστείτε το αρχείο διαμόρφωσης MCP (π.χ. `./.mcp.json`) και προσθέστε τα εξής:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## Μεταβλητές περιβάλλοντος {#environment-variables}

Ο διακομιστής διαβάζει αυτές τις μεταβλητές από το περιβάλλον που τον εκκινεί.

| Μεταβλητή               | Προεπιλογή    | Περιγραφή                                                                                                                                                                                                                                                                                    |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | μη ορισμένη   | Ορίστε σε `all` για να εμφανίζονται όλα τα εργαλεία από την εκκίνηση. Από προεπιλογή, τα εργαλεία που δεν αφορούν την πλατφόρμα της τρέχουσας συνεδρίας, καθώς και τα εργαλεία σε προαιρετικές ομάδες, παραμένουν κρυφά μέχρι να ξεκινήσει μια αντίστοιχη συνεδρία ή ο client να καλέσει το `enable_tools`. Χρησιμοποιήστε `all` για clients που αγνοούν τις αλλαγές στη λίστα εργαλείων. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Προεπιλεγμένη τιμή `networkLogs` για το `start_session`: `none`, `failures` ή `all`. Ένα όρισμα `networkLogs` στην κλήση την υπερισχύει. Μια μη έγκυρη τιμή προκαλεί αποτυχία εκκίνησης του διακομιστή.                                                                                     |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Κατάλογος για το αποθηκευμένο στην cache σώμα τεκμηρίωσης του WebdriverIO που χρησιμοποιείται από το `query_docs` και τους πόρους `wdio://docs/*`.                                                                                                                                             |
| `APPIUM_URL`            | `127.0.0.1`   | Όνομα κεντρικού υπολογιστή (hostname) του τοπικού διακομιστή Appium, χωρίς σχήμα (scheme).                                                                                                                                                                                                  |
| `APPIUM_URL_PORT`       | `4723`        | Θύρα του τοπικού διακομιστή Appium.                                                                                                                                                                                                                                                          |
| `APPIUM_PATH`           | `/`           | Βασική διαδρομή του τοπικού διακομιστή Appium.                                                                                                                                                                                                                                               |
| `APPIUM_PROTOCOL`       | `http`        | Πρωτόκολλο του τοπικού διακομιστή Appium.                                                                                                                                                                                                                                                    |

Το `appiumConfig` στο `start_session` υπερισχύει των τιμών `APPIUM_*` για τη συγκεκριμένη συνεδρία.

## Επιλογές συνεδρίας {#session-options}

Όλες οι επιλογές συνεδρίας μεταβιβάζονται στο εργαλείο `start_session`. Υπάρχει ένα ενιαίο εργαλείο για συνεδρίες προγράμματος περιήγησης και κινητών· η παράμετρος `platform` καθορίζει τον τύπο της συνεδρίας.

### Κοινές επιλογές {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Ναι">

Η πλατφόρμα προς αυτοματοποίηση. Δείτε τις [Επιλογές συνεδρίας Electron](#electron-session-options) για το `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="Όχι">

Πού εκτελείται η συνεδρία. Χρησιμοποιήστε το όνομα ενός παρόχου cloud για απομακρυσμένες συσκευές· ο καθένας απαιτεί τις δικές του μεταβλητές περιβάλλοντος. Χρησιμοποιήστε `external` για οποιοδήποτε endpoint W3C WebDriver. Δείτε τους [Παρόχους cloud](./cloud-providers) για λεπτομέρειες.

</Option>
## Επιλογές συνεδρίας προγράμματος περιήγησης {#browser-session-options}

Επιλογές για συνεδρίες `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Ναι (για την πλατφόρμα browser)">

Πρόγραμμα περιήγησης προς εκκίνηση.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="Όχι">

Έκδοση του προγράμματος περιήγησης. Μόνο για παρόχους cloud (προεπιλογή: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="Όχι">

Λειτουργικό σύστημα για συνεδρίες προγράμματος περιήγησης σε παρόχους cloud. Οι τιμές είναι εγγενείς του παρόχου και μεταβιβάζονται αμετάβλητες· δείτε τις [Τιμές λειτουργικού συστήματος](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="Όχι">

Εκτέλεση του προγράμματος περιήγησης σε λειτουργία headless (χωρίς ορατό παράθυρο). Ορίστε σε `false` για να βλέπετε το πρόγραμμα περιήγησης.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="Όχι">

-   **Εύρος:** `400` - `3840`

Αρχικό πλάτος παραθύρου του προγράμματος περιήγησης σε pixel.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="Όχι">

-   **Εύρος:** `400` - `2160`

Αρχικό ύψος παραθύρου του προγράμματος περιήγησης σε pixel.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="Όχι">

URL στο οποίο γίνεται πλοήγηση αμέσως μετά την εκκίνηση του προγράμματος περιήγησης. Πιο αποδοτικό από την κλήση του `start_session` και στη συνέχεια του `navigate` ξεχωριστά.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="Όχι">

Σύνδεση σε υπάρχον στιγμιότυπο Chrome αντί για εκκίνηση νέου. Χρησιμοποιήστε το μετά το `launch_chrome` για σύνδεση μέσω CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="Όχι">

Διαμόρφωση σύνδεσης απομακρυσμένου εντοπισμού σφαλμάτων (remote debugging) του Chrome. Ισχύει μόνο όταν `attach: true`.

</Option>
## Επιλογές συνεδρίας κινητών {#mobile-session-options}

Επιλογές για συνεδρίες `platform: "ios"` ή `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Ναι (για πλατφόρμες κινητών)">

Όνομα της συσκευής, του προσομοιωτή (simulator) ή του εξομοιωτή (emulator).

**Παραδείγματα:**
-   iOS Simulator: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Android Emulator: `"Pixel 7"`, `"Nexus 5X"`
-   Πραγματική συσκευή: Το όνομα της συσκευής όπως εμφανίζεται στο σύστημά σας

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="Όχι">

Έκδοση λειτουργικού συστήματος της συσκευής/του simulator/του emulator (π.χ. `"18.0"` για iOS, `"14"` για Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="Όχι">

Driver αυτοματοποίησης. Προεπιλογή είναι το `XCUITest` για iOS και το `UiAutomator2` για Android.

</Option>
### `udid` {#udid}

<Option type="string" required="Όχι (Απαιτείται για πραγματικές συσκευές iOS)">

Μοναδικό αναγνωριστικό συσκευής (Unique Device Identifier). Απαιτείται για πραγματικές συσκευές iOS (αναγνωριστικό 40 χαρακτήρων).

**Εύρεση UDID:**
-   **iOS:** Συνδέστε τη συσκευή, ανοίξτε το Finder, κάντε κλικ στη συσκευή → Serial Number (κάντε κλικ για να εμφανιστεί το UDID)
-   **Android:** Εκτελέστε `adb devices` στο τερματικό

</Option>
### `appPath` {#apppath}

<Option type="string" required="Όχι">

Διαδρομή προς το αρχείο της εφαρμογής προς εγκατάσταση και εκκίνηση.

**Υποστηριζόμενες μορφές:**
-   iOS Simulator: κατάλογος `.app`
-   Πραγματική συσκευή iOS: αρχείο `.ipa`
-   Android: αρχείο `.apk`

Πρέπει είτε να δοθεί το `appPath` είτε το `noReset: true` για σύνδεση σε εφαρμογή που ήδη εκτελείται.

</Option>
### `app` {#app}

<Option type="string" required="Όχι">

URL εφαρμογής παρόχου cloud (`bs://...` για BrowserStack, `storage:filename=` για Sauce Labs, `lt://...` για TestMu, app_url του TestingBot, `cloud:<name>` για Digital.ai) ή `customId`. Χρησιμοποιείται αντί για το `appPath` σε συνεδρίες κινητών στο cloud.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="Όχι (μόνο Android)">

Activity που αναμένεται κατά την εκκίνηση της εφαρμογής. Αν δεν καθοριστεί, χρησιμοποιείται η κύρια activity/activity εκκίνησης της εφαρμογής.

**Παράδειγμα:** `"com.example.app.MainActivity"`

</Option>
### Επιλογές κατάστασης συνεδρίας {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="Όχι">

Διατήρηση της κατάστασης της εφαρμογής μεταξύ συνεδριών. Όταν είναι `true`:
-   Τα δεδομένα της εφαρμογής διατηρούνται (κατάσταση σύνδεσης, προτιμήσεις κ.λπ.)
-   Η συνεδρία θα **αποσυνδεθεί (detach)** αντί να κλείσει (η εφαρμογή συνεχίζει να εκτελείται)
-   Μπορεί να χρησιμοποιηθεί χωρίς `appPath` για σύνδεση σε εφαρμογή που ήδη εκτελείται

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="Όχι">

Πλήρης επαναφορά της εφαρμογής πριν από τη συνεδρία:
-   iOS: Απεγκαθιστά και επανεγκαθιστά την εφαρμογή
-   Android: Διαγράφει τα δεδομένα και την cache της εφαρμογής

Ορίστε `fullReset: false` μαζί με `noReset: true` για πλήρη διατήρηση της κατάστασης της εφαρμογής.

</Option>
### Χρονικό όριο συνεδρίας {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="Όχι">

Πόσο χρόνο (σε δευτερόλεπτα) θα περιμένει το Appium για νέα εντολή πριν τερματίσει τη συνεδρία. Αυξήστε το για μεγαλύτερες συνεδρίες εντοπισμού σφαλμάτων.

</Option>
### Αυτόματος χειρισμός {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="Όχι">

Αυτόματη παραχώρηση δικαιωμάτων εφαρμογής κατά την εγκατάσταση/εκκίνηση (κάμερα, μικρόφωνο, τοποθεσία κ.λπ.).

:::note Μόνο Android
Αυτή η επιλογή επηρεάζει κυρίως το Android. Τα δικαιώματα στο iOS πρέπει να αντιμετωπίζονται διαφορετικά λόγω περιορισμών του συστήματος.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="Όχι">

Αυτόματη αποδοχή ειδοποιήσεων συστήματος (διαλόγων) κατά την αυτοματοποίηση ("Allow notifications?" κ.λπ.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="Όχι">

Απόρριψη ειδοποιήσεων συστήματος αντί για αποδοχή τους. Υπερισχύει του `autoAcceptAlerts` όταν είναι `true`.

</Option>
### Σύνδεση με διακομιστή Appium {#appium-server-connection}

Παρακάμψτε τη σύνδεση με τον διακομιστή Appium ανά συνεδρία χρησιμοποιώντας το `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="Όχι">

Σύνδεση με διακομιστή Appium. Από προεπιλογή χρησιμοποιούνται οι μεταβλητές περιβάλλοντος `APPIUM_*`, ή `{ host: "127.0.0.1", port: 4723, path: "/" }` όταν δεν είναι ορισμένες.

</Option>
## Επιλογές συνεδρίας Electron {#electron-session-options}

Επιλογές για συνεδρίες `platform: "electron"`. Το Electron εκτελείται μόνο τοπικά (`provider: "local"`) και ο διακομιστής διαχειρίζεται τον κύκλο ζωής του: οι συνεδρίες Electron δεν μπορούν να συνδεθούν (attach) και το `close_session` δεν μπορεί να τις αποσυνδέσει (detach).

Κατευθύνετε τη συνεδρία στην εφαρμογή με το `electronRootDir` ή με `capabilities` που περιέχουν `wdio:electronServiceOptions` με `appBinaryPath` ή `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Υπό προϋποθέσεις">

Ριζικός κατάλογος του έργου που χρησιμοποιείται για τον εντοπισμό της διαμόρφωσης Electron Builder ή Forge. Απαιτείται εκτός αν τα `capabilities` ορίζουν `wdio:electronServiceOptions` με `appBinaryPath` ή `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="Όχι">

Σχήμα URI χωρίς την άνω και κάτω τελεία (για παράδειγμα `myapp`) που χρησιμοποιεί το `trigger_electron_deeplink`. Αποθηκεύεται με πεζά γράμματα.

</Option>
## Επιλογές παρόχου cloud {#cloud-provider-options}

### Διαπιστευτήρια {#credentials}

Κάθε πάροχος cloud απαιτεί τις δικές του μεταβλητές περιβάλλοντος:

| Πάροχος      | Μεταβλητή ονόματος χρήστη    | Μεταβλητή κλειδιού πρόσβασης |
| ------------ | ---------------------------- | ---------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY`    |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`           |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`          |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`          |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`       |

Ορίστε τις πριν εκκινήσετε τον διακομιστή MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="Όχι">

Περιοχή κέντρου δεδομένων του Sauce Labs. Αγνοείται για άλλους παρόχους.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="Όχι">

Ενεργοποίηση δρομολόγησης μέσω τοπικού tunnel για συνεδρίες παρόχων cloud (πρόσβαση σε localhost, περιβάλλοντα staging, εσωτερικές υπηρεσίες). Μόνο τα BrowserStack, Sauce Labs, TestMu και TestingBot εκκινούν tunnels· το Digital.ai δεν υποστηρίζει tunnel, οπότε η σημαία δεν έχει καμία επίδραση εκεί.

-   `true` — Αυτόματη εκκίνηση του tunnel πριν από τη συνεδρία και τερματισμός του κατά το κλείσιμο
-   `"external"` — Το tunnel εκτελείται ήδη εξωτερικά· ορίζει μόνο τις κατάλληλες σημαίες για τον πάροχο

Πριν χρησιμοποιήσετε το `true`, διαβάστε τον πόρο local-binary του παρόχου (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` ή `wdio://testingbot/local-binary`) για οδηγίες ρύθμισης ειδικά για το λειτουργικό σύστημα και την αρχιτεκτονική σας.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="Όχι">

Όνομα αναγνωριστικού του tunnel. Απαιτείται όταν `tunnel: "external"` ώστε να αντιστοιχεί στο tunnel που εκτελείται. Όταν `tunnel: true`, δημιουργείται αυτόματα ένα μοναδικό όνομα αν δεν δοθεί.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="Όχι">

Ετικέτες συνεδρίας παρόχου cloud που εμφανίζονται στον πίνακα ελέγχου του παρόχου. Λειτουργεί με τον ίδιο τρόπο στα BrowserStack, Sauce Labs, TestMu και TestingBot. Το Digital.ai χρησιμοποιεί την ετικέτα session, ή την ετικέτα project όταν δεν έχει οριστεί, ως όνομα δοκιμής· το `build` δεν αποστέλλεται.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="Όχι">

Ενεργοποίηση καταγραφής trace. Όταν η συνεδρία κλείνει, ή όταν αντικαθίσταται από μεταγενέστερο `start_session`, ο διακομιστής γράφει ένα συμβατό με Playwright αρχείο zip στο `.trace/` στον κατάλογο εργασίας, με όνομα `<timestamp>-<id8>.zip`. Το `<timestamp>` είναι η ώρα σε μορφή ISO με τα `:` και `.` να έχουν αντικατασταθεί από `-`, και το `<id8>` είναι οι πρώτοι οκτώ χαρακτήρες του αναγνωριστικού συνεδρίας. Δείτε την [Προβολή traces](#viewing-traces).

</Option>
## Επιλογές ανίχνευσης στοιχείων {#element-detection-options}

Επιλογές για το εργαλείο `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="Όχι">

Επιστροφή μόνο των στοιχείων που είναι ορατά στο τρέχον viewport. Ορίστε σε `true` για να μειώσετε τα αποτελέσματα σε μεγάλες σελίδες.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="Όχι">

Συμπερίληψη στοιχείων container/διάταξης στα αποτελέσματα:

**Containers Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Containers iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="Όχι">

Συμπερίληψη των συντεταγμένων του πλαισίου οριοθέτησης του στοιχείου (x, y, width, height) στην απόκριση.

</Option>
### Σελιδοποίηση {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (απεριόριστο)" required="Όχι">

Μέγιστος αριθμός στοιχείων προς επιστροφή.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="Όχι">

Αριθμός στοιχείων που παραλείπονται πριν από την επιστροφή αποτελεσμάτων.

**Παράδειγμα:** Λήψη των στοιχείων 21–40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Επιλογές δέντρου προσβασιμότητας {#accessibility-tree-options}

Επιλογές για το εργαλείο `get_accessibility_tree`, το οποίο εμφανίζεται μόνο για συνεδρίες Electron. Τα προγράμματα περιήγησης χρησιμοποιούν το `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (απεριόριστο)" required="Όχι">

Μέγιστος αριθμός κόμβων προς επιστροφή.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="Όχι">

Αριθμός κόμβων που παραλείπονται για σελιδοποίηση.

</Option>
### `roles` {#roles}

<Option type="string[]" default="Όλοι οι ρόλοι" required="Όχι">

Φιλτράρισμα σε συγκεκριμένους ρόλους προσβασιμότητας.

**Συνήθεις ρόλοι:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Παράδειγμα:** Λήψη μόνο κουμπιών και συνδέσμων:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Στιγμιότυπο οθόνης {#screenshot}

Το εργαλείο `get_screenshot` δεν δέχεται παραμέτρους. Τα στιγμιότυπα οθόνης επεξεργάζονται αυτόματα:

| Βελτιστοποίηση       | Τιμή     | Περιγραφή                                                      |
| -------------------- | -------- | -------------------------------------------------------------- |
| Μέγιστη διάσταση     | 2000px   | Οι εικόνες μεγαλύτερες από 2000px σμικρύνονται                 |
| Μέγιστο μέγεθος αρχείου | 1MB   | Οι εικόνες συμπιέζονται ώστε να παραμένουν κάτω από 1MB        |
| Μορφή                | PNG/JPEG | PNG με μέγιστη συμπίεση· JPEG αν χρειάζεται λόγω μεγέθους      |

## Προβολή traces {#viewing-traces}

Το `wdio-show-trace` είναι ένα εκτελέσιμο (bin) του πακέτου `@wdio/mcp`. Εξυπηρετεί ένα αρχείο zip trace σε μια τοπική θύρα και το ανοίγει στο πρόγραμμα προβολής trace στο [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Χωρίς διαδρομή, ανοίγει το νεότερο `.zip` στο `./.trace` βάσει χρόνου τροποποίησης. Πατήστε Ctrl+C για να σταματήσετε τον διακομιστή.

## Συμπεριφορά συνεδρίας {#session-behavior}

### Τύποι συνεδρίας {#session-types}

| Τύπος      | Περιγραφή                   | Αυτόματη αποσύνδεση                          |
| ---------- | --------------------------- | -------------------------------------------- |
| `browser`  | Συνεδρία προγράμματος περιήγησης | Όχι                                     |
| `electron` | Συνεδρία εφαρμογής Electron | Όχι                                          |
| `ios`      | Συνεδρία εφαρμογής iOS      | Ναι (αν `noReset: true` ή χωρίς `appPath`)   |
| `android`  | Συνεδρία εφαρμογής Android  | Ναι (αν `noReset: true` ή χωρίς `appPath`)   |

### Επώνυμες συνεδρίες {#named-sessions}

Ο διακομιστής μπορεί να εκτελεί πολλές συνεδρίες ταυτόχρονα. Κάθε συνεδρία έχει ένα αναγνωριστικό συνεδρίας και μπορεί επίσης να έχει όνομα.

-   Δώστε σε μια συνεδρία ένα `name` στο `start_session` ή στο `attach_session`. Τα ονόματα πρέπει να είναι μοναδικά μεταξύ των ενεργών συνεδριών.
-   Το `onExisting: "close"` (προεπιλογή) αντικαθιστά την ενεργή συνεδρία. Το `onExisting: "keep"` αφήνει τις υπάρχουσες συνεδρίες να εκτελούνται. Μια συνεδρία που διατηρείται δεν γίνεται η προεπιλεγμένη όταν υπάρχει ήδη μία, οπότε στοχεύστε την με το όνομά της.
-   Μεταβιβάστε το `session` (ένα όνομα ή ένα αναγνωριστικό συνεδρίας) σε οποιοδήποτε εργαλείο για να στοχεύσετε τη συγκεκριμένη συνεδρία. Χωρίς αυτό, το εργαλείο ενεργεί στην προεπιλεγμένη συνεδρία.
-   Τα αποτελέσματα μιας στοχευμένης κλήσης, ή οποιασδήποτε κλήσης όταν είναι ενεργές περισσότερες από μία συνεδρίες, ξεκινούν με `[session: <name> (<id8>)]`. Οι συνεδρίες χωρίς όνομα εμφανίζουν `[session: <id8>]`.
-   Ένα εργαλείο που δεν αφορά την πλατφόρμα μιας συνεδρίας επιστρέφει σφάλμα για αυτή τη συνεδρία.
-   Τα ονόματα διατηρούνται μόνο όσο εκτελείται η διεργασία του διακομιστή.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Αποσύνδεση έναντι κλεισίματος {#detach-vs-close}

| Ενέργεια          | `detach: false` (Κλείσιμο)             | `detach: true` (Αποσύνδεση)                                          |
| ----------------- | -------------------------------------- | -------------------------------------------------------------------- |
| Πρόγραμμα περιήγησης | Κλείνει πλήρως το πρόγραμμα περιήγησης | Διατηρεί το πρόγραμμα περιήγησης σε λειτουργία, αποσυνδέει το WebDriver |
| Εφαρμογή κινητού  | Τερματίζει την εφαρμογή                | Διατηρεί την εφαρμογή σε λειτουργία στην τρέχουσα κατάσταση          |
| Περίπτωση χρήσης  | Καθαρή αρχή για την επόμενη συνεδρία   | Διατήρηση κατάστασης, χειροκίνητη επιθεώρηση                         |

## Ζητήματα απόδοσης {#performance-considerations}

### Αυτοματοποίηση προγράμματος περιήγησης {#browser-automation}

-   Η **λειτουργία headless** είναι ταχύτερη αλλά δεν αποδίδει οπτικά στοιχεία
-   Τα **μικρότερα μεγέθη παραθύρου** μειώνουν τον χρόνο λήψης στιγμιότυπων οθόνης
-   Η **ανίχνευση στοιχείων** είναι βελτιστοποιημένη με μία μόνο εκτέλεση script
-   Η **βελτιστοποίηση στιγμιότυπων οθόνης** διατηρεί τις εικόνες κάτω από 1MB για αποδοτική επεξεργασία

### Αυτοματοποίηση κινητών {#mobile-automation}

-   Η **ανάλυση του XML page source** χρησιμοποιεί μόνο 2 κλήσεις HTTP (έναντι 600+ για παραδοσιακά ερωτήματα στοιχείων)
-   Οι **selectors Accessibility ID** είναι οι ταχύτεροι και πιο αξιόπιστοι
-   Οι **selectors XPath** είναι οι πιο αργοί· χρησιμοποιήστε τους μόνο ως έσχατη λύση
-   Η **σελιδοποίηση** (`limit` και `offset`) μειώνει τη χρήση tokens σε οθόνες με πολλά στοιχεία

### Συμβουλές για τη χρήση tokens {#token-usage-tips}

| Ρύθμιση                    | Επίδραση                                                      |
| -------------------------- | ------------------------------------------------------------- |
| `inViewportOnly: true`     | Φιλτράρει στοιχεία εκτός οθόνης, μειώνοντας το μέγεθος απόκρισης |
| `includeContainers: false` | Εξαιρεί στοιχεία διάταξης (ViewGroup κ.λπ.)                   |
| `includeBounds: false`     | Παραλείπει δεδομένα x/y/width/height                          |
| `limit` με σελιδοποίηση    | Επεξεργασία στοιχείων σε παρτίδες αντί για όλα μαζί           |

## Ρύθμιση διακομιστή Appium {#appium-server-setup}

Πριν χρησιμοποιήσετε την αυτοματοποίηση κινητών, βεβαιωθείτε ότι το Appium είναι σωστά διαμορφωμένο.

### Βασική ρύθμιση {#basic-setup}

```sh
# Install Appium globally
npm install -g appium

# Install drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Start the server
appium
```

### Προσαρμοσμένη διαμόρφωση διακομιστή {#custom-server-configuration}

```sh
# Start with custom host and port
appium --address 0.0.0.0 --port 4724

# Start with logging
appium --log-level debug

# Start with specific base path
appium --base-path /wd/hub
```

### Επαλήθευση εγκατάστασης {#verify-installation}

```sh
# Check installed drivers
appium driver list --installed

# Check Appium version
appium --version

# Test connection
curl http://localhost:4723/status
```

## Αντιμετώπιση προβλημάτων διαμόρφωσης {#troubleshooting-configuration}

### Ο διακομιστής MCP δεν ξεκινά {#mcp-server-not-starting}

1. Επαληθεύστε ότι το npm/npx είναι εγκατεστημένο: `npm --version`
2. Δοκιμάστε να τον εκτελέσετε χειροκίνητα: `npx @wdio/mcp`
3. Ελέγξτε τα αρχεία καταγραφής του harness σας για σφάλματα

### Προβλήματα σύνδεσης με το Appium {#appium-connection-issues}

1. Επαληθεύστε ότι το Appium εκτελείται: `curl http://localhost:4723/status`
2. Ελέγξτε ότι το `appiumConfig` στο `start_session` αντιστοιχεί στις ρυθμίσεις του διακομιστή Appium
3. Βεβαιωθείτε ότι το τείχος προστασίας επιτρέπει συνδέσεις στη θύρα του Appium

### Η συνεδρία δεν ξεκινά {#session-wont-start}

1. **Πρόγραμμα περιήγησης:** Βεβαιωθείτε ότι το πρόγραμμα περιήγησης-στόχος είναι εγκατεστημένο
2. **iOS:** Επαληθεύστε ότι το Xcode και οι simulators είναι διαθέσιμοι
3. **Android:** Ελέγξτε το `ANDROID_HOME` και ότι ο emulator εκτελείται
4. Εξετάστε τα αρχεία καταγραφής του διακομιστή Appium για λεπτομερή μηνύματα σφάλματος

### Λήξη χρονικού ορίου συνεδριών {#session-timeouts}

Αν οι συνεδρίες λήγουν κατά τον εντοπισμό σφαλμάτων:
1. Αυξήστε το `newCommandTimeout` κατά την εκκίνηση της συνεδρίας
2. Χρησιμοποιήστε `noReset: true` για διατήρηση της κατάστασης μεταξύ συνεδριών
3. Χρησιμοποιήστε `detach: true` κατά το κλείσιμο για να διατηρήσετε την εφαρμογή σε λειτουργία