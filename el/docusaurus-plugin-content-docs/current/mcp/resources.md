---
id: resources
title: Πόροι
description: "Διαβάστε την τρέχουσα κατάσταση της συνεδρίας, το ιστορικό συνεδριών και λεπτομέρειες ρύθμισης παρόχων cloud μέσω των πόρων wdio:// μόνο για ανάγνωση του διακομιστή MCP του WebdriverIO."
---

Οι πόροι MCP παρέχουν πρόσβαση μόνο για ανάγνωση στην τρέχουσα κατάσταση της συνεδρίας. Σε αντίθεση με τα εργαλεία, οι πόροι ανακτώνται από το μοντέλο AI κατά βούληση· δεν εκτελούν ενέργειες. Όλοι οι πόροι χρησιμοποιούν το σχήμα URI `wdio://`.

## Πότε να χρησιμοποιείτε πόρους και πότε εργαλεία {#when-to-use-resources-vs-tools}

- **Πόροι** — περιβαλλοντική κατάσταση που αλλάζει καθώς αλληλεπιδράτε: τρέχοντα στοιχεία, στιγμιότυπο οθόνης, cookies, δέντρο προσβασιμότητας. Διαβάστε τους πριν ενεργήσετε, για να κατανοήσετε τι υπάρχει στην οθόνη.
- **Εργαλεία** — ενέργειες που αλλάζουν την κατάσταση: κλικ, πλοήγηση, ορισμός τιμής.

Προτιμήστε το `wdio://session/current/elements` αντί του `get_screenshot` για τον εντοπισμό στοιχείων· επιστρέφει έτοιμους προς χρήση selectors και κοστίζει πολύ λιγότερα tokens.

## Ιστορικό συνεδριών {#session-history}

### `wdio://sessions` {#wdiosessions}

Ευρετήριο όλων των συνεδριών browser και εφαρμογών με μεταδεδομένα και πλήθος βημάτων.

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

Αρχείο καταγραφής βημάτων σε μορφή JSON για την τρέχουσα ενεργή συνεδρία. Περιέχει όλα τα καταγεγραμμένα βήματα αυτοματοποίησης με ονόματα εργαλείων, παραμέτρους και χρονοσημάνσεις.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

Παραγόμενος κώδικας JavaScript WebdriverIO για την τρέχουσα ενεργή συνεδρία. Δημιουργείται αυτόματα από τα καταγεγραμμένα βήματα. Επικολλήστε τον σε ένα αρχείο δοκιμών WebdriverIO για να αναπαράγετε τη συνεδρία.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

Αρχείο καταγραφής βημάτων για μια συγκεκριμένη συνεδρία βάσει ID. Πρότυπο URI — αντικαταστήστε το `{sessionId}` με το ID από το `wdio://sessions`.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

Παραγόμενος κώδικας JavaScript WebdriverIO για μια συγκεκριμένη συνεδρία βάσει ID. Πρότυπο URI — αντικαταστήστε το `{sessionId}` με το ID από το `wdio://sessions`.

## Τρέχουσα κατάσταση σελίδας (τρέχουσα συνεδρία) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

Διαδραστικά στοιχεία στην τρέχουσα σελίδα. Επιστρέφει έτοιμους προς χρήση selectors, κείμενο στοιχείων και πληροφορίες ορατότητας.

**Αυτός είναι ο κύριος πόρος για να κατανοήσετε τι υπάρχει στην οθόνη.** Διαβάστε τον πριν κάνετε κλικ ή πληκτρολογήσετε. Είναι πολύ ταχύτερος και φθηνότερος από ένα στιγμιότυπο οθόνης.

Για προηγμένο φιλτράρισμα (μόνο στο viewport, containers, bounding boxes, σελιδοποίηση), χρησιμοποιήστε αντί αυτού το εργαλείο `get_elements`.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

Δέντρο προσβασιμότητας για την τρέχουσα σελίδα. Από προεπιλογή επιστρέφει όλους τους κόμβους με ιδιότητες role, name, selector και κατάστασης. Μόνο για browser. Σε κινητές συσκευές, χρησιμοποιήστε το `wdio://session/current/elements`.

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

Για φιλτραρισμένα αποτελέσματα (κατά role, με σελιδοποίηση), χρησιμοποιήστε το εργαλείο `get_accessibility_tree`. Αυτό εμφανίζεται μόνο για συνεδρίες Electron· σε browsers, χρησιμοποιήστε το `snapshot`.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

Στιγμιότυπο της τρέχουσας σελίδας ή οθόνης ως εικόνα κωδικοποιημένη σε base64. Αλλάζει αυτόματα μέγεθος (έως 2000px) και συμπιέζεται (έως 1 MB).

Χρησιμοποιήστε το για οπτική επαλήθευση ή αποσφαλμάτωση διάταξης. Για τον εντοπισμό στοιχείων, προτιμήστε το `wdio://session/current/elements`.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

Όλα τα cookies της τρέχουσας συνεδρίας browser.

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

Όλες οι ανοιχτές καρτέλες του browser στην τρέχουσα συνεδρία. Μόνο για browser.

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

Χρησιμοποιήστε το πριν από το `switch_tab` για να βρείτε το handle ή τον δείκτη της καρτέλας-στόχου.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

