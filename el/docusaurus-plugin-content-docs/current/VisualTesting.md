---
id: visual-testing
title: Οπτικός Έλεγχος
description: "Συγκρίνετε στιγμιότυπα οθονών, στοιχείων ή ολόκληρων σελίδων με εικόνες αναφοράς μέσω του @wdio/visual-service, με οδηγίες εγκατάστασης και χρήσης."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Τι μπορεί να κάνει; {#what-can-it-do}

Το WebdriverIO παρέχει συγκρίσεις εικόνων σε οθόνες, στοιχεία ή ολόκληρη σελίδα για

-   🖥️ Browsers υπολογιστή (Chrome / Firefox / Safari / Microsoft Edge)
-   📱 Browsers κινητών / tablet (Chrome σε Android emulators / Safari σε iOS Simulators / Simulators / πραγματικές συσκευές) μέσω Appium
-   📱 Native Apps (Android emulators / iOS Simulators / πραγματικές συσκευές) μέσω Appium (🌟 **ΝΕΟ** 🌟)
-   📳 Hybrid apps μέσω Appium

μέσω του [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service), το οποίο είναι ένα ελαφρύ service του WebdriverIO.

Αυτό σας επιτρέπει να:

-   αποθηκεύετε ή να συγκρίνετε **οθόνες/στοιχεία/ολόκληρες σελίδες** με μια εικόνα αναφοράς (baseline)
-   **δημιουργείτε αυτόματα μια baseline** όταν δεν υπάρχει
-   **αποκλείετε προσαρμοσμένες περιοχές** και ακόμη να **εξαιρείτε αυτόματα** τη γραμμή κατάστασης ή/και τις γραμμές εργαλείων (μόνο σε κινητά) κατά τη σύγκριση
-   αυξάνετε τις διαστάσεις των στιγμιότυπων στοιχείων
-   **αποκρύπτετε κείμενο** κατά τη σύγκριση ιστοσελίδων ώστε να:
    -   **βελτιώσετε τη σταθερότητα** και να αποφύγετε την αστάθεια λόγω απόδοσης γραμματοσειρών
    -   εστιάσετε μόνο στη **διάταξη (layout)** μιας ιστοσελίδας
-   χρησιμοποιείτε **διαφορετικές μεθόδους σύγκρισης** και ένα σύνολο **επιπλέον matchers** για πιο ευανάγνωστα τεστ
-   επαληθεύετε πώς η ιστοσελίδα σας θα **υποστηρίζει την πλοήγηση με το πλήκτρο Tab του πληκτρολογίου)**, δείτε επίσης [Πλοήγηση με Tab σε μια ιστοσελίδα](#tabbing-through-a-website)
-   και πολλά άλλα, δείτε τις επιλογές του [service](./visual-testing/service-options) και των [μεθόδων](./visual-testing/method-options)

Το service είναι ένα ελαφρύ module για την ανάκτηση των απαραίτητων δεδομένων και στιγμιότυπων για όλους τους browsers/συσκευές. Η δύναμη της σύγκρισης προέρχεται από το [Pixelmatch](https://github.com/mapbox/pixelmatch), μια γρήγορη και ακριβή βιβλιοθήκη αντιληπτικής σύγκρισης εικόνων. Από την v11, μετρά τις διαφορές χρωμάτων στον χρωματικό χώρο OKLab με την απόσταση HyAB (pixelmatch 8), η οποία είναι πιο κοντά στον τρόπο που οι άνθρωποι αντιλαμβάνονται τα χρώματα. Οι εικόνες επεξεργάζονται με το [fast-png](https://github.com/image-js/fast-png), έναν PNG codec χωρίς native εξαρτήσεις.

:::info ΣΗΜΕΙΩΣΗ Για Native/Hybrid Apps
Οι μέθοδοι `saveScreen`, `saveElement`, `checkScreen`, `checkElement` και οι matchers `toMatchScreenSnapshot` και `toMatchElementSnapshot` μπορούν να χρησιμοποιηθούν για Native Apps/Context.

Χρησιμοποιήστε την ιδιότητα `isHybridApp:true` στις ρυθμίσεις του service όταν θέλετε να το χρησιμοποιήσετε για Hybrid Apps.
:::

:::caution Αναβάθμιση από την v10;

Το `@wdio/visual-service` **v11** υποστηρίζει μόνο το **WebdriverIO v10** (και Node.js 22.23.4+, 24.22.1+ ή 26.12.1+). Με το WebdriverIO v9, παραμείνετε στο `@wdio/visual-service@10`.

Η v11 συγκρίνει χρώματα με το pixelmatch 8 (χρωματικός χώρος OKLab, απόσταση HyAB) αντί για YIQ. Η κλίμακα του threshold και τα presets `ignore*` δεν άλλαξαν, αλλά **τα ποσοστά απόκλισης μπορεί να διαφέρουν ελαφρώς** από την v10 για τις ίδιες εικόνες. Ο κώδικας των τεστ σας δεν χρειάζεται να αλλάξει. Αν ένας έλεγχος εξαρτάται από ένα ακριβές ποσοστό απόκλισης ή μια αυστηρή ανοχή, ελέγξτε τον ξανά μετά την αναβάθμιση.

Ορισμένες διορθώσεις στην v11 μπορεί επίσης να αλλάξουν μια baseline μία φορά:

-   **Στιγμιότυπα μεγάλων στοιχείων σε iOS:** για ένα στοιχείο που δεν βρίσκεται πλήρως μέσα στο viewport, η εικόνα είχε το μέγεθος ολόκληρου του στοιχείου, αλλά το τμήμα εκτός viewport ήταν μαύρο ([appium/appium#22939](https://github.com/appium/appium/issues/22939)). Η εικόνα πλέον περιέχει μόνο το ορατό τμήμα του στοιχείου, όπως στο Android.
-   **Στιγμιότυπα στοιχείων με `biDiOrigin: 'viewport'`:** σε μια συνεδρία WebDriver BiDi, το στιγμιότυπο πλέον περικόπτει το ίδιο το στοιχείο, ακόμη και όταν η σελίδα έχει γίνει scroll.
-   **Επαναφορά scroll:** οι έλεγχοι στοιχείων (με `autoElementScroll`) και οι έλεγχοι ολόκληρης σελίδας πλέον επαναφέρουν τη σελίδα στη θέση όπου βρισκόταν. Ένας έλεγχος viewport που εκτελείται αμέσως μετά από αυτούς μπορεί να δώσει διαφορετική εικόνα.

Δείτε τον [οδηγό μετάβασης στην v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md) για όλες τις αλλαγές.

:::

:::caution Αναβάθμιση από την v9 (ή παλαιότερη);

Το `@wdio/visual-service` **v10** άλλαξε τη μηχανή σύγκρισης από **ResembleJS** σε **[Pixelmatch](https://github.com/mapbox/pixelmatch)**. Το Pixelmatch χρησιμοποιεί ένα αντιληπτικό (YIQ) χρωματικό μοντέλο αντί για raw RGB, οπότε τα ποσοστά απόκλισης θα διαφέρουν από την v9. Αυτό σημαίνει:

-   **Ο κώδικας των τεστ σας δεν χρειάζεται να αλλάξει.** Όλα τα ονόματα μεθόδων, τα ονόματα επιλογών και οι matchers είναι ίδια.
-   **Οι εικόνες baseline σας μπορεί να χρειαστούν ενημέρωση.** Μετά την αναβάθμιση, εκτελέστε τη σουίτα τεστ σας και ελέγξτε τυχόν οπτικές διαφορές. Μπορείτε να ενημερώσετε μεμονωμένες baselines που αποτυγχάνουν με το `--update-visual-baseline`, ή να διαγράψετε ολόκληρο τον φάκελο baseline και να αφήσετε το `autoSaveBaseline` να τον δημιουργήσει από την αρχή. Δείτε τις [Συχνές Ερωτήσεις](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline) για λεπτομέρειες.

:::

## Εγκατάσταση {#installation}

Ο ευκολότερος τρόπος είναι να διατηρήσετε το `@wdio/visual-service` ως dev-dependency στο `package.json` σας, μέσω:

```sh
npm install --save-dev @wdio/visual-service
```

Αυτό εγκαθιστά την v11, η οποία απαιτεί WebdriverIO v10. Για ένα έργο με WebdriverIO v9, εγκαταστήστε την v10 του service:

```sh
npm install --save-dev @wdio/visual-service@10
```

## Χρήση {#usage}

Το `@wdio/visual-service` μπορεί να χρησιμοποιηθεί ως ένα κανονικό service. Μπορείτε να το ρυθμίσετε στο αρχείο διαμόρφωσής σας ως εξής:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // Ορισμένες επιλογές, δείτε την τεκμηρίωση για περισσότερες
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... περισσότερες επιλογές
            },
        ],
    ],
    // ...
};
```

Περισσότερες επιλογές του service μπορείτε να βρείτε [εδώ](/docs/visual-testing/service-options).

Μόλις ρυθμιστεί στη διαμόρφωση του WebdriverIO, μπορείτε να προχωρήσετε στην προσθήκη οπτικών assertions στα [τεστ σας](/docs/visual-testing/writing-tests).

### Capabilities {#capabilities}
Για να χρησιμοποιήσετε το module Οπτικού Ελέγχου, **δεν χρειάζεται να προσθέσετε επιπλέον επιλογές στα capabilities σας**. Ωστόσο, σε ορισμένες περιπτώσεις, μπορεί να θέλετε να προσθέσετε επιπλέον μεταδεδομένα στα οπτικά σας τεστ, όπως ένα `logName`.

Το `logName` σας επιτρέπει να αναθέσετε ένα προσαρμοσμένο όνομα σε κάθε capability, το οποίο μπορεί στη συνέχεια να συμπεριληφθεί στα ονόματα αρχείων των εικόνων. Αυτό είναι ιδιαίτερα χρήσιμο για τη διάκριση στιγμιότυπων που λήφθηκαν σε διαφορετικούς browsers, συσκευές ή διαμορφώσεις.

Για να το ενεργοποιήσετε, μπορείτε να ορίσετε το `logName` στην ενότητα `capabilities` και να βεβαιωθείτε ότι η επιλογή `formatImageName` στο service Οπτικού Ελέγχου αναφέρεται σε αυτό. Δείτε πώς μπορείτε να το ρυθμίσετε:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    capabilities: [
        {
            browserName: 'chrome',
            'wdio-ics:options': {
                logName: 'chrome-mac-15', // Προσαρμοσμένο όνομα log για το Chrome
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Προσαρμοσμένο όνομα log για το Firefox
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // Ορισμένες επιλογές, δείτε την τεκμηρίωση για περισσότερες
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // Η παρακάτω μορφή θα χρησιμοποιήσει το `logName` από τα capabilities
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... περισσότερες επιλογές
            },
        ],
    ],
    // ...
};
```

#### Πώς λειτουργεί {#how-it-works}
1. Ρύθμιση του `logName`:

    - Στην ενότητα `capabilities`, αναθέστε ένα μοναδικό `logName` σε κάθε browser ή συσκευή. Για παράδειγμα, το `chrome-mac-15` προσδιορίζει τεστ που εκτελούνται στο Chrome σε macOS έκδοση 15.

2. Προσαρμοσμένη Ονομασία Εικόνων:

    - Η επιλογή `formatImageName` ενσωματώνει το `logName` στα ονόματα αρχείων των στιγμιότυπων. Για παράδειγμα, αν το `tag` είναι homepage και η ανάλυση είναι `1920x1080`, το όνομα αρχείου που προκύπτει μπορεί να μοιάζει έτσι:

        `homepage-chrome-mac-15-1920x1080.png`

3. Πλεονεκτήματα της Προσαρμοσμένης Ονομασίας:

    - Η διάκριση μεταξύ στιγμιότυπων από διαφορετικούς browsers ή συσκευές γίνεται πολύ ευκολότερη, ειδικά κατά τη διαχείριση baselines και την αποσφαλμάτωση αποκλίσεων.

4. Σημείωση για τις Προεπιλογές:

    -Αν το `logName` δεν έχει οριστεί στα capabilities, η επιλογή `formatImageName` θα το εμφανίσει ως κενή συμβολοσειρά στα ονόματα αρχείων (`homepage--15-1920x1080.png`)

### WebdriverIO multi-remote {#webdriverio-multi-remote}

Υποστηρίζουμε επίσης το [multi-remote](https://webdriver.io/docs/multiremote/). Για να λειτουργήσει σωστά, βεβαιωθείτε ότι προσθέτετε το `wdio-ics:options` στα
capabilities σας όπως βλέπετε παρακάτω. Αυτό θα διασφαλίσει ότι κάθε στιγμιότυπο θα έχει το δικό του μοναδικό όνομα.

Η [συγγραφή των τεστ σας](/docs/visual-testing/writing-tests) δεν θα διαφέρει σε σύγκριση με τη χρήση του [testrunner](https://webdriver.io/docs/testrunner)

```js
// wdio.conf.js
export const config = {
    capabilities: {
        chromeBrowserOne: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // ΑΥΤΟ!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-one",
                },
            },
        },
        chromeBrowserTwo: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // ΑΥΤΟ!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### Προγραμματιστική Εκτέλεση {#running-programmatically}

Ακολουθεί ένα ελάχιστο παράδειγμα χρήσης του `@wdio/visual-service` μέσω των επιλογών `remote`:

```js
import { remote } from "webdriverio";
import VisualService from "@wdio/visual-service";

let visualService = new VisualService({
    autoSaveBaseline: true,
});

const browser = await remote({
    logLevel: "silent",
    capabilities: {
        browserName: "chrome",
    },
});

// "Εκκίνηση" του service για την προσθήκη των προσαρμοσμένων εντολών στο `browser`
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// ή χρησιμοποιήστε αυτό ΜΟΝΟ για αποθήκευση στιγμιότυπου
await browser.saveFullPageScreen("examplePaged", {});

// ή χρησιμοποιήστε αυτό για επικύρωση. Οι δύο μέθοδοι δεν χρειάζεται να συνδυαστούν, δείτε τις Συχνές Ερωτήσεις
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### Πλοήγηση με Tab σε μια ιστοσελίδα {#tabbing-through-a-website}

Μπορείτε να ελέγξετε αν μια ιστοσελίδα είναι προσβάσιμη χρησιμοποιώντας το πλήκτρο <kbd>TAB</kbd> του πληκτρολογίου. Ο έλεγχος αυτού του τμήματος της προσβασιμότητας ήταν πάντα μια χρονοβόρα (χειροκίνητη) εργασία και αρκετά δύσκολο να γίνει μέσω αυτοματοποίησης.
Με τις μεθόδους `saveTabbablePage` και `checkTabbablePage`, μπορείτε πλέον να σχεδιάσετε γραμμές και κουκκίδες στην ιστοσελίδα σας για να επαληθεύσετε τη σειρά πλοήγησης με Tab.

Έχετε υπόψη ότι αυτό είναι χρήσιμο μόνο για browsers υπολογιστή και **ΟΧΙ\*\*** για κινητές συσκευές. Όλοι οι browsers υπολογιστή υποστηρίζουν αυτή τη λειτουργία.

:::note

Η δουλειά είναι εμπνευσμένη από την ανάρτηση ιστολογίου του [Viv Richards](https://github.com/vivrichards600) με τίτλο ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript).

Ο τρόπος επιλογής των στοιχείων που είναι προσβάσιμα με Tab βασίζεται στο module [tabbable](https://github.com/davidtheclark/tabbable). Αν υπάρχουν προβλήματα σχετικά με την πλοήγηση με Tab, ελέγξτε το [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md) και ειδικά την ενότητα [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details.

:::

#### Πώς λειτουργεί {#how-does-it-work}

Και οι δύο μέθοδοι θα δημιουργήσουν ένα στοιχείο `canvas` στην ιστοσελίδα σας και θα σχεδιάσουν γραμμές και κουκκίδες για να σας δείξουν πού θα πήγαινε το TAB αν το χρησιμοποιούσε ένας τελικός χρήστης. Στη συνέχεια, θα δημιουργήσουν ένα στιγμιότυπο ολόκληρης σελίδας για να σας δώσουν μια καλή επισκόπηση της ροής.

:::important

**Χρησιμοποιήστε το `saveTabbablePage` μόνο όταν χρειάζεται να δημιουργήσετε ένα στιγμιότυπο και ΔΕΝ θέλετε να το συγκρίνετε **με μια **εικόνα baseline**.\*\*\*\*

:::

Όταν θέλετε να συγκρίνετε τη ροή πλοήγησης με Tab με μια baseline, μπορείτε να χρησιμοποιήσετε τη μέθοδο `checkTabbablePage`. **ΔΕΝ** χρειάζεται να χρησιμοποιήσετε τις δύο μεθόδους μαζί. Αν έχει ήδη δημιουργηθεί μια εικόνα baseline, κάτι που μπορεί να γίνει αυτόματα παρέχοντας `autoSaveBaseline: true` κατά την αρχικοποίηση του service,
το `checkTabbablePage` θα δημιουργήσει πρώτα την _πραγματική_ εικόνα και στη συνέχεια θα τη συγκρίνει με τη baseline.

##### Επιλογές {#options}

Και οι δύο μέθοδοι χρησιμοποιούν τις ίδιες επιλογές με το `saveFullPageScreen` ή το `compareFullPageScreen`.

#### Παράδειγμα {#example}

Αυτό είναι ένα παράδειγμα του πώς λειτουργεί η πλοήγηση με Tab στην [ιστοσελίδα-πειραματόζωο](https://guinea-pig.webdriver.io/image-compare.html) μας:

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### Αυτόματη ενημέρωση αποτυχημένων Οπτικών Στιγμιότυπων {#automatically-update-failed-visual-snapshots}

Ενημερώστε τις εικόνες baseline μέσω της γραμμής εντολών προσθέτοντας το όρισμα `--update-visual-baseline`. Αυτό θα

-   αντιγράψει αυτόματα το πραγματικό στιγμιότυπο που λήφθηκε και θα το τοποθετήσει στον φάκελο baseline
-   αν υπάρχουν διαφορές, θα αφήσει το τεστ να περάσει επειδή η baseline έχει ενημερωθεί

**Χρήση:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

Όταν εκτελείτε σε λειτουργία logs info/debug, θα δείτε να προστίθενται τα ακόλουθα logs

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Υποστήριξη Typescript {#typescript-support}

Αυτό το module περιλαμβάνει υποστήριξη TypeScript, επιτρέποντάς σας να επωφεληθείτε από αυτόματη συμπλήρωση, ασφάλεια τύπων και βελτιωμένη εμπειρία προγραμματιστή κατά τη χρήση του service Οπτικού Ελέγχου.

### Βήμα 1: Προσθήκη Ορισμών Τύπων {#step-1-add-type-definitions}
Για να διασφαλίσετε ότι το TypeScript αναγνωρίζει τους τύπους του module, προσθέστε την ακόλουθη καταχώρηση στο πεδίο types του tsconfig.json σας:

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### Βήμα 2: Ενεργοποίηση Ασφάλειας Τύπων για τις Επιλογές του Service {#step-2-enable-type-safety-for-service-options}
Για να επιβάλετε έλεγχο τύπων στις επιλογές του service, ενημερώστε τη διαμόρφωση του WebdriverIO:

```ts
// wdio.conf.ts
import { join } from 'node:path';
// Εισαγωγή του ορισμού τύπου
import type { VisualServiceOptions } from '@wdio/visual-service';

export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // Επιλογές του service
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // Διασφαλίζει την ασφάλεια τύπων
        ],
    ],
    // ...
};
```

## Απαιτήσεις Συστήματος {#system-requirements}

### Έκδοση 10 και νεότερες (τρέχουσα) {#version-10-and-up-current}

Για την έκδοση 10 και νεότερες, αυτό το module δεν έχει επιπλέον εξαρτήσεις συστήματος πέρα από τις γενικές [απαιτήσεις του έργου](/docs/gettingstarted#system-requirements). Χρησιμοποιεί το [Pixelmatch](https://github.com/mapbox/pixelmatch) για αντιληπτική σύγκριση εικόνων και το [fast-png](https://github.com/image-js/fast-png) για κωδικοποίηση/αποκωδικοποίηση εικόνων. Και τα δύο είναι γραμμένα εξ ολοκλήρου σε JavaScript χωρίς native εξαρτήσεις.

Η έκδοση 11 απαιτεί WebdriverIO v10 και Node.js 22.23.4+, 24.22.1+ ή 26.12.1+. Η έκδοση 10 λειτουργεί με WebdriverIO v9 (9.29.1 ή νεότερη) και v10.

### Έκδοση 5 έως 9 (παλαιότερες) {#version-5-to-9-legacy}

Οι εκδόσεις 5 έως 9 χρησιμοποιούσαν το [Jimp](https://github.com/jimp-dev/jimp), μια βιβλιοθήκη επεξεργασίας εικόνων για Node γραμμένη εξ ολοκλήρου σε JavaScript, χωρίς native εξαρτήσεις. Δεν απαιτούνταν επιπλέον εξαρτήσεις συστήματος.

### Έκδοση 4 και Παλαιότερες {#version-4-and-lower}

Για την έκδοση 4 και παλαιότερες, αυτό το module βασίζεται στο [Canvas](https://github.com/Automattic/node-canvas), μια υλοποίηση canvas για Node.js. Το Canvas εξαρτάται από το [Cairo](https://cairographics.org/).

#### Λεπτομέρειες Εγκατάστασης {#installation-details}

Από προεπιλογή, binaries για macOS, Linux και Windows θα κατεβούν κατά την εκτέλεση του `npm install` του έργου σας. Αν δεν έχετε υποστηριζόμενο λειτουργικό σύστημα ή αρχιτεκτονική επεξεργαστή, το module θα γίνει compile στο σύστημά σας. Αυτό απαιτεί αρκετές εξαρτήσεις, συμπεριλαμβανομένων των Cairo και Pango.

Για λεπτομερείς πληροφορίες εγκατάστασης, δείτε το [wiki του node-canvas](https://github.com/Automattic/node-canvas/wiki/_pages). Παρακάτω υπάρχουν οδηγίες εγκατάστασης μίας γραμμής για συνήθη λειτουργικά συστήματα. Σημειώστε ότι τα `libgif/giflib`, `librsvg` και `libjpeg` είναι προαιρετικά και χρειάζονται μόνο για υποστήριξη GIF, SVG και JPEG, αντίστοιχα. Απαιτείται Cairo v1.10.0 ή νεότερη.

<Tabs
defaultValue="osx"
values={[
{label: 'OS', value: 'osx'},
{label: 'Ubuntu', value: 'ubuntu'},
{label: 'Fedora', value: 'fedora'},
{label: 'Solaris', value: 'solaris'},
{label: 'OpenBSD', value: 'openbsd'},
{label: 'Window', value: 'windows'},
{label: 'Others', value: 'others'},
]}

> <TabItem value="osx">

     Χρησιμοποιώντας το [Homebrew](https://brew.sh/):

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+:** Αν αναβαθμίσατε πρόσφατα σε Mac OS X v10.11+ και αντιμετωπίζετε προβλήματα κατά το compile, εκτελέστε την ακόλουθη εντολή: `xcode-select --install`. Διαβάστε περισσότερα για το πρόβλημα [στο Stack Overflow](http://stackoverflow.com/a/32929012/148072).
    Αν έχετε εγκατεστημένο Xcode 10.0 ή νεότερο, για build από τον πηγαίο κώδικα χρειάζεστε NPM 6.4.1 ή νεότερο.

</TabItem>
<TabItem value="ubuntu">

    ```sh
    sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
    ```

</TabItem>
<TabItem value="fedora">

    ```sh
    sudo yum install gcc-c++ cairo-devel pango-devel libjpeg-turbo-devel giflib-devel
    ```

</TabItem>
<TabItem value="solaris">

    ```sh
    pkgin install cairo pango pkg-config xproto renderproto kbproto xextproto
    ```

</TabItem>
<TabItem value="openbsd">

    ```sh
    doas pkg_add cairo pango png jpeg giflib
    ```

</TabItem>
<TabItem value="windows">

    Δείτε το [wiki](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)

</TabItem>
<TabItem value="others">

    Δείτε το [wiki](https://github.com/Automattic/node-canvas/wiki)

</TabItem>
</Tabs>