---
id: timeouts
title: Тайм-аути
description: "Налаштуйте тайм-аути сесії WebDriver, тайм-аути waitfor у WebdriverIO та тайм-аути тестового фреймворку, щоб ваші тести були надійними."
---

Кожна команда у WebdriverIO є асинхронною операцією. Запит надсилається на сервер Selenium (або до хмарного сервісу, як-от [Sauce Labs](https://saucelabs.com)), а його відповідь містить результат після того, як дія завершилася успішно або невдало.

Тому час є ключовою складовою всього процесу тестування. Коли певна дія залежить від стану іншої дії, потрібно переконатися, що вони виконуються у правильному порядку. Тайм-аути відіграють важливу роль у вирішенні таких проблем.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## Тайм-аути WebDriver {#webdriver-timeouts}

### Тайм-аут скриптів сесії {#session-script-timeout}

Сесія має пов'язаний тайм-аут скриптів, який визначає час очікування на виконання асинхронних скриптів. Якщо не вказано інше, він становить 30 секунд. Ви можете встановити цей тайм-аут так:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### Тайм-аут завантаження сторінки сесії {#session-page-load-timeout}

Сесія має пов'язаний тайм-аут завантаження сторінки, який визначає час очікування на завершення завантаження сторінки. Якщо не вказано інше, він становить 300 000 мілісекунд.

Ви можете встановити цей тайм-аут так:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` — це назва з [тайм-аутів](https://www.w3.org/TR/webdriver/#set-timeouts) WebDriver. WebdriverIO v10 приймає лише цей ключ.

### Тайм-аут неявного очікування сесії {#session-implicit-wait-timeout}

Сесія має пов'язаний тайм-аут неявного очікування. Він визначає час очікування для стратегії неявного пошуку елементів під час пошуку за допомогою команд [`findElement`](/docs/api/webdriver#findelement) або [`findElements`](/docs/api/webdriver#findelements) (відповідно [`$`](/docs/api/browser/$) або [`$$`](/docs/api/browser/$$) під час запуску WebdriverIO з тестраннером WDIO або без нього). Якщо не вказано інше, він становить 0 мілісекунд.

Ви можете встановити цей тайм-аут так:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## Тайм-аути, пов'язані з WebdriverIO {#webdriverio-related-timeouts}

### Тайм-аут `WaitFor*` {#waitfor-timeout}

WebdriverIO надає декілька команд для очікування, поки елементи досягнуть певного стану (наприклад, увімкнений, видимий, існуючий). Ці команди приймають аргумент-селектор і число тайм-ауту, яке визначає, як довго екземпляр має чекати, поки елемент досягне цього стану. Опція `waitforTimeout` дозволяє встановити глобальний тайм-аут для всіх команд `waitFor*`, тож вам не потрібно встановлювати той самий тайм-аут знову і знову. _(Зверніть увагу на малу літеру `f`!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

Тепер у своїх тестах ви можете зробити так:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// you can also overwrite the default timeout if needed
await myElem.waitForDisplayed({ timeout: 10000 })
```

### Елемент, який сторінка видалила {#an-element-that-the-page-removed}

Коли сторінка видаляє або повторно рендерить елемент, WebdriverIO знову знаходить його за селектором і чекає до `waitforTimeout`. Якщо елемент є, команда виконується на ньому. Якщо ні, команда завершується помилкою з:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (для елемента з `$$()`: `… "<selector>" at index <n> …`; для видаленого батьківського елемента: повідомлення стосується батьківського елемента)
- `cause`: помилка застарілого посилання на елемент (stale element reference) від драйвера

`waitUntil` і `waitForEnabled` завершуються власною помилкою, у якої ця помилка є `cause`. `isDisplayed` і `isExisting` для видаленого елемента не чекають: вони повертають `false`. Для дочірнього елемента видаленого батьківського елемента вони чекають і завершуються цією помилкою.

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

## Тайм-аути, пов'язані з фреймворком {#framework-related-timeouts}

Тестовий фреймворк, який ви використовуєте з WebdriverIO, має справлятися з тайм-аутами, особливо тому, що все асинхронне. Це гарантує, що процес тестування не зависне, якщо щось піде не так.

За замовчуванням тайм-аут становить 10 секунд, що означає, що окремий тест не повинен тривати довше.

Окремий тест у Mocha виглядає так:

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

У Cucumber тайм-аут застосовується до окремого визначення кроку. Однак, якщо ви хочете збільшити тайм-аут, оскільки ваш тест триває довше за значення за замовчуванням, вам потрібно встановити його в опціях фреймворку.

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

### Тайм-аути Mocha та хуки WebdriverIO {#mocha-timeouts-and-the-webdriverio-hooks}

Тест або хук Mocha може змінити власний тайм-аут за допомогою `this.timeout(ms)`. Щоб отримати `this`, використовуйте `function`, а не стрілкову функцію. WebdriverIO враховує цю зміну, зокрема й `this.timeout(0)`, який вимикає тайм-аут. З `mochaOpts.parallelMode` застосовується лише `mochaOpts.timeout`: `this.timeout()` у тесті чи хуку викидає помилку, а тайм-аут набору тестів (suite) або `it(...).timeout()` ігнорується з попередженням. Див. [Паралельні тести в одному spec-файлі](./ParallelTests.md#hooks-and-timeouts).

Тайм-аут тесту включає час його хука `beforeTest`, оскільки Mocha запускає таймер перед хуком. З [опцією повторних спроб](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) WebdriverIO всі спроби тесту мають спільний тайм-аут.

Коли тест або хук перевищує тайм-аут, WebdriverIO запускає `afterTest` (або `afterHook`) до того, як Mocha почне наступний тест, щоб цей хук не міг виконуватися одночасно з наступним тестом. Mocha чекає на ці хуки не довше ще одного тайм-ауту тесту.