Διαθέσιμα contexts αυτοματοποίησης (NATIVE_APP, WEBVIEW). Μόνο για κινητές συσκευές.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

Το τρέχον ενεργό context αυτοματοποίησης. Μόνο για κινητές συσκευές.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

Κατάσταση κύκλου ζωής της εφαρμογής για ένα δεδομένο bundle ID. Μόνο για κινητές συσκευές. Πρότυπο URI — αντικαταστήστε το `{bundleId}` με ένα bundle ID του iOS ή ένα όνομα πακέτου Android.

Επιστρέφει ένα από τα εξής:
- `0` — δεν είναι εγκατεστημένη
- `1` — δεν εκτελείται
- `2` — εκτελείται στο παρασκήνιο (σε αναστολή)
- `3` — εκτελείται στο παρασκήνιο
- `4` — εκτελείται στο προσκήνιο

Για έξοδο με ονομασίες, χρησιμοποιήστε αντί αυτού το εργαλείο `get_app_state`.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

Η τρέχουσα παράκαμψη γεωγραφικής θέσης της συσκευής που ορίστηκε μέσω του `set_geolocation`.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

Αρχεία καταγραφής της τρέχουσας συνεδρίας. Επιστρέφει μηνύματα της κονσόλας του browser και εξαιρέσεις JavaScript (συνεδρίες Chromium), έξοδο logcat (Android) ή crash/syslog (iOS).

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

Τα ακατέργαστα capabilities που επέστρεψε ο διακομιστής WebDriver ή Appium για την τρέχουσα συνεδρία. Χρησιμοποιήστε το για αποσφαλμάτωση· εμφανίζει τις πραγματικές τιμές που αποδέχτηκε ο driver, συμπεριλαμβανομένων των προεπιλογών που εφαρμόστηκαν από τον πάροχο cloud ή το Appium.

## Πάροχοι cloud {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

URL λήψης ανάλογα με την πλατφόρμα και οδηγίες ρύθμισης daemon για το εκτελέσιμο BrowserStack Local. Διαβάστε το πριν χρησιμοποιήσετε `tunnel: true` ή `tunnel: "external"` με `provider: "browserstack"`· περιέχει τις ακριβείς εντολές για το λειτουργικό σύστημα και την αρχιτεκτονική σας.

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

URL λήψης ανάλογα με την πλατφόρμα και οδηγίες ρύθμισης daemon για το Sauce Connect Proxy. Διαβάστε το πριν χρησιμοποιήσετε `tunnel: "external"` με `provider: "saucelabs"`· για `tunnel: true` το SDK διαχειρίζεται αυτόματα το Sauce Connect.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

URL λήψης ανάλογα με την πλατφόρμα και οδηγίες ρύθμισης daemon για το TestMu Tunnel. Απαιτείται μόνο για `tunnel: "external"` με `provider: "testmu"` — για `tunnel: true` το SDK διαχειρίζεται αυτόματα το tunnel μέσω του `@lambdatest/node-tunnel`.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

URL λήψης και οδηγίες ρύθμισης daemon για το TestingBot Tunnel. Το tunnel είναι ένα cross-platform Java JAR (απαιτεί Java 11+). Απαιτείται μόνο για `tunnel: "external"` με `provider: "testingbot"` — για `tunnel: true` το SDK διαχειρίζεται αυτόματα το tunnel μέσω του `testingbot-tunnel-launcher`.

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## Τεκμηρίωση WebdriverIO {#webdriverio-documentation}

Οι πόροι τεκμηρίωσης παρέχουν την επίσημη τεκμηρίωση του WebdriverIO. Το σύνολο κειμένων ανακτάται από το `https://webdriver.io/llms-full.txt` και αποθηκεύεται τοπικά στην cache· η μεταβλητή `WDIO_MCP_CACHE_DIR` αλλάζει τη θέση της cache. Χρησιμοποιήστε αυτούς τους πόρους όταν ένα απόσπασμα από το `query_docs` δεν είναι αρκετό.

### `wdio://docs/index` {#wdiodocsindex}

Κάθε σελίδα τεκμηρίωσης ως γραμμές διαχωρισμένες με tab: τίτλος, διαδρομή πηγής και slug. Βρείτε εδώ τον ακριβή τίτλο πριν από την αναζήτηση με το `query_docs` και, στη συνέχεια, διαβάστε τη σελίδα μέσω του `wdio://docs/page/{slug}`. Οι σελίδες χωρίς διαδρομή στον ιστότοπο τεκμηρίωσης παραλείπονται, επειδή αποτελούν ενότητες σελίδων πακέτων τρίτων και δεν έχουν slug.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

Πρότυπο URI: αντικαταστήστε το `{slug}` με ένα slug από το `wdio://docs/index`. Επιστρέφει τη σελίδα σε μορφή markdown, περικομμένη στους 40.000 χαρακτήρες με σχετική σημείωση. Ένα slug είναι η διαδρομή της σελίδας χωρίς το αρχικό `/`, με κάθε υπόλοιπο `/` να αντικαθίσταται από `~`. Για παράδειγμα, το `/docs/appium.md` γίνεται `docs~appium.md`. Ένα άγνωστο slug επιστρέφει ένα μήνυμα απλού κειμένου.