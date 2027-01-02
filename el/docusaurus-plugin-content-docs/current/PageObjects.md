---
id: pageobjects
title: Μοτίβο Page Object
description: "Δομήστε τα τεστ σας με το μοτίβο page object μεταφέροντας τους selectors και τις ενέργειες που αφορούν συγκεκριμένες σελίδες σε επαναχρησιμοποιήσιμες κλάσεις σελίδων, και περάστε τες στα τεστ του Vitest ως fixtures."
---

Η έκδοση 5 του WebdriverIO σχεδιάστηκε με γνώμονα την υποστήριξη του μοτίβου Page Object. Με την εισαγωγή της αρχής "τα elements ως πολίτες πρώτης κατηγορίας", είναι πλέον δυνατό να δημιουργηθούν μεγάλες σουίτες τεστ χρησιμοποιώντας αυτό το μοτίβο.

Δεν απαιτούνται επιπλέον πακέτα για τη δημιουργία page objects. Αποδεικνύεται ότι οι καθαρές, σύγχρονες κλάσεις παρέχουν όλα τα απαραίτητα χαρακτηριστικά που χρειαζόμαστε:

- κληρονομικότητα μεταξύ page objects
- lazy loading των elements
- ενθυλάκωση μεθόδων και ενεργειών

Ο στόχος της χρήσης page objects είναι η αφαίρεση κάθε πληροφορίας σελίδας από τα πραγματικά τεστ. Ιδανικά, θα πρέπει να αποθηκεύετε όλους τους selectors ή τις συγκεκριμένες οδηγίες που είναι μοναδικές για μια συγκεκριμένη σελίδα σε ένα page object, ώστε να μπορείτε να εκτελείτε το τεστ σας ακόμα και αφού έχετε επανασχεδιάσει πλήρως τη σελίδα σας.

## Δημιουργία Ενός Page Object {#making-a-page-object}

Πρώτα απ' όλα, χρειαζόμαστε ένα κύριο page object που το ονομάζουμε `Page.js`. Θα περιέχει γενικούς selectors ή μεθόδους από τις οποίες θα κληρονομούν όλα τα page objects.

```js
// Page.js
export default class Page {
    constructor() {
        this.title = 'My Page'
    }

    async open (path) {
        await browser.url(path)
    }
}
```

Πάντα θα κάνουμε `export` ένα instance ενός page object και ποτέ δεν θα δημιουργούμε αυτό το instance μέσα στο τεστ. Εφόσον γράφουμε end-to-end τεστ, θεωρούμε πάντα τη σελίδα ως μια κατασκευή χωρίς κατάσταση (stateless)&mdash;ακριβώς όπως κάθε HTTP request είναι μια stateless κατασκευή.

Βεβαίως, ο browser μπορεί να φέρει πληροφορίες session και επομένως να εμφανίζει διαφορετικές σελίδες βάσει διαφορετικών sessions, αλλά αυτό δεν θα πρέπει να αντικατοπτρίζεται μέσα σε ένα page object. Τέτοιου είδους αλλαγές κατάστασης θα πρέπει να βρίσκονται στα πραγματικά σας τεστ.

Ας ξεκινήσουμε να ελέγχουμε την πρώτη σελίδα. Για λόγους επίδειξης, χρησιμοποιούμε τον ιστότοπο [The Internet](http://the-internet.herokuapp.com) του [Elemental Selenium](http://elementalselenium.com) ως πειραματόζωο. Ας προσπαθήσουμε να δημιουργήσουμε ένα παράδειγμα page object για τη [σελίδα σύνδεσης](http://the-internet.herokuapp.com/login).

## Χρήση `Get` Για Τους Selectors Σας {#get--ing-your-selectors}

Το πρώτο βήμα είναι να γράψουμε όλους τους σημαντικούς selectors που απαιτούνται στο αντικείμενο `login.page` ως συναρτήσεις getter:

```js
// login.page.js
import Page from './page'

class LoginPage extends Page {

    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }
    get headerLinks () { return $$('#header a') }

    async open () {
        await super.open('login')
    }

    async submit () {
        await this.submitBtn.click()
    }

}

export default new LoginPage()
```

Ο ορισμός selectors σε συναρτήσεις getter μπορεί να φαίνεται λίγο περίεργος, αλλά είναι πραγματικά χρήσιμος. Αυτές οι συναρτήσεις αξιολογούνται _όταν προσπελαύνετε την ιδιότητα_, όχι όταν δημιουργείτε το αντικείμενο. Έτσι, πάντα ζητάτε το element πριν εκτελέσετε μια ενέργεια σε αυτό.

## Αλυσιδωτές Εντολές {#chaining-commands}

Το WebdriverIO θυμάται εσωτερικά το τελευταίο αποτέλεσμα μιας εντολής. Αν συνδέσετε αλυσιδωτά μια εντολή element με μια εντολή ενέργειας, βρίσκει το element από την προηγούμενη εντολή και χρησιμοποιεί το αποτέλεσμα για να εκτελέσει την ενέργεια. Έτσι μπορείτε να αφαιρέσετε τον selector (πρώτη παράμετρο) και η εντολή γίνεται τόσο απλή όσο:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Που είναι ουσιαστικά το ίδιο με:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

ή

```js
await $('#username').setValue('Max Mustermann')
```

## Χρήση Page Objects Στα Τεστ Σας {#using-page-objects-in-your-tests}

Αφού ορίσετε τα απαραίτητα elements και τις μεθόδους για τη σελίδα, μπορείτε να αρχίσετε να γράφετε το τεστ για αυτήν. Το μόνο που χρειάζεται να κάνετε για να χρησιμοποιήσετε το page object είναι να το κάνετε `import` (ή `require`). Αυτό είναι όλο!

Εφόσον κάνατε export ένα ήδη δημιουργημένο instance του page object, η εισαγωγή του σας επιτρέπει να αρχίσετε να το χρησιμοποιείτε αμέσως.

Αν χρησιμοποιείτε ένα framework assertions, τα τεστ σας μπορούν να γίνουν ακόμα πιο εκφραστικά:

```js
// login.spec.js
import LoginPage from '../pageobjects/login.page'

describe('login form', () => {
    it('should deny access with wrong creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('foo')
        await LoginPage.password.setValue('bar')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('Your username is invalid!')
    })

    it('should allow access with correct creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('tomsmith')
        await LoginPage.password.setValue('SuperSecretPassword!')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('You logged into a secure area!')
    })
})
```

Από δομική άποψη, είναι λογικό να διαχωρίζετε τα αρχεία spec και τα page objects σε διαφορετικούς καταλόγους. Επιπλέον, μπορείτε να δώσετε σε κάθε page object την κατάληξη: `.page.js`. Αυτό καθιστά πιο σαφές ότι εισάγετε ένα page object.

## Page Objects Ως Fixtures {#page-objects-as-fixtures}

Με το [framework Vitest](vitest-framework) μπορείτε να παραδίδετε τα page objects στα τεστ σας ως [Vitest fixtures](https://vitest.dev/guide/test-context.html#test-extend) αντί να εισάγετε ένα κοινόχρηστο instance. Κάθε τεστ παίρνει τότε ένα νέο page object, δηλώνει στην υπογραφή του ποιες σελίδες χρειάζεται και μπορεί να βασίζεται σε setup και teardown (άνοιγμα της σελίδας, σύνδεση, αποσύνδεση) που εκτελεί το fixture γύρω από αυτό. Τα Mocha, Jasmine και Cucumber δεν διαθέτουν fixtures, οπότε συνεχίστε να χρησιμοποιείτε exported instances εκεί.

Κάντε export την κλάση δίπλα στο instance, ώστε ένα fixture να μπορεί να δημιουργήσει το δικό του αντικείμενο:

```ts title="test/pageobjects/page.ts"
export default class Page {
    async open (path: string) {
        await browser.url(path)
    }
}
```

```ts title="test/pageobjects/login.page.ts"
import Page from './page.js'

export class LoginPage extends Page {
    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }

    async open () {
        await super.open('/login')
    }

    async login (username: string, password: string) {
        await this.username.setValue(username)
        await this.password.setValue(password)
        await this.submitBtn.click()
    }
}

export default new LoginPage()
```

```ts title="test/pageobjects/secure.page.ts"
import Page from './page.js'

export class SecurePage extends Page {
    get flash () { return $('#flash') }
    get logoutBtn () { return $('a[href="/logout"]') }

    async logout () {
        await this.logoutBtn.click()
    }
}

export default new SecurePage()
```

Ορίστε τα fixtures μία φορά με το `test.extend`. Ο κώδικας πριν από το `use()` είναι το setup, ο κώδικας μετά από αυτό είναι το teardown, και ένα fixture μπορεί να εξαρτάται από ένα άλλο fixture κάνοντας destructuring σε αυτό:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Το Vitest απαιτεί το πρώτο όρισμα να γίνεται destructuring, ακόμα και όταν δεν χρησιμοποιείται κανένα fixture
    // eslint-disable-next-line no-empty-pattern
    loginPage: async ({}, use) => {
        const loginPage = new LoginPage()
        await loginPage.open()
        await use(loginPage)
    },
    securePage: async ({ loginPage }, use) => {
        await loginPage.login('tomsmith', 'SuperSecretPassword!')
        const securePage = new SecurePage()
        await use(securePage)
        await securePage.logout()
    }
})
```

Κάντε import αυτό το `test` στα specs σας και ζητήστε τα page objects με το όνομά τους. Ένα fixture εκτελείται μόνο για τα τεστ που το χρησιμοποιούν, οπότε το `securePage` (και η σύνδεση που χρειάζεται) παραλείπεται στο πρώτο τεστ:

```ts title="test/specs/login.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('login form', () => {
    test('should deny access with wrong creds', async ({ loginPage }) => {
        await loginPage.login('foo', 'bar')
        await expect(loginPage.flash).toHaveText('Your username is invalid!', { containing: true })
    })

    test('should allow access with correct creds', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })
})
```

Το `expect` είναι η global βιβλιοθήκη assertions του WebdriverIO. Μην το κάνετε import από το `vitest` (δείτε [Globals και TypeScript](vitest-framework#globals-and-typescript)).

Τα fixtures λειτουργούν επίσης με το `test.concurrent`. Το setup και το teardown των fixtures εκτελούνται μέσα στο τεστ, οπότε οι εντολές τους στοχεύουν το δικό του παράθυρο του τεστ. Χρησιμοποιήστε `parallelMode: 'userContexts'` για fixtures που κάνουν σύνδεση, επειδή με το `'contexts'` όλα τα ταυτόχρονα τεστ μοιράζονται τα cookies, και η αποσύνδεση ενός τεστ θα τερμάτιζε τα sessions των υπολοίπων:

```ts title="test/specs/secure.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('secure area', () => {
    test.concurrent('shows the welcome message', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })

    test.concurrent('shows the logout button', async ({ securePage }) => {
        await expect(securePage.logoutBtn).toBeDisplayed()
    })
})
```

## Προχωρώντας Παραπέρα {#going-further}

Αυτή είναι η βασική αρχή για το πώς να γράφετε page objects με το WebdriverIO. Μπορείτε όμως να δημιουργήσετε πολύ πιο σύνθετες δομές page objects από αυτή! Για παράδειγμα, μπορεί να έχετε συγκεκριμένα page objects για modals ή να χωρίσετε ένα τεράστιο page object σε διαφορετικές κλάσεις (καθεμία από τις οποίες αντιπροσωπεύει ένα διαφορετικό τμήμα της συνολικής ιστοσελίδας) που κληρονομούν από το κύριο page object. Το μοτίβο παρέχει πραγματικά πολλές δυνατότητες για τον διαχωρισμό των πληροφοριών της σελίδας από τα τεστ σας, κάτι που είναι σημαντικό για να διατηρείτε τη σουίτα τεστ σας δομημένη και σαφή καθώς το project και ο αριθμός των τεστ μεγαλώνουν.

Μπορείτε να βρείτε αυτό το παράδειγμα (και ακόμα περισσότερα παραδείγματα page objects) στον [φάκελο `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) στο GitHub.