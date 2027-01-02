---
id: ocr-wait-for-text-displayed
title: ocrWaitForTextDisplayed
description: "Очікуйте, доки певний текст не з'явиться на екрані, за допомогою ocrWaitForTextDisplayed із сервісу OCR."
---

Очікування, доки певний текст не відобразиться на екрані.

## Використання {#usage}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
});
```

## Результат {#output}

### Логи {#logs}

```log
[0-0] 2024-05-26T04:32:52.005Z INFO webdriver: COMMAND ocrWaitForTextDisplayed(<object>)
......................
# ocrWaitForTextDisplayed під капотом використовує ocrGetElementPositionByText, тому ви бачите команду ocrGetElementPositionByText у логах
[0-0] 2024-05-26T04:32:52.735Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "specFileRetries". The match "specFileRetries" with score "100%" will be used.
```

## Опції {#options}

### `text` {#text}

<Option type="string" required="yes">

Текст, який ви хочете знайти, щоб натиснути на нього.

</Option>
#### Приклад {#example}

```js
await browser.ocrWaitForTextDisplayed({ text: "specFileRetries" });
```

### `timeout` {#timeout}

<Option type="number" default="18000 (18 seconds)" required="no">

Час у мілісекундах. Зверніть увагу, що процес OCR може тривати деякий час, тому не встановлюйте занадто мале значення.

</Option>
#### Приклад {#example-1}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeout: 25000 // очікувати 25 секунд
});
```

### `timeoutMsg` {#timeoutmsg}

<Option type="string" default={`Could not find the text "{selector}" within the requested time.`} required="no">

Перевизначає стандартне повідомлення про помилку.

</Option>
#### Приклад {#example-2}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeoutMsg: "My new timeout message."
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Чим вищий контраст, тим темніше зображення, і навпаки. Це може допомогти знайти текст на зображенні. Приймає значення від `-1` до `1`.

</Option>
#### Приклад {#example-3}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Це область пошуку на екрані, де OCR має шукати текст. Це може бути елемент або прямокутник, що містить `x`, `y`, `width` та `height`

</Option>
#### Приклад {#example-4}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: $("elementSelector"),
});

// АБО
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: await $("elementSelector"),
});

// АБО
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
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

Мова, яку розпізнаватиме Tesseract. Більше інформації можна знайти [тут](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions), а підтримувані мови — [тут](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Приклад {#example-5}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    // Використовувати нідерландську мову
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

Ви можете змінити нечітку логіку пошуку тексту за допомогою наступних опцій. Це може допомогти знайти кращий збіг

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Визначає, наскільки близько збіг має бути до нечіткого розташування (заданого через location). Точний збіг літер, який знаходиться на відстані distance символів від нечіткого розташування, буде оцінено як повну невідповідність. Відстань 0 вимагає, щоб збіг був точно у вказаному розташуванні. Відстань 1000 вимагатиме, щоб ідеальний збіг був у межах 800 символів від розташування, щоб його було знайдено з порогом 0.8.

</Option>
##### Приклад {#example-6}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

Визначає, приблизно де в тексті очікується знайти шаблон.

</Option>
##### Приклад {#example-7}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

У який момент алгоритм пошуку збігів припиняє роботу. Поріг 0 вимагає ідеального збігу (як літер, так і розташування), поріг 1.0 відповідатиме будь-чому.

</Option>
##### Приклад {#example-8}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

Чи має пошук враховувати регістр.

</Option>
##### Приклад {#example-9}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

Повертатимуться лише ті збіги, довжина яких перевищує це значення. (Наприклад, якщо ви хочете ігнорувати збіги з одного символу в результаті, встановіть значення 2)

</Option>
##### Приклад {#example-10}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

Якщо `true`, функція пошуку збігів продовжуватиме роботу до кінця шаблону пошуку, навіть якщо ідеальний збіг уже було знайдено в рядку.

</Option>
##### Приклад {#example-11}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```