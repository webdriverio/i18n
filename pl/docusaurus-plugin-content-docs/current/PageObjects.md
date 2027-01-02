---
id: pageobjects
title: Wzorzec Page Object
description: "Uporządkuj swoje testy za pomocą wzorca Page Object, przenosząc selektory i akcje specyficzne dla strony do klas stron wielokrotnego użytku, i przekazuj je do testów Vitest jako fixtures."
---

Wersja 5 WebdriverIO została zaprojektowana z myślą o obsłudze wzorca Page Object. Dzięki wprowadzeniu zasady „elementy jako obywatele pierwszej klasy” możliwe jest teraz budowanie dużych zestawów testów z wykorzystaniem tego wzorca.

Do tworzenia obiektów stron (page objects) nie są wymagane żadne dodatkowe pakiety. Okazuje się, że czyste, nowoczesne klasy zapewniają wszystkie potrzebne nam funkcje:

- dziedziczenie między obiektami stron
- leniwe ładowanie elementów
- enkapsulację metod i akcji

Celem używania obiektów stron jest oddzielenie wszelkich informacji o stronie od właściwych testów. Idealnie powinieneś przechowywać wszystkie selektory lub specyficzne instrukcje, które są unikalne dla danej strony, w obiekcie strony, tak aby nadal móc uruchomić swój test po całkowitym przeprojektowaniu strony.

## Tworzenie obiektu strony {#making-a-page-object}

Przede wszystkim potrzebujemy głównego obiektu strony, który nazwiemy `Page.js`. Będzie on zawierał ogólne selektory lub metody, które odziedziczą wszystkie obiekty stron.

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

Zawsze będziemy eksportować (`export`) instancję obiektu strony i nigdy nie będziemy tworzyć tej instancji w teście. Ponieważ piszemy testy end-to-end, zawsze traktujemy stronę jako konstrukcję bezstanową&mdash;tak jak każde żądanie HTTP jest konstrukcją bezstanową.

Oczywiście przeglądarka może przechowywać informacje o sesji i w związku z tym wyświetlać różne strony w zależności od sesji, ale nie powinno to być odzwierciedlone w obiekcie strony. Tego rodzaju zmiany stanu powinny znajdować się w Twoich właściwych testach.

Zacznijmy testować pierwszą stronę. Na potrzeby demonstracji używamy strony [The Internet](http://the-internet.herokuapp.com) autorstwa [Elemental Selenium](http://elementalselenium.com) jako królika doświadczalnego. Spróbujmy zbudować przykładowy obiekt strony dla [strony logowania](http://the-internet.herokuapp.com/login).

## Pobieranie selektorów za pomocą `Get` {#get--ing-your-selectors}

Pierwszym krokiem jest zapisanie wszystkich ważnych selektorów wymaganych w naszym obiekcie `login.page` jako funkcji typu getter:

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

Definiowanie selektorów w funkcjach typu getter może wyglądać nieco dziwnie, ale jest naprawdę przydatne. Te funkcje są wykonywane _w momencie dostępu do właściwości_, a nie podczas tworzenia obiektu. Dzięki temu zawsze pobierasz element, zanim wykonasz na nim jakąś akcję.

## Łączenie poleceń w łańcuchy {#chaining-commands}

WebdriverIO wewnętrznie zapamiętuje ostatni wynik polecenia. Jeśli połączysz polecenie elementu z poleceniem akcji, znajdzie ono element z poprzedniego polecenia i użyje wyniku do wykonania akcji. Dzięki temu możesz usunąć selektor (pierwszy parametr), a polecenie wygląda tak prosto jak:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Co jest w zasadzie tym samym co:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

lub

```js
await $('#username').setValue('Max Mustermann')
```

## Używanie obiektów stron w testach {#using-page-objects-in-your-tests}

Po zdefiniowaniu niezbędnych elementów i metod dla strony możesz zacząć pisać dla niej test. Aby użyć obiektu strony, wystarczy go zaimportować (`import`, lub `require`). To wszystko!

Ponieważ wyeksportowałeś już utworzoną instancję obiektu strony, jej zaimportowanie pozwala od razu zacząć z niej korzystać.

Jeśli używasz frameworka asercji, Twoje testy mogą być jeszcze bardziej wyraziste:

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

Ze strukturalnego punktu widzenia sensowne jest rozdzielenie plików specyfikacji i obiektów stron do różnych katalogów. Dodatkowo możesz nadać każdemu obiektowi strony końcówkę: `.page.js`. Dzięki temu jest bardziej oczywiste, że importujesz obiekt strony.

## Obiekty stron jako fixtures {#page-objects-as-fixtures}

Za pomocą [frameworka Vitest](vitest-framework) możesz przekazywać obiekty stron do swoich testów jako [fixtures Vitest](https://vitest.dev/guide/test-context.html#test-extend) zamiast importować współdzieloną instancję. Każdy test otrzymuje wtedy świeży obiekt strony, deklaruje w swojej sygnaturze, których stron potrzebuje, i może polegać na przygotowaniu i sprzątaniu (otwarcie strony, zalogowanie, wylogowanie), które fixture wykonuje wokół niego. Mocha, Jasmine i Cucumber nie mają fixtures, więc w ich przypadku nadal używaj eksportowanych instancji.

Eksportuj klasę obok instancji, aby fixture mógł utworzyć własny obiekt:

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

Zdefiniuj fixtures raz za pomocą `test.extend`. Kod przed `use()` to przygotowanie, kod po nim to sprzątanie, a fixture może zależeć od innego fixture poprzez jego destrukturyzację:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest wymaga destrukturyzacji pierwszego argumentu, nawet gdy nie jest używany żaden fixture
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

Zaimportuj ten `test` w swoich specyfikacjach i poproś o obiekty stron po nazwie. Fixture jest uruchamiany tylko dla testów, które go używają, więc `securePage` (oraz wymagane przez niego logowanie) jest pomijany w pierwszym teście:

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

`expect` to globalna biblioteka asercji WebdriverIO. Nie importuj go z `vitest` (zobacz [Zmienne globalne i TypeScript](vitest-framework#globals-and-typescript)).

Fixtures działają również z `test.concurrent`. Przygotowanie i sprzątanie fixture są wykonywane wewnątrz testu, więc ich polecenia trafiają do własnego okna testu. Używaj `parallelMode: 'userContexts'` dla fixtures, które logują użytkownika, ponieważ przy `'contexts'` wszystkie współbieżne testy współdzielą pliki cookie, a wylogowanie w jednym teście zakończyłoby sesje pozostałych:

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

## Idąc dalej {#going-further}

To jest podstawowa zasada pisania obiektów stron w WebdriverIO. Możesz jednak budować znacznie bardziej złożone struktury obiektów stron! Na przykład możesz mieć dedykowane obiekty stron dla okien modalnych lub podzielić ogromny obiekt strony na różne klasy (każda reprezentująca inną część całej strony internetowej), które dziedziczą po głównym obiekcie strony. Ten wzorzec naprawdę daje wiele możliwości oddzielenia informacji o stronie od testów, co jest ważne, aby utrzymać zestaw testów uporządkowany i przejrzysty w miarę rozwoju projektu i wzrostu liczby testów.

Ten przykład (i jeszcze więcej przykładów obiektów stron) znajdziesz w [folderze `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) na GitHubie.