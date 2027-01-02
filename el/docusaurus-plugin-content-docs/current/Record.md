---
id: record
title: Καταγραφή Τεστ
description: "Καταγράψτε ροές χρηστών με το Chrome DevTools Recorder και εξαγάγετέ τες ως τεστ WebdriverIO."
---

Το Chrome DevTools διαθέτει ένα πάνελ _Recorder_ που επιτρέπει στους χρήστες να καταγράφουν και να αναπαράγουν αυτοματοποιημένα βήματα μέσα στο Chrome. Αυτά τα βήματα μπορούν να [εξαχθούν σε τεστ WebdriverIO με μια επέκταση](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn?hl=en), κάνοντας τη συγγραφή τεστ πολύ εύκολη.

## Τι είναι το Chrome DevTools Recorder {#what-is-chrome-devtools-recorder}

Το [Chrome DevTools Recorder](https://developer.chrome.com/docs/devtools/recorder/) είναι ένα εργαλείο που σας επιτρέπει να καταγράφετε και να αναπαράγετε ενέργειες τεστ απευθείας στον browser, καθώς και να τις εξάγετε ως JSON (ή να τις εξάγετε σε τεστ e2e), αλλά και να μετράτε την απόδοση των τεστ.

Το εργαλείο είναι απλό και, επειδή είναι ενσωματωμένο στον browser, έχουμε την ευκολία να μην αλλάζουμε περιβάλλον ούτε να ασχολούμαστε με κάποιο εργαλείο τρίτου κατασκευαστή.

## Πώς να καταγράψετε ένα τεστ με το Chrome DevTools Recorder {#how-to-record-a-test-with-chrome-devtools-recorder}

Αν έχετε την πιο πρόσφατη έκδοση του Chrome, το Recorder θα είναι ήδη εγκατεστημένο και διαθέσιμο. Απλώς ανοίξτε οποιονδήποτε ιστότοπο, κάντε δεξί κλικ και επιλέξτε _"Inspect"_. Μέσα στο DevTools μπορείτε να ανοίξετε το Recorder πατώντας `CMD/Control` + `Shift` + `p` και πληκτρολογώντας _"Show Recorder"_.

![Chrome DevTools Recorder](/img/recorder/recorder.png)

Για να ξεκινήσετε την καταγραφή μιας διαδρομής χρήστη, κάντε κλικ στο _"Start new recording"_, δώστε ένα όνομα στο τεστ σας και στη συνέχεια χρησιμοποιήστε τον browser για να καταγράψετε το τεστ σας:

![Chrome DevTools Recorder](/img/recorder/demo.gif)

Στο επόμενο βήμα, κάντε κλικ στο _"Replay"_ για να ελέγξετε αν η καταγραφή ήταν επιτυχής και κάνει αυτό που θέλατε. Αν όλα είναι εντάξει, κάντε κλικ στο εικονίδιο [εξαγωγής](https://developer.chrome.com/docs/devtools/recorder/reference/#recorder-extension) και επιλέξτε _"Export as a WebdriverIO Test Script"_:

Η επιλογή _"Export as a WebdriverIO Test Script"_ είναι διαθέσιμη μόνο αν εγκαταστήσετε την επέκταση [WebdriverIO Chrome Recorder](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn).


![Chrome DevTools Recorder](/img/recorder/export.gif)

Αυτό ήταν!

## Εξαγωγή καταγραφής {#export-recording}

Αν εξαγάγατε τη ροή ως σενάριο τεστ WebdriverIO, θα πρέπει να γίνει λήψη ενός σεναρίου που μπορείτε να αντιγράψετε και να επικολλήσετε στη σουίτα τεστ σας. Για παράδειγμα, η παραπάνω καταγραφή μοιάζει ως εξής:

```ts
describe("My WebdriverIO Test", function () {
  it("tests My WebdriverIO Test", function () {
    await browser.setWindowSize(1026, 688)
    await browser.url("https://webdriver.io/")
    await browser.$("#__docusaurus > div.main-wrapper > header > div").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div:nth-child(1) > a:nth-child(3)").click()rec
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > div > a").click()
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > ul > li:nth-child(2) > a").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div.navbar__items.navbar__items--right > div.searchBox_qEbK > button > span.DocSearch-Button-Container > span").click()
    await browser.$("#docsearch-input").setValue("click")
    await browser.$("#docsearch-item-0 > a > div > div.DocSearch-Hit-content-wrapper > span").click()
  });
});
```

Φροντίστε να επανεξετάσετε ορισμένους από τους locators και να τους αντικαταστήσετε με πιο ανθεκτικούς [τύπους selectors](/docs/selectors), αν χρειάζεται. Μπορείτε επίσης να εξαγάγετε τη ροή ως αρχείο JSON και να χρησιμοποιήσετε το πακέτο [`@wdio/chrome-recorder`](https://github.com/webdriverio/chrome-recorder) για να τη μετατρέψετε σε πραγματικό σενάριο τεστ.

## Επόμενα βήματα {#next-steps}

Μπορείτε να χρησιμοποιήσετε αυτή τη ροή για να δημιουργείτε εύκολα τεστ για τις εφαρμογές σας. Το Chrome DevTools Recorder διαθέτει διάφορες επιπλέον δυνατότητες, π.χ.:

- [Προσομοίωση αργού δικτύου](https://developer.chrome.com/docs/devtools/recorder/#simulate-slow-network) ή
- [Μέτρηση της απόδοσης των τεστ σας](https://developer.chrome.com/docs/devtools/recorder/#measure)

Φροντίστε να ρίξετε μια ματιά στην [τεκμηρίωσή](https://developer.chrome.com/docs/devtools/recorder) του.