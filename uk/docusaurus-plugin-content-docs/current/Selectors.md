---
id: selectors
title: Селектори
description: "Знаходьте елементи за допомогою CSS, тексту, XPath, доступного імені, ARIA-ролі та інших стратегій селекторів і дізнайтеся, які з них найстійкіші."
---

[Протокол WebDriver](https://w3c.github.io/webdriver/) надає кілька стратегій селекторів для пошуку елемента. WebdriverIO спрощує їх, щоб вибір елементів залишався простим. Зверніть увагу, що хоча команди для пошуку елементів називаються `$` і `$$`, вони не мають нічого спільного з jQuery або [Sizzle Selector Engine](https://github.com/jquery/sizzle).

Хоча доступно дуже багато різних селекторів, лише деякі з них забезпечують надійний спосіб знайти потрібний елемент. Наприклад, для такої кнопки:

```html
<button
  id="main"
  class="btn btn-large"
  name="submission"
  role="button"
  data-testid="submit"
>
  Submit
</button>
```

Ми __рекомендуємо__ та __не рекомендуємо__ такі селектори:

| Селектор | Рекомендовано | Примітки |
| -------- | ----------- | ----- |
| `$('button')` | 🚨 Ніколи | Найгірший варіант — надто загальний, без контексту. |
| `$('.btn.btn-large')` | 🚨 Ніколи | Погано. Прив'язаний до стилів. Дуже ймовірно зміниться. |
| `$('#main')` | ⚠️ Зрідка | Краще. Але все ще прив'язаний до стилів або JS-обробників подій. |
| `$(() => document.queryElement('button'))` | ⚠️ Зрідка | Ефективний пошук, але складний у написанні. |
| `$('button[name="submission"]')` | ⚠️ Зрідка | Прив'язаний до атрибута `name`, який має HTML-семантику. |
| `$('button[data-testid="submit"]')` | ✅ Добре | Потребує додаткового атрибута, не пов'язаний з a11y. |
| `$('aria/Submit')` | ✅ Добре | Добре. Відтворює те, як користувач взаємодіє зі сторінкою. Рекомендується використовувати файли перекладів, щоб ваші тести не ламалися під час оновлення перекладів. У сесіях WebDriver BiDi використовується дерево доступності браузера. У сесіях Classic використовується резервний варіант через XPath, який може бути повільнішим на великих сторінках. |
| `$('button=Submit')` | ✅ Завжди | Найкраще. Відтворює те, як користувач взаємодіє зі сторінкою, і працює швидко. Рекомендується використовувати файли перекладів, щоб ваші тести не ламалися під час оновлення перекладів. |

## Строгий режим {#strict-mode}

Починаючи з v10, команда [`$`](/docs/api/browser/$) є __строгою__: вона представляє рівно один елемент. Якщо селектор відповідає більш ніж одному елементу, команда викидає `StrictSelectorError` замість того, щоб мовчки вибрати перший збіг:

```js
// there are 12 buttons on the page
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
```

Це така сама поведінка, як у [локаторів Playwright](https://playwright.dev/docs/locators#strictness). Cypress поводиться інакше: його запити можуть повертати кілька елементів, а вже команди дій, такі як [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn), за замовчуванням відхиляють суб'єкт із кількох елементів. Строгий режим виявляє надто широкі селектори, які інакше мовчки взаємодіяли б із неправильним елементом, щойно сторінка розростеться.

Це правило застосовується до кожного кроку [ланцюжка](#chain-selectors) і до кожного типу селектора, який приймає `$`, — рядкових селекторів (включно з тими, що проникають у shadow DOM), [JS-функцій](#js-function), [мобільних селекторів](#mobile-selectors) і посилань на [власні стратегії](#custom-selector-strategies).

### Що не зачіпається {#what-is-not-affected}

- `$$` і далі повертає нуль або більше елементів у вигляді [`ElementArray`](/docs/api/browser/$$). Дочекайтеся (await) списку (або його `.length`), перш ніж зчитувати кількість чи використовувати `for...of`. `for await` працює безпосередньо зі списком.
- Спеціальні допоміжні команди `custom$`, `shadow$` і `react$` не є строгими — вони й надалі повертають свій перший збіг, як і їхні аналоги `$$`.
- Селектор, який нічому не відповідає, і далі повертає елемент із відкладеним визначенням, тож поведінка [`waitForExist`](/docs/api/element/waitForExist) та [автоочікування](/docs/autowait) не змінюється.
- Передавання посилання на елемент, наприклад `$(await browser.getActiveElement())`, завжди стосується одного вузла й ніколи не перевіряється.

:::info Міграція на v10

Про те, як перевірити ваш набір тестів на порушення строгого режиму, звузити окремі запити або вимкнути для них строгий режим, а також вимкнути строгий режим для всього проєкту, читайте в [посібнику з міграції на v10](/docs/v10-migration).

:::

## CSS-селектор запиту {#css-query-selector}

Якщо не вказано інше, WebdriverIO шукатиме елементи за шаблоном [CSS-селектора](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors), наприклад:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L7-L8
```

## Текст посилання {#link-text}

Щоб отримати елемент-посилання з певним текстом, шукайте текст, що починається зі знака рівності (`=`).

Наприклад:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L3
```

Ви можете знайти цей елемент, викликавши:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L16-L18
```

## Частковий текст посилання {#partial-link-text}

Щоб знайти елемент-посилання, видимий текст якого частково збігається з вашим пошуковим значенням,
використовуйте `*=` перед рядком запиту (наприклад, `*=driver`).

Ви також можете знайти елемент із наведеного вище прикладу, викликавши:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L24-L26
```

__Примітка:__ Не можна поєднувати кілька стратегій селекторів в одному селекторі. Щоб досягти тієї ж мети, використовуйте кілька послідовних запитів елементів, наприклад:

```js
const elem = await $('header h1*=Welcome') // doesn't work!!!
// use instead
const elem = await $('header').$('*=driver')
```

## Елемент із певним текстом {#element-with-certain-text}

Ту саму техніку можна застосовувати й до інших елементів. Крім того, можна виконувати пошук без урахування регістру, використовуючи `.=` або `.*=` у запиті.

Наприклад, ось запит для заголовка першого рівня з текстом "Welcome to my Page":

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L2
```

Ви можете знайти цей елемент, викликавши:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L35C1-L38
```

Або за частковим текстом:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L44C9-L47
```

Те саме працює для `id` та імен класів (`class`):

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L4
```

Ви можете знайти цей елемент, викликавши:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L49-L67
```

__Примітка:__ Не можна поєднувати кілька стратегій селекторів в одному селекторі. Щоб досягти тієї ж мети, використовуйте кілька послідовних запитів елементів, наприклад:

```js
const elem = await $('header h1*=Welcome') // doesn't work!!!
// use instead
const elem = await $('header').$('h1*=Welcome')
```

## Назва тегу {#tag-name}

Щоб знайти елемент із певною назвою тегу, використовуйте `<tag>` або `<tag />`.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L5
```

Ви можете знайти цей елемент, викликавши:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L61-L62
```

## Атрибут name {#name-attribute}

Для пошуку елементів із певним атрибутом name використовуйте CSS-селектор, наприклад `[name="some-name"]`. У мобільній сесії це саме скорочення надсилається зі стратегією локатора `name` від Appium:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L68-L69
```

__Примітка:__ Стратегія локатора `name` — це локатор Appium. У десктопних сесіях `[name="some-name"]` залишається на стратегії CSS.

## xPath {#xpath}

Також можна шукати елементи за допомогою певного [xPath](https://developer.mozilla.org/en-US/docs/Web/XPath).

Селектор xPath має формат на кшталт `//body/div[6]/div[1]/span[1]`.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/xpath.html
```

Ви можете знайти другий абзац, викликавши:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L75-L76
```

Ви також можете використовувати xPath для переміщення вгору і вниз деревом DOM:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L78-L79
```

## Селектор доступного імені {#accessibility-name-selector}

Шукайте елементи за їхнім доступним іменем (accessible name). Доступне ім'я — це те, що озвучує екранний зчитувач, коли елемент отримує фокус. Значенням доступного імені може бути як візуальний вміст, так і приховані текстові альтернативи.

У сесіях [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) (Chrome, Edge, Firefox та інші браузери з підтримкою BiDi) WebdriverIO спочатку використовує [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes) з локатором доступності. Він напряму звертається до дерева доступності браузера і зазвичай працює набагато швидше за наближення через XPath. Якщо локатор доступності нічого не знаходить, WebdriverIO повертається до евристики Classic на основі XPath, щоб наявні запити `aria/` і далі знаходили збіги.

:::info

Докладніше про цей селектор можна прочитати в нашому [дописі в блозі про реліз](/blog/2022/09/05/accessibility-selector)

:::

### Пошук за `aria-label` {#fetch-by-aria-label}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L1
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L86-L87
```

### Пошук за `aria-labelledby` {#fetch-by-aria-labelledby}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L2-L3
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L93-L94
```

### Пошук за вмістом {#fetch-by-content}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L4
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L100-L101
```

### Пошук за заголовком (title) {#fetch-by-title}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L5
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L107-L108
```

### Пошук за властивістю `alt` {#fetch-by-alt-property}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L114-L115
```

## Селектор ролі {#role-selector}

Шукайте елементи за їхньою ARIA-роллю та доступним іменем — так, як їх описує екранний зчитувач: «кнопка *Add to cart*». Роль разом з іменем і далі знаходять збіг, коли змінюються імена класів, тестові ідентифікатори чи структура DOM.

```js
await $('role/button[name="Add to cart"]').click()
await expect($('role/heading[name="Order summary"]')).toBeDisplayed()

// role only
const rows = await $$('role/row')

// scoped to a parent element
const dialog = $('role/dialog[name="Checkout"]')
await dialog.$('role/button[name="Pay now"]').click()
```

Синтаксис: `role/<role>` або `role/<role>[name="<accessible name>"]`. Одинарні лапки також працюють, а лапки всередині імені екрануються зворотною скісною рискою: `role/button[name="Say \"hi\""]`.

- Ім'я має відповідати повному доступному імені.
- Роль має бути ARIA-роллю. Помилка в написанні призводить до збою з підказкою найближчої допустимої ролі, наприклад `"buton" is not an ARIA role. Did you mean "button"?`.
- `img` та її назва в ARIA 1.3 `image` — це одна й та сама роль.
- Селектор дотримується [строгого режиму](#strict-mode) `$`, як і будь-який інший селектор.

У сесії [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) WebdriverIO передає роль та ім'я до [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes). Браузер сам обчислює і те, і інше — так само, як сторінку бачать допоміжні технології. Знаходяться елементи всередині відкритих shadow root і всередині фреймів, включно з фреймами з іншого походження (origin). Якщо браузер не знаходить жодного елемента, резервного переходу до евристики немає. Зверніть увагу, що роль визначає браузер: наприклад, `<table>` без заголовків чи підпису може вважатися таблицею розмітки, і тоді її рядки не мають ролі `row`.

У сесії WebDriver Classic, а також коли браузер не підтримує локатор ролі, WebdriverIO обчислює роль і доступне ім'я на сторінці за допомогою [`dom-accessibility-api`](https://github.com/eps1lon/dom-accessibility-api) — реалізації, яку використовує Testing Library. Текстове поле без мітки отримує ім'я зі свого `placeholder`, як це роблять браузери. Селектор ролі недоступний у нативному контексті мобільного застосунку. Використовуйте там [accessibility id](#accessibility-id).

## ARIA — атрибут role {#aria---role-attribute}

Для пошуку елементів на основі [ARIA-ролей](https://www.w3.org/TR/html-aria/#docconformance) ви можете безпосередньо вказати роль елемента, наприклад `[role=button]`, як параметр селектора. Цей селектор наближено визначає роль за назвою елемента та його атрибутами. Надавайте перевагу [селектору ролі](#role-selector), який використовує роль, обчислену браузером, і також може враховувати доступне ім'я:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L13
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L131-L132
```

## Атрибут ID {#id-attribute}

Стратегія локатора "id" не підтримується в протоколі WebDriver, тому для пошуку елементів за ID слід використовувати стратегії селекторів CSS або xPath.

Однак деякі драйвери (наприклад, [Appium You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)) можуть усе ще [підтримувати](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies) цей селектор.

Наразі підтримуються такі синтаксиси селекторів для ID:

```js
//css locator
const button = await $('#someid')
//xpath locator
const button = await $('//*[@id="someid"]')
//id strategy
// Note: works only in Appium or similar frameworks which supports locator strategy "ID"
const button = await $('id=resource-id/iosname')
```

## JS-функція {#js-function}

Ви також можете використовувати JavaScript-функції для отримання елементів за допомогою нативних вебAPI. Звісно, це можливо лише у вебконтексті (наприклад, `browser` або вебконтекст у мобільних застосунках).

Маючи таку HTML-структуру:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/js.html
```

Ви можете знайти сусідній елемент для `#elem` так:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L139-L143
```

## Глибокі селектори {#deep-selectors}

:::warning

Починаючи з `v9` WebdriverIO, цей спеціальний селектор більше не потрібен, оскільки WebdriverIO автоматично проникає крізь Shadow DOM за вас. Рекомендується відмовитися від цього селектора, видаливши `>>>` перед ним.

:::

У сесії WebDriver BiDi `$` і `$$` заглядають у кожен відкритий shadow root: кореневі вузли, створені за допомогою `attachShadow()`, і декларативні shadow root (`<template shadowrootmode="open">`), які сторінка або `setHTMLUnsafe()` додає до документа. Вони не заглядають у закритий декларативний shadow root, а також у декларативний shadow root, який `setHTMLUnsafe()` створює в елементі, що ще не доданий до документа. Для таких випадків використовуйте [`shadow$`](https://webdriver.io/docs/api/element/shadow$) на елементі-хості.

Багато фронтенд-застосунків значною мірою покладаються на елементи з [shadow DOM](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_shadow_DOM). Технічно неможливо шукати елементи всередині shadow DOM без обхідних шляхів. [`shadow$`](https://webdriver.io/docs/api/element/shadow$) і [`shadow$$`](https://webdriver.io/docs/api/element/shadow$$) були такими обхідними шляхами, які мали свої [обмеження](https://github.com/Georgegriff/query-selector-shadow-dom#how-is-this-different-to-shadow). За допомогою глибокого селектора тепер можна шукати всі елементи в будь-якому shadow DOM звичайною командою запиту.

Припустімо, у нас є застосунок з такою структурою:

![Chrome Example](https://github.com/Georgegriff/query-selector-shadow-dom/raw/main/Chrome-example.png "Chrome Example")

За допомогою цього селектора ви можете знайти елемент `<button />`, вкладений в інший shadow DOM, наприклад:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L147-L149
```

## Мобільні селектори {#mobile-selectors}

Для гібридного мобільного тестування важливо, щоб сервер автоматизації перебував у правильному *контексті* перед виконанням команд. Для автоматизації жестів драйвер в ідеалі має бути встановлений у нативний контекст. Але щоб вибирати елементи з DOM, драйвер потрібно перемкнути в контекст webview платформи. Лише *тоді* можна використовувати згадані вище методи.

Для нативного мобільного тестування перемикання між контекстами немає, оскільки ви маєте використовувати мобільні стратегії та безпосередньо базову технологію автоматизації пристрою. Це особливо корисно, коли тест потребує точного контролю над пошуком елементів.

### Android UiAutomator {#android-uiautomator}

Фреймворк UI Automator від Android надає низку способів пошуку елементів. Ви можете використовувати [UI Automator API](https://developer.android.com/tools/testing-support-library/index.html#uia-apis), зокрема [клас UiSelector](https://developer.android.com/reference/androidx/test/uiautomator/UiSelector), для пошуку елементів. В Appium ви надсилаєте Java-код у вигляді рядка на сервер, який виконує його в середовищі застосунку й повертає елемент або елементи.

```js
const selector = 'new UiSelector().text("Cancel").className("android.widget.Button")'
const button = await $(`android=${selector}`)
await button.click()
```

### Android DataMatcher і ViewMatcher (лише Espresso) {#android-datamatcher-and-viewmatcher-espresso-only}

Стратегія DataMatcher в Android дає змогу знаходити елементи за допомогою [Data Matcher](https://developer.android.com/reference/android/support/test/espresso/DataInteraction)

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"]
})
await menuItem.click()
```

І аналогічно [View Matcher](https://developer.android.com/reference/android/support/test/espresso/ViewInteraction)

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"],
  "class": "androidx.test.espresso.matcher.ViewMatchers"
})
await menuItem.click()
```

### Android View Tag (лише Espresso) {#android-view-tag-espresso-only}

Стратегія view tag надає зручний спосіб знаходити елементи за їхнім [тегом](https://developer.android.com/reference/android/support/test/espresso/matcher/ViewMatchers.html#withTagValue%28org.hamcrest.Matcher%3Cjava.lang.Object%3E%29).

```js
const elem = await $('-android viewtag:tag_identifier')
await elem.click()
```

### iOS UIAutomation {#ios-uiautomation}

Під час автоматизації iOS-застосунку для пошуку елементів можна використовувати [фреймворк UI Automation](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html) від Apple.

Цей JavaScript [API](https://developer.apple.com/library/ios/documentation/DeveloperTools/Reference/UIAutomationRef/index.html#//apple_ref/doc/uid/TP40009771) має методи для доступу до представлення (view) та всього, що на ньому розміщено.

```js
const selector = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
const button = await $(`ios=${selector}`)
await button.click()
```

Ви також можете використовувати пошук за предикатами в iOS UI Automation в Appium, щоб ще точніше уточнити вибір елементів. Подробиці дивіться [тут](https://github.com/appium/appium/blob/master/docs/en/writing-running-appium/ios/ios-predicate.md).

### Рядки предикатів і ланцюжки класів iOS XCUITest {#ios-xcuitest-predicate-strings-and-class-chains}

В iOS 10 і новіших версіях (з використанням драйвера `XCUITest`) можна використовувати [рядки предикатів](https://github.com/facebook/WebDriverAgent/wiki/Predicate-Queries-Construction-Rules):

```js
const selector = `type == 'XCUIElementTypeSwitch' && name CONTAINS 'Allow'`
const switch = await $(`-ios predicate string:${selector}`)
await switch.click()
```

І [ланцюжки класів](https://github.com/facebook/WebDriverAgent/wiki/Class-Chain-Queries-Construction-Rules):

```js
const selector = '**/XCUIElementTypeCell[`name BEGINSWITH "D"`]/**/XCUIElementTypeButton'
const button = await $(`-ios class chain:${selector}`)
await button.click()
```

### Рядки предикатів і ланцюжки класів Android UiAutomator2 {#android-uiautomator2-predicate-strings-and-class-chains}

З `appium-uiautomator2-driver` версії 10.2.0 і новіших можна використовувати стратегію локатора `-android predicate string`:

```js
const selector = "enabled == true AND text CONTAINS 'OK'"
const button = await $(`-android predicate string:${selector}`)
await button.click()
```

А з `appium-uiautomator2-driver` версії 10.1.0 і новіших — стратегію локатора `-android class chain`:

```js
const selector = "**/android.widget.Button[`text == 'OK'`]"
const button = await $(`-android class chain:${selector}`)
await button.click()
```

### Accessibility ID {#accessibility-id}

Стратегія локатора `accessibility id` призначена для зчитування унікального ідентифікатора елемента інтерфейсу. Її перевага в тому, що він не змінюється під час локалізації чи будь-якого іншого процесу, який може змінити текст. Крім того, вона може допомогти у створенні кросплатформних тестів, якщо функціонально однакові елементи мають однаковий accessibility id.

- Для iOS це `accessibility identifier`, описаний Apple [тут](https://developer.apple.com/library/prerelease/ios/documentation/UIKit/Reference/UIAccessibilityIdentification_Protocol/index.html).
- Для Android `accessibility id` відповідає `content-description` елемента, як описано [тут](https://developer.android.com/training/accessibility/accessible-app.html).

Для обох платформ отримання елемента (або кількох елементів) за їхнім `accessibility id` зазвичай є найкращим способом. Також цей спосіб переважніший за застарілу стратегію `name`.

```js
const elem = await $('~my_accessibility_identifier')
await elem.click()
```

### Ім'я класу {#class-name}

Стратегія `class name` — це `string`, що представляє елемент інтерфейсу в поточному представленні.

- Для iOS це повна назва [класу UIAutomation](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html), яка починається з `UIA-`, наприклад `UIATextField` для текстового поля. Повний довідник можна знайти [тут](https://developer.apple.com/library/ios/navigation/#section=Frameworks&topic=UIAutomation).
- Для Android це повне кваліфіковане ім'я [класу](https://developer.android.com/reference/android/widget/package-summary.html) [UI Automator](https://developer.android.com/tools/testing-support-library/index.html#UIAutomator), наприклад `android.widget.EditText` для текстового поля. Повний довідник можна знайти [тут](https://developer.android.com/reference/android/widget/package-summary.html).
- Для Youi.tv це повна назва класу Youi.tv, яка починається з `CYI-`, наприклад `CYIPushButtonView` для елемента кнопки. Повний довідник можна знайти на [сторінці GitHub You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver)

```js
// iOS example
await $('UIATextField').click()
// Android example
await $('android.widget.DatePicker').click()
// Youi.tv example
await $('CYIPushButtonView').click()
```

## Ланцюжки селекторів {#chain-selectors}

Якщо ви хочете зробити запит точнішим, ви можете об'єднувати селектори в ланцюжок, доки не знайдете потрібний
елемент. Якщо ви викличете `element` перед вашою фактичною командою, WebdriverIO почне пошук із цього елемента.

Наприклад, якщо у вас є така структура DOM:

```html
<div class="row">
  <div class="entry">
    <label>Product A</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product B</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product C</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
</div>
```

І ви хочете додати продукт B до кошика, зробити це лише за допомогою CSS-селектора було б складно.

З ланцюжком селекторів це набагато простіше. Просто крок за кроком звужуйте пошук потрібного елемента:

```js
await $('.row .entry:nth-child(2)').$('button*=Add').click()
```

### Селектор зображень Appium {#appium-image-selector}

За допомогою стратегії локатора `-image` можна надіслати Appium файл зображення, що представляє елемент, до якого ви хочете отримати доступ.

Підтримувані формати файлів: `jpg,png,gif,bmp,svg`

Повний довідник можна знайти [тут](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md)

```js
const elem = await $('./file/path/of/image/test.jpg')
await elem.click()
```

**Примітка**: Appium працює з цим селектором так: він внутрішньо робить знімок екрана (застосунку) і використовує наданий селектор-зображення,
щоб перевірити, чи можна знайти елемент на цьому знімку екрана (застосунку).

Майте на увазі, що Appium може змінювати розмір зробленого знімка екрана (застосунку), щоб він відповідав CSS-розміру вашого екрана (застосунку) (це відбувається
на iPhone, а також на комп'ютерах Mac з Retina-дисплеєм, оскільки DPR більший за 1). Через це збіг може не знайтися, оскільки
наданий селектор-зображення міг бути взятий з оригінального знімка екрана.
Це можна виправити, оновивши налаштування сервера Appium; налаштування дивіться в [документації Appium](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md#related-settings),
а детальне пояснення — у [цьому коментарі](https://github.com/webdriverio/webdriverio/issues/6097#issuecomment-726675579).

## Селектори React {#react-selectors}

WebdriverIO надає спосіб вибирати компоненти React за назвою компонента. Для цього можна скористатися однією з двох команд: `react$` і `react$$`.

Ці команди дають змогу вибирати компоненти з [React VirtualDOM](https://reactjs.org/docs/faq-internals.html) і повертають або один елемент WebdriverIO, або масив елементів (залежно від використаної функції).

**Примітка**: Команди `react$` і `react$$` схожі за функціональністю, за винятком того, що `react$$` поверне *усі* відповідні екземпляри у вигляді масиву елементів WebdriverIO, а `react$` поверне перший знайдений екземпляр.

Команди працюють з React від 16 до 19 для застосунку, який запускається через `createRoot` або через `ReactDOM.render`. Вони зчитують компоненти поточного рендеру, тому знаходять і компоненти, додані внаслідок зміни стану. Якщо React ще не відрендерив корінь сторінки, вони чекають на нього до 5 секунд.

#### Базовий приклад {#basic-example}

```jsx
// index.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'

function MyComponent() {
    return (
        <div>
            MyComponent
        </div>
    )
}

function App() {
    return (<MyComponent />)
}

createRoot(document.querySelector('#root')).render(<App />)
```

У наведеному вище коді в застосунку є простий екземпляр `MyComponent`, який React рендерить усередині HTML-елемента з `id="root"`.

За допомогою команди `browser.react$` ви можете вибрати екземпляр `MyComponent`:

```js
const myCmp = await browser.react$('MyComponent')
```

Тепер, коли елемент WebdriverIO збережено у змінній `myCmp`, ви можете виконувати над ним команди елемента.

#### Фільтрування компонентів {#filtering-components}

Ви можете фільтрувати вибірку за props та/або станом компонента. Для цього передайте `props` та/або `state` у другому аргументі команди.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent(props) {
    return (
        <div>
            Hello { props.name || 'World' }!
        </div>
    )
}

function App() {
    return (
        <div>
            <MyComponent name="WebdriverIO" />
            <MyComponent />
        </div>
    )
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

Якщо ви хочете вибрати екземпляр `MyComponent`, який має prop `name` зі значенням `WebdriverIO`, можна виконати команду так:

```js
const myCmp = await browser.react$('MyComponent', {
    props: { name: 'WebdriverIO' }
})
```

Якщо ви хочете відфільтрувати вибірку за станом, команда `browser` виглядатиме приблизно так:

```js
const myCmp = await browser.react$('MyComponent', {
    state: { myState: 'some value' }
})
```

Фільтр дає збіг, коли збігається кожен його ключ, який також є в компонента. Ключ, якого компонент не має, ігнорується. Вкладений об'єкт зіставляється так само, а масив дає збіг, коли має хоча б одне спільне значення з масивом компонента. `null`, `false` і `0` збігаються з тим самим значенням. Для функціонального компонента з хуками станом вважається стан першого хука (`useState` або `useReducer`): якщо першим є інший хук, наприклад `useRef`, фільтр стану не дає збігу. Якщо вказано і `props`, і `state`, компонент має відповідати обом.

#### Правила селекторів {#selector-rules}

- `*` відповідає одному або кільком символам: `browser.react$$('My*')` знаходить `MyComponent` і `MyOtherComponent`.
- Імена, розділені пробілами, знаходять компонент усередині іншого: `browser.react$$('List Item')` знаходить кожен `Item` усередині `List`.
- Ім'я компонента — це його `displayName`, а якщо його немає — ім'я його функції чи класу. Компонент `React.memo` має ім'я своєї функції (збірка React 17 для розробки також надає йому `displayName` об'єкта memo). Компонент `React.forwardRef` не має імені, якщо в нього немає `displayName`.
- Для компонента вищого порядку з ім'ям на кшталт `withRouter(MyComponent)` використовується ім'я в дужках: `MyComponent`.
- Без області видимості елемента команди шукають у всіх коренях React на сторінці в порядку документа, зокрема в коренях усередині інших коренів і в коренях у відкритих shadow root. `react$` повертає перший збіг. Щоб шукати лише в одному корені, викличте команду на його контейнері або на елементі цього кореня: `$('#other-root').react$$('MyComponent')`.
- Результати йдуть корінь за коренем. У межах кореня вони йдуть у порядку дерева компонентів, рівень за рівнем, а не в порядку документа. `react$$` повертає кожен вузол DOM один раз.
- Для застосунку у фреймі викличте команду на контексті перегляду фрейму або на елементі фрейму: `(await page.frame({ selector: 'iframe' })).react$$('MyComponent')`.

Відомі обмеження:

- Компонент, який рендерить лише текст, дає текстовий вузол. У WebDriver Classic текстовий вузол не можна повернути, і команда завершується помилкою `javascript error: circular reference`.
- Поки React гідратує межу `Suspense` сторінки, відрендереної на сервері, компонентів усередині неї ще не існує. Зачекайте, доки сторінка завершить гідратацію.

#### Робота з `React.Fragment` {#dealing-with-reactfragment}

Під час використання команди `react$` для вибору [фрагментів](https://reactjs.org/docs/fragments.html) React WebdriverIO поверне першого нащадка цього компонента як вузол компонента. Якщо ви використовуєте `react$$`, ви отримаєте масив, що містить усі HTML-вузли всередині фрагментів, які відповідають селектору.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent() {
    return (
        <React.Fragment>
            <div>
                MyComponent
            </div>
            <div>
                MyComponent
            </div>
        </React.Fragment>
    )
}

function App() {
    return (<MyComponent />)
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

Для наведеного вище прикладу команди працюватимуть так:

```js
await browser.react$('MyComponent') // returns the WebdriverIO Element for the first <div />
await browser.react$$('MyComponent') // returns the WebdriverIO Elements for the array [<div />, <div />]
```

**Примітка:** Якщо у вас є кілька екземплярів `MyComponent` і ви використовуєте `react$$` для вибору цих компонентів-фрагментів, вам буде повернуто одновимірний масив усіх вузлів. Іншими словами, якщо у вас є 3 екземпляри `<MyComponent />`, вам буде повернуто масив із шести елементів WebdriverIO.

## Власні стратегії селекторів {#custom-selector-strategies}


Якщо ваш застосунок потребує особливого способу отримання елементів, ви можете самостійно визначити власну стратегію селекторів, яку можна використовувати з `custom$` і `custom$$`. Для цього зареєструйте свою стратегію один раз на початку тесту, наприклад у хуку `before`:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L3-L10
```

Маючи такий HTML-фрагмент:

```html reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/example.html#L8-L12
```

Використовуйте її так:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L16-L19
```

**Примітка:** це працює лише у вебсередовищі, в якому можна виконати команду [`execute`](/docs/api/browser/execute).