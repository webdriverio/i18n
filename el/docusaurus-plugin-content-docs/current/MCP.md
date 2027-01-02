---
id: mcp
title: MCP (Model Context Protocol)
description: "Επιτρέψτε στους βοηθούς AI να αυτοματοποιούν προγράμματα περιήγησης και εφαρμογές κινητών μέσω του διακομιστή WebdriverIO MCP, με οδηγίες για την εγκατάσταση, τη χρήση με το Claude και τα διαθέσιμα εργαλεία."
---

## Τι μπορεί να κάνει; {#what-can-it-do}

Το WebdriverIO MCP είναι ένας **διακομιστής Model Context Protocol (MCP)**. Επιτρέπει στους βοηθούς AI να αυτοματοποιούν και να αλληλεπιδρούν με προγράμματα περιήγησης και εφαρμογές κινητών συσκευών.

### Γιατί WebdriverIO MCP; {#why-webdriverio-mcp}

-   **Mobile-First**: Σε αντίθεση με τους διακομιστές MCP που υποστηρίζουν μόνο προγράμματα περιήγησης, το WebdriverIO MCP υποστηρίζει αυτοματοποίηση native εφαρμογών iOS και Android μέσω Appium
-   **Selectors για πολλές πλατφόρμες**: Η έξυπνη ανίχνευση στοιχείων δημιουργεί αυτόματα πολλαπλές στρατηγικές εντοπισμού (accessibility ID, XPath, UiAutomator, iOS predicates)
-   **Οικοσύστημα WebdriverIO**: Βασίζεται στο δοκιμασμένο framework WebdriverIO και στο πλούσιο οικοσύστημα υπηρεσιών και reporters του

Παρέχει ενιαία διεπαφή για:

-   🖥️ **Προγράμματα περιήγησης υπολογιστή** (Chrome, Firefox, Edge, Safari, με ή χωρίς γραφικό περιβάλλον)
-   **Εφαρμογές Electron** (αυτοματοποίηση renderer, scripts κύριας διεργασίας και deeplinks)
-   📱 **Native εφαρμογές κινητών** (iOS Simulators / Android Emulators / πραγματικές συσκευές μέσω Appium)
-   📳 **Υβριδικές εφαρμογές κινητών** (εναλλαγή context μεταξύ Native και WebView μέσω Appium)
-   ☁️ **Συσκευές στο cloud** (τα cloud πραγματικών συσκευών και προγραμμάτων περιήγησης των BrowserStack, Sauce Labs, TestMu, TestingBot και Digital.ai)

