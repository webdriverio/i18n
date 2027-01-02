---
id: browsingContext
title: Το αντικείμενο BrowsingContext
description: Κρατήστε μια καρτέλα, ένα παράθυρο ή ένα frame ως αντικείμενο και εκτελέστε εντολές σε αυτό απευθείας, χωρίς να αλλάξετε τη συνεδρία σε αυτό.
---

Ένα browsing context είναι μια καρτέλα, ένα παράθυρο ή ένα frame που κρατάτε ως αντικείμενο. Οι εντολές που καλείτε σε αυτό εκτελούνται σε εκείνη την καρτέλα ή το frame, ενώ η συνεδρία και κάθε άλλο context παραμένουν εκεί που βρίσκονται. Από την έκδοση v10, με αυτόν τον τρόπο λειτουργεί το WebdriverIO με καρτέλες, παράθυρα και frames σε μια συνεδρία WebDriver BiDi, και αντικαθιστά εκεί τις `switchWindow()` και `switchFrame()`.

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## Λήψη ενός browsing context {#get-a-browsing-context}

| Κλήση | Επιστρέφει |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | Το πρώτο context ανώτατου επιπέδου της συνεδρίας, αφού πλοηγηθεί σε αυτό. Η `browser.url()` πλοηγεί πάντα αυτό το context. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | Μια νέα καρτέλα (`type: 'tab'`) ή ένα νέο παράθυρο, μόλις φορτωθεί η σελίδα του. Η συνεδρία δεν μεταβαίνει σε αυτό. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | Κάθε ανοιχτό context ανώτατου επιπέδου (καρτέλες και παράθυρα, όχι frames), π.χ. μια καρτέλα που άνοιξε η ίδια η σελίδα. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | Ένα frame ενός context, συμπεριλαμβανομένων των cross-origin και των εμφωλευμένων. |

Κρατήστε το αντικείμενο και καλέστε εντολές σε αυτό. Δεν υπάρχει «τρέχουσα» καρτέλα ή frame μεταξύ των οποίων πρέπει να γίνεται εναλλαγή, επομένως τα contexts μπορούν επίσης να χρησιμοποιηθούν παράλληλα:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## Συνεδρίες WebDriver BiDi και Classic {#webdriver-bidi-and-classic-sessions}

Τα browsing contexts απαιτούν μια συνεδρία WebDriver BiDi, η οποία είναι η προεπιλογή από την έκδοση v10 για Chrome, Edge και Firefox. Σε μια συνεδρία WebDriver Classic, π.χ. με Appium ή Safari, υπάρχει μόνο το τρέχον context της συνεδρίας. Εκεί:

- Η `browser.url()` επιστρέφει έναν αντικαταστάτη για τον browser. Εντολές όπως `$`, `execute` ή `getTitle` εκτελούνται στον browser, τα `url`, `isFrame` και `parent` περιγράφουν την τρέχουσα σελίδα, και το `contextId` είναι `undefined`.
- Οι `frame()`, `navigate()` και `activate()` απορρίπτονται και αναφέρουν την εντολή Classic που πρέπει να χρησιμοποιηθεί αντί αυτών: [`browser.switchFrame()`](/docs/api/browser/switchFrame), [`browser.url()`](/docs/api/browser/url) ή [`browser.switchWindow()`](/docs/api/browser/switchWindow).

Ελέγξτε το `browser.isBidi` όταν ο ίδιος κώδικας εκτελείται και στα δύο είδη συνεδρίας.

## Ιδιότητες {#properties}

| Όνομα | Τύπος | Λεπτομέρειες |
| ---- | ---- | ------- |
| `contextId` | `String` | Το id του browsing context του WebDriver BiDi. `undefined` σε μια συνεδρία Classic. |
| `url` | `String` | Η URL στην οποία πλοηγήθηκε τελευταία φορά το context με `browser.url()`, `navigate()` ή `newWindow()`. Οι πλοηγήσεις που κάνει η ίδια η σελίδα (σύνδεσμοι, `location`, `history.pushState`) εμφανίζονται μόνο μετά από [`getUrl()`](/docs/api/browsingContext/getUrl). |
| `isFrame` | `Boolean` | `true` για ένα frame, `false` για μια καρτέλα ή ένα παράθυρο. |
| `parent` | `BrowsingContext \| undefined` | Για ένα frame, το context στο οποίο κλήθηκε η `frame()` (ή το ενδιάμεσο frame, για ένα frame εμφωλευμένο βαθύτερα). `undefined` για μια καρτέλα ή ένα παράθυρο. |
| `browser` | `Browser` | Το [αντικείμενο browser](/docs/api/browser) της συνεδρίας. |
| `request` | `Request \| undefined` | Πληροφορίες φόρτωσης της τελευταίας πλοήγησης μέσω `browser.url()` ή `navigate()`: URL, headers, απόκριση, ανακατευθύνσεις και τα αιτήματα που έκανε η σελίδα. |
| `sessionId` | `String` | Το id της συνεδρίας, ίδιο με το `browser.sessionId`. |
| `capabilities` | `Object` | Τα capabilities της συνεδρίας, ίδια με το `browser.capabilities`. |
| `options` | `Object` | Οι επιλογές του WebdriverIO, ίδιες με το `browser.options`. |
| `isBidi` | `Boolean` | Αν η συνεδρία χρησιμοποιεί WebDriver BiDi. |
| `isMobile` | `Boolean` | Αν η συνεδρία αυτοματοποιεί μια κινητή συσκευή. |

