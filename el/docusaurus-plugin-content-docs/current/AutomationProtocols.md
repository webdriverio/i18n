---
id: automationProtocols
title: Πρωτόκολλα Αυτοματοποίησης
description: "Κατανοήστε τα πρωτόκολλα αυτοματοποίησης WebDriver Bidi και WebDriver και επιλέξτε ποιο θα χρησιμοποιεί το WebdriverIO για την αυτοματοποίηση browsers και συσκευών."
---

Με το WebdriverIO, μπορείτε να επιλέξετε ανάμεσα σε πολλές τεχνολογίες αυτοματοποίησης όταν εκτελείτε τα E2E τεστ σας τοπικά ή στο cloud. Από προεπιλογή, το WebdriverIO θα προσπαθήσει να ξεκινήσει μια τοπική συνεδρία αυτοματοποίησης χρησιμοποιώντας το πρωτόκολλο [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/).

## Πρωτόκολλο WebDriver Bidi {#webdriver-bidi-protocol}

Το [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) είναι ένα πρωτόκολλο αυτοματοποίησης browsers που χρησιμοποιεί αμφίδρομη επικοινωνία. Είναι ο διάδοχος του πρωτοκόλλου [WebDriver](https://w3c.github.io/webdriver/) και παρέχει πολύ περισσότερες δυνατότητες ενδοσκόπησης για διάφορα σενάρια χρήσης στα τεστ.

Αυτό το πρωτόκολλο βρίσκεται αυτή τη στιγμή υπό ανάπτυξη και νέα primitives ενδέχεται να προστεθούν στο μέλλον. Όλοι οι κατασκευαστές browsers έχουν δεσμευτεί να υλοποιήσουν αυτό το web standard και πολλά [primitives](https://wpt.fyi/results/webdriver/tests/bidi?label=experimental&label=master&aligned) έχουν ήδη ενσωματωθεί στους browsers.

## Πρωτόκολλο WebDriver {#webdriver-protocol}

> Το [WebDriver](https://w3c.github.io/webdriver/) είναι μια διεπαφή απομακρυσμένου ελέγχου που επιτρέπει την ενδοσκόπηση και τον έλεγχο των user agents. Παρέχει ένα wire protocol ανεξάρτητο από πλατφόρμα και γλώσσα, ως τρόπο ώστε προγράμματα εκτός της διεργασίας να καθοδηγούν απομακρυσμένα τη συμπεριφορά των web browsers.

Το πρωτόκολλο WebDriver σχεδιάστηκε για να αυτοματοποιεί έναν browser από την οπτική του χρήστη, που σημαίνει ότι οτιδήποτε μπορεί να κάνει ένας χρήστης, μπορείτε να το κάνετε κι εσείς με τον browser. Παρέχει ένα σύνολο εντολών που αφαιρούν την πολυπλοκότητα των συνηθισμένων αλληλεπιδράσεων με μια εφαρμογή (π.χ. πλοήγηση, κλικ ή ανάγνωση της κατάστασης ενός στοιχείου). Επειδή είναι web standard, υποστηρίζεται ευρέως από όλους τους μεγάλους κατασκευαστές browsers και χρησιμοποιείται επίσης ως υποκείμενο πρωτόκολλο για την αυτοματοποίηση κινητών συσκευών μέσω του [Appium](http://appium.io).

Για να χρησιμοποιήσετε αυτό το πρωτόκολλο αυτοματοποίησης, χρειάζεστε έναν proxy server που μεταφράζει όλες τις εντολές και τις εκτελεί στο περιβάλλον-στόχο (δηλαδή στον browser ή στην εφαρμογή κινητού).

Για την αυτοματοποίηση browsers, ο proxy server είναι συνήθως ο browser driver. Υπάρχουν διαθέσιμοι drivers για όλους τους browsers:

- Chrome – [ChromeDriver](http://chromedriver.chromium.org/downloads)
- Firefox – [Geckodriver](https://github.com/mozilla/geckodriver/releases)
- Microsoft Edge – [Edge Driver](https://developer.microsoft.com/en-us/microsoft-edge/tools/webdriver/)
- Internet Explorer – [InternetExplorerDriver](https://github.com/SeleniumHQ/selenium/wiki/InternetExplorerDriver)
- Safari – [SafariDriver](https://developer.apple.com/documentation/webkit/testing_with_webdriver_in_safari)

Για οποιοδήποτε είδος αυτοματοποίησης κινητών συσκευών, θα χρειαστεί να εγκαταστήσετε και να ρυθμίσετε το [Appium](http://appium.io). Θα σας επιτρέψει να αυτοματοποιήσετε εφαρμογές κινητών (iOS/Android) ή ακόμη και desktop εφαρμογές (macOS/Windows) χρησιμοποιώντας την ίδια ρύθμιση του WebdriverIO.

Υπάρχουν επίσης πολλές υπηρεσίες που σας επιτρέπουν να εκτελείτε τα τεστ αυτοματοποίησής σας στο cloud σε μεγάλη κλίμακα. Αντί να χρειάζεται να ρυθμίσετε όλους αυτούς τους drivers τοπικά, μπορείτε απλώς να επικοινωνείτε με αυτές τις υπηρεσίες (π.χ. [Sauce Labs](https://saucelabs.com)) στο cloud και να εξετάζετε τα αποτελέσματα στην πλατφόρμα τους. Η επικοινωνία μεταξύ του test script και του περιβάλλοντος αυτοματοποίησης μοιάζει κάπως έτσι:

```mermaid
flowchart LR
    Script["Test script"] <--> Driver["Browser driver or Appium"]
    Driver <--> Network["Local network or Internet"]
    Network <--> Target["Browser or device"]
```