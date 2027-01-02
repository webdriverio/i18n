---
id: mocksandspies
title: Моки и шпионы запросов
description: "Мокайте сетевые запросы и ответы в тестах с помощью browser.mock, прерывайте запросы и проверяйте вызовы с помощью шпионов."
---

WebdriverIO имеет встроенную поддержку изменения сетевых ответов, что позволяет сосредоточиться на тестировании фронтенд-приложения без необходимости настраивать бэкенд или мок-сервер. Вы можете определять пользовательские ответы для веб-ресурсов, таких как запросы к REST API, прямо в тесте и динамически изменять их.

:::info

Обратите внимание, что для использования команды `mock` требуется поддержка WebDriver Bidi. Обычно она есть при локальном запуске тестов в браузере на основе Chromium или в Firefox, а также при использовании Selenium Grid версии 4 или выше. Если вы запускаете тесты в облаке, убедитесь, что ваш облачный провайдер поддерживает WebDriver Bidi.

:::

## Создание мока {#creating-a-mock}

Прежде чем изменять какие-либо ответы, необходимо сначала определить мок. Мок описывается URL ресурса и может фильтроваться по [методу запроса](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) или [заголовкам](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers). Ресурс сопоставляется с помощью [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern), где `*` соответствует любой последовательности символов. URL без протокола сопоставляется только с путём запроса, поэтому `*/users/list` соответствует этому пути на любом источнике (origin):

```js
// мокаем все ресурсы, оканчивающиеся на "/users/list"
const userListMock = await browser.mock('*/users/list')

// или можно задать мок, фильтруя ресурсы по заголовкам или
// коду статуса, мокаем только успешные запросы к json-ресурсам
const strictMock = await browser.mock('*', {
    // мокаем все json-ответы
    requestHeaders: { 'Content-Type': 'application/json' },
    // которые были успешными
    statusCode: 200
})

// вместо строки можно также передать `URLPattern`; полифилл
// работает и в средах без нативной поддержки URLPattern
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

Одиночный `*` соответствует любым символам, включая `/`. В строковом шаблоне WebdriverIO заменяет `**` на `*`, поэтому `'**/api/**'` — то же самое, что `'*/api/*'`.

Второй мок с тем же шаблоном URL и теми же параметрами фильтрации заменяет первый: WebdriverIO восстанавливает первый мок, и он больше не изменяет запросы и не записывает вызовы. Чтобы сохранить оба мока, задайте им разные параметры фильтрации. Например, строки `'**/users'` и `'*/users'` — это один и тот же мок, а `'*/users'` и `'*/users'` с `{ method: 'POST' }` — два разных мока.

:::

:::warning

WebdriverIO не изменяет объект `URLPattern`. В объекте используйте одиночный `*`: повторяющиеся подстановочные знаки перед фиксированным текстом, например `{ pathname: '**/api/**' }`, могут сделать сопоставление очень медленным на длинном URL, который не совпадает с шаблоном, и привести к зависанию теста. См. [issue #13548](https://github.com/webdriverio/webdriverio/issues/13548).

В компонентных тестах используйте фиксированные протокол и имя хоста, чтобы трафик раннера не попадал под перехват; см. [моки запросов в компонентном тестировании](/docs/component-testing/mocking#requests).

:::

## Задание пользовательских ответов {#specifying-custom-responses}

После того как вы определили мок, вы можете задать для него пользовательские ответы. Такими ответами могут быть объект для ответа в формате JSON, локальный файл для ответа пользовательской фикстурой или веб-ресурс для замены ответа ресурсом из интернета.

### Мокирование API-запросов {#mocking-api-requests}

Чтобы замокать API-запросы, от которых ожидается JSON-ответ, достаточно вызвать `respond` у объекта мока с произвольным объектом, который вы хотите вернуть, например:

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
// выводит: "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

Вы также можете изменить заголовки ответа и код статуса, передав параметры мок-ответа следующим образом:

```js
mock.respond({ ... }, {
    // ответить с кодом статуса 404
    statusCode: 404,
    // объединить заголовки ответа со следующими заголовками
    headers: { 'x-custom-header': 'foobar' }
})
```

Если вы хотите, чтобы мок вообще не обращался к бэкенду, передайте `false` в флаг `fetchResponse`.

```js
mock.respond({ ... }, {
    // не вызывать реальный бэкенд
    fetchResponse: false
})
```

`fetchResponse: false` никогда не обращается к бэкенду. Моку, созданному с фильтром `statusCode` или `responseHeaders`, нужен этот ответ, чтобы определить, подходит ли запрос, поэтому `respond()` и `respondOnce()` выбрасывают ошибку, если их совместить. Уберите фильтр по ответу или не задавайте `fetchResponse`, чтобы мок мог прочитать ответ бэкенда и затем заменить его.

Рекомендуется хранить пользовательские ответы в файлах фикстур, чтобы просто подключать их в тесте следующим образом:

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### Мокирование текстовых ресурсов {#mocking-text-resources}

Если вы хотите изменить текстовые ресурсы, такие как JavaScript, CSS-файлы или другие текстовые ресурсы, можно просто передать путь к файлу, и WebdriverIO заменит им исходный ресурс, например:

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// или ответить собственным JS
scriptMock.respond('alert("I am a mocked resource")')
```

