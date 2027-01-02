---
id: vscode-extensions
title: Δοκιμές Επεκτάσεων VS Code
description: "Δοκιμάστε επεκτάσεις VS Code από άκρο σε άκρο στο desktop IDE ή ως web extensions με το WebdriverIO και το VS Code service."
---

Το WebdriverIO σας επιτρέπει να δοκιμάζετε απρόσκοπτα τις επεκτάσεις σας για το [VS Code](https://code.visualstudio.com/) από άκρο σε άκρο στο VS Code Desktop IDE ή ως web extension. Χρειάζεται μόνο να δώσετε τη διαδρομή προς την επέκτασή σας και το framework αναλαμβάνει τα υπόλοιπα. Με το [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service) φροντίζονται όλα αυτά και πολλά ακόμη:

- 🏗️ Εγκατάσταση του VSCode (είτε stable, είτε insiders, είτε μιας συγκεκριμένης έκδοσης)
- ⬇️ Λήψη του Chromedriver που αντιστοιχεί στη δεδομένη έκδοση του VSCode
- 🚀 Σας δίνει πρόσβαση στο VSCode API μέσα από τα tests σας
- 🖥️ Εκκίνηση του VSCode με προσαρμοσμένες ρυθμίσεις χρήστη (συμπεριλαμβανομένης υποστήριξης για VSCode σε Ubuntu, MacOS και Windows)
- 🌐 Ή εξυπηρέτηση του VSCode από έναν server ώστε να είναι προσβάσιμο από οποιονδήποτε browser για τη δοκιμή web extensions
- 📔 Αρχικοποίηση page objects με locators που αντιστοιχούν στην έκδοση του VSCode σας

## Ξεκινώντας {#getting-started}

Για να ξεκινήσετε ένα νέο έργο WebdriverIO, εκτελέστε:

```sh
npm create wdio@latest ./
```

Ένας οδηγός εγκατάστασης θα σας καθοδηγήσει στη διαδικασία. Βεβαιωθείτε ότι επιλέγετε _"VS Code Extension Testing"_ όταν σας ρωτήσει τι είδους δοκιμές θέλετε να κάνετε, και στη συνέχεια απλώς διατηρήστε τις προεπιλογές ή τροποποιήστε τις ανάλογα με τις προτιμήσεις σας.

## Παράδειγμα Διαμόρφωσης {#example-configuration}

Για να χρησιμοποιήσετε το service πρέπει να προσθέσετε το `vscode` στη λίστα των services σας, προαιρετικά ακολουθούμενο από ένα αντικείμενο διαμόρφωσης. Αυτό θα κάνει το WebdriverIO να κατεβάσει τα δεδομένα binaries του VSCode και την κατάλληλη έκδοση του Chromedriver:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'vscode',
        browserVersion: '1.71.0', // "insiders" or "stable" for latest VSCode version
        'wdio:vscodeOptions': {
            extensionPath: __dirname,
            userSettings: {
                "editor.fontSize": 14
            }
        }
    }],
    services: ['vscode'],
    /**
     * προαιρετικά μπορείτε να ορίσετε τη διαδρομή όπου το WebdriverIO αποθηκεύει όλα
     * τα binaries του VSCode και του Chromedriver, π.χ.:
     * services: [['vscode', { cachePath: __dirname }]]
     */
    // ...
};
```

Αν ορίσετε το `wdio:vscodeOptions` με οποιοδήποτε άλλο `browserName` εκτός από `vscode`, π.χ. `chrome`, το service θα εξυπηρετήσει την επέκταση ως web extension. Αν κάνετε δοκιμές στο Chrome δεν απαιτείται επιπλέον driver service, π.χ.:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'chrome',
        'wdio:vscodeOptions': {
            extensionPath: __dirname
        }
    }],
    services: ['vscode'],
    // ...
};
```

_Σημείωση:_ κατά τη δοκιμή web extensions μπορείτε να επιλέξετε μόνο μεταξύ `stable` ή `insiders` ως `browserVersion`.

