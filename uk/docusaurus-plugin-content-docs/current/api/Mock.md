---
id: mock
title: Об'єкт Mock
---

Об'єкт mock — це об'єкт, який представляє мережевий мок і містить інформацію про запити, що відповідали заданим `url` та `filterOptions`. Його можна отримати за допомогою команди [`mock`](/docs/api/browser/mock).

:::info

Зверніть увагу, що використання команди `mock` потребує підтримки протоколу Chrome DevTools.
Така підтримка є, якщо ви запускаєте тести локально в браузері на основі Chromium або якщо
використовуєте Selenium Grid v4 чи новішу версію. Цю команду __не можна__ використовувати під час запуску
автоматизованих тестів у хмарі. Дізнайтеся більше в розділі [Протоколи автоматизації](/docs/automationProtocols).

:::

Більше про мокування запитів і відповідей у WebdriverIO можна прочитати в нашому посібнику [Моки та шпигуни](/docs/mocksandspies).

## Multi-remote {#multi-remote}

У браузері [multi-remote](/docs/multiremote) [`browser.mock()`](/docs/api/browser/mock) повертає `MultiRemoteMock` замість цього об'єкта. `instances` містить список імен браузерів, а `getInstance(name)` повертає `Mock` для відповідного браузера. `respond()`, `restore()` та інші наведені нижче методи виконуються на кожному екземплярі. `calls` залишається в моку кожного екземпляра: `mock.getInstance('myChromeBrowser').calls`.

`getInstance` викидає помилку `Multi-remote object has no instance named "<name>"`, якщо `name` не входить до `instances`.

## Властивості {#properties}

Об'єкт mock містить такі властивості:

