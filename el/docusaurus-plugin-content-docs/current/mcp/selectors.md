---
id: selectors
title: Επιλογείς
description: "Επιλέξτε επιλογείς για τον εντοπισμό στοιχείων σε ιστοσελίδες και εφαρμογές κινητών κατά την αυτοματοποίηση με τον διακομιστή MCP του WebdriverIO."
---

Ο διακομιστής MCP του WebdriverIO υποστηρίζει πολλαπλές στρατηγικές επιλογέων για τον εντοπισμό στοιχείων σε ιστοσελίδες και εφαρμογές κινητών.

:::info

Για πλήρη τεκμηρίωση των επιλογέων, συμπεριλαμβανομένων όλων των στρατηγικών επιλογέων του WebdriverIO, δείτε τον κύριο οδηγό [Επιλογείς](/docs/selectors). Αυτή η σελίδα εστιάζει στους επιλογείς που χρησιμοποιούνται συνήθως με τον διακομιστή MCP.

:::

## Επιλογείς Web {#web-selectors}

Για την αυτοματοποίηση προγράμματος περιήγησης, ο διακομιστής MCP υποστηρίζει όλους τους τυπικούς επιλογείς του WebdriverIO. Οι πιο συχνά χρησιμοποιούμενοι περιλαμβάνουν:

| Επιλογέας | Παράδειγμα                     | Περιγραφή                             |
| --------- | ------------------------------ | ------------------------------------- |
| CSS       | `#login-button`, `.submit-btn` | Τυπικοί επιλογείς CSS                 |
| XPath     | `//button[@id='submit']`       | Εκφράσεις XPath                       |
| Text      | `button=Submit`, `a*=Click`    | Επιλογείς κειμένου του WebdriverIO    |
| ARIA      | `aria/Submit Button`           | Επιλογείς ονόματος προσβασιμότητας    |
| Test ID   | `[data-testid="submit"]`       | Συνιστάται για δοκιμές                |

Για αναλυτικά παραδείγματα και βέλτιστες πρακτικές, δείτε την τεκμηρίωση [Επιλογείς](/docs/selectors).

## Επιλογείς Κινητών {#mobile-selectors}

Οι επιλογείς κινητών λειτουργούν τόσο σε πλατφόρμες iOS όσο και Android μέσω του Appium.

### Accessibility ID (Συνιστάται) {#accessibility-id-recommended}

Τα Accessibility IDs είναι ο **πιο αξιόπιστος επιλογέας για πολλαπλές πλατφόρμες**. Λειτουργούν τόσο σε iOS όσο και σε Android και παραμένουν σταθερά μεταξύ ενημερώσεων της εφαρμογής.

```text
# Syntax
~accessibilityId

# Examples
~loginButton
~submitForm
~usernameField
```

:::tip Βέλτιστη Πρακτική
Προτιμάτε πάντα τα accessibility IDs όταν είναι διαθέσιμα. Παρέχουν:
- Συμβατότητα μεταξύ πλατφορμών (iOS + Android)
- Σταθερότητα κατά τις αλλαγές του UI
- Καλύτερη συντηρησιμότητα των δοκιμών
- Βελτιωμένη προσβασιμότητα της εφαρμογής σας
:::

### Επιλογείς Android {#android-selectors}

#### UiAutomator {#uiautomator}

Οι επιλογείς UiAutomator είναι ισχυροί και γρήγοροι για το Android.

```text
# By Text
android=new UiSelector().text("Login")

# By Partial Text
android=new UiSelector().textContains("Log")

# By Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# By Class Name
android=new UiSelector().className("android.widget.Button")

# By Description (Accessibility)
android=new UiSelector().description("Login button")

# Combined Conditions
android=new UiSelector().className("android.widget.Button").text("Login")

# Scrollable Container
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Τα Resource IDs παρέχουν σταθερή αναγνώριση στοιχείων στο Android.

```text
# Full Resource ID
id=com.example.app:id/login_button

# Partial ID (app package inferred)
id=login_button
```

#### XPath (Android) {#xpath-android}

Το XPath λειτουργεί στο Android, αλλά είναι πιο αργό από το UiAutomator.

```text
# By Class and Text
//android.widget.Button[@text='Login']

# By Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# By Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Hierarchical
//android.widget.LinearLayout/android.widget.Button[1]
```

### Επιλογείς iOS {#ios-selectors}

#### Predicate String {#predicate-string}

Τα iOS Predicate Strings είναι γρήγορα και ισχυρά για την αυτοματοποίηση στο iOS.

```text
# By Label
-ios predicate string:label == "Login"

# By Partial Label
-ios predicate string:label CONTAINS "Log"

# By Name
-ios predicate string:name == "loginButton"

# By Type
-ios predicate string:type == "XCUIElementTypeButton"

