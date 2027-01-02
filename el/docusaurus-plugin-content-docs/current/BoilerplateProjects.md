---
id: boilerplates
title: Έργα Boilerplate
description: "Περιηγηθείτε σε έργα boilerplate της κοινότητας για το WebdriverIO με Mocha, Jasmine, Cucumber, Electron και ρυθμίσεις για κινητά, για να ξεκινήσετε τη δική σας σουίτα δοκιμών."
---

Με την πάροδο του χρόνου, η κοινότητά μας έχει αναπτύξει διάφορα έργα που μπορείτε να χρησιμοποιήσετε ως έμπνευση για να δημιουργήσετε τη δική σας σουίτα δοκιμών.

# Έργα Boilerplate v9

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

Το δικό μας boilerplate για σουίτες δοκιμών Cucumber. Δημιουργήσαμε για εσάς πάνω από 150 προκαθορισμένους ορισμούς βημάτων, ώστε να μπορείτε να αρχίσετε αμέσως να γράφετε αρχεία feature στο έργο σας.

- Framework:
    - Cucumber
    - WebdriverIO
- Χαρακτηριστικά:
    - Πάνω από 150 προκαθορισμένα βήματα που καλύπτουν σχεδόν ό,τι χρειάζεστε
    - Ενσωματώνει τη λειτουργικότητα multi-remote του WebdriverIO
    - Δική του εφαρμογή επίδειξης

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
Έργο boilerplate για την εκτέλεση δοκιμών WebdriverIO με Jasmine χρησιμοποιώντας δυνατότητες του Babel και το μοτίβο page objects.

- Frameworks
    - WebdriverIO
    - Jasmine
- Χαρακτηριστικά
    - Page Object Pattern
    - Ενσωμάτωση με Sauce Labs

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
Έργο boilerplate για την εκτέλεση δοκιμών WebdriverIO σε μια ελάχιστη εφαρμογή Electron.

- Frameworks
    - WebdriverIO
    - Mocha
- Χαρακτηριστικά
    - Mocking του Electron API

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

Αυτό το έργο boilerplate περιέχει δοκιμές κινητών WebdriverIO 9 με Cucumber, TypeScript και Appium για τις πλατφόρμες Android και iOS, ακολουθώντας το μοτίβο Page Object Model. Περιλαμβάνει ολοκληρωμένη καταγραφή, αναφορές, χειρονομίες κινητών, πλοήγηση από εφαρμογή σε web και ενσωμάτωση CI/CD.

- Frameworks:
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- Χαρακτηριστικά:
    - Υποστήριξη πολλαπλών πλατφορμών
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - Χειρονομίες κινητών
      - Κύλιση (Scroll)
      - Σάρωση (Swipe)
      - Παρατεταμένο πάτημα (Long press)
      - Απόκρυψη πληκτρολογίου
    - Πλοήγηση από εφαρμογή σε web
      - Εναλλαγή context
      - Υποστήριξη WebView
      - Αυτοματοποίηση browser (Chrome/Safari)
    - Καθαρή κατάσταση εφαρμογής
      - Αυτόματη επαναφορά της εφαρμογής μεταξύ σεναρίων
      - Διαμορφώσιμη συμπεριφορά επαναφοράς (noReset, fullReset)
    - Διαμόρφωση συσκευών
      - Κεντρική διαχείριση συσκευών
      - Εύκολη εναλλαγή πλατφόρμας
    - Παράδειγμα δομής καταλόγων για JavaScript / TypeScript. Παρακάτω είναι για την έκδοση JS, η έκδοση TS έχει επίσης την ίδια δομή.

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
Δημιουργεί αυτόματα κλάσεις Page Object του WebdriverIO και προδιαγραφές δοκιμών Mocha από αρχεία Gherkin .feature — μειώνοντας τη χειροκίνητη προσπάθεια, βελτιώνοντας τη συνέπεια και επιταχύνοντας την αυτοματοποίηση QA. Αυτό το έργο όχι μόνο παράγει κώδικα συμβατό με το webdriver.io, αλλά ενισχύει επίσης όλες τις λειτουργίες του webdriver.io. Δημιουργήσαμε δύο εκδοχές, μία για χρήστες JavaScript και μία για χρήστες TypeScript. Ωστόσο, και τα δύο έργα λειτουργούν με τον ίδιο τρόπο.

