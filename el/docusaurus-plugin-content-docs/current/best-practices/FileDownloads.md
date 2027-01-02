---
id: file-download
title: Λήψη Αρχείων
description: "Διαμορφώστε καταλόγους λήψης για Chrome, Firefox και Edge, περιμένετε την ολοκλήρωση των λήψεων και επαληθεύστε τα αρχεία που έχουν ληφθεί σε διαφορετικούς browsers."
---

Κατά την αυτοματοποίηση λήψεων αρχείων σε δοκιμές web, είναι απαραίτητο να τις χειρίζεστε με συνέπεια σε διαφορετικούς browsers, ώστε να διασφαλίζεται η αξιόπιστη εκτέλεση των δοκιμών.

Εδώ παρέχουμε βέλτιστες πρακτικές για τις λήψεις αρχείων και δείχνουμε πώς να διαμορφώσετε καταλόγους λήψης για **Google Chrome**, **Mozilla Firefox** και **Microsoft Edge**.

## Διαδρομές Λήψης {#download-paths}

Ο **σκληροκωδικοποιημένος** ορισμός (hardcoding) διαδρομών λήψης στα scripts δοκιμών μπορεί να οδηγήσει σε προβλήματα συντήρησης και φορητότητας. Χρησιμοποιήστε **σχετικές διαδρομές** για τους καταλόγους λήψης, ώστε να διασφαλίσετε τη φορητότητα και τη συμβατότητα σε διαφορετικά περιβάλλοντα.

```javascript
// 👎
// Σκληροκωδικοποιημένη διαδρομή λήψης
const downloadPath = '/path/to/downloads';

// 👍
// Σχετική διαδρομή λήψης
const downloadPath = path.join(__dirname, 'downloads');
```

## Στρατηγικές Αναμονής {#wait-strategies}

Η μη εφαρμογή κατάλληλων στρατηγικών αναμονής μπορεί να οδηγήσει σε race conditions ή αναξιόπιστες δοκιμές, ειδικά όσον αφορά την ολοκλήρωση των λήψεων. Εφαρμόστε **ρητές** στρατηγικές αναμονής για να περιμένετε την ολοκλήρωση των λήψεων αρχείων, διασφαλίζοντας τον συγχρονισμό μεταξύ των βημάτων της δοκιμής.

```javascript
// 👎
// Χωρίς ρητή αναμονή για την ολοκλήρωση της λήψης
await browser.pause(5000);

// 👍
// Αναμονή για την ολοκλήρωση της λήψης αρχείου
await waitUntil(async ()=> await fs.existsSync(downloadPath), 5000);
```

## Διαμόρφωση Καταλόγων Λήψης {#configuring-download-directories}

Για να παρακάμψετε τη συμπεριφορά λήψης αρχείων για **Google Chrome**, **Mozilla Firefox** και **Microsoft Edge**, δηλώστε τον κατάλογο λήψης στα capabilities του WebDriverIO:

<Tabs
defaultValue="chrome"
values={[
{label: 'Chrome', value: 'chrome'},
{label: 'Firefox', value: 'firefox'},
{label: 'Microsoft Edge', value: 'edge'},
]
}>

<TabItem value='chrome'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L8-L16

```

</TabItem>

<TabItem value='firefox'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L20-L32

```

</TabItem>

<TabItem value='edge'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L36-L44

```

</TabItem>

</Tabs>

Για ένα παράδειγμα υλοποίησης, ανατρέξτε στο [WebdriverIO Test Download Behavior Recipe](https://github.com/webdriverio/example-recipes/tree/main/testDownloadBehavior).

## Διαμόρφωση Λήψεων σε Browsers Chromium {#configuring-chromium-browser-downloads}

Για να αλλάξετε τη διαδρομή λήψης σε browsers __βασισμένους σε Chromium__ (όπως Chrome, Edge, Brave κ.λπ.), χρησιμοποιήστε τη μέθοδο `getPuppeteer` του WebDriverIO για πρόσβαση στα Chrome DevTools.

```javascript
const page = await browser.getPuppeteer();
// Έναρξη ενός CDP Session:
const cdpSession = await page.target().createCDPSession();
// Ορισμός της διαδρομής λήψης:
await cdpSession.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadPath });
```

## Χειρισμός Πολλαπλών Λήψεων Αρχείων {#handling-multiple-file-downloads}

Όταν αντιμετωπίζετε σενάρια που περιλαμβάνουν πολλαπλές λήψεις αρχείων, είναι απαραίτητο να εφαρμόζετε στρατηγικές για την αποτελεσματική διαχείριση και επικύρωση κάθε λήψης. Εξετάστε τις ακόλουθες προσεγγίσεις:

__Διαδοχικός Χειρισμός Λήψεων:__ Κατεβάστε τα αρχεία ένα προς ένα και επαληθεύστε κάθε λήψη πριν ξεκινήσετε την επόμενη, ώστε να διασφαλίσετε οργανωμένη εκτέλεση και ακριβή επικύρωση.

__Παράλληλος Χειρισμός Λήψεων:__ Χρησιμοποιήστε τεχνικές ασύγχρονου προγραμματισμού για να ξεκινήσετε πολλαπλές λήψεις αρχείων ταυτόχρονα, βελτιστοποιώντας τον χρόνο εκτέλεσης των δοκιμών. Εφαρμόστε αξιόπιστους μηχανισμούς επικύρωσης για να επαληθεύσετε όλες τις λήψεις μετά την ολοκλήρωσή τους.

## Ζητήματα Συμβατότητας μεταξύ Browsers {#cross-browser-compatibility-considerations}

Παρόλο που το WebDriverIO παρέχει μια ενιαία διεπαφή για την αυτοματοποίηση browsers, είναι απαραίτητο να λαμβάνετε υπόψη τις διαφορές στη συμπεριφορά και τις δυνατότητες των browsers. Εξετάστε το ενδεχόμενο να δοκιμάσετε τη λειτουργικότητα λήψης αρχείων σε διαφορετικούς browsers, ώστε να διασφαλίσετε συμβατότητα και συνέπεια.

__Διαμορφώσεις ανά Browser:__ Προσαρμόστε τις ρυθμίσεις διαδρομής λήψης και τις στρατηγικές αναμονής ώστε να καλύπτουν τις διαφορές στη συμπεριφορά και τις προτιμήσεις μεταξύ Chrome, Firefox, Edge και άλλων υποστηριζόμενων browsers.

__Συμβατότητα Εκδόσεων Browser:__ Ενημερώνετε τακτικά τις εκδόσεις του WebDriverIO και των browsers σας, ώστε να αξιοποιείτε τις πιο πρόσφατες λειτουργίες και βελτιώσεις, διασφαλίζοντας παράλληλα τη συμβατότητα με την υπάρχουσα σουίτα δοκιμών σας.