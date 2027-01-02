---
id: timeouts
title: Limity czasu
description: "Skonfiguruj limity czasu sesji WebDriver, limity czasu waitfor w WebdriverIO oraz limity czasu frameworka testowego, aby zapewnić niezawodność testów."
---

Każda komenda w WebdriverIO jest operacją asynchroniczną. Żądanie jest wysyłane do serwera Selenium (lub usługi chmurowej, takiej jak [Sauce Labs](https://saucelabs.com)), a jego odpowiedź zawiera wynik, gdy akcja zakończy się powodzeniem lub niepowodzeniem.

Dlatego czas jest kluczowym elementem całego procesu testowania. Gdy określona akcja zależy od stanu innej akcji, musisz upewnić się, że są one wykonywane we właściwej kolejności. Limity czasu odgrywają ważną rolę w rozwiązywaniu tych problemów.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## Limity czasu WebDriver {#webdriver-timeouts}

### Limit czasu skryptu sesji {#session-script-timeout}

Sesja ma powiązany limit czasu skryptu sesji, który określa czas oczekiwania na wykonanie skryptów asynchronicznych. O ile nie określono inaczej, wynosi on 30 sekund. Możesz ustawić ten limit czasu w następujący sposób:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### Limit czasu ładowania strony w sesji {#session-page-load-timeout}

Sesja ma powiązany limit czasu ładowania strony, który określa czas oczekiwania na zakończenie ładowania strony. O ile nie określono inaczej, wynosi on 300 000 milisekund.

Możesz ustawić ten limit czasu w następujący sposób:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` to nazwa [limitów czasu](https://www.w3.org/TR/webdriver/#set-timeouts) w WebDriver. WebdriverIO v10 akceptuje wyłącznie ten klucz.

### Limit czasu niejawnego oczekiwania w sesji {#session-implicit-wait-timeout}

Sesja ma powiązany limit czasu niejawnego oczekiwania. Określa on czas oczekiwania w ramach niejawnej strategii lokalizowania elementów podczas wyszukiwania elementów za pomocą komend [`findElement`](/docs/api/webdriver#findelement) lub [`findElements`](/docs/api/webdriver#findelements) (odpowiednio [`$`](/docs/api/browser/$) lub [`$$`](/docs/api/browser/$$), gdy uruchamiasz WebdriverIO z testrunnerem WDIO lub bez niego). O ile nie określono inaczej, wynosi on 0 milisekund.

Możesz ustawić ten limit czasu za pomocą:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## Limity czasu związane z WebdriverIO {#webdriverio-related-timeouts}

### Limit czasu `WaitFor*` {#waitfor-timeout}

WebdriverIO udostępnia wiele komend do oczekiwania, aż elementy osiągną określony stan (np. włączony, widoczny, istniejący). Komendy te przyjmują jako argumenty selektor oraz liczbę określającą limit czasu, która decyduje, jak długo instancja powinna czekać, aż element osiągnie dany stan. Opcja `waitforTimeout` pozwala ustawić globalny limit czasu dla wszystkich komend `waitFor*`, dzięki czemu nie musisz ustawiać tego samego limitu wielokrotnie. _(Zwróć uwagę na małą literę `f`!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

W swoich testach możesz teraz zrobić tak:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// you can also overwrite the default timeout if needed
await myElem.waitForDisplayed({ timeout: 10000 })
```

### Element usunięty przez stronę {#an-element-that-the-page-removed}

Gdy strona usuwa element lub renderuje go ponownie, WebdriverIO odnajduje go ponownie za pomocą jego selektora i czeka maksymalnie `waitforTimeout`. Jeśli element istnieje, komenda zostaje na nim wykonana. Jeśli nie, komenda kończy się błędem z:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (element z `$$()`: `… "<selector>" at index <n> …`; usunięty element nadrzędny: komunikat dotyczy elementu nadrzędnego)
- `cause`: błąd nieaktualnej referencji elementu (stale element reference) zwrócony przez sterownik

`waitUntil` i `waitForEnabled` kończą się własnym błędem, którego `cause` to ten błąd. `isDisplayed` i `isExisting` dla usuniętego elementu nie czekają: zwracają `false`. Dla elementu podrzędnego usuniętego elementu nadrzędnego czekają i kończą się tym błędem.

```ts title="test/specs/removed.e2e.ts"
import { $, browser, expect } from '@wdio/globals'

describe('a removed element', () => {
    it('gives the error of an element that was not found again', async () => {
        await browser.url('https://webdriver.io')
        const title = await $('h1')
        await browser.execute(() => document.querySelectorAll('h1').forEach((h1) => h1.remove()))

        const error = await title.getText().then(() => null, (err: Error) => err)
        expect(error?.message).toContain('because element wasn\'t found')
    })
})
```

## Limity czasu związane z frameworkiem {#framework-related-timeouts}

Framework testowy, którego używasz z WebdriverIO, musi obsługiwać limity czasu, zwłaszcza że wszystko jest asynchroniczne. Zapewnia to, że proces testowy nie utknie, jeśli coś pójdzie nie tak.

Domyślnie limit czasu wynosi 10 sekund, co oznacza, że pojedynczy test nie powinien trwać dłużej.

Pojedynczy test w Mocha wygląda następująco:

```js
it('should login into the application', async () => {
    await browser.url('/login')

    const form = await $('form')
    const username = await $('#username')
    const password = await $('#password')

    await username.setValue('userXY')
    await password.setValue('******')
    await form.submit()

    expect(await browser.getTitle()).to.be.equal('Admin Area')
})
```

W Cucumber limit czasu dotyczy pojedynczej definicji kroku. Jeśli jednak chcesz zwiększyć limit czasu, ponieważ Twój test trwa dłużej niż wartość domyślna, musisz ustawić go w opcjach frameworka.

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'}
  ]
}>
<TabItem value="mocha">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'mocha',
    mochaOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="jasmine">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'jasmine',
    jasmineOpts: {
        defaultTimeoutInterval: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="cucumber">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'cucumber',
    cucumberOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
</Tabs>

### Limity czasu Mocha a hooki WebdriverIO {#mocha-timeouts-and-the-webdriverio-hooks}

Test lub hook Mocha może zmienić własny limit czasu za pomocą `this.timeout(ms)`. Użyj `function`, a nie funkcji strzałkowej, aby mieć dostęp do `this`. WebdriverIO uwzględnia tę zmianę, także `this.timeout(0)`, które wyłącza limit czasu. Przy `mochaOpts.parallelMode` obowiązuje wyłącznie `mochaOpts.timeout`: `this.timeout()` w teście lub hooku zgłasza błąd, a limit czasu zestawu (suite) lub `it(...).timeout()` jest ignorowany z ostrzeżeniem. Zobacz [Testy równoległe w pliku specyfikacji](./ParallelTests.md#hooks-and-timeouts).

Limit czasu testu obejmuje czas jego hooka `beforeTest`, ponieważ Mocha uruchamia licznik czasu przed hookiem. Przy [opcji ponawiania](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) WebdriverIO wszystkie próby testu współdzielą jeden limit czasu.

Gdy test lub hook przekroczy limit czasu, WebdriverIO uruchamia `afterTest` (lub `afterHook`), zanim Mocha rozpocznie kolejny test, dzięki czemu ten hook nie może działać jednocześnie z kolejnym testem. Mocha czeka na te hooki maksymalnie przez jeszcze jeden limit czasu testu.