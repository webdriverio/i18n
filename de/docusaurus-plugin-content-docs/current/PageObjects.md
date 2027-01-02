---
id: pageobjects
title: Page Object Pattern
description: "Strukturieren Sie Ihre Tests mit dem Page Object Pattern, indem Sie Selektoren und seitenspezifische Aktionen in wiederverwendbare Seitenklassen auslagern und diese als Fixtures an Vitest-Tests übergeben."
---

Version 5 von WebdriverIO wurde mit Blick auf die Unterstützung des Page Object Patterns entwickelt. Durch die Einführung des Prinzips „Elemente als Bürger erster Klasse“ ist es nun möglich, mit diesem Pattern große Testsuiten aufzubauen.

Zum Erstellen von Page Objects sind keine zusätzlichen Pakete erforderlich. Es stellt sich heraus, dass saubere, moderne Klassen alle notwendigen Funktionen bieten, die wir benötigen:

- Vererbung zwischen Page Objects
- Lazy Loading von Elementen
- Kapselung von Methoden und Aktionen

Das Ziel bei der Verwendung von Page Objects ist es, sämtliche Seiteninformationen von den eigentlichen Tests zu abstrahieren. Idealerweise sollten Sie alle Selektoren oder spezifischen Anweisungen, die für eine bestimmte Seite einzigartig sind, in einem Page Object speichern, sodass Sie Ihren Test auch dann noch ausführen können, wenn Sie Ihre Seite komplett neu gestaltet haben.

## Ein Page Object erstellen {#making-a-page-object}

Zunächst benötigen wir ein Haupt-Page-Object, das wir `Page.js` nennen. Es enthält allgemeine Selektoren oder Methoden, von denen alle Page Objects erben.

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

Wir werden immer eine Instanz eines Page Objects `export`ieren und diese Instanz niemals im Test erstellen. Da wir End-to-End-Tests schreiben, betrachten wir die Seite immer als zustandsloses Konstrukt&mdash;so wie jede HTTP-Anfrage ein zustandsloses Konstrukt ist.

Sicher, der Browser kann Sitzungsinformationen enthalten und daher je nach Sitzung unterschiedliche Seiten anzeigen, aber dies sollte sich nicht in einem Page Object widerspiegeln. Solche Zustandsänderungen gehören in Ihre eigentlichen Tests.

