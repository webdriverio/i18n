---
id: pageobjects
title: Page Object-mönstret
description: "Strukturera dina tester med page object-mönstret genom att flytta selektorer och sidspecifika åtgärder till återanvändbara sidklasser, och skicka dem till Vitest-tester som fixtures."
---

Version 5 av WebdriverIO utformades med stöd för Page Object-mönstret i åtanke. Genom att införa principen "element som förstklassiga medborgare" är det nu möjligt att bygga upp stora testsviter med hjälp av detta mönster.

Det krävs inga ytterligare paket för att skapa page objects. Det visar sig att rena, moderna klasser tillhandahåller alla nödvändiga funktioner vi behöver:

- arv mellan page objects
- lat inläsning (lazy loading) av element
- inkapsling av metoder och åtgärder

Målet med att använda page objects är att abstrahera bort all sidinformation från själva testerna. Helst bör du lagra alla selektorer eller specifika instruktioner som är unika för en viss sida i ett page object, så att du fortfarande kan köra ditt test efter att du har gjort om din sida helt.

## Skapa ett Page Object {#making-a-page-object}

Först och främst behöver vi ett huvudsakligt page object som vi kallar `Page.js`. Det kommer att innehålla generella selektorer eller metoder som alla page objects ärver från.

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

Vi kommer alltid att `export`era en instans av ett page object, och aldrig skapa den instansen i testet. Eftersom vi skriver end-to-end-tester betraktar vi alltid sidan som en tillståndslös konstruktion&mdash;precis som varje HTTP-förfrågan är en tillståndslös konstruktion.

Visst, webbläsaren kan bära sessionsinformation och kan därför visa olika sidor baserat på olika sessioner, men detta bör inte återspeglas i ett page object. Den här typen av tillståndsändringar bör finnas i dina faktiska tester.

Låt oss börja testa den första sidan. I demonstrationssyfte använder vi webbplatsen [The Internet](http://the-internet.herokuapp.com) av [Elemental Selenium](http://elementalselenium.com) som försökskanin. Låt oss försöka bygga ett page object-exempel för [inloggningssidan](http://the-internet.herokuapp.com/login).

## `Get`-a dina selektorer {#get--ing-your-selectors}

Det första steget är att skriva alla viktiga selektorer som krävs i vårt `login.page`-objekt som getter-funktioner:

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

Att definiera selektorer i getter-funktioner kan se lite konstigt ut, men det är verkligen användbart. Dessa funktioner utvärderas _när du använder egenskapen_, inte när du skapar objektet. På så sätt begär du alltid elementet innan du utför en åtgärd på det.

## Kedja kommandon {#chaining-commands}

WebdriverIO kommer internt ihåg det senaste resultatet av ett kommando. Om du kedjar ett elementkommando med ett åtgärdskommando hittar det elementet från det föregående kommandot och använder resultatet för att utföra åtgärden. Därmed kan du ta bort selektorn (första parametern) och kommandot ser så enkelt ut som:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Vilket i grunden är samma sak som:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

eller

```js
await $('#username').setValue('Max Mustermann')
```

## Använda Page Objects i dina tester {#using-page-objects-in-your-tests}

När du har definierat de nödvändiga elementen och metoderna för sidan kan du börja skriva testet för den. Allt du behöver göra för att använda page objectet är att `import`era (eller `require`) det. Det är allt!

Eftersom du exporterade en redan skapad instans av page objectet kan du börja använda det direkt när du importerar det.

Om du använder ett assertion-ramverk kan dina tester bli ännu mer uttrycksfulla:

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

Strukturellt sett är det vettigt att separera spec-filer och page objects i olika kataloger. Dessutom kan du ge varje page object ändelsen: `.page.js`. Detta gör det tydligare att du importerar ett page object.

## Page Objects som fixtures {#page-objects-as-fixtures}

Med [Vitest-ramverket](vitest-framework) kan du ge page objects till dina tester som [Vitest-fixtures](https://vitest.dev/guide/test-context.html#test-extend) i stället för att importera en delad instans. Varje test får då ett nytt page object, deklarerar i sin signatur vilka sidor det behöver och kan förlita sig på setup och teardown (öppna sidan, logga in, logga ut) som fixturen kör runt det. Mocha, Jasmine och Cucumber har inga fixtures, så fortsätt att använda exporterade instanser där.

Exportera klassen bredvid instansen, så att en fixture kan skapa sitt eget objekt:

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

Definiera fixtures en gång med `test.extend`. Kod före `use()` är setup, kod efter är teardown, och en fixture kan bero på en annan fixture genom att destrukturera den:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest kräver att det första argumentet destruktureras, även när ingen fixture används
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

Importera det `test` i dina specs och be om page objects med namn. En fixture körs endast för de tester som använder den, så `securePage` (och inloggningen den behöver) hoppas över i det första testet:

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

`expect` är WebdriverIO:s globala assertion-bibliotek. Importera det inte från `vitest` (se [Globals and TypeScript](vitest-framework#globals-and-typescript)).

Fixtures fungerar även med `test.concurrent`. Fixturens setup och teardown körs inuti testet, så deras kommandon riktar sig mot testets eget fönster. Använd `parallelMode: 'userContexts'` för fixtures som loggar in, eftersom alla samtidiga tester delar cookies med `'contexts'`, och ett tests utloggning skulle då avsluta de andras sessioner:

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

## Gå vidare {#going-further}

Detta är grundprincipen för hur man skriver page objects med WebdriverIO. Men du kan bygga upp mycket mer komplexa page object-strukturer än så här! Du kan till exempel ha specifika page objects för modaler, eller dela upp ett enormt page object i olika klasser (som var och en representerar en annan del av hela webbsidan) som ärver från huvudsidans page object. Mönstret ger verkligen många möjligheter att separera sidinformation från dina tester, vilket är viktigt för att hålla din testsvit strukturerad och tydlig när projektet och antalet tester växer.

Du hittar detta exempel (och ännu fler page object-exempel) i [`example`-mappen](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) på GitHub.