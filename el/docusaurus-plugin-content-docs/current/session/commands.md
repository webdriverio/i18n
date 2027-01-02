---
id: session-commands
title: Εντολές wdio session
description: Κάθε ενέργεια και σημαία του wdio session, από το open έως το doctor και το skill.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

Όλες οι ενέργειες του `wdio session`. Οι καθολικές σημαίες ισχύουν για όλες. Το ίδιο κείμενο εμφανίζεται με την εντολή `npx wdio session <action> --help`. Η υπόλοιπη ενότητα [WebdriverIO Session](/docs/session) καλύπτει τους [στόχους](/docs/session/targets), τα [στιγμιότυπα](/docs/session/snapshots), το [`exec`](/docs/session/exec), την [εξαγωγή](/docs/session/export) και την [αποσφαλμάτωση](/docs/session/debug).

```sh
npx wdio session <action> [arguments] [flags]
```

## Καθολικές σημαίες {#global-flags}

| Σημαία | Περιγραφή |
| --- | --- |
| `-s, --session` | Όνομα session (env WDIO_SESSION, προεπιλογή "default") |
| `--json` | Εκτύπωση ενός αντικειμένου JSON (env WDIO_SESSION_JSON=1) |
| `--timeout` | Χρονικό όριο αιτήματος σε ms (έως 60000, εκτός από το wait) |
| `-q, --quiet` | Καμία έξοδος σε επιτυχία, εκτός από τα δεδομένα που ζητήθηκαν |
| `--color` | Χρησιμοποιήστε --no-color για απενεργοποίηση των χρωμάτων |

Κωδικοί εξόδου: 0 επιτυχία, 1 η ενέργεια ή ο κώδικάς σας απέτυχε, 2 σφάλμα χρήσης, 3 λείπει εξάρτηση ή διαπιστευτήρια, 4 δεν υπάρχει session με αυτό το όνομα.

## `open` {#open}

Έναρξη session: browser, android, ios, macos, windows, electron, tauri, dioxus ή ένα αρχείο ρυθμίσεων wdio.

Εκκινεί έναν daemon στο παρασκήνιο που κρατά το session ενεργό μέχρι το `close` ή μέχρι να μείνει αδρανές για --idle-timeout (προεπιλογή 30m). Οι browsers εκτελούνται headless, εκτός αν δώσετε --headed. Εκτυπώνει το όνομα του session, τον στόχο, τον κατάλογο artifacts όπου αποθηκεύονται στιγμιότυπα, screenshots και εξαγωγές, και, για browser που άνοιξε σε URL, το διαδραστικό στιγμιότυπο της σελίδας.

Ένα session ανά όνομα. Το άνοιγμα ενός ονόματος που ήδη εκτελείται αποτυγχάνει· χρησιμοποιήστε το, κλείστε το ή δώστε --replace. Δώστε `-s <name>` μόνο όταν χρειάζεστε δύο sessions ταυτόχρονα.

