---
id: methods
title: Методи
---

Наступні методи додаються до глобального об'єкту WebdriverIO [`browser`](/docs/api/browser).

## Методи збереження {#save-methods}

:::info ПОРАДА
Використовуйте методи збереження тільки тоді, коли **не** хочете порівнювати екрани, а просто хочете мати знімок елемента/екрана.
:::

### `saveElement` {#saveelement}

Зберігає зображення елемента.

#### Використання {#usage}

```ts
await browser.saveElement(
    // element
    await $('#element-selector'),
    // tag
    'your-reference',
    // saveElementOptions
    {
        // ...
    }
);
```

#### Підтримка {#support}

- Десктопні браузери
- Мобільні браузери
- Мобільні гібридні додатки
- Мобільні нативні додатки

#### Параметри {#parameters}

-   **`element`:**
    -   **Обов'язково:** Так
    -   **Тип:** WebdriverIO Element
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`saveElementOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції збереження](./method-options#save-options)

#### Вивід: {#output}

Див. сторінку [Результати тестів](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Зберігає зображення області перегляду.

#### Використання {#usage-1}

```ts
await browser.saveScreen(
    // tag
    'your-reference',
    // saveScreenOptions
    {
        // ...
    }
);
```

#### Підтримка {#support-1}

- Десктопні браузери
- Мобільні браузери
- Мобільні гібридні додатки
- Мобільні нативні додатки

#### Параметри {#parameters-1}
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`saveScreenOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції збереження](./method-options#save-options)

#### Вивід: {#output-1}

Див. сторінку [Результати тестів](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Використання {#usage-2}

Зберігає зображення повного екрану.

```ts
await browser.saveFullPageScreen(
    // tag
    'your-reference',
    // saveFullPageScreenOptions
    {
        // ...
    }
);
```

#### Підтримка {#support-2}

- Десктопні браузери
- Мобільні браузери

#### Параметри {#parameters-2}
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`saveFullPageScreenOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції збереження](./method-options#save-options)

#### Вивід: {#output-2}

Див. сторінку [Результати тестів](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Зберігає зображення повного екрану з лініями та точками для табуляції.

#### Використання {#usage-3}

```ts
await browser.saveTabbablePage(
    // tag
    'your-reference',
    // saveTabbableOptions
    {
        // ...
    }
);
```

#### Підтримка {#support-3}

- Десктопні браузери

#### Параметри {#parameters-3}
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`saveTabbableOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції збереження](./method-options#save-options)

#### Вивід: {#output-3}

Див. сторінку [Результати тестів](./test-output#savescreenelementfullpagescreen).

## Методи перевірки {#check-methods}

:::info ПОРАДА
Коли методи `check` використовуються вперше, ви побачите наступне попередження в логах. Це означає, що вам не потрібно комбінувати методи `save` та `check`, якщо ви хочете створити базовий зразок.

```shell
#####################################################################################
 Baseline image not found, save the actual image manually to the baseline.
 The image can be found here:
 /Users/wswebcreation/project/.tmp/actual/desktop_chrome/examplePage-chrome-latest-1366x768.png
 If you want the module to auto save a non existing image to the baseline you
 can provide 'autoSaveBaseline: true' to the options.
#####################################################################################
```

:::

### `checkElement` {#checkelement}

Порівнює зображення елемента з базовим зображенням.

#### Використання {#usage-4}

```ts
await browser.checkElement(
    // element
    '#element-selector',
    // tag
    'your-reference',
    // checkElementOptions
    {
        // ...
    }
);
```

#### Підтримка {#support-4}

- Десктопні браузери
- Мобільні браузери
- Мобільні гібридні додатки
- Мобільні нативні додатки

#### Параметри {#parameters-4}
-   **`element`:**
    -   **Обов'язково:** Так
    -   **Тип:** WebdriverIO Element
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`checkElementOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції порівняння/перевірки](./method-options#compare-check-options)

#### Вивід: {#output-4}

Див. сторінку [Результати тестів](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Порівнює зображення області перегляду з базовим зображенням.

#### Використання {#usage-5}

```ts
await browser.checkScreen(
    // tag
    'your-reference',
    // checkScreenOptions
    {
        // ...
    }
);
```

#### Підтримка {#support-5}

- Десктопні браузери
- Мобільні браузери
- Мобільні гібридні додатки
- Мобільні нативні додатки

#### Параметри {#parameters-5}
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`checkScreenOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції порівняння/перевірки](./method-options#compare-check-options)

#### Вивід: {#output-5}

Див. сторінку [Результати тестів](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Порівнює зображення повного екрану з базовим зображенням.

#### Використання {#usage-6}

```ts
await browser.checkFullPageScreen(
    // tag
    'your-reference',
    // checkFullPageOptions
    {
        // ...
    }
);
```

#### Підтримка {#support-6}

- Десктопні браузери
- Мобільні браузери

#### Параметри {#parameters-6}
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`checkFullPageOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції порівняння/перевірки](./method-options#compare-check-options)

#### Вивід: {#output-6}

Див. сторінку [Результати тестів](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Порівнює зображення повного екрану з лініями та точками для табуляції з базовим зображенням.

#### Використання {#usage-7}

```ts
await browser.checkTabbablePage(
    // tag
    'your-reference',
    // checkTabbableOptions
    {
        // ...
    }
);
```

#### Підтримка {#support-7}

- Десктопні браузери

#### Параметри {#parameters-7}
-   **`tag`:**
    -   **Обов'язково:** Так
    -   **Тип:** string
-   **`checkTabbableOptions`:**
    -   **Обов'язково:** Ні
    -   **Тип:** об'єкт опцій, див. [Опції порівняння/перевірки](./method-options#compare-check-options)

#### Вивід: {#output-7}

Див. сторінку [Результати тестів](./test-output#checkscreenelementfullpagescreen).