### Перенаправление веб-ресурсов {#redirect-web-resources}

Вы также можете просто заменить один веб-ресурс другим, если нужный ответ уже размещён в интернете. Это работает как с отдельными ресурсами страницы, так и с самой веб-страницей, например:

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // возвращает "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js"
```

### Динамические ответы {#dynamic-responses}

Если ваш мок-ответ зависит от исходного ответа ресурса, вы можете динамически изменять ресурс, передав функцию, которая получает исходный ответ в качестве параметра и задаёт мок на основе возвращаемого значения, например:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // заменяем содержимое задач их номером в списке
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// возвращает
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## Прерывание моков {#aborting-mocks}

Вместо возврата пользовательского ответа вы также можете просто прервать запрос с одной из следующих HTTP-ошибок:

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

Это очень полезно, если вы хотите заблокировать на странице сторонние скрипты, которые негативно влияют на ваш функциональный тест. Прервать мок можно, просто вызвав `abort` или `abortOnce`, например:

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## Шпионы {#spies}

Каждый мок автоматически является шпионом, который подсчитывает количество запросов браузера к этому ресурсу. Если вы не задали для мока пользовательский ответ или причину прерывания, он продолжает работу со стандартным ответом, который вы получили бы обычно. Это позволяет проверить, сколько раз браузер выполнил запрос, например, к определённому API-эндпоинту.

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // возвращает 0

// регистрируем пользователя
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// проверяем, был ли выполнен API-запрос
expect(mock.calls.length).toBe(1)

// проверяем ответ
expect(mock.calls[0].body).toEqual({ success: true })
```

Если нужно дождаться ответа на подходящий запрос, используйте `mock.waitForResponse(options)`. См. справочник API: [waitForResponse](/docs/api/mock/waitForResponse).

## Multi-remote {#multi-remote}

В [multi-remote](/docs/multiremote) браузере `mock()` возвращает `MultiRemoteMock`, а не один `Mock`. Такие методы, как `respond()` и `restore()`, выполняются на каждом экземпляре. `waitForResponse()` ожидает, пока у каждого экземпляра не появится подходящий ответ. Перехваченные запросы сохраняются в моке соответствующего браузера:

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// регистрируем пользователя в каждом браузере, чтобы каждая сессия отправила запрос
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

`mock.instances` перечисляет эти имена в том порядке, в котором были созданы моки. `getInstance` выбрасывает ошибку `Multi-remote object has no instance named "<name>"`, если имени нет в этом списке. Мок, созданный из `browser.select('myFirefoxBrowser', 'myChromeBrowser')`, указывает Firefox первым, что может отличаться от `browser.instances`.

Чтобы создать заглушку только для одного браузера, вызовите `mock()` на этом экземпляре:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```