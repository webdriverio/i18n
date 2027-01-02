---
id: customcommands
title: Niestandardowe polecenia
description: "Dodawaj własne polecenia przeglądarki i elementów za pomocą addCommand, nadpisuj istniejące polecenia i rozszerzaj definicje typów TypeScript."
---

Jeśli chcesz rozszerzyć instancję `browser` o własny zestaw poleceń, do Twojej dyspozycji jest metoda przeglądarki `addCommand`. Możesz pisać swoje polecenie w sposób asynchroniczny, tak samo jak w swoich specyfikacjach.

## Parametry {#parameters}

### Nazwa polecenia {#command-name}

<Option type="String">

Nazwa, która definiuje polecenie i zostanie dołączona do zakresu przeglądarki lub elementu.

</Option>

### Funkcja niestandardowa {#custom-function}

<Option type="Function">

Funkcja, która jest wykonywana po wywołaniu polecenia. Zakres `this` to [`WebdriverIO.Browser`](/docs/api/browser), [`WebdriverIO.Element`](/docs/api/element) lub `WebdriverIO.BrowsingContext`, w zależności od tego, czy polecenie jest dołączane do przeglądarki, do elementów czy do kontekstów przeglądania.

</Option>

### Opcje {#options}

Obiekt z opcjami konfiguracyjnymi modyfikującymi zachowanie niestandardowego polecenia

#### Zakres docelowy {#target-scope}

<Option type="Boolean" default="false" name="attachToElement">

Flaga decydująca, czy dołączyć polecenie do zakresu przeglądarki, czy elementu. Jeśli ustawiona na `true`, polecenie będzie poleceniem elementu.

</Option>

<Option type="Boolean" default="false" name="attachToBrowsingContext">

