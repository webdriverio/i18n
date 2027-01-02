---
id: ocr-set-value
title: ocrSetValue
description: "Введення тексту в поле вводу, знайдене за його видимим текстом, за допомогою ocrSetValue, яка знаходить поле з використанням OCR та нечіткого пошуку."
---

Надсилає послідовність натискань клавіш до елемента. Команда:

-   автоматично виявить елемент
-   встановить фокус на полі, клікнувши по ньому
-   встановить значення в полі

Команда шукатиме наданий текст і намагатиметься знайти збіг на основі нечіткої логіки (Fuzzy Logic) з [Fuse.js](https://fusejs.io/). Це означає, що навіть якщо ви надасте селектор з помилкою або знайдений текст не збігатиметься на 100%, команда все одно спробує повернути вам елемент. Дивіться [логи](#logs) нижче.

## Використання {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## Вивід {#output}

### Логи {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## Параметри {#options}

### `text` {#text}

<Option type="string" required="yes">

Текст, який ви хочете знайти, щоб клікнути по ньому.

</Option>
#### Приклад {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

Значення, яке потрібно додати.

</Option>
#### Приклад {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

Чи потрібно також відправити значення в полі вводу. Це означає, що в кінці рядка буде надіслано "ENTER".

</Option>
#### Приклад {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

Це тривалість кліку. За бажанням ви також можете створити "довгий клік", збільшивши час.

</Option>
#### Приклад {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // Це 3 секунди
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Чим вищий контраст, тим темніше зображення, і навпаки. Це може допомогти знайти текст на зображенні. Приймає значення від `-1` до `1`.

</Option>
#### Приклад {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Це область пошуку на екрані, де OCR має шукати текст. Це може бути елемент або прямокутник, що містить `x`, `y`, `width` та `height`

</Option>
#### Приклад {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// АБО
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// АБО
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

Мова, яку розпізнаватиме Tesseract. Більше інформації можна знайти [тут](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions), а підтримувані мови можна знайти [тут](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Приклад {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // Використовувати нідерландську мову
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

Ви можете клікнути на екрані відносно знайденого елемента. Це можна зробити на основі відносних пікселів `above`, `right`, `below` або `left` від знайденого елемента

:::note

Дозволені такі комбінації

-   окремі властивості
-   `above` + `left` або `above` + `right`
-   `below` + `left` або `below` + `right`

Такі комбінації **НЕ** дозволені

-   `above` разом із `below`
-   `left` разом із `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

Клікнути на x пікселів вище (`above`) від знайденого елемента.

</Option>
##### Приклад {#example-7}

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

Клікнути на x пікселів праворуч (`right`) від знайденого елемента.

</Option>
##### Приклад {#example-8}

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

Клікнути на x пікселів нижче (`below`) від знайденого елемента.

</Option>
##### Приклад {#example-9}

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

Клікнути на x пікселів ліворуч (`left`) від знайденого елемента.

</Option>
##### Приклад {#example-10}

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

Ви можете змінити нечітку логіку пошуку тексту за допомогою наступних параметрів. Це може допомогти знайти кращий збіг

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Визначає, наскільки близько збіг має бути до нечіткого розташування (заданого параметром location). Точний збіг літер, який знаходиться на відстані distance символів від нечіткого розташування, буде оцінено як повну невідповідність. Відстань 0 вимагає, щоб збіг був точно в указаному розташуванні. Відстань 1000 вимагатиме, щоб ідеальний збіг знаходився в межах 800 символів від розташування, щоб бути знайденим при порозі (threshold) 0.8.

</Option>
##### Приклад {#example-11}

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

Визначає, приблизно в якому місці тексту очікується знайти шаблон.

</Option>
##### Приклад {#example-12}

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

У який момент алгоритм пошуку збігів припиняє пошук. Поріг 0 вимагає ідеального збігу (як літер, так і розташування), поріг 1.0 відповідатиме будь-чому.

</Option>
##### Приклад {#example-13}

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

Чи має пошук враховувати регістр.

</Option>
##### Приклад {#example-14}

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

Будуть повернуті лише ті збіги, довжина яких перевищує це значення. (Наприклад, якщо ви хочете ігнорувати збіги з одного символу в результаті, встановіть значення 2)

</Option>
##### Приклад {#example-15}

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

Якщо `true`, функція пошуку збігів продовжуватиме роботу до кінця шаблону пошуку, навіть якщо ідеальний збіг уже знайдено в рядку.

</Option>
##### Приклад {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```