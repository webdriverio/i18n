---
id: multiremote
title: Multi-remote
description: "Керуйте кількома сесіями браузерів або пристроїв з одного тесту за допомогою multi-remote в автономному режимі або з WDIO testrunner."
---

WebdriverIO дозволяє запускати кілька автоматизованих сесій в одному тесті. Це стає в пригоді, коли ви тестуєте функціональність, що потребує кількох користувачів (наприклад, чат або WebRTC-застосунки).

Замість створення кількох віддалених екземплярів, де вам потрібно виконувати спільні команди, як-от [`newSession`](/docs/api/webdriver#newsession) або [`url`](/docs/api/browser/url), на кожному екземплярі, ви можете просто створити екземпляр **multi-remote** і керувати всіма браузерами одночасно.

Для цього просто використайте функцію `multiRemote()` і передайте об'єкт, у якому ключами є імена, а значеннями — `capabilities`. Надаючи кожній capability ім'я, ви можете легко вибрати цей окремий екземпляр і звернутися до нього під час виконання команд на одному екземплярі.

:::info

MultiRemote _не_ призначений для паралельного виконання всіх ваших тестів.
Він призначений для координації кількох браузерів та/або мобільних пристроїв у спеціальних інтеграційних тестах (наприклад, для чат-застосунків).

:::

Більшість команд multi-remote повертають масив результатів. Перший результат відповідає capability, визначеній першою в об'єкті capabilities, другий результат — другій capability і так далі. `mock()` повертає `MultiRemoteMock` замість масиву. Див. [Що повертає mock()](#what-mock-returns).

## Використання автономного режиму {#using-standalone-mode}

Ось приклад того, як створити екземпляр multi-remote в __автономному режимі__:

```js
import { multiRemote } from 'webdriverio'

(async () => {
    const browser = await multiRemote({
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    })

    // відкрити url в обох браузерах одночасно
    await browser.url('http://json.org')

    // викликати команди одночасно
    const title = await browser.getTitle()
    expect(title).toEqual(['JSON', 'JSON'])

    // клікнути на елемент одночасно
    const elem = await browser.$('#someElem')
    await elem.click()

    // клікнути лише в одному браузері (Firefox)
    await elem.getInstance('myFirefoxBrowser').click()
})()
```

## Використання WDIO Testrunner {#using-wdio-testrunner}

Щоб використовувати multi-remote у WDIO testrunner, просто визначте об'єкт `capabilities` у вашому `wdio.conf.js` як об'єкт з іменами браузерів як ключами (замість списку capabilities):

```js
export const config = {
    // ...
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }
    // ...
}
```

Це створить дві сесії WebDriver з Chrome і Firefox. Замість лише Chrome і Firefox ви також можете запустити два мобільні пристрої за допомогою [Appium](http://appium.io) або один мобільний пристрій і один браузер.

Ви також можете запускати multi-remote паралельно, помістивши об'єкт capabilities браузерів у масив. Переконайтеся, що поле `capabilities` включено в кожен браузер, оскільки саме так ми розрізняємо режими.

```js
export const config = {
    // ...
    capabilities: [{
        myChromeBrowser0: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser0: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }, {
        myChromeBrowser1: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser1: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }]
    // ...
}
```

Ви навіть можете запустити один із [хмарних сервісів](https://webdriver.io/docs/cloudservices.html) разом із локальними екземплярами Webdriver/Appium або Selenium Standalone. WebdriverIO автоматично визначає capabilities хмарного бекенду, якщо ви вказали в capabilities браузера `bstack:options` ([Browserstack](https://webdriver.io/docs/browserstack-service.html)), `sauce:options` ([SauceLabs](https://webdriver.io/docs/sauce-service.html)) або `tb:options` ([TestingBot](https://webdriver.io/docs/testingbot-service.html)).

```js
export const config = {
    // ...
    user: process.env.BROWSERSTACK_USERNAME,
    key: process.env.BROWSERSTACK_ACCESS_KEY,
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myBrowserStackFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox',
                'bstack:options': {
                    // ...
                }
            }
        }
    },
    services: [
        ['browserstack', 'selenium-standalone']
    ],
    // ...
}
```

Тут можлива будь-яка комбінація ОС/браузера (включно з мобільними та десктопними браузерами). Усі команди, які ваші тести викликають через змінну `browser`, виконуються паралельно на кожному екземплярі. Це допомагає спростити ваші інтеграційні тести та пришвидшити їх виконання.

Наприклад, якщо ви відкриваєте URL:

```js
browser.url('https://socketio-chat-h9jt.herokuapp.com/')
```

Результатом кожної команди буде об'єкт з іменами браузерів як ключами і результатом команди як значенням, ось так:

```js
// приклад для wdio testrunner
await browser.url('https://www.whatismybrowser.com')

const elem = await $('.string-major')
const result = await elem.getText()

console.log(result[0]) // повертає: 'Chrome 40 on Mac OS X (Yosemite)'
console.log(result[1]) // повертає: 'Firefox 35 on Mac OS X (Yosemite)'
```

Зверніть увагу, що кожна команда виконується одна за одною. Це означає, що команда завершується, коли її виконали всі браузери. Це корисно, оскільки дії браузерів залишаються синхронізованими, що полегшує розуміння того, що відбувається в цей момент.

Іноді для тестування чогось необхідно виконувати різні дії в кожному браузері. Наприклад, якщо ми хочемо протестувати чат-застосунок, має бути один браузер, який надсилає текстове повідомлення, тоді як інший браузер чекає на його отримання, а потім виконує перевірку.

При використанні WDIO testrunner імена браузерів разом з їхніми екземплярами реєструються в глобальній області видимості:

```js
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser.$('#message').setValue('Hi, I am Chrome')
await myChromeBrowser.$('#send').click()

// зачекати, поки надійдуть повідомлення
await $('.messages').waitForExist()
// перевірити, чи одне з повідомлень містить повідомлення від Chrome
assert.true(
    (
        await $$('.messages').map((m) => m.getText())
    ).includes('Hi, I am Chrome')
)
```

У цьому прикладі екземпляр `myFirefoxBrowser` почне чекати на повідомлення, щойно екземпляр `myChromeBrowser` клікне на кнопку `#send`.

MultiRemote дозволяє легко і зручно керувати кількома браузерами, незалежно від того, чи хочете ви, щоб вони робили одне й те саме паралельно, чи різні речі узгоджено.

### Що повертає `$` {#what--returns}

На multi-remote браузері `$`, `custom$` і `react$` повертають один `MultiRemoteElement`. На multi-remote елементі `shadow$`, `nextElement`, `previousElement` і `parentElement` також повертають один такий елемент. Його команди виконуються на кожному екземплярі, а `getInstance` повертає елемент одного браузера.

```js
const host = await $('my-component')
const button = await host.shadow$('button')

await button.click()                                  // клікає в кожному браузері
await button.getInstance('myChromeBrowser').click()  // клікає лише в Chrome
```

### Що повертає `$$` {#what--returns-1}

На multi-remote браузері `$$` повертає `MultiRemoteElementArray`. Кожен запис є `MultiRemoteElement`, що звертається до всіх екземплярів одночасно, а сам масив містить ту саму інформацію, що й звичайний `ElementArray`. `custom$$`, `react$$` і, на multi-remote елементі, `shadow$$` повертають такий самий тип списку.

```js
const messages = await $$('.messages')

messages.length      // найбільша кількість елементів, знайдена одним екземпляром
messages[0]          // MultiRemoteElement, що звертається до всіх екземплярів
messages.selector    // '.messages'
messages.foundWith   // '$$'
messages.parent      // multi-remote браузер або елемент, з якого його отримано
messages.isMultiRemote // true, тож його можна відрізнити від звичайного ElementArray

// асинхронні допоміжні методи масиву доступні, як і для одного браузера
await messages.map((m) => m.getText())
await messages.filter(async (m) => await m.isDisplayed())
```

Коли екземпляри знаходять різну кількість елементів, запис не має елемента для екземпляра, який знайшов менше. Для такого екземпляра `getInstance()` викидає помилку, а команда на цьому записі завершується невдачею. Використовуйте `select()` з екземплярами, які мають цей елемент. Матчер `expect` для всього списку перевіряє кожен екземпляр з його власними елементами:

```js
// myChromeBrowser знаходить 3 повідомлення, myFirefoxBrowser знаходить 2
const messages = await $$('.messages')

messages.length                                       // 3
await messages[2].select('myChromeBrowser').click()  // лише Chrome має третє повідомлення
await expect(messages).toBeElementsArrayOfSize(expect.multiRemote({
    myChromeBrowser: 3,
    myFirefoxBrowser: 2
}))
```

:::info

До v10 це повертало звичайний масив, якщо не було встановлено `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY=true`. Тепер цей масив використовується за замовчуванням, а змінну середовища видалено. Доступ за індексом не змінився, тому код, який лише зчитував `elements[0]`, продовжує працювати.

:::

### Що повертає mock() {#what-mock-returns}

На multi-remote браузері `mock()` повертає `MultiRemoteMock`. Це не масив. `respond()`, `restore()` та інші методи mock виконуються на кожному екземплярі. Перехоплені запити зберігаються в mock окремого браузера, тому зчитуйте їх за допомогою `getInstance`:

```ts
const mock = await browser.mock('*/users/list')

mock.instances // ['myChromeBrowser', 'myFirefoxBrowser']
mock.respond([{ id: 1 }])

const chromeCalls = mock.getInstance('myChromeBrowser').calls
const firefoxCalls = mock.getInstance('myFirefoxBrowser').calls
```

`examples/bidi/multiremote-mock.js` запускає це на двох headless-сесіях Chrome.

`instances` відповідає порядку, в якому були створені mock. Після `select()` цей порядок може відрізнятися від `browser.instances`:

```ts
const selected = await browser.select('myFirefoxBrowser', 'myChromeBrowser').mock('*/users/list')

selected.instances // ['myFirefoxBrowser', 'myChromeBrowser']
selected.getInstance('myChromeBrowser') // mock для Chrome, незалежно від порядку
```

`getInstance` викидає `Multi-remote object has no instance named "<name>"`, коли `name` немає в `instances`.

Щоб створити mock лише для одного браузера, викличте `mock()` на цьому екземплярі:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/users/list')
```

## Доступ до екземплярів браузера за допомогою рядків через об'єкт browser {#accessing-browser-instances-using-strings-via-the-browser-object}
Окрім доступу до екземпляра браузера через їхні глобальні змінні (наприклад, `myChromeBrowser`, `myFirefoxBrowser`), ви також можете отримати доступ до них через об'єкт `browser`, наприклад `browser["myChromeBrowser"]` або `browser["myFirefoxBrowser"]`. Список усіх ваших екземплярів можна отримати через `browser.instances`. Це особливо корисно при написанні багаторазових кроків тесту, які можна виконати в будь-якому браузері, наприклад:

wdio.conf.js:
```js
    capabilities: {
        userA: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        userB: {
            capabilities: {
                browserName: 'chrome'
            }
        }
    }
```

Файл Cucumber:
    ```feature
    When User A types a message into the chat
    ```

Файл визначення кроків:
```js
When(/^User (.) types a message into the chat/, async (userId) => {
    await browser.getInstance(`user${userId}`).$('#message').setValue('Hi, I am Chrome')
    await browser.getInstance(`user${userId}`).$('#send').click()
})
```

## Перевірки {#assertions}

Матчери `expect` підтримують multi-remote браузери, елементи та mock. За замовчуванням кожен екземпляр має відповідати очікуваному значенню:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle('My App')
await expect(multiRemoteBrowser.$('h1')).toHaveText('Welcome')
```

Щоб очікувати різне значення для кожного екземпляра, використовуйте `expect.multiRemote()` з одним значенням для кожного імені екземпляра:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle(expect.multiRemote({
    myChromeBrowser: 'My App',
    myFirefoxBrowser: expect.stringContaining('App')
}))
```

Усі підтримувані матчери та необхідну конфігурацію дивіться в [посібнику expect-webdriverio щодо multi-remote](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/MultiRemote.md).

## Доступ до одного екземпляра {#accessing-one-instance}

Імена екземплярів не є властивостями multi-remote браузера чи multi-remote елемента. `browser.myChromeBrowser` і `elem.myChromeDriver` не встановлені. Запитуйте сесію за допомогою `getInstance` або звужуйте multi-remote об'єкт за допомогою `select`:

```ts
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser?.$$('button')

const myChromeElement = (await browser.$('button')).getInstance('myChromeBrowser')
await myChromeElement.click()

await browser.select('myChromeBrowser').url('https://webdriver.io')
```

Testrunner усе ще призначає кожне ім'я екземпляра як окрему глобальну змінну, коли `injectGlobals` залишено увімкненим, тому тест може викликати `myChromeBrowser.$('button')`, не звертаючись до `browser`. Ця глобальна змінна — це окрема сесія з `getInstance`, а не поле multi-remote об'єкта.