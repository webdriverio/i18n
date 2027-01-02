---
id: browsingContext
title: Об'єкт BrowsingContext
description: Зберігайте вкладку, вікно або фрейм як об'єкт і виконуйте в ньому команди безпосередньо, не перемикаючи на нього сесію.
---

Контекст перегляду (browsing context) — це вкладка, вікно або фрейм, які ви зберігаєте як об'єкт. Команди, які ви викликаєте на ньому, виконуються в цій вкладці чи фреймі, тоді як сесія та всі інші контексти залишаються там, де вони є. Починаючи з v10, саме так WebdriverIO працює з вкладками, вікнами та фреймами в сесії WebDriver BiDi, і це замінює там `switchWindow()` та `switchFrame()`.

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## Отримання контексту перегляду {#get-a-browsing-context}

| Виклик | Повертає |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | Перший контекст верхнього рівня сесії після переходу в ньому. `browser.url()` завжди виконує навігацію саме в ньому. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | Нову вкладку (`type: 'tab'`) або вікно після завантаження сторінки. Сесія на неї не перемикається. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | Усі відкриті контексти верхнього рівня (вкладки та вікна, але не фрейми), наприклад, вкладку, яку відкрила сама сторінка. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | Фрейм контексту, зокрема cross-origin та вкладені фрейми. |

Зберігайте об'єкт і викликайте на ньому команди. Немає «поточної» вкладки чи фрейму, між якими потрібно перемикатися, тому контексти також можна використовувати паралельно:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## Сесії WebDriver BiDi та Classic {#webdriver-bidi-and-classic-sessions}

Контекстам перегляду потрібна сесія WebDriver BiDi, яка з v10 використовується за замовчуванням для Chrome, Edge та Firefox. У сесії WebDriver Classic, наприклад з Appium або Safari, існує лише поточний контекст сесії. У такому разі:

- `browser.url()` повертає замінник браузера. Команди на кшталт `$`, `execute` або `getTitle` виконуються в браузері, `url`, `isFrame` та `parent` описують поточну сторінку, а `contextId` дорівнює `undefined`.
- `frame()`, `navigate()` та `activate()` завершуються з помилкою і називають команду Classic, яку слід використати натомість: [`browser.switchFrame()`](/docs/api/browser/switchFrame), [`browser.url()`](/docs/api/browser/url) або [`browser.switchWindow()`](/docs/api/browser/switchWindow).

Перевіряйте `browser.isBidi`, коли той самий код виконується в обох типах сесій.

## Властивості {#properties}