# By Value
-ios predicate string:value == "ON"

# Combined Conditions
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Visibility
-ios predicate string:label == "Login" AND visible == 1

# Case Insensitive
-ios predicate string:label ==[c] "login"
```

**Τελεστές Predicate:**

| Τελεστής     | Περιγραφή                     |
| ------------ | ----------------------------- |
| `==`         | Ίσο                           |
| `!=`         | Διάφορο                       |
| `CONTAINS`   | Περιέχει υποσυμβολοσειρά      |
| `BEGINSWITH` | Ξεκινά με                     |
| `ENDSWITH`   | Τελειώνει με                  |
| `LIKE`       | Αντιστοίχιση με μπαλαντέρ     |
| `MATCHES`    | Αντιστοίχιση με regex         |
| `AND`        | Λογικό AND                    |
| `OR`         | Λογικό OR                     |

#### Class Chain {#class-chain}

Τα iOS Class Chains παρέχουν ιεραρχικό εντοπισμό στοιχείων με καλή απόδοση.

```text
# Direct Child
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Any Descendant
-ios class chain:**/XCUIElementTypeButton

# By Index
-ios class chain:**/XCUIElementTypeCell[3]

# Combined with Predicate
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Hierarchical
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Last Element
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

Το XPath λειτουργεί στο iOS, αλλά είναι πιο αργό από τα predicate strings.

```text
# By Type and Label
//XCUIElementTypeButton[@label='Login']

# By Name
//XCUIElementTypeTextField[@name='username']

# By Value
//XCUIElementTypeSwitch[@value='1']

# Hierarchical
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## Στρατηγική Επιλογέων για Πολλαπλές Πλατφόρμες {#cross-platform-selector-strategy}

Όταν γράφετε δοκιμές που πρέπει να λειτουργούν τόσο σε iOS όσο και σε Android, χρησιμοποιήστε την εξής σειρά προτεραιότητας:

### 1. Accessibility ID (Βέλτιστο) {#1-accessibility-id-best}

```text
# Works on both platforms
~loginButton
```

### 2. Επιλογείς Ειδικοί για Πλατφόρμα με Λογική Συνθηκών {#2-platform-specific-with-conditional-logic}

Όταν τα accessibility IDs δεν είναι διαθέσιμα, χρησιμοποιήστε επιλογείς ειδικούς για κάθε πλατφόρμα:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (Έσχατη Λύση) {#3-xpath-last-resort}

Το XPath λειτουργεί και στις δύο πλατφόρμες, αλλά με διαφορετικούς τύπους στοιχείων:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## Αναφορά Τύπων Στοιχείων {#element-types-reference}

### Τύποι Στοιχείων Android {#android-element-types}

| Τύπος                         | Περιγραφή              |
| ----------------------------- | ---------------------- |
| `android.widget.Button`       | Κουμπί                 |
| `android.widget.EditText`     | Πεδίο εισαγωγής κειμένου |
| `android.widget.TextView`     | Ετικέτα κειμένου       |
| `android.widget.ImageView`    | Εικόνα                 |
| `android.widget.ImageButton`  | Κουμπί εικόνας         |
| `android.widget.CheckBox`     | Πλαίσιο ελέγχου        |
| `android.widget.RadioButton`  | Κουμπί επιλογής        |
| `android.widget.Switch`       | Διακόπτης εναλλαγής    |
| `android.widget.Spinner`      | Αναπτυσσόμενο μενού    |
| `android.widget.ListView`     | Προβολή λίστας         |
| `android.widget.RecyclerView` | Recycler view          |
| `android.widget.ScrollView`   | Κοντέινερ κύλισης      |

### Τύποι Στοιχείων iOS {#ios-element-types}

| Τύπος                            | Περιγραφή                |
| -------------------------------- | ------------------------ |
| `XCUIElementTypeButton`          | Κουμπί                   |
| `XCUIElementTypeTextField`       | Πεδίο εισαγωγής κειμένου |
| `XCUIElementTypeSecureTextField` | Πεδίο κωδικού πρόσβασης  |
| `XCUIElementTypeStaticText`      | Ετικέτα κειμένου         |
| `XCUIElementTypeImage`           | Εικόνα                   |
| `XCUIElementTypeSwitch`          | Διακόπτης εναλλαγής      |
| `XCUIElementTypeSlider`          | Ολισθητής                |
| `XCUIElementTypePicker`          | Τροχός επιλογής          |
| `XCUIElementTypeTable`           | Προβολή πίνακα           |
| `XCUIElementTypeCell`            | Κελί πίνακα              |
| `XCUIElementTypeCollectionView`  | Προβολή συλλογής         |
| `XCUIElementTypeScrollView`      | Προβολή κύλισης          |

## Βέλτιστες Πρακτικές {#best-practices}

### Να κάνετε {#do}

- **Χρησιμοποιείτε accessibility IDs** για σταθερούς επιλογείς που λειτουργούν σε πολλαπλές πλατφόρμες
- **Προσθέτετε χαρακτηριστικά data-testid** στα στοιχεία web για δοκιμές
- **Χρησιμοποιείτε resource IDs** στο Android όταν τα accessibility IDs δεν είναι διαθέσιμα
- **Προτιμάτε τα predicate strings** αντί για XPath στο iOS
- **Διατηρείτε τους επιλογείς απλούς** και συγκεκριμένους

### Να μην κάνετε {#dont}

- **Αποφεύγετε μακριές εκφράσεις XPath** - είναι αργές και εύθραυστες
- **Μην βασίζεστε σε δείκτες θέσης** για δυναμικές λίστες
- **Αποφεύγετε επιλογείς βασισμένους σε κείμενο** για εφαρμογές με τοπικοποίηση
- **Μην χρησιμοποιείτε απόλυτο XPath** (που ξεκινά από τη ρίζα)

### Παραδείγματα Καλών και Κακών Επιλογέων {#examples-of-good-vs-bad-selectors}

```text
# Good - Stable accessibility ID
~loginButton

