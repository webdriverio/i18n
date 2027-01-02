---
id: customcommands
title: Користувацькі команди
description: "Додавайте власні команди для браузера та елементів за допомогою addCommand, перевизначайте наявні команди та розширюйте визначення типів TypeScript."
---

Якщо ви хочете розширити екземпляр `browser` власним набором команд, для цього існує метод браузера `addCommand`. Ви можете писати свою команду асинхронно, так само як і у своїх специфікаціях.

## Параметри {#parameters}

### Назва команди {#command-name}

<Option type="String">

Назва, яка визначає команду та буде прикріплена до області видимості браузера або елемента.

</Option>

### Користувацька функція {#custom-function}

<Option type="Function">

Функція, яка виконується під час виклику команди. Область видимості `this` — це [`WebdriverIO.Browser`](/docs/api/browser), [`WebdriverIO.Element`](/docs/api/element) або `WebdriverIO.BrowsingContext`, залежно від того, чи прикріплена команда до браузера, до елементів чи до контекстів перегляду.

</Option>

### Опції {#options}

Об'єкт із параметрами конфігурації, що змінюють поведінку користувацької команди

#### Цільова область видимості {#target-scope}

<Option type="Boolean" default="false" name="attachToElement">

Прапорець, що визначає, чи прикріплювати команду до області видимості браузера чи елемента. Якщо встановлено значення `true`, команда буде командою елемента.

</Option>

<Option type="Boolean" default="false" name="attachToBrowsingContext">

