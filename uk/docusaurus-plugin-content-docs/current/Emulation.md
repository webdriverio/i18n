---
id: emulation
title: Емуляція
description: "Емулюйте геолокацію, медіафункції, user agent, мережу, локаль, часовий пояс, екран і пристрої за допомогою команди emulate."
---

За допомогою WebdriverIO ви можете емулювати поведінку браузера, використовуючи команду [`emulate`](/docs/api/browser/emulate). Команда керує [модулем емуляції WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-emulation) для поточного контексту перегляду верхнього рівня. Перевизначення застосовується негайно. Вам не потрібно перезавантажувати сторінку. Винятком є `clock`: у BiDi немає команди для годинника, тому ця область досі встановлює фейкові таймери.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

Ця функція вимагає підтримки WebDriver Bidi у браузері. Хоча останні версії Chrome, Edge та Firefox мають таку підтримку, Safari __її не має__. Слідкуйте за оновленнями на [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned). Крім того, якщо ви використовуєте хмарного постачальника для запуску браузерів, переконайтеся, що ваш постачальник також підтримує WebDriver Bidi.

Щоб увімкнути WebDriver Bidi для вашого тесту, переконайтеся, що у ваших capabilities встановлено `webSocketUrl: true`.

Браузер, який не реалізує команду, відхиляє виклик із власною помилкою: `unknown command` або `unsupported operation`. WebdriverIO повертає цю помилку. Він не переходить на запасний варіант із preload-скриптом або CDP.

:::

`emulate` повертає функцію, яка очищує відповідну область. [`browser.restore()`](/docs/api/browser/restore) очищує всі активні області або ті, які ви перелічите.

## Геолокація {#geolocation}

Змініть геолокацію браузера на певну місцевість, наприклад:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // outputs: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

Це використовує стек геолокації браузера, включно з `getCurrentPosition` і `watchPosition`. Сторінці все ще може знадобитися надати дозвіл на геолокацію, як у прикладі. Необов'язкові поля: `accuracy`, `altitude`, `altitudeAccuracy`, `heading` і `speed`.

