---
id: mocksandspies
title: Моки та шпигуни для запитів
description: "Мокайте мережеві запити та відповіді у своїх тестах за допомогою browser.mock, переривайте запити та перевіряйте виклики за допомогою шпигунів."
---

WebdriverIO має вбудовану підтримку модифікації мережевих відповідей, що дозволяє зосередитися на тестуванні фронтенд-застосунку без необхідності налаштовувати бекенд або мок-сервер. Ви можете визначати власні відповіді для веб-ресурсів, як-от запити до REST API, у своєму тесті та динамічно їх змінювати.

:::info

Зауважте, що використання команди `mock` потребує підтримки WebDriver Bidi. Зазвичай вона є під час локального запуску тестів у браузері на основі Chromium або у Firefox, а також якщо ви використовуєте Selenium Grid v4 або новішої версії. Якщо ви запускаєте тести у хмарі, переконайтеся, що ваш хмарний провайдер підтримує WebDriver Bidi.

:::

## Створення моку {#creating-a-mock}

Перш ніж змінювати будь-які відповіді, потрібно спочатку визначити мок. Цей мок описується URL-адресою ресурсу і може бути відфільтрований за [методом запиту](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) або [заголовками](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers). Ресурс зіставляється за допомогою [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern), де `*` відповідає будь-якій послідовності символів. URL без протоколу зіставляється лише зі шляхом запиту, тому `*/users/list` відповідає цьому шляху на будь-якому походженні (origin):

```js
// мокати всі ресурси, що закінчуються на "/users/list"
const userListMock = await browser.mock('*/users/list')

// або ви можете визначити мок, фільтруючи ресурси за заголовками чи
// кодом статусу, мокати лише успішні запити до json-ресурсів
const strictMock = await browser.mock('*', {
    // мокати всі json-відповіді
    requestHeaders: { 'Content-Type': 'application/json' },
    // які були успішними
    statusCode: 200
})

// замість рядка ви також можете передати `URLPattern`; поліфіл
// також працює в середовищах без нативної підтримки URLPattern
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

Одна `*` відповідає будь-яким символам, включно з `/`. У рядковому шаблоні WebdriverIO замінює `**` на `*`, тому `'**/api/**'` — це те саме, що й `'*/api/*'`.

Другий мок з тим самим шаблоном URL і тими самими параметрами фільтрації замінює перший: WebdriverIO відновлює перший мок, тож він більше не змінює запити й не записує виклики. Щоб зберегти обидва моки, задайте їм різні параметри фільтрації. Наприклад, рядки `'**/users'` і `'*/users'` — це один і той самий мок, тоді як `'*/users'` і `'*/users'` з `{ method: 'POST' }` — це два моки.

:::

:::warning

WebdriverIO не змінює об'єкт `URLPattern`. В об'єкті використовуйте одну `*`: повторювані символи підстановки перед фіксованим текстом, як-от `{ pathname: '**/api/**' }`, можуть зробити зіставлення дуже повільним для довгого URL, який не відповідає шаблону, і заморозити тест. Див. [issue #13548](https://github.com/webdriverio/webdriverio/issues/13548).

У компонентних тестах використовуйте фіксовані протокол та ім'я хоста, щоб трафік раннера не потрапляв під перехоплення; див. [моки запитів у компонентному тестуванні](/docs/component-testing/mocking#requests).

:::

## Визначення власних відповідей {#specifying-custom-responses}

Після того як ви визначили мок, ви можете задати для нього власні відповіді. Ці власні відповіді можуть бути об'єктом для відповіді у форматі JSON, локальним файлом для відповіді з власною фікстурою або веб-ресурсом для заміни відповіді ресурсом з інтернету.

### Мокання API-запитів {#mocking-api-requests}

Щоб мокати API-запити, від яких очікується JSON-відповідь, достатньо викликати `respond` на об'єкті моку з довільним об'єктом, який ви хочете повернути, наприклад:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/')

mock.respond([{
    title: 'Injected (non) completed Todo',
    order: null,
    completed: false
}, {
    title: 'Injected completed Todo',
    order: null,
    completed: true
}], {
    headers: {
        'Access-Control-Allow-Origin': '*'
    },
    fetchResponse: false
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li').map(el => el.getText()))
// виводить: "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

Ви також можете змінити заголовки відповіді, а також код статусу, передавши деякі параметри мок-відповіді таким чином:

```js
mock.respond({ ... }, {
    // відповісти з кодом статусу 404
    statusCode: 404,
    // об'єднати заголовки відповіді з наступними заголовками
    headers: { 'x-custom-header': 'foobar' }
})
```

Якщо ви хочете, щоб мок взагалі не звертався до бекенду, можна передати `false` для прапорця `fetchResponse`.

```js
mock.respond({ ... }, {
    // не викликати справжній бекенд
    fetchResponse: false
})
```

`fetchResponse: false` ніколи не звертається до бекенду. Моку, створеному з фільтром `statusCode` або `responseHeaders`, потрібна ця відповідь, щоб визначити, чи він збігається, тому `respond()` і `respondOnce()` викидають помилку, якщо їх поєднати. Приберіть фільтр за відповіддю або не задавайте `fetchResponse`, щоб мок міг прочитати відповідь бекенду, а потім замінити її.

Рекомендується зберігати власні відповіді у файлах фікстур, щоб ви могли просто імпортувати їх у своєму тесті таким чином:

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### Мокання текстових ресурсів {#mocking-text-resources}

Якщо ви хочете змінити текстові ресурси, як-от JavaScript, CSS-файли або інші текстові ресурси, ви можете просто передати шлях до файлу, і WebdriverIO замінить ним оригінальний ресурс, наприклад:

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// або відповісти власним JS
scriptMock.respond('alert("I am a mocked resource")')
```