Прапорець для прикріплення команди до кожного контексту перегляду: вкладок, вікон і фреймів, які повертають `browser.url()`, `browser.newWindow()`, `browser.browsingContexts()` та `context.frame()` у сесії WebDriver BiDi. Його не можна поєднувати з `attachToElement`. Див. [Контексти перегляду](#browsing-contexts).

</Option>

#### Вимкнення implicitWait {#disable-implicitwait}

<Option type="Boolean" default="false" name="disableElementImplicitWait">

Прапорець, що визначає, чи потрібно неявно чекати на існування елемента перед викликом користувацької команди.

</Option>

## Приклади {#examples}

Цей приклад показує, як додати нову команду, яка повертає поточну URL-адресу та заголовок як один результат. Область видимості (`this`) — це об'єкт [`WebdriverIO.Browser`](/docs/api/browser).

```js
browser.addCommand('getUrlAndTitle', async function (customVar) {
    // `this` посилається на область видимості `browser`
    return {
        url: await this.getUrl(),
        title: await this.getTitle(),
        customVar: customVar
    }
})
```

Крім того, ви можете розширити екземпляр елемента власним набором команд, встановивши `attachToElement` у значення `true`. Область видимості (`this`) у цьому випадку — це об'єкт [`WebdriverIO.Element`](/docs/api/element).

```js
browser.addCommand("waitAndClick", async function () {
    // `this` — це значення, яке повертає $(selector)
    await this.waitForDisplayed()
    await this.click()
}, { attachToElement: true })
```

За замовчуванням користувацькі команди елементів чекають, поки елемент з'явиться, перш ніж викликати користувацьку команду. Хоча здебільшого це бажана поведінка, за потреби її можна вимкнути за допомогою `disableImplicitWait`:

```js
browser.addCommand("waitAndClick", async function () {
    // `this` — це значення, яке повертає $(selector)
    await this.waitForExists()
    await this.click()
}, { attachToElement: true, disableElementImplicitWait: true })
```

Користувацькі команди дають змогу об'єднати певну послідовність команд, яку ви часто використовуєте, в один виклик. Ви можете визначати користувацькі команди в будь-якому місці свого набору тестів; просто переконайтеся, що команду визначено *до* її першого використання. (Хук `before` у вашому `wdio.conf.js` — одне з вдалих місць для їх створення.)

Після визначення ви можете використовувати їх так:

```js
it('should use my custom command', async () => {
    await browser.url('http://www.github.com')
    const result = await browser.getUrlAndTitle('foobar')

    assert.strictEqual(result.url, 'https://github.com/')
    assert.strictEqual(result.title, 'GitHub · Where software is built')
    assert.strictEqual(result.customVar, 'foobar')
})
```

__Примітка:__ Якщо ви зареєструєте користувацьку команду в області видимості `browser`, вона не буде доступна для елементів. Так само, якщо ви зареєструєте команду в області видимості елемента, вона не буде доступна в області видимості `browser`:

```js
browser.addCommand("myCustomBrowserCommand", () => { return 1 })
const elem = await $('body')
console.log(typeof browser.myCustomBrowserCommand) // виводить "function"
console.log(typeof elem.myCustomBrowserCommand()) // виводить "undefined"

browser.addCommand("myCustomElementCommand", () => { return 1 }, { attachToElement: true })
const elem2 = await $('body')
console.log(typeof browser.myCustomElementCommand) // виводить "undefined"
console.log(await elem2.myCustomElementCommand('foobar')) // виводить "1"

const elem3 = await $('body')
elem3.addCommand("myCustomElementCommand2", () => { return 2 })
console.log(typeof browser.myCustomElementCommand2) // виводить "undefined"
console.log(await elem3.myCustomElementCommand2('foobar')) // виводить "2"
```

__Примітка:__ Якщо вам потрібно об'єднувати користувацьку команду в ланцюжок, назва команди повинна закінчуватися на `$`,

```js
browser.addCommand("user$", (locator) => { return ele })
browser.addCommand("user$", (locator) => { return ele }, { attachToElement: true })
await browser.user$('foo').user$('bar').click()
```

Будьте обережні, щоб не перевантажити область видимості `browser` надто великою кількістю користувацьких команд.

Ми рекомендуємо визначати користувацьку логіку в [об'єктах сторінок](pageobjects), щоб вона була прив'язана до конкретної сторінки.

### Контексти перегляду {#browsing-contexts}

У сесії WebDriver BiDi вкладка, вікно та фрейм є `WebdriverIO.BrowsingContext`. Встановіть `attachToBrowsingContext` у значення `true`, щоб додати команду до всіх них. Область видимості (`this`) — це контекст, на якому було викликано команду, а `this.browser` — браузер, якому він належить:

```js
browser.addCommand('heading', async function () {
    // `this` — це вкладка, вікно або фрейм
    return this.$('h1').getText()
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
console.log(await page.heading())

const frame = await page.frame('iframe')
console.log(await frame.heading())
```

Команда доступна як у вже наявних контекстах, так і в кожному контексті, створеному пізніше, включно з фреймами з іншого джерела (origin). Команда, яка має сенс лише для вкладки чи вікна, може перевіряти `this.isFrame`.

Виклик `addCommand` та `overwriteCommand` безпосередньо на контексті перегляду викидає помилку. Реєструйте команду на браузері.

### Multi-remote {#multi-remote}

`addCommand` працює подібним чином і для multi-remote, за винятком того, що нова команда поширюватиметься на дочірні екземпляри. Вам слід бути уважними під час використання об'єкта `this`, оскільки multi-remote `browser` та його дочірні екземпляри мають різні `this`.

Цей приклад показує, як додати нову команду для multi-remote.

```js
import { multiRemoteBrowser } from '@wdio/globals'

multiRemoteBrowser.addCommand('getUrlAndTitle', async function (this: WebdriverIO.MultiRemoteBrowser, customVar: any) {
    // `this` посилається на:
    //      - область видимості MultiRemoteBrowser для браузера
    //      - область видимості Browser для екземплярів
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

## Розширення визначень типів {#extend-type-definitions}

З TypeScript розширювати інтерфейси WebdriverIO легко. Додайте типи до своїх користувацьких команд так:

1. Створіть файл визначення типів (наприклад, `./src/types/wdio.d.ts`)
2. a. Якщо ви використовуєте файл визначення типів у модульному стилі (з import/export та `declare global WebdriverIO` у файлі визначення типів), обов'язково додайте шлях до файлу у властивість `include` файлу `tsconfig.json`.

   b. Якщо ви використовуєте файли визначення типів в ambient-стилі (без import/export у файлах визначення типів та з `declare namespace WebdriverIO` для користувацьких команд), переконайтеся, що `tsconfig.json` *не* містить жодного розділу `include`, оскільки через це всі файли визначення типів, не вказані в розділі `include`, не будуть розпізнані TypeScript.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Модулі (з import/export)', value: 'modules'},
    {label: 'Ambient-визначення типів (без include у tsconfig)', value: 'ambient'},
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

3. Додайте визначення для своїх команд відповідно до вашого режиму виконання.

<Tabs
  defaultValue="modules"
  values={[
    {label: 'Модулі (з import/export)', value: 'modules'},
    {label: 'Ambient-визначення типів', value: 'ambient'},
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

## Інтеграція сторонніх бібліотек {#integrate-3rd-party-libraries}

Якщо ви використовуєте зовнішні бібліотеки (наприклад, для звернень до бази даних), які підтримують проміси, зручним способом їх інтеграції є обгортання певних методів API користувацькою командою.

Коли ви повертаєте проміс, WebdriverIO гарантує, що не перейде до наступної команди, доки проміс не буде виконано. Якщо проміс буде відхилено, команда викине помилку.

```js
browser.addCommand('makeRequest', async (url) => {
    const response = await fetch(url)
    return await response.json()
})
```

Потім просто використовуйте її у своїх тестових специфікаціях WDIO:

```js
it('execute external library in a sync way', async () => {
    await browser.url('...')
    const body = await browser.makeRequest('http://...')
    console.log(body) // повертає тіло відповіді
})
```

**Примітка:** Результатом вашої користувацької команди є результат промісу, який ви повертаєте.

## Перевизначення команд {#overwriting-commands}

Ви також можете перевизначати вбудовані команди за допомогою `overwriteCommand`.

Робити це не рекомендується, оскільки це може призвести до непередбачуваної поведінки фреймворку!

Загальний підхід подібний до `addCommand`, єдина відмінність полягає в тому, що першим аргументом функції команди є оригінальна функція, яку ви збираєтеся перевизначити. Перегляньте кілька прикладів нижче.

### Перевизначення команд браузера {#overwriting-browser-commands}

```js
/**
 * Виводить кількість мілісекунд перед паузою та повертає її значення.
 *
 * @param pause - назва команди, яку потрібно перевизначити
 * @param this of func - оригінальний екземпляр браузера, на якому було викликано функцію
 * @param originalPauseFunction of func - оригінальна функція pause
 * @param ms of func - фактично передані параметри
  */
browser.overwriteCommand('pause', async function (this, originalPauseFunction, ms) {
    console.log(`sleeping for ${ms}`)
    await originalPauseFunction(ms)
    return ms
})

// потім використовуйте її як раніше
console.log(`was sleeping for ${await browser.pause(1000)}`)
```

### Перевизначення команд елементів {#overwriting-element-commands}

Перевизначення команд на рівні елементів відбувається майже так само. Встановіть `attachToElement` у значення `true`:

```js
/**
 * Спроба прокрутити до елемента, якщо на нього неможливо клікнути.
 * Передайте { force: true }, щоб клікнути за допомогою JS, навіть якщо елемент невидимий або на нього неможливо клікнути.
 * Показує, що тип аргументу оригінальної функції можна зберегти за допомогою `options?: ClickOptions`
 *
 * @param this of func - елемент, на якому було викликано оригінальну функцію
 * @param originalClickFunction of func - оригінальна функція pause
 * @param options of func - фактично передані параметри
 */
browser.overwriteCommand(
    'click',
    async function (this, originalClickFunction, options?: ClickOptions & { force?: boolean }) {
        const { force, ...restOptions } = options || {}
        if (!force) {
            try {
                // спроба кліку
                await originalClickFunction(options)
                return
            } catch (err) {
                if ((err as Error).message.includes('not clickable at point')) {
                    console.warn('WARN: Element', this.selector, 'is not clickable.', 'Scrolling to it before clicking again.')

                    // прокрутити до елемента та клікнути знову
                    await this.scrollIntoView()
                    return originalClickFunction(options)
                }
                throw err
            }
        }

        // клік за допомогою js
        console.warn('WARN: Using force click for', this.selector)
        await browser.execute((el) => {
            el.click()
        }, this)
    },
    { attachToElement: true }, // Не забудьте прикріпити її до елемента
)

// потім використовуйте її як раніше
const elem = await $('body')
await elem.click()

// або передайте параметри
await elem.click({ force: true })
```

### Перевизначення команд контекстів перегляду {#overwriting-browsing-context-commands}

Встановіть `attachToBrowsingContext` у значення `true`, щоб перевизначити вбудовану або користувацьку команду для кожної вкладки, вікна та фрейму. Оригінальна команда прив'язана до контексту, на якому її було викликано:

```js
browser.overwriteCommand('getTitle', async function (this, originalGetTitle) {
    const title = await originalGetTitle()
    return this.isFrame ? `frame: ${title}` : title
}, { attachToBrowsingContext: true })

const page = await browser.url('https://webdriver.io')
const frame = await page.frame('iframe')
console.log(await frame.getTitle()) // "frame: ..."
```

## Додавання нових команд WebDriver {#add-more-webdriver-commands}

Якщо ви використовуєте протокол WebDriver і запускаєте тести на платформі, яка підтримує додаткові команди, не визначені в жодному з визначень протоколів у [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols), ви можете додати їх вручну через інтерфейс `addCommand`. Пакет `webdriver` пропонує обгортку команд, яка дає змогу реєструвати ці нові ендпоінти так само, як і інші команди, забезпечуючи ті самі перевірки параметрів та обробку помилок. Щоб зареєструвати новий ендпоінт, імпортуйте обгортку команд і зареєструйте з її допомогою нову команду так:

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

Виклик цієї команди з неправильними параметрами призводить до такої ж обробки помилок, як і для попередньо визначених команд протоколу, наприклад:

```js
// виклик команди без обов'язкового параметра url та корисного навантаження
await browser.myNewCommand()

/**
 * призводить до такої помилки:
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

Правильний виклик команди, наприклад `browser.myNewCommand('foo', 'bar')`, коректно надсилає запит WebDriver, наприклад, на `http://localhost:4444/session/7bae3c4c55c3bf82f54894ddc83c5f31/foobar/foo` з корисним навантаженням на кшталт `{ foo: 'bar' }`.

:::note
Параметр url `:sessionId` буде автоматично замінено на ідентифікатор сесії WebDriver. Інші параметри url також можна застосовувати, але їх потрібно визначити в `variables`.
:::

Приклади того, як можна визначати команди протоколу, дивіться в пакеті [`@wdio/protocols`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-protocols/src/protocols).