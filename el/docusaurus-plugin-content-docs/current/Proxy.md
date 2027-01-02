---
id: proxy
title: Ρύθμιση Proxy
description: "Δρομολογήστε αιτήματα μέσω ενός proxy, είτε μεταξύ των tests σας και του driver είτε μεταξύ του browser και του διαδικτύου."
---

Μπορείτε να δρομολογήσετε δύο διαφορετικούς τύπους αιτημάτων μέσω ενός proxy:

- σύνδεση μεταξύ του test script σας και του browser driver (ή του WebDriver endpoint)
- σύνδεση μεταξύ του browser και του διαδικτύου

## Proxy Μεταξύ Driver Και Test {#proxy-between-driver-and-test}

Αν η εταιρεία σας διαθέτει εταιρικό proxy (π.χ. στο `http://my.corp.proxy.com:9090`) για όλα τα εξερχόμενα αιτήματα, έχετε δύο επιλογές για να ρυθμίσετε το WebdriverIO ώστε να χρησιμοποιεί το proxy:

### Επιλογή 1: Χρήση Μεταβλητών Περιβάλλοντος (Συνιστάται) {#option-1-using-environment-variables-recommended}

Από το WebdriverIO v9.12.0 και μετά, μπορείτε απλώς να ορίσετε τις τυπικές μεταβλητές περιβάλλοντος για proxy:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Προαιρετικό: παράκαμψη του proxy για ορισμένους hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Στη συνέχεια εκτελέστε τα tests σας ως συνήθως. Το WebdriverIO θα χρησιμοποιήσει αυτόματα αυτές τις μεταβλητές περιβάλλοντος για τη ρύθμιση του proxy.

### Επιλογή 2: Χρήση του setGlobalDispatcher του undici {#option-2-using-undicis-setglobaldispatcher}

Για πιο προηγμένες ρυθμίσεις proxy ή αν χρειάζεστε προγραμματιστικό έλεγχο, μπορείτε να χρησιμοποιήσετε τη μέθοδο `setGlobalDispatcher` του undici:

#### Εγκατάσταση του undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Από την v10, το WebdriverIO χρησιμοποιεί το `undici` 8. Δεν αναγνωρίζει έναν dispatcher που ορίζεται από το `undici` 6 ή από εκδόσεις του `undici` 7 παλαιότερες της 7.27: σε αυτή την περίπτωση τα αιτήματά του παρακάμπτουν το proxy, χωρίς κανένα σφάλμα.

#### Προσθήκη του setGlobalDispatcher του undici στο αρχείο ρυθμίσεων {#add-undici-setglobaldispatcher-to-your-config-file}

Προσθέστε την ακόλουθη δήλωση require στην αρχή του αρχείου ρυθμίσεών σας.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Περισσότερες πληροφορίες σχετικά με τη ρύθμιση του proxy μπορείτε να βρείτε [εδώ](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Ποια Μέθοδο Πρέπει Να Χρησιμοποιήσω; {#which-method-should-i-use}

- **Χρησιμοποιήστε μεταβλητές περιβάλλοντος** αν θέλετε μια απλή, τυπική προσέγγιση που λειτουργεί σε διαφορετικά εργαλεία και δεν απαιτεί αλλαγές στον κώδικα.
- **Χρησιμοποιήστε το setGlobalDispatcher** αν χρειάζεστε προηγμένες δυνατότητες proxy, όπως προσαρμοσμένο authentication, διαφορετικές ρυθμίσεις proxy ανά περιβάλλον, ή αν θέλετε να ελέγχετε προγραμματιστικά τη συμπεριφορά του proxy.

Και οι δύο μέθοδοι υποστηρίζονται πλήρως και το WebdriverIO θα ελέγξει πρώτα για έναν global dispatcher πριν καταφύγει στις μεταβλητές περιβάλλοντος.

### Sauce Connect Proxy {#sauce-connect-proxy}

Αν χρησιμοποιείτε το [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), εκκινήστε το ως εξής:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Proxy Για Λήψεις Browser Και Driver {#proxy-for-browser-and-driver-downloads}

Το WebdriverIO κατεβάζει τον browser και τον driver που χρειάζεται όταν δεν είναι ακόμη εγκατεστημένοι.

- Οι λήψεις των **Geckodriver και Edgedriver** χρησιμοποιούν τις `HTTPS_PROXY`, `HTTP_PROXY` και `NO_PROXY`. Ένας dispatcher που έχει οριστεί με το `setGlobalDispatcher` υπερισχύει αυτών των μεταβλητών.
- Οι λήψεις των **Chrome, Chromium, Firefox και Chromedriver** χρησιμοποιούν τις `HTTPS_PROXY`, `HTTP_PROXY` και `NO_PROXY` μόνο όταν ισχύει ένα από τα παρακάτω:
  - το πακέτο `proxy-agent` είναι εγκατεστημένο στο project σας:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - το Node.js εκτελείται με την ενσωματωμένη υποστήριξη proxy:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  Το WebdriverIO δεν εγκαθιστά το `proxy-agent` για εσάς, επειδή το δέντρο εξαρτήσεών του έχει security advisories χωρίς διόρθωση. Όταν έχει οριστεί μια μεταβλητή proxy και καμία από τις δύο επιλογές δεν είναι ενεργή, το WebdriverIO καταγράφει μια προειδοποίηση πριν από την πρώτη λήψη.

## Proxy Μεταξύ Browser Και Διαδικτύου {#proxy-between-browser-and-internet}

Για να δρομολογήσετε τη σύνδεση μεταξύ του browser και του διαδικτύου, μπορείτε να ρυθμίσετε ένα proxy, κάτι που μπορεί να είναι χρήσιμο (για παράδειγμα) για την καταγραφή πληροφοριών δικτύου και άλλων δεδομένων με εργαλεία όπως το [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Οι παράμετροι `proxy` μπορούν να εφαρμοστούν μέσω των τυπικών capabilities με τον ακόλουθο τρόπο:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

Για περισσότερες πληροφορίες, ανατρέξτε στην [προδιαγραφή WebDriver](https://w3c.github.io/webdriver/#proxy).