Flaga dołączająca polecenie do każdego kontekstu przeglądania: kart, okien i ramek zwracanych przez `browser.url()`, `browser.newWindow()`, `browser.browsingContexts()` i `context.frame()` w sesji WebDriver BiDi. Nie można jej łączyć z `attachToElement`. Zobacz [Konteksty przeglądania](#browsing-contexts).

</Option>

#### Wyłączenie implicitWait {#disable-implicitwait}

<Option type="Boolean" default="false" name="disableElementImplicitWait">

Flaga decydująca, czy niejawnie czekać na istnienie elementu przed wywołaniem niestandardowego polecenia.

</Option>

## Przykłady {#examples}

Ten przykład pokazuje, jak dodać nowe polecenie, które zwraca bieżący URL i tytuł jako jeden wynik. Zakresem (`this`) jest obiekt [`WebdriverIO.Browser`](/docs/api/browser).

```js
browser.addCommand('getUrlAndTitle', async function (customVar) {
    // `this` odnosi się do zakresu `browser`
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})
```

Dodatkowo możesz rozszerzyć instancję elementu o własny zestaw poleceń, ustawiając `attachToElement` na `true`. Zakresem (`this`) jest w tym przypadku obiekt [`WebdriverIO.Element`](/docs/api/element).

```js
browser.addCommand("waitAndClick", async function () {
    // `this` to wartość zwracana przez $(selector)
    await this.waitForDisplayed()
    await this.click()
}, { attachToElement: true })
```

Domyślnie niestandardowe polecenia elementów czekają na istnienie elementu przed wywołaniem niestandardowego polecenia. Chociaż w większości przypadków jest to pożądane, w razie potrzeby można to wyłączyć za pomocą `disableImplicitWait`:

```js
browser.addCommand("waitAndClick", async function () {
    // `this` to wartość zwracana przez $(selector)
    await this.waitForExists()
    await this.click()
}, { attachToElement: true, disableElementImplicitWait: true })
```

Niestandardowe polecenia dają możliwość połączenia określonej, często używanej sekwencji poleceń w jedno wywołanie. Możesz definiować niestandardowe polecenia w dowolnym miejscu swojego zestawu testów; upewnij się tylko, że polecenie zostało zdefiniowane *przed* jego pierwszym użyciem. (Hook `before` w pliku `wdio.conf.js` jest dobrym miejscem do ich tworzenia).

Po zdefiniowaniu możesz ich używać w następujący sposób:

```js
it('should use my custom command', async () => {
    await browser.url('http://www.github.com')
    const result = await browser.getUrlAndTitle('foobar')

    assert.strictEqual(result.url, 'https://github.com/')
    assert.strictEqual(result.title, 'GitHub · Where software is built')
    assert.strictEqual(result.customVar, 'foobar')
})
```

__Uwaga:__ Jeśli zarejestrujesz niestandardowe polecenie w zakresie `browser`, polecenie nie będzie dostępne dla elementów. Podobnie, jeśli zarejestrujesz polecenie w zakresie elementu, nie będzie ono dostępne w zakresie `browser`:

```js
browser.addCommand("myCustomBrowserCommand", () => { return 1 })
const elem = await $('body')
console.log(typeof browser.myCustomBrowserCommand) // wypisuje "function"
console.log(typeof elem.myCustomBrowserCommand()) // wypisuje "undefined"

browser.addCommand("myCustomElementCommand", () => { return 1 }, { attachToElement: true })
const elem2 = await $('body')
console.log(typeof browser.myCustomElementCommand) // wypisuje "undefined"
console.log(await elem2.myCustomElementCommand('foobar')) // wypisuje "1"

const elem3 = await $('body')
elem3.addCommand("myCustomElementCommand2", () => { return 2 })
console.log(typeof browser.myCustomElementCommand2) // wypisuje "undefined"
console.log(await elem3.myCustomElementCommand2('foobar')) // wypisuje "2"
```

__Uwaga:__ Jeśli chcesz łączyć niestandardowe polecenie w łańcuch, nazwa polecenia powinna kończyć się znakiem `$`,

```js
browser.addCommand("user$", (locator) => { return ele })
browser.addCommand("user$", (locator) => { return ele }, { attachToElement: true })
await browser.user$('foo').user$('bar').click()
```

Uważaj, aby nie przeciążyć zakresu `browser` zbyt dużą liczbą niestandardowych poleceń.

Zalecamy definiowanie niestandardowej logiki w [obiektach stron](pageobjects), dzięki czemu są one powiązane z konkretną stroną.

### Konteksty przeglądania {#browsing-contexts}

W sesji WebDriver BiDi karta, okno i ramka są każde z osobna obiektem `WebdriverIO.BrowsingContext`. Ustaw `attachToBrowsingContext` na `true`, aby dodać polecenie do nich wszystkich. Zakresem (`this`) jest kontekst, na którym wywołano polecenie, a `this.browser` to przeglądarka, do której on należy:

```js
browser.addCommand('heading', async function () {
    // `this` to karta, okno lub ramka
    return this.$('h1').getText()
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
console.log(await page.heading())

const frame = await page.frame('iframe')
console.log(await frame.heading())
```

Polecenie jest dostępne w kontekstach, które już istnieją, oraz w każdym kontekście utworzonym później, w tym w ramkach z innego źródła (origin). Polecenie, które ma sens tylko dla karty lub okna, może sprawdzić `this.isFrame`.

Wywołanie `addCommand` i `overwriteCommand` na samym kontekście przeglądania rzuca wyjątek. Zarejestruj polecenie w przeglądarce.

### Multi-remote {#multi-remote}

`addCommand` działa w podobny sposób dla multi-remote, z tą różnicą, że nowe polecenie zostanie przekazane do instancji podrzędnych. Musisz zachować ostrożność przy używaniu obiektu `this`, ponieważ `browser` w trybie multi-remote i jego instancje podrzędne mają różne `this`.

Ten przykład pokazuje, jak dodać nowe polecenie dla multi-remote.

```js
import { multiRemoteBrowser } from '@wdio/globals'

multiRemoteBrowser.addCommand('getUrlAndTitle', async function (this: WebdriverIO.MultiRemoteBrowser, customVar: any) {
    // `this` odnosi się do:
    //      - zakresu MultiRemoteBrowser dla przeglądarki
    //      - zakresu Browser dla instancji
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})

multiRemoteBrowser.getUrlAndTitle()
/*
{
    url: [ 'https://webdriver.io/', 'https://webdriver.io/' ],
    title: [
        'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO',
        'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO'
    ],
    customVar: undefined
}
*/

multiRemoteBrowser.getInstance('browserA').getUrlAndTitle()
/*
{
    url: 'https://webdriver.io/',
    title: 'WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO',
    customVar: undefined
}
*/
```

## Rozszerzanie definicji typów {#extend-type-definitions}

W TypeScript rozszerzanie interfejsów WebdriverIO jest łatwe. Dodaj typy do swoich niestandardowych poleceń w następujący sposób:

1. Utwórz plik definicji typów (np. `./src/types/wdio.d.ts`)
2. a. Jeśli używasz pliku definicji typów w stylu modułowym (z użyciem import/export oraz `declare global WebdriverIO` w pliku definicji typów), upewnij się, że ścieżka do pliku jest uwzględniona we właściwości `include` w pliku `tsconfig.json`.

   b. Jeśli używasz plików definicji typów w stylu ambient (bez import/export w plikach definicji typów i z `declare namespace WebdriverIO` dla niestandardowych poleceń), upewnij się, że `tsconfig.json` *nie* zawiera żadnej sekcji `include`, ponieważ spowoduje to, że wszystkie pliki definicji typów niewymienione w sekcji `include` nie zostaną rozpoznane przez TypeScript.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Moduły (z użyciem import/export)', value: 'modules'},
    {label: 'Definicje typów ambient (bez include w tsconfig)', value: 'ambient'},
  ]
}>
<TabItem value="modules">

