---
id: mocking
title: Mocking
description: "Κάντε mock συναρτήσεις, modules και αιτήματα δικτύου σε component tests του browser runner με τα fn, spyOn και mock από το @wdio/browser-runner."
---

Όταν γράφετε tests, είναι απλώς θέμα χρόνου μέχρι να χρειαστεί να δημιουργήσετε μια «ψεύτικη» έκδοση μιας εσωτερικής — ή εξωτερικής — υπηρεσίας. Αυτό συνήθως αναφέρεται ως mocking. Το WebdriverIO παρέχει βοηθητικές συναρτήσεις για να σας διευκολύνει. Μπορείτε να κάνετε `import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'` για να αποκτήσετε πρόσβαση σε αυτές. Δείτε περισσότερες πληροφορίες σχετικά με τα διαθέσιμα εργαλεία mocking στα [έγγραφα API](/docs/api/modules#wdiobrowser-runner).

## Συναρτήσεις {#functions}

Για να επαληθεύσετε αν ορισμένοι χειριστές συναρτήσεων καλούνται στο πλαίσιο των component tests σας, το module `@wdio/browser-runner` εξάγει βασικά εργαλεία mocking που μπορείτε να χρησιμοποιήσετε για να ελέγξετε αν αυτές οι συναρτήσεις έχουν κληθεί. Μπορείτε να εισάγετε αυτές τις μεθόδους ως εξής:

```js
import { fn, spyOn } from '@wdio/browser-runner'
```

Εισάγοντας το `fn` μπορείτε να δημιουργήσετε μια συνάρτηση spy (mock) για να παρακολουθείτε την εκτέλεσή της, ενώ με το `spyOn` μπορείτε να παρακολουθείτε μια μέθοδο σε ένα ήδη δημιουργημένο αντικείμενο.

<Tabs
  defaultValue="mocks"
  values={[
    {label: 'Mocks', value: 'mocks'},
    {label: 'Spies', value: 'spies'}
  ]
}>
<TabItem value="mocks">

Το πλήρες παράδειγμα βρίσκεται στο αποθετήριο [Component Testing Example](https://github.com/webdriverio/component-testing-examples/blob/main/react-typescript-vite/src/tests/LoginForm.test.tsx).

```ts
import React from 'react'
import { $, expect } from '@wdio/globals'
import { fn } from '@wdio/browser-runner'
import { Key } from 'webdriverio'
import { render } from '@testing-library/react'

import LoginForm from '../components/LoginForm'

describe('LoginForm', () => {
    it('should call onLogin handler if username and password was provided', async () => {
        const onLogin = fn()
        render(<LoginForm onLogin={onLogin} />)
        await $('input[name="username"]').setValue('testuser123')
        await $('input[name="password"]').setValue('s3cret')
        await browser.keys(Key.Enter)

        /**
         * επαλήθευση ότι ο χειριστής κλήθηκε
         */
        expect(onLogin).toBeCalledTimes(1)
        expect(onLogin).toBeCalledWith(expect.equal({
            username: 'testuser123',
            password: 's3cret'
        }))
    })
})
```

</TabItem>
<TabItem value="spies">

Το πλήρες παράδειγμα βρίσκεται στον κατάλογο [examples](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio/browser-runner/lit.test.js).

```js
import { expect, $ } from '@wdio/globals'
import { spyOn } from '@wdio/browser-runner'
import { html, render } from 'lit'
import { SimpleGreeting } from './components/LitComponent.ts'

const getQuestionFn = spyOn(SimpleGreeting.prototype, 'getQuestion')

describe('Lit Component testing', () => {
    it('should render component', async () => {
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! How are you today?')
    })

    it('should render with mocked component function', async () => {
        getQuestionFn.mockReturnValue('Does this work?')
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! Does this work?')
    })
})
```

</TabItem>
</Tabs>

Το WebdriverIO απλώς επανεξάγει εδώ το [`@vitest/spy`](https://www.npmjs.com/package/@vitest/spy), το οποίο είναι μια ελαφριά υλοποίηση spy συμβατή με το Jest που μπορεί να χρησιμοποιηθεί με τους matchers [`expect`](/docs/api/expect-webdriverio) του WebdriverIO. Μπορείτε να βρείτε περισσότερη τεκμηρίωση για αυτές τις mock συναρτήσεις στη [σελίδα του έργου Vitest](https://vitest.dev/api/mock.html).

Φυσικά, μπορείτε επίσης να εγκαταστήσετε και να εισαγάγετε οποιοδήποτε άλλο framework spy, π.χ. το [SinonJS](https://sinonjs.org/), εφόσον υποστηρίζει το περιβάλλον του browser.

## Modules {#modules}

Κάντε mock τοπικά modules ή παρακολουθήστε βιβλιοθήκες τρίτων που καλούνται από κάποιον άλλο κώδικα, επιτρέποντάς σας να ελέγξετε ορίσματα, έξοδο ή ακόμη και να επαναορίσετε την υλοποίησή τους.

Υπάρχουν δύο τρόποι για να κάνετε mock συναρτήσεις: Είτε δημιουργώντας μια mock συνάρτηση για χρήση στον κώδικα των tests, είτε γράφοντας ένα χειροκίνητο mock για να αντικαταστήσετε μια εξάρτηση module.

### Mocking εισαγωγών αρχείων {#mocking-file-imports}

Ας φανταστούμε ότι το component μας εισάγει μια βοηθητική μέθοδο από ένα αρχείο για να χειριστεί ένα κλικ.

```js title=utils.js
export function handleClick () {
    // υλοποίηση του χειριστή
}
```

Στο component μας ο χειριστής κλικ χρησιμοποιείται ως εξής:

```ts title=LitComponent.js
import { handleClick } from './utils.js'

@customElement('simple-button')
export class SimpleButton extends LitElement {
    render() {
        return html`<button @click="${handleClick}">Click me!</button>`
    }
}
```

Για να κάνουμε mock το `handleClick` από το `utils.js` μπορούμε να χρησιμοποιήσουμε τη μέθοδο `mock` στο test μας ως εξής:

```js title=LitComponent.test.js
import { expect, $ } from '@wdio/globals'
import { mock, fn } from '@wdio/browser-runner'
import { html, render } from 'lit'

import { SimpleButton } from './LitComponent.ts'
import { handleClick } from './utils.js'

/**
 * mock του named export "handleClick" του αρχείου `utils.ts`
 */
mock('./utils.ts', () => ({
    handleClick: fn()
}))

describe('Simple Button Component Test', () => {
    it('call click handler', async () => {
        render(html`<simple-button />`, document.body)
        await $('simple-button').$('button').click()
        expect(handleClick).toHaveBeenCalledTimes(1)
    })
})
```

### Mocking εξαρτήσεων {#mocking-dependencies}

Ας υποθέσουμε ότι έχουμε μια κλάση που ανακτά χρήστες από το API μας. Η κλάση χρησιμοποιεί το [`axios`](https://github.com/axios/axios) για να καλέσει το API και στη συνέχεια επιστρέφει το χαρακτηριστικό data που περιέχει όλους τους χρήστες:

```js title=users.js
import axios from 'axios';

class Users {
  static all() {
    return axios.get('/users.json').then(resp => resp.data)
  }
}

export default Users
```

Τώρα, για να ελέγξουμε αυτή τη μέθοδο χωρίς να καλέσουμε πραγματικά το API (και έτσι να δημιουργήσουμε αργά και εύθραυστα tests), μπορούμε να χρησιμοποιήσουμε τη συνάρτηση `mock(...)` για να κάνουμε αυτόματα mock το module axios.

Μόλις κάνουμε mock το module, μπορούμε να παρέχουμε ένα [`mockResolvedValue`](https://vitest.dev/api/mock.html#mockresolvedvalue) για το `.get` που επιστρέφει τα δεδομένα με βάση τα οποία θέλουμε να κάνει τους ελέγχους του το test μας. Στην ουσία, λέμε ότι θέλουμε το `axios.get('/users.json')` να επιστρέφει μια ψεύτικη απόκριση.

```js title=users.test.js
import axios from 'axios'; // εισάγει το ορισμένο mock
import { mock, fn } from '@wdio/browser-runner'

import Users from './users.js'

/**
 * mock του default export της εξάρτησης `axios`
 */
mock('axios', () => ({
    default: {
        get: fn()
    }
}))

describe('User API', () => {
    it('should fetch users', async () => {
        const users = [{name: 'Bob'}]
        const resp = {data: users}
        axios.get.mockResolvedValue(resp)

        // ή θα μπορούσατε να χρησιμοποιήσετε το παρακάτω ανάλογα με την περίπτωσή σας:
        // axios.get.mockImplementation(() => Promise.resolve(resp))

        const data = await Users.all()
        expect(data).toEqual(users)
    })
})
```

## Μερικά mocks {#partials}

Μπορείτε να κάνετε mock υποσύνολα ενός module, ενώ το υπόλοιπο module διατηρεί την πραγματική του υλοποίηση:

```js title=foo-bar-baz.js
export const foo = 'foo';
export const bar = () => 'bar';
export default () => 'baz';
```

Το αρχικό module θα περάσει στο mock factory, το οποίο μπορείτε να χρησιμοποιήσετε π.χ. για να κάνετε μερικό mock μιας εξάρτησης:

```js
import { mock, fn } from '@wdio/browser-runner'
import defaultExport, { bar, foo } from './foo-bar-baz.js';

mock('./foo-bar-baz.js', async (originalModule) => {
    // Mock του default export και του named export 'foo'
    // και διάδοση του named export από το αρχικό module
    return {
        __esModule: true,
        ...originalModule,
        default: fn(() => 'mocked baz'),
        foo: 'mocked foo',
    }
})

describe('partial mock', () => {
    it('should do a partial mock', () => {
        const defaultExportResult = defaultExport();
        expect(defaultExportResult).toBe('mocked baz');
        expect(defaultExport).toHaveBeenCalled();

        expect(foo).toBe('mocked foo');
        expect(bar()).toBe('bar');
    })
})
```

## Χειροκίνητα mocks {#manual-mocks}

Τα χειροκίνητα mocks ορίζονται γράφοντας ένα module σε έναν υποκατάλογο `__mocks__/` (δείτε επίσης την επιλογή `automockDir`). Αν το module που κάνετε mock είναι ένα Node module (π.χ.: `lodash`), το mock θα πρέπει να τοποθετηθεί στον κατάλογο `__mocks__` και θα γίνει αυτόματα mock. Δεν χρειάζεται να καλέσετε ρητά το `mock('module_name')`.

Τα scoped modules (γνωστά και ως scoped packages) μπορούν να γίνουν mock δημιουργώντας ένα αρχείο σε μια δομή καταλόγων που αντιστοιχεί στο όνομα του scoped module. Για παράδειγμα, για να κάνετε mock ένα scoped module με όνομα `@scope/project-name`, δημιουργήστε ένα αρχείο στο `__mocks__/@scope/project-name.js`, δημιουργώντας αντίστοιχα τον κατάλογο `@scope/`.

```
.
├── config
├── __mocks__
│   ├── axios.js
│   ├── lodash.js
│   └── @scope
│       └── project-name.js
├── node_modules
└── views
```

Όταν υπάρχει χειροκίνητο mock για ένα συγκεκριμένο module, το WebdriverIO θα χρησιμοποιήσει αυτό το module όταν καλείται ρητά το `mock('moduleName')`. Ωστόσο, όταν το automock έχει οριστεί σε true, η υλοποίηση του χειροκίνητου mock θα χρησιμοποιηθεί αντί για το αυτόματα δημιουργημένο mock, ακόμη και αν δεν κληθεί το `mock('moduleName')`. Για να εξαιρεθείτε από αυτή τη συμπεριφορά, θα χρειαστεί να καλέσετε ρητά το `unmock('moduleName')` στα tests που πρέπει να χρησιμοποιούν την πραγματική υλοποίηση του module, π.χ.:

```js
import { unmock } from '@wdio/browser-runner'

unmock('lodash')
```

## Hoisting {#hoisting}

Για να λειτουργήσει το mocking στον browser, το WebdriverIO ξαναγράφει τα αρχεία των tests και μετακινεί (hoisting) τις κλήσεις mock πάνω από οτιδήποτε άλλο (δείτε επίσης [αυτή την ανάρτηση ιστολογίου](https://www.coolcomputerclub.com/posts/jest-hoist-await/) σχετικά με το πρόβλημα του hoisting στο Jest). Αυτό περιορίζει τον τρόπο με τον οποίο μπορείτε να περάσετε μεταβλητές στον mock resolver, π.χ.:

```js title=component.test.js
import dep from 'dependency'
const variable = 'foobar'

/**
 * ❌ αυτό αποτυγχάνει καθώς τα `dep` και `variable` δεν ορίζονται μέσα στον mock resolver
 */
mock('./some/module.ts', () => ({
    exportA: dep,
    exportB: variable
}))
```

Για να το διορθώσετε, πρέπει να ορίσετε όλες τις μεταβλητές που χρησιμοποιούνται μέσα στον resolver, π.χ.:

```js title=component.test.js
/**
 * ✔️ αυτό λειτουργεί καθώς όλες οι μεταβλητές ορίζονται μέσα στον resolver
 */
mock('./some/module.ts', async () => {
    const dep = await import('dependency')
    const variable = 'foobar'

    return {
        exportA: dep,
        exportB: variable
    }
})
```

## Αιτήματα {#requests}

Αν αναζητάτε τρόπο να κάνετε mock αιτήματα του browser, π.χ. κλήσεις API, μεταβείτε στην ενότητα [Request Mock and Spies](/docs/mocksandspies).

Στα component tests, χρησιμοποιήστε ένα απόλυτο μοτίβο URL με σταθερό πρωτόκολλο και hostname για το `browser.mock()`, όπως `https://api.webdriver.io/api/*`. Ένα μοτίβο χωρίς host, όπως `*/api/*`, αναχαιτίζει κάθε αίτημα της σελίδας, συμπεριλαμβανομένης της κίνησης του ίδιου του browser runner προς το Vite και τον driver.

Ένα μεμονωμένο `*` ταιριάζει επίσης με καθέτους. Σε ένα μοτίβο συμβολοσειράς, το `**` είναι το ίδιο με το `*`· σε ένα αντικείμενο `URLPattern`, χρησιμοποιήστε ένα μεμονωμένο `*`. Δείτε τη [δημιουργία ενός mock](/docs/mocksandspies#creating-a-mock).