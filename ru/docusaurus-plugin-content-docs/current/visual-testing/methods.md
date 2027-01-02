---
id: methods
title: Методы
description: "Используйте методы save и check визуального сервиса для создания скриншотов и сравнения экранов, элементов и полных страниц с эталонными изображениями."
---

Следующие методы добавляются к глобальному объекту WebdriverIO [`browser`](/docs/api/browser).

## Методы сохранения {#save-methods}

:::info СОВЕТ
Используйте методы сохранения только тогда, когда вы **не** хотите сравнивать экраны, а хотите лишь получить скриншот элемента или экрана.
:::

### `saveElement` {#saveelement}

Сохраняет изображение элемента.

#### Использование {#usage}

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

#### Поддержка {#support}

- Десктопные браузеры
- Мобильные браузеры
- Мобильные гибридные приложения
- Мобильные нативные приложения

#### Параметры {#parameters}

-   **`element`:**
    -   **Обязательный:** Да
    -   **Тип:** WebdriverIO Element
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`saveElementOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сохранения](./method-options#save-options)

#### Результат: {#output}

См. страницу [Результаты тестов](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Сохраняет изображение области просмотра (viewport).

#### Использование {#usage-1}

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

#### Поддержка {#support-1}

- Десктопные браузеры
- Мобильные браузеры
- Мобильные гибридные приложения
- Мобильные нативные приложения

#### Параметры {#parameters-1}
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`saveScreenOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сохранения](./method-options#save-options)

#### Результат: {#output-1}

См. страницу [Результаты тестов](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Использование {#usage-2}

Сохраняет изображение всего экрана.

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

#### Поддержка {#support-2}

- Десктопные браузеры
- Мобильные браузеры

#### Параметры {#parameters-2}
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`saveFullPageScreenOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сохранения](./method-options#save-options)

#### Результат: {#output-2}

См. страницу [Результаты тестов](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Сохраняет изображение всего экрана с линиями и точками, отображающими порядок перехода по клавише Tab.

#### Использование {#usage-3}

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

#### Поддержка {#support-3}

- Десктопные браузеры

#### Параметры {#parameters-3}
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`saveTabbableOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сохранения](./method-options#save-options)

#### Результат: {#output-3}

См. страницу [Результаты тестов](./test-output#savescreenelementfullpagescreen).

## Методы проверки {#check-methods}

:::info СОВЕТ
При первом использовании методов `check` вы увидите в логах приведённое ниже предупреждение. Это означает, что вам не нужно комбинировать методы `save` и `check`, если вы хотите создать эталонное изображение.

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

Сравнивает изображение элемента с эталонным изображением.

#### Использование {#usage-4}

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

#### Поддержка {#support-4}

- Десктопные браузеры
- Мобильные браузеры
- Мобильные гибридные приложения
- Мобильные нативные приложения

#### Параметры {#parameters-4}
-   **`element`:**
    -   **Обязательный:** Да
    -   **Тип:** WebdriverIO Element
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`checkElementOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сравнения/проверки](./method-options#compare-check-options)

#### Результат: {#output-4}

См. страницу [Результаты тестов](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Сравнивает изображение области просмотра (viewport) с эталонным изображением.

#### Использование {#usage-5}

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

#### Поддержка {#support-5}

- Десктопные браузеры
- Мобильные браузеры
- Мобильные гибридные приложения
- Мобильные нативные приложения

#### Параметры {#parameters-5}
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`checkScreenOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сравнения/проверки](./method-options#compare-check-options)

#### Результат: {#output-5}

См. страницу [Результаты тестов](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Сравнивает изображение всего экрана с эталонным изображением.

#### Использование {#usage-6}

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

#### Поддержка {#support-6}

- Десктопные браузеры
- Мобильные браузеры

#### Параметры {#parameters-6}
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`checkFullPageOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сравнения/проверки](./method-options#compare-check-options)

#### Результат: {#output-6}

См. страницу [Результаты тестов](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Сравнивает изображение всего экрана с линиями и точками, отображающими порядок перехода по клавише Tab, с эталонным изображением.

#### Использование {#usage-7}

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

#### Поддержка {#support-7}

- Десктопные браузеры

#### Параметры {#parameters-7}
-   **`tag`:**
    -   **Обязательный:** Да
    -   **Тип:** string
-   **`checkTabbableOptions`:**
    -   **Обязательный:** Нет
    -   **Тип:** объект опций, см. [Опции сравнения/проверки](./method-options#compare-check-options)

#### Результат: {#output-7}

См. страницу [Результаты тестов](./test-output#checkscreenelementfullpagescreen).