## Μέθοδοι {#methods}

### Εντολές ενός browsing context {#commands-of-a-browsing-context}

Αυτές οι εντολές ενεργούν στο context στο οποίο καλούνται. Καθεμία έχει τη δική της σελίδα αναφοράς.

| Εντολή | Λεπτομέρειες |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | Λήψη ενός frame αυτού του context ως ξεχωριστό browsing context. |
| [`navigate`](/docs/api/browsingContext/navigate) | Πλοήγηση αυτού του context, με τις ίδιες επιλογές με την `browser.url()`. |
| [`refresh`](/docs/api/browsingContext/refresh) | Επαναφόρτωση αυτού του context. Ένα frame επαναφορτώνει μόνο το δικό του έγγραφο. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | Μετακίνηση στο ιστορικό αυτής της καρτέλας ή του παραθύρου. |
| [`activate`](/docs/api/browsingContext/activate) | Φέρνει αυτή την καρτέλα ή το παράθυρο στο προσκήνιο. |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | Κλείσιμο αυτής της καρτέλας ή του παραθύρου. |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | Ανάγνωση του τίτλου ή της URL του εγγράφου που εμφανίζεται σε αυτό το context. |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | Απάντηση ή ανάγνωση του user prompt που είναι ανοιχτό σε αυτό το context. |

### Εντολές browser που εκτελούνται σε ένα context {#browser-commands-that-run-in-a-context}

Αυτές είναι οι ομώνυμες [εντολές browser](/docs/api/browser), που εφαρμόζονται σε αυτό το context αντί για το πρώτο context της συνεδρίας. Δέχονται τα ίδια ορίσματα.