***Πώς λειτουργεί;***
- Η διαδικασία ακολουθεί αυτοματοποίηση δύο βημάτων:
- Βήμα 1: Από Gherkin σε stepMap (Δημιουργία αρχείων stepMap.json)
  - Δημιουργία αρχείων stepMap.json:
    - Αναλύει αρχεία .feature γραμμένα σε σύνταξη Gherkin.
    - Εξάγει σενάρια και βήματα.
    - Παράγει ένα δομημένο αρχείο .stepMap.json που περιέχει:
      - action προς εκτέλεση (π.χ. click, setText, assertVisible)
      - selectorName για λογική αντιστοίχιση
      - selector για το στοιχείο DOM
      - note για τιμές ή assertions
- Βήμα 2: Από stepMap σε κώδικα (Δημιουργία κώδικα WebdriverIO).
  Χρησιμοποιεί το stepMap.json για να:
  - Δημιουργήσει μια βασική κλάση page.js με κοινές μεθόδους και ρύθμιση browser.url().
  - Δημιουργήσει κλάσεις Page Object Model (POM) συμβατές με το WebdriverIO ανά feature μέσα στο test/pageobjects/.
  - Δημιουργήσει προδιαγραφές δοκιμών βασισμένες στο Mocha.
- Παράδειγμα δομής καταλόγων για JavaScript / TypeScript. Παρακάτω είναι για την έκδοση JS, η έκδοση TS έχει επίσης την ίδια δομή.
```
project-root/
├── features/                   # Gherkin .feature files (user input / source file)
├── stepMaps/                   # Auto-generated .stepMap.json files
├── test/
│   ├── pageobjects/            # Auto-generated WebdriverIO tests Page Object Model classes
│   └── specs/                  # Auto-generated Mocha test specs
├── src/
│   ├── cli.js                  # Main CLI logic
│   ├── generateStepsMap.js     # Feature-to-stepMap generator
│   ├── generateTestsFromMap.js # stepMap-to-page/spec generator
│   ├── utils.js                # Helper methods
│   └── config.js               # Paths, fallback selectors, aliases
│   └── __tests__/              # Unit tests (Vitest)
├── testgen.js                  # CLI entry point
│── wdio.config.js              # WebdriverIO configuration
├── package.json                # Scripts and dependencies
├── selector-aliases.json       # Optional user-defined selector overrides the primary selector
```
---
# Έργα Boilerplate v8

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- Framework: WDIO-V8 με Cucumber (V8x).
- Χαρακτηριστικά:
    - Page Objects Model με προσέγγιση βασισμένη σε κλάσεις στυλ ES6 / ES7 και υποστήριξη TypeScript
    - Παραδείγματα επιλογής πολλαπλών selectors για αναζήτηση στοιχείου με περισσότερους από έναν selectors ταυτόχρονα
    - Παραδείγματα εκτέλεσης σε πολλαπλούς browsers και headless browser με χρήση - Chrome και Firefox
    - Ενσωμάτωση δοκιμών στο cloud με BrowserStack, Sauce Labs, TestMu AI (πρώην LambdaTest)
    - Παραδείγματα ανάγνωσης/εγγραφής δεδομένων από MS-Excel για εύκολη διαχείριση δεδομένων δοκιμών από εξωτερικές πηγές δεδομένων, με παραδείγματα
    - Υποστήριξη βάσεων δεδομένων για οποιοδήποτε RDBMS (Oracle, MySql, TeraData, Vertica κ.λπ.), εκτέλεση οποιωνδήποτε ερωτημάτων / ανάκτηση αποτελεσμάτων κ.λπ. με παραδείγματα για δοκιμές E2E
    - Πολλαπλές αναφορές (Spec, Xunit/Junit, Allure, JSON) και φιλοξενία αναφορών Allure και Xunit/Junit σε WebServer.
    - Παραδείγματα με εφαρμογή επίδειξης https://search.yahoo.com/  και http://the-internet.herokuapp.com.
    - Αρχείο `.config` ειδικό για BrowserStack, Sauce Labs, TestMu AI (πρώην LambdaTest) και Appium (για αναπαραγωγή σε κινητή συσκευή). Για ρύθμιση του Appium με ένα κλικ σε τοπικό μηχάνημα για iOS και Android, ανατρέξτε στο [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- Framework: WDIO-V8 με Mocha (V10x).
- Χαρακτηριστικά:
    -  Page Objects Model με προσέγγιση βασισμένη σε κλάσεις στυλ ES6 / ES7 και υποστήριξη TypeScript
    -  Παραδείγματα με εφαρμογή επίδειξης https://search.yahoo.com  και http://the-internet.herokuapp.com
    -  Παραδείγματα εκτέλεσης σε πολλαπλούς browsers και headless browser με χρήση - Chrome και Firefox
    -  Ενσωμάτωση δοκιμών στο cloud με BrowserStack, Sauce Labs, TestMu AI (πρώην LambdaTest)
    -  Πολλαπλές αναφορές (Spec, Xunit/Junit, Allure, JSON) και φιλοξενία αναφορών Allure και Xunit/Junit σε WebServer.
    -  Παραδείγματα ανάγνωσης/εγγραφής δεδομένων από MS-Excel για εύκολη διαχείριση δεδομένων δοκιμών από εξωτερικές πηγές δεδομένων, με παραδείγματα
    -  Παραδείγματα σύνδεσης σε οποιοδήποτε RDBMS (Oracle, MySql, TeraData, Vertica κ.λπ.), εκτέλεσης οποιουδήποτε ερωτήματος / ανάκτησης αποτελεσμάτων κ.λπ. με παραδείγματα για δοκιμές E2E
    -  Αρχείο `.config` ειδικό για BrowserStack, Sauce Labs, TestMu AI (πρώην LambdaTest) και Appium (για αναπαραγωγή σε κινητή συσκευή). Για ρύθμιση του Appium με ένα κλικ σε τοπικό μηχάνημα για iOS και Android, ανατρέξτε στο [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- Framework: WDIO-V8 με Jasmine (V4x).
- Χαρακτηριστικά:
    -  Page Objects Model με προσέγγιση βασισμένη σε κλάσεις στυλ ES6 / ES7 και υποστήριξη TypeScript
    -  Παραδείγματα με εφαρμογή επίδειξης https://search.yahoo.com  και http://the-internet.herokuapp.com
    -  Παραδείγματα εκτέλεσης σε πολλαπλούς browsers και headless browser με χρήση - Chrome και Firefox
    -  Ενσωμάτωση δοκιμών στο cloud με BrowserStack, Sauce Labs, TestMu AI (πρώην LambdaTest)
    -  Πολλαπλές αναφορές (Spec, Xunit/Junit, Allure, JSON) και φιλοξενία αναφορών Allure και Xunit/Junit σε WebServer.
    -  Παραδείγματα ανάγνωσης/εγγραφής δεδομένων από MS-Excel για εύκολη διαχείριση δεδομένων δοκιμών από εξωτερικές πηγές δεδομένων, με παραδείγματα
    -  Παραδείγματα σύνδεσης σε οποιοδήποτε RDBMS (Oracle, MySql, TeraData, Vertica κ.λπ.), εκτέλεσης οποιουδήποτε ερωτήματος / ανάκτησης αποτελεσμάτων κ.λπ. με παραδείγματα για δοκιμές E2E
    -  Αρχείο `.config` ειδικό για BrowserStack, Sauce Labs, TestMu AI (πρώην LambdaTest) και Appium (για αναπαραγωγή σε κινητή συσκευή). Για ρύθμιση του Appium με ένα κλικ σε τοπικό μηχάνημα για iOS και Android, ανατρέξτε στο [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

Αυτό το έργο boilerplate περιέχει δοκιμές WebdriverIO 8 με cucumber και typescript, ακολουθώντας το μοτίβο page objects.

- Frameworks:
    - WebdriverIO v8
    - Cucumber v8

- Χαρακτηριστικά:
    - Typescript v5
    - Page Object Pattern
    - Prettier
    - Υποστήριξη πολλαπλών browsers
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - Παράλληλη εκτέλεση σε διαφορετικούς browsers
    - Appium
    - Ενσωμάτωση δοκιμών στο cloud με BrowserStack & Sauce Labs
    - Υπηρεσία Docker
    - Υπηρεσία κοινής χρήσης δεδομένων
    - Ξεχωριστά αρχεία ρυθμίσεων για κάθε υπηρεσία
    - Διαχείριση δεδομένων δοκιμών & ανάγνωση ανά τύπο χρήστη
    - Αναφορές
      - Dot
      - Spec
      - Πολλαπλές αναφορές cucumber html με στιγμιότυπα οθόνης αποτυχιών
    - Gitlab pipelines για αποθετήριο Gitlab
    - Github actions για αποθετήριο Github
    - Docker compose για τη ρύθμιση του docker hub
    - Δοκιμές προσβασιμότητας με χρήση AXE
    - Οπτικές δοκιμές με χρήση Applitools
    - Μηχανισμός καταγραφής (log)


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- Frameworks
    - WebdriverIO (v8)
    - Cucumber (v8)

- Χαρακτηριστικά
    - Περιέχει δείγμα σεναρίου δοκιμής σε cucumber
    - Ενσωματωμένες αναφορές cucumber html με ενσωματωμένα βίντεο σε αποτυχίες
    - Ενσωματωμένες υπηρεσίες TestMu AI (πρώην LambdaTest) και CircleCI
    - Ενσωματωμένες οπτικές δοκιμές, δοκιμές προσβασιμότητας και δοκιμές API
    - Ενσωματωμένη λειτουργικότητα Email
    - Ενσωματωμένο s3 bucket για αποθήκευση και ανάκτηση αναφορών δοκιμών

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

Έργο προτύπου [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) που σας βοηθά να ξεκινήσετε με δοκιμές αποδοχής των web εφαρμογών σας χρησιμοποιώντας τις πιο πρόσφατες εκδόσεις των WebdriverIO, Mocha και Serenity/JS.

- Frameworks
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Αναφορές Serenity BDD

- Χαρακτηριστικά
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Αυτόματα στιγμιότυπα οθόνης σε αποτυχία δοκιμής, ενσωματωμένα στις αναφορές
    - Ρύθμιση Continuous Integration (CI) με χρήση [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Αναφορές επίδειξης Serenity BDD](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) δημοσιευμένες στο GitHub Pages
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

Έργο προτύπου [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) που σας βοηθά να ξεκινήσετε με δοκιμές αποδοχής των web εφαρμογών σας χρησιμοποιώντας τις πιο πρόσφατες εκδόσεις των WebdriverIO, Cucumber και Serenity/JS.

- Frameworks
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Αναφορές Serenity BDD

- Χαρακτηριστικά
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Αυτόματα στιγμιότυπα οθόνης σε αποτυχία δοκιμής, ενσωματωμένα στις αναφορές
    - Ρύθμιση Continuous Integration (CI) με χρήση [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Αναφορές επίδειξης Serenity BDD](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) δημοσιευμένες στο GitHub Pages
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
Έργο boilerplate για την εκτέλεση δοκιμών WebdriverIO στο Headspin Cloud (https://www.headspin.io/) χρησιμοποιώντας Cucumber features και το μοτίβο page objects.
- Frameworks
    - WebdriverIO (v8)
    - Cucumber (v8)

- Χαρακτηριστικά
    - Ενσωμάτωση cloud με [Headspin](https://www.headspin.io/)
    - Υποστηρίζει Page Object Model
    - Περιέχει δείγματα σεναρίων γραμμένα σε δηλωτικό (Declarative) στυλ BDD
    - Ενσωματωμένες αναφορές cucumber html

# Έργα Boilerplate v7
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

Έργο boilerplate για την εκτέλεση δοκιμών Appium με WebdriverIO για:

- Εγγενείς (Native) εφαρμογές iOS/Android
- Υβριδικές (Hybrid) εφαρμογές iOS/Android
- Browser Chrome σε Android και Safari σε iOS

Αυτό το boilerplate περιλαμβάνει τα εξής:

- Framework: Mocha
- Χαρακτηριστικά:
    - Ρυθμίσεις για:
        - Εφαρμογή iOS και Android
        - Browsers σε iOS και Android
    - Βοηθητικά για:
        - WebView
        - Χειρονομίες (Gestures)
        - Εγγενείς ειδοποιήσεις (alerts)
        - Pickers
     - Παραδείγματα δοκιμών για:
        - WebView
        - Σύνδεση (Login)
        - Φόρμες
        - Σάρωση (Swipe)
        - Browsers

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
Δοκιμές ATDD WEB με Mocha, WebdriverIO v6 με PageObject

- Frameworks
  - WebdriverIO (v7)
  - Mocha
- Χαρακτηριστικά
  - [Page Object](pageobjects) Model
  - Ενσωμάτωση με Sauce Labs μέσω [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md)
  - Αναφορά Allure
  - Αυτόματη λήψη στιγμιότυπων οθόνης για αποτυχημένες δοκιμές
  - Παράδειγμα CircleCI
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

Έργο boilerplate για την εκτέλεση δοκιμών E2E με Mocha.

- Frameworks:
    - WebdriverIO (v7)
    - Mocha
- Χαρακτηριστικά:
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [Δοκιμές οπτικής παλινδρόμησης](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   Page Object Pattern
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) και [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Παράδειγμα Github Actions
    -   Αναφορά Allure (στιγμιότυπα οθόνης σε αποτυχία)

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

Έργο boilerplate για την εκτέλεση δοκιμών **WebdriverIO v7** για τα εξής:

[Σενάρια WDIO 7 με TypeScript στο Cucumber Framework](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[Σενάρια WDIO 7 με TypeScript στο Mocha Framework](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[Εκτέλεση σεναρίου WDIO 7 σε Docker](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[Καταγραφές δικτύου](https://github.com/17thSep/MonitorNetworkLogs/)

Έργο boilerplate για:

- Καταγραφή Network Logs
- Καταγραφή όλων των κλήσεων GET/POST ή ενός συγκεκριμένου REST API
- Έλεγχο (assert) παραμέτρων αιτήματος
- Έλεγχο (assert) παραμέτρων απόκρισης
- Αποθήκευση όλων των αποκρίσεων σε ξεχωριστό αρχείο

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

Έργο boilerplate για την εκτέλεση δοκιμών appium για εγγενείς εφαρμογές και browsers κινητών με χρήση cucumber v7 και wdio v7 με το μοτίβο page object.

- Frameworks
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- Χαρακτηριστικά
    - Εγγενείς εφαρμογές Android και iOS
    - Browser Chrome σε Android
    - Browser Safari σε iOS
    - Page Object Model
    - Περιέχει δείγματα σεναρίων δοκιμών σε cucumber
    - Ενσωματωμένο με πολλαπλές αναφορές cucumber html

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

Αυτό είναι ένα έργο προτύπου που σας δείχνει πώς μπορείτε να εκτελέσετε δοκιμές webdriverio σε web εφαρμογές χρησιμοποιώντας τις πιο πρόσφατες εκδόσεις του WebdriverIO και του framework Cucumber. Αυτό το έργο προορίζεται να λειτουργήσει ως βασική εικόνα (baseline image) που μπορείτε να χρησιμοποιήσετε για να κατανοήσετε πώς να εκτελείτε δοκιμές WebdriverIO σε docker

Αυτό το έργο περιλαμβάνει:

- DockerFile
- Έργο cucumber

Διαβάστε περισσότερα στο: [Medium Blog](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

Αυτό είναι ένα έργο προτύπου που σας δείχνει πώς μπορείτε να εκτελέσετε δοκιμές electronJS με χρήση WebdriverIO. Αυτό το έργο προορίζεται να λειτουργήσει ως βασική εικόνα (baseline image) που μπορείτε να χρησιμοποιήσετε για να κατανοήσετε πώς να εκτελείτε δοκιμές electronJS με WebdriverIO.

Αυτό το έργο περιλαμβάνει:

- Δείγμα εφαρμογής electronjs
- Δείγματα σεναρίων δοκιμών cucumber

Διαβάστε περισσότερα στο: [Medium Blog](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

Αυτό είναι ένα έργο προτύπου που σας δείχνει πώς μπορείτε να αυτοματοποιήσετε εφαρμογές windows χρησιμοποιώντας winappdriver και WebdriverIO. Αυτό το έργο προορίζεται να λειτουργήσει ως βασική εικόνα (baseline image) που μπορείτε να χρησιμοποιήσετε για να κατανοήσετε πώς να εκτελείτε δοκιμές windappdriver και WebdriverIO.

Διαβάστε περισσότερα στο: [Medium Blog](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


Αυτό είναι ένα έργο προτύπου που σας δείχνει πώς μπορείτε να χρησιμοποιήσετε τη δυνατότητα multi-remote του webdriverio με τις πιο πρόσφατες εκδόσεις του WebdriverIO και του framework Jasmine. Αυτό το έργο προορίζεται να λειτουργήσει ως βασική εικόνα (baseline image) που μπορείτε να χρησιμοποιήσετε για να κατανοήσετε πώς να εκτελείτε δοκιμές WebdriverIO σε docker

Αυτό το έργο χρησιμοποιεί:
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

Έργο προτύπου για την εκτέλεση δοκιμών appium σε πραγματικές συσκευές Roku με χρήση mocha και το μοτίβο page object.

- Frameworks
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Αναφορές Allure

- Χαρακτηριστικά
    - Page Object Model
    - Typescript
    - Στιγμιότυπο οθόνης σε αποτυχία
    - Παραδείγματα δοκιμών με χρήση δείγματος καναλιού Roku

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

Έργο PoC για δοκιμές E2E multi-remote με Cucumber καθώς και δοκιμές Mocha βασισμένες σε δεδομένα (Data driven)

- Framework:
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- Χαρακτηριστικά:
    - Δοκιμές E2E βασισμένες σε Cucumber
    - Δοκιμές βασισμένες σε δεδομένα (Data Driven) με Mocha
    - Δοκιμές μόνο για Web - τοπικά καθώς και σε πλατφόρμες cloud
    - Δοκιμές μόνο για κινητά - τοπικοί καθώς και απομακρυσμένοι εξομοιωτές cloud (ή συσκευές)
    - Δοκιμές Web + Κινητών - multi-remote - τοπικά καθώς και σε πλατφόρμες cloud
    - Ενσωματωμένες πολλαπλές αναφορές, συμπεριλαμβανομένου του Allure
    - Δεδομένα δοκιμών (JSON / XLSX) που διαχειρίζονται καθολικά ώστε να εγγράφονται τα δεδομένα (που δημιουργούνται δυναμικά) σε αρχείο μετά την εκτέλεση των δοκιμών
    - Github workflow για την εκτέλεση της δοκιμής και τη μεταφόρτωση της αναφοράς allure

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

Αυτό είναι ένα έργο boilerplate που δείχνει πώς να εκτελέσετε webdriverio multi-remote χρησιμοποιώντας appium και την υπηρεσία chromedriver με την πιο πρόσφατη έκδοση του WebdriverIO.

- Frameworks
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- Χαρακτηριστικά
  - [Page Object](pageobjects) Model
  - Typescript
  - Δοκιμές Web + Κινητών - multi-remote
  - Εγγενείς εφαρμογές Android και iOS
  - Appium
  - Chromedriver
  - ESLint
  - Παραδείγματα δοκιμών για Login στο http://the-internet.herokuapp.com και στην [εγγενή εφαρμογή επίδειξης του WebdriverIO](https://github.com/webdriverio/native-demo-app)