| Назва | Тип | Деталі |
| ---- | ---- | ------- |
| `url` | `String` | URL, переданий у команду mock |
| `filterOptions` | `Object` | Параметри фільтра ресурсів, передані в команду mock |
| `browser` | `Object` | [Об'єкт Browser](/docs/api/browser), який використовувався для отримання об'єкта mock. |
| `calls` | `Object[]` | Інформація про відповідні запити браузера, що містить такі властивості, як `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` та `body` |

## Методи {#methods}

Об'єкти mock надають різні команди, перелічені в розділі `mock`, які дозволяють користувачам змінювати поведінку запиту або відповіді.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## Події {#events}

Об'єкт mock є EventEmitter, і для ваших сценаріїв використання генерується кілька подій.

Ось список подій.

### `request` {#request}

Ця подія генерується під час запуску мережевого запиту, який відповідає шаблонам мока. Запит передається у функцію зворотного виклику події.

Інтерфейс запиту:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

Ця подія генерується, коли мережеву відповідь перезаписано за допомогою [`respond`](/docs/api/mock/respond) або [`respondOnce`](/docs/api/mock/respondOnce). Відповідь передається у функцію зворотного виклику події.

Інтерфейс відповіді:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

Ця подія генерується, коли мережевий запит перервано за допомогою [`abort`](/docs/api/mock/abort) або [`abortOnce`](/docs/api/mock/abortOnce). Інформація про збій передається у функцію зворотного виклику події.

Інтерфейс збою:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

Ця подія генерується, коли додається новий збіг, перед `continue` або `overwrite`. Збіг передається у функцію зворотного виклику події.

Інтерфейс збігу:
```ts
interface MatchEvent {
    url: string // URL запиту (без фрагмента).
    urlFragment?: string // Фрагмент запитуваного URL, що починається з решітки, якщо він є.
    method: string // Метод HTTP-запиту.
    headers: Record<string, string> // Заголовки HTTP-запиту.
    postData?: string // Дані HTTP POST-запиту.
    hasPostData?: boolean // True, якщо запит містить POST-дані.
    mixedContentType?: MixedContentType // Тип змішаного вмісту запиту.
    initialPriority: ResourcePriority // Пріоритет запиту ресурсу на момент надсилання запиту.
    referrerPolicy: ReferrerPolicy // Політика реферера запиту, як визначено в https://www.w3.org/TR/referrer-policy/
    isLinkPreload?: boolean // Чи завантажено через link preload.
    body: string | Buffer | JsonCompatible // Тіло відповіді фактичного ресурсу.
    responseHeaders: Record<string, string> // Заголовки HTTP-відповіді.
    statusCode: number // Код статусу HTTP-відповіді.
    mockedResponse?: string | Buffer // Якщо мок, що генерує подію, також змінив її відповідь.
}
```

### `continue` {#continue}

Ця подія генерується, коли мережеву відповідь не було ні перезаписано, ні перервано, або якщо відповідь уже було надіслано іншим моком. `requestId` передається у функцію зворотного виклику події.

## Який мок відповідає на запит {#which-mock-answers-a-request}

Одному запиту може відповідати кілька моків. На кожному етапі запиту (перед надсиланням запиту та коли починається відповідь) на нього діє один мок у такому порядку:

1. Мок, який діє (`respond`, `abort`, `request`), має перевагу над моком, який лише пропускає запит, наприклад шпигуном або моком, що вичерпав свої виклики `once`.
2. Мок вкладки або паралельного тесту має перевагу над моком на рівні сесії з `browser.mock()`.
3. Перемагає мок, створений першим.

Інші моки генерують для цього запиту подію `continue`. `abort()`, який поступається і завершує запит збоєм на початку відповіді, натомість генерує `fail`.

Кожен етап має власного переможця, тож на один запит можуть діяти два моки. Наприклад, перезапис `request()` вкладки може змінити запит, а потім `respond()` на рівні сесії може замінити відповідь.

`browser.mock()` замінює наявний мок лише тоді, коли визначення URL та область дії (рівень сесії, вкладка або паралельний тест) однакові.

Якщо мок очікує на відповідь (наприклад, із фільтром `statusCode`), а відповідь не відповідає фільтру, у Chrome відповідає наступний мок у цьому порядку. У Firefox мок, який очікує на відповідь, не може надіслати тіло після того, як запит було відправлено. Він поступається моку, що відповідає раніше, і WebdriverIO записує в журнал одне попередження для кожного такого мока.

Мок, який поступається перед надсиланням запиту, дозволяє запиту дійти до сервера. Його перезапис `request()` або `redirect()` не застосовується до цього запиту. Те саме стосується `abort()` та `respond()` з `fetchResponse: false`. Коли такий `respond()` відповідає на етапі відповіді, він надсилає статус 200 або значення свого параметра `statusCode`. У Firefox він не може надіслати тіло на етапі відповіді, тому проходить справжня відповідь. У Chrome `abort()` на рівні сесії, який поступається моку, що очікує на відповідь, завершує запит збоєм лише після того, як сервер відповів, і лише тоді, коли відповідь не відповідає фільтру цього мока. Така сама передача відбувається між двома моками `browser.mock()`, коли старіший з них очікує на відповідь. У Firefox `abort()` перемагає ще до надсилання запиту.

Якщо функція фільтра або обробник події `request` відповідного мока викидає помилку, WebdriverIO записує помилку в журнал і завершує запит збоєм.

Цей порядок застосовується до моків одного об'єкта браузера. Два клієнти `attach()` однієї сесії не спільно використовують його: мок одного клієнта не поступається моку іншого клієнта. Але `browser.mock()` з тим самим визначенням URL на одному клієнті замінює мок іншого клієнта, оскільки обидва клієнти використовують ту саму сесію.

## Приклади {#examples}

Отримання кількості запитів, що очікують на виконання:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // важливо відповідати всім запитам, інакше отримане значення може дуже заплутати.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

Викидання помилки при мережевому збої 404:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // очікуємо тут, оскільки деякі запити можуть усе ще виконуватися
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

Визначення, чи було використано значення відповіді мока:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // спрацьовує для першого запиту до '**/foo/**'
}).on('continue', () => {
    // спрацьовує для решти запитів до '**/foo/**'
})

secondMock.on('continue', () => {
    // спрацьовує для першого запиту до '**/foo/bar/**'
}).on('overwrite', () => {
    // спрацьовує для решти запитів до '**/foo/bar/**'
})
```

У цьому прикладі `firstMock` було визначено першим, і він має один виклик `respondOnce`, тому значення відповіді `secondMock` не буде використано для першого запиту. Після того як `firstMock` використав свою відповідь, він лише пропускає запити, тому для решти з них використовується значення відповіді `secondMock`.