### Перенаправлення веб-ресурсів {#redirect-web-resources}

Ви також можете просто замінити веб-ресурс іншим веб-ресурсом, якщо бажана відповідь уже розміщена в мережі. Це працює як з окремими ресурсами сторінки, так і з самою вебсторінкою, наприклад:

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // повертає "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js"
```

### Динамічні відповіді {#dynamic-responses}

Якщо ваша мок-відповідь залежить від оригінальної відповіді ресурсу, ви також можете динамічно змінювати ресурс, передавши функцію, яка отримує оригінальну відповідь як параметр і встановлює мок на основі значення, що повертається, наприклад:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // замінити вміст todo їхнім номером у списку
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// повертає
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## Переривання моків {#aborting-mocks}

Замість повернення власної відповіді ви також можете просто перервати запит з однією з таких HTTP-помилок:

- Failed
- Aborted
- TimedOut
- AccessDenied
- ConnectionClosed
- ConnectionReset
- ConnectionRefused
- ConnectionAborted
- ConnectionFailed
- NameNotResolved
- InternetDisconnected
- AddressUnreachable
- BlockedByClient
- BlockedByResponse

Це дуже корисно, якщо ви хочете заблокувати на своїй сторінці сторонні скрипти, які негативно впливають на ваш функціональний тест. Ви можете перервати мок, просто викликавши `abort` або `abortOnce`, наприклад:

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## Шпигуни {#spies}

Кожен мок автоматично є шпигуном, який підраховує кількість запитів, зроблених браузером до цього ресурсу. Якщо ви не застосовуєте до моку власну відповідь або причину переривання, він продовжує роботу зі стандартною відповіддю, яку ви зазвичай отримали б. Це дозволяє перевірити, скільки разів браузер зробив запит, наприклад, до певного API-ендпоінту.

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // повертає 0

// зареєструвати користувача
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// перевірити, чи було зроблено API-запит
expect(mock.calls.length).toBe(1)

// перевірити відповідь
expect(mock.calls[0].body).toEqual({ success: true })
```

Якщо вам потрібно дочекатися, поки відповідний запит отримає відповідь, використовуйте `mock.waitForResponse(options)`. Див. довідник API: [waitForResponse](/docs/api/mock/waitForResponse).

## Multi-remote {#multi-remote}

У браузері [multi-remote](/docs/multiremote) `mock()` повертає `MultiRemoteMock`, а не один `Mock`. Такі методи, як `respond()` і `restore()`, виконуються на кожному екземплярі. `waitForResponse()` чекає, доки кожен екземпляр не отримає відповідну відповідь. Перехоплені запити зберігаються в моку для відповідного браузера:

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// зареєструвати користувача в кожному браузері, щоб кожна сесія надіслала запит
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

`mock.instances` містить ці імена в порядку створення моків. `getInstance` викидає помилку `Multi-remote object has no instance named "<name>"`, якщо імені немає в цьому списку. Мок, створений з `browser.select('myFirefoxBrowser', 'myChromeBrowser')`, містить Firefox першим, що може відрізнятися від `browser.instances`.

Щоб створити заглушку лише для одного браузера, викличте `mock()` на цьому екземплярі:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```