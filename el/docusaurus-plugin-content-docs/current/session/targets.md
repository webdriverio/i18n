---
id: targets
title: Στόχοι συνεδρίας
description: Ανοίξτε έναν browser, μια εφαρμογή κινητού, μια εφαρμογή desktop, μια εφαρμογή Electron ή μια συσκευή cloud με το wdio session.
---

Το `wdio session open` ξεκινά τη συνεδρία. Το πρώτο όρισμα είναι ο στόχος. Επαναχρησιμοποιήστε τη συνεδρία `default`. Περάστε `-s <name>` μόνο όταν χρειάζεστε δύο συνεδρίες ταυτόχρονα. Εκτελέστε πρώτα `npx wdio session doctor <target>` όταν ο στόχος χρειάζεται Appium, έναν desktop driver ή διαπιστευτήρια cloud.

Οι players για Chrome, Android και Electron χειρίζονται την ίδια [εφαρμογή επίδειξης του WebdriverIO](https://github.com/webdriverio/native-demo-app) (το Expo guinea pig, tag `v2.2.0`). Τα Chrome και Electron χρησιμοποιούν έναν τοπικό Expo web server σε ένα κανονικό παράθυρο desktop. Το Android εγκαθιστά το [apk της έκδοσης v2.2.0](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`). Το iOS εγκαθιστά την εφαρμογή simulator v2.2.0 (`org.wdiodemoapp`) και χρησιμοποιεί `touchId`. Κάθε player πληκτρολογεί την εντολή και στη συνέχεια το παράθυρο δείχνει το αποτέλεσμα. Κάντε παύση ή μεταβείτε στην προηγούμενη ή την επόμενη εντολή για να διαβάσετε τη γραμμή που άλλαξε το παράθυρο.

Η κοινή διαδρομή είναι: ανοίξτε την εφαρμογή, συνδεθείτε ως `alice@webdriver.io` / `supersecret`, φτάστε στο λογότυπο του ρομπότ ("You found me!!!") και στη συνέχεια ολοκληρώστε το παζλ των 9 κομματιών. Τα Chrome και Electron επίσης ορίζουν μια τοποθεσία και ένα νυχτερινό ρολόι στην προβολή Weather, ανοίγουν το ενσωματωμένο WebView της αρχικής σελίδας του WebdriverIO και σύρουν το carousel. Ο player του Android κάνει κύλιση στη native οθόνη swipe μέχρι εκείνο το ρομπότ. Το `export` γράφει ένα Mocha spec της συνεδρίας που μόλις χειριστήκατε.

<a id="postcard"></a>

## Browsers {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Το Chrome ανοίγει σε headless λειτουργία. Προσθέστε `--headed` για να εμφανιστεί το παράθυρο. Τα Chrome, Firefox και Edge κατεβαίνουν κατά την πρώτη χρήση αν δεν είναι εγκατεστημένα. Το τοπικό Safari απαιτεί macOS. Το Safari στο cloud ή απομακρυσμένα λειτουργεί από οποιονδήποτε host.

### User agent σε headless λειτουργία {#user-agent-in-headless-mode}

Τα headless Chrome και Edge αυτοπροσδιορίζονται ως `HeadlessChrome/<version>` στο user agent. Ένα ορατό παράθυρο του ίδιου browser στέλνει `Chrome/<version>`. Πολλοί ιστότοποι απορρίπτουν αιτήματα με το headless token: το Akamai απαντά "Access Denied" και το Cloudflare εμφανίζει "Just a moment...". Αποφασίζουν με βάση το αίτημα, πριν εκτελεστεί οποιοδήποτε script της σελίδας. Ένας agent θα έβλεπε τότε μια σελίδα αποκλεισμού που ένας άνθρωπος που ανοίγει τον ίδιο ιστότοπο δεν βλέπει ποτέ.

Γι' αυτό μια headless συνεδρία Chrome ή Edge στέλνει το user agent που θα έστελνε ένα ορατό παράθυρο του ίδιου browser. Αυτό αλλάζει μόνο το token. Δεν αποκρύπτει τον αυτοματισμό:

- Το `navigator.webdriver` παραμένει `true`.
- Οι δείκτες του ίδιου του chromedriver εξακολουθούν να υπάρχουν στη σελίδα.
- Οι ιστότοποι που ελέγχουν για αυτοματισμό εξακολουθούν να τον εντοπίζουν.

Όσο το user agent είναι παρακαμφθέν, το Chrome δεν στέλνει user agent client hints, οπότε το `navigator.userAgentData.brands` είναι κενό. Η παράκαμψη χρειάζεται WebDriver BiDi, οπότε μια συνεδρία που ανοίγει με `--no-bidi` διατηρεί το headless user agent.

Για να στείλετε ένα συγκεκριμένο user agent, περάστε το ως όρισμα του browser. Η συνεδρία τότε δεν αγγίζει το user agent:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

Αν ένας ιστότοπος εξακολουθεί να εμφανίζει έλεγχο για bots, δοκιμάστε ένα ορατό παράθυρο με `--headed`. Αν μπλοκάρεται κι αυτό, ο ιστότοπος δεν επιτρέπει αυτοματοποιημένους browsers. Αναφέρετέ το αντί να προσπαθήσετε να παρακάμψετε τον έλεγχο.

Ένα headed παράθυρο Chrome διατηρεί τη γραμμή καρτελών και τη γραμμή διευθύνσεων, κι έτσι το ξεχωρίζετε από ένα παράθυρο Electron. Το `--viewport 1280x800` είναι μια κανονική σελίδα browser. Στο web η εφαρμογή χρησιμοποιεί μια αριστερή πλαϊνή μπάρα. Το λογότυπο του WebdriverIO βρίσκεται στην κορυφή αυτής της μπάρας. Τα στοιχεία είναι Home, Weather, Web, Login, Forms, Swipe, Drag, Perms και Data. Η αρχική οθόνη αναφέρει browser και desktop δίπλα σε iOS και Android.

Το Weather διαβάζει τα `navigator.geolocation` και `Date`. Το `geolocation 35.6762 139.6503` είναι το Τόκιο. Εφαρμόζεται στην επόμενη φόρτωση, οπότε εκτελέστε `reload` πριν από το `click "aria/Weather"`. Το widget τότε εμφανίζει Τόκιο, 21° και βροχή. Το `emulate clock 2026-06-21T23:30:00Z` αλλάζει την ίδια κάρτα από ημερήσιο σε νυχτερινό ουρανό και ρυθμίζει το ρολόι στις 11:30 PM. Ένα δεύτερο `emulate clock` αντικαθιστά το πρώτο.

Η καρτέλα WebView φορτώνει το `https://webdriver.io/` μέσα στην εφαρμογή. Το Login περιμένει περίπου 1,5 δευτερόλεπτο και έπειτα ανοίγει ένα διάλογο με κείμενο `Success` και `You are logged in!`. Το κουμπί LOGIN παραμένει ένα πορτοκαλί στοιχείο 200×50 όσο αυτή η αναμονή είναι στην οθόνη. Το `dialog accept` κλείνει τον διάλογο. Το `swipe` είναι μόνο για κινητά. Σύρετε το `[data-testid=Carousel]` πάνω στο `aria/Next card` δύο φορές για να αλλάξετε σελίδα στο carousel. Το καταγεγραμμένο web build ακούει για `pointerup` στο `document`, οπότε το σύρσιμο μπορεί να ξεκινήσει στο carousel και ο δείκτης να απελευθερωθεί στο `Next card`, που βρίσκεται έξω από το carousel. Το `scroll down --px 560` φέρνει το ρομπότ του WebdriverIO σε προβολή. Η λεζάντα κάτω από αυτό είναι "You found me!!!". Τα κομμάτια του παζλ είναι από `aria/drag-l2` έως `aria/drag-l3` και αφήνονται στον αντίστοιχο στόχο `aria/drop-…`. Η σειρά στο δίσκο είναι `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`.

```sh
npx wdio session open chrome http://127.0.0.1:8081 --headed --viewport 1280x800
npx wdio session geolocation 35.6762 139.6503
npx wdio session reload
npx wdio session click "aria/Weather"
npx wdio session emulate clock 2026-06-21T23:30:00Z
npx wdio session click "aria/Webview"
npx wdio session click "aria/Login"
npx wdio session fill "aria/input-email" "alice@webdriver.io"
npx wdio session fill "aria/input-password" "supersecret"
npx wdio session click "aria/button-LOGIN"
npx wdio session dialog accept
npx wdio session click "aria/Swipe"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session scroll down --px 560
npx wdio session click "aria/Drag"
npx wdio session drag "aria/drag-l2" "aria/drop-l2"
```

Επαναλάβετε το `drag` για τα `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` και `l3`.

<SessionTarget id="browser" />

Το `--viewport 1280x720` ορίζει το αρχικό μέγεθος. Το `--arg` προσθέτει ένα όρισμα browser και μπορεί να επαναληφθεί. Το `--profile <dir>` διατηρεί ένα προφίλ μεταξύ διαδοχικών ανοιγμάτων.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android και iOS {#android-and-ios}

Τα Android και iOS εκτελούνται μέσω Appium 3. Το `doctor android` αναφέρει έναν server ή driver που λείπει μαζί με την εντολή εγκατάστασης.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Ένα εγκατεστημένο πακέτο Android χρησιμοποιεί `--package` και `--activity`. Το mobile web χρησιμοποιεί `--browser chrome` ή `--browser safari` αντί για εφαρμογή. Το `--appium-url http://127.0.0.1:4723/` συνδέεται σε έναν server που εκτελείται ήδη. Ένα URL εφαρμογής cloud όπως `bs://…` περνιέται ως `--app` και δεν αντιμετωπίζεται ως τοπικό αρχείο.

<a id="native-boarding-pass"></a>

### Native εφαρμογή επίδειξης {#native-demo-app}

Σε emulator ή συσκευή, το ίδιο guinea pig είναι το apk v2.2.0:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

Το `open` περιμένει έως οκτώ λεπτά. Το UiAutomator2 εγκαθιστά έναν server και ξεκινά το instrumentation πριν η εφαρμογή γίνει χρησιμοποιήσιμη, και αυτό είναι πιο αργό από την εκκίνηση ενός browser. Το πρώτο αίτημα δεν επαναλαμβάνεται: μια επανάληψη θα ξεκινούσε δεύτερη συνεδρία Appium στην ίδια συσκευή ενώ η πρώτη εγκαθίσταται ακόμη. Τα `tap "~Login"`, `fill` και μετά `tap "~button-LOGIN"` κάνουν σύνδεση με το ίδιο email και κωδικό. Σε μικρή οθόνη το κουμπί LOGIN βρίσκεται κάτω από το ορατό τμήμα, οπότε κάντε κύλιση στο `~Login-screen` πριν από εκείνο το tap. Το `dialog accept` κλείνει την ειδοποίηση επιτυχίας και πρέπει να εκτελεστεί αφού εμφανιστεί αυτή η ειδοποίηση στην οθόνη. Το κείμενο της ειδοποίησης είναι `Success` / `You are logged in!`.

Το κουμπί δακτυλικού αποτυπώματος είναι το `~button-biometric`. Εμφανίζεται στη φόρμα σύνδεσης μόνο αφού καταχωρηθεί δακτυλικό αποτύπωμα, γι' αυτό ο player δεν το πατά. Το `exec -e "await browser.fingerPrint(1)"` απαντά στο μήνυμα του συστήματος (το `fingerPrint` είναι μόνο για Android· δεν υπάρχει υποεντολή `wdio session` για αυτό).

Το `tap "~Webview"` είναι το ενσωματωμένο WebView του `https://webdriver.io/`. Σε software emulator με μία CPU, ο renderer του WebView τερματίζεται με `SIGTRAP` στο `libmonochrome` μετά την ετικέτα LOADING και η σελίδα δεν σχεδιάζεται ποτέ. Ο player αφήνει αυτή την καρτέλα ανέγγιχτη.

Το `tap "~Swipe"` ανοίγει το carousel. Το `swipe left` δεν αλλάζει σελίδα: το carousel είναι `react-native-reanimated-carousel` και ένα swipe του UIAutomator επιστρέφει ελαστικά στην πρώτη κάρτα. Ένα `exec` του `mobile: swipeGesture` στο scroll view, επαναλαμβανόμενο, είναι αυτό που εμφανίζει το ρομπότ και τη λεζάντα "You found me!!!". Ένα `swipe up` πλήρους οθόνης από την κάτω άκρη ανοίγει αντί γι' αυτό το UI στιγμιότυπου οθόνης του Android. Το `drag "~drag-l2" "~drop-l2"` (και τα άλλα οκτώ ζεύγη, με τη σειρά του δίσκου) ολοκληρώνει το παζλ. Το τελευταίο καρέ είναι το συναρμολογημένο ρομπότ και το στοιχείο επανάληψης.

Το `-s android` κρατά αυτή τη συνεδρία δίπλα σε εκείνη του browser. Αφαιρέστε το `-s android` όταν είναι η μόνη συνεδρία. Το `open` χρησιμοποιεί το πακέτο και το activity που έχει ήδη εγκαταστήσει το apk, με `--no-reset` ώστε να διατηρείται ένα καταχωρημένο δακτυλικό αποτύπωμα. Το `"~Login"` είναι η ετικέτα προσβασιμότητας της καρτέλας. Το `wait` δεν εφαρμόζεται σε native συνεδρία.

```sh
npx wdio session -s android open android --package com.wdiodemoapp --activity com.wdiodemoapp.MainActivity --no-reset
npx wdio session -s android tap "~Login"
npx wdio session -s android fill "~input-email" "alice@webdriver.io"
npx wdio session -s android fill "~input-password" "supersecret"
npx wdio session -s android exec -e 'await browser.execute("mobile: scrollGesture", { elementId: (await $("~Login-screen")).elementId, direction: "down", percent: 0.75 }); return "scrolled the login form"'
npx wdio session -s android tap "~button-LOGIN"
npx wdio session -s android dialog accept
npx wdio session -s android tap "~Swipe"
npx wdio session -s android exec -e 'for (let i = 0; i < 6; i++) { await browser.execute("mobile: swipeGesture", { left: 80, top: 180, width: 560, height: 320, direction: "up", percent: 0.95 }) } for (let i = 0; i < 4; i++) { await browser.execute("mobile: swipeGesture", { left: 40, top: 700, width: 640, height: 280, direction: "up", percent: 0.9 }) } return "revealed the robot"'
npx wdio session -s android tap "~Drag"
npx wdio session -s android drag "~drag-l2" "~drop-l2"
```

Επαναλάβετε το `drag` για τα `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` και `l3`.

<SessionTarget id="android" />

### iOS simulator {#ios-simulator}

Οι ίδιες οθόνες υπάρχουν στο build simulator v2.2.0, [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). Αποσυμπιέστε το και εγκαταστήστε το `wdiodemoapp.app` σε έναν simulator που έχει εκκινηθεί (`xcrun simctl install booted`). Το bundle id είναι `org.wdiodemoapp`. Αυτό το binary είναι εφαρμογή iPhone Simulator (arm64, iOS 15.1 ή νεότερο). Χρειάζεται macOS και Xcode. Δεν υπάρχει player για iOS σε αυτή τη σελίδα.

Τα login, swipe και drag χρησιμοποιούν τις ίδιες ετικέτες προσβασιμότητας με το Android. Το `swipe left` δεν εκτελέστηκε στον simulator. Στο apk του Android δεν αλλάζει σελίδα σε αυτό το carousel. Η κλήση βιομετρικών είναι `browser.touchId(true)`, όχι `fingerPrint`. Το `touchId` χρειάζεται το capability `appium:allowTouchIdEnroll` ορισμένο σε `true` (περάστε το με `--capabilities`). Καταχωρήστε Touch ID στον simulator πριν ανοίξετε τη φόρμα σύνδεσης, αλλιώς το κουμπί βιομετρικών παραμένει κρυφό.

```sh
npx wdio session -s ios open ios --bundle-id org.wdiodemoapp --capabilities '{"appium:allowTouchIdEnroll":true}'
npx wdio session -s ios tap "~Webview"
npx wdio session -s ios tap "~Login"
npx wdio session -s ios fill "~input-email" "alice@webdriver.io"
npx wdio session -s ios fill "~input-password" "supersecret"
npx wdio session -s ios tap "~button-LOGIN"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~button-biometric"
npx wdio session -s ios exec -e "await browser.touchId(true)"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~Swipe"
npx wdio session -s ios swipe left
npx wdio session -s ios swipe left
npx wdio session -s ios swipe up
npx wdio session -s ios tap "~Drag"
npx wdio session -s ios drag "~drag-l2" "~drop-l2"
```

Επαναλάβετε το `drag` για τα άλλα οκτώ κομμάτια, με την ίδια σειρά δίσκου όπως στο Android.

## Εφαρμογές desktop {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

Το `macos` απαιτεί macOS. Το `windows` απαιτεί Windows. Το `--app Root` συνδέεται στην επιφάνεια εργασίας. Μια εγκατεστημένη εφαρμογή Windows ορίζεται με το application id της, για παράδειγμα `--app Microsoft.WindowsCalculator`. Μια διαδρομή ή ένα `.exe` επιλύεται ως αρχείο.

<a id="launch-console"></a>

## Electron, Tauri και Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

Χωρίς διαδρομή εφαρμογής, το `open electron` (ή `open electron <dir>`, ή `--root-dir <dir>`) αφήνει το `@wdio/electron-service` να βρει την πακεταρισμένη εφαρμογή από τη ρύθμιση Electron Forge ή electron-builder αυτού του καταλόγου. Το `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'` λειτουργεί επίσης αντί για διαδρομή. Ένα entry point χρειάζεται το πακέτο `electron` εγκατεστημένο στον ριζικό κατάλογο.

Τα `open tauri ./my-app` και `open dioxus ./my-app` χρειάζονται τον driver τους στο `PATH`, εκτός αν το service package ξεκινά το ίδιο τη συνεδρία. Σε Linux χωρίς `DISPLAY` ή `WAYLAND_DISPLAY`, εγκαταστήστε Xvfb ή weston. Το Electron παραμένει στο κλασικό πρωτόκολλο WebDriver. Περάστε `--app-arg` για να προωθήσετε ένα flag στην εφαρμογή, συμπεριλαμβανομένου του `--app-arg=--no-sandbox` όταν το απαιτεί το περιβάλλον. Μια τιμή που ξεκινά με `-` πρέπει να χρησιμοποιεί `=`, διότι διαφορετικά ο αυστηρός parser την αντιμετωπίζει ως ξεχωριστή επιλογή.

Εγκαταστήστε τα `electron` και `@wdio/electron-service` στον κατάλογο που ανοίγετε και εκτελέστε το `doctor electron` από αυτόν τον κατάλογο του project για να ελέγξετε και τα δύο. Το `main.js` χρησιμοποιεί `import`, οπότε το `package.json` αυτού του καταλόγου χρειάζεται `"type": "module"` (ή ονομάστε το αρχείο `main.mjs`). Προσαρμόστε το μέγεθος του παραθύρου στην περιοχή εργασίας ώστε μια μικρότερη οθόνη να μην τοποθετεί τη γραμμή τίτλου εκτός οθόνης:

```json
{ "type": "module" }
```

```js
import { app, BrowserWindow, screen } from 'electron'

app.whenReady().then(() => {
    const area = screen.getPrimaryDisplay().workArea
    const width = Math.min(1280, area.width)
    const height = Math.min(800, area.height)
    const win = new BrowserWindow({
        width,
        height,
        x: area.x + Math.max(0, Math.round((area.width - width) / 2)),
        y: area.y + Math.max(0, Math.round((area.height - height) / 2)),
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true }
    })
    win.loadURL('http://127.0.0.1:8081/')
})
```

Η παρακάτω εντολή open δεν απενεργοποιεί το sandbox του renderer. Προσθέστε `--app-arg=--no-sandbox` μόνο όταν το περιβάλλον δεν μπορεί να εκκινήσει το Electron με sandbox, όπως σε ορισμένα Linux containers. Ο player του Electron φορτώνει το ίδιο Expo URL σε παράθυρο 1280×800 χωρίς γραμμή διευθύνσεων. Το λογότυπο, η πλαϊνή μπάρα, η κάρτα καιρού, η κάρτα σύνδεσης, το carousel και το παζλ ταιριάζουν με του browser. Το `-s electron` είναι το όνομα συνεδρίας που χρησιμοποιείται δίπλα στην επίδειξη του browser. Το Electron παραμένει στο κλασικό πρωτόκολλο, οπότε τα `geolocation` και `emulate clock` περνούν μέσω του Chromedriver αντί για BiDi. Οι εντολές ταιριάζουν με του Chrome, συμπεριλαμβανομένου του `reload` πριν από το Weather, εκτός από τον διάλογο επιτυχίας. Σε Linux, το `dialog accept` αποδέχεται τη native ειδοποίηση και το συννεφάκι παραμένει σχεδιασμένο. Αυτό το συννεφάκι δεν είναι μέρος της σελίδας, οπότε ένα επόμενο κλικ δεν μπορεί να το φτάσει. Η καταγραφή αντικαθιστά το `window.alert` με έναν διάλογο μέσα στη σελίδα και εκτελεί `click "aria/OK"`. Το κουμπί LOGIN παραμένει ένα πορτοκαλί στοιχείο 200×50 όσο περιμένει. Το carousel, η κύλιση και το παζλ χρησιμοποιούν τις ίδιες εντολές με το Chrome.

```sh
npx wdio session -s electron open electron ./main.js
npx wdio session -s electron geolocation 35.6762 139.6503
npx wdio session -s electron reload
npx wdio session -s electron click "aria/Weather"
npx wdio session -s electron emulate clock 2026-06-21T23:30:00Z
npx wdio session -s electron click "aria/Webview"
npx wdio session -s electron click "aria/Login"
npx wdio session -s electron fill "aria/input-email" "alice@webdriver.io"
npx wdio session -s electron fill "aria/input-password" "supersecret"
npx wdio session -s electron click "aria/button-LOGIN"
npx wdio session -s electron click "aria/OK"
npx wdio session -s electron click "aria/Swipe"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron scroll down --px 560
npx wdio session -s electron click "aria/Drag"
npx wdio session -s electron drag "aria/drag-l2" "aria/drop-l2"
```

Επαναλάβετε το `drag` για τα `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1` και `l3`.

<SessionTarget id="electron" />

## Συσκευές cloud {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

Το `--provider` είναι `browserstack`, `saucelabs`, `testingbot` ή `testmu`. Κάντε export το username και το access key του παρόχου. Το `doctor <provider>` ελέγχει ότι έχουν οριστεί και δεν εκτυπώνει τις τιμές. Το `--tunnel true` ξεκινά αυτόματα το tunnel του παρόχου όταν η εφαρμογή υπό δοκιμή βρίσκεται στον υπολογιστή σας: BrowserStack Local, Sauce Connect, TestingBot Tunnel ή LambdaTest Tunnel. Καθένα χρειάζεται το πακέτο του στο project σας (`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`), και το tunnel του TestingBot χρειάζεται επιπλέον Java. Το `--tunnel <name>` ξεκινά το tunnel με αυτό το όνομα. Το `--tunnel external` δεν ξεκινά τίποτα: χρησιμοποιήστε το όταν εκτελείτε οι ίδιοι το tunnel και περάστε `--tunnel-name <name>` για να στείλετε το όνομα με το οποίο εκτελείται το tunnel σας.

Το `--tunnel true` χωρίς όνομα δίνει στο tunnel ένα παραγόμενο όνομα (`wdio-session-<id>`), ώστε δύο συνεδρίες να μη μοιράζονται κατά λάθος ένα tunnel. Οι συνεδρίες στην ίδια διεργασία που ονομάζουν το ίδιο tunnel το μοιράζονται, και αυτό σταματά όταν κλείσει η τελευταία από αυτές. Κάθε συνεδρία CLI εκτελείται στη δική της διεργασία daemon και ξεκινά το δικό της tunnel, οπότε δώστε διαφορετικά ονόματα tunnel σε ταυτόχρονες συνεδρίες CLI. Το BrowserStack Local ξεκινά χωρίς `force` με παραγόμενο όνομα, οπότε ταυτόχρονες ανώνυμες συνεδρίες διατηρούν η καθεμία το δικό της tunnel. Ένα ονομασμένο tunnel BrowserStack (`--tunnel <name>` ή `--tunnel-name <name>`) ξεκινά με `force`, κάτι που κάνει το BrowserStack να τερματίσει τις άλλες εκτελούμενες παρουσίες Local με το ίδιο key πριν ξεκινήσει· χρησιμοποιήστε ονομασμένο tunnel μόνο όταν αυτές είναι παρωχημένες.

## Ένα config του WebdriverIO {#a-webdriverio-config}

Το `open` μπορεί να δεχτεί ένα αρχείο config και έναν δείκτη capability αντί για όνομα στόχου:

```sh
npx wdio session open ./wdio.conf.ts 0
```

Ένα config TypeScript φορτώνεται με `tsx` όταν το project σας το διαθέτει. Το `tsx` είναι προαιρετικό: χωρίς αυτό το config φορτώνεται μέσω του type stripping του Node ή του jiti, και ένα config που αποτυγχάνει να φορτωθεί αναφέρει `MISSING_DEPENDENCY` με μια γραμμή εγκατάστασης.

Τα `--hostname`, `--port`, `--path` και `--protocol` κατευθύνουν τη συνεδρία σε ένα WebDriver endpoint που εκτελείται ήδη. Το κλείσιμο της συνεδρίας δεν σταματά αυτό το endpoint.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

| Μήνυμα | Τι να κάνετε |
| --- | --- |
| `MISSING_DEPENDENCY` | Εγκαταστήστε το πακέτο που αναφέρεται στο σφάλμα. Το `doctor <target>` εκτυπώνει την ίδια γραμμή εγκατάστασης. Το Electron χρειάζεται τα `@wdio/electron-service` και `electron` στον κατάλογο που ανοίγετε. |
| `MISSING_APPIUM_DRIVER` | Εκτελέστε τη γραμμή `npx appium driver install …` από το σφάλμα. |
| `MISSING_BINARY` | Τοποθετήστε τον αναφερόμενο driver (`tauri-driver` ή `wdio-dioxus-driver`) στο `PATH`. |
| `MISSING_CREDENTIALS` | Κάντε export τις μεταβλητές που αναφέρονται στο σφάλμα. |
| `NOT_SUPPORTED` | Το `macos` είναι μόνο για macOS και το `windows` μόνο για Windows. Το `swipe` είναι μόνο για κινητά. Σε Chrome και Electron, σύρετε το `[data-testid=Carousel]` πάνω στο `aria/Next card`. |
| `No dialog open.` | Η ειδοποίηση δεν είναι ανοιχτή. Στο Android, περιμένετε μέχρι να εμφανιστεί η ειδοποίηση επιτυχίας πριν από το `dialog accept`. Σε Electron σε Linux, το native συννεφάκι μπορεί να παραμείνει σχεδιασμένο μετά το `acceptAlert` και να αναφέρεται ότι δεν υπάρχει διάλογος. Ο player χρησιμοποιεί αντί γι' αυτό έναν διάλογο μέσα στη σελίδα και `click "aria/OK"`. |
| `The instrumentation process cannot be initialized` | Το UiAutomator2 δεν άρχισε να ακούει εγκαίρως. Η συνεδρία επιτρέπει 240s για αυτή την εκκίνηση, μετά από έως 180s για την εγκατάσταση του server. Σε software emulator, μία CPU και ένα skin 720×1280 φέρνουν το apk v2.2.0 στην αρχική οθόνη. Ένα image 1080×2400 με δύο CPU προκαλεί ANR στο `system_server` και ο server δεν ακούει ποτέ. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Ο client εγκατέλειψε ενώ το Appium δημιουργούσε ακόμη τη συνεδρία. Τα Android και iOS περιμένουν 480s για αυτό το πρώτο αίτημα και δεν το ξαναστέλνουν. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | Το `wait` είναι για συνεδρίες browser. |
| `The fingerPrint command is only available for Android.` | Το `browser.fingerPrint` είναι η κλήση για Android. Το iOS χρησιμοποιεί `browser.touchId`. |
| `App not found:` | Περάστε μια διαδρομή apk που υπάρχει ή χρησιμοποιήστε `--package` και `--activity` για μια εφαρμογή που είναι ήδη εγκατεστημένη. |
| `Pass --package <id>.` | Το `deeplink` χρειάζεται `--package` στο Android. |

## Επόμενα βήματα {#next-steps}

- [Snapshots και refs](/docs/session/snapshots) — διαβάστε την οθόνη μετά το `open`
- [Εντολές](/docs/session-commands) — κάθε flag του `open`
- [wdio session](/docs/session) — ο προεπιλεγμένος κύκλος