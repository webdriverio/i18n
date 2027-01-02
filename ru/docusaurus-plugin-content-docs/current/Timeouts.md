---
id: timeouts
title: Тайм-ауты
description: "Настройте тайм-ауты сессии WebDriver, тайм-ауты waitfor в WebdriverIO и тайм-ауты тестового фреймворка, чтобы тесты оставались надёжными."
---

Каждая команда в WebdriverIO — это асинхронная операция. Запрос отправляется на сервер Selenium (или в облачный сервис, например [Sauce Labs](https://saucelabs.com)), и его ответ содержит результат после того, как действие завершилось успешно или с ошибкой.

Поэтому время — ключевой компонент всего процесса тестирования. Когда определённое действие зависит от состояния другого действия, нужно убедиться, что они выполняются в правильном порядке. Тайм-ауты играют важную роль в решении таких задач.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## Тайм-ауты WebDriver {#webdriver-timeouts}

### Тайм-аут выполнения скриптов сессии {#session-script-timeout}

С сессией связан тайм-аут выполнения скриптов, который задаёт время ожидания выполнения асинхронных скриптов. Если не указано иное, он равен 30 секундам. Установить этот тайм-аут можно так:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### Тайм-аут загрузки страницы сессии {#session-page-load-timeout}

С сессией связан тайм-аут загрузки страницы, который задаёт время ожидания завершения загрузки страницы. Если не указано иное, он равен 300 000 миллисекунд.

Установить этот тайм-аут можно так:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` — это название из WebDriver [timeouts](https://www.w3.org/TR/webdriver/#set-timeouts). WebdriverIO v10 принимает только этот ключ.

### Тайм-аут неявного ожидания сессии {#session-implicit-wait-timeout}

С сессией связан тайм-аут неявного ожидания. Он задаёт время ожидания для стратегии неявного поиска элементов при использовании команд [`findElement`](/docs/api/webdriver#findelement) или [`findElements`](/docs/api/webdriver#findelements) (соответственно [`$`](/docs/api/browser/$) или [`$$`](/docs/api/browser/$$) при запуске WebdriverIO с тестраннером WDIO или без него). Если не указано иное, он равен 0 миллисекунд.

Установить этот тайм-аут можно так:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## Тайм-ауты WebdriverIO {#webdriverio-related-timeouts}

### Тайм-аут `WaitFor*` {#waitfor-timeout}

WebdriverIO предоставляет несколько команд для ожидания того, что элементы достигнут определённого состояния (например, станут активными, видимыми, появятся на странице). Эти команды принимают аргумент-селектор и число тайм-аута, которое определяет, как долго экземпляр должен ждать, пока элемент достигнет нужного состояния. Опция `waitforTimeout` позволяет задать глобальный тайм-аут для всех команд `waitFor*`, чтобы не указывать один и тот же тайм-аут снова и снова. _(Обратите внимание на строчную `f`!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

Теперь в тестах можно делать так:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// you can also overwrite the default timeout if needed
await myElem.waitForDisplayed({ timeout: 10000 })
```

### Элемент, удалённый страницей {#an-element-that-the-page-removed}

Когда страница удаляет или заново отрисовывает элемент, WebdriverIO снова находит его по селектору и ждёт до `waitforTimeout`. Если элемент есть, команда выполняется над ним. Если нет, команда завершается ошибкой:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (для элемента из `$$()`: `… "<selector>" at index <n> …`; для удалённого родителя: сообщение касается родителя)
- `cause`: ошибка устаревшей ссылки на элемент (stale element reference) от драйвера

`waitUntil` и `waitForEnabled` завершаются собственной ошибкой, у которой эта ошибка указана в `cause`. `isDisplayed` и `isExisting` для удалённого элемента не ждут: они возвращают `false`. Для дочернего элемента удалённого родителя они ждут и завершаются этой ошибкой.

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

## Тайм-ауты фреймворка {#framework-related-timeouts}

Тестовый фреймворк, который вы используете с WebdriverIO, должен работать с тайм-аутами, особенно потому, что всё происходит асинхронно. Это гарантирует, что процесс тестирования не зависнет, если что-то пойдёт не так.

По умолчанию тайм-аут составляет 10 секунд, то есть отдельный тест не должен длиться дольше.

Отдельный тест в Mocha выглядит так:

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

В Cucumber тайм-аут применяется к отдельному определению шага. Если же вы хотите увеличить тайм-аут, потому что тест выполняется дольше значения по умолчанию, его нужно задать в опциях фреймворка.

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

### Тайм-ауты Mocha и хуки WebdriverIO {#mocha-timeouts-and-the-webdriverio-hooks}

Тест или хук Mocha может изменить собственный тайм-аут с помощью `this.timeout(ms)`. Чтобы получить доступ к `this`, используйте `function`, а не стрелочную функцию. WebdriverIO учитывает это изменение, в том числе `this.timeout(0)`, который отключает тайм-аут. При `mochaOpts.parallelMode` применяется только `mochaOpts.timeout`: `this.timeout()` в тесте или хуке выбрасывает ошибку, а тайм-аут набора (suite) или `it(...).timeout()` игнорируется с предупреждением. См. [Параллельные тесты в файле спецификации](./ParallelTests.md#hooks-and-timeouts).

Тайм-аут теста включает время его хука `beforeTest`, так как Mocha запускает таймер до выполнения хука. При использовании [опции повтора](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) WebdriverIO все попытки теста используют один общий тайм-аут.

Когда у теста или хука истекает тайм-аут, WebdriverIO выполняет `afterTest` (или `afterHook`) до того, как Mocha запустит следующий тест, чтобы этот хук не выполнялся одновременно со следующим тестом. Mocha ждёт эти хуки в течение ещё одного тайм-аута теста.