| Εντολή | Σε ένα browsing context |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | Εύρεση στοιχείων στο έγγραφο αυτού του context. |
| [`execute`](/docs/api/browser/execute) | Εκτέλεση ενός script στο έγγραφο αυτού του context. |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | Αποστολή εισόδου σε αυτό το context, ακόμη και όταν είναι καρτέλα στο παρασκήνιο. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | Καταγραφή αυτού του context. |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | Ανάγνωση και αλλαγή των cookies του storage partition αυτού του context. |
| [`setViewport`](/docs/api/browser/setViewport) | Αλλαγή μεγέθους του viewport αυτής της καρτέλας ή του παραθύρου. |
| [`addInitScript`](/docs/api/browser/addInitScript) | Εκτέλεση ενός script πριν από τα scripts της σελίδας, μόνο σε αυτή την καρτέλα ή το παράθυρο. |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | Mock των αιτημάτων μόνο αυτής της καρτέλας ή του παραθύρου. Ένα mock τερματίζεται όταν κλείνει η καρτέλα του. Οι `mockClearAll` και `mockRestoreAll` επηρεάζουν μόνο τα mocks αυτής της καρτέλας. |
| [`emulate`](/docs/api/browser/emulate) | Εξομοίωση μιας ιδιότητας της συσκευής, π.χ. της γεωγραφικής θέσης ή του ρολογιού, μόνο σε αυτή την καρτέλα ή το παράθυρο. |
| [`restore`](/docs/api/browser/restore) | Επαναφορά των εξομοιώσεων, όπως η `browser.restore()`. |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | Ίδιες με αυτές στον browser. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // τα αιτήματα του `tab` λαμβάνουν την mocked απόκριση, τα αιτήματα του `page` φτάνουν στον server
})
```

Όταν ένα mock σε επίπεδο συνεδρίας από την `browser.mock()` έχει την ίδια URL, το mock της καρτέλας απαντά στην καρτέλα του και το mock σε επίπεδο συνεδρίας απαντά σε όλες τις άλλες καρτέλες. Αυτό ισχύει και για τις δύο σειρές δημιουργίας. Ένα mock της καρτέλας που απλώς καταγράφει αιτήματα, ή που έχει εξαντλήσει τις κλήσεις `once` του (`respondOnce`), δεν εμποδίζει το mock σε επίπεδο συνεδρίας.

Ένα mock μιας καρτέλας μπορεί να περιμένει την απόκριση, για παράδειγμα με ένα φίλτρο `statusCode`. Στον Chrome, το mock σε επίπεδο συνεδρίας απαντά όταν η απόκριση δεν ταιριάζει με αυτό το φίλτρο. Στον Firefox, ένα mock που περιμένει την απόκριση δεν μπορεί να στείλει body αφού το αίτημα έχει αποσταλεί. Υποχωρεί σε ένα mock σε επίπεδο συνεδρίας που απαντά νωρίς, και το WebdriverIO καταγράφει μία προειδοποίηση για αυτό το mock. Δείτε [Ποιο mock απαντά σε ένα αίτημα](/docs/api/mock#which-mock-answers-a-request).

### Μόνο ανώτατου επιπέδου {#top-level-only}

Ένα frame μοιράζεται το ιστορικό, το viewport, το δίκτυο και την εξομοίωση της καρτέλας του, επομένως αυτές οι εντολές απορρίπτονται σε ένα frame με `` `<command>` is only available on a top-level browsing context ``. Καλέστε τις στην καρτέλα: `frame.parent` μέχρι το `parent` να είναι `undefined`, ή στο context στο οποίο καλέσατε την `frame()`.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### Μη διαθέσιμες σε ένα browsing context {#not-available-on-a-browsing-context}

Οι εντολές συνεδρίας, όπως οι `deleteSession`, `newWindow` ή `browsingContexts`, υπάρχουν μόνο στο [αντικείμενο browser](/docs/api/browser). Το ίδιο ισχύει και για τις προσαρμοσμένες εντολές: οι [`addCommand`](/docs/customcommands) και `overwriteCommand` απορρίπτονται σε ένα context, καταχωρίστε τες στο `browser`.

### Συμβάντα {#events}

Οι `on`, `once`, `off`, `emit`, `removeListener` και `removeAllListeners` καταχωρίζουν listeners στον browser, επομένως τα συμβάντα είναι αυτά ολόκληρης της συνεδρίας. Για παράδειγμα, ένα συμβάν [`dialog`](/docs/api/dialog) ενεργοποιείται για ένα prompt σε οποιαδήποτε καρτέλα ή frame.

## Στοιχεία ενός browsing context {#elements-of-a-browsing-context}

Ένα στοιχείο που λαμβάνετε μέσω ενός context ανήκει σε αυτό το context. Οι εντολές στοιχείων όπως `click`, `setValue` ή `getText` εκτελούνται στο έγγραφο αυτού του context, ακόμη και όταν είναι καρτέλα στο παρασκήνιο ή frame. Ακολουθούν την προδιαγραφή WebDriver όπως κάνουν οι drivers, επομένως επιστρέφουν τα ίδια αποτελέσματα και τα ίδια σφάλματα (π.χ. `element click intercepted`) με ένα στοιχείο της σελίδας στο προσκήνιο. Οι `getComputedRole` και `getComputedLabel` απορρίπτονται για ένα στοιχείο ενός context διαφορετικού από το πρώτο context της συνεδρίας.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // εμφανίζει: "BOTTOM"
```

## Αντιμετώπιση προβλημάτων {#troubleshooting}

| Σφάλμα | Αιτία και λύση |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Καλέστε την [`frame()`](/docs/api/browsingContext/frame) στο context που επιστρέφεται από την `browser.url()` ή την `browser.newWindow()`. |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Κρατήστε το context που επιστρέφεται από την `browser.url()` ή την `browser.newWindow()`, ή βρείτε ένα με την `browser.browsingContexts()`. |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | Η συνεδρία είναι συνεδρία Classic (π.χ. Appium ή Safari). Χρησιμοποιήστε την εντολή Classic που αναφέρει το μήνυμα. |
| `` `<command>` is only available on a top-level browsing context `` | Η εντολή κλήθηκε σε ένα frame. Καλέστε τη στην καρτέλα του frame, δείτε [Μόνο ανώτατου επιπέδου](#top-level-only). |
| `` `addCommand` is only available on the browser, not on a browsing context `` | Καταχωρίστε τις προσαρμοσμένες εντολές στο `browser`. |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | Η σελίδα που περιείχε το frame πλοηγήθηκε αλλού. Λάβετε ξανά το frame με την `frame()` στη νέα σελίδα. |

## Σχετικά {#related}

- [Το αντικείμενο Browser](/docs/api/browser)
- [Μετάβαση στην v10: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [Διάλογοι](/docs/api/dialog)