| Назва | Тип | Деталі |
| ---- | ---- | ------- |
| `contextId` | `String` | Ідентифікатор контексту перегляду WebDriver BiDi. `undefined` у сесії Classic. |
| `url` | `String` | URL, на який востаннє було здійснено перехід у контексті за допомогою `browser.url()`, `navigate()` або `newWindow()`. Переходи, які сторінка виконує самостійно (посилання, `location`, `history.pushState`), відображаються лише після [`getUrl()`](/docs/api/browsingContext/getUrl). |
| `isFrame` | `Boolean` | `true` для фрейму, `false` для вкладки або вікна. |
| `parent` | `BrowsingContext \| undefined` | Для фрейму — контекст, на якому було викликано `frame()` (або проміжний фрейм — для глибше вкладеного фрейму). `undefined` для вкладки або вікна. |
| `browser` | `Browser` | [Об'єкт браузера](/docs/api/browser) сесії. |
| `request` | `Request \| undefined` | Інформація про завантаження під час останнього переходу через `browser.url()` або `navigate()`: URL, заголовки, відповідь, перенаправлення та запити, які зробила сторінка. |
| `sessionId` | `String` | Ідентифікатор сесії, такий самий, як `browser.sessionId`. |
| `capabilities` | `Object` | Capabilities сесії, такі самі, як `browser.capabilities`. |
| `options` | `Object` | Опції WebdriverIO, такі самі, як `browser.options`. |
| `isBidi` | `Boolean` | Чи використовує сесія WebDriver BiDi. |
| `isMobile` | `Boolean` | Чи автоматизує сесія мобільний пристрій. |

## Методи {#methods}

### Команди контексту перегляду {#commands-of-a-browsing-context}

Ці команди діють на контекст, на якому їх викликано. Кожна має власну довідкову сторінку.

| Команда | Деталі |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | Отримати фрейм цього контексту як окремий контекст перегляду. |
| [`navigate`](/docs/api/browsingContext/navigate) | Виконати перехід у цьому контексті з тими самими опціями, що й `browser.url()`. |
| [`refresh`](/docs/api/browsingContext/refresh) | Перезавантажити цей контекст. Фрейм перезавантажує лише власний документ. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | Переміщатися історією цієї вкладки або вікна. |
| [`activate`](/docs/api/browsingContext/activate) | Вивести цю вкладку або вікно на передній план. |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | Закрити цю вкладку або вікно. |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | Прочитати заголовок або URL документа, показаного в цьому контексті. |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | Відповісти на діалогове вікно користувача, відкрите в цьому контексті, або прочитати його. |

### Команди браузера, що виконуються в контексті {#browser-commands-that-run-in-a-context}

Це однойменні [команди браузера](/docs/api/browser), застосовані до цього контексту замість першого контексту сесії. Вони приймають ті самі аргументи.

| Команда | У контексті перегляду |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | Знайти елементи в документі цього контексту. |
| [`execute`](/docs/api/browser/execute) | Виконати скрипт у документі цього контексту. |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | Надіслати введення в цей контекст, навіть коли це фонова вкладка. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | Зробити знімок цього контексту. |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | Читати та змінювати cookies розділу сховища цього контексту. |
| [`setViewport`](/docs/api/browser/setViewport) | Змінити розмір області перегляду цієї вкладки або вікна. |
| [`addInitScript`](/docs/api/browser/addInitScript) | Виконати скрипт перед скриптами сторінки лише в цій вкладці або вікні. |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | Імітувати запити лише цієї вкладки або вікна. Мок припиняє дію, коли його вкладку закрито. `mockClearAll` та `mockRestoreAll` зачіпають лише моки цієї вкладки. |
| [`emulate`](/docs/api/browser/emulate) | Емулювати властивість пристрою, наприклад геолокацію або годинник, лише в цій вкладці або вікні. |
| [`restore`](/docs/api/browser/restore) | Відновити емуляції, так само як `browser.restore()`. |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | Так само, як у браузері. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // запити `tab` отримують імітовану відповідь, запити `page` доходять до сервера
})
```

Коли мок рівня сесії з `browser.mock()` має той самий URL, мок вкладки відповідає у своїй вкладці, а мок рівня сесії — в усіх інших вкладках. Це справедливо за будь-якого порядку створення. Мок вкладки, який лише записує запити або вичерпав свої одноразові виклики (`respondOnce`), не блокує мок рівня сесії.

Мок вкладки може очікувати на відповідь, наприклад, із фільтром `statusCode`. У Chrome мок рівня сесії відповідає, коли відповідь не відповідає цьому фільтру. У Firefox мок, що очікує на відповідь, не може надіслати тіло після того, як запит було відправлено. Він поступається моку рівня сесії, який відповідає раніше, і WebdriverIO записує в лог одне попередження для цього моку. Див. [Який мок відповідає на запит](/docs/api/mock#which-mock-answers-a-request).

### Лише верхній рівень {#top-level-only}

Фрейм спільно використовує історію, область перегляду, мережу та емуляцію своєї вкладки, тому ці команди на фреймі завершуються з помилкою `` `<command>` is only available on a top-level browsing context ``. Викликайте їх на вкладці: `frame.parent`, доки `parent` не стане `undefined`, або на контексті, на якому ви викликали `frame()`.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### Недоступно в контексті перегляду {#not-available-on-a-browsing-context}

Команди сесії, як-от `deleteSession`, `newWindow` або `browsingContexts`, доступні лише в [об'єкті браузера](/docs/api/browser). Так само й користувацькі команди: [`addCommand`](/docs/customcommands) та `overwriteCommand` завершуються з помилкою в контексті, реєструйте їх у `browser`.

### Події {#events}

`on`, `once`, `off`, `emit`, `removeListener` та `removeAllListeners` реєструють слухачів у браузері, тому події стосуються всієї сесії. Наприклад, подія [`dialog`](/docs/api/dialog) спрацьовує для діалогового вікна в будь-якій вкладці чи фреймі.

## Елементи контексту перегляду {#elements-of-a-browsing-context}

Елемент, який ви отримуєте через контекст, належить цьому контексту. Команди елементів, як-от `click`, `setValue` або `getText`, виконуються в документі цього контексту, навіть коли це фонова вкладка або фрейм. Вони дотримуються специфікації WebDriver так само, як драйвери, тому повертають ті самі результати й ті самі помилки (наприклад, `element click intercepted`), що й для елемента сторінки на передньому плані. `getComputedRole` та `getComputedLabel` завершуються з помилкою для елемента контексту, відмінного від першого контексту сесії.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // outputs: "BOTTOM"
```

## Усунення несправностей {#troubleshooting}

| Помилка | Причина та виправлення |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Викличте [`frame()`](/docs/api/browsingContext/frame) на контексті, поверненому `browser.url()` або `browser.newWindow()`. |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | Зберігайте контекст, повернений `browser.url()` або `browser.newWindow()`, або знайдіть його за допомогою `browser.browsingContexts()`. |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | Сесія є сесією Classic (наприклад, Appium або Safari). Використайте команду Classic, названу в повідомленні. |
| `` `<command>` is only available on a top-level browsing context `` | Команду було викликано на фреймі. Викличте її на вкладці фрейму, див. [Лише верхній рівень](#top-level-only). |
| `` `addCommand` is only available on the browser, not on a browsing context `` | Реєструйте користувацькі команди в `browser`. |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | Сторінка, що містила фрейм, виконала перехід. Отримайте фрейм знову за допомогою `frame()` на новій сторінці. |

## Пов'язані матеріали {#related}

- [Об'єкт Browser](/docs/api/browser)
- [Міграція на v10: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [Діалоги](/docs/api/dialog)