# Bad - Fragile XPath with indices
//div[3]/form/button[2]

# Good - Specific CSS with test ID
[data-testid="submit-button"]

# Bad - Class that might change
.btn-primary-lg-v2

# Good - UiAutomator with resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Bad - Text that might be localized
android=new UiSelector().text("Submit")
```

## Αποσφαλμάτωση Επιλογέων {#debugging-selectors}

### Web (Chrome DevTools) {#web-chrome-devtools}

1. Ανοίξτε τα Chrome DevTools (F12)
2. Χρησιμοποιήστε τον πίνακα Elements για να επιθεωρήσετε στοιχεία
3. Κάντε δεξί κλικ σε ένα στοιχείο → Copy → Copy selector
4. Δοκιμάστε επιλογείς στην Console: `document.querySelector('your-selector')`

### Κινητά (Appium Inspector) {#mobile-appium-inspector}

1. Εκκινήστε το Appium Inspector
2. Συνδεθείτε στη συνεδρία που εκτελείται
3. Κάντε κλικ σε στοιχεία για να δείτε όλα τα διαθέσιμα χαρακτηριστικά
4. Χρησιμοποιήστε τη λειτουργία "Search for element" για να δοκιμάσετε επιλογείς

### Χρήση του `get_elements` {#using-get_elements}

Σε συνεδρίες iOS, Android και Electron, το εργαλείο `get_elements` επιστρέφει πολλαπλές στρατηγικές επιλογέων για κάθε στοιχείο:

```text
Ask: "Get all visible elements on the screen"
```

Αυτό επιστρέφει στοιχεία με προ-δημιουργημένους επιλογείς που μπορείτε να χρησιμοποιήσετε απευθείας.

#### Προχωρημένες Επιλογές {#advanced-options}

Για περισσότερο έλεγχο στην ανακάλυψη στοιχείων:

```text
# Get elements with their coordinates for layout debugging
Get visible elements with includeBounds enabled

# Get the next 20 elements (pagination)
Get visible elements with limit 20 and offset 20

# Include layout containers for debugging
Get visible elements with includeContainers enabled
```

Η απόκριση είναι σελιδοποιημένη: ένα αντικείμενο με τα πεδία `total`, `showing`, `hasMore` και `elements`, κωδικοποιημένο σε TOON αντί για JSON.

### Χρήση του `snapshot` (Πρόγραμμα Περιήγησης) {#using-snapshot-browser}

Στα προγράμματα περιήγησης, το `get_elements` δεν εμφανίζεται στη λίστα, οπότε χρησιμοποιήστε το `snapshot`. Επιστρέφει τη σελίδα ως δέντρο προσβασιμότητας με refs, όπως `button "Save" [ref=e3]`. Περάστε ένα ref στο `click_element`, `set_value` ή `select_option`, ή πολλά refs στο `perform_actions`.

```text
# Interactive elements (default)
Take a snapshot

# Only the parts of the page that contain "Save"
Take a snapshot with find "Save"

# Include text as well as interactive elements
Take a snapshot with full enabled
```

### Χρήση του `get_accessibility_tree` (Συνεδρίες Electron) {#using-get_accessibility_tree-electron-sessions}

Το `get_accessibility_tree` εμφανίζεται μόνο για συνεδρίες Electron. Φιλτράρει κατά ρόλο ARIA και υποστηρίζει σελιδοποίηση:

```text
# Get all named accessibility nodes
Get accessibility tree

# Filter to only buttons and links
Get accessibility tree filtered to button and link roles

# Get next page of results
Get accessibility tree with limit 50 and offset 50
```