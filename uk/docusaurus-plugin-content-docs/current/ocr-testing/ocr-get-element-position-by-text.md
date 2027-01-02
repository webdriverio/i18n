---
id: ocr-get-element-position-by-text
title: ocrGetElementPositionByText
description: "Отримайте позицію тексту на екрані за допомогою ocrGetElementPositionByText, використовуючи OCR і нечіткий пошук для його знаходження."
---

Отримати позицію тексту на екрані. Команда шукатиме наданий текст і намагатиметься знайти збіг на основі нечіткої логіки (Fuzzy Logic) від [Fuse.js](https://fusejs.io/). Це означає, що навіть якщо ви надасте селектор з друкарською помилкою або знайдений текст не збігатиметься на 100%, команда все одно спробує повернути вам елемент. Дивіться [логи](#logs) нижче.

## Використання {#usage}

```js
const result = await browser.ocrGetElementPositionByText("Username");

console.log("result = ", JSON.stringify(result, null, 2));
```

## Вивід {#output}

### Результат {#result}

```logs
result = {
  "dprPosition": {
    "left": 373,
    "top": 606,
    "right": 439,
    "bottom": 620
  },
  "filePath": ".tmp/ocr/desktop-1716658199410.png",
  "matchedString": "Started",
  "originalPosition": {
    "left": 373,
    "top": 606,
    "right": 439,
    "bottom": 620
  },
  "score": 85.71,
  "searchValue": "Start3d"
}
```

### Логи {#logs}

```log
# Збіг все одно знайдено, хоча ми шукали "Start3d", а знайдений текст був "Started"
[0-0] 2024-05-25T17:29:59.179Z INFO webdriver: COMMAND ocrGetElementPositionByText(<object>)
......................
[0-0] 2024-05-25T17:29:59.993Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "Start3d". The match "Started" with score "85.71%" will be used.
```

## Опції {#options}

### `text` {#text}

<Option type="string" required="yes">

Текст, який ви хочете знайти, щоб натиснути на нього.

</Option>
#### Приклад {#example}

```js
await browser.ocrGetElementPositionByText({ text: "WebdriverIO" });
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Чим вищий контраст, тим темніше зображення, і навпаки. Це може допомогти знайти текст на зображенні. Приймає значення від `-1` до `1`.

</Option>
#### Приклад {#example-1}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Це область пошуку на екрані, де OCR має шукати текст. Це може бути елемент або прямокутник, що містить `x`, `y`, `width` та `height`

</Option>
#### Приклад {#example-2}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: $("elementSelector"),
});

// OR
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: await $("elementSelector"),
});

// OR
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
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
#### Приклад {#example-3}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    // Використовувати нідерландську мову
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

Ви можете змінити нечітку логіку пошуку тексту за допомогою наступних опцій. Це може допомогти знайти кращий збіг

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Визначає, наскільки близько збіг має бути до нечіткого розташування (вказаного параметром location). Точний збіг літери, який знаходиться на відстані distance символів від нечіткого розташування, буде оцінено як повну невідповідність. Відстань 0 вимагає, щоб збіг був точно у вказаному розташуванні. Відстань 1000 вимагатиме, щоб ідеальний збіг був у межах 800 символів від розташування, щоб бути знайденим при порозі (threshold) 0.8.

</Option>
##### Приклад {#example-4}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

Визначає приблизне місце в тексті, де очікується знайти шаблон.

</Option>
##### Приклад {#example-5}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

У який момент алгоритм пошуку збігів припиняє роботу. Поріг 0 вимагає ідеального збігу (як літер, так і розташування), поріг 1.0 відповідатиме будь-чому.

</Option>
##### Приклад {#example-6}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

Чи має пошук враховувати регістр.

</Option>
##### Приклад {#example-7}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

Будуть повернуті лише ті збіги, довжина яких перевищує це значення. (Наприклад, якщо ви хочете ігнорувати збіги з одного символу в результаті, встановіть значення 2)

</Option>
##### Приклад {#example-8}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

Якщо `true`, функція пошуку збігів продовжуватиме роботу до кінця шаблону пошуку, навіть якщо ідеальний збіг уже знайдено в рядку.

</Option>
##### Приклад {#example-9}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```