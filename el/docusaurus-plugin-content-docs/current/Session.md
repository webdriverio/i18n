---
id: session
title: wdio session
description: Χειριστείτε ένα πρόγραμμα περιήγησης, μια εφαρμογή για κινητά ή μια εφαρμογή επιφάνειας εργασίας από το shell με σύντομες εντολές wdio session και, στη συνέχεια, εξαγάγετε τα βήματα ως test.
---

Το `wdio session` διατηρεί ενεργό ένα session του WebdriverIO σε πολλές σύντομες εντολές shell. Χρησιμοποιήστε το για να εξερευνήσετε ένα UI, να ελέγξετε μια αλλαγή και να μετατρέψετε τα βήματα που λειτούργησαν σε test. Είναι μέρος του `@wdio/cli` (WebdriverIO v10).

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

Το session ονομάζεται `default`. Περάστε `-s <name>` μόνο όταν χρειάζεστε δύο sessions ταυτόχρονα. Η σελίδα [targets](/docs/session/targets) χειρίζεται ένα Expo guinea pig σε ένα ορατό παράθυρο Chrome και σε ένα παράθυρο Electron, και τα δύο σε μέγεθος επιφάνειας εργασίας. Οι εντολές Android και iOS για την ίδια εφαρμογή βρίσκονται σε εκείνη τη σελίδα.

## Εγκατάσταση

Το `wdio session` είναι μέρος του WebdriverIO CLI. Το `npx wdio` εγκαθιστά το πακέτο χωρίς scope [`wdio`](https://www.npmjs.com/package/wdio) και εκτελεί αυτό το CLI. Δεν εγκαθιστάτε μόνοι σας το `@wdio/session`.

```sh
npx wdio session --help
npx wdio session click --help
```

Το `--help` εμφανίζει τη ροή εργασίας, τις ενέργειες ανά ομάδα, τα καθολικά flags και τους κωδικούς εξόδου. Το `<action> --help` εμφανίζει τα ορίσματα, τα flags, τις πλατφόρμες, τα παραδείγματα και τις σχετικές ενέργειες της συγκεκριμένης ενέργειας. Το ίδιο κείμενο βρίσκεται στη σελίδα [commands](/docs/session-commands). Το agent skill κρατά μόνο τον βασικό βρόχο και παραπέμπει τους agents στο `--help` για τα υπόλοιπα, ώστε να μην παρωχημένο όταν αλλάζει το CLI.

Δημιουργήστε τον σκελετό ενός project με:

```sh
npm init wdio@latest
```

Αποδεχτείτε το "Set up coding agent support" για να γραφτούν το `.agents/skills/wdio-session/SKILL.md`, μια ενότητα στο `AGENTS.md` και μια καταχώριση `.wdio/session/` στο gitignore. Εγκαταστήστε το skill αργότερα με:

```sh
npx wdio session skill --install .
```

Το `npx wdio session doctor` ελέγχει το Node.js, το πρόγραμμα περιήγησης, το Appium, τα SDKs και τα διαπιστευτήρια cloud. Το `doctor <target>` ελέγχει μόνο ό,τι χρειάζεται το συγκεκριμένο target. Η διεργασία τερματίζει με κωδικό 1 όταν αποτύχει κάποιος έλεγχος.

## Άνοιγμα μιας σελίδας και ενέργειες σε αυτή

Ανοίξτε το Chrome σε headless λειτουργία (προσθέστε `--headed` για να εμφανιστεί το παράθυρο). Το `open` εμφανίζει τα διαδραστικά στοιχεία της σελίδας:

```sh
npx wdio session open chrome http://localhost:3000
```

Ένα στοιχείο μοιάζει με `button "Add to cart" [ref=e3]`. Χρησιμοποιήστε αυτό το ref. Κάθε ενέργεια αναφέρει τι άλλαξε στη σελίδα, με refs για τα νέα στοιχεία, οπότε σπάνια χρειάζεστε ξεχωριστό `snapshot`:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

Τα `open firefox`, `open edge` και `open safari` δέχονται το ίδιο URL. Τα Chrome, Firefox και Edge κατεβαίνουν στην πρώτη χρήση αν δεν είναι εγκατεστημένα. Το Safari απαιτεί macOS.

### Android

Τα Android και iOS εκτελούνται μέσω του Appium 3. Το `doctor android` αναφέρει έναν server ή driver που λείπει, μαζί με την εντολή εγκατάστασης.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Εγγενείς εφαρμογές επιφάνειας εργασίας: `open macos --bundle-id com.example.shop` και `open windows --app Root`.

### Electron

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

Τα `open tauri ./my-app` και `open dioxus ./my-app` χρειάζονται τον driver τους στο `PATH`. Σε Linux χωρίς `DISPLAY` ή `WAYLAND_DISPLAY`, εγκαταστήστε το Xvfb ή το weston.

## Παρατήρηση και refs

| Εντολή | Χρησιμοποιήστε τη για |
| --- | --- |
| `snapshot --interactive` | Τα στοιχεία με τα οποία μπορείτε να αλληλεπιδράσετε, το καθένα με ένα ref |
| `snapshot --compact` | Το ίδιο δέντρο χωρίς τα ανώνυμα κενά wrappers |
| `snapshot --urls` | Τις διευθύνσεις κάθε συνδέσμου |
| `find "Add to cart"` | Μια γραμμή από ένα νέο snapshot |
| `diff`, `snapshot --diff` | Τι άλλαξε από το προηγούμενο snapshot |
| `screenshot` | Τη διάταξη. Παραλείψτε το όταν ένα snapshot απαντά στο ερώτημα |
| `pdf` | Ένα PDF της τρέχουσας σελίδας (`pdf report.pdf`). Τα BiDi sessions εκτυπώνουν σε headed και headless λειτουργία |
| `source` | Το HTML της σελίδας ή το εγγενές XML |

Τα refs προέρχονται από το πιο πρόσφατο snapshot. Μετά από πλοήγηση, πάρτε ξανά snapshot. Ένα παλιό ref αποτυγχάνει με `REF_STALE`. Ένα άγνωστο ref αποτυγχάνει με `REF_NOT_FOUND`.

## `exec`

Το `exec` εκτελεί κώδικα WebdriverIO. Χρησιμοποιείτε πάντα `await` στις εντολές. Το `$` επιστρέφει ένα στοιχείο και προκαλεί σφάλμα όταν αυτό λείπει. Δεν υπάρχει sync mode ούτε `browser.element`.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Βάλτε assertions στο `exec` με το `expect-webdriverio`. Χρησιμοποιήστε το `visual check <tag>` (απαιτεί το `@wdio/visual-service`) όταν το ερώτημα είναι πώς φαίνεται η οθόνη.

## Εξαγωγή

Το `export` γράφει ένα spec από τα καταγεγραμμένα βήματα. Τα refs αντικαθίστανται με σταθερούς selectors.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

Τα `open firefox`, `open edge` και `open safari` δέχονται το ίδιο URL. Τα υπόλοιπα targets, τα snapshots, το `exec`, η εξαγωγή και μια παυμένη εκτέλεση test βρίσκονται σε ξεχωριστές σελίδες αυτής της ενότητας.

## Αυτή η ενότητα

| Σελίδα | Χρησιμοποιήστε τη για |
| --- | --- |
| [Targets](/docs/session/targets) | Προγράμματα περιήγησης, Android, iOS, επιφάνεια εργασίας, Electron, Tauri, Dioxus και συσκευές cloud, συμπεριλαμβανομένης της demo εφαρμογής σε Chrome, Android και Electron |
| [Snapshots και refs](/docs/session/snapshots) | Τι υπάρχει στην οθόνη και τα refs στα οποία κάνετε κλικ |
| [Εκτέλεση κώδικα](/docs/session/exec) | `exec`, assertions και οπτικοί έλεγχοι |
| [Εξαγωγή test](/docs/session/export) | Specs, page objects και `.wdio/helpers` |
| [Debug ενός test](/docs/session/debug) | `wdio run --debug=agent` και `wdio repl --session` |
| [Εντολές](/docs/session-commands) | Κάθε ενέργεια και flag |

## Αντιμετώπιση προβλημάτων

| Μήνυμα | Τι να κάνετε |
| --- | --- |
| `SESSION_EXISTS` | Το όνομα εκτελείται ήδη. Χρησιμοποιήστε `-s` με άλλο όνομα ή `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | Εκτελέστε ξανά `snapshot` και χρησιμοποιήστε ένα ref από εκείνη την έξοδο. |
| `NOT_EDITABLE` | Το target του `fill` δεν είναι επεξεργάσιμο πεδίο και δεν περιέχει ένα μοναδικό επεξεργάσιμο πεδίο (ή πίσω από `aria-controls`/`aria-owns`/label). Εκτελέστε `snapshot --scope <target>` και συμπληρώστε το ref του πεδίου. |
| `MISSING_DEPENDENCY` | Εγκαταστήστε το πακέτο που αναφέρεται στο σφάλμα ή εκτελέστε `wdio session doctor <target>`. |
| `MISSING_APPIUM_DRIVER` | Εκτελέστε τη γραμμή `npx appium driver install …` από το σφάλμα. |
| `MISSING_CREDENTIALS` | Κάντε export τις μεταβλητές που αναφέρονται. Το doctor δεν εμφανίζει ποτέ τις τιμές τους. |
| `Session closed from wdio session` | Το debug session έκλεισε. Κάντε resume αντί για close όταν το test πρέπει να συνεχίσει. |

Κωδικοί εξόδου: 0 επιτυχία, 1 η ενέργεια απέτυχε, 2 λανθασμένη χρήση, 3 λείπει εξάρτηση ή διαπιστευτήρια, 4 δεν υπάρχει session με αυτό το όνομα.

## Επόμενα βήματα

- [Targets](/docs/session/targets) — ανοίξτε ένα πρόγραμμα περιήγησης, μια εφαρμογή Android ή iOS ή ένα παράθυρο Electron
- [WebdriverIO για Coding Agents](/docs/ai-agents) — skill, τεκμηρίωση και κανόνες project
- [Εντολές wdio session](/docs/session-commands) — κάθε ενέργεια και flag