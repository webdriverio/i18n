---
id: timeouts
title: Tidsgränser
description: "Konfigurera tidsgränser för WebDriver-sessioner, WebdriverIO:s waitfor-tidsgränser och testramverkets tidsgränser för att hålla testerna tillförlitliga."
---

Varje kommando i WebdriverIO är en asynkron operation. En förfrågan skickas till Selenium-servern (eller en molntjänst som [Sauce Labs](https://saucelabs.com)), och dess svar innehåller resultatet när åtgärden har slutförts eller misslyckats.

Därför är tid en avgörande komponent i hela testprocessen. När en viss åtgärd beror på tillståndet hos en annan åtgärd måste du se till att de körs i rätt ordning. Tidsgränser spelar en viktig roll när man hanterar dessa problem.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## WebDriver-tidsgränser {#webdriver-timeouts}

### Tidsgräns för sessionsskript {#session-script-timeout}

En session har en tillhörande tidsgräns för sessionsskript som anger hur länge man ska vänta på att asynkrona skript körs. Om inget annat anges är den 30 sekunder. Du kan ställa in denna tidsgräns så här:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### Tidsgräns för sidinläsning i sessionen {#session-page-load-timeout}

En session har en tillhörande tidsgräns för sidinläsning som anger hur länge man ska vänta på att sidinläsningen slutförs. Om inget annat anges är den 300 000 millisekunder.

Du kan ställa in denna tidsgräns så här:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` är namnet i WebDrivers [timeouts](https://www.w3.org/TR/webdriver/#set-timeouts). WebdriverIO v10 accepterar endast den nyckeln.

### Tidsgräns för implicit väntan i sessionen {#session-implicit-wait-timeout}

En session har en tillhörande tidsgräns för implicit väntan. Denna anger hur länge man ska vänta för den implicita strategin för elementlokalisering när element lokaliseras med kommandona [`findElement`](/docs/api/webdriver#findelement) eller [`findElements`](/docs/api/webdriver#findelements) ([`$`](/docs/api/browser/$) respektive [`$$`](/docs/api/browser/$$) när WebdriverIO körs med eller utan WDIO-testrunnern). Om inget annat anges är den 0 millisekunder.

Du kan ställa in denna tidsgräns via:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## WebdriverIO-relaterade tidsgränser {#webdriverio-related-timeouts}

### `WaitFor*`-tidsgräns {#waitfor-timeout}

WebdriverIO tillhandahåller flera kommandon för att vänta på att element når ett visst tillstånd (t.ex. aktiverat, synligt, existerande). Dessa kommandon tar ett selektorargument och ett tidsgränsvärde, som avgör hur länge instansen ska vänta på att elementet når tillståndet. Alternativet `waitforTimeout` låter dig ställa in den globala tidsgränsen för alla `waitFor*`-kommandon, så att du inte behöver ange samma tidsgräns om och om igen. _(Observera det gemena `f`!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

I dina tester kan du nu göra så här:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// you can also overwrite the default timeout if needed
await myElem.waitForDisplayed({ timeout: 10000 })
```

### Ett element som sidan har tagit bort {#an-element-that-the-page-removed}

När sidan tar bort eller renderar om ett element hittar WebdriverIO det igen med dess selektor och väntar upp till `waitforTimeout`. Om det finns där körs kommandot på det. Om inte, misslyckas kommandot med:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (ett `$$()`-objekt: `… "<selector>" at index <n> …`; en borttagen förälder: meddelandet gäller föräldern)
- `cause`: drivrutinens fel för inaktuell elementreferens (stale element reference)

`waitUntil` och `waitForEnabled` misslyckas med sitt eget fel, som har detta fel som `cause`. `isDisplayed` och `isExisting` för det borttagna elementet väntar inte: de ger `false`. För ett barn till en borttagen förälder väntar de och misslyckas med detta fel.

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

## Ramverksrelaterade tidsgränser {#framework-related-timeouts}

Testramverket du använder med WebdriverIO måste hantera tidsgränser, särskilt eftersom allt är asynkront. Det säkerställer att testprocessen inte fastnar om något går fel.

Som standard är tidsgränsen 10 sekunder, vilket innebär att ett enskilt test inte bör ta längre tid än så.

Ett enskilt test i Mocha ser ut så här:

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

I Cucumber gäller tidsgränsen för en enskild stegdefinition. Om du däremot vill öka tidsgränsen eftersom ditt test tar längre tid än standardvärdet måste du ställa in den i ramverkets alternativ.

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

### Mocha-tidsgränser och WebdriverIO-hooks {#mocha-timeouts-and-the-webdriverio-hooks}

Ett Mocha-test eller en hook kan ändra sin egen tidsgräns med `this.timeout(ms)`. Använd en `function`, inte en pilfunktion, för att få tillgång till `this`. WebdriverIO följer ändringen, även `this.timeout(0)`, som stänger av tidsgränsen. Med `mochaOpts.parallelMode` gäller endast `mochaOpts.timeout`: `this.timeout()` i ett test eller en hook kastar ett fel, och en tidsgräns för en svit eller för `it(...).timeout()` ignoreras, med en varning. Se [Parallella tester i en specfil](./ParallelTests.md#hooks-and-timeouts).

Tidsgränsen för ett test inkluderar tiden för dess `beforeTest`-hook, eftersom Mocha startar timern före hooken. Med WebdriverIO:s [retry-alternativ](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) delar alla försök av ett test på en och samma tidsgräns.

När ett test eller en hook överskrider tidsgränsen kör WebdriverIO `afterTest` (eller `afterHook`) innan Mocha startar nästa test, så att den hooken inte kan köras samtidigt som nästa test. Mocha väntar på dessa hooks i upp till ytterligare en tidsgräns för testet.