Beginnen wir mit dem Testen der ersten Seite. Zu Demonstrationszwecken verwenden wir die Website [The Internet](http://the-internet.herokuapp.com) von [Elemental Selenium](http://elementalselenium.com) als Versuchskaninchen. Versuchen wir, ein Page-Object-Beispiel für die [Login-Seite](http://the-internet.herokuapp.com/login) zu erstellen.

## Ihre Selektoren mit `Get` abrufen {#get--ing-your-selectors}

Der erste Schritt besteht darin, alle wichtigen Selektoren, die in unserem `login.page`-Objekt benötigt werden, als Getter-Funktionen zu schreiben:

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

Selektoren in Getter-Funktionen zu definieren, mag etwas seltsam aussehen, ist aber wirklich nützlich. Diese Funktionen werden ausgewertet, _wenn Sie auf die Eigenschaft zugreifen_, nicht wenn Sie das Objekt erzeugen. Dadurch fordern Sie das Element immer an, bevor Sie eine Aktion darauf ausführen.

## Befehle verketten {#chaining-commands}

WebdriverIO merkt sich intern das letzte Ergebnis eines Befehls. Wenn Sie einen Element-Befehl mit einem Aktions-Befehl verketten, findet es das Element aus dem vorherigen Befehl und verwendet das Ergebnis, um die Aktion auszuführen. Damit können Sie den Selektor (ersten Parameter) weglassen, und der Befehl sieht so einfach aus wie:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Was im Grunde dasselbe ist wie:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

oder

```js
await $('#username').setValue('Max Mustermann')
```

## Page Objects in Ihren Tests verwenden {#using-page-objects-in-your-tests}

Nachdem Sie die notwendigen Elemente und Methoden für die Seite definiert haben, können Sie mit dem Schreiben des Tests beginnen. Um das Page Object zu verwenden, müssen Sie es lediglich `import`ieren (oder mit `require` einbinden). Das war's!

Da Sie eine bereits erstellte Instanz des Page Objects exportiert haben, können Sie es nach dem Importieren sofort verwenden.

Wenn Sie ein Assertion-Framework verwenden, können Ihre Tests noch ausdrucksstärker sein:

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

Aus struktureller Sicht ist es sinnvoll, Spec-Dateien und Page Objects in verschiedene Verzeichnisse aufzuteilen. Zusätzlich können Sie jedem Page Object die Endung `.page.js` geben. Dadurch wird deutlicher, dass Sie ein Page Object importieren.

## Page Objects als Fixtures {#page-objects-as-fixtures}

Mit dem [Vitest-Framework](vitest-framework) können Sie Page Objects als [Vitest-Fixtures](https://vitest.dev/guide/test-context.html#test-extend) an Ihre Tests übergeben, anstatt eine gemeinsame Instanz zu importieren. Jeder Test erhält dann ein frisches Page Object, deklariert in seiner Signatur, welche Seiten er benötigt, und kann sich auf Setup und Teardown (Seite öffnen, einloggen, ausloggen) verlassen, die das Fixture um ihn herum ausführt. Mocha, Jasmine und Cucumber haben keine Fixtures, verwenden Sie dort also weiterhin exportierte Instanzen.

Exportieren Sie die Klasse neben der Instanz, damit ein Fixture sein eigenes Objekt erstellen kann:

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

Definieren Sie die Fixtures einmalig mit `test.extend`. Code vor `use()` ist Setup, Code danach ist Teardown, und ein Fixture kann von einem anderen Fixture abhängen, indem es dieses destrukturiert:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest verlangt, dass das erste Argument destrukturiert wird, auch wenn kein Fixture verwendet wird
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

Importieren Sie dieses `test` in Ihren Specs und fordern Sie die Page Objects per Namen an. Ein Fixture wird nur für die Tests ausgeführt, die es verwenden, daher wird `securePage` (und der dafür benötigte Login) im ersten Test übersprungen:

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

`expect` ist die globale WebdriverIO-Assertion-Bibliothek. Importieren Sie es nicht aus `vitest` (siehe [Globals und TypeScript](vitest-framework#globals-and-typescript)).

Fixtures funktionieren auch mit `test.concurrent`. Setup und Teardown der Fixtures laufen innerhalb des Tests, sodass ihre Befehle auf das eigene Fenster des Tests abzielen. Verwenden Sie `parallelMode: 'userContexts'` für Fixtures, die sich einloggen, da sich bei `'contexts'` alle parallelen Tests Cookies teilen und das Ausloggen in einem Test die Sitzungen der anderen beenden würde:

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

## Weiterführendes {#going-further}

Dies ist das Grundprinzip, wie man Page Objects mit WebdriverIO schreibt. Aber Sie können weitaus komplexere Page-Object-Strukturen aufbauen! Zum Beispiel könnten Sie spezifische Page Objects für Modals haben oder ein riesiges Page Object in verschiedene Klassen aufteilen (die jeweils einen anderen Teil der gesamten Webseite repräsentieren), die vom Haupt-Page-Object erben. Das Pattern bietet wirklich viele Möglichkeiten, Seiteninformationen von Ihren Tests zu trennen, was wichtig ist, um Ihre Testsuite strukturiert und übersichtlich zu halten, wenn das Projekt und die Anzahl der Tests wachsen.

Sie finden dieses Beispiel (und noch mehr Page-Object-Beispiele) im [`example`-Ordner](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) auf GitHub.