```json title="tsconfig.json"
{
    "compilerOptions": { ... },
    "include": [
        "./test/**/*.ts",
        "./src/types/**/*.ts"
    ]
}
```

</TabItem>
<TabItem value="ambient">

```json title="tsconfig.json"
{
    "compilerOptions": { ... }
}
```

</TabItem>
</Tabs>

3. Dodaj definicje swoich poleceń zgodnie z trybem wykonania.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Moduły (z użyciem import/export)', value: 'modules'},
    {label: 'Definicje typów ambient', value: 'ambient'},
  ]
}>
<TabItem value="modules">

```typescript
declare global {
    namespace WebdriverIO {
        interface Browser {
            browserCustomCommand: (arg: any) => Promise<void>
        }

        interface MultiRemoteBrowser {
            browserCustomCommand: (arg: any) => Promise<void>
        }

        interface Element {
            elementCustomCommand: (arg: any) => Promise<number>
        }

        interface BrowsingContext {
            contextCustomCommand: (arg: any) => Promise<string>
        }
    }
}
```

</TabItem>
<TabItem value="ambient">

```typescript
declare namespace WebdriverIO {
    interface Browser {
        browserCustomCommand: (arg: any) => Promise<void>
    }

    interface MultiRemoteBrowser {
        browserCustomCommand: (arg: any) => Promise<void>
    }

    interface Element {
        elementCustomCommand: (arg: any) => Promise<number>
    }

    interface BrowsingContext {
        contextCustomCommand: (arg: any) => Promise<string>
    }
}
```

</TabItem>
</Tabs>

## Integracja bibliotek zewnętrznych {#integrate-3rd-party-libraries}

Jeśli używasz zewnętrznych bibliotek (np. do wykonywania zapytań do bazy danych), które obsługują obietnice (promises), dobrym sposobem na ich integrację jest opakowanie wybranych metod API w niestandardowe polecenie.

Gdy zwracasz obietnicę, WebdriverIO dba o to, aby nie przejść do następnego polecenia, dopóki obietnica nie zostanie rozwiązana. Jeśli obietnica zostanie odrzucona, polecenie rzuci błąd.

```js
browser.addCommand('makeRequest', async (url) => {
    const response = await fetch(url)
    return await response.json()
})
```

Następnie po prostu użyj go w swoich specyfikacjach testów WDIO:

```js
it('execute external library in a sync way', async () => {
    await browser.url('...')
    const body = await browser.makeRequest('http://...')
    console.log(body) // zwraca treść odpowiedzi
})
```

**Uwaga:** Wynikiem Twojego niestandardowego polecenia jest wynik zwracanej przez Ciebie obietnicy.

## Nadpisywanie poleceń {#overwriting-commands}

Możesz także nadpisywać natywne polecenia za pomocą `overwriteCommand`.

Nie jest to zalecane, ponieważ może prowadzić do nieprzewidywalnego zachowania frameworka!

Ogólne podejście jest podobne do `addCommand`, jedyna różnica polega na tym, że pierwszym argumentem funkcji polecenia jest oryginalna funkcja, którą zamierzasz nadpisać. Zobacz kilka przykładów poniżej.

### Nadpisywanie poleceń przeglądarki {#overwriting-browser-commands}

```js
/**
 * Wypisz liczbę milisekund przed pauzą i zwróć jej wartość.
 *
 * @param pause - nazwa polecenia do nadpisania
 * @param this of func - oryginalna instancja przeglądarki, na której wywołano funkcję
 * @param originalPauseFunction of func - oryginalna funkcja pause
 * @param ms of func - faktycznie przekazane parametry
  */
browser.overwriteCommand('pause', async function (this, originalPauseFunction, ms) {
    console.log(`sleeping for ${ms}`)
    await originalPauseFunction(ms)
    return ms
})

// następnie używaj jak wcześniej
console.log(`was sleeping for ${await browser.pause(1000)}`)
```

### Nadpisywanie poleceń elementów {#overwriting-element-commands}

Nadpisywanie poleceń na poziomie elementu wygląda prawie tak samo. Ustaw `attachToElement` na `true`:

