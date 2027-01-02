---
id: ocr-set-value
title: ocrSetValue
description: "Ввод текста в поле ввода, найденное по его видимому тексту, с помощью ocrSetValue, которая находит поле с использованием OCR и нечёткого сопоставления."
---

Отправляет последовательность нажатий клавиш элементу. Команда:

-   автоматически обнаружит элемент
-   установит фокус на поле, кликнув по нему
-   установит значение в поле

Команда будет искать предоставленный текст и пытаться найти совпадение на основе нечёткой логики (Fuzzy Logic) из [Fuse.js](https://fusejs.io/). Это означает, что даже если вы укажете селектор с опечаткой или найденный текст не будет совпадать на 100%, команда всё равно попытается вернуть вам элемент. См. [логи](#logs) ниже.

## Использование {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## Вывод {#output}

### Логи {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## Опции {#options}

### `text` {#text}

<Option type="string" required="yes">

Текст, который вы хотите найти, чтобы кликнуть по нему.

</Option>
#### Пример {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

Значение, которое нужно добавить.

</Option>
#### Пример {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

Нужно ли также отправить значение в поле ввода. Это означает, что в конце строки будет отправлено нажатие "ENTER".

</Option>
#### Пример {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

Это продолжительность клика. При желании вы также можете выполнить «долгий клик», увеличив время.

</Option>
#### Пример {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // Это 3 секунды
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Чем выше контраст, тем темнее изображение, и наоборот. Это может помочь найти текст на изображении. Принимает значения от `-1` до `1`.

</Option>
#### Пример {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Это область поиска на экране, в которой OCR должен искать текст. Это может быть элемент или прямоугольник, содержащий `x`, `y`, `width` и `height`

</Option>
#### Пример {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// ИЛИ
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// ИЛИ
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: {
        x: 10,
        y: 50,
        width: 300,
        height: 75,
    },
});
```

### `language` {#language}

<Option type="string" default="eng" required="No">

Язык, который будет распознавать Tesseract. Дополнительную информацию можно найти [здесь](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions), а список поддерживаемых языков — [здесь](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Пример {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // Использовать нидерландский язык
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

Вы можете кликнуть по экрану относительно найденного элемента. Это можно сделать на основе относительного смещения в пикселях `above` (выше), `right` (правее), `below` (ниже) или `left` (левее) от найденного элемента

:::note

Допускаются следующие комбинации

-   отдельные свойства
-   `above` + `left` или `above` + `right`
-   `below` + `left` или `below` + `right`

Следующие комбинации **НЕ** допускаются

-   `above` вместе с `below`
-   `left` вместе с `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

Кликнуть на x пикселей выше (`above`) найденного элемента.

</Option>
##### Пример {#example-7}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        above: 100,
    },
});
```

#### `relativePosition.right` {#relativepositionright}

<Option type="number" required="no">

Кликнуть на x пикселей правее (`right`) найденного элемента.

</Option>
##### Пример {#example-8}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        right: 100,
    },
});
```

#### `relativePosition.below` {#relativepositionbelow}

<Option type="number" required="no">

Кликнуть на x пикселей ниже (`below`) найденного элемента.

</Option>
##### Пример {#example-9}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        below: 100,
    },
});
```

#### `relativePosition.left` {#relativepositionleft}

<Option type="number" required="no">

Кликнуть на x пикселей левее (`left`) найденного элемента.

</Option>
##### Пример {#example-10}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        left: 100,
    },
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

Вы можете изменить нечёткую логику поиска текста с помощью следующих опций. Это может помочь найти более точное совпадение

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Определяет, насколько близко совпадение должно находиться к нечёткому местоположению (заданному параметром location). Точное совпадение букв, находящееся на расстоянии distance символов от нечёткого местоположения, будет оценено как полное несовпадение. Значение distance, равное 0, требует, чтобы совпадение находилось точно в указанном местоположении. Значение distance, равное 1000, потребует, чтобы идеальное совпадение находилось в пределах 800 символов от местоположения, чтобы оно было найдено при пороге (threshold) 0.8.

</Option>
##### Пример {#example-11}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

Определяет, где примерно в тексте ожидается нахождение шаблона.

</Option>
##### Пример {#example-12}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

В какой момент алгоритм сопоставления прекращает поиск. Порог 0 требует идеального совпадения (как букв, так и местоположения), порог 1.0 будет соответствовать чему угодно.

</Option>
##### Пример {#example-13}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

Должен ли поиск учитывать регистр.

</Option>
##### Пример {#example-14}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

Будут возвращены только те совпадения, длина которых превышает это значение. (Например, если вы хотите игнорировать в результате совпадения из одного символа, установите значение 2)

</Option>
##### Пример {#example-15}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

Если установлено значение `true`, функция сопоставления продолжит работу до конца шаблона поиска, даже если идеальное совпадение уже найдено в строке.

</Option>
##### Пример {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```