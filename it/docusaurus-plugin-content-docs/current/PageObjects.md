---
id: pageobjects
title: Pattern Page Object
description: "Struttura i tuoi test con il pattern page object spostando i selettori e le azioni specifiche della pagina in classi di pagina riutilizzabili, e passale ai test Vitest come fixture."
---

La versione 5 di WebdriverIO è stata progettata tenendo conto del supporto al Pattern Page Object. Grazie all'introduzione del principio degli "elementi come cittadini di prima classe", è ora possibile costruire ampie suite di test utilizzando questo pattern.

Non sono necessari pacchetti aggiuntivi per creare page object. Le classi moderne e pulite forniscono già tutte le funzionalità di cui abbiamo bisogno:

- ereditarietà tra page object
- caricamento lazy degli elementi
- incapsulamento di metodi e azioni

L'obiettivo dell'uso dei page object è astrarre qualsiasi informazione sulla pagina dai test veri e propri. Idealmente, dovresti memorizzare in un page object tutti i selettori o le istruzioni specifiche che sono univoche per una determinata pagina, in modo da poter continuare a eseguire i tuoi test anche dopo aver completamente riprogettato la pagina.

## Creare un Page Object {#making-a-page-object}

Prima di tutto, abbiamo bisogno di un page object principale che chiamiamo `Page.js`. Conterrà selettori o metodi generali da cui erediteranno tutti i page object.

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

Esporteremo sempre (`export`) un'istanza di un page object e non creeremo mai tale istanza nel test. Poiché stiamo scrivendo test end-to-end, consideriamo sempre la pagina come un costrutto senza stato&mdash;così come ogni richiesta HTTP è un costrutto senza stato.

Certo, il browser può mantenere informazioni di sessione e quindi può mostrare pagine diverse in base a sessioni diverse, ma questo non dovrebbe riflettersi all'interno di un page object. Questo tipo di cambiamenti di stato dovrebbe trovarsi nei tuoi test veri e propri.

Iniziamo a testare la prima pagina. A scopo dimostrativo, usiamo come cavia il sito [The Internet](http://the-internet.herokuapp.com) di [Elemental Selenium](http://elementalselenium.com). Proviamo a costruire un esempio di page object per la [pagina di login](http://the-internet.herokuapp.com/login).

## Definire i selettori con `Get` {#get--ing-your-selectors}

Il primo passo è scrivere tutti i selettori importanti necessari nel nostro oggetto `login.page` come funzioni getter:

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

Definire i selettori in funzioni getter può sembrare un po' strano, ma è davvero utile. Queste funzioni vengono valutate _quando accedi alla proprietà_, non quando generi l'oggetto. In questo modo richiedi sempre l'elemento prima di eseguire un'azione su di esso.

## Concatenare i comandi {#chaining-commands}

WebdriverIO ricorda internamente l'ultimo risultato di un comando. Se concateni un comando su un elemento con un comando di azione, trova l'elemento dal comando precedente e utilizza il risultato per eseguire l'azione. In questo modo puoi rimuovere il selettore (primo parametro) e il comando diventa semplice come:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Che è sostanzialmente la stessa cosa di:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

oppure

```js
await $('#username').setValue('Max Mustermann')
```

## Usare i Page Object nei tuoi test {#using-page-objects-in-your-tests}

Dopo aver definito gli elementi e i metodi necessari per la pagina, puoi iniziare a scrivere il test. Tutto ciò che devi fare per usare il page object è importarlo con `import` (o `require`). Tutto qui!

Poiché hai esportato un'istanza già creata del page object, importandola puoi iniziare a usarla immediatamente.

Se usi un framework di asserzioni, i tuoi test possono essere ancora più espressivi:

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

Dal punto di vista strutturale, ha senso separare i file spec e i page object in directory diverse. Inoltre puoi dare a ogni page object il suffisso `.page.js`. Questo rende più chiaro che stai importando un page object.

## Page Object come fixture {#page-objects-as-fixtures}

Con il [framework Vitest](vitest-framework) puoi passare i page object ai tuoi test come [fixture di Vitest](https://vitest.dev/guide/test-context.html#test-extend) invece di importare un'istanza condivisa. Ogni test riceve così un page object nuovo, dichiara nella propria firma di quali pagine ha bisogno e può contare sulle operazioni di setup e teardown (aprire la pagina, effettuare il login, effettuare il logout) che la fixture esegue attorno a esso. Mocha, Jasmine e Cucumber non hanno fixture, quindi in quei casi continua a usare istanze esportate.

Esporta la classe accanto all'istanza, in modo che una fixture possa creare il proprio oggetto:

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

Definisci le fixture una sola volta con `test.extend`. Il codice prima di `use()` è il setup, il codice dopo è il teardown, e una fixture può dipendere da un'altra fixture tramite destrutturazione:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest richiede che il primo argomento sia destrutturato, anche quando non viene usata alcuna fixture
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

Importa questo `test` nei tuoi spec e richiedi i page object per nome. Una fixture viene eseguita solo per i test che la usano, quindi `securePage` (e il login di cui ha bisogno) viene saltata nel primo test:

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

`expect` è la libreria di asserzioni globale di WebdriverIO. Non importarla da `vitest` (vedi [Globals e TypeScript](vitest-framework#globals-and-typescript)).

Le fixture funzionano anche con `test.concurrent`. Il setup e il teardown delle fixture vengono eseguiti all'interno del test, quindi i loro comandi agiscono sulla finestra propria del test. Usa `parallelMode: 'userContexts'` per le fixture che effettuano il login, perché con `'contexts'` tutti i test concorrenti condividono i cookie, e il logout di un test terminerebbe le sessioni degli altri:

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

## Andare oltre {#going-further}

Questo è il principio di base su come scrivere page object con WebdriverIO. Ma puoi costruire strutture di page object molto più complesse di questa! Ad esempio, potresti avere page object specifici per le finestre modali, oppure suddividere un page object enorme in classi diverse (ognuna delle quali rappresenta una parte diversa dell'intera pagina web) che ereditano dal page object principale. Il pattern offre davvero molte opportunità per separare le informazioni sulla pagina dai tuoi test, il che è importante per mantenere la tua suite di test strutturata e chiara quando il progetto e il numero di test crescono.

Puoi trovare questo esempio (e molti altri esempi di page object) nella [cartella `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) su GitHub.