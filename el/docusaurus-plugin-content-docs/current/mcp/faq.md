---
id: faq
title: Συχνές Ερωτήσεις
description: "Βρείτε απαντήσεις σε συχνές ερωτήσεις σχετικά με την εγκατάσταση, τη χρήση και την αντιμετώπιση προβλημάτων του διακομιστή WebdriverIO MCP για αυτοματοποίηση προγράμματος περιήγησης και κινητών συσκευών."
---

Συχνές ερωτήσεις σχετικά με το WebdriverIO MCP.

## Γενικά {#general}

### Τι είναι το MCP; {#what-is-mcp}

Το MCP (Model Context Protocol) είναι ένα ανοιχτό πρωτόκολλο που επιτρέπει σε βοηθούς AI όπως το Claude να αλληλεπιδρούν με εξωτερικά εργαλεία και υπηρεσίες. Το WebdriverIO MCP υλοποιεί αυτό το πρωτόκολλο για να παρέχει δυνατότητες αυτοματοποίησης προγράμματος περιήγησης και κινητών συσκευών στο Claude Desktop και στο Claude Code.

### Τι μπορώ να αυτοματοποιήσω με το WebdriverIO MCP; {#what-can-i-automate-with-webdriverio-mcp}

Μπορείτε να αυτοματοποιήσετε:
-   **Προγράμματα περιήγησης επιφάνειας εργασίας** (Chrome, Firefox, Edge, Safari) - πλοήγηση, κλικ, πληκτρολόγηση, στιγμιότυπα οθόνης
-   **Εφαρμογές iOS** - σε προσομοιωτές ή πραγματικές συσκευές
-   **Εφαρμογές Android** - σε εξομοιωτές ή πραγματικές συσκευές
-   **Υβριδικές εφαρμογές** - εναλλαγή μεταξύ native και web contexts
-   **Συσκευές στο cloud** - μέσω των device clouds BrowserStack, Sauce Labs, TestMu, TestingBot και Digital.ai

### Χρειάζεται να γράψω κώδικα; {#do-i-need-to-write-code}

Όχι! Αυτό είναι το κύριο πλεονέκτημα του MCP. Μπορείτε να περιγράψετε τι θέλετε να κάνετε σε φυσική γλώσσα και το Claude θα χρησιμοποιήσει τα κατάλληλα εργαλεία για να ολοκληρώσει την εργασία.

**Παραδείγματα prompts:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## Εγκατάσταση & Ρύθμιση {#installation--setup}

### Πώς εγκαθιστώ το WebdriverIO MCP; {#how-do-i-install-webdriverio-mcp}

Δεν χρειάζεται να το εγκαταστήσετε ξεχωριστά. Ο διακομιστής MCP εκτελείται αυτόματα μέσω npx όταν τον ρυθμίσετε στο harness σας. Προσθέστε το παρακάτω στη διαμόρφωσή σας:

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

### Πού βρίσκεται το αρχείο διαμόρφωσης του Claude Desktop; {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Χρειάζομαι το Appium για αυτοματοποίηση προγράμματος περιήγησης; {#do-i-need-appium-for-browser-automation}

Όχι. Η αυτοματοποίηση προγράμματος περιήγησης απαιτεί μόνο να είναι εγκατεστημένο το πρόγραμμα περιήγησης-στόχος. Το WebdriverIO διαχειρίζεται αυτόματα τους drivers.

### Χρειάζομαι το Appium για αυτοματοποίηση κινητών συσκευών; {#do-i-need-appium-for-mobile-automation}

Ναι. Η αυτοματοποίηση κινητών συσκευών απαιτεί:
1. Να εκτελείται ο διακομιστής Appium (`npm install -g appium && appium`)
2. Να είναι εγκατεστημένοι οι drivers της πλατφόρμας (`appium driver install xcuitest` για iOS, `appium driver install uiautomator2` για Android)
3. Τα κατάλληλα εργαλεία ανάπτυξης (Xcode για iOS, Android SDK για Android)

## Αυτοματοποίηση Προγράμματος Περιήγησης {#browser-automation}

### Ποια προγράμματα περιήγησης υποστηρίζονται; {#which-browsers-are-supported}

Υποστηρίζονται τα Chrome, Firefox, Edge και Safari. Χρησιμοποιήστε την παράμετρο `browser` στο `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Μπορώ να εκτελέσω το πρόγραμμα περιήγησης σε headless λειτουργία; {#can-i-run-the-browser-in-headless-mode}

Ναι. Η headless λειτουργία είναι η προεπιλογή (`headless: true`). Ζητήστε από το Claude να το εκτελέσει σε headed λειτουργία αν θέλετε να βλέπετε το πρόγραμμα περιήγησης:

"Start Chrome in headed mode (not headless)"

### Μπορώ να ορίσω το μέγεθος του παραθύρου του προγράμματος περιήγησης; {#can-i-set-the-browser-window-size}

Ναι. Μπορείτε να καθορίσετε διαστάσεις κατά την εκκίνηση του προγράμματος περιήγησης:

"Start Chrome with a window size of 1920x1080"

Υποστηριζόμενες διαστάσεις: 400–3840 pixels πλάτος, 400–2160 pixels ύψος. Η προεπιλογή είναι 1280×800.

### Μπορώ να εκκινήσω το πρόγραμμα περιήγησης και να πλοηγηθώ σε ένα βήμα; {#can-i-start-the-browser-and-navigate-in-one-step}

Ναι! Χρησιμοποιήστε την παράμετρο `navigationUrl`:

"Start Chrome and navigate to https://webdriver.io"

Αυτό είναι πιο αποδοτικό από το να εκκινήσετε το πρόγραμμα περιήγησης και στη συνέχεια να πλοηγηθείτε ξεχωριστά.

### Πώς τραβάω στιγμιότυπα οθόνης; {#how-do-i-take-screenshots}

Απλώς ζητήστε:

"Take a screenshot of the current page"

Τα στιγμιότυπα οθόνης βελτιστοποιούνται αυτόματα:
- Κλιμακώνονται σε μέγιστη διάσταση 2000px
- Συμπιέζονται σε μέγιστο μέγεθος αρχείου 1MB
- Μορφή: PNG ή JPEG (επιλέγεται αυτόματα για βέλτιστη ποιότητα)

### Μπορώ να αλληλεπιδράσω με iframes; {#can-i-interact-with-iframes}

Ναι. Χρησιμοποιήστε το εργαλείο `switch_frame` για να μεταβείτε σε ένα iframe μέσω CSS ή XPath selector. Τα επόμενα εργαλεία ενεργούν μέσα στο frame στο οποίο μεταβήκατε μέχρι να επιστρέψετε. Παραλείψτε τον selector για να επιστρέψετε στο frame ανώτατου επιπέδου. Τα iframes πρέπει να προέρχονται από το ίδιο origin με την κύρια σελίδα.

### Μπορώ να εκτελέσω προσαρμοσμένη JavaScript; {#can-i-execute-custom-javascript}

Ναι! Χρησιμοποιήστε το εργαλείο `execute_script`:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### Μπορώ να συνδεθώ σε μια υπάρχουσα συνεδρία Chrome; {#can-i-attach-to-an-existing-chrome-session}

Ναι. Χρησιμοποιήστε πρώτα το `launch_chrome` (ανοίγει το Chrome με απομακρυσμένη αποσφαλμάτωση) και στη συνέχεια το `start_session` με `attach: true`.

"Launch Chrome with remote debugging, then attach to it"

### Μπορώ να δουλέψω με πολλαπλές καρτέλες; {#can-i-work-with-multiple-tabs}

Ναι. Χρησιμοποιήστε το `get_tabs` για να εμφανίσετε τις ανοιχτές καρτέλες και το `switch_tab` για να εστιάσετε σε μια συγκεκριμένη:

"Get all open tabs"
"Switch to the tab at index 1"

## Αυτοματοποίηση Κινητών Συσκευών {#mobile-automation}

### Πώς ξεκινάω μια συνεδρία iOS ή Android; {#how-do-i-start-an-ios-or-android-session}

Χρησιμοποιήστε το `start_session` με την κατάλληλη πλατφόρμα:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

Ή για μια ήδη εγκατεστημένη εφαρμογή:

"Start the app with noReset enabled on the iPhone 15 simulator"

### Μπορώ να κάνω δοκιμές σε πραγματικές συσκευές; {#can-i-test-on-real-devices}

Ναι! Για πραγματικές συσκευές, θα χρειαστείτε το UDID της συσκευής:

-   **iOS:** Συνδέστε τη συσκευή, ανοίξτε το Finder, κάντε κλικ στη συσκευή και κάντε κλικ στον σειριακό αριθμό για να εμφανιστεί το UDID
-   **Android:** Εκτελέστε `adb devices` στο τερματικό

Στη συνέχεια ζητήστε:

"Start my iOS app on the real device with UDID abc123..."

### Πώς χειρίζομαι τα παράθυρα διαλόγου αδειών; {#how-do-i-handle-permission-dialogs}

Από προεπιλογή, οι άδειες παραχωρούνται αυτόματα (`autoGrantPermissions: true`). Αν χρειάζεται να δοκιμάσετε ροές αδειών, μπορείτε να το απενεργοποιήσετε:

"Start my app without automatically granting permissions"

### Ποιες χειρονομίες υποστηρίζονται; {#what-gestures-are-supported}

-   **Tap:** Πάτημα σε στοιχεία ή συντεταγμένες (`tap_element`)
-   **Swipe:** Σάρωση προς τα πάνω, κάτω, αριστερά ή δεξιά (`swipe`)
-   **Drag and Drop:** Σύρσιμο από ένα στοιχείο σε άλλο ή σε συντεταγμένες (`drag_and_drop`)

Το `long_press` δεν είναι εργαλείο. Εκτελέστε την εντολή παρατεταμένου πατήματος `mobile:` του Appium μέσω του `execute_script`.

### Πώς κάνω κύλιση σε εφαρμογές κινητών; {#how-do-i-scroll-in-mobile-apps}

Χρησιμοποιήστε χειρονομίες σάρωσης:

"Swipe up to scroll down"
"Swipe down to scroll up"

### Μπορώ να περιστρέψω τη συσκευή; {#can-i-rotate-the-device}

Ναι:

"Rotate the device to landscape"
"Rotate the device to portrait"

### Πώς χειρίζομαι υβριδικές εφαρμογές; {#how-do-i-handle-hybrid-apps}

Για εφαρμογές με webviews, μπορείτε να αλλάξετε context:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Μπορώ να εκτελέσω εντολές κινητών του Appium; {#can-i-execute-appium-mobile-commands}

Ναι! Χρησιμοποιήστε το εργαλείο `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Πάτημα BACK στο Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Επιλογή Στοιχείων {#element-selection}

### Πώς γνωρίζει ο βοηθός AI με ποιο στοιχείο να αλληλεπιδράσει; {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Χρησιμοποιεί τον πόρο `wdio://session/current/elements` ή, σε κινητές συσκευές και Electron, το εργαλείο `get_elements` για να αναγνωρίσει τα διαδραστικά στοιχεία στη σελίδα/οθόνη. Κάθε στοιχείο συνοδεύεται από έτοιμους προς χρήση selectors. Στα προγράμματα περιήγησης, το `snapshot` δίνει την ίδια εικόνα ως δέντρο προσβασιμότητας με refs.

### Τι γίνεται αν υπάρχουν πάρα πολλά στοιχεία στη σελίδα; {#what-if-there-are-too-many-elements-on-the-page}

Χρησιμοποιήστε σελιδοποίηση για να διαχειριστείτε μεγάλες λίστες στοιχείων:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

Η απόκριση περιλαμβάνει τα `total`, `showing` και `hasMore` για να σας βοηθήσει να περιηγηθείτε στα στοιχεία.

### Τι γίνεται αν το Claude κάνει κλικ στο λάθος στοιχείο; {#what-if-claude-clicks-the-wrong-element}

Μπορείτε να είστε πιο συγκεκριμένοι:

-   Δώστε το ακριβές κείμενο: "Click the button that says 'Submit Order'"
-   Δώστε selector: "Click the element with selector #submit-btn"
-   Δώστε accessibility ID: "Click the element with accessibility ID loginButton"

### Ποια είναι η καλύτερη στρατηγική selectors για κινητές συσκευές; {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (το καλύτερο) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (έσχατη λύση) - πιο αργό αλλά λειτουργεί παντού

### Τι είναι το δέντρο προσβασιμότητας και πότε πρέπει να το χρησιμοποιώ; {#what-is-the-accessibility-tree-and-when-should-i-use-it}

Το δέντρο προσβασιμότητας παρέχει σημασιολογικές πληροφορίες για τα στοιχεία της σελίδας (ρόλους, ονόματα, καταστάσεις). Στα προγράμματα περιήγησης, το `snapshot` το επιστρέφει με refs. Χρησιμοποιήστε το όταν:
- Χρειάζεται να βρείτε στοιχεία βάσει κειμένου ή ρόλου προσβασιμότητας (button, link, textbox κ.λπ.)
- Χρειάζεστε λεπτομερείς σημασιολογικές πληροφορίες για τα στοιχεία

Το `get_accessibility_tree` είναι διαθέσιμο μόνο για συνεδρίες Electron. Χρησιμοποιήστε το εκεί για φιλτράρισμα βάσει ρόλου:

"Get accessibility tree filtered to button and link roles"

## Διαχείριση Συνεδριών {#session-management}

### Μπορώ να έχω πολλαπλές συνεδρίες ταυτόχρονα; {#can-i-have-multiple-sessions-at-once}

Ναι. Δώστε σε κάθε συνεδρία ένα `name` και ξεκινήστε τις επιπλέον συνεδρίες με `onExisting: "keep"` ώστε η προεπιλεγμένη συνεδρία να συνεχίσει να εκτελείται. Στοχεύστε μια συνεδρία με `session: "<name>"` σε οποιοδήποτε εργαλείο. Τα αποτελέσματα από μια ονομασμένη συνεδρία ξεκινούν με `[session: <name> (<id8>)]` όταν τη στοχεύετε ή όταν είναι ενεργές περισσότερες από μία συνεδρίες.

"Start a Firefox session named admin and keep the Chrome session running"

### Τι συμβαίνει όταν κλείνω μια συνεδρία; {#what-happens-when-i-close-a-session}

Εξαρτάται από τον τύπο της συνεδρίας και τις ρυθμίσεις:

-   **Πρόγραμμα περιήγησης:** Το πρόγραμμα περιήγησης κλείνει εντελώς
-   **Κινητό με `noReset: false`:** Η εφαρμογή τερματίζεται
-   **Κινητό με `noReset: true` ή χωρίς `appPath`:** Η εφαρμογή παραμένει ανοιχτή (η συνεδρία αποσυνδέεται αυτόματα)

### Μπορώ να διατηρήσω την κατάσταση της εφαρμογής μεταξύ συνεδριών; {#can-i-preserve-app-state-between-sessions}

Ναι! Χρησιμοποιήστε την επιλογή `noReset`:

"Start my app with noReset enabled"

Αυτό διατηρεί την κατάσταση σύνδεσης, τις προτιμήσεις και άλλα δεδομένα της εφαρμογής.

### Ποια είναι η διαφορά μεταξύ κλεισίματος και αποσύνδεσης (detach); {#whats-the-difference-between-close-and-detach}

-   **Κλείσιμο:** Τερματίζει εντελώς το πρόγραμμα περιήγησης/την εφαρμογή
-   **Αποσύνδεση (detach):** Αποσυνδέει την αυτοματοποίηση αλλά διατηρεί το πρόγραμμα περιήγησης/την εφαρμογή σε λειτουργία

Η αποσύνδεση είναι χρήσιμη όταν θέλετε να επιθεωρήσετε χειροκίνητα την κατάσταση μετά την αυτοματοποίηση.

### Η συνεδρία μου λήγει συνεχώς κατά την αποσφαλμάτωση {#my-session-keeps-timing-out-during-debugging}

Αυξήστε το χρονικό όριο εντολών:

"Start my app with newCommandTimeout of 300 seconds"

Η προεπιλογή είναι 300 δευτερόλεπτα. Για πολύ μεγάλες συνεδρίες αποσφαλμάτωσης, δοκιμάστε 600 δευτερόλεπτα.

## Αντιμετώπιση Προβλημάτων {#troubleshooting}

### Σφάλμα "Session not found" {#session-not-found-error}

Αυτό σημαίνει ότι δεν υπάρχει ενεργή συνεδρία. Ξεκινήστε πρώτα μια συνεδρία προγράμματος περιήγησης ή εφαρμογής:

"Start Chrome and navigate to google.com"

### Σφάλμα "Element not found" {#element-not-found-error}

Το στοιχείο μπορεί να μην είναι ορατό ή να έχει διαφορετικό selector. Δοκιμάστε:

1. Να ζητήσετε από το Claude να λάβει πρώτα όλα τα ορατά στοιχεία
2. Να δώσετε έναν πιο συγκεκριμένο selector
3. Να περιμένετε να φορτώσει πλήρως η σελίδα/εφαρμογή
4. Να αναζητήσετε στοιχεία εκτός οθόνης: σε κινητές συσκευές ή Electron, χρησιμοποιήστε το `get_elements` με `inViewportOnly: false`. Στα προγράμματα περιήγησης, το `snapshot` δεν περιορίζεται στο viewport εκτός αν περάσετε `viewport: true`.

### Το πρόγραμμα περιήγησης δεν ξεκινά {#browser-wont-start}

1. Βεβαιωθείτε ότι το πρόγραμμα περιήγησης-στόχος είναι εγκατεστημένο
2. Ελέγξτε αν κάποια άλλη διεργασία χρησιμοποιεί τη θύρα αποσφαλμάτωσης (9222)
3. Δοκιμάστε τη headless λειτουργία

### Αποτυχία σύνδεσης με το Appium {#appium-connection-failed}

Αυτό είναι το πιο συνηθισμένο πρόβλημα κατά την έναρξη της αυτοματοποίησης κινητών συσκευών.

1. **Επαληθεύστε ότι το Appium εκτελείται**: `curl http://localhost:4723/status`
2. Ξεκινήστε το Appium αν χρειάζεται: `appium`
3. Ελέγξτε ότι η σύνδεση με το Appium αντιστοιχεί στον διακομιστή (χρησιμοποιήστε το `appiumConfig` στο `start_session`)
4. Βεβαιωθείτε ότι οι drivers είναι εγκατεστημένοι: `appium driver list --installed`

:::tip
Ο διακομιστής MCP απαιτεί το Appium να εκτελείται πριν από την έναρξη συνεδριών κινητών συσκευών. Φροντίστε να ξεκινήσετε πρώτα το Appium:
```sh
appium
```
Μελλοντικές εκδόσεις ενδέχεται να περιλαμβάνουν αυτόματη διαχείριση της υπηρεσίας Appium.
:::

### Ο iOS Simulator δεν ξεκινά {#ios-simulator-wont-start}

1. Βεβαιωθείτε ότι το Xcode είναι εγκατεστημένο: `xcode-select --install`
2. Εμφανίστε τους διαθέσιμους προσομοιωτές: `xcrun simctl list devices`
3. Ελέγξτε για συγκεκριμένα σφάλματα του προσομοιωτή στο Console.app

### Ο Android Emulator δεν ξεκινά {#android-emulator-wont-start}

1. Ορίστε το `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Ελέγξτε τους εξομοιωτές: `emulator -list-avds`
3. Ξεκινήστε τον εξομοιωτή χειροκίνητα: `emulator -avd <avd-name>`
4. Επαληθεύστε ότι η συσκευή είναι συνδεδεμένη: `adb devices`

### Τα στιγμιότυπα οθόνης δεν λειτουργούν {#screenshots-arent-working}

1. Για κινητές συσκευές, βεβαιωθείτε ότι η συνεδρία είναι ενεργή
2. Για πρόγραμμα περιήγησης, δοκιμάστε μια διαφορετική σελίδα (ορισμένες σελίδες μπλοκάρουν τα στιγμιότυπα οθόνης)
3. Ελέγξτε τα αρχεία καταγραφής του Claude Desktop για σφάλματα

Τα στιγμιότυπα οθόνης συμπιέζονται αυτόματα σε μέγιστο 1MB, οπότε τα μεγάλα στιγμιότυπα θα λειτουργήσουν αλλά ενδέχεται να έχουν χαμηλότερη ποιότητα.

## Απόδοση {#performance}

### Γιατί η αυτοματοποίηση κινητών συσκευών είναι αργή; {#why-is-mobile-automation-slow}

Η αυτοματοποίηση κινητών συσκευών περιλαμβάνει:
1. Επικοινωνία μέσω δικτύου με τον διακομιστή Appium
2. Επικοινωνία του Appium με τη συσκευή/τον προσομοιωτή
3. Απόδοση και απόκριση της συσκευής

Συμβουλές για ταχύτερη αυτοματοποίηση:
-   Χρησιμοποιήστε εξομοιωτές/προσομοιωτές αντί για πραγματικές συσκευές κατά την ανάπτυξη
-   Χρησιμοποιήστε accessibility IDs αντί για XPath
-   Ενεργοποιήστε το `inViewportOnly: true` για τον εντοπισμό στοιχείων
-   Χρησιμοποιήστε σελιδοποίηση (`limit`) για να μειώσετε τη χρήση tokens

### Πώς μπορώ να επιταχύνω τον εντοπισμό στοιχείων; {#how-can-i-speed-up-element-detection}

Ο διακομιστής MCP ήδη βελτιστοποιεί τον εντοπισμό στοιχείων χρησιμοποιώντας ανάλυση του XML page source (2 κλήσεις HTTP έναντι 600+ για τα παραδοσιακά ερωτήματα στοιχείων). Επιπλέον συμβουλές:

-   Ορίστε `inViewportOnly: true` για να φιλτράρετε τα στοιχεία εκτός οθόνης
-   Ορίστε `includeContainers: false` (προεπιλογή)
-   Χρησιμοποιήστε τα `limit` και `offset` για σελιδοποίηση σε μεγάλες οθόνες
-   Χρησιμοποιήστε συγκεκριμένους selectors αντί να αναζητάτε όλα τα στοιχεία

### Τα στιγμιότυπα οθόνης είναι αργά ή αποτυγχάνουν {#screenshots-are-slow-or-failing}

Τα στιγμιότυπα οθόνης βελτιστοποιούνται αυτόματα:
- Αλλάζει το μέγεθός τους αν είναι μεγαλύτερα από 2000px
- Συμπιέζονται ώστε να παραμένουν κάτω από 1MB
- Μετατρέπονται σε JPEG αν το PNG είναι πολύ μεγάλο

Αυτή η βελτιστοποίηση μειώνει τον χρόνο επεξεργασίας και διασφαλίζει ότι το Claude μπορεί να χειριστεί την εικόνα.

## Περιορισμοί {#limitations}

### Ποιοι είναι οι τρέχοντες περιορισμοί; {#what-are-the-current-limitations}

-   **Ονόματα συνεδριών:** Οι ονομασμένες συνεδρίες υπάρχουν μόνο όσο εκτελείται η διεργασία του διακομιστή
-   **Υποστήριξη iframe:** Τα iframes ίδιου origin υποστηρίζονται μέσω του `switch_frame`· τα iframes διαφορετικού origin δεν είναι προσβάσιμα λόγω περιορισμών ασφαλείας του προγράμματος περιήγησης
-   **Μεταφόρτωση αρχείων:** Δεν υποστηρίζεται απευθείας μέσω εργαλείων
-   **Ήχος/Βίντεο:** Δεν είναι δυνατή η αλληλεπίδραση με την αναπαραγωγή πολυμέσων
-   **Επεκτάσεις προγράμματος περιήγησης:** Δεν υποστηρίζονται

### Μπορώ να το χρησιμοποιήσω για δοκιμές παραγωγής; {#can-i-use-this-for-production-testing}

Το WebdriverIO MCP έχει σχεδιαστεί για διαδραστική αυτοματοποίηση με τη βοήθεια AI. Για δοκιμές CI/CD παραγωγής, εξετάστε τη χρήση του παραδοσιακού test runner του WebdriverIO με πλήρη προγραμματιστικό έλεγχο.

## Ασφάλεια {#security}

### Είναι ασφαλή τα δεδομένα μου; {#is-my-data-secure}

Ο διακομιστής MCP εκτελείται τοπικά στον υπολογιστή σας. Όλη η αυτοματοποίηση γίνεται μέσω τοπικών συνδέσεων προγράμματος περιήγησης/Appium. Δεν αποστέλλονται δεδομένα σε εξωτερικούς διακομιστές πέρα από όσους πλοηγείστε ρητά.

Όταν χρησιμοποιείτε τη λειτουργία μεταφοράς HTTP (`--http`), ο διακομιστής από προεπιλογή δέχεται συνδέσεις μόνο από το `localhost`· χρησιμοποιήστε τα `--allowedHosts` και `--allowedOrigins` για να ελέγξετε την πρόσβαση. Δείτε το [Transport](./transport) για λεπτομέρειες.

### Μπορεί το Claude να έχει πρόσβαση στους κωδικούς πρόσβασής μου; {#can-claude-access-my-passwords}

Το Claude μπορεί να δει το περιεχόμενο της σελίδας και να αλληλεπιδράσει με στοιχεία, αλλά:
-   Οι κωδικοί πρόσβασης σε πεδία `<input type="password">` είναι κρυμμένοι
-   Θα πρέπει να αποφεύγετε την αυτοματοποίηση ευαίσθητων διαπιστευτηρίων
-   Χρησιμοποιήστε δοκιμαστικούς λογαριασμούς για την αυτοματοποίηση

## Συνεισφορά {#contributing}

### Πώς μπορώ να συνεισφέρω; {#how-can-i-contribute}

Επισκεφθείτε το [αποθετήριο GitHub](https://github.com/webdriverio/mcp) για να:
-   Αναφέρετε σφάλματα
-   Ζητήσετε λειτουργίες
-   Υποβάλετε pull requests

### Πού μπορώ να βρω βοήθεια; {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Τεκμηρίωση WebdriverIO](https://webdriver.io/)