### Ρύθμιση TypeScript {#typescript-setup}

Στο `tsconfig.json` σας βεβαιωθείτε ότι έχετε προσθέσει το `wdio-vscode-service` στη λίστα των types σας:

```json
{
    "compilerOptions": {
        "types": [
            "node",
            "webdriverio/async",
            "@wdio/mocha-framework",
            "expect-webdriverio",
            "wdio-vscode-service"
        ],
        "target": "es2020",
        "moduleResolution": "node16"
    }
}
```

## Χρήση {#usage}

Στη συνέχεια μπορείτε να χρησιμοποιήσετε τη μέθοδο `getWorkbench` για να αποκτήσετε πρόσβαση στα page objects για τους locators που αντιστοιχούν στην επιθυμητή έκδοση του VSCode:

```ts
describe('WDIO VSCode Service', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toBe('[Extension Development Host] - README.md - wdio-vscode-service - Visual Studio Code')
    })
})
```

Από εκεί μπορείτε να αποκτήσετε πρόσβαση σε όλα τα page objects χρησιμοποιώντας τις κατάλληλες μεθόδους page object. Μάθετε περισσότερα για όλα τα διαθέσιμα page objects και τις μεθόδους τους στα [page object docs](https://webdriverio-community.github.io/wdio-vscode-service/).

### Πρόσβαση στα VSCode APIs {#accessing-vscode-apis}

Αν θέλετε να εκτελέσετε συγκεκριμένους αυτοματισμούς μέσω του [VSCode API](https://code.visualstudio.com/api/references/vscode-api) μπορείτε να το κάνετε εκτελώντας απομακρυσμένες εντολές μέσω της προσαρμοσμένης εντολής `executeWorkbench`. Αυτή η εντολή επιτρέπει την απομακρυσμένη εκτέλεση κώδικα από το test σας μέσα στο περιβάλλον του VSCode και παρέχει πρόσβαση στο VSCode API. Μπορείτε να περάσετε αυθαίρετες παραμέτρους στη συνάρτηση, οι οποίες στη συνέχεια θα μεταβιβαστούν σε αυτήν. Το αντικείμενο `vscode` θα περνιέται πάντα ως πρώτο όρισμα, ακολουθούμενο από τις παραμέτρους της εξωτερικής συνάρτησης. Σημειώστε ότι δεν μπορείτε να αποκτήσετε πρόσβαση σε μεταβλητές εκτός του scope της συνάρτησης, καθώς το callback εκτελείται απομακρυσμένα. Ακολουθεί ένα παράδειγμα:

```ts
const workbench = await browser.getWorkbench()
await browser.executeWorkbench((vscode, param1, param2) => {
    vscode.window.showInformationMessage(`I am an ${param1} ${param2}!`)
}, 'API', 'call')

const notifs = await workbench.getNotifications()
console.log(await notifs[0].getMessage()) // εμφανίζει: "I am an API call!"
```

Για την πλήρη τεκμηρίωση των page objects, ανατρέξτε στα [docs](https://webdriverio-community.github.io/wdio-vscode-service/modules.html). Μπορείτε να βρείτε διάφορα παραδείγματα χρήσης στη [σουίτα δοκιμών αυτού του έργου](https://github.com/webdriverio-community/wdio-vscode-service/blob/main/test/specs).

## Περισσότερες Πληροφορίες {#more-information}

Μπορείτε να μάθετε περισσότερα για το πώς να διαμορφώσετε το [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service) και πώς να δημιουργήσετε προσαρμοσμένα page objects στα [service docs](/docs/wdio-vscode-service). Μπορείτε επίσης να παρακολουθήσετε την παρακάτω ομιλία του [Christian Bromann](https://twitter.com/bromann) με θέμα [_Testing Complex VSCode Extensions With the Power of Web Standards_](https://www.youtube.com/watch?v=PhGNTioBUiU):

<LiteYouTubeEmbed
    id="PhGNTioBUiU"
    title="Testing Complex VSCode Extensions With the Power of Web Standards"
/>