```sh
npx wdio session open <target> [url]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | όχι | URL για άνοιγμα (browsers), διαδρομή εφαρμογής ή κατάλογος έργου (εφαρμογές desktop) ή capability (config) |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--replace` | Κλείνει πρώτα ένα ενεργό session με το ίδιο όνομα |
| `--launch-timeout <n>` | Χιλιοστά του δευτερολέπτου αναμονής μέχρι το session να είναι έτοιμο |
| `--idle-timeout <value>` | Τερματισμός μετά από τόσο χρόνο χωρίς αιτήματα (π.χ. 30m, το 0 το απενεργοποιεί) |
| `--capabilities <value>` | Επιπλέον capabilities ως JSON ή διαδρομή προς αρχείο JSON |
| `--hostname <value>` | Απομακρυσμένος host WebDriver |
| `--port <n>` | Απομακρυσμένη θύρα WebDriver |
| `--path <value>` | Απομακρυσμένη διαδρομή WebDriver |
| `--protocol <value>` | Απομακρυσμένο πρωτόκολλο WebDriver |
| `--log-level <value>` | Επίπεδο καταγραφής WebdriverIO που γράφεται στο daemon.log |
| `--bidi` | Αίτημα για WebDriver BiDi (χρησιμοποιήστε --no-bidi για απενεργοποίηση) |
| `--headed` | Εμφάνιση του παραθύρου του browser |
| `--headless` | Εκτέλεση χωρίς παράθυρο (η προεπιλογή για browsers· υπερισχύει του --headed) |
| `--snapshot` | Εκτύπωση του διαδραστικού στιγμιότυπου της σελίδας που άνοιξε (χρησιμοποιήστε --no-snapshot για παράλειψη) |
| `--selector-provider <value>` | Module που εξάγει έναν πάροχο selector για στιγμιότυπα (επαναλαμβανόμενη) |
| `--viewport <value>` | Αρχικό viewport, π.χ. 1280x720 |
| `--browser-version <value>` | Έκδοση browser |
| `--binary <value>` | Εκτελέσιμο browser |
| `--arg <value>` | Επιπλέον όρισμα browser. Μια τιμή που ξεκινά με `-` χρειάζεται `=`, π.χ. `--arg=--disable-gpu` (επαναλαμβανόμενη) |
| `--profile <value>` | Κατάλογος μόνιμου προφίλ |
| `--attach <value>` | Σύνδεση σε ενεργό Chrome/Edge (θύρα αποσφαλμάτωσης ή URL) |
| `--app <value>` | Αρχείο εφαρμογής ή URL εφαρμογής στο cloud |
| `--package <value>` | Package εφαρμογής Android |
| `--activity <value>` | Activity εφαρμογής Android |
| `--bundle-id <value>` | Bundle id iOS/macOS |
| `--browser <value>` | Mobile web browser (chrome, safari) |
| `--device <value>` | Όνομα συσκευής |
| `--platform-version <value>` | Έκδοση πλατφόρμας |
| `--udid <value>` | UDID συσκευής |
| `--reset` | Χρησιμοποιήστε --no-reset για διατήρηση της κατάστασης της εφαρμογής (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | Αρχικός προσανατολισμός |
| `--appium-url <value>` | Χρήση ενός ενεργού Appium server |
| `--app-arg <value>` | Όρισμα που περνά σε εφαρμογή desktop. Μια τιμή που ξεκινά με `-` χρειάζεται `=`, π.χ. `--app-arg=--no-sandbox` (επαναλαμβανόμενη) |
| `--chromedriver <value>` | Electron: εκτελέσιμο Chromedriver |
| `--electron-version <value>` | Electron: παράκαμψη της ανίχνευσης έκδοσης |
| `--root-dir <value>` | Electron: ριζικός κατάλογος έργου όπου το @wdio/electron-service διαβάζει το package.json και τις ρυθμίσεις Forge ή electron-builder (προεπιλογή: ο τρέχων κατάλογος εργασίας) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | Πάροχος cloud |
| `--os <value>` | Cloud: λειτουργικό σύστημα desktop |
| `--os-version <value>` | Cloud: έκδοση λειτουργικού συστήματος desktop |
| `--region <value>` | Cloud: περιοχή Sauce Labs |
| `--tunnel <value>` | Cloud: εκκίνηση του tunnel του παρόχου (ή "external") |
| `--tunnel-name <value>` | Cloud: αναγνωριστικό tunnel |
| `--project <value>` | Cloud: ετικέτα έργου |
| `--build <value>` | Cloud: ετικέτα build |
| `--name <value>` | Cloud: ετικέτα ονόματος session |

**Παραδείγματα**

```sh
# Άνοιγμα headless Chrome σε τοπική εφαρμογή
npx wdio session open chrome http://localhost:3000

# Άνοιγμα Firefox με ορατό παράθυρο
npx wdio session open firefox http://localhost:3000 --headed

# Άνοιγμα εφαρμογής Android μέσω Appium
npx wdio session open android --app ./app.apk

# Άνοιγμα εγκατεστημένης εφαρμογής iOS
npx wdio session open ios --bundle-id com.example.shop

# Άνοιγμα εφαρμογής Electron
npx wdio session open electron ./main.js

# Άνοιγμα της εφαρμογής Forge ή electron-builder που δημιουργήθηκε από αυτό το έργο
npx wdio session open electron .

# Άνοιγμα της πρώτης capability ενός config
npx wdio session open ./wdio.conf.ts 0

# Άνοιγμα Chrome σε cloud grid
npx wdio session open chrome https://example.com --provider browserstack
```

Δείτε επίσης: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close` {#close}

Τερματισμός του session και διακοπή του daemon του.

Σε session που άνοιξε με `wdio run --debug=agent`, αυτό κάνει το τεστ σε παύση να αποτύχει· χρησιμοποιήστε `resume` για να συνεχίσει.

```sh
npx wdio session close
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--all` | Κλείσιμο όλων των sessions |
| `--clean` | Διαγραφή και του καταλόγου artifacts |

**Παραδείγματα**

```sh
# Κλείσιμο του προεπιλεγμένου session
npx wdio session close

# Κλείσιμο όλων των sessions και διαγραφή των artifacts τους
npx wdio session close --all --clean
```

Δείτε επίσης: [`open`](#open), [`list`](#list).

## `list` {#list}

Λίστα των ενεργών sessions.

Εκτυπώνει μία γραμμή ανά session: όνομα, στόχο, URL και ηλικία. Αφαιρεί την κατάσταση που άφησαν πίσω sessions που τερματίστηκαν απροσδόκητα.

```sh
npx wdio session list
```

**Παραδείγματα**

```sh
# Εμφάνιση όλων των ενεργών sessions
npx wdio session list
```

Δείτε επίσης: [`info`](#info), [`status`](#status).

## `info` {#info}

Εμφάνιση λεπτομερειών του session.

Εκτυπώνει τον στόχο, τον browser και την έκδοσή του, την υποστήριξη BiDi, τον κατάλογο artifacts, καθώς και το τρέχον URL, τον τίτλο, το μέγεθος παραθύρου και το frame (web) ή το context και το activity (mobile).

```sh
npx wdio session info
```

**Παραδείγματα**

```sh
# Εμφάνιση του πού βρίσκεται το session και τι εκτελεί
npx wdio session info
```

Δείτε επίσης: [`list`](#list), [`get`](#get).

## `restart` {#restart}

Κλείσιμο και επανεκκίνηση με τον ίδιο στόχο και τις ίδιες σημαίες.

Διατηρεί το καταγεγραμμένο ιστορικό, ώστε το `export` να καλύπτει και τα βήματα πριν από την επανεκκίνηση.

```sh
npx wdio session restart
```

**Παραδείγματα**

```sh
# Ξεκίνημα από την αρχή με καινούργιο browser
npx wdio session restart
```

Δείτε επίσης: [`open`](#open), [`close`](#close).

## `status` {#status}

Έξοδος με 0 αν το session εκτελείται, 4 αν όχι.

```sh
npx wdio session status
```

**Παραδείγματα**

```sh
# Άνοιγμα session μόνο όταν δεν εκτελείται κανένα
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

Δείτε επίσης: [`list`](#list), [`open`](#open).

## `exec` {#exec}

Εκτέλεση κώδικα WebdriverIO από stdin, -e ή αρχείο.

Εκτελείται ως async συνάρτηση με τα `browser`, `$`, `$$`, `expect` και `ref('e3')` διαθέσιμα. Οι μεταβλητές ανώτατου επιπέδου διατηρούνται μεταξύ κλήσεων. Το `wdio session` χωρίς ενέργεια εκτελεί `exec` όταν δίνεται κώδικας μέσω pipe στο stdin.

Χρησιμοποιείτε πάντα `await` στις εντολές. Το `$` επιστρέφει ακριβώς ένα στοιχείο και προκαλεί StrictSelectorError όταν ταιριάζουν περισσότερα από ένα. Προτιμήστε μια μεμονωμένη ενέργεια (click, fill, …) όταν αρκεί· χρησιμοποιήστε το `exec` για βρόχους, συνθήκες και assertions.

Με args, το `args` είναι ένας πίνακας τιμών JSON· ο καταγεγραμμένος κώδικας περιέχει τις τιμές ενσωματωμένες.

```sh
npx wdio session exec [file]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `file` | όχι | Αρχείο script (.js, .ts, .mjs) |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `-e, --eval <value>` | Κώδικας προς εκτέλεση |
| `--history` | Καταγραφή του κώδικα στο ιστορικό (χρησιμοποιήστε --no-history για παράλειψη) |
| `--args <value>` | Πίνακας JSON που ο κώδικας διαβάζει ως args, π.χ. --args '["a@b.c", 3]' |

**Παραδείγματα**

```sh
# Εκτέλεση μιας γραμμής κώδικα
npx wdio session exec -e "await browser.getTitle()"

# Assertion στη σελίδα (τα μονά εισαγωγικά κρατούν το shell μακριά από το $)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# Πολλά βήματα μέσω pipe στο stdin
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# Πέρασμα τιμών στο args
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# Εκτέλεση αρχείου script
npx wdio session exec ./scripts/login.ts
```

Δείτε επίσης: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers` {#helpers}

Λίστα των helpers του έργου από το .wdio/helpers.

Κάθε αρχείο στο .wdio/helpers κάνει default-export μια συνάρτηση που λαμβάνει τον browser και καταχωρεί custom εντολές με το addCommand. Οι helpers φορτώνονται όταν ανοίγει το session και γίνονται custom εντολές στο εξαγόμενο τεστ.

```sh
npx wdio session helpers
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--reload` | Επανεισαγωγή των helpers |

**Παραδείγματα**

```sh
# Λίστα helpers και των εντολών που προσθέτουν
npx wdio session helpers

# Φόρτωση αλλαγών σε έναν helper
npx wdio session helpers --reload
```

Δείτε επίσης: [`exec`](#exec), [`export`](#export).

## `snapshot` {#snapshot}

Στιγμιότυπο προσβασιμότητας με refs. Ισχύει για web, native mobile, native desktop.

Εκτυπώνει το δέντρο προσβασιμότητας, έναν κόμβο ανά γραμμή, π.χ. `button "Add to cart" [ref=e3]`. Δώστε ένα ref στα click, fill, get και στις άλλες ενέργειες. Τα refs παραμένουν έγκυρα όσο υπάρχει το στοιχείο· μια ενέργεια σε στοιχείο που αφαιρέθηκε αποτυγχάνει με REF_STALE.

Κάθε στιγμιότυπο γράφεται στον κατάλογο artifacts. Έξοδος μεγαλύτερη από --max-chars εκτυπώνεται σε τμήματα: το πρώτο τμήμα και μετά `--offset <line>` για το επόμενο. Το `find` αναζητά σε ολόκληρο.

Η διάταξη του κειμένου και η μορφή του --json είναι πειραματικές και μπορεί να αλλάξουν σε minor έκδοση. Η σύνταξη των refs και οι ενέργειες που δέχονται ref παραμένουν σταθερές.

Το `--diff` εκτυπώνει ένα unified diff σε σχέση με το προηγούμενο στιγμιότυπο, τη βάση σύγκρισης που χρησιμοποιεί το `diff`, αντί για ολόκληρο το δέντρο. Χρειάζεται τα ίδια --scope, -i, --all και --urls με εκείνο το στιγμιότυπο, αλλιώς εκτυπώνεται ολόκληρο το δέντρο. Ένα --offset πάνω από 1 και ένα web --viewport είναι σφάλματα χρήσης. Ένα diff μεγαλύτερο από --max-chars κόβεται σε μια γραμμή και αναφέρει το αρχείο του στιγμιότυπου. Χωρίς προηγούμενο στιγμιότυπο εκτυπώνεται ολόκληρο το δέντρο. Το αρχείο εξακολουθεί να περιέχει ολόκληρο το στιγμιότυπο.

```sh
npx wdio session snapshot
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--depth <n>` | Μέγιστο βάθος |
| `--scope <value>` | Στιγμιότυπο μόνο κάτω από αυτό το ref ή selector |
| `-i, --interactive` | Μόνο διαδραστικά στοιχεία |
| `--all` | Συμπερίληψη κρυφών στοιχείων |
| `--boxes` | Προσθήκη bounding boxes |
| `--viewport` | Μόνο ό,τι βρίσκεται στο viewport (web: δεν ενημερώνει τη βάση σύγκρισης του diff) |
| `--selectors` | Κάθε γραμμή ref τελειώνει με τον καλύτερο selector της |
| `--diff` | Εκτύπωση μόνο όσων άλλαξαν από το προηγούμενο στιγμιότυπο, ως unified diff |
| `--compact` | Παράλειψη κόμβων χωρίς όνομα και χωρίς περιεχόμενο |
| `-u, --urls` | Συμπερίληψη των href των συνδέσμων |
| `--file-only` | Μόνο εγγραφή του αρχείου |
| `--max-chars <n>` | Εκτύπωση έως τόσων χαρακτήρων κάθε φορά (προεπιλογή 8000) |
| `--offset <n>` | Εκτύπωση από αυτή τη γραμμή και μετά, για το επόμενο τμήμα ενός μεγάλου στιγμιότυπου |

**Παραδείγματα**

```sh
# Μόνο διαδραστικά στοιχεία, η συνήθης πρώτη ματιά
npx wdio session snapshot -i

# Ολόκληρη η σελίδα με τους προορισμούς των συνδέσμων
npx wdio session snapshot --compact --urls

# Μόνο ένα μέρος της σελίδας
npx wdio session snapshot --scope "#checkout" --depth 4

# Τι εμφανίζεται τώρα στην οθόνη
npx wdio session snapshot --viewport -i

# Κάθε ref με έναν selector για χρήση σε τεστ
npx wdio session snapshot --selectors -i

# Ενέργεια και μετά νέα ματιά
npx wdio session click e3 && npx wdio session snapshot -i

# Ενέργεια και μετά εμφάνιση μόνο των αλλαγών
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

Δείτε επίσης: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read` {#read}

Ανάγνωση του κειμένου της σελίδας ως Markdown. Ισχύει για web.

Επικεφαλίδες, παράγραφοι, στοιχεία λίστας, γραμμές πινάκων και σύνδεσμοι με το URL τους, από το κύριο περιεχόμενο όταν η σελίδα το επισημαίνει (main, article), αλλιώς από ολόκληρη τη σελίδα· η πλοήγηση, τα footers και το κρυφό κείμενο παραλείπονται. Κόβεται στο --max-chars (προεπιλογή 6000)· το σημείο αποκοπής αναφέρει ποιο --offset διαβάζει το επόμενο τμήμα. Με --scope, η ενότητα κυλίεται ώστε να είναι ορατή. Χρησιμοποιήστε το για να απαντήσετε στο «τι λέει η σελίδα»· χρησιμοποιήστε snapshot ή find για refs πάνω στα οποία θα ενεργήσετε.

```sh
npx wdio session read
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--scope <value>` | Ανάγνωση μόνο κάτω από αυτό το ref ή selector |
| `--max-chars <n>` | Εκτύπωση έως τόσων χαρακτήρων (προεπιλογή 6000) |
| `--offset <n>` | Έναρξη από αυτόν τον χαρακτήρα του κειμένου, για το επόμενο τμήμα μιας μεγάλης σελίδας |

**Παραδείγματα**

```sh
# Ανάγνωση του κύριου περιεχομένου
npx wdio session read

# Ανάγνωση μίας ενότητας
npx wdio session read --scope e12
```

Δείτε επίσης: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find` {#find}

Αναζήτηση κειμένου σε ένα νέο στιγμιότυπο. Ισχύει για web, native mobile, native desktop.

Λαμβάνει νέο στιγμιότυπο και εκτυπώνει κάθε αποτέλεσμα μαζί με τον κόμβο γύρω του (π.χ. ολόκληρο το στοιχείο λίστας, ώστε να περιλαμβάνεται μια τιμή δίπλα στο αποτέλεσμα), με αριθμούς γραμμών και refs, και κυλίει το πρώτο αποτέλεσμα ώστε να είναι ορατό. Η αντιστοίχιση αγνοεί πεζά/κεφαλαία, μετά τα κενά ("SO2" βρίσκει "SO 2") και μετά αναζητά όλες τις λέξεις και παρόμοιες λέξεις. Κείμενο που υπάρχει μόνο σε κρυφά μέρη της σελίδας (κλειστά μενού, tabs, "Show more") επισημαίνεται ως τέτοιο. Φθηνότερο από την ανάγνωση ολόκληρου στιγμιότυπου μιας μεγάλης σελίδας. Τα -A/-B/-C εκτυπώνουν απλό πλαίσιο γραμμών αντί γι' αυτό, όπως το grep.

```sh
npx wdio session find <text>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `text` | ναι | Κείμενο προς αναζήτηση |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--regex` | Το κείμενο αντιμετωπίζεται ως κανονική έκφραση |
| `--scope <value>` | Αναζήτηση μόνο κάτω από αυτό το ref ή selector |
| `-C, --context <n>` | Γραμμές πλαισίου πριν και μετά αντί για τον περιβάλλοντα κόμβο |
| `-A, --after-context <n>` | Γραμμές πλαισίου μετά από κάθε αποτέλεσμα |
| `-B, --before-context <n>` | Γραμμές πλαισίου πριν από κάθε αποτέλεσμα |
| `--offset <n>` | Παράλειψη τόσων αποτελεσμάτων, για τα επόμενα όταν η έξοδος κόβεται |

**Παραδείγματα**

```sh
# Εύρεση του ref ενός κουμπιού
npx wdio session find "Add to cart"

# Λίστα όλων των συνδέσμων
npx wdio session find "^\s*link" --regex --context 0
```

Δείτε επίσης: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff` {#diff}

Σύγκριση ενός νέου στιγμιότυπου με το προηγούμενο. Ισχύει για web, native mobile, native desktop.

Εκτυπώνει ένα unified diff όσων άλλαξαν από το τελευταίο στιγμιότυπο ή "No changes". Η πρώτη κλήση αποθηκεύει μια βάση σύγκρισης. Χρησιμοποιήστε το μετά από μια ενέργεια για να δείτε τι έκανε χωρίς να διαβάσετε ξανά ολόκληρη τη σελίδα. Στο web, η βάση σύγκρισης είναι το τελευταίο στιγμιότυπο που λήφθηκε χωρίς `--viewport`.

```sh
npx wdio session diff
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--baseline <value>` | Αρχείο στιγμιότυπου για σύγκριση |
| `--scope <value>` | Στιγμιότυπο μόνο μέσα σε αυτό το ref ή selector, όπως το `snapshot --scope` |
| `--interactive` | Μόνο διαδραστικά στοιχεία, όπως το `snapshot -i` |

**Παραδείγματα**

```sh
# Δείτε τι άλλαξε ένα click
npx wdio session click e7 && npx wdio session diff

# Σύγκριση με αποθηκευμένο στιγμιότυπο
npx wdio session diff --baseline before.yml
```

Δείτε επίσης: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot` {#screenshot}

Αποθήκευση PNG του viewport, ενός στοιχείου ή ολόκληρης της σελίδας. Ισχύει για web, native mobile, native desktop.

Εκτυπώνει τη διαδρομή του αρχείου και το μέγεθος της εικόνας. Πάρτε screenshot όταν η ερώτηση αφορά τη διάταξη ή την εμφάνιση· διαβάστε κείμενο και κατάσταση με `snapshot` και `get`.

```sh
npx wdio session screenshot [target]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | όχι | Ref ή selector του στοιχείου προς λήψη |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--full` | Ολόκληρη σελίδα (web) |
| `--path <value>` | Αρχείο εξόδου |

**Παραδείγματα**

```sh
# Λήψη του viewport
npx wdio session screenshot

# Λήψη ενός στοιχείου
npx wdio session screenshot e5 --path card.png

# Λήψη ολόκληρης της σελίδας
npx wdio session screenshot --full
```

Δείτε επίσης: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf` {#pdf}

Αποθήκευση της τρέχουσας σελίδας ως PDF. Ισχύει για web.

Καλεί το `browser.savePDF`. Ένα BiDi session εκτυπώνει με `browsingContext.print`, headed ή headless, σε Chrome, Edge και Firefox. Ένα Classic session χρησιμοποιεί το `printPage`, το οποίο οι παλαιότερες εκδόσεις του Chrome υποστηρίζουν μόνο σε headless.

```sh
npx wdio session pdf [file]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `file` | όχι | Αρχείο εξόδου (πρέπει να τελειώνει σε .pdf) |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--path <value>` | Αρχείο εξόδου (πρέπει να τελειώνει σε .pdf) |

**Παραδείγματα**

```sh
# Εγγραφή του report.pdf στον τρέχοντα κατάλογο
npx wdio session pdf report.pdf
```

Δείτε επίσης: [`screenshot`](#screenshot).

## `source` {#source}

Αποθήκευση του HTML της σελίδας ή του XML της εφαρμογής. Ισχύει για web, native mobile, native desktop.

Γράφει το αρχείο και εκτυπώνει τη διαδρομή και το μέγεθός του. Χρησιμοποιήστε το όταν ένα στιγμιότυπο κρύβει αυτό που χρειάζεστε, όπως attributes για έναν selector.

```sh
npx wdio session source
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--path <value>` | Αρχείο εξόδου |

**Παραδείγματα**

```sh
# Αποθήκευση του HTML στον τρέχοντα κατάλογο
npx wdio session source --path page.html
```

Δείτε επίσης: [`snapshot`](#snapshot), [`get`](#get).

## `get` {#get}

Ανάγνωση κειμένου, html, τιμής, attribute, του τίτλου, του URL, ενός πλήθους ή ενός box. Ισχύει για web.

Εκτυπώνει την τιμή και μετά τον κώδικα WebdriverIO που εκτέλεσε (`→ …`). Δώστε -q για να εκτυπωθεί μόνο η τιμή, π.χ. για να την αποθηκεύσετε σε μεταβλητή του shell. Διαβάστε μια τιμή πριν γράψετε assertion γι' αυτήν.

```sh
npx wdio session get <sub> [target] [name]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | όχι | Ref ή selector (δεν χρησιμοποιείται για title και url) |
| `name` | όχι | Όνομα attribute (μόνο για attr) |

**Παραδείγματα**

```sh
# Κείμενο ενός ref
npx wdio session get text e1

# Τρέχον URL
npx wdio session get url

# Μόνο η τιμή, για μεταβλητή του shell
url=$(npx wdio session get url -q)

# href ενός συνδέσμου
npx wdio session get attr e3 href

# Πόσα στοιχεία ταιριάζουν
npx wdio session get count "aria/Remove"
```

Δείτε επίσης: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is` {#is}

Έλεγχος αν ένα στοιχείο είναι ορατό, ενεργό ή επιλεγμένο. Ισχύει για web.

Εκτυπώνει true ή false και μετά τον κώδικα WebdriverIO που εκτέλεσε· δώστε -q για να εκτυπωθεί μόνο η τιμή. Ο κωδικός εξόδου είναι 0 σε κάθε περίπτωση.

```sh
npx wdio session is <sub> <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | visible \| enabled \| checked |
| `target` | ναι | Ref ή selector |

**Παραδείγματα**

```sh
# Εκτύπωση true ή false
npx wdio session is visible e1

# Έλεγχος κουμπιού με βάση την ετικέτα του
npx wdio session is enabled "aria/Place order"
```

Δείτε επίσης: [`get`](#get), [`wait`](#wait).

## `logs` {#logs}

Εκτύπωση καταγραφών κονσόλας, σφαλμάτων σελίδας, δικτύου και συσκευής από την τελευταία κλήση. Ισχύει για web, native mobile.

Κάθε κλήση προωθεί έναν δείκτη ανάγνωσης, ώστε η επόμενη κλήση να εμφανίζει μόνο νέες εγγραφές. Εκτελέστε το μετά από μια ενέργεια για να δείτε τα σφάλματα που αυτή προκάλεσε.

```sh
npx wdio session logs
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--errors` | Μόνο σφάλματα |
| `--network` | Μόνο εγγραφές δικτύου |
| `--since <value>` | Μόνο εγγραφές νεότερες από αυτή τη διάρκεια (π.χ. 30s) |
| `--peek` | Χωρίς προώθηση του δείκτη ανάγνωσης |
| `--source <browser\|driver\|logcat\|syslog\|main>` | Πηγή καταγραφών |

**Παραδείγματα**

```sh
# Σφάλματα που προκάλεσε ένα click
npx wdio session click e4 && npx wdio session logs --errors

# Πρόσφατες εγγραφές, διατηρούνται για την επόμενη κλήση
npx wdio session logs --since 30s --peek
```

Δείτε επίσης: [`requests`](#requests).

## `navigate` {#navigate}

Άνοιγμα ενός URL. Ισχύει για web.

Δέχεται `example.com`, πλήρη URLs και διαδρομές σχετικές με το baseUrl. Πρώτα βγαίνει από οποιοδήποτε frame. Εκτυπώνει το νέο URL και τον τίτλο.

```sh
npx wdio session navigate <url>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `url` | ναι | URL (τα σχετικά URLs χρησιμοποιούν το baseUrl) |

**Παραδείγματα**

```sh
# Μετάβαση σε μια σελίδα και ματιά σε αυτήν
npx wdio session navigate /cart && npx wdio session snapshot -i

# Άνοιγμα άλλου ιστότοπου
npx wdio session navigate example.com
```

Δείτε επίσης: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back` {#back}

Μετάβαση πίσω. Ισχύει για web.

```sh
npx wdio session back
```

**Παραδείγματα**

```sh
# Μία σελίδα πίσω
npx wdio session back
```

Δείτε επίσης: [`forward`](#forward), [`navigate`](#navigate).

## `forward` {#forward}

Μετάβαση μπροστά. Ισχύει για web.

```sh
npx wdio session forward
```

**Παραδείγματα**

```sh
# Μία σελίδα μπροστά
npx wdio session forward
```

Δείτε επίσης: [`back`](#back), [`navigate`](#navigate).

## `reload` {#reload}

Επαναφόρτωση της σελίδας. Ισχύει για web.

```sh
npx wdio session reload
```

**Παραδείγματα**

```sh
# Επαναφόρτωση και αναμονή μέχρι να ηρεμήσει το δίκτυο
npx wdio session reload && npx wdio session wait --load networkidle
```

Δείτε επίσης: [`navigate`](#navigate), [`wait`](#wait).

## `wait` {#wait}

Αναμονή για ένα στοιχείο, κείμενο, URL, κατάσταση φόρτωσης, συνθήκη ή μερικά χιλιοστά του δευτερολέπτου. Ισχύει για web.

Δώστε ακριβώς ένα από: ref ή selector, --text, --url, --load, --fn ή χιλιοστά του δευτερολέπτου. Αποτυγχάνει με κωδικό εξόδου 1 μετά το --limit.

Προτιμήστε μια συνθήκη αντί για παύση, τόσο εδώ όσο και αντί για `sleep` σε μια αλυσίδα. Παύση μεγαλύτερη από 30 δευτερόλεπτα απορρίπτεται.

```sh
npx wdio session wait [target]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | όχι | Ref, selector ή χιλιοστά του δευτερολέπτου |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--text <value>` | Αναμονή μέχρι η σελίδα να περιέχει αυτό το κείμενο |
| `--url <value>` | Αναμονή μέχρι να ταιριάξει το URL (υποσυμβολοσειρά ή globs * και **) |
| `--load <value>` | domcontentloaded, load ή networkidle |
| `--fn <value>` | Αναμονή μέχρι αυτή η έκφραση JavaScript να είναι true |
| `--state <value>` | Με στόχο: visible (προεπιλογή), hidden, enabled ή disabled |
| `--limit <n>` | Χιλιοστά του δευτερολέπτου αναμονής (προεπιλογή 10000) |

**Παραδείγματα**

```sh
# Αναμονή μέχρι ένα ref να γίνει ορατό
npx wdio session wait e1

# Αναμονή μέχρι να εξαφανιστεί ένα spinner
npx wdio session wait "aria/Loading" --state hidden

# Ενέργεια, αναμονή για το αποτέλεσμα, νέα ματιά
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# Αναμονή για ένα URL
npx wdio session wait --url "**/dashboard"

# Αναμονή μέχρι να μην υπάρχει αίτημα σε εξέλιξη
npx wdio session wait --load networkidle

# Παύση 500ms
npx wdio session wait 500
```

Δείτε επίσης: [`find`](#find), [`is`](#is), [`get`](#get).

## `click` {#click}

Click σε ένα στοιχείο. Ισχύει για web, native mobile, native desktop.

Εκτυπώνει σε τι έγινε click και, όταν το click οδήγησε σε πλοήγηση, το νέο URL. Πάρτε νέο στιγμιότυπο πριν χρησιμοποιήσετε refs στην επόμενη σελίδα. Ένα κρυφό ή καλυμμένο στοιχείο αποτυγχάνει αμέσως, αναφέροντας τι παρεμβάλλεται. Το `x,y` κάνει click σε ένα σημείο του viewport (pixels από πάνω αριστερά, όπως σε screenshot) για ό,τι δεν έχει ref, όπως ένα canvas ή έναν χάρτη.

```sh
npx wdio session click <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12), selector WebdriverIO ή συντεταγμένες viewport x,y |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--double` | Διπλό click |
| `--right` | Δεξί click |
| `--new-tab` | Άνοιγμα του συνδέσμου σε νέα καρτέλα και μετάβαση σε αυτήν |

**Παραδείγματα**

```sh
# Click σε ref από το πιο πρόσφατο στιγμιότυπο
npx wdio session click e3

# Click με βάση το προσβάσιμο όνομα
npx wdio session click "aria/Add to cart"

# Click, αναμονή, νέα ματιά
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# Άνοιγμα συνδέσμου σε νέα καρτέλα
npx wdio session click e8 --new-tab

# Click σε σημείο του viewport, π.χ. σε χάρτη
npx wdio session click 320,480
```

Δείτε επίσης: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap` {#tap}

Tap σε ένα στοιχείο (mobile). Ισχύει για native mobile.

```sh
npx wdio session tap <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |

**Παραδείγματα**

```sh
# Tap σε ref από το πιο πρόσφατο στιγμιότυπο
npx wdio session tap e2
```

Δείτε επίσης: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill` {#fill}

Αντικατάσταση της τιμής ενός πεδίου εισαγωγής. Ισχύει για web, native mobile, native desktop.

Καθαρίζει πρώτα το πεδίο. Για πληκτρολόγηση σε ό,τι έχει το focus, χρησιμοποιήστε `type`· για αποστολή πλήκτρων όπως το Enter, χρησιμοποιήστε `press`.

```sh
npx wdio session fill <target> <text..>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |
| `text` | ναι | Κείμενο (οι λέξεις μετά τον στόχο ενώνονται με κενά) |

**Παραδείγματα**

```sh
# Συμπλήρωση πεδίου
npx wdio session fill e2 ada@example.com

# Συμπλήρωση φόρμας και υποβολή της
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

Δείτε επίσης: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type` {#type}

Πληκτρολόγηση σε ένα στοιχείο ή στο στοιχείο που έχει το focus. Ισχύει για web, native mobile, native desktop.

Στέλνει το κείμενο ως πατήματα πλήκτρων χωρίς να καθαρίσει τίποτα: το `type e2 Ada` πληκτρολογεί στο e2, το `type Ada` σε ό,τι έχει το focus. Για αντικατάσταση μιας τιμής, χρησιμοποιήστε `fill`.

```sh
npx wdio session type <text..>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `text` | ναι | Κείμενο (οι λέξεις ενώνονται με κενά). Ξεκινήστε με ένα ref, π.χ. `type e2 Ada`, για πληκτρολόγηση σε εκείνο το στοιχείο αντί για αυτό που έχει το focus |

**Παραδείγματα**

```sh
# Πληκτρολόγηση σε πεδίο
npx wdio session type e5 hello

# Πληκτρολόγηση σε ό,τι έχει το focus
npx wdio session focus e5 && npx wdio session type "hello"
```

Δείτε επίσης: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press` {#press}

Πάτημα πλήκτρων, π.χ. Enter, Control+a. Ισχύει για web, native desktop.

Συνδυάστε πλήκτρα με +. Τα ονόματα δεν κάνουν διάκριση πεζών/κεφαλαίων· τα ctrl, cmd, esc, up, down, left και right γίνονται δεκτά ως σύντομες μορφές.

```sh
npx wdio session press <keys>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `keys` | ναι | Συνδυασμός πλήκτρων |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--times <n>` | Πάτημα τόσες φορές (έως 100), π.χ. για μετακίνηση ενός slider |

**Παραδείγματα**

```sh
# Υποβολή φόρμας
npx wdio session press Enter

# Μετακίνηση ενός slider με focus κατά πέντε βήματα
npx wdio session press ArrowRight --times 5

# Επιλογή όλων
npx wdio session press Control+a

# Μετακίνηση του focus προς τα πίσω
npx wdio session press Shift+Tab
```

Δείτε επίσης: [`type`](#type), [`fill`](#fill).

## `select` {#select}

Επιλογή μιας επιλογής ενός `<select>`. Ισχύει για web.

```sh
npx wdio session select <target> <value>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |
| `value` | ναι | Κείμενο, τιμή ή δείκτης της επιλογής |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--by <text\|value\|index>` | Τρόπος αντιστοίχισης της επιλογής (προεπιλογή text) |

**Παραδείγματα**

```sh
# Επιλογή με βάση το ορατό κείμενο
npx wdio session select e6 Germany

# Επιλογή με βάση την τιμή
npx wdio session select e6 de --by value
```

Δείτε επίσης: [`fill`](#fill), [`check`](#check).

## `upload` {#upload}

Ορισμός ενός πεδίου αρχείου. Ισχύει για web.

Η διαδρομή είναι σχετική με τον κατάλογο εργασίας σας. Στοχεύστε το ίδιο το `<input type="file">`, όχι το κουμπί που ανοίγει τον επιλογέα.

```sh
npx wdio session upload <target> <file>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |
| `file` | ναι | Αρχείο προς μεταφόρτωση |

**Παραδείγματα**

```sh
# Επισύναψη αρχείου
npx wdio session upload e9 ./fixtures/avatar.png
```

Δείτε επίσης: [`fill`](#fill).

## `hover` {#hover}

Μετακίνηση του δείκτη πάνω από ένα στοιχείο. Ισχύει για web, native desktop.

```sh
npx wdio session hover <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |

**Παραδείγματα**

```sh
# Άνοιγμα μενού hover και ματιά σε αυτό
npx wdio session hover e4 && npx wdio session snapshot -i
```

Δείτε επίσης: [`click`](#click).

## `focus` {#focus}

Εστίαση (focus) σε ένα στοιχείο. Ισχύει για web.

```sh
npx wdio session focus <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |

**Παραδείγματα**

```sh
# Focus σε πεδίο πριν από το `type`
npx wdio session focus e5
```

Δείτε επίσης: [`type`](#type), [`press`](#press).

## `check` {#check}

Επιλογή ενός checkbox ή radio. Ισχύει για web.

Δεν κάνει τίποτα όταν είναι ήδη επιλεγμένο και αποτυγχάνει όταν τελικά δεν καταλήγει επιλεγμένο.

```sh
npx wdio session check <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |

**Παραδείγματα**

```sh
# Αποδοχή των όρων
npx wdio session check e7
```

Δείτε επίσης: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck` {#uncheck}

Αποεπιλογή ενός checkbox. Ισχύει για web.

Δεν κάνει τίποτα όταν είναι ήδη αποεπιλεγμένο. Ένα επιλεγμένο radio button δεν μπορεί να αποεπιλεγεί.

```sh
npx wdio session uncheck <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |

**Παραδείγματα**

```sh
# Εξαίρεση από το newsletter
npx wdio session uncheck e7
```

Δείτε επίσης: [`check`](#check), [`is`](#is).

## `drag` {#drag}

Σύρσιμο ενός στοιχείου πάνω σε άλλο. Ισχύει για web, native mobile, native desktop.

```sh
npx wdio session drag <from> <to>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `from` | ναι | Ref ή selector προς σύρσιμο |
| `to` | ναι | Ref ή selector όπου θα αφεθεί |

**Παραδείγματα**

```sh
# Μετακίνηση κάρτας σε άλλη στήλη
npx wdio session drag e3 e9
```

Δείτε επίσης: [`scroll`](#scroll).

## `scroll` {#scroll}

Κύλιση ενός στοιχείου ώστε να είναι ορατό ή κύλιση της σελίδας. Ισχύει για web.

Χωρίς στόχο κυλίει 600px προς τα κάτω. Περιεχόμενο που φορτώνεται καθυστερημένα (lazy-loaded) εμφανίζεται στο επόμενο στιγμιότυπο.

```sh
npx wdio session scroll [target]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | όχι | Ref, selector, up, down, top ή bottom |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--px <n>` | Pixels για up/down (προεπιλογή 600) |

**Παραδείγματα**

```sh
# Εμφάνιση ενός στοιχείου στην ορατή περιοχή
npx wdio session scroll e40

# Φόρτωση περισσότερων αποτελεσμάτων και ματιά σε αυτά
npx wdio session scroll bottom && npx wdio session snapshot -i

# Κύλιση κατά δύο οθόνες
npx wdio session scroll down --px 1200
```

Δείτε επίσης: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe` {#swipe}

Swipe στην οθόνη (mobile). Ισχύει για native mobile.

```sh
npx wdio session swipe <direction>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `direction` | ναι | up \| down \| left \| right |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--percent <n>` | Μήκος swipe 0..1 |

**Παραδείγματα**

```sh
# Κύλιση μιας λίστας και ματιά σε αυτήν
npx wdio session swipe up && npx wdio session snapshot
```

Δείτε επίσης: [`scroll`](#scroll), [`tap`](#tap).

## `long-press` {#long-press}

Παρατεταμένο πάτημα σε ένα στοιχείο (mobile). Ισχύει για native mobile.

```sh
npx wdio session long-press <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref (e12) ή selector WebdriverIO |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--duration <n>` | Χιλιοστά του δευτερολέπτου |

**Παραδείγματα**

```sh
# Άνοιγμα μενού περιβάλλοντος
npx wdio session long-press e4 --duration 1500
```

Δείτε επίσης: [`tap`](#tap).

## `tabs` {#tabs}

Λίστα, άνοιγμα, εναλλαγή ή κλείσιμο καρτελών. Ισχύει για web.

Χωρίς υποεντολή εμφανίζει τις καρτέλες με τον δείκτη τους· η τρέχουσα επισημαίνεται. Το `new` ανοίγει μια καρτέλα και μεταβαίνει σε αυτήν. Τα `switch` και `close` δέχονται δείκτη ή handle.

```sh
npx wdio session tabs [sub] [arg]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | όχι | switch \| new \| close |
| `arg` | όχι | Δείκτης, handle ή URL |

**Παραδείγματα**

```sh
# Λίστα καρτελών
npx wdio session tabs

# Άνοιγμα καρτέλας
npx wdio session tabs new http://localhost:3000/help

# Επιστροφή στην πρώτη καρτέλα
npx wdio session tabs switch 0

# Κλείσιμο της δεύτερης καρτέλας
npx wdio session tabs close 1
```

Δείτε επίσης: [`windows`](#windows), [`frame`](#frame).

## `windows` {#windows}

Λίστα ή εναλλαγή παραθύρων. Ισχύει για web, native desktop.

```sh
npx wdio session windows [sub] [arg]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | όχι | switch |
| `arg` | όχι | Δείκτης ή handle |

**Παραδείγματα**

```sh
# Λίστα παραθύρων
npx wdio session windows

# Εναλλαγή στο δεύτερο παράθυρο
npx wdio session windows switch 1
```

Δείτε επίσης: [`tabs`](#tabs).

## `frame` {#frame}

Μετάβαση σε ένα iframe, στο γονικό ή στο ανώτατο επίπεδο. Ισχύει για web.

Το στιγμιότυπο της σελίδας δείχνει ήδη το περιεχόμενο των iframes της, με refs που οι ενέργειες χρησιμοποιούν απευθείας, οπότε το `frame` χρειάζεται μόνο για εργασία μέσα σε ένα frame για κάποιο διάστημα ή για να δείτε ένα frame που το στιγμιότυπο έκοψε. Τα στιγμιότυπα και οι ενέργειες εφαρμόζονται στο τρέχον frame μέχρι να επιστρέψετε. Το `navigate` επιστρέφει στο ανώτατο έγγραφο.

```sh
npx wdio session frame <target>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | ναι | Ref, selector, parent ή top |

**Παραδείγματα**

```sh
# Είσοδος σε iframe και ματιά στο εσωτερικό του
npx wdio session frame e12 && npx wdio session snapshot -i

# Επιστροφή στη σελίδα
npx wdio session frame top
```

Δείτε επίσης: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts` {#contexts}

Λίστα ή εναλλαγή contexts native/webview. Ισχύει για native mobile.

```sh
npx wdio session contexts [sub] [name]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | όχι | switch |
| `name` | όχι | Όνομα context |

**Παραδείγματα**

```sh
# Λίστα των contexts NATIVE_APP και WEBVIEW
npx wdio session contexts

# Χειρισμός του webview
npx wdio session contexts switch WEBVIEW_com.example.shop
```

Δείτε επίσης: [`snapshot`](#snapshot).

## `dialog` {#dialog}

Αποδοχή, απόρριψη ή αναφορά ενός ανοιχτού διαλόγου. Ισχύει για web, native mobile.

Ένα ανοιχτό alert, confirm ή prompt μπλοκάρει τις άλλες ενέργειες, οι οποίες αποτυγχάνουν με υπόδειξη να εκτελέσετε αυτή την εντολή.

```sh
npx wdio session dialog <sub>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | accept \| dismiss \| status |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--text <value>` | Κείμενο prompt (μόνο για accept) |

**Παραδείγματα**

```sh
# Εμφάνιση του ανοιχτού διαλόγου
npx wdio session dialog status

# Επιβεβαίωση
npx wdio session dialog accept

# Απάντηση σε prompt
npx wdio session dialog accept --text "Ada"
```

Δείτε επίσης: [`click`](#click).

## `app` {#app}

Εκκίνηση, τερματισμός, εγκατάσταση ή ερώτηση κατάστασης μιας εφαρμογής. Ισχύει για native mobile, native desktop.

```sh
npx wdio session app <sub> <id>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | launch \| terminate \| install \| state |
| `id` | ναι | Id εφαρμογής, bundle id ή αρχείο |

**Παραδείγματα**

```sh
# Επανεκκίνηση της εφαρμογής
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# Εκτελείται;
npx wdio session app state com.example.shop
```

Δείτε επίσης: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink` {#deeplink}

Άνοιγμα ενός deep link. Ισχύει για native mobile.

```sh
npx wdio session deeplink <url>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `url` | ναι | URL |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--package <value>` | Package Android ή bundle id iOS |

**Παραδείγματα**

```sh
# Άνοιγμα οθόνης προϊόντος
npx wdio session deeplink shop://product/42 --package com.example.shop
```

Δείτε επίσης: [`app`](#app).

## `rotate` {#rotate}

Περιστροφή της συσκευής. Ισχύει για native mobile.

```sh
npx wdio session rotate <orientation>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `orientation` | ναι | portrait \| landscape |

**Παραδείγματα**

```sh
# Γύρισμα της συσκευής στο πλάι
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

Απόκρυψη του πληκτρολογίου οθόνης. Ισχύει για native mobile.

```sh
npx wdio session keyboard <sub>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | hide |

**Παραδείγματα**

```sh
# Αποκάλυψη των στοιχείων κάτω από το πληκτρολόγιο
npx wdio session keyboard hide
```

## `background` {#background}

Αποστολή της εφαρμογής στο παρασκήνιο. Ισχύει για native mobile.

```sh
npx wdio session background <seconds>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `seconds` | ναι | Δευτερόλεπτα (το -1 την κρατά εκεί) |

**Παραδείγματα**

```sh
# Η εφαρμογή στο παρασκήνιο για 3 δευτερόλεπτα
npx wdio session background 3
```

Δείτε επίσης: [`app`](#app).

## `lock` {#lock}

Κλείδωμα της συσκευής. Ισχύει για native mobile.

```sh
npx wdio session lock
```

**Παραδείγματα**

```sh
# Κλείδωμα της οθόνης
npx wdio session lock
```

Δείτε επίσης: [`unlock`](#unlock).

## `unlock` {#unlock}

Ξεκλείδωμα της συσκευής. Ισχύει για native mobile.

```sh
npx wdio session unlock
```

**Παραδείγματα**

```sh
# Ξεκλείδωμα της οθόνης
npx wdio session unlock
```

Δείτε επίσης: [`lock`](#lock).

## `geolocation` {#geolocation}

Ορισμός της γεωγραφικής θέσης. Ισχύει για web, native mobile.

```sh
npx wdio session geolocation <lat> <lon>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `lat` | ναι | Γεωγραφικό πλάτος |
| `lon` | ναι | Γεωγραφικό μήκος |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--accuracy <n>` | Ακρίβεια σε μέτρα |

**Παραδείγματα**

```sh
# Προσποίηση ότι βρίσκεστε στο Βερολίνο
npx wdio session geolocation 52.52 13.405
```

Δείτε επίσης: [`emulate`](#emulate).

## `emulate` {#emulate}

Εξομοίωση συσκευής, viewport, δικτύου, cpu, ρολογιού ή ενός εύρους εξομοίωσης BiDi. Ισχύει για web.

Μια εξομοίωση παραμένει μέχρι το `emulate reset` ή τον τερματισμό του session· ο εκ νέου ορισμός του ίδιου είδους την αντικαθιστά. Το `emulate device` χωρίς τιμή εμφανίζει τα ονόματα των συσκευών. Οι προρυθμίσεις δικτύου και ο περιορισμός cpu απαιτούν browser Chromium.

```sh
npx wdio session emulate <sub> [value]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | όχι | Τιμή για την εξομοίωση |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--dpr <n>` | Device pixel ratio (viewport) |
| `--tick <n>` | Προώθηση του εξομοιωμένου ρολογιού κατά ms (clock) |

**Παραδείγματα**

```sh
# Εξομοίωση τηλεφώνου
npx wdio session emulate device "iPhone 15"

# Ορισμός viewport
npx wdio session emulate viewport 375x812 --dpr 3

# Εκτός σύνδεσης
npx wdio session emulate network offline

# Σκοτεινή λειτουργία
npx wdio session emulate color-scheme dark

# Πάγωμα της ημερομηνίας
npx wdio session emulate clock 2030-01-01T00:00:00Z

# Μείωση κίνησης
npx wdio session emulate media prefersReducedMotion=reduce

# Αναίρεση κάθε εξομοίωσης
npx wdio session emulate reset
```

Δείτε επίσης: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests` {#requests}

Λίστα των καταγεγραμμένων αιτημάτων δικτύου (BiDi). Ισχύει για web.

```sh
npx wdio session requests
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--filter <value>` | Υποσυμβολοσειρά ή glob |
| `--failed` | Μόνο αποτυχημένα αιτήματα |
| `--since <value>` | Μόνο αιτήματα νεότερα από αυτή τη διάρκεια |
| `--limit <n>` | Μέγιστος αριθμός γραμμών (προεπιλογή 50) |

**Παραδείγματα**

```sh
# Μόνο κλήσεις API
npx wdio session requests --filter "**/api/**"

# Αιτήματα που χάλασε ένα click
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

Δείτε επίσης: [`mock`](#mock), [`logs`](#logs).

## `mock` {#mock}

Mock αποκρίσεων για ένα μοτίβο URL (BiDi). Ισχύει για web.

Εκτυπώνει το id του mock (m1, m2, …). Ένα νέο mock για το ίδιο μοτίβο αντικαθιστά το προηγούμενο.

```sh
npx wdio session mock <pattern>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `pattern` | ναι | Μοτίβο URL |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--status <n>` | Κωδικός κατάστασης |
| `--body <value>` | Σώμα ως JSON/κείμενο ή διαδρομή αρχείου |
| `--header <value>` | Header k:v (επαναλαμβανόμενη) |
| `--abort` | Ακύρωση των αιτημάτων που ταιριάζουν |
| `--method <value>` | Μόνο αυτή η μέθοδος |
| `--once` | Μόνο το επόμενο αίτημα |

**Παραδείγματα**

```sh
# Επιστροφή σταθερού JSON
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# Αποτυχία του επόμενου αιτήματος
npx wdio session mock "**/api/cart" --status 500 --once

# Μπλοκάρισμα εικόνων
npx wdio session mock "**/*.png" --abort
```

Δείτε επίσης: [`unmock`](#unmock), [`requests`](#requests).

## `unmock` {#unmock}

Αφαίρεση mocks. Ισχύει για web.

```sh
npx wdio session unmock [pattern]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `pattern` | όχι | Μοτίβο ή id mock |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--all` | Αφαίρεση όλων των mocks |

**Παραδείγματα**

```sh
# Αφαίρεση ενός mock
npx wdio session unmock m1

# Αφαίρεση όλων των mocks
npx wdio session unmock --all
```

Δείτε επίσης: [`mock`](#mock).

## `cookies` {#cookies}

Ανάγνωση, ορισμός ή διαγραφή cookies. Ισχύει για web.

Χωρίς υποεντολή εκτυπώνει κάθε cookie ως name=value. Το `clear` χωρίς όνομα διαγράφει όλα τα cookies.

```sh
npx wdio session cookies [sub] [name] [value]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | όχι | get \| set \| clear |
| `name` | όχι | Όνομα cookie |
| `value` | όχι | Τιμή cookie |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--domain <value>` | Domain του cookie (set) |
| `--path <value>` | Διαδρομή του cookie (set) |
| `--http-only` | Cookie HttpOnly (set) |
| `--secure` | Cookie Secure (set) |
| `--same-site <value>` | lax, strict, none ή default (set) |
| `--expiry <n>` | Λήξη ως Unix timestamp σε δευτερόλεπτα (set) |

**Παραδείγματα**

```sh
# Λίστα cookies
npx wdio session cookies

# Τιμή ενός cookie
npx wdio session cookies get session

# Ορισμός cookie και επαναφόρτωση
npx wdio session cookies set session abc && npx wdio session reload

# Διαγραφή όλων των cookies
npx wdio session cookies clear
```

Δείτε επίσης: [`storage`](#storage), [`state`](#state).

## `storage` {#storage}

Ανάγνωση, ορισμός ή εκκαθάριση του localStorage (ή του sessionStorage). Ισχύει για web.

Χωρίς υποεντολή εκτυπώνει κάθε εγγραφή. Το `clear` χωρίς κλειδί αδειάζει τον χώρο αποθήκευσης.

```sh
npx wdio session storage [sub] [key] [value]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | όχι | get \| set \| clear |
| `key` | όχι | Κλειδί |
| `value` | όχι | Τιμή |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--session-storage` | Χρήση του sessionStorage |

**Παραδείγματα**

```sh
# Λίστα του localStorage
npx wdio session storage

# Ορισμός κλειδιού
npx wdio session storage set token abc

# Άδειασμα του sessionStorage
npx wdio session storage clear --session-storage
```

Δείτε επίσης: [`cookies`](#cookies), [`state`](#state).

## `state` {#state}

Αποθήκευση ή φόρτωση cookies και storage. Ισχύει για web.

Το `save` γράφει τα cookies, το localStorage και το sessionStorage του τρέχοντος origin σε αρχείο JSON. Το `load` ανοίγει εκείνο το origin και τα επαναφέρει, π.χ. για να παρακάμψετε μια σύνδεση.

```sh
npx wdio session state <sub> <file>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | save \| load |
| `file` | ναι | Αρχείο κατάστασης |

**Παραδείγματα**

```sh
# Αποθήκευση κατάστασης με σύνδεση
npx wdio session state save .wdio/logged-in.json

# Έναρξη με ενεργή σύνδεση
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

Δείτε επίσης: [`cookies`](#cookies), [`storage`](#storage).

## `visual` {#visual}

Οπτικά στιγμιότυπα μέσω του @wdio/visual-service. Ισχύει για web, native mobile, native desktop.

Το `save` αποθηκεύει μια εικόνα αναφοράς στο .wdio/visual/baseline, το `check` συγκρίνει με αυτήν και εκτυπώνει την απόκλιση, το `accept` μετατρέπει την τελευταία πραγματική εικόνα σε εικόνα αναφοράς, και το `list` εμφανίζει τις ετικέτες. Απαιτεί το @wdio/visual-service στο έργο.

```sh
npx wdio session visual <sub> [tag]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | save \| check \| accept \| list |
| `tag` | όχι | Ετικέτα εικόνας |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--element <value>` | Μόνο αυτό το στοιχείο |
| `--full` | Ολόκληρη σελίδα |
| `--tabbable` | Σελίδα με στοιχεία tab |
| `--threshold <n>` | Επιτρεπόμενη απόκλιση σε ποσοστό (προεπιλογή 0) |
| `--all` | accept: όλες οι ετικέτες |

**Παραδείγματα**

```sh
# Αποθήκευση εικόνας αναφοράς
npx wdio session visual save cart

# Σύγκριση με αυτήν
npx wdio session visual check cart --threshold 0.5

# Αποδοχή μιας σκόπιμης αλλαγής
npx wdio session visual accept cart
```

Δείτε επίσης: [`screenshot`](#screenshot).

## `trace` {#trace}

Καταγραφή κάθε βήματος με screenshots και στιγμιότυπα.

Το `stop` εκτυπώνει τον κατάλογο του trace και μια καταγραφή των βημάτων.

```sh
npx wdio session trace <sub>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | start \| stop |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--screenshots` | Screenshot μετά από κάθε βήμα (χρησιμοποιήστε --no-screenshots για παράλειψη) |
| `--snapshots` | Στιγμιότυπο μετά από κάθε βήμα (χρησιμοποιήστε --no-snapshots για παράλειψη) |

**Παραδείγματα**

```sh
# Έναρξη tracing
npx wdio session trace start

# Διακοπή και εκτύπωση της καταγραφής
npx wdio session trace stop
```

Δείτε επίσης: [`record`](#record), [`history`](#history).

## `record` {#record}

Εγγραφή βίντεο. Ισχύει για web, native mobile.

```sh
npx wdio session record <sub>
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `sub` | ναι | start \| stop |

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--fps <n>` | Καρέ ανά δευτερόλεπτο (προεπιλογή 5) |
| `--path <value>` | Αρχείο εξόδου |

**Παραδείγματα**

```sh
# Έναρξη εγγραφής
npx wdio session record start

# Διακοπή και αποθήκευση του βίντεο
npx wdio session record stop --path checkout.mp4
```

Δείτε επίσης: [`trace`](#trace), [`screenshot`](#screenshot).

## `history` {#history}

Εκτύπωση των καταγεγραμμένων βημάτων.

Κάθε ενέργεια που αλλάζει τη σελίδα καταγράφει τον κώδικα WebdriverIO που εκτέλεσε. Το `export` μετατρέπει αυτό το ιστορικό σε spec.

```sh
npx wdio session history
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--clear` | Εκκαθάριση του ιστορικού |

**Παραδείγματα**

```sh
# Εμφάνιση των βημάτων μέχρι τώρα
npx wdio session history

# Νέα έναρξη της καταγραφής πριν από τα βήματα που θέλετε να κρατήσετε
npx wdio session history --clear
```

Δείτε επίσης: [`export`](#export), [`exec`](#exec).

## `export` {#export}

Δημιουργία spec από το ιστορικό.

Γράφει ένα spec describe/it με τα καταγεγραμμένα βήματα. Τα refs γίνονται σταθεροί selectors και οι helpers γίνονται custom εντολές. Χωρίς --out, το αρχείο αποθηκεύεται στον κατάλογο artifacts. Εκτελέστε το με `wdio run` για να επιβεβαιώσετε ότι περνά.

```sh
npx wdio session export
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--out <value>` | Αρχείο εξόδου |
| `--title <value>` | Τίτλος suite |
| `--page-objects` | Δημιουργία page objects |
| `--framework <mocha\|jasmine>` | Framework (προεπιλογή mocha) |

**Παραδείγματα**

```sh
# Εγγραφή του spec
npx wdio session export --out test/specs/cart.e2e.ts

# Εγγραφή του spec και εκτέλεσή του
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

Δείτε επίσης: [`history`](#history), [`helpers`](#helpers).

## `resume` {#resume}

Συνέχιση ενός τεστ που τέθηκε σε παύση από το wdio run --debug=agent.

Το `wdio run --debug=agent` θέτει σε παύση ένα τεστ που αποτυγχάνει και το εκθέτει ως session debug-`<worker>`. Επιθεωρήστε το με οποιαδήποτε ενέργεια και μετά κάντε resume. Το `close` σε εκείνο το session κάνει αντίθετα το τεστ να αποτύχει.

```sh
npx wdio session resume
```

**Παραδείγματα**

```sh
# Ματιά στο τεστ σε παύση και μετά συνέχισή του
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

Δείτε επίσης: [`close`](#close), [`list`](#list).

## `doctor` {#doctor}

Έλεγχος του περιβάλλοντός σας.

Εκτυπώνει μία γραμμή ανά έλεγχο με μια διόρθωση για κάθε αποτυχία. Τερματίζει με 1 όταν κάποιος έλεγχος αποτύχει.

```sh
npx wdio session doctor [target]
```

**Ορίσματα**

| Όνομα | Απαιτείται | Περιγραφή |
| --- | --- | --- |
| `target` | όχι | Έλεγχος μόνο όσων χρειάζεται αυτός ο στόχος |

**Παραδείγματα**

```sh
# Έλεγχος όλων
npx wdio session doctor

# Έλεγχος όσων χρειάζεται ένα session Android
npx wdio session doctor android
```

Δείτε επίσης: [`open`](#open).

## `skill` {#skill}

Εκτύπωση του agent skill.

```sh
npx wdio session skill
```

**Σημαίες**

| Σημαία | Περιγραφή |
| --- | --- |
| `--install <value>` | Εγγραφή του στο .agents/skills/wdio-session/SKILL.md (ή σε αυτόν τον κατάλογο) |

**Παραδείγματα**

```sh
# Εκτύπωση του skill
npx wdio session skill

# Προσθήκη του σε αυτό το έργο
npx wdio session skill --install .
```