```js
/**
 * Spróbuj przewinąć do elementu, jeśli nie jest klikalny.
 * Przekaż { force: true }, aby kliknąć za pomocą JS, nawet jeśli element nie jest widoczny ani klikalny.
 * Pokazuje, że typ argumentu oryginalnej funkcji można zachować za pomocą `options?: ClickOptions`
 *
 * @param this of func - element, na którym wywołano oryginalną funkcję
 * @param originalClickFunction of func - oryginalna funkcja pause
 * @param options of func - faktycznie przekazane parametry
 */
browser.overwriteCommand(
    'click',
    async function (this, originalClickFunction, options?: ClickOptions & { force?: boolean }) {
        const { force, ...restOptions } = options || {}
        if (!force) {
            try {
                // próba kliknięcia
                await originalClickFunction(options)
                return
            } catch (err) {
                if ((err as Error).message.includes('not clickable at point')) {
                    console.warn('WARN: Element', this.selector, 'is not clickable.', 'Scrolling to it before clicking again.')

                    // przewiń do elementu i kliknij ponownie
                    await this.scrollIntoView()
                    return originalClickFunction(options)
                }
                throw err
            }
        }

        // kliknięcie za pomocą js
        console.warn('WARN: Using force click for', this.selector)
        await browser.execute((el) => {
            el.click()
        }, this)
    },
    { attachToElement: true }, // Nie zapomnij dołączyć go do elementu
)

// następnie używaj jak wcześniej
const elem = await $('body')
await elem.click()

// lub przekaż parametry
await elem.click({ force: true })
```

### Nadpisywanie poleceń kontekstów przeglądania {#overwriting-browsing-context-commands}

Ustaw `attachToBrowsingContext` na `true`, aby nadpisać wbudowane lub niestandardowe polecenie każdej karty, okna i ramki. Oryginalne polecenie jest powiązane z kontekstem, na którym zostało wywołane:

```js
browser.overwriteCommand('getTitle', async function (this, originalGetTitle) {
    const title = await originalGetTitle()
    return this.isFrame ? `frame: ${title}` : title
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
const frame = await page.frame('iframe')
console.log(await frame.getTitle()) // "frame: ..."
```

## Dodawanie kolejnych poleceń WebDriver {#add-more-webdriver-commands}

Jeśli używasz protokołu WebDriver i uruchamiasz testy na platformie obsługującej dodatkowe polecenia, które nie są zdefiniowane w żadnej z definicji protokołów w [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols), możesz dodać je ręcznie za pomocą interfejsu `addCommand`. Pakiet `webdriver` oferuje wrapper poleceń, który pozwala rejestrować te nowe endpointy w taki sam sposób jak inne polecenia, zapewniając takie same sprawdzanie parametrów i obsługę błędów. Aby zarejestrować nowy endpoint, zaimportuj wrapper poleceń i zarejestruj za jego pomocą nowe polecenie w następujący sposób:

```js
import { command } from 'webdriver'

browser.addCommand('myNewCommand', command('POST', '/session/:sessionId/foobar/:someId', {
    command: 'myNewCommand',
    description: 'a new WebDriver command',
    ref: 'https://vendor.com/commands/#myNewCommand',
    variables: [{
        name: 'someId',
        description: 'some id to something'
    }],
    parameters: [{
        name: 'foo',
        type: 'string',
        description: 'a valid parameter',
        required: true
    }]
}))
```

Wywołanie tego polecenia z nieprawidłowymi parametrami skutkuje taką samą obsługą błędów jak w przypadku predefiniowanych poleceń protokołu, np.:

```js
// wywołanie polecenia bez wymaganego parametru url i ładunku
await browser.myNewCommand()

/**
 * skutkuje następującym błędem:
 * Error: Wrong parameters applied for myNewCommand
 * Usage: myNewCommand(someId, foo)
 *
 * Property Description:
 *   "someId" (string): some id to something
 *   "foo" (string): a valid parameter
 *
 * For more info see https://my-api.com
 *    at Browser.protocolCommand (...)
 *    ...
 */
```

Prawidłowe wywołanie polecenia, np. `browser.myNewCommand('foo', 'bar')`, poprawnie wysyła żądanie WebDriver np. do `http://localhost:4444/session/7bae3c4c55c3bf82f54894ddc83c5f31/foobar/foo` z ładunkiem takim jak `{ foo: 'bar' }`.

:::note
Parametr url `:sessionId` zostanie automatycznie zastąpiony identyfikatorem sesji WebDriver. Można stosować inne parametry url, ale muszą one być zdefiniowane w `variables`.
:::

Zobacz przykłady definiowania poleceń protokołu w pakiecie [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols).