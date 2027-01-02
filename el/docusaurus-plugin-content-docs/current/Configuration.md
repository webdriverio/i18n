---
id: configuration
title: Διαμόρφωση
description: "Αναζητήστε κάθε επιλογή διαμόρφωσης για το WebDriver, το αυτόνομο WebdriverIO και το WDIO testrunner, συμπεριλαμβανομένων όλων των hooks του testrunner."
---

Ανάλογα με τον [τύπο εγκατάστασης](/docs/setuptypes) (π.χ. χρήση των ακατέργαστων protocol bindings, του WebdriverIO ως αυτόνομου πακέτου ή του WDIO testrunner), υπάρχει διαφορετικό σύνολο διαθέσιμων επιλογών για τον έλεγχο του περιβάλλοντος.

## Επιλογές WebDriver {#webdriver-options}

Οι ακόλουθες επιλογές ορίζονται όταν χρησιμοποιείτε το πακέτο πρωτοκόλλου [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Πρωτόκολλο που χρησιμοποιείται για την επικοινωνία με τον driver server.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Ο host του driver server σας.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Η θύρα στην οποία βρίσκεται ο driver server σας.

</Option>

### path {#path}

<Option type="String" default="/">

Διαδρομή προς το endpoint του driver server.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Παράμετροι ερωτήματος (query parameters) που μεταβιβάζονται στον driver server.

</Option>

### user {#user}

<Option type="String" default="undefined">

Το όνομα χρήστη της cloud υπηρεσίας σας (λειτουργεί μόνο για λογαριασμούς [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) ή [TestMu AI](https://www.testmuai.com/)). Αν οριστεί, το WebdriverIO θα ρυθμίσει αυτόματα τις επιλογές σύνδεσης για εσάς. Αν δεν χρησιμοποιείτε πάροχο cloud, μπορεί να χρησιμοποιηθεί για την πιστοποίηση οποιουδήποτε άλλου WebDriver backend.

</Option>

### key {#key}

<Option type="String" default="undefined">

Το κλειδί πρόσβασης ή το μυστικό κλειδί της cloud υπηρεσίας σας (λειτουργεί μόνο για λογαριασμούς [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) ή [TestMu AI](https://www.testmuai.com/)). Αν οριστεί, το WebdriverIO θα ρυθμίσει αυτόματα τις επιλογές σύνδεσης για εσάς. Αν δεν χρησιμοποιείτε πάροχο cloud, μπορεί να χρησιμοποιηθεί για την πιστοποίηση οποιουδήποτε άλλου WebDriver backend.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Ορίζει τα capabilities που θέλετε να εκτελέσετε στη συνεδρία WebDriver σας. Δείτε το [Πρωτόκολλο WebDriver](https://w3c.github.io/webdriver/#capabilities) για περισσότερες λεπτομέρειες.

Εκτός από τα capabilities που βασίζονται στο WebDriver, μπορείτε να εφαρμόσετε επιλογές ειδικές για τον browser και τον πάροχο, οι οποίες επιτρέπουν βαθύτερη διαμόρφωση του απομακρυσμένου browser ή της συσκευής. Αυτές τεκμηριώνονται στην αντίστοιχη τεκμηρίωση του κάθε παρόχου, π.χ.:

- `goog:chromeOptions`: για [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: για [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: για [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: για [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: για [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: για [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Επιπλέον, ένα χρήσιμο εργαλείο είναι ο [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) της Sauce Labs, ο οποίος σας βοηθά να δημιουργήσετε αυτό το αντικείμενο επιλέγοντας με κλικ τα επιθυμητά capabilities.

</Option>
**Παράδειγμα:**

```js
{
    browserName: 'chrome', // επιλογές: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // έκδοση browser
    platformName: 'Windows 10' // πλατφόρμα λειτουργικού συστήματος
}
```

Αν εκτελείτε web ή native tests σε κινητές συσκευές, τα `capabilities` διαφέρουν από το πρωτόκολλο WebDriver. Δείτε την [Τεκμηρίωση του Appium](https://appium.io/docs/en/latest/guides/caps/) για περισσότερες λεπτομέρειες.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Επίπεδο λεπτομέρειας της καταγραφής (logging).

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Κατάλογος για την αποθήκευση όλων των αρχείων καταγραφής του testrunner (συμπεριλαμβανομένων των logs των reporters και των logs του `wdio`). Αν δεν οριστεί, όλα τα logs μεταδίδονται στο `stdout`. Επειδή οι περισσότεροι reporters είναι φτιαγμένοι να καταγράφουν στο `stdout`, συνιστάται να χρησιμοποιείτε αυτή την επιλογή μόνο για συγκεκριμένους reporters, όπου έχει περισσότερο νόημα η αναφορά να γράφεται σε αρχείο (όπως για παράδειγμα ο reporter `junit`).

Κατά την εκτέλεση σε αυτόνομη λειτουργία (standalone), το μόνο log που παράγεται από το WebdriverIO είναι το log του `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Χρονικό όριο για οποιοδήποτε αίτημα WebDriver προς έναν driver ή grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Μέγιστος αριθμός επαναλήψεων αιτημάτων προς τον WebDriver server. Επαναλαμβάνονται οι αποτυχίες δικτύου, οι κωδικοί κατάστασης HTTP που επιδέχονται επανάληψη και το `unknown error`. Τα περισσότερα σωστά διαμορφωμένα σφάλματα W3C, όπως `session not created` ή `timeout`, δεν επαναλαμβάνονται.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Χρονικό όριο (σε ms) για να λάβει μια εντολή WebDriver Bidi απάντηση από τον browser. Αυξήστε το αν εκτελείτε εντολές, π.χ. [`execute`](/docs/api/browser/execute), που εύλογα χρειάζονται περισσότερο χρόνο από τον προεπιλεγμένο για να ολοκληρωθούν, διαφορετικά το WebdriverIO σταματά να περιμένει πριν τελειώσει ο browser.

Η `execute` σταματά επίσης στο χρονικό όριο `script` της συνεδρίας (30 δευτερόλεπτα από προεπιλογή, δείτε [`setTimeout`](/docs/api/browser/setTimeout)). Για χρονικό όριο `script` μεγαλύτερο από το `bidiResponseTimeout`, αυξήστε και τα δύο.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Χρονικό όριο (σε ms) για να αποδεχτεί ο browser τη σύνδεση WebDriver Bidi. Μετά από αυτό, η συνεδρία συνεχίζει με το WebDriver Classic, και οι εντολές που υποστηρίζονται μόνο από το Bidi, όπως η [`mock`](/docs/api/browser/mock), αποτυγχάνουν. Αυξήστε το αν ένας browser που είναι απασχολημένος κατά την εκκίνηση, π.χ. αρκετοί browsers που ξεκινούν ταυτόχρονα σε έναν CI runner, αποδέχεται τη σύνδεση με καθυστέρηση. Το ίδιο χρονικό όριο περιορίζει και τον έλεγχο του WebDriver Bidi server σε μια συνεδρία browser του Appium: όταν ο server δεν απαντά, η συνεδρία συνεχίζει με το WebDriver Classic και καταγράφει μια προειδοποίηση.

Αυτή η επιλογή ισχύει για συνεδρίες σε Node.js. Σε browser, για παράδειγμα με τον [browser runner](/docs/runner#browser-runner), η σύνδεση περιμένει μέχρι να ανοίξει ή να αποτύχει.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Σας επιτρέπει να χρησιμοποιήσετε έναν προσαρμοσμένο` http`/`https`/`http2` [agent](https://www.npmjs.com/package/got#agent) για την αποστολή αιτημάτων.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Καθορίστε προσαρμοσμένα `headers` που θα περνούν σε κάθε αίτημα WebDriver. Αν το Selenium Grid σας απαιτεί Basic Authentication, συνιστούμε να περάσετε ένα header `Authorization` μέσω αυτής της επιλογής για να πιστοποιήσετε τα αιτήματα WebDriver σας, π.χ.:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Ανάγνωση του ονόματος χρήστη και του κωδικού από μεταβλητές περιβάλλοντος
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Συνδυασμός ονόματος χρήστη και κωδικού με διαχωριστικό άνω και κάτω τελεία
const credentials = `${username}:${password}`;
// Κωδικοποίηση των διαπιστευτηρίων με Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Συνάρτηση που παρεμβάλλεται στις [επιλογές αιτήματος HTTP](https://github.com/sindresorhus/got#options) πριν γίνει ένα αίτημα WebDriver

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Συνάρτηση που παρεμβάλλεται στα αντικείμενα απόκρισης HTTP αφού φτάσει μια απόκριση WebDriver. Στη συνάρτηση περνά το αρχικό αντικείμενο απόκρισης ως πρώτο όρισμα και τα αντίστοιχα `RequestOptions` ως δεύτερο όρισμα.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Αν απαιτείται το πιστοποιητικό SSL να είναι έγκυρο ή όχι.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Αν θα ενεργοποιηθεί η [λειτουργία άμεσης σύνδεσης του Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
Δεν κάνει τίποτα αν η απόκριση δεν περιείχε τα κατάλληλα κλειδιά ενώ η σημαία είναι ενεργοποιημένη.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Η διαδρομή προς τη ρίζα του καταλόγου cache. Αυτός ο κατάλογος χρησιμοποιείται για την αποθήκευση όλων των drivers που κατεβαίνουν κατά την προσπάθεια εκκίνησης μιας συνεδρίας.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Για πιο ασφαλή καταγραφή, οι κανονικές εκφράσεις που ορίζονται με το `maskingPatterns` μπορούν να αποκρύψουν ευαίσθητες πληροφορίες από το log.
 - Η μορφή του string είναι μια κανονική έκφραση με ή χωρίς flags (π.χ. `/.../i`), διαχωρισμένη με κόμματα για πολλαπλές κανονικές εκφράσεις.
 - Για περισσότερες λεπτομέρειες σχετικά με τα masking patterns, δείτε την [ενότητα Masking Patterns στο README του WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Παράδειγμα:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Οι ακόλουθες επιλογές (συμπεριλαμβανομένων αυτών που αναφέρονται παραπάνω) μπορούν να χρησιμοποιηθούν με το WebdriverIO σε αυτόνομη λειτουργία:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Ορίστε το πρωτόκολλο που θέλετε να χρησιμοποιήσετε για την αυτοματοποίηση του browser σας. Προς το παρόν υποστηρίζεται μόνο το [`webdriver`](https://www.npmjs.com/package/webdriver), καθώς είναι η κύρια τεχνολογία αυτοματοποίησης browser που χρησιμοποιεί το WebdriverIO.

Αν θέλετε να αυτοματοποιήσετε τον browser χρησιμοποιώντας διαφορετική τεχνολογία αυτοματοποίησης, φροντίστε να ορίσετε αυτή την ιδιότητα σε μια διαδρομή που αντιστοιχεί σε ένα module το οποίο συμμορφώνεται με την ακόλουθη διεπαφή:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Ξεκινά μια συνεδρία αυτοματοποίησης και επιστρέφει ένα WebdriverIO [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)
     * με τις αντίστοιχες εντολές αυτοματοποίησης. Δείτε το πακέτο [webdriver](https://www.npmjs.com/package/webdriver)
     * ως υλοποίηση αναφοράς
     *
     * @param {Capabilities.RemoteConfig} options επιλογές WebdriverIO
     * @param {Function} hook που επιτρέπει την τροποποίηση του client πριν αποδεσμευτεί από τη συνάρτηση
     * @param {PropertyDescriptorMap} userPrototype επιτρέπει στον χρήστη να προσθέσει προσαρμοσμένες εντολές πρωτοκόλλου
     * @param {Function} customCommandWrapper επιτρέπει την τροποποίηση της εκτέλεσης των εντολών
     * @returns ένα instance client συμβατό με το WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * επιτρέπει στον χρήστη να συνδεθεί σε υπάρχουσες συνεδρίες
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Αλλάζει το session id του instance και τα capabilities του browser για τη νέα συνεδρία
     * απευθείας στο αντικείμενο browser που δόθηκε
     *
     * @optional
     * @param   {object} instance  το αντικείμενο που λαμβάνουμε από μια νέα συνεδρία browser.
     * @returns {string}           το νέο session id του browser
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Συντομεύστε τις κλήσεις της εντολής `url` ορίζοντας ένα βασικό URL.
- Αν η παράμετρος `url` ξεκινά με `/`, τότε προστίθεται μπροστά το `baseUrl` (εκτός από τη διαδρομή του `baseUrl`, αν έχει).
- Αν η παράμετρος `url` ξεκινά χωρίς σχήμα ή `/` (όπως `some/path`), τότε προστίθεται απευθείας μπροστά ολόκληρο το `baseUrl`.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Προεπιλεγμένο χρονικό όριο για όλες τις εντολές `waitFor*`. (Προσέξτε το πεζό `f` στο όνομα της επιλογής.) Αυτό το χρονικό όριο επηρεάζει __μόνο__ τις εντολές που ξεκινούν με `waitFor*` και τον προεπιλεγμένο χρόνο αναμονής τους.

Για να αυξήσετε το χρονικό όριο για ένα _test_, δείτε την τεκμηρίωση του framework.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Προεπιλεγμένο διάστημα για όλες τις εντολές `waitFor*` για τον έλεγχο του αν μια αναμενόμενη κατάσταση (π.χ. ορατότητα) έχει αλλάξει.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Κάνει την εντολή [`$`](/docs/api/browser/$) να προκαλεί `StrictSelectorError` όταν ο δοσμένος selector αντιστοιχεί σε περισσότερα από ένα στοιχεία, αντί να χρησιμοποιεί σιωπηλά το πρώτο ταίριασμα. Η `$$` δεν επηρεάζεται.

Μπορείτε να την απενεργοποιήσετε για ένα μεμονωμένο ερώτημα περνώντας `{ strict: false }` ως δεύτερο όρισμα, π.χ. `$('button', { strict: false })`.

Δείτε τον οδηγό [Selectors](/docs/selectors#strict-mode) για λεπτομέρειες.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Μέγιστο μέγεθος του σώματος απόκρισης (σε bytes) που μπορεί να επιστραφεί κατά τη χρήση της εντολής [`mock`](/docs/api/browser/mock). Χρησιμοποιήστε `0` για να απενεργοποιήσετε τη συλλογή δεδομένων του παρακολουθούμενου payload.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Αν εκτελείτε στο Sauce Labs, μπορείτε να επιλέξετε να εκτελείτε tests σε διαφορετικά κέντρα δεδομένων.
Χρησιμοποιήστε τις σύντομες ονομασίες περιοχών `us` (προεπιλογή, αντιστοιχεί σε `us-west-1`) ή `eu` (αντιστοιχεί σε `eu-central-1`), ή απευθείας τα πλήρη ονόματα περιοχών.

__Σημείωση:__ Αυτό έχει αποτέλεσμα μόνο αν παρέχετε επιλογές `user` και `key` που είναι συνδεδεμένες με τον λογαριασμό σας στο Sauce Labs.

</Option>
*(μόνο για vm και/ή em/simulators, εκτός από τα `us-east-4` και `asia-south-2` που φιλοξενούν μόνο πραγματικές συσκευές)*

## Επιλογές Testrunner {#testrunner-options}

Οι ακόλουθες επιλογές (συμπεριλαμβανομένων αυτών που αναφέρονται παραπάνω) ορίζονται μόνο για την εκτέλεση του WebdriverIO με το WDIO testrunner:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Ορίστε τα specs για την εκτέλεση των tests. Μπορείτε είτε να καθορίσετε ένα glob pattern για να ταιριάξετε πολλά αρχεία ταυτόχρονα, είτε να τοποθετήσετε ένα glob ή ένα σύνολο διαδρομών μέσα σε έναν πίνακα ώστε να εκτελεστούν μέσα σε μία μόνο διεργασία worker. Όλες οι διαδρομές θεωρούνται σχετικές ως προς τη διαδρομή του αρχείου διαμόρφωσης.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Εξαιρεί specs από την εκτέλεση των tests. Όλες οι διαδρομές θεωρούνται σχετικές ως προς τη διαδρομή του αρχείου διαμόρφωσης.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Ένα αντικείμενο που περιγράφει διάφορα suites, τα οποία μπορείτε στη συνέχεια να καθορίσετε με την επιλογή `--suite` στο CLI του `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Το ίδιο με την ενότητα `capabilities` που περιγράφεται παραπάνω, με τη διαφορά ότι υπάρχει η δυνατότητα να καθορίσετε είτε ένα αντικείμενο [multi-remote](/docs/multiremote), είτε πολλαπλές συνεδρίες WebDriver σε έναν πίνακα για παράλληλη εκτέλεση.

Μπορείτε να εφαρμόσετε τα ίδια capabilities ειδικά για πάροχο και browser όπως ορίστηκαν [παραπάνω](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Μέγιστος συνολικός αριθμός workers που εκτελούνται παράλληλα.

__Σημείωση:__ μπορεί να είναι ένας αριθμός τόσο υψηλός όσο `100`, όταν τα tests εκτελούνται σε εξωτερικούς παρόχους όπως τα μηχανήματα της Sauce Labs. Εκεί, τα tests δεν εκτελούνται σε ένα μόνο μηχάνημα, αλλά σε πολλαπλές VMs. Αν τα tests πρόκειται να εκτελεστούν σε ένα τοπικό μηχάνημα ανάπτυξης, χρησιμοποιήστε έναν πιο λογικό αριθμό, όπως `3`, `4` ή `5`. Ουσιαστικά, αυτός είναι ο αριθμός των browsers που θα ξεκινήσουν ταυτόχρονα και θα εκτελούν τα tests σας την ίδια στιγμή, οπότε εξαρτάται από το πόση RAM διαθέτει το μηχάνημά σας και από το πόσες άλλες εφαρμογές εκτελούνται σε αυτό.

Μπορείτε επίσης να εφαρμόσετε το `maxInstances` μέσα στα αντικείμενα capability σας χρησιμοποιώντας το capability `wdio:maxInstances`. Αυτό θα περιορίσει τον αριθμό των παράλληλων συνεδριών για το συγκεκριμένο capability.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Μέγιστος συνολικός αριθμός workers που εκτελούνται παράλληλα ανά capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Εισάγει τις καθολικές μεταβλητές του WebdriverIO (π.χ. `browser`, `$` και `$$`) στο καθολικό περιβάλλον.
Αν το ορίσετε σε `false`, θα πρέπει να κάνετε import από το `@wdio/globals`, π.χ.:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Σημείωση: Το WebdriverIO δεν χειρίζεται την εισαγωγή καθολικών μεταβλητών που είναι ειδικές για το εκάστοτε test framework.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Αν θέλετε η εκτέλεση των tests να σταματήσει μετά από συγκεκριμένο αριθμό αποτυχιών, χρησιμοποιήστε το `bail`.
(Από προεπιλογή είναι `0`, που εκτελεί όλα τα tests ό,τι κι αν συμβεί.) **Σημείωση:** Ως test σε αυτό το πλαίσιο νοούνται όλα τα tests μέσα σε ένα μόνο αρχείο spec (όταν χρησιμοποιείτε Mocha ή Jasmine) ή όλα τα βήματα μέσα σε ένα αρχείο feature (όταν χρησιμοποιείτε Cucumber). Αν θέλετε να ελέγξετε τη συμπεριφορά bail μέσα στα tests ενός μεμονωμένου αρχείου test, ρίξτε μια ματιά στις διαθέσιμες επιλογές του [framework](frameworks).

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Μέγιστος χρόνος σε milliseconds που μπορεί να διαρκέσει η εκτέλεση των tests. Ο χρόνος μετριέται από τη στιγμή που ξεκινά το πρώτο αρχείο spec, οπότε το `onPrepare` και η ρύθμιση του driver δεν υπολογίζονται.

Όταν λήξει ο χρόνος, το WebdriverIO δεν ξεκινά άλλα αρχεία spec, τερματίζει τις συνεδρίες WebDriver όσων εκτελούνται, σταματά τους workers τους, εκτελεί τα hooks `onComplete` και τερματίζει με κωδικό `1`. Τα αρχεία spec που διακόπηκαν αναφέρονται ως αποτυχημένα και δεν επαναλαμβάνονται. Ορίστε το μερικά λεπτά κάτω από το χρονικό όριο της εργασίας CI σας, ώστε οι reporters που δημιουργούν την αναφορά τους στο `onComplete`, π.χ. ο Allure reporter, να προλάβουν να τη γράψουν πριν τερματιστεί η εργασία CI. Αγνοείται σε λειτουργία watch.

Ένας worker που διακόπτεται έχει 5 δευτερόλεπτα για να ολοκληρώσει τα hooks και τους reporters του. Ένα αρχείο spec που περιμένει τον browser αποτυγχάνει στην επόμενη εντολή του και αναφέρει αυτή την αποτυχία. Ένα αρχείο spec που δεν περιμένει τον browser, π.χ. κατά τη διάρκεια ενός μακρού `browser.pause()`, διακόπτεται όπως με `Ctrl+C`, και οι reporters του ενδέχεται να μην έχουν γράψει αναφορά γι' αυτό. Η διακοπή της εκτέλεσης μπορεί να διαρκέσει έως 15 δευτερόλεπτα, οπότε αφήστε περιθώριο και γι' αυτό.

Με ένα framework που εκτελεί το ίδιο τα αρχεία spec, π.χ. το `vitest`, το WebdriverIO ακυρώνει την εκτέλεση του framework όταν λήξει ο χρόνος. Τα tests που δεν έχουν ολοκληρωθεί δεν αναφέρονται ως αποτυχημένα, αλλά η εκτέλεση εξακολουθεί να τερματίζει με κωδικό `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // η εργασία CI τερματίζεται μετά από 60 λεπτά, αφήνουμε 5 λεπτά για τις αναφορές
    globalTimeout: 55 * 60 * 1000,
}
```

Μπορείτε επίσης να το περάσετε από τη γραμμή εντολών: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Ο αριθμός των φορών που θα επαναληφθεί ένα ολόκληρο αρχείο spec όταν αποτυγχάνει στο σύνολό του.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Καθυστέρηση σε δευτερόλεπτα μεταξύ των προσπαθειών επανάληψης του αρχείου spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Αν τα αρχεία spec που επαναλαμβάνονται θα πρέπει να επαναληφθούν αμέσως ή να μετατεθούν στο τέλος της ουράς.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Επιλέξτε την προβολή εξόδου των logs.

Αν οριστεί σε `false`, τα logs από διαφορετικά αρχεία test θα εκτυπώνονται σε πραγματικό χρόνο. Σημειώστε ότι αυτό μπορεί να οδηγήσει σε ανάμειξη της εξόδου logs από διαφορετικά αρχεία κατά την παράλληλη εκτέλεση.

Αν οριστεί σε `true`, η έξοδος των logs θα ομαδοποιείται ανά Test Spec και θα εκτυπώνεται μόνο όταν ολοκληρωθεί το Test Spec.

Από προεπιλογή, είναι ορισμένο σε `false`, οπότε τα logs εκτυπώνονται σε πραγματικό χρόνο.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Ελέγχει αν το WebdriverIO επιβεβαιώνει αυτόματα όλα τα soft assertions στο τέλος κάθε test. Όταν είναι ορισμένο σε `true`, όλα τα συσσωρευμένα soft assertions θα ελέγχονται αυτόματα και θα προκαλούν αποτυχία του test αν κάποιο assertion απέτυχε. Όταν είναι ορισμένο σε `false`, πρέπει να καλέσετε το `expect.assertSoftFailures()` για να ελέγξετε τα soft assertions.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Τα services αναλαμβάνουν μια συγκεκριμένη εργασία με την οποία δεν θέλετε να ασχοληθείτε. Βελτιώνουν τη ρύθμιση των tests σας σχεδόν χωρίς καμία προσπάθεια.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Πάροχοι selectors (selector providers) που χρησιμοποιεί το `wdio session` για να δημιουργήσει selectors στοιχείων. Ο testrunner δεν διαβάζει αυτή την επιλογή. Οι υποψήφιοι των παρόχων κατατάσσονται πριν από τους ενσωματωμένους. Μια καταχώριση είναι ένα από τα εξής:

- μια διαδρομή αρχείου, σχετική ως προς το αρχείο διαμόρφωσης, π.χ. `'./selectors/e2e.mjs'`·
- ένα όνομα πακέτου, το οποίο φορτώνει το `<package>/selector-provider`, ή το default export του πακέτου όταν δεν έχει τέτοιο export. Ένα απλό όνομα όπως `'e2e-tools'` δοκιμάζει πρώτα το `@wdio/e2e-tools-service/selector-provider` και το `wdio-e2e-tools-service/selector-provider`·
- ένα tuple `[path, options]`, π.χ. `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Ένα default export που είναι συνάρτηση καλείται με τις επιλογές και επιστρέφει έναν πάροχο ή έναν πίνακα παρόχων·
- ένα inline αντικείμενο παρόχου, `{ name, attributes?, candidates?, locator? }`.

Στα [`services`](#services) ελέγχεται επίσης αν υπάρχει export `<package>/selector-provider`, και παραλείπονται όταν δεν έχουν.

Τα `candidates` και `locator` εκτελούνται μέσα στη σελίδα, οπότε πρέπει να είναι αυτοτελή: χωρίς closures σε εξωτερικές μεταβλητές και χωρίς imports. Οι μέθοδοι generator και οι μέθοδοι με υπολογιζόμενα ονόματα απορρίπτονται όταν ανοίγει η συνεδρία. Μια συνάρτηση `candidates` μπορεί να επιστρέφει promise· μία που χρειάζεται περισσότερο από 2 δευτερόλεπτα δεν συνεισφέρει κανέναν υποψήφιο.

Ένας selector `name:arg` επιλύεται μέσω του `locator` του παρόχου με το `custom$`, οπότε μόνο ένας πάροχος με `locator` δέχεται αυτή τη μορφή. Κάθε άλλος selector που επιστρέφει μια συνάρτηση `candidates` πρέπει να είναι CSS που ταιριάζει σε ακριβώς ένα στοιχείο· η σελίδα τον ελέγχει με το `querySelectorAll`, οπότε selectors του WebdriverIO όπως `aria/Save` ή XPath απορρίπτονται. Επιστρέψτε τους αντί αυτού μέσω `name:arg` και ενός `locator`. Τα ονόματα των παρόχων πρέπει να είναι μοναδικά σε `snapshots`, `services` και `--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Ορίζει το test framework που θα χρησιμοποιηθεί από το WDIO testrunner.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Επιλογές ειδικές για το εκάστοτε framework. Δείτε την τεκμηρίωση του adapter του framework για το ποιες επιλογές είναι διαθέσιμες. Διαβάστε περισσότερα σχετικά στα [Frameworks](frameworks). Με το Vitest, το κλειδί είναι το [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Λίστα με cucumber features με αριθμούς γραμμών (όταν [χρησιμοποιείτε το cucumber framework](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Λίστα με τους reporters που θα χρησιμοποιηθούν. Ένας reporter μπορεί να είναι είτε ένα string, είτε ένας πίνακας της μορφής
`['reporterName', { /* reporter options */}]`, όπου το πρώτο στοιχείο είναι ένα string με το όνομα του reporter και το δεύτερο στοιχείο ένα αντικείμενο με τις επιλογές του reporter.

</Option>
Παράδειγμα:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Καθορίζει σε ποιο διάστημα θα πρέπει οι reporters να ελέγχουν αν είναι συγχρονισμένοι, εφόσον αναφέρουν τα logs τους ασύγχρονα (π.χ. αν τα logs μεταδίδονται σε τρίτο πάροχο).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Καθορίζει τον μέγιστο χρόνο που έχουν οι reporters για να ολοκληρώσουν το ανέβασμα όλων των logs τους, πριν ο testrunner προκαλέσει σφάλμα.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Ορίσματα Node που καθορίζονται κατά την εκκίνηση των θυγατρικών διεργασιών.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Ενεργοποιεί το CPU profiling για τη διεργασία worker. Το profile θα δημιουργηθεί αυτόματα όταν τερματιστεί η διεργασία worker.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Ενεργοποιεί το Heap profiling για τη διεργασία worker. Το snapshot θα δημιουργηθεί αυτόματα όταν τερματιστεί η διεργασία worker (χρησιμοποιεί sampling heap profiler).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Κατάλογος όπου θα αποθηκεύονται τα CPU profiles (`.cpuprofile`) και τα Heap profiles (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Μια λίστα από string patterns με υποστήριξη glob, που λένε στον testrunner να παρακολουθεί επιπλέον και άλλα αρχεία, π.χ. αρχεία της εφαρμογής, όταν εκτελείται με τη σημαία `--watch`. Από προεπιλογή, ο testrunner ήδη παρακολουθεί όλα τα αρχεία spec.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Αυτή η επιλογή ελέγχει πώς χειρίζονται τα assertions τα snapshots που λείπουν ή έχουν αλλάξει, συμπεριλαμβανομένων των inline snapshots.

- Το `'new'` προσθέτει τα snapshots που λείπουν. Μια αναντιστοιχία με υπάρχον snapshot προκαλεί αποτυχία του assertion.
- Το `'all'` προσθέτει τα snapshots που λείπουν και ενημερώνει τις αναντιστοιχίες.
- Το `'none'` αφήνει τα snapshots αμετάβλητα. Ένα snapshot που λείπει ή δεν ταιριάζει προκαλεί αποτυχία του assertion.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Για να ενημερώσετε σκόπιμα τα snapshots, εκτελέστε `wdio run wdio.conf.ts --updateSnapshots all` (ή `-s all`). Αν περάσετε το `-s` χωρίς τιμή, επιλέγεται το `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Παρακάμπτει την προεπιλεγμένη διαδρομή των snapshots. Για παράδειγμα, για να αποθηκεύονται τα snapshots δίπλα στα αρχεία test.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

Το WDIO χρησιμοποιεί το `tsx` για τη μεταγλώττιση αρχείων TypeScript. Το TSConfig σας εντοπίζεται αυτόματα από τον τρέχοντα κατάλογο εργασίας, αλλά μπορείτε να καθορίσετε μια προσαρμοσμένη διαδρομή εδώ ή ορίζοντας τη μεταβλητή περιβάλλοντος TSX_TSCONFIG_PATH.

Δείτε την τεκμηρίωση του `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Εκκινεί μια εικονική οθόνη για την εκτέλεση σε Linux όταν δεν έχει οριστεί ούτε το `DISPLAY` ούτε το `WAYLAND_DISPLAY`. Ορίστε το σε `false` όταν εκτελείτε σε headless λειτουργία ή μόνο σε cloud υπηρεσία ή απομακρυσμένο grid. Ελέγχει μόνο το αν θα ξεκινήσει ένας display server: όταν έχει οριστεί μόνο το `WAYLAND_DISPLAY`, ο testrunner εξακολουθεί να ορίζει τα `XDG_SESSION_TYPE`, `GDK_BACKEND` και `ELECTRON_OZONE_PLATFORM_HINT` σε `wayland` για την εκτέλεση. Δείτε [Headless & Display Servers](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Ποιος display server θα ξεκινήσει. Το `auto` δοκιμάζει το Weston και καταφεύγει στο Xvfb όταν το Weston λείπει ή αποτυγχάνει να ξεκινήσει. Τα `wayland` και `xvfb` δοκιμάζουν μόνο τον αντίστοιχο server.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Εγκαθιστά έναν display server που λείπει με τον διαχειριστή πακέτων του συστήματος, όταν δεν ξεκινά κανένας εγκατεστημένος.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Πώς εκτελείται η ενσωματωμένη εγκατάσταση: το `root` εγκαθιστά μόνο όταν εκτελείται ως root, το `sudo` χρησιμοποιεί μη διαδραστικό `sudo -n` όταν δεν είναι root, ή εγκαθιστά χωρίς αυτό όταν το `sudo` δεν είναι εγκατεστημένο.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Μια εντολή που εκτελείται αντί της ενσωματωμένης εγκατάστασης, ως έχει και χωρίς `sudo`. Εκτελείται μόνο με `displayServerAutoInstall: true`. Ένα string εκτελείται μέσα σε shell, ένας πίνακας εκτελείται χωρίς shell. Με το `auto`, εκτελείται πρώτα για το Weston, και ξανά για το Xvfb μόνο αν το Weston εξακολουθεί να μην είναι διαθέσιμο ή αποτυγχάνει να ξεκινήσει και το Xvfb εξακολουθεί να λείπει. Ορίστε το `displayServer` στον server που εγκαθιστά η εντολή για να παραλειφθεί η προσπάθεια για τον άλλο server.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Πλάτος οθόνης της εικονικής οθόνης σε pixels.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Ύψος οθόνης της εικονικής οθόνης σε pixels.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Βάθος χρώματος της εικονικής οθόνης. Μόνο για Xvfb.

</Option>

## Hooks {#hooks}

Το WDIO testrunner σας επιτρέπει να ορίσετε hooks που ενεργοποιούνται σε συγκεκριμένες στιγμές του κύκλου ζωής των tests. Αυτό επιτρέπει προσαρμοσμένες ενέργειες (π.χ. λήψη στιγμιότυπου οθόνης αν ένα test αποτύχει).

Κάθε hook λαμβάνει ως παράμετρο συγκεκριμένες πληροφορίες σχετικά με τον κύκλο ζωής (π.χ. πληροφορίες για το test suite ή το test). Διαβάστε περισσότερα για όλες τις ιδιότητες των hooks στο [παράδειγμα διαμόρφωσής μας](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Σημείωση:** Ορισμένα hooks (`onPrepare`, `onWorkerStart`, `onWorkerEnd` και `onComplete`) εκτελούνται σε διαφορετική διεργασία και επομένως δεν μπορούν να μοιραστούν καθολικά δεδομένα με τα υπόλοιπα hooks που βρίσκονται στη διεργασία worker.

**Σφάλματα που δεν αναφέρει κανένα test:** με Jasmine και Cucumber, ένα promise που απορρίπτεται όταν δεν εκτελείται κανένα test ή βήμα, πριν τερματιστεί ο worker (για παράδειγμα μια εντολή χωρίς `await` στο τελευταίο hook `afterEach` ή στο hook `after`), προκαλεί αποτυχία της εκτέλεσης, και ο worker το καταγράφει ως `Unhandled promise rejection that no test reports`. Ο worker συνεχίζει, οπότε οι reporters εξακολουθούν να γράφουν τις αναφορές τους. Αν ένα hook περιμένει αυτό το promise, ο worker τερματίζει 60 δευτερόλεπτα μετά την τελευταία του δραστηριότητα, επίσης με τις αναφορές του. Ένα σφάλμα που προκαλείται όταν δεν εκτελείται κανένα test ή βήμα (για παράδειγμα σε έναν timer) αφού έχουν ξεκινήσει τα tests τερματίζει αμέσως τον worker, με τις αναφορές του. Όταν ο worker τερματίζει με αυτόν τον τρόπο, τα hooks που δεν έχουν εκτελεστεί ακόμη (για παράδειγμα `after` ή `afterSession`) δεν εκτελούνται. Πριν ξεκινήσουν τα tests (στα hooks `beforeSession` και `before`, ή ενώ ξεκινά η συνεδρία), ένα σφάλμα που προκαλείται τερματίζει αμέσως τον worker χωρίς αναφορές, επειδή δεν έχει εκτελεστεί ακόμη κανένα test, ενώ ένα promise που απορρίπτεται ακολουθεί τους παραπάνω κανόνες. Ενώ εκτελούνται τα tests του Mocha, το Mocha χειρίζεται αυτά τα σφάλματα μόνο του: αγνοεί ένα unhandled rejection, και ένα σφάλμα που προκαλείται μετά το τέλος της εκτέλεσης τερματίζει τον worker. Ο browser runner (`runner: 'browser'`) δεν χρησιμοποιεί αυτούς τους κανόνες.

### onPrepare {#onprepare}

Εκτελείται μία φορά πριν ξεκινήσουν όλοι οι workers.

Παράμετροι:

- `config` (`object`): αντικείμενο διαμόρφωσης του WebdriverIO
- `param` (`object[]`): λίστα με λεπτομέρειες των capabilities

### onWorkerStart {#onworkerstart}

Εκτελείται πριν δημιουργηθεί μια διεργασία worker και μπορεί να χρησιμοποιηθεί για την αρχικοποίηση συγκεκριμένου service για αυτόν τον worker, καθώς και για την ασύγχρονη τροποποίηση των περιβαλλόντων εκτέλεσης.

Παράμετροι:

- `cid` (`string`): id του capability (π.χ. 0-0)
- `caps` (`object`): περιέχει τα capabilities για τη συνεδρία που θα δημιουργηθεί στον worker
- `specs` (`string[]`): specs που θα εκτελεστούν στη διεργασία worker
- `args` (`object`): αντικείμενο που θα συγχωνευθεί με την κύρια διαμόρφωση μόλις αρχικοποιηθεί ο worker
- `execArgv` (`string[]`): λίστα με ορίσματα string που περνούν στη διεργασία worker

### onWorkerEnd {#onworkerend}

Εκτελείται αμέσως μετά τον τερματισμό μιας διεργασίας worker.

Παράμετροι:

- `cid` (`string`): id του capability (π.χ. 0-0)
- `exitCode` (`number`): 0 - επιτυχία, 1 - αποτυχία. Ένας worker που τερματίστηκε από σήμα αναφέρει αντί αυτού `128` + τον αριθμό του σήματος, π.χ. `139` για `SIGSEGV`
- `specs` (`string[]`): specs που θα εκτελεστούν στη διεργασία worker
- `retries` (`number`): αριθμός επαναλήψεων σε επίπεδο spec που χρησιμοποιήθηκαν, όπως ορίζεται στο [_"Add retries on a per-specfile basis"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): το σήμα που τερμάτισε τον worker, π.χ. `SIGSEGV`, ή `null` αν τερμάτισε από μόνος του

### beforeSession {#beforesession}

Εκτελείται ακριβώς πριν από την αρχικοποίηση της συνεδρίας webdriver και του test framework. Σας επιτρέπει να τροποποιήσετε διαμορφώσεις ανάλογα με το capability ή το spec.

Παράμετροι:

- `config` (`object`): αντικείμενο διαμόρφωσης του WebdriverIO
- `caps` (`object`): περιέχει τα capabilities για τη συνεδρία που θα δημιουργηθεί στον worker
- `specs` (`string[]`): specs που θα εκτελεστούν στη διεργασία worker

### before {#before}

Εκτελείται πριν ξεκινήσει η εκτέλεση των tests. Σε αυτό το σημείο έχετε πρόσβαση σε όλες τις καθολικές μεταβλητές, όπως το `browser`. Είναι το ιδανικό σημείο για να ορίσετε προσαρμοσμένες εντολές.

Παράμετροι:

- `caps` (`object`): περιέχει τα capabilities για τη συνεδρία που θα δημιουργηθεί στον worker
- `specs` (`string[]`): specs που θα εκτελεστούν στη διεργασία worker
- `browser` (`object`): instance της δημιουργημένης συνεδρίας browser/συσκευής

### beforeSuite {#beforesuite}

Hook που εκτελείται πριν ξεκινήσει το suite (μόνο σε Mocha/Jasmine)

Παράμετροι:

- `suite` (`object`): λεπτομέρειες του suite

### beforeHook {#beforehook}

Hook που εκτελείται *πριν* ξεκινήσει ένα hook μέσα στο suite (π.χ. εκτελείται πριν από την κλήση του beforeEach στο Mocha)

Παράμετροι:

- `test` (`object`): λεπτομέρειες του test
- `context` (`object`): πλαίσιο του test (αντιπροσωπεύει το αντικείμενο World στο Cucumber)

### afterHook {#afterhook}

Hook που εκτελείται *μετά* την ολοκλήρωση ενός hook μέσα στο suite (π.χ. εκτελείται μετά την κλήση του afterEach στο Mocha)

Παράμετροι:

- `test` (`object`): λεπτομέρειες του test
- `context` (`object`): πλαίσιο του test (αντιπροσωπεύει το αντικείμενο World στο Cucumber)
- `result` (`object`): αποτέλεσμα του hook (περιέχει τις ιδιότητες `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Συνάρτηση που εκτελείται πριν από ένα test (μόνο σε Mocha, Jasmine και Vitest).

Παράμετροι:

- `test` (`object`): λεπτομέρειες του test
- `context` (`object`): αντικείμενο εμβέλειας με το οποίο εκτελέστηκε το test

Σε Mocha και Jasmine, η πρόκληση ενός [`SevereServiceError`](./CustomServices.md#service-error-handling) σε αυτό το hook προκαλεί αποτυχία του test: το σώμα του δεν εκτελείται, ενώ το `afterTest` εξακολουθεί να καλείται με το σφάλμα.

### beforeCommand {#beforecommand}

Εκτελείται πριν εκτελεστεί μια εντολή του WebdriverIO. Για μια εντολή στοιχείου, εκτελείται πριν το WebdriverIO περιμένει το στοιχείο (δείτε [Auto-waiting](./AutoWait.md)).

Παράμετροι:

- `commandName` (`string`): όνομα της εντολής
- `args` (`*`): ορίσματα που θα λάμβανε η εντολή

### afterCommand {#aftercommand}

Εκτελείται αφού εκτελεστεί μια εντολή του WebdriverIO. Για μια εντολή στοιχείου, εκτελείται μετά την αναμονή για το στοιχείο. Όταν το WebdriverIO επαναλαμβάνει μια εντολή στοιχείου (για παράδειγμα μετά από ένα stale element), το hook λαμβάνει το αποτέλεσμα ή το σφάλμα της τελευταίας προσπάθειας.

Παράμετροι:

- `commandName` (`string`): όνομα της εντολής
- `args` (`*`): ορίσματα που θα λάμβανε η εντολή
- `result` (`*`): αποτέλεσμα της εντολής
- `error` (`Error`): αντικείμενο σφάλματος, αν υπάρχει

### afterTest {#aftertest}

Συνάρτηση που εκτελείται αφού ολοκληρωθεί ένα test (σε Mocha, Jasmine και Vitest). Εκτελείται επίσης όταν ένα test υπερβεί το χρονικό όριο. Με το Mocha, το επόμενο test ξεκινά αφού ολοκληρωθεί αυτό το hook (το Mocha το περιμένει έως και ένα επιπλέον χρονικό όριο του test, δείτε [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Παράμετροι:

- `test` (`object`): λεπτομέρειες του test
- `context` (`object`): αντικείμενο εμβέλειας με το οποίο εκτελέστηκε το test
- `result.error` (`Error`): αντικείμενο σφάλματος σε περίπτωση που το test αποτύχει, διαφορετικά `undefined`
- `result.result` (`Any`): αντικείμενο επιστροφής της συνάρτησης του test
- `result.duration` (`Number`): διάρκεια του test
- `result.passed` (`Boolean`): true αν το test πέρασε, διαφορετικά false
- `result.retries` (`Object`): πληροφορίες σχετικά με τις επαναλήψεις μεμονωμένων tests, όπως ορίζονται για [Mocha και Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) καθώς και για [Cucumber](./Retry.md#rerunning-in-cucumber), π.χ. `{ attempts: 0, limit: 0 }`, δείτε
- `result` (`object`): αποτέλεσμα του hook (περιέχει τις ιδιότητες `error`, `result`, `duration`, `passed`, `retries`)

Σε Mocha και Jasmine, η πρόκληση ενός [`SevereServiceError`](./CustomServices.md#service-error-handling) σε αυτό το hook προκαλεί αποτυχία ενός test που έχει περάσει, π.χ. αν ο browser κατέγραψε σφάλματα κατά τη διάρκεια του test. Ένα test που έχει ήδη αποτύχει διατηρεί το δικό του σφάλμα, και ένα test που παραλείφθηκε παραμένει παραλειπόμενο. Όλα τα hooks `afterTest` καλούνται πριν το test σημειωθεί ως αποτυχημένο, οπότε εξακολουθούν να λαμβάνουν το `result.passed` ως `true`.

### afterSuite {#aftersuite}

Hook που εκτελείται αφού ολοκληρωθεί το suite (μόνο σε Mocha/Jasmine)

Παράμετροι:

- `suite` (`object`): λεπτομέρειες του suite

### after {#after}

Εκτελείται αφού ολοκληρωθούν όλα τα tests. Εξακολουθείτε να έχετε πρόσβαση σε όλες τις καθολικές μεταβλητές από το test.

Παράμετροι:

- `result` (`number`): 0 - το test πέρασε, 1 - το test απέτυχε
- `caps` (`object`): περιέχει τα capabilities για τη συνεδρία που θα δημιουργηθεί στον worker
- `specs` (`string[]`): specs που θα εκτελεστούν στη διεργασία worker

### afterSession {#aftersession}

Εκτελείται αμέσως μετά τον τερματισμό της συνεδρίας webdriver.

Παράμετροι:

- `config` (`object`): αντικείμενο διαμόρφωσης του WebdriverIO
- `caps` (`object`): περιέχει τα capabilities για τη συνεδρία που θα δημιουργηθεί στον worker
- `specs` (`string[]`): specs που θα εκτελεστούν στη διεργασία worker

### onComplete {#oncomplete}

Εκτελείται αφού τερματιστούν όλοι οι workers και η διεργασία πρόκειται να τερματίσει. Ένα σφάλμα που προκαλείται στο hook onComplete θα έχει ως αποτέλεσμα την αποτυχία της εκτέλεσης των tests.

Παράμετροι:

- `exitCode` (`number`): 0 - επιτυχία, 1 - αποτυχία
- `config` (`object`): αντικείμενο διαμόρφωσης του WebdriverIO
- `caps` (`object`): περιέχει τα capabilities για τη συνεδρία που θα δημιουργηθεί στον worker
- `result` (`object`): αντικείμενο αποτελεσμάτων που περιέχει τα αποτελέσματα των tests

### onReload {#onreload}

Εκτελείται όταν συμβαίνει μια ανανέωση (refresh).

Παράμετροι:

- `oldSessionId` (`string`): session ID της παλιάς συνεδρίας
- `newSessionId` (`string`): session ID της νέας συνεδρίας

### beforeFeature {#beforefeature}

Εκτελείται πριν από ένα Cucumber Feature.

Παράμετροι:

- `uri` (`string`): διαδρομή προς το αρχείο feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): αντικείμενο feature του Cucumber

### afterFeature {#afterfeature}

Εκτελείται μετά από ένα Cucumber Feature.

Παράμετροι:

- `uri` (`string`): διαδρομή προς το αρχείο feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): αντικείμενο feature του Cucumber

### beforeScenario {#beforescenario}

Εκτελείται πριν από ένα Cucumber Scenario.

Παράμετροι:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): αντικείμενο world που περιέχει πληροφορίες για το pickle και το βήμα του test
- `context` (`object`): αντικείμενο World του Cucumber

### afterScenario {#afterscenario}

Εκτελείται μετά από ένα Cucumber Scenario.

Παράμετροι:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): αντικείμενο world που περιέχει πληροφορίες για το pickle και το βήμα του test
- `result` (`object`): αντικείμενο αποτελεσμάτων που περιέχει τα αποτελέσματα του scenario
- `result.passed` (`boolean`): true αν το scenario πέρασε
- `result.error` (`string`): stack του σφάλματος αν το scenario απέτυχε
- `result.duration` (`number`): διάρκεια του scenario σε milliseconds
- `context` (`object`): αντικείμενο World του Cucumber

### beforeStep {#beforestep}

Εκτελείται πριν από ένα Cucumber Step.

Παράμετροι:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): αντικείμενο step του Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): αντικείμενο scenario του Cucumber
- `context` (`object`): αντικείμενο World του Cucumber

### afterStep {#afterstep}

Εκτελείται μετά από ένα Cucumber Step.

Παράμετροι:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): αντικείμενο step του Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): αντικείμενο scenario του Cucumber
- `result`: (`object`): αντικείμενο αποτελεσμάτων που περιέχει τα αποτελέσματα του step
- `result.passed` (`boolean`): true αν το scenario πέρασε
- `result.error` (`string`): stack του σφάλματος αν το scenario απέτυχε
- `result.duration` (`number`): διάρκεια του scenario σε milliseconds
- `context` (`object`): αντικείμενο World του Cucumber

### beforeAssertion {#beforeassertion}

Hook που εκτελείται πριν πραγματοποιηθεί ένα assertion του WebdriverIO.

Παράμετροι:

- `params`: πληροφορίες του assertion
- `params.matcherName` (`string`): όνομα του matcher που κάλεσε το test (π.χ. `toHaveTitle`). Για ένα alias, είναι το όνομα του alias (π.χ. `toBeExisting`, όχι `toExist`).
- `params.expectedValue`: τιμή που περνά στον matcher
- `params.options`: επιλογές του assertion

### afterAssertion {#afterassertion}

Hook που εκτελείται αφού πραγματοποιηθεί ένα assertion του WebdriverIO.

Παράμετροι:

- `params`: πληροφορίες του assertion
- `params.matcherName` (`string`): όνομα του matcher που κάλεσε το test (π.χ. `toHaveTitle`). Για ένα alias, είναι το όνομα του alias (π.χ. `toBeExisting`, όχι `toExist`).
- `params.expectedValue`: τιμή που περνά στον matcher
- `params.options`: επιλογές του assertion
- `params.result` (`object`): αποτέλεσμα του matcher, με `pass` (`boolean`) και `message()`. Το `pass` είναι `true` όταν η τιμή ταιριάζει με την αναμενόμενη τιμή, ακόμη και με `.not`: με `.not`, το assertion περνά όταν το `pass` είναι `false`.