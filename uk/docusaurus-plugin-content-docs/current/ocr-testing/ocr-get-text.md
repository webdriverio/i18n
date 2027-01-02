---
id: ocr-get-text
title: ocrGetText
description: "Зчитуйте текст, що відображається на екрані або в певній області, за допомогою ocrGetText із сервісу OCR."
---

Отримати текст на зображенні.

### Використання {#usage}

```js
const result = await browser.ocrGetText();

console.log("result = ", JSON.stringify(result, null, 2));
```

## Вихідні дані {#output}

### Результат {#result}

```logs
result = "VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube"
```

### Логи {#logs}

```log
[0-0] 2024-05-25T17:38:25.970Z INFO webdriver: COMMAND ocrGetText()
......................
[0-0] 2024-05-25T17:38:26.738Z INFO webdriver: RESULT VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube
```

## Опції {#options}

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Чим вищий контраст, тим темніше зображення, і навпаки. Це може допомогти знайти текст на зображенні. Приймає значення від `-1` до `1`.

</Option>
#### Приклад {#example}

```js
await browser.ocrGetText({ contrast: 0.5 });
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Це область пошуку на екрані, в якій OCR має шукати текст. Це може бути елемент або прямокутник, що містить `x`, `y`, `width` і `height`

</Option>
#### Приклад {#example-1}

```js
await browser.ocrGetText({ haystack: $("elementSelector") });

// АБО
await browser.ocrGetText({ haystack: await $("elementSelector") });

// АБО
await browser.ocrGetText({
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
#### Приклад {#example-2}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetText({
    // Використовувати нідерландську мову
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```