μέσω του πακέτου [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Έτσι οι βοηθοί AI μπορούν να:

-   **Εκκινούν και να ελέγχουν προγράμματα περιήγησης** με ρυθμιζόμενες διαστάσεις, λειτουργία headless και προαιρετική αρχική πλοήγηση
-   **Πλοηγούνται σε ιστότοπους** και να αλληλεπιδρούν με στοιχεία (κλικ, πληκτρολόγηση, κύλιση)
-   **Αναλύουν το περιεχόμενο της σελίδας** μέσω του δέντρου προσβασιμότητας και της ανίχνευσης ορατών στοιχείων, με υποστήριξη σελιδοποίησης
-   **Λαμβάνουν στιγμιότυπα οθόνης** με αυτόματη βελτιστοποίηση (αλλαγή μεγέθους, συμπίεση έως 1MB)
-   **Διαχειρίζονται cookies** για τον χειρισμό συνεδριών
-   **Ελέγχουν κινητές συσκευές**, συμπεριλαμβανομένων χειρονομιών (πάτημα, σάρωση, μεταφορά και απόθεση)
-   **Αλλάζουν context** σε υβριδικές εφαρμογές μεταξύ native και webview
-   **Εκτελούν scripts**: JavaScript σε προγράμματα περιήγησης, εντολές Appium σε κινητές συσκευές
-   **Χειρίζονται λειτουργίες της συσκευής**, όπως περιστροφή, πληκτρολόγιο και γεωγραφική θέση
-   και πολλά άλλα. Δείτε τις επιλογές [Εργαλεία](./mcp/tools) και [Διαμόρφωση](./mcp/configuration)

:::info

ΣΗΜΕΙΩΣΗ για εφαρμογές κινητών
Η αυτοματοποίηση κινητών απαιτεί έναν διακομιστή Appium σε λειτουργία, με εγκατεστημένους τους κατάλληλους drivers. Για οδηγίες ρύθμισης, δείτε τα [Προαπαιτούμενα](#prerequisites).

:::

## Εγκατάσταση {#installation}

Ο ευκολότερος τρόπος να χρησιμοποιήσετε το `@wdio/mcp` είναι μέσω npx, χωρίς τοπική εγκατάσταση:

```sh
npx @wdio/mcp
```

Εναλλακτικά, εγκαταστήστε το καθολικά:

```sh
npm install -g @wdio/mcp
```

## Χρήση με το Claude {#usage-with-claude}

Για να χρησιμοποιήσετε το WebdriverIO MCP με το Claude, τροποποιήστε το αρχείο διαμόρφωσης:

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

Αφού προσθέσετε τη διαμόρφωση, επανεκκινήστε το περιβάλλον σας. Τα εργαλεία του WebdriverIO MCP θα είναι τότε διαθέσιμα για εργασίες αυτοματοποίησης προγραμμάτων περιήγησης και κινητών.

### Χρήση με το Claude Code {#usage-with-claude-code}

Το Claude Code ανιχνεύει αυτόματα τους διακομιστές MCP. Μπορείτε να το διαμορφώσετε στο `.claude/settings.json` ή στο `.mcp.json` του έργου σας.

Εναλλακτικά, προσθέστε το καθολικά στο .claude.json εκτελώντας:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Επαληθεύστε τη ρύθμιση εκτελώντας την εντολή `/mcp` μέσα στο Claude Code.

## Παραδείγματα γρήγορης εκκίνησης {#quick-start-examples}

### Αυτοματοποίηση προγράμματος περιήγησης {#browser-automation}

Ζητήστε από το Claude να αυτοματοποιήσει εργασίες στο πρόγραμμα περιήγησης:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Αυτοματοποίηση εφαρμογών κινητών {#mobile-app-automation}

Ζητήστε από το Claude να αυτοματοποιήσει εφαρμογές κινητών:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Δυνατότητες {#capabilities}

### Αυτοματοποίηση προγράμματος περιήγησης {#browser-automation-1}

| Λειτουργία | Περιγραφή |
|---------|-------------|
| **Διαχείριση συνεδριών** | Εκκίνηση Chrome, Firefox, Edge ή Safari σε λειτουργία headed/headless με προσαρμοσμένες διαστάσεις. Σύνδεση σε υπάρχουσα εκτέλεση Chrome μέσω CDP |
| **Πλοήγηση** | Πλοήγηση σε URL. Διαχείριση πολλαπλών καρτελών |
| **Αλληλεπίδραση με στοιχεία** | Κλικ σε στοιχεία, πληκτρολόγηση κειμένου, εύρεση στοιχείων με διάφορους selectors |
| **Ανάλυση σελίδας** | Λήψη διαδραστικών στοιχείων (με σελιδοποίηση) και δέντρου προσβασιμότητας (με φιλτράρισμα ρόλων) |
| **Στιγμιότυπα οθόνης** | Λήψη στιγμιότυπων οθόνης (αυτόματη βελτιστοποίηση έως 1MB) |
| **Κύλιση** | Κύλιση πάνω/κάτω κατά ρυθμιζόμενο αριθμό pixel |
| **Διαχείριση cookies** | Λήψη, ορισμός και διαγραφή cookies |
| **Εξομοίωση συσκευών** | Εξομοίωση viewports κινητών/tablet στο πρόγραμμα περιήγησης (απαιτείται BiDi) |
| **Εκτέλεση scripts** | Εκτέλεση προσαρμοσμένης JavaScript στο context του προγράμματος περιήγησης |

### Αυτοματοποίηση Electron {#electron-automation}

| Λειτουργία | Περιγραφή |
|---------|-------------|
| **Διαχείριση συνεδριών** | Εκκίνηση εφαρμογής Electron με `platform: "electron"`. Το σχήμα deeplink και ο ριζικός φάκελος του έργου ορίζονται κατά την εκκίνηση |
| **Αυτοματοποίηση renderer** | Αυτοματοποίηση του UI του renderer της εφαρμογής |
| **Scripts κύριας διεργασίας** | Εκτέλεση JavaScript με πρόσβαση στα Electron APIs στην κύρια διεργασία |
| **Deeplinks** | Ενεργοποίηση deeplinks μέσω της εφαρμογής που εκτελείται |
| **Mocking** | Mock συναρτήσεων του Electron API (απαιτεί `enable_tools` για την ομάδα `mocks`) |

### Αυτοματοποίηση εφαρμογών κινητών (iOS/Android) {#mobile-app-automation-iosandroid}

| Λειτουργία | Περιγραφή |
|---------|-------------|
| **Διαχείριση συνεδριών** | Εκκίνηση εφαρμογών σε simulators, emulators ή πραγματικές συσκευές |
| **Χειρονομίες αφής** | Πάτημα (σε στοιχείο ή συντεταγμένες), σάρωση, μεταφορά και απόθεση |
| **Ανίχνευση στοιχείων** | Έξυπνη ανίχνευση στοιχείων με πολλαπλές στρατηγικές εντοπισμού και σελιδοποίηση |
| **Κύκλος ζωής εφαρμογής** | Λήψη κατάστασης εφαρμογής (προσκήνιο, παρασκήνιο, εκτός λειτουργίας, μη εγκατεστημένη) |
| **Εναλλαγή context** | Εναλλαγή μεταξύ native και webview context σε υβριδικές εφαρμογές |
| **Έλεγχος συσκευής** | Περιστροφή συσκευής, έλεγχος πληκτρολογίου, παράκαμψη GPS |
| **Δικαιώματα** | Αυτόματος χειρισμός δικαιωμάτων και ειδοποιήσεων |
| **Εκτέλεση scripts** | Εκτέλεση εντολών Appium για κινητά (pressKey, deepLink, shell κ.λπ.) |

### Πάροχοι cloud {#cloud-providers}

| Λειτουργία | Περιγραφή |
|---------|-------------|
| **Συνεδρίες προγράμματος περιήγησης** | Εκτέλεση συνεδριών προγράμματος περιήγησης σε BrowserStack, Sauce Labs, TestMu, TestingBot ή Digital.ai (Windows, macOS, Linux) |
| **Συνεδρίες κινητών** | Εκτέλεση συνεδριών εφαρμογών σε πραγματικές συσκευές μέσω BrowserStack, Sauce Labs, TestMu, TestingBot ή Digital.ai |
| **Διαχείριση εφαρμογών** | Μεταφόρτωση αρχείων `.apk`/`.ipa`. Λίστα εφαρμογών που έχουν ήδη μεταφορτωθεί και στους πέντε παρόχους |
| **Τοπικό tunnel** | Αυτόματη διαχείριση των tunnel binaries κάθε παρόχου για πρόσβαση στο localhost |
| **Αναφορές** | Επισήμανση συνεδριών με ετικέτες project/build/session (λειτουργεί με τον ίδιο τρόπο σε όλους τους παρόχους) |

## Προαπαιτούμενα {#prerequisites}

### Αυτοματοποίηση προγράμματος περιήγησης {#browser-automation-2}

-   Πρέπει να είναι εγκατεστημένο το **Chrome, Firefox, Edge ή Safari**
-   Το WebdriverIO διαχειρίζεται αυτόματα τους drivers

### Αυτοματοποίηση κινητών {#mobile-automation}

#### iOS {#ios}

1. **Εγκαταστήστε το Xcode** από το Mac App Store
2. **Εγκαταστήστε τα Xcode Command Line Tools**:
   ```sh
   xcode-select --install
   ```
3. **Εγκαταστήστε το Appium**:
   ```sh
   npm install -g appium
   ```
4. **Εγκαταστήστε τον driver XCUITest**:
   ```sh
   appium driver install xcuitest
   ```
5. **Εκκινήστε τον διακομιστή Appium**:
   ```sh
   appium
   ```
6. **Για simulators**: Ανοίξτε Xcode → Window → Devices and Simulators για να δημιουργήσετε και να διαχειριστείτε simulators
7. **Για πραγματικές συσκευές**: Θα χρειαστείτε το UDID της συσκευής (μοναδικό αναγνωριστικό 40 χαρακτήρων)

#### Android {#android}

1. **Εγκαταστήστε το Android Studio** και ρυθμίστε το Android SDK
2. **Ορίστε τις μεταβλητές περιβάλλοντος**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Εγκαταστήστε το Appium**:
   ```sh
   npm install -g appium
   ```
4. **Εγκαταστήστε τον driver UiAutomator2**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Εκκινήστε τον διακομιστή Appium**:
   ```sh
   appium
   ```
6. **Δημιουργήστε έναν emulator** μέσω Android Studio → Virtual Device Manager
7. **Εκκινήστε τον emulator** πριν εκτελέσετε τα tests

## Αρχιτεκτονική {#architecture}

### Πώς λειτουργεί {#how-it-works}

Το WebdriverIO MCP λειτουργεί ως γέφυρα μεταξύ των βοηθών AI και της αυτοματοποίησης προγραμμάτων περιήγησης και κινητών:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### Διαχείριση συνεδριών {#session-management}

-   **Πολλαπλές συνεδρίες με όνομα**: Δώστε σε μια συνεδρία ένα `name` στο `start_session` ή στο `attach_session`. Αν την εκκινήσετε με `onExisting: "keep"`, εκτελείται παράλληλα με τις υπόλοιπες. Χωρίς `keep`, η νέα συνεδρία αντικαθιστά την ενεργή
-   **Στόχευση**: Κάθε εργαλείο δέχεται ένα όρισμα `session` με το όνομα ή το ID μιας συνεδρίας, εκτός από τα εργαλεία που δεν απαιτούν συνεδρία (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`). Χωρίς αυτό το όρισμα, το εργαλείο χρησιμοποιεί την προεπιλεγμένη συνεδρία. Όταν δίνεται στόχος ή υπάρχουν περισσότερες από μία ενεργές συνεδρίες, τα αποτελέσματα ξεκινούν με το πρόθεμα `[session: name (id8)]`
-   **Η κατάσταση της συνεδρίας** διατηρείται καθολικά μεταξύ των κλήσεων εργαλείων
-   **Αυτόματη αποσύνδεση**: Οι συνεδρίες με διατηρημένη κατάσταση (`noReset: true`) αποσυνδέονται αυτόματα κατά το κλείσιμο

### Ανίχνευση στοιχείων {#element-detection}

#### Πρόγραμμα περιήγησης (Web) {#browser-web}

-   Χρησιμοποιεί ένα βελτιστοποιημένο script προγράμματος περιήγησης για να βρει όλα τα ορατά, διαδραστικά στοιχεία
-   Επιστρέφει στοιχεία με CSS selectors, IDs, κλάσεις και πληροφορίες ARIA
-   Υποστηρίζει φιλτράρισμα βάσει viewport και σελιδοποίηση

#### Κινητά (native εφαρμογές) {#mobile-native-apps}

-   Χρησιμοποιεί αποδοτική ανάλυση του XML page source (2 κλήσεις HTTP αντί για 600+ με τα παραδοσιακά queries)
-   Κατηγοριοποιεί τα στοιχεία ανάλογα με την πλατφόρμα, για Android και iOS
-   Δημιουργεί πολλαπλές στρατηγικές εντοπισμού ανά στοιχείο:
    -   Accessibility ID (λειτουργεί σε όλες τις πλατφόρμες, η πιο σταθερή επιλογή)
    -   Resource ID / χαρακτηριστικό Name
    -   Αντιστοίχιση Text / Label
    -   XPath (πλήρες και απλοποιημένο)
    -   UiAutomator (Android) / Predicates (iOS)

## Σύνταξη selectors {#selector-syntax}

Ο διακομιστής MCP υποστηρίζει πολλαπλές στρατηγικές selectors. Για αναλυτική τεκμηρίωση, δείτε τους [Selectors](./mcp/selectors).

### Web (CSS/XPath) {#web-cssxpath}

```
# CSS Selectors
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Selectors κειμένου (ειδικά για το WebdriverIO)
button=Exact Button Text
a*=Partial Link Text
```

### Κινητά (για όλες τις πλατφόρμες) {#mobile-cross-platform}

```
# Accessibility ID (προτείνεται - λειτουργεί σε iOS & Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (λειτουργεί και στις δύο πλατφόρμες)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Διαθέσιμα εργαλεία {#available-tools}

Ο διακομιστής MCP παρέχει 42 εργαλεία για αυτοματοποίηση προγραμμάτων περιήγησης, Electron και κινητών. Η πλήρης αναφορά βρίσκεται στα [Εργαλεία](./mcp/tools). Εκεί θα δείτε και ποια εργαλεία μένουν κρυφά μέχρι να ενεργοποιήσετε την ομάδα τους με το `enable_tools` (δείτε [Ορατότητα εργαλείων](./mcp/tools#tool-visibility)).

### Προτεινόμενη ροή εργασίας {#recommended-workflow}

1. Πάρτε ένα `snapshot` για να διαβάσετε τη σελίδα. Τα refs του, όπως το `e12`, είναι αυτά που δέχονται τα υπόλοιπα εργαλεία ως selectors.
2. Ενεργήστε πάνω σε αυτά τα refs με `click_element`, `set_value` ή `select_option`.
3. Για διαδοχικά βήματα, όπως η συμπλήρωση μιας φόρμας και η υποβολή της, στείλτε μία κλήση `perform_actions` αντί για μία κλήση ανά βήμα.

Τα refs του πιο πρόσφατου αποτελέσματος παραμένουν έγκυρα μέχρι να αλλάξει η σελίδα. Μετά από αυτό, πάρτε νέο snapshot.

| Εργαλείο | Πλατφόρμα | Περιγραφή |
|------|----------|-------------|
| `start_session` | all | Εκκίνηση συνεδρίας προγράμματος περιήγησης, Electron ή κινητού (τοπικά ή σε πάροχο cloud) |
| `attach_session` | all | Σύνδεση σε υπάρχουσα συνεδρία WebDriver ή Appium μέσω ID ή ονόματος (ομάδα `attach`) |
| `close_session` | all | Κλείσιμο ή αποσύνδεση από μια συνεδρία |
| `launch_chrome` | browser | Άνοιγμα Chrome με remote debugging για σύνδεση μέσω CDP (ομάδα `attach`) |
| `navigate` | browser | Φόρτωση ενός URL στην τρέχουσα καρτέλα |
| `get_tabs` | browser | Λίστα όλων των ανοιχτών καρτελών |
| `switch_tab` | browser | Εστίαση σε καρτέλα μέσω handle ή δείκτη |
| `switch_frame` | browser | Μετάβαση σε iframe μέσω selector ή επιστροφή στο ανώτατο επίπεδο |
| `scroll` | browser | Κύλιση της σελίδας προς τα πάνω ή προς τα κάτω |
| `click_element` | all | Κλικ σε στοιχείο (ref ή selector) |
| `set_value` | all | Αντικατάσταση του κειμένου ενός πεδίου εισαγωγής (ref ή selector) |
| `select_option` | browser | Επιλογή ενός option σε `<select>` βάσει του κειμένου του |
| `press_key` | browser | Πάτημα πλήκτρου ή συνδυασμού πλήκτρων στο εστιασμένο στοιχείο |
| `perform_actions` | all | Εκτέλεση πολλών βημάτων click, fill, select, check, uncheck ή press σε μία κλήση |
| `snapshot` | all | Δέντρο προσβασιμότητας με refs για τη σελίδα ή την οθόνη της εφαρμογής |
| `get_elements` | ios, android, electron | Λήψη διαδραστικών στοιχείων (με φιλτράρισμα + σελιδοποίηση) (ομάδα `elements`) |
| `get_accessibility_tree` | electron | Λήψη δέντρου προσβασιμότητας (με φιλτράρισμα ρόλων) |
| `get_screenshot` | all | Λήψη στιγμιότυπου οθόνης (με αυτόματη βελτιστοποίηση) |
| `get_cookies` | browser | Λήψη όλων των cookies ή ενός συγκεκριμένου cookie (ομάδα `cookies`) |
| `set_cookie` | browser | Ορισμός cookie στο πρόγραμμα περιήγησης (ομάδα `cookies`) |
| `delete_cookies` | browser | Διαγραφή όλων των cookies ή ενός cookie (ομάδα `cookies`) |
| `emulate_device` | browser | Εξομοίωση viewport συσκευής κινητού/tablet (ομάδα `device`) |
| `set_geolocation` | all | Παράκαμψη συντεταγμένων GPS της συσκευής (ομάδα `device`) |
| `execute_script` | all | Εκτέλεση JavaScript (πρόγραμμα περιήγησης) ή εντολών Appium (κινητά) |
| `execute_electron_script` | electron | Εκτέλεση JavaScript στην κύρια διεργασία του Electron |
| `trigger_electron_deeplink` | electron | Ενεργοποίηση deeplink μέσω της εφαρμογής Electron που εκτελείται |
| `mock` | all | Mock αιτημάτων του προγράμματος περιήγησης ή Electron APIs (ομάδα `mocks`) |
| `get_mock_calls` | all | Ανάγνωση των καταγεγραμμένων κλήσεων ενός mock (ομάδα `mocks`) |
| `manage_mock` | all | Εκκαθάριση, επαναφορά ή αποκατάσταση ενός mock (ομάδα `mocks`) |
| `open_web_extension` | browser | Εγκατάσταση web extension και άνοιγμα μιας από τις σελίδες της (ομάδα `extensions`) |
| `query_docs` | all | Αναζήτηση στην τεκμηρίωση του WebdriverIO με λέξη-κλειδί |
| `tap_element` | mobile | Πάτημα σε στοιχείο ή σε συντεταγμένες οθόνης |
| `swipe` | mobile | Χειρονομία σάρωσης προς μια κατεύθυνση |
| `drag_and_drop` | mobile | Μεταφορά μεταξύ στοιχείων ή συντεταγμένων |
| `get_contexts` | mobile | Λίστα διαθέσιμων native/webview contexts |
| `switch_context` | mobile | Εναλλαγή μεταξύ native και webview contexts |
| `rotate_device` | mobile | Περιστροφή σε κατακόρυφο ή οριζόντιο προσανατολισμό |
| `hide_keyboard` | mobile | Απόκρυψη του πληκτρολογίου λογισμικού |
| `get_app_state` | mobile | Λήψη της κατάστασης κύκλου ζωής της εφαρμογής |
| `list_apps` | cloud | Λίστα εφαρμογών που έχουν μεταφορτωθεί (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (ομάδα `cloud-apps`) |
| `upload_app` | cloud | Μεταφόρτωση αρχείου `.apk`/`.ipa` σε πάροχο cloud (ομάδα `cloud-apps`) |
| `enable_tools` | all | Εμφάνιση των κρυφών εργαλείων μίας ή περισσότερων ομάδων |

## Πόροι MCP {#mcp-resources}

Εκτός από τα εργαλεία, ο διακομιστής εκθέτει την τρέχουσα κατάσταση των συνεδριών ως πόρους MCP. Η πλήρης αναφορά βρίσκεται στους [Πόρους](./mcp/resources).

| Resource URI | Περιγραφή |
|-------------|-------------|
| `wdio://sessions` | Ευρετήριο όλων των συνεδριών |
| `wdio://session/current/elements` | Διαδραστικά στοιχεία (προτιμήστε τα από το στιγμιότυπο οθόνης) |
| `wdio://session/current/screenshot` | Στιγμιότυπο οθόνης σε base64 |
| `wdio://session/current/accessibility` | Δέντρο προσβασιμότητας |
| `wdio://session/current/cookies` | Cookies του προγράμματος περιήγησης |
| `wdio://session/current/tabs` | Ανοιχτές καρτέλες του προγράμματος περιήγησης |
| `wdio://session/current/contexts` | Διαθέσιμα contexts κινητού |
| `wdio://session/current/context` | Ενεργό context κινητού |
| `wdio://session/current/app-state/{bundleId}` | Κατάσταση κύκλου ζωής της εφαρμογής κινητού |
| `wdio://session/current/geolocation` | Τρέχουσα παράκαμψη GPS |
| `wdio://session/current/logs` | Logs της συνεδρίας (κονσόλα προγράμματος περιήγησης, logcat, crashlog) |
| `wdio://session/current/capabilities` | Ακατέργαστα WebDriver capabilities |
| `wdio://session/current/code` | Παραγόμενος κώδικας WebdriverIO JS |
| `wdio://session/current/steps` | Καταγραφή βημάτων της συνεδρίας |
| `wdio://session/{sessionId}/code` | Παραγόμενος κώδικας JS για προηγούμενη συνεδρία |
| `wdio://session/{sessionId}/steps` | Βήματα προηγούμενης συνεδρίας |
| `wdio://browserstack/local-binary` | Οδηγίες ρύθμισης του BrowserStack Local |
| `wdio://saucelabs/local-binary` | Οδηγίες ρύθμισης του Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Οδηγίες ρύθμισης του TestMu Tunnel |
| `wdio://testingbot/local-binary` | Οδηγίες ρύθμισης του TestingBot Tunnel |

## Αυτόματος χειρισμός {#automatic-handling}

### Δικαιώματα {#permissions}

Από προεπιλογή, ο διακομιστής MCP παραχωρεί αυτόματα τα δικαιώματα της εφαρμογής (`autoGrantPermissions: true`). Έτσι δεν χρειάζεται να χειρίζεστε χειροκίνητα τα παράθυρα δικαιωμάτων κατά την αυτοματοποίηση.

### Ειδοποιήσεις συστήματος {#system-alerts}

Οι ειδοποιήσεις συστήματος (όπως "Allow notifications?") γίνονται αυτόματα αποδεκτές από προεπιλογή (`autoAcceptAlerts: true`). Για να απορρίπτονται αντί να γίνονται αποδεκτές, ορίστε `autoDismissAlerts: true`.

## Transport {#transport}

Από προεπιλογή, ο διακομιστής εκτελείται μέσω **stdio**, δηλαδή ο AI client τον εκκινεί ως υποδιεργασία. Για clients που δεν υποστηρίζουν MCP μέσω υποδιεργασίας (llama.cpp, Codex secure mode), χρησιμοποιήστε **HTTP transport**:

```bash
npx @wdio/mcp --http --port 3000
```

Για όλες τις επιλογές, συμπεριλαμβανομένων των `--allowedHosts` και `--allowedOrigins`, δείτε το [Transport](./mcp/transport).

## Βελτιστοποίηση απόδοσης {#performance-optimization}

Ο διακομιστής MCP είναι βελτιστοποιημένος για αποδοτική επικοινωνία με τους βοηθούς AI:

-   **Μορφή TOON**: Χρησιμοποιεί Token-Oriented Object Notation για ελάχιστη κατανάλωση tokens
-   **Ανάλυση XML**: Η ανίχνευση στοιχείων σε κινητά χρειάζεται 2 κλήσεις HTTP (αντί για 600+ με την παραδοσιακή μέθοδο)
-   **Συμπίεση στιγμιότυπων οθόνης**: Οι εικόνες συμπιέζονται αυτόματα έως 1MB
-   **Φιλτράρισμα βάσει viewport**: Από προεπιλογή επιστρέφονται μόνο τα ορατά στοιχεία
-   **Σελιδοποίηση**: Οι μεγάλες λίστες στοιχείων μπορούν να σελιδοποιηθούν ώστε να μειωθεί το μέγεθος της απόκρισης

## Χειρισμός σφαλμάτων {#error-handling}

Όλα τα εργαλεία διαθέτουν ισχυρό χειρισμό σφαλμάτων:

-   Τα σφάλματα επιστρέφονται ως περιεχόμενο κειμένου (δεν γίνονται ποτέ throw), ώστε να διατηρείται η σταθερότητα του πρωτοκόλλου MCP
-   Τα περιγραφικά μηνύματα σφάλματος βοηθούν στη διάγνωση προβλημάτων
-   Η κατάσταση της συνεδρίας διατηρείται ακόμη και όταν αποτυγχάνουν μεμονωμένες λειτουργίες

## Περιπτώσεις χρήσης {#use-cases}

### Διασφάλιση ποιότητας {#quality-assurance}

-   Εκτέλεση test cases με τη βοήθεια AI
-   Οπτικός έλεγχος regression με στιγμιότυπα οθόνης
-   Έλεγχος προσβασιμότητας μέσω ανάλυσης του δέντρου προσβασιμότητας

### Web Scraping και εξαγωγή δεδομένων {#web-scraping--data-extraction}

-   Πλοήγηση σε σύνθετες ροές πολλών σελίδων
-   Εξαγωγή δομημένων δεδομένων από δυναμικό περιεχόμενο
-   Χειρισμός αυθεντικοποίησης και διαχείριση συνεδριών

### Δοκιμές εφαρμογών κινητών {#mobile-app-testing}

-   Αυτοματοποίηση tests για πολλές πλατφόρμες (iOS + Android)
-   Επικύρωση ροών onboarding
-   Δοκιμές deep linking και πλοήγησης

### Δοκιμές ενοποίησης {#integration-testing}

-   Δοκιμές ροών εργασίας end-to-end
-   Επαλήθευση ενοποίησης API + UI
-   Έλεγχοι συνέπειας μεταξύ πλατφορμών

## Αντιμετώπιση προβλημάτων {#troubleshooting}

### Το πρόγραμμα περιήγησης δεν ξεκινά {#browser-wont-start}

-   Βεβαιωθείτε ότι το πρόγραμμα περιήγησης-στόχος είναι εγκατεστημένο
-   Ελέγξτε ότι καμία άλλη διεργασία δεν χρησιμοποιεί την προεπιλεγμένη θύρα debugging (9222)
-   Αν εμφανίζονται προβλήματα προβολής, δοκιμάστε τη λειτουργία headless

### Αποτυχία σύνδεσης στο Appium {#appium-connection-failed}

-   Επαληθεύστε ότι ο διακομιστής Appium εκτελείται (`appium`)
-   Ελέγξτε τον host και τη θύρα του Appium στο `appiumConfig`
-   Βεβαιωθείτε ότι είναι εγκατεστημένος ο κατάλληλος driver (`appium driver list`)

### Προβλήματα με τον iOS Simulator {#ios-simulator-issues}

-   Βεβαιωθείτε ότι το Xcode είναι εγκατεστημένο και ενημερωμένο
-   Ελέγξτε ότι υπάρχουν διαθέσιμοι simulators (`xcrun simctl list devices`)
-   Για πραγματικές συσκευές, επαληθεύστε ότι το UDID είναι σωστό

### Προβλήματα με τον Android Emulator {#android-emulator-issues}

-   Βεβαιωθείτε ότι το Android SDK είναι σωστά ρυθμισμένο
-   Επαληθεύστε ότι ο emulator εκτελείται (`adb devices`)
-   Ελέγξτε ότι έχει οριστεί η μεταβλητή περιβάλλοντος `ANDROID_HOME`

## Πόροι {#resources}

-   [Αναφορά εργαλείων](./mcp/tools) - Πλήρης λίστα των διαθέσιμων εργαλείων
-   [Αναφορά πόρων](./mcp/resources) - Πόροι MCP για την τρέχουσα κατάσταση των συνεδριών
-   [Οδηγός selectors](./mcp/selectors) - Τεκμηρίωση της σύνταξης selectors
-   [Διαμόρφωση](./mcp/configuration) - Επιλογές διαμόρφωσης
-   [Transport](./mcp/transport) - Ρύθμιση του HTTP transport
-   [Πάροχοι cloud](./mcp/cloud-providers) - Ενοποίηση με τα cloud των BrowserStack, Sauce Labs, TestMu και TestingBot
-   [Συχνές ερωτήσεις](./mcp/faq) - Συχνές ερωτήσεις
-   [Αποθετήριο GitHub](https://github.com/webdriverio/mcp) - Πηγαίος κώδικας και issues
-   [Πακέτο NPM](https://www.npmjs.com/package/@wdio/mcp) - Το πακέτο στο npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - Προδιαγραφή MCP