Щоб сторінка не змогла отримати позицію:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Колірна схема та інші медіафункції {#color-scheme-and-other-media-features}

Змініть медіафункцію `prefers-color-scheme`:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // outputs: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // outputs: "#000000"
```

Це оновлює CSS `@media (prefers-color-scheme)`, а також [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia). Перезавантаження не потрібне.

`media` встановлює решту мапи медіафункцій, наприклад зменшений рух:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` і `media` використовують спільну мапу. Команда BiDi замінює всю мапу, тому перемагає пізніший виклик. Відновлення будь-якої з цих областей очищує мапу.

`forcedColors` — це інша команда. Вона встановлює тему примусових кольорів (`'light'` або `'dark'`), а не медіафункцію `forced-colors`. Ця медіафункція залишається в `media` як `forcedColors: 'none' | 'active'`.

## User Agent {#user-agent}

Змініть user agent браузера так:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

Це перевизначення user agent самого браузера. Це не змінена властивість `navigator.userAgent`. Виробники браузерів поступово відмовляються від User Agent.

## Стан підключення до мережі {#online-state}

Переведіть контекст перегляду в офлайн-режим:

```ts
await browser.emulate('onLine', false)
```

`false` надсилає `emulation.setNetworkConditions` із `{ type: 'offline' }`. Fetch, WebSocket і WebTransport завершуються помилкою, а [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) відповідно змінюється. `true`, а також відновлення області, очищує цю умову. Пропускна здатність і затримка залишаються за [`throttleNetwork`](/docs/api/browser/throttleNetwork). Мережеві умови BiDi підтримують лише офлайн-режим.

## Локаль, часовий пояс і сенсорне введення {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` — це тег BCP 47. `timezone` — це назва IANA або зміщення, наприклад `+02:00`. `touch` — це `maxTouchPoints`, і значення має бути цілим числом `>= 1`. Відновлення `touch` очищує перевизначення. Встановити `0` неможливо.

## Екран, орієнтація та макет {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` — це область екрана, доступна вебсторінці, а не viewport. `orientation.natural` має значення `'portrait'` або `'landscape'`. `orientation.type` має значення `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` або `'landscape-secondary'`.

`viewportMeta` приймає лише `true`. Значення за специфікацією — `true | null`, тому `false` не існує. Відновлення очищує його. `textLayout` приймає лише `'mobile'`. `scripting` можна лише вимкнути. Специфікація не дозволяє примусово ввімкнути виконання скриптів. `scrollbar` має значення `'classic'` або `'overlay'`.

## Годинник {#clock}

Ви можете змінювати системний годинник браузера за допомогою команди [`emulate`](/docs/emulation). Вона перевизначає нативні глобальні функції, пов'язані з часом, дозволяючи керувати ними синхронно через `clock.tick()` або отриманий об'єкт годинника. Це включає керування:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

Годинник починається з епохи unix (мітка часу 0). Це означає, що коли ви створюєте новий Date у вашому застосунку, він матиме час 1 січня 1970 року, якщо ви не передасте жодних інших параметрів команді `emulate`.

##### Приклад {#example}

Під час виклику `browser.emulate('clock', { ... })` глобальні функції негайно перезаписуються для поточної сторінки, а також для всіх наступних сторінок, наприклад:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

Ви можете змінити системний час, викликавши [`setSystemTime`](/docs/api/clock/setSystemTime) або [`tick`](/docs/api/clock/tick).

Об'єкт `FakeTimerInstallOpts` може мати такі властивості:

 ```ts
interface FakeTimerInstallOpts {
    // Встановлює фейкові таймери із зазначеною епохою unix
    // @default: 0
    now?: number | Date | undefined;

    // Масив з назвами глобальних методів і API, які потрібно підробити. За замовчуванням WebdriverIO
    // не замінює `nextTick()` і `queueMicrotask()`. Наприклад,
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` підробить лише
    // `setTimeout()` і `nextTick()`
    toFake?: FakeMethod[] | undefined;

    // Максимальна кількість таймерів, які будуть запущені під час виклику runAll() (за замовчуванням: 1000)
    loopLimit?: number | undefined;

    // Вказує WebdriverIO автоматично збільшувати імітований час на основі зміщення реального
    // системного часу (наприклад, імітований час збільшуватиметься на 20 мс за кожні 20 мс зміни
    // реального системного часу)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // Актуально лише при використанні з shouldAdvanceTime: true. Збільшує імітований час на
    // advanceTimeDelta мс за кожні advanceTimeDelta мс зміни реального системного часу
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // Вказує FakeTimers очищати 'нативні' (тобто не фейкові) таймери, делегуючи це їхнім
    // відповідним обробникам. За замовчуванням вони не очищуються, що може призвести до
    // неочікуваної поведінки, якщо таймери існували до встановлення FakeTimers.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## Пристрій {#device}

Команда `emulate` також підтримує емуляцію певного мобільного або настільного пристрою. Її в жодному разі не слід використовувати для мобільного тестування, оскільки рушії настільних браузерів відрізняються від мобільних. Її слід використовувати лише тоді, коли ваш застосунок має специфічну поведінку для менших розмірів viewport.

Для пристрою WebdriverIO:

- встановлює user agent з дескриптора
- встановлює viewport і коефіцієнт масштабування пристрою
- встановлює `maxTouchPoints` на `1`, якщо дескриптор має сенсорне введення, а інакше очищує налаштування сенсорного введення
- встановлює мобільний текстовий макет і мета-тег viewport, якщо дескриптор є мобільним, а інакше очищує їх

У Chrome і Edge мобільний пристрій не встановлює мета-тег viewport. З цим перевизначенням Chromium розміщує елементи з `position: fixed` у блоці, що вчетверо більший за viewport. Якщо вашій сторінці потрібен її мета-тег viewport, наприклад `width=1024`, також викличте `browser.emulate('viewportMeta', true)`. Тоді фіксовані елементи знову стають завеликими.

Команда не вигадує розмір екрана чи орієнтацію на основі назви пристрою. Viewport — це не `screen.width`. Для цього використовуйте області `screen` і `orientation`.

Зміна viewport надсилається до контексту верхнього рівня, який був поточним на момент виклику `emulate`. Відновлення пристрою змінює розмір саме цього контексту, навіть після перемикання на інше вікно.

Якщо браузер відхиляє одну з цих команд, попередні user agent, viewport, сенсорне введення, текстовий макет і мета-тег viewport повертаються, а помилка повертається. Користувацький user agent або розмір, встановлений через `setViewport`, не замінюється значенням за замовчуванням.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// тестуйте ваш застосунок ...

// скинути user agent, viewport, сенсорне введення, текстовий макет і мета-тег viewport
await restore()
```

WebdriverIO підтримує фіксований список